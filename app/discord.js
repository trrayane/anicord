// Parle à l'appli Discord par son tuyau local, comme programme/index.js.
import net from "net";
import path from "path";
import { randomUUID } from "crypto";

const MIN_GAP_MS = 4_000; // Discord limite la fréquence des mises à jour
const BADGE = "https://raw.githubusercontent.com/trrayane/anicord/main/docs/badge-";

let clientId = "";
let ids = {};      // application Discord par type : son nom s'affiche après « Regarde »
let switching = false;
let socket = null;
let ready = false;
let user = null; // compte Discord connecté
let wanted = null; // activité à afficher (ou null)
let lastSent = null;
let lastSentAt = 0;
let timer = null;
let onChange = () => {};

function ipcPaths() {
  const ids = [...Array(10).keys()];
  if (process.platform === "win32") return ids.map((i) => `\\\\?\\pipe\\discord-ipc-${i}`);
  const base = process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || "/tmp";
  return ["", "app/com.discordapp.Discord", "snap.discord"].flatMap((d) => ids.map((i) => path.join(base, d, `discord-ipc-${i}`)));
}

function frame(op, data) {
  const body = Buffer.from(JSON.stringify(data));
  const head = Buffer.alloc(8);
  head.writeInt32LE(op, 0);
  head.writeInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}

const open = (p) => new Promise((resolve) => {
  const s = net.createConnection(p);
  s.once("connect", () => { s.removeAllListeners("error"); resolve(s); });
  s.once("error", () => resolve(null));
});

async function connect() {
  for (const p of ipcPaths()) {
    const s = await open(p);
    if (s) return attach(s);
  }
  setTimeout(connect, 10_000);
}

function attach(s) {
  socket = s;
  let buf = Buffer.alloc(0);
  s.on("error", () => {});
  s.on("close", () => {
    socket = null;
    if (ready) { ready = false; onChange(); }
    lastSent = null;
    setTimeout(connect, switching ? 0 : 10_000);
    switching = false;
  });
  s.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 8) {
      const len = buf.readInt32LE(4);
      if (buf.length < 8 + len) break;
      const op = buf.readInt32LE(0);
      let msg = {};
      try { msg = JSON.parse(buf.subarray(8, 8 + len).toString()); } catch {}
      buf = buf.subarray(8 + len);
      if (op === 3) s.write(frame(4, msg));
      else if (op === 2) s.end();
      else if (msg.evt === "READY") { ready = true; user = msg.data && msg.data.user; onChange(); sync(); }
    }
  });
  s.write(frame(0, { v: 1, client_id: clientId }));
}

// Discord veut des textes de 2 à 128 caractères.
const text = (s) => [...String(s)].slice(0, 120).join("").padEnd(2, "\u200b");

const WORDS = {
  fr: { final: "Saison finale", season: "Saison", part: "Partie", episode: "Épisode", paused: "En pause", playing: "En lecture" },
  en: { final: "Final season", season: "Season", part: "Part", episode: "Episode", paused: "Paused", playing: "Playing" },
  ar: { final: "الموسم الأخير", season: "الموسم", part: "الجزء", episode: "الحلقة", paused: "متوقف مؤقتًا", playing: "قيد التشغيل" }
};
const words = (lang) => WORDS[lang] || WORDS.fr;

export function stateLine(c, lang) {
  const w = words(lang);
  return [
    c.final ? w.final : c.season != null && `${w.season} ${c.season}`,
    c.part != null && `${w.part} ${c.part}`,
    c.episode != null && `${w.episode} ${c.episode}`
  ].filter(Boolean).join(" · ");
}

function buildActivity(c) {
  const w = words(c.lang);
  const state = [stateLine(c, c.lang), c.paused && w.paused].filter(Boolean).join(" · ");
  const a = { type: 3, status_display_type: 2, details: text(c.title), instance: false };
  if (state) a.state = text(state);
  if (!c.paused && c.duration) a.timestamps = { start: c.start, end: c.start + Math.round(c.duration * 1000) };
  if (c.cover) {
    a.assets = {
      large_image: c.cover, large_text: text(c.title),
      small_image: BADGE + (c.paused ? "pause" : "play") + ".png",
      small_text: c.paused ? w.paused : w.playing
    };
  }
  return a;
}

function same(a, b) {
  if (!a || !b) return a === b;
  const drift = Math.abs((a.timestamps?.start ?? 0) - (b.timestamps?.start ?? 0));
  const strip = (x) => JSON.stringify({ ...x, timestamps: !!x.timestamps });
  return drift < 3000 && strip(a) === strip(b);
}

function sync() {
  if (!ready || timer) return;
  const wait = lastSentAt + MIN_GAP_MS - Date.now();
  if (wait > 0) { timer = setTimeout(() => { timer = null; sync(); }, wait); return; }
  const activity = wanted ? buildActivity(wanted) : null;
  if (same(activity, lastSent)) return;
  lastSent = activity;
  lastSentAt = Date.now();
  const args = { pid: process.pid };
  if (activity) args.activity = activity;
  socket.write(frame(1, { cmd: "SET_ACTIVITY", args, nonce: randomUUID() }));
}

// list : { anime, série, film } ; seul « anime » est obligatoire.
export function start(list, changed) {
  ids = list;
  clientId = ids.anime;
  onChange = changed;
  connect();
}

// c : { kind, title, season, part, final, episode, paused, duration, start, cover } ou null
export function show(c) {
  wanted = c;
  const id = (c && ids[c.kind]) || ids.anime;
  if (c && id !== clientId) {
    // Une autre application Discord : il faut une nouvelle connexion.
    clientId = id;
    if (socket) { switching = true; socket.end(); }
    return;
  }
  sync();
}

export const isReady = () => ready;

export function getUser() {
  if (!ready || !user) return null;
  const avatar = user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64` : null;
  return { name: user.global_name || user.username, username: user.username, avatar };
}

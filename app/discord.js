// Parle à l'appli Discord par son tuyau local, comme programme/index.js.
import net from "net";
import path from "path";
import { randomUUID } from "crypto";

const MIN_GAP_MS = 4_000; // Discord limite la fréquence des mises à jour
const BADGE = "https://raw.githubusercontent.com/trrayane/anicord/main/docs/badge-";

let clientId = "";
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
    setTimeout(connect, 10_000);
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

export function stateLine(c) {
  return [
    c.final ? "Saison finale" : c.season != null && `Saison ${c.season}`,
    c.part != null && `Partie ${c.part}`,
    c.episode != null && `Épisode ${c.episode}`
  ].filter(Boolean).join(" · ");
}

function buildActivity(c) {
  const state = [stateLine(c), c.paused && "En pause"].filter(Boolean).join(" · ");
  const a = { type: 3, status_display_type: 2, details: text(c.title), instance: false };
  if (state) a.state = text(state);
  if (!c.paused && c.duration) a.timestamps = { start: c.start, end: c.start + Math.round(c.duration * 1000) };
  if (c.cover) {
    a.assets = {
      large_image: c.cover, large_text: text(c.title),
      small_image: BADGE + (c.paused ? "pause" : "play") + ".png",
      small_text: c.paused ? "En pause" : "En lecture"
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

export function start(id, changed) {
  clientId = id;
  onChange = changed;
  connect();
}

// c : { title, season, part, final, episode, paused, duration, start, cover } ou null
export function show(c) {
  wanted = c;
  sync();
}

export const isReady = () => ready;

export function getUser() {
  if (!ready || !user) return null;
  const avatar = user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64` : null;
  return { name: user.global_name || user.username, username: user.username, avatar };
}

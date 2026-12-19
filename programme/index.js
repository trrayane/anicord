// Reçoit les infos de l'extension et les envoie à l'appli Discord.
// Aucune dépendance : Node.js 18+ suffit.
const http = require("http");
const net = require("net");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

// Lancé par Chrome : stdout lui est réservé, et on s'arrête quand Chrome se ferme.
if (process.argv.includes("--native")) {
  console.log = console.error;
  process.stdin.resume();
  process.stdin.on("end", () => process.exit(0));
  process.stdin.on("error", () => process.exit(0));
}

const PORT = 6473;
const STALE_MS = 90_000; // plus de nouvelles du lecteur : on efface
const MIN_GAP_MS = 4_000; // Discord limite la fréquence des mises à jour

let clientId = "";
try {
  clientId = String(JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8").replace(/^\uFEFF/, "")).clientId);
} catch (e) {
  console.error("config.json illisible :", e.message);
}
if (!/^\d{15,22}$/.test(clientId)) {
  console.error("Mets ton Application ID Discord (que des chiffres, entre guillemets) dans config.json, puis relance.");
  process.exit(1);
}

// ---------- Connexion à Discord ----------
let socket = null;
let ready = false;

function ipcPaths() {
  if (process.env.DISCORD_IPC_PATH) return [process.env.DISCORD_IPC_PATH];
  const ids = [...Array(10).keys()];
  if (process.platform === "win32") return ids.map((i) => `\\\\?\\pipe\\discord-ipc-${i}`);
  const env = process.env;
  const base = env.XDG_RUNTIME_DIR || env.TMPDIR || env.TMP || env.TEMP || "/tmp";
  return ["", "app/com.discordapp.Discord", "snap.discord"]
    .flatMap((d) => ids.map((i) => path.join(base, d, `discord-ipc-${i}`)));
}

function frame(op, data) {
  const body = Buffer.from(JSON.stringify(data));
  const head = Buffer.alloc(8);
  head.writeInt32LE(op, 0);
  head.writeInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
}

function open(p) {
  return new Promise((resolve) => {
    const s = net.createConnection(p);
    s.once("connect", () => { s.removeAllListeners("error"); resolve(s); });
    s.once("error", () => resolve(null));
  });
}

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
    if (ready) console.log("Discord fermé, nouvelle tentative…");
    socket = null;
    ready = false;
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
      else if (op === 2) {
        console.error("Discord a refusé la connexion :", msg.message, "- vérifie l'Application ID.");
        s.end();
      } else if (msg.evt === "READY") {
        ready = true;
        console.log("Connecté à Discord. Lance un épisode !");
        sync();
      } else if (msg.evt === "ERROR") console.error("Erreur Discord :", msg.data && msg.data.message);
    }
  });
  s.write(frame(0, { v: 1, client_id: clientId }));
}

// ---------- Activité ----------
let current = null;
let lastSent = null;
let lastSentAt = 0;
let timer = null;

// Discord veut des textes de 2 à 128 caractères.
const text = (s) => ([...s].slice(0, 120).join("")).padEnd(2, "\u200b");
// Petit Mahoraga dans le coin du poster, hébergé sur le dépôt GitHub.
const BADGE = "https://raw.githubusercontent.com/trrayane/anicord/main/docs/badge-";

function buildActivity(c) {
  const state = [
    c.final ? "Saison finale" : c.season !== null && `Saison ${c.season}`,
    c.part !== null && `Partie ${c.part}`,
    c.episode !== null && `Épisode ${c.episode}`,
    c.paused && "En pause"
  ].filter(Boolean).join(" · ");
  const a = { type: 3, status_display_type: 2, details: text(c.title), instance: false };
  if (state) a.state = text(state);
  if (!c.paused) a.timestamps = { start: c.start, end: c.start + Math.round(c.duration * 1000) };
  if (c.cover) {
    a.assets = {
      large_image: c.cover,
      large_text: text(c.title),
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
  if (wait > 0) {
    timer = setTimeout(() => { timer = null; sync(); }, wait);
    return;
  }
  const activity = current ? buildActivity(current) : null;
  if (same(activity, lastSent)) return;
  if (activity && (!lastSent || activity.details !== lastSent.details || activity.state !== lastSent.state)) {
    console.log("▶", activity.details, activity.state ? "- " + activity.state : "");
  }
  lastSent = activity;
  lastSentAt = Date.now();
  const args = { pid: process.pid };
  if (activity) args.activity = activity;
  socket.write(frame(1, { cmd: "SET_ACTIVITY", args, nonce: randomUUID() }));
}

const number = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

function update(m) {
  const title = typeof m.title === "string" ? m.title.trim() : "";
  const time = number(m.currentTime);
  const duration = number(m.duration);
  if (!title || time === null || !duration) return;
  // Un onglet en pause ne remplace pas celui qui est en lecture.
  if (m.paused && current && current.tab !== m.tab && !current.paused) return;
  current = {
    tab: m.tab, title, duration,
    season: number(m.season), episode: number(m.episode),
    part: number(m.part), final: m.final === true,
    paused: !!m.paused,
    position: time,
    // Discord refuse les adresses trop longues.
    cover: typeof m.cover === "string" && /^https:\/\//.test(m.cover) && m.cover.length <= 256 ? m.cover : null,
    start: Math.round(Date.now() - time * 1000),
    seen: Date.now()
  };
  sync();
}

function stop(m) {
  if (current && current.tab === m.tab) { current = null; sync(); }
}

setInterval(() => {
  if (current && Date.now() - current.seen > STALE_MS) { current = null; sync(); }
}, 10_000);

// ---------- Serveur local (extension uniquement) ----------
const server = http.createServer((req, res) => {
  const done = (code, body = {}) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.method === "GET" && req.url === "/status") {
    return done(200, {
      discord: ready,
      watching: current && current.title,
      now: current && {
        title: current.title,
        season: current.season,
        part: current.part,
        final: current.final,
        episode: current.episode,
        paused: current.paused,
        position: current.position + (current.paused ? 0 : (Date.now() - current.seen) / 1000),
        duration: current.duration,
        cover: current.cover
      }
    });
  }
  // Bloque les sites web qui essaieraient d'écrire ton statut.
  if (req.method !== "POST" || !/^chrome-extension:\/\//.test(req.headers.origin || "")) return done(403);
  let raw = "";
  req.setEncoding("utf8");
  req.on("data", (c) => { raw += c; if (raw.length > 10_000) req.destroy(); });
  req.on("end", () => {
    let m;
    try { m = JSON.parse(raw); } catch { return done(400); }
    if (!m || typeof m !== "object") return done(400);
    if (req.url === "/update") update(m);
    else if (req.url === "/stop") stop(m);
    else return done(404);
    done(200);
  });
});
server.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? "Le programme tourne déjà." : e.message);
  process.exit(1);
});
server.listen(PORT, "127.0.0.1", () => {
  console.log("Programme lancé. Laisse cette fenêtre ouverte.");
  connect();
});

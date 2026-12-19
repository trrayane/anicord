import "./parse.js"; // définit AnimeParse
import { getPoster, setPoster } from "./posters.js";

const DEFAULT_SITES = ["crunchyroll.com", "animationdigitalnetwork.com"];

function hostOf(url) {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) ? u.hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

async function getSites() {
  return (await chrome.storage.local.get({ sites: DEFAULT_SITES })).sites;
}

const matches = (host, site) => host === site || host.endsWith("." + site);

// Chrome lance le programme et ouvre un tuyau privé vers lui : tout passe par là.
let port = null;
let nextId = 0;
const waiting = new Map(); // réponses attendues du programme, par numéro

function connect() {
  if (port) return port;
  port = chrome.runtime.connectNative("com.anicord.presence");
  port.onMessage.addListener((m) => {
    const done = waiting.get(m && m.id);
    if (done) { waiting.delete(m.id); done(m); }
  });
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError; // pas installé, ou programme arrêté
    port = null;
    for (const done of waiting.values()) done(null);
    waiting.clear();
  });
  return port;
}

// launch = false : ne lance pas le programme juste pour lui dire d'arrêter.
function send(msg, launch = true) {
  try {
    if (port || launch) connect().postMessage(msg);
  } catch {}
}

// État du programme pour la petite fenêtre ; null s'il n'est pas installé.
function getStatus() {
  return new Promise((resolve) => {
    const id = ++nextId;
    waiting.set(id, resolve);
    send({ type: "status", id });
    setTimeout(() => { if (waiting.delete(id)) resolve(null); }, 3000);
  });
}

// Infos détectées sur la page + corrections faites par l'utilisateur.
async function getMeta(tab) {
  let meta;
  try {
    meta = await chrome.tabs.sendMessage(tab.id, { type: "meta" }, { frameId: 0 });
  } catch {}
  if (!meta) return null;
  const detected = meta.title;
  const { aliases } = await chrome.storage.local.get({ aliases: {} });
  const { episodes } = await chrome.storage.session.get({ episodes: {} });
  return {
    ...meta,
    detected,
    title: aliases[detected] || detected,
    episode: episodes[tab.url] ?? meta.episode
  };
}

async function onVideo(msg, tab) {
  const host = hostOf(tab.url);
  if (!host || !(await getSites()).some((s) => matches(host, s))) return;
  const meta = await getMeta(tab);
  if (!meta || !meta.title) return;
  const shown = AnimeParse.splitSeason(meta.title); // le poster, lui, cherche avec le titre complet
  send({
    type: "update",
    tab: tab.id,
    title: shown.title,
    season: shown.season ?? meta.season,
    part: shown.part,
    final: shown.final,
    episode: meta.episode,
    paused: msg.paused,
    currentTime: msg.currentTime,
    duration: msg.duration,
    cover: (await getPoster(meta)).cover
  });
}

async function popupState() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const host = tab ? hostOf(tab.url) : "";
  const app = await getStatus();
  const enabled = !!host && (await getSites()).some((s) => matches(host, s));
  const meta = host ? await getMeta(tab) : null;
  return {
    host,
    enabled,
    meta,
    poster: enabled && meta && meta.title ? await getPoster(meta) : null,
    url: tab && tab.url,
    tabId: tab && tab.id,
    app
  };
}

async function setSite({ host, enabled, tabId }) {
  let sites = (await getSites()).filter((s) => !matches(host, s));
  if (enabled) sites.push(host);
  await chrome.storage.local.set({ sites });
  if (!enabled) send({ type: "stop", tab: tabId }, false);
}

async function saveFix({ detected, title, episode, url, poster }) {
  // Vide = retirer le poster choisi ; sinon un lien https:// que Discord accepte (256 caractères max).
  if (!poster || (/^https:\/\/\S+$/.test(poster) && poster.length <= 256)) await setPoster(title || detected, poster);
  const { aliases } = await chrome.storage.local.get({ aliases: {} });
  if (title && title !== detected) aliases[detected] = title;
  else delete aliases[detected];
  await chrome.storage.local.set({ aliases });
  const { episodes } = await chrome.storage.session.get({ episodes: {} });
  if (episode === null) delete episodes[url];
  else episodes[url] = episode;
  await chrome.storage.session.set({ episodes });
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const jobs = {
    video: () => sender.tab && onVideo(msg, sender.tab),
    stop: () => sender.tab && send({ type: "stop", tab: sender.tab.id }, false),
    state: popupState,
    setSite: () => setSite(msg),
    saveFix: () => saveFix(msg)
  };
  if (!jobs[msg.type]) return;
  // Les pages n'envoient que « video » et « stop » ; les réglages viennent seulement de la fenêtre.
  if (sender.tab && msg.type !== "video" && msg.type !== "stop") return;
  Promise.resolve(jobs[msg.type]()).then((r) => reply(r ?? null), () => reply(null));
  return true;
});

chrome.tabs.onRemoved.addListener((tab) => send({ type: "stop", tab }, false));

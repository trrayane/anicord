import "./parse.js"; // définit AnimeParse
import { getPoster, setPoster } from "./posters.js";

const APP = "http://127.0.0.1:6473";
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

// Chrome lance le programme local tout seul (voir programme/installer.bat).
let port = null;
function launch() {
  if (port) return;
  port = chrome.runtime.connectNative("com.anicord.presence");
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    port = null;
  });
}

// Contacte le programme, en le lançant s'il ne tourne pas encore.
async function call(path, options, start = true) {
  for (let i = 0; i < 10; i++) {
    try {
      return await fetch(APP + path, options);
    } catch (e) {
      if (!start) throw e;
      if (i === 0) launch();
      else if (!port) break; // pas installé
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw new Error("programme indisponible");
}

async function post(path, body) {
  try {
    await call(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }, path !== "/stop");
  } catch {}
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
  await post("/update", {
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
  let app = null;
  try { app = await (await call("/status")).json(); } catch {}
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
  if (!enabled) await post("/stop", { tab: tabId });
}

async function saveFix({ detected, title, episode, url, poster }) {
  await setPoster(title || detected, poster);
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
    stop: () => sender.tab && post("/stop", { tab: sender.tab.id }),
    state: popupState,
    setSite: () => setSite(msg),
    saveFix: () => saveFix(msg)
  };
  if (!jobs[msg.type]) return;
  Promise.resolve(jobs[msg.type]()).then((r) => reply(r ?? null), () => reply(null));
  return true;
});

chrome.tabs.onRemoved.addListener((tab) => post("/stop", { tab }));

// Tourne dans les pages de « Regarder ici » ET dans leurs lecteurs intégrés (iframes).
// Même travail que extension/content.js : trouver la vidéo et lire le titre de la page.
const { ipcRenderer } = require("electron");
const { parsePage } = require("./shared/parse.cjs");

const MIN_DURATION = 180; // ignore les pubs et bandes-annonces courtes
let hadVideo = false;

function findVideo() {
  let best = null;
  let bestArea = 0;
  for (const v of document.querySelectorAll("video")) {
    if (!Number.isFinite(v.duration) || v.duration < MIN_DURATION) continue;
    const area = v.clientWidth * v.clientHeight;
    if (area > bestArea) [best, bestArea] = [v, area];
  }
  return best;
}

function report() {
  const v = findVideo();
  if (v) {
    if (v.paused && v.currentTime < 1) return; // rien tant que la lecture n'a pas commencé
    hadVideo = true;
    ipcRenderer.send("watch:video", { paused: v.paused, current: v.currentTime, duration: v.duration });
  } else if (hadVideo) {
    hadVideo = false;
    ipcRenderer.send("watch:stop");
  }
}

function meta() {
  const jsonLd = [];
  for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
    try { jsonLd.push(JSON.parse(s.textContent)); } catch {}
  }
  const og = document.querySelector('meta[property="og:title"]');
  const h1 = document.querySelector("h1");
  ipcRenderer.send("watch:meta", parsePage({
    jsonLd, docTitle: document.title, ogTitle: og ? og.content : "", h1: h1 ? h1.textContent : ""
  }));
}

setInterval(report, 5000);
for (const ev of ["playing", "pause", "seeked"]) {
  document.addEventListener(ev, () => setTimeout(report, 200), true);
}
addEventListener("pagehide", () => hadVideo && ipcRenderer.send("watch:stop"));
if (process.isMainFrame) {
  addEventListener("DOMContentLoaded", meta);
  setInterval(meta, 5000);
}

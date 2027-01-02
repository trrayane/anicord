// Anicord, version appli : surveille le navigateur (Windows) et son propre navigateur « Regarder ici ».
import { app, BrowserWindow, WebContentsView, Tray, Menu, ipcMain, shell, screen, nativeImage, session as sessions } from "electron";
import updater from "electron-updater";
import { ElectronBlocker } from "@ghostery/adblocker-electron";
import { spawn } from "child_process";
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import * as discord from "./discord.js";

const DIR = import.meta.dirname;
const require = createRequire(import.meta.url);
const { parseText, splitSeason } = require("./shared/parse.cjs");
const config = JSON.parse(fs.readFileSync(path.join(DIR, "shared/config.json"), "utf8"));

if (!app.requestSingleInstanceLock()) app.quit();

// ---------- Réglages et données, dans un seul fichier ----------
const FILE = path.join(app.getPath("userData"), "anicord.json");
const DEFAULTS = {
  settings: { mode: "both", show: true, poster: true, hideAfterPause: false, onlyEpisodes: true, hiddenSites: [], adblock: true, lang: null },
  fixes: {},   // titre lu → { title, season, episode } corrigés
  history: [], // derniers épisodes vus
  local: {}    // ce que posters.js range dans chrome.storage.local
};
let store = structuredClone(DEFAULTS);
try { store = { ...store, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch {}
store.settings = { ...DEFAULTS.settings, ...store.settings };
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(FILE, JSON.stringify(store), () => {}), 300);
}

// posters.js est écrit pour l'extension : on lui donne un faux chrome.storage.
const session = {};
const area = (obj, persist) => ({
  async get(defaults) {
    return Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, obj[k] ?? d]));
  },
  async set(values) { Object.assign(obj, values); if (persist) save(); }
});
globalThis.chrome = { storage: { local: area(store.local, true), session: area(session, false) } };
const { getPoster, setPoster } = await import("./shared/posters.mjs");

// ---------- Ce qui passe en ce moment ----------
const BROWSERS = /chrome|msedge|brave|firefox|308046B0AF4A39CB|opera|vivaldi/i;
const NAMES = [["msedge", "Edge"], ["firefox", "Firefox"], ["308046B0AF4A39CB", "Firefox"], ["brave", "Brave"], ["opera", "Opera"], ["vivaldi", "Vivaldi"], ["chrome", "Chrome"]];
const browserName = (aumid) => (NAMES.find(([k]) => aumid.toLowerCase().includes(k.toLowerCase())) || [, aumid])[1];
const MIN_DURATION = 180; // ignore les pubs et bandes-annonces courtes

let fromBrowser = null;        // dernier média vu par Windows
const fromTabs = new Map();    // webContents.id → { video, meta, at }
let current = null;            // ce qu'on affiche, pour l'interface
let pausedSince = 0;
let lastKey = "";

function watchBrowser() {
  const script = path.join(DIR, "media.ps1").replace("app.asar", "app.asar.unpacked");
  const ps = spawn("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script], { windowsHide: true });
  let buf = "";
  ps.stdout.on("data", (d) => {
    buf += d;
    const lines = buf.split("\n");
    buf = lines.pop();
    for (const line of lines) {
      let list;
      try { list = [].concat(JSON.parse(line) || []); } catch { continue; }
      const found = list.filter((m) => BROWSERS.test(m.app) && m.title && !(m.end > 0 && m.end < MIN_DURATION));
      const m = found.find((x) => x.status === "Playing") || found[0];
      fromBrowser = m ? {
        raw: m.title,
        browser: browserName(m.app),
        paused: m.status !== "Playing",
        // Windows donne la position au moment « updated » : on avance l'horloge depuis.
        current: m.status === "Playing" ? m.position + (Date.now() - m.updated) / 1000 : m.position,
        duration: m.end || 0
      } : null;
      refresh();
    }
  });
  ps.on("exit", () => setTimeout(watchBrowser, 5000));
  app.on("before-quit", () => ps.kill());
}

function pick() {
  const { mode } = store.settings;
  if (mode !== "browser") {
    const live = [...fromTabs.values()].filter((t) => t.video && Date.now() - t.at < 15_000 && t.meta && t.meta.title);
    const t = live.find((x) => !x.video.paused) || live[0];
    if (t) return { source: "here", host: t.host, raw: t.meta.title, season: t.meta.season, episode: t.meta.episode, ...t.video };
  }
  if (mode !== "here" && fromBrowser) {
    const p = parseText(fromBrowser.raw);
    if (p.title && !(store.settings.onlyEpisodes && p.episode == null)) {
      return { source: "browser", browser: fromBrowser.browser, raw: fromBrowser.raw, ...p, ...fromBrowser, title: undefined };
    }
  }
  return null;
}

async function refresh() {
  const c = pick();
  if (!c) { current = null; pausedSince = 0; discord.show(null); return push(); }
  const fix = store.fixes[c.raw] || {};
  const detected = (c.source === "here" ? c.raw : parseText(c.raw).title);
  const full = fix.title || detected;
  const shown = splitSeason(full);
  const season = fix.season ?? shown.season ?? c.season;
  const episode = fix.episode ?? c.episode;
  const poster = await getPoster({ title: full, season, episode });
  pausedSince = c.paused ? pausedSince || Date.now() : 0;
  const hidden = !store.settings.show
    || (c.host && store.settings.hiddenSites.includes(c.host))
    || (store.settings.hideAfterPause && pausedSince && Date.now() - pausedSince > 5 * 60_000);
  current = {
    source: c.source, browser: c.browser, host: c.host, raw: c.raw, detected,
    title: shown.title, season, part: shown.part, final: shown.final, episode,
    paused: c.paused, duration: c.duration, position: c.current, start: Date.now() - c.current * 1000,
    cover: poster.cover, posterError: poster.error, customPoster: !!poster.custom, hidden: !!hidden,
    kind: poster.kind || (season == null && episode == null ? "film" : "anime"), lang: lang()
  };
  current.line = discord.stateLine(current, current.lang);
  discord.show(hidden ? null : { ...current, cover: store.settings.poster ? current.cover : null });
  remember(current);
  push();
}

function remember(c) {
  const key = `${c.title}|${c.season}|${c.episode}`;
  if (key === lastKey) {
    if (c.cover && store.history[0] && !store.history[0].cover) { store.history[0].cover = c.cover; save(); }
    return;
  }
  lastKey = key;
  const { title, season, part, final, episode, cover } = c;
  store.history = [{ title, season, part, final, episode, line: c.line, cover, at: Date.now() },
    ...store.history.filter((h) => `${h.title}|${h.line}` !== `${c.title}|${c.line}` && `${h.title}|${h.season}|${h.episode}` !== key)].slice(0, 60);
  save();
}

// Langue choisie, sinon celle de Windows.
function lang() {
  if (store.settings.lang) return store.settings.lang;
  // Le français ou l'arabe gagne s'il est dans la liste Windows, même après l'anglais.
  const l = app.getPreferredSystemLanguages().map((x) => x.slice(0, 2));
  return ["fr", "ar"].find((x) => l.includes(x)) || "en";
}

// ---------- Mises à jour : l'appli regarde les Releases GitHub ----------
let update = null; // null, « downloading » ou « ready »
function watchUpdates() {
  if (!app.isPackaged) return;
  const { autoUpdater } = updater;
  autoUpdater.on("download-progress", () => { if (update !== "downloading") { update = "downloading"; push(); } });
  autoUpdater.on("update-downloaded", () => { update = "ready"; push(); });
  autoUpdater.on("error", () => {}); // pas d'Internet : on réessaiera plus tard
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 6 * 3600_000);
}

// ---------- Bloqueur de pubs pour « Regarder ici » ----------
let blocker = null;
async function setAdblock(on) {
  const web = sessions.fromPartition("persist:web");
  try {
    if (on && !blocker) {
      // Listes d'uBlock Origin / EasyList, gardées en cache sur le PC.
      const cache = path.join(app.getPath("userData"), "adblock.bin");
      blocker = await ElectronBlocker.fromPrebuiltAdsAndTracking(fetch, {
        path: cache, read: fs.promises.readFile, write: fs.promises.writeFile
      });
      // Le bloqueur lance ses scripts sur toute la page sans attraper les échecs
      // (erreurs « Script failed to execute » + trop d'écouteurs) : on les lance
      // dans la bonne frame, et un échec (frame déjà fermée) est ignoré.
      const inject = blocker.onInjectCosmeticFilters;
      blocker.onInjectCosmeticFilters = (e, url, msg) => inject({
        frameId: e.frameId, processId: e.processId,
        sender: {
          insertCSS: (css, o) => e.sender.insertCSS(css, o).catch(() => {}),
          executeJavaScript: (js) => (e.senderFrame ?? e.sender).executeJavaScript(js, true).catch(() => {})
        }
      }, url, msg);
    }
    if (blocker) on ? blocker.enableBlockingInSession(web) : blocker.disableBlockingInSession(web);
  } catch {} // pas d'Internet au premier lancement : pas de blocage cette fois
}

// ---------- Fenêtres ----------
let win = null;
let mini = null;
let tray = null;
const ICON = path.join(DIR, "build/icon.png");

function state() {
  return {
    current, settings: store.settings,
    // la ligne « Saison 2 · Épisode 12 » suit la langue choisie
    history: store.history.map((h) => ("episode" in h ? { ...h, line: discord.stateLine(h, lang()) } : h)),
    discord: discord.getUser(), connected: discord.isReady(),
    tabs: tabs.map((t) => ({ id: t.id, title: t.view.webContents.getTitle(), url: t.view.webContents.getURL(), icon: t.icon })),
    active, canBack: activeView()?.webContents.navigationHistory.canGoBack(),
    canForward: activeView()?.webContents.navigationHistory.canGoForward(),
    version: app.getVersion(), lang: lang(), update
  };
}
function push() {
  const s = state();
  for (const w of [win, mini]) if (w && !w.isDestroyed()) w.webContents.send("state", s);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 780, minWidth: 940, minHeight: 620, show: false,
    backgroundColor: "#0a0a0d", icon: ICON, title: "Anicord",
    titleBarStyle: "hidden", titleBarOverlay: { color: "#0d0e13", symbolColor: "#c9cbd6", height: 36 },
    webPreferences: { preload: path.join(DIR, "preload.cjs") }
  });
  win.loadFile(path.join(DIR, "ui/index.html"));
  if (!process.argv.includes("--hidden")) win.once("ready-to-show", () => win.show());
  // Fermer la fenêtre garde Anicord près de l'horloge.
  win.on("close", (e) => { if (!app.isQuitting) { e.preventDefault(); win.hide(); } });
}

function showWindow(page) {
  win.show();
  win.focus();
  if (page) win.webContents.send("go", page);
}

function createMini() {
  mini = new BrowserWindow({
    width: 380, height: 330, frame: false, resizable: false, show: false, skipTaskbar: true,
    alwaysOnTop: true, transparent: true, webPreferences: { preload: path.join(DIR, "preload.cjs") }
  });
  mini.loadFile(path.join(DIR, "ui/mini.html"));
  mini.on("blur", () => mini.hide());
}

function toggleMini() {
  if (mini.isVisible()) return mini.hide();
  const { workArea } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const [w, h] = mini.getSize();
  mini.setPosition(workArea.x + workArea.width - w - 12, workArea.y + workArea.height - h - 12);
  push();
  mini.show();
}

function createTray() {
  tray = new Tray(nativeImage.createFromPath(ICON).resize({ width: 16, height: 16 }));
  tray.setToolTip("Anicord");
  tray.on("click", toggleMini);
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Ouvrir Anicord", click: () => showWindow() },
    { type: "separator" },
    { label: "Quitter", click: () => { app.isQuitting = true; app.quit(); } }
  ]));
}

// ---------- Regarder ici : des onglets dans la fenêtre ----------
const tabs = [];
let active = null;
let nextTab = 1;
let viewBounds = { x: 0, y: 0, width: 0, height: 0 };
let viewShown = false;
const activeView = () => tabs.find((t) => t.id === active)?.view;
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

function layoutViews() {
  for (const t of tabs) {
    t.view.setVisible(viewShown && t.id === active);
    if (t.id === active) t.view.setBounds(viewBounds);
  }
}

function openTab(url) {
  const view = new WebContentsView({
    webPreferences: {
      preload: path.join(DIR, "watch.cjs"),
      nodeIntegrationInSubFrames: true, // le lecteur vidéo est souvent dans une iframe
      sandbox: false, contextIsolation: true, partition: "persist:web",
      backgroundThrottling: false // la vidéo continue quand on change de page dans Anicord
    }
  });
  view.setBackgroundColor("#000000");
  const tab = { id: nextTab++, view, icon: null };
  const wc = view.webContents;
  // Les pubs ouvrent des fenêtres : on les bloque toutes.
  wc.setWindowOpenHandler(() => ({ action: "deny" }));
  wc.on("page-favicon-updated", (_e, icons) => { tab.icon = icons[0]; push(); });
  for (const ev of ["page-title-updated", "did-navigate", "did-navigate-in-page"]) wc.on(ev, push);
  wc.on("destroyed", () => { fromTabs.delete(wc.id); });
  win.contentView.addChildView(view);
  tabs.push(tab);
  active = tab.id;
  wc.loadURL(url);
  layoutViews();
  push();
}

function closeTab(id) {
  const i = tabs.findIndex((t) => t.id === id);
  if (i < 0) return;
  const [t] = tabs.splice(i, 1);
  fromTabs.delete(t.view.webContents.id);
  win.contentView.removeChildView(t.view);
  t.view.webContents.close();
  if (active === id) active = tabs[Math.min(i, tabs.length - 1)]?.id ?? null;
  layoutViews();
  refresh();
}

// Ce que watch.cjs raconte depuis les pages.
ipcMain.on("watch:video", (e, video) => {
  const t = fromTabs.get(e.sender.id) || {};
  fromTabs.set(e.sender.id, { ...t, video, at: Date.now(), host: hostOf(e.sender.getURL()) });
  refresh();
});
ipcMain.on("watch:stop", (e) => {
  const t = fromTabs.get(e.sender.id);
  if (t) { t.video = null; refresh(); }
});
ipcMain.on("watch:meta", (e, meta) => {
  fromTabs.set(e.sender.id, { ...fromTabs.get(e.sender.id), meta });
});

// ---------- Ce que l'interface demande ----------
const actions = {
  state,
  settings(patch) {
    store.settings = { ...store.settings, ...patch };
    if ("autostart" in patch) app.setLoginItemSettings({ openAtLogin: patch.autostart, args: ["--hidden"] });
    if ("adblock" in patch) setAdblock(patch.adblock);
    if ("lang" in patch) lastKey = "";
    save();
    refresh();
  },
  autostart: () => app.getLoginItemSettings({ args: ["--hidden"] }).openAtLogin,
  async fix({ raw, title, season, episode, poster }) {
    const clean = (n) => (n === "" || n == null ? undefined : Number(n));
    store.fixes[raw] = { title: title || undefined, season: clean(season), episode: clean(episode) };
    // Vide = retirer le poster choisi ; sinon un lien https:// que Discord accepte (256 caractères max).
    if (poster !== undefined && (!poster || (/^https:\/\/\S+$/.test(poster) && poster.length <= 256))) {
      await setPoster(title || current?.detected || raw, poster);
    }
    save();
    lastKey = "";
    refresh();
  },
  unfix({ raw }) { delete store.fixes[raw]; save(); refresh(); },
  clearHistory() { store.history = []; lastKey = ""; save(); push(); },
  open(url) {
    if (!/^https?:\/\//.test(url)) url = "https://" + url;
    if (!/^https?:\/\/[^\s]+$/.test(url)) return;
    showWindow("here");
    openTab(url);
  },
  external(url) { if (/^https:\/\//.test(url)) shell.openExternal(url); },
  tab({ id, close }) { close ? closeTab(id) : (active = id, layoutViews(), push()); },
  nav(what) {
    const wc = activeView()?.webContents;
    if (!wc) return;
    if (what === "back") wc.navigationHistory.goBack();
    else if (what === "forward") wc.navigationHistory.goForward();
    else if (what === "reload") wc.reload();
    else {
      const url = /^https?:\/\//.test(what) ? what : "https://" + what;
      if (/^https?:\/\/[^\s]+$/.test(url)) wc.loadURL(url);
    }
  },
  view({ bounds, shown }) {
    if (bounds) viewBounds = Object.fromEntries(Object.entries(bounds).map(([k, v]) => [k, Math.round(v)]));
    if (shown !== undefined) viewShown = shown;
    layoutViews();
  },
  showWindow(page) { mini.hide(); showWindow(page); },
  installUpdate() { if (update === "ready") { app.isQuitting = true; updater.autoUpdater.quitAndInstall(); } },
  hideMini() { mini.hide(); }
};
ipcMain.handle("do", (e, name, arg) => {
  if (e.sender !== win?.webContents && e.sender !== mini?.webContents) return; // jamais depuis une page web
  return actions[name]?.(arg);
});

// ---------- Démarrage ----------
app.on("second-instance", () => showWindow());
app.on("window-all-closed", () => {}); // reste près de l'horloge
app.whenReady().then(() => {
  app.setAppUserModelId("com.anicord.app");
  createWindow();
  createMini();
  createTray();
  discord.start({ anime: config.clientId, série: config.seriesClientId, film: config.filmClientId }, push);
  watchBrowser();
  setAdblock(store.settings.adblock);
  watchUpdates();
  // Le temps avance même sans nouvelles : on recalcule « en pause depuis 5 min » et les onglets muets.
  setInterval(refresh, 10_000);
});

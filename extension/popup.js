const $ = (id) => document.getElementById(id);
const ask = (msg) => chrome.runtime.sendMessage(msg);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let state;

function clock(s) {
  s = Math.max(0, Math.floor(s));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

function setStatus(kind, text) {
  $("status").className = kind;
  $("status").textContent = text;
}

function renderNow() {
  const { app } = state;
  if (!app) setStatus("bad", "Lance anicord-setup.exe, puis relance Chrome");
  else if (!app.discord) setStatus("warn", "Ouvre l'appli Discord");
  else setStatus("ok", app.watching ? "Affiché sur Discord" : "Connecté à Discord");

  const now = app && app.now;
  const error = state.poster && state.poster.error;
  $("poster-box").hidden = !error;
  if (error) $("poster-error").textContent = "Poster introuvable (" + error + ")";
  $("now").hidden = !now;
  $("backdrop").hidden = !(now && now.cover);
  if (now && now.cover && $("backdrop").src !== now.cover) $("backdrop").src = now.cover;
  $("idle-box").hidden = !app || !!now;
  if (!now) return;
  $("now-title").textContent = now.title;
  $("now-ep").textContent = [
    now.final ? "Saison finale" : now.season !== null && `Saison ${now.season}`,
    now.part != null && `Partie ${now.part}`,
    now.episode !== null && `Épisode ${now.episode}`,
    now.paused && "En pause"
  ].filter(Boolean).join(" · ");
  const pos = Math.min(now.position, now.duration);
  $("fill").style.width = (pos / now.duration) * 100 + "%";
  $("pos").textContent = clock(pos);
  $("dur").textContent = clock(now.duration);
  $("cover").hidden = !now.cover;
  if (now.cover && $("cover").src !== now.cover) $("cover").src = now.cover;
}

function renderSite() {
  $("site-box").hidden = !state.host;
  $("site").textContent = state.host;
  $("site-state").textContent = state.enabled ? "Activé sur ce site" : "Désactivé sur ce site";
  $("enabled").checked = state.enabled;
  $("fix-box").hidden = !state.enabled || !state.meta;
  if (state.meta) {
    $("title").value = state.meta.title;
    $("episode").value = state.meta.episode ?? "";
    $("poster").value = (state.poster && state.poster.custom) || "";
  }
}

async function refresh() {
  state = await ask({ type: "state" });
  renderSite();
  // Le programme vient peut-être d'être lancé : on lui laisse le temps de joindre Discord.
  for (let i = 0; i < 4 && state.app && !state.app.discord; i++) {
    await pause(500);
    state = await ask({ type: "state" });
  }
  renderNow();
}

$("enabled").addEventListener("change", async (e) => {
  await ask({ type: "setSite", host: state.host, enabled: e.target.checked, tabId: state.tabId });
  refresh();
});

$("fix").addEventListener("submit", async (e) => {
  e.preventDefault();
  const ep = $("episode").value;
  await ask({
    type: "saveFix",
    detected: state.meta.detected,
    title: $("title").value.trim(),
    episode: ep === "" ? null : Number(ep),
    url: state.url,
    poster: $("poster").value.trim()
  });
  $("save").textContent = "Enregistré ✓";
  setTimeout(() => { $("save").textContent = "Enregistrer"; }, 2500);
});

$("ver").textContent = "Anicord " + chrome.runtime.getManifest().version;
refresh();
setInterval(async () => {
  const s = await ask({ type: "state" });
  if (s && s.app) { state = s; renderNow(); }
}, 2000);

// Interface de la grande fenêtre.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const css = (url) => (url ? `url('${encodeURI(url).replace(/'/g, "%27")}')` : "");
let S = null;
let page = "now";

// Sites proposés. « drm » : vidéos protégées, qui ne marchent que dans un vrai navigateur.
const SITES = [
  { name: "anime-sama", url: "https://anime-sama.tv", icon: "anime-sama" },
  { name: "YouTube", url: "https://www.youtube.com", icon: "youtube" },
  { name: "Crunchyroll", url: "https://www.crunchyroll.com", icon: "crunchyroll", drm: true },
  { name: "ADN", url: "https://animationdigitalnetwork.com", icon: "animationdigitalnetwork", drm: true },
  { name: "Netflix", url: "https://www.netflix.com", icon: "netflix", drm: true }
];
const iconFor = (host) => {
  const s = host && SITES.find((x) => host.includes(x.icon) || x.url.includes(host));
  return s ? `sites/${s.icon}.png` : null;
};
const openSite = (s) => (s.drm ? anicord.do("external", s.url) : anicord.do("open", s.url));

const time = (sec) => {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = String(sec % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};
const elapsed = (c) => Math.min(c.duration || 0, (Date.now() - c.start) / 1000);

function go(p) {
  page = p;
  document.querySelectorAll(".nav button").forEach((b) => b.classList.toggle("on", b.dataset.page === p));
  document.querySelectorAll(".page").forEach((s) => s.classList.toggle("on", s.id === p));
  placeView();
}
document.querySelectorAll(".nav button").forEach((b) => (b.onclick = () => go(b.dataset.page)));
anicord.onGo(go);

// Sidebar : sites
const siteBtn = (s) => `<button data-site="${s.name}"><img src="sites/${s.icon}.png" alt="">${s.name}${s.drm ? `<small>${t("navigateur")}</small>` : ""}</button>`;
function buildSites() {
  $("#sites").innerHTML = SITES.map(siteBtn).join("") + `<button id="addSite" class="add"><i><svg viewBox="0 0 12 12"><path d="M6 2.5v7M2.5 6h7"/></svg></i>${t("Autre site")}</button>`;
  $("#startSites").innerHTML = SITES.map((s) => `<button class="site" data-site="${s.name}"><img src="sites/${s.icon}.png" alt="">${s.name}</button>`).join("");
  document.querySelectorAll("[data-site]").forEach((b) => (b.onclick = () => openSite(SITES.find((s) => s.name === b.dataset.site))));
  $("#addSite").onclick = () => { go("here"); $("#url").focus(); };
}
document.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => anicord.do("settings", { lang: b.dataset.lang })));
$("#update").onclick = () => anicord.do("installUpdate");

// Réglages : interrupteurs
document.querySelectorAll("[data-set]").forEach((el) => (el.onclick = () => anicord.do("settings", { [el.dataset.set]: !S.settings[el.dataset.set] })));
document.querySelectorAll("[data-mode]").forEach((el) => (el.onclick = () => anicord.do("settings", { mode: el.dataset.mode })));
$("#autostart").onclick = async () => {
  const on = !$("#autostart").classList.contains("on");
  await anicord.do("settings", { autostart: on });
  $("#autostart").classList.toggle("on", await anicord.do("autostart"));
};
anicord.do("autostart").then((on) => $("#autostart").classList.toggle("on", on));
$("#clear").onclick = () => anicord.do("clearHistory");

// Corriger
let fixFor = null;
$("#fix").onsubmit = (e) => {
  e.preventDefault();
  if (!S.current) return;
  const f = new FormData(e.target);
  anicord.do("fix", { raw: S.current.raw, title: f.get("title").trim(), season: f.get("season").trim(), episode: f.get("episode").trim(), poster: f.get("poster").trim() });
  $("#posterNote").textContent = t("Enregistré");
};
$("#unfix").onclick = () => { if (S.current) { anicord.do("unfix", { raw: S.current.raw }); fixFor = null; } };

// Regarder ici : onglets et barre d'adresse
$("#back").onclick = () => anicord.do("nav", "back");
$("#forward").onclick = () => anicord.do("nav", "forward");
$("#reload").onclick = () => anicord.do("nav", "reload");
$("#url").onkeydown = (e) => {
  if (e.key !== "Enter" || !e.target.value.trim()) return;
  const v = e.target.value.trim();
  S.tabs.length ? anicord.do("nav", v) : anicord.do("open", v);
  e.target.blur();
};
function placeView() {
  const shown = page === "here" && S && S.tabs.length > 0;
  const r = $("#viewport").getBoundingClientRect();
  anicord.do("view", { shown, bounds: { x: r.x, y: r.y, width: r.width, height: r.height } });
}
new ResizeObserver(placeView).observe($("#viewport"));

let builtFor = null;
function render() {
  if (builtFor !== S.lang) { builtFor = S.lang; translatePage(S.lang); buildSites(); fixFor = null; }
  const c = S.current;
  const kind = { anime: "Anime", série: "Série", film: "Film" }[c?.kind] || "Anime";
  const watching = `${t("Regarde")} ${t(kind)}`;
  const shown = c && !c.hidden && S.connected;
  for (const chip of [$("#shownChip"), $("#hereChip")]) {
    chip.className = "chip " + (shown ? "ok" : "off");
    chip.textContent = t(shown ? "Affiché sur Discord" : !S.connected ? "Discord fermé" : c ? "Caché" : "Rien sur Discord");
  }
  $("#live").textContent = c && !c.paused ? t("EN DIRECT") : "";

  // Profil
  const u = S.discord;
  $("#me").className = "me" + (u ? " ok" : "");
  $("#me").innerHTML = `<div class="av" style="background-image:${u && u.avatar ? css(u.avatar) : "url(../shared/icon.png)"}"></div><div><b>${esc(u ? u.name : "Discord")}</b><small>${t(u ? "Connecté à Discord" : "Ouvre l'appli Discord")}</small></div>`;

  // Carte principale
  if (!c) {
    $("#nowSub").textContent = t("Lance un épisode dans ton navigateur, ou dans Regarder ici.");
    $("#nowCard").className = "now empty";
    $("#nowCard").innerHTML = `<div><b>${t("Rien en cours")}</b>${t("Anicord attend que tu lances un épisode.")}</div>`;
    $("#preview").innerHTML = `<small>${watching}</small><p style="color:#b5bac1;font-size:12px">${t("Rien pour l'instant.")}</p>`;
  } else {
    const from = c.source === "here"
      ? `<img src="../shared/icon.png" alt="">${t("Regarder ici")}${c.host ? ` <span style="color:var(--dim)">·</span> ${iconFor(c.host) ? `<img src="${iconFor(c.host)}" alt="">` : ""}${esc(c.host)}` : ""}`
      : `${c.browser === "Chrome" ? `<img src="sites/chrome.png" alt="">` : ""}${esc(c.browser)}`;
    $("#nowSub").textContent = c.source === "here" ? t("Lu directement dans la page.") : `${t("Trouvé dans")} ${c.browser}.`;
    $("#nowCard").className = "now";
    $("#nowCard").innerHTML = `<div class="bd" style="background-image:${css(c.cover)}"></div><div class="cv" style="${c.cover ? `background-image:${css(c.cover)}` : ""}"></div>
     <div class="t"><div class="row" style="gap:8px"><span class="chip">${from}</span>${c.paused ? `<span class="chip">${t("En pause")}</span>` : ""}</div>
      <div class="big">${esc(c.title)}</div><div class="ep">${esc(c.line || "")}</div>
      <div class="bar"><i id="bar"></i></div><div class="times"><span id="t0"></span><span>${c.duration ? time(c.duration) : ""}</span></div></div>`;
    $("#preview").innerHTML = `<small>${watching}</small><div class="act"><div class="art" style="${c.cover && S.settings.poster ? `background-image:${css(c.cover)}` : ""}"><span></span></div>
     <div style="flex:1;min-width:0"><b>${esc(c.title)}</b><p>${esc([c.line, c.paused && t("En pause")].filter(Boolean).join(" · "))}</p>${c.paused || !c.duration ? "" : `<div class="tt"><span id="d0"></span><i id="dbar"></i>${time(c.duration)}</div>`}</div></div>`;
    $("#rawTitle").textContent = `${t("Titre lu")} : « ${c.raw} »`;
    // Remplit le formulaire seulement quand l'épisode change, pour ne pas effacer ce qu'on tape.
    const key = `${c.raw}|${c.title}|${c.season}|${c.episode}`;
    if (fixFor !== key && !$("#fix").contains(document.activeElement)) {
      fixFor = key;
      const f = $("#fix").elements;
      f.title.value = c.title;
      f.season.value = c.season ?? "";
      f.episode.value = c.episode ?? "";
      f.poster.value = c.customPoster ? c.cover : "";
      $("#posterNote").textContent = c.cover ? "" : c.posterError ? `${t("Poster pas trouvé")} (${c.posterError})` : t("Recherche du poster…");
    }
  }
  tick();
  document.querySelectorAll("#fix input, #fix button").forEach((el) => (el.disabled = !c));

  // Historique
  const item = (h) => `<li><div class="p" style="${h.cover ? `background-image:${css(h.cover)}` : ""}"></div><div><b>${esc(h.title)}</b><span>${esc(h.line || t("Film"))}</span></div><em>${new Date(h.at).toLocaleString(S.lang, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</em></li>`;
  const recent = S.history.filter((h) => !c || h.title !== c.title || h.line !== c.line).slice(0, 3);
  $("#recent").innerHTML = recent.map(item).join("") || `<li style="display:block;color:var(--muted)">${t("Rien pour l'instant.")}</li>`;
  $("#historyList").innerHTML = S.history.map(item).join("") || `<li style="display:block;color:var(--muted)">${t("Rien pour l'instant.")}</li>`;

  // Réglages
  document.querySelectorAll("[data-set]").forEach((el) => el.classList.toggle("on", !!S.settings[el.dataset.set]));
  document.querySelectorAll("[data-mode]").forEach((el) => el.classList.toggle("on", S.settings.mode === el.dataset.mode));
  const hosts = [...new Set(["anime-sama.tv", "youtube.com", ...S.tabs.map((t) => { try { return new URL(t.url).hostname.replace(/^www\./, ""); } catch { return ""; } })])].filter(Boolean);
  $("#siteToggles").innerHTML = hosts.map((h) => {
    const off = S.settings.hiddenSites.includes(h);
    return `<div class="set"><div class="row">${iconFor(h) ? `<img src="${iconFor(h)}" style="width:20px;height:20px;border-radius:5px" alt="">` : ""}<div><b>${esc(h)}</b><div>${off ? t("Caché sur Discord") : ""}</div></div></div><i class="sw ${off ? "" : "on"}" data-host="${esc(h)}"></i></div>`;
  }).join("");
  document.querySelectorAll("[data-host]").forEach((el) => (el.onclick = () => {
    const h = el.dataset.host, list = S.settings.hiddenSites;
    anicord.do("settings", { hiddenSites: list.includes(h) ? list.filter((x) => x !== h) : [...list, h] });
  }));
  $("#version").textContent = `Anicord ${S.version}`;
  document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === S.lang));
  $("#update").hidden = !S.update;
  $("#update").className = "update" + (S.update === "ready" ? "" : " wait");
  $("#update").textContent = S.update === "ready" ? `${t("Mise à jour prête")} · ${t("Redémarrer")}` : t("Mise à jour en cours…");

  // Onglets
  $("#tabs").innerHTML = S.tabs.map((t) => `<button data-tab="${t.id}" class="${t.id === S.active ? "on" : ""}">${t.icon ? `<img src="${esc(t.icon)}" alt="">` : ""}<span>${esc(t.title || t.url)}</span><u data-close="${t.id}">✕</u></button>`).join("") + `<button class="plus" id="newTab" title="${t("Nouvel onglet")}">+</button>`;
  document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = (e) => {
    const close = e.target.dataset.close;
    anicord.do("tab", { id: Number(b.dataset.tab), close: !!close });
  }));
  $("#newTab").onclick = () => openSite(SITES[0]);
  const activeTab = S.tabs.find((t) => t.id === S.active);
  if (document.activeElement !== $("#url")) $("#url").value = activeTab ? activeTab.url : "";
  $("#back").disabled = !S.canBack;
  $("#forward").disabled = !S.canForward;
  $("#start").style.display = S.tabs.length ? "none" : "";
  placeView();
}

// La barre de progression avance toute seule entre deux nouvelles.
function tick() {
  const c = S && S.current;
  if (!c || !c.duration) return;
  const e = c.paused ? c.position : elapsed(c);
  const p = `${(100 * e) / c.duration}%`;
  if ($("#bar")) $("#bar").style.width = p;
  if ($("#t0")) $("#t0").textContent = time(e);
  if ($("#dbar")) $("#dbar").style.setProperty("--p", p);
  if ($("#d0")) $("#d0").textContent = time(e);
}
setInterval(tick, 1000);

anicord.onState((s) => { S = s; render(); });
anicord.do("state").then((s) => { S = s; render(); });

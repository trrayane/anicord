// Petite fenêtre près de l'horloge.
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const css = (url) => (url ? `url('${encodeURI(url).replace(/'/g, "%27")}')` : "");
let S = null;

$("#show").onclick = () => anicord.do("settings", { show: !S.settings.show });
$("#open").onclick = () => anicord.do("showWindow", "now");
$("#fix").onclick = () => anicord.do("showWindow", "now");
addEventListener("keydown", (e) => e.key === "Escape" && anicord.do("hideMini"));

const time = (sec) => { sec = Math.max(0, Math.floor(sec || 0)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; };

function render() {
  translatePage(S.lang);
  const c = S.current;
  const shown = c && !c.hidden && S.connected;
  $("#chip").className = "chip " + (shown ? "ok" : "off");
  $("#chip").textContent = t(shown ? "Affiché sur Discord" : !S.connected ? "Discord fermé" : c ? "Caché" : "Rien sur Discord");
  $("#show").classList.toggle("on", S.settings.show);
  $("#from").textContent = !c ? t("Rien en cours") : c.source === "here" ? `${t("Regarder ici")}${c.host ? " · " + c.host : ""}` : `${t("Trouvé dans")} ${c.browser}`;
  $("#hero").innerHTML = !c
    ? `<div class="t" style="justify-content:center;color:var(--muted)"><div class="big" style="color:var(--text)">${t("Rien en cours")}</div>${t("Lance un épisode, Anicord s'occupe du reste.")}</div>`
    : `<div class="bd" style="background-image:${css(c.cover)}"></div><div class="cv" style="${c.cover ? `background-image:${css(c.cover)}` : ""}"></div>
       <div class="t"><div class="big">${esc(c.title)}</div><div style="color:#c8c9d0;font-size:12.5px;margin-top:6px">${esc([c.line, c.paused && t("En pause")].filter(Boolean).join(" · "))}</div>
       <div class="bar"><i id="bar"></i></div><div class="times"><span id="t0"></span><span>${c.duration ? time(c.duration) : ""}</span></div></div>`;
  tick();
}
function tick() {
  const c = S && S.current;
  if (!c || !c.duration || !$("#bar")) return;
  const e = c.paused ? c.position : Math.min(c.duration, (Date.now() - c.start) / 1000);
  $("#bar").style.width = `${(100 * e) / c.duration}%`;
  $("#t0").textContent = time(e);
}
setInterval(tick, 1000);
anicord.onState((s) => { S = s; render(); });
anicord.do("state").then((s) => { S = s; render(); });

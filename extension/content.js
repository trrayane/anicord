// Tourne dans la page ET dans les lecteurs intégrés (iframes).
(() => {
  const MIN_DURATION = 180; // ignore les pubs et bandes-annonces courtes
  let hadVideo = false;

  function send(msg) {
    try {
      chrome.runtime.sendMessage(msg).catch(() => {});
    } catch {
      clearInterval(timer); // extension rechargée : ce script est périmé
    }
  }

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
      // Rien à afficher tant que la lecture n'a pas commencé.
      if (v.paused && v.currentTime < 1) return;
      hadVideo = true;
      send({ type: "video", paused: v.paused, currentTime: v.currentTime, duration: v.duration });
    } else if (hadVideo) {
      hadVideo = false;
      send({ type: "stop" });
    }
  }

  const timer = setInterval(report, 5000);
  for (const ev of ["playing", "pause", "seeked"]) {
    document.addEventListener(ev, () => setTimeout(report, 200), true);
  }
  addEventListener("pagehide", () => hadVideo && send({ type: "stop" }));

  if (window === window.top) {
    chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
      if (msg.type !== "meta") return;
      const jsonLd = [];
      for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
        try { jsonLd.push(JSON.parse(s.textContent)); } catch {}
      }
      const og = document.querySelector('meta[property="og:title"]');
      const h1 = document.querySelector("h1");
      const img = document.querySelector('meta[property="og:image"]');
      reply({ image: img ? img.content : "", ...AnimeParse.parsePage({
        jsonLd,
        docTitle: document.title,
        ogTitle: og ? og.content : "",
        h1: h1 ? h1.textContent : ""
      }) });
    });
  }
})();

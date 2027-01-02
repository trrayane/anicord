// Déduit titre / saison / épisode à partir des infos de la page.
(function (root) {
  const PRE = "(?:^|[\\s|\\-–—(\\[,:•·])";
  const SEASON = new RegExp(PRE + "(?:saison|season|الموسم|موسم|s)\\s*(\\d{1,2})(?=$|[\\s|\\-–—)\\],:•·]|e\\d)", "i");
  const EPISODE = new RegExp(PRE + "(?:s\\d{1,2}\\s*)?(?:[ée]pisode|الحلقة|حلقة|ep|e)\\.?\\s*(\\d{1,4}(?:\\.\\d)?)(?=$|[\\s|\\-–—)\\],:•·])", "i");

  function clean(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .replace(/\s[-|–—]\s*(?:watch|regarder|voir)\s+(?:on|sur)\s.*$/i, "")
      .replace(/^\s*(?:watch|regarder|voir|film)\s+/i, "")
      // Mots des sites de streaming, qui empêchent de trouver le poster.
      .replace(/(?:^|\s)(?:vostfr|vost|vff|vfq|vf|truefrench|english (?:sub|dub)(?:bed)?|en streaming|streaming|gratuit|film complet|en entier|u?hd|fhd|4k|\d{3,4}p)(?=$|[\s|,-])/gi, " ")
      // Sites arabes : « انمي X الحلقة 5 مترجمة اون لاين »
      .replace(/(?:^|\s)(?:و?مشاهدة|و?تحميل|أنمي|انمي|مترجمة|مترجم|أون لاين|اون لاين|اونلاين)(?=$|[\s|,-])/g, " ")
      .replace(/\s+complet\s*$/i, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function trimSep(text) {
    return text.replace(/^[\s|\-–—:,•·)\]]+|[\s|\-–—:,•·(\[]+$/g, "").trim();
  }

  function parseText(raw) {
    const text = clean(raw);
    const s = text.match(SEASON);
    const e = text.match(EPISODE);
    const cuts = [s, e].filter(Boolean).map((m) => m.index);
    let title;
    if (cuts.length) {
      title = trimSep(text.slice(0, Math.min(...cuts)));
      if (!title) {
        // Forme « Épisode 5 - Naruto | Site »
        const end = Math.max(...[s, e].filter(Boolean).map((m) => m.index + m[0].length));
        title = trimSep(trimSep(text.slice(end)).split(/\s[|\-–—]\s/)[0]);
      }
    } else {
      title = trimSep(text.split(/\s[|\-–—]\s/)[0]);
    }
    return { title, season: s ? Number(s[1]) : null, episode: e ? Number(e[1]) : null };
  }

  function num(v) {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  }

  // Cherche un TVEpisode / Movie dans les données structurées (JSON-LD).
  function fromJsonLd(node, depth = 0) {
    if (!node || typeof node !== "object" || depth > 6) return null;
    if (Array.isArray(node)) {
      for (const n of node) {
        const r = fromJsonLd(n, depth + 1);
        if (r) return r;
      }
      return null;
    }
    const types = [].concat(node["@type"] || []);
    if (types.includes("TVEpisode") || types.includes("Episode")) {
      const series = node.partOfSeries || (node.partOfSeason && node.partOfSeason.partOfSeries);
      if (series && series.name) {
        return {
          title: clean(series.name),
          season: num(node.partOfSeason && node.partOfSeason.seasonNumber),
          episode: num(node.episodeNumber)
        };
      }
    }
    if (types.includes("Movie") && node.name) {
      return { title: clean(node.name), season: null, episode: null };
    }
    return fromJsonLd(node["@graph"], depth + 1);
  }

  function parsePage({ jsonLd = [], docTitle = "", ogTitle = "", h1 = "" }) {
    for (const block of jsonLd) {
      const r = fromJsonLd(block);
      if (r && r.title) return r;
    }
    const all = [docTitle, ogTitle, h1].filter(Boolean).map(parseText);
    const best = all.find((r) => r.title && r.episode !== null) || all.find((r) => r.title);
    if (!best) return { title: "", season: null, episode: null };
    const withEp = all.find((r) => r.episode !== null);
    const withSeason = all.find((r) => r.season !== null);
    return {
      title: best.title,
      season: best.season ?? (withSeason ? withSeason.season : null),
      episode: best.episode ?? (withEp ? withEp.episode : null)
    };
  }

  // Pour l'affichage : « Shingeki no Kyojin The Final Season Part 2 »
  // → titre « Shingeki no Kyojin », saison finale, partie 2.
  function splitSeason(raw) {
    let season = null, part = null, final = false;
    const title = trimSep(String(raw || "")
      .replace(/\s*\b(?:(?:the\s+)?final\s+season|saison\s+finale)\b/i, () => { final = true; return " "; })
      .replace(/\s*\b(\d{1,2})(?:st|nd|rd|th|e|ème)\s+(?:season|saison)\b/i, (_, n) => { season = Number(n); return " "; })
      .replace(/\s*\b(?:season|saison)\s+(\d{1,2})\b/i, (_, n) => { season = Number(n); return " "; })
      .replace(/\s*\b(?:part|partie|cour)\s*(\d{1,2})\b/i, (_, n) => { part = Number(n); return " "; })
      .replace(/\s+/g, " "));
    return title ? { title, season, part, final } : { title: raw, season: null, part: null, final: false };
  }

  const api = { parsePage, parseText, splitSeason };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AnimeParse = api;
})(globalThis);

// Cherche le poster : lien choisi à la main, puis AniList, Jikan, Kitsu (animes),
// TVMaze et Wikipédia (séries et films).
const searching = new Map();
const errors = new Map();
const RETRY_MS = 60_000;

async function getJson(url, options) {
  const r = await fetch(url, { ...options, signal: AbortSignal.timeout(5_000) });
  if (!r.ok) throw new Error("erreur " + r.status);
  return r.json();
}

// Même titre, sans accents, ponctuation ni « Season 2 » : les sites renvoient toujours
// un résultat, même pour un autre anime au nom proche.
export function sameTitle(query, names) {
  const norm = (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/\b(?:\d+(?:st|nd|rd|th)\s+season|(?:season|saison|part|partie|cour)\s*\d+)\b/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const a = norm(query);
  // « Frieren: Beyond Journey's End » compte comme « Frieren », mais pas « Interstellar 5555 ».
  const heads = names.flatMap((n) => [n, String(n || "").split(/\s*[:：–—]|\s-\s/)[0]]);
  const words = a.split(" ");
  // Titre long dont tous les mots sont présents, dans l'ordre : « Demon Slayer Le Train de l'Infini »
  // dans « Demon Slayer Kimetsu no Yaiba Le Train de l'Infini ». Trop risqué pour un titre court.
  const inOrder = (b) => { let i = 0; for (const w of b.split(" ")) if (w === words[i]) i++; return i === words.length; };
  return !!a && heads.some((n) => {
    const b = norm(n);
    if (words.length >= 4 && inOrder(b)) return true;
    // « Jujutsu Kaisen 0 Le Film » ou « Suzume 2022 » comptent, mais pas « Vice-versa 2 » ni « Dune Deuxième partie ».
    return !!b && (a === b || (a.startsWith(b + " ") && /^(?:(?:le |the )?(?:film|movie)|(?:19|20)\d\d)$/.test(a.slice(b.length + 1))));
  });
}

// « Inception (2010 film) » → « Inception » ; « Inception (soundtrack) » reste tel quel.
const WIKI_KIND = /\s*\((?:[^)]*\s)?(?:film|série|serie|TV series|series|miniseries)(?:,? [^)]*)?\)$/i;
const wikiName = (title) => title.replace(WIKI_KIND, "");
const wikiFilm = (title) => /\((?:[^)]*\s)?film\b[^)]*\)$/i.test(title);

// Garde les résultats au bon titre ; search choisit ensuite la bonne saison.
function best(q, movie, items) {
  return items.filter((i) => i.img && sameTitle(q, i.names));
}

// Saison et partie écrites dans un titre : « 2nd Season » → « 2|1 », « The Final Season Part 2 » → « F|2 ».
// sameTitle les ignore pour comparer les noms, donc on les compare ici, sinon la saison 1 gagne toujours.
export function seasonOf(name) {
  const s = String(name || "").toLowerCase();
  const n = s.match(/(\d+)(?:st|nd|rd|th|e|ème)\s+(?:season|saison)|(?:season|saison)\s*(\d+)/);
  const p = s.match(/\b(?:part|partie|cour)\s*(\d+)/);
  const roman = s.match(/\s(ii|iii|iv)(?=\s|:|$)/); // « Mushoku Tensei II »
  const season = /final season|saison finale/.test(s) ? "F"
    : n ? Number(n[1] || n[2]) : roman ? ({ ii: 2, iii: 3, iv: 4 })[roman[1]] : 1;
  return `${season}|${p ? Number(p[1]) : 1}`;
}
const seasonOfItem = (i) => i.names.map(seasonOf).find((k) => k !== "1|1") || "1|1";

const SOURCES = {
  AniList: async (q, movie) => {
    const r = await getJson("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: "query($s:String){Page(perPage:10){media(search:$s,type:ANIME){format synonyms title{romaji english native} coverImage{extraLarge large}}}}",
        variables: { s: q }
      })
    });
    return best(q, movie, (r.data?.Page?.media || []).map((m) => ({
      names: [m.title.romaji, m.title.english, m.title.native, ...(m.synonyms || [])],
      isMovie: m.format === "MOVIE",
      img: m.coverImage?.extraLarge || m.coverImage?.large
    })));
  },
  Jikan: async (q, movie) => {
    const r = await getJson("https://api.jikan.moe/v4/anime?limit=10&q=" + encodeURIComponent(q));
    return best(q, movie, (r.data || []).map((a) => ({
      names: (a.titles || []).map((t) => t.title),
      isMovie: a.type === "Movie",
      img: a.images?.jpg?.large_image_url
    })));
  },
  Kitsu: async (q, movie) => {
    const r = await getJson("https://kitsu.app/api/edge/anime?page%5Blimit%5D=10&filter%5Btext%5D=" + encodeURIComponent(q));
    return best(q, movie, (r.data || []).map(({ attributes: a }) => ({
      names: [a.canonicalTitle, ...Object.values(a.titles || {}), ...(a.abbreviatedTitles || [])],
      isMovie: a.subtype === "movie",
      img: a.posterImage?.large || a.posterImage?.original
    })));
  },
  TVMaze: async (q, movie) => {
    const r = await getJson("https://api.tvmaze.com/search/shows?q=" + encodeURIComponent(q));
    return best(q, movie, r.map(({ show }) => ({ names: [show.name], isMovie: false, img: show.image?.original })));
  },
  // L'image principale d'un article de film est presque toujours son affiche.
  Wikipedia: async (q, movie) => {
    // pilicense=any : les affiches sont protégées, sans ça Wikipédia ne les donne pas.
    const r = await getJson("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=original&pilicense=any&generator=search&gsrlimit=5&gsrsearch="
      + encodeURIComponent(q + (movie ? " film" : " TV series")));
    const pages = Object.values(r.query?.pages || {}).sort((a, b) => a.index - b.index);
    return best(q, movie, pages.map((p) => ({
      names: [wikiName(p.title)],
      isMovie: wikiFilm(p.title),
      img: p.original?.source?.split("?")[0]
    })));
  },
  // Titres français (« Dune : Deuxième partie ») : le Wikipédia français donne le titre anglais,
  // puis l'affiche vient de l'article anglais (le Wikipédia français n'héberge pas les affiches).
  "Wikipédia FR": async (q, movie) => {
    const fr = await getJson("https://fr.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=langlinks&lllang=en&generator=search&gsrlimit=5&gsrsearch="
      + encodeURIComponent(q + (movie ? " film" : " série")));
    const pages = Object.values(fr.query?.pages || {}).sort((a, b) => a.index - b.index)
      .filter((p) => p.langlinks?.[0]?.["*"] && sameTitle(q, [wikiName(p.title)]));
    const page = pages.find((p) => wikiFilm(p.title) === movie) || pages[0];
    if (!page) return [];
    const en = await getJson("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=pageimages&piprop=original&pilicense=any&titles="
      + encodeURIComponent(page.langlinks[0]["*"]));
    const img = Object.values(en.query?.pages || {})[0]?.original?.source?.split("?")[0];
    return img ? [{ names: [wikiName(page.title)], isMovie: wikiFilm(page.title), img }] : [];
  }
};

const ANIME = ["AniList", "Jikan", "Kitsu"];

async function search(key, title, season, movie) {
  const queries = season > 1 ? [`${title} Season ${season}`, title] : [title];
  const names = [...ANIME, ...(movie ? ["Wikipedia", "Wikipédia FR", "TVMaze"] : ["TVMaze", "Wikipedia", "Wikipédia FR"])];
  const want = seasonOf(queries[0]);
  // kind : « anime », « série » ou « film », selon la source qui a trouvé le poster.
  const kindOf = (name, item) => (item.isMovie ? "film" : ANIME.includes(name) ? "anime" : "série");
  const save = async ({ img, kind }) => {
    const { covers, kinds } = await chrome.storage.session.get({ covers: {}, kinds: {} });
    await chrome.storage.session.set({ covers: { ...covers, [key]: img }, kinds: { ...kinds, [key]: kind } });
    errors.delete(key);
  };
  const problems = [];
  let fallback = null; // bon titre mais autre saison : seulement si aucune source n'a la bonne
  // Toutes les sources en même temps (une série ne doit pas attendre les sites d'anime),
  // puis on garde la première dans l'ordre de priorité.
  const asked = names.map((name) => queries.map((q) => {
    const r = SOURCES[name](q, movie);
    r.catch(() => {}); // pas attendue si une source avant elle trouve
    return r;
  }));
  for (const [n, name] of names.entries()) {
    for (const [j] of queries.entries()) {
      try {
        const items = await asked[n][j];
        const good = items.filter((i) => seasonOfItem(i) === want);
        const pick = good.find((i) => i.isMovie === movie) || good[0];
        if (pick) return save({ img: pick.img, kind: kindOf(name, pick) });
        if (items.length) {
          const item = items.find((i) => i.isMovie === movie) || items[0];
          fallback ??= { img: item.img, kind: kindOf(name, item) };
        }
        problems.push(`${name} : ${items.length ? "pas la bonne saison" : "aucun résultat"}`);
      } catch (e) {
        problems.push(`${name} : ${e.name === "TimeoutError" ? "trop lent" : e.message}`);
      }
    }
  }
  if (fallback) return save(fallback);
  errors.set(key, { at: Date.now(), text: [...new Set(problems)].join(", ") });
}

// Répond tout de suite avec ce qu'on a ; la recherche continue en arrière-plan.
export async function getPoster({ title, season, episode }) {
  const { posters } = await chrome.storage.local.get({ posters: {} });
  if (posters[title]) return { cover: posters[title], custom: posters[title] };
  const movie = season == null && episode == null; // ni saison ni épisode : sûrement un film
  const key = `${title}|${season}|${movie}`;
  const { covers, kinds } = await chrome.storage.session.get({ covers: {}, kinds: {} });
  if (covers[key]) return { cover: covers[key], kind: kinds[key] };
  const failed = errors.get(key);
  if (!searching.has(key) && !(failed && Date.now() - failed.at < RETRY_MS)) {
    searching.set(key, search(key, title, season, movie).finally(() => searching.delete(key)));
  }
  // Jamais l'image de la page : un site pourrait mettre n'importe quoi sur ton profil.
  return failed ? { cover: null, error: failed.text } : { cover: null };
}

export async function setPoster(title, url) {
  const { posters } = await chrome.storage.local.get({ posters: {} });
  if (url) posters[title] = url;
  else delete posters[title];
  await chrome.storage.local.set({ posters });
}

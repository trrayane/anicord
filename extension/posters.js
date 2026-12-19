// Cherche le poster : lien choisi à la main, puis AniList, Jikan, Kitsu, et enfin l'image de la page.
const searching = new Map();
const errors = new Map();
const RETRY_MS = 60_000;

async function getJson(url, options) {
  const r = await fetch(url, { ...options, signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error("erreur " + r.status);
  return r.json();
}

const SOURCES = {
  AniList: async (q) => {
    const r = await getJson("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: "query($s:String){Media(search:$s,type:ANIME){coverImage{extraLarge large}}}",
        variables: { s: q }
      })
    });
    const img = r.data?.Media?.coverImage;
    return img?.extraLarge || img?.large;
  },
  Jikan: async (q) => {
    const r = await getJson("https://api.jikan.moe/v4/anime?limit=1&q=" + encodeURIComponent(q));
    return r.data?.[0]?.images?.jpg?.large_image_url;
  },
  Kitsu: async (q) => {
    const r = await getJson("https://kitsu.app/api/edge/anime?page%5Blimit%5D=1&filter%5Btext%5D=" + encodeURIComponent(q));
    const img = r.data?.[0]?.attributes?.posterImage;
    return img?.large || img?.original;
  }
};

async function search(key, title, season) {
  const queries = season > 1 ? [`${title} Season ${season}`, title] : [title];
  const problems = [];
  for (const [name, find] of Object.entries(SOURCES)) {
    for (const q of queries) {
      try {
        const url = await find(q);
        if (url) {
          const { covers } = await chrome.storage.session.get({ covers: {} });
          await chrome.storage.session.set({ covers: { ...covers, [key]: url } });
          errors.delete(key);
          return;
        }
        problems.push(`${name} : aucun résultat`);
      } catch (e) {
        problems.push(`${name} : ${e.name === "TimeoutError" ? "trop lent" : e.message}`);
      }
    }
  }
  errors.set(key, { at: Date.now(), text: [...new Set(problems)].join(", ") });
}

// Répond tout de suite avec ce qu'on a ; la recherche continue en arrière-plan.
export async function getPoster({ title, season, image }) {
  const { posters } = await chrome.storage.local.get({ posters: {} });
  if (posters[title]) return { cover: posters[title], custom: posters[title] };
  const key = `${title}|${season}`;
  const { covers } = await chrome.storage.session.get({ covers: {} });
  if (covers[key]) return { cover: covers[key] };
  const failed = errors.get(key);
  if (!searching.has(key) && !(failed && Date.now() - failed.at < RETRY_MS)) {
    searching.set(key, search(key, title, season).finally(() => searching.delete(key)));
  }
  if (!failed) return { cover: null };
  return { cover: /^https:/.test(image || "") ? image : null, error: failed.text };
}

export async function setPoster(title, url) {
  const { posters } = await chrome.storage.local.get({ posters: {} });
  if (url) posters[title] = url;
  else delete posters[title];
  await chrome.storage.local.set({ posters });
}

// Lancer : node --test extension/parse.test.js
const test = require("node:test");
const assert = require("node:assert");
const { parseText, splitSeason } = require("./parse.js");

test("détecte titre, saison et épisode", () => {
  assert.deepStrictEqual(parseText("Frieren - Épisode 12 - Regarder sur ADN"), { title: "Frieren", season: null, episode: 12 });
  assert.deepStrictEqual(parseText("Watch Jujutsu Kaisen Season 2 Episode 5 English Sub"), { title: "Jujutsu Kaisen", season: 2, episode: 5 });
  assert.deepStrictEqual(parseText("Re:Zero S3 E4"), { title: "Re:Zero", season: 3, episode: 4 });
  // Sites arabes (witanime…)
  assert.deepStrictEqual(parseText("انمي Jujutsu Kaisen الحلقة 5 مترجمة اون لاين"), { title: "Jujutsu Kaisen", season: null, episode: 5 });
  assert.deepStrictEqual(parseText("مشاهدة Dandadan الموسم 2 الحلقة 7 مترجمة - WitAnime"), { title: "Dandadan", season: 2, episode: 7 });
});

test("sépare saison et partie du titre affiché", () => {
  const cases = {
    "Shingeki no Kyojin The Final Season Part 2": { title: "Shingeki no Kyojin", season: null, part: 2, final: true },
    "Kusuriya no Hitorigoto 3rd Season": { title: "Kusuriya no Hitorigoto", season: 3, part: null, final: false },
    "Re:Zero 2nd Season Part 2": { title: "Re:Zero", season: 2, part: 2, final: false },
    "Mushoku Tensei Season 2": { title: "Mushoku Tensei", season: 2, part: null, final: false },
    "Kaiju No. 8": { title: "Kaiju No. 8", season: null, part: null, final: false },
    "86 Eighty-Six": { title: "86 Eighty-Six", season: null, part: null, final: false }
  };
  for (const [raw, want] of Object.entries(cases)) assert.deepStrictEqual(splitSeason(raw), want, raw);
});

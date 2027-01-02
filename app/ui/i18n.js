// Traductions : le texte français sert de clé. Ce qui manque reste en français.
const DICT = {
  en: {
    "En ce moment": "Now playing", "Regarder ici": "Watch here", "Historique": "History", "Réglages": "Settings",
    "Sites": "Sites", "Autre site": "Other site", "navigateur": "browser", "EN DIRECT": "LIVE",
    "Pas connecté": "Not connected", "Connecté à Discord": "Connected to Discord", "Ouvre l'appli Discord": "Open the Discord app",
    "Anicord suit ce qui passe dans ton navigateur.": "Anicord follows what plays in your browser.",
    "Lance un épisode dans ton navigateur, ou dans Regarder ici.": "Start an episode in your browser, or in Watch here.",
    "Rien sur Discord": "Nothing on Discord", "Affiché sur Discord": "Shown on Discord", "Discord fermé": "Discord closed", "Caché": "Hidden",
    "Sur ton profil Discord": "On your Discord profile", "Afficher sur Discord": "Show on Discord", "Coupe pour regarder en privé": "Turn off to watch privately",
    "Corriger": "Fix", "Titre": "Title", "Saison": "Season", "Épisode": "Episode",
    "Lien du poster (https://…) — vide = automatique": "Poster link (https://…) — empty = automatic", "Trouvé tout seul": "Found automatically",
    "Enregistrer": "Save", "Annuler ma correction": "Undo my fix", "Enregistré": "Saved", "Vu récemment": "Recently watched",
    "Rien pour l'instant.": "Nothing yet.", "Rien en cours": "Nothing playing", "Anicord attend que tu lances un épisode.": "Anicord is waiting for you to start an episode.",
    "Lu directement dans la page.": "Read straight from the page.", "Trouvé dans": "Found in", "En pause": "Paused", "Titre lu": "Title read",
    "Poster pas trouvé": "Poster not found", "Recherche du poster…": "Looking for the poster…", "Film": "Movie",
    "Regarde": "Watching", "Anime": "Anime", "Série": "Series",
    "Colle l'adresse d'un site d'anime": "Paste the address of an anime site", "Retour": "Back", "Suivant": "Forward", "Recharger": "Reload", "Nouvel onglet": "New tab",
    "Titre, épisode et poster toujours justes. Choisis un site :": "Title, episode and poster always right. Pick a site:",
    "Crunchyroll, ADN et Netflix protègent leurs vidéos : ils s'ouvrent dans ton navigateur, et Anicord les suit quand même.": "Crunchyroll, ADN and Netflix protect their videos: they open in your browser, and Anicord still follows them.",
    "Ce que tu as regardé, gardé sur ton PC.": "What you watched, kept on your PC.", "Tout effacer": "Clear all",
    "Tout reste sur ton PC.": "Everything stays on your PC.", "Comment Anicord trouve ce que tu regardes": "How Anicord finds what you watch",
    "Ton navigateur": "Your browser", "Chrome, Firefox, Edge… Rien à installer. Le titre est parfois moins précis.": "Chrome, Firefox, Edge… Nothing to install. The title is sometimes less precise.",
    "Le navigateur d'Anicord. Titre, épisode et poster toujours justes.": "Anicord's own browser. Title, episode and poster always right.",
    "Les deux": "Both", "Regarder ici en priorité, ton navigateur le reste du temps.": "Watch here first, your browser the rest of the time.",
    "Général": "General", "Lancer avec Windows": "Start with Windows", "Anicord démarre tout seul, près de l'horloge": "Anicord starts on its own, next to the clock",
    "Afficher le poster": "Show the poster", "Sinon, le logo Anicord": "Otherwise, the Anicord logo",
    "Cacher après 5 min de pause": "Hide after 5 min of pause", "Ton statut disparaît si tu arrêtes": "Your status disappears if you stop",
    "Navigateur : seulement les épisodes": "Browser: episodes only", "Ignore les vidéos sans numéro d'épisode (YouTube…)": "Ignores videos without an episode number (YouTube…)",
    "Bloquer les pubs": "Block ads", "Dans Regarder ici, avec les listes d'uBlock Origin": "In Watch here, with uBlock Origin's lists",
    "Langue": "Language", "Sites affichés": "Shown sites", "Caché sur Discord": "Hidden on Discord",
    "Pour « Regarder ici ». Ton navigateur ne dit pas à Windows sur quel site tu es.": "For “Watch here”. Your browser doesn't tell Windows which site you're on.",
    "Mise à jour prête": "Update ready", "Redémarrer": "Restart", "Mise à jour en cours…": "Downloading update…",
    "Ouvrir Anicord": "Open Anicord", "Lance un épisode, Anicord s'occupe du reste.": "Start an episode, Anicord does the rest."
  },
  ar: {
    "En ce moment": "الآن", "Regarder ici": "شاهد هنا", "Historique": "السجل", "Réglages": "الإعدادات",
    "Sites": "المواقع", "Autre site": "موقع آخر", "navigateur": "المتصفح", "EN DIRECT": "مباشر",
    "Pas connecté": "غير متصل", "Connecté à Discord": "متصل بديسكورد", "Ouvre l'appli Discord": "افتح تطبيق ديسكورد",
    "Anicord suit ce qui passe dans ton navigateur.": "يتابع Anicord ما يُعرض في متصفحك.",
    "Lance un épisode dans ton navigateur, ou dans Regarder ici.": "شغّل حلقة في متصفحك، أو في «شاهد هنا».",
    "Rien sur Discord": "لا شيء على ديسكورد", "Affiché sur Discord": "معروض على ديسكورد", "Discord fermé": "ديسكورد مغلق", "Caché": "مخفي",
    "Sur ton profil Discord": "على ملفك في ديسكورد", "Afficher sur Discord": "اعرض على ديسكورد", "Coupe pour regarder en privé": "أوقفه لتشاهد بخصوصية",
    "Corriger": "تصحيح", "Titre": "العنوان", "Saison": "الموسم", "Épisode": "الحلقة",
    "Lien du poster (https://…) — vide = automatique": "رابط الملصق (https://…) — فارغ = تلقائي", "Trouvé tout seul": "يُعثر عليه تلقائيًا",
    "Enregistrer": "حفظ", "Annuler ma correction": "إلغاء التصحيح", "Enregistré": "تم الحفظ", "Vu récemment": "شوهد مؤخرًا",
    "Rien pour l'instant.": "لا شيء حاليًا.", "Rien en cours": "لا شيء قيد التشغيل", "Anicord attend que tu lances un épisode.": "Anicord ينتظر أن تشغّل حلقة.",
    "Lu directement dans la page.": "مقروء مباشرة من الصفحة.", "Trouvé dans": "وُجد في", "En pause": "متوقف مؤقتًا", "Titre lu": "العنوان المقروء",
    "Poster pas trouvé": "لم يُعثر على الملصق", "Recherche du poster…": "جارٍ البحث عن الملصق…", "Film": "فيلم",
    "Regarde": "يشاهد", "Anime": "أنمي", "Série": "مسلسل",
    "Colle l'adresse d'un site d'anime": "الصق عنوان موقع أنمي", "Retour": "رجوع", "Suivant": "تقدّم", "Recharger": "إعادة تحميل", "Nouvel onglet": "علامة تبويب جديدة",
    "Titre, épisode et poster toujours justes. Choisis un site :": "العنوان والحلقة والملصق دائمًا صحيحة. اختر موقعًا:",
    "Crunchyroll, ADN et Netflix protègent leurs vidéos : ils s'ouvrent dans ton navigateur, et Anicord les suit quand même.": "Crunchyroll وADN وNetflix تحمي فيديوهاتها: تُفتح في متصفحك، ويتابعها Anicord رغم ذلك.",
    "Ce que tu as regardé, gardé sur ton PC.": "ما شاهدته، محفوظ على جهازك.", "Tout effacer": "مسح الكل",
    "Tout reste sur ton PC.": "كل شيء يبقى على جهازك.", "Comment Anicord trouve ce que tu regardes": "كيف يعرف Anicord ما تشاهده",
    "Ton navigateur": "متصفحك", "Chrome, Firefox, Edge… Rien à installer. Le titre est parfois moins précis.": "Chrome وFirefox وEdge… لا شيء لتثبيته. العنوان أحيانًا أقل دقة.",
    "Le navigateur d'Anicord. Titre, épisode et poster toujours justes.": "متصفح Anicord. العنوان والحلقة والملصق دائمًا صحيحة.",
    "Les deux": "الاثنان", "Regarder ici en priorité, ton navigateur le reste du temps.": "«شاهد هنا» أولًا، ومتصفحك في باقي الوقت.",
    "Général": "عام", "Lancer avec Windows": "التشغيل مع ويندوز", "Anicord démarre tout seul, près de l'horloge": "يبدأ Anicord وحده، بجانب الساعة",
    "Afficher le poster": "عرض الملصق", "Sinon, le logo Anicord": "وإلا، شعار Anicord",
    "Cacher après 5 min de pause": "إخفاء بعد 5 دقائق من الإيقاف", "Ton statut disparaît si tu arrêtes": "تختفي حالتك إذا توقفت",
    "Navigateur : seulement les épisodes": "المتصفح: الحلقات فقط", "Ignore les vidéos sans numéro d'épisode (YouTube…)": "يتجاهل الفيديوهات بدون رقم حلقة (YouTube…)",
    "Bloquer les pubs": "حظر الإعلانات", "Dans Regarder ici, avec les listes d'uBlock Origin": "في «شاهد هنا»، بقوائم uBlock Origin",
    "Langue": "اللغة", "Sites affichés": "المواقع المعروضة", "Caché sur Discord": "مخفي على ديسكورد",
    "Pour « Regarder ici ». Ton navigateur ne dit pas à Windows sur quel site tu es.": "لـ«شاهد هنا». متصفحك لا يخبر ويندوز بالموقع الذي أنت عليه.",
    "Mise à jour prête": "التحديث جاهز", "Redémarrer": "إعادة التشغيل", "Mise à jour en cours…": "جارٍ تنزيل التحديث…",
    "Ouvrir Anicord": "افتح Anicord", "Lance un épisode, Anicord s'occupe du reste.": "شغّل حلقة، وAnicord يتكفل بالباقي."
  }
};
let LANG = "fr";
const t = (fr) => (DICT[LANG] && DICT[LANG][fr]) || fr;

// Traduit les textes écrits dans la page (le français d'origine est gardé pour changer de langue).
const ORIGINAL = new WeakMap();
function translatePage(lang) {
  if (lang === LANG && document.documentElement.lang === lang) return;
  LANG = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    if (n.parentElement.closest("[data-live]")) continue; // rempli par le script
    if (!ORIGINAL.has(n)) ORIGINAL.set(n, n.nodeValue);
    const fr = ORIGINAL.get(n), key = fr.trim();
    if (key) n.nodeValue = fr.replace(key, t(key));
  }
  for (const el of document.querySelectorAll("[placeholder],[title]")) {
    for (const a of ["placeholder", "title"]) {
      if (!el.hasAttribute(a)) continue;
      const k = "fr" + a;
      el.dataset[k] ??= el.getAttribute(a);
      el.setAttribute(a, t(el.dataset[k]));
    }
  }
}

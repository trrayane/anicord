<p align="center">
  <img src="docs/banner.png" alt="Anicord : ce que tu regardes, en direct sur Discord" width="100%">
</p>

<p align="center">
  <a href="https://anicord.vercel.app"><b>Site</b></a> ·
  <a href="#télécharger"><b>Télécharger</b></a> ·
  <a href="#nouveau--lappli-anicord">L'appli</a> ·
  <a href="#ta-première-activité">Premiers pas</a> ·
  <a href="#comment-cest-construit">Comment c'est construit</a> ·
  <a href="#lextension-chrome">L'extension</a> ·
  <a href="#faq">FAQ</a>
</p>

<p align="center">
  <a href="https://github.com/trrayane/anicord/releases/latest"><img src="https://img.shields.io/github/v/release/trrayane/anicord?style=flat-square&color=0a0a0d&label=version" alt="Version"></a>
  <a href="https://github.com/trrayane/anicord/releases"><img src="https://img.shields.io/github/downloads/trrayane/anicord/total?style=flat-square&color=0a0a0d&label=t%C3%A9l%C3%A9chargements" alt="Téléchargements"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-0a0a0d?style=flat-square" alt="Licence MIT"></a>
</p>

**Anicord** met sur ton profil Discord ce que tu regardes : l'anime, la série ou le film, avec la bonne saison, l'épisode, le temps qui défile et le vrai poster. Tu lances un épisode, tes amis le voient. Pas de compte, pas de réglage, rien à lancer à la main.

**Site :** [anicord.vercel.app](https://anicord.vercel.app)

> [!NOTE]
> **Nouveau en 2.0 : l'appli Anicord.** Un seul `.exe`, rien à mettre dans Chrome. Elle marche sur **Windows** avec n'importe quel navigateur et l'**appli** Discord. L'extension Chrome reste disponible.

## Nouveau : l'appli Anicord

<p align="center"><img src="docs/app.png" alt="L'appli Anicord : Vinland Saga, saison 2, épisode 12, affiché sur Discord" width="100%"></p>

<table>
<tr>
<td width="50%"><img src="docs/app-here.png" alt="Regarder ici"></td>
<td width="50%"><img src="docs/app-mini.png" alt="La petite fenêtre près de l'horloge"></td>
</tr>
<tr>
<td align="center"><sub><b>Regarder ici.</b> Le site s'ouvre dans Anicord, avec des onglets. Titre, épisode et poster toujours justes.</sub></td>
<td align="center"><sub><b>Près de l'horloge.</b> Un clic sur l'icône : ce qui passe, et l'interrupteur pour regarder en privé.</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/app-history.png" alt="Historique"></td>
<td width="50%"><img src="docs/app-settings.png" alt="Réglages"></td>
</tr>
<tr>
<td align="center"><sub><b>Historique.</b> Ce que tu as regardé, gardé sur ton PC.</sub></td>
<td align="center"><sub><b>Réglages.</b> Navigateur, Regarder ici ou les deux, lancement avec Windows, sites cachés.</sub></td>
</tr>
</table>

Tu installes, c'est tout. Anicord démarre avec Windows et attend près de l'horloge. Il trouve ce que tu regardes de deux façons :

| | Dans ton navigateur | Dans Anicord (« Regarder ici ») |
|---|---|---|
| Comment | Chrome, Edge, Firefox, Brave… Windows sait quelle vidéo joue, Anicord lit son titre | Tu ouvres le site dans l'appli, Anicord lit la page et le lecteur |
| Précision | Bonne, le titre est parfois à corriger | Titre, saison, épisode et poster toujours justes |
| Sites | Tous, y compris Crunchyroll, ADN et Netflix | anime-sama, witanime, YouTube et les sites sans protection vidéo |

- **Connexion à Discord :** rien à faire. Garde l'appli Discord ouverte, Anicord affiche le statut sur le compte connecté. Pas de mot de passe.
- **En privé :** un interrupteur coupe l'affichage, et chaque site peut être caché.
- **Corriger :** titre, saison, épisode ou poster, Anicord s'en souvient.
- **Historique :** ce que tu as regardé, gardé sur ton PC.
- **Sites arabes :** « الحلقة » et « الموسم » sont compris.

> [!TIP]
> Par défaut, seules les vidéos du navigateur avec un numéro d'épisode s'affichent, pour que tes vidéos YouTube ne finissent pas sur ton profil. Ça se change dans **Réglages**.

## Le problème

Discord sait afficher tes jeux, ta musique Spotify… mais pas ce que tu regardes sur Crunchyroll, ADN ou n'importe quel lecteur en ligne.

| Aujourd'hui | Ce qui coince |
|---|---|
| Rien ne s'affiche quand tu regardes dans le navigateur | Discord ne voit pas les onglets de Chrome |
| Les extensions qui existent affichent le titre brut de la page | « Regarder Avengers Doomsday film complet HD VF streaming » sur ton profil |
| Le poster est faux ou absent | La saison 3 à la place de la saison finale, ou l'affiche d'un autre anime |
| Il faut lancer un programme à côté à chaque fois | Tu oublies, et ça ne marche plus |

**Anicord règle ça sans que tu aies à y penser.**

## Ta première activité

1. **Télécharge et lance** [`anicord-app-setup.exe`](https://github.com/trrayane/anicord/releases/latest/download/anicord-app-setup.exe).
   Si Windows affiche « Windows a protégé votre ordinateur » : **Informations complémentaires → Exécuter quand même** (le fichier n'est pas signé).
2. **Ouvre l'appli Discord et lance un épisode**, dans ton navigateur ou dans **Regarder ici**. Ton profil change en quelques secondes.

<details>
<summary><b>Avec l'extension Chrome</b></summary>
<br>

1. **Télécharge et lance** [`anicord-setup.exe`](https://github.com/trrayane/anicord/releases/latest/download/anicord-setup.exe). Il installe le programme et ouvre le dossier de l'extension, dont le chemin est déjà copié.
   Si Windows affiche « Windows a protégé votre ordinateur » : **Informations complémentaires → Exécuter quand même** (le fichier n'est pas signé).
2. **Ajoute l'extension** : ouvre `chrome://extensions`, active **Developer mode** en haut à droite, clique sur **Load unpacked**, fais **Ctrl + V** dans la barre du haut puis **Select Folder**.
3. **Épingle-la** : pièce de puzzle → épingle à côté d'Anicord.
4. **Ouvre l'appli Discord et lance un épisode.** Ton profil change en quelques secondes.

Crunchyroll et ADN sont activés d'office. Sur un autre site, clique sur l'icône Anicord et allume l'interrupteur du site.

</details>

## Ce qui marche, et ce qui pas encore

| Marche | Pas encore |
|---|---|
| Animes, séries et films, dans n'importe quel lecteur vidéo | Firefox avec l'extension (l'appli, elle, le voit) |
| Saisons, parties, « saison finale » et épisodes | Téléphone |
| Posters AniList, Kitsu, Jikan, TVMaze, Wikipédia (EN et FR) | Chrome Web Store (installation en mode développeur pour l'instant) |
| Lecture / pause et temps restant sur Discord | Mac et Linux pour l'appli |
| Correction manuelle du titre, de l'épisode et du poster | Alerte de nouvelle version |
| Installeur Windows qui se désinstalle proprement | Synchronisation avec ta liste AniList |

## L'extension Chrome

L'autre façon d'utiliser Anicord, pour ceux qui préfèrent : une extension Chrome et un petit programme. Elle s'installe en mode développeur.

### Comment elle marche

<p align="center"><img src="docs/how-it-works.png" alt="La page, l'extension, le programme, Discord" width="100%"></p>

- **L'extension** lit la vidéo de la page : titre, saison, partie, épisode, temps, lecture ou pause.
- **Le programme**, démarré par Chrome quand il en a besoin, envoie tout ça à Discord. Il s'arrête tout seul quand tu fermes le navigateur.
- **Les titres sont nettoyés** avant d'arriver sur ton profil, et le poster est **vérifié** avant d'être affiché.

<table>
<tr>
<td width="50%"><img src="docs/features/poster.png" alt="Le bon poster"></td>
<td width="50%"><img src="docs/features/titles.png" alt="Des titres propres"></td>
</tr>
<tr>
<td width="50%"><img src="docs/features/auto.png" alt="Rien à lancer"></td>
<td width="50%"><img src="docs/features/privacy.png" alt="Pas de compte, pas de serveur"></td>
</tr>
</table>

### Dans Chrome

<table>
<tr>
<td width="55%" align="center"><img src="docs/discord.png" alt="Activité Anicord sur un profil Discord"></td>
<td width="45%" align="center"><img src="docs/popup.png" alt="Fenêtre de l'extension Anicord" width="320"></td>
</tr>
<tr>
<td align="center"><sub><b>Sur ton profil Discord.</b> Titre propre, saison, épisode, temps et poster, avec le badge lecture / pause dans le coin.</sub></td>
<td align="center"><sub><b>Dans Chrome.</b> Ce qui est affiché, l'interrupteur par site et les corrections.</sub></td>
</tr>
</table>

## Comment c'est construit

L'appli trouve la vidéo de deux façons, puis parle à Discord par son canal local :

```mermaid
flowchart LR
    A[Vidéo dans ton navigateur] -->|Windows : titre · temps| C[Appli Anicord]
    B[Page dans « Regarder ici »] -->|titre · épisode · temps| C
    C -->|Rich Presence| D[Appli Discord]
```

| Morceau | Technique |
|---|---|
| Appli | Electron, interface en HTML / CSS / JS sans framework, lecture des médias Windows en PowerShell |
| Extension | Chrome Manifest V3, JavaScript sans dépendance |
| Posters | AniList · Jikan (MyAnimeList) · Kitsu pour l'animation, TVMaze pour les séries, Wikipédia EN/FR pour les films, avec vérification du titre et de la saison |
| Programme | Node.js, aucune dépendance, parle à Discord par son canal local |
| Installeur | Un seul `.exe` (Node intégré), empreinte SHA-256 publiée à chaque version |

## Télécharger

<p>
  <img src="extension/icons/icon128.png" alt="" width="64" align="left">
  <b>Anicord pour Windows</b><br>
  Windows 10 ou 11 · n'importe quel navigateur · appli Discord
</p>
<br clear="left">

<p>
  <a href="https://github.com/trrayane/anicord/releases/latest/download/anicord-app-setup.exe"><img src="docs/download-windows.svg" alt="Télécharger pour Windows" width="300"></a>
</p>

Tu préfères l'extension Chrome ? [`anicord-setup.exe`](https://github.com/trrayane/anicord/releases/latest/download/anicord-setup.exe).

<details>
<summary><b>Vérifier que le fichier est authentique</b></summary>
<br>

Télécharge Anicord seulement depuis les [Releases](https://github.com/trrayane/anicord/releases) de ce dépôt. Chaque Release donne l'empreinte **SHA-256** de l'installeur. Dans PowerShell :

```powershell
Get-FileHash .\anicord-app-setup.exe
```

Le résultat doit être exactement le même. Sinon, ne lance pas le fichier.

</details>

<details>
<summary><b>Installation manuelle (Mac, Linux, ou sans le .exe)</b></summary>
<br>

1. Installe [Node.js](https://nodejs.org) (version LTS).
2. Télécharge ce dépôt (**Code → Download ZIP**) et dézippe-le à un endroit définitif.
3. Windows : double-clique sur `programme/installer.bat`. Mac / Linux : `node programme/install.js`.
4. Charge le dossier `extension` dans Chrome comme à l'étape 2.

Si tu déplaces le dossier, relance l'installation.

</details>

<details>
<summary><b>Mettre à jour</b></summary>
<br>

**Appli :** télécharge le nouvel `anicord-app-setup.exe` et lance-le, il remplace l'ancienne version.

**Extension :** télécharge le nouvel `anicord-setup.exe`, lance-le et choisis **1 = Réinstaller**. Puis clique sur ↻ sous Anicord dans `chrome://extensions`.

</details>

<details>
<summary><b>Désinstaller</b></summary>
<br>

**Appli :** **Paramètres Windows → Applications → Applications installées → Anicord → Désinstaller**.

**Extension :**

1. **Paramètres Windows → Applications → Applications installées → Anicord → Désinstaller**, ou relance `anicord-setup.exe` et choisis **2**. Installation manuelle : `programme/desinstaller.bat`.
2. Dans `chrome://extensions`, clique sur **Remove** sous Anicord.

</details>

## FAQ

<details>
<summary><b>Rien ne s'affiche sur mon profil</b></summary>
<br>

- Il faut l'**appli** Discord sur le même PC, pas Discord dans le navigateur ni sur téléphone.
- Dans Discord : **Paramètres → Confidentialité des activités → Partager mon activité** doit être activé.
- Les vidéos de moins de 3 minutes sont ignorées (pubs, bandes-annonces).
- Recharge la page de l'épisode après avoir installé ou mis à jour l'extension.

</details>

<details>
<summary><b>Le point est rouge ou orange dans la fenêtre</b></summary>
<br>

- **Rouge** : le programme n'est pas installé. Relance `anicord-setup.exe`, puis redémarre Chrome.
- **Orange** : Discord n'est pas ouvert. Lance l'appli, Anicord se reconnecte tout seul.

</details>

<details>
<summary><b>Le poster n'est pas le bon</b></summary>
<br>

Quand une série a exactement le même nom qu'un anime, les deux peuvent se confondre. Icône Anicord → **Corriger le titre, l'épisode ou le poster**, puis colle le lien `https://` de la bonne image. Il est gardé pour ce titre.

</details>

<details>
<summary><b>Mes amis doivent-ils installer quelque chose ?</b></summary>
<br>

Non. Seule la personne qui regarde installe Anicord.

</details>

## Sécurité et vie privée

- **Aucun port ouvert.** L'extension et le programme passent par le canal natif de Chrome, réservé à l'extension Anicord.
- **Les sites ne contrôlent pas ton profil.** Le poster vient toujours des sources ci-dessus, jamais de la page, et les réglages ne s'acceptent que depuis la fenêtre d'Anicord.
- **Rien n'est envoyé** pour les sites désactivés. Pour les autres, seul le **titre** part vers Discord et vers les sources de posters.
- **Aucun compte, aucune publicité, aucune statistique.**

## Développement

```
extension/              Extension Chrome (Manifest V3)
├─ content.js           repère la vidéo dans la page et les lecteurs intégrés
├─ parse.js             déduit titre, saison, partie et épisode
├─ posters.js           cherche le poster et vérifie le titre
├─ background.js        relie la page, la fenêtre et le programme
└─ popup.html / .js     la fenêtre de l'extension
programme/
├─ index.js             parle à Discord (Node 18+, aucune dépendance)
├─ setup.js             installeur Windows, compilé en anicord-setup.exe
├─ build-exe.js         fabrique dist/anicord-setup.exe
├─ install.js           installation manuelle (Windows, Mac, Linux)
└─ config.json          Application ID Discord
app/                    l'appli Windows (Electron)
├─ main.js              fenêtres, onglets « Regarder ici », réglages, historique
├─ media.ps1            lit la vidéo qui joue dans le navigateur (Windows)
├─ watch.cjs            repère la vidéo et le titre dans les pages de l'appli
├─ discord.js           parle à Discord
└─ ui/                  l'interface (HTML, CSS, JS sans framework)
site/                   la page anicord.vercel.app (HTML et CSS, sans build)
```

```
node --test extension/parse.test.js extension/posters.test.mjs programme/index.test.js
node programme/build-exe.js
cd app && npm install && npm start      # lancer l'appli
cd app && npm run dist                  # fabriquer app/dist/Anicord Setup x.y.z.exe
```

Pour publier : change `version` dans `extension/manifest.json`, lance les tests et le build, puis crée une Release avec `dist/anicord-setup.exe` et l'empreinte de `dist/anicord-setup.exe.sha256`.

Pour mettre le site à jour : `cd site`, puis `vercel deploy --prod`.

Pour utiliser ta propre application Discord : crée-la sur le [portail développeur](https://discord.com/developers/applications) et mets son *Application ID* dans `programme/config.json`. Son nom est celui affiché après « Regarde ».

## Licence

Code sous licence [MIT](LICENSE). Le logo Mahoraga (`extension/icons/`) n'est pas couvert par cette licence. La police Instrument Serif (`extension/fonts/`) est sous [SIL Open Font License](extension/fonts/OFL.txt).

<p align="center"><br><img src="extension/icons/icon128.png" alt="Anicord" width="48"></p>

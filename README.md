<p align="center">
  <img src="docs/banner.png" alt="Anicord : ce que tu regardes, en direct sur ton profil Discord" width="100%">
</p>

<p align="center">
  <a href="https://github.com/trrayane/anicord/releases/latest/download/anicord-setup.exe"><img src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger_pour_Windows-000000?style=for-the-badge&logo=windows&logoColor=white" alt="Télécharger pour Windows"></a>
</p>

<p align="center">
  <a href="https://github.com/trrayane/anicord/releases/latest"><img src="https://img.shields.io/github/v/release/trrayane/anicord?style=flat-square&color=000&label=version" alt="Version"></a>
  <a href="https://github.com/trrayane/anicord/releases"><img src="https://img.shields.io/github/downloads/trrayane/anicord/total?style=flat-square&color=000&label=t%C3%A9l%C3%A9chargements" alt="Téléchargements"></a>
  <img src="https://img.shields.io/badge/Chrome_·_Edge_·_Brave_·_Opera-000?style=flat-square&logo=googlechrome&logoColor=white" alt="Navigateurs">
  <img src="https://img.shields.io/badge/Discord-Rich_Presence-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord Rich Presence">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-000?style=flat-square" alt="Licence MIT"></a>
</p>

<p align="center">
  <a href="#installation">Installation</a> ·
  <a href="#fonctionnalités">Fonctionnalités</a> ·
  <a href="#comment-ça-marche">Comment ça marche</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#développement">Développement</a>
</p>

---

**Anicord** affiche sur ton profil Discord l'anime, la série ou le film que tu regardes dans ton navigateur : le titre, la saison, l'épisode, la progression en direct et le poster. Tu lances un épisode et tes amis le voient. Il n'y a rien à lancer, rien à configurer, et aucun compte à créer.

<table>
<tr>
<td width="55%" align="center"><img src="docs/discord.png" alt="Activité Anicord sur un profil Discord"></td>
<td width="45%" align="center"><img src="docs/popup.png" alt="Fenêtre de l'extension Anicord" width="300"></td>
</tr>
<tr>
<td align="center"><sub><b>Sur ton profil Discord</b> : titre propre, saison, épisode, temps et poster, avec Mahoraga ▶ / ⏸ dans le coin.</sub></td>
<td align="center"><sub><b>Dans Chrome</b> : ce qui est envoyé, l'activation par site et les corrections.</sub></td>
</tr>
</table>

## Fonctionnalités

| | |
|---|---|
| **Détection automatique** | Titre, saison et épisode lus sur la page, y compris dans les lecteurs intégrés. |
| **Titres propres** | « Shingeki no Kyojin The Final Season Part 2 » devient **Shingeki no Kyojin** · *Saison finale · Partie 2 · Épisode 9*. |
| **Le bon poster** | Cherché dans 5 sources, avec une vérification du titre pour ne jamais afficher celui d'un autre anime. |
| **Progression en direct** | Barre de temps sur Discord, pastille ▶ / ⏸ et « En pause » quand tu t'arrêtes. |
| **Zéro manipulation** | Chrome démarre Anicord quand tu regardes et l'arrête quand tu le fermes. |
| **Site par site** | Crunchyroll et ADN sont activés par défaut. Les autres sites s'activent d'un clic, et rien n'est envoyé pour les sites désactivés. |
| **Corrections manuelles** | Titre, épisode ou poster, retenus pour la suite. |
| **Léger** | Environ 50 Mo de mémoire, presque aucun processeur. Aucune dépendance à installer. |

## Installation

> **Il te faut** Windows 10 ou 11, Chrome (ou Edge, Brave, Opera) et l'**appli** Discord.

**1. Installe Anicord**

Télécharge **[`anicord-setup.exe`](https://github.com/trrayane/anicord/releases/latest/download/anicord-setup.exe)** et double-clique dessus. L'installeur copie Anicord dans `%LOCALAPPDATA%\Anicord`, l'inscrit dans Chrome et Edge, l'ajoute aux *Applications installées* de Windows, puis ouvre le dossier de l'extension, dont le chemin est déjà copié.

> [!NOTE]
> Le fichier n'est pas signé, donc Windows peut afficher « Windows a protégé votre ordinateur ». Clique sur **Informations complémentaires → Exécuter quand même**.

**2. Ajoute l'extension à Chrome**

1. Ouvre `chrome://extensions` et active **Developer mode** (en haut à droite).
2. Clique sur **Load unpacked**, fais **Ctrl + V** dans la barre du haut, puis **Select Folder**.
3. Pièce de puzzle 🧩 → épingle 📌 à côté d'Anicord, pour garder l'icône visible.

**3. Regarde**

Ouvre l'appli Discord et lance un épisode. Ton profil se met à jour en quelques secondes.

<details>
<summary><b>Vérifier que le fichier est authentique</b></summary>
<br>

Télécharge Anicord uniquement depuis les [Releases](https://github.com/trrayane/anicord/releases) de ce dépôt. Chaque Release indique l'empreinte **SHA-256** de l'installeur. Dans PowerShell :

```powershell
Get-FileHash .\anicord-setup.exe
```

Le résultat doit être exactement celui de la Release. S'il est différent, ne lance pas le fichier.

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

Télécharge le nouvel `anicord-setup.exe`, lance-le et choisis **1 = Réinstaller**. Ensuite, clique sur ↻ sous Anicord dans `chrome://extensions`.

</details>

## Utilisation

| Je veux… | Comment |
|---|---|
| Regarder sur **Crunchyroll** ou **ADN** | Rien à faire, ils sont activés par défaut. |
| Activer **un autre site** | Icône Anicord → allume l'interrupteur du site. |
| **Ne plus rien afficher** pour un site | Éteins son interrupteur. |
| Corriger un **titre** ou un **épisode** | Icône Anicord → **Corriger le titre, l'épisode ou le poster**. |
| Choisir **mon propre poster** | Même menu : colle le lien `https://` d'une image (clic droit sur l'image → *Copier l'adresse de l'image*). |

Un titre ou un poster corrigé est retenu pour toujours. Un épisode corrigé vaut pour la page en cours, jusqu'à la fermeture du navigateur.

## Comment ça marche

Une extension de navigateur ne peut pas parler directement à l'appli Discord. Anicord est donc fait de deux parties qui communiquent par un canal privé ouvert par Chrome :

```mermaid
flowchart LR
    A[Site de streaming] -->|titre · épisode · temps| B[Extension Chrome]
    B -->|canal privé de Chrome| C[Programme Anicord]
    C -->|Rich Presence| D[Appli Discord]
    D --> E[Ton profil]
```

1. **L'extension** repère la vidéo, lit le titre, la saison, l'épisode et la position, et sait si c'est en lecture ou en pause.
2. Elle cherche le **poster** source par source, en vérifiant chaque fois que le titre correspond :

   | Source | Utilisée pour |
   |---|---|
   | AniList · Jikan (MyAnimeList) · Kitsu | animes et films d'animation |
   | TVMaze | séries |
   | Wikipédia | films |

3. **Le programme Anicord**, lancé par Chrome, transmet le tout à Discord. Il s'arrête tout seul quand tu fermes le navigateur.

## Sécurité et vie privée

- **Aucun port ouvert.** L'extension et le programme communiquent par le canal natif de Chrome, et seule l'extension Anicord y a accès.
- **Les sites ne contrôlent pas ton profil.** Le poster vient toujours des sources ci-dessus, jamais de la page. Les réglages ne s'acceptent que depuis la fenêtre d'Anicord.
- **Rien n'est envoyé** pour les sites que tu n'as pas activés. Pour ceux que tu actives, seul le **titre** part vers Discord et vers les sources de posters.
- **Aucun compte, aucune publicité, aucune statistique.** Tout tourne sur ton PC.
- **Build vérifiable** : les outils de fabrication ont des versions figées, et chaque installeur publié est accompagné de son empreinte SHA-256.

## FAQ

<details>
<summary><b>Rien ne s'affiche sur mon profil</b></summary>
<br>

- Il faut l'**appli** Discord sur le même PC : pas Discord dans le navigateur ni sur téléphone.
- Dans Discord : **Paramètres → Confidentialité des activités → Partager mon activité** doit être activé.
- Les vidéos de moins de 3 minutes sont ignorées (publicités, bandes-annonces).
- Recharge la page de l'épisode après avoir installé ou mis à jour l'extension.

</details>

<details>
<summary><b>Le point est rouge ou orange dans la fenêtre</b></summary>
<br>

- 🔴 **Rouge** : le programme n'est pas installé. Relance `anicord-setup.exe`, puis redémarre Chrome.
- 🟠 **Orange** : Discord n'est pas ouvert. Lance l'appli Discord : Anicord se reconnecte tout seul en 10 secondes environ.

</details>

<details>
<summary><b>Le poster n'est pas le bon</b></summary>
<br>

Quand une série porte exactement le même nom qu'un anime, les deux peuvent être confondus. Ouvre Anicord → **Corriger le titre, l'épisode ou le poster** et colle le lien de la bonne image : il est gardé pour ce titre.

Si la fenêtre affiche « Poster introuvable (…) », la raison est entre parenthèses, et Discord montre l'icône Anicord à la place.

</details>

<details>
<summary><b>Mes amis doivent-ils installer quelque chose pour voir mon activité ?</b></summary>
<br>

Non. Seule la personne qui regarde installe Anicord. Tout le monde voit l'activité sur son profil.

</details>

<details>
<summary><b>Ça marche sur Mac, Linux, Firefox ou téléphone ?</b></summary>
<br>

Mac et Linux : oui, avec l'installation manuelle (moins testée que Windows). Firefox et téléphone : pas encore, voir la feuille de route.

</details>

## Désinstaller

1. **Paramètres Windows → Applications → Applications installées → Anicord → ⋯ → Désinstaller.**
   Tu peux aussi relancer `anicord-setup.exe` et choisir **2**. Installation manuelle : `programme/desinstaller.bat`.
2. Dans `chrome://extensions`, clique sur **Remove** sous Anicord.

## Feuille de route

- [x] Installeur Windows en un fichier
- [x] Posters pour animes, films et séries
- [x] Titres de saison propres et pastille ▶ / ⏸
- [x] Communication sans serveur local
- [ ] Mode privé : regarder sans rien afficher
- [ ] Alerte de nouvelle version dans la fenêtre
- [ ] « Épisode 9 / 12 » et bouton « Voir sur AniList »
- [ ] Synchronisation de la liste AniList
- [ ] Firefox
- [ ] Chrome Web Store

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
```

**Tests** : lecture des titres, choix du bon poster, et échange complet Chrome → programme → Discord avec un faux Discord.

```
node --test extension/parse.test.js extension/posters.test.mjs programme/index.test.js
```

**Installeur** (Windows, Node 20.12+) : un seul `.exe` qui contient Node, le programme et l'extension, avec l'icône Mahoraga et son empreinte SHA-256.

```
node programme/build-exe.js
```

**Publier une version** : change `version` dans `extension/manifest.json`, lance les tests et le build, puis crée une Release avec `dist/anicord-setup.exe` et l'empreinte de `dist/anicord-setup.exe.sha256`.

**Ta propre application Discord** : crée-la sur le [portail développeur](https://discord.com/developers/applications), puis mets son *Application ID* dans `programme/config.json`. Son nom est celui affiché après « Regarde ».

## Licence

Le code est sous licence [MIT](LICENSE). Le logo Mahoraga (`extension/icons/`) n'est pas couvert par cette licence.

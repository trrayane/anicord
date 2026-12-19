<div align="center">

<img src="extension/icons/logo.png" alt="Logo Anicord" width="120">

# Anicord

**Affiche sur ton profil Discord l'anime, la série ou le film que tu regardes :**<br>
**titre, saison, épisode, progression et poster.**

[![Télécharger pour Windows](https://img.shields.io/badge/T%C3%A9l%C3%A9charger-Windows-000000?style=for-the-badge&logo=windows)](https://github.com/trrayane/anicord/releases/latest/download/anicord-setup.exe)

![Chrome](https://img.shields.io/badge/Chrome-Edge%20%C2%B7%20Brave%20%C2%B7%20Opera-555?logo=googlechrome&logoColor=white)
![Discord](https://img.shields.io/badge/Discord-Rich%20Presence-5865F2?logo=discord&logoColor=white)
![Gratuit](https://img.shields.io/badge/gratuit-sans%20compte-2ea44f)

</div>

---

## Aperçu

<table>
<tr>
<th>Sur ton profil Discord</th>
<th>Dans Chrome</th>
</tr>
<tr>
<td align="center"><img src="docs/discord.png" alt="Activité Anicord sur un profil Discord" width="380"></td>
<td align="center"><img src="docs/popup.png" alt="Fenêtre de l'extension Anicord" width="320"></td>
</tr>
<tr>
<td>Tes amis voient ce que tu regardes, l'épisode, le temps écoulé et le poster.</td>
<td>Un clic sur Mahoraga montre ce qui est envoyé, et permet d'activer un site ou de corriger un titre.</td>
</tr>
</table>

## Fonctionnalités

- 🎬 **Titre, saison et épisode** détectés automatiquement sur la page.
- 🖼️ **Le bon poster**, trouvé tout seul pour les animes, les films et les séries.
- ⏱️ **Barre de progression** en direct sur Discord, avec « En pause » quand tu mets pause.
- ⚡ **Rien à lancer** : Chrome démarre Anicord quand tu regardes, et l'arrête quand tu le fermes.
- 🔒 **Respect de la vie privée** : rien n'est envoyé pour les sites que tu n'as pas activés.
- ✏️ **Correction à la main** du titre, de l'épisode ou du poster, si un site les écrit mal.
- 🪶 **Léger** : environ 50 Mo de mémoire, presque rien en processeur.

## Installation (Windows)

1. **Télécharge [`anicord-setup.exe`](https://github.com/trrayane/anicord/releases/latest/download/anicord-setup.exe)** (environ 85 Mo, icône Mahoraga) et double-clique dessus. Pas besoin d'installer Node.js.
   > Windows peut afficher « Windows a protégé votre ordinateur » : le fichier n'est pas signé. Clique sur **Informations complémentaires → Exécuter quand même**.
   >
   > **Vérifier que le fichier est authentique** : télécharge-le uniquement depuis les [Releases](https://github.com/trrayane/anicord/releases). Dans PowerShell, `Get-FileHash anicord-setup.exe` doit donner exactement l'empreinte SHA-256 écrite dans la Release.
2. L'installeur copie Anicord dans `%LOCALAPPDATA%\Anicord`, l'inscrit dans Chrome et Edge, et l'ajoute aux **Applications installées** de Windows. Il ouvre ensuite le dossier de l'extension, dont le chemin est déjà copié.
3. Dans Chrome, ouvre `chrome://extensions` et active **Developer mode** (en haut à droite).
4. Clique sur **Load unpacked**, colle le chemin avec **Ctrl + V** dans la barre du haut, puis **Select Folder**.
5. Clique sur la pièce de puzzle 🧩 puis sur l'épingle 📌 à côté d'Anicord pour garder l'icône visible.

Ouvre l'**appli Discord**, lance un épisode : c'est tout. ✨

<details>
<summary><b>Installation manuelle (Mac, Linux, ou sans le .exe)</b></summary>

1. Installe [Node.js](https://nodejs.org) (version LTS).
2. Télécharge ce dépôt (**Code → Download ZIP**) et dézippe-le à un endroit définitif.
3. Windows : double-clique sur `programme/installer.bat`. Mac / Linux : `node programme/install.js`.
4. Charge le dossier `extension` dans Chrome comme ci-dessus (étapes 3 à 5).

Si tu déplaces le dossier, relance l'installation.

</details>

## Utilisation

| Je veux… | Comment |
|---|---|
| Regarder sur **Crunchyroll** ou **ADN** | Rien à faire, ils sont activés par défaut. |
| Activer **un autre site** | Clique sur l'icône Anicord et allume l'interrupteur du site. |
| Corriger un **titre** ou un **épisode** | Icône Anicord → **Corriger le titre, l'épisode ou le poster**. |
| Mettre **mon propre poster** | Même menu : colle le lien d'une image (clic droit sur l'image → *Copier l'adresse de l'image*). |
| **Ne plus afficher** un site | Éteins son interrupteur dans la fenêtre. |

Un titre ou un poster corrigé est retenu pour toujours. Un épisode corrigé vaut pour la page en cours, jusqu'à la fermeture du navigateur.

## Comment ça marche

Une extension de navigateur ne peut pas parler à l'appli Discord. Anicord a donc deux parties :

```mermaid
flowchart LR
    A[Site de streaming] -->|titre, épisode, temps| B[Extension Chrome]
    B -->|lien ouvert par Chrome| C[Programme Anicord<br>sur ton PC]
    C -->|Rich Presence| D[Appli Discord]
    D --> E[Ton profil]
```

1. **L'extension** repère la vidéo sur la page. Elle lit le titre, la saison, l'épisode, la position, et si c'est en lecture ou en pause.
2. Elle cherche le **poster** dans plusieurs sources, l'une après l'autre :

   | Source | Pour |
   |---|---|
   | AniList, Jikan (MyAnimeList), Kitsu | les animes et les films d'animation |
   | TVMaze | les séries |
   | Wikipédia | les films |

   Elle vérifie que le titre trouvé correspond bien, pour ne pas afficher le poster d'un autre anime au nom proche.
3. **Le programme Anicord**, lancé par Chrome, transmet le tout à Discord.

## Si rien ne s'affiche

<details>
<summary><b>Le profil Discord ne montre rien</b></summary>

- Il faut l'**appli** Discord sur le même PC, pas Discord dans le navigateur ni sur téléphone.
- Dans Discord : **Paramètres → Confidentialité de l'activité → Partager mon activité** doit être activé.
- Les vidéos de moins de 3 minutes sont ignorées (pubs, bandes-annonces).
- Recharge la page d'anime après avoir installé ou mis à jour l'extension.

</details>

<details>
<summary><b>Le point est rouge ou orange dans la fenêtre</b></summary>

- 🔴 **Rouge** : le programme n'est pas installé. Relance `anicord-setup.exe` (ou `installer.bat`), puis redémarre Chrome.
- 🟠 **Orange** : Discord n'est pas ouvert. Lance l'appli Discord. Anicord se reconnecte tout seul en 10 secondes environ.

</details>

<details>
<summary><b>Le poster n'est pas le bon</b></summary>

Quand une série porte le même nom qu'un anime, Anicord peut confondre les deux. Ouvre la fenêtre Anicord → **Corriger le titre, l'épisode ou le poster**, et colle le lien de la bonne image. Elle est gardée pour ce titre.

Si la fenêtre affiche « Poster introuvable (…) », la raison est écrite entre parenthèses, et Discord montre l'icône Anicord à la place. Anicord n'utilise jamais l'image de la page : un site ne peut pas choisir ce qui s'affiche sur ton profil.

</details>

## Désinstaller

1. **Paramètres Windows → Applications → Applications installées → Anicord → ⋯ → Désinstaller.**
   (Ou relance `anicord-setup.exe` et choisis **2**. Installation manuelle : `programme/desinstaller.bat`.)
2. Dans `chrome://extensions`, clique sur **Remove** sous Anicord.

## Vie privée

- Rien n'est envoyé pour les sites que tu n'as pas activés.
- Le **titre** de ce que tu regardes est envoyé à Discord, et aux sources de posters (AniList, Jikan, Kitsu, TVMaze, Wikipédia) pour trouver l'image.
- Aucun compte, aucune publicité, aucune statistique. Tout tourne sur ton PC.

## Pour les développeurs

```
extension/          Extension Chrome (Manifest V3)
  content.js        repère la vidéo dans la page et les lecteurs intégrés
  parse.js          déduit titre / saison / épisode
  posters.js        cherche le poster et vérifie le titre
  background.js     relie la page, la fenêtre et le programme
  popup.html/js     la fenêtre de l'extension
programme/
  index.js          parle à Discord (aucune dépendance, Node 18+)
  setup.js          installeur Windows (devient anicord-setup.exe)
  build-exe.js      fabrique dist/anicord-setup.exe
  install.js        installation manuelle (Windows, Mac, Linux)
  config.json       Application ID Discord
```

**Lancer les tests** (lecture des titres, et échange Chrome → programme → Discord avec un faux Discord) :

```
node --test extension/parse.test.js programme/index.test.js
```

**Fabriquer l'installeur** (Windows, Node 20.12 ou plus) :

```
node programme/build-exe.js
```

Le fichier `dist/anicord-setup.exe` contient Node, le programme et l'extension. Le build lui donne l'icône Mahoraga (faite à partir de `extension/icons`) et le nom « Anicord », visible dans le Gestionnaire des tâches. `postject` et `resedit-cli` sont téléchargés automatiquement par `npx`.

Pour une nouvelle version : change `version` dans `extension/manifest.json`, relance le build, puis publie le `.exe` dans une nouvelle **Release** du dépôt.

**Utiliser ta propre application Discord** : crée-la sur le [portail développeur](https://discord.com/developers/applications) et mets son *Application ID* dans `programme/config.json`. Le nom de l'application est celui affiché sur Discord.

## Licence

Le code est sous licence [MIT](LICENSE) : tu peux l'utiliser, le modifier et le partager, en gardant la mention de l'auteur. Le logo Mahoraga (`extension/icons/`) n'est pas couvert par cette licence.

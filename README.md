# Anicord

Affiche « Regarde … » sur ton profil Discord : titre, saison, épisode, progression et jaquette.

## Installation (une seule fois)

1. Mets ce dossier à un endroit définitif.
2. Installe **Node.js** (version LTS) depuis https://nodejs.org.
3. Double-clique sur `programme/installer.bat` (Mac/Linux : `node programme/install.js`).
4. Ouvre `chrome://extensions`, active **Developer mode**, clique sur **Load unpacked** et choisis le dossier `extension`.

Ensuite, il n'y a plus rien à lancer : Chrome démarre le programme quand il faut et l'arrête quand il se ferme.
Si tu déplaces le dossier, relance `installer.bat`. Pour tout retirer : `desinstaller.bat`.

L'Application ID Discord est dans `programme/config.json`. Le nom affiché sur Discord est celui de ton application sur https://discord.com/developers/applications (General Information → Name).

## Utilisation

- Crunchyroll et ADN sont activés par défaut.
- Autre site : clique sur l'icône de l'extension et coche « Activer sur … ».
- Mauvais titre ou épisode : corrige-le au même endroit. Le titre corrigé est retenu ; l'épisode vaut pour la page en cours, jusqu'à la fermeture du navigateur.

## Si rien ne s'affiche

- Il faut l'**appli** Discord sur le même PC, pas Discord dans le navigateur.
- Dans Discord, active le partage de ton activité dans les paramètres de confidentialité d'activité.
- Les vidéos de moins de 3 minutes sont ignorées (pubs, bandes-annonces).

## Vie privée

L'extension n'envoie rien pour les sites que tu n'as pas activés. Le titre de l'anime est envoyé à Discord, et à AniList, Jikan ou Kitsu pour trouver la jaquette.

## Crédits

Logo : illustration de @max.m3tr.

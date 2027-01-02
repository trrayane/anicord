// Copie le code partagé avec l'extension (lecture des titres, posters) et l'Application ID Discord.
import fs from "fs";
fs.mkdirSync("shared", { recursive: true });
fs.copyFileSync("../extension/parse.js", "shared/parse.cjs");
fs.copyFileSync("../extension/posters.js", "shared/posters.mjs");
fs.copyFileSync("../programme/config.json", "shared/config.json");
for (const f of ["icon.png", "logo.png"]) fs.copyFileSync("../extension/icons/" + (f === "icon.png" ? "icon128.png" : f), "shared/" + f);
fs.cpSync("../extension/fonts", "shared/fonts", { recursive: true });

// Enregistre le programme auprès de Chrome, pour qu'il le lance tout seul.
// « node install.js --remove » annule.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const NAME = "com.anicord.presence";
const OLD_NAME = "com.anime_discord.presence"; // nom d'avant Anicord, toujours effacé
const EXTENSION_ID = "kkoeeppgcefjgkelakehhhmfdcddgkdi";
const remove = process.argv.includes("--remove");
const win = process.platform === "win32";
const launcher = path.join(__dirname, win ? "lanceur.bat" : "lanceur.sh");
const manifest = path.join(__dirname, NAME + ".json");

// Un .bat lit mal les accents : dans ce cas on passe par le PATH.
const node = win && /[^\x20-\x7e]|%/.test(process.execPath) ? "node" : process.execPath;

if (!remove) {
  fs.writeFileSync(launcher, win
    ? `@echo off\r\n"${node}" "%~dp0index.js" --native\r\n`
    : `#!/bin/sh\nexec "${node}" "$(dirname "$0")/index.js" --native\n`);
  if (!win) fs.chmodSync(launcher, 0o755);
  fs.writeFileSync(manifest, JSON.stringify({
    name: NAME,
    description: "Anicord",
    path: launcher,
    type: "stdio",
    allowed_origins: [`chrome-extension://${EXTENSION_ID}/`]
  }, null, 2));
}

fs.rmSync(path.join(__dirname, OLD_NAME + ".json"), { force: true });

function register(name, drop) {
  if (win) {
    // Brave et Opera lisent la clé de Chrome.
    for (const browser of ["Google\\Chrome", "Microsoft\\Edge"]) {
      const key = `HKCU\\Software\\${browser}\\NativeMessagingHosts\\${name}`;
      const args = drop ? ["delete", key, "/f"] : ["add", key, "/ve", "/t", "REG_SZ", "/d", manifest, "/f"];
      try {
        execFileSync("reg", args, { stdio: "ignore" });
      } catch (e) {
        if (!drop) throw e;
      }
    }
    return;
  }
  const base = process.platform === "darwin"
    ? path.join(os.homedir(), "Library/Application Support")
    : path.join(os.homedir(), ".config");
  const dirs = process.platform === "darwin"
    ? ["Google/Chrome", "Microsoft Edge", "BraveSoftware/Brave-Browser"]
    : ["google-chrome", "chromium", "microsoft-edge", "BraveSoftware/Brave-Browser"];
  for (const d of dirs) {
    if (!fs.existsSync(path.join(base, d))) continue;
    const file = path.join(base, d, "NativeMessagingHosts", name + ".json");
    if (drop) fs.rmSync(file, { force: true });
    else {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.copyFileSync(manifest, file);
    }
  }
}

register(OLD_NAME, true);
register(NAME, remove);

console.log(remove
  ? "Desinstalle. Tu peux supprimer le dossier."
  : "C'est installe ! Chrome lancera le programme tout seul. Ne deplace pas ce dossier.");

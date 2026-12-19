// Installeur Windows d'Anicord, compilé en anicord-setup.exe par build-exe.js.
// Double-clic : installe. Lancé par Chrome : fait tourner le programme (index.js). --uninstall : désinstalle.
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { execFileSync, spawn } = require("child_process");
const sea = require("node:sea");

const NAME = "com.anicord.presence";
const OLD_NAME = "com.anime_discord.presence";
const EXTENSION_ID = "kkoeeppgcefjgkelakehhhmfdcddgkdi";
const DIR = path.join(process.env.LOCALAPPDATA, "Anicord");
const EXE = path.join(DIR, "anicord.exe");
const EXT_DIR = path.join(DIR, "extension");
const UNINSTALL_KEY = "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\Anicord";
const hostKey = (browser, name) => `HKCU\\Software\\${browser}\\NativeMessagingHosts\\${name}`;
const BROWSERS = ["Google\\Chrome", "Microsoft\\Edge"]; // Brave et Opera lisent la clé de Chrome

const text = (name) => sea.getAsset(name, "utf8");

function reg(...args) {
  try {
    execFileSync("reg", args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (a) => { rl.close(); resolve(a.trim()); }));
}

function install() {
  fs.mkdirSync(DIR, { recursive: true });
  if (path.resolve(process.execPath) !== path.resolve(EXE)) {
    try {
      fs.copyFileSync(process.execPath, EXE);
    } catch (e) {
      if (e.code === "EBUSY" || e.code === "EPERM") throw new Error("Anicord tourne encore : ferme Chrome et Edge, puis relance l'installation.");
      throw e;
    }
  }
  // Garde l'Application ID si l'utilisateur a mis le sien.
  const config = path.join(DIR, "config.json");
  if (!fs.existsSync(config)) fs.writeFileSync(config, text("config.json"));

  fs.rmSync(EXT_DIR, { recursive: true, force: true });
  for (const file of JSON.parse(text("files.json"))) {
    const dest = path.join(EXT_DIR, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, Buffer.from(sea.getAsset("extension/" + file)));
  }

  const manifest = path.join(DIR, NAME + ".json");
  fs.writeFileSync(manifest, JSON.stringify({
    name: NAME,
    description: "Anicord",
    path: EXE,
    type: "stdio",
    allowed_origins: [`chrome-extension://${EXTENSION_ID}/`]
  }, null, 2));
  for (const b of BROWSERS) {
    reg("delete", hostKey(b, OLD_NAME), "/f");
    if (!reg("add", hostKey(b, NAME), "/ve", "/t", "REG_SZ", "/d", manifest, "/f")) throw new Error("Impossible d'inscrire Anicord dans le registre.");
  }

  // Ligne dans Paramètres > Applications > Applications installées.
  const version = JSON.parse(text("extension/manifest.json")).version;
  const values = {
    DisplayName: "Anicord",
    DisplayVersion: version,
    Publisher: "trrayane",
    DisplayIcon: EXE,
    InstallLocation: DIR,
    UninstallString: `"${EXE}" --uninstall`
  };
  for (const [k, v] of Object.entries(values)) reg("add", UNINSTALL_KEY, "/v", k, "/t", "REG_SZ", "/d", v, "/f");
  for (const k of ["NoModify", "NoRepair"]) reg("add", UNINSTALL_KEY, "/v", k, "/t", "REG_DWORD", "/d", "1", "/f");

  try { execFileSync("clip", { input: EXT_DIR }); } catch {}
  spawn("explorer", [EXT_DIR], { detached: true, stdio: "ignore" }).unref();

  console.log(`
  Anicord est installe !

  Derniere etape, dans Chrome :
    1. Ouvre chrome://extensions
    2. Active "Developer mode" (en haut a droite)
    3. Clique sur "Load unpacked" et choisis ce dossier :
       ${EXT_DIR}
       (le chemin est deja copie : colle-le avec Ctrl+V dans la barre du haut)

  Ensuite, ouvre Discord et lance un episode.`);
}

function uninstall() {
  for (const b of BROWSERS) {
    reg("delete", hostKey(b, NAME), "/f");
    reg("delete", hostKey(b, OLD_NAME), "/f");
  }
  reg("delete", UNINSTALL_KEY, "/f");
  // Windows refuse d'effacer un .exe qui tourne, mais accepte de le déplacer : on le met dans TEMP.
  const trash = path.join(process.env.TEMP, `anicord-${Date.now()}.exe`);
  try { fs.renameSync(EXE, trash); } catch {}
  fs.rmSync(DIR, { recursive: true, force: true });
  spawn("cmd", ["/c", `ping -n 3 127.0.0.1 >nul & del /f /q "${trash}"`], {
    cwd: process.env.TEMP, detached: true, stdio: "ignore", windowsHide: true
  }).unref();
  console.log(`
  Anicord est desinstalle.
  Pense a retirer l'extension : chrome://extensions > Anicord > Remove.`);
}

async function main() {
  try {
    if (process.argv.includes("--uninstall")) uninstall();
    else if (fs.existsSync(EXE)) {
      const choice = await ask("Anicord est deja installe.\n  1 = Reinstaller / mettre a jour\n  2 = Desinstaller\nTon choix : ");
      if (choice === "2") uninstall();
      else install();
    } else install();
  } catch (e) {
    console.error("\n  Erreur : " + e.message);
  }
  await ask("\nAppuie sur Entree pour fermer.");
}

if (process.argv.some((a) => a.startsWith("chrome-extension://"))) {
  // Lancé par Chrome : on fait tourner le programme, qui ne dépend que de modules intégrés à Node.
  process.argv.push("--native");
  new Function("require", "__dirname", text("index.js"))(require, DIR);
} else {
  main();
}

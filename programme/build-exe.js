// Fabrique dist/anicord-setup.exe (Windows) avec Node SEA : node programme/build-exe.js
// Il faut Node 20.12+ sous Windows ; postject et resedit-cli (versions figées) sont téléchargés par npx.
const fs = require("fs");
const path = require("path");
const { execFileSync, execSync } = require("child_process");

const root = path.join(__dirname, "..");
const dist = path.join(root, "dist");
const ext = path.join(root, "extension");
fs.mkdirSync(dist, { recursive: true });

const files = fs.readdirSync(ext, { recursive: true })
  .filter((f) => fs.statSync(path.join(ext, f)).isFile())
  .map((f) => f.split(path.sep).join("/"));
fs.writeFileSync(path.join(dist, "files.json"), JSON.stringify(files));

const assets = {
  "index.js": path.join(__dirname, "index.js"),
  "config.json": path.join(__dirname, "config.json"),
  "files.json": path.join(dist, "files.json")
};
for (const f of files) assets["extension/" + f] = path.join(ext, f);

const config = path.join(dist, "sea-config.json");
const blob = path.join(dist, "sea-prep.blob");
fs.writeFileSync(config, JSON.stringify({
  main: path.join(__dirname, "setup.js"),
  output: blob,
  disableExperimentalSEAWarning: true,
  assets
}, null, 2));

execFileSync(process.execPath, ["--experimental-sea-config", config], { stdio: "inherit" });
// Icône Mahoraga : un .ico n'est qu'un en-tête suivi des PNG de l'extension.
const pngs = [16, 32, 48, 128].map((s) => [s, fs.readFileSync(path.join(ext, "icons", `icon${s}.png`))]);
const head = Buffer.alloc(6 + 16 * pngs.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(pngs.length, 4);
let offset = head.length;
pngs.forEach(([size, png], i) => {
  const e = 6 + 16 * i;
  head[e] = head[e + 1] = size;
  head.writeUInt16LE(1, e + 4);
  head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(png.length, e + 8);
  head.writeUInt32LE(offset, e + 12);
  offset += png.length;
});
const ico = path.join(dist, "anicord.ico");
fs.writeFileSync(ico, Buffer.concat([head, ...pngs.map(([, png]) => png)]));

const exe = path.join(dist, "anicord-setup.exe");
const version = JSON.parse(fs.readFileSync(path.join(ext, "manifest.json"), "utf8")).version + ".0";
fs.copyFileSync(process.execPath, exe);
// Avant postject : resedit réécrit les ressources du .exe.
// Versions figées : une nouvelle version piratée de ces outils ne finirait pas dans le .exe.
execSync(`npx --yes resedit-cli@3.1.1 --ignore-signed "${exe}" "${exe}" --delete-allicon --icon 1,"${ico}"`
  + ` --product-name Anicord --file-description Anicord --company-name trrayane --original-filename anicord.exe`
  + ` --file-version ${version} --product-version ${version}`, { stdio: "inherit" });
execSync(`npx --yes postject@1.0.0-alpha.6 "${exe}" NODE_SEA_BLOB "${blob}" --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`, { stdio: "inherit" });
// Empreinte à publier avec la Release, pour que chacun vérifie que le fichier vient bien d'ici.
const sha = require("crypto").createHash("sha256").update(fs.readFileSync(exe)).digest("hex");
fs.writeFileSync(exe + ".sha256", `${sha}  anicord-setup.exe\n`);
console.log("Prêt :", exe, "\nSHA-256 :", sha);

// Fabrique dist/anicord-setup.exe (Windows) avec Node SEA : node programme/build-exe.js
// Il faut Node 20.12+ sous Windows ; postject est téléchargé par npx.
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
const exe = path.join(dist, "anicord-setup.exe");
fs.copyFileSync(process.execPath, exe);
execSync(`npx --yes postject "${exe}" NODE_SEA_BLOB "${blob}" --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`, { stdio: "inherit" });
console.log("Prêt :", exe);

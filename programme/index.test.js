// Lancer : node --test programme/index.test.js
// Simule Chrome (le tuyau stdin/stdout) et l'appli Discord (un faux tube IPC).
const test = require("node:test");
const assert = require("node:assert");
const net = require("net");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");

const pipe = process.platform === "win32"
  ? `\\\\?\\pipe\\anicord-test-${process.pid}`
  : path.join(os.tmpdir(), `anicord-test-${process.pid}.sock`);

const frame = (op, data) => {
  const body = Buffer.from(JSON.stringify(data));
  const head = Buffer.alloc(8);
  head.writeInt32LE(op, 0);
  head.writeInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
};
const native = (obj) => {
  const body = Buffer.from(JSON.stringify(obj));
  const head = Buffer.alloc(4);
  head.writeUInt32LE(body.length, 0);
  return Buffer.concat([head, body]);
};

test("transmet l'épisode à Discord et répond à la fenêtre", async () => {
  const activities = [];
  const discord = net.createServer((s) => {
    let buf = Buffer.alloc(0);
    s.on("data", (c) => {
      buf = Buffer.concat([buf, c]);
      while (buf.length >= 8 && buf.length >= 8 + buf.readInt32LE(4)) {
        const len = buf.readInt32LE(4);
        const msg = JSON.parse(buf.subarray(8, 8 + len).toString());
        buf = buf.subarray(8 + len);
        if (msg.client_id) s.write(frame(1, { evt: "READY" }));
        else if (msg.cmd === "SET_ACTIVITY") activities.push(msg.args.activity);
      }
    });
  });
  await new Promise((r) => discord.listen(pipe, r));

  // ANICORD_EXE=chemin\anicord.exe : teste le .exe installé, lancé comme le fait Chrome.
  const exe = process.env.ANICORD_EXE;
  const app = spawn(exe || process.execPath, exe ? ["chrome-extension://test/"] : [path.join(__dirname, "index.js")], {
    env: { ...process.env, DISCORD_IPC_PATH: pipe },
    stdio: ["pipe", "pipe", "inherit"]
  });
  const replies = [];
  let out = Buffer.alloc(0);
  app.stdout.on("data", (c) => {
    out = Buffer.concat([out, c]);
    while (out.length >= 4 && out.length >= 4 + out.readUInt32LE(0)) {
      replies.push(JSON.parse(out.subarray(4, 4 + out.readUInt32LE(0)).toString()));
      out = out.subarray(4 + out.readUInt32LE(0));
    }
  });
  const wait = async (ok) => { for (let i = 0; i < 50 && !ok(); i++) await new Promise((r) => setTimeout(r, 100)); };

  try {
    // La connexion à Discord prend un instant : on redemande l'état jusqu'à ce qu'elle soit faite.
    let id = 0;
    await wait(() => {
      app.stdin.write(native({ type: "status", id: ++id }));
      return replies.some((r) => r.discord);
    });
    assert.ok(replies.some((r) => r.discord), "connecté au faux Discord");

    app.stdin.write(native({
      type: "update", tab: 7, title: "Shingeki no Kyojin", season: null, part: 2, final: true, episode: 5,
      paused: false, currentTime: 44, duration: 1436, cover: "https://example.com/aot.jpg"
    }));
    await wait(() => activities.length > 0);
    const a = activities[0];
    assert.strictEqual(a.details, "Shingeki no Kyojin");
    assert.strictEqual(a.state, "Saison finale · Partie 2 · Épisode 5");
    assert.strictEqual(a.assets.large_image, "https://example.com/aot.jpg");
    assert.match(a.assets.small_image, /badge-play\.png$/);

    app.stdin.write(native({ type: "status", id: 999 }));
    await wait(() => replies.some((r) => r.id === 999));
    assert.strictEqual(replies.find((r) => r.id === 999).now.title, "Shingeki no Kyojin");

    // Chrome fermé : le programme doit s'arrêter tout seul.
    const exited = new Promise((r) => app.once("exit", r));
    app.stdin.end();
    await Promise.race([exited, new Promise((_, no) => setTimeout(() => no(new Error("ne s'arrête pas")), 3000))]);
  } finally {
    app.kill();
    discord.close();
  }
});

// Pont entre l'interface d'Anicord et le programme principal.
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("anicord", {
  do: (name, arg) => ipcRenderer.invoke("do", name, arg),
  onState: (fn) => ipcRenderer.on("state", (_e, s) => fn(s)),
  onGo: (fn) => ipcRenderer.on("go", (_e, page) => fn(page))
});

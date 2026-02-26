const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  getClipboard: () => ipcRenderer.invoke("get-clipboard"),
  fill: (question) => ipcRenderer.invoke("fill", question),
});

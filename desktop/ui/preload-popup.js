const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  focusFillOverlay: () => ipcRenderer.invoke("focus-fill-overlay"),
  openWebsite: () => ipcRenderer.invoke("open-website"),
});

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  selectMusicFolder: () => ipcRenderer.invoke("dialog:openDirectory")
});



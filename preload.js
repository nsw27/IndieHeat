const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('indieHeatDesktop', {
  getFullscreen: () => ipcRenderer.invoke('indie-heat:get-fullscreen'),
  toggleFullscreen: () => ipcRenderer.invoke('indie-heat:toggle-fullscreen'),
  onFullscreenChanged(callback) {
    ipcRenderer.on('indie-heat:fullscreen-changed', (_event, enabled) => callback(enabled));
  },
  quit: () => ipcRenderer.invoke('indie-heat:quit')
});

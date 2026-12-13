const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('indieHeatDesktop', {
  getFullscreen: () => ipcRenderer.invoke('indie-heat:get-fullscreen'),
  toggleFullscreen: () => ipcRenderer.invoke('indie-heat:toggle-fullscreen'),
  onFullscreenChanged(callback) {
    ipcRenderer.on('indie-heat:fullscreen-changed', (_event, enabled) => callback(enabled));
  },
  readCareerFile: key => ipcRenderer.sendSync('indie-heat:career-file','read',key),
  writeCareerFile: (key, raw) => ipcRenderer.sendSync('indie-heat:career-file','write',key,raw),
  clearCareerFile: key => ipcRenderer.sendSync('indie-heat:career-file','clear',key),
  getSaveFolder: () => ipcRenderer.invoke('indie-heat:save-folder'),
  openSaveFolder: () => ipcRenderer.invoke('indie-heat:open-save-folder'),
  quit: () => ipcRenderer.invoke('indie-heat:quit')
});

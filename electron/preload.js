const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('moerLink', {
  checkDocker: () => ipcRenderer.invoke('check-docker'),
  checkCpolar: () => ipcRenderer.invoke('check-cpolar'),
  installCpolar: () => ipcRenderer.invoke('install-cpolar'),
  startNeko: (config) => ipcRenderer.invoke('start-neko', config),
  stopNeko: () => ipcRenderer.invoke('stop-neko'),
  checkNekoStatus: () => ipcRenderer.invoke('check-neko-status'),
  startCpolar: (port) => ipcRenderer.invoke('start-cpolar', port),
  checkCpolarStatus: () => ipcRenderer.invoke('check-cpolar-status'),
  stopCpolar: () => ipcRenderer.invoke('stop-cpolar'),
  openUrl: (url) => ipcRenderer.invoke('open-url', url),
  openDockerDesktop: () => ipcRenderer.invoke('open-docker-desktop'),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
});

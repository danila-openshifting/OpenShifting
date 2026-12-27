const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('OSDesktop', {
  readData: () => ipcRenderer.invoke('os:readData'),
  writeData: (obj) => ipcRenderer.invoke('os:writeData', obj),
  backupData: (obj) => ipcRenderer.invoke('os:backupData', obj),
  startSyncServer: (port, state) => ipcRenderer.invoke('os:syncStart', port, state),
  stopSyncServer: () => ipcRenderer.invoke('os:syncStop'),
  getSyncInfo: () => ipcRenderer.invoke('os:syncInfo'),
  onSyncState: (cb) => { ipcRenderer.on('os:syncEvent', (_e, msg) => cb(msg)); },
  ai: (url, key, body) => ipcRenderer.invoke('os:ai', url, key, body),
  stt: (prov, key, wav) => ipcRenderer.invoke('os:stt', prov, key, wav),
  isDesktop: true,
  platform: process.platform
});

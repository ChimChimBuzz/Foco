const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('native', {
  minimize: () => ipcRenderer.send('win:minimize'),
  close: () => ipcRenderer.send('win:close'),
  quit: () => ipcRenderer.send('win:quit'),
  front: () => ipcRenderer.send('win:front'),
  alwaysOnTop: (v) => ipcRenderer.send('win:alwaysOnTop', v),
  closeToTray: (v) => ipcRenderer.send('win:closeToTray', v),
  mini: (v) => ipcRenderer.send('win:mini', v),
  miniTop: (v) => ipcRenderer.send('win:miniTop', v),
  progress: (value, mode) => ipcRenderer.send('win:progress', value, mode),
  flash: () => ipcRenderer.send('win:flash'),
  tooltip: (t) => ipcRenderer.send('tray:tooltip', t),
  title: (t) => ipcRenderer.send('win:title', t),
  notify: (title, body) => ipcRenderer.send('notify', title, body, true),
  loginItem: (v) => ipcRenderer.send('app:loginItem', v),
  shortcut: (accel) => ipcRenderer.send('app:shortcut', accel),
  language: (v) => ipcRenderer.send('app:language', v),
  version: () => ipcRenderer.invoke('app:version'),
  onCmd: (fn) => ipcRenderer.on('cmd', (_e, c) => fn(c)),
});

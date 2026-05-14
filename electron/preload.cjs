const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  notify: (title, body) => ipcRenderer.send('notify', { title, body }),
  updateTrayTitle: (label) => ipcRenderer.send('update-tray-title', label),
  minimizeToTray: () => ipcRenderer.send('minimize-to-tray'),
  closeApp: () => ipcRenderer.send('close-app'),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
})

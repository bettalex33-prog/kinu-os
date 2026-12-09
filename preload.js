const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('kinu', {
  version: '1.0.0',
  platform: process.platform,
  visuals: {
    launch: (mood) => ipcRenderer.invoke('visuals:launch', mood),
    stop: () => ipcRenderer.invoke('visuals:stop'),
    status: () => ipcRenderer.invoke('visuals:status')
  }
})

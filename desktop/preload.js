const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('morlamDesktop', {
  version: ipcRenderer.sendSync('version'),
  open: () => ipcRenderer.invoke('open'),
  save: (p, text) => ipcRenderer.invoke('save', p, text),
  saveAs: (text, name) => ipcRenderer.invoke('saveAs', text, name),
  setTitle: (t) => ipcRenderer.send('title', t),
  about: () => ipcRenderer.invoke('about'),
  voiceStatus: () => ipcRenderer.invoke('voice-status'),
  voiceImport: (file) => ipcRenderer.invoke('voice-import', file || null),
  voicePage: () => ipcRenderer.invoke('voice-page'),
  voiceRemoveOld: () => ipcRenderer.invoke('voice-remove-old'),
  onVoiceProgress: (cb) => ipcRenderer.on('voice-progress', (_e, m) => cb(m)),
  sungHas: (key) => ipcRenderer.invoke('sung-has', key),
  sungPut: (key, bytes) => ipcRenderer.invoke('sung-put', key, bytes),
  setDocPath: (p) => ipcRenderer.send('docpath', p || null),
  pathForFile: (f) => { try { return webUtils.getPathForFile(f); } catch (e) { return null; } },
  onOpenFile: (cb) => { ipcRenderer.on('open-file', (_e, f) => cb(f)); ipcRenderer.send('ready'); },
});

console.log('✅ PRELOAD SCRIPT LOADED');

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  ping: () => 'pong',
});
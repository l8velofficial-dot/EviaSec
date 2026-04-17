// Preload script for EviaSec
import { contextBridge, ipcRenderer } from 'electron';

console.log('✅ PRELOAD SCRIPT LOADED');

contextBridge.exposeInMainWorld('api', {
  ping: () => 'pong',
  getAllControls: () => ipcRenderer.invoke('db:getAllControls'),
});
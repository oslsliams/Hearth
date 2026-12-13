const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('hearth',{postMessage:s=>ipcRenderer.send('control',s)})
ipcRenderer.on('state',(_,m,p)=>window.postMessage({type:'hearth-window',m,p},'*'))
ipcRenderer.on('village',(_,data)=>window.postMessage({type:'hearth-import',data},'*'))

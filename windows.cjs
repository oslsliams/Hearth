const {app,BrowserWindow,Tray,Menu,nativeImage,ipcMain,dialog,screen}=require('electron')
const fs=require('node:fs'),path=require('node:path')
let win,tray,mode=4,pin=true,pass=false
function sync(){win.webContents.send('state',['town','island','strip','tiny'][mode-4],pin)}
function recover(){pass=false;win.setIgnoreMouseEvents(false);win.show();win.focus()}
function layout(index,display=screen.getDisplayMatching(win.getBounds())){
 mode=index
 let [w,h]=[[1120,760],[450,280],[860,174],[225,144]][index-4]
 let r=display.workArea
 w=Math.min(w,r.width);h=Math.min(h,r.height)
 win.setBounds({x:r.x+Math.floor((r.width-w)/2),y:r.y+Math.floor((r.height-h)/(index===4?2:1)),width:w,height:h})
 recover();sync()
}
app.whenReady().then(()=>{
 win=new BrowserWindow({frame:false,transparent:true,alwaysOnTop:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',e=>e.preventDefault())
 const icon=Buffer.alloc(16*16*4)
 for(let j=0;j<256;j++){let x=j%16,y=j>>4;if(Math.abs(x-8)+Math.abs(y-8)<8)icon.writeUInt32LE(y<8?0xffffb357:0xff539862,j*4)}
 tray=new Tray(nativeImage.createFromBitmap(icon,{width:16,height:16}))
 tray.setToolTip('Hearth');tray.on('click',recover)
 tray.setContextMenu(Menu.buildFromTemplate([{label:'Show & interact',click:recover},{label:'Hide',click:()=>win.hide()},...['Town','Island','Strip','Tiny'].map((label,i)=>({label,click:()=>layout(4+i)})),...screen.getAllDisplays().map((d,i)=>({label:'Display '+(i+1),click:()=>layout(mode,d)})),{label:'Quit',click:()=>app.quit()}]))
 ipcMain.on('control',async(e,s)=>{
  if(e.sender!==win.webContents||typeof s!='string')return
  if(s=='ready')return layout(4)
  if(s=='2'){pass=!pass;win.setIgnoreMouseEvents(pass);return}
  if(s=='3'){pin=!pin;win.setAlwaysOnTop(pin);sync();return}
  if(/^[4-7]$/.test(s))return layout(+s)
  if(s=='import'){
   let r=await dialog.showOpenDialog(win,{filters:[{name:'Village',extensions:['json']}]})
   if(!r.canceled)win.webContents.send('village',fs.readFileSync(r.filePaths[0],'utf8'))
  }else if(s.startsWith('json')||s.startsWith('data:image/png;base64,')){
   let json=s.startsWith('json'),r=await dialog.showSaveDialog(win,{defaultPath:json?'Hearth.json':'Hearth.png'})
   if(!r.canceled)fs.writeFileSync(r.filePath,json?s.slice(4):Buffer.from(s.slice(22),'base64'))
  }
 })
 win.on('closed',()=>app.quit())
 win.loadFile('web/index.html')
})

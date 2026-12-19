const {app,BrowserWindow,Menu}=require('electron')
const path=require('node:path')
let win
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{if(win){win.restore();win.focus()}})
 app.whenReady().then(()=>{
  Menu.setApplicationMenu(null)
  win=new BrowserWindow({width:1920,height:1080,fullscreen:true,minWidth:900,minHeight:580,backgroundColor:'#ffe4ae',show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,devTools:false}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.webContents.on('before-input-event',(e,key)=>{
   if(key.type==='keyDown'&&key.code==='F11'&&!key.isAutoRepeat)win.setFullScreen(!win.isFullScreen())
  })
  win.once('ready-to-show',()=>win.show())
  win.loadFile(path.join(__dirname,'game.html'))
 })
 app.on('window-all-closed',()=>app.quit())
}

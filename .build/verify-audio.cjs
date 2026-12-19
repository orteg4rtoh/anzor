const {app,BrowserWindow}=require('electron')
const path=require('node:path')
const fs=require('node:fs')
app.setPath('userData',path.resolve('test-data'))
app.whenReady().then(async()=>{
 const folder=path.resolve('../Anzor3D/resources/app.asar')
 const bank=JSON.parse(fs.readFileSync('bank.json'))
 const clips=Object.values(bank).map(([id])=>'voices/'+id+'.ogg')
 if(!clips.every(file=>fs.statSync(path.join(folder,file)).size>500))throw Error('Incomplete voice bank')
 const win=new BrowserWindow({show:false,webPreferences:{backgroundThrottling:false}})
 await win.loadFile(path.join(folder,'game.html'))
 const result=await win.webContents.executeJavaScript(`(async()=>{
  if(window.route||!document.querySelector('.start'))throw Error('Wrong build')
  const clip=new Audio(${JSON.stringify(clips[0])})
  clip.muted=true
  await clip.play()
  const duration=clip.duration
  clip.pause()
  return duration
 })()`,true)
 if(!(result>0))throw Error('Audio playback failed')
 console.log('Packaged audio:',clips.length,'clips, sample duration:',result)
 app.quit()
}).catch(e=>{console.error(e);app.exit(1)})

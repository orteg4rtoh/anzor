// Black-box check of the shipped HTML. No route.js or access to the player's saves.
const {app,BrowserWindow}=require('electron')
const path=require('node:path')
const fs=require('node:fs')
app.commandLine.appendSwitch('disable-renderer-backgrounding')
app.setPath('userData',path.resolve('test-data'))
app.whenReady().then(async()=>{
 const win=new BrowserWindow({width:1280,height:800,useContentSize:true,webPreferences:{backgroundThrottling:false,partition:'pc-check'}})
 const page=win.webContents
 const errors=[]
 page.on('console-message',e=>{if(e.level==='error'||e.level===3)errors.push(e.message)})
 const js=code=>page.executeJavaScript(code,true)
 const capture=async name=>{
  await js('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
  const image=await page.capturePage()
  fs.writeFileSync(path.resolve('test-data',name+'.png'),image.toPNG())
 }
 await win.loadFile(path.resolve('../Anzor3D/resources/app.asar/game.html'))
 await js(`(async()=>{
  const find=q=>document.querySelector(q)
  const check=(v,label)=>{if(!v)throw Error(label)}
  const click=text=>{
   const b=[...document.querySelectorAll('dialog[open] button')].find(el=>el.textContent.includes(text))
   check(b,'Missing: '+text)
   const {x,y,width,height}=b.getBoundingClientRect()
   check(b.contains(document.elementFromPoint(x+width/2,y+height/2)),'Hidden: '+text)
   b.click()
  }
  const frame=()=>new Promise(requestAnimationFrame)
  const key=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,cancelable:true}))
  window.pcCheck={find,check,click,key,frame}
  localStorage.anzor3d=JSON.stringify({day:1,time:540,money:5000})
  click('Сейвы');click('Автосейв')
  await frame()
  key('KeyW',true);key('KeyA',true)
  for(let n=0;n<600;n++){
   await frame()
   if(find('#hint').textContent.includes('Личный ПК'))break
  }
  key('KeyW',false);key('KeyA',false)
  check(find('#hint').textContent.includes('Личный ПК'),'Failed to reach computer: '+find('#hint').textContent)
  key('KeyE',true);key('KeyE',false)
  check(find('.desk')&&!find('.desk').textContent.includes('Игры'),'No desktop')
 })()`)
 console.log(await js(`Array.from(document.querySelectorAll('.desk nav button'),b=>b.textContent)`))
 await capture('desktop')
 await js(`(()=>{
  const {click,find,check}=pcCheck
  click('Интернет')
  check(!/Ларёк|Новости|подарки/i.test(find('dialog').textContent),'Old shop entries')
  check(document.querySelectorAll('[data-part]').length===3,'Missing hardware')
 })()`)
 await capture('store')
 console.log(await js(`document.querySelector('dialog').innerText`))
 await js(`pcCheck.click('На рабочий стол')`)
 for(const name of ['Танки','Хоррор','CS','Гонки']){
  await js(`(async()=>{
   const {click,find,check,frame,key}=pcCheck
   click('Стрим');click('${name}')
   await frame()
   const chat=find('.airChat'),screen=find('.airLayout canvas')
   check(chat&&screen,'No stream')
   const a=chat.getBoundingClientRect(),b=screen.getBoundingClientRect()
   check(a.height>150&&a.left>=b.right-1&&a.right<=innerWidth&&a.bottom<=innerHeight,'Chat outside viewport')
   check(chat.querySelector('output').value==='3','Friends count')
   if('${name}'==='Гонки')return
   key('Escape',true);key('Escape',false);await frame()
   key('KeyE',true);key('KeyE',false)
  })()`)
  console.log(name,'OK')
 }
 console.log(await js(`(async()=>{
  const {find,frame,check}=pcCheck
  for(let i=0;i<1200&&document.querySelectorAll('.airChat p').length<3;i++)await frame()
  const names=[...document.querySelectorAll('.airChat p b')].map(b=>b.textContent)
  check(names.length>=3&&names.every(n=>/^(Никита|Настя|Руслан):/.test(n)),'Friends only')
  return find('.airChat').innerText
 })()`))
 await capture('live')
 if(errors.length)throw Error(errors.join('\n'))
 app.quit()
}).catch(e=>{console.error(e);app.exit(1)})

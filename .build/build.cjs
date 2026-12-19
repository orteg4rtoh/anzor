const fs=require('fs')
const read=p=>fs.readFileSync(p,'utf8')
const test=process.argv.includes('--test')
const bank=JSON.parse(read('bank.json'))
for(const [id] of Object.values(bank))if(!fs.existsSync(`app/voices/${id}.ogg`))throw Error(`Missing voice clip: ${id}`)
const source=read('game.js').replace('// STORY MODULES',()=>`const voiceBank=${JSON.stringify(bank)}\n`+['lines.js','dorm-lines.js','voice.js','story.js','quiz.js','arcade.js','cinema.js','day.js','market.js','missions.js','social.js','orbit.js','dorm.js','pc.js','games.js','clips.js','stream.js'].map(read).join('\n'))
const js=require('esbuild').buildSync({stdin:{contents:source+(test?read('route.js'):''),resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
const font=s=>fs.readFileSync(`node_modules/@fontsource/nunito/files/nunito-${s}-900-normal.woff2`).toString('base64')
fs.writeFileSync('app/game.html',read('game.html').replace('CYRFONT',font('cyrillic')).replace('LATFONT',font('latin')).replace('GAMECODE',()=>js))
fs.writeFileSync('app/licenses.txt',['three','@fontsource/nunito','lucide'].map(p=>read('node_modules/'+p+'/LICENSE')).join('\n'))
fs.appendFileSync('app/licenses.txt','\nRussian dialogue synthesized offline with Piper: ru_RU-denis, dmitri, irina (medium). https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU\n')
if(test)process.exit()
const dir='../Anzor3D'
if(!fs.existsSync(dir)){
 fs.cpSync(require('path').dirname(require('electron')),dir,{recursive:true})
 fs.renameSync(dir+'/electron.exe',dir+'/Anzor3D.exe')
 fs.rmSync(dir+'/resources/default_app.asar',{force:true})
}
require('@electron/asar').createPackage('app',dir+'/resources/app.asar')

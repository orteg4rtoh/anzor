let speech=null
const castNames=['Анзор','Никита','Рома','Даня','Вова','Руслан','Настя']
function actorFor(name){
 if(intro)return intro.cast[castNames.indexOf(name)]
 if(dormVisitors[name])return dormVisitors[name]
 if(name==='Дудочка')return visitor
 if(name==='Коля'||name==='Пугина')return staffList.find(x=>x.id===(name==='Коля'?9:8))?.n
 return npcs.find(n=>n.name===name)
}
function silence(){
 if(!speech)return
 const {player,actor}=speech
 speech=null
 $('#overheard').hidden=true
 player.onended=player.onerror=null
 player.pause()
 if(actor)actor.mouth.scale.y=1
}
function syncVoice(){
 if(!speech)return
 const {actor,player,envelope}=speech
 if(!actor)return
 const sample=Number(envelope[Math.floor(player.currentTime*20)]||0)
 actor.mouth.scale.y=1+sample*.13
}
function playLines(parts,owner=null,ambient=null){
 silence()
 if(!parts.length||(!prefs.voices&&!ambient))return
 const [[name,line],...rest]=parts
 const clip=voiceBank[name+':'+line]
 if(!clip)return
 const [id,envelope]=clip,player=new Audio(`voices/${id}.ogg`)
 speech={player,envelope,actor:actorFor(name),owner,name,line,ambient}
 player.volume=prefs.voices/100
 if(ambient){
  const sub=$('#overheard')
  sub.innerHTML=`<b>${name}</b>${line}`;sub.hidden=false
  ambientVolume()
 }
 player.onended=()=>{if(speech?.player===player)playLines(rest,owner,ambient)}
 player.onerror=()=>{if(speech?.player===player)silence()}
 player.play().catch(()=>{if(speech?.player===player)silence()})
}
function say(name,line){
 playLines([[name,line]])
}
function voicePanel(name,line){
 const owner=dialog.querySelector('h2')
 if(!dialog.open||!owner||!voiceBank[name+':'+line])return
 const replay=document.createElement('button')
 replay.className='repeatVoice';replay.textContent='🔊';replay.title='Повторить реплику'
 replay.onclick=()=>playLines([[name,line]],owner)
 owner.insertBefore(replay,owner.lastElementChild)
 replay.onclick()
}
function remark(name,line){
 say(name,line)
 toast(`${name}: «${line}»`)
}
dialog.addEventListener('close',()=>{
 if(speech?.owner&&(!dialog.open||!speech.owner.isConnected))silence()
})

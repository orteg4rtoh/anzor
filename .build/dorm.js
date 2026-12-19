const weekdays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс']
const during=(a,b)=>s.time>=a&&s.time<b
const partyTime=()=>s.day%7===5&&during(1200,1380)
const gymTime=()=>during(870,960)
const dancing=()=>partyTime()&&s.room===3&&s.danceUntil>now()
const dormVisitors={},guests=[]
const spot=(x,z,title,angle=0)=>Object.assign([x,z,title,angle],{dorm:true})
const hangouts={
 game:spot(2.8,-1.6,'Играет на ПК',Math.PI),
 argument:spot(1,-1.4,'Просит тишины',1.8),
 ask:spot(9.4,.4,'Просит взаймы',1.57),listen:spot(10.8,.4,'Слушает Вову',-1.57),
 soup:spot(-1.6,8,'Предлагает обед',1.57),lunch:spot(0,8,'Просит взаймы',-1.57),
 meet:spot(-12.4,9,'Встречает гостей',-1.57),
 host:spot(9,1.8,'Принимает гостей',1.57),
 gym:spot(9.8,1,'Зовёт в качалку',0),
 party:[[-2.8,7.4],[-1.2,6.6],[.4,7.6],[.4,9.6],[-2.8,9.6]].map(([x,z])=>spot(x,z,'Танцует',Math.atan2(-1.2-x,8.5-z)))
}
function dormStop(n){
 const {i}=n
 if(i===6)return
 if(partyTime())return hangouts.party[i-1]
 if(i===2&&(during(565,600)||during(1080,1200)))return hangouts.game
 if(i===1&&(during(565,600)||during(1155,1200)))return hangouts.argument
 if(during(600,638))return i===4?hangouts.ask:i===5?hangouts.listen:null
 if(during(638,690))return i===4?hangouts.lunch:i===1?hangouts.soup:null
 if(i===5&&gymTime()&&s.trained!==s.day)return hangouts.gym
 if(i===3&&during(936,1080))return s.time<960?hangouts.meet:hangouts.host
}
function boogie(n,t){
 const beat=t*Math.PI*4+n.i*.47
 n.body.position.y=.12*Math.abs(Math.sin(beat/2))
 n.limbs[1].rotation.x=-1.85+Math.sin(beat)*.94
 n.limbs[3].rotation.x=-1.85-Math.sin(beat)*.94
 n.limbs[0].rotation.x=-.35*Math.max(0,Math.sin(beat))
 n.limbs[2].rotation.x=-.35*Math.max(0,-Math.sin(beat))
}
function poseDorm(n,t){
 if(n.status==='Танцует'){boogie(n,t);n.body.rotation.z=.14*Math.sin(6.28*t+n.i);return}
 if(n.i!==2)n.limbs[1].rotation.x=n.limbs[3].rotation.x=-.25
 if(speech?.actor===n){
  n.limbs[1].rotation.x=-1.5+Math.sin(t*9)*.6
  n.head.rotation.x=.1*Math.sin(t*10)
  if(n.i===2)n.head.rotation.y=speech.ambient==='noise'||speech.ambient==='noise2'?1.18:.21*Math.sin(t*7)
 }
}
function trainWithRuslan(){
 if(!gymTime()||s.trained===s.day)return toast('Давай завтра после пар!')
 if(s.full<15)return toast('Сначала перекуси • нужно 15 сытости')
 s.trained=s.day
 if(!advance(45))return
 s.full=clamp(s.full-10);s.joy=clamp(s.joy+12);bond('Руслан',8)
 panel('Качалка • 45 минут',`— ${dormLines.gymYes[0][1]}<p>Дружба +8 • Счастье +12 • Сытость −10</p>`,[])
 voicePanel(...dormLines.gymYes[0])
}
function joinParty(){
 if(!partyTime()||s.room!==3)return toast('Танцы на кухне по пятницам с 20:00 до 23:00')
 s.danceUntil=now()+20
 if(s.partied!==s.day){
  s.partied=s.day;s.joy=clamp(s.joy+15)
  for(const name of castNames.slice(1,6))bond(name,3)
  toast('Танцы • Счастье +15 • Дружба с ребятами +3')
 }
 save();playLines(dormLines.join,null,'join')
}
const disco=group(scene),danceAction={id:-1,x:-1.2,z:8.5,label:'Танцевать • Пятница',run:joinParty}
let pulse=-1,nextChat=0,heard=new Set()
function setupDorm(){
 for(const [name,hair,shirt] of [['Тётя Паша','#827475','#874270'],['Лера','#e9b367','#8181e9'],['Катя','#301d33','#ed703a']]){
  const n=person(6,false,{hair,shirt})
  const boss=name==='Тётя Паша'
  n.name=name;n.boss=boss
  if(boss){
   n.body.scale.set(1.13,1,1.09)
   ball(n.head,hair,0,.49,-.23,.24,.23,.23)
   for(const k of [-1,1])mesh(n.head,new T.TorusGeometry(.129,.014,7,24),navy,k*.159,-.048,.36)
   box(n.head,navy,0,-.042,.36,.078,.018,.02)
   box(n.limbs[3],brown,0,-.41,.03,.35,.066,.45,.02)
   box(n.limbs[3],white,0,-.37,.03,.29,.02,.39)
   box(n.body,gold,.17,.85,.207,.19,.09,.04)
  }else if(name==='Лера'){
   ball(n.head,hair,0,.12,-.55,.18,.39,.2)
   ball(n.head,'#de3e7e',.31,.31,.25,.108)
  }else{
   n.root.scale.setScalar(.94)
   box(n.head,gold,0,.23,.313,.76,.072,.077,.03)
  }
  const plaque=box(n.root,caption(name,boss?'#802755':'#465097'),0,2.38,0,1.68,.42,.02)
  n.plaque=plaque
  n.interact={id:-1,label:boss?'Тётя Паша • Проверка':'Познакомиться • '+name,run:()=>guestTalk(n)}
  actions.push(n.interact);guests.push(n);dormVisitors[name]=n
 }
 actions.push(danceAction)
 const colors=['#ff598f','#62edf6','#ffd34c','#b883ff']
 for(let j=0;j<20;j++){
  const m=new T.MeshBasicMaterial({color:colors[j%4]})
  ball(disco,m,-4.55+j*.53,3.54-.37*Math.abs(Math.sin(j*Math.PI/6)),6.2,.104)
  const tile=box(disco,m,-3.35+j%5, .024,7+Math.floor(j/5),.94,.014,.94)
  tile.material.transparent=true;tile.material.opacity=.62
 }
 for(let x of [-2,0]){
  box(disco,navy,x,1.57,12,.56,.82,.4,.06)
  for(let y of [1.4,1.73])ball(disco,gold,x,y,11.79,.15,.15,.03)
 }
}
function resetDorm(){
 for(const n of guests){n.active=false;n.root.visible=false;n.interact.id=-1;n.dest=null}
 disco.visible=false;danceAction.id=-1;heard.clear();nextChat=0;pulse=-1
 if(speech?.ambient)silence()
}
function roomReview(){
 const dirty=s.dirty||pools.some(p=>p.room===0)
 if(!dirty&&s.checked!==s.day){
  s.checked=s.day;s.joy=clamp(s.joy+5);save();toast('Проверка пройдена • Счастье +5')
 }
 return dirty?'mess':'clean'
}
function guestTalk(n){
 if(!n.active||n.id!==s.room)return
 let part
 if(n.boss){
  heard.add('check');heard.add('review')
  part=dormLines[roomReview()][0]
 }else part=dormLines.hello[n.name==='Лера'?0:1]
 panel(n.boss?'Тётя Паша • Комендантша':n.name,'— '+part[1],[])
 voicePanel(...part)
}
function walkGuest(n,j,dt,t){
 const age=s.time-s.inspection
 const active=n.boss?age>=0&&age<60:during(953,1096)
 n.active=active
 if(!active){n.root.visible=false;n.interact.id=-1;n.dest=null;return}
 const leaving=n.boss?age>=48:s.time>=1080
 const dest=leaving?[-14.8,9]:n.boss?[0,1.6]:s.time<960?[-14,8+j*.7]:[10.6,j===1?1.2:2.6]
 const p=n.root.position
 if(n.dest==null)p.set(-14.8,0,8.2+j*.64)
 if(n.dest!==dest[0]){
  n.dest=dest[0];n.path=pathTo(p,...dest)
 }
 const goal=n.path[0]
 if(goal){
  const dx=goal[0]-p.x,dz=goal[1]-p.z,f=Math.min(1,dt*(n.boss?2.45:1.75)/(Math.hypot(dx,dz)||1))
  p.x+=dx*f;p.z+=dz*f;n.root.rotation.y=Math.atan2(dx,dz)
  if(f===1)n.path.shift()
 }else n.root.rotation.y=n.boss?Math.atan2(pos.x-p.x,pos.z-p.z):-1.57
 n.id=zone(p.x,p.z)
 n.root.visible=s.room<7&&(n.id===s.room||n.id>=3&&pos.z>1||pos.z>4.5)&&(!leaving||!!goal)
 n.plaque.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z)-n.root.rotation.y
 Object.assign(n.interact,{x:p.x,z:p.z,id:n.root.visible&&!leaving?n.id:-1})
 n.body.position.y=.023*Math.sin(t*(goal?9:2))
 n.limbs.forEach((limb,k)=>limb.rotation.x=goal?Math.sin(t*8+j)*[.53,-.42,-.53,.42][k]:k===3&&n.boss?-1.5:k===1&&speech?.actor===n?-1.28+.32*Math.sin(t*6):0)
}
function ambientVolume(){
 const {actor,player,name}=speech
 const distance=actor.root.position.distanceTo(pos)
 const gain=Math.max(.08,1-distance*.085)*(actor.id===s.room?1:.27)
 player.volume=Math.min(1,prefs.voices/100*gain*(name==='Рома'?1.65:1))
}
function overhear(key,t){
 if(heard.has(key)||t<nextChat||speech||dialog.open||gesture||flow||washing||seated||s.room>=7)return
 const parts=dormLines[key]
 if(!parts.every(([name])=>{
  const n=actorFor(name)
  return n.id===s.room&&!n.path?.length&&!n.reaction&&n.root.position.distanceTo(pos)<8
 }))return
 heard.add(key);nextChat=t+19
 playLines(parts,null,key)
}
function liveDorm(dt,t){
 if(s.dormDay!==s.day){
  heard.clear();s.dormDay=s.day;s.inspection=1080+Math.floor(Math.random()*60);save()
 }
 guests.forEach((n,j)=>walkGuest(n,j,dt,t))
 if(speech?.ambient){
  const n=speech.actor
  if(dialog.open||n.id!==s.room||n.root.position.distanceTo(pos)>10||n.active===false||sleeping())silence()
  else ambientVolume()
 }
 disco.visible=partyTime()&&s.room<7&&pos.z>1
 danceAction.id=partyTime()?3:-1
 if(partyTime()){
  if(s.partyNotice!==s.day){s.partyNotice=s.day;toast('Пятница! На кухне вечеринка до 23:00');save()}
  if(s.room!==3)return
  const beat=Math.floor(t*4)
  if(pulse!==beat){
   pulse=beat
   for(let j=0;j<20;j++)disco.children[2*j].material.opacity=.35+.16*((j+beat)%4)
   if(!dialog.open&&prefs.volume){
    const level=speech ? .02 : .065
    const bass=[110,87.31,130.81,98][(beat>>3)%4]
    if(beat%2===0){sound(135,.17,'sine',43,level);sound(bass,.21,'triangle',bass,level)}
    const note=bass*[4,3,4,6,0,5,3,0][beat%8]
    if(note)sound(note,.17,'triangle',note,level*.62)
   }
  }
  overhear('friday',t);if(s.time>=1260)overhear('dance',t)
  return
 }
 if(s.room===0){
  const age=s.time-s.inspection
  if(age>=0&&age<48){
   overhear('check',t)
   if(age>=22&&heard.has('check')&&!heard.has('review')&&!speech&&!dialog.open&&!gesture){
    heard.add('review')
    playLines(dormLines[roomReview()],null,'review')
   }
   if(age>32&&heard.has('review'))overhear('quiet',t)
  }else if(during(540,565)||during(1080,1155))overhear(s.time<600?'rush':'clutch',t)
  else if(during(565,600)||during(1155,1200))overhear(s.time<600?'noise':'noise2',t)
 }else if(s.room===1){
  if(during(600,638))overhear('debt',t)
  if(gymTime()&&s.trained!==s.day)overhear('gym',t)
  if(during(960,1080)){
   overhear('guests',t)
   if(s.time>=1020)overhear('guests2',t)
  }
 }else if(s.room===3&&during(638,690))overhear('loan',t)
}

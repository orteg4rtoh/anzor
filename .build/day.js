let nightScene=null,truck,shutter,waterRing,bottle,bottles=[],arrival=0
const openHours=()=>s.time>=480&&s.time<1080
const fatigue=()=>Math.max(0,s.tired-now())
const parked=()=>openHours()&&s.delivery&&s.time>=660&&s.truckDay!==s.day
const waterDue=()=>parked()&&s.shift!=='box'
const atTime=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const dailyBase=()=>({money:s.money,study:s.study,happy:s.joy,relation:s.friends.Настя,missions:completedCount()})
function initDay(){
 smell=0;mist.visible=false
 s.delivery??=true
 s.shift??=s.carrying||(s.water?'water':s.delivered?'box':null)
 if(s.shift===true)s.shift='box'
 s.chats??={}
 s.presents??={}
 if(s.food){s.groceries[0]=(s.groceries[0]||0)+s.food;s.food=0}
 s.morning??=s.day-(s.time<480?1:0)
 s.friends.Настя??=s.left?0:40
 s.base??=dailyBase()
 if(s.visitor&&!s.hits)s.hits=4
 if(s.carrying===true)s.carrying='box'
 raceDeadline=0
 arrival=0
 checkSchedule()
}
function pace(){
 if(!s.full)return 1.05
 if(s.carrying)return s.carrying==='water'?1.91:2.45
 if(fatigue())return 2.12
 if(flow)return 1.24
 return keys.has('ShiftLeft')?4.7:2.85
}
function needs(){
 const alerts=[]
 if(s.full<15)alerts.push('Хочу есть!')
 if(s.pee>=80||s.poop>=80)alerts.push('Хочу в туалет!')
 if(s.joy<20)alerts.push('Плохое настроение')
 return alerts
}
function conditions(){
 return [s.visitor?(s.infectAt?'Дудочка у ПК':'Дудочка идёт к тебе'):s.infected?'Нужна очистка ПК':'',s.dirty?'Нужна ванна! • '+s.dirty:'',!s.full?'Голод • движение замедлено':'',fatigue()?`Усталость • ${fatigue()} мин.`:''].filter(Boolean).join(' • ')
}
function scheduleInfo(){
  return `Универ и склад: 08:00–18:00. Ответов: ${s.answers}/3.<br>Никита, Даня и Вова на паре с 12:00 до 14:00.<br>Руслан зовёт на тренировку с 14:30 до 16:00. Вечером у Дани гости. По пятницам с 20:00 до 23:00 — танцы на кухне!`
}
const approach=[[-15.95,9],[0,9],[0,-2.15],[-2.65,-2.15]]
const doorstep=15.95+11.15+2.65
function visit(){
 s.visitor=true;s.lastVisit=s.morning;s.infectAt=null;s.distanceIn=0
 s.hits=3+Math.floor(Math.random()*4)
 if(!speech&&!dialog.open&&s.room<7)say('Дудочка',guestLines[0])
 toast('Дудочка: «Я уже в общаге!»')
 sound(800,.5,'square',310);update()
}
function walkVisitor(dt,t){
 const n=visitor,p=n.root.position
 n.root.visible=!!(s.visitor||s.leaving)&&s.room<7
 if(!s.visitor&&!s.leaving)return
 s.distanceIn=T.MathUtils.clamp((s.distanceIn??doorstep)+dt*(s.leaving?-4.5:2.75),0,doorstep)
 if(s.leaving&&!s.distanceIn){s.leaving=false;n.root.visible=false;save();return}
 let d=s.distanceIn
 for(let i=1;i<approach.length;i++){
  const [x,z]=approach[i-1],dx=approach[i][0]-x,dz=approach[i][1]-z,len=Math.hypot(dx,dz)
  if(d>len&&i<3){d-=len;continue}
  p.set(x+dx*d/len,0,z+dz*d/len)
  n.root.rotation.y=Math.atan2(dx,dz)+(s.leaving?Math.PI:0);break
 }
 n.id=zone(p.x,p.z)
 const typing=s.distanceIn===doorstep&&!s.leaving
 if(typing){
  n.root.rotation.y=Math.PI
  if(!s.infectAt){s.infectAt=now()+45;update()}
 }
 const swing=typing?0:.65*Math.sin(t*(s.leaving?17:11))
 n.body.position.y=.095*Math.abs(swing)
 n.limbs.forEach((limb,i)=>limb.rotation.x=typing&&i%2?-1.48+.13*Math.sin(t*12+i):[1,-1,-1,1][i]*swing)
}
function visitorInReach(){
 if(!s.visitor||s.room!==visitor.id)return false
 const x=visitor.root.position.x-pos.x,z=visitor.root.position.z-pos.z,d=Math.hypot(x,z)
 return d<1.6&&(d<.4||-Math.sin(yaw)*x-Math.cos(yaw)*z>d*.32)
}
function repel(){
 if(!s.visitor)return
 visitor.body.rotation.z=.42
 if(--s.hits<=0){
  s.visitor=false;s.leaving=true;remark('Дудочка',guestLines[2])
 }else{
  if(speech?.line!==guestLines[1])say('Дудочка',guestLines[1])
  toast(`Дудочка: «Да ухожу я!» • Осталось ${s.hits}`)
 }
 update()
}
function checkSchedule(){
 if(!s.visitor&&!s.leaving&&!s.infected&&s.lastVisit!==s.morning&&s.time>=s.visitTime&&s.time<1380)visit()
 if(!openHours()){
  if(s.carrying)toast('Склад закрылся. Груз возвращён.')
  s.shift=null;s.delivered=s.water=0
  s.carrying=false
 }
 if(parked()&&s.announced!==s.day&&s.room===9){
  s.announced=s.day
  sound(225,.45,'square',180,.045)
  if(!dialog.open)remark('Коля',s.shift==='box'?foreman.finish:foreman.arrived)
 }
}
function jobText(){
 if(!openHours())return 'Склад закрыт • 08:00–18:00'
 if(fatigue())return 'Отдых после смены • осталось '+fatigue()+' мин.'
 const water=waterDue()
 return (water?`Вода 20 л • ${s.water}/10 • 1 200 ₽`:`Коробки • ${s.delivered}/6 • 600 ₽`)+(s.carrying?' • Сдай справа':water?' • Забери у машины':' • Забери слева')
}
function job(take,water=false){
 if(!openHours()||fatigue())return toast(jobText())
 if(take){
  if(s.carrying)return toast('Сначала сдай груз справа')
  if(water!==waterDue())return toast(jobText())
  if(water&&arrival<1)return toast('Машина подъезжает…')
  s.carrying=water?'water':'box'
  s.shift=s.carrying
  taunt()
 }else{
  if(!s.carrying)return toast('Сначала возьми груз')
  const isWater=s.carrying==='water'
  s.carrying=false
  const key=isWater?'water':'delivered'
  if(++s[key]===(isWater?10:6)){
   const pay=isWater?1200:600
   s.shift=null
   if(isWater)s.truckDay=s.day
   s[key]=0;s.money+=pay;s.earned+=pay;s.shifts++;s.tired=now()+90
   s.full=clamp(s.full-14);s.joy=clamp(s.joy+6)
   say('Коля',foreman.paid);sound(450,.4,'triangle',920);toast(`Смена завершена! +${pay} ₽ • отдых 90 минут`)
  }
 }
 update()
}
function jug(parent,x,y,z){
 const g=group(parent,x,y,z)
 box(g,'#399cd8',0,.32,0,.42,.64,.42,.135)
 for(let h of [.12,.42])box(g,'#88d7ff',0,h,0,.43,.075,.43,.035)
 box(g,navy,0,.67,0,.17,.13,.17,.03)
 box(g,white,0,.29,.211,.32,.13,.01)
 return g
}
function loadingBay(){
 const p=group(room,0,0,-6.28)
 box(p,dark,0,1.98,0,3.8,4,.13)
 shutter=group(p)
 for(let i=0;i<13;i++)box(shutter,'#7494a7',0,.15+i*.3,.11,3.64,.286,.1)
 for(const x of [-1.94,1.94])box(p,gold,x,2,.17,.13,4,.18)
 box(p,caption('ВОРОТА • 02',navy),0,4.14,.21,2.4,.51,.09)
 truck=group(p)
 box(truck,'#2976bf',0,1.76,-.17,3.11,2.84,1.32,.08)
 box(truck,navy,0,1.89,.51,2.79,2.27,.14)
 box(truck,steelColor,0,.76,1,3.12,.13,1.45)
 for(let x of [-1.21,1.21]){
  ball(truck,dark,x,.35,.08,.23,.39,.39)
  box(truck,'#ed4b31',x,.57,1.71,.32,.18,.06)
 }
 for(let i=0;i<10;i++)bottles.push(jug(truck,(i%5-2)*.49,i<5?.84:1.75,1.1))
 box(truck,steelColor,0,1.69,1.09,2.78,.09,.94)
 box(truck,caption('ВОДА • 20 Л',teal),0,2.81,.65,2.15,.42,.08)
 waterRing=marker(0,-3.22,'#43dfff')
 bottle=jug(hero.body,0,.52,.56)
 obstacle(0,-5.54,3.18,1.87,true)
}
function bayFrame(dt){
 visitor.body.rotation.z*=Math.exp(-dt*11)
 const water=waterDue()
 arrival=clamp(arrival*100+dt*(parked()?55:-65))/100
 shutter.position.y=arrival*4.25
 truck.visible=arrival>0;truck.position.z=-2.3*(1-arrival)
 bottles.forEach((b,i)=>b.visible=i>=s.water+(s.carrying==='water'?1:0))
 sourceRing.visible=openHours()&&!fatigue()&&!water&&!s.carrying
 waterRing.visible=water&&!fatigue()&&!s.carrying
 targetRing.visible=!!s.carrying
 cargo.visible=s.carrying==='box'&&s.room===9
 bottle.visible=s.carrying==='water'&&s.room===9
}
let reclining=null,smell=0
const mist=group(scene,4.22,1.3,-.55)
mist.visible=false
const vapor=new T.MeshBasicMaterial({color:'#b2da57',transparent:true,opacity:.18,depthWrite:false})
for(let i=0;i<18;i++)ball(mist,vapor,0,0,0,.32)
function rest(){
 if(reclining||pos.y>0)return
 reclining={from:pos.clone(),elapsed:0,count:0}
 panel('Кровать Анзора','<span id="bedClock"></span><section class="bedActions"><button>Спать до 08:00</button><button>Вздремнуть • 1 ч</button><button>Пукнуть</button><button>Встать</button></section>',[])
 dialog.className='bedside';dialog.lastElementChild.remove()
 const [sleep,nap,gas,up]=dialog.querySelectorAll('.bedActions button')
 sleep.onclick=()=>startNight(false)
 nap.onclick=()=>{if(advance(60)){s.joy=clamp(s.joy+4);update()}}
 up.onclick=dialog.querySelector('h2 button').onclick=standUp
 gas.onclick=()=>{
  smell=Math.min(10,smell+1.15)
  if(++reclining.count===10){s.poop=100;progression(false,0);update()}
  sound(108+Math.random()*35,.42,'sawtooth',32,.12)
  for(const n of npcs)if(n.id===0&&!n.sleep&&n.root.position.distanceTo(mist.position)<smell+1&&!n.reaction)
   reaction(n,'Анзор, открой окно!','pat',0)
 }
}
function standUp(){
 if(!reclining)return
 pos.copy(reclining.from);hero.root.rotation.set(0,yaw+Math.PI,0)
 reclining=null;dialog.close()
}
function onBed(k=1,from=new T.Vector3(2.7,0,-.51)){
 hero.root.visible=true
 pos.lerpVectors(from,new T.Vector3(4.22,1.28,-.22),k)
 hero.root.rotation.set(-Math.PI*.5*k,-Math.PI*.5*(1-k),0)
 hero.limbs.forEach(o=>o.rotation.x=0)
 camera.position.set(1.05,2.95,1.38);camera.lookAt(3.92,1.04,-.96)
}
function bedFrame(dt,t){
 if(reclining){
  if(!dialog.open){standUp();return}
  reclining.elapsed+=dt
  onBed(T.MathUtils.smoothstep(reclining.elapsed,0,.85),reclining.from)
  $('#bedClock').textContent=format()
  $('.bedActions').hidden=reclining.elapsed<.85
 }
 smell=Math.max(0,smell-dt*.17)
 mist.visible=smell>0&&s.room===0
 if(!mist.visible)return
 vapor.opacity=Math.min(.21,smell*.16)
 mist.children.forEach((p,i)=>{
  const radius=(.3+smell*.88)*(1+i%6)/6
  p.position.set(-radius*(.54+.46*Math.sin(i*2.4+t*.3)),.3+.28*Math.sin(t+i),Math.cos(i*2.4+t*.3)*Math.min(radius,2.8))
  p.scale.setScalar(.23+.07*smell+.07*Math.sin(i+t*2))
 })
}
function startNight(forced){
 if(nightScene||s.report)return
 resetDorm()
 const inBed=!!reclining||!forced
 reclining=null;smell=0;mist.visible=false
 interrupt();document.exitPointerLock();s.carrying=false
 s.nightPending=forced
 nightScene={forced,inBed,elapsed:0,from:pos.clone()}
 document.body.classList.add('asleep')
 $('#night').textContent=forced?'01:00 • Анзор вырубился…':'Пора спать…'
 sound(330,.82,'triangle',55)
}
function nightFrame(dt){
 const t=nightScene.elapsed+=dt
 const fade=Math.min(1,Math.max(0,(t-1)*1.6),Math.max(0,(2.5-t)*1.6))
 $('#night').style.background=`rgba(18,16,41,${fade})`
 hero.root.visible=true;hero.root.rotation.y=0
 hero.limbs.forEach(o=>o.rotation.x=0)
 if(t<1.78&&nightScene.inBed)onBed()
 else if(t<1.78){
  const k=T.MathUtils.smoothstep(t,0,1.34)
  hero.root.rotation.z=1.48*k
  pos.copy(nightScene.from);pos.y=.31*k
  camera.position.set(pos.x+Math.sin(yaw)*2.65,1.85,pos.z+Math.cos(yaw)*2.65)
  camera.lookAt(pos.x-.35,.94,pos.z)
 }else{
  $('#night').textContent='08:00 • Доброе утро'
  zones.forEach((g,i)=>g.visible=i===0);places.forEach(g=>g.visible=false)
  hemi.intensity=1.93;sun.intensity=1.73;view.color.set('#fff')
  const k=T.MathUtils.smoothstep(t,2.35,3.65)
  onBed(1-k)
 }
 renderer.render(scene,camera)
 if(t>=4.05)wakeUp()
}
function wakeUp(){
 const day=s.morning,base=s.base,forced=nightScene.forced
 nightScene=null;s.nightPending=false;document.body.classList.remove('asleep')
 hero.root.rotation.set(0,0,0);hero.head.rotation.x=0
 const hadAttention=s.care===day
 if(!s.left){
  s.missed=hadAttention?0:s.missed+1
  if(!hadAttention)s.friends.Настя=clamp(s.friends.Настя-10)
  if(s.friends.Настя===0&&s.missed>=2)s.left=true
 }
 s.joy=clamp(s.joy+(forced?-5:10))
 s.day=day+1;s.morning=s.day;s.time=480;s.stop=0;s.tired=0;raceDeadline=0
 s.debt+=100+Math.floor(Math.random()*5)*100
 const diff=x=>x>0?'+'+x:String(x)
 s.report=`<b>${forced?'Уснул в 01:00 • −5 счастья':'Лёг вовремя • +10 счастья'}</b>
 <p>Смен: ${s.shifts} • заработано ${s.earned} ₽<br>Потрачено: ${base.money+s.earned+(s.granted||0)-s.money} ₽ • баланс ${s.money} ₽<br>Ответов: ${s.answers}/3 • учёба ${diff(s.study-base.study)}<br>Миссий завершено: ${completedCount()-base.missions}<br>Счастье: ${diff(Math.round(s.joy-base.happy))}</p>
 <p>Настя: ${s.friends.Настя}/100 (${diff(s.friends.Настя-base.relation)})<br>${s.left?'Настя ушла к Дане.':hadAttention?'Вы провели время вместе.':`Без внимания: ${s.missed} дн. • −10`}</p>`+
 (s.study<100&&s.day-s.lastStudy===3?'Последний день до отчисления!':'')
 s.granted=s.shifts=s.earned=s.answers=0;s.base=dailyBase()
 s.visitTime=600+Math.floor(Math.random()*33)*15
 if(s.visitor&&(!s.infectAt||now()>=s.infectAt))s.infected=true
 s.visitor=s.leaving=visitor.root.visible=false;s.delivery=Math.random()<.65
 s.shift=null;s.delivered=s.water=arrival=0
 enter(0);lastTick=performance.now()
 if(s.study<100&&s.day-s.lastStudy>=4){s.report=null;endGame(1);return}
 showReport()
}
function showReport(){
 panel(`Итоги дня ${s.morning-1}`,s.report,[])
 dialog.querySelector('h2 button').remove()
 const b=dialog.lastElementChild;b.textContent='Встать • День '+s.day
 b.onclick=()=>{s.report=null;lastTick=performance.now();dialog.close();update();lock()}
}

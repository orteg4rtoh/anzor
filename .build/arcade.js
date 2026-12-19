let match=null
const cover=[[135,105,180,48],[134,150,46,74],[375,0,57,79],[380,143,171,45],[520,84,42,63],[646,103,158,43],[769,146,35,69],[246,216,118,35],[427,218,49,82],[562,282,113,36],[172,308,46,123],[218,383,138,48],[385,345,104,43],[436,383,53,64],[570,405,52,135],[678,367,135,48],[287,36,36,36],[619,204,44,44],[713,459,44,44],[292,310,40,40]]
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function lineOfFire(u,v){
 const length=dist2(u,v)
 for(let d=8;d<length;d+=8)if(blocked(u.x+(v.x-u.x)*d/length,u.y+(v.y-u.y)*d/length,2))return false
 return true
}
const lanes=new Map()
for(let y=20;y<540;y+=20)for(let x=20;x<960;x+=20)if(!blocked(x,y,13))lanes.set(y*1000+x,{x,y,edges:[]})
for(const [id,p] of lanes)for(const delta of [-20,20,-20000,20000])if(lanes.has(id+delta))p.edges.push(lanes.get(id+delta))
function closest(p){
 const x=Math.round(p.x/20)*20,y=Math.round(p.y/20)*20
 let best,dist=Infinity
 for(let i=-40;i<=40;i+=20)for(let j=-40;j<=40;j+=20){
  const node=lanes.get((y+i)*1000+x+j)
  if(node&&dist2(node,p)<dist){best=node;dist=dist2(node,p)}
 }
 return best
}
function flank(u,target){
 const from=closest(u),to=closest(target)
 if(!from||!to||from===to)return target
 if(!to.paths){
  const queue=[to],paths=new Map([[to,to]])
  for(const p of queue)for(const node of p.edges)if(!paths.has(node)){paths.set(node,p);queue.push(node)}
  to.paths=paths
 }
 return to.paths.get(from)||target
}
function blocked(x,y,r=0){
 return x<r||x>960-r||y<r||y>540-r||cover.some(([a,b,w,h])=>x>a-r&&x<a+w+r&&y>b-r&&y<b+h+r)
}
function startMatch(live=false){
 panel('Песчаный квартал • 5 на 5','<canvas id="arena" width="960" height="540"></canvas><small>WASD — движение • ЛКМ — огонь • R — перезарядка • Ты жёлтый, Рома голубой. Победи команду соперников.</small>',[])
 dialog.className='arcade'
 const notice=document.createElement('span')
 notice.id='matchNeeds'
 notice.textContent=needs().join(' • ')
 dialog.querySelector('h2 button').before(notice)
 const c=$('#arena')
 match={c,ctx:c.getContext('2d'),live,time:60,bullets:[],aim:[820,270],units:[],fire:false,ammo:18,reload:0}
 for(let i=0;i<10;i++)match.units.push({x:i<5?68:892,y:[270,58,482,169,371][i%5],team:Math.floor(i/5),hp:100,wait:i*.07,angle:i<5?0:Math.PI,index:i})
 c.onpointermove=e=>{
  const b=c.getBoundingClientRect()
  if(match)match.aim=[(e.clientX-b.left)*960/b.width,(e.clientY-b.top)*540/b.height]
 }
 c.onpointerdown=e=>{if(match&&e.button===0){c.onpointermove(e);match.fire=true;c.setPointerCapture(e.pointerId)}}
 c.onlostpointercapture=c.onpointerup=()=>{if(match)match.fire=false}
 for(const b of dialog.querySelectorAll('button'))b.onclick=()=>stopMatch()
 sound(400,.4,'square',840,.04)
}
function stopMatch(){
 match=null;keys.clear();dialog.close()
}
function playMatch(dt){
 const m=match,c=m.ctx
 m.time-=dt
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
 const living=m.units.filter(u=>u.hp>0)
 const blues=living.filter(u=>!u.team).length,reds=living.length-blues
 m.t=60-m.time;m.score=5-reds
 if(!blues||!reds||m.time<=0){
  stopMatch()
   const win=blues>reds
   const summary=settleStream(m,win)
  if(win&&chapter('Рома')===7)achieved('Рома')
  if(stage('Рома')===1)progress('Рома',2)
  bond('Рома',win?10:4);s.joy=clamp(s.joy+(win?15:4));update()
  sound(win?460:290,.55,'triangle',win?960:120)
   panel(win?'Победа!':blues===reds?'Ничья':'Поражение',`Выжили: ${blues} : ${reds}.<p>Рома: «${win?'Вот это командная работа!':'В следующий раз прикрою тебя лучше.'}»</p>`+summary,[['Сыграть ещё раз',()=>launchMatch(m.live)],['На рабочий стол',computer]])
  return
 }
 if(!m.reload&&m.ammo<18&&(keys.has('KeyR')||!m.ammo))m.reload=1.35
 if(m.reload>0){m.reload=Math.max(0,m.reload-dt);if(!m.reload)m.ammo=18}
 for(const u of living){
  const targets=living.filter(v=>v.team!==u.team).sort((a,b)=>distance(a,u)-distance(b,u))
  const visible=targets.find(v=>lineOfFire(u,v)),enemy=visible||targets[0]
  const [tx,ty]=u.index?[enemy.x,enemy.y]:m.aim
  u.angle=Math.atan2(ty-u.y,tx-u.x)
  let vx=keys.has('KeyD')-keys.has('KeyA'),vy=keys.has('KeyS')-keys.has('KeyW')
  if(u.index){
   const strafe=Math.sin(m.time*1.65+u.index*3)
   const speed=distance(enemy,u)>215?1:.05
   vx=speed*Math.cos(u.angle)-strafe*Math.sin(u.angle)
   vy=speed*Math.sin(u.angle)+strafe*Math.cos(u.angle)
   if(!visible){
    if(!u.way||m.time<u.repath||distance(u,u.way)<6){
     u.way=flank(u,enemy);u.repath=m.time-.29
    }
    vx=u.way.x-u.x;vy=u.way.y-u.y
   }
  }
  const step=dt*(u.index?88:182)/Math.max(1,Math.hypot(vx,vy))
  if(!blocked(u.x+vx*step,u.y,12))u.x+=vx*step
  if(!blocked(u.x,u.y+vy*step,12))u.y+=vy*step
  u.wait-=dt
  if(u.wait<=0&&(u.index?visible:m.fire&&!m.reload&&m.ammo)){
   if(!u.index)m.ammo--
    const a=u.angle+(Math.random()-.5)*(u.index?(u.team?.17:.16):.035)
   m.bullets.push({x:u.x,y:u.y,vx:Math.cos(a)*680,vy:Math.sin(a)*680,team:u.team,power:u.index?(u.team?24:21):34})
    u.wait=u.index?(u.team?.38:.38)+Math.random()*.17:.16
   if(!u.index||u.index===1)sound(170,.075,'sawtooth',48,u.index?.019:.09)
  }
 }
 m.bullets=m.bullets.filter(b=>{
  for(let i=0;i<5;i++){
   b.x+=b.vx*dt/5;b.y+=b.vy*dt/5
   if(blocked(b.x,b.y))return false
   const hit=living.find(u=>u.team!==b.team&&distance(u,b)<14)
   if(hit){hit.hp-=b.power;return false}
  }
  return true
 })
 c.fillStyle='#d2a162';c.fillRect(0,0,960,540)
 for(let x=0;x<960;x+=40)for(let y=0;y<540;y+=40){c.fillStyle='#eec991';c.fillRect(x,y,39,39)}
 for(const [x,y,label] of [[703,54,'A'],[253,487,'B']]){
  c.strokeStyle=c.fillStyle='#ac4f2e';c.lineWidth=3;c.strokeRect(x-48,y-40,96,80)
  c.textAlign='center';c.font='bold 54px Arial';c.fillText(label,x,y+18)
 }
 for(let [x,y,w,h] of cover){
  c.fillStyle='#7d533e';c.fillRect(x+5,y+7,w,h)
  c.fillStyle=w===h?'#336a77':'#aa6441';c.fillRect(x,y,w,h);c.lineWidth=4;c.strokeStyle='#e3ba86';c.strokeRect(x+5,y+5,w-10,h-10)
 }
 c.textAlign='center';c.font='bold 14px Arial'
 for(const u of living){
  c.save();c.translate(u.x,u.y);c.rotate(u.angle)
  c.fillStyle='#162234';c.fillRect(0,-4,26,8)
  c.fillStyle=!u.index?'#ffcd42':u.index===1?'#73f6ee':u.team?'#ff634e':'#55a3ff'
  c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill();c.restore()
  c.fillStyle='#a5ffae';c.fillRect(u.x-14,u.y-21,.28*Math.max(0,u.hp),4)
  if(u.index<2){c.fillStyle='white';c.fillText(u.index?'Рома':'Анзор',u.x,u.y+28)}
 }
 c.fillStyle='#662d1a'
 for(const b of m.bullets)c.fillRect(b.x-3,b.y-3,6,6)
 c.fillStyle='#13202c';c.fillRect(401,5,158,32)
 c.font='bold 18px Arial';c.fillStyle='white';c.fillText(`${blues}    •    ${Math.ceil(m.time)} с    •    ${reds}`,480,28)
 if(m.live){c.fillStyle='#bc2348';c.fillRect(6,5,170,32);c.fillStyle='white';c.fillText(`В эфире • ${viewers(m)} зр.`,91,28)}
 c.fillStyle=navy;c.fillRect(370,497,220,38);c.fillStyle=white
 c.fillText(m.units[0].hp<=0?'Ты выбыл • наблюдение':m.reload?'Перезарядка…':`Здоровье ${m.units[0].hp} • ${m.ammo}/18`,480,522)
}

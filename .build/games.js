let pcGame=null
const pcTitles=['Ночной проспект','Стальной рубеж','Этаж −1']
const pcHelp=[
 'A/D или ←/→ — руль. Обгони 14 машин. Три столкновения — проигрыш.',
 'WASD — движение, мышь — прицел, ЛКМ или пробел — огонь. Уничтожь 8 танков.',
 'WASD — движение. Собери 3 ключа и вернись к зелёной двери. Избегай тени!'
]
function gameLibrary(live){
 if(pcBlocked())return computer()
 panel(live?'🔴 Стрим':'🎮 Игры',live?`Подписчики: ${s.audience}<p>Выбери игру для эфира. Доход зависит от зрителей и результата. Для выплаты играй хотя бы 10 секунд и закончи партию. Выход по Esc отменяет эфир.</p>`:'Выбери игру',[
  ...pcTitles.map((name,i)=>[['🏎 Гонки','💥 Танки','🔦 Хоррор'][i]+' • '+name,()=>startPCGame(i,live)]),
  ['🎯 CS • Рома',()=>launchMatch(live)],
  ['На рабочий стол',computer]])
}
const maze=[
 '################',
 '#....#.........#',
 '#.##.#.###.###.#',
 '#..#.....#...#.#',
 '##.###.#.###.#.#',
 '#......#.....#.#',
 '#.####.#####.#.#',
 '#....#.........#',
 '#.##...###.###.#',
 '################'
]
function startPCGame(id,live){
 if(pcBlocked())return computer()
 showGame(pcTitles[id],`<canvas width="800" height="500" id="pcScreen"></canvas><small>${pcHelp[id]}</small><footer><span id="pcStatus"></span><button>Выйти</button></footer>`)
 dialog.className='outing pcPlay'
 const canvas=$('#pcScreen')
 const g=pcGame={canvas,c:canvas.getContext('2d'),id,live,t:0,score:0,hp:3,next:0,immune:0,
  p:{x:[340,400,75][id],y:[415,250,75][id]},aim:{x:600,y:250},fire:false,reload:0,shots:[],bots:[],
  pickups:[{x:725,y:75},{x:75,y:425},{x:725,y:425}],ghost:{x:425,y:275}}
 $('.pcPlay footer button').onclick=()=>{pcGame=null;keys.clear();computer()}
 canvas.onpointermove=e=>{
  const b=canvas.getBoundingClientRect()
  g.aim={x:(e.clientX-b.left)*800/b.width,y:(e.clientY-b.top)*500/b.height}
 }
 canvas.onpointerdown=e=>{canvas.onpointermove(e);canvas.setPointerCapture(e.pointerId);g.fire=true}
 canvas.onlostpointercapture=canvas.onpointerup=()=>g.fire=false
}
function viewers(g){
 return 3+4*s.parts[0]+Math.floor(Math.sqrt(s.audience))+g.score*2+Math.floor(g.t/6)
}
function settleStream(g,won){
 if(!g.live)return ''
 if(g.t<10)return '<p>Эфир короче 10 секунд • без выплаты</p>'
 const count=viewers(g)
 const income=Math.round(count*(won?5:2)*(1+s.parts[1]*.25))
 const followers=(won?3:1)+s.parts[2]
 s.audience+=followers;s.money+=income;s.earned+=income
 return `<p>Зрителей: ${count} • Подписчики +${followers}<br>Доход: ${income} ₽</p>`
}
function finishPCGame(g,won){
 pcGame=null;keys.clear()
 const summary=settleStream(g,won)
 s.joy=clamp(s.joy+(won?12:3));update()
 sound(won?450:260,.42,'triangle',won?900:90)
 panel(won?'Победа!':'Поражение',`${pcTitles[g.id]} • Счёт: ${g.score}`+summary,[
  ['Сыграть ещё раз',()=>startPCGame(g.id,g.live)],['Выбрать игру',()=>gameLibrary(g.live)],['На рабочий стол',computer]])
}
function runPCGame(g,dt){
 g.t+=dt;g.immune-=dt
 const axis=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft'),y=axis('KeyS','ArrowDown')-axis('KeyW','ArrowUp')
 const len=Math.hypot(x,y)||1
 const won=[drive,battle,basement][g.id](g,dt,x/len,y/len)
 if(won||g.hp<=0||g.t>=90)return finishPCGame(g,!!won&&g.hp>0)
 const info=[g.id===2?'🔑 '+g.score+'/3':'♥ '+g.hp+' • '+g.score+'/'+(g.id?8:14),Math.ceil(90-g.t)+' с',...needs()]
 if(g.live)info.unshift('🔴 '+viewers(g)+' зр.')
 const text=info.join(' • ')
 if($('#pcStatus').textContent!==text)$('#pcStatus').textContent=text
}
function hitPC(g){
 if(g.immune>0)return
 g.hp--;g.immune=1.2;sound(135,.23,'sawtooth',45)
}
function car(c,x,y,color){
 c.fillStyle='#101629';c.fillRect(x-25,y-38,50,76)
 c.fillStyle=color;c.beginPath();c.roundRect(x-22,y-45,44,90,10);c.fill()
 c.fillStyle='#1b2944';c.fillRect(x-18,y-25,36,16);c.fillRect(x-17,y+14,34,11)
 for(const side of [-16,16]){
  c.fillStyle='#fff9cd';c.fillRect(x+side-5,y-42,10,5)
  c.fillStyle='#ff394e';c.fillRect(x+side-5,y+37,10,5)
 }
}
function drive(g,dt,x){
 const {p,c}=g,speed=185+g.score*9
 p.x=T.MathUtils.clamp(p.x+dt*x*400,190,610)
 c.fillStyle='#11132b';c.fillRect(0,0,800,500)
 c.fillStyle='#353753';c.fillRect(155,0,490,500)
 for(let i=0;i<10;i++){
  const y=(g.t*380+i*60)%600-60
  for(const a of [280,400,520]){c.fillStyle='#9e96bd';c.fillRect(a,y,4,34)}
  for(const a of [140,645]){
   c.fillStyle=i%2?'#ff579f':'#42e4fe';c.fillRect(a,y,15,54)
   c.fillRect(a<400?20:680,y,100,4)
  }
 }
 if(g.t>=g.next){
  g.next=g.t+.95-g.score*.022
  const lane=Math.floor(Math.random()*4)
  g.bots.push({x:220+120*lane+Math.random()*48-24,y:-50})
 }
 g.bots=g.bots.filter(b=>{
  b.y+=speed*dt;car(c,b.x,b.y,'#ec557b')
  if(Math.abs(p.x-b.x)<48&&Math.abs(p.y-b.y)<83){hitPC(g);return false}
  if(b.y>550){g.score++;return false}
  return true
 })
 if(g.immune<=0||Math.floor(g.t*12)%2)car(c,p.x,p.y,'#ffcb42')
 return g.score>=14
}
function tank(c,u,target,color){
 c.save();c.translate(u.x,u.y);c.rotate(Math.atan2(target.y-u.y,target.x-u.x))
 c.fillStyle='#152527';c.fillRect(-21,-19,42,38)
 c.fillStyle=color;c.fillRect(-20,-13,40,26);c.fillRect(0,-4,34,8)
 c.fillStyle='#28414a';c.beginPath();c.arc(0,0,10,0,7);c.fill();c.restore()
}
function battle(g,dt,x,y){
 const {c,p}=g
 c.fillStyle='#34534c';c.fillRect(0,0,800,500)
 c.fillStyle='#405f56'
 for(let i=0;i<160;i++)c.fillRect(i%16*50,Math.floor(i/16)*50,48,48)
 p.x=T.MathUtils.clamp(p.x+dt*x*195,24,776);p.y=T.MathUtils.clamp(p.y+dt*y*195,24,476)
 function shoot(u,v,enemy){
  const speed=(enemy?140:480)/(dist2(u,v)||1)
  g.shots.push({x:u.x,y:u.y,dx:(v.x-u.x)*speed,dy:(v.y-u.y)*speed,enemy})
 }
 if(g.t>=g.next&&g.bots.length<4){
  g.next=g.t+1.65
  g.bots.push({x:p.x<400?775:25,y:30+Math.random()*440,reload:1})
 }
 g.reload-=dt
 if((g.fire||keys.has('Space'))&&g.reload<=0){shoot(p,g.aim,false);g.reload=.25;sound(230,.07,'triangle',85)}
 for(const b of g.bots){
  const d=dist2(p,b)
  if(d>145){b.x+=(p.x-b.x)*dt*55/d;b.y+=(p.y-b.y)*dt*55/d}
  if((b.reload-=dt)<=0){shoot(b,p,true);b.reload=2.1}
  tank(c,b,p,'#ff8667')
 }
 tank(c,p,g.aim,g.immune>0?'white':'#74edcc')
 c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(g.aim.x,g.aim.y,10,0,7);c.stroke()
 g.shots=g.shots.filter(q=>{
  q.x+=q.dx*dt;q.y+=q.dy*dt
  c.fillStyle=q.enemy?'#ff6947':'#fff79a';c.fillRect(q.x-5,q.y-5,10,10)
  if(q.enemy&&dist2(q,p)<24){hitPC(g);return false}
  const i=q.enemy?-1:g.bots.findIndex(b=>dist2(q,b)<24)
  if(i>=0){g.bots.splice(i,1);g.score++;return false}
  return q.x>=0&&q.x<=800&&q.y>=0&&q.y<=500
 })
 return g.score>=8
}
function basement(g,dt,x,y){
 const {p,c,ghost}=g
 const open=(a,b)=>maze[Math.floor(b/50)]?.[Math.floor(a/50)]==='.'
 const fits=(a,b)=>[-10,10].every(i=>[-10,10].every(j=>open(a+i,b+j)))
 if(fits(p.x+x*dt*145,p.y))p.x+=x*dt*145
 if(fits(p.x,p.y+y*dt*145))p.y+=y*dt*145
 // Recalculate the shortest route only at tile centres.
 if(!g.target||dist2(ghost,g.target)<2){
  if(g.target)Object.assign(ghost,g.target)
  const tile=u=>Math.floor(u.y/50)*16+Math.floor(u.x/50)
  const queue=[tile(p)],prev=new Map([[tile(p),tile(p)]])
  for(const a of queue)for(const b of [a-1,a+1,a-16,a+16]){
   if(!prev.has(b)&&maze[Math.floor(b/16)]?.[b%16]==='.'){prev.set(b,a);queue.push(b)}
  }
  const b=prev.get(tile(ghost))
  g.target={x:b%16*50+25,y:Math.floor(b/16)*50+25}
 }
 const step=Math.min(1,dt*(48+g.score*9)/(dist2(ghost,g.target)||1))
 ghost.x+=(g.target.x-ghost.x)*step;ghost.y+=(g.target.y-ghost.y)*step
 if(dist2(p,ghost)<26)g.hp=0
 g.pickups=g.pickups.filter(k=>{
  if(dist2(k,p)>23)return true
  g.score++;sound(600,.22,'triangle',1120);return false
 })
 c.fillStyle='#35394a';c.fillRect(0,0,800,500)
 c.fillStyle='#10111a'
 maze.forEach((row,j)=>[...row].forEach((a,i)=>{if(a==='#')c.fillRect(i*50,j*50,50,50)}))
 c.fillStyle='#46dfa5';c.fillRect(57,53,36,42)
 c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,11,0,7);c.fill()
 const dark=c.createRadialGradient(p.x,p.y,25,p.x,p.y,155+6*Math.sin(g.t*13))
 dark.addColorStop(0,'#ffdead18');dark.addColorStop(1,'#020412cd');c.fillStyle=dark;c.fillRect(0,0,800,500)
 c.font='23px Segoe UI Emoji'
 for(const k of g.pickups)c.fillText('🔑',k.x-14,k.y+8)
 c.fillStyle='#03030a';c.beginPath();c.ellipse(ghost.x,ghost.y,17,24,0,0,7);c.fill()
 c.fillStyle='#ff233e';for(const i of [-7,4])c.fillRect(ghost.x+i,ghost.y-6,5,4)
 if(g.t>=g.next){g.next=g.t+Math.min(1.6,.25+dist2(p,ghost)/340);sound(72,.16,'sine',39)}
 return g.score===3&&dist2(p,{x:75,y:75})<23
}

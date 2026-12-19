const reels=[
 ['@roma.road','Последняя электричка в горы'],
 ['@nikita.space','Рассвет на орбите'],
 ['@nastya.blue','Танец медуз на глубине'],
 ['@anzor.fly','На воздушном шаре над долиной']
]
function openClips(){
 device(`<section class="reels">
  <canvas width="450" height="800"></canvas>
  <header>Для тебя</header><aside><button aria-label="Нравится">♡</button><button aria-label="Предыдущий">↑</button><button aria-label="Следующий">↓</button></aside>
  <article></article><b></b><i></i>
 </section>`)
 const root=$('.reels'),screen=root.querySelector('canvas'),c=screen.getContext('2d')
 const [heart,prev,next]=root.querySelectorAll('button')
 let index=s.reel||0,paused=false,elapsed=0,last=performance.now(),startY,wheelTime=-Infinity
 s.likes??=[]
 function likeUI(){heart.textContent=s.likes[index]?'♥':'♡';heart.classList.toggle('liked',!!s.likes[index])}
 function select(d){
  index=(index+d+reels.length)%reels.length;s.reel=index
  elapsed=0;paused=false;last=performance.now()
  root.querySelector('article').innerHTML=`<strong>${reels[index][0]}</strong><br>${reels[index][1]}`
  root.querySelector('b').textContent=''
  likeUI();drawReel(c,index,0)
 }
 heart.onclick=()=>{s.likes[index]=!s.likes[index];likeUI();save()}
 prev.onclick=()=>select(-1);next.onclick=()=>select(1)
 root.onwheel=e=>{
  e.preventDefault()
  if(performance.now()-wheelTime>360&&e.deltaY){select(Math.sign(e.deltaY));wheelTime=performance.now()}
 }
 screen.onpointerdown=e=>{startY=e.clientY;screen.setPointerCapture(e.pointerId)}
 screen.onpointerup=e=>{
  if(Math.abs(startY-e.clientY)>28)return select(Math.sign(startY-e.clientY))
  paused=!paused;root.querySelector('b').textContent=paused?'▶':''
 }
 function animate(t){
  if(!dialog.open||!root.isConnected)return
  if(!paused){
   elapsed+=Math.max(0,Math.min(.1,(t-last)/1000))
   if(elapsed>=9){
    s.joy=clamp(s.joy+5);select(1);update()
    root.querySelector('b').textContent='Счастье +5'
   }else if(elapsed>1.3)root.querySelector('b').textContent=''
   drawReel(c,index,elapsed)
   root.querySelector('i').style.width=elapsed/9*100+'%'
  }
  last=t;requestAnimationFrame(animate)
 }
 select(0);requestAnimationFrame(animate)
}
function drawReel(c,id,t){
 const {sin,cos,PI}=Math
 function sky(...colors){
  const gradient=c.createLinearGradient(0,0,0,800)
  colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v))
  c.fillStyle=gradient;c.fillRect(0,0,450,800)
 }
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()
 }
 function glow(x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
  oval(x,y,r,r,grad)
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 c.save()
 if(id===1){
  sky('#070a1d','#242251','#ec7381')
  glow(420,245,350,'#5757c577')
  for(let i=0;i<230;i++)rect((i*179+t*3)%450,400+385*sin(i*57),1+i%3,1+i%3,'#e1eeffb0')
  const x=75+t*25,y=415-t*17
  glow(x,y,220,'#ffb964');oval(x,y,47,47,'#fffada')
  c.translate(225,430);c.rotate(-.27+t*.025)
  glow(0,190,420,'#74c5ff')
  for(const [r,color] of [[818,'#77caff66'],[806,'#92ecff'],[801,'#326fc3'],[782,'#232a67'],[750,'#111535']])oval(0,800,r,r,color)
  for(let i=0;i<180;i++){
   const a=(i*41+t*21)%740-370
   oval(a,a*a/1550+35+Math.abs(90*sin(i)),5+i%15,1+i%3,'#c7e7fa33')
  }
  c.translate(-180+t*37,-135+50*cos(t*.45));c.rotate(.3+t*.1);c.scale(.65+t*.09,.65+t*.09)
  rect(-130,-4,260,8,'#e5e1d6')
  for(let j=-5;j<=4;j++)if(j!==0&&j!==-1){
   rect(j*26,-29,25,58,'#6aacdd');rect(j*26+2,-27,21,54,'#183265')
   rect(j*26,0,25,1,'#93b4ec')
  }
  rect(-21,-37,42,74,'#e4dfd0');rect(-19,-31,17,68,'#727894');oval(0,-37,21,9,'#f8bc6c')
 }else if(id===2){
  sky('#1a99a7','#103e66','#080d2c')
  for(let i=0;i<90;i++)oval(225+222*sin(i*9+t*.24),800-(i*347+t*24)%810,1+i%3,1+i%3,'#a4fcff66')
  for(let i=0;i<7;i++){
   c.save()
   const phase=i*4+t*2,k=i===6?1.38:.32+i*.08
   c.translate(225+(i===6?57:195)*sin(i*7+t*.55),i===6?490-t*26:880-(i*163+t*38)%1050)
   c.scale(k,k);c.rotate(.17*cos(phase*.4))
   glow(0,0,140,'#d58fff66')
   for(let j=-4;j<=4;j++){
    c.beginPath();c.moveTo(j*13,0)
    for(let n=0;n<150;n+=4)c.lineTo(j*13+sin(phase+n*.07+j)*n*.14,n)
    c.strokeStyle='#ffbeee99';c.lineWidth=2;c.stroke()
   }
   c.scale(1+sin(phase)*.12,1-sin(phase)*.1)
   c.beginPath();c.arc(0,0,69,PI,2*PI);c.fillStyle='#ffb3ef99';c.fill()
   oval(0,0,69,12,'#ffc6f9aa');oval(-20,-49,18,6,'#ffeaf9cc');c.restore()
  }
 }else{
  sky(...(id===0?['#282354','#d56978','#ffc074','#583658']:['#418ac0','#ffb9aa','#ffe2a8','#a98581']))
  glow(308,320,230,'#ffd582');oval(308,320,69,69,'#fff3c0')
  const colors=id===0?['#a25a75','#733f6d','#423563','#252448','#16192e']:['#e39780','#ba7074','#8d5568','#624565','#3d3553']
  for(let i=0;i<5;i++){
   c.fillStyle=colors[i];c.beginPath();c.moveTo(0,800)
   for(let x=0;x<=455;x+=5){
    const a=x+t*(6+i*i*4)+i*670
    c.lineTo(x,394+i*71+55*sin(a*.012)+23*sin(a*.037)+7*cos(a*.09))
   }
   c.lineTo(455,800);c.fill()
  }
  if(id===0){
   for(let i=0;i<5;i++)rect(i*110,543,19,270,'#191a32')
   rect(0,530,450,19,'#191a32')
   for(let j=0;j<7;j++){
    const x=t*155-j*185-80
    rect(x,468,181,62,'#d64a53');rect(x,468,181,6,'#ffb975');rect(x,512,181,9,'#f9d79c')
    for(let k=0;k<6;k++)rect(x+7+k*29,479,21,22,k%3?'#ffc579':'#663b51')
    if(!j)glow(x+180,510,54,'#fff1c6')
   }
   for(let i=0;i<5;i++){
    const x=650-(t*245+i*191)%955
    rect(x,370,9,430,'#17152a');rect(x-25,395,59,6,'#17152a')
   }
  }else for(let i=0;i<4;i++){
   c.save();c.translate(65+i*103+33*sin(t*.4+i),370+98*sin(i*7)-t*16)
   const k=i===1?1.18:.25+i*.12;c.scale(k,k)
   rect(-13,70,26,21,'#542c3c')
   for(const a of [-12,11])rect(a,40,2,34,'#542c3c')
   oval(0,-22,70,79,'#b64449');oval(0,-22,51,79,'#ffbd55');oval(0,-22,24,79,'#ed5c45')
   glow(0,44,29,'#ffe391');c.restore()
  }
 }
 c.restore()
 sky('#00000044','#00000000','#00000000','#000000cc')
 rect(0,0,450,800,`rgba(0,0,0,${Math.max(0,1-Math.min(t,9-t)*3)})`)
}

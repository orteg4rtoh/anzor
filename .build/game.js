import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {createElement,Sun,Moon,Backpack,Menu,MapPin,ChevronDown,Coins,Smartphone,Smile,Drumstick,Droplet,Toilet,Mouse,X} from 'lucide'
const $=s=>document.querySelector(s), icon=(i,size=24,fill='none')=>createElement(i,{width:size,height:size,fill}).outerHTML
const rooms=['Комната Анзора','Комната Руслана','Комната Насти','Кухня','Туалет','Ванная','Коридор'],people=[['Никита','Рома'],['Даня','Вова','Руслан'],['Настя']]
rooms.push('Улица','Универ • Аудитория','Склад')
const prefs={resolution:1920,eye:1.75,fov:66,volume:45,voices:78,hints:true}
try{Object.assign(prefs,JSON.parse(localStorage.anzorSettings))}catch{}
const fresh=()=>({room:0,stop:0,delivered:0,carrying:false,day:1,time:540,money:500,food:2,full:76,joy:85,pee:25,poop:15,friends:{Настя:40},study:0,first:false,ready:{},quests:{},gifts:{},care:0,lastStudy:1,bribe:false,left:false,debt:1200,dirty:'',visitor:false,infected:false,lastVisit:0,deck:[],ending:0,missed:0,answers:0,tired:0,water:0,truckDay:0,groceries:{},chapters:{},visitTime:720,shifts:0,earned:0})
let playing=false,velocity=0,lockedBeforeDialog=false
let s=fresh(),timer
try{Object.assign(s,JSON.parse(localStorage.anzor3d))}catch{}
if(s.stats){s.full=s.stats[1];s.joy=s.stats[2];delete s.stats}
function toast(text){$('#toast').hidden=false;$('#toast').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,2400)}
function save(){if(!playing)return;try{localStorage.anzor3d=JSON.stringify(s)}catch{toast('Сохранение недоступно')}}
$('#profile').innerHTML=icon(Smartphone,27,'#70d6ca')+'Телефон <kbd>F</kbd>'
$('#bag').innerHTML=icon(Backpack,28,'#ffb554')
$('#menu').innerHTML=icon(Menu,28)
$('#look').innerHTML=icon(Mouse,20)+' Обзор'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.035,65),renderer=new T.WebGLRenderer({antialias:true})
const canvas=renderer.domElement
document.body.append(canvas)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=playing&&!s.ending&&s.first?prefs.fov:Math.max(56,Math.min(83,79/camera.aspect));camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(prefs.resolution/innerWidth,prefs.resolution*9/16/innerHeight));renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
const hemi=new T.HemisphereLight(0xfff6ea,0xffd5bd,1.93),sun=new T.DirectionalLight(0xfff3db,1.73)
sun.position.set(-5,9,4);scene.add(hemi,sun)
const mats=new Map(),geos=new Map(),sphere=new T.SphereGeometry(1,20,14),cube=new T.BoxGeometry()
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function mesh(p,geo,c,x,y,z){
 if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c}))
 const o=new T.Mesh(geo,mats.get(c));p.add(o);o.position.set(x,y,z);return o
}
function box(p,c,x,y,z,w,h,d,r=0){
 let geo=cube
 if(r){const k=[w,h,d,r].join();if(!geos.has(k))geos.set(k,new RoundedBoxGeometry(w,h,d,2,r));geo=geos.get(k)}
 const o=mesh(p,geo,c,x,y,z);if(!r)o.scale.set(w,h,d);return o
}
function ball(p,c,x,y,z,w,h=w,d=w){let o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o}
function paint(w,h,draw,lit=true,alpha=false){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'))
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new (lit?T.MeshStandardMaterial:T.MeshBasicMaterial)({map,transparent:alpha,depthWrite:!alpha})
}
const shade=paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#431734b0');g.addColorStop(.58,'#52253266');g.addColorStop(1,'#52253200');c.fillStyle=g;c.fillRect(0,0,128,128)},false,true)
function shadow(p,x,z,w,d,y=.015){box(p,shade,x,y,z,w,.001,d)}
const dark='#342634',white='#fff5df',wood='#c57b43',light='#f3b86e',brown='#855037',navy='#31466a',teal='#279994',gold='#ffad17'
function person(i,staff=false,style=null){
 const root=group(scene),body=group(root),head=group(body,0,1.38,0),skin=['#f0b38b','#f4bd99','#f1b895','#ebb18e','#ffbe95','#edb18a','#ffc39c'][i],hair=style?style.hair:staff?'#8a4329':['#513628','#98633b','#372928','#482e28','#c58636','#573729','#673430'][i],shirt=style?style.shirt:staff?'#26bab0':['#252533','#2c2d38','#202a42','#21222c',teal,'#303946','#fb769c'][i]
 shadow(root,0,0,1.5,.95,.036)
 box(head,skin,0,0,0,.73,.68,.65,.25)
 if(i===6)box(head,hair,0,-.08,-.2,.88,1,.53,.2)
 if(i===5){
  ball(head,skin,0,.105,-.017,.371,.329,.328)
  ball(head,hair,0,.28,-.15,.366,.163,.265)
  for(let k of [-1,1]){
   ball(head,hair,k*.341,.111,-.093,.052,.193,.18)
   ball(head,hair,k*.289,-.197,.141,.073,.15,.141).rotation.z=-k*.39
   ball(head,hair,k*.071,-.125,.318,.083,.024,.021).rotation.z=-k*.24
  }
  ball(head,hair,0,-.292,.124,.312,.126,.213)
  ball(head,white,0,-.182,.329,.105,.039,.018)
 }else if(i<=2&&!staff){
  const short=i===2
  box(head,hair,0,.16,-.134,.779,.52,.52,.16)
  box(head,hair,0,.31,-.02,.809,short?.245:.322,.74,.12)
  for(let k of [-1,1])ball(head,hair,k*.351,.135,.023,.052,.146,.172)
  if(short){
   head.scale.set(.97,1.08,1)
   for(let j=-4;j<=4;j++)ball(head,hair,j*.076,.24+.02*Math.sin(j),.291,.078,.099,.062).rotation.z=.22
  }else{
   const sign=i===1?1:-1
   for(let j=0;j<5;j++){
    const strand=ball(head,j===2?(i?'#b7804f':'#694737'):hair,sign*(.056+.022*j),.268+j*.033,.315-j*.035,.312,.071,.091)
    strand.rotation.z=sign*(-.31+j*.037)
   }
   ball(head,hair,-sign*.277,.244,.248,.111,.145,.108).rotation.z=sign*.51
   if(!i){
    ball(head,hair,0,.016,-.307,.393,.248,.126)
    ball(head,'#88523b',0,-.285,.235,.127,.046,.054)
    for(let k of [-1,1])ball(head,'#88523b',k*.06,-.125,.319,.063,.016,.012).rotation.z=-k*.17
   }
  }
 }else{
 box(head,hair,0,.19,-.055,.81,.56,.73,.22)
 box(head,hair,0,.05,-.2,.78,.54,.49,.19)
 for(let j=0;j<9;j++){
 let a=j*2*Math.PI/9
 ball(head,hair,.28*Math.sin(a),.28+.055*Math.sin(j*4),.25*Math.cos(a)-.035,.175,.18,.17)}
 for(let j=-1;j<2;j++)ball(head,hair,j*.13,.43,.01,.115,.14-Math.abs(j)*.04,.12).rotation.z=-.65
 }
 if(i===3){
  for(let j=0;j<13;j++)ball(head,j%3?hair:'#604137',.33*Math.sin(j*2.7),.28+.132*Math.cos(j*2.7),.305,.118,.123,.114)
  for(let k of [-1,1]){
   const rim=group(head,k*.165,-.062,.364)
   for(let b of [-1,1]){
    box(rim,dark,0,b*.101,0,.308,.022,.023,.01)
    box(rim,dark,b*.147,0,0,.02,.205,.023,.01)
   }
   box(rim,dark,k*.157,.04,-.168,.021,.027,.35)
   ball(head,hair,k*.28,-.229,.115,.049,.119,.113).rotation.z=-k*.54
  }
  box(head,dark,0,-.018,.364,.08,.026,.026)
  ball(head,hair,0,-.316,.099,.278,.068,.187)
 }
 const limbs=[]
 for(let k of [-1,1]){
 ball(head,skin,k*.369,-.068,0,.075,.088,.07)
  if(i!==5&&(i>2||staff))ball(head,hair,k*.345,.073,.102,.069,.154,.117)
  if(i===1&&!staff)ball(head,'#73969a',k*.151,-.061,.312,.049,.061,.019)
 ball(head,dark,k*.151,-.061,.316,.035,.057,.022)
 ball(head,white,k*.148,-.043,.335,.011)
 ball(head,'#f68a71',k*.222,-.137,.295,.052,.022,.015)
  box(head,hair,k*.148,.035,.323,i===5?.15:.105,i===5?.039:.023,.02,.009).rotation.z=k*.12
 const leg=group(body,k*.131,.52,0),arm=group(body,k*.298,.934,0)
 box(leg,navy,0,-.19,0,.222,.45,.26,.075)
 box(leg,white,0,-.424,.041,.242,.175,.38,.07)
 box(leg,dark,0,-.383,.038,.246,.135,.357,.06)
 box(leg,shirt,0,-.39,-.14,.135,.05,.01)
 arm.rotation.z=k*.14
 box(arm,shirt,0,-.154,0,.203,.439,.32,.1)
 ball(arm,skin,0,-.39,.012,.09,.102,.107)
 limbs.push(leg,arm)
 }
 const mouth=group(head,0,-.18,.322)
 mesh(mouth,new T.TorusGeometry(.065,.011,7,16,1.9),dark,0,.056,0).rotation.z=3.76
 box(body,shirt,0,.765,0,.565,.64,.41,.145)
 box(body,shirt,0,.5,0,.54,.105,.39,.045)
 if(i>=4||staff){
  ball(body,i===5?white:shirt,0,.967,-.18,.34,.16,.173)
  for(let k of [-1,1])box(body,white,k*.068,.917,.209,.017,.155,.017)
 }
 if(i===1&&!staff||i===5){
  box(body,i===5?white:'#55515a',0,.762,.202,.244,.586,.035,.015)
  for(let k of [-1,1]){
   box(body,shirt,k*.165,.753,.194,.13,.522,.08,.027)
   box(body,i===5?white:'#464550',k*.132,.956,.232,.115,.183,.042,.018).rotation.z=-k*.51
  }
  if(i===1)for(let y of [.59,.73,.87])ball(body,steelColor,0,y,.229,.017)
  else ball(body,'#181e27',0,1.023,.074,.343,.11,.265)
 }
 if(i===0){
  ball(body,shirt,0,.717,.04,.325,.31,.234)
  for(const k of [-1,1]){
   limbs[k===-1?1:3].position.x=k*.343
   box(body,'#d33e42',k*.057,.831,.265,.074,.173,.019).rotation.z=k*.42
  }
  box(body,white,0,.83,.278,.15,.031,.018)
  box(limbs[1],steelColor,0,-.31,0,.213,.058,.276,.021)
 const shape=new T.Shape();[[.04,.83],[-.115,.65],[-.018,.65],[-.046,.538],[.117,.72],[.022,.72]].forEach(([x,y],j)=>shape[j?'lineTo':'moveTo'](x,y))
 const m=mesh(body,new T.ShapeGeometry(shape),white,0,0,-.21);m.material.side=T.DoubleSide
 }
 if(i===2){for(let k of [-1,1])ball(head,navy,k*.405,0,0,.086,.16,.14);mesh(head,new T.TorusGeometry(.437,.035,8,28,Math.PI),navy,0,.04,0).scale.y=1.22}
 if(i===2){
  ball(body,shirt,0,.722,.06,.436,.364,.35)
  for(const k of [-1,1])box(body,white,k*.115,.79,.388,.152,.036,.014).rotation.z=-k*.32
  ball(body,white,0,.704,.409,.063,.058,.011)
  for(let k of [1,3])limbs[k].position.x*=1.46
  for(let k of [0,2])limbs[k].position.x*=1.24
 }
 if(i===5){
  for(let k of [1,3]){
   const arm=limbs[k];arm.scale.x=1.36;arm.position.x*=1.16
   const weight=group(arm,0,-.415,0);weight.name='weight'
   box(weight,steelColor,0,0,0,.43,.048,.048)
   for(let j of [-1,1])ball(weight,dark,j*.18,0,0,.075,.144,.144)
  }
 }
 if(i===3||i===4){
  const phone=group(limbs[3],0,-.436,.032);phone.name='mobile'
  box(phone,dark,0,0,0,.186,.035,.315,.015)
  box(phone,i===3?'#fb88c6':'#47e8ff',0,.02,0,.155,.01,.265)
  ball(phone,white,0,.031,0,.04,.01,.04)
 }
 return {root,head,limbs,body,i,mouth}
}
const steelColor='#abbacc'
const hero=person(0)
scene.background=new T.Color('#ffcd65')
camera.position.set(0,1.39,1.34);camera.lookAt(0,1.29,0);hero.root.rotation.y=-.25
renderer.setSize(160,160);camera.aspect=1;camera.fov=47;camera.updateProjectionMatrix();renderer.render(scene,camera)
const portrait=canvas.toDataURL();resize()
let seed=82
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const floor=paint(2048,2048,c=>{
 c.fillStyle='#aa613d';c.fillRect(0,0,2048,2048)
 for(let y=0;y<2048;y+=80)for(let x=-Math.floor(rand()*400);x<2048;x+=440){
 c.fillStyle=['#e6a56a','#ecb171','#f1b878','#df9c60','#edac68'][Math.floor(rand()*5)];c.fillRect(x,y,437,77)
 for(let i=0;i<24;i++){c.fillStyle=i%2?'#88351812':'#fff4c322';c.fillRect(x+rand()*305,y+rand()*75,rand()*130,2)}
 }})
const view=paint(768,512,c=>{
 let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#54befc');g.addColorStop(.65,'#d7faff');c.fillStyle=g;c.fillRect(0,0,768,512)
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 for(let j=0;j<6;j++)for(let i=0;i<6;i++)circle(j*160+i*23-70,80+j%3*65,26+rand()*27,'#fffefa')
 for(let j=0;j<12;j++){let y=228+rand()*145;c.fillStyle=j%2?'#a1cde0':'#b8dce9';c.fillRect(j*72,y,69,300)
 for(let a=0;a<3;a++)for(let b=0;b<7;b++){c.fillStyle='#7faecf';c.fillRect(j*72+a*20+8,y+b*30+12,12,17)}}
 for(let i=0;i<100;i++)circle(rand()*768,390+rand()*175,25+rand()*47,['#75c564','#58b482','#b3dc66'][i%3])
},false)
const posters=[0,1,2].map(j=>paint(360,440,c=>{
 c.fillStyle=['#214775','#ff8651','#549fab'][j];c.fillRect(0,0,360,440)
 c.fillStyle='#ffe285';c.beginPath();c.arc(225,144,82,0,7);c.fill()
 for(let n=0;n<3;n++){c.fillStyle=['#ffab63','#cc5847','#223456'][n];c.beginPath();c.moveTo(0,440);for(let i=0;i<8;i++)c.lineTo(i*56,210+60*n-rand()*115);c.lineTo(360,440);c.fill()}
 c.fillStyle=white;c.textAlign='center';c.font='900 48px Arial';c.fillText(['ALPINE','SUNSET','EXPLORE'][j],180,403)
}))
const rug=paint(768,640,c=>{
 c.fillStyle='#cc593e';c.fillRect(0,0,768,640)
 for(let d of [15,28,64,70]){c.lineWidth=d===28?7:3;c.strokeStyle='#ffce83';c.strokeRect(d,d,768-d*2,640-d*2)}
 for(let i=-5;i<=5;i++)for(let j of [46,594]){c.save();c.translate(384+i*61,j);c.rotate(Math.PI/4);c.fillStyle='#ffe2a1';c.fillRect(-8,-8,16,16);c.restore()}
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){c.save();c.translate(384+i*120,320+j*145);c.scale(1,1.25);c.rotate(Math.PI/4);c.strokeStyle='#ed895b';c.lineWidth=7;c.strokeRect(-33,-33,66,66);c.fillStyle='#ffc27a';c.fillRect(-13,-13,26,26);c.restore()}
})
let room,npcs=[],walls=[],actions=[],yaw,pitch,near
function obstacle(x,z,w,d,tall=false){walls.push({x:x+room.position.x,z,w:w/2,d:d/2,tall})}
function action(x,z,label,run){actions.push({x:x+room.position.x,z,label,run,id:building})}
function plant(x,y,z,k=1){
 const p=group(room,x,y,z);p.scale.setScalar(k)
 box(p,white,0,.17,0,.43,.36,.43,.08);box(p,brown,0,.35,0,.36,.02,.36,.01)
 for(let i=0;i<11;i++){let q=group(p);q.rotation.y=i*2.4;ball(q,['#419457','#89c447','#267a57'][i%3],.16,.54+i*.034,0,.114,.31,.062).rotation.z=.92-i*.08}
}
function books(x,y,z,n){
 for(let j=0;j<n;j++){let h=.25+rand()*.23;box(room,[navy,'#eb6344',gold,teal,white][j%5],x+j*.112,y+h/2,z,.104,h,.27,.01);box(room,white,x+j*.112,y+.08,z+.137,.1,.027,.008)}
}
function bed(x,bunk,color){
 obstacle(x,-.86,1.69,3.54);shadow(room,x,-.86,3,5)
 let h=bunk?2.75:1.04
 for(let k of [-1,1])for(let t of [-1,1])box(room,wood,x+.766*k,h/2,-.86+t*1.67,.16,h,.16,.035)
 for(let y of bunk?[.4,2]:[.4]){
 box(room,wood,x,y,-.86,1.65,.24,3.44,.04)
 box(room,light,x,y+.31,-2.53,1.56,.54,.12,.03)
 box(room,white,x,y+.21,-.86,1.54,.26,3.25,.1)
 box(room,white,x,y+.418,-2.02,1.19,.235,.65,.11)
 box(room,color,x,y+.316,-.405,1.61,.251,2.41,.116)
 box(room,color,x,y+.428,-1.47,1.63,.151,.32,.07)
 for(let z of [.33,.47])box(room,white,x,y+.444,z,1.48,.008,.055)
 }
 if(bunk){
 box(room,light,x+.76,2.64,-1.14,.12,.19,2.84,.025)
 for(let k of [.03,.68])box(room,light,x+.91,1.31,k,.1,2.62,.105,.025)
 for(let i=0;i<6;i++)box(room,light,x+.91,.28+i*.4,.355,.11,.07,.66,.02)
 }
 if(building===0&&x>0){
   action(x-.84,-.51,'Кровать Анзора • Лечь',rest)
  const plate=group(room,5.04,1.34,-1.7);plate.rotation.y=-Math.PI/2
  box(plate,caption('АНЗОР',teal),0,0,0,1.27,.36,.04)
 }
}
function desk(x){
 obstacle(x,-3.39,2.41,1.12);shadow(room,x,-3.25,3.6,2)
 box(room,light,x,.91,-3.39,2.45,.14,1.14,.04)
 for(let k of [-1,1])box(room,wood,x+1.11*k,.42,-3.42,.12,.84,1)
 box(room,dark,x,1.24,-3.62,.12,.54,.12)
 box(room,dark,x,1.56,-3.62,1.14,.73,.095,.044)
 box(room,posters[0],x,1.56,-3.566,1.05,.64,.01)
 box(room,navy,x,1,-3.13,.77,.053,.27,.02)
 for(let i=0;i<10;i++)box(room,'#abbacc',x-.32+i*.07,1.03,-3.13,.046,.01,.175)
 books(x+.72,.98,-3.57,4);plant(x-.88,.98,-3.53,.62)
 for(let k of [-1,1])for(let t of [-1,1])box(room,brown,x+.29*k,.259,-2.43+t*.27,.07,.51,.07)
 box(room,wood,x,.52,-2.43,.74,.13,.69,.05)
 box(room,wood,x,.88,-2.13,.73,.76,.101,.05)
 obstacle(x,-2.4,.74,.69)
 if(building===0)box(room,caption('РОМА',navy),x,2.18,-3.84,1.22,.32,.05)
}
const glow=new T.MeshBasicMaterial({color:'#fff8af'})
let building
const zones=[],doors=[],centers=[0,10.4,-10.4]
function bedroom(id){
 building=id
 room=zones[id]=group(scene,centers[id])
 const wall=['#ffdda0','#b9daca','#ffcfcb'][id],accent=[teal,'#d96039','#c15b94'][id]
 box(room,floor,0,-.055,.5,10.4,.11,9)
 box(room,white,0,4.52,.5,10.4,.12,9)
 partition(-5.2,-4.11,5.2,-4.11,wall)
 for(let k of [-1,1])partition(k*5.198,-4,k*5.198,5,wall)
 partition(-5.2,5,5.2,5,wall,id===1?-.36:0,id,id===2?6:3)
 box(room,view,0,2.27,-3.974,3.54,2.53,.036)
 for(let x of [-1.77,-.61,.61,1.77])box(room,white,x,2.27,-3.885,.092,2.55,.14)
 for(let y of [1.01,2.82,3.54])box(room,white,0,y,-3.88,3.66,.092,.14)
 box(room,white,0,.958,-3.79,4.05,.14,.42,.025)
 box(room,brown,0,3.8,-3.58,4.72,.073,.073)
 for(let k of [-1,1]){
 for(let i=0;i<6;i++)box(room,i%2?accent:['#45b9ad','#ff9664','#e28ab3'][id],k*(1.41+.131*i),2.245,-3.565+i%2*.06,.199,3.11,.18,.076).rotation.z=k*.036
 ball(room,light,k*2.39,3.8,-3.58,.087)
 }
 plant(-1.06,1.03,-3.69,.67);books(.82,1.03,-3.71,4)
 for(let i=0;i<17;i++)box(room,white,(i-8)*.132,.47,-3.84,.113,.72,.24,.036)
 for(let j=0;j<3;j++){
 const p=group(room,j===2?3.29:-2.77-j*.99,j===2?2.99:2.46+j*.33,-3.92)
 p.rotation.z=j===0?-.065:.038
 box(p,white,0,0,0,.92,1.14,.056)
 box(p,posters[(j+id)%3],0,0,.031,.84,1.06,.01)
 }
 box(room,light,-2.98,1.53,-3.76,1.79,.11,.48,.024)
 books(-3.71,1.59,-3.76,6);plant(-2.51,1.59,-3.76,.71)
 for(let j=0;j<2;j++)for(let i=0;i<18;i++){
 let x=-5.15+i*.286+j*5.15,y=4.25-.61*Math.sin(i*Math.PI/18)
 box(room,brown,x+.143,y,-3.29,.3,.026,.026).rotation.z=-.37*Math.cos(i*Math.PI/18)
 if(i%2===1){box(room,brown,x+.14,y-.06,-3.29,.045,.13,.04);ball(room,glow,x+.14,y-.17,-3.29,.069,.086,.069)}
 }
 box(room,rug,0,.013,.38,5.42,.022,4.11,.01)
 for(let i=0;i<45;i++)for(let k of [-1,1])box(room,'#ffdea3',(i-22)*.119,.015,.38+k*2.11,.043,.017,.14)
 bed(-4.22,id!==2,accent)
 if(id!==2)bed(4.22,false,id?navy:'#4279b9')
 desk(2.72)
 if(id===0){
  box(room,wood,-2.53,.81,2.88,1.82,.12,.87,.04)
  for(let k of [-1,1])box(room,light,-2.53+k*.78,.39,2.88,.12,.78,.76)
  box(room,navy,-2.53,.91,2.88,1.03,.065,.63,.03)
  box(room,steelColor,-2.53,1.23,3.18,1.03,.66,.062,.025)
  box(room,posters[2],-2.53,1.23,3.14,.962,.59,.015)
  box(room,caption('НИКИТА',navy),-2.53,.76,2.42,.84,.234,.04)
  obstacle(-2.53,2.88,1.82,.87)
  action(-2.53,2.4,'Ноутбук Никиты',javaTask)
   personalPC()
   setupParcel()
 }
 if(id!==0){plant(-2.37,0,-3.34,1.35);obstacle(-2.37,-3.34,.66,.66)}
 for(let k of [-1,1]){
 const p=group(room,k*5.1,2.45,-.58);p.rotation.y=-k*Math.PI/2
 box(p,white,0,0,0,1.49,1.85,.07);box(p,posters[k+1],0,0,.04,1.4,1.75,.012)
 const x=k*4.58
 box(room,wood,x,.58,1.61,1.13,1.16,1.13,.052)
 for(let j=0;j<3;j++){
 box(room,light,x-k*.563,.22+j*.36,1.61,.055,.32,1.03,.024)
 ball(room,brown,x-k*.631,.22+j*.36,1.61,.065)}
 obstacle(x,1.61,1.13,1.13);plant(x,1.17,1.61,1.12)
 }
 plant(-3,0,4.22,1.67);obstacle(-3,4.22,.85,.85)
 box(room,wood,3.24,1.61,4.31,2.6,3.22,1.34,.058)
 for(let k of [-1,1]){box(room,light,3.24+.64*k,1.62,3.62,1.24,3.06,.1,.04);box(room,brown,3.24+.14*k,1.5,3.54,.06,.36,.1)}
 obstacle(3.24,4.31,2.6,1.48,true)
 if(id!==2)walls.push({x:centers[id]-4.22,z:-.86,w:.89,d:1.75,tall:true})
 people[id].forEach((name,j)=>{
 const n=person([1,3,6][id]+j);n.name=name
 const x=[-2.27,2.29,.37][j],z=[-1.19,-.36,-2.71][j]
 n.id=id;n.root.position.set(x+centers[id],0,z)
 n.tag=document.createElement('button');n.tag.className='tag'
 n.tag.innerHTML=`<i class="dot" style="background:${['#28c8a9','#618ded','#ff9965'][j]}"></i>${name}`
 n.tag.onclick=()=>talk(name);document.body.append(n.tag);npcs.push(n)
 n.tag.insertAdjacentHTML('beforeend','<small></small>')
 n.interact={label:'Поговорить • '+name,run:()=>talk(name)}
 actions.push(n.interact)
 })
}
const dialog=$('dialog'),keys=new Set()
const signs=['1 • Анзор','2 • Руслан','Настя','Кухня','Туалет','Ванная','Коридор'].map((text,i)=>paint(512,128,c=>{
 c.fillStyle=[teal,navy,'#ad476f','#b9532c',navy,teal,'#654582'][i];c.fillRect(0,0,512,128)
 c.strokeStyle=white;c.lineWidth=5;c.strokeRect(10,10,492,108)
 c.fillStyle=white;c.font='bold 72px Arial';c.textAlign='center';c.fillText(text,256,89)
},false))
function partition(x,z,x2,z2,color,at,first,second){
 const vertical=x===x2,lo=vertical?z:x,hi=vertical?z2:x2
 function segment(a,b){
  const w=vertical ? .2 : b-a,d=vertical ? b-a : .2,u=vertical?x:(a+b)/2,v=vertical?(a+b)/2:z
  box(room,color,u,2.24,v,w,4.48,d)
  obstacle(u,v,w,d,true)
  for(let y of [.1,4.32])box(room,light,u,y,v,w+.04,.19,d+.04)
 }
 if(at===undefined)return segment(lo,hi)
 segment(lo,at-1.11);segment(at+1.11,hi)
 const u=vertical?x:at,v=vertical?at:z
 const frame=group(room,u,0,v)
 if(vertical)frame.rotation.y=-Math.PI/2
 box(frame,color,0,3.75,0,2.22,1.46,.14)
 box(frame,brown,0,3,0,2.34,.16,.28)
 const slider=group(frame)
 box(slider,wood,0,1.47,0,2.09,2.94,.096)
 for(let k of [-1,1]){
  box(frame,brown,1.09*k,1.5,0,.14,3,.27)
  box(slider,light,0,1.45,.056*k,1.8,2.55,.026)
  box(slider,wood,0,1.45,.075*k,1.64,2.4,.02)
  ball(slider,gold,.78,1.32,.089*k,.094,.094,.01)
  const label=group(frame,0,3.41,k*.115)
  if(k<0)label.rotation.y=Math.PI
  box(label,signs[k>0?first:second],0,0,0,2.16,.54,.068)
 }
 doors.push({x:u+room.position.x,z:v,vertical,slider,first,second})
}
const floorTiles=paint(1024,512,c=>{
 c.fillStyle='#beada0';c.fillRect(0,0,1024,512)
 for(let i=0;i<16;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#ffebc8':'#a7d6c9';c.fillRect(i*64,j*64,62,62)}
})
function shared(){
 room=zones[3]=group(scene);building=3
 const mint='#bfdfca'
 box(room,floorTiles,3.3,-.05,9,17,.1,8)
 box(room,white,0,4.52,9,31.2,.12,8)
 partition(-5.2,13,11.8,13,mint)
 partition(-5.2,5,-5.2,13,mint,9,3,6)
 partition(11.8,5,11.8,9,mint,7,4,3)
 partition(11.8,9,11.8,13,mint,11,5,3)
 const steel='#9fbac3'
 box(room,steel,-3.86,1.32,12.12,1.61,2.64,1.39,.12)
 for(let y of [.86,2.17]){
  box(room,white,-3.86,y,11.4,1.58,y<1?1.66:.88,.17,.075)
  box(room,navy,-3.31,y,11.27,.064,.53,.097,.03)
 }
 obstacle(-3.86,12.1,1.66,1.6,true);action(-3.86,11.2,'Холодильник',shop)
 for(let i=0;i<8;i++){
  const x=-2.2+i*1.52
  box(room,teal,x,.54,12.21,1.51,1.08,1.38,.04)
  box(room,white,x,1.12,12.21,1.52,.12,1.5,.025)
  box(room,gold,x,.89,11.5,.39,.066,.074,.03)
  box(room,light,x,2.96,12.54,1.5,1.18,.72,.043)
  box(room,brown,x,2.57,12.15,.42,.071,.06,.02)
  if(i===2){
   box(room,dark,x,1.19,12.17,1.34,.05,1.14,.02)
   for(let a of [-1,1])for(let b of [-1,1])ball(room,steel,x+.34*a,1.22,12.17+.265*b,.21,.023,.21)
   box(room,navy,x,.48,11.5,1.21,.65,.06,.03)
    action(x,11.26,'Перекусить из рюкзака',shop)
  }
  if(i===5){
   box(room,steel,x,1.19,12.1,1.28,.05,.91,.025)
   box(room,navy,x,1.218,12.1,1.12,.02,.78,.01)
   box(room,steel,x,1.48,12.63,.085,.6,.085)
   box(room,steel,x,1.77,12.42,.09,.08,.51)
   action(x,11.26,'Вымыть посуду',()=>spend('Посуда чистая',10,0,4))
  }
  if(i===0||i===7)plant(x,1.18,12.33,.81)
 }
 obstacle(3.12,12.2,12.16,1.49)
 shadow(room,3.5,8.35,6.6,4.2)
 box(room,light,3.5,.95,8.35,4.37,.17,1.69,.075)
 for(let k of [-1,1])for(let t of [-1,1]){
  const x=3.5+k*1.26,z=8.35+t*1.23
  box(room,wood,3.5+k*1.93,.44,8.35+t*.66,.14,.88,.14)
  box(room,wood,x,.27,z,.46,.54,.46,.04)
  box(room,'#eb7643',x,.57,z,.77,.15,.72,.07)
  box(room,wood,x,.93,z+.323*t,.77,.79,.088,.04)
  ball(room,white,x,1.049,8.35+t*.5,.31,.033,.31)
 }
 obstacle(3.5,8.35,4.38,3.28)
 ball(room,white,3.5,1.12,8.35,.49,.16,.35)
 for(let i=0;i<6;i++)ball(room,i%2?gold:'#e94131',3.5+Math.cos(i)*.27,1.266,8.35+Math.sin(i)*.17,.142)
 action(3.5,9.95,'Пообедать',shop)
 for(let x of [-2.7,4.8,7.7]){
  box(room,white,x,2.23,5.1,2.32,2.38,.045)
  box(room,view,x,2.23,5.14,2.15,2.21,.04)
  box(room,white,x,2.23,5.18,.08,2.3,.04)
  box(room,light,x,1.08,5.26,2.48,.13,.43)
 }
 for(let x of [1.84,5.13]){
  box(room,brown,x,3.93,8.35,.045,1.03,.045)
  ball(room,teal,x,3.41,8.35,.46,.29,.46)
  ball(room,glow,x,3.24,8.35,.39,.17,.39)
 }
 building=6
 box(room,floor,-10.4,-.05,9,10.4,.1,8)
 partition(-15.6,5,-15.6,13,'#ffdea6')
 const exit=group(room,-15.43,0,9);exit.rotation.y=Math.PI/2
 entrance(exit,'НА УЛИЦУ',teal)
 action(-15.2,9,'Выйти на улицу',()=>street(0))
 partition(-15.6,13,-5.2,13,'#ffdea6')
 box(room,rug,-10.4,.014,9,8.65,.025,2.65)
 for(let k of [-1,1]){
  plant(-10.4+k*3.93,0,6.18,1.71);obstacle(-10.4+k*3.93,6.18,1,1)
  box(room,posters[k+1],-10.4+k*2.85,2.28,5.12,1.55,1.89,.04)
 }
 box(room,wood,-10.4,.39,12.21,6,.78,1.22,.08)
 box(room,teal,-10.4,.85,12.21,6,.22,1.22,.09)
 obstacle(-10.4,12.21,6,1.22);action(-10.4,11.57,'Посидеть',()=>spend('Немного передохнул',15,0,3))
 building=4
 box(room,floorTiles,13.7,-.05,9,3.8,.1,8)
 partition(15.6,5,15.6,13,'#bde3ed')
 for(let z of [9,13])partition(11.8,z,15.6,z,'#bde3ed')
 box(room,white,15.23,1.02,7,.44,1.22,1,.1)
 ball(room,steel,15.2,1.65,7,.088,.025,.088)
 ball(room,white,14.61,.39,7,.61,.41,.51)
 ball(room,navy,14.61,.763,7,.405,.045,.302)
 obstacle(14.75,7,1.52,1.06)
 action(14,7,'По-большому  •  U — по-маленькому',toilet)
 building=5
 box(room,white,14.63,.43,11,1.53,.86,3.35,.21)
 box(room,'#65cde0',14.63,.86,11,1.27,.095,3.02,.047)
 box(room,steel,15.38,1.74,10,.08,1.92,.08)
 box(room,steel,15.04,2.7,10,.74,.08,.08)
 ball(room,steel,14.66,2.64,10,.27,.078,.27)
 obstacle(14.63,11,1.54,3.36)
 action(13.81,11,'Принять ванну',bath)
 box(room,teal,13.18,1.93,12.87,.82,1.29,.073,.03)
}
function enter(id){
 const [x,z]=[[0,1.35],[10.4,1.35],[-10.4,1.35],[0,9],[13,7],[13,11],[-10.4,9],[60,3],[120,3],[180,3]][id]
 pos.set(x,0,z);velocity=0;near=null;$('#hint').hidden=true
 yaw=id===4||id===5?-Math.PI/2:0;hero.root.rotation.y=yaw+Math.PI;pitch=-.174;s.room=id;update()
}
function zone(x,z){return z<5?(x< -5.2?2:x>5.2?1:0):x< -5.2?6:x<11.8?3:z<9?4:5}
function panel(title,desc,buttons){
 if(seated||washing||intro||nightScene||s.ending&&playing)return
 silence()
 if(dialog.open)dialog.close()
 stopFlow()
 if(document.pointerLockElement){lockedBeforeDialog=true;document.exitPointerLock()}
 dialog.className=''
 keys.clear();dx=dz=0
 dialog.innerHTML=`<h2>${title}<button aria-label="Закрыть">${icon(X)}</button></h2>${desc}`
 dialog.querySelector('button').onclick=()=>dialog.close()
 for(let [text,fn] of [...buttons,['Закрыть',()=>{}]]){
 let b=document.createElement('button');b.textContent=text;b.onclick=()=>{dialog.close();fn()};dialog.append(b)
 }
 dialog.showModal()
}
const clamp=v=>T.MathUtils.clamp(v,0,100)
const now=()=>s.day*1440+s.time
const format=()=>`${String(Math.floor(s.time/60)).padStart(2,0)}:${String(s.time%60).padStart(2,0)}`
function advance(minutes){
 const untilSleep=s.time<60?60-s.time:1500-s.time
 const passOut=minutes>=untilSleep
 minutes=Math.min(minutes,untilSleep)
 s.time+=minutes;s.day+=Math.floor(s.time/1440);s.time%=1440
 s.full=clamp(s.full-minutes*.075)
 s.pee=clamp(s.pee+minutes*.185);s.poop=clamp(s.poop+minutes*.067)
 const urge=Math.max(s.pee,s.poop)
 s.joy=clamp(s.joy-minutes*(.009+(urge>=90?.085:0)+(s.full<15?.07:0)))
 progression(passOut,minutes)
 update()
 return !passOut&&!s.ending
}
let lastTick=performance.now()
function tick(){
 if(!playing||intro||nightScene||s.report||s.ending){lastTick=performance.now();return}
 const elapsed=Math.floor((performance.now()-lastTick)/750)
 if(elapsed>0){lastTick+=elapsed*750;advance(elapsed)}
}
setInterval(tick,250)
function update(){
 const night=s.time>=1200||s.time<420
 hemi.intensity=night?.96:1.93;sun.intensity=night?.57:1.73
 view.color.set(night?'#484274':'#ffffff')
 $('#clock').innerHTML=icon(night?Moon:Sun,26,'#ffcf35')+`${weekdays[(s.day-1)%7]} • День ${s.day}<b>${format()}</b>`
 $('#location').innerHTML=icon(MapPin,18)+(s.room===7?'Улица • '+stops[s.stop]:rooms[s.room])+icon(ChevronDown,17)
 $('#cash').innerHTML=icon(Coins,26,'#ffd64f')+s.money+' ₽'
  const alerts=needs()
  $('#profile').classList.toggle('urgent',alerts.length>0)
  if(match)$('#matchNeeds').textContent=alerts.join(' • ')
 if(dialog.open&&dialog.className==='phone')refreshPhone()
 const status=[...alerts,conditions(),syncParcels()].filter(Boolean).join('\n')
 if($('#condition').textContent!==status)$('#condition').textContent=status
 save()
}
function spend(msg,cooldown,food,happiness,cost=0,key=msg){
 if(s.money<cost){toast('Не хватает денег');return false}
 if(s.ready[key]>now()){toast(`Повторить через ${s.ready[key]-now()} игровых мин.`);return false}
 if(cooldown)s.ready[key]=now()+cooldown
 s.money-=cost;s.full=clamp(s.full+food);s.joy=clamp(s.joy+happiness)
 if(food>0){s.poop=clamp(s.poop+food*.24);s.pee=clamp(s.pee+food*.12)}
 update();toast(msg);return true
}
let seated=null,flow=null,gesture=null
const atToilet=()=>s.room===4&&Math.hypot(pos.x-14,pos.z-7)<1.55
function toilet(){
 if(!atToilet()||seated||flow||gesture||pos.y>0)return
 if(s.poop<1)return toast('Пока не нужно')
 keys.clear();dx=dz=0
 seated={elapsed:0,from:pos.clone()}
}
function shop(){bag()}
function map(){
 if(s.room>=7)return panel('Город',`Вы здесь: ${stops[s.stop]}.<p>На улице подойди к зелёному кругу для пешего маршрута или к синему автобусу. Такси вызывается через телефон (F).</p>Пешком — бесплатно, 45 мин.<br>Автобус — 50 ₽, 20 мин.<br>Такси — 250 ₽, 5 мин.`,[])
 panel('План этажа',`<div class="plan">${['1<br>Анзор','2<br>Руслан','Настя','Кухня','Т','В','Коридор'].map((name,i)=>`<div class="${i===s.room?'here':''}">${name}</div>`).join('')}<i id="you"></i></div>
 <p>Вы здесь: ${rooms[s.room]}.<br>Т — туалет, В — ванная.</p>Выход на улицу — на левом конце коридора. Нажми E у двери.`,[])
}
const readings=[['joy','Счастье',Smile,'#ffba29'],['full','Сытость',Drumstick,'#fd8654'],['pee','По-маленькому',Droplet,'#45baf3'],['poop','По-большому',Toilet,'#ae805e']]
function refreshPhone(){
 $('#mobileTime').textContent=format()
 if(!$('#mobileDay'))return
 $('#mobileDay').textContent=`День ${s.day} • Учёба ${s.study}/100`
 for(const [key,,,color] of readings){
  const value=Math.round(s[key])
  const bar=$('#m'+key)
  bar.style.width=value+'%';bar.style.background=(key==='pee'||key==='poop'?value>=80:value<20)?'#f55265':color
  $('#v'+key).textContent=value+'%'
 }
}
function friends(){panel('Друзья',npcs.map(n=>`<p>${n.name} • ${s.friends[n.name]||0}/100<br><small>${n.inTransit?'В пути':rooms[n.id]} — ${n.status||'Отдыхает'}</small></p>`).join(''),[['В телефон',profile]])}
function profile(){
 device(`<div class="row"><img id="portrait" src="${portrait}"><div><strong style="font-size:23px">Анзор</strong><br><small id="mobileDay"></small></div></div>
 <div class="sheet">${readings.map(([key,title,i,color])=>`<div class="row">${icon(i,23,color)}${title}<b id="v${key}"></b></div><div class="track"><div id="m${key}"></div></div>`).join('')}</div>
 <nav class="apps"></nav>`)
 const apps=[['💬','Сообщения',contacts],['👥','Друзья',friends],['🗺️',s.room>=7?'Город':'Карта',map],['📒','Дневник',journal],['🎒','Рюкзак',bag],['⚙️','Настройки',settings]]
 apps.splice(1,0,['🎬','Клипы',openClips],['📦','Посылки',trackOrders])
 if(s.room===7){
  apps.push(['🚕','Такси • 250 ₽',()=>travel(2)],['🎓','Выбрать будущее',future])
  if(s.stop===0&&!s.left&&stage('Настя')===1)apps.push(['📷','Фото с Настей',photo])
 }
 for(const [pic,label,fn] of apps)tile($('.apps'),pic,label,fn)
}
function cam(){s.first=!s.first;pitch=s.first?-.12:-.174;resize();save();toast(s.first?'От первого лица':'От третьего лица • стой и вращай камеру мышью')}
function menu(){panel('Общага Анзора','WASD — ходить, Shift — бег, пробел — прыжок. Мышь — обзор, V — сменить вид, Esc — меню или закрыть окно. E — действие, F — телефон, F11 — полный экран.<p>ЛКМ — удар. ПКМ — личный жест. Удерживай ПКМ для повтора, двигай мышь для обзора, крути колесо для приближения.</p>Удерживай U, чтобы пописать. У унитаза нажми E, чтобы сходить по-большому.<p>Сутки длятся 18 минут. Прогресс сохраняется автоматически.</p>',[
  ['Настройки',settings],['Сохранить игру',()=>slots(true)],['Загрузить игру',()=>slots(false)],['Главное меню',startMenu],['Выйти из игры',quit]])}
function act(){if(seated||washing||flow||gesture)return;if(near)near.run();else toast(s.room===9?jobText():'Подойди ближе к предмету или персонажу')}
for(const [id,fn] of Object.entries({act,cam,map,location:map,bag,menu,profile,hint:act}))$('#'+id).onclick=fn
let dx=0,dz=0
onkeydown=e=>{
 if(e.code==='Escape'&&e.repeat){e.preventDefault();return}
 if(e.target?.matches?.('input,textarea'))return
 if(reclining){if(e.code==='Escape'){e.preventDefault();standUp()}return}
 if(e.code==='F1'){e.preventDefault();if(!e.repeat){prefs.hints=!prefs.hints;applyPrefs()}return}
 if(nightScene||s.report&&playing)return
 if(intro){if(!e.repeat&&['Space','Escape','Enter'].includes(e.code))finishIntro();return}
 if(gesture?.pat){if(e.code==='Escape')clearGesture();return}
 if(!playing||seated||washing||s.ending)return
 if(pcGame&&dialog.open&&pcGame.canvas.isConnected){
  if(e.code==='Escape'){e.preventDefault();dialog.close();keys.clear();pcGame=null}
  else{e.preventDefault();keys.add(e.code)}
  return
 }
 if(match){if(e.code==='Escape'){e.preventDefault();stopMatch()}else keys.add(e.code);return}
 if(e.code==='KeyJ'&&!dialog.open&&!e.repeat){journal();return}
 if(e.code==='KeyF'&&!e.repeat){if(dialog.open)dialog.close();else profile();return}
 if(dialog.open)return
 if(e.code==='KeyU'){if(!e.repeat)startFlow();return}
 if(flow)return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat&&pos.y===0){velocity=5.8;sound(220,.15,'triangle',520)}}
 if(e.code==='Escape'){e.preventDefault();menu();return}
 keys.add(e.code);if(!e.repeat)({KeyE:act,KeyV:cam,KeyM:map,KeyI:bag})[e.code]?.()
}
onkeyup=e=>{keys.delete(e.code);if(e.code==='KeyU')stopFlow()}
onblur=()=>{keys.clear();dx=dz=0;stopFlow();if(gesture?.pat)clearGesture()}
function lock(){if(playing&&!intro&&!nightScene&&!dialog.open&&!document.pointerLockElement)canvas.requestPointerLock()?.catch(()=>{})}
// Chromium can consume Escape itself while the canvas owns the pointer.
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement||dialog.open||lockedBeforeDialog||!document.hasFocus())return
 if(!playing||intro||nightScene||s.report||s.ending||seated||washing||reclining||gesture?.pat||flow)return
 lockedBeforeDialog=true
 menu()
})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!document.pointerLockElement){lock();return}
 if(e.button===0||e.button===2)handAction(e.button===2,true)
}
document.onpointerlockerror=()=>{if(playing&&!dialog.open)toast('Нажми один раз по игре для обзора мышью')}
document.onmousemove=e=>{
 if(document.pointerLockElement!==canvas||dialog.open||seated)return
 if(gesture?.orbit)return rotateOrbit(gesture.orbit,e.movementX,e.movementY)
 yaw-=e.movementX*.003;pitch-=e.movementY*.0027
}
dialog.addEventListener('close',()=>{if(!dialog.open&&lockedBeforeDialog){lockedBeforeDialog=false;lock()}})
dialog.oncancel=e=>{if((s.ending||s.report)&&playing)e.preventDefault();else if(!playing){e.preventDefault();dialog.close();startMenu()}else if(match){e.preventDefault();stopMatch()}}
const stick=$('#stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId)){const b=stick.getBoundingClientRect();dx=(e.clientX-b.left-47)/38;dz=(e.clientY-b.top-47)/38}}
stick.onlostpointercapture=()=>dx=dz=0
const clock=new T.Clock(),pos=hero.root.position,vec=new T.Vector3()
const hit=(x,z,cam=false)=>walls.some(o=>(!cam||o.tall)&&Math.abs(x-o.x)<o.w+(cam ? .14 : .29)&&Math.abs(z-o.z)<o.d+(cam ? .14 : .29))
const drops=group(scene),pools=[],sleeve=group(scene)
drops.visible=sleeve.visible=false
const yellow=new T.MeshBasicMaterial({color:'#ffd83f'})
for(let i=0;i<24;i++)ball(drops,yellow,0,0,0,.026)
const cuff=box(sleeve,'#252533',0,0,0,.18,1,.19,.075)
const fist=ball(sleeve,'#f0b38b',0,0,0,.119,.122,.127)
const finger=ball(sleeve,'#f0b38b',0,0,0,.034,.034,.133)
const gestures=['','Ткнуть в живот','Погладить пузико','Обняться','Пожать руку','Погладить по лысине','Поцеловать']
const replies=['','Ай! Сбил меня со счёта!','Пузико на удачу?','Брат, рад тебя видеть!','Здорово, дружище!','Аж мурашки пошли!','И я тебя люблю! ♥']
const heart=group(scene)
heart.visible=false
for(const side of [-1,1])ball(heart,'#ff3475',side*.066,0,0,.088,.149,.061).rotation.z=-side*.64
const down=new T.Vector3(0,-1,0)
function lineClear(a,b){
 const length=Math.hypot(a.x-b.x,a.z-b.z)
 for(let d=.12;d<length-.08;d+=.12){
  const u=d/length
  if(hit(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,true))return false
 }
 return true
}
function targetNPC(pat){
 let best=null,range=1.55
 for(const n of npcs){
  if(n.sleep||n.inTransit||n.id!==s.room||(pat&&n.i===6&&s.left))continue
  const p=n.body.getWorldPosition(new T.Vector3())
  const x=p.x-pos.x,z=p.z-pos.z,d=Math.hypot(x,z)
  if(d>range||!lineClear(pos,p))continue
  if(!pat&&d>.35&&(-Math.sin(yaw)*x-Math.cos(yaw)*z)<d*.48)continue
  best=n;range=d
 }
 return best
}
function reaction(n,line,kind,delta){
 const old=s.friends[n.name]||0
 s.friends[n.name]=clamp(old+delta)
 n.reaction={line,kind,life:2.65}
 if(!dialog.open&&(kind!=='angry'||!speech))say(n.name,voiceBank[n.name+':'+line]?line:friendLines[2])
 toast(n.name+': «'+line+'»')
 save()
}
function handAction(pat,held=false){
 if(!playing||dialog.open||gesture||seated||washing||flow||s.carrying||intro||nightScene)return
 const target=!pat&&visitorInReach()?visitor:targetNPC(pat)
 if(pat&&!target)return toast('Подойди ближе к другу')
 if(pat&&(sleeping()||pos.y>0))return
 gesture={target,pat,elapsed:0,duration:pat?[0,.82,1.36,1.72,1.28,1.45,1.64][target.i]:.46}
 if(pat){
  const n=target
  gesture.held=held
  gesture.props=[n.book,n.cup,...n.weights,n.root.getObjectByName('mobile')].filter(Boolean).map(o=>[o,o.visible])
  for(const [o] of gesture.props)o.visible=false
  gesture.angles=[n.root,n.head,...n.limbs,hero.head,hero.limbs[1],hero.limbs[3]].map(o=>[o,o.rotation.clone()])
  gesture.start=n.body.getWorldPosition(new T.Vector3())
  gesture.offset=n.body.position.clone()
  startOrbit(gesture)
  document.body.classList.add('interacting')
 }
 sound(pat?520:160,.17,'triangle',pat?780:42)
}
function clearGesture(){
 if(gesture?.pat){
  document.body.classList.remove('interacting')
  for(const [o,v] of gesture.props)o.visible=v
  for(const [o,r] of gesture.angles)o.rotation.copy(r)
  gesture.target.body.position.copy(gesture.offset)
  hero.body.position.set(0,0,0)
 }
 gesture=null;heart.visible=sleeve.visible=false;hero.limbs[3].visible=true
}
function friendlyPose(g,u){
 const n=g.target,i=n.i,close=i===3||i===6
 const v=g.start.clone().sub(pos);v.y=0
 const d=v.length(),a=d>.01?Math.atan2(v.x,v.z):yaw+Math.PI
 v.set(Math.sin(a),0,Math.cos(a))
 const k=T.MathUtils.smoothstep(u,0,.31)*(1-T.MathUtils.smoothstep(u,.7,1))
 hero.root.rotation.y=a
 if(i!==2){
  n.root.rotation.y=a+Math.PI
  n.head.rotation.set(0,0,0)
  n.limbs[1].rotation.x=n.limbs[3].rotation.x=0
 }
 if(!g.contact&&u>.23){
  g.contact=true
  reaction(n,replies[i],'pat',1)
  if(i===6)bond(n.name,0)
  sound(i===4?280:610,.25,'sine',i===1?260:850)
 }
 aimOrbit(g.orbit)
 if(close){
  const shift=(d-(i===3?.49:.71))*.5*k
  hero.body.position.set((i===3?.16:0)*k,0,shift)
  n.body.position.set((i===3?.16:0)*k,0,shift)
  hero.head.rotation.z=-.19*k;n.head.rotation.z=-.19*k
  for(const o of [1,3]){
   hero.limbs[o].rotation.x=-(i===3?1.68:1.05)*k
   n.limbs[o].rotation.x=-(i===3?1.34:1.05)*k
  }
  if(i===6){
   heart.visible=true;heart.position.copy(g.orbit.focus);heart.position.y=1.92+.32*u
   heart.quaternion.copy(gestureCamera.quaternion);heart.scale.setScalar(k)
  }
 }else if(i===4){
  n.limbs[3].rotation.x=-(1.26+.2*Math.sin(u*19))*k
  n.limbs[3].rotation.z=-.58*k
 }
 return close
}
function animateHand(dt){
 hero.limbs[3].visible=true;sleeve.visible=finger.visible=false
 if(!gesture)return
 const g=gesture,n=g.target
 if(g.pat&&(sleeping()||n.sleep||n.id!==s.room||n.i===6&&s.left||dialog.open)){clearGesture();return}
 g.elapsed+=dt*(g.releasing?6:1)
 if(g.elapsed>=g.duration){
  if(!g.held||!g.pat){clearGesture();return}
  g.elapsed%=g.duration;g.repeated=true
 }
 const u=g.elapsed/g.duration
 if(g.pat&&friendlyPose(g,u))return
 hero.limbs[3].visible=false;sleeve.visible=true
 const extend=g.pat?(n.i===1?Math.sin(Math.PI*u)**3:Math.min(1,u*4,(1-u)*4)):Math.sin(Math.PI*Math.min(1,u*1.45))
 const start=hero.limbs[3].getWorldPosition(new T.Vector3())
 const end=hero.body.localToWorld(new T.Vector3(.26,1.04,1.2))
 if(n){
  n.body.getWorldPosition(end)
  const toward=pos.clone().sub(end);toward.y=0;toward.normalize()
  end.addScaledVector(toward,n.i===2?.37:.25)
  end.y+=g.pat?.79:1.04
  if(g.pat&&n.i===5){
   n.head.getWorldPosition(end);end.y+=.46
   end.x+=toward.z*.147*Math.sin(u*19);end.z-=toward.x*.147*Math.sin(u*19)
  }else if(g.pat&&n.i===4){
   n.limbs[3].localToWorld(end.set(0,-.415,0))
  }else if(g.pat&&n.i===1){
   end.addScaledVector(toward,.159);finger.visible=true
  }else if(g.pat){
   end.y+=.078*Math.sin(u*19)
   end.x+=toward.z*.085*Math.cos(u*19);end.z-=toward.x*.085*Math.cos(u*19)
  }
  if(!g.pat&&!g.contact&&u>.24&&pos.distanceTo(end)<2.05&&n.id===s.room){
   g.contact=true
   if(n===visitor)repel()
   else reaction(n,'Эй! Ты чего дерёшься?!','hit',-8)
  }
 }
 if(!hero.root.visible){
  start.copy(camera.localToWorld(new T.Vector3(.29,-.29,-.24)))
  if(!n)end.copy(camera.localToWorld(new T.Vector3(.065,-.09,-1.12)))
 }
 const tip=start.clone().add(new T.Vector3(0,-.35,0)).lerp(end,extend)
 const dir=tip.clone().sub(start)
 cuff.position.copy(start).lerp(tip,.5);cuff.scale.y=dir.length()
 cuff.quaternion.setFromUnitVectors(down,dir.normalize())
 fist.position.copy(tip);fist.scale.y=g.pat&&n.i===5?.06:.12
 if(finger.visible){
  finger.position.copy(tip).addScaledVector(dir,.146)
  finger.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir)
 }
}
function startFlow(){
 if(flow||seated||gesture||s.carrying||pos.y>0||dialog.open)return
 if(s.pee<1)return toast('Пока не нужно')
 flow={bowl:atToilet(),warned:new Set(),elapsed:0,initial:s.pee}
 if(flow.bowl)yaw=Math.atan2(pos.x-14.61,pos.z-7)
}
function stopFlow(){
 if(!flow)return
 if(s.pee===0&&flow.initial>=60)s.joy=clamp(s.joy+5)
 drops.visible=false;flow=null;update()
}
function addPool(x,z){
 let pool=pools.find(p=>p.room===s.room&&p.stop===s.stop&&Math.hypot(p.obj.position.x-x,p.obj.position.z-z)<.44)
 if(!pool){
  const obj=group(scene,x,.042,z)
  ball(obj,yellow,0,0,0,.42,.009,.31)
  ball(obj,yellow,.24,0,.12,.26,.008,.23)
  ball(obj,white,-.14,.01,-.11,.087,.006,.02)
  pool={obj,room:s.room,stop:s.stop,size:.24}
  pools.push(pool)
  if(pools.length>32)scene.remove(pools.shift().obj)
 }
 pool.life=38
 return pool
}
function updateFlow(dt){
 for(let j=pools.length-1;j>=0;j--){
  const p=pools[j]
  p.life-=dt
  if(p.life<=0){scene.remove(p.obj);pools.splice(j,1);continue}
  p.obj.visible=p.room===s.room&&p.stop===s.stop
  p.obj.scale.setScalar(p.size*Math.min(1,p.life/4))
 }
 if(!flow)return
 flow.elapsed+=dt
 const a=-Math.sin(yaw),b=-Math.cos(yaw)
 let length=1.62+pitch*.8
 for(let r=.25;r<length;r+=.08){
  if(hit(pos.x+r*a,pos.z+r*b)){length=r;break}
 }
 const endX=flow.bowl?14.61:pos.x+length*a,endZ=flow.bowl?7:pos.z+length*b
 drops.visible=true
 drops.children.forEach((drop,i)=>{
  const f=(i/24+flow.elapsed*2.7)%1
  drop.position.set(T.MathUtils.lerp(pos.x+.21*a,endX,f),.66+f*(1-f)*.58+f*f*(flow.bowl?.15:-.61),T.MathUtils.lerp(pos.z+.21*b,endZ,f))
 })
 if(!flow.bowl){
  const pool=addPool(endX,endZ)
  pool.size=Math.min(1.45,pool.size+dt*.56)
  for(const n of npcs){
   if(n.i===6||n.id!==s.room||flow.warned.has(n))continue
   const p=n.body.getWorldPosition(new T.Vector3())
   if(p.distanceTo(pos)>6||!lineClear(p,pos))continue
   flow.warned.add(n)
   reaction(n,['','Анзор, ты пол мыть будешь?!','Ты чего?! Тут же мой комп!','Блин, иди в туалет!','Ты совсем?! Убери за собой!','Эй! Тут люди ходят!'][n.i],'angry',-5)
  }
 }
 s.pee=clamp(s.pee-18*dt)
 if(!s.pee)stopFlow()
}
function sit(dt){
 if(!seated)return
 const t=seated.elapsed+=dt
 const blend=T.MathUtils.smoothstep(t,0,.62)*(1-T.MathUtils.smoothstep(t,2.7,3.35))
 pos.copy(seated.from).lerp(new T.Vector3(14.55,.29,7),blend)
 hero.root.rotation.y=-Math.PI/2
 hero.limbs[0].rotation.x=hero.limbs[2].rotation.x=-1.42*blend
 hero.limbs[1].rotation.x=hero.limbs[3].rotation.x=-.69*blend
 hero.head.rotation.x=blend*(.25+.06*Math.sin(t*7))
 hero.body.position.y=.016*blend*Math.sin(6*t)
 hero.root.visible=true;camera.position.set(12.52,1.64,8.52);camera.lookAt(14.3,1.05,7)
 if(t>=3.35){
  if(s.poop>=60)s.joy=clamp(s.joy+5)
  s.poop=0;seated=null;hero.head.rotation.x=0;update();toast('Стало легче!')
 }
}
// Navigation grid in world coordinates, with clearance for the character.
const width=161,count=width*91,free=new Uint8Array(count)
const point=i=>[i%width/5-16,Math.floor(i/width)/5-4.6]
const cell=(x,z)=>Math.round((z+4.6)*5)*width+Math.round((x+16)*5)
function navigation(){
 for(let i=0;i<count;i++){
  const [x,z]=point(i)
  free[i]=x>-15.6&&x<15.6&&z>-4&&z<13&&!walls.some(o=>Math.abs(x-o.x)<o.w+.34&&Math.abs(z-o.z)<o.d+.34)
 }
}
function pathTo(p,x,z){
 const start=cell(p.x,p.z),end=cell(x,z)
 const queue=[start],prev=new Int32Array(count).fill(-1)
 prev[start]=start
 for(let j=0;j<queue.length&&prev[end]===-1;j++){
  const i=queue[j]
  for(let k of [1,-1,width,-width]){
   const next=i+k
   if(free[next]&&prev[next]===-1){prev[next]=i;queue.push(next)}
  }
 }
 if(prev[end]===-1)return []
 let route=[]
 for(let k=end;k!==start;k=prev[k])route.push(point(k))
 const clear=([a,b],[c,d])=>{
  const steps=Math.ceil(Math.hypot(c-a,d-b)*10)
  for(let j=1;j<=steps;j++){
   const x=a+(c-a)*j/steps,z=b+(d-b)*j/steps
   if(walls.some(o=>Math.abs(x-o.x)<o.w+.33&&Math.abs(z-o.z)<o.d+.33))return false
  }
  return true
 }
 const path=[]
 let from=[p.x,p.z]
 while(route.length){
  let k=route.findIndex(q=>clear(from,q))
  if(k<0)k=route.length-1
  from=route[k];path.push(from);route.length=k
 }
 return path
}
// Each stop: x, z, activity, facing angle, duration in game minutes.
const schedules=[
 [[-2.6,2,'За ноутбуком',0,42],[-1.4,8,'Пьёт чай',1.8,24],[1.6,2.4,'Слушает музыку',-1,29],[-1,-2.8,'Смотрит в окно',3.14,22]],
 [[2.8,-1.6,'Играет на ПК',Math.PI,85],[1.8,10.6,'Перекусывает',Math.PI,24],[2.8,-1.6,'Играет на ПК',Math.PI,67],[-1.2,1.8,'Отдыхает',1.6,20]],
 [[8.2,-1.2,'Звонит Лере',.6,36],[7.6,9,'Говорит с Катей',-1.6,25],[-7.4,8.4,'Звонит Маше',1.2,32],[12,2.8,'Звонит Лере',-1.9,27]],
 [[12.6,-.4,'Смотрит TikTok',-.8,42],[8.6,2.6,'Листает TikTok',1.6,28],[6.8,10.8,'Смотрит TikTok',-1.3,36],[11.4,-2.6,'Листает TikTok',0,30]],
 [[10.8,-1.6,'Качается',0,38],[10.4,2.8,'Качается',Math.PI,28],[8.8,8.6,'Отдыхает',-1.5,31],[8.2,.6,'Качается',.9,38]],
 [[-12.6,-1.2,'Читает',.8,26],[-10.4,-2.8,'Смотрит в окно',Math.PI,24],[-9.2,1.2,'Слушает музыку',-1.2,34],[-8.6,1.8,'Отдыхает',-1.7,30]]
]
function equip(n){
 n.weights=n.i===5?[1,3].map(k=>n.limbs[k].getObjectByName('weight')):[]
 n.book=group(n.body,0,.96,.46)
 for(let k of [-1,1])box(n.book,teal,k*.116,0,0,.238,.32,.045).rotation.y=k*.45
 n.cup=group(n.limbs[3],0,-.44,.08)
 box(n.cup,white,0,0,0,.16,.17,.16,.04)
 n.book.visible=n.cup.visible=false
}
const classSeats={Никита:[-2,-1.6],Даня:[2,-1.6],Вова:[2,1]}
const atLecture=name=>!!classSeats[name]&&s.time>=720&&s.time<840
const leaveForClass=[-14.8,9,'В пути в универ',-Math.PI/2]
function lesson(n,t){
 const seat=classSeats[n.name]
 if(!seat)return false
 const inClass=atLecture(n.name)
 if(inClass!==!!n.inClass){
  if(gesture?.target===n)clearGesture()
  n.inClass=inClass;n.inTransit=false;n.stop=null;n.path=[];n.reaction=null
  n.status=null;n.tag.classList.remove('angry')
  n.body.position.set(0,0,0);n.body.rotation.z=0;n.root.rotation.set(0,0,0)
  n.sleep=false;n.root.children[1].visible=true
  n.book.visible=n.cup.visible=false
  const phone=n.root.getObjectByName('mobile')
  if(phone)phone.visible=!inClass
  if(inClass){
   n.id=8;n.status='На паре до 14:00'
   n.root.position.set(places[8].position.x+seat[0],0,seat[1]+.82)
   Object.assign(n.interact,{id:8,x:n.root.position.x,z:n.root.position.z})
  }else{
   n.id=6;n.root.position.set(-14.65+(n.i-1)*.52,0,9)
   Object.assign(n.interact,{id:6,x:n.root.position.x,z:9})
  }
 }
 if(!inClass)return false
 if(gesture?.pat&&gesture.target===n)return false
 if(n.reaction){
  n.reaction.life-=Math.max(0,t-(n.lessonTick??t))
  if(n.reaction.life<=0)n.reaction=null
 }
 n.lessonTick=t
 n.tag.querySelector('small').textContent=n.reaction?.line||n.status
 n.root.rotation.y=Math.PI
 n.body.position.set(0,.15,0)
 n.limbs[0].rotation.x=n.limbs[2].rotation.x=-1.38
 n.limbs[1].rotation.x=-1.42
 n.limbs[3].rotation.x=-1.49+.08*Math.sin(t*7+n.i)
 n.head.rotation.set(.16+.18*Math.sin(t*.92+n.i),.09*Math.sin(t*1.12),0)
 return true
}
function prepareNPC(n){
 if(classSeats[n.name]&&s.time>=690&&s.time<720){
  if(n.stop!==leaveForClass){
   n.stop=leaveForClass;n.path=pathTo(n.root.position,...leaveForClass.slice(0,2))
  }
  return
 }
 const special=dormStop(n)
 if(special){
  if(n.stop!==special){n.stop=special;n.path=pathTo(n.root.position,special[0],special[1])}
  return
 }
 const list=schedules[n.i-1]
 const cycle=list.reduce((sum,q)=>sum+q[4],0)
 // Start the morning with everyone doing their favourite thing.
 let minute=((s.time-540)%cycle+cycle)%cycle
 for(const stop of list){
  if(minute<stop[4]){
   if(n.stop!==stop){
    n.stop=stop
    n.path=pathTo(n.root.position,stop[0],stop[1])
   }
   break
  }
  minute-=stop[4]
 }
}
function moveNPC(n,dt,t){
 if(lesson(n,t))return
 if(gesture?.pat&&gesture.target===n){
  n.tag.querySelector('small').textContent=gesture.contact?replies[n.i]:gestures[n.i]
  return
 }
 if(sleepNPC(n,t))return
 n.body.rotation.z=0
 if(n.reaction){
  const r=n.reaction
  r.life-=dt
  if(r.life>0){
   n.tag.querySelector('small').textContent=r.line
   n.tag.classList.toggle('angry',r.kind!=='pat')
   const age=2.65-r.life
   n.head.rotation.y=.22*Math.sin(age*7)
   if(r.kind==='hit')n.body.rotation.z=Math.sin(Math.min(1,age*2.7)*Math.PI)*.34
   else if(r.kind==='pat'){
    n.body.rotation.z=.062*Math.sin(age*13)
    if(n.status!=='Играет на ПК')n.root.rotation.y=Math.atan2(pos.x-n.root.position.x,pos.z-n.root.position.z)
   }
   else n.limbs[1].rotation.x=-1.85+.48*Math.sin(age*10)
   return
  }
  n.reaction=null;n.tag.classList.remove('angry');n.tag.querySelector('small').textContent=n.status
 }
 prepareNPC(n)
 const p=n.root.position,goal=n.path[0],moving=!!goal
 const going=n.stop===leaveForClass
 n.inTransit=going&&!moving
 if(n.inTransit){
  n.id=7;n.interact.id=-1;n.status='Едет в универ';return
 }
 const activity=going?'Идёт в универ':moving?'Идёт':n.stop[2]
  if(n.status!==activity){
   if(n.i===3||n.i===4)n.root.getObjectByName('mobile').visible=!n.stop.dorm
  n.status=activity;n.tag.querySelector('small').textContent=activity
  for(const weight of n.weights)weight.visible=activity==='Качается'
 }
 if(goal){
  const x=goal[0]-p.x,z=goal[1]-p.z,len=Math.hypot(x,z)
  const portion=Math.min(1,dt*1.72/(len||1))
  p.x+=x*portion;p.z+=z*portion
  if(portion===1)n.path.shift()
  n.root.rotation.y=Math.atan2(x,z)
 }else n.root.rotation.y=n.stop[3]
 n.id=zone(p.x,p.z)
 Object.assign(n.interact,{x:p.x,z:p.z,id:n.id})
 const [legL,left,legR,right]=n.limbs
 const swing=Math.sin(t*8+n.i)
 n.body.position.set(0,moving?.04*Math.abs(swing):.012*Math.sin(t*2+n.i),0)
 n.head.rotation.set(0,0,.036*Math.sin(t*1.6+n.i))
 n.limbs.forEach((limb,j)=>limb.rotation.x=moving?swing*[.55,-.42,-.55,.42][j]:0)
 n.book.visible=activity==='Читает';n.cup.visible=activity==='Пьёт чай'||activity==='Перекусывает'
 if(!moving){
  if(activity==='За ноутбуком'){left.rotation.x=-1.52+.08*swing;right.rotation.x=-1.52-.08*swing;n.head.rotation.x=.18}
  if(n.book.visible){left.rotation.x=right.rotation.x=-1.52;n.head.rotation.x=.21}
  if(n.cup.visible)right.rotation.x=-1.65-.36*Math.sin(t*2)
  if(n.i===2&&activity==='Играет на ПК'){
   n.body.position.set(0,.14,.87)
   legL.rotation.x=legR.rotation.x=-1.26
   left.rotation.x=-1.39+.08*swing;right.rotation.x=-1.41-.08*swing
   n.head.rotation.y=.12*Math.sin(t*2)
  }
  if(n.i===3){right.rotation.x=-2.83;left.rotation.x=-.8-.5*Math.sin(t*4);n.head.rotation.z=-.16}
  if(n.i===4){right.rotation.x=-1.79+.045*Math.sin(t*4);n.head.rotation.x=.29;left.rotation.x=-1.44+.17*Math.sin(t*3)}
  if(activity==='Качается'){left.rotation.x=-1.29+1.23*Math.sin(t*3);right.rotation.x=-1.29-1.23*Math.sin(t*3)}
  if(activity==='Готовит')left.rotation.x=right.rotation.x=-1.38+.17*Math.sin(t*4)
  if(n.stop.dorm)poseDorm(n,t)
 }
}
const stops=['Общежитие','Универ','Склад'],destinations=[6,8,9]
const modes=[['Пешком',0,45],['Автобус',50,20],['Такси',250,5]]
const places=[],markers=[],facades=[]
function caption(text,color){
 return paint(768,192,c=>{
  c.fillStyle=color;c.fillRect(0,0,768,192)
  c.strokeStyle=white;c.lineWidth=7;c.strokeRect(12,12,744,168)
  c.fillStyle=white;c.font='900 96px Arial';c.textAlign='center';c.fillText(text,384,129,695)
 },false)
}
function entrance(p,text,color){
 box(p,brown,0,1.52,0,2.44,3.04,.16,.035)
 box(p,color,0,1.45,.09,2.16,2.9,.12,.02)
 box(p,'#9bdeed',0,1.92,.17,1.81,1.31,.04)
 ball(p,gold,.82,1.19,.22,.102)
 box(p,caption(text,color),0,3.52,.12,2.99,.73,.11)
}
function street(stop){
 s.stop=stop;enter(7)
}
function travel(mode){
 if(s.room!==7)return
 const [name,cost,minutes]=modes[mode]
 panel(name,`Откуда: ${stops[s.stop]}<p>${cost?cost+' ₽':'Бесплатно'} • ${minutes} игровых минут</p>`,stops.flatMap((label,i)=>i===s.stop?[]:[[label,()=>{
  if(s.money<cost)return toast('Не хватает денег. Пешком — бесплатно')
  s.money-=cost
  if(mode===0)s.full=clamp(s.full-5)
  if(!advance(minutes))return
  street(i);pos.z=-1.85;yaw=Math.PI
  toast(`${label} • ${name} • ${minutes} мин.`)
 }]]))
}
function marker(x,z,color){
 const g=group(room,x,0,z)
 const m=new T.MeshBasicMaterial({color})
 mesh(g,new T.TorusGeometry(1,.08,10,40),m,0,.1,0).rotation.x=Math.PI/2
 const arrow=mesh(g,new T.ConeGeometry(.34,.55,5),m,0,2.55,0);arrow.rotation.x=Math.PI
 markers.push(arrow);return g
}
function outdoors(){
 building=7;room=places[7]=group(scene,60)
 kiosk()
 box(room,'#82c866',0,-.17,0,90,.25,82)
 box(room,'#596378',0,-.06,-9,80,.11,9)
 for(let x=-35;x<36;x+=4)box(room,white,x,0,-9,2.22,.013,.124)
 box(room,'#e6c6a3',0,-.05,1,31,.1,11)
 for(let x=-15;x<=15;x+=2)box(room,'#cca98e',x,.002,1,.024,.004,11)
 for(let z=-4;z<7;z+=2)box(room,'#cca98e',0,.002,z,31,.004,.024)
 for(let k of [-1,1])obstacle(15.5*k,1,.16,12)
 obstacle(0,-4.6,32,.16);obstacle(0,6.43,32,.16,true)
 const facade=group(room,0,0,6.34);facade.rotation.y=Math.PI
 box(facade,'#f3bc75',0,5,-2.61,23,10,5.2)
 for(let j=0;j<3;j++)for(let x=-9;x<=9;x+=3){
  if(x===0&&j===0)continue
  box(facade,white,x,2.4+j*3,0,1.79,1.91,.12)
  box(facade,'#679bb5',x,2.4+j*3,.07,1.55,1.72,.05)
  box(facade,white,x,2.4+j*3,.11,.08,1.79,.05)
 }
 stops.forEach((v,i)=>{const entry=group(facade);entrance(entry,v.toUpperCase(),[teal,navy,'#c15231'][i]);facades.push(entry)})
 action(0,5.85,'Войти в здание',()=>{
  enter(destinations[s.stop])
  if(s.stop===0){pos.x=-13.6;yaw=-Math.PI/2}
 })
 for(let i=-4;i<=4;i++){
  const x=i*7.7,h=6+rand()*11
  box(room,['#e7ae94','#ffdb93','#95c7ce','#d7bbb3'][(i+4)%4],x,h/2,-24,7.43,h,6)
  box(room,navy,x,h,-24,7.7,.35,6.2)
  for(let y=1.6;y<h-1;y+=2.3)for(let k=-1;k<=1;k++)box(room,'#5487a5',x+2.18*k,y,-20.95,1.28,1.48,.13)
  for(let j=0;j<3;j++)ball(room,white,x+j*1.6,12+Math.sin(i)*3,-32,2.3,1.24,2.1)
 }
 for(let x of [-21,-13,-6,3,11,19]){
  for(let z of [-16,2]){
   if(z===2&&Math.abs(x)<10)continue
   box(room,brown,x,1.63,z,.47,3.3,.46)
   shadow(room,x,z,4.7,3)
   for(let j=-1;j<=1;j++)ball(room,j?'#52af65':'#87c944',x+j*.89,3.99-Math.abs(j)*.81,z,1.66,1.83,1.65)
   if(z===2)obstacle(x,z,.63,.63,true)
  }
 }
 const bus=group(room,-4.6,0,-6.18)
 bus.name='morningBus'
 shadow(bus,0,0,12,4)
 box(bus,'#197dce',0,1.94,0,9.5,2.97,2.57,.26)
 box(bus,white,0,3.43,0,9.39,.23,2.55,.09)
 box(bus,white,0,1.49,0,9.51,.21,2.59)
 for(let j=-3;j<=3;j++)box(bus,'#24435d',1.281*j,2.49,1.29,1.15,1.31,.062,.047)
 for(let k of [-1,1]){
  ball(bus,dark,k*3,.68,1.23,.692,.692,.21)
  ball(bus,steelColor,k*3,.68,1.43,.34,.34,.05)
  box(bus,'#294258',4.71*k,2.48,0,.11,1.41,2.32,.04)
  box(bus,glow,4.73*k,1.02,.92,.16,.34,.4)
 }
 box(bus,navy,1.46,1.81,1.37,1.32,2.68,.13)
 for(let k of [-1,1])box(bus,'#83bfd3',1.46+k*.31,2,1.46,.51,1.94,.04)
 box(bus,caption('АВТОБУС • 50 ₽',navy),-1.6,2.46,1.4,3.5,.87,.09)
 marker(-3.2,-3.48,'#45baff')
 action(-3.2,-3.48,'Автобус • 50 ₽',()=>travel(1))
 marker(6.6,-2.8,'#39f78c')
 box(room,teal,6.6,1.93,-4.09,.12,3.86,.12)
 box(room,caption('ПЕШКОМ',teal),6.6,3.41,-4,3.08,.77,.15)
 action(6.6,-2.8,'Идти пешком • бесплатно',()=>travel(0))
}
let cargo,sourceRing,targetRing
function carton(parent,x,y,z){
 const c=group(parent,x,y,z)
 box(c,'#d59653',0,0,0,.88,.72,.72,.026)
 box(c,'#ffdb98',0,0,0,.13,.728,.729)
 box(c,white,.21,.08,.366,.21,.14,.012)
 return c
}
function interior(id){
 building=id;room=places[id]=group(scene,id===8?120:180)
 staff(id)
 const wall=id===8?'#d4e5be':'#ccd3dd'
 box(room,floor,0,-.05,0,15,.1,13)
 box(room,white,0,4.48,0,15,.1,13)
 for(let k of [-1,1]){
  partition(-7.5,6.5*k,7.5,6.5*k,wall)
  partition(7.5*k,-6.5,7.5*k,6.5,wall)
  box(room,glow,k*3,4.38,0,3,.1,.76)
 }
 const door=group(room,0,0,6.33);door.rotation.y=Math.PI
 entrance(door,'НА УЛИЦУ',teal)
 action(0,5.92,'Выйти на улицу',()=>s.carrying?toast('Сначала отнеси коробку'):street(id-7))
 if(id===8){
  box(room,brown,0,2.42,-6.31,7.62,2.92,.16)
  box(room,caption('ЛЕКЦИЯ   •   2 + 2 = 4','#20645a'),0,2.42,-6.2,7.36,2.66,.08)
  for(let x of [-5,-2,2,5])for(let z of [-1.6,1,3.6]){
   box(room,light,x,.95,z,2.25,.134,.92,.035)
   for(let k of [-1,1])box(room,navy,x+k*.97,.46,z,.09,.92,.79)
   box(room,white,x,1.03,z,.61,.04,.47)
   box(room,wood,x,.32,z+.82,.68,.64,.58,.04)
   box(room,wood,x,.88,z+1.12,.73,.75,.11,.03)
   obstacle(x,z+.47,2.26,1.91)
  }
  for(let z of [-3,0,3]){
   box(room,view,-7.36,2.4,z,.07,2.7,2.42)
   box(room,white,-7.34,2.4,z,.09,2.76,.11)
  }
  plant(-5.84,0,-5,1.81)
  marker(0,-4.57,'#ffcf37')
  action(0,-4.57,'Пугина Лидия Вячеславовна',university)
 }else{
  for(let k of [-1,1]){
   const x=k*6.19
   for(let j=0;j<3;j++){
    box(room,navy,x,.18+j*1.31,0,2.14,.16,10.36)
    for(let i=-4;i<=4;i++)carton(room,x-k*.51,.63+j*1.31,i*1.11)
   }
   for(let z of [-5,0,5])box(room,'#ff8633',x-k,1.99,z,.13,3.98,.14)
   obstacle(x,0,2.23,10.46,true)
   box(room,caption(k<0?'ЗАБРАТЬ':'ДОСТАВИТЬ',k<0?'#ab5321':teal),k*3.54,2.58,-6.3,4,1,.16)
  }
  sourceRing=marker(-3.62,-2.6,'#ffcd15');targetRing=marker(3.62,-2.6,'#34ff8a')
  for(let j=-1;j<=1;j++)carton(room,-3.62+j,.38,-4.33)
  obstacle(-3.62,-4.33,3,.85)
  cargo=carton(hero.body,0,.89,.53)
  loadingBay()
  action(-3.62,-2.6,'Взять коробку',()=>job(true))
  action(0,-3.22,'Взять бутыль • 20 л',()=>job(true,true))
  action(3.62,-2.6,'Сдать груз',()=>job(false))
 }
}
function quit(){save();window.close()}
function readSlot(i){
 try{return JSON.parse(localStorage.getItem(i?'anzorSlot'+i:'anzor3d'))}catch{return null}
}
function begin(data){
 silence()
 resetDorm()
 for(const p of pools)scene.remove(p.obj)
  pools.length=0;clearGesture()
 s=Object.assign(fresh(),data)
 s.orders??=[];s.parts??=[0,0,0];s.audience??=0
 s.channel??={shows:0,seconds:0,activity:0,last:s.day,revenue:0}
 if(data.care==null)s.lastStudy=s.day
 initDay()
 if(!s.bribe&&!s.adminGrade)s.study=Math.min(s.study,99)
 if(s.stats){s.full=s.stats[1];s.joy=s.stats[2];delete s.stats}
 playing=true;document.body.className='playing';lastTick=performance.now()
  for(let n of npcs){
   n.stop=null;n.reaction=null;n.status=null;n.mockUntil=0;n.tag.classList.remove('angry');n.body.rotation.z=0;n.body.position.set(0,0,0)
   n.inTransit=false
   if(n.inClass||n.id===7){
    n.inClass=false
    const phone=n.root.getObjectByName('mobile')
    if(phone)phone.visible=true
    const [x,z]=schedules[n.i-1][0]
    n.root.position.set(x,0,z);n.id=zone(x,z)
   }
   lesson(n,clock.elapsedTime)
  }
 enter(s.room);resize()
 if(s.ending)return endGame(s.ending)
 if(s.nightPending)return startNight(true)
 if(s.report)return showReport()
 lock()
}
function slots(write){
 const buttons=[]
 for(let i=write?1:0;i<=3;i++){
  const data=readSlot(i),key='anzorSlot'+i
  const label=i?'Слот '+i:'Автосейв'
  if(!write&&!data)continue
  const store=()=>{try{localStorage.setItem(key,JSON.stringify(s));toast('Игра сохранена')}catch{toast('Не удалось сохранить игру')}}
  buttons.push([label+(data?` • День ${data.day} • ${rooms[data.room]}`:' • Пусто'),()=>{
   if(!write)begin(data)
   else if(data)panel('Перезаписать?',label,[['Сохранить',store]])
   else store()
  }])
 }
 panel(write?'Сохранить':'Сейвы',buttons.length?'Выбери сохранение.':'Сохранений пока нет.',buttons)
 if(!playing)for(let b of [dialog.querySelector('h2 button'),dialog.lastElementChild])b.onclick=()=>{dialog.close();startMenu()}
}
function startMenu(){
 silence()
 resetDorm()
 for(const point of missionPoints)point.g.visible=false
 if(bottle)bottle.visible=false
  clearGesture()
 for(const p of pools)scene.remove(p.obj)
 pools.length=0
 save();playing=false;lockedBeforeDialog=false;keys.clear();document.exitPointerLock()
 document.body.className='starting';resize()
 dialog.className='start'
 dialog.innerHTML='<h1>Общага<br><span>Анзора</span></h1>'
 const newGame=()=>{
  if(!readSlot(0))return opening()
  panel('Новая игра','Автосейв будет заменён. Ручные сохранения останутся.',[['Начать',opening]])
  for(let b of [dialog.querySelector('h2 button'),dialog.lastElementChild])b.onclick=()=>{dialog.close();startMenu()}
 }
 for(const [label,fn] of [['Новая игра',newGame],['Сейвы',()=>slots(false)],['Настройки',settings],['Выход',quit]]){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{dialog.close();fn()};dialog.append(b)
 }
 dialog.showModal()
}
$('#pause').onclick=menu
function frame(){
 requestAnimationFrame(frame)
 syncVoice()
 const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime
 if(intro)return cinema(dt)
 if(nightScene)return nightFrame(dt)
 if(pcGame){
  if(dialog.open&&pcGame.canvas.isConnected)return runPCGame(pcGame,dt)
  pcGame=null;keys.clear()
 }
 if(match)return playMatch(dt)
 if(playing&&s.ending)return
 if(!playing){
  zones.forEach((g,i)=>g.visible=i===0)
  places.forEach(g=>g.visible=false)
  for(let n of npcs)n.root.visible=false
  visitor.root.visible=false
  cargo.visible=false;hero.root.visible=true;hero.root.rotation.y=-.45
  hero.body.position.y=.018*Math.sin(t*2)
  pos.set(.74,0,1.35);hero.limbs.forEach(o=>o.rotation.x=0)
  camera.position.set(0,1.37,3.98);camera.lookAt(-.24,1.04,1.35)
  renderer.render(scene,camera);return
 }
 if(!gesture?.pat){
  yaw+=2*dt*(keys.has('ArrowLeft')-keys.has('ArrowRight'))
  pitch=T.MathUtils.clamp(pitch+dt*(keys.has('ArrowUp')-keys.has('ArrowDown')),s.first?-1.35:-.72,s.first?1.3:.24)
 }
 const x=dx+keys.has('KeyD')-keys.has('KeyA'),z=dz+keys.has('KeyS')-keys.has('KeyW'),a=Math.sin(yaw),b=Math.cos(yaw)
 const v=seated||washing||gesture||flow?.bowl?0:dt*pace()/Math.max(1,Math.hypot(x,z))
 if(!seated&&!washing){velocity-=14*dt;pos.y=Math.max(0,pos.y+velocity*dt)}
 if(pos.y===0)velocity=0
 let nx=pos.x+(x*b+z*a)*v,nz=pos.z+(z*b-x*a)*v
 if(!hit(nx,pos.z))pos.x=nx
 if(!hit(pos.x,nz))pos.z=nz
 const current=s.room>=7?s.room:zone(pos.x,pos.z)
 if(current!==s.room){s.room=current;update()}
 for(let n of npcs)moveNPC(n,dt,t)
 liveDorm(dt,t)
 worldEvents(t,v&&(x||z))
 walkVisitor(dt,t)
 updateFlow(dt)
 for(let d of doors){
  let range=Math.hypot(pos.x-d.x,pos.z-d.z)
   if(visitor.root.visible)range=Math.min(range,Math.hypot(visitor.root.position.x-d.x,visitor.root.position.z-d.z))
   for(const n of guests)if(n.active)range=Math.min(range,Math.hypot(n.root.position.x-d.x,n.root.position.z-d.z))
  for(let n of npcs)range=Math.min(range,Math.hypot(n.root.position.x-d.x,n.root.position.z-d.z))
  d.slider.position.x=-2.11*T.MathUtils.smoothstep(2.85-range,0,1.56)
 }
 for(let i=0;i<3;i++)zones[i].visible=current<7&&(pos.z>4.5||current===i)
 zones[3].visible=current<7&&(pos.z>1||doors[current]?.slider.position.x<-.01)
 places.forEach((g,i)=>g.visible=i===current)
 facades.forEach((g,i)=>g.visible=i===s.stop)
 scene.background.set(s.time>=1200||s.time<420?'#273358':'#8cdaff')
 for(let arrow of markers)arrow.position.y=2.52+.16*Math.sin(t*3)
 bayFrame(dt)
 const objective=$('#objective')
 const message=washing?'Анзор принимает ванну…':seated?`По-большому • ${Math.floor(seated.elapsed/3.35*100)}%`:flow?`По-маленькому • осталось ${Math.ceil(s.pee)}% • отпусти U, чтобы остановиться`:current===9?jobText():current===8?'У доски: E — ответить Пугиной':current===7?s.study===100?'F → Выбрать будущее • Доступна концовка':'Зелёный круг — пешком   •   Синий — автобус   •   F — такси   •   За спиной — ларёк':''
 if(objective.textContent!==message)objective.textContent=message
 objective.hidden=!message
 if(dialog.open&&$('#you')){
  $('#you').style.left=((pos.x+15.6)/31.2*100)+'%'
  $('#you').style.top=((pos.z+4)/17*100)+'%'
  $('#you').style.rotate=-yaw+'rad'
 }
 if(s.first||gesture||flow)hero.root.rotation.y=yaw+Math.PI
 else if(x||z)hero.root.rotation.y=yaw+Math.atan2(x,z)
 if(flow?.bowl)hero.root.rotation.y=Math.atan2(14.61-pos.x,7-pos.z)
  hero.limbs.forEach((o,j)=>o.rotation.x=v&&(x||z)?Math.sin(t*11)*[.53,-.42,-.53,.42][j]:0)
 if(flow)hero.limbs[1].rotation.x=hero.limbs[3].rotation.x=-.5
 if(s.carrying)hero.limbs[1].rotation.x=hero.limbs[3].rotation.x=-1.52
 if(pos.y>0){hero.limbs[0].rotation.x=-.58;hero.limbs[2].rotation.x=.42}
   hero.body.position.y=v&&(x||z)?Math.abs(Math.sin(t*11))*.043:Math.sin(t*3)*.008
 const showDance=dancing()&&!gesture&&!flow&&!seated&&!washing&&!x&&!z&&pos.y===0
 if(showDance)boogie(hero,t)
 const firstPerson=s.first&&!showDance
 let dist=0
 if(!firstPerson)while(dist<3.36){
  const cx=pos.x+a*(dist+.1),cz=pos.z+b*(dist+.1)
  if(hit(cx,cz,true)||doors.some(d=>Math.abs((d.vertical?cx:cz)-(d.vertical?d.x:d.z))<.21&&Math.abs((d.vertical?cz:cx)-(d.vertical?d.z:d.x)-d.slider.position.x)<1.07))break
  dist+=.04
 }
 hero.root.visible=dist>1.08
  camera.position.set(pos.x+a*dist,Math.min(4.08,pos.y+(firstPerson?prefs.eye:hero.root.visible?1.1-dist*Math.sin(pitch):1.38)),pos.z+b*dist)
 if(showDance&&!hero.root.visible){
  camera.position.set(pos.x+a*.75,3.8,pos.z+b*.75)
  hero.root.visible=true
 }
 if(hero.root.visible)camera.lookAt(pos.x,pos.y+1.1,pos.z)
 else camera.rotation.set(pitch,yaw,0,'YXZ')
 sit(dt)
 wash(dt)
 bedFrame(dt,t)
 camera.updateMatrixWorld()
 animateHand(dt)
 for(let [i,n] of npcs.entries()){
  n.root.visible=n.inClass?current===8:!n.inTransit&&zones[n.id<3?n.id:3].visible
   if(!n.root.visible||n.id!==current||n.sleep||gesture?.pat){n.tag.hidden=true;continue}
   n.body.getWorldPosition(vec);vec.y+=2.05;vec.project(camera)
  n.tag.hidden=Math.abs(vec.z)>1||Math.abs(vec.x)>1||Math.abs(vec.y)>1
  if(n.tag.hidden)continue
  const edge=n.tag.offsetWidth/2+10
  n.tag.style.left=T.MathUtils.clamp((vec.x+1)*innerWidth/2,edge,innerWidth-edge)+'px'
  n.tag.style.top=T.MathUtils.clamp((1-vec.y)*innerHeight/2,n.tag.offsetHeight+10,innerHeight-12)+'px'
 }
 let target=null,min=1.55
 showMissions()
 for(let o of actions){if(o.id!==current||o.label.startsWith('Взять бутыль')&&!waterDue())continue;let d=Math.hypot(o.x-pos.x,o.z-pos.z);if(d<min){target=o;min=d}}
  near=target
  const guy=(current<7||current===8)&&!sleeping()&&!s.carrying&&!pos.y&&!gesture?targetNPC(true):null
  $('#hint').hidden=(!near&&!guy)||!!seated||!!washing||!!flow||!!gesture||!!reclining
  if(near||guy){
    const text=[near?'E  •  '+near.label:'',guy?'ПКМ  •  '+gestures[guy.i]+(guy.interact===near?'':' ('+guy.name+')'):''].filter(Boolean).join('   |   ')
  if($('#hint').textContent!==text)$('#hint').textContent=text
 }
  if(gesture?.orbit)renderOrbit(gesture)
  else renderer.render(scene,camera)
}
// STORY MODULES
applyPrefs()
for(let i=0;i<3;i++)bedroom(i)
shared();navigation();npcs.forEach(equip);outdoors();interior(8);interior(9);setupMissions();setupDorm();startMenu();frame()

let intro=null
const filmLabels=new Map()
function stageShot(id,actors){
 const set=intro.set=new T.Scene(),cast=intro.cast
 const night=['train','plan','letter','roof'].includes(id)
 const sky=night?'#263059':id==='march'?'#ffbf90':'#9adeec'
 set.background=new T.Color(sky);set.fog=new T.Fog(sky,10,35)
 const key=new T.DirectionalLight(night?'#ffc38b':'#ffedd0',2.2)
 key.position.set(-4,7,5)
 const rim=new T.DirectionalLight('#aaccff',1.8);rim.position.set(4,4,-4)
 set.add(key,rim,new T.HemisphereLight('#fff6ef','#dcafaa',night?1.15:1.75))
 const callbacks=[]
 const label=(parent,text,color,x,y,z,w)=>{
  const k=text+color
  if(!filmLabels.has(k))filmLabels.set(k,caption(text,color))
  return box(parent,filmLabels.get(k),x,y,z,w,w/4,.04)
 }
 const smooth=(p,a=0,b=1)=>T.MathUtils.smoothstep(p,a,b)
 function shot(x,y,z,tx=0,ty=1,tz=0){
  camera.position.set(x,y,z);camera.lookAt(tx,ty,tz)
 }
 function pose(i,x,z,angle=0){
  const a=cast[i]
  set.add(a.root);a.root.position.set(x,0,z);a.root.rotation.y=angle
  return a
 }
 function walk(a,t){
  a.limbs.forEach((limb,k)=>limb.rotation.x=Math.sin(t)*[.56,-.52,-.56,.52][k])
  a.body.position.y=.065*Math.abs(Math.sin(t))
 }
 function outfit(a,c,cap=false){
  box(a.body,c,0,.745,0,.62,.65,.47,.12)
  for(const k of [1,3])box(a.limbs[k],c,0,-.125,0,.2,.34,.22,.07)
  if(cap){
   box(a.head,c,0,.39,-.02,.97,.35,.92,.13)
   box(a.head,c,0,.286,.44,.86,.06,.36,.025)
   ball(a.head,gold,0,.42,.45,.065)
  }
 }
 function desk(x,z,w=3.1){
  box(set,wood,x,.78,z,w,.14,1.05,.05)
  for(const k of [-1,1])box(set,brown,x+k*(w/2-.16),.36,z,.14,.72,.92)
 }
 function parcel(p,x,y,z){
  const g=group(p,x,y,z)
  box(g,'#d39451',0,0,0,.79,.64,.65,.024)
  box(g,light,0,0,0,.15,.65,.66)
  label(g,'АЗ',navy,.17,-.05,.34,.31)
  return g
 }
 function city(moving=false){
  const skyline=group(set,0,0,-10)
  for(let i=0;i<30;i++){
   const x=i*2.35-34,h=2+(i*17%11)*.53
   box(skyline,['#536f90','#64799d','#3e507b'][i%3],x,h/2-1,0,2.2,h,2)
   for(let j=0;j<3;j++)for(let y=0;y<h-1.6;y+=1.3)
    if((i+j+Math.floor(y))%3)box(skyline,night?'#ffd17f':'#a8d7e8',x+(j-1)*.6,y,1.06,.34,.56,.05)
  }
  ball(set,night?'#fff3da':'#ffdc82',-4,5,-12,1.04)
  if(moving)callbacks.push(p=>skyline.position.x=16-32*p)
 }
 const anzor=pose(0,0,0),olive='#546745',red='#bc443f'
 box(set,night?'#53547a':id==='march'?'#b8a78c':'#d7c6a9',0,-.12,0,36,.24,16)
 function roomSet(c){
  box(set,c,0,2.5,-2.36,18,5,.18)
  for(let i=-6;i<=6;i++)box(set,brown,i,.53,-2.22,.96,1.06,.1)
  box(set,wood,0,1.09,-2.16,18,.09,.16)
  for(const x of [-3.1,3.1]){
   box(set,white,x,2.45,-2.21,2.54,2.43,.2)
   box(set,night?'#293964':'#91d8f6',x,2.45,-2.09,2.38,2.24,.08)
   box(set,white,x,2.45,-2, .08,2.28,.08)
   box(set,white,x,2.72,-2,2.45,.08,.08)
  }
 }
 if(['home','order','degree','letter'].includes(id)){
  const army=id==='letter',degree=id==='degree',order=id==='order'
  roomSet(army?olive:degree?'#5ea39f':order?'#9aabb9':'#f1ae72')
  label(set,army?'КАЗАРМА № 3':degree?'ВЫПУСКНОЙ':order?'ДЕКАНАТ':'СЕМЬЯ',army?olive:navy,0,2.52,-2.11,2.65)
  desk(0,.82)
  if(army)outfit(anzor,olive,true)
  if(degree){
   outfit(anzor,navy)
   box(anzor.head,navy,0,.49,0,1.1,.09,1.1)
   box(anzor.head,gold,.5,.28,.41,.035,.43,.035)
  }
  if(id==='home'||order){
   const luggage=group(set,-1.34,.5,-.05)
   box(luggage,brown,0,0,0,.78,1,.54,.08)
   box(luggage,dark,0,.55,0,.28,.17,.1)
   for(let x of [-.23,.23])box(luggage,light,x,0,0,.07,1.02,.56)
  }
  const page=group(set)
  box(page,degree?red:white,0,0,0,.69,.49,.038,.018)
  label(page,army?'РОМЕ':degree?'ДИПЛОМ':order?'ОТЧИСЛЕН':'ЗАЧИСЛЕН',order?red:degree?red:teal,0,.07,.025,.62)
  for(let j=0;j<3;j++)box(page,degree?gold:navy,-.06,-.045-j*.047,.027,.41,.014,.01)
  ball(page,red,.235,-.133,.03,.063,.063,.014)
  callbacks.push(p=>{
   const u=smooth(p,.12,.58),lift=degree?smooth(p,.58,.86):0
   page.position.set(.13+.21*lift,.91+.27*u+.98*lift,.86-.32*u)
   page.rotation.x=-1.38+1.23*u
   anzor.limbs[3].rotation.x=-1.32-.55*u-1.02*lift
   anzor.limbs[1].rotation.x=-1.37-.38*u+1.7*lift
   anzor.head.rotation.x=.39*(1-u)+(order?.38:-.09)*u
   if(p<.43)shot(.3,1.39+.68*(1-u),2.06,.12,page.position.y,.71)
   else shot(-1.6+1.9*p,1.63,2.1+2.3*p,0,1.25+.17*lift,0)
  })
 }else if(id==='train'){
  city(true)
  for(const y of [.48,3.61])box(set,teal,0,y,-1.48,18,1,.21)
  for(let x=-7;x<8;x+=3)box(set,navy,x,2,-1.48,.21,2.4,.2)
  box(set,navy,0,.69,-1.16,8,.93,.42,.1)
  box(set,'#5674a2',0,.43,-.65,8,.28,.95,.1)
  anzor.root.position.set(.51,.08,-.42)
  anzor.limbs[0].rotation.x=anzor.limbs[2].rotation.x=-1.5
  intro.bag.visible=true;intro.bag.position.set(-1.08,.79,-.08)
  callbacks.push(p=>{
   anzor.root.rotation.y=-.44-.71*smooth(p)
   anzor.head.rotation.y=-.99*smooth(p,.17,.72)
   anzor.body.position.y=.024*Math.sin(p*53)
   shot(-2.2+p*1.6,1.47+.028*Math.sin(p*53),2.47-p,.32,1.26,-.38)
  })
 }else if(id==='march'){
  for(const x of [-6,0,6]){
   box(set,'#b7946e',x,2.15,-7,5.9,4.3,2)
   for(let j=-2;j<=2;j++)for(let y of [1,2.95])box(set,navy,x+j*1.13,y,-5.95,.74,1.12,.1)
  }
  label(set,'ВОИНСКАЯ ЧАСТЬ',olive,0,3,-5.83,4)
  for(let j=-6;j<=6;j++)box(set,white,j*1.8,.015,0,.96,.02,.1)
  actors.forEach((i,j)=>{
   const a=pose(i,j?(j%2?1:-1)*Math.ceil(j/2)*1.3:0,0)
   outfit(a,olive,true)
   callbacks.push(p=>{
    a.root.position.z=-3.6+5.25*smooth(p,0,.8)-(j?1.36:0)
    walk(a,Math.min(p,.8)*Math.PI*15)
    if(!j)a.limbs[1].rotation.x-=2.49*smooth(p,.8,.93)
   })
  })
  callbacks.push(p=>p<.55?shot(5-p*6,.42+p*2,4,0,.85,-2):shot(-1.8+p*2,1.48,5.8-p*2,0,1.21,anzor.root.position.z))
 }else if(id==='wedding'||id==='roof'){
  const wedding=id==='wedding'
  if(wedding){
   roomSet('#efaa9c')
   label(set,'ЗАГС',red,0,2.79,-2.05,2.3)
   box(set,red,0,.012,0,2.7,.02,11)
   for(let j=0;j<=32;j++){
    const r=j*Math.PI/32
    ball(set,j%2?'#ff83a0':white,1.96*Math.cos(r),1.25+2.12*Math.sin(r),-.72,.225)
   }
  }else{
   city()
   box(set,navy,0,.47,-2.8,20,.93,.25)
   label(set,'АНЗОР  •  ГРУППА',teal,0,.55,-2.62,3.46)
   for(let x of [-5,5])box(set,navy,x,2.6,-2.8,.2,5.2,.2)
  }
  actors.forEach((i,j)=>{
   const x=wedding?[-.55,.55,-2.3,2.3,-3.45,3.45,-4.55][j]:[0,-1.23,1.23,-2.46,2.46][j]
   const a=pose(i,x,j>1?-.61:0,-x*.14)
   outfit(a,i===6?white:j?navy:dark)
   box(a.body,i===6?'#ff759e':gold,0,.94,.25,.23,.09,.05)
   if(i===6){
    box(a.body,white,0,.39,0,.89,.73,.68,.15)
    box(a.head,white,0,.02,-.52,.98,1.22,.12,.05)
    for(let n=-2;n<=2;n++)ball(a.head,white,n*.145,.44,.28,.1)
   }
   callbacks.push(p=>{
    if(wedding&&j<2){
     a.root.rotation.y=(j?-1:1)*(.33+1.14*smooth(p,.15,.54))
     a.limbs[j?3:1].rotation.x=-1.38*smooth(p,.25,.61)
    }else a.limbs[1].rotation.x=-smooth(p,.23,.59)*(2.68+.26*Math.sin(p*34+j))
   })
  })
  for(let j=0;j<54;j++){
   const flake=box(set,[gold,white,'#ff738c',teal][j%4],(j%13-6)*.66,4,(j%5)*.51,.062,.105,.018)
   callbacks.push(p=>{flake.position.y=4+j%7*.4-8*Math.max(0,p-.29);flake.rotation.set(j+p*20,j,p*15)})
  }
  callbacks.push(p=>wedding?shot(1.6-3*p,1.66,7-4.2*smooth(p),0,1.23):shot(-2+4*p,1.35+2*p,2.6+5*p,0,1.15))
 }else if(id==='grill'||id==='pay'){
  roomSet('#f0b857')
  label(set,'ШАУРМА  •  ПОСАД',red,0,2.67,-2.06,4.2)
  desk(0,.85,6)
  pose(0,-.6,0,.47);pose(6,.78,0,-.55)
  outfit(anzor,white,true)
  box(anzor.body,red,0,.69,.26,.51,.51,.03)
  const spit=group(set,-1.88,1.67,.67)
  box(spit,navy,0,0,0,.055,1.69,.06)
  for(let j=0;j<10;j++)box(spit,j%2?'#d4723f':'#954526',0,-.54+j*.125,0,.49+.026*j,.135,.52,.045).rotation.y=j
  const wrap=group(set)
  box(wrap,white,0,0,0,.28,.48,.28,.085)
  for(let j=0;j<5;j++)ball(wrap,[red,olive,wood][j%3],Math.sin(j)*.08,.23,Math.cos(j)*.08,.062)
  const pay=group(set)
  for(let i=0;i<4;i++)box(pay,'#70bc85',0,i*.029,0,.65,.023,.29)
  box(pay,white,0,.05,0,.12,.13,.3)
  pay.visible=id==='pay'
  callbacks.push(p=>{
   const u=smooth(p,.19,.81)
   spit.rotation.y=p*12
   wrap.position.set(pay.visible?-1.27:-.48+.46*u,1.1+(pay.visible?0:.14*Math.sin(p*18)),.74)
   pay.position.set(-.56+1.41*u,.89,.79)
   anzor.limbs[3].rotation.x=-1.4+.22*Math.sin(p*23)
   cast[6].limbs[1].rotation.x=-1.42*u
   cast[6].head.rotation.x=.28*Math.sin(u*Math.PI)
   shot(-2+3*p,pay.visible?1.27+p*.56:1.62,pay.visible?2.54+1.54*p:4.7-p,-.32,1.34,.38)
  })
 }else if(id==='line'||id==='car'){
  roomSet('#7e97ad')
  label(set,'ТОЛЬЯТТИ  •  ЦЕХ 01',navy,0,2.89,-2,4.45)
  for(let x=-7;x<=7;x+=2)box(set,gold,x,2.2,-1.74,.11,4.4,.11)
  for(let j=-16;j<=16;j++)box(set,'#586276',j*.52,.06,1.15,.48,.1,2.48)
  const car=group(set),wheels=[]
  box(car,'#c83235',0,.57,0,3.54,.71,1.59,.23)
  box(car,'#a2ddee',-.15,1,0,2.05,.78,1.41,.2)
  box(car,red,-.15,1.4,0,1.95,.11,1.46,.045)
  box(car,dark,-.1,1,0,.11,.73,1.45)
  for(let k of [-1,1]){
   for(let x of [-1.12,1.12]){
    const wheel=group(car,x,.42,.76*k);wheels.push(wheel)
    ball(wheel,dark,0,0,0,.4,.4,.17)
    ball(wheel,white,0,0,.12*k,.24,.24,.09)
    box(wheel,navy,0,0,.21*k,.32,.068,.025)
   }
   box(car,'#fff5b3',1.76,.66,k*.46,.06,.17,.37)
  }
  label(car,'001',navy,1.79,.49,0,.61).rotation.y=Math.PI/2
  pose(0,0,-.36,.34);outfit(anzor,'#276a9b',true)
  if(id==='line'){pose(5,-1.61,-.3,.81);outfit(cast[5],navy,true)}
  callbacks.push(p=>{
   const drive=id==='car',u=smooth(p,.13,.93)
   car.position.set(drive?-1.2+5.5*u:-4+3.95*u,.1,1.18)
   wheels.forEach(w=>w.rotation.z=-u*12)
   anzor.limbs[3].rotation.x=-u*(drive?2.72:1.34)
   anzor.head.rotation.y=u-.55
   if(drive)shot(4.5+3*u,1.05+u,4.77,car.position.x*.8,.92,1)
   else shot(2.2-p*3,2.36,5.64-p,0,1.21,.43)
  })
 }else if(id==='plan'){
  roomSet('#438789');desk(0,.67,5.5)
  actors.forEach((i,j)=>{const x=[0,-1.06,1.06,-2.13,2.13][j];pose(i,x,0,-x*.47)})
  box(set,navy,0,.89,.61,1.15,.056,.67)
  const lid=group(set,0,.93,.89)
  box(lid,dark,0,.41,0,1.16,.84,.075,.04)
  label(lid,'ЗАКАЗ № 1',teal,0,.41,.043,1.07)
  for(let x of [-1.5,1.4])parcel(set,x,1.18,.7)
  callbacks.push(p=>{
   lid.rotation.x=-1.5*(1-smooth(p,.07,.43))
   actors.forEach((i,j)=>{cast[i].head.rotation.x=.35*(1-smooth(p,.42,.72));cast[i].limbs[1].rotation.x=-2.62*smooth(p,.43+j*.036,.79)})
   shot(.85-p,1.56,2.21+4*smooth(p,.27,.87),0,1.28,.47)
  })
 }else if(id==='ship'){
  roomSet('#71a5a8')
  label(set,'ОТГРУЗКА',navy,0,2.6,-2.02,3.6)
  for(let j=0;j<16;j++)parcel(set,(j%2?1:-1)*(2.37+(j%4)*.43),.32+Math.floor(j/4)*.65,-.84)
  pose(5,1.32,0,-1.24);pose(4,2.56,.45,-1.1)
  const load=parcel(set,0,1,.35)
  callbacks.push(p=>{
   const u=smooth(p,0,.62),v=smooth(p,.56,.94)
   anzor.root.position.x=-3.48+3.45*u;anzor.root.rotation.y=1.36
   walk(anzor,Math.min(p,.62)*30)
   for(const k of [1,3]){
    anzor.limbs[k].rotation.x=-1.51*(1-v)
    cast[5].limbs[k].rotation.x=-1.51*smooth(p,.38,.65)
   }
   load.position.set(anzor.root.position.x+.6+.23*v,1+.11*v,.12)
   shot(-1.54+p*3,1.8,4.23,-2.5+3.22*u,1,.23)
  })
 }
 intro.animate=p=>{
  actors.forEach(i=>{
   cast[i].body.position.y=.017*Math.sin(16*p+i)
   cast[i].head.rotation.z=.049*Math.sin(p*13+i)
  })
  for(const fn of callbacks)fn(p)
 }
}
const reel=[
 ['home',[0],'Август • Дома','— Мам! Меня зачислили! И место в общаге дали. Завтра уже надо быть там.'],
 ['train',[0],'Ночной поезд • Анзор','— Один билет в один конец. А если с соседями не повезёт?'],
 [7,[0],'Анзор','Ну вот и общага. Один чемодан, пятьсот рублей и целая жизнь впереди.'],
 [0,[0,1,2],'Никита и Рома','— Я Никита. Пишу на Java. Твоя кровать справа.  — А я Рома! В CS играешь? Нам пятый нужен.'],
 [1,[0,3,4,5],'Даня, Вова и Руслан','— Даня, приятно! Вова опять ставку проиграл. А Руслан у нас либо в качалке, либо в Скайриме.'],
 [2,[0,6],'Настя','— Новенький? Я Настя. Живу через коридор. Пойдём, покажу тебе город?'],
 [7,[0,6],'Неделю спустя • Анзор','— Насть, я уже все улицы выучил, а всё равно хочу гулять только с тобой. Давай встречаться?'],
 [7,[0,6],'Настя','— Давай! Только не пропадай на несколько дней, ладно? Завтра жду тебя в гости.']
]
const endings=[null,[
 ['order',[0],'Деканат • Последний звонок','Пугина: «Анзор, приказ уже подписан. Сдавай ключи».'],
 ['march',[0,1,3,4,5],'Два месяца спустя • 06:00','— Рота, подъём! На построение — две минуты!'],
 ['letter',[0],'Письмо из части','— Рома, пока держите пятое место за мной. Тут тоже команда, только раунды по году.']
],[
 ['wedding',[0,6,1,2,3,4,5],'ЗАГС • Сергиев Посад','— Анзор, согласны ли вы…  — Да!  — Я ещё вопрос не закончила!'],
 ['grill',[0,6],'Месяц спустя • Первая смена','Настя: «Нам ещё за свадьбу платить. Давай пока вдвоём, без выходных?»'],
 ['pay',[0,6],'День зарплаты','— Насть, я себе на обед оставлю?  — Конечно, милый. У тебя же целый ларёк!']
],[
 ['degree',[0],'Выпускной • 100 из 100','— Пап, у меня диплом! В Тольятти уже ждут. Начинаю в понедельник.'],
 ['line',[0,5],'Тольятти • Цех сборки','Мастер: «Первую машину сам проверишь. Видишь свободное место на руле?»'],
 ['car',[0],'Конец смены • Машина № 001','— Слышишь, как работает? Вот теперь я понимаю, зачем учился.']
],[
 ['plan',[0,1,2,4,5],'Кухня общаги • 23:47','Никита: «Сайт готов. Вова всё посчитал. Анзор, у нас первый заказ!»'],
 ['ship',[0,5,4],'Первый склад • 05:30','— Руслан, принимай! Рома уже нашёл ещё троих на доставку.'],
 ['roof',[0,1,2,4,5],'Пять лет спустя • Головной офис','— Видите общагу за рекой? А ведь за тем кухонным столом мы еле помещались.']
]]
function opening(ending=0){
 resetDorm()
  if(typeof ending!=='number')ending=0
  resize()
 document.body.className='starting intro'
 dialog.close();document.exitPointerLock();document.querySelector('#film').hidden=false
 const cast=Array.from({length:7},(_,i)=>person(i))
 for(const i of [3,4,5])for(const limb of cast[i].limbs)
  for(const prop of [...limb.children])if(prop.isGroup)prop.removeFromParent()
 const bag=group(cast[0].root,.49,.33,0)
 box(bag,brown,0,0,0,.39,.61,.62,.06)
 box(bag,dark,0,.35,0,.08,.15,.22,.035)
 for(let k of [-1,1])ball(bag,dark,0,-.28,k*.19,.07)
  const wardrobe=cast.flatMap(a=>[a.body,a.head,...a.limbs]).map(parent=>[parent,parent.children.length])
  intro={elapsed:0,index:-1,ending,shots:endings[ending]||reel,cast,bag,wardrobe,bus:places[7].getObjectByName('morningBus')}
  cinema(0)
 scene.background.set('#93deff')
 sun.intensity=1.73;hemi.intensity=1.93;view.color.set('#fff')
}
function finishIntro(){
 if(!intro)return
 silence()
 intro.bus.position.x=-4.6
 scene.background.set('#93deff');sun.color.set(0xfff3db)
  const ending=intro.ending
  for(const a of intro.cast)a.root.removeFromParent()
  intro=null;$('#film').hidden=true
  if(ending)return credits(ending)
 begin(fresh());toast('J — истории друзей и сроки • F1 — скрыть подсказки')
}
$('#skip').onclick=finishIntro
$('#next').onclick=()=>{if(intro){silence();intro.elapsed=(intro.index+1)*6}}
function cinema(dt){
 if(speech&&intro.elapsed%6>=5.58&&performance.now()-intro.shotStart<12000)dt=0
 else if(intro.index===Math.floor(intro.elapsed/6))dt*=intro.speed
 intro.elapsed+=dt
 const index=Math.floor(intro.elapsed/6),p=(intro.elapsed%6)/6
  if(index>=intro.shots.length)return finishIntro()
  const [id,actors,name,line]=intro.shots[index]
  const custom=typeof id==='string',arrival=index===2&&!intro.ending
  $('#film').style.setProperty('--fade',Math.max(0,1-Math.min(p,1-p)*17))
  $('#film').style.setProperty('--progress',(index+p)/intro.shots.length)
 if(intro.index!==index){
  intro.index=index
  for(const n of npcs)n.root.visible=false
  visitor.root.visible=cargo.visible=hero.root.visible=false
  zones.forEach((g,i)=>g.visible=i===id)
  places.forEach((g,i)=>g.visible=i===id)
  facades.forEach((g,i)=>g.visible=i===0)
   for(const [parent,count] of intro.wardrobe)while(parent.children.length>count)parent.children[count].removeFromParent()
   intro.bag.position.set(.49,.33,0)
   intro.cast.forEach((a,i)=>{
    scene.add(a.root);a.root.visible=actors.includes(i)
    a.root.rotation.set(0,0,0);a.head.rotation.set(0,0,0)
    a.body.position.set(0,0,0)
    a.limbs.forEach(o=>o.rotation.x=0)
   })
   intro.bag.visible=arrival
   if(custom)stageShot(id,actors)
   $('#speaker').textContent=name;$('#subtitle').textContent=line
   intro.shotStart=performance.now()
   const parts=voiceParts(intro.ending,index,line)
   const seconds=parts.reduce((sum,[name,text])=>sum+(voiceBank[name+':'+text]?.[1].length||0)/20+.12,0)
   intro.speed=prefs.voices?Math.min(1,5.5/seconds):1
   playLines(parts)
   $('#next').textContent=index===intro.shots.length-1?(intro.ending?'К итогам →':'В игру →'):'Дальше →'
   intro.beat=-1
  }
  const beat=Math.floor(p*12)
  if(beat!==intro.beat){
   intro.beat=beat
   const base=[294,196,330,262,392][intro.ending]*[1,1.125,1.33,1.5][index%4]
   const note=base*[1,1.5,intro.ending===1?1.19:1.26,2,1.5,1.125][beat%6]
   sound(note,.59,'sine',note,.055)
   if(beat%3===0)sound(base/2,1.35,'triangle',base/2,.055)
  }
  if(custom){
   intro.animate(p)
   renderer.render(intro.set,camera);return
  }
  if(index>=6){
   const walking=index===6,travel=walking?T.MathUtils.smoothstep(p,0,.91):1
   scene.background.set('#ffb794');sun.color.set('#ffb282')
   const turn=walking?T.MathUtils.smoothstep(p,.69,1):1
   const z=-3.48+4.32*travel
   for(const [j,i] of actors.entries()){
    const a=intro.cast[i],side=j?1:-1
    a.root.position.set(60+side*(.57-.12*turn),0,z)
    a.root.rotation.y=-side*1.16*turn
    a.head.rotation.y=-side*.35*(walking?Math.sin(p*Math.PI):.5)
    a.head.rotation.x=walking?0:(j?.14*Math.sin(p*14):-.07)
    const swing=walking?Math.sin(31*p+j)*(1-turn):0
    a.body.position.y=.045*Math.abs(swing)
    a.limbs.forEach((limb,k)=>limb.rotation.x=swing*[.54,-.48,-.54,.48][k])
    a.limbs[j?3:1].rotation.x=-turn*(.96+.12*Math.sin(p*9))
   }
   camera.position.set(60+(walking?2.45-2.45*p:-1.55+p*1.88),walking?1.12+.54*p:1.55,z+(walking?3.61:2.03+.86*p))
   camera.lookAt(60,walking?1:1.24,z)
   renderer.render(scene,camera);return
  }
  const center=id===7?60:centers[id]
 const arriving=T.MathUtils.smoothstep(p,.29,1)
  intro.bus.position.x=arrival?-4.6-10*(1-T.MathUtils.smoothstep(p,0,.33)):-4.6
 actors.forEach((i,j)=>{
  const {root,head,limbs,body}=intro.cast[i],x=(j-(actors.length-1)/2)*1.26
   root.visible=!arrival||p>.29
   root.position.set(center+x-(arrival?3.14*(1-arriving):0),0,arrival?-4.52+arriving*5.25:-.45+Math.abs(x)*.27)
   root.rotation.y=arrival?.52:-x*(actors.length===2?1.65:.41)
   if(arrival&&p>.77)root.rotation.y+=.92*T.MathUtils.smoothstep(p,.77,1)
  head.rotation.x=.066*Math.sin(p*15+i)
  body.position.y=.019*Math.sin(p*17+i)
   limbs.forEach((o,k)=>o.rotation.x=arrival?Math.sin(p*40)*[.5,-.4,-.5,.4][k]:(k===1&&j===index%actors.length?-.86+.47*Math.sin(p*18):0))
 })
  camera.position.set(center+(p-.5)*1.3,1.55+p*.22,arrival?2.1+p*2.7:3.5+actors.length*.24-p*.58)
  camera.lookAt(center-(arrival?3.14*(1-arriving):0),1,arrival?-4+5*arriving:0)
  if(arrival&&p>.79){
   camera.position.set(58.6,1.29,-2.38)
   camera.lookAt(60,1.85+1.85*T.MathUtils.smoothstep(p,.79,1),6.34)
  }
  renderer.render(scene,camera)
}

;window.jumping=()=>pos.y
window.dormCheck=async()=>{
 const ok=(x,t)=>{if(!x)throw Error('Dorm: '+t)}
 begin(fresh())
 let t=100
 function sceneAt(time,id,key){
  silence();s.time=time;enter(id);t+=35
  for(let f=0;f<360;f++){
   t+=.05
   for(const n of npcs)moveNPC(n,.05,t)
   liveDorm(.05,t)
  }
  if(key)ok(speech?.ambient===key,key+' '+speech?.ambient+' '+[...npcs,...guests].map(n=>n.name+':'+n.id+' '+n.root.position.x+','+n.root.position.z).join(' '))
 }
 for(const [key,lines] of Object.entries(dormLines))for(const [name,line] of lines)ok(voiceBank[name+':'+line],key)
 sceneAt(545,0,'rush')
 sceneAt(570,0,'noise')
 speech.player.onended();ok(speech.name==='Никита'&&!$('#overheard').hidden,'response')
 talk('Никита');ok(!speech.ambient&&$('#overheard').hidden,'foreground');dialog.close()
 sceneAt(610,1,'debt')
 sceneAt(650,3,'loan')
 sceneAt(880,1,'gym')
 talk('Руслан');[...dialog.querySelectorAll('button')].find(b=>b.textContent.includes('качалку')).click()
 ok(s.trained===1&&s.time===925,'training');dialog.close()
 sceneAt(956,6);sceneAt(978,1,'guests')
 for(const n of guests.slice(1)){
  ok(n.root.visible&&n.interact.id===1&&!hit(n.root.position.x,n.root.position.z),n.name)
  n.interact.run();ok(speech?.name===n.name,'guest dialogue');dialog.close()
 }
 sceneAt(s.inspection+15,0,'check')
 sceneAt(s.inspection+26,0,'review')
 ok(s.checked===1&&speech.line===dormLines.clean[0][1],'automatic inspection')
 s.dirty='Обоссался';guests[0].interact.run();ok(speech.line===dormLines.mess[0][1],'inspection');dialog.close();s.dirty=''
 sceneAt(s.inspection+42,0,'quiet')
 sceneAt(1210,3);ok(!disco.visible,'monday')
 ok(guests.every(n=>!n.active&&!n.root.visible&&n.interact.id===-1),'visitors left')
 s.day=5;sceneAt(1220,3,'friday')
 ok(disco.visible&&npcs.slice(0,5).every(n=>n.id===3&&n.status==='Танцует'&&!hit(n.root.position.x,n.root.position.z)),'dance floor')
 s.first=true
 talk('Никита')
 ;[...dialog.querySelectorAll('button')].find(b=>b.textContent.includes('Танцевать вместе')).click()
 await new Promise(requestAnimationFrame)
 ok(hero.root.visible&&hero.limbs[1].rotation.x<-.9&&hero.limbs[3].rotation.x<-.9,'dance button animation')
 const score=s.friends.Никита
 pos.set(danceAction.x,0,danceAction.z)
 await new Promise(requestAnimationFrame)
 ok(near===danceAction,'dance floor prompt')
 $('#hint').click()
 ok(dancing()&&s.friends.Никита===score,'join')
 sceneAt(1270,3,'dance')
 await new Promise(requestAnimationFrame)
 ok(s.first&&!hero.root.visible&&hero.limbs[1].rotation.x===0,'dance ended')
 sceneAt(1380,3);ok(!disco.visible&&!dancing()&&danceAction.id===-1,'bedtime')
 begin(fresh())
 for(const n of npcs)moveNPC(n,.05,t)
 console.log('Dorm conversations, guests, training, inspection and Friday party passed')
}
window.socialCheck=async()=>{
 const tap=text=>[...dialog.querySelectorAll('button')].find(b=>b.textContent.includes(text)).click()
  const ok=(x,t)=>{if(!x)throw Error(t)}
  begin(fresh());talk('Никита')
  const sample=speech.player
  await new Promise((resolve,reject)=>{
   sample.addEventListener('playing',resolve,{once:true})
   sample.addEventListener('error',()=>reject(Error('voice load')), {once:true})
   setTimeout(()=>reject(Error('voice playback timeout')),5000)
  })
  ok(!sample.paused&&sample.duration>1&&speech.name==='Никита','voice playback')
  $('.repeatVoice').click();ok(sample.paused&&speech.player!==sample,'repeat')
  dialog.close();silence()
  for(const name of Object.keys(stories)){
   talk(name);ok(speech?.name===name,'dialogue: '+name);dialog.close()
  }
  enter(9);actions.find(a=>a.label==='Начальник Коля').run()
  ok(speech.name==='Коля'&&speech.line===foreman.boxes,'foreman');dialog.close()
  enter(8);university();ok(speech.name==='Пугина','teacher')
  tap('Ответить у доски');ok(speech.line===questions[s.deck[0]][1],'question');dialog.close()
  prefs.voices=0;say('Коля',foreman.dirty);ok(!speech,'mute');prefs.voices=78
  console.log('Offline voices, replay, quiz, mute passed')
 begin(fresh());s.money=3000
 profile();tap('Сообщения');ok($('.contacts').children.length===8,'contacts')
 tap('Коля');tap('Что сегодня');ok($('.reply').textContent.includes('11:00'),'delivery')
 s.delivery=false;tap('Что сегодня');ok($('.thread').lastChild.textContent.includes('только коробки'),'no water')
 tap('Назад');tap('Дудочка');tap('Когда');ok($('.reply').textContent.includes('12:00'),'visit time')
 tap('Назад');tap('Настя');tap('Пойдём');tap('Кино')
 for(let i=0;i<3;i++){tap('Что было');$('.outing footer button').click()}
 ok(s.money===2760&&s.friends.Настя>40,'cinema');dialog.close()
  talk('Никита');tap('Провести время');tap('Боулинг')
 for(let i=0;i<3;i++){
  tap('Бросить');await new Promise(r=>setTimeout(r,760));tap(i===2?'Итоги':'Дальше')
 }
 ok(s.friends.Никита>0,'bowling');dialog.close()
  profile();tap('Клипы')
  for(let i=0;i<reels.length;i++){
   ok($('.reels article').textContent.includes(reels[i][0]),'reel '+i)
   drawReel($('.reels canvas').getContext('2d'),i,5)
   tap('↓')
  }
  tap('♡');ok(s.likes[0],'like');tap('Домой')
  computer();ok(!dialog.textContent.includes('Видосы'),'phone videos only')
 tap('Админ');$('.admin input').value='x';tap('Войти')
 await new Promise(r=>setTimeout(r,60))
 ok($('.admin output').textContent==='Неверный пароль','login')
 editStats($('.desk main'));const a=$('.admin').querySelectorAll('input')
 a[0].value=100;a[1].value=101;a[2].value=93;tap('Применить')
 ok(!s.study&&s.money===2410,'grade limit')
 a[1].value=74;tap('Применить')
 ok(s.money===2510&&s.friends.Никита===93&&s.study===74,'admin')
 a[1].value=100;tap('Применить');dialog.close()
 begin(readSlot(0));ok(s.study===100&&!s.bribe,'admin grade reload')
 const facing=hero.root.rotation.y
  yaw+=Math.PI
  await new Promise(requestAnimationFrame)
 ok(hero.root.visible&&hero.root.rotation.y===facing&&camera.position.z<pos.z,'front view')
 keys.add('KeyW');await new Promise(requestAnimationFrame);keys.clear()
 ok(Math.cos(hero.root.rotation.y)>.99,'turn on movement')
 pos.set(2.7,0,-.5);rest();bedFrame(1,1);tap('Пукнуть');tap('Пукнуть');bedFrame(.1,2)
 ok(smell>2&&mist.visible&&pos.x===4.22,'bed')
 for(let j=0;j<7;j++)tap('Пукнуть')
 ok(!s.dirty,'bed state');tap('Пукнуть');ok(s.dirty&&!s.poop,'bed event')
 tap('Спать до');nightFrame(.7)
 ok(pos.y>1&&hero.root.rotation.x< -1.5,'sleep pose');nightFrame(4);dialog.close()
 begin(fresh());s.money=10000;street(0);pos.set(68.1,0,2.52);giftShop()
 goods.forEach((g,i)=>{if(g[6])$(`[data-add="${i}"]`).click()})
 $('#pay').click()
 for(const [,title,,name] of presents){
  enter(npcs.find(n=>n.name===name).id);talk(name);tap(title)
  ok(!s.presents[title]&&s.friends[name]>0,'gift '+title)
 }
 talk('Вова');tap('Дать 100');ok(s.friends.Вова===8,'cash gift')
 profile();tap('Сообщения');tap('Дудочка');tap('Заглянешь');ok(s.visitor,'invite');dialog.close()
 begin(fresh());console.log('Social, gifts, bed, admin controls passed')
}
window.playReel=()=>{
 for(let i=0;i<reel.length;i++){
  intro.elapsed=i*6+2
  cinema(.01)
  if($('#subtitle').textContent!==reel[i][3]||!speech)throw Error('Missing intro scene or voice')
 }
}
window.inputCheck=()=>{
 if(!gesture||gesture.pat)throw Error('Left click failed')
 gesture=null
 const n=npcs[0]
 n.root.position.set(-2.58,0,-1.15);n.body.position.set(0,0,0)
 pos.set(-2.58,0,-.12)
 n.reaction={kind:'pat',line:'…',life:10}
}
window.checkHold=()=>{
 if(!gesture?.held||gesture.target!==npcs[0])throw Error('Right button down failed')
 const g=gesture,o=g.orbit
 animateHand(.39)
 const reward=s.friends.Никита,normalYaw=yaw,normalPitch=pitch
 const angle=o.angle
 document.onmousemove({movementX:125,movementY:40})
 if(o.angle===angle||normalYaw!==yaw||normalPitch!==pitch)throw Error('Camera movement')
 canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-90}))
 if(o.radius>2.7)throw Error('Orbit zoom')
 let cut=false
 for(let i=0;i<8;i++){
  o.angle=i*Math.PI/4;o.tilt=.23
  animateHand(g.duration)
  renderOrbit(g)
  if(o.blocked.length)cut=true
  if(o.blocked.some(obj=>!obj.visible))throw Error('Objects not restored')
  if(!g.repeated||s.friends.Никита!==reward||!hero.root.visible)throw Error('Hold loop')
  for(const p of o.points){
   const screen=p.clone().project(gestureCamera)
   if(Math.max(Math.abs(screen.x),Math.abs(screen.y),Math.abs(screen.z))>1)throw Error('Outside frame')
  }
 }
 if(!cut)throw Error('Missing occluders near bunk')
}
window.checkRelease=()=>{
 if(gesture?.held)throw Error('Right button up failed')
 animateHand(.32)
 if(gesture||document.body.classList.contains('interacting'))throw Error('Stuck gesture')
 handAction(true,true);onblur()
 if(gesture)throw Error('Focus lost')
 console.log('Right click, loop, orbit, cutaway, restoration passed')
}
window.route=()=>{
 const assert=(ok,what)=>{if(!ok)throw Error(what)}
 assert(playing,'game did not start')
 assert(actions.filter(o=>o.run===rest).length===1,'beds')
 assert($('#cash').onclick===null,'money')
 assert(npcs.find(n=>n.name==='Настя').id===2,'Nastya')
 const choose=i=>dialog.querySelectorAll(':scope>button')[i].click()
 const use=(id,label)=>actions.find(o=>o.id===id&&o.label.startsWith(label)).run()
 use(6,'Выйти')
 assert(s.room===7&&s.stop===0,'street')
 use(7,'Автобус');choose(0)
 assert(s.money===450&&s.stop===1&&s.time===560,'bus')
 use(7,'Войти');assert(s.room===8,'class')
 use(8,'Пугина');choose(0)
 assert(questions.length===50,'quiz length')
 const right=()=>[...dialog.querySelectorAll(':scope>button')].find(b=>b.textContent===questions[s.deck[0]][2]).click()
 right();assert(s.study===5,'quiz');dialog.close()
 for(let i=1;i<3;i++){ask();right();dialog.close()}
 ask();assert(!dialog.open&&s.study===15&&s.answers===3,'daily cap')
 s.time=1100;university();assert(!dialog.open,'evening class')
 s.time=560;s.study=99
 s.money+=30000;university();choose(1);choose(0)
 assert(s.study===100&&s.bribe,'bribe')
 const tap=text=>[...dialog.querySelectorAll('button')].find(b=>b.textContent.includes(text)).click()
 use(8,'Выйти');profile();tap('Такси');choose(1)
 assert(s.money===200&&s.stop===2&&s.time===565,'taxi')
 use(7,'Войти');assert(s.room===9,'warehouse')
 for(let i=0;i<6;i++){use(9,'Взять коробку');use(9,'Сдать')}
 assert(s.money===800&&!s.carrying,'job')
 job(true);assert(!s.carrying&&fatigue()===90,'work cooldown')
 slots(true);choose(0);if(dialog.open)choose(0)
 assert(readSlot(1).money===800,'manual save')
 use(9,'Выйти');use(7,'Идти');choose(0)
 assert(s.stop===0&&s.money===800&&s.time===610,'foot')
 use(7,'Войти');assert(s.room===6,'home')
 startMenu();choose(1);choose(1)
 assert(s.room===9&&s.money===800,'manual load')
 assert(s.answers===3&&fatigue()===90,'save limits')
 s.time=658;job(true);assert(s.carrying==='box','box available')
 advance(2);bayFrame(2)
 assert(s.carrying==='box'&&parked()&&!waterDue(),'keep shift')
 job(false);for(let i=1;i<6;i++){job(true);job(false)}
 advance(90);job(true);assert(!s.carrying&&waterDue(),'water priority')
 for(let i=0;i<10;i++){job(true,true);assert(s.carrying==='water','water pickup');job(false)}
 assert(s.money===2600&&!waterDue()&&fatigue()===90,'water daily pay')
 s.time=1080;job(true);assert(!s.carrying,'warehouse closed')
 begin(fresh());s.full=0;assert(pace()===1.05,'hunger');bag();choose(0);assert(s.full===35,'eat')
 assert(s.friends.Настя===40,'start relationship')
 for(const [i,list] of schedules.entries()){
  for(let j=0;j<list.length;j++){
   const [x,z]=list[j],end=list[(j+1)%list.length]
   assert(!hit(x,z)&&pathTo({x,z},...end).length,`Invalid route ${i}, ${j}`)
  }
 }
 profile()
 s.time=59;s.day=2;lastTick-=750
 tick()
 assert(nightScene&&!dialog.open,'night scene')
 nightFrame(1);nightFrame(1.7);nightFrame(1.6)
 assert(s.time===480&&s.room===0&&s.report&&s.friends.Настя===30,'wake')
 choose(0)
 s.pee=s.poop=100;profile()
 assert($('#vpee').textContent==='100%','phone')
 dialog.close()
 enter(4)
 onkeydown({code:'KeyU'});updateFlow(.5)
 assert(flow.bowl&&s.pee<100&&s.pee>0&&!pools.length,'U at toilet')
 onkeyup({code:'KeyU'})
 assert(!flow&&!drops.visible,'release U')
 startFlow();updateFlow(6)
 assert(!s.pee&&s.poop===100,'pee')
 toilet();sit(1)
 assert(seated&&pos.x>14&&s.poop===100&&!dialog.open,'sit on toilet')
 sit(2.5)
 assert(!s.poop&&!seated&&pos.x===13,'poop')
 enter(0)
 const original=npcs.map(n=>n.root.position.clone())
 for(let i=0;i<6;i++)npcs[i].root.position.set(1,0,1.35)
 s.pee=50;s.friends['Никита']=20
 startFlow();updateFlow(.4);updateFlow(.1);stopFlow()
 assert(pools.length&&npcs[0].reaction?.kind==='angry'&&s.friends['Никита']===15,'floor reaction')
 assert(!npcs[2].reaction&&!npcs[5].reaction,'other rooms')
 for(const n of npcs)n.root.position.set(9,0,10)
 for(let i=0;i<6;i++){
  const n=npcs[i]
  n.reaction=null;s.room=n.id;n.root.position.set(0,0,.4)
  handAction(true);animateHand(.48)
  assert(n.reaction?.line===replies[n.i]&&n.reaction.kind==='pat',n.name+' gesture')
  if(i===0)assert(finger.visible,'poke')
  if(i===2)assert(!sleeve.visible&&hero.limbs[1].rotation.x<0,'hug')
  if(i===4)assert(fist.position.y>1.7,'head')
  if(i===5)assert(heart.visible&&s.care===s.morning,'kiss')
  const g=gesture
  for(const [angle,tilt,radius] of [[0,1.13,1.9],[Math.PI/2,-.14,3.8]]){
   Object.assign(g.orbit,{angle,tilt,radius})
   animateHand(.01);renderOrbit(g)
   for(const p of g.orbit.points){
    const projected=p.clone().project(gestureCamera)
    assert(Math.max(Math.abs(projected.x),Math.abs(projected.y),Math.abs(projected.z))<1,n.name+' framing')
   }
  }
  animateHand(2);n.reaction=null
  if(i===5){s.left=true;handAction(true);assert(!gesture&&!heart.visible,'no kiss');s.left=false}
  handAction(false);animateHand(.15)
  assert(n.reaction?.kind==='hit',n.name+' hit')
  animateHand(1);n.reaction=null;n.root.position.set(9,0,10)
 }
 npcs.forEach((n,i)=>n.root.position.copy(original[i]))
 updateFlow(40);assert(!pools.length,'dry floor')
 begin(fresh())
 s.time=1380;moveNPC(npcs[0],.04,0);assert(npcs[0].sleep,'night')
 s.time=480;moveNPC(npcs[0],.04,0);assert(!npcs[0].sleep,'morning')
 s.pee=100;advance(1);assert(s.dirty&&!s.pee,'accident')
 enter(5);bath();wash(2);assert(washing&&foam.visible,'bath')
 wash(3);assert(!washing&&!s.dirty,'clean')
 enter(0)
 s.time=719;advance(1);assert(s.visitor&&s.hits>=3&&s.hits<=6,'Dudo visit')
 walkVisitor(2,1);assert(visitor.id===6&&!s.infectAt,'entrance')
 walkVisitor(12,2);advance(45);assert(s.infected,'virus')
 pos.set(-2.65,0,-1.15);yaw=0
 const hits=s.hits
 for(let j=0;j<hits;j++){handAction(false);animateHand(.15);animateHand(1)}
 assert(!s.visitor&&s.leaving,'repel');walkVisitor(8,3);assert(!visitor.root.visible,'exit');computer();tap('Вызвать мастера');assert(!s.infected,'repair')
 s.friends.Настя=100
 for(let i=0;i<2;i++){startNight(false);nightFrame(5);choose(0)}
 assert(!s.left&&s.friends.Настя===80,'strong bond')
 s.friends.Настя=10;startNight(false);nightFrame(5);choose(0);assert(s.left,'breakup')
  function watch(i){
   assert(intro?.ending===i&&intro.shots.length===3,'film '+i)
   for(let j=0;j<3;j++){
    for(const t of [.6,3,5.6]){
     intro.elapsed=6*j+t;cinema(.01)
     assert(speech&&intro.cast[0].root.parent===intro.set&&$('#subtitle').textContent===endings[i][j][3]&&camera.position.toArray().every(Number.isFinite),'shot '+i+' '+j)
    }
   }
   $('#next').click();cinema(.01)
   assert(!intro&&dialog.open&&dialog.className==='finale','credits')
   choose(0);assert(intro.ending===i,'replay')
   $('#skip').click();assert(!intro&&s.ending===i,'skip')
  }
  startNight(false);nightFrame(5);assert(s.ending===1,'expulsion');watch(1)
 for(let i=2;i<=4;i++){
  dialog.close();begin(fresh());s.quests['Настя']=4;s.study=100;street(0)
  for(const name of Object.keys(stories))s.friends[name]=100
   assert(eligible(i),'eligible '+i);confirmEnding(i);choose(0);assert(s.ending===i,'ending '+i)
   watch(i)
 }
 dialog.close();begin(fresh())
 s.quests['Рома']=1;startMatch();playMatch(.04)
  assert(match.units.length===10,'teams');match.time=0;playMatch(.04)
  assert(stage('Рома')===2&&!match,'game over')
  tap('Сыграть ещё раз')
  assert(match?.time===60&&match.ammo===18&&match.units.every(u=>u.hp===100),'replay')
  Object.assign(s,{full:14,pee:80,joy:19});update()
  for(const text of ['Хочу есть','Хочу в туалет','Плохое настроение'])
   assert($('#condition').textContent.includes(text)&&$('#matchNeeds').textContent.includes(text),text)
  Object.assign(s,{full:76,pee:0,poop:80,joy:85});update()
  assert($('#matchNeeds').textContent==='Хочу в туалет!','toilet reminder')
  s.poop=0;update()
  assert(!$('#matchNeeds').textContent&&!$('#condition').textContent,'needs cleared')
  match.time=0;playMatch(.04);tap('На рабочий стол')
  assert(dialog.className==='desktop','desktop after replay');dialog.close()
  begin(fresh());s.money=3000
  computer()
  assert(!dialog.textContent.includes('Игры')&&$('.desk nav').children.length===8,'desktop shortcuts')
  tap('Танки');assert(pcGame.id===1&&!pcGame.live&&!$('.airChat'),'direct launch')
  $('.pcPlay footer button').click()
  tap('Интернет')
  assert(!dialog.textContent.match(/Ларёк|Новости/)&&dialog.querySelectorAll('[data-part]').length===3,'hardware shop only')
  // An old save can still contain a prepaid grocery delivery.
  s.orders.push({cart:[0,1],due:now()+60});s.money-=25
  $('[data-part="0"]').click()
  assert(s.money===2575&&!s.parts[0]&&s.orders.length===2,'pc order')
  tap('Каталог');assert($('[data-part="0"]').disabled&&streamFPS()===24,'pending upgrade')
  tap('Мои заказы');assert($('#tracking').textContent.includes('Процессор'),'shop tracking')
  dialog.close();begin(JSON.parse(localStorage.anzor3d))
  advance(59);profile();tap('Посылки')
  assert($('#tracking').textContent.includes('Осталось 1 мин.')&&!parcelBox.visible,'tracking')
  advance(1)
  assert(parcelBox.visible&&!s.groceries[1]&&!s.parts[0],'delivery before opening')
  dialog.close();pos.set(1.35,0,3.2);use(0,'Открыть посылку')
  assert(s.groceries[1]===1&&!s.parts[0],'first parcel')
  tap('Открыть следующую')
  assert(!s.orders.length&&s.parts[0]===1&&!parcelBox.visible&&streamFPS()===32,'hardware installed')
  let lastCount=0,lastIncome=0
  for(const name of ['Гонки','Танки','Хоррор']){
   computer();tap('Стрим');tap(name)
   const balance=s.money
   assert($('.airChat')&&$('.airChat').clientHeight>100&&$('.airChat').clientWidth>190,'chat layout')
   const initial=viewers(pcGame)
   assert(initial>lastCount,'returning viewers')
   lastCount=initial
   if(!s.channel.shows)assert(initial===3&&pcGame.air.users.join()===chatFriends.join(),'friends first')
   else assert(pcGame.air.users.length>3,'new users')
   for(let j=0;j<20;j++)runPCGame(pcGame,.05)
   pcGame.t=15;updateBroadcast(pcGame)
   assert(pcGame.air.log.childElementCount>1,'chat updates')
   pcGame.hp=0;runPCGame(pcGame,.05)
   assert(s.money>balance&&s.audience>0,'stream '+name)
   assert(s.money-balance>lastIncome,'income grows')
   lastIncome=s.money-balance
   tap('Сыграть ещё раз');assert(pcGame.t===0,'replay '+name)
   $('.pcPlay footer button').click();dialog.close()
  }
  const savedChannel=JSON.stringify(s.channel)
  begin(JSON.parse(localStorage.anzor3d))
  assert(JSON.stringify(s.channel)===savedChannel,'channel persists')
  const sampleGame={t:15,score:1},normalOnline=viewers(sampleGame)
  s.parts=[4,4,4]
  assert(streamFPS()===120&&viewers(sampleGame)>normalOnline,'high FPS attracts viewers')
  s.parts=[1,0,0];s.day+=5
  assert(viewers(sampleGame)<normalOnline,'inactive channel')
  s.day-=5
  const baseline=JSON.stringify(s)
  function compareStream(daysOff,level){
   s=JSON.parse(baseline)
   s.day+=daysOff;s.parts=[level,level,level]
   const game={live:true,t:30,score:3}
   const online=viewers(game),balance=s.money
   settleStream(game,true)
   const payout=s.money-balance
   console.log(`Stream comparison: ${daysOff} days off, ${streamFPS()} FPS, ${online} viewers, ${payout} RUB`)
   return {online,payout}
  }
  const inactive=compareStream(5,0),regular=compareStream(0,0),upgraded=compareStream(0,4)
  for(const field of ['online','payout'])assert(inactive[field]<regular[field]&&regular[field]<upgraded[field],'stream activity and upgrades: '+field)
  s=JSON.parse(baseline)
  const beforeStream=s.money
  computer();tap('Стрим');tap('CS');playMatch(.05)
  assert(match.live&&$('.airChat')&&$('.airChat p'),'live CS')
  match.time=0;match.units[5].hp=0;playMatch(.05)
  assert(s.money>beforeStream&&dialog.textContent.includes('Доход'),'CS payment')
  tap('Сыграть ещё раз');assert(match.live,'CS live replay');stopMatch()
  const afterStream=s.money
  computer();tap('Стрим');tap('Гонки')
  dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',cancelable:true}))
  assert(!pcGame&&!dialog.open&&s.money===afterStream,'Escape cancels stream without menu')
  computer();tap('CS')
  dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',cancelable:true}))
  assert(!match&&!dialog.open,'Escape exits CS without menu')
  startPCGame(0,true);pcGame.hp=0;runPCGame(pcGame,.05)
  assert(s.money===afterStream,'short stream')
  startPCGame(0,false);pcGame.score=13;pcGame.bots.push({x:220,y:549});runPCGame(pcGame,.05)
  assert(!pcGame&&dialog.textContent.includes('Победа'),'race finish')
  startPCGame(1,false);pcGame.score=7;pcGame.bots.push({x:520,y:250,reload:1})
  pcGame.fire=true
  for(let i=0;i<8&&pcGame;i++)runPCGame(pcGame,.05)
  assert(!pcGame&&dialog.textContent.includes('Победа'),'tank shot')
  startPCGame(2,false)
  for(const key of pcGame.pickups){pcGame.p={...key};runPCGame(pcGame,.05)}
  pcGame.p={x:75,y:75};runPCGame(pcGame,.05)
  assert(!pcGame&&dialog.textContent.includes('Победа')&&s.money===afterStream,'maze finish')
  dialog.close()
  console.log('PC orders, delivery, upgrades, games and streams passed')
  begin(fresh())
 settings()
 $('#resolution').value=1280;$('#resolution').dispatchEvent(new Event('change'))
 assert(canvas.width===1280&&JSON.parse(localStorage.anzorSettings).resolution===1280,'resolution')
 $('#resolution').value=1920;$('#resolution').dispatchEvent(new Event('change'));dialog.close()
 onkeydown({code:'F1',preventDefault(){}});assert(document.documentElement.classList.contains('clean'),'hide hints')
 onkeydown({code:'F1',preventDefault(){}})
 begin(fresh());s.money=12000
 for(const [idx,name] of Object.keys(stories).entries()){
  enter(npcs.find(n=>n.name===name).id)
  talk(name);choose(0)
  assert(stage(name)===1,name+' start')
  if(name==='Никита'){javaTask();choose(1)}
  else if(name==='Рома'){
    computer();tap('CS')
    for(let j=0;j<12&&match;j++)playMatch(.05)
    if(match){match.time=0;playMatch(.05)}
   assert(!match,'timed match');dialog.close()
   }else if(name==='Настя'){street(0);profile();tap('Фото с Настей')}
  else{talk(name);choose(0);choose(0)}
  assert(stage(name)===2,name+' task')
  street(0);pos.set(68.1,0,2.52);giftShop()
  if(!idx){
   $('[data-add="0"]').click();dialog.close();giftShop()
   assert($('#pay').disabled,'cart cleared')
  }
  $(`[data-add="${foods.length+idx}"]`).click();$('#pay').click()
  enter(npcs.find(n=>n.name===name).id);talk(name);choose(0)
  assert(stage(name)===3,name+' gift')
  if(name==='Настя'){
    talk(name);tap('Поболтать');advance(61);talk(name);tap('Поболтать')
  }
  talk(name);choose(0);dialog.close()
  assert(stage(name)===4,name+' completed')
 }
 for(let i=0;i<foods.length;i++)s.groceries[i]=4
 for(const [name,list] of Object.entries(chapters)){
  for(let j=0;j<3;j++){
   const q=list[j],pt=missionPoints.find(p=>p.name===name&&p.j===j)
   talk(name);choose(0)
   assert(chapter(name)===j*3+1&&nextMission(name).includes(q.label),'start: '+q.title)
   enter(pt.id);showMissions()
   assert(pt.g.visible&&!hit(pt.action.x,pt.action.z),'waypoint: '+q.title)
   if(q.task.food!=null){
    const i=q.task.food;s.groceries[i]=0;pt.action.run()
    assert(chapter(name)===j*3+1,'inventory check');s.groceries[i]=4
   }
   const balance=s.money
   pt.action.run()
   if(Array.isArray(q.task)){
    const answer=i=>[...dialog.querySelectorAll('button')].find(b=>b.textContent===q.task[i]).click()
    answer(2);assert(chapter(name)===j*3+1,'wrong answer');pt.action.run();answer(1)
   }
   if(q.task==='win'){tap('CS');match.units[5].hp=0;match.time=0;playMatch(.1);dialog.close()}
   if(q.task==='repay')assert(!s.debt&&s.money===balance-400,'repayment')
   assert(chapter(name)===j*3+2,'task: '+q.title)
   talk(name);choose(0);assert(dialog.textContent.includes(q.reply),'reply '+name);dialog.close()
   assert(chapter(name)===j*3+3,'finish: '+q.title)
  }
 }
 assert(completedCount()===21,'all missions')
 slots(true);choose(0);if(dialog.open)choose(0)
 begin(fresh());slots(false);choose(1)
 assert(stage('Настя')===4&&stage('Рома')===4,'quest load')
  talk('Настя');choose(0);choose(0);assert(s.ending===2,'wedding');finishIntro()
 dialog.close();begin(fresh())
 s=fresh();initDay()
 const activities=[]
 for(let n of npcs){
  for(let i=0;i<180;i++)moveNPC(n,.04,i*.04)
  activities.push(n.status)
 }
 for(let m=1;m<=205;m++){
  s.time=540+m
  for(const n of npcs)for(let f=0;f<15;f++){
   moveNPC(n,.05,f*.05)
    if(n.inClass)assert(n.id===8&&n.interact.id===8&&atLecture(n.name),'classroom')
    else assert(!hit(n.root.position.x,n.root.position.z),n.name+' столкновение')
    if(n.i===6)assert(n.id===2,'Настя вышла из комнаты')
  }
 }
 const students=npcs.filter(n=>classSeats[n.name])
 assert(students.length===3&&students.every(n=>n.inClass),'class attendance')
 enter(8)
 for(const n of students){
  assert(n.status.includes('14:00')&&n.root.position.x>110,'desk '+n.name)
  n.interact.run();assert(dialog.open&&speech?.name===n.name,'class dialogue');dialog.close()
 }
 enter(0);thread('Вова');tap('Ты где?')
 assert($('.reply').textContent.includes('14:00'),'phone class');dialog.close()
 s.time=839;begin(JSON.parse(JSON.stringify(s)))
 assert(students.every(n=>n.inClass),'class after loading')
 s.time=840
 for(const n of students){
  moveNPC(n,.04,1)
  assert(!n.inClass&&n.id===6&&n.path.length&&n.interact.id===6,'home from class '+n.name)
 }
 console.log('Lecture schedule, phone, return and save passed')
 s=fresh();initDay()
 enter(0)
 const visited=[]
 function walk(x,z,id){
  const start=pos.clone(),n=Math.ceil(Math.hypot(x-start.x,z-start.z)*20)
  for(let i=1;i<=n;i++){
   pos.x=start.x+(x-start.x)*i/n;pos.z=start.z+(z-start.z)*i/n
   if(hit(pos.x,pos.z))throw Error(`Blocked: ${pos.x},${pos.z}`)
  }
  if(zone(x,z)!==id)throw Error('Wrong room')
  visited.push(rooms[id])
 }
 walk(0,9,3);walk(-10.4,9,6);walk(-10.4,1.35,2)
 walk(-10.4,9,6);walk(0,9,3);walk(0,10.6,3);walk(10.04,10.6,3);walk(10.04,1.35,1)
 walk(10.04,7,3);walk(13.45,7,4);walk(10.04,7,3);walk(10.04,11,3);walk(13.45,11,5)
 walk(10.04,11,3);walk(0,11,3);walk(0,1.35,0)
 return {visited,activities}
}

let audio,stepAt=0,washing=null,visitor,screen,foam
function sound(freq=460,duration=.09,type='sine',end=freq*1.3,level=.1){
 if(!prefs.volume||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 wave.type=type;wave.frequency.value=freq;wave.frequency.exponentialRampToValueAtTime(end,t+duration)
 gain.gain.value=level*prefs.volume/100;gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 wave.connect(gain);gain.connect(audio.destination);wave.start();wave.stop(t+duration)
}
document.addEventListener('click',e=>{if(e.target.closest('button'))sound()})
function applyPrefs(){
 document.documentElement.classList.toggle('clean',!prefs.hints)
 try{localStorage.anzorSettings=JSON.stringify(prefs)}catch{}
 resize()
}
function settings(){
 panel('Настройки',`<div class="options">Разрешение рендера<select id="resolution">${[1280,1600,1920,2560,3840].map(w=>`<option value="${w}">${w} × ${w*9/16}</option>`).join('')}</select>
  ${[['volume','Эффекты и музыка',0,100,1],['voices','Голоса',0,100,1],['eye','Высота глаз, м',1.45,2.1,.05],['fov','Угол обзора, °',50,90,1]].map(([key,title,min,max,step])=>`<label>${title} <b id="${key}Out">${prefs[key]}</b><input type="range" id="${key}" min="${min}" max="${max}" step="${step}" value="${prefs[key]}"></label>`).join('')}
 <label><input id="tips" type="checkbox" ${prefs.hints?'checked':''}> Подсказки • F1</label></div>`,[])
 $('#resolution').value=prefs.resolution
 $('#resolution').onchange=e=>{prefs.resolution=+e.target.value;applyPrefs()}
 for(let key of ['volume','voices','eye','fov'])$('#'+key).oninput=e=>{
  prefs[key]=+e.target.value;$('#'+key+'Out').textContent=prefs[key];applyPrefs()
   if(key==='volume')sound(660)
   if(key==='voices'&&speech)speech.player.volume=prefs.voices/100
  }
 $('#voices').onchange=()=>say('Никита',friendLines[6])
 $('#tips').onchange=e=>{prefs.hints=e.target.checked;applyPrefs()}
 if(!playing)for(let b of [dialog.querySelector('h2 button'),dialog.lastElementChild])b.onclick=()=>{dialog.close();startMenu()}
}
const stories={
 Никита:['Первый релиз','Я пишу на Java приложение для учёта долгов. В тесте сравнения строк ошибка. Посмотришь?','Исправь сравнение строк на ноутбуке Никиты.','Механическая клавиатура',370,'Сборка прошла! Теперь Вова сможет вести учёт долгов.'],
 Рома:['Пятый игрок','Я в CS с детства. Сегодня у нас четвёрка, нужен пятый. Запускай матч на своём ПК!','Доиграй матч 5 на 5 с Ромой на ПК Анзора.','Коврик для мыши',190,'Отлично сыгрались. В следующем турнире ты в основе!'],
 Даня:['Звонок без сценария','Хочу позвать Леру на свидание. Уже полчаса репетирую. Помоги подобрать слова.','Порепетируй с Даней приглашение для Леры.','Букет для Леры',230,'Лера согласилась! С меня пицца.'],
 Вова:['Последний экспресс','Ставка не зашла. Опять должен денег. Как я это Никите объясню?','Помоги Вове отказаться от новой ставки и вернуть 300 ₽.','Блокнот расходов',110,'Записал долги. Сегодня никаких ставок. Спасибо, брат!'],
 Руслан:['Железный Довакин','Между подходами гоняю в Skyrim. Спорим, ты не знаешь, куда меня отправили после Хелгена?','Ответь на вопрос Руслана про Skyrim.','Кружка с драконом',240,'Теперь у меня в зале собственный артефакт. На следующую тренировку вместе!'],
 Настя:['Наш первый альбом','Помнишь, как мы познакомились? Хочу сохранить это лето. Давай сделаем снимок у остановки.','На улице у общежития выбери «Фото с Настей» в телефоне.','Альбом для фотографий',320,'Наша первая фотография! Давай пообещаем друг другу, что не потеряем её.']
}
const stage=name=>s.quests[name]||0
const sleeping=()=>s.time>=1380||s.time<480
function objectiveFor(name){
 const q=stories[name]
 if(name!=='Настя'&&stage(name)===4)return nextMission(name)
 if(name==='Настя'&&s.left)return 'Настя ушла к Дане.'
 return ['Поговори с персонажем.',q[2],s.gifts[name]?`Подари: ${q[3]}.`:`Купи в ларьке: ${q[3]} • ${q[4]} ₽.`,name==='Настя'?'Дружба 60 и свидание в диалоге.':'Вернись и заверши разговор.','Завершено'][stage(name)]
}
function journal(){
 panel('Дневник',`<div class="diary"><p>${s.study>=100?'Учёба завершена. На улице открой телефон → «Выбрать будущее».':`Учёба: ${s.study}/100. Следующий верный ответ нужен до 08:00 дня ${s.lastStudy+4}, иначе отчисление.`}</p>
 <p>${s.left?'Настя теперь с Даней.':`Настя • ${s.friends.Настя}/100 • ${s.care===s.morning?'внимание сегодня уделено':'поговори или подари подарок'}. Без внимания −10 за день. При нуле и двух днях без внимания она уйдёт к Дане.`}</p>
 <p>${scheduleInfo()}</p>
 ${Object.entries(stories).map(([name,q])=>`<section><b>${name} • ${q[0]}</b><br>${objectiveFor(name)}</section>`).join('')}</div>`,[])
}
function bond(name,amount){
 s.friends[name]=clamp((s.friends[name]||0)+amount)
 if(name==='Настя'&&!s.left){s.care=s.morning;s.missed=0}
 save()
}
function progress(name,next,msg){
 s.quests[name]=next;bond(name,next===4?25:8);sound(540,.35,'triangle',1150)
 toast(msg||objectiveFor(name))
}
function talk(name){
 if(sleeping())return toast(name+' спит до 08:00')
 if(s.dirty)return remark(name,friendLines[2])
 if(name==='Настя'&&s.left){panel(name,breakup,[]);return voicePanel(name,breakup)}
 const q=stories[name],k=stage(name),f=s.friends[name]||0
 const opts=[]
 if(k===4&&name!=='Настя')missionButtons(name,opts)
 if(k===0)opts.push(['Начать • '+q[0],()=>progress(name,1)])
 if(k===1&&['Вова','Руслан','Даня'].includes(name))opts.push(['Помочь • '+q[0],()=>challenge(name)])
 if(k===1&&name==='Никита'&&s.room===0&&Math.hypot(pos.x+2.53,pos.z-2.4)<2)opts.push(['Открыть ноутбук',javaTask])
 if(s.gifts[name])opts.push(['Подарить • '+q[3],()=>{
  if(name==='Настя'&&s.left)return
   s.gifts[name]--;bond(name,15)
   say(name,friendLines[0])
  if(stage(name)===2)progress(name,3);else toast(`${name}: «Спасибо!» • Дружба ${s.friends[name]}`)
 }])
 if(k===3)opts.push([name==='Настя'?'Свидание • нужно 60 дружбы':'Завершить историю',()=>{
  if(name==='Настя'&&(s.left||f<60))return toast('Сначала укрепи отношения')
   progress(name,4,q[5]);panel(q[0],q[5]+'<p>История завершена • +25 дружбы</p>',[])
   voicePanel(name,q[5])
 }])
 if(name==='Настя'&&k===4)opts.push(['Предложить пожениться',()=>confirmEnding(2)])
 function chat(v,t){
  if(s.left&&name==='Настя')return
  if(spend(`${name} • Дружба ${Math.min(100,f+v)}`,t,-2,v,0,name)){
   bond(name,v)
   const list=banter[name],index=s.ready['line'+name]||0
   remark(name,list[index%list.length]);s.ready['line'+name]=index+1;save()
  }
 }
 opts.push(['Поболтать',()=>chat(6,15)],[name==='Настя'?'Пригласить на свидание':'Провести время',()=>outings(name)])
 if(name==='Руслан'&&gymTime()&&s.trained!==s.day)opts.push(['Пойти в качалку • 45 мин',trainWithRuslan])
 if(name!=='Настя'&&partyTime()&&s.room===3)opts.push(['Танцевать вместе',joinParty])
 giftOptions(name,opts)
 const relationship=name==='Настя'?'Твоя девушка • ':name==='Вова'?`Долг ${s.debt} ₽ • `:''
  panel(name,`${relationship}Дружба: ${f}/100<p>— ${k===4&&name==='Настя'?q[5]:k===0?q[1]:objectiveFor(name)}</p>`,opts)
 const mission=activeChapter(name)
 const line=k===4&&name!=='Настя'?(mission?(chapter(name)%3===2?friendLines[4]:mission.dialogue):friendLines[6]):[q[1],q[2],friendLines[4],friendLines[5],q[5]][k]
 voicePanel(name,line)
}
function challenge(name){
 const [text,yes,no]={
  Даня:['Что сказать Лере?','«Хочешь вместе сходить на концерт?»','«Я уже всё решил за тебя».'],
  Руслан:['Куда ведёт первая дорога из Хелгена в Skyrim?','В Ривервуд','В Солитьюд'],
  Вова:[`Вова должен ${s.debt} ₽ и хочет поставить ещё тысячу.`,'Вернуть 300 ₽ за Вову и удалить приложение','Предложить отыграться']
 }[name]
 panel(stories[name][0],text,[[yes,()=>{
  if(name==='Вова'){if(s.money<300)return toast('Нужно 300 ₽');s.money-=300;s.debt=Math.max(0,s.debt-300);update()}
  progress(name,2)
 }],[no,()=>toast('Не получилось. Попробуй ещё раз.')]])
}
function javaTask(){
 if(stage('Никита')!==1)return toast('Личный ноутбук Никиты • Java')
 panel('Тест не проходит','Как в Java сравнить содержимое двух непустых строк a и b?',[
  ['a == b',()=>toast('Так сравниваются ссылки.')],['a.equals(b)',()=>progress('Никита',2)]])
}
function photo(){
 if(!s.left&&stage('Настя')===1&&s.stop===0){
  sound(1200,.13,'square',160)
  progress('Настя',2,'Снимок готов! Теперь нужен альбом.')
 }
}
function kiosk(){
 const shopfront=group(room,8.1,0,4.52);shopfront.rotation.y=Math.PI
 box(shopfront,teal,0,1.42,0,4.25,2.84,2.38,.08)
 box(shopfront,navy,0,1.73,1.2,3.8,1.51,.06)
 box(shopfront,light,0,1.03,1.43,4.21,.13,.61)
 for(let j=0;j<11;j++)box(shopfront,j%2?'#f05742':white,(j-5)*.416,2.78,1.41,.42,.27,1.03,.04)
 for(let j=-2;j<=2;j++){
  box(shopfront,j%2?gold:'#f481ae',j*.69,1.37,1.36,.51,.55,.42,.04)
  box(shopfront,white,j*.69,1.37,1.58,.08,.56,.035)
 }
 box(shopfront,caption('ЕДА И ПОДАРКИ','#a42f59'),0,3.43,1,3.62,.92,.1)
 obstacle(8.1,4.52,4.35,2.88,true)
 action(8.1,2.94,'Ларёк • Еда и подарки',giftShop)
}
function personalPC(){
 const p=group(room,-2.72,0,-3.22)
 box(p,wood,0,.92,0,1.98,.12,.91)
 for(let x of [-.84,.84])box(p,light,x,.46,0,.12,.92,.86)
 box(p,dark,0,1.42,0,.14,.95,.1)
 box(p,navy,0,1.62,0,1.48,.91,.11,.05)
 screen=box(p,caption('АНЗОР',teal),0,1.62,.061,1.36,.77,.02)
 box(p,dark,0,1.01,.31,.89,.06,.24)
 obstacle(-2.72,-3.22,2,.97)
  visitor=person(4);scene.add(visitor.root);visitor.root.position.set(-2.65,0,-2.15);visitor.root.rotation.y=Math.PI
 const badge=group(visitor.root,0,2.24,0);badge.rotation.y=Math.PI
 box(badge,caption('ДУДОЧКА','#a0327c'),0,0,0,1.56,.41,.035)
 box( visitor.head,'#942a8f',0,.38,0,.91,.22,.85,.105)
 visitor.root.visible=false;visitor.id=0
 action(-2.72,-2.38,'Личный ПК Анзора',computer)
}
function computer(){
  if(s.visitor&&s.infectAt)return toast('Дудочка занял компьютер')
  desktop()
}
const finals=[
 null,
  ['Отчислен • Год в сапогах','Пугина подписала приказ об отчислении. Вместо следующей пары Анзора ждала утренняя поверка.'],
 ['Шаурма в Сергиевом Посаде','Свадьба отгремела. Анзор разучился говорить Насте «нет». Они переехали в Сергиев Посад, где он теперь крутит шаурму и отдаёт ей всю зарплату.'],
 ['Смена в Тольятти','В зачётке 100 баллов. Анзор уехал в Тольятти и получил место на заводе LADA. Скоро с конвейера сойдёт его первая машина.'],
 ['Из общаги в бизнес','Никита написал платформу, Руслан занялся поставками, Вова свёл бюджет, Рома собрал команду. Вместе с друзьями Анзор построил бизнес-империю.']
]
function eligible(i){
 if(i===2)return !s.left&&stage('Настя')===4
 return s.room===7&&s.study===100&&(i===3||i===4&&['Никита','Руслан','Вова','Рома'].every(n=>s.friends[n]>=100))
}
function future(){
 panel('После универа','Для завода нужны 100 баллов. Для бизнеса ещё и дружба 100 с Никитой, Русланом, Вовой и Ромой.',[3,4].map(i=>[(eligible(i)?'':'🔒 ')+finals[i][0],()=>confirmEnding(i)]))
}
function confirmEnding(i){
 if(!eligible(i))return toast('Условия пока не выполнены')
 panel('Финальный выбор','Эта сцена завершит игру. Ручные сохранения останутся.',[['Подтвердить',()=>{if(eligible(i))endGame(i)}]])
}
function endGame(i){
 interrupt()
  s.ending=i;save();document.exitPointerLock();sound(i<3?350:520,1,'triangle',i<3?90:1400)
  opening(i)
}
function credits(i){
 document.body.className='starting'
  dialog.className='finale'
  dialog.innerHTML=`<small>${i<3?'ПЛОХАЯ':'ХОРОШАЯ'} КОНЦОВКА • ${i} / 4</small><h2>${finals[i][0]}</h2><p>${finals[i][1]}</p><button>Посмотреть ещё раз</button><button>Главное меню</button>`
  dialog.querySelector('button').onclick=()=>opening(i)
  dialog.lastElementChild.onclick=()=>{dialog.close();startMenu()}
 dialog.showModal()
}
function interrupt(){
  silence()
  pcGame=null
 if(match)stopMatch()
 if(dialog.open)dialog.close()
 keys.clear();dx=dz=0;clearGesture();flow=seated=washing=null
 drops.visible=sleeve.visible=false;hero.limbs[3].visible=true;hero.head.rotation.x=0
 if(foam)foam.visible=false
}
function progression(passOut,minutes){
 if(passOut)return startNight(true)
 if(s.pee>=100||s.poop>=100){
  s.dirty=s.poop>=100?'Обосрался':'Обоссался'
  if(s.poop>=100)s.poop=0
  if(s.pee>=100)s.pee=0
  s.joy=clamp(s.joy-25);sound(270,.4,'sawtooth',70)
  toast(s.dirty+'! Счастье −25. Иди в ванную.')
 }
 checkSchedule()
 if(s.visitor&&s.infectAt&&!s.infected&&now()>=s.infectAt){s.infected=true;toast('Дудочка заразил ПК!')}
}
const beds=[[0,-4.22,1.18],[0,-4.22,2.78],[1,6.18,1.18],[1,6.18,2.78],[1,14.62,1.18],[2,-14.62,1.18]]
function sleepNPC(n,t){
 const [id,x,y]=beds[n.i-1]
 if(sleeping()){
  n.sleep=true;n.id=id;n.status='Спит';n.reaction=null
  n.root.position.set(x,y,.06);n.root.rotation.set(-Math.PI/2,0,0)
  n.body.position.set(0,0,.013*Math.sin(t*2));n.body.rotation.z=0
  n.root.children[1].visible=false
  n.limbs.forEach(o=>o.rotation.x=0)
  n.book.visible=n.cup.visible=false;n.weights.forEach(w=>w.visible=false)
  n.interact.id=-1;n.tag.querySelector('small').textContent='Спит • Zzz'
  return true
 }
 if(n.sleep){
  n.sleep=false;n.stop=null;n.status=null;n.root.rotation.set(0,0,0)
  n.root.children[1].visible=true
  n.root.position.set(centers[id]+(n.i%2?1:-1),0,.8)
 }
 return false
}
function bath(){
 if(washing||flow||seated||s.room!==5||pos.y>0)return
 washing={from:pos.clone(),elapsed:0}
 keys.clear();sound(780,.85,'triangle',230)
 if(!foam){
  foam=group(scene,14.63,.88,11)
  for(let i=0;i<38;i++)ball(foam,i%3?white:'#b4f7ff',rand()-.5,rand()*.16,rand()*2.36-1.18,.09+rand()*.1)
 }
 foam.visible=true
}
function wash(dt){
 if(!washing)return
 const t=washing.elapsed+=dt,k=T.MathUtils.smoothstep(t,0,.65)*(1-T.MathUtils.smoothstep(t,3.3,4))
 pos.copy(washing.from).lerp(new T.Vector3(14.63,.24,11),k)
 hero.root.visible=true;hero.root.rotation.y=-Math.PI/2
 for(let i of [1,3])hero.limbs[i].rotation.x=k*(-1.9+.68*Math.sin(t*10+i))
 hero.head.rotation.x=k*.19
 foam.children.forEach((b,i)=>b.position.y=.12+.098*Math.sin(t*5+i))
 camera.position.set(12.23,2.34,12.41);camera.lookAt(14.5,1.14,11)
 if(t>=4){
  washing=null;foam.visible=false;hero.head.rotation.x=0;s.dirty=''
  s.joy=clamp(s.joy+8);update();toast('Чистота! Счастье +8');sound(700,.39)
 }
}
const staffList=[]
function staff(id){
 const teacher=id===8,n=person(teacher?6:1,!teacher)
 room.add(n.root);n.root.position.set(teacher?1.13:0,0,teacher?-5.22:-4.68)
 n.root.scale.setScalar(1.13)
 if(teacher){
  for(let k of [-1,1])mesh(n.head,new T.TorusGeometry(.117,.015,8,24),dark,k*.15,-.06,.342)
  box(n.head,dark,0,-.06,.34,.08,.019,.02)
  ball(n.head,brown,0,.48,-.22,.25)
  box(n.body,navy,0,.72,.01,.58,.59,.48,.12)
 }else{
  ball(n.head,gold,0,.34,0,.49,.33,.44)
  box(n.head,gold,0,.28,.26,.92,.09,.65,.04)
  box(n.body,'#ff732a',0,.76,0,.59,.58,.46,.09)
  for(let k of [-1,1])box(n.body,white,k*.16,.79,.237,.064,.47,.02)
   action(-2.2,-4.18,'Начальник Коля',()=>{
    const line=!openHours()?foreman.closed:s.dirty?foreman.dirty:fatigue()?foreman.wait:waterDue()?foreman.water:parked()?foreman.finish:foreman.boxes
    panel('Начальник Коля',`— ${line}<p>${jobText()}</p><small>08:00–18:00 • 6 коробок — 600 ₽ • 10 бутылей — 1 200 ₽ • отдых 90 минут</small>`,[])
    voicePanel('Коля',line)
   })
  n.root.position.x=-2.2;n.root.position.z=-5.36
 }
 const label=group(n.root,0,2.32,0)
 box(label,caption(teacher?'ПУГИНА Л. В.':'НАЧАЛЬНИК КОЛЯ',teacher?'#912e52':navy),0,0,0,2.43,.57,.047)
 obstacle(n.root.position.x,n.root.position.z,.68,.64)
 staffList.push({n,id})
}
let lastTaunt=0
function taunt(){
 if(speech||clock.elapsedTime-lastTaunt<9||fatigue())return
 lastTaunt=clock.elapsedTime
 remark('Коля',s.dirty?foreman.dirty:foreman.jokes[Math.floor(Math.random()*foreman.jokes.length)])
 sound(125,.16,'triangle',73)
}
function worldEvents(t,walking){
 if(walking&&pos.y===0&&t>stepAt){stepAt=t+(keys.has('ShiftLeft')?.26:.39);sound(105,.1,'triangle',47,.075)}
 screen.material.color.set(s.infected?'#ff5362':'#ffffff')
 for(const {n,id} of staffList)if(id===s.room){
  const p=n.root.getWorldPosition(new T.Vector3())
  n.root.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z)
  n.limbs[1].rotation.x=-1.24+.61*Math.sin(t*3)
 }
 if(s.room===9&&openHours()&&!dialog.open&&t-lastTaunt>19)taunt()
 if(s.dirty&&!sleeping())for(const n of npcs){
  if(n.id!==s.room||n.root.position.distanceTo(pos)>4||n.mockUntil>t||n.reaction)continue
  n.mockUntil=t+18
  reaction(n,s.dirty+'! Бегом мыться!','angry',-2)
 }
}

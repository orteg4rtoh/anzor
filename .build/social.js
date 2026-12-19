function tile(parent,pic,label,fn){
 const b=document.createElement('button')
 b.innerHTML=`<i>${pic}</i><span>${label}</span>`
 b.onclick=()=>{dialog.close();fn()}
 parent.append(b)
}
function device(html,back){
 panel('<span id="mobileTime"></span>',html+'<nav class="dock"></nav>',[])
 dialog.lastElementChild.remove()
 dialog.className='phone'
 if(back)tile($('.dock'),'‹','Назад',back)
 tile($('.dock'),'○','Домой',profile)
 refreshPhone()
}
const banter={
 Никита:['Я тут написал сортировку носков на Java. Теперь бы их найти.','Хочу проехать всю страну в одном купе. Только я, поезд и конструктор.'],
 Рома:['Только что взял раунд один в троих. А ты где?','Скинул бы тебе аниме, но там 600 серий. На выходные хватит.'],
 Руслан:['Сегодня ноги. Завтра, видимо, никуда не пойду.','Зашёл в Skyrim на пять минут. Уже рассвет.'],
 Даня:['Лера написала «ясно». У меня плохое предчувствие.','Думаю, куда Леру сводить. Цветы в прошлый раз зашли.'],
 Вова:['Удалил приложение со ставками. Теперь смотрю, как другие проигрывают.','Если Коля спросит, я ищу подработку.'],
 Настя:['Скучаю. Сегодня мимо цветочного шла, там уже тюльпаны!','Хочу куда-нибудь выбраться вдвоём. А ты?']
}
function contacts(){
 device('<h3>Сообщения</h3><section class="contacts"></section>',profile)
 for(const name of [...Object.keys(banter),'Коля','Дудочка'])
  tile($('.contacts'),name[0],name,()=>thread(name))
}
function deliveryReply(){
 if(!openHours())return foreman.closed
 if(!s.delivery||s.truckDay===s.day)return 'Сегодня только коробки. Шесть штук носишь, я 600 даю.'
 if(s.shift==='box')return parked()?foreman.finish:'Ты коробки закончи. Вода в 11:00 будет.'
 return parked()?foreman.water:'Вода в 11:00 будет. Пока машина нет, коробки носи.'
}
function thread(name){
 const log=s.chats[name]??=[]
 device(`<h3>${name}</h3><section class="thread">${log.map(([q,a,time])=>`<small>${time}</small><div>${q}</div><div class="reply">${a}</div>`).join('')}</section><section class="quick"></section>`,contacts)
 const history=$('.thread')
 history.scrollTop=history.scrollHeight
 function ask(label,answer,after){
  tile($('.quick'),'↗',label,()=>{
   const reply=answer()
   log.push([label,reply,`День ${s.day} · ${format()}`])
   if(log.length>12)log.shift()
   save();sound(780,.15)
   if(after&&reply==='Давай! Куда пойдём?')after()
   else thread(name)
  })
 }
 if(name==='Коля'){
  ask('Что сегодня разгружаем?',deliveryReply)
  ask('Когда можно на смену?',()=>fatigue()?`Ты ещё ${fatigue()} мин. отдыхай. Потом приходи.`:'Восемь утра приходи. Шесть вечера я склад закрываю.')
  return
 }
 if(name==='Дудочка'){
  ask('Когда хочешь прийти?',()=>s.leaving?'Я уже ухожу!':s.visitor?s.infectAt?'Я за твоим компом.':'Уже иду по общаге.':s.infected?'Разберись пока с компом.':s.lastVisit===s.morning||s.time>=1380||s.time<60?'Сегодня уже был. Давай завтра.':`Зайду сегодня в ${atTime(s.visitTime)}. Будешь дома?`)
  ask('Заглянешь сейчас?',()=>{
   if(s.visitor||s.leaving)return 'Я ещё в общаге!'
   if(s.infected||sleeping())return 'Давай в другой раз.'
   visit();return 'Открывай, я у входа.'
  })
  return
 }
 const partner=name==='Настя'
 const unavailable=()=>partner&&s.left?'Я теперь с Даней.':sleeping()?'Давай утром…':''
 function answer(where){
  if(unavailable())return unavailable()
  const n=npcs.find(n=>n.name===name)
  if(n.inTransit)return 'Еду на учёбу. В 12:00 у нас пара.'
  if(atLecture(name))return s.room===8?'Я за партой рядом с тобой!':'Я в универе, у Пугиной на паре до 14:00.'
  if(n.id===s.room)return partner?'Я же рядом, обернись ❤️':'Ты долбоёб? Я же рядом стою!'
  if(where)return `${rooms[n.id]}. ${n.status||'Отдыхаю'}.`
  if(!(s.ready['sms'+name]>now())){s.ready['sms'+name]=now()+90;bond(name,2)}
  return banter[name][log.filter(l=>l[0]==='Как дела?').length%2]
 }
 ask('Как дела?',()=>answer(false))
 ask('Ты где?',()=>answer(true))
 ask(partner?'Пойдём на свидание?':'Проведём время вместе?',()=>unavailable()||(atLecture(name)?'У меня пара до 14:00. Давай после учёбы.':'Давай! Куда пойдём?'),()=>outings(name))
}
function outings(name){
 const date=name==='Настя'
 device(`<h3>${date?'Свидание':name+' • Встреча'}</h3><p>${name}: «Куда пойдём?»</p><p>На руках: ${s.money} ₽</p><section class="quick"></section><p id="reason"></p>`,()=>thread(name))
 for(const [pic,label,price,mins,play] of [['🎳','Боулинг',350,60,bowling],['🎬','Кино',240,90,movies]]){
  tile($('.quick'),pic,`${label} • ${price} ₽ за двоих · ${mins} мин`,()=>{
   if(classSeats[name]&&s.time<840&&s.time+mins>720){outings(name);$('#reason').textContent='У меня пара с 12:00 до 14:00. Давай позже.';return}
   const why=s.money<price?'Не хватает денег':s.dirty?'Сначала в ванную':s.carrying?'Сначала сдай груз':sleeping()||s.time+mins>1380?'Уже поздно, давай завтра.':date&&s.left?'Настя ушла к Дане':''
   if(why){outings(name);$('#reason').textContent=why;return}
   s.money-=price;if(!advance(mins))return
   if(date)bond(name,0)
   play(name)
  })
 }
}
function result(name,line,points){
 bond(name,points);s.joy=clamp(s.joy+12);update()
 panel('Вечер вместе',`${name}: «${line}»<p>Дружба: ${s.friends[name]}/100</p>`,[])
}
function showGame(title,body){
 panel(title,body,[])
 dialog.className='outing'
 dialog.lastElementChild.remove()
}
function bowling(name){
 let score=0,rival=0,round=0
 showGame('Неон • Боулинг',`<header></header><section class="lane"><div class="pins">${Array.from({length:10},(_,i)=>`<i style="left:${50+[-18,-6,6,18,-12,0,12,-6,6,0][i]}%;top:${8+Math.floor((i+1)/4)*6}%"></i>`).join('')}</div><b></b></section><footer><button>Бросить</button></footer>`)
 const el=$('.lane'),ball=el.querySelector('b'),btn=$('.outing footer button')
 function next(){
  $('.outing header').textContent=`${round+1} / 3     •     Анзор  ${score} : ${rival}  ${name}`
  el.classList.remove('roll')
  ball.style.left=''
  for(const pin of el.querySelectorAll('i'))pin.style.opacity=1
  btn.disabled=false;btn.textContent='Бросить'
 }
 function roll(){
  if(btn.disabled)return
  btn.disabled=true
  const x=(ball.getBoundingClientRect().left+ball.offsetWidth/2-el.getBoundingClientRect().left)/el.clientWidth
  const hit=Math.max(0,10-Math.round(Math.abs(x-.5)*27)),other=4+Math.floor(Math.random()*6)
  score+=hit;rival+=other;round++
  ball.style.left=x*100+'%';el.classList.add('roll');sound(120,.6,'triangle',300)
  setTimeout(()=>{
   if(!el.isConnected||!dialog.open)return
   for(const [i,pin] of [...el.querySelectorAll('i')].sort((a,b)=>Math.abs(parseFloat(a.style.left)-x*100)-Math.abs(parseFloat(b.style.left)-x*100)).entries())if(i<hit)pin.style.opacity=0
   sound(hit?560:190,.18)
   $('.outing header').textContent=`Анзор +${hit}   •   ${name} +${other}   |   ${score} : ${rival}`
   btn.disabled=false;btn.textContent=round===3?'Итоги':'Дальше'
   btn.onclick=()=>{
    if(round<3){next();btn.onclick=roll;return}
    const lost=score<rival
    result(name,lost?'Победа за мной! Реванш на следующей неделе?':score===rival?'Ничья! Надо повторить.':'Ну ты и снайпер!',lost&&name==='Настя'?21:13)
   }
  },680)
 }
 next();btn.onclick=roll
}
function movies(name){
 const scenes=[['🚂','Ночной экспресс',['🎈','🚂','🚲']],['🦊','Лис из будущего',['🐈','🐺','🦊']],['🌙','Побег на Луну',['🌙','☀️','⭐']]]
 let correct=0,i=0
 function scene(){
  const [symbol,title,items]=scenes[i]
  const order=[...items].sort(()=>Math.random()-.5)
  showGame('Кино • '+title,`<div class="filmstrip">${order.join('　')}</div><footer><button>Что было в кадре?</button></footer>`)
  $('.outing footer button').onclick=()=>{
   const slot=Math.floor(Math.random()*3)
   $('.filmstrip').textContent=order.map((v,j)=>j===slot?'❓':v).join('　')
   const bar=$('.outing footer');bar.replaceChildren()
   for(const item of items)tile(bar,item,'',()=>{
    if(order[slot]===item){correct++;sound(910,.17)}else sound(130,.2)
    if(++i<scenes.length)scene()
    else result(name,correct===3?'Ты даже мелочи замечаешь!':'Хорошо, что мы выбрались вместе.',9+correct*3)
   })
  }
 }
 scene()
}
function launchMatch(live=false){
 if(s.infected||s.visitor&&s.infectAt)return computer()
 if(sleeping())return toast('Рома уже спит')
 startMatch(live)
}
function desktop(live=false){
 showGame('Анзор  /  Рабочий стол',`<div class="desk"><nav class="apps"></nav><main><strong>${format()}</strong><br>День ${s.day}</main></div><footer>◆　Общага OS　　 •　　 Анзор　　 •　　 ${s.money} ₽</footer>`)
 dialog.className='desktop'
 const nav=$('.desk nav')
 if(s.infected){
  const pane=$('.desk main')
  tile(nav,'🔐','Админ',adminLogin)
  pane.innerHTML='<h3>⚠ Обнаружен вирус</h3><p>Игры и стримы заблокированы</p>'
  tile(pane,'🛠','Вызвать мастера • 400 ₽',()=>{
   if(s.money<400)return toast('Не хватает денег')
   s.money-=400;s.infected=false;update();toast('ПК снова работает')
  })
  return
 }
 for(const [id,title] of ['Гонки','Танки','Хоррор','CS • Рома'].entries()){
  tile(nav,icon(gameIcons[id],32),title,()=>id===3?launchMatch(live):startPCGame(id,live))
  nav.lastChild.title=pcTitles[id]||'Песчаный квартал'
 }
 tile(nav,icon(Radio,30),live?'Стрим: вкл.':'Стрим',()=>desktop(!live))
 tile(nav,icon(ShoppingBag,30),'Интернет-магазин',webHome)
 tile(nav,icon(Monitor,30),'Мой ПК',hardware)
 tile(nav,icon(LockKeyhole,28),'Админ',adminLogin)
 $('.desk').classList.toggle('readyLive',live)
 $('.desk main').insertAdjacentHTML('beforeend',`<section class="channelCard">
  <header>${icon(Radio,20)} ${live?'Эфир готов':'Канал Анзора'}</header>
  <div>Подписчики <b>${s.audience}</b></div><div>Эфиры <b>${s.channel.shows}</b></div>
  <div>Заработано <b>${s.channel.revenue} ₽</b></div><div>Качество <b>${streamFPS()} FPS</b></div>
  <small>${live?'Запусти игру с рабочего стола. Для выплаты закончи партию длиной от 10 секунд.':'Для эфира нажми «Стрим», затем открой игру.'}</small>
  ${live?`<small>${hasFans()?'Чем чаще эфиры, тем больше зрителей.':'Первый эфир увидят только друзья.'} Esc отменяет эфир.</small>`:''}
 </section>`)
}
function adminLogin(){
 desktop()
 const pane=$('.desk main')
 pane.innerHTML='<form class="admin"><h3>Доступ администратора</h3><input type="password" maxlength="80" autocomplete="off" placeholder="Пароль" required><button>Войти</button><output></output></form>'
 const form=pane.querySelector('form'),input=form.querySelector('input')
 input.focus()
 form.onsubmit=async e=>{
  e.preventDefault()
  const bytes=new TextEncoder().encode(input.value)
  input.value=''
  const digest=await crypto.subtle.digest('SHA-256',bytes)
  if(!dialog.open||!form.isConnected)return
  if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!=='a1b0bfed9d5d8a36ed647dcf809b7cde86bddd8b6bb33b0dd753cd73f08fe81e'){
   form.querySelector('output').textContent='Неверный пароль';return
  }
  editStats(pane)
 }
}
function editStats(pane){
 const names=Object.keys(stories)
 pane.innerHTML=`<form class="admin"><h3>Администратор</h3>
 <label>Выдать ₽<input type="number" value="0" min="0" max="9999999" required></label>
 <label>Учёба / 100<input type="number" min="0" max="100" required value="${s.study}"></label>
 ${names.map(name=>`<label>${name}<input type="number" min="0" max="100" required value="${s.friends[name]||0}"></label>`).join('')}
 <button>Применить</button><output></output></form>`
 const form=pane.querySelector('form')
 form.onsubmit=e=>{
  e.preventDefault()
  if(!form.checkValidity()||!form.isConnected||!dialog.open)return
  const [cash,grade,...ratings]=form.querySelectorAll('input')
  if(grade.valueAsNumber!==s.study){
   s.study=grade.valueAsNumber
   s.adminGrade=s.study===100
   s.lastStudy=s.morning
  }
  s.money+=cash.valueAsNumber;s.granted=(s.granted||0)+cash.valueAsNumber
  cash.value=0
  names.forEach((name,i)=>{
   const value=ratings[i].valueAsNumber
   if(name==='Настя'&&value>0&&value!==(s.friends[name]||0)){s.left=false;s.missed=0}
   s.friends[name]=value
  })
  update()
  $('.desktop footer').textContent=`◆　Общага OS　　 •　　 Анзор　　 •　　 ${s.money} ₽`
  form.querySelector('output').textContent='Сохранено'
 }
}

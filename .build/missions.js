// Title, dialogue, destination, x/z, on-site interaction, completion line.
const chapters={
 Никита:[
  ['Сбой терминала','В ларьке чек на треть больше нужного. Посмотри, как касса считает скидку.','Улица',69.5,1.65,'Проверить терминал',['В Java int price = 120; price -= price / 4; Что на чеке?','90','30','96'],'Теперь кассир не будет брать лишнее.'],
  ['Пропавший коммит','На кухне я записал на салфетке номер сборки. Найди её и проверь тесты.','Кухня',.62,8.36,'Найти салфетку',['На салфетке: int a = 4; int b = a++; Какое значение у b?','4','5','3'],'Нашёл! Зря я ругал сервер.'],
  ['Релиз к полуночи','Помоги запустить первую версию приложения на своём компьютере.','Комната Анзора',-1.42,-1.92,'Выпустить приложение',['Выбери порядок выпуска программы.','Сборка → тесты → публикация','Публикация → сборка → тесты','Удалить исходники'],'Ноль ошибок. В титрах теперь и твоё имя.']
 ],
 Рома:[
  ['Резервный паёк','Вечером играем турнир. Принеси две порции лапши, чтобы не отвлекаться.','Кухня',.84,10.64,'Заварить две лапши',{food:7,count:2},'Запас на овертайм есть!'],
  ['Разбор раунда','Даня нашёл старую доску в коридоре. Давай разберём на ней наш выход на точку.','Коридор',-12.72,10.89,'Разобрать тактику',['Остались вдвоём против одного. Как заходить?','Одновременно с двух сторон','По одному','Обоим остаться на старте'],'Вот теперь мы играем как команда.'],
  ['Решающий матч','Мы в финале. Выиграй матч со мной на своём ПК.','Комната Анзора',-1.42,-1.92,'Сыграть финал','win','Кубок наш! Ставлю его между мониторами.']
 ],
 Вова:[
  ['До зарплаты','У меня сто рублей до пятницы. Помоги составить список еды и не залезть в долги.','Улица',66.31,1.85,'Сверить цены',['Как купить больше сытости на 100 ₽?','Лапша и кефир','Один сэндвич','Один круассан'],'Впервые за месяц осталась мелочь.'],
  ['Стоп-ставка','Мне опять прислали «верный прогноз». Помоги отключить уведомления на телефоне.','Комната Руслана',12.23,1.3,'Отключить рассылку',['Сообщение: «Гарантируем выигрыш!» Что делаем?','Блокируем отправителя','Берём кредит','Ставим последние деньги'],'Хоть ночь без этих сообщений.'],
  ['Без долгов','Я накопил почти всю сумму. Помоги отложить последние 400 ₽ и закрыть долг.','Коридор',-8,10.8,'Внести 400 ₽','repay','Перевод прошёл! В этот раз попробую жить без ставок.']
 ],
 Руслан:[
  ['Завтрак Довакина','На тренировку нужны два банана. Возьми в ларьке и приготовь мне перекус на кухне.','Кухня',6.9,10.85,'Приготовить перекус',{food:10,count:2},'Здоровье восстановлено. Теперь за железо!'],
  ['Путь на Высокий Хротгар','Давай проверим выносливость. Добеги от комнаты до дальней стены коридора за 22 секунды.','Коридор',-14.4,7.3,'Коснуться финиша','run','Вот это скорость! Будто крик применил.'],
  ['Голос гор','Найди в моей комнате тетрадь с рунами и вспомни мой любимый крик.','Комната Руслана',8.4,-1.65,'Прочитать руны',['Какой крик в Skyrim отбрасывает врагов?','Фус Ро Да','Вихревой рывок','Чистое небо'],'Наконец-то нашёл напарника для викторины!']
 ],
 Даня:[
  ['Свидание на кухне','Лера согласилась поужинать. Купи пиццу и шоколад, накроем на двоих.','Кухня',5.51,10.55,'Накрыть на двоих','dinner','Она оценила сюрприз. Спасибо!'],
  ['Потерянный билет','Выпали билеты на концерт. Последний раз доставал их возле автобуса.','Улица',55.04,-3.18,'Проверить билеты',['На билетах ряд 8, места 14 и 15. Что берём?','Оба билета восьмого ряда','Два билета из разных рядов','Только один билет'],'Успели до начала концерта!'],
  ['Последний звонок','Я забыл поздравить Леру с днём рождения. Найди мою открытку в комнате и допиши её.','Комната Руслана',12.22,2.4,'Подписать открытку',['Что написать от имени Дани?','Прости, что забыл. Хочу исправиться.','Ты сама не напомнила','Перешли это десяти друзьям'],'Пора мне самому учиться говорить такие вещи.']
 ]
}
for(const name of Object.keys(chapters))chapters[name]=chapters[name].map(
 ([title,dialogue,place,x,z,label,task,reply])=>({title,dialogue,place,x,z,label,task,reply}))
const chapter=name=>s.chapters[name]||0
const completedCount=()=>Object.keys(stories).reduce((sum,name)=>sum+(stage(name)===4?1:0)+Math.floor(chapter(name)/3),0)
const activeChapter=name=>chapters[name]?.[Math.floor(chapter(name)/3)]
let raceDeadline=0
function nextMission(name){
 const q=activeChapter(name)
 if(!q)return 'Все 4 миссии завершены!'
 const state=chapter(name)%3
 return `${Math.floor(chapter(name)/3)+2}/4 • ${q.title}<br>${state===2?'Вернись к персонажу за наградой.':state===0?q.dialogue:q.place+' • '+q.label+'. '+q.dialogue}`
}
function missionButtons(name,opts){
 const q=activeChapter(name)
 if(!q)return
 const state=chapter(name)%3
 if(!state)opts.push(['Начать • '+q.title,()=>{
  s.chapters[name]=chapter(name)+1;save()
  if(q.task==='run')raceDeadline=clock.elapsedTime+22
  toast(`${q.place} • ${q.label}`)
 }])
 if(state===1&&q.task==='run')opts.push(['Начать забег заново',()=>{raceDeadline=clock.elapsedTime+22;toast('У тебя 22 секунды!')}])
 if(state===2)opts.push(['Завершить • '+q.title,()=>{
  s.chapters[name]++;bond(name,15);s.joy=clamp(s.joy+8);update()
  panel(q.title,`— ${q.reply}<p>+15 дружбы • +8 счастья</p>`,[])
  voicePanel(name,q.reply)
 }])
}
function achieved(name){
 if(chapter(name)%3!==1)return
 s.chapters[name]++;save();sound(430,.28,'triangle',830)
 toast('Готово! Вернись к персонажу: '+name)
}
function doMission(name){
 if(chapter(name)%3!==1)return
 const {task,place,title}=activeChapter(name)
 if(name==='Никита'&&place===rooms[0]&&(s.infected||s.visitor&&s.infectAt))return computer()
 if(Array.isArray(task)){
  const [text,correct,...wrong]=task
  return panel(title,text,mix([correct,...wrong]).map(x=>[x,()=>x===correct?achieved(name):toast('Не вышло. Попробуй ещё раз!')]))
 }
 if(task==='win')return computer()
 if(task==='run'&&clock.elapsedTime>raceDeadline)return toast('Время вышло. Вернись к Руслану за новым стартом.')
 if(task==='repay'){
  if(s.money<400)return toast('Нужно ещё '+(400-s.money)+' ₽')
  s.money-=400;s.debt=0
 }
 if(task==='dinner'||task.food!=null){
  const needed=task==='dinner'?[[4,1],[6,1]]:[[task.food,task.count]]
  for(const [i,n] of needed)if(!(s.groceries[i]>=n))return toast(`Купи в ларьке: ${foods[i][1]} × ${n}`)
  for(const [i,n] of needed)s.groceries[i]-=n
 }
 achieved(name);update()
}
const missionPoints=[]
function setupMissions(){
 for(const [name,list] of Object.entries(chapters))for(let j=0;j<list.length;j++){
  const {place,x,z,label}=list[j],id=rooms.indexOf(place)
  const g=group(scene,x,.06,z)
  const color=new T.MeshBasicMaterial({color:'#d076ff'})
  mesh(g,new T.TorusGeometry(.5,.05,8,36),color,0,0,0).rotation.x=Math.PI/2
  const flag=box(g,caption(name,'#823e9d'),0,2.05,0,1.28,.34,.05)
  const action={x,z,id:-1,label,run:()=>doMission(name)}
  actions.push(action);missionPoints.push({g,flag,action,name,id,j})
 }
}
function showMissions(){
 if(chapter('Руслан')===4&&raceDeadline>clock.elapsedTime){
  $('#objective').hidden=false
  $('#objective').textContent=`Забег • ${Math.ceil(raceDeadline-clock.elapsedTime)} с • Финиш в коридоре у выхода`
 }
 for(const {g,flag,action,name,id,j} of missionPoints){
  g.visible=s.room===id&&chapter(name)===j*3+1
  action.id=g.visible?id:-1
  if(g.visible){flag.quaternion.copy(camera.quaternion);flag.position.y=2+.09*Math.sin(clock.elapsedTime*3)}
 }
}

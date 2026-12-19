import {CarFront,Crosshair,Ghost,Shield,Radio,ShoppingBag,Monitor,LockKeyhole,Cpu,MemoryStick,Fan,Eye} from 'lucide'
const gameIcons=[CarFront,Crosshair,Ghost,Shield]
const hasFans=()=>s.channel.shows>0||s.audience>0
// Quality of Anzor's fictional video feed, independent of the player's hardware.
const streamFPS=(parts=s.parts)=>24+parts.reduce((fps,level,i)=>fps+level*components[i][3],0)
function recentActivity(){
 return s.channel.activity*Math.pow(.65,Math.max(0,s.day-s.channel.last-1))
}
function viewers(g){
 if(!hasFans())return 3
 const regulars=Math.sqrt(s.audience)*1.6+recentActivity()
 const discovery=Math.floor(g.t/8)+Math.min(g.score,5)
 return 3+Math.ceil((regulars+discovery)*(.6+streamFPS()/60))
}
const chatFriends=['Никита','Настя','Руслан']
const chatNames=['pixel_kot','Лёха_на_паре','kira.exe','Макс','Тапок42','Луна','gg_sonya','Дядя_Чай','Тимур','mari.zip','Физрук','Байт','Даша','NEON','Сырок','no_scope']
const chatColors=['#87eae1','#ff98be','#ffd181','#b9acff','#85caff','#a2e68a']
const generalChat=['Анзор, привет!','Ещё катку?','Чат, вы тут?','ахахахаха','Ого 👀','Давай, ты можешь!','Красиво!','Я за чаем, не расходиться','Вот это момент','Можно в клипы?','Кто тоже с общаги?']
const gameChat=[
 ['Держи полосу!','Какие тут закаты…','Левее, левее!','Газ в пол!','Машины всё быстрее 😳'],
 ['Не стой на месте!','Танк справа?','Броня выдержит','Вот это калибр','Уходи от снарядов!'],
 ['У меня свет включён, а страшно','Что за звук?!','Ключи не забудь','Она за тобой…','Я зажмурилась'],
 ['Рома, прикрой!','Патроны проверь','На точку Б!','Слышишь шаги?','Команда мечты']
]
function startBroadcast(g,canvas){
 dialog.classList.add('broadcast')
 const wrap=document.createElement('div')
 wrap.className='airLayout'
 canvas.before(wrap);wrap.append(canvas)
 wrap.insertAdjacentHTML('beforeend',`<aside class="airChat">
  <header><b>● В ЭФИРЕ</b><span>${icon(Eye,16)} <output></output></span></header>
  <section>Чат трансляции <em>${streamFPS()} FPS</em></section>
  <div role="log" aria-live="polite"></div><small></small></aside>`)
 const users=[...chatFriends]
 if(hasFans())users.push(...chatNames.slice(0,Math.min(chatNames.length,viewers(g)-3)))
 g.air={users,next:0,last:-1,previous:'',log:wrap.querySelector('[role=log]'),online:wrap.querySelector('output'),timer:wrap.querySelector('small')}
 updateBroadcast(g)
}
function updateBroadcast(g){
 const air=g.air,count=viewers(g)
 if(air.online.value!==String(count))air.online.value=String(count)
 const remaining=Math.ceil(10-g.t)
 const status=remaining>0?`До монетизации: ${remaining} с`:'✓ Доход после партии'
 if(air.timer.textContent!==status)air.timer.textContent=status
 if(g.t<air.next)return
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 const first=air.last<0
 const speaker=first?(hasFans()?3:0):(air.last+1+Math.floor(Math.random()*(air.users.length-1)))%air.users.length
 let text=first?(hasFans()?'О, снова в эфире!':'Настя и Руслан тут, мы тебя видим!'):pick((Math.random()<.54?gameChat[g.id]:generalChat).filter(x=>x!==air.previous))
 if(!first&&speaker===0&&streamFPS()>=48)text='Картинка теперь такая плавная!'
 const line=document.createElement('p'),author=document.createElement('b')
 author.textContent=air.users[speaker]+': '
 author.style.color=chatColors[speaker%chatColors.length]
 line.append(author,text);air.log.append(line)
 if(air.log.childElementCount>40)air.log.firstChild.remove()
 air.log.scrollTop=air.log.scrollHeight
 air.last=speaker;air.previous=text
 air.next=g.t+(.8+Math.random()*.85)*(.55+5/(count+1))
}
function settleStream(g,won){
 if(!g.live)return ''
 if(g.t<10)return '<p>Эфир короче 10 секунд • без выплаты</p>'
 const count=viewers(g),channel=s.channel
 const income=Math.round(count*(1+g.t/25)*(won?1.5:1))
 const followers=Math.max(1,Math.ceil(Math.sqrt(count)*g.t/45))+(won?1:0)
 channel.activity=Math.min(75,recentActivity()+1+g.t/20)
 channel.shows++;channel.seconds+=Math.round(g.t);channel.last=s.day;channel.revenue+=income
 s.audience+=followers;s.money+=income;s.earned+=income
 return `<p>Эфир №${channel.shows} • ${Math.floor(g.t)} с • ${streamFPS()} FPS<br>Зрители: ${count} • Подписчики +${followers}<br>Доход: ${income} ₽</p>`
}

const components=[
 ['Процессор',['2 ядра','4 ядра','8 ядер','12 ядер','16 ядер'],400,8],
 ['Видеокарта',['Встроенная','Nova 6 ГБ','Nova 12 ГБ','Nova 16 ГБ','Nova 24 ГБ'],600,12],
 ['Оперативная память',['4 ГБ','8 ГБ','16 ГБ','32 ГБ','64 ГБ'],250,4]
]
let parcelBox,parcelAction
function setupParcel(){
 parcelBox=group(room,1.35,0,3.98)
 box(parcelBox,'#c78149',0,.32,0,.92,.64,.76,.035)
 box(parcelBox,'#faca78',0,.325,0,.16,.655,.77)
 box(parcelBox,caption('АНЗОР','#254075'),0,.33,-.39,.62,.21,.012).rotation.y=Math.PI
 parcelBox.visible=false
 parcelAction={x:1.35,z:3.98,id:-1,label:'Открыть посылку',run:unpack}
 actions.push(parcelAction)
}
const delivered=o=>o.due<=now()
function syncParcels(){
 const count=s.orders?.filter(delivered).length||0
 if(count&&!parcelBox.visible)sound(690,.26,'triangle',1040)
 parcelBox.visible=count>0
 parcelAction.id=count?0:-1
 if($('#tracking'))$('#tracking').textContent=orderStatus()
 return count?`📦 У двери в комнате Анзора: ${count} • E`:''
}
function orderName(o){
 if(o.cart)return o.cart.flatMap((n,i)=>n?[goods[i][1]+' × '+n]:[]).join(', ')
 return components[o.part][0]+' • '+components[o.part][1][o.level]
}
function orderStatus(){
 return s.orders.map(o=>`${orderName(o)}\n${delivered(o)?'У двери в комнате Анзора':`Осталось ${o.due-now()} мин.`}`).join('\n\n')||'Заказов пока нет.'
}
function trackOrders(){
 device('<h3>📦 Посылки</h3><div id="tracking" class="sheet"></div><p>Подойди к коробке у двери в своей комнате и нажми E.</p>')
 $('#tracking').textContent=orderStatus()
}
function unpack(){
 if(s.room!==0||Math.hypot(pos.x-parcelAction.x,pos.z-parcelAction.z)>1.6)return
 const i=s.orders.findIndex(delivered)
 if(i<0)return
 const [o]=s.orders.splice(i,1)
 if(o.cart)receiveGoods(o.cart)
 else s.parts[o.part]=o.level
 update();sound(470,.32,'triangle',920)
 panel('📦 Посылка открыта',orderName(o)+`<p>${o.cart?'Покупки в рюкзаке.':`Деталь установлена. Качество эфира: ${streamFPS()} FPS.`}</p>`,s.orders.some(delivered)?[['Открыть следующую',unpack]]:[])
}
function orderPC(part){
 if(pcBlocked())return computer()
 const level=s.parts[part]+1,price=components[part][2]*level
 if(!components[part][1][level]||s.money<price||s.orders.some(o=>o.part===part))return webHome()
 const order={part,level,due:now()+60}
 s.money-=price;s.orders.push(order);update()
 techWindow('Заказ оформлен',`<article><h3>${orderName(order)} • ${price} ₽</h3>Через час посылка будет у двери в комнате Анзора. Нажми E у коробки, чтобы установить деталь.</article>`)
}
const pcBlocked=()=>s.infected||s.visitor&&s.infectAt
function techWindow(title,content){
 if(pcBlocked())return computer()
 showGame('Техномир / '+title,`<nav><button>Каталог</button><button>Мой ПК</button><button>Мои заказы (${s.orders.length})</button><b>${s.money} ₽</b></nav>
 ${content}<footer><span>Доставка в комнату за 60 игровых минут</span><button>На рабочий стол</button></footer>`)
 dialog.className='tech'
 const pages=[webHome,hardware,()=>techWindow('Мои заказы',`<article id="tracking">${orderStatus()}</article>`),computer]
 dialog.querySelectorAll('nav button,footer button').forEach((b,i)=>{
  b.onclick=()=>pages[i]()
  if(b.textContent.startsWith(title))b.className='selected'
 })
}
function webHome(){techCatalog(false)}
function hardware(){
 techCatalog(true)
}
function techCatalog(installed){
 const cards=components.map(([title,models,base,boost],i)=>{
  const level=s.parts[i],price=base*(level+1),pending=s.orders.some(o=>o.part===i)
  const max=level===models.length-1
  const label=pending?'В доставке':max?'Максимум':price>s.money?`Не хватает ${price-s.money} ₽`:`Заказать • ${price} ₽`
  return `<article>${icon([Cpu,Fan,MemoryStick][i],48)}<small>${title}</small>
   <h3>${models[installed||max?level:level+1]}</h3>
   ${installed?`Уровень ${level} / ${models.length-1}<p>Вклад в эфир: +${boost*level} FPS</p>`:
   `Сейчас: ${models[level]}<p>${max?'Полностью улучшено':`+${boost} FPS • ${price} ₽`}</p>
   <button data-part="${i}" ${pending||max||price>s.money?'disabled':''}>${label}</button>`}</article>`
 }).join('')
 techWindow(installed?'Мой ПК':'Каталог',`<header><strong>${streamFPS()} FPS</strong><span>Качество стрима Анзора<br>Плавнее эфир → больше зрителей → выше доход</span></header>
  <main>${cards}</main>`)
 for(const b of dialog.querySelectorAll('[data-part]'))b.onclick=()=>orderPC(Number(b.dataset.part))
}

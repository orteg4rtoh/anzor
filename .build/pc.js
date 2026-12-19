const components=[
 ['Процессор',['2 ядра','4 ядра','8 ядер'],400,'+4 зрителя за уровень'],
 ['Видеокарта',['Встроенная','Nova 6 ГБ','Nova 12 ГБ'],600,'+25% дохода за уровень'],
 ['Оперативная память',['4 ГБ','8 ГБ','16 ГБ'],250,'+1 подписчик за каждый завершённый стрим за уровень']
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
 panel('📦 Посылка открыта',orderName(o)+`<p>${o.cart?'Покупки в рюкзаке.':'Деталь установлена в ПК.'}</p>`,s.orders.some(delivered)?[['Открыть следующую',unpack]]:[])
}
function orderPC(items,price){
 if(pcBlocked())return computer()
 if(s.money<price)return toast('Не хватает денег')
 if(items.part!=null&&(s.parts[items.part]+1!==items.level||s.orders.some(o=>o.part===items.part)))return hardware()
 const order={...items,due:now()+60}
 s.money-=price;s.orders.push(order);update()
 panel('Заказ оформлен',`${orderName(order)}<p>Оплачено: ${price} ₽. Через час посылка будет у двери в комнате Анзора. Отслеживание: F → Посылки.</p>`,[['В интернет',webHome],['На рабочий стол',computer]])
}
const pcBlocked=()=>s.infected||s.visitor&&s.infectAt
function webHome(){
 if(pcBlocked())return computer()
 panel('🌐 Интернет',`Общага.net • ${s.money} ₽<p>Доставка всех заказов в комнату за 60 игровых минут.</p>`,[
  ['🛒 Ларёк • еда и подарки',()=>storeCart(true)],['🖥️ Техномир • комплектующие',hardware],
  ['📦 Мои заказы',()=>{
   panel('Доставка','<div id="tracking"></div>',[['В интернет',webHome]])
   $('#tracking').textContent=orderStatus()
  }],
  ['📰 Новости общаги',()=>panel('Общага сегодня',scheduleInfo(),[['В интернет',webHome]])],
  ['На рабочий стол',computer]])
}
function hardware(){
 if(pcBlocked())return computer()
 const buy=[]
 const info=components.map(([title,models,base,bonus],i)=>{
  const level=s.parts[i],price=base*(level+1),pending=s.orders.some(o=>o.part===i)
  if(level<2&&!pending&&s.money>=price)buy.push([`Заказать: ${title} • ${models[level+1]} — ${price} ₽`,()=>orderPC({part:i,level:level+1},price)])
  return `<p>${title}: ${models[level]}<br><small>${bonus}<br>${pending?'📦 Заказ оформлен':level===2?'Максимальный уровень':`Далее: ${models[level+1]} • ${price} ₽`}</small></p>`
 }).join('')
 panel('Техномир • Мой ПК',`${s.money} ₽ • Доставка за час. Установка при распаковке.${info}`,[...buy,['В интернет',webHome],['На рабочий стол',computer]])
}

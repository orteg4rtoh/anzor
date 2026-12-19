const foods=[
 ['🥪','Сэндвич',80,35,3],['🍎','Яблоко',25,12,2],['🥛','Кефир',45,18,3],
 ['🌯','Шаурма',160,70,9],['🍕','Кусок пиццы',90,38,7],['🥟','Пельмени',135,60,6],
 ['🍫','Шоколад',65,15,12],['🍜','Лапша',55,27,2],['🍔','Бургер',120,48,8],
 ['🥐','Круассан',70,26,6],['🍌','Банан',30,14,2],['🍣','Роллы',210,82,12]
]
const presents=[
 ['🧱','Набор LEGO',320,'Никита','Давай соберём прямо сейчас!'],
 ['🚂','Модель поезда',250,'Никита','Да это же тот самый паровоз из моего детства!'],
 ['🎧','Игровые наушники',380,'Рома','Теперь даже шаги на другом конце карты услышу.'],
 ['🎴','Аниме-фигурка',230,'Рома','Поставлю рядом с монитором!'],
 ['⚔️','Карта Skyrim',190,'Руслан','Повешу над кроватью. Вот здесь я впервые встретил дракона!'],
 ['🏋️','Пара гантелей',360,'Руслан','То, что надо. Страхуешь?'],
 ['🌷','Тюльпаны',180,'Настя','Ты запомнил мои любимые цветы…'],
 ['🌹','Красные розы',290,'Настя','Какие красивые! Сейчас найду вазу.'],
 ['🎁','Духи для Дани',260,'Даня','Ну как, мне идёт этот аромат?'],
 ['💝','Подвеска для Леры',210,'Даня','Ты меня спас! У нас вечером свидание.']
]
const goods=[...foods,...Object.entries(stories).map(([name,q],i)=>[['⌨️','🖱️','💐','📒','🍺','📔'][i],q[3],q[4],0,0,name]),...presents.map(([icon,title,cost,name])=>[icon,title,cost,0,0,name,true])]
function giftOptions(name,opts){
 for(const [,title,,who,reply] of presents)if(name===who&&s.presents[title])opts.push(['Подарить • '+title,()=>{
  s.presents[title]--;bond(name,16);remark(name,reply)
 }])
 if(name==='Вова')for(const sum of [100,300])opts.push([`Дать ${sum} ₽`,()=>{
  if(s.money<sum)return toast('Не хватает денег')
  s.money-=sum;s.debt=Math.max(0,s.debt-sum);bond(name,sum===100?8:18);update();remark(name,vovaThanks)
 }])
}
function bag(){
 const contents=foods.flatMap(([img,title,price,full,happy],i)=>{
  const qty=s.groceries[i]||0
  if(!qty)return []
  return [[`${img} ${title} × ${qty} • +${full}`,()=>{
   if(!s.groceries[i])return
   s.groceries[i]--;spend(`${title} • сытость +${full}`,0,full,happy)
  }]]
 })
 const gifts=Object.entries(s.gifts).filter(([,v])=>v).map(([k,v])=>stories[k][3]+' × '+v)
 for(const [title,n] of Object.entries(s.presents))if(n)gifts.push(title+' × '+n)
 panel('Рюкзак',`Сытость: ${Math.round(s.full)}%<p>${contents.length?'Выбери еду для перекуса.':'Еды нет. Ларёк находится на улице рядом со входом.'}</p>`+(gifts.length?'Подарки: '+gifts.join(', '):''),contents)
}
function giftShop(){
 if(s.room!==7||Math.hypot(pos.x-68.1,pos.z-2.94)>1.65)return toast('Подойди к ларьку на улице')
 storeCart(false)
}
function receiveGoods(cart){
 for(const [i,n] of cart.entries())if(n){
  const [,title,,,,name,present]=goods[i]
  const stock=present?s.presents:name?s.gifts:s.groceries
  const key=present?title:name||i
  stock[key]=(stock[key]||0)+n
 }
}
function storeCart(online){
 const cart=goods.map(()=>0)
 panel(online?'Ларёк.рф • Доставка за час':'Ларёк',`<div class="store"><main></main><aside><strong>Корзина</strong><div id="items"></div><footer></footer></aside></div>`,online?[['В интернет',webHome]]:[])
 dialog.className='market'
 const total=()=>cart.reduce((sum,n,i)=>sum+n*goods[i][2],0)
 function renderCart(){
  $('#items').innerHTML=cart.map((n,i)=>n?`<div>${goods[i][0]} ${goods[i][1]}<div class="row"><button data-sub="${i}">−</button>${n}<button data-add="${i}">+</button><b>${goods[i][2]*n} ₽</b></div></div>`:'').join('')||'<p>Пока пусто</p>'
  $('.market footer').innerHTML=`На руках: ${s.money} ₽<br>Итого: ${total()} ₽<button id="pay" ${!total()||total()>s.money?'disabled':''}>${total()>s.money?'Не хватает денег':'Оплатить'}</button><small>При выходе корзина очищается.</small>`
  $('#pay').onclick=()=>{
   const sum=total()
   if(!sum||sum>s.money)return
   if(online)return orderPC({cart},sum)
   if(s.room!==7)return
   receiveGoods(cart)
   s.money-=sum;dialog.close();update();sound(780,.25);toast(`Покупки в рюкзаке • −${sum} ₽`)
  }
 }
 $('.market main').innerHTML=goods.map(([img,title,price,full,happy,name],i)=>`<button data-add="${i}"><span>${img}</span>${title}<small>${name?'Для: '+name:`Сытость +${full} • Счастье +${happy}`}</small><b>＋ ${price} ₽</b></button>`).join('')
 $('.store').onclick=e=>{
  const b=e.target.closest('button')
  if(!b||b.id==='pay')return
  if(b.dataset.add!=null)cart[b.dataset.add]++
  else if(b.dataset.sub!=null)cart[b.dataset.sub]--
  renderCart()
 }
 renderCart()
}

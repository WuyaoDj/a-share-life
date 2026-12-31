'use strict'
// Food and toys are stored in the save. Clothing, property, supplies and
// furniture are views of their original owners, so trading never leaves a spare key.
const meals={
 rice:{name:'海苔饭团',pic:'rice',fill:30,e:6,m:2,price:9,desc:'油纸包着的早饭，盯盘时一只手也能吃。'},
 egg:{name:'泡面加蛋',pic:'ramen',fill:38,e:18,m:-2,desc:'熟悉的出租屋味道，便宜又顶饿。'},
 box:{name:'一份热盖饭',pic:'bento',fill:56,e:28,m:3,h:2,desc:'饭盒一开，红烧肉的香味飘满了屋。'},
 pot:{name:'自热小火锅',pic:'hotpot',fill:74,e:18,m:24,desc:'咕嘟咕嘟，今天先把烦恼涮掉。'},
 cake:{name:'桂花糕',pic:'cake',fill:18,e:5,m:12,price:19,desc:'一口软糯，心里也跟着甜了。'},
 onion:{name:'葱油拌面',pic:'ramen',fill:46,e:30,m:5,desc:'上海面馆打包的面，葱油单独装。'},
 croaker:{name:'黄鱼面',pic:'fishBowl',fill:68,e:50,h:5,m:15,desc:'阿岚多加了个荷包蛋。'},
 bass:{name:'清蒸鲈鱼套餐',pic:'fishBowl',fill:65,e:46,h:6,m:8,desc:'来自滨江路，鱼肉还带着一点葱姜香。'},
 espresso:{name:'双份浓缩',pic:'coffee',fill:4,e:24,m:2,desc:'打包的浓缩咖啡，不能拿来当饭吃。'},
 porridge:{name:'街坊爱心粥',pic:'ramen',fill:32,e:8,m:4,desc:'街坊捎来的热粥。先把肚子填饱。'}
}
const pastimes={
 bullToy:{name:'捏捏牛',pic:'bullToy',m:8,minutes:0,action:'捏一捏',desc:'刚入市时爷叔送的。当天亏损时，额外恢复 6 点心情。'},
 handheld:{name:'像素掌机',pic:'handheld',price:368,m:22,minutes:20,action:'玩一会儿',desc:'来几局方块，等午休结束再看盘。'},
 kite:{name:'燕子风筝',pic:'kite',price:78,m:18,minutes:15,action:'放风筝',desc:'放飞后陪你逛街 45 分钟。在滨江路放飞，心情额外 +8。'},
 camera:{name:'拍立得',pic:'camera',price:890,m:15,minutes:5,action:'拍张纪念照',desc:'把此刻的地点、穿搭和关注的股价留在人生相册。'}
}
const tradingPhone={name:'爱疯duo手机',price:4999,desc:'随身看盘可直接买卖股票，交易地点不限。'}
const hasTradingPhone=()=>!!bagState()?.stock.duo
const stockedGoods=['egg','box',null,'pot']
const workMeals=[4,4,2,8,4,3]
const bagState=()=>s.life?.bag
function initBag(){
 if(bagState())return
 s.satiety=85
 // Previously mood could safely sit at zero. Give those players a chance to eat.
 if(!s.ended&&s.mood<=0)s.mood=30
 s.life.bag={stock:{rice:2+(s.food||0),bullToy:1},used:{},auto:false}
}
function storeItem(key,n=1){
 const bag=bagState()
 bag.stock[key]=(bag.stock[key]||0)+n
}
function stockSupplies(n){
 s.food+=n
 if(bagState())storeItem('rice',n)
}
function checkNeeds(){
 if(!bagState()||s.ended)return
 if(s.satiety<=0)s.ended='饱腹归零，你饿得站不住了。家人接你回乡休养，这段股市生涯到此结束。'
 else if(s.mood<=0)s.ended='心情归零，你决定告别股市。生活还有许多值得期待的事，先给自己放个长假。'
 if(s.ended){s.event=null;log('生活',s.ended)}
}
function feed(n){
 if(bagState()&&!s.ended)s.satiety=clamp(s.satiety+n)
}
const danger=()=>!!bagState()&&Math.min(s.satiety,s.mood)<=15
const needLabel=()=>s.satiety<=s.mood?'饱腹':'心情'
const stockCount=key=>bagState().stock[key]||0
const packedMeals=()=>Object.keys(meals).filter(k=>stockCount(k)>0)
function foodEffect(item){
 return [['饱腹',item.fill],['精力',item.e],['心情',item.m],['健康',item.h]].filter(([,n])=>n).map(([name,n])=>name+(n>0?' +':' ')+n).join('　')
}
function mealProblem(item){
 if(s.mood+item.m<=0)return '先放松一下，别让心情归零'
 if(s.satiety===100&&s.energy===100&&(!item.h||s.health===100)&&(item.m<=0||s.mood===100))return '已经吃饱了'
 return ''
}
function eatFood(key,auto=false){
 const item=meals[key],bag=bagState()
 if(!item||!bag||s.ended||s.event!==null||!stockCount(key))return false
 if(mealProblem(item))return false
 if(--bag.stock[key]===0)delete bag.stock[key]
 feed(item.fill);adjust(item.e,item.h||0,item.m)
 const line=(auto?'自动加餐 · ':'')+(key==='espresso'?'喝了':'吃了')+item.name+'，饱腹 '+s.satiety+'，心情 '+s.mood+'。'
 say(item.desc);log('生活',line)
 return true
}
function autoMeals(){
 return packedMeals().filter(k=>meals[k].fill>=25&&meals[k].m>=0)
  .sort((a,b)=>meals[a].fill-meals[b].fill)
}
function autoSnack(once=false){
 if(!bagState()||(!bagState().auto&&!once)||s.satiety>20||s.ended||s.event!==null)return false
 // A coffee is not a meal. Save mood-lowering instant noodles for manual use.
 const key=autoMeals()[0]
 return key?eatFood(key,true):false
}
// The clock visits each 20-minute boundary once, even across long skips.
function needTick(minute,once=false){
 // Food may have arrived since the last tick, even at one point of satiety.
 if(s.satiety<=1)autoSnack(once)
 feed(-1)
 checkNeeds()
 if(s.ended)return
 autoSnack(once)
 const moodCost=Number(minute%240===0)+Number(s.satiety<=20&&minute%60===0)
 if(moodCost)adjust(0,0,-moodCost)
}
function aidAvailable(){
 return s.satiety<=20&&!packedMeals().some(k=>meals[k].fill>=18&&!mealProblem(meals[k]))&&bagState().used.aid!==date()
}
function requestMeal(){
 if(s.ended||s.event!==null||!aidAvailable())return false
 bagState().used.aid=date()
 storeItem('porridge')
 log('生活','街坊送来一碗爱心粥，已放入背包。')
 return true
}
function buyPocketItem(key,n=1){
 if(key==='duo'){
  if(n!==1||s.ended||s.event!==null)return '商品已变化'
  if(hasTradingPhone())return '已拥有'+tradingPhone.name
  if(s.cash<tradingPhone.price)return '现金不足'
  spend(tradingPhone.price);storeItem(key)
  log('生活','花费 '+priceTag(tradingPhone.price)+' 买下'+tradingPhone.name+'，现在可以随地交易了。')
  return
 }
 const item=meals[key]||pastimes[key]
 if(!item?.price||![1,5].includes(n)||s.ended||s.event!==null)return '商品已变化'
 if(pastimes[key]&&(stockCount(key)||n!==1))return '已经有这件玩具了'
 const cost=priceToday(item.price)*n
 if(s.cash<cost)return '现金不足'
 spend(cost);storeItem(key,n)
 log('生活',item.name+' ×'+n+' 放进背包，花费 '+priceTag(cost)+'。')
}
function packMeal(key,cost){
 if(!meals[key]||s.ended||s.event!==null||s.cash<cost)return '现金不足'
 spend(cost);storeItem(key)
 log('生活',meals[key].name+' 打包带走，花费 '+priceTag(cost)+'。')
}
function toyBoost(key){
 return pastimes[key].m+(key==='bullToy'&&s.pnl<0?6:key==='kite'&&zoneId()===1?8:0)
}
function toyProblem(key){
 if(!pastimes[key]||!stockCount(key)||s.ended||s.event!==null)return '暂不可用'
 if(bagState().used[key]===date())return '明天再玩'
 if(activeDuty()?.vehicle)return '请先停车'
 if(pastimes[key].minutes&&s.satiety<=1)return '先吃点东西'
 if(key==='kite'&&!local().outside)return '出门放风筝'
 return ''
}
function playWith(key){
 if(toyProblem(key))return false
 const item=pastimes[key],gain=toyBoost(key)
 bagState().used[key]=date()
 if(key==='camera'){
  const where=local().outside?district().name:homes[s.house][0]
  const f=memory('随拍 · '+where,clockLabel()+'　'+stocks[s.stock].name+' '+priceTag(quote().price)+'　今日盈亏 '+signed(s.pnl),'','snapshot')
  if(local().outside){
   Object.assign(f,{zone:zoneId(),x:local().x,y:local().y,kite:bagState().kiteUntil>dutyMinute()})
   if(!f.zone)f.board=boardSnapshot()
  }
 }
 adjust(0,0,gain)
 const line=['把小牛捏扁，松手，弹回来！','最后一排方块消掉了。','一松线，燕子就飞过了屋顶。','咔嚓！照片已放进人生相册。'][Object.keys(pastimes).indexOf(key)]
 say(line);log('生活',item.name+' · '+line)
 streaming=false
 if(item.minutes)elapseGame(item.minutes*minuteMs)
 if(key==='kite')bagState().kiteUntil=dutyMinute()+45
 return true
}


const bagPages={all:'全部',food:'食物',wear:'穿戴',fun:'娱乐',gifts:'礼物',assets:'家当'}
let bagTab='all',bagPick='',shopTab='food',shopQty=1,emptySlot=null
function bagItems(){
 const list=[]
 function add(key,group,name,pic,tag,desc,effect,action,blocked=false){
  list.push({key,group,name,pic,tag,desc,effect,action,blocked})
 }
 for(const k of packedMeals()){
  const m=meals[k],blocked=mealProblem(m)
  add(k,'food',m.name,m.pic,'×'+stockCount(k),m.desc,foodEffect(m),blocked||(k==='espresso'?'喝一杯':'吃一份'),!!blocked)
 }
 for(const [k,toy] of Object.entries(pastimes)){
  if(!stockCount(k))continue
  const reason=toyProblem(k)
  add(k,'fun',toy.name,toy.pic,bagState().used[k]===date()?'用过':'每日',toy.desc,
   '心情 +'+toyBoost(k)+(toy.minutes?'　耗时 '+toy.minutes+' 分钟':'　不耗时'),reason||toy.action,!!reason&&reason!=='出门放风筝')
 }
 for(const r of Object.values(s.life.folio?.files||{}))if(r.opened){
  const c=caseFor(r.id)
  add('souvenir'+r.id,'assets',c[4],c[5],'珍藏',stocks[r.id].name+' · '+dateStr(r.opened)+' 收到','股东纪念品 · '+c[0],'回看故事')
 }
 for(const [key,g] of Object.entries(luxuryGoods)){
  if(stockCount(key)>0)add(key,'gifts',g.name,key,'×'+stockCount(key),g.desc,giftEffect(g),'赠送')
 }
 const d=dresser()
 for(const id of d.owned){
  const [name,slot,,desc]=threads[id],on=d[slot]===id
  add('look'+id,'wear',name,'shirt',on?'已穿':'',desc,slots[slot]+' · '+(on?'正在穿戴':'试穿预览'),on?'已穿戴':id===8||id===13?'换回自然造型':'换上',on)
 }
 add('home','assets',s.house?'房钥匙':'出租屋钥匙','homeKey','',homes[s.house][0]+' · '+homeFeatures[s.house],s.house?'我的房产':'租住中','回到家里')
 if(s.car)add('car','assets','车钥匙','carKey','',cars[s.car][0]+' · 养护费 ¥'+upkeep[s.car]+' / 天',
  activeDuty()?.vehicle?'正在出车 · '+district().name:'停在'+districts[parkedZone()].name+' · '+parkedAt().name,activeDuty()?.vehicle?'正在驾驶':'去找我的车',!!activeDuty()?.vehicle)
 if(s.food)add('daily','assets','日用品','supplies','×'+s.food,'米面和洗护用品。饭团单独存放在食物栏。','还可抵扣 '+s.food+' 天开支','每日自动使用',true)
 if(hasTradingPhone())add('duo','assets',tradingPhone.name,'duo','随身',tradingPhone.desc,'交易时段内可用','打开随身交易')
 if(s.course)add('course','assets','编程课证书','codebook','','小林教过你的本事，随时都能接活。','已解锁接单写代码','查看职业')
 for(const o of Object.values(roomState().owned)){
  const [name,,,,desc]=decor[o.id]
  add('decor'+o.id,'assets',name,null,placed(o.id)?'摆放':'收纳',desc,'家具 · '+(placed(o.id)?'正在使用':'已收纳'),'布置家具')
 }
 return list
}
function bagStats(){
 return [['rice','饱腹',s.satiety,'#ffbb67'],['smile','心情',s.mood,'#75e7bb'],['bolt','精力',s.energy,'#ffda5d'],['heart','健康',s.health,'#ff7885']].map(([pic,label,value,color],i)=>
  `<div class="stat${i<2&&value<=25?' needLow':''}"><div>${icon(pic)}${label}<b>${value}</b></div><span><em style="width:${value}%;--bar:${color}"></em></span></div>`).join('')
}
const needsSignature=()=>[s.satiety,s.energy,s.mood,s.health].join('/')
function updateStreetStats(){
 const value=n=>n<=25?'<b class="lowValue">'+n+'</b>':n
 $('snapshot').innerHTML=`<strong>¥${fmt(s.cash,0)}</strong><small>${icon('bolt')}${s.energy} ${icon('rice')}${value(s.satiety)} ${icon('smile')}${value(s.mood)}</small>`
}
function updateDangerHint(){
 const showHint=modal.open&&modal.dataset.lock!=='yes'&&!$('bagGrid')&&!s.ended&&s.event===null&&danger()
 if(!showHint){$('needHint')?.remove();return}
 let hint=$('needHint')
 if(!hint){
  hint=document.createElement('button');hint.id='needHint';hint.dataset.act='bag'
  content.querySelector('.modalhead')?.after(hint)
 }
 hint.textContent=needLabel()+'只剩 '+Math.min(s.satiety,s.mood)+' · 打开背包补给 ›'
}
function refreshNeeds(previous=null){
 const stats=bagStats()
 $('stats').innerHTML=stats
 const low=Math.min(s.satiety,s.mood)
 $('bagKey').querySelector('b').hidden=low>25
 $('bagKey').classList.toggle('danger',low<=25)
 $('bagKey').title='背包 (B) · 饱腹 '+s.satiety+'　心情 '+s.mood
 if(outdoors())updateStreetStats()
 if(previous!==null&&!s.ended&&s.event===null){
  if([25,15,5].some(n=>previous>n&&low<=n)){
   beep(2);toast(needLabel()+'只剩 '+low+'，打开背包补给，归零会结束本局。')
  }
  if(modal.open&&$('bagGrid'))paintBag()
  if(modal.open&&$('shopStock'))$('shopStock').innerHTML=shopStats()
  save()
 }
 updateDangerHint()
}
function needsStop(){
 if(!danger()||s.ended||s.event!==null)return false
 openBag(s.satiety<=s.mood?'food':'fun','','快进已停下。'+needLabel()+'过低，归零会结束本局。')
 return true
}
function openBag(tab='all',key='',message=''){
 if(s.ended||s.event!==null)return
 streaming=false;bagTab=tab;bagPick=key;emptySlot=null
 show(icon('satchel')+'随身背包',`<div class="stats" id="bagStats"></div>
 <div class="bagNav">${Object.entries(bagPages).map(([k,n])=>btn('bagTab:'+k,n,'')).join('')}</div>
 <div class="bagLayout">
  <div id="bagGrid"></div>
  <div id="bagDetail"></div>
 </div>
 <div id="bagNote" role="status"></div>
 <div class="bagFoot">${btn('autoSnack','','autoSnack')}${btn('bagShop',icon('cart')+'去补货','btn')}</div>`,true)
 modal.classList.add('bagPanel')
 paintBag(message)
}
function itemArt(o){
 if(o.group==='wear')return '<canvas data-look="'+o.key.slice(4)+'" width="40" height="50"></canvas>'
 if(o.key.startsWith('decor'))return '<canvas data-furniture="'+o.key.slice(5)+'" width="82" height="64"></canvas>'
 return icon(o.pic)
}
function paintBag(message=''){
 const all=bagItems(),items=all.filter(o=>bagTab==='all'||o.group===bagTab)
 // Keep the last empty slot selected until the player chooses something else.
 // A second tap must never consume a different item.
 if(emptySlot&&bagPick===emptySlot.key&&!stockCount(bagPick))items.splice(emptySlot.index,0,emptySlot)
 const choice=items.find(o=>o.key===bagPick)||items[0]
 bagPick=choice?.key||''
 $('bagStats').innerHTML=bagStats()
 for(const b of content.querySelectorAll('.bagNav button'))b.setAttribute('aria-pressed',String(b.dataset.act==='bagTab:'+bagTab))
 const buttons=items.map(o=>`<button class="bagCell ${o.group}" data-act="bagItem:${o.key}" aria-pressed="${o===choice}">
  <span>${itemArt(o)}</span><small>${o.name}</small>${o.tag?'<b>'+o.tag+'</b>':''}</button>`)
 const grid=$('bagGrid'),top=grid.scrollTop
 grid.innerHTML=buttons.join('')+'<div aria-hidden="true" class="bagBlank"></div>'.repeat(Math.max(0,8-buttons.length))
 grid.scrollTop=top
 const detail=$('bagDetail')
 detail.innerHTML=choice?`<div class="bagArt">${itemArt(choice)}</div><div class="bagCopy"><h3>${choice.name}</h3>
  <p>${choice.desc}</p><strong>${choice.effect}</strong></div>
  ${btn('bagUse:'+choice.key,choice.action,'primary',choice.blocked)}`:
  bagTab==='gifts'?'<div class="bagArt">'+icon('luxBag')+'</div><div class="bagCopy"><h3>还没有礼物</h3><p>金融街中央商场有售。</p></div>'+btn('locate:mall','去商场','primary'):
  '<div class="bagArt">'+icon('satchel')+'</div><div class="bagCopy"><h3>还没装东西</h3><p>下一趟出门，记得去便利店补给。</p></div>'+btn('bagShop','去逛商店','primary')
 for(const c of content.querySelectorAll('[data-look]')){
  const id=Number(c.dataset.look)
  drawFigure(c.getContext('2d'),20,47,1,{...wearing(),[threads[id][1]]:id},0,0,false,age()>=42)
 }
 for(const c of content.querySelectorAll('[data-furniture]')){
  const id=Number(c.dataset.furniture)
  drawItem(c.getContext('2d'),{id,x:41,y:49},0,deskSample(id))
 }
 const toggle=content.querySelector('.autoSnack')
 toggle.setAttribute('aria-pressed',String(bagState().auto))
 toggle.innerHTML='<em></em><span>自动加餐<small>饱腹 ≤ 20 时吃包里的主食，跳过泡面</small></span>'
 const note=$('bagNote')
 note.classList.toggle('urgent',danger())
 note.textContent=message||(danger()?needLabel()+'快归零了，尽快补给。':'每 20 分钟消耗 1 点饱腹。饱腹或心情归零，本局结束。')
 if(aidAvailable())note.innerHTML+=btn('requestMeal','领爱心粥 · 每日一次','link')
 if(choice?.key==='camera'&&bagState().used.camera===date())note.innerHTML+=btn('album','查看相册 ›','link')
}
function bagUse(key){
 const items=bagItems(),item=items.find(o=>o.key===key)
 if(!item||item.blocked||s.ended||s.event!==null||bagPick!==key)return
 if(key.startsWith('souvenir'))return fileView(+key.slice(8))
 if(item.group==='gifts')return pickRecipient(key)
 if(key==='duo')return openPocket()
 if(key==='home')return openFlat()
 if(key==='car'){if(!outdoors())travel(true);return locate('vehicle')}
 if(key==='course')return professionPage(4)
 if(key.startsWith('decor'))return editDecor(+key.slice(5))
 const before=[s.satiety,s.mood,s.energy,s.health]
 let message
 if(item.group==='wear'){
  if(!dressUp(+key.slice(4)))return
  message='已换上'+item.name
 }else if(item.group==='fun'){
  if(key==='kite'&&!outdoors())travel(true)
  if(!playWith(key))return toast(toyProblem(key))
  message=s.speech
 }else{
  const index=items.filter(o=>bagTab==='all'||o.group===bagTab).findIndex(o=>o.key===key)
  if(!eatFood(key))return toast('已经吃饱了，先留着吧。')
  if(!stockCount(key))emptySlot={...item,index,tag:'×0',desc:'最后一份用完了。',effect:'可以去商店或街区补给',action:'已用完',blocked:true}
  message=(key==='espresso'?'喝了':'吃了')+item.name
 }
 check();render()
 if(s.ended)return ending()
 if(s.event!==null)return lifeEvent()
 const labels=['饱腹','心情','精力','健康']
 const diff=[s.satiety,s.mood,s.energy,s.health].map((n,i)=>n!==before[i]?labels[i]+' '+signed(n-before[i],0):'').filter(Boolean)
 const feedback=message+(diff.length?'　'+diff.join('　'):'')
 if(key==='kite'){dismiss();world.focus({preventScroll:true});toast(feedback);beep(1);return}
 paintBag(feedback)
 beep(1)
 if(!reduce.matches){
  const f=document.createElement('div')
  f.className='itemPop';f.innerHTML=itemArt(item)
  if(item.group==='wear')f.innerHTML=icon('shirt')
  $('bagDetail').append(f)
  const frames=key==='bullToy'?[{transform:'scale(1)'},{transform:'scale(1.4,.45)'},{transform:'scale(.9,1.15)'},{transform:'scale(1)',opacity:0}]:
   [{transform:'translateY(12px) scale(.6)'},{transform:'translateY(-8px) scale(1.2)'},{transform:'translateY(-40px)',opacity:0}]
  f.animate(frames,{duration:720}).onfinish=()=>f.remove()
 }
}


const shopStats=()=>menuStats('coins','现金 '+priceTag(s.cash),'rice','饱腹 '+s.satiety)
function shopView(tab='food',qty=1){
 shopTab=tab;shopQty=qty
 const food=tab==='food',fun=tab==='fun'
 const nav=Object.entries({food:'吃喝补给',fun:'休闲玩具',more:'生活服务'}).map(([k,label])=>btn('shopTab:'+k,label,k===tab?'active':'')).join('')
 const cards=[]
 function offer(key){
  const item=meals[key]||pastimes[key],price=priceToday(item.price)*(fun?1:qty)
  const have=fun&&stockCount(key)
  const desc=fun?'心情 +'+item.m+' · '+item.desc:foodEffect(item)
  cards.push(menuCard('pocketBuy:'+key,item.pic,item.name+(food?' ×'+qty:''),desc,have?'已拥有':priceTag(price),!!have||price>s.cash))
 }
 if(tab==='more')cards.push(menuCard('pocketBuy:duo','duo',tradingPhone.name,tradingPhone.desc,
  hasTradingPhone()?'已拥有':priceTag(tradingPhone.price),hasTradingPhone()||s.cash<tradingPhone.price))
 if(food){offer('rice');offer('cake')}
 if(fun)for(const k of ['handheld','kite','camera'])offer(k)
 if(!fun)for(const id of food?[0,1,3,2]:[4,5]){
  const [name,base,,,,,desc]=goods[id],meal=meals[stockedGoods[id]]
  const n=meal?qty:1,cost=priceToday(base)*n,done=id===5&&s.course
  cards.push(menuCard('goods:'+id,meal?.pic||({2:'supplies',4:'medical',5:'codebook'})[id],name+(meal?' ×'+n:''),meal?foodEffect(meal):desc,done?'已学习':priceTag(cost),done||s.cash<cost))
 }
 const guide=food?'食物先放入背包，使用时恢复属性。每天的水电和日用品开支 '+priceTag(streetPrices().food)+'，有日用品时自动抵扣。':
  fun?'买一次，随身带。每件玩具每天可玩一次。':'门诊和课程直接生效，服装和家具收进背包。'
 show(icon('cart')+'生活商店',
  '<div id="shopStock">'+shopStats()+'</div>'+
  '<div class="tabs storeNav">'+nav+'</div>'+
  '<div class="shopTools">'+btn('bag:'+tab,icon('satchel')+'打开背包','bagLink')+
  (food?'<div class="tabs">'+[1,5].map(n=>btn('shopQty:'+n,'×'+n,n===qty?'active':'')).join('')+'</div>':'')+'</div>'+
  (food?streetJob(2):'')+
  '<div class="menuList">'+cards.join('')+'</div>'+
  (tab==='more'&&!roomState().owned[tradingComputer]?btn('viewDecor:'+tradingComputer,'交易电脑 · '+priceTag(decor[tradingComputer][1])):'')+
  (tab==='more'?btn('tailor',icon('shirt')+'梧桐裁缝铺 · 试穿 / 买衣服','primary')+btn('decor',icon('house')+'梧桐家具店 · 布置我的家'):'')+
  '<small>'+guide+'</small>')
 modal.classList.add('storePanel')
}
function bagAction(a,v){
 switch(a){
  case 'bag':openBag(v==='more'?'assets':v||(danger()&&s.mood<s.satiety?'fun':'all'));break
  case 'bagTab':bagTab=v;emptySlot=null;bagPick='';$('bagGrid').scrollTop=0;paintBag();break
  case 'bagItem':if(v!==bagPick)emptySlot=null;bagPick=v;paintBag();break
  case 'bagUse':bagUse(v);break
  case 'bagShop':if(bagTab==='gifts')mallView();else if(bagTab==='wear')fittingRoom();else shopView(bagTab==='fun'?'fun':bagTab==='assets'?'more':'food');break
  case 'autoSnack':{
   const b=bagState()
   b.auto=!b.auto
   if(b.auto&&autoSnack())render()
   save();paintBag(b.auto?'已开启 · 只吃已有主食，不会自动花钱。':'自动加餐已关闭。')
   break
  }
  case 'requestMeal':
   if(requestMeal()){save();openBag('food','porridge','街坊送来热粥，趁热吃。')}
   break
  case 'shopTab':shopView(v);break
  case 'shopQty':shopView('food',+v);break
  case 'goods':case 'pocketBuy':{
   const direct=a==='goods',id=Number(v)
   const n=shopTab==='food'&&(!direct||stockedGoods[id])?shopQty:1
   const err=direct?shop(id,n):buyPocketItem(v,n)
   if(err)return toast(err)
   check();render()
   if(s.ended)return ending()
   if(!direct&&v==='duo'){openBag('assets','duo','已开启随身交易，点手机图标或按 Q 即可下单。');break}
   if(direct&&id>=4){finish(id===5?'已学会编程，证书已放入背包。':'看完门诊，健康已恢复。');break}
   const key=direct?stockedGoods[id]||'rice':v
   openBag(shopTab,key,(direct?goods[id][0]:(meals[key]||pastimes[key]).name)+' ×'+n+' 已入包')
   break
  }
  default:return false
 }
 return true
}
// Already in the same local coordinates and depth scale as the walking sprite.
// The line leaves the moving cuff on the near side and bows with the wind.
function drawStreetKite(p,o,t,walk=walking){
 const side=Math.abs(o.dir)===1,dir=o.dir===-1?-1:1
 const stride=walk?Math.sin(stepTime*16):0
 const bob=walk?Math.round(Math.abs(stride)*1.6):Number(t>0&&Math.cos(t*.003)>.55)
 const wrist=side?dir*(-3+Math.round(stride*4)):-8
 const x0=wrist*figureScale,y0=(-12-bob-(side?Math.round(Math.abs(stride)*2):Math.round(-stride)))*figureScale
 const x=-dir*(85+12*Math.sin(t/820)),y=-158+8*Math.sin(t/600)+4*Math.sin(t/390)
 p.save()
 p.beginPath();p.moveTo(x0,y0)
 p.quadraticCurveTo(x*.86,y0-23+6*Math.sin(t/330),x,y)
 p.lineWidth=2.4;p.strokeStyle='#3524408c';p.stroke()
 p.lineWidth=1.2;p.strokeStyle='#ffefc9';p.stroke()
 p.translate(Math.round(x),Math.round(y));p.rotate(dir*(-.26+.11*Math.sin(t/470)))
 stamp(p,'kite',-24,-17,3)
 p.restore()
}
function streetSnapshot(p,f,t){
 const img=streetArt[f.zone]
 if(!img.ready)loadStreet(f.zone)
 const x=Math.max(0,Math.min(worldWidth-648,f.x-324)),y=Math.max(0,Math.min(worldHeight-364,f.y-253))
 p.save();p.scale(384/648,216/364);p.translate(-x,-y)
 drawStreetBase(p,f.zone)
 if(f.board)exchangeBoard(p,f.board)
 p.fillStyle='#2c183e66';p.beginPath();p.ellipse(f.x,f.y-2,22,6,0,0,2*Math.PI);p.fill()
 if(f.kite){
  p.save();p.translate(f.x,f.y);drawStreetKite(p,{dir:0},0,false);p.restore()
 }
 drawFigure(p,f.x,f.y,figureScale,f.look,0,0,false,f.age>=42)
 p.restore()
 p.strokeStyle='#fff1d0';p.lineWidth=8;p.strokeRect(0,0,384,216)
 p.fillStyle='#152334ee';p.fillRect(4,187,376,25)
 p.fillStyle='#ffdf9d';p.font='13px pixel,sans-serif';p.fillText(districts[f.zone].name+'　'+f.note,12,204,358)
}

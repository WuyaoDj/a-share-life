'use strict'
const roomImage=file=>'assets/'+file+'.png'
const colors={账户:'#ffda62',生活:'#78d5ff',市场:'#bb9dff',打工:'#50e8c2',交易:'#ff8796',际遇:'#ffac72',成就:'#f3c55c'}
const modal=$('modal'),content=$('content'),key='a-life-1'
let sound=true,audioCtx,timer,stockTab=0
const tone=n=>n>0?'red':n<0?'green':''
const colorNum=(n,suffix='')=>`<b class="${tone(n)}">${signed(n)}${suffix}</b>`
const btn=(act,label,cls='btn',disabled=false)=>`<button data-act="${act}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const row=(action,title,detail,extra='',disabled=false)=>btn(action,`<span>${title}<small>${detail}</small></span><b>${extra}</b>`,'row',disabled)
const line=(name,value)=>`<div class="line"><span class="dim">${name}</span><span>${value}</span></div>`
function beep(type=0){
 if(!sound)return
 try{
  audioCtx ||= new AudioContext()
  if(audioCtx.state==='suspended')audioCtx.resume()
  const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime
  o.type='square';o.frequency.value=type===1?760:type===2?250:430
  o.frequency.exponentialRampToValueAtTime(type===1?1100:190,t+.07)
  g.gain.setValueAtTime(.025,t);g.gain.exponentialRampToValueAtTime(.0001,t+.09)
  o.connect(g).connect(audioCtx.destination);o.start();o.stop(t+.1)
 }catch{}
}
function toast(message){
 const t=$('toast')
 if(modal.open)content.append(t);else document.body.append(t)
 t.textContent=message;t.className='on'
 clearTimeout(timer);timer=setTimeout(()=>{t.className=''},2050)
}
function save(slot='auto'){
 try{localStorage.setItem(key+slot,JSON.stringify({s,sound}));return true}
 catch{$('autosave').textContent='浏览器未允许存档';return false}
}
function read(slot){
 try{const item=JSON.parse(localStorage.getItem(key+slot));if(item?.s?.version===1&&calendar[item.s.day])return item}catch{}
}
function restore(slot){
 const data=read(slot)
 if(data){s=data.s;migrateHome();beginSession();startChronicle(true);sound=data.sound;resetMarket();period=-1;return true}
}
function entry([dt,kind,text],short=false){
 return `<div class="entry"><time>${dateStr(dt).slice(short?5:0)}</time><span class="tag" style="color:${colors[kind]}">${kind}</span><span>${text}</span></div>`
}
function periods(){
 return ['分时','日K','周K','月K'].map((v,i)=>btn('period:'+(i-1),v,i-1===period?'active':'')).join('')
}
function render(){
 $('date').textContent=dateStr(date())
 $('day').textContent='第 '+civilDays()+' 天'
 $('weekday').textContent='周'+'日一二三四五六'[new Date(dateStr(date()).replaceAll('.','-')).getUTCDay()]
 drawClock()
 updateLifeHUD();updatePortraits()
 $('sound').innerHTML=icon(sound?'sound':'mute')
 $('sound').setAttribute('aria-pressed',String(sound))
 $('place').textContent='上海 · '+homes[s.house][0]
 updateExtras()
 const bg=document.querySelector('.scene img'),file=interior()
 if(bg.dataset.room!==file){
  bg.dataset.room=file;bg.src=roomImage(file);bg.alt=file==='rain'?'雨夜，阿强看着屏幕上一路下跌的行情。':file==='home'?'阿强和橘子搬进了自己的家，窗外是上海的夜景。':'阿强在上海的出租屋里看盘。'
  if(reduce.matches)animate(0)
 }
 $('age').textContent=age()+' 岁'
 $('workLabel').textContent=s.life.duty?'继续工作':'去打工'
 $('stats').innerHTML=[['heart','健康',s.health,'#ff6275'],['bolt','精力',s.energy,'#ffda5d'],['smile','心情',s.mood,'#54e2ab']].map(([ico,n,val,col])=>`<div class="stat"><div>${icon(ico)}${n}<b>${val}</b></div><span><em style="width:${val}%;--bar:${col}"></em></span></div>`).join('')
 $('talk').textContent=s.speech
 $('recent').innerHTML=s.log.slice(0,3).map(l=>entry(l,true)).join('')
 $('periods').innerHTML=periods()
 drawWallet()
 updateCover()
 syncTown()
 if(!outdoors())renderMarket()
 dockScreen()
 save()
}
function drawWallet(){
 $('worth').textContent='¥'+fmt(worth())
 $('cash').textContent=fmt(s.cash)
 $('cash').className=s.cash<0?'red':''
 $('marketValue').textContent=fmt(marketValue())
 $('pnl').textContent=signed(s.pnl)
 $('pnl').className=tone(s.pnl)
 const q=quote(),item=stocks[s.stock],pos=position()
 $('stock').innerHTML=`${item.name} <small>${item.code}${item.simulated?' · 模拟':''}</small> ${icon('down')}`
 $('price').dataset.price=q.price
 $('price').className=tone(q.change)
 $('price').innerHTML=`<b>${q.price.toFixed(2)}</b> ${q.open?signed(q.change)+'%':marketClosed()?'休市':'停牌'}`
 $('holding').innerHTML=`<span>持有 <b>${fmt(pos.qty,0)}</b> 股</span><span>可卖 <b>${fmt(available(),0)}</b> 股</span><span>成本 <b>${pos.qty?fmt(pos.cost/pos.qty):'--'}</b></span>`
}
function show(title,body,wide=false,lock=false){
 $('tradeNotice')?.remove()
 if($('toast').parentElement===content)document.body.append($('toast'))
 modal.className=wide?'wide':''
 modal.dataset.lock=lock?'yes':''
 const place=s.life&&['上海面馆','紫藤咖啡馆','上海证券营业部','生活商店'].find(a=>title.includes(a))
 if(place)body='<canvas id="roomStrip" width="384" height="86" aria-hidden="true"></canvas>'+body
 content.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${title}</h2>${lock?'':btn('close','×','close')}</div><div class="stack">${body}</div>`
 if(!modal.open)modal.showModal()
 dockScreen()
 modal.scrollTop=0
 if(place)stageLoop($('roomStrip'),(p,t)=>{roomStrip(p,place,t);return reduce.matches})
}
function dismiss(){modal.close();dockScreen()}
function finish(message){
 check();dismiss();render()
 if(s.ended)ending()
 else if(s.event!==null)lifeEvent()
 else if(message)toast(message)
}
function result(error,message){
 if(error){toast(error);return}
 finish(message)
}
function lifeEvent(){
 const [name,text,...options]=choices[s.event]
 show('人生际遇 · '+name,(s.life.duty?'<small>已保留'+localJob(s.life.duty.id)+'进度。做完选择可继续工作。</small>':'')+line(dateStr(date())+' · 今日盈亏',colorNum(s.pnl))+'<p>'+text+'</p>'+options.map(([label,delta,m,h],i)=>row('resolve:'+i,label,'心情 '+signed(m,0)+'　健康 '+signed(h,0),delta?signed(delta,0)+' 元':'免费',delta<0&&s.cash< -delta)).join(''),false,true)
}
function trading(sell){
 const q=quote(),pos=position(),name=stocks[s.stock].name+(stocks[s.stock].simulated?' · 模拟行情':'')
 if(!canTradeNow())return jumpMenu(sessionMessage())
 if(!q.open)return toast('今日停牌，点击股票名称切换')
 if(sell&&!available()){
  show('卖出 · '+name,`<p>${pos.qty?'今天买入的股份已锁定，下一个交易日才能卖出。':'还没有持有这只股票。可以先选股买入，或看看其他持仓。'}</p>${btn('positions','查看我的持仓')}${btn('close','知道了','primary')}`)
  return
 }
 const max=sell?available():maxBuy()
 if(!sell&&!max){
  show('买入 · '+name,`<p>买入 100 股需要 ${fmt(orderCost(100,false)[0])} 元，当前可用 ${fmt(s.cash)} 元。</p>${btn('stocks','换一只股票')+btn('work','去打工','primary')}`)
  return
 }
 const action=sell?'卖出':'买入'
 show(action+' · '+name,(!sell&&s.life.family.pact?'<small class="gold">约好在 '+dateStr(dayFrom(s.life.family.pact))+' 前不买入。成交将违约，亲密 −12。</small>':'')+(s.life.mind<36?'<small class="gold">心态紧绷 · 先核对数量，也可以出去走走。</small>':'')+`${line('模拟现价','<b id="orderPrice"></b> 元 / 股')}${line(sell?'可卖数量':'可用现金',sell?max+' 股':fmt(s.cash)+' 元')}
 <label for="quantity">交易数量（股）</label><div class="num">${btn('minus','−','')}<input id="quantity" inputmode="numeric" type="number" min="1" max="${max}" value="${Math.min(max,100)}">${btn('plus','＋','')}</div>
 <div class="tabs">${['1/4','1/2','全部'].map((n,i)=>btn('ratio:'+[4,2,1][i],n,'')).join('')}</div>
 <div id="estimate" class="stack"></div>
 <small>按确认时的模拟现价成交。每手 100 股，当日买入下个交易日可卖。卖出零股时需一次卖清。</small>
 ${btn('confirm:'+Number(sell),'确认'+action,'primary '+(sell?'sell':'buy'))}`)
 const input=$('quantity')
 input.oninput=()=>{
  const live=quote(),max=sell?available():maxBuy()
  input.max=max
  $('orderPrice').className=tone(live.change)
  $('orderPrice').textContent=fmt(live.price)
  const n=Number(input.value),valid=n<=max&&validLot(n,sell)
  content.querySelector('[data-act^="confirm:"]').disabled=!valid
  if(!valid){
   const message=!max?'按当前价已不足一手':n>max?'当前最多可'+(sell?'卖出':'买入')+' '+max+' 股':'请输入整手股数，每手 100 股'+(sell?'，也可卖清全部零股':'')
   $('estimate').innerHTML='<span class="gold">'+message+'</span>'
   return
  }
  const {flow,fee,realized}=orderQuote(n,sell)
  $('estimate').innerHTML=line('模拟交易费用',priceTag(fee))+line(sell?'预计到账':'合计支付','<b class="gold">'+priceTag(sell?flow:-flow)+'</b>')+
   line('交易后可用现金',priceTag(round2(s.cash+flow)))+
   (sell?line('本笔预计盈亏',colorNum(realized)):line('交易后持仓',fmt(pos.qty+n,0)+' 股'))
 }
 input.oninput()
}
function stockList(){
 show('选择股票',`<button data-act="getMorePrices" class="packProgress" data-download ${gameBoot.notice()?'':'hidden'}>${gameBoot.notice()}</button><input id="search" type="search" aria-label="搜索股票" placeholder="输入名称或股票代码"><div class="tabs">${['全部股票','我的持仓','涨幅排序'].map((n,i)=>btn('tab:'+i,n,i===stockTab?'active':'')).join('')}</div><div id="list" class="stack"></div>`)
 $('search').oninput=()=>{
  let term=$('search').value.trim()
  let a=stocks.map((v,i)=>({...v,i,...quote(i)})).filter(o=>o.i&&o.end&&(stockTab!==1||s.book[o.i])&&[o.name,o.realName,o.code].some(value=>value.includes(term)))
  if(stockTab===2)a.sort((x,y)=>y.change-x.change)
  $('list').innerHTML=a.map(o=>row('select:'+o.i,o.name+' '+o.code+(o.simulated?' · 模拟':''),s.book[o.i]?position(o.i).qty+' 股':'未持有',`${spark(o)}<span class="${tone(o.change)}">${fmt(o.price)}　${o.open?signed(o.change)+'%':marketClosed()?'休市':'停牌'}</span>`)).join('')||'<p>没有符合条件的股票。</p>'
 }
 $('search').oninput()
}
function positions(){
 show('我的持仓',btn('closings',icon('bell')+'收盘账单')+btn('tickets',icon('book')+'成交回单 · '+journey().records.length+' 笔')+'<div id="livePositions" class="stack">'+positionBody()+'</div>')
}
function positionBody(){
 let list=Object.keys(s.book).map(id=>{
  const p=s.book[id],change=round2(quote(id).price*p.qty-p.cost)
  return row('select:'+id,stocks[id].name+(stocks[id].simulated?' · 模拟':'')+'　'+p.qty+' 股','成本 '+fmt(p.cost/p.qty)+' · 可卖 '+(p.qty-p.locked)+' 股',colorNum(change))
 }).join('')
 return line('持仓市值',fmt(marketValue())+' 元')+line('累计交易盈亏（含分红）',colorNum(s.profit))+(list||'<p>还没有持仓。点击股票名称可以切换标的。</p>')+btn('stocks','查看股票市场','primary')+btn('profile','资产与人生档案')
}
function profile(){
 show(icon('face')+'阿强 · '+age()+' 岁',lifePair(btn('dressing',icon('shirt')+'我的衣柜'),btn('tailor',icon('cart')+'买衣服'))+btn('life',icon('book')+'沪上人生','primary')+btn('parallel','看看平行人生')+netGraph()+line('开局模式',s.mode==='adventure'?'股海冒险':'时光回溯')+line('入市日期',dateStr(calendar[s.start]))+line('初始本金',fmt(s.fund)+' 元')+line('净资产 / 历史最高',fmt(worth())+' / '+fmt(s.high))+line('交易 '+s.trades+' 次',colorNum(s.profit))+line('打工 '+s.worked+' 次 · 含其他收入',fmt(s.income)+' 元')+line('家庭存款 / 待还本金',priceTag(savings())+' / '+priceTag(owed('house')+owed('car')))+line('累计生活开销及折旧',fmt(s.expenses)+' 元')+line(homes[s.house][0]+' · '+cars[s.car][0],fmt(property())+' 元')+line('生活物资',s.food+' 天')+'<h3>成就 '+s.medals.length+' / 8</h3><p>'+(s.medals.join('　·　')||'人生才刚开始。')+'</p>'+btn('album','我的人生相册')+btn('estate','管理房车')+btn('positions','查看持仓'))
}
function estate(type='house'){
 const car=type==='car',items=car?cars:homes,ids=car?carOrder:homes.map((_,i)=>i)
 const cards=ids.map(i=>{
  const [name,cost,bonus]=items[i],current=s[type]===i
  const desc=car?!i?'免费骑行 · 无养护费':(i===4?'外卖每单 +60':(i>=3?'商务专车':'网约车')+'每单 +'+bonus)+' 元 · 养护 '+upkeep[i]+' 元/天':
    homeFeatures[i]+(i?' · 每晚精力 +'+bonus*3:' · 租金 '+streetPrices().rent+' 元/天')
  return menuCard('asset:'+type+':'+i,(car?carIcons:houseIcons)[i],name,desc,current?'当前':cost?'¥'+fmt(cost,0):'卖出现有',current)
 }).join('')
 show(icon(car?'sedan':'house')+'买房买车',
  `<div class="tabs estateTabs">${btn('estateTab:house','房产中介',car?'':'active')+btn('estateTab:car','车行',car?'active':'')+btn('decor','家具店','')}</div>`+
  btn('assets',icon('coins')+'安家计划 · 存款、贷款与纪念牌')+
  line('现金 ¥'+fmt(s.cash),'折抵 ¥'+fmt(basis(type)*.85,0))+
  (car?'<small>小电驴可去滨江路。任意汽车还可去金融城，接跨区专车单。</small>':'')+
  '<div class="menuList">'+cards+'</div><small>换购时按上次购入价的 85% 折抵。旧家具和橘子一起搬走。</small>'+
  (car?btn('pickup','去街上开车'):btn('flat','回我的家')))
}
function asset(type,id){
 const car=type==='car',data=car?cars:homes
 show((car?'展厅 · ':'看房 · ')+data[id][0],stage('assetSample',data[id][0])+assetOptions(type,id))
 const f=homeFrame()
 stageLoop($('assetSample'),(p,t)=>{
  if(car)showroom(p,id,t,1)
  else paintHome(p,{...f,house:id},t)
  return reduce.matches
 })
}
const jobIcons=['bike','taxi','store','bricks','laptop','book']
const goodsIcons=['ramen','bento','supplies','hotpot','medical','codebook']
function menuCard(action,sprite,name,desc,amount,disabled=false,cost=0){
 const energy=cost?`<span class="energyCost" aria-label="消耗精力 ${cost}">${icon('bolt')}−${cost}</span>`:''
 const lock=disabled&&cost?icon('lock'):''
 return btn(action,`<span class="menuArt">${icon(sprite)}</span><span class="menuName">${name}${energy}</span>
 <span class="menuValue">${lock}${amount}</span><small>${desc}</small>`,'menuCard',disabled)
}
function menuStats(left,a,right,b){
 return `<div class="menuStats"><span>${icon(left)}${a}</span><span>${icon(right)}${b}</span></div>`
}
function jobCards(){
 const stats=menuStats('bolt','精力 '+s.energy+' / 100','calendar','今日打工 '+s.shift+' / 2')
 return stats+'<div class="menuList">'+jobs.map(([,,l,h,,desc],i)=>{
  const extra=wageExtra(i),reason=jobProblem(i)
  const reward=`¥${l+extra}~${h+extra}`
  return menuCard('job:'+i,jobIcons[i],localJob(i),desc,reason||reward,!!reason,energyCost(i))
 }).join('')+'</div>'
}
function shopView(){
 const stats=menuStats('coins','现金 ¥'+fmt(s.cash),'supplies','存粮 '+s.food+' 天')
 const items=goods.map(([name,cost,,,,,desc],id)=>{
  cost=priceToday(cost)
  const done=id===5&&s.course
  return menuCard('goods:'+id,goodsIcons[id],name,desc,done?'已学习':'¥'+fmt(cost,0),done||s.cash<cost)
 }).join('')
 show(icon('cart')+'生活商店',stats+streetJob(2)+btn('tailor',icon('shirt')+'梧桐裁缝铺 · 试穿 / 买衣服','primary')+btn('decor',icon('house')+'梧桐家具店 · 布置我的家')+'<div class="menuList">'+items+'</div><small>每天自动购买 '+streetPrices().food+' 元的生活用品和食物，囤货可抵扣。</small>')
}
function streetJob(id){
 if(!outdoors()||s.life.duty)return ''
 const problem=jobProblem(id)
 return btn('job:'+id,icon(jobIcons[id])+'接单 · '+localJob(id)+(problem?' · '+problem:''),'btn',!!problem)
}
function workView(){
 const d=s.life.duty
 if(d)return show(icon(jobIcons[d.id])+'未完工 · '+localJob(d.id),
  line(d.paused?'已暂停':'已完成 '+d.step+' / '+dutyLimit(d),'待结奖金 '+priceTag(dutyScore(d)+(d.trip?.bonus||0)))+
  '<div class="shiftStops">'+d.stops.map((o,i)=>`<div class="${i===d.step?'current':''}">${icon(i<d.step?'coin':o.pic)}<span>${here(o.to).name}</span>${o.act}</div>`).join('')+'</div>'+
  btn('job:'+d.id,jobProblem(d.id)||(d.step===dutyLimit(d)?'已完工 · 领取工资':'继续工作 · 导航到下一站'),'primary',!!jobProblem(d.id))+
  (d.paused?'':btn('leaveDuty','暂停工作 · 保留进度'))+btn('dropDuty','放弃这班，换份工作','link'))
 show(icon('case')+'打工补仓','<small>在街区上班，点任务卡寻路，到达后按 E 或点绿色按钮。每班约 1 小时，从第一站起 90 分钟内享全额奖金，超时后续奖金减半。</small>'+jobCards()+
 btn('career',icon('cup')+'职业生涯 · 晋升 / 创业')+
 `<div class="inline menuLinks">${btn('estateTab:car',icon('taxi')+'去买车')}${btn('shop',icon('cart')+'补给 / 学编程')}</div>`)
}
function showPnl(){
 if(reduce.matches)return
 const float=document.createElement('b')
 float.className='floatcash '+tone(s.pnl)
 float.textContent=signed(s.pnl)
 document.querySelector('.scene').append(float)
 float.addEventListener('animationend',()=>float.remove(),{once:true})
}

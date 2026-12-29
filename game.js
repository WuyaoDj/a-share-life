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
 if(data){s=data.s;sound=data.sound;period=0;return true}
}
function entry([dt,kind,text],short=false){
 return `<div class="entry"><time>${dateStr(dt).slice(short?5:0)}</time><span class="tag" style="color:${colors[kind]}">${kind}</span><span>${text}</span></div>`
}
function periods(){
 return ['日K','周K','月K'].map((v,i)=>btn('period:'+i,v,i===period?'active':'')).join('')
}
function render(){
 $('date').textContent=dateStr(date())
 $('day').textContent='第 '+civilDays()+' 天'
 $('weekday').textContent='周'+'日一二三四五六'[new Date(dateStr(date()).replaceAll('.','-')).getUTCDay()]
 drawClock()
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
 $('stats').innerHTML=[['heart','健康',s.health,'#ff6275'],['bolt','精力',s.energy,'#ffda5d'],['smile','心情',s.mood,'#54e2ab']].map(([ico,n,val,col])=>`<div class="stat"><div>${icon(ico)}${n}<b>${val}</b></div><span><em style="width:${val}%;--bar:${col}"></em></span></div>`).join('')
 $('talk').textContent=s.speech
 $('recent').innerHTML=s.log.slice(0,3).map(l=>entry(l,true)).join('')
 $('worth').textContent='¥'+fmt(worth())
 $('cash').textContent=fmt(s.cash)
 $('cash').className=s.cash<0?'red':''
 $('marketValue').textContent=fmt(marketValue())
 $('pnl').textContent=signed(s.pnl)
 $('pnl').className=tone(s.pnl)
 const index=quote(0),q=quote(),item=stocks[s.stock],pos=position()
 $('index').innerHTML=`上证指数 <b class="${tone(index.change)}">${index.price.toFixed(2)}</b>${marketClosed()?'休市':colorNum(index.change,'%')}`
 $('stock').innerHTML=`${item.name} <small>${item.code}${item.simulated?' · 模拟':''}</small> ${icon('down')}`
 $('price').className=tone(q.change)
 $('price').innerHTML=`<b>${q.price.toFixed(2)}</b> ${q.open?signed(q.change)+'%':marketClosed()?'休市':'停牌'}`
 $('periods').innerHTML=periods()
 $('holding').innerHTML=`<span>持有 <b>${fmt(pos.qty,0)}</b> 股</span><span>可卖 <b>${fmt(available(),0)}</b> 股</span><span>成本 <b>${pos.qty?fmt(pos.cost/pos.qty):'--'}</b></span>`
 syncTown()
 if(!outdoors())chart()
 save()
}
function show(title,body,wide=false,lock=false){
 stopArcade()
 jobScene=null
 if($('toast').parentElement===content)document.body.append($('toast'))
 modal.className=wide?'wide':''
 modal.dataset.lock=lock?'yes':''
 content.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${title}</h2>${lock?'':btn('close','×','close')}</div><div class="stack">${body}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function dismiss(){stopArcade();jobScene=null;modal.close()}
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
 show('人生际遇 · '+name,line(dateStr(date())+' · 今日盈亏',colorNum(s.pnl))+'<p>'+text+'</p>'+options.map(([label,delta,m,h],i)=>row('resolve:'+i,label,'心情 '+signed(m,0)+'　健康 '+signed(h,0),delta?signed(delta,0)+' 元':'免费',delta<0&&s.cash< -delta)).join(''),false,true)
}
function trading(sell){
 const q=quote(),pos=position(),name=stocks[s.stock].name+(stocks[s.stock].simulated?' · 模拟行情':'')
 if(marketClosed())return toast('今日休市，下个交易日可买卖')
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
 show(action+' · '+name,`${line('成交价',fmt(q.price)+' 元 / 股')}${line(sell?'可卖数量':'可用现金',sell?max+' 股':fmt(s.cash)+' 元')}
 <label for="quantity">交易数量（股）</label><div class="num">${btn('minus','−','')}<input id="quantity" inputmode="numeric" type="number" min="1" max="${max}" value="${Math.min(max,100)}">${btn('plus','＋','')}</div>
 <div class="tabs">${['1/4','1/2','全部'].map((n,i)=>btn('ratio:'+[4,2,1][i],n,'')).join('')}</div>
 <div id="estimate" class="stack"></div>
 <small>每手 100 股，当日买入下个交易日可卖。卖出零股时需一次卖清。</small>
 ${btn('confirm:'+Number(sell),'确认'+action,'primary '+(sell?'sell':'buy'))}`)
 const input=$('quantity')
 input.oninput=()=>{
  let n=Number(input.value),[total,f]=orderCost(n,sell)
  $('estimate').innerHTML=Number.isInteger(n)&&n>0&&n<=max?line('模拟交易费用',fmt(f)+' 元')+line(sell?'预计到账':'合计支付','<b class="gold">'+fmt(total)+' 元</b>'):'<span class="red">请输入 1 至 '+max+' 之间的股数</span>'
 }
 input.oninput()
}
function stockList(){
 show('选择股票',`<input id="search" type="search" aria-label="搜索股票" placeholder="输入名称或股票代码"><div class="tabs">${['全部股票','我的持仓','涨幅排序'].map((n,i)=>btn('tab:'+i,n,i===stockTab?'active':'')).join('')}</div><div id="list" class="stack"></div>`)
 $('search').oninput=()=>{
  let term=$('search').value.trim()
  let a=stocks.map((v,i)=>({...v,i,...quote(i)})).filter(o=>o.i&&o.end&&(stockTab!==1||s.book[o.i])&&[o.name,o.realName,o.code].some(value=>value.includes(term)))
  if(stockTab===2)a.sort((x,y)=>y.change-x.change)
  $('list').innerHTML=a.map(o=>row('select:'+o.i,o.name+' '+o.code+(o.simulated?' · 模拟':''),s.book[o.i]?position(o.i).qty+' 股':'未持有',`${spark(o)}<span class="${tone(o.change)}">${fmt(o.price)}　${o.open?signed(o.change)+'%':marketClosed()?'休市':'停牌'}</span>`)).join('')||'<p>没有符合条件的股票。</p>'
 }
 $('search').oninput()
}
function positions(){
 let list=Object.keys(s.book).map(id=>{
  const p=s.book[id],change=round2(quote(id).price*p.qty-p.cost)
  return row('select:'+id,stocks[id].name+(stocks[id].simulated?' · 模拟':'')+'　'+p.qty+' 股','成本 '+fmt(p.cost/p.qty)+' · 可卖 '+(p.qty-p.locked)+' 股',colorNum(change))
 }).join('')
 show('我的持仓',line('持仓市值',fmt(marketValue())+' 元')+line('累计交易盈亏（含分红）',colorNum(s.profit))+(list||'<p>还没有持仓。点击股票名称可以切换标的。</p>')+btn('stocks','查看股票市场','primary')+btn('profile','资产与人生档案'))
}
function profile(){
 show(icon('face')+'阿强 · '+age()+' 岁',netGraph()+line('开局模式',s.mode==='adventure'?'股海冒险':'时光回溯')+line('入市日期',dateStr(calendar[s.start]))+line('初始本金',fmt(s.fund)+' 元')+line('净资产 / 历史最高',fmt(worth())+' / '+fmt(s.high))+line('交易 '+s.trades+' 次',colorNum(s.profit))+line('打工 '+s.worked+' 次',fmt(s.income)+' 元')+line('累计生活开销及折旧',fmt(s.expenses)+' 元')+line(homes[s.house][0]+' · '+cars[s.car][0],fmt(property())+' 元')+line('生活物资',s.food+' 天')+'<h3>成就 '+s.medals.length+' / 8</h3><p>'+(s.medals.join('　·　')||'人生才刚开始。')+'</p>'+btn('estate','管理房车')+btn('positions','查看持仓'))
}
function estate(){
 show('买房买车',line('可用现金',fmt(s.cash)+' 元')+['house','car'].map(type=>{
  let isCar=type==='car',items=isCar?cars:homes
  return `<h3>${isCar?'车行':'房产中介'}</h3>`+items.map(([name,cost,bonus],i)=>row('asset:'+type+':'+i,name,isCar?i?'跑滴滴每单多赚 '+bonus+' 元 · 每天养护 '+[0,15,20,55][i]+' 元':'无法跑滴滴，无养护费':i?'免租 · 每晚额外恢复 '+bonus*3+' 精力':'房租 55 元 / 天',s[type]===i?'当前':cost?'¥'+fmt(cost,0):'卖出现有',s[type]===i)).join('')
 }).join('')+'<small>换购时旧房或旧车按原价的 85% 折抵。</small>')
}
function asset(type,id){
 const data=type==='car'?cars:homes,price=data[id][1],refund=data[s[type]][1]*.85
 show('换成'+data[id][0],line('购入价',fmt(price)+' 元')+line('原资产折抵',fmt(refund)+' 元')+line('交易后现金',fmt(s.cash+refund-price)+' 元')+btn('deal:'+type+':'+id,price>refund+s.cash&&price>refund?'现金不足':'确认换购','primary',price>refund+s.cash&&price>refund)+btn('estate','返回'))
}
function job(id){
 const wage=work(id)
 if(!wage)return toast(jobProblem(id))
 check();render()
 show(jobs[id][0],`<canvas id="job" width="216" height="84"></canvas><h3>收工！收入 +${wage} 元</h3>${line('剩余精力',s.energy+' / 100')}${line('可用现金',fmt(s.cash)+' 元')}${btn('close','回家看盘','primary')}${btn('work','再找份工作')}`)
 jobScene={id};drawJob(0)
 if(s.ended)ending()
}
function shopView(){
 show('生活商店',line('现金 '+fmt(s.cash)+' 元','存粮 '+s.food+' 天')+goods.map(([name,cost,,,,,desc],id)=>row('goods:'+id,name,desc,id===5&&s.course?'已学习':'¥'+cost,s.cash<cost||id===5&&s.course)).join('')+'<small>每天自动购买 32 元的生活用品和食物，囤货可抵扣。</small>')
}
function workView(){
 show('打工补仓',btn('arcade','街机打工 · 亲自上阵赚奖金','primary')+'<small>赶时间？点下面的工作可直接结算基础工资。</small>'+line('精力 '+s.energy+' / 100','今日打工 '+s.shift+' / 2')+jobs.map(([name,cost,l,h,,desc],i)=>{
 const extra=wageExtra(i)
 return row('job:'+i,name+'　精力 -'+cost,desc,jobProblem(i)||`¥${l+extra}~${h+extra}`,!!jobProblem(i))
 }).join('')+`<div class="inline">${btn('estate','去买车')}${btn('shop','补给 / 学编程')}</div>`)
}
function showPnl(){
 if(reduce.matches)return
 const float=document.createElement('b')
 float.className='floatcash '+tone(s.pnl)
 float.textContent=signed(s.pnl)
 document.querySelector('.scene').append(float)
 float.addEventListener('animationend',()=>float.remove(),{once:true})
}

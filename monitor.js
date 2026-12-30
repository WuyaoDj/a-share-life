'use strict'
// The same live screen moves into the native dialog's top layer. The task,
// keyboard controls and market selection remain independent of the screen.
const monitorDock=document.createElement('aside')
monitorDock.id='monitorDock'
monitorDock.setAttribute('aria-label','随行看盘')
monitorDock.innerHTML=`<div class="dockHead"><strong>随行看盘</strong><span id="dockPhase"></span>
 <button data-act="stream" aria-label="随行看盘连播" title="每秒走 10 个交易分钟，收盘或触发提醒时结束">连播</button></div>
 <button class="dockQuote" data-act="dockOpen" aria-label="展开或收起行情细节">
  <span id="dockTitle"></span><b id="dockPrice"></b><span id="dockChange"></span>
  <canvas id="dockMini" width="180" height="64" aria-hidden="true"></canvas><span id="dockShort"></span>
 </button>
 <div id="dockDetail">
  <div class="dockPeriods">${['分时','日K','周K','月K'].map((name,i)=>btn('period:'+(i-1),name,'')).join('')}<small id="dockMa"></small></div>
  <div id="dockGraph" class="graph"><canvas aria-label="随行分时或 K 线图"></canvas><div class="tooltip" hidden></div></div>
  <div id="dockPosition"></div><div id="dockTotal"></div>
 </div><div id="dockSlip"></div><button class="btn" id="dockDuty" data-act="work" hidden></button>`
const compactMonitor=matchMedia('(max-width: 1000px), (max-height: 535px)')
let dockLife,shownSlip,dockExpanded=false
function streamControlAllowed(){
 return streamAllowed()&&!(modal.open&&$('quantity'))&&!document.hidden
}
function toggleStream(){
 if(!streaming&&danger())return needsStop()
 if(!streaming&&!streamControlAllowed())return toast('下次开盘后可连播')
 streaming=!streaming
 drawClock();paintMonitor()
 if(streaming)toast('连播中 · 每秒 10 分钟，收盘或触发提醒时结束')
}
function syncStream(){
 const allow=streamControlAllowed()
 if(!allow)streaming=false
 for(const button of document.querySelectorAll('button[data-act=stream]')){
  const refill=danger()&&!s.ended&&s.event===null&&unfinished()&&(!modal.open||modal.dataset.lock!=='yes'&&!$('quantity')&&!$('bagGrid'))
  button.textContent=refill?'补给':streaming?'结束连播':'连播'
  button.title=refill?needLabel()+'过低，打开背包':'每秒走 10 个交易分钟，收盘或触发提醒时结束'
  button.setAttribute('aria-pressed',String(streaming))
  button.disabled=!allow&&!refill
 }
}
function toggleMonitor(){
 dockExpanded=!dockExpanded
 dockScreen()
}
function dockScreen(){
 if(!s.life||modal.open&&$('opening')||s.ended){
  if(s.ended)hideClosing()
  monitorDock.hidden=true
  modal.classList.remove('monitorOn')
  streaming=false
  return
 }
 const latest=s.life.closings?.[0]
 if(dockLife!==s){
  dockLife=s;shownSlip=latest;dockExpanded=false;streaming=false;hideClosing()
 }
 const on=modal.open||outdoors()||compactMonitor.matches
 const host=modal.open?modal:$('monitorSlot')
 if(monitorDock.parentElement!==host)host.append(monitorDock)
 modal.classList.toggle('monitorOn',modal.open)
 document.body.classList.toggle('dockExpanded',dockExpanded)
 monitorDock.hidden=!on
 $('monitorSlot').classList.toggle('onStreet',!modal.open&&outdoors())
 if(shownSlip!==latest&&latest){
  shownSlip=latest
  ringClosing(latest)
 }
 const ticket=$('closingTicket')
 if(ticket){
  const container=on?$('dockSlip'):document.body
  if(ticket.parentNode!==container){
   if(on)container.replaceChildren(ticket)
   else container.append(ticket)
  }
 }
 paintMonitor()
}
function paintMonitor(){
 syncStream()
 if(monitorDock.hidden||!monitorDock.isConnected)return
 const d=s.life.duty,task=$('dockDuty')
 task.hidden=modal.open||!d||compactMonitor.matches
 if(!task.hidden)task.textContent=(d.paused?'继续':'工单 · ')+localJob(d.id)+'　已完成 '+d.step+'/'+dutyLimit(d)+' ›'
 const q=quote(),pos=position(),delta=round2(pos.qty*q.price-pos.cost)
 const tag=phase()+' '+clockLabel()
 $('dockPhase').textContent=dateStr(date()).slice(5)+'　'+tag
 $('dockPhase').className=canTradeNow()?'live':''
 $('dockTitle').innerHTML=stocks[s.stock].name+'<small>'+stocks[s.stock].code+(stocks[s.stock].simulated?' · 模拟股':'')+'</small>'
 $('dockPrice').textContent=q.end?fmt(q.price):'--'
 $('dockChange').textContent=pocketRate(q)
 $('dockPrice').className=$('dockChange').className=tone(q.change)
 $('dockShort').innerHTML=tag+'　今日 '+colorNum(s.pnl)
 $('dockPosition').innerHTML=pos.qty?
  line('持有 '+fmt(pos.qty,0)+' 股','可卖 '+fmt(available(),0)+' 股')+line('成本 '+fmt(pos.cost/pos.qty),'浮盈亏 '+colorNum(delta)):
  line('未持有','可用 '+priceTag(s.cash))
 $('dockTotal').innerHTML=line('今日盈亏',colorNum(s.pnl))+line('净资产',priceTag(worth()))
 for(const button of monitorDock.querySelectorAll('.dockPeriods button'))button.setAttribute('aria-pressed',String(button.dataset.act==='period:'+period))
 monitorDock.querySelector('.dockQuote').setAttribute('aria-expanded',String(dockExpanded))
 if(compactMonitor.matches)miniTrace(q)
 if(!$('closingTicket'))$('dockSlip').innerHTML=latestSummary()
 chart(s.stock,false,true)
}
function latestSummary(){
 const a=s.life.closings?.[0]
 return a?'<span>'+dateStr(a.date).slice(5)+' 收盘　净变动 '+colorNum(a.net)+'</span>':'<span>15:00 收盘结算</span>'
}
function miniTrace(q){
 const p=$('dockMini').getContext('2d')
 p.clearRect(0,0,180,64)
 const data=period===-1?todayPrices(stocks[s.stock].rows,q):
  barsFor(s.stock,period).slice(-32).map(r=>r[2])
 if(!data.length)return
 const hi=Math.max(...data),lo=Math.min(...data)
 const x=i=>4+i*172/Math.max(1,data.length-1),y=v=>hi===lo?32:6+(hi-v)*52/(hi-lo)
 p.strokeStyle='#4a667a';p.setLineDash([6,5]);p.beginPath();p.moveTo(0,32);p.lineTo(180,32);p.stroke();p.setLineDash([])
 p.beginPath();data.forEach((v,i)=>p.lineTo(x(i),y(v)))
 p.lineWidth=3;p.strokeStyle='#7ee9ff';p.stroke()
 p.fillStyle='#ffda88';p.fillRect(x(data.length-1)-4,y(data.at(-1))-4,8,8)
}
compactMonitor.addEventListener('change',dockScreen)
new ResizeObserver(()=>{if(!monitorDock.hidden)chart(s.stock,false,true)}).observe(monitorDock.querySelector('#dockGraph'))

let bellTimer
function slipRemark(a){
 if(a.pnl<0&&a.wages>=-a.pnl)return '收盘绿了，今天的工资扳回一局。'
 if(a.pnl<0&&a.wages)return '今天的辛苦钱，替账户挡了 '+priceTag(a.wages)+'。'
 if(a.pnl>0&&a.wages)return '两头都有进账，今晚给橘子加餐。'
 if(a.pnl>0)return '今天收红，回家路上买份生煎。'
 if(a.pnl<0)return '先合上电脑，去江边吹吹风。'
 return a.wages?'今天的底气，来自这份工。':'收市铃响了，去街上走走吧。'
}
function slipBody(a){
 return `<div class="slipFigure"><span>${a.partial?'续档后':'今日'}净资产变化</span>${colorNum(a.net)}</div>
  ${line('证券盈亏',colorNum(a.pnl))}${line('打工收入',colorNum(a.wages))}
  ${a.other?line('其他收入',colorNum(a.other)):''}${line('生活开支与折旧',colorNum(a.spent?-a.spent:0))}
  ${line('收盘净资产',priceTag(a.worth))}<p>${slipRemark(a)}</p>
  ${a.partial?'<small>首日只统计续档后的收支和净变动，证券盈亏为全天数据。</small>':''}`
}
function hideClosing(){
 clearTimeout(bellTimer)
 $('closingTicket')?.remove()
 if($('dockSlip')&&s.life)$('dockSlip').innerHTML=latestSummary()
}
function ringClosing(a){
 hideClosing()
 const ticket=document.createElement('div')
 ticket.id='closingTicket';ticket.setAttribute('role','status')
 ticket.innerHTML=`<div class="closeRibbon">${icon('bell')}${dateStr(a.date)}　15:00　收盘
 <button data-act="hideSlip" aria-label="收起收盘账单">×</button></div>
 <div class="closeBody">${slipBody(a)}</div>
 <div class="closeSmall">打工 +${fmt(a.wages,0)}　支出 ${fmt(a.spent,0)}　净 ${colorNum(a.net)}</div>`
 document.body.append(ticket)
 beep(a.pnl<0?2:1)
 if(!reduce.matches){
  const figure=ticket.querySelector('.slipFigure b'),start=performance.now()
  function count(t){
   if(!ticket.isConnected)return
   const k=Math.min(1,(t-start)/720)
   figure.textContent=signed(round2(a.net*(1-(1-k)**3)))
   if(k<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
 }
 bellTimer=setTimeout(hideClosing,7800)
}
function closingBook(){
 hideClosing()
 const entries=s.life.closings||[]
 show(icon('bell')+'收盘账单','<small>最近 20 个交易日 · 每天 15:00 截账，晚间收支不计入收盘快照。</small>'+
  (entries.map((a,i)=>`<details class="closingRecord" ${i?'':'open'}><summary>${dateStr(a.date)}　上证 ${colorNum(a.index,'%')}　${colorNum(a.net)}</summary>${slipBody(a)}</details>`).join('')||'<p>首份账单会在交易日 15:00 送到。</p>')+btn('close','合上账本','primary'))
}

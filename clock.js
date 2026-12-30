'use strict'
const clockRate=48,streamRate=600
let streaming=false
const dayMs=86400000,wakeMinute=9*60

function clockLabel(){
 return minuteText(minuteOfDay())
}

function drawClock(){
 const label=clockLabel()
 const rate=s.ended?'结束':s.event!==null?'暂停':(streaming?streamRate:clockRate)+'×'
 if($('clock').textContent!==label){$('clock').textContent=label;updateLifeHUD()}
 if($('rate').textContent!==rate)$('rate').textContent=rate
 const device=$('pocketClock')
 if(device&&device.textContent!==label)device.textContent=label
}

// One path for natural time, fast-forward and early bed. Stop for decisions.
function elapseGame(amount){
 const start=date(),alerts=streaming?(s.priceAlerts||[]).filter(a=>!a.hit):[]
 while(amount>0&&!s.ended&&s.event===null){
  const now=s.clockMs||0
  let stop=dayMs
  if(unfinished()){
   const m=minuteOfDay()
   stop=closeAt*minuteMs
   // Holdings can hit a new peak or a game ending even during a skip.
   if(Object.keys(s.book).length||streaming)stop=minuteMs*(m<openAt?openAt:m>=breakAt&&m<resumeAt?resumeAt:m+1)
  }
  const step=Math.min(amount,stop-now)
  markTo(now+step)
  amount-=step
  if(streaming&&(alerts.some(a=>a.hit)||!streamAllowed())){
   streaming=false
   break
  }
  if(s.clockMs>=dayMs){
   advance(1,false,true)
   // No next date exists on the final historical session. Keep its closing valuation.
   if(s.clockMs>=dayMs)s.clockMs=s.ended?dayMs-1:0
  }
 }
 return start!==date()
}
const streamAllowed=()=>!s.ended&&s.event===null&&unfinished()
function tickClock(elapsed){
 if(!streaming)return elapseGame(elapsed*clockRate)
 if(!streamAllowed()){streaming=false;return false}
 // Streaming shares all normal price, fee and alert boundaries. Bound a
 // delayed frame so a backgrounded browser cannot race through a session.
 return elapseGame(Math.min(1500,elapsed)*streamRate)
}
function sleepUntilMorning(){
 if(s.ended||s.event!==null)return false
 streaming=false
 elapseGame(dayMs-(s.clockMs||0)+wakeMinute*minuteMs)
 return true
}

function sleepNow(){
 const button=$('sleep')
 if(button.disabled||modal.open)return
 const wasReady=s.reviewReady,energy=s.energy,expenses=s.expenses
 if(!sleepUntilMorning())return
 resetMove()
 button.disabled=true
 setTimeout(()=>{button.disabled=false},1500)
 showNewDay(wasReady)
 if(modal.open)return
 const notice=document.createElement('div')
 notice.className='daybreak'
 notice.setAttribute('role','status')
 notice.innerHTML=`${icon('moon')}<b>${dateStr(date())}　${clockLabel()}</b>
  <span>${marketClosed()?'今日休市':minuteText(openAt)+' 开盘'}　${s.energy===energy?'精力已满':'精力 +'+(s.energy-energy)}　开支 ¥${fmt(s.expenses-expenses,0)}</span>`
 document.body.append(notice)
 setTimeout(()=>notice.remove(),1750)
}

function updateClock(elapsed){
 if(s.ended||s.event!==null){streaming=false;return drawClock()}
 const wasReady=s.reviewReady,before=phase(),index=minuteIndex(minuteOfDay())
 const playing=streaming,newDay=tickClock(elapsed)
 if(playing!==streaming)syncStream()
 drawClock()
 const current=phase(),changed=before!==current
 if(newDay||s.ended||s.event!==null||(changed&&current==='已收盘')){
  showNewDay(wasReady)
 }else if(changed||(unfinished()&&index!==minuteIndex(minuteOfDay()))){
  refreshQuotes()
 }else{
  drawSession()
  if(!monitorDock.hidden&&$('dockPhase').textContent.indexOf(clockLabel())<0)paintMonitor()
 }
}

function showNewDay(wasReady){
 // Expire the order before accepting a price from another session.
 if($('quantity'))dismiss()
 render()
 if(modal.open){
  // Replace stale shop tickets when a calendar jump changes the price list.
  if($('roomStrip')&&content.querySelector('[data-act^="goods:"]'))shopView()
  else if(content.querySelector('[data-act="meal:0"]'))visit('noodle')
  else if(content.querySelector('[data-act^="outingDate:"]')){
   lovePage(content.querySelector('[data-act^="outingDate:"]').dataset.act.split(':')[1])
  }else refreshMarketDialog()
 }
 if(s.ended)ending()
 else if(s.event!==null)lifeEvent()
 else if(!wasReady&&s.reviewReady&&!modal.open)toast('90 天消费回顾已送达，打开人生相册查看。')
 else if(s.pnl&&!modal.open)showPnl()
}

function startClock(){
 let last=performance.now()
 function update(){
  const now=performance.now()
  const elapsed=now-last
  last=now
  updateClock(elapsed)
 }
 setInterval(update,250)
 setInterval(()=>save(),15000)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)streaming=false
  syncStream()
  update()
  if(document.hidden)save()
 })
 window.addEventListener('pagehide',()=>{update();save()})
 window.addEventListener('pageshow',()=>{last=performance.now()})
}

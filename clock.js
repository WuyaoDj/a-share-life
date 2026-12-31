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
function elapseGame(amount,protect=false,stopAtAlert=false,once=false){
 if(once)autoSnack(true)
 const start=date(),alerts=(streaming||stopAtAlert)?(s.priceAlerts||[]).filter(a=>!a.hit):[]
 while(amount>0&&!s.ended&&s.event===null){
  if((protect||streaming)&&danger()){streaming=false;break}
  const now=s.clockMs||0
  let stop=dayMs
  if(unfinished()){
   const m=minuteOfDay()
   stop=closeAt*minuteMs
   // Holdings can hit a new peak or a game ending even during a skip.
   if(Object.keys(s.book).length||streaming||alerts.length)stop=minuteMs*(m<openAt?openAt:m>=breakAt&&m<resumeAt?resumeAt:m+1)
  }
  // Split at meal boundaries, independently of trading hours and frame rate.
  const nextMeal=(Math.floor(now/(20*minuteMs))+1)*20*minuteMs
  if(bagState())stop=Math.min(stop,nextMeal)
  const post=s.life?.folio?.queue[0]
  if(post)stop=Math.min(stop,Math.max(now,(post.at-dayNumber()*1440)*minuteMs))
  const step=Math.min(amount,stop-now)
  markTo(now+step)
  if(bagState()&&!s.ended&&now+step===nextMeal)needTick(nextMeal/minuteMs,once)
  amount-=step
  if(s.clockMs>=dayMs&&!s.ended){
   advance(1,false,true)
   // No next date exists on the final historical session. Keep its closing valuation.
   if(s.clockMs>=dayMs)s.clockMs=s.ended?dayMs-1:0
  }
  const delivered=post&&deliverPosts()
  if(((streaming||stopAtAlert)&&alerts.some(a=>a.hit))||(streaming&&(delivered||!streamAllowed()))){
   streaming=false
   break
  }
 }
 return start!==date()
}
const streamAllowed=()=>!danger()&&!s.ended&&s.event===null&&unfinished()
function tickClock(elapsed){
 if(!streaming)return elapseGame(elapsed*clockRate)
 if(!streamAllowed()){streaming=false;return false}
 // Streaming shares all normal price, fee and alert boundaries. Bound a
 // delayed frame so a backgrounded browser cannot race through a session.
 return elapseGame(Math.min(1500,elapsed)*streamRate)
}
function sleepUntilMorning(once=false){
 if(s.ended||s.event!==null)return false
 streaming=false
 elapseGame(dayMs-(s.clockMs||0)+wakeMinute*minuteMs,true,false,once)
 return true
}

function sleepNow(once=false){
 const button=$('sleep')
 if(button.disabled||modal.open)return
 const wasReady=s.reviewReady,energy=s.energy,expenses=s.expenses
 if(!sleepUntilMorning(once))return
 resetMove()
 button.disabled=true
 setTimeout(()=>{button.disabled=false},1500)
 showNewDay(wasReady)
 if(modal.open||needsStop())return
 morningView({energy:s.energy-energy,spent:round2(s.expenses-expenses)})
}

function updateClock(elapsed){
 if(s.ended||s.event!==null){streaming=false;return drawClock()}
 const wasReady=s.reviewReady,before=phase(),index=minuteIndex(minuteOfDay())
 const seatActive=modal.open&&$('netTime'),startedAt=seatActive&&dayNumber()*dayMs+s.clockMs
 const deliveries=folio().queue.length
 const playing=streaming,oldNeeds=needsSignature(),beforeLow=Math.min(s.satiety,s.mood),newDay=tickClock(elapsed)
 if(seatActive&&!s.ended&&s.event===null)updateSeat(dayNumber()*dayMs+s.clockMs-startedAt)
 if(modal.open&&$('pcClock'))$('pcClock').textContent=clockLabel()
 if(oldNeeds!==needsSignature())refreshNeeds(beforeLow)
 if(deliveries!==folio().queue.length&&!s.ended){
  updateExtras();save()
  refreshPostPage()
  if(!modal.open)toast('新消息 · '+folioUnread()+' 份股东来信，点信封查看')
 }
 if(playing!==streaming||(beforeLow<=15)!==danger())syncStream()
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
  if(modal.classList.contains('storePanel'))shopView(shopTab,shopQty)
  else if(modal.classList.contains('bagPanel'))openBag(bagTab,bagPick)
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
  if(!document.hidden)updateClock(elapsed)
 }
 setInterval(update,250)
 setInterval(()=>save(),15000)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)streaming=false
  last=performance.now()
  syncStream()
  update()
  if(document.hidden)save()
 })
 window.addEventListener('pagehide',()=>{update();save()})
 window.addEventListener('pageshow',()=>{last=performance.now()})
}

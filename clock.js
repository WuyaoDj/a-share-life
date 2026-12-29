'use strict'
const clockRate=48
const dayMs=86400000

function clockLabel(){
 return minuteText(minuteOfDay())
}

function drawClock(){
 const label=clockLabel()
 const rate=s.ended?'结束':s.event!==null?'暂停':clockRate+'×'
 if($('clock').textContent!==label){$('clock').textContent=label;updateLifeHUD()}
 if($('rate').textContent!==rate)$('rate').textContent=rate
 const device=$('pocketClock')
 if(device&&device.textContent!==label)device.textContent=label
}

// One path for natural time, fast-forward and early bed. Stop for decisions.
function elapseGame(amount){
 const start=date()
 while(amount>0&&!s.ended&&s.event===null){
  const now=s.clockMs||0
  let stop=dayMs
  if(unfinished()){
   const m=minuteOfDay()
   stop=closeAt*minuteMs
   // Holdings can hit a new peak or a game ending even during a skip.
   if(Object.keys(s.book).length)stop=minuteMs*(m<openAt?openAt:m>=breakAt&&m<resumeAt?resumeAt:m+1)
  }
  const step=Math.min(amount,stop-now)
  markTo(now+step)
  amount-=step
  if(s.clockMs>=dayMs){
   advance(1,false,true)
   // No next date exists on the final historical session. Keep its closing valuation.
   if(s.clockMs>=dayMs)s.clockMs=s.ended?dayMs-1:0
  }
 }
 return start!==date()
}
function tickClock(elapsed){
 return elapseGame(elapsed*clockRate)
}
function sleepUntilMorning(){
 if(s.ended||s.event!==null)return false
 elapseGame(dayMs-(s.clockMs||0)+8*3600000)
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
 notice.innerHTML=`${icon('moon')}<b>${dateStr(date())}　08:00</b>
  <span>${marketClosed()?'今日休市':'交易日'}　${s.energy===energy?'精力已满':'精力 +'+(s.energy-energy)}　开支 ¥${fmt(s.expenses-expenses,0)}</span>`
 document.body.append(notice)
 setTimeout(()=>notice.remove(),1750)
}

function updateClock(elapsed){
 if(s.ended||s.event!==null)return drawClock()
 const wasReady=s.reviewReady,before=phase(),index=minuteIndex(minuteOfDay())
 const newDay=tickClock(elapsed)
 drawClock()
 const current=phase(),changed=before!==current
 if(newDay||s.ended||s.event!==null||(changed&&current==='已收盘')){
  showNewDay(wasReady)
 }else if(changed||(unfinished()&&index!==minuteIndex(minuteOfDay()))){
  refreshQuotes()
 }else drawSession()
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
  update()
  if(document.hidden)save()
 })
 window.addEventListener('pagehide',()=>{update();save()})
 window.addEventListener('pageshow',()=>{last=performance.now()})
}

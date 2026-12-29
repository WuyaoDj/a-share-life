'use strict'
const clockRate=48
const dayMs=86400000

function clockLabel(){
 const minutes=Math.floor((s.clockMs??0)/60000)
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
}

function drawClock(){
 const label=clockLabel()
 const rate=s.ended?'结束':s.event!==null?'暂停':clockRate+'×'
 if($('clock').textContent!==label)$('clock').textContent=label
 if($('rate').textContent!==rate)$('rate').textContent=rate
}

function tickClock(elapsed){
 if(s.ended||s.event!==null)return
 s.clockMs=(s.clockMs??0)+elapsed*clockRate
 if(s.clockMs<dayMs)return false

 while(s.clockMs>=dayMs){
  s.clockMs-=dayMs
  advance(1,false,true)
  if(s.ended||s.event!==null){
   s.clockMs=0
   break
  }
 }
 return true
}

function updateClock(elapsed){
 const wasReady=s.reviewReady
 if(!tickClock(elapsed))return drawClock()
 // Expire yesterday's order form before accepting a different closing price.
 if($('quantity'))dismiss()
 render()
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

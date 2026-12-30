'use strict'
// The daily bar is the source of truth. Only expose the prefix reached by the game clock.
const minuteMs=60000,openAt=570,breakAt=690,resumeAt=780,closeAt=900
const minuteOfDay=()=>Math.floor((s.clockMs||0)/minuteMs)
const minuteText=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
const tapeTime=i=>minuteText(i<=120?openAt+i:resumeAt+i-120)
const minuteIndex=m=>m<openAt?-1:m<=breakAt?m-openAt:m<resumeAt?120:Math.min(240,120+m-resumeAt)
const oldClose=()=>s.legacyClose===date()
function beginSession(fresh=false){
 if(s.intraday)return
 s.intraday=true
 s.clockMs??=0
 if(fresh)s.clockMs=openAt*minuteMs
 else if(!marketClosed()&&minuteOfDay()<closeAt)s.legacyClose=date()
}
function phase(){
 if(marketClosed())return '休市'
 if(oldClose())return '旧档已收盘'
 const m=minuteOfDay()
 return m<openAt?'盘前':m<breakAt?'早盘':m<resumeAt?'午休':m<closeAt?'午盘':'已收盘'
}
const canTradeNow=()=>!s.ended&&s.event===null&&!marketClosed()&&(!s.intraday||['早盘','午盘'].includes(phase()))
const unfinished=()=>s.intraday&&!oldClose()&&!marketClosed()&&minuteOfDay()<closeAt
const completedDay=()=>calendar[s.day-(unfinished()?1:0)]??0
function sessionMessage(){
 if(marketClosed())return '今日休市，下一交易日开盘后可买卖'
 if(phase()==='盘前')return '09:30 开盘后可买卖'
 if(phase()==='午休')return '午间休市，13:00 继续交易'
 return '今天已收盘，下一交易日可买卖'
}

// Seeds are independent of the character's event RNG. Market and sector waves
// are shared by constituents. Bridges pin open, both extrema and the exact close.
const tapeKeys=new WeakMap()
for(const [code,,rows] of [...HISTORY,...INDEX_HISTORY])tapeKeys.set(rows,code)
const tapeIndustry=new Map(STOCK_CATALOG.map(([code,,,,industry])=>[code,industry]))
function tapeRandom(seed){
 let state=17
 for(const ch of String(seed))state=(Math.imul(state,31)+ch.charCodeAt(0))>>>0
 const next=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 // Decorrelate sequential ticker codes before choosing the day's turning points.
 next();next();next()
 return next
}
function wave(seed){
 const random=tapeRandom(seed),out=new Float64Array(241)
 for(let i=1;i<=240;i++)out[i]=out[i-1]*.945+random()+random()-1
 return out
}
const tapes=new WeakMap()
let waveDate=0
const waves=new Map()
function minuteTape(rows,r){
 const cached=tapes.get(rows)
 if(cached?.row===r)return cached
 const [day,open,close,rawHigh,rawLow,volume]=r
 const high=Math.max(rawHigh,open,close),low=rawLow>0?Math.min(rawLow,open,close):Math.min(open,close)
 const code=tapeKeys.get(rows)||'legacy'+rows[0][0]+'-'+rows[0][1]
 if(waveDate!==day){waves.clear();waveDate=day}
 const shared=key=>{
  if(!waves.has(key))waves.set(key,wave(day+':'+key))
  return waves.get(key)
 }
 const broad=shared('market'),sector=shared(tapeIndustry.get(code)||'index')
 const seed=day+':'+code,random=tapeRandom(seed),own=wave(seed+':noise')
 const noise=i=>.49*broad[i]+.32*sector[i]+.74*own[i]
 const prices=new Int32Array(241),highs=new Int32Array(241),lows=new Int32Array(241)
 const volumes=new Float64Array(241),average=new Float64Array(241)
 const range=high-low,highFirst=random()<.5-.28*(close-open)/(range||1)
 // Either session can contain both extremes. Keep enough time for the move between them.
 const separation=28+Math.floor(160*random())
 const early=5+Math.floor(random()*(231-separation)),late=early+separation
 const anchors=[[0,open],[early,highFirst?high:low],[late,highFirst?low:high],[240,close]]
 for(let k=1;k<anchors.length;k++){
  const [a,from]=anchors[k-1],[b,to]=anchors[k]
  for(let i=a;i<=b;i++){
   const u=(i-a)/(b-a)
   const offset=noise(i)-(1-u)*noise(a)-u*noise(b)
   const raw=from+(to-from)*u+offset*range*.078
   // Reflect overshoots instead of long flat runs against the daily bounds.
   const reflected=raw>high?high-(raw-high)*.55:raw<low?low+(low-raw)*.55:raw
   prices[i]=Math.round(Math.max(low,Math.min(high,reflected)))
  }
 }
 let weight=0
 for(let i=0;i<=240;i++){
  highs[i]=i?Math.max(prices[i],highs[i-1]):open
  lows[i]=i?Math.min(prices[i],lows[i-1]):open
  const move=i?Math.abs(prices[i]-prices[i-1])/(range||1):.2
  weight+=(.55+random())*(1+2*Math.pow((i-120)/120,4)+move*14)
  volumes[i]=weight
 }
 let amount=0
 for(let i=0;i<=240;i++){
  volumes[i]=Math.round(volume*volumes[i]/weight)
  amount+=prices[i]*(volumes[i]-(volumes[i-1]||0))
  average[i]=volumes[i]?amount/volumes[i]:prices[i]
 }
 const tape={row:r,prices,highs,lows,volumes,average}
 tapes.set(rows,tape)
 return tape
}
// Intraday views are scoped to the civil date. A valuation can refer to
// the last exchange session on a holiday, but its tape belongs to that day.
function todayTapeEnd(q){
 if(!s.intraday||oldClose()||marketClosed()||!q.open||q.r?.[0]!==date())return -1
 return minuteIndex(minuteOfDay())
}
function todayPrices(rows,q){
 const end=todayTapeEnd(q)
 return end<0?[]:minuteTape(rows,rows[q.end-1]).prices.slice(0,end+1)
}
function visibleBar(rows,r,prev){
 if(!r||r[0]!==date()||!unfinished())return r
 const i=minuteIndex(minuteOfDay())
 const bar=r.slice()
 if(i<0){
  const base=prev?Math.round(previousClose(r,prev)*100):0
  bar.fill(base,1,5);bar[5]=0
 }else{
  const t=minuteTape(rows,r)
  bar[2]=t.prices[i];bar[3]=t.highs[i];bar[4]=t.lows[i];bar[5]=t.volumes[i]
 }
 return bar
}
function visibleSeries(rows,q,count){
 const prefix=rows.slice(Math.max(0,q.end-count),q.end)
 if(prefix.length){
  if(q.r[0]===date()&&unfinished()&&minuteOfDay()<openAt)prefix.pop()
  else prefix[prefix.length-1]=q.r
 }
 return prefix
}
function closeSession(){
 if(s.life)settleChronicle()
 if(typeof refreshRumor==='function')refreshRumor()
 settleSlips()
 for(const id in s.book){
  recordLimit(id,quote(id))
 }
 const q=quote(0)
 log('市场','上证指数收于 '+fmt(q.price)+' 点，'+signed(q.change)+'%。')
 if(s.pnl)log('账户','今日交易盈亏 '+signed(s.pnl)+' 元。')
 const base=s.exposure||0
 if(base)adjust(0,0,Math.max(-9,Math.min(7,Math.round(100*s.pnl/base))))
 if(!s.ended)encounter(false,base)
 check()
}
function markTo(ms){
 const before=minuteOfDay(),after=Math.floor(ms/minuteMs)
 if(!s.intraday||marketClosed()||oldClose()||minuteIndex(before)===minuteIndex(after)){
  s.clockMs=ms;return
 }
 const old=marketValue()
 s.clockMs=ms
 const value=marketValue(),move=round2(value-old)
 s.pnl=round2(s.pnl+move);s.profit=round2(s.profit+move)
 s.high=Math.max(s.high,worth())
 if(s.life&&s.exposure)marketFeeling()
 scanAlerts(minuteIndex(before)+1,minuteIndex(after))
 if(before<closeAt&&after>=closeAt)closeSession()
 else if(worth()<-20000)check()
}
function boardSnapshot(){
 const rows=[0,s.stock].map(id=>{
  const q=quote(id),label=id?stocks[id].name:'上证指数'
  const change=q.open?signed(q.change)+'%':marketClosed()?'休市':'停牌'
  return {up:q.change>=0,text:label+'  '+q.price.toFixed(2)+'  '+change}
 })
 return {rows,date:date(),phase:phase()}
}
function scanAlerts(first,last){
 for(const alert of s.priceAlerts||[]){
  if(alert.hit)continue
  const rows=stocks[alert.id].rows,q=quote(alert.id)
  if(!q.open)continue
  const tape=minuteTape(rows,rows[q.end-1])
  for(let i=first;i<=last;i++){
   const price=tape.prices[i]/100
   if(alert.up?price<alert.target:price>alert.target)continue
   alert.hit=date()
   const msg=tapeTime(i)+' '+stocks[alert.id].name+(alert.up?' 涨至 ¥':' 跌至 ¥')+fmt(price)
   alert.message=msg
   log('市场','价格提醒 · '+msg)
   if(typeof toast==='function')toast(msg)
   break
  }
 }
}

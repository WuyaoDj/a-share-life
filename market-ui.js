'use strict'
// Keep time-sensitive elements current without resetting the player's input or scroll.
function drawSession(){
 const status=phase(),label=status+' '+clockLabel(),el=$('sessionStatus')
 if(el.textContent!==label||el.classList.contains('live')!==canTradeNow()){
  el.textContent=label
  if($('jumpTime'))$('jumpTime').textContent=clockLabel()
  if($('detailTime'))$('detailTime').textContent=label
  el.classList.toggle('live',canTradeNow())
  $('skipLabel').textContent=canTradeNow()?'快进':status==='午休'?'至午后':'至开盘'
 }
 const count=(s.priceAlerts||[]).filter(a=>!a.hit).length
 const text=count?String(count):''
 if($('alertCount').textContent!==text)$('alertCount').textContent=text
}
function refreshQuotes(){
 if(!outdoors()&&!$('flatPreview').hidden)updateCover()
 updateLifeHUD()
 const last=Number($('price').dataset.price)
 drawWallet()
 const price=quote().price
 if(price!==last&&last&&!reduce.matches){
  $('price').animate([{backgroundColor:price>last?'#ff656344':'#1fffb837'},{backgroundColor:'transparent'}],{duration:620})
 }
 if(!outdoors())renderMarket(true)
 else{drawSession();syncPocket()}
 if(modal.open)refreshMarketDialog()
 paintMonitor()
 if(s.log[0]?.[1]==='市场')$('recent').innerHTML=s.log.slice(0,3).map(l=>entry(l,true)).join('')
}
function refreshMarketDialog(){
 if($('pocketChart'))refreshPocket()
 if($('pocketSearch'))refreshPicker()
 if($('quantity')){
  if(!canTradeNow()){dismiss();toast(sessionMessage());return}
  $('quantity').oninput()
 }
 if($('search'))$('search').oninput()
 if($('livePositions'))$('livePositions').innerHTML=positionBody()
 if($('liveWall'))$('liveWall').innerHTML=monitorQuotes(+$('liveWall').dataset.count)
 if($('liveHall'))$('liveHall').innerHTML=hallQuotes()
 if($('large')){
  const id=Number($('large').dataset.stock),item=chartItem(id)
  $('largeDate').textContent=dateStr(period===-1?date():calendar[s.day])
  $('liveDetail').innerHTML=indexDetail(item)
  chart(id,true)
 }
 if($('alertTarget'))drawAlerts()
 if($('jumpChoices'))drawJump()
}

function jumpMenu(message=''){
 show(icon('skip')+'行情快进',(message?'<p>'+message+'</p>':'')+
  '<div class="stack" id="jumpChoices"></div><small>快进会结算沿途的行情和每日开支。遇到人生际遇时暂停，等你做决定。</small>')
 drawJump()
}
function drawJump(){
 const m=minuteOfDay(),today=utcDate(date()),status=phase()
 const jumps=[]
 const add=(label,to,d=today)=>{
  const when=d+to*minuteMs
  if(jumps.some(j=>j.when===when))return
  jumps.push({when,html:btn('skipTime:'+when,label+'　'+minuteText(to),jumps.length?'btn':'primary')})
 }
 if(status==='盘前')add('到开盘',openAt)
 if(canTradeNow()){
  const stop=m<breakAt?breakAt:closeAt
  add(m+15<=stop?'前进 15 分钟，至':'快进到',Math.min(m+15,stop))
 }
 if(unfinished()&&m<resumeAt)add('到午后开盘',resumeAt)
 if(unfinished())add('到今日收盘',closeAt)
 const next=calendar[s.day+1]
 if(next)add('下一交易日 '+dateStr(next).slice(5),openAt,utcDate(next))
 $('jumpChoices').innerHTML=line(dateStr(date())+' · '+status,'<b id="jumpTime">'+clockLabel()+'</b>')+
  (oldClose()?'<small>旧存档今天已按收盘价结算，下一交易日开始显示分时走势。</small>':'')+
  nextPostButton()+(jumps.map(j=>j.html).join('')||'<p>已到历史行情最后一天。</p>')
}
function skipTime(target,once=false){
 const amount=target-utcDate(date())-(s.clockMs||0)
 if(!(amount>0))return drawJump()
 const wasReady=s.reviewReady,watching=(s.priceAlerts||[]).filter(a=>!a.hit)
 dismiss()
 elapseGame(amount,true,true,once)
 showNewDay(wasReady)
 if(!modal.open&&needsStop())return
 const hits=watching.filter(a=>a.hit)
 if(hits.length){
  toast(hits.length===1?'到价提醒 · '+hits[0].message:hits.length+' 条到价提醒，点「提醒」查看记录')
 }else if(!modal.open&&(wasReady||!s.reviewReady)){
  toast(dateStr(date())+'　'+clockLabel()+' · '+phase())
 }
}

function alertsMenu(){
 const q=quote()
 show(icon('bell')+'股价提醒',
  line(stocks[s.stock].name,'<b id="alertQuote"></b>')+
  (outdoors()?btn('pocket','‹ 返回随身看盘'):'')+
  '<label for="alertTarget">目标价（元）</label><input id="alertTarget" type="number" min="0.01" step="0.01" inputmode="decimal" value="'+(q.price?round2(q.price*1.03).toFixed(2):'')+'">'+
  '<div class="tabs">'+[-5,-3,3,5].map(n=>btn('target:'+n,signed(n,0)+'%','')).join('')+'</div>'+
  btn('setAlert','添加提醒','primary')+
  '<small>高于现价设为涨至，低于现价设为跌至。逛街、打工或快进时也会记录，触发一次后停止，不会自动下单。</small><div id="alertList" class="stack"></div>')
 drawAlerts()
}
function drawAlerts(){
 const q=quote()
 $('alertQuote').innerHTML=fmt(q.price)+' 元　'+colorNum(q.change,'%')
 $('alertList').innerHTML=(s.priceAlerts||[]).map((a,i)=>
  row('removeAlert:'+i,stocks[a.id].name+' · '+(a.up?'涨至':'跌至')+' ¥'+fmt(a.target),
   a.hit?dateStr(a.hit)+' '+a.message:'等待触发',a.hit?'清除':'取消')).join('')
}
function addAlert(){
 const target=round2(Number($('alertTarget').value)),price=quote().price
 if(!Number.isFinite(target)||target<=0||target>1000000||target===price)return toast('请输入与现价不同的有效目标价')
 if(!price)return toast('首日开盘后可设置提醒')
 const alerts=s.priceAlerts??=[]
 if(alerts.some(a=>!a.hit&&a.id===s.stock&&a.target===target))return toast('这个价格已有提醒')
 if(alerts.length>=20)return toast('最多保留 20 条提醒，请先清除旧记录')
 alerts.unshift({id:s.stock,target,up:target>price})
 save();drawAlerts();drawSession();if(outdoors())syncPocket()
}

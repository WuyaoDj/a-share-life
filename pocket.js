'use strict'
// The pocket terminal is a view of the current stock. Looking at it does not
// change the route, parking bay, trading session or selected K-line interval.
function pocketGlyph(canvas,period){
 const p=canvas.getContext('2d'),[b,edge]=brushes(p)
 p.clearRect(0,0,23,30)
 const old=period<2,top=old?4:1
 if(old){edge(16,0,4,8,'#e9c079');b(17,1,2,3,'#fff3ce')}
 edge(3,top,17,29-top,'#8e684d');b(2,top+2,19,25-top,'#10172a')
 b(3,top+2,17,24-top,'#ffc373');b(4,top+1,15,26-top,'#ffe7a8')
 edge(4,top+2,15,old?14:21,old?'#224540':'#164162')
 b(9,top+1,5,1,'#8d5246')
 for(let j=0;j<6;j++){
  const yy=top+(old?11:16)-[1,4,2,5,7,8][j],x=6+j*2
  b(x,yy,1,3,j===2?'#68ffd4':'#ff8176')
  if(!old)b(x,yy+4,1,top+21-yy-4,'#30708e')
 }
 if(old)for(let j=0;j<3;j++)for(let i=0;i<3;i++)b(6+4*i,top+17+j*2,3,1,'#64455c')
 else edge(10,25,3,2,'#523d57')
 b(5,top+3,4,1,'#caffea');b(4,27,15,1,'#bc7944')
}
function pocketRate(q){
 if(!q.end)return '暂无'
 return !q.open?(marketClosed()?'休市':'停牌'):phase()==='盘前'?'盘前':rateText(q.change)
}
const pocketTitle=()=>hasTradingPhone()?tradingPhone.name+' · 随身交易':'随身看盘'
function syncPocket(){
 const c=$('pocketGlyph'),era=hasTradingPhone()?3:eraId(date()),q=quote()
 if(c.dataset.era!==String(era)){pocketGlyph(c,era);c.dataset.era=era}
 const key=$('pocketKey'),text=$('pocketQuote')
 if(key.getAttribute('aria-label')!==pocketTitle()){
  key.setAttribute('aria-label',pocketTitle());key.title=pocketTitle()+' (Q)'
 }
 key.classList.toggle('pending',(s.priceAlerts||[]).some(a=>!a.hit))
 const html=`<span>${stocks[s.stock].name}</span><b class="${tone(q.change)}">${pocketRate(q)}</b>`
 if(text.innerHTML!==html)text.innerHTML=html
}
function openPocket(){
 const item=stocks[s.stock]
 show(pocketTitle(),`<div class="handset" id="handset">
  <div class="signal"><span class="barsSignal" aria-hidden="true">▂▄▆</span><span id="pocketDate">${dateStr(date())}</span><span id="pocketClock"></span><em id="pocketPhase"></em></div>
  <div class="pocketHead">
   ${btn('pocketList:all','<b>'+item.name+'</b> '+icon('down')+'<small>'+item.code+' · '+(item.simulated?'模拟股':industries[industryOf(s.stock)]?.[0]||'个股')+'</small>','pocketName')}
   <button id="pocketStar" data-act="watchStock:${s.stock}"></button>
   <div id="pocketPrice"></div>
  </div>
  <div id="pocketChart" class="graph"><canvas aria-label="分时图，轻触查看已走过的行情"></canvas><div class="tooltip" hidden></div></div>
  <div class="tapeKey"><span id="pocketMean"></span><small>成交量 · 手</small></div>
  <div id="pocketBalance"></div>
  <div class="pocketTools">
   ${btn('pocketList:owned',icon('case')+'持仓')+btn('pocketList:watch',icon('bars')+'自选')+btn('alerts',icon('bell')+'提醒')}
  </div>
  ${folio().files[s.stock]?btn('file:'+s.stock,icon('mail')+'股东手记','link'):''}
 </div><div class="pocketActions">${hasTradingPhone()
  ?btn('close','收起')+btn('buy','买入','primary buy')+btn('sell','卖出','primary sell')
  :btn('close','收起继续逛')+(placed(tradingComputer)?btn('pocketHome',icon('house')+'回家交易','primary'):btn('locate:hall','前往证券营业部','primary'))}</div>`)
 modal.classList.add('handheld')
 refreshPocket()
}
function refreshPocket(){
 const graph=$('pocketChart')
 if(!graph)return
 const q=quote(),pos=position(),idx=quote(0,calendar[s.day]),star=$('pocketStar')
 const status=watched(s.stock)
 star.setAttribute('aria-label',status?'移出自选':'加入自选')
 star.setAttribute('aria-pressed',String(status));star.title=star.getAttribute('aria-label')
 star.textContent=status?'★':'☆'
 $('pocketDate').textContent=dateStr(date())
 $('pocketClock').textContent=clockLabel()
 $('pocketPhase').textContent=phase()
 $('pocketPrice').className=tone(q.change)
 $('pocketPrice').innerHTML='<b>'+fmt(q.price)+'</b> '+pocketRate(q)
 const change=round2(pos.qty*q.price-pos.cost)
 const holding=pos.qty?line('持有 '+fmt(pos.qty,0)+' 股','浮盈亏 '+colorNum(change)):line('当前未持有','可用 '+priceTag(s.cash))
 $('pocketBalance').innerHTML=line('上证指数　'+fmt(idx.price),colorNum(idx.change,'%'))+holding+
  line('今日账户盈亏',colorNum(s.pnl)+' 元')
 const c=graph.querySelector('canvas'),tip=graph.querySelector('.tooltip'),legend=$('pocketMean')
 const w=graph.clientWidth,h=graph.clientHeight,k=Math.min(window.devicePixelRatio||1,2)
 c.width=Math.round(k*w);c.height=Math.round(k*h)
 tip.hidden=true;legend.textContent=''
 const p=c.getContext('2d')
 p.scale(k,k)
 c.onpointerdown=c.onpointermove=c.onpointerleave=c.onpointercancel=null
 drawTape(s.stock,c,p,tip,legend,w,h)
}
function pickQuote(id){
 if(!stocks[id]||!quote(id).end)return
 s.stock=id
 if(outdoors()){drawWallet();syncPocket();save()}
 else render()
 openPocket()
}
function openPicker(tab){
 show(pocketTitle(),`<div class="tabs" id="phoneTabs">${[['all','全部'],['owned','我的持仓'],['watch','自选股']].map(([key,label])=>btn('pocketList:'+key,label,key===tab?'active':'')).join('')}</div>
 <input type="search" id="pocketSearch" aria-label="随身看盘搜索" placeholder="搜名称、原名或代码" data-group="${tab}">
 <button data-act="getMorePrices" data-download class="packProgress" ${gameBoot.notice()?'':'hidden'}>${gameBoot.notice()}</button>
 <div id="phoneRows"></div>${btn('pocket','‹ 返回分时')}`)
 modal.classList.add('handheld')
 $('pocketSearch').oninput=refreshPicker
 refreshPicker()
}
function refreshPicker(){
 const field=$('pocketSearch'),tab=field.dataset.group,word=field.value.trim().toLowerCase()
 const list=$('phoneRows'),prev=list.scrollTop,ids=tab==='owned'?Object.keys(s.book).map(Number):tab==='watch'?s.watchlist||[]:stocks.map((_,i)=>i).slice(1)
 const rows=ids.filter(id=>{
  const item=stocks[id]
  return item&&[item.name,item.realName,item.code].some(v=>v.toLowerCase().includes(word))&&quote(id).end
 })
 const empty=word?'当前列表里没找到这只股票':tab==='owned'?'还没有持仓':tab==='watch'?'先从全部里选股，再点星标收藏。':'暂无可查看行情'
 // Retain the same buttons while quotes advance so tapping and keyboard focus survive a tick.
 const signature=rows.join(',')
 if(list.dataset.ids!==signature){
  list.dataset.ids=signature
  list.innerHTML=rows.map(id=>btn('pocketSelect:'+id,`<span>${stocks[id].name}<small>${stocks[id].code}${position(id).qty?' · '+position(id).qty+' 股':''}</small></span><b></b><em></em>`,id===s.stock?'picked':'')).join('')
  list.scrollTop=prev
 }
 if(!rows.length){list.textContent=empty;return}
 for(const [i,id] of rows.entries()){
  const el=list.children[i],q=quote(id)
  el.children[1].textContent=fmt(q.price)
  el.children[2].textContent=pocketRate(q);el.children[2].className=tone(q.change)
 }
}

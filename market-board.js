'use strict'
// Negative chart IDs keep indices out of the tradable stock and save ID space.
const otherIndices=INDEX_HISTORY.map(([code,name,rows])=>({code,name,rows}))
const chartItem=id=>id<0?otherIndices[-id-1]:stocks[id]
const industries=['银行','证券保险','食品消费','电子科技','数字传媒','医药健康',
 '电力能源','新能源','资源材料','机械军工','基建地产','家电汽车'].map(name=>
 [name,STOCK_CATALOG.flatMap((entry,i)=>entry[4]===name?[i+1]:[])])
const industryOf=id=>industries.findIndex(([,members])=>members.includes(id))
function rangeChange(q,rows,span){
 if(!q.open||q.end<2)return null
 if(span===1)return q.change
 const base=calendar[s.day-span]
 if(!base||rows[0][0]>base)return null
 let factor=1
 for(let i=q.end-1;i>0&&rows[i][0]>base;i--){
  const prev=previousClose(rows[i],rows[i-1])
  if(prev<=0)return null
  factor*=(i===q.end-1?q.price:rows[i][2]/100)/prev
 }
 return (factor-1)*100
}
function marketSnapshot(span=1,historyOnly=false,asOf=calendar[s.day]){
 const listed=[]
 for(let id=1;id<stocks.length;id++){
  const item=stocks[id]
  if(historyOnly&&item.simulated)continue
  const q=quote(id,asOf)
  if(q.end)listed.push({...item,...q,id,move:rangeChange(q,item.rows,span)})
 }
 const ranked=listed.filter(x=>x.move!==null).sort((a,b)=>b.move-a.move)
 const sectors=industries.map(([name,ids],id)=>{
  const members=ranked.filter(x=>ids.includes(x.id))
  const move=members.length?members.reduce((sum,x)=>sum+x.move,0)/members.length:null
  return {name,id,move,members}
 }).filter(x=>x.move!==null).sort((a,b)=>b.move-a.move)
 const up=ranked.filter(x=>x.move>0).length,down=ranked.filter(x=>x.move<0).length
 return {listed,ranked,sectors,up,down,flat:ranked.length-up-down}
}

let marketUI
function resetMarket(){
 marketUI={tab:'stock',span:1,asList:false,historyOnly:false,sector:null,ascending:false,fullRank:false,search:''}
}
resetMarket()
const watched=id=>s.watchlist?.includes(id)??false
const rateText=n=>n===null?'--':signed(n)+'%'
function starButton(id){
 const on=watched(id),label=(on?'移出自选':'加入自选')+' · '+stocks[id].name
 return `<button class="star" data-act="watchStock:${id}" title="${label}" aria-label="${label}" aria-pressed="${on}">${on?'★':'☆'}</button>`
}
function ticker(){
 const index=quote(0,calendar[s.day]),k=industryOf(s.stock)
 $('ticker').innerHTML=btn('market:overview',`上证 <b class="${tone(index.change)}">${index.price.toFixed(2)}</b>${marketClosed()?'休市':colorNum(index.change,'%')}`,'index')+
 btn('sector:'+k,industries[k][0]+icon('right'),'sectorLink')+starButton(s.stock)
}
function indexCards(){
 return `<div class="indexCards">${[0,-1,-2].map(id=>{
  const item=chartItem(id),q=quoteRows(item.rows,calendar[s.day])
  return btn('index:'+id,`<span>${item.name}${icon('expand')}</span>`+
   (q.end?`<b class="${tone(q.change)}">${q.price.toFixed(2)}</b><div>${q.end>1?colorNum(q.change,'%'):'--'}${spark({...item,...q})}</div>`:'<small>暂无行情</small>'),'indexCard',!q.end)
 }).join('')}</div>`
}
function sectorTile(group){
 const {name,id,move,members}=group
 const intensity=Math.min(.54,.12+Math.abs(move)/Math.sqrt(marketUI.span)*.074)
 const fill=move>0?'247,75,95':move<0?'25,185,141':'125,149,198'
 return `<button data-act="sector:${id}" class="heat" style="background:rgba(${fill},${intensity})">
  <span>${name}</span><b>${rateText(move)}</b><small>${members[0].name}<span class="heatCount">${members.length}只</span></small></button>`
}
function poolBar(data){
 const {historyOnly}=marketUI
 const info=s.historicalQuotes?`<span>已上市 ${data.listed.length} 只</span>`:
  `<button data-act="historyOnly" aria-pressed="${historyOnly}">${historyOnly?'✓':'□'} 仅历史</button>`
 return `<div class="poolBar"><span>${dateStr(calendar[s.day])} · ${phase()}</span>${info}</div>`
}
function breadth({up,flat,down}){
 const segment=(n,c)=>n?`<i style="flex:${n};background:var(--${c})"></i>`:''
 return `<div class="breadth"><span class="red">上涨 ${up}</span><span>平盘 ${flat}</span><span class="green">下跌 ${down}</span></div>
 <div class="ratio">${segment(up,'red')+segment(flat,'dim')+segment(down,'green')}</div>`
}
function stockRows(list){
 if(!list.length)return '<div class="marketEmpty">暂无可比行情</div>'
 return list.map(x=>{
  const detail=x.move===null?(x.open?'--':'停牌'):rateText(x.move)
  const tag=(x.simulated?' 模拟':'')+(s.book[x.id]?.qty?' 持':'')
  return `<div class="marketRow">${starButton(x.id)}
  <button data-act="select:${x.id}"><span>${x.name}<small>${x.code}${tag}</small></span>
  ${spark(x)}<b class="${tone(x.move)}">${x.price.toFixed(2)}</b>
  <strong class="${tone(x.move)}">${detail}</strong></button></div>`
 }).join('')
}
function rankSwitch(){
 return ['涨幅榜','跌幅榜'].map((label,i)=>btn('rank:'+i,label,Number(marketUI.ascending)===i?'selected':'')).join('')
}
function sortedRows(rows){
 return stockRows(marketUI.ascending?rows.slice().reverse():rows)
}
function overview(data){
 const {sectors,ranked}=data
 if(!ranked.length)return indexCards()+'<div class="marketEmpty">暂无可比的上一交易日行情</div>'
 const heading=`<div class="boardLine">${rankSwitch()}${btn('fullRank',marketUI.fullRank?'返回大盘':'全部 '+ranked.length+' 只'+icon('right'),'more')}</div>`
 if(marketUI.fullRank)return heading+sortedRows(ranked)
 return indexCards()+breadth(data)+
 `<div class="boardLine">板块领涨${btn('market:sectors','板块热力图'+icon('right'),'more')}</div>
 <div class="heatGrid">${sectors.slice(0,3).map(sectorTile).join('')}</div>`+
 heading+stockRows((marketUI.ascending?ranked.slice().reverse():ranked).slice(0,5))
}
function sectorBoard(data){
 const {sector,span}=marketUI
 const periods=[1,5,20].map(n=>btn('span:'+n,n===1?'当日':n+'日',span===n?'selected':'')).join('')
 const title=sector===null?btn('layout',marketUI.asList?'▦ 热力图':'☰ 板块列表','layoutToggle'):btn('market:sectors','‹ 全部板块','gold')
 const header=`<div class="boardLine">${title}<div class="rangeTabs">${periods}</div></div>`
 if(sector===null){
  if(marketUI.asList&&data.sectors.length)return header+sectorList(data.sectors)
  return header+(data.sectors.length?`<div class="heatGrid">${data.sectors.map(sectorTile).join('')}</div>`:'<div class="marketEmpty">当前时段暂无可比行情，试试更短的周期</div>')+
  '<div class="boardNote">按区间涨跌幅等权平均 · 下方为领涨股和样本数</div>'
 }
 const group=data.sectors.find(g=>g.id===sector)
 const rows=data.listed.filter(x=>industries[sector][1].includes(x.id))
 const comparable=group?.members.slice()||[]
 if(marketUI.ascending)comparable.reverse()
 return header+`<div class="sectorTitle">${industries[sector][0]} ${group?colorNum(group.move,'%'):'--'}
 <small>参与统计 ${group?.members.length||0} / ${rows.length} 只</small></div>`+
 `<div class="boardLine">${rankSwitch()}<small>最新价　${span===1?'当日':span+'日'}涨幅</small></div>`+
 stockRows([...comparable,...rows.filter(x=>x.move===null)])+
 '<div class="boardNote">点股票看 K 线和交易 · 星标加入自选</div>'
}
function watchRows(){
 const term=marketUI.search.trim().toLowerCase()
 const {listed}=marketSnapshot()
 const filtered=listed.filter(x=>term?[x.name,x.realName,x.code].some(t=>t.toLowerCase().includes(term)):watched(x.id))
 const sorted=filtered.sort((a,b)=>(marketUI.ascending?1:-1)*((a.move??0)-(b.move??0)))
 $('watchRows').innerHTML=`<div class="boardLine">${term?'搜索结果':'我的自选'} · ${filtered.length} 只${btn('sortWatch','涨跌幅 '+(marketUI.ascending?'↑':'↓'),'more')}</div>`+
 (sorted.length?stockRows(sorted):term?'<div class="marketEmpty">没有匹配的已上市股票</div>':
 '<div class="marketEmpty">点 ☆ 添加自选，随本局进度保存</div><div class="boardLine">可选股票</div>'+stockRows(listed))
}
// Use the live book, including suspended shares and lots locked by T+1.
// Floating P/L uses the remaining purchase cost, including buy fees.
function holdingsSnapshot(){
 let value=0,cost=0
 const rows=Object.entries(s.book).map(([key,p])=>{
  const id=Number(key),q=quote(id),amount=q.price*p.qty
  value+=amount;cost+=p.cost
  return {id,qty:p.qty,sellable:p.qty-p.locked,price:q.price,average:p.cost/p.qty,
   profit:round2(amount-p.cost),rate:p.cost?(amount-p.cost)*100/p.cost:null,
   suspended:!q.open&&!marketClosed()}
 })
 return {rows,value:round2(value),profit:round2(value-cost)}
}
function holdingsBoard(board,keep){
 const {rows,value,profit}=holdingsSnapshot()
 const links=()=>`<div class="holdingLinks">${btn('tickets',icon('book')+'成交回单','link')}${btn('closings',icon('bell')+'收盘账单','link')}</div>`
 if(!rows.length){
  if(!keep||!$('noPositions'))board.innerHTML=`<div id="noPositions">${icon('case')}<b>还没有持仓</b>
   <small>买入股票后，在这里跟踪持仓盈亏。</small>${btn('stocks','去选股','primary')}</div>`+links()
  return
 }
 // Preserve row buttons across quote ticks so the keyboard focus and taps stay put.
 if(!keep||!$('heldValue')){
  board.innerHTML=`<div class="holdingTotals">
   <span>持仓市值 · ${rows.length} 只<b id="heldValue"></b></span>
   <span>浮动盈亏<b id="heldProfit"></b></span></div>
   <div class="holdingLine holdingLabels"><span>股票</span><span>持有/可卖</span><span>现价/成本</span><span>盈亏/收益率</span></div>`+
   rows.map(({id,qty,sellable,suspended})=>{
    const item=stocks[id]
    return `<button class="holdingLine heldStock" id="held-${id}" data-act="select:${id}">
     <span>${item.name}<small>${item.code}${suspended?' 停牌':item.simulated?' 模拟':''}</small></span>
     <span>${fmt(qty,0)}<small class="${qty>sellable?'gold':''}">${fmt(sellable,0)}</small></span>
     <span></span><span></span></button>`
   }).join('')+
   '<div class="boardNote">点股票交易'+(rows.some(x=>x.qty>x.sellable)?' · 今日买入下个交易日可卖':'')+'</div>'+links()
 }
 $('heldValue').textContent='¥'+fmt(value)
 $('heldProfit').textContent=signed(profit)
 $('heldProfit').className=tone(profit)
 for(const x of rows){
  const cells=$('held-'+x.id).children
  cells[2].innerHTML=fmt(x.price)+'<small>'+fmt(x.average)+'</small>'
  cells[3].className=tone(x.profit)
  cells[3].innerHTML=signed(x.profit)+'<small>'+rateText(x.rate)+'</small>'
 }
}
function renderMarket(keep=false){
 drawSession()
 const {tab,span,historyOnly}=marketUI,board=$('boardView')
 for(const button of $('marketTabs').children)button.setAttribute('aria-pressed',button.dataset.act==='market:'+tab)
 $('stockView').inert=tab!=='stock'
 board.hidden=tab==='stock'
 if(tab==='stock'){ticker();chart();return}
 const scroll=keep?board.scrollTop:0
 if(tab==='positions'){
  holdingsBoard(board,keep)
 }else if(tab==='watch'){
  if(keep&&$('watchRows'))return watchRows()
  board.innerHTML='<input type="search" id="watchSearch" aria-label="搜索添加自选股" placeholder="搜名称、原名或代码，点 ☆ 加自选"><div id="watchRows"></div>'
  $('watchSearch').value=marketUI.search
  $('watchSearch').oninput=e=>{marketUI.search=e.target.value;watchRows()}
  watchRows()
 }else{
  const data=marketSnapshot(tab==='overview'?1:span,historyOnly)
  board.innerHTML=poolBar(data)+(tab==='overview'?overview(data):sectorBoard(data))
 }
 board.scrollTop=scroll
}
function marketAction(a,v){
 const ui=marketUI,id=Number(v)
 switch(a){
  case 'market':
   Object.assign(ui,{tab:v,sector:null,ascending:false,fullRank:false,search:''})
   if(outdoors()){
    travel(false)
    document.querySelector('.exchange').scrollIntoView({block:'nearest'})
    return true
   }
   break
  case 'sector':
   if(ui.tab!=='sectors')ui.span=1
   if(ui.tab==='stock'&&stocks[s.stock].simulated)ui.historyOnly=false
   Object.assign(ui,{tab:'sectors',sector:id,ascending:false})
   break
  case 'layout':ui.asList=!ui.asList;break
  case 'span':ui.span=id;break
  case 'historyOnly':ui.historyOnly=!ui.historyOnly;break
  case 'fullRank':ui.fullRank=!ui.fullRank;break
  case 'rank':ui.ascending=!!id;break
  case 'sortWatch':ui.ascending=!ui.ascending;break
  case 'watchStock':{
   const y=$('boardView').scrollTop
   s.watchlist=watched(id)?s.watchlist.filter(n=>n!==id):[...(s.watchlist||[]),id]
   save()
   if($('pocketChart'))refreshPocket()
   else if(ui.tab==='watch')watchRows()
   else renderMarket()
   $('boardView').scrollTop=y
   toast(stocks[id].name+(watched(id)?' 已加入自选':' 已移出自选'))
   return true
  }
  default:return false
 }
 renderMarket()
 return true
}

function indexDetail({rows}){
 if(period===-1&&marketClosed())return ''
 const q=quoteRows(rows,calendar[s.day])
 if(!q.end)return ''
 if(!q.open||phase()==='盘前')return line(!q.open?'停牌 · 最近收盘':'盘前参考价',q.price?fmt(q.price):'--')
 const [,open,close,high,low]=q.r
 const fields=[['开盘',fmt(open/100)],['最高',fmt(high/100)],['最低',low>Math.min(open,close)?'缺失':fmt(low/100)]]
 for(const n of [1,5,20]){
  const move=rangeChange(q,rows,n)
  fields.push([n===1?'当日':n+'日',move===null?'--':colorNum(move,'%')])
 }
 return `<div class="indexDetail"><strong class="${tone(q.change)}">${fmt(q.price)}</strong>
 <div>${fields.map(([k,v])=>`<span>${k}<b>${v}</b></span>`).join('')}</div></div>`
}
function sectorList(groups){
 const sorted=marketUI.ascending?groups.slice().reverse():groups
 return `<div class="sectorLine dim"><span>板块</span>${btn('rank:'+Number(!marketUI.ascending),'涨跌幅'+(marketUI.ascending?' ↑':' ↓'),'gold')}<span>涨 / 跌</span><span>领涨股</span></div>`+
 sorted.map(({id,name,move,members})=>{
  const up=members.filter(x=>x.move>0).length,down=members.filter(x=>x.move<0).length
  return btn('sector:'+id,`<span>${name}</span>${colorNum(move,'%')}<span><b class="red">${up}</b> / <b class="green">${down}</b></span><span>${members[0].name}<small>${colorNum(members[0].move,'%')}</small></span>`,'sectorLine')
 }).join('')
}

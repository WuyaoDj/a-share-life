'use strict'
// The stationery, daybreak and night scene use the game's pixel grid and reduced-motion setting.
function postScene(heading,detail,night=false){
 return '<div class="postScene '+(night?'nocturne':'')+'"><canvas aria-hidden="true" id="postSky" width="288" height="64"></canvas><div><b>'+heading+'</b><small>'+detail+'</small></div></div>'
}
function animatePost(night=false){
 const canvas=$('postSky')
 if(!canvas)return
 stageLoop(canvas,(p,time)=>{
  const t=reduce.matches?0:time
  const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(Math.floor(x),Math.floor(y),w,h)}
  const colors=night?['#191c45','#302b5a','#543965','#90506b','#e18a73']:['#365682','#758eb0','#ca9c9a','#ffbf89','#ffe3a2']
  colors.forEach((c,i)=>box(0,10*i,288,11,c))
  for(let i=0;i<30;i++)box((i*101+23)%288,(i*17)%32,1,1,Math.sin(t/720+i)>.15?'#fff4ac':'#ffffff45')
  for(let j=-10;j<=10;j++){
   const w=Math.round(Math.sqrt(106-j*j))
   box(229-w,21+j,w*2,1,night?'#fff1b4':'#fffac8')
  }
  if(night)for(let j=-9;j<=9;j++){
   const w=Math.round(Math.sqrt(85-j*j))
   box(224-w,17+j,w*2,1,colors[Math.floor((17+j)/10)])
  }
  for(let i=0;i<9;i++)box(((i*51+t/380)%335)-35,11+i*3,9+i*2,1,'#ffd6b264')
  for(let z=0;z<2;z++)for(let i=0;i<34;i++){
   const x=i*9-z*4,h=(i*31+z*7)%17+4,y=48-h+z*3
   box(x,y,8,h,night?['#503558','#242142'][z]:['#90677a','#423757'][z])
   for(let k=0;k<h-4;k+=4)if((k+i)%3)box(x+2,y+2+k,4,1,(i+k)%4?'#efbb8077':'#ffdc84')
  }
  for(const [x,h] of [[188,29],[257,20],[269,33]]){
   box(x,48-h,10,h,'#24213e');box(x+2,45-h,6,3,'#343258')
   for(let j=0;j<h-4;j+=4)box(x+2,49-h+j,6,1,'#ffe69785')
  }
  box(207,6,1,44,'#362048');box(205,19,5,30,'#38253f')
  for(const [y,w] of [[19,4],[33,7]]){
   box(208-w,y-2,2*w,5,'#492044');box(209-w,y-4,w*2-2,9,'#67264b')
   box(208-w,y,2*w,1,'#ffd778');box(209-w,y-3,w,2,'#ff8b81')
  }
  box(0,48,288,16,night?'#282640':'#495679')
  for(let i=0;i<125;i++)box((i*43+Math.sin(t/850+i)*2)%288,49+(i*19)%14,i%7+1,1,i%3?'#dd92ac55':'#ffcc83ac')
  const x=242-(t/240)%275
  box(x,55,25,3,'#18182f');box(x+3,52,15,3,'#ffe5ac');box(x+6,50,7,2,'#562f45')
  box(x+2,58,19,1,'#c97762');box(x+25,58,12,1,'#ffffff88')
  return reduce.matches
 })
}
const postRow=(action,pic,title,sub,tag='查看',cls='',disabled=false)=>btn(action,icon(pic)+'<span>'+title+'<small>'+sub+'</small></span><b>'+tag+'</b>','postRow '+cls,disabled)
const fileStatus=r=>r.parcel&&!r.opened?'拆包裹':r.call?.result&&r.fresh?'已揭晓':r.met?r.opened?'已收藏':'已走访':r.reply?'去见面':r.agent==null?'查一查':'调查中'
const letterList=()=>Object.values(folio().files).sort((a,b)=>Number(b.fresh)-Number(a.fresh)||Number(!!s.book[b.id])-Number(!!s.book[a.id])||Number(b.id===folio().pinned)-Number(a.id===folio().pinned)||(b.since||0)-(a.since||0))
function fileButton(r){
 const stock=stocks[r.id],title=stock.name+' · '+caseFor(r.id)[0]
 return postRow('file:'+r.id,r.parcel&&!r.opened?'parcel':r.fresh?'mail':'book',title,
  (position(r.id).qty?fmt(position(r.id).qty,0)+' 股':'已清仓')+'　'+(r.reply?here(r.witness).name+'是目击者':r.agent!=null?here(dispatchers[r.agent][0]).name+'在查证':'收到一封股东信'),fileStatus(r),r.fresh?'newPost':'')
}
function folioButton(){
 const count=folioUnread(),files=Object.values(folio().files)
 return postRow('folio','book','股东手记',files.length?'已收录 '+files.length+' 家企业 · '+files.filter(r=>r.opened).length+' 件珍藏':'来访、企业故事与隔夜选股',count?count+' 条新信':'翻开 ›',count?'newPost':'')
}
function paintFolioBar(){
 const bar=$('folioBar'),f=folio(),r=letterList()[0],p=f.queue[0]
 bar.hidden=!r&&!p&&!f.scans.length&&!f.match
 if(bar.hidden)return
 const title=r?.fresh?stocks[r.id].name+' · '+fileStatus(r):f.scans[0]?.fresh?'隔夜选股报告已到':p?folioTime(p.at)+' '+postLabel(p):'股东手记 · 见街坊，查线索'
 bar.innerHTML=icon('mail')+'<span>'+title+'</span>'+icon('right')
 bar.dataset.act=r?.fresh?'file:'+r.id:f.scans[0]?.fresh?'reports':'folio'
}
function nextPostButton(){
 const p=folio().queue[0]
 return p?postRow('untilPost','bell','等到下一封消息',postLabel(p),folioTime(p.at),'newPost'):''
}
function morningGuest(){
 const n=visitDay(),[id,,pic]=guestAt(n),read=folio().guest?.day===n
 return postRow('doorstep',pic,here(id).name+(read?'留下的纸条':'来串门了'),read?'回看今日线索':'带来了一条街头见闻 · 09:00 换人',read?'回看':'听一听')
}
function reportButton(){
 const scan=folio().scans[0]
 return scan?postRow('reports','bars','选股报告 · '+scan.total+' 只入选',dateStr(scan.asOf)+' 收盘数据',scan.fresh?'新报告':'翻阅',scan.fresh?'newPost':''):''
}
function postShelf(){
 return folioButton()+matchButton()+letterList().filter(r=>r.fresh).slice(0,2).map(fileButton).join('')+reportButton()+morningGuest()+nextPostButton()
}
function showFolio(requested=0,heldOnly=false){
 streaming=false
 const files=letterList(),f=folio(),held=files.filter(r=>s.book[r.id])
 const list=heldOnly?held:files,perPage=6,pages=Math.ceil(list.length/perPage)
 const page=Math.max(0,Math.min(requested,pages-1)),filter=heldOnly?1:0
 const tabs=held.length&&held.length<files.length?lifePair(
  btn('folio:0:0','全部 '+files.length,heldOnly?'btn':'primary'),
  btn('folio:0:1','持仓中 '+held.length,heldOnly?'primary':'btn')):''
 const pager=pages>1?'<div class="orderPages">'+btn('folio:'+(page-1)+':'+filter,'上一页','btn',page===0)+
  (page+1)+' / '+pages+btn('folio:'+(page+1)+':'+filter,'下一页','btn',page===pages-1)+'</div>':''
 show(icon('book')+'股东手记',postScene('沪上来信',files.length+' 家企业　'+files.filter(r=>r.opened).length+' 件收藏　猜中 '+f.wins+' 次')+
  '<div id="postHome" data-page="'+page+'" data-filter="'+filter+'" class="postList">'+matchButton()+nextPostButton()+reportButton()+lifePair(btn('scanner',icon('laptop')+'隔夜选股'),btn('schedule',icon('calendar')+'日程'))+
  (files.length?tabs+pager+list.slice(page*perPage,(page+1)*perPage).map(fileButton).join('')+pager:lifeCard('<p>在营业部买入第一只股票，收下股东来信。查证传闻、去街上见知情人，还能收到纪念包裹。</p>'+btn('locate:hall','去证券营业部','primary')))+
  morningGuest()+'</div><small>企业情节为虚构。手记在清仓后保留，重新买入会接续之前的故事。</small>'+btn('mail','返回收件箱'))
 animatePost()
}
function guestView(){
 const first=receiveGuest(),g=folio().guest
 if(!g)return
 const [who,opening]=guestAt(g.day)
 if(first)updateTown()
 const x=g.lead,y=g.focus
 show(icon('mail')+'今日来客',speaker(who,opening)+
  (x?lifeCard(line(dateStr(g.asOf)+' 收盘',STOCK_CATALOG[x.id-1][4])+
   line(stocks[x.id].name+' · '+priceTag(x.price),colorNum(x.change,'%'))+
   (y?line('当时持有的'+stocks[y.id].name,colorNum(y.change,'%')):'')+
   '<p>'+(y?'同行差了 '+fmt(Math.abs(y.change-x.change))+' 个百分点，猜猜下一次收盘谁会领先？':'这张纸条上的数字来自最近一个收盘日。')+'</p>')+stockTools(x.id):'<p>今天没带行情，坐下来聊了会儿天。</p>')+
  guestChoice(g)+'<small>今日见面礼 · '+(who==='zhou'||who==='uncle'?'饭团 ×1 已入包':'心情 +3')+'　交情 +1（上限 5）</small>'+lifePair(btn('scanner','隔夜选股'),btn('folio','股东手记')))
 portraits()
}
function speaker(who,words){
 return '<div class="postTalk"><canvas width="92" height="92" data-guest="'+who+'"></canvas><div><b>'+here(who).name+'</b><p>'+words+'</p></div></div>'
}
function portraits(){
 for(const c of content.querySelectorAll('[data-guest]'))chatPortrait(c,here(c.dataset.guest))
}
function stockTools(id){
 return lifePair(btn('readQuote:'+id,icon('bars')+'看行情'),btn('noteWatch:'+id,watched(id)?'已自选 ★':'加入自选 ☆'))
}
function fileView(id){
 const f=folio(),r=f.files[id]
 if(!r)return showFolio()
 streaming=false
 r.fresh=false;f.pinned=id;updateExtras();save()
 const stock=stocks[id],c=caseFor(id),held=position(id).qty
 const queue=f.queue.filter(p=>p.id===id)
 const card='<section class="stockPaper" id="postFile" data-id="'+id+'"><span>股东凭证　'+stock.code+'</span><strong>'+stock.name+'</strong><span>'+
 (r.since?dateStr(r.since)+' 入股':'往期持仓')+'　'+(held?fmt(held,0)+' 股':'已清仓')+'</span><em>'+icon(c[5])+'</em></section>'
 let body=''
 if(!r.met){
  body='<section class="clipping"><small>第一章　街头来信</small><h3>'+c[0]+'</h3><p>'+c[1]+'</p></section>'
  if(r.agent==null){
   body+='<h3>找谁查一查？</h3><div class="postList">'+dispatchers.map(([who,label,time],n)=>{
    const busy=f.queue.some(p=>p.kind==='reply'&&f.files[p.id].agent===n)
    const late=(n===2?nextBreakfast():folioNow()+[60,120][n])>lastEvening()
    return postRow('askDesk:'+id+':'+n,['parcel','bars','face'][n],here(who).name+' · '+label,dispatchers[n][3],busy?'忙碌中':late?'来不及':time,'',busy||late)
   }).join('')+'</div>'
  }else if(!r.reply){
   body+=speaker(dispatchers[r.agent][0],'我'+dispatchers[r.agent][3]+'，有消息就给你回信。')+nextPostButton()+btn('street','出门逛逛')
  }else{
   body+='<h3>第二章　有人看到了</h3>'+speaker(dispatchers[r.agent][0],r.reply)+
    btn('trackLead:'+id,icon('pin')+'去找'+here(r.witness).name+'核实','primary')+
    (f.route?.id===id?btn('cancelLead','先放一放，取消跟踪','link'):'')
  }
 }else{
  body='<h3>第三章　'+c[0]+'</h3>'+speaker(r.witness,c[3])+
   (r.guess!=null?line('当时猜「'+interpretations[c[0]][r.guess]+'」',r.solved?'猜中了 · 心情 +3':'原来如此'):'')+
   (r.opened?postRow('bagUseMemo:'+id,c[5],c[4],dateStr(r.opened)+' 收入背包','查看'):r.parcel?
    postRow('unbox:'+id,'parcel','一份有你名字的包裹','拆开后作为纪念品永久保存','拆开','newPost'):
    line('纪念包裹',folioTime(queue.find(p=>p.kind==='parcel').at)+' 送到'))+
   '<details class="clipping"><summary>翻看原始来信与回信</summary><p>'+c[1]+'</p><p>'+r.reply+'</p><p>'+c[2]+'</p></details>'+
   callPanel(r)+(queue.length?nextPostButton():'')
 }
 show(icon('book')+'股东手记',card+body+stockTools(id)+lifePair(btn('folio','全部手记'),btn('tickets','成交回单'))+'<small>虚构的企业故事，不预示后续涨跌。</small>')
 portraits()
}
function callPanel(r){
 const c=r.call,result=c?.result
 if(c&&!result)return lifeCard(line(dateStr(c.day)+' 收盘揭晓',c.up?'我猜跑赢上证':'我猜没有跑赢'))
 const next=raceDay()
 return lifeCard((result?line(dateStr(c.day)+' · '+(result.move==null?'停牌或资料不足':result.win?'猜中了 · 心情 +3':'这回猜错了'),c.up?'猜跑赢':'猜没赢')+
  (result.move==null?'':line('个股 '+signed(result.move)+'%','上证 '+signed(result.idx)+'%')):'')+
  (next?'<p>'+dateStr(next)+' 收盘，当天涨幅能跑赢上证吗？</p><small>只记判断，不下单。清仓后也能对答案。</small>'+
   lifePair(btn('callStock:'+r.id+':1','能跑赢'),btn('callStock:'+r.id+':0','没跑赢')):''))
}
function witnessView(id){
 const r=folio().files[id]
 if(!r||!nearContact(r.witness))return
 show(icon('pin')+'实地走访',speaker(r.witness,'你也在查'+stocks[id].name+'？我留了点东西给你看。')+
  lifeCard('<small>现场线索</small><p>'+caseFor(id)[2]+'</p>')+
  '<h3>你觉得是怎么回事？</h3>'+lifePair(...interpretations[caseFor(id)[0]].slice(0,2).map((label,n)=>btn('verifyStock:'+id+':'+n,label)))+btn('cancelLead','以后再来'))
 portraits()
}

function scanView(){
 streaming=false
 const f=folio(),scan=f.scan,limit=scanLimit()
 const equipment=placed(7)?'六屏交易台':placed(4)?'双屏看盘桌':placed(tradingComputer)?'交易电脑':'小林帮忙筛选'
 const lines=screeningRules.map((name,i)=>'<label><input type="checkbox" value="'+i+'" '+(scan?.rules.includes(i)?'checked ':'')+(scan?'disabled':'')+'><span>'+name+'</span></label>').join('')
 show(icon('laptop')+'隔夜选股',line(equipment,'最多 '+limit+' 项条件')+
  '<p>用明早前最后一次收盘的数据，找出满足全部条件的股票。预订免费，只报结果。</p>'+
  '<div id="scanForm" class="postChecks">'+lines+'</div>'+
  (scan?line('已交给小林','明早 09:00 收件')+nextPostButton():btn('doScan','明早 09:00 收报告','primary',nextBreakfast()>lastEvening()))+
  reportButton()+'<small>放好交易电脑可选 3 项，双屏 4 项，六屏 5 项。自选名单以提交时为准。停牌和缺失数据会跳过。</small>'+
  lifePair(btn('decor','去挑设备'),btn('folio','回到手记')))
}
function scanReports(i=0){
 const list=folio().scans,scan=list[i]
 if(!scan)return scanView()
 scan.fresh=false;updateExtras();save()
 show(icon('bars')+'隔夜选股报告',line(dateStr(scan.received)+' 送达','按 '+dateStr(scan.asOf)+' 收盘')+
   lifeCard('<h3>'+scan.checked+' 只可比　'+scan.total+' 只符合</h3><p>'+scan.rules.map(n=>screeningRules[n]).join(' · ')+'</p>')+
   (scan.total?'<small>按当日涨幅列出前 12 只 · 点名称看行情，点星号加入自选</small><div class="postList">'+
    scan.hits.map(x=>'<div class="scanHit">'+btn('readQuote:'+x.id,'<span>'+stocks[x.id].name+'<small>¥'+fmt(x.price)+(x.volume==null?'':' · 量 '+fmt(x.volume)+' 倍')+'</small></span>'+colorNum(x.change,'%'),'')+
    '<button class="scanStar" aria-label="'+stocks[x.id].name+' 自选" aria-pressed="'+watched(x.id)+'" data-act="noteWatch:'+x.id+'">'+(watched(x.id)?'★':'☆')+'</button>'+'</div>').join('')+'</div>':
    '<p>这次没有符合条件的股票。试试放宽条件，或换一批自选股。</p>')+
   (list.length>1?lifePair(btn('reports:'+(i+1),'更早一份','btn',i===list.length-1),btn('reports:'+(i-1),'更新一份','btn',!i)):'')+
   lifePair(btn('scanner','继续筛选'),btn('folio','回到手记')))
}
function agenda(tomorrow=false){
 const f=folio(),n=dayNumber()+1,end=n*1440+1439
 const [, ,pic]=guestAt(n)
 const items=f.queue.filter(p=>!tomorrow||p.at<=end)
 const rows=items.map(p=>[p.at,postLabel(p),p.kind==='parcel'?'parcel':p.kind==='scan'?'laptop':'mail'])
 if(s.life.family.appointment>=n&&(!tomorrow||s.life.family.appointment===n))rows.push([s.life.family.appointment*1440+1080,'和伴侣赴约','heart'])
 if(nextBreakfast()<=lastEvening()){
  rows.push([nextBreakfast(),'有人带着纸条来串门',pic])
  const next=calendar[s.day+1]
  if(next&&(!tomorrow||next===dayFrom(n)))rows.push([utcDate(next)/dayMs*1440+openAt,'下一次开盘'+(Object.values(s.book).some(x=>x.locked)?' · 新买的股票解除当日锁定':''),'bars'])
 }
 return '<div class="postAgenda">'+rows.sort((a,b)=>a[0]-b[0]).map(([at,text,art])=>'<div><time>'+folioTime(at)+'</time>'+icon(art)+'<span>'+text+'</span></div>').join('')+'</div>'
}
function scheduleView(){
 show(icon('calendar')+'接下来的约定',agenda()+nextPostButton()+lifePair(btn('scanner','隔夜选股'),btn('folio','股东手记')))
}
function bedtime(){
 if(s.ended||s.event!==null||dutyAction)return
 streaming=false
 const n=dayNumber()+1,b=s.life.dayBook
 const {available:stock,warning:need}=mealPlan(nextBreakfast())
 const card='<div class="postBalance" id="nightRecap" data-day="'+dayNumber()+'"><div>证券盈亏'+colorNum(s.pnl)+'</div><div>打工收入'+colorNum(s.life.wages-b.wages)+'</div><div>今日支出<b>'+priceTag(round2(s.expenses-b.expenses))+'</b></div></div>'
 show(icon('moon')+'睡前手记',postScene('今晚收笔',dateStr(date())+'　·　'+(unfinished()?'盘中暂计':'今日日记'),true)+card+
  '<h3>明天值得期待的事</h3>'+agenda(true)+
  (folio().scan||nextBreakfast()>lastEvening()?'':btn('bedScan',icon('laptop')+'睡前让小林筛几只股票','link'))+
  (activeDuty()?'<small>还有工单在手，睡觉期间会继续计时。</small>':'')+
  (need?'<div class="nightFood">'+icon('rice')+'<span>饱腹 '+s.satiety+' · 背包有 '+stock+' 份可自动吃的主食<br>饱腹或心情过低会提前醒来。</span></div>':'')+
  (need&&!bagState().auto&&stock?btn('doSleep:'+n+':eat','仅今晚加餐 · 睡到 09:00','primary'):'')+
  btn('doSleep:'+n,s.day===calendar.length-1?'结束最后一天':(bagState().auto?'自动加餐 · ':need?'不加餐 · ':'')+'睡到明早 09:00',need&&!bagState().auto&&stock?'btn':'primary')+
  (need?btn('bag:food','先看背包','link'):'')+(s.life.goal?goalBar():''))
 animatePost(true)
}
function turnIn(n,snack){
 if(n!==dayNumber()+1)return bedtime()
 dismiss()
 sleepNow(snack)
}
function morningView(rest){
 const fresh=letterList().filter(r=>r.fresh)
 show(icon('mail')+'早安，阿强',postScene('新的一天',dateStr(date())+'　·　'+(marketClosed()?'休市，街坊照常见面':'09:30 开盘'))+
  (rest?line('精力 '+s.energy+(rest.energy?' ('+signed(rest.energy,0)+')':''),'过夜开支 '+priceTag(rest.spent)):'')+
  '<div class="postList" id="morningPost">'+fresh.slice(0,3).map(fileButton).join('')+
  (folio().scans[0]?.fresh?reportButton():'')+matchButton()+morningGuest()+'</div>'+
  lifePair(btn('mail','全部消息'),btn('close','开始今天','primary')))
 animatePost()
}
function unwrapView(id){
 const c=caseFor(id)
 updateTown()
 show(icon('parcel')+'收到股东包裹','<div class="postGift">'+icon(c[5])+'<h3>'+c[4]+'</h3><span>'+stocks[id].name+'　·　'+dateStr(date())+'</span></div>'+
  line('已放入背包 · 家当','心情 +5')+lifePair(btn('bagUseMemo:'+id,'查看珍藏'),btn('file:'+id,'回到手记','primary')))
 celebrate()
}
function refreshPostPage(){
 if(!modal.open||s.ended||s.event!==null)return
 if($('postFile'))fileView(+$('postFile').dataset.id)
 else if($('postHome'))showFolio(+$('postHome').dataset.page,$('postHome').dataset.filter==='1')
 else if($('morningPost'))morningView()
 else if($('guestMatch'))guestResult()
 else if($('waitFood'))showFolio()
 else if($('nightRecap'))bedtime()
 else if($('scanForm')&&!folio().scan&&$('scanForm').querySelector(':disabled'))scanView()
 else if(content.querySelector('[data-act="letter:mom"]'))mail()
}
function postAction(a,v,u){
 const id=+v
 switch(a){
  case 'folio':showFolio(id||0,u==='1');break
  case 'file':fileView(id);break
  case 'schedule':scheduleView();break
  case 'doorstep':
   if(folio().guest?.day!==visitDay()&&gameBoot.notice()){
    gameBoot.completeMarket();toast('正在补齐行情，稍后再听街坊的消息。');break
   }
   guestView();break
  case 'guestGuess':if(followGuest(id===1))guestResult();else guestView();break
  case 'guestResult':guestResult();break
  case 'bedScan':case 'scanner':scanView();if(a==='bedScan')$('scanForm').dataset.bed='1';break
  case 'reports':scanReports(id||0);break
  case 'doScan':{
   const form=$('scanForm')
   if(!form)return true
   const rules=Array.from(form.querySelectorAll(':checked'),el=>+el.value)
   if(gameBoot.notice()){gameBoot.completeMarket();toast('正在补齐行情，稍后再提交。');break}
   if(!startScan(rules)){toast('请选 1 至 '+scanLimit()+' 项条件');break}
   save()
   if(form.dataset.bed)bedtime()
   else scanView()
   toast('小林收到了，明早九点给你结果。')
   break
  }
  case 'readQuote':if(!quote(id).end)toast('行情还在载入，请稍后再看');else if(outdoors())pickQuote(id);else actions('select:'+id);break
  case 'noteWatch':{
   const on=watched(id)
   s.watchlist=on?s.watchlist.filter(n=>n!==id):[...(s.watchlist||[]),id]
   for(const b of content.querySelectorAll('[data-act="noteWatch:'+id+'"]')){
    b.setAttribute('aria-pressed',String(!on))
    b.textContent=b.classList.contains('scanStar')?(on?'☆':'★'):(on?'加入自选 ☆':'已自选 ★')
   }
   if(!outdoors())renderMarket()
   save();toast(stocks[id].name+(on?' 已移出自选':' 已加入自选'));break
  }
  case 'askDesk':
   if(u==='1'&&gameBoot.notice()){gameBoot.completeMarket();toast('正在补齐同行行情，稍后再找 K 姐。');break}
   if(commission(id,+u)){fileView(id);toast('已接下委托 · 可继续生活或等回信')}else toast('这位街坊现在没空');break
  case 'untilPost':{
   const next=folio().queue[0]
   if(!next){showFolio();break}
   streaming=false
   const meal=mealPlan(next.at)
   if(!v&&meal.warning&&(!bagState().auto||meal.missing)){mealPause(next,meal);break}
   skipTime(next.at*minuteMs,v==='eat')
   if(!modal.open&&!s.ended&&s.event===null&&folioNow()>=next.at){
    if(next.kind==='scan')scanReports()
    else if(next.kind==='match')guestResult()
    else fileView(next.id)
   }
   break
  }
  case 'trackLead':{
   const r=folio().files[id]
   if(!r?.reply||r.met)return true
   if(activeDuty()?.vehicle){toast('请先暂停驾驶工单再去走访。');break}
   folio().route={who:r.witness,id}
   save();syncTown()
   if(nearContact(r.witness))witnessView(id)
   else locate(r.witness)
   break
  }
  case 'cancelLead':delete folio().route;finish('已取消跟踪，线索保存在股东手记');break
  case 'verifyStock':if(meetWitness(id,+u)){updateTown();fileView(id)}else toast('靠近约好的街坊再聊');break
  case 'callStock':if(recordCall(id,u==='1'))fileView(id);break
  case 'unbox':if(unbox(id))unwrapView(id);break
  case 'bagUseMemo':openBag('assets','souvenir'+id);break
  case 'doSleep':turnIn(id,u==='eat');break
  default:return false
 }
 return true
}

function mealPause(p,plan){
 const {available,used,missing}=plan
 show(icon('rice')+'等消息前先看看背包','<div id="waitFood">'+line(postLabel(p),folioTime(p.at))+'</div>'+
  lifeCard(line('当前饱腹',s.satiety+' / 100')+line('可自动吃的主食',available+' 份')+
   '<p>预计吃掉 '+used+' 份主食。'+(missing?'还差约 '+missing+' 个饭团，途中可能提前停下。':'现有主食预计够用。')+'</p>')+
  '<small>只使用已有食物，不会自动花钱。遇到股价提醒、人生际遇或状态过低，快进会提前停下。</small>'+
  (missing?btn('shop',icon('cart')+'去补货','primary'):'')+
  (used&&!bagState().auto?btn('untilPost:eat','仅这次自动加餐并快进',missing?'btn':'primary'):'')+
  btn('untilPost:go','按原设置继续快进')+btn('folio','回到手记','link'))
}
function matchButton(){
 const m=folio().match
 return m?postRow('guestResult','book',here(m.who).name+'的纸条',stocks[m.id].name+' 对 '+stocks[m.against].name,
  m.result?(m.seen?'回看':'揭晓了'):'等收盘',m.result&&!m.seen?'newPost':''):''
}
function guestChoice(g){
 const day=raceDay(),m=folio().match
 if(m&&(!m.seen||m.day===day))return matchButton()
 if(!day||!g.lead)return ''
 return lifeCard('<p>'+dateStr(day)+' 收盘，'+stocks[g.lead.id].name+' 当天涨幅会超过'+stocks[g.focus?.id||0].name+'吗？</p>'+
  '<small>在纸条上留个判断，猜中增加交情。不会下单。</small>'+
  lifePair(btn('guestGuess:1','会超过'),btn('guestGuess:0','不会超过')))
}
function guestResult(){
 const m=folio().match
 if(!m)return showFolio()
 const x=stocks[m.id].name,y=stocks[m.against].name,r=m.result
 if(r){m.seen=true;updateExtras();save()}
 const label=!r?'收盘见分晓':r.left==null||r.right==null?'行情不足，本次作罢':m.win?'你说中了！交情 +1':'没猜中，下回再比。'
 show(icon('book')+here(m.who).name+'的纸条','<div id="guestMatch">'+speaker(m.who,label)+'</div>'+
  lifeCard(line(dateStr(m.day)+' 收盘',m.choice?'我猜会超过':'我猜不会超过')+
  [x,y].map((name,i)=>line(name,r?.[i?'right':'left']==null?'—':colorNum(i?r.right:r.left,'%'))).join(''))+
  (r?'':nextPostButton())+stockTools(m.id)+btn('folio','全部手记'))
 portraits()
}

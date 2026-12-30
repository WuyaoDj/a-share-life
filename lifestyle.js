'use strict'
const stage=(id,label)=>`<canvas class="pixelStage" id="${id}" width="384" height="216" tabindex="0" aria-label="${label}"></canvas>`
const ribbon=(left,right)=>`<div class="flatBar"><span>${left}</span><span>${right}</span></div>`
const navHome=()=>`<div class="flatNav">${btn('flat',icon('house')+'我的家')+btn('decor',icon('cart')+'家具店')+btn('estate',icon('sedan')+'房车')+btn('album',icon('book')+'相册')}</div>`
function stageLoop(c,draw){
 const started=performance.now(),p=c.getContext('2d')
 let last=started
 function loop(now){
  if(!modal.open||!c.isConnected)return
  if(now-last>=32||now===started){
   const dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now
   p.save();p.imageSmoothingEnabled=false
   const done=draw(p,now-started,dt)
   p.restore()
   if(done)return
  }
  requestAnimationFrame(loop)
 }
 loop(started)
}
function stagePoint(c,e){
 const r=c.getBoundingClientRect()
 return {x:(e.clientX-r.left)/r.width*c.width,y:(e.clientY-r.top)/r.height*c.height}
}
function localKeys(c,press){
 const keys=new Set()
 const down=e=>{
  if(!c.isConnected||!modal.open||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(walkingKeys.includes(k)||k==='e'||k==='r'){
   e.preventDefault();keys.add(k);if(!e.repeat)press(k)
  }
 }
 const up=e=>keys.delete(e.key.toLowerCase()),clear=()=>keys.clear()
 document.addEventListener('keydown',down)
 document.addEventListener('keyup',up)
 window.addEventListener('blur',clear)
 const observer=new MutationObserver(()=>{
  if(c.isConnected)return
  document.removeEventListener('keydown',down)
  document.removeEventListener('keyup',up)
  window.removeEventListener('blur',clear)
  observer.disconnect()
 })
 observer.observe(content,{childList:true})
 return keys
}
function axes(keys){
 return [+!!(keys.has('d')||keys.has('arrowright'))-!!(keys.has('a')||keys.has('arrowleft')),
  +!!(keys.has('s')||keys.has('arrowdown'))-!!(keys.has('w')||keys.has('arrowup'))]
}
function roomGap(a,o){
 return Math.hypot(Math.max(0,Math.abs(a.x-o.x)-o.w/2),Math.max(0,Math.abs(a.y-o.y)-o.h/2))
}
function roomPass(objects,x,y){
 return x>=12&&x<=372&&y>=96&&y<=208&&!objects.some(o=>roomGap({x,y},o)<6)
}
function roomPath(objects,start,to){
 const key=(x,y)=>y*400+x
 const queue=[{x:Math.round(start.x/4)*4,y:Math.round(start.y/4)*4}]
 const seen=new Set()
 let best=queue[0],score=Infinity
 for(let i=0;i<queue.length;i++){
  const u=queue[i],d=distance(u,to)
  if(d<score){best=u;score=d}
  if(d<=2)break
  for(const [dx,dy] of [[0,4],[4,0],[0,-4],[-4,0]]){
   const x=u.x+dx,y=u.y+dy,k=key(x,y)
   if(seen.has(k)||!roomPass(objects,x,y))continue
   seen.add(k);queue.push({x,y,prev:u})
  }
 }
 const result=[]
 while(best){result.push(best);best=best.prev}
 // Keep turns, remove intermediate cells so walking speed does not depend on the grid.
 const path=result.reverse()
 return path.filter((u,i)=>!i||i===path.length-1||
  2*u.x!==path[i-1].x+path[i+1].x||2*u.y!==path[i-1].y+path[i+1].y)
}
function freeFeet(){
 const flat=roomState(),objects=roomBases(flat.owned)
 if(roomPass(objects,flat.x,flat.y))return
 let nearest,d=Infinity
 for(let y=96;y<=208;y+=4)for(let x=12;x<=372;x+=4){
  const point={x,y}
  if(distance(flat,point)<d&&roomPass(objects,x,y)){nearest=point;d=distance(flat,point)}
 }
 if(nearest)Object.assign(flat,nearest)
}
function updateCover(){
 const flat=roomState(),preview=$('flatPreview')
 const decorated=s.atHall||!placed(tradingComputer)||flat.cover
 document.querySelector('.scene').classList.toggle('decorated',!!decorated)
 preview.hidden=!decorated
 if(s.atHall){
  const p=preview.getContext('2d')
  p.fillStyle='#192439';p.fillRect(0,0,384,216)
  p.save();p.translate(0,40);roomStrip(p,'上海证券营业部',1800);p.restore()
  p.fillStyle='#ffda62';p.font='15px pixel,sans-serif'
  p.fillText('营业部交易终端',16,149)
  p.fillStyle='#e5efff';p.font='13px pixel,sans-serif'
  p.fillText(stocks[s.stock].name+'   ¥'+fmt(quote().price)+'     '+phase(),16,170)
 }else if(decorated)paintHome(preview.getContext('2d'),homeFrame(),1800)
 preview.setAttribute('aria-label',s.atHall?'从证券营业部回家':'进入房间')
 $('homeLink').textContent=s.atHall?'回家':decorated?'进入房间':'我的家'
 $('albumBtn').classList.toggle('gold',!!s.reviewReady)
}
function openFlat(message='',mode='walk',item=null){
 if(outdoors()||s.atHall)travel(false)
 freeFeet()
 const flat=roomState(),annex=mode==='annex'&&s.house>0,objects=annex?annexObjects(s.house):roomBases(flat.owned),edit=mode==='edit',moving=!!item
 const feet=annex?(flat.annex??={x:192,y:172,dir:0}):flat
 const inventory=Object.values(flat.owned)
 const choices=inventory.map(o=>btn('moveDecor:'+o.id,decor[o.id][0]+(o.x==null?' · 已收纳':''),'btn')).join('')
 const tools=annex?`<div class="inline">${btn('flat','返回客厅')+btn('useNear','靠近互动','primary')+btn('album','相册')}</div>`:moving?`<div class="flatNav editTools">${btn('turnDecor','旋转 R')+btn('packDecor:'+item.id,'收纳')+btn('resell:'+item.id,'二手出售')+btn('placeDecor','放在这里','primary')}</div>${btn('layoutHome','取消移动')}`:
 edit?`<div class="inventory">${choices||'<small>还没添置家具，去家具店挑一件吧。</small>'}</div><div class="inline">${btn('decor','去买家具')+btn('flat','完成布置','primary')}</div>`:
 `<div class="inline">${btn('layoutHome','布置房间')+btn('useNear','靠近互动','primary')+btn('decor','家具店')}</div>
 <div class="flatNav">${btn('bag',icon('satchel')+'我的背包')+btn('family',icon('heart')+'家庭')+btn('album',icon('book')+'相册')+btn('estate',icon('sedan')+'买房买车')+(placed(tradingComputer)?btn('cover',flat.cover?'看盘特写':'设为封面'):btn('locate:hall','去证券营业部'))+btn('street','出门逛街')}</div>`
 show(icon('house')+(annex?annexNames[s.house]:homes[s.house][0]),
  ribbon(annex?objects.slice(1).map(x=>x.label).join('　·　'):s.house&&!edit?btn('annex',annexNames[s.house]+' ›','gold'):homeFeatures[s.house],'¥'+fmt(s.cash,0))+stage('flatStage','房间，可点击走动或使用方向键')+
  '<div id="flatHint" class="flatHint" role="status"></div>'+tools,true)
 modal.classList.add('suite')
 const c=$('flatStage'),hint=$('flatHint'),use=content.querySelector('[data-act="useNear"]')
 const scene=homeFrame()
 if(edit)scene.desk.multi=deskFeed(6)
 const hero={x:feet.x,y:feet.y,dir:feet.dir},idle=edit?'点击家具或从下方选择，收纳后可重新摆放。':'点地面走动，点物品自动走去使用。方向键移动，E 互动。'
 let route=[],target=null,active=null,specialUntil=0,near
 hint.textContent=message||idle
 function position(){
  const ok=fits(item)
  content.querySelector('[data-act="placeDecor"]').disabled=!ok
  hint.textContent=decor[item.id][0]+' · '+(ok?'点地板选位置，绿色边框表示可放置。':'这里被占用或靠墙太近，换个位置试试。')
 }
 function turn(){item.rot=(item.rot+1)%4;position()}
 if(moving){
  position()
  content.querySelector('[data-act="turnDecor"]').onclick=turn
  content.querySelector('[data-act="placeDecor"]').onclick=()=>{
   if(!arrange(item))return
   freeFeet();save();updateCover();openFlat('摆好了！'+decor[item.id][4])
  }
 }
 function interact(o){
  if(!o||edit)return
  route=[];target=null;hero.walk=false
  if(o.id===-3)return annex?openFlat():travel(true)
  if(o.id===-6){
   if(s.house===5)return actions('pickup')
   if(s.house===2||s.house===4)return panelScreens(s.house===4?7:4)
   hint.textContent=s.house===1?'薄荷又长高了，明天摘几片泡水。':'这瓶酒，留到回本那天再开。'
   return
  }
  if(o.id===-5){
   hint.textContent=useAnnex()
   active=o;specialUntil=performance.now()+2600
   check();render();return
  }
  if(o.id===-4){hint.textContent=pet()||'橘子已经睡熟了。';check();render();return}
  if(o.id===tradingComputer)return computerView('desktop')
  if(o.id===4||o.id===7)return panelScreens(o.id)
  let msg=o.id===-1?rest()||'午觉睡醒了。':useDecor(o.id)
  hint.textContent=msg
  active=o;specialUntil=performance.now()+2400
  check();render()
 }
 if(use)use.onclick=()=>interact(near)
 const keys=localKeys(c,k=>{
  if(k==='r'&&moving)turn()
  if(k==='e')interact(near)
 })
 c.onpointerdown=e=>{
  if(e.button!==0)return
  const point=stagePoint(c,e)
  if(moving){
   item.x=Math.round(point.x/6)*6;item.y=Math.round(point.y/6)*6
   position();return
  }
  if(!annex&&!edit&&scene.married&&Math.abs(point.x-(hero.x>195?135:243))<23&&point.y>91&&point.y<=163){
   const key=talkList()[0]
   return key&&key!=='call'?dinnerScene(key):familyPage()
  }
  if(!annex&&!edit&&!placed(1)&&distance(point,{x:36,y:96})<12){
   target={id:-4,x:36,y:110,w:56,h:24};route=roomPath(objects,hero,target);hint.textContent='去摸摸橘子';return
  }
  const o=objects.slice().sort((a,b)=>b.y-a.y).find(o=>Math.abs(o.x-point.x)<=o.w/2+3&&point.y<=o.y+o.h/2+3&&point.y>=o.y-o.h/2-(o.id===7?43:[tradingComputer,4,6].includes(o.id)?34:24))
  if(edit){
   if(o?.id>=0)return editDecor(o.id)
   hint.textContent='床和出入口是固定的。点下方物品开始布置。';return
  }
  target=o;active=null
  route=roomPath(objects,hero,o||point)
  hint.textContent=o?.id===tradingComputer?'打开电脑 · '+stocks[s.stock].name:o?o.label:idle
 }
 c.focus({preventScroll:true})
 stageLoop(c,(p,t,dt)=>{
  if(!edit){
   let [dx,dy]=axes(keys)
   if(dx||dy){route=[];target=null;active=null}
   if(route.length){dx=route[0].x-hero.x;dy=route[0].y-hero.y}
   const d=Math.hypot(dx,dy),v=dt*108
   hero.walk=d>0
   if(d){
    hero.dir=Math.abs(dx)>Math.abs(dy)?dx<0?-1:1:dy<0?2:0
    const speed=(route.length?Math.min(d,v):Math.min(4,v))/d
    if(route.length||roomPass(objects,hero.x+dx*speed,hero.y))hero.x+=dx*speed
    if(route.length||roomPass(objects,hero.x,hero.y+dy*speed))hero.y+=dy*speed
    Object.assign(feet,{x:hero.x,y:hero.y,dir:hero.dir})
   }
   if(route.length&&d<=v)route.shift()
   if(!route.length&&target){
    const dest=target;target=null
    if(roomGap(hero,dest)<=14)interact(dest)
    else hint.textContent='这条路被挡住了。可以先挪一下家具。'
   }
   near=objects.filter(o=>roomGap(hero,o)<17).sort((a,b)=>roomGap(hero,a)-roomGap(hero,b))[0]
   if(!target&&!active&&(near?.id===tradingComputer||hint.dataset.quote)){
    const q=quote()
    if(near?.id===tradingComputer){
     hint.dataset.quote='on'
     const info=stocks[s.stock].name+'　'+(q.price?fmt(q.price)+'　'+signed(q.change)+'%':'暂无报价')+'　·　'+phase()
     if(hint.textContent!==info)hint.textContent=info
    }else{delete hint.dataset.quote;hint.textContent=idle}
   }
   const label=near?'E · '+near.label:'靠近互动'
   if(use.textContent!==label){use.textContent=label;use.disabled=!near}
  }
  if(scene.date!==date()||scene.minute!==minuteOfDay()){
   scene.date=date();scene.minute=minuteOfDay();scene.desk=deskSnapshot()
   if(edit)scene.desk.multi=deskFeed(6)
  }
  const now=reduce.matches?1800:t
  if(performance.now()>specialUntil)active=null
  if(annex){drawAnnex(p,scene,now,hero,active);return}
  const sleeping=active&&[-1,3,5].includes(active.id)
  paintHome(p,scene,now,sleeping?{...hero,y:300}:hero,item)
  if(!edit&&scene.married&&!sleeping)stamp(p,'heart',hero.x>195?128:236,88+Math.round(Math.sin(now*.004)),.9)
  if(active){
   if(sleeping){
    sleepingHead(p,active.x,active.y-9,scene.look,scene.age)
    p.fillStyle='#fff5df';p.font='10px pixel';p.fillText('Z z',active.x,active.y-25-Math.round(now/150)%8)
   }else if(active.id===6)movieSky(p,now)
   else for(let j=0;j<3;j++)stamp(p,active.id===0?'down':'heart',active.x-14+j*10,active.y-30-(now/90+j*3)%14,.6,{w:'#61dafa'})
  }
 })
}
function movieSky(p,t,years=age()){
 const [b,,,dot]=brushes(p)
 b(0,0,384,216,'#080e43ee')
 for(let i=0;i<80;i++)b(i*73%384,i*67%190,1,1,'#e4eeff')
 for(let j=0;j<7;j++)for(let i=0;i<24;i++)b((j*91-t*.1+i+7680)%430,(j*31+t*.05-i/2)%190,2,1,'#bbceff')
 dot(272,54,16,creamHome);heroAt(p,{x:190,y:204,dir:2},t,years,.8);roomCat(p,213,201,t,journey().hat)
}
function editDecor(id){
 const owned=roomState().owned[id]
 if(!owned)return
 let item={...owned}
 if(item.x==null)item=findSpace(id,item.rot)
 if(item.x==null)Object.assign(item,{x:192,y:156})
 openFlat('','edit',item)
}
function panelScreens(id){
 const count=id===4?2:6
 show(icon('bars')+decor[id][0],'<small>最近 24 根日线 · 优先展示当前个股、持仓和自选股</small><div class="wallQuotes" id="liveWall" data-count="'+count+'">'+monitorQuotes(count)+'</div>'+btn('flat','回房间'),true)
}
function monitorQuotes(count){
 const cards=deskSymbols(count).map(i=>{
  const a=stocks[i],q=quote(i)
  return btn('select:'+i,`<span>${a.name} <small>${a.code}</small></span>${spark({...a,...q})}<span>${fmt(q.price)}　${colorNum(q.change,'%')}</span>`,'monitorCard')
 }).join('')
 return cards
}
function deskSample(id){
 if(id===tradingComputer)return {single:deskFeed()}
 return [4,7].includes(id)?{multi:deskFeed(id===4?2:6)}:undefined
}
function decorShop(){
 const flat=roomState()
 const cards=decor.map(([name,price,,,desc],i)=>{
  const own=flat.owned[i]
  return btn((own?'moveDecor:':'viewDecor:')+i,`<canvas width="82" height="64" aria-hidden="true"></canvas><span>${name}<small>${desc}</small></span><b>${own?own.x==null?'已收纳':'移动 ›':'¥'+fmt(price,0)}</b>`,'displayItem')
 }).join('')
 show(icon('cart')+'梧桐家具店',ribbon('每种限购一件 · 二手六折回收','¥'+fmt(s.cash,0))+'<div class="displayGrid">'+cards+'</div>'+navHome(),true)
 content.querySelectorAll('.displayItem canvas').forEach((c,id)=>drawItem(c.getContext('2d'),{id,x:41,y:49},0,deskSample(id)))
}
function decorConfirm(id,sell){
 const [name,price,,,desc]=decor[id],amount=sell?-Math.floor(price*.6):price
 show((sell?'二手出售 · ':'添置 · ')+name,'<canvas id="sample" width="88" height="68"></canvas><p>'+desc+'</p>'+
 line(sell?'回收款':'购入价','¥'+fmt(Math.abs(amount),0))+line('交易后现金','¥'+fmt(s.cash-amount))+
 '<small>家具作为生活开支，搬家时自动带走。收纳后暂停效果。</small>'+
 btn((sell?'sellDecor:':'getDecor:')+id,sell?'确认转卖':amount>s.cash?'现金不足':'买下并布置','primary',amount>0&&amount>s.cash)+btn('decor','返回家具店'))
 drawItem($('sample').getContext('2d'),{id,x:44,y:50},0,deskSample(id))
}

function photoView(p,f,t){
 if(f.kind==='look'){
  fittingScene(p,t,f.look,0,false,f.age)
  p.fillStyle='#252137';p.fillRect(0,160,384,56)
  p.fillStyle='#ffe096';p.font='16px pixel,sans-serif';p.fillText(f.title+' · '+dateStr(f.date),14,182)
  p.fillStyle='#f1ede6';p.font='12px pixel,sans-serif';p.fillText(f.note,14,203,356)
 }
 else if(f.kind==='together'||f.kind==='news')storyPicture(p,f,t)
 else if(f.kind==='snapshot'&&f.zone!=null)streetSnapshot(p,f,t)
 else if(f.kind==='outing')souvenirView(p,f,t)
 else if(f.kind==='annex')drawAnnex(p,f,t,f,true)
 else if(f.kind==='car')showroom(p,f.car,t,1,f.age,false,f.look||defaultLook)
 else paintHome(p,f,t)
}
function ribbonKey(p,x,y){
 const [b,edge]=brushes(p)
 edge(x,y,14,14,'#ffc34e');edge(x+4,y+4,6,6,'#54314c')
 edge(x+12,y+5,18,5,'#ffc34e');b(x+25,y+8,4,6,'#ffb936');b(x+19,y+9,3,3,'#ffc342')
 b(x+1,y+1,12,2,'#fff3bd')
}
function reveal(f){
 const moving=f.type==='house',car=f.type==='car'
 const send=car?btn('pickup',icon('pin')+'去街上试驾','primary'):btn('flat',icon('house')+'走进房间','primary')
 const extra=f.type==='decor'?btn('moveDecor:'+f.id,'调整位置'):btn('album','人生相册')
 show(icon(car?carIcons[f.car]:'house')+f.title,stage('reveal','交付纪念动画')+
  `<div class="memoryText"><small id="subtitles"></small><h3>${f.item}　${f.paid>0?'−':'+'}¥${fmt(Math.abs(f.paid),0)}</h3><p>「${f.note}」</p></div>`+
  ribbon(dateStr(f.date)+' · '+f.age+' 岁','入市 '+f.days+' 天 · 打工 '+f.jobs+' 次')+
  `<div class="inline">${extra+send}</div>`,true)
 modal.classList.add('suite')
 const c=$('reveal'),subtitle=$('subtitles')
 let skip=reduce.matches,celebrated=false
 c.onclick=()=>skip=true
 stageLoop(c,(p,elapsed)=>{
  const t=skip?6000:elapsed,[b,edge]=brushes(p)
  const done=t>=(car?3100:moving?4200:1700)
  let text='已存入人生相册'
  if(car){
   const k=Math.max(0,Math.min(1,(t-700)/1450))
   showroom(p,f.car,t,k,f.age,true)
   if(f.car&&f.car!==4&&k===1&&t<3100){
    const j=Math.min(1,(t-2150)/820)
    heroAt(p,{x:48+164*j,y:163,dir:1,walk:true},t,f.age,.87)
   }
   if(!done)text=k<.2?'展厅的聚光灯亮了…':k<1?'揭开红绸':'出发，去兜个风！'
   if(k===1&&!celebrated&&!skip)motorSound(f.car)
  }else if(moving&&t<1450){
   paintHome(p,{...f,house:f.old},t,{x:146,y:161,dir:1},null,t>1030?-1:1)
   if(t>1030)roomCat(p,154,146,t,f.hat)
   heroAt(p,{x:227,y:161,dir:-1},t,40,.56)
   b(202,116,33,37,'#38223d');b(204,118,29,33,creamHome)
   for(let j=0;j<4;j++)b(208,123+j*4,20,1,'#906f63')
   for(let j=0;j<Math.min(17,t/40);j++)b(208+j,144+Math.sin(j*2)*2,1,1,'#3a3aa9')
   if(t>700)ribbonKey(p,185-(t-700)*.05,132)
   text=f.id?'签下合同，接过钥匙':'交回钥匙，带上橘子'
  }else if(moving&&t<2800){
   skylineView(p,0,0,384,168,f.house,t)
   b(0,165,384,52,'#313657')
   for(let x=0;x<410;x+=39)b(x-(t*.25)%39,192,20,3,'#ffdfa1')
   const x=Math.round((t-1450)*.38)-94
   edge(x,121,85,55,'#ffe0a4');edge(x+83,138,35,38,'#f05755')
   edge(x+90,141,24,19,'#97e6ff');stamp(p,'kitty',x+94,147)
   stamp(p,'house',x+22,128,2);b(x+1,169,85,4,'#c96944')
   for(const a of [17,99]){edge(x+a-8,173,17,15,'#303148');b(x+a-3,177,6,6,'#a69197')}
   text='搬家车沿着黄浦江开往'+homes[f.house][0]
  }else{
   const k=moving?Math.min(1,(t-2800)/1300):Math.min(1,t/1250)
   paintHome(p,f,t,moving?{...f,x:42+(f.x-42)*k,walk:k<1}:f,null,moving?k:1)
   if(k<1&&moving){
    text='新家的第一盏灯，给橘子留着'
    b(0,0,384,216,'rgba(18,15,52,'+(.87-k*.86)+')')
    for(let i=0;i<4*k;i++)brushes(p)[2](48+i*95,60,85,'#ffcf7255')
   }
   if(!moving&&k<1){
    text='拆开快递，'+f.item+'到家了'
    const it=f.owned.find(o=>o.id===f.id)
    const x=it.x??192,y=(it.y??150)-80*(1-k)**2
    edge(x-21,y-31,42,34,'#c87539');edge(x-22,y-34,44,9,'#f7ae58')
    b(x-3,y-33,6,34,'#ffe386');b(x+8,y-18,9,7,'#fff2c5')
   }
  }
  if(!celebrated&&t>=(car?2150:moving?3740:1240)){
   celebrated=true
   if(!skip&&(!moving&&!car||f.id)){celebrate();beep(1)}
  }
  subtitle.textContent=text+(done?'':'　·　点击画面跳过')
  return done
 })
}
function album(index=-1,play=false){
 milestones()
 const list=s.photos,slot=index<0?list.length-1:index,pic=list[slot]
 const exit=s.ended?btn('end','回到结局'):btn('flat','回家')
 show(icon('book')+'我的人生相册',ribbon(dateStr(pic.date)+' · '+pic.age+' 岁','第 '+(slot+1)+' / '+list.length+' 张')+
 stage('memory','人生纪念照片')+
 `<div class="memoryText"><h3>${pic.title}</h3><p>${pic.note}</p>${pic.receipt?receiptText(pic.receipt):''}<small>${homes[pic.house][0]} · ${cars[pic.car][0]} · 身家 ¥${fmt(pic.worth,0)}</small></div>`+
 `<div class="inline">${btn('photo:'+(slot-1),'上一张','btn',slot===0)+btn(play?'photo:'+slot:'film',play?'暂停回放':'人生回放','primary')+btn('photo:'+(slot+1),'下一张','btn',slot===list.length-1)}</div>`+
 `<div class="inline">${exit+btn('slips','消费回顾'+(s.reviewReady?' ●':''))}</div>`,true,!!s.ended)
 modal.classList.add('suite')
 stageLoop($('memory'),(p,t)=>{
  photoView(p,pic,reduce.matches?1800:t+1700)
  if(!play)return true
  const [b]=brushes(p)
  b(0,212,384*t/3000,4,'#ffda62')
  if(!reduce.matches){
   const alpha=Math.max(0,1-Math.min(t,3000-t)/360)
   b(0,0,384,216,'rgba(10,8,28,'+Math.min(alpha,1)+')')
  }
  if(t>3000){
   if(slot<list.length-1)album(slot+1,true)
   else if(s.ended)ending()
   else album(slot)
   return true
  }
 })
}
function reviewSlips(){
 s.reviewReady=false;save();updateCover()
 const cards=(s.slips||[]).map(slip=>{
  const value=slip.value??alternateValue(slip),diff=round2(value-slip.base)
  const label=slip.end?(diff>0?'卖飞了，但也用上了':diff<0?'花钱躲过一劫':'刚好持平'):'如果当时没卖'
  const names=[...new Set(slip.lots.map(o=>stocks[o.id].name))]
  return `<div class="slip"><small>${dateStr(slip.day)} · ${slip.name}</small><h3>${label}</h3>
  <p>${names.join('、')} · 卖出净额中对比 ¥${fmt(slip.base)}</p>${line(dateStr(slip.end||date())+' 持有估值','¥'+fmt(value))}${line('与卖出净额之差',colorNum(diff))}</div>`
 }).join('')
 show('消费回顾',btn('toggleSlips','90 天提醒 · '+(s.quietSlips?'已关闭':'已开启'))+
 '<small>买房、买车或购买千元以上家具时，用最近 7 天的卖股净额做对比，最多取实付金额，按最近卖出优先。同一笔只用一次。按折算股数计入分红送转，不扣假设卖出费用。第 90 个自然日定格，不影响账户。</small>'+
 btn('album','返回相册')+(cards||'<p>还没有可对照的消费。用工资或本金买的东西，没有卖飞的烦恼。</p>'),false,!!s.ended)
}
function lifestyleAction(a,v,u){
 const id=Number(v)
 switch(a){
  case 'flat':openFlat();break
  case 'annex':openFlat('点击左侧设施享受休闲时光，或探索右侧。','annex');break
  case 'layoutHome':openFlat('','edit');break
  case 'decor':decorShop();break
  case 'cover':roomState().cover=!roomState().cover;updateCover();save();dismiss();break
  case 'moveDecor':editDecor(id);break
  case 'viewDecor':decorConfirm(id,false);break
  case 'resell':decorConfirm(id,true);break
  case 'getDecor':case 'sellDecor':case 'finance':case 'deal':{
   const err=a==='deal'||a==='finance'?changeAsset(v,Number(u),a==='finance'):furnish(id,a==='sellDecor')
   if(err){toast(err);return true}
   const pic=s.photos?.at(-1)
   check();render()
   if(s.ended)ending()
   else if(a==='sellDecor')openFlat('二手出售成功，已收回 ¥'+Math.floor(decor[id][1]*.6))
   else reveal(pic)
   break
  }
  case 'packDecor':
   arrange({...roomState().owned[id],x:null,y:null})
   save();updateCover();openFlat('已收纳，点击名称可以重新摆放。','edit');break
  case 'album':album();break
  case 'film':album(0,true);break
  case 'photo':album(id);break
  case 'slips':reviewSlips();break
  case 'toggleSlips':s.quietSlips=!s.quietSlips;reviewSlips();break
  case 'pickup':travel(true);locate('vehicle');break
  case 'park':parkVehicle();break
  case 'garage':locate('vehicle');break
  case 'estateTab':estate(v);break
  default:return false
 }
 return true
}

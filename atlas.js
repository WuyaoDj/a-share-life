'use strict'
const aqua='#64ffe7',sunny='#ffcf4f',navy='#151933'
function mapDot(p,x,y,r,color,edge='#172437',w=4){
 p.beginPath();p.arc(x,y,r,0,Math.PI*2)
 p.fillStyle=color;p.fill()
 if(w){p.lineWidth=w;p.strokeStyle=edge;p.stroke()}
}
function mapTrail(p,start,points,t,z=1){
 if(!points?.length)return
 p.save();p.lineJoin=p.lineCap='round';p.beginPath();p.moveTo(start.x,start.y)
 for(const [x,y] of points)p.lineTo(x,y)
 p.strokeStyle='#122838ad';p.lineWidth=15*z;p.stroke()
 p.strokeStyle='#12bba9';p.lineWidth=9*z;p.stroke()
 p.setLineDash([1,28*z]);p.lineDashOffset=-t/17
 p.strokeStyle='#e4fff2';p.lineWidth=5*z;p.stroke()
 p.restore()
}
function atlasBase(p,zone,t,mini=false){
 if(streetArt[zone].ready)p.drawImage(streetArt[zone],0,0,worldWidth,worldHeight)
 else simpleStreet(p,zone)
 if(!zone)exchangeBoard(p)
 if(!mini)drawExits(p,zone)
 if(mini)return
 // Reserve the fronts of buildings for the painted shop signs.
 const dark=1-dayLight()
 if(dark){
  p.save();p.globalAlpha=.44*dark;p.fillStyle='#142652';p.fillRect(0,0,worldWidth,worldHeight)
  p.globalCompositeOperation='screen'
  for(const [x,y] of streetLights[zone])halo(p,x,y,122,'#ffbb5fb5',1)
  p.restore()
 }
 const g=p.createRadialGradient(1350,900,550,1350,900,1700)
 g.addColorStop(0,'#10172700');g.addColorStop(1,'#130d287a')
 p.fillStyle=g;p.fillRect(0,0,worldWidth,worldHeight)
}
let radarDraw=-100
function drawRadar(t){
 if(t-radarDraw<85||!$('radar').offsetWidth)return
 radarDraw=t
 const p=$('radarMap').getContext('2d'),a=local(),zone=zoneId()
 p.setTransform(p.canvas.width/worldWidth,0,0,p.canvas.height/worldHeight,0,0)
 atlasBase(p,zone,0,true)
 p.fillStyle='#060f22ac';p.beginPath();p.rect(0,0,worldWidth,worldHeight);p.rect(view.x,view.y,view.w,view.h);p.fill('evenodd')
 p.strokeStyle='#ffe8aabb';p.lineWidth=9;p.strokeRect(view.x,view.y,view.w,view.h)
 const v=activeDuty()?.vehicle
 mapTrail(p,a,v?.path||route,reduce.matches?0:t,2)
 const goal=here(mission()[2])
 if(!v&&carHere())mapDot(p,vehicleStop.x,vehicleStop.y,26,'#92bdff',navy,8)
 const d=activeDuty()
 if(d?.id===0&&d.step===1&&!d.trip&&zone===0){
  const alt=here(d.stops[2].to)
  mapDot(p,alt.x,alt.y,25,'#ffb775',navy,8)
 }
 if(goal.zone===zone)mapDot(p,v?goal.px:goal.x,v?goal.py:goal.y,30,sunny,navy,9)
 mapDot(p,a.x,a.y,40,'#14353d',aqua,9)
 mapDot(p,a.x,a.y,22,aqua,navy,0)
}
function mapPanel(driving=false){
 return `<div class="mapTabs"><span>跨江高架</span><span>${driving?'仅限汽车':'两岸轮渡'}</span>${districts.map((d,i)=>`<button data-zone="${i}">${icon(!driving||driveAccess(i)?d.icon:'lock')}${d.name}<em></em></button>`).join('')}</div>
 <div class="atlasGrid">
  <div class="sheet">
   <div class="chartFrame"><canvas class="mapCanvas" width="${worldWidth}" height="${worldHeight}" id="${driving?'driveStage':'townMap'}" aria-label="街区地图，点击建筑导航"></canvas></div>
   <div class="mapKeys"><b id="mapLocation"></b><span id="mapInfo"></span></div>
  </div>
  <div id="mapStops"></div>
 </div>`
}
const mapCenter=o=>({x:o.x,y:o.y-112})
function mapBadge(p,x,y,name,tone,ui){
 p.save();p.scale(ui,ui)
 x/=ui;y/=ui
 p.font='bold 32px pixel,sans-serif';p.textAlign='center'
 const w=Math.ceil(p.measureText(name).width/2)+22
 const cx=Math.max(w+5,Math.min(worldWidth/ui-5-w,x)),cy=y<102?y+60:y-65
 p.beginPath();p.roundRect(cx-w,cy-31,2*w,56,10);p.fillStyle='#0e2136f5';p.fill()
 p.lineWidth=3;p.strokeStyle=tone;p.stroke()
 p.fillStyle=tone;p.fillText(name,cx,cy+8)
 p.restore()
}
function targetRing(p,x,y,t,color,r=37){
 p.save()
 const wave=t%1500/1500
 p.globalAlpha=.66*(1-wave)
 p.beginPath();p.arc(x,y,r+wave*35,0,Math.PI*2);p.lineWidth=6;p.strokeStyle=color;p.stroke()
 p.restore()
}
function baySign(p,o,t,active,near,ui){
 const x=o.px,y=o.py,color=active?sunny:'#ffefd0'
 if(active)targetRing(p,x,y,t,sunny)
 if(near)return
 p.save();p.translate(x,y);p.scale(ui,ui)
 p.shadowColor='#18112799';p.shadowBlur=7;p.shadowOffsetY=4
 mapDot(p,0,0,active?26:21,active?'#ffdb78':'#133850eb',active?'#3b2835':'#c8ebe9',3)
 p.shadowColor='transparent'
 p.fillStyle=active?navy:color;p.font='bold 28px monospace';p.textAlign='center'
 p.fillText('P',0,10)
 p.restore()
}
function personPin(p,o,color,ui,hero=false){
 const x=Math.round(o.x),y=Math.round(o.y),r=hero?34:27
 p.save();p.translate(x,y);p.scale(ui,ui)
 p.fillStyle='#1a1a3299';p.beginPath();p.ellipse(0,1,r*.52,6,0,0,7);p.fill()
 p.fillStyle=color;p.beginPath();p.moveTo(-12,-16);p.lineTo(0,1);p.lineTo(12,-16);p.fill()
 mapDot(p,0,-r-11,r+3,navy,navy,3)
 mapDot(p,0,-r-11,r,'#253851',color,5)
 p.clip()
 drawFigure(p,0,-r-11+Math.round(32*r/13),r/13,hero?wearing():citizens[o.id],0,0,false,hero&&age()>=42)
 p.restore()
}
function drawMapCar(p,v,t){
 const [width,park,scale,ridden=park]=vehicleSizes[s.car]
 const z=Math.min(scale,208/width)
 p.save();p.translate(v.x,v.y)
 p.strokeStyle='#d8fff2';p.lineWidth=4;p.beginPath();p.ellipse(0,0,49,17,0,0,2*Math.PI);p.stroke()
 if(v.vertical&&coachwork[s.car])drawCarEnd(p,s.car,v.vertical>0)
 else drawMotor(p,s.car,0,Math.min(15,ridden*z*.25),z,v.dir,t,true,v.speed>0)
 p.restore()
}
function bindMap(c,zone,choose,v=null){
 syncRideBadge(content.querySelector('.rideEmblem'))
 const tabs=content.querySelectorAll('[data-zone]'),list=$('mapStops'),info=$('mapInfo')
 // Keep touch targets and marker artwork in sync at phone widths.
 const pinScale=()=>Math.min(2.25,Math.max(1.43,860/Math.max(1,c.clientWidth)))
 let hover=null,lastActive=null
 const current=()=>v?v.zone:zoneId()
 const goals=()=>v?v.target?.id:mission()[2]
 const onPick=o=>{
  if(v&&!driveAccess(zone))return estate('car')
  if(v?.bridge)return
  if(o===vehicleStop)return locate('vehicle')
  choose(o)
 }
 function emphasize(){
  const active=hover?.id||goals()||''
  if(lastActive===active)return
  lastActive=active
  for(const b of list.querySelectorAll('[data-point]'))b.classList.toggle('traced',b.dataset.point===active)
  const open=!v||driveAccess(zone),goal=here(active)
  info.textContent=!open?'高架仅限汽车 · 可到滨江路乘船':
   hover?hover.name+(hover.host?' · '+here(hover.host).name:hover.role?' · '+itinerary(hover).task:''):
   goal?.zone===zone?(v?'目的地 · ':'任务 · ')+goal.name:v?'点选地标即可导航':'点击地标或街坊寻路'
 }
 function focus(o){hover=o;emphasize()}
 function preview(i){
  zone=i;hover=null;lastActive=null
  if(v)v.preview=i
  const d=districts[i],open=!v||driveAccess(i),near=i===current()
  loadStreet(i)
  for(const tab of tabs){
   tab.setAttribute('aria-pressed',String(+tab.dataset.zone===i))
   tab.classList.toggle('present',+tab.dataset.zone===current())
  }
  $('mapLocation').textContent=(near?'所在街区 · ':'预览 · ')+d.name
  const point=o=>{
   const rival=o.id==='wang',at=v&&near&&o===d.places[v.at]
   const image=o.role?'<canvas width="30" height="30" aria-hidden="true"></canvas>':icon(o.icon)
   return `<button data-point="${o.id}" class="destination${rival?' rival':''}" ${open?'':'disabled'}>${image}<span>${rival?'老王·擂台':o.name}${!v&&o.host?'<small>'+here(o.host).name+'</small>':''}</span>${v?'<small>'+(at?'已停靠':'›')+'</small>':''}</button>`
  }
  const group=(label,items)=>`<section><h3>${label}</h3><div>${items.map(point).join('')}</div></section>`
  list.innerHTML=group(v?'选择目的地':'街区地标',v?d.places:walkDoors(d))+(v||!d.people.length?'':group('街坊',d.people))+
   (open?'':btn('estateTab:car',icon('sedan')+'去车行','primary'))
  for(const b of list.querySelectorAll('[data-point]')){
   const o=here(b.dataset.point),canvas=b.querySelector('canvas')
   if(canvas)drawFigure(canvas.getContext('2d'),15,46,1,citizens[o.id],0)
   b.onclick=()=>onPick(o)
   b.onpointermove=b.onfocus=()=>focus(o)
   b.onpointerleave=b.onblur=()=>focus(null)
  }
  emphasize()
 }
 for(const tab of tabs)tab.onclick=()=>preview(+tab.dataset.zone)
 function find(pos){
  const d=districts[zone],doors=v?d.places:walkDoors(d),ui=pinScale()
  const closest=(objects,point,limit)=>objects.filter(o=>distance(point(o),pos)<limit).sort((a,b)=>distance(point(a),pos)-distance(point(b),pos))[0]
  if(!v&&!activeDuty()?.vehicle&&zone===parkedZone()&&distance(pos,vehicleStop)<46*ui)return vehicleStop
  return (v?closest(d.places,bay,60*ui):closest(d.people,o=>({x:o.x,y:o.y-38*ui}),46*ui))||
   closest(doors,o=>o,45*ui)||doors.find(o=>inBuilding(o,pos.x,pos.y))
 }
 c.onpointermove=e=>focus(find(stagePoint(c,e)))
 c.onpointerleave=()=>focus(null)
 c.onpointerdown=e=>{
  if(e.button!==0||v?.bridge)return
  const pos=stagePoint(c,e),target=find(pos)
  const exit=exitAt(pos.x,pos.y,zone)
  if(exit)return preview(exit.next)
  if(target)onPick(target)
  else if(v)onPick(nearestBay({...pos,zone}))
  else if(current()===zone)moveTo(pos.x,pos.y)
 }
 preview(zone)
 return {preview,draw(p,t){
  atlasBase(p,zone,t)
  const d=districts[zone],near=current()===zone,goal=goals(),ui=pinScale()
  emphasize()
  if(near)mapTrail(p,v||local(),v?v.path:route,t)
  if(v){
   for(const [i,o] of d.places.entries()){
    const at=near&&i===v.at
    const tag=list.querySelector('[data-point="'+o.id+'"] small'),label=at?'已停靠':'›'
    if(tag.textContent!==label)tag.textContent=label
    baySign(p,o,t,o.id===goal||o===hover,near&&distance(v,bay(o))<72*ui,ui)
   }
   if(near)drawMapCar(p,v,t)
  }else{
   for(const o of walkDoors(d)){
    const color=o===hover||o.id===goal?sunny:'#fff7de'
    mapDot(p,o.x,o.y,11*ui,color,navy,4*ui)
   }
   for(const o of d.people){
    const task=o.id===goal
    if(task)targetRing(p,o.x,o.y-38*ui,t,sunny,37*ui)
    personPin(p,o,task||o===hover?sunny:'#ffcaaf',ui)
   }
   if(near&&activeDuty()?.vehicle){
    const car=activeDuty().vehicle
    mapTrail(p,car,car.path,t)
    drawMapCar(p,car,t)
   }
   else if(near){
    if(carHere())baySign(p,parkedAt(),t,hover===vehicleStop,false,ui)
    personPin(p,local(),aqua,ui,true)
   }
  }
  if(!v&&!near&&!activeDuty()?.vehicle&&zone===parkedZone())baySign(p,parkedAt(),t,false,false,ui)
  const focus=hover||here(goal)
  if(focus&&focus.zone===zone){
   const road=activeDuty()?.vehicle&&focus.id===goal
   if(road)baySign(p,focus,t,true,false,ui)
   const mark=road?bay(focus):focus.role?{x:focus.x,y:focus.y-59*ui}:v?bay(focus):focus===vehicleStop?focus:mapCenter(focus)
   if(!focus.role&&!v&&!road)targetRing(p,focus.x,focus.y,t,sunny,23)
   if(v&&near&&distance(v,mark)<100)mark.y-=62
   mapBadge(p,mark.x,mark.y,focus.name,sunny,ui)
  }
 }}
}
function guide(zone=zoneId()){
 const [title,what]=mission()
 show(icon('pin')+'沪上地图',mapPanel()+
  '<div class="atlasActions">'+row('goal',title,what,'前往 ›')+
  btn('garage',rideEmblem+(activeDuty()?.vehicle?'继续行驶':'找我的车'))+btn('journal',icon('book')+'见闻录')+'</div>',true)
 modal.classList.add('suite','atlas')
 const c=$('townMap'),map=bindMap(c,zone,o=>locate(o.id))
 stageLoop(c,(p,t)=>map.draw(p,reduce.matches?0:t))
}

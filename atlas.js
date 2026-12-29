'use strict'
const aqua='#50efdf',sunny='#ffcf4f',navy='#151933'
function marker(p,o,color,r=20,square=false){
 p.fillStyle=color;p.lineWidth=7;p.strokeStyle=navy
 p.beginPath()
 if(square)p.rect(o.x-r,o.y-r,r*2,r*2)
 else p.arc(o.x,o.y,r,0,Math.PI*2)
 p.fill();p.stroke()
}
function mapTrail(p,start,points,t){
 if(!points?.length)return
 p.save();p.lineJoin='round';p.beginPath();p.moveTo(start.x,start.y)
 for(const [x,y] of points)p.lineTo(x,y)
 p.strokeStyle='#1b1d37db';p.lineWidth=22;p.stroke()
 p.setLineDash([26,10]);p.lineDashOffset=-t/27
 p.strokeStyle=sunny;p.lineWidth=11;p.stroke()
 p.restore()
}
let radarDraw=-100
function drawRadar(t){
 if(t-radarDraw<80||!$('radar').offsetWidth)return
 radarDraw=t
 const p=$('radarMap').getContext('2d')
 p.setTransform(.25,0,0,.25,0,0)
 if(streetArt[zoneId()].naturalWidth)p.drawImage(streetArt[zoneId()],0,0,1536,1024)
 else simpleStreet(p,zoneId())
 p.fillStyle='#080f29a0';p.beginPath();p.rect(0,0,1536,1024);p.rect(view.x,view.y,view.w,view.h);p.fill('evenodd')
 p.strokeStyle='#faefd4';p.lineWidth=14;p.strokeRect(view.x,view.y,view.w,view.h)
 if(!zoneId())marker(p,tailorDoor,'#ffb18c',25,true)
 mapTrail(p,local(),route,reduce.matches?0:t)
 const goal=here(mission()[2])
 if(goal.zone===zoneId())marker(p,goal,sunny,34)
 marker(p,vehicleStop,'#90baff',28,true)
 marker(p,local(),aqua,37)
}
function mapPanel(driving=false){
 return `<div class="mapTabs">${districts.map((d,i)=>`<button class="btn" data-zone="${i}">${icon(zoneOpen(i)?d.icon:'lock')}${d.name}</button>`).join('')}</div>
 <div class="flatBar"><span id="mapLocation"></span><span id="mapInfo"></span></div>
 <div class="atlasGrid"><canvas class="mapCanvas" width="1536" height="1024" id="${driving?'driveStage':'townMap'}" aria-label="街区地图，点击建筑导航"></canvas><div id="mapStops"></div></div>`
}
const labelY=o=>o===tailorDoor?196:o.id==='kiosk'?815:o.id==='fishing'?856:o.y-104
function bindMap(c,zone,choose,v=null){
 const tabs=content.querySelectorAll('[data-zone]'),list=$('mapStops')
 const current=()=>v?v.zone:zoneId()
 const onPick=o=>{
  if(!zoneOpen(zone))return estate('car')
  choose(o)
 }
 function preview(i){
  zone=i
  if(v)v.preview=i
  const d=districts[i],open=zoneOpen(i),near=i===current()
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(+tab.dataset.zone===i))
  $('mapLocation').textContent=(near?'当前位置 · ':'预览 · ')+d.name
  $('mapInfo').textContent=open?d.intro:i===1?'需小电驴或汽车':'需购买汽车'
  const point=o=>{
   const rival=o.id==='wang'
   return `<button class="btn${rival?' rival':''}" data-point="${o.id}" ${open?'':'disabled'}>${icon(rival?'cup':o.icon||'face')}${rival?'老王·擂台':o.name}</button>`
  }
  list.innerHTML=(v?d.places:walkDoors(d)).map(point).join('')+(v?'':d.people.map(point).join(''))+
   (open?'':btn('estateTab:car',icon('sedan')+'去车行','primary'))
  for(const button of list.querySelectorAll('[data-point]'))button.onclick=()=>onPick(here(button.dataset.point))
 }
 for(const tab of tabs)tab.onclick=()=>preview(+tab.dataset.zone)
 c.onpointerdown=e=>{
  if(e.button!==0)return
  const pos=stagePoint(c,e),d=districts[zone]
  const closest=(objects,point,limit)=>objects.filter(o=>distance(point(o),pos)<limit).sort((a,b)=>distance(point(a),pos)-distance(point(b),pos))[0]
  if(!v&&zone===current()&&distance(pos,vehicleStop)<62)return locate('vehicle')
  const target=(v?closest(d.places,bay,80):closest(d.people,o=>o,54)||d.people.find(o=>o.id==='wang'&&Math.abs(o.x-pos.x)<40&&Math.abs(o.y-60-pos.y)<40))||
   closest(v?d.places:walkDoors(d),o=>o,62)||(v?d.places:walkDoors(d)).find(o=>inBuilding(o,pos.x,pos.y)||
    (Math.abs(pos.x-o.x)<134&&Math.abs(pos.y-labelY(o))<42))||
   (v&&closest(d.places,bay,Infinity))
  if(target)onPick(target)
  else if(current()===zone)moveTo(pos.x,pos.y)
 }
 preview(zone)
 return {preview,draw(p,t){
  streetScene(p,zone,t)
  const d=districts[zone],near=current()===zone
  const goal=v?(v.job?.to||v.target?.id):mission()[2]
  p.fillStyle='#12182e47';p.fillRect(0,0,1536,1024)
  if(near)mapTrail(p,v||local(),v?v.path:route,t)
  p.font='bold 47px pixel,sans-serif';p.textAlign='center'
  for(const o of v?d.places:walkDoors(d)){
   const active=o.id===goal,w=Math.max(156,46*o.name.length+40)
   const y=labelY(o)
   p.fillStyle=active?sunny:navy;p.fillRect(o.x-w/2,y-39,w,68)
   p.fillStyle=active?navy:'#fff7d6';p.fillText(o.name,o.x,y+12,w-18)
   if(v){
    marker(p,bay(o),active?sunny:'#91bbff',32,true)
    p.fillStyle=navy;p.fillText('P',o.px,o.py+18)
   }else marker(p,o,active?sunny:'#fffbdd',15)
  }
  if(!v){
   for(const o of d.people){
    marker(p,o,goal===o.id?sunny:'#f6a5e2',goal===o.id?32:19)
    if(o.id==='wang')stamp(p,'cup',o.x-31,o.y-89,4)
   }
   if(near){
    marker(p,vehicleStop,'#91bbff',29,true)
    p.fillStyle=navy;p.fillText('P',vehicleStop.x,vehicleStop.y+17)
    marker(p,local(),aqua,27)
    p.fillStyle=navy;p.fillRect(local().x-8,local().y-8,16,16)
   }
  }else if(near){
   p.save();p.translate(v.x,v.y)
   if(v.vertical&&coachwork[s.car])drawCarEnd(p,s.car,v.vertical>0)
   else{
    if(v.vertical)p.rotate(v.vertical*v.dir*Math.PI/2)
    const [width,height,scale]=vehicleSizes[s.car]
    // Keep the marker centred over its parking point and clear of map edges.
    const z=Math.min(scale,178/width)
    drawMotor(p,s.car,0,height*z/2,z,v.dir,t,true,v.speed>0)
   }
   p.restore()
  }
 }}
}
function guide(zone=zoneId()){
 const [title,what]=mission()
 show(icon('pin')+'沪上地图',mapPanel()+
  '<div class="mapKeys"><span>● 我</span><span>■ 车位</span><span>● 任务</span><span>● 街坊</span></div>'+
  '<small>点建筑或名字寻路，跨区会自动取车。开到蓝色 P 位，按 E 或点下车。</small>'+
  '<div class="inline">'+btn('garage',icon(carIcons[s.car])+'找我的车')+btn('journal',icon('book')+'见闻录')+'</div>'+
  row('goal',title,what,'前往 ›'),true)
 modal.classList.add('suite','atlas')
 const c=$('townMap'),map=bindMap(c,zone,o=>locate(o.id))
 stageLoop(c,(p,t)=>map.draw(p,reduce.matches?0:t))
}

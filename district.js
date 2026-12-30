'use strict'
// The town is drawn in map pixels. Collision uses feet rather than the whole sprite.
const world=$('world'),ctx=world.getContext('2d')
const streetArt=districts.map(()=>new Image())
function loadStreet(zone){
 if(zone===3)return // Drawn locally at the current hour.
 const img=streetArt[zone]
 if(img.getAttribute('src'))return
 const art=districts[zone].art
 img.onerror=()=>{
  img.onerror=null
  if(img.src.includes('release/'))img.src='assets/'+art+'.png'
 }
 img.src=roomImage(art)
}
// Streets stay navigable while the large illustration is arriving.
function simpleStreet(p,zone){
 if(zone===3)return neonStreet(p)
 const d=districts[zone],night=dayLight()<.5
 const [b,edge]=brushes(p)
 p.save()
 b(0,0,1536,1024,night?'#212440':'#7c6f80')
 for(const [x,y,r,t] of d.streets)b(x,y,r-x,t-y,night?'#46516b':'#ac9490')
 for(let x=20;x<1536;x+=64)b(x,d.gate,38,4,'#ffebb177')
 p.font='26px pixel,sans-serif';p.textAlign='center'
 for(const o of d.places){
  const x=o.x1+8,y=o.y1+8,w=o.x2-x-8,h=o.y2-y-8
  edge(x,y,w,h,night?'#4b3750':'#b3745d')
  edge(x+5,y+5,w-10,30,'#324257')
  for(let u=x+25;u<x+w-20;u+=62)for(let v=y+55;v<y+h-135;v+=74)edge(u,v,39,52,night?'#ffcf7f':'#81acb3')
  edge(o.x-40,y+h-96,80,96,'#39344a')
  edge(o.x-32,y+h-88,64,83,night?'#e9aa67':'#537279')
  edge(o.x-100,y+h-145,200,43,'#253648')
  p.fillStyle='#ffeeb9';p.fillText(o.name,o.x,y+h-113,190)
 }
 p.restore()
}
const view={x:0,y:0,w:0,h:0,z:1,zoom:false}
let held=new Set(),route=[],destination=null,lastFrame=0,walking=false,nearest=null,frame=0,stepTime=0
let streetTime=0,oldLife=null,hoverTarget=null,previousGoal='',stick=null
function local(){
 const town=journey().town??={outside:true,x:332,y:480,dir:1,stage:0,bond:{},parcel:null,sideDay:-1,deliveries:0,hint:null,history:[],round:0}
 // Older saves recorded the exchange session index for daily deliveries.
 if(town.sideDay>=0&&town.sideDay<calendar.length)town.sideDay=calendar[town.sideDay]
 if(town.zone&&!zoneOpen(town.zone))returnToStreet(town)
 return town
}
function outdoors(){return local().outside}
function syncTown(){
 const outdoorsNow=outdoors()
 if(s!==oldLife){
  resetMove();dutyAction=null;$('shiftPay').hidden=true;oldLife=s;hoverTarget=null;streetTraffic=null;greeting=null
  for(const d of districts)planRounds(d,d===district()?vehicleBounds(vehicleStop):null,true)
  // Pre-upgrade saves placed the player 86 or 87 units from the car centre.
  const a=local()
  if(!activeDuty()?.vehicle&&canRide()&&a.y===vehicleStop.y&&[86,87].includes(Math.abs(a.x-vehicleStop.x))){
   Object.assign(a,besideVehicle(vehicleStop,a))
  }
 }
 const changed=$('district').hidden===outdoorsNow
 $('district').hidden=!outdoorsNow
 document.body.classList.toggle('visiting',outdoorsNow)
 if(!outdoorsNow){resetMove();return}
 if(changed||!view.w)resizeWorld()
 updateStreetStats()
 $('pending').hidden=$('unread').hidden;$('pending').textContent=$('unread').textContent
 $('mapName').textContent=district().name
 syncRideBadge()
 syncPocket()
 const [label,guide]=mission()
 const d=activeDuty(),task=$('streetJobs')
 task.classList.toggle('active',!!s.life.duty)
 task.title=s.life.duty?'查看工单':'打工补仓'
 task.setAttribute('aria-label',task.title)
 $('district').classList.toggle('working',!!d)
 $('rideKey').hidden=!!d?.vehicle
 if(d){$('walkHelp').hidden=true;$('shiftPay').hidden=true}
 const html=`<b>${icon(d?jobIcons[d.id]:'bolt')}${label}${d?.due?'<em id="dutyTime"></em>':''}</b><span>${guide} ${icon('right')}</span>`
 if(previousGoal!==html){$('objective').innerHTML=html;previousGoal=html}
 if(!frame){frame=1;requestAnimationFrame(townLoop)}
}
function atHallDoor(){
 return outdoors()&&zoneId()===0&&distance(local(),here('hall'))<110
}
function openExchange(){
 if(outdoors())travel(false,atHallDoor())
 else{
  if(modal.open)dismiss()
  render()
 }
 document.querySelector('.exchange').scrollIntoView({block:'nearest'})
}
function travel(out,hall=false){
 s.atHall=hall
 if(!out&&activeDuty())pauseDuty()
 resetMove();local().outside=out
 if(!out&&zoneId())returnToStreet(local())
 dismiss();render();window.scrollTo(0,0)
 if(out)world.focus({preventScroll:true})
}
function resizeWorld(){
 if(!outdoors())return
 const w=world.clientWidth,h=world.clientHeight,dpr=Math.min(devicePixelRatio,2)
 if(!w||!h)return
 world.width=Math.round(w*dpr);world.height=Math.round(h*dpr)
 view.width=w;view.height=h;view.dpr=dpr
 camera(true)
}
new ResizeObserver(resizeWorld).observe(world)
function camera(snap=false){
 const a=local(),v=view
 if(!v.width||!v.height)return
 const shot=streetFraming(a,activeDuty()?.vehicle||vehicleStop,v.width,v.height,v.zoom)
 v.z=snap?shot.z:v.z+(shot.z-v.z)*.15
 v.w=v.width/v.z;v.h=v.height/v.z
 const cx=Math.max(0,Math.min(1536-v.w,shot.left))
 const cy=Math.max(0,Math.min(1024-v.h,a.y-v.h*(v.h>640&&!v.zoom?.53+.155*Math.max(0,Math.min(1,(620-a.y)/110)):.53)))
 v.x=snap?cx:v.x+(cx-v.x)*.15
 v.y=snap?cy:v.y+(cy-v.y)*.15
 // Keep the prompt below the shoes, or above the name near the southern edge.
 const e=$('interact')
 if(!e.hidden){
  const gap=v.height-(a.y-v.y)*v.z
  const inset=a.y>720?16:v.width<860||v.width<950&&activeDuty()?91:24
  const bottom=gap>inset+60?inset:Math.min(v.height-56,Math.round(gap+127*actorScale(a)*v.z+14))
  if(e.style.bottom!==bottom+'px')e.style.bottom=bottom+'px'
 }
}
function resetMove(){nearest=null;stick=null;held.clear();route=[];destination=null;walking=false}
function moveTo(x,y,person=null){
 if(dutyAction)return
 if(activeDuty()?.vehicle)return driveDutyTo()
 if(modal.open)dismiss()
 resetMove();route=pathTo(x,y);destination=person
 $('walkHelp').hidden=true;world.focus({preventScroll:true})
}
function locate(id,trip=null){
 const d=activeDuty()
 if(dutyAction)return
 if(d?.vehicle){
  if(id!==dutyStop(d).to&&id!=='vehicle')return toast('接单行驶中，点工单可暂停并停车')
  return driveDutyTo()
 }
 if(chooseCustomer(d,id))syncTown()
 if(d&&id===d.stops[d.step]?.to&&dutyStop(d)?.board)id='vehicle'
 const target=here(here(id)?.venue||id)
 if(!target)return
 if(!outdoors())travel(true)
 if(!zoneOpen(target.zone))return guide(target.zone)
 if(target.zone!==zoneId())return locate('vehicle',{to:target.id,walk:true})
 let x=target.x,y=target.y
 if(target.id==='vehicle')({x,y}=besideVehicle(target,local()))
 if(target.role){
  const sign=local().x<x?-1:1
  const sides=[sign,-sign].map(dir=>({x:x+dir*70,y}))
  const spot=sides.find(point=>pass(point.x,y)&&carDistance(point)>24&&
   district().people.every(o=>o===target||distance(o,point)>50))
  x=spot?.x??x+sign*70
 }
 if(!pass(x,y)){x=target.x;y=target.y}
 moveTo(x,y,trip?{...target,trip}:target)
}
function move(dt){
 const a=local(),d=activeDuty()
 const loaded=d?.id===3&&d.step>0&&d.step<3
 const unit=dt*(loaded?185:held.has('shift')?410:route.length?365:265)
 $('district').classList.toggle('south',a.y>720)
 if(d?.due){
  const clock=$('dutyTime'),left=d.due-dutyMinute()
  const label=left<0?'已超时':'余'+left+'分'
  if(clock&&clock.textContent!==label)clock.textContent=label
 }
 if(tickDuty(dt))return
 const step=dutyStop(d)
 if(d?.vehicle){
  driveOnStreet(d,dt)
  if(onSite(d,step))dutyPrompt(step)
  else{nearest=null;$('interact').hidden=true}
  return
 }
 const vx=stick?.active?stick.dx:Number(held.has('d')||held.has('arrowright'))-Number(held.has('a')||held.has('arrowleft'))
 const vy=stick?.active?stick.dy:Number(held.has('s')||held.has('arrowdown'))-Number(held.has('w')||held.has('arrowup'))
 let dx=vx,dy=vy
 if(stick?.active)route=[]
 if(route.length){dx=route[0][0]-a.x;dy=route[0][1]-a.y}
 const r=Math.hypot(dx,dy)
 walking=!!r
 if(r){
  stepTime+=dt
  const u=(route.length?Math.min(r,unit):unit)/r
  if(pass(a.x+dx*u,a.y))a.x+=dx*u
  if(pass(a.x,a.y+dy*u))a.y+=dy*u
  a.dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:-1:dy>0?0:2
  if(route.length&&r<=unit+.01){
   ;[a.x,a.y]=route.shift()
  }
 }
 if(!route.length&&destination){
  const target=destination
  destination=null;walking=false
  if(target.id===step?.to){
   if(!onSite(d,step)&&target.role)locate(target.id)
  }else if(target.id==='vehicle'?carDistance(a,target)<65:distance(a,target)<110)target.trip?drive(target.trip):visit(target.id)
 }
 if(!route.length&&step&&onSite(d,step))return dutyPrompt(step)
 if(!route.length&&d?.id===0&&d.step===1&&!d.trip&&!zoneId()&&onSite(d,d.stops[2])){
  chooseCustomer(d,d.stops[2].to);syncTown()
  return dutyPrompt(dutyStop(d))
 }
 const range=o=>o===vehicleStop?carDistance(a):distance(o,a)
 nearest=[vehicleStop,...district().stops].filter(o=>range(o)<(o===vehicleStop?65:o.role?94:78)).sort((u,v)=>range(u)-range(v))[0]
 const e=$('interact')
 e.hidden=!nearest||!!route.length
 e.classList.toggle('incidental',!!step)
 if(nearest&&e.dataset.near!==nearest.id+nearest.name){
  e.dataset.near=nearest.id+nearest.name;e.textContent='E　'+(nearest.id==='vehicle'?'上车 · '+nearest.name:nearest.role?'找'+nearest.name+'聊天':nearest.name)
 }
}
function hitObject(x,y){
 const pin=workPins.find(o=>Math.abs(x-o.x)<=o.w&&Math.abs(y-o.y)<=o.h)
 if(pin)return pin.target
 const person=district().people.find(o=>Math.abs(o.x-x)<36*actorScale(o)&&y>o.y-128*actorScale(o)&&y<o.y+10)
 if(person)return person
 if(!zoneId()&&(inBuilding(tailorDoor,x,y)||Math.hypot(x-tailorDoor.x,y-tailorDoor.y)<34))return tailorDoor
 if(hitParkedCar(x,y))return vehicleStop
 return district().places.find(o=>inBuilding(o,x,y)||Math.hypot(x-o.x,y-o.y)<40)
}
function pointer(e){
 const rect=world.getBoundingClientRect()
 return [view.x+(e.clientX-rect.left)/view.z,view.y+(e.clientY-rect.top)/view.z]
}
world.addEventListener('pointermove',e=>{hoverTarget=hitObject(...pointer(e));world.style.cursor=hoverTarget?'pointer':'crosshair'})
world.addEventListener('pointerleave',()=>{hoverTarget=null})
function clickWorld(e){
 const [x,y]=pointer(e),target=hitObject(x,y)
 if(activeDuty()?.vehicle)return driveDutyTo()
 if(target)locate(target.id)
 else moveTo(x,y)
}
world.addEventListener('pointerdown',e=>{
 if(e.button!==0||modal.open||!e.isPrimary)return
 if(e.pointerType==='mouse')return clickWorld(e)
 resetMove()
 world.setPointerCapture(e.pointerId)
 stick={x:e.clientX,y:e.clientY,active:false,dx:0,dy:0}
})
world.addEventListener('pointermove',e=>{
 if(!stick||!e.isPrimary)return
 const x=e.clientX-stick.x,y=e.clientY-stick.y,r=Math.hypot(x,y)
 if(r>10){
  $('walkHelp').hidden=true
  stick.active=true;stick.dx=x/r;stick.dy=y/r
 }else stick.dx=stick.dy=0
})
world.addEventListener('pointerup',e=>{
 if(!stick||!e.isPrimary)return
 if(!stick.active)clickWorld(e)
 stick=null
})
world.addEventListener('lostpointercapture',()=>{stick=null})
function drawStick(p){
 if(!stick?.active)return
 const box=world.getBoundingClientRect(),x=stick.x-box.left,y=stick.y-box.top
 p.save();p.setTransform(view.dpr,0,0,view.dpr,0,0)
 p.fillStyle='#12183299';p.strokeStyle='#ffffffb0';p.lineWidth=2
 p.beginPath();p.arc(x,y,40,0,Math.PI*2);p.fill();p.stroke()
 p.fillStyle='#ffda62';p.beginPath();p.arc(x+stick.dx*26,y+stick.dy*26,15,0,Math.PI*2);p.fill();p.stroke()
 p.restore()
}
const walkingKeys=['a','s','w','d','shift','arrowleft','arrowright','arrowup','arrowdown']
document.addEventListener('keydown',e=>{
 if(document.body.classList.contains('loading')||!outdoors()||modal.open||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.key.toLowerCase()
 if(walkingKeys.includes(k)){
  e.preventDefault();route=[];destination=null;held.add(k);$('walkHelp').hidden=true
 }else if(e.repeat)return
 else if(k==='e'&&nearest){e.preventDefault();visit(nearest.id)}
 else if(k==='m')guide()
 else if(k==='q')openPocket()
 else if(k==='escape')resetMove()
})
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>held.clear())
function stamp(p,name,x,y,z=1,colors={}){
 const rows=sprites[name].trim().split('\n')
 rows.forEach((r,i)=>[...r].forEach((k,j)=>{
  if(!palette[k]&&!colors[k])return
  p.fillStyle=colors[k]||palette[k];p.fillRect(Math.round(x+j*z),Math.round(y+i*z),Math.ceil(z),Math.ceil(z))
 }))
}
function drawPerson(p,o,t){
 const hero=o===local(),walk=hero?walking:o.walk
 const clock=reduce.matches?0:hero&&walk?stepTime*1000:t
 const style=hero?wearing():o.look||citizens[o.id]||pedestrianStyles[0]
 const face=o.role&&!walk&&o===nearest&&Math.abs(local().x-o.x)>24?Math.sign(local().x-o.x):o.dir
 drawFigure(p,o.x,o.y,figureScale,style,clock,face,walk,hero&&age()>=42,o.rain)
}
function nameplate(o,t,tracked){
 const p=ctx,hero=o===local(),name=hero?'阿强':o.name,tag=tracked===o.id
 const color=hero?'#92e6ff':tag?'#ffdf4c':'#fff8df'
 // Keep the player's label off the face of someone standing just behind.
 const crowded=hero&&district().people.some(n=>Math.abs(n.x-o.x)<56&&n.y<o.y&&o.y-n.y<131)
 const y=crowded?o.y+23*actorScale(o):o.y-111*actorScale(o)
 p.save();p.translate(Math.round(o.x),Math.round(y))
 p.scale(Math.max(.88,1/view.z),Math.max(.88,1/view.z))
 p.font='16px pixel,sans-serif';p.textAlign='center'
 const w=Math.ceil(p.measureText(name).width/2)+8
 const cup=o.id==='wang',pad=cup?10:0,on=tag||o===hoverTarget
 p.beginPath();p.roundRect(-w-pad,-14,2*(w+pad),24,7)
 p.fillStyle=hero?'#103042e6':'#152035e0';p.fill()
 p.strokeStyle=on?'#ffd664':hero?'#7de6dd':'#efd8a8a8';p.lineWidth=1.25;p.stroke()
 p.fillStyle=on?'#ffdc85':color;p.fillText(name,pad,4)
 if(cup)stamp(p,'cup',-w-6,-11,1.16)
 if(on&&o!==nearest&&!(tag&&activeDuty())){
  p.translate(0,-32+(reduce.matches?0:Math.round(Math.sin(t/250)*3)))
  halo(p,0,0,24,'#ffb63894')
  p.beginPath();p.arc(0,0,11,0,Math.PI*2)
  p.fillStyle='#ffcf63';p.fill();p.strokeStyle='#3b2432';p.lineWidth=2;p.stroke()
  p.fillStyle='#422435';p.font='bold 17px monospace';p.fillText(tag?'!':'?',0,6)
 }
 p.restore()
}
function streetScene(p,zone,t){
 const img=streetArt[zone]
 if(!img.naturalWidth)simpleStreet(p,zone)
 else{
  p.drawImage(img,0,0,1536,1024)
  if(p===ctx)focusStreet(p,zone,local(),t)
 }
 if(zone!==0){
  // Sun glints on the Huangpu, or the lights in the financial district.
  for(let i=0;i<38;i++){
   p.fillStyle=i%2?'#fffbc1b3':'#ffd0f0c2'
   const x=(i*167+t/80)%1536
   if(zone===1)p.fillRect(x,964+Math.sin(t/410+i)*5+i%12*4,6+i%8,3)
   else if(x<460||x>1040)p.fillRect(x,(i*53+t/37)%730,5,3)
  }
 }
 if(!zone)storefront(p,t,eraId(date()),p===ctx?view.x+view.w/2:768)
 if(p===ctx&&s.life)dayStreet(p,zone,t)
 if(s.life?cityWeather()==='雨':raining()){
  p.fillStyle='#16275d44';p.fillRect(0,0,1536,1024)
  p.fillStyle='#d3efffaa'
  for(let k=0;k<280;k++)p.fillRect((k*227+1536-t*.09%1536)%1536,(k*11+t*.5)%1024,1.5,11)
 }
 if(zone===0){exchangeBoard(p);exchangeEffects(p,t)}
}
function exchangeBoard(p,board=boardSnapshot()){
 p.save();p.textAlign='start'
 const classic=eraId(board.date)<2
 if(classic){
  p.fillStyle='#937765';p.fillRect(605,105,230,87)
  p.fillStyle='#64514a';p.fillRect(608,108,224,81)
 }
 p.fillStyle=classic?'#201c18':'#151221';p.fillRect(611,110,218,76)
 p.font='17px pixel,sans-serif'
 board.rows.forEach(({up,text},i)=>{
   p.fillStyle=up?'#ff626c':'#6ae8a3'
   p.fillText(text,621,130+i*24,199)
 })
 p.fillStyle='#ffe7a9';p.fillText(dateStr(board.date)+'   '+board.phase,621,178)
 p.restore()
}
function exchangeEffects(p,t){
 for(let i=0;i<26;i++){
  const u=(t/900+i*.381)%1
  p.fillStyle='#ccffffaa';p.fillRect(778+Math.sin(i*9)*u*48,480-47*Math.sin(Math.PI*u)+30*u,3,5)
 }
 if(seasonIndex(date())===3)for(let i=0;i<64;i++){
  const x=(i*127+t/39)%1536,y=(i*71+t/51+Math.sin(t/400+i)*9)%1024
  p.fillStyle=['#fed6dd','#ffb7d5','#ecff8d'][i%3];p.fillRect(x,y,5,3)
 }

}
function townLoop(t){
 if(!outdoors()){frame=0;return}
 const dt=Math.min(.05,Math.max(0,(t-lastFrame)/1000));lastFrame=t
 if(modal.open){held.clear();stick=null;walking=false;requestAnimationFrame(townLoop);return}
 else{
  walkRounds(dt)
  move(dt);camera()
 }
 const v=view,p=ctx,k=v.dpr*v.z
 p.setTransform(k,0,0,k,-Math.round(v.x*k),-Math.round(v.y*k))
 p.imageSmoothingEnabled=false
 {
  if(!reduce.matches)streetTime+=dt*1000
  const tick=streetTime
  streetScene(p,zoneId(),tick)
  const a=local(),goal=mission()[2]
  const d=activeDuty(),auto=d?.vehicle
  if(auto)mapTrail(p,a,auto.path,reduce.matches?0:t,.52)
  if(route.length){
   const [x,y]=route.at(-1)
   mapTrail(p,a,route,reduce.matches?0:t,.36)
   p.strokeStyle='#efffd1';p.lineWidth=2;p.beginPath();p.ellipse(x,y,12,6,0,0,Math.PI*2);p.stroke()
  }
  for(const o of walkDoors(district())){
   const active=o.id===goal||hoverTarget===o
   const x=o.x,y=o.y-14+Math.round(reduce.matches?0:Math.sin(t/380)*3)
   if(active)halo(p,x,o.y-3,44,'#ffcc5994',.3)
   p.save();p.lineCap=p.lineJoin='round'
   p.beginPath();p.moveTo(x-8,y-14);p.lineTo(x,y-7);p.lineTo(x+8,y-14)
   p.strokeStyle='#342537e6';p.lineWidth=7;p.stroke()
   p.strokeStyle=active?'#ffc441':'#fff0c9';p.lineWidth=3.5;p.stroke()
   if(active){p.fillStyle='#ffdc69';p.fillRect(x-2,y-21,4,4)}
   p.restore()
  }
  if(d)drawWorkSite(p,d,tick)
  const group=[...passers(tick,reduce.matches?0:dt),...district().people,...(auto?[auto]:[a,vehicleStop])].sort((x,y)=>x.y-y.y)
  for(const o of group){
   if(o===auto)drawDutyCar(p,auto,tick)
   else if(o===vehicleStop)parkedCar(p,tick)
   else if(o.motor!=null)passingVehicle(p,o)
   else streetActor(p,o,tick)
  }
  lens(p,tick)
  if(s.life){if(!auto)streetMood(p,a,tick);foregroundWeather(p,tick)}
  if(!auto)parkingLabel(p)
  for(const o of district().people)nameplate(o,tick,goal)
  if(!auto)nameplate(a,tick,goal)
  workPins.length=0
  if(d)drawDutyOverlay(p,d,tick)
  if(s.life&&!auto&&!dutyAction&&!reduce.matches&&(!d||nearest?.id!==goal))greetNeighbor(p,tick)
  drawStick(p)
  drawRadar(t)
 }
 requestAnimationFrame(townLoop)
}

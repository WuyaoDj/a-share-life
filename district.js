'use strict'
// The town is drawn in map pixels. Collision uses feet rather than the whole sprite.
const world=$('world'),ctx=world.getContext('2d')
const streetArt=districts.map(()=>new Image())
function loadStreet(zone){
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
let oldLife=null,hoverTarget=null,previousGoal='',stick=null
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
  resetMove();oldLife=s;hoverTarget=null
  for(const d of districts)planRounds(d,d===district()?vehicleBounds(vehicleStop):null,true)
  // Pre-upgrade saves placed the player 86 or 87 units from the car centre.
  const a=local()
  if(canRide()&&a.y===vehicleStop.y&&[86,87].includes(Math.abs(a.x-vehicleStop.x))){
   Object.assign(a,besideVehicle(vehicleStop,a))
  }
 }
 const changed=$('district').hidden===outdoorsNow
 $('district').hidden=!outdoorsNow
 document.body.classList.toggle('visiting',outdoorsNow)
 if(!outdoorsNow){resetMove();return}
 if(changed||!view.w)resizeWorld()
 $('snapshot').innerHTML=`<strong>¥${fmt(s.cash,0)}</strong><small>精力 ${s.energy}　心情 ${s.mood}</small>`
 $('pending').hidden=$('unread').hidden;$('pending').textContent=$('unread').textContent
 $('mapName').textContent=district().name
 const [label,guide]=mission()
 const html=`<b>${icon('bolt')}${label}</b><span>${guide} ${icon('right')}</span>`
 if(previousGoal!==html){$('objective').innerHTML=html;previousGoal=html}
 if(!frame){frame=1;requestAnimationFrame(townLoop)}
}
function travel(out){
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
 const shot=streetFraming(a,vehicleStop,v.width,v.height,v.zoom)
 v.z=snap?shot.z:v.z+(shot.z-v.z)*.15
 v.w=v.width/v.z;v.h=v.height/v.z
 const cx=Math.max(0,Math.min(1536-v.w,shot.left))
 const cy=Math.max(0,Math.min(1024-v.h,a.y-v.h*(v.h>640&&!v.zoom?.53+.155*Math.max(0,Math.min(1,(620-a.y)/110)):.53)))
 v.x=snap?cx:v.x+(cx-v.x)*.15
 v.y=snap?cy:v.y+(cy-v.y)*.15
}
function resetMove(){nearest=null;stick=null;held.clear();route=[];destination=null;walking=false}
function moveTo(x,y,person=null){
 if(modal.open)dismiss()
 resetMove();route=pathTo(x,y);destination=person
 $('walkHelp').hidden=true;world.focus({preventScroll:true})
}
function locate(id,trip=null){
 const target=here(id)
 if(!target)return
 if(!outdoors())travel(true)
 if(!zoneOpen(target.zone))return guide(target.zone)
 if(target.zone!==zoneId())return locate('vehicle',{to:target.id,walk:true})
 let x=target.x,y=target.y
 if(target.id==='vehicle')({x,y}=besideVehicle(target,local()))
 if(target.role)x+=local().x<x?-70:70
 if(!pass(x,y)){x=target.x;y=target.y}
 moveTo(x,y,trip?{...target,trip}:target)
}
function move(dt){
 const a=local(),unit=dt*(held.has('shift')?410:route.length?365:265)
 $('district').classList.toggle('south',a.y>720)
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
  if(target.id==='vehicle'?carDistance(a,target)<65:distance(a,target)<110)target.trip?drive(target.trip):visit(target.id)
 }
 const range=o=>o===vehicleStop?carDistance(a):distance(o,a)
 nearest=[vehicleStop,...district().stops].filter(o=>range(o)<(o===vehicleStop?65:o.role?94:78)).sort((u,v)=>range(u)-range(v))[0]
 const e=$('interact')
 e.hidden=!nearest||!!route.length
 if(nearest&&e.dataset.near!==nearest.id+nearest.name){
  e.dataset.near=nearest.id+nearest.name;e.textContent='E　'+(nearest.id==='vehicle'?'上车 · '+nearest.name:nearest.role?'找'+nearest.name+'聊天':nearest.name)
 }
}
function hitObject(x,y){
 const person=district().people.find(o=>Math.abs(o.x-x)<44&&y>o.y-128&&y<o.y+10)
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
 const a=local(),hero=o===a||o.hero,walk=o===a?walking:o.walk
 if(hero){
  p.save();p.fillStyle='#45253966';p.beginPath();p.ellipse(o.x,o.y-3,21,6,0,0,Math.PI*2);p.fill();p.restore()
  const clock=reduce.matches?0:o===a&&walk?stepTime*1000:t
  return drawQiang(p,o.x,o.y,2,wearing(),clock,o.dir,walk,age()>=42)
 }
 const step=walk?Math.round(Math.sin(t*.018)*3):0
 const x=Math.round(o.x),y=Math.round(o.y),back=o.dir===2
 const dir=o.dir===-1?-1:1,coat=o.color||'#1584bb',hair=o.hair||'#27213d'
 const skin=o.id==='uncle'?'#f4bc87':'#ffd099',girl=['k','analyst','rain','lan','landlord'].includes(o.id),dark='#221930'
 p.save();p.translate(x,y)
 p.fillStyle='#45253955';p.beginPath();p.ellipse(0,-3,25,7,0,0,Math.PI*2);p.fill()
 p.scale(dir*3,3)
 function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
 for(let i of [-1,1]){
  const k=(i>0?1:-5)+(walk&&Math.abs(o.dir)===1?step*i*.7:0),offset=step*i
  rect(k,-9,5,8-Math.max(0,offset),dark);rect(k+1,-7,3,Math.max(2,5-Math.max(0,offset)),'#404265')
  rect(k+(offset>0?1:0),-3-Math.max(offset,0),5,3,dark)
  rect(k+1+(offset>0?1:0),-2-Math.max(offset,0),4,1,'#f2dac0')
 }
 p.translate(0,Math.abs(step)>1?-1:Math.sin(t*.003+(o.i||0))>.8&&!reduce.matches?-1:0)
 rect(-6,-15,12,9,dark);rect(-5,-15,10,7,coat)
 rect(-5,-9,10,1,'#17123e55')
 rect(-5,-12,1,3,'#ffffff35');rect(4,-13,1,5,'#17123e44')
 rect(-2,-14,4,5,'#ead5b2')
 for(let i of [-1,1]){
  const k=i>0?5:-8,bob=step*i
  rect(k,-13+bob/3,4,6,dark);rect(k+1,-12+bob/3,2,3,coat)
  rect(k+1,-9+bob/3,2,2,skin)
 }
 if(girl&&o.id!=='lan'){rect(-8,-21,16,10,dark);rect(-7,-20,14,9,hair)}
 rect(-7,-26,14,2,dark);rect(-9,-24,18,10,dark)
 rect(-8,-15,16,2,dark);rect(-5,-14,10,2,dark)
 rect(-6,-25,12,2,hair);rect(-8,-23,16,8,hair);rect(-6,-24,6,1,'#ffffff42')
 if(!back){
  const look=o.dir===1?1:0
  rect(-6,-20,13,6,skin);rect(-4,-14,9,1,skin);rect(-5,-21,9,1,skin)
  rect(-7,-21,4,2,hair);rect(5,-21,2,2,hair)
  rect(-8,-21,1,4,hair);rect(7,-21,1,4,hair)
  rect(-5,-22,4,2,hair);rect(1,-22,3,2,hair)
  rect(-6,-17,1,3,'#df895a');rect(-5,-14,2,1,'#df895a')
  rect(-6,-20,2,1,'#f3ac70');rect(-4,-16,2,1,'#ed9b73')
  rect(-7,-25,3,2,hair);rect(-4,-26,6,2,hair);rect(-5,-27,5,1,dark)
  rect(-6,-24,3,1,'#ffffff45');rect(-4,-25,2,1,'#ffffff55')
  rect(-4,-21,1,2,hair);rect(4,-22,2,1,hair)
  if(o.id==='uncle'||o.id==='wang'){
   rect(-6+look,-19,12,3,dark);rect(-5+look,-18,3,1,'#8889b6');rect(2+look,-18,3,1,'#8889b6')
  }else for(let side of [-1,1])rect(look+side*3,-18,1,2,dark)
  rect(-1,-15,3,1,'#a44942')
  if(o.id==='wang'){
   stamp(p,'wang',-9,-27,1)
   rect(-4,-10,3,1,'#435884');rect(0,-10,1,2,'#ef5a46')
  }
  if(o.id==='uncle'){
   rect(-3,-16,7,1,'#f9edd5');rect(-3,-14,7,2,'#fff5df');rect(-2,-12,5,1,hair)
   rect(-9,-24,18,2,dark);rect(-6,-27,12,3,'#49394d');rect(-6,-25,12,1,'#c09c6e')
   rect(-5,-12,5,1,'#ffce41')
   rect(-9,-23,17,1,'#6a4639');rect(-9,-24,18,1,'#332338')
   rect(-8,-21,2,4,'#efe2d4');rect(7,-20,1,3,'#efe2d4')
   rect(-5+look,-18,2,1,'#b3cbda');rect(2+look,-18,2,1,'#b3cbda')
   rect(0,-17,1,2,'#fcc286');rect(-4,-15,2,2,'#f6f0de')
   rect(2,-15,2,2,'#f6f0de');rect(-2,-12,4,1,'#fff7de')
   rect(-1,-11,3,2,'#a13525');rect(-3,-12,7,1,'#b93627')
   rect(7,-10,1,9,'#6d331e');rect(6,-10,3,1,'#ffda50')
  }
  if(o.id==='zhou')stamp(p,'helmet',-9,-29,1.3)
  if(o.id==='lan'){
   rect(-9,-26,18,4,'#f4f2d1');rect(-6,-28,13,3,'#ffeec4')
   rect(-9,-23,18,1,'#e89d56');rect(-6,-25,4,1,'#fff')
   rect(-4,-11,8,4,'#ffeecc');rect(-2,-10,4,2,'#d9a25a')
  }else if(o.id==='rain'){
   rect(-7,-22,2,9,hair);rect(5,-21,2,8,hair)
   rect(-8,-24,3,3,'#ff717f');rect(-6,-24,2,2,'#ffd576')
   rect(-4,-11,8,4,dark);rect(-3,-12,3,1,'#eee6d4')
   rect(-1,-11,3,3,'#a5d5e8');rect(0,-10,1,1,'#533c60')
  }else if(o.id==='landlord'){
   rect(2,-29,5,5,hair);rect(1,-26,7,1,'#d8bb89')
   rect(-6,-19,5,2,dark);rect(1,-19,5,2,dark);rect(-1,-19,2,1,dark)
   rect(-5,-19,2,1,'#f5ca95');rect(2,-19,2,1,'#f5ca95')
  }else if(girl){rect(-7,-23,1,9,hair);rect(-4,-21,7,1,hair);rect(-2,-20,3,1,hair);rect(-6,-11,12,3,'#9252bf');rect(-6,-8,12,1,'#5d346b');rect(-7,-25,3,4,'#ff8dae');rect(-8,-24,5,2,'#ffedd9');rect(4,-16,2,1,'#ff9c7a')}
  if(o.id==='mom'){
   rect(-6,-21,2,5,hair);rect(-5,-21,4,1,hair);rect(2,-21,3,2,hair)
   rect(-8,-22,1,4,'#cfb9ba');rect(6,-23,1,4,'#cfb9ba')
   rect(-4,-15,2,1,'#ef9376');rect(3,-15,2,1,'#ef9376')
   rect(-5,-12,10,2,'#efb07a');rect(1,-11,2,4,'#fcd296')
  }
  if(o.id==='chen'){
   rect(-4,-11,8,4,'#f9e1c0');rect(-1,-11,2,4,'#bc394c')
   rect(-7,-20,14,3,'#201930');rect(-5,-19,3,1,'#6a87a2');rect(2,-19,3,1,'#6a87a2')
  }
  if(o.id==='lin'){rect(-9,-20,2,5,'#82e7ff');rect(7,-20,2,5,'#82e7ff')}
 }
 p.restore()
}
function nameplate(o,t,tracked){
 const p=ctx,hero=o===local(),name=hero?'阿强':o.name,tag=tracked===o.id
 const color=hero?'#92e6ff':tag?'#ffdf4c':'#fff8df'
 // Keep the player's label off the face of someone standing just behind.
 const crowded=hero&&district().people.some(n=>Math.abs(n.x-o.x)<56&&n.y<o.y&&o.y-n.y<131)
 const y=crowded?o.y+23*actorScale(o):o.y-(hero?112:99)*actorScale(o)
 p.save();p.translate(Math.round(o.x),Math.round(y))
 p.scale(Math.max(.88,1/view.z),Math.max(.88,1/view.z))
 p.font='16px pixel,sans-serif';p.textAlign='center'
 const w=Math.ceil(p.measureText(name).width/2)+8
 p.fillStyle='#10142deb';p.fillRect(-w,-13,2*w,23)
 p.fillStyle=color;p.fillText(name,0,4)
 if(o.id==='wang'){
  p.fillStyle='#10142deb';p.fillRect(-w-22,-13,23,23)
  stamp(p,'cup',-w-20,-11,1.25)
 }
 if(tag||o===hoverTarget){
  p.translate(0,-32+(reduce.matches?0:Math.round(Math.sin(t/250)*3)))
  p.fillStyle='#271934';p.fillRect(-11,-11,22,25);p.fillRect(-4,14,8,4)
  p.fillStyle='#ffdc5c';p.fillRect(-9,-9,18,21);p.fillRect(-2,12,4,3)
  p.fillStyle='#4e2845';p.font='bold 17px monospace';p.fillText(tag?'!':'?',0,8)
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
 if(zone===0)exchangeBoard(p,t)
}
function exchangeBoard(p,t){
 const index=quote(0),q=quote()
 const classic=eraId(date())<2
 if(classic){
  p.fillStyle='#937765';p.fillRect(605,105,230,87)
  p.fillStyle='#64514a';p.fillRect(608,108,224,81)
 }
 p.fillStyle=classic?'#201c18':'#151221';p.fillRect(611,110,218,76)
 p.font='17px pixel,sans-serif'
 ;[[index,'上证指数'],[q,stocks[s.stock].name]].forEach(([item,label],i)=>{
   p.fillStyle=item.change>=0?'#ff626c':'#6ae8a3'
   p.fillText(label+'  '+item.price.toFixed(2)+'  '+(item.open?signed(item.change)+'%':marketClosed()?'休市':'停牌'),621,130+i*24,199)
 })
 p.fillStyle='#ffe7a9';p.fillText(dateStr(date())+('   '+phase()),621,178)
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
  streetScene(p,zoneId(),reduce.matches?0:t)
  const a=local(),goal=mission()[2]
  if(route.length){
   const [x,y]=route.at(-1)
   p.strokeStyle='#fff59f';p.lineWidth=3;p.setLineDash([6,5]);p.beginPath();p.moveTo(a.x,a.y)
   for(const [rx,ry] of route)p.lineTo(rx,ry)
   p.stroke();p.setLineDash([]);p.beginPath();p.ellipse(x,y,12,6,0,0,Math.PI*2);p.stroke()
  }
  for(const o of walkDoors(district())){
   const active=o.id===goal||hoverTarget===o
   const x=o.x,y=o.y-14+Math.round(reduce.matches?0:Math.sin(t/380)*3)
   p.fillStyle=active?'#ffcd37':'#fffae0'
   p.strokeStyle='#372039';p.lineWidth=3;p.beginPath();p.moveTo(x-12,y-19);p.lineTo(x+12,y-19);p.lineTo(x,y-5);p.closePath();p.fill();p.stroke()
  }
  const group=[...district().people,a,vehicleStop].sort((x,y)=>x.y-y.y)
  const tick=reduce.matches?0:t
  group.forEach(o=>o===vehicleStop?parkedCar(p,tick):streetActor(p,o,tick))
  lens(p,tick)
  if(s.life){streetMood(p,a,tick);foregroundWeather(p,tick)}
  parkingLabel(p)
  group.forEach(o=>{if(o!==vehicleStop)nameplate(o,tick,goal)})
  drawStick(p)
  drawRadar(t)
 }
 requestAnimationFrame(townLoop)
}

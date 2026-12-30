'use strict'
// Pixel silhouettes use the same wheel contact line in the street, showroom and album.
// Paint ramps run from the deepest sill shadow to the sky reflected on the roof.
const coachwork={
 1:{paint:['#691c38','#ad2b45','#e44146','#ff765a','#ffd094'],rear:14,front:60,roof:[20,42],glass:[11,55],belt:11},
 2:{paint:['#16405a','#196f80','#28b6ab','#77ead2','#dcffde'],rear:14,front:60,roof:[13,40],glass:[6,57],belt:13},
 3:{paint:['#242451','#334987','#477aca','#7dbbff','#defbff'],rear:15,front:64,roof:[23,45],glass:[10,59],belt:12},
 5:{paint:['#7e2536','#c33a28','#f66532','#ffa546','#fff0a5'],rear:13,front:58,roof:[26,39],glass:[7,54],belt:10},
 6:{paint:['#161326','#26233d','#3a3851','#64667f','#ffe2aa'],rear:16,front:72,roof:[22,53],glass:[14,64],belt:12}
}
const motorTiles=new Map()
function motorTile(id,driver=false,turn=0,footDown=false){
 const key=[id,driver,turn,footDown].join('-')
 if(motorTiles.has(key))return motorTiles.get(key)
 const [w,base,,rider=base]=vehicleSizes[id],h=driver?rider:base,tile=surface(w,h),p=tile.getContext('2d')
 const [b]=brushes(p),ink='#171327',steel='#998ba2',chrome='#fff1cf'
 if(!coachwork[id])twoWheels(p,id,driver,turn,footDown)
 else{
  const {paint:[deep,dark,metal,shine,rim],rear,front,roof,glass,belt}=coachwork[id]
  const wagon=id===2,sport=id===5,limo=id===6,trim=limo?'#efd49a':chrome
  // Sloping pillars, a visible front windscreen and two layers of sunset on the glass.
  const pillar=Math.round((roof[0]+roof[1])*.5)+(sport?-4:0)
  for(let y=0;y<belt;y++){
   const f=y/belt
   const left=Math.round(roof[0]+(glass[0]-roof[0])*f)
   const right=Math.round(roof[1]+(glass[1]-roof[1])*f)
   b(left,y,right-left+1,1,ink)
   if(!y)continue
   b(left+1,y,right-left-1,1,y===1?rim:shine)
   if(y<3)continue
   const a=left+(wagon?2:sport?5:limo?5:3),e=right-3
   const sky=y===3||y===belt-1?ink:f<.48?'#3a456b':f<.78?'#6475a1':'#8aa7bc'
   b(a-1,y,e-a+2,1,ink)
   b(a,y,e-a,1,sky)
   if(y>3&&y<belt-1){
    b(right-2,y,2,1,'#95d9ee')
    for(const base of [roof[0]+1,roof[1]-6]){
     const x=base+y-4
     if(x>=a&&x+3<e)b(x,y,2,1,'#bbe5ff83')
    }
    if(y>=belt-4){
     b(pillar-7,y,4,1,'#2c2b46')
     b(pillar+3,y,4,1,'#2c2b46')
    }
   }
   if(!sport)b(pillar,y,2,1,ink)
   if(limo)b(pillar-2,y,1,1,trim)
  }
  if(driver){
   // A seated profile at window scale, with the driver's square spectacles.
   const x=pillar+5,y=belt-7
   b(x+1,y,6,1,ink);b(x,y+1,8,5,ink);b(x+1,y+1,3,1,'#534765')
   b(x+3,y+2,5,5,'#ffb467');b(x+2,y+3,7,3,ink)
   b(x+3,y+4,2,1,chrome);b(x+7,y+4,1,1,chrome);b(x+6,y+6,2,1,ink)
  }
  const floor=h-4,axle=h-6
  // The sport coupe has a low curved nose. The saloons have a distinct boot and bonnet.
  for(let y=belt-1;y<=floor;y++){
   const d=y-belt,back=d<0?(wagon?5:3):d<2?1:y===floor?3:0
   const inset=d<0?(sport?18:5):d===0?(sport?10:2):d<3?(sport?6-d*2:1):y===floor?3:0
   b(back,y,w-back-inset,1,ink)
   if(d<0||y===floor)continue
   b(back+1,y,w-back-inset-2,1,!d?shine:d===1?rim:y>=floor-2?deep:y>=floor-5?dark:metal)
  }
  b(2,belt+3,w-6,1,'#ffffff30')
  b(2,floor-3,w-4,1,id===1||limo?ink:deep)
  b(3,floor-2,w-6,1,limo?trim:id===1?'#9b95a1':shine)
  b(front-5,belt-1,4,2,metal);b(front-5,belt-1,4,1,rim)
  const door=sport?23:pillar+1
  for(const x of [door,front-9]){
   b(x,belt+2,1,floor-belt-4,deep+'ac')
   b(x+1,belt+3,1,floor-belt-6,'#fff5c529')
  }
  for(const x of sport?[door+3]:[rear+6,door+3]){
   b(x,belt+4,5,1,deep);b(x,belt+3,4,1,trim)
  }
  if(sport){
   b(1,belt-4,10,2,ink);b(3,belt-4,8,1,shine);b(5,belt-2,2,2,ink)
   b(21,floor-5,5,2,deep);b(24,floor-4,4,2,deep)
  }
  if(wagon){b(14,0,21,1,steel);b(3,belt-4,5,1,ink);b(3,belt-3,3,3,deep)}
  if(limo){b(w-4,belt-4,1,4,trim);b(w-5,belt-4,3,1,trim);b(w-3,belt+1,2,7,trim)}
  // Mirrors, light clusters, bumpers and chrome caps.
  const mirror=glass[1]-6
  b(mirror,belt-3,5,3,ink);b(mirror+1,belt-3,3,2,metal);b(mirror+1,belt-3,3,1,rim)
  b(1,belt+2,5,3,'#93233d');b(1,belt+2,4,1,'#ffb446');b(1,belt+3,5,1,'#ff3852')
  b(w-7,belt+2,6,3,deep);b(w-6,belt+2,5,2,id===2?'#acffff':'#fff5a4');b(w-5,belt+2,4,1,'#ffffff')
  for(const x of [0,w-7]){
   b(x,floor-3,7,3,ink);b(x+1,floor-3,5,1,steel)
   b(x+1,floor-3,2,1,trim)
  }
  for(const x of [rear,front]){
   // Stepped wheel wells, tyres and inset rims. Only the hubs animate in motion.
   for(let j=-6;j<=1;j++){
    const r=[2,4,5,6,6,6,6,6][j+6]
    b(x-r-1,axle+j,2*r+3,1,j<0?shine:deep)
    b(x-r,axle+j,2*r+1,1,ink)
   }
   for(let j=-5;j<=5;j++){
    const tyre=[2,3,4,5,5,5,5,5,4,3,2][j+5]
    b(x-tyre,axle+j,2*tyre+1,1,ink)
    if(Math.abs(j)<=3){
     const hub=Math.abs(j)===3?1:Math.abs(j)===2?2:3
     b(x-hub,axle+j,2*hub+1,1,j<0?trim:steel)
    }
   }
   b(x-2,axle-2,5,5,sport?'#423149':'#505370')
   for(const [dx,dy] of turn?[[1,1],[-1,1],[1,-1],[-1,-1]]:[[2,0],[-2,0],[0,2],[0,-2]])b(x+dx,axle+dy,1,1,trim)
   b(x,axle,1,1,limo?trim:'#ffe3af')
  }
 }
 motorTiles.set(key,tile)
 return tile
}
function drawMotor(p,id,x,y,z=1,dir=1,t=0,driver=false,rolling=false,braking=false){
 const model=coachwork[id],tile=motorTile(id,driver,rolling?Math.floor(t/95)%2:0,!model&&driver&&braking&&!rolling)
 const half=Math.round(tile.width*z/2),h=Math.round(tile.height*z)
 p.save();p.translate(Math.round(x),Math.round(y));p.scale(dir,1)
 p.imageSmoothingEnabled=false
 halo(p,0,-1,half*1.12,'#0b0927ab',.16)
 p.fillStyle='#160e2659'
 p.beginPath();p.ellipse(-z,0,half*.94,Math.max(2,h*.075),0,0,2*Math.PI);p.fill()
 if(model){
  const lampY=Math.round(-h+(model.belt+3)*z)
  for(const wheel of [model.rear,model.front]){
   const cx=wheel*z-half
   p.fillStyle='#110a2288';p.fillRect(Math.round(cx-5*z),-z,10*z,1.5*z)
  }
  halo(p,half+z*4,0,z*13,'#ffe49c4f',.16)
  p.drawImage(tile,-half,-h,2*half,h)
  p.globalCompositeOperation='screen'
  halo(p,half-2*z,lampY,z*8,id===2?'#95fcff99':'#ffcf6dad')
  halo(p,-half+z,lampY,z*5,'#ff24395e')
  if(braking){
   halo(p,-half+3*z,lampY,z*13,'#ff1438ee')
   p.fillStyle='#ffb695';p.fillRect(-half+z,lampY-z,z*4,2*z)
   p.fillStyle='#ff3957';p.fillRect(-half+(model.glass[0]+1)*z,lampY-z*6,z*4,z)
  }
 }else{
  // The same axle centres as twoWheels. Put a small contact patch under each tyre.
  for(const u of id===0?[9,38]:[10,41]){
   const cx=Math.round((u+.5)*2*half/tile.width-half)
   p.fillStyle='#120e25a6';p.fillRect(cx-4*z,-z,8*z,1.5*z)
  }
  p.drawImage(tile,-half,-h,2*half,h)
  if(braking&&id===4){
   p.globalCompositeOperation='screen'
   halo(p,-half+4*z,-13*z,10*z,'#ff2133f0')
  }
 }
 p.restore()
}

// Use the owned vehicle's full silhouette, not the generic menu glyph.
const rideEmblem='<canvas class="rideEmblem" width="132" height="72" aria-hidden="true"></canvas>'
function syncRideBadge(c=$('rideBadge')){
 if(c.dataset.car===String(s.car))return
 const p=c.getContext('2d'),[w,h]=vehicleSizes[s.car]
 const z=Math.min(116/w,60/h),y=Math.round(35+h*z/2)
 p.clearRect(0,0,c.width,c.height)
 halo(p,66,43,64,'#8ad4ff57',.55)
 p.fillStyle='#ffedb380';p.fillRect(15,y,102,2)
 drawMotor(p,s.car,66,y,z)
 if(c.id==='rideBadge'){
  const key=$('rideKey')
  key.title='前往座驾 · '+cars[s.car][0]
  key.setAttribute('aria-label',key.title)
 }
 c.dataset.car=s.car
}
function parkingTag(box){
 const {x,y,half,top}=box,people=[local(),...district().people]
 const shift=Math.max(0,half-58)
 const positions=[[x,top-32],[x+shift,top-32],[x-shift,top-32],[x,y+12]]
 const clear=([cx,cy])=>cy+22<worldHeight&&
  !people.some(o=>Math.abs(cx-o.x)<94&&cy<o.y+6&&cy+22>o.y-120*actorScale(o))&&
  !district().places.some(o=>Math.abs(o.x-cx)<68&&o.y-40<cy+22&&o.y>cy)
 const [cx,cy]=positions.find(clear)||positions[0]
 return {x:cx-56,y:cy,w:112,h:22}
}
function hitParkedCar(x,y){
 const box=vehicleBounds(vehicleStop),tag=parkingTag(box)
 if(x>=tag.x&&x<=tag.x+tag.w&&y>=tag.y&&y<=tag.y+tag.h)return true
 if(x<box.left-3||x>box.right+3||y<box.top-3||y>box.y+8)return false
 const model=coachwork[s.car]
 if(!model||y>=box.top+(model.belt-1)*box.z)return true
 // Leave the empty space over the bonnet and boot free for street navigation.
 const u=(y-box.top)/(model.belt*box.z),column=(x-box.left)/box.z
 return column>=model.roof[0]*(1-u)+model.glass[0]*u-2&&column<=model.roof[1]*(1-u)+model.glass[1]*u+2
}
function parkedCar(p,t){
 const box=vehicleBounds(vehicleStop),{x,y,half,height,z}=box,a=local()
 const behind=a.y<y&&Math.abs(a.x-x)<half+20&&a.y>box.top-4
 const car=coachwork[s.car]
 p.save()
 if(behind)p.globalAlpha=.48
 if(car){
  // The contact shadow stays under the wheels. The longer shadow follows the street lighting.
  p.save();p.translate(x,y);p.transform(1,0,(x-worldWidth/2)*-.00025,-.26,0,0)
  p.globalAlpha*=.28;p.filter='brightness(.18)';p.drawImage(motorTile(s.car),-half,-height,half*2,height);p.restore()
  if(raining()||zoneId()===2){
   p.save();p.translate(x,y);p.scale(1,-.36);p.globalAlpha*=.18
   p.drawImage(motorTile(s.car),-half,-height,half*2,height);p.restore()
   for(const sign of [-1,1])halo(p,x+sign*(half-8),y+9,27,sign>0?'#ffce8180':'#ff4a5070',.27)
  }
 }
 drawMotor(p,s.car,x,y,z,1,t)
 p.restore()
}
function parkingLabel(p){
 const {x,y,w,h}=parkingTag(vehicleBounds(vehicleStop))
 p.save();p.translate(Math.round(x),Math.round(y))
 const active=hoverTarget===vehicleStop||nearest===vehicleStop
 const tint=active?'#ffe390':'#97d5ef'
 p.beginPath();p.roundRect(0,0,w,h,7)
 p.fillStyle='#13263ce8';p.fill();p.strokeStyle=active?tint:'#b8cbd6a8';p.lineWidth=1.25;p.stroke()
 p.beginPath();p.arc(12,11,8,0,Math.PI*2);p.fillStyle=tint;p.fill()
 p.font='bold 13px monospace';p.textAlign='center'
 p.fillStyle='#192139';p.fillText('P',12,16)
 p.fillStyle=active?'#ffe2a3':'#f6f5dd';p.font='15px pixel,sans-serif';p.fillText(cars[s.car][0],65,16,w-26)
 p.restore()
}

// The atlas is seen from above the street. A north/south turn shows the car's
// rear or grille, keeping the tyres on the road rather than rotating the doors.
function drawCarEnd(p,id,front){
 const [deep,dark,metal,shine,rim]=coachwork[id].paint
 const [b,edge]=brushes(p),ink='#161529'
 const roof=id===5?-9:id===2||id===6?-14:-12
 p.save();p.scale(2.65,2.65)
 halo(p,0,12,23,'#0d1027bd',.19)
 for(const x of [-15,10])edge(x,5,5,8,'#27243e')
 for(let y=roof;y<0;y++){
  const r=10+Math.floor(4*(y-roof)/-roof)
  b(-r,y,2*r,1,ink)
  b(1-r,y,2*r-2,1,y===roof?ink:y<=roof+2?shine:'#495979')
  if(y>=roof+3)b(2-r,y,3,1,'#94c3d0')
 }
 for(const x of [-18,13])edge(x,-3,5,3,metal)
 edge(-16,-1,32,12,metal);b(-14,0,28,1,rim);b(-15,7,30,3,dark)
 b(-14,9,28,1,deep)
 if(front){
  edge(-7,3,14,4,deep)
  b(-5,4,10,1,rim);b(-1,3,2,3,ink)
 }
 for(const x of [-14,8]){
  b(x,3,6,4,deep);b(x,3,6,2,front?'#fffbc5':'#ff4242')
  halo(p,x+3,4,8,front?'#fff4a8a9':'#ff305399')
 }
 b(-4,7,8,2,id===2?'#79d7a2':'#7193db')
 p.restore()
}

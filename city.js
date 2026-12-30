'use strict'
// World coordinates at 1536 × 1024. Each door owns its hit box and its parking bay.
// First six slots keep the order used by older saves.
const districts=[
 {
  name:'石库门',art:'street',icon:'house',intro:'营业部 · 驿站 · 老街食肆',gate:590,
  streets:[[105,392,1430,430],[105,430,382,572],[1168,430,1430,572],[105,572,1430,608],
   [482,608,521,920],[967,608,1008,920],[105,920,1430,988]],
  places:[
   ['home','石库门',260,414,76,50,470,380,212,509,'house'],
   ['hall','证券营业部',780,406,565,5,1005,380,731,596,'bars'],
   ['noodle','上海面馆',1260,410,1110,48,1460,378,1350,478,'ramen'],
   ['station','快递驿站',300,930,43,630,463,892,214,962,'case'],
   ['store','便利店',760,924,545,625,948,893,716,960,'store'],
   ['cafe','紫藤咖啡馆',1280,940,1040,636,1480,910,1350,967,'smile']
  ],
  people:[
   ['uncle','爷叔','民间股评人',586,417,'#995344','#f3dbc3'],
   ['k','K姐','复盘博主',1255,525,'#9147a2','#64386f'],
   ['wang','老王','K 线擂主',893,593,'#a04b39','#392f46'],
   ['zhou','小周','快递站长',380,939,'#e98b28','#483049'],
   ['lin','小林','独立程序员',1110,967,'#2c8179','#345069'],
   ['rain','小雨','银行职员',960,946,'#e88b6f','#533348'],
   ['lan','阿岚','面馆主厨',1210,411,'#369888','#49313e'],
   ['landlord','徐阿姨','房东',166,407,'#a9536a','#685362']
  ]
 },
 {
  name:'滨江路',art:'river',icon:'smile',intro:'坐轮渡 · 吃江鲜 · 拍张纪念照',gate:560,
  streets:[[60,440,1470,740],[250,740,1260,750]],road:[530,620],
  places:[
   ['ferry','轮渡码头',270,460,56,94,478,432,270,540,'pin'],
   ['diner','江畔小馆',770,460,570,65,970,432,770,540,'bento'],
   ['photoShop','照相馆',1280,460,1090,63,1467,432,1280,540,'face'],
   ['fishing','亲水平台',750,740,550,756,1020,971,650,610,'smile']
  ],
  people:[['captain','顾船长','轮渡船长',480,700,'#2a6da0','#ddd9d5']]
 },
 {
  name:'金融城',art:'finance',icon:'tower',intro:'查战绩 · 看路演 · 接跨区专车',gate:580,
  streets:[[60,450,1470,680],[60,680,630,710],[925,680,1470,710],
    [395,710,420,960],[1110,710,1130,960],[60,950,1470,990]],
  road:[540,630],
  places:[
   ['club','股友会馆',260,470,25,20,504,435,260,550,'cup'],
   ['conference','路演中心',770,470,520,0,1020,435,770,550,'bars'],
   ['hotel','云顶酒店',1310,470,1060,0,1515,435,1310,550,'taxi'],
   ['kiosk','街角咖啡',220,700,72,720,386,933,155,620,'store'],
   ['bull','金牛广场',770,960,515,688,1030,939,640,620,'ingot'],
   ['metro','地铁站',1300,950,1140,720,1480,935,1180,620,'house']
  ],
  people:[['analyst','许经理','路演主持人',1010,485,'#5f58a1','#55303e'],['chen','陈总','基金经理',435,492,'#3c617f','#35344a']]
 }
]
// Door and parking coordinates share the same two pavements.
districts.push({
 name:'不夜城',icon:'duo',intro:'唱歌 · 泡汤 · 极速网吧',gate:580,
 streets:[[40,438,1496,716]],road:[534,628],
 people:[
  ['suwan','苏绾','昆曲演员',0,0,'#348c87','#302443',26,'karaoke'],
  ['yening','叶宁','时装设计师',0,0,'#6d60a2','#3c2447',30,'boutique'],
  ['liman','黎曼','爵士歌手',0,0,'#ac2949','#822e45',28,'lounge'],
  ['shenzhi','沈栀','花艺师',0,0,'#4285b7','#714735',23,'suite'],
  ['tangyan','唐焰','机车技师',1140,460,'#b24c31','#c95231',27],
  ['mengqiu','孟秋','插画师',1270,690,'#aa7442','#603441',25],
  ['qinshu','秦舒','理疗师',0,0,'#337e8b','#473452',32,'spa'],
  ['luyao','陆遥','网管',0,0,'#504b91','#48366a',24,'net'],
  ['fangyuan','方圆','围棋教练',0,0,'#397467','#2e2b39',29,'chess'],
  ['atan','阿炭','烧烤师傅',0,0,'#a64036','#53303a',36,'grill'],
  ['bailu','白露','茶艺师',0,0,'#765086','#432943',31,'salon']
 ],
 places:[
  ['karaoke','皇朝KTV','sound'],['spa','金海岸洗浴','heart'],['lounge','星河酒吧','cup'],
  ['net','极速网吧','duo'],['chess','富贵棋牌室','handheld'],
  ['grill','深夜烧烤','bento'],['boutique','名品中心','shirt'],['suite','万豪酒店','bed'],['salon','私人会所','ingot']
 ].map(([id,name,icon],i)=>{
  const top=i<5,w=top?300:375,x=18+w*((top?i:i-5)+.5)
  return [id,name,x,top?463:694,x-w/2+6,top?65:730,x+w/2-6,top?425:1018,x,top?540:622,icon]
 })
})
districts.forEach((d,zone)=>{
 d.places=d.places.map(([id,name,x,y,x1,y1,x2,y2,px,py,icon])=>({id,name,x,y,x1,y1,x2,y2,px,py,icon,zone}))
 // Indoor residents route to the entrance but never join street collision or walking.
 d.residents=d.people.map(([id,name,role,x,y,color,hair,startAge,venue],i)=>{
  if(venue){
   const door=d.places.find(o=>o.id===venue)
   door.host=id
   x=door.x;y=door.y
  }
  return {id,name,role,x,y,base:x,color,hair,startAge,i,zone,venue}
 })
 d.people=d.residents.filter(o=>!o.venue)
 d.stops=[...d.people,...d.places]
})
const tailorDoor={id:'tailor',name:'梧桐裁缝铺',icon:'shirt',zone:0,x:476,y:405,x1:408,y1:224,x2:544,y2:391}
districts[0].stops.push(tailorDoor)
const walkDoors=d=>d===districts[0]?[...d.places,tailorDoor]:d.places
const stops=districts.flatMap(d=>[...d.stops,...d.residents.filter(o=>o.venue)])
const people=districts.flatMap(d=>d.residents)
const here=id=>id==='vehicle'?vehicleStop:stops.find(n=>n.id===id)
const zoneOpen=z=>z===3||z===0||z===1&&!!s.car||z===2&&canRide()
const zoneId=()=>local().zone||0
const district=()=>districts[zoneId()]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const bay=o=>({x:o.px,y:o.py})
const parkedAt=()=>district().places[local().parking]||district().places[0]
const vehicleStop={id:'vehicle',get zone(){return zoneId()},get name(){return cars[s.car][0]},get x(){return parkedAt().px},get y(){return parkedAt().py}}
// One ground plane. The 43 px adult is 86 world units tall without a hat.
// The same focal plane scales shoes and tyres. No per-character zoom.
const figureScale=2,adultHeight=43*figureScale
const streetDepth=y=>1+Math.max(0,Math.min(600,y-390))/5500
// Width, parked height, world scale, optional height including a seated rider.
const vehicleSizes=[
 [48,29,figureScale,49], [74,26,2.95], [74,29,2.95], [78,27,2.95],
 [50,30,figureScale,49], [72,23,2.95], [88,29,2.95]
]
function vehicleBounds({x,y},id=s.car,moving=false){
 const [w,parked,scale,ridden=parked]=vehicleSizes[id],h=moving?ridden:parked,z=scale*streetDepth(y)
 const half=Math.round(w*z/2),height=Math.round(h*z)
 return {x,y,z,half,height,left:x-half,right:x+half,top:y-height}
}
function carDistance(point,stop=vehicleStop){
 const {x,y,half}=vehicleBounds(stop)
 return Math.hypot(Math.max(0,Math.abs(point.x-x)-half),point.y-y)
}
function sidewalkX(person,x,box){
 // Keep pedestrians and their nameplates clear of the parked car.
 if(person.y<box.top-8||person.y>box.y+132)return x
 const side=person.base<box.x?-1:1
 const gap=person.id==='wang'?62:48
 const edge=box.x+side*(box.half+gap)
 const safe=side>0?Math.max(x,edge):Math.min(x,edge)
 if(pass(safe,person.y,person.zone))return safe
 // A long car near a narrow alley may leave less room than a full nameplate.
 for(let offset=1;offset<gap;offset++){
  if(pass(safe-side*offset,person.y,person.zone))return safe-side*offset
 }
 return x
}
function besideVehicle(stop,from){
 const {x,y,half}=vehicleBounds(stop)
 const zone=stop.zone,margin=Math.ceil(35*streetDepth(y))
 // Leave room for the character on either end, including at the edges of town.
 const positions=[1,-1].flatMap(sign=>[0,-38,38].map(dy=>({x:x+sign*(half+margin),y:y+dy,dir:-sign})))
 const score=o=>{
  const gap=Math.min(...districts[zone].people.map(n=>distance(o,n)))
  return Math.max(0,73-gap)*12+Math.abs(o.y-y)*3+(from?distance(from,o):Math.abs(o.x-768))
 }
 return positions.filter(o=>pass(o.x,o.y,zone)).sort((u,v)=>score(u)-score(v))[0]
}
// At a narrow aspect ratio the usual lead room would put a car behind
// the player off-screen. Ease toward a two-subject framing near the doors.
function streetFraming(a,stop,w,h,zoom){
 const floor=Math.max(w/1536,h/1024)
 const normal=Math.max(floor,(zoom?1.44:1)*Math.max(.9,w/1150,Math.min(1.1,h/720)))
 const box=vehicleBounds(stop)
 const near=Math.min(1,Math.max(0,(168-carDistance(a,stop))/100))
 const bias=near*Math.min(1,Math.max(0,(630-w/normal)/180))
 const fit=w/(2*box.half+94*streetDepth(stop.y))
 const z=zoom?normal:normal+(Math.max(floor,Math.min(normal,fit))-normal)*bias
 const width=w/z
 const follow=a.x-width*(w/normal<650?.31:.47)
 const center=(Math.min(box.left-12,a.x-48)+Math.max(box.right+12,a.x+48)-width)/2
 const pair=Math.max(a.x-width+48,Math.min(a.x-48,center))
 return {z,left:follow+(pair-follow)*bias}
}
function pass(x,y,zone=zoneId(),motor=false){
 const d=districts[zone]
 if(motor&&d.road&&(y<d.road[0]||y>d.road[1]))return false
 return d.streets.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
}
function inBuilding(o,x,y){return x>=o.x1&&x<=o.x2&&y>=o.y1&&y<=o.y2}
function nearestBay(o){
 return districts[o.zone].places.reduce((a,b)=>distance(o,bay(a))<=distance(o,bay(b))?a:b)
}
function returnToStreet(town){
 Object.assign(town,{zone:0,parking:0,x:332,y:480,dir:1})
 if(canRide())Object.assign(town,besideVehicle({...bay(districts[0].places[0]),zone:0}))
}
function pathTo(tx,ty,a=local(),zone=zoneId(),motor=false){
 // Eight-way breadth-first search, then compress straight segments.
 const legal=(x,y)=>pass(x,y,zone,motor)
 const W=154,from=Math.round(a.y/10)*W+Math.round(a.x/10)
 const came=new Int32Array(W*103),queue=[from]
 came[from]=-1
 let best=from,dist=Infinity
 for(let i=0;i<queue.length;i++){
  const u=queue[i],x=u%W*10,y=Math.floor(u/W)*10
  const err=(x-tx)**2+(y-ty)**2
  if(err<dist){best=u;dist=err}
  if(err<=25)break
  for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const v=u+dx+dy*W
   if(came[v]||!legal(x+dx*10,y+dy*10))continue
   if(dx&&dy&&(!legal(x+dx*10,y)||!legal(x,y+dy*10)))continue
   came[v]=u;queue.push(v)
  }
 }
 let last=0,out=[]
 while(best!==from){
  const delta=best-came[best]
  if(delta!==last)out.push([best%W*10,Math.floor(best/W)*10])
  last=delta;best=came[best]
 }
 return out.reverse()
}
function planDrive(v,o){
 if(!zoneOpen(o.zone))return
 v.target=o.role||o===tailorDoor?nearestBay(o):o
 const d=districts[v.zone],to=v.target
 v.crossing=to.zone!==v.zone
 const x=to.zone>v.zone?1430:110
 v.path=v.crossing?pathTo(x,d.gate,v,v.zone,true):pathTo(to.px,to.py,v,v.zone,true)
 v.at=-1
}
function moveCar(v,keys,dt){
 if(v.crossing&&!v.path.length){
  // The two street edges are linked. No change to the save until the player parks.
  const z=v.target.zone
  v.x=z>v.zone?110:1430;v.zone=z;v.y=districts[z].gate
  planDrive(v,v.target)
 }
 let [dx,dy]=axes(keys)
 const next=v.path[0]
 if(next){dx=next[0]-v.x;dy=next[1]-v.y}
 const len=Math.hypot(dx,dy),max=[280,428,500,568,364,768,600][s.car]
 v.speed=len?Math.min(max,v.speed+dt*max*3):0
 if(len){
  if(dx)v.dir=dx<0?-1:1
  v.vertical=Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0
  const step=next?Math.min(v.speed*dt,len):v.speed*dt
  const x=v.x+step*dx/len,y=v.y+step*dy/len
  if(pass(x,v.y,v.zone,true))v.x=x
  if(pass(v.x,y,v.zone,true))v.y=y
  if(next&&len<=step+.01){
   ;[v.x,v.y]=v.path.shift()
  }
 }else v.vertical=0
 v.at=(v.path.length||v.crossing)?-1:districts[v.zone].places.findIndex(o=>distance(v,bay(o))<55)
}

// Traffic advances in street time, independent of the camera and the market clock.
// Use the front tyre/bumper, not the vehicle centre, as the stopping reference.
function advanceTraffic(v,person,dt){
 const {half}=vehicleBounds(v,v.motor,true)
 const forward=(person.x-v.x)*v.dir,dy=person.y-v.y
 const inLane=dy>=-48&&dy<=34&&forward>=-half-19
 const gap=inLane?Math.max(0,forward-half-44):Infinity
 const brake=260
 const speedLimit=Math.min(v.cruise,Math.sqrt(2*brake*gap))
 if(gap<.5)v.wait=.38
 else v.wait=Math.max(0,v.wait-dt)
 // Cap each step at the available gap even if somebody steps out at the last instant.
 v.speed=v.wait>0?0:Math.min(speedLimit,v.speed+125*dt)
 const step=Math.min(gap,v.speed*dt)
 v.x+=v.dir*step
 v.travelled+=step
 v.braking=v.wait>0||speedLimit<v.cruise
 if(step===gap)v.speed=0
}

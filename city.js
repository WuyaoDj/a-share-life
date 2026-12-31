'use strict'
const worldWidth=2700,worldHeight=1800
// Keep the original district and parking indices in saves. Streets include public
// squares, whereas roads describe only drivable lanes and parking aprons.
const districts=[
 {
  name:'股友小镇',icon:'house',intro:'平房区 · 石库门与梧桐巷',exits:{"1":[2660,1030]},
  avenue:1030,
  branches:[[[710,1030],[710,550],[320,550]],[[1780,1030],[1780,510],[2160,510]],
   [[1420,1030],[1420,1680]],[[900,1680],[1860,1680]]],
  walks:[[[710,760],[1780,760]],[[1300,1030],[1300,1280],[1420,1280]],[[2350,1030],[2350,1680],[1860,1680]]],
  places:[
   ['home','石库门',340,440,390,310,320,550,0,'house'],
   ['hall','证券营业部',1270,650,560,380,1290,1030,1,'bars'],
   ['noodle','上海面馆',2160,360,400,300,2150,510,2,'ramen'],
   ['station','快递驿站',350,920,370,260,350,1030,3,'case'],
   ['store','便利店',900,1530,400,310,920,1680,4,'store'],
   ['cafe','紫藤咖啡馆',1840,1530,420,320,1860,1680,5,'smile']
  ],
  people:[
   ['uncle','爷叔','民间股评人',1390,650,'#995344','#f3dbc3'],
   ['k','K姐','复盘博主',2520,910,'#9147a2','#64386f'],
   ['wang','老王','K 线擂主',1150,650,'#a04b39','#392f46'],
   ['zhou','小周','快递站长',470,920,'#e98b28','#483049'],
   ['lin','小林','独立程序员',1960,1530,'#2c8179','#345069'],
   ['rain','小雨','银行职员',460,440,'#e88b6f','#533348'],
   ['lan','阿岚','面馆主厨',2280,360,'#369888','#49313e'],
   ['landlord','徐阿姨','房东',220,440,'#a9536a','#685362']
  ]
 },
 {
  name:'滨江路',icon:'smile',intro:'洋楼区 · 江畔花园与码头',exits:{"0":[40,1030],"2":[1050,100],"3":[2660,1030]},
  avenue:1030,
  branches:[[[1370,1030],[1370,1580],[760,1580]],[[1370,1410],[2020,1410]],
   [[2040,1030],[2040,850],[1580,850]]],
  walks:[[[2040,850],[2350,850],[2350,770]],[[2020,1470],[2330,1470]],[[320,1030],[320,1580],[760,1580]]],
  bridge:[[1050,1030],[1050,-50]],
  places:[
   ['ferry','轮渡码头',400,730,350,330,400,1030,0,'pin'],
   ['diner','江畔小馆',760,1500,500,350,760,1580,1,'bento'],
   ['photoShop','照相馆',1700,740,440,340,1580,850,2,'face'],
   ['fishing','亲水平台',2330,1460,410,110,2020,1410,-1,'smile']
  ],
  people:[['captain','顾船长','轮渡船长',540,760,'#2a6da0','#ddd9d5']]
 },
 {
  name:'金融街',icon:'tower',intro:'证券交易所 · 跨江高架与轮渡',exits:{1:[1420,1760]},
  avenue:1100,
  branches:[[[760,1100],[760,1550],[1950,1550],[1950,1100]],[[760,1550],[400,1550]],[[1950,1550],[2320,1550]]],
  walks:[[[760,1340],[1100,1340],[1100,1550]],[[1950,1340],[1610,1340],[1610,1550]],[[400,1100],[400,1230],[760,1230]]],
  bridge:[[1420,1550],[1420,1840]],
  places:[
   ['mall','中央商场',800,940,426,586,800,1100,0,'luxBag'],
   ['conference','证券交易所',1350,940,400,878,1350,1100,2,'bars'],
   ['hotel','云顶公寓',1900,940,426,684,1900,1100,4,'house'],
   ['pier','金融街码头',400,1440,380,160,400,1550,-1,'pin'],
   ['bull','金牛广场',1350,1440,260,170,1220,1550,-1,'ingot'],
   ['club','股民中心',2320,1460,520,250,2320,1550,-1,'cup']
  ],
  people:[['analyst','许经理','路演主持人',1500,940,'#5f58a1','#55303e'],['chen','陈总','基金经理',680,940,'#3c617f','#35344a']]
 },
 {
  name:'不夜城',icon:'duo',intro:'高楼区 · 霓虹大道与夜市',exits:{"1":[40,1030]},
  avenue:1030,
  branches:[[[1340,1030],[1340,540],[1650,540]],[[1970,1030],[1970,1680],[360,1680]],[[1970,1680],[2380,1680]]],
  walks:[[[670,1030],[670,1680]],[[310,770],[670,770],[670,180],[1340,180],[1340,540]]],
  places:[
   ['karaoke','皇朝KTV',310,640,350,570,400,1030,0,'sound'],
   ['spa','金海岸洗浴',990,800,350,530,970,1030,1,'heart'],
   ['lounge','星河酒吧',2300,720,380,630,2370,1030,2,'cup'],
   ['net','极速网吧',1620,360,400,250,1630,540,3,'duo'],
   ['chess','富贵棋牌室',930,1440,390,240,940,1680,4,'handheld'],
   ['grill','深夜烧烤',1790,900,390,240,1760,1030,5,'bento'],
   ['boutique','名品中心',390,1560,390,370,360,1680,6,'shirt'],
   ['suite','万豪酒店',1560,1540,380,350,1560,1680,7,'bed'],
   ['salon','私人会所',2340,1560,350,370,2350,1680,8,'ingot']
  ],
  people:[
  ['suwan','苏绾','昆曲演员',0,0,'#348c87','#302443',26,'karaoke'],
  ['yening','叶宁','时装设计师',0,0,'#6d60a2','#3c2447',30,'boutique'],
  ['liman','黎曼','爵士歌手',0,0,'#ac2949','#822e45',28,'lounge'],
  ['shenzhi','沈栀','花艺师',0,0,'#4285b7','#714735',23,'suite'],
  ['tangyan','唐焰','机车技师',1740,440,'#b24c31','#c95231',27],
  ['mengqiu','孟秋','插画师',510,1550,'#aa7442','#603441',25],
  ['qinshu','秦舒','理疗师',0,0,'#337e8b','#473452',32,'spa'],
  ['luyao','陆遥','网管',0,0,'#504b91','#48366a',24,'net'],
  ['fangyuan','方圆','围棋教练',0,0,'#397467','#2e2b39',29,'chess'],
  ['atan','阿炭','烧烤师傅',0,0,'#a64036','#53303a',36,'grill'],
  ['bailu','白露','茶艺师',0,0,'#765086','#432943',31,'salon']
 ]
 }
]
function lot(zone,[id,name,x,y,w,h,px,py,sprite,icon]){
 return {zone,id,name,x,y,w,h,px,py,sprite,icon,x1:x-w/2,x2:x+w/2,y1:y-h-24,y2:y-24}
}
const tailorDoor=lot(0,['tailor','梧桐裁缝铺',2400,910,380,310,0,0,6,'shirt'])
districts.forEach((d,zone)=>{
 d.places=d.places.map(o=>lot(zone,o))
 d.houses=zone===1?[lot(zone,['villa','',2350,770,360,360,0,0,3])]:[]
 d.doors=zone?d.places:[...d.places,tailorDoor]
 d.roads=[[[0,d.avenue],[worldWidth,d.avenue]],...d.branches]
 d.foot=d.walks.slice()
 for(const o of d.doors){
  const y=o.py||d.avenue
  d.foot.push([[o.x,o.y],[o.x,y]])
 }
 d.ramp=d.bridge
 // Indoor residents route to the entrance but never join street collision or walking.
 d.residents=d.people.map(([id,name,role,x,y,color,hair,startAge,venue],i)=>{
  if(venue){
   const door=d.places.find(o=>o.id===venue)
   door.host=id
   x=door.x;y=door.y
  }
  return {id,name,role,x,y,color,hair,startAge,i,zone,venue}
 })
 d.people=d.residents.filter(o=>!o.venue)
 d.stops=[...d.people,...d.places]
})
districts[0].stops.push(tailorDoor)
const walkDoors=d=>d.doors
const stops=districts.flatMap(d=>[...d.stops,...d.residents.filter(o=>o.venue)])
const people=districts.flatMap(d=>d.residents)
const here=id=>id==='vehicle'?vehicleStop:stops.find(n=>n.id===id)
const driveAccess=z=>z===3||z===0||z===1||z===2&&canRide()
const zoneId=()=>local().zone||0
const district=()=>districts[zoneId()]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const bay=o=>({x:o.px,y:o.py})
const parkedZone=()=>local().parkZone??zoneId()
const carHere=()=>parkedZone()===zoneId()
const parkedAt=()=>districts[parkedZone()].places[local().parking]||districts[parkedZone()].places[0]
const vehicleStop={id:'vehicle',get zone(){return parkedZone()},get name(){return cars[s.car][0]},get x(){return parkedAt().px},get y(){return parkedAt().py}}
// One ground plane. The 43 px adult is 86 world units tall without a hat.
// The same focal plane scales shoes and tyres. No per-character zoom.
const figureScale=2,adultHeight=43*figureScale
const streetDepth=y=>1+Math.max(0,Math.min(600,y*1024/worldHeight-390))/5500
// Width, parked height, world scale, optional height including a seated rider.
const vehicleSizes=[
 [48,29,figureScale,49], [74,26,2.95], [74,29,2.93], [78,27,2.95],
 [50,30,figureScale,49], [72,23,2.95], [88,29,2.93]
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
function besideVehicle(stop,from){
 const {x,y,half}=vehicleBounds(stop)
 const zone=stop.zone,margin=Math.ceil(35*streetDepth(y))
 // Leave room for the character on either end, including at the edges of town.
 const positions=[1,-1].flatMap(sign=>[0,-38,38].map(dy=>({x:x+sign*(half+margin),y:y+dy,dir:-sign})))
 const score=o=>{
  const gap=Math.min(...districts[zone].people.map(n=>distance(o,n)))
  return Math.max(0,73-gap)*12+Math.abs(o.y-y)*3+(from?distance(from,o):Math.abs(o.x-worldWidth/2))
 }
 return positions.filter(o=>pass(o.x,o.y,zone)).sort((u,v)=>score(u)-score(v))[0]
}
// At a narrow aspect ratio the usual lead room would put a car behind
// the player off-screen. Ease toward a two-subject framing near the doors.
function streetFraming(a,stop,w,h,zoom){
 const floor=Math.max(w/worldWidth,h/worldHeight)
 const normal=Math.max(floor,(zoom?1.44:1)*Math.max(.9,w/1460,Math.min(1.1,h/720)))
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
 if(x<30||x>worldWidth-30||y<30||y>worldHeight-30)return false
 return !!roadGrid(zone,motor)[Math.round(y/10)*gridWidth+Math.round(x/10)]
}
function inBuilding(o,x,y){
 // The gangways and boat select the terminal without extending the walkable area.
 const dx=x-o.x
 if(o.id==='ferry'){
  if(Math.abs(dx)<=104&&y>=210&&y<=o.y1)return true
  if(dx>=116&&dx<=313&&y>=196&&y<=303)return true
 }
 if(o.id==='pier'&&Math.abs(dx)<=100&&y>=1610&&y<=1780)return true
 return x>=o.x1&&x<=o.x2&&y>=o.y1&&y<=o.y2
}
function nearestBay(o){
 return districts[o.zone].places.reduce((a,b)=>distance(o,bay(a))<=distance(o,bay(b))?a:b)
}
function landOnFoot(zone,x,y){
 const a=local()
 a.parkZone=parkedZone()
 Object.assign(a,{zone,x,y})
 if(a.parkZone===zone)delete a.parkZone
}
function returnToStreet(town){
 const home=here('home')
 Object.assign(town,{zone:0,parking:0,x:home.x,y:home.y,dir:1})
 delete town.parkZone
}
// The Bund is the junction. Connected pairs have matching departure and arrival points.
function connection(zone,to){
 if(zone===to)return null
 const next=zone===1?to:1
 const a=districts[zone].exits[next],b=districts[next].exits[zone]
 return {next,x:a[0],y:a[1],arrivalX:b[0],arrivalY:b[1],bridge:zone===2||next===2}
}
const walkLink=(from,to)=>from!==to&&from!==2&&to!==2
function migrateStreet(town){
 if(town.layout===6)return
 if(town.layout===5){
  town.layout=6
  if(town.zone!==1)return
  const v=s.life?.duty?.vehicle
  if(v){
   const stop=districts[1].places[v.at]||nearestBay({...v,zone:1})
   Object.assign(v,bay(stop),{path:[],at:districts[1].places.indexOf(stop),crossing:false,bridge:0,speed:0})
   Object.assign(town,bay(stop))
  }else{
   const old=[[800,1490,'ferry'],[380,690,'diner'],[1700,520,'photoShop']]
   const match=old.find(([x,y])=>Math.hypot(town.x-x,town.y-y)<110)
   if(match||!pass(town.x,town.y,1)){
    const {x,y}=match?here(match[2]):nearestBay(town)
    Object.assign(town,{x,y})
   }
  }
  return
 }
 // The two discontinued stops now share the landing. Keep the other parking indices.
 if((town.parkZone??town.zone)===2&&town.parking===5)town.parking=3
 if(town.layout===4&&town.zone!==2){town.layout=5;return migrateStreet(town)}
 const zone=town.zone||0,d=districts[zone],place=town.parkZone==null&&d.places[town.parking]||d.places[0]
 const v=s.life?.duty?.vehicle
 if(v){
  Object.assign(v,bay(place),{zone,path:[],crossing:false,bridge:0,at:d.places.indexOf(place)})
  Object.assign(town,bay(place))
 }else Object.assign(town,{x:place.x,y:place.y})
 town.layout=6
}
const gridWidth=worldWidth/10+1,gridHeight=worldHeight/10+1
function roadGrid(zone,motor){
 const d=districts[zone],key=motor?'carGrid':'footGrid'
 if(d[key])return d[key]
 const mask=new Uint8Array(gridWidth*gridHeight)
 function stroke(points,r){
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i]
   const left=Math.max(3,Math.ceil((Math.min(x,u)-r)/10))
   const right=Math.min(gridWidth-4,Math.floor((Math.max(x,u)+r)/10))
   const top=Math.max(3,Math.ceil((Math.min(y,v)-r)/10))
   const bottom=Math.min(gridHeight-4,Math.floor((Math.max(y,v)+r)/10))
   for(let j=top;j<=bottom;j++)mask.fill(1,j*gridWidth+left,j*gridWidth+right+1)
  }
 }
 d.roads.forEach((line,i)=>stroke(line,motor?i?36:63:i?74:108))
 if(motor&&d.ramp)stroke(d.ramp,55)
 if(!motor)d.foot.forEach(line=>stroke(line,49))
 for(const o of [...d.doors,...d.houses]){
  if(!motor&&o.name)stroke([[o.x-160,o.y+30],[o.x+160,o.y+30]],51)
  if(o.px)stroke([[o.px-145,o.py],[o.px+145,o.py]],motor?25:57)
 }
 for(const o of [...d.doors,...d.houses]){
  const margin=motor?40:0
  for(let j=Math.ceil(o.y1/10);j<=(o.y2+margin)/10;j++){
   mask.fill(0,j*gridWidth+Math.ceil((o.x1-margin)/10),j*gridWidth+Math.floor((o.x2+margin)/10)+1)
  }
 }
 return d[key]=mask
}
function pathTo(tx,ty,a=local(),zone=zoneId(),motor=false){
 // Four-way breadth-first search, then compress straight segments.
 const grid=roadGrid(zone,motor),legal=(x,y)=>grid[y/10*gridWidth+x/10]
 const W=gridWidth,from=Math.round(a.y/10)*W+Math.round(a.x/10)
 const came=new Int32Array(W*gridHeight),queue=[from]
 came[from]=-1
 let best=from,dist=Infinity
 for(let i=0;i<queue.length;i++){
  const u=queue[i],x=u%W*10,y=Math.floor(u/W)*10
  const err=(x-tx)**2+(y-ty)**2
  if(err<dist){best=u;dist=err}
  if(err<=25)break
  for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
   const v=u+dx+dy*W
   if(came[v]||!legal(x+dx*10,y+dy*10))continue
   came[v]=u;queue.push(v)
  }
 }
 let last=0,out=[]
 while(best!==from){
  const delta=best-came[best]
  if(delta!==last)out.push([best%W*10,Math.floor(best/W)*10])
  last=delta;best=came[best]
 }
 // A manual stop may sit between grid lines. Align the first leg too.
 if(out.length){
  const [x,y]=out.at(-1)
  if(x!==a.x&&y!==a.y)out.push(Math.abs(last)===1?[a.x,y]:[x,a.y])
 }
 return out.reverse()
}
function planDrive(v,o){
 if(!driveAccess(o.zone)||v.bridge)return
 v.target=o.role||o===tailorDoor?nearestBay(o):o
 const link=connection(v.zone,v.target.zone)
 v.crossing=!!link
 const {x,y}=link||bay(v.target)
 v.path=pathTo(x,y,v,v.zone,true)
 v.at=-1
}
function manualExit(v,keys){
 const [dx,dy]=axes(keys)
 if(!dx&&!dy)return
 for(const next of Object.keys(districts[v.zone].exits).map(Number)){
  const link=connection(v.zone,next)
  if((link.bridge&&!canRide())||distance(link,v)>65)continue
  const outward=link.bridge?(v.zone===1?-dy:dy):link.x<worldWidth/2?-dx:dx
  if(outward>0){
   v.target={zone:next}
   v.crossing=true
   return
  }
 }
}
function moveCar(v,keys,dt){
 if(v.crossing&&!v.path.length){
  const link=connection(v.zone,v.target.zone)
  if(link.bridge){
   if(!canRide()){v.crossing=false;return}
   v.bridge=(v.bridge||0)+dt
   if(v.bridge<3.2)return
   delete v.bridge
  }
  v.x=link.arrivalX;v.y=link.arrivalY;v.zone=link.next
  if(v.target.id)planDrive(v,here(v.target.id))
  else{v.target=null;v.crossing=false}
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

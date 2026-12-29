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
   ['wang','老王','满仓派大V',893,593,'#a04b39','#392f46'],
   ['zhou','小周','快递站长',380,939,'#e98b28','#483049'],
   ['lin','小林','独立程序员',1110,967,'#2c8179','#345069']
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
  name:'金融城',art:'finance',icon:'tower',intro:'股友擂台 · 看路演 · 接跨区专车',gate:580,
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
  people:[['analyst','许经理','路演主持人',1010,485,'#5f58a1','#55303e']]
 }
]
districts.forEach((d,zone)=>{
 d.places=d.places.map(([id,name,x,y,x1,y1,x2,y2,px,py,icon])=>({id,name,x,y,x1,y1,x2,y2,px,py,icon,zone}))
 d.people=d.people.map(([id,name,role,x,y,color,hair],i)=>({id,name,role,x,y,base:x,color,hair,i,zone}))
 d.stops=[...d.people,...d.places]
})
const stops=districts.flatMap(d=>d.stops)
const people=districts.flatMap(d=>d.people)
const here=id=>id==='vehicle'?vehicleStop:stops.find(n=>n.id===id)
const zoneOpen=z=>z===0||z===1&&!!s.car||z===2&&canRide()
const zoneId=()=>local().zone||0
const district=()=>districts[zoneId()]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const bay=o=>({x:o.px,y:o.py})
const parkedAt=()=>district().places[local().parking]||district().places[0]
const vehicleStop={id:'vehicle',get zone(){return zoneId()},get name(){return cars[s.car][0]},get x(){return parkedAt().px},get y(){return parkedAt().py}}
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
 v.target=o.role?nearestBay(o):o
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

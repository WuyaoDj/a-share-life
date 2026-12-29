'use strict'
sprites.sports=sprites.sedan.replaceAll('r','i')
sprites.limousine=sprites.sedan.replaceAll('r','d').replaceAll('h','b')
const bodyPaint=['#44e0be','#dd4f54','#38dcc6','#6389dd','#ffcb45','#ff5837','#35304c']
const lots=[
 ['home',44,62,212,509],['hall',192,62,731,596],['noodle',340,62,1350,478],
 ['station',44,160,214,962],['store',192,160,716,960],['cafe',340,160,1350,967]
]
const vehicleStop={id:'vehicle',get name(){return cars[s.car][0]},get x(){return lots[local().parking||0][3]},get y(){return lots[local().parking||0][4]}}
function motorSound(id){
 if(!sound||!id||!audioCtx)return
 const ac=audioCtx,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.type='triangle'
 o.frequency.setValueAtTime(id===2?160:58,t)
 o.frequency.exponentialRampToValueAtTime(id===5?235:134,t+.27)
 o.frequency.exponentialRampToValueAtTime(54,t+.73)
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.048,t+.08)
 g.gain.exponentialRampToValueAtTime(.001,t+.78)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.8)
}
function drawMotor(p,id,x,y,z=1,dir=1,t=0){
 p.save();p.translate(Math.round(x),Math.round(y));p.scale(dir*z,z)
 const [b,edge,light,dot]=brushes(p),metal=bodyPaint[id],night=inkHome
 b(-22,-1,44,3,'#281c3866')
 if(!id||id===4){
  stamp(p,id?'bike':'cycle',id?-11:-10,id?-18:-13)
 }else{
  const stretch=id===6?5:0,sport=id===5,top=sport?-15:-19
  for(let i=0;i<8;i++){
   const w=10+stretch+i*.9
   b(-w-2,top+i,Math.ceil(2*w),1,night)
   if(i>0)b(-w,top+i,2*w-3,1,i<3?metal:'#73abda')
   if(i>=3){
    b(-3,top+i,2,1,night)
    b(-9-i*.35,top+i,2,1,'#afedff');b(4-i*.5,top+i,2,1,'#d3f4ff')
    b(Math.floor(w)-5,top+i,2,1,'#356293')
   }
  }
  const r=22+stretch
  edge(-r,-12,r*2,11,metal)
  b(-r+1,-11,r*2-2,1,'#ffffff9e');b(-r+1,-6,r*2-2,4,'#15173664')
  b(-r+2,-5,r*2-4,1,'#ffffff47')
  b(-7,-9,3,1,creamHome);b(11,-13,3,2,night);b(11,-13,2,1,metal)
  if(id===2){b(2,-6,4,1,'#a5fff5');b(4,-7,3,1,'#dafbff')}
  b(-2,-9,1,7,'#22214666');b(0,-8,3,1,creamHome)
  b(-r,-10,3,3,'#ff3451');b(r-4,-10,4,3,'#fffaac')
  b(-r,-4,r*2,2,night)
  if(id===6){b(r-3,-10,2,7,'#ffe5a4');b(r-4,-14,1,3,'#ffe5a4')}
  if(sport){b(-r,-15,9,2,night);b(-r+2,-14,2,3,night)}
  for(const a of [11+stretch,-13-stretch]){
   dot(a,-4,5,night);dot(a,-4,3,'#c1c4db');dot(a,-4,1,night)
   b(a+(t%180<90?1:-1),-6,1,2,'#575476')
  }
  light(r,-9,8,'#fff89f99')
 }
 p.restore()
}
function parkedCar(p,t){
 const {x,y}=vehicleStop
 drawMotor(p,s.car,x,y,s.car===0||s.car===4?4:2.65,1)
 p.save();p.font='15px pixel';p.textAlign='center'
 const w=51
 p.fillStyle='#191e3ad9';p.fillRect(x-w,y-89,w*2,20)
 p.fillStyle='#ffda62';p.fillText('P · '+cars[s.car][0],x,y-74,w*2-6);p.restore()
}
function showroom(p,id,t,k,years=age(),reveal=false){
 const [b,edge,light,dot]=brushes(p)
 b(0,0,384,216,'#17152e')
 skylineView(p,12,9,360,110,4,t)
 for(let x=8;x<384;x+=46){b(x,0,5,122,inkHome);b(x,0,1,121,'#c37a8d')}
 b(0,110,384,8,'#4f4871')
 for(let i=0;i<10;i++)for(let j=0;j<12;j++)b(j*32,118+i*10,31,9,(i+j)%2?'#302d50':'#3c3862')
 for(const x of [54,188,316]){
  edge(x,3,18,11,'#bc8454');b(x+2,11,14,3,creamHome)
  for(let i=0;i<122;i++)b(x-i*.42,14+i,17+i*.84,1,'#fffbb71c')
  light(x+9,15,45,'#ffd57097')
 }
 for(let j=-27;j<28;j++){
  const a=Math.round(146*Math.sqrt(1-(j/28)**2))
  b(192-a,154+j,2*a,1,j>23?'#ffce56':j>18?'#61274f':'#a23650')
 }
 drawMotor(p,id,192,153,id===4||!id?4.7:4.1,1,t)
 if(k<1){
  p.save();p.beginPath();p.rect(48,40,286*(1-k),125);p.clip()
  for(let i=-122;i<122;i++){
   const y=Math.round(65+Math.max(0,Math.abs(i)-54)*.72+Math.sin(i/12)*3)
   b(192+i,y,1,159-y+Math.sin(i/6)*3,['#ab2946','#f85960','#df2347','#bd1a3b'][Math.floor((i+122)/8)%4])
   b(192+i,y,1,2,'#ff8790')
  }
  p.restore()
 }
 if(reveal&&id&&id!==4&&t>=3100)stamp(p,'face',165,84,1.5)
 else if(k>.7&&(!reveal||k<1||!id||id===4))heroAt(p,{x:61,y:162,dir:1},t,years,.87)
 roomCat(p,321,164,t,0)
}
function driveMap(p,v,t){
 const [b,edge,light,dot]=brushes(p)
 b(0,0,384,216,'#38565c')
 for(const y of [62,160]){
  b(0,y-21,384,42,'#b7988b')
  b(0,y-18,384,36,'#34334e')
 }
 for(const x of [44,192,340]){
  b(x-18,0,36,216,'#34334e')
  for(let y=0;y<216;y+=12)if(Math.abs(y-62)>19&&Math.abs(y-160)>19)b(x,y,1,6,'#ebe7ae')
 }
 for(const y of [62,160])for(let x=0;x<384;x+=12)b(x,y,6,1,'#fff7b3')
 for(const x of [44,192,340])for(const y of [62,160]){
  for(let j=-12;j<14;j+=5){b(x-23,y+j,6,2,creamHome);b(x+19,y+j,6,2,creamHome)}
 }
 for(let row=0;row<2;row++){
  for(let col=0;col<3;col++){
   const o=here(lots[row*3+col][0])
   const xx=col===2?239:col===1?177:82,yy=row===0?2:181
   if(block.naturalWidth)p.drawImage(block,o.x1,o.y1,o.x2-o.x1,o.y2-o.y1,xx,yy,62,35)
  }
 }
 for(let i=0;i<6;i++){
  const [id,x,y]=lots[i]
  edge(x-11,y-12,22,24,i===v.goal?'#e1a736':'#2f5570','#ffe5a2')
  p.font='12px pixel,sans-serif';p.fillStyle=creamHome;p.textAlign='center';p.fillText(i===v.goal?'★':'P',x,y+4)
  const label=here(id).name
  const ly=i<3?34:195
  edge(x-31,ly-11,62,15,i===v.goal?'#894525':'#202342')
  p.fillStyle=i===v.goal?'#ffdc67':creamHome;p.fillText(label,x,ly,58)
 }
 // Fountain plaza and a little park separate the two boulevards.
 edge(65,85,106,50,'#53895e','#b6af87')
 b(66,105,104,9,'#d9ad8e');b(114,86,9,48,'#d9ad8e')
 dot(118,109,19,'#af806b');dot(118,108,18,'#f3cf9d');dot(118,108,15,'#33acc5')
 dot(118,107,9,'#9de2e4');dot(118,107,7,'#3374a7')
 for(let i=0;i<7;i++){
  const u=(t/920+i*.37)%1
  b(117+Math.sin(i*9)*11*u,106-15*Math.sin(u*3.14),2,3,'#deffff')
 }
 for(const x of [76,91,145,160,224,306])for(const y of [97,125]){
  dot(x,y,8,'#224749');dot(x,y-2,7,'#4f994c');dot(x-2,y-4,4,'#a5dc61')
 }
 edge(232,86,68,48,'#82618d')
 for(let j=0;j<4;j++)for(let i=0;i<7;i++)b(236+i*9,91+j*10,6,6,['#ffd685','#464572','#64bcb7'][(j+i)%3])
 b(236,86,60,2,'#ffcf8e')
 for(let y=92;y<137;y+=19)for(let x of [3,362])stamp(p,'house',x,y,1)
 const z=s.car===4||!s.car?1:.75
 const tile=v.tile
 const carCtx=tile.getContext('2d')
 carCtx.clearRect(0,0,64,28)
 drawMotor(carCtx,s.car,32,25,1,v.dir,v.speed?t:0)
 p.drawImage(tile,Math.round(v.x-32*z),Math.round(v.y-16*z),64*z,28*z)
 light(v.x+16*v.dir,v.y,20,'#fff97c72')
}
let ride=null
function drive(){
 resetMove()
 const origin=local().parking||0
 const v=ride={x:lots[origin][1],y:lots[origin][2],origin,dir:1,goal:-1,speed:0,at:origin}
 v.tile=document.createElement('canvas');v.tile.width=64;v.tile.height=28
 const job=s.car===4?0:1
 const ready=s.car&&!jobProblem(job)
 const jobName=s.car===4?'送餐':s.car===6?'贵宾接送':s.car>=3?'商务专车':'网约车'
 const reward=s.car===4?60:s.car===6?360:s.car===5?220:95
 show(icon(carIcons[s.car])+cars[s.car][0]+' · 沪上兜风',
  ribbon('<b id="driveSpeed"></b>','点 P 自动驾驶 · 方向键自由开车')+stage('driveStage','街道，点车位或使用方向键驾驶')+
  '<div class="flatHint" id="driveHint"></div><div class="flatNav drivePad">'+['←','↑','↓','→'].map((n,i)=>`<button class="btn" data-dir="${i}">${n}</button>`).join('')+'</div>'+
  '<div class="inline">'+btn('rideJob',!s.car?'购车接单':ready?jobName+' +¥'+reward:jobProblem(job),'btn',!!s.car&&!ready)+btn('park','下车','primary')+'</div><small>送达结算基础工资和上方奖金，占一次打工。途中关窗返回原处，未完成的订单不扣精力。</small>',true)
 modal.classList.add('suite')
 const c=$('driveStage'),hint=$('driveHint'),park=content.querySelector('[data-act="park"]'),order=content.querySelector('[data-act="rideJob"]')
 motorSound(s.car)
 const keys=localKeys(c,k=>{v.path=null;if(k==='e'&&v.at>=0)parkVehicle()})
 order.onclick=()=>{
  if(!s.car)return estate('car')
  if(!ready||jobProblem(job))return
  v.job=job;v.reward=reward;v.goal=(origin+3+days()%2)%6
  order.textContent='送至'+here(lots[v.goal][0]).name;order.disabled=true
 }
 for(const button of content.querySelectorAll('.drivePad button')){
  const k=['a','w','s','d'][button.dataset.dir]
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(k);v.path=null}
  button.onlostpointercapture=()=>keys.delete(k)
 }
 c.onpointerdown=e=>{
  const pos=stagePoint(c,e)
  const nearest=lots.slice().sort((a,b)=>Math.hypot(pos.x-a[1],pos.y-a[2])-Math.hypot(pos.x-b[1],pos.y-b[2]))[0]
  const [,x,y]=nearest
  const rx=[44,192,340].sort((a,b)=>Math.abs(v.x-a)-Math.abs(v.x-b))[0],ry=v.y<=111?62:160
  v.path=Math.abs(v.x-rx)<=10?[[rx,v.y],[rx,y],[x,y]]:[[v.x,ry],[x,ry],[x,y]]
 }
 stageLoop(c,(p,t,dt)=>{
  let [dx,dy]=axes(keys)
  const path=v.path
  if(path?.length){dx=path[0][0]-v.x;dy=path[0][1]-v.y}
  const len=Math.hypot(dx,dy),max=[70,107,125,142,91,192,150][s.car]
  v.speed=len?Math.min(max,v.speed+dt*max*2):0
  if(dx)v.dir=dx<0?-1:1
  const speed=path?.length?Math.min(len,v.speed*dt):v.speed*dt
  const can=(x,y)=>x>=15&&x<=369&&y>=49&&y<=173&&([62,160].some(b=>Math.abs(y-b)<=10)||[44,192,340].some(a=>Math.abs(x-a)<=10))
  if(len){
   if(can(v.x+dx*speed/len,v.y))v.x+=dx*speed/len
   if(can(v.x,v.y+dy*speed/len))v.y+=dy*speed/len
  }
  if(path?.length&&len<=speed+.01)path.shift()
  v.at=lots.findIndex(([,x,y])=>Math.hypot(x-v.x,y-v.y)<16)
  const title=v.at<0?'开到 P 位下车':here(lots[v.at][0]).name+'下车'
  const status=v.goal<0?'自由驾驶 · 到停车位按 E 下车':v.at===v.goal?'已到达，点下车结算':'目的地 · '+here(lots[v.goal][0]).name+'，下车交单'
  if(park.textContent!==title){park.textContent=title;park.disabled=v.at<0}
  if(hint.textContent!==status)hint.textContent=status
  $('driveSpeed').textContent=Math.round(v.speed*.42)+' km/h'
  driveMap(p,v,reduce.matches?0:t)
 })
}
function parkVehicle(){
 const v=ride
 if(!v||v.at<0||!$('driveStage'))return
 const [,,,px,py]=lots[v.at]
 const a=local()
 a.parking=v.at;a.x=px<300?px+87:px-86;a.y=py
 if(!pass(a.x,a.y)){a.x=px;a.y=py}
 let message='已停靠 · '+here(lots[v.at][0]).name
 if(v.goal===v.at){
  const wage=work(v.job)
  if(wage){
   earn(v.reward);log('打工','亲自送达，额外奖金 '+v.reward+' 元。')
   message='送达！工资和奖金共 ¥'+(wage+v.reward)
  }else message=jobProblem(v.job)
 }
 ride=null;resetMove();finish(message);camera(true)
}

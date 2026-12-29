'use strict'
sprites.sports=sprites.sedan.replaceAll('r','i')
sprites.limousine=sprites.sedan.replaceAll('r','d').replaceAll('h','b')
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
function showroom(p,id,t,k,years=age(),reveal=false,look=wearing()){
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
 const scale=Math.min(224/vehicleSizes[id][0],vehicleSizes[id][2]*.94)
 drawMotor(p,id,192,153,scale,1,t,reveal&&t>=3100&&!!coachwork[id])
 if(k<1){
  p.save();p.beginPath();p.rect(48,40,286*(1-k),125);p.clip()
  for(let i=-122;i<122;i++){
   const y=Math.round(65+Math.max(0,Math.abs(i)-54)*.72+Math.sin(i/12)*3)
   b(192+i,y,1,159-y+Math.sin(i/6)*3,['#ab2946','#f85960','#df2347','#bd1a3b'][Math.floor((i+122)/8)%4])
   b(192+i,y,1,2,'#ff8790')
  }
  p.restore()
 }
 if(k>.7&&(!reveal||k<1||!coachwork[id]))heroAt(p,{x:48,y:162,dir:1},t,years,.87,look)
 roomCat(p,333,164,t,0)
 roomLight(p,t,false,true)
}
let ride=null
function drive(trip={}){
 resetMove()
 const origin=parkedAt()
 const v=ride={...bay(origin),zone:zoneId(),dir:1,speed:0,at:district().places.indexOf(origin),path:[]}
 const job=s.car===4?0:1
 const jobName=s.car===4?'送餐':s.car===6?'贵宾接送':s.car>=3?'商务专车':'网约车'
 const reward=s.car===4?60:s.car===6?360:s.car===5?220:95
 const ready=s.car&&!jobProblem(job)
 show(rideEmblem+cars[s.car][0]+' · 沪上兜风',mapPanel(true)+
  '<div class="tripLine"><b id="driveSpeed"></b><span id="driveHint"></span><small id="remaining"></small></div>'+
  '<div class="drivingKeys"><div class="drivePad">'+['←','↑','↓','→'].map((n,i)=>`<button class="btn" data-dir="${i}">${n}</button>`).join('')+'</div>'+
  btn('rideJob',!s.car?'购车接单':ready?jobName+' +¥'+reward:jobProblem(job),'btn',!!s.car&&!ready)+btn('park','下车','primary')+'</div>'+
  '<small>点建筑或车位导航，方向键接管。下车保存行程并结算订单，途中关闭会回到原处。</small>',true)
 modal.classList.add('suite','atlas','driveMap')
 const c=$('driveStage'),hint=$('driveHint'),park=content.querySelector('[data-act="park"]'),order=content.querySelector('[data-act="rideJob"]')
 function navigate(o,walk=false){
  if(v.job&&o.id!==v.job.to)return toast('先把乘客或货物送到'+here(v.job.to).name)
  v.walk=walk?o.id:null
  park.disabled=true
  planDrive(v,o);map.preview(v.zone)
 }
 const map=bindMap(c,v.zone,o=>navigate(o),v)
 function manual(){
  v.path=[];v.crossing=false;v.target=null;v.walk=null
  map.preview(v.zone)
 }
 const keys=localKeys(c,k=>{
  if(k==='e')parkVehicle()
  else if(walkingKeys.includes(k))manual()
 })
 function accept(to,bonus){
  if(!ready||jobProblem(job))return toast(jobProblem(job))
  v.job={to,bonus,job}
  order.textContent='导航到'+here(to).name
  navigate(here(to))
 }
 order.onclick=()=>{
  if(!s.car)return estate('car')
  if(v.job)return navigate(here(v.job.to))
  const z=(v.zone+1)%(canRide()?3:2)
  const stops=districts[z].places
  accept(stops[(days()+s.shift)%stops.length].id,reward)
 }
 if(trip.bonus)accept(trip.to,trip.bonus)
 else if(trip.to)navigate(here(trip.to),trip.walk)
 motorSound(s.car)
 for(const button of content.querySelectorAll('.drivePad button')){
  const k=['a','w','s','d'][button.dataset.dir]
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(k);manual()}
  button.onlostpointercapture=()=>keys.delete(k)
 }
 stageLoop(c,(p,t,dt)=>{
  const before=v.zone
  const px=v.x,py=v.y
  moveCar(v,keys,dt)
  if(before===v.zone)v.meters=(v.meters||0)+Math.hypot(v.x-px,v.y-py)*2
  if(before!==v.zone)map.preview(v.zone)
  const stop=districts[v.zone].places[v.at]
  const goal=v.job?here(v.job.to):v.target
  const preview=v.preview!==v.zone
  const canPark=!preview&&!!stop&&(!v.job||v.job.to===stop.id)
  const title=preview?'选择目的地':canPark?stop.name+'下车':'开到 P 位下车'
  if(park.textContent!==title)park.textContent=title
  park.disabled=!canPark
  const msg=preview?'点地名或 P 位出发':goal?(goal===stop?v.job?'已送达 · 下车领工资':'已到达 · 按 E 下车':'前往 '+districts[goal.zone].name+' · '+goal.name):'点地名导航 · 方向键驾驶'
  if(hint.textContent!==msg)hint.textContent=msg
  const speed=Math.round(v.speed*.105)+' km/h'
  if($('driveSpeed').textContent!==speed)$('driveSpeed').textContent=speed
  let x=v.x,y=v.y,left=0
  for(const [u,w] of v.path){left+=Math.hypot(x-u,y-w);x=u;y=w}
  const tag=preview?'':v.crossing?'跨区中':v.path.length?'约 '+Math.ceil(left*2)+' m':stop?'已停靠':'自由驾驶'
  if($('remaining').textContent!==tag)$('remaining').textContent=tag
  map.draw(p,reduce.matches?0:t)
 })
}
function parkVehicle(){
 const v=ride
 if(!v||v.zone!==v.preview||v.at<0||!$('driveStage')||!zoneOpen(v.zone))return
 const stop=districts[v.zone].places[v.at]
 if(v.job&&v.job.to!==stop.id)return
 const a=local()
 const changed=zoneId()!==v.zone||parkedAt()!==stop
 a.zone=v.zone;a.parking=v.at
 if(changed)planRounds(district(),vehicleBounds(vehicleStop),true)
 Object.assign(a,besideVehicle(vehicleStop))
 if(s.life.assets.car)s.life.assets.car.km+=(v.meters||0)/1000
 let message='已停靠 · '+district().name+' · '+stop.name
 if(v.job){
  const {job,bonus}=v.job,wage=work(job)
  if(wage){
   earn(bonus);creditWork(job,bonus,true);log('打工','跨区送达'+stop.name+'，额外奖金 '+bonus+' 元。')
   message='送达！工资和奖金共 ¥'+(wage+bonus)
  }else message=jobProblem(job)
 }
 ride=null;resetMove();finish(message);camera(true)
 if(v.walk&&!modal.open&&v.target===stop)locate(v.walk)
}

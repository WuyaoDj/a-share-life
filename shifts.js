'use strict'
// A job is a list of stops in the same city the player explores. Only ids and
// progress go into the save. Resolve residents again as they go about their day.
const dutyTypes=['双单配送','跨区接送','门店补货','街区修缮','上门维护','放学辅导']
const dutyLimit=d=>d.stops.length
const activeDuty=()=>s.life?.duty&&!s.life.duty.paused?s.life.duty:null
const dutyMinute=()=>dayNumber()*1440+minuteOfDay()
const dutyScore=d=>Math.max(0,d.bonus)
function newDuty(id,trip=null){
 const rand=tapeRandom([date(),s.worked,id].join('-')),pick=list=>list[Math.floor(rand()*list.length)]
 const d={id,version:2,step:0,stops:[],bonus:0,trip}
 function add(to,act,reply,pic,tip,road=false){
  d.stops.push({to,act,reply,pic,tip,road})
 }
 if(id===0){
  const cross=trip?.to,shop=cross&&zoneId()===1?'diner':'noodle'
  const first=cross||pick(['uncle','wang','landlord'])
  const second=cross?pick(districts[here(first).zone].places.filter(o=>o.id!==first)).id:pick(['lin','zhou','rain','k'])
  add(shop,'取两份餐','汤和面分开装了，趁热送！','supplies',0)
  add(first,'送葱油拌面','筷子也带了，谢啦！','ramen',60,!!cross)
  add(second,'送红烧肉饭','饭还是热的，谢谢！','bento',60,!!cross)
 }else if(id===1){
  const z=zoneId(),pickup=trip?.from||pick(districts[z].places.filter(o=>o!==parkedAt())).id
  const end=trip?.to||pick(districts[z===1?2:1].places).id
  const via=pick(districts[z].places.filter(o=>o.id!==pickup&&o.id!==end))
  add(pickup,'接乘客上车','师傅，先去'+via.name+'取个东西。','face',45,true)
  add(via.id,'靠边取行李','行李放好了，去'+here(end).name+'吧。','case',55,true)
  add(end,'停车送客','谢谢师傅，一路平稳！','taxi',65,true)
 }else if(id===2){
  const item=pick(['鲜奶','面包','饮料'])
  add('store','盘点货架',item+'快卖完了，驿站刚到了货。','book',15)
  add('station','领取'+item,'小周把整箱'+item+'搬了出来。','supplies',20)
  add('store',item+'上架','新货摆好了，门口还有人要自提。','store',15)
  add(pick(['rain','lin','zhou']),'交付自提袋','正好赶上，谢谢！','supplies',20)
 }else if(id===3){
  const site=pick(['hall','home','cafe']),second=pick(['noodle','store'])
  add('station','扛起青砖','两捆青砖，先把台阶缺口补上。','bricks',30)
  add(site,'铺砖修台阶','台阶补平了，再去修一段矮墙。','bricks',50)
  add(second,'砌好矮墙','留出排水口，下雨也不怕。','bricks',50)
  add('zhou','请小周验收','这批砖一块也没浪费！','book',30)
 }else if(id===4){
  const [site,fault,fix]=pick([['station','派单重复','拦截重复派单'],['hall','行情延迟','修复刷新队列'],['store','小票漏印','重发丢失小票']])
  add('lin','接故障单',here(site).name+fault+'，得去现场看看。','laptop',30)
  add(site,'读取错误日志','问题复现了，去咖啡馆连网改代码。','laptop',50)
  add('cafe',fix,'本地测试通过，回现场更新。','laptop',70)
  add(site,'部署并验收','跑了一遍，故障解决了！','laptop',60)
 }else{
  add('landlord','接小宇放学','徐阿姨说，今天想让他学会算零花钱。','book',20)
  add('store','跟小宇认价签','小宇记下了，牛奶 4 元，面包 6 元。','supplies',40)
  add('cafe','一起算找零','“给 20 元，找回 10 元！”','book',50)
  add('home','送小宇回家','“奶奶！明天我能自己买早饭了。”','house',40)
 }
 return d
}
function migrateDuty(){
 const old=s.life.duty
 if(!old)return
 if(old.version===2){
  for(const stop of [...old.stops,old.trip,old.vehicle,old.vehicle?.target]){
   if(!stop)continue
   for(const key of ['to','from','transferTo','id']){
    if(stop[key]==='metro'||stop[key]==='kiosk')stop[key]='pier'
   }
  }
  if(old.trip?.to==='pier')old.trip.name=here('pier').name
  return
 }
 // Legacy contracts have different milestones. Preserve earned bonuses and
 // fractional progress, never hand out money when merely loading a save.
 const d=newDuty(old.id),n=[2,3,2,5,3,3][old.id]
 d.step=Math.floor(old.step*dutyLimit(d)/n)
 d.bonus=Math.max(0,old.bonus-old.mistakes*10)
 d.late=!!old.mistakes||old.moves>old.budget
 if(old.trip)d.trip={name:old.trip.name,bonus:old.trip.bonus}
 if(d.step)d.due=dutyMinute()+60
 s.life.duty=d
}
function dutyStop(d=activeDuty()){
 const step=d?.stops[d.step]
 if(!step)return null
 const goal=here(step.to)
 // Boarding and changing districts are physical actions, never paid steps.
 if(!d.vehicle&&(step.road||goal.zone!==zoneId()&&!(zoneId()===2&&!carHere())))return {to:'vehicle',act:'上车出发',pic:'taxi',board:true}
 if(d.vehicle&&!step.road)return {to:d.vehicle.transferTo,act:'停车下车',pic:'pin',park:true}
 return step
}
function dutyMission(d){
 const step=dutyStop(d)
 if(!step)return [localJob(d.id)+' · 已完工','领取工资','vehicle']
 const o=here(step.to),title=localJob(d.id)+'　'+(d.step+1)+'/'+dutyLimit(d)
 const where=step.board?'座驾':o.name
 return [title,where+' · '+step.act,o.id]
}
function onSite(d,step){
 const a=local(),o=here(step.to)
 if(!a.outside||zoneId()!==o.zone)return false
 if(step.board)return carHere()&&carDistance(a)<65
 if(d.vehicle)return !d.vehicle.path.length&&!d.vehicle.crossing&&distance(d.vehicle,bay(o))<55
 return distance(a,o)<(o.role?97:78)
}
// Both hot meals can be handed over in either order.
function chooseCustomer(d,id){
 if(d?.id===0&&d.step===1&&d.stops[2].to===id&&!d.trip&&!d.vehicle){
  ;[d.stops[1],d.stops[2]]=[d.stops[2],d.stops[1]]
  return true
 }
 return false
}
function parkDuty(d,stop){
 const a=local(),v=d.vehicle
 delete a.parkZone;a.zone=v.zone;a.parking=districts[v.zone].places.indexOf(stop)
 delete d.vehicle
 Object.assign(a,besideVehicle(vehicleStop))
}
function advanceDuty(d,id){
 if(!d||d!==activeDuty()||s.event!==null||s.ended||jobProblem(d.id))return
 const step=dutyStop(d)
 if(!step||step.to!==id||!onSite(d,step))return
 if(step.board){
  const o=parkedAt()
  d.vehicle={...bay(o),zone:zoneId(),dir:1,speed:0,path:[]}
  const next=d.stops[d.step]
  if(!next.road)d.vehicle.transferTo=nearestBay(here(next.to)).id
  Object.assign(local(),bay(o))
  return {reply:'已上车，点任务导航或用方向键驾驶。'}
 }
 if(step.park){
  parkDuty(d,here(id))
  return {reply:'车已停好，步行前往工作地点。'}
 }
 if(d.step===0)d.due=dutyMinute()+90
 if(dutyMinute()>d.due)d.late=true
 const bonus=d.late?Math.floor(step.tip/2):step.tip
 d.bonus+=bonus;d.step++
 if(d.step===dutyLimit(d)&&d.vehicle)parkDuty(d,here(id))
 return {reply:step.reply,bonus,worked:true}
}
function claimDuty(d){
 if(!d||s.life.duty!==d||d.step!==dutyLimit(d)||s.ended||s.event!==null)return null
 const pay=takeShift(d.id)
 if(!pay)return null
 delete s.life.duty
 if(d.id<2){
  const j=journey()
  j.orders=(j.orders||0)+(d.id===0?2:1)
  if(!d.id&&!d.late){
   pay.helmet=!j.perfect
   j.perfect=(j.perfect||0)+1
   if(pay.helmet)log('成就','准时送达，橘子的金牌骑手头盔已解锁。')
  }
 }
 const bonus=dutyScore(d)+(d.trip?.bonus||0)
 if(bonus)payBonus(pay,bonus)
 log('打工',dutyTypes[d.id]+'完成'+(d.trip?' · 跨区到'+d.trip.name:'')+'，奖金 '+priceTag(bonus)+'。')
 return pay
}

function job(id,trip=null){
 const pending=s.life.duty
 if(pending&&pending.id!==id)return workView()
 if(jobProblem(id))return toast(jobProblem(id))
 const d=s.life.duty??=newDuty(id,trip)
 if(d.step===dutyLimit(d))return finishDuty(d)
 if(d.paused&&d.due)d.due+=dutyMinute()-d.paused
 delete d.paused
 streaming=false
 travel(true)
 $('walkHelp').hidden=true
 navigateDuty()
 toast('到达后按 E 或点绿色按钮 · 点任务卡导航')
}
function pauseDuty(abandon=false){
 const d=s.life.duty
 if(!d)return
 if(d.vehicle)parkDuty(d,nearestBay(d.vehicle))
 if(!d.paused)d.paused=dutyMinute()
 if(abandon)delete s.life.duty
 dutyAction=null
 resetMove()
}
function dropDuty(){
 if(!s.life.duty)return workView()
 show('放弃这班？','<p>这班的进度和奖金会清空，不扣精力，不占班次。已经过去的时间不会倒退。</p>'+
  btn('work','保留工单','primary')+btn('abandonDuty','确认放弃'))
}
function navigateDuty(){
 const d=activeDuty(),step=dutyStop(d)
 if(!d)return locate(mission()[2])
 if(!step)return finishDuty(d)
 if(dutyAction)return
 if(onSite(d,step)){
  if(modal.open)dismiss()
  return toast('已到达 · 按 E 或点绿色按钮')
 }
 locate(step.to)
}
// Movement, weather, traffic, residents and the stock ticker all continue on
// the normal town loop. An action commits only while still beside its target.
let dutyAction=null
function startDutyAction(id){
 const d=activeDuty(),step=dutyStop(d)
 if(!step||id!==step.to||dutyAction||modal.open)return
 if(jobProblem(d.id))return toast(jobProblem(d.id))
 if(!onSite(d,step))return navigateDuty()
 resetMove()
 const o=here(id),a=local()
 if(!d.vehicle)a.dir=o.x<a.x?-1:1
 streaming=false
 dutyAction={d,step,progress:0}
}
function tickDuty(dt){
 const action=dutyAction
 if(!action)return false
 const {d,step}=action
 if(activeDuty()!==d||!onSite(d,step)){dutyAction=null;return false}
 walking=false;nearest=null
 $('interact').hidden=true
 action.progress+=dt/(reduce.matches?.18:step.board?.4:d.id===3?.96:.68)
 if(action.progress<1)return true
 dutyAction=null
 const result=advanceDuty(d,step.to)
 if(!result){toast(jobProblem(d.id)||'请重新靠近目标');return true}
 if(step.board)motorSound(s.car)
 else beep(1)
 if(result.worked){
  const slice=60*minuteMs/dutyLimit(d)
  elapseGame(Math.max(0,Math.min(slice,dayMs-1-s.clockMs)))
 }
 if(d.step===dutyLimit(d)&&s.event===null&&!s.ended)finishDuty(d)
 else finish(result.reply+(result.bonus?'　奖金 +¥'+result.bonus:''))
 return true
}
function finishDuty(d){
 const pay=claimDuty(d)
 if(!pay)return toast(jobProblem(d.id)||'请先完成任务')
 resetMove();finish()
 if(s.ended||s.event!==null)return
 const receipt=$('shiftPay')
 receipt.hidden=false
 receipt.innerHTML=icon('coins')+'收工 '+paySummary(pay)+' ›'
 receipt.onclick=()=>{
  receipt.hidden=true
  show(icon(jobIcons[d.id])+localJob(d.id)+' · 工资单',
   (pay.helmet?btn('closet',icon('helmet')+'橘子的骑手头盔已解锁 · 去试戴'):'')+
   (d.trip?line(d.trip.name+' · 跨区加奖',priceTag(d.trip.bonus)):'')+wageSlip(pay)+
   '<div class="inline">'+btn('work','再找份工作')+btn('close','继续逛街','primary')+'</div>')
 }
 const open=receipt.onclick
 setTimeout(()=>{if(receipt.onclick===open)receipt.hidden=true},10000)
 toast(pay.helmet?'准时送达，橘子的骑手头盔已解锁！':d.stops.at(-1).reply)
 if(pay.promoted||pay.helmet)celebrate()
}
function driveDutyTo(){
 const d=activeDuty()
 if(!d?.vehicle||dutyAction)return
 if(modal.open)dismiss()
 resetMove()
 planDrive(d.vehicle,here(dutyStop(d).to))
 world.focus({preventScroll:true})
}
function driveOnStreet(d,dt){
 const v=d.vehicle,goal=here(dutyStop(d).to),keys=new Set(held)
 if(stick?.active){
  if(Math.abs(stick.dx)>.35)keys.add(stick.dx>0?'d':'a')
  if(Math.abs(stick.dy)>.35)keys.add(stick.dy>0?'s':'w')
 }
 if(!v.bridge&&axes(keys).some(Boolean)){
  v.path=[];v.crossing=false
  const edge=connection(v.zone,goal.zone)
  if(edge&&distance(edge,v)<50)planDrive(v,goal)
 }
 const {zone,x,y}=v
 moveCar(v,keys,dt)
 if(zone===v.zone&&s.life.assets.car)s.life.assets.car.km+=Math.hypot(v.x-x,v.y-y)/500
 const a=local()
 Object.assign(a,{zone:v.zone,x:v.x,y:v.y})
 if(zone!==v.zone){
  a.parking=0;hoverTarget=null
  loadStreet(v.zone);camera(true);syncTown()
 }
}
function dutyPrompt(step){
 const e=$('interact')
 nearest=here(step.to)
 e.hidden=false;e.classList.remove('incidental')
 const text='E　'+step.act
 if(e.textContent!==text){e.textContent=text;e.dataset.near=''}
}


// Draw props in world coordinates so they share the camera with the street.
function drawDutyCar(p,v,t){
 const {z}=vehicleBounds(v,s.car,true)
 if(v.vertical&&coachwork[s.car]){
  p.save();p.translate(v.x,v.y-40);drawCarEnd(p,s.car,v.vertical>0);p.restore()
 }else drawMotor(p,s.car,v.x,v.y,z,v.dir,t,true,v.speed>0,!v.speed)
}
const workPins=[]
function dutyPin(p,x,y,pic,label,t,target=null){
 p.save();p.translate(Math.round(x),Math.round(y+Math.sin(t/260)*3))
 const z=Math.max(.88,1/view.z)
 p.scale(z,z)
 p.font='16px pixel,sans-serif';p.textAlign='left'
 const w=Math.ceil(p.measureText(label).width/2)+23
 if(target)workPins.push({target,x,y,w:w*z,h:21*z})
 p.fillStyle='#142234f5';p.strokeStyle='#ffce72';p.lineWidth=2
 p.beginPath();p.roundRect(-w,-16,w*2,32,7);p.fill();p.stroke()
 p.fillStyle='#ffdf90';p.fillText(label,-w+36,6)
 p.beginPath();p.moveTo(-6,16);p.lineTo(6,16);p.lineTo(0,22);p.fill()
 stamp(p,pic,-w+6,-11,1.4)
 p.restore()
}
function drawWorkSite(p,d,t){
 const step=dutyStop(d),a=local()
 if(!step)return
 const o=here(step.to)
 if(o.zone!==zoneId())return
 const v=d.vehicle,{x,y}=v?bay(o):o
 p.save()
 if(v){
  const w=vehicleBounds(v).half+12
  p.strokeStyle='#ffe59b';p.lineWidth=4;p.setLineDash([15,8])
  p.fillStyle='#ecc3484d';p.fillRect(x-w,y-14,2*w,29)
  p.strokeRect(x-w,y-14,2*w,29);p.setLineDash([])
  if(!step.park){
   const curb=x+(x>768?-1:1)*(w+22)
   if(d.id===1&&!d.step)drawFigure(p,curb,y,figureScale,pedestrianStyles[4],t,curb<x?1:-1)
   else if(d.id===1&&d.step===1)stamp(p,'case',curb-18,y-36,2.5)
   else if(d.id===0)drawFigure(p,curb,y,figureScale,pedestrianStyles[d.step],t,curb<x?1:-1)
  }
 }else if(!step.board&&d.id===3&&d.step<3){
  const left=x+(x>=a.x?44:-80)
  stamp(p,'bricks',left,y-33,2.5)
  if(d.step){
   p.fillStyle='#352739';p.fillRect(left-8,y-48,58,8)
   p.fillRect(left-8,y-44,5,45);p.fillRect(left+45,y-44,5,45)
   p.fillStyle='#ffca57'
   for(let i=0;i<5;i++)p.fillRect(left+i*11-6,y-47,6,6)
  }
 }else if(!o.role&&!step.board&&distance(a,o)>84)stamp(p,step.pic,x+35,y-37,2.1)
 p.restore()
}
function drawStudent(p,d,t,o){
 if(d.id===5&&!d.vehicle&&!zoneId()&&o!==vehicleStop){
  const a=local()
  p.save()
  const child=d.step?followStudent(d,a):{x:o.x+(o.x>a.x?46:-46),y:o.y,dir:o.x>a.x?-1:1}
  p.fillStyle='#231c3f66';p.beginPath();p.ellipse(child.x,child.y,18,5,0,0,2*Math.PI);p.fill()
  drawFigure(p,child.x,child.y,1.46*streetDepth(child.y),citizens.kid,t,child.dir,!!d.step&&walking)
  if(!walking&&d.step&&!dutyAction){
   p.fillStyle='#172337';p.fillRect(child.x-20,child.y-91,40,21)
   p.fillStyle='#fff1b9';p.font='15px pixel,sans-serif';p.textAlign='center'
   p.fillText('小宇',child.x,child.y-75)
  }
  p.restore()
 }
}
// Let the pupil follow the player's footsteps around corners.
let classWalk
function followStudent(d,a){
 if(classWalk?.d!==d||distance(classWalk,a)>120){
  const side=pass(a.x-48,a.y)?-1:1
  classWalk={d,x:a.x+48*side,y:a.y,dir:-side,path:[]}
 }
 const kid=classWalk,path=kid.path
 if(!path.length||distance(path.at(-1),a)>5)path.push({x:a.x,y:a.y,dir:a.dir})
 while(path.length>1&&(path.length>14||distance(kid,a)>55))Object.assign(kid,path.shift())
 if(!walking){
  // Choose a clear side at the counter, away from residents and parked cars.
  const seats=[-52,52,-72,72].map(dx=>({x:a.x+dx,y:a.y,dir:-Math.sign(dx)}))
  const safe=point=>pass(point.x,point.y)&&carDistance(point)>34&&
   district().people.every(o=>Math.abs(o.x-point.x)>43||Math.abs(o.y-point.y)>75)
  if(!safe(kid)||Math.abs(kid.x-a.x)<37){
   const seat=seats.find(safe)
   if(seat){Object.assign(kid,seat);path.length=0}
  }
 }
 return kid
}
function drawDutyOverlay(p,d,t){
 const step=dutyStop(d)
 if(!step)return
 const a=local(),o=here(step.to),v=d.vehicle
 drawStudent(p,d,t,o)
 const action=dutyAction
 if(!v&&d.step&&!step.board&&!action){
  const carry=d.id===2&&d.step===2?'supplies':d.id===5?'book':step.pic
  const side=d.id===5&&classWalk?Math.sign(a.x-classWalk.x):a.dir===-1?-1:1
  stamp(p,carry,a.x+side*18-14,a.y-48+(walking?Math.sin(t/80)*2:0),1.85)
 }
 if(action){
  const u=action.progress,y=a.y-(v?120:150)
  if(!reduce.matches&&!step.board&&!step.park)workGesture(p,d,o,step,u)
  dutyPin(p,a.x,y,step.pic,step.act,t)
  p.fillStyle='#122234';p.fillRect(a.x-52,y+25,104,10)
  p.fillStyle='#78f8ca';p.fillRect(a.x-50,y+27,Math.round(u*100),6)
  if(!reduce.matches)for(let i=0;i<6;i++){
   const x=a.x+Math.cos(i*4)*40*u
   p.fillStyle=i%2?'#fff4b1':'#fec464'
   p.fillRect(x,a.y-30-48*Math.sin(Math.PI*u)-i*4,4,4)
  }
  return
 }
 if(o.zone===zoneId()&&!onSite(d,step)){
  const {x,y}=v?bay(o):o
  const h=o.role?151:step.board||v?144:85
  dutyPin(p,x,y-h,step.pic,o.name+' · '+step.act,t,o)
 }else if(v&&o.zone!==zoneId()){
  const link=exitSigns(v.zone).find(g=>g.next===connection(v.zone,o.zone).next)
  dutyPin(p,link.cx,link.cy-68,'pin',link.arrow+' '+districts[o.zone].name,t)
 }
 if(d.id===0&&d.step===1&&!d.trip&&!zoneId()&&!v){
  const alt=d.stops[2],other=here(alt.to)
  if(distance(o,other)>205)dutyPin(p,other.x,other.y-157,alt.pic,'也可先送',t,other)
 }
}

// Small gestures take place at the actual shopfront or kerb.
function workGesture(p,d,o,step,u){
 const a=local(),v=d.vehicle
 const side=o.x<a.x?-1:1,x=a.x+side*36,y=a.y-40
 p.save()
 if(d.id===4){
  stamp(p,'laptop',x-21,y-10,2.6)
  for(let i=0;i<5*u;i++){
   p.fillStyle=i%2?'#83ebd1':'#ffcf75'
   p.fillRect(x-14,y-4+i*4,9+i%3*5,2)
  }
 }else if(d.id===3&&d.step>0&&d.step<3){
  const left=o.x+(o.x>=a.x?45:-79)
  for(let i=0;i<Math.floor(9*u);i++){
   const bx=left+i%3*14,by=o.y-9-Math.floor(i/3)*8
   p.fillStyle='#532d3c';p.fillRect(bx,by,14,8)
   p.fillStyle='#ef9663';p.fillRect(bx+1,by+1,12,6)
  }
 }else if(d.id===5&&d.step){
  const line=['','4 + 6 = 10','20 − 10 = 10','答对啦！'][d.step]
  const cx=(a.x+classWalk.x)/2
  p.fillStyle='#fff0c8';p.fillRect(cx-59,y-24,118,26)
  p.font='bold 16px pixel,sans-serif';p.textAlign='center';p.fillStyle='#182333'
  p.fillText(line.slice(0,Math.ceil(line.length*u*1.6)),cx,y-5)
 }else{
  const start=v?v.x+(o.x>768?-1:1)*(vehicleBounds(v).half+33):o.role?o.x:o.x+48
  const take=!d.step||d.id===2&&d.step===1||d.id===1&&d.step===1
  const f=take?u:1-u
  stamp(p,step.pic,(1-f)*start+f*x-16,y-12-30*Math.sin(u*Math.PI),2)
 }
 p.restore()
}

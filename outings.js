'use strict'
const dayTrips={
 diner:['清蒸鲈鱼套餐',68,46,6,8,'顾船长说，这条鱼比今天的分时线还活泼。'],
 photoShop:['冲印一张江畔合影',38,0,0,12,'和座驾一起留在黄昏里。照片已收入人生相册。'],
 bull:['摸摸金牛角',0,0,0,10,'牛角磨得锃亮。大盘没听见，心情先涨了。']
}
const ferryPorts={ferry:'pier',pier:'ferry'}
const ferryFare=id=>id==='pier'||usedTrip('ferry')?0:12
const usedTrip=id=>local().visits?.[id]===date()
function stampTrip(id){(local().visits??={})[id]=date()}
function boardFerry(id){
 const from=here(id),to=here(ferryPorts[id])
 if(!to||zoneId()!==from.zone||activeDuty()?.vehicle||distance(local(),from)>110)return
 const first=!usedTrip('ferry'),fare=ferryFare(id)
 if(fare&&s.cash<fare)return
 if(fare)spend(fare)
 if(first){stampTrip('ferry');adjust(5,0,15)}
 log('生活','乘船到'+to.name+(fare?'，船票 12 元。':'。'))
 landOnFoot(to.zone,to.x,to.y)
 return {from,to,first}
}
function visitOuting(o){
 if(o.zone===3)return nightVenue(o.id)
 const id=o.id
 if(id==='mall')return mallView()
 if(o.role){
  const captain=id==='captain'
  const text=captain?'我年轻时也盯盘。后来发现，鱼漂一沉就提竿，股价一沉……我只能先歇会儿。去船边试一竿？':
   '今天路演的小测验有奖。先给你透个底，'+(marketSnapshot(1,false,completedDay()).sectors[0]?.name||'暂无数据')+'排在最近已收盘的板块榜首。记住了？'
  if(!usedTrip(id)){stampTrip(id);bond(id);save()}
  return chat(id,text,[btn('locate:'+(captain?'fishing':'conference'),captain?'去亲水平台钓鱼':'去证券交易所答题'),btn('close','回头见')])
 }
 const title=icon(o.icon)+o.name,used=usedTrip(id)
 if(ferryPorts[id]){
  const to=here(ferryPorts[id]),fare=ferryFare(id)
  return show(title,line(districts[o.zone].name+' → '+districts[to.zone].name,'客运轮渡')+
   '<p>滨江路出发的当日票可不限次往返，回滨江路免费。每天首次乘船精力 +5、心情 +15。座驾留在原岸。</p>'+
   menuCard('outing:'+id,'pin','乘船去'+districts[to.zone].name,to.name,fare?'当日票 ¥12':'免费乘船',s.cash<fare&&fare>0)+
   (id==='ferry'?btn('locate:captain','找顾船长聊聊'):'')+btn('guide','查看地图'))
 }
 if(dayTrips[id]){
  const [label,cost,e,h,m]=dayTrips[id]
  const packed=id==='diner'?'bass':null
  const stats=packed?'打包入背包 · '+foodEffect(meals[packed]):[e&&'精力 +'+e,h&&'健康 +'+h,m&&'心情 +'+m].filter(Boolean).join('，')
  return show(title,line('现金 ¥'+fmt(s.cash),'每日一次')+
   menuCard('outing:'+id,o.icon,label,stats,used?'今天已体验':cost?'¥'+cost:'免费',used||s.cash<cost)+
   (id==='photoShop'?btn('album','查看人生相册'):'')+btn('guide','继续逛街'))
 }
 if(id==='club'){
  const j=journey()
  return show(title,line('街坊盲盘战绩',j.wins+' 胜 / '+j.duels+' 局')+
   line('最高收益',j.best===null?'尚未开局':signed(j.best)+'%')+
   '<p>“满仓老王？他嫌这里的咖啡太贵，又去股友小镇喷泉旁边摆擂台了。认准头顶的奖杯。”</p>'+
   btn('locate:wang',icon('pin')+'去找老王','primary')+btn('close','先逛逛'))
 }
 if(id==='hotel'){
  const reason=s.life.duty?'先完成手里的工作':jobProblem(1)
  return show(title,'<p>一位刚散会的客人正赶着去轮渡码头。在公寓门口接上他，顺路取行李，再开到滨江路送客。</p>'+
   line('占一次打工 · 精力 −'+energyCost(1),'另奖 ¥380')+btn('outing:hotel',reason||'接单 · 去取车','primary',!!reason))
 }
 if(id==='conference'){
  const sectors=marketSnapshot(1,false,completedDay()).sectors
  const options=[sectors[0],sectors[3],sectors.at(-1)].filter(Boolean)
  options.push(...options.splice(0,date()%3))
  return show(title,'<p>'+(completedDay()?dateStr(completedDay()):'上一交易日')+' 的收盘榜上，游戏里哪个板块的平均涨幅排第一？</p>'+
   (used||!options.length?line('本场已结束',sectors[0]?.name||'暂无行情'):line('每日一次','答对得 ¥88')+options.map(g=>btn('outing:conference:'+g.id+':'+completedDay(),g.name)).join(''))+
   btn('locate:analyst','去找许经理聊聊'))
 }
 if(id==='fishing')return fishing()
}
function outing(id,choice,asOf){
 if(here(id)?.zone!==zoneId()||!outdoors())return
 if(id==='hotel'){
  if(s.life.duty)return workView()
  if(jobProblem(1))return toast(jobProblem(1))
  return job(1,{from:'hotel',to:'ferry',name:here('ferry').name,bonus:380})
 }
 if(ferryPorts[id]){
  const trip=boardFerry(id)
  if(!trip)return toast('请在码头登船，滨江路当日票需要 12 元')
  refreshArrival();check();render()
  return ferryTrip(trip.from,trip.to,trip.first)
 }
 if(usedTrip(id))return toast('今天体验过了，明天再来')
 if(id==='conference'){
  const best=marketSnapshot(1,false,Number(asOf)||completedDay()).sectors[0]
  if(!best)return
  stampTrip(id)
  const right=best.id===Number(choice)
  if(right){earn(88);bond('analyst')}
  const message=(right?'答对了！+¥88':'答错了！')+'　第一名 '+best.name+' '+rateText(best.move)
  log('生活',message);finish(message)
  if(right)celebrate()
  return
 }
 const [title,cost,e,h,m,note]=dayTrips[id]
 if(s.cash<cost)return toast('现金不足')
 if(id==='diner'){
  const key='bass'
  const err=packMeal(key,cost)
  if(err)return toast(err)
  stampTrip(id);render();openBag('food',key,title+'已打包')
  return
 }
 stampTrip(id);spend(cost);adjust(e,h,m)
 log('生活',title+(cost?'，花费 '+cost+' 元。':'。'))
 if(id==='photoShop'){
  memory('滨江路的黄昏',note,'','outing')
  check();render();return album()
 }
 finish(note)
}
function souvenirView(p,f,t){
 if(!streetArt[1].ready)return
 p.drawImage(streetArt[1],0,0,1536,864,0,0,384,216)
 drawMotor(p,f.car,224,171,vehicleSizes[f.car][2]*.94)
 heroAt(p,{x:coachwork[f.car]?95:139,y:181,dir:0},t,f.age,.9,f.look||defaultLook)
 p.strokeStyle='#fff2cb';p.lineWidth=7;p.strokeRect(0,0,384,216)
 p.font='12px pixel';p.fillStyle='#ffe6a9';p.fillText(dateStr(f.date),302,204)
}
function fishing(){
 if(usedTrip('fishing'))return show('亲水平台','<p>今天收竿了。明天再来试试手气。</p>'+btn('guide','继续逛街'))
 show(icon('smile')+'江边垂钓',stage('fishing','在光标落入金色区域时收竿')+
  '<p>光标划进金色区域就收竿，钓中可省两天生活费。每天一次，消耗 5 点精力。</p>'+
  '<button class="primary" id="catchFish" '+(s.energy<5?'disabled>精力不足':'>收竿')+'</button>')
 let pos=0
 const target=95+date()%13*16
 stageLoop($('fishing'),(p,t)=>{
  p.drawImage(streetArt[1],0,380,1536,644,0,0,384,161)
  const [b]=brushes(p)
  pos=Math.round(32+320*Math.abs(1-t/1450%2))
  b(20,172,344,28,navy);b(32,183,320,7,'#63758b')
  b(target-36,179,72,15,sunny);b(pos-3,174,6,25,'#fcfff9')
 })
 $('catchFish').onclick=()=>{
  if(usedTrip('fishing')||s.energy<5)return
  stampTrip('fishing')
  const caught=Math.abs(pos-target)<=36
  adjust(-5,0,caught?14:4)
  if(caught){stockSupplies(2);bond('captain')}
  const msg=caught?'钓到大鲈鱼！存粮 +2 天，心情 +14':'鱼跑了，吹吹江风也不错。心情 +4'
  log('生活',msg);finish(msg)
  if(caught)celebrate()
 }
}

// A side-on ferry trip. The distant skyline, wakes, boat and jetty move independently.
function crossing(p,t,opening=false){
 const [b,pane,glow,dot]=brushes(p)
 const embark=Math.min(1,t/1650),run=Math.max(0,t-1750)/1000
 const drift=opening?0:run<3?run*run*13:117+(run-3)*78
 p.save()
 if(opening)p.translate(0,-7)
 const far=144*(1-Math.exp(-drift/1900))
 skylineView(p,-far,0,540,134,2,t)
 b(0,102,384,124,'#405483')
 for(let i=0;i<230;i++){
  const y=i*67%115,x=(i*159+8000-(drift*(y+13)*.007)%440-t/116%440)%440-20
  b(x,y+102,2+i%14,1+y/132,['#90b2c668','#2e416a89','#fea99581','#ffe0998f'][i%4])
 }
 for(let i=0;i<68;i++){
  const x=144+Math.sin(t/620+i*17)*i*.64
  b(x,i+102,4+i%8,1,i%2?'#ffcc719e':'#ffeed174')
 }
 for(let i=0;i<98;i++){
  const x=(i*53+800-(drift*.35)%400)%400-8
  b(x,102-i%4,4,2,i%2?'#fcba58':'#f9e49a')
  if(i%6===0)glow(x,101,7,'#ffb842b1')
 }
 const bob=Math.sin(t/550)*1.4
 p.save()
 if(opening){p.translate(155+Math.cos(t/4000)*12,1);p.scale(.69,.69)}
 else p.translate(43*Math.min(1,drift/240),bob)
 for(let i=0;i<52;i++){
  const f=(t*.0006+i*.217)%1
  const x=165-f*Math.min(drift,170)
  b(x,178+f*(i%2?1:-1)*i*.25,3+f*9,2,'#b1e2fa92')
 }
 // Sheer bow, wheelhouse and warm cabin windows.
 for(let j=0;j<27;j++){
  const k=Math.floor(j*.6)
  b(128+k,154+j,191-k*2,1,j<3?'#ffcf7e':j<10?'#fbe2bb':j<20?'#214154':j<24?'#d85f4b':'#152441')
 }
 pane(217,124,71,31,'#ffe6bc')
 for(let x=221;x<=280;x+=11){
  pane(x,129,10,15,'#ffb253')
  b(x+2,131,5,4,'#fff4b8');glow(x+3,137,9,'#ffbf595d')
 }
 pane(226,100,44,24,'#ffe3a9')
 for(let x=229;x<264;x+=10)pane(x,105,9,12,'#4a7091')
 pane(220,96,55,6,'#ad4f46');pane(211,120,83,6,'#bd5546')
 b(239,77,2,20,inkHome);b(238,76,4,4,'#fff4bf');glow(240,78,13,'#ffd057df')
 for(let j=0;j<14;j++)b(238-j,81+Math.sin(j/3+t/300)*2,1,8,'#e54f44')
 for(let i=0;i<5;i++){
  const x=i*30+158
  dot(x,160,4,inkHome);dot(x,160,2,creamHome)
 }
 if(!opening&&embark===1)heroAt(p,{x:180,y:153,dir:1},t,age())
 for(let x=133;x<215;x+=13)b(x,137,2,18,inkHome)
 b(131,136,86,2,'#573442');b(131,138,86,1,creamHome)
 dot(150,146,8,'#de5840');dot(150,146,5,creamHome);dot(150,146,3,'#533041')
 p.restore()
 if(!opening){
  for(let i=0;i<6;i++){
   const x=i*27-9-drift
   pane(x,150,26,10,'#a5654c');b(x+1,151,24,2,'#e7b574')
   pane(x,160,8,62,'#443249')
  }
  if(embark<1)heroAt(p,{x:25+155*embark,y:150+3*embark,dir:1,walk:true},t,age())
  for(let j=0;j<4;j++){
   const x=26+j*48-drift
   pane(x,141,10,46,'#3f2b37');b(x+1,142,8,2,'#f0ae68')
  }
 }
 p.globalCompositeOperation='screen'
 halo(p,145,29,103,'#ffbb5873')
 p.restore()
}
function ferryTrip(from,to,first){
 const arrival=districts[to.zone].name
 show(icon('pin')+districts[from.zone].name+' → '+arrival,stage('ferryTrip','阿强乘船横渡黄浦江')+
  line('抵达'+to.name,first?'精力 +5　心情 +15':'当日船票有效')+btn('close','下船 · '+arrival,'primary'),true)
 modal.classList.add('suite')
 stageLoop($('ferryTrip'),(p,t)=>{
  if(from.zone===2){p.translate(384,0);p.scale(-1,1)}
  crossing(p,reduce.matches?6000:t)
  return reduce.matches
 })
}

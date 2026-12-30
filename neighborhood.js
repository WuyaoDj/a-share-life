'use strict'
// Feet coordinates are shared with the player's route solver and the map.
// Slots start at midnight, 06:00, 09:00, noon, 14:00, 18:00 and 22:00.
const bells=[0,6,9,12,14,18,22]
const hostTasks={
 suwan:['练水袖','对戏','唱开场曲'],qinshu:['晒药草','调试水温','整理理疗室'],
 liman:['写歌','排练新曲','驻唱'],luyao:['清洁键盘','维护电脑','值夜班'],
 fangyuan:['摆残局','教棋','复盘'],atan:['挑食材','串肉','烤夜宵'],
 yening:['选面料','改样衣','布置橱窗'],shenzhi:['收鲜花','布置大堂','扎花束'],
 bailu:['温壶','试新茶','主持茶席']
}
const rounds={
 tangyan:['grill 和车友吃宵夜','karaoke 试车','net 修机车','grill 吃烤串','boutique 取配件','net 打游戏','grill 等车友'],
 mengqiu:['lounge 画夜景','karaoke 画晨雾','chess 交画稿','net 给海报打样','net 扫描画稿','karaoke 画剧场','salon 整理速写本'],
 uncle:['home 回家听戏','hall 营业部泡茶','hall 看大屏','noodle 排队买面','hall 找股友','hall 长椅下棋','home 回家听戏'],
 k:['cafe 剪视频','store 拍早市','hall 拍开盘','noodle 吃午饭','hall 录盘中点评','cafe 直播复盘','cafe 剪视频'],
 wang:['hall 想明天的盘','hall 练擂台','hall 守擂','tailor 饭后散步','hall 守擂','hall 摆夜擂','hall 收摊'],
 zhou:['station 清点退件','station 分拣快递','store 送货','station 回站吃饭','home 送快递','station 晚班交接','station 清点退件'],
 lin:['cafe 通宵修程序','cafe 买咖啡','cafe 远程办公','store 买盒饭','cafe 写程序','store 顺路买菜','cafe 通宵修程序'],
 rain:['home 收相机','cafe 拍晨光','home 网点上班','tailor 拍老街','home 网点值班','cafe 洗照片','home 收相机'],
 lan:['noodle 试新菜','noodle 开火熬汤','noodle 备料','noodle 午市出餐','store 买调味料','noodle 晚市出餐','noodle 试新菜'],
 landlord:['home 守夜','home 晒被子','home 巡水表','home 做午饭','home 择菜','home 等房客','home 守夜'],
 captain:['ferry 巡夜','ferry 开早班船','ferry 收缆绳','diner 吃江鲜','ferry 查船票','fishing 看潮水','ferry 巡夜'],
 analyst:['conference 校对讲稿','conference 布置会场','conference 主持路演','kiosk 约人喝咖啡','conference 开会','bull 广场散步','conference 校对讲稿'],
 chen:['club 看海外市场','bull 晨跑','club 开晨会','hotel 见客户','conference 听路演','club 开复盘会','club 看海外市场']
}
const projects={
 qinshu:['学完理疗课程','开一间推拿工作室'],luyao:['攒齐电脑配件','办街区游戏赛'],
 fangyuan:['备齐棋具','办免费棋社'],atan:['换一台无烟烤炉','开第二家烧烤店'],bailu:['收齐一套茶器','办一场春茶会'],
 suwan:['订做一套水袖','办一场昆曲专场'],yening:['买一台工业缝纫机','推出自己的成衣系列'],
 liman:['录好第一首单曲','办一场个人音乐会'],shenzhi:['买一辆送花车','开一家街角花店'],
 tangyan:['修复老摩托','开一家机车工坊'],mengqiu:['印出第一本画册','办一场街景画展'],
 uncle:['修好旧收音机','办弄堂戏曲夜'],k:['攒到第一台相机','租下直播间'],wang:['给擂台换屏幕','搬到离擂台近的弄堂'],
 zhou:['买到二手面包车','和青梅竹马阿敏结婚'],lin:['搬出合租房','开了自己的工作室'],rain:['攒到一支定焦镜头','办老街摄影展'],
 lan:['换了一口铸铁锅','支起深夜小面摊'],landlord:['修好漏雨的屋顶','翻新整排老房子'],
 captain:['带老伴坐游轮','搬到江边养老'],analyst:['考下证书','和同学小陆结婚'],chen:['还清房贷','办了一所夜校']
}
function cycleSlot(m=minuteOfDay()){
 for(let i=bells.length-1;i>0;i--)if(m>=bells[i]*60)return i
 return 0
}
function itinerary(o,k=cycleSlot()){
 const r=s.life.friends[o.id].street
 if(o.venue){
  const job=r.rebuilding&&k===5?'加夜班':hostTasks[o.id][k===0||k>=5?2:k<=2?0:1]
  return {x:o.x,y:o.y,task:here(o.venue).name+' · '+job}
 }
 let slot=rounds[o.id][k]
 if(r.rebuilding&&k===5)slot=['station 驿站兼职','diner 小馆兼职','metro 地铁口兼职','grill 烧烤摊帮工'][o.zone]
 else if(r.stage===2&&[0,5,6].includes(k)){
  slot=({zhou:'home 回家陪阿敏',lin:'home 回新家',lan:'noodle 深夜面摊',captain:'fishing 江边新家',wang:'home 新家楼下',analyst:'club 陪小陆散步'})[o.id]||slot
 }
 const [id,task]=slot.split(' '),door=here(id)
 if(o.id==='wang'&&id==='hall')return {x:1310,y:1280,task}
 const side=(o.i+k)%2?1:-1
 return {x:door.x+side*(90+20*((o.i+k)%4)),y:door.y+30,task}
}
function startBlock(){
 for(const o of people){
  const daily=80+o.i*8+o.zone*22
  s.life.friends[o.id].street??={stage:0,daily,saved:0,goal:(o.i+2+o.zone*3)*daily,diary:[]}
 }
 const a=s.life.assets.house
 if(a)a.savedRent??=Math.max(0,dayNumber()-Math.floor(utcDate(a.since)/dayMs))*55
}
function streetPost(o,text){
 const l=s.life,r=l.friends[o.id].street
 r.diary.unshift({day:date(),text});r.diary.length=Math.min(r.diary.length,4)
 l.posts.unshift({id:o.id,day:date(),text});l.posts.length=Math.min(l.posts.length,45)
 if(r.stage===2&&!r.rebuilding)note(o.name+' · '+text,'际遇')
}
function blockDay(){
 for(const o of people){
  const r=s.life.friends[o.id],a=r.street
  const stress=residentValue(r)<r.base*.6
  if(stress&&!a.rebuilding){
   a.rebuilding=true
   streetPost(o,'账户跌破本金六成，先把计划放一放。今晚开始接夜班。')
  }else if(!stress&&a.rebuilding){
   a.rebuilding=false;streetPost(o,'终于不用再接夜班了，可以继续攒钱了。')
  }
  if(a.rebuilding||a.stage===2)continue
  a.saved+=a.daily
  if(a.saved<a.goal)continue
  a.saved-=a.goal
  const text=projects[o.id][a.stage++]
  a.goal=a.daily*(18+o.i*2)
  streetPost(o,text+'。'+(a.stage===1?'下一件事想请你搭把手。':'想想刚搬来上海的那天，像做梦一样。'))
 }
}
function blockCard(o){
 const a=s.life.friends[o.id].street,k=cycleSlot(),next=(k+1)%bells.length
 const history=a.diary.map(x=>entry([x.day,'生活',x.text])).join('')
 return lifeCard(line(districts[o.zone].name+' · '+itinerary(o).task,bells[next]+':00 '+itinerary(o,next).task)+
  (a.stage<2?line('目标 · '+projects[o.id][a.stage],a.rebuilding?'暂缓':priceTag(a.saved)+' / '+priceTag(a.goal))+lifeBar(100*a.saved/a.goal)+
   '<small>每天结余 '+priceTag(a.daily)+'，帮忙一次多攒半天。生活费与投资账户分开。</small>':'<small>心愿都实现了。</small>')+history)
}
const errands=new WeakMap()
function planRounds(d,box,instant=false){
 const busy=[],slot=cycleSlot(),day=date()
 for(const o of d.people){
  const goal=itinerary(o,slot)
  // Reserve the step out of the car as well as the car itself: passengers
  // stand 35–39 units from the bumper and need space for their nameplates.
  const free=(x,y)=>pass(x,y,o.zone)&&(!box||Math.abs(y-box.y)>110||Math.abs(x-box.x)>box.half+116)&&
   (o.zone!==0||Math.abs(y-tailorDoor.y)>100||Math.abs(x-tailorDoor.x)>92)&&
   busy.every(n=>Math.abs(n.x-x)>80||Math.abs(n.y-y)>100)
  outer:for(let radius=0;radius<=worldWidth;radius+=10)for(const side of [1,-1]){
   const x=goal.x+side*radius
   if(free(x,goal.y)){goal.x=x;break outer}
  }
  busy.push(goal)
  const old=errands.get(o)
  if(instant||!old||old.day!==day){
   Object.assign(o,{x:goal.x,y:goal.y,walk:false,dir:0})
  }
  errands.set(o,{day,slot,path:pathTo(goal.x,goal.y,o,o.zone),parking:box?.x,car:s.car})
 }
}
function walkRounds(dt){
 const d=district()
 if(!d.people.length)return
 const e=errands.get(d.people[0])
 const box=carHere()?vehicleBounds(vehicleStop):null
 if(!e||e.slot!==cycleSlot()||e.day!==date()||e.parking!==box?.x||e.car!==s.car)planRounds(d,box,reduce.matches)
 for(const o of d.people){
  const {path}=errands.get(o)
  o.walk=false
  if(!path.length||destination===o||distance(o,local())<84){o.dir=0;continue}
  const [x,y]=path[0],dx=x-o.x,dy=y-o.y,r=Math.hypot(dx,dy),step=dt*(85+o.i*4)
  o.dir=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):dy>0?0:2
  if(r<=step){o.x=x;o.y=y;path.shift()}
  else{o.x+=dx*step/r;o.y+=dy*step/r}
  o.walk=true
 }
}

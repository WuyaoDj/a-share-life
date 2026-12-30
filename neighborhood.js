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
 tangyan:['100 690 和车友吃宵夜','1190 460 试车','1130 460 修机车','190 690 吃烤串','1340 460 取配件','1100 460 打游戏','270 690 等车友'],
 mengqiu:['1150 460 画夜景','400 460 画晨雾','1270 690 交画稿','790 460 给海报打样','1040 460 扫描画稿','320 460 画剧场','1420 690 整理速写本'],
 uncle:['220 410 回家听戏','610 410 营业部泡茶','700 410 看大屏','1170 410 排队买面','650 410 找股友','620 580 长椅下棋','220 410 回家听戏'],
 k:['1380 930 剪视频','1260 520 拍早市','900 410 拍开盘','1340 510 吃午饭','780 580 录盘中点评','1180 950 直播复盘','1380 930 剪视频'],
 wang:['870 590 想明天的盘','900 590 练擂台','880 590 守擂','1220 570 饭后散步','910 590 守擂','850 590 摆夜擂','870 590 收摊'],
 zhou:['380 940 清点退件','380 940 分拣快递','690 940 送货','400 950 回站吃饭','150 420 送快递','370 940 晚班交接','380 940 清点退件'],
 lin:['1080 950 通宵修程序','1070 950 买咖啡','1200 950 远程办公','830 940 买盒饭','1130 950 写程序','720 930 顺路买菜','1080 950 通宵修程序'],
 rain:['350 420 收相机','950 950 拍晨光','350 420 网点上班','1030 580 拍老街','350 420 网点值班','1360 940 洗照片','350 420 收相机'],
 lan:['1200 410 试新菜','1170 410 开火熬汤','1330 410 备料','1320 410 午市出餐','820 930 买调味料','1210 410 晚市出餐','1200 410 试新菜'],
 landlord:['130 420 守夜','150 420 晒被子','160 580 巡水表','160 410 做午饭','280 580 择菜','180 420 等房客','130 420 守夜'],
 captain:['400 700 巡夜','350 470 开早班船','480 700 收缆绳','670 460 吃江鲜','360 470 查船票','900 730 看潮水','400 700 巡夜'],
 analyst:['1200 460 校对讲稿','630 460 布置会场','890 460 主持路演','310 680 约人喝咖啡','690 470 开会','870 960 广场散步','1200 460 校对讲稿'],
 chen:['380 480 看海外市场','940 960 晨跑','360 480 开晨会','1190 460 见客户','940 480 听路演','320 470 开复盘会','380 480 看海外市场']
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
 if(r.rebuilding&&k===5)slot=['420 960 驿站兼职','860 460 小馆兼职','1190 960 地铁口兼职','260 690 烧烤摊帮工'][o.zone]
 else if(r.stage===2&&[0,5,6].includes(k)){
  slot=({zhou:'110 580 回家陪阿敏',lin:'340 580 回新家',lan:'1350 520 深夜面摊',captain:'1160 720 江边新家',wang:'500 590 新家楼下',analyst:'370 480 陪小陆散步'})[o.id]||slot
 }
 const [x,y,task]=slot.split(' ')
 return {x:+x,y:+y,task}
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
  outer:for(let radius=0;radius<=1536;radius+=10)for(const side of [1,-1]){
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
 if(!e||e.slot!==cycleSlot()||e.day!==date()||e.parking!==vehicleStop.x||e.car!==s.car)planRounds(d,vehicleBounds(vehicleStop),reduce.matches)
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

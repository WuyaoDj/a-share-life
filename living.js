'use strict'
// IDs 0–3 are shared with the original saves. Vehicle 4 is the scooter.
const upkeep=[0,15,10,55,3,110,220]
const carOrder=[0,4,1,2,3,5,6]
const carIcons=['cycle','sedan','electric','luxury','bike','sports','limousine']
const houseIcons=['block','house','tower','tower','tower','villa']
const homeFeatures=['老街霓虹 · 月底省着花','南向阳台 · 独立厨房','两居室 · 城市书房','沿江落地窗 · 观景酒柜','云端夜景 · 专属交易室','花园泳池 · 私人车库']
const canRide=()=>s.car!==0&&s.car!==4
const basis=type=>s.basis?.[type]??(type==='house'?homes:cars)[s[type]][1]
function migrateHome(){
 if(!s.basis)s.basis={house:[0,180000,560000,1800000][s.house],car:[0,32000,128000,420000][s.car]}
}
const tradingComputer=9
const decor=[
 ['窗边绿植',68,24,14,'浇水后心情 +4'],
 ['橘子的猫爬架',399,32,18,'橘子会跳上去，摸猫额外心情 +5'],
 ['人体工学椅',1299,30,20,'接单写代码少消耗 8 精力'],
 ['云朵双人床',3999,58,30,'午睡额外恢复 15 精力'],
 ['双屏看盘桌',6888,56,18,'同时跟踪两只股票'],
 ['真皮沙发',12800,58,20,'躺一会儿，精力 +12'],
 ['家庭影院',28000,62,18,'放映星空电影，心情 +18'],
 ['六屏交易台',66666,72,20,'同屏看六只股票的历史走势'],
 ['招财金牛',188888,36,16,'摸牛角，心情 +10，股价随缘'],
 ['交易电脑',1999,60,22,'摆放后可在家买卖股票']
]
const roomState=()=>s.flat??={owned:{},used:{},x:192,y:156,dir:0}
const placed=id=>s.flat?.owned[id]?.x!=null
const canPlaceOrder=()=>hasTradingPhone()||(!s.journey?.town?.outside&&(s.atHall||placed(tradingComputer)))
const tradeLocationHint='可前往证券营业部，或在家摆放交易电脑。购买爱疯duo手机后，在哪里都能下单。'
const energyCost=id=>jobs[id][1]-(id===4&&placed(2)?8:0)
function footprint(item){
 const [,,w,h]=decor[item.id]
 return item.rot%2?[h,w]:[w,h]
}
function roomBases(owned){
 const furniture=[
  {id:-1,x:44,y:110,w:56,h:24,label:'午睡'},
  {id:-3,x:20,y:176,w:28,h:14,label:'出门逛街'}
 ]
 return furniture.concat(Object.values(owned).filter(o=>o.x!=null).map(o=>{
  const [w,h]=footprint(o)
  return {...o,w,h,label:decor[o.id][0]}
 }))
}
function fits(item){
 const [w,h]=footprint(item),{x,y}=item
 if(x-w/2<8||x+w/2>376||y-h/2<93||y+h/2>208)return false
 return roomBases(roomState().owned).every(o=>item.id===o.id||Math.abs(o.x-x)>=(o.w+w)/2+4||Math.abs(o.y-y)>=(o.h+h)/2+4)
}
function findSpace(id,rot=0){
 for(let y=108;y<=198;y+=6)for(let x=18;x<=366;x+=6){
  const o={id,x,y,rot}
  if(fits(o))return o
 }
 return {id,x:null,y:null,rot}
}
function arrange(item){
 if(!roomState().owned[item.id]||item.x!=null&&!fits(item))return false
 roomState().owned[item.id]={...item}
 roomState().cover=true
 return true
}
function furnish(id,sell=false){
 const [name,price]=decor[id],flat=roomState()
 if(sell){
  if(!flat.owned[id])return '没有这件家具'
  delete flat.owned[id]
  const refund=Math.floor(price*.6)
  spend(-refund)
  log('生活','二手转卖'+name+'，收回 '+refund+' 元。')
  say('少了一件家具，橘子倒是有地方打滚了。')
 }else{
  if(flat.owned[id])return '已经买过了'
  if(s.cash<price)return '可用现金不足'
  spend(price)
  flat.owned[id]=findSpace(id)
  flat.cover=true
  adjust(0,0,5)
  say(['终于有一抹不吓人的绿色了。','橘子比我先住上了复式。','腰先回本了。','今晚就不做翻倍的梦了。','左边看盘，右边看猫。','周末就窝在这儿。','今晚不看K线，看星星。','六块屏幕，六倍的心跳。','牛来了，真的。','以后在家就能下单了。'][id])
  log('生活','买下'+name+'，花费 '+price+' 元。')
  purchaseNote('decor',id,price)
 }
}
function useDecor(id){
 if(!placed(id))return '先把家具摆进房间。'
 if(id===3)return rest()||'睡得真香！精力 +60，健康 +4，心情 +10。'
 if(id===1)return pet()||'橘子睡着了。'
 if(id===2)return '坐下松松肩。接单写代码只消耗 34 精力。'
 const flat=roomState()
 if(flat.used[id]===date())return '今天用过啦，明天再来。'
 flat.used[id]=date()
 const [e,m,text]={
  0:[0,4,'新叶子冒出来了！心情 +4'],
  5:[12,0,'刷完股吧打个盹，精力 +12'],
  6:[0,18,'橘子也在看流星。心情 +18'],
  8:[0,10,'牛角都摸亮了。心情 +10']
 }[id]
 adjust(e,0,m);say(text);log('生活',text)
 return text
}
// Frames store scene state, never image data or future quotes.
function homeFrame(){
 const flat=roomState()
 return {house:s.house,car:s.car,date:date(),age:age(),cash:s.cash,worth:worth(),days:civilDays(),jobs:s.worked,
  minute:s.intraday?minuteOfDay():null,withId:s.life?.family.partner,married:s.life?.family.married,child:s.life?.family.child,
  desk:s.life?deskSnapshot():undefined,look:s.life?wearing():undefined,hat:journey().hat,weather:interior(),green:quote(0).change<0,owned:Object.values(flat.owned).map(o=>({...o})),
  x:flat.x,y:flat.y,dir:flat.dir}
}
function memory(title,note,tag='',kind='home'){
 const photos=s.photos??=[]
 if(tag&&photos.some(f=>f.tag===tag))return
 const pic={...homeFrame(),title,note,tag,kind}
 photos.push(pic)
 if(photos.length>80)photos.splice(photos.findIndex(f=>!f.tag),1)
 return pic
}
function milestones(){
 if(!s.photos)memory(days()===1?'初到上海':'此刻的上海','窗边一张床，一只叫橘子的猫。','start')
 if(s.trades===1)memory('第一笔成交',stocks[s.stock].name+'，从今天起我也是股民了。','trade')
 if(s.worked===1)memory('第一份工','靠自己的手，挣回一点本金。','job')
 if(s.pnl<=-3000)memory('一天亏掉一个月工资','今日证券盈亏 '+signed(s.pnl)+' 元。','loss')
 if(s.profit<=-s.fund*.5)s.drawdown=true
 if(s.drawdown&&s.profit>=0)memory('东山再起','从亏掉半数本金到回本，今天想吃顿好的。','back')
 if(s.high>=1000000)memory('百万身家','我把账户上的零，数了三遍。','million')
 if(s.ended)memory('合上电脑的那天',s.ended,'last')
}
function purchaseNote(type,id,paid,old=0){
 const house=type==='house',car=type==='car',item=(house?homes:car?cars:decor)[id]
 const first=type==='decor'?'firstDecor':id?'first'+type:'sold'+type
 const fresh=!s.photos?.some(f=>f.tag===first)&&(!old||!id)
 const downgrade=type!=='decor'&&id&&paid<0
 const title=downgrade?(house?'换个小家，轻装上阵':'换辆车，重新出发'):type==='decor'?'添置'+item[0]:!id?(house?'搬回出租屋':'车库空了'):fresh?(house?'人生第一套房':'我的第一辆车'):'换上'+item[0]
 const note=downgrade?'家当少了点，日子还是自己的。':type==='decor'?s.speech:!id?'账户有起伏，橘子还在。':house?(fresh?'妈，我在上海有家了。':'新家的第一盏灯，给橘子留着。'):id===4?'从今天起，外卖能多跑几单。':'第一次握住方向盘，路好像宽了一点。'
 const frame=memory(title,note,fresh?first:'',car?'car':'home')
 Object.assign(frame,{item:item[0],paid,type,id,old})
 if(type!=='decor'){
  if(house)roomState().cover=true
  if(car&&s.journey?.town){
   const town=s.journey.town
   if(town.zone)returnToStreet(town)
   else{
    delete town.parking;delete town.parkZone
    if(canRide()&&carDistance(town)<34)Object.assign(town,besideVehicle(vehicleStop))
   }
  }
 }
 if(paid>0&&(type!=='decor'||paid>=1000))linkSale(frame)
 return frame
}
// Allocate each sold lot at most once. This is a comparison, not a claim about funding.
function linkSale(frame){
 let budget=frame.paid
 const lots=[]
 for(let i=journey().records.length-1;i>=0&&budget>.01;i--){
  const r=journey().records[i]
  if(utcDate(date())-utcDate(r.date)>7*86400000)break
  if(!r.sell)continue
  const gross=r.qty*r.price,net=round2(gross-fee(gross,true))
  const used=Math.min(budget,round2(net-(r.allocated||0)))
  if(used<=0)continue
  lots.push({id:r.id,date:r.date,base:used,shares:r.qty*used/net})
  r.allocated=round2((r.allocated||0)+used);budget=round2(budget-used)
 }
 if(!lots.length)return
 const slips=s.slips??=[]
 slips.unshift({day:frame.date,name:frame.item,base:round2(frame.paid-budget),lots})
 if(slips.length>50)slips.pop()
}
function alternateValue(slip,asOf=date()){
 let value=0
 for(const lot of slip.lots){
  const item=stocks[lot.id],q=quote(lot.id,asOf)
  let qty=lot.shares
  for(let k=quote(lot.id,lot.date).end;k<q.end;k++){
   if(!item.rows[k][6])continue
   const [cash,split]=bonus(item.rows[k])
   value+=cash*qty;qty*=1+split
  }
  value+=q.price*qty
 }
 return round2(value)
}
function settleSlips(){
 for(const slip of s.slips||[]){
  if(slip.value!=null||utcDate(date())-utcDate(slip.day)<90*86400000)continue
  slip.value=alternateValue(slip);slip.end=date()
  if(!s.quietSlips){
   const text=slip.name+' · 如果没卖，那笔股票现在值 '+fmt(slip.value)+' 元。'
   log('生活',text)
   memory(slip.value>slip.base?'卖飞了，但我用上了':'这次花钱躲过一劫',text)
   s.reviewReady=true
  }
 }
}

const annexNames=['','阳台厨房','独立书房','江景露台','云端影音室','泳池花园']
const annexActions=['','煮碗面','读书','看江景','看电影','游泳']
function annexObjects(n){
 return [
  {id:-3,x:20,y:176,w:28,h:14,label:'回到客厅'},
  {id:-5,x:88,y:124,w:76,h:40,label:annexActions[n]},
  {id:-6,x:313,y:122,w:86,h:48,label:['','花圃','看盘桌','酒柜','六屏交易台','私人车库'][n]}
 ]
}
function useAnnex(){
 const flat=roomState()
 if(flat.leisure===date())return '今天已经享受过这段闲暇了。'
 flat.leisure=date()
 const [e,h,m]=[[0,0,0],[12,0,2],[8,0,8],[8,2,12],[10,2,15],[16,6,15]][s.house]
 adjust(e,h,m)
 if(s.house===1)feed(42)
 const text=annexActions[s.house]+(s.house===1?' · 饱腹 +42':'')+' · 精力 +'+e+(h?'，健康 +'+h:'')+'，心情 +'+m
 log('生活',text)
 const pic=memory(annexNames[s.house]+'的一天',text,'relax'+s.house,'annex')
 if(pic)Object.assign(pic,flat.annex||{})
 return text
}

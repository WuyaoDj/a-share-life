'use strict'
// Paper accounts have their own cash and inventory. Nobody reads a later bar.
const neighbors={
 qinshu:['稳健派',.3,16,'忙完这阵，留半小时给自己松松肩吧。','一起分装药草'],
 luyao:['科技爱好者',.6,7,'昨晚修了八台电脑，最难修的还是我的持仓。','帮忙换键帽'],
 fangyuan:['耐心布局',.35,21,'一盘棋还长，别急着抢这一步。','陪她摆残局'],
 atan:['落袋为安',.42,9,'我喜欢收摊数现金，听着硬币响就踏实。','帮忙穿烤串'],
 bailu:['慢品长线',.28,22,'泡茶看火候，我的股票也得慢慢等。','整理茶具'],
 suwan:['慢慢攒戏票',.32,17,'一出戏得磨上好几年，我挑股票也没那么着急。','帮忙对戏'],
 yening:['趋势派',.68,6,'橱窗一周换一次。我的自选股也差不多。','给新款挑面料'],
 liman:['分批落袋',.48,10,'唱完最后一首就收工。可这止盈啊，我还在练。','帮忙调话筒'],
 shenzhi:['小额定投',.25,22,'每天卖完花，我就往开店的信封里塞一点。','一起扎花束'],
 tangyan:['逆向选股',.72,9,'发动机响了得先查毛病。股价跌了也一样。','一起换轮胎'],
 mengqiu:['长线观察',.39,28,'我把每次下单的心情画成了小人，攒了满满一本。','为画稿选配色'],
 uncle:['十年老茶客',.55,12,'只要菜市场还开门，日子就过得下去。','老茶馆续杯'],
 k:['追逐热点',.82,3,'视频标题想好了，就差收盘那张截图。','拍一期复盘'],
 wang:['满仓派',.98,5,'仓位不到九成，我都不好意思叫自己老王。','切磋看盘'],
 zhou:['攒钱买车',.24,18,'跑完最后一单，也给自己带份热饭。','一起整理包裹'],
 lin:['数据派',.66,7,'昨天的程序跑了一夜，早上发现没插电。','修好旧电脑'],
 captain:['收息养老',.32,24,'浪头再大，也得按钟点开船。','一起收缆绳'],
 analyst:['分散风险',.45,8,'看着人多的地方，我习惯先退半步。','听一场路演'],
 rain:['稳稳存钱',.22,20,'照片要洗出来，日子才有重量。','洗一张街景照片'],
 lan:['长期持有',.7,15,'准备攒点钱，在巷子口开自己的面馆。','试吃新菜单'],
 landlord:['精打细算',.48,10,'上次听小王说要翻倍，结果是物业费。','替她修水管'],
 chen:['择时换仓',.93,4,'会所的灯还亮着，有人等着听我解释。','听他聊创业']
}
function residentPick(o,turn){
 const seed=(o.i+3)*37+o.zone*73+turn*17
 for(let j=0;j<stocks.length-1;j++){
  const id=1+(seed+j)%(stocks.length-1),q=quote(id)
  if(q.open&&q.price>0&&q.price<400)return id
 }
 return 0
}
function residentBuy(o,r){
 const id=residentPick(o,r.turn++)
 if(!id)return
 const price=quote(id).price
 const qty=Math.floor(r.cash*neighbors[o.id][1]/(price*100))*100
 if(!qty)return
 const amount=round2(price*qty)
 r.stock=id;r.qty=qty;r.day=date();r.cash=round2(r.cash-amount-fee(amount,false))
}
function residentValue(r){
 return round2(r.cash+(r.stock?quote(r.stock).price*r.qty:0))
}
function makeResidents(){
 for(const o of people){
  if(s.life.friends[o.id])continue
  const amount=o.id==='chen'?500000:o.id==='zhou'?25000:100000
  const r=s.life.friends[o.id]={base:amount,cash:amount,stock:0,qty:0,turn:0,last:amount,personal:0}
  if(canTradeNow())residentBuy(o,r)
 }
}
function distributeResidents(){
 for(const r of Object.values(s.life.friends)){
  if(!r.stock)continue
  const q=quote(r.stock)
  if(q.open&&q.r[6]){
   const [div,extra]=bonus(q.r)
   r.cash=round2(r.cash+r.qty*div);r.qty+=Math.round(r.qty*extra)
  }
 }
}
function residentStatus(r){
 const ratio=residentValue(r)/r.base
 return ratio<.6?'暂停交易，靠接单攒钱':ratio<.83?'开始做兼职':ratio>1.5?'换了新车':ratio>1.2?'请客的日子多了':'照常上班'
}
function settleResidents(){
 const l=s.life
 for(const o of people){
  const r=l.friends[o.id],q=r.stock?quote(r.stock):null
  const now=residentValue(r),change=round2(now-r.last)
  const due=(days()+o.i)%neighbors[o.id][2]===0||now<r.base*.6
  let trade=''
  if(q?.open&&due&&r.day!==date()){
   const amount=round2(q.price*r.qty)
   trade='出掉了'+stocks[r.stock].name+'。'
   r.cash=round2(r.cash+amount-fee(amount,true));r.stock=0;r.qty=0
  }
  if(!r.stock&&r.cash>=r.base*.6)residentBuy(o,r)
  if(now<r.base*.83){r.cash=round2(r.cash+170);r.personal+=170}
  if(Math.abs(change)>=r.base*.035||trade||o===people[days()%people.length]){
   const msg=change<0?'今天这碗面不加浇头了。':change>0?'今天我买单。':'空仓的一天，睡得很香。'
   l.posts.unshift({id:o.id,day:date(),text:trade+'收盘前账户变动 '+signed(change)+' 元。'+msg})
  }
  r.last=residentValue(r)
 }
 l.posts.length=Math.min(l.posts.length,45)
}
function helpNeighbor(id){
 const r=s.life.friends[id]
 if(!r||r.helpDay===date()||s.energy<9)return false
 if(r.street.stage<2&&!r.street.rebuilding)r.street.saved+=r.street.daily/2
 r.helpDay=date();adjust(-9,0,6);bond(id);temperament(3,'陪'+here(id).name+'聊了一会儿')
 if(id==='zhou')stockSupplies(2)
 else if(id==='landlord')earn(55)
 else if(id==='lin')adjust(10)
 else if(id==='chen'&&local().bond[id]>=3)earn(180)
 else earn(28)
 log('际遇',here(id).name+' · '+neighbors[id][4]+'，交情加深。')
 return true
}
const romances={
 rain:['小雨','银行职员，周末扛着旧相机找老上海。','我最喜欢傍晚六点，街灯亮了，窗户也亮了。','我想留一笔不碰股票的钱。你会怎么做？','每份工资先存一点','先赚够钱再说',0],
 lan:['阿岚','面馆主厨，正在试第十九种葱油配方。','赶早市买菜，收摊了才有时间看看江。','我想试着开自己的小店。你会选哪条街？','选租金最贵的那条','去老街摆几天摊试试',1]
}
const outingsTogether=()=>[
 ['沿街散步',0,8,8,'等红灯的时候，我们约好不看手机。','pin'],
 ['分享一碗黄鱼面',streetPrices().meals[1],8,13,'面端上来的时候，多了一双筷子。','ramen'],
 ['滨江路看日落',96,12,16,'我们坐在堤岸上，一直等到最后一班船。','sedan'],
 ['在家看场电影',28,4,13,'片子放到一半，橘子已经睡在中间了。','house']
]
function meetPartner(id){
 if(!romances[id])return
 const dates=s.life.dates
 if(!dates[id]){
  dates[id]={affinity:8,count:0,answer:null,last:0}
  note('在石库门认识了'+here(id).name+'。')
 }
 return dates[id]
}
function together(id,k){
 const r=s.life.dates[id],F=s.life.family,option=outingsTogether()[k]
 if(!r||!option||r.last===date()||F.partner&&F.partner!==id)return '今天不方便，再约个时间吧。'
 const [title,cost,energy,points,text]=option
 if(cost>s.cash&&cost>0||s.energy<energy)return '现金或精力不够，试试散步。'
 if((k===2&&!s.car)||(k===3&&!s.house&&!placed(6)))return '还没准备好这次约会。'
 const kept=F.appointment===dayNumber()&&minuteOfDay()>=1080
 if(F.appointment===dayNumber()&&!kept)return '约好的是今天 18:00 以后。'
 if(k===1)feed(32)
 spend(cost);adjust(-energy,0,12);temperament(6,'和'+here(id).name+title)
 r.last=date();r.count++;bond(id)
 r.affinity=clamp(r.affinity+points+(id==='rain'&&k===2||id==='lan'&&k===1?4:0)+(kept?10:0))
 if(kept){F.appointment=0;F.missed=false}
 if(F.dream?.left){
  F.dream.left--
  if(!F.dream.left)dreamOpens()
 }
 const pic=memory((kept?'如约而至 · ':'')+title,text,'','together')
 pic.withId=id;pic.scene=k
 log('生活',here(id).name+' · '+title+'，亲密度 '+r.affinity)
}
function heartAnswer(id,pick){
 const r=s.life.dates[id],F=s.life.family
 if(!r||r.answer!==null||r.count<1||![0,1].includes(pick)||F.partner&&F.partner!==id)return false
 r.answer=pick;r.affinity=clamp(r.affinity+(pick===romances[id][6]?12:4))
 if(pick===romances[id][6])temperament(4,'聊到了一起')
 return true
}
function commitRelationship(id){
 const F=s.life.family,r=s.life.dates[id]
 if(!r||F.partner||r.affinity<40||r.count<2)return false
 F.partner=id;F.started=date()
 note('从今天起，和'+here(id).name+'一起走。','成就')
 memory('两个人的晚风','今天没看尾盘，我有更重要的事。','love','together')
 return true
}
function marry(party){
 const F=s.life.family,r=s.life.dates[F.partner],cost=party?12888:520
 if(!r||F.married||r.affinity<75||r.count<5||s.cash<cost)return false
 spend(cost);F.married=date();F.budget='time';r.affinity=100
 adjust(0,6,party?40:25);temperament(18,'成家了')
 const title=party?'弄堂里的喜酒':'两本红证，一碗长寿面'
 note('和'+here(F.partner).name+'结婚了。','成就')
 memory(title,'有了新的家，今天的账单是 '+priceTag(cost)+'。','married','together')
 roomState().cover=true
 return true
}
function familyChoice(key){
 const F=s.life.family
 if(key==='support'){
  F.support=!F.support
  if(F.support)F.next=dayNumber()+30
  log('生活',F.support?'每 30 天给爸妈寄 ¥600。':'暂停定期汇款。')
 }else if(key==='visit'&&F.seen!==date()&&s.energy>=10){
  F.seen=date();feed(45);adjust(-10,3,10);temperament(6,'和爸妈聊家常')
  log('生活','爸妈说，想家了就回家吃饭。')
 }else if(key==='plan'&&F.partner&&!F.appointment){
  F.appointment=dayNumber()+1;note('约好了明晚 18:00，一起散步。')
 }else if(key==='cancel'&&F.appointment){
  F.appointment=0;log('生活','提前商量好了改天再聚。')
 }else if(key==='child'&&F.married&&!F.child&&date()!==F.married&&s.cash>=3000){
  spend(3000);F.child=date();F.school='local'
  note('家里多了一双小鞋。孩子的小名叫小禾。','成就')
  memory('小禾回家了','橘子轻手轻脚，从此我们是一家人。','child','together')
 }else if(F.married&&['time','save'].includes(key)){
  F.budget=key
 }else if(F.child&&['local','art'].includes(key)){
  F.school=key
 }else return false
 return true
}

'use strict'
// Prices in the snapshot are in fen. All cash flows are rounded to cents.
const round2=n=>Math.round(n*100)/100, clamp=n=>Math.max(0,Math.min(100,Math.round(n)))
const fmt=(n,d=2)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const signed=(v,d=2)=>(v>0?'+':'')+fmt(v,d)
const dateStr=d=>String(d).replace(/(....)(..)(..)/,'$1.$2.$3')
const calendar=HISTORY[0][2].map(r=>r[0])
// Keep the quote series reproducible across reloads and independent of gameplay RNG.
function simulatedRows(code,start){
 let seed=Number(code.slice(2))
 function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 const rows=[]
 const beta=.5+random()*.7,volatility=.015+random()*.025
 let price=600+Math.floor(random()*2600)
 let previousIndex=HISTORY[0][2][0][2]
 for(const [day,,index] of HISTORY[0][2]){
  const marketMove=index/previousIndex-1
  previousIndex=index
  if(day<start)continue
  const move=beta*marketMove+(random()+random()+random()-1.5)*volatility+.0003
  const cap=code.startsWith('sz30')&&day>=20200824 ? .2 : .1
  const bounded=value=>Math.max(1,Math.round(price*Math.max(1-cap,Math.min(1+cap,value))))
  const open=bounded(1+(random()-.5)*volatility*.6)
  const close=bounded(1+move)
  const high=bounded(Math.max(open,close)/price+random()*volatility*.6)
  const low=bounded(Math.min(open,close)/price-random()*volatility*.6)
  const volume=Math.round((50000+random()*300000)*(1+Math.abs(move)*10))
  rows.push([day,open,close,high,low,volume])
  price=close
 }
 return rows
}
const historyByCode=new Map(HISTORY.map(([code,,rows])=>[code,rows]))
const stocks=[{code:'000001',name:'上证指数',rows:HISTORY[0][2]}]
// Old saves used a deterministic simulated series for IDs 21–50. Keep it for
// the entire life, including any open trades and pending story challenges.
for(const [ticker,realName,name,start] of STOCK_CATALOG){
 const history=historyByCode.get(ticker),id=stocks.length
 let legacy
 stocks.push({code:ticker.slice(2),realName,name,
  get simulated(){return !s.historicalQuotes&&id>=21&&id<=50},
  get rows(){
   if(!this.simulated)return history
   return legacy??=simulatedRows(ticker,start)
  }
 })
}
const homes=[['出租屋',0,0],['郊区一居室',180000,1],['市区两居室',580000,2],['黄浦江景房',1680000,4],['陆家嘴大平层',5800000,6],['独栋别墅',16880000,8]]
const cars=[['共享单车',0,0],['二手桑塔纳',32000,90],['国产新能源',128000,180],['宝马五系',428000,250],['小电驴',2800,0],['保时捷 911',1580000,390],['劳斯莱斯',6600000,620]]
const jobs=[
 ['送外卖',32,148,205,-2,'面馆取双单，先给哪位街坊送由你定。'],
 ['跑滴滴',36,240,320,-3,'开车接客，绕道取行李，再跨区送达。'],
 ['便利店值班',22,90,130,1,'盘点缺货，驿站取货，上架后交给顾客。'],
 ['工地搬砖',52,235,300,-6,'扛砖修台阶、砌矮墙，找小周验收。'],
 ['接单写代码',42,310,460,-4,'找小林接单，查日志、改代码、上门部署。'],
 ['家教辅导',28,180,260,2,'带小宇逛店认价、学找零，再送他回家。']
]
const goods=[
 ['泡面加蛋',12,18,0,-2,0,'精力 +18，心情 -2'],
 ['一份热盖饭',32,28,2,3,0,'精力 +28，健康 +2，心情 +3'],
 ['一周生活必需品',168,0,0,0,7,'饭团 ×7，日用品抵扣 7 天生活费'],
 ['自热小火锅',168,18,0,24,0,'精力 +18，心情 +24'],
 ['社区门诊',350,0,28,0,0,'健康 +28'],
 ['程序设计课',2600,0,0,6,0,'学会一门手艺，解锁接单写代码']
]
const choices=[
 ['同学聚会','群里有人晒了收益截图，大家约在火锅店聊聊。',['请大家吃饭',-360,16,0],['回家看盘',0,-3,0]],
 ['体检通知','连续盯盘，肩膀越来越僵。楼下诊所推出体检套餐。',['做一次体检',-260,3,16],['去公园走走',0,4,2]],
 ['电话那头','家里人问你最近怎么样。你看着浮动盈亏，犹豫了。',['买张票回家',-450,20,6],['视频聊聊',0,5,0]],
 ['意外的邀约','朋友开了家咖啡店，缺个人帮忙搬货。',['去帮忙',480,-3,-3],['喝杯咖啡',-20,7,0]],
 ['橘猫的体重','橘子又胖了半斤。它盯着你手里的小鱼干。',['买个猫爬架',-199,12,0],['陪它跑一圈',0,3,4]],
 ['窗外的世界','窗外的晚霞比今天的 K 线好看多了。',['来场短途旅行',-1200,32,10],['江边散步',0,5,2]],
 ['绿得发亮的一天','大盘单日跌超 5%。群里一下午没人说话，最后有人问，今晚有谁一起去跑单？',['一起顶个晚班',190,-4,-4],['陪橘子晒太阳',0,6,1]],
 ['久违的大涨','今天持仓涨了至少 5%。你第一个念头，竟然是把购物车里放了半年的那双鞋买了。',['买双新鞋',-420,22,0],['截个图留念',0,4,0]],
 ['一周年的账单','开户整整一年。房租、饭钱、交易费，终于挤满了第一本记账簿。',['请家人来上海',-1200,26,5],['给家里寄张明信片',0,6,0]],
 ['第五年的选择','五年前你说赚够就走。今天，朋友把你拉进了一个徒步群，出发时间是周一早上。',['报名去山里',-860,25,20],['去江边晨跑',0,4,5]],
 ['十年老股民','刚开户那天的交割单已经泛黄。橘子打了个哈欠，跳上你的膝盖。',['拍一组纪念照',-660,30,0],['写封信给十年后的我',0,10,2]],
 ['迟到的房租','银行卡余额变成负数。房东发来一条语音，你把它听了三遍。',['接下通宵搬家单',550,-8,-7],['把闲置的旧手机卖掉',360,0,0]],
 ['第一次大亏','一天亏去超过 5% 的持仓市值。你在计算器上按了好久，算出得送多少单外卖。',['给餐馆送夜宵',235,-5,-4],['关掉软件，早点睡',0,8,5]]
]
const adventureDates=calendar.filter(day=>day<20200101)
function randomStart(){
 return adventureDates[Math.floor(Math.random()*adventureDates.length)]
}
function newLife(start=20150612,fund=100000,age=26){
 const day=calendar.findIndex(d=>d>=start)
 return {version:1,basis:{house:0,car:0},historicalQuotes:true,start:day,day,fund,startAge:age,cash:fund,health:100,energy:85,mood:80,stock:1,book:{},pnl:0,profit:0,high:fund,house:0,car:0,food:0,worked:0,income:0,expenses:0,trades:0,rest:false,cat:false,shift:0,course:false,ended:'',event:null,medals:[],seed:17371,seen:[],curve:[],
 speech:'这次，我只赚一个涨停就走！',log:[[calendar[day],'生活','搬进上海的出租屋，新的生活开始了。'],[calendar[day],'账户','初始资金 '+fmt(fund,0)+' 元已到账。'],[calendar[day],'市场','开户成功，今天起我也是个股民了！']]}
}
let s=newLife()
// s.day indexes the last exchange session, even on holidays.
const date=()=>s.civilDate??calendar[s.day], days=()=>s.day-s.start+1
const marketClosed=()=>date()!==calendar[s.day]
const utcDate=d=>Date.parse(dateStr(d).replaceAll('.','-'))
const civilDays=(state=s)=>1+(utcDate(state.civilDate??calendar[state.day])-utcDate(calendar[state.start]))/86400000
const age=()=>s.startAge+Math.floor((date()-calendar[s.start])/10000)
function rnd(){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
function log(type,text){s.log.unshift([date(),type,text]);s.log.length=Math.min(s.log.length,500)}
function say(text){s.speech=text}
function bonus(row){
 const note=row?.[6]||''
 const part=key=>Number(note.match(new RegExp(key+'([0-9.]+)'))?.[1]||0)/10
 return [part('派'),part('转')+part('送')]
}
function quote(id=s.stock,d=date()){
 return quoteRows(stocks[id].rows,d)
}
function previousClose(r,p){
 if(!p)return (r?.[2]||0)/100
 const [div,split]=bonus(r)
 return round2((p[2]/100-div)/(1+split))
}
function quoteRows(a,d){
 let lo=0,hi=a.length
 while(lo<hi){let m=(lo+hi)>>1;if(a[m][0]<=d)lo=m+1;else hi=m}
 const p=a[lo-2],r=s.intraday?visibleBar(a,a[lo-1],p):a[lo-1],price=(r?.[2]||0)/100,last=previousClose(r,p)
 return {price,change:last?(price-last)/last*100:0,open:r?.[0]===d,end:lo,r}
}
const position=(id=s.stock)=>s.book[id]||{qty:0,locked:0,cost:0}
const marketValue=()=>round2(Object.keys(s.book).reduce((sum,id)=>sum+quote(id).price*s.book[id].qty,0))
const property=()=>basis('house')+basis('car')
const worth=()=>round2(s.cash+marketValue()+property()+(s.life?savings()-owed('car')-owed('house'):0))
const available=()=>position().qty-position().locked
const fee=(amount,sell)=>round2(Math.max(5,amount*.0003)+(sell?amount*.0005:0))
function orderCost(qty,sell){
 const amount=round2(quote().price*qty),f=fee(amount,sell)
 return [round2(sell?amount-f:amount+f),f]
}
function maxBuy(){
 if(!quote().price)return 0
 let n=Math.max(0,Math.floor(s.cash/(quote().price*100*1.0003)))*100
 while(n>0&&orderCost(n,false)[0]>s.cash)n-=100
 return n
}
// One preview and fill calculation. The proportional cost includes buying fees.
function orderQuote(qty,sell){
 const [cost,f]=orderCost(qty,sell),pos=position()
 const flow=sell?cost:-cost
 const realized=sell&&pos.qty?round2(cost-pos.cost*qty/pos.qty):null
 return {flow,fee:f,realized}
}
function validLot(qty,sell){
 return Number.isSafeInteger(qty)&&qty>0&&(qty%100===0||sell&&qty===available())
}
function trade(qty,sell){
 if(!canPlaceOrder())return tradeLocationHint
 const {price,open}=quote(),id=s.stock,pos=position()
 if(s.intraday&&!canTradeNow())return sessionMessage()
 if(!open||!id||price<=0)return '当前不可交易'
 if(!validLot(qty,sell))return '按 100 股下单，零股可一次卖清'
 if(sell&&qty>available())return '可卖股份不足，今天买入的股票下一交易日可卖'
 const receipt=orderQuote(qty,sell),cost=sell?receipt.flow:-receipt.flow,f=receipt.fee
 if(!sell&&cost>s.cash)return '可用现金不足，试试价格更低的股票'
 s.cash=round2(s.cash+receipt.flow)
 if(sell){
   pos.cost*=1-qty/pos.qty;pos.qty-=qty
   if(!pos.qty)delete s.book[id]
   say('卖完就不看了。真的。')
 }else{
   pos.cost+=cost;pos.qty+=qty;pos.locked+=qty;s.book[id]=pos
   say('已上车，坐等起飞！')
 }
 if(s.intraday)s.exposure=Math.max(s.exposure||0,marketValue())
 trackOrder(id,sell,qty,price,{...receipt,balance:s.cash,holding:pos.qty})
 s.pnl=round2(s.pnl-f);s.profit=round2(s.profit-f);s.trades++
 if(s.life)trackLifeOrder(id,sell,qty,price,cost,f)
 log('交易',(s.intraday?clockLabel()+' ':'')+(sell?'卖出':'买入')+stocks[id].name+' '+qty+' 股，成交价 '+fmt(price)+' 元。')
}
function adjust(energy=0,health=0,mood=0){
 s.energy=clamp(s.energy+energy);s.health=clamp(s.health+health);s.mood=clamp(s.mood+mood)
 if(s.life?.bag)checkNeeds()
}
function spend(n){s.cash=round2(s.cash-n);s.expenses=round2(s.expenses+n)}
function earn(n){s.cash=round2(s.cash+n);s.income+=n}
function jobProblem(id){
 if(id===1&&!canRide())return '需要一辆汽车'
 if(id===4&&!s.course)return '需先上编程课'
 if(s.shift>=2)return '今天已做两份工'
 if(energyCost(id)>s.energy)return '精力不足'
 if(s.life?.bag&&s.satiety<=workMeals[id])return '先吃点东西'
 if(s.life?.bag&&s.mood+jobs[id][4]<=0)return '先放松一下'
 return ''
}
function work(id,quiet=false){
 if(jobProblem(id))return 0
 const [title,cost,low,high,mood]=jobs[id]
 const wage=Math.round(low+rnd()*(high-low))+wageExtra(id)
 if(s.life?.bag)feed(-workMeals[id])
 adjust(-energyCost(id),id===3?-2:0,mood);earn(wage);s.shift++;s.worked++
 if(s.life?.bag)autoSnack()
 if(s.life)creditWork(id,wage)
 if(!quiet){log('打工',(s.life?localJob(id):title)+'，赚到 '+wage+' 元。');say(['又多了一点补仓钱！','车轮一转，黄金万两。','站了一天，腿都麻了。','砖比股票踏实。','今天的代码没有报错！','这道题他终于会举一反三了！'][id])}
 return wage
}
function shop(id,n=1){
 if(!goods[id]||s.ended||s.event!==null||n!==1&&!(n===5&&s.life?.bag&&stockedGoods[id]))return '商品已变化'
 let [name,cost,e,h,m,f]=goods[id]
 if(s.life)cost=priceToday(cost)*n
 if(s.cash<cost)return '现金不够，先去打工吧'
 if(id===5&&s.course)return '已学会编程'
 if(id===5)s.course=true
 spend(cost)
 if(s.life?.bag&&id<4){
  if(f)stockSupplies(f)
  else storeItem(stockedGoods[id],n)
  log('生活',name+' ×'+n+' 放进背包，花费 '+priceTag(cost)+'。')
  return
 }
 adjust(e,h,m);s.food+=f
 log('生活',name+'，花费 '+cost+' 元。');say(['又是熟悉的味道。','吃饱才有力气看盘。','家里有粮，心里不慌。','快乐比涨停更难得！','身体才是本钱。','从今天开始接单！'][id])
}
function changeAsset(type,id,borrow=false){
 if(!['house','car'].includes(type)||!Number.isInteger(id))return '无效的换购'
 if(type==='car'&&s.life?.duty?.vehicle)return '请先暂停工作并停车'
 if(type==='car'&&!id&&s.life?.duty?.id===0&&s.life.duty.trip?.to)return '尚有跨区配送单，请先完成或放弃'
 const items=type==='car'?cars:homes,old=s[type],original=basis(type)
 if(!items[id]||old===id)return '无法换购'
 const plan=s.life?loanOffer(type,id,borrow):null
 const refund=round2(original*.85),pay=plan?plan.payment:round2(items[id][1]-refund)
 if(pay>0&&pay>round2(s.cash+(plan?savings():0)))return '可用现金不足'
 if(plan)acquireAsset(type,id,plan)
 s.cash=round2(s.cash-pay);s.expenses=round2(s.expenses+original-refund);s[type]=id;s.basis[type]=items[id][1]
 adjust(0,0,id?20:-6)
 log('生活',(id?'换成':'回到')+items[id][0]+'，现金 '+signed(-(plan?.cash??pay))+' 元'+(plan?.vault?'，家庭存款 −'+fmt(plan.vault):'')+(plan?.principal?'，贷款 '+fmt(plan.principal,0):'')+'。')
 const photo=purchaseNote(type,id,pay,old)
 if(plan)photo.receipt=plan
 say(id?(type==='car'?id===4?'以后送餐更快了！':'以后可以跑滴滴了！':'终于有自己的家了！'):'轻装上阵，再战江湖。')
}
function rest(){
 if(s.rest)return '今天已休息过了'
 const gain=placed(3)?60:45
 if(s.life)temperament(6,'午睡')
 adjust(gain,4,10);s.rest=true;log('生活','睡了个午觉，精力 +'+gain+'，健康 +4，心情 +10。');say('睡醒一看，还在震荡。')
}
function resolveEvent(i){
 const [label,delta,mood,health]=choices[s.event][i+2]
 if(delta<0&&-delta>s.cash)return '现金不足'
 if(delta>0)earn(delta);else spend(-delta)
 adjust(0,health,mood);log('际遇',label+'，心情 '+signed(mood,0)+'，健康 '+signed(health,0)+'。')
 s.event=null
}
function recordLimit(id,q){
 const threshold=stocks[id].code.startsWith('30')&&date()>=20200824?19.9:9.9
 if(q.open&&q.change>=threshold&&q.r[2]===q.r[3])
  memory('第一次抓住涨停板',stocks[id].name+' 收盘 '+signed(q.change)+'%。','limit')
}
function encounter(auto,old){
 const years=age()-s.startAge
 const drop=old?s.pnl/old:0
 const candidates=[
  [s.cash<0&&!s.house,11],[drop<=-.05,12],[quote(0).change<=-5,6],[drop>=.05,7],
  [years>=1,8],[years>=5,9],[years>=10,10]
 ]
 s.seen||=[]
 const next=candidates.find(([met,id])=>met&&!s.seen.includes(id))
 if(next){
  s.event=next[1];s.seen.push(s.event)
 }else if(days()%37===0)s.event=Math.floor(rnd()*6)
 if(s.event!==null){
  log('际遇',choices[s.event][0])
  if(auto&&resolveEvent(1))resolveEvent(0)
 }
}
function check(){
 deliverLetters()
 s.curve||=[]
 if(!s.curve.length||s.curve.at(-1)[0]!==date())s.curve.push([date(),worth()])
 else s.curve.at(-1)[1]=worth()
 s.high=Math.max(worth(),s.high)
 for(const [met,title] of [[s.trades>0,'初入股海'],[s.worked>=10,'打工达人'],[s.car,'有车一族'],[s.house,'安家上海'],[s.profit>=100000,'股市掘金'],[worth()>=1000000,'百万身家'],[s.profit<=-s.fund/2,'腰斩也要笑'],[days()>=245,'风雨一年']]){
  if(met&&!s.medals.includes(title)){s.medals.push(title);log('成就','解锁「'+title+'」')}
 }
 if(s.life?.bag)checkNeeds()
 if(!s.ended&&!s.health)s.ended='健康告急，你决定放下行情软件，回老家养身体。'
 if(!s.ended&&worth()<-20000)s.ended='债务超过两万元，你告别股市，回乡重新起步。'
 if(s.ended)s.event=null
 milestones()
}
// Batch simulations count sessions. The live clock settles one calendar day per tick.
function advance(count=1,auto=false,singleDay=false){
 let i=0,cost=0,gain=0,pnl=0
 while(i<count&&!s.ended&&s.event===null){
  if(s.day>=calendar.length-1){s.ended='历史行情已走到 2025 年末。今天，你决定合上电脑，看看这些年留下了什么。';milestones();break}
  if(auto){
    const id=canRide()?1:s.course?4:0
    if((s.energy<energyCost(id)||s.mood<45||s.health<65)&&!s.rest){s.rest=true;adjust(45,4,10)}
    gain+=work(id,true)
  }
  if(s.life)startDayBook()
  const old=marketValue(),lastAge=age()
  if(s.intraday)s.clockMs=0
  const tomorrow=new Date(utcDate(date())+86400000)
  s.civilDate=Number(tomorrow.toISOString().slice(0,10).replaceAll('-',''))
  const session=s.civilDate===calendar[s.day+1]
  if(session){
   if(old>0)journey().daysHeld++
   s.day++
   i++
  }
  let distribution=0
  if(session)for(const id in s.book){
    const pos=s.book[id],q=quote(id)
    if(!s.intraday)recordLimit(id,q)
    pos.locked=0
    if(q.open&&q.r[6]){
      const [div,split]=bonus(q.r),amount=round2(pos.qty*div)
      distribution+=amount;pos.qty+=Math.round(pos.qty*split)
      log('账户',stocks[id].name+' '+q.r[6]+'，红利到账 '+fmt(amount)+' 元。')
    }
  }
  s.cash=round2(s.cash+distribution)
  s.pnl=round2(marketValue()-old+distribution);pnl+=s.pnl;s.profit=round2(s.profit+s.pnl)
  const {rent,food}=s.life?streetPrices():{rent:55,food:32}
  const charge=(s.food?0:food)+(s.house?0:rent)+upkeep[s.car]
  if(s.life?.assets.house)s.life.assets.house.savedRent+=rent
  if(s.food)s.food--
  cost+=charge;spend(charge)
  if(s.intraday)s.exposure=old
  const shock=old&&!s.intraday?Math.max(-9,Math.min(7,Math.round(100*s.pnl/old))):0
  adjust(36+homes[s.house][2]*3+(journey().mail.dad?.pick===0?10:0),(s.mood<20?-2:0)+(s.cash<0?-1:0)+(s.energy<8?-1:0),shock+(s.mood<65?2:0)+(s.cash<0?-3:0))
  s.rest=false;s.cat=false;s.shift=0
  if(s.life)newCalendarDay(session)
  if(age()>lastAge){log('生活','今天满 '+age()+' 岁了，橘子陪你过生日。');adjust(0,0,10)}
  if(!s.intraday||!session){
   if(typeof refreshRumor==='function')refreshRumor()
   settleSlips()
   if(session)encounter(auto,old)
  }
  check()
  if(singleDay)break
 }
 if(i||cost||gain){
  log('生活',(i>1?i+' 个交易日':'本期')+'生活开支 '+fmt(cost,0)+' 元。'+(gain?'打工收入 '+fmt(gain,0)+' 元。':''))
  const q=quote(0)
  if(i&&!s.intraday)log('市场','上证指数收于 '+fmt(q.price)+' 点，'+signed(q.change)+'%。')
  if(pnl&&!s.intraday)log('账户',(i>1?'这段时间':'今日')+'交易盈亏 '+signed(round2(pnl))+' 元。')
  const comments=['要不，先去送两单？','大盘在动，我心也在动。','听说楼下老王又赚了。','橘子，你觉得明天涨吗？','不急，机会总会有。']
  say(placed(7)&&Object.keys(s.book).length&&Object.keys(s.book).every(id=>quote(id).change<=-9.9)&&!marketClosed()?'六块屏幕，全绿了。':s.cash<0?'余额告急，得去挣钱了！':pnl<0?['我不看，它就没跌。','钱包瘦了，信仰还在。','今天又得加个夜班了。'][days()%3]:pnl>0?'今晚泡面加两根肠！':comments[days()%comments.length])
 }
 return i
}

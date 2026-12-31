'use strict'
// All new progress is optional in version-1 saves. Never reconstruct missing transactions.
const paths=[
 ['见习骑手','金牌骑手','调度组长','站长','骑手驿站',3600,180],
 ['快车司机','专车司机','车队队长','运营经理','沪上车队',9600,305],
 ['便利店员','领班','店长','区域经理','弄堂便利店',4200,195],
 ['搬运工','砌筑师傅','包工头','项目经理','装修工作室',7200,260],
 ['程序学徒','开发工程师','技术主管','合伙人','软件公司',12000,420],
 ['陪读助教','家教老师','主讲老师','教研组长','社区自习室',5800,210]
]
const levels=[0,3,8,16]
const rankOf=c=>levels.filter(n=>c.shifts>=n).length-1
const rankPay=id=>s.life?[0,48,128,260][rankOf(s.life.jobs[id])]:0
const owed=type=>s.life?.loans[type]?.balance||0
const savings=()=>s.life?.vault||0
const dayNumber=()=>Math.floor(utcDate(date())/86400000)
const dayFrom=n=>Number(new Date(n*86400000).toISOString().slice(0,10).replaceAll('-',''))
const yearsFrom=d=>Math.floor((date()-d)/10000)
const priceTag=n=>'¥'+fmt(n,Number.isInteger(n)?0:2)
function startChronicle(legacy=false){
 if(s.life){
  // Preserve the original career indices and append careers missing in older saves.
  while(s.life.jobs.length<paths.length)s.life.jobs.push({shifts:0,wages:0,owner:0,returns:0})
  if(!s.life.dayBook)startDayBook(true)
  makeResidents()
  startBlock()
  initBag();setupFolio()
  if(s.life.duty)migrateDuty()
  return
 }
 const base=worth()
 s.life={since:date(),legacy,base,baseProfit:s.profit,index:quote(0).price,fees:0,first:null,
  jobs:paths.map(()=>({shifts:0,wages:0,owner:0,returns:0})),wages:0,returns:0,vault:0,split:0,
  loans:{},goal:null,assets:{},mind:72,moodLog:[],felt:{},lowDays:0,redDays:0,
  friends:{},posts:[],interviews:{},dates:{},family:{support:false,partner:null,married:0,child:0},
  visits:[],notes:[],read:0}
 for(const k of ['house','car'])if(s[k])s.life.assets[k]={id:s[k],since:date(),legacy:true,km:0,revenue:0}
 startDayBook(legacy)
 initBag();makeResidents();startBlock();setupFolio()
 if(!s.ended)log('生活','沪上人生已开启。给自己定个目标，或者去认识新街坊。')
}
function note(text,kind='生活'){
 const l=s.life
 l.notes.unshift({day:date(),text});l.notes.length=Math.min(36,l.notes.length)
 l.read++;log(kind,text)
}
function temperament(points,reason){
 const l=s.life
 if(!l||!points)return
 const prior=l.mind
 l.mind=clamp(prior+points)
 if(prior===l.mind)return
 l.moodLog.unshift({day:date(),text:reason,n:l.mind-prior})
 l.moodLog.length=Math.min(l.moodLog.length,8)
}
function marketFeeling(){
 const l=s.life
 if(!l||!s.exposure)return
 const pct=100*s.pnl/s.exposure
 let title='',delta=0,speech=''
 if(s.profit<=-Math.max(100,s.fund*.02))l.underwater=true
 if(l.underwater&&s.profit>=0){
  l.underwater=false;title='终于回本了';delta=15;speech='这一天我等了好久，今晚给橘子开罐头。'
 }else{
  const limit=Object.keys(s.book).map(id=>({id,q:quote(id)})).find(({id,q})=>q.open&&Math.abs(q.change)>=(stocks[id].code.startsWith('30')&&date()>=20200824?19.9:9.9))
  if(limit){
   const up=limit.q.change>0
   title=stocks[limit.id].name+(up?'冲上涨停':'触及跌停');delta=up?7:-9
   speech=up?'快，截图留念！':'手机先放远一点。'
  }else if(Math.abs(pct)>=5){
   title=pct>0?'今天我请客':'冷静一下';delta=pct>0?5:-7
   speech=pct>0?'楼下面馆，今天加个大排！':'先去走一圈，回来再做决定。'
  }else if(Math.abs(pct)>=3){
   title=pct>0?'嘴角压不住了':'手心出汗';delta=pct>0?3:-4
   speech=pct>0?'这茶今天怎么这么香？':'涨了怕踏空，跌了怕套牢。'
  }
 }
 if(!title||l.felt[title])return
 l.felt[title]=true
 temperament(delta,title);say(speech)
 l.reaction={day:date(),minute:minuteOfDay(),title,delta}
 log('账户',clockLabel()+' · '+title+'，心态 '+signed(delta,0))
}
function trackLifeOrder(id,sell,qty,price,cost,f){
 const l=s.life
 l.fees=round2(l.fees+f)
 if(!sell){brokenWord();openFile(id)}
 if(!sell&&!l.first)l.first={id,day:date(),price,qty,cost}
 if(sell)journey().records.at(-1).net=cost
 marketFeeling()
}
// Start just before the midnight costs, so the following 15:00 snapshot
// includes rent, loan interest and business income, never yesterday's evening.
function startDayBook(partial=false){
 const l=s.life
 l.dayBook={wages:l.wages,income:s.income,expenses:s.expenses,net:worth(),partial}
}
function closeDayBook(){
 const l=s.life,b=l.dayBook
 const wages=l.wages-b.wages,other=round2(s.income-b.income-wages)
 const slip={date:date(),pnl:s.pnl,wages,other,spent:round2(s.expenses-b.expenses),
  net:round2(worth()-b.net),worth:worth(),index:quote(0).change,partial:b.partial}
 const list=l.closings??=[]
 list.unshift(slip);list.length=Math.min(list.length,20)
}
function settleChronicle(){
 const l=s.life
 if(!l||l.settled===date())return
 l.settled=date()
 closeDayBook()
 l.lowDays=s.pnl<0?l.lowDays+1:0
 l.redDays+=s.pnl>0?1:0
 if(l.lowDays>=2)temperament(-Math.min(6,l.lowDays),'连续 '+l.lowDays+' 个交易日亏损')
 const event=headlines.find(a=>a[0]===date())
 if(event)note('沪上晚报 · '+event[1],'市场')
 const F=l.family
 if(F.partner&&!F.pact&&!F.broken&&!F.loss&&!F.lossDiscussed&&s.exposure&&s.pnl<=-Math.max(500,s.exposure*.03)){
  F.loss=true;note('收盘后，'+here(F.partner).name+'问你今晚能不能一起聊聊。')
 }
 settleResidents()
}
function vaultMove(n){
 if(!Number.isFinite(n)||!n||n>0&&n>s.cash||n<0&&-n>savings())return false
 s.cash=round2(s.cash-n);s.life.vault=round2(savings()+n)
 return true
}
function creditWork(id,n,bonus=false){
 const l=s.life,c=l.jobs[id],before=rankOf(c)
 if(!bonus)c.shifts++
 c.wages+=n;l.wages+=n
 if((id===1||id===0&&s.car===4)&&l.assets.car)l.assets.car.revenue+=n
 if(l.split)vaultMove(Math.max(0,Math.min(Math.floor(n*l.split/100),s.cash)))
 if(rankOf(c)>before){
  const title='升为'+paths[id][rankOf(c)]
  note(title+'，每班额外 '+priceTag(rankPay(id))+'。','成就')
  temperament(5,title);memory(title,'做完第 '+c.shifts+' 班，我有了新的工牌。','career'+id+'-'+rankOf(c))
 }
}
function businessCost(id){
 const c=s.life.jobs[id]
 return paths[id][5]*(1+c.owner*2)
}
function expandBusiness(id){
 const c=s.life.jobs[id],cost=businessCost(id)
 if(rankOf(c)!==3||c.owner>=3||s.cash<cost)return false
 spend(cost);c.owner++
 const text=paths[id][4]+(c.owner===1?'开张了':'扩到 '+c.owner+' 家门店')
 note(text,'成就');memory(text,'从第一份工到自己的招牌。','biz'+id+c.owner)
 return true
}
function loanOffer(type,id,borrow=false){
 const car=type==='car',price=(car?cars:homes)[id][1],refund=round2(basis(type)*.85),old=owed(type)
 const principal=borrow&&(!car||id!==4)?Math.floor(Math.max(0,price-refund)*7/10):0
 const payment=round2(price-refund+old-principal),term=car?36:120
 const vault=round2(Math.min(savings(),Math.max(0,payment-Math.max(0,s.cash))))
 return {price,refund,old,principal,payment,term,vault,cash:round2(payment-vault),first:round2(round2(principal/term)+round2(principal*.003))}
}
function acquireAsset(type,id,plan){
 const l=s.life,was=l.assets[type]
 if(was){
  const duration=dayNumber()-Math.floor(utcDate(was.since)/86400000)+1
  const item=(type==='car'?cars:homes)[was.id][0]
  memory('再见，'+item,'一起走过 '+duration+' 天。'+(type==='car'?'里程 '+fmt(was.km,1)+' 公里，接单收入 '+priceTag(was.revenue)+'。':'我还记得第一次拿到这串钥匙。'),'',type)
 }
 if(plan.vault)vaultMove(-plan.vault)
 if(plan.principal)l.loans[type]={balance:plan.principal,principal:plan.principal,left:plan.term,term:plan.term,next:dayNumber()+30}
 else delete l.loans[type]
 if(id)l.assets[type]={id,since:date(),km:0,revenue:0,receipt:plan,savedRent:0}
 else delete l.assets[type]
 if(l.goal?.type===type&&l.goal.id===id){note('攒钱计划达成！'+(type==='car'?cars:homes)[id][0]+' 到手。','成就');l.goal=null}
}
function repay(type,early=false){
 const loan=s.life.loans[type]
 if(!loan||early&&s.cash<loan.balance)return false
 const principal=early||loan.left===1?loan.balance:round2(loan.principal/loan.term)
 const interest=early?0:round2(loan.balance*.003)
 s.cash=round2(s.cash-principal);spend(interest)
 loan.balance=round2(loan.balance-principal);loan.left--;loan.next+=30
 const name=type==='car'?'车贷':'房贷'
 log('账户',name+'偿还本金 '+priceTag(principal)+'，利息 '+priceTag(interest)+'。')
 if(loan.balance<=0){
  delete s.life.loans[type]
  note(name+'还清了，今晚可以睡个好觉。','成就');temperament(10,'无债一身轻')
 }
 return true
}
function newCalendarDay(session){
 const l=s.life,F=l.family,n=dayNumber()
 l.felt={};l.reaction=null
 if(l.mind<32)adjust(-12,0,-2)
 temperament(l.mind<55?3:l.mind<70?1:0,'睡了一觉')
 if(session)distributeResidents()
 blockDay()
 for(const [key,loan] of Object.entries(l.loans)){
  if(loan.next===n+1)note((key==='car'?'车贷':'房贷')+'明天扣款，记得留现金。','账户')
  if(loan.next<=n)repay(key)
 }
 for(const [id,c] of l.jobs.entries())if(c.owner){
  const take=Math.round(paths[id][6]*c.owner*(.68+((n*17+id*37)%71)/100))
  earn(take);c.returns+=take;l.returns+=take
  if(n%7===0)log('打工',paths[id][4]+'今天净收入 '+priceTag(take)+'。')
 }
 if(F.support&&n>=F.next){spend(600);F.next=n+30;temperament(4,'给爸妈寄生活费');log('生活','家用汇款 ¥600 已寄出。')}
 if(F.married){
  if(F.budget==='save')vaultMove(Math.min(35,Math.max(0,s.cash)))
  if(F.budget==='time')adjust(4,0,2)
  if(date()%10000===F.married%10000)note('今天是结婚 '+yearsFrom(F.married)+' 周年，别忘了赴约。')
 }
 if(F.child){
  const years=yearsFrom(F.child)
  if(years<18)spend(years<6?38:F.school==='art'?70:45)
  if(date()%10000===F.child%10000)note('小禾 '+years+' 岁了。'+(years===6?'放学路上多了一家画室。':years===18?'第一张独立生活的车票。':'今晚把蛋糕留给家里。'))
 }
 if(F.appointment&&n>F.appointment){
  const r=l.dates[F.partner]
  r.affinity=Math.max(0,r.affinity-10);F.appointment=0;F.missed=true
  temperament(-5,'错过约定');note('你错过了晚上的约定。对方留了一句“下次记得说一声”。')
 }
 houseDay()
 if(eraId(date())!==eraId(dayFrom(n-1)))note('新年代 · '+eras[eraId(date())][1])
}

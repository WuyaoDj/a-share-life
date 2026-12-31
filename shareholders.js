'use strict'
// Fictional neighbourhood stories. No price series, order fills or game RNG are altered here.
// [title, first letter, evidence, explanation, keepsake, sprite, alternate witness]
const fieldNotes={
 '银行':['凌晨亮着的灯','储蓄所半夜还亮着灯，爷叔说大家都在排队取钱。','两张号码纸上的日期相隔一周，序号却紧挨着。','那晚是柜员换系统的演练。排队的都是穿便装的同事。','铜制小金库','ingot','lin'],
 '证券保险':['一排空椅子','营业厅的椅子全搬走了，街坊说大客户要走。','搬家公司开的单子上，目的地只写了一个「三」。','三楼今天要开会。那些椅子明天还要原样搬回来。','老式红马甲','shirt','wang'],
 '食品消费':['消失的四十箱','仓库老陈说，一夜少了四十箱货。爷叔已经把这事传成了「全城断货」。','两张提货单都盖了红章，车牌尾号也都是 371。','同一辆车跑了两趟。四十箱货送进会场，第二天没开封的又拉了回来。','展会纪念点心','cake','zhou'],
 '电子科技':['没有芯片的样机','柜台排起长队，店员却说这批机器一台也开不了机。','机身背面有细小的「展」字，柜台下还藏着一卷透明线。','一百台全是展示模型。真机只有店长口袋里那一台。','透明电路板','laptop','lin'],
 '数字传媒':['满座的午夜场','凌晨两点的电影票卖光了，影院门口却静得出奇。','同一排座位都印着同一个企业的名字。','原来是包场送员工的福利票。散场时只走出了两个保安。','首映纪念票','camera','wang'],
 '医药健康':['蓝色冷藏箱','街口药店突然收到了二十个冷藏箱，大伙儿都在猜里面装了什么。','温度计一支没拆，箱子却贴了二十张回程单。','是试跑冷链的冰袋。小周抱怨了一路，没想到它们比货还重。','搪瓷纪念杯','coffee','zhou'],
 '电力能源':['沉默的电表','老厂房的电表突然不动了，隔壁说工人都回了老家。','门卫手里有两张电费单，户名只差一个字。','新电表装在后巷。老厂房夜班刚散，早点摊又支起来了。','迷你街灯','bolt','lin'],
 '新能源':['屋顶上的蓝光','小区屋顶一夜铺满蓝板，传闻下一站就是整个街区。','屋顶照片的右上角，露出两条没撕掉的租赁标签。','展会借屋顶演示安装。留下来的只有给路灯供电的那一小块。','太阳能风车','kite','lin'],
 '资源材料':['三艘同名货船','码头连着三天来了同名货船，群里说是三笔大单。','三张照片里船头有同一道剐痕，吃水线却一天比一天浅。','同一艘船分三次卸货。拍照的人每天都换了角度。','黄铜船锚','pin','zhou'],
 '机械军工':['夜班的轰鸣','机器厂深夜传出大动静，听说新生产线开了。','围墙外那几只木箱，印的全是十年前的编号。','老师傅们重新发动了老机器，给退休同事录一段厂歌的伴奏。','老厂齿轮','gear','lin'],
 '基建地产':['售罄的样板间','售楼处的销控表一片红，门口却连辆车都没有。','红贴纸后面露出了一角小字，上面写着「预」。','那是给看房团暂留的房源。第二天早上，红贴纸就撕了大半。','微缩洋房','house','wang'],
 '家电汽车':['只跑了一公里','商场外排了十二辆新货车。谁家的订单这么大？','跟车师傅的单子上，收货地址就在一公里外。','旧库房漏雨，样品临时搬去对街。有人把搬家当成了发货。','复古小货车','sedan','zhou']
}
const extraCases={
 '601318':['丢了两回的伞','街坊们排队登记雨伞，传说保险公司连丢伞都赔。','柜台上摆了一百把伞，伞柄上都刻着「请归还」。','原来是营业厅推出的借伞服务。爷叔那把就借了两次，还了三次。','红伞纪念章','pin','wang'],
 '000725':['纯蓝的电视墙','商场一整面电视墙突然变蓝。有人担心这批屏幕出了故障。','蓝光刚熄，所有屏幕又同时切成了红色。','老师傅正在逐色检查坏点。只有最角落那台屏幕藏了一颗亮星。','像素屏徽章','handheld','lin'],
 '002027':['电梯里的第十三秒','四台电梯同时撤了广告。老王说，是广告主跑了。','每隔十二秒，屏幕上都会出现一只橘猫的尾巴。','橘猫跳上了最后一块屏幕，拼出一整幅新海报。原来是商场想玩点花样。','橘猫广告牌','kitty','lin'],
 '600276':['没有字的说明书','药店收到了整箱奇怪的白纸，店主说那是新版说明书。','纸上有成排的小凸点，药名旁还压着一朵花。','这是给视障顾客准备的盲文样张。那朵花是方便摸到的起读标记。','花纹书签','book','zhou'],
 '600900':['一夜亮起的江岸','滨江路突然多出一排灯，有人说新电站昨晚并网了。','路边电箱没接线，灯杆下却都有小小的蓄电池。','是码头为归航的老师傅亮起的迎船灯，天刚亮就收进了仓库。','归航灯','bolt','zhou'],
 '300750':['凌晨消失的电池','试车队把新电池全拆了。车友群里都在传是紧急返修。','每块电池上面都贴着跑道编号，几块电池的编号刚好对调。','两支车队正在交换电池做续航对照。明天还得把司机也换一轮。','试车队电芯','bolt','lin'],
 '601600':['轻了一半的箱子','铝材行上周进了两趟货，今天师傅单手就把货箱提了起来。','箱盖上印着一排颜色编号，箱内每格只有两指宽。','箱子装的是阳极氧化的铝板色样。最受欢迎的是旧式电车那抹绿。','翡翠铝牌','ingot','zhou'],
 '600150':['迟到的下水礼','船厂门口花篮都摆好了，新船却迟迟不肯下水。','师傅翻着潮汐表，手表上另设了下午三点的闹钟。','三点潮水到了，船底缓缓离开支架。掌声一直响到江对岸。','黄铜船铃','bell','wang'],
 '601816':['空座上的沙袋','一列新车开过站台，座位坐得满满当当，下车的却只有两个人。','窗边的每只袋子上都标着同样的公斤数。','是载重测试。两名工作人员一路记着每段线路的颠簸情况。','首班车车票','book','lin'],
 '600519':['藏在瓶底的日期','老陈收到一批年份酒，外盒的年份比瓶底早了五年。爷叔急着问这酒能不能收藏。','封条完好，盒上有个模糊的「坛」字，瓶底的字旁边画着一条灌装线。','酒盒写的是老酒入坛的年份，瓶底写的是装瓶的年份。老陈亲手留了一瓶作纪念。','窖藏小酒坛','vintage','zhou'],
 '000858':['第五张喜帖','五桌宴席开了五笔酒单，街坊都说饭店又扩张了。','五张酒单都写着同一个新郎的名字。','一场婚宴分了五桌记账，老陈怕算错，干脆每桌开一张。','喜宴小酒杯','vintage','wang'],
 '002594':['试车队里的白手套','车行门口连排十几辆新车，司机全戴着白手套。','车钥匙挂着同一间驾校的牌子。','驾校在试用电动车，签了体验单，买几辆还要等老师傅们投票。','首发试驾车模','sedan','zhou'],
 '600036':['最后一张存折','排队的人手里全是旧存折。听说有件大事。','队伍最前面几位都带着放大镜。','今天发纪念戳，老集邮迷们起了个大早，只为等第一枚。','开埠纪念戳','book','wang']
}
const dispatchers=[
 ['zhou','查原始单据','60 分钟','去翻交接簿'],
 ['k','对照同行','2 小时','去看最近收盘的数据'],
 ['uncle','打听消息源','明早 09:00','去找最早传话的人']
]
const folioNow=()=>dayNumber()*1440+minuteOfDay()
const nextBreakfast=()=>(dayNumber()+1)*1440+wakeMinute
const folioDate=t=>dayFrom(Math.floor(t/1440))
const folioTime=t=>(folioDate(t)===date()?'今日':folioDate(t)===dayFrom(dayNumber()+1)?'明日':dateStr(folioDate(t)).slice(5))+' '+minuteText(t%1440)
const lastEvening=()=>utcDate(calendar.at(-1))/dayMs*1440+1439
function caseFor(id){
 return extraCases[stocks[id].code]||otherStories.get(folio().files[id]?.variant)||fieldNotes[STOCK_CATALOG[id-1][4]]
}
function chooseStory(id){
 if(extraCases[stocks[id].code])return null
 const sector=industryOf(id),used=new Set(),counts=new Map()
 for(const r of Object.values(folio().files)){
  if(extraCases[stocks[r.id].code])continue
  if(industryOf(r.id)===sector)used.add(r.variant)
  if(r.variant)counts.set(r.variant,(counts.get(r.variant)||0)+1)
 }
 if(!used.size)return null
 const choices=[...otherStories.keys()].filter(key=>!used.has(key))
 const least=Math.min(...choices.map(k=>counts.get(k)||0))
 const pool=choices.filter(k=>(counts.get(k)||0)===least)
 return pool.length?pool[(Number(stocks[id].code)+sector*7)%pool.length]:null
}
const folio=()=>s.life.folio
function setupFolio(){
 if(s.life.folio)return
 s.life.folio={files:{},queue:[],scans:[],wins:0}
 // Older games may not retain their earliest order. Never invent an entry price or date.
 for(const key of Object.keys(s.book))openFile(+key,true)
}
function openFile(id,legacy=false){
 const f=folio(),file=f.files[id]
 if(file)return file
 f.files[id]={id,since:legacy?null:date(),fresh:true,variant:chooseStory(id)}
 f.pinned=id
 if(!legacy)log('际遇',stocks[id].name+'寄来了股东信 · '+caseFor(id)[0]+'，在收件箱委托调查。')
 return f.files[id]
}
function queuePost(kind,id,at){
 const q=folio().queue
 q.push({kind,id,at})
 q.sort((a,b)=>a.at-b.at)
}
function commission(id,n){
 const f=folio(),r=f.files[id],agent=dispatchers[n]
 if(!r||r.agent!=null||!agent||s.ended||s.event!==null)return false
 const due=n===2?nextBreakfast():folioNow()+[60,120][n]
 if(due>lastEvening()||f.queue.some(p=>p.kind==='reply'&&f.files[p.id].agent===n))return false
 r.agent=n;r.fresh=false;r.started=folioNow();f.pinned=id
 queuePost('reply',id,due)
 log('际遇',here(agent[0]).name+'接下了'+stocks[id].name+'的委托，约好'+folioTime(due)+'回信。')
 return true
}
function observeStock(id,asOf){
 const q=quote(id,asOf)
 if(!q.open||q.end<2)return null
 const rows=stocks[id].rows
 const last=rows[q.end-2][5]
 return {price:q.price,change:round2(q.change),volume:last?round2(q.r[5]/last):null}
}
function researchReply(r){
 const [,,report,,,,witness]=caseFor(r.id)
 r.witness=witness===dispatchers[r.agent][0]?'uncle':witness
 if(r.agent===0)return '翻了交接簿，又打了两个电话。'+report+' 还有个细节，你得当面问问'+here(r.witness).name+'。'
 if(r.agent===2)return '我挨个问了四个人。兜了一圈，才知道他们转的都是同一条消息。你去问问'+here(r.witness).name+'，那天人就在现场。'
 const d=completedDay(),q=observeStock(r.id,d),members=industries[industryOf(r.id)][1]
 const peers=members.filter(id=>id!==r.id).map(id=>observeStock(id,d)).filter(Boolean)
 if(!q||!peers.length)return '上次收盘缺少可比行情。我给你约了目击者，先听听现场的说法。'
 return dateStr(d)+' 收盘，'+stocks[r.id].name+' '+signed(q.change)+'%，同板块另 '+peers.length+' 只均值 '+signed(peers.reduce((a,b)=>a+b.change,0)/peers.length)+'%。光看价格确认不了传闻，去听听现场的说法。'
}
function meetWitness(id,pick){
 const f=folio(),r=f.files[id]
 if(!r?.reply||r.met||!nearContact(r.witness)||s.ended||s.event!==null)return false
 const options=interpretations[caseFor(id)[0]]
 if(!options?.[pick])return false
 r.guess=pick
 r.solved=pick===options[2]
 if(r.solved)adjust(0,0,3)
 r.met=date();r.fresh=false
 delete f.route
 bond(r.witness)
 if(nextBreakfast()<=lastEvening())queuePost('parcel',id,nextBreakfast())
 else r.parcel=true
 log('际遇',stocks[id].name+' · 和'+here(r.witness).name+'核实了「'+caseFor(id)[0]+'」。')
 return true
}
function nearContact(who){
 const o=here(who)
 return !!o&&local().outside&&zoneId()===o.zone&&distance(local(),o)<110
}
function unbox(id){
 const r=folio().files[id]
 if(!r?.parcel||r.opened||s.ended||s.event!==null)return false
 r.opened=date();r.fresh=false
 storeItem('souvenir'+id,1)
 adjust(0,0,5)
 log('生活','拆开了'+stocks[id].name+'的包裹，收藏「'+caseFor(id)[4]+'」。')
 return true
}
// A forecast is a paper note. Commit before the next opening, reveal only after that close.
function raceDay(){
 return calendar[s.day+(unfinished()&&minuteOfDay()<openAt?0:1)]
}
function recordCall(id,up){
 const r=folio().files[id],day=raceDay()
 if(!r?.met||!day||r.call&&!r.call.result||s.ended||s.event!==null)return false
 r.call={day,up}
 queuePost('call',id,utcDate(day)/dayMs*1440+closeAt)
 return true
}
function settleCall(r){
 const q=observeStock(r.id,r.call.day),idx=round2(quote(0,r.call.day).change)
 const win=q&&(q.change>idx)===r.call.up
 r.call.result={move:q?.change??null,idx,win}
 if(win){folio().wins++;adjust(0,0,3)}
}
const screeningRules=['收盘低于 30 元','成交量达到前一日的 1.5 倍','涨幅超过上证','当日收跌','只看自选']
const scanLimit=()=>placed(7)?5:placed(4)?4:placed(tradingComputer)?3:1
function startScan(rules){
 const f=folio(),at=nextBreakfast()
 if(s.ended||s.event!==null||!rules.length||rules.length>scanLimit()||at>lastEvening()||
    !rules.every(i=>Number.isInteger(i)&&screeningRules[i])||f.scan)return false
 f.scan={rules:[...new Set(rules)],watch:[...(s.watchlist||[])]}
 queuePost('scan',0,at)
 return true
}
function screenStocks(scan,asOf){
 const idx=round2(quote(0,asOf).change),hits=[]
 let checked=0
 for(let id=1;id<stocks.length;id++){
  const q=observeStock(id,asOf)
  if(!q)continue
  checked++
  const tests=[q.price<30,q.volume>=1.5,q.change>idx,q.change<0,scan.watch.includes(id)]
  if(scan.rules.every(i=>tests[i]))hits.push({id,...q})
 }
 hits.sort((a,b)=>b.change-a.change||a.id-b.id)
 return {asOf,checked,rules:scan.rules,total:hits.length,hits:hits.slice(0,12)}
}
function postLabel(p){
 if(p.kind==='scan')return '小林的隔夜选股报告'
 const r=folio().files[p.id]
 if(p.kind==='match')return here(folio().match.who).name+' · 纸条对答案'
 return stocks[p.id].name+' · '+(p.kind==='parcel'?'股东包裹':p.kind==='call'?'收盘对答案':here(dispatchers[r.agent][0]).name+'的回信')
}
// Called at simulated minute boundaries, including fast-forward, with no timer or network dependency.
function deliverPosts(){
 const f=s.life?.folio
 if(!f?.queue.length||f.queue[0].at>folioNow()||s.ended)return false
 do{
  const p=f.queue.shift(),r=f.files[p.id]
  if(p.kind==='match')scoreGuest(f.match)
  else if(p.kind==='scan'){
   f.scans.unshift({...screenStocks(f.scan,completedDay()),received:date(),fresh:true})
   f.scans.length=Math.min(5,f.scans.length);delete f.scan
  }else{
   if(p.kind==='reply')r.reply=researchReply(r)
   if(p.kind==='parcel')r.parcel=true
   if(p.kind==='call')settleCall(r)
   r.fresh=true
  }
  log('际遇',postLabel(p)+'已送达。')
 }while(f.queue.length&&f.queue[0].at<=folioNow())
 return true
}
function folioUnread(){
 const f=folio()
 return Number(!!(f.match?.result&&!f.match.seen))+Object.values(f.files).filter(r=>r.fresh).length+f.scans.filter(o=>o.fresh).length
}

// Visitors use a fixed, already-closed market snapshot. One visit per civil day, including holidays.
const doorstep=[
 ['lin','我给筛选程序加了个小功能。要不要试着找一只比大盘抗跌的股票？','laptop'],
 ['uncle','早点铺老板把股票代码写在了油纸背面。我把那张纸带来了。','rice'],
 ['k','收盘前你在忙什么？我给你留了一张同行对照表。','bars'],
 ['zhou','我送件时听见两个老板都在聊这家公司。先查查行情吧。','parcel'],
 ['wang','来看看我抄的交易笔记。名字我遮了，你猜是哪一行？','book']
]
function guestAt(n){
 return doorstep[(n+Math.abs(s.start))%doorstep.length]
}
const visitDay=()=>dayNumber()-(minuteOfDay()<wakeMinute?1:0)
function receiveGuest(){
 const f=folio(),n=visitDay()
 if(f.guest?.day===n||s.ended||s.event!==null)return false
 const [who]=guestAt(n)
 const cutoff=dayFrom(n),asOf=calendar[s.day] < cutoff?calendar[s.day]:calendar.slice(0,s.day+1).reverse().find(d=>d<cutoff)
 const pool=[]
 if(asOf)for(let id=1;id<stocks.length;id++){
  const q=observeStock(id,asOf)
  if(q)pool.push({id,...q})
 }
 const owned=pool.filter(x=>position(x.id).qty)
 const focus=owned.length?owned[n%owned.length]:null
 const group=focus?pool.filter(x=>x.id!==focus.id&&industryOf(x.id)===industryOf(focus.id)):[]
 const list=group.length?group:pool
 const lead=list[(n*17+s.start)%list.length]
 f.guest={day:n,who,asOf,lead,focus:group.length?focus:null}
 bond(who)
 if(who==='zhou'||who==='uncle')storeItem('rice',1)
 else adjust(0,0,3)
 log('际遇',here(who).name+'来访，'+(lead?'把'+stocks[lead.id].name+'写在了纸条上。':'和你聊了聊开盘的事。'))
 return true
}

// The first-hand clue is delivered in conversation. The alternatives never encode stock returns.
const interpretations={
 '丢了两回的伞':['登记理赔','登记借用',1],
 '纯蓝的电视墙':['在测坏点','集体死机',0],
 '电梯里的第十三秒':['客户撤单','新广告预告',1],
 '没有字的说明书':['盲文试印','漏印文字',0],
 '一夜亮起的江岸':['电站送电','临时亮灯',1],
 '凌晨消失的电池':['交叉测试','整批返修',0],
 '轻了一半的箱子':['路上少货','寄来色样',1],
 '迟到的下水礼':['在等潮水','临时返工',0],
 '空座上的沙袋':['托运包裹','模拟满载',1],
 '凌晨亮着的灯':['员工在排练','真有人挤兑',0],
 '一排空椅子':['客户搬走了','内部调家具',1],
 '消失的四十箱':['备货去了会场','卖给了两家店',0],
 '没有芯片的样机':['整批坏了','大多是模型',1],
 '满座的午夜场':['电影火了','有人包场',1],
 '蓝色冷藏箱':['测试运输','紧急补货',0],
 '沉默的电表':['已经停工','换了计量点',1],
 '屋顶上的蓝光':['借场地展示','全是新订单',0],
 '三艘同名货船':['同一艘船','三艘新船',0],
 '夜班的轰鸣':['新线投产','旧机重启',1],
 '售罄的样板间':['只是暂留','已经成交',0],
 '只跑了一公里':['卖给了邻居','临时移库',1],
 '藏在瓶底的日期':['分两次记年份','有人换过酒',0],
 '第五张喜帖':['有五场婚宴','是同一家办酒',1],
 '试车队里的白手套':['已签购车单','驾校在试车',1],
 '最后一张存折':['纪念活动','存折被停用',0]
}
function followGuest(choice){
 const f=folio(),g=f.guest,day=raceDay()
 if(!g?.lead||g.day!==visitDay()||!day||s.ended||s.event!==null||f.match&&!f.match.seen)return false
 if(f.match?.day===day)return false
 f.match={id:g.lead.id,against:g.focus?.id||0,choice,day,who:g.who}
 queuePost('match',g.lead.id,utcDate(day)/dayMs*1440+closeAt)
 return true
}
function scoreGuest(m){
 const left=observeStock(m.id,m.day),right=observeStock(m.against,m.day)
 m.result={left:left?.change??null,right:right?.change??null}
 m.win=!!left&&!!right&&(left.change>right.change)===m.choice
 if(m.win){bond(m.who);folio().wins++}
}
function mealPlan(until){
 let level=s.satiety,used=0,missing=0
 const mealsLeft=autoMeals().map(key=>({key,count:stockCount(key)}))
 const available=mealsLeft.reduce((total,m)=>total+m.count,0)
 // The quick advance pauses at 15. Estimate with the same smallest-first priority as autoSnack.
 const ticks=Math.max(0,Math.floor(until/20)-Math.floor(folioNow()/20))
 for(let k=0;k<=ticks;k++){
  if(k)level--
  if(level<=20){
   const meal=mealsLeft.find(m=>m.count)
   if(meal){level=clamp(level+meals[meal.key].fill);used++;meal.count--}
   else if(level<=15){level+=meals.rice.fill;missing++}
  }
 }
 return {available,used,missing,warning:s.satiety-ticks<=15}
}

// Each additional business in a sector gets a different story. Keys are saved once,
// so a sale, a reload or a change in the ordering of the catalog can't reroll a clue.
// [title, letter, evidence, explanation, keepsake, sprite, witness, choice A, choice B, answer]
const neighbourhoodCases=[
 ['凌晨四点的花篮','总部还没开门，花篮已经摆到了对街。有人认定今天要签大单。','每条缎带背后都写着同一个工号，最小的花篮上还歪歪扭扭写着「爷爷」。','开门的那位师傅今天退休。三十年前，是他保管公司的第一把钥匙。','门卫的铜钥匙','pin','zhou','给老员工送行','有客户签约',0],
 ['会场里的双胞胎','发布会照片里人山人海，老王却说，自己明明只摆了半场椅子。','两张照片里，那位戴草帽的大伯挨着两块不同的门牌，鞋带都散在同一边。','摄影师请前排观众搬到了后排，又拍了张合照。那位大伯就是爷叔。','草帽大合影','camera','wang','来了两拨人','同一拨人挪座',1],
 ['全城都在招人','一夜之间，街边橱窗里贴了十几张招聘启事。听说公司准备大扩张。','十一张海报的联系电话不同，角落里的职位编号却一模一样，人数栏只画了一竖。','一个职位托了十一家中介。老王一上午接了六通电话，全让他下午去同一间办公室。','应聘号码牌','book','lin','多家代招一人','新开十一个岗',0],
 ['只收一块钱','收款簿上突然多出上百笔一元钱。爷叔说公司在偷偷降价。','每笔钱过了十秒就原路退回。收银台旁有本厚厚的操作手册。','新收款机上线，全楼同事轮流掏一块钱试退款。最后一位师傅只好找我借。','打孔一元币','ingot','zhou','低价促销','收款机试用',1],
 ['门口的红地毯','大楼门口忽然铺上红毯，连窗户也擦了三遍。贵客什么时候到？','红毯只铺到台阶前，台阶后面有两根粉笔线，保安在反复演练敬礼。','剧组借门厅拍了场戏。保安只有一句台词，拍了九遍，最后还给剪了。','龙套纪念照','camera','wang','在拍外景','等人来签约',0],
 ['越洋来的信','小周一天送了三十封外国来信。办公室都在传，公司接到了海外大单。','邮戳来自六个国家，收信人都是资料室的许师傅。隔着信封摸到硬纸片。','许师傅退休前想集齐六地邮票。驻外的同事每人寄了几张明信片回来。','远洋明信片','mail','zhou','海外订单','同事帮集邮',1],
 ['两份不同的年报','同一桌上放了两本年报，厚的一本比薄的多出一倍。哪本藏了秘密？','两本最后一句话完全一样，厚的那本每页只有十行字。','厚的那本给老股东看，字放大了一倍。爷叔终于不用举着放大镜念了。','大字本年报','book','lin','大字印刷版','增加了附录',0],
 ['失踪的公司招牌','楼顶的招牌连夜拆掉，街坊都在猜新东家叫什么名字。','工人给每个字背后都写了编号，拆下来的旧灯管堆了一地。','字还是那几个字，灯全换成了省电的。师傅顺便从里面救出一窝麻雀。','招牌旧灯泡','bolt','lin','换了东家','招牌换灯',1],
 ['半价的工作服','裁缝铺摆出一排崭新的工服，只卖半价。有人说是员工走了一半。','袖口短得出奇，领标写着 110、120，口袋里还有几颗奶糖。','上周办了亲子开放日。剩下的童装穿在小朋友身上，恰好能当一回爸爸。','小小工作服','shirt','wang','亲子活动余货','员工退了制服',0],
 ['多出的十二层','邀请函写着去三十楼开会。可我数过，这栋楼明明只有十八层。','邀请函底部写着沿江路，信封上却是滨江路。电话区号也变了。','会议开在外地分部。爷叔这才想起，邀请函里那张火车票被他拿去当书签了。','错站车票','book','zhou','楼层写错了','走错了城市',1],
 ['一封没寄的辞职信','复印店捡到一沓辞职信，每张都印着公司抬头，老板说这下可坏了。','落款全是同一个名字，日期空着。页脚有一行「请圈出三处错误」。','人事部在出培训考题。复印店老板一眼找到了四处，人事主管请他吃了顿面。','红笔批注本','book','lin','培训用例题','集体辞职',0],
 ['永远满员的班车','公司新开的班车天天满员，站台上却听不到一句上班的抱怨。','车上人都背着小书包，第一站是小学，最后一站是少年宫。','暑假托管班开张了。司机师傅说，一车小孩比早高峰还热闹。','黄色巴士模型','sedan','zhou','员工加班车','接送职工子女',1],
 ['会议室的锣声','楼里接连响起三次锣声。群里说，今天连签了三笔大单。','白板上只写着 21 比 19，桌子中间有一道夹网留下的印子。','午休乒乓球赛打满三局。守门师傅用老铜锣报分，整条街都听到了。','冠军小铜锣','bell','wang','内部球赛','签约庆典',0],
 ['消失的夜宵','深夜送到前台的一百盒饭，五分钟就没了。是谁在楼上熬夜赶工？','楼层灯全灭着，门口的雨棚下摆了一排扫帚和反光背心。','公司借门口的空地，给夜班环卫工人发热饭。小周也分到了一碗汤。','不锈钢饭盒','rice','zhou','员工通宵赶工','送给夜班街坊',1],
 ['保险箱里的磁带','有人从银行保险箱取回一盒磁带。传说里面录着十年前的一笔交易。','磁带两面各写着半首歌名，旁边还有一张第一届职工合唱团的名单。','老员工把第一次上台的录音留到十周年再听。当年的领唱今天带着女儿一起唱。','十年纪念磁带','handheld','wang','老同事的歌声','谈判的录音',0],
 ['数不清的分店','通讯录多了二十个新地址，爷叔说公司要把生意铺满上海。','每条地址后面都标了周几开放，二十个地方共用一部电话和一辆面包车。','是巡回服务点。一辆车每天换一条街，师傅连午饭都在车上吃。','巡回服务车模','sedan','lin','开出二十家店','一辆车轮流跑',1],
 ['大厅里的倒计时','前台挂起一块倒计时牌，大家守着整点，想看公司要公布什么。','倒计时旁贴着楼层图，红笔画的路线全指向楼后那片空地。','消防演习计时。最快赶到集合点的是楼下卖生煎的阿姨，她说锅不能离人。','演习小哨子','bell','lin','应急演练','新品发布',0],
 ['空白的股东座位','股东会第一排留了一把空椅子。散会了，等的那个人还没到。','椅面没有名牌，只有一个三脚架。旁边的小屏幕里有人举起了手。','外地股东通过视频举手发问。那把椅子上坐着一台借来的摄像机。','连线纪念相机','camera','wang','嘉宾缺席','远程参会',1]
]
const otherStories=new Map(neighbourhoodCases.map(row=>[row[0],row.slice(0,7)]))
for(const row of neighbourhoodCases)interpretations[row[0]]=row.slice(7)

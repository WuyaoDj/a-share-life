'use strict'
// Additive upgrades: keep pre-update save slots and all old holdings intact.
function journey(){
 return s.journey??={
   orders:0,perfect:0,cats:0,daysHeld:0,records:[],mail:{},
   hat:0,duels:0,wins:0,best:null,streak:0,background:0
 }
}
function raining(){
 return quote(0).change<=-1.8||s.mood<35||s.pnl<=-2000
}
function interior(){
 const choice=journey().background
 if(choice===1)return s.house?'home':'room'
 if(choice===2)return 'rain'
 return s.house?'home':raining()?'rain':'room'
}
const roadsExtra=()=>journey().mail.route?.pick===0?45:0
function wageExtra(id){
 return (s.life?rankPay(id):0)+Math.min(80,Math.floor(s.worked/10)*5)+(id===1?cars[s.car][2]:id===0&&s.car===4?60:0)+(id<2?roadsExtra():0)
}
function trackOrder(id,sell,qty,price,details={}){
 const history=journey().records
 history.push({id,date:date(),sell,qty,price,minute:s.intraday?minuteOfDay():null,...details})
 if(history.length>500)history.shift()
}
const wardrobe=[
 ['原味橘子','从出租屋一直陪你到退休。',()=>true],
 ['金牌骑手','取餐后 90 个游戏分钟内送完两份外卖。',j=>j.perfect>0],
 ['暴富小王冠','在 K 线擂台击败隔壁老王。',j=>j.wins>0],
 ['草莓蝴蝶结','完成宠物医生的来信。',j=>j.mail.cat?.done],
 ['招财元宝','拥有一套自己的房子。',j=>s.house||s.medals.includes('安家上海')]
]
const letters=[
 {key:'mom',from:'老妈',ico:'heart',subject:'你的第一顿饭',ready:()=>true,
  text:'到上海啦？冰箱上面那个铁盒里有我塞的红包。钱是给你吃饭的，别又拿去补仓了啊。',
  replies:[['听你的，囤点吃的。','存粮 +10 天，心情 +8','那就多吃点，长身体呢。',()=>{stockSupplies(10);adjust(0,0,8)}],
  ['先留点现金应急。','现金 +288 元','好。赚没赚钱都记得给家里打电话。',()=>earn(288)]]},
 {key:'route',from:'站长小周',ico:'bike',subject:'急招王牌骑手',ready:()=>true,
  text:'高架下面这条线一直没人敢接。跑够 6 单，我就把固定线路留给你。一班外卖算 2 单，一趟接送算 1 单。',
  target:6,progress:j=>j.orders,unit:'单',go:'work',button:'去跑单',
  replies:[['长期合作，算我一个。','以后每次送餐、开车多赚 45 元','给你排上了。刮风下雨也有单！',()=>{}],
  ['我缺本金，先拿奖金。','一次性收入 888 元','已转账。别问我买哪只，我全套着呢。',()=>earn(888)]]},
 {key:'wang',from:'隔壁老王',ico:'wang',subject:'咱俩比一场？',ready:()=>true,
  text:'总听你说自己会看盘。这样，股票名字和日期全挡住，咱俩同场比 8 轮。赢了我，你下周的饭我包了。',
  target:1,progress:j=>j.wins,unit:'场胜利',go:'locate:wang',button:'去石库门找老王',
  replies:[['火锅走起！','饱腹 +60，健康 +15，心情 +30','你小子还真有两下子。',()=>{feed(60);adjust(0,15,30)}],
  ['折成米面送上楼吧。','存粮 +14 天','袋子太重了！开门，快！',()=>{stockSupplies(14)}]]},
 {key:'cat',from:'林医生',ico:'kitty',subject:'橘子的秘密',ready:j=>j.cats>=1||days()>=3,
  text:'你没发现吗？每次你从电脑前站起来，橘子就醒了。花三个交易日摸摸它，我有个小礼物给你俩。',
  target:3,progress:j=>j.cats,unit:'次摸猫',go:'cat',button:'去摸橘子',
  replies:[['想让它多陪我几年。','蝴蝶结，今后摸猫额外恢复 2 健康','体检合格！你陪它活动，也记得多走走。',()=>{}],
  ['它喜欢趴在我腿上。','蝴蝶结，今后摸猫额外恢复 8 精力','和一只毛绒热水袋一起充电吧。',()=>{}]]},
 {key:'loss',from:'老妈',ico:'heart',subject:'电话那头沉默了好久',ready:()=>s.profit<=-1000,
  text:'我看电视里股票跌了。家里不懂这个，就问问你最近睡得好不好？',
  replies:[['说实话，最近有点扛不住。','家里寄来 7 天存粮，心情 +18','昨天我还担心你报喜不报忧呢。要不回来住两天？',()=>{stockSupplies(7);adjust(0,0,18)}],
  ['我把电脑关了，陪您散步。','健康 +12，精力 +25','好呀，我给你开视频，看看咱家楼下那棵树。',()=>adjust(25,12)]]},
 {key:'share',from:'小区股友会',ico:'bars',subject:'持仓耐力赛',ready:()=>s.trades>0,
  text:'老王买入第二天就割肉了。你能带着仓位度过十个交易日吗？不要求连续，有持仓过夜就算。',
  target:10,progress:j=>j.daysHeld,unit:'个持仓日',go:'positions',button:'看我的持仓',
  replies:[['给我发个奖。','奖金 520 元','这次的赞助商是老王，谢谢老王！',()=>earn(520)],
  ['带群友去爬山。','健康 +35，心情 +30','运动了三小时，没人看手机，奇迹。',()=>adjust(0,35,30)]]},
 {key:'dad',from:'老爸',ico:'house',subject:'那把旧钥匙',ready:()=>days()>=15,
  text:'你走那天把家里钥匙落下了。等你在上海有了自己的房子，给爸也配一把？',
  target:1,progress:()=>s.house?1:0,unit:'套房',go:'estate',button:'去房产中介',
  replies:[['家里给你们留了间卧室。','以后每晚额外恢复 10 精力','好，我带上老家的腊肉，咱一起住。',()=>{}],
  ['想给你们在附近也租一间。','收到爸妈的搬家红包 6,666 元','楼上楼下，离得近，也各自自在。',()=>earn(6666)]]},
 {key:'old',from:'十年前的阿强',ico:'face',subject:'你还在盯盘吗？',ready:()=>age()-s.startAge>=10,
  text:'写这封信时，我把自由写成了一个数字。十年过去，你最舍不得的，还是账户里的数字吗？',
  replies:[['是橘子趴在腿上的重量。','健康与心情回满','今晚，好好给它梳梳毛。',()=>adjust(0,100,100)],
  ['是每次回家时有人开门。','精力与心情回满','记得给家里打电话。',()=>adjust(100,0,100)]]}
]
function deliverLetters(){
 const j=journey()
 for(const l of letters){
  if(!j.mail[l.key]&&l.ready(j))j.mail[l.key]={at:date(),read:false}
 }
}
function mailReady(l){
 return !l.target||l.progress(journey())>=l.target
}
function reply(key,id){
 const l=letters.find(x=>x.key===key),m=journey().mail[key]
 if(!m||m.done||!mailReady(l)||!l.replies[id])return false
 m.pick=id;m.done=true;m.sent=date();m.read=true
 l.replies[id][3]()
 if(key==='cat')journey().hat=3
 log('际遇',l.from+' · '+l.replies[id][1])
 check()
 return true
}
function pet(){
 if(s.cat)return false
 if(s.life)temperament(4,'摸摸橘子')
 const j=journey(),pick=j.mail.cat?.pick
 j.cats++;s.cat=true;adjust(pick===1?8:0,pick===0?2:0,placed(1)?10:5)
 const msg='橘子打起呼噜，心情 +5'+(pick===0?'，健康 +2':pick===1?'，精力 +8':'')
 log('生活',msg)
 return msg
}

// The duel samples a past stretch of one stock. No future bars from the current life.
const duelRounds=8, stride=5
function dealDuel(seed){
 let rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pool=stocks.map((item,id)=>({id,end:quote(id,completedDay()).end})).filter(x=>x.id&&x.end>=80)
 if(!pool.length)return null
 for(let trial=0;trial<250;trial++){
  const {id,end}=pool[Math.floor(rand()*pool.length)]
  const start=Math.floor(rand()*(end-79)),data=stocks[id].rows.slice(start,start+80)
  if(data.some(r=>r[6]))continue
  return {id,start,turn:0,my:100000,rival:100000,log:[]}
 }
 return null
}
function duelBars(d){
 return stocks[d.id].rows.slice(d.start,d.start+40+d.turn*stride)
}
function playRound(d,weight){
 if(d.turn>=duelRounds||![0,.5,1].includes(weight))return
 const shown=duelBars(d),price=shown.at(-1)[2]
 const mean=shown.slice(-10).reduce((sum,r)=>sum+r[2],0)/10
 const rival=price>mean?1:price>mean*.97?.5:0
 d.turn++
 const finish=duelBars(d).at(-1)[2],move=finish/price-1
 const result={move,weight,rival,my:round2(d.my*weight*move),other:round2(d.rival*rival*move)}
 d.my=round2(d.my+result.my);d.rival=round2(d.rival+result.other)
 d.log.push(result)
 return result
}
function settleDuel(d){
 if(d.turn!==duelRounds||d.done)return
 d.done=true
 const j=journey();j.duels++;j.best=Math.max(j.best??-100,(d.my-100000)/1000)
 if(d.my>d.rival){
  if(!j.wins)j.hat=2
  j.wins++;j.streak++
 }else j.streak=0
 log('际遇','K 线擂台 · '+(d.my>d.rival?'胜过老王':d.my===d.rival?'打成平手':'惜败老王')+'，收益率 '+signed((d.my-100000)/1000)+'%。')
}

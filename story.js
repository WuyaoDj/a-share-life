'use strict'
function mission(){
 if(activeDuty())return dutyMission(activeDuty())
 const a=local()
 if(a.parcel)return ['跑腿 · '+a.parcel.fee+' 元','送给'+here(a.parcel.to).name,a.parcel.to]
 const pin=s.life?.folio?.route
 if(pin)return ['股东走访 · '+stocks[pin.id].name,'找'+here(pin.who).name+'核对线索',pin.who]
 switch(a.stage){
  case 0:return ['街头奇遇 · 风声','找爷叔 · '+itinerary(here('uncle')).task,'uncle']
  case 1:return ['爷叔的心愿','去上海面馆取葱油拌面','noodle']
  case 2:return ['趁热吃','把拌面送给爷叔','uncle']
  case 3:return ['神秘的内部消息','听爷叔把话说完','uncle']
  case 4:return ['找人求证','找 K姐问个明白','k']
  case 5:return ['纸上对赌 · '+stocks[a.hint.id].name,'还剩 '+(a.hint.end-s.day)+' 个交易日，去营业部','hall']
  case 6:return ['消息揭晓','找爷叔对答案','uncle']
  case 7:return ['高手过招','找老王挑战 K 线擂台','wang']
  case 8:return ['一杯咖啡的交情','找小林喝杯咖啡','lin']
  case 9:return ['小林的委托','从驿站接一单，亲自送货','station']
  case 10:return ['城市的另一面','找小林领礼物','lin']
  default:return ['沪上见闻 · 第 '+(a.round+1)+' 回','找爷叔听新的传闻','uncle']
 }
}
function journal(){
 const a=local()
 show(icon('book')+'街区见闻录',line('亲手送达 '+a.deliveries+' 单','消息验证 '+a.round+' 次')+
 people.map(o=>line(o.name+' · '+o.role,'<span class="red">'+('♥'.repeat(a.bond[o.id]||0))+'</span><span style="color:#526385">'+('♥'.repeat(5-(a.bond[o.id]||0)))+'</span>')).join('')+
 '<h3>传闻与真相</h3>'+(a.history.map(x=>line(x.name+' · '+dateStr(x.day)+'　'+(x.correct?'猜中':'失手'),colorNum(x.move,'%'))).join('')||'<p>爷叔的消息还没揭晓。记得去找他聊天。</p>')+btn('guide','街区地图'))
}
function chat(id,text,options){
 const o=here(id),a=local()
 if(id==='lin'||id==='zhou')options.push(streetJob(id==='lin'?4:3))
 if(giftRecipients.includes(id))options.push(giftButton(id))
 options.push(btn('friend:'+id,icon('book')+'近况与委托'))
 show(o.name+' · '+o.role+(o.startAge?' · '+(o.startAge+age()-s.startAge)+' 岁':''),`<div class="conversation"><canvas id="portrait" width="92" height="92"></canvas><div><small>${itinerary(o).task} · 交情　<span class="red">${'♥'.repeat(a.bond[id]||0)}</span>${'♡'.repeat(5-(a.bond[id]||0))}</small><p></p></div></div><div class="options">${options.join('')}</div>`)
 chatPortrait($('portrait'),o)
 const node=content.querySelector('.conversation p')
 const rideLine=s.car===4?'新电驴不错，今天又跑了几单？':s.car===5?'保时捷都开上了，最近抓了几个涨停？':s.car===6?'车停贵宾位，来喝杯好茶。':s.car?'新车蛮精神的，路上慢点开。':''
 const comment=id==='uncle'&&rideLine&&a.seenCar!==s.car
 if(comment){a.seenCar=s.car;save()}
 node.textContent=(comment?rideLine+' ':noticeLook(id))+text
 if(!reduce.matches)node.animate([{opacity:.2,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:180})
}
const talkBtn=(step,label)=>btn('story:'+step,label)
function bond(id,n=1){
 const a=local();a.bond[id]=Math.min(5,(a.bond[id]||0)+n)
}
function updateTown(){
 check();render()
}
const nightTalk={
 qinshu:['先坐一会儿。你刚才进来还在低头看手机呢。','你怎么知道我在盯盘？','隔壁网吧的小陆也这样，开盘之后连茶都忘了喝。','老位置给你留着了，今天想泡汤还是推拿？'],
 luyao:['靠窗那台我刚换了新键盘，按起来特别脆。','你也玩拼砖吗？','当然。我有次快破纪录，手一抖按了旋转，至今还记得那块砖。','今天想不想再冲一下最高分？'],
 fangyuan:['黑棋先走，你瞧这盘还有救吗？','你会认输吗？','当然会。把这一盘下明白了，下回才有机会赢。','今天咱们换个颜色，轮到你执白。'],
 atan:['听这声儿，油一滴到炭上，这条街的人就都饿了。','你最爱烤什么？','馒头片。刷一层薄油，翻两回就脆了，小时候我爸常烤给我。','我猜猜，还是老样子，多辣少盐？'],
 bailu:['刚开了一罐新茶，你闻闻，像不像雨后的竹林？','喝茶也有讲究吗？','我只讲究一件事，喝的时候把手机搁远点。','还记得你喜欢淡一点，今天给你早些出汤。'],
 suwan:['我刚练完一段水袖。袖子落下去，台下的人才看清我的眼睛。','水袖这么长，怎么收回来？','手腕轻轻一翻，等它自己回来。等一下你帮我念一句，我演给你看。','前排给你留了座，今晚别迟到。'],
 yening:['街对面的橱窗换了三次，我还是想用第一版。你站远一点看呢？','为什么选这套白西装？','路过的人总爱看自己的倒影。白西装一亮，看着就像穿在自己身上。','你来得正巧，下季的样衣想听你先挑。'],
 liman:['台上那盏红灯一亮，底下就只剩一片影子。刚才是你在打拍子吗？','今晚最后一首唱什么？','留给末班车司机的。他每晚开过去都摇下车窗，刚好够听半段。','又坐老位置啊？今天这首慢歌，送给你。'],
 shenzhi:['这束花是客人订给十年后的自己的。我劝她先拿回家，明年再订一束。','花店里你最喜欢哪种花？','栀子呀。每年第一朵开的时候，我妈就会打电话问，上海热了吧？','今天多留了一枝栀子，你带回去插在窗边吧。'],
 tangyan:['嘘，听那辆车过弯。链条有点松，明天准来找我。','你第一辆车是什么样的？','一箱零件，外加两只轮子。我爸打赌我拼不起来，输了我一年早饭。','等老车修好，咱们去江边兜一圈。'],
 mengqiu:['我在画同一条街的十二个时辰，还差一张天刚亮的。','为什么画里没有招牌？','我怕店换了名字，就记不住当时的人了。你看，那个低头看行情的像谁？','画册扉页给你留着呢，帮我写句话吧。']
}
function meetNightNeighbor(id,reply=false){
 const [hello,question,answer,familiar]=nightTalk[id]
 const text=reply?answer:(local().bond[id]||0)>=3?familiar:hello
 const options=reply?[]:[btn('nightReply:'+id,question,'primary')]
 const venue=here(id).venue
 chat(id,text,[...options,venue?btn('visit:'+venue,'返回'+here(venue).name):btn('close','回头见')])
}
function visit(id){
 if(dutyStop()?.to===id)return startDutyAction(id)
 if(activeDuty()?.vehicle)return driveDutyTo()
 resetMove()
 if(s.life.folio.route?.who===id&&nearContact(id))return witnessView(s.life.folio.route.id)
 if(id==='vehicle')return drive()
 if(id==='tailor')return fittingRoom()
 const a=local(),o=here(id)
 if(o.role)a.dir=a.x<o.x?1:-1
 if(romances[id]){meetPartner(id);save();return lovePage(id)}
 if(['chen','landlord'].includes(id))return residentPage(id)
 if(nightTalk[id])return meetNightNeighbor(id)
 if(o.zone)return visitOuting(o)
 if(a.parcel?.to===id){
  const {fee}=a.parcel
  earn(fee);creditWork(0,fee,true);bond(id);bond('zhou');a.deliveries++;a.parcel=null
  if(a.stage===9)a.stage=10
  log('打工','给'+o.name+'送到包裹，跑腿费 '+fee+' 元。')
  updateTown()
  chat(id,['这包裹我等了一上午！','谢谢你！这下可以开工了。','下雨也能这么快，真有你的。'][raining()?2:a.deliveries%2]+' 跑腿费 '+fee+' 元，收好。',[btn('visit:'+id,'再聊两句'),btn('close','接着逛')])
  celebrate();return
 }
 if(id==='uncle'){
  if(a.stage===0)return chat(id,'小伙子，站那么远干什么？我盯这块屏幕二十年了。今天这么热闹，你也来找发财的门路？',[talkBtn('ask','您就是股友群里的爷叔？'),talkBtn('hungry','您午饭吃了吗？')])
  if(a.stage===1)return chat(id,'葱油拌面，细面，少放葱。报我的名字，账已经结了。',[btn('locate:noodle','去面馆取餐')])
  if(a.stage===2)return story('give')
  if(a.stage===3)return story('whisper')
  if(a.stage===4)return chat(id,'怎么，还不信我？K姐今天也在街上。你去问问她，别说是我说的。',[btn('locate:k','找 K姐核实'),talkBtn('whisper','再讲一遍')])
  if(a.stage===5)return chat(id,'我的茶还没凉，你就来问结果了？等到 '+dateStr(calendar[a.hint.end])+' 再说。',[btn('locate:hall','去营业部看看'),btn('close','好，回头见')])
  if(a.stage===6)return story('truth')
  if(a.stage>=11)return chat(id,'哎，老熟人！我这儿又听到一个消息。还是老规矩，记在小本子上，过几天来见分晓。',[talkBtn('repeat','又是哪只股票？'),btn('journal','翻翻之前的记录')])
  return chat(id,'老王今天又在吹上个月的战绩。你问他为啥只说上个月，他准急。',[btn('goal','继续街区任务'),btn('journal','看看交情')])
 }
 if(id==='noodle'){
  if(a.stage===1)return show('上海面馆 · 取餐','<p>老板娘从后厨探出头来。“爷叔的面？说好少放葱，他倒好，回回来讨一把葱花。给，带上。”</p>'+talkBtn('take','接过热腾腾的葱油拌面'))
  return show(icon('ramen')+'上海面馆 · 今日菜单',streetJob(0)+'<small>打包放进背包，可以现在吃或留到收盘。</small>'+line('可用现金',fmt(s.cash)+' 元')+menuCard('meal:0','ramen','招牌葱油拌面',foodEffect(meals.onion),priceTag(streetPrices().meals[0]),s.cash<streetPrices().meals[0])+menuCard('meal:1','fishBowl','黄鱼面配荷包蛋',foodEffect(meals.croaker),priceTag(streetPrices().meals[1]),s.cash<streetPrices().meals[1]))
 }
 if(id==='k'){
  if(a.stage===4)return story('verify')
  return chat(id,'刚录完今天的复盘。上证 '+signed(quote(0).change)+'%，你猜评论区最多的一句话是什么？“老师，我现在跑还来得及吗？”',[talkBtn('chart','你平时怎么做复盘？'),btn('positions','看看我的持仓'),btn('close','不打扰你录视频啦')])
 }
 if(id==='wang'){
  const duel=journey().duel,playing=duel&&!duel.done
  const challenge=btn('arena',icon('cup')+(playing?'继续 K 线擂台 · 第 '+(duel.turn+1)+' 轮':'挑战 K 线擂台'),'primary')
  if(a.stage===7&&journey().duels>a.before){
   a.stage=8;bond('wang',2);updateTown()
   return chat(id,'行，你这个朋友我认了。紫藤咖啡馆门口有个小林，整个街区的行情工具都是他写的。他这两天遇上点麻烦。',[btn('locate:lin','我去看看小林'),challenge])
  }
  return chat(id,playing?'别急着溜啊，咱俩上次的盘还没比完。我一直在这儿等你接着比呢！':'股友们都叫我“满仓老王”。今天来比一把？藏掉股票名，8 轮定输赢。比完再回来找我。',[challenge,talkBtn('wang','你真的天天满仓？'),btn('close','改天吧')])
 }
 if(id==='lin'){
  if(a.stage===8)return chat(id,'老王介绍来的？我在给驿站写个派单程序，老算错路。能帮我实地跑一单吗？你把货送到，再来找我。',[talkBtn('dev','我来试试！')])
  if(a.stage===10)return chat(id,'找到问题了！程序还以为你能穿墙。这是我整理的编程课，学完可以自己接活。',[talkBtn('learn',s.course?'我学过了，领 1,200 元项目费':'收下课程，解锁接单写代码')])
  return chat(id,'你有没有发现，盯着分时图和盯着程序报错，表情一模一样？',[a.stage===9?btn('locate:station','去驿站接单'):btn('shop','看看编程课'),btn('visit:cafe','进咖啡馆')])
 }
 if(id==='zhou'||id==='station'){
  const dest=['k','uncle','wang','lin'][a.deliveries%4]
  const blocked=s.energy<18||a.sideDay===date()
  return chat('zhou',a.parcel?'你手里还有一单，先送给'+here(a.parcel.to).name+'吧。':a.sideDay===date()?'今天的急件已经送完了。再上个班？':'这里有件急件要送给'+here(dest).name+'，跑一趟？每天只有一件，不占打工次数。',[
   a.parcel?btn('locate:'+a.parcel.to,'导航到收件人'):btn('story:parcel',a.sideDay===date()?'明天再来接件':s.energy<18?'精力不足':'接急件 · 精力 -18','primary',blocked),
   btn('work','找一份工作')])
 }
 if(id==='home')return travel(false)
 if(id==='hall')return show(icon('bars')+'上海证券营业部','<div class="stack" id="liveHall">'+hallQuotes()+'</div>'+
  btn('terminal','打开交易终端','primary')+btn('market:overview','大盘与板块')+btn('stocks','行情列表')+btn('positions','我的持仓'))
 if(id==='store')return shopView()
 if(id==='cafe')return show('紫藤咖啡馆','<p>靠窗的座位正好空着。这里有咖啡，也有几张房产和二手车的传单。</p>'+streetJob(5)+btn('rest','趴着眯一会儿')+btn('estate','看看房子和车')+btn('locate:lin','和小林聊聊'))
}
function hallQuotes(){
 const a=local()
 return line('上证指数 '+fmt(quote(0).price),colorNum(quote(0).change,'%'))+
  (a.stage===5?row('tipstock',stocks[a.hint.id].name+' · '+fmt(quote(a.hint.id).price)+' 元','约定揭晓日 '+dateStr(calendar[a.hint.end]),'看盘'):'')
}
function startRumor(){
 const a=local()
 const pool=stocks.map((o,id)=>id).filter(id=>id&&quote(id,calendar[s.day]).open&&quote(id).price>0)
 if(!pool.length)return toast('等开盘后再来找爷叔吧')
 const id=pool[(s.day+3+a.round*11)%pool.length]
 a.hint={id,at:s.day,end:Math.min(s.day+3,calendar.length-1),price:quote(id).price,verified:false}
 a.stage=3
 if(a.hint.end===s.day){a.stage=11;updateTown();return chat('uncle','收盘了，明年再聊吧。',[btn('close','明年见')])}
 updateTown();story('whisper')
}
function refreshRumor(){
 const a=local(),h=a.hint
 if(!h||a.stage<3||a.stage>5||s.day<h.end)return
 if(a.stage!==5){a.stage=a.round?11:2;a.hint=null;return}
 let units=1,div=0
 for(let i=h.at+1;i<=h.end;i++){
  const q=quote(h.id,calendar[i]);if(!q.open)continue
  const [cash,extra]=bonus(q.r);div+=units*cash;units*=1+extra
 }
 h.move=round2((units*quote(h.id,calendar[h.end]).price+div-h.price)/h.price*100)
 h.correct=h.up?h.move>0:h.move<=0
 a.stage=6
 log('际遇','爷叔的消息已到期，回街区找他对答案。')
}
function story(step){
 const a=local(),h=a.hint,name=h?stocks[h.id].name:''
 const remember=(stage)=>{a.stage=stage;updateTown()}
 switch(step){
 case 'ask':case 'hungry':
  bond('uncle');remember(1)
  return chat('uncle',(step==='ask'?'网名都是他们起的。':'你倒是想得周到。')+'帮我去右边面馆取碗葱油拌面，报我名字。等你回来，有桩事只告诉你一个人。',[btn('locate:noodle','带我去上海面馆','primary'),btn('close','我自己走过去')])
 case 'take':
  remember(2);return show('取餐成功','<p>葱油的香味从袋子里钻出来。爷叔还在营业部外等你。</p>'+btn('locate:uncle','回去找爷叔','primary')+btn('close','自己走过去'))
 case 'give':
  return chat('uncle','来，坐近点。昨天我一个老同学的表弟，在电梯里听到两个人说话。他说……算了，你还是别听了。',[talkBtn('press','面都取了，您倒是说呀！'),talkBtn('press','这消息转了几手了？')])
 case 'press':if(!a.paid){a.paid=true;bond('uncle');earn(88);log('际遇','帮爷叔取面，收到 88 元跑腿红包。')}return startRumor()
 case 'repeat':return startRumor()
 case 'whisper':
  return chat('uncle',['嘘，我有个“内部消息”……听说 ','说出来你别笑，今早卖豆浆的阿姨也在聊 ','这回消息来自理发店。老板边剪头发边说，','知道那边戴眼镜的老王吗？他在三人群里悄悄说，'][a.round%4]+name+' 要有大动作！我押它到 '+dateStr(calendar[h.end])+' 收盘会涨。敢不敢在纸上写下你的判断？',[
   talkBtn('check','消息哪来的？我去找 K姐。'),talkBtn('yes','跟您猜涨 · 只记在纸上'),talkBtn('no','我猜不涨 · 只记在纸上'),btn('close','容我再想想')])
 case 'check':remember(4);return visit('uncle')
 case 'verify':{
  const q=quote(h.id),r=stocks[h.id].rows[q.end-6]
  if(!h.verified){bond('k');h.verified=true;updateTown()}
  return chat('k','这“内部消息”是群里接龙的段子，连公司名都换了三回。'+name+' 现在 '+fmt(q.price)+' 元，近五个交易日'+(r?'涨跌 '+signed((q.price*100/r[2]-1)*100)+'%':'数据不全')+'。跟爷叔玩个猜涨跌就好，猜中还有 300 元游戏奖金。',[talkBtn('yes','记下我的判断 · 涨'),talkBtn('no','记下我的判断 · 不涨')])
 }
 case 'yes':case 'no':
  h.up=step==='yes';remember(5)
  log('际遇','纸上对赌「'+name+'」猜'+(h.up?'涨':'不涨')+'，没有交易。')
  return show('纸上对赌 · '+name,line('起点价',fmt(h.price)+' 元')+line('约定日',dateStr(calendar[h.end]))+'<p>传闻为虚构，未下单。用实际历史收盘和分红送转验证，猜中得 300 元，找 K姐核实过再加 150 元。</p>'+btn('close','等到揭晓日','primary'))
 case 'truth':
  return chat('uncle',dateStr(calendar[h.end])+'，'+name+' 涨跌 '+signed(h.move)+'%。'+(h.move>0?'这次蒙对了！说真的，我连消息最初是谁发的都不知道。':'唉，发消息那人已经把群退了。')+' 你猜'+(h.up?'涨':'不涨')+'，'+(h.correct?'猜中了！':'猜错了。')+'下次还敢信小道消息吗？',[talkBtn('collect','收下结果，记进见闻录')])
 case 'collect':{
  if(a.stage!==6)return
  const gift=(h.correct?300:0)+(h.verified?150:0)
  earn(gift);bond('uncle');adjust(0,0,h.correct?8:2);a.round++
  a.history.unshift({name,day:calendar[h.end],move:h.move,correct:h.correct})
  a.before=journey().duels
  a.hint=null;remember(a.round===1?7:11)
  if(gift)celebrate()
  return chat('uncle','这一回你得了 '+gift+' 元。'+(a.round===1?'那边长椅旁的老王爱跟人比看盘。去跟他较量一把，告诉他是我派你来的。':'下次再来，兴许我又听到什么了。'),[btn('journal','翻看见闻录'),a.round===1?btn('locate:wang','去挑战老王','primary'):btn('close','回头见')])
 }
 case 'chart':return chat('k','我把每笔成交标在日 K 上。B 是买入，S 是卖出。你回去点股票名称，就能切换股票看记录。',[btn('terminal','打开交易终端','primary')])
 case 'wang':return chat('wang','名字得响亮，比赛可得看十日均线。高于均线我就满仓，低一点就半仓，低 3% 以上就空仓。',[btn('arena',icon('cup')+'进入 K 线擂台','primary')])
 case 'dev':bond('lin');remember(9);return visit('lin')
 case 'learn':
  if(s.course)earn(1200);else s.course=true
  bond('lin',2);remember(11);log('成就','完成沪上街区故事，成为小林的搭档。')
  finish('街区故事通关！可继续找爷叔听传闻。');celebrate();return
 case 'parcel':{
  if(a.parcel||a.sideDay===date()||s.energy<18)return
  a.parcel={to:['k','uncle','wang','lin'][a.deliveries%4],fee:188+Math.min(5,a.bond.zhou||0)*25+(raining()?80:0)}
  a.sideDay=date();adjust(-18);updateTown()
  return chat('zhou','送给'+here(a.parcel.to).name+'，跑腿费 '+a.parcel.fee+' 元。导航也能带你过去。',[btn('goal','出发！','primary'),btn('close','我自己走')])
 }
 }
}

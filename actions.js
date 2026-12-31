function large(id){
 const item=chartItem(id)
 show(item.name+(item.simulated?' · 模拟行情':'')+' · <span id="largeDate">'+dateStr(period===-1?date():calendar[s.day])+'</span>',`<div id="liveDetail">${indexDetail(item)}</div><div class="tools"><div>${periods()}</div><span id="bigMa"></span></div><div class="graph" id="large" data-stock="${id}"><canvas></canvas><div hidden class="tooltip"></div></div><small><b class="gold" id="detailTime">${phase()} ${clockLabel()}</b> · ${period===-1?'蓝线为现价，金线为均价':'不复权 K 线'} · 下方为成交量 · 滑动查看详情</small>`,true)
 chart(id,true)
}
function ending(){
 milestones();save()
 const l=s.life,F=l.family,biz=l.jobs.findIndex(c=>c.owner)
 const household=F.partner?here(F.partner).name+(F.child?'和小禾':''):''
 const hunger=s.ended.startsWith('饱腹归零'),mood=s.ended.startsWith('心情归零')
 const title=hunger?'忘了吃饭':mood?'给自己放个假':!s.health?'身体是本钱':worth()<0?'负债前行':worth()>=2000000?'财务自由':biz>=0&&l.returns+l.wages>s.profit?'弄堂实业家':F.child?'一家人的上海':s.house&&s.car?'有房有车':s.worked>200&&s.income>s.profit?'打工之王':s.profit>0?'穿越牛熊':s.trades?'股海浮沉':'空仓大师'
 const epilogue=hunger?'后来你养成了一个习惯，开盘前先把早饭吃完。':mood?'某个周一，你带着橘子在窗边晒了一个上午的太阳。':s.health<30?'你终于学会按时吃饭。多年后，你最喜欢的数字是体检单上的正常指标。':biz>=0&&l.returns+l.wages>s.profit?'最初只想补仓，后来有了自己的'+paths[biz][4]+'。如今不管大盘什么颜色，你的招牌每晚都亮着。':F.child?'你教小禾认得的第一个数字，是家里的门牌号。后来孩子把你和'+here(F.partner).name+'画在了同一扇窗里。':s.house?'多年后，橘子依然爱趴在窗台上。你偶尔打开行情软件，更多的时候只看窗外。':s.profit<0?'回头看，最难熬的那根阴线，早已缩成屏幕上的一个小点。生活还在继续。':'日子一天天过去。退休那天，你把第一张交割单夹进相册，带着家人去看海。'
 show('人生结局 · '+title,`<p>${s.ended}</p><h3>${age()} 岁 · 身家 ¥${fmt(worth())}</h3>${netGraph()}${line('历经 '+days()+' 个交易日','交易 '+s.trades+' 次')}${line('交易盈亏',colorNum(s.profit))}${line('打工及其他收入',fmt(s.income)+' 元')}${line('安家情况',homes[s.house][0]+' · '+cars[s.car][0])}${household?line('一起走过',household):''}${biz>=0?earnedLine('经营收入',l.returns):''}<p>${epilogue}</p><small>成就　${s.medals.join(' · ')||'平凡亦是福'}</small>${btn('parallel',icon('bars')+'平行人生 · 生成纪念海报','primary')+btn('film',icon('book')+'回放我的人生','primary')+btn('album','翻阅相册')+btn('reset','再来一局','primary')+btn('load','读取手动存档','btn',!read('manual'))}`,false,true)
}
function settings(){
 const slot=read('manual')
 show('设置与存档',`<p>每次操作后会在此浏览器自动保存。手动存档可以保留一个回溯点。</p>
 ${line('手动存档',slot?dateStr(slot.s.civilDate??calendar[slot.s.day])+' · 第 '+civilDays(slot.s)+' 天':'暂无')}
 <div class="inline">${btn('manual','手动存档')+btn('load','读档','btn',!slot)}</div>
 ${btn('album','人生相册')+btn('slips','消费回顾与提醒')+btn('profile','我的人生档案')+btn('ambiance','设置房间天气')+btn('journal','街区见闻录')+btn('source','行情来源与规则')+btn('reset','重新开局')+btn('retire','提前退休，结算人生')}`)
}
function reset(firstGame=false){
 show('新的股民人生',`<div class="prologue"><canvas id="opening" width="384" height="125" aria-label="沪上黄昏"></canvas><b>大<span>A</span>人生</b><small>沪上 · 股民生存记</small></div><label for="mode">开局模式</label>
 <select id="mode">
  <option value="adventure">股海冒险 · 随机时间</option>
  <option value="rewind">时光回溯 · 指定时间</option>
 </select>
 <small id="randomHint">从 ${dateStr(adventureDates[0])} 至 ${dateStr(adventureDates.at(-1))} 的交易日中随机抽取一天。</small>
 <label id="dateLabel" for="start" hidden>入市时间</label><select id="start" hidden><option value="20040625">2004 年 · 中小板开板</option><option value="20070101">2007 年 · 全民炒股</option><option value="20071016">2007 年 · 十月沪上</option><option value="20081028">2008 年 · 十月街头</option><option value="20140603">2014 年 · 牛市前夜</option><option value="20141117">2014 年 · 沪港通</option><option value="20150612" selected>2015 年 · 站上五千点</option><option value="20180102">2018 年 · 风云再起</option><option value="20190722">2019 年 · 科创板</option><option value="20200102">2020 年 · 新十年</option><option value="20240102">2024 年 · 绝地反击</option><option value="20240924">2024 年 · 九月新闻</option></select>
 <label>启动资金</label><select id="fund"><option value="5000">5,000 元 · 白手起家</option><option value="100000" selected>100,000 元 · 普通散户</option><option value="500000">500,000 元 · 家有积蓄</option></select>
 <label>入市年龄</label><select id="years"><option>22</option><option selected>26</option><option>35</option><option>45</option><option>55</option></select>
 <small>背包里有两个饭团和一只捏捏牛。按 B 打开，别让饱腹或心情降到 0。</small>
 ${firstGame?'':'<small>开始后将替换当前自动存档，手动存档不变。</small>'}
 ${btn('start','开始新人生','primary')}${s.ended?btn('end','返回结局'):''}`,false,firstGame||!!s.ended)
 stageLoop($('opening'),(p,t)=>{crossing(p,reduce.matches?0:t,true);return reduce.matches})
 $('mode').onchange=()=>{
  const random=$('mode').value==='adventure'
  $('randomHint').hidden=!random
  $('dateLabel').hidden=random
  $('start').hidden=random
 }
}
function help(){
 show('玩法说明',`<h3>在上海活下去，顺便赚点钱。</h3><p>买入后打开信封里的「股东手记」，委托街坊查证、到街上见证人、拆包裹。在「隔夜选股」交给小林选条件，次早 09:00 收报告。即使清仓，已收到的来信和约定也一直保留。企业故事、线索和纪念品为虚构，猜测不会下单。</p><p>点顶部「沪上人生」，找街坊、约会、规划职业或存首付。点背包或按 B 吃饭、换装、玩玩具、用钥匙。每 20 分钟消耗 1 点饱腹，每 4 小时消耗 1 点心情，饿着还会额外掉心情。饱腹或心情到 0，本局结束。背包里的自动加餐只用已有食物。</p><p>点街上的公文包接单，点任务卡寻路，靠近金色目标按 E 或点绿色按钮。接单后可以边工作边看盘，完工才结薪。点「平行人生」随时对照别的选择，生成纪念海报。</p><p>点击店铺或人物自动走过去，手机可在街道拖动摇杆，也可以用方向键或 WASD 移动，Shift 跑步，E 互动，M 打开地图。走路、进店、接单时随行看盘持续更新，窄屏点行情条展开分时和 K 线。按 Q 或点手机可以换股。点左下角任务可以自动寻路。在股友小镇的地图里点「老王·擂台」，找老王聊聊就能挑战或继续 K 线擂台。先和爷叔聊聊，游戏里的“内部消息”都是虚构的，纸上对赌不会替你下单。</p><p>在家摆好交易电脑，或使用爱疯duo手机即可交易。从滨江路去金融街可开车上高架，也可到码头乘船。点「我的持仓」可以翻看成交回单。到驿站接急件赚跑腿费，点信封回复消息，完成委托解锁新奖励。</p><p>回家点「我的家」走动、买家具、布置房间。点击物品使用，靠近也能按 E 互动。街区点击车或右下角座驾图标，点地图切换街区，选目的地后到 P 位下车。小电驴能去滨江路，汽车能去滨江路和金融城。相册保存交房、提车和人生片段，消费回顾可关闭提醒。</p><p>点击股票名称选股，时钟以 48 倍速运行，现实 30 分钟过一天。交易日 09:30 至 11:30、13:00 至 15:00 可买卖，每 1.25 秒走一个模拟交易分钟。「连播」每秒走 10 个游戏分钟，收盘或触发价格提醒时恢复常速。交易日 15 点有收盘动画，点「今日盈亏」可翻最近 20 份账单。点股票市场上方的快进可直达午后、收盘或下次开盘。休市日可以打工和逛街。遇到人生选择时暂停，关闭页面后保留进度。</p><p>每天最多打两份工、午睡一次。点时钟旁的「提前睡觉」直接到次日早上 ${minuteText(wakeMinute)}，正常结算一天开支，周末也会逐日经过。买汽车解锁跑滴滴，小电驴提高送餐收入，上编程课可以接单。摸摸猫也能改善心情。点头像可以试穿套装、帽子和眼镜，购买后在「我的衣柜」免费换装。拍照会留下当天的穿搭。</p><p>当前房租每天 ${streetPrices().rent} 元，生活费每天 ${streetPrices().food} 元，价格随年代变化，周末也要付。现金为负会损害健康和心情，可卖股、卖房或打工偿还。长期心情低落、精力透支也会影响健康。</p><p>活到 2025 年底，或从设置里提前退休。饱腹、心情、健康任一归零，或净资产低于负两万元会提前结局。你也可以在设置里重新开局，选择「股海冒险」随机入市，或用「时光回溯」指定入市时间。</p>${btn('source','查看交易规则')+btn('close','开始打拼','primary')}`)
}
function source(){
 const simulated=stocks.filter(item=>item.simulated).length
 show('行情与模拟规则',`<p>行情来自腾讯财经历史日 K 接口，离线快照覆盖 2004 至 2025 年的上证指数、深证成指、创业板指（自 2010 年 6 月起）和 ${stocks.length-1-simulated} 只 A 股。${simulated?'另有 '+simulated+' 只标为「模拟」，日线按指数走势和随机波动生成，无真实分红送转。':''}股票使用谐音名，可按原名或代码搜索。数据仅用于游戏，非实时，不构成投资建议。</p><p>涨跌统计、排行和板块只覆盖游戏股票池。${simulated?'「仅历史」可排除模拟股票。':''}板块为游戏分组，按有可比行情的成分股等权平均涨跌幅计算，剔除当日停牌股。近 5 日和 20 日按交易日计，分红送转按单日涨跌幅连乘处理。休市时展示上一交易日数据。</p><p>游戏根据当日开高低收及总成交量生成分时图，分钟走势、分时成交量与均价为虚构，读档后走势保持一致。仅在游戏交易时段按确认时的模拟现价成交。买入每手 100 股，下一交易日可卖。停牌时沿用最近收盘估值。佣金按 0.03% 计算，最低 5 元，卖出另收 0.05%。不模拟涨跌停排队或滑点。</p><p>按行情附带的分红送转记录在除权日结算，可能有缺漏。图表保留除权缺口。行情、费用及成交均为简化回放。</p><p>净资产为现金、家庭存款、持仓和房车购入价之和，减去未还本金，家具计入生活开支，今日盈亏只统计证券变动、红利和交易费。生活设定、房价和工资为虚构。</p>${btn('close','知道了','primary')}`)
}
function actions(act){
 const [a,v,u]=act.split(':'),id=Number(v)
 if(['bag','jump','sleep','skipTime','goDate','buy','sell','reset','settings','restore'].includes(a)&&streaming){
  streaming=false;drawClock();syncStream()
 }
 if(postAction(a,v,u)||bagAction(a,v)||lifestyleAction(a,v,u)||marketAction(a,v)||lifeAction(a,v,u))return
 if(a==='period'){
  period=id;$('periods').innerHTML=periods();chart();paintMonitor()
  if(modal.open&&$('large'))large(Number($('large').dataset.stock))
  return
 }
 switch(a){
  case 'nightReply':meetNightNeighbor(v,true);break
  case 'night':nightOrder(v,Number(u));break
  case 'pc':computerView(v);break
  case 'deskTrade':dismiss();marketUI.tab='stock';openExchange();break
  case 'dockOpen':toggleMonitor();break
  case 'stream':toggleStream();break
  case 'closings':closingBook();break
  case 'hideSlip':hideClosing();break
  case 'street':travel(true);break
  case 'terminal':
   if(outdoors()&&hasTradingPhone()&&!atHallDoor()){openPocket();break}
   marketUI.tab='stock'
   if(!atHallDoor()&&!s.atHall&&!placed(tradingComputer))locate('hall')
   else openExchange()
   break
  case 'inside':travel(false);break
  case 'guide':guide();break
  case 'pocket':openPocket();break
  case 'pocketList':openPicker(v);break
  case 'pocketSelect':pickQuote(id);break
  case 'pocketHome':marketUI.tab='stock';travel(false);document.querySelector('.exchange').scrollIntoView({block:'nearest'});break
  case 'tickets':orderBook(id||0);break
  case 'mall':mallView();break
  case 'inspectGift':inspectGift(v);break
  case 'buyLuxury':
   if(!buyLuxury(v))return toast('请在中央商场购买，并确认现金充足')
   updateTown()
   if(s.ended)return ending()
   openBag('gifts',v,luxuryGoods[v].name+' 已放入背包');break
  case 'bagTabGifts':openBag('gifts');break
  case 'presents':pickGift(v);break
  case 'recipients':pickRecipient(v);break
  case 'wrapGift':wrapGift(v,u);break
  case 'giveLuxury':giftReceipt(v,u);break
  case 'outing':outing(v,u,act.split(':')[3]);break
  case 'journal':journal();break
  case 'goal':navigateDuty();break
  case 'locate':locate(v);break
  case 'zoom':view.zoom=!view.zoom;$('lensKey').setAttribute('aria-pressed',String(view.zoom));resizeWorld();break
  case 'interact':if(nearest)visit(nearest.id);break
  case 'visit':visit(v);break
  case 'story':story(v);break
  case 'tipstock':actions('select:'+local().hint.id);break
  case 'meal':{
   const key=id?'croaker':'onion',err=packMeal(key,streetPrices().meals[id])
   if(err)return toast(err)
   render();openBag('food',key,'阿岚把面打包好了。');break
  }
  case 'tailor':fittingRoom();break
  case 'lookPhoto':outfitPhoto();break
  case 'dressing':fittingRoom(true);break
  case 'closet':closet();break
  case 'wear':putOn(id);break
  case 'ambiance':ambiance();break
  case 'weather':journey().background=id;finish();break
  case 'mail':mail();break
  case 'letter':letter(v);break
  case 'reply':answer(v,Number(u));break
  case 'arena':arena();break
  case 'fight':startFight();break
  case 'bet':bet(id);break
  case 'close':dismiss();break
  case 'sound':sound=!sound;render();if(sound)beep();toast(sound?'音效已开启':'音效已关闭');break
  case 'manual':if(save('manual')){settings();toast('手动存档已保存')}else toast('存档失败');break
  case 'load':{
   const slot=read('manual')
   if(slot)show('读取手动存档','<p>将替换当前进度，回到 '+dateStr(slot.s.civilDate??calendar[slot.s.day])+'。</p>'+btn('restore','确认读档','primary')+(s.ended?btn('end','取消'):''),false,!!s.ended)
   break
  }
  case 'getMorePrices':gameBoot.completeMarket();break
  case 'restore':
   if(gameBoot.notice()&&gameBoot.required(read('manual')?.s).length){
    gameBoot.completeMarket()
    toast('正在载入存档所需的行情，完成后再读取。');break
   }
   restore('manual');finish('已读取存档');break
  case 'reset':reset();break
  case 'start':{
   const adventure=$('mode').value==='adventure'
   const start=adventure?randomStart():Number($('start').value)
   s=newLife(start,Number($('fund').value),Number($('years').value))
   s.mode=$('mode').value
   beginSession(true);startChronicle();resetMarket();period=-1
   finish()
   if(firstLaunch){
    firstLaunch=false
    startClock()
   }
   break
  }
  case 'retire':show('确定要退休吗？','<p>退休后本局将结算，可先手动存档。</p>'+btn('retired','确认退休','primary')+btn('settings','再想想'));break
  case 'retired':s.ended='你主动选择告别股市。以后的日子，涨跌都和你无关了。';finish();break
  case 'end':ending();break
  case 'help':help();break
  case 'source':source();break
  case 'settings':settings();break
  case 'positions':positions();break
  case 'profile':profile();break
  case 'resolve':result(resolveEvent(id),'新的经历已写入日志');break
  case 'buy':case 'sell':trading(a==='sell');break
  case 'minus':case 'plus':case 'ratio':{
   const input=$('quantity'),max=+input.max
   input.value=a==='ratio'?id===1?max:Math.min(max,Math.max(100,Math.floor(max/id/100)*100)):Math.min(max,Math.max(100,100*(Math.floor(Number(input.value)/100)+(a==='plus'?1:-1))))
   input.oninput();break
  }
  case 'confirm':submitOrder(!!id);break
  case 'stocks':stockTab=0;stockList();break
  case 'tab':stockTab=id;stockList();break
  case 'select':
   if(outdoors()&&hasTradingPhone()&&!atHallDoor())pickQuote(id)
   else{marketUI.tab='stock';s.stock=id;openExchange()}
   break
  case 'expand':large(s.stock);break
  case 'index':large(id||0);break
  case 'logs':show('人生日志',s.log.map(l=>entry(l)).join('')+'<small>保留最近 500 条记录</small>');break
  case 'shop':shopView();break
  case 'estate':estate();break
  case 'asset':asset(v,+u);break
  case 'work':workView();break
  case 'job':job(id);break
  case 'leaveDuty':pauseDuty();finish('工作已暂停，点工单即可继续');break
  case 'dropDuty':dropDuty();break
  case 'abandonDuty':pauseDuty(true);render();workView();break
  case 'jump':jumpMenu();break
  case 'skipTime':skipTime(id);break
  case 'alerts':alertsMenu();break
  case 'target':$('alertTarget').value=(quote().price*(1+id/100)).toFixed(2);break
  case 'setAlert':addAlert();break
  case 'removeAlert':s.priceAlerts.splice(id,1);save();drawAlerts();drawSession();if(outdoors())syncPocket();break
  case 'sleep':bedtime();break
  case 'rest':result(rest(),'午觉睡醒了，精力 +'+(placed(3)?60:45));break
  case 'cat':{
   const msg=pet()
   if(msg)finish(msg)
   else toast('橘子睡着了，明天再来吧。')
   break
  }
  case 'talk':{
   const list=['涨了怕踏空，跌了怕套牢。','先定个小目标，买辆车。','账户可以绿，生活得红火。','我研究了一晚上，决定睡觉。','今天的我，比昨天更懂风险。']
   say(list[(list.indexOf(s.speech)+1)%list.length]);render();break
  }
 }
}
document.addEventListener('keydown',e=>{
 if(e.key.toLowerCase()!=='b'||e.repeat||e.altKey||e.metaKey||e.ctrlKey||document.body.classList.contains('loading'))return
 if(!modal.open&&!s.ended&&s.event===null)actions('bag')
 else if(modal.open&&modal.classList.contains('bagPanel'))dismiss()
})
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(!button||button.disabled)return
 $('toast').className=''
 const act=button.dataset.act
 if(act!=='sound')beep(act.startsWith('confirm')?1:0)
 actions(act)
})
modal.addEventListener('cancel',e=>{if(modal.dataset.lock==='yes')e.preventDefault()})
modal.addEventListener('click',e=>{if(e.target===modal&&modal.dataset.lock!=='yes')dismiss()})
modal.addEventListener('close',()=>{if(!modal.open){if(content.contains($('toast')))document.body.append($('toast'));content.replaceChildren();dockScreen()}})
let firstLaunch
gameBoot.start(()=>{
 firstLaunch=!restore('auto')
 return ()=>{
  if(firstLaunch)reset(true)
  else{
   render()
   if(s.ended)ending()
   else if(s.event!==null)lifeEvent()
   startClock()
  }
  requestAnimationFrame(animate)
  new ResizeObserver(()=>chart()).observe($('graph'))
  window.addEventListener('resize',()=>{
   if(modal.open&&$('large'))chart(Number($('large').dataset.stock),true)
   if(modal.open&&$('pocketChart'))refreshPocket()
  })
 }
})


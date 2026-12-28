function large(id){
 show(stocks[id].name+' · '+dateStr(date()),`<div class="tools"><div>${periods()}</div><span id="bigMa"></span></div><div class="graph" id="large" data-stock="${id}"><canvas></canvas><div hidden class="tooltip"></div></div><small>不复权 K 线 · 下方为成交量 · 移动指针查看详情</small>`,true)
 chart(id,true)
}
function speed(){
 show('快速推进',`<p>沿用当前持仓，按交易日逐日结算。大涨大跌和入市周年可能触发际遇，每 37 个交易日还会遇到一次选择。</p>
 ${btn('auto',autoJob?'✓ 自动打工和处理际遇':'□ 自动打工和处理际遇')}
 <small>${autoJob?'每天尽量打一份工，优先开车、编程或送外卖。精力、心情或健康偏低会休息，遇到际遇自动选第二项。':'只结算持仓和日常开销。遇到人生选择时暂停。'}</small>
 ${[5,20,60,240].map(n=>row('skip:'+n,'推进 '+n+' 个交易日','到 '+dateStr(calendar[Math.min(s.day+n,calendar.length-1)]),'»')).join('')}`)
}
function skip(n){
 const cash=s.cash,profit=s.profit,inc=s.income,exp=s.expenses
 const moved=advance(n,n>1&&autoJob)
 finish()
 if(moved>1&&!modal.open)show('度过了 '+moved+' 个交易日',line('当前日期',dateStr(date()))+line('交易盈亏',colorNum(round2(s.profit-profit)))+line('打工及其他收入',fmt(s.income-inc)+' 元')+line('生活开销',fmt(s.expenses-exp)+' 元')+line('现金变化',colorNum(round2(s.cash-cash)))+btn('close','回到今天','primary')+btn('speed','继续快进'))
}
function ending(){
 const title=!s.health?'身体是本钱':worth()<0?'负债前行':worth()>=2000000?'财务自由':s.house&&s.car?'有房有车':s.worked>200&&s.income>s.profit?'打工之王':s.profit>0?'穿越牛熊':s.trades?'股海浮沉':'空仓大师'
 const epilogue=s.health<30?'你终于学会按时吃饭。多年后，你最喜欢的数字是体检单上的正常指标。':s.house?'多年后，橘子依然爱趴在窗台上。你偶尔打开行情软件，更多的时候只看窗外。':s.profit<0?'回头看，最难熬的那根阴线，早已缩成屏幕上的一个小点。生活还在继续。':'日子一天天过去。退休那天，你把第一张交割单夹进相册，带着家人去看海。'
 show('人生结局 · '+title,`<p>${s.ended}</p><h3>${age()} 岁 · 身家 ¥${fmt(worth())}</h3>${netGraph()}${line('历经 '+days()+' 个交易日','交易 '+s.trades+' 次')}${line('交易盈亏',colorNum(s.profit))}${line('打工及其他收入',fmt(s.income)+' 元')}${line('安家情况',homes[s.house][0]+' · '+cars[s.car][0])}<p>${epilogue}</p><small>成就　${s.medals.join(' · ')||'平凡亦是福'}</small>${btn('reset','再来一局','primary')+btn('load','读取手动存档','btn',!read('manual'))}`,false,true)
}
function settings(){
 const slot=read('manual')
 show('设置与存档',`<p>每次操作后会在此浏览器自动保存。手动存档可以保留一个回溯点。</p>
 ${line('手动存档',slot?dateStr(calendar[slot.s.day])+' · 第 '+(slot.s.day-slot.s.start+1)+' 天':'暂无')}
 <div class="inline">${btn('manual','手动存档')+btn('load','读档','btn',!slot)}</div>
 ${btn('profile','我的人生档案')+btn('ambiance','设置房间天气')+btn('journal','街区见闻录')+btn('source','行情来源与规则')+btn('reset','重新开局')+btn('retire','提前退休，结算人生')}`)
}
function reset(){
 show('新的股民人生',`<label>入市时间</label><select id="start"><option value="20070101">2007 年 · 全民炒股</option><option value="20140603">2014 年 · 牛市前夜</option><option value="20150612" selected>2015 年 · 站上五千点</option><option value="20180102">2018 年 · 风云再起</option><option value="20200102">2020 年 · 新十年</option><option value="20240102">2024 年 · 绝地反击</option></select>
 <label>启动资金</label><select id="fund"><option value="5000">5,000 元 · 白手起家</option><option value="100000" selected>100,000 元 · 普通散户</option><option value="500000">500,000 元 · 家有积蓄</option></select>
 <label>入市年龄</label><select id="years"><option>22</option><option selected>26</option><option>35</option><option>45</option><option>55</option></select>
 <small>开始后将替换当前自动存档，手动存档不变。</small>
 ${btn('start','开始新人生','primary')}${s.ended?btn('end','返回结局'):''}`,false,!!s.ended)
}
function help(){
 show('玩法说明',`<h3>在上海活下去，顺便赚点钱。</h3><p>点击店铺或人物自动走过去，手机可在街道拖动摇杆，也可以用方向键或 WASD 移动，Shift 跑步，E 互动，M 打开地图。点左下角任务可以自动寻路。先和爷叔聊聊，游戏里的“内部消息”都是虚构的，纸上对赌不会替你下单。</p><p>回家看盘可以交易、摸猫、换装和打工。到驿站玩街机赚奖金，点信封回复消息，完成委托解锁新奖励。</p><p>点击股票名称选股，买入后按「下一天」查看盈亏。红涨绿跌，图表只显示当日及之前的行情。右上角小箭头可以快速推进。</p><p>每天最多打两份工、休息一次。买车解锁跑滴滴，上编程课可以接单。摸摸猫也能改善心情。点头像查看身家和成就。</p><p>房租每天 55 元，生活费每天 32 元，周末也要付。现金为负会损害健康和心情，可卖股、卖房或打工偿还。长期心情低落、精力透支也会影响健康。</p><p>活到 2025 年底，或从设置里提前退休。健康降至零或净资产低于负两万元会提前结局。你也可以在设置里重选入市年份、本金和年龄。</p>${btn('source','查看交易规则')+btn('close','开始打拼','primary')}`)
}
function source(){
 show('行情与模拟规则',`<p>行情来自腾讯财经历史日 K 接口，离线快照覆盖 2004 至 2025 年的上证指数和 20 只 A 股。个股按上市时间开放，名称统一用简称。数据仅用于游戏，非实时，不构成投资建议。</p><p>使用不复权收盘价模拟成交。买入每手 100 股，次日可卖。停牌时沿用最近收盘估值。佣金按 0.03% 计算，最低 5 元，卖出另收 0.05%。不模拟涨跌停排队或滑点。</p><p>按行情附带的分红送转记录在除权日结算，可能有缺漏。图表保留除权缺口。行情、费用及成交均为简化回放。</p><p>总资产为现金、持仓和房车原价之和，今日盈亏只统计证券变动、红利和交易费。生活设定、房价和工资为虚构。</p>${btn('close','知道了','primary')}`)
}
function actions(act){
 const [a,v,u]=act.split(':'),id=Number(v)
 if(a==='period'){
  period=id;$('periods').innerHTML=periods();chart()
  if(modal.open&&$('large'))large(Number($('large').dataset.stock))
  return
 }
 switch(a){
  case 'street':travel(true);break
  case 'inside':travel(false);break
  case 'guide':guide();break
  case 'journal':journal();break
  case 'goal':locate(mission()[2]);break
  case 'locate':locate(v);break
  case 'zoom':view.zoom=!view.zoom;resizeWorld();break
  case 'interact':if(nearest)visit(nearest.id);break
  case 'visit':visit(v);break
  case 'story':story(v);break
  case 'forecast':forecast();break
  case 'tipstock':s.stock=local().hint.id;travel(false);break
  case 'meal':if(s.cash>=(id?58:18)){spend(id?58:18);adjust(id?50:30,id?5:0,id?15:5);log('生活',id?'吃了碗黄鱼面。':'吃了碗葱油拌面。');finish('吃饱了，再去逛逛！')}break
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
  case 'arcade':arcadeMenu();break
  case 'play':arcadeReady(id);break
  case 'launch':launchArcade(id);break
  case 'lane':controlGame(id);break
  case 'cashout':cashout();break
  case 'pause':pauseGame();break
  case 'close':dismiss();break
  case 'sound':sound=!sound;render();if(sound)beep();toast(sound?'音效已开启':'音效已关闭');break
  case 'manual':if(save('manual')){settings();toast('手动存档已保存')}else toast('存档失败');break
  case 'load':if(read('manual'))show('读取手动存档','<p>将替换当前进度，回到 '+dateStr(calendar[read('manual').s.day])+'。</p>'+btn('restore','确认读档','primary')+(s.ended?btn('end','取消'):''),false,!!s.ended);break
  case 'restore':restore('manual');finish('已读取存档');break
  case 'reset':reset();break
  case 'start':s=newLife(+$('start').value,+$('fund').value,+$('years').value);period=0;finish();break
  case 'retire':show('确定要退休吗？','<p>退休后本局将结算，可先手动存档。</p>'+btn('retired','确认退休','primary')+btn('settings','再想想'));break
  case 'retired':s.ended='你主动选择告别股市。以后的日子，涨跌都和你无关了。';finish();break
  case 'end':ending();break
  case 'help':help();break
  case 'source':source();break
  case 'settings':settings();break
  case 'positions':positions();break
  case 'profile':profile();break
  case 'next':skip(1);if(s.pnl&&!modal.open)showPnl();break
  case 'skip':skip(id);break
  case 'speed':speed();break
  case 'auto':autoJob=!autoJob;save();speed();break
  case 'resolve':result(resolveEvent(id),'新的经历已写入日志');break
  case 'buy':case 'sell':trading(a==='sell');break
  case 'minus':case 'plus':case 'ratio':{
   const input=$('quantity'),max=+input.max
   input.value=a==='ratio'?id===1?max:Math.min(max,Math.max(100,Math.floor(max/id/100)*100)):Math.min(max,Math.max(100,100*(Math.floor(Number(input.value)/100)+(a==='plus'?1:-1))))
   input.oninput();break
  }
  case 'confirm':result(trade(Number($('quantity').value),!!id),id?'卖出成功':'买入成功');break
  case 'stocks':stockTab=0;stockList();break
  case 'tab':stockTab=id;stockList();break
  case 'select':s.stock=id;local().outside=false;finish();break
  case 'expand':large(s.stock);break
  case 'index':large(0);break
  case 'logs':show('人生日志',s.log.map(l=>entry(l)).join('')+'<small>保留最近 500 条记录</small>');break
  case 'shop':shopView();break
  case 'goods':result(shop(id),'已购买'+goods[id][0]);break
  case 'estate':estate();break
  case 'asset':asset(v,+u);break
  case 'deal':result(changeAsset(v,+u),'交易成功');break
  case 'work':workView();break
  case 'job':job(id);break
  case 'rest':result(rest(),'午觉睡醒了，精力 +45');break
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
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(!button||button.disabled)return
 $('toast').className=''
 const act=button.dataset.act
 if(!['lane','sound'].includes(act.split(':')[0]))beep(act.startsWith('confirm')?1:0)
 actions(act)
})
modal.addEventListener('cancel',e=>{if(modal.dataset.lock==='yes')e.preventDefault()})
modal.addEventListener('click',e=>{if(e.target===modal&&modal.dataset.lock!=='yes')dismiss()})
modal.addEventListener('close',()=>{if(!modal.open){jobScene=null;if(content.contains($('toast')))document.body.append($('toast'));content.replaceChildren()}})
restore('auto')
render()
if(s.ended)ending()
else if(s.event!==null)lifeEvent()
new ResizeObserver(()=>chart()).observe($('graph'))
window.addEventListener('resize',()=>{if(modal.open&&$('large'))chart(Number($('large').dataset.stock),true)})


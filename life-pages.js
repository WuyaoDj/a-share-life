'use strict'
const lifeBack=()=>btn('life',icon('book')+'沪上人生')
const lifePair=(...items)=>'<div class="lifePair">'+items.join('')+'</div>'
const lifeCard=body=>'<section class="lifeCard">'+body+'</section>'
const lifeBar=(pct,color='#ffcc72')=>`<div class="lifeBar"><em style="width:${clamp(pct)}%;background:${color}"></em></div>`
const mindName=()=>s.life.mind<32?'心力交瘁':s.life.mind<52?'忐忑不安':s.life.mind<82?'心平气和':'神采飞扬'
const lifeIcon=(id,label)=>icon(id)+' '+label
const earnedLine=(label,value)=>line(label,'<b class="gold">'+priceTag(value)+'</b>')
let lastReaction=null
function updateLifeHUD(){
 const l=s.life
 if(!l)return
 const promised=l.family.appointment===dayNumber()
 const b=$('lifeOpen').querySelector('b')
 b.hidden=!l.read&&!promised
 b.textContent=promised?'!':Math.min(99,l.read)
 $('climate').textContent=seasonName()+' · '+cityWeather()
 $('edition').textContent=promised?'18:00 赴约':completedDay()===date()&&headlines.some(h=>h[0]===date())?'晚报号外！':era()[1]
 const pulse=$('moodPulse')
 pulse.textContent=mindName()+'  '+l.mind+'　·　'+(l.moodLog[0]?.text||'查看心态')+'  ›'
 pulse.classList.toggle('strained',l.mind<36)
 if(!l.reaction||lastReaction===l.reaction)return
 const r=lastReaction=l.reaction
 $('talk').textContent=s.speech
 if(s.ended||r.day!==date()||minuteOfDay()-r.minute>2||modal.open)return
 const tip=document.createElement('div')
 tip.className='feeling '+(r.delta<0?'bad':'')
 tip.setAttribute('role','status')
 tip.innerHTML=icon(r.delta>0?'smile':'bolt')+r.title+' · 心态 '+signed(r.delta,0)
 document.body.append(tip);beep(r.delta>0?1:2)
 setTimeout(()=>tip.remove(),3200)
}
function lifeShow(title,body,wide=false,lock=false){
 show(title,body,wide,lock);modal.classList.add('chron')
}
function lifeResult(next,message){
 check();render()
 if(s.ended)return ending()
 if(s.event!==null)return lifeEvent()
 next()
 if(message)toast(message)
}
function skyBanner(sub){
 return `<div class="skyBanner"><canvas width="384" height="139" id="lifeSky" aria-label="上海江畔的合影"></canvas><span>${sub}</span></div>`
}
function animateBanner(){
 const f=homeFrame()
 stageLoop($('lifeSky'),(p,t)=>{lifeSky(p,t,f);return reduce.matches})
}
function chapters(){
 const l=s.life,F=l.family,best=Math.max(...l.jobs.map(rankOf))
 l.read=0;updateLifeHUD();save()
 const options=[
  ['friends','pin','街坊动态',l.posts[0]?here(l.posts[0].id).name+'更新了近况':'去见见街坊'],
  ['family','heart','爱情与家庭',talkList().length?'有 '+talkList().length+' 件事想聊聊':F.partner?here(F.partner).name+(F.appointment?' · 有约':' · 亲密 '+l.dates[F.partner].affinity):'相遇与陪伴'],
  ['career','case','职业生涯',l.jobs.some(c=>c.owner)?'今日营业中':best?'已晋升 '+best+' 级':'从第一份工作开始'],
  ['assets','house','安家计划',l.goal?assetName(l.goal.type,l.goal.id):'存钱 · 买房买车'],
  ['paper','calendar','时代剪报',era()[1]+' · '+unlockedNews().length+' 期'],
  ['parallel','bars','平行人生','如果我当时……']
 ]
 const grid=options.map(([act,id,name,sub])=>btn(act,icon(id)+'<span>'+name+'<small>'+sub+'</small></span>','chapter')).join('')
 lifeShow(lifeIcon('book','沪上人生'),skyBanner(dateStr(date())+' · '+age()+' 岁 · '+lifeTitle())+
  (F.appointment?appointmentBar():'')+
  '<div class="chapterGrid">'+grid+'</div>'+
  btn('mind',line('心态 '+l.mind+' · '+mindName(),'心路历程 ›')+lifeBar(l.mind,l.mind<36?'#80bcfa':'#78e0bb'),'lifeCard')+
  (l.goal?goalBar():'')+
  (l.notes.length?l.notes.slice(0,3).map(x=>entry([x.day,'生活',x.text])).join(''):'')+
  lifePair(btn('album',icon('book')+'人生相册'),btn('logs','全部日志')),true)
 animateBanner()
}
function mindPage(){
 const l=s.life
 lifeShow(lifeIcon('smile','心路历程'),lifeCard(line(mindName(),'心态 '+l.mind)+lifeBar(l.mind)+
  line('连续亏损',l.lowDays+' 个交易日')+line('收红的日子',l.redDays+' 天'))+
  '<p>大涨大跌、连续亏损和回本会影响心态。心态低于 32，第二天少恢复 12 点精力，心情 −2。陪亲友、赴约或睡一觉可以逐渐缓过来。</p>'+
  (l.moodLog.map(x=>line(dateStr(x.day).slice(5)+'　'+x.text,colorNum(x.n))).join('')||'<small>还没有大的心情波动。</small>')+
  lifePair(btn('family','陪家人'),btn('friends','找人聊聊'))+lifeBack())
}
function friendsPage(){
 const l=s.life
 const cards=people.map(o=>{
  const r=l.friends[o.id]
  return row('friend:'+o.id,o.name+' · '+o.role,districts[o.zone].name+' · '+itinerary(o).task,colorNum((residentValue(r)-r.personal-r.base)*100/r.base,'%'))
 }).join('')
 lifeShow(lifeIcon('pin','街坊动态'),'<small>每位街坊都用自己的模拟账户买卖，收盘后写下近况。收益率已扣除兼职补贴。</small>'+
  (l.posts.length?lifeCard(l.posts.slice(0,3).map(a=>entry([a.day,'际遇',here(a.id).name+'　'+a.text])).join('')):'')+
  '<div class="lifeCols">'+cards+'</div>'+lifePair(lifeBack(),btn('journal','街区见闻录')),true)
}
function friendCard(id,speech){
 return `<div class="lifeCard conversation"><canvas id="pal" width="86" height="86" aria-label="${here(id).name}"></canvas><div><small>${here(id).role}　交情 <span class="red">${'♥'.repeat(local().bond[id]||0)}</span>${'♡'.repeat(5-(local().bond[id]||0))}</small><p>“${speech}”</p></div></div>`
}
function seePal(id){
 stageLoop($('pal'),(p,t)=>{
  const g=p.createLinearGradient(0,0,0,86);g.addColorStop(0,'#503046');g.addColorStop(1,here(id).color)
  p.fillStyle=g;p.fillRect(0,0,86,86)
  personalSprite(p,id,43,101,t,1.08);return reduce.matches
 })
}
function residentPage(id){
 const o=here(id),prefs=neighbors[id],r=s.life.friends[id]
 const near=outdoors()&&zoneId()===o.zone&&distance(local(),o)<130
 lifeShow(o.name+' · '+prefs[0],friendCard(id,prefs[3])+blockCard(o)+line('日常',residentStatus(r))+
  line('账户 / 本金',priceTag(residentValue(r))+' / '+priceTag(r.base))+
  line('持仓',r.stock?stocks[r.stock].name+'　'+r.qty+' 股':'空仓')+
  line('交易盈亏',colorNum(round2(residentValue(r)-r.personal-r.base)))+
  line('换仓间隔 · 约 '+prefs[2]+' 个交易日','兼职补贴 '+priceTag(r.personal))+
  s.life.posts.filter(x=>x.id===id).slice(0,2).map(x=>entry([x.day,'生活',x.text])).join('')+
  btn(near?'assist:'+id:'locate:'+id,near?r.helpDay===date()?'今天已经帮过忙':prefs[4]+' · 精力 −9':'去'+districts[o.zone].name+'找'+o.name+' · '+prefs[4],'primary',near&&(s.energy<9||r.helpDay===date()))+
  (romances[id]&&s.life.dates[id]?btn('love:'+id,'一起出去走走'):'')+
  lifePair(btn('friends','其他街坊'),lifeBack()))
 seePal(id)
}
function appointmentBar(){
 const F=s.life.family,today=F.appointment===dayNumber()
 return lifeCard(line((today?'今晚':'明晚')+' 18:00','和'+here(F.partner).name+'有约')+
  lifePair(btn('goDate',today&&minuteOfDay()>=1080?'现在赴约':'快进到约定时间','primary'),btn('familyPick:cancel','商量改天')))
}
function familyPage(){
 const l=s.life,F=l.family,r=l.dates[F.partner]
 let body=(F.appointment?appointmentBar():'')+dinnerMenu()
 if(F.partner){
  const name=here(F.partner).name
  body+=row('love:'+F.partner,name+' · '+(F.married?'结婚':'恋爱')+'第 '+(dayNumber()-Math.floor(utcDate(F.married||F.started)/dayMs)+1)+' 天','一起走过 '+r.count+' 次约会　·　去约会、看纪念照','♥ '+r.affinity)
  if(!F.appointment)body+=btn('familyPick:plan','约好明晚 18:00 见面 · 守约额外 +10')
  if(F.married){
   body+=lifeCard('<h3>我们家的打算</h3>'+lifePair(...[['time','多陪家人'],['save','一起存钱']].map(([a,t])=>btn('familyPick:'+a,t,F.budget===a?'primary':'btn')))+
    '<small>多陪家人每天精力 +4、心情 +2。一起存钱每天从现金中转入家庭账户，最多 ¥35。</small>')
   if(!F.child)body+=row('welcome','迎接小禾','婚后次日起可选 · 首次支出 ¥3,000，之后每日 ¥38','了解',date()===F.married)
   else{
    const ageNow=yearsFrom(F.child)
    body+=lifeCard('<h3>小禾 · '+ageNow+' 岁</h3><p>'+(ageNow<6?'每天 ¥38。厨房门框上刻着一道道身高线。':ageNow<18?'普通班每天 ¥45，美术班每天 ¥70。'+(F.school==='art'?'今天画了一只睡在键盘上的橘子。':'今天和同学一起搭了纸房子。'):'孩子独立了，家中还挂着那幅画。')+'</p>'+
     (ageNow>=6&&ageNow<18?lifePair(...[['local','普通班'],['art','美术班']].map(([a,t])=>btn('familyPick:'+a,t,F.school===a?'primary':'btn'))):''))
   }
  }
 }else{
  body+='<p>第一次见面要亲自去石库门。可以慢慢相处，也可以一直单身。确认关系后，约会只对伴侣开放。</p>'
  body+=Object.keys(romances).map(id=>row((l.dates[id]?'love:':'locate:')+id,here(id).name,romances[id][1],l.dates[id]?'♥ '+l.dates[id].affinity:'去认识')).join('')
 }
 body+=lifeCard('<h3>爸妈来电</h3><p>“股票的事情先放一放，晚上回来吃饭吗？”</p>'+
  lifePair(btn('familyPick:visit',F.seen===date()?'今天吃过了':'回家吃饭 · 精力 −10','btn',F.seen===date()||s.energy<10),btn('familyPick:support',F.support?'暂停寄钱':'每 30 天寄 ¥600'))+
  (F.support?'<small>下次汇款 '+dateStr(dayFrom(F.next))+'</small>':''))
 lifeShow(lifeIcon('heart','爱情与家庭'),body+lifePair(lifeBack(),btn('tomorrow','睡到明早 08:00')))
}
function lovePage(id){
 const l=s.life,r=l.dates[id],F=l.family,lines=romances[id],partner=F.partner===id
 if(!r)return locate(id)
 const taken=F.partner&&!partner,answer=r.count&&r.answer===null&&!taken
 let body=friendCard(id,answer?lines[3]:noticeLook(id)+lines[2])+line('亲密度 '+r.affinity+' / 100','约会 '+r.count+' 次')+lifeBar(r.affinity,'#ff8c9b')
 if(answer)body+=lifePair(btn('answerHeart:'+id+':0',lines[4]),btn('answerHeart:'+id+':1',lines[5]))
 if(taken)body+='<small>你已经有伴侣了。可以继续做街坊，聊近况。</small>'
 else{
  if(!F.partner)body+=btn('commitLove:'+id,'表白 · 需要亲密度 40 和 2 次约会','primary',r.affinity<40||r.count<2)
  else if(!F.married)body+=btn('wedding','结婚 · 需要亲密度 75 和 5 次约会','primary',r.affinity<75||r.count<5)
  if(F.appointment)body+=F.appointment===dayNumber()&&minuteOfDay()>=1080?'<small class="gold">赶上约定了！选一种方式共度今晚，亲密额外 +10。</small>':appointmentBar()
  if(r.last===date())body+=btn('tomorrow:'+id,icon('moon')+'今天已经见过了 · 睡到明早')
  else if(F.appointment!==dayNumber()||minuteOfDay()>=1080)body+=outingsTogether().map(([title,cost,energy,points,text,ico],k)=>{
   const problem=k===2&&!s.car?'需要车':k===3&&!s.house&&!placed(6)?'需要住房或家庭影院':cost>0&&cost>s.cash?'现金不足':s.energy<energy?'精力不足':''
   return row('outingDate:'+id+':'+k,lifeIcon(ico,title),'精力 −'+energy+'　亲密 +'+points+' 起',problem||priceTag(cost),!!problem)
  }).join('')
 }
 lifeShow(lines[0]+(partner?F.married?' · 爱人':' · 恋人':' · 初识'),body+lifePair(btn('friend:'+id,'近况与委托'),btn('family','爱情与家庭')))
 seePal(id)
}
function datePhoto(id){
 const f=s.photos.slice().reverse().find(a=>a.kind==='together'&&a.withId===id)
 lifeShow('相册多了一页',stage('loveShot',f.title)+'<p>'+f.note+'</p>'+line('和'+here(id).name,'亲密度 '+s.life.dates[id].affinity)+btn('love:'+id,'再聊两句','primary')+btn('family','家庭计划'))
 stageLoop($('loveShot'),(p,t)=>{storyPicture(p,f,t);return reduce.matches})
}

function careerPage(){
 const l=s.life
 const body=paths.map((path,i)=>{
  const c=l.jobs[i],level=rankOf(c)
  return row('profession:'+i,lifeIcon(jobIcons[i],localJob(i)),path[level]+' · '+c.shifts+' 班'+(c.owner?' · '+path[4]+' ×'+c.owner:''),
   c.owner?'营业中':level===3?'可创业':'再上 '+(levels[level+1]-c.shifts)+' 班')
 }).join('')
 lifeShow(lifeIcon('case','职业生涯'),lifeCard(earnedLine('工资与奖金',l.wages)+earnedLine('经营净收入',l.returns))+
  body+'<small>每份工作独立晋升，累计 3、8、16 班升级。街机和普通打工都算班次。兼职跑腿计入奖金。</small>'+
  lifePair(btn('arcade','街机打工'),lifeBack()))
}
function professionPage(id){
 const path=paths[id],c=s.life.jobs[id],level=rankOf(c),extra=wageExtra(id)
 const problem=jobProblem(id),req=id===1&&!canRide()||id===4&&!s.course
 const pay=jobs[id].slice(2,4).map(x=>priceTag(x+extra)).join(' ~ ')
 const allow=!req&&s.shift<2&&(!s.rest||s.energy>=energyCost(id))
 const ladder=levels.map((n,i)=>`<div class="${i<=level?'passed':''}">${path[i]}<small>${n} 班</small></div>`).join('')
 const blocked=s.life.family.appointment===dayNumber()
 lifeShow(lifeIcon(jobIcons[id],localJob(id)+' · '+path[level]),
  lifeCard('<div class="ranks">'+ladder+'</div>'+lifeBar(c.shifts/16*100)+line('已上 '+c.shifts+' 班',pay+' / 班')+earnedLine('工资与奖金',c.wages))+
  line('精力 '+s.energy+' / 100','今日已上 '+s.shift+' / 2 班')+
  (req?btn(id===1?'estateTab:car':'shop',problem+' · 前往','primary'):lifePair(btn('job:'+id,problem||'立即上班','primary',!!problem),btn('play:'+id,'亲自上阵','btn',!!problem)))+
  lifeCard('<h3>连续排班</h3><small>每天上 1 班，必要时午睡，结算开支与持仓并睡到次日。遇到人生际遇、约会日或无法上班就停下。</small>'+
   (blocked?btn('family','今天有约 · 去赴约'):lifePair(...[1,5,30,90].map(n=>btn('shifts:'+id+':'+n,n+' 天','btn',!allow)))))+
  lifeCard('<h3>'+path[4]+'　'+c.owner+' / 3</h3><small>升至最高职级可开张。每家每日预计净收入 '+priceTag(path[6])+'，实际金额有波动。</small>'+
   earnedLine('累计经营收入',c.returns)+
   (c.owner<3?btn('openBiz:'+id,(c.owner?'再开一家':'自主创业')+' · '+priceTag(businessCost(id)),'primary',level!==3||s.cash<businessCost(id)):'<small>已全部开张。</small>'))+
  lifePair(btn('career','选择行业'),btn('assets','安家计划')))
}
const assetName=(type,id)=>(type==='car'?cars:homes)[id][0]
function receiptText(plan){
 return '<small>原价 '+priceTag(plan.price)+' · 折抵 '+priceTag(plan.refund)+(plan.old?' · 结清旧贷 '+priceTag(plan.old):'')+
 (plan.principal?' · 新贷 '+priceTag(plan.principal):'')+(plan.vault?' · 动用存款 '+priceTag(plan.vault):'')+'</small>'
}
function assetOptions(type,id){
 const full=loanOffer(type,id),loan=loanOffer(type,id,true),money=round2(s.cash+savings()),key=type+':'+id
 const label=full.payment>0?'全款支付 '+priceTag(full.payment):'确认换购 · 收回 '+priceTag(-full.payment)
 const goal=s.life.goal
 return line('可用现金 / 家庭存款',priceTag(s.cash)+' / '+priceTag(savings()))+receiptText({...full,vault:0})+
  btn('deal:'+key,label,'primary',full.payment>0&&full.payment>money)+
  (full.vault&&full.payment<=money?'<small>全款将使用家庭存款 '+priceTag(full.vault)+'</small>':'')+
  (loan.principal?lifeCard(line('贷款 '+priceTag(loan.principal),loan.term+' 期 · 等额本金')+
   '<small>每 30 天从现金扣款，首期 '+priceTag(loan.first)+'，每期利息为剩余本金的 0.3%。换购时先结清旧贷。</small>'+
   btn('finance:'+key,'贷款购买 · 现在付 '+priceTag(loan.payment)+(loan.vault&&loan.payment<=money?'，含存款 '+priceTag(loan.vault):''),'btn',loan.payment>money)):'')+
  '<small>购置时优先扣现金，不足时使用家庭存款。月供只扣现金，余额可能变负。</small>'+
  (id&&full.payment>0?btn('goalSet:'+key,goal?.type===type&&goal.id===id?'查看安家目标':'设为我的安家目标'):'')+
  btn('estateTab:'+type,'再逛逛')
}
function goalBar(){
 const g=s.life.goal,offer=loanOffer(g.type,g.id,g.loan)
 const target=Math.max(0,offer.payment),funds=Math.max(0,round2(s.cash+savings())),diff=round2(target-funds)
 return btn('asset:'+g.type+':'+g.id,line(assetName(g.type,g.id)+' · '+(g.loan?'首付':'全款'),diff>0?'还差 '+priceTag(diff):'可以入手 ›')+lifeBar(target?funds/target*100:100)+
  '<small>现金和存款 '+priceTag(funds)+' / '+priceTag(target)+' · 已计折抵和旧贷</small>','lifeCard')
}
function plaque(type){
 const a=s.life.assets[type],loan=s.life.loans[type]
 if(!a)return ''
 const days=dayNumber()-Math.floor(utcDate(a.since)/dayMs)
 const next=loan?round2((loan.left===1?loan.balance:round2(loan.principal/loan.term))+round2(loan.balance*.003)):0
 return lifeCard('<h3>'+lifeIcon(type==='car'?'sedan':'house',assetName(type,a.id))+'</h3>'+
  line(dateStr(a.since)+(a.legacy?' 起记录':' 入手'),'相伴 '+(days+1)+' 天')+
  (type==='car'?line('开过 '+fmt(a.km,1)+' 公里','接单收入 '+priceTag(a.revenue)):earnedLine('已省租金',a.savedRent))+
  (a.receipt?receiptText(a.receipt):'')+
  (loan?line('剩余本金 '+priceTag(loan.balance),loan.left+' 期')+
   line(dateStr(dayFrom(loan.next))+' 扣款',priceTag(next))+
   btn('payEarly:'+type,'现金一次还清 · '+priceTag(loan.balance),'btn',s.cash<loan.balance):'<small>没有未还贷款</small>'))
}
function assetPage(){
 const l=s.life,g=l.goal
 const goal=g?goalBar()+lifePair(...(loanOffer(g.type,g.id,true).principal?[btn('goalStyle',g.loan?'改为攒全款':'改为攒首付')]:[]),btn('dropGoal','取消目标')):'<small>在看房或试车时设定目标。攒够之后由你决定何时买。</small>'
 lifeShow(lifeIcon('house','安家计划'),goal+lifePair(btn('estateTab:house','去看房'),btn('estateTab:car','去试车'),btn('decor','买家具'))+
  lifeCard(earnedLine('现金',s.cash)+earnedLine('家庭存款',savings())+
   '<small>存款计入净资产，不能用来下单。每笔工资和奖金自动存入</small>'+
   lifePair(...[0,20,50,100].map(n=>btn('splitPay:'+n,n+'%',l.split===n?'primary':'btn')))+
   lifePair(...[1000,10000].map(n=>btn('deposit:'+n,'存 '+priceTag(n),'btn',s.cash<n)))+
   lifePair(btn('deposit:-1000','取 ¥1,000','btn',savings()<1000),btn('deposit:all','全部取出','btn',!savings())))+
  plaque('car')+plaque('house')+lifePair(btn('career','打工攒钱'),lifeBack()))
}
function paperPage(){
 const list=unlockedNews()
 lifeShow(lifeIcon('calendar','时代剪报'),
  '<section class="newsprint"><strong>沪 上 晚 报</strong><small>'+dateStr(date())+'　·　'+era()[1]+'</small><p>'+era()[2]+'</p>'+
  (completedDay()?'<small>'+dateStr(completedDay())+' 收市</small><p>'+indexNews(completedDay())+'</p>':'<p>首期行情等待收市。</p>')+'</section>'+
  btn('almanac:'+eraId(date()),icon('store')+'街头变迁 · 看店铺和物价')+
  '<small>历史大事在当日收盘后解锁。行情取自游戏内的历史日线。街访和人物故事为虚构。</small>'+
  (list.map(([day,title])=>row('news:'+day,title,dateStr(day),s.life.interviews[day]!=null?'已参与':'读报 ›')).join('')||'<small>报摊在等第一份大事剪报。</small>')+lifeBack())
}
function newsPage(day){
 const item=unlockedNews().find(a=>a[0]===day)
 if(!item)return paperPage()
 const [,title,desc,source]=item,pick=s.life.interviews[day],spent=s.life.newsDay===date()
 lifeShow('沪上晚报 · '+dateStr(day),`<section class="newsprint"><strong>${title}</strong><p>${desc||''}${indexNews(day)}</p>${source?'<a href="'+source+'" target="_blank" rel="noopener noreferrer">查阅原始资料 ↗</a>':'<small>据上证指数历史日线整理</small>'}</section>`+
  (pick!=null?'<p>'+(pick?'这页剪报留在了人生相册里。':'稿件已刊登，收到了 ¥168。')+'</p>':
   '<p>K姐想做一期回访。你想上镜，还是把这一页留给未来的自己？</p><small>'+(spent?'今天已参加过一次。':'每天一次，消耗 8 精力。')+'</small>'+
   lifePair(btn('interview:'+day+':0','接受街访 · ¥168','btn',spent||s.energy<8),btn('interview:'+day+':1','写信 · 心态 +6','btn',spent||s.energy<8)))+
  lifePair(btn('paper','其他剪报'),lifeBack()))
}

function compareBars(list){
 const max=Math.max(1,...list.map(a=>Math.abs(a[1])))
 return list.map(([title,n,desc],i)=>lifeCard(line(title,'<b class="gold">'+priceTag(n)+'</b>')+
  lifeBar(Math.abs(n)*100/max,n<0?'#aa88c8':i?'#61b5c6':'#ffcc72')+
  (i?line('相差',colorNum(round2(n-list[0][1]))):'')+'<small>'+desc+'</small>')).join('')
}
function parallelPage(){
 const l=s.life,list=howItWent()
 lifeShow(lifeIcon('bars','平行人生'),skyBanner(lifeTitle()+' · '+civilDays()+' 天')+
  lifePair(btn('poster',icon('book')+'生成人生海报','primary'),s.ended?btn('end','回到结局'):lifeBack())+
  '<h3>同一段日子的另一笔账</h3>'+line('截至 '+dateStr(date())+'　'+clockLabel(),'累计交易 '+s.trades+' 笔')+
  line('证券盈亏 '+signed(s.profit),'交易费用 '+priceTag(l.fees))+
  '<small>以下对照保持生活收支不变，允许假设现金不足，按当前价格估值。条长表示金额绝对值。'+
  (l.legacy?'费用、职业和新交易记录从 '+dateStr(l.since)+' 升级当天起算。':'')+'“如果那天没卖”从最近 500 笔交易中选择。</small>'+
  '<div class="lifeCols">'+compareBars(list)+'</div>'+
  (s.ended?btn('end','回到结局'):btn('slips','卖股换房车，后来值不值？')),true,!!s.ended)
 animateBanner()
}
function posterPage(){
 const list=howItWent()
 lifeShow('我的人生海报','<canvas width="768" height="1100" id="postcard" aria-label="沪上人生结算海报"></canvas>'+
  '<a class="primary savePic" id="savePic">保存 PNG 到本机</a>'+btn('parallel','返回平行人生'),false,!!s.ended)
 const c=$('postcard'),p=c.getContext('2d'),link=$('savePic')
 const text=(str,x,y,size,color,max=682,align='left')=>{
  p.font=size+'px pixel,sans-serif';p.fillStyle=color;p.textAlign=align;p.fillText(str,x,y,max)
 }
 const gold='#ffe0a1',mist='#b4c8cd'
 p.fillStyle='#181d32';p.fillRect(0,0,768,1100)
 p.save();p.scale(2,2);p.imageSmoothingEnabled=false;lifeSky(p,1800);p.restore()
 text('大 A 人 生   /   上海',42,325,25,gold)
 text(dateStr(date())+'　'+age()+' 岁',726,325,25,mist,345,'right')
 text(lifeTitle(),42,402,56,'#fff2d5')
 text('第 '+civilDays()+' 天　交易 '+s.trades+' 笔　打工 '+s.worked+' 次',44,453,29,mist)
 text('证券盈亏  '+signed(s.profit)+' 元',44,501,31,s.profit<0?'#78e8b6':'#ff998b')
 const max=Math.max(1,...list.map(a=>Math.abs(a[1])))
 list.forEach(([label,value],i)=>{
  const y=585+i*78
  text(label,44,y,28,i?mist:gold,315)
  text(priceTag(value),724,y,30,i?'#c8eef3':gold,346,'right')
  p.fillStyle='#334258';p.fillRect(44,y+15,680,8)
  p.fillStyle=i?'#82cbd0':'#ffd181';p.fillRect(44,y+15,Math.round(680*Math.abs(value)/max),8)
 })
 text(s.profit<0?'如果再来一次，我还会点下买入吗？':'赚过，也错过。下次想过另一种人生。',44,995,29,gold)
 text('《大A人生》  游戏模拟  ·  对照按相同生活收支估算',44,1054,23,mist)
 link.download='大A人生-'+date()+'.png';link.href=c.toDataURL('image/png')
}
function lifeAction(a,v,u){
 const l=s.life
 if(!l)return false
 const id=Number(v),k=Number(u),F=l.family
 const run=(ok,next,msg='')=>ok?lifeResult(next,msg):toast('条件未满足，请刷新后重试。')
 switch(a){
  case 'almanac':eraAlmanac(id);break
  case 'life':chapters();break
  case 'mind':mindPage();break
  case 'friends':friendsPage();break
  case 'friend':residentPage(v);break
  case 'assist':{
   const cash=s.cash
   run(helpNeighbor(v),()=>residentPage(v),'交情加深，心态 +3'+(s.cash>cash?' · 收到 '+priceTag(round2(s.cash-cash)):v==='zhou'?' · 物资 +2 天':' · 精力 +10'))
   break
  }
  case 'family':familyPage();break
  case 'dinner':dinnerScene(v);break
  case 'answerDinner':run(answerDinner(v,k),familyPage,F.lastTalk);break
  case 'love':lovePage(v);break
  case 'answerHeart':run(heartAnswer(v,k),()=>lovePage(v),k===romances[v][6]?'聊得很投缘 · 亲密 +12':'想法不同也可以慢慢了解 · 亲密 +4');break
  case 'outingDate':{
   const err=together(v,k)
   if(err)toast(err);else lifeResult(()=>datePhoto(v))
   break
  }
  case 'tomorrow':sleepUntilMorning();lifeResult(()=>v?lovePage(v):familyPage());break
  case 'commitLove':run(commitRelationship(v),()=>datePhoto(v));break
  case 'wedding':lifeShow('选一天，结个婚','<p>以后同住一个屋檐，可以一起攒钱，或者腾出更多时间陪伴家人。</p>'+
   row('marry:0','领证吃碗面','心情 +25','¥520',s.cash<520)+row('marry:1','请弄堂邻居喝喜酒','心情 +40','¥12,888',s.cash<12888)+btn('family','再等等'));break
  case 'marry':run(marry(!!id),()=>datePhoto(F.partner));break
  case 'welcome':lifeShow('给小禾腾个房间','<p>现在支出 ¥3,000。孩子 6 岁前每天 ¥38，此后到 18 岁每天 ¥45，选美术班每天 ¥70。这笔长期支出会改变家庭预算。</p>'+btn('familyPick:child','迎接小禾','primary',s.cash<3000)+btn('family','先过二人世界'));break
  case 'familyPick':run(familyChoice(v),v==='child'?()=>datePhoto(F.partner):familyPage,v==='visit'?'一起吃了顿饭 · 心态 +6':'');break
  case 'goDate':{
   if(!F.appointment)return false
   elapseGame(Math.max(0,(F.appointment-dayNumber())*dayMs+18*3600000-(s.clockMs||0)))
   lifeResult(()=>lovePage(F.partner));break
  }
  case 'career':careerPage();break
  case 'profession':professionPage(id);break
  case 'shifts':{
   const {done,earned}=runShifts(id,k)
   lifeResult(()=>professionPage(id),done?'完成 '+done+' 班 · 收入 '+priceTag(earned):jobProblem(id)||'有约在先，今天不排班')
   break
  }
  case 'openBiz':run(expandBusiness(id),()=>professionPage(id),paths[id][4]+' 开张！');break
  case 'assets':assetPage();break
  case 'goalSet':l.goal={type:v,id:k,loan:!!loanOffer(v,k,true).principal};lifeResult(assetPage);break
  case 'goalStyle':l.goal.loan=!l.goal.loan;lifeResult(assetPage);break
  case 'dropGoal':l.goal=null;lifeResult(assetPage);break
  case 'deposit':run(vaultMove(v==='all'?-savings():id),assetPage,'转账成功');break
  case 'splitPay':l.split=id;lifeResult(assetPage);break
  case 'payEarly':run(repay(v,true),assetPage,'贷款已还清');break
  case 'paper':paperPage();break
  case 'news':newsPage(id);break
  case 'interview':run(interview(id,k),()=>newsPage(id));break
  case 'parallel':parallelPage();break
  case 'poster':posterPage();break
  default:return false
 }
 return true
}

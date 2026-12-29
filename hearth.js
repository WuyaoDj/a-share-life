'use strict'
// Conversations stay pending until the player makes a choice. A promise is only
// broken by a filled buy, never by an order preview, a sale or a failed order.
const dreamTitle=F=>F.partner==='rain'?'弄堂暗房':'周末面摊'
function dinnerSubjects(F=s.life.family){
 const rain=F.partner==='rain'
 const subjects={
  call:['回家陪爸妈吃饭','“衣服穿暖和了没？上回你说手头紧，这个月就别给家里寄东西了。”',
   ['寄两件保暖衣','¥160 · 心态 +6'],['讲讲今天的事','心态 +2']],
  missed:['那碗凉掉的面','“等到店打烊，我才想明白。我想听你说一声，哪怕就一句今天来不了。”',
   ['明天六点，我等你','重新约会 · 亲密 +4'],['我先把碗洗了','不另约时间 · 亲密 +1']],
  loss:['睡前还在看盘','“你说再买一点就能回本。我们这几天先过好日子，好吗？”',
   ['到第三个早晨之前不买入','守约亲密 +8 · 违约 −12'],['给家里先存一笔','转存 ¥500 · 亲密 +4']],
  broken:['一张新的交割单','“我看到成交提醒了。难过的是你答应我以后，又一个人做了决定。”',
   ['一起把账算清楚','精力 −8 · 亲密 +6'],['让我冷静一下','亲密 −2']],
  budget:['桌上的还款单','“月供快到了，手里的现金只够撑几天。要不要动一动存款？”',
   ['转回一部分存款','最多 ¥1,000 · 亲密 +3'],['这几天我去接活','暂停自动存钱 · 亲密 +1']],
  dream:[rain?'窗帘背后的红灯泡':'写了十九遍的菜单',rain?'“我想给老街坊洗照片。借来的放大机周末就到，咱们一起弄间暗房吧。”':'“我试了十九种葱油，想在周末摆摊试试。你能陪我去挑口锅吗？”',
   ['买好设备，今天开张','¥1,200 · 每周收入 ¥180'],['用家里现成的，慢慢做','再约会 3 次开张 · 每周收入 ¥120']],
  child:['小禾抓周','“我把小木勺和画笔摆在一起，小禾偏偏抱住了橘子。我们给孩子留点什么？”',
   ['存一笔成长金','转存 ¥800 · 亲密 +5'],['录一段睡前故事','心态 +5 · 亲密 +3']]
 }
 return subjects
}
function talkList(){
 const l=s.life,F=l.family,active=[]
 if(F.partner){
  if(F.broken)active.push('broken')
  if(F.missed&&!F.appointment)active.push('missed')
  if(F.loss&&!F.pact)active.push('loss')
  if(F.married){
   if(!F.reserve&&Object.values(l.loans).some(a=>a.next-dayNumber()<=3&&s.cash<a.balance/a.left+a.balance*.003+300))active.push('budget')
   if(!F.dream)active.push('dream')
   if(F.child&&!F.keepsake)active.push('child')
  }
 }
 if(!F.call)active.push('call')
 return active
}
function dreamOpens(){
 const F=s.life.family,D=F.dream
 D.next=dayNumber()+7
 note(dreamTitle(F)+'开张了，每周能给家里添 '+priceTag(D.proceeds)+'。','成就')
 memory(dreamTitle(F)+'的第一位客人','街坊带来的第一份礼物，是一盆能养得活的绿萝。','opened','together')
}
function houseDay(){
 const l=s.life,F=l.family,n=dayNumber()
 if(!F.partner)return
 if(F.pact&&n>=F.pact){
  F.pact=0
  const r=l.dates[F.partner]
  r.affinity=clamp(r.affinity+8)
  temperament(6,'做到了答应的事')
  note('三天没买入。'+here(F.partner).name+'在冰箱上贴了一颗小红星。')
  memory('贴在冰箱上的星星','第一次，等待也变成了两个人的事。','keptWord','together')
 }
 const D=F.dream
 if(D?.next&&n>=D.next){
  earn(D.proceeds);D.total+=D.proceeds;D.next=n+7
  log('生活',dreamTitle(F)+'这周赚了 '+priceTag(D.proceeds)+'。')
 }
}
function brokenWord(){
 const l=s.life,F=l.family
 if(!F.pact)return
 F.pact=0;F.broken=true
 const r=l.dates[F.partner]
 r.affinity=clamp(r.affinity-12)
 temperament(-6,'没守住承诺')
 note('买入后，'+here(F.partner).name+'想和你谈谈。亲密 −12。')
}
function answerDinner(subject,i){
 const l=s.life,F=l.family,r=l.dates[F.partner]
 if(!talkList().includes(subject)||![0,1].includes(i))return false
 let points=0
 const [title,,a,b]=dinnerSubjects()[subject]
 if(subject==='call'){
  if(!i&&s.cash<160)return false
  if(!i)spend(160)
  F.call=true;temperament(i?2:6,'爸妈的电话')
 }else if(subject==='missed'){
  if(!i&&!familyChoice('plan'))return false
  F.missed=false;points=i?1:4
 }else if(subject==='loss'){
  if(i&&!vaultMove(500))return false
  if(i)points=4
  else F.pact=dayNumber()+3
  F.loss=false;F.lossDiscussed=true
 }else if(subject==='broken'){
  if(!i&&s.energy<8)return false
  if(!i)adjust(-8)
  points=i?-2:6;F.broken=false
 }else if(subject==='budget'){
  if(!i&&!vaultMove(-Math.min(1000,savings())))return false
  if(i)F.budget='time'
  F.reserve=true;points=i?1:3
 }else if(subject==='dream'){
  if(!i&&s.cash<1200)return false
  F.dream={left:i?3:0,proceeds:i?120:180,total:0}
  if(!i){spend(1200);dreamOpens()}
 }else if(subject==='child'){
  if(!i&&!vaultMove(800))return false
  F.keepsake=i?'睡前故事':'成长金'
  if(i)temperament(5,'一起录了一段睡前故事')
  points=i?3:5
  memory('小禾的'+F.keepsake,'你长大以后，还会记得橘子吗？','keepsake','together')
 }
 if(r)r.affinity=clamp(r.affinity+points)
 F.lastTalk=title+' · '+(i?b:a)[0]
 log('生活',F.lastTalk)
 return true
}
function dinnerMenu(){
 const F=s.life.family,D=F.dream
 return talkList().map(key=>btn('dinner:'+key,icon(key==='call'?'house':'heart')+'饭桌上的事 · '+dinnerSubjects()[key][0]+' ›','primary')).join('')+
  (F.pact?lifeCard('<b>我们的约定</b><p>到 '+dateStr(dayFrom(F.pact))+' 早上之前不买入，可以卖出。守约亲密 +8，违约 −12。</p>'):'')+
  (D?lifeCard(line(dreamTitle(F),D.left?'再约会 '+D.left+' 次开张':'赚了 '+priceTag(D.total))+
   (D.left?btn('love:'+F.partner,'约会，一起筹备'):'<small>下次结算 '+dateStr(dayFrom(D.next))+' · '+priceTag(D.proceeds)+'</small>')):'')+
  (F.lastTalk?'<small>上次谈话 · '+F.lastTalk+'</small>':'')
}
function dinnerScene(key){
 if(!talkList().includes(key))return familyPage()
 const F=s.life.family,[title,lineText,...options]=dinnerSubjects()[key]
 const disabled={call:[s.cash<160],loss:[false,s.cash<500],broken:[s.energy<8],budget:[savings()<=0],dream:[s.cash<1200],child:[s.cash<800]}
 lifeShow(icon('heart')+title,'<canvas id="dinnerStage" width="384" height="139" style="width:100%;image-rendering:pixelated"></canvas>'+
  lifeCard('<b>'+(key==='call'?'妈妈':here(F.partner).name)+'</b><p>'+lineText+'</p>')+
  line('现金 '+priceTag(s.cash),'家庭存款 '+priceTag(savings()))+
  options.map(([name,desc],i)=>row('answerDinner:'+key+':'+i,name,desc,'›',!!disabled[key]?.[i])).join('')+
  btn('family','稍后再谈'))
 const f=homeFrame()
 f.withId=key==='call'?'mom':F.partner
 f.scene=1
 stageLoop($('dinnerStage'),(p,t)=>{dateBackdrop(p,f,t);return reduce.matches})
}

'use strict'
// A contract stores only the player's progress. Payroll stays in takeShift,
// called once, after the final verifiable action. Job puzzles use a separate seed.
const dutyTypes=[
 ['双单配送',2,60,'按门牌送两单，少绕路、别送错。'],
 ['街头接送',3,55,'接客后依次停两站，车头进绿色站台再刹车。'],
 ['收银找零',2,35,'算清客人给的钱，用零钱凑出应找金额。'],
 ['吊装砌墙',5,32,'瞄准墙上的虚线放砖，越靠中心越好。'],
 ['修复程序',3,70,'每个工单都有一组测试，选出能通过的代码。'],
 ['一对一辅导',3,50,'先帮学生理清思路，再订正错题，最后举一反三。']
]
const lunchBoxes=[['bento','红烧肉饭'],['ramen','葱油拌面'],['hotpot','小馄饨'],['supplies','生煎套餐']]
const streetUnits=['书店','花店','茶室','报社','诊所','画室','公寓','琴行']
const dutyLimit=d=>dutyTypes[d.id][1]
const dutyScore=d=>Math.max(0,d.bonus-d.mistakes*10)
function newDuty(id,trip=null){
 const seed=[date(),s.worked,id].join('-'),rand=tapeRandom(seed),pick=n=>Math.floor(rand()*n)
 const d={id,seed,step:0,bonus:0,mistakes:0,trip}
 if(id===0){
  const a=pick(4),b=(a+1+pick(3))%4,first=pick(8)
  d.orders=[{cell:[2,3,7][pick(3)],dish:a,store:first},{cell:[8,9,10,11][pick(4)],dish:b,store:(first+1+pick(7))%8}]
  d.block=pick(2)?5:6;d.cell=0;d.moves=0
  d.budget=deliveryDistance(d,0,d.orders[0].cell)+deliveryDistance(d,d.orders[0].cell,d.orders[1].cell)+1
 }else if(id===1){
  const lane=pick(2)*2
  d.stops=[[lane,['弄堂口','面馆门前','营业部'][pick(3)]+'接客'],[2-lane,['花店取花','驿站取件','便利店取货'][pick(3)]],[1,trip?.name||['轮渡码头','写字楼','江畔餐厅'][pick(3)]]]
  d.lane=1
 }else if(id===2)d.paid=0
 else if(id===3)d.wall=[]
 return d
}
function deliveryDistance(d,start,end){
 const dist={[start]:0},queue=[start]
 for(const n of queue){
  if(n===end)return dist[n]
  for(const step of [-4,-1,1,4]){
   if(!canDeliverStep(d,n,step)||dist[n+step]!==undefined)continue
   queue.push(n+step);dist[n+step]=dist[n]+1
  }
 }
}
function canDeliverStep(d,n,step){
 const next=n+step
 return [-4,-1,1,4].includes(step)&&next>=0&&next<12&&next!==d.block&&
  (Math.abs(step)===4||Math.floor(n/4)===Math.floor(next/4))
}
function dutyPuzzle(d){
 const rand=tapeRandom(d.seed+':'+d.step),pick=n=>Math.floor(rand()*n)
 const a=7+pick(4),b=2+pick(5),c=2+pick(4)
 function quiz(title,body,answer,wrong,hint){
  const options=[...wrong]
  options.splice(pick(3),0,answer)
  return {title,body,answer,options,hint}
 }
 if(d.id===2){
  const items=[['牛奶',4],['面包',7],['咖啡',9],['饭团',6],['汽水',3]]
  const i=pick(items.length),j=(i+1+pick(4))%5
  const qty=1+pick(2),bill=items[i][1]*qty+items[j][1],cash=bill<20?20:50
  return {title:['早班 · 上班族','交班前 · 老顾客'][d.step],body:items[i][0]+' × '+qty+'　¥'+items[i][1]*qty+'　 /　'+items[j][0]+'　¥'+items[j][1],cash,bill,answer:cash-bill}
 }
 if(d.id===4){
  const snippets=[
   ['配送费','每单 '+a+' 元，'+b+' 单应收 '+a*b+' 元','单价 × 单数',['单价 + 单数','单价 ÷ 单数'],'相同的单价要累加多次。'],
   ['优惠券','满 '+a*10+' 可用，刚好 '+a*10+' 元也要通过','金额 ≥ '+a*10,['金额 > '+a*10,'金额 < '+a*10],'别漏掉正好到门槛的订单。'],
   ['循环越界','数组下标从 0 到 '+(a-1)+'，按顺序遍历','i < '+a,['i ≤ '+a,'i < '+(a-1)],'最后一次应访问下标 '+(a-1)+'。'],
   ['库存同步','剩 '+(a+b)+' 件，卖出 '+a+' 件，预期剩 '+b+' 件','库存 − 销量',['库存 + 销量','销量 − 库存'],'用原库存减去本次销量。'],
   ['登录条件','密码正确且账号正常，才允许登录','密码对 且 正常',['密码对 或 正常','只看密码'],'两个条件缺一不可。'],
   ['清空购物车','付款后不管有几件，件数都要归零','件数 = 0',['件数 − 1','件数 + 1'],'多件商品也要一次清掉。']
  ]
  return quiz(...snippets[2*d.step+pick(2)])
 }
 if(d.id===5){
  const item=['苹果','橘子','包子'][pick(3)],total=a*b
  if(pick(2)){
   if(d.step===0)return quiz('读题 · 谁多谁少','小宇有 '+a+' 本书，比小宁多 '+b+' 本，怎么求小宁有几本？',
    a+' − '+b,[a+' + '+b,b+' − '+a],'小宁的书更少，从小宇的本数里减去相差的本数。')
   if(d.step===1)return quiz('订正 · 单位要一致','小宇说，'+b+' 米加 '+a+' 厘米等于 '+(b+a)+' 厘米，应该先做什么？',
    '米换成厘米',['直接相加','去掉单位'],'同一种单位才可以相加，1 米等于 100 厘米。')
   return quiz('练习 · 一共多久','从 9:'+String(a+10)+' 到 10:0'+c+'，过去了多少分钟？',
    String(50-a+c),[String(50-a-c),String(10+a+c)],'先算距 10 点还差几分钟，再加过了整点的分钟数。')
  }
  if(d.step===0)return quiz('读题 · 先讲思路','把 '+total+' 个'+item+'平均分给 '+b+' 人，怎么算每人分到的数量？',
   total+' ÷ '+b,[total+' − '+b,total+' × '+b],'平均分，就是看总数里有几份。')
  if(d.step===1)return quiz('订正 · 错在哪一步','小宇写下　'+a+' + '+b+' × '+c+' = '+((a+b)*c)+'　该先算什么？',
   b+' × '+c,[a+' + '+b,a+' × '+c],'没有括号，乘除要比加减先算。')
  return quiz('练习 · 换一道试试','买了 '+b+' 盒'+item+'，每盒 '+a+' 个，送出 '+c+' 个，还剩几个？',
   String(total-c),[String(total+c),String(total)],'先算 '+b+' × '+a+'，再减去送出的 '+c+' 个。')
 }
}
function judgeDuty(d,action,value,motion={}){
 if(!d||d.step>=dutyLimit(d))return
 const miss=msg=>{d.mistakes++;return {miss:true,msg}}
 let bonus=dutyTypes[d.id][2]
 if(d.id===0){
  if(action==='move'){
   if(!canDeliverStep(d,d.cell,value))return {msg:'这条路不通，换个方向。'}
   d.cell+=value;d.moves++
   return {msg:d.cell===d.orders[d.step].cell?'到了！核对订单，把餐递给客人。':''}
  }
  if(action!=='give'||d.cell!==d.orders[d.step].cell)return
  if(value!==d.orders[d.step].dish)return miss('客人摇摇头，看看小票上的餐名。')
  if(d.moves>d.budget)bonus=20
 }else if(d.id===1){
  if(action==='steer'){
   d.lane=Math.max(0,Math.min(2,d.lane+value));return {msg:''}
  }
  if(action!=='brake'||!Number.isFinite(motion.x))return
  if(d.lane!==d.stops[d.step][0]||Math.abs((motion.track??d.lane)-d.lane)>.45)return miss('先变到有绿色站台的车道。')
  const gap=Math.abs(motion.x-94)
  if(gap>46)return miss(motion.x>94?'刹早了，等车头进站。':'过站啦，再绕一圈。')
  if(gap>18)bonus=35
 }else if(d.id===2){
  if(action==='coin'){
   if(![0,1,2,5,10,20].includes(value))return
   d.paid=value?Math.min(99,d.paid+value):0
   return {msg:''}
  }
  if(action!=='pay')return
  const q=dutyPuzzle(d)
  if(d.paid!==q.answer){
   const more=d.paid>q.answer;d.paid=0
   return miss((more?'找多了':'找少了')+'，应收 ¥'+q.bill+'，再试一次。')
  }
  d.paid=0
 }else if(d.id===3){
  if(action!=='drop'||!Number.isFinite(motion.x))return
  const gap=Math.abs(motion.x-192)
  if(gap>38)return miss('砖块落空，吊钩经过虚线中央时再放。')
  if(gap>12)bonus=16
  d.wall.push(Math.round(motion.x))
 }else{
  if(action!=='answer')return
  const q=dutyPuzzle(d)
  if(q.options[value]!==q.answer)return miss(q.hint)
 }
 d.bonus+=bonus;d.step++
 return {done:true,msg:['送达，汤还热着！','停稳了，谢谢师傅。','找零正好！','这层稳了！','测试通过！','小宇点点头，懂了！'][d.id]}
}
function claimDuty(d){
 if(!d||s.life.duty!==d||d.step!==dutyLimit(d)||s.ended||s.event!==null)return null
 const pay=takeShift(d.id)
 if(!pay)return null
 delete s.life.duty
 // Keep previously earned route credit and helmet unlocks on older saves.
 if(d.id<2){
  const j=journey()
  j.orders=(j.orders||0)+(d.id===0?d.orders.length:1)
  if(!d.id&&!d.mistakes&&d.moves<=d.budget){
   pay.helmet=!j.perfect
   j.perfect=(j.perfect||0)+1
   if(pay.helmet)log('成就','准时送达，橘子的金牌骑手头盔已解锁。')
  }
 }
 const bonus=dutyScore(d)+(d.trip?.bonus||0)
 if(bonus)payBonus(pay,bonus)
 log('打工',dutyTypes[d.id][0]+'完成'+(d.trip?' · 跨区到'+d.trip.name:'')+'，奖金 '+priceTag(bonus)+'。')
 return pay
}

function job(id,trip=null){
 const problem=jobProblem(id)
 if(problem)return toast(problem)
 const pending=s.life.duty
 if(pending&&pending.id!==id)return workView()
 const d=s.life.duty??=newDuty(id,trip)
 if(d.step===dutyLimit(d))return finishDuty(d)
 const [title,n]=dutyTypes[id]
 show(icon(jobIcons[id])+localJob(id)+' · '+title,
  '<div id="dutyTop"></div><canvas class="race" id="dutyStage" width="384" height="188" aria-label="'+dutyTypes[id][3]+'"></canvas>'+
  '<div id="dutyOrder"></div><div id="dutyButtons"></div><div id="dutyHint" role="status"></div>'+
  '<div class="shiftFoot">'+btn('leaveDuty','暂离 · 保留进度','link')+btn('dropDuty','放弃这班','link')+'</div>')
 modal.classList.add('onDuty')
 $('workLabel').textContent='继续工作'
 const canvas=$('dutyStage')
 const motion={x:380,t:0,dir:1,from:d.cell,frame:0,track:d.lane,slow:reduce.matches,paused:false}
 const button=(a,v,label,cls='btn',locked=false)=>btn('duty:'+a+':'+v,label,cls,locked)
 let task,prevStep=-1,prevControls=''
 function refresh(msg='',miss=false){
  const changed=prevStep!==d.step
  prevStep=d.step
  if(changed)task=dutyPuzzle(d)
  const bonus=dutyScore(d)+(d.trip?.bonus||0)
  $('dutyTop').innerHTML='<span>进度 '+d.step+' / '+n+'</span>'+lifeBar(d.step*100/n,'#7de7c1')+'<span>奖金 '+priceTag(bonus)+'</span>'
  const controls=$('dutyButtons')
  let prompt='',keys=''
  if(id===0){
   const o=d.orders[d.step],hereNow=d.cell===o.cell
   prompt='<b>'+['首单','次单'][d.step]+'　'+streetUnits[o.store]+'</b>　'+lunchBoxes[o.dish][1]+'<small>已走 '+d.moves+' 格 · '+d.budget+' 格内送完有加奖 · 黄标是本单</small>'
   keys=hereNow?lunchBoxes.map(([pic,label],i)=>button('give',i,icon(pic)+label)).join(''):
    [-1,-4,4,1].map((u,i)=>button('move',u,['←','↑','↓','→'][i],'btn',!canDeliverStep(d,d.cell,u))).join('')
   controls.className=hereNow?'boxes':'arrows'
  }else if(id===1||id===3){
   const driving=id===1
   prompt=driving?'<b>第 '+(d.step+1)+' 站　'+d.stops[d.step][1]+'</b>　'+['上','中','下'][d.stops[d.step][0]]+'车道<small>车头进入绿色站台后刹车，停在黄线附近奖金更高。</small>':
    '<b>第 '+(d.step+1)+' 层</b>　吊钩对准虚线后放砖<small>落在中心金线附近拿满奖金，越往上吊钩越快。</small>'
   keys=(driving?button('steer',-1,'↑ 变道')+button('steer',1,'↓ 变道'):'')+button(driving?'brake':'drop',0,driving?'刹车停靠':'放砖','primary')+
    button('slow',0,motion.slow?'恢复常速':'慢速')+button('pause',0,motion.paused?'继续':'暂停')
   controls.className=driving?'steering':'crane'
  }else if(id===2){
   prompt='<b>'+task.body+'</b><small>收到 ¥'+task.cash+'　·　已取出 ¥'+d.paid+'　·　请找零</small>'
   keys=[1,2,5,10,20].map(m=>button('coin',m,'¥'+m)).join('')+button('coin',0,'清空')+button('pay',0,'递给顾客','primary')
   controls.className='cashKeys'
  }else{
   prompt='<b>'+task.title+'</b><small>'+task.body+'</small>'
   keys=task.options.map((x,i)=>button('answer',i,x)).join('')
   controls.className='choices'
  }
  $('dutyOrder').innerHTML=prompt
  if(changed||keys!==prevControls){controls.innerHTML=keys;prevControls=keys}
  const hint=$('dutyHint')
  hint.classList.toggle('miss',miss)
  hint.textContent=(miss?'奖金扣 ¥10 · ':'')+(msg||[d.cell===d.orders?.[d.step]?.cell?'选对餐盒交给客人。':'点相邻路口或按方向键移动。','↑ ↓ 变道，按 E 或点按钮刹车。','选面额，可重复点，多拿了可清空。','按 E 或点按钮放砖，慢速练习也有奖金。','选出能通过这组测试的代码。','选一条思路，帮小宇解开难题。'][id])
  save()
 }
 function handle(a,v){
  if(!canvas.isConnected||s.life.duty!==d||s.event!==null||s.ended)return
  if(a==='pause'||a==='slow'){
   if(a==='pause')motion.paused=!motion.paused
   else motion.slow=!motion.slow
   return refresh(motion.paused?'挑战已暂停，行情继续。':'')
  }
  if(motion.paused||motion.dwell>0)return
  const old=d.cell,out=judgeDuty(d,a,v,motion)
  if(!out)return
  if(a==='move'&&old!==d.cell){
   motion.from=old;motion.frame=reduce.matches?1:0
   if(Math.abs(v)===1)motion.dir=v
  }
  if(out.done){
   beep(1)
   if(id===1||id===3)motion.dwell=reduce.matches?0:.42
   motion.t=0;motion.x=380
   // A one-hour shift is earned in steps. Use the normal clock, with all
   // intervening quotes, alerts and close events, never bill tomorrow early.
   const slice=60*minuteMs/n
   elapseGame(Math.max(0,Math.min(slice,dayMs-1-s.clockMs)))
   if(d.step===n&&s.event===null&&!s.ended)return finishDuty(d)
   render()
   if(s.ended)return ending()
   if(s.event!==null)return lifeEvent()
  }else if(out.miss)beep(2)
  refresh(out.msg,out.miss)
 }
 $('dutyButtons').onclick=e=>{
  e.stopPropagation()
  const el=e.target.closest('[data-act]')
  if(el&&!el.disabled){const [,a,v]=el.dataset.act.split(':');handle(a,Number(v))}
 }
 if(id===0)canvas.onclick=e=>{
  const {x,y}=stagePoint(canvas,e)
  const col=Math.round((x-45)/98),row=Math.round((y-37)/59)
  if(col>=0&&col<4&&row>=0&&row<3)handle('move',row*4+col-d.cell)
 }
 localKeys(canvas,k=>{
  const dir={a:-1,d:1,w:-4,s:4,arrowleft:-1,arrowright:1,arrowup:-4,arrowdown:4}[k]
  if(!id&&dir)handle('move',dir)
  if(id===1&&Math.abs(dir)===4)handle('steer',dir/4)
  if(k==='e'&&(id===1||id===3))handle(id===1?'brake':'drop',0)
 })
 refresh()
 stageLoop(canvas,(p,t,dt)=>{
  if(document.hidden)return
  if(!motion.paused&&motion.dwell>0)motion.dwell-=dt
  else if(!motion.paused){
   motion.t+=dt*(motion.slow ? .5 : 1)
   motion.frame=Math.min(1,motion.frame+dt*7)
   if(id===1){
    motion.track+=(d.lane-motion.track)*Math.min(1,dt*16)
    motion.x=395-(motion.t*(88+14*d.step))%470
   }else if(id===3)motion.x=192+132*Math.cos(motion.t*(1.9+d.step*.32))
  }
  paintDuty(p,d,motion,task,reduce.matches?0:t)
 })
}
function finishDuty(d){
 const pay=claimDuty(d)
 if(!pay)return toast(jobProblem(d.id)||'请先完成任务')
 check();render()
 if(s.ended)return ending()
 const review=['两份餐都送到了，汤一滴也没洒。','谢谢师傅，五星好评！','钱数正好，下班回家咯。','最后一块落稳了，师傅点点头。','三个用例全绿，这次可以上线了。','小宇合上本子，说明天还想学。'][d.id]
 show(icon(jobIcons[d.id])+localJob(d.id)+' · 完工',
  '<p>'+review+'</p>'+line(dutyTypes[d.id][0]+'　'+d.step+' / '+dutyLimit(d),d.mistakes?'修正 '+d.mistakes+' 次':'一次过关')+
  (pay.helmet?btn('closet',icon('helmet')+'橘子的骑手头盔已解锁 · 去试戴'):'')+
  (d.trip?line(d.trip.name+' · 跨区加奖',priceTag(d.trip.bonus)):'')+wageSlip(pay)+
  '<div class="inline">'+btn('work','再找份工作')+btn('close',outdoors()?'继续逛街':'回家看盘','primary')+'</div>')
 if(pay.promoted||!d.mistakes)celebrate()
}
function dropDuty(){
 if(!s.life.duty)return workView()
 show('放弃这班？','<p>这班的进度和奖金会清空，不扣精力，不占班次。已经过去的时间不会倒退。</p>'+
  btn('job:'+s.life.duty.id,'继续工作','primary')+btn('abandonDuty','确认放弃'))
}

function paintDuty(p,d,m,q,t){
 const [b,edge,glow,dot]=brushes(p)
 const ink='#172137',light='#fff1c2',gold='#ffcd62',mint='#7ef1cd',red='#ed7955'
 function text(label,x,y,color=light,size=15){
  p.fillStyle=color;p.textAlign='center';p.font=size+'px pixel,sans-serif';p.fillText(label,x,y)
 }
 const id=d.id
 if(id===0){
  b(0,0,384,188,'#596f56')
  const X=n=>45+n%4*98,Y=n=>37+Math.floor(n/4)*59
  for(let i=0;i<12;i++){
   const x=X(i),y=Y(i)
   if(i<8&&i%4!==3){
    for(let k=0;k<3;k++){
     const u=x+15+k*22,r=y+14
     b(u+4,r+6,22,26,'#435945')
     edge(u,r+5,21,22,['#ffc07e','#ebb991','#f6dea0'][k])
     for(let j=0;j<3;j++)b(u+4+j*5,r+16,3,6,'#624e55')
     edge(u-1,r,23,13,['#a85e4c','#446478','#c05743'][(k+i)%3])
     b(u+1,r+2,19,2,'#ffdc9166')
    }
   }
  }
  for(let i=0;i<4;i++)b(X(i)-14,0,28,188,'#334453')
  for(let i=0;i<3;i++)b(0,Y(4*i)-13,384,26,'#334453')
  for(let j=0;j<12;j++){
   const x=X(j),y=Y(j)
   for(let k=0;k<4;k++)b(x+16+k*19,y,9,2,'#dbc790')
   if(j<8)for(let k=0;k<2;k++)b(x,y+16+k*16,2,8,'#dbc790')
   for(const dx of [-18,18]){
    dot(x+dx,y+18,7,'#243e37');dot(x+dx,y+16,6,'#378560');dot(x+dx-1,y+13,4,'#93bd53')
   }
   if(j===d.block){
    edge(x-18,y-9,36,16,'#e35749')
    for(let k=-14;k<=10;k+=8)b(x+k,y-7,4,12,light)
    b(x-13,y+6,4,8,ink);b(x+9,y+6,4,8,ink)
   }else if(canDeliverStep(d,d.cell,j-d.cell)){
    dot(x,y,5,'#214655');dot(x,y,3,mint)
   }
  }
  for(const [i,o] of d.orders.entries()){
   const current=i===d.step,x=X(o.cell),y=Y(o.cell),color=current?gold:i<d.step?mint:'#9caecb'
   if(current)glow(x,y,35,'#ffd55fbb')
   edge(x-26,y-34,52,19,color)
   text((i<d.step?'✓':i+1+'·')+streetUnits[o.store],x,y-20,ink,14)
   if(d.cell!==o.cell)stamp(p,'pin',x-7,y-12,1.5,{y:color})
  }
  const x=X(m.from)+(X(d.cell)-X(m.from))*m.frame,y=Y(m.from)+(Y(d.cell)-Y(m.from))*m.frame
  drawMotor(p,4,x,y+12,.69,m.dir,t,true,m.frame<1,m.frame>=1)
  const o=d.orders[d.step]
  if(d.cell===o.cell){edge(x-26,y-34,52,19,gold);text(streetUnits[o.store],x,y-20,ink,14)}
  return
 }
 if(id===1||id===3){
  drawHarbor(p,t,minuteOfDay(),date())
  if(id===1){
   const y=i=>80+i*42
   b(0,53,384,135,'#334057');b(0,52,384,5,'#d0b5a0')
   for(let i=0;i<14;i++)for(const h of [100,142])b(i*34-(m.t*(88+14*d.step))%34,h,19,2,'#eed6a8')
   if(m.dwell>0){
    drawMotor(p,s.car,58,y(d.lane)+12,72/vehicleSizes[s.car][0],1,t,true,false,true)
    text('到站  ✓',202,99,mint,21)
    return
   }
   const lane=d.stops[d.step][0],py=y(lane)
   b(m.x-46,py-18,92,37,'#287d6d');b(m.x-46,py-18,92,2,mint);b(m.x-46,py+17,92,2,mint)
   for(const offset of [-46,44])b(m.x+offset,py-18,2,36,mint)
   b(m.x-2,py-18,4,36,gold);text('P',m.x+23,py+7,light,20)
   if(!d.step)drawFigure(p,m.x+35,py+12,.72,{coat:3,eyes:0,cap:0},t)
   drawMotor(p,s.car,58,y(m.track)+12,72/vehicleSizes[s.car][0],1,t,true,!m.paused)
   edge(6,6,126,23,ink)
   text(d.lane===lane&&Math.abs(m.x-94)<=46?'现在刹车！':'距站 '+Math.max(0,Math.round(m.x-94))+' 米',69,23,mint)
  }else{
   b(0,150,384,38,'#4b3c49');b(0,149,384,5,'#ce8c62')
   for(let i=0;i<8;i++)for(let j=0;j<3;j++)edge(5+26*j,136+i*6,25,7,red)
   for(const x of [154,192,230])for(let j=0;j<26;j++)b(x,22+j*5,2,3,x===192?gold:light)
   function brick(x,y){
    edge(x-40,y,80,19,'#ab4d42');b(x-38,y+1,76,4,'#ffbc78')
    for(let i=0;i<5;i++)b(x-36+i*15,y+7,12,7,'#853b3a')
   }
   d.wall.forEach((x,i)=>brick(x,131-i*19))
   b(m.x-1,0,3,20,ink);edge(m.x-8,9,16,10,gold)
   if(!(m.dwell>0))brick(m.x,18)
   drawFigure(p,322,164,1.45,{...wearing(),cap:8},t,-1)
  }
  if(m.paused){b(0,0,384,188,'#050f21b0');text('暂停中',192,99,gold,23)}
  return
 }
 // The desk reuses the player's outfit, warm window light and shop sprites.
 b(0,0,384,188,'#7b4b43')
 for(let i=0;i<16;i++)b(i*26,0,24,188,'#ad6d4e')
 edge(7,6,370,136,'#563642')
 edge(11,10,362,128,id===5?'#20524a':id===4?'#182640':'#425669','#ffcc83')
 if(id===2){
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const x=16+i*29,y=16+j*35
   edge(x,y,28,30,'#34404d');stamp(p,['ramen','bento','supplies'][(i+j)%3],x+3,y+4,1.3)
   b(x,y+27,29,4,'#be8055')
  }
  edge(196,16,170,100,'#11283a','#e8ac67')
  text(q.title,281,40,gold,17)
  text('实收   ¥'+q.cash,281,69,light,20)
  text('找零   ¥'+d.paid,281,98,mint,20)
 }else{
  text(id===5?'弄堂小课堂   /   数学':'PATCH   /   工单 0'+(d.step+1),192,33,gold,17)
  b(67,43,250,1,'#91daca66')
  text(q.title,192,67,mint,17)
  text(q.body,192,94,light,14)
  if(id===5){
   for(let j=0;j<5;j++)b(166+j*13,131,10,3,j%2?light:gold)
  }else text('> 测试未通过 _',192,121,red)
 }
 drawFigure(p,53,172,1.53,wearing(),t,1,false,age()>=42)
 drawFigure(p,323,178,id===5?1.2:1.5,{coat:3,cap:0,eyes:0},t,-1)
 edge(0,153,384,36,'#603542');b(0,155,384,6,'#da9258')
 for(let i=0;i<5;i++)b(0,161+i*6,384,1,'#744645')
 stamp(p,id===2?'coins':id===5?'book':'laptop',166,124,2.8)
 glow(215,133,72,'#ffd48438')
}

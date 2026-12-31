'use strict'
const hats=['kitty','helmet','crown','bow','ingot']
function updateExtras(){
 deliverLetters()
 const j=journey(),count=letters.filter(l=>{
  const item=j.mail[l.key]
  return item&&!item.done&&(!item.read||mailReady(l))
 }).length+folioUnread()
 $('unread').hidden=!count
 $('unread').textContent=count
 $('pending').hidden=!count;$('pending').textContent=count
 paintFolioBar()
 $('collection').textContent=wardrobe.filter(w=>w[2](j)).length+'/'+wardrobe.length
 document.body.classList.toggle('rain',interior()==='rain')
}
function celebrate(){
 if(reduce.matches)return
 const layer=document.createElement('div')
 layer.className='confetti'
 for(let i=0;i<48;i++){
  const chip=document.createElement('span')
  chip.style.cssText=`left:${Math.random()*100}%;animation-duration:${.95+Math.random()*.8}s;animation-delay:${Math.random()*.3}s;background:${['#79edbe','#ff697b','#ffe688','#93c9ff'][i%4]}`
  layer.append(chip)
 }
 ;(modal.open?modal:document.body).append(layer)
 setTimeout(()=>layer.remove(),2300)
}
function spark(o){
 const a=visibleSeries(o.rows,o,24).map(r=>r[2])
 if(!a.length)return ''
 const min=Math.min(...a),span=Math.max(...a)-min||1
 return `<svg class="spark" viewBox="0 0 64 26"><polyline points="${a.map((v,i)=>i*2.7+','+(24-22*(v-min)/span)).join(' ')}" stroke="${a.at(-1)>=a[0]?colorUp:colorDown}" stroke-width="1.6" fill="none"/></svg>`
}
function closet(){
 const j=journey()
 show(icon('kitty')+'橘子的衣柜',line('已收集 '+$('collection').textContent,'摸猫 '+j.cats+' 次')+
 wardrobe.map(([name,desc,unlocked],i)=>btn('wear:'+i,icon(hats[i])+'<span>'+name+'<small>'+desc+'</small></span><b>'+(i===j.hat?'穿戴中':unlocked(j)?'戴上':'未解锁')+'</b>','row hat',!unlocked(j))).join('')+
 btn('dressing',icon('shirt')+'阿强的衣柜')+btn('cat',s.cat?'今天已经摸过啦':'摸摸橘子','primary',s.cat))
}
function putOn(id){
 if(!wardrobe[id]?.[2](journey()))return
 journey().hat=id
 finish('橘子 · '+wardrobe[id][0])
 if(reduce.matches)animate(0)
}
function mail(){
 const j=journey(),active=letters.filter(l=>j.mail[l.key])
 const priority=l=>j.mail[l.key].done?0:mailReady(l)?3:j.mail[l.key].read?1:2
 active.sort((a,b)=>priority(b)-priority(a)||j.mail[b.key].at-j.mail[a.key].at)
 show(icon('mail')+'收件箱',postShelf()+line('上海 · '+dateStr(date()),'已回复 '+active.filter(l=>j.mail[l.key].done).length+' / '+letters.length)+active.map(l=>{
  const item=j.mail[l.key]
  const tag=item.done?'已回复':mailReady(l)?'可回复':!item.read?'新消息':Math.min(l.target,l.progress(j))+'/'+l.target
  return btn('letter:'+l.key,icon(l.ico)+'<span>'+l.from+'<small>'+l.subject+'</small></span><b>'+tag+'</b>','row chat '+(item.done?'read':''))
 }).join('')+'<small>交易、打工、摸猫或到了新的一天，都可能收到新消息。来信会一直保留。</small>')
}
function letter(key){
 const l=letters.find(x=>x.key===key),j=journey(),item=j.mail[key]
 if(!item)return
 item.read=true;updateExtras();save()
 let body=`<small>${dateStr(item.at)}　${l.subject}</small><div class="bubble">${l.text}</div>`
 if(item.done){
  const [label,reward,after]=l.replies[item.pick]
  body+=`<div class="bubble mine">${label}</div><div class="bubble">${after}</div><p class="gold">${reward}</p>`
 }else if(mailReady(l)){
  body+='<small>挑一句回复，只能选一次。</small>'+l.replies.map(([label,reward],i)=>row('reply:'+key+':'+i,label,reward,'回复')).join('')
 }else{
  const n=Math.min(l.target,l.progress(j))
  body+=line('完成后可以回复',n+' / '+l.target+' '+l.unit)+`<div class="progress"><b style="width:${100*n/l.target}%"></b></div>`+btn(l.go,l.button,'primary')
 }
 show(icon(l.ico)+l.from,body+btn('mail','返回收件箱'))
}
function answer(key,i){
 if(!reply(key,i))return
 render();letter(key);celebrate()
}
function ambiance(){
 show('窗外的天气','<p>默认随行情和心情变化。出租屋遇到大跌或低落时会下雨，买房后可以看到上海夜景。</p>'+
 ['跟随行情','晴天 / 自住房夜景','雨夜出租屋'].map((v,i)=>btn('weather:'+i,(journey().background===i?'✓ ':'')+v)).join(''))
}

// Duel UI and incremental reveal. The chart is built only from already exposed candles.
function arena(){
 const j=journey()
 if(j.duel&&!j.duel.done)return arenaBoard()
 show(icon('cup')+'K 线擂台',`<div class="versus"><div>${icon('face')}你</div><strong>VS</strong><div>${icon('wang')}隔壁老王</div></div>
 <div class="bubble">“真懂 K 线？把名字遮上再来比！我看十日均线下单，你随意。”</div>
 <p>随机抽一只股票，隐藏名称和日期。每人 10 万模拟金，每轮选一次仓位，再揭晓 5 根日 K。8 轮后身家高的赢。</p>
 ${line('战绩 '+j.wins+' 胜 / '+j.duels+' 局',j.best===null?'首胜解锁小王冠':'最好收益 '+signed(j.best)+'%')}
 ${btn('fight','开局 · 挑战老王','primary')}
 <small>独立玩法，不动用人生账户。只抽取当前游戏日期前的行情，按仓位比例结算，不计手续费。未完对局自动保留。</small>`)
}
function startFight(){
 const j=journey()
 if(!j.duel||j.duel.done)j.duel=dealDuel(Math.floor(Math.random()*4294967296))
 if(!j.duel)return toast('历史行情不足 80 根可用日 K，过些天再来挑战吧。')
 save();arenaBoard()
}
function duelScore(d){
 return `<div class="duelScore"><div>${icon('face')}<span>阿强<strong class="${tone(d.my-100000)}">${fmt(d.my,0)}</strong></span></div>
 <em>VS</em><div><span>老王<strong class="${tone(d.rival-100000)}">${fmt(d.rival,0)}</strong></span>${icon('wang')}</div></div>`
}
function arenaBoard(){
 const d=journey().duel
 if(!d||d.done)return arena()
 const last=d.log.at(-1)
 show(icon('cup')+'第 '+(d.turn+1)+' / '+duelRounds+' 轮',duelScore(d)+
 '<div class="blind"><canvas width="640" height="265" id="blind"></canvas></div>'+
 (last?line('上轮涨跌 '+signed(last.move*100)+'% · 老王 '+last.rival*100+'% 仓',colorNum(last.my)):'<small>上方为历史日 K，金线为十日均线，下方为成交量。</small>')+
 '<h3>接下来 5 天，你怎么选？</h3><div class="bets">'+['空仓','半仓','满仓'].map((v,i)=>btn('bet:'+i,v,i===2?'primary':'btn')).join('')+'</div>')
 drawBlind(duelBars(d))
}
function drawBlind(data){
 const c=$('blind'),p=c.getContext('2d'),a=data.slice(-40),hi=Math.max(...a.map(r=>r[3])),lo=Math.min(...a.map(r=>r[4])),vol=Math.max(...a.map(r=>r[5]))||1
 const y=v=>12+(hi-v)*185/(hi-lo||1)
 p.fillStyle='#111931';p.fillRect(0,0,640,265)
 p.fillStyle='#303d5b'
 for(let k=0;k<6;k++)p.fillRect(0,12+k*37,640,1)
 for(let k=0;k<8;k++)p.fillRect(k*80,0,1,265)
 if(data.length>40){p.fillStyle='#ffffff0b';p.fillRect(560,0,80,265)}
 p.beginPath()
 a.forEach((r,i)=>{
  const x=i*16+8,[,o,cl,h,l,v]=r
  p.fillStyle=cl>=o?colorUp:colorDown
  p.fillRect(x-1,y(h),2,Math.max(2,y(l)-y(h)))
  p.fillRect(x-5,Math.min(y(cl),y(o)),10,Math.max(2,Math.abs(y(o)-y(cl))))
  p.fillRect(x-5,256,10,-46*v/vol)
  const n=data.length-39+i
  if(n>=10)p.lineTo(x,y(data.slice(n-10,n).reduce((total,r)=>total+r[2],0)/10))
 })
 p.strokeStyle='#ffdb57';p.lineWidth=2;p.stroke()
}
function bet(i){
 const d=journey().duel
 if(!d||!$('blind')||d.done)return
 playRound(d,i/2)
 const done=d.turn===duelRounds
 if(done)settleDuel(d)
 render()
 const c=$('blind'),all=duelBars(d)
 modal.dataset.lock='yes'
 modal.querySelectorAll('button').forEach(b=>b.disabled=true)
 let counter=0
 const tick=()=>{
  if(c!==$('blind')||!modal.open)return
  counter=reduce.matches?stride:counter+1
  drawBlind(all.slice(0,all.length-stride+counter))
  if(counter<stride)setTimeout(tick,110)
  else setTimeout(()=>{if(c===$('blind')&&modal.open)done?duelEnd():arenaBoard()},reduce.matches?10:220)
 }
 tick()
}
function duelEnd(){
 const j=journey(),d=j.duel,winner=d.my>d.rival,data=duelBars(d)
 show(icon('cup')+(winner?'赢了老王！':d.my===d.rival?'平分秋色':'老王赢了这局'),duelScore(d)+
 `<h3>${stocks[d.id].name} · ${signed((d.my-100000)/1000)}%</h3><small>${dateStr(data[39][0])} — ${dateStr(data.at(-1)[0])}　连续胜利 ${j.streak} 局</small>`+
 (winner&&j.wins===1?'<p>橘子戴上了小王冠！记得去收件箱回复老王。</p>':'')+
 '<div class="rounds"><b>轮次</b><b>行情</b><b>我 / 王</b><b>我的盈亏</b>'+d.log.map((r,i)=>'<span>'+(i+1)+'</span>'+colorNum(r.move*100,'%')+'<span>'+r.weight*100+' / '+r.rival*100+'%</span>'+colorNum(r.my)).join('')+'</div>'+
 btn('fight','再来一局','primary')+btn('visit:wang','再跟老王聊聊')+btn('close','回到街上'))
 if(winner)celebrate()
}

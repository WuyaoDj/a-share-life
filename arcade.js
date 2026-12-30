'use strict'
// Both wages and bonuses are earned only at the end of a completed challenge.
let match=null
function stopArcade(){
 if(match){cancelAnimationFrame(match.frame);match=null}
}
function arcadeMenu(){
 if(s.life.duty)return workView()
 show(icon('stick')+'街机打工',jobCards(true)+btn('work',icon('case')+'返回打工大厅'))
}
function arcadeReady(id){
 const road=id<2
 show(icon(jobIcons[id])+localJob(id),`<canvas class="race" id="playfield" width="384" height="214"></canvas>
 <p>${road?'点击车道或按 ↑ ↓ / W S 变道，吃金币，避开红色路障。每枚金币 25 元，撞到路障扣 20 元奖金。':'瞄准绿色区域，按空格或点按钮出手。共 5 次机会，命中一次加 50 元，正中黄心再加 25 元。'}</p>
 <small>完成全程并至少收集 5 枚金币或命中 3 次才结薪。提前退出不计班次。完美通关可解锁橘子的骑手头盔。</small>
 ${btn('launch:'+id,'开工 · 精力 -'+energyCost(id),'primary')+btn('arcade','换个工作')}`)
 paintArcade({id,time:0,track:1,items:[{x:190,lane:1},{x:190,lane:0,bad:true},{x:310,lane:2}],effects:[],center:.6})
}
function launchArcade(id){
 if(jobProblem(id))return toast(jobProblem(id))
 if(s.life.duty)return workView()
 const road=id<2
 show(icon(jobIcons[id])+localJob(id)+' · 加班挑战',`<div class="line"><b id="rscore" class="gold"></b><b id="remaining"></b></div><canvas id="playfield" class="race" width="384" height="214"></canvas>
 <div class="inline">${road?btn('lane:-1','↑ 上移','primary')+btn('lane:1','↓ 下移','primary'):btn('lane:0',['','','扫码！','放砖！','提交！'][id],'primary')}</div>
 <div class="inline">${btn('pause','暂停')+btn('cashout','退出 · 不结薪')}</div>`,false,true)
 const g=match={id,road,time:0,lane:1,track:1,items:[],hits:0,strikes:0,bonus:0,ended:false,center:.5,effects:[],tries:0,last:performance.now(),paused:false}
 if(road){
  // A parked player can collect only four coins, below the five-coin minimum.
  const offset=Math.floor(rnd()*3)
  for(let i=0;i<12;i++){
   const lane=(offset+i+(Math.floor(i/3)%2?1:0))%3
   const x=405+i*176
   g.items.push({x,lane})
   const bad=(lane+1+(rnd()<.5?1:0))%3
   if(i>0)g.items.push({x,lane:bad,bad:true})
   if(i>6)g.items.push({x,lane:3-lane-bad,bad:true})
  }
  $('playfield').onpointerdown=e=>{
   if(!match||match.paused)return
   const c=e.currentTarget.getBoundingClientRect()
   g.lane=Math.min(2,Math.max(0,Math.floor(((e.clientY-c.top)*214/c.height-98)/37)))
  }
 }
 tickArcade(g.last)
}
function controlGame(delta){
 const g=match
 if(!g||g.paused)return
 if(g.road){g.lane=Math.min(2,Math.max(0,g.lane+delta));return}
 const gap=Math.abs(needle(g)-g.center),score=gap<.055?75:gap<.155?50:0
 g.tries++;if(score)g.hits++
 g.bonus+=score;g.effects.push({x:190,y:142,msg:score?'+'+score:'错过',time:g.time})
 g.center=.22+rnd()*.56
 beep(score?1:2)
 if(g.tries>=5)cashout()
}
const needle=g=>.5+.49*Math.sin(g.time*(3.1+(g.tries||0)*.25))
function pauseGame(){
 if(!match)return
 match.paused=!match.paused
 modal.querySelector('[data-act=pause]').textContent=match.paused?'继续':'暂停'
}
document.addEventListener('keydown',e=>{
 if(!match||e.repeat)return
 const k=e.key.toLowerCase()
 if(['arrowup','w','arrowdown','s',' '].includes(k)){
  e.preventDefault()
  if(match.road&&k!==' ')controlGame(k==='w'||k==='arrowup'?-1:1)
  if(!match?.road&&k===' ')controlGame(0)
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&match&&!match.paused)pauseGame()})
function tickArcade(t){
 const g=match
 if(!g)return
 const dt=g.paused?0:Math.min(.05,(t-g.last)/1000)
 g.last=t;g.time+=dt
 g.track+=(g.lane-g.track)*Math.min(1,dt*15)
 if(g.road){
  for(const item of g.items){
   item.x-=dt*(135+3*g.time)
   if(item.x<61&&!item.resolved){
    item.resolved=true
    if(Math.abs(g.track-item.lane)<.52){
     item.hidden=true
     if(item.bad){g.strikes++;g.bonus=Math.max(0,g.bonus-20)}else{g.hits++;g.bonus+=25}
     g.effects.push({x:61,y:105+item.lane*37,msg:item.bad?'撞到！':'+25',time:g.time})
     beep(item.bad?2:1)
    }
   }
  }
  if(g.items.at(-1).x<0)return cashout()
 }
 $('rscore').textContent='奖金 ¥'+g.bonus
 $('remaining').textContent=g.paused?'暂停中':g.road?'金币 '+g.hits+' / 12':'出手 '+g.tries+' / 5'
 paintArcade(g)
 g.frame=requestAnimationFrame(tickArcade)
}
function cashout(){
 const g=match
 if(!g)return
 const complete=g.road?g.items.at(-1).x<0:g.tries>=5
 if(!complete||g.hits<(g.road?5:3))return show('本次未完工','<p>'+(complete?'还差一点，'+(g.road?'至少收集 5 枚金币。':'至少命中 3 次。'):'已退出挑战。')+'不发工资，也不扣精力和班次。</p>'+btn('play:'+g.id,'再试一次','primary')+btn('work','换个工作'))
 g.pay=takeShift(g.id)
 if(!g.pay){stopArcade();return finish(jobProblem(g.id))}
 const j=journey(),perfect=g.hits===(g.road?12:5)
 if(g.road){j.orders+=g.hits;j.streetBest=Math.max(j.streetBest,g.hits)}
 if(perfect){if(!j.perfect)j.hat=1;j.perfect++}
 payBonus(g.pay,g.bonus);log('打工',localJob(g.id)+'挑战，额外奖金 '+g.bonus+' 元。')
 check();render()
 show(icon('coins')+(perfect?'完美通关！':'收工结算'),line(g.road?'收集金币':'命中目标',g.hits+' / '+(g.road?12:5))+
  wageSlip(g.pay)+(perfect?'<p>橘子的骑手头盔已解锁。</p>':'')+
  '<div class="inline">'+btn('mail','看看新消息')+btn('close','收下工资','primary')+'</div>')
 if(perfect||g.pay.promoted)celebrate()
}
function paintArcade(g){
 const c=$('playfield'),p=c.getContext('2d'),t=g.time,id=g.id
 const rect=(x,y,w,h,color)=>{p.fillStyle=color;p.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const dark='#171730',yellow='#ffcf43',pink='#f77b89',cream='#fff6bd',cyan='#66e3ea'
 const grad=p.createLinearGradient(0,0,0,100)
 grad.addColorStop(0,'#434b98');grad.addColorStop(.55,'#e97da6');grad.addColorStop(1,'#ffcb82')
 rect(0,0,384,110,grad)
 p.fillStyle=cream;p.beginPath();p.arc(282,52,24,0,Math.PI*2);p.fill()
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<23;i++){
   const x=i*20-(t*(layer?31:10)%440),y=22+layer*25+(i*47%32)
   for(let left of [x,x+440]){
    if(left< -20||left>384)continue
    const shade=layer?'#353464':'#7e609b'
    rect(left,y,18,100-y,shade);rect(left+5,y-4,9,4,shade)
    for(let r=0;r<4;r++)for(let line=0;line<8;line++)if((i+r+line*7)%3)rect(left+2+4*r,y+4+line*6,2,3,(line+i)%2?pink:cream)
   }
  }
 }
 if(id>1){
  rect(0,96,384,118,dark)
  const bg=[null,null,'#6baf90','#db9b62','#6556a4'][id]
  rect(28,34,328,88,bg)
  for(let k=0;k<6;k++){
   const x=k<3?36+k*32:258+(k-3)*32
   for(let n=0;n<4;n++){rect(x,49+18*n,29,14,dark);rect(x+2,51+18*n,25,10,[pink,yellow,cyan][(k+n+id)%3])}
  }
  stamp(p,'face',153,40,4);rect(0,113,384,12,'#ac6544')
  rect(15,153,354,30,'#485477')
  const x=15+354*g.center
  rect(x-55,153,110,30,'#32ce97');rect(x-19,153,38,30,yellow)
  rect(12+354*needle(g),146,6,44,'white')
 }else{
  rect(0,89,384,12,dark);rect(0,92,384,2,'#aaa8d0')
  for(let i=0;i<6;i++){
   const x=i*84-t*74%84
   rect(x,45,3,52,dark);rect(x-5,41,13,7,dark);rect(x-3,43,9,4,cream)
  }
  rect(0,101,384,113,'#373857')
  for(let i=0;i<12;i++)for(let y of [137,174])rect(i*36-(135*t+1.5*t*t)%36,y,19,2,'#8585ac')
  for(const o of g.items){
   const x=o.x,y=120+o.lane*37
   if(x< -30||x>410||o.hidden)continue
   if(o.bad){
    rect(x-13,y-14,26,23,dark);rect(x-11,y-12,22,16,'#ed5060')
    for(let i=0;i<3;i++)rect(x-10+7*i,y-6,5,4,cream)
    rect(x-8,y+6,5,7,dark);rect(x+5,y+6,5,7,dark)
   }else stamp(p,'coin',x-12,y-15+Math.sin(t*6)*2,1.6)
  }
  const y=120+g.track*37+Math.round(Math.sin(t*18))
  rect(4,y,21,2,cream);rect(17,y+5,15,2,cyan)
  if(!id)drawMotor(p,4,58,y+13,.86,1,t*1000,true,true)
  else drawMotor(p,s.car,58,y+13,66/vehicleSizes[s.car][0],1,t*1000,true,true)
 }
 p.font='bold 15px pixel';p.textAlign='center'
 for(const e of g.effects)if(t-e.time<.7){p.fillStyle=dark;p.fillText(e.msg,e.x+1,e.y+1-55*(t-e.time));p.fillStyle=cream;p.fillText(e.msg,e.x,e.y-55*(t-e.time))}
 if(g.paused){rect(0,0,384,214,'#070922aa');p.fillStyle=cream;p.fillText('暂停中',192,110)}
}

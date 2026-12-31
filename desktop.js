'use strict'
// The archive is local. A story appears only after its publication day.
const worldArchive=[
 [20031015,'中国首次载人航天飞行','神舟五号搭载杨利伟升空，中国航天员首次进入太空。'],
 [20040813,'雅典奥运会开幕','夏季奥运会回到首届现代奥运会的举办地。'],
 [20050829,'卡特里娜飓风登陆美国','美国墨西哥湾沿岸多地遭受风暴侵袭。'],
 [20060709,'意大利赢得世界杯','柏林决赛中，意大利通过点球大战击败法国。'],
 [20070109,'苹果发布第一代 iPhone','苹果展示了用手指操作的多点触控手机。'],
 [20080808,'北京奥运会开幕','国家体育场点燃主火炬，来自世界各地的运动员齐聚北京。'],
 [20080915,'雷曼兄弟申请破产保护','美国投资银行雷曼兄弟申请破产保护，金融市场震荡。'],
 [20090722,'日全食掠过长江流域','上海等地进入月球本影，白昼短暂变暗。'],
 [20100501,'上海世博会开园','黄浦江两岸的展馆开门迎客，主题为城市，让生活更美好。'],
 [20110311,'日本东北部发生强震','地震引发海啸，太平洋沿岸多地受灾。'],
 [20120806,'好奇号登陆火星','火星车降落在盖尔陨石坑，开始探索火星地表。'],
 [20131214,'嫦娥三号落月','中国探测器首次实现月面软着陆。'],
 [20140713,'德国赢得世界杯','德国在加时赛中攻入一球，击败阿根廷。'],
 [20151212,'巴黎气候大会达成协议','与会各方通过《巴黎协定》，就全球气候行动达成共识。'],
 [20160315,'人机围棋大战落幕','李世石与围棋程序的五局比赛以一比四结束。'],
 [20170505,'国产大飞机 C919 首飞','客机从上海浦东机场起飞并完成首次试飞。'],
 [20180715,'法国捧起大力神杯','法国在莫斯科举行的决赛中战胜克罗地亚。'],
 [20190410,'首张黑洞照片公布','多地射电望远镜联合观测，拍下遥远星系中央的黑洞阴影。'],
 [20200311,'世界卫生组织宣布大流行','新冠疫情在多个国家和地区扩散。'],
 [20210723,'东京奥运会开幕','延期一年的夏季奥运会在东京开幕。'],
 [20221218,'阿根廷赢得世界杯','阿根廷与法国鏖战至点球大战，最终夺冠。'],
 [20231008,'杭州亚运会闭幕','各代表团在杭州奥体中心参加闭幕式。'],
 [20240726,'巴黎奥运会开幕','代表团乘船沿塞纳河巡游。'],
 [20250413,'大阪世博会开园','来自世界各地的展馆在大阪湾的梦洲迎接游客。']
]
function desktopNews(){
 const news=worldArchive.filter(([day])=>day<date())
 for(const [day,title,body] of unlockedNews())news.push([day,title,body||indexNews(day)])
 return news.sort((a,b)=>b[0]-a[0])
}
function computerView(app){
 const home=!outdoors()&&!s.atHall&&placed(tradingComputer)
 if(!home&&(!s.seat||!nearVenue(here('net'))))return
 streaming=false
 const heading=home?'我的电脑':'极速网吧'
 const status=home?'家用 · 免费':'<span id="netTime">'+seatLabel()+'</span>'
 const desk=app==='desktop'
 let body=''
 if(desk){
  const programs=[['blocks','handheld','霓虹拼砖'],['snake','kite','贪吃蛇'],['news','book','世界新闻'],['forum','bars','股民论坛']]
  if(home)programs.push(['trade','ingot','交易终端'],['scanner','laptop','隔夜选股'])
  body=(home?'':'<canvas id="venueArt" width="384" height="100"></canvas>')+
   '<div class="pcScreen">'+programs.map(([id,pic,name])=>btn(id==='trade'?'deskTrade':id==='scanner'?'scanner':'pc:'+id,icon(pic)+name,'pcApp')).join('')+'</div>'
 }else if(app==='news'){
  body='<h3>世界新闻 · 历史摘编</h3>'+desktopNews().map(([day,title,text])=>
   '<details class="lifeCard"><summary>'+dateStr(day)+'　'+title+'</summary><p>'+text+'</p></details>').join('')
 }else if(app==='forum'){
  body='<h3>股民论坛 · 街坊版</h3><small>本地模拟讨论</small>'+
   (s.life.posts.length?s.life.posts.slice(0,12).map(a=>lifeCard(line(here(a.id).name,dateStr(a.day))+'<p>'+a.text+'</p>')).join(''):
   lifeCard('老王　今天谁来打擂台？收盘以后都来这里聊聊战绩。'))
 }else{
  const snake=app==='snake'
  body='<div class="pcGame">'+stage('arcade',snake?'贪吃蛇':'霓虹拼砖')+
   '<div class="pcPad">'+(snake?['←','↑','↓','→']:['←','旋转','落下','→']).map((label,i)=>'<button class="btn" data-move="'+i+'">'+label+'</button>').join('')+'</div>'+
   '<small>'+(snake?'方向键或 WASD 转弯，吃果子，避开墙和尾巴。':'左右移动，上键旋转，下键落下。填满一行消除，连续消行加分。')+'</small></div>'
 }
 show(heading,ribbon(status,'<span id="pcClock">'+clockLabel()+'</span>')+(desk?'':btn('pc:desktop','‹ 返回桌面'))+body+
  btn('close',home?'关机':'下机 · 保留剩余时间'))
 modal.classList.add('pcWindow')
 if($('venueArt'))paintVenue($('venueArt').getContext('2d'),'net',s.seat.tier)
 if($('arcade'))runArcade(app)
}
// Both games run on their own timer and never consume the market's random sequence.
function makeArcade(kind,random=Math.random){
 const snake=kind==='snake',width=snake?18:9,height=snake?14:16
 const board=Array.from({length:height},()=>Array(width).fill(0))
 const game={width,height,board,score:0,over:false,move,tick}
 const dirs=[[-1,0],[0,-1],[0,1],[1,0]]
 let direction=3,turn=3,tail=[[6,6],[5,6],[4,6]],food=[11,6],chain=0
 const shapes=[[[0,0],[1,0],[0,1]],[[0,0],[-1,0],[1,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[-1,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[2,0],[0,1]]]
 let piece,x,y,color
 function spawn(){
  const i=Math.floor(random()*shapes.length)
  piece=shapes[i];color=i+1;x=4;y=0
  if(!fitsAt(x,y,piece))game.over=true
 }
 function fitsAt(a,b,shape){
  return shape.every(([u,v])=>board[b+v]?.[a+u]===0)
 }
 function move(i){
  if(game.over)return
  if(snake){if(i!==3-direction)turn=i;return}
  if(i===2){while(fitsAt(x,y+1,piece))y++;tick();return}
  if(i===1){
   const low=Math.min(...piece.map(([u])=>u))
   const next=piece.map(([u,v])=>[-v,u-low])
   for(const dx of [0,1,-1,2,-2])if(fitsAt(x+dx,y,next)){piece=next;x+=dx;break}
  }else if(fitsAt(x+dirs[i][0],y,piece))x+=dirs[i][0]
 }
 function tick(){
  if(game.over)return
  if(snake){
   direction=turn
   const [dx,dy]=dirs[direction],a=tail[0][0]+dx,b=tail[0][1]+dy
   const eat=a===food[0]&&b===food[1]
   if(!eat)tail.pop()
   if(board[b]?.[a]!==0||tail.some(([u,v])=>u===a&&v===b)){game.over=true;return}
   tail.unshift([a,b])
   if(eat){
    game.score+=10
    const free=[]
    board.forEach((row,j)=>row.forEach((_,i)=>{if(!tail.some(([u,v])=>u===i&&v===j))free.push([i,j])}))
    if(!free.length){game.over=true;return}
    food=free[Math.floor(random()*free.length)]
   }
   return
  }
  if(fitsAt(x,y+1,piece)){y++;return}
  for(const [a,b] of piece)board[y+b][x+a]=color
  const left=board.filter(row=>row.includes(0)),lines=height-left.length
  chain=lines?chain+1:0
  game.score+=lines*lines*100+chain*25
  while(left.length<height)left.unshift(Array(width).fill(0))
  board.splice(0,height,...left);spawn()
 }
 game.cells=()=>snake?[[...food,1],...tail.map(([a,b],i)=>[a,b,i?4:5])]:piece.map(([a,b])=>[x+a,y+b,color])
 if(!snake)spawn()
 return game
}
function runArcade(kind){
 const c=$('arcade'),keys=['arrowleft','arrowup','arrowdown','arrowright','a','w','s','d']
 const best=s.arcadeBest??={}
 let g=makeArcade(kind),elapsed=0,playing=false
 function input(i){
  if(g.over){g=makeArcade(kind);playing=false;elapsed=0;return}
  playing=true;g.move(i);record()
 }
 function record(){
  if(g.score>(best[kind]||0)){best[kind]=g.score;save()}
 }
 c.focus({preventScroll:true})
 c.onkeydown=e=>{
  const i=keys.indexOf(e.key.toLowerCase())
  if(i<0)return
  e.preventDefault()
  if(!e.repeat||i%4===0||i%4===3)input(i%4)
 }
 for(const button of content.querySelectorAll('[data-move]'))button.onclick=()=>{c.focus({preventScroll:true});input(+button.dataset.move)}
 stageLoop(c,(p,t,dt)=>{
  if(playing&&!g.over){
   elapsed+=dt
   if(elapsed>Math.max(.095,(kind==='snake'?.23:.62)-g.score*.00035)){elapsed=0;g.tick();record()}
  }
  const [b]=brushes(p),z=12,x=130+(236-z*g.width)/2,y=(216-z*g.height)/2
  b(0,0,384,216,'#10152c')
  function cell(a,d,v){
   b(x+a*z,y+d*z,z-1,z-1,v?neonColors[v-1]:'#212e4c')
   if(v)b(x+a*z,y+d*z,z-1,2,'#ffffff8a')
  }
  g.board.forEach((r,j)=>r.forEach((v,i)=>cell(i,j,v)))
  for(const v of g.cells())cell(...v)
  p.font='bold 15px pixel,sans-serif';p.fillStyle='#7df7d8'
  p.fillText(kind==='snake'?'贪吃蛇':'霓虹拼砖',12,38)
  p.fillStyle='#fff';p.fillText('得分 '+g.score,12,78);p.fillText('最高 '+(best[kind]||0),12,106)
  p.fillStyle='#ffda62';p.font='12px pixel,sans-serif'
  p.fillText(g.over?'结束 · 按键重置':playing?'游戏中':'方向键开始',12,162)
 })
}

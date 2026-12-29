'use strict'
const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)')
function skyline(){
 const c=$('sky'),p=c.getContext('2d'),w=c.width=Math.ceil(innerWidth/3),h=c.height=Math.ceil(innerHeight/3)
 let seed=19
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const g=p.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#10152b');g.addColorStop(.48,'#171f3c');g.addColorStop(.84,'#303058');g.addColorStop(1,'#493560')
 p.fillStyle=g;p.fillRect(0,0,w,h)
 for(let i=0;i<w*h/510;i++){
  let x=Math.floor(rand()*w),y=Math.floor(rand()*h)
  p.fillStyle=['#384167','#454978','#676692','#262f4f'][i%4]
  p.fillRect(x,y,1,1)
  if(i%15===0){p.fillRect(x-1,y,3,1);p.fillRect(x,y-1,1,3)}
 }
 for(let layer=0;layer<3;layer++){
  for(let x=-5;x<w;){
   const width=9+Math.floor(rand()*14),height=12+Math.floor((.3+rand())*h*(.25-.075*layer)),y=h-height
   p.fillStyle=['#25284c','#191f3d','#11182e'][layer]
   p.fillRect(x,y,width,height)
   if(rand()<.5){p.fillRect(x+3,y-3,width-6,3);p.fillRect(x+4,y-9,1,6)}
   for(let j=x+2;j<x+width-2;j+=3)for(let k=y+3;k<h;k+=4){
    if(rand()<.65)continue
    p.fillStyle=rand()<.15?'#98645e':'#384166';p.fillRect(j,k,1,2)
   }
   x+=width+Math.floor(rand()*3)
  }
 }
}
skyline()
window.addEventListener('resize',skyline)
let jobScene=null
function animate(t){
 if(outdoors()){
  if(jobScene&&$('job'))drawJob(t)
  if(!reduce.matches)requestAnimationFrame(animate)
  return
 }
 const p=$('room').getContext('2d')
 const room=interior(),dark=room==='home'
 p.clearRect(0,0,908,433)
 p.save();p.globalCompositeOperation='screen'
 halo(p,505,100,285,room==='rain'?'#72b8ff42':'#ffcc7445')
 halo(p,539,186,113,'#8affff2c')
 if(s.life){
  const n=s.life.mind
  if(n<45||n>=82)halo(p,347,200,296+12*Math.sin(t/640),n<45?'#779efc68':'#ff953a6c')
 }
 halo(p,dark?752:708,dark?51:36,22,'#ff6f48a4')
 p.restore()
 // steam over the noodles, dust, sleeping cat and the flashing tower beacon
 for(let i=0;i<3;i++)for(let j=0;j<7;j++){
  let step=(Math.floor(t/150)+j+i*7)%21
  let x=(dark?445:452)+i*6+Math.floor(2*Math.sin(step/2+i))
  p.fillStyle='rgba(255,247,210,'+(21-step)/47+')'
  p.fillRect(x,238-step*2,3,3)
 }
 if(room==='rain'||(dark&&raining()&&journey().background===0)){
  p.save()
  p.beginPath();p.rect(300,10,449,126);p.rect(705,136,69,52);p.clip()
  p.fillStyle='#acdfff88'
  for(let i=0;i<100;i++){
   const y=(t*.27+i*179)%192,x=300+i*79%490-y*.19
   p.fillRect(x,y,1,6);p.fillRect(x-1,y+6,1,4)
  }
  p.restore()
 }else for(let i=0;i<42;i++){
  const x=40+((i*131+t/100)%800),y=(i*67+t/70)%365
  p.fillStyle='rgba(255,239,154,'+(.33+.32*Math.sin(i+t/550))+')'
  p.fillRect(Math.round(x),Math.round(y),2,2)
 }
 if(t%1800<900){p.fillStyle='#ffede0';p.fillRect(dark?752:708,dark?51:36,4,4)}
 for(let i=0;i<2;i++){
  const k=(Math.floor(t/240)+i*10)%20
  p.font=(12+Math.floor(k/3))+'px pixel';p.fillStyle='rgba(255,255,255,'+(1-k/20)+')';p.fillText('z',121+Math.floor(k*.7),262-k*2)
 }
 // independently rotating fan blades, on-screen cursor and trade tape
 if(!dark){
 p.save();p.translate(818,231);p.scale(.64,1);p.rotate(Math.floor(t/70)*.64)
 for(let i=0;i<3;i++){p.rotate(Math.PI*2/3);p.fillStyle='#ffe5bc40';p.fillRect(-6,9,12,25)}
 p.restore()
 }
 p.fillStyle='#ffc96980';p.fillRect(476+Math.floor(t/130)%72,171,1,54)
 for(let i=0;i<7;i++){p.fillStyle=Math.floor(t/420+i*1.7)%3?'#ff686b':'#64efb4';p.fillRect(679,165+i*7,Math.floor(3+Math.sin(t/300+i)*2),1)}
 if(journey().hat)stamp(p,hats[journey().hat],106,251+Math.round(Math.sin(t/510)),2)
 if(jobScene&&$('job'))drawJob(t)
 if(!reduce.matches)requestAnimationFrame(animate)
}
reduce.addEventListener('change',()=>{if(!reduce.matches)requestAnimationFrame(animate)})
function drawJob(t){
 const p=$('job').getContext('2d'),j=jobScene.id
 const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(Math.floor(x),Math.floor(y),w,h)}
 const ink='#161933',base='#354060',sun='#ffde76',teal='#48c8d3',coral='#ec6663'
 box(0,0,216,84,'#83bfea');box(0,30,216,28,'#ffbd96');box(166,10,14,14,sun)
 for(let n=0;n<2;n++)for(let k=0;k<13;k++){
  const x=k*23-((j<2?t/(95-n*60):0)%276)-23,y=12+(k*13)%21+n*14
  box(x,y,21,48,n?'#545382':'#9889af')
  for(let u=0;u<4;u++)for(let v=0;v<5;v++)box(x+2+5*u,y+3+6*v,2,3,(v+k+u)%3?base:sun)
 }
 box(0,55,216,9,'#c8a59e');box(0,64,216,20,base)
 for(let k=0;k<8;k++)box(k*38-(t/14%38),74,20,2,'#ffe9ac')
 const sprite=(name,x,y,scale)=>sprites[name].trim().split('\n').forEach((row,i)=>[...row].forEach((q,k)=>{if(palette[q])box(x+k*scale,y+i*scale,scale,scale,palette[q])}))
 const bob=Math.floor(t/190)%2
 if(j===0){sprite('bike',81,33+bob,2);box(45,60,22,1,sun);box(62,65,13,1,sun)}
 if(j===1){
  box(64,48,86,17,ink);box(79,35,49,19,ink);box(82,37,43,13,'#8cdef7')
  box(100,37,3,14,ink);box(67,50,81,10,sun);box(140,52,9,4,'#fffbe4')
  box(92,30,15,5,sun)
  for(let x of [75,124]){box(x,59,13,12,ink);box(x+3,62,7,6,'#9fa8bb');box(x+5,63+bob*2,3,2,ink)}
 }
 if(j===2||j===4){
  box(0,0,216,84,base);box(4,4,208,60,j===2?'#ffc595':'#675587')
  for(let k=0;k<4;k++)for(let i=0;i<19;i++){box(8+i*11,12+13*k,8,10,[teal,base,sun,coral][(i+k)%4]);box(5,20+13*k,206,3,ink)}
  drawQiang(p,93,88,1.6,wearing(),t,0,false,age()>=42)
  box(0,61,216,23,ink);box(0,63,216,7,'#b57255')
  box(107,39,48,24,base);box(110,42,42,18,ink)
  for(let i=0;i<4;i++)box(113,45+i*4,Math.abs(Math.sin(i+t/600))*32+2,2,teal)
  if(j===2)sprite('cart',32,40,1.5)
 }else if(j===3){
  box(0,60,216,24,'#996955')
  for(let k=0;k<4;k++)for(let i=0;i<4;i++)box(5+15*k,41+i*9,14,8,coral)
  const x=66+Math.abs(120-t/19%240)
  drawQiang(p,x+10,65,.9,{...wearing(),cap:8},t,1,true,age()>=42);box(x,28+bob,20,5,sun);box(x+9,49+bob,16,8,coral)
 }
}
let period=-1
const colorUp='#ff626f',colorDown='#41dbab'
function barsFor(id,period){
 const {rows}=chartItem(id),q=quoteRows(rows,calendar[s.day])
 if(!period)return visibleSeries(rows,q,70)
 let last,items=[]
 for(const r of visibleSeries(rows,q,period===1?410:1580)){
  let key=period===1?Math.floor((Date.parse(dateStr(r[0]).replaceAll('.','-'))/86400000+3)/7):Math.floor(r[0]/100)
  if(key!==last){last=key;items.push(r.slice(0,6));continue}
  const x=items[items.length-1];x[0]=r[0];x[2]=r[2];x[3]=Math.max(r[3],x[3]);x[4]=Math.min(r[4],x[4]);x[5]+=r[5]
 }
 return items
}
function chart(id=s.stock,big=false){
 const root=$(big?'large':'graph')
 if(!root)return
 const c=root.querySelector('canvas'),tip=root.querySelector('.tooltip'),p=c.getContext('2d')
 const w=root.clientWidth,h=root.clientHeight,scale=window.devicePixelRatio||1
 if(!w||!h)return
 c.width=w*scale;c.height=h*scale;p.scale(scale,scale);tip.hidden=true
 c.onpointermove=c.onpointerdown=c.onpointerleave=c.onpointercancel=null
 const legend=$(big?'bigMa':'ma')
 legend.textContent=''
 if(period===-1)return drawTape(id,c,p,tip,legend,w,h)
 delete c.dataset.hover
 const all=barsFor(id,period),bars=all.slice(-Math.min(56,Math.floor((w-52)/5.8)))
 if(!bars.length)return
 const hi=Math.max(...bars.map(x=>x[3])),lo=Math.min(...bars.map(x=>Math.min(x[4],x[1],x[2]))),gap=hi-lo||1
 const right=w-(hi>99999?64:53),bottom=Math.round(h*.71),step=right/bars.length,maxV=Math.max(...bars.map(x=>x[5]))||1
 const y=n=>Math.round(11+(hi-n)/gap*(bottom-19)),x=i=>Math.floor((i+.5)*step)
 const line=(x1,y1,x2,y2,color)=>{p.beginPath();p.strokeStyle=color;p.moveTo(x1+.5,y1+.5);p.lineTo(x2+.5,y2+.5);p.stroke()}
 const label=(v,x,y,col='#99a9cd')=>{p.fillStyle=col;p.fillText(v,x,y)}
 const ma=(n,k)=>k<n?null:all.slice(k-n,k).reduce((a,b)=>a+b[2],0)/n
 const showMA=k=>{
  const el=$(big?'bigMa':'ma')
  if(el)el.innerHTML=[5,10].map(n=>'<span>MA'+n+' '+(k<n?'--':(ma(n,k)/100).toFixed(2))+'</span>').join('')
 }
 const draw=hover=>{
  p.clearRect(0,0,w,h);p.font='12px Menlo,Consolas,monospace';p.textAlign='left'
  const close=bars.at(-1)[2],cy=y(close)
  for(let i=0;i<5;i++){
   let value=hi-i/4*gap,py=y(value)
   line(0,py,right,py,'#354260')
   if(Math.abs(py-cy)>16)label((value/100).toFixed(2),right+7,py+4)
  }
  const ticks=Math.min(bars.length,right<340?3:5)
  for(let i=0;i<ticks;i++){
   const idx=Math.round((bars.length-1)*i/Math.max(1,ticks-1)),d=dateStr(bars[idx][0])
   p.textAlign=ticks===1?'center':i===0?'left':i===ticks-1?'right':'center'
   label(period===2?d.slice(2,7):d.slice(5),x(idx),h-2)
   line(x(idx),6,x(idx),h-20,'#303b58')
  }
  p.textAlign='left'
  const bw=Math.max(3,Math.floor(step*.67))
  bars.forEach((r,i)=>{
   const [,o,cl,high,low,v]=r,col=cl>=o?colorUp:colorDown,xx=x(i),left=xx-Math.floor(bw/2)
   p.fillStyle=col;p.fillRect(xx,y(high),1,Math.max(1,y(low)-y(high)))
   p.fillRect(left,Math.min(y(o),y(cl)),bw,Math.max(1,Math.abs(y(o)-y(cl))))
   p.fillStyle=col+'aa';const vol=Math.max(1,Math.round((h-bottom-26)*v/maxV));p.fillRect(left,h-20-vol,bw,vol)
  })
  p.save();p.beginPath();p.rect(0,0,right,bottom);p.clip()
  for(let n of [5,10]){
   p.beginPath();p.strokeStyle=n===5?'#ffd154':'#c59bff';p.lineWidth=1.5
   bars.forEach((r,i)=>{const v=ma(n,all.length-bars.length+i+1);if(v!==null)p.lineTo(x(i),y(v))})
   p.stroke()
  }
  p.restore()
  const col=quoteRows(chartItem(id).rows,calendar[s.day]).change>=0?colorUp:colorDown
  p.setLineDash([4,4]);line(0,cy,right,cy,col+'aa');p.setLineDash([])
  p.fillStyle=col;p.fillRect(right,cy-9,w-right,18);p.textAlign='center'
  label((close/100).toFixed(2),(right+w)/2,cy+4,'#14192d')
  if(id>0&&!period){
   p.font='bold 11px Menlo,monospace'
   const marked=new Set()
   for(const r of journey().records.slice().reverse()){
    if(r.id!==id||marked.has(r.date))continue
    const i=bars.findIndex(b=>b[0]===r.date)
    if(i<0)continue
    marked.add(r.date)
    const xx=Math.max(8,Math.min(right-7,x(i))),yy=Math.max(9,Math.min(bottom-5,y(bars[i][r.sell?3:4])+(r.sell?-12:12)))
    p.fillStyle=r.sell?colorDown:colorUp;p.fillRect(xx-7,yy-7,14,14);label(r.sell?'S':'B',xx,yy+4,'#10162e')
   }
  }
  if(hover!==null){
   const [dt,o,cl,hh,ll,v]=bars[hover]
   line(x(hover),0,x(hover),h-19,'#bbceeac0')
   tip.hidden=false;tip.style.left=x(hover)>right/2?'0':'auto';tip.style.right=x(hover)>right/2?'auto':'0'
   tip.innerHTML=dateStr(dt)+'<br>开 '+fmt(o/100)+'<br>高 '+fmt(hh/100)+'<br>低 '+(ll>Math.min(o,cl)?'缺失':fmt(ll/100))+'<br>收 '+fmt(cl/100)+'<br>量 '+fmt(v,0)+' 手'
  }else tip.hidden=true
  showMA(hover===null?all.length:all.length-bars.length+hover+1)
 }
 const stamp=[id,calendar[s.day],period].join('-')
 if(c.dataset.series!==stamp){delete c.dataset.bar;c.dataset.series=stamp}
 draw(c.dataset.bar==null?null:Math.min(+c.dataset.bar,bars.length-1))
 c.onpointermove=c.onpointerdown=e=>{
  c.dataset.bar=Math.max(0,Math.min(bars.length-1,Math.floor(e.offsetX/step)))
  draw(+c.dataset.bar)
 }
 c.onpointerleave=c.onpointercancel=()=>{delete c.dataset.bar;draw(null)}
}
// Draw the player's net worth only from sessions already played.
function netGraph(){
 const data=[s.fund,...(s.curve||[]).map(r=>r[1]),worth()]
 const low=Math.min(...data),high=Math.max(...data),span=high-low
 const y=v=>span?76-68*(v-low)/span:42
 const points=data.map((v,i)=>[(400*i/(data.length-1)).toFixed(1),y(v).toFixed(1)].join(',')).join(' ')
 const col=data.at(-1)>=s.fund?colorUp:colorDown
 return '<div class="net"><small>净资产走势 · '+dateStr(calendar[s.start])+' — '+dateStr(date())+'</small><svg viewBox="0 0 400 84" aria-label="净资产走势"><path d="M0 '+y(s.fund)+'h400" stroke="#77829c" stroke-dasharray="5 4"/><polygon fill="'+col+'24" points="0,84 '+points+' 400,84"/><polyline points="'+points+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linejoin="round"/></svg></div>'
}

function drawTape(id,c,p,tip,legend,w,h){
 const {rows}=chartItem(id),q=quoteRows(rows,calendar[s.day])
 const end=unfinished()?minuteIndex(minuteOfDay()):240
 const stamp=id+'-'+calendar[s.day]
 if(c.dataset.series!==stamp){delete c.dataset.hover;c.dataset.series=stamp}
 const gold='#ffd575',blue='#7de6ff',dim='#a6bfce'
 const label=(str,x,y,color=dim,align='center')=>{
  p.fillStyle=color;p.textAlign=align;p.fillText(str,x,y)
 }
 if(!q.open||end<0){
  p.font='16px sans-serif'
  label(!q.end?'暂无行情':!q.open?'今日停牌':'等待 09:30 开盘',w/2,h/2-6,gold)
  p.font='13px monospace'
  if(q.price)label((q.open?'盘前参考价 ':'最近收盘 ')+fmt(q.price),w/2,h/2+20)
  return
 }
 const t=minuteTape(rows,rows[q.end-1]),{prices,average,volumes}=t
 const base=q.end>1?Math.round(previousClose(q.r,rows[q.end-2])*100):prices[0]
 const radius=Math.ceil(Math.max(t.highs[end]-base,base-t.lows[end],base*.005,1)*1.08)
 const vol=i=>volumes[i]-(volumes[i-1]||0)
 let maxVol=1
 for(let i=0;i<=end;i++)maxVol=Math.max(maxVol,vol(i))
 const compact=w<390,font=compact?10:12
 const left=Math.ceil((String(base+radius).length+1)*font*.61)+6
 const right=w-(radius/base>=.1?7:6)*font*.61-5,top=10,bottom=Math.round(h*.70),floor=h-19
 const x=i=>left+i*(right-left)/240
 const y=n=>top+(base+radius-n)*(bottom-top)/(radius*2)
 const line=(a,b,u,v,col)=>{
  p.strokeStyle=col;p.beginPath();p.moveTo(a,b);p.lineTo(u,v);p.stroke()
 }
 const path=values=>{
  p.beginPath()
  for(let i=0;i<=end;i++)p.lineTo(x(i),y(values[i]))
 }
 const orders=id>0?journey().records.filter(o=>o.id===id&&o.date===q.r[0]&&o.minute!=null):[]
 function draw(hover){
  p.clearRect(0,0,w,h)
  p.font=font+'px Menlo,Consolas,monospace'
  p.lineWidth=1
  for(let i=0;i<=4;i++){
   const d=1-i/2,price=base+radius*d,yy=y(price)
   const col=d>0?colorUp:d<0?colorDown:dim
   if(!d)p.setLineDash([4,3])
   line(left,yy,right,yy,d?'#35495a':'#8ba1ad')
   p.setLineDash([])
   label((price/100).toFixed(2),left-5,yy+4,col,'right')
   label(signed(100*d*radius/base)+'%',right+4,yy+4,col,'left')
  }
  for(let i=0;i<=240;i+=60){
   line(x(i),top,x(i),floor,i===120?'#4e6170':'#324455')
   if(i%120===0||w>440)label(i===120?'11:30 / 13:00':tapeTime(i),x(i),h-4)
  }
  const bw=Math.max(1,(right-left)/240*.77)
  for(let i=0;i<=end;i++){
   const v=vol(i)
   if(!v)continue
   p.fillStyle=(prices[i]>=(prices[i-1]??base)?colorUp:colorDown)+'bc'
   p.fillRect(x(i)-bw/2,floor,bw,-Math.max(1,v/maxVol*(floor-bottom-7)))
  }
  const glow=p.createLinearGradient(0,top,0,bottom)
  glow.addColorStop(0,'#5edbfc55');glow.addColorStop(1,'#52cde504')
  path(prices);p.lineTo(x(end),bottom);p.lineTo(left,bottom);p.closePath();p.fillStyle=glow;p.fill()
  path(average);p.lineWidth=1.5;p.strokeStyle=gold;p.stroke()
  path(prices);p.lineWidth=1.8;p.strokeStyle=blue;p.stroke()
  const dot=(i,r,col)=>{
   p.fillStyle=col;p.beginPath();p.arc(x(i),y(prices[i]),r,0,Math.PI*2);p.fill()
  }
  dot(end,7,'#78eaff4d');dot(end,3,blue)
  p.lineWidth=1
  p.font='bold 11px Menlo,monospace'
  for(const order of orders){
   const i=minuteIndex(order.minute)
   if(i<0||i>end)continue
   const yy=y(prices[i]),xx=x(i),mark=yy+(yy>bottom-23||order.sell&&yy>top+22?-16:16)
   const col=order.sell?colorDown:colorUp
   line(xx,yy,xx,mark,col)
   p.fillStyle=col;p.fillRect(xx-7,mark-7,14,14)
   label(order.sell?'S':'B',xx,mark+4,'#101b27')
  }
  const k=hover??end
  legend.innerHTML='<span>均价 '+(average[k]/100).toFixed(2)+'</span>'
  tip.hidden=hover===null
  if(hover===null)return
  const px=x(k),py=y(prices[k])
  p.setLineDash([3,3]);line(px,top,px,floor,dim);line(left,py,right,py,dim);p.setLineDash([])
  dot(k,3,'white')
  tip.style.left=px>w/2?'0':'auto';tip.style.right=px>w/2?'auto':'0'
  tip.innerHTML=(k===120?'11:30 / 13:00':tapeTime(k))+'<br>现价 '+fmt(prices[k]/100)+'<br>涨跌 '+signed((prices[k]/base-1)*100)+'%<br>均价 '+fmt(average[k]/100)+'<br>分钟量 '+fmt(vol(k),0)+' 手'+
   orders.filter(o=>minuteIndex(o.minute)===k).map(o=>'<br>'+minuteText(o.minute)+(o.sell?' 卖出 ':' 买入 ')+o.qty+' 股').join('')
 }
 const inspect=e=>{
  const i=Math.round((e.offsetX-left)*240/(right-left))
  if(i>end+2||i< -2)return clear()
  c.dataset.hover=Math.min(end,Math.max(0,i))
  draw(+c.dataset.hover)
 }
 const clear=()=>{delete c.dataset.hover;draw(null)}
 c.onpointermove=c.onpointerdown=inspect
 c.onpointerleave=c.onpointercancel=clear
 draw(c.dataset.hover==null?null:Math.min(end,+c.dataset.hover))
}

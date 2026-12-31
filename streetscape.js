'use strict'
function paintDistrict(canvas,zone){
 canvas.width=1536;canvas.height=1024
 const p=canvas.getContext('2d'),d=districts[zone],dark=zone>=2
 p.scale(canvas.width/worldWidth,canvas.height/worldHeight)
 p.lineCap='square';p.lineJoin='miter';p.imageSmoothingEnabled=false
 const [grass,shade,walk,curb,road,edge,leaf,mid,tip]=[
  ['#c2cc59','#a4b54b','#f6d895','#c5a452','#e8af69','#bb7e45','#476e38','#789437','#d8bf40'],
  ['#b4d6e6','#afc5dd','#f9e2e3','#d6afc4','#99a3bd','#677393','#56889c','#80bbb6','#b9e1cb'],
  ['#436579','#39586d','#8294a7','#586881','#344359','#1c2c47','#183853','#255877','#49908d'],
  ['#443e65','#3d375b','#807298','#5f557e','#363553','#231d40','#242348','#493c76','#9460a0']
 ][zone]
 let seed=331+zone
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function box(x,y,w,h,c){p.fillStyle=c;p.fillRect(Math.round(x),Math.round(y),w,h)}
 function oval(x,y,w,h,c){
  p.fillStyle=c;p.beginPath();p.ellipse(x,y,w,h,0,0,Math.PI*2);p.fill()
 }
 function line(path,width,color){
  p.beginPath()
  for(const [x,y] of path)p.lineTo(x,y)
  p.lineWidth=width;p.strokeStyle=color;p.stroke()
 }
 box(0,0,worldWidth,worldHeight,grass)
 for(let i=0;i<64;i++)oval(rnd()*2700,rnd()*1800,70+rnd()*170,40+rnd()*100,shade+'91')
 for(let i=0;i<2200;i++){
  const x=rnd()*2700,y=rnd()*1800
  box(x,y,5+rnd()*8,4,i%3?shade:'#fffab428')
  if(i%4===0)box(x+9,y-5,4,5,shade)
 }
 const horizon=[260,310,895,120][zone]
 // Sunlit garden district. Keep the foliage behind the walkable paving.
 function shape(points,color){
  p.beginPath()
  for(const [u,v] of points)p.lineTo(u,v)
  p.closePath();p.fillStyle=color;p.fill()
 }
 function grove(x,y,r){
  const colors=['#566633','#829238','#afac3a','#d4be3e','#efce52']
  for(let j=0;j<4;j++){
   const u=x+r*[-.56,.54,.04,-.13][j],v=y-r*[.64,.8,1.1,1.45][j],size=r*(j===3?.52:.7)
   oval(u,v,size,size,colors[j])
   for(let i=0;i<23;i++){
    const a=i*.274
    oval(u+size*.86*Math.cos(a),v+size*.84*Math.sin(a),size*(.13+rnd()*.2),size*.26,colors[j+(i>11?1:0)])
   }
  }
  for(const sign of [-1,1]){
   line([[x,y],[x+sign*4,y-r*.51],[x+sign*r*.62,y-r*1.13]],4,'#695132')
   line([[x,y-r*.45],[x-sign*r*.14,y-r*1.45]],3,'#766037')
  }
  for(let i=0;i<56;i++){
   const a=rnd()*6.28,s=r*(.5+rnd()*.56)
   oval(x+Math.cos(a)*s,y-r+Math.sin(a)*s,2+rnd()*4,3+rnd()*6,colors[1+i%4])
  }
 }
 function flowers(x,y,width,h){
  const blooms=['#fffce6','#f96a82','#fffdf2','#fd972c','#d73569','#ffbd32']
  for(let j=0;j<width/12;j++){
   const u=x+12*j,v=y-h*(.24+rnd()*.4)
   oval(u,(v+y)/2,15,(y-v)/2+2,j%2?'#4b672f':'#6f822b')
  }
  for(let j=0;j<width/3;j++){
   const u=x+rnd()*width,v=y-h*(.15+.61*rnd())
   shape([[u-4,y],[u+(rnd()-.5)*34,v],[u+4,y]],['#344f30','#698534','#98a737','#476e38'][j%4])
  }
  for(let j=0;j<width/10;j++){
   const u=x+rnd()*width,v=y-h*(.17+.75*rnd()),r=(2.4+rnd()*2.5)*Math.min(1.4,h/46)
   if(v<y-h*.56)line([[u,v],[u+4,y-5]],2,'#557329')
   const c=blooms[Math.floor(rnd()*blooms.length)]
   for(let a=0;a<6;a+=1.2566)oval(u+Math.cos(a)*r,v+Math.sin(a)*r,r*.87,r,c)
   oval(u,v,r*.65,r*.65,j%2?'#ffbd32':'#b85b26')
  }
 }
 function meadow(){
  const sky=p.createLinearGradient(0,0,0,285)
  sky.addColorStop(0,'#74d9d9');sky.addColorStop(1,'#e1fbeb')
  box(0,0,worldWidth,285,sky)
  for(const [x,y,r] of [[14,237,180],[519,176,74],[855,207,182],[1325,99,42],[1655,214,161],[2190,246,118],[2590,212,185]]){
   for(const [a,b,k] of [[-1,0,.54],[-.32,-.3,.82],[.44,-.08,.65],[1.05,.05,.38]]){
    oval(x+a*r,y+b*r,k*r,k*r,'#fffef4')
    oval(x+a*r+9,y+b*r+22,k*r*.89,k*r*.86,'#fff5d8')
   }
   oval(x,y+.18*r,r*1.6,r*.22,'#fffdf0')
  }
  for(let u=0;u<2800;u+=55)oval(u,262,90,42+rnd()*69,'#d0ce60')
  for(let u=-20;u<2800;u+=102)grove(u,284,42+rnd()*38+16*Math.sin(u/169))
  for(let u=0;u<2700;u+=180)flowers(u,291,180,40)
  for(let i=0;i<980;i++){
   const x=rnd()*2700,y=295+rnd()*1505
   box(x,y,6+rnd()*30,3,i%2?'#f9ed8766':'#84973866')
   if(i%3===0)shape([[x,y],[x-5,y-11],[x+4,y-4],[x+7,y-13],[x+6,y]],'#889f42')
  }
  // Frame the edges and the two open lawns without covering any path.
  for(const [x,y,r] of [[47,470,108],[648,390,73],[866,495,105],[1630,397,87],[2530,449,115],[2685,543,124],[18,871,91],[1960,818,94],[2620,863,108],[148,1430,128],[28,1510,115],[515,1280,72],[224,1730,123],[410,1650,74],[2540,1410,89],[2670,1500,118],[2590,1745,82]]){
   oval(x+17,y,r*1.3,r*.22,'#67762f55')
   grove(x,y,r);flowers(x-r,y+7,r*2,54)
  }
  for(const [x,y,w,h] of [[0,555,185,64],[839,684,178,48],[1540,652,167,43],[2008,926,226,64],[0,1590,146,78],[2460,1555,260,66],[867,899,275,47],[1430,902,200,43],[604,1765,210,48],[2000,1770,210,39]]){
   flowers(x,y,w,h)
  }
  for(let x=0;x<2700;x+=170)flowers(x,1807,170,45+35*Math.cos(x/400))
 }
 if(!zone)meadow()
 if(zone===1){
  p.save();p.scale(1,.52)
  const sky=p.createLinearGradient(0,0,0,horizon)
  sky.addColorStop(0,'#a5dafa');sky.addColorStop(.58,'#f4deef');sky.addColorStop(1,'#ffcdc9')
  box(0,0,worldWidth,horizon,sky)
  for(const [x,y,r] of [[100,138,68],[675,81,58],[1290,116,88],[2010,80,66],[2620,147,90]]){
   for(const [a,b,k] of [[-1.1,0,.55],[-.28,-.22,.85],[.6,-.12,.64],[1.27,0,.41]])
    oval(x+a*r,y+b*r,k*r,k*r*.7,'#fff6f5')
   oval(x,y+.15*r,2.1*r,.19*r,'#fff6f5')
   oval(x+.17*r,y+.27*r,1.74*r,.1*r,'#fddce2')
  }
  // A hazy skyline recedes behind the flowering riverfront.
  for(const near of [false,true]){
   for(let x=-40;x<worldWidth;){
    const w=56+Math.floor(rnd()*70),h=near?45+rnd()*83:84+rnd()*112
    const y=horizon-h,c=near?'#a2bada':'#cccbe2'
    box(x,y,w,h,c);box(x+w*.74,y,w*.26,h,near?'#94accd':'#bbbbd7')
    box(x+9,y-8,w*.64,9,c)
    if(h>154)box(x+w*.27,y-23,w*.32,17,c)
    for(let v=y+12;v<horizon-14;v+=23)box(x+8,v,w*.55,6,near?'#c5d9ec':'#ece2ed')
    x+=w+5
   }
  }
  for(let x=0;x<2750;x+=26){
   const r=20+rnd()*23
   oval(x,294,r*1.5,r*.84,'#ce97ad')
   oval(x,285,r*1.3,r*.8,'#ffbfd1')
   oval(x-4,280,r,r*.7,'#ffe0e7')
  }
  p.restore()
  const channel=p.createLinearGradient(0,155,0,360)
  channel.addColorStop(0,'#86b7d6');channel.addColorStop(.5,'#a6d9f1');channel.addColorStop(1,'#7fb8dd')
  box(0,160,worldWidth,212,channel)
  for(let j=0;j<310;j++){
   const x=rnd()*2700,y=162+rnd()*198
   box(x,y,10+rnd()*78,2+rnd()*3,j%3?'#e0f7ffab':'#ffe1eeaa')
  }
  const lawn=p.createLinearGradient(0,372,0,1650)
  lawn.addColorStop(0,'#c0dae3');lawn.addColorStop(.5,'#add5dc');lawn.addColorStop(1,'#bad4e6')
  box(0,372,worldWidth,1340,lawn)
  for(let i=0;i<95;i++)oval(rnd()*2700,409+rnd()*1200,40+rnd()*145,7+rnd()*28,i%3?'#dcecf244':'#8cbccc40')
  for(let i=0;i<1650;i++){
   const x=rnd()*2700,y=400+rnd()*1200
   oval(x,y,3+rnd()*4,2.5,i%4?'#e9f2fc99':'#ffc7d5')
  }
  box(0,356,worldWidth,18,'#62769b');box(0,370,worldWidth,6,'#ffeddb')
  for(let x=0;x<2700;x+=84){
   if(x>=252&&x<504||x>=924&&x<1176)continue
   box(x,329,85,5,'#576486');box(x,344,85,4,'#576486')
   box(x,321,8,39,'#444e70');box(x-2,318,12,6,'#ffeac9')
  }
 }
 if(zone===3){
  const sky=p.createLinearGradient(0,0,0,horizon)
  sky.addColorStop(0,'#211844');sky.addColorStop(1,'#bd5489')
  box(0,0,worldWidth,horizon,sky)
  for(let i=0,x=-30;x<worldWidth;i++){
   const width=48+(i*21)%59,height=29+i*41%74,y=horizon-height
   box(x,y,width,height,'#352650')
   box(x+width*.74,y,width*.26,height,'#231f43')
   box(x+width*.2,y-9,width*.6,10,'#342448')
   for(let j=y+6;j<horizon-8;j+=13)box(x+9,j,width*.48,3,j%3?'#c971aa':'#7cbdd4')
   x+=width+4
  }
  box(0,horizon-19,worldWidth,21,'#5f3a79')
 }
 if(zone===2){
  const sky=p.createLinearGradient(0,0,0,900)
  sky.addColorStop(0,'#439de4');sky.addColorStop(.65,'#8bd3f7');sky.addColorStop(1,'#def6ff')
  box(0,0,2700,918,sky)
  for(const [x,y,k] of [[170,229,1],[523,345,.52],[880,144,.68],[2070,165,.67],[2440,405,1.05],[2600,114,.52]]){
   p.save();p.translate(x,y);p.scale(k,k)
   for(const [dx,dy,w] of [[-227,0,435],[-175,-24,326],[-116,-50,217],[-82,-76,124],[-38,-99,71],[86,-51,65]])box(dx,dy,w,32,'#fffef3')
   box(-188,24,375,13,'#d7f0ff');box(-125,37,224,9,'#d7f0ff')
   p.restore()
  }
  // Recede toward the horizon in two layers, leaving sky above the central spire.
  function skylineBlock(x,w,h,near){
   const y=872-h,side=Math.round(w*.31)
   box(x,y,w,h,near?'#789fbb':'#abcfe1')
   box(x+w-side,y,side,h,near?'#537a9c':'#8ab6ce')
   box(x,y,6,h,near?'#ffda9f':'#d4ebee')
   box(x+9,y-11,w*.6,11,near?'#6487a2':'#9cc3d8')
   for(let j=y+14;j<854;j+=18){
    box(x+10,j,w-side-16,5,near?'#90b1c8':'#b9d6e4')
    if(near&&j%4===0)box(x+w-side+6,j,12,5,'#ffd38a')
   }
  }
  for(const [x,w,h] of [[0,180,156],[163,118,247],[316,84,345],[455,132,235],[895,129,320],[1464,95,341],[2020,125,252],[2210,123,330],[2334,90,177],[2510,116,275],[2628,84,124]])skylineBlock(x,w,h,false)
  for(const [x,w,h] of [[70,142,95],[247,162,168],[433,94,292],[548,111,177],[937,117,327],[1057,139,245],[1480,126,327],[1593,109,366],[2020,119,208],[2134,90,291],[2228,164,169],[2440,99,231],[2540,178,94]])skylineBlock(x,w,h,true)
  box(0,859,2700,50,'#587e93')
  box(0,895,2700,105,'#b5c9cf')
  box(0,895,2700,9,'#e4f1ed')
  box(0,990,2700,660,'#74929b')
  box(0,1650,2700,150,'#397fa6')
  for(let i=0;i<155;i++)box(rnd()*2700,1660+rnd()*135,13+rnd()*69,5,'#83cede')
 }
 if(zone===1||zone===2){
  // The two landing stages face one another on the same map longitude.
  const north=zone===1,cx=d.places.find(o=>o.id===(north?'ferry':'pier')).x
  const start=north?226:1610
  for(let i=0;i<12;i++)box(cx-96,start+i*14,192,12,i%2?'#ba8358':'#d29a6d')
  for(const side of [-1,1]){
   const u=cx+side*89
   box(u-4,start,8,164,'#7e5142')
   for(let i=0;i<3;i++){
    const top=start+i*72-14
    box(u-9,top,18,31,'#543e44');box(u-9,top,18,7,'#ffdfaa')
   }
  }
  if(north){
   box(cx-103,340,206,29,'#263e63')
   for(let j=0;j<10;j++)box(cx-100+j*20,343,20,20,j%2?'#fffaec':'#509cc2')
   // A moored passenger ferry, with a wheelhouse and two decks.
   p.save();p.translate(cx+208,300)
   oval(0,4,106,10,'#44769c77')
   box(-77,-47,142,35,'#fffeec');box(-52,-71,84,25,'#fff5e4')
   box(-60,-77,99,7,'#31476b');box(-16,-102,4,26,'#31476b')
   box(-12,-100,24,12,'#da6256')
   for(let j=0;j<4;j++)box(-44+18*j,-65,14,13,'#3e6082')
   for(let j=0;j<8;j++)box(-70+17*j,-40,12,13,'#335773')
   shape([[-92,-23],[105,-23],[75,2],[-72,2]],'#244268')
   box(-87,-23,186,6,'#f87054');box(-74,-6,149,5,'#fff6de')
   p.restore()
  }
 }
 const paved=[...d.roads,...d.foot]
 for(const o of d.doors){
  if(o.px)paved.push([[o.px-145,o.py],[o.px+145,o.py]])
 }
 // Paint complete layers so that junctions have no seams.
 for(const [extra,color] of [[14,curb],[6,dark?'#a5acbc':'#fff0ca'],[0,walk]]){
  paved.forEach((l,i)=>line(l,extra+(i===0?228:i<d.roads.length?158:110),color))
  for(const o of [...d.doors,...d.houses]){
   const w=Math.max(208,o.w/2+8)
   p.beginPath();p.roundRect(o.x-w-extra/2,o.y-92-extra/2,2*w+extra,178+extra,24)
   p.fillStyle=color;p.fill()
  }
 }
 // Broken stone paving, with the same low contrast on the footpaths and shop forecourts.
 for(let y=8;y<worldHeight;y+=20)for(let x=(y%40<20?0:21);x<worldWidth;x+=42){
  if(!pass(x,y,zone)||!pass(x+40,y,zone)||!pass(x,y+17,zone)||!pass(x+40,y+17,zone))continue
  box(x,y,39,17,(x+y)%3?'#fff8de21':'#2518360b')
 }
 for(const [extra,color] of [[10,edge],[0,road]]){
  d.roads.forEach((l,i)=>line(l,(i?88:146)+extra,color))
 }
 if(zone){
  p.setLineDash([48,46]);line(d.roads[0],5,'#fff2b0cf');p.setLineDash([])
 }else{
  for(let i=0;i<1900;i++){
   const x=rnd()*2700,y=rnd()*1800
   if(pass(x,y,zone,true))box(x,y,6+rnd()*12,4,'#98644140')
  }
 }
 if(zone){
  for(const x of [[0],[440,1570,2360],[550,1370,2210],[410,1090,2310]][zone]){
   p.save();p.translate(x,d.avenue)
   for(let i=-56;i<=56;i+=22)box(-34,i,68,13,'#ffffebaf')
   p.restore()
  }
 }
 if(d.ramp){
  p.lineCap='butt'
  for(const [w,c] of [[186,'#20223670'],[169,'#52516b'],[151,'#ffdb98'],[137,'#43465e']])line(d.ramp,w,c)
  const [[x,start],[,end]]=d.ramp
  for(let y=Math.min(start,end)+70;y<Math.max(start,end);y+=140){
   for(const sign of [-1,1]){
    box(x+sign*78-6,y-12,12,25,'#282639')
    box(x+sign*78-5,y-13,10,11,'#ffcf73')
   }
  }
  p.setLineDash([36,30]);line(d.ramp,5,'#fff0cb');p.setLineDash([])
  p.lineCap='square'
 }
 if(zone===1){
  const water=p.createLinearGradient(0,1640,0,1800)
  water.addColorStop(0,'#fbd3df');water.addColorStop(.38,'#a8d5ed');water.addColorStop(1,'#77b5d6')
  box(0,1640,2700,160,water)
  box(0,1640,2700,24,'#61759b');box(0,1640,2700,8,'#fff0ed')
  for(let i=0;i<240;i++)box(rnd()*2700,1664+rnd()*136,15+rnd()*62,4,i%3?'#e4f8ff99':'#ffe2f0bb')
  for(let x=0;x<2700;x+=90){
   box(x,1602,92,6,'#354754');box(x,1620,92,3,'#405466')
   box(x,1594,10,46,'#394259');box(x-2,1590,14,8,'#f1ddac')
  }
 }
 function floweringTree(x,y,r){
  const blue=rnd()<.34
  const colors=blue?['#56889c','#74b3b9','#97d5cc','#c4ece1']:['#ae6c92','#dd88ab','#ffb3cc','#ffe0e8']
  oval(x+9,y,r*1.06,r*.27,'#536a9944')
  for(let i=0;i<14;i++)oval(x+(rnd()-.5)*r*2.45,y+(rnd()-.5)*r*.6,4,2.5,colors[3])
  line([[x,y-5],[x-3,y-r*.6],[x+7,y-r*1.4]],13,'#684a5e')
  line([[x-3,y-6],[x-6,y-r*.6]],4,'#bf8888')
  for(let s of [-1,1])line([[x,y-r*.42],[x+s*r*.42,y-r*.8],[x+s*r*.76,y-r*1.3]],6,'#684a5e')
  for(const [a,b,k] of [[-.65,1.14,.54],[.57,1.23,.62],[.04,1.14,.6],[-.35,1.54,.62],[.26,1.76,.59],[-.08,1.97,.42]]){
   const u=x+(a+rnd()*.24-.12)*r,v=y-(b+rnd()*.37-.19)*r,size=r*k
   oval(u,v,size,size*.83,colors[0])
   for(let j=0;j<16;j++){
    const t=j*.393
    oval(u+Math.cos(t)*size*.81,v+Math.sin(t)*size*.65,size*(.23+rnd()*.21),size*.33,colors[j<8?1:2])
   }
   oval(u-3,v-size*.16,size*.86,size*.74,colors[2])
   for(let i=0;i<16;i++){
    const angle=rnd()*6.28
    oval(u+Math.cos(angle)*size,v+Math.sin(angle)*size*.81,3+rnd()*4,3+rnd()*3,colors[1+i%3])
   }
   for(let i=0;i<12;i++)oval(u+size*(rnd()-.63)*1.45,v-size*(.29+rnd()*.52),size*.18,size*.14,colors[3])
  }
 }
 function tree(x,y,r){
  if(zone===1)return floweringTree(x,y,r)
  oval(x+9,y,r*.88,r*.31,'#18233740')
  box(x-10,y-r,22,r,'#443345');box(x-5,y-r,9,r-3,'#916047')
  function tuft(cx,cy,s,c){
   for(let i=-s;i<s;i+=7){
    const w=Math.floor(Math.sqrt(s*s-i*i)/5)*5
    box(cx-w,cy+i,2*w,8,c)
   }
  }
  for(const [dx,dy,k] of [[-.39,-1,.57],[.36,-1.13,.62],[0,-1.62,.69],[-.02,-.94,.48]]){
   const u=x+dx*r,v=y+dy*r
   tuft(u,v,r*k,leaf);tuft(u-4,v-7,r*k*.86,mid);tuft(u-10,v-r*.27,r*k*.5,tip)
   for(let i=0;i<7;i++)box(u+r*(rnd()-.6)*.7,v-r*rnd()*.38,8,6,tip)
  }
 }
 const trees=[]
 for(let i=0;zone&&i<500;i++){
  const x=Math.round(rnd()*2700),y=Math.round(rnd()*1800),r=42+Math.floor(rnd()*38)
  if(y<horizon+22||zone===1&&y-2.5*r<370||zone===2&&y>1600||zone===1&&y>1610)continue
  if([...d.doors,...d.houses].some(o=>x>o.x1-55&&x<o.x2+55&&y>o.y1&&y<o.y+170))continue
  if(trees.some(([u,v])=>Math.hypot(x-u,y-v)<(dark?240:140)))continue
  if([0,-r,-2*r].some(dy=>[0,-r,r].some(dx=>pass(x+dx,y+dy,zone)||pass(x+dx,y+dy,zone,true))))continue
  trees.push([x,y,r])
 }
 trees.sort((a,b)=>a[1]-b[1]).forEach(a=>tree(...a))
 if(!zone){
  for(const [h,r,c] of [[0,92,'#7c715e'],[-9,90,'#f9e5bc'],[-12,76,'#5aa7ae'],[-50,47,'#807a75'],[-57,45,'#f8e7c6'],[-61,36,'#79cdd5']]){
   if(h===-50)box(1168,1207,24,49,'#ded2af')
   oval(1180,1260+h,r,r*.42,c)
  }
 }
 // Build upward from the entrance, with the sun on the west face.
 function glassTower({id,x,y,w,h}){
  const [ink,shade,base,lit,edge]={
   karaoke:['#241538','#5c226a','#972982','#ff55ad','#ffe6f5'],
   spa:['#121f42','#144463','#127c8b','#47ebd7','#e0ffef'],
   lounge:['#1d1644','#382474','#6a38b8','#b983ff','#fff1f9'],
   net:['#111946','#242d72','#345ba8','#50bfff','#e6fcff'],
   chess:['#321a29','#643039','#aa4a30','#ffb541','#fff6b0'],
   grill:['#2b152b','#672032','#c63335','#ff7442','#ffe499'],
   boutique:['#2d1541','#712955','#a94780','#ff98cf','#fff0db'],
   suite:['#321f37','#753539','#bb6936','#ffb846','#fff1ba'],
   salon:['#291336','#561b5e','#913779','#ef63d5','#ffe4ea'],
   mall:['#102e3a','#0e4b53','#19736c','#64baa2','#ccf3bc'],
   conference:['#372438','#753d34','#b36537','#fdb85d','#fff0aa'],
   hotel:['#111e3d','#163863','#2a6294','#61adcf','#bdeaff']
  }[id]
  p.save();p.translate(x,y-24)
  function mast(cx,top,length){
   box(cx-2,-top,5,length,ink);box(cx-2,-top,2,length,edge)
   box(cx-5,-top+length*.55,11,length*.45,shade)
   box(cx-4,-top+length*.55,4,length*.45,lit)
   box(cx-3,-top,6,5,'#ff9462')
  }
  function block(cx,width,top,bottom,cols,step=19,slope=0){
   const l=cx-width/2,r=l+width,corner=l+Math.round(width*.66)
   const front=corner-l,height=top-bottom
   p.save()
   p.beginPath();p.moveTo(l,-bottom);p.lineTo(l,-top+slope)
   p.lineTo(corner,-top);p.lineTo(r,-top+slope*.35);p.lineTo(r,-bottom);p.closePath()
   p.clip()
   const g=p.createLinearGradient(l,0,corner,0)
   g.addColorStop(0,edge);g.addColorStop(.08,lit);g.addColorStop(.47,base)
   g.addColorStop(.89,shade);g.addColorStop(1,base)
   box(l,-top,width,height,g);box(corner,-top,r-corner,height,ink)
   const pane=front/cols
   for(let c=0;c<cols+Math.round(cols/2);c++){
    const u=l+c*pane,west=c<cols
    box(u,-top,3,height,west?lit:base)
    box(u+3,-top,2,height,west?shade:ink)
    for(let j=0;j<height-8;j+=step){
     const v=-bottom-j-step
     const lamp=((c+11)*31+j*13+top+cx)%43
     box(u+5,v,pane-6,step-5,lamp<5?'#ffdb90':west?c%3===1?shade:ink+'a1':shade)
     box(u+5,v,pane-6,3,lamp<5?'#fff2c8':west?lit+'ba':base)
    }
   }
   const light=p.createLinearGradient(0,-top,0,-bottom)
   light.addColorStop(0,lit+'56');light.addColorStop(.52,base+'09');light.addColorStop(1,ink+'99')
   box(l,-top,width,height,light)
   box(l,-top,5,height,edge);box(corner-4,-top,4,height,lit);box(r-4,-top,4,height,ink)
   p.restore()
   line([[l,-top+slope],[corner,-top]],4,edge)
   line([[corner,-top],[r,-top+slope*.35]],4,base)
  }
  if(zone===3){
   const band=(u,v,width)=>{
    box(u,v-4,width,12,ink);box(u,v,width,6,lit);box(u,v,width,2,edge)
   }
   if(id==='karaoke'){
    mast(0,h,77)
    block(0,108,h-58,120,4,22)
    block(0,204,h-127,126,7,22)
    for(const sign of [-1,1]){
     block(sign*118,80,h-216,116,3,25)
     for(const k of [72,97,145])box(sign*k,-h+(k>100?222:135),4,h-(k>100?358:270),lit)
    }
    band(-100,-h+128,200)
    oval(0,-h+178,43,43,shade);oval(0,-h+178,40,40,lit);oval(0,-h+178,35,35,ink)
    box(-9,-h+155,18,28,lit);box(-17,-h+168,4,21,edge)
    box(13,-h+168,4,21,edge);box(-17,-h+186,34,4,edge)
    box(-2,-h+189,4,12,edge);box(-11,-h+199,22,4,edge)
   }else if(id==='spa'){
    for(let j=0;j<4;j++){
     const span=142+j*54,top=h-32-j*82
     block(0,span,top,126,5+j*2,21)
     band(-span/2,-top,span)
    }
    for(let k=0;k<3;k++)line([[-30+k*30,-h+25],[-37+k*30,-h+14],[-30+k*30,-h+3]],6,edge)
   }else if(id==='lounge'){
    mast(58,h,102)
    block(0,202,h-76,116,7,24,96)
    block(-112,113,h-248,121,4,25,44)
    block(115,86,h-323,117,3,22)
    line([[-99,-h+172],[32,-h+76],[99,-h+109]],6,edge)
    for(let j=0;j<6;j++)band(67,-h+159+19*j,38)
   }else if(id==='suite'){
    for(const sign of [-1,1])block(sign*116,96,h-82,112,4,21)
    block(0,192,h-32,122,8,19)
    for(const k of [-86,-59,59,86])box(k,-h+31,6,h-158,lit)
    for(let k=0;k<5;k++)oval(k*24-48,-h+12,6,6,edge)
   }else if(id==='boutique'){
    block(0,300,h-39,117,9,40,33)
    block(46,168,h-16,138,4,54)
    for(let j=0;j<3;j++)band(-154,-h+84+j*59,304)
   }else if(id==='salon'||id==='chess'){
    const tiers=id==='salon'?3:1
    for(let j=0;j<tiers;j++){
     const top=h-20-j*66,r=w/2-10-(tiers-1-j)*35
     block(0,2*r-42,top-32,124,8,20)
     for(let k=0;k<6;k++)box(-r+60-k*12,-top+k*7,2*(r-60+k*12),9,k%2?base:shade)
     band(-r,-top+40,r*2)
     for(const sign of [-1,1])line([[sign*(r-25),-top+41],[sign*r,-top+28]],5,lit)
    }
   }else{
    block(0,w-42,h-56,125,10,24)
    band(-w/2,-h+60,w)
    if(id==='net'){
     box(-59,-h,118,77,ink);box(-54,-h+5,108,66,lit);box(-48,-h+11,96,54,shade)
     line([[-26,-h+31],[-41,-h+40],[-26,-h+49]],5,edge)
     line([[26,-h+31],[41,-h+40],[26,-h+49]],5,edge)
     line([[6,-h+21],[-6,-h+57]],5,lit)
    }else for(let k=-2;k<=2;k++){
     box(k*68-2,-h+4,4,50,ink);oval(k*68,-h+35,17,24,'#e43c2d');oval(k*68-4,-h+35,9,19,'#ffab42')
    }
   }
  }else if(id==='conference'){
   // Taper the crown in short steps above a continuous, ribbed shaft.
   mast(0,h,130)
   for(const [width,drop] of [[34,115],[55,142],[82,172],[114,206],[150,246],[196,301]]){
    block(0,width,h-drop,126,Math.max(2,Math.round(width/22)),18)
   }
   block(-18,94,h-235,121,4,18)
   for(const u of [-93,-64,-40,27,64,89]){
    const top=u===-64||u===-40||u===27?h-246:h-308
    box(u,-top,7,top-125,base);box(u,-top,3,top-125,edge)
   }
   block(-123,91,370,118,4)
   block(123,89,311,118,4)
  }else if(id==='mall'){
   // Tall narrow fin with a lower, offset office wing.
   mast(-23,h,108)
   block(-68,156,h-86,118,6,18,54)
   box(-28,-h+84,9,h-210,shade);box(-28,-h+84,3,h-210,edge)
   block(79,142,h-191,117,6,20,12)
   block(-153,98,247,119,4)
  }else{
   for(const u of [-32,0,32])mast(u,h-(u?33:0),130)
   block(0,100,h-109,122,4,21,19)
   block(0,171,h-220,123,7,21)
   block(0,222,h-362,120,9,21)
   for(const level of [h-225,h-367,238]){
    const width=level>h-362?176:229
    box(-width/2,-level,width,10,ink);box(-width/2,-level,width*.65,3,lit)
   }
   block(-130,111,273,118,4,20)
   block(145,89,212,118,4,20)
  }
  if(zone===3){
   // Pool of light cast by the canopy on the pavement.
   p.save();p.translate(0,34);p.scale(1,.27)
   const glow=p.createRadialGradient(0,0,6,0,0,w*.73)
   glow.addColorStop(0,lit+'bb');glow.addColorStop(.5,lit+'50');glow.addColorStop(1,lit+'00')
   p.globalCompositeOperation='screen';box(-w,-w,w*2,w*2,glow)
   p.restore()
   for(const k of [-1,1]){
    box(k*(w/2-18)-3,-131,6,119,lit)
    for(let j=0;j<4;j++)box(k*111-30,31+j*11,54-j*7,4,lit+'84')
   }
  }
  if(id==='mall'){
   // Recessed glass arcade under the two towers.
   const brass='#bc8450',champagne='#ffe2a1'
   box(-213,-145,426,145,ink)
   box(-211,-142,422,6,champagne)
   box(-211,-136,422,6,brass)
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const u=side*(93+i*31)
     box(u-13,-125,26,112,shade)
     box(u-13,-125,26,22,lit)
     box(u-13,-99,26,14,base)
     box(u-13,-78,26,59,'#855543')
     box(u-13,-78,26,42,'#e6a765')
     box(u-13,-78,26,8,champagne)
     box(u-13,-63,6,40,'#fff7cc66')
     box(u-10,-35,20,12,'#ba7843')
     box(u-10,-36,20,4,champagne)
    }
    for(const a of [72,204]){
     const u=side*a
     box(u-8,-131,16,128,brass);box(u-7,-131,7,124,champagne)
     box(u-10,-15,20,14,shade)
    }
   }
   box(-61,-88,122,86,brass)
   for(let j=-2;j<2;j++){
    box(j*29+2,-80,25,76,j===-1||j===0?shade:base)
    box(j*29+2,-79,25,17,lit)
    box(j*29+3,-57,5,49,'#7bc4ae')
   }
   for(const u of [-8,4])box(u,-49,4,22,champagne)
   for(let j=0;j<4;j++)box(-84-5*j,-105+j*5,168+10*j,5,j%2?base:lit)
   box(-102,-86,204,13,ink);box(-102,-86,204,5,champagne)
   for(let j=-6;j<=6;j++)box(j*15-3,-78,6,4,champagne)
   p.restore()
   return
  }
  // A shallow street frontage keeps the windows and entrance at pedestrian scale.
  block(0,w,140,0,14,27)
  box(-w/2,-141,w,8,ink);box(-w/2,-141,w*.68,3,edge)
  for(const side of [-1,1]){
   const u=side<0?-w/2+10:86
   box(u,-89,w/2-96,70,ink)
   for(let i=0;i<4;i++){
    const a=u+4+i*(w/2-100)/4
    box(a,-84,(w/2-100)/4-4,58,shade)
    box(a,-84,(w/2-100)/4-4,13,'#ffc577')
    box(a,-66,(w/2-100)/4-4,31,base)
   }
  }
  box(-94,-121,188,121,ink)
  box(-80,-92,160,86,'#bb774a')
  for(const u of [-72,-35,2,39]){
   box(u,-86,33,79,'#ffe298');box(u+3,-69,27,56,shade)
   box(u+3,-69,27,17,lit);box(u+4,-51,25,5,base)
  }
  for(const u of [-97,-67,67,97]){
   box(u-6,-97,13,94,base);box(u-6,-97,5,94,edge)
  }
  box(-113,-103,226,14,ink);box(-113,-103,226,5,lit)
  p.restore()
 }
 function cottage({x,y,w,h,id,name,sprite}){
  const wall='#fff9e8',trim='#fffef6',wood='#6d4239',shadow='#cab9a2'
  const hall=id==='hall',home=id==='home',shop=['store','cafe','tailor'].includes(id)
  const accent=['#29969b','#3c777a','#b44732','#487e87','#438660','#896287','#287e80'][sprite]
  const half=w/2,e=hall?192:157,peak=h-17,wing=hall?119:94
  const tiles=[['#873e32','#b85a3f','#da7d55'],['#70423b','#9d5143','#c67954'],['#90372e','#c45632','#e47f47'],['#884937','#bf6943','#ee9759'],['#784032','#a64b31','#d47248'],['#80403a','#ac594a','#da825e'],['#904533','#bf6640','#e08a54']][sprite]
  p.save();p.translate(x,y-24)
  // Clapboard siding, brick plinth and a tiled hip roof.
  box(-half+14,-e,w-28,e,shadow);box(-half+18,-e,w-41,e-13,wall)
  for(let j=24;j<e;j+=19)box(-half+17,-j,w-38,2,'#decfba')
  box(-half+14,-e,w-29,27,'#63474330')
  box(-half+12,-12,w-24,12,'#a0543b')
  const top=-peak+19
  shape([[-half,-e],[-half+65,top],[half-66,top],[half,-e]],wood)
  const rows=Math.max(4,Math.round((peak-e-19)/16))
  for(let j=0;j<rows;j++){
   const v=top+j*(-e-top)/rows,span=half-65+j*61/rows,dy=(-e-top)/rows
   shape([[-span,v],[span,v],[span+60/rows,v+dy-2],[-span-60/rows,v+dy-2]],tiles[j<2?2:j<rows-2?1:0])
   line([[-span+2,v+2],[span-2,v+2]],2,'#ffd09288')
   for(let u=-span+13+(j%2)*16;u<span-4;u+=35)line([[u,v+1],[u-5,v+dy-3]],2,wood)
  }
  shape([[half-67,top],[half,-e],[half-62,-e]],'#4b223258')
  box(-half,-e,w,10,trim);box(-half,-e+10,w,4,shadow)
  if(id!=='station'&&id!=='store'){
   const u=(sprite%2?-1:1)*(half-98)
   box(u-15,-h+6,30,49,tiles[1]);box(u-14,-h+6,19,48,tiles[2])
   box(u-20,-h+3,40,11,tiles[0]);box(u-21,-h,42,9,'#e99061')
  }
  // A projecting gable with white bargeboards and a round attic light.
  const tip=-peak+(hall?8:id==='store'?44:0)
  shape([[-wing-8,-e],[0,tip-6],[wing+32,-e],[wing+13,-e],[wing+13,0],[-wing+8,0],[-wing+8,-e]],'#442d3144')
  shape([[-wing+18,0],[-wing+18,-e],[0,tip+11],[wing-18,-e],[wing-18,0]],wall)
  for(let j=20;j<e;j+=20)box(-wing+18,-j,2*wing-36,2,'#e3d3bd')
  for(const [offset,size,c] of [[0,17,wood],[6,14,trim],[17,5,'#ad7958']]){
   line([[-wing,-e+offset],[0,tip+offset],[wing,-e+offset]],size,c)
  }
  const port=tip+Math.min(82,Math.round((-tip-e)*.51)),radius=hall?31:17
  if(id==='store'||id==='station'){
   for(let j=-1;j<=1;j++)box(-18+j*3,-195+j*8,36-j*6,4,wood)
  }else if(port< -184){
   oval(2,port+3,radius+5,radius+5,shadow);oval(0,port,radius+3,radius+3,trim)
   oval(0,port,radius-2,radius-2,hall?'#fff1ca':'#c78763')
   if(hall){
    for(let i=0;i<12;i++)oval(Math.cos(i*Math.PI/6)*22,port+Math.sin(i*Math.PI/6)*22,2,2,wood)
    line([[0,port-16],[0,port],[12,port+5]],5,wood)
   }
   else{box(-2,port-15,4,30,trim);box(-14,port-2,28,4,trim)}
  }
  for(const side of [-1,1]){
   const u=side*(half+56)/2
   if(hall&&side===1){
    box(70,-142,185,96,wood);box(74,-137,177,86,'#e6b375')
    continue
   }
   const a=hall?73:shop?40:26
   for(const sign of [-1,1]){
    const left=u+sign*(a+10)-9
    box(left,-116,18,75,accent)
    for(let j=0;j<7;j++)box(left+2,-112+j*10,14,3,'#233f494d')
   }
   box(u-a-4,-122,2*a+8,89,wood)
   box(u-a,-118,2*a,80,'#b58070');box(u-a,-87,2*a,49,'#efba8e')
   for(let k=-a+4;k<a;k+=24)box(u+k,-116,10,76,'#fff3cb45')
   box(u-2,-118,4,80,trim);box(u-a,-92,2*a,4,trim);box(u-a,-69,2*a,3,trim)
   box(u-a-9,-36,2*a+18,7,wood);box(u-a-6,-29,2*a+12,5,trim)
   if(id==='tailor'){
    const cloth=side<0?'#af4360':'#305d80'
    line([[u,-100],[u,-89]],3,wood)
    shape([[u-9,-90],[u-21,-84],[u-25,-72],[u-16,-69],[u-13,-75],[u-14,-52],[u+14,-52],[u+13,-75],[u+16,-69],[u+25,-72],[u+21,-84],[u+9,-90]],cloth)
    shape([[u-8,-90],[u,-82],[u+8,-90]],trim)
   }else if(id==='store'){
    for(let j=0;j<2;j++){
     const base=-44-j*27
     box(u-38,base,76,5,wood)
     for(let i=0;i<5;i++){
      const left=u-34+i*14,size=12+(i+j)%3*4
      box(left,base-size,10,size,['#438782','#d37a38','#ad4936'][(i+j)%3])
      box(left,base-9,10,4,wall)
     }
    }
   }else if(id==='cafe'){
    for(let j=0;j<8;j++){
     const a=u-45+j*13
     oval(a,-138,10,8,'#648145')
     for(let k=0;k<2+j%3;k++)oval(a+3*(k%2),-133+k*6,6-k,5,k%2?'#d7a4da':'#945397')
    }
    oval(u+14,-60,8,8,wood);oval(u+14,-60,5,5,wall)
    box(u-14,-72,28,22,trim);box(u-12,-70,24,5,wood)
    oval(u,-49,21,3,wall)
   }
   if(id==='store'||id==='tailor'){
    for(let i=-4;i<=4;i++){
     const c=i%2?trim:accent
     box(u+12*i-6,-131,12,17,c);oval(u+12*i,-114,6,6,c)
    }
   }
   if(id==='noodle'){
    line([[u,-147],[u,-120]],3,wood);oval(u,-111,13,19,'#c43729')
    oval(u-3,-112,6,16,'#ff8640');box(u-3,-93,6,10,'#db8632')
   }
  }
  if(home||hall){
   for(const u of home?[56]:[-53,53]){
    box(u-6,-97,12,20,wood);box(u-4,-94,8,12,'#ffdf83')
    shape([[u-10,-97],[u,-108],[u+10,-97]],wood)
   }
  }
  // Recessed glazed door and a small painted timber sign.
  box(-38,-119,76,120,wood);box(-33,-114,66,110,home?'#efad35':accent)
  for(const sign of [-1,1]){
   const u=sign*15
   box(u-13,-103,26,56,wood)
   for(let j=0;j<3;j++)box(u-10,-100+j*18,20,15,j?'#f6c483':'#ab7460')
   box(u-12,-33,24,24,'#38282245');box(u-10,-31,19,20,'#fff6c244')
  }
  box(-1,-114,2,114,wood);oval(6,-40,3,3,'#fff4a9')
  for(let j=0;j<3;j++){
   box(-53+j*5,16-j*8,106-j*10,8,'#944037')
   box(-53+j*5,16-j*8,106-j*10,3,'#e98e5f')
  }
  const width=name.length*26+24
  box(-width/2-3,-165,width+6,43,wood);box(-width/2,-162,width,36,'#ffe0a7')
  box(-width/2+2,-160,width-4,32,hall?'#30575b':'#814334')
  p.fillStyle='#fffdeb';p.textAlign='center';p.font='bold 24px pixel,"Heiti SC",sans-serif'
  p.fillText(name,0,-135,width-12)
  for(const side of [-1,1]){
   const span=half-42
   flowers(side<0?-half-19:61,0,span,hall?30:42)
   flowers(side<0?-half-37:half-29,0,66,69)
  }
  if(id==='station')for(const [u,v] of [[68,-29],[99,-29],[81,-58]]){
   box(u,v,31,29,wood);box(u+2,v+2,27,25,'#ca8746');box(u+11,v+2,8,11,wall)
  }
  p.restore()
 }
 // Two-storey shophouses with a narrow return wall on the shaded side.
 function riverHouse({x,y,w,h,id,name,sprite}){
  const diner=id==='diner',photo=id==='photoShop',ferry=id==='ferry',villa=id==='villa'
  const [frame,shadow,wall,cap,trim]=[
   ['#283347','#37445a','#535e72','#343b51','#84919f'],
   ['#6d4140','#a46456','#d79270','#aa6048','#ffce9e'],
   ['#774e43','#ac7058','#edbd8f','#c48964','#ffe0ae'],
   ['#172636','#283343','#384657','#1f2b3a','#596778']
  ][sprite]
  const left=-w/2+12,right=w*.29,span=right-left,depth=w/2-right-10
  const top=-h+(diner?78:photo?50:villa?55:26),band=-159
  const glass=(u,v,width,height,arch=false)=>{
   p.save()
   p.beginPath();p.roundRect(u,v,width,height,arch?[width*.3,width*.3,1,1]:1);p.clip()
   const tint=p.createLinearGradient(0,v,0,v+height)
   tint.addColorStop(0,villa||ferry?'#a2f2f6':'#9cc4d8')
   tint.addColorStop(.64,villa||ferry?'#68b7d2':'#6688a4')
   tint.addColorStop(1,v<-160?'#59708c':'#e4b398')
   box(u,v,width,height,tint)
   for(let i=0;i<2;i++){
    const a=u+width*(.28+i*.18)
    shape([[a,v],[a+width*.14,v],[a-width*.19,v+height],[a-width*.33,v+height]],'#eaffff3b')
   }
   const n=Math.max(2,Math.round(width/34))
   for(let i=1;i<n;i++)box(u+width*i/n-1,v,3,height,frame)
   box(u,v+height*.34,width,4,frame)
   if(villa)box(u,v+height*.69,width,5,frame)
   p.beginPath();p.roundRect(u,v,width,height,arch?[width*.3,width*.3,1,1]:1)
   p.strokeStyle=frame;p.lineWidth=10;p.stroke()
   p.restore()
   box(u-3,v+height,width+6,5,trim)
  }
  p.save();p.translate(x,y-24)
  function facade(start,width,side){
   const upper=top+(diner?35:45),lower=band+39
   box(start,top,width,-top,wall)
   box(start,upper-9,width,10,shadow)
   const n=side?2:photo?5:diner?4:3
   const step=(width-24)/n
   for(let i=0;i<n;i++){
    const u=start+12+step*i
    glass(u+5,upper+6,step-10,band-upper-34,villa)
    if(side)glass(u+5,lower+9,step-10,-lower-34,villa)
    box(u-5,upper,6,band-upper-16,trim)
   }
   for(const v of [top,band-15,-16]){
    box(start-5,v,width+10,17,frame)
    box(start-6,v-4,width+12,10,cap)
    box(start-7,v-6,width+14,5,trim)
   }
   box(start+5,top+12,width-10,20,shadow)
   box(start+10,top+14,width-20,12,wall)
   for(const u of [start,start+width-10]){
    box(u,top+2,10,-top-17,cap);box(u,top+2,4,-top-17,trim)
   }
  }
  p.save()
  p.translate(right,0);p.transform(1,-.24,0,1,0,0)
  facade(0,depth,true)
  box(0,top-6,depth,-top+6,'#34253c42')
  p.restore()
  facade(left,span,false)
  for(const [u,len] of [[left+20,-left-72],[53,right-70]]){
   glass(u,band+44,len,-band-70,villa)
   if(ferry||diner){
    const n=Math.ceil(len/16)
    for(let j=0;j<n;j++){
     const a=u-4+j*(len+8)/n,c=j%2?'#fff0c7':ferry?'#e39a4f':'#b54748'
     box(a,band+39,(len+8)/n+1,18,c)
     oval(a+(len+8)/n/2,band+57,(len+8)/n/2,5,c)
    }
   }
  }
  if(diner||photo){
   // A rounded corner dining room and a raised studio parapet.
   const size=diner?145:98,cx=left+size/2+12,v=top-(diner?8:35)
   if(diner){
    p.save();p.translate(cx,v);p.scale(.82,.8);p.translate(-cx,-v)
    line([[cx,v-45],[cx,v-83]],4,frame)
    box(cx-37,v-23,74,25,shadow);box(cx-32,v-21,48,19,cap)
    oval(cx,v-47,44,43,'#333c50');oval(cx-7,v-50,34,36,'#566278')
    box(cx-37,v-16,74,6,frame);box(cx-39,v-11,78,5,trim)
    oval(cx-22,v-60,8,13,'#8795a2');oval(cx,v-82,5,5,'#edb879')
    p.restore()
   }
   box(cx-size/2,v,size,-v,cap)
   box(cx-size/2+7,v,size-20,-v-12,wall)
   for(const level of [v,band-16]){
    box(cx-size/2-5,level,size+10,19,frame)
    box(cx-size/2-6,level,size+12,12,cap)
    box(cx-size/2-6,level,size+12,4,trim)
   }
   if(photo){
    for(const sign of [-1,1]){
     const u=cx+sign*(size/2-4)
     box(u-6,v-9,12,-v+1,cap);box(u-8,v-14,16,9,trim)
    }
    glass(cx-28,v+24,56,51,true)
   }
   glass(cx-size/2+14,top+(diner?26:51),size-28,band-top-(diner?50:84),diner)
   glass(cx-size/2+14,band+43,size-28,-band-68,diner)
   for(const u of [cx-size/2+6,cx+size/2-11])box(u,v+13,5,-v-25,trim)
  }
  if(villa){
   box(right-57,top-54,5,49,frame)
   shape([[right-52,top-53],[right-5,top-48],[right-5,top-23],[right-52,top-28]],'#e79054')
  }
  box(-45,band+34,90,-band-34,frame)
  for(const u of [-39,2]){
   box(u,band+40,37,-band-43,cap)
   glass(u+4,band+45,29,-band-73)
  }
  for(const u of [-8,4])box(u,-57,4,17,'#fbd398')
  if(name){
   const width=name.length*29+30
   box(-width/2-3,band-14,width+6,53,frame)
   box(-width/2,band-11,width,47,'#f9c488')
   box(-width/2+3,band-8,width-6,41,ferry?'#91502d':photo?'#694041':'#763934')
   p.font='bold 27px pixel,"Heiti SC",sans-serif';p.textAlign='center';p.fillStyle='#fff3d6'
   p.fillText(name,0,band+22,width-14)
  }
  p.restore()
 }
 function frontage(o){
  const {x,y,w,h,sprite}=o
  if(!zone){
   oval(x+8,y-22,w*.54,26,'#5e4b2d44')
   return cottage(o)
  }
  if(sprite>=0){
   for(let i=0;i<3;i++){
    box(x-68+i*6,y-5-i*10,136-12*i,10,edge)
    box(x-68+i*6,y-8-i*10,136-12*i,8,dark?'#99a0ba':'#f2e1c6')
   }
  }
  oval(x+8,y-26,w*.54,33,'#19173955')
  if(o.id==='club'){
   const ink='#26374c',stone='#e1d2b0',sun='#fff0c9',shade='#a99883',slate='#47617a'
   p.save();p.translate(x,y)
   // Limestone wings set back behind a projecting portico.
   box(-255,-210,510,186,ink)
   box(-249,-200,498,166,stone)
   box(-258,-221,516,23,ink)
   box(-252,-217,504,11,slate)
   box(-257,-205,514,7,sun)
   box(-249,-198,498,9,shade)
   for(const side of [-1,1]){
    for(let j=0;j<3;j++){
     const u=side*(130+43*j)
     box(u-17,-178,34,127,shade)
     box(u-14,-175,29,120,ink)
     for(const top of [-171,-115]){
      box(u-11,top,22,48,slate)
      box(u-11,top,22,28,'#7ca4ad')
      box(u-11,top,22,9,'#abcfcd')
      box(u-11,top+13,22,4,ink)
      box(u-2,top,4,48,ink)
     }
     box(u-19,-58,38,6,sun)
    }
    const left=side<0?-250:104
    box(left,-127,146,9,shade);box(left,-130,146,5,sun)
    box(left,-46,146,15,slate)
    box(left,-48,146,5,sun)
   }
   box(-110,-199,220,175,ink)
   box(-81,-166,162,130,slate)
   for(let j=-2;j<2;j++){
    box(j*32+2,-157,28,110,ink)
    box(j*32+5,-153,22,34,'#86aeb8')
    box(j*32+5,-112,22,61,'#356077')
    box(j*32+5,-112,22,18,'#60919f')
   }
   for(const u of [-8,4])box(u,-87,4,20,sun)
   for(const u of [-92,-56,56,92]){
    box(u-13,-169,26,134,shade)
    box(u-12,-169,19,134,stone);box(u-10,-169,6,134,sun)
    for(const top of [-173,-51]){
     box(u-16,top,32,14,shade);box(u-16,top,32,6,sun)
    }
   }
   for(let j=0;j<9;j++){
    const span=124-j*14
    box(-span,-230-j*5,span*2,6,ink)
    box(-span+6,-225-j*5,span*2-12,5,stone)
   }
   box(-122,-228,244,52,stone)
   box(-128,-233,256,7,sun)
   box(-125,-182,250,11,shade);box(-125,-182,250,5,sun)
   for(let i=0;i<4;i++){
    const span=117-i*5
    box(-span,-10-i*9,span*2,9,slate)
    box(-span,-10-i*9,span*2,5,stone)
   }
   p.restore()
  }else if(o.id==='pier'){
   box(x-185,y-78,370,53,'#594354')
   box(x-179,y-72,358,37,'#ce8960')
   for(let j=-2;j<=2;j++)box(x+80*j-8,y-162,16,138,'#413a52')
   box(x-191,y-178,382,26,'#20395e')
   for(let j=0;j<10;j++)box(x-190+j*38,y-157,38,22,j%2?'#e0ecec':'#3c8ab6')
   for(let j of [-120,120]){
    oval(x+j,y-80,23,23,'#f57d42');oval(x+j,y-80,13,13,'#ece7cf')
   }
   box(x-46,y-99,92,75,'#2d3e54');box(x-35,y-91,70,38,'#ffe2a0')
  }else if(o.id==='fishing'){
   for(let i=0;i<9;i++)box(x-200,y-126+14*i,400,12,'#bc8861')
   box(x-202,y-136,404,10,'#624440')
   for(let i=-2;i<=2;i++)box(x+94*i-7,y-142,14,44,'#60453c')
  }else if(o.id==='bull'){
   box(x-117,y-51,234,28,'#55516c');box(x-105,y-60,210,13,'#ffe0a1')
   const gold='#d79236'
   for(const a of [-68,-39,26,59])box(x+a,y-92,17,36,gold)
   oval(x-10,y-108,78,42,gold);oval(x-18,y-124,63,22,'#ffc85c')
   oval(x+57,y-101,38,34,'#9e5023')
   line([[x+23,y-116],[x+10,y-129],[x+7,y-147]],10,'#ffe090')
   line([[x+86,y-116],[x+102,y-129],[x+104,y-149]],10,'#ffe090')
   box(x+41,y-109,9,8,'#442136');box(x+70,y-109,9,8,'#442136')
   oval(x+60,y-82,26,14,'#ffc860')
  }else if(zone===2||zone===3)glassTower(o)
  else return riverHouse(o)
  if(!o.name)return
  const width=o.name.length*35+38,top=y-(sprite<0?232:zone>=2?187:zone===1?181:196)
  if(zone===3){
   p.save();p.shadowColor=['#ff40b1','#46fbf4','#9862ff','#3aafff','#ff9344','#ff482a','#ff80d9','#ffc76d','#ef47ee'][sprite]
   p.shadowBlur=12;p.fillStyle=p.shadowColor;p.fillRect(x-width/2-6,top-6,width+12,62);p.restore()
  }
  box(x-width/2-4,top-4,width+8,58,'#211d33')
  box(x-width/2,top,width,50,dark?'#ffd790':'#ffe4af')
  box(x-width/2+3,top+3,width-6,44,['#674331','#1e5254','#203451','#45214e'][zone])
  p.fillStyle='#fff1bb';p.font='bold 32px pixel,"Heiti SC",sans-serif';p.textAlign='center'
  p.fillText(o.name,x,top+36,width-18)
 }
 // Short fences and garden beds belong to the lot rather than to the background.
 for(const o of [...d.houses,...d.doors]){
  if(!zone||o.sprite<0)continue
  const {x,y,w}=o
  for(const sign of [-1,1]){
   const cx=x+sign*(w/2+22)
   if(pass(cx,y-80,zone))continue
   if(zone===1){
    for(let j=-2;j<=2;j++){
     const a=cx+12*j
     oval(a,y-66,11,20,'#5d9190')
     oval(a-2,y-76,8,11,'#91c5b0')
     oval(a-1,y-81,5,5,j%2?'#fff1da':'#ffbed0')
    }
   }
   box(cx-31,y-51,62,17,edge);box(cx-32,y-55,64,13,dark?'#a98a98':'#be7951')
   for(let i=-2;i<=2;i++){
    const top=y-64+(i%2)*4
    oval(cx+12*i,top,12,13,leaf)
    oval(cx+12*i,top-6,11,10,mid)
    box(cx+12*i-6,top-12,7,6,dark?'#e8b4e2':'#ffe09c')
   }
  }
  if(zone===1&&o.name){
   const u=x-w/2-30
   box(u-5,y-182,10,151,'#283147');box(u-3,y-180,3,145,'#66718a')
   box(u-12,y-56,24,26,'#34425a');box(u-16,y-36,32,7,'#26344c')
   box(u-14,y-166,28,7,'#c59566')
   oval(u,y-187,19,23,'#34425a');oval(u,y-187,15,20,'#ffebc4')
   oval(u-4,y-191,8,12,'#fffdec')
   box(u-16,y-208,32,6,'#34425a');box(u-3,y-217,6,10,'#34425a')
   line([[u,y-149],[u+25,y-149]],4,'#35405a')
   box(u+10,y-146,15,29,'#d48853');box(u+10,y-146,4,29,'#ffce86')
  }else if(zone&&o.name){
   const u=x-w/2+5
   box(u-11,y-31,22,8,edge);box(u-5,y-155,10,130,'#263248')
   box(u-13,y-165,26,34,'#20273e');box(u-9,y-162,18,22,'#ffe1a1')
   box(u-17,y-169,34,6,'#263248')
  }
 }
 d.houses.forEach(frontage)
 d.doors.forEach(frontage)
}

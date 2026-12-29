'use strict'
// Shared 384 × 216 pixel stage for the apartment, reveal scenes and album.
const inkHome='#21182f',creamHome='#fff2c5'
function skylineView(p,x,y,w,h,mode,t,rain=false){
 const [b,frame,glow,dot]=brushes(p)
 p.save();p.beginPath();p.rect(x,y,w,h);p.clip();p.translate(x,y)
 const night=mode===3||mode===4||rain
 const skies=rain?['#232f68','#756796','#f09da1']:night?['#121754','#51318c','#ff8291']:mode===1||mode===5?['#549ce2','#84e0f1','#ffe5a2']:['#844eb8','#ff8e9e','#ffdc91']
 for(let i=0;i<2;i++){
  const g=p.createLinearGradient(0,h*i*.36,0,h*(i+1)*.36)
  g.addColorStop(0,skies[i]);g.addColorStop(1,skies[i+1])
  b(0,Math.floor(h*i*.36),w,h,g)
 }
 const sun=Math.round(w*.27)
 glow(sun,19,35,'#ffcd8666');dot(sun,19,7,night?'#ffebd4':'#fff5ad')
 for(let i=0;i<51;i++){
  const xx=(i*79+Math.floor(t/2500))%w
  b(xx,(i*37)%Math.floor(h*.5),night?1:i%17+3,1,night?'#ffffffc9':'#fffad96b')
 }
 const horizon=Math.floor(.76*h)
 for(let layer=0;layer<2;layer++){
  const base=layer?horizon:horizon-3
  for(let i=0;i<w;i+=layer?13:8){
   const top=base-6-((i*31+mode*13)%Math.max(10,Math.floor(h*.32)))
   const col=layer?(night?'#26214d':'#564572'):night?'#5c427d':'#b7698a'
   b(i,top,12,base-top,col);b(i+1,top-2,5,2,col)
   b(i,top,2,base-top,'#e7bbe946')
   for(let u=top+2;u<base-1;u+=4)for(let v=i+3;v<i+11;v+=3){
    if((u+v*3)%5>1)b(v,u,1,2,(u+v)%3?'#ffcf7c':'#91e7ff')
   }
  }
 }
 if(mode!==1&&mode!==5){
  const tx=Math.floor(w*.63)
  b(tx-4,20,8,horizon-20,'#342953');b(tx-2,13,3,horizon-13,'#fda0a3')
  b(tx,3,1,16,'#392554')
  for(const [cy,r] of [[21,5],[horizon-10,9]]){
   dot(tx,cy,r,'#412245');dot(tx,cy,r-1,'#dd3d78')
   b(tx-r+1,cy,r*2-1,2,'#ffab75');b(tx-2,cy-r+2,2,3,'#ffefbf')
  }
  b(tx-1,3,3,2,Math.floor(t/700)%2?'#ff7477':'#ffefbf')
  if(w>135){
   const xx=Math.floor(w*.79)
   for(let i=0;i<6;i++)b(xx-i,7+i*6,5+i*2,horizon-7-i*6,'#323467')
   b(xx+1,4,1,horizon-5,'#9feaff')
   for(let i=0;i<8;i++)b(xx-2,18+i*4,8,1,'#afa3ff')
  }
 }
 b(0,horizon,w,h-horizon,night?'#353575':'#5385b1')
 for(let i=0;i<115;i++)b((i*59+Math.floor(t/320))%w,horizon+(i*11)%(h-horizon),2+i%6,1,['#ffaa8980','#fff8b99c','#7ddcfd88'][i%3])
 if(mode===5||mode===1){
  for(let i=0;i<w;i+=6)dot(i,horizon-4,i%7+5,i%5?'#256453':'#368a59')
  b(0,horizon,w,h-horizon,mode===5?'#41cace':'#91bc64')
  for(let i=0;i<30;i++)b((i*41+t/160)%w,horizon+2+i%10,5,1,'#c8f8d9')
 }else{
  const ferry=(t/175)% (w+20)-15
  b(ferry,horizon+6,17,3,inkHome);b(ferry+4,horizon+3,10,3,'#fff3ba')
 }
 if(rain)for(let i=0;i<70;i++)b(i*73%w,(i*91+t*.08)%h,1,5,'#cffaff91')
 p.restore()
}
function drawSuite(p,f,t){
 const [b,edge,light,dot]=brushes(p),n=f.house
 const [wall,wood,shade,cloth,width]=[
  ['#b66c61','#b57250','#66393e','#596789',126],
  ['#bad09b','#d69259','#925736','#438277',158],
  ['#d2a578','#b67754','#694244','#42779a',182],
  ['#896591','#93606a','#513356','#754679',216],
  ['#434065','#604966','#312a51','#234772',252],
  ['#e7b787','#cf9666','#855239','#397569',246]
 ][n]
 const rain=f.weather==='rain'
 b(0,0,384,216,wall)
 for(let i=0;i<384;i+=6)b(i,0,2,94,'#ffdd961d')
 for(let i=0;i<384;i+=24)edge(i,68,25,22,shade,'#522e41')
 b(0,65,384,4,inkHome);b(0,65,384,1,'#ffd581')
 b(0,89,384,128,inkHome)
 for(let y=93;y<216;y+=10){
  for(let x=-((y*7)%51);x<384;x+=52){
   b(x,y,51,9,wood);b(x+1,y,50,1,'#ffe1966e');b(x,y+7,51,2,'#4a193227')
   for(let i=0;i<5;i++)b(x+(i*17+y)%39,y+1+(x+y+i*3)%6,5+i,1,'#521e342d')
  }
 }
 b(0,92,384,9,'#38132c49')
 for(const x of [0,376]){b(x,0,8,216,shade);b(x+1,0,3,216,'#f9bf7059')}
 b(0,0,384,6,inkHome);b(4,2,376,2,wood)
 const wx=192-width/2,wy=n>=3?8:14,wh=n>=3?75:59
 edge(wx-5,wy-5,width+10,wh+12,wood)
 edge(wx-2,wy-2,width+4,wh+4,inkHome)
 skylineView(p,wx,wy,width,wh,n,t,rain)
 for(let i=1,count=n>=3?5:3;i<count;i++){
  b(wx+width*i/count-2,wy,4,wh,inkHome);b(wx+width*i/count,wy,1,wh,wood)
 }
 b(wx,wy+10,width,2,inkHome)
 b(wx-7,wy+wh+2,width+14,3,'#ffd28e')
 for(const side of [0,1]){
  p.save();p.translate(side?wx+width:wx,wy)
  if(side)p.scale(-1,1)
  for(let j=0;j<wh+6;j++){
   const end=Math.floor(13*Math.pow(1-j/wh,2)+Math.abs(j/wh-.66)*6)
   b(-7,j-3,10+end,1,inkHome);b(-6,j-3,8+end,1,cloth)
   b(-5,j-3,2,1,'#fcdfcf66');b(end-1,j-3,2,1,'#12063155')
  }
  b(-8,wh*.64,13,3,'#ffc365');p.restore()
 }
 // Cabinet, plants and the reading light.
 const cx=16
 edge(cx,27,41,62,'#522f3f')
 for(let j=0;j<3;j++){
  for(let i=0;i<8;i++){
   const y=44+19*j,h=8+(j*13+i*17)%7,x=cx+3+4*i
   const color=['#76a99c','#ffe89d','#dc6555','#7973a3','#f8b977'][(j+i*3)%5]
   if(n>=3&&j===1){b(x,y-7,3,7,'#89aa86');b(x+1,y-10,1,4,'#d6ed8a');b(x,y-5,3,2,'#f9c68c')}
   else {b(x,y-h,3,h,color);b(x,y-h+2,3,1,'#ffebceaa')}
  }
  edge(cx-1,44+j*19,43,4,wood)
 }
 stamp(p,'book',27,11)
 const rack=n<3?74:0
 if(rack){
  edge(68,24,34,28,'#fff1c2');b(69,25,32,6,'#d34751')
  for(let i=0;i<21;i++)b(71+4*(i%7),34+5*Math.floor(i/7),2,2,i%7?'#65445c':'#e44158')
  edge(67,66,41,22,wood);b(66,62,44,5,creamHome)
  for(let x=70;x<102;x+=13){edge(x,69,12,17,shade);b(x+3,73,6,2,'#ffd988')}
  stamp(p,n===0?'ramen':'bento',78,51)
 }
 const lx=351
 b(lx,4,2,18,inkHome)
 for(let i=0;i<11;i++)b(lx-4-i,20+i,10+i*2,1,i===10?inkHome:'#fcad57')
 b(lx-9,29,20,2,creamHome);light(lx,34,51,'#fff18fa1')
 if(n<2){
  // A brass kitchen clock. Photo albums retain their original time of day.
  const minute=f.minute??570,x=304,y=36
  dot(x+1,y+2,13,'#542a4044');dot(x,y,13,inkHome);dot(x,y,12,'#d68a4c')
  dot(x,y,11,'#815041');dot(x,y,10,'#ffefbd')
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   b(x+Math.sin(a)*9,y-Math.cos(a)*9,1,1,j%3?wood:inkHome)
  }
  for(const [a,r,c] of [[minute*Math.PI/360,5,inkHome],[minute*Math.PI/30,8,'#b44b32']]){
   for(let j=0;j<=r;j++)b(x+j*Math.sin(a),y-j*Math.cos(a),1,1,c)
  }
  dot(x,y,1,inkHome)
 }
 if(n===2){edge(298,26,26,32,creamHome);stamp(p,'book',302,36)}
 if(n===0){
  b(318,81,54,1,'#573743')
  for(const x of [324,345,362]){edge(x,69,6,9,'#ffeac1');b(x,73,6,2,'#c64145')}
  b(116,3,2,33,'#512d39');b(115,36,4,3,'#80697b')
  if(rain)b(116,39+Math.floor(t/40)%48,2,5,'#9ed7fb')
 }
 if(n===1){
  edge(308,57,31,25,'#f9dfae');edge(312,63,23,13,'#583d54');b(313,60,12,1,'#bd6565')
  stamp(p,'hotpot',312,44)
 }
 if(n>=3){
  for(let i=0;i<5;i++){b(330+i*7,72,4,13,'#403150');b(331+i*7,67,2,6,'#fec96e');b(330+i*7,75,4,4,'#b85269')}
  edge(326,83,46,7,wood)
 }
 if(n===5){stamp(p,'luxury',309,75)}
 const rug=n===0?122:n===1?150:178
 edge(192-rug/2,127,rug,63,cloth,shade)
 edge(195-rug/2,130,rug-6,57,cloth,'#f2bc83')
 edge(198-rug/2,133,rug-12,51,cloth,'#fdd9a666')
 for(let i=0;i<2;i++)for(let j=0;j<12;j++)b(189-rug/2+i*(rug+3),128+5*j,3,2,'#fcd6a0')
 for(let i=-18;i<=18;i++){
  const a=18-Math.abs(i)
  b(192-2*a,158+i,4*a+1,1,'#fff0bf12')
  b(191-2*a,158+i,3,1,'#fbc98e88');b(191+2*a,158+i,3,1,'#fbc98e88')
 }
 for(const x of [0,382])b(x,0,2,216,inkHome)
 for(const x of [84,293])light(x,110,78,'#ffaf602e')
 if(n>=3){
  for(let i=0;i<68;i++){const x=6+i*5.5;b(x,4,2,2,i%3?'#ffbf64':'#fff7cd')}
 }
 edge(9,149,22,43,shade)
 for(let j=0;j<9;j++)b(10,152+j*4,20,1,wood)
 stamp(p,'right',24,180,1,{w:'#ffdd59'})
}
function drawItem(p,o,t,desk){
 const [b,edge,light,dot]=brushes(p),dark=inkHome
 const {x,y,id,rot=0}=o,w=o.w??footprint(o)[0],h=o.h??footprint(o)[1]
 p.save();p.translate(x,Math.round(y+h/2))
 b(-w/2-2,-h+2,w+4,h+1,'#38173552')
 if(rot===1||rot===2)p.scale(-1,1)
 const side=rot%2,back=rot===2
 if(id===-3){
  edge(-14,-13,28,11,'#96594f','#59314b')
  b(-6,-8,12,1,creamHome);b(-6,-9,3,3,creamHome)
 }else if(id===0){
  edge(-7,-14,14,13,'#d9594a');edge(-9,-15,18,5,'#ffac68');b(-5,-9,2,6,'#ffd189')
  for(const [a,c] of [[-8,-17],[8,-19],[-3,-25],[5,-29]]){
   b(-1,-26,2,13,'#245e49');dot(a,c,5,'#145550');dot(a,c-2,4,'#4db96b');b(a-2,c-5,3,2,'#c0ee72')
  }
 }else if(id===1){
  edge(-w/2,-7,w,7,'#b36142')
  for(const xx of [-w/4,w/4]){
   b(xx-2,-36,5,31,dark);b(xx-1,-35,3,30,'#efbf78')
   for(let j=0;j<7;j++)b(xx-1,-33+j*4,3,1,'#b56b4a')
  }
  edge(-w/2,-25,w,15,'#e59c60');dot(0,-17,6,'#583042')
  edge(-w/2,-39,w,5,'#ffd192');b(w/2-3,-34,1,6,'#fff2c5');dot(w/2-3,-28,2,'#e54852')
 }else if(id===2){
  b(-2,-14,4,12,dark);b(-w/2+2,-5,w-4,2,dark)
  for(const a of [-1,1])edge((w/2-4)*a-2,-5,5,5,'#626081')
  edge(-w/2+3,-40,w-6,23,'#424670');edge(-w/2+6,-36,w-12,13,back?'#40487c':'#6382ab')
  b(-4,-39,8,3,'#76dbe3');edge(-w/2,-21,w,10,'#132844');b(-w/2+3,-19,w-6,3,'#55bfcc')
 }else if(id===3||id===-1){
  const c=id===3?'#d34870':'#5078aa',hh=h+6
  edge(-w/2,-hh-6,w,hh+5,'#784241')
  edge(-w/2+1,-hh,w-2,hh-4,creamHome)
  if(!side&&!back){
   edge(-w/2+2,-hh+2,16,h-6,'#ffedcd','#b79a8e')
   edge(-w/2+16,-hh,w-17,hh-4,c);b(-w/2+17,-hh+2,4,h,c=== '#d34870'?'#ffa2a7':'#91bbde')
   // Tucked quilt, a stripe of folded linen and small stitched diamonds.
   b(-w/2+17,-hh+1,w-18,2,'#fff9ff4a')
   b(-w/2+21,-hh+1,1,hh-6,'#3e234355')
   b(-w/2+5,-hh+4,10,2,'#fff9df');b(-w/2+4,-hh+5,1,h-12,'#fff9df')
   b(-w/2+3,-11,12,1,'#d4a387')
   for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const px=j*9,py=-hh+7+k*9
    b(px,py,3,1,'#fff8cdac');b(px+1,py-1,1,3,'#fff8cdac')
   }
   b(-w/2+17,-10,w-18,3,'#161f4b38')
  }else{
   edge(-w/2+2,-hh+2,w-4,10,'#f8eccf','#c5a28b')
   edge(-w/2+1,-hh+12,w-2,hh-16,c);b(-w/2+2,-hh+13,w-4,3,'#fbd3c6')
   if(back)edge(-w/2,-13,w,12,'#994759')
  }
  b(-w/2+1,-8,w-2,3,'#3418324d')
 }else if(id===5){
  edge(-w/2,-31,w,28,'#8e394f');edge(-w/2+2,-29,w-4,15,'#d56357')
  if(!back){
   edge(-w/2+3,-16,w-6,11,'#ed8369')
   for(const a of [-1,1])edge((a===1?w/2-8:-w/2),-21,8,19,'#be5051')
   if(!side){b(-1,-29,1,23,'#903c46');edge(-17,-23,10,9,'#ffcf6d')}
  }
 }else if(id===8){
  edge(-w/2,-10,w,9,'#894746');b(-w/2,-9,w,2,'#ffd167')
  for(const i of [-9,7])b(i,-19,4,9,'#bc6a22')
  edge(-12,-24,23,11,'#ffb625');b(-10,-23,16,2,'#fff184')
  for(const i of [3,17]){b(i,-30,3,6,'#ffeb92');b(i-1,-31,3,2,'#fff6bb')}
  edge(5,-27,12,12,'#ffce31');b(7,-24,2,2,dark);b(14,-24,2,2,dark);b(8,-19,6,3,'#ee8d37')
  light(8,-18,27,'#ffb60045')
  if(t%1800<850)stamp(p,'up',-11,-36,1,{b:'#fff694'})
 }else{
  if(id===6){
   edge(-w/2,-20,w,18,'#653a47')
   b(-w/2+4,-11,w-8,11,'#291f36');edge(-w/2-1,-24,w+2,10,'#c77b53')
   b(-w/2+1,-22,w-2,2,'#ffbf83')
   edge(2-w/2,-52,w-4,29,'#0a142b')
   if(!back)skylineView(p,4-w/2,-50,w-8,25,4,t)
   light(0,-23,30,'#4bc8ff33')
  }else drawDesk(p,id,w,h,t,side,back,desk)
 }
 p.restore()
}
function roomCat(p,x,y,t,hat){
 const [b,edge,,dot]=brushes(p)
 const wiggle=Math.round(2*Math.sin(t*.005))
 edge(x-1,y-6,18,8,'#ed8a45');b(x+4,y,11,1,'#ffe3ac')
 for(let j=0;j<6;j++)b(x+15+j,y-5-j+wiggle,3,3,'#f18a3d')
 stamp(p,'kitty',x-8,y-11)
 if(hat)stamp(p,hats[hat],x-7,y-16,1)
}
// Draw at native pixel size first, so the character never gets subpixel seams.
const heroTile=document.createElement('canvas')
heroTile.width=32;heroTile.height=48
function heroAt(p,o,t,years,scale=.54,look=wearing()){
 const q=heroTile.getContext('2d')
 q.clearRect(0,0,32,48)
 drawFigure(q,16,48,1,look,t,o.dir,o.walk,years>=42)
 const w=scale>.7?60:40
 p.save();p.imageSmoothingEnabled=false
 p.drawImage(heroTile,Math.round(o.x)-w/2,Math.round(o.y)-w*1.5,w,w*1.5);p.restore()
}
function paintHome(p,f,t,hero=f,edit=null,enter=1){
 drawSuite(p,f,t)
 const objects=roomBases(f.owned).filter(o=>o.id!==edit?.id)
 const tree=objects.find(o=>o.id===1)
 const kitty=tree?{x:tree.x-3,y:tree.y-31+Math.round(tree.h/2)-8}:{x:36,y:100}
 if(tree&&t%6500<1600){
  const k=(t%6500)/1600
  kitty.x+=Math.round(21*(1-k));kitty.y+=Math.round((tree.h+39)*(1-k)-19*Math.sin(k*Math.PI))
 }
 if(enter>=0&&enter<1){
  kitty.x=18+(kitty.x-18)*enter
  kitty.y=175+(kitty.y-175)*enter-8*Math.abs(Math.sin(enter*11))
 }
 if(!edit&&f.married&&f.withId){
  const x=hero.x>195?135:243
  objects.push({x,y:160,person:f.withId,scale:.63})
  if(f.child)objects.push({x:x+35,y:163,person:'kid',scale:Math.min(.56,.3+Math.floor((f.date-f.child)/10000)*.016)})
 }
 objects.push({y:hero.y,hero:true})
 if(enter>=0)objects.push({y:enter<1?kitty.y+2:(tree?.y||110)+1,cat:true})
 objects.sort((a,b)=>a.y-b.y)
 for(const o of objects){
  if(o.hero)heroAt(p,hero,t,f.age,.54,f.look||defaultLook)
  else if(o.person)personalSprite(p,o.person,o.x,o.y,t,o.scale)
  else if(o.cat)roomCat(p,kitty.x,kitty.y,t,f.hat)
  else drawItem(p,o,t,f.desk)
 }
 if(!edit)roomLight(p,t,f.weather==='rain'||f.house===4)
 if(edit){
  const [b,edge]=brushes(p),[w,h]=footprint(edit),ok=fits(edit)
  b(8,93,368,115,'#15123839')
  for(let x=12;x<376;x+=6)for(let y=96;y<=204;y+=6)b(x,y,1,1,'#ffffff66')
  drawItem(p,edit,t)
  p.strokeStyle=ok?'#bfff76':'#ff424e';p.lineWidth=2
  p.strokeRect(edit.x-w/2-2,edit.y-h/2-2,w+4,h+4)
 }
}

function drawAnnex(p,f,t,hero=f,action=false){
 const n=f.house,[b,edge,glow,dot]=brushes(p)
 drawSuite(p,f,t)
 b(0,0,384,94,inkHome)
 skylineView(p,4,4,376,86,n,t,f.weather==='rain')
 for(let x=0;x<=380;x+=76){
  b(x,0,4,93,inkHome);b(x,0,1,93,'#ffdc91')
 }
 for(const y of [14,80])b(0,y,384,2,inkHome)
 for(let i=0;i<27;i++){
  const x=7+14*i,y=9+Math.round(Math.abs(Math.sin(i/4))*6)
  b(x,y-6,1,7,'#392741');dot(x,y,2,creamHome);glow(x,y,9,'#ffc95999')
 }
 for(let i=0;i<4;i++)drawItem(p,{id:0,rot:0,x:23+i*112,y:103},t)
 if(n===5){
  edge(40,99,92,52,'#fae4bc')
  edge(43,102,86,46,'#2499cb','#3473a7')
  for(let i=0;i<65;i++)b(45+(i*41+Math.floor(t/100))%76,104+i*17%43,6,1,i%3?'#3fcff0':'#8beffe')
  for(let i=0;i<3;i++)b(47,107+i*5,15,2,'#ebf4fc')
  edge(265,70,97,70,'#7c5c6e')
  edge(269,78,89,58,'#302543')
  for(let i=0;i<4;i++)edge(269,78+i*5,89,6,'#9f94bc')
  drawMotor(p,f.car,313,132,coachwork[f.car]?1:.7,1,t)
  if(action){
   sleepingHead(p,76+Math.sin(t*.004)*14,124,f.look||defaultLook,f.age)
   for(let i=0;i<12;i++)b(57+i*6,124+Math.sin(t*.004+i)*3,6,2,'#a3f8ff')
  }
 }else if(n===1){
  edge(51,95,76,42,'#9b493f');edge(48,92,82,13,'#ffd9a0')
  for(let i=0;i<3;i++)edge(54+23*i,109,20,25,'#ed9664')
  stamp(p,'hotpot',55,74,1.5);stamp(p,'ramen',94,81)
  for(let i=0;i<4;i++)drawItem(p,{id:0,x:284+i*18,y:130,rot:0},t)
 }else if(n===2){
  edge(51,51,72,80,'#603b46')
  for(let j=0;j<4;j++){
   for(let i=0;i<13;i++){
    const h=9+(i*13+j*9)%7
    b(55+5*i,70+j*18-h,4,h,['#ebbe8a','#7cc5b4','#d37959','#638ec3'][(i+j)%4])
   }
   b(53,70+j*18,67,3,'#d59363')
  }
  drawItem(p,{id:2,x:85,y:136,rot:0},t);drawItem(p,{id:4,x:313,y:126,rot:0},t,f.desk)
 }else if(n===3){
  drawItem(p,{id:5,x:85,y:129,rot:0},t)
  edge(274,93,75,42,'#823449');edge(270,88,83,12,'#db8f69')
  for(let j=0;j<7;j++){
   const x=278+j*10
   b(x,79,6,16,j%2?'#53425e':'#24555c');b(x+2,74,2,8,'#354761');b(x+1,84,4,5,creamHome)
  }
 }else{
  edge(46,56,88,78,'#1b1931')
  skylineView(p,49,60,82,59,4,t)
  b(73,124,29,2,'#e96d93')
  drawItem(p,{id:7,x:313,y:129,rot:0},t,f.desk)
 }
 drawItem(p,{id:-3,x:20,y:176,w:28,h:14},t)
 if(!action||n!==5)heroAt(p,hero,t,f.age,.54,f.look||defaultLook)
 roomCat(p,238,149,t,f.hat)
 roomLight(p,t,n===4)
 if(action&&n===4)movieSky(p,t,f.age,.54,f.look||defaultLook)
}

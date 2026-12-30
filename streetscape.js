'use strict'
function paintDistrict(canvas,zone){
 canvas.width=1536;canvas.height=1024
 const p=canvas.getContext('2d'),d=districts[zone],dark=zone>=2
 p.scale(canvas.width/worldWidth,canvas.height/worldHeight)
 p.lineCap='square';p.lineJoin='miter';p.imageSmoothingEnabled=false
 const [grass,shade,walk,curb,road,edge,leaf,mid,tip]=[
  ['#9bbe73','#86af68','#efcf98','#b99064','#dbac76','#876549','#276449','#478854','#91bc59'],
  ['#86b796','#70a88c','#ead9b9','#afa08b','#898692','#5e616d','#265a50','#41866b','#8bb773'],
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
 if(zone!==2){
  const night=zone===3
  const sky=p.createLinearGradient(0,0,0,horizon)
  sky.addColorStop(0,night?'#211844':zone?'#66b5e1':'#7fcace')
  sky.addColorStop(1,night?'#bd5489':zone?'#f9e8c0':'#fff1bf')
  box(0,0,worldWidth,horizon,sky)
  if(!night){
   for(const [x,y] of [[140,80],[720,126],[1540,62],[2420,110]]){
    box(x-126,y,251,14,'#fff9dd');box(x-74,y-16,100,17,'#fff9dd')
    box(x+13,y-27,57,28,'#fff9dd');box(x-85,y+14,170,7,'#ffffff99')
   }
  }
  // Low tiled rooftops, riverfront mansards, or the neon district in silhouette.
  for(let i=0,x=-30;x<worldWidth;i++){
   const width=night?48+(i*21)%59:124+i*35%97
   const height=night?29+i*41%74:zone?84+i*43%105:53+i*37%39
   const y=horizon-height,c=night?'#352650':zone?'#8d9fb1':'#84aa91'
   box(x,y,width,height,c)
   box(x+width*.74,y,width*.26,height,night?'#231f43':zone?'#758499':'#709689')
   if(night){
    box(x+width*.2,y-9,width*.6,10,'#342448')
    for(let j=y+6;j<horizon-8;j+=13)box(x+9,j,width*.48,3,j%3?'#c971aa':'#7cbdd4')
   }else{
    for(let k=0;k<5;k++)box(x-4+k*9,y-6-k*6,width+8-k*18,7,zone?'#6c8294':'#698f83')
    for(let u=16;u<width*.76;u+=37)for(let j=y+15;j<horizon-21;j+=45)box(x+u,j,14,22,zone?'#c2d4d2':'#b6c9a0')
   }
   x+=width+4
  }
  box(0,horizon-19,worldWidth,21,night?'#5f3a79':zone?'#5b887b':'#6a985d')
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
  for(let i=0;i<12;i++)box(304,1610+i*14,192,12,'#ba8358')
  for(let x of [300,482])box(x,1724,19,60,'#5d4545')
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
  box(0,1640,2700,160,'#407c99')
  box(0,1640,2700,24,'#39546b');box(0,1640,2700,8,'#fff0d7')
  for(let i=0;i<240;i++)box(rnd()*2700,1664+rnd()*136,15+rnd()*62,5,i%3?'#75bbca':'#aad9d4')
  for(let x=0;x<2700;x+=90){
   if(x>660&&x<930)continue
   box(x,1602,92,6,'#354754');box(x,1620,92,3,'#405466')
   box(x,1594,10,46,'#394259');box(x-2,1590,14,8,'#f1ddac')
  }
  for(let i=0;i<10;i++)box(690,1610+i*15,212,13,i%2?'#b58061':'#c39267')
  for(let x of [692,886])box(x,1710,18,60,'#6c4f47')
 }
 function tree(x,y,r){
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
 for(let i=0;i<500;i++){
  const x=Math.round(rnd()*2700),y=Math.round(rnd()*1800),r=42+Math.floor(rnd()*38)
  if(y<horizon+22||zone===2&&y>1600||zone===1&&y>1610||zone===0&&Math.hypot(x-1180,y-1260)<175)continue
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
 // Hip roofs and recessed windows share the west light of the city towers.
 function lowRise({x,y,w,h,id,sprite}){
  const villa=zone===1
  const [ink,shade,base,light]=(villa?[
   ['#22364e','#32577a','#467ba1','#98cce2'],['#522d3b','#903e39','#c46246','#ffa174'],
   ['#2c344a','#3c5171','#667e9a','#b1d3da'],['#243f48','#286065','#46978b','#a0d6b5']
  ]:[
   ['#512f36','#893d34','#bc5c39','#ffa369'],['#242e45','#334463','#516d86','#96b7be'],
   ['#562738','#852e2e','#be4632','#ff9464'],['#54363a','#995629','#d6903c','#ffcb62'],
   ['#1c4340','#176458','#34986e','#99d679'],['#3e2a50','#684171','#985b98','#e8adce'],
   ['#203a48','#285b61','#388473','#9ed6ae']
  ])[sprite]
  const stone=villa?'#ffedc8':'#ffe0a7',wall=id==='diner'?'#e2926a':id==='station'?'#dda462':'#e9bd89'
  const half=w/2,eaves=villa?Math.round(h*.72):Math.min(218,h-66)
  p.save();p.translate(x,y-24)
  function pane(u,v,width,height){
   box(u,v,width,height,ink);box(u+5,v+5,width-10,height-10,'#41647a')
   box(u+6,v+6,width-13,height*.29,'#a0ced1')
   box(u+6,v+height*.41,width-12,height*.5,'#ffbf69')
   box(u+7,v+height*.46,width*.35,height*.42,'#fff2ab')
   box(u+width/2-2,v,5,height,ink);box(u,v+height*.34,width,5,ink)
   box(u-5,v+height,width+10,6,stone)
  }
  function roof(cx,width,top,bottom,inset){
   const rows=Math.ceil((top-bottom)/10)
   for(let j=0;j<rows;j++){
    const offset=Math.round(inset*(1-j/rows)),u=cx-width/2+offset,v=-top+10*j
    const span=width-2*offset
    box(u,v,span,11,shade);box(u,v,span*.76,7,base);box(u,v,span*.22,4,light)
    for(let i=14;i<span-6;i+=24)box(u+i,v,3,8,ink+'80')
   }
   box(cx-width/2+inset-7,-top,width-2*inset+14,7,light)
   box(cx-width/2,-bottom,width,12,ink);box(cx-width/2,-bottom,width,4,light)
  }
  const tint=p.createLinearGradient(-half,0,half,0)
  tint.addColorStop(0,stone);tint.addColorStop(.7,wall);tint.addColorStop(1,'#ad795d')
  box(-half+12,-eaves,w-24,eaves,ink)
  box(-half+19,-eaves,w-38,eaves-12,tint)
  box(half-48,-eaves,26,eaves-12,'#70434755')
  for(let j=19;j<eaves;j+=18)box(-half+20,-j,w-40,2,'#753f3333')
  box(-half+8,-15,w-16,14,shade)
  if(villa){
   for(const k of [-2,-1,0,1,2]){
    const u=k*(w-60)/5
    const height=Math.min(94,eaves-206)
    for(const side of [-1,1]){
     const pos=u+side*27-5
     box(pos,-eaves+24,10,height,shade)
     for(let j=29;j<height+23;j+=9)box(pos,-eaves+j,9,3,base)
    }
    pane(u-20,-eaves+23,40,height)
    if(height>55){
     box(u-27,-eaves+height+24,54,11,shade)
     for(let j=-2;j<=2;j++){
      oval(u+j*10,-eaves+height+21,8,7,'#3c7951')
      box(u+j*10-2,-eaves+height+15,6,6,j%2?'#f88f85':'#fff3ab')
     }
    }
    box(u-25,-eaves+15,50,9,stone)
   }
   box(-half+7,-180,w-14,17,ink);box(-half+5,-184,w-10,9,stone)
   for(let k=-half+24;k<half-12;k+=16)box(k,-210,4,27,ink)
   box(-half+16,-211,w-32,6,ink)
   roof(0,w,h-33,eaves,48)
   for(const side of [-1,1]){
    const u=side*w*.34
    box(u-12,-h+9,24,49,shade);box(u-16,-h+6,32,9,stone)
    box(u-22,-h+61,44,35,stone);pane(u-15,-h+64,30,28)
    roof(u,58,h-39,h-62,23)
   }
   const cap=id==='ferry'?102:135
   box(-cap/2,-h+41,cap,h-eaves-28,wall)
   roof(0,cap+32,h,h-48,cap/2)
   if(id==='ferry'||id==='photoShop'){
    const v=-h+76
    oval(0,v,28,28,ink);oval(0,v,21,21,stone)
    if(id==='ferry')line([[0,v-13],[0,v],[11,v+5]],4,ink)
    else{oval(0,v,16,16,shade);oval(-5,v-4,6,6,light)}
   }else pane(-20,-h+53,40,39)
  }else{
   if(id==='store'){
    box(-half+22,-h+14,w-44,h-eaves,shade)
    box(-half+8,-h+10,w-16,22,base);box(-half+8,-h+11,w-16,5,light)
    for(let k=0;k<3;k++)box(-half+14,-h+39+k*11,w-28,8,[stone,'#cc6246',stone][k])
    box(-half,-eaves,w,12,ink)
   }else roof(0,w,h,eaves,id==='hall'?100:id==='noodle'?24:60)
   if(id==='tailor'||id==='cafe'){
    const u=id==='tailor'?-90:92
    box(u-33,-h+28,66,70,wall)
    roof(u,90,h,h-35,37)
    pane(u-19,-h+40,38,38)
   }
   if(id==='home'||id==='hall'){
    const span=id==='hall'?226:146
    box(-span/2,-eaves-24,span,58,stone)
    box(-span/2,-eaves-17,span,6,shade)
    for(let u=-span/2+8;u<span/2-4;u+=15)box(u,-eaves-7,7,21,base)
    roof(0,span+30,h-12,eaves+26,span*.39)
    if(id==='hall'){
     for(let j=0;j<4;j++)box(-38+j*20,-eaves-45-j*12,13,17+j*12,light)
    }
   }
  }
  for(const side of [-1,1]){
   const u=side*(half+46)/2
   pane(u-(half-106)/2,-111,half-106,87)
   for(const a of [half-28,61]){
    box(side*a-7,-145,14,142,ink);box(side*a-4,-143,7,136,villa?stone:base)
   }
   if(id==='store'){
    for(let j=0;j<2;j++){
     const top=-37-j*28
     box(u-43,top,86,5,ink)
     for(let k=0;k<6;k++){
      const size=10+(j+k)%3*4
      box(u-39+k*14,top-size,10,size,['#ad4843','#388090','#409467'][(k+j)%3])
      box(u-39+k*14,top-6,10,3,stone)
     }
    }
   }else if(id==='tailor'){
    box(u-2,-77,5,52,ink)
    box(u-15,-72,30,24,side<0?'#ad5172':'#3b648c')
    box(u-22,-68,44,10,side<0?'#ad5172':'#3b648c')
    box(u-6,-72,12,6,stone);box(u-10,-28,20,4,shade)
   }else if(id==='cafe'){
    oval(u,-48,24,5,stone);oval(u+17,-61,9,9,ink);oval(u+17,-61,5,5,wall)
    box(u-14,-71,29,22,stone);box(u-13,-70,27,5,shade)
    for(let j=0;j<4;j++)oval(u-28+j*20,-126+j%2*7,7,13,light)
   }else if(id==='hall'){
    box(u-92,-113,184,90,ink)
    if(side===1)box(u-87,-108,174,80,'#151221')
    else{
     for(let i=0;i<6;i++){
      box(u-82+i*28,-105,23,72,'#55798b')
      box(u-82+i*28,-104,23,14,stone)
      box(u-80+i*28,-79,19,29,'#93b2b9')
     }
    }
   }else if(id==='noodle'){
    box(u-3,-143,6,30,ink);oval(u,-100,20,28,'#ac2824');oval(u-5,-101,10,23,'#ff7e34')
    box(u-10,-76,20,6,ink);box(u-2,-70,4,12,'#ffb532')
   }
  }
  if(id==='station'){
   for(const [u,v] of [[77,-39],[115,-39],[106,-76],[-132,-39]]){
    box(u,v,37,37,ink);box(u+3,v+3,31,31,'#c58b49');box(u+14,v+3,8,13,stone)
   }
  }
  box(-53,-126,106,126,ink)
  for(const u of [-46,3]){
   box(u,-120,43,115,base);box(u+4,-115,35,106,shade)
   pane(u+5,-110,33,63);box(u+7,-30,28,16,base)
   box(u+(u<0?34:4),-42,6,9,'#ffda7e')
  }
  if(['cafe','store','tailor','diner'].includes(id)){
   for(let i=0;i<16;i++){
    const u=-half+20+i*(w-40)/16,b=(w-40)/16+1
    box(u,-128,b,25,i%2?stone:base);box(u,-105,b,7,i%2?wall:shade)
   }
  }else{
   box(-half+6,-134,w-12,13,ink);box(-half+5,-136,w-10,5,light)
  }
  p.restore()
 }
 function frontage(o){
  const {x,y,w,h,sprite}=o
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
  else lowRise(o)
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
  if(o.sprite<0)continue
  const {x,y,w}=o
  for(const sign of [-1,1]){
   const cx=x+sign*(w/2+22)
   if(pass(cx,y-80,zone))continue
   if(zone<2){
    box(cx-31,y-75,64,10,'#795548')
    for(let i=-2;i<=2;i++){
     box(cx+12*i,y-89,8,44,'#956748')
     box(cx+12*i,y-89,7,36,'#ebc48c')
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
  if(zone&&o.name){
   const u=x-w/2+5
   box(u-11,y-31,22,8,edge);box(u-5,y-155,10,130,'#263248')
   box(u-13,y-165,26,34,'#20273e');box(u-9,y-162,18,22,'#ffe1a1')
   box(u-17,y-169,34,6,'#263248')
  }
 }
 d.houses.forEach(frontage)
 d.doors.forEach(frontage)
}

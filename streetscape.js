'use strict'
// Source bounds in the four transparent sprite sheets, measured on a 520px-wide proof.
const facades=[
 [[4,54,124,167],[125,52,265,166],[266,56,391,166],[393,57,519,165],[0,196,131,310],[133,197,261,310],[263,197,392,310],[394,198,520,310]],
 [[12,2,173,171],[179,7,339,171],[349,2,515,171],[9,172,172,344],[178,173,339,344],[343,172,519,344]],
 [[2,2,90,340],[91,3,176,340],[178,2,261,340],[263,2,349,340],[350,3,430,340],[432,1,519,340]],
 [[24,3,165,210],[191,1,329,210],[359,2,498,210],[7,215,175,316],[181,215,342,316],[347,212,510,316],[3,322,173,518],[175,318,345,518],[347,322,519,518]]
]
function paintDistrict(canvas,zone,sheet){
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
  if(zone===1&&y>1610||zone===0&&Math.hypot(x-1180,y-1260)<175)continue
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
 function frontage(o){
  const {x,y,w,h,sprite}=o
  if(sprite>=0){
   for(let i=0;i<3;i++){
    box(x-68+i*6,y-5-i*10,136-12*i,10,edge)
    box(x-68+i*6,y-8-i*10,136-12*i,8,dark?'#99a0ba':'#f2e1c6')
   }
  }
  oval(x+8,y-26,w*.54,33,'#19173955')
  if(o.id==='fishing'){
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
  }else if(sheet){
   const [l,t,r,b]=facades[zone][sprite],f=sheet.naturalWidth/520
   p.drawImage(sheet,l*f,t*f,(r-l)*f,(b-t)*f,x-w/2,y-h-24,w,h)
  }else{
   box(x-w/2,y-h-24,w,h,edge);box(x-32,y-120,64,96,walk)
  }
  if(!o.name)return
  const width=o.name.length*35+38,top=y-(sprite<0?232:222)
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

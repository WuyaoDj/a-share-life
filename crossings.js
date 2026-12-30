'use strict'
// Road signs are hit-tested in the same coordinates in the street and the atlas.
function exitSigns(zone){
 return Object.keys(districts[zone].exits).map(Number).map(next=>{
  const link=connection(zone,next)
  const right=link.x>worldWidth/2
  const x=link.bridge?link.x:right?worldWidth-168:168
  const y=link.bridge?(zone===1?100:worldHeight-94):link.y-46
  return {...link,cx:x,cy:y,arrow:link.bridge?zone===1?'↑':'↓':right?'→':'←'}
 })
}
function exitAt(x,y,zone=zoneId()){
 return exitSigns(zone).find(g=>Math.abs(x-g.cx)<150&&Math.abs(y-g.cy)<54)
}
function drawExits(p,zone){
 p.save()
 for(const g of exitSigns(zone)){
  const {cx:x,cy:y}=g,color=g.bridge?'#ffda82':'#95fada'
  p.fillStyle='#16162da8';p.fillRect(x-128,y-30,260,70)
  p.fillStyle=g.bridge?'#393350':'#144449';p.fillRect(x-128,y-34,256,68)
  p.strokeStyle=color;p.lineWidth=3;p.strokeRect(x-124,y-30,248,60)
  p.fillStyle=color;p.font='bold 29px pixel,sans-serif';p.textAlign='center'
  p.fillText(g.arrow+' '+districts[g.next].name+(g.bridge?' · 高架':''),x,y+10,229)
 }
 p.restore()
}
// A single flyover sequence is used by the driving map and paid journeys.
// Project lane markings and rails along a rising, bending deck in front of the skyline.
function drawFlyover(p,v,w,h){
 const inbound=v.zone===1,u=Math.min(1,v.bridge/3.2),z=Math.min(w/640,h/360)
 p.save()
 p.fillStyle='#101933';p.fillRect(0,0,w,h)
 p.translate(w/2,h/2);p.scale(z,z);p.translate(-320,-180)
 const [b,edge,glow]=brushes(p),dusk=dayLight()<.5
 const sky=p.createLinearGradient(0,0,0,182)
 sky.addColorStop(0,dusk?'#142449':'#497db4');sky.addColorStop(.7,dusk?'#77477a':'#fdab87');sky.addColorStop(1,'#ffe1a1')
 b(-640,-360,1920,720,sky);glow(427,99,95,'#ffda8ca8')
 b(-640,152,1920,600,'#34567e')
 for(let i=0;i<180;i++)b((i*77+u*97)%1050-200,158+i*31%198,40+i%33,2,i%3?'#f3c4b542':'#69b7dc77')
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<52;i++){
   const x=i*32-450-u*(layer?92:32),height=17+(i*43+layer*21)%75+(inbound&&i%6===0?54:0),y=159-height
   const wall=layer?'#273252':'#665272'
   b(x,y,31,height+4,wall);b(x+6,y-5,14,5,wall);b(x+23,y,7,height,'#16284980')
   for(let j=0;j<height-8;j+=7)for(let k=3;k<26;k+=6)b(x+k,y+j+5,3,3,(i+j+k)%4?'#90c1db66':'#ffdb83')
  }
 }
 const road=a=>{
  const t=a/220
  return {x:320+Math.sin(u*5+.2)*93*(1-t)*(1-t),y:141+a,r:15+1.55*a}
 }
 for(let i=0;i<550;i+=2){
  const {x,y,r}=road(i)
  b(x-r-5,y,r*2+10,3,'#121a32')
  b(x-r,y,r*2,3,'#464461')
  for(const side of [-1,1]){
   b(x+side*r-4,y,8,3,'#c29375')
   b(x+side*.9*r-1,y,Math.max(2,i/45),3,'#fff5d0')
   if((520/(i+5)+u*16)%1<.48)b(x+side*.33*r-1,y,Math.max(1,i/50),3,'#e8e6dc')
  }
 }
 for(let i=26;i>=1;i--){
  const a=230/(i-(u*12%1)),{x,y,r}=road(a)
  if(a>330)continue
  for(const sign of [-1,1]){
   const pole=x+sign*r,top=y-a*.85
   b(pole,top,Math.max(1,a/24),y-top,'#24233a')
   b(pole-(sign>0?a*.16:0),top,a*.19,Math.max(2,a*.03),'#ffdc86')
   glow(pole-sign*a*.12,top,a*.2,'#ffdb7e99')
  }
 }
 p.save();p.translate(320+Math.sin(u*5)*10,269+Math.sin(u*38)*1.1);p.scale(1.12,1.12)
 drawCarEnd(p,s.car,false);p.restore()
 b(143,18,354,49,'#10182fe6');b(143,65,354*u,3,'#ffcf64')
 p.fillStyle='#fff4d9';p.textAlign='center';p.font='bold 18px pixel,sans-serif'
 p.fillText((inbound?'滨江路  →  金融街':'金融街  →  滨江路')+'   ·   跨江高架',320,49)
 p.restore()
}

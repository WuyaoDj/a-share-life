'use strict'
// The map stays in world space. Only the street camera has a focal plane, lights and foreground.
const streetLights=[
 [[260,315],[345,284],[578,232],[935,238],[1119,229],[1411,238],[458,427],[1095,427],[773,484,1],
  [216,799],[351,810],[678,825],[823,825],[1085,767],[1264,836],[1457,768]],
 [[80,276],[276,325],[514,218],[773,332],[1030,218],[1284,318],[1456,278],[257,716],[934,716],[1290,716]],
 [[168,341],[364,341],[771,341],[875,354],[1182,322],[1307,283],[1451,320],[200,835],[752,810],[1315,823,1]],
 [[168,354],[468,354,1],[768,354],[1068,354,1],[1368,354],[205,782],[580,782,1],[956,782],[1331,782,1]]
]
const lightCache=[]
function surface(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c
}
function halo(p,x,y,r,color,height=1){
 p.save();p.translate(x,y);p.scale(1,height)
 const g=p.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 p.fillStyle=g;p.fillRect(-r,-r,r*2,r*2);p.restore()
}
function optics(zone){
 if(lightCache[zone])return lightCache[zone]
 const img=streetArt[zone]
 // Precompute blur and highlight bloom once, including on file:// where pixel readback may be blocked.
 const blur=surface(768,512),light=surface(384,256),b=blur.getContext('2d'),g=light.getContext('2d')
 b.filter='blur(2.4px)';b.drawImage(img,0,0,768,512)
 g.filter='brightness(0.69) contrast(320%) saturate(125%) blur(4px)'
 g.drawImage(img,0,0,384,256)
 return lightCache[zone]={blur,light}
}
function focusStreet(p,zone,hero,t){
 const {blur,light}=optics(zone)
 const rain=s.life?cityWeather()==='雨':raining(),hour=(s.clockMs||0)/3600000
 const dusk=.5+.5*Math.cos(Math.PI*(hour-1)/12)
 const night=Math.min(1,(zone===2?.58:zone===1?.32:.12)+dusk*.2+(1-dayLight())*.52)
 const focus=hero.y-72
 p.save()
 p.imageSmoothingEnabled=true
 // A shallow depth of field. Sample a cached lens blur in horizontal bands.
 for(let y=0;y<1024;y+=16){
  const dy=Math.abs(y+8-focus)
  if(dy<157)continue
  p.globalAlpha=Math.min(.93,(dy-157)/202)
  p.drawImage(blur,0,y/2,768,8,0,y,1536,16)
 }
 p.globalAlpha=1
 const shade=p.createLinearGradient(0,0,0,1024)
 shade.addColorStop(0,'#14264899');shade.addColorStop(.5,'#1c234131');shade.addColorStop(1,'#141d446e')
 p.globalAlpha=.65+night*.35
 p.fillStyle=shade;p.fillRect(0,0,1536,1024)
 p.globalAlpha=night*.23
 p.fillStyle='#10234d';p.fillRect(0,0,1536,1024)
 p.globalCompositeOperation='screen'
 p.globalAlpha=.18+night*.06
 p.drawImage(light,0,0,1536,1024)
 p.globalAlpha=1
 for(const [x,y,cool] of streetLights[zone]){
  const pulse=Math.sin(t/550+x)*.035
  p.globalAlpha=.54+night*.29+pulse
  const warmth=cool?'#84e9ff':'#ffad42'
  halo(p,x,y,106,warmth+'79')
  halo(p,x,y,39,warmth+'bd')
  halo(p,x,y,52,'#fff2ae83',.055)
  if(y<430||y>710){
   const ground=y>710?zone===0?945:966:zone===0?411:480
   halo(p,x,ground,112,warmth+'52',.35)
   if(rain||zone===2){
    for(let i=0;i<14;i++){
     p.fillStyle=warmth+'48'
     const w=12+Math.sin(t/603+i*x)*10
     p.fillRect(x-w/2+Math.sin(i*6+1)*9,ground+i*4,w,1.7)
    }
   }
  }
 }
 if(!rain&&zone!==2){
  const origin=zone===1?465:245
  halo(p,origin,50,590,'#ffbe623f')
  for(let j=0;j<6;j++){
   const x=origin+80*j+Math.sin(t/4500)*13,w=j%2?72:16
   const g=p.createLinearGradient(x,0,x-290,660)
   g.addColorStop(0,'#ffed9b22');g.addColorStop(1,'#ffe2b500')
   p.fillStyle=g;p.beginPath();p.moveTo(x,0);p.lineTo(x+w,0)
   p.lineTo(x-260+w,720);p.lineTo(x-270-w,720);p.fill()
  }
 }
 halo(p,hero.x,hero.y+4,133,'#ffcf7c70',.43)
 p.restore()
}
const castTile=surface(120,148)
function actorScale(o){return streetDepth(o.y)}
function streetActor(p,o,t){
 // Render one silhouette, project it away from the light, then place the upright sprite on its feet.
 const b=castTile.getContext('2d'),z=actorScale(o),x=Math.round(o.x),y=Math.round(o.y)
 b.clearRect(0,0,120,148);b.save();b.translate(60-x,128-y);drawPerson(b,o,t)
 b.restore()
 p.save();p.translate(x,y);p.scale(z,z)
 if(o.fade!=null)p.globalAlpha=o.fade
 p.fillStyle='#301b3955';p.beginPath();p.ellipse(0,-2,21,5,0,0,2*Math.PI);p.fill()
 if(cityWeather()==='雨'){
  p.save()
  // Ripple a mirrored silhouette across wet paving, fading away from the feet.
  for(let i=0;i<11;i++){
   p.globalAlpha=(o.fade??1)*(.25-i*.021)
   const drift=Math.round(Math.sin(t/260+i*1.7+x)*i*.35)
   p.drawImage(castTile,0,118-i*9,120,9,-60+drift,1+i*4,120,4)
  }
  p.restore()
 }
 p.save();p.transform(1,0,(x-780)*-.00065,-.35,0,0)
 p.globalAlpha*=.37;p.filter='brightness(0.12)';p.drawImage(castTile,-60,-128);p.restore()
 if(o===local()){
  if(bagState()?.kiteUntil>dutyMinute())drawStreetKite(p,o,t)
  p.strokeStyle='#ffe298c9';p.lineWidth=2;p.beginPath();p.ellipse(0,0,33,10,0,0,Math.PI*2);p.stroke()
 }
 p.drawImage(castTile,-60,-128)
 b.save();b.globalCompositeOperation='source-in'
 const rim=b.createLinearGradient(27,34,69,127)
 rim.addColorStop(0,'#ffdd87a1');rim.addColorStop(.42,'#ffa74212');rim.addColorStop(1,'#171c5800')
 b.fillStyle=rim;b.fillRect(0,0,120,148);b.restore()
 p.globalCompositeOperation='screen';p.drawImage(castTile,-60,-128)
 p.restore()
}
const foliage=[]
function canopy(zone){
 if(foliage[zone])return foliage[zone]
 const canvas=surface(340,220),p=canvas.getContext('2d')
 const colors=[['#101d2a','#113d37','#376033','#9d9e47'],['#251838','#632a53','#95426d','#ffb2a2'],['#241831','#65362b','#ad6125','#f9c752'],['#19152f','#392055','#854778','#f77894']][zone]
 const [b]=brushes(p)
 let seed=37
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<11;i++){
  const a=rand()*1.55,l=125+rand()*142
  for(let r=0;r<l;r+=4){
   const x=Math.cos(a)*r,y=Math.sin(a)*r*.73
   b(x,y,13-r/l*9,14-r/l*8,colors[0])
   if(r<36)continue
   for(let j=0;j<6;j++){
    const u=x+rand()*41-20,v=y+rand()*46-23
    const k=Math.floor(rand()*2+r/l*1.63)
    b(u,v,12,7,colors[k]);b(u+3,v-3,7,13,colors[k])
   }
  }
 }
 const soft=surface(340,220),q=soft.getContext('2d')
 q.filter='blur(4px)';q.drawImage(canvas,0,0)
 return foliage[zone]=soft
}
function lens(p,t){
 const {x,y,w,h}=view,zone=zoneId()
 p.save();p.translate(x,y)
 const g=p.createRadialGradient(w*.5,h*.48,Math.min(w,h)*.24,w*.5,h*.5,Math.hypot(w,h)*.52)
 g.addColorStop(0,'#080d1d00');g.addColorStop(.62,'#0f143824');g.addColorStop(1,'#080b22c7')
 p.fillStyle=g;p.fillRect(0,0,w,h)
 // Near leaves and fireflies travel at different speeds to the street behind them.
 const art=canopy(zone),scale=Math.min(1,w/850)
 p.save();p.scale(scale,scale);p.globalAlpha=.77
 const bob=Math.sin(t/3100)*6
 p.drawImage(art,-40-x*.27+bob,-56-y*.28)
 p.translate(w/scale,0);p.scale(-1,1)
 p.drawImage(art,-36-(1536-w-x)*.29-bob,-49-y*.24)
 p.restore()
 p.globalCompositeOperation='screen'
 for(let k=0;k<46;k++){
  const r=1+k%4,depth=.85+.17*r
  const u=((k*k*59+231*k+t*.011-x*depth)%(w+30)+w+30)%(w+30)-15
  const v=((k*k*41+372*k-t*.014-y*depth+10*Math.sin(t/950+k))%(h+26)+h+26)%(h+26)-13
  p.globalAlpha=.38+Math.sin(k+t/800)*.3
  if(r===4)halo(p,u,v,11,zone===2?'#84dfff91':'#ffe294ce')
  else {p.fillStyle='#fff7bb';p.fillRect(u,v,r,r)}
 }
 p.restore()
}
function roomLight(p,t,cold=false,showCar=false){
 p.save()
 const shade=p.createRadialGradient(192,116,58,192,114,222)
 shade.addColorStop(0,'#08061a00');shade.addColorStop(1,'#0c1139ae')
 p.fillStyle=shade;p.fillRect(0,0,384,216)
 p.globalCompositeOperation='screen'
 if(showCar){
  for(const x of [63,197,325])halo(p,x,115,66,'#ffb55963',.42)
  halo(p,277,126,42,'#fff0a58e',.27)
 }else{
  halo(p,185,56,138,cold?'#90baff67':'#ffbd6e79')
  for(let j=0;j<4;j++){
   p.fillStyle=cold?'#87baff15':'#ffe99821'
   const x=117+j*40
   p.beginPath();p.moveTo(x,78);p.lineTo(x+34,78);p.lineTo(x+4,177);p.lineTo(x-40,177);p.fill()
  }
 }
 for(let i=0;i<30;i++){
  const x=75+(t*.009+i*87)%224,y=38+(i*139+t*.008)%138
  p.fillStyle=i%2?'#fffbc479':'#ffd39461';p.fillRect(x,y,1,1)
 }
 p.restore()
}

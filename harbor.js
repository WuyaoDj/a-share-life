'use strict'
// Tiny shared waterfront renderer. No market data or external textures required.
function brushes(p){
 const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 const pane=(x,y,w,h,c,edge='#21182f')=>{box(x,y,w,h,edge);box(x+1,y+1,w-2,h-2,c)}
 const glow=(x,y,r,c)=>{
  const g=p.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,'#ff994400');box(x-r,y-r,r*2,r*2,g)
 }
 const dot=(x,y,r,c)=>{for(let j=-r;j<=r;j++){
  const a=Math.round(Math.sqrt(r*r-j*j))
  box(x-a,y+j,a*2+1,1,c)
 }}
 return [box,pane,glow,dot]
}
function drawHarbor(p,t,m,day){
 const [b,edge,light]=brushes(p)
 const night=m>1110||m<370,dawn=m<540
 const tone=night?['#15173d','#6b4479','#ed8b81']:dawn?['#4a7598','#faad8b','#ffeaad']:['#3d659c','#ed8d83','#ffda8d']
 const grad=p.createLinearGradient(0,0,0,83)
 tone.forEach((c,i)=>grad.addColorStop(i*.5,c));b(0,0,384,84,grad)
 light(268,52,53,night?'#ffce9b47':'#ffb74b9a')
 const [, , ,disc]=brushes(p)
 disc(268,night?22:50,night?8:16,'#ffefb9')
 if(night)disc(265,19,7,'#292553')
 for(let j=0;j<22;j++)b((j*187+t/231)%421-25,(j*67)%43,night?1:8+j%4*6,night?1:2,'#ffebc076')
 for(let layer=0;layer<2;layer++)for(let i=0;i<40;i++){
  const x=(i*47+9*layer)%384,high=8+(i*13+7*layer)%(layer?28:41),w=5+i%12
  b(x,82-high,w,high,layer?'#313556':'#735574')
  b(x,82-high,2,high,layer?'#513e61':'#916680')
  for(let a=2;a<high-2;a+=4)for(let u=2;u<w-1;u+=3)if((a+u+i)%5<2)b(x+u,82-high+a,1,2,night?'#ffdb93':'#f3b89699')
 }
 // Pearl tower and its skyline change with the era.
 for(let y=0;y<52;y++)for(const d of [-1,1])b(93+d*(3+y*.13),30+y,3,1,'#383555')
 b(93,4,1,65,'#342c52');b(92,18,3,62,'#353253')
 for(const [y,r] of [[19,2],[33,6],[62,10]]){
  disc(94,y,r,'#392449');disc(94,y,r-1,'#bf5367');b(94-r,y,2*r,2,'#ffd897');b(91,y-3,2,2,'#ffb5a0')
 }
 if(day>=20150101)for(let y=0;y<62;y++){
  b(145-y*.1,20+y,8+y*.17,1,'#243350');b(145+y*.03,20+y,2,1,'#f8bf89')
 }
 b(0,81,384,31,'#364b72')
 for(let i=0;i<160;i++){
  const x=(i*71+3*Math.sin(t*.001+i))%384
  b(x,82+(i*11)%25,2+(i%7),1,['#e7998477','#996e8b','#6499b7','#ffca9766'][i%4])
 }
 b(0,105,384,34,'#242039');b(0,106,384,6,'#756175')
 for(let i=0;i<384;i+=24)b(i,107,1,5,'#493747')
 for(let i=0;i<384;i+=32)b(i,96,3,11,'#201e3b')
 b(0,95,384,2,'#241b34')
 for(const x of [14,365]){
  b(x-1,56,3,54,'#161b30');edge(x-4,50,10,12,'#ffd585')
  b(x-6,48,14,2,'#1b1f3a');b(x-2,45,6,3,'#211a31');light(x,56,35,'#ffbc598c')
 }
}

'use strict'
// The pop-up occupies the gap between existing buildings, sharing the home car park.
// Project shallow shop solids onto the street with the camera centred on the player.
function storefront(p,t,year=eraId(date()),eye=view.x+view.w/2){
 const {x,y}=tailorDoor
 const [paint,dark,glint]=[
  ['#a04232','#5a2831','#f4be6c'],['#246461','#193444','#f1ce80'],
  ['#9c354a','#53253c','#ffd497'],['#30466c','#24233f','#8ff3df']
 ][year]
 const [b,edge,glow]=brushes(p)
 const shadow='#281b33',cream='#fff0cd',lean=Math.max(-.39,Math.min(.39,(eye-x)/1000))
 const project=([u,h,d])=>[Math.round(u+(lean-u/1100)*d),Math.round(-h-d*(.42-h/1650))]
 function face(vertices,color){
  p.beginPath();for(const a of vertices)p.lineTo(...project(a))
  p.closePath();p.fillStyle=color;p.fill()
 }
 function prism(u,h,w,height,depth,front,top,side){
  const v=u+w,H=h+height,e=lean>0?v:u
  face([[e,h,0],[e,H,0],[e,H,depth],[e,h,depth]],side)
  face([[u,H,0],[v,H,0],[v,H,depth],[u,H,depth]],top)
  b(u,-H,w,height,front)
 }
 p.save();p.translate(x,y-18)
 p.fillStyle='#26162b70';p.beginPath();p.ellipse(0,1,75,11,0,0,Math.PI*2);p.fill()
 prism(-62,0,124,137,38,dark,paint,shadow)
 prism(-67,-3,134,9,42,'#593845','#d19871','#55384a')
 edge(-57,-111,114,107,paint)
 for(let i=-51;i<=54;i+=6)b(i,-104,2,98,dark)
 edge(-52,-95,61,67,glint)
 edge(-50,-92,57,61,'#6a3d42')
 for(let i=0;i<3;i++){
  const a=-46+i*17
  b(a,-87,16,52,i%2?'#f89f59':'#ffa954')
  b(a,-77,19,2,dark);b(a+6,-77,2,6,dark)
  const [,,,,hi,mid,lo]=threads[[[6,3,7],[3,2,4],[1,2,5],[4,7,1]][year][i]]
  edge(a+2,-71,13,29,mid);b(a+4,-70,8,3,hi)
  edge(a,-67,5,19,lo);b(a+1,-66,2,14,mid);b(a+9,-65,2,20,lo)
  b(a+4,-47,8,2,hi)
 }
 glow(-23,-68,63,'#ffbb544a')
 b(-55,-31,66,5,glint);b(-52,-26,61,3,dark)
 edge(13,-97,41,93,glint);edge(16,-94,35,90,'#422b3c')
 edge(19,-92,29,58,'#eb9355');b(21,-90,7,53,'#ffc16d')
 b(33,-91,3,56,dark);b(20,-67,28,3,dark)
 b(22,-29,4,4,glint);b(23,-29,2,12,glint)
 edge(-68,-139,136,33,dark);edge(-65,-136,130,27,paint,glint)
 p.textAlign='center';p.font='bold 19px pixel,sans-serif'
 p.fillStyle=shadow;p.fillText('梧桐裁缝铺',1,-114,115)
 p.fillStyle=cream;p.fillText('梧桐裁缝铺',0,-116,115)
 prism(-70,139,140,5,44,dark,paint,shadow)
 for(let i=0;i<12;i++){
  const u=-66+i*11,col=i%2?paint:cream
  face([[u,94,-13],[u+11,94,-13],[u+11,104,0],[u,104,0]],col)
  b(u,-89,11,6,i%2?dark:'#e0aa79');b(u+1,-83,9,2,i%2?dark:'#e0aa79')
 }
 if(year>0){
  edge(-52,-22,60,15,year===3?'#133457':dark,glint)
  p.font='11px pixel,sans-serif';p.fillStyle=glint
  p.fillText(['','量体定制','扫码支付','直播上新'][year],-22,-11)
 }
 if(year===3)for(let i=0;i<14;i++)b(-60+i*9,-142,4,2,(i+Math.floor(t/550))%3?glint:paint)
 if(year<2){
  b(55,-121,26,4,dark);b(76,-119,2,14,shadow)
  edge(65,-107,24,35,'#b43732',glint);stamp(p,'shirt',69,-96)
 }
 glow(32,-34,55,'#ffe28144')
 p.restore()
}

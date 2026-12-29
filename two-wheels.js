'use strict'
// Tyre contact is (x,0). The scooter box, rack, saddle, footrest and fork keep
// the same coordinates when the rider dismounts. The rider sits over the saddle.
function twoWheels(p,id,ridden,turn,footDown){
 const [b,edge,,disc]=brushes(p),cycle=id===0
 const ink='#17182e',chrome='#fff4d6',steel='#7493ac',blue='#357487'
 const gold='#ffbb33',peach='#ffd099',orange='#ef6b25'
 function tube(x,y,u,v,col,n=1){
  const len=Math.max(1,Math.abs(u-x),Math.abs(v-y))
  for(let j=0;j<=len;j++)b(x+(u-x)*j/len,y+(v-y)*j/len,n,n,col)
 }
 function wheel(x,r){
  const cy=-r-1
  disc(x,cy,r,ink);disc(x,cy,r-2,steel);disc(x,cy,r-3,'#313450')
  for(let i=0;i<6;i++){
   const a=Math.PI*(i+turn/2)/3
   tube(x,cy,x+Math.round((r-3)*Math.cos(a)),cy+Math.round((r-3)*Math.sin(a)),i%2?chrome:steel)
  }
  disc(x,cy,2,ink);disc(x,cy,1,chrome)
 }
 function bar(x,y,u,v,c){
  tube(x-1,y-1,u-1,v-1,ink,3);tube(x,y,u,v,c)
 }
 p.save();p.translate(0,p.canvas.height)
 if(cycle){
  wheel(9,9);wheel(38,9)
  bar(9,-10,24,-10,gold);bar(9,-10,18,-21,gold);bar(24,-10,17,-23,steel)
  bar(18,-20,33,-21,gold);bar(24,-10,33,-21,orange);bar(38,-10,32,-26,blue)
  b(13,-24,10,3,ink);b(14,-24,7,1,'#ab5e41')
  b(29,-27,8,2,ink);b(30,-27,5,1,chrome)
  edge(35,-25,11,6,'#b36b3b');b(35,-24,11,1,'#ffcd7e');b(36,-21,9,1,'#e0994b')
  disc(24,-10,3,ink);disc(24,-10,1,steel);bar(24,-10,turn?21:27,-7,chrome)
 }else{
  wheel(10,7);wheel(41,7)
  // Fenders, tail lamp, footboard, battery casing and luggage rack.
  edge(3,-16,21,7,'#ae3039');b(4,-15,18,2,'#ff6b3e');b(5,-14,9,1,'#ffcf66')
  edge(2,-15,5,4,'#f84759');b(3,-14,2,1,'#fffaa6')
  edge(7,-11,15,5,'#525470');b(8,-10,12,1,steel)
  edge(17,-10,21,5,'#c43e32');b(19,-9,17,1,'#ffb342')
  edge(2,-19,24,4,ink);b(4,-18,20,1,'#836077')
  edge(17,-15,8,7,orange);b(19,-14,3,1,gold)
  bar(41,-8,36,-23,steel);bar(35,-9,39,-21,orange)
  edge(35,-16,12,4,orange);b(36,-15,8,1,gold)
  edge(36,-24,8,6,'#d64733');b(41,-23,3,3,chrome);b(37,-23,3,1,gold)
  b(32,-25,9,3,ink);b(35,-25,3,1,steel);b(38,-28,1,4,ink);edge(36,-30,5,4,steel)
  const top=ridden?-33:-30
  edge(0,top,15,-18-top,'#e57d20')
  b(1,top+1,13,3,gold);b(1,top+1,12,1,'#ffe588');b(1,top+4,13,1,'#9c4531')
  b(2,top+5,10,-top-24,gold);b(4,top+6,6,2,chrome);b(6,top+6,2,4,chrome)
 }
 if(ridden){
  // One native-pixel head, the same size as a pedestrian. Knees bend over the pedals.
  const lift=cycle?2:0
  p.save();p.translate(0,-lift)
  edge(16,-31,12,14,'#177bb8')
  b(17,-30,4,10,'#245281');b(21,-30,6,6,'#52d3ec');b(17,-24,10,2,chrome)
  edge(17,-20,14,6,'#30385a');b(19,-19,9,2,'#536789')
  const foot=footDown?19:cycle?(turn?20:26):27
  const sole=(footDown?0:cycle?-7:-9)+lift
  tube(27,-17,foot,sole-5,ink,5);tube(28,-16,foot+1,sole-4,'#3b496d',3)
  edge(foot,sole-4,8,4,'#29304b');b(foot+1,sole-2,6,1,chrome)
  // Reach to the handlebars.
  tube(21,-29,26,-23,ink,6);tube(22,-28,27,-23,'#38b9de',4)
  edge(26,-25,10,5,'#147aaa');b(27,-24,6,1,'#6ae7ef');b(33,-24,3,2,peach)
  p.restore()
  // Hard helmet, edge stripe, visor, chin guard and strap.
  const u=24,top=cycle?-47:-46
  p.save();p.translate(u,top)
  edge(-9,3,18,13,'#3e3042');edge(-6,0,12,7,gold)
  b(-7,2,14,6,gold);b(-8,4,16,5,gold);b(-5,1,9,2,'#ffe776')
  b(-7,4,4,1,chrome);b(-5,3,4,1,chrome)
  edge(-10,7,22,4,orange);b(-9,8,20,1,'#fff8bb')
  b(0,10,10,7,ink);b(1,11,8,5,peach);b(6,11,2,3,ink)
  b(-1,12,2,3,'#ed9268');b(1,15,3,1,'#eb8562');b(-5,16,12,2,ink)
  b(-6,9,3,5,gold);b(-5,12,1,2,orange);b(-3,14,1,3,ink)
  p.restore()
 }
 p.restore()
}

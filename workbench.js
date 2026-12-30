'use strict'
// Use the same point-in-time series as the exchange. Bedroom photos only retain
// the sampled pixels, never a reference to the next bar or to mutable market state.
function deskSymbols(count){
 const ids=[...new Set([s.stock,...Object.keys(s.book).map(Number),...(s.watchlist||[])])]
 const listed=ids.filter(id=>stocks[id]&&quote(id).end)
 if(listed.length<count)for(const item of marketSnapshot().ranked){
  if(!listed.includes(item.id))listed.push(item.id)
  if(listed.length>=count)break
 }
 return listed.slice(0,count)
}
function deskFeed(count=1){
 return deskSymbols(count).map(id=>{
  const rows=stocks[id].rows,q=quote(id)
  // The single desk shows today's tape. The multi-screen wall is a daily chart.
  const values=count===1?todayPrices(rows,q):visibleSeries(rows,q,24).map(r=>r[2])
  const n=Math.min(30,values.length)
  const line=Array.from({length:n},(_,i)=>values[Math.round(i*(values.length-1)/Math.max(1,n-1))])
  return {id,up:q.change>=0,line}
 })
}
function deskSnapshot(){
 const count=placed(7)||s.house===4?6:placed(4)||s.house===2?2:0
 return {single:deskFeed(),multi:count?deskFeed(count):[]}
}
function quoteScreen(p,x,y,w,h,data,t,back){
 const [b,edge]=brushes(p)
 const ink='#110f26',graph='#07192f'
 edge(x,y,w,h,'#3c475f',ink)
 b(x+2,y+1,w-4,1,'#889bb8')
 b(x+2,y+2,w-4,h-5,back?'#263044':graph)
 if(back){
  for(let i=0;i<4;i++)b(x+4,y+4+i*2,w-8,1,'#151d35')
  return
 }
 const price=data?.line||[],width=w-6,high=Math.max(...price),low=Math.min(...price)
 const color=data?.up?'#ff6b6c':'#49f2ba'
 b(x+3,y+3,Math.round(w*.28),1,'#e2eafa')
 b(x+w-7,y+3,4,1,price.length?color:'#727589')
 b(x+3,y+h-2,w-6,1,'#20273d');b(x+w-5,y+h-2,2,1,'#89fbe4')
 for(let i=4;i<w-3;i+=5)b(x+i,y+5,1,h-8,'#1d3753')
 for(let i=6;i<h-3;i+=4)b(x+2,y+i,w-4,1,'#244360')
 if(!price.length)return
 if(price.length===1){b(x+3,y+Math.floor(h/2),2,2,color);return}
 let last
 for(let i=0;i<width;i++){
  const value=price[Math.round(i*(price.length-1)/(width-1))]
  const v=y+5+Math.round((h-10)*(high===low?.5:(high-value)/(high-low)))
  b(x+3+i,v,1,y+h-v-3,color+'26')
  b(x+3+i,Math.min(v,last??v),1,Math.abs(v-(last??v))+1,color)
  last=v
 }
 if(t%1400<900)b(x+w-5,last-1,2,2,'#fff0bc')
}
function drawDesk(p,id,w,h,t,side,back,panels){
 const [b,edge,glow,dot]=brushes(p)
 const ink='#1c172d',brass='#f0ae64',single=id===tradingComputer,six=id===7
 const frame=six?'#455268':single?'#ae653d':'#77504b'
 const half=w/2,left=-half,right=half
 const boards=single?panels?.single:panels?.multi
 b(left-1,-3,w+2,5,'#2a143c48')
 for(const x of [left+2,right-7]){
  edge(x,-21,5,21,frame);b(x+1,-16,1,14,brass);b(x-1,-2,7,2,ink)
 }
 edge(left,-28,w,13,frame);b(left+1,-27,w-2,8,six?'#536580':'#db8a55')
 b(left+1,-27,w-2,1,'#ffe7ac');b(left+1,-20,w-2,1,'#ffcf85')
 b(left+1,-17,w-2,1,'#3f2434')
 if(side){
  edge(-6,-44,6,18,'#3b4159');b(-1,-43,1,16,'#61d6d1')
  edge(-8,-27,10,2,ink);edge(3,-24,5,4,'#cbd8c8')
  return
 }
 // Tower under the desktop, with illuminated power switch, grille and fan.
 edge(right-16,-17,12,17,'#3d4660')
 edge(right-14,-15,9,13,'#20263a')
 b(right-13,-14,5,1,'#928aa0');b(right-8,-14,1,1,'#83ffff')
 dot(right-10,-8,3,'#50c9d9');dot(right-10,-8,2,ink);dot(right-10,-8,1,'#6783a2')
 if(!single)edge(left+3,-17,12,9,'#4e4250')
 const cols=single?1:six?3:2,sw=single?35:six?23:26,sh=single?22:six?14:18
 const offset=single?-2:0
 for(let col=0;col<cols;col++){
  const x=Math.floor(offset+(col-cols/2)*sw),cx=x+Math.floor(sw/2)
  edge(cx-3,-35,6,12,'#61728a');b(cx-1,-33,1,9,'#b1cad1')
  edge(cx-7,-26,14,3,'#59697d');b(cx-6,-25,9,1,'#c4cedd')
  for(let row=0;row<(six?2:1);row++){
   const i=(six?1-row:0)*cols+col
   quoteScreen(p,x,-30-sh*(1+row),sw,sh,boards?.[i],t,back)
  }
 }
 if(back)return
 // Sloped keyboard tray, mouse mat and enamel mug.
 edge(-14,-23,21,5,'#b1c1ca')
 for(let j=0;j<2;j++)for(let i=0;i<9;i++)b(-12+2*i,-22+2*j,1,1,'#414764')
 b(-7,-20,7,1,'#eff8e4')
 edge(9,-24,9,6,'#344060');b(12,-23,3,4,'#f8ebbf');b(13,-23,1,1,ink)
 edge(left+3,-27,6,6,'#f4d890');b(left+4,-26,4,1,'#71392e');b(left+9,-26,1,3,'#ffe7ae')
 if(single){
  // Task light, articulated arm and a warm pool of light on the wood.
  edge(20,-27,8,3,'#3c445a');b(24,-43,2,17,ink);b(24,-43,1,16,brass)
  b(16,-44,10,3,ink);b(17,-43,8,1,brass)
  edge(15,-43,7,6,'#256776');edge(13,-40,11,4,'#3da399')
  b(14,-37,9,1,'#fff8bb');glow(19,-34,15,'#ffcd667c')
  for(let j=0;j<9;j++)b(15-j/3,-36+j,7+j*.65,1,'#ffec8232')
  for(let i=0;i<5;i++)b(left+6+Math.sin(t*.006+i),-30-i,1,1,'#ffffff8a')
 }
 glow(0,-32,31,'#58c6ff2c')
}

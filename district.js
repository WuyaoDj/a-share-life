'use strict'
// The town is drawn in map pixels. Collision uses feet rather than the whole sprite.
const world=$('world'),ctx=world.getContext('2d'),block=new Image()
block.src=roomImage('street')
const places=[
 ['home','石库门',260,414,76,50,470,380],
 ['hall','证券营业部',780,406,565,5,1005,380],
 ['noodle','上海面馆',1260,410,1110,48,1460,378],
 ['station','快递驿站',300,930,43,630,463,892],
 ['store','便利店',760,924,545,625,948,893],
 ['cafe','紫藤咖啡馆',1280,940,1040,636,1480,910]
].map(([id,name,x,y,x1,y1,x2,y2])=>({id,name,x,y,x1,y1,x2,y2}))
const people=[
 ['uncle','爷叔','民间股评人',586,417,'#995344','#f3dbc3'],
 ['k','K姐','复盘博主',1255,525,'#9147a2','#64386f'],
 ['wang','老王','满仓派大V',893,593,'#a04b39','#392f46'],
 ['zhou','小周','快递站长',380,939,'#e98b28','#483049'],
 ['lin','小林','独立程序员',1110,967,'#2c8179','#345069']
].map(([id,name,role,x,y,color,hair],i)=>({id,name,role,x,y,base:x,color,hair,i}))
const stops=[...people,...places]
const here=id=>id==='vehicle'?vehicleStop:stops.find(n=>n.id===id)
const view={x:0,y:0,w:0,h:0,z:1,zoom:false}
let held=new Set(),route=[],destination=null,lastFrame=0,walking=false,nearest=null,frame=0,stepTime=0
let oldLife=null,hoverTarget=null,previousGoal='',stick=null
function local(){
 const town=journey().town??={outside:true,x:332,y:480,dir:1,stage:0,bond:{},parcel:null,sideDay:-1,deliveries:0,hint:null,history:[],round:0}
 // Older saves recorded the exchange session index for daily deliveries.
 if(town.sideDay>=0&&town.sideDay<calendar.length)town.sideDay=calendar[town.sideDay]
 return town
}
function outdoors(){return local().outside}
function syncTown(){
 const outdoorsNow=outdoors()
 if(s!==oldLife){resetMove();oldLife=s}
 const changed=$('district').hidden===outdoorsNow
 $('district').hidden=!outdoorsNow
 document.body.classList.toggle('visiting',outdoorsNow)
 if(!outdoorsNow){resetMove();return}
 if(changed||!view.w)resizeWorld()
 $('snapshot').innerHTML=`<strong>¥${fmt(s.cash,0)}</strong><small>精力 ${s.energy}　心情 ${s.mood}</small>`
 $('pending').hidden=$('unread').hidden;$('pending').textContent=$('unread').textContent
 const [label,guide]=mission()
 const html=`<b>${icon('bolt')}${label}</b><span>${guide} ${icon('right')}</span>`
 if(previousGoal!==html){$('objective').innerHTML=html;previousGoal=html}
 if(!frame){frame=1;requestAnimationFrame(townLoop)}
}
function travel(out){
 resetMove();local().outside=out
 dismiss();render();window.scrollTo(0,0)
 if(out)world.focus({preventScroll:true})
}
function resizeWorld(){
 if(!outdoors())return
 const w=world.clientWidth,h=world.clientHeight,dpr=Math.min(devicePixelRatio,2)
 if(!w||!h)return
 world.width=Math.round(w*dpr);world.height=Math.round(h*dpr)
 view.z=Math.max(w/1536,h/1024,(view.zoom?1.5:1)*Math.max(.79,w/1390,Math.min(1,h/786)))
 view.w=w/view.z;view.h=h/view.z;view.dpr=dpr
 camera(true)
}
new ResizeObserver(resizeWorld).observe(world)
function camera(snap=false){
 const a=local(),v=view
 const cx=Math.max(0,Math.min(1536-v.w,a.x-v.w*(v.w<650?.31:.47)))
 const cy=Math.max(0,Math.min(1024-v.h,a.y-v.h*(v.h>640&&!v.zoom?.53+.155*Math.max(0,Math.min(1,(620-a.y)/110)):.53)))
 v.x=snap?cx:v.x+(cx-v.x)*.15
 v.y=snap?cy:v.y+(cy-v.y)*.15
}
function pass(x,y){
 if(x<105||x>1430||y<392||y>988)return false
 if(y<=430)return true
 if(y<572)return x<383||x>1167
 if(y<=608)return true
 if(y<920)return x>=482&&x<=521||x>=967&&x<=1008
 return true
}
function pathTo(tx,ty){
 // Eight-way breadth-first search, then compress straight segments.
 const a=local(),W=154,from=Math.round(a.y/10)*W+Math.round(a.x/10)
 const came=new Int32Array(W*103),queue=[from]
 came[from]=-1
 let best=from,dist=Infinity
 for(let i=0;i<queue.length;i++){
  const u=queue[i],x=u%W*10,y=Math.floor(u/W)*10
  const err=(x-tx)**2+(y-ty)**2
  if(err<dist){best=u;dist=err}
  if(err<=25)break
  for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const v=u+dx+dy*W
   if(came[v]||!pass(x+dx*10,y+dy*10))continue
   if(dx&&dy&&(!pass(x+dx*10,y)||!pass(x,y+dy*10)))continue
   came[v]=u;queue.push(v)
  }
 }
 let last=0,out=[]
 while(best!==from){
  const delta=best-came[best]
  if(delta!==last)out.push([best%W*10,Math.floor(best/W)*10])
  last=delta;best=came[best]
 }
 return out.reverse()
}
function resetMove(){stick=null;held.clear();route=[];destination=null;walking=false}
function moveTo(x,y,person=null){
 if(modal.open)dismiss()
 resetMove();route=pathTo(x,y);destination=person
 $('walkHelp').hidden=true;world.focus({preventScroll:true})
}
function locate(id){
 const target=here(id)
 if(!target)return
 let x=target.x,y=target.y
 if(target.id==='vehicle')x+=x<300?80:-80
 if(target.role)x+=local().x<x?-70:70
 moveTo(x,y,target)
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function move(dt){
 const a=local(),unit=dt*(held.has('shift')?410:route.length?365:265)
 $('district').classList.toggle('south',a.y>720)
 const vx=stick?.active?stick.dx:Number(held.has('d')||held.has('arrowright'))-Number(held.has('a')||held.has('arrowleft'))
 const vy=stick?.active?stick.dy:Number(held.has('s')||held.has('arrowdown'))-Number(held.has('w')||held.has('arrowup'))
 let dx=vx,dy=vy
 if(stick?.active)route=[]
 if(route.length){dx=route[0][0]-a.x;dy=route[0][1]-a.y}
 const r=Math.hypot(dx,dy)
 walking=!!r
 if(r){
  stepTime+=dt
  const u=(route.length?Math.min(r,unit):unit)/r
  if(pass(a.x+dx*u,a.y))a.x+=dx*u
  if(pass(a.x,a.y+dy*u))a.y+=dy*u
  a.dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:-1:dy>0?0:2
  if(route.length&&r<=unit+.01){
   ;[a.x,a.y]=route.shift()
  }
 }
 if(!route.length&&destination){
  const target=destination
  destination=null;walking=false
  if(distance(a,target)<110)visit(target.id)
 }
 nearest=[vehicleStop,...stops].filter(o=>distance(o,a)<(o.id==='vehicle'?103:o.role?94:78)).sort((u,v)=>distance(a,u)-distance(a,v))[0]
 const e=$('interact')
 e.hidden=!nearest||!!route.length
 if(nearest&&e.dataset.near!==nearest.id+nearest.name){
  e.dataset.near=nearest.id+nearest.name;e.textContent='E　'+(nearest.id==='vehicle'?'上车 · '+nearest.name:nearest.role?'找'+nearest.name+'聊天':nearest.name)
 }
}
function hitObject(x,y){
 if(Math.abs(x-vehicleStop.x)<64&&y>vehicleStop.y-90&&y<vehicleStop.y+8)return vehicleStop
 return people.find(o=>Math.abs(o.x-x)<44&&y>o.y-128&&y<o.y+10)||places.find(o=>(x>=o.x1&&x<=o.x2&&y>o.y1&&y<=o.y2)||Math.hypot(x-o.x,y-o.y)<40)
}
function pointer(e){
 const rect=world.getBoundingClientRect()
 return [view.x+(e.clientX-rect.left)/view.z,view.y+(e.clientY-rect.top)/view.z]
}
world.addEventListener('pointermove',e=>{hoverTarget=hitObject(...pointer(e));world.style.cursor=hoverTarget?'pointer':'crosshair'})
world.addEventListener('pointerleave',()=>{hoverTarget=null})
function clickWorld(e){
 const [x,y]=pointer(e),target=hitObject(x,y)
 if(target)locate(target.id)
 else moveTo(x,y)
}
world.addEventListener('pointerdown',e=>{
 if(e.button!==0||modal.open||!e.isPrimary)return
 if(e.pointerType==='mouse')return clickWorld(e)
 resetMove()
 world.setPointerCapture(e.pointerId)
 stick={x:e.clientX,y:e.clientY,active:false,dx:0,dy:0}
})
world.addEventListener('pointermove',e=>{
 if(!stick||!e.isPrimary)return
 const x=e.clientX-stick.x,y=e.clientY-stick.y,r=Math.hypot(x,y)
 if(r>10){
  $('walkHelp').hidden=true
  stick.active=true;stick.dx=x/r;stick.dy=y/r
 }else stick.dx=stick.dy=0
})
world.addEventListener('pointerup',e=>{
 if(!stick||!e.isPrimary)return
 if(!stick.active)clickWorld(e)
 stick=null
})
world.addEventListener('lostpointercapture',()=>{stick=null})
function drawStick(p){
 if(!stick?.active)return
 const box=world.getBoundingClientRect(),x=stick.x-box.left,y=stick.y-box.top
 p.save();p.setTransform(view.dpr,0,0,view.dpr,0,0)
 p.fillStyle='#12183299';p.strokeStyle='#ffffffb0';p.lineWidth=2
 p.beginPath();p.arc(x,y,40,0,Math.PI*2);p.fill();p.stroke()
 p.fillStyle='#ffda62';p.beginPath();p.arc(x+stick.dx*26,y+stick.dy*26,15,0,Math.PI*2);p.fill();p.stroke()
 p.restore()
}
const walkingKeys=['a','s','w','d','shift','arrowleft','arrowright','arrowup','arrowdown']
document.addEventListener('keydown',e=>{
 if(!outdoors()||modal.open||e.altKey||e.metaKey||e.ctrlKey)return
 const k=e.key.toLowerCase()
 if(walkingKeys.includes(k)){
  e.preventDefault();route=[];destination=null;held.add(k);$('walkHelp').hidden=true
 }else if(e.repeat)return
 else if(k==='e'&&nearest){e.preventDefault();visit(nearest.id)}
 else if(k==='m')guide()
 else if(k==='escape')resetMove()
})
document.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>held.clear())
function stamp(p,name,x,y,z=1,colors={}){
 const rows=sprites[name].trim().split('\n')
 rows.forEach((r,i)=>[...r].forEach((k,j)=>{
  if(!palette[k]&&!colors[k])return
  p.fillStyle=colors[k]||palette[k];p.fillRect(Math.round(x+j*z),Math.round(y+i*z),Math.ceil(z),Math.ceil(z))
 }))
}
function drawPerson(p,o,t){
 const a=local(),hero=o===a||o.hero,walk=o===a?walking:o.walk
 const step=walk?Math.round(Math.sin((o===a?stepTime:t*.001)*18)*3):0
 const x=Math.round(o.x),y=Math.round(o.y),back=o.dir===2
 const dir=o.dir===-1?-1:1,coat=o.color||'#1584bb',hair=o.hair||'#27213d'
 const skin=o.id==='uncle'?'#f4bc87':'#ffd099',girl=o.id==='k',dark='#221930'
 p.save();p.translate(x,y)
 p.fillStyle='#45253955';p.beginPath();p.ellipse(0,-3,25,7,0,0,Math.PI*2);p.fill()
 p.scale(dir*3,3)
 function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
 for(let i of [-1,1]){
  const k=(i>0?1:-5)+(walk&&Math.abs(o.dir)===1?step*i*.7:0),offset=step*i
  rect(k,-9,5,8-Math.max(0,offset),dark);rect(k+1,-7,3,Math.max(2,5-Math.max(0,offset)),'#404265')
  rect(k+(offset>0?1:0),-3-Math.max(offset,0),5,3,dark)
  rect(k+1+(offset>0?1:0),-2-Math.max(offset,0),4,1,'#f2dac0')
 }
 p.translate(0,Math.abs(step)>1?-1:Math.sin(t*.003+(o.i||0))>.8&&!reduce.matches?-1:0)
 rect(-6,-15,12,9,dark);rect(-5,-15,10,7,coat)
 rect(-5,-9,10,1,'#17123e55')
 rect(-5,-12,1,3,'#ffffff35');rect(4,-13,1,5,'#17123e44')
 rect(-2,-14,4,5,'#ead5b2')
 for(let i of [-1,1]){
  const k=i>0?5:-8,bob=step*i
  rect(k,-13+bob/3,4,6,dark);rect(k+1,-12+bob/3,2,3,coat)
  rect(k+1,-9+bob/3,2,2,skin)
 }
 if(hero&&back){rect(-5,-15,10,8,dark);rect(-4,-14,8,6,'#c58846');rect(-2,-12,4,1,'#ffde88')}
 if(girl){rect(-8,-21,16,10,dark);rect(-7,-20,14,9,hair)}
 if(hero&&!back){
  stamp(p,'face',-10,-27,1,o.older?{b:'#777489',d:'#c5c4ce'}:{})
 }else{
  rect(-7,-26,14,2,dark);rect(-9,-24,18,10,dark)
  rect(-8,-15,16,2,dark);rect(-5,-14,10,2,dark)
  rect(-6,-25,12,2,hair);rect(-8,-23,16,8,hair);rect(-6,-24,6,1,'#ffffff42')
  if(!back){
   const look=o.dir===1?1:0
   rect(-6,-20,13,6,skin);rect(-4,-14,9,1,skin);rect(-5,-21,9,1,skin)
   rect(-7,-21,4,2,hair);rect(5,-21,2,2,hair)
   if(!hero){
    rect(-8,-21,1,4,hair);rect(7,-21,1,4,hair)
    rect(-5,-22,4,2,hair);rect(1,-22,3,2,hair)
    rect(-6,-17,1,3,'#df895a');rect(-5,-14,2,1,'#df895a')
    rect(-6,-20,2,1,'#f3ac70');rect(-4,-16,2,1,'#ed9b73')
    rect(-7,-25,3,2,hair);rect(-4,-26,6,2,hair);rect(-5,-27,5,1,dark)
    rect(-6,-24,3,1,'#ffffff45');rect(-4,-25,2,1,'#ffffff55')
    rect(-4,-21,1,2,hair);rect(4,-22,2,1,hair)
   }
   if(o.id==='uncle'||o.id==='wang'){
    rect(-6+look,-19,12,3,dark);rect(-5+look,-18,3,1,'#8889b6');rect(2+look,-18,3,1,'#8889b6')
   }else for(let side of [-1,1])rect(look+side*3,-18,1,2,dark)
   rect(-1,-15,3,1,'#a44942')
   if(o.id==='wang'){
    stamp(p,'wang',-9,-27,1)
    rect(-4,-10,3,1,'#435884');rect(0,-10,1,2,'#ef5a46')
   }
   if(o.id==='uncle'){
    rect(-3,-16,7,1,'#f9edd5');rect(-3,-14,7,2,'#fff5df');rect(-2,-12,5,1,hair)
    rect(-9,-24,18,2,dark);rect(-6,-27,12,3,'#49394d');rect(-6,-25,12,1,'#c09c6e')
    rect(-5,-12,5,1,'#ffce41')
    rect(-9,-23,17,1,'#6a4639');rect(-9,-24,18,1,'#332338')
    rect(-8,-21,2,4,'#efe2d4');rect(7,-20,1,3,'#efe2d4')
    rect(-5+look,-18,2,1,'#b3cbda');rect(2+look,-18,2,1,'#b3cbda')
    rect(0,-17,1,2,'#fcc286');rect(-4,-15,2,2,'#f6f0de')
    rect(2,-15,2,2,'#f6f0de');rect(-2,-12,4,1,'#fff7de')
    rect(-1,-11,3,2,'#a13525');rect(-3,-12,7,1,'#b93627')
    rect(7,-10,1,9,'#6d331e');rect(6,-10,3,1,'#ffda50')
   }
   if(o.id==='zhou')stamp(p,'helmet',-9,-29,1.3)
   if(girl){rect(-7,-23,1,9,hair);rect(-4,-21,7,1,hair);rect(-2,-20,3,1,hair);rect(-6,-11,12,3,'#9252bf');rect(-6,-8,12,1,'#5d346b');rect(-7,-25,3,4,'#ff8dae');rect(-8,-24,5,2,'#ffedd9');rect(4,-16,2,1,'#ff9c7a')}
   if(o.id==='lin'){rect(-9,-20,2,5,'#82e7ff');rect(7,-20,2,5,'#82e7ff')}
  }
 }
 p.restore()
}
function nameplate(o,t,tracked){
 const p=ctx,hero=o===local(),name=hero?'阿强':o.name,tag=tracked===o.id
 const color=hero?'#92e6ff':tag?'#ffdf4c':'#fff8df'
 p.save();p.translate(Math.round(o.x),Math.round(o.y)-100)
 p.scale(Math.max(.88,1/view.z),Math.max(.88,1/view.z))
 p.font='16px pixel,sans-serif';p.textAlign='center'
 const w=Math.ceil(p.measureText(name).width/2)+8
 p.fillStyle='#10142deb';p.fillRect(-w,-13,2*w,23)
 p.fillStyle=color;p.fillText(name,0,4)
 if(tag||o===hoverTarget){
  p.translate(0,-32+(reduce.matches?0:Math.round(Math.sin(t/250)*3)))
  p.fillStyle='#271934';p.fillRect(-11,-11,22,25);p.fillRect(-4,14,8,4)
  p.fillStyle='#ffdc5c';p.fillRect(-9,-9,18,21);p.fillRect(-2,12,4,3)
  p.fillStyle='#4e2845';p.font='bold 17px monospace';p.fillText(tag?'!':'?',0,8)
 }
 p.restore()
}
function scenery(t){
 const p=ctx,index=quote(0),q=quote()
 p.fillStyle='#151221';p.fillRect(611,110,218,76)
 p.font='17px pixel,sans-serif'
 ;[[index,'上证指数'],[q,stocks[s.stock].name]].forEach(([item,label],i)=>{
   p.fillStyle=item.change>=0?'#ff626c':'#6ae8a3'
   p.fillText(label+'  '+item.price.toFixed(2)+'  '+(item.open?signed(item.change)+'%':marketClosed()?'休市':'停牌'),621,130+i*24,199)
 })
 p.fillStyle='#ffe7a9';p.fillText(dateStr(date())+(marketClosed()?'   休市':'   交易日 '+days()),621,178)
 for(let i=0;i<26;i++){
  const u=(t/900+i*.381)%1
  p.fillStyle='#ccffffaa';p.fillRect(778+Math.sin(i*9)*u*48,480-47*Math.sin(Math.PI*u)+30*u,3,5)
 }
 for(let i=0;i<64;i++){
  const x=(i*127+t/39)%1536,y=(i*71+t/51+Math.sin(t/400+i)*9)%1024
  p.fillStyle=['#fed6dd','#ffb7d5','#ecff8d'][i%3];p.fillRect(x,y,5,3)
 }
 if(raining()){
  p.fillStyle='#16275d44';p.fillRect(0,0,1536,1024)
  p.fillStyle='#d3efffaa'
  for(let k=0;k<280;k++)p.fillRect((k*227+1536-t*.09%1536)%1536,(k*11+t*.5)%1024,1.5,11)
 }
}
function townLoop(t){
 if(!outdoors()){frame=0;return}
 const dt=Math.min(.05,Math.max(0,(t-lastFrame)/1000));lastFrame=t
 if(modal.open){held.clear();stick=null;walking=false;requestAnimationFrame(townLoop);return}
 else{
  for(const o of people){
   const x=o.x
   if(!reduce.matches&&o!==destination&&distance(o,local())>120){
    o.x+=Math.max(-dt*27,Math.min(dt*27,o.base+Math.sin(t/3600+o.i*5)*36-o.x))
   }
   o.walk=Math.abs(o.x-x)>.06
   o.dir=o.walk?Math.sign(o.x-x):0
  }
  move(dt);camera()
 }
 const v=view,p=ctx,k=v.dpr*v.z
 p.setTransform(k,0,0,k,-Math.round(v.x*k),-Math.round(v.y*k))
 p.imageSmoothingEnabled=false
 if(block.naturalWidth){
  p.drawImage(block,0,0,1536,1024)
  scenery(reduce.matches?0:t)
  const a=local(),goal=mission()[2]
  if(route.length){
   const [x,y]=route.at(-1)
   p.strokeStyle='#fff59f';p.lineWidth=3;p.setLineDash([6,5]);p.beginPath();p.moveTo(a.x,a.y)
   for(const [rx,ry] of route)p.lineTo(rx,ry)
   p.stroke();p.setLineDash([]);p.beginPath();p.ellipse(x,y,12,6,0,0,Math.PI*2);p.stroke()
  }
  for(const o of places){
   const active=o.id===goal||hoverTarget===o
   const x=o.x,y=o.y-14+Math.round(reduce.matches?0:Math.sin(t/380)*3)
   p.fillStyle=active?'#ffcd37':'#fffae0'
   p.strokeStyle='#372039';p.lineWidth=3;p.beginPath();p.moveTo(x-12,y-19);p.lineTo(x+12,y-19);p.lineTo(x,y-5);p.closePath();p.fill();p.stroke()
  }
  parkedCar(p,t)
  const group=[...people,a].sort((x,y)=>x.y-y.y)
  group.forEach(o=>drawPerson(p,o,t))
  group.forEach(o=>nameplate(o,t,goal))
  drawStick(p)
 }
 requestAnimationFrame(townLoop)
}

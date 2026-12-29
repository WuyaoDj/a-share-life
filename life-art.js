'use strict'
// World-space detail, with the same clock, camera and depth order as the player.
const seasonIndex=d=>Math.floor((Math.floor(d/100)%100)%12/3)
const seasonName=()=>['冬','春','夏','秋'][seasonIndex(date())]
function cityWeather(){
 const winter=seasonIndex(date())===0
 if(winter&&(dayNumber()%6===2||raining()))return '飘雪'
 if(raining()||dayNumber()%9===4)return '雨'
 const m=minuteOfDay()
 return m<330||m>=1140?'夜色':m<435?'晨雾':m>=990?'晚霞':'晴'
}
function dayLight(){
 const m=minuteOfDay()
 return Math.min(1,Math.max(0,(m-300)/135),Math.max(0,(1155-m)/145))
}
function drawBrolly(p,x,y,color){
 const [b]=brushes(p)
 p.save();p.translate(x,y)
 b(9,-33,1,23,'#d0bfa4');b(-1,-36,2,5,inkHome)
 for(let i=0;i<7;i++){
  const w=Math.round(Math.sqrt(1-(1-i/7)**2)*16)
  b(-w,-35+i,w*2+2,1,inkHome);b(1-w,-35+i,2*w,1,color)
  b(2-Math.floor(w/2),-35+i,Math.max(1,w/3),1,'#ffecd457')
 }
 b(-15,-28,32,1,inkHome)
 p.restore()
}
function dayStreet(p,zone,t){
 const hour=minuteOfDay()/60,weather=cityWeather(),sun=dayLight(),year=Math.max(0,eraId(date()))
 p.save()
 const g=p.createLinearGradient(0,0,0,900)
 const night=1-sun
 g.addColorStop(0,'#0e123ce8');g.addColorStop(.58,'#142254b0');g.addColorStop(1,'#19163199')
 p.globalAlpha=night*.51;p.fillStyle=g;p.fillRect(0,0,1536,1024);p.globalAlpha=1
 if(weather==='晚霞'||weather==='晨雾'){
  const dusk=weather==='晚霞'
  p.globalCompositeOperation='screen'
  halo(p,dusk?245:1080,290,640,dusk?'#fba26c5b':'#98e7fe55',.66)
  for(let j=0;j<4;j++)halo(p,((j*547+t/180)%2036)-240,283+j*92,477,'#ffdaba29',.18)
  p.globalCompositeOperation='source-over'
 }
 if(night>0){
  p.globalCompositeOperation='screen'
  p.globalAlpha=night*.76
  for(const place of districts[zone].places){
   if(place.y>800||place.y<505){
    const street=place.y>800?place.y-146:place.y-93
    halo(p,place.x,street,126,'#ff984054',.87)
    halo(p,place.x,place.y,80,'#ffbb6445',.31)
   }
  }
 }
 if(night>0)for(const [x,y,cool] of streetLights[zone]){
  p.globalAlpha=.8*night;p.globalCompositeOperation='screen'
  halo(p,x,y,131,cool?'#62e4ff96':'#ffc56192');halo(p,x,y,30,'#ffda89db')
  halo(p,x,y,48,'#ffd391c2',.09)
 }
 p.restore()
 if(weather==='雨'||weather==='飘雪')for(let j=0;j<18;j++){
  const x=60+(j*339)%1400,y=(zone?505:391)+(j*17)%185
  if(!pass(x,y,zone))continue
  halo(p,x,y,38,j%3?'#f6c89458':'#7bb4e053',.12)
  if(weather==='雨'){
   p.strokeStyle='#ddedff6d';p.lineWidth=1
   const r=(j*7+t/85)%22
   p.beginPath();p.ellipse(x,y,r,r*.2,0,0,Math.PI*2);p.stroke()
  }
 }
 // Small silhouettes on the far pavement and occasional traffic on the opposite lane.
 const count=hour<6||hour>=22?2:hour<9||hour>=17&&hour<20?8:5
 for(let i=0;i<count;i++){
  const dir=i%2?1:-1,speed=30+(i*17)%51
  const progress=(i*293+t*speed/1000)%1756
  const x=dir===1?progress-110:1646-progress,y=(zone===0?407:zone===1?464:476)+(i%3)*7
  if(p===ctx&&zone===zoneId()&&Math.abs(local().x-x)<62&&Math.abs(local().y-y)<125)continue
  if(!pass(x,y,zone)||districts[zone].people.some(o=>Math.abs(o.x-x)<55&&Math.abs(o.y-y)<80))continue
  p.save();p.translate(Math.round(x),y);p.scale(.68,.68)
  const coat=['#936785','#596783','#3d766f','#a46a44','#a49779'][i%5]
  if(i%2){
   const styles=[[6,3,7],[2,0,3],[1,5,0],[4,2,1]][year]
   drawQiang(p,0,0,1.85,{coat:styles[i%3],cap:year>1&&i===3?10:8,eyes:13},t,dir,true,i===5)
  }else drawPerson(p,{x:0,y:0,i,dir,walk:true,color:coat,hair:i%3?'#40283d':'#554751'},t)
  if(weather==='雨'){p.scale(2.65,2.65);drawBrolly(p,0,0,i%2?'#405885':'#c5634a')}
  p.restore()
 }
 if(zone){
  const dir=(dayNumber()+zone)%2?1:-1,period=year<2?14500:9500
  const progress=(t+zone*3137)%period/period
  const id=year<2?1:(year===3?[5,6,3,5]:[2,3,2,1])[(Math.floor((t+zone*3137)/period)+dayNumber())%4]
  const x=dir>0?progress*2440-210:1740-progress*2440
  const y=vehicleStop.y>=600?districts[zone].road[0]:districts[zone].road[1]
  if(x>-130&&x<1666)drawMotor(p,id,x,y,2.36,dir,t,true,t>0)
 }else{
  const x=(t*.135+dayNumber()*61)%2450-100
  if(x<1560&&Math.abs(vehicleStop.y-590)>60)drawMotor(p,year===0?0:4,x,590,3.1,1,t,true,t>0)
 }
 if(zone===1&&t){
  const x=(t/33+500)%1750-100
  p.save();p.translate(x,956+2*Math.sin(t/410));p.scale(2,2)
  const [b,edge]=brushes(p)
  b(-48,5,44,1,'#fffadb80');b(-36,7,21,1,'#d7f4ff99')
  edge(-26,-4,53,8,'#9f374b');edge(-22,-12,42,9,'#ecd49b');edge(-14,-18,24,7,'#cc533f')
  for(let k=-18;k<19;k+=5)b(k,-10,3,4,night>.3?'#fff7b2':'#607990')
  halo(p,20,-6,10,'#ffcb7cbd');p.restore()
 }
}
function foregroundWeather(p,t){
 const snow=cityWeather()==='飘雪'
 const spring=seasonIndex(date())===1
 if(!snow&&!spring)return
 const {x,y,w,h}=view
 for(let i=0;i<(snow?115:36);i++){
  const a=(i*137+t*(snow?.04:.055)+Math.sin(t/770+i)*26-x*.15+w)%w
  const b=(i*223+t*(.038+i%5*.01)-y*.15+h)%h
  p.fillStyle=snow?'#f8fcffbb':i%2?'#ffc0d6d9':'#ffd3b6d9'
  p.fillRect(Math.floor(x+a),Math.floor(y+b),2+i%4,2+i%3)
 }
}
function streetMood(p,o,t){
 const l=s.life
 if(!l)return
 p.save();p.translate(o.x,o.y);p.scale(actorScale(o),actorScale(o))
 const [b]=brushes(p),a=Math.round(Math.sin(t/235)*3)
 if(l.mind<36||l.reaction?.delta<0){
  b(27,-72+a,4,10,'#7edcff');b(25,-66+a,8,6,'#54a4da');b(26,-66+a,2,3,'#d1faff')
 }else if(l.mind>=85||l.reaction?.delta>0){
  for(const [x,y] of [[35,-66+a],[-37,-47-a]]){
   b(x-2,y-7,4,14,'#ffce58');b(x-6,y-2,12,4,'#fff2a7')
  }
 }
 p.restore()
}
function personalSprite(p,id,x,y,t,scale=.64){
 const person=id==='kid'?{id:'kid',hair:'#523344',color:'#f6a637'}:
  id==='mom'?{id:'mom',hair:'#71595a',color:'#ab526a'}:here(id)
 if(!person)return
 p.save();p.translate(x,y);p.scale(scale,scale)
 drawPerson(p,{...person,x:0,y:0,dir:0,walk:false},t)
 p.restore()
}
// A waterfront panorama for the chapter hub and the exportable postcard.
function lifeSky(p,t,f=homeFrame()){
 drawHarbor(p,t,f.minute??minuteOfDay(),f.date)
 if(f.car)drawMotor(p,f.car,f.child?313:290,121,coachwork[f.car]?1.75:2,1,t)
 heroAt(p,{x:164,y:121,dir:1},t,f.age,.54,f.look||defaultLook)
 roomCat(p,130,122,t,f.hat)
 if(f.withId)personalSprite(p,f.withId,199,121,t)
 if(f.child)personalSprite(p,'kid',237,122,t,Math.min(.56,.32+Math.floor((f.date-f.child)/10000)*.015))
}
function storyPicture(p,f,t){
 const [b]=brushes(p)
 b(0,0,384,216,'#182333');dateBackdrop(p,f,t)
 b(0,139,384,77,'#201b34');b(19,148,346,1,'#b9906c')
 p.fillStyle='#ffe8ad';p.font='16px pixel,sans-serif';p.fillText(f.title,19,173,350)
 p.font='12px pixel,sans-serif';p.fillStyle='#e2bd9f';p.fillText(dateStr(f.date)+'   ·   '+f.age+' 岁',19,197)
}

function roomStrip(p,name,t){
 const hall=name==='上海证券营业部',shop=name==='生活商店',cafe=name==='紫藤咖啡馆'
 const [b,edge,glow,disc]=brushes(p)
 const classic=eraId(date())<2
 b(0,0,384,86,hall?'#25314b':cafe?'#493145':'#663636')
 const w=hall?144:102
 skylineView(p,120,4,w,54,dayLight()>.6?1:3,t,cityWeather()==='雨')
 for(let i=0;i<5;i++){
  b(0,60+i*6,384,6,i%2?'#72504c':'#815a4d')
  for(let j=0;j<7;j++)b(j*68+(i%2)*32,60+i*6,1,6,'#4e3b40')
 }
 for(const x of [8,279]){
  edge(x,8,96,52,'#382238')
  if(hall){
   for(let i=0;i<4;i++){
    for(let j=0;j<10;j++){
     b(x+6+j*8,15+10*i,5,3,(i+j+Math.floor(t/1400))%5<3?'#fc755d':'#56df9e')
    }
   }
  }else for(let j=0;j<3;j++){
   for(let i=0;i<11;i++){
    const y=20+j*15,h=4+(j*7+i*5)%8
    b(x+4+i*8,y-h,6,h,['#d17b53','#98b7a4','#dfb043','#f0c08f'][(i+j)%4])
    b(x+4+i*8,y-h+2,6,2,'#ffe1bc')
   }
   edge(x+1,21+j*15,94,4,'#bf7951')
  }
 }
 personalSprite(p,hall?'chen':shop?'landlord':cafe?'lin':'lan',282,64,t,.61)
 edge(218,47,169,30,hall?'#425571':'#884439')
 for(let i=0;i<7;i++)b(223+i*24,50,1,25,'#1b193659')
 edge(215,45,171,6,'#da955e')
 if(hall){
  for(const x of [8,61,316]){
   edge(x,55,44,12,'#353549')
   edge(x+19,41,6,14,'#bdb6b8')
   edge(x+2,21,40,31,classic?'#d8b892':'#354363')
   edge(x+5,24,34,24,'#132433')
   for(let i=0;i<9;i++)b(x+9+i*3,42-(i*7)%12,2,3+i%3,i%3?'#e55861':'#55d698')
  }
 }else{
  edge(37,53,10,26,'#2f2532');edge(9,50,67,6,'#c69065')
  for(const x of [29,53,242,328]){
   const y=x<80?50:45
   edge(x-6,y-8,12,8,cafe?'#fff2cc':'#96d3d1')
   b(x-7,y-8,14,2,'#fff3ce')
   if(!shop)for(let j=0;j<9;j++)b(x+Math.sin(j+t/284)*2,y-10-j*2,2,1,'#ffeed69e')
  }
 }
 heroAt(p,{x:183,y:78,dir:1},t,age())
 if(!hall)roomCat(p,98,74,t,journey().hat)
 for(const x of [48,130,254,338]){
  b(x,0,1,12,inkHome);disc(x,12,5,'#fbc875');b(x-7,10,15,3,'#3b2038')
  glow(x,15,36,hall?'#94edf980':'#ffa847aa')
 }
 b(0,0,384,3,inkHome);b(0,83,384,3,inkHome)
}

// Freeze the place and company of each date in the album, including old saves.
function dateBackdrop(p,f,t){
 const [b,edge,glow,disc]=brushes(p)
 if(f.scene===0){
  const block=streetArt[0]
  if(!block?.naturalWidth)return lifeSky(p,t,f)
  p.drawImage(block,855,152,681,285,0,0,384,139)
  b(0,0,384,139,'#47225244')
  for(const x of [60,319])glow(x,63,67,'#ffbd578c')
  heroAt(p,{x:164,y:127,dir:1,walk:true},t,f.age,.54,f.look||defaultLook)
  personalSprite(p,f.withId,212,127,t);roomCat(p,122,127,t,f.hat)
  for(let i=0;i<30;i++)b((i*53+t/65)%384,(i*163+t/51)%139,3,2,'#ffcec6ba')
 }else if(f.scene===1){
  b(0,0,384,139,'#4a2834')
  for(let i=0;i<30;i++)b(i*14,0,12,139,i%2?'#663b39':'#70403d')
  edge(86,0,211,86,'#bc7949')
  skylineView(p,91,0,201,79,3,t)
  for(const x of [135,190,245])b(x,0,4,81,'#63333b')
  b(85,38,213,4,'#613340')
  for(const x of [52,331]){
   b(x,0,2,48,inkHome)
   disc(x,48,16,inkHome);disc(x,48,14,'#c63535');disc(x,48,11,'#e85b36')
   for(let y=37;y<=58;y+=4)b(x-11,y,22,1,'#86383a82')
   b(x-6,31,13,4,inkHome);b(x-6,62,13,4,inkHome)
   b(x-1,66,3,12,'#ffb541');glow(x,48,65,'#ffd168b0')
  }
  b(0,95,384,44,'#a15a40')
  for(let i=0;i<4;i++)b(0,99+i*11,384,1,'#723541')
  heroAt(p,{x:134,y:113,dir:1},t,f.age,.54,f.look||defaultLook)
  personalSprite(p,f.withId,244,113,t,.68)
  edge(85,91,213,38,'#cc804d');b(87,93,209,4,'#ffb865');b(87,120,209,7,'#81473b')
  for(const x of [148,234]){
   edge(x-10,99,19,11,'#92cede');edge(x-14,96,27,6,'#fff2c0')
   b(x-11,97,21,3,'#ce7529');b(x-3,97,4,2,'#5f973e')
   for(let i=0;i<14;i++)b(x+3*Math.sin(i*.5+t/269),94-i,2,1,'#fff1d0a4')
   b(x+13,104,18,1,inkHome);b(x+13,106,18,1,inkHome)
  }
  glow(185,102,90,'#ffd58a42')
 }else if(f.scene===3){
  b(0,0,384,139,'#28213e')
  edge(104,7,176,84,'#745d77');skylineView(p,109,11,166,75,4,t)
  for(let i=0;i<5;i++){
   const x=((i*43+t/48)%160)
   for(let j=0;j<10;j++)b(112+x-j,20+i*6+j*.6,2,1,'#fffce4a2')
  }
  glow(194,63,114,'#9baffc6e')
  b(0,102,384,37,'#48344d')
  edge(67,65,252,60,'#533c66');edge(76,96,234,29,'#885573')
  heroAt(p,{x:151,y:118,dir:1},t,f.age,.54,f.look||defaultLook)
  personalSprite(p,f.withId,225,118,t,.65)
  roomCat(p,186,111,t,f.hat)
  edge(263,87,17,17,'#eb5352')
  for(let i=0;i<4;i++){
   b(264+i*4,89,2,14,'#fff4d1')
   disc(265+i*4,86-(i%2)*3,3,'#ffdc8c')
  }
 }else{
  lifeSky(p,t,f.scene===2?{...f,minute:1080}:f)
  if(f.tag==='married'){
   const x=184,y=41+Math.round(Math.sin(t/360)*3)
   for(const d of [-1,1])disc(x+d*5,y,6,'#ff6476')
   for(let i=0;i<12;i++)b(x-11+i,y+i,23-i*2,1,'#ff6476')
   glow(x,y,35,'#ff8b685c')
  }
 }
}

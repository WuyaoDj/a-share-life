'use strict'
// One 43-pixel figure for every adult. Clothes, hair and accessories carry identity.
const streetLooks={
 //                     coat  eyes      cloth highlights, base, shade, trim, pants       hair shadow, body, glint
 uncle:   [7,14,['#e18e58','#954435','#632635','#f6ae4a','#34314e'],['#83707b','#e1c4ab','#fff1cf']],
 k:       [4,13,['#d69beb','#813d9a','#452d6a','#f4b957','#402d53'],['#38213f','#643767','#b15c83']],
 wang:    [5,14,['#e48655','#a84237','#6b2337','#ffc74f','#353759'],['#24182d','#402b44','#75506a']],
 zhou:    [2,13,['#ffdb65','#f99c23','#a64d23','#ffecbb','#33476c'],['#3c2538','#573348','#88675a']],
 lin:     [1,13,['#72ebcb','#27867e','#165265','#bbfaf1','#334565'],['#1e233e','#30495f','#52718a']],
 rain:    [3,13,['#ffbf9e','#dc786d','#923b58','#ffe3ad','#51405b'],['#331d35','#603449','#ae615c']],
 lan:     [6,13,['#7ce0cc','#35988e','#1a5d75','#ffeab7','#2c4763'],['#301e31','#573744','#8e5557']],
 landlord:[7,12,['#eb9495','#a64c68','#6e365e','#ffde99','#432f4e'],['#48354a','#796071','#bda1a0']],
 captain: [5,13,['#74b5db','#2b619a','#1d365e','#ffce76','#25375c'],['#66586a','#bcadb1','#fff5d6']],
 analyst: [5,12,['#b99cdd','#7061a4','#433770','#ffdcb1','#3b3b60'],['#302336','#553442','#97615e']],
 chen:    [5,12,['#7494b8','#385d7e','#2a385b','#b43044','#293452'],['#272537','#403a54','#736684']],
 mom:     [3,13,['#e59785','#ab526a','#733553','#efb07a','#422b4b'],['#3c2b3b','#71595a','#caa798']],
 kid:     [1,13,null,['#32203a','#523344','#9e5d61']]
}
const citizens=Object.fromEntries(Object.entries(streetLooks).map(([role,[coat,eyes,fabric,locks]])=>
 [role,{role,coat,eyes,fabric,locks,cap:8}]))
const pedestrianStyles=[
 {coat:6,cap:8,eyes:13,locks:streetLooks.lan[3],role:'braid'},
 {coat:2,cap:10,eyes:13,locks:streetLooks.lin[3]},
 {coat:3,cap:9,eyes:13,locks:streetLooks.uncle[3]},
 {coat:1,cap:8,eyes:13,locks:streetLooks.k[3],role:'braid'},
 {coat:5,cap:8,eyes:12,locks:streetLooks.chen[3]},
 {coat:4,cap:8,eyes:13,locks:streetLooks.wang[3]},
 {coat:7,cap:8,eyes:13,locks:streetLooks.mom[3],role:'braid'}
]
function citizenDetails(p,look,t,side,back,walk,bob){
 const [b,edge]=brushes(p),id=look.role
 const ink='#19162c',gold='#ffcb61',white='#fff4d5',x=side?3:0
 if(['k','rain','lan','landlord','analyst','mom','braid'].includes(id)){
  const [shadow,hair,light]=look.locks
  if(!side&&!back){
   b(-9,-34,2,12,ink);b(-8,-34,2,11,hair);b(-7,-25,1,4,shadow)
   b(8,-34,2,12,ink);b(8,-33,1,10,hair)
   b(-6,-36,3,3,hair);b(-5,-34,1,2,shadow)
  }
  if(id==='landlord'||id==='mom'){
   edge(side?-10:-4,-45,9,6,hair);b(side?-8:-3,-44,5,1,light);b(side?-9:-4,-41,7,1,gold)
  }else if(id!=='lan'){
   const dx=side?-11:-9,dy=walk?Math.round(Math.sin(t*.016)):0
   edge(dx,-32,4,12+dy,shadow);b(dx+1,-32,2,9+dy,hair);b(dx+1,-31,1,5,light)
   if(back){b(-6,-32,13,9,hair);b(-5,-25,11,4,shadow);b(-2,-26,4,3,hair)}
   if(id==='rain'||id==='k'){
    b(dx-1,-33,5,2,id==='rain'?'#ff6182':'#f490fa');b(dx+1,-35,2,5,gold)
   }
  }
 }
 if(id==='uncle'||id==='wang'||id==='captain'){
  if(!back){
   const beard=id==='wang'?'#492839':white
   b(x-3,-26,7,1,beard);b(x-4,-25,3,1,beard);b(x+2,-25,2,1,beard)
   b(x-4,-24,8,1,beard);b(x-2,-23,5,1,beard)
   b(x,-23,2,1,id==='wang'?'#281829':'#e0c5a1')
  }
  if(id==='wang'){
   b(-8,-37,17,2,'#aa2535');b(-8,-37,8,1,'#ff7856')
   if(!back)b(x,-37,2,2,gold)
   return
  }
  const captain=id==='captain'
  edge(-8,-44,16,9,captain?white:'#533149')
  b(-7,-43,12,1,captain?'#ffffff':'#946050')
  b(-8,-39,16,2,captain?'#234076':'#e0a356')
  edge(-11,-37,side?25:22,3,captain?'#334465':'#814039')
  if(captain){b(x-1,-41,3,3,gold);b(x,-40,1,1,ink)}
  else{
   b(-8,-36,13,1,'#d18447')
   const u=side?8:10
   b(u,-14,2,14+bob,ink);b(u,-12,1,11+bob,'#bf7543');edge(u-2,-15,5,4,gold)
   if(!back){b(x-3,-22,6,2,'#ef4431');b(x-1,-20,2,2,gold)}
  }
 }else if(id==='zhou'||id==='courier'){
  edge(-10,-40,20,6,'#f69a18');edge(-8,-43,16,6,'#ffbb24')
  b(-6,-43,11,1,'#ffe08a');b(-7,-41,6,2,'#fff4b5')
  b(-9,-38,18,2,'#ffda39');edge(-10,-36,side?24:20,3,'#f27a1b')
  b(-9,-36,17,1,white);b(-8,-34,3,3,'#f89622')
  if(!back){b(x,-41,3,4,white);b(x-1,-40,5,1,white)}
 }else if(id==='lan'){
  edge(-9,-43,18,7,white);edge(-11,-41,22,5,white)
  b(-9,-40,18,3,white);b(-7,-39,2,3,'#e7b389');b(5,-39,1,3,'#e7b389')
  b(-9,-36,18,2,'#d74e31');b(-9,-36,18,1,'#ffb243')
  if(!back){b(x-4,-18,side?6:8,8,white);b(x-2,-15,4,2,'#e49648')}
 }else if(id==='rain'&&!back){
  edge(x-5,-19,10,6,'#494258');b(x-4,-18,8,1,'#ddd5ba')
  edge(x-2,-18,5,5,'#599ab7');b(x-1,-17,1,1,white)
 }else if(id==='lin'){
  b(-9,-39,2,10,'#194767');b(-8,-41,3,2,'#55c9de')
  for(const u of side?[-6]:[-11,7]){edge(u,-32,5,7,'#229acc');b(u+1,-31,2,3,'#8bf7eb')}
 }else if(id==='analyst'&&!back){
  b(x+1,-21,1,5,gold);edge(x-1,-17,5,4,white)
 }
}

// Pedestrians share the actor renderer. Each district has one through lane.
let streetTraffic=null
function passers(t,dt){
 const zone=zoneId(),d=district(),hour=minuteOfDay()/60,year=Math.max(0,eraId(date()))
 const wet=cityWeather()==='雨',count=hour<6||hour>=22?2:hour<9||hour>=17&&hour<20?6:4
 const out=[],actors=[local(),...d.people],bayBox=vehicleBounds(vehicleStop)
 function room(x,y,half){
  let a=1
  // Only soften foreground traffic if it would cover a face or a parked car.
  for(const o of actors){
   const d=y-o.y
   if(d>=0&&d<106)a=Math.min(a,Math.max((Math.abs(o.x-x)-half+16)/40,(d-65)/41))
  }
  if(y>=bayBox.y&&y-bayBox.y<92)a=Math.min(a,(Math.abs(x-bayBox.x)-half-bayBox.half+35)/45)
  return .43+.57*Math.max(0,a)
 }
 for(let i=0;i<count;i++){
  const dir=i%2?1:-1,speed=42+(i*17)%24
  const progress=(i*293+t*speed/1000)%1756
  const x=dir===1?progress-110:1646-progress,y=[402,464,476][zone]+(i%3)*9
  if(x<view.x-65||x>view.x+view.w+65||y<view.y||y>view.y+view.h+130)continue
  const fade=room(x,y,wet?42:22)
  out.push({x,y,dir,walk:true,fade,look:pedestrianStyles[(i+year*2)%pedestrianStyles.length],
   rain:wet?(i%2?'#276880':'#bd5348'):null})
 }
 // Keep the same vehicle until it is fully off the street. A stop must
 // survive opening the map, walking the camera away and waiting several laps.
 const lane=zone?d.road[vehicleStop.y>=580?0:1]:578
 if(!zone&&Math.abs(vehicleStop.y-lane)<46){streetTraffic=null;return out}
 let v=streetTraffic
 if(!v||v.zone!==zone||v.y!==lane||(v.dir===1?v.x>1720:v.x< -184)){
  const lap=v?.zone===zone?v.lap+1:0
  const dir=zone&&(dayNumber()+zone+lap)%2===0?-1:1
  const models=year===3?[5,6,3,5]:[2,3,2,1]
  const motor=!zone?(year===0?0:4):year<2?1:models[(dayNumber()+lap)%4]
  const cruise=zone?(year<2?154:201):123
  v=streetTraffic={zone,lap,motor,dir,x:dir===1?-154:1690,y:lane,cruise,speed:cruise,wait:0,travelled:0}
 }
 advanceTraffic(v,actors[0],dt)
 const box=vehicleBounds(v,v.motor,true)
 if(box.right>view.x-20&&box.left<view.x+view.w+20&&v.y>view.y&&box.top<view.y+view.h)out.push(v)
 return out
}
function passingVehicle(p,v){
 const z=vehicleBounds(v,v.motor,true).z
 // Wheel phase is a function of distance: no spinning in place or jumping on restart.
 drawMotor(p,v.motor,v.x,v.y,z,v.dir,v.travelled*6,true,v.speed>0,v.braking)
}

// A nearby resident turns towards the player. Lines reflect facts already
// known on this street, never advance a quest or consume the gameplay RNG.
function streetLine(o){
 const a=local(),m=minuteOfDay(),weather=cityWeather()
 if(a.parcel?.to===o.id)return '我的包裹到了？'
 if(s.life.family.partner===o.id&&s.life.family.appointment===dayNumber())return m<1080?'晚上六点，别忘啦。':'来啦，等你好久了。'
 if(o.id==='uncle'&&a.stage===2)return '闻着就香！'
 if(o.id==='uncle'&&a.stage===6)return '来对答案啦？'
 if(o.id==='k'&&a.stage===4)return '又是爷叔说的？'
 const red=quote(0).change>0
 const lines={
  uncle:marketClosed()?'休市，陪我下盘棋？':a.stage===0?'小伙子，听个消息？':m<570?'茶泡好了，等开盘。':red?'指数红了，茶都甜了。':'慢慢来，茶别凉了。',
  k:m>=900?'我正写复盘呢。':'消息有出处吗？',
  wang:journey().duel&&!journey().duel.done?'上盘还没分胜负！':'来，五根 K 线定输赢！',
  zhou:weather==='雨'?'路滑，骑慢点啊。':a.parcel?'包裹别压着。':'手头有个急件。',
  lin:m>=1080?'最后一个报错了。':'一杯咖啡，续命。',
  rain:weather==='雨'?'进屋躲躲雨吧。':'今天的光真好。',
  lan:s.energy<40?'饿了吧？面刚出锅。':'葱油熬好了！',
  landlord:s.house?'新家住得惯吗？':'回来啦，饭吃过伐？',
  captain:weather==='雨'?'当心，甲板湿。':'开船喽！',
  analyst:'路演马上开始。',chen:marketClosed()?'休市也来看盘？':'来聊聊今天的盘？'
 }
 return lines[o.id]
}
let greeting=null
function greetNeighbor(p,t){
 const o=nearest?.role&&!route.length?nearest:null
 if(!o){greeting=null;return}
 if(greeting?.o!==o)greeting={o,start:t,line:streetLine(o)}
 const age=t-greeting.start
 if(age<320||age>3800||!greeting.line)return
 const z=Math.max(.85,1/view.z)
 const head=o.y-actorScale(o)*112
 const x0=(o.x-view.x)/z,y0=(head-view.y)/z-47
 const minY=local().y>720?145:75
 if(y0*z*view.z<minY)return
 p.save();p.translate(view.x,view.y);p.scale(z,z)
 p.font='15px pixel,sans-serif';p.textAlign='center'
 const w=p.measureText(greeting.line).width/2+11
 const x=Math.min(view.w/z-w-6,Math.max(w+6,x0)),y=y0
 p.globalAlpha=Math.min(1,(age-320)/180,(3800-age)/300)
 p.beginPath();p.roundRect(x-w,y-16,w*2,29,7)
 p.fillStyle='#fff1cc';p.strokeStyle='#39273a';p.lineWidth=2;p.fill();p.stroke()
 p.beginPath();p.moveTo(x0-5,y+12);p.lineTo(x0,y+19);p.lineTo(x0+5,y+12)
 p.fill();p.stroke()
 p.fillStyle='#271f33';p.fillText(greeting.line,x,y+4)
 p.restore()
}
function chatPortrait(c,o){
 const look=citizens[o.id]
 stageLoop(c,(p,t)=>{
  const [b,edge,glow]=brushes(p),night=dayLight()<.45
  b(0,0,92,92,night?'#202d52':'#5b8b99')
  for(let i=0;i<7;i++){
   const h=24+(i*37+o.i*9)%44
   b(i*15,92-h,14,h,night?'#171d36':'#41617b')
   for(let j=0;j<3;j++)b(i*15+3,96-h+7*j,3,3,night?'#ffce85':'#88b3b7')
  }
  glow(12,22,52,night?'#ffc56973':'#ffed9ba6')
  edge(-2,72,96,22,'#58435b')
  drawFigure(p,46,146,3,look,reduce.matches?0:t)
  return reduce.matches
 })
}

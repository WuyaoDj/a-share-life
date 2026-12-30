'use strict'
// One 43-pixel figure for every adult. Clothes, hair and accessories carry identity.
const streetLooks={
 qinshu:[6,13,['#f0fffc','#89d9ce','#306980','#fff5d4','#354568'],['#2d2342','#584056','#a86b71']],
 luyao:[1,12,['#b3a4ff','#704baf','#3c306c','#40fff6','#212947'],['#201c43','#514177','#9e85d7']],
 fangyuan:[5,12,['#dcf7cd','#4e937c','#225051','#ffb870','#353446'],['#1c192e','#353450','#656580']],
 atan:[7,13,['#ff8d55','#b53732','#712436','#ffe49e','#38354a'],['#211826','#4f2e2c','#8a5154']],
 bailu:[6,13,['#f8d6f3','#a16fbe','#5c3768','#fbce6a','#452f58'],['#241930','#4b2c4c','#9e5c73']],
 suwan:  [6,13,['#e1fff0','#75cfc0','#25757e','#ffcd78','#e2f6ee'],['#211836','#39304c','#6e6083']],
 yening: [5,14,['#fff6d8','#eadcd0','#ad8099','#693d8a','#373052'],['#221934','#412e52','#9d7598']],
 liman:  [6,13,['#ff7384','#c82f52','#761c48','#ffe4a1','#51223f'],['#421932','#852940','#e36857']],
 shenzhi:[6,13,['#f7fffe','#bce7ff','#579ace','#fff6cc','#efb998'],['#45283a','#744534','#bc7752']],
 tangyan:[1,13,['#887396','#37334b','#1a1832','#ff773b','#312f4a'],['#6d2530','#ce4b32','#ffac59']],
 mengqiu:[7,12,['#ffdb79','#cf8746','#864544','#fff3bb','#354367'],['#38253b','#623347','#a86157']],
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
// Clothing and hair use the same head and hip anchors as the walking figure.
function nightLook(p,look,t,side,back,walk){
 const [b,edge]=brushes(p),[dark,hair,shine]=look.locks,[hi,base,lo,trim]=look.fabric
 const gold='#ffd57c',ivory='#fff4d8',ink='#1b1832',skin='#ffca9c'
 const swing=walk?Math.round(Math.sin(t*.016)*2):0
 const x=side?3:0
 function flower(u,v,c){
  b(u-2,v-1,5,3,c);b(u-1,v-2,3,5,c);b(u,v,1,1,gold)
 }
 function skirt(start,end,radius){
  for(let v=start;v<=end;v++){
   const w=Math.round(5+(radius-5)*(v-start)/(end-start))-(side?1:0)
   b(-w-1,v,w*2+2,1,ink);b(-w,v,w*2,1,v===end?trim:base)
   if(v!==end){b(-w,v,2,1,lo);b(w-2,v,1,1,hi)}
  }
 }
 function locks(length){
  if(back){b(-7,-33,14,length,hair);b(-6,-34+length,12,2,dark)}
  for(const u of side?[-10]:[-10,7]){
   edge(u,-34,4,length,dark);b(u+1,-34,2,length-2,hair);b(u+1,-32,1,4,shine)
  }
 }
 switch(look.role){
  case 'suwan':{
   skirt(-16,-5,9)
   for(let i=-1;i<=1;i++)b(i*4,-14,1,8,hi)
   if(!back)for(let j=0;j<6;j++){
    b(x-5+j,-23+j,3,1,ivory)
    if(!side)b(3-j,-23+j,2,1,'#468e9b')
   }
   b(-6,-17,12,2,'#df7777');b(x-1,-17,3,2,gold)
   for(const u of side?[-9]:[-11,6]){
    edge(u,-19,6,11,hi);b(u+1,-11,4,2,base)
   }
   locks(15)
   const u=side?-6:0
   edge(u-5,-46,10,6,dark);b(u-3,-45,6,3,hair);b(u-2,-45,4,1,shine)
   b(u-6,-41,15,1,gold);flower(u+6,-39,'#fe8a97')
   b(u+8,-38,1,6,gold);b(u+8,-32,2,2,ivory)
   break
  }
  case 'yening':
   locks(10)
   b(-8,-39,15,3,hair);b(-7,-38,6,1,shine)
   for(let j=0;j<5;j++)b(-4-j,-37+j,6,1,hair)
   if(!back){
    b(x-2,-22,4,7,ink);b(x-1,-21,2,2,trim)
    b(-6,-15,12,1,trim);b(x,-15,2,1,gold)
    b(side?-5:-9,-26,2,3,gold)
   }
   edge(-12,-14,7,6,trim);b(-11,-15,5,1,gold);b(-9,-12,2,1,gold)
   break
  case 'liman':
   skirt(-16,-7,7)
   if(!back){
    for(const u of side?[-4]:[-8,5]){
     b(u,-22,3,4,skin);b(u,-18,3,1,gold)
    }
   }
   if(!back){
    b(x-4,-22,side?6:9,2,skin);b(x-2,-20,4,1,skin)
    b(x-3,-21,6,1,gold);b(x,-20,1,2,ivory)
    b(x-4,-18,8,1,hi);b(x-4,-17,8,1,base)
    b(side?6:-1,-25,3,1,'#c5274a')
    for(let j=0;j<5;j++)b(x+2-Math.floor(j/2),-13+j,1+j,1,lo)
   }
   locks(14)
   for(let j=0;j<4;j++){
    const u=-11+j%2
    b(u,-35+4*j,4,4,hair);b(u,-35+4*j,2,2,shine)
   }
   for(let j=0;j<5;j++)b(1+j,-38+j,4,1,hair)
   b(0,-38,5,1,shine);b(-8,-27,1,4,gold);b(-9,-23,3,2,ivory)
   if(!back){
    b(8,-18,2,7,ink);edge(6,-21,5,5,'#bed5ed');b(7,-20,2,1,ivory)
    b(8,-14,2,2,skin)
   }
   break
  case 'shenzhi':
   skirt(-16,-8,8)
   for(let j=-6;j<=6;j+=3)b(j,-12,1,4,ivory)
   b(-6,-16,12,2,hi)
   if(!back){
    for(const u of [-4,1])b(x+u,-22,3,3,ivory)
    b(x-2,-20,4,2,'#5499bf');b(x,-20,1,2,gold)
   }
   locks(9)
   for(const u of side?[-10]:[-10,7]){
    for(let j=0;j<5;j++)edge(u+j%2,-28+j*2,4,4,hair)
    b(u,-18,5,2,base);b(u+1,-16,2,2,dark)
   }
   flower(side?-6:7,-35,ivory)
   if(!back){
    b(-9,-16,2,6,'#498666');flower(-10,-17,'#fca5ae');flower(-7,-16,ivory)
   }
   break
  case 'tangyan':{
   const u=-12+swing
   edge(u,-39,6,12,hair);b(u+1,-38,2,7,shine);b(u-1,-30,4,5,dark)
   b(-10,-39,3,4,trim);b(u,-32,2,4,hair);b(u-1,-26,2,1,shine)
   edge(-8,-40,16,5,ink)
   for(const v of [-6,1]){b(v,-39,5,3,'#438ca3');b(v,-39,3,1,'#c6fff9')}
   b(-6,-15,12,2,trim);b(-1,-15,3,2,ivory);b(0,-15,1,1,ink)
   if(!back){
    b(x-2,-22,4,7,ink);b(x-1,-19,2,3,trim)
    for(let j=0;j<4;j++)b(x-4+j,-22+j,2,2,hi)
    b(-10,-19,4,2,trim)
   }
   break
  }
  case 'mengqiu':
   locks(11)
   edge(-11,-41,19,6,'#ad463d');edge(-8,-43,14,4,'#cd5b42')
   b(-7,-42,10,3,'#d96c47');b(-6,-42,5,1,'#ffab74');b(-3,-44,2,2,ink)
   b(-8,-37,15,2,'#843438');b(-6,-23,12,2,'#387f7b')
   if(!back){
    b(-5,-21,3,7,'#5fb299')
    edge(x-3,-18,9,8,'#f7dbab');b(x-2,-17,1,6,'#b47455')
    b(x,-16,4,1,'#63414a');b(x,-14,3,1,'#b47455')
   }
   break
 }
}
function citizenDetails(p,look,t,side,back,walk,bob){
 const [b,edge]=brushes(p),id=look.role
 const ink='#19162c',gold='#ffcb61',white='#fff4d5',x=side?3:0
 if(['suwan','yening','liman','shenzhi','tangyan','mengqiu'].includes(id))return nightLook(p,look,t,side,back,walk)
 if(['k','rain','lan','landlord','analyst','mom','braid','qinshu','bailu','fangyuan'].includes(id)){
  const [shadow,hair,light]=look.locks
  if(!side&&!back){
   b(-9,-34,2,12,ink);b(-8,-34,2,11,hair);b(-7,-25,1,4,shadow)
   b(8,-34,2,12,ink);b(8,-33,1,10,hair)
   b(-6,-36,3,3,hair);b(-5,-34,1,2,shadow)
  }
  if(id==='landlord'||id==='mom'||id==='bailu'||id==='qinshu'){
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
 if(id==='bailu'){
  b(-9,-40,16,1,gold);edge(-10,-42,5,5,'#eb86b4');b(-9,-38,1,6,gold)
 }else if(id==='qinshu'){
  edge(-10,-38,20,4,white);b(-8,-37,16,1,'#6fd3ca')
 }else if(id==='luyao'){
  edge(-9,-42,18,4,'#302553')
  for(const u of side?[-6]:[-11,7]){edge(u,-33,5,8,'#523476');b(u+1,-31,3,3,'#56f4d8')}
 }else if(id==='atan'){
  edge(-10,-40,20,5,'#dd5542');b(-8,-39,15,1,gold)
  if(!back){edge(x-5,-21,10,11,'#352a3b');b(x-3,-16,6,1,'#ffad57');b(x-3,-26,7,1,'#59283a')}
 }else if(id==='fangyuan'&&!back){
  edge(x-4,-19,9,8,'#f6bf71')
  for(const u of [0,1,2]){b(x-2+u*2,-18,1,6,'#ae6840');b(x-3,-18+u*2,7,1,'#ae6840')}
  b(x,-16,2,2,ink);b(x-2,-18,2,2,white)
 }else if(id==='uncle'||id==='wang'||id==='captain'){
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
 const wet=cityWeather()==='雨',count=zone===3?Number(hour>=18||hour<2):hour<6||hour>=22?2:hour<9||hour>=17&&hour<20?6:4
 const out=[],actors=[local(),...d.people],bayBox=vehicleBounds(carHere()?vehicleStop:{x:-1000,y:0})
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
  const progress=(i*293+t*speed/1000)%2920
  const x=dir===1?progress-110:2810-progress,y=d.avenue-78+(i%3)*9
  if(x<view.x-65||x>view.x+view.w+65||y<view.y||y>view.y+view.h+130)continue
  const fade=room(x,y,wet?42:22)
  out.push({x,y,dir,walk:true,fade,look:pedestrianStyles[(i+year*2)%pedestrianStyles.length],
   rain:wet?(i%2?'#276880':'#bd5348'):null})
 }
 // Keep the same vehicle until it is fully off the street. A stop must
 // survive opening the map, walking the camera away and waiting several laps.
 const offset=carHere()&&vehicleStop.y>=d.avenue?-27:27
 const lane=d.avenue+offset
 if(carHere()&&Math.abs(vehicleStop.y-lane)<46){streetTraffic=null;return out}
 let v=streetTraffic
 if(!v||v.zone!==zone||v.offset!==offset||(v.dir===1?v.x>worldWidth+184:v.x< -184)){
  const lap=v?.zone===zone?v.lap+1:0
  const dir=zone&&(dayNumber()+zone+lap)%2===0?-1:1
  const models=year===3?[5,6,3,5]:[2,3,2,1]
  const motor=!zone?(year===0?0:4):year<2?1:models[(dayNumber()+lap)%4]
  const cruise=zone?(year<2?154:201):123
  v=streetTraffic={zone,lap,motor,dir,x:dir===1?-154:worldWidth+154,y:lane,offset,cruise,speed:cruise,wait:0,travelled:0}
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
  qinshu:'进来歇歇脚吧。',luyao:'今天冲个新纪录？',fangyuan:'看看这步棋。',atan:'刚烤好，趁热吃！',bailu:'来杯新茶？',
  suwan:weather==='雨'?'别让水袖沾了雨。':'听得见我的笛声吗？',
  yening:m>=1080?'今晚有场小秀。':'你喜欢哪块布？',
  liman:m>=1080?'给你留了首慢歌。':'我在找一段旋律。',
  shenzhi:weather==='雨'?'花也在喝水呢。':'闻闻，今天的栀子。',
  tangyan:s.car?'让我听听车声。':'骑车去吹吹风？',
  mengqiu:m>=1080?'霓虹倒影真好看。':'先别动，借我画两笔。',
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
 const minY=local().y>1280?145:75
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

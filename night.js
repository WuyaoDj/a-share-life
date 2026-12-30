'use strict'
const neonColors=['#ff70ae','#66e7ee','#c093ff','#64ecb3','#ffd571','#ff9464','#eee2a1','#81bdff','#ffb965']
// Price, minutes, mood, energy, health, satiety.
const nightMenu={
 karaoke:[['迷你包厢',88,60,15],['欢唱大包厢',388,90,25],['江景至尊厅',8888,120,50]],
 spa:[['普通洗浴',38,30,4,15],['桑拿汗蒸',68,40,12,20],['足底按摩',128,60,10,35],['全身推拿',298,90,12,50,8],['私人汤池',6888,150,45,80,15]],
 lounge:[['吧台特调',38,30,8],['听驻唱',158,60,18],['请全场喝一杯',188888,90,75]],
 chess:[['街坊象棋局',12,30,6],['茶室棋友会',68,60,15]],
 grill:[['葱香烤串',16,20,4,4,0,25],['蒜蓉小龙虾',98,40,12,12,0,55],['请大家吃夜宵',688,50,30,16,0,80]],
 suite:[['经济客房小憩',168,90,10,45],['江景套房午休',2888,120,30,75,4],['总统套房休憩',68888,180,60,100,10]],
 salon:[['露台下午茶',388,45,20,12,0,15],['私人晚宴',16888,90,50,22,0,60]]
}
const netSeats=[
 ['普通区',3,5,'普通电脑 · 塑料椅'],
 ['电竞区',8,10,'电竞电脑 · 电竞椅'],
 ['VIP包间',25,18,'双屏电脑 · 沙发'],
 ['至尊包间',88,30,'豪华电脑 · 按摩椅 · 专属服务']
]
function nightVenue(id){
 const o=here(id)
 if(!nearVenue(o))return
 streaming=false
 const host=here(o.host)
 const net=id==='net'
 const resume=net&&s.seat
 const rows=id==='boutique'?[btn('tailor','挑选衣服 · 试穿','primary')]:
 resume?[btn('pc:desktop','继续上机 · '+seatLabel(),'primary')]:
 net?netSeats.map(([name,price,gain,detail],i)=>
  row('night:net:'+i,name+' · 心情 +'+gain+' / 小时',detail,priceTag(price),s.cash<price)
 ):nightMenu[id].map(([name,cost,minutes,...effects],i)=>{
  const desc=effects.map((v,j)=>v?['心情','精力','健康','饱腹'][j]+' +'+v:'').filter(Boolean)
  return row('night:'+id+':'+i,name,minutes+' 分钟 · '+desc.join('　'),priceTag(cost),s.cash<cost)
 })
 show(o.name,ribbon(net&&!resume?'预付一小时 · 下机保留余时':'不夜城 · '+clockLabel(),'现金 '+priceTag(s.cash))+
  '<button class="venueHost" data-act="visit:'+host.id+'"><canvas id="venueArt" width="384" height="100"></canvas>'+
  '<span><b>'+host.name+'</b>　'+host.role+'<em>聊一聊 ›</em></span></button>'+rows.join('')+
  btn('guide','查看街区地图'))
 stageLoop($('venueArt'),(p,t)=>{
  paintVenue(p,id,resume?resume.tier:0,reduce.matches?0:t)
  return reduce.matches
 })
}
function nearVenue(o){
 return o?.zone===3&&outdoors()&&zoneId()===3&&distance(local(),o)<110
}
function nightOrder(id,i){
 if(!nearVenue(here(id))||s.event!==null||s.ended)return
 if(id==='net'){
  const error=rentSeat(i)
  if(error)return toast(error)
  render();return computerView('desktop')
 }
 const item=nightMenu[id]?.[i]
 if(!item)return
 const [name,price,minutes,mood,energy=0,health=0,food=0]=item
 if(s.cash<price)return toast('现金不足')
 spend(price);feed(food);adjust(energy,health,mood)
 log('生活',here(id).name+' · '+name+'，花费 '+priceTag(price)+'。')
 elapseGame(minutes*minuteMs)
 finish(name+' · '+minutes+' 分钟')
}
function rentSeat(i){
 const seat=netSeats[i]
 if(!seat||s.seat)return '已有机时或机位无效'
 const [name,price]=seat
 if(s.cash<price)return '现金不足'
 spend(price)
 s.seat={tier:i,used:0}
 log('生活','极速网吧 · '+name+' 上机一小时，花费 '+priceTag(price)+'。')
}
const seatHour=3600000
function useSeat(ms){
 const a=s.seat,gain=netSeats[a.tier][2],before=a.used
 a.used=Math.min(seatHour,before+ms)
 const delta=Math.floor(a.used*gain/seatHour)-Math.floor(before*gain/seatHour)
 if(delta)adjust(0,0,delta)
 if(a.used===seatHour)delete s.seat
}
function updateSeat(ms){
 if(!s.seat||!nearVenue(here('net')))return
 useSeat(ms)
 if(!s.seat){
  streaming=false
  render();nightVenue('net');toast('本次机时已用完，可重新选座。')
 }else $('netTime').textContent=seatLabel()
}
function seatLabel(){
 return netSeats[s.seat.tier][0]+' · 余 '+Math.ceil((seatHour-s.seat.used)/minuteMs)+' 分钟 · 心情 '+s.mood
}
function paintVenue(p,id,tier=0,t=0){
 const [b,edge,glow,dot]=brushes(p),c=neonColors[districts[3].places.indexOf(here(id))]
 b(0,0,384,100,'#161934')
 for(let i=0;i<32;i++)b(i*12,6,9,64,i%2?'#372849':'#302646')
 for(let i=0;i<6;i++)b(0,65+i*6,384,5,'#654153')
 for(let x=24;x<384;x+=56){b(x,0,1,12,'#d8b071');dot(x,12,4,c);glow(x,12,30,c+'99')}
 if(id==='net'){
  const count=[5,4,2,1][tier]
  for(let i=0;i<count;i++){
   const x=192+(i-(count-1)*.5)*[74,86,124,0][tier],w=[44,56,46,116][tier]
   edge(x-w*.8,57,w*1.6,20,'#945558')
   for(const u of tier===2?[x-24,x+24]:[x]){
    b(u-3,46,6,12,'#d1b98b');edge(u-w/2,23,w,32,tier?'#101329':'#e6c697')
    edge(u-w/2+3,26,w-6,25,'#14415d')
    for(let j=0;j<6;j++)b(u-w/2+7,30+j*3,6+(j*7)%(w-17),1,j%2?c:'#ffa9bd')
   }
   edge(x-15,58,30,4,'#d9b997')
   const r=[10,14,25,31][tier]
   edge(x-r,65,r*2,29,['#8388a5','#ed5e71','#86436c','#d4a464'][tier])
   edge(x-r+3,68,r*2-6,21,'#352444')
   if(tier)for(const k of [-1,1])edge(x+k*r-3,75,7,16,'#b46658')
  }
  // Leave the right-hand end of the counter for the attendant.
  edge(308,24,76,74,'#25253d');edge(312,35,72,58,'#3c4766')
 }else{
  edge(100,15,184,36,'#151631',c)
  p.fillStyle=c;p.font='bold 17px pixel,sans-serif';p.textAlign='center';p.fillText(here(id).name,192,39)
  if(id==='spa'){
   edge(76,59,232,34,'#498a97');edge(81,62,222,26,'#75dace')
   for(let i=0;i<25;i++)b(84+i*47%194,65+i*17%20,14,2,'#a4ffec')
  }else{
   edge(68,57,248,28,id==='suite'?'#f8dcba':'#9c485d')
   for(let i=0;i<5;i++)edge(72+i*49,60,44,16,id==='suite'?'#fff6de':'#dc7868')
   if(id!=='suite'){edge(116,75,152,19,'#603c47');edge(110,71,164,8,'#ea9c67')}
  }
  if(id==='boutique'){
   edge(88,45,185,5,'#e3b073')
   for(let j=0;j<5;j++)stamp(p,'shirt',93+36*j,50,2,{t:neonColors[j]})
  }else if(id==='chess'){
   edge(143,58,96,36,'#de9b5e')
   for(let i=0;i<9;i++){b(151+i*10,60,1,32,'#804337');b(151,60+i*4,81,1,'#804337')}
   for(let i=0;i<7;i++)dot(161+10*i,64+4*(i*3%7),3,i%2?'#fff4db':'#201932')
  }else if(id==='grill'){
   edge(105,63,174,23,'#282434')
   for(let i=0;i<10;i++){
    const u=115+16*i
    b(u,58,2,35,'#ffcf87')
    for(let j=0;j<3;j++)edge(u-4,63+j*6,10,6,j===1?'#ffa54a':'#c9583d')
   }
  }else if(id==='lounge'||id==='karaoke'){
   for(let j=0;j<12;j++)b(123+j*12,43-(j*7%11),6,2+j*7%11,c)
  }else if(id==='salon')stamp(p,'coffee',176,48,2)
 }
 const x={karaoke:48,spa:340,lounge:332,net:346,chess:50,grill:331,boutique:48,suite:339,salon:50}[id]
 b(x-19,91,38,4,'#21182f88')
 personalSprite(p,here(id).host,x,94,t,.9)
 if(t%3000>0&&t%3000<1500){
  glow(x,10,10,c+'77')
  for(let i=-1;i<=1;i++)b(x+i*5-1,8,3,3,'#fff5ce')

 }
}

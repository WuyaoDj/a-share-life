'use strict'
// Wardrobe purchases count as expenses. Photos keep a separate outfit snapshot.
const threads=[
 // Name, slot, ticket price, description, fabric (light, midtone, shade, trim, trousers)
 ['晴空夹克','coat',0,'刚来上海那天穿的，口袋里还有一张车票。','#86e7fa','#329bd7','#275689','#fff1cc','#364467'],
 ['橘子卫衣','coat',168,'宽松连帽衫，胸前绣着一只小橘猫。','#ffcd70','#f88939','#b34436','#fff2cd','#33435d'],
 ['绿茵校队','coat',268,'拼袖棒球衫，背号 08。','#73dbb5','#258882','#184861','#ffefcd','#364776'],
 ['弄堂侦探','coat',580,'双排扣长风衣，腰带里藏着一张小纸条。','#ffdf9b','#cf8d50','#884439','#732f39','#49394b'],
 ['晚风骑士','coat',880,'机车皮衣、银拉链，还有一条会飘的红围巾。','#8096ab','#3b4761','#252236','#fc4744','#374866'],
 ['陆家嘴精英','coat',1680,'修身三件套，配酒红领带和漆皮鞋。','#6477a0','#34446c','#222543','#b52b4c','#313655'],
 ['江南月白','coat',2180,'月白色长衫，青瓷盘扣，墨色云纹。','#fffce5','#c5e0df','#7194ac','#186278','#245269'],
 ['开门红','coat',3888,'绛红唐装，金线滚边，背后一枚如意结。','#ff9e68','#cd3847','#812442','#ffe17b','#402e48'],
 ['自然黑发','cap',0,'吹一吹弄堂里的晚风。'],
 ['旧报童帽','cap',88,'焦糖色软呢，侧面一粒铜扣。','#ffcf89','#b87346','#703b33'],
 ['海盐球帽','cap',128,'藏蓝帽檐，一颗柠檬黄小星星。','#88beeb','#365787','#263458'],
 ['草莓毛帽','cap',258,'粗针织的翻边，头顶一颗绒球。','#ffad8c','#e44b56','#982e52'],
 ['金丝边镜','eyes',0,'细镜框，镜片上有一点天光。'],
 ['摘下眼镜','eyes',0,'换上隐形眼镜，轻装出门。'],
 ['外滩墨镜','eyes',188,'就算今天跌停，也没人看得见你的眼神。']
]
const slots={coat:'套装',cap:'帽子',eyes:'眼镜'}
const defaultLook={coat:0,cap:8,eyes:12}
function dresser(){
 return s.life.dresser??={...defaultLook,owned:[0,8,12,13]}
}
function wearing(){
 if(!s.life)return defaultLook
 const {coat,cap,eyes}=dresser()
 return {coat,cap,eyes}
}
function dressUp(id){
 const item=threads[id]
 if(!Number.isInteger(id)||!item||s.ended)return false
 const d=dresser(),[name,slot,tag]=item,price=priceToday(tag)
 if(d[slot]===id)return false
 if(!d.owned.includes(id)){
  if(s.cash<price)return false
  spend(price);d.owned.push(id);adjust(0,0,4)
  log('生活','梧桐裁缝铺 · '+name+'，花了 '+priceTag(price)+'，心情 +4。')
 }
 d[slot]=id
 if(item[2]&&!s.photos?.some(p=>p.tag==='firstSuit'))memory('第一件新衣','穿着'+name+'在橱窗前多站了一会儿。','firstSuit','look')
 return true
}

// 32 × 46 native pixel rig. The feet are the origin in every pose.
// Draw integer pixels before scaling so collars and glasses stay sharp on small screens.
function drawFigure(p,x,y,z,look,t,dir=0,walk=false,older=false,rain=null){
 const {coat,cap,eyes}=look
 const [hi,base,lo,trim,pants]=look.fabric||threads[coat].slice(4)
 const side=Math.abs(dir)===1,back=dir===2,ink='#181833',skin='#ffcf99',shade='#db795e',milk='#fff4d9'
 const [dark,hair,shine]=look.locks||(older?['#504969','#8f8c9f','#d4ccd0']:['#262442','#383852','#626484'])
 const stride=walk?Math.sin(t*.016):0,bob=walk?Math.round(Math.abs(stride)*1.6):Number(t>0&&Math.cos(t*.003)>.55)
 const long=coat===3||coat===6,zip=side?3:0
 const r=(u,v,w,h,c)=>{p.fillStyle=c;p.fillRect(u,v,w,h)}
 p.save();p.translate(Math.round(x),Math.round(y));p.scale(dir===-1?-z:z,z)
 // The foot stays on the ground through the support half of a stride.
 function leg(i){
  const lift=walk?Math.max(0,Math.cos(t*.016)*i):0,h=Math.round(lift*3)
  const hip=side?i-3:i>0?0:-6
  const ankle=side?Math.round(i*stride*5)-3+i:hip
  const knee=Math.round((hip+ankle)/2+(side?lift*2:0))
  const top=-13-bob,bottom=-4-h
  for(let v=top;v<=bottom;v++){
   const k=(v-top)/(bottom-top),u=Math.round(k<.5?hip+2*k*(knee-hip):knee+(2*k-1)*(ankle-knee))
   r(u,v,6,1,ink);r(u+1,v,4,1,side&&i>0?'#2d3047':pants)
   if(v<bottom-1)r(u+1,v,1,1,'#ffffff26')
   if(k>.57&&k<.74)r(u+2,v,2,1,'#11133366')
  }
  const k=ankle+(side?0:i<0?-1:0)
  r(k,-4-h,6,4,ink);r(k+(back?0:1),-3-h,6,3,ink)
  r(k+1,-3-h,4,1,coat===5?'#7a4f46':lo)
  r(k+1,-2-h,5,1,coat===5?'#c89167':milk)
  if(!back&&coat!==5)r(k+4,-3-h,1,1,milk)
 }
 leg(1);leg(-1)
 p.translate(0,-bob)
 if(coat===4){
  const u=side?-10:-8,v=-22+Math.round(Math.sin(t*.008))
  r(u,-23,6,6,ink);r(u+1,-22,4,4,'#a21f3f')
  r(u-5,v,7,4,ink);r(u-4,v+1,6,2,trim)
 }
 function arm(i){
  // A continuous sleeve follows the elbow, with the near arm opposite the near leg.
  const shoulder=side?(i<0?-5:2):i<0?-9:4
  const cuff=shoulder+(side?-Math.round(i*stride*4):i)
  const end=-14-(side?Math.round(Math.abs(stride)*2):Math.round(i*stride))
  const fabric=coat===2?trim:base
  for(let v=-22;v<=end;v++){
   const k=(v+22)/(end+22)
   const u=Math.round(shoulder+(cuff-shoulder)*k+(side?-1:i)*Math.sin(k*Math.PI))
   r(u,v,5,1,ink)
   if(v===-22)continue
   r(u+1,v,3,1,v===end?(coat===7?trim:lo):fabric)
   if(v<end-1)r(u+1,v,v===-21?3:1,1,hi)
   if(v<end&&v>-20)r(u+3,v,1,1,'#25153033')
  }
  r(cuff,end+1,5,3,ink);r(cuff+1,end+3,3,1,ink)
  r(cuff+1,end+1,3,2,skin);r(cuff+1,end+2,1,1,shade)
  if(!side){r(i>0?4:-7,-22,3,2,fabric);r(i>0?4:-7,-22,3,1,hi)}
 }
 if(side)arm(1)
 const w=side?6:7,end=long?-7:-11
 r(-w,-23,w*2,23+end,ink);r(1-w,-22,w*2-2,21+end,base)
 r(1-w,-20,2,19+end,lo);r(w-2,-21,1,20+end,hi)
 r(1-w,end-2,w*2-2,1,coat===7?trim:lo)
 if(long){r(-w-1,-12,w*2+2,5,ink);r(-w,-12,2*w,4,base);r(-w,-9,2*w,1,lo)}
 if(back){
  if(coat===0||coat===3){
   r(-5,-22,10,10,ink);r(-4,-21,8,8,'#ad5031');r(-4,-21,8,4,'#ed9047');r(-1,-18,2,2,'#ffec94');r(-3,-15,6,1,'#f3ae64')
  }else if(coat===2){
   r(-4,-20,3,5,trim);r(-3,-19,1,3,base);r(0,-20,3,5,trim);r(1,-19,1,1,base);r(1,-17,1,1,base)
  }else if(coat===7){
   for(const i of [-1,1])for(const j of [-1,1])r(i*2-1,-18+2*j,3,1,trim)
   r(-1,-19,2,6,trim)
  }else{r(-5,-22,10,4,lo);r(-4,-22,8,3,coat===4?trim:hi)}
 }else{
  r(zip-2,-24,4,4,shade);r(zip-1,-23,3,3,skin)
  if(coat===0||coat===5||coat===4){
   r(zip-2,-21,side?3:5,8,milk)
   for(let j=0;j<3;j++){
    r(zip-4+j,-22+j,2,3,hi)
    if(!side)r(3-j,-22+j,2,3,lo)
   }
   if(coat===5){r(zip,-20,1,6,trim);r(zip-1,-20,3,1,trim);r(-5,-18,2,1,milk)}
   if(coat===4){r(-6,-23,12,3,trim);r(-5,-21,6,1,'#a21f3f');r(zip-2,-18,1,6,'#b8c7df')}
   if(!coat){r(-5,-16,2,1,hi);r(-5,-21,1,7,'#ad5031')}
  }else if(coat===1){
   r(-6,-23,12,3,lo);r(-5,-23,10,2,hi)
   r(zip-3,-18,5,4,trim);r(zip-3,-19,1,1,trim);r(zip+1,-19,1,1,trim)
   r(zip-2,-17,1,1,ink);r(zip,-17,1,1,ink)
  }else{
   r(zip,-21,1,long?12:8,coat===2?trim:lo)
   for(let j=-20;j<-12;j+=3){
    r(zip-2,j,coat===6||coat===7?4:1,1,trim)
    if(coat===3&&!side)r(zip+2,j,1,1,trim)
   }
   if(coat===3){r(-w+1,-15,w*2-2,2,lo);r(zip-1,-15,2,2,hi)}
   if(coat===6){r(-5,-11,3,1,trim);r(-4,-12,1,1,trim);r(-2,-10,3,1,trim)}
   if(coat===2)r(-5,-19,2,3,trim)
  }
 }
 if(side&&(coat===0||coat===3)){
  r(-9,-22,5,10,ink);r(-8,-21,3,8,'#ad5031');r(-8,-21,3,4,'#ec9752')
  r(-8,-16,1,2,'#ffd789')
 }
 if(coat===1&&back){
  r(-5,-22,10,5,lo);r(-4,-21,8,3,hi);r(-3,-17,6,1,lo)
  r(-5,-14,10,1,'#ffc067')
 }
 if(!side)arm(1)
 if(!rain)arm(-1)
 // Jaw, sideburns and separate front, profile and rear hair silhouettes.
 r(-7,-40,14,17,ink);r(-10,-37,20,10,ink);r(-9,-38,18,13,ink)
 r(-6,-41,11,2,ink);r(-5,-24,11,1,ink)
 r(-9,-36,18,9,dark);r(-7,-38,14,13,dark)
 r(-4,-40,8,2,dark);r(-8,-38,15,5,hair);r(-6,-39,12,4,hair)
 r(-10,-34,3,6,dark);r(-10,-36,3,5,hair)
 if(!back){
  const left=side?-2:-7
  r(left,-35,8-left,10,shade);r(left+1,-34,7-left,9,skin)
  r(side?-1:-4,-25,side?8:9,3,ink)
  r(side?0:-5,-26,side?8:11,2,shade);r(side?1:-4,-26,side?7:10,2,skin)
  if(side){r(8,-34,2,9,ink);r(8,-33,1,7,skin);r(9,-30,2,3,ink);r(9,-29,1,1,skin)}
  const ear=side?-4:-9
  r(ear,-30,3,4,shade);r(ear,-30,2,3,skin);r(ear+1,-29,1,2,shade)
  r(left-1,-34,2,5,dark)
  r(-8,-37,16,3,hair);r(-7,-35,4,3,dark);r(-4,-36,4,3,dark)
  r(-6,-33,2,2,dark);r(0,-36,3,2,dark);r(4,-36,4,2,dark);r(6,-35,3,2,dark)
  r(-5,-36,4,2,hair);r(1,-36,2,2,hair)
  const blink=t>0&&t%3900>3730
  if(eyes!==13)r(side?-1:-7,-31,side?12:16,1,ink)
  for(const u of side?[3]:[-6,2]){
   if(eyes!==13){
    r(u,-31,6,4,ink);r(u+1,-27,4,1,ink)
    r(u+1,-30,4,3,eyes===14?'#334269':'#ffdfb6')
    r(u+1,-30,2,1,eyes===14?'#6ac6e7':'#fffceb')
    r(u,-31,2,1,'#b27b41');r(u+1,-27,4,1,eyes===14?ink:'#7d4b43')
   }
   if(eyes!==14){
    r(u+(side?3:2),blink?-28:-30,2,blink?1:3,ink)
    if(!blink)r(u+(side?3:2),-30,1,1,'#fffaf3')
    r(u+2,-33,3,1,'#6d3839')
   }
   r(u,-26,2,1,'#f99474')
  }
  r(side?6:-1,-25,3,1,'#9d4643')
 }else{
  r(-8,-31,16,6,dark);r(-6,-27,12,3,dark)
  r(-7,-25,3,2,ink);r(3,-25,3,2,ink);r(-3,-23,6,1,shade)
  for(const u of [-7,-3,0,4])r(u,-34,2,4,hair)
 }
 r(-8,-37,3,1,shine);r(-6,-38,5,1,shine);r(-7,-36,2,1,shine)
 r(-3,-37,4,1,shine);r(5,-37,2,1,shine)
 r(-9,-35,2,1,shine);r(-7,-39,1,1,ink);r(-5,-40,3,1,shine)
 if(!back){
  r(-4,-35,2,3,hair);r(-3,-34,1,3,dark);r(0,-36,3,1,shine)
  r(2,-35,2,2,dark);r(3,-34,1,2,hair);r(5,-37,2,1,dark)
 }
 r(-5,-42,3,3,ink);r(-6,-43,2,1,ink);r(-4,-41,2,2,hair)
 r(-2,-41,4,2,hair);r(1,-42,3,1,ink);r(-11,-34,2,1,ink)
 if(cap!==8){
  const [,,,,bright,fabric,shadow]=threads[cap]
  r(-8,-41,16,7,ink);r(-10,-39,20,6,ink);r(-5,-42,10,6,ink)
  r(-9,-38,18,4,fabric);r(-7,-40,14,5,fabric);r(-4,-41,8,2,fabric)
  r(-7,-39,5,1,bright);r(-5,-40,3,1,bright)
  if(cap===11){
   r(-3,-45,6,4,ink);r(-2,-45,4,3,milk)
   r(-10,-36,20,3,bright);for(let i=-9;i<10;i+=3)r(i,-36,1,3,fabric)
  }else{
   r(-9,-35,18,1,shadow)
   if(!back){
    r(side?2:-7,-35,side?12:16,3,ink);r(side?3:-6,-35,side?10:14,2,shadow)
    r(side?4:-5,-35,6,1,bright);r(side?6:0,-39,2,3,'#ffdf7c')
   }
  }
 }
 if(look.role)citizenDetails(p,look,t,side,back,walk,bob)
 if(rain)drawBrolly(p,rain,[hi,base,lo])
 p.restore()
}

function fittingScene(p,t,outfit,dir,walk,years=age()){
 const [b,edge,glow,disc]=brushes(p)
 b(0,0,384,160,'#472638')
 for(let x=0;x<384;x+=9)b(x,0,8,130,x%2?'#703842':'#814341')
 for(const x of [17,263]){
  edge(x,13,104,100,'#e4a261')
  skylineView(p,x+4,17,96,92,2,t)
  b(x+48,14,4,97,'#63303a');b(x,51,102,3,'#63303a')
 }
 for(let i=0;i<6;i++){
  b(0,118+8*i,384,8,i%2?'#a55940':'#b96948')
  for(let j=0;j<7;j++)b(j*68+(i%2)*32,118+8*i,1,8,'#653344')
 }
 edge(125,4,134,134,'#ae663a');edge(130,8,124,126,'#ffdb87')
 const g=p.createLinearGradient(148,12,220,126)
 g.addColorStop(0,'#392841');g.addColorStop(1,'#956557')
 edge(135,12,114,117,g)
 for(const side of [-1,1]){
  const x=192+side*61
  for(let y=17;y<128;y+=17){
   disc(x,y,3,'#ffdda2');disc(x,y,2,'#fffade');glow(x,y,10,'#ffd3748f')
  }
  for(let i=0;i<6;i++){
   const u=192+side*(65+i*4)
   b(u,0,5,82-i*10,i%2?'#89324b':'#a93e53')
   b(u,82-i*10,5,3,'#f5b661')
  }
  b(192+side*138,0,2,22,'#25192d')
  disc(193+side*138,24,8,'#ffe496')
  b(181+side*138,17,23,8,'#2a6869')
  b(178+side*138,23,29,3,'#f6bb62')
  glow(193+side*138,28,43,'#ffd06a9c')
 }
 edge(12,107,96,30,'#743846')
 for(const xx of [18,63]){edge(xx,113,40,17,'#a85c41');b(xx+15,118,8,3,'#ffc773')}
 for(let i=0;i<2;i++)b(23+i*70,56,3,52,'#442634')
 edge(18,51,84,6,'#d8995c')
 for(let i=0;i<5;i++){
  const [, , , ,h,c,d]=threads[[2,3,1,5,7][i]],x=25+13*i
  edge(x+6,53,4,12,'#f1b974');edge(x,63,20,35,c);b(x+2,64,12,2,h)
  edge(x-3,67,8,25,d);b(x-2,68,5,14,c);b(x-2,68,2,9,h)
 }
 edge(274,111,95,26,'#4a273a');b(277,112,90,3,'#d78855')
 for(let i=0;i<4;i++){
  edge(321+i%2*3,103-i*8,37,9,['#285a74','#ffd887','#bc5255','#ffb378'][i])
  b(325+i%2*3,104-i*8,22,2,'#fffed456')
 }
 roomCat(p,295,109,t,0)
 const oval=(w,h,c)=>{p.fillStyle=c;p.beginPath();p.ellipse(192,141,w,h,0,0,Math.PI*2);p.fill()}
 oval(96,15,'#522333');oval(93,14,'#f7b465');oval(89,12,'#ad3644');oval(80,10,'#d2514a')
 glow(192,86,95,'#ffca6161');oval(34,6,'#471b38a1')
 drawFigure(p,192,142,3,outfit,t,dir,walk,years>=42)
 for(let i=0;i<7;i++){
  const x=145+(i*37)%93,y=28+(i*29)%94
  if(Math.sin(t*.003+i*7)<.6||Math.abs(x-192)<30)continue
  b(x-2,y,5,1,'#fff8b4');b(x,y-3,1,7,'#fffadd')
 }
}
function sleepingHead(p,x,y,look,years){
 p.save();p.beginPath();p.rect(x-12,y-23,24,23);p.clip()
 drawFigure(p,x,y+22,1,look,3800,0,false,years>=42)
 p.restore()
}
function updatePortraits(){
 const look=wearing(),key=Object.values(look).join('.')+'.'+age()
 for(const el of document.querySelectorAll('[data-act="profile"] i[data-i="face"]')){
  if(el.dataset.look===key)continue
  el.dataset.look=key
  const c=document.createElement('canvas')
  c.width=c.height=30
  drawFigure(c.getContext('2d'),15,46,1,look,0,0,false,age()>=42)
  el.replaceChildren(c)
 }
}
function noticeLook(id){
 const d=dresser(),seen=d.seen??={}
 const lines={
  uncle:['','橘子也有这么一件吗？','这背号好，球场和股市都讨个彩头。','小伙子，穿这么严实，来查我的消息源啊？','围巾不错，就盼着屏幕也这么红。','一身西装，差点把你认成营业部经理。','这盘扣，我年轻时也穿过。','好一个开门红！这件衣服借爷叔穿一日可好？'],
  k:['','这只小猫能当我下期的封面吗？','今天穿队服，是来踢馆的？','风衣配上这条街，封面不用愁了。','等一等，围巾飘起来那一帧，我要拍！','今天是你来主持收盘直播？','这衣服真上镜。','这一身红，我的直播间都亮了。'],
  rain:['','这只绣上去的猫，跟你家的好像。','转过去让我拍一下背号。','这件风衣很适合雨天的老上海。','走慢一点，我想拍你围巾飞起来的样子。','别动，领带有点歪，我来。','穿这件去江边，照片一定好看。','街灯一亮，这抹红就更好看了。'],
  lan:['','袖口卷起来，别蘸到汤。','今天踢球了吗？给你多加一勺面。','口袋里是不是藏了我的菜单？','红围巾跟今天的辣油很配。','领带收好，今天的汤汁多。','白衣服？我给你拿条围裙。','穿这么喜庆，今晚给你加个荷包蛋。']
 }
 const cue=lines[id]?.[d.coat]
 if(!cue||seen[id]===d.coat)return ''
 seen[id]=d.coat;save()
 return cue+' '
}
function outfitPhoto(){
 const d=dresser()
 if(d.photoDay===date())return toast('今天已经拍过穿搭照了')
 d.photoDay=date()
 memory('今天穿这身',Object.values(wearing()).map(i=>threads[i][0]).join(' · '),'','look')
 save();album()
}
function fittingRoom(ownedOnly=false){
 const d=dresser()
 let slot='coat',id=ownedOnly?d.coat:threads.findIndex((a,i)=>a[1]==='coat'&&!d.owned.includes(i))
 if(id===-1)id=d.coat
 let dir=0,walk=false
 const preview=()=>({...wearing(),[slot]:id})
 lifeShow(icon('shirt')+(ownedOnly?'阿强的衣柜':'梧桐裁缝铺'),
  '<div class="tailorStage"><canvas width="384" height="160" id="mirror" aria-label="全身试衣镜"></canvas>'+
  btn('rotateLeft','◀','turn left')+btn('rotateRight','▶','turn right')+btn('pose','走两步','pose')+'</div>'+
  '<div id="tryInfo" aria-live="polite"></div><div id="rail"></div><div id="rack"></div>'+
  (ownedOnly?btn('lookPhoto','拍照'):'')+
  lifePair(btn(ownedOnly?'tailor':'dressing',icon('shirt')+(ownedOnly?'去买衣服':'我的衣柜')),btn(ownedOnly?'flat':'shop',ownedOnly?'回到家里':'生活商店')),true)
 modal.classList.add('tailor')
 const c=$('mirror')
 function paint(p,t){fittingScene(p,t,preview(),dir,walk)}
 const redraw=()=>paint(c.getContext('2d'),0)
 const turn=n=>{const dirs=[0,1,2,-1];dir=dirs[(dirs.indexOf(dir)+n+4)%4];redraw()}
 const find=a=>content.querySelector('[data-act="'+a+'"]')
 find('rotateLeft').onclick=()=>turn(-1);find('rotateRight').onclick=()=>turn(1)
 find('rotateLeft').ariaLabel='向左转';find('rotateRight').ariaLabel='向右转'
 find('pose').onclick=()=>{walk=!walk;find('pose').textContent=walk?'站好':'走两步';redraw()}
 c.onclick=()=>turn(1)
 function refresh(){
  const [name,,tag,desc]=threads[id],cost=priceToday(tag),have=d.owned.includes(id),on=d[slot]===id,poor=!have&&s.cash<cost
  if(ownedOnly){
   find('lookPhoto').disabled=!on||d.photoDay===date()
   find('lookPhoto').innerHTML=icon('book')+(d.photoDay===date()?'今天已拍穿搭照':on?'把身上的穿搭拍进相册':'先换上这件再拍照')
  }
  const action=on?'穿戴中':have?'换上这件':poor?'还差 '+priceTag(round2(cost-s.cash)):'买下并穿上 '+priceTag(cost)
  $('tryInfo').innerHTML='<div><strong>'+name+'</strong>　<small>现金 '+priceTag(s.cash)+'</small><small>'+desc+'</small></div>'+btn('takeLook',action,'primary',on||poor)
  find('takeLook').onclick=e=>{
   e.stopPropagation()
   if(priceToday(tag)!==cost){refresh();toast('跨年了，价签已更新');return}
   if(!dressUp(id)){refresh();return}
   check();render()
   if(s.ended)return ending()
   refresh()
   if(!have){celebrate();beep(1)}
   toast(have?'换上了'+name:name+' 已放进衣柜 · 心情 +4')
  }
  $('rail').innerHTML=Object.entries(slots).map(([key,title])=>btn('rack:'+key,title,key===slot?'picked':'')).join('')
  for(const el of $('rail').children)el.onclick=()=>{slot=el.dataset.act.split(':')[1];id=d[slot];refresh()}
  $('rack').innerHTML=threads.map(([title,type,price],i)=>{
   const own=d.owned.includes(i)
   if(type!==slot||ownedOnly&&!own)return ''
   return btn('try:'+i,'<canvas width="40" height="50"></canvas>'+title+'<small>'+(d[type]===i?'穿戴中':own?'已拥有':priceTag(priceToday(price)))+'</small>',id===i?'picked':'')
  }).join('')
  for(const el of $('rack').children){
   const i=Number(el.dataset.act.split(':')[1])
   el.onclick=()=>{id=i;refresh()}
   drawFigure(el.firstChild.getContext('2d'),20,47,1,{...wearing(),[slot]:i},0,0,false,age()>=42)
  }
  redraw()
  if(modal.scrollTop>0)modal.scrollTop=Math.min(modal.scrollTop,c.offsetTop)
 }
 refresh()
 let lastCash=s.cash,lastDay=date()
 stageLoop(c,(p,t)=>{
  if(s.cash!==lastCash||lastDay!==date()){
   lastCash=s.cash;lastDay=date();refresh()
  }
  if(!reduce.matches||walk)paint(p,t)
 })
}

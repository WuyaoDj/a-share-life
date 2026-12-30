// Gifts use the existing stock, neighborhood hearts and relationship records.
const luxuryGoods={
 luxBag:{name:'蔷薇奢侈手袋',price:12800,hearts:2,affinity:25,desc:'莓红色小牛皮，配一枚金色花扣。',thanks:'这个颜色真漂亮，明天就背它出门！'},
 luxWatch:{name:'鎏金机械腕表',price:36800,hearts:3,affinity:35,desc:'午夜蓝表盘，金色指针，背面可见摆轮。',thanks:'你听，走针的声音好轻。帮我戴上看看？'},
 luxGem:{name:'海蓝钻石项链',price:88800,hearts:5,affinity:50,desc:'水滴形蓝钻，细金链上缀着碎钻。',thanks:'像把江上的星光摘下来了。谢谢你！'}
}
const giftRecipients=['rain','lan','k','landlord','analyst','suwan','yening','liman','shenzhi','tangyan','mengqiu','qinshu','luyao','fangyuan','bailu']
const giftEffect=g=>'交情 +'+g.hearts+'♥ · 恋爱角色亲密度 +'+g.affinity
const giftButton=id=>giftRecipients.includes(id)?btn('presents:'+id,icon('luxGem')+'送礼'):''
const atMall=()=>local().outside&&zoneId()===2&&distance(local(),here('mall'))<110&&!activeDuty()?.vehicle
function buyLuxury(key){
 const g=luxuryGoods[key]
 if(!Object.hasOwn(luxuryGoods,key)||s.ended||s.event!==null||!atMall()||s.cash<g.price)return false
 spend(g.price);storeItem(key)
 log('生活','中央商场购入'+g.name+'，花费 '+priceTag(g.price))
 return true
}
function giftPreview(key,id){
 if(!Object.hasOwn(luxuryGoods,key)||!giftRecipients.includes(id)||stockCount(key)<1)return null
 const g=luxuryGoods[key],r=s.life.dates[id],partner=s.life.family.partner
 if(romances[id]&&!r)return {blocked:true,text:'先去认识她'}
 const hearts=Math.min(g.hearts,5-(local().bond[id]||0))
 const affinity=r&&(!partner||partner===id)?Math.min(g.affinity,100-r.affinity):0
 const text=[hearts?'交情 +'+hearts+'♥':'',affinity?'亲密度 +'+affinity:''].filter(Boolean).join(' · ')
 return {hearts,affinity,text:text||'好感已满',blocked:!text}
}
function giveLuxury(key,id){
 const gain=giftPreview(key,id)
 if(!gain||gain.blocked||s.ended||s.event!==null)return false
 storeItem(key,-1);bond(id,gain.hearts)
 if(gain.affinity)s.life.dates[id].affinity+=gain.affinity
 log('生活','送给'+here(id).name+'一份'+luxuryGoods[key].name+'，'+gain.text)
 return gain
}
function mallView(){
 if(!atMall())return locate('mall')
 const goods=Object.entries(luxuryGoods).map(([key,g])=>
  row('inspectGift:'+key,lifeIcon(key,g.name)+' ×'+stockCount(key),giftEffect(g),
   (s.cash<g.price?'现金不足 · ':'')+priceTag(g.price),s.cash<g.price)).join('')
 lifeShow('中央商场 · 精品专柜',line('可用现金',priceTag(s.cash))+
  '<small>购买后放入背包，可免费代送。小雨和阿岚需要先认识，有伴侣后仅伴侣可提升亲密度。</small>'+
  goods+btn('bagTabGifts','查看背包里的礼物'))
}
function inspectGift(key){
 const g=luxuryGoods[key]
 lifeShow('中央商场 · 确认购买',lifeCard('<h3>'+lifeIcon(key,g.name)+'</h3>'+g.desc+'<p>'+giftEffect(g)+'</p>')+
  line('购买后现金',priceTag(s.cash-g.price))+lifePair(btn('mall','再看看'),btn('buyLuxury:'+key,'支付 '+priceTag(g.price),'primary',s.cash<g.price)))
}
function pickGift(id){
 const choices=Object.entries(luxuryGoods).map(([key,g])=>{
  const gain=giftPreview(key,id)
  return gain?row('wrapGift:'+key+':'+id,lifeIcon(key,g.name),'背包 ×'+stockCount(key),gain.text,gain.blocked):''
 }).join('')
 lifeShow('送给'+here(id).name,(choices||'<p>背包里还没有礼物。去金融街中央商场挑一件吧。</p>')+
  lifePair(btn('friend:'+id,'查看近况'),btn('locate:mall','前往中央商场')))
}
function pickRecipient(key){
 const rows=giftRecipients.map(id=>{
  const gain=giftPreview(key,id),o=here(id)
  if(!gain)return ''
  const first=romances[id]&&!s.life.dates[id]
  return row(first?'locate:'+id:'wrapGift:'+key+':'+id,o.name,o.role,gain.text,gain.blocked&&!first)
 }).join('')
 lifeShow(lifeIcon(key,luxuryGoods[key].name)+' · 送给谁？',btn('bagTabGifts','返回背包')+rows)
}
function wrapGift(key,id){
 const gain=giftPreview(key,id)
 if(!gain||gain.blocked)return pickRecipient(key)
 lifeShow('确认送给'+here(id).name+'？',lifeCard('<h3>'+lifeIcon(key,luxuryGoods[key].name)+'</h3>背包 ×'+stockCount(key)+' · 送出 1 件')+
  line('本次好感提升',gain.text)+lifePair(btn('recipients:'+key,'重新选择'),btn('giveLuxury:'+key+':'+id,'确认赠送','primary')))
}
function giftReceipt(key,id){
 const gain=giveLuxury(key,id)
 if(!gain)return toast('未送出，请检查礼物数量和好感度')
 updateTown()
 lifeShow(here(id).name+'收到了礼物',friendCard(id,luxuryGoods[key].thanks)+line(luxuryGoods[key].name,gain.text)+
  lifePair(btn('bagTabGifts','返回背包'),btn((romances[id]?'love:':'friend:')+id,'看看近况')))
 seePal(id)
}

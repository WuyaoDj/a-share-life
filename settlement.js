'use strict'
// A receipt describes the fill at confirmation, independent of later prices.
function submitOrder(sell){
 const field=$('quantity')
 if(!field||!modal.open)return
 const error=trade(Number(field.value),sell)
 if(error){toast(error);return}
 const order=journey().records.at(-1)
 finish()
 if(modal.open)return
 const ticket=document.createElement('button')
 const invite=!sell&&folio().files[order.id]?.fresh
 ticket.id='tradeNotice';ticket.dataset.act=invite?'file:'+order.id:'tickets';ticket.setAttribute('aria-label',invite?'打开股东来信':'打开本笔成交回单')
 ticket.innerHTML=`<span class="inkSeal ${sell?'sold':''}">${sell?'卖出':'买入'}<br>成交</span>
  <span><b>${stocks[order.id].name}　${fmt(order.qty,0)} 股</b>
  <small>成交价 ${fmt(order.price)}　费用 ${fmt(order.fee)}</small>
  <small>${sell?'本笔盈亏 '+signed(order.realized):'扣款 '+priceTag(-order.flow)}　${invite?'股东来信':'查看回单'} ›</small></span>`
 document.body.append(ticket)
 setTimeout(()=>ticket.remove(),4200)
}
function tradeDate(r){
 return dateStr(r.date)+(r.minute!=null?'　'+minuteText(r.minute):'')
}
function ticketBody(o){
 const cash=o.flow??o.net
 return line('成交金额',priceTag(round2(o.price*o.qty)))+
  (o.fee!=null?line('模拟交易费用',priceTag(o.fee)):'')+
  (cash!=null?line(o.sell?'实际到账':'实际扣款',priceTag(o.sell?cash:-cash)):'')+
  (o.realized!=null?line('本笔盈亏',colorNum(o.realized)):'')+
  (o.balance!=null?line('成交后现金',priceTag(o.balance))+line('成交后持仓',fmt(o.holding,0)+' 股'):'')+
  (o.fee==null?'<small>旧回单仅显示当时保存的信息。</small>':'')
}
function orderBook(page=0){
 const history=journey().records,perPage=6
 const orders=history.slice().reverse().slice(page*perPage,(page+1)*perPage)
 const cards=orders.map((o,i)=>`<details class="orderSlip" ${!i?'open':''}>
  <summary><span class="inkSeal ${o.sell?'sold':''}">${o.sell?'卖出':'买入'}</span>
  <span><b>${stocks[o.id].name}</b><small>${tradeDate(o)}</small></span>
  <span>${fmt(o.price)}<small>${fmt(o.qty,0)} 股</small></span></summary>
  <div>${ticketBody(o)}</div></details>`).join('')
 const pages=Math.ceil(history.length/perPage)
 show(icon('book')+'成交回单',
  folioButton()+(cards?'<small>保留最近 500 笔。卖出盈亏已扣买卖费用，按持仓均价计算，分红另计。</small>'+cards:'<p>还没有成交记录。完成第一笔交易后，来这里看回单。</p>')+
  (pages>1?'<div class="orderPages">'+btn('tickets:'+(page-1),'上一页','btn',page===0)+(page+1)+' / '+pages+btn('tickets:'+(page+1),'下一页','btn',page===pages-1)+'</div>':'')+
  btn('positions','返回我的持仓'))
}

// Measure the actual split at the time each credit occurs. Bonuses may arrive
// much later than the original shift and are rounded separately by creditWork.
function takeShift(id){
 const before=savings(),rank=rankOf(s.life.jobs[id])
 const wage=work(id)
 if(!wage)return null
 return {id,wage,bonus:0,stored:round2(savings()-before),promoted:rankOf(s.life.jobs[id])>rank}
}
function payBonus(pay,bonus){
 const before=savings()
 earn(bonus);creditWork(pay.id,bonus,true)
 pay.bonus+=bonus
 pay.stored=round2(pay.stored+savings()-before)
}
function paySummary({id,wage,bonus,stored,promoted}){
 const title=paths[id][rankOf(s.life.jobs[id])]
 return '+'+priceTag(wage+bonus)+(promoted?' · 升为'+title:stored?' · 已存 '+priceTag(stored):'')
}
function wageSlip({id,wage,bonus,stored,promoted}){
 const total=wage+bonus,job=s.life.jobs[id],rank=rankOf(job),path=paths[id]
 const next=levels[rank+1]
 const growth=next?'还差 '+(next-job.shifts)+' 班升为'+path[rank+1]:job.owner?'已经营 '+job.owner+' 家门店':'可开办'+path[4]
 const title=promoted?'晋升 · '+path[rank]:path[rank]
 return `<div class="paySlip">
   <div class="payHead"><span>第 ${job.shifts} 班 · 收工</span><strong>+${priceTag(total)}</strong></div>
   ${bonus?line('基础工资 '+priceTag(wage),'工作奖金 '+priceTag(bonus)):''}
   ${line('现金 +'+priceTag(round2(total-stored)),stored?'家庭存款 +'+priceTag(stored):'剩余精力 '+s.energy+' / 100')}
   ${stored?line('剩余精力',s.energy+' / 100'):''}
   ${line('可用现金',priceTag(s.cash))}
   <button class="rankMeter" data-act="profession:${id}">
    <span>${icon(promoted?'cup':jobIcons[id])}${title}<small>${growth} ›</small></span>
    ${lifeBar(next?job.shifts*100/next:100,promoted?'#ffce70':'#77e7bf')}
    ${promoted?'<small>下一班起，每班职级津贴 '+priceTag(rankPay(id))+'</small>':''}
   </button>
  </div>${s.life.goal?goalBar():''}`
}

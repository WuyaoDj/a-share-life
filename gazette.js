'use strict'
// Date-gated archives. Exchange milestones link to primary sources, market
// snapshots are computed from the bundled index. Characters and errands are fictional.
const eras=[
 [20040101,'弄堂报摊','晚报 · 磁带机 · 大头显示器','跑腿送餐','出租车'],
 [20090101,'掌上行情','彩屏手机 · 数码相机 · 网吧','电话订餐','出租车'],
 [20140101,'移动上海','智能手机 · 网约车 · 扫码支付','送外卖','跑滴滴'],
 [20200101,'云端生活','直播间 · 新能源 · 云办公','即时配送','网约车']
]
const eraId=d=>eras.filter(e=>e[0]<=d).length-1
const era=()=>eras[Math.max(0,eraId(date()))]
const localJob=id=>id<2?era()[id+3]:jobs[id][0]
const headlines=[
 [20040625,'中小企业板迎来首批上市公司','深交所迎来首批八家中小企业挂牌。','https://www.szse.cn/aboutus/trends/news/t20040628_517143.html'],
 [20071016,'上证指数盘中越过六千点'],
 [20081028,'沪指盘中下探后收涨'],
 [20091030,'创业板首批股票挂牌','深交所创业板首批股票开始交易。','https://www.szse.cn/disclosure/notice/general/t20091026_500286.html'],
 [20141117,'沪港通启动','上海与香港两地交易所同时举行开通仪式。','https://www.sse.com.cn/aboutus/mediacenter/hotandd/c/c_20150912_3988799.shtml'],
 [20150612,'站上五千点的周五'],
 [20150626,'沪指单日跌逾 7%'],
 [20160104,'新年首个交易日急跌'],
 [20161205,'深港通开通','深交所与港交所启动深港通。','https://www.szse.cn/aboutus/trends/news/t20161205_518849.html'],
 [20180129,'沪指冲高回落'],
 [20190722,'科创板开市','首批 25 家企业在上交所科创板挂牌。','https://edu.sse.com.cn/attention/c/5527914.shtml'],
 [20200203,'春节后首个交易日低开'],
 [20200824,'创业板注册制首批企业上市','深交所迎来注册制下的首批 18 家创业板企业。','https://www.szse.cn/aboutus/trends/news/t20200824_580949.html'],
 [20210406,'深市主板和中小板合并','深交所主板和中小企业板正式合并。','https://www.szse.cn/www/marketServices/listing/select/marketSystem/index.html'],
 [20211115,'北京证券交易所开市','北交所迎来首批 81 家上市公司。','https://www.beijing.gov.cn/fuwu/lqfw/gggs/202111/t20211116_2537609.html'],
 [20230410,'主板迎来注册制首批企业','沪深主板举行注册制首批企业上市仪式。','https://www.sse.com.cn/aboutus/publication/yearly/documents/c/10764669/files/d712ddc42b2a460483be185fbbb52ea2.pdf#page=805'],
 [20240924,'金融支持经济高质量发展发布会','国新办举行新闻发布会，介绍降准等政策安排。','https://www.csrc.gov.cn/csrc/c106311/c7508374/content.shtml'],
 [20240930,'国庆节前沪指大幅收涨'],
 [20250407,'清明假期后沪指大幅下跌'],
 [20250818,'沪指收上 3700 点']
]
const unlockedNews=()=>headlines.filter(item=>item[0]<=completedDay()).reverse()
function indexNews(day){
 const q=quote(0,day)
 return '上证指数最高 '+fmt(q.r[3]/100)+'，最低 '+fmt(q.r[4]/100)+'，收盘 '+fmt(q.price)+' 点，涨跌 '+signed(q.change)+'%。'
}
function interview(day,pick){
 const item=unlockedNews().find(a=>a[0]===day)
 if(!item||s.life.interviews[day]!=null||s.life.newsDay===date()||![0,1].includes(pick)||s.energy<8)return false
 s.life.interviews[day]=pick;s.life.newsDay=date()
 adjust(-8,0,pick?9:3)
 if(pick){temperament(6,'给未来写了一封信');memory('剪报 · '+item[1],'写给十年后的我。'+indexNews(day),'','news').edition=day}
 else{earn(168);bond('k')}
 note('剪报「'+item[1]+'」'+(pick?'夹进了人生相册。':'的街访被录用，稿酬 ¥168。'))
 return true
}
function howItWent(){
 const l=s.life,actual=worth(),cash=round2(actual-s.profit)
 const outcomes=[['这一生',actual,'现金、家庭存款、股票和房车，扣除剩余贷款。'],
  ['如果从没炒股',cash,'从入市起去掉全部证券盈亏、交易费和红利。']]
 const net=round2(actual-s.profit+l.baseProfit)
 if(l.index>0)outcomes.push(['如果跟上证指数走',round2(net+l.base*(quote(0).price/l.index-1)),
  dateStr(l.since)+' 起按当时净资产 '+priceTag(l.base)+' 跟踪上证价格指数，忽略交易费。'])
 if(l.first){
  const f=l.first
  const hold=alternateValue({lots:[{id:f.id,date:f.day,shares:f.qty}]})
  outcomes.push([l.legacy?'升级后只买第一笔':'只持有首笔买入',round2(net+hold-f.cost),
   dateStr(f.day)+' 买入 '+stocks[f.id].name+' '+f.qty+' 股后再无操作，计入分红送转。'])
 }
 const results=journey().records.slice(-500).filter(r=>r.sell&&r.net!=null).map(r=>{
  const gross=alternateValue({lots:[{id:r.id,date:r.date,shares:r.qty}]})
  return {r,diff:round2(gross-r.net)}
 }).sort((a,b)=>b.diff-a.diff)
 if(results.length){
  const {r,diff}=results[0]
  outcomes.push(['如果那天没卖',round2(actual+diff),dateStr(r.date)+' 的 '+stocks[r.id].name+' '+r.qty+' 股留到今天，这是记录中继续持有相对最划算的一笔。'])
 }
 return outcomes
}
function lifeTitle(){
 const l=s.life
 return l.returns>=100000?'弄堂实业家':l.family.child&&l.family.married?'有家有牵挂':s.profit>=s.fund?'穿越牛熊':s.profit<0&&l.wages>-s.profit?'补仓劳动模范':l.jobs.some(c=>c.owner)?'自己的老板':s.house&&s.car?'安家上海':s.trades>90?'手续费贡献者':s.trades?'股海浮沉':'空仓观察员'
}

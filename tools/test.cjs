// Run with node tools/test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const code=['assets/stocks.js','assets/market.js','assets/indices.js','engine.js','living.js','market-board.js','journey.js','clock.js'].map(file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8')).join('\n')
Function('assert',code+'\n('+regression.toString()+')(assert)')(assert)
function regression(assert){
 assert.equal(stocks.length,STOCK_CATALOG.length+1)
 assert.equal(industries.length,12)
 assert.deepEqual(HISTORY.slice(1).map(x=>x[0]),STOCK_CATALOG.map(x=>x[0]))
 assert.equal(stocks[50].code,'600176')
 assert.equal(stocks[51].code,'601398')
 assert.ok(industries.every(([,ids])=>ids.length>10))
 assert.ok(stocks.slice(1).every(x=>!x.simulated&&x.rows.length>0))
 for(const d of [20140603,20150612,20180102,20200102,20240102]){
  s=newLife(d)
  const groups=marketSnapshot(1,true).sectors
  assert.equal(groups.length,12)
  assert.ok(groups.every(g=>g.members.length>=10))
 }
 s=newLife()
 delete s.historicalQuotes
 assert.equal(stocks.filter(item=>item.simulated).length,30)
 assert.deepEqual(stocks[21].rows,simulatedRows('sz300308',20120410))
 assert.ok(!marketSnapshot(1,true).listed.some(x=>x.simulated))
 s=newLife()
 assert.equal(stocks[21].rows,historyByCode.get('sz300308'))
 assert.deepEqual(industries.flatMap(([,ids])=>ids).sort((a,b)=>a-b),stocks.slice(1).map((_,i)=>i+1))
 assert.equal(quoteRows(chartItem(-1).rows,date()).price,18098.27)
 assert.equal(quoteRows(chartItem(-2).rows,20070104).end,0)
 const snapshot=marketSnapshot()
 assert.equal(snapshot.ranked.length,snapshot.up+snapshot.down+snapshot.flat)
 assert.ok(snapshot.ranked.every(x=>x.r[0]===date()&&x.id>0))
 assert.ok(marketSnapshot(1,true).listed.every(x=>!x.simulated))
 assert.ok(snapshot.sectors.every((g,i)=>g.members.length&&(!i||g.move<=snapshot.sectors[i-1].move)))
 const banks=snapshot.sectors.find(g=>g.name==='银行')
 assert.equal(banks.move,banks.members.reduce((sum,x)=>sum+quote(x.id).change,0)/banks.members.length)
 s.civilDate=20150614
 assert.deepEqual(marketSnapshot().ranked.map(x=>x.move),snapshot.ranked.map(x=>x.move))
 s=newLife(20040102)
 assert.equal(marketSnapshot(5).ranked.length,0)
 assert.equal(marketSnapshot().ranked.length,0)
 s=newLife(20150720)
 for(const n of [5,20]){
  let factor=1
  for(let i=s.day-n+1;i<=s.day;i++)factor*=1+quote(1,calendar[i]).change/100
  assert.ok(Math.abs(marketSnapshot(n).ranked.find(x=>x.id===1).move-(factor-1)*100)<1e-8)
 }
 s=newLife()
 console.log('Historical indices, sector weights, periods, holiday and first session checks passed.')
 assert.equal(stocks[1].name,'桂州猫台')
 assert.equal(new Set(stocks.slice(1).map(item=>item.code)).size,STOCK_CATALOG.length)
 assert.equal(new Set(stocks.slice(1).map(item=>item.name)).size,STOCK_CATALOG.length)
 stocks.slice(1).forEach((item,index)=>{
  assert.notEqual(item.name,item.realName)
  assert.ok(quote(index+1,20251231).open)
  if(item.simulated){
   assert.ok(item.rows.every(([day,open,close,high,low,volume],i)=>
    (!i||day>item.rows[i-1][0])&&low>0&&low<=Math.min(open,close)&&high>=Math.max(open,close)&&volume>0))
  }
 })
 trade(100,false)
 tickClock(900000)
 assert.equal(clockLabel(),'12:00')
 s=JSON.parse(JSON.stringify(s))
 tickClock(900000)
 assert.equal(date(),20150613)
 assert.equal(s.expenses,87)
 assert.equal(quote().price,266)
 assert.equal(quote().open,false)
 assert.equal(available(),0)
 assert.ok(trade(100,true))
 tickClock(3601250)
 assert.equal(date(),20150615)
 assert.equal(clockLabel(),'00:01')
 assert.equal(s.expenses,261)
 assert.equal(available(),100)
 s.event=0
 tickClock(1800000)
 assert.equal(date(),20150615)
 s=newLife(20251231)
 tickClock(1800000)
 assert.ok(s.ended)
 s=newLife()
 // Sleeping skips exactly one calendar night, using the same accounting as midnight.
 trade(100,false)
 s.energy=21;s.shift=2;s.rest=true;s.clockMs=dayMs-1
 const prior=JSON.stringify(s)
 tickClock(1)
 s.clockMs=8*3600000
 const expected=JSON.parse(JSON.stringify(s))
 s=JSON.parse(prior)
 assert.ok(sleepUntilMorning())
 assert.deepEqual(JSON.parse(JSON.stringify(s)),expected)
 assert.equal(date(),20150613)
 assert.equal(clockLabel(),'08:00')
 assert.equal(s.energy,57)
 assert.equal(s.shift,0)
 assert.equal(s.rest,false)
 assert.equal(s.expenses,87)
 assert.equal(available(),0)
 tickClock(1250)
 assert.equal(clockLabel(),'08:01')
 sleepUntilMorning()
 assert.equal(date(),20150614)
 assert.equal(available(),0)
 sleepUntilMorning()
 assert.equal(date(),20150615)
 assert.equal(available(),100)
 assert.equal(s.expenses,261)
 s.event=0
 assert.equal(sleepUntilMorning(),false)
 assert.equal(date(),20150615)
 s=newLife(20251231)
 sleepUntilMorning()
 assert.ok(s.ended)
 assert.equal(sleepUntilMorning(),false)
 console.log('Early sleep, weekend, clock resume, daily reset, pending event and retirement checks passed.')
 s=newLife()
 const ledger=()=>assert.equal(worth(),round2(s.fund+s.income-s.expenses+s.profit))
 assert.equal(quote(0).price,5166.35)
 assert.equal(quote(1).price,266)
 assert.equal(maxBuy(),300)
 assert.ok(trade(1,false));assert.ok(trade(400,false))
 assert.equal(trade(100,false),undefined)
 assert.equal(available(),0)
 assert.ok(trade(100,true))
 ledger()
 advance();assert.equal(date(),20150615);assert.equal(s.expenses,261)
 assert.equal(available(),100)
 assert.equal(trade(100,true),undefined);ledger()
 assert.equal(quote(16).open,false)
 assert.ok(!marketSnapshot().ranked.some(x=>x.id===16))
 assert.ok(!marketSnapshot().listed.some(x=>x.id===18))
 assert.equal(quote(18).end,0)
 assert.ok(jobProblem(1))
 changeAsset('car',1);assert.ok(work(1)>0)
 shop(2);assert.equal(s.food,7);ledger()
 changeAsset('car',0);ledger()
 s=newLife(20150716)
 trade(100,false);advance()
 assert.equal(position().qty,110);ledger()
 assert.ok(!trade(110,true));ledger()
 s=newLife()
 assert.ok(advance(60)<60);assert.notEqual(s.event,null)
 resolveEvent(1);assert.equal(s.event,null);ledger()
 s=newLife(20070101,500000,45)
 changeAsset('house',1);changeAsset('car',1);trade(200,false)
 const count=advance(6000,true)
 assert.equal(date(),20251231)
 assert.ok(s.ended);assert.ok(count>4500);assert.equal(age(),63);ledger()
 console.log('full life',count,'sessions,',s.health,'health, net worth',worth())
 for(let i=1;i<stocks.length;i++){
  s=newLife(20150612,500000);s.stock=i
  if(!quote().open)continue
  trade(100,false);advance(2600,true);ledger()
  assert.equal(date(),20251231)
 }
 s=newLife(20150612,5000)
 for(let i=0;i<15&&!s.ended;i++){advance(240);if(s.event!==null)resolveEvent(1)}
 assert.ok(s.ended)
 s=newLife(20070101)
 deliverLetters()
 assert.equal(reply('mom',1),true);ledger()
 assert.equal(reply('mom',1),false)
 assert.equal(reply('route',0),false)
 journey().orders=7
 assert.equal(reply('route',0),true)
 assert.equal(wageExtra(0),45)
 assert.ok(pet());assert.equal(pet(),false)
 for(let i=0;i<100;i++){
  const d=dealDuel(10139*i)
  for(let j=0;j<duelRounds;j++)playRound(d,(j%3)*.5)
  assert.ok(duelBars(d).at(-1)[0]<=date())
  assert.ok(!duelBars(d).some(r=>r[6]))
  settleDuel(d);settleDuel(d)
  assert.equal(journey().duels,i+1);ledger()
 }
 // Legacy homes keep their cost basis. Moving and selling do not create money.
 s=newLife(20150612,10000000);delete s.basis
 s.house=2;s.car=3;s.cash-=560000+420000
 migrateHome();assert.equal(property(),980000);ledger()
 assert.ok(!changeAsset('house',0));assert.equal(s.cash,s.fund-420000-84000);ledger()
 assert.ok(!changeAsset('car',0));ledger()
 s=newLife(20150612,30000000)
 check()
 for(const type of ['house','car']){
  const catalog=type==='house'?homes:cars
  for(let id=1;id<catalog.length;id++){
   const old=basis(type),before=s.cash
   assert.equal(changeAsset(type,id),undefined)
   assert.equal(s.cash,round2(before+old*.85-catalog[id][1]));ledger()
   const after=s.cash
   assert.ok(changeAsset(type,id))
   assert.equal(after,s.cash)
  }
 }
 assert.equal(changeAsset('car',4),undefined)
 assert.ok(jobProblem(1))
 assert.equal(wageExtra(0),60)
 s.course=true
 for(let id=0;id<decor.length;id++){
  assert.equal(furnish(id),undefined)
  assert.ok(placed(id));assert.ok(fits(roomState().owned[id]))
  assert.ok(furnish(id));ledger()
 }
 assert.equal(energyCost(4),34)
 const flat=roomState(),chair=flat.owned[2]
 assert.ok(!arrange({...chair,x:44,y:110}))
 assert.ok(arrange({...chair,x:null,y:null}))
 assert.equal(energyCost(4),42)
 assert.ok(arrange(chair))
 const saved=JSON.stringify(flat.owned)
 assert.equal(changeAsset('house',0),undefined)
 assert.equal(JSON.stringify(roomState().owned),saved)
 const cash=s.cash
 assert.equal(furnish(5,true),undefined)
 assert.equal(s.cash,cash+7680)
 assert.ok(furnish(5,true));ledger()
 s.energy=0;useDecor(3);assert.equal(s.energy,60)
 useDecor(3);assert.equal(s.energy,60)
 s.mood=10;useDecor(0);useDecor(0);assert.equal(s.mood,14)
 s=newLife(20150715,500000)
 trade(100,false);advance();assert.equal(date(),20150716)
 const proceeds=orderCost(100,true)[0]
 assert.equal(trade(100,true),undefined)
 assert.equal(changeAsset('car',2),undefined);ledger()
 assert.equal(s.slips[0].base,proceeds)
 assert.equal(changeAsset('house',1),undefined)
 assert.equal(s.slips.length,1)
 const slip=s.slips[0],earlier=slip.lots[0].date
 assert.equal(alternateValue(slip),round2(100*quote().price))
 advance()
 const [div,split]=bonus(quote().r)
 assert.equal(alternateValue(slip),round2(100*((1+split)*quote().price+div)))
 s.quietSlips=true
 for(let i=1;i<90;i++){
  if(s.event!==null)resolveEvent(1)
  assert.equal(slip.value,undefined)
  advance(1,false,true)
 }
 assert.equal(utcDate(slip.end)-utcDate(earlier),90*86400000)
 assert.equal(slip.value,alternateValue(slip))
 assert.ok(!s.reviewReady)
 const frozen=slip.value
 advance(10,true);assert.equal(slip.value,frozen);ledger()
 assert.ok(s.photos.some(f=>f.tag==='firsthouse'))
 assert.ok(s.photos.some(f=>f.tag==='firstcar'))
 s=newLife(20150612,1)
 assert.ok(changeAsset('house',1));assert.ok(furnish(1));assert.equal(s.cash,1)
 console.log('House, car, furniture, legacy basis, 90-day sale comparisons and photo checks passed.')
 console.log('Letters, bonuses, cat and 100 blind duels passed.')
 console.log('Quotes, accounting, T+1, suspensions, dividends, expenses, jobs and endings passed.')
}

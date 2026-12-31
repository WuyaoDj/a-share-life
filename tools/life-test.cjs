// Node-only regression checks for the same clock, accounts and save format used in the UI.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const files=['assets/stocks.js','assets/market.js','assets/indices.js','engine.js','intraday.js','living.js','lifestyle.js','market-board.js','journey.js','clock.js','city.js','story.js','chronicle.js','residents.js','gazette.js','life-art.js','tailor.js','citizens.js','workbench.js','neighborhood.js','hearth.js','life-pages.js','pocket.js','settlement.js','shifts.js','backpack.js','luxury.js','outings.js','night.js','desktop.js','shareholders.js']
const code=files.map(name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')).join('\n')
Function('assert',code+'\nfunction local(){return journey().town??={bond:{}}}\n('+regression.toString()+')(assert)')(assert)
function regression(assert){
 function init(day=20150612,fund=500000){
  s=newLife(day,fund);s.atHall=true;beginSession(true);startChronicle();check()
 }
 // A full portfolio is deterministic without changing the financial RNG. Re-entering
 // a position, even in a different order after reload, cannot swap letters or prizes.
 for(const reverse of [false,true]){
  init()
  const seed=s.seed,ids=stocks.slice(1).map((_,i)=>i+1)
  if(reverse)ids.reverse()
  for(const id of ids)openFile(id,true)
  for(const [,group] of industries){
   const titles=group.map(id=>caseFor(id)[0])
   assert.equal(new Set(titles).size,group.length)
  }
  const saved=ids.map(id=>caseFor(id))
  assert.equal(new Set(saved.map(c=>c[0])).size,Object.keys(interpretations).length)
  for(const c of saved){
   const guesses=interpretations[c[0]]
   assert.ok(here(c[6])&&guesses.length===3&&guesses[guesses[2]])
  }
  assert.equal(seed,s.seed)
  s=JSON.parse(JSON.stringify(s));startChronicle(true)
  assert.deepEqual(ids.map(id=>caseFor(openFile(id).id)),saved)
 }
 // A Friday purchase, a daytime reply, simultaneous Saturday deliveries and Monday scoring.
 {
  init()
  for(let id=1;id<stocks.length;id++){
   const c=caseFor(id)
   assert.ok(c&&here(c[6])&&interpretations[c[0]]?.length===3)
  }
  assert.equal(trade(100,false),undefined)
  assert.equal(folioUnread(),1)
  const seed=s.seed
  assert.ok(commission(1,1))
  assert.ok(!commission(1,2))
  assert.equal(trade(100,false),undefined)
  assert.equal(Object.keys(folio().files).length,1)
  assert.ok(!startScan([1,2]))
  assert.ok(startScan([2]))
  assert.ok(!startScan([0]))
  elapseGame(119*minuteMs)
  assert.ok(!folio().files[1].reply)
  s=JSON.parse(JSON.stringify(s));startChronicle(true)
  elapseGame(minuteMs)
  const f=folio(),r=f.files[1]
  assert.match(r.reply,/2015.06.11/)
  assert.equal(r.witness,'zhou')
  assert.ok(!meetWitness(1,0))
  const witness=here(r.witness)
  Object.assign(local(),{zone:0,outside:true,x:witness.x,y:witness.y})
  assert.ok(meetWitness(1,0)&&r.solved)
  assert.ok(!meetWitness(1,0)&&!unbox(1))
  assert.ok(recordCall(1,true)&&!recordCall(1,false))
  assert.equal(r.call.day,20150615)
  assert.equal(f.queue.length,3)
  assert.equal(f.queue[0].at,f.queue[1].at)
  assert.equal(s.seed,seed)
  assert.equal(mealPlan(nextBreakfast()).used,1)
  sleepUntilMorning(true)
  assert.equal(date(),20150613);assert.equal(clockLabel(),'09:00')
  assert.ok(!bagState().auto&&r.parcel)
  assert.equal(f.scans[0].asOf,20150612)
  assert.ok(f.scans[0].hits.length&&f.scans[0].hits.every(x=>x.change>observeStock(0,20150612).change))
  assert.ok(unbox(1)&&!unbox(1))
  assert.equal(stockCount('souvenir1'),1)
  assert.equal(bagItems().filter(o=>o.key==='souvenir1').length,1)
  assert.ok(receiveGuest()&&!receiveGuest())
  assert.equal(f.guest.asOf,20150612)
  assert.ok(followGuest(true)&&!followGuest(false))
  assert.ok(mealPlan(f.queue[0].at).missing>0)
  storeItem('rice',8)
  elapseGame((f.queue[0].at-folioNow()-1)*minuteMs,true,true,true)
  assert.equal(date(),20150615);assert.equal(clockLabel(),'14:59')
  assert.ok(!r.call.result&&!f.match.result)
  local().outside=false
  assert.equal(trade(200,true),undefined)
  elapseGame(minuteMs)
  assert.ok(r.call.result&&f.match.result)
  assert.equal(r.call.result.move,round2(quote(1).change))
  assert.ok(!f.queue.length&&!bagState().auto)
  assert.equal(stockCount('souvenir1'),1)
  assert.equal(openFile(1),r)
  init()
  trade(100,false);delete s.life.folio;startChronicle(true)
  assert.equal(folio().files[1].since,null)
  assert.ok(commission(1,2))
  s.priceAlerts=[{id:1,target:1,up:true}]
  elapseGame(150*minuteMs,true,true)
  assert.equal(clockLabel(),'09:31')
  sleepUntilMorning(true)
  assert.ok(folio().files[1].reply)
  assert.equal(folio().files[1].witness,'zhou')
  roomState().owned[7]={x:12}
  assert.equal(scanLimit(),5)
  assert.ok(startScan([0,1,2]))
  console.log('Shareholder letters, visits, forecast cutoffs, weekend scan, guest challenge, fast-forward and legacy saves passed.')
 }
 init()
 const mall=here('mall')
 assert.ok(!buyLuxury('luxBag'))
 Object.assign(local(),{outside:true,zone:2,x:mall.x,y:mall.y})
 s.cash=12799
 assert.ok(!buyLuxury('luxBag'))
 s.cash=150000
 for(const key of Object.keys(luxuryGoods))assert.ok(buyLuxury(key))
 assert.equal(s.cash,11600)
 s=JSON.parse(JSON.stringify(s))
 assert.equal(bagItems().filter(o=>o.group==='gifts').length,3)
 for(const id of giftRecipients)assert.ok(here(id)?.role)
 assert.ok(!giveLuxury('luxBag','rain'))
 assert.ok(!giveLuxury('luxBag','wang'))
 assert.equal(stockCount('luxBag'),1)
 meetPartner('rain')
 assert.equal(giveLuxury('luxBag','rain').affinity,25)
 assert.equal(s.life.dates.rain.affinity,33)
 assert.ok(!giveLuxury('luxBag','rain'))
 s.life.dates.rain.affinity=92
 assert.equal(giveLuxury('luxWatch','rain').affinity,8)
 assert.equal(local().bond.rain,5)
 assert.ok(!giveLuxury('luxGem','rain'))
 assert.equal(giveLuxury('luxGem','suwan').hearts,5)
 assert.equal(stockCount('luxGem'),0)
 init()
 const dock=here('ferry'),pier=here('pier')
 assert.equal(dock.x,pier.x)
 assert.ok(dock.y<worldHeight/2&&pier.y>worldHeight/2)
 assert.ok(inBuilding(dock,dock.x+208,270)&&inBuilding(pier,pier.x,1710))
 for(const [x,y,id] of [[800,1490,'ferry'],[380,690,'diner'],[1700,520,'photoShop']]){
  const old={layout:5,zone:1,x,y}
  migrateStreet(old)
  assert.equal(distance(old,here(id)),0)
  assert.ok(pass(old.x,old.y,old.zone))
 }
 const parkedMall={zone:2,layout:5,parking:5}
 migrateStreet(parkedMall);assert.equal(parkedMall.parking,5)
 Object.assign(local(),{outside:true,zone:1,parking:0,x:dock.x,y:dock.y})
 s.car=0;s.cash=11;s.energy=50;s.mood=60
 assert.ok(!boardFerry('ferry'))
 assert.equal(zoneId(),1)
 s.cash=12
 assert.ok(boardFerry('ferry').first)
 assert.equal(zoneId(),2);assert.equal(parkedZone(),1);assert.equal(distance(local(),pier),0)
 assert.equal(s.cash,0);assert.equal(s.energy,55);assert.equal(s.mood,75)
 s=JSON.parse(JSON.stringify(s))
 assert.ok(!boardFerry('ferry'))
 assert.ok(boardFerry('pier'));assert.ok(carHere())
 assert.ok(boardFerry('ferry'));assert.ok(boardFerry('pier'))
 assert.equal(s.cash,0);assert.equal(s.energy,55);assert.equal(s.mood,75)
 const oldTown={zone:2,parking:5,layout:4}
 migrateStreet(oldTown);assert.equal(distance(oldTown,pier),0)
 s.life.duty={version:2,stops:[{to:'metro'},{to:'kiosk'}],step:1}
 migrateDuty()
 assert.ok(s.life.duty.stops.every(stop=>stop.to===pier.id))
 console.log('Ferry round trips, ticket reuse, parked vehicle and retired locations passed.')
 // Financial scenarios start at the brokerage. Exercise home access separately.
 init()
 s.atHall=false
 assert.deepEqual(roomBases(roomState().owned).map(o=>o.id),[-1,-3])
 assert.equal(trade(100,false),tradeLocationHint)
 assert.equal(trade(100,true),tradeLocationHint)
 assert.equal(s.trades,0)
 s.atHall=true
 assert.equal(trade(100,false),undefined)
 s.atHall=false
 assert.equal(furnish(tradingComputer),undefined)
 assert.equal(trade(100,false),undefined)
 local().outside=true
 assert.equal(trade(100,false),tradeLocationHint)
 local().outside=false
 s=JSON.parse(JSON.stringify(s))
 assert.ok(canPlaceOrder())
 const computer=roomState().owned[tradingComputer]
 assert.ok(arrange({...computer,x:null,y:null}))
 assert.equal(trade(100,false),tradeLocationHint)
 assert.ok(arrange(computer))
 assert.equal(furnish(tradingComputer,true),undefined)
 assert.equal(trade(100,false),tradeLocationHint)
 function balanced(){
  assert.equal(worth(),round2(s.fund+s.income-s.expenses+s.profit))
 }
 function settle(){
  if(s.event!==null)assert.equal(resolveEvent(1),undefined)
  balanced()
 }
 function tomorrow(){
  const d=dayNumber()
  // Long career and mortgage tests assume a regular meal routine.
  while(s.satiety<94){storeItem('rice');assert.ok(eatFood('rice'))}
  if(s.mood<42){storeItem('cake');assert.ok(eatFood('cake'))}
  sleepUntilMorning();settle()
  if(dayNumber()===d){sleepUntilMorning();settle()}
  assert.equal(dayNumber(),d+1)
 }
 {
  init(20150612,tradingPhone.price-1)
  assert.equal(buyPocketItem('duo'),'现金不足')
  assert.ok(!hasTradingPhone())
  init()
  s.atHall=false
  const cash=s.cash
  assert.equal(buyPocketItem('duo'),undefined)
  assert.ok(buyPocketItem('duo'))
  assert.equal(s.cash,cash-tradingPhone.price)
  assert.ok(bagItems().some(o=>o.key==='duo'&&o.group==='assets'))
  assert.ok(canPlaceOrder())
  Object.assign(local(),{outside:true,x:332,y:480})
  s=JSON.parse(JSON.stringify(s))
  assert.equal(trade(100,false),undefined)
  assert.ok(trade(100,true))
  markTo(closeAt*minuteMs)
  assert.ok(trade(100,false))
  tomorrow()
  while(marketClosed())tomorrow()
  markTo((openAt+10)*minuteMs)
  assert.equal(trade(100,true),undefined)
  assert.deepEqual([local().outside,local().x,local().y],[true,332,480])
  balanced()
  console.log('Mobile trading purchase, save, location, session and T+1 checks passed.')
 }
 for(const [i,[,price,gain]] of netSeats.entries()){
  init()
  s.mood=40
  const funds=s.cash
  assert.equal(rentSeat(i),undefined)
  assert.ok(rentSeat(i));assert.equal(s.cash,funds-price)
  useSeat(seatHour/2)
  assert.equal(s.mood,40+Math.floor(gain/2))
  s=JSON.parse(JSON.stringify(s))
  for(let n=0;n<30;n++)useSeat(minuteMs)
  assert.equal(s.mood,40+gain)
  assert.ok(!s.seat)
  balanced()
 }
 init(20040102,2)
 assert.ok(rentSeat(0));assert.ok(!s.seat)
 assert.ok(desktopNews().length&&desktopNews().every(([day])=>day<date()))
 {
  const blocks=makeArcade('blocks',()=>.3)
  for(let i=0;i<3;i++)blocks.move(0)
  blocks.move(2);blocks.move(2)
  for(let i=0;i<3;i++)blocks.move(3)
  blocks.move(2)
  assert.equal(blocks.score,125)
  const snake=makeArcade('snake',()=>0)
  for(let i=0;i<5;i++)snake.tick()
  assert.equal(snake.score,10)
  for(let i=0;i<7;i++)snake.tick()
  assert.ok(snake.over)
 }
 console.log('Internet cafe billing, saved time, mood, archive and arcade checks passed.')
 // Upgrades grant the starter kit once, and do not duplicate asset ownership.
 {
  init()
  changeAsset('car',1);changeAsset('house',1,true);dressUp(3);furnish(3)
  delete s.life.bag;delete s.satiety;s.food=2;s.mood=0
  const funds=s.cash
  startChronicle(true)
  assert.deepEqual([s.satiety,s.mood,stockCount('rice'),stockCount('bullToy')],[85,30,4,1])
  assert.equal(s.cash,funds)
  const keys=()=>bagItems().map(o=>o.key)
  for(const k of ['home','car','decor3','look3','daily'])assert.ok(keys().includes(k))
  assert.ok(dressUp(0));assert.equal(s.cash,funds)
  assert.ok(eatFood('rice'))
  s=JSON.parse(JSON.stringify(s));startChronicle(true)
  assert.deepEqual([s.satiety,s.mood,stockCount('rice')],[100,32,3])
  assert.equal(keys().length,new Set(keys()).size)
  changeAsset('car',0);changeAsset('house',0);furnish(3,true)
  assert.ok(!keys().includes('car')&&!keys().includes('decor3'))
  assert.equal(bagItems().find(o=>o.key==='home').name,'出租屋钥匙')
  balanced()
 }
 {
  init()
  s.satiety=17;s.health=93;s.energy=51
  const cash=s.cash,stats=needsSignature()
  assert.equal(shop(1,5),undefined)
  assert.equal(s.cash,cash-priceToday(32)*5)
  assert.equal(stockCount('box'),5);assert.equal(needsSignature(),stats)
  assert.ok(shop(1,-1));assert.ok(shop(5,5))
  assert.ok(eatFood('box'));assert.equal(stockCount('box'),4)
  assert.equal(needsSignature(),'73/79/83/95')
  assert.equal(shop(2),undefined);assert.equal(s.food,7);assert.equal(stockCount('rice'),9)
  assert.equal(buyPocketItem('cake',5),undefined);assert.equal(stockCount('cake'),5)
  assert.ok(buyPocketItem('cake',0))
  assert.equal(packMeal('espresso',18),undefined)
  assert.ok(eatFood('espresso'));assert.ok(!eatFood('espresso'))
  assert.equal(shop(0),undefined);s.mood=2
  assert.ok(!eatFood('egg'));assert.equal(stockCount('egg'),1)
  assert.ok(!work(0));assert.ok(!s.ended);balanced()
 }
 {
  init()
  s.mood=12
  assert.equal(playWith('camera'),false)
  assert.equal(buyPocketItem('camera'),undefined);assert.ok(buyPocketItem('camera'))
  assert.equal(buyPocketItem('kite'),undefined)
  assert.ok(!playWith('kite'))
  Object.assign(local(),{outside:true,zone:1,x:430,y:520})
  assert.ok(playWith('camera'))
  const photo=s.photos.at(-1)
  assert.equal(photo.kind,'snapshot');assert.equal(photo.zone,1)
  assert.ok(photo.note.includes(stocks[s.stock].name))
  assert.ok(playWith('kite'));assert.equal(s.mood,53)
  assert.equal(bagState().kiteUntil,dutyMinute()+45)
  assert.equal(minuteOfDay(),openAt+20)
  assert.equal(buyPocketItem('handheld'),undefined)
  assert.ok(playWith('handheld'))
  s.pnl=-1;assert.ok(playWith('bullToy'));assert.equal(s.mood,89)
  s=JSON.parse(JSON.stringify(s));startChronicle(true)
  for(const k of Object.keys(pastimes))assert.ok(!playWith(k))
  s.pnl=0;tomorrow();assert.ok(playWith('bullToy'))
  local().zone=0;assert.ok(playWith('camera'))
  const shot=s.photos.at(-1)
  assert.equal(shot.board.date,date())
  assert.ok(shot.board.rows[1].text.includes(stocks[s.stock].name))
  tomorrow();assert.notEqual(shot.board.date,date());balanced()
 }
 {
  init()
  spend(s.cash);s.satiety=12;bagState().stock.rice=0
  assert.ok(buyPocketItem('rice'));assert.ok(requestMeal())
  assert.ok(eatFood('porridge'));assert.equal(s.satiety,44)
  s.satiety=10;assert.ok(!requestMeal());balanced()
  init();s.satiety=21;bagState().auto=true
  elapseGame(10*minuteMs)
  assert.equal(s.satiety,50);assert.equal(stockCount('rice'),1)
  assert.equal(s.cash,s.fund)
  init();s.satiety=1;bagState().auto=true;elapseGame(10*minuteMs)
  assert.equal(s.satiety,30);assert.ok(!s.ended)
  init();s.satiety=1;elapseGame(10*minuteMs)
  assert.match(s.ended,/饱腹归零/);assert.ok(!eatFood('rice'))
  init();s.mood=1;elapseGame(150*minuteMs)
  assert.match(s.ended,/心情归零/);assert.ok(!playWith('bullToy'))
  init();s.satiety=16;elapseGame(dayMs*3,true)
  assert.equal(s.satiety,15);assert.ok(!s.ended);assert.equal(date(),20150612)
  init();s.satiety=16;markTo(579*minuteMs);streaming=true;tickClock(1100)
  assert.equal(minuteOfDay(),580);assert.equal(streaming,false)
  init();s.satiety=16;sleepUntilMorning();assert.equal(minuteOfDay(),580)
  init();bagState().auto=true;shop(2)
  elapseGame(dayMs*3,true)
  assert.equal(date(),20150615);assert.equal(minuteOfDay(),openAt)
  assert.equal(s.food,4);assert.equal(stockCount('rice'),3);assert.equal(s.satiety,49)
  assert.ok(!s.ended);balanced()
  console.log('Backpack, migration, survival, meals, toys, asset keys and weekend safeguards passed.')
 }
 function completeShift(id,trip=null){
  const cash=s.cash,income=s.income,energy=s.energy,shifts=s.shift,satiety=s.satiety
  let d=s.life.duty=newDuty(id,trip)
  const seed=s.seed
  assert.equal(claimDuty(d),null)
  const a=local()
  Object.assign(a,{...bay(parkedAt()),outside:true})
  let hops=0
  while(d.step<dutyLimit(d)){
   assert.ok(++hops<12)
   // Reload before every action. A stale job, wrong target, remote interaction
   // or simply arriving at the correct spot must never advance payroll.
   const prev=d,i=d.step
   d=s.life.duty=JSON.parse(JSON.stringify(d))
   assert.equal(claimDuty(prev),null)
   if(id===0&&i===1&&!trip)assert.ok(chooseCustomer(d,d.stops[2].to))
   const stop=dutyStop(d),o=here(stop.to)
   assert.equal(mission()[2],o.id)
   assert.equal(advanceDuty(prev,o.id),undefined)
   assert.equal(advanceDuty(d,'wrong'),undefined)
   a.outside=false
   assert.equal(advanceDuty(d,o.id),undefined)
   a.outside=true
   if(!onSite(d,stop))assert.equal(advanceDuty(d,o.id),undefined)
   if(d.vehicle){
    planDrive(d.vehicle,o)
    let frames=0
    while(d.vehicle.path.length||d.vehicle.crossing){
     assert.ok(frames++<1000)
     moveCar(d.vehicle,new Set(),.04)
    }
    Object.assign(a,{x:d.vehicle.x,y:d.vehicle.y,zone:d.vehicle.zone})
   }else{
    const to=stop.board?besideVehicle(o):o
    const route=pathTo(to.x,to.y)
    for(const [x,y] of route){assert.ok(pass(x,y));Object.assign(a,{x,y})}
   }
   assert.equal(claimDuty(d),null)
   assert.ok(onSite(d,stop),o.id)
   assert.ok(advanceDuty(d,o.id))
   assert.equal(d.step,i+(stop.board||stop.park?0:1))
   assert.equal(s.cash,cash);assert.equal(s.energy,energy);assert.equal(s.shift,shifts)
   if(d.step<dutyLimit(d))assert.equal(claimDuty(d),null)
  }
  assert.ok(!d.vehicle)
  assert.equal(seed,s.seed)
  const pay=claimDuty(d)
  assert.ok(pay)
  assert.equal(pay.bonus,dutyScore(d)+(trip?.bonus||0))
  assert.equal(s.income-income,pay.wage+pay.bonus)
  assert.equal(claimDuty(d),null)
  assert.equal(s.energy,energy-energyCost(id))
  assert.equal(s.satiety,satiety-workMeals[id])
  assert.equal(s.shift,shifts+1);balanced()
 }
 for(let id=0;id<6;id++){
  init()
  if(id===1)changeAsset('car',1)
  if(id===4)s.course=true
  completeShift(id)
 }
 for(const [car,id,from,to] of [[4,0,0,'diner'],[4,0,1,'home'],[1,1,2,'ferry'],[1,2,2,null]]){
  init();changeAsset('car',car)
  local().zone=from
  completeShift(id,to?{from:from===2?'hotel':null,to,name:here(to).name,bonus:60}:null)
 }
 for(const [id,n] of [2,3,2,5,3,3].entries()){
  init()
  s.life.duty={id,step:n-1,bonus:80,mistakes:1}
  startChronicle(true)
  const d=s.life.duty
  assert.equal(d.step,Math.floor((n-1)*dutyLimit(d)/n))
  assert.equal(d.bonus,70)
  assert.equal(claimDuty(d),null)
  assert.equal(s.shift,0)
 }
 {
  init()
  const d=s.life.duty=newDuty(0)
  const a=local()
  Object.assign(a,{outside:true,x:here('home').x,y:here('home').y})
  assert.equal(advanceDuty(d,'noodle'),undefined)
  Object.assign(a,{x:here('noodle').x,y:here('noodle').y})
  assert.ok(advanceDuty(d,'noodle'))
  assert.equal(advanceDuty(d,'noodle'),undefined)
  d.due=dutyMinute()-1
  for(const stop of d.stops.slice(1)){
   const {x,y}=here(stop.to)
   Object.assign(a,{x,y})
   assert.ok(advanceDuty(d,stop.to))
  }
  assert.ok(d.late)
  assert.equal(d.bonus,60)
  s.event=0
  assert.equal(claimDuty(d),null)
  s.event=null
  assert.ok(claimDuty(d))
  assert.equal(journey().perfect,0)
 }
 init()
 const route=letters.find(l=>l.key==='route')
 assert.equal(mailReady(route),false)
 assert.equal(wardrobe[1][2](journey()),false)
 completeShift(0)
 assert.equal(wardrobe[1][2](journey()),true)
 assert.equal(journey().orders,2)
 assert.equal(journey().perfect,1)
 completeShift(0)
 assert.equal(journey().orders,4)
 tomorrow();completeShift(0)
 assert.equal(mailReady(route),true)
 assert.equal(reply('route',0),true)
 assert.equal(roadsExtra(),45)
 init()
 journey().orders=5;journey().perfect=1
 changeAsset('car',1);completeShift(1)
 assert.equal(journey().orders,6)
 assert.equal(wardrobe[1][2](journey()),true)
 assert.ok(mailReady(route))
 init()
 s.life.jobs.pop();delete s.life.dayBook
 const original=JSON.stringify(s.life.jobs)
 startChronicle(true)
 assert.equal(s.life.jobs.length,6)
 assert.equal(JSON.stringify(s.life.jobs.slice(0,5)),original)
 completeShift(5);completeShift(2);assert.ok(jobProblem(0))
 markTo(closeAt*minuteMs)
 assert.ok(s.life.closings[0].partial)
 assert.equal(s.life.closings[0].wages,s.life.wages)
 init()
 assert.equal(trade(maxBuy(),false),undefined)
 const size=position().qty
 completeShift(5)
 spend(16);earn(37)
 markTo((closeAt-2)*minuteMs)
 streaming=true;tickClock(1000)
 assert.equal(minuteOfDay(),closeAt)
 assert.equal(streaming,false)
 assert.equal(position().qty,size);assert.equal(available(),0)
 const slip=s.life.closings[0]
 assert.equal(slip.net,round2(slip.pnl+slip.wages+slip.other-slip.spent))
 assert.equal(slip.other,37);assert.equal(slip.worth,worth())
 const frozen=JSON.stringify(slip)
 spend(17);settleChronicle()
 assert.equal(s.life.closings.length,1)
 assert.equal(frozen,JSON.stringify(slip))
 settle();tomorrow();tomorrow();tomorrow()
 assert.equal(s.life.closings.length,1);assert.equal(available(),size)
 markTo(closeAt*minuteMs)
 assert.equal(s.life.closings.length,2)
 const monday=s.life.closings[0]
 assert.equal(monday.spent,streetPrices().food+streetPrices().rent)
 assert.equal(monday.wages,0)
 init()
 s.priceAlerts=[{id:1,target:1,up:true}]
 streaming=true;tickClock(1100)
 assert.equal(minuteOfDay(),openAt+1);assert.equal(streaming,false)
 assert.ok(s.priceAlerts[0].hit)
 console.log('Six street jobs, cross-district driving, old job migration, interrupted work, once-only pay, closing snapshots, holidays and live replay stops passed.')
 init()
 // Quotes and paperwork use the actual fill, including sub-lot exits and buying fees.
 const initial=s.cash
 assert.ok(!validLot(37,false)&&validLot(100,false))
 const preview=orderQuote(200,false)
 assert.equal(trade(200,false),undefined)
 const buy=journey().records.at(-1)
 assert.equal(buy.flow,preview.flow)
 assert.equal(buy.balance,round2(initial+preview.flow))
 assert.equal(buy.fee,preview.fee)
 assert.equal(buy.holding,200)
 assert.ok(trade(100,true))
 assert.equal(journey().records.length,1)
 markTo(closeAt*minuteMs)
 tomorrow()
 while(marketClosed())tomorrow()
 markTo((openAt+10)*minuteMs)
 const beforeSale=s.cash,basis=position().cost/2
 const sale=orderQuote(100,true)
 assert.equal(trade(100,true),undefined)
 const sold=journey().records.at(-1)
 assert.equal(sold.holding,100)
 assert.equal(sold.balance,round2(beforeSale+sale.flow))
 assert.equal(sold.net,sale.flow)
 assert.equal(sold.realized,round2(sold.net-basis))
 assert.equal(sold.realized,sale.realized)
 assert.deepEqual(JSON.parse(JSON.stringify(journey().records)).at(-1),sold)
 assert.equal(buy.holding,200)
 assert.equal(trade(100,true),undefined)
 assert.equal(journey().records.at(-1).holding,0)
 assert.ok(!s.book[s.stock])
 balanced()
 init()
 s.life.split=25;s.life.jobs[0].shifts=2
 const paid=takeShift(0)
 assert.ok(paid.promoted)
 payBonus(paid,75)
 assert.equal(paid.stored,Math.floor(paid.wage*.25)+18)
 assert.equal(savings(),paid.stored)
 assert.equal(s.cash,initial+paid.wage+75-paid.stored)
 assert.equal(s.life.jobs[0].shifts,3)
 assert.equal(s.life.jobs[0].wages,paid.wage+75)
 assert.equal(takeShift(1),null)
 balanced()
 console.log('Trade receipts, T+1, partial sales, promotion and split bonus deposits passed.')
 init()
 const shot=deskSnapshot(),first=shot.single[0]
 assert.equal(first.id,s.stock)
 assert.deepEqual(first.line,[Math.round(quote().price*100)])
 markTo(595*minuteMs)
 const current=deskFeed()[0]
 assert.equal(current.line.length,26)
 assert.equal(current.line.at(-1),Math.round(quote().price*100))
 assert.equal(first.line.length,1)
 for(const [house,count] of [[0,0],[2,2],[4,6]]){
  s.house=house
  const screens=deskSnapshot().multi
  assert.equal(new Set(screens.map(d=>d.id)).size,count)
  for(const data of screens)assert.equal(data.line.at(-1),Math.round(quote(data.id).price*100))
 }
 // Friday's last quote remains useful for valuation but must never
 // repopulate a weekend or pre-open tape, including on the pocket chart.
 init()
 markTo(closeAt*minuteMs)
 const rows=stocks[s.stock].rows,friday=quote()
 assert.equal(todayPrices(rows,friday).length,241)
 settle()
 for(const expected of [20150613,20150614,20150615]){
  tomorrow()
  assert.equal(date(),expected)
  assert.equal(clockLabel(),'09:00')
  assert.deepEqual(deskFeed()[0].line,[])
  assert.deepEqual(todayPrices(rows,quote()),[])
  assert.equal(todayTapeEnd(friday),-1)
  assert.ok(visibleSeries(rows,quote(),24).length)
  if(marketClosed()){
   markTo(closeAt*minuteMs)
   assert.equal(todayTapeEnd(quote(s.stock,calendar[s.day])),-1)
   assert.deepEqual(deskFeed()[0].line,[])
  }
 }
 markTo(openAt*minuteMs-1)
 assert.equal(todayTapeEnd(quote()),-1)
 markTo(openAt*minuteMs)
 assert.deepEqual(Array.from(todayPrices(rows,quote())),[quote().r[1]])
 assert.deepEqual(deskFeed()[0].line,[quote().r[1]])
 assert.equal(todayTapeEnd(friday),-1)
 markTo((openAt+1)*minuteMs)
 assert.equal(todayPrices(rows,quote()).length,2)
 assert.equal(todayTapeEnd(quote(16)),-1)
 markTo(breakAt*minuteMs)
 const lunch=todayPrices(rows,quote())
 assert.equal(lunch.length,121)
 markTo(resumeAt*minuteMs)
 assert.deepEqual(todayPrices(rows,quote()),lunch)
 console.log('Weekend and 09:00 charts stay empty, 09:30 first point and lunch continuity passed.')
 init()
 assert.equal(Object.keys(s.life.friends).length,22)
 assert.equal(districts[3].people.length,2)
 const hosts=districts[3].places.map(o=>o.host)
 assert.equal(new Set(hosts).size,9)
 for(const door of districts[3].places){
  const host=here(door.host)
  assert.equal(host.venue,door.id)
  assert.ok(!districts[3].stops.includes(host))
  assert.ok(!districts[3].people.includes(host))
  assert.equal(distance(host,door),0)
  assert.ok(itinerary(host).task.includes(door.name))
 }
 const oldAccount=JSON.stringify(s.life.friends.uncle)
 for(const o of districts[3].residents)delete s.life.friends[o.id]
 startChronicle(true)
 assert.equal(JSON.stringify(s.life.friends.uncle),oldAccount)
 for(const o of districts[3].residents){
  assert.ok(o.startAge>=18&&citizens[o.id]&&s.life.friends[o.id].street)
  assert.ok(projects[o.id].length===2&&neighbors[o.id]&&nightTalk[o.id].length===4)
  assert.ok(streetLine(o))
  const street=s.life.friends[o.id].street
  street.rebuilding=true
  const shift=itinerary(o,5)
  assert.ok(pass(shift.x,shift.y,o.zone))
  delete street.rebuilding
 }
 assert.ok(people.every(o=>s.life.friends[o.id].stock))
 const friends=JSON.stringify(s.life.friends)
 init();assert.equal(JSON.stringify(s.life.friends),friends)
 assert.equal(helpNeighbor('zhou'),true);assert.equal(helpNeighbor('zhou'),false)
 assert.equal(s.food,2)
 assert.ok(unlockedNews().every(n=>n[0]<date()))
 assert.equal(interview(date(),0),false)
 markTo(closeAt*minuteMs)
 assert.equal(unlockedNews()[0][0],date())
 assert.equal(interview(date(),1),true)
 assert.equal(interview(date(),1),false)
 assert.equal(s.photos.at(-1).kind,'news')
 assert.ok(s.life.posts.length>0)
 for(const [day] of headlines)assert.ok(calendar.includes(day),day)
 for(const o of people)for(let k=0;k<bells.length;k++){
  const a=itinerary(o,k),b=itinerary(o,(k+1)%bells.length)
  assert.ok(pass(a.x,a.y,o.zone),o.id)
  const end=pathTo(b.x,b.y,a,o.zone).at(-1)||[a.x,a.y]
  assert.deepEqual(end,[b.x,b.y],o.id+' at '+k)
 }
 for(const d of districts)planRounds(d,null,true)
 const oldMs=s.clockMs,model=s.car
 for(const hour of bells){
  s.clockMs=hour*60*minuteMs
  for(const d of districts)for(const door of d.places)for(const car of carOrder){
   const stop={...bay(door),zone:door.zone}
   s.car=car
   planRounds(d,vehicleBounds(stop),true)
   const exit=besideVehicle(stop)
   for(const o of d.people){
    assert.ok(distance(o,exit)>72,o.id+' blocks exit at '+door.id+' at '+hour)
    assert.ok(pass(o.x,o.y,o.zone))
    assert.ok(d.people.every(other=>other===o||distance(o,other)>72),o.id+' overlaps at '+hour)
   }
  }
 }
 s.car=model
 s.clockMs=oldMs
 tomorrow();tomorrow()
 assert.equal(s.life.friends.uncle.street.stage,1)
 for(let i=0;i<40;i++)tomorrow()
 assert.equal(s.life.friends.zhou.street.stage,2)
 assert.equal(itinerary(here('zhou'),6).task,'回家陪阿敏')
 init()
 assert.ok(vaultMove(460000));assert.equal(s.cash,40000)
 assert.equal(loanOffer('house',1,true).payment,54000)
 assert.equal(changeAsset('house',1,true),undefined);balanced()
 assert.equal(s.cash,0);assert.equal(savings(),446000)
 assert.equal(owed('house'),126000);assert.ok(vaultMove(-400000))
 assert.equal(changeAsset('car',1,true),undefined);balanced()
 assert.equal(owed('car'),22400)
 assert.equal(changeAsset('car',2,true),undefined);balanced()
 assert.equal(owed('car'),70560)
 for(let i=0;i<30;i++)tomorrow()
 assert.equal(owed('house'),124950)
 assert.equal(owed('car'),68600)
 assert.ok(repay('house',true));balanced()
 assert.equal(changeAsset('car',0),undefined);balanced()
 assert.equal(owed('car'),0)
 assert.equal(vaultMove(-1000000),false)
 init(20140707,5000)
 s.life.split=20
 for(let i=0;i<16;i++){completeShift(0);tomorrow()}
 assert.equal(rankOf(s.life.jobs[0]),3)
 assert.ok(savings()>0)
 assert.ok(expandBusiness(0));tomorrow()
 assert.ok(s.life.jobs[0].returns>0);balanced()
 assert.equal(s.trades,0)
 assert.ok(jobProblem(1))
 assert.ok(jobProblem(4))
 init(20140707)
 const r=meetPartner('lan')
 meetPartner('rain')
 assert.equal(together('lan',2)!=null,true)
 assert.equal(together('lan',1),undefined)
 assert.equal(heartAnswer('lan',1),true);assert.equal(heartAnswer('lan',1),false)
 assert.ok(together('lan',1));assert.equal(commitRelationship('lan'),false)
 tomorrow();together('lan',1)
 assert.ok(commitRelationship('lan'));assert.ok(together('rain',1))
 assert.ok(familyChoice('plan'));tomorrow()
 assert.equal(s.life.family.appointment,dayNumber())
 const appointment=s.life.family.appointment
 completeShift(2)
 assert.equal(s.life.family.appointment,appointment)
 assert.ok(together('lan',0))
 markTo(18*3600000);assert.equal(together('lan',1),undefined)
 assert.equal(s.life.family.appointment,0)
 assert.ok(familyChoice('plan'));tomorrow();tomorrow()
 assert.ok(s.life.moodLog.some(a=>a.text==='错过约定'))
 for(let i=0;i<2;i++){together('lan',1);tomorrow()}
 assert.equal(r.count,5);assert.ok(marry(false));assert.equal(familyChoice('child'),false)
 tomorrow();assert.ok(familyChoice('child'))
 assert.ok(homeFrame().child);assert.equal(homeFrame().withId,'lan')
 assert.ok(familyChoice('save'));tomorrow();assert.equal(savings(),35)
 assert.ok(familyChoice('support'))
 for(let i=0;i<30;i++)tomorrow()
 assert.equal(s.life.family.next,dayNumber()+30)
 balanced()
 init()
 const opening=orderCost(100,false)
 assert.equal(trade(100,false),undefined);balanced()
 assert.equal(s.life.first.cost,opening[0])
 assert.equal(s.life.fees,opening[1])
 assert.equal(howItWent().at(-1)[1],worth())
 tomorrow();tomorrow();tomorrow()
 markTo(600*minuteMs);balanced()
 assert.equal(trade(available(),true),undefined);balanced()
 const results=howItWent()
 assert.equal(results.length,5)
 assert.equal(results[1][1],round2(worth()-s.profit))
 assert.equal(results[3][1],results[4][1])
 const before=JSON.stringify(s)
 s=JSON.parse(before);startChronicle(true);assert.equal(JSON.stringify(s),before)
 delete s.life
 const old=worth()
 startChronicle(true);assert.ok(s.life.legacy);assert.equal(worth(),old)
 assert.equal(s.life.first,null)
 init(20150612,100000);s.exposure=100000;s.pnl=-6500;s.profit=-6500;marketFeeling()
 assert.equal(s.life.mind,65);marketFeeling();assert.equal(s.life.mind,65)
 s.profit=0;marketFeeling();assert.equal(s.life.mind,80)
 init(20081231)
 assert.equal(eraId(date()),0);tomorrow();assert.equal(eraId(date()),1)
 assert.ok(s.life.notes.some(n=>n.text.includes(era()[1])))
 // Dressing never changes the value of investments. Old photos retain their original clothes.
 init(20150612,5000)
 assert.deepEqual(wearing(),defaultLook)
 assert.ok(dressUp(1));assert.equal(s.cash,4832);balanced()
 assert.equal(dressUp(1),false)
 const firstLook=s.photos.find(f=>f.kind==='look')
 assert.deepEqual(firstLook.look,{coat:1,cap:8,eyes:12})
 assert.ok(dressUp(9));assert.ok(dressUp(13))
 const cash=s.cash
 assert.ok(dressUp(0));assert.ok(dressUp(1));assert.equal(s.cash,cash)
 s=JSON.parse(JSON.stringify(s));startChronicle(true)
 assert.deepEqual(wearing(),{coat:1,cap:9,eyes:13})
 assert.equal(s.photos.find(f=>f.kind==='look').look.cap,8)
 assert.ok(dressUp(7));assert.equal(dressUp(5),false)
 assert.equal(dressUp(-1),false);balanced()
 delete s.life.dresser;delete s.life.friends.uncle.street
 startChronicle(true);assert.deepEqual(wearing(),defaultLook)
 assert.equal(s.life.friends.uncle.street.stage,0)
 for(const day of [20070104,20100104,20150612,20240102]){
  init(day)
  const cost=streetPrices()
  assert.equal(shop(1),undefined);assert.equal(s.expenses,priceToday(goods[1][1]))
  const before=s.expenses
  tomorrow();assert.equal(s.expenses-before,cost.rent+cost.food)
  assert.equal(changeAsset('house',1),undefined)
  tomorrow();assert.equal(s.life.assets.house.savedRent,cost.rent)
 }
 init()
 assert.equal(answerDinner('call',0),true);assert.equal(answerDinner('call',0),false)
 const f=s.life.family,partner=meetPartner('rain')
 partner.count=5;partner.affinity=82
 assert.ok(commitRelationship('rain'));assert.ok(marry(false))
 assert.ok(answerDinner('dream',1));assert.equal(answerDinner('dream',0),false)
 for(let i=0;i<3;i++){assert.equal(together('rain',0),undefined);tomorrow()}
 assert.equal(f.dream.left,0)
 for(let i=0;i<6;i++)tomorrow()
 assert.equal(f.dream.total,120)
 assert.ok(familyChoice('child'));assert.ok(answerDinner('child',0))
 assert.equal(savings(),800)
 assert.ok(familyChoice('plan'));tomorrow();tomorrow()
 assert.ok(answerDinner('missed',1));balanced()
 init()
 const p=meetPartner('lan');p.count=5;p.affinity=82
 assert.ok(commitRelationship('lan'));assert.ok(marry(false))
 assert.ok(answerDinner('dream',0))
 assert.equal(s.life.family.dream.proceeds,180)
 s.life.family.loss=true
 assert.ok(answerDinner('loss',0))
 assert.ok(trade(101,false));assert.ok(s.life.family.pact)
 const saved=JSON.stringify(s)
 assert.equal(trade(100,false),undefined);assert.equal(p.affinity,88);balanced()
 assert.ok(answerDinner('broken',0));assert.equal(p.affinity,94)
 s=JSON.parse(saved);startChronicle(true)
 tomorrow();tomorrow();tomorrow()
 assert.equal(s.life.family.pact,0)
 assert.ok(s.photos.find(x=>x.tag==='keptWord'));balanced()
 console.log('Wardrobe, prices, family conversations, shared ventures and promises passed.')
 console.log('Life, resident accounts, lending, careers, marriage, child, emotions, historical gating, save and counterfactual checks passed.')
}

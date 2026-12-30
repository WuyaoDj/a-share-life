// Run with node tools/city-test.cjs. This checks the same route solver used by the game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=['living.js','lifestyle.js','city.js','harbor.js','tailor.js','life-art.js','citizens.js','two-wheels.js'].map(name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')).join('\n')
Function('assert','s',source+'\n('+verify.toString()+')()')(assert,{car:0})
function verify(){
 // Measure what the renderer actually paints. A correct hitbox alone can
 // still hide a tiny rider or wheels suspended above the ground.
 function bounds(height,paint){
  let l=Infinity,r=-Infinity,top=Infinity,bottom=-Infinity
  let x=0,y=0,sx=1,sy=1
  const stack=[]
  paint({
   canvas:{height},save(){stack.push([x,y,sx,sy])},
   restore(){[x,y,sx,sy]=stack.pop()},
   scale(u,v){sx*=u;sy*=v},
   translate(u,v){x+=u*sx;y+=v*sy},
   fillRect(u,v,w,h){
    if(!w||!h)return
    l=Math.min(l,x+sx*u,x+sx*(u+w));r=Math.max(r,x+sx*u,x+sx*(u+w))
    top=Math.min(top,y+sy*v);bottom=Math.max(bottom,y+sy*(v+h))
   }
  })
  assert.equal(stack.length,0)
  return {l,r,top,bottom}
 }
 for(const dir of [-1,0,1,2])for(const tick of [0,90,200]){
  for(const look of [defaultLook,...people.map(o=>citizens[o.id]),...pedestrianStyles]){
   const b=bounds(148,p=>drawFigure(p,60,128,figureScale,look,tick,dir,!!tick))
   assert.equal(b.bottom,128)
   assert.ok(b.top>=32&&b.top<=44)
  }
  for(const style of [pedestrianStyles[0],...districts[3].residents.map(o=>citizens[o.id])]){
   const rain=bounds(148,p=>drawFigure(p,60,128,figureScale,style,tick,dir,true,false,'#276880'))
   assert.equal(rain.bottom,128)
   assert.ok(rain.l>=0&&rain.r<=120&&rain.top>=0&&rain.top<14)
  }
 }
 for(const id of [0,4])for(const ridden of [false,true])for(const turn of [0,1]){
  const [width,parked,,moving]=vehicleSizes[id],height=ridden?moving:parked
  for(const braked of [false,true]){
   const tile=bounds(height,p=>twoWheels(p,id,ridden,turn,braked))
   assert.equal(tile.bottom,height)
   assert.ok(tile.l>=0&&tile.r<=width&&tile.r-tile.l>=width-2)
   assert.ok(tile.top>=0&&tile.top<=3)
  }
 }
 console.log('Walking, umbrella clearance and bicycle/scooter pixel bounds passed.')
 function checkAccess(car,allowed){
  s.car=car
  assert.deepEqual(districts.map((d,i)=>driveAccess(i)),allowed)
 }
 checkAccess(0,[true,true,false,true])
 checkAccess(4,[true,true,false,true])
 for(const car of [1,2,3,5,6])checkAccess(car,[true,true,true,true])
 // The three lower districts connect via the Bund. Only cars reach the upper arm.
 assert.deepEqual(districts.map(d=>Object.keys(d.exits)),[['1'],['0','2','3'],['1'],['1']])
 for(const [from,to] of [[0,3],[3,0],[0,2],[2,3]])assert.equal(connection(from,to).next,1)
 for(const [from,d] of districts.entries()){
  for(const line of [...d.roads,...d.foot,d.ramp||[]]){
   for(let i=1;i<line.length;i++)assert.ok(line[i][0]===line[i-1][0]||line[i][1]===line[i-1][1],d.name)
  }
  for(let x=30;x<=worldWidth-30;x+=10){
   const y=d.avenue
   assert.ok(pass(x,y,from,true)&&pass(x,y-78,from),d.name+' traffic at '+x)
  }
  for(const place of d.doors){
   assert.ok(pass(place.x,place.y,from))
   assert.ok(!pass(place.x,place.y-65,from)&&!pass(place.x,place.y-65,from,true))
  }
  for(const to of Object.keys(d.exits).map(Number)){
   const edge=connection(from,to)
   assert.equal(pass(edge.x,edge.y,from),!edge.bridge)
   assert.equal(walkLink(from,to),!edge.bridge)
   assert.ok(pass(edge.x,edge.y,from,true))
   if(!edge.bridge)assert.deepEqual(pathTo(edge.x,edge.y,d.places[0],from).at(-1),[edge.x,edge.y])
   const v={zone:from,x:edge.x,y:edge.y,path:[],speed:0}
   const keys=new Set([edge.bridge?from===1?'w':'s':edge.x<100?'a':'d'])
   if(edge.bridge)for(const id of [0,4]){
    s.car=id;manualExit(v,keys);assert.ok(!v.crossing)
   }
   s.car=1;manualExit(v,keys)
   if(edge.bridge){
    for(let k=0;k<31;k++)moveCar(v,keys,.1)
    assert.equal(v.zone,from);assert.ok(v.bridge>3)
   }
   moveCar(v,keys,.11)
   assert.equal(v.zone,to);assert.ok(!v.bridge&&!v.crossing)
  }
  const town={zone:from,parking:1,x:111,y:999}
  migrateStreet(town)
  assert.equal(distance(town,d.places[1]),0)
  town.x+=10;migrateStreet(town);assert.equal(town.x,d.places[1].x+10)
 }
 let driveCount=0,walkCount=0
 const places=districts.flatMap(d=>d.places)
 assert.equal(stops.length,new Set(stops.map(o=>o.id)).size)
 assert.equal(places.length,25)
 for(const start of places){
  assert.ok(pass(start.px,start.py,start.zone,true))
  assert.equal(here(start.id),start)
  for(const target of districts[start.zone].stops){
   assert.ok(pass(target.x,target.y,target.zone),target.id)
   const path=pathTo(target.x,target.y,bay(start),start.zone)
   let previous=bay(start)
   for(const [x,y] of path){
    assert.ok(x===previous.x||y===previous.y,target.id+' diagonal')
    previous={x,y}
   }
   const [x,y]=path.at(-1)||[start.px,start.py]
   assert.ok(distance({x,y},target)<10,start.id+' -> '+target.id)
   walkCount++
  }
  for(const target of places){
   const v={...bay(start),zone:start.zone,dir:1,speed:0}
   planDrive(v,target)
   for(let k=0;k<800&&v.at<0;k++){
    moveCar(v,new Set(),k%2?.033:.06)
    assert.ok(pass(v.x,v.y,v.zone,true),start.id+' -> '+target.id)
   }
   assert.equal(districts[v.zone].places[v.at]?.id,target.id,start.id+' -> '+target.id)
   driveCount++
  }
 }
 let exits=0
 for(const place of places){
  const stop={...bay(place),zone:place.zone}
  for(const car of carOrder){
   s.car=car
   const box=vehicleBounds(stop),exit=besideVehicle(stop),name=place.id+' / car '+car
   for(const person of districts[place.zone].people){
    for(const delta of [-36,0,36]){
     const x=sidewalkX(person,person.base+delta,box)
     assert.ok(pass(x,person.y,person.zone),name+' sidewalk '+person.id)
    }
   }
   assert.ok(box.left>=0&&box.right<=worldWidth,name)
   assert.ok(exit&&pass(exit.x,exit.y,stop.zone),name)
   assert.ok(carDistance(exit,stop)>=32&&carDistance(exit,stop)<65,name)
   const moving=vehicleBounds(stop,car,true),actor=adultHeight*streetDepth(stop.y)
   assert.equal(moving.half,box.half)
   if(canRide()){
    assert.equal(moving.height,box.height)
    assert.ok(2.3*actor<box.half*2&&box.half*2<3.1*actor,name)
    assert.ok(.74*actor<box.height&&box.height<actor,name)
   }else{
    assert.ok(1.08*actor<box.half*2&&box.half*2<1.2*actor,name)
    assert.ok(1.1*actor<moving.height&&moving.height<1.16*actor,name)
    assert.ok(.6*actor<box.height&&box.height<.75*actor,name)
   }
   // Portrait phones must show the player and the entire parked car together.
   for(const width of [306,372,414]){
    const frame=streetFraming(exit,stop,width,700,false)
    const span=width/frame.z,left=Math.max(0,Math.min(worldWidth-span,frame.left))
    assert.ok(box.left>=left&&box.right<=left+span,name+' cropped car')
    assert.ok(exit.x-32>=left&&exit.x+32<=left+span,name+' cropped player')
   }
   const toward=pathTo(exit.x,exit.y,place,place.zone)
   const [x,y]=toward.at(-1)||[place.x,place.y]
   assert.ok(carDistance({x,y},stop)<65,name)
   exits++
  }
 }
 console.log(exits+' vehicle size, exit and re-entry checks passed.')
 // Stop at the bumper even at a low frame rate. A paused dialog advances no time.
 for(const motor of carOrder)for(const dir of [-1,1])for(const dt of [1/60,.05]){
  const v={motor,dir,x:768-dir*540,y:578,speed:201,cruise:201,wait:0,travelled:0}
  const person={x:768,y:592},half=vehicleBounds(v,motor,true).half
  let slowed=false
  for(let i=0;i<8/dt;i++){
   advanceTraffic(v,person,dt)
   assert.ok((person.x-v.x)*dir>=half+43)
   if(v.speed>0&&v.speed<v.cruise)slowed=true
  }
  assert.ok(slowed&&v.braking)
  assert.equal(v.speed,0)
  assert.ok(Math.abs((person.x-v.x)*dir-half-44)<1)
  const stopped={...v}
  for(let i=0;i<40/dt;i++)advanceTraffic(v,person,dt)
  assert.deepEqual(v,stopped)
  person.y-=100
  advanceTraffic(v,person,0);assert.deepEqual(v,stopped)
  for(let i=0;i<.2/dt;i++)advanceTraffic(v,person,dt)
  assert.equal(v.speed,0)
  for(let i=0;i<.5/dt;i++)advanceTraffic(v,person,dt)
  assert.ok(v.speed>0&&v.speed<v.cruise&&!v.braking)
  for(let i=0;i<4/dt;i++)advanceTraffic(v,person,dt)
  assert.equal(v.speed,v.cruise)
  assert.ok((v.x-person.x)*dir>half)
  // A pedestrian behind the car is not an obstacle.
  person.y=v.y;advanceTraffic(v,person,dt);assert.equal(v.speed,v.cruise)
 }
 console.log('28 traffic checks passed: deceleration, stop, pause, restart and clearance.')
 const old={parking:3}
 returnToStreet(old)
 assert.ok(pass(old.x,old.y,old.zone))
 assert.equal(old.parking,0)
 console.log(walkCount+' walking routes and '+driveCount+' parking routes passed, including cross-district trips.')
}

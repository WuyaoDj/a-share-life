// Run with node tools/city-test.cjs. This checks the same route solver used by the game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=['living.js','lifestyle.js','city.js'].map(name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')).join('\n')
Function('assert','s',source+'\n('+verify.toString()+')()')(assert,{car:0})
function verify(){
 function checkAccess(car,allowed){
  s.car=car
  assert.deepEqual(districts.map((d,i)=>zoneOpen(i)),allowed)
 }
 checkAccess(0,[true,false,false])
 checkAccess(4,[true,true,false])
 for(const car of [1,2,3,5,6])checkAccess(car,[true,true,true])
 let driveCount=0,walkCount=0
 const places=districts.flatMap(d=>d.places)
 assert.equal(stops.length,new Set(stops.map(o=>o.id)).size)
 assert.equal(places.length,16)
 for(const start of places){
  assert.ok(pass(start.px,start.py,start.zone,true))
  assert.equal(here(start.id),start)
  for(const target of districts[start.zone].stops){
   assert.ok(pass(target.x,target.y,target.zone),target.id)
   const path=pathTo(target.x,target.y,bay(start),start.zone)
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
   assert.ok(box.left>=0&&box.right<=1536,name)
   assert.ok(exit&&pass(exit.x,exit.y,stop.zone),name)
   assert.ok(carDistance(exit,stop)>=32&&carDistance(exit,stop)<65,name)
   if(canRide()){
    const actor=81*(streetDepth(stop.y)+.07)
    assert.ok(2.3*actor<box.half*2&&box.half*2<3.1*actor,name)
    assert.ok(.74*actor<box.height&&box.height<actor,name)
   }
   // Portrait phones must show the player and the entire parked car together.
   for(const width of [306,372,414]){
    const frame=streetFraming(exit,stop,width,700,false)
    const span=width/frame.z,left=Math.max(0,Math.min(1536-span,frame.left))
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
 const old={parking:3}
 returnToStreet(old)
 assert.ok(pass(old.x,old.y,old.zone))
 assert.equal(old.parking,0)
 console.log(walkCount+' walking routes and '+driveCount+' parking routes passed, including cross-district trips.')
}

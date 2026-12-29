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
 const old={parking:3}
 returnToStreet(old)
 assert.ok(pass(old.x,old.y,old.zone))
 assert.equal(old.parking,0)
 console.log(walkCount+' walking routes and '+driveCount+' parking routes passed, including cross-district trips.')
}

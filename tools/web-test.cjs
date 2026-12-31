// Verify the published assets and exercise partial network failure without a browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name),'utf8')
const client=read('release/client.js'),page=read('index.html')
assert.ok(page.includes(read('boot.js'))&&page.includes(read('harbor.js'))&&page.includes(read('style.css')))
assert.ok(!page.includes('src="assets/market.js"'))
const head=client.slice(0,client.indexOf('const sprites='))
const {WEB_PACKS,HISTORY,INDEX_HISTORY,unpackBars}=Function(head+'\nreturn {WEB_PACKS,HISTORY,INDEX_HISTORY,unpackBars}')()
const raw=Function(read('assets/market.js')+'\n'+read('assets/indices.js')+'\nreturn {HISTORY,INDEX_HISTORY}')()
assert.deepEqual(INDEX_HISTORY,raw.INDEX_HISTORY)
assert.deepEqual(HISTORY[0],raw.HISTORY[0])
const requests=Object.create(null)
let started=false,prepared=false
const nodes={}
const node=id=>nodes[id]??={id,style:{},firstElementChild:{style:{}},dataset:{},classList:{add(){},remove(){}},
 setAttribute(k,v){this[k]=v},remove(){},getContext(){return {}}}
const window={addEventListener(){},removeEventListener(){}}
const document={querySelectorAll:()=>[],body:node('body'),getElementById:id=>id==='search'?null:node(id),createElement:()=>({...node('script'),dataset:{}}),head:{
 append(el){
  const url=el.src.split('?')[0]
  requests[url]=(requests[url]||0)+1
  if(url.endsWith('prices-02.js')&&requests[url]<3)return el.onerror()
  Function('gameBoot',read(url))(boot);el.onload()
 }
}}
const boot=Function('window','document','matchMedia','HISTORY','WEB_PACKS','STOCK_CATALOG','unpackBars','console',
 "const location={protocol:'file:'},read=()=>({s:{book:{[WEB_PACKS[2][1]]:{qty:100}}}}),firstLaunch=true,districts=[0],loadStreet=()=>{};\n"+read('boot.js')+'\nreturn gameBoot')(
 window,document,()=>({matches:true}),HISTORY,WEB_PACKS,HISTORY.slice(1),unpackBars,{...console,warn:e=>assert.equal(e.message,'行情 3')})
async function run(){
 const prepare=()=>{prepared=true;return ()=>{started=true}}
 assert.deepEqual(boot.required(),[])
 assert.deepEqual(boot.required({stock:1,book:{2:{qty:100}}}),[])
 assert.deepEqual(boot.required({stock:WEB_PACKS[3][1],life:{friends:{test:{stock:WEB_PACKS[5][1]}}}}),[3,5])
 const pending=folio=>boot.required({stock:1,life:{folio}})
 assert.deepEqual(pending({queue:[{kind:'call',id:WEB_PACKS[2][1]}]}),[2])
 assert.deepEqual(pending({queue:[{kind:'match',id:WEB_PACKS[1][1]}],match:{against:WEB_PACKS[3][1]}}),[1,3])
 assert.equal(pending({scan:{rules:[1]}}).length,WEB_PACKS.length)
 assert.equal(pending({files:{1:{agent:1}},queue:[{kind:'reply',id:1}]}).length,WEB_PACKS.length)
 await boot.start(prepare)
 assert.equal(prepared,false);assert.equal(started,false)
 assert.equal(node('bootRetry').hidden,false)
 assert.match(node('bootStatus').textContent,/第 3 包/)
 node('bootRetry').onclick()
 for(let i=0;i<500&&(!started||boot.notice());i++)await new Promise(resolve=>setTimeout(resolve,10))
 assert.equal(started,true)
 assert.equal(node('bootMeter')['aria-valuenow'],100)
 assert.equal(Object.values(requests).filter(n=>n===1).length,WEB_PACKS.length-1)
 assert.equal(requests['release/prices-02.js'],3)
 assert.equal(raw.HISTORY.length,HISTORY.length)
 for(let i=1;i<HISTORY.length;i++)assert.deepEqual(HISTORY[i],raw.HISTORY[i])
 const rows=[...HISTORY,...INDEX_HISTORY].reduce((n,[,,r])=>n+r.length,0)
 console.log(WEB_PACKS.length,'packs,',rows,'daily bars matched exactly. Only the failed pack retried, no early restore.')
}
run().catch(error=>{console.error(error);process.exitCode=1})

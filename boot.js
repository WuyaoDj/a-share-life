'use strict'
// Prepare the series in short tasks. The trading engine and tape cache keep
// references to the same arrays, but no save is read until every row is ready.
const gameBoot=(()=>{
 const byId=id=>document.getElementById(id)
 const screen=byId('arrival'),p=byId('arrivalArt').getContext('2d')
 const status=byId('bootStatus'),count=byId('bootCount'),meter=byId('bootMeter')
 const tip=byId('bootTip'),retry=byId('bootRetry')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const queue=[]
 const began=performance.now()
 let done=false,failed=false,frame=0
 const slow=setTimeout(()=>{
  if(!done&&!failed){tip.textContent='首次加载历史数据较多，请稍候。';retry.hidden=false}
 },15000)
 retry.onclick=()=>location.reload()
 function fail(text){
  if(done||failed)return
  failed=true;clearTimeout(slow)
  status.textContent=text;count.textContent='';retry.hidden=false
  tip.textContent='检查网络或离线文件后再试。'
  meter.classList.add('stalled')
 }
 function handleError(e){
  if(e.target?.tagName==='SCRIPT'||e instanceof ErrorEvent)fail('启动文件未能载入')
 }
 window.addEventListener('error',handleError,true)
 function progress(label,n,detail=''){
  if(failed)return
  status.textContent=label
  count.textContent=detail
  if(n!=null){
   meter.setAttribute('aria-valuenow',n)
   meter.firstElementChild.style.width=n+'%'
  }
 }
 function renderArrival(t){
  if(!screen.isConnected)return
  if(!frame||t-frame>=40){
   frame=t
   const elapsed=reduced.matches?0:t-began
   drawHarbor(p,elapsed,1230,20200101)
   const [b,box,light]=brushes(p)
   const x=132+(elapsed/64)%430,y=90+Math.sin(elapsed/470)
   for(const left of [x,x-430]){
    b(left-10,y+4,49,1,'#ffe2a766')
    box(left,y,36,5,'#cb4e47');box(left+5,y-5,25,6,'#ffdf99')
    for(let i=0;i<4;i++)b(left+7+i*6,y-3,3,2,'#4a4056')
    b(left+10,y-9,4,4,'#222844');light(left+29,y,9,'#ff9f3fc2')
   }
   for(let i=0;i<3;i++){
    const steam=(Math.floor(elapsed/210)+i*4)%12
    b(x+10-steam,y-10-steam,3,2,'#ffedcb66')
   }
  }
  if(!reduced.matches)requestAnimationFrame(renderArrival)
 }
 renderArrival(began)
 progress('载入历史行情与街景…')
 const yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0))
 async function start(prepare){
  try{
   if(failed)return
   if(HISTORY.length!==STOCK_CATALOG.length+1)throw Error('行情目录不完整')
   const total=queue.length
   for(let i=0;i<total;){
    const from=performance.now()
    do{
     const task=queue[i++]
     const [code,,rows]=JSON.parse(task.source)
     if(code!==task.code||!rows.length)throw Error('行情数据不匹配')
     for(const row of rows)task.dest.push(row)
     task.source=null
    }while(i<total&&performance.now()-from<8)
    progress('整理历史行情',Math.round(i/total*85),i+' / '+total+' 只')
    await yieldTask()
    if(failed)return
   }
   queue.length=0
   progress('读取本机存档',90)
   const launch=prepare()
   const zone=firstLaunch?0:zoneId()
   const image=streetArt[zone]
   progress('点亮'+districts[zone].name+'的街灯',94)
   if(image.decode)await image.decode()
   else if(!image.naturalWidth)await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject})
   if(failed)return
   progress('上海，见面了。',100,'100%')
   await yieldTask()
   if(failed)return
   document.body.classList.remove('loading')
   launch()
   done=true
   clearTimeout(slow)
   window.removeEventListener('error',handleError,true)
   screen.classList.add('ready')
   setTimeout(()=>screen.remove(),reduced.matches?0:260)
  }catch(e){
   console.error(e);fail('未能完成加载')
  }
 }
 return {queue,start}
})()
function stageSeries(source,i){
 const [code,name]=STOCK_CATALOG[i-1],dest=[]
 gameBoot.queue.push({code,dest,source})
 return [code,name,dest]
}

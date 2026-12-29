'use strict'
// Prepare the series in short tasks. The trading engine and tape cache keep
// references to the same arrays, but no save is read until every row is ready.
const gameBoot=(()=>{
 const byId=id=>document.getElementById(id)
 const screen=byId('arrival'),p=byId('arrivalArt').getContext('2d')
 const status=byId('bootStatus'),count=byId('bootCount'),meter=byId('bootMeter')
 const tip=byId('bootTip'),retry=byId('bootRetry')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const queue=[],received=new Map(),completed=new Set()
 const began=performance.now()
 let done=false,failed=false,frame=0,started=false
 let jobsDone=0,attempt=0
 function fail(text,resume,advice='请检查网络后重试。'){
  if(done||failed)return
  failed=true;status.textContent=text;count.textContent=''
  tip.textContent=advice
  retry.hidden=false;retry.textContent=resume?'重试未完成的部分':'重新加载'
  retry.onclick=()=>{
   if(!resume)return location.reload()
   retry.hidden=true;failed=false;attempt++
   meter.classList.remove('stalled')
   resume()
  }
  meter.classList.add('stalled')
 }
 function handleError(e){
  if(e.target?.tagName==='SCRIPT'&&e.target.dataset.part)return
  if(e.target?.tagName==='SCRIPT'||e instanceof ErrorEvent)fail('启动文件执行失败')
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
 // The static release also runs from file://, where fetch of adjacent files is blocked.
 function script(url,part,limit=15000){
  return new Promise((resolve,reject)=>{
   const node=document.createElement('script')
   const finish=error=>{
    clearTimeout(timeout)
    node.onload=node.onerror=null;node.remove()
    if(error)reject(Error(part));else resolve()
   }
   const timeout=setTimeout(()=>finish(true),limit)
   node.dataset.part=part
   node.onload=()=>finish(false);node.onerror=()=>finish(true)
   node.src=url
   document.head.append(node)
  })
 }
 function loadClient(url){
  progress('正在载入游戏程序',3)
  const slow=setTimeout(()=>{
   if(!started&&!failed)tip.textContent='网络有点慢，正在等待游戏程序。'
  },6000)
  script(url,'程序').then(()=>{
   if(!started)fail('游戏程序没有启动')
  }).catch(()=>{
   if(!started)fail('游戏程序下载超时或失败')
  }).finally(()=>clearTimeout(slow))
 }
 function packet(index,batch){
  if(!completed.has(index))received.set(index,batch)
 }
 async function installPack(index){
  const [url,from,n]=WEB_PACKS[index]
  for(let k=0;k<2;k++){
   try{
    if(!received.has(index)){
     const suffix=k||attempt?'&retry='+attempt+'-'+k:''
     await script(url+suffix,'行情 '+(index+1),12000)
    }
    const batch=received.get(index)
    if(!batch||batch.length!==n)throw Error('行情缺失')
    // Decode first, commit once. A retry can never append the same rows twice.
    const rows=[]
    for(let j=0;j<batch.length;j++){
     const [code,encoded]=batch[j]
     if(code!==HISTORY[from+j][0])throw Error('股票代码不匹配')
     rows.push(unpackBars(encoded))
     if(j%5===4)await yieldTask()
    }
    for(let i=0;i<n;i++)HISTORY[from+i][2].push(...rows[i])
    completed.add(index);received.delete(index);jobsDone+=n
    progress('整理历史行情',10+Math.round(80*jobsDone/STOCK_CATALOG.length),jobsDone+' / '+STOCK_CATALOG.length+' 只')
    tip.textContent='已完成 '+completed.size+' / '+WEB_PACKS.length+' 个行情包'
    return
   }catch(error){
    received.delete(index)
    if(k)throw error
    tip.textContent='第 '+(index+1)+' 包下载中断，正在自动重试。'
   }
  }
 }
 async function getPacks(){
  const tasks=WEB_PACKS.map((_,i)=>i).filter(i=>!completed.has(i))
  const missed=[]
  progress('下载历史行情',10+Math.round(80*jobsDone/STOCK_CATALOG.length),jobsDone+' / '+STOCK_CATALOG.length+' 只')
  tip.textContent='分包载入 · 已完成 '+completed.size+' / '+WEB_PACKS.length+' 包'
  async function worker(){
   while(tasks.length&&!failed){
    const i=tasks.shift()
    try{await installPack(i)}catch(error){missed.push(i);console.warn(error)}
   }
  }
  await Promise.all(Array.from({length:4},worker))
  return missed
 }
 async function start(prepare){
  started=true
  try{
   if(failed)return
   if(HISTORY.length!==STOCK_CATALOG.length+1)throw Error('行情目录不完整')
   if(typeof WEB_PACKS!=='undefined'){
    const missing=await getPacks()
    if(missing.length){
     return fail('第 '+missing.map(i=>i+1).join('、')+' 包未能载入',()=>start(prepare),'已保留 '+jobsDone+' 只股票的数据。')
    }
    if(jobsDone!==STOCK_CATALOG.length)throw Error('行情包数量异常')
   }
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
    progress('整理历史行情',Math.round(i/total*90),i+' / '+total+' 只')
    await yieldTask()
   }
   if(failed)return
   queue.length=0
   progress('读取本机存档',94)
   const launch=prepare()
   const zone=firstLaunch?0:zoneId()
   loadStreet(zone)
   progress('上海，见面了。',100,'100%')
   await yieldTask()
   if(failed)return
   document.body.classList.remove('loading')
   launch()
   done=true
   window.removeEventListener('error',handleError,true)
   screen.classList.add('ready')
   setTimeout(()=>screen.remove(),reduced.matches?0:260)
   for(const i of districts.keys())if(i!==zone)loadStreet(i)
  }catch(e){
   console.error(e);fail('未能完成加载',null,'行情或存档读取异常，已停止启动。')
  }
 }
 return {queue,start,loadClient,packet}
})()
function stageSeries(source,i){
 const [code,name]=STOCK_CATALOG[i-1],dest=[]
 gameBoot.queue.push({code,dest,source})
 return [code,name,dest]
}

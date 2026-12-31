'use strict'
// Prepare the series in short tasks. The trading engine and tape cache keep
// references to the same arrays. Load dependencies of a save before valuing it.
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
  script(url,'程序',60000).then(()=>{
   if(!started)fail('游戏程序没有启动')
  }).catch(()=>{
   if(!started)fail('游戏程序下载超时或失败')
  }).finally(()=>clearTimeout(slow))
 }
 function packet(index,batch){
  if(!completed.has(index))received.set(index,batch)
 }
 // Only the files needed to value an existing game delay entry. Background
 // packs extend the available universe without touching balances or the clock.
 function required(state){
  if(!state)return []
  const j=state.journey,l=state.life
  const ids=new Set([state.stock,j?.duel?.id,j?.town?.hint?.id,l?.first?.id,
   ...Object.keys(state.book||{}).map(Number),...(state.priceAlerts||[]).map(a=>a.id),
   ...Object.values(l?.friends||{}).map(a=>a.stock),
   ...(l?.folio?.queue||[]).map(p=>p.id),l?.folio?.match?.against,
   ...(j?.records||[]).filter(a=>a.sell&&a.net!=null).map(a=>a.id),
   ...(state.slips||[]).filter(a=>a.value==null).flatMap(a=>a.lots.map(v=>v.id))])
  const needsMarket=l?.folio?.scan||l?.folio?.queue?.some(p=>p.kind==='reply'&&l.folio.files[p.id]?.agent===1)
  return WEB_PACKS.map((_,i)=>i).filter(i=>{
   const [,from,n]=WEB_PACKS[i]
   return !completed.has(i)&&(needsMarket||[...ids].some(id=>id>=from&&id<from+n))
  })
 }
 let background=false,problem=false
 const notice=()=>typeof WEB_PACKS==='undefined'||jobsDone===STOCK_CATALOG.length?'':(problem?'下载中断 · 点此重试': '后台载入行情')+'　'+jobsDone+' / '+STOCK_CATALOG.length+' 只'
 function refresh(){
  if(!done)return
  for(const el of document.querySelectorAll('[data-download]')){
   el.textContent=notice()
   el.hidden=!el.textContent
  }
  if(!firstLaunch&&!outdoors()&&marketUI.tab!=='stock')renderMarket(true)
  if(byId('search'))byId('search').oninput()
  if(byId('pocketSearch'))byId('pocketSearch').oninput?.()
 }
 async function completeMarket(){
  if(typeof WEB_PACKS==='undefined'||background||!notice())return
  background=true;problem=false
  refresh()
  const missing=await getPacks(WEB_PACKS.map((_,i)=>i).filter(i=>!completed.has(i)))
  background=false;problem=!!missing.length
  refresh()
 }
 // An idle timeout resets whenever bytes arrive. Never interrupt a slow transfer.
 async function transfer(url,index){
  if(location.protocol==='file:'||typeof fetch==='undefined')return script(url,'行情 '+(index+1),60000)
  const controller=new AbortController()
  let timeout
  const active=()=>{
   clearTimeout(timeout)
   timeout=setTimeout(()=>controller.abort(),45000)
  }
  active()
  try{
   const response=await fetch(url,{signal:controller.signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   let text=''
   if(response.body?.getReader){
    const reader=response.body.getReader(),decoder=new TextDecoder()
    while(true){
     const chunk=await reader.read()
     if(chunk.done)break
     active();text+=decoder.decode(chunk.value,{stream:true})
     if(!done)tip.textContent='读取存档所需行情 · 第 '+(index+1)+' 包已收 '+Math.ceil(text.length/1024)+' KB'
    }
    text+=decoder.decode()
   }else text=await response.text()
   const prefix='gameBoot.packet('+index+','
   if(!text.startsWith(prefix)||!text.endsWith(');\n'))throw Error('行情文件格式不符')
   packet(index,JSON.parse(text.slice(prefix.length,-3)))
  }finally{clearTimeout(timeout)}
 }
 async function installPack(index){
  const [url,from,n]=WEB_PACKS[index]
  for(let k=0;k<2;k++){
   try{
    if(!received.has(index)){
     const suffix=k||attempt?'&retry='+attempt+'-'+k:''
     await transfer(url+suffix,index)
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
    if(done)return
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
 async function getPacks(tasks){
  const missed=[]
  if(!done)progress('载入存档所需行情',10+Math.round(80*jobsDone/STOCK_CATALOG.length),jobsDone+' / '+STOCK_CATALOG.length+' 只')
  tip.textContent='分包载入 · 已完成 '+completed.size+' / '+WEB_PACKS.length+' 包'
  async function worker(){
   while(tasks.length&&!failed){
    const i=tasks.shift()
    try{await installPack(i)}catch(error){missed.push(i);console.warn(error)}
    if(done)refresh()
   }
  }
  await Promise.all(Array.from({length:3},worker))
  return missed
 }
 async function start(prepare){
  started=true
  try{
   if(failed)return
   if(HISTORY.length!==STOCK_CATALOG.length+1)throw Error('行情目录不完整')
   if(typeof WEB_PACKS!=='undefined'){
    jobsDone=HISTORY.filter(a=>a[2].length).length-1
    const needed=required(read('auto')?.s)
    const missing=needed.length?await getPacks(needed):[]
    if(missing.length){
     return fail('第 '+missing.map(i=>i+1).join('、')+' 包未能载入',()=>start(prepare),'已保留 '+jobsDone+' 只股票的数据。')
    }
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
   await completeMarket()
  }catch(e){
   console.error(e);fail('未能完成加载',null,'行情或存档读取异常，已停止启动。')
  }
 }
 return {queue,start,loadClient,packet,notice,completeMarket,required}
})()
function stageSeries(source,i){
 const [code,name]=STOCK_CATALOG[i-1],dest=[]
 gameBoot.queue.push({code,dest,source})
 return [code,name,dest]
}

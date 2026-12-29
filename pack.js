'use strict'
// Lossless integer encoding, including exact dates, volume and UTF-8 distribution notes.
// Keep this format in sync with tools/web.py. No browser decompression APIs required.
function unpackBars(encoded){
 const data=atob(encoded),decoder=new TextDecoder()
 let offset=0,day=0,previous=0
 function next(){
  let value=0,scale=1
  for(let k=0;k<8;k++){
   if(offset>=data.length)throw Error('行情数据不完整')
   const byte=data.charCodeAt(offset++)
   value+=(byte&127)*scale
   if(byte<128)return value
   scale*=128
  }
  throw Error('行情字段异常')
 }
 function delta(){
  const n=next()
  return n%2?-(n+1)/2:n/2
 }
 const count=next()
 if(!count||count>100000)throw Error('行情长度异常')
 const rows=new Array(count)
 for(let i=0;i<count;i++){
  const step=next()
  day+=Math.floor(step/2)
  const open=previous+delta(),close=open+delta()
  const high=Math.max(open,close)+delta(),low=Math.min(open,close)-delta()
  const row=rows[i]=[day,open,close,high,low,next()]
  previous=close
  if(step%2){
   const size=next()
   if(size>data.length-offset)throw Error('分红字段异常')
   const bytes=new Uint8Array(size)
   for(let j=0;j<size;j++)bytes[j]=data.charCodeAt(offset++)
   row.push(decoder.decode(bytes))
  }
 }
 if(offset!==data.length)throw Error('行情包长度不符')
 return rows
}

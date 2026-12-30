// The books, songs, photos and recordings in this browser, taken apart into pieces that can travel and put together again.
// The first piece is always the JSON; the big parts follow. A song that is renamed, or a book that is opened, then only sends its small piece again.
import {pack,unpack} from './move-file.js'
const B64='data:image/jpeg;base64,'
export const SOURCES={
 book:{db:'ecu_novels_db_v1',store:'books',keyPath:'id',label:'書',also:s=>s.createObjectStore('dictCache',{keyPath:'word'}),main:1,name:r=>r.title},
 picture:{db:'ecu_book_pictures_v1',store:'pictures',label:'書的插圖'},
 photo:{db:'ecu_town',store:'photos',label:'小島照片'},
 voice:{db:'ecu-human-audio',store:'recordings',keyPath:'id',label:'錄音',name:r=>r.text},
 song:{db:'ecu-private-music',store:'tracks',keyPath:'id',label:'歌曲',main:1,name:r=>r.meta?.title||r.file?.name||r.name},
 asset:{db:'ecu_astral_assets_v1',store:'assets',label:'PDF 與私人檔案',name:r=>r.name},
 pack:{db:'ecu-listening-packs-v1',store:'packs',keyPath:'packId',label:'聽力包',name:r=>r.title||r.packId}
}
export const kindOf=id=>id.slice(0,id.indexOf('/')),keyOf=id=>id.slice(id.indexOf('/')+1)
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
function open({db,store,keyPath,also}){return new Promise((ok,no)=>{
 const r=indexedDB.open(db,1)
 r.onupgradeneeded=()=>{r.result.createObjectStore(store,keyPath?{keyPath}:undefined);also?.(r.result)}
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('請先關閉其他 ECU 分頁'))
})}
async function use(kind,mode,work){
 const s=SOURCES[kind],db=await open(s)
 try{
  const tx=db.transaction(s.store,mode),ended=new Promise((ok,no)=>{tx.oncomplete=ok;tx.onerror=tx.onabort=()=>no(tx.error||Error('這台裝置存不進去'))})
  const out=await wait(work(tx.objectStore(s.store)))
  await ended
  return out
 }finally{db.close()}
}
export const keys=async kind=>(await use(kind,'readonly',s=>s.getAllKeys())).filter(k=>typeof k==='string')
export const getRow=(kind,key)=>use(kind,'readonly',s=>s.get(key))
export const dropRow=(kind,key)=>use(kind,'readwrite',s=>s.delete(key))
export async function putRow(kind,key,row){
 const put=r=>use(kind,'readwrite',s=>SOURCES[kind].keyPath?s.put(r):s.put(r,key))
 try{await put(row)}catch(e){
  // Safari's private windows keep bytes but no files; the player reads both.
  if(kind!=='song'||e.name==='QuotaExceededError')throw e
  const {file,...rest}=row
  await put({...rest,data:await file.arrayBuffer(),name:file.name,type:file.type,lastModified:file.lastModified})
 }
}
const bytesOf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
export function takeApart(kind,row){
 if(kind==='book'){const {chapters,...head}=row;return [JSON.stringify(head),new Blob([JSON.stringify(chapters)])]}
 if(kind==='photo'&&typeof row==='string'&&row.startsWith(B64))return ['"jpeg"',new Blob([bytesOf(row.slice(B64.length))])]
 if(kind==='song'){const {id,meta}=row;row={id,meta:meta||{},file:row.file||new File([row.data],row.name,{type:row.type,lastModified:row.lastModified})}}
 const parts=[],head=pack(row,parts)
 return [JSON.stringify(head),...parts]
}
// `parts` are Blobs of plain bytes, the first one the JSON.
export async function putTogether(kind,parts){
 const head=JSON.parse(await parts[0].text())
 if(kind==='book')return {...head,chapters:JSON.parse(await parts[1].text())}
 if(kind==='photo'&&head==='jpeg'){
  const b=new Uint8Array(await parts[1].arrayBuffer());let s=''
  for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768))
  return B64+btoa(s)
 }
 return unpack(head,i=>{if(!parts[i+1])throw Error('檔案不完整');return parts[i+1]})
}
const quick=s=>{let h=5381;for(let i=0;i<s.length;i++)h=h*33^s.charCodeAt(i);return (h>>>0)+':'+s.length}
// Cheap enough to do for everything on every opening. A file is only read through when its name, size or date changed.
export async function look(kind,row){
 const parts=takeApart(kind,row)
 return {parts,sig:quick(parts[0])+'|'+parts.slice(1).map(p=>p.size).join(',')+(kind==='book'?'|'+quick(await parts[1].text()):'')}
}
export async function hashOf(part){
 const b=typeof part==='string'?new TextEncoder().encode(part):new Uint8Array(await part.arrayBuffer())
 return [Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('').slice(0,40),b.length]
}

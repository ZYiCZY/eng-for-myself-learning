// Earlier copies kept on this device, and the copy both sides last agreed on. They live in IndexedDB, away from the saves themselves.
const NAME='ecu-sync',PER_KEY=12
function open(){return new Promise((ok,no)=>{
 const r=indexedDB.open(NAME,2)
 r.onupgradeneeded=e=>{
  if(e.oldVersion<1){r.result.createObjectStore('base');r.result.createObjectStore('kept',{keyPath:'id',autoIncrement:true})}
  r.result.createObjectStore('files')
 }
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('請先關閉其他 ECU 分頁'))
})}
async function use(store,mode,work){
 const db=await open()
 try{
  return await new Promise((ok,no)=>{
   const tx=db.transaction(store,mode);let out
   Promise.resolve(work(tx.objectStore(store),v=>{out=v})).catch(no)
   tx.oncomplete=()=>ok(out);tx.onerror=tx.onabort=()=>no(tx.error||Error('這台裝置存不了舊版'))
  })
 }finally{db.close()}
}
const all=(s,then)=>{s.getAll().onsuccess=e=>then(e.target.result)}
export const saveBase=(owner,k,hash,value)=>use('base','readwrite',s=>{s.put(value,[owner,k,hash])})
export const readBase=(owner,k,hash)=>use('base','readonly',(s,give)=>{s.get([owner,k,hash]).onsuccess=e=>give(e.target.result??null)})
export const dropBases=(owner,k,but)=>use('base','readwrite',s=>{s.getAllKeys().onsuccess=e=>{for(const x of e.target.result)if(x[0]===owner&&x[1]===k&&!but.includes(x[2]))s.delete(x)}})
// `daily` keeps one a day: for the ordinary backup, where only this side changed.
export const keep=(k,value,why,daily=false)=>use('kept','readwrite',s=>all(s,rows=>{
 const mine=rows.filter(r=>r.k===k),now=Date.now(),day=t=>new Date(t).toDateString()
 if(mine.some(r=>r.value===value)||daily&&mine.some(r=>r.daily&&day(r.at)===day(now)))return
 s.add({k,at:now,why,value,daily})
 for(const r of mine.slice(0,Math.max(0,mine.length+1-PER_KEY)))s.delete(r.id)
}))
export const kept=()=>use('kept','readonly',(s,give)=>all(s,rows=>give(rows.reverse())))
// What is known of each book, song and photo: its pieces (so they are not read through again), and what each account last agreed on.
export const readNotes=()=>use('files','readonly',(s,give)=>{const out={};s.openCursor().onsuccess=e=>{const c=e.target.result;if(!c){give(out);return}out[c.key]=c.value;c.continue()}})
export const writeNote=(id,note)=>use('files','readwrite',s=>{note?s.put(note,id):s.delete(id)})

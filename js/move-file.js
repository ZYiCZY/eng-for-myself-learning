// One file with everything this browser keeps for ECU, to carry to another browser or into the installed app (on an iPhone the two do not share storage).
// Made and read on the device, never uploaded. Reading it in never writes over a book, a song or a record that is already there.
// Layout: "ECUMOVE1", 4 bytes for the length of the JSON, the JSON, then the files it points to one after another.
import {townStarted} from './device-backup.js?v=20261230-shelves1';
const MAGIC='ECUMOVE1',DBS=['ecu_novels_db_v1','ecu_book_pictures_v1','ecu-private-music','ecu_astral_assets_v1','ecu-human-audio','ecu-listening-packs-v1','ecu_town','ecu_private_threads_v1'];
// The sign-in and its sync notes belong to one browser; the dictionary can be fetched again.
const KEEP=k=>/^ecu/i.test(k)&&!k.startsWith('ecu-auto-v1')&&!k.endsWith(':audio-claim');
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
const ended=tx=>new Promise((ok,no)=>{tx.oncomplete=ok;tx.onerror=tx.onabort=()=>no(tx.error||Error('寫入中斷'));});
function openOld(name){return new Promise((ok,no)=>{let fresh=false;const r=indexedDB.open(name);r.onupgradeneeded=()=>{fresh=true;r.transaction.abort();};r.onsuccess=()=>ok(r.result);r.onerror=()=>fresh?ok(null):no(r.error);r.onblocked=()=>no(Error('請先關閉其他 ECU 分頁'));});}
const plain=x=>Object.prototype.toString.call(x)==='[object Object]';
export function pack(v,parts){
 if(v instanceof Blob){parts.push(v);return {$:'blob',i:parts.length-1,type:v.type,...(v instanceof File?{name:v.name,time:v.lastModified}:{})};}
 if(v instanceof Date)return {$:'date',v:v.getTime()};
 if(v instanceof ArrayBuffer||ArrayBuffer.isView(v)){parts.push(new Blob([v]));return {$:'bytes',i:parts.length-1,kind:v instanceof ArrayBuffer?'':v.constructor.name};}
 if(Array.isArray(v))return v.map(x=>pack(x,parts));
 if(plain(v)){const o={};for(const [k,x] of Object.entries(v))if(x!==undefined)o[k]=pack(x,parts);return Object.hasOwn(v,'$')?{$:'object',v:o}:o;}
 if(v!==null&&typeof v==='object')throw Error('有一筆資料的格式無法搬移');
 return v;
}
const KINDS={Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Float32Array};
export async function unpack(v,part){
 if(Array.isArray(v))return Promise.all(v.map(x=>unpack(x,part)));
 if(!v||typeof v!=='object')return v;
 // Copied out first: Safari stores the whole moving file when it is handed a piece of one.
 if(v.$==='blob'){const b=new Blob([await part(v.i,'').arrayBuffer()],{type:v.type});return v.name===undefined?b:new File([b],v.name,{type:v.type,lastModified:v.time});}
 if(v.$==='date')return new Date(v.v);
 if(v.$==='bytes'){const b=await part(v.i,'').arrayBuffer();if(!v.kind)return b;if(!KINDS[v.kind])throw Error('不認得的資料格式');return new KINDS[v.kind](b);}
 const o={};for(const [k,x] of Object.entries(v.$==='object'?v.v:v))Object.defineProperty(o,k,{value:await unpack(x,part),enumerable:true,writable:true,configurable:true});return o;
}
export async function makeMove(){
 const parts=[],local={},dbs=[];
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(KEEP(k))local[k]=localStorage.getItem(k);}
 for(const name of DBS){
  const db=await openOld(name);if(!db)continue;
  try{const d={name,version:db.version,stores:[]};
   for(const s of db.objectStoreNames){const st=db.transaction(s).objectStore(s),[keys,rows]=await Promise.all([wait(st.getAllKeys()),wait(st.getAll())]);
    d.stores.push({name:s,keyPath:st.keyPath,auto:st.autoIncrement,indexes:[...st.indexNames].map(n=>{const x=st.index(n);return {name:n,keyPath:x.keyPath,unique:x.unique,multi:x.multiEntry};}),rows:rows.map((r,i)=>[pack(keys[i],parts),pack(r,parts)])});}
   dbs.push(d);
  }finally{db.close();}
 }
 const head=new TextEncoder().encode(JSON.stringify({format:1,made:new Date().toISOString(),local,dbs,sizes:parts.map(p=>p.size)})),len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,head.length);
 return new File([MAGIC,len,head,...parts],'ECU-搬家檔-'+new Date().toLocaleDateString('sv')+'.ecumove',{type:'application/octet-stream'});
}
export async function readMove(file){
 const bad=()=>Error('這不是 ECU 搬家檔，或檔案沒有下載完整。');
 if(file.size<12||await file.slice(0,8).text()!==MAGIC)throw bad();
 const n=new DataView(await file.slice(8,12).arrayBuffer()).getUint32(0);if(12+n>file.size)throw bad();
 let m;try{m=JSON.parse(await file.slice(12,12+n).text());}catch{throw bad();}
 if(m.format!==1||!plain(m.local)||!Array.isArray(m.dbs)||!Array.isArray(m.sizes)||!m.sizes.every(s=>Number.isSafeInteger(s)&&s>=0))throw bad();
 const from=[];let at=12+n;for(const s of m.sizes){from.push(at);at+=s;}if(at!==file.size)throw bad();
 for(const d of m.dbs)if(!DBS.includes(d.name)||!Array.isArray(d.stores))throw bad();
 return {meta:m,part:(i,type)=>{if(!(i in from))throw bad();return file.slice(from[i],from[i]+m.sizes[i],type);}};
}
export function countMove({meta}){const rows=(db,store)=>meta.dbs.find(d=>d.name===db)?.stores.filter(s=>!store||s.name===store).reduce((n,s)=>n+s.rows.length,0)||0;
 let words=0,tries=0;try{const p=JSON.parse(meta.local.ecu_progress_v2);words=Object.keys(p.wordStates).length;tries=p.attempts.length;}catch{/* none yet */}
 return {made:meta.made,words,tries,island:!!meta.local.ecu_town_v1,books:rows('ecu_novels_db_v1','books'),songs:rows('ecu-private-music'),photos:rows('ecu_town')};}
/* A browser nobody has studied in yet: only then may the saves in the file take the place of the empty ones here. */
export function untouched(storage=localStorage){
 const read=k=>{const raw=storage.getItem(k);return raw===null?null:JSON.parse(raw);};
 try{const p=read('ecu_progress_v2'),g=read('ecu_game_v1'),s=read('ecu_skill_practice_v1');
  return (!p||!p.attempts.length&&!Object.keys(p.wordStates).length&&!(p.novelWords||[]).length&&!(p.novelGrammar||[]).length&&!Object.values(p.reading||{}).some(r=>r.updatedAt))&&!townStarted(read('ecu_town_v1'))&&!(g?.xp>0||g?.defeatedCount>0)&&!(s&&Object.keys(s).length);
 }catch{return false;}
}
// The two sides may have been made by different versions of the site: the newer layout stays, and stores one side lacks are added to it.
async function openFor(d){
 const now=await openOld(d.name),version=Math.max(d.version,now?.version||0);now?.close();
 return new Promise((ok,no)=>{const r=indexedDB.open(d.name,version);r.onupgradeneeded=()=>{for(const s of d.stores){if(r.result.objectStoreNames.contains(s.name))continue;const st=r.result.createObjectStore(s.name,{...(s.keyPath===null?{}:{keyPath:s.keyPath}),autoIncrement:!!s.auto});for(const x of s.indexes||[])st.createIndex(x.name,x.keyPath,{unique:x.unique,multiEntry:x.multi});}};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('請先關閉其他 ECU 分頁'));});
}
export async function applyMove({meta,part},storage=localStorage){
 const fresh=untouched(storage),out={fresh,added:0,had:0,saves:0,kept:0};
 // Books, songs and photos first: if the space runs out here, the study records have not been touched.
 for(const d of meta.dbs){
  const db=await openFor(d);
  try{for(const s of d.stores){
   if(!db.objectStoreNames.contains(s.name))continue;
   const have=new Set((await wait(db.transaction(s.name).objectStore(s.name).getAllKeys())).map(k=>JSON.stringify(k)));
   for(const [key,row] of s.rows){
    const k=await unpack(key,part);if(have.has(JSON.stringify(k))){out.had++;continue;}
    const value=await unpack(row,part),tx=db.transaction(s.name,'readwrite'),st=tx.objectStore(s.name),done=ended(tx);s.keyPath===null?st.add(value,k):st.add(value);await done;out.added++;
   }
  }}finally{db.close();}
 }
 const before=[];
 try{for(const [k,v] of Object.entries(meta.local)){
  if(!KEEP(k)||typeof v!=='string')continue;const now=storage.getItem(k);if(now===v)continue;
  let next=v;
  if(now!==null){
   if(!fresh){out.kept++;continue;}
   if(k==='ecu_studio_v1')try{next=JSON.stringify({...JSON.parse(now),...JSON.parse(v)});}catch{/* the one here cannot be read */}
  }
  before.push([k,now]);storage.setItem(k,next);out.saves++;
 }}catch(e){for(const [k,v] of before)v===null?storage.removeItem(k):storage.setItem(k,v);throw Error('空間不足，學習紀錄沒有變動。'+(e.message||''));}
 return out;
}

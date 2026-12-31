// Private Threads packs, kept in this browser's IndexedDB and nowhere else.
// Not in js/file-rows.mjs, js/sync-merge.mjs or js/device-backup.js on purpose: those are the ways to Firebase and Google Drive. Only the move file, which stays with the person, carries it.
// A pack is one record holding the file as it came, so it is there whole or not at all; the person's own marks and notes sit beside it under [packId, threadId].
import {readPack,parseJson,compare,mergeProgress,NOTHING,PROGRESS,VERSION} from './thread-pack.js?v=20261231-private1';
export const DB='ecu_private_threads_v1';
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
function open(){return new Promise((ok,no)=>{
 const r=indexedDB.open(DB,1);
 r.onupgradeneeded=()=>{r.result.createObjectStore('packs',{keyPath:'packId'});r.result.createObjectStore('progress',{keyPath:['packId','threadId']});};
 r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result);};r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('請先關閉其他 ECU 分頁'));
});}
// Everything in `work` happens in one transaction: an error anywhere undoes all of it.
async function use(mode,work){
 const db=await open();
 try{
  const tx=db.transaction(['packs','progress'],mode),ended=new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error('寫入中斷，沒有存任何東西。'));});
  ended.catch(()=>{});let out;
  try{out=await work(tx.objectStore('packs'),tx.objectStore('progress'));}catch(e){try{tx.abort();}catch{/* already over */}throw e;}
  await ended;return out;
 }catch(e){throw e?.name==='QuotaExceededError'?Error('這台裝置的空間不夠，沒有存進去。'):e;}
 finally{db.close();}
}
const range=id=>IDBKeyRange.bound([id],[id,[]]);
const unpack=row=>({...readPack(parseJson(row.source)),source:row.source,importedAt:row.importedAt,updatedAt:row.updatedAt});
export async function loadAll(){
 const {rows,marks}=await use('readonly',async(p,g)=>{const [rows,marks]=await Promise.all([wait(p.getAll()),wait(g.getAll())]);return {rows,marks};});
 const by=new Map(marks.map(m=>[JSON.stringify([m.packId,m.threadId]),m])),packs=[],broken=[];
 for(const row of rows)try{packs.push(unpack(row));}catch{broken.push({packId:row.packId});}
 packs.sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
 return {packs,broken,progressOf:(packId,threadId)=>({...NOTHING,...by.get(JSON.stringify([packId,threadId]))})};
}
export async function findPack(packId){const row=await use('readonly',p=>wait(p.get(packId)));return row?unpack(row):null;}
// `seen` is the revision the preview compared with (0 when there was none); another tab may have moved on since.
export function savePack(pack,source,seen=0){
 return use('readwrite',async p=>{
  const old=await wait(p.get(pack.packId));
  if((old?.revision||0)!==seen)throw Error('這一包剛剛在別的分頁有變動，請重新選檔案。');
  if(old&&compare(pack,{revision:old.revision,threads:[]}).state!=='newer')throw Error('這台裝置已經有同一版或更新的版本。');
  const now=new Date().toISOString();await wait(p.put({packId:pack.packId,revision:pack.revision,source,importedAt:old?.importedAt||now,updatedAt:now}));
 });
}
export const dropPack=packId=>use('readwrite',async(p,g)=>{await wait(p.delete(packId));await wait(g.delete(range(packId)));});
export const sourceOf=async packId=>{const row=await use('readonly',p=>wait(p.get(packId)));if(!row)throw Error('這一包已經不在了。');return row.source;};
export function changeProgress(packId,threadId,change){
 return use('readwrite',async(p,g)=>{
  if(!await wait(p.getKey(packId)))throw Error('這一包已經被刪除，沒有存進去。');
  const old=await wait(g.get([packId,threadId])),next={...NOTHING,...old,...change({...NOTHING,...old}),packId,threadId,updatedAt:new Date().toISOString()};
  await wait(g.put(next));return next;
 });
}
export async function exportProgress(packId){
 const {row,marks}=await use('readonly',async(p,g)=>{const [row,marks]=await Promise.all([wait(p.get(packId)),wait(g.getAll(range(packId)))]);return {row,marks};});
 if(!row)throw Error('這一包已經不在了。');
 return {format:PROGRESS,schemaVersion:VERSION,packId,revision:row.revision,exportedAt:new Date().toISOString(),threads:marks.map(({packId:_,updatedAt,...m})=>m)};
}
export function restoreProgress(file){
 return use('readwrite',async(p,g)=>{
  if(!await wait(p.getKey(file.packId)))throw Error('這是「'+file.packId+'」的進度備份，請先匯入那一包的原檔，再匯入進度。');
  let notes=0;
  for(const {threadId,...t} of file.threads){
   const old=await wait(g.get([file.packId,threadId]));if(old?.note?.trim()&&t.note.trim()&&old.note!==t.note)notes++;
   await wait(g.put({...mergeProgress(old,t),packId:file.packId,threadId,updatedAt:new Date().toISOString()}));
  }
  return {threads:file.threads.length,notes};
 });
}

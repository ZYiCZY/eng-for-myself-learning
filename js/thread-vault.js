// The private side of Threads Library, kept in this browser's IndexedDB and nowhere else.
// Not in js/file-rows.mjs, js/sync-merge.mjs or js/device-backup.js on purpose: those are the ways to Firebase and Google Drive. Only the move file and the backup file, which stay with the person, carry it.
// A pack is one record holding the file as it came and is never written into; everything the person adds sits beside it and points to it by [packId, threadId, commentId].
import {readPack,parseJson,compare,mergeProgress,NOTHING,PROGRESS,VERSION,LOCAL} from './thread-pack.js?v=20261231-hearts1';
import {likeId} from './thread-hearts.js?v=20261231-hearts1';
import {sha} from './thread-bundle.js?v=20261231-hearts1';
export const DB='ecu_private_threads_v1';
export const STORES={packs:'packId',progress:['packId','threadId'],mediaBlobs:'sha',mediaItems:'id',mediaLinks:'id',forumProfiles:'id',personalThreads:'id',personalComments:'id',forumDrafts:'id',importedReplies:'id',notifications:'id',interactionExports:'requestId',likes:'id',simulatedLikes:'id'};
// What the person made, as opposed to what came in a pack. These go into a backup row by row.
export const OWN=['mediaItems','mediaLinks','forumProfiles','personalThreads','personalComments','forumDrafts','interactionExports','importedReplies','notifications','likes','simulatedLikes'];
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
// Versions 2 and 3 only add stores (3: hearts): what was kept before is not touched.
function open(){return new Promise((ok,no)=>{
 const r=indexedDB.open(DB,3);
 r.onupgradeneeded=()=>{for(const [name,keyPath] of Object.entries(STORES))if(!r.result.objectStoreNames.contains(name))r.result.createObjectStore(name,{keyPath});};
 r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result);};r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('請先關閉其他 ECU 分頁'));
});}
// Everything in `work` happens in one transaction: an error anywhere undoes all of it.
async function use(mode,work,names=Object.keys(STORES)){
 const db=await open();
 try{
  const tx=db.transaction(names,mode),ended=new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error||Error('寫入中斷，沒有存任何東西。'));});
  ended.catch(()=>{});let out;const s=Object.fromEntries(names.map(n=>[n,tx.objectStore(n)]));
  try{out=await work(s);}catch(e){try{tx.abort();}catch{/* already over */}throw e;}
  await ended;return out;
 }catch(e){throw e?.name==='QuotaExceededError'?Error('這台裝置的空間不夠，沒有存進去。'):e;}
 finally{db.close();}
}
const all=store=>wait(store.getAll()),now=()=>new Date().toISOString();
const range=id=>IDBKeyRange.bound([id],[id,[]]);
const unpack=row=>({...readPack(parseJson(row.source)),source:row.source,files:row.files||{},importedAt:row.importedAt,updatedAt:row.updatedAt});
export const newId=(kind='local')=>kind+'-'+crypto.randomUUID();
const byOrder=(a,b)=>a.order-b.order||String(a.id).localeCompare(b.id);
export async function loadAll(){
 const names=['packs','progress',...OWN],d=await use('readonly',async s=>Object.fromEntries(await Promise.all(names.map(async n=>[n,await all(s[n])]))),names);
 const by=new Map(d.progress.map(m=>[JSON.stringify([m.packId,m.threadId]),m])),packs=[],broken=[];
 for(const row of d.packs)try{packs.push(unpack(row));}catch{broken.push({packId:row.packId});}
 packs.sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));d.mediaLinks.sort(byOrder);d.forumProfiles.sort((a,b)=>String(a.createdAt).localeCompare(b.createdAt));
 return {...d,packs,broken,progressOf:(packId,threadId)=>({...NOTHING,...by.get(JSON.stringify([packId,threadId]))})};
}
export async function findPack(packId){const row=await use('readonly',s=>wait(s.packs.get(packId)),['packs']);return row?unpack(row):null;}
export const readBlob=key=>use('readonly',s=>wait(s.mediaBlobs.get(key)),['mediaBlobs']);
// A picture leaves only when no pack and nothing in the photo library points to it any more.
async function sweep(s){
 const used=new Set();for(const p of await all(s.packs))for(const x of Object.values(p.files||{}))used.add(x);for(const m of await all(s.mediaItems))used.add(m.sha);
 for(const k of await wait(s.mediaBlobs.getAllKeys()))if(!used.has(k))await wait(s.mediaBlobs.delete(k));
}
const keepBlob=async(s,b)=>{if(!await wait(s.mediaBlobs.getKey(b.sha)))await wait(s.mediaBlobs.put({sha:b.sha,type:b.type,size:b.bytes.length,width:b.width,height:b.height,data:b.bytes.slice().buffer}));};
export const hashed=async list=>{const out=[];for(const b of list)out.push({...b,sha:await sha(b.bytes)});return out;}; // before the transaction, which would close while waiting

// `seen` is the revision the preview compared with (0 when there was none); another tab may have moved on since.
export async function savePack(pack,source,seen=0,images=new Map()){
 const ids=[...images.keys()],blobs=await hashed(images.values());
 return use('readwrite',async s=>{
  const old=await wait(s.packs.get(pack.packId));
  if((old?.revision||0)!==seen)throw Error('這一包剛剛在別的分頁有變動，請重新選檔案。');
  if(old&&compare(pack,{revision:old.revision,threads:[]}).state!=='newer')throw Error('這台裝置已經有同一版或更新的版本。');
  const files={};for(const a of pack.assets||[]){const i=ids.indexOf(a.id),key=i<0?old?.files?.[a.id]:blobs[i].sha;if(!key)throw Error('少了圖片 '+a.path);files[a.id]=key;}
  for(const b of blobs)await keepBlob(s,b);
  const at=now();await wait(s.packs.put({packId:pack.packId,revision:pack.revision,source,files,importedAt:old?.importedAt||at,updatedAt:at}));await sweep(s);
 });
}
// `own` also takes what the person wrote and attached in this pack. Without it those stay and show up under "my activity".
export const dropPack=(packId,own=true)=>use('readwrite',async s=>{
 await wait(s.packs.delete(packId));
 if(own){await wait(s.progress.delete(range(packId)));for(const n of ['mediaLinks','personalComments','forumDrafts','importedReplies','notifications','likes','simulatedLikes'])for(const r of await all(s[n]))if(r.packId===packId)await wait(s[n].delete(r.id));}
 await sweep(s);
});
export async function filesOf(packId){
 return use('readonly',async s=>{const row=await wait(s.packs.get(packId));if(!row)throw Error('這一包已經不在了。');const images={};for(const [id,key] of Object.entries(row.files||{})){const b=await wait(s.mediaBlobs.get(key));if(b)images[id]=new Uint8Array(b.data);}return {source:row.source,images};},['packs','mediaBlobs']);
}
export function changeProgress(packId,threadId,change){
 return use('readwrite',async s=>{
  if(packId===LOCAL?!await wait(s.personalThreads.getKey(threadId)):!await wait(s.packs.getKey(packId)))throw Error('這一篇已經被刪除，沒有存進去。');
  const old=await wait(s.progress.get([packId,threadId])),next={...NOTHING,...old,...change({...NOTHING,...old}),packId,threadId,updatedAt:now()};
  await wait(s.progress.put(next));return next;
 },['packs','progress','personalThreads']);
}
const plainMarks=marks=>marks.map(({packId:_,updatedAt,...m})=>m);
export async function exportProgress(packId){
 const {row,marks}=await use('readonly',async s=>{const [row,marks]=await Promise.all([wait(s.packs.get(packId)),wait(s.progress.getAll(range(packId)))]);return {row,marks};},['packs','progress']);
 if(!row)throw Error('這一包已經不在了。');
 return {format:PROGRESS,schemaVersion:VERSION,packId,revision:row.revision,exportedAt:now(),threads:plainMarks(marks)};
}
async function addMarks(s,packId,threads){
 let notes=0;
 for(const {threadId,...t} of threads){
  const old=await wait(s.progress.get([packId,threadId]));if(old?.note?.trim()&&t.note.trim()&&old.note!==t.note)notes++;
  await wait(s.progress.put({...mergeProgress(old,t),packId,threadId,updatedAt:now()}));
 }
 return notes;
}
export function restoreProgress(file){
 return use('readwrite',async s=>{
  if(!await wait(s.packs.getKey(file.packId)))throw Error('這是「'+file.packId+'」的進度備份，請先匯入那一包的原檔，再匯入進度。');
  return {threads:file.threads.length,notes:await addMarks(s,file.packId,file.threads)};
 },['packs','progress']);
}

// ---- Photos the person adds. One library row per picture; a link puts it under a thread or a comment.
const sameSpot=(l,t)=>l.packId===t.packId&&l.threadId===t.threadId&&(l.commentId||null)===(t.commentId||null);
async function link(s,mediaIds,target){
 const here=(await all(s.mediaLinks)).filter(l=>sameSpot(l,target));let order=Math.max(0,...here.map(l=>l.order)),added=0;
 for(const mediaId of mediaIds){
  const m=await wait(s.mediaItems.get(mediaId));if(!m)throw Error('這張照片已經不在照片庫裡了。');
  if(here.some(l=>l.mediaId===mediaId&&(l.slotId||null)===(target.slotId||null)))continue;
  await wait(s.mediaLinks.put({id:newId('link'),packId:target.packId,threadId:target.threadId,commentId:target.commentId||null,slotId:target.slotId||null,mediaId,caption:'',alt:m.alt||'',noteZh:'',order:++order,addedAt:now()}));added++;
 }
 return added;
}
export const attach=(mediaIds,target)=>use('readwrite',s=>link(s,mediaIds,target));
export async function addMedia(files,{target=null,collection=''}={}){
 const blobs=await hashed(files);
 return use('readwrite',async s=>{
  const old=await all(s.mediaItems),ids=[];
  for(const b of blobs){
   let m=old.find(x=>x.sha===b.sha);
   if(!m){await keepBlob(s,b);m={id:newId('photo'),sha:b.sha,name:b.name,type:b.type,size:b.bytes.length,width:b.width,height:b.height,alt:'',tags:[],collection,event:'',aiGenerated:false,addedAt:now()};await wait(s.mediaItems.put(m));old.push(m);}
   ids.push(m.id);
  }
  if(target)await link(s,ids,target);return ids;
 });
}
const change=(store,gone)=>(id,more)=>use('readwrite',async s=>{const old=await wait(s[store].get(id));if(!old)throw Error(gone);const next={...old,...more,id};await wait(s[store].put(next));return next;},[store]);
export const changeItem=change('mediaItems','這張照片已經不在了。'),changeLink=change('mediaLinks','這張照片已經拿掉了。');
export const dropLink=id=>use('readwrite',s=>wait(s.mediaLinks.delete(id)),['mediaLinks']);
export const moveLink=(id,by)=>use('readwrite',async s=>{
 const rows=await all(s.mediaLinks),me=rows.find(l=>l.id===id);if(!me)return;const list=rows.filter(l=>sameSpot(l,me)).sort(byOrder),i=list.indexOf(me),j=i+by;if(j<0||j>=list.length)return;
 [list[i],list[j]]=[list[j],list[i]];for(const [n,l] of list.entries())await wait(s.mediaLinks.put({...l,order:n+1}));
},['mediaLinks']);
export const dropItem=id=>use('readwrite',async s=>{
 await wait(s.mediaItems.delete(id));for(const l of await all(s.mediaLinks))if(l.mediaId===id)await wait(s.mediaLinks.delete(l.id));
 for(const p of await all(s.forumProfiles))if(p.avatarMediaId===id)await wait(s.forumProfiles.put({...p,avatarMediaId:null}));
 for(const n of ['personalThreads','personalComments'])for(const p of await all(s[n]))if(p.author.avatarMediaId===id)await wait(s[n].put({...p,author:{...p.author,avatarMediaId:null}}));
 for(const d of await all(s.forumDrafts))if(d.mediaIds?.includes(id))await wait(s.forumDrafts.put({...d,mediaIds:d.mediaIds.filter(x=>x!==id)}));
 await sweep(s);
});

// ---- The forum: identities, own threads and comments, drafts, replies brought back from an outside AI.
export const saveProfile=p=>use('readwrite',async s=>{
 const rows=await all(s.forumProfiles);if(rows.some(x=>x.id!==p.id&&x.username.toLowerCase()===p.username.toLowerCase()))throw Error('「'+p.username+'」你已經用過了，請換一個帳號名稱。');
 for(const c of p.defaultFor||[])for(const x of rows)if(x.id!==p.id&&x.defaultFor?.includes(c))await wait(s.forumProfiles.put({...x,defaultFor:x.defaultFor.filter(y=>y!==c)}));
 await wait(s.forumProfiles.put(p));return p;
},['forumProfiles']);
export const dropProfile=id=>use('readwrite',async s=>{await wait(s.forumProfiles.delete(id));for(const l of await all(s.likes))if(l.profileId===id)await wait(s.likes.delete(l.id));},['forumProfiles','likes']);
// One heart from each identity for one thing; pressing again takes it back. The key says who and where, so there can never be two.
export const toggleLike=(profileId,target)=>use('readwrite',async s=>{
 if(!await wait(s.forumProfiles.getKey(profileId)))throw Error('這個身分已經不在了，請換一個。');
 const id=likeId(profileId,target);if(await wait(s.likes.getKey(id))){await wait(s.likes.delete(id));return {id,on:false};}
 const row={id,profileId,packId:target.packId,threadId:target.threadId,commentId:target.commentId||null,at:now()};await wait(s.likes.put(row));return {id,on:true,row};
},['forumProfiles','likes']);
const heartsAt=async(s,spot)=>{const out={};for(const n of ['likes','simulatedLikes']){out[n]=(await all(s[n])).filter(l=>sameSpot(l,spot));for(const l of out[n])await wait(s[n].delete(l.id));}return out;};
const postStore=kind=>kind==='thread'?'personalThreads':'personalComments';
const spotOf=(kind,row)=>kind==='thread'?{packId:LOCAL,threadId:row.id,commentId:null}:{packId:row.packId,threadId:row.threadId,commentId:row.id};
export const savePost=(kind,row,{mediaIds=[],draftId=null}={})=>use('readwrite',async s=>{
 await wait(s[postStore(kind)].put(row));if(mediaIds.length)await link(s,mediaIds,spotOf(kind,row));if(draftId)await wait(s.forumDrafts.delete(draftId));return row;
});
// Gone when nobody answered, a tombstone when somebody did. What comes back puts it all as it was.
export const removePost=(kind,id)=>use('readwrite',async s=>{
 const store=s[postStore(kind)],old=await wait(store.get(id));if(!old)throw Error('這一則已經刪除了。');
 const own=await all(s.personalComments),ai=await all(s.importedReplies),answered=[...own,...ai].some(c=>kind==='thread'?c.packId===LOCAL&&c.threadId===id:c.parentId===id);
 const spot=spotOf(kind,old),links=(await all(s.mediaLinks)).filter(l=>sameSpot(l,spot));for(const l of links)await wait(s.mediaLinks.delete(l.id));
 const marks=kind==='thread'&&!answered?await wait(s.progress.get([LOCAL,id])):null;if(marks)await wait(s.progress.delete([LOCAL,id]));
 if(answered)await wait(store.put({...old,body:'',originalBody:'',deleted:true,updatedAt:now()}));else await wait(store.delete(id));
 const hearts=await heartsAt(s,spot);
 return {kind,row:old,links,marks,hearts,tombstone:answered};
});
export const undoRemove=({kind,row,links,marks,hearts})=>use('readwrite',async s=>{await wait(s[postStore(kind)].put(row));for(const l of links)if(await wait(s.mediaItems.getKey(l.mediaId)))await wait(s.mediaLinks.put(l));if(marks)await wait(s.progress.put(marks));for(const n of ['likes','simulatedLikes'])for(const l of hearts[n])await wait(s[n].put(l));});
export const saveDraft=d=>use('readwrite',s=>wait(s.forumDrafts.put({...d,updatedAt:now()})),['forumDrafts']);
export const dropDraft=id=>use('readwrite',s=>wait(s.forumDrafts.delete(id)),['forumDrafts']);
export const saveRequest=r=>use('readwrite',s=>wait(s.interactionExports.put(r)),['interactionExports']);
// `rows` were checked against the request; a reply that is here already is left alone and tells nobody again.
// A simulated count is the total for its post: it is written over the old one, never added to it.
export const acceptReplies=(rows,reactions=[])=>use('readwrite',async s=>{
 for(const r of reactions)await wait(s.simulatedLikes.put(r));
 let added=0;for(const r of rows){if(await wait(s.importedReplies.getKey(r.id)))continue;await wait(s.importedReplies.put(r));await wait(s.notifications.put({id:r.id,replyId:r.id,packId:r.packId,threadId:r.threadId,at:r.importedAt,read:false}));added++;}return added;
},['importedReplies','notifications','simulatedLikes']);
export const dropReply=id=>use('readwrite',async s=>{const kids=[...await all(s.importedReplies),...await all(s.personalComments)].some(r=>r.parentId===id);if(kids)throw Error('這則回覆下面還有留言，請先刪除下面的。');const old=await wait(s.importedReplies.get(id));if(old)await heartsAt(s,spotOf('comment',old));await wait(s.importedReplies.delete(id));await wait(s.notifications.delete(id));},['importedReplies','notifications','personalComments','likes','simulatedLikes']);
export const readNotices=ids=>use('readwrite',async s=>{for(const n of await all(s.notifications))if(!n.read&&(!ids||ids.includes(n.id)))await wait(s.notifications.put({...n,read:true}));},['notifications']);

// ---- One file with all of the private library.
export async function collectAll(){
 return use('readonly',async s=>{const data={packs:(await all(s.packs)),progress:await all(s.progress)};for(const n of OWN)data[n]=await all(s[n]);return {data,blobs:await all(s.mediaBlobs)};});
}
const same=(a,b)=>{const flat=x=>Array.isArray(x)?x.map(flat):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,flat(x[k])])):x;return JSON.stringify(flat(a))===JSON.stringify(flat(b));};
export async function compareAll({data}){
 const out={added:0,same:0,differ:0,packs:0,oldPacks:0};
 await use('readonly',async s=>{
  for(const p of data.packs){const old=await wait(s.packs.get(p.packId));if(!old||old.revision<p.revision)out.packs++;else if(old.revision>p.revision)out.oldPacks++;}
  for(const n of OWN)for(const r of data[n]){const old=await wait(s[n].get(r[STORES[n]]));old?same(old,r)?out.same++:out.differ++:out.added++;}
 });return out;
}
// Checked beforehand by readBackup. Newer packs win, reading records are merged, and `replace` says whose version of a changed post stays.
export const restoreAll=({data,blobs},replace=false)=>use('readwrite',async s=>{
 for(const b of blobs)await keepBlob(s,b);
 for(const p of data.packs){const old=await wait(s.packs.get(p.packId));if(!old||old.revision<p.revision)await wait(s.packs.put(p));}
 const marks=new Map();for(const {packId,...t} of data.progress){if(!marks.has(packId))marks.set(packId,[]);marks.get(packId).push(t);}
 for(const [id,list] of marks)await addMarks(s,id,list);
 for(const n of OWN)for(const r of data[n]){const old=await wait(s[n].get(r[STORES[n]]));if(old&&!replace)continue;await wait(s[n].put(r));}
 const names=new Set();for(const p of (await all(s.forumProfiles)).sort((a,b)=>String(a.createdAt).localeCompare(b.createdAt))){let u=p.username;for(let i=2;names.has(u.toLowerCase());i++)u=p.username.slice(0,28)+'_'+i;names.add(u.toLowerCase());if(u!==p.username)await wait(s.forumProfiles.put({...p,username:u}));}
 // A picture this device deleted earlier may still be pointed to by an older row that stays.
 const have=new Set((await all(s.mediaItems)).map(m=>m.id));for(const l of await all(s.mediaLinks))if(!have.has(l.mediaId))await wait(s.mediaLinks.delete(l.id));
 await sweep(s);
});

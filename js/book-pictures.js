// Pictures of imported books, in their own database so that listing the shelf never loads them.
// Stored as plain bytes: Safari's private windows refuse files (Blobs) in IndexedDB.
const run=(mode,fn)=>new Promise((ok,no)=>{
 const open=indexedDB.open('ecu_book_pictures_v1',1);
 open.onupgradeneeded=()=>open.result.createObjectStore('pictures');
 open.onerror=()=>no(open.error);
 open.onsuccess=()=>{const db=open.result,t=db.transaction('pictures',mode),q=fn(t.objectStore('pictures'));t.oncomplete=()=>{db.close();ok(q.result);};t.onabort=()=>{db.close();no(t.error||Error('插圖沒有存成'));};};
});
export async function savePictures(bookId,pictures){
 const list=await Promise.all(Object.entries(pictures).map(async([name,blob])=>[name,blob.type,await blob.arrayBuffer()]));
 await run('readwrite',s=>s.put(list,bookId));
}
export const loadPictures=async bookId=>new Map((await run('readonly',s=>s.get(bookId))||[]).map(([name,type,data])=>[name,new Blob([data],{type})]));
export const dropPictures=bookId=>run('readwrite',s=>s.delete(bookId));

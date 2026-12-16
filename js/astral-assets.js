// Private binary files: separate from existing book and study records, never uploaded.
function openAssets(){return new Promise((resolve,reject)=>{const q=indexedDB.open('ecu_astral_assets_v1',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('assets'))q.result.createObjectStore('assets')};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
async function asset(mode,fn){const db=await openAssets();return new Promise((resolve,reject)=>{const tx=db.transaction('assets',mode);let result;const req=fn(tx.objectStore('assets'));req.onsuccess=()=>result=req.result;tx.oncomplete=()=>{db.close();resolve(result)};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||new Error('本機檔案操作失敗'))}})}
export const putAsset=(id,blob)=>asset('readwrite',s=>s.put(blob,id));
export const getAsset=id=>asset('readonly',s=>s.get(id));
export const removeAsset=id=>asset('readwrite',s=>s.delete(id));

// Private binary files: separate from existing book and study records, never uploaded.
function openAssets(){return new Promise((resolve,reject)=>{const q=indexedDB.open('ecu_astral_assets_v1',1);q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('assets'))q.result.createObjectStore('assets')};q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
async function asset(mode,fn){const db=await openAssets();return new Promise((resolve,reject)=>{const tx=db.transaction('assets',mode);let result;const req=fn(tx.objectStore('assets'));req.onsuccess=()=>result=req.result;tx.oncomplete=()=>{db.close();resolve(result)};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||new Error('本機檔案操作失敗'))}})}
export const putAsset=(id,blob)=>asset('readwrite',s=>s.put(blob,id));
export const getAsset=id=>asset('readonly',s=>s.get(id));
export const removeAsset=id=>asset('readwrite',s=>s.delete(id));

export async function listAssets(){
 const db=await openAssets();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readonly'),req=tx.objectStore('assets').openCursor(),rows=[];req.onsuccess=()=>{const c=req.result;if(!c)return;const v=c.value;if(typeof c.key==='string'&&v instanceof Blob)rows.push({id:c.key,size:v.size,type:v.type,name:v.name||''});c.continue()};tx.oncomplete=()=>{db.close();resolve(rows)};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||new Error('讀取本機檔案失敗'))}})}
export async function addAssetsIfMissing(rows){
 const db=await openAssets();return new Promise((resolve,reject)=>{const tx=db.transaction('assets','readwrite'),st=tx.objectStore('assets');let added=0,skipped=0;for(const {id,blob} of rows){const q=st.getKey(id);q.onsuccess=()=>{if(q.result!==undefined){skipped++;return}st.add(blob,id);added++}}tx.oncomplete=()=>{db.close();resolve({added,skipped})};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||new Error('匯入本機檔案失敗'))}})}

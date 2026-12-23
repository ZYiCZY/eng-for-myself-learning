// Postcard pictures live in this browser's IndexedDB, so they never use up the space kept for study records.
let db;const open=()=>db||=new Promise(r=>{try{const q=indexedDB.open('ecu_town',1);q.onupgradeneeded=()=>q.result.createObjectStore('photos');q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null);}catch{r(null);}});
const kept=new Map(); // pictures of this visit, also the fallback when a private window has no database
const run=async(mode,fn)=>{const d=await open();if(!d)return null;return new Promise(r=>{try{const t=d.transaction('photos',mode),q=fn(t.objectStore('photos'));t.oncomplete=()=>r(q.result??true);t.onerror=t.onabort=()=>r(null);}catch{r(null);}});};
export const put=(id,url)=>{kept.set(id,url);return run('readwrite',s=>s.put(url,id));};
export const get=async id=>kept.get(id)||await run('readonly',s=>s.get(id));
export const drop=id=>{kept.delete(id);return run('readwrite',s=>s.delete(id));};

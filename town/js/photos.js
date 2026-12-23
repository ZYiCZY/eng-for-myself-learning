// Postcard pictures live in this browser's IndexedDB, so they never use up the space kept for study records.
let db;const open=()=>db||=new Promise(r=>{try{const q=indexedDB.open('ecu_town',1);q.onupgradeneeded=()=>q.result.createObjectStore('photos');q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null);}catch{r(null);}});
const kept=new Map(); // pictures of this visit, also the fallback when a private window has no database
export const unsaved=new Set(); // pictures the browser refused to store: they are gone once the page closes
const run=async(mode,fn)=>{const d=await open();if(!d)return null;return new Promise(r=>{try{const t=d.transaction('photos',mode),q=fn(t.objectStore('photos'));t.oncomplete=()=>r(q.result??true);t.onerror=t.onabort=()=>r(null);}catch{r(null);}});};
export const put=async(id,url)=>{kept.set(id,url);const ok=!!await run('readwrite',s=>s.put(url,id));ok?unsaved.delete(id):unsaved.add(id);while(ok&&kept.size>12){const old=[...kept.keys()].find(k=>k!==id&&!unsaved.has(k));if(!old)break;kept.delete(old);}return ok;};
export const get=async id=>{const u=kept.get(id)||await run('readonly',s=>s.get(id));return typeof u==='string'?u:null;};
export const drop=id=>{kept.delete(id);unsaved.delete(id);return run('readwrite',s=>s.delete(id));};
/* Ask the browser not to clear the pictures when the device runs low. It may say no. */
export const settleIn=()=>navigator.storage?.persist?.().catch(()=>false);

/* ---- an album as one ZIP: every picture as a JPEG, and album.json with who, where and when ---- */
const TABLE=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0;});
export const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=TABLE[(c^b[i])&255]^c>>>8;return ~c>>>0;};
export const toBytes=url=>{const m=/^data:image\/jpeg;base64,(.+)$/.exec(url||'');if(!m)return null;const s=atob(m[1]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;};
export const toUrl=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return 'data:image/jpeg;base64,'+btoa(s);};
/* files: [name, bytes]. Pictures are already compressed, so they are stored as they are. */
export function zip(files,when=new Date()){const E=new TextEncoder(),parts=[],dir=[],time=when.getHours()<<11|when.getMinutes()<<5|when.getSeconds()>>1,date=Math.max(0,when.getFullYear()-1980)<<9|when.getMonth()+1<<5|when.getDate();let at=0,size=0;
 for(const [name,b] of files){const n=E.encode(name),c=crc(b),h=new DataView(new ArrayBuffer(30)),d=new DataView(new ArrayBuffer(46));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,2048,true);h.setUint16(10,time,true);h.setUint16(12,date,true);h.setUint32(14,c,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,n.length,true);
  d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,2048,true);d.setUint16(12,time,true);d.setUint16(14,date,true);d.setUint32(16,c,true);d.setUint32(20,b.length,true);d.setUint32(24,b.length,true);d.setUint16(28,n.length,true);d.setUint32(42,at,true);
  parts.push(new Uint8Array(h.buffer),n,b);dir.push(new Uint8Array(d.buffer),n);at+=30+n.length+b.length;size+=46+n.length;}
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,at,true);
 return new Blob([...parts,...dir,new Uint8Array(e.buffer)],{type:'application/zip'});}
/* Reads a ZIP made above. If another program has packed it again, the compressed files are unpacked too. */
export async function unzip(b){const v=new DataView(b.buffer,b.byteOffset,b.byteLength),D=new TextDecoder(),out=new Map();let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('not a zip');
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true),total=0;
 for(let i=0;i<n;i++){if(v.getUint32(p,true)!==0x02014b50)throw Error('broken zip');const how=v.getUint16(p+10,true),sum=v.getUint32(p+16,true),size=v.getUint32(p+20,true),full=v.getUint32(p+24,true),l=v.getUint16(p+28,true),at=v.getUint32(p+42,true),name=D.decode(b.subarray(p+46,p+46+l));p+=46+l+v.getUint16(p+30,true)+v.getUint16(p+32,true);
  if(name.endsWith('/')||(total+=full)>4e8)continue;const s=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);let f=b.subarray(s,s+size);
  try{if(how===8)f=new Uint8Array(await new Response(new Blob([f]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else if(how)continue;}catch{continue;}
  if(f.length===full&&crc(f)===sum)out.set(name.split('/').pop(),f);}
 return out;}

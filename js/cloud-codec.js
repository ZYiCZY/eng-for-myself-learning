export const CHUNK_BYTES=192*1024, MAX_BYTES=4*1024*1024, MAX_CHUNKS=Math.ceil(MAX_BYTES/CHUNK_BYTES);
const to64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);};
const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export function encodeSnapshot(snapshot){
 const bytes=new TextEncoder().encode(JSON.stringify(snapshot));
 if(bytes.length>MAX_BYTES)throw Error('雲端快照超過 4 MiB，請取消書庫選項或使用原有 JSON 匯出。');
 const chunks=[];for(let i=0;i<bytes.length;i+=CHUNK_BYTES)chunks.push(to64(bytes.subarray(i,i+CHUNK_BYTES)));
 return {bytes:bytes.length,chunks};
}
export function decodeSnapshot(chunks,byteCount){
 if(!Array.isArray(chunks)||chunks.length<1||chunks.length>MAX_CHUNKS||!Number.isInteger(byteCount)||byteCount<1||byteCount>MAX_BYTES)throw Error('雲端資料格式錯誤。');
 const out=new Uint8Array(byteCount);let offset=0;
 for(const c of chunks){if(typeof c!=='string'||c.length>CHUNK_BYTES*4/3)throw Error('雲端分段格式錯誤。');const b=from64(c);if(offset+b.length>out.length)throw Error('分段長度不符。');out.set(b,offset);offset+=b.length;}
 if(offset!==byteCount)throw Error('雲端快照不完整。');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(out));
}
export function validateConfig(raw){
 const x=typeof raw==='string'?JSON.parse(raw):raw;
 if(!x||typeof x!=='object'||Array.isArray(x)||x.private_key||x.client_email||x.type==='service_account'||!['apiKey','projectId','appId','authDomain'].every(k=>typeof x[k]==='string'&&x[k].trim()))throw Error('請貼上 Firebase Web App 公開設定 JSON，不可使用 Service Account 私鑰。');
 return Object.fromEntries(['apiKey','projectId','appId','authDomain','storageBucket','messagingSenderId','measurementId','databaseURL'].filter(k=>typeof x[k]==='string').map(k=>[k,x[k]]));
}

// Bind remote verification to a project, authenticated identity and session generation.
export function cloudScope(project,uid,epoch=0){
 return typeof project==='string'&&project&&typeof uid==='string'&&uid?JSON.stringify([project,uid,epoch]):null;
}
export function assertCloudScope(expected,current){
 if(!expected||expected!==current)throw Error('登入帳號或連線已變更，請重新核對雲端版本。');
}

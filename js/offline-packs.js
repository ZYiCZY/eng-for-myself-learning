// Downloads the offline packs and keeps them up to date. The pages themselves are answered by sw.js.
// Every file is checked against the site's list before it is kept, and an update only fetches what changed.
// A pack in use is replaced only when its update is complete, so an interrupted update leaves the old one working.
const BASE=new URL('../',import.meta.url).pathname,STATE='ecu-offline-state',CORE='core';
const cacheName=id=>'ecu-pack-'+id,at=(kind,id)=>BASE+'__ecu/'+kind+'/'+id,fileKey=(hash,p)=>BASE+'__ecu/file/'+hash+'/'+encodeURI(p);
export const supported=()=>typeof navigator!=='undefined'&&'serviceWorker' in navigator&&'caches' in globalThis&&!!globalThis.crypto?.subtle;
export const installed=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
export const isApple=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
export const mb=n=>n>=1e9?(n/1e9).toFixed(2)+' GB':n>=1e5?(n/1e6).toFixed(1)+' MB':Math.max(0,Math.ceil(n/1000))+' KB';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function put(kind,id,value){await (await caches.open(STATE)).put(at(kind,id),new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}}));}
async function get(kind,id){if(!await caches.has(STATE))return null;const r=await (await caches.open(STATE)).match(at(kind,id));return r?r.json():null;}
async function drop(kind,id){await (await caches.open(STATE)).delete(at(kind,id));}
async function tellWorker(){
 if(!await navigator.serviceWorker.getRegistration(BASE))return;
 const w=(await navigator.serviceWorker.ready).active;if(!w)return;
 await Promise.race([new Promise(ok=>{const c=new MessageChannel();c.port1.onmessage=ok;w.postMessage('ecu:packs',[c.port2]);}),sleep(4000)]);
}
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)).slice(0,10),n=>n.toString(16).padStart(2,'0')).join('');
async function json(path){const r=await fetch(BASE+path+'?ecu-offline='+Date.now(),{cache:'no-store'});if(!r.ok)throw Error('讀不到下載清單（'+r.status+'）');return r.json();}
export class Refused extends Error{}

let index=null,failedIndex='';
const jobs=new Map(),listeners=new Set(); // id -> {done,total,files,left,stop,queued,note}
export const onChange=f=>{listeners.add(f);return ()=>listeners.delete(f);};
let raised=false;const changed=()=>{if(raised)return;raised=true;setTimeout(()=>{raised=false;listeners.forEach(f=>f());},300);};
export const siteIndex=()=>index;
export async function room(){try{const e=await navigator.storage.estimate();return Number.isFinite(e.quota)?{used:e.usage||0,free:Math.max(0,e.quota-(e.usage||0))}:null;}catch{return null;}}

/* What the panel shows: the site's list next to what is on this device. */
let clearing=Promise.resolve(); // while a pack is being deleted nobody looks: it would seem gone too early, and looking could bring the emptied store back
export async function overview(){await clearing;return survey();}
async function survey(){
 const here=new Map(),c=supported()&&await caches.has(STATE)?await caches.open(STATE):null; // looking must not leave anything behind
 if(c)for(const q of await c.keys()){const m=new URL(q.url).pathname.match(/\/__ecu\/info\/([a-z-]+)$/);const kept=m&&await c.match(q);if(kept)here.set(m[1],await kept.json());} // a pack may be deleted while this reads
 const list=(index?.packs||[...here.values()].map(i=>i.pack)).map(p=>{const i=here.get(p.id)||null,job=jobs.get(p.id)||null;
  return {...p,info:i,job,state:job?'working':!i?'none':!i.complete?'part':index&&i.version!==p.version?'old':'ready'};});
 return {packs:list,online:!!index,note:failedIndex};
}
export async function refreshIndex(){
 try{const i=await json('offline/index.json');if(i.format!==1)throw Error('這個版本的 App 太舊，請重新整理');index=i;failedIndex='';}
 catch(e){failedIndex=navigator.onLine===false?'目前離線':e.message;}
 changed();return index;
}
async function keptHashes(id){const out=new Set();if(await caches.has(cacheName(id)))for(const q of await (await caches.open(cacheName(id))).keys()){const m=new URL(q.url).pathname.match(/\/__ecu\/file\/([0-9a-f]+)\//);if(m)out.add(m[1]);}return out;}

let line=Promise.resolve();
/* Packs are fetched one after another; the promise ends when this one is finished, stopped or refused. */
export function download(id){
 if(jobs.has(id))return jobs.get(id).promise;
 const job={done:0,total:0,files:0,left:0,queued:true,note:'',stop:new AbortController()};jobs.set(id,job);changed();
 // The lock of the pack before this one can take a moment to come free, so one refusal does not yet mean another tab.
 const alone=async f=>{if(!navigator.locks)return f();
  for(let i=0;;i++){let held=false;const r=await navigator.locks.request('ecu-offline-download',{ifAvailable:true},l=>{if(l)return f();held=true;});if(!held)return r;
   if(i===8)throw new Refused('另一個分頁正在下載，請在那一頁等它完成。');job.stop.signal.throwIfAborted();await sleep(250);}};
 job.promise=line.catch(()=>{}).then(()=>{job.stop.signal.throwIfAborted();return alone(()=>fetchPack(id,job));}).finally(()=>{jobs.delete(id);changed();});
 line=job.promise.catch(()=>{});return job.promise;
}
export function stop(id){jobs.get(id)?.stop.abort(new Refused('已暫停，下載好的部分會留著。'));}
async function fetchPack(id,job){
 job.queued=false;job.note='正在比對清單';changed();
 if(!await register())throw new Refused('這個瀏覽器不能離線使用（私密瀏覽也不行）。');
 const {signal}=job.stop;if(!index&&!await refreshIndex())throw new Refused(failedIndex||'目前連不上網站');
 const pack=index.packs.find(p=>p.id===id),{files}=await json('offline/'+id+'.json'),old=await get('info',id),active=await get('active',id);
 const have=await keptHashes(id),todo=Object.entries(files).filter(([,[h]])=>!have.has(h));
 job.total=pack.bytes;job.files=todo.length;job.left=todo.length;job.done=pack.bytes-todo.reduce((n,[,f])=>n+f[1],0);
 const need=pack.bytes-job.done,space=await room();
 if(space&&space.free<need*1.05+5e6)throw new Refused('空間不夠：還要 '+mb(need)+'，這個瀏覽器只剩約 '+mb(space.free)+'。請先刪掉用不到的包，或清出手機空間。');
 navigator.storage?.persist?.().catch(()=>{});
 // A pack that is not in use yet can answer with whatever has arrived. The core has to be whole first.
 if(old?.complete){await put('next',id,{files});await tellWorker();}
 else{if(id!==CORE){await put('active',id,{files});}await put('info',id,{version:pack.version,updated:pack.updated,bytes:pack.bytes,complete:false,pack});if(id!==CORE)await tellWorker();}
 const c=await caches.open(cacheName(id)),moved=[];let next=0;job.note='';changed();
 const one=async([p,[hash,size]])=>{
  for(let tries=0;;tries++){
   signal.throwIfAborted();
   try{
    const r=await fetch(BASE+encodeURI(p)+'?ecu-offline='+hash,{cache:'no-store',signal});
    if(r.status===404){moved.push(p);return;}
    if(!r.ok)throw Error('HTTP '+r.status);
    const body=await r.arrayBuffer();
    if(await digest(body)!==hash){moved.push(p);return;}
    await c.put(fileKey(hash,p),new Response(body,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Length':String(size)}}));
    job.done+=size;return;
   }catch(e){
    if(signal.aborted)throw signal.reason;
    if(e?.name==='QuotaExceededError')throw new Refused('手機或瀏覽器的空間滿了，下載先停在這裡。清出空間後按「繼續」，已下載的部分不用重來。');
    if(tries>=4)throw new Refused(navigator.onLine===false?'網路斷了，下載先停在這裡。連線後按「繼續」就會接著下載。':'有檔案一直下載失敗，請稍後按「繼續」。');
    await sleep(600*2**tries);
   }
  }
 };
 const lane=async()=>{while(next<todo.length){await one(todo[next++]);job.left--;changed();}};
 const lanes=await Promise.allSettled(Array.from({length:6},()=>lane().catch(e=>{job.stop.abort(e);throw e;})));
 const bad=lanes.find(l=>l.status==='rejected');if(bad)throw bad.reason instanceof Refused?bad.reason:signal.reason||bad.reason;
 // The list and the files on the site can differ for a few minutes after an update. Nothing is called complete until they agree.
 if(moved.length)throw new Refused('網站剛更新，有 '+moved.length+' 個檔案還在換版。請過幾分鐘再按「繼續」，已下載的部分會留著。');
 job.note='整理中';changed();
 await put('active',id,{files});await put('info',id,{version:pack.version,updated:pack.updated,bytes:pack.bytes,complete:true,code:index.code,got:new Date().toISOString(),pack});await drop('next',id);
 await tellWorker();
 if(active){const now=new Set(Object.entries(files).map(([p,[h]])=>fileKey(h,p)));for(const q of await c.keys())if(!now.has(new URL(q.url).pathname))await c.delete(q);}
}
const wipes=new Map(); // how often each pack was deleted: work that began before a deletion must not bring the pack back
export async function remove(id){
 wipes.set(id,(wipes.get(id)||0)+1);
 if(jobs.has(id)){const p=jobs.get(id).promise;stop(id);await p.catch(()=>{});}
 const work=clearing.then(()=>clear(id));clearing=work.catch(()=>{});
 await work;changed();
}
async function clear(id){
 for(const k of ['active','next','info'])await drop(k,id);
 await tellWorker();await caches.delete(cacheName(id));
 if(!installed()&&!(await survey()).packs.some(p=>p.info)){await caches.delete(STATE);await caches.delete('ecu-offline-cdn');await (await navigator.serviceWorker.getRegistration(BASE))?.unregister();}
}
/* What an update would cost, so a big one can wait for the person's word. */
export async function updateSize(id){const {files}=await json('offline/'+id+'.json'),have=await keptHashes(id);return Object.values(files).reduce((n,[h,s])=>n+(have.has(h)?0:s),0);}
export const SMALL=15e6;
export async function autoUpdate(){
 if(!index)return [];const waiting=[],before=new Map(wipes),gone=id=>wipes.get(id)!==before.get(id);
 for(const p of (await overview()).packs)if(p.state==='old'){
  const {files}=await json('offline/'+p.id+'.json');
  const noted=clearing.then(()=>gone(p.id)?null:put('next',p.id,{files}));clearing=noted.catch(()=>{});await noted;if(gone(p.id))continue;await tellWorker();
  const size=await updateSize(p.id);if(gone(p.id))continue;
  if(size<=SMALL)await download(p.id).catch(e=>console.warn('ECU offline update',p.id,e.message));else waiting.push(p.id);
 }
 return waiting;
}
// Visitors who never asked for offline use keep the plain website: the worker starts with the first pack, or in the installed app.
export const inUse=async()=>supported()&&(installed()||await caches.has(STATE));
export async function register(){
 if(!supported())return false;
 try{await navigator.serviceWorker.register(BASE+'sw.js',{scope:BASE,updateViaCache:'none'});return true;}catch(e){console.warn('ECU offline',e);return false;}
}

/* Offline ECU. Online the pages, styles and scripts always come from the network, so a new version is never held back.
   The packs a person downloaded (js/offline-packs.js) answer when there is no network; pictures and sounds in them also save data online.
   Learning records are not touched here: they live in localStorage and IndexedDB. */
const STATE='ecu-offline-state',CDN='ecu-offline-cdn',BASE=new URL('./',self.location).pathname,WAIT=6000,LONGER=15000;
const MEDIA=/\.(webp|png|jpe?g|svg|gif|bin|mp3|m4a|ogg|wav|mp4|webm)$/i;
const cacheName=id=>'ecu-pack-'+id;
let table=null,loading=null; // path -> {id, hash, stale}: stale when the site is known to have a newer file than the one kept here
const kept=new Set(); // pages that were opened from the pack stay with it, so two versions are never mixed on one page
async function load(){
 const next=new Map();
 try{
  if(await caches.has(STATE)){
   const c=await caches.open(STATE);
   for(const req of await c.keys()){
    const m=new URL(req.url).pathname.match(/\/__ecu\/active\/([a-z-]+)$/);if(!m)continue;
    const held=await c.match(req);if(!held)continue; // deleted while this reads
    const id=m[1],on=await held.json(),later=await c.match(BASE+'__ecu/next/'+id),newer=later?(await later.json()).files:null;
    for(const [p,[hash]] of Object.entries(on.files))next.set(p,{id,hash,stale:!!newer&&newer[p]?.[0]!==hash});
   }
  }
 }catch(e){console.warn('ECU offline list',e);}
 table=next;
}
const ready=()=>table?Promise.resolve():loading||=load().finally(()=>{loading=null;});
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data!=='ecu:packs')return;e.waitUntil((async()=>{await loading;await load();e.ports[0]?.postMessage('ok');})());});

function pathOf(url){let p;try{p=decodeURIComponent(url.pathname.slice(BASE.length));}catch{return null;}return p===''||p.endsWith('/')?p+'index.html':p;}
async function stored(p,request){
 const hit=table.get(p);if(!hit)return null;
 const res=await caches.match(BASE+'__ecu/file/'+hit.hash+'/'+encodeURI(p),{cacheName:cacheName(hit.id)}).catch(()=>null);
 return res?ranged(res,request):null;
}
// Safari only plays a sound or film that can be sent in parts.
async function ranged(res,request){
 const asked=/^bytes=(\d*)-(\d*)$/.exec((request.headers.get('range')||'').trim());
 if(!asked||!asked[1]&&!asked[2])return res;
 const blob=await res.blob(),size=blob.size,first=asked[1]?+asked[1]:Math.max(0,size-+asked[2]),last=asked[1]&&asked[2]?Math.min(+asked[2],size-1):size-1;
 if(first>=size||first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const type=res.headers.get('Content-Type')||'application/octet-stream';
 return new Response(blob.slice(first,last+1,type),{status:206,headers:{'Content-Type':type,'Content-Range':'bytes '+first+'-'+last+'/'+size,'Content-Length':String(last-first+1),'Accept-Ranges':'bytes'}});
}
const nothing=()=>new Response('<!DOCTYPE html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ECU 目前離線</title><body style="font:17px/1.7 system-ui,sans-serif;background:#f5f3ed;color:#22352c;max-width:32em;margin:15vh auto;padding:0 24px"><h1>目前沒有網路</h1><p>這台裝置還沒有下載 ECU 的離線核心包，所以暫時打不開。你的學習紀錄還在，沒有被清除。</p><p>連上網路後，到「選單 → 離線下載」下載核心包，下次沒網路也能用。</p><p><a href="" style="display:inline-block;padding:10px 18px;border-radius:12px;background:#193d35;color:#fff;text-decoration:none">再試一次</a></p>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
async function answer(e,p){
 const request=e.request,page=request.mode==='navigate',who=page?e.resultingClientId:e.clientId,hit=table.get(p);
 const fromPack=async()=>{const r=await stored(p,request);if(r&&page&&who){kept.add(who);if(kept.size>60)kept.delete(kept.values().next().value);}return r;};
 // Opening a page always asks the site first, also from a page that came from the pack; a frame follows the page it is in.
 const settled=(!page||request.destination==='iframe')&&kept.has(e.clientId);
 if(hit&&(settled||MEDIA.test(p)&&!hit.stale)){const r=await fromPack();if(r)return r;}
 let timer;const net=fetch(request);
 try{
  if(!hit)return await net;
  // A connection that is there but answers nothing (a plane, a tunnel): stop waiting and open the pack.
  const first=await Promise.race([net,new Promise(ok=>{timer=setTimeout(ok,page?WAIT:LONGER,null);})]);
  if(first&&first.status<500)return first;
  net.catch(()=>{});
  return await fromPack()||first||await net;
 }catch(err){
  const r=await fromPack();if(r)return r;
  if(page){if(!/\.[a-z]+$/i.test(p)&&table.has(p+'/index.html'))return Response.redirect(BASE+p+'/',302);return nothing();}
  throw err;
 }finally{clearTimeout(timer);}
}
/* Fonts and the few libraries with a version in their address never change, so once seen they are kept. */
const FIXED=u=>u.hostname==='fonts.gstatic.com'||u.hostname==='cdn.jsdelivr.net'&&/@\d+\.\d+\.\d+/.test(u.pathname);
async function shared(request,fixed){
 const c=await caches.open(CDN),old=await c.match(request.url);
 if(old&&(fixed||self.navigator.onLine===false))return old;
 try{const r=await fetch(request.url,{mode:'cors',credentials:'omit'});if(r.ok)await c.put(request.url,r.clone()).catch(()=>{});return r;}
 catch(err){if(old)return old;throw err;}
}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin!==self.location.origin){const fixed=FIXED(u);if(fixed||u.hostname==='fonts.googleapis.com')e.respondWith(shared(r,fixed));return;}
 if(!u.pathname.startsWith(BASE)||u.searchParams.has('ecu-offline'))return; // the downloader checks the network's own copy
 const p=pathOf(u);if(p===null||p.startsWith('offline/')||p==='sw.js')return;
 // With no packs there is nothing to add: the browser carries on as if this file did not exist.
 if(table){if(!table.has(p)&&r.mode!=='navigate')return;e.respondWith(answer(e,p));return;}
 e.respondWith(ready().then(()=>answer(e,p)));
});

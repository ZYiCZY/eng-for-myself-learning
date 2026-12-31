// The offline packs in a real browser: download, no network at all, an interrupted download, an update, a delete, and carrying the records to a new browser.
// It runs its own small server, so the network can really be cut and files can really change.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {build} from './build-offline-packs.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),engine=process.env.ECU_ENGINE||'chromium',shots=process.env.SHOTS,SUB='/eng/';
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',mp3:'audio/mpeg',mp4:'video/mp4',txt:'text/plain; charset=utf-8'};
const site=new Map(Object.entries(build()).map(([p,t])=>[p,Buffer.from(t)])),log=[],open=new Set();let up=true,slow=0,broken='',hits=0,late='';
const server=createServer(async(q,s)=>{
 if(!up||broken&&q.url.includes(broken)){if(up)hits++;q.socket.destroy();return;}
 const u=new URL(q.url,'http://x'),p=decodeURIComponent(u.pathname);if(!p.startsWith(SUB)){s.writeHead(404).end();return;}
 let f=p.slice(SUB.length);if(!f||f.endsWith('/'))f+='index.html';log.push({f,pack:u.searchParams.has('ecu-offline')});
 let b=site.get(f);if(b===undefined)b=await readFile(root+f).catch(()=>null);if(late&&f===late)await new Promise(r=>setTimeout(r,1500));if(slow)await new Promise(r=>setTimeout(r,slow));if(!up){q.socket.destroy();return;}
 if(!b){s.writeHead(404).end();return;}
 const h={'Content-Type':TYPE[f.split('.').pop()]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'},m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
 if(m){const a=m[1]?+m[1]:Math.max(0,b.length-m[2]),z=m[1]&&m[2]?Math.min(+m[2],b.length-1):b.length-1;s.writeHead(206,{...h,'Content-Range':`bytes ${a}-${z}/${b.length}`,'Content-Length':z-a+1}).end(b.subarray(a,z+1));}
 else s.writeHead(200,{...h,'Content-Length':b.length}).end(b);
}).on('connection',c=>{open.add(c);c.on('close',()=>open.delete(c));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+SUB,cut=()=>{up=false;for(const c of open)c.destroy();},back=()=>{up=true;};
const change=(p,text)=>{ // publish a new version of one file, with its lists
 const b=Buffer.from(text),i=JSON.parse(site.get('offline/index.json'));site.set(p,b);
 for(const k of i.packs){const l=JSON.parse(site.get('offline/'+k.id+'.json'));if(!l.files[p])continue;const h=createHash('sha256').update(b).digest('hex').slice(0,20);k.bytes+=b.length-l.files[p][1];l.files[p]=[h,b.length];k.version='test-'+h;site.set('offline/'+k.id+'.json',Buffer.from(JSON.stringify(l)));}
 i.code='test-'+createHash('sha256').update(b).digest('hex').slice(0,8);site.set('offline/index.json',Buffer.from(JSON.stringify(i)));
};
const {defaultBrowserType,...phone}=devices[engine==='webkit'?'iPhone 15':'Pixel 7'];
// A real profile on disk: WebKit does not keep files (songs, photos) in IndexedDB in a private window, which is what an ordinary test context is.
const profiles=[],contexts=[],ok=t=>console.log('ok   '+engine+' '+t);
const errors=[];
async function start(){const dir=await mkdtemp(tmpdir()+'/ecu-offline-');profiles.push(dir);const c=await (engine==='webkit'?webkit:chromium).launchPersistentContext(dir,phone);contexts.push(c);const p=c.pages()[0]||await c.newPage();p.setDefaultTimeout(40000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());return [c,p];}
const ready=p=>p.waitForFunction(()=>window.ecuAppReady===true),island=async p=>{const f=await (await p.waitForSelector('#townHost iframe')).contentFrame();await f.waitForFunction('window.__ready===true');return f;};
const panel=async p=>{await p.evaluate(()=>document.querySelector('#sidebar [data-offline-open]').click());await p.locator('.offline-center[open] [data-pack="core"]').waitFor();};
const pack=(p,id)=>p.locator('.offline-center [data-pack="'+id+'"]'),is=(p,id,state)=>p.locator('.offline-center [data-pack="'+id+'"].is-'+state).waitFor({timeout:120000});
const shot=async(p,n)=>{if(shots)await p.screenshot({path:`${shots}/${engine}-${n}.png`});};
try{
 const [ctx,page]=await start();
 await page.goto(base);await ready(page);let f=await island(page);
 assert.equal(await page.evaluate(async()=>(await navigator.serviceWorker.getRegistrations()).length),0,'a visitor who asked for nothing keeps the plain site');
 await panel(page);await shot(page,'panel');
 // Core
 slow=60;await pack(page,'core').getByRole('button',{name:'下載'}).click();await page.locator('[data-pack="core"] progress').waitFor();await page.waitForFunction(()=>document.querySelector('[data-pack="core"] progress')?.value>.2);await shot(page,'loading');
 await pack(page,'core').getByRole('button',{name:'暫停'}).click();await is(page,'core','part');slow=0;
 const before=log.filter(l=>l.pack).length;await pack(page,'core').getByRole('button',{name:'繼續'}).click();await is(page,'core','ready');
 const total=JSON.parse(site.get('offline/index.json')).packs[0].count,again=log.filter(l=>l.pack&&!l.f.startsWith('offline/')).length;assert(again<total+20,'a continued download starts where it stopped: '+again+' of '+total+' ('+before+')');ok('core pack: downloads, pauses, carries on');
 await pack(page,'detective').getByRole('button',{name:'下載'}).click();await is(page,'detective','ready');
 await f.evaluate(()=>{__town.S().money=91;});await page.evaluate(()=>document.querySelector('.offline-center header button').click());
 // No network at all, first with a browser that still thinks it is connected
 cut();await page.goto(base);await ready(page);f=await island(page);assert.equal(await f.evaluate(()=>__town.S().money),91);ok('opens the site and the island with the network cut');
 await f.evaluate(()=>{__town.S().money=93;});
 for(const v of ['review','reading','exams','toeic','ielts','mystery','university','vocab','grammar','data','cinema','press']){await page.evaluate(v=>{location.hash='#/'+v;},v);await page.waitForFunction(()=>document.querySelector('#app').textContent.trim().length>60&&!document.querySelector('#app').textContent.includes('暫時無法載入'));}
 ok('every section opens without a network');
 await ctx.setOffline(true);await page.goto(base+'#/home').catch(()=>{});await page.reload();await ready(page);f=await island(page);assert.equal(await f.evaluate(()=>__town.S().money),93,'played offline, kept on the device');
 await page.locator('.offline-note').waitFor();await shot(page,'offline-home');assert.match(await page.locator('.offline-note').textContent(),/離線/);
 await page.goto(base+'town/');await page.waitForFunction('window.__ready===true');await page.goto(base+'open-knowledge.html');await page.waitForFunction(()=>document.body.textContent.length>200);ok('keeps what was done offline; the island’s own page and the paper open too');
 // Sounds in parts
 const clip=Object.keys(JSON.parse(site.get('offline/detective.json')).files).find(p=>p.endsWith('.mp3'));await page.goto(base);await ready(page);
 const part=await page.evaluate(async u=>{const r=await fetch(u,{headers:{Range:'bytes=100-299'}});return [r.status,r.headers.get('Content-Range'),(await r.arrayBuffer()).byteLength];},base+clip+'?v=1');assert.equal(part[0],206);assert.match(part[1],/^bytes 100-299\//);assert.equal(part[2],200);
 const plays=await page.evaluate(u=>new Promise(r=>{const a=new Audio(u);a.onloadedmetadata=()=>r(a.duration);a.onerror=()=>r('error '+a.error?.code);a.load();}),base+clip);assert(plays>.3,'the recording can be played offline: '+plays);
 assert.equal(await page.evaluate(u=>fetch(u).then(()=>'came',()=>'failed'),base+'books/novels/index.json'),'failed','a file that was not downloaded is not made up');ok('recordings play offline; what was not downloaded says so');
 // Back online with a new version
 await ctx.setOffline(false);back();const js=(await readFile(root+'js/offline-center.js','utf8'))+'\nwindow.newVersion=1;\n';change('js/offline-center.js',js);const mark=log.length;
 await page.goto(base);await ready(page);await page.waitForFunction(()=>window.newVersion===1,null,{timeout:8000});
 await panel(page);await page.waitForFunction(()=>document.querySelector('[data-pack="core"]')?.classList.contains('is-ready'),null,{timeout:60000});
 await page.waitForFunction(async()=>{const c=await caches.open('ecu-offline-state'),r=await c.match(new URL('__ecu/info/core',location.href).pathname);return (await r.json()).version.startsWith('test-');},null,{timeout:60000});
 const fetched=log.slice(mark).filter(l=>l.pack&&!l.f.startsWith('offline/')).map(l=>l.f);assert.deepEqual(fetched,['js/offline-center.js'],'only the changed file is fetched again');
 cut();await page.goto(base);await ready(page);await page.waitForFunction(()=>window.newVersion===1,null,{timeout:8000});back();ok('an update shows at once, and only the changed file is downloaded');
 // The connection goes while it looks for updates
 await page.waitForTimeout(500);change(clip,'a newer recording');broken='offline/detective.json';await page.goto(base);await ready(page);for(let n=0;!hits&&n<80;n++)await page.waitForTimeout(250);assert(hits,'it looked for the update');await page.waitForTimeout(1500);broken='';assert.deepEqual(errors,[]);ok('a connection lost while looking for updates is no error');
 // A list and a site that do not agree yet
 await page.goto(base);await ready(page);const real=site.get('assets/mystery/covers/part-0.bin');site.set('assets/mystery/covers/part-0.bin',Buffer.from('half way through a deploy'));
 // Deleted while the background look for updates is waiting for the list of that very pack: it must stay deleted
 late='offline/detective.json';const asked=log.length;await panel(page);for(let n=0;!log.slice(asked).some(l=>l.f===late)&&n<80;n++)await page.waitForTimeout(100);assert(log.slice(asked).some(l=>l.f===late),'the background look asked for the list');
 await pack(page,'detective').getByRole('button',{name:'刪除'}).click();await is(page,'detective','none');await page.waitForTimeout(4000);late='';assert.match(await pack(page,'detective').getAttribute('class'),/is-none/,'a deleted pack does not come back by itself');ok('a pack deleted during an update stays deleted');
 await pack(page,'detective').getByRole('button',{name:'下載'}).click();await is(page,'detective','part');assert.match(await page.locator('.offline-says').textContent(),/網站剛更新/);
 real===undefined?site.delete('assets/mystery/covers/part-0.bin'):site.set('assets/mystery/covers/part-0.bin',real);await pack(page,'detective').getByRole('button',{name:'繼續'}).click();await is(page,'detective','ready');ok('a file that does not match the list is refused, then completed');
 await pack(page,'exam').getByRole('button',{name:'下載'}).click();await is(page,'exam','ready');
 // The lock of the last download still held for a moment is not another tab
 await page.evaluate(()=>{navigator.locks.request('ecu-offline-download',()=>new Promise(ok=>setTimeout(ok,700)));});
 // Too little room. Set on the prototype: WebKit can throw away the navigator.storage object, and what was set on it, between two reads
 await page.evaluate(()=>{StorageManager.prototype.estimate=async()=>({quota:1e7,usage:9e6});});await pack(page,'words').getByRole('button',{name:'下載'}).click();await page.waitForFunction(()=>/空間不夠/.test(document.querySelector('.offline-says')?.textContent||'')).catch(async e=>{throw Error('the panel says: '+await page.locator('.offline-says').textContent({timeout:1000}).catch(()=>'nothing')+', '+e.message);});await is(page,'words','none');ok('says so when there is too little room');
 // Moving house
 await page.evaluate(async()=>{const s=JSON.parse(localStorage.getItem('ecu_town_v1'));s.money=555;localStorage.setItem('ecu_town_v1',JSON.stringify(s));const p=JSON.parse(localStorage.getItem('ecu_progress_v2'));p.attempts.push({attemptId:'t1',lessonId:'ep01',questionId:'q1',correct:true,timestamp:new Date().toISOString()});localStorage.setItem('ecu_progress_v2',JSON.stringify(p));localStorage.setItem('ecu-auto-v1','{"owner":"x","enabled":false}');
  const {saveBook}=await import('./js/novels.js?v=20261224-dict1');await saveBook({id:'b1',title:'My book',format:'txt',chapters:[{title:'1',text:'Hello.'}],currentChapter:0});
  const db=await new Promise((r,j)=>{const q=indexedDB.open('ecu-private-music',1);q.onupgradeneeded=()=>q.result.createObjectStore('tracks',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=j;});await new Promise((r,j)=>{const t=db.transaction('tracks','readwrite');t.objectStore('tracks').put({id:'s1',name:'song',file:new File([new Uint8Array(5000).fill(7)],'song.mp3',{type:'audio/mpeg',lastModified:5})});t.oncomplete=r;t.onerror=j;});db.close();});
 const bytes=Buffer.from(await page.evaluate(async()=>{const {makeMove}=await import('./js/move-file.js'),f=await makeMove();return Array.from(new Uint8Array(await f.arrayBuffer()));}));
 const read=p=>p.evaluate(async()=>{const db=await new Promise(r=>{const q=indexedDB.open('ecu-private-music',1);q.onsuccess=()=>r(q.result);}),t=await new Promise(r=>{const q=db.transaction('tracks').objectStore('tracks').get('s1');q.onsuccess=()=>r(q.result);});db.close();const {listBooks}=await import('./js/novels.js?v=20261224-dict1');
  return {song:t&&[t.file.name,t.file.type,t.file.lastModified,(await t.file.arrayBuffer()).byteLength],books:(await listBooks()).map(b=>b.title),money:JSON.parse(localStorage.getItem('ecu_town_v1')).money,tries:JSON.parse(localStorage.getItem('ecu_progress_v2')).attempts.length,sync:localStorage.getItem('ecu-auto-v1')};});
 const [ctx2,p2]=await start();await p2.goto(base);await ready(p2);await island(p2);await panel(p2);
 const put=async(p,b)=>{await p.locator('[data-move="in"]').setInputFiles({name:'a.ecumove',mimeType:'application/octet-stream',buffer:b});await p.locator('.offline-note',{hasText:'搬家完成'}).waitFor();await ready(p);await island(p);await p.waitForTimeout(400);};
 await put(p2,bytes);assert.deepEqual(await read(p2),{song:['song.mp3','audio/mpeg',5,5000],books:['My book'],money:555,tries:1,sync:null});ok('a moving file fills a new browser: island, answers, book and song');
 await p2.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ecu_town_v1'));s.money=700;localStorage.setItem('ecu_town_v1',JSON.stringify(s));document.getElementById('townHost').replaceChildren();});await p2.reload();await ready(p2);await island(p2);await panel(p2);await put(p2,bytes);const kept=await read(p2);assert.equal(kept.money,700,'a browser with its own records keeps them');assert.deepEqual(kept.books,['My book']);
 await p2.evaluate(()=>document.querySelector('.offline-center')||document.querySelector('#sidebar [data-offline-open]').click());await p2.locator('[data-move="in"]').setInputFiles({name:'a.ecumove',mimeType:'application/octet-stream',buffer:bytes.subarray(0,bytes.length-9)});await p2.getByText('沒有下載完整').waitFor();ok('never writes over records, and turns down a broken file');await ctx2.close();
 // Everything off again
 await page.evaluate(async()=>{const {overview}=await import('./js/offline-packs.js');window.early=0;window.watching=true;(async()=>{while(window.watching){if(!(await overview()).packs.some(p=>p.info)&&await caches.has('ecu-offline-state'))window.early++;await new Promise(r=>setTimeout(r));}})();});
 for(const id of ['exam','detective','core']){await pack(page,id).getByRole('button',{name:'刪除'}).click();await is(page,id,'none');}
 assert.equal(await page.evaluate(()=>{window.watching=false;return window.early;}),0,'a pack counts as deleted only when everything of it is gone');
 assert.deepEqual(await page.evaluate(async()=>[(await caches.keys()).filter(k=>/^ecu-(pack|offline-state)/.test(k)),(await navigator.serviceWorker.getRegistrations()).length]),[[],0]);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_town_v1')).money),555);ok('deleting the packs frees the space and leaves the records');
 assert.deepEqual(errors,[]);await ctx.close();
}finally{for(const c of contexts)await c.close().catch(()=>{});for(const d of profiles)await rm(d,{recursive:true,force:true}).catch(()=>{});server.closeAllConnections?.();server.close();}

// Books, songs, photos and recordings on two phones: signing in is all it takes. Google is replaced by stand-ins; nothing real is touched.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {sdk} from './fake-firebase.mjs';
const pw=createRequire(import.meta.url)('playwright'),engine=process.env.ECU_ENGINE||'chromium',base=process.env.SITE_URL||'http://127.0.0.1:8765/',own=new URL(base).host;
const cloud=new Map(),disk=new Map(),errors=[],ok=t=>console.log('ok   '+t);let limit='',driveOn=false,cut=0,sets=0;
const open=[]; // Safari's engine only keeps files (Blobs) in a profile of its own, not in a private window
const list=()=>{let s='';const h=cloud.get('ecuCloud/latest/chunks/files-head');for(let i=0;i<JSON.parse(h.data).count;i++)s+=cloud.get('ecuCloud/latest/chunks/files-'+i).data;return JSON.parse(s);};
// Google Drive, as far as the site uses it.
async function google(r){
 const q=r.request(),u=new URL(q.url()),cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'Location'},give=(o,more={})=>r.fulfill({status:200,headers:{...cors,...more},contentType:'application/json',body:JSON.stringify(o)});
 if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:cors});
 assert.equal(q.headers().authorization,'Bearer drive-token');
 if(!driveOn)return r.fulfill({status:403,headers:cors,body:'{"error":{"errors":[{"reason":"accessNotConfigured"}]}}'});
 if(u.pathname.startsWith('/upload/')){const id=u.searchParams.get('to');if(id){return give({id});}const n='f'+disk.size;disk.set(n,{name:q.postDataJSON().name});return give({},{Location:'https://www.googleapis.com/upload/drive/v3/files?to='+n});}
 const id=u.pathname.split('/files/')[1];
 if(id&&q.method()==='DELETE'){disk.delete(id);return r.fulfill({status:204,headers:cors});}
 if(id)return r.fulfill({status:200,headers:cors,contentType:'application/octet-stream',body:disk.get(id).body});
 if(q.method()==='POST')return give({id:'folder'});
 return give({files:/mimeType='/.test(u.searchParams.get('q'))?[]:[...disk].filter(([,f])=>f.body).map(([id,f])=>({id,name:f.name}))});
}
async function phone(shots){
 const ctx=await pw[engine].launchPersistentContext('',{viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:shots?2:1});open.push(ctx);
 await ctx.exposeFunction('__cloud',async(what,k,v)=>{if(what==='set'){if(/\/x-/.test(k)){sets++;if(cut&&sets>cut)throw Error('cut off');}cloud.set(k,v);}if(what==='delete')cloud.delete(k);return cloud.get(k)??null;});
 // Safari's engine does not show a test the bytes of an upload, so the page hands them over itself.
 await ctx.exposeFunction('__upload',(id,b64)=>{disk.get(id).body=Buffer.from(b64,'base64');});
 await ctx.addInitScript(()=>{const real=window.fetch;window.fetch=async(u,o)=>{if(o?.method==='PUT'){const b=new Uint8Array(await o.body.arrayBuffer());let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));await window.__upload(new URL(u).searchParams.get('to'),btoa(s));}return real(u,o);};});
 await ctx.route(u=>u.host!==own&&/^http/.test(u.protocol),r=>{const url=r.request().url(),m=/firebase-(\w+)\.js/.exec(url);if(m)return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:sdk[m[1]]});return /www\.googleapis\.com/.test(url)?google(r):r.abort();});
 await ctx.route(/js\/file-sync\.js/,async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace('LIMIT=600e6','LIMIT='+(limit||'600e6'))});});
 const page=await ctx.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(base+'#/data');await page.waitForFunction(()=>window.ecuAppReady===true);
 return Object.assign(page,{shot:async n=>{if(process.env.SHOTS)await page.locator('#cloudBackupRoot').screenshot({path:process.env.SHOTS+'/'+n+'.png'});}});
}
// What each phone has. A song is `kb` thousand bytes made from its seed, so the same seed is the same recording.
const fill=(p,o)=>p.evaluate(async o=>{
 const rows=await import('./js/file-rows.mjs?v=1'),bytes=(seed,kb)=>{const b=new Uint8Array(kb*1000);let x=seed*7919+1;for(let i=0;i<b.length;i++){x=x*1103515245+12345&0x7fffffff;b[i]=x>>16;}return b;};
 for(const [id,seed,kb,title] of o.songs||[])await rows.putRow('song',id,{id,file:new File([bytes(seed,kb)],title+'.mp3',{type:'audio/mpeg',lastModified:1000+id.length}),meta:{title}});
 for(const [id,title,more] of o.books||[])await rows.putRow('book',id,{id,title,addedAt:'2026-12-01T00:00:00.000Z',currentChapter:0,...more,chapters:[{title:'One',text:'Text of '+title+' 😀 '.repeat(30000)}]});
 if(o.photo)await rows.putRow('photo',o.photo,'data:image/jpeg;base64,'+btoa(String.fromCharCode(...bytes(5,3))));
 if(o.picture)await rows.putRow('picture',o.picture,[['a.png','image/png',bytes(6,4).buffer]]);
 if(o.voice)await rows.putRow('voice',o.voice,{id:o.voice,text:'My recording',human:true,status:'user-attested',blob:new Blob([bytes(8,20)],{type:'audio/webm'}),created:'2026-12-02T00:00:00.000Z'});
},o);
const has=(p,kind)=>p.evaluate(async k=>(await (await import('./js/file-rows.mjs?v=1')).keys(k)).sort(),kind);
const print=(p,kind,id)=>p.evaluate(async([k,id])=>{const r=await import('./js/file-rows.mjs?v=1'),row=await r.getRow(k,id);return row===undefined?null:JSON.stringify(await Promise.all(r.takeApart(k,row).map(r.hashOf)));},[kind,id]);
const line=p=>p.locator('.sync-files [role="status"]').first(),press=(p,name)=>p.getByRole('button',{name,exact:true}).tap();
const signIn=async p=>{await press(p,'使用 Google 登入');await settled(p);};
const settled=(p,t=/都同步好了/)=>line(p).filter({hasText:t}).waitFor();
const sync=async(p,t)=>{await p.evaluate(async()=>{(await import('./js/file-sync.js?v=1')).state.text='';document.querySelector('.sync-files [role="status"]').textContent='';});await press(p,'立即同步');await settled(p,t);};

const [one,two]=await Promise.all([phone(true),phone()]);
await fill(one,{songs:[['s1',1,900,'Harbour'],['s2',2,300,'Lantern']],books:[['b1','Emma',{bookmarks:{0:3}}]],photo:'p1',picture:'b1',voice:'v1'});
await fill(two,{songs:[['t1',1,900,'Harbour'],['t3',3,250,'Orchard']],books:[['c1','Emma',{bookmarks:{1:7}}],['c2','Dracula',{}]]});
await two.evaluate(()=>{localStorage.setItem('ecu-local-playlists-v2',JSON.stringify({lists:[{id:'default',name:'Mine',ids:['t1','t3']}],active:'default'}));localStorage.setItem('ecu_studio_v1',JSON.stringify({'resume:c1:0':{kind:'resume',paragraph:12,updatedAt:'2026-12-30T00:00:00.000Z'},'shelf:x':{kind:'shelf',name:'喜歡',books:{c1:'Emma'},updatedAt:'2026-12-30T00:00:00.000Z'}}));});
// A private Threads pack is on this phone too. It is not among what goes up, and the other phone never sees it.
const privately=p=>p.evaluate(async()=>(await (await import('./js/thread-vault.js?v=20261231-private1')).loadAll()).packs.map(x=>x.title));
await one.evaluate(async()=>{const o={format:'ecu.thread-pack',schemaVersion:1,packId:'p',revision:1,title:'Stays here',language:'en',visibility:'private',fictional:true,collection:'c',threads:[{id:'t',title:'t',category:'c',level:'B1',author:'a',body:'b',comments:[]}]},{readPack}=await import('./js/thread-pack.js?v=20261231-private1');await (await import('./js/thread-vault.js?v=20261231-private1')).savePack(readPack(o),JSON.stringify(o));});
await signIn(one);assert.equal(Object.keys(list().units).length,6);await one.shot('files');ok('signing in puts books, songs, photos and recordings in the account');
await two.reload();await two.waitForFunction(()=>window.ecuAppReady===true);await signIn(two);
assert.deepEqual(await has(two,'song'),['s1','s2','t3']);assert.deepEqual(await has(two,'book'),['b1','c2']);
for(const [k,id] of [['song','s1'],['song','s2'],['photo','p1'],['picture','b1'],['voice','v1']])assert.equal(await print(two,k,id),await print(one,k,id),k);
ok('the other phone has them all, whole, and what both had is there once');
assert.deepEqual([await privately(one),await privately(two)],[['Stays here'],[]]);assert(!JSON.stringify([...cloud]).includes('Stays here'));ok('private threads stay on their own phone');
const saved=await two.evaluate(async()=>({lists:JSON.parse(localStorage.getItem('ecu-local-playlists-v2')).lists,studio:JSON.parse(localStorage.getItem('ecu_studio_v1')),book:await (await import('./js/file-rows.mjs?v=1')).getRow('book','b1'),player:(await import('./js/music-player.js?v=20261217-voice2')).library.songs('list:default').map(t=>t.id)}));
assert.deepEqual(saved.lists[0].ids,['s1','t3']);assert.deepEqual(saved.player,['s1','t3']);assert.equal(saved.studio['resume:b1:0'].paragraph,12);assert.deepEqual(saved.studio['shelf:x'].books,{b1:'Emma'});assert.deepEqual(saved.book.bookmarks,{0:3,1:7});
ok('playlist, shelf, bookmarks and reading position follow the song and the book, also in the open player');
await sync(one);assert.deepEqual(await has(one,'song'),['s1','s2','t3']);assert.deepEqual(await has(one,'book'),['b1','c2']);assert.equal(await print(one,'book','b1'),await print(two,'book','b1'));
const quiet=JSON.stringify([...cloud.keys()]),n=sets;await sync(two);await sync(one);assert.equal(JSON.stringify([...cloud.keys()]),quiet);assert.equal(sets,n);ok('nothing new: nothing is sent again');

// Deleted on one phone, brought back on the other.
await one.evaluate(async()=>{const m=(await import('./js/music-player.js?v=20261217-voice2')).library;await m.ready();await m.removeMany(['s2']);});await sync(one);await sync(two);
assert.deepEqual(await has(two,'song'),['s1','t3']);await two.getByText('最近刪掉的',{exact:true}).tap();await two.shot('gone');await two.locator('.sync-files .sync-kept').filter({hasText:'Lantern'}).getByRole('button',{name:'放回來'}).tap();
for(let i=0;!(await has(two,'song')).includes('s2');i++){assert(i<50);await two.waitForTimeout(100);}await sync(one);assert.deepEqual(await has(one,'song'),['s1','s2','t3']);ok('deleted here is deleted there, and can be brought back');

// Broken off half way: the rest goes later, and what arrived is not sent twice.
await fill(one,{songs:[['s4',4,1500,'Tide']]});sets=0;cut=3;await press(one,'立即同步');await line(one).filter({hasText:'cut off'}).waitFor();assert(!list().units['song/s4'],'not in the list before it is whole');const before=sets;cut=0;await sync(one);assert(sets-before<=8);await sync(two);assert.equal(await print(two,'song','s4'),await print(one,'song','s4'));ok('a transfer that broke off goes on');
// A piece went missing: the phone that has the song sends it again.
await fill(one,{songs:[['s5',5,400,'Mist']]});await sync(one);const piece=list().units['song/s5'].p[1][0];cloud.delete('ecuCloud/latest/chunks/x-'+piece+'-1');await sync(two,/沒下載/);await sync(one);await sync(two);assert.equal(await print(two,'song','s5'),await print(one,'song','s5'));ok('a missing piece is sent again');

// No room left: Google Drive.
limit='5e6';await one.reload();await one.waitForFunction(()=>window.ecuAppReady===true);await settled(one);await fill(one,{songs:[['s6',6,2600,'Valley']],books:[['b9','Persuasion',{}]]});await sync(one,/還有 1 個放不下/);assert(list().units['book/b9']&&!list().units['song/s6']);await one.shot('full');
await press(one,'連接 Google 雲端硬碟');const link=one.getByRole('link',{name:'到 Google 按「啟用」'});await link.waitFor();assert.match(await link.getAttribute('href'),/^https:\/\/console\.cloud\.google\.com\/apis\/library\/drive\.googleapis\.com\?project=/);await one.shot('drive-setup');
driveOn=true;await press(one,'連接 Google 雲端硬碟');await settled(one);assert.equal(list().units['song/s6'].p[1][2],'d');assert.equal([...disk.values()].find(f=>f.body).body.length,2600000);
await sync(two,/沒下載/);assert(!(await has(two,'song')).includes('s6'));await press(two,'連接 Google 雲端硬碟');await settled(two);assert.equal(await print(two,'song','s6'),await print(one,'song','s6'));ok('no room: the rest goes through her own Google Drive');
assert(await two.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
assert.deepEqual(errors,[]);await Promise.all(open.map(c=>c.close()));console.log('books and songs, '+engine+': passed');

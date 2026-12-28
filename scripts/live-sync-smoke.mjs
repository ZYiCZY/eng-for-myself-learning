// Cloud backup on two phones: signing in is all it takes, what each phone has is put together, and nothing asks which copy to keep.
// Google's SDK is replaced by a small stand-in with one shared "cloud", so no account is touched.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFile} from 'node:fs/promises';
const pw=createRequire(import.meta.url)('playwright'),engine=process.env.ECU_ENGINE||'chromium',base=process.env.SITE_URL||'http://127.0.0.1:8765/',own=new URL(base).host;
const P='ecu_progress_v2',G='ecu_game_v1',T='ecu_town_v1',S='ecu-news-saved-v1',cloud=new Map(),live=k=>JSON.parse(cloud.get('ecuLive/'+k).value);let silent=false,down=false,reopened=0;
const browser=await pw[engine].launch(),errors=[],ok=t=>console.log('ok   '+t);
const sdk={
 app:`export const getApps=()=>[],initializeApp=()=>({name:'ecu-cloud'})`,
 auth:`const a={currentUser:null,authStateReady:async()=>{}},told=[],set=on=>{a.currentUser=on?{uid:'A',email:'reader@example.com'}:null;on?localStorage.setItem('test-signed-in','1'):localStorage.removeItem('test-signed-in');told.forEach(f=>f(a.currentUser))};
if(localStorage.getItem('test-signed-in'))set(true);
export const getAuth=()=>a,onAuthStateChanged=(_,f)=>told.push(f),signInWithPopup=async()=>set(true),signOut=async()=>set(false);export class GoogleAuthProvider{}`,
 firestore:`const read=async k=>{const v=await window.__cloud('get',k);if(v==='silent')return new Promise(()=>{});return {exists:()=>v!==null,data:()=>v===null?undefined:v}};
export const getFirestore=()=>({}),doc=(_,...a)=>a.slice(2).join('/'),getDocFromServer=read,serverTimestamp=()=>1,disableNetwork=async()=>{},enableNetwork=()=>window.__cloud('open');
export const runTransaction=async(_,fn)=>{const w=[];await fn({get:read,set:(k,v)=>w.push(['set',k,v]),delete:k=>w.push(['delete',k])});for(const x of w)await window.__cloud(...x)}`};
async function phone(shots){
 const ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:shots?2:1,acceptDownloads:true});
 await ctx.exposeFunction('__cloud',async(what,k,v)=>{if(what==='open'){silent=false;reopened++;return;}if(silent)return 'silent';if(down)throw Error('down');if(what==='set')cloud.set(k,v);if(what==='delete')cloud.delete(k);return cloud.get(k)??null;});
 await ctx.route(u=>u.host!==own&&/^http/.test(u.protocol),r=>{const m=/firebase-(\w+)\.js/.exec(r.request().url());return m?r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:sdk[m[1]]}):r.abort();});
 const page=await ctx.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 return Object.assign(page,{
  open:async()=>{await page.goto(base+'#/data');await page.waitForFunction(()=>window.ecuAppReady===true);},
  read:k=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k),
  put:(k,v)=>page.evaluate(([k,v])=>{const old=localStorage.getItem(k),value=JSON.stringify(v);localStorage.setItem(k,value);window.dispatchEvent(new StorageEvent('storage',{key:k,oldValue:old,newValue:value,storageArea:localStorage}));},[k,v]),
  shot:async n=>{if(process.env.SHOTS)await page.locator('#cloudBackupRoot').screenshot({path:process.env.SHOTS+'/'+n+'.png'});}
 });
}
const state=p=>p.locator('#ecu-sync-state'),press=(p,name)=>p.getByRole('button',{name,exact:true}).tap();
const sync=async p=>{await p.evaluate(()=>{document.getElementById('ecu-sync-state').textContent='';});await press(p,'立即同步');await state(p).filter({hasText:'已備份'}).waitFor();};
const word={level:1,seenAt:'2026-12-20T08:00:00.000Z',reviewCount:1};

// Two phones, each used before without an account.
const one=await phone(true),two=await phone();
for(const [p,w,coins,url] of [[one,'harbour',40,'https://a.example/'],[two,'lantern',25,'https://b.example/']]){
 await p.open();await p.put(P,{...await p.read(P),wordStates:{[w]:word},updatedAt:new Date().toISOString()});
 await p.put(G,{xp:coins,gold:coins,defeatedCount:1,bestCombo:1,recentBattles:[],clearedQuests:{},relics:[w],equippedRelic:'',hero:null,campaignCleared:{}});await p.put(S,[{title:w,url}]);
}
await one.getByRole('button',{name:'使用 Google 登入'}).waitFor();await one.shot('signed-out');assert.equal(cloud.size,0,'nothing leaves before signing in');
await press(one,'使用 Google 登入');await state(one).filter({hasText:/已備份，[上下]午\d+:\d\d/}).waitFor();await one.shot('signed-in');
assert.deepEqual(Object.keys(live(P).wordStates),['harbour']);assert(cloud.has('ecuCloud/latest/chunks/live-head'));ok('signing in is all it takes, and the time of the last backup shows');
await press(two,'使用 Google 登入');await state(two).filter({hasText:'已備份'}).waitFor();
assert.deepEqual(Object.keys((await two.read(P)).wordStates).sort(),['harbour','lantern']);assert.deepEqual((await two.read(G)).relics.sort(),['harbour','lantern']);assert.equal((await two.read(G)).xp,40);assert.equal((await two.read(S)).length,2);
await sync(one);assert.deepEqual(await one.read(P),live(P));assert.equal((await one.read(S)).length,2);assert.equal(await one.locator('dialog[open]').count(),0);ok('what was only on each phone is now on both, and nobody was asked to choose');

// Both go on without seeing each other.
await one.put(G,{...await one.read(G),xp:50});await two.put(G,{...await two.read(G),xp:45});await sync(one);await sync(two);await sync(one);
assert.equal((await one.read(G)).xp,55);assert.equal((await two.read(G)).xp,55);ok('what both earned adds up');
// The page in use has heard of it: its next save does not bring the old one back.
assert(await one.evaluate(async()=>{const s=await import('./js/game.js');return s.loadGameProfile().xp===55;}));

// The old copies.
await two.getByText('之前的版本',{exact:true}).tap();const first=two.locator('.sync-kept').filter({hasText:'RPG'}).last();await first.waitFor();await two.getByText('備份了哪些',{exact:true}).tap();await two.shot('kept');
const [file]=await Promise.all([two.waitForEvent('download'),first.getByRole('button',{name:'下載'}).tap()]);assert.equal(JSON.parse(await readFile(await file.path(),'utf8')).gold!==undefined,true);
const past=JSON.parse(await readFile(await file.path(),'utf8'));await first.getByRole('button',{name:'換回這一份'}).tap();await two.getByText('已換回。').waitFor();assert.deepEqual(await two.read(G),past);
await two.waitForFunction(([k,v])=>localStorage.getItem(k)&&JSON.parse(localStorage.getItem(k)).xp===v,[G,past.xp]);await sync(two);assert.deepEqual(live(G),past);ok('an earlier copy can be downloaded and brought back');
assert(await two.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));

// A dead connection, on another page: it ends by itself, and one failure is not worth a word.
await one.locator('.mobile-tabbar button').first().tap();await one.waitForFunction(()=>!/data/.test(location.hash));
const back=()=>one.evaluate(()=>window.dispatchEvent(new Event('pageshow'))),notice=one.locator('#ecu-sync-notice');
await one.put('ecu_daily_journey_v1',{'2026-12-28':{mode:'easy',route:[],done:{a:true}}});silent=true;await back();const t=Date.now();
while(!cloud.get('ecuLive/ecu_daily_journey_v1')?.value.includes('"a":true')){assert(Date.now()-t<16000);await one.waitForTimeout(200);}
assert.equal(reopened,1);assert.equal(await notice.count(),0);ok('a dead connection is reopened and the backup goes on ('+Math.round((Date.now()-t)/1000)+' s)');
// It keeps failing: one small notice, off the tab bar, that can be pressed or put away.
down=true;for(let i=0;i<4&&!await notice.count();i++){await back();await one.waitForTimeout(700);}
await notice.getByText('備份沒成功').waitFor();
const apart=await one.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),n=r('#ecu-sync-notice'),t=r('.mobile-tabbar'),b=[...document.querySelectorAll('.mobile-tabbar button')];
 return {gap:t.top-n.bottom,hit:b.every(x=>{const q=x.getBoundingClientRect();return x.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2));}),wide:n.right<=innerWidth-80};});
assert(apart.gap>=0&&apart.hit&&apart.wide,JSON.stringify(apart));if(process.env.SHOTS)await one.screenshot({path:process.env.SHOTS+'/notice.png'});
down=false;await notice.locator('button').first().tap();await notice.waitFor({state:'detached'});ok('repeated failure shows one notice above the tabs, and a tap mends it');

// Signing out keeps this phone's progress and stops the backup.
await two.evaluate(()=>window.scrollTo(0,0));const held=await two.read(P);await press(two,'登出');await two.getByRole('button',{name:'使用 Google 登入'}).waitFor();assert.deepEqual(await two.read(P),held);
const before=live(G);await two.put(G,{...past,xp:999});await two.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await two.waitForTimeout(500);assert.deepEqual(live(G),before);ok('signed out: progress stays here and nothing more goes up');
await two.reload();await two.waitForFunction(()=>window.ecuAppReady===true);await press(two,'使用 Google 登入');await state(two).filter({hasText:'已備份'}).waitFor();assert.equal(live(G).xp,999);ok('signing in again carries on');
assert.deepEqual(errors,[]);await browser.close();console.log('cloud backup, '+engine+': passed');

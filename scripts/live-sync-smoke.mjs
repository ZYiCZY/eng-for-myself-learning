// Cloud sync on a phone: a check that never answers ends, the notice stays off the tab bar and can be pressed, and neither copy is replaced unasked.
// Google's SDK is replaced by a small stand-in with one shared "cloud", so no account is touched.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFile} from 'node:fs/promises';
const pw=createRequire(import.meta.url)('playwright'),engine=process.env.ECU_ENGINE||'chromium',base=process.env.SITE_URL||'http://127.0.0.1:8765/',own=new URL(base).host;
const P='ecu_progress_v2',G='ecu_game_v1',cloud=new Map();let silent=false,reopened=0;
const browser=await pw[engine].launch(),ctx=await browser.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:process.env.SHOTS?2:1,acceptDownloads:true}),errors=[];
await ctx.exposeFunction('__cloud',async(what,k,v)=>{if(what==='open'){silent=false;reopened++;return;}if(silent)return 'silent';if(what==='set')cloud.set(k,v);return cloud.get(k)??null;});
const sdk={
 app:`export const getApps=()=>[],initializeApp=()=>({name:'ecu-cloud'})`,
 auth:`export const getAuth=()=>({currentUser:{uid:'A',email:'reader@example.com'},authStateReady:async()=>{}}),onAuthStateChanged=()=>{}`,
 firestore:`const read=async k=>{const v=await window.__cloud('get',k);if(v==='silent')return new Promise(()=>{});return {exists:()=>v!==null,data:()=>v===null?undefined:{value:v}}};
export const getFirestore=()=>({}),doc=(...a)=>a.at(-1),getDocFromServer=read,serverTimestamp=()=>1,disableNetwork=async()=>{},enableNetwork=()=>window.__cloud('open');
export const runTransaction=async(_,fn)=>{const w=[];await fn({get:read,set:(k,v)=>w.push([k,v.value])});for(const [k,v] of w)await window.__cloud('set',k,v)}`};
await ctx.route(u=>u.host!==own&&/^http/.test(u.protocol),r=>{const m=/firebase-(\w+)\.js/.exec(r.request().url());return m?r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:sdk[m[1]]}):r.abort();});
const project=/projectId['"]?\s*:\s*['"]([^'"]+)/.exec(await readFile(new URL('../js/firebase-config.js',import.meta.url),'utf8'))[1];
await ctx.addInitScript(o=>{if(!localStorage.getItem('ecu-auto-v1'))localStorage.setItem('ecu-auto-v1',o);},JSON.stringify({owner:JSON.stringify([project,'A']),enabled:true}));
const page=await ctx.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
const ok=t=>console.log('ok   '+t),shot=n=>process.env.SHOTS&&page.screenshot({path:process.env.SHOTS+'/'+n+'.png'}),local=k=>page.evaluate(k=>localStorage.getItem(k),k),row=k=>page.locator('#sync-'+k);
const says=(l,t)=>l.filter({hasText:t}).waitFor();
await page.goto(base+'#/data');await page.waitForFunction(()=>window.ecuAppReady===true);await page.waitForFunction(k=>localStorage.getItem('ecu-auto-v1:'+k),P);
// The other device: more words than here.
const mine=await local(P),theirs=JSON.stringify({...JSON.parse(mine),wordStates:{harbour:{},lantern:{},orchard:{}}});cloud.set(P,theirs);
await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);
const notice=page.locator('#ecu-sync-notice'),look=notice.locator('button').first(),dialog=page.locator('dialog[open]');await says(notice,'1 項進度待選擇');await says(row(P),'等你選擇');await row(P).scrollIntoViewIfNeeded();await shot('notice');
assert.equal(await local(P),mine);assert.equal(cloud.get(P),theirs);ok('a newer cloud save is only announced');
const apart=await page.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),n=r('#ecu-sync-notice'),t=r('.mobile-tabbar'),b=[...document.querySelectorAll('.mobile-tabbar button')];
 return {gap:t.top-n.bottom,hit:b.every(x=>{const q=x.getBoundingClientRect();return x.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2));}),wide:n.right<=innerWidth-80};});
assert(apart.gap>=0&&apart.hit&&apart.wide,JSON.stringify(apart));ok('the notice is above the tab bar and every tab takes the tap');
// The connection dies during the check that runs when the page comes back.
silent=true;await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await page.waitForTimeout(300);const t=Date.now();await look.tap();await says(notice,'正在核對');
await dialog.waitFor();assert(Date.now()-t<16000);assert.equal(reopened,1);await shot('choose');ok('tapped during a stuck check, the choice still opens ('+Math.round((Date.now()-t)/1000)+' s)');
assert.match(await dialog.textContent(),/單字 3 個/);assert(!/核對中/.test(await row(G).textContent()),'no other save waits on the answer');await dialog.getByRole('button',{name:'稍後決定'}).tap();await says(notice,'待選擇');assert(!/核對中/.test(await row(G).textContent()));
assert.equal(await local(P),mine);assert.equal(cloud.get(P),theirs);ok('later: both copies are as they were, and RPG has finished');
await page.locator('.mobile-tabbar button').first().tap();await page.waitForFunction(()=>!/data/.test(location.hash));
await page.evaluate(()=>{location.hash='#/data';});await page.getByRole('button',{name:'立即同步與檢查衝突'}).tap();
await dialog.getByRole('button',{name:'保留雲端，更新本機'}).tap();const go=dialog.getByRole('button',{name:'已存好，繼續替換'});await go.waitFor();assert(await go.isDisabled());await shot('backup');
const [file]=await Promise.all([page.waitForEvent('download'),dialog.getByRole('button',{name:'下載舊版備份'}).tap()]);assert.equal(await readFile(await file.path(),'utf8'),mine);ok('the old copy downloads whole before it can be replaced');
await Promise.all([page.waitForEvent('load'),go.tap()]);await page.waitForFunction(()=>window.ecuAppReady===true);await page.waitForFunction(()=>localStorage.getItem('ecu-auto-v1:checked'));
assert.deepEqual(Object.keys(JSON.parse(await local(P)).wordStates),['harbour','lantern','orchard']);assert.equal(cloud.get(P),await local(P));assert.equal(await notice.count(),0);ok('the cloud copy is in use after the reload, and the notice is gone');
// Put away.
cloud.set(P,mine);await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await says(notice,'待選擇');await notice.getByRole('button',{name:'先收起同步提示'}).tap();assert.equal(await notice.count(),0);ok('the notice can be put away');
assert.deepEqual(errors,[]);await browser.close();console.log('cloud sync, '+engine+': passed');

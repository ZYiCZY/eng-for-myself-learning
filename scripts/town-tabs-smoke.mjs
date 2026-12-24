// Two pages of the site open at once, in a real browser: study, exam line, first island map and the walking island. Then an old backup, brought back twice.
import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch(),context=await browser.newContext({viewport:{width:1100,height:800},acceptDownloads:true}),errors=[];
const step=async(label,fn)=>{try{await fn();console.log('ok   '+label);}catch(e){await mkdir('town-diagnostics',{recursive:true});for(const [i,p] of context.pages().entries())await p.screenshot({path:'town-diagnostics/tabs_'+engine+'-'+i+'.png'}).catch(()=>{});throw Error(label+': '+e.message);}};
const open=async hash=>{const p=await context.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await p.goto(base+hash,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.ecuAppReady===true);return p;};
const read=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k);
// The page's own copy of a module, not a second one.
const url=(p,name)=>p.evaluate(n=>performance.getEntriesByType('resource').map(r=>r.name).find(x=>x.includes('/js/'+n+'?')),name);
const press=async p=>{await p.bringToFront();await p.locator('[data-press-save]:enabled').first().click();};
try{
 const a=await open('#/university/how-memory-works/1'),b=await open('#/university/designing-research/1');await a.locator('[data-press-save="0"]').waitFor();await b.locator('[data-press-save="0"]').waitFor();
 await step('words saved in two tabs are all kept',async()=>{
  await press(a);await press(a);await press(b);await press(a);await press(b);
  await a.waitForFunction(()=>JSON.parse(localStorage.getItem('ecu_progress_v2')).novelWords.length===5);const p=await read(a,'ecu_progress_v2');
  assert.deepEqual([3,2],['How Memory Works','Designing Research'].map(t=>p.novelWords.filter(w=>w.bookTitle.startsWith(t)).length));assert(p.novelWords.every(w=>p.wordStates[w.word.toLowerCase().trim()]?.seen));});
 await step('and each tab counts what the other one saved, without reloading',async()=>{
  for(const p of [a,b]){await p.bringToFront();await p.evaluate(()=>{location.hash='#/home/map';});await p.locator('#dailyStudyShortcut').waitFor();assert.match(await p.locator('#dailyStudyShortcut').innerText(),/5\s*[\/／]\s*\d+/);}});
 await step('the exam line keeps answers from both tabs',async()=>{
  for(const [p,id] of [[a,'cs'],[b,'ds']]){await p.bringToFront();await p.evaluate(h=>{location.hash=h;},'#/university/exam/'+id);await p.locator('[data-exam-start]').click();await p.locator('[data-exam-pick]').first().waitFor();}
  for(let i=0;i<3;i++)for(const p of [a,b]){await p.bringToFront();await p.locator('[data-exam-pick]').first().click();await p.locator('[data-exam-next]').click();}
  const log=await read(a,'ecu_studio_v1'),n=id=>Object.keys(log).filter(k=>k.startsWith('press-exam:'+id+':')).length;assert.deepEqual([n('cs'),n('ds')],[3,3]);
  await a.bringToFront();await a.locator('[data-exam-home]').click();assert.match(await a.locator('[data-exam-accuracy]').innerText(),/第一次就答對 \d／3 題，最近一次答對 \d／3 題/);});
 let backup;
 await step('two walking islands: one payment, one item, nothing counted twice',async()=>{
  const x=await context.newPage(),y=await context.newPage();for(const p of [x,y]){p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
   // Under automation every page believes it is in front. Here only the one in hand does, as on a real screen. Saves are noted, in case one goes missing.
   await p.addInitScript(()=>{window.navigation?.addEventListener('navigate',()=>{window.__leaving=true;});document.hasFocus=()=>sessionStorage.getItem('front')==='1';const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='ecu_town_v1'&&this===localStorage)put.call(sessionStorage,'saves',(sessionStorage.getItem('saves')||'')+' '+Date.now()%1e6+':£'+JSON.parse(v).money);return put.call(this,k,v);};});
   await p.bringToFront();await p.goto(base+'town/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__ready===true);}
  // Safari shows one tab what another saved a few milliseconds later. Nobody can tap in two tabs faster than that, but it has to arrive:
  // a plain page that only watches must have it within a second. (The other island loads itself again when it hears of a save, which takes longer.)
  const w=await context.newPage();await w.goto(base+'town/town.css');const has=n=>(JSON.parse(localStorage.getItem('ecu_town_v1')||'null')?.ledger?.length||0)>=n;
  const tell=async(what,...tabs)=>{const l=[];for(const q of tabs)l.push(await q.evaluate(()=>(sessionStorage.getItem('saves')||'')+' | loaded '+Math.round(performance.timeOrigin%1e6)+' now '+Date.now()%1e6+' sees £'+JSON.parse(localStorage.getItem('ecu_town_v1'))?.money).catch(e=>e.message));throw Error(what+': '+l.join(' ; '));};
  let n=0;const wish=async(p,other)=>{const r=await p.evaluate(()=>{__town.S().hold=null;__town.G.wish();return [__town.S().ledger.length,JSON.parse(localStorage.getItem('ecu_town_v1')).ledger.length];});n=r[0];if(r[1]!==n)await tell('a payment was shown but not saved',p,other,w);await w.waitForFunction(has,n,{timeout:1000,polling:20}).catch(()=>tell('a save did not arrive, or was written over',p,other,w));await other.waitForFunction(has,n);},
   // A tab left behind loads the newer save by itself at the first touch. A hand needs a moment to get from one window to the other, and
   // nobody can pay on a page that is already loading itself again, so neither does this.
   turn=async p=>{for(const q of [x,y])await q.evaluate(on=>sessionStorage.setItem('front',on),q===p?'1':'0');await p.bringToFront();await p.waitForTimeout(250);await p.evaluate(()=>window.dispatchEvent(new Event('focus'))).catch(()=>{});await p.waitForFunction(n=>!window.__leaving&&window.__ready===true&&__town.S().ledger.length>=n,n);};
  await turn(x);await wish(x,y);const first=await read(x,'ecu_town_v1');await turn(y);await wish(y,x);await turn(x);await wish(x,y);const t=await read(x,'ecu_town_v1');assert.equal(t.money,first.money-2);t.ledger.forEach((l,i)=>i&&assert.equal(l.b,t.ledger[i-1].b+l.n));assert.equal(t.ledger.at(-1).b,t.money);
  // An island open beside this one, which nobody is touching, writes nothing on its own; the one in hand still saves as time passes.
  const writes=p=>p.evaluate(()=>{const was=localStorage.getItem('ecu_town_v1');for(let i=0;i<130;i++)__town.tick(.05);return localStorage.getItem('ecu_town_v1')!==was;});
  await turn(y);await y.evaluate(()=>sessionStorage.setItem('front','0'));assert.equal(await writes(y),false,'an untouched window saved by itself');await y.evaluate(()=>sessionStorage.setItem('front','1'));assert.equal(await writes(y),true,'the island in hand did not save');
  await x.close();await y.close();await w.close();});
 await step('a backup is made, and more is learned after it',async()=>{
  await a.bringToFront();await a.goto(base+'#/data',{waitUntil:'domcontentloaded'});await a.reload();await a.waitForFunction(()=>window.ecuAppReady===true);
  const [file]=await Promise.all([a.waitForEvent('download'),a.locator('[data-act="exportFull"]').last().click()]);backup=await file.path();assert.equal(JSON.parse(await readFile(backup,'utf8')).progress.novelWords.length,5);
  await b.evaluate(()=>{location.hash='#/university/designing-research/2';});await b.locator('.up-chapter header small').filter({hasText:'Chapter 2'}).waitFor();await press(b);await b.waitForFunction(()=>JSON.parse(localStorage.getItem('ecu_progress_v2')).novelWords.length===6);});
 await step('the old backup twice: nothing doubled, nothing newer lost',async()=>{
  const island=await read(b,'ecu_town_v1'),kept=async()=>{const p=await read(b,'ecu_progress_v2'),s=await read(b,'ecu_studio_v1');return [p.novelWords.length,p.attempts.length,Object.keys(p.wordStates).length,Object.keys(s).filter(k=>k.startsWith('press-exam:')).length];},was=await kept();
  for(let i=0;i<2;i++){await a.bringToFront();await a.reload();await a.waitForFunction(()=>window.ecuAppReady===true);await a.locator('#restoreFileInput').setInputFiles(backup);await a.locator('[data-act="restoreBackup"]').click();await a.locator('.backup-preview').filter({hasText:'單字紀錄 0 筆'}).waitFor();
   // A merge that went through opens the page again; one that was refused leaves this page here, with the reason.
   await a.evaluate(()=>{window.__before=true;});await a.locator('[data-act="confirmDeviceBackup"]').click();
   await a.waitForFunction(()=>!window.__before&&window.ecuAppReady===true).catch(async()=>{throw Error('not merged; the page says: '+await a.locator('#toast').textContent());});assert.deepEqual(await kept(),was);}
  assert.deepEqual((await read(b,'ecu_town_v1')).ledger,island.ledger);});
 assert.deepEqual(errors,[]);console.log('Two tabs passed on '+engine);
}finally{await browser.close();}

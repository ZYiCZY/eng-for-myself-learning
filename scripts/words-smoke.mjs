// Today's words and the Guild Rumble, answered the way a person does on a phone, with the calendar checked after each part.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
globalThis.localStorage={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);},removeItem(k){delete this.m[k];}};
const {createStore,PROGRESS_KEY,DAY_MS}=await import('../js/store.js');
const base=(process.env.SITE_URL||'http://127.0.0.1:8765/').replace(/\/$/,''),shots=process.env.WORDS_SHOTS,width=Number(process.env.WORDS_WIDTH)||0;
// WORDS_PART=practice or rumble runs one half, so that two can go side by side.
const part=process.env.WORDS_PART||'all';
if(shots)mkdirSync(shots,{recursive:true});
const vocab=createStore().getMasterVocabulary(),tidy=s=>String(s||'').replace(/\s+/g,' ').trim();
// Six old words, two at each of three stages, all due today.
const box={m:{},getItem(k){return this.m[k]??null;},setItem(k,v){this.m[k]=String(v);}},past=createStore(box),old=vocab.filter(w=>/^[a-z]{5,9}$/.test(w.word)&&vocab.filter(x=>x.zh===w.zh).length===1).slice(0,6);
old.forEach((w,i)=>{for(const ago of [[8],[12,10],[25,23,19]][i%3])past.gradeWord(w.word,true,{introduce:true,now:Date.now()-ago*DAY_MS});});
// The kind of question alternates with the number of reviews; give half of them one more.
{const p=JSON.parse(box.m[PROGRESS_KEY]);old.slice(3).forEach(w=>p.wordStates[w.key].reviewCount++);box.m[PROGRESS_KEY]=JSON.stringify(p);}
const {defaultBrowserType,...phone}=devices[process.env.ECU_ENGINE==='webkit'?'iPhone 15':'Pixel 7'],browser=await (process.env.ECU_ENGINE==='webkit'?webkit:chromium).launch();
const context=await browser.newContext({...phone,...(width?{viewport:{width,height:800}}:{}),serviceWorkers:'block'}),page=await context.newPage(),errors=[],seen=new Set();
page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
const shot=async n=>{const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(over<=1,n+' is '+over+'px too wide');if(shots&&!seen.has(n)){seen.add(n);await page.waitForTimeout(400);await page.screenshot({path:shots+'/'+n+'.png',fullPage:true});}};
const states=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'{}').wordStates||{},PROGRESS_KEY),click=s=>page.locator(s).first().click();
const open=async()=>{await page.waitForFunction(()=>window.ecuAppReady===true);};
await page.goto(base+'/#/vocab');await open();await page.evaluate(([k,v])=>localStorage.setItem(k,v),[PROGRESS_KEY,box.m[PROGRESS_KEY]]);await page.reload();await open();
// What the page shows is all that is used to answer.
async function read(root){
 return page.locator(root+' .wp-q').evaluate(el=>({kind:el.dataset.kind,word:el.querySelector('.wp-word')?.firstChild.textContent||'',zh:el.querySelector('.wp-zh')?.firstChild.textContent||'',en:el.querySelector('.wp-en')?.textContent||'',gap:el.querySelector('.wp-scene p')?.textContent||'',options:[...el.querySelectorAll('.ch-opt')].map(x=>x.textContent)}));
}
async function reply(root,ok=true){
 let q=await read(root);if(q.kind==='listen'&&!q.word){await click(root+' [data-w="show"]');q=await read(root);}
 const same=(a,b)=>tidy(a).toLowerCase()===tidy(b).toLowerCase();
 if(['mean','listen'].includes(q.kind)){const zh=vocab.filter(w=>same(w.word,q.word)).map(w=>tidy(w.zh)),i=q.options.findIndex(o=>zh.includes(tidy(o)));assert.ok(i>=0,'no right meaning for '+q.word);await page.locator(root+' .ch-opt').nth(ok?i:(i+1)%q.options.length).click();return q;}
 const fits=vocab.filter(w=>same(w.zh,q.zh)&&(!q.en||same(w.en,q.en)));
 if(q.kind==='cloze'){const names=fits.flatMap(w=>[w.word,...(w.forms||[])]).map(x=>x.toLowerCase()),i=q.options.findIndex(o=>names.includes(tidy(o).toLowerCase())||fits.some(w=>tidy(o).toLowerCase().startsWith(w.word.toLowerCase().slice(0,-1))));assert.ok(i>=0,'no right word for '+JSON.stringify(q));await page.locator(root+' .ch-opt').nth(ok?i:(i+1)%q.options.length).click();return q;}
 await page.fill(root+' [data-w-form] input',ok?fits[0].word:'zzzz');await click(root+' [data-w-form] button');return q;
}
const kinds=new Set();
// 1. The daily words.
if(part!=='rumble'){
await page.goto(base+'/#/vocab');await click('[data-daily-deck]');const W='#wordPractice';await page.waitForSelector(W+' .wp-card');
await shot('first');let undone=false,missed=false,hinted=false,near=false,left=false;
for(let n=0;n<140;n++){
 await page.waitForSelector(W+' .wp-card, '+W+' .wp-over');if(await page.locator(W+' .wp-over').count())break;
 if(await page.locator(W+' [data-w="met"]').count()){await shot('meet');await click(W+' [data-w="met"]');continue;}
 const q=await read(W);kinds.add(q.kind);await shot('ask-'+q.kind);
 const tag=await page.locator(W+' .wp-card .tag').textContent();
 if(tag==='複習'&&!undone){ // a wrong tap can be taken back, and the calendar goes back with it
  const was=JSON.stringify(await states());await reply(W,false);await page.waitForSelector(W+' .gd-result.is-bad');await shot('wrong');assert.notEqual(JSON.stringify(await states()),was);await click(W+' [data-w="undo"]');assert.equal(JSON.stringify(await states()),was);undone=true;continue;
 }
 if(!missed&&tag==='複習'){missed=true;await click(W+' [data-w="dunno"]');await page.waitForSelector(W+' .gd-result.is-bad');await click(W+' [data-w="next"]');continue;}
 if(['fill','spell'].includes(q.kind)&&tag!=='複習'&&!hinted){hinted=true;await click(W+' [data-w="hint"]');await page.waitForSelector(W+' .wp-hint');await shot('hint');}
 else if(q.kind==='spell'&&!near){const w=vocab.find(x=>tidy(x.zh)===tidy(q.zh)&&tidy(x.en)===tidy(q.en));if(/^[a-z]{6,}$/.test(w.word)){near=true;await page.fill(W+' input',w.word.slice(0,-1));await click(W+' [data-w-form] button');await page.waitForSelector(W+' .wp-hint');}}
 if(!left&&n>10){left=true;await page.goto(base+'/#/home');await page.waitForFunction(()=>!document.querySelector('#wordPractice'));await page.goto(base+'/#/vocab');if(!await page.locator(W+' .wp-card').count())await click('[data-daily-deck]');await page.waitForSelector(W+' .wp-card');}
 await reply(W);await page.waitForSelector(W+' .gd-result.is-good');await shot('right-'+q.kind);await click(W+' [data-w="next"]');
}
await page.waitForSelector(W+' .wp-over');await shot('over');
const now=await states();const started=Object.values(now).filter(s=>s.firstAt);
assert.equal(started.length,16,'six old words and ten new ones');assert.ok(started.every(s=>s.dueAt>Date.now()),'every word has a later date');
assert.equal(old.filter((w,i)=>now[w.key].step===i%3+2).length,5,'five reviews moved on to a longer wait');
assert.ok(undone&&missed&&hinted&&left&&kinds.size>=4,JSON.stringify({undone,missed,hinted,left,kinds:[...kinds]}));
}
// 2. The rumble uses the due words. Make them due again.
if(part!=='practice'){
const again=async()=>{await page.evaluate(k=>{const p=JSON.parse(localStorage.getItem(k));for(const s of Object.values(p.wordStates))if(s.firstAt)s.dueAt=Date.now()-1000;localStorage.setItem(k,JSON.stringify(p));},PROGRESS_KEY);await page.goto(base+'/#/game');await page.reload();await open();};
await again();await page.waitForSelector('.gh-hall');await shot('hall');await click('.gh-cards [data-guild-tab="brawl"]');const R='#guildRumble';await page.waitForSelector(R+' .rb-modes');assert.match(await page.locator(R+' .rb-due').textContent(),new RegExp((part==='rumble'?6:16)+' 個字今天到期'));await shot('lobby');
for(const mode of ['boss','star','last','duel']){
 await click(R+' [data-r="mode"][data-k="'+mode+'"]');await click(R+' [data-r="hero"][data-k="'+({boss:'Chloe',star:'Percy',last:'Ron',duel:'Draco'})[mode]+'"]');await click(R+' [data-r="start"]');await page.waitForSelector(R+' .rb');
 const before=await states();let hit=0,slip=mode!=='boss',paused=mode!=='boss',used=0;
 for(let n=0;n<90;n++){
  if(!await page.locator(R+' .rb').count())break;
  if(await page.locator(R+' [data-r="next"]').count()){await click(R+' [data-r="next"]');continue;}
  await shot('fight-'+mode);
  if(!paused&&hit>1){ // leaving pauses the match
   paused=true;const t=await page.locator(R+' .rb-time').textContent();await page.goto(base+'/#/home');await page.waitForTimeout(1200);await page.goto(base+'/#/game');await page.waitForSelector(R+' [data-r="resume"]');await shot('paused');assert.ok(Math.abs(parseInt(t.split(':')[1])-parseInt((await page.locator(R+' .rb-time').textContent()).split(':')[1]))<=1);await click(R+' [data-r="resume"]');continue;
  }
  const sup=page.locator(R+' [data-r="super"]:enabled');if(await sup.count()){used++;await sup.click();continue;}
  if(mode==='duel'&&hit===1&&await page.locator(R+' [data-r="gadget"]:enabled').count()&&!used){used++;await click(R+' [data-r="gadget"]');}
  if(mode==='star'&&Number((await page.locator(R+' .rb-state').textContent()).match(/你 (\d+)/)?.[1])>=10){await page.waitForTimeout(3000);if(!await page.locator(R+' .rb').count())break;} // The lead has to be held while the clock runs. The clock moves every 0.1 s, so answers quicker than that would leave it standing for ever.
  const ok=slip||hit<2;if(!ok)slip=true;await reply(R,ok);if(ok)hit++;
  if(await page.locator(R+' .gd-result').count())await shot(ok?'hit-'+mode:'miss');
 }
 await page.waitForSelector(R+' .gd-over');await shot('result-'+mode);const after=await states();
 assert.match(await page.locator(R+' .gd-over h1').textContent(),/贏了/,mode);
 if(mode==='boss'){const moved=Object.keys(after).filter(k=>after[k].dueAt>Date.now()&&before[k].dueAt<Date.now());assert.ok(moved.length>=(part==="rumble"?4:5),'the match reviewed '+moved.length+' words');}
 const rec=await page.evaluate(()=>JSON.parse(localStorage.ecu_studio_v1)['guild:rumble-record']);assert.equal(rec.games,['boss','star','last','duel'].indexOf(mode)+1);assert.ok(rec.best[mode]>0);
 await click(R+' [data-r="lobby"]');
}
// 3. The review page says what is due and leads to both.
await again();await page.goto(base+'/#/review');await page.waitForSelector('[data-guild-tab="brawl"]');await shot('review');
}
assert.deepEqual(errors,[]);await browser.close();console.log([part!=='rumble'&&'Words: '+[...kinds].join(', ')+' questions, undo, hint, leaving and coming back.',part!=='practice'&&'Guild Rumble: won in four modes, with a pause.'].filter(Boolean).join(' ')+' On a simulated phone.');

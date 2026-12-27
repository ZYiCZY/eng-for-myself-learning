// Plays the big detective cases in a real browser, by tapping what a person would tap.
// Usage: serve the repository on :8765, then `node scripts/detective-big-smoke.mjs` (optional: ECU_ENGINE=webkit, PARTS=phone,hints,narrow,hard, SHOTS=folder).
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {BIG_CASES,bigKey,nextLead,topicsOf} from '../js/detective-big.js';
import {DETECTIVE_CASES} from '../js/detective-cases.js';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium',shots=process.env.SHOTS,parts=(process.env.PARTS||'phone,hints,narrow,hard').split(',');
const engine=target==='webkit'?webkit:chromium,{defaultBrowserType,...phone}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await engine.launch({headless:true}),errors=[];
const root='#detectiveDesk ';
async function open(options){
 const context=await browser.newContext(options),page=await context.newPage();page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
 await enter(page);return {context,page};
}
async function enter(page){await page.goto(base+'#/mystery',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await page.locator(root+'[data-big],'+root+'[data-bg]').first().waitFor();}
const record=(page,c)=>page.evaluate(k=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}')[k]||{},bigKey(c.id));
const at=(page,k,extra='')=>page.locator(root+'[data-bg="'+k+'"]'+extra),id=x=>'[data-id="'+x+'"]';
const fits=async(page,name)=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),name+' overflows');
const pic=async(page,name)=>{if(shots)await page.screenshot({path:shots+'/'+name+'.png',fullPage:true});};
const tab=async(page,name)=>{await at(page,'tab',id(name)).click();};
// One useful action, chosen from what the player knows now.
async function step(page,c,done,{wrong=false}={}){
 const news=at(page,'read');if(await news.count()){const e=await news.getAttribute('data-id');await fits(page,'news '+e);await pic(page,c.id+'-news-'+e);await news.click();return;}
 const got=(await record(page,c)).bGot,lead=nextLead(c,got);assert(lead,c.id+': nothing to do');
 if(lead.kind==='place'){
  await tab(page,'map');await fits(page,'map');if(!done.has('map')){done.add('map');await pic(page,c.id+'-map');}
  await at(page,'place',id(lead.id)).click();
  for(const s of c.places[lead.id][4]){await at(page,'spot',id(s[0])).click();assert((await page.locator(root+'.dt-pop').innerText()).includes(c.ev[s[0]][2].slice(0,30)),s[0]);if(await news.count())return;}
  await fits(page,lead.id);await pic(page,c.id+'-place-'+lead.id);return;
 }
 if(lead.kind==='ask'||lead.kind==='lie'){
  await tab(page,'talk');await at(page,'who',id(lead.id)).click();
  if(lead.kind==='ask'){
   for(;;){const now=(await record(page,c)).bGot,t=topicsOf(c,now,lead.id).find(t=>!now.includes('t:'+lead.id+'.'+t.id));if(!t)break;await at(page,'ask',id(t.id)).click();assert((await page.locator(root+'.dt-chat').innerText()).includes(t.a[0]),t.id);if(await news.count())return;}
   await fits(page,'talk '+lead.id);return;
  }
  const t=c.talk[lead.id].find(x=>lead.key.endsWith('.'+x.id)),e=t.lie.ev.find(x=>got.includes(x));
  await at(page,'doubt',id(t.id)).click();
  if(wrong){const bad=got.find(x=>c.ev[x]&&!t.lie.ev.includes(x));await at(page,'peek',id(bad)).click();assert.equal(await page.locator(root+'.bg-peeked').count(),1);await at(page,'clash',id(bad)).click();assert.match(await page.locator(root+'.dt-say-line').innerText(),/不衝突/);}
  await fits(page,'challenge');if(!done.has('clash')){done.add('clash');await pic(page,c.id+'-challenge');}
  await at(page,'clash',id(e)).click();if(await news.count())return;
  assert((await page.locator(root+'.dt-chat').innerText()).includes(t.lie.say[0]),t.id+' breaks');if(!done.has('broken')){done.add('broken');await pic(page,c.id+'-broken');}return;
 }
 if(lead.kind==='board'){
  const b=c.board.find(x=>x.id===lead.id);await tab(page,'board');await at(page,'q',id(b.id)).click();
  if(b.type==='word'){
   if(wrong){await page.locator(root+'[data-bg-word]').fill('zzzz');await page.locator(root+'.bg-word button').click();assert.match(await page.locator(root+'.dt-say-line').innerText(),/不是這個/);}
   await page.locator(root+'[data-bg-word]').fill(b.answers[0]);await fits(page,b.id);await pic(page,c.id+'-'+b.id);await page.locator(root+'.bg-word button').click();
  }else if(b.type==='grid'){
   for(const [i,r] of b.rows.entries())await at(page,'grid','[data-i="'+i+'"][data-j="'+(wrong?(r[1]+1)%b.cols.length:r[1])+'"]').click();
   if(wrong){await at(page,'gridgo').click();assert.match(await page.locator(root+'.dt-say-line').innerText(),/對了 0/);for(const [i,r] of b.rows.entries())await at(page,'grid','[data-i="'+i+'"][data-j="'+r[1]+'"]').click();}
   await fits(page,b.id);await pic(page,c.id+'-'+b.id);await at(page,'gridgo').click();
  }else{
   const proof=b.proof.map(g=>g.find(x=>got.includes(x)));assert(await at(page,'solve').isDisabled());
   await at(page,'opt','[data-i="'+(wrong?(b.answer+1)%b.options.length:b.answer)+'"]').click();for(const p of proof)await at(page,'proof',id(p)).click();
   if(wrong){await at(page,'solve').click();assert.match(await page.locator(root+'.dt-say-line').innerText(),/證物找對了/);await at(page,'opt','[data-i="'+b.answer+'"]').click();}
   await fits(page,b.id);if(!done.has('proof')){done.add('proof');await pic(page,c.id+'-'+b.id);}await at(page,'solve').click();
  }
  assert((await record(page,c)).bGot.includes('d:'+b.id),b.id+' is solved');return;
 }
 return 'final';
}
async function finish(page,c){
 await tab(page,'final');assert(await at(page,'close').isDisabled());
 const pick=async(q,v)=>{if(q.ev){if(await at(page,'unshut','[data-q="'+q.id+'"]').count())await at(page,'unshut','[data-q="'+q.id+'"]').click();await at(page,'ans','[data-q="'+q.id+'"]'+id(v)).click();}else await at(page,'ans','[data-q="'+q.id+'"][data-v="'+v+'"]').click();};
 const wrong=Object.keys(c.final.wrong)[0];
 for(const q of c.final.qs)await pick(q,q.id==='who'?wrong:q.ev?q.ev[0]:q.answer);
 await fits(page,'last report');await pic(page,c.id+'-final');await at(page,'close').click();
 const said=await page.locator(root+'.dt-say-line').innerText();assert(said.includes('對了 4 題')&&said.includes(c.final.wrong[wrong]),said);
 await pick(c.final.qs[0],c.final.qs[0].answer);await at(page,'close').click();
 await page.locator(root+'.dt-end').waitFor();await fits(page,'ending');await pic(page,c.id+'-end');
 const r=await record(page,c);assert(r.solved&&r.bDone&&r.gStars>=1);assert((await page.locator(root+'.dt-end').innerText()).includes(c.end.at(-1)[0]));
}
async function begin(page,c,hard=false){await page.locator(root+'[data-big="'+c.id+'"]').first().click();await at(page,'start').first().waitFor();await fits(page,'intro');await pic(page,c.id+'-intro');await at(page,'start','[data-hard="'+(hard?1:'')+'"]').click();await at(page,'tab').first().waitFor();}
async function whole(page,c,o={}){
 await begin(page,c);const done=new Set();
 for(let i=0;i<90;i++){
  if(i===9){await enter(page);assert.equal(await at(page,'tab').count()+await at(page,'read').count()>0,true,'a reload carries on in the same case');}
  if(await step(page,c,done,o)==='final')break;
 }
 if(shots){await tab(page,'file');await pic(page,c.id+'-file');}
 await finish(page,c);
}
const jobs={
 async phone(){const {context,page}=await open(phone);assert.equal(await page.locator('.bg-tile').count(),3);assert.equal(await page.locator('.dt-tile[data-desk]').count(),DETECTIVE_CASES.length,'the small cases are still there');await pic(page,'lobby');
  await whole(page,BIG_CASES[0],{wrong:true});await at(page,'exit').last().click();await page.locator('.bg-tile').first().waitFor();assert.match(await page.locator('.bg-tile').first().innerText(),/已破案/);
  // a finished case can be read again and started again without losing the best result
  await page.locator('[data-big="saltmarsh"]').first().click();await at(page,'restart').click();await at(page,'start').first().waitFor();const r=await record(page,BIG_CASES[0]);assert(r.solved&&r.gStars>=1);await context.close();console.log('ok   '+target+' phone: '+BIG_CASES[0].title+', with every kind of mistake');},
 async second(){const {context,page}=await open(phone);await whole(page,BIG_CASES[1]);await context.close();console.log('ok   '+target+' phone: '+BIG_CASES[1].title);},
 async third(){const {context,page}=await open({viewport:{width:820,height:1180},hasTouch:true});await whole(page,BIG_CASES[2]);await context.close();console.log('ok   '+target+' tablet: '+BIG_CASES[2].title);},
 // The hint button on its own leads somewhere: three presses name the exact thing to do.
 async hints(){const {context,page}=await open(phone),c=BIG_CASES[2];await begin(page,c);const done=new Set();
  for(let i=0;i<90;i++){
   if(!await at(page,'read').count()){const lead=nextLead(c,(await record(page,c)).bGot);if(lead.kind==='final')break;if(i%4===0)for(const text of lead.steps){await at(page,'hint').click();assert((await page.locator('.bg-lead p').innerText()).includes(text.slice(0,12)),lead.key+': '+text);}}
   if(await step(page,c,done)==='final')break;
  }
  assert((await record(page,c)).bHints>5);await context.close();console.log('ok   '+target+' hints name the next thing to do');},
 async narrow(){const {context,page}=await open({viewport:{width:320,height:568},hasTouch:true,isMobile:target!=='webkit'}),c=BIG_CASES[0];await begin(page,c);await at(page,'zh').click();const done=new Set();for(let i=0;i<22;i++)await step(page,c,done);await context.close();console.log('ok   '+target+' 320 wide, Chinese on');},
 async hard(){const {context,page}=await open(phone),c=BIG_CASES[1];await begin(page,c,true);assert.equal(await at(page,'hint').count(),0);await at(page,'place',id('owner')).click();assert.doesNotMatch(await page.locator('.dt-main').innerText(),/還有 \d/);
  // A sentence is read by its own voice, from a file.
  const asked=[];page.on('request',r=>{if(r.url().includes('/neural-audio/'))asked.push(r.url());});await tab(page,'talk');await at(page,'who',id('gus')).click();await at(page,'ask').first().click();await page.locator(root+'.dt-them [data-bg="say"]').first().click();await page.waitForTimeout(800);assert(asked.some(u=>u.includes('/lines/us/')),'the answer has its own recording: '+asked);
  await tab(page,'final');assert.match(await page.locator('.dt-main').innerText(),/證據還不夠/);await context.close();console.log('ok   '+target+' hard mode gives nothing away; people have voices');}
};
const run=[...parts,...(parts.includes('phone')?['second','third']:[])];
try{await Promise.all(run.map(async k=>{try{await jobs[k]();}catch(e){e.message='['+k+'] '+e.message;throw e;}}));}finally{await browser.close();}
assert.deepEqual(errors,[],'page errors');
console.log('Big detective cases in '+target+': PASS');

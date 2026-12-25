// Plays every guided case from the first tap to the last, by tapping what a person would tap.
// Usage: serve the repository on :8765, then `node scripts/detective-smoke.mjs` (optional: ECU_ENGINE=webkit, PARTS=phone,tablet,narrow).
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {DETECTIVE_CASES,ORIGINAL_EXTRA} from '../js/detective-cases.js';
import {fromOriginal} from '../js/detective-play.js';
import {cases} from '../js/original-cases.js';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium',shots=process.env.SHOTS,parts=(process.env.PARTS||'phone,tablet,narrow').split(',');
const engine=target==='webkit'?webkit:chromium,{defaultBrowserType,...phone}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const dir='ecu-integration-diagnostics';await mkdir(dir,{recursive:true});
const browser=await engine.launch({headless:true});
const errors=[];
async function open(options){
 const context=await browser.newContext(options),page=await context.newPage();page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
 await page.goto(base+'#/mystery',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
 await page.locator('[data-desk]').first().waitFor();
 return {context,page};
}
async function play(page,c,root,{peek=false}={}){
 const dt=(k,extra='')=>root.locator('[data-dt="'+k+'"]'+extra),i=n=>'[data-i="'+n+'"]';
 const fits=async at=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),c.title+' '+at+' overflows');
 const shot=async at=>{if(shots)await page.screenshot({path:shots+'/'+c.id+'-'+at+'.png',fullPage:true});};
 await dt('start').waitFor();await fits('intro');await shot('intro');await dt('start').click();
 for(const [n,s] of c.steps.entries()){
  const at=n+' '+s.type;await root.locator('.dt-path .is-now').waitFor();
  assert.equal(await root.locator('.dt-path .is-done').count(),n,at);assert.equal(await dt('next').count(),0,at+': not finished yet');
  if(peek){ // Wrong answers explain themselves, a hint is always there, and asking for the answer always works.
   if(s.type==='files')for(let j=0;j<4;j++)await dt('file').first().click();
   else{assert.equal(await dt('hint').count(),1,at);await dt('hint').click();assert((await root.locator('.dt-say-line').textContent()).trim(),at+' hint');}
  }else if(s.type==='search'){for(const j of s.find.keys())await dt('spot',i(j)).click();}
  else if(s.type==='files')for(let j=0;j<4;j++)await dt('file',i(j)).click();
  else if(s.type==='talk'){for(const j of s.qa.keys())await dt('ask',i(j)).click();await dt('check',i(s.check.answer)).click();}
  else if(s.type==='order')for(const j of s.items.keys())await dt('order',i(j)).click();
  else if(s.type==='lie')await dt('lie',i(s.wrong)).click();
  else if(s.type==='listen')for(const q of s.qs)await dt('heard',i(q.answer)).click();
  else if(s.type==='match')for(const [j,a] of s.answer.entries())await dt('match',i(j)+'[data-j="'+a+'"]').click();
  else if(s.type==='code')for(const d of s.answer)await dt('key','[data-key="'+d+'"]').click();
  else if(s.type==='accuse'){await dt('accuse',i(s.culprit)).click();await dt('proof',i(s.proofs.indexOf(s.proof))).click();}
  else if(s.type==='report')for(const w of s.answers)await root.locator('[data-dt="word"]:not([disabled])').filter({hasText:new RegExp('^'+w+'$')}).click();
  else if(s.type==='pair')for(const j of s.support)await dt('pair',i(j)).click();
  else if(s.type==='pick')await dt('pick',i(s.answer)).click();
  if(peek&&!await dt('next').count()){
   for(let k=0;k<20&&!await dt('giveup').count();k++){ // keep answering wrongly
    if(await dt('next').count())break;
    if(s.type==='search')break;
    if(s.type==='talk'&&await dt('ask').count()){await dt('ask').first().click();continue;}
    if(s.type==='order')await dt('order',i(s.items.length-1)).click();
    else if(s.type==='code')for(const d of '0000')await dt('key','[data-key="'+d+'"]').click();
    else if(s.type==='match')for(const j of s.answer.keys()){if(await dt('next').count())break;await dt('match',i(j)+'[data-j="'+((s.answer[j]+1)%3)+'"]').click();}
    else if(s.type==='report'){const w=root.locator('[data-dt="word"]:not([disabled])');if(await w.count())await w.first().click();}
    else if(s.type==='pair'){const wrong=[0,1,2,3].filter(j=>!s.support.includes(j));for(const j of wrong)await dt('pair',i(j)).click();}
    else{const any=root.locator('.dt-options .dt-option:not([disabled]),.dt-suspect:not([disabled])');await any.last().click();}
   }
   if(s.type==='search')for(const j of s.find.keys())await dt('spot',i(j)).click();
   if(!await dt('next').count())await dt('giveup').click();
  }
  await dt('next').waitFor();await fits(at);await shot(at.replace(' ','-'));await dt('next').click();
 }
 await root.getByRole('heading',{name:'破案了！'}).waitFor();await fits('ending');await shot('ending');
 return (await root.locator('.dt-stars').getAttribute('aria-label'))[0];
}
const saved=(page,key)=>page.evaluate(k=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}')[k],key);
try{
 if(parts.includes('phone')){const {context,page}=await open(phone),desk=page.locator('#detectiveDesk');
  if(shots)await page.screenshot({path:shots+'/hub-phone.png',fullPage:true});
  await desk.locator('.dt-lead [data-desk="who-ate-the-cake"]').click(); // the big button starts the beginner's case
  assert(!await page.locator('#mysteryRegions').isVisible(),'Only the case is on screen');
  assert.equal(await play(page,DETECTIVE_CASES[0],desk),'3');
  await desk.locator('[data-dt="add"]').first().click();await desk.getByText('已加入',{exact:true}).waitFor();
  await desk.locator('[data-dt="nextcase"]').click();
  // Leaving in the middle keeps the place, also after a reload.
  await desk.locator('[data-dt="start"]').click();await desk.locator('[data-dt="spot"][data-i="0"]').click();
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
  await desk.locator('.dt-spot.is-found').waitFor();assert.equal(await desk.locator('.dt-spot.is-found').count(),1);
  await desk.locator('[data-dt="zh"]').click();assert(await desk.locator('.dt-zh').count()>2);
  await desk.locator('[data-dt="exit"]').click();await page.locator('#mysteryRegions').waitFor();
  await desk.getByText('進行中',{exact:false}).first().waitFor();
  for(const c of DETECTIVE_CASES.slice(1)){
   await desk.locator('.dt-tile[data-desk="'+c.id+'"]').click();
   if(!await desk.locator('[data-dt="start"]').count()){for(const j of c.steps[0].find.keys())await desk.locator('[data-dt="spot"][data-i="'+j+'"]').click();await page.evaluate(k=>{const d=JSON.parse(localStorage.ecu_studio_v1);d[k].gStep=-1;d[k].gFound=[];localStorage.ecu_studio_v1=JSON.stringify(d);},'detective:'+c.id);await desk.locator('[data-dt="exit"]').click();await desk.locator('.dt-tile[data-desk="'+c.id+'"]').click();}
   assert.equal(await play(page,c,desk),'3',c.title);await desk.locator('[data-dt="exit"]').first().click();
  }
  assert.equal(await desk.getByText('已破案').count(),DETECTIVE_CASES.length);
  await context.close();}
 if(parts.includes('tablet')){const {context,page}=await open({viewport:{width:1180,height:820},hasTouch:true}),desk=page.locator('#detectiveDesk');
  for(const c of DETECTIVE_CASES){await desk.locator('.dt-tile[data-desk="'+c.id+'"]').click();const stars=await play(page,c,desk,{peek:true});assert(Number(stars)<3,c.title+': hints cost stars');await desk.locator('[data-dt="exit"]').first().click();}
  // The twelve older cases: earlier records survive, and each one still opens from its own list.
  await page.evaluate(()=>{const d=JSON.parse(localStorage.ecu_studio_v1);d['astral-case:0']={read:[0,1],pins:[2],order:[],solved:false,note:'my old note'};localStorage.ecu_studio_v1=JSON.stringify(d);});
  for(const region of ['uk','us']){
   await page.locator('[data-mystery-region="'+region+'"]').click();const root=page.locator('#originalCases-'+region);
   await root.locator('.mystery-original-card').first().waitFor();
   if(shots)await page.screenshot({path:shots+'/region-'+region+'.png',fullPage:true});
   for(const [n,row] of cases.entries()){
    const card=root.locator('.mystery-original-card').filter({hasText:row[0]});if(!await card.count())continue;
    await card.click();const c=fromOriginal(row,ORIGINAL_EXTRA[n],n,region);
    const peek=n%4===1,stars=Number(await play(page,c,root,{peek}));assert(peek?stars<3:stars===3,c.title);
    if(n===0)assert.equal(await root.locator('[data-dt-note]').inputValue(),'my old note');
    assert.equal((await saved(page,'astral-case:'+n)).solved,true);
    await root.locator('[data-dt="exit"]').first().click();
   }
   await page.locator('[data-mystery-panel="'+region+'"] [data-mystery-lobby]').click();
  }
  assert.deepEqual((await saved(page,'astral-case:0')).pins,[2]);
  // The two series cases can be finished by following "next".
  await page.locator('[data-mystery-region="uk"]').click();await page.locator('[data-open-lesson="crown-ep01"]').click();
  await page.locator('.case-next').waitFor();
  const tab=await page.locator('.mystery-tabs .selected').evaluate(n=>{const s=getComputedStyle(n);return [s.color,s.backgroundColor];});assert.notEqual(tab[0],tab[1]);
  assert.equal(tab[1],'rgb(23, 63, 49)','The current tab is readable');
  if(shots)await page.screenshot({path:shots+'/series.png',fullPage:true});
  const act=(k,n)=>page.locator('.mystery-workspace [data-mystery-action="'+k+'"][data-mystery-index="'+n+'"]').first();
  for(const n of [0,1,2,3])await act('inspect',n).click();
  await page.locator('#case-code').fill('1954');await act('unlock',0).click();
  for(let k=0;k<6&&(await page.locator('.case-next').textContent()).includes('釘上');k++){
   const jump=page.locator('.case-next button');if(await jump.count())await jump.click();
   await page.locator('.case-note [data-mystery-action="pin"]').click();
  }
  await page.locator('.case-next button').click();await act('link',0).click();await act('link',1).click();await act('compare',0).click();
  await page.locator('.case-next button').click();for(const n of [0,1,2,3])await act('order',n).click();
  await page.locator('.case-next button').click();await act('verdict',1).click();
  await page.getByText('本集調查完成',{exact:false}).waitFor();assert.equal(await page.locator('.case-next').count(),0);
  await context.close();}
 if(parts.includes('narrow')){const {context,page}=await open({viewport:{width:320,height:640}});await page.locator('.dt-lead [data-desk]').click();await play(page,DETECTIVE_CASES[0],page.locator('#detectiveDesk'));await context.close();}
 assert.deepEqual(errors,[]);
 console.log('Detective bureau ('+target+', '+parts+'): '+DETECTIVE_CASES.length+' new and '+cases.length+' retold cases available; played to the end with hints, answers, saves and the series case: PASS');
}catch(e){for(const c of browser.contexts())for(const p of c.pages())await p.screenshot({path:dir+'/detective-error-'+target+'.png',fullPage:true}).catch(()=>{});console.error(errors);throw e;}
finally{await browser.close();}

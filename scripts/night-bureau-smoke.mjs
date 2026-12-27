// Plays all five nights the way a person does, on a phone, then the sixth one.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {NIGHT_CASES as C} from '../js/night-cases.js';
const base=(process.env.SITE_URL||'http://127.0.0.1:8765/').replace(/\/$/,''),shots=process.env.NIGHT_SHOTS,width=Number(process.env.NIGHT_WIDTH)||0;
if(shots)mkdirSync(shots,{recursive:true});
const {defaultBrowserType,...phone}=devices[process.env.ECU_ENGINE==='webkit'?'iPhone 15':'Pixel 7'],browser=await (process.env.ECU_ENGINE==='webkit'?webkit:chromium).launch();
const context=await browser.newContext({...phone,...(width?{viewport:{width,height:800}}:{}),serviceWorkers:'block'}),page=await context.newPage(),errors=[];
page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
const B=(k,more='')=>page.locator('#nightBureau [data-nb="'+k+'"]'+more).first(),tap=async(k,more)=>B(k,more).click();
const wide=async at=>{const n=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(n<=1,at+' is '+n+'px too wide');};
const shot=async n=>{await wide(n);if(shots){await page.waitForTimeout(350);await page.screenshot({path:shots+'/'+n+'.png',fullPage:true});}};
const state=id=>page.evaluate(id=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}')['night:'+id],id);
await page.goto(base+'/#/grammar');await page.waitForFunction(()=>window.ecuAppReady===true);
await page.click('[data-academy-mode="stories"]');await page.waitForSelector('.nb-hero');await shot('00-lobby');
assert.equal(await B('sixth').isDisabled(),true);
for(const [n,c] of C.entries()){
 const s=async x=>shot((n+1)+'-'+x);
 await tap('open','[data-id="'+c.id+'"]');await s('a-brief');await tap('start');
 await s('b-open');for(const _ of c.open)await tap('talknext');
 if(n===0){await tap('spot','[data-i="'+(c.find.length-1)+'"]');assert.equal((await state(c.id)).found.length,0,'the wrong object is not collected');await tap('decor');await s('c-dark');}
 if(n===1){await tap('hint');assert.equal((await state(c.id)).hints,1);}
 for(const [i,f] of c.find.entries()){await tap('spot','[data-i="'+i+'"]');assert.equal((await state(c.id)).found.length,i+1,c.id+' '+f.k);}
 await s('d-found');
 if(n===2){await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);if(!await page.locator('.nb').count())await page.click('[data-academy-mode="stories"]');await page.waitForSelector('.nb');assert.equal((await state(c.id)).step,1,'a reload keeps the place');}
 await tap('next');
 for(const t of c.talks){
  const i=t.lie;
  if(n===0){const wrong=(i+1)%t.lines.length;await tap('line','[data-i="'+wrong+'"]');await tap('ev','[data-k="'+t.proof+'"]');await tap('object');assert.ok(await page.locator('.nb-reply.is-bad').count());await tap('ev','[data-k="'+t.proof+'"]');}
  await tap('line','[data-i="'+i+'"]');await tap('ev','[data-k="'+t.proof+'"]');await s('e-talk');await tap('object');await s('f-caught');await tap('next');
 }
 const p=c.puzzle;
 for(const [ri,r] of p.rounds.entries()){
  if(p.type==='clock'){const [h,m]=r.at.split(':').map(Number);let d=h*60+m-(await page.locator('.nb-time').innerText()).split(' ')[0].split(':').reduce((a,b)=>a*60+Number(b),0);while(d){const k=Math.abs(d)>=15?15:5;await tap('tick','[data-i="'+Math.sign(d)*k+'"]');d-=Math.sign(d)*k;}if(!ri)await s('g-puzzle');await tap('check');}
  if(p.type==='strips'){await s('g-puzzle');for(let i=0;i<r.lines.length;i++)await tap('strip','[data-i="'+i+'"]');await tap('check');}
  if(p.type==='brew'){await s('g-puzzle');await tap('brew','[data-i="'+r.a+'"]');}
  if(p.type==='cipher'){for(let i=0;i<r.shift;i++)await tap('turn','[data-i="1"]');await s('g-puzzle');await tap('brew','[data-i="'+r.a+'"]');}
  if(p.type==='map'){for(const name of r.people){await tap('person','[data-k="'+name+'"]');await tap('room','[data-i="'+r.at[name]+'"]');}await s('g-puzzle');await tap('check');}
  await page.locator('.nb-reply.is-good').waitFor();await tap(ri===p.rounds.length-1?'next':'round');
 }
 for(const [i,x] of c.sort.entries()){if(!i)await s('h-sort');await tap('verdict','[data-i="'+x[2]+'"]');await tap(i===c.sort.length-1?'next':'round');}
 const {CASES}=await import('../js/interactive-stories.js'),qs=CASES.find(x=>x.id===c.id).qs;
 for(const [i,q] of qs.entries()){if(!i)await s('i-exam');await tap('exam','[data-i="'+q.answer+'"]');await tap(i===qs.length-1?'next':'round');}
 for(const _ of c.close)await tap('talknext');
 const end=await state(c.id);assert.equal(end.done,true,c.id);assert.equal(end.rank,n===0?'A':'S',c.id+' '+JSON.stringify(end));
 assert.equal(await page.evaluate(id=>JSON.parse(localStorage.ecu_studio_v1)['interactive-case:'+id].done,c.id),true);
 await tap('add');await s('j-end');await tap('leave');
}
await shot('90-lobby-done');await tap('sixth');while(await B('six-next').count())await tap('six-next');await shot('91-pieces');
await tap('six','[data-i="4"]');assert.ok(await page.locator('.nb-reply.is-bad').count());for(let i=0;i<5;i++)await tap('six','[data-i="'+i+'"]');
await tap('zh');await shot('92-letter');await tap('leave');
await tap('open','[data-id="midnight"]');await tap('start','[data-hard="1"]');await tap('talknext');assert.equal((await state('midnight')).rank,'A','a new run keeps the best rank');
assert.deepEqual(errors,[]);await browser.close();console.log('Night Bureau: five nights and the sixth one played on a simulated phone.');

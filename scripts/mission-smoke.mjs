// Plays the Story Quests on a phone the way a person does. QUESTS=cafe,flat picks some of them.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
const {MISSIONS}=await import('../js/missions.js');
const base=(process.env.SITE_URL||'http://127.0.0.1:8765/').replace(/\/$/,''),shots=process.env.QUEST_SHOTS,width=Number(process.env.QUEST_WIDTH)||0,only=process.env.QUESTS?.split(',');if(shots)mkdirSync(shots,{recursive:true});
const {defaultBrowserType,...phone}=devices[process.env.ECU_ENGINE==='webkit'?'iPhone 15':'Pixel 7'],browser=await (process.env.ECU_ENGINE==='webkit'?webkit:chromium).launch();
const context=await browser.newContext({...(width>700?{}:phone),...(width?{viewport:{width,height:width>700?900:760}}:{}),serviceWorkers:'block'}),page=await context.newPage(),errors=[],heard=new Set();
page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});page.on('request',r=>{const m=/lines\/(gb|us)\/(\w+)\.mp3/.exec(r.url());if(m)heard.add(m[0]);});
const shot=async n=>{const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(over<=1,n+' is '+over+'px too wide');if(shots){await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(450);await page.screenshot({path:shots+'/'+n+'.png',fullPage:true});}};
const log=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_story_missions_v1')||'{}')),profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_game_v1')||'{}'));
const tap=s=>page.locator(s).first().click(),act=(i,more='')=>tap('[data-mq="act"][data-i="'+i+'"]'+more),at=()=>page.locator('.ms-box').getAttribute('data-beat').then(x=>x===null?-1:Number(x));
const load=async()=>{await page.waitForFunction(()=>window.ecuAppReady===true);await page.waitForSelector('.ms-hall');};
// Old records from the first version must survive.
await page.addInitScript(()=>{if(!localStorage.getItem('ecu_story_missions_v1'))localStorage.setItem('ecu_story_missions_v1',JSON.stringify({cafe:{completed:true,score:3,total:3,output:'Kept from before.'}}));});
await page.goto(base+'/#/missions');await load();assert.equal(await page.locator('.ms-card').count(),6);await shot('hall');
async function small(q,right){
 if(q.kind==='type'){await page.fill('[data-ch-form] input',right?q.word:'zzzz');await tap('[data-ch-form] button');}
 else if(q.kind==='order'){const a=q.parts.map((_,i)=>i);if(!right)a.reverse();for(const i of a)await tap('[data-ch="tile"][data-i="'+i+'"]');await tap('[data-ch="send"]');}
 else await tap('[data-ch="pick"][data-i="'+(right?q.answer:(q.answer+1)%(q.options||q.parts).length)+'"]');
}
let games=0;const seen=new Set();
async function play(m,{bad=false,pics=false}={}){
 await tap('[data-mq="open"][data-id="'+m.id+'"]');await page.waitForSelector('.ms-box');let guard=0,reloaded=false,quick=false;
 for(let n;(n=await at())>=0;){
  assert.ok(guard++<60,m.id);const b=m.beats[n],kind=b.kind==='q'?b.q.kind:b.kind||'talk',first=!seen.has(kind);seen.add(kind);
  if(pics&&first)await shot(m.id+'-'+n+'-'+kind);
  if(!b.kind&&!quick){quick=true;await tap('.ms-box [data-mq="hear"]');}
  if(b.kind==='say'){const i=bad&&b.options.some(x=>x.good===0)?b.options.findIndex(x=>x.good===0):b.options.findIndex(x=>x.good===2);await act(i);assert.equal(await page.locator('.ms-line.is-me p').innerText(),b.options[i].en);if(!bad&&!reloaded&&n>4){reloaded=true;const was=(await log())[m.id].run;await page.reload();await load();await tap('[data-mq="open"][data-id="'+m.id+'"]');assert.equal(await at(),n);assert.deepEqual((await log())[m.id].run.m,was.m);assert.ok(await page.locator('.ms-why').count());}}
  if(b.kind==='hear'){if(first){await tap('[data-mq="slow"]');assert.equal(await page.locator('.ms-box').getByText(b.text).count(),0,'the answer is on the page');await act((b.answer+1)%3);assert.ok(await page.locator('.ms-why.is-bad').count());}await act(b.answer);}
  if(b.kind==='read'){if(first)await act(b.answer[0]+'.'+(b.answer[1]?b.answer[1]-1:1));await act(b.answer.join('.'));}
  if(b.kind==='plan'){if(first){for(const [k,r] of b.rows.entries())await act((r[2]+1)%r[1].length,'[data-row="'+k+'"]');await tap('[data-mq="check"]');assert.match(await page.locator('.ms-why').innerText(),/對了 0 格/);}for(const [k,r] of b.rows.entries())await act(r[2],'[data-row="'+k+'"]');await tap('[data-mq="check"]');}
  if(b.kind==='line'){await act(b.events.length-1);assert.ok(await page.locator('.ms-why.is-bad').count());for(let i=0;i<b.events.length;i++)await act(i);}
  if(b.kind==='look'){for(let i=0;i<b.spots.length;i++)await tap('.ms-spot[data-i="'+i+'"]');if(pics)await shot(m.id+'-'+n+'-looked');}
  if(b.kind==='ask'){const need=[];for(const p of m.beats)if(p.kind==='press'){const i=b.list.findIndex(x=>p.clues.includes(x[2]));if(i>=0&&!need.includes(i))need.push(i);}for(let i=0;need.length<b.limit;i++)if(!need.includes(i))need.push(i);for(const i of need.slice(0,b.limit))await act(i);}
  if(b.kind==='press'){if(bad)await act('pass');else{const have=(await log())[m.id].run.clues;if(first&&have.some(c=>!b.clues.includes(c))){await act(have.find(c=>!b.clues.includes(c)));assert.ok(await page.locator('.ms-why.is-bad').count());}await act(b.clues.find(c=>have.includes(c)));if(pics&&first)await shot(m.id+'-'+n+'-pressed');}}
  if(b.q){if(first){await small(b.q,false);assert.ok(await page.locator('.ms-why.is-bad').count());await tap('[data-mq="retry"]');await tap('[data-mq="hint"]');if(b.q.kind==='order')for(let k=await page.locator('[data-ch="untile"]').count();k--;)await tap('[data-ch="untile"]');}await small(b.q,true);}
  if(b.kind&&b.kind!=='look'&&b.kind!=='ask')assert.ok(await page.locator(bad?'.ms-why':'.ms-why.is-good').count(),m.id+' '+n);
  if(pics&&b.kind==='say'&&first)await shot(m.id+'-'+n+'-answered');
  await tap('[data-mq="next"]');
 }
 await page.waitForSelector('.ms-end');games++;
}
const list=MISSIONS.filter(m=>!only||only.includes(m.id));let xp=0;
for(const m of list){
 await play(m,{pics:!!shots});const v=(await log())[m.id],e=m.endings.find(x=>x.id===v.last);assert.equal(v.run,null);assert.ok(v.stars>=2,m.id+' '+v.last);assert.equal(await page.locator('.ms-end h2').innerText(),e.title);xp+=60;assert.equal((await profile()).xp,xp);
 if(m.id==='cafe')assert.equal(await page.inputValue('#missionOutput'),'Kept from before.');
 await page.fill('#missionOutput',m.output.model);assert.equal(await page.locator('.ms-must .on').count(),m.output.must.length);await tap('[data-mq="zh"]');assert.equal(await page.inputValue('#missionOutput'),m.output.model);await tap('[data-mq="zh"]');await tap('[data-mq="save"]');assert.equal((await log())[m.id].output,m.output.model);
 await tap('[data-mq="word"]');assert.ok(await page.locator('[data-mq="word"]:disabled').count());await shot(m.id+'-end');await tap('.ms-after [data-mq="hall"]');await page.waitForSelector('.ms-hall');
 assert.match(await page.locator('[data-id="'+m.id+'"]').innerText(),/結局 1／/);
}
// A careless player gets somewhere else, is shown better lines, and is paid the smaller amount.
await play(list[0],{bad:true});const w=(await log())[list[0].id];assert.equal(w.endings.length,2);assert.equal(w.output,list[0].output.model);assert.equal((await profile()).xp,xp+20);assert.ok(await page.locator('.ms-review li').count()>3);await shot('careless-end');
assert.ok(heard.size>10,'only '+heard.size+' lines were played');assert.deepEqual(errors,[]);await browser.close();console.log('Story Quests: '+games+' games played on a simulated '+(width>700?'computer':'phone')+', '+heard.size+' voice files loaded.');

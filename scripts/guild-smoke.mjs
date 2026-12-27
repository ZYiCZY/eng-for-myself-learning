// Walks through the guild the way a person does, on a phone: the hall, the daily board, one place, both older battles, and the Endless Stair.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {EVENTS} from '../js/dungeon-data.js';
import {QUESTS} from '../js/place-quests.js';
const base=(process.env.SITE_URL||'http://127.0.0.1:8765/').replace(/\/$/,''),shots=process.env.GUILD_SHOTS,width=Number(process.env.GUILD_WIDTH)||0,rooms=Number(process.env.GUILD_ROOMS)||7;
if(shots)mkdirSync(shots,{recursive:true});
const {defaultBrowserType,...phone}=devices[process.env.ECU_ENGINE==='webkit'?'iPhone 15':'Pixel 7'],browser=await (process.env.ECU_ENGINE==='webkit'?webkit:chromium).launch();
const context=await browser.newContext({...phone,...(width?{viewport:{width,height:800}}:{}),serviceWorkers:'block'}),page=await context.newPage(),errors=[],seen=new Set();
page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
const shot=async n=>{const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(over<=1,n+' is '+over+'px too wide');if(shots&&!seen.has(n)){seen.add(n);await page.waitForTimeout(450);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:shots+'/'+n+'.png',fullPage:true});}};
const log=k=>page.evaluate(k=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}')[k],k),profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_game_v1')||'{}'));
const click=s=>page.locator(s).first().click();
async function answer(q,u,right=true){
 if(q.kind==='type'){await page.fill('[data-ch-form] input',right?q.word:'zzzz');await click('[data-ch-form] button');}
 else if(q.kind==='order'){const left=[...q.parts.keys()].filter(i=>!u.order.includes(i));if(!right)left.reverse();for(const i of left)await click('[data-ch="tile"][data-i="'+i+'"]');await click('[data-ch="send"]');}
 else{const n=(q.options||q.parts).length;await click('[data-ch="pick"][data-i="'+(right?q.answer:(q.answer+1)%n)+'"]');}
}
await page.goto(base+'/#/game');await page.waitForFunction(()=>window.ecuAppReady===true);
await page.waitForSelector('.gh-hall');await shot('hall');
assert.equal(await page.locator('.gh-note').count(),3);assert.equal(await page.locator('[data-guild-claim]:enabled').count(),0);
// One place: every step, with one mistake on the way.
await click('[data-guild-tab="map"]');await click('[data-travel-place="great-hall"]');await page.waitForSelector('.pq');let slipped=false;
for(const b of QUESTS['great-hall'].beats){
 if(b.q){await shot('place-'+b.q.kind);if(!slipped){slipped=true;await answer(b.q,{order:[]},false);await click('[data-pq="retry"]');}await answer(b.q,{order:[]});}
 await click('[data-pq="next"]');
}
assert.deepEqual([(await log('place-quest:great-hall')).stars,(await log('place-quest:great-hall')).slips],[2,1]);assert.equal((await profile()).xp,40);await shot('place-done');
await click('[data-world-answer="1"]');assert.equal((await profile()).xp,65,'the older quick question still pays');
// The two older battles keep their rules, with a moving picture on top.
await click('[data-guild-tab="map"]');await click('[data-guild-tab="home"]');await click('.gh-cards [data-guild-tab="raid"]');await click('[data-expedition-start="chronos"]');await page.waitForSelector('.bs');await click('.skill-option');await page.waitForSelector('.bs.is-hit,.bs.is-hurt');await shot('raid');
await click('[data-expedition-exit]');await click('[data-guild-tab="home"]');await click('.gh-cards [data-guild-tab="classic"]');await click('[data-act="startBattle"]');await page.waitForSelector('.bs');await click('[data-battle-option="0"]');await click('[data-act="battleAttack"]');await page.waitForSelector('.bs.is-hit,.bs.is-hurt');await shot('classic');
await click('[data-act="exitBattle"]');await click('[data-guild-tab="home"]');
// The Endless Stair.
await click('.gh-cards [data-guild-tab="dungeon"]');await page.waitForSelector('.gd-level');assert.equal(await page.locator('.gd-level:disabled').count(),1);await shot('stair');await click('[data-gd="start"][data-i="0"]');await shot('stair-map');
let turns=0,missed=false,reloaded=false;
for(let guard=0;guard<400;guard++){
 const s=await log('guild:dungeon'),r=s.room;if(s.over||s.rooms>=rooms)break;
 if(!r){await click('.gd-node.is-open');continue;}
 if(r.stage==='choose'){await shot('fight-'+r.type);if(turns===2)await click('[data-gd="help"]:enabled');await click('[data-gd="move"]');turns++;continue;}
 if(r.stage==='ask'){
  await shot('ask-'+r.q.kind);
  if(!reloaded){reloaded=true;await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);await click('.gh-go [data-guild-tab="dungeon"]');if(await page.locator('[data-gd="resume"]').count())await click('[data-gd="resume"]');assert.equal((await log('guild:dungeon')).room.q.id,r.q.id,'the same question is waiting after a reload');}
  const right=missed;missed=true;await answer(r.q,r.u,right);await page.waitForSelector('.gd-result');assert.equal((await log('guild:dungeon')).room.last.ok,right,r.q.id);await shot(right?'hit':'miss');continue;
 }
 if(r.stage==='result'){await click('[data-gd="turn"]');continue;}
 await shot('room-'+r.type);
 if(r.type==='event'&&r.chose<0){const e=EVENTS.find(x=>x.id===r.id),i=e.choices.findIndex(c=>c[2]);await click('[data-gd="decide"][data-i="'+i+'"]');await shot('event-after');}
 else if(r.type==='camp'&&!r.done){await click('[data-gd="study"]:enabled, [data-gd="rest"]');const c=(await log('guild:dungeon')).room;if(c.q&&!c.graded){await answer(c.q,c.u);}}
 else if(['treasure','spoils'].includes(r.type)&&r.relics.length&&!r.took)await click('[data-gd="take"]');
 else await click('[data-gd="leave"]');
}
const s=await log('guild:dungeon');assert.ok(s.rooms>=Math.min(rooms,7)||s.over,'only '+s.rooms+' rooms');
await click('[data-gd="pause"]');await click('[data-gd="ask"]');await click('[data-gd="drop"]');await page.waitForSelector('.gd-over');await shot('over');
const p=await profile();assert.ok(p.xp>65+s.rooms*8-1);await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);assert.equal((await profile()).xp,p.xp,'the reward is paid once');
// A finished bounty can be claimed.
const day=await log('guild:today');assert.ok(day.count.right>5&&day.count.win>=1&&day.count.room>=1&&day.count.place===1,JSON.stringify(day));
await page.evaluate(()=>{const a=JSON.parse(localStorage.ecu_studio_v1);for(const k of ['right','combo','order','listen','type','error','room','win','place','case'])a['guild:today'].count[k]=99;localStorage.ecu_studio_v1=JSON.stringify(a);});
await click('.gh-cards [data-guild-tab="forge"]');await click('[data-guild-tab="home"]');await click('[data-guild-claim]:enabled');assert.equal((await log('guild:today')).claimed.length,1);assert.ok((await profile()).gold>p.gold);await shot('board');
assert.deepEqual(errors,[]);await browser.close();console.log('Guild: hall, board, place, battles and '+s.rooms+' rooms of the stair played on a simulated phone.');

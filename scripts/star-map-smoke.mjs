// Finds all nine stars on a phone, the way a person does: map, picture, three things to look at, one mistake, a reload, the ending.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {CHAPTERS,PROLOGUE} from '../js/map-story.js';
const base=(process.env.SITE_URL||'http://127.0.0.1:8765/').replace(/\/$/,''),shots=process.env.STAR_SHOTS,width=Number(process.env.STAR_WIDTH)||0;if(shots)mkdirSync(shots,{recursive:true});
const {defaultBrowserType,...phone}=devices[process.env.ECU_ENGINE==='webkit'?'iPhone 15':'Pixel 7'],browser=await (process.env.ECU_ENGINE==='webkit'?webkit:chromium).launch();
const context=await browser.newContext({...phone,...(width?{viewport:{width,height:800}}:{}),serviceWorkers:'block'}),page=await context.newPage(),errors=[],voices=new Set();
page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});page.on('request',r=>{const m=/characters\/([a-z]+)-map-/.exec(r.url());if(m)voices.add(m[1]);});
const shot=async n=>{const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(over<=1,n+' is '+over+'px too wide');if(shots){await page.waitForTimeout(500);await page.screenshot({path:shots+'/'+n+'.png',fullPage:true});}};
const click=s=>page.locator(s).first().click(),log=k=>page.evaluate(k=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}')[k],k),profile=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_game_v1')||'{}'));
async function answer(q,right=true){
 if(q.kind==='type'){await page.fill('[data-ch-form] input',right?q.word:'zzzz');await click('[data-ch-form] button');}
 else if(q.kind==='order'){const a=q.parts.map((_,i)=>i);if(!right)a.reverse();for(const i of a)await click('[data-ch="tile"][data-i="'+i+'"]');await click('[data-ch="send"]');}
 else await click('[data-ch="pick"][data-i="'+(right?q.answer:(q.answer+1)%(q.options||q.parts).length)+'"]');
}
await page.goto(base+'/#world-map');await page.waitForFunction(()=>window.ecuAppReady===true);await page.waitForSelector('.wm-map');
assert.equal(await page.locator('.wm-pin').count(),9);assert.equal(await page.locator('.wm-pin.is-shut').count(),8);await shot('map-start');
// Every pin can be tapped, none hides another, and a closed chapter still shows its monsters.
for(const c of CHAPTERS){if(c.id!=='castle')await click('.wm-pin[data-place="'+c.id+'"]');await page.waitForSelector('.wm-pin.is-here[data-place="'+c.id+'"]');}
await shot('map-locked');assert.ok(await page.locator('[data-atlas-boss="titan"]').isDisabled());await click('.wm-story [data-atlas-node="castle"]');await click('.wm-pin[data-star-chapter="castle"]');
for(const [n,c] of CHAPTERS.entries()){
 await page.waitForSelector('.mc');await page.waitForFunction(id=>document.querySelector('.mc-art')?.src.includes('map-'+id),c.id);if(n<2)await shot(c.id+'-open');
 for(const x of [...(n?[]:PROLOGUE),...c.open]){assert.equal(await page.locator('.mc-say p[lang=en]').innerText(),x.en);await click('[data-mc="next"]');}
 await page.waitForSelector('.mc-spot');await shot(c.id+'-look');
 for(const [i,s] of c.spots.entries()){
  await click('.mc-spot[data-i="'+i+'"]');
  for(const [k,b] of s.beats.entries()){
   if(b.q){
    if(!n&&!i&&k===1){await answer(b.q,false);await page.waitForSelector('.gd-result.is-bad');await click('[data-mc="retry"]');}
    if(n===1&&i===1&&k===1){await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);await click('.gh-go [data-star-chapter="forest"]');await click('.mc-spot[data-i="1"]');}
    if(b.q.kind==='listen'&&n<2){await click('[data-ch="hear"]');}
    await answer(b.q);await page.waitForSelector('.gd-result.is-good');if(n===2)await shot('tower-'+i+'-'+k);
   }
   await click('[data-mc="next"]');
  }
 }
 for(const x of c.close){assert.equal(await page.locator('.mc-say p[lang=en]').innerText(),x.en);await click('[data-mc="next"]');}
 await page.waitForSelector('.mc-won');assert.equal((await log('star-map:'+c.id)).stars,n?3:2);assert.equal((await profile()).xp,60*(n+1));if(n===0||n===8)await shot(c.id+'-won');
 if(n===3){await click('.mc-after [data-guild-tab="map"]');assert.equal(await page.locator('.wm-pin.is-done').count(),4);await shot('map-half');await click('[data-atlas-node="coast"]');await click('[data-star-chapter="coast"]');}
 else if(n<8)await click('.mc-after [data-star-chapter]');
}
// Playing again pays nothing twice and keeps the best result.
await click('[data-mc="again"]');await click('[data-mc="next"]');await click('[data-guild-tab="map"]');assert.equal(await page.locator('.wm-pin.is-done').count(),9);assert.match(await page.locator('.wm-words').innerText(),/We were never lost, only waiting for you\./);assert.equal((await profile()).xp,540);await shot('map-all');
assert.equal((await log('guild:today')).count.place,9);for(const v of ['hermione','fred','harry'])assert.ok(voices.has(v),v+' was never heard');
assert.deepEqual(errors,[]);await browser.close();console.log('Nine Stars: all nine chapters played on a simulated phone.');

// Windsor House life simulation: walk, use furniture, talk, change rooms, invite, save; plus the map residents.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium',wide=process.env.SIM_VIEW==='desktop',shots=process.env.SIM_SHOTS||'';
if(shots)await mkdir(shots,{recursive:true});
const {defaultBrowserType,...phone}=devices[engine==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await (engine==='webkit'?webkit:chromium).launch(),context=await browser.newContext(wide?{viewport:{width:1280,height:900}}:phone),page=await context.newPage(),errors=[];
page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
const shot=async(name,whole)=>{if(shots)await (whole?page:page.locator('.sim-stage')).screenshot({path:shots+'/'+name+'.png'});};
const src=await (await fetch(base+'js/app.js')).text(),mod='./js/'+src.match(/sim-house\.js\?v=[\w-]+/)[0];
const snap=()=>page.evaluate(async m=>(await import(m)).simSnapshot(),new URL(mod,base).href);
const until=async(test,label,ms=25000)=>{const end=Date.now()+ms;for(;;){const s=await snap();if(test(s))return s;assert(Date.now()<end,label+' timed out: '+JSON.stringify(s));await page.waitForTimeout(120);}};
const fits=async label=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+' overflows');
const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}'));
const pick=v=>page.evaluate(v=>document.querySelector('.sim-list-body [data-sim-do="'+v+'"]').click(),v);
const tap=async(x,y)=>{const {view}=await snap(),pos={x:(x-view.x)*view.k,y:(y-view.y)*view.k};await page.locator('.sim-canvas').click({position:pos});};
const open=async()=>{await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await page.locator('.em-tools [data-island-mode="simhouse"]').click();await page.locator('.sim-canvas').waitFor();await until(s=>s?.view,'first frame');};
try{
 // Map residents: Chloe starts clear of the place name, stands in front of it, and her legs move.
 await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
 await page.locator('.em-player canvas.em-pixel-sprite').waitFor();
 const clear=await page.evaluate(()=>{const a=document.querySelector('.em-player .em-pixel-sprite').getBoundingClientRect(),b=document.querySelector('.em-pin.current').getBoundingClientRect();return {overlap:Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))/a.width,height:a.height};});
 assert(clear.overlap<.35,'Chloe starts behind the place name: '+JSON.stringify(clear));
 const frame=()=>page.evaluate(()=>document.querySelector('.em-player canvas').toDataURL()),still=await frame();
 // A slow software renderer may paint only a few frames a second, so wait for the poses instead of sampling a fixed time.
 await page.evaluate(()=>{window.simTicks=0;const f=()=>{window.simTicks++;requestAnimationFrame(f);};f();});
 await page.keyboard.down('ArrowRight');const frames=new Set(),end=Date.now()+10000;while(frames.size<3&&Date.now()<end){await page.waitForTimeout(60);frames.add(await frame());}
 const walking=await page.evaluate(()=>({ticks:window.simTicks,walking:document.querySelector('.em-player').classList.contains('is-walking')}));await page.keyboard.up('ArrowRight');
 assert(frames.size>=3&&[...frames].some(f=>f!==still),'Walking must change the drawing: '+frames.size+' poses, '+JSON.stringify(walking));await shot('map',true);

 await open();await fits('house');const before=await save();
 assert.equal((await snap()).guests.length,2);await page.locator('[data-sim-auto]').click();
 // Tapping the floor walks there; tapping furniture offers what it can do.
 await tap(700,694);let s=await until(s=>Math.abs(s.x-700)<3&&Math.abs(s.y-694)<4,'walk');
 await tap(560,520);await page.locator('.sim-menu [data-sim-do="salon|sofa|0"]').waitFor();await fits('menu');await shot('menu');
 await page.locator('.sim-menu [data-sim-do="salon|sofa|0"]').click();
 await until(s=>s.doing==='lounge'&&s.arrived,'sofa');await page.getByText('Chloe is curled up on the sofa.').waitFor();await shot('sofa');
 await page.locator('[data-sim-cancel="now"]').click();
 // Hunger rises from the tea table, two rooms' doors away from the bed.
 await page.locator('[data-sim-speed="3"]').click();const hungry=(await snap()).needs.hunger;
 await pick('conservatory|tea|1');await until(s=>s.room==='conservatory'&&s.doing==='cake'&&s.arrived,'cake');await shot('tea');
 await until(s=>s.doing!=='cake','finish cake');assert((await snap()).needs.hunger>hungry+15,'Cake must fill the hunger bar');
 await pick('bedroom|lamp-bed|0');await until(s=>s.room==='bedroom'&&s.doing==='lamp','lamp');await until(s=>s.doing!=='lamp','lamp done');
 assert.equal((await save())['island:simhouse:v1'].lamps['bedroom:lamp-bed'],true);
 await pick('bedroom|bed|0');await until(s=>s.doing==='nap'&&s.arrived,'nap');await shot('bed');await page.locator('[data-sim-cancel="now"]').click();
 // A friend's line is answered in English and lifts the social bar.
 const name=(await snap()).guests[0].name,social=(await snap()).needs.social;
 await page.evaluate(n=>document.querySelector('.sim-list-body [data-sim-chat="'+n+'"]').click(),name);
 await page.locator('.sim-choices button').first().waitFor();await fits('talk');await shot('talk',true);
 await page.locator('.sim-choices button').first().click();await page.locator('[data-sim-more]').waitFor();assert((await snap()).needs.social>social+10);
 await page.locator('[data-sim-bye]').click();assert.equal(await page.locator('.sim-talk').isHidden(),true);
 // Guests come and go.
 await page.locator('[data-sim-invite]').click();await fits('guest list');const third=page.locator('[data-sim-guest]').first(),who=await third.getAttribute('data-sim-guest');await third.click();
 await until(s=>s.guests.some(g=>g.name===who),'invite');
 await page.evaluate(n=>document.querySelector('.sim-list-body [data-sim-leave="'+n+'"]').click(),who);await until(s=>!s.guests.some(g=>g.name===who),'leave');
 // Pause really stops time; the house is remembered; nothing else in the saved records changed.
 await page.locator('[data-sim-speed="0"]').click();const paused=await snap();await page.waitForTimeout(500);assert.deepEqual((await snap()).needs,paused.needs);
 const after=await save(),kept=after['island:simhouse:v1'];delete after['island:simhouse:v1'];delete before['island:simhouse:v1'];assert.deepEqual(after,before,'The house must not touch other records');
 await open();s=await snap();assert.equal(s.room,kept.room);assert.equal(s.guests.length,kept.guests.length);
 // Evening light and dark theme.
 await page.evaluate(()=>{const k='ecu_studio_v1',d=JSON.parse(localStorage.getItem(k)||'{}');d['island:life:v1']={...d['island:life:v1'],zone:'manual',day:2,minute:1230};localStorage.setItem(k,JSON.stringify(d));});
 await open();await page.waitForTimeout(500);await shot('night');
 assert.deepEqual(errors,[]);console.log('sim house '+engine+(wide?' desktop':' phone')+': passed');
}catch(error){await page.screenshot({path:'/tmp/sim-house-failure.png'}).catch(()=>{});console.error(errors);throw error;}
finally{await browser.close();}

// The friends speak: every written line has a recording that loads, a talk speaks by itself, 🔊 says it again, and the settings are kept.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {VOICED} from '../town/js/voiced.js';
import {lineKey} from '../js/voice-key.js';
const root=new URL('../',import.meta.url),ASK=lineKey('What’s new?'),short=readFileSync(new URL(`assets/neural-audio/town/percy/${lineKey('Yo!')}.mp3`,root));
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium',shots=process.env.TOWN_SHOTS;
const {defaultBrowserType,...phone}=devices[engine==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
try{for(const [name,options] of [['phone',phone],['desktop',{viewport:{width:1280,height:850}}]]){
 const context=await browser.newContext(options),p=await context.newPage(),errors=[],asked=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(/neural-audio\/town\//.test(r.url()))asked.push([r.status(),r.url()]);});
 // What the page asked its players to do, whatever this machine can play aloud.
 await p.addInitScript(()=>{window.__said=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(/neural-audio\/town\//.test(this.src))window.__said.push(this.src);return play.call(this);};});
 const step=async(label,fn)=>{try{await fn();console.log('ok   '+name+' '+label);}catch(e){if(shots)await p.screenshot({path:`${shots}/voice_fail_${name}.png`}).catch(()=>{});throw Error(name+': '+label+': '+e.message);}};
 const shot=async n=>{if(shots)await p.screenshot({path:`${shots}/voice_${n}_${name}.png`});},said=()=>p.evaluate(()=>window.__said.length),last=()=>p.evaluate(()=>window.__said.at(-1)||'');
 await p.goto(base+'town/',{waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true');
 const talk=n=>p.evaluate(n=>{const T=__town,o=T.folk.find(x=>x.name===n);o.rest=99;T.me.path=[];T.me.x=o.x+34;T.me.y=o.y;void T.talk(o);},n),choose=t=>p.locator('#talk .choices button',{hasText:t}).first().click();
 await step('a friend speaks when she talks to them',async()=>{await talk('Harry');await p.locator('#talk .hear').waitFor();assert.match(await last(),/town\/harry\/\w+\.mp3/);await shot('talk');
  await p.waitForFunction(()=>true);if(engine==='chromium')await p.waitForFunction(()=>document.querySelector('#talk .hear.live'));});
 await step('🔊 stops it and says it again',async()=>{const b=p.locator('#talk .hear');await b.evaluate(e=>{if(e.classList.contains('live'))e.click();}); // in one go: the line may end, or Safari may refuse it, between a look and a tap
  assert.equal(await p.locator('#talk .hear.live').count(),0);const n=await said();await b.click();assert.equal(await said(),n+1);});
 await step('the next line has its own voice',async()=>{const was=await last();await choose('What’s new?');await p.waitForFunction(w=>window.__said.at(-1)!==w,was);assert.match(await last(),/harry/);
  for(let i=0;i<4&&await p.locator('#talk').isVisible();i++)await p.locator('#talk .choices button').first().click();assert(await p.locator('#talk').isHidden());});
 await step('an answer in her own words fits what she wrote',async()=>{await p.evaluate(()=>{const S=__town.S();S.inbox={Harry:[{en:'By the fountain. Why, what’s happened?',zh:'我在噴水池邊。怎麼了，出什麼事？',at:'Mon 2 Nov 08:10',read:true}]};S.queue=[];});await p.click('#phone');await p.locator('.app[data-k=messages]').click();await p.locator('.contact',{hasText:'Harry'}).click();
  const f=p.locator('.reply .type input');await f.fill('Nothing, just want to ask.');await f.press('Enter');await p.locator('.msg:not(.mine)',{hasText:'Ask me anything'}).waitFor();assert.equal(await p.locator('.msg',{hasText:'How did that happen'}).count(),0);
  const n=await said();await p.locator('.msg:not(.mine) .hear').last().click();assert.equal(await said(),n+1);assert.equal(await p.locator('.msg.mine .hear').count(),0);await shot('chat');await p.click('#sheet .x');});
 await step('she can have it only when she taps',async()=>{const set=async t=>{await p.click('#menu');await p.locator('#sheet button',{hasText:'Display'}).click();await p.locator('#sheet button',{hasText:t}).click();assert.equal(await p.locator('#sheet button',{hasText:t}).getAttribute('aria-pressed'),'true');};
  await set('When I tap');await shot('settings');await p.click('#sheet .x');const n=await said();await talk('Draco');await p.locator('#talk .hear').waitFor();assert.equal(await said(),n);await p.locator('#talk .hear').click();assert.equal(await said(),n+1);assert.match(await last(),/draco/);
  await choose('Just saying hi');await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true');assert.equal(await p.evaluate(()=>__town.S().voice),1);});
 // Chloe's recordings come later, so one is lent to her here: her question is heard first, and the friend answers when she has finished.
 await step('Chloe’s own answer is heard before her friend’s',async()=>{await p.route('**/town/js/voiced.js*',r=>r.fulfill({contentType:'text/javascript',body:'export const VOICED='+JSON.stringify({...VOICED,Chloe:{rev:1,keys:ASK}})}));await p.route('**/town/chloe/*.mp3*',r=>r.fulfill({contentType:'audio/mpeg',body:short}));
  await p.evaluate(()=>{__town.S().voice=0;});await p.evaluate(()=>{const k='ecu_town_v1',s=JSON.parse(localStorage.getItem(k));s.voice=0;localStorage.setItem(k,JSON.stringify(s));});await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true');
  await talk('Harry');await p.locator('#talk .hear').waitFor();await choose('What’s new?');await p.waitForFunction(()=>window.__said.some(u=>/town\/chloe\//.test(u)));
  await p.waitForFunction(()=>/town\/harry\//.test(window.__said.at(-1)));const l=await p.evaluate(()=>window.__said.map(u=>u.match(/town\/(\w+)\//)[1]));assert.deepEqual(l,['harry','chloe','harry']);});
 assert.deepEqual(asked.filter(x=>x[0]>=400),[]);assert(asked.length);assert.deepEqual(errors,[]);await context.close();}
 console.log(`town voices ${engine}: passed`);
}finally{await browser.close();}

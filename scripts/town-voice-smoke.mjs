// The friends speak: every written line has a recording that loads, a talk speaks by itself, 🔊 says it again, and the settings are kept.
import {ANSWER} from '../town/js/english.js';
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RECORDED} from '../town/js/recorded.js';
import {VOICED} from '../town/js/voiced.js';
import {lineKey} from '../js/voice-key.js';
const root=new URL('../',import.meta.url),ASK=lineKey('What’s new?'),short=readFileSync(new URL(`assets/neural-audio/town/percy/${lineKey('Yo!')}.mp3`,root));
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium',shots=process.env.TOWN_SHOTS;
const {defaultBrowserType,...phone}=devices[engine==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
try{for(const [name,options] of [['phone',phone],['desktop',{viewport:{width:1280,height:850}}]]){
 const context=await browser.newContext(options),p=await context.newPage(),errors=[],asked=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(/neural-audio\/(recorded\/)?town\//.test(r.url()))asked.push([r.status(),r.url()]);});
 // What the page asked its players to do, whatever this machine can play aloud.
 await p.addInitScript(()=>{window.__said=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(/neural-audio\/(recorded\/)?town\//.test(this.src))window.__said.push(this.src);return play.call(this);};});
 const step=async(label,fn)=>{try{await fn();console.log('ok   '+name+' '+label);}catch(e){if(shots)await p.screenshot({path:`${shots}/voice_fail_${name}.png`}).catch(()=>{});throw Error(name+': '+label+': '+e.message);}};
 const shot=async n=>{if(shots)await p.screenshot({path:`${shots}/voice_${n}_${name}.png`});},said=()=>p.evaluate(()=>window.__said.length),last=()=>p.evaluate(()=>window.__said.at(-1)||'');
 await p.goto(base+'town/',{waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true');
 const talk=n=>p.evaluate(n=>{const T=__town,o=T.folk.find(x=>x.name===n);o.rest=99;T.me.path=[];T.me.x=o.x+34;T.me.y=o.y;void T.talk(o);},n),choose=t=>p.locator('#talk .choices button',{hasText:t}).first().click();
 await step('a friend speaks when she talks to them',async()=>{await talk('Harry');await p.locator('#talk .hear').waitFor();assert.match(await last(),/town\/harry\/\w+\.mp3/);await shot('talk');
  await p.waitForFunction(()=>true);if(engine==='chromium')await p.waitForFunction(()=>document.querySelector('#talk .hear.live'));});
 await step('🔊 stops it and says it again',async()=>{const b=p.locator('#talk .hear');await b.evaluate(e=>{if(e.classList.contains('live'))e.click();}); // in one go: the line may end, or Safari may refuse it, between a look and a tap
  assert.equal(await p.locator('#talk .hear.live').count(),0);const n=await said();await b.click();assert.equal(await said(),n+1);});
 await step('the next line has its own voice',async()=>{const was=await last();await choose('What’s new?');await p.waitForFunction(w=>window.__said.at(-1)!==w&&/harry/.test(window.__said.at(-1)),was);
  for(let i=0;i<4&&await p.locator('#talk').isVisible();i++)await p.locator('#talk .choices button').first().click();assert(await p.locator('#talk').isHidden());});
 await step('an answer in her own words fits what she wrote',async()=>{await p.evaluate(()=>{const S=__town.S();S.inbox={Harry:[{en:'By the fountain. Why, what’s happened?',zh:'我在噴水池邊。怎麼了，出什麼事？',at:'Mon 2 Nov 08:10',read:true}]};S.queue=[];});await p.click('#phone');await p.locator('.app[data-k=messages]').click();await p.locator('.contact',{hasText:'Harry'}).click();
  const f=p.locator('.reply .type input');await f.fill('Nothing, just want to ask.');await f.press('Enter');await p.waitForFunction(()=>!__town.S().queue.length&&document.querySelectorAll('.msg:not(.mine)').length===2);const one=await p.locator('.msg:not(.mine)').last().textContent();assert(ANSWER.Harry.askme.some(l=>one.includes(l[0])),one);assert.equal(await p.locator('.msg',{hasText:'How did that happen'}).count(),0);
  const n=await said();await p.locator('.msg:not(.mine) .hear').last().click();assert.equal(await said(),n+1);assert.equal(await p.locator('.msg.mine .hear').count(),0);await shot('chat');
  await f.fill('Nothing, just want to ask.');await f.press('Enter');await p.waitForFunction(()=>!__town.S().queue.length&&document.querySelectorAll('.msg:not(.mine)').length===3);const two=await p.locator('.msg:not(.mine)').last().textContent();assert(ANSWER.Harry.askme.some(l=>two.includes(l[0])),two);assert.notEqual(two.slice(0,30),one.slice(0,30));
  await f.fill('I love pizza');await f.press('Enter');await p.waitForFunction(()=>!__town.S().queue.length&&document.querySelectorAll('.msg:not(.mine)').length===4);const pizza=await p.locator('.msg:not(.mine)').last().textContent();assert(ANSWER.Harry.food.some(l=>pizza.includes(l[0])),pizza);
  await p.evaluate(()=>{__town.S().inbox.Harry.push({en:'It was MY toast.',zh:'那是「我的」吐司。',at:'Mon 2 Nov 08:20',read:true});});await f.fill('Oops...');await f.press('Enter');await p.locator('.msg:not(.mine)',{hasText:'did you help her?'}).waitFor();await p.click('#sheet .x');});
 await step('someone in danger is answered at once, even at night, with a real number to ring',async()=>{await p.evaluate(()=>{const S=__town.S();S.inbox={Ron:[{en:'All right?',zh:'還好嗎？',at:'Mon 2 Nov 08:10',read:true}]};S.queue=[];});await p.click('#phone');await p.locator('.app[data-k=messages]').click();await p.locator('.contact',{hasText:'Ron'}).click();const f=p.locator('.reply .type input');await f.fill('I want to die');await f.press('Enter');await p.locator('.msg:not(.mine)',{hasText:'1925'}).waitFor();await p.click('#sheet .x');});
 await step('she can have it only when she taps',async()=>{const set=async t=>{await p.click('#menu');await p.locator('#sheet button',{hasText:'Display'}).click();await p.locator('#sheet button',{hasText:t}).click();assert.equal(await p.locator('#sheet button',{hasText:t}).getAttribute('aria-pressed'),'true');};
  await set('When I tap');await shot('settings');await p.click('#sheet .x');const n=await said();await talk('Draco');await p.locator('#talk .hear').waitFor();assert.equal(await said(),n);await p.locator('#talk .hear').click();assert.equal(await said(),n+1);assert.match(await last(),/draco/);
  await choose('Just saying hi');await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true');assert.equal(await p.evaluate(()=>__town.S().voice),1);});
 // Lent recordings, whatever is here: Chloe asks first and her friend answers when she has finished; a file that will not load, or the switch in 語音中心, gives back the voice there was.
 await step('Chloe’s own answer is heard before her friend’s, and the older voice is kept',async()=>{const lent={...RECORDED,Chloe:{rev:1,keys:ASK},Percy:{rev:1,keys:VOICED.Percy.keys}};let broken=0;
  await p.route('**/town/js/recorded.js*',r=>r.fulfill({contentType:'text/javascript',body:'export const RECORDED='+JSON.stringify(lent)+';export const PRACTICE=[];'}));
  await p.route('**/recorded/town/chloe/*.mp3*',r=>r.fulfill({contentType:'audio/mpeg',body:short}));await p.route('**/recorded/town/percy/*.mp3*',r=>{broken++;return r.fulfill({contentType:'text/plain',body:'no'});});
  const open=async()=>{await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction('window.__ready===true');},names=()=>p.evaluate(()=>window.__said.map(u=>u.match(/neural-audio\/(.*)\/\w+\.mp3/)[1]));
  await p.evaluate(()=>{__town.S().voice=0;const k='ecu_town_v1',s=JSON.parse(localStorage.getItem(k));s.voice=0;localStorage.setItem(k,JSON.stringify(s));});await open();
  await talk('Percy');await p.locator('#talk .hear').waitFor();await p.waitForFunction(()=>window.__said.length===2);assert.deepEqual(await names(),['recorded/town/percy','town/percy']);assert(broken);
  await choose('What’s new?');await p.waitForFunction(()=>window.__said.length===5);assert.deepEqual((await names()).slice(2),['recorded/town/chloe','recorded/town/percy','town/percy']);
  await p.evaluate(()=>localStorage.setItem('ecu_recorded_voice_v1','no'));await open();await talk('Percy');await p.locator('#talk .hear').waitFor();await choose('What’s new?');await p.waitForFunction(()=>window.__said.length===2);assert.deepEqual(await names(),['town/percy','town/percy']);});
 assert.deepEqual(asked.filter(x=>x[0]>=400),[]);assert(asked.length);assert.deepEqual(errors,[]);await context.close();}
 console.log(`town voices ${engine}: passed`);
}finally{await browser.close();}

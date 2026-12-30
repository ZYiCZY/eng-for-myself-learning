// Chloe's Island: errands that take turns, invitations that lead somewhere, and Escape. TOWN_SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {MISSIONS} from '../town/js/data.js';
import {VOICE} from '../town/js/voices.js';
const base=(process.env.SITE_URL||'http://127.0.0.1:8765/')+'town/index.html',engine=process.env.ECU_ENGINE||'chromium',shots=process.env.TOWN_SHOTS;
const browser=await (engine==='webkit'?webkit:chromium).launch();let failed=0;
for(const [name,width,height] of [['desktop',1536,730],['phone',390,844]]){
 const c=await browser.newContext({viewport:{width,height},hasTouch:name==='phone'}),p=await c.newPage(),errs=[];await c.addInitScript(()=>localStorage.clear());p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));
 const T=(f,a)=>p.evaluate(f,a),talkOpen=()=>p.locator('#talk').isVisible(),says=t=>p.waitForFunction(t=>!document.querySelector('#talk').hidden&&document.querySelector('#talk .en').textContent===t,t);
 const line=t=>p.locator('#talk .choices button',{hasText:t}).first().click(),open=async()=>{await p.goto(base);await p.waitForFunction('window.__ready',null,{timeout:40000});};
 const meet=n=>T(n=>{const T=__town,f=T.folk.find(f=>f.name===n);if(T.follower()!==f)T.hold(n);f.rest=99;T.me.path=[];T.me.x=f.x+34;T.me.y=f.y;T.hush(999);void T.talk(f);},n);
 const step=async(what,fn)=>{try{await open();await fn();if(shots)await p.screenshot({path:`${shots}/errands_${name}_${what.replace(/\W+/g,'-').slice(0,40)}.jpg`,type:'jpeg',quality:75});console.log('ok  ',name,what);}catch(e){failed++;console.log('FAIL',name,what,e.message.slice(0,500));}};
 await step('the first film on the list is a ticket too',async()=>{
  await T(()=>{__town.G.enter('cinema');void __town.G.ticket();});await line('Who Ate the Last Scone?');await line('Towards the back');await line('Continue');assert.equal(await T(()=>__town.S().ticket),0);
  await T(()=>{void __town.G.enterHall();});await p.waitForFunction(()=>__town.room()?.id==='hall');});
 await step('Harry’s invitation: he comes, with a ticket and the popcorn, and the door lets her in',async()=>{
  await T(()=>{__town.S().talked={Harry:2};});await meet('Harry');await line('What’s new?');await says(VOICE.Harry.talks.concat((await import('../town/js/friends.js')).TALKS.filter(t=>t.n==='Harry'))[2].t);
  await line('Say it my own way');await p.locator('#talk .type input').fill('Yes, I’d love to!');await p.locator('#talk .type input').press('Enter');await says("Done. I'll bring the popcorn.");await line('Continue');
  await p.waitForFunction(()=>__town.follower()?.name==='Harry'&&__town.S().ticket===0);await p.locator('#task',{hasText:'Out with Harry'}).waitFor();
  await T(()=>__town.G.enter('cinema'));await T(()=>{void __town.G.enterHall();});await p.waitForFunction(()=>__town.room()?.id==='hall'&&__town.S().hold==='popcorn');assert(!await talkOpen());});
 await step('no thanks means no',async()=>{await T(()=>{__town.S().talked={Harry:2};});await meet('Harry');await line('What’s new?');await line('Say it my own way');await p.locator('#talk .type input').fill('Sorry, I’m busy tonight');await p.locator('#talk .type input').press('Enter');await says("No worries. Whenever you're free.");await line('Continue');await p.locator('#talk').waitFor({state:'hidden'});assert.equal(await T(()=>__town.follower()),null);assert.equal(await T(()=>__town.S().ticket),null);});
 await step('a question that fits no answer keeps to the subject',async()=>{await T(()=>{__town.S().talked={Draco:1};});await meet('Draco');await line('What’s new?');await line('Say it my own way');await p.locator('#talk .type input').fill('Why?');await p.locator('#talk .type input').press('Enter');await p.locator('#talk .still',{hasText:'Coffee?'}).waitFor();await line('Pick me up in ten minutes.');await says('Nine. Do try to be ready.');await line('Continue');await p.waitForFunction(()=>__town.follower()?.name==='Draco');});
 await step('errands take turns, and one may be for somebody else',async()=>{const seen=[];
  for(let i=0;i<3;i++){await meet('Draco');await line(/like you need something|any more help/);await line('on it');await p.locator('#talk').waitFor({state:'hidden'});const k=await T(()=>__town.S().mission.id),d=MISSIONS[k];assert.equal(d.who,'Draco');seen.push(k);
   if(d.item)await T(k=>{__town.S().hold=k;},d.item);else await T(k=>{__town.S().fit=k;},d.wear[0]);await meet(d.to||d.who);await says(d.end[0]);await line('Any time');await p.waitForFunction(k=>__town.S().done[k]===1,k);}
  assert.equal(new Set(seen).size,3,seen.join());await meet('Draco');await p.locator('#talk .choices button',{hasText:'What’s new?'}).waitFor();assert.equal(await p.locator('#talk .choices button',{hasText:/need something|more help/}).count(),0);});
 await step('nobody tells the same story twice in a day',async()=>{const heard=[];for(let i=0;i<5;i++){await meet('Ron');await line('What’s new?');await p.waitForFunction(()=>!/What’s new/.test(document.querySelector('#talk .choices').textContent));heard.push(await p.textContent('#talk .en'));for(let j=0;j<4&&await talkOpen();j++){await p.locator('#talk .choices button').first().click();await p.waitForTimeout(80);}}assert.equal(new Set(heard).size,heard.length,heard.join(' / '));});
 await step('a picture never lands on top of a talk',async()=>{await T(()=>{__town.G.enter('tokyo');void __town.G.photo('tokyo');});assert(await T(()=>__town.busy()));await p.locator('.album img').first().waitFor();assert(!await talkOpen());});
 if(name==='desktop')await step('Escape says goodbye, but never answers a question',async()=>{
  await meet('Percy');await says(await p.textContent('#talk .en'));await p.keyboard.press('Escape');await p.locator('#talk').waitFor({state:'hidden'});
  await T(()=>{__town.S().talked={};});await meet('Percy');await line('What’s new?');const q=await p.textContent('#talk .en');await p.keyboard.press('Escape');await p.waitForTimeout(150);assert.equal(await p.textContent('#talk .en'),q);await p.locator('#talk .choices button').first().click();await p.keyboard.press('Escape');await p.locator('#talk').waitFor({state:'hidden'});
  await T(()=>__town.G.enter('home'));await p.locator('#acts button',{hasText:'Decorate'}).waitFor();
  // in one go, before the next picture is drawn: the key must not depend on the buttons having caught up
  await T(()=>{[...document.querySelectorAll('#acts button')].find(b=>/Decorate/.test(b.textContent)).click();if(!__town.edit())throw Error('not decorating');dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));});await p.waitForFunction(()=>!__town.edit());});
 if(errs.length){failed++;console.log(name,'page errors',errs.slice(0,3));}await c.close();}
await browser.close();if(failed){console.log(failed,'failed');process.exit(1);}console.log('Errands and invitations passed');

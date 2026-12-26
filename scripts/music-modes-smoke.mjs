// 🔀 🔁 🔂 in the ♫ panel and on the island: a tap can be seen, and the next song is what the button promises.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const pw=createRequire(import.meta.url)('playwright'),engine=process.env.ECU_ENGINE||'chromium',base=process.env.SITE_URL||'http://127.0.0.1:8765/',shots=process.env.SHOTS;
const browser=await pw[engine].launch(engine==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
const ok=t=>console.log('ok   '+t),box=page.locator('.mini-player'),b=n=>box.getByRole('button',{name:n,exact:true}),lit=async n=>await b(n).getAttribute('aria-pressed')==='true',mode=()=>box.locator('[data-music-mode]').textContent();
const open=async()=>{await page.goto(base+'#/learn',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await page.locator('[data-mini-open]:visible').first().click();await box.locator('.mini-tabs button',{hasText:'歌曲'}).click();};
const look=n=>b(n).evaluate(e=>{const s=getComputedStyle(e);return [s.outlineStyle,s.opacity,s.filter].join();});
await open();
assert.deepEqual([await lit('隨機播放'),await lit('循環播放'),await lit('單曲重播')],[false,true,false]);assert.equal(await mode(),'照順序播放，播完整份再從頭循環');
for(const n of ['隨機播放','單曲重播']){const off=await look(n);await b(n).click();assert.equal(await lit(n),true);assert.notEqual(await look(n),off,n+' looks different when it is on');}
assert.equal(await mode(),'隨機播放，這首一直重播');assert.equal(await lit('循環播放'),false,'one song again, not the list');
if(shots)await page.screenshot({path:shots+'/modes-panel.png'});
await b('循環播放').click();assert.deepEqual([await lit('循環播放'),await lit('單曲重播')],[true,false]);await b('循環播放').click();assert.equal(await mode(),'隨機播放，播完整份就停');
await page.goto('about:blank');await open();assert.equal(await mode(),'隨機播放，播完整份就停');ok('each button lights up, says what it does, and is remembered');
// The song's own end is told to the player instead of waiting for it.
const list=await page.evaluate(()=>{const M=window.ecuMusic,id=M.library.addList('Modes'),ids=M.musicTracks().slice(0,6).map(t=>t.id);window.__list='list:'+id;for(const x of ids)M.library.toggleInList(id,x);const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__audio=this;return play.call(this);};return ids;});
const start=(i,s)=>page.evaluate(([id,s])=>{const M=window.ecuMusic;M.setShuffle(s.shuffle);M.setLoop(s.loop);M.setRepeat(s.repeat);window.__starts=0;return M.library.play(id,window.__list).then(()=>{window.__audio.addEventListener('play',()=>window.__starts++);});},[list[i],s]);
const ends=()=>page.evaluate(async()=>{const n=window.__starts;window.__audio.dispatchEvent(new Event('ended'));await new Promise(r=>setTimeout(r,120));return {id:window.ecuMusic.musicState().track.id,went:window.__starts>n};});
const now=()=>page.evaluate(()=>window.ecuMusic.musicState().track.id),step=n=>page.evaluate(n=>window.ecuMusic.nextTrack(n),n);
await start(2,{shuffle:true,loop:true,repeat:false});let heard=[await now()];for(let i=0;i<5;i++)heard.push((await ends()).id);assert.deepEqual([...heard].sort(),[...list].sort(),'every song once before any comes again');
await step(-1);assert.equal(await now(),heard[4],'back to the one just heard');await step(1);assert.equal(await now(),heard[5]);const again=(await ends()).id;assert.notEqual(again,heard[5],'a new round does not start with the same song');ok('shuffle plays each song once, and previous goes back');
await start(5,{shuffle:false,loop:true,repeat:false});assert.equal((await ends()).id,list[0]);ok('loop starts the list again');
await start(4,{shuffle:false,loop:false,repeat:false});assert.equal((await ends()).id,list[5]);await page.evaluate(()=>window.__audio.pause());await page.waitForTimeout(100);
await page.evaluate(()=>{window.__starts=0;window.__audio.dispatchEvent(new Event('ended'));});await page.waitForTimeout(200);assert.deepEqual([await now(),await page.evaluate(()=>window.ecuMusic.musicState().playing)],[list[5],false]);ok('without loop it stops after the last song');
await start(1,{shuffle:true,loop:true,repeat:true});assert.equal(await page.evaluate(()=>window.__audio.loop),true,'the browser repeats it by itself');for(let i=0;i<3;i++)assert.equal((await ends()).id,list[1]);await page.evaluate(()=>window.ecuMusic.setRepeat(false));assert.equal(await page.evaluate(()=>window.__audio.loop),false);await page.evaluate(()=>window.ecuMusic.setRepeat(true));await step(1);assert.notEqual(await now(),list[1]);ok('repeat one plays the same song, and next still moves on');
await page.evaluate(()=>{const M=window.ecuMusic;M.pauseMusic();M.setLoop(true);M.setShuffle(false);location.hash='#/home';});await page.waitForFunction(()=>document.querySelector('#townHost iframe')?.contentWindow?.__ready,null,{timeout:60000});
const f=page.frames().find(x=>/\/town\//.test(x.url()));await f.evaluate(()=>window.__town.G.listen());const w=t=>f.locator('.ways button',{hasText:t}),on=t=>w(t).getAttribute('aria-pressed');
await w('隨機播放').click();await w('單曲重播').click();assert.deepEqual([await on('隨機播放'),await on('循環播放'),await on('單曲重播')],['true','false','true']);assert.deepEqual(await page.evaluate(()=>{const s=window.ecuMusic.musicState();return [s.shuffle,s.repeat];}),[true,true]);await f.getByText('隨機播放，這首一直重播').waitFor();
assert(await f.evaluate(()=>{const b=document.querySelector('#sheet .body');return b.scrollWidth<=b.clientWidth+1;}),'the buttons fit');if(shots)await page.screenshot({path:shots+'/modes-island.png'});
await w('循環播放').click();assert.deepEqual([await on('循環播放'),await on('單曲重播')],['true','false']);ok('the island has the same three switches');
assert.deepEqual(errors,[]);await browser.close();console.log('shuffle, loop and repeat, '+engine+': passed');

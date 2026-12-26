// What the site hands to the phone's own player: the title, the picture, and previous / next only where there is something to go to.
// The lock screen and the Dynamic Island are iOS's own and cannot be opened here; this checks what they are given.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const pw=createRequire(import.meta.url)('playwright'),engine=process.env.ECU_ENGINE||'chromium',base=process.env.SITE_URL||'http://127.0.0.1:8765/',own=new URL(base).host;
const wav=Buffer.alloc(44+16000*20);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(16000*20,40);
const browser=await pw[engine].launch(engine==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true}),page=await ctx.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
// Listened to on the prototype: WebKit may make navigator.mediaSession anew, and what was put on the old one is gone. `__refused` is what the browser itself would not take.
await ctx.addInitScript(()=>{if(typeof MediaSession==='undefined')return;const on=window.__keys={},no=window.__refused=[],set=MediaSession.prototype.setActionHandler;MediaSession.prototype.setActionHandler=function(k,f){try{set.call(this,k,f);}catch(e){no.push(k+': '+e.message);throw e;}if(f)on[k]=f;else delete on[k];};});
await ctx.route(u=>u.host!==own&&/^http/.test(u.protocol),r=>r.request().url()==='https://sound.example/live'?r.fulfill({headers:{'access-control-allow-origin':'*','content-type':'audio/wav','content-length':String(wav.length)},body:wav}):r.abort());
const ok=t=>console.log('ok   '+t),card=()=>page.evaluate(()=>{const m=navigator.mediaSession.metadata;return {title:m?.title,artist:m?.artist,album:m?.album,art:m?.artwork[0]?.src,keys:Object.keys(window.__keys).sort()};});
const press=k=>page.evaluate(k=>window.__keys[k](),k),shows=async t=>{await page.waitForFunction(t=>navigator.mediaSession.metadata?.title===t,t);return card();};
const art=async c=>assert.equal((await page.request.get(c.art)).status(),200,'the picture is there: '+c.art);
await page.goto(base+'#/learn',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
if(!await page.evaluate(()=>!!navigator.mediaSession&&typeof MediaMetadata!=='undefined')){
 await page.evaluate(()=>window.ecuMusic.playTrack('ecu-windsor-morning'));await page.waitForFunction(()=>window.ecuMusic.musicState().playing);assert.deepEqual(errors,[]);console.log('now playing, '+engine+': this browser has no media session; music still plays');await browser.close();process.exit(0);
}
const BOTH=['nexttrack','previoustrack'],title=()=>page.evaluate(()=>window.ecuMusic.musicState().track.title);
await page.evaluate(()=>window.ecuMusic.playTrack('ecu-windsor-morning'));let c=await shows('Windsor Morning');assert.deepEqual(c.keys,BOTH,'refused: '+await page.evaluate(()=>window.__refused.join()));assert(c.artist);await art(c);
await press('nexttrack');await page.waitForFunction(()=>window.ecuMusic.musicState().track.title!=='Windsor Morning');const second=await title();await art(await shows(second));await press('previoustrack');await shows('Windsor Morning');ok('a song shows its name and picture, and previous / next change the song');
await page.evaluate(()=>{const id=window.ecuMusic.library.addList('One');window.ecuMusic.library.toggleInList(id,'gymnopedie-1');return window.ecuMusic.library.play('gymnopedie-1','list:'+id);});assert.deepEqual((await shows('Gymnopédie No. 1')).keys,[]);ok('a list with one song has no previous / next');
await page.evaluate(()=>window.ecuAir.play('https://sound.example/live','Test FM','radio'));c=await shows('Test FM');assert.deepEqual(c.keys,[],'live radio has nothing to skip to');await art(c);ok('a live station shows its name and no previous / next');
const start=at=>page.evaluate(async at=>{const m=await import(new URL('js/ecu-radio.js?v=20261225-own1',location.href).href),l=m.runOf(m.programme('windsor'));window.ecuAir.playRun('windsor',l,at<0?l.length-1:at);return l.length;},at);
await start(0);c=await shows('Eleanor Hughes');assert.deepEqual(c.keys,['nexttrack']);assert.equal(c.album,'Windsor Classical');await art(c);await press('nexttrack');await page.waitForFunction(()=>window.ecuAir.state().run.step===1&&Object.keys(window.__keys).length===2);
await start(-1);await page.waitForFunction(()=>Object.keys(window.__keys).join()==='previoustrack');await art(await card());ok('an ECU station moves between its parts, and stops at both ends');
// The browser's own pause and play, as on the lock screen: the words in the panel follow.
const note=()=>page.evaluate(()=>window.ecuAir.state().note);await page.waitForFunction(()=>window.ecuAir.state().note.startsWith('播放中'));
await page.evaluate(()=>window.ecuAir.pause());assert.match(await note(),/^暫停/);
await page.evaluate(()=>window.dispatchEvent(new CustomEvent('ecu:audio-claim',{detail:{kind:'voice'}})));await page.waitForFunction(()=>!navigator.mediaSession.metadata&&!Object.keys(window.__keys).length);ok('when a voice takes over, the old name and buttons go');
await page.evaluate(()=>window.ecuAir.toggle());await page.waitForFunction(()=>!!navigator.mediaSession.metadata);
await page.evaluate(()=>window.ecuMusic.playTrack('ecu-windsor-morning'));await shows('Windsor Morning');await page.evaluate(()=>window.dispatchEvent(new CustomEvent('ecu:audio-claim',{detail:{kind:'voice'}})));await page.waitForTimeout(200);assert.equal((await card()).title,'Windsor Morning');ok('music that plays on under a voice keeps its name');
assert.deepEqual(await page.evaluate(()=>window.__refused),[],'the browser took every button');assert.deepEqual(errors,[]);await browser.close();console.log('now playing, '+engine+': passed');

// The Gemini recordings really sound in the detective bureau and the IELTS pages, can be switched off, and never leave a button silent.
// Usage: serve the repository on :8765, then `node scripts/recorded-voice-smoke.mjs` (optional: ECU_ENGINE=webkit).
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium',engine=target==='webkit'?webkit:chromium,shots=process.env.VOICE_SHOTS;
const {defaultBrowserType,...phone}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await engine.launch(target==='webkit'?{}:{args:['--autoplay-policy=no-user-gesture-required']});
try{
 const context=await browser.newContext(phone),page=await context.newPage(),errors=[],asked=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/neural-audio\/recorded\//.test(r.url()))asked.push(r.url());});
 // Notes which sound really started, and what the device voice was asked to say.
 await page.addInitScript(()=>{window.heard=[];window.device=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener('timeupdate',()=>{if(this.currentTime>0&&window.heard.at(-1)!==this.currentSrc)window.heard.push(this.currentSrc);});return play.call(this);};
  const fake={speak:u=>{window.device.push(u.text);setTimeout(()=>u.onstart?.(),0);setTimeout(()=>u.onend?.(),30);},cancel(){},pause(){},resume(){},getVoices:()=>[],addEventListener(){},removeEventListener(){}};
  try{Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});}catch{}});
 const go=async hash=>{await page.goto(base+hash,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);},device=()=>page.evaluate(()=>window.device.length);
 const sounds=n=>page.waitForFunction(n=>window.heard.filter(u=>u.includes('/recorded/')).length>=n,n);
 const openCase=async()=>{await go('?r='+Math.random()+'#/mystery');const read=page.locator('#detectiveDesk [data-dt="say"]').first(),lead=page.locator('.dt-lead [data-desk]');await read.or(lead).first().waitFor();if(!await read.count())await lead.click();await read.waitFor();}; // an open case is still open after a reload
 await openCase();await page.locator('#detectiveDesk [data-dt="say"]').first().click();await sounds(1);assert.equal(await device(),0,'The device voice stays quiet');console.log('ok   a case is read aloud with the recording');
 // The file is missing: the older voice takes over.
 await context.route('**/neural-audio/recorded/**',r=>r.abort());await openCase();await page.locator('#detectiveDesk [data-dt="say"]').first().click();
 await page.waitForFunction(()=>window.device.length===1);await context.unroute('**/neural-audio/recorded/**');console.log('ok   without the file, the older voice speaks');
 // An IELTS speaking question.
 await go('?r=ielts#/ielts');await page.locator('[data-exam-panel="output"]').first().click();await page.locator('[data-output-pick="is4"]').first().click();await page.locator('[data-output-listen="is4"]').first().click();await sounds(1);assert.equal(await device(),0);console.log('ok   the examiner is the recording');
 // Listening questions play in the small bar, and fall back the same way.
 const listen=()=>page.evaluate(async u=>{const [{speakText},{IELTS_LISTEN}]=await Promise.all([import(u+'js/speech.js'),import(u+'js/exam-packs.js')]);return speakText(IELTS_LISTEN.find(q=>q.id==='il-05').transcript,{accent:'en-GB',forceAccent:true,hidden:true});},base);
 const played=await listen();assert(played.ok&&played.tier==='neural',JSON.stringify(played));await sounds(2);assert.equal(await page.locator('#humanAudioDialog[open]').count(),0);assert.doesNotMatch(await page.locator('#voiceBar').textContent(),/Riverside/);
 await context.route('**/neural-audio/recorded/**',r=>r.abort());assert((await listen()).ok);assert.equal(await device(),1);await context.unroute('**/neural-audio/recorded/**');console.log('ok   a listening question plays without giving the text away');
 // Switched off in the voice centre, and remembered.
 await go('?r=off#/listening');const box=page.locator('#recordedVoice');assert(await box.isChecked());await box.scrollIntoViewIfNeeded();if(shots)await page.screenshot({path:shots+'/switch.png'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await box.uncheck();const before=asked.length;
 await openCase();await page.locator('#detectiveDesk [data-dt="say"]').first().click();await page.waitForFunction(()=>window.device.length===1);assert.equal(asked.length,before,'No recording is fetched');
 await go('?r=on#/listening');assert.equal(await page.locator('#recordedVoice').isChecked(),false);await page.locator('#recordedVoice').check();
 await openCase();await page.locator('#detectiveDesk [data-dt="say"]').first().click();await sounds(1);console.log('ok   the voice centre switches between new and old voices');
 assert.deepEqual(errors,[]);console.log('Recorded voices, '+target+': PASS');
}finally{await browser.close();}

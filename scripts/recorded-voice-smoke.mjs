// The Gemini recordings really sound in the detective bureau, the IELTS pages and the characters' lines, can be switched off, and never leave a button silent.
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
 await context.route('**/neural-audio/recorded/**',r=>r.abort());assert((await listen()).ok);await page.waitForFunction(()=>window.heard.at(-1)?.includes('/neural-audio/lines/gb/'));assert.equal(await device(),0,'the narrator takes over, not the device voice');await context.unroute('**/neural-audio/recorded/**');console.log('ok   a listening question plays without giving the text away');
 // Switched off in the voice centre, and remembered.
 await go('?r=off#/listening');const box=page.locator('#recordedVoice');assert(await box.isChecked());await box.scrollIntoViewIfNeeded();if(shots)await page.screenshot({path:shots+'/switch.png'});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await box.uncheck();const before=asked.length;
 await openCase();await page.locator('#detectiveDesk [data-dt="say"]').first().click();await page.waitForFunction(()=>window.device.length===1);assert.equal(asked.length,before,'No recording is fetched');
 await go('?r=on#/listening');assert.equal(await page.locator('#recordedVoice').isChecked(),false);await page.locator('#recordedVoice').check();
 await openCase();await page.locator('#detectiveDesk [data-dt="say"]').first().click();await sounds(1);console.log('ok   the voice centre switches between new and old voices');
 // Characters: the chosen recordings in the voice centre and in a two-person scene, the approved voices as they were.
 const last=re=>page.waitForFunction(r=>new RegExp(r).test(window.heard.at(-1)||''),re),room=n=>page.locator('#voiceCharacterStudio article').filter({has:page.locator('strong',{hasText:new RegExp('^'+n+'$')})});
 const scene=()=>page.evaluate(async u=>{const {playCharacterScene}=await import(document.querySelector('script[src*="app.js"]')?u+'js/human-audio.js?v='+(await (await fetch(u+'js/app.js')).text()).match(/human-audio\.js\?v=([\w-]+)/)[1]:'');return playCharacterScene([['Cleo','害怕漸露','Safe? Do you have any idea what those seven days were like?'],['Harry','日常','Yeah, that works. See you then.']]);},base);
 const label=()=>page.locator('#humanAudioMetadata').textContent();
 await go('?r=cast#/listening');assert.match(await room('Chloe').textContent(),/Gemini Leda/);await page.locator('[data-human-cast="Chloe"]').click();await last('recorded/characters/chloe-v5-');
 assert.match(await room('Harry').textContent(),/bm_fable/);await page.locator('[data-human-cast="Harry"]').click();await last('neural-audio/characters/harry-v5-');
 assert.match(await room('George').textContent(),/Gemini Achird/);await room('George').locator('button').first().click();await last('recorded/characters/george-v5-');
 if(shots){await room('George').scrollIntoViewIfNeeded();await page.screenshot({path:shots+'/cast.png'});}
 for(const n of ['Draco','Ron']){await page.locator('#voicePerformanceLab article').filter({hasText:n}).locator('button').nth(2).click();await last('recorded/characters/'+n.toLowerCase()+'-(expr|tone)-dry');}
 if(shots){await page.locator('#voicePerformanceLab').scrollIntoViewIfNeeded();await page.screenshot({path:shots+'/tones.png'});}
 assert((await scene()).ok);await last('recorded/characters/chloe-[a-z0-9-]+0s467dfdmvp1m');assert.match(await label(),/Gemini · Leda/);if(shots)await page.screenshot({path:shots+'/scene.png'});await last('neural-audio/characters/harry-v5-');assert.match(await label(),/Kokoro/);
 await page.evaluate(()=>document.getElementById('humanAudioDialog').close());console.log('ok   characters speak with the chosen recordings, approved voices are untouched');
 await context.route('**/neural-audio/recorded/**',r=>r.abort());assert((await scene()).ok);await last('neural-audio/characters/chloe-expr-hesitant-');assert.match(await label(),/Kokoro/);await page.evaluate(()=>document.getElementById('humanAudioDialog').close());
 await page.locator('[data-human-cast="Susie"]').click();await last('neural-audio/characters/susie-v5-');await context.unroute('**/neural-audio/recorded/**');console.log('ok   without the file, the older character voice plays and is named');
 await page.locator('#recordedVoice').uncheck();const asked2=asked.length;assert.match(await room('Chloe').textContent(),/bf_emma/);assert.equal(await page.locator('#voicePerformanceLab article').filter({hasText:'Ron'}).count(),0);
 await page.locator('[data-human-cast="Chloe"]').click();await last('neural-audio/characters/chloe-v5-');assert.equal(asked.length,asked2);await page.locator('#recordedVoice').check();assert.match(await room('Chloe').textContent(),/Gemini Leda/);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));console.log('ok   the switch brings back the older character voices');
 assert.deepEqual(errors,[]);console.log('Recorded voices, '+target+': PASS');
}finally{await browser.close();}

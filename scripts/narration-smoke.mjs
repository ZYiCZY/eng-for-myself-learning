// Presses real listen buttons: a textbook paragraph plays its recording in place, and an unknown word tries Wikimedia Commons before the device voice.
import assert from 'node:assert/strict';import {chromium,webkit} from 'playwright';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium',browser=await({chromium,webkit})[engine].launch(engine==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
try{await Promise.all([['phone',{viewport:{width:390,height:844},hasTouch:true}],['desktop',{viewport:{width:1280,height:850}}]].map(async([name,options])=>{
 const context=await browser.newContext(options),page=await context.newPage(),errors=[],files=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(/neural-audio\/lines/.test(r.url())&&r.ok())files.push(r.url());});
 let online=true;await context.route('https://commons.wikimedia.org/**',r=>online?r.fulfill({headers:{'access-control-allow-origin':'*'},json:{query:{pages:[{title:'File:En-uk-pendulum.ogg',videoinfo:[{extmetadata:{Artist:{value:'A volunteer'},LicenseShortName:{value:'CC0'}},derivatives:[{type:'audio/mpeg',src:'https://upload.wikimedia.org/pendulum.mp3'}]}]}]}}}):r.abort());
 await context.route('https://upload.wikimedia.org/**',r=>r.fulfill({path:'assets/human-audio/tea-gb.mp3',contentType:'audio/mpeg'}));
 await page.addInitScript(()=>{window.robot=[];const fake={speaking:false,pending:false,getVoices:()=>[],speak:u=>window.robot.push(u.text),cancel(){},resume(){}};try{Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});}catch{}});
 for(const [slug,ch] of [['good-morning-rosa',1],['how-memory-works',2]]){
  await page.goto(base+'#/university/'+slug+'/'+ch);const b=page.locator('.up-chapter [data-press-listen="text"]').first();await b.waitFor();const n=files.length;await b.click();
  await page.waitForFunction(()=>document.querySelector('.up-listen.is-playing'));await assert.doesNotReject(async()=>{for(let i=0;i<50&&files.length===n;i++)await page.waitForTimeout(100);assert(files.length>n);},slug+': no recording was played');
  assert.equal(await page.locator('#humanAudioDialog[open]').count(),0,'the page stays in sight');await page.waitForTimeout(3200);
  if(slug!=='good-morning-rosa')assert.equal(await b.textContent(),'■','still marked as playing');await b.click();
 }
 assert.deepEqual(await page.evaluate(()=>window.robot),[]);
 // A long book keeps its sound outside the site; without a connection to it the device reads in place.
 const far=[];let reach=true;await context.route('https://raw.githubusercontent.com/**',r=>{far.push(r.request().url());return reach?r.fulfill({path:'assets/human-audio/northwind-gb.mp3',contentType:'audio/mpeg'}):r.abort();});
 await page.goto(base+'#/university/designing-research/1');const long=page.locator('.up-chapter [data-press-listen="text"]').first();await long.waitFor();await long.click();await page.waitForTimeout(3200);
 assert(far[0]?.includes('/voice-books/gb/'));assert.equal(await long.textContent(),'■');assert.deepEqual(await page.evaluate(()=>window.robot),[]);await long.click();
 reach=false;await page.locator('.up-chapter [data-press-listen="text"]').nth(1).click();await page.waitForFunction(()=>window.robot.length===1);assert.equal(await page.locator('#humanAudioDialog[open]').count(),0);await page.evaluate(()=>{window.robot=[];});
 const say=word=>page.evaluate(async w=>{const src=document.querySelector('script[src*="app.js"]').src,text=await(await fetch(src)).text(),url=text.match(/'\.\/(speech\.js\?v=[^']+)'/)[1],m=await import(new URL(url,src));const r=await m.speakText(w,{accent:'en-GB'});m.stopSpeaking();return r;},word);
 assert.equal((await say('pendulum')).tier,'human');assert.equal((await say('zyzzyva')).tier,'browser-tts');online=false;assert.equal((await say('quokka')).tier,'browser-tts');
 assert.deepEqual(await page.evaluate(()=>window.robot),['zyzzyva','quokka']);assert.deepEqual(errors,[]);await context.close();console.log('ok   '+name);
}));}finally{await browser.close();}
console.log('narration, '+engine+': passed');

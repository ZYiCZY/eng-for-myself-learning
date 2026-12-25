import {chromium,webkit,devices} from 'playwright';
import {asRecorded} from '../js/human-audio.js';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/';
const target=process.env.VOICE_BROWSER||'android-chromium';
const profiles={
 'android-chromium':{engine:chromium,device:devices['Pixel 7'],mobile:true},
 'iphone-webkit':{engine:webkit,device:devices['iPhone 15'],mobile:true},
 'ipad-webkit':{engine:webkit,device:devices['iPad Pro 11'],mobile:true},
 'desktop-chrome':{engine:chromium,device:devices['Desktop Chrome'],channel:'chrome'},
 'desktop-edge':{engine:chromium,device:devices['Desktop Edge'],channel:'msedge'}
};
const profile=profiles[target];assert(profile&&profile.device,'unknown browser profile: '+target);
const browser=await profile.engine.launch({headless:true,...(profile.channel?{channel:profile.channel}:{})});
let page; const errors=[], failedRequests=[]; const stage=process.env.SITE_URL?'deployed':'local';
try{
 const {defaultBrowserType,...device}=profile.device;
 const context=await browser.newContext(device);
 page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('requestfailed',r=>failedRequests.push({url:r.url(),reason:r.failure()?.errorText}));
 page.on('response',r=>{if(r.status()>=400&&/character-voice|\/characters\//.test(r.url()))failedRequests.push({url:r.url(),status:r.status()});});
 const response=await page.goto(base+'#human-audio',{waitUntil:'domcontentloaded',timeout:60000});
 assert(response?.ok(),'site HTML unavailable');
 await page.waitForFunction(()=>window.ecuAppReady===true,{},{timeout:60000});
 await page.locator('#voiceQuickNav').waitFor({timeout:60000});
 await page.locator('#voiceLibraryQuery').waitFor({timeout:60000});
 assert.equal(await page.locator('#voiceQuickNav button[data-human-jump]').count(),5);
 const catalog=await page.evaluate(async()=>{const r=await fetch('./js/character-voice-catalog.js',{cache:'no-store'});if(!r.ok)throw Error('catalog unavailable');return JSON.parse((await r.text()).split('export const CHARACTER_AUDIO = ')[1].trim().replace(/;$/,''));});
 assert(catalog.length>=26,'preview catalog incomplete');
 const capabilities=await page.evaluate(()=>({mp3:document.createElement('audio').canPlayType('audio/mpeg'),secureContext:isSecureContext,microphoneAPI:!!navigator.mediaDevices?.getUserMedia,mediaRecorder:typeof MediaRecorder!=='undefined',recordingFormats:typeof MediaRecorder==='undefined'?[]:['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].filter(x=>MediaRecorder.isTypeSupported(x))}));
 assert(capabilities.mp3,'browser reports no MP3 decoding support');
 console.log('browser capabilities',JSON.stringify({target,...capabilities}));
 const sample=catalog.find(x=>x.character==='Draco'&&x.text.startsWith('I thought you might'));
 assert(sample,'Draco preview missing');
 const search=page.locator('#voiceLibraryQuery');
 await search.fill('sweetheart');
 await page.locator('#voiceLibraryCharacter').selectOption('Luke');
 const rows=page.locator('#voiceLibraryRows article');
 assert(await rows.count()>0,'Luke sweetheart search returned nothing');
 assert((await rows.first().innerText()).toLowerCase().includes('sweetheart'));
 const favorite=rows.first().locator('[data-human-library-favorite]');
 const id=await favorite.getAttribute('data-human-library-favorite');
 await favorite.click();
 await page.locator('#voiceLibraryFavorites').check();
 assert.equal(await rows.count(),1,'favorite filter failed');
 await rows.first().locator('[data-human-library-id]').click();
 const audio=page.locator('#humanAudioElement');
 await page.locator('#humanAudioDialog[open]').waitFor();
 await page.waitForFunction(()=>{const a=document.querySelector('#humanAudioElement');return a&&!a.paused&&a.currentTime>0&&a.readyState>=2;},{},{timeout:30000});
 assert((await audio.evaluate(a=>a.currentSrc)).endsWith(asRecorded(catalog.find(x=>x.id===id)).url.slice(1)),'wrong MP3 source');
 assert.equal(await audio.evaluate(a=>a.playbackRate),1);
 await page.locator('[data-human-close]').click();
 await page.locator('#humanAudioDialog[open]').waitFor({state:'hidden'});
 await rows.first().locator('[data-human-library-shadow]').click();
 await page.locator('#pronunciationModal[open]').waitFor();
 assert.equal(await page.locator('#pronunciationText').inputValue(),catalog.find(x=>x.id===id).text);
 assert(await page.locator('#pronAccentSelect').isDisabled(),'character accent should remain fixed');
 await page.locator('#pronModelBtn').click();
 await page.locator('#humanAudioDialog[open]').waitFor();
 await page.waitForFunction(()=>{const a=document.querySelector('#humanAudioElement');return a&&!a.paused&&a.currentTime>0;},{},{timeout:30000});
 assert((await audio.evaluate(a=>a.currentSrc)).endsWith(asRecorded(catalog.find(x=>x.id===id)).url.slice(1)),'shadowing did not preserve exact clip');
 await page.locator('[data-human-close]').click();
 await page.locator('[data-act="pronClose"]').click();
 await page.locator('[data-human-library-reset]').click();
 await page.locator('#voiceCompareA').selectOption('Draco');
 await page.locator('#voiceCompareB').selectOption('Luke');
 await page.locator('[data-human-review-both]').click();
 await page.locator('#humanAudioDialog[open]').waitFor();
 await page.waitForFunction(()=>{const a=document.querySelector('#humanAudioElement');return document.querySelector('#humanAudioPosition')?.textContent.trim()==='2 / 2'&&a&&!a.paused&&a.currentTime>0&&a.currentSrc.includes('/luke-');},{},{timeout:45000});
 await page.locator('[data-human-close]').click();
 await page.locator('#voiceLibraryQuery').fill('sweetheart');
 await page.locator('#voiceLibraryCharacter').selectOption('Luke');
 await page.locator('#voiceLibraryFavorites').check();
 assert.equal(await rows.count(),1);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#voiceLibraryQuery').waitFor({timeout:60000});
 await page.locator('#voiceLibraryFavorites').check();
 assert.equal(await rows.count(),1,'favorite did not persist');
 assert.equal(await rows.first().locator('[data-human-library-favorite]').getAttribute('data-human-library-favorite'),id);
 assert.equal(errors.length,0,'runtime errors: '+errors.join('; '));
 console.log(JSON.stringify({url:base,catalog:catalog.length,tests:['startup','five voice shortcuts','search','character filter','favorite persistence','MP3 playback time advanced','A/B sequential playback'],runtimeErrors:errors,environment:target+' · desktop engine/device emulation; no physical mobile device',capabilities},null,2));
}catch(err){
 await mkdir('voice-browser-diagnostics',{recursive:true});
 if(page){await page.screenshot({path:'voice-browser-diagnostics/'+stage+'.png',fullPage:true,timeout:10000}).catch(()=>{});}
 await writeFile('voice-browser-diagnostics/'+stage+'.json',JSON.stringify({target,message:err.message,errors,failedRequests,url:page?.url()},null,2));
 throw err;
}finally{await browser.close();}

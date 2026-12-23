// Map residents: Chloe starts clear of the place name, stands in front of it, and her legs move when she walks.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium';
const {defaultBrowserType,...phone}=devices[engine==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await (engine==='webkit'?webkit:chromium).launch();
try{for(const [name,options] of [['phone',phone],['desktop',{viewport:{width:1280,height:900}}]]){
 const context=await browser.newContext(options),page=await context.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#/home/map',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
 await page.locator('.em-player canvas.em-pixel-sprite').waitFor();
 const clear=await page.evaluate(()=>{const a=document.querySelector('.em-player .em-pixel-sprite').getBoundingClientRect(),b=document.querySelector('.em-pin.current').getBoundingClientRect();return {overlap:Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))/a.width,height:a.height};});
 assert(clear.overlap<.35,'Chloe starts behind the place name: '+JSON.stringify(clear));
 const frame=()=>page.evaluate(()=>document.querySelector('.em-player canvas').toDataURL()),still=await frame();
 // A slow software renderer may paint only a few frames a second, so wait for the poses instead of sampling a fixed time.
 await page.evaluate(()=>{window.simTicks=0;const f=()=>{window.simTicks++;requestAnimationFrame(f);};f();});
 await page.keyboard.down('ArrowRight');const frames=new Set(),end=Date.now()+10000;while(frames.size<3&&Date.now()<end){await page.waitForTimeout(60);frames.add(await frame());}
 const walking=await page.evaluate(()=>({ticks:window.simTicks,walking:document.querySelector('.em-player').classList.contains('is-walking')}));await page.keyboard.up('ArrowRight');
 assert(frames.size>=3&&[...frames].some(f=>f!==still),'Walking must change the drawing: '+frames.size+' poses, '+JSON.stringify(walking));
 assert.deepEqual(errors,[]);await context.close();console.log('island residents '+engine+' '+name+': passed');
}}finally{await browser.close();}

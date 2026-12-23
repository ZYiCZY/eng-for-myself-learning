// Opens the mystery shelf from the three places it lives, reads a book from it, and checks the failure path.
// Usage: serve the repository on :8765, then `node scripts/mystery-shelf-smoke.mjs` (optional: ECU_ENGINE=webkit).
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium';
const engine=target==='webkit'?webkit:chromium,{defaultBrowserType,...phone}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const books=JSON.parse(await readFile(new URL('../books/novels/index.json',import.meta.url),'utf8')).books;
const dir='ecu-integration-diagnostics';await mkdir(dir,{recursive:true});
const browser=await engine.launch({headless:true});
const context=await browser.newContext(phone),page=await context.newPage(),errors=[];
page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
const fits=async where=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),where+' overflows');
const goto=async view=>{await page.evaluate(v=>{location.hash='#/'+v;},view);await page.waitForFunction(v=>location.hash==='#/'+v,view);};
try{
 await page.goto(base+'#/reading');await page.waitForFunction(()=>window.ecuAppReady===true);
 // The lift works once its module has loaded, which is after the app reports ready.
 await page.locator('[data-academic-books]').waitFor({state:'attached'});
 await page.locator('[data-astral-floor="2"]').click();
 const shelf=page.locator('#mysteryNovels2F');await shelf.locator('.mystery-book').nth(books.length-1).waitFor();
 assert.equal(await shelf.locator('.mystery-book').count(),books.length);
 await shelf.scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>{const i=document.querySelector('#mysteryNovels2F img');return i?.complete&&i.naturalWidth===280;});
 await fits('2F');await shelf.screenshot({path:dir+'/mystery-2f-'+target+'.png'});
 for(const width of [320,768,1440]){await page.setViewportSize({width,height:900});await fits('2F at '+width);}
 if(target==='chromium')await shelf.screenshot({path:dir+'/mystery-2f-wide.png'});
 await page.setViewportSize(phone.viewport);
 await shelf.locator('[data-open-novel="the-seventh-cup"]').click();
 await page.locator('#novelReaderText').waitFor();
 assert((await page.locator('#novelReaderText').textContent()).includes('Fennel House'));
 assert((await page.locator('.reader-book-name').textContent()).includes('The Seventh Cup'));
 await fits('reader');await page.screenshot({path:dir+'/mystery-reader-'+target+'.png'});
 // The detective bureau offers the same shelf; a classic opens on its first story, with its source shown.
 await goto('mystery');await page.locator('#mysteryNovelsBureau summary').click();
 await page.locator('#mysteryNovelsBureau [data-open-novel="adventures-of-sherlock-holmes"]').click();
 await page.locator('#novelReaderText').waitFor();
 assert((await page.locator('#novelReaderText').textContent()).includes('To Sherlock Holmes she is always'));
 await page.locator('.reader-source a[href*="standardebooks.org"]').waitFor();
 // Opening a book twice continues the same copy, and both stay after a reload with their covers.
 await goto('reading');await page.locator('#mysteryNovels2F [data-open-novel="the-seventh-cup"]').click();
 await page.locator('#novelReaderText').waitFor();
 await page.evaluate(()=>{location.hash='#/home';});await page.reload();await goto('novels');
 const close=page.locator('[data-act="closeNovelReader"],[data-act="closeNovel"]').first();if(await close.isVisible().catch(()=>false))await close.click();
 await page.locator('.book-shelf-card').nth(1).waitFor();
 assert.equal(await page.locator('.book-shelf-card').count(),2);assert.equal(await page.locator('.book-shelf-card .imported-cover img').count(),2);
 await page.screenshot({path:dir+'/mystery-shelf-'+target+'.png'});
 // A failed download says so and can be retried in place.
 await page.route('**/books/novels/index.json',r=>r.abort());await page.reload();
 await page.locator('#mysteryNovels summary').click();const again=page.locator('#mysteryNovels button');await again.waitFor();
 await page.unroute('**/books/novels/index.json');await again.click();
 await page.locator('#mysteryNovels .mystery-book').nth(books.length-1).waitFor();await fits('my shelf');
 assert.deepEqual(errors,[]);
 console.log('Mystery shelf on '+target+': three entrances, reading, source, covers, duplicates, retry and widths: PASS');
}catch(err){await page.screenshot({path:dir+'/mystery-failure-'+target+'.png',fullPage:true}).catch(()=>{});console.error(errors);throw err;}
finally{await browser.close();}

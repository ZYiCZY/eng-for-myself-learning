// The timed TOEIC reading paper on a phone and a computer.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium',shots=process.env.SHOTS;
const {defaultBrowserType,...phone}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await (target==='webkit'?webkit:chromium).launch({headless:true});
try{for(const [name,options] of [['phone',phone],['computer',{viewport:{width:1366,height:800}}]]){
 const context=await browser.newContext(options),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' has no sideways scroll');
 const shot=async n=>shots&&page.screenshot({path:shots+'/'+name+'-'+n+'.png'});
 await page.goto(base+'#/toeic',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
 await page.locator('[data-exam-panel="timed"]').click();await page.locator('#timedFresh').waitFor();await fits();await shot('lobby');
 const before=await page.locator('#timedFresh').textContent();
 await page.locator('[data-timed-start="reading"]').click();await page.locator('#timedQ-0').waitFor();
 await page.locator('[data-timed-index="0"]').first().click();assert.equal(await page.locator('[data-timed-index="0"][aria-pressed="true"]').count(),1);
 await page.locator('.timed-grid [data-timed-move="15"]').click();assert.equal(await page.locator('.timed-q').count(),4,'Part 6 shows its four questions');await fits();await shot('part6');
 await page.locator('[data-timed-index="18"]').nth(2).scrollIntoViewIfNeeded();const y=await page.evaluate(()=>scrollY);
 await page.locator('[data-timed-index="18"]').nth(2).click();assert(Math.abs(await page.evaluate(()=>scrollY)-y)<120,'Choosing an answer keeps the place');
 await page.locator('.timed-grid [data-timed-move="29"]').click();assert(await page.locator('.scenario-doc').count()>=2,'The last set has two or three texts');await fits();
 const q=await page.locator('#timedQ-29').boundingBox();assert(q.y>=0&&q.y<(page.viewportSize().height),'Jumping to a question shows it');await shot('part7');
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
 await page.locator('[data-timed-resume]').first().click();await page.locator('#timedQ-29').waitFor();
 await page.locator('[data-timed-finish]').click();await page.getByText('原始答對').waitFor();
 await page.locator('.timed-review summary').first().click();await page.locator('.timed-review .scenario-doc').first().waitFor();
 await page.locator('.timed-review details:has(.timed-proof) summary').first().click();assert(await page.locator('.timed-proof:visible').count()>=1,'The answer shows its evidence');await fits();await shot('result');
 await page.locator('[data-timed-exit]').click();await page.locator('#timedFresh').waitFor();assert.notEqual(await page.locator('#timedFresh').textContent(),before);
 await page.locator('[data-timed-start="half"]').click();assert.equal(await page.locator('.timed-grid .btn').count(),50);
 await page.goto(base+'#/exams',{waitUntil:'domcontentloaded'});await page.goto(base+'#/toeic',{waitUntil:'domcontentloaded'});
 assert.deepEqual(errors,[]);await context.close();
}console.log('Timed TOEIC reading on phone and computer: PASS '+target);}finally{await browser.close();}

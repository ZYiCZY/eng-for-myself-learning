// ECU University Press in the browser: catalogue, chapter tools, saved work, resume and the shelf copy.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {VOLUMES,TOPICS,LEVELS,pickVolumes} from '../js/university-press.js';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium';
const {defaultBrowserType,...device}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const browser=await (target==='webkit'?webkit:chromium).launch({headless:true}),context=await browser.newContext(device),page=await context.newPage(),errors=[];
page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
const fits=async label=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),label+' overflows');
const studio=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1')||'{}'));
try{
 // 3F of the library leads to the books.
 await page.goto(base+'#/reading',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
 const lift=page.locator('[data-astral-floor="1"]');await page.locator('[data-academic-books]').waitFor({state:'attached'});if(await lift.getAttribute('aria-pressed')!=='true')await lift.click();
 await page.locator('[data-academic-books] [data-press-volume]').nth(VOLUMES.length-1).waitFor();assert.equal(await page.locator('[data-academic-books] [data-press-volume]').count(),VOLUMES.length);await fits('3F shelf');
 // The shelf can be narrowed on this floor as well, and put back.
 await page.locator('[data-academic-books] [data-press-level="A1"]').click();assert.equal(await page.locator('[data-academic-books] [data-press-volume]').count(),pickVolumes({level:'A1'}).length);await page.locator('[data-academic-books] [data-press-level=""]').click();
 await page.locator('[data-astral-floor-panel="1"] [data-entry="university"]').click();
 await page.locator('#universityRoot [data-press-volume]').nth(2).waitFor();await fits('catalogue');
 const shown=()=>page.locator('#universityRoot [data-press-volume]').evaluateAll(n=>n.map(x=>x.dataset.pressVolume).sort());
 for(const [level] of [...LEVELS,['']]){await page.locator('#universityRoot [data-press-level="'+level+'"]').click();assert.deepEqual(await shown(),pickVolumes({level}).map(v=>v.slug).sort(),'level '+level);}
 for(const topic of [...TOPICS,'']){await page.locator('#universityRoot [data-press-topic="'+topic+'"]').click();assert.deepEqual(await shown(),pickVolumes({topic}).map(v=>v.slug).sort(),'subject '+topic);}
 // A subject with no A1 book is switched off, and the choice is still there after reading a book.
 await page.locator('#universityRoot [data-press-level="A1"]').click();assert(await page.locator('#universityRoot [data-press-topic="政治"]').isDisabled());
 // No word of a title is cut on its cover.
 const cutCovers=()=>page.locator('#universityRoot .up-cover strong').evaluateAll(n=>n.filter(x=>x.scrollWidth>x.clientWidth+1||x.parentElement.scrollHeight>x.parentElement.clientHeight+1||x.firstChild.data.split(' ').some((w,i,all)=>{const r=document.createRange(),at=all.slice(0,i).join(' ').length+(i?1:0);r.setStart(x.firstChild,at);r.setEnd(x.firstChild,at+w.length);return r.getClientRects().length>1;})).map(x=>x.textContent));
 await page.locator('[data-press-volume="good-morning-rosa"]').click();await page.locator('.up-contents a').first().click();
 await page.locator('.up-chapter.is-easy .up-zh').first().waitFor();const chinese=()=>page.locator('.up-chapter .up-zh').evaluateAll(n=>n.filter(x=>x.getClientRects().length).length);
 assert(await chinese()>10,'Chinese under each line');await page.locator('[data-press-chinese]').click();assert.equal(await chinese(),0);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('[data-press-chinese]').filter({hasText:'顯示中文'}).click();assert(await chinese()>10);
 await page.goto(base+'#/university');await page.locator('#universityRoot [data-press-level=""]').click();assert.deepEqual(await cutCovers(),[]);
 await page.locator('[data-press-volume="how-memory-works"]').click();
 await page.locator('.up-contents li').nth(7).waitFor();assert.equal(await page.locator('.up-contents li').count(),8);await fits('contents');
 await page.locator('.up-contents a').first().click();
 await page.locator('.up-chapter h1').filter({hasText:/./}).waitFor();
 assert.equal(await page.evaluate(()=>location.hash),'#/university/how-memory-works/1');
 // A tapped word opens the dictionary with this sentence and book.
 await page.locator('.up-chapter [data-press-word="memory"]').first().click();
 await page.locator('#novelModal[open] #nwExample').waitFor();
 assert((await page.locator('#novelModal').innerHTML()).includes('How Memory Works'));
 await page.locator('#novelModal [data-act="closeNovelModal"]').first().click();
 // Vocabulary goes to the word bank with a sentence from the chapter.
 await page.locator('[data-press-save="0"]').click();await page.locator('[data-press-save="0"]').filter({hasText:'已加入'}).waitFor();
 const card=await page.evaluate(()=>{for(let i=0;i<localStorage.length;i++){try{const w=JSON.parse(localStorage.getItem(localStorage.key(i)))?.novelWords?.find(x=>x.bookTitle==='How Memory Works');if(w)return w;}catch{}}});
 assert(card?.zh&&/encod/i.test(card.example),'Saved word keeps its meaning and a chapter sentence');
 // Answers lock, explain and survive a reload; retry clears them.
 const first=page.locator('[data-press-question="0"]');await first.locator('[data-press-pick]').first().click();
 await first.locator('.up-why').waitFor();assert.equal(await first.locator('.is-right').count(),1);assert(await first.locator('[data-press-pick]').first().isDisabled());
 await page.locator('[data-press-writing]').fill('I forgot because I did not encode it.');
 await page.locator('[data-press-done]').click();
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('[data-press-question="0"] .up-why').waitFor();
 assert.equal(await page.locator('[data-press-writing]').inputValue(),'I forgot because I did not encode it.');
 assert.equal(await page.locator('[data-press-done]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-press-retry]').click();assert.equal(await page.locator('.up-why').count(),0);
 assert.deepEqual((await studio())['press:how-memory-works:1'].answers,{});
 // Back returns through the chapters; citations open the reference list without leaving the page.
 await page.locator('.up-nav a').last().click();await page.waitForFunction(()=>location.hash.endsWith('/2')&&document.querySelector('.up-chapter header small')?.textContent.includes('Chapter 2'));
 assert(await page.evaluate(()=>window.scrollY<5),'A new chapter starts at the top');
 await page.locator('[data-press-ref]').first().click();assert(await page.locator('.up-refs').evaluate(n=>n.open));assert.equal(await page.evaluate(()=>location.hash),'#/university/how-memory-works/2');
 await page.goBack();await page.waitForFunction(()=>document.querySelector('.up-chapter header small')?.textContent.includes('Chapter 1'));
 // Every chapter renders inside a narrow phone.
 await page.setViewportSize({width:320,height:640});
 // At a reader's pace, still far faster than a person: WebKit ignores moves beyond 200 in ten seconds, and there are more chapters than that.
 for(const {slug,chapters=8} of VOLUMES)for(let n=1;n<=chapters;n++){
  await page.waitForTimeout(60);
  await page.evaluate(h=>{location.hash=h;},'#/university/'+slug+'/'+n);
  await page.waitForFunction(([s,n])=>location.hash.endsWith(s+'/'+n)&&document.querySelector('.up-chapter header small')?.textContent.endsWith('Chapter '+n)&&document.querySelectorAll('.up-question').length>=3,[slug,n]);
  await fits(slug+' '+n);
 }
 await page.setViewportSize(device.viewport);
 // The contents page resumes, and the shelf copy opens in the ordinary reader without duplicates.
 for(let i=0;i<2;i++){
  await page.goto(base+'#/university/designing-research',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
  assert((await page.locator('.up-title .btn.primary').textContent()).includes('繼續第 8 章'));
  // Adding a book stays on this page and says so; opening it is a separate step, and 上一頁 leads back here.
  if(!i){await page.locator('[data-open-press]:enabled').click();}
  const kept=page.locator('[data-press-onshelf]');await kept.getByText('已加入書架').waitFor();assert.equal(await page.evaluate(()=>location.hash),'#/university/designing-research');assert.equal(await page.locator('[data-open-press]').count(),0);
  const down=await page.evaluate(()=>{window.scrollTo(0,120);return scrollY;});
  await kept.locator('[data-open-book]').click();await page.locator('#novelReaderText').waitFor();
  await page.setViewportSize({width:320,height:640});await fits('reader with 上一頁');await page.setViewportSize(device.viewport);
  assert.equal(await page.locator('.reader-top [data-act="closeBook"]').count(),1);
  assert((await page.locator('.reader-book-name').textContent()).includes('Designing Research'));
  await page.locator('[data-act="readerBack"]').click();await kept.getByText('已加入書架').waitFor();assert.equal(await page.evaluate(()=>location.hash),'#/university/designing-research');
  await page.waitForFunction(y=>Math.abs(scrollY-y)<3,down);
  // 書庫 is the other way out: the shelf itself, where there is no 上一頁.
  await kept.locator('[data-open-book]').click();await page.locator('.reader-top [data-act="closeBook"]').click();await page.locator('.book-shelf-card').first().waitFor();
  await page.locator('.book-shelf-card [data-open-book]').first().click();await page.locator('#novelReaderText').waitFor();assert.equal(await page.locator('[data-act="readerBack"]').count(),0);
 }
 await page.goto(base+'#/university',{waitUntil:'domcontentloaded'});await page.locator('[data-press-volume="designing-research"]').getByText('已在書架').waitFor();
 await page.goto(base+'#/novels');await page.locator('[data-act="closeBook"]').click().catch(()=>{});
 assert.equal(await page.locator('.book-shelf-card').filter({hasText:'Designing Research'}).count(),1);
 // Exam line: notes, a round with a miss, and the date it comes back.
 await page.goto(base+'#/university',{waitUntil:'domcontentloaded'});await page.locator('a[href="#/university/exam"]').click();
 await page.locator('[data-exam-subject]').nth(7).waitFor();await fits('exam overview');
 await page.setViewportSize({width:320,height:640});
 for(const id of ['ds','mis','stat','net','os','db','algo','cs']){await page.evaluate(h=>{location.hash=h;},'#/university/exam/'+id);await page.locator('.up-exam a[href^="#/university/"]').last().waitFor();await fits('exam '+id);}
 await page.setViewportSize(device.viewport);
 await page.locator('[data-exam-start]').click();
 for(let i=0;i<10;i++){
  await page.locator('[data-exam-at]').filter({hasText:'第 '+(i+1)+'／'}).waitFor();await page.locator('[data-exam-pick]').first().click();
  assert.equal(await page.locator('.up-exam .is-right').count(),1);assert(await page.locator('[data-exam-pick]').first().isDisabled());await page.locator('[data-exam-next]').click();
 }
 await page.getByRole('heading',{name:'這一輪做完了'}).waitFor();
 const kept=Object.entries(await studio()).filter(([k])=>k.startsWith('press-exam:cs:')).map(([,v])=>v);
 assert.equal(kept.length,10);assert(kept.every(v=>v.seen===1&&/^\d{4}-\d\d-\d\d$/.test(v.due)&&v.box===(v.last==='right'?1:0)));
 await page.locator('[data-exam-home]').click();await page.getByText('做過 10／').first().waitFor();
 // Written question: the draft is kept, the answer stays hidden until asked for, and the score sets the next date.
 await page.locator('[data-exam-written]').first().click();await page.setViewportSize({width:320,height:640});await fits('written question');
 assert(await page.locator('[data-exam-answer]').isHidden());await page.locator('[data-exam-writing]').fill('1101.101');await page.getByText('已存在這台裝置').waitFor();
 await page.reload();await page.locator('[data-exam-written]').filter({hasText:'寫到一半'}).click();assert.equal(await page.locator('[data-exam-writing]').inputValue(),'1101.101');
 await page.locator('[data-exam-reveal]').click();await fits('worked answer');for(const n of [0,1,2,3])await page.locator('[data-exam-mark="'+n+'"]').check();
 assert.equal(await page.locator('[data-exam-score]').innerText(),'8／10 分');await page.locator('[data-exam-record]').click();await page.locator('[data-exam-written]').filter({hasText:'上次 8／10 分'}).waitFor();
 const draft=(await studio())['press-written:cs:0'];assert.equal(draft.box,1);assert.equal(draft.text,'1101.101');assert.deepEqual(draft.ticks,[true,true,true,true,false]);
 await page.locator('[data-exam-written]').first().click();await page.locator('[data-exam-again]').click();assert.equal(await page.locator('[data-exam-writing]').inputValue(),'');await page.locator('.up-model summary').click();await page.locator('.up-previous').filter({hasText:'1101.101'}).waitFor();
 await page.setViewportSize(device.viewport);
 // A failed download says so and can be retried.
 await page.route('**/books/press/**',r=>r.abort());await page.goto(base+'#/home');await page.reload();
 await page.goto(base+'#/university/how-memory-works');const again=page.getByRole('button',{name:'再試一次'});await again.waitFor();
 await page.unroute('**/books/press/**');await again.click();await page.locator('.up-contents li').first().waitFor();
 assert.equal(errors.length,0,errors.join('; '));
 console.log('ECU University Press passed on '+target);
}catch(e){
 await mkdir('ecu-integration-diagnostics',{recursive:true});
 await page.screenshot({path:'ecu-integration-diagnostics/press-'+target+'.png'}).catch(()=>{});
 await writeFile('ecu-integration-diagnostics/press-'+target+'.json',JSON.stringify({message:e.message,errors,url:page.url()},null,2));
 throw e;
}finally{await browser.close();}

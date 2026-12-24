// Selecting English text on a phone shows its meaning in every kind of article, and says so when the dictionary cannot be reached.
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',target=process.env.ECU_ENGINE||'chromium',shots=process.env.SHOTS;
const {defaultBrowserType,...device}=devices['iPhone 15'];
const browser=await (target==='webkit'?webkit:chromium).launch({headless:true}),errors=[];
// WebKit reports a download of our own that a reload cut short as an access control error.
const cutShort=m=>target==='webkit'&&m.includes(new URL(base).host+'/')&&m.endsWith('due to access control checks.');
const open=async()=>{const context=await browser.newContext(device),page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>{if(!cutShort(e.message))errors.push(e.message);});return {context,page};};
const go=async(page,path)=>{await page.goto(base+path,{waitUntil:'domcontentloaded'});if(path.startsWith('#'))await page.waitForFunction(()=>window.ecuAppReady===true);};
// Automated browsers have no long-press menu, so the selection a long press makes is set directly.
const select=(page,root,word)=>page.evaluate(([root,word])=>{
 for(const box of document.querySelectorAll(root)){const walk=document.createTreeWalker(box,4);let n;while(n=walk.nextNode()){const i=n.data.search(new RegExp('\\b'+word+'\\b'));if(i<0)continue;
  n.parentElement.scrollIntoView({block:'center'});const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+word.length);const s=getSelection();s.removeAllRanges();s.addRange(r);
  return {text:s.toString(),selectable:getComputedStyle(n.parentElement).webkitUserSelect!=='none'&&!n.parentElement.closest('button')};}}
 return null;},[root,word]);
// The news changes every day, and a short summary may hold none of the longer words: then a small one, which every summary has.
const plain=(page,root)=>page.evaluate(root=>{for(const words of [/\b(people|world|government|because|between|before|through|should|their|which|with|from)\b/,/\b(the|and|of|in|to|is)\b/])for(const box of document.querySelectorAll(root)){const walk=document.createTreeWalker(box,4);let n;while(n=walk.nextNode()){if(n.parentElement.closest('.word-hit,button,a'))continue;const m=n.data.match(words);if(m)return m[0];}}},root);
const picture=async(page,name)=>{if(shots){await mkdir(shots,{recursive:true});await page.screenshot({path:shots+'/'+name+'.png'});}};
const inView=async(page,selector)=>assert(await page.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+8);return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&n.contains(hit);}),selector+' is on screen and uncovered');
const wordShows=async(page,bar)=>page.waitForFunction(b=>getSelection().getRangeAt(0).getBoundingClientRect().bottom<=document.querySelector(b).getBoundingClientRect().top,bar);
const meaning=async(page,where)=>{await page.locator(where+' .lookup-zh').waitFor();assert.match(await page.locator(where+' .lookup-zh').textContent(),/[\u3400-\u9fff]/);};
try{
 const {context,page}=await open();
 // Magazine lesson, story lesson and ECU textbook.
 for(const [path,root,name] of [['#/press/press-oecd-ai-20260119','.lesson-reader-text','press'],['#/cinema/ep01','.lesson-reader-text','cinema'],['#/university/how-memory-works/1','.up-chapter p','university']]){
  await go(page,path);await page.locator(root).first().waitFor();
  const word=await plain(page,root),picked=await select(page,root,word);assert.deepEqual(picked,{text:word,selectable:true},name);
  await meaning(page,'.lookup-bar');assert.equal(await page.locator('.lookup-top strong').textContent(),word);await inView(page,'.lookup-bar');await wordShows(page,'.lookup-bar');await picture(page,name);
  await page.locator('.lookup-bar .btn.primary').click();await page.locator('#novelModal[open] #nwExample').waitFor();
  assert((await page.locator('#nwExample').inputValue()).includes(word),'The sentence comes along');assert.equal(await page.locator('.lookup-bar').count(),0);
  await page.locator('#novelModal [data-act="closeNovelModal"]').first().click();
 }
 // Marked words can be selected too, still open their card on a tap, and from the keyboard.
 await go(page,'#/press/press-oecd-ai-20260119');const hit=page.locator('.word-hit').first();await hit.waitFor();
 const marked=await hit.textContent();assert.deepEqual(await select(page,'.word-hit',marked),{text:marked,selectable:true});await meaning(page,'.lookup-bar');
 await page.locator('.lookup-bar [aria-label="關閉"]').click();await page.evaluate(()=>getSelection().removeAllRanges());
 await hit.tap();await page.locator('#wordModal[open]').waitFor();await page.evaluate(()=>document.querySelector('#wordModal').close());
 await hit.focus();await page.keyboard.press('Enter');await page.locator('#wordModal[open]').waitFor();await page.evaluate(()=>document.querySelector('#wordModal').close());
 // A whole paragraph is not a word.
 await page.evaluate(()=>getSelection().selectAllChildren(document.querySelectorAll('.lesson-reader-text p')[2]));await page.getByText('選太長了').waitFor();
 // The front page of the newspaper, then a news story in the shared reader, which keeps its own bar.
 await go(page,'open-knowledge.html');await page.locator('.np-lead p').first().waitFor();
 await select(page,'.np-lead p',await plain(page,'.np-lead p'));await meaning(page,'.lookup-bar');await inView(page,'.lookup-bar');
 await page.locator('[data-open-article]').first().click();await page.locator('#novelReaderText').waitFor();
 await select(page,'#novelReaderText',await plain(page,'#novelReaderText'));await meaning(page,'#readerSelectionMeaning');
 assert.equal(await page.locator('.lookup-bar').count(),0);await inView(page,'#readerSelection');await wordShows(page,'#readerSelection');await picture(page,'news');
 // The dictionary has a visible door in the side menu and in the feature search.
 await go(page,'#/reading');await page.locator('#menuBtn').click();await page.locator('.nav-dictionary').click();
 await page.locator('#novelModal[open] [data-act="installFullOffline"]').waitFor();await page.getByText('有網路時不用下載就能查').waitFor();await picture(page,'dictionary');
 await context.close();
 // Offline without a downloaded dictionary: say so, offer the way out, and find the word once the network is back.
 const cut=await open(),blocked=/dict\/generated|dictionaryapi|ecdict/i;
 await cut.context.route(blocked,r=>r.abort());await go(cut.page,'#/cinema/ep01');await cut.page.locator('.lesson-reader-text').waitFor();
 await select(cut.page,'.lesson-reader-text',await plain(cut.page,'.lesson-reader-text'));await cut.page.locator('.lookup-bar').getByText('現在連不上字典').waitFor();await picture(cut.page,'offline');
 await cut.context.unroute(blocked);await cut.page.getByRole('button',{name:'再試一次'}).click();await meaning(cut.page,'.lookup-bar');
 // Download it (two parts stand in for all 702), then look a word up with the network cut again.
 await cut.context.route('**/dict/generated/manifest.json',r=>r.fulfill({json:{version:1,wordCount:2,shards:['be','wo']}}));
 await cut.context.route(/dict\/generated\/(be|wo)\.json/,r=>r.fulfill({json:r.request().url().endsWith('be.json')?{because:['因為','','','']}:{world:['世界','','','']}}));
 await go(cut.page,'#/reading');await cut.page.reload({waitUntil:'domcontentloaded'});await cut.page.waitForFunction(()=>window.ecuAppReady===true);
 await cut.page.locator('.mobile-bar [data-act="openGlobalDictionary"]').click();cut.page.once('dialog',d=>d.accept());await cut.page.locator('#novelModal [data-act="installFullOffline"]').click();
 await cut.page.locator('#novelModal [data-dict-status]').getByText('離線字典下載完成').waitFor();
 await cut.context.route(blocked,r=>r.abort());await cut.page.reload({waitUntil:'domcontentloaded'});await cut.page.waitForFunction(()=>window.ecuAppReady===true);
 await cut.page.locator('.mobile-bar [data-act="openGlobalDictionary"]').click();await cut.page.locator('#globalDictQuery').fill('because');await cut.page.locator('[data-act="globalDictSearch"]').click();
 await cut.page.locator('#globalDictResult .word-zh').getByText('因為').waitFor();
 assert.deepEqual(errors,[]);console.log('Selection lookup verified in '+target);
}finally{await browser.close();}

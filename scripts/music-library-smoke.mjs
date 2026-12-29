// "My music" from the ♫ panel and from the island: bring songs in, sort them, make a playlist, and find the same library in both places and after a reload.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const pw=createRequire(import.meta.url)('playwright'),engine=process.env.ECU_ENGINE||'chromium',base=process.env.SITE_URL||'http://127.0.0.1:8765/',shots=process.env.SHOTS;
// A quiet second of sound; each file is a little different, so none is taken for a copy of another.
const wav=n=>{const b=Buffer.alloc(44+16000);b.write('RIFF',0);b.writeUInt32LE(36+16000,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(16000,40);b.writeInt16LE(n,44);return b;};
const song=(name,n)=>({name,mimeType:'audio/wav',buffer:wav(n)});
const browser=await pw[engine].launch(engine==='chromium'?{args:['--autoplay-policy=no-user-gesture-required']}:{});
// WebKit reports a download of our own that a reload cut short as an access control error.
const cutShort=m=>engine==='webkit'&&m.includes(new URL(base).host+'/')&&m.endsWith('due to access control checks.');
const run=async(name,viewport)=>{
 const ctx=await browser.newContext({viewport,hasTouch:name==='phone',serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];page.setDefaultTimeout(20000);page.on('pageerror',e=>{if(!cutShort(e.message))errors.push(e.message);});
 const shot=n=>shots?page.screenshot({path:`${shots}/${n}-${name}.png`}):null,ok=t=>console.log('ok   '+name+' '+t);
 const open=async()=>{await page.goto(base+'#/learn',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await ear();};
 const tab=t=>page.locator('.mini-tabs button',{hasText:t}).click();
 const ear=async()=>{await page.locator('[data-mini-open]:visible').first().click();await tab('我的音樂');};
 const box=page.locator('.mini-player'),row=(t,b=box)=>b.locator('.ml-song',{hasText:t}),said=async t=>{const n=box.locator('.ml-note[role=status]');await n.filter({hasText:t}).waitFor().catch(async()=>{throw Error('wanted “'+t+'”, the panel says “'+await n.textContent()+'”');});};
 const fits=async()=>{const r=await page.evaluate(()=>{const p=document.querySelector('.mini-player').getBoundingClientRect(),g=document.querySelector('.mini-page');return [p.left>=0,p.right<=innerWidth,p.bottom<=innerHeight+1,g.scrollWidth<=g.clientWidth+1,document.documentElement.scrollWidth<=innerWidth+1];});assert(r.every(Boolean),'the panel fits: '+r);};
 // A list made in the phone's Music app before this change must still be there.
 await ctx.addInitScript(()=>{if(!localStorage.getItem('ecu-local-playlists-v2'))localStorage.setItem('ecu-local-playlists-v2',JSON.stringify({lists:[{id:'default',name:'舊清單',ids:[]}],active:'default'}));});
 if(name==='desktop')await ctx.addInitScript(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,...a){if(v?.file instanceof Blob)throw new DOMException('no files here','DataCloneError');return put.call(this,v,...a);};}); // as in a private window of Safari
 await open();await box.getByRole('button',{name:/^舊清單/}).waitFor();
 await box.locator('input[type=file]').setInputFiles([song('Rain Walk.wav',1),song('Bus Home.wav',2),song('Rain Again.wav',1),{name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('no')}]);
 await said('匯入了 2 首；1 首已經有了；1 個不是能播的音樂檔');assert.equal(await box.locator('.ml-song').count(),2);await fits();await shot('music-imported');ok('songs come in from the ♫ panel, copies and other files are refused');
 await box.getByRole('button',{name:'＋ 新分類'}).click();await box.getByLabel('新分類的名稱').fill('讀書用');await box.getByRole('button',{name:'好',exact:true}).click();
 await box.getByRole('button',{name:'讀書用'}).and(box.locator('[aria-pressed=true]')).waitFor();await box.getByRole('button',{name:'我匯入的',exact:true}).click();
 for(const t of ['Rain Walk','Windsor Morning']){if(t[0]==='W')await tab('歌曲');await box.getByLabel('整理 '+t).click();await box.locator('.ml-more select').selectOption({label:'讀書用'});await box.getByLabel('整理 '+t).click();}
 await tab('我的音樂');await box.getByRole('button',{name:'讀書用'}).click();assert.equal(await box.locator('.ml-song').count(),2);ok('a category holds her song and a built-in one');
 await box.getByRole('button',{name:'我匯入的',exact:true}).click();await box.getByLabel('整理 Bus Home').click();await fits();await shot('music-sort');
 await box.locator('.ml-more').getByRole('button',{name:'＋ 新清單'}).click();await box.getByLabel('新播放清單的名稱').fill('通勤');await box.getByRole('button',{name:'好',exact:true}).click();await box.locator('.ml-more').getByRole('button',{name:'✓ 通勤'}).waitFor();
 await box.getByLabel('整理 Rain Walk').click();await box.locator('.ml-more').getByRole('button',{name:'＋ 通勤'}).click();
 await box.getByRole('button',{name:'通勤（2）',exact:true}).click();await box.getByLabel('整理 Rain Walk').click();await box.getByRole('button',{name:'↑ 往前'}).click();
 assert.match(await box.locator('.ml-song').first().textContent(),/Rain Walk/);await box.getByLabel('歌名').fill('Rain Walk Two');await box.getByLabel('歌手').fill('Me');await box.getByRole('button',{name:'儲存'}).click();await said('改好了');await row('Rain Walk Two').waitFor();ok('a playlist is made, filled and put in order, and a song is renamed');
 if(engine==='chromium'){await box.getByRole('button',{name:'▶ 播放這 2 首'}).click();
  const played=[];for(let i=0;i<60&&played.length<3;i++){const id=await page.evaluate(()=>window.ecuMusic.musicState().track.title);if(played.at(-1)!==id)played.push(id);await page.waitForTimeout(100);}
  assert.deepEqual(played,['Rain Walk Two','Bus Home','Rain Walk Two'],'the list plays round');ok('the playlist plays its own songs and goes round');}
 await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);await ear();await box.getByRole('button',{name:'通勤（2）',exact:true}).click();assert.match(await box.locator('.ml-song').first().textContent(),/Rain Walk Two/);await box.getByRole('button',{name:/^舊清單/}).waitFor();ok('everything is still there after a reload');
 await box.locator('.mini-close').click();await page.evaluate(()=>{location.hash='#/home';});const f=page.frameLocator('#townHost iframe');await page.waitForFunction(()=>document.querySelector('#townHost iframe')?.contentWindow?.__ready,null,{timeout:60000});
 const inside=page.frames().find(x=>/\/town\//.test(x.url()));await inside.evaluate(()=>window.__town.G.listen());const deck=f.locator('.deck');await deck.locator('.tabs button',{hasText:'My music'}).click();
 await deck.getByRole('button',{name:'通勤（2）',exact:true}).click();await row('Rain Walk Two',deck).waitFor();
 await deck.locator('.ml input[type=file]').setInputFiles([song('Harbour Lights.wav',5)]);await deck.getByRole('button',{name:'通勤（3）',exact:true}).waitFor();
 await row('Harbour Lights',deck).scrollIntoViewIfNeeded();const over=()=>inside.evaluate(()=>{const b=document.querySelector('#sheet .body'),edge=b.getBoundingClientRect().right;return b.scrollWidth<=b.clientWidth+1?'':b.scrollWidth+' in '+b.clientWidth+': '+[...b.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>edge+1).slice(0,4).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right-edge)).join(', ');});
 let wide=await over();for(let i=0;wide&&i<20;i++){if(!i)console.log('note '+name+' the panel is still settling: '+wide);await page.waitForTimeout(250);wide=await over();}assert.equal(wide,'','the panel fits the island sheet');await shot('music-island');ok('the island shows the same lists, and a song brought in there joins the open one');
 await row('Harbour Lights',deck).locator('.ml-play').click();if(engine==='chromium')await page.waitForFunction(()=>window.ecuMusic.musicState().track.title==='Harbour Lights');
 await page.evaluate(()=>{window.ecuMusic.pauseMusic();location.hash='#/learn';});await ear();await box.getByRole('button',{name:'通勤（3）',exact:true}).click();await box.getByLabel('整理 Harbour Lights').click();await box.getByRole('button',{name:'刪除這首'}).click();await box.getByRole('button',{name:/再按一次刪除/}).click();await said('刪除了');
 await box.getByRole('button',{name:'通勤（2）',exact:true}).waitFor();await box.getByRole('button',{name:'刪除清單'}).click();await box.getByRole('button',{name:/再按一次刪除/}).click();await box.getByRole('button',{name:'我匯入的',exact:true}).click();assert.equal(await box.locator('.ml-song').count(),2);ok('a song and a list are deleted on the second tap, and the other songs stay');
 // More songs than the old limit of a hundred, then several deleted at once.
 const mine=()=>page.evaluate(()=>window.ecuMusic.library.songs('local').length),kept=()=>page.evaluate(()=>new Promise((y,n)=>{const r=indexedDB.open('ecu-private-music',1);r.onerror=n;r.onsuccess=()=>{const q=r.result.transaction('tracks').objectStore('tracks').count();q.onsuccess=()=>{r.result.close();y(q.result);};};}));
 await box.locator('input[type=file]').setInputFiles(Array.from({length:120},(_,i)=>song('Tape '+String(i+1).padStart(3,'0')+'.wav',100+i)));await said('匯入了 120 首');assert.equal(await box.locator('.ml-song').count(),122);
 await page.reload();await page.waitForFunction(()=>window.ecuAppReady===true);await ear();await row('Tape 120').waitFor();assert.equal(await mine(),122);ok('122 songs come in and are all there after a reload');
 await box.getByRole('button',{name:'選取多首'}).click();const del=n=>box.getByRole('button',{name:'刪除 '+n+' 首',exact:true}),sure=n=>box.getByRole('button',{name:new RegExp('^再按一次，刪除 '+n+' 首')});assert(await del(0).isDisabled());
 for(const t of ['Tape 001','Tape 002','Tape 003'])await row(t).locator('.ml-play').click();await row('Tape 003').locator('.ml-play').click();assert.equal(await box.locator('.ml-song.picked').count(),2);await row('Tape 090').scrollIntoViewIfNeeded();const reach=await del(2).evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});assert(reach,'the delete button stays in reach far down the list');await fits();await shot('music-pick');
 await del(2).click();assert.equal(await mine(),122,'the first tap deletes nothing');await sure(2).click();await said('刪除了 2 首');assert.equal(await mine(),120);assert.equal(await row('Tape 001').count(),0);await row('Tape 003').waitFor();
 await box.getByLabel('搜尋我的音樂').fill('tape');await box.getByRole('button',{name:'選取多首'}).click();await box.getByRole('button',{name:'全選這 118 首'}).click();await del(118).click();await sure(118).click();await said('刪除了 118 首');
 await box.getByLabel('搜尋我的音樂').fill('');assert.equal(await box.locator('.ml-song').count(),2);assert.equal(await kept(),2,'gone from the browser too');
 await box.getByRole('button',{name:'讀書用'}).click();await box.getByRole('button',{name:'選取多首'}).click();assert(await row('Windsor Morning').locator('.ml-play').isDisabled(),'a built-in song cannot be deleted');await box.getByRole('button',{name:'完成',exact:true}).click();ok('several songs, or all that a search finds, are deleted together and the rest stay');
 assert.deepEqual(errors,[]);await ctx.close();};
const results=await Promise.allSettled([run('phone',{width:360,height:740}),run('desktop',{width:1280,height:800})]);await browser.close();const bad=results.filter(r=>r.status==='rejected');for(const r of bad)console.error(r.reason);if(bad.length)process.exit(1);
console.log('my music, '+engine+': passed');

// Works through every app on the island phone: taps the real buttons, then checks the result the player sees.
// Usage: serve the repository on :8765, then `node scripts/phone-apps-smoke.mjs` (optional: PHONE_APP=ig, ECU_ENGINE=webkit).
import {chromium,webkit,devices} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/';
const target=process.env.ECU_ENGINE||'chromium',only=process.env.PHONE_APP||'';
const engine=target==='webkit'?webkit:chromium;
const {defaultBrowserType,...device}=devices[target==='webkit'?'iPhone 15':'Pixel 7'];
const dir='phone-apps-diagnostics/'+target;await mkdir(dir,{recursive:true});
const browser=await engine.launch({headless:true});
const results=[];
// Island time follows Taipei by default, so these are 10:30 and 19:30 on the island.
const MORNING='2026-12-22T02:30:00Z',EVENING='2026-12-22T11:30:00Z';
const RSS='<?xml version="1.0"?><rss><channel><item><title>Episode One</title><pubDate>Mon, 21 Dec 2026 10:00:00 GMT</pubDate><link>https://example.com/1</link><enclosure url="https://example.com/1.mp3"/></item></channel></rss>';

function wav(seconds=1){
 const n=8000*seconds,b=Buffer.alloc(44+n,128);
 b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);
 b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b;
}
// A new query each time: going to a new #hash alone keeps the old page, whose late hashchange would close the phone again.
let visits=0;
async function session(time){
 const context=await browser.newContext({...device,acceptDownloads:true}),page=await context.newPage(),errors=[];
 page.setDefaultTimeout(target==='webkit'?15000:6000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))errors.push(r.status()+' '+r.url());});
 page.on('dialog',d=>d.accept());
 const cors={'access-control-allow-origin':'*'};
 await context.route(url=>!url.href.startsWith(base)&&/^https?:/.test(url.href),route=>{
  const url=route.request().url();
  if(url.includes('radio-browser.info'))return route.fulfill({headers:cors,json:[{name:'Test Radio',url_resolved:'https://example.com/live.mp3',codec:'MP3',country:'UK',language:'english'}]});
  if(url.includes('itunes.apple.com'))return route.fulfill({headers:cors,json:{results:[{collectionName:'Test Podcast',artistName:'ECU',feedUrl:'https://example.com/feed.xml'}]}});
  if(url.endsWith('feed.xml'))return route.fulfill({headers:cors,contentType:'text/xml',body:RSS});
  if(/youtube|music\.apple/.test(url))return route.fulfill({contentType:'text/html',body:'<p>player</p>'});
  return route.abort();
 });
 await page.clock.install({time:new Date(time)});
 const phone=page.locator('.iphone16-screen'),view=phone.locator('.iphone16-viewport');
 const t={page,phone,view,errors,
  async load(){await page.goto(base+'?visit='+(++visits)+'#/home/map',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true,null,{timeout:30000});
   await page.evaluate(()=>{const b=document.createElement('button');b.dataset.islandMode='phone';document.body.append(b);b.click();b.remove();});await phone.waitFor();},
  // Find and click in one step: a re-render in between would leave the click on a button that is no longer on the page.
  async home(){await phone.locator('.iphone16-homebar').waitFor({state:'attached'});await page.evaluate(()=>document.querySelector('.iphone16-screen .iphone16-homebar').click());await phone.locator('.ip-homescreen').waitFor();},
  async open(label){if(!await phone.count())await t.load();await t.home();await phone.locator('.ip-app-tile[aria-label="'+label+'"]').click();},
  toast:async re=>{await page.waitForFunction(([s,f])=>new RegExp(s,f).test(document.getElementById('toast')?.textContent||''),[re.source,re.flags]);},
  btn:(name,root=view)=>root.getByRole('button',{name,exact:typeof name==='string'}).first(),
  title:async re=>{await view.locator('.ip-appbar-title strong').filter({hasText:re}).waitFor();},
  fold:async name=>{const d=view.locator('.media-fold',{has:page.locator('summary',{hasText:name})}).first();if(!await d.evaluate(x=>x.open))await d.locator('summary').first().click();},
  async say(root,text){await root.locator('input,textarea').first().fill(text);await root.locator('button').first().click();},
  async snap(n=1){await t.open('相機');for(let i=0;i<n;i++)await t.btn('拍下此刻').click();}
 };
 await t.load();return {context,t};
}
const suites=[];
const app=(id,time,steps)=>suites.push({id,time,steps});

app('home',MORNING,[
 ['每個圖示都會打開對應畫面',async t=>{
  const labels=await t.phone.locator('.ip-app-tile').evaluateAll(a=>a.map(x=>x.getAttribute('aria-label')));
  assert.equal(new Set(labels).size,17);
  for(const label of labels){
   await t.open(label);
   if(label==='Threads Library')await t.page.locator('#knowledgeRoot').waitFor();
   else if(['行事曆','朋友家'].includes(label)){await t.phone.waitFor({state:'detached'});assert.ok(await t.page.locator('#app .card').count());}
   else assert.equal(await t.phone.locator('.ip-homescreen').count(),0,label);
   await t.load();
  }
 }],
 ['鎖定畫面：點通知進入 App、向上開啟回桌面',async t=>{
  await t.page.locator('[data-phone-app="lock"]').click();
  await t.view.locator('.ip-lock-notices button').first().click();
  assert.equal(await t.view.locator('.ip-lockscreen').count(),0);
  await t.page.locator('[data-phone-app="lock"]').click();await t.view.locator('.ip-unlock').click();
  await t.phone.locator('.ip-homescreen').waitFor();
 }],
 ['開著手機時時鐘會往前走，且不清掉輸入中的文字',async t=>{
  await t.open('X');await t.view.locator('.ip-micro-compose textarea').fill('draft');
  const before=await t.phone.locator('.iphone16-time').innerText();
  await t.page.clock.fastForward(130000);
  await t.page.waitForFunction(old=>document.querySelector('.iphone16-time')?.textContent!==old,before);
  assert.equal(await t.view.locator('.ip-micro-compose textarea').inputValue(),'draft');
 }],
 ['全螢幕切換',async t=>{
  await t.page.locator('[data-phone-expand]').click();await t.page.locator('.phone-fullscreen').waitFor();
  await t.page.locator('[data-phone-expand]').click();await t.page.locator('.iphone16-stage:not(.phone-fullscreen)').waitFor();
 }]
]);
app('notifications',EVENING,[
 ['清除單則通知',async t=>{
  await t.open('通知');const rows=t.view.locator('.ip-notice-row'),n=await rows.count();assert.ok(n>1);
  await t.btn('清除').click();await t.page.waitForFunction(k=>document.querySelectorAll('.ip-notice-row').length===k,n-1);
 }],
 ['點通知打開內容並標為已讀',async t=>{
  await t.open('通知');const id=await t.view.locator('.ip-notice-main').first().getAttribute('data-social-notice');
  await t.view.locator('.ip-notice-main').first().click();assert.equal(await t.view.locator('.ip-notice-row').count(),0);
  await t.open('通知');assert.equal(await t.view.locator('[data-social-notice="'+id+'"]').count(),0);
 }]
]);
app('settings',MORNING,[
 ['桌布、勿擾、暱稱會儲存，重新載入仍在',async t=>{
  await t.open('設定');await t.view.locator('#phoneWallpaper').selectOption('ocean');await t.view.locator('#phoneDnd').check();
  await t.view.locator('summary',{hasText:'聯絡人暱稱'}).click();await t.view.locator('#phoneNickPerson').selectOption('Draco');await t.view.locator('#phoneNickname').fill('小龍');
  await t.btn('儲存設定').click();await t.toast(/已儲存/);await t.page.reload();await t.load();
  await t.page.locator('.ip-wall-ocean').waitFor();await t.open('設定');assert.ok(await t.view.locator('#phoneDnd').isChecked());
 }],
 ['勿擾時桌面不顯示徽章',async t=>{await t.home();assert.equal(await t.phone.locator('.ip-badge').count(),0);}],
 ['暱稱在訊息與電話都會顯示',async t=>{
  await t.open('訊息');await t.btn(/位聯絡人/).click();await t.view.getByText('小龍 · Draco').first().waitFor();
  await t.open('電話');await t.view.getByText('小龍 · Draco').first().waitFor();
 }]
]);
app('ig',EVENING,[
 ['按讚與收回',async t=>{
  await t.open('Instagram');const like=t.view.locator('[data-island-action="ig-like"]').first(),n=await like.innerText();
  await like.click();await t.toast(/按讚/);assert.notEqual(await like.innerText(),n);await like.click();await t.toast(/收回/);assert.equal(await like.innerText(),n);
 }],
 ['收藏後可在「已收藏」找到並打開',async t=>{
  await t.view.locator('[data-island-action="social-save"]').first().click();await t.toast(/已收藏/);
  await t.btn('我的個人檔案',t.phone).click();await t.btn('收藏').click();await t.btn('查看貼文').click();assert.equal(await t.view.locator('.ip-ig-post').count(),1);
 }],
 ['自由留言會得到回覆',async t=>{
  await t.open('Instagram');const post=t.view.locator('.ip-ig-post').first();await t.say(post.locator('.ip-free-compose'),'That looks delicious');await t.toast(/已留言/);
  await post.locator('summary',{hasText:'則留言'}).click();await post.getByText('That looks delicious').waitFor();
 }],
 ['預設留言',async t=>{const post=t.view.locator('.ip-ig-post').first();await post.locator('summary',{hasText:'新增留言'}).click();await post.locator('.ip-reply-chip').first().click();await t.toast(/已回覆/);await post.locator('.ip-ig-comment').waitFor();}],
 ['限時動態：下一則、愛心、私訊、關閉',async t=>{
  await t.open('Instagram');await t.view.locator('.ip-ig-story[data-story-seen]').first().click();const story=t.view.locator('.ip-fullstory');await story.waitFor();
  const first=await story.innerText();await t.btn('›',story).click();assert.notEqual(await story.innerText(),first);
  await story.locator('[data-island-action="social-react"]').click();await t.toast(/愛心/);await story.locator('.liked').waitFor();
  await t.btn('關閉',story).click();await t.view.locator('.ip-ig-post').first().waitFor();
 }],
 ['搜尋好友、個人檔案與私訊',async t=>{
  await t.btn('搜尋好友',t.phone).click();await t.view.locator('.ip-ig-person').nth(2).getByRole('button',{name:'個人檔案'}).click();await t.title(/@ron/);
  await t.btn('傳送訊息').click();await t.title(/Direct/);await t.say(t.view.locator('.ip-chat-compose'),'hello');await t.toast(/已傳送/);await t.view.getByText('Oi! You alright?').waitFor();
 }],
 ['沒有照片時引導到相機；發文（標註＋共同發文）',async t=>{
  await t.open('Instagram');await t.btn('新增貼文',t.phone).click();await t.btn('開啟相機').click();await t.btn('拍下此刻').click();await t.toast(/相簿/);
  await t.btn('分享到 Instagram').click();await t.view.locator('#phoneCaption').fill('My first post');
  await t.view.locator('summary',{hasText:'共同發文'}).click();await t.view.locator('[data-phone-collab][value="Harry"]').check();
  await t.btn('分享').click();await t.toast(/個人檔案/);await t.view.locator('.ip-profile-grid button').click();
  await t.view.getByText('harry.potter').first().waitFor();
 }],
 ['在單篇貼文典藏後不會剩下空白頁，並可移回',async t=>{
  await t.btn('典藏').click();await t.toast(/已典藏/);assert.ok((await t.view.innerText()).replace('← 動態牆','').trim().length>10,'archived post left an empty page');
  await t.btn('我的個人檔案',t.phone).click();await t.btn('典藏').click();await t.btn('移回個人檔案').click();await t.toast(/移回/);
  await t.btn('我的個人檔案',t.phone).click();assert.equal(await t.view.locator('.ip-profile-grid button').count(),1);
 }],
 ['刪除自己的貼文',async t=>{await t.view.locator('.ip-profile-grid button').click();await t.btn('刪除').click();await t.toast(/已刪除/);assert.equal(await t.view.locator('.ip-profile-grid button').count(),0);}],
 ['發限動、加入精選、移除、刪除',async t=>{
  await t.btn('新增貼文').click();await t.view.locator('#phonePostKind').selectOption('story');await t.view.locator('#phoneCaption').fill('Story time');await t.btn('分享').click();await t.toast(/限時動態/);
  await t.btn('限時動態').click();await t.btn('加入精選').click();await t.toast(/已加入精選/);await t.btn('關閉').click();
  await t.btn('我的個人檔案',t.phone).click();await t.view.getByText('精選限動').waitFor();await t.view.locator('.ip-ig-stories button').first().click();await t.btn('刪除').click();await t.toast(/已刪除/);assert.equal(await t.view.getByText('精選限動').count(),0);
 }]
]);
for(const [id,label] of [['threads','Threads'],['x','X']])app(id,MORNING,[
 ['發文後出現在最上方，沒有空的語感筆記',async t=>{
  await t.open(label);await t.say(t.view.locator('.ip-micro-compose'),'Hello island');await t.toast(/已發佈/);
  const card=t.view.locator('.ip-thread-card').first();await card.getByText('Hello island').waitFor();assert.equal(await card.locator('.ip-social-learn').count(),0);
 }],
 ['按讚、預設回覆、自由留言',async t=>{
  const card=t.view.locator('.ip-thread-card').nth(1);await card.locator('[data-island-action="thread-like"]').click();await t.toast(/已按讚/);
  await card.locator('summary',{hasText:/^回覆$/}).click();await card.locator('.ip-reply-chip').first().click();await t.toast(/已回覆/);await card.locator('.ip-ig-comment').waitFor();
  await t.say(card.locator('.ip-free-compose'),'I agree');await t.toast(/已留言/);await card.getByText('I agree').waitFor();
 }]
]);
app('messages',EVENING,[
 ['讀訊息、回覆、接受邀約',async t=>{
  await t.open('訊息');const n=await t.view.getByText('· 未讀').count();assert.ok(n);
  await t.view.locator('.island-message',{hasText:'Harry'}).click();await t.view.locator('.island-conversation').waitFor();
  await t.btn(/加入行事曆/).click();await t.toast(/.+/);await t.view.locator('[data-island-action="reply"]').first().click();await t.view.locator('.island-bubble.self').first().waitFor();
  await t.btn('← 全部訊息').click();assert.equal(await t.view.getByText('· 未讀').count(),n-1);
 }],
 ['私訊：預設話題與自由輸入',async t=>{
  await t.btn(/位聯絡人/).click();await t.view.locator('.island-message',{hasText:'Luke'}).click();await t.view.locator('[data-island-action="private-reply"]').first().click();await t.toast(/已傳送/);
  await t.say(t.view.locator('.ip-chat-compose'),'I am sad today');await t.view.getByText('Talk to me.').waitFor();
 }],
 ['邀約：過去的時間、撞期都說明原因，正確時間會排入',async t=>{
  await t.view.locator('summary',{hasText:'主動邀約'}).click();await t.btn('傳送邀約').click();await t.toast(/已經過了|之後的時間/);
  const invite=async day=>{if(!await t.btn('傳送邀約').isVisible())await t.view.locator('summary',{hasText:'主動邀約'}).click();await t.view.locator('#islandInviteDay').selectOption({index:day});await t.btn('傳送邀約').click();};
  await invite(3);await t.toast(/邀約已加入行事曆/);await invite(3);await t.toast(/已有.*邀約/);
 }],
 ['取消的邀約可以重新安排',async t=>{
  await t.open('行事曆');await t.page.locator('.island-appointment',{hasText:'Meet Luke'}).locator('[data-island-action="cancel-invite"]').click();await t.toast(/邀約已取消/);await t.load();
  await t.open('訊息');await t.btn(/位聯絡人/).click();await t.view.locator('.island-message',{hasText:'Luke'}).click();await t.view.locator('summary',{hasText:'主動邀約'}).click();
  await t.view.locator('#islandInviteDay').selectOption({index:3});await t.btn('傳送邀約').click();await t.toast(/邀約已加入行事曆/);
 }],
 ['建立、聊天、改名群組',async t=>{
  await t.open('訊息');await t.btn(/自己建立群組/).click();await t.btn('建立群組').click();await t.toast(/至少兩位/);
  await t.view.locator('#islandGroupName').fill('Tea club');for(const n of ['Ron','Harry'])await t.view.locator('[data-island-group-member][value="'+n+'"]').check();
  await t.btn('建立群組').click();await t.view.getByRole('heading',{name:'Tea club'}).waitFor();
  await t.view.locator('[data-island-action="group-reply"]').first().click();await t.view.locator('.island-group-line').nth(2).waitFor();
  await t.say(t.view.locator('.ip-chat-compose'),'dinner?');await t.toast(/已傳送/);
  await t.btn('管理名稱與成員').click();await t.view.locator('#islandGroupName').fill('Film club');await t.btn('儲存群組變更').click();await t.view.getByRole('heading',{name:'Film club'}).waitFor();
 }]
]);
app('phone',MORNING,[
 ['撥打、跟讀視窗、結束通話',async t=>{
  await t.open('電話');assert.equal(await t.view.getByRole('button',{name:/撥打/}).count(),23);await t.btn(/撥打/).click();await t.title(/通話中/);
  await t.btn(/跟讀錄音/).click();await t.page.locator('#pronunciationText').waitFor();assert.ok(await t.page.locator('#pronunciationText').inputValue());await t.page.locator('dialog[open]').evaluate(d=>d.close());
  await t.btn(/結束通話/).click();await t.title(/電話/);
 }],
 ['23 位都能接通並顯示台詞',async t=>{for(let i=0;i<23;i++){await t.view.getByRole('button',{name:/撥打/}).nth(i).click();assert.ok((await t.view.locator('.ip-call-quote').innerText()).length>5);await t.btn(/結束通話/).click();}}],
 ['去他家會進入朋友住宅',async t=>{await t.btn(/撥打/).click();await t.btn(/去他家/).click();await t.toast(/歡迎/);await t.page.locator('.friend-residence').waitFor();}]
]);
app('gmail',MORNING,[
 ['每封信可開啟，未讀數歸零且重新載入仍在',async t=>{
  await t.open('Gmail');const n=await t.view.locator('.ip-mail-row').count();
  for(let i=0;i<n;i++){await t.view.locator('.ip-mail-row').nth(i).click();assert.ok((await t.view.locator('.ip-mail-body').innerText()).length>50);await t.btn('← 收件匣').click();}
  assert.equal(await t.view.locator('.ip-mail-row.unread').count(),0);await t.page.reload();await t.load();assert.equal(await t.phone.locator('[aria-label="Gmail"] .ip-badge').count(),0);
 }],
 ['回訊會開啟寄件人的對話',async t=>{await t.open('Gmail');await t.view.locator('.ip-mail-row').first().click();await t.btn(/回訊給/).click();await t.view.locator('.ip-chat-compose').waitFor();await t.view.getByRole('heading',{name:/Eddie/}).waitFor();}]
]);
app('netflix',MORNING,[
 ['電影與影集每一部都能打開閱讀頁',async t=>{
  for(const tab of [/單部電影/,/連續影集/]){
   await t.open('Netflix');await t.btn(tab).click();const ids=await t.view.locator('.ip-nf-card').evaluateAll(a=>a.map(x=>x.dataset.openLesson));assert.ok(ids.length);
   assert.equal(await t.btn(tab).innerText().then(x=>Number(x.match(/\((\d+)\)/)[1])),ids.length);
   for(const id of ids){await t.open('Netflix');await t.btn(tab).click();await t.view.locator('[data-open-lesson="'+id+'"]').click();await t.page.waitForFunction(k=>location.hash.includes(k),id);await t.page.locator('.reading-container,.mystery-workspace,[data-mystery-id]').first().waitFor();}
  }
 }]
]);
app('youtube',MORNING,[
 ['網址檢查、站內播放、關閉',async t=>{
  await t.open('YouTube');await t.fold('貼上 YouTube 連結');const url=t.view.getByLabel('官方影音網址');await url.fill('https://evil.example/x');await t.btn('載入播放器').click();await t.view.getByText('請貼上有效官方').waitFor();
  await url.fill('https://youtu.be/dQw4w9WgXcQ');await t.btn('載入播放器').click();await t.view.locator('iframe[src*="youtube.com/embed/dQw4w9WgXcQ"]').waitFor();await t.btn('關閉播放器').click();assert.equal(await t.view.locator('iframe').count(),0);
 }],
 ['收藏、改名、移除、匯出再匯入',async t=>{
  await t.view.getByLabel('收藏名稱').fill('Old');await t.btn('收藏網址').click();await t.btn('重新命名').click();await t.view.getByLabel('收藏名稱').fill('New name');await t.btn('收藏網址').click();await t.view.getByText('New name').waitFor();
  const [file]=await Promise.all([t.page.waitForEvent('download'),t.btn('匯出影音收藏').click()]);const body=await readFile(await file.path());assert.equal(JSON.parse(body).items.length,1);
  await t.btn('移除').click();assert.equal(await t.view.getByText('New name').count(),0);
  const [chooser]=await Promise.all([t.page.waitForEvent('filechooser'),t.btn('匯入影音收藏').click()]);await chooser.setFiles({name:'a.json',mimeType:'application/json',buffer:body});await t.view.getByText('New name').waitFor();
 }],
 ['跨場景浮動播放器',async t=>{await t.view.getByLabel('官方影音網址').fill('https://youtu.be/dQw4w9WgXcQ');await t.btn('跨場景可見播放器').click();const pip=t.page.locator('aside[aria-label*="YouTube"]');await pip.waitFor();await t.home();assert.ok(await pip.isVisible());await pip.getByRole('button',{name:'關閉影片'}).click();await pip.waitFor({state:'detached'});}],
 ['四個頻道卡都有目的地',async t=>{for(const entry of ['acting','listening','toefl','british']){await t.open('YouTube');await t.view.locator('.ip-yt-card[data-entry="'+entry+'"]').click();await t.page.waitForFunction(e=>location.hash.includes(e),entry);}}]
]);
app('music',MORNING,[
 ['換歌後封面、曲名與授權資訊同步更新',async t=>{
  await t.open('音樂');for(const i of [3,8]){const row=t.view.locator('.ip-track-row').nth(i),name=await row.locator('strong').innerText();await row.click();
   await t.view.locator('.ip-music-meta h3').filter({hasText:name}).waitFor();assert.equal(await t.view.locator('.ip-music-cover').getAttribute('alt'),name);}
  const old=await t.view.locator('.ip-music-meta h3').innerText();await t.view.getByRole('button',{name:'下一首'}).click();await t.page.waitForFunction(o=>document.querySelector('.ip-music-meta h3').textContent!==o,old);
 }],
 ['打開就看到播放器；黑膠播放時轉動、暫停時停下',async t=>{
  await t.open('音樂');assert.ok(await t.view.evaluate(v=>v.querySelector('.ip-music-now').getBoundingClientRect().top-v.getBoundingClientRect().top<150),'player is not on the first screen');
  const spins=()=>t.view.locator('.vinyl-disc').evaluate(d=>getComputedStyle(d).animationName);if(await t.view.locator('.vinyl.playing').count())await t.btn('暫停音樂').click();await t.view.locator('.vinyl:not(.playing)').waitFor();assert.equal(await spins(),'none');
  await t.btn('播放音樂').click();await t.view.locator('.vinyl.playing').waitFor();assert.equal(await spins(),'vinyl-spin');await t.btn('暫停音樂').click();await t.view.locator('.vinyl:not(.playing)').waitFor();
 }],
 ['搜尋、收藏與單曲循環，重新開啟後仍保留',async t=>{
  await t.open('音樂');const row=t.view.locator('.music-item:visible'),all=await row.count(),search=t.view.getByLabel('搜尋內建歌曲');
  await search.fill('CHOPIN');assert.ok(await row.count()>0&&await row.count()<all);assert.ok((await row.allInnerTexts()).every(x=>/chopin/i.test(x)));
  const name=await row.first().locator('strong').innerText();
  await t.page.evaluate(()=>{window.taps=[];const at=()=>[scrollY,document.querySelector('.iphone16-viewport').scrollTop,...['.iphone16-screen','.island-nav'].map(q=>Math.round(document.querySelector(q)?.getBoundingClientRect().top)),innerHeight,Math.round(visualViewport.height),document.body.className].join('/');addEventListener('scroll',e=>taps.push('scroll '+(e.target.className||e.target.nodeName)+' '+at()),true);addEventListener('resize',()=>taps.push('resize '+at()));const to=window.scrollTo;window.scrollTo=function(...a){taps.push('scrollTo '+JSON.stringify(a)+new Error().stack.split('\n').slice(0,4).join('<'));return to.apply(this,a);};for(const n of ['pointerdown','pointerup','click','change'])addEventListener(n,e=>taps.push(n+' '+(e.target.className||e.target.tagName)+' '+(e.target.isConnected?'':'gone ')+(e.target.getAttribute?.('aria-label')||'')+' '+Math.round(e.clientY||0)+' '+at()),true);});
  await t.btn('收藏 '+name).click();
  assert.equal(await t.btn('收藏 '+name).getAttribute('aria-pressed'),'true','the heart did not take: '+JSON.stringify(await t.page.evaluate(()=>[taps,localStorage.getItem('ecu_music_v1'),document.querySelectorAll('[data-music-fav]').length])));
  await search.fill('zzzz');await t.view.getByText('找不到符合的歌曲').waitFor();await search.fill('');assert.equal(await row.count(),all);
  await t.btn('單曲循環').click();await t.load();await t.open('音樂');
  assert.equal(await t.btn('單曲循環').getAttribute('aria-pressed'),'true');await t.btn('♥ 收藏').click();
  const shown=await row.locator('strong').allInnerTexts(),state=await t.view.evaluate(v=>JSON.stringify({saved:localStorage.getItem('ecu_music_v1'),count:v.querySelector('[data-music-count]').textContent,only:v.querySelector('[data-music="favorites"]').getAttribute('aria-pressed'),search:v.querySelector('[data-music-search]').value,items:[...v.querySelectorAll('[data-music-item]:not([hidden])')].map(x=>[x.dataset.musicItem,x.getBoundingClientRect().height,getComputedStyle(x).display])}));
  assert.deepEqual(shown,[name],'favourites shown: '+JSON.stringify(shown)+' '+state);
  await t.btn('收藏 '+name).click();await t.view.getByText('還沒有收藏。按歌曲右邊').waitFor();await t.btn('♥ 收藏').click();assert.equal(await row.count(),all);
 }],
 ['單曲循環會重播同一首；關掉後接下一首',async t=>{
  // Every song is replaced by a one-second file so that it really reaches its end.
  await t.page.route('**/assets/music/*.mp3',r=>r.fulfill({contentType:'audio/wav',body:wav()}));
  await t.page.evaluate(()=>{window.songEnds=0;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){if(!this.watched){this.watched=true;this.addEventListener('ended',()=>window.songEnds++);}return play.call(this);};});
  const title=()=>t.view.locator('.ip-music-meta h3').innerText();await t.view.locator('.ip-track-row').nth(5).click();const name=await t.view.locator('.ip-track-row').nth(5).locator('strong').innerText();
  await t.page.waitForFunction(()=>window.songEnds>=2);assert.equal(await title(),name);
  await t.btn('單曲循環').click();await t.page.waitForFunction(o=>document.querySelector('.ip-music-meta h3').textContent!==o,name);await t.btn('暫停音樂').click();await t.page.unroute('**/assets/music/*.mp3');
 }],
 ['音樂載入失敗會說明，恢復後可再播放',async t=>{
  const row=t.view.locator('.ip-track-row').nth(9),src=await t.page.evaluate(async()=>(await import('./js/music-tracks.js?v=20261217-voice2')).MUSIC_TRACKS[9].src.replace('./','')),url=base+src;
  await t.page.route(url,r=>r.fulfill({contentType:'audio/mpeg',body:'not a song'}));await row.click();
  const note=t.view.locator('.ip-music-now [data-music-error]');await note.waitFor();assert.match(await note.innerText(),/播放失敗/);
  await t.page.unroute(url);await t.page.route(url,r=>r.fulfill({contentType:'audio/wav',body:wav(5)}));await t.btn('播放音樂').click();await t.view.locator('.vinyl.playing').waitFor();await note.waitFor({state:'hidden'});await t.btn('暫停音樂').click();await t.page.unroute(url);
 }],
 ['市集唱片角落：內建曲目可選來播放',async t=>{
  await t.open('地圖');await t.view.locator('[data-island-action="go"][data-island-value="market"]').first().click();await t.page.locator('summary',{hasText:'開啟唱片與電臺'}).click();
  const pick=t.page.getByLabel('選擇唱片');assert.ok(await pick.locator('option').count()>=37);await pick.selectOption({index:4});await t.page.locator('.vinyl.playing').waitFor();
  const name=await pick.locator('option').nth(4).innerText();await t.page.locator('.vinyl img[alt="'+name+'"]').waitFor();await t.load();await t.open('音樂');
 }],
 ['外部音樂模式開啟時，點歌會說明原因',async t=>{
  await t.fold('Apple Music 連結');await t.btn('開啟外部音樂模式').click();await t.view.locator('.ip-track-row').first().click();await t.toast(/外部音樂模式/);await t.btn('關閉外部音樂模式').click();
 }],
 ['播放清單新增、改名（空白有提示）、刪除',async t=>{
  await t.fold('我的音檔');const name=t.view.getByLabel('播放清單名稱');await name.fill('Focus');await t.btn('新增清單').click();const pick=t.view.getByLabel('選擇播放清單');assert.equal(await pick.locator('option').count(),2);
  await t.btn('重新命名').click();await t.view.getByText('請先輸入新的清單名稱').waitFor();await name.fill('Sleep');await t.btn('重新命名').click();assert.match(await pick.locator('option:checked').textContent(),/Sleep/);await t.btn('刪除清單').click();assert.equal(await pick.locator('option').count(),1);
 }],
 ['匯入本機音檔、加入清單、移除',async t=>{
  await t.view.getByLabel('匯入私人音樂').setInputFiles({name:'my-song.wav',mimeType:'audio/wav',buffer:wav()});
  // Playwright's private WebKit profile cannot keep files, so the app reports the song as available for this visit only.
  await t.view.getByText(target==='webkit'?/已保存 1 首|僅本次可用 1 首/:/已保存 1 首/).waitFor();
  await t.btn('加入清單').click();await t.btn('播放清單').waitFor();await t.btn('移除').click();await t.view.getByText('尚未加入歌曲').waitFor();
 }],
 ['多來源歌曲：儲存、編輯、取消、移除',async t=>{
  await t.fold('多來源歌曲');await t.view.getByPlaceholder('歌曲名稱',{exact:true}).fill('Test song');await t.view.getByLabel('YouTube 分享網址').fill('https://youtu.be/dQw4w9WgXcQ');await t.btn('儲存歌曲').click();await t.view.getByText('歌曲已儲存').waitFor();
  await t.btn('編輯').click();assert.equal(await t.view.getByPlaceholder('歌曲名稱',{exact:true}).inputValue(),'Test song');await t.btn('取消編輯').click();assert.equal(await t.view.getByPlaceholder('歌曲名稱',{exact:true}).inputValue(),'');
  await t.btn('移除收藏').click();assert.equal(await t.btn('移除收藏').count(),0);
 }],
 ['電臺搜尋與收藏、Podcast 搜尋與集數（以模擬回應測試）',async t=>{
  await t.fold('電臺與 Podcast');await t.btn('搜尋電臺').click();await t.view.getByText(/^Test Radio/).waitFor();await t.btn('收藏').click();await t.view.getByText('已收藏：Test Radio').waitFor();
  await t.view.getByPlaceholder(/^Podcast 名稱/).fill('Test');await t.btn('搜尋 Podcast').click();await t.btn('看集數').click();await t.view.getByText('Episode One').waitFor();await t.btn('訂閱').click();await t.btn('取消訂閱').waitFor();
 }]
]);
app('maps',MORNING,[
 ['每個地點都能前往，目前位置會更新',async t=>{
  await t.open('地圖');const places=await t.view.locator('[data-island-action="go"][data-island-value]').evaluateAll(a=>[...new Set(a.map(x=>x.dataset.islandValue))]);assert.ok(places.length>=7);
  for(const id of places){await t.open('地圖');const b=t.view.locator('.ip-map-banner ~ .row [data-island-value="'+id+'"]').first(),name=await b.innerText();await b.click();
   // Reloading mid-download makes WebKit report the cancelled request as a page error, so let the library picture finish.
   if(id==='library')await t.page.locator('.astral-scene-image:not([hidden])').waitFor();
   await t.load();await t.open('地圖');await t.view.locator('.ip-map-banner strong').filter({hasText:name}).waitFor();}
 }],
 ['拜訪朋友',async t=>{await t.open('地圖');await t.btn(/拜訪/).click();await t.page.locator('.friend-residence').waitFor();}]
]);
app('camera',MORNING,[
 ['拍場景照並進入相簿',async t=>{await t.snap(2);await t.toast(/相簿/);await t.btn('開啟相簿').click();await t.view.getByText('我的相簿（2 張）').waitFor();}],
 ['合照：沒有朋友在場時說明原因',async t=>{await t.open('相機');await t.view.locator('[data-phone-sub="group"]').click();await t.btn('拍下此刻').click();await t.toast(/沒有朋友/);}],
 ['合照：在朋友家可拍並記下同行者',async t=>{
  await t.open('地圖');await t.btn(/拜訪/).click();await t.page.locator('.friend-residence').waitFor();await t.load();await t.open('相機');await t.view.locator('[data-phone-sub="group"]').click();await t.btn('拍下此刻').click();await t.view.getByText(/同行：.*Draco/).first().waitFor();
 }]
]);
app('photos',MORNING,[
 ['空相簿的提示可以直接打開相機',async t=>{await t.open('照片');assert.doesNotMatch(await t.view.innerText(),/上方快門/);await t.btn('開啟相機').click();await t.view.locator('.ip-cam-finder').waitFor();}],
 ['素材庫加入相簿、不會重複，分頁標示目前位置',async t=>{
  await t.open('照片');await t.btn('日常素材庫').click();assert.match(await t.btn('日常素材庫').getAttribute('class'),/active/);
  await t.btn('加入相簿').click();await t.toast(/加入相簿/);assert.ok(await t.view.locator('.ip-photo-card button').first().isDisabled());await t.btn('相簿').click();await t.view.getByText('我的相簿（1 張）').waitFor();
 }],
 ['聚會後的共同回憶可加入相簿',async t=>{
  await t.open('地圖');await t.btn(/拜訪/).click();await t.page.locator('.friend-residence').waitFor();
  const gather=t.page.locator('[data-island-action="friend-gather"]').first();await gather.evaluate(b=>{for(let q=b.parentElement;q;q=q.parentElement)if(q.tagName==='DETAILS')q.open=true;b.click();});await t.toast(/聚會|現場/);
  await t.load();await t.open('照片');await t.btn('共同回憶').click();await t.btn('居家').click();await t.btn('加入相簿').click();await t.toast(/共同回憶加入相簿/);
 }]
]);
app('calendar',MORNING,[
 ['行事曆與朋友家可打開並返回手機',async t=>{for(const label of ['行事曆','朋友家']){await t.open(label);await t.phone.waitFor({state:'detached'});await t.page.locator('.island-nav [data-island-mode="phone"]').click();await t.phone.waitFor();}}]
]);

async function run(suite){
 const {context,t}=await session(suite.time);
 for(const [name,fn] of suite.steps){
  let error='';try{await fn(t);}catch(e){error=String(e.message||e).split('\n').slice(0,12).join(' | ');await t.page.screenshot({path:dir+'/'+suite.id+'-'+suite.steps.findIndex(x=>x[0]===name)+'.png'}).catch(()=>{});}
  if(!error&&t.errors.length)error='page error: '+t.errors.join('; ');t.errors.length=0;
  results.push({app:suite.id,name,ok:!error,error});console.log((error?'FAIL ':'ok   ')+suite.id+' · '+name+(error?'\n     '+error:''));
 }
 await context.close();
}
const queue=suites.filter(s=>!only||only.split(',').includes(s.id));
await Promise.all([0,1,2].map(async()=>{while(queue.length)await run(queue.shift());}));
await browser.close();await writeFile(dir+'/results.json',JSON.stringify(results,null,2));
const failed=results.filter(r=>!r.ok);console.log('\n'+(results.length-failed.length)+' / '+results.length+' phone checks passed ('+target+')');
if(failed.length||!results.length)process.exitCode=1;

import {chromium,webkit,firefox} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const engine=process.env.ECU_ENGINE||'chromium';
const browser=await {chromium,webkit,firefox}[engine].launch({headless:true});
const base=process.env.SITE_URL||'http://127.0.0.1:8765/';
// WebKit reports a download of our own that a page change cut short as an access control error, even where the page catches it.
const cutShort=m=>engine==='webkit'&&m.includes(new URL(base).host+'/')&&m.endsWith('due to access control checks.');
const sizes=[[320,568],[390,844],[412,915],[768,1024],[1024,768],[844,390],[1440,900]];
const routes=['university','university/exam','university/exam/db','university/information-systems-in-practice/4','university/designing-research/2','home','learn','reading','exams','overview','home/map','cinema','mystery','press','novels','threads','research','unknown','universe','studio','acting','game','missions','vocab','grammar','exam','toeic','listening','recall','british','ielts','toefl','review','analytics','data'];
const dir='ecu-responsive-diagnostics/'+engine;
await mkdir(dir,{recursive:true});
const results=[],failures=[];
async function audit(page,label,width,height){
 const metrics=await page.evaluate(()=>{
  const app=document.querySelector('#app'),root=document.documentElement;
  const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
  const box=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
  const phone=document.querySelector('.iphone16-screen'),bar=phone?.querySelector('.ip-ig-bottom'),buttons=bar?[...bar.querySelectorAll('button')].filter(visible).map(box):[];
  const critical=[...document.querySelectorAll('#app .kn-post,#app .kn-card,#app .reader-page,#app .reader-top,#app .reader-bottom,#app .mystery-workspace,#app .iphone16-stage,#app .iphone16-screen,#app .original-evidence-wall,#app .astral-elevator')].filter(visible).map(e=>({className:e.className,...box(e)}));
  const overflowNodes=[];
  if(root.scrollWidth>root.clientWidth+2||app?.scrollWidth>app?.clientWidth+3){
   for(const node of app?.querySelectorAll('*')||[]){if(!visible(node))continue;const r=box(node),style=getComputedStyle(node);
    if((r.right>root.clientWidth+2||node.scrollWidth>node.clientWidth+3)&&r.width>0&&!(node.closest('.ip-ig-stories,.em-viewport')))overflowNodes.push({tag:node.tagName,id:node.id,className:typeof node.className==='string'?node.className:'',right:Math.round(r.right),width:Math.round(r.width),scrollWidth:node.scrollWidth,clientWidth:node.clientWidth,overflowX:style.overflowX});
    if(overflowNodes.length>=25)break;
   }
  }
  return {overflowNodes,viewport:root.clientWidth,scrollWidth:root.scrollWidth,app:app?box(app):null,appScroll:app?.scrollWidth,appClient:app?.clientWidth,broken:app?.innerText.includes('這個頁面暫時無法載入'),critical,phone:phone&&box(phone),bar:bar&&box(bar),buttons};
 });
 const issues=[];
 if(metrics.broken||!metrics.app)issues.push('page failed to render');
 if(metrics.scrollWidth>metrics.viewport+2)issues.push('document horizontal overflow');
 if(metrics.appScroll>metrics.appClient+3)issues.push('app horizontal overflow');
 for(const r of metrics.critical)if(r.width>0&&(r.left< -2||r.right>metrics.viewport+2))issues.push('clipped container: '+r.className);
 if(metrics.bar&&metrics.phone){
  if(metrics.buttons.length!==5)issues.push('Instagram navigation missing buttons');
  for(const b of metrics.buttons)if(b.left<metrics.phone.left-1||b.right>metrics.phone.right+1||b.top<metrics.phone.top-1||b.bottom>metrics.phone.bottom+1)issues.push('Instagram navigation clipped');
 }
 results.push({label,width,height,issues,metrics});
 if(issues.length){failures.push({label,width,height,issues,overflowNodes:metrics.overflowNodes});await page.screenshot({path:dir+'/'+width+'x'+height+'-'+label.replace(/[^a-z0-9-]/gi,'_')+'.png',fullPage:true,timeout:8000}).catch(()=>{});}
}
async function auditPhonePalette(page,theme){
 const colors=await page.locator('.iphone16-screen').evaluate(el=>{
  const style=getComputedStyle(el),keys=['--ink','--muted','--surface','--surface-alt','--brand'];
  return Object.fromEntries(keys.map(k=>[k,style.getPropertyValue(k).trim()]));
 });
 const lum=h=>{
  if(/^#[0-9a-f]{3}$/i.test(h))h='#'+h.slice(1).split('').map(c=>c+c).join('');
  assert.match(h,/^#[0-9a-f]{6}$/i);
  const x=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return x[0]*.2126+x[1]*.7152+x[2]*.0722;
 };
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 for(const fg of ['--ink','--muted','--brand'])for(const bg of ['--surface','--surface-alt'])assert(ratio(colors[fg],colors[bg])>=4.5,theme+' '+fg+' on '+bg+' has insufficient contrast');
}
async function waitDeferred(page){
 await page.waitForFunction(()=>!Array.from(document.querySelectorAll('#app [data-ecu-deferred-cloud],#app [data-ecu-deferred-art],#app [data-ecu-deferred-floors],#app [data-ecu-deferred-mystery],#app [data-ecu-deferred-cases],#app [data-ecu-deferred-seats],#app [data-ecu-deferred-universe],#app [data-ecu-deferred-knowledge],#app [data-ecu-deferred-memory],#app [data-ecu-deferred-vault]')).some(el=>Object.entries(el.dataset).some(([k,v])=>k.startsWith('ecuDeferred')&&v==='loading')));
 const errors=await page.locator('#app').evaluate(el=>Array.from(el.querySelectorAll('*')).filter(n=>Object.entries(n.dataset||{}).some(([k,v])=>k.startsWith('ecuDeferred')&&v==='error')).length);
 assert.equal(errors,0,'Deferred feature failed to load');
}
async function goto(page,route){await page.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await page.locator('#app .footer-note').waitFor({state:'attached'});await waitDeferred(page);if(route.startsWith('university'))await page.locator('#universityRoot '+(route==='university/exam'?'.up-exam-list':route.startsWith('university/exam/')?'.up-exam':route.includes('/')?'.up-chapter':'.up-volume')).first().waitFor();await page.waitForTimeout(150);}
try{
 for(const [width,height] of sizes){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<=1024});
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(15000);
  page.on('pageerror',e=>{if(!cutShort(e.message))errors.push(e.message);});
  // Name the module and reason when a deferred feature fails, so a failed run can be traced.
  page.on('console',m=>{if(/ECU feature unavailable/.test(m.text()))console.log('['+width+'x'+height+'] '+page.url()+' '+m.text());});page.on('requestfailed',r=>{if(/\.m?js(\?|$)/.test(r.url()))console.log('['+width+'x'+height+'] request failed '+r.url()+' '+r.failure()?.errorText);});page.on('response',r=>{if(/\.m?js(\?|$)/.test(r.url())&&!/javascript/.test(r.headers()['content-type']||''))console.log('['+width+'x'+height+'] '+r.status()+' '+r.url()+' came as '+JSON.stringify(r.headers()));});
  try{
   // Every main route on narrow phone, tablet and desktop; remaining widths focus on complex layouts.
   const selected=[320,768,1440].includes(width)?routes:['university','university/information-systems-in-practice/4','home','reading','threads','research','novels','mystery','universe','toeic','ielts','data'];
   for(const route of selected){
    try{await goto(page,route);await audit(page,route,width,height);}catch(e){failures.push({label:route,width,height,issues:[e.message]});}
   }
   await goto(page,'data');
   await page.locator('#privateBackupRoot details > summary').click();
   await page.locator('#privateBackupRoot input[type=file]').waitFor();
   await audit(page,'private-backup-expanded',width,height);
   await goto(page,'learn');
   const more=page.locator('.study-evidence-more');
   await more.locator('summary').click();
   await more.locator('[data-entry="universe"]').first().waitFor();
   await audit(page,'study-evidence-expanded',width,height);
   await goto(page,'reading');
   const fold=page.locator('.astral-seat-fold');await fold.locator(':scope > summary').click();
   const seats=page.locator('#astralSeats'),selector=seats.locator('select').first();
   await selector.waitFor();
   for(const [seat,index] of ['window','stars','research','sofa','silent','group'].map((v,i)=>[v,i])){
    await selector.selectOption(seat);
    const scene=seats.locator('.astral-seat-scene[data-seat-art="'+seat+'"]');
    await scene.scrollIntoViewIfNeeded();
    await page.waitForFunction(id=>document.querySelector('.astral-seat-scene[data-seat-art="'+id+'"]')?.dataset.seatArtState==='ready',seat);
    const bounds=await scene.evaluate(el=>{const b=el.getBoundingClientRect(),img=el.querySelector('img'),r=img.getBoundingClientRect();return {w:b.width,h:b.height,iw:r.width,ih:r.height,left:r.left-b.left,top:r.top-b.top,natural:img.naturalWidth}});
    assert(bounds.natural>0&&Math.abs(bounds.w-bounds.h)<2,'Seat art must preserve its square crop');
    assert(Math.abs(bounds.iw-bounds.w*3)<3&&Math.abs(bounds.ih-bounds.h*2)<3,'Atlas scaling incorrect');
    assert(Math.abs(bounds.left+bounds.w*(index%3))<3&&Math.abs(bounds.top+bounds.h*Math.floor(index/3))<3,'Seat art position incorrect');
    const weather=seats.getByLabel('虛構天氣氛圍',{exact:true}),motion=seats.getByLabel('天氣動態效果',{exact:true});
    const layer=scene.locator('.astral-seat-weather');
    for(const mode of ['rain','snow','clear']){
     await weather.selectOption(mode);
     assert.equal(await layer.getAttribute('data-weather'),mode);
     assert.equal(await layer.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
     assert.equal(await layer.evaluate(el=>getComputedStyle(el).display==='none'),mode==='clear');
     await audit(page,'library-seat-'+seat+'-'+mode,width,height);
    }
    await weather.selectOption('snow');await motion.uncheck();
    assert.equal(await layer.locator('i').first().evaluate(el=>getComputedStyle(el).animationName),'none');
    await motion.check();await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await layer.locator('i').first().evaluate(el=>getComputedStyle(el).animationName),'none');
    await page.emulateMedia({reducedMotion:'no-preference'});await weather.selectOption('clear');
    await audit(page,'library-seat-'+seat,width,height);
   }
   // Use a deterministic local island clock; restore the test context afterwards.
   const beforeStudio=await page.evaluate(()=>localStorage.getItem('ecu_studio_v1'));
   await page.evaluate(()=>{const key='ecu_studio_v1',d=JSON.parse(localStorage.getItem(key)||'{}');d['island:life:v1']={...d['island:life:v1'],zone:'manual',day:1,minute:930};d['astral-seat']={...d['astral-seat'],seat:'group',quiet:false,companion:null,companions:[]};localStorage.setItem(key,JSON.stringify(d));});
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await waitDeferred(page);
   await page.locator('.astral-seat-fold > summary').click();
   const group=page.locator('#astralSeats .astral-group-discussion'),inv=page.locator('#astralSeats .astral-invite-panel');
   await inv.locator('summary').click();
   for(const name of ['Hermione','Annabeth','Percy']){
    await inv.getByLabel('邀請對象',{exact:true}).selectOption(name);await inv.getByRole('button',{name:'發出自習邀請',exact:true}).click();
    await inv.getByRole('button',{name:'結束 '+name+' 陪讀',exact:true}).waitFor();
   }
   assert(await inv.getByRole('button',{name:'發出自習邀請',exact:true}).isDisabled());
   await group.locator(':scope > summary').click();
   await group.getByLabel('討論主題',{exact:true}).fill('Responsive study circle');
   await group.getByLabel('我的英文回應',{exact:true}).fill('I would compare the evidence with an alternative explanation.');
   await group.getByRole('button',{name:'儲存本次共同討論',exact:true}).click();
   await group.getByText('共同學習回憶已保存。',{exact:true}).waitFor();
   const stored=await page.evaluate(()=>Object.entries(JSON.parse(localStorage.getItem('ecu_studio_v1'))).find(([id,v])=>id.startsWith('astral-group:')&&v.topic==='Responsive study circle')?.[1]);
   assert.deepEqual([...stored.people].sort(),['Annabeth','Hermione','Percy']);assert.equal(stored.questions.length,3);
   await audit(page,'library-group-discussion',width,height);
   await inv.getByRole('button',{name:'結束 Percy 陪讀',exact:true}).click();
   assert.equal(await inv.getByRole('button',{name:'結束 Percy 陪讀',exact:true}).count(),0);
   await seats.getByRole('button',{name:'開啟勿擾',exact:true}).click();
   assert.equal(await group.count(),0);assert.equal(await inv.count(),0);
   await page.evaluate(raw=>{if(raw===null)localStorage.removeItem('ecu_studio_v1');else localStorage.setItem('ecu_studio_v1',raw)},beforeStudio);
   // Verify that map thumbnail paths are either generated derivatives or the approved same-character originals.
   await goto(page,'home/map');
   const portraitPaths=await page.locator('.em-npcs img').evaluateAll(nodes=>nodes.map(n=>({src:n.getAttribute('src'),fallback:n.dataset.portraitFull||''})));
   for(const item of portraitPaths){
    assert(/assets\/portraits\/(?:figma-v1\/[^/]+\.png|thumb-v1\/[^/]+\.webp)\?v=/.test(item.src||''));
    if(item.fallback)assert.equal(item.src.split('/').pop().split('.')[0],item.fallback.split('/').pop().split('.')[0]);
   }
   // Birthday planner uses the existing calendar and a synthetic local island save.
   const birthdayBefore=await page.evaluate(()=>localStorage.getItem('ecu_studio_v1'));
   await page.evaluate(()=>{const key='ecu_studio_v1',d=JSON.parse(localStorage.getItem(key)||'{}');d['island:life:v1']={...d['island:life:v1'],zone:'manual',day:1,minute:600,place:'home',appointments:{},lifeMemories:{},homeActivities:{'1:Hermione:tea':{n:'Hermione',type:'tea',day:1,minute:570,place:'home',lines:[{n:'Chloe',t:'Tea?',z:'喝茶嗎？'},{n:'Hermione',t:'Lovely.',z:'太好了。'}]}}};localStorage.setItem(key,JSON.stringify(d));});
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
   await page.locator('.em-more > summary').click();await page.locator('.em-more [data-island-mode="calendar"]').click();
   const planner=page.locator('.birthday-planner');await planner.locator(':scope > summary').click();
   await planner.locator('#birthdayPerson').selectOption('Hermione');await planner.locator('#birthdayDay').selectOption('2');await planner.locator('[data-birthday-guest]').first().selectOption('Draco');
   await audit(page,'birthday-planner',width,height);
   await planner.getByRole('button',{name:'建立生日聚會',exact:true}).click();
   const birthday=await page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1'))['island:life:v1'].appointments['birthday:2:Hermione']);
   assert.equal(birthday.birthday,true);assert.deepEqual(birthday.guests,['Draco']);
   await page.evaluate(async()=>{const {islandAction}=await import('./js/island.js?v=20261217-rc4.5.1');const key='ecu_studio_v1',d=JSON.parse(localStorage.getItem(key));d['island:life:v1'].day=2;d['island:life:v1'].minute=1020;localStorage.setItem(key,JSON.stringify(d));if(!islandAction('attend','birthday:2:Hermione')?.ok)throw Error('Birthday attendance failed');if(islandAction('attend','birthday:2:Hermione'))throw Error('Duplicate birthday attendance allowed');});
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
   await page.locator('.em-more > summary').click();await page.locator('.em-more [data-island-mode="calendar"]').click();
   await page.getByText(/過往行程 ·/).click();await page.getByText(/Happy birthday, Hermione/).waitFor();
   await audit(page,'birthday-completed',width,height);
   await page.locator('.island-nav [data-island-mode="diary"]').click();await page.locator('.home-history > summary').click();await page.locator('.home-history details > summary').first().click();await page.getByText('Lovely.',{exact:false}).first().waitFor();
   await audit(page,'home-history',width,height);
   // A saved study circle exposes participant metadata, never private study content.
   await page.evaluate(()=>{const key='ecu_studio_v1',d=JSON.parse(localStorage.getItem(key));d['astral-group:responsive-fixture']={kind:'astral-group',day:2,minute:930,people:['Hermione','Draco'],topic:'PRIVATE_TOPIC_FIXTURE',answer:'PRIVATE_ANSWER_FIXTURE',reflection:'PRIVATE_REFLECTION_FIXTURE'};localStorage.setItem(key,JSON.stringify(d));});
   await page.getByRole('button',{name:'開啟共同回憶',exact:true}).click();
   const memoryPhone=page.locator('.iphone16-screen');
   await memoryPhone.getByRole('button',{name:'陪讀',exact:true}).click();
   assert.equal(await memoryPhone.getByText('Study circle · Astral Library',{exact:true}).count(),1);
   assert(!((await memoryPhone.innerText()).includes('PRIVATE_TOPIC_FIXTURE')));
   await memoryPhone.getByRole('button',{name:'加入相簿',exact:true}).click();
   const albumState=await page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1'))['island:life:v1']);
   assert(albumState.phonePhotos.some(p=>p.memoryId==='study-circle:astral-group:responsive-fixture'));
   assert(!JSON.stringify(albumState.phoneSocial.memory).includes('PRIVATE_ANSWER_FIXTURE'));
   assert.equal(albumState.phoneSocial.posts.length,0);
   assert.deepEqual(albumState.phoneSocial.memory['appointment:birthday:2:Hermione'].people,['Chloe','Hermione','Draco']);
   await audit(page,'phone-study-memories',width,height);
   await memoryPhone.getByRole('button',{name:'活動',exact:true}).click();
   await memoryPhone.getByText("Hermione's birthday celebration",{exact:true}).waitFor();
   await audit(page,'phone-event-memories',width,height);
   await page.locator('.island-nav [data-island-mode="map"]').click();
   await page.locator('.em-profile [data-island-mode="phone"]').waitFor();
   // Isolate the next section from phone subpage and other in-memory UI state.
   await page.evaluate(raw=>{if(raw===null)localStorage.removeItem('ecu_studio_v1');else localStorage.setItem('ecu_studio_v1',raw)},birthdayBefore);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await waitDeferred(page);
   const lifestyleBefore=await page.evaluate(()=>localStorage.getItem('ecu_studio_v1'));
   await page.evaluate(()=>{const key='ecu_studio_v1',d=JSON.parse(localStorage.getItem(key)||'{}');d['island:life:v1']={...d['island:life:v1'],zone:'manual',day:1,minute:600,place:'home',roomTheme:'loft',roomDecor:{loft:{lamp:{x:55,y:65,scale:1,z:4,hidden:false,flip:false}}},roomDecorUndo:{},outfit:'casual',outfitHistory:[]};localStorage.setItem(key,JSON.stringify(d));});
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);
   await page.locator('.em-tools [data-island-mode="scene"]').click();
   const room=page.locator('.windsor-home');await room.waitFor();
   const canvas=room.locator('.room-stage'),background=canvas.locator('.room-stage-img');
   await page.waitForFunction(()=>{const img=document.querySelector('.windsor-home .room-stage-img');return img?.complete&&img.naturalWidth>0});
   assert.equal(await canvas.locator('.room-caption,.room-topbar,.room-hotspot').count(),0,'Noninteractive captions and shortcut controls must not overlay furniture');
   const imageRatio=await background.evaluate(img=>({natural:img.naturalWidth/img.naturalHeight,rendered:img.getBoundingClientRect().width/img.getBoundingClientRect().height}));
   assert(Math.abs(imageRatio.natural-imageRatio.rendered)<.03,'Room artwork must retain its original aspect ratio');
   assert.equal(await room.locator('.room-quick-actions button').count(),5);
   await audit(page,'home-clear-canvas',width,height);
   const lamp=canvas.locator('.room-furniture-layer[data-island-value="lamp"]');
   await lamp.click();
   await room.locator('.room-decor-editor [data-island-value="lamp|left"]').click();
   const lampX=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1'))['island:life:v1'].roomDecor.loft.lamp.x);
   assert.equal(await lampX(),51);
   await room.locator('[data-island-action="decor-undo"]').click();assert.equal(await lampX(),55);
   await room.locator('[data-island-action="decor-reset-room"]').click();
   await room.locator('[data-island-action="decor-undo"]').click();assert.equal(await lampX(),55);
   await audit(page,'home-decor-undo',width,height);
   const wardrobe=room.locator('details.room-cabinet').filter({hasText:'衣櫃與換裝'});
   await wardrobe.locator(':scope > summary').click();
   await wardrobe.locator('[data-island-action="outfit"][data-island-value="camp"]').click();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1'))['island:life:v1'].outfit),'camp');
   await wardrobe.locator(':scope > summary').click();await wardrobe.locator('.wardrobe-history > summary').click();
   await audit(page,'home-wardrobe-history',width,height);
   await page.evaluate(raw=>{if(raw===null)localStorage.removeItem('ecu_studio_v1');else localStorage.setItem('ecu_studio_v1',raw)},lifestyleBefore);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ecuAppReady===true);await waitDeferred(page);
   // Unknown inventory is derived from the real question bank, with no inflated counts.
   await goto(page,'unknown');const coverage=page.locator('.unknown-coverage');await coverage.waitFor();
   await coverage.getByText(/實際題庫 500 題 \/ 500 題目標/).waitFor();
   const inventory=await page.evaluate(async()=>{const {unknownCoverage,drawUnknownTopic}=await import('./js/knowledge.js?v=20261223-f1');const topic=['Neuroscience','Why do people remember events that never happened?'];const log={'unknown:2026-01-01':{topic,completed:true},'unknown:2026-01-02':{topic},'unknown:2026-01-03':{topic:['Other','Not a bank question'],completed:true}};const sampled=[];const drawn={};for(let i=0;i<500;i++){const next=drawUnknownTopic(drawn,'all',()=>0);sampled.push(next[1]);drawn['unknown:fixture:'+i]={topic:next,completed:true};}return {...unknownCoverage(log),sampledUnique:new Set(sampled).size,full:unknownCoverage(drawn),category:drawUnknownTopic({},'Optics',()=>0)[0],noRepeat:drawUnknownTopic(log,'all',()=>0)[1]!==topic[1],recycle:!!drawUnknownTopic(drawn,'all',()=>0)}});
   assert.equal(inventory.total,500);assert.equal(inventory.drawn,1);assert.equal(inventory.completed,1);assert.equal(inventory.remaining,499);assert.equal(inventory.sampledUnique,500);assert.equal(inventory.full.remaining,0);assert.equal(inventory.full.completed,500);assert.equal(inventory.category,'Optics');assert(inventory.noRepeat);assert(inventory.recycle);
   await audit(page,'unknown-inventory',width,height);
   await goto(page,'research');
   const academicBefore=await page.evaluate(()=>localStorage.getItem('ecu_studio_v1'));
   const academic=page.locator('.academic-english');await academic.locator(':scope > summary').click();
   const quiz=academic.locator('.academic-quiz');assert.equal(await quiz.locator('.academic-feedback').count(),0);
   await quiz.locator('input[type=radio]').nth(1).check();await quiz.getByRole('button',{name:'提交答案',exact:true}).click();
   await quiz.locator('.academic-feedback').getByText('答對了',{exact:true}).waitFor();
   const record=await page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1'))['academic-quiz:anatomy-1']);assert.equal(record.attempts,1);assert.equal(record.lastCorrect,true);
   await audit(page,'academic-quiz-feedback',width,height);
   const defence=academic.locator('.academic-defence');
   await defence.getByLabel('我的英文回答／口說後整理',{exact:true}).fill('Synthetic academic answer.');
   await defence.locator('.academic-followup > summary').click();await defence.getByLabel('我的追問回答',{exact:true}).fill('Synthetic follow-up.');
   await defence.getByRole('button',{name:'儲存學術練習',exact:true}).click();
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ecu_studio_v1'))['academic-defence:hermione'].followResponse),'Synthetic follow-up.');
   await audit(page,'academic-defence',width,height);
   // Switch all five roles, including the longest descriptions. Keep full text outside native selects.
   const roleSelect=defence.getByRole('combobox',{name:'交流對象',exact:true});await roleSelect.waitFor();
   for(const [id,person,focus] of [['draco','Draco','Argument & counterargument'],['annabeth','Annabeth','Methodology & design'],['percy','Percy','Plain English & explanation'],['luke','Luke','Academic defence & limitations'],['hermione','Hermione','Evidence & source evaluation']]){
     await roleSelect.selectOption(id);const roleFocus=defence.locator('.academic-role-focus').filter({hasText:person+' · '+focus});await roleFocus.waitFor();assert.equal(await roleFocus.innerText(),person+' · '+focus);
     await audit(page,'academic-role-'+id,width,height);
   }
   assert.equal(await defence.getByLabel('我的英文回答／口說後整理',{exact:true}).inputValue(),'Synthetic academic answer.');
   await page.evaluate(raw=>{if(raw===null)localStorage.removeItem('ecu_studio_v1');else localStorage.setItem('ecu_studio_v1',raw)},academicBefore);
   // Verify deduplication, Taipei-day boundaries, separate modes and hint tracking.
   const weekly=await page.evaluate(async()=>{const {weeklyExamEvidence}=await import('./js/journey.js?v=20261229-words1');const now=new Date('2026-12-17T12:00:00Z');return weeklyExamEvidence({
     old:{id:'old',mode:'part5',questionId:'q1',skill:'詞性',correct:false,at:'2026-12-10T15:59:00Z'},
     first:{id:'first',mode:'part5',questionId:'q1',skill:'詞性',correct:false,at:'2026-12-10T16:00:00Z'},
     latest:{id:'latest',mode:'part5',questionId:'q1',skill:'詞性',correct:true,hint:true,at:'2026-12-17T10:00:00Z'},
     wrong:{id:'wrong',mode:'part5',questionId:'q2',skill:'連接詞',correct:false,at:'2026-12-17T11:00:00Z'},
     reading:{id:'reading',mode:'ieltsReading',questionId:'q1',skill:'T/F/NG',correct:true,at:'2026-12-17T11:00:00Z'},
     future:{id:'future',mode:'part5',questionId:'q3',correct:true,at:'2026-12-17T12:01:00Z'},
     other:{id:'other',mode:'british',questionId:'q4',correct:true,at:'2026-12-17T11:00:00Z'}
   },now)});
   const p5=weekly.tracks.find(t=>t.mode==='part5');assert.equal(p5.attempts,3);assert.equal(p5.distinct,2);assert.equal(p5.firstCorrect,0);assert.equal(p5.latestCorrect,1);assert.equal(p5.hinted,1);assert.equal(p5.weaknesses[0].skill,'連接詞');assert.equal(weekly.tracks.find(t=>t.mode==='ieltsReading').distinct,1);assert.equal(weekly.days[0].day,'2026-12-11');assert.equal(weekly.days[0].attempts,1);
   await goto(page,'learn');await page.locator('#weeklyExamEvidence > summary').click();await audit(page,'weekly-exam-evidence',width,height);
   // Expanded study shortcuts must remain compact and keep existing route access.
   await goto(page,'learn');
   await page.getByText('接續上次與其他快捷操作',{exact:true}).click();
   const resume=page.locator('.study-resume-panel');
   await resume.waitFor();
   assert.equal(await resume.locator('.hero-poster').count(),0);
   assert.equal(await resume.locator('[data-entry="learn"]').count(),0);
   for(const key of ['data-daily-deck','data-memory-map','data-guild-tab="map"','data-entry="overview"','data-entry="data"'])assert.equal(await resume.locator('['+key+']').count(),1);
   await audit(page,'learn-shortcuts-expanded',width,height);
   // Synthetic document only in this isolated browser context. No private user data.
   await goto(page,'threads');
   const fixture='# Responsive Fixture\nA quiet library offers space to think.\n'+('LongUnbrokenIdentifier'.repeat(12))+'\n'+Array.from({length:16},(_,i)=>'Paragraph '+(i+1)+': A reader can continue without losing the current position.').join('\n');
   await page.locator('#knowledgeRoot input[type="file"]').first().setInputFiles({name:'ecu-responsive-fixture-a-very-long-document-title-for-WebKit.md',mimeType:'text/markdown',buffer:Buffer.from(fixture)});
   await page.locator('.kn-post').first().waitFor();
   assert(await page.locator('.kn-current-title').first().innerText().then(t=>t.includes('a-very-long-document-title-for-WebKit')));
   await audit(page,'threads-with-document',width,height);
   const bookId=await page.locator('.kn-book-select').inputValue();
   if(!bookId)throw Error('Synthetic document did not select');
   await page.getByRole('button',{name:'原有閱讀模式',exact:true}).click();
   await page.locator('#readerTop').waitFor();
   await audit(page,'novel-reader',width,height);
   await page.screenshot({path:dir+'/'+width+'x'+height+'-reader.png',timeout:8000}).catch(()=>{});
   await goto(page,'research');
   await page.waitForFunction(id=>Array.from(document.querySelectorAll('.kn-book-select option')).some(o=>o.value===id),bookId);
   await page.locator('.kn-book-select').selectOption(bookId);
   await page.locator('.kn-post').first().waitFor();
   await audit(page,'research-with-document',width,height);
   await page.locator('.kn-research-notebook > summary').click();
   await page.locator('.kn-research-notebook textarea').first().fill('Test research question: '+('UnbrokenResearchIdentifier'.repeat(10)));
   await audit(page,'research-notebook-expanded',width,height);
   // Verify dark theme using actual site control, not just media emulation.
   const theme=await page.locator('html').getAttribute('data-theme');
   if(theme!=='dark')await page.locator('[data-toggle-theme]:visible').first().click();
   await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
   await audit(page,'research-dark',width,height);
   await goto(page,'reading');
   await audit(page,'library-dark',width,height);
   await goto(page,'home');
   await audit(page,'island-dark',width,height);
   await goto(page,'home/map');
   await page.locator('.em-profile [data-island-mode="phone"]').click();
   await page.locator('.iphone16-screen').waitFor();
   // Reopening the phone intentionally retains the previous app. Explicitly return to the launcher.
   await page.locator('.iphone16-homebar').click();
   await page.locator('.iphone16-screen [data-phone-app="ig"]').first().waitFor();
   await audit(page,'phone-home',width,height);
   const libraryTile=page.locator('.ip-homescreen [data-thread-library-launcher="1"]');
   await libraryTile.waitFor();
   assert.equal(await libraryTile.getAttribute('aria-label'),'Threads Library');
   assert.equal(await libraryTile.evaluate(el=>Array.from(el.parentElement.children).indexOf(el)),1);
   await libraryTile.click();
   await page.locator('#knowledgeRoot').waitFor();
   await page.getByRole('heading',{name:'Threads Library · 串文閱讀',exact:true}).waitFor();
   await page.getByRole('button',{name:'← 返回手機桌面',exact:true}).click();
   await page.locator('.ip-homescreen').waitFor();
   await page.locator('.ip-homescreen [data-phone-app="threads"]').click();
   await page.locator('.ip-thread-library-link').click();
   await page.locator('#knowledgeRoot').waitFor();
   await page.getByRole('button',{name:'返回 Threads 社群',exact:true}).click();
   await page.locator('.iphone16-screen.ip-theme-threads').waitFor();
   await page.locator('.iphone16-homebar').click();
   await page.locator('.iphone16-screen [data-phone-app="ig"]').first().click();
   await page.locator('.ip-ig-bottom').waitFor();
   await audit(page,'phone-instagram',width,height);
   await auditPhonePalette(page,'dark');
   const fullPhoto=page.locator('.ip-picture.ip-ig-photo > img').first();
   await fullPhoto.waitFor({state:'attached'});
   assert.equal(await fullPhoto.evaluate(img=>getComputedStyle(img).objectFit),'contain');
   await page.screenshot({path:dir+'/'+width+'x'+height+'-instagram.png',timeout:8000}).catch(()=>{});
   const expand=page.locator('[data-phone-expand="1"]');
   if(!await page.locator('.phone-fullscreen').count())await expand.click();
   await audit(page,'phone-instagram-fullscreen',width,height);
   await page.locator('.ip-ig-bottom button').last().click();
   await audit(page,'phone-instagram-profile',width,height);
   await page.screenshot({path:dir+'/'+width+'x'+height+'-instagram-fullscreen.png',timeout:8000}).catch(()=>{});
   // The home indicator is a real control; exercise the other apps from the home grid.
   for(const app of ['messages','gmail','threads','x','photos','settings','notifications','camera','maps','phone','netflix','youtube','music']){
    try{
    await page.locator('.iphone16-homebar').click();
    await page.locator('.ip-homescreen').waitFor();
    const tile=page.locator('.ip-homescreen .ip-app-tile[data-phone-app="'+app+'"]');
    await tile.click();
    await page.locator('.iphone16-screen.ip-theme-'+app).waitFor();
    await audit(page,'phone-'+app,width,height);
    if(app==='gmail'){
     const mail=page.locator('.ip-mail-row').first();await mail.click();
     await page.locator('.ip-mail-body').waitFor();await audit(page,'phone-gmail-open-mail',width,height);
    }
    if(app==='messages'){
     await page.locator('.iphone16-screen [data-island-chat="contacts"]').first().click();
     await audit(page,'phone-messages-contacts',width,height);
    }
    }catch(e){failures.push({label:'phone-'+app,width,height,issues:[e.message]});await page.screenshot({path:dir+'/'+width+'x'+height+'-phone-'+app+'-error.png',timeout:8000}).catch(()=>{});}
   }
   if(await page.locator('.phone-fullscreen').count())await page.locator('[data-phone-expand="1"]').click();
   assert.equal(await page.locator('.phone-fullscreen').count(),0);
   await audit(page,'phone-exit-fullscreen',width,height);
   await page.locator('.iphone16-homebar').click();
   await page.locator('.ip-dock [data-phone-app="ig"]').click();
   await page.locator('[data-toggle-theme]:visible').first().click();
   await page.waitForFunction(()=>document.documentElement.dataset.theme!=='dark');
   await page.locator('.iphone16-screen.ip-theme-ig').waitFor();
   await auditPhonePalette(page,'light');
   await audit(page,'phone-instagram-light',width,height);
   if(errors.length)failures.push({width,height,issues:errors});
  }catch(e){failures.push({width,height,issues:[e.message]});await page.screenshot({path:dir+'/'+width+'x'+height+'-error.png',fullPage:true}).catch(()=>{});}
  finally{await context.close();}
 }
 // Isolate cache and test network failure before the first photo request.
 const isolated=await browser.newContext({viewport:{width:320,height:568},deviceScaleFactor:1,hasTouch:true});
 const imagePage=await isolated.newPage();imagePage.setDefaultTimeout(20000);
 const blocked=[];
 try{
  await isolated.route(/\/assets\/(?:optimized\/social\/[^/?]+\.webp|social\/[^/?]+\.png)(?:\?|$)/i,async route=>{blocked.push(route.request().url());await route.abort();});
  await goto(imagePage,'home/map');
  await imagePage.locator('.em-profile [data-island-mode="phone"]').click();
  await imagePage.locator('.ip-dock [data-phone-app="ig"]').click();
  const picture=imagePage.locator('.ip-ig-post .ip-picture.ip-ig-photo img').first();
  await picture.scrollIntoViewIfNeeded();
  await imagePage.waitForFunction(()=>Array.from(document.querySelectorAll('.ip-ig-post img[data-asset-fallback="true"]')).some(img=>img.complete&&img.naturalWidth>0&&img.getAttribute('src')?.endsWith('.svg')));
  assert(blocked.some(url=>/\/optimized\/social\/[^/?]+\.webp/i.test(url)),'Expected a real blocked WebP request');
  assert(blocked.some(url=>/\/assets\/social\/[^/?]+\.png/i.test(url)),'Expected fallback to original PNG before SVG');
  await audit(imagePage,'phone-social-image-fallback',320,568);
 }catch(e){failures.push({label:'phone-social-image-fallback',width:320,height:568,blocked:blocked.slice(0,12),issues:[e.message]});await imagePage.screenshot({path:dir+'/image-fallback-error.png',timeout:8000}).catch(()=>{});}
 finally{await isolated.close();}
 // Cold navigation measurements: fresh contexts, local test server, fixed 1s sampling after app ready.
 // Report transfer/resource size separately; neither is a real-user network benchmark.
 const performanceSamples=[];
 for(const route of ['home','reading','threads','mystery']){
  const cold=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});
  try{
   const p=await cold.newPage();p.setDefaultTimeout(20000);
   await goto(p,route);await p.waitForTimeout(1000);
   const sample=await p.evaluate(()=>{
    const resources=performance.getEntriesByType('resource').filter(r=>new URL(r.name).origin===location.origin);
    const groups={};
    for(const r of resources){
     const url=new URL(r.name),m=url.pathname.match(/\/assets\/([^/]+)/),key=m?'assets/'+m[1]:url.pathname.includes('/js/')?'javascript':url.pathname.endsWith('.css')?'css':'other';
     const g=groups[key]||{requests:0,transferBytes:0,encodedBytes:0};
     g.requests++;g.transferBytes+=r.transferSize||0;g.encodedBytes+=r.encodedBodySize||0;groups[key]=g;
    }
    return {modules:resources.map(r=>new URL(r.name).pathname).filter(p=>p.includes('/js/')),groups,requests:resources.length,transferBytes:resources.reduce((n,r)=>n+(r.transferSize||0),0),encodedBytes:resources.reduce((n,r)=>n+(r.encodedBodySize||0),0),posterPreload:!!document.querySelector('link[rel="preload"][href*="royal-delusion"]')};
   });
   performanceSamples.push({route,...sample});
   assert.equal(sample.posterPreload,false,'Retired study poster must not be preloaded');
   const loaded=name=>sample.modules.some(p=>p.endsWith('/'+name));
   if(route==='home'){assert(!loaded('knowledge.js'),'Home map should not eagerly load research tools');assert(!loaded('original-cases.js'),'Home map should not eagerly load case workspaces');assert(!loaded('cloud-backup.js'),'Home map should not eagerly load cloud tools');}
   if(route==='threads')assert(loaded('knowledge.js'),'Threads must load its feature');
   if(route==='mystery')assert(loaded('original-cases.js'),'Mystery must load its cases');
  }catch(e){failures.push({label:'cold-'+route,issues:[e.message]});}
  finally{await cold.close();}
 }
 await writeFile(dir+'/performance.json',JSON.stringify({engine,sampling:'Fresh context; local test server; 1 second after app ready; same-origin completed resource entries only',samples:performanceSamples},null,2));
 console.log('Cold navigation samples: '+JSON.stringify(performanceSamples));
}finally{
 await writeFile(dir+'/report.json',JSON.stringify({engine,results,failures},null,2));
 await browser.close();
}
console.log(JSON.stringify({engine,checks:results.length,failures},null,2));
assert.equal(failures.length,0,'Responsive audit has failures; see diagnostics.');

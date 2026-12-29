// The side menu on wide screens: folds away, comes back with ☰, and stays as it was left. Narrow screens keep the drawer.
import assert from 'node:assert/strict';
import * as pw from 'playwright';
const base=process.env.SITE_URL||'http://127.0.0.1:8765/',engine=process.env.ECU_ENGINE||'chromium',shots=process.env.SHOTS;
const browser=await pw[engine].launch();
const left=p=>p.locator('.main-wrap').evaluate(e=>Math.round(e.getBoundingClientRect().left));
const shot=async(p,n)=>{if(shots)await p.screenshot({path:shots+'/'+n+'.png'});};
try{
 for(const [name,width,height] of [['desktop',1440,900],['tablet-wide',1180,820]]){
  const c=await browser.newContext({viewport:{width,height},hasTouch:name!=='desktop'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'#/reading');await p.waitForFunction(()=>window.ecuAppReady);
  assert.equal(await left(p),248);assert(!await p.locator('#unfoldMenuBtn').isVisible());await shot(p,name+'-open');
  await p.locator('#foldMenuBtn').click();
  assert(!await p.locator('#sidebar').isVisible());assert.equal(await left(p),60);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'unfoldMenuBtn');
  await p.evaluate(()=>scrollTo(0,900));assert(await p.locator('#unfoldMenuBtn').isVisible());await shot(p,name+'-folded');
  await p.reload();await p.waitForFunction(()=>window.ecuAppReady);assert(!await p.locator('#sidebar').isVisible(),'stays folded after a reload');
  await p.locator('#unfoldMenuBtn').click();assert(await p.locator('#sidebar').isVisible());assert.equal(await left(p),248);
  await p.locator('#sidebar .nav-primary[data-entry="home"]').click();await p.locator('.town-strip').waitFor();
  assert(!await p.locator('[data-town-menu]').isVisible());
  await p.locator('#foldMenuBtn').click();assert.equal(await left(p),0,'the island gets the whole width');
  assert(!await p.locator('#unfoldMenuBtn').isVisible());await p.waitForTimeout(shots?2500:0);await shot(p,name+'-island-folded');
  await p.locator('[data-town-menu]').click();assert(await p.locator('#sidebar').isVisible());assert.equal(await left(p),248);
  // Folded on a wide screen, then turned to a narrow one: the drawer still works.
  await p.locator('#foldMenuBtn').click();await p.setViewportSize({width:820,height:1180});
  await p.locator('[data-town-menu]').click();await p.locator('#sidebar.open').waitFor();assert(!await p.locator('#foldMenuBtn').isVisible());
  await p.locator('#closeDrawerBtn').click();await p.waitForFunction(()=>!document.querySelector('#sidebar.open'));
  await p.setViewportSize({width,height});assert(!await p.locator('#sidebar').isVisible(),'the drawer leaves the choice alone');
  assert.deepEqual(errors,[]);await c.close();console.log('ok',engine,name);
 }
 const p=await browser.newPage({viewport:{width:390,height:844}});await p.goto(base+'#/reading');await p.waitForFunction(()=>window.ecuAppReady);
 assert(!await p.locator('#unfoldMenuBtn').isVisible());await p.locator('#menuBtn').click();await p.locator('#sidebar.open').waitFor();assert(!await p.locator('#foldMenuBtn').isVisible());console.log('ok',engine,'phone');
}finally{await browser.close();}

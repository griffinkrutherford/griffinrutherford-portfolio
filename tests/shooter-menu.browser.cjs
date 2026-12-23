/*
 * Kaleidovoid's drawn menus with real fingers, keys and a mouse.
 *   SITE_URL=http://127.0.0.1:8000/ node tests/shooter-menu.browser.cjs
 */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const site=process.env.SITE_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const open=async options=>{
  const context=await browser.newContext(options),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{localStorage.arcadeGame='shooter';});
  await page.goto(site,{waitUntil:'domcontentloaded'});await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.ShooterGame,null,{timeout:60000});await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');
  return {context,page,errors};
 };
 const state=page=>page.evaluate(()=>document.querySelector('.kv-dialog').dataset.state);
 const stage=(page,id)=>page.locator(`.kv-screen [data-act="stop"][data-value="${id}"]`);
 const middle=async at=>{const b=await at.boundingBox();return[b.x+b.width/2,b.y+b.height/2];};
 try{
  // A finger: the first tap on a stage only chooses it, so that Practice and Home sky can be reached. The second one starts it.
  let {context,page,errors}=await open({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});
  const tap=async at=>{await page.touchscreen.tap(...await middle(at));await page.waitForTimeout(250);};
  await tap(page.locator('.kv-screen [data-act="map"]'));assert.equal(await state(page),'map');
  await tap(stage(page,'1-2'));assert.equal(await state(page),'map','the first tap does not start the stage');
  const sky=page.locator('.kv-screen [data-act="hang"]');assert.equal(await sky.getAttribute('aria-pressed'),'false','1-2 is chosen, and 1-1 is the home sky');
  await tap(sky);assert.equal(await sky.getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>localStorage.shooterHome),'1-2');
  await tap(stage(page,'1-1'));assert.equal(await state(page),'map');await tap(page.locator('.kv-screen [data-act="practice"]'));
  assert.equal(await state(page),'playing');assert.equal(await page.evaluate(()=>ShooterGame.game.stage.id),'1-1');assert.deepEqual(errors,[]);await context.close();
  ({context,page,errors}=await open({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true}));
  await page.touchscreen.tap(...await middle(page.locator('.kv-screen [data-act="map"]')));await page.waitForSelector('.kv-dialog[data-state="map"]');
  for(const now of ['map','playing']){await page.touchscreen.tap(...await middle(stage(page,'1-2')));await page.waitForTimeout(250);assert.equal(await state(page),now);}
  assert.equal(await page.evaluate(()=>ShooterGame.game.stage.id),'1-2');assert.deepEqual(errors,[]);await context.close();
  // A mouse has already chosen by pointing, so one click starts. Keys: a touch before them changes nothing, one Enter starts.
  ({context,page,errors}=await open({viewport:{width:1440,height:900}}));
  await page.locator('.kv-screen [data-act="map"]').click();await page.waitForSelector('.kv-dialog[data-state="map"]');await page.mouse.click(...await middle(stage(page,'1-2')));assert.equal(await state(page),'playing','one click');assert.equal(await page.evaluate(()=>ShooterGame.game.stage.id),'1-2');await context.close();
  ({context,page,errors}=await open({viewport:{width:1440,height:900}}));
  await page.locator('.kv-screen [data-act="map"]').click();await page.waitForSelector('.kv-dialog[data-state="map"]');await page.mouse.click(4,4);await stage(page,'1-1').focus();await page.keyboard.press('ArrowRight');const at=await page.evaluate(()=>document.activeElement.dataset.value);assert(at&&at!=='1-1','the arrow moves on the chart');
  await page.keyboard.press('Enter');assert.equal(await state(page),'playing','one Enter');assert.equal(await page.evaluate(()=>ShooterGame.game.stage.id),at);assert.deepEqual(errors,[]);await context.close();
  console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

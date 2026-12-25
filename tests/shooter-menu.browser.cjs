/*
 * Kaleidovoid's drawn menus with real fingers, keys and a mouse.
 *   SITE_URL=http://127.0.0.1:8000/ node tests/shooter-menu.browser.cjs
 */
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),throughWarning=require('./through-warning.cjs');
const site=process.env.SITE_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=process.env.BROWSER==='webkit'?await webkit.launch():await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const open=async options=>{
  const context=await browser.newContext(options),page=await context.newPage(),errors=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{localStorage.arcadeGame='shooter';});
  await page.goto(site,{waitUntil:'domcontentloaded'});await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.ShooterGame,null,{timeout:60000});await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');
  return {context,page,errors};
 };
 const state=page=>page.evaluate(()=>document.querySelector('.kv-dialog').dataset.state);
 const stage=(page,id)=>page.locator(`.kv-screen [data-act="stop"][data-value="${id}"]`);
 const middle=async at=>{const b=await at.boundingBox();return[b.x+b.width/2,b.y+b.height/2];};
 try{
  // A finger: the first tap on a stage only chooses it, so that Start and Home sky can be reached. The second one starts it.
  let {context,page,errors}=await open({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});
  const tap=async at=>{await page.touchscreen.tap(...await middle(at));await page.waitForTimeout(250);};
  await tap(page.locator('.kv-screen [data-act="map"]'));assert.equal(await state(page),'map');
  await tap(stage(page,'1-2'));assert.equal(await state(page),'map','the first tap does not start the stage');
  const sky=page.locator('.kv-screen [data-act="hang"]');assert.equal(await sky.getAttribute('aria-pressed'),'false','1-2 is chosen, and 1-1 is the home sky');
  await tap(sky);assert.equal(await sky.getAttribute('aria-pressed'),'true');assert.equal(await page.evaluate(()=>localStorage.shooterHome),'1-2');
  await tap(stage(page,'1-1'));assert.equal(await state(page),'map');await tap(page.locator('.kv-screen [data-act="from"]'));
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
  // Another sky: pointing at it turns nothing, a press brings it up, two quick ones do no harm, and its stages start as all others do. Mouse and finger.
  for(const options of [{viewport:{width:1440,height:900}},{viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true}]){
   ({context,page,errors}=await open(options));const touch=!!options.hasTouch,press=async at=>{const [x,y]=await middle(at);if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);await page.waitForTimeout(150);};
   const picked=()=>page.evaluate(()=>document.querySelector('.kv-stop[data-chosen]').dataset.value);
   await press(page.locator('.kv-screen [data-act="map"]'));await page.waitForSelector('.kv-dialog[data-state="map"]');
   if(!touch){for(const id of ['2-1','3-1','2-1']){await page.mouse.move(...await middle(stage(page,id)),{steps:4});assert.equal((await picked())[0],'1','pointing at a sky far away turns nothing');}}
   const [x,y]=await middle(stage(page,'2-1'));for(let i=0;i<2;i++)if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
   assert.equal(await state(page),'map');assert.equal(await picked(),'2-1');
   await press(stage(page,'2-2'));if(touch)await press(stage(page,'2-2'));assert.equal(await state(page),'playing');assert.equal(await page.evaluate(()=>ShooterGame.game.stage.id),'2-2');assert.equal(await page.evaluate(()=>ShooterGame.game.score),0);assert.deepEqual(errors,[]);await context.close();
  }
  console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

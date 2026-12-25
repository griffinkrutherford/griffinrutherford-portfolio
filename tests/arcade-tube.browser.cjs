/*
 * The tube glass over both arcade games: on by default, one still layer on whole device pixels, a switch that is remembered.
 *   SITE_URL=http://127.0.0.1:8000/ node tests/arcade-tube.browser.cjs
 */
const assert=require('node:assert/strict'),{chromium}=require('playwright'),throughWarning=require('./through-warning.cjs');
const site=process.env.SITE_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const open=async(options={},setup)=>{
  const context=await browser.newContext({viewport:{width:1280,height:800},...options});if(setup)await context.addInitScript(setup);
  const page=await context.newPage(),errors=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site,{waitUntil:'domcontentloaded'});await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.getElementById('pacman-maze')?.width>1&&window.Arcade?.change);
  return {context,page,errors};
 };
 const glass=(page,selector)=>page.evaluate(s=>{
  const box=document.querySelector(s),style=getComputedStyle(box),layer=getComputedStyle(box,'::after'),device=n=>parseFloat(style.getPropertyValue(n)||0)*devicePixelRatio;
  return {shown:layer.display!=='none'&&layer.backgroundImage!=='none',still:layer.animationName==='none',sizes:['--pixel','--lit-rows','--third','--line-top','--line-left'].map(device),blend:layer.mixBlendMode,edge:getComputedStyle(box,'::before').display!=='none',glow:!!box.querySelector('.arcade-glow')&&getComputedStyle(box.querySelector('.arcade-glow')).display!=='none',gray:['--lit','--dark'].map(n=>parseInt(style.getPropertyValue(n).slice(4)))};
 },selector);
 const whole=({sizes},where)=>{for(const n of sizes)assert(Math.abs(n-Math.round(n))<.02,`${where}: whole device pixels, not ${sizes}`);};
 const maze=async page=>{await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await page.waitForSelector('.maze-dialog[data-state="playing"]');};
 const shooter=async page=>{await page.evaluate(()=>window.Arcade.pick('shooter'));await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForSelector('.kv-dialog[data-state="playing"]');};
 try{
  for(const deviceScaleFactor of [1,1.25,1.5,2,3])for(const [name,start,box] of [['aMAZEment',maze,'.maze-stage'],['Kaleidovoid',shooter,'.kv-stage']]){
   const {context,page,errors}=await open({deviceScaleFactor});await start(page);
   const seen=await glass(page,box),where=`${name} at ${deviceScaleFactor}`;assert(seen.shown&&seen.still,`${where}: on by default and still`);whole(seen,where);assert(seen.glow&&seen.edge);
   const [dots,lit]=seen.sizes,[high,low]=seen.gray;assert.equal(seen.blend,'overlay');assert(Math.abs((high*lit+low*(dots-lit))/dots-127.5)<1.5,`${where}: the lit rows gain what the dark rows lose, ${seen.gray}`);assert(dots<2||lit<dots&&low<high,`${where}: a dark line in every row`);
   assert.deepEqual(errors,[]);await context.close();
  }
  // In the cabinets the glass lies over the picture too.
  {const {context,page}=await open({deviceScaleFactor:2});
   for(const [id,box] of [['maze','.maze-screen'],['shooter','.kv-tube']]){
    await page.evaluate(id=>window.Arcade.pick(id),id);await page.waitForFunction(b=>document.querySelector(`${b} .arcade-glow`),box,{timeout:60000});
    const [layer,glow,picture]=await page.evaluate(b=>{const e=document.querySelector(b),z=(n,p)=>parseInt(getComputedStyle(n,p).zIndex)||0;return[z(e,'::after'),z(e.querySelector('.arcade-glow')),z(e.querySelector('canvas'))];},box);assert(layer>=picture&&glow>=picture,`${box}: ${layer} and ${glow} over ${picture}`);
   }await context.close();}
  // The switch, in both games, for both games.
  let {context,page}=await open();await maze(page);await page.keyboard.press('p');
  const button=page.locator('.maze-dialog [data-act="tube"]');assert.equal(await button.textContent(),'CRT on');await button.click();assert.equal(await button.textContent(),'CRT off');
  let seen=await glass(page,'.maze-stage');assert(!seen.shown&&!seen.edge&&!seen.glow,'nothing of it is left');
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.Arcade?.change);assert(!(await glass(page,'.maze-screen')).shown,'remembered');
  await shooter(page);assert(!(await glass(page,'.kv-stage')).shown,'one switch for both games');await page.keyboard.press('p');await page.locator('.kv-screen [data-act="tube"]').click();assert((await glass(page,'.kv-stage')).shown);await context.close();
  // On a phone, where the games fill the screen, the switch works the same.
  for(const [start,box] of [[maze,'.maze-stage'],[shooter,'.kv-stage']]){
   ({context,page}=await open({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true}));await start(page);assert((await glass(page,box)).shown);await page.evaluate(()=>{Arcade.tube.on=false;});
   const off=await glass(page,box);assert(!off.shown&&!off.edge&&!off.glow,`${box} on a phone: off`);await context.close();
  }
  // The calmer picture has none, as the seizure warning says: chosen for one game it leaves the other alone, and the choice of the glass itself stays.
  const none=async(page,box)=>{const g=await glass(page,box);assert(!g.shown&&!g.edge&&!g.glow,`${box}: no glass`);};
  for(const [game,start,box,dialog] of [['maze',maze,'.maze-stage','.maze-dialog'],['shooter',shooter,'.kv-stage','.kv-dialog']]){
   ({context,page}=await open());await start(page);await page.keyboard.press('p');const calm=page.locator(dialog+' [data-act="calm"]'),crt=page.locator(dialog+' [data-act="tube"]');
   await calm.click();await none(page,box);assert.equal(await crt.textContent(),'CRT off: calmer');assert(await crt.isDisabled(),'the switch rests');assert.equal(await page.evaluate(()=>localStorage.getItem('arcadeTube')),null,'nothing was chosen for it');
   assert.equal(await page.evaluate(g=>ArcadeWarning.motion(g).matches,game==='maze'?'shooter':'maze'),false);
   await calm.click();assert((await glass(page,box)).shown,'back again');assert.equal(await crt.textContent(),'CRT on');assert(await crt.isEnabled());await context.close();
   ({context,page}=await open({reducedMotion:'reduce'}));await start(page);await none(page,box);
   // Less motion asked for by the device: off, the switch says why, and whoever wants it can have it, also next time.
   await page.keyboard.press('p');const own=page.locator(dialog+' [data-act="tube"]');assert.equal(await own.textContent(),'CRT off by device');assert(await own.isEnabled());await own.click();assert.equal(await own.textContent(),'CRT on');assert((await glass(page,box)).shown);
   await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.Arcade?.change);assert.equal(await page.evaluate(()=>Arcade.tube.on),true,'remembered');await context.close();
  }
  ({context,page}=await open({contrast:'more'}));await maze(page);assert(!(await glass(page,'.maze-stage')).shown,'more contrast switches it off');await context.close();
  ({context,page}=await open({forcedColors:'active'}));await shooter(page);assert(!(await glass(page,'.kv-stage')).shown);await context.close();
  // Storage that refuses.
  ({context,page}=await open({},()=>{Storage.prototype.setItem=()=>{throw new DOMException('blocked','SecurityError');};}));await maze(page);await page.keyboard.press('p');await page.locator('.maze-dialog [data-act="tube"]').click();assert(!(await glass(page,'.maze-stage')).shown);await context.close();
  console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

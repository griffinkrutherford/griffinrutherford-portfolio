/* The homepage maze game, its controls and the glass around it. Serve the site, then: node tests/homepage-game.browser.cjs */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const fs=require('node:fs');
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium;
 const browser=await engine.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/';
 const out=process.env.SCREENSHOT_DIR||'/tmp/homepage-game-review';fs.mkdirSync(out,{recursive:true});
 const errors=[];
 const open=async(options={},setup)=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options});
  const page=await context.newPage();await throughWarning(page);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|Failed to load resource|due to access control/.test(m.text()))errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  if(setup)await page.addInitScript(setup);
  await page.goto(new URL('index.html',root).href);
  return {context,page};
 };
 const state=page=>page.locator('.maze-dialog').getAttribute('data-state');
 const picture=page=>page.locator('.maze-stage canvas').evaluate(c=>c.toDataURL());
 const score=page=>page.locator('.maze-dialog').getAttribute('data-score').then(Number);
 /* The start street stands between the card and the game: one more press, on Play. */
 const begin=async(page,how='click')=>{await page.locator('#play-game')[how]();await page.locator('.maze-screens [data-act="play"]')[how]();};
 const settle=page=>page.waitForFunction(()=>document.querySelector('.maze-ready').hidden);
 try{
  // A slow load: the site color can change before the demo has been measured. It must wait, not throw.
  let {context,page}=await open({},()=>{const Real=window.ResizeObserver;window.ResizeObserver=class extends Real{constructor(run){super((...seen)=>setTimeout(()=>run(...seen),900));}};});
  await page.evaluate(()=>window.dispatchEvent(new CustomEvent('portfolio:theme',{detail:{primary:'#22aa88',secondary:'#aa2288'}})));
  await page.waitForTimeout(400);assert.deepEqual(errors,[],'a color change before the demo is measured');await context.close();

  // Desktop: the demo runs only while it is on screen.
  ({context,page}=await open());
  const demo=page.locator('#pacman-maze'),play=page.locator('#play-game');
  assert.equal(await demo.getAttribute('data-running'),'false','the demo rests off screen');
  await play.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');
  await page.waitForTimeout(2200);const one=await demo.evaluate(c=>c.toDataURL());await page.waitForTimeout(400);assert.notEqual(await demo.evaluate(c=>c.toDataURL()),one,'the demo plays itself');
  // Pixel art: one canvas pixel per maze pixel, enlarged by a whole number without smoothing.
  const grid=sel=>page.locator(sel).evaluate(c=>({w:c.width,h:c.height,scale:c.getBoundingClientRect().width*devicePixelRatio/c.width,render:getComputedStyle(c).imageRendering}));
  const crisp=(g,label)=>{assert(g.w%10===0&&g.w<=270&&g.h<=210,`${label} is drawn small`);assert(g.scale>=1&&Math.abs(g.scale-Math.round(g.scale))<.02,`${label} has a whole-number scale, not ${g.scale}`);assert.match(g.render,/pixelated|crisp-edges/);};
  crisp(await grid('#pacman-maze'),'the demo');
  const retro=page.locator('#retro-link');assert.equal((await retro.textContent()).trim(),'Retro Mode');assert.equal(await retro.getAttribute('href'),'90s.html');

  // Play opens the dialog and moves focus into it.
  const scrolled=await page.evaluate(()=>scrollY);
  await play.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.activeElement?.matches('.maze-screens [data-act="play"]'));await page.keyboard.press('Enter');
  assert(await page.locator('.maze-dialog').isVisible());assert.equal(await state(page),'playing');
  assert(await page.locator('.maze-stage').evaluate(el=>document.activeElement===el));
  assert.equal(await demo.getAttribute('data-running'),'false','the demo rests during the game');
  await settle(page);await page.waitForTimeout(400);crisp(await grid('.maze-stage canvas'),'the game');

  // Arrows and WASD both steer: left along the start row takes coins, then D goes back over empty stones.
  await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>Number(document.querySelector('.maze-dialog').dataset.score)>=20);
  await page.keyboard.press('d');await page.waitForTimeout(900);
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>Number(document.querySelector('.maze-dialog').dataset.score)>=50);
  for(const key of ['ArrowDown','ArrowUp',' ','PageDown','End'])await page.keyboard.press(key);
  await page.mouse.wheel(0,500);await page.waitForTimeout(150);
  assert.equal(await page.evaluate(()=>scrollY),scrolled,'the page stays still behind the game');
  await page.screenshot({path:`${out}/game-desktop.png`});

  // Pause with P, with Escape, and by hiding the tab; the picture must stop.
  const live=await picture(page);
  await page.waitForFunction(old=>document.querySelector('.maze-stage canvas').toDataURL()!==old,live,{timeout:3000});
  await page.keyboard.press('p');assert.equal(await state(page),'paused');
  const frozen=await picture(page);await page.waitForTimeout(250);assert.equal(await picture(page),frozen,'pause stops the game');
  assert(await page.locator('[data-act="resume"]').evaluate(el=>document.activeElement===el));
  for(let i=0;i<8;i++){await page.keyboard.press('Tab');assert(await page.locator('.maze-dialog').evaluate(el=>el.contains(document.activeElement)),'focus stays in the game');}
  for(let i=0;i<8;i++){await page.keyboard.press('Shift+Tab');assert(await page.locator('.maze-dialog').evaluate(el=>el.contains(document.activeElement)),'focus stays in the game backwards');}
  await page.keyboard.press('p');assert.equal(await state(page),'playing');
  await page.keyboard.press('Escape');assert.equal(await state(page),'paused','the first Escape pauses');
  await page.locator('[data-act="resume"]').click();assert.equal(await state(page),'playing');
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});
  assert.equal(await state(page),'paused','a hidden tab pauses the game');
  await page.locator('[data-act="mute"]').click();assert.equal(await page.locator('[data-act="mute"]').getAttribute('aria-pressed'),'true');assert.equal(await page.getByRole('button',{name:'Sound off'}).innerText(),'','an icon, with a name for screen readers');assert.equal(await page.evaluate(()=>localStorage.getItem('mazeMuted')),'true');
  await page.locator('[data-act="restart"]').click();assert.equal(await state(page),'playing');assert.equal(await score(page),0);
  assert(Number(await page.evaluate(()=>localStorage.getItem('mazeHighScore')))>=0);
  await page.keyboard.press('Escape');await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('.maze-dialog').open);
  assert(await play.evaluate(el=>document.activeElement===el),'focus returns to Play');
  await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');
  assert.equal(await page.evaluate(()=>scrollY),scrolled,'closing does not move the page');

  // Left alone, the game ends, offers another go and keeps the best score.
  await begin(page);await settle(page);await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='over',null,{timeout:90000});
  assert.match(await page.locator('.maze-overlay').innerText(),/Game over[\s\S]*Continue[\s\S]*New game/i);
  assert(Number(await page.evaluate(()=>localStorage.getItem('mazeHighScore')))>0);
  await page.screenshot({path:`${out}/game-over.png`});
  await page.keyboard.press('Enter');assert.equal(await state(page),'playing','Enter plays again');
  await page.locator('[data-act="close"]').click();

  // The other route on the card still opens Retro Mode.
  await retro.click();await page.waitForURL(/90s\.html$/);await context.close();

  // Touch: the pad and swipes both steer.
  ({context,page}=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true}));
  await page.locator('#play-game').scrollIntoViewIfNeeded();await begin(page,'tap');await settle(page);
  assert(await page.locator('.maze-pad').isHidden(),'a phone starts with swipes');
  await page.locator('.maze-tools [data-act="pause"]').tap();for(const box of await page.locator('.maze-tools button:visible').evaluateAll(all=>all.map(b=>b.getBoundingClientRect().toJSON())))assert(box.width>=44&&box.height>=44&&box.left>=0&&box.right<=390);
  await page.locator('.maze-stats [data-hud="score"]').evaluate(e=>{e.dataset.was=e.textContent;e.textContent='1,234,560';});for(const box of await page.locator('.maze-tools button:visible').evaluateAll(all=>all.map(b=>b.getBoundingClientRect().toJSON())))assert(box.left>=0&&box.right<=390,'a long score leaves Close on the screen');await page.locator('.maze-stats [data-hud="score"]').evaluate(e=>{e.textContent=e.dataset.was;});
  await page.locator('.maze-overlay [data-act="pad"]').tap();await page.locator('.maze-overlay [data-act="resume"]').tap();assert(await page.locator('.maze-pad').isVisible());
  for(const box of await page.locator('.maze-pad button, .maze-tools button:visible').evaluateAll(all=>all.map(b=>b.getBoundingClientRect().toJSON())))assert(box.width>=44&&box.height>=44&&box.left>=0&&box.right<=390&&box.bottom<=844,'comfortable touch targets on screen');
  await page.locator('[data-dir="1"]').tap();await page.waitForFunction(()=>Number(document.querySelector('.maze-dialog').dataset.score)>=20);
  const before=await score(page);
  await page.locator('.maze-stage').evaluate(el=>{const go=(type,x)=>el.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:400,bubbles:true}));go('pointerdown',120);go('pointermove',150);go('pointerup',150);});
  await page.waitForFunction(n=>Number(document.querySelector('.maze-dialog').dataset.score)>=n+20,before);
  await page.screenshot({path:`${out}/game-phone.png`});
  await page.setViewportSize({width:844,height:390});await page.waitForTimeout(200);
  for(const box of await page.locator('.maze-pad button, .maze-tools button:visible, .maze-stage canvas').evaluateAll(all=>all.map(b=>b.getBoundingClientRect().toJSON())))assert(box.left>=0&&box.right<=845&&box.top>=0&&box.bottom<=391,'fits a phone on its side');
  await page.screenshot({path:`${out}/game-phone-landscape.png`});await context.close();

  // Blocked storage never stops the page or the game.
  ({context,page}=await open({},()=>{const real=window.localStorage;const deny=()=>{throw new DOMException('blocked','SecurityError');};Object.defineProperty(window,'localStorage',{get:()=>new Proxy(real,{get:(t,k)=>/^maze/.test(String(k))?undefined:k==='getItem'?key=>/^maze/.test(key)?deny():t.getItem(key):k==='setItem'?(key,v)=>/^maze/.test(key)?deny():t.setItem(key,v):Reflect.get(t,k)})});}));
  await begin(page);await settle(page);await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>Number(document.querySelector('.maze-dialog').dataset.score)>0);
  await page.locator('[data-act="close"]').click();await page.locator('#play-game').click();
  assert.notEqual(await page.locator('[data-hud="best"]').textContent(),'0','the best score lasts for the visit');await context.close();

  // Layout, and glass within its budget, at every width.
  for(const width of [320,390,768,1440]){
   ({context,page}=await open({viewport:{width,height:900},hasTouch:width<=768}));
   const fits=()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth);
   assert(await fits(),`no horizontal overflow at ${width}`);
   const height=await page.evaluate(()=>document.documentElement.scrollHeight);
   for(let y=0;y<height;y+=800){await page.evaluate(top=>scrollTo({top,behavior:'instant'}),y);await page.waitForTimeout(90);const live=await page.locator('.glass-live').count(),panes=await page.locator('.glass-lens').count();assert(live<=(width<=768?0:4),`${live} live filters at ${width}`);assert(panes<=(width<=768?7:13),`${panes} glass panes at ${width}`);}
   await page.locator('#play-game').click();assert(await fits(),`the start street fits ${width}`);await page.locator('.maze-screens [data-act="play"]').click();assert(await fits());
   // The panel springs open. The measure is taken when that is over; what repeats for ever is not waited for.
   await page.locator('.maze-panel').evaluate(el=>Promise.all([el.closest('.maze-dialog'),el].flatMap(e=>e.getAnimations()).filter(a=>a.effect.getComputedTiming().endTime!==Infinity).map(a=>a.finished.catch(()=>{}))));
   assert(await page.locator('.maze-panel').evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+.5&&b.top>=0&&b.bottom<=innerHeight+.5;}),`the game fits ${width}`);
   assert(await page.locator('.maze-stats > div:visible').evaluateAll(all=>{const row=document.querySelector('.maze-stats').getBoundingClientRect();return all.every(d=>{const b=d.getBoundingClientRect();return b.left>=row.left&&b.right<=row.right+.5&&d.scrollWidth<=d.clientWidth+1;});}),`score, best, level and lives fit ${width}`);
   if(await page.locator('.maze-dialog[data-full]').count()){assert.equal(await page.locator('.maze-stats > div:visible').count(),2,'score and lives');await settle(page);await page.locator('.maze-tools [data-act="pause"]').click();assert.match(await page.locator('.maze-overlay-text').textContent(),/Level \S+\. Best [\d,]+\./,'level and best wait in Pause');}else assert.equal(await page.locator('.maze-stats > div:visible').count(),4);
   await page.screenshot({path:`${out}/game-${width}.png`});await context.close();
  }

  // The library's shader bends light in every browser that has WebGL: the edge of the pane is drawn, the middle stays clear.
  ({context,page}=await open());
  await page.evaluate(()=>document.querySelector('.lune-section').scrollIntoView({block:'center',behavior:'instant'}));
  if(await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl'))){
   await page.waitForFunction(()=>{const c=document.querySelector('.lune-section > .glass-lens');if(!c)return false;return c.width>100;});await page.waitForTimeout(500);
   // A screenshot, because a WebGL canvas cannot be read back later. Text and tint are hidden so only the bent light is left.
   await page.addStyleTag({content:'.lune-section>:not(.glass-lens){visibility:hidden!important}.lune-section::before{display:none}'});
   const edge=()=>page.locator('.lune-section').screenshot({clip:undefined}).then(b=>b.toString('base64'));
   const before=await edge();await page.evaluate(()=>scrollBy({top:40,behavior:'instant'}));await page.waitForTimeout(200);assert.notEqual(await edge(),before,'the backdrop moves behind the glass');
  }else console.log('NOTE: no WebGL here, painted glass only');
  await context.close();

  // Reduced motion: the demo and backdrop hold still, but the game can still be played.
  ({context,page}=await open({reducedMotion:'reduce'}));
  await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForTimeout(200);assert.equal(await page.locator('#pacman-maze').getAttribute('data-running'),'false');
  assert.equal(await page.locator('.ambient-view > i').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  await begin(page);await settle(page);await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>Number(document.querySelector('.maze-dialog').dataset.score)>0);await context.close();

  // The worlds arrive only when the card comes near.
  ({context,page}=await open());
  const asked=[];page.on('request',r=>asked.push(r.url()));
  const early=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/\/maze-|arcade-scores/.test(e.name)).map(e=>[e.name.match(/([^/?]+)(\?|$)/)[1],e.decodedBodySize]));
  // The card's own street needs four small files at once (people, plans, walls, figures). Nothing else may come early, and they must stay small.
  assert.deepEqual(early.map(e=>e[0]).sort(),['maze-cast.js','maze-figures.js','maze-layouts.js','maze-street.js'],'the big files wait');assert(early.reduce((n,e)=>n+e[1],0)<80000,'the early files stay small');
  await page.evaluate(()=>{localStorage.setItem('primaryColor','#123456');localStorage.setItem('secondaryColor','#abcdef');});await page.reload();
  const ink=()=>page.evaluate(()=>document.documentElement.style.getPropertyValue('--tint-primary')),mine=await ink();

  // Level map: with the last code every level is open to start from, arrows move between them.
  await page.evaluate(()=>localStorage.setItem('arcadeCodes.maze','9-3'));
  await page.locator('#maze-levels').click();await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='screen');
  assert.equal(await page.locator('.maze-level').count(),27);assert.equal(await page.locator('[data-level="256"]').count(),0,'the last level is a secret');
  const focused=()=>page.evaluate(()=>document.activeElement.dataset.level);
  assert.equal(await focused(),'1-1');await page.keyboard.press('ArrowRight');assert.equal(await focused(),'1-2');
  await page.locator('[data-level="6-3"]').focus();await page.keyboard.press('Enter');assert.equal(await state(page),'playing','a run can start at any open level');assert.equal(await page.locator('[data-hud="level"]').textContent(),'6-3');
  await page.keyboard.press('Escape');await page.locator('.maze-overlay [data-act="map"]').click();
  for(let i=0;i<30;i++){await page.keyboard.press('Tab');assert(await page.locator('.maze-dialog').evaluate(el=>el.contains(document.activeElement)),'focus stays in the map');}
  assert.match(await page.locator('.maze-detail').innerText(),/may start on any open level\. Its score starts at zero/i);

  // The secret number opens level 256.
  for(const key of ['2','5','6'])await page.keyboard.press(key);
  await page.locator('[data-level="256"]').waitFor();assert.equal(await focused(),'256');
  await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='playing');
  assert.equal(await page.locator('[data-hud="level"]').textContent(),'255');await settle(page);assert.equal(await page.locator('[data-hud="level"]').textContent(),'00','the counter overflows');
  assert.equal(await page.locator('[data-hud="best-name"]').textContent(),'Best');
  // The page wears the level's colours; the visitor's own stay saved, and come back.
  await page.waitForFunction(old=>document.documentElement.style.getPropertyValue('--tint-primary')!==old,mine);
  assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('primaryColor'),localStorage.getItem('secondaryColor')]),['#123456','#abcdef']);
  await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>Number(document.querySelector('.maze-dialog').dataset.score)>0);
  await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='over',null,{timeout:120000});
  assert.match(await page.locator('.maze-overlay-text').innerText(),/You made the top ten\. Continue from 256\. Your score starts again at zero/i);assert.equal(await page.locator('.arcade-entry').count(),1,'this run counts');
  const lastScore=await score(page);assert(lastScore>0);
  assert.deepEqual(await page.evaluate(()=>[Number(localStorage.getItem('mazeHighScore')),JSON.parse(localStorage.getItem('arcadeScores.maze')||'{"rows":[]}').rows.length,JSON.parse(localStorage.getItem('mazeProgress')||'{"open":0}').open]),[lastScore,0,0],'the board waits for the initials, and starting there opens nothing for good');
  await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.maze-dialog').open);
  await page.waitForFunction(old=>document.documentElement.style.getPropertyValue('--tint-primary')===old,mine);

  // A counted run on one life: initials, the board, clearing it.
  await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="modes"]').click();await page.locator('[data-mode="eater"]').click();await page.locator('.maze-screens [data-act="modes"]').click();assert.equal(await page.locator('[data-mode="eater"]').getAttribute('aria-pressed'),'true');
  await page.locator('.maze-screens [data-act="title"]').click();await page.locator('.maze-screens [data-act="play"]').click();assert.equal(await state(page),'playing');assert.equal(await page.locator('[data-hud="lives"]').textContent(),'1');
  await settle(page);await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='over',null,{timeout:90000});
  await page.keyboard.type('kkk');await page.keyboard.press('Enter');assert.match(await page.locator('.arcade-hint').innerText(),/other letters/i);
  for(let i=0;i<3;i++)await page.keyboard.press('ArrowLeft');
  await page.keyboard.type('gk');await page.keyboard.press('ArrowUp');await page.screenshot({path:`${out}/initials.png`});await page.keyboard.press('Enter');
  await page.locator('.arcade-board tr.is-new').waitFor();const row=await page.locator('.arcade-board tr.is-new').innerText();assert.match(row,/1st\s+GKL\s+[\d,]+\s+1-1\s+Pickpocket/);
  assert.match(await page.locator('.arcade-board').innerText(),/kept on this device/i);await page.screenshot({path:`${out}/scores.png`});
  assert(await page.evaluate(()=>Number(localStorage.getItem('mazeHighScore'))>0));
  await page.getByRole('button',{name:'Clear scores'}).click();assert.match(await page.locator('.maze-ask').innerText(),/Clear all/);
  await page.getByRole('button',{name:'No',exact:true}).click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('arcadeScores.maze')).rows.length),2,'this run and the one from level 256, which counted too');
  await page.getByRole('button',{name:'Clear scores'}).click();await page.getByRole('button',{name:'Yes, clear'}).click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('arcadeScores.maze')).rows.length),0);
  await page.keyboard.press('Escape');assert.equal(await state(page),'over','Escape leads from the table back to the end screen');assert(await page.locator('.maze-overlay [data-act="continue"]').isVisible(),'and Continue is still there');
  await page.locator('.maze-overlay [data-act="title"]').click();assert.equal(await state(page),'screen');assert.equal(await page.locator('.maze-screens').getAttribute('data-screen'),'title','from there back to the start street');

  // Keeping a look is the only thing that changes the saved colours.
  await page.locator('.maze-screens [data-act="play"]').click();await settle(page);await page.keyboard.press('p');await page.locator('[data-act="keep"]').click();
  assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('primaryColor'),localStorage.getItem('secondaryColor')]),['#8a3b6e','#e88a5a']);
  await page.locator('[data-act="close"]').click();await page.waitForTimeout(900);assert.notEqual(await ink(),mine,'the look stays after the game');
  assert.deepEqual(asked.filter(url=>new URL(url).origin!==new URL(root).origin&&!/calendly|token-stats|googleapis|gstatic|cdnjs|jsdelivr|fontawesome/.test(url)),[],'the game sends nothing');await context.close();

  // The start street and the map on a phone: everything fits on one screen, and nothing has to be scrolled to.
  ({context,page}=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true}));
  const whole=async(name,least)=>{
   await page.waitForFunction(()=>document.querySelector('.maze-dialog').getAnimations({subtree:true}).every(a=>a.playState!=='running')); // it opens with a little zoom
   assert(await page.locator('.maze-screens').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight),`${name} needs no scrolling`);
   const boxes=await page.locator('.maze-screens :is(button,input).is-laid').evaluateAll(all=>all.map(b=>b.getBoundingClientRect().toJSON()));assert(boxes.length>=least,`${name}: ${boxes.length} targets`);
   for(const box of boxes)assert(box.width>=44&&box.height>=44&&box.left>=0&&box.right<=390&&box.top>=0&&box.bottom<=844,`comfortable targets: ${name} ${JSON.stringify(box)}`);
   for(const [i,a] of boxes.entries())for(const b of boxes.slice(i+1))assert(a.right<=b.left+.5||b.right<=a.left+.5||a.bottom<=b.top+.5||b.bottom<=a.top+.5,`${name}: no target covers another`);
  };
  await page.locator('#play-game').tap();await page.locator('.maze-screens [data-act="play"]').waitFor();await whole('the start street',5);
  await page.locator('.maze-screens [data-act="modes"]').tap();await whole('the difficulty',5);await page.locator('.maze-screens [data-act="title"]').tap();
  await page.locator('.maze-screens [data-act="map"]').tap();await page.locator('.maze-worlds').waitFor();await whole('the map',12);assert.equal(await page.locator('.maze-level.is-laid').count(),9,'three worlds in sight');
  await page.locator('[data-level="1-2"]').tap();assert.equal(await state(page),'screen','the first tap only chooses');await page.getByRole('button',{name:'Start',exact:true}).tap();await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='playing');assert.equal(await page.locator('[data-hud="level"]').textContent(),'1-2');
  await page.screenshot({path:`${out}/practice-phone.png`});await context.close();

  // A whole counted run, with every level ended early: all scenes play, times and marks are kept, and the run ends in level 256.
  ({context,page}=await open());
  await page.evaluate(()=>{const make=PacmanCore.createGame;PacmanCore.createGame=options=>{const game=make(options);if(!options.pilot)window.run=game;return game;};});
  await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.createMazeSkin);
  await begin(page);
  const seen=[];let scenes=0;
  for(let i=0;i<27;i++){
   await page.waitForFunction(()=>window.run?.state==='play'&&window.run.time>0.2&&document.querySelector('.maze-dialog').dataset.state==='playing'&&document.querySelector('.maze-ready').hidden,null,{timeout:20000});seen.push(await page.locator('[data-hud="level"]').textContent());
   await page.evaluate(()=>{const game=window.run;window.run=null;if(game.finale){Object.assign(game.finale,{phase:3,known:0,gone:3});game.boss.hp=1;return;}if(game.boss){while(game.boss.hp>0)game.hurtBoss(game.ghosts.find(g=>g.kind.boss));return;}const last=[...game.maze.pellets.keys()].find(t=>game.maze.pellets[t]===1&&game.maze.pellets[t+1]===1&&game.maze.next[(t+1)*4+1]===t);game.pellets.fill(0);game.pellets[last]=1;game.left=1;game.ghosts.forEach(g=>{g.state='house';g.wait=1e9;});Object.assign(game.pac,{t:last+1,d:PacmanCore.LEFT,want:PacmanCore.LEFT,p:0});});
   if(i%3===2){await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='scene');scenes++;const before=await picture(page);await page.waitForFunction(old=>document.querySelector('.maze-stage canvas').toDataURL()!==old,before,{timeout:3000});
    if(i===2)await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='playing',null,{timeout:12000});else await page.keyboard.press('Enter');}
  }
  assert.deepEqual(seen,[1,2,3,4,5,6,7,8,9].flatMap(w=>[1,2,3].map(n=>`${w}-${n}`)));assert.equal(scenes,9);await page.getByRole('button',{name:'One more?'}).click();
  await settle(page);assert.equal(await page.locator('[data-hud="level"]').textContent(),'00','the run leads to level 256');
  const kept=await page.evaluate(()=>JSON.parse(localStorage.getItem('mazeProgress')));assert.equal(kept.cleared.length,27);assert.equal(Object.keys(kept.times).length,27);assert.equal(kept.bosses.length,9);assert(kept.achievements.includes('bosses')&&kept.achievements.includes('end'));
  await context.close();

  // The archived page shares the demo inside its Retro Mode link.
  context=await browser.newContext();page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.goto(new URL('legacy/index.html',root).href);await page.locator('#pacman-maze').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');
  await page.locator('#pacman-maze').click({position:{x:8,y:8}});await page.waitForURL(/\/90s\.html$/);await context.close();

  assert.deepEqual(errors,[]);
  console.log('PASS: self-playing demo, Play dialog, arrows/WASD, pause by P/Escape/hidden tab, focus trap and return, still page, mute, best score, game over and replay, Retro Mode link, touch pad and swipe, landscape phone, blocked storage, whole-number pixel scale, refracting glass, 320-1440px layouts, glass budget, reduced motion, level map, level 256, runs from any level, initials, top ten, page colours, a whole run with its scenes, archived page.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

/*
 * Playing in the cabinet and in the standard view. Serve the site, then: node tests/arcade-view.browser.cjs
 * PART=maze|shooter|phone|finger|warning|lost|quiet runs one part; without it all of them run.
 */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const fs=require('node:fs');
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,part=process.env.PART;
 const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}:{})});
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/arcade-view-review';fs.mkdirSync(out,{recursive:true});
 const errors=[],GAMES={maze:{dialog:'.maze-dialog',canvas:'.maze-stage canvas',size:[270,160],start:async()=>{}},shooter:{dialog:'.kv-dialog',canvas:'.kv-stage canvas',size:[180,270],start:async page=>{await page.locator('.kv-screen [data-act="play"]').click();}}};
 const open=async(game,{setup,block,view,...options}={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage(),asked=[];await throughWarning(page);
  page.on('pageerror',e=>{if(!/js\/(script|kirby-sfx)\.js/.test(e.stack))errors.push(e.stack);});
  await page.route('**/*',r=>{const url=r.request().url();if(/play[-.]/.test(url))asked.push(url);if(block?.test(url))return r.fulfill({status:404,body:''});return /^(data|blob):/.test(url)||new URL(url).origin===new URL(root).origin?r.continue():r.abort();});
  if(setup)await page.addInitScript(setup);
  await page.addInitScript(([g,v])=>{try{if(!localStorage.getItem('arcadeGame'))localStorage.setItem('arcadeGame',g);if(v&&!localStorage.getItem('arcadeView'))localStorage.setItem('arcadeView',v);}catch(e){}},[game,view]);
  await page.goto(new URL('index.html',root).href);await page.waitForFunction(()=>window.MazeGame&&window.Arcade&&window.ArcadeView);
  if(!setup)assert.equal(asked.length,0,'nothing for playing is fetched before somebody plays');
  return {context,page,asked};
 };
 const play=async(page,game)=>{if(await page.evaluate(()=>window.Arcade.current)!==game)await page.evaluate(g=>window.Arcade.pick(g),game);await page.locator('#play-game').evaluate(b=>b.click());await page.locator(GAMES[game].dialog).waitFor({state:'visible'});await page.waitForFunction(d=>['playing','title'].includes(document.querySelector(d).dataset.state),GAMES[game].dialog,{timeout:20000});await GAMES[game].start(page);await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',GAMES[game].dialog);};
 const view=(page,game)=>page.locator(GAMES[game].dialog).evaluate(d=>d.dataset.view||'standard');
 const settled=async(page,game,want)=>{await page.waitForFunction(([d,w])=>(document.querySelector(d).dataset.view||'standard')===w,[GAMES[game].dialog,want],{timeout:15000});await page.waitForTimeout(550);};
 /* The game must be whole pixels, exactly behind the glass of the picture, and everything must be in reach. */
 const check=async(page,game,label)=>{
  const {dialog,canvas,size:[w,h]}=GAMES[game];
  const seen=await page.evaluate(([dialog,canvas])=>{const box=el=>{const b=el.getBoundingClientRect();return [b.left,b.top,b.width,b.height];},d=document.querySelector(dialog),c=document.querySelector(canvas);return {canvas:box(c),picture:box(d.querySelector('.arcade-booth img')),ratio:devicePixelRatio,buttons:['pause','mute','close'].map(a=>box(d.querySelector(`[data-act="${a}"]`))).concat([box(d.querySelector('[data-view-switch]'))]),width:innerWidth,height:innerHeight};},[dialog,canvas]);
  const sheet=await page.evaluate(id=>fetch(`images/arcade/${id}/cabinet.json`).then(r=>r.json()),game),k=seen.canvas[2]*seen.ratio/w;
  assert(k>=1&&Math.abs(k-Math.round(k))<.02,`${label}: whole pixels, not ${k}`);assert(Math.abs(seen.canvas[3]*seen.ratio/h-k)<.02,`${label}: square pixels`);
  for(const v of seen.canvas.slice(0,2))assert(Math.abs(v*seen.ratio-Math.round(v*seen.ratio))<.05,`${label}: on the display's own pixels, not ${v}`);
  const box=sheet.close.box,metre=seen.picture[2]/box[2],glass=[seen.picture[0]+(-sheet.screen[0]/2-box[0])*metre,seen.picture[1]+(-sheet.screen[1]/2-box[1])*metre,sheet.screen[0]*metre,sheet.screen[1]*metre];
  glass.forEach((v,i)=>assert(Math.abs(v-seen.canvas[i])<1,`${label}: behind the glass (${glass} against ${seen.canvas})`));
  for(const b of [...seen.buttons,seen.canvas])assert(b[0]>=0&&b[1]>=0&&b[0]+b[2]<=seen.width+1&&b[1]+b[3]<=seen.height+1,`${label}: ${b} is on the screen`);
  for(const b of seen.buttons)assert(b[2]>=44&&b[3]>=43,`${label}: large enough to touch`);
  return seen;
 };
 const both=async game=>{
  const {dialog,canvas}=GAMES[game];
  for(const [width,height,deviceScaleFactor] of [[1440,900,1],[1440,900,2],[1920,1080,1],[1024,768,1]]){
   const {context,page}=await open(game,{viewport:{width,height},deviceScaleFactor});await play(page,game);
   await settled(page,game,'cabinet');const seen=await check(page,game,`${game} at ${width}x${height}@${deviceScaleFactor}`);await page.screenshot({path:`${out}/${game}-${width}x${height}@${deviceScaleFactor}.png`});
   if(game==='maze')assert(await page.evaluate(()=>{const [a,b]=['.maze-title-card','.maze-ready'].map(s=>document.querySelector(s).getBoundingClientRect());return !a.height||!b.height||a.bottom<=b.top+1;}),`${width}x${height}: the level's name and the call to start do not cover each other`);
   if(width===1440){
    // Hands on the machine.
    await page.keyboard.down('ArrowLeft');await page.waitForFunction(d=>[...document.querySelectorAll(`${d} .arcade-booth .arcade-part`)].some(p=>/play-stick/.test(p.style.backgroundImage)&&p.style.visibility!=='hidden'),dialog);await page.keyboard.up('ArrowLeft');
    assert(await page.locator(`${dialog} .arcade-booth .arcade-part`).evaluateAll(all=>all.filter(p=>/play-stick/.test(p.style.backgroundImage)).every(p=>p.style.visibility==='hidden')),'the stick springs back');
    // Changing the view in the middle of a game: it runs on.
    const button=page.locator(`${dialog} [data-view-switch]`);assert.match(await button.getAttribute('aria-label'),/standard view/i);await button.click();await settled(page,game,'standard');
    assert.equal(await page.locator(dialog).getAttribute('data-state'),'playing');const plain=await page.locator(canvas).boundingBox();console.log(`${game} ${width}x${height}@${deviceScaleFactor}: cabinet ${seen.canvas[2]}x${seen.canvas[3]}, standard ${plain.width}x${plain.height}, ${Math.round(seen.canvas[3]/plain.height*100)}%`);assert(seen.canvas[3]/plain.height>=.66,'not much smaller than the standard view');
    assert.match(await button.getAttribute('aria-label'),/cabinet view/i);await button.click();await settled(page,game,'cabinet');assert.equal(await page.locator(dialog).getAttribute('data-state'),'playing');await check(page,game,`${game} after changing twice`);
    // The same choice on the pause screen, in words.
    await page.keyboard.press('p');await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',dialog);const choice=page.locator(`${dialog} .arcade-view button:visible`);assert.deepEqual(await choice.allTextContents(),['Cabinet','Standard']);await page.screenshot({path:`${out}/${game}-paused.png`});
    assert.equal(await choice.nth(0).getAttribute('aria-pressed'),'true');await choice.nth(1).click();await settled(page,game,'standard');assert.equal(await page.locator(dialog).getAttribute('data-state'),'paused');
    assert.equal(await page.evaluate(()=>localStorage.getItem('arcadeView')),'standard');
    // Both games keep the choice.
    await page.reload();await page.waitForFunction(()=>window.MazeGame&&window.Arcade&&window.ArcadeView);const other=game==='maze'?'shooter':'maze';await play(page,other);await page.waitForTimeout(900);assert.equal(await view(page,other),'standard');
   }
   await context.close();
  }
 };
 const parts={
  maze:()=>both('maze'),shooter:()=>both('shooter'),
  async phone(){
   for(const game of ['maze','shooter'])for(const [width,height,deviceScaleFactor] of [[390,844,3],[360,740,3],[412,892,2.625],[844,390,3],[820,1180,2]]){
    let {context,page,asked}=await open(game,{viewport:{width,height},deviceScaleFactor,hasTouch:true});await play(page,game);await page.waitForTimeout(600);assert.equal(await view(page,game),'standard','small windows start in the standard view');assert.equal(asked.length,0,'and fetch nothing for the other');await context.close();
    ({context,page}=await open(game,{view:'cabinet',viewport:{width,height},deviceScaleFactor,hasTouch:true}));await play(page,game);
    // In the machine the maze is made for its glass from the first level on, also on a phone held upright.
    await settled(page,game,'cabinet');const seen=await check(page,game,`${game} on ${width}x${height}`);if(game==='maze'&&width<450)assert(seen.canvas[2]>=width*.9,`${width}: the glass fills the width, not ${seen.canvas[2]}`);await page.screenshot({path:`${out}/${game}-${width}x${height}.png`});await context.close();
   }
  },
  /* One finger on the glass or anywhere else steers, and the machine's stick leans with it. Only Chromium takes real touches from a test. */
  async finger(){
   if(engine!==chromium)return console.log('finger: needs Chromium');
   for(const game of ['maze','shooter']){
    const {context,page}=await open(game,{view:'cabinet',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});await play(page,game);await settled(page,game,'cabinet');
    const {dialog}=GAMES[game],cdp=await context.newCDPSession(page),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    const stick=()=>page.evaluate(d=>[...document.querySelectorAll(`${d} .arcade-booth .arcade-part`)].filter(p=>/play-(stick|eye)/.test(p.style.backgroundImage)&&p.style.visibility!=='hidden').map(p=>p.style.backgroundPosition).join(),dialog);
    assert.equal(await page.locator(dialog).getAttribute('data-full'),null,'the machine takes the place of full screen');if(game==='maze')assert(!await page.locator('.maze-pad').isVisible(),'no arrows over the machine');
    await page.waitForTimeout(1200);assert.equal(await page.locator(dialog).getAttribute('data-state'),'playing');assert.equal(await stick(),'','the stick stands');
    const seen=[];for(const way of [-1,1]){await touch('touchStart',195,640);for(let i=1;i<=6;i++){await touch('touchMove',195+way*i*12,640);await page.waitForTimeout(16);}seen.push(await stick());await touch('touchEnd');await page.waitForTimeout(80);assert.equal(await stick(),'',`${game}: the stick springs back`);}
    assert(seen[0]&&seen[1]&&seen[0]!==seen[1],`${game}: the stick leans to the side the finger goes (${seen})`);await context.close();
   }
  },
  /* The seizure warning stands in front of the machine as well, and its calmer choice holds in there. */
  async warning(){
   for(const game of ['maze','shooter']){
    const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
    await page.addInitScript(g=>{localStorage.setItem('arcadeGame',g);localStorage.setItem('arcadeView','cabinet');},game);await page.goto(new URL('index.html',root).href);await page.waitForFunction(()=>window.MazeGame&&window.Arcade&&window.ArcadeView);
    const {dialog}=GAMES[game],open2=()=>page.evaluate(d=>!!document.querySelector(d)?.open,dialog);await page.locator('#play-game').evaluate(b=>b.click());await page.waitForSelector('.arcade-warning[open]');await page.waitForTimeout(900);assert(!await open2(),`${game}: the warning comes first`);
    await page.locator('[data-warning="calm"]').click();await page.waitForSelector(`${dialog}[open]`,{timeout:20000});await GAMES[game].start(page);await settled(page,game,'cabinet');await check(page,game,`${game} after the warning`);
    assert.equal(await page.locator(`${dialog} .is-walking`).count(),0,'no zoom in the calmer picture');await context.close();
   }
  },
  async lost(){
   for(const game of ['maze','shooter']){const {context,page}=await open(game,{block:/play\.avif/});await play(page,game);await page.waitForTimeout(900);assert.equal(await view(page,game),'standard','without its picture the game goes on as always');assert.equal(await page.locator(GAMES[game].dialog).getAttribute('data-state'),'playing');await context.close();}
  },
  async quiet(){
   const {context,page}=await open('maze',{reducedMotion:'reduce',setup:()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});}});await play(page,'maze');await settled(page,'maze','cabinet');
   assert.equal(await page.locator('.maze-panel').evaluate(p=>getComputedStyle(p).animationName),'none','no camera move');await page.locator('.maze-dialog [data-view-switch]').click();await settled(page,'maze','standard');await context.close();
  }
 };
 try{
  if(part&&!parts[part])throw new Error(`No part called ${part}`);
  for(const [name,run] of Object.entries(parts))if(!part||part===name){await run();console.log(`ok ${name}`);}
  assert.deepEqual(errors,[]);console.log('PASS: both views');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

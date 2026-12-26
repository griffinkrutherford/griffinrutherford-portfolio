/* One pixel grid on every screen: the maze is drawn a whole number of device pixels to a game pixel, sits on whole device pixels, and holds no
   half-transparent pixel; the letters are whole multiples of eight device pixels. On the card, which scrolls
   with the page, the corner is only checked at whole ratios; the name on it is a picture. Serve the site, then: node tests/maze-pixels.browser.cjs */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',near=(v,step=1)=>Math.abs(v/step-Math.round(v/step))<.02;
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[],wrong=[];
 try{
  for(const [width,height,ratio] of [[1440,900,1],[1536,864,1.25],[1280,720,1.5],[1097,617,1.75],[1440,900,2],[320,640,1],[390,844,2],[412,915,2.625],[393,852,3]]){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:ratio}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
   await page.addInitScript(()=>{localStorage.arcadeGame='maze';localStorage.setItem('mazeMuted','true');localStorage.setItem('arcadeCodes.maze','9-3');});
   await page.goto(new URL('index.html',root).href);await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.createMazeSkin&&window.MazeLevels&&window.createMazeFinaleView);await page.waitForTimeout(400);
   // On a phone the card's cabinet may show the game at a size in between (js/arcade-cabinets.js marks it); tests/arcade-cabinets.browser.cjs checks those.
   const read=where=>page.evaluate(where=>{
    const out=[],shown=el=>{const b=el.getBoundingClientRect();return b.width&&b.height&&getComputedStyle(el).visibility!=='hidden';};
    for(const c of document.querySelectorAll(where+' canvas')){if(!shown(c)||c.closest('.liquid-glass, .glass-lens, .arcade-plate.is-between'))continue;const b=c.getBoundingClientRect(),d=c.getContext('2d')?.getImageData(0,0,c.width,c.height).data;if(!d)continue;let half=0;for(let i=3;i<d.length;i+=4)if(d[i]&&d[i]<255)half++;out.push({name:c.id||c.className||c.parentElement.className,w:c.width,h:c.height,cw:b.width,ch:b.height,x:b.left,y:b.top,half});}
    const fonts=new Set();const walk=document.createTreeWalker(document.querySelector(where),NodeFilter.SHOW_TEXT);while(walk.nextNode()){const el=walk.currentNode.parentElement;if(!walk.currentNode.data.trim()||!shown(el)||el.closest('.arcade-name strong'))continue;const s=getComputedStyle(el);if(/Arcade (Signpost|Facet)/.test(s.fontFamily))fonts.add(parseFloat(s.fontSize));}
    return {out,fonts:[...fonts]};
   },where);
   const check=async(name,where)=>{const {out,fonts}=await read(where),at=`${width}x${height}@${ratio} ${name}`;
    for(const c of out){const k=c.cw*ratio/c.w;if(!(k>.9&&near(k)&&near(c.ch*ratio/c.h)))wrong.push(`${at}: ${c.name} is ${k.toFixed(3)} device pixels to a pixel`);if(!(name==='card'&&ratio%1)&&(!near(c.x*ratio)||!near(c.y*ratio)))wrong.push(`${at}: ${c.name} starts at ${(c.x*ratio).toFixed(2)}, ${(c.y*ratio).toFixed(2)}`);if(c.half)wrong.push(`${at}: ${c.name} has ${c.half} half-transparent pixels`);}
    for(const f of fonts)if(!near(f*ratio,8))wrong.push(`${at}: letters of ${(f*ratio).toFixed(2)} device pixels`);return out.length;};
   // The dialog pops in and is laid on whole pixels when that has ended; on a busy machine this takes longer than any fixed wait.
   const rest=async()=>{await page.waitForFunction(()=>!document.querySelector('.maze-panel').getAnimations().length);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
   await page.waitForSelector('.arcade-stage.is-ready'); // until its machine is there the card's picture is hidden
   assert(await check('card','.maze-card')>0||await page.locator('.maze-card .arcade-plate.is-between').count()>0);
   await page.locator('#maze-levels').click();await page.locator('.maze-worlds').waitFor();await page.waitForTimeout(500);await rest();await check('map','.maze-screens');
   await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.maze-dialog').open);await page.waitForTimeout(400); // the map, the start street, out
   for(const id of ['1-1','3-3','7-2','8-1','9-3']){
    await page.evaluate(()=>{if(!document.querySelector('.maze-dialog').open)document.querySelector('#maze-levels').click();});await page.waitForSelector(`[data-level="${id}"]`,{state:'attached'});
    await page.evaluate(id=>{document.querySelector(`[data-level="${id}"]`).focus();[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Start').click();},id);
    await page.waitForTimeout(2600);await rest();assert(await check(id,'.maze-dialog')>0);
    await page.evaluate(()=>document.querySelector('.maze-dialog [data-act="close"]').click());await page.waitForTimeout(400);
   }
   await context.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual([...new Set(wrong)],[]);console.log('PASS: one pixel grid at nine sizes, from 1x to 3x.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

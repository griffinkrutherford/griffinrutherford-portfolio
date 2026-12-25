/*
 * aMAZEment's awards. Every one can be reached with keys, a mouse and a finger.
 *   SITE_URL=http://127.0.0.1:8000/ [SHOTS=dir] node tests/maze-pages.browser.cjs
 */
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),throughWarning=require('./through-warning.cjs');
const site=process.env.SITE_URL||'http://127.0.0.1:8000/',phone=(width,height,more)=>({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true,...more});
const WINDOWS=[['desktop',{viewport:{width:1440,height:900}}],['phone',phone(390,844)],['small',phone(320,568,{reducedMotion:'reduce'})],['wide',phone(844,390)]];
(async()=>{
 const browser=process.env.BROWSER==='webkit'?await webkit.launch():await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const open=async (options,first)=>{
  const context=await browser.newContext(options),page=await context.newPage(),errors=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{localStorage.mazeMuted='true';});if(first)await page.addInitScript(first);await page.goto(site,{waitUntil:'domcontentloaded'});
  await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.MazeMenu,null,{timeout:60000});await page.waitForTimeout(500);await page.locator('#play-game').click();await page.waitForSelector('.maze-screens[data-screen="title"][data-drawn]',{timeout:30000});
  const press=async selector=>{const b=await page.locator(selector).boundingBox();assert(b,`${selector} is there`);const at=[b.x+b.width/2,b.y+b.height/2];if(options.hasTouch)await page.touchscreen.tap(...at);else await page.mouse.click(...at);await page.waitForTimeout(150);};
  const done=async()=>{assert.deepEqual(errors,[]);await context.close();};
  return {page,press,done};
 };
 const screen=page=>page.evaluate(()=>document.querySelector('.maze-screens').dataset.screen),focus=page=>page.evaluate(()=>document.activeElement.dataset.value||document.activeElement.dataset.act);
 const shot=(page,name)=>process.env.SHOTS&&page.screenshot({path:`${process.env.SHOTS}/${name}.png`});
 const parts={
  async awards(){
   for(const [name,options] of WINDOWS){
    const {page,press,done}=await open(options);await press('.maze-screens [data-act="more"]');await press('.maze-screens [data-act="awards"]');assert.equal(await screen(page),'awards');await page.waitForTimeout(400);
    const all=await page.locator('.maze-award').evaluateAll(list=>list.map(b=>b.dataset.value));assert.equal(all.length,14);
    const wrong=await page.evaluate(()=>{
     const laid=[...document.querySelectorAll('.maze-screens button')],others=[...document.querySelectorAll('.maze-dialog button, .maze-dialog a')].filter(b=>!laid.includes(b)&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible'&&!b.closest('[hidden]')),out=document.querySelector('.maze-screens[data-drawn]')?[]:['not drawn'],name=b=>b.dataset.value||b.dataset.act||b.textContent.trim();
     for(const b of laid){const r=b.getBoundingClientRect();if(!b.matches('.is-laid'))out.push(`${name(b)} is not in the picture`);if(r.width<43.5&&matchMedia('(pointer: coarse)').matches||r.height<43.5&&matchMedia('(pointer: coarse)').matches)out.push(`${name(b)} is ${r.width}x${r.height}`);if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(`${name(b)} leaves the window`);
      for(const o of [...laid.slice(laid.indexOf(b)+1),...others]){const q=o.getBoundingClientRect();if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)out.push(`${name(b)} lies over ${name(o)}`);}}
     return out;
    });
    assert.deepEqual(wrong,[],name);
    for(const id of all){await press(`.maze-award[data-value="${id}"]`);assert.equal(await focus(page),id,'a press chooses it');}
    assert.match(await page.locator('.maze-awards li').first().textContent(),/First quarter.*Clear a level\..*Not yet earned/,'the words are on the page');await shot(page,`awards-${name}`);
    if(name==='desktop'){
     await page.locator('.maze-award').first().focus();for(const id of all.slice(1,7)){await page.keyboard.press('ArrowRight');assert.equal(await focus(page),id);}
     await page.keyboard.press('ArrowDown');assert.equal(await focus(page),all[13]);await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowUp');assert.equal(await focus(page),'title');
    }
    await press('.maze-screens [data-act="title"]');assert.equal(await screen(page),'more','back to where it was opened');await done();
   }
  }
 };
 try{for(const [name,run] of Object.entries(parts))if(!process.env.PART||process.env.PART.split(',').includes(name)){await run();console.log('ok',name);}console.log('PASS');}
 finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

/*
 * Before either game closes, it asks: are you sure? Close, Escape and Close on the cabinet, from a run, a pause and the menu.
 * Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-leave.browser.cjs   PART=maze|shooter|phone runs one part.
 */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright-core'),root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,out=process.env.SCREENSHOT_DIR||'/tmp/arcade-leave';fs.mkdirSync(out,{recursive:true});
const GAMES={maze:['.maze-dialog','MazeGame','aMAZEment'],shooter:['.kv-dialog','ShooterGame','Kaleidovoid']};
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 async function part(game,phone){
  const [box,api,name]=GAMES[game],errors=[],context=await browser.newContext(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:1280,height:720}}),page=await context.newPage();
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(game=>{localStorage.setItem('arcadeGame',game);sessionStorage.setItem('arcadeWarned.maze','yes');sessionStorage.setItem('arcadeWarned.shooter','yes');},game);
  await page.goto(root);await page.waitForFunction(()=>window.Arcade);
  await page.evaluate(()=>document.querySelector('#play-game').scrollIntoView({block:'center'}));
  const state=()=>page.locator(box).getAttribute('data-state'),is=s=>page.waitForFunction(([b,s])=>[].concat(s).includes(document.querySelector(b)?.dataset.state),[box,s],{timeout:15000}),asked=yes=>page.waitForFunction(y=>!!document.querySelector('.arcade-leave[open]')===y,yes,{timeout:5000});
  const open=()=>page.evaluate(b=>!!document.querySelector(b)?.open,box),press=(sel)=>page.locator(sel).filter({visible:true}).first().click();
  const run=async()=>{if(!await open())await page.evaluate(()=>document.querySelector('#play-game').click());await page.waitForFunction(b=>document.querySelector(b)?.open,box);await page.waitForTimeout(500);
   // The start screen may still be on its way: Play is pressed when it can be seen.
   await page.waitForFunction(b=>{const play=[...document.querySelectorAll(`${b} [data-act="play"], ${b} [data-act="start"]`)].find(el=>el.offsetParent&&getComputedStyle(el).visibility!=='hidden');play?.click();return !!play;},box,{timeout:30000});await is('playing');};
  // The menu, before any run: it asks, and says nothing of a run.
  await page.evaluate(()=>document.querySelector('#play-game').click());await page.waitForFunction(b=>document.querySelector(b)?.open,box);await page.waitForTimeout(600);
  await press(`${box} [data-act="close"]`);await asked(true);const words=()=>page.locator('#arcade-leave-text').innerText();
  assert.equal(await words(),`Are you sure you want to exit ${name}?`);assert.equal(await page.evaluate(()=>document.activeElement.dataset.leave),'stay','Keep playing comes first');
  assert.equal(await page.getByRole('dialog',{name:'Exit the game?'}).count(),1);await page.waitForTimeout(450);await press('[data-leave="stay"]');await asked(false);assert(await open());
  // In a run: it stands still while it asks. Inside the cabinet Close is there once the run is paused; elsewhere it pauses by itself.
  await run();await page.waitForTimeout(700);if(!await page.locator(`${box} [data-act="close"]`).filter({visible:true}).count()){await press(`${box} [data-act="pause"]`);await is('paused');}
  await press(`${box} [data-act="close"]`);await asked(true);assert.match(await words(),/Your run will end\.$/);assert.equal(await state(),'paused');
  const clock=()=>page.evaluate(a=>JSON.stringify([window[a].game.score,window[a].game.time??window[a].game.clock??window[a].game.t]),api),before=await clock();await page.waitForTimeout(500);assert.equal(await clock(),before,'the run stands still');
  await page.screenshot({path:`${out}/${game}${phone?'-phone':''}.png`});
  const fits=await page.evaluate(()=>{const d=document.querySelector('.arcade-leave'),b=d.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&d.scrollHeight<=d.clientHeight+1&&[...d.querySelectorAll('button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().height>=44);});assert(fits,'the box fits');
  if(!phone){
   await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>document.activeElement.dataset.leave),'go');await page.keyboard.press('Escape');await asked(false);assert(await open(),'Escape stays');assert.equal(await state(),'paused');
   await page.keyboard.press('p');await is('playing');await page.keyboard.press('Escape');await is('paused');await page.keyboard.press('Escape');await asked(true);await page.keyboard.press('Escape');await asked(false);assert(await open());
   // A gamepad held on the question does not press the menu under it.
   await page.evaluate(()=>{window.held={};navigator.getGamepads=()=>[{axes:[0,0],buttons:Array.from({length:17},(_,i)=>({pressed:!!held[i]}))}];});await page.waitForTimeout(200);
   await press(`${box} [data-act="close"]`);await asked(true);await page.evaluate(()=>new Promise(done=>{let n=6;requestAnimationFrame(function f(){if(--n)requestAnimationFrame(f);else{held[0]=true;done();}});}));await asked(false);await page.waitForTimeout(400);assert(await open());assert.equal(await state(),'paused','the held button resumed nothing');assert(!await page.evaluate(()=>!!document.querySelector('.arcade-leave[open]')));
   await page.evaluate(()=>{held={};navigator.getGamepads=()=>[];});await page.waitForTimeout(150);
  }else{await page.waitForTimeout(100);await page.evaluate(()=>history.back());await asked(false);assert(await open(),'the back gesture stays');}
  await press(`${box} [data-act="close"]`);await asked(true);await page.waitForTimeout(450);await press('[data-leave="go"]');await page.waitForFunction(b=>!document.querySelector(b).open,box);
  // And it opens again as always.
  await run();assert.deepEqual(errors,[]);await context.close();console.log(`${game}${phone?' phone':''} ok`);
 }
 const list=[['maze'],['shooter'],['maze',true],['shooter',true]].filter(([g,p])=>!only||only===(p?'phone':g));
 const done=await Promise.allSettled(list.map(a=>part(...a)));await browser.close();const bad=done.filter(d=>d.status==='rejected');for(const b of bad)console.error(b.reason);if(bad.length)process.exit(1);console.log('PASS: the question before a game closes');
})();

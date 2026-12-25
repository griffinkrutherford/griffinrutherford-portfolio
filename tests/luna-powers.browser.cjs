/*
 * Luna as a power-up, in a real page. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/luna-powers.browser.cjs
 *   PART=shooter|maze|calm|phone runs one part, BROWSER=webkit uses Safari's engine, SHOTS=folder keeps the pictures.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[],away=[];
 const shot=(page,name,on='canvas:visible')=>shots&&(on?page.locator(on).last():page).screenshot({path:`${shots}/${name}.png`});
 const open=async(options={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(20000);
  page.on('request',r=>{if(/lunesynth/.test(r.url()))away.push(r.url());});
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.goto(new URL('index.html',root).href);
  await page.evaluate(()=>{localStorage.setItem('mazeMuted','true');localStorage.setItem('arcadeCodes.maze','9-3');localStorage.setItem('arcadeCodes.shooter','10-F');const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});
  await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.MazeLevels&&window.createMazeLunaLook);return {context,page};
 };
 const fly=async(page,id)=>{
  await page.locator('.arcade-bar .is-next').first().click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');
  await page.locator('.kv-screen [data-act="map"]').click();await page.locator(`[data-value="${id}"]`).focus();await page.waitForSelector(`[data-value="${id}"].is-laid`);await page.locator(`[data-value="${id}"]`).click();if(await page.evaluate(()=>document.querySelector('.kv-dialog').dataset.state==='map'))await page.locator('[data-act="from"]').click();await page.waitForFunction(()=>ShooterGame.game?.state==='play');
  await page.evaluate(()=>{const g=ShooterGame.game;g.lives=9;g.ship.safe=1e9;});
 };
 const helmet=page=>page.evaluate(()=>{const g=ShooterGame.game;Object.assign(g.items[0],{on:true,kind:'luna',x:g.ship.x,y:g.ship.y-60,t:0,high:false});});
 const walk=async(page,id)=>{await page.locator('#maze-levels').click();await page.locator(`[data-level="${id}"]`).focus();await page.waitForSelector(`[data-level="${id}"].is-laid`);await page.locator(`[data-level="${id}"]`).click();if(await page.evaluate(()=>document.querySelector('.maze-dialog').dataset.state==='screen'))await page.getByRole('button',{name:'Start',exact:true}).click();await page.waitForFunction(()=>window.run?.state==='play');await page.evaluate(()=>{run.lives=9;for(const g of run.ghosts)if(!g.boss)g.state='gone';const d=[1,3,0,2].find(k=>run.maze.next[run.pac.t*4+k]>=0);run.turn(d);run.item={t:run.maze.next[run.pac.t*4+d],left:9,name:'luna'};});};
 const part=async(name,play)=>{if(!only||only===name){await play();console.log('ok',name);}};
 try{
  await part('shooter',async()=>{
   const {context,page}=await open();await fly(page,'2-1');await helmet(page);await page.waitForTimeout(120);await shot(page,'power-kv-helmet');
   await page.waitForFunction(()=>ShooterGame.game.luna.on);await page.waitForFunction(()=>/^Luna’s Fetch\. Luna from Lune Synth/.test(document.querySelector('.kv-dialog [role="status"], .kv-dialog [aria-live]')?.textContent||[...document.querySelectorAll('[role="status"],[aria-live]')].map(e=>e.textContent).find(t=>/Luna’s Fetch/.test(t))||''));
   await page.waitForTimeout(500);await shot(page,'power-kv-luna');
   await page.evaluate(()=>{const g=ShooterGame.game;g.luna.caught=4;Object.assign(g.bullets.find(b=>!b.on),{on:true,x:g.luna.x,y:g.luna.y,vx:0,vy:1,speed:1,accel:0,turn:0,wobble:0,size:1,t:1,near:false});});
   await page.waitForFunction(()=>ShooterGame.game.shots.some(s=>s.on&&s.p===ShooterLuna.BEAM));await page.waitForTimeout(150);await shot(page,'power-kv-moonbeam');
   await page.evaluate(()=>{const g=ShooterGame.game;g.take('prism');Object.assign(g.items[1],{on:true,kind:'comet',x:g.ship.x>90?40:140,y:90,t:0,high:false});});await page.waitForFunction(()=>ShooterGame.game.power.b==='comet');await shot(page,'power-kv-mixed');
   await page.evaluate(()=>{ShooterGame.game.luna.left=0;});await page.waitForFunction(()=>ShooterGame.game.luna.bye>0);await page.waitForTimeout(250);await shot(page,'power-kv-wave');await page.waitForFunction(()=>!ShooterGame.game.luna.on);
   await context.close();
   for(const [id,name] of [['7-F','power-kv-backdrop'],['10-F','power-kv-last']]){const {context,page}=await open();await fly(page,id);await page.waitForFunction(()=>ShooterGame.game.boss.on&&ShooterGame.game.boss.entering<=0);await helmet(page);await page.waitForFunction(()=>ShooterGame.game.luna.on);if(id==='10-F')await page.waitForFunction(line=>ShooterGame.game.boss.last.word===line,'IT ALWAYS WANTED A DOG');else await page.waitForTimeout(3100);await page.waitForTimeout(700);await shot(page,name);await context.close();}
  });
  await part('maze',async()=>{
   for(const [id,name] of [['1-2','street'],['5-1','moon'],['8-1','house']]){
    const {context,page}=await open();await walk(page,id);await page.waitForFunction(()=>run.luna.on);await page.waitForFunction(()=>[...document.querySelectorAll('.maze-dialog *')].some(e=>!e.children.length&&/Good Girl: Luna from Lune Synth/.test(e.textContent)));
    const left=await page.evaluate(()=>run.left);await page.waitForTimeout(700);await shot(page,`power-maze-${name}`);await page.waitForFunction(n=>run.left<n-8,left);
    assert.equal(await page.evaluate(()=>run.left-run.pellets.reduce((n,p)=>n+(p?1:0),0)),0);
    if(id==='1-2'){await page.evaluate(()=>{run.item={t:run.maze.fruit,left:9,name:'luna'};});await page.waitForTimeout(100);await shot(page,'power-maze-helmet');await page.evaluate(()=>{run.luna.left=0;});await page.waitForFunction(()=>run.luna.bye>0);await page.waitForTimeout(200);await shot(page,'power-maze-wave');await page.waitForFunction(()=>!run.luna.on);}
    await context.close();
   }
   const {context,page}=await open();await walk(page,'9-3');await page.waitForFunction(()=>run.luna.on);await page.waitForFunction(()=>[...document.querySelectorAll('.maze-dialog *')].some(e=>!e.children.length&&/you brought a dog/.test(e.textContent)));await page.waitForTimeout(1300);await shot(page,'power-maze-last','.maze-dialog');await context.close();
  });
  await part('calm',async()=>{ // Reduce Motion: she comes all the same, and only her place changes
   const {context,page}=await open({reducedMotion:'reduce'});await walk(page,'2-1');await page.waitForFunction(()=>run.luna.on);await page.waitForTimeout(300);await shot(page,'power-maze-calm');await context.close();
   const other=await open({reducedMotion:'reduce'});await fly(other.page,'2-1');await helmet(other.page);await other.page.waitForFunction(()=>ShooterGame.game.luna.on);await other.page.waitForTimeout(300);await shot(other.page,'power-kv-calm');await other.context.close();
  });
  await part('phone',async()=>{ // upright and lying: she is there, inside the picture, and her line fits the screen
   for(const [way,viewport] of [['upright',{width:390,height:844}],['lying',{width:844,height:390}]]){
    const phone={viewport,hasTouch:true,isMobile:true,deviceScaleFactor:3},fits=(page,text)=>page.evaluate(([text,W,H])=>{const e=[...document.querySelectorAll('.maze-dialog *')].find(e=>!e.children.length&&e.textContent.includes(text)&&e.getClientRects().length),r=e?.getBoundingClientRect();return !!r&&r.left>=-1&&r.right<=W+1&&r.top>=-1&&r.bottom<=H+1;},[text,viewport.width,viewport.height]);
    {const {context,page}=await open(phone);await walk(page,'1-2');await page.waitForFunction(()=>run.luna.on);await page.waitForTimeout(500);await shot(page,`power-maze-phone-${way}`,'');assert.ok(await fits(page,'Good Girl: Luna from Lune Synth'),`her line fits, ${way}`);
     const left=await page.evaluate(()=>run.left);await page.waitForFunction(n=>run.left<n-5,left);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`nothing is wider than the phone, ${way}`);await context.close();}
    {const {context,page}=await open(phone);await fly(page,'2-1');await helmet(page);await page.waitForFunction(()=>ShooterGame.game.luna.on);await page.waitForTimeout(700);await shot(page,`power-kv-phone-${way}`,'');
     assert.ok(await page.evaluate(()=>{const {luna}=ShooterGame.game;return luna.x>8&&luna.x<172&&luna.y>8&&luna.y<262;}),`she is in the picture, ${way}`);await context.close();}
   }
  });
  assert.equal(errors.join('; '),'');assert.deepEqual(away,[],'nothing is asked of lunesynth.com');console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

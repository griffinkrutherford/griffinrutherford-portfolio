/*
 * The Full Turn (shooter-x2-collide.js) in a real page: its files load with the last place, it comes, gold saves the ship. On a wide screen and on a phone 390 px wide. Serve the site, then:
 * SITE_URL=http://127.0.0.1:8796/ node tests/shooter-collide.browser.cjs   BROWSER=webkit uses Safari's engine, SHOTS=folder keeps the pictures.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',shots=process.env.SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[];
 try{
  for(const [name,options] of [['wide',{viewport:{width:1440,height:900}}],['phone',{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3}]]){
   const context=await browser.newContext(options),page=await context.newPage(),press=l=>options.hasTouch?l.tap():l.click();await throughWarning(page);page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.stack));
   await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
   await page.goto(new URL('index.html',root).href);await page.evaluate(()=>localStorage.setItem('mazeMuted','true'));await page.locator('.maze-card').scrollIntoViewIfNeeded();
   await press(page.locator('.arcade-bar .is-next'));await page.waitForSelector('.arcade-screen[data-state="ready"]');await press(page.locator('#play-game'));await page.waitForSelector('.kv-dialog[data-state="title"]');
   await press(page.locator('.kv-screen [data-act="map"]'));await page.waitForSelector('.kv-dialog[data-state="map"]');await page.locator('.arcade-code input').fill('papertube');await press(page.locator('.arcade-code button'));await press(page.locator('.kv-stop[data-value="x2"]'));await press(page.locator('[data-act="practice"]'));
   await page.waitForFunction(()=>ShooterGame.game?.stage.id==='x2'&&ShooterGame.game.boss.wake&&ShooterGame.game.boss.entering<=0);
   await page.evaluate(()=>{window.seen=[];const g=ShooterGame.game,step=g.step.bind(g);g.step=(...a)=>{g.lives=5;const s=g.boss.wake;if(!s.full.on&&!s.full.n)s.drawnIn=1;const lives=g.lives,r=step(...a);if(s.full.on&&s.full.t>1.9&&!s.full.shell&&!s.full.met){const o=s.full.pieces.find(p=>p.on&&p.gold);if(o){g.ship.x=o.x;g.ship.y=o.y;}}for(let i=0;i<g.eventCount;i++)seen.push(g.events[i].type);if(g.lives<lives)seen.push('lost');return r;};});
   for(const [id,at] of [['gold',1.5],['shell',2.6]]){await page.waitForFunction(at=>ShooterGame.game.boss.wake.full.on&&ShooterGame.game.boss.wake.full.t>at,at);if(shots)await page.screenshot({path:`${shots}/${name}-${id}.png`});}
   await page.waitForFunction(()=>seen.includes('shatter'));const seen=await page.evaluate(()=>window.seen);assert(!seen.includes('lost'),'no ship lost');if(shots)await page.screenshot({path:`${shots}/${name}-shatter.png`});console.log('ok',name);await context.close();
  }
  assert.deepEqual(errors,[]);
 }catch(error){console.error(error,errors);process.exitCode=1;}finally{await browser.close();}
})();

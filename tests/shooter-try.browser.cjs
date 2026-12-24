/* Every link of shooter-try.html starts its fight. Serve the site, then: node tests/shooter-try.browser.cjs  (BROWSER=webkit) */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/shooter-try';
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch({headless:true}),errors=[];fs.mkdirSync(out,{recursive:true});
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}])for(let i=0;i<6;i++){
   const context=await browser.newContext({viewport}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
   await page.goto(new URL('tests/shooter-try.html',root).href);if(!i)await page.screenshot({path:`${out}/list-${viewport.width}.png`});
   const link=page.locator('#list a').nth(i),[,stage,balance]=(await link.getAttribute('href')).match(/fight=([^&]+)&balance=(\w+)/);await link.click();
   const frame=()=>page.frames().find(f=>/index\.html/.test(f.url()));
   await page.waitForFunction(()=>document.getElementById('site').contentWindow?.ShooterGame?.game?.state==='play',null,{timeout:20000});
   const g=await frame().evaluate(()=>{const g=ShooterGame.game;return {stage:g.stage.id,tune:g.tune.name,difficulty:g.difficulty,ships:g.ship.ships,wings:g.wings.join(),mix:g.power.id,halo:g.ship.halo,practice:g.practice};});
   assert.deepEqual(g,{stage,tune:balance,difficulty:'abyss',ships:3,wings:'star+star,star+crab',mix:'echo+bloom',halo:true,practice:true});
   // The ship is kept alive until an attack from the edge of the picture is announced, for a look at it.
   if(balance==='new'){await frame().evaluate(()=>{setInterval(()=>{const g=ShooterGame.game;if(g){g.ship.safe=2;if(g.boss.on)g.boss.hp=Math.max(g.boss.hp,50);}},100);});await page.waitForFunction(()=>{const g=document.getElementById('site').contentWindow.ShooterGame.game;return g.boss.warn&&g.boss.warned>.35&&g.boss.warned<.8;},null,{timeout:60000});}else await page.waitForTimeout(5000);
   await page.screenshot({path:`${out}/${stage}-${balance}-${viewport.width}.png`});
   if(balance==='new'){await page.waitForTimeout(4000);await page.screenshot({path:`${out}/${stage}-${balance}-${viewport.width}-fire.png`});}
   await context.close();console.log('ok:',stage,balance,viewport.width);
  }
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

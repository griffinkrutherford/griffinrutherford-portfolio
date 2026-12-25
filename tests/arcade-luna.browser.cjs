/*
 * Luna's card in a real page. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-luna.browser.cjs
 *   PART=maze|shooter|phone|pixels runs one part, BROWSER=webkit uses Safari's engine, SHOTS=folder keeps the pictures.
 * Nothing reaches lunesynth.com: every request that leaves the site is caught.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[],away=[];
 const shot=(page,name)=>shots&&page.screenshot({path:`${shots}/${name}.png`});
 const open=async(options={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options});
  await context.route('**/*',r=>{const url=r.request().url();if(/^(data|blob):/.test(url)||new URL(url).origin===new URL(root).origin)return r.continue();if(/lunesynth/.test(url)){away.push(url);return r.fulfill({contentType:'text/html',body:'<title>caught</title>'});}return r.abort();});
  const page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);
  await page.goto(new URL('index.html',root).href);
  await page.evaluate(()=>{localStorage.setItem('mazeMuted','true');const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});
  await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.ArcadeLuna);return {context,page};
 };
 const unlock=(page,game,id)=>page.evaluate(([g,id])=>localStorage.setItem(`arcadeCodes.${g}`,id),[game,id]);
 const words=page=>page.locator('.luna-says:visible').innerText();
 const mood=page=>page.locator('.luna-face:visible').getAttribute('data-mood');
 /* One card, the right link, last on the screen, big enough, and it did not take the focus. */
 const check=async(page,game,place)=>{
  const card=page.locator('.luna-card:visible');assert.equal(await card.count(),1,`one card: ${place}`);
  const a=card.locator('a');assert.equal(await a.getAttribute('href'),`https://lunesynth.com/?utm_source=griffinrutherford.com&utm_medium=game&utm_campaign=${game}&utm_content=${place}`);
  assert.equal(await a.getAttribute('target'),'_blank');assert.equal(await a.getAttribute('rel'),'noopener');assert.match(await a.innerText(),/Visit Lune Synth\s+lunesynth\.com/);
  assert(await a.evaluate(el=>el.offsetHeight>=44&&el.scrollWidth<=el.clientWidth&&el.firstElementChild.getClientRects().length===1),'a whole, single line');assert(await card.evaluate(el=>!el.contains(document.activeElement)&&el===el.parentElement.lastElementChild&&el.scrollWidth<=el.clientWidth+1));
 };
 const follow=async(page,press)=>{const before=away.length,[tab]=await Promise.all([page.context().waitForEvent('page'),press()]);await tab.waitForLoadState();assert.equal(tab.url(),away[before]);assert.equal(await tab.evaluate(()=>window.opener),null);await tab.close();await page.bringToFront();};
 const tabTo=async(page)=>{for(let i=0;i<60;i++){await page.keyboard.press('Tab');if(await page.evaluate(()=>document.activeElement.matches('.luna-link')))return;}assert.fail('Tab reaches the link');};
 const inSight=async(page,selector)=>{const b=await page.locator(selector).boundingBox(),v=page.viewportSize();assert(b&&b.y>=0&&b.y+b.height<=v.height,`${selector} is on the first screen: ${JSON.stringify(b)}`);};
 /* On first screens that never fitted a low window: the button is in sight, or it stands where it stands without her. */
 const pushesNothing=async(page,selector)=>{const [w,without]=await page.evaluate(s=>{const el=document.querySelector(s),card=document.querySelector('.luna-card'),host=card.parentElement,y=()=>el.getBoundingClientRect(),a=y().bottom;card.remove();const b=y().bottom;host.append(card);return [a,b];},selector);assert(w<=page.viewportSize().height||w<=without+1,`${selector}: ${w}, without her ${without}`);};
 const loseMaze=async page=>{await page.waitForFunction(()=>window.run?.state==='play');await page.evaluate(()=>{run.state='over';});await page.waitForSelector('.maze-dialog[data-state="over"]');};
 const toShooter=async page=>{await page.locator('.arcade-bar .is-next').first().click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');};
 const endShooter=async(page,state,screen)=>{await page.evaluate(s=>{ShooterGame.game.state=s;},state);await page.waitForSelector(`.kv-dialog[data-state="${screen}"]`);};
 const part=async(name,run)=>{if(!only||only===name){await run();console.log('ok',name);}};
 try{
  await part('maze',async()=>{
   const {context,page}=await open();assert.equal(away.length,0);
   await page.locator('#maze-levels').click();await check(page,'amazement','map');await shot(page,'maze-map-1440');
   assert(await page.evaluate(()=>{const c=document.querySelector('.luna-card').getBoundingClientRect(),all=[...document.querySelectorAll('.maze-screens .maze-level.is-laid')].map(b=>b.getBoundingClientRect());return !!document.querySelector('.maze-world.is-locked')&&all.length===9&&all.every(b=>c.left>b.right)&&c.top<=Math.min(...all.map(b=>b.top));}),'beside the map and its unknown part');
   await inSight(page,'.maze-screens [data-act="from"]');await tabTo(page);await shot(page,'maze-focus-1440');await follow(page,()=>page.keyboard.press('Enter'));assert.equal(await page.locator('.maze-dialog').getAttribute('data-state'),'screen');
   await page.locator('.maze-screens [data-act="title"]').click();await page.locator('.maze-screens [data-act="play"]').click();await page.waitForFunction(()=>window.run?.state==='play');assert.equal(await page.locator('.luna-card:visible').count(),0,'never during play');
   await page.keyboard.press('p');assert.equal(await page.locator('.luna-card:visible').count(),0,'nor on pause');await page.keyboard.press('p');
   let last='';for(let i=0;i<4;i++){await loseMaze(page);await check(page,'amazement','lost');assert(await page.locator('[data-act="continue"]').evaluate(el=>el===document.activeElement),'Continue has the focus');const now=await words(page);assert.notEqual(now,last);last=now;assert(['encourage','curious'].includes(await mood(page)));if(i<3)await page.keyboard.press('Enter');}
   await shot(page,'maze-lost-1440');await follow(page,()=>page.locator('.luna-link:visible').click());assert.equal(await page.locator('.maze-dialog').getAttribute('data-state'),'over');
   // A run in which a boss fell, and one in which none did.
   await page.locator('.maze-dialog [data-act="map"]').click();await page.locator('[data-level="1-3"]').click();if(await page.evaluate(()=>document.querySelector('.maze-dialog').dataset.state==='screen'))await page.locator('.maze-screens [data-act="from"]').click();await page.waitForFunction(()=>window.run?.state==='play'&&run.boss);await page.evaluate(()=>{run.state='won';});await page.waitForSelector('.maze-dialog[data-state="scene"]');assert.equal(await page.locator('.luna-card:visible').count(),0,'never in a scene');await page.keyboard.press('Enter');await page.waitForFunction(()=>window.run?.state==='play');await loseMaze(page);await check(page,'amazement','boss');await page.waitForTimeout(3400);await shot(page,'maze-boss-1440');
   await page.locator('.maze-dialog [data-act="map"]').click();await page.locator('[data-level="1-1"]').click();await page.waitForFunction(()=>window.run?.state==='play'&&!run.boss);await loseMaze(page);await check(page,'amazement','lost');
   await context.close();
  });
  await part('shooter',async()=>{
   const {context,page}=await open();await toShooter(page);await check(page,'kaleidovoid','title');assert.equal(await page.locator('.luna-says').count(),0,'one quiet line');assert(await page.locator('[data-act="play"]').evaluate(el=>el===document.activeElement));await shot(page,'kv-title-1440');
   await page.locator('.kv-screen [data-act="map"]').click();await check(page,'kaleidovoid','map');await inSight(page,'[data-act="from"]');await shot(page,'kv-map-1440');await tabTo(page);await follow(page,()=>page.keyboard.press('Enter'));assert.equal(await page.locator('.kv-dialog').getAttribute('data-state'),'map');
   // Tab has led the chart on to another sky: back to the first, as the arrow keys do.
   await page.locator('[data-value="1-B"]').focus();await page.waitForSelector('[data-value="1-B"].is-laid');
   await page.locator('[data-value="1-B"]').click();if(await page.evaluate(()=>document.querySelector('.kv-dialog').dataset.state==='map'))await page.locator('[data-act="from"]').click();assert.equal(await page.locator('.luna-card').count(),0,'never during play');
   await page.evaluate(()=>{const g=ShooterGame.game;g.ship.safe=1e9;g.state='play';g.boss.entering=0;g.boss.dying=.01;});await page.waitForFunction(()=>ShooterGame.game.stage.id==='2-1',null,{timeout:20000});await endShooter(page,'over','over');await check(page,'kaleidovoid','boss');await shot(page,'kv-boss-1440');
   await page.locator('.kv-screen [data-act="map"]').click();await page.locator('[data-value="1-1"]').click();if(await page.evaluate(()=>document.querySelector('.kv-dialog').dataset.state==='map'))await page.locator('[data-act="from"]').click();await endShooter(page,'over','over');await check(page,'kaleidovoid','lost');
   await page.locator('.kv-screen [data-act="map"]').click();await page.locator('[data-act="title"]').click();
   await page.locator('.kv-screen [data-act="play"]').click();let last='';
   for(let i=0;i<4;i++){await endShooter(page,'over','over');await check(page,'kaleidovoid','lost');assert(await page.locator('.kv-screen [data-act="continue"]').evaluate(el=>el===document.activeElement));const now=await words(page);assert.notEqual(now,last);last=now;if(i<3)await page.keyboard.press('Enter');}
   await shot(page,'kv-lost-1440');await page.locator('.kv-screen [data-act="continue"]').click();
   await page.evaluate(()=>{ShooterGame.game.outcome='kept';ShooterGame.game.state='ending';});await page.waitForSelector('.kv-dialog[data-state="ending"]');await check(page,'kaleidovoid','ending');await inSight(page,'[data-act="finish"]');assert.match(await page.locator('.luna-about').innerText(),/coming soon to the App Store and Google Play/);await shot(page,'kv-ending-1440');
   await follow(page,()=>page.locator('.luna-link').click());assert.equal(await page.evaluate(()=>ShooterGame.game.state),'ending','the game is still there');
   await page.locator('[data-act="finish"]').click();await check(page,'kaleidovoid','ending');await context.close();
  });
  await part('phone',async()=>{
   for(const [width,height,deviceScaleFactor] of [[390,844,3],[320,568,2],[844,390,3]]){
    const {context,page}=await open({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor}),name=`${width}`;
    await page.locator('#maze-levels').tap();await check(page,'amazement','map');await shot(page,`maze-map-${name}`);if(height>500)await inSight(page,'.maze-screens [data-act="from"]');
    await page.locator('.luna-card').scrollIntoViewIfNeeded();await shot(page,`maze-map-luna-${name}`);
    await page.locator('.maze-screens [data-act="title"]').tap();await page.locator('.maze-screens [data-act="play"]').tap();await loseMaze(page);await check(page,'amazement','lost');await inSight(page,'[data-act="continue"]');await shot(page,`maze-lost-${name}`);
    await follow(page,()=>page.locator('.luna-link:visible').tap());await page.locator('.maze-dialog [data-act="close"]').tap();await page.waitForFunction(()=>!document.querySelector('.maze-dialog').open);
    await toShooter(page);await check(page,'kaleidovoid','title');await pushesNothing(page,'.kv-screen [data-act="play"]');await shot(page,`kv-title-${name}`);
    await page.locator('.kv-screen [data-act="map"]').tap();await check(page,'kaleidovoid','map');await inSight(page,'[data-act="from"]');await shot(page,`kv-map-${name}`);
    const [wide,without]=await page.locator('.kv-screen').evaluate(el=>{const card=el.querySelector('.luna-card'),a=el.scrollWidth;card.remove();const b=el.scrollWidth;el.append(card);return [a,b];});assert(wide<=without,`she makes nothing wider: ${wide}, without her ${without}`);if(width<700)assert(wide<=width);await page.locator('.kv-screen').evaluate(el=>{el.scrollTop=9999;});await shot(page,`kv-map-luna-${name}`);
    await page.locator('.kv-screen [data-act="title"]').tap();await page.locator('.kv-screen [data-act="play"]').tap();await endShooter(page,'over','over');await check(page,'kaleidovoid','lost');await inSight(page,'.kv-screen [data-act="continue"]');await shot(page,`kv-lost-${name}`);await context.close();
   }
  });
  await part('pixels',async()=>{
   for(const deviceScaleFactor of [1,1.25,1.5,2,2.625]){
    const {context,page}=await open({deviceScaleFactor,reducedMotion:deviceScaleFactor===2?'reduce':'no-preference'});await toShooter(page);await page.locator('.kv-screen [data-act="play"]').click();await endShooter(page,'over','over');
    const {face,font}=await page.locator('.luna-face').evaluate(el=>({face:parseFloat(getComputedStyle(el).width),font:parseFloat(getComputedStyle(el).fontSize)}));
    const whole=(css,unit)=>{const n=css*deviceScaleFactor/unit;assert(Math.abs(n-Math.round(n))<.02&&n>.9,`${deviceScaleFactor}: ${css} is ${n} per pixel`);};whole(face,114);whole(font,8);assert(font<=await page.locator('.kv-screen .glass-btn').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)),'her letters are sharp, and no larger than the drawn buttons');
    const frames=await page.evaluate(()=>new Promise(done=>{const seen=new Set(),el=document.querySelector('.luna-face'),t=setInterval(()=>seen.add(el.dataset.frame),40);setTimeout(()=>{clearInterval(t);done([...seen].sort().join(''));},7000);}));assert.equal(frames,deviceScaleFactor===2?'0':'0123');await shot(page,`kv-lost-ratio-${deviceScaleFactor}`);await context.close();
   }
   // With every level open there is no question mark to wonder about.
   const {context,page}=await open();await unlock(page,'maze','9-3');await page.reload();await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.ArcadeLuna&&window.createMazeScreens);await page.locator('#maze-levels').click();
   for(let i=0;i<8;i++){await check(page,'amazement','map');assert.doesNotMatch(await words(page),/question mark/);for(const act of ['title','scores','title','map'])await page.locator(`.maze-screens [data-act="${act}"]`).click();}
   await page.locator('.luna-card').scrollIntoViewIfNeeded();await shot(page,'maze-map-open-1440');await context.close();
  });
  assert(away.every(url=>url.startsWith('https://lunesynth.com/?utm_source=')));assert.deepEqual(errors,[]);console.log('PASS');
 }catch(e){console.log('FAIL',errors.join(' | '),String(e.stack).slice(0,900));process.exitCode=1;}finally{await browser.close();}
})();

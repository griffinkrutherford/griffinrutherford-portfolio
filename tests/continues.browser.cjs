/*
 * Runs from any open stage, and continues without end, in both games. Serve the site, then:
 *   SITE_URL=http://127.0.0.1:8796/ node tests/continues.browser.cjs     PART=shooter|maze|pad|touch|map, BROWSER=webkit, SHOTS=folder keeps the pictures.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(process.env.BROWSER==='webkit'?{}:{args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}),errors=[];
 const shot=(page,name)=>shots&&page.screenshot({path:`${shots}/${name}.png`});
 const open=async(options={},saved={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.stack||e.message));page.setDefaultTimeout(20000);
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.addInitScript(saved=>{for(const [k,v] of Object.entries({mazeMuted:'true',...saved}))if(localStorage.getItem(k)===null)localStorage.setItem(k,v);},saved);
  await page.goto(new URL('index.html',root).href);await ready(page);return {context,page};
 };
 const ready=async page=>{await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.ArcadeCodes);await page.evaluate(()=>{const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});};
 const part=async(name,run)=>{if(!only||only===name){await run();console.log('ok',name);}};
 const on=(page,css)=>page.evaluate(css=>!!document.activeElement?.matches(css),css),words=page=>page.evaluate(()=>[...document.querySelectorAll('.maze-dialog[open], .kv-dialog[open]')].map(d=>d.textContent).join(' '));
 const noPractice=async(page,where)=>assert.doesNotMatch(await words(page),/practi[cs]e\b/i,`${where}: no word of practice`);

 /* Kaleidovoid */
 const kv=page=>page.locator('.kv-dialog'),game=(page,run,arg)=>page.evaluate(([f,arg])=>(0,eval)(`(${f})`)(ShooterGame.game,arg),[String(run),arg]);
 const toKv=async(page,act='click')=>{await page.locator('.arcade-bar .is-next').first()[act]();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game')[act]();await page.waitForSelector('.kv-dialog[data-state="title"]');};
 const kvLose=async(page,score)=>{await game(page,(g,score)=>{g.score=score;g.state='over';},score);await page.waitForSelector('.kv-dialog[data-state="over"]');};
 const kvLive=async(page,id)=>{await page.waitForFunction(id=>document.querySelector('.kv-dialog').dataset.state==='playing'&&ShooterGame.game.stage.id===id,id);return game(page,g=>({score:g.score,lives:g.lives,own:g.mode.lives,ships:g.ship.ships,wings:g.wings.slice(0,g.ship.ships-1),difficulty:g.difficulty}));};
 /* aMAZEment */
 // The map shows the worlds around the chosen level; keys bring any other into sight.
 const mzPick=async(page,id)=>{await page.locator(`[data-level="${id}"]`).focus();await page.locator(`[data-level="${id}"]`).click();if(await page.locator('.maze-dialog').getAttribute('data-state')==='screen')await page.locator('[data-act="from"]').click();};
 const mzLose=async(page,score)=>{await page.waitForFunction(()=>window.run?.state==='play');await page.evaluate(score=>{run.score=score;run.state='over';},score);await page.waitForSelector('.maze-dialog[data-state="over"]');};
 const mzLive=async(page,id)=>{await page.waitForSelector(`.maze-dialog[data-state="playing"][data-level="${id}"]`);return page.evaluate(()=>({score:run.score,lives:run.lives}));};
 const full=[...'ABCDEFGHIJ'].map((c,i)=>({initials:`${c}${c}${c}`,score:900000-i*1000,level:'1-1',difficulty:'Drift',date:'2026-01-01'})),noRoom=name=>({[`arcadeScores.${name}`]:JSON.stringify({version:1,rows:full,initials:'AAA'})});
 try{
  await part('shooter',async()=>{
   const {context,page}=await open({},{'arcadeCodes.shooter':'4-B'});await toKv(page);await page.locator('.kv-screen [data-act="map"]').click();await noPractice(page,'map');await shot(page,'kv-map');
   await page.locator('[data-value="2-1"]').click();await page.locator('[data-act="from"]').click();const born=await kvLive(page,'2-1');assert.equal(born.score,0);assert.equal(born.lives,born.own);
   await game(page,g=>{g.score=4000;const pilot=ShooterPilot.create();for(let i=0;i<40000&&g.state!=='clear';i++){g.drain();g.ship.safe=9;g.step(pilot.fly(g));}});await page.waitForFunction(()=>/^2-2/.test(ShooterGame.game.stage.id));assert.equal(await kv(page).getAttribute('data-state'),'playing','the next stage follows by itself');assert((await page.evaluate(()=>localStorage.shooterCleared)).includes('2-1'),'and the first one is cleared');
   const id=await game(page,g=>g.stage.id);
   // Lost: the initials first, then the table with Continue on it.
   await kvLose(page,4321);await noPractice(page,'initials');assert.equal(await page.locator('.arcade-entry').count(),1);await shot(page,'kv-initials');await page.keyboard.type('ORB');await page.keyboard.press('Enter');
   await page.waitForSelector('.arcade-board .is-new');assert.match(await page.locator('.arcade-board .is-new').textContent(),new RegExp(`ORB.*4,321.*${id.replace('+','\\+')}`));assert(await on(page,'[data-act="continue"]'),'Continue is ready on the table');await shot(page,'kv-table');
   await page.locator('.kv-screen [data-act="end"]').click();assert(await on(page,'[data-act="continue"]'),'and first on the end screen');assert.match(await page.locator('.kv-again').textContent(),/^Continue from \S+\. Your score starts again at zero\.$/);await page.waitForTimeout(1500);await shot(page,'kv-over');
   await page.keyboard.press('Enter');let now=await kvLive(page,id);assert.equal(now.score,0);assert.equal(now.lives,now.own);
   // Three times in a row on one stage; skipped initials cost nothing else.
   for(let i=0;i<3;i++){await kvLose(page,100+i);await page.locator('.kv-screen [data-act="end"]').click();await page.locator('.kv-screen [data-act="continue"]').click();now=await kvLive(page,id);assert.equal(now.score,0);assert.equal(now.lives,now.own);}
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage['arcadeScores.shooter']).rows.length),1,'only the entered one is on the board');
   // The pause: Restart stage loses no way.
   await page.keyboard.press('p');assert.equal(await page.locator('[data-act="restart"]').textContent(),'Restart stage');assert.equal(await page.locator('[data-act="new"]').count(),0);await page.locator('[data-act="restart"]').click();assert.equal((await kvLive(page,id)).score,0);
   // A boss, with what the ship brought there.
   await page.keyboard.press('p');await page.locator('[data-act="leave"]').click();await page.locator('[data-value="3-1"]').click();await page.locator('[data-value="3-3"]').click();if(await kv(page).getAttribute('data-state')==='map')await page.locator('[data-act="from"]').click();await kvLive(page,'3-3');
   await game(page,g=>{g.wings[0]='star+crab';g.wings[1]='bell+bell';g.ship.ships=3;g.begin('3-B');});await kvLive(page,'3-B');await game(page,g=>{g.wings[0]='';g.wings[1]='';g.ship.ships=1;});await kvLose(page,0);assert.equal(await page.locator('.arcade-entry').count(),0,'nothing scored, nothing asked');await page.keyboard.press('Enter');
   now=await kvLive(page,'3-B');assert.deepEqual(now.wings,['star+crab','bell+bell'],'the squad it came with');await page.waitForFunction(()=>ShooterGame.game.boss.on);
   await kvLose(page,0);await page.locator('.kv-screen [data-act="scores"]').click();await page.keyboard.press('Escape');assert(await on(page,'[data-act="continue"]'),'Escape leads back from the table');await page.locator('.kv-screen [data-act="new"]').click();assert.equal((await kvLive(page,'1-1')).score,0);
   await page.reload();await ready(page);assert.equal(await page.evaluate(()=>localStorage['arcadeCodes.shooter']),'4-B','the codes stay');await context.close();
  });
  await part('maze',async()=>{
   const {context,page}=await open({},{'arcadeCodes.maze':'7-2'});const state=()=>page.locator('.maze-dialog').getAttribute('data-state'),overlay=act=>page.locator(`.maze-overlay [data-act="${act}"]`);
   await page.locator('#maze-levels').click();await noPractice(page,'map');await shot(page,'maze-map');await page.locator('[data-level="2-1"]').click();if(await state()==='screen')await page.locator('[data-act="from"]').click();let now=await mzLive(page,'2-1');const lives=now.lives;assert.equal(now.score,0);
   await page.waitForFunction(()=>run.state==='play');await page.evaluate(()=>{run.score=3000;run.state='won';});now=await mzLive(page,'2-2');assert.equal(now.score,3000,'the next level follows with the score');
   await mzLose(page,3210);await noPractice(page,'end');assert(await on(page,'[data-act="continue"]'));assert.match(await page.locator('.maze-overlay-text').textContent(),/Continue from 2-2\. Your score starts again at zero\./);await page.waitForTimeout(1500);await shot(page,'maze-over');
   await overlay('sign').click();assert(await page.locator('.arcade-entry').isVisible());await page.waitForTimeout(400);await shot(page,'maze-initials');await page.keyboard.type('PUR');await page.keyboard.press('Enter');await page.waitForSelector('.arcade-board .is-new');assert.match(await page.locator('.arcade-board .is-new').textContent(),/PUR.*3,210.*2-2/);assert(await on(page,'[data-act="continue"]'));await shot(page,'maze-table');
   await page.keyboard.press('Escape');assert.equal(await state(),'over');assert(await on(page,'.maze-overlay [data-act="continue"]'),'the way back from the table');await page.keyboard.press('Enter');now=await mzLive(page,'2-2');assert.deepEqual(now,{score:0,lives});
   for(let i=0;i<3;i++){await mzLose(page,10+i);await overlay('continue').click();now=await mzLive(page,'2-2');assert.deepEqual(now,{score:0,lives},'one press, and it goes on');}
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['arcadeScores.maze']).rows.map(r=>`${r.initials} ${r.score}`)),['PUR 3210','PUR 12','PUR 11','PUR 10'],'no score for the board is lost on the way');
   await mzLose(page,9000);await overlay('sign').click();await overlay('skip').click();assert.equal(await state(),'over');await overlay('continue').click();await mzLive(page,'2-2');assert.equal(await page.evaluate(()=>JSON.parse(localStorage['arcadeScores.maze']).rows.length),4,'skipped initials leave no row');
   await page.keyboard.press('p');assert.equal(await overlay('restart').textContent(),'Restart level');assert(await overlay('new').isHidden());await overlay('restart').click();await mzLive(page,'2-2');
   // A boss, and a start past level 256 that opens nothing for good.
   await page.keyboard.press('p');await overlay('map').click();await mzPick(page,'7-2');await mzLive(page,'7-2');assert.equal(await page.evaluate(()=>MazeProgress.create().killOpen()),false,'256 stays a secret');
   await page.keyboard.press('p');await overlay('map').click();await mzPick(page,'6-3');await mzLive(page,'6-3');await mzLose(page,0);await page.keyboard.press('Enter');now=await mzLive(page,'6-3');assert.deepEqual(now,{score:0,lives});assert(await page.evaluate(()=>!!run.boss));
   await mzLose(page,0);await overlay('new').click();await mzLive(page,'1-1');await page.reload();await ready(page);assert.equal(await page.evaluate(()=>localStorage['arcadeCodes.maze']),'7-2');await context.close();
  });
  await part('pad',async()=>{
   // A gamepad: its first button continues, in both games.
   const {context,page}=await open({},{...noRoom('shooter'),...noRoom('maze')});await page.evaluate(()=>{window.pad={buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0],connected:true,mapping:'standard',index:0,id:'test'};navigator.getGamepads=()=>[window.pad];});
   const press=async()=>{await page.waitForTimeout(250);await page.evaluate(()=>{pad.buttons[0]={pressed:true,value:1};});await page.waitForTimeout(250);await page.evaluate(()=>{pad.buttons[0]={pressed:false,value:0};});};
   await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await mzLose(page,50);await press();assert.deepEqual((await mzLive(page,'1-1')).score,0);
   {const start=async on=>{await page.evaluate(on=>{pad.buttons[9]={pressed:on,value:+on};},on);await page.waitForTimeout(400);},paused=()=>page.locator('.maze-overlay [data-act="resume"]').isVisible();await start(true);assert(await paused(),'Start pauses the maze');await start(false);await start(true);assert(!await paused(),'and goes on, although it is still held');await start(false);assert(!await paused());}
   await page.keyboard.press('p');await page.locator('.maze-dialog').evaluate(d=>d.close());
   await toKv(page);await page.locator('.kv-screen [data-act="play"]').click();await kvLive(page,'1-1');await kvLose(page,50);await press();assert.equal((await kvLive(page,'1-1')).score,0);
   // A mark is kept however often the run is lost before the next one, and the score still starts again at zero.
   await page.evaluate(()=>{ShooterGame.game.checkpoint={id:'1-1',part:0,wall:2,score:900,danced:0};});for(let i=0;i<3;i++){await kvLose(page,0);await press();const run=await kvLive(page,'1-1');assert.equal(run.score,0);assert.deepEqual(await page.evaluate(()=>{const {wall,score}=ShooterGame.game.checkpoint||{};return {wall,score};}),{wall:2,score:0},`the mark after loss ${i+1}`);}
   // Start on the first screen and on Resume begins the flight and does not pause it in the same breath, although it is still held.
   const start=async on=>{await page.evaluate(on=>{pad.buttons[9]={pressed:on,value:+on};},on);await page.waitForTimeout(400);};await page.evaluate(()=>dispatchEvent(new Event('gamepadconnected')));
   const kv=()=>page.locator('.kv-dialog').getAttribute('data-state');await page.keyboard.press('Escape');await page.locator('.kv-screen [data-act="leave"]').click();await page.waitForTimeout(300);
   await start(true);assert.equal(await kv(),'playing','Start starts');await start(false);assert.equal(await kv(),'playing');await start(true);assert.equal(await kv(),'paused','pressed again it pauses');await start(false);await start(true);assert.equal(await kv(),'playing','and goes on');await start(false);
   // The screens that are still a plain page: the cross goes from button to button, and the second button leads back.
   const hold=async i=>{await page.waitForTimeout(250);await page.evaluate(i=>{pad.buttons[i]={pressed:true,value:1};},i);await page.waitForTimeout(250);await page.evaluate(i=>{pad.buttons[i]={pressed:false,value:0};},i);await page.waitForTimeout(150);},where=()=>page.locator('.kv-dialog').getAttribute('data-state');
   await page.keyboard.press('Escape');await page.locator('.kv-screen [data-act="leave"]').click();for(const name of ['help','mixtures']){await page.locator('.kv-screen [data-act="more"]').click();await page.locator(`.kv-screen [data-act="${name}"]`).click();assert.equal(await where(),name);
    if(name==='mixtures'){const at=()=>page.evaluate(()=>document.activeElement.dataset.value||document.activeElement.dataset.act),was=await at();await hold(15);assert.notEqual(await at(),was,'the cross moves on');}
    await hold(1);assert.equal(await where(),'title',`out of ${name} by gamepad`);}
   await context.close();
  });
  await part('touch',async()=>{
   for(const [width,height] of [[390,844],[320,568],[844,390]]){
    const {context,page}=await open({viewport:{width,height},hasTouch:true,isMobile:true});const big=async css=>{for(const b of await page.locator(css).evaluateAll(all=>all.filter(e=>e.getClientRects().length).map(e=>({act:e.dataset.act,...e.getBoundingClientRect().toJSON()}))))assert(b.width>=43.5&&b.height>=43.5&&b.left>=-.5&&b.right<=width+.5&&b.top>=-.5&&b.bottom<=height+.5,`${width}x${height}: ${JSON.stringify(b)}`);
     const all=await page.locator(css).evaluateAll(all=>all.filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().toJSON()));all.forEach((a,i)=>all.slice(i+1).forEach(b=>assert(a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1,`${width}x${height}: two buttons lie on each other`)));};
    await page.locator('#play-game').tap();await page.locator('.maze-screens [data-act="play"]').tap();await mzLose(page,70);await page.waitForTimeout(1500);await shot(page,`maze-over-${width}`);await big('.maze-overlay button.is-laid');await page.locator('.maze-overlay [data-act="sign"]').tap();await page.waitForTimeout(500);await shot(page,`maze-initials-${width}`);await big('.maze-overlay button.is-laid');await page.locator('.maze-overlay [data-act="skip"]').tap();await page.locator('.maze-overlay [data-act="continue"]').tap();assert.equal((await mzLive(page,'1-1')).score,0);
    await page.locator('.maze-dialog').evaluate(d=>d.close());await toKv(page,'tap');await page.locator('.kv-screen [data-act="play"]').tap();await kvLive(page,'1-1');await kvLose(page,70);await page.waitForTimeout(500);await shot(page,`kv-initials-${width}`);await big('.kv-screen button.is-laid');await page.locator('.kv-screen [data-act="end"]').tap();await page.waitForTimeout(1500);await shot(page,`kv-over-${width}`);await big('.kv-screen button.is-laid');await page.locator('.kv-screen [data-act="continue"]').tap();assert.equal((await kvLive(page,'1-1')).score,0);await context.close();
   }
  });
  /* The map from the page: Escape leads out of it, and a finger reaches the farthest level on a narrow phone. */
  await part('map',async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
    const touch=width===390,{context,page}=await open({viewport:{width,height},...(touch&&{hasTouch:true,isMobile:true})},{'arcadeCodes.maze':'9-3'}),act=touch?'tap':'click';
    await page.locator('#maze-levels')[act]();await page.waitForSelector('.maze-screens[data-screen="map"]');
    await page.keyboard.press('Escape');await page.waitForSelector('.maze-screens[data-screen="title"]');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.maze-dialog').open);
    await page.locator('#maze-levels')[act]();const far=page.locator('[data-level="1-2"]');await far[act]();await page.waitForTimeout(400); // the map opens on the street reached last, 9-3
    if(await page.locator('.maze-dialog').getAttribute('data-state')==='screen')await page.locator('.maze-screens [data-act="from"]')[act]();
    await mzLive(page,'1-2');await context.close();
   }
  });
  assert.deepEqual(errors,[]);console.log('PASS');
 }catch(e){console.log('FAIL',errors.join(' | '),String(e.stack).slice(0,1200));process.exitCode=1;}finally{await browser.close();}
})();

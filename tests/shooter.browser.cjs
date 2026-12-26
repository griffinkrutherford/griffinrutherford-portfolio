/* The shooter and the game selector. Serve the site, then: node tests/shooter.browser.cjs  (BROWSER=webkit for Safari's engine) */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const fs=require('node:fs');
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium;
 const browser=await engine.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/shooter-review';fs.mkdirSync(out,{recursive:true});
 const errors=[],only=process.env.PART;
 const open=async(options={},setup)=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage(),asked=[];await throughWarning(page);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|Failed to load resource|due to access control/.test(m.text()))errors.push(m.text());});
  page.on('request',r=>asked.push(r.url()));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  if(setup)await page.addInitScript(setup);
  await page.goto(new URL('index.html',root).href);
  return {context,page,asked};
 };
 // Storage that refuses everything the arcade asks of it.
 const blocked=()=>{const real=window.localStorage;const deny=()=>{throw new DOMException('blocked','SecurityError');};Object.defineProperty(window,'localStorage',{get:()=>new Proxy(real,{get:(t,k)=>k==='getItem'?key=>/^(arcade|shooter|maze)/.test(key)?deny():t.getItem(key):k==='setItem'?(key,v)=>/^(arcade|shooter|maze)/.test(key)?deny():t.setItem(key,v):Reflect.get(t,k)})});};
 const pick=async page=>{await page.locator('.maze-card').scrollIntoViewIfNeeded();/* without storage the page already opens with it */if(await page.locator('.arcade-name strong').first().textContent()!=='Kaleidovoid')await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');};
 const state=page=>page.locator('.kv-dialog').getAttribute('data-state');
 const title=async page=>{await pick(page);await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');};
 const play=async page=>{await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForSelector('.kv-dialog[data-state="playing"]');};
 const game=(page,fn,arg)=>page.evaluate(([f,a])=>new Function('g','a',`return (${f})(g,a)`)(window.ShooterGame.game,a),[fn.toString(),arg]);
 const part=async(name,work)=>{if(only&&only!==name)return;const t=Date.now();await work();console.log(`ok: ${name} (${((Date.now()-t)/1000).toFixed(1)} s)`);};
 try{
  await part('selector',async()=>{
   const {context,page,asked}=await open();
   assert(!asked.some(u=>/shooter/.test(u)),'the shooter is not loaded with the page');
   assert.equal(await page.locator('.arcade-name strong').textContent(),'aMAZEment');
   await pick(page);
   assert(asked.some(u=>/shooter-core/.test(u)));assert.equal(await page.locator('.arcade-name strong').first().textContent(),'Kaleidovoid');
   assert.match(await page.locator('.maze-card .arcade-status').textContent(),/Kaleidovoid/);assert.match(await page.locator('.arcade-bar .is-next').getAttribute('aria-label'),/Next game: aMAZEment/);
   const canvas=page.locator('.arcade-screen canvas');await page.waitForFunction(()=>document.querySelector('.arcade-screen canvas').dataset.running==='true');
   const one=await canvas.evaluate(c=>c.toDataURL());await page.waitForTimeout(400);assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),one,'the cabinet plays itself');
   assert.equal(await page.locator('#pacman-maze').getAttribute('data-running'),'false','the other cabinet rests');
   const grid=await canvas.evaluate(c=>({w:c.width,s:c.getBoundingClientRect().width*devicePixelRatio/c.width}));assert.equal(grid.w,180);assert(Math.abs(grid.s-Math.round(grid.s))<.02);
   await page.locator('.maze-card').screenshot({path:`${out}/card.png`});
   await page.locator('.arcade-bar .is-next').focus();await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');
   assert.equal(await page.locator('.arcade-name strong').first().textContent(),'aMAZEment');
   await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>localStorage.getItem('arcadeGame')==='shooter');
   await page.reload();assert.equal(await page.locator('.arcade-name strong').first().textContent(),'Kaleidovoid','the last choice is remembered');
   await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForSelector('.arcade-screen[data-state="ready"]');
   await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[open]');
   // The arrows move the cursor from choice to choice; past the last one on the left stands the other game.
   for(let i=0;i<4&&await page.locator('.kv-dialog').evaluate(d=>d.open);i++){await page.keyboard.press('ArrowLeft');await page.waitForTimeout(200);}await page.waitForFunction(()=>!document.querySelector('.kv-dialog').open&&document.querySelector('.maze-dialog')?.open);
   await context.close();
  });
  await part('game',async()=>{
   const {context,page}=await open({},()=>{window.themes=[];addEventListener('portfolio:theme',e=>themes.push(e.detail.primary));});
   const saved=await page.evaluate(()=>[localStorage.primaryColor,localStorage.secondaryColor]);
   await title(page);await page.screenshot({path:`${out}/title.png`});
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'play');
   const top=await page.evaluate(()=>scrollY);
   await page.locator('.kv-screen [data-act="modes"]').click();await page.locator('[data-value="fever"]').click();await page.locator('.kv-screen [data-act="modes"]').click();assert.equal(await page.locator('[data-value="fever"]').getAttribute('aria-pressed'),'true');await page.locator('.kv-screen [data-act="title"]').click();
   await play(page);assert(await page.locator('.kv-stage').evaluate(el=>document.activeElement===el));
   await page.waitForFunction(()=>themes.at(-1)===ShooterWorlds.WORLDS[0].palette.primary,null,{timeout:3000}); // the world lends its colors, a frame later
   await page.waitForFunction(()=>!document.querySelector('.kv-panel').getAnimations().length); // the walk up to the cabinet is over
   const grid=await page.locator('.kv-stage canvas').evaluate(c=>c.getBoundingClientRect().width*devicePixelRatio/c.width);assert(Math.abs(grid-Math.round(grid))<.02,'whole-number scale');
   const x=()=>game(page,g=>g.ship.x);
   await page.keyboard.down('ArrowLeft');await page.waitForTimeout(300);await page.keyboard.up('ArrowLeft');const left=await x();assert(left<85,`moved to ${left}`);
   await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');assert(await x()>left+8);
   await page.waitForFunction(()=>ShooterGame.game.state==='play');await page.keyboard.down(' ');await page.waitForFunction(()=>ShooterGame.game.shots.some(s=>s.on));
   for(const key of ['ArrowDown','PageDown','End'])await page.keyboard.press(key);assert.equal(await page.evaluate(()=>scrollY),top,'the page stays still');
   await page.keyboard.up(' ');
   await page.keyboard.press('p');assert.equal(await state(page),'paused');const t=await game(page,g=>g.time);await page.waitForTimeout(200);assert.equal(await game(page,g=>g.time),t,'pause stops the game');
   for(const key of ['Tab','Shift+Tab'])for(let i=0;i<8;i++){await page.keyboard.press(key);assert(await page.locator('.kv-dialog').evaluate(el=>el.contains(document.activeElement)),'focus stays in the game');}
   await page.keyboard.press('p');assert.equal(await state(page),'playing');await page.keyboard.press('Escape');assert.equal(await state(page),'paused');await page.locator('[data-act="resume"]').click();
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;});assert.equal(await state(page),'paused','a hidden tab pauses');
   await page.locator('[data-act="mute"]').click();assert.equal(await page.evaluate(()=>localStorage.mazeMuted),'true','one sound switch for the whole arcade');
   await page.locator('[data-act="resume"]').click();

   // A lost game that makes the board asks for initials and shows the place.
   await game(page,g=>{g.score=12340;g.lives=1;g.ship.safe=0;g.state='play';g.bullets[0]=Object.assign(g.bullets[0],{on:true,x:g.ship.x,y:245,vx:0,vy:10,size:1,t:0});});
   await page.waitForSelector('.arcade-entry');await page.keyboard.type('KVD');await page.keyboard.press('Enter');
   await page.waitForSelector('.arcade-board .is-new');assert.match(await page.locator('.arcade-board .is-new').textContent(),/KVD.*12,3\d0.*Fever/);
   assert.match(await page.locator('.arcade-note').textContent(),/this device only/);await page.screenshot({path:`${out}/board.png`});

   // A run from the map: it starts at zero, goes on by itself, marks what it clears, and counts.
   await page.locator('[data-act="end"]').click();await page.locator('[data-act="map"]').click();
   assert.equal(await page.locator('.kv-stop').count(),13,'only the open skies are shown');assert.match(await page.locator('.kv-note').textContent(),/may start anywhere that is open\. Its score starts at zero/);
   await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>document.activeElement.dataset.value),'1-2');await page.keyboard.press('ArrowDown');assert.match(await page.evaluate(()=>document.activeElement.dataset.value),/^2-/);
   await page.screenshot({path:`${out}/map.png`});
   const board=await page.evaluate(()=>localStorage['arcadeScores.shooter']);
   await page.locator('[data-value="1-1"]').click();await page.locator('[data-value="1-3"]').click();await page.waitForSelector('.kv-dialog[data-state="playing"]');assert.equal(await game(page,g=>g.score),0);
   await game(page,g=>{g.score=999990;g.state='clear';g.timer=0;});await page.waitForFunction(()=>ShooterGame.game.stage.id!=='1-3');
   assert.equal(await page.locator('.kv-dialog').getAttribute('data-state'),'playing');assert.equal(await page.evaluate(()=>localStorage['arcadeScores.shooter']),board,'nothing is saved before the end');
   await game(page,g=>{g.state='over';});await page.waitForSelector('.arcade-entry');assert.match(await page.locator('.kv-note').textContent(),/^999,990 points/);await page.locator('[data-act="end"]').click();
   assert.match(await page.locator('.kv-again').textContent(),/^Continue from \S+\. Your score starts again at zero\.$/);assert.equal(await page.evaluate(()=>localStorage['arcadeScores.shooter']),board,'skipped initials leave no row');

   // The ending, and round two.
   await page.locator('[data-act="map"]').click();await page.keyboard.press('Escape');await play(page);await game(page,g=>{g.state='ending';});await page.waitForSelector('.kv-dialog[data-state="ending"]');await page.screenshot({path:`${out}/ending.png`});
   await page.locator('[data-act="again"]').click();assert.equal(await game(page,g=>g.loop),1);
   await page.keyboard.press('Escape');await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.kv-dialog').open);
   assert(await page.locator('#play-game').evaluate(el=>document.activeElement===el),'focus returns to Play');
   assert.deepEqual(await page.evaluate(()=>[localStorage.primaryColor,localStorage.secondaryColor]),saved,'saved colors are untouched');await page.waitForFunction(()=>themes.at(-1).toUpperCase()==='#6C1AFF',null,{timeout:6000}).catch(()=>{throw new Error('the colors do not come back on the page');});
   await context.close();
  });
  await part('touch',async()=>{
   const {context,page}=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3});
   await title(page);await page.screenshot({path:`${out}/phone-title.png`});await play(page);
   const inside=async(w,h)=>{await page.waitForFunction(()=>!document.querySelector('.kv-panel').getAnimations().some(a=>a.playState==='running'));/* the step towards the machine is over */for(const b of await page.locator('.kv-tools button:visible, .kv-stage canvas, .kv-pad button:visible').evaluateAll(all=>all.map(e=>e.getBoundingClientRect().toJSON())))assert(b.left>=0&&b.right<=w+1&&b.top>=0&&b.bottom<=h+1&&b.height>=44&&b.width>=44,`fits ${w}x${h}: ${JSON.stringify(b)}`);};
   await inside(390,844);
   const x=await game(page,g=>g.ship.x);
   await page.locator('.kv-panel').evaluate(async el=>{const go=(type,x)=>el.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:780,bubbles:true}));el.setPointerCapture=()=>{};go('pointerdown',200);for(let i=1;i<=10;i++){go('pointermove',200+i*8);await new Promise(r=>setTimeout(r,16));}go('pointerup',280);});
   await page.waitForTimeout(150);const moved=await game(page,g=>g.ship.x)-x;assert(moved>30&&moved<60,`80 px of finger moved the ship ${moved}`);
   await page.waitForFunction(()=>ShooterGame.game.state==='play'&&ShooterGame.game.shots.some(s=>s.on),null,{timeout:9000}); // auto-fire
   await game(page,g=>g.begin('3-1'));await page.waitForSelector('[data-act="shift"]:visible');await inside(390,844);await page.locator('[data-act="shift"]').tap();await page.waitForFunction(()=>ShooterGame.game.ship.hue===1);
   await page.screenshot({path:`${out}/phone-game.png`});
   await page.setViewportSize({width:844,height:390});await page.waitForTimeout(200);
   await page.waitForFunction(()=>innerWidth===844&&document.querySelector('.kv-stage canvas').getBoundingClientRect().bottom<=innerHeight+1,null,{timeout:1000}).catch(()=>{}); // a busy machine tells the page late that it was turned
   await inside(844,390);await page.screenshot({path:`${out}/phone-landscape.png`});
   await context.close();
   for(const [width,height] of [[320,568],[768,1024],[1440,700]]){
    const {context,page}=await open({viewport:{width,height},hasTouch:width<800});
    await pick(page);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),`no overflow at ${width}`);
    await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');await page.locator('.kv-screen [data-act="more"]').click();await page.locator('[data-act="help"]').click();await page.locator('[data-act="title"]').click();await play(page);
    assert(await page.locator('.kv-panel').evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=-.5&&b.right<=innerWidth+.5&&b.top>=-.5&&b.bottom<=innerHeight+.5;}),`the game fits ${width}x${height}`);
    await page.screenshot({path:`${out}/size-${width}.png`});await context.close();
   }
  });
  await part('last',async()=>{
   // The last boss with real keys: every trick on the page, and everything given back.
   const {context,page}=await open(),kind=()=>game(page,g=>g.boss.last&&g.boss.last.kind),until=(k,ms=9000)=>page.waitForFunction(k=>ShooterGame.game.boss.last?.kind===k&&!ShooterGame.game.boss.ease&&!ShooterGame.game.boss.entering,k,{timeout:ms});
   await title(page);await play(page);
   await game(page,g=>{g.lives=9;g.score=48250;g.begin('10-F');g.timer=.05;g.ship.safe=1e9;});await until('feed');
   const hunger=()=>game(page,g=>g.boss.last.hunger),one=await hunger();await page.keyboard.down(' ');await page.waitForTimeout(900);const two=await hunger();assert(two>one,'it grows when it is shot');await page.screenshot({path:`${out}/last-feed.png`});
   await page.keyboard.up(' ');await page.waitForTimeout(1200);const big=await hunger(),secret=()=>page.locator('.kv-hold-key').isHidden();await page.waitForTimeout(2600);assert.equal(await hunger(),big,'a short pause does nothing');assert(await secret(),'the panel does not name the key');assert.doesNotMatch(await page.locator('.kv-dialog [role="status"], .kv-dialog [aria-live]').first().textContent(),/shoot|fire|feed|hungry|starve/i);await page.screenshot({path:`${out}/last-feed-wait.png`});await page.waitForFunction(b=>ShooterGame.game.boss.last.hunger<b-.1,big,{timeout:20000});await page.screenshot({path:`${out}/last-feed-thin.png`});
   await game(page,g=>{g.boss.last.stuck=61;});await page.waitForSelector('.kv-hint:visible');assert.doesNotMatch(await page.locator('.kv-hint').textContent(),/shoot|fire|starve/i);assert(await secret());await game(page,g=>{g.boss.last.stuck=91;});await page.waitForFunction(()=>/Stop shooting/.test(document.querySelector('.kv-hint').textContent));assert(!await secret(),'the plainest hint comes with the key');await game(page,g=>{g.boss.last.hunger=.01;});
   await until('frame');await game(page,g=>{Object.assign(g.strays[0],{on:true,kind:'star+crab',x:g.ship.x,y:g.ship.y,t:0,waits:false});});await page.waitForFunction(()=>ShooterGame.game.ship.ships===2);await page.keyboard.down('ArrowLeft');await page.waitForFunction(()=>ShooterGame.game.out,null,{timeout:6000});await page.keyboard.up('ArrowLeft');
   const room=await page.locator('.kv-outside').boundingBox(),side=await page.locator('.kv-side').boundingBox(),screen=await page.locator('.kv-stage').boundingBox();assert(room.x>=side.x-2&&room.x+room.width<=screen.x,'the ship is over the score panel');
   await page.keyboard.down(' ');await page.waitForTimeout(500);await page.screenshot({path:`${out}/last-out.png`});
   await game(page,g=>{const s=g.boss.last;g.boss.hp=1;s.hop=99;const def=g.boss.def;g.ship.x=def.slotX(g,s.at);/* the ship that is flown stands under the eye */});await until('voice');await page.keyboard.up(' ');
   assert(await page.locator('.kv-outside').isHidden());assert((await game(page,g=>g.score))>=48250,'the score is whole');
   const heard=await page.evaluate(()=>localStorage.mazeMuted||'none');await page.waitForFunction(()=>ShooterGame.game.boss.last.waves.some(w=>w.on),null,{timeout:6000});await page.screenshot({path:`${out}/last-voice.png`});
   await page.keyboard.press('m');await page.waitForFunction(()=>ShooterGame.game.boss.last.bare);assert.match(await page.locator('[data-act="mute"]').getAttribute('aria-label'),/off/);assert.equal(await page.evaluate(()=>localStorage.mazeMuted||'none'),heard,'the saved setting is left alone');
   await game(page,g=>{g.boss.hp=1;g.ship.x=g.boss.x;});await page.waitForTimeout(500);await page.screenshot({path:`${out}/last-bare.png`});await page.keyboard.down(' ');await until('power');await page.keyboard.up(' ');
   assert.match(await page.locator('[data-act="mute"]').getAttribute('aria-label'),/on/,'the sound is back as it was');
   await page.waitForFunction(()=>document.querySelector('.kv-tools [data-act="pause"]').textContent==='Power');await page.evaluate(()=>dispatchEvent(new Event('blur')));assert.equal(await state(page),'paused','losing the window still pauses');await page.locator('[data-act="resume"]').click();
   await page.waitForTimeout(300);await page.screenshot({path:`${out}/last-power.png`});await page.locator('.kv-tools [data-act="pause"]').click();assert.equal(await state(page),'playing');await page.waitForFunction(()=>ShooterGame.game.boss.last.dotT>.5,null,{timeout:6000});await page.screenshot({path:`${out}/last-dot.png`});
   await game(page,g=>{g.boss.last.dotT=10.8;});await page.waitForFunction(()=>ShooterGame.game.outcome==='kept');await page.waitForSelector('.kv-dialog[data-state="ending"]',{timeout:12000});await page.waitForTimeout(100);await page.screenshot({path:`${out}/last-ending.png`});
   assert.match(await page.locator('.kv-screen').innerText(),/small now/i);assert.equal(await page.locator('.kv-dialog').getAttribute('data-off'),null);
   await page.locator('[data-act="again"]').click();assert.equal(await game(page,g=>g.stage.id),'1-1');
   // The false ending: credits that can be skipped, a way on and a way to stop.
   await game(page,g=>{g.begin('7-F');g.state='ending';});await page.waitForTimeout(2500);await page.screenshot({path:`${out}/credits.png`});assert.equal(await state(page),'playing');await page.keyboard.press('Enter');await page.waitForSelector('.kv-dialog[data-state="ending"]');await page.screenshot({path:`${out}/false-ending.png`});
   await page.locator('[data-act="onward"]').click();assert.equal(await game(page,g=>g.stage.id),'8-1');
   await game(page,g=>{g.begin('7-F');g.state='ending';});await page.waitForTimeout(200);await page.keyboard.press('p');await page.locator('[data-act="finish"]').click();await page.waitForSelector('.arcade-entry');await page.keyboard.type('END');await page.keyboard.press('Enter');await page.waitForSelector('.arcade-board .is-new');assert.match(await page.locator('.arcade-board .is-new').textContent(),/END.*7-F/);
   await context.close();
   // Fingers only, fire going by itself.
   const phone=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3}),p=phone.page;await title(p);await play(p);await game(p,g=>{g.lives=9;g.score=48250;g.begin('10-F');g.timer=.05;g.ship.safe=1e9;});
   await p.waitForFunction(()=>ShooterGame.game.boss.last?.hunger>.8,null,{timeout:9000});await p.locator('.kv-pad [data-act="hold"]').tap();const full=await game(p,g=>g.boss.last.hunger);await p.waitForFunction(f=>ShooterGame.game.boss.last.hunger<f-.1,full,{timeout:25000});await p.screenshot({path:`${out}/last-phone-feed.png`});
   await game(p,g=>{g.boss.last.hunger=.01;});await p.waitForFunction(()=>ShooterGame.game.boss.last.door>=.5,null,{timeout:9000});
   await p.locator('.kv-panel').evaluate(async el=>{const go=(type,x)=>el.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch',clientX:x,clientY:780,bubbles:true}));el.setPointerCapture=()=>{};go('pointerdown',300);for(let i=1;i<=60&&!ShooterGame.game.out;i++){go('pointermove',300-i*6);await new Promise(r=>setTimeout(r,16));}go('pointerup',0);});
   assert(await game(p,g=>g.out),'a drag past the edge leaves the picture');await p.locator('.kv-pad [data-act="hold"]').tap();await p.waitForTimeout(1500);await p.screenshot({path:`${out}/last-phone-out.png`});
   const bar=await p.locator('.kv-outside').boundingBox(),pic=await p.locator('.kv-stage').boundingBox();assert(bar.y>=0&&bar.y<pic.y-40&&bar.y+bar.height<pic.y+pic.height/2,'over the bar above the picture');assert(await game(p,g=>g.ship&&248-g.boss.def.lineY(g))>95,'room to dodge what falls');await p.waitForTimeout(600);
   await phone.context.close();
  });
  await part('calm',async()=>{
   const {context,page}=await open({reducedMotion:'reduce'});await title(page);assert.equal(await page.locator('.arcade-screen canvas').getAttribute('data-running'),'false','the cabinet holds still');
   await play(page);await page.waitForFunction(()=>ShooterGame.game.state==='play');await context.close();
   // Blocked storage never stops the game.
   const b=await open({},blocked);
   await title(b.page);await play(b.page);await b.context.close();
  });
  await part('power',async()=>{
   const {context,page}=await open();await title(page);
   await page.locator('.kv-screen [data-act="more"]').click();await page.locator('[data-act="mixtures"]').click();await page.waitForSelector('.kv-screen.is-mixtures');
   assert.equal(await page.locator('.kv-mixtures').first().locator('.kv-mix').count(),28);assert.equal(await page.locator('.kv-mix.is-found, .kv-mix.is-hinted').count(),0);assert.match(await page.locator('.kv-note').first().textContent(),/0 of 28/);
   await page.keyboard.press('Escape');await page.waitForSelector('.kv-dialog[data-state="title"]');await play(page);
   await page.waitForFunction(()=>ShooterGame.game.state==='play');assert(await page.locator('[data-hud="power"]').isHidden(),'nothing caught, nothing shown');
   await game(page,g=>{g.lives=9;g.ship.safe=1e9;});
   const y=()=>game(page,g=>g.ship.y),low=await y();await page.keyboard.down('ArrowUp');await page.waitForTimeout(400);await page.keyboard.up('ArrowUp');const high=await y();assert(high<low-20,`flew forward to ${high}`);
   await page.keyboard.down('s');await page.waitForTimeout(700);await page.keyboard.up('s');assert(await y()>high+15,'and back');
   const items=(...kinds)=>game(page,(g,kinds)=>{g.items.forEach(i=>{i.on=false;});kinds.forEach((kind,i)=>Object.assign(g.items[i],{on:true,kind,x:g.ship.x,y:g.ship.y-2,high:false,t:0}));},kinds);
   await items('prism');await page.waitForFunction(()=>/Prism \d+/.test(document.querySelector('[data-hud="power"] b').textContent));
   await items('comet');await page.waitForFunction(()=>/^Spectrum \d+/.test(document.querySelector('[data-hud="power"] b').textContent));
   assert.equal(await page.locator('[data-hud="power"] canvas:visible').count(),2,'both slots');
   await page.screenshot({path:`${out}/power.png`});
   assert.deepEqual(await page.evaluate(()=>[localStorage.shooterMixtures,localStorage.shooterPowers]),['prism+comet','prism,comet']);
   await page.reload();await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');await page.locator('.kv-screen [data-act="more"]').click();await page.locator('[data-act="mixtures"]').focus();await page.keyboard.press('Enter');
   assert.equal(await page.locator('.kv-mix.is-found').count(),1);assert.equal(await page.locator('.kv-mix.is-hinted').count(),12,'every pair with a known half');assert.match(await page.locator('.kv-pick').textContent(),/^Spectrum \(Prism and Comet\)/);
   await page.locator('[data-value="prism+halo"]').focus();assert.match(await page.locator('.kv-pick').textContent(),/Not found yet\. Try Prism and Halo/);
   await page.locator('[data-value="echo+slow"]').focus();assert.equal(await page.locator('.kv-pick').textContent(),'Not found yet.');await context.close();
   for(const viewport of [{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
    const p=await open({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'},()=>{localStorage.shooterMixtures=['prism+echo','prism+lantern','lantern+comet'].join();localStorage.shooterPowers='broken,prism';});
    await title(p.page);await p.page.locator('.kv-screen [data-act="more"]').tap();await p.page.locator('[data-act="mixtures"]').tap();assert.equal(await p.page.locator('.kv-mix.is-found').count(),3);
    assert(await p.page.evaluate(()=>{const s=document.querySelector('.kv-screen');return s.scrollWidth<=s.clientWidth+1&&[...s.querySelectorAll('.kv-mix')].every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().height>=44);}),`the page of mixtures fits ${viewport.width}`);
    await p.page.locator('.is-mixtures [data-act="title"]').tap();await p.page.locator('.kv-dialog [data-act="play"]').tap();await p.page.waitForFunction(()=>ShooterGame.game.state==='play');
    await game(p.page,g=>{g.lives=9;g.ship.safe=1e9;g.take('lantern');g.take('comet');});await p.page.waitForFunction(()=>/Needle/.test(document.querySelector('[data-hud="power"] b').textContent));
    const box=await p.page.locator('[data-hud="power"]').boundingBox(),close=await p.page.locator('.kv-tools [data-act="pause"]').boundingBox();assert(box.x>=0&&box.x+box.width<=viewport.width&&close.y+close.height<=viewport.height+1,`power box fits ${viewport.width}`);
    await p.page.screenshot({path:`${out}/power-${viewport.width}.png`});await p.context.close();
   }
   const b=await open({},blocked);
   await title(b.page);await play(b.page);await b.page.waitForFunction(()=>ShooterGame.game.state==='play');await game(b.page,g=>{g.lives=9;g.ship.safe=1e9;g.take('bloom');g.take('tide');});
   await b.page.waitForFunction(()=>/Spring Tide/.test(document.querySelector('[data-hud="power"] b').textContent),null,{timeout:3000});await b.context.close();
  });
  await part('squad',async()=>{
   const give=(page,...kinds)=>game(page,(g,kinds)=>{g.lives=9;g.ship.safe=1e9;kinds.forEach((kind,i)=>Object.assign(g.strays[i],{on:true,kind,x:g.ship.x,y:g.ship.y,vx:0,vy:0,t:0,waits:false}));},kinds);
   const {context,page}=await open();await title(page);await play(page);await page.waitForFunction(()=>ShooterGame.game.state==='play');assert(await page.locator('.kv-squad').isHidden());
   await page.waitForFunction(()=>/captor holds a fighter/.test(document.querySelector('.kv-hint').textContent),null,{timeout:9000});await game(page,g=>{g.lives=9;g.ship.safe=1e9;});
   await give(page,'star','book');await page.waitForFunction(()=>ShooterGame.game.ship.ships===3);
   assert.deepEqual(await page.locator('.kv-squad li b').allTextContents(),['Starfish','Book']);assert.match(await page.locator('.kv-squad li').first().textContent(),/two shots/);assert(await page.locator('.kv-squad [data-act="fuse"]').isVisible());
   await page.waitForFunction(()=>/^F fuses/.test(document.querySelector('.kv-hint').textContent));await page.screenshot({path:`${out}/squad.png`});
   await page.keyboard.press('f');await page.waitForFunction(()=>ShooterGame.game.wings[0]==='star+book');await page.waitForFunction(()=>document.querySelector('.kv-squad li b').textContent==='Pop-Up Book');assert(await page.locator('.kv-squad [data-act="fuse"]').isHidden());
   await page.keyboard.press('p');await page.waitForSelector('.kv-screen.is-paused');assert.match(await page.locator('.kv-crew').textContent(),/Pop-Up Book.*goes back up/);
   assert.equal(await page.evaluate(()=>localStorage.shooterFighters),'star,book,star+book');
   await page.keyboard.press('p');await give(page,'crab','bell');await page.waitForFunction(()=>ShooterGame.game.ship.ships===3);await page.keyboard.press('p');
   await page.locator('[data-act="leave"]').click();await page.locator('.kv-screen [data-act="more"]').click();await page.locator('[data-act="mixtures"]').click();const squares=page.locator('.kv-mixtures').nth(1).locator('.kv-mix');
   assert.equal(await squares.count(),27);assert(await squares.locator('nth=0').evaluate(b=>b.matches('.is-found')));await page.locator('[data-value="star+book"]').focus();assert.match(await page.locator('.kv-pick').textContent(),/^Pop-Up Book \(Starfish and Book\)/);
   await page.locator('[data-value="star+star"]').focus();assert.match(await page.locator('.kv-pick').textContent(),/Try two of Starfish/);await page.locator('[data-value="ring"]').focus();assert.equal(await page.locator('.kv-pick').textContent(),'Not found yet.');await context.close();
   // A pad's shoulder button, and the button under a thumb.
   const pad=await open({},()=>{const buttons=Array.from({length:17},()=>({pressed:false,value:0}));window.shoulder=on=>{buttons[5].pressed=on;};navigator.getGamepads=()=>[{axes:[0,0,0,0],buttons,mapping:'standard'}];});
   await title(pad.page);await pad.page.evaluate(()=>dispatchEvent(new Event('gamepadconnected')));await play(pad.page);await pad.page.waitForFunction(()=>ShooterGame.game.state==='play');await give(pad.page,'moth','ring');await pad.page.waitForFunction(()=>ShooterGame.game.fusable);
   await pad.page.evaluate(()=>shoulder(true));await pad.page.waitForFunction(()=>ShooterGame.game.wings[0]==='moth+ring');await pad.context.close();
   for(const viewport of [{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
    const p=await open({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'},()=>{localStorage.shooterFighters='star,nonsense';});await title(p.page);await p.page.locator('.kv-dialog [data-act="play"]').tap();await p.page.waitForFunction(()=>ShooterGame.game.state==='play');
    await give(p.page,'crab','moth');await p.page.waitForFunction(()=>ShooterGame.game.ship.ships===3);const b=p.page.locator('.kv-pad [data-act="fuse"]');await b.waitFor();const box=await b.boundingBox();
    assert(box.height>=44&&box.x>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,`the Fuse button fits ${viewport.width}`);assert.equal(await p.page.locator('.kv-squad canvas:visible').count(),2);
    await p.page.screenshot({path:`${out}/squad-${viewport.width}.png`});await b.tap();await p.page.waitForFunction(()=>ShooterGame.game.wings[0]==='crab+moth');await p.context.close();
   }
   for(const height of [600,720,800]){ // everything in the side panel stays on the screen
    const p=await open({viewport:{width:1280,height}});await title(p.page);await play(p.page);await p.page.waitForFunction(()=>ShooterGame.game.state==='play');await give(p.page,'crab','moth');await game(p.page,g=>{g.take('lantern');g.take('comet');g.ship.halo=true;});
    await p.page.waitForFunction(()=>!document.querySelector('.kv-squad [data-act="fuse"]').hidden);const box=await p.page.locator('.kv-tools [data-act="pause"]').boundingBox();assert(box.y+box.height<=height,`Pause is at ${box.y+box.height} of ${height}`);await p.context.close();
   }
   // A run from a later world starts with the squadron a journey would have by then.
   const late=await open({},()=>{localStorage.shooterCleared='1-1';});await title(late.page);await late.page.locator('[data-act="map"]').click();
   const stop=late.page.locator('.kv-stop[data-value="3-1"]:not([disabled])');assert.equal(await stop.count(),1);await stop.click();const go=late.page.locator('.kv-screen [data-act="from"]');if(await go.count())await go.click();
   await late.page.waitForFunction(()=>ShooterGame.game?.stage.id==='3-1');assert.deepEqual(await game(late.page,g=>[...g.wings]),['star','crab']);await late.context.close();
   const b=await open({},blocked);await title(b.page);await play(b.page);await b.page.waitForFunction(()=>ShooterGame.game.state==='play');await give(b.page,'star','star');await b.page.waitForFunction(()=>ShooterGame.game.fusable);await b.page.keyboard.press('f');await b.page.waitForFunction(()=>ShooterGame.game.wings[0]==='star+star');await b.context.close();
  });
  await part('eyes',async()=>{
   // Every sky as drawn behind the action, watched for 20 seconds: bullets, the dimmest enemy and the ship stand out, and nothing flashes.
   const {context,page}=await open();await pick(page);
   const report=await page.evaluate(()=>{
    const W=180,H=270;
    const LUT=Float32Array.from({length:256},(_,v)=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d',{willReadFrequently:true}),rows=[];
    // Mean brightness of a sprite's body, without its dark outline.
    const body=name=>{const s=ShooterArt.SPRITES[name];let sum=0,n=0;for(const row of s.frames[0])for(const k of row)if(k!=='.'){const c=s.palette[k]||'#ffffff',l=.2126*LUT[parseInt(c.slice(1,3),16)]+.7152*LUT[parseInt(c.slice(3,5),16)]+.0722*LUT[parseInt(c.slice(5,7),16)];if(l>.03){sum+=l;n++;}}return sum/n;};
    const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    for(const world of ShooterWorlds.WORLDS)for(const kind of {w6:['','lights out'],w7:['','lights out','final']}[world.id]||['']){
     const final=kind==='final',dark=kind==='lights out',shade=dark?1-ShooterGame.GLOOM*205/255:1;
     world.prepare?.(make);
     const view={W,H,scroll:0,beat:0,calm:false,final,stageKind:'boss',bossPhase:0,ship:90,dark};let peak=0,all=0,flashes=0,grain=0;const seen=[];
     // With the lights out, the shaded creatures are compared with the shaded part of the sky they hang in.
     const tiles=12,last=Array(tiles).fill(null),turns=Array.from({length:tiles},()=>[]);let ms=0;
     for(let n=0;n<400;n++){
      const t=n/20;view.scroll=t*60;view.beat=t*world.bpm/60;view.bossPhase=Math.floor(t/5);if(n%20===10)world.ripple?.(90,80,2);
      const t0=performance.now();ShooterGame.sky(ctx,world,t,1,view);ms+=performance.now()-t0;
      const d=ctx.getImageData(0,0,W,H).data,sum=new Float64Array(tiles);
      for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=(y*W+x)*4,l=.2126*LUT[d[i]]+.7152*LUT[d[i+1]]+.0722*LUT[d[i+2]];if(l>peak)peak=l;all++;if(n%10===0&&(!dark||y<150)){seen.push(l);grain+=Math.abs(l-.2126*LUT[d[i+4]]-.7152*LUT[d[i+5]]-.0722*LUT[d[i+6]]);}sum[Math.floor(y/67.5)*3+Math.floor(x/60)]+=l;}
      for(let k=0;k<tiles;k++){const v=sum[k]/(all/(n+1)/tiles),s=last[k];if(!s){last[k]={low:v,high:v,up:0};continue;}
       // a flash: a rise and a fall of a tenth of full brightness
       s.low=Math.min(s.low,v);s.high=Math.max(s.high,v);if(s.up!==1&&v-s.low>.1){s.up=1;s.high=v;turns[k].push(t);}else if(s.up!==-1&&s.high-v>.1){s.up=-1;s.low=v;}}
     }
     for(const list of turns)for(let i=0;i<list.length;i++)flashes=Math.max(flashes,list.filter(t=>t>=list[i]&&t<list[i]+1).length);
     seen.sort((a,b)=>a-b);const p95=seen[Math.floor(seen.length*.95)],over=l=>+((l+.05)/(p95+.05)).toFixed(1);
     const enemies=Object.values(world.looks).filter(n=>!/rock/.test(n)).map(n=>[n,body(n)]).sort((a,b)=>a[1]-b[1]);
     rows.push({world:world.id+(kind&&' '+kind),peak:+peak.toFixed(3),p95:+p95.toFixed(3),core:+(1.05/(peak+.05)).toFixed(1),dimmest:enemies[0][0],enemy:over(enemies[0][1]*shade**2.2),ship:over(body('ship')),detail:+(grain/seen.length*1000).toFixed(1),flashes,drawMs:+(ms/400).toFixed(2)});
    }
    return rows;
   });
   console.table(report);
   for(const r of report){assert(r.core>=6,`${r.world}: a white bullet core has only ${r.core}:1 on the brightest pixel`);assert(r.enemy>=3.9,`${r.world}: the ${r.dimmest} has only ${r.enemy}:1 against the sky`);assert(r.ship>=5);assert(r.detail<=7.5,`${r.world} is too busy: ${r.detail}`);assert(r.flashes<=3);}
   await context.close();
  });
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

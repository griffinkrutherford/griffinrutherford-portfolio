/*
 * Playing in the cabinet and on the full screen: the same game, with everything it says and every button on the machine itself. Serve the site, then: node tests/arcade-view.browser.cjs
 * PART=maze|shooter|phone|default|finger|menus|turn|same|warning|lost|fallback|sound|quiet runs one part; without it all of them run.
 */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const fs=require('node:fs');
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,part=process.env.PART;
 const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chromium',args:['--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}:{})});
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/arcade-view-review';fs.mkdirSync(out,{recursive:true});
 const errors=[],GAMES={maze:{dialog:'.maze-dialog',canvas:'.maze-stage canvas',size:[270,160],start:async page=>{await page.locator('.maze-screens [data-act="play"]').click();}},shooter:{dialog:'.kv-dialog',canvas:'.kv-stage canvas',size:[180,270],start:async page=>{await page.locator('.kv-screen [data-act="play"]').click();}}};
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
 const menu=async(page,game)=>{if(await page.evaluate(()=>window.Arcade.current)!==game)await page.evaluate(g=>window.Arcade.pick(g),game);await page.locator('#play-game').evaluate(b=>b.click());await page.locator(GAMES[game].dialog).waitFor({state:'visible'});await page.waitForFunction(d=>['title','screen'].includes(document.querySelector(d).dataset.state),GAMES[game].dialog,{timeout:20000});};
 const play=async(page,game)=>{await menu(page,game);await GAMES[game].start(page);await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',GAMES[game].dialog);};
 const score=(page,game)=>page.evaluate(g=>{const x=(g==='maze'?window.MazeGame:window.ShooterGame).game;return JSON.stringify([x.score,x.lives,x.time]);},game);
 const view=(page,game)=>page.locator(GAMES[game].dialog).evaluate(d=>d.dataset.view||'standard');
 const settled=async(page,game,want)=>{await page.waitForFunction(([d,w])=>(document.querySelector(d).dataset.view||'standard')===w,[GAMES[game].dialog,want],{timeout:15000});await page.waitForTimeout(550);
  await page.waitForFunction(d=>!document.querySelector(d).getAnimations({subtree:true}).some(a=>['arcade-walk','glass-open'].includes(a.animationName)&&a.playState==='running'),GAMES[game].dialog);}; // the step up to the machine is over
 /* The game must be whole pixels, exactly behind the glass of the picture, and everything must be in reach. */
 const check=async(page,game,label)=>{
  const {dialog,canvas,size:[w,h]}=GAMES[game];
  const seen=await page.evaluate(([dialog,canvas])=>{const box=el=>{const b=el.getBoundingClientRect();return [b.left,b.top,b.width,b.height];},d=document.querySelector(dialog),c=document.querySelector(canvas),shown=el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden',side=d.querySelector('.maze-hud, .kv-side');
   return {canvas:box(c),picture:box(d.querySelector('.arcade-booth img')),ratio:devicePixelRatio,line:box(side),dark:box(d.querySelector('.arcade-dark')),wide:c.width,high:c.height,tall:d.hasAttribute('data-tall'),says:!!side.querySelector('.arcade-says:not([hidden])'),words:[...side.querySelectorAll('dd, .arcade-says:not([hidden])')].filter(shown).map(e=>({text:e.textContent,box:box(e)})),buttons:[...side.querySelectorAll('button')].filter(shown).map(e=>({act:e.dataset.act||'view',name:(e.getAttribute('aria-label')||e.textContent).trim(),box:box(e)})),width:innerWidth,height:innerHeight};},[dialog,canvas]);
  const sheet=await page.evaluate(id=>fetch(`images/arcade/${id}/cabinet.json`).then(r=>r.json()),game),k=seen.canvas[2]*seen.ratio/seen.wide;assert(seen.tall||seen.wide===w&&seen.high===h,`${label}: ${seen.wide} by ${seen.high} dots`);
  assert(k>=1&&Math.abs(k-Math.round(k))<.02,`${label}: whole pixels, not ${k}`);assert(Math.abs(seen.canvas[3]*seen.ratio/seen.high-k)<.02,`${label}: square pixels`);
  for(const v of seen.canvas.slice(0,2))assert(Math.abs(v*seen.ratio-Math.round(v*seen.ratio))<.05,`${label}: on the display's own pixels, not ${v}`);
  const box=sheet.close.box,metre=seen.picture[2]/box[2],glass=seen.tall?seen.dark:[seen.picture[0]+(-sheet.screen[0]/2-box[0])*metre,seen.picture[1]+(-sheet.screen[1]/2-box[1])*metre,sheet.screen[0]*metre,sheet.screen[1]*metre];
  const inside=(a,b,slack=1)=>a[0]>=b[0]-slack&&a[1]>=b[1]-slack&&a[0]+a[2]<=b[0]+b[2]+slack&&a[1]+a[3]<=b[1]+b[3]+slack,over=(a,b)=>a[0]<b[0]+b[2]-.5&&b[0]<a[0]+a[2]-.5&&a[1]<b[1]+b[3]-.5&&b[1]<a[1]+a[3]-.5,window=[0,0,seen.width,seen.height];
  assert(inside(seen.canvas,glass),`${label}: behind the glass (${glass} against ${seen.canvas})`);assert(seen.tall||Math.abs(seen.canvas[1]+seen.canvas[3]-glass[1]-glass[3])<1,`${label}: down to the foot of the glass`);
  // The owner's rule: everything the game says is on the machine. Kaleidovoid's score is on the glass; the maze has a lit display between sign and glass.
  if(game==='shooter')assert(inside(seen.line,glass),`${label}: the score is on the glass (${seen.line} in ${glass})`);else assert(seen.line[1]+seen.line[3]<=glass[1]+1&&seen.line[1]>glass[1]-glass[2]*.35&&inside([seen.line[0],0,seen.line[2],1],[glass[0]-1,0,glass[2]+2,1]),`${label}: the display is right above the glass (${seen.line})`);
  assert(!over(seen.line,seen.canvas),`${label}: the score never covers play`);assert(seen.words.length>=(seen.says?3:4),`${label}: score, best, level and lives are shown, or score, best and a hint (${seen.words.map(w=>w.text)})`);
  for(const w of seen.words)assert(inside(w.box,seen.line,2),`${label}: "${w.text}" is on the display (${w.box} in ${seen.line})`);
  for(const a of seen.words)for(const b of seen.words)if(a!==b)assert(!over(a.box,b.box),`${label}: ${a.text} and ${b.text} do not touch`);
  assert.deepEqual(seen.buttons.map(b=>b.act),game==='shooter'?['pause','mute','view','close']:['pause','close'],`${label}: the buttons on the panel`);
  for(const b of seen.buttons){assert(b.name,`${label}: ${b.act} has a name`);assert(b.box[2]>=44&&b.box[3]>=43.9,`${label}: ${b.act} is large enough to touch`);assert(inside(b.box,window),`${label}: ${b.act} is on the screen (${b.box})`);assert(inside(b.box,seen.picture),`${label}: ${b.act} is on the machine`);assert(b.box[1]>=glass[1]+glass[3]-3,`${label}: ${b.act} is below the glass`);for(const c of seen.buttons)if(c!==b)assert(!over(b.box,c.box),`${label}: ${b.act} and ${c.act} are apart`);}
  assert(inside(seen.canvas,window),`${label}: the whole game is on the screen`);
  return seen;
 };
 const both=async game=>{
  const {dialog,canvas}=GAMES[game];
  for(const [width,height,deviceScaleFactor] of [[1440,900,1],[1440,900,2],[1920,1080,1],[1024,768,1]]){
   const {context,page}=await open(game,{view:'cabinet',viewport:{width,height},deviceScaleFactor});await play(page,game);
   await settled(page,game,'cabinet');const seen=await check(page,game,`${game} at ${width}x${height}@${deviceScaleFactor}`);await page.screenshot({path:`${out}/${game}-${width}x${height}@${deviceScaleFactor}.png`});
   if(game==='maze')assert(await page.evaluate(()=>{const [a,b]=['.maze-title-card','.maze-ready'].map(s=>document.querySelector(s).getBoundingClientRect());return !a.height||!b.height||a.bottom<=b.top+1;}),`${width}x${height}: the level's name and the call to start do not cover each other`);
   if(width===1440){
    // Hands on the machine.
    await page.keyboard.down('ArrowLeft');await page.waitForFunction(d=>[...document.querySelectorAll(`${d} .arcade-booth .arcade-part`)].some(p=>/play-stick/.test(p.style.backgroundImage)&&p.style.visibility!=='hidden'),dialog);await page.keyboard.up('ArrowLeft');
    assert(await page.locator(`${dialog} .arcade-booth .arcade-part`).evaluateAll(all=>all.filter(p=>/play-stick/.test(p.style.backgroundImage)).every(p=>p.style.visibility==='hidden')),'the stick springs back');
    // Changing the view in the middle of a game: it runs on.
    const flip=async(want,says)=>{await page.keyboard.press('p');await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',dialog);await page.waitForTimeout(400);const before=await score(page,game),way=page.locator(`${dialog} [data-act="view"]:visible`);assert.equal(await way.textContent(),says);await page.screenshot({path:`${out}/${game}-paused-${want}.png`});await way.click();await settled(page,game,want);assert.equal(await page.locator(dialog).getAttribute('data-state'),'paused','still paused');assert.equal(await score(page,game),before,'the run is untouched');await page.keyboard.press('p');await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',dialog);};
    await flip('standard','Full screen');const plain=await page.locator(canvas).boundingBox();console.log(`${game} ${width}x${height}@${deviceScaleFactor}: cabinet ${seen.canvas[2]}x${seen.canvas[3]}, full ${plain.width}x${plain.height}, ${Math.round(seen.canvas[3]/plain.height*100)}%`);assert(seen.canvas[3]/plain.height>=.6,'not much smaller than the full screen'); // .66 before the score, the sign and the buttons had to be on the machine
    await flip('cabinet','In the cabinet');await check(page,game,`${game} after changing twice`);await flip('standard','Full screen');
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
    if(game==='shooter'&&height<=480){ // an upright glass would be far too small here: the whole screen, and no choice that cannot be kept
     await settled(page,game,'standard');assert.equal(await page.locator('.kv-dialog :is([data-view-choice], [data-view-switch], [data-act="view"]):visible').count(),0,'sideways there is no choice of view');const box=await page.locator(GAMES[game].canvas).boundingBox();assert(box.height>=height*.9,`sideways the game has the whole height, not ${box.height}`);await page.screenshot({path:`${out}/${game}-${width}x${height}.png`});await context.close();continue;
    }
    await settled(page,game,'cabinet');const seen=await check(page,game,`${game} on ${width}x${height}`);if(game==='maze'&&width<450){assert(seen.tall,`${width}: a tall glass`);assert(seen.dark[2]>=width*.9,`${width}: the glass fills the width, not ${seen.dark[2]}`);assert(seen.canvas[2]+seen.wide/seen.ratio>seen.dark[2],`${width}: one whole pixel more would not fit (${seen.canvas[2]} of ${seen.dark[2]})`);};await page.screenshot({path:`${out}/${game}-${width}x${height}.png`});await context.close();
   }
  },
  /* A new visitor plays in the plain window, on a large screen too. The choice stands on the start screen and is kept on the device. */
  async default(){
   for(const game of ['maze','shooter']){
    const {context,page,asked}=await open(game),{dialog}=GAMES[game];await menu(page,game);await page.waitForTimeout(700);
    assert.equal(await view(page,game),'standard',`${game}: the standard view until another is chosen`);assert.equal(asked.length,0,'nothing is fetched for the machine');
    await page.locator(`${dialog} [data-view-choice="standard"]:visible`).waitFor();assert.equal(await page.locator(`${dialog} [data-view-choice]:visible`).count(),2,`${game}: both views are offered on the start screen`);assert.equal(await page.locator(`${dialog} [data-view-choice="standard"]`).getAttribute('aria-pressed'),'true');
    await page.locator(`${dialog} [data-view-choice="cabinet"]`).click();await settled(page,game,'cabinet');assert.equal(await page.evaluate(()=>localStorage.getItem('arcadeView')),'cabinet');
    await page.reload();await page.waitForFunction(()=>window.MazeGame&&window.Arcade&&window.ArcadeView);await menu(page,game);await settled(page,game,'cabinet');await context.close();
   }
  },
  /* One finger on the glass or anywhere else steers, and the machine's stick leans with it. Only Chromium takes real touches from a test;
     WebKit is given the pointer events a finger makes. */
  async finger(){
   for(const game of ['maze','shooter']){
    const {context,page}=await open(game,{view:'cabinet',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});await play(page,game);await settled(page,game,'cabinet');
    const {dialog}=GAMES[game],cdp=engine===chromium?await context.newCDPSession(page):null,touch=(type,x,y)=>cdp?cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]}):page.evaluate(([type,x,y])=>{
     if(type==='touchStart')window.finger={on:document.elementFromPoint(x,y)};if(x!==undefined)Object.assign(finger,{x,y});finger.on.dispatchEvent(new PointerEvent({touchStart:'pointerdown',touchMove:'pointermove',touchEnd:'pointerup'}[type],{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:finger.x,clientY:finger.y}));},[type,x,y]);
    const stick=()=>page.evaluate(d=>[...document.querySelectorAll(`${d} .arcade-booth .arcade-part`)].filter(p=>/play-(stick|eye)/.test(p.style.backgroundImage)&&p.style.visibility!=='hidden').map(p=>p.style.backgroundPosition).join(),dialog);
    if(game==='shooter')assert.equal(await page.locator(dialog).getAttribute('data-full'),null,'the machine takes the place of full screen');else assert.equal(await page.locator(dialog).getAttribute('data-tall'),'','upright, the maze has a tall glass'); // and inside it the near view of the full screenif(game==='maze')assert(!await page.locator('.maze-pad').isVisible(),'no arrows over the machine');
    await page.waitForTimeout(1200);assert.equal(await page.locator(dialog).getAttribute('data-state'),'playing');assert.equal(await stick(),'','the stick stands');
    const seen=[];for(const way of [-1,1]){await touch('touchStart',195,640);for(let i=1;i<=6;i++){await touch('touchMove',195+way*i*12,640);await page.waitForTimeout(16);}seen.push(await stick());await touch('touchEnd');await page.waitForTimeout(80);assert.equal(await stick(),'',`${game}: the stick springs back`);}
    assert(seen[0]&&seen[1]&&seen[0]!==seen[1],`${game}: the stick leans to the side the finger goes (${seen})`);await context.close();
   }
  },
  /* Every menu is on the glass, and the two ways to play can be chosen on the start screen. */
  async menus(){
   for(const game of ['maze','shooter'])for(const [width,height,deviceScaleFactor,hasTouch] of [[1440,900,1,false],[390,844,3,true]]){
    const {context,page}=await open(game,{view:'cabinet',viewport:{width,height},deviceScaleFactor,hasTouch,isMobile:hasTouch}),{dialog}=GAMES[game],label=`${game} ${width}`;
    await page.locator('#play-game').evaluate(b=>b.click());await page.waitForFunction(d=>['title','screen'].includes(document.querySelector(d)?.dataset.state),dialog,{timeout:20000});await settled(page,game,'cabinet');
    const onGlass=async what=>{await page.waitForTimeout(500);const seen=await page.evaluate(d=>{const box=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom];},root=document.querySelector(d),visible=e=>e.getClientRects().length;return {drawn:!!root.querySelector('[data-drawn]:not([hidden])'),glass:box(root.querySelector('.maze-stage, .kv-stage')),sheet:[...root.querySelectorAll('.arcade-menu')].filter(visible).map(box)[0],items:[...root.querySelectorAll('.is-laid')].filter(visible).map(e=>({text:e.textContent.trim()||e.getAttribute('aria-label'),box:box(e)}))};},dialog);
     assert(seen.drawn,`${label} ${what}: drawn on the glass`);for(const {text,box} of [{text:'the picture',box:seen.sheet},...seen.items])assert(box[0]>=seen.glass[0]-1&&box[1]>=seen.glass[1]-1&&box[2]<=seen.glass[2]+1&&box[3]<=seen.glass[3]+1,`${label} ${what}: ${text} is on the glass (${box} in ${seen.glass})`);
     for(const {text,box} of seen.items)assert(box[2]-box[0]>=31&&box[3]-box[1]>=15.9,`${label} ${what}: ${text} can be touched (${box})`);await page.screenshot({path:`${out}/${game}-${width}-${what}.png`});return seen;};
    await onGlass('title');assert.deepEqual(await page.locator(`${dialog} [data-view-choice]`).allTextContents(),['In the cabinet','Full screen']);
    await page.locator(`${dialog} [data-view-choice="standard"]`).click();await settled(page,game,'standard');await page.screenshot({path:`${out}/${game}-${width}-title-full.png`});assert.equal(await page.evaluate(()=>localStorage.getItem('arcadeView')),'standard');
    await page.locator(`${dialog} [data-view-choice="cabinet"]`).click();await settled(page,game,'cabinet');
    for(const act of ['modes','map','scores','more']){await page.locator(`${dialog} [data-act="${act}"]:visible`).first().click();await onGlass(act);await page.keyboard.press('Escape');await page.waitForTimeout(350);}
    // A code opens levels in the machine as well.
    await page.locator(`${dialog} [data-act="play"]:visible`).first().click();await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',dialog,{timeout:20000});await page.waitForTimeout(600);
    await page.locator(`${dialog} :is(.maze-tools, .kv-tools) [data-act="pause"]`).click();await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',dialog);await onGlass('paused');
    await page.locator(`${dialog} :is(.maze-tools, .kv-tools) [data-act="pause"]`).click();await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',dialog);
    await page.keyboard.press('Escape');await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',dialog);assert(await page.locator(dialog).evaluate(d=>d.open),'Escape pauses first');
    await context.close();
   }
  },
  /* The phone is turned and turned back: the run goes on, the game stays on the screen. Back pauses first and closes only then. */
  async turn(){
   for(const game of ['maze','shooter']){
    const {context,page}=await open(game,{view:'cabinet',viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:engine===chromium}),{dialog,canvas}=GAMES[game];await play(page,game);await settled(page,game,'cabinet');
    const points=()=>page.evaluate(g=>{const x=(g==='maze'?window.MazeGame:window.ShooterGame).game;return [x.score,x.time];},game),state=()=>page.locator(dialog).getAttribute('data-state');let [score0,time0]=await points();
    for(const [width,height] of [[844,390],[390,844]]){
     await page.setViewportSize({width,height});await page.waitForTimeout(900);const [points1,time1]=await points(),box=await page.locator(canvas).boundingBox();console.log(`${game} turned to ${width}x${height}: ${await view(page,game)}, ${await state()}, canvas ${[box.x,box.y,box.width,box.height].map(Math.round)}`);
     assert(points1>=score0&&time1>=time0,`${game}: turning keeps the run (${score0}, ${time0} -> ${points1}, ${time1})`);[score0,time0]=[points1,time1];assert(box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`${game}: all of the game is on the turned screen`);await page.screenshot({path:`${out}/${game}-turned-${width}.png`});
     if(await state()==='paused'){await page.keyboard.press('Escape');await page.waitForTimeout(300);}
    }
    assert.equal(await view(page,game),'cabinet',`${game}: upright again, in the machine again`);
    if(await state()!=='playing'){await page.locator(`${dialog} [data-act="resume"]:visible`).first().click();await page.waitForTimeout(300);}
    await page.evaluate(()=>history.back());await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',dialog,{timeout:5000});assert(await page.locator(dialog).evaluate(d=>d.open),`${game}: Back pauses first`);
    await page.locator(`${dialog} :is(.maze-tools, .kv-tools) [data-act="close"]`).click();await page.waitForFunction(d=>!document.querySelector(d).open,dialog,{timeout:5000});await context.close();
   }
  },
  /* The same seed and the same keys give the same run in both views: the clock is held, and every picture is a hair over two whole steps of the game later, so the moment Start is pressed makes no difference. */
  async same(){
   for(const game of ['maze','shooter']){
    const runs=[];for(const way of ['cabinet','standard']){
     const {context,page}=await open(game,{view:way});await page.addInitScript(([g,dialog])=>{
      const start=1e9;let now=0,frames=0,hold=false;const real=window.requestAnimationFrame.bind(window),plain=performance.now.bind(performance);
      window.holdClock=()=>{hold=true;now=1e6;};performance.now=()=>hold?now:plain();Date.now=()=>1700000000000;window.requestAnimationFrame=f=>real(t=>f(hold?now:t));
      const keys={maze:['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'],shooter:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']}[g];let last='';
      const send=(type,key)=>(document.activeElement||document.body).dispatchEvent(new KeyboardEvent(type,{key,bubbles:true,cancelable:true}));
      window.runs={trace:[]};const beat=()=>{real(beat);if(hold)now+=1000/60+.0002;const d=document.querySelector(dialog);if(!d||d.dataset.state!=='playing')return;const x=(g==='maze'?window.MazeGame:window.ShooterGame).game;if(!x)return;
       if(runs.trace.length>=60)return;frames++;if(frames%37===1){if(last)send('keyup',last);last=keys[(frames/37|0)*7%4];send('keydown',last);}if(frames%15===0){const p=x.ship||x.pac;runs.trace.push([frames,x.score,x.lives,+x.time.toFixed(4),p&&+(p.x??p.t??0).toFixed?.(3)]);}};real(beat);
     },[game,GAMES[game].dialog]);
     await page.reload();await page.waitForFunction(()=>window.MazeGame&&window.Arcade&&window.ArcadeView);await page.locator('#play-game').evaluate(b=>b.click());await page.locator(GAMES[game].dialog).waitFor({state:'visible'});await settled(page,game,way);await page.evaluate(()=>holdClock());await GAMES[game].start(page);await page.waitForFunction(()=>window.runs.trace.length>=60,null,{timeout:60000});assert.equal(await view(page,game),way);runs.push(await page.evaluate(()=>window.runs.trace));await context.close();
    }
    assert(runs[0].at(-1)[1]>0,`${game}: something happened in the run`);assert.deepEqual(runs[0],runs[1],`${game}: the same run in both views`);console.log(`${game}: 900 pictures, ${runs[0].at(-1)[1]} points in both views`);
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
   for(const game of ['maze','shooter']){const {context,page}=await open(game,{view:'cabinet',block:/play\.avif/});await play(page,game);await page.waitForTimeout(900);assert.equal(await view(page,game),'standard','without its picture the game goes on as always');assert.equal(await page.locator(GAMES[game].dialog).getAttribute('data-state'),'playing');await context.close();}
  },
  /* The machine throws: as it is built, or in the middle of a run. The game goes on in the plain window with the same run and score. */
  async fallback(){
   for(const game of ['maze','shooter']){
    const {dialog,canvas}=GAMES[game],gone=async(page,why)=>{assert.equal(await view(page,game),'standard',`${game}, ${why}: the standard view`);assert.equal(await page.locator(`${dialog} :is([data-view-choice], [data-view-switch], [data-act="view"]):visible`).count(),0,`${game}, ${why}: no choice that cannot be kept`);
     const box=await page.locator(canvas).boundingBox(),size=page.viewportSize();assert(box.height>size.height*.5&&box.x>=-1&&box.y>=-1&&box.x+box.width<=size.width+1&&box.y+box.height<=size.height+1,`${game}, ${why}: the game is large and on the screen (${Object.values(box).map(Math.round)})`);assert.equal(await page.locator(`${dialog} .arcade-booth:visible`).count(),0);await page.screenshot({path:`${out}/${game}-fallback-${why}.png`});};
    // As it is built.
    let {context,page}=await open(game,{view:'cabinet',setup:()=>{const after=Element.prototype.after;Element.prototype.after=function(...all){if(all[0]?.className==='arcade-booth')throw new Error('forced');return after.apply(this,all);};}});
    await play(page,game);await page.waitForTimeout(700);await gone(page,'start');await context.close();
    // As the picture is opened.
    ({context,page}=await open(game,{view:'cabinet',setup:()=>{HTMLImageElement.prototype.decode=()=>Promise.reject(new Error('forced'));}}));
    await play(page,game);await page.waitForTimeout(700);await gone(page,'picture');await context.close();
    // In the middle of a run.
    ({context,page}=await open(game,{view:'cabinet'}));await play(page,game);await settled(page,game,'cabinet');await page.waitForTimeout(1500);
    await page.keyboard.press('p');await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',dialog);await page.waitForTimeout(400);const before=await score(page,game);
    await page.locator(dialog).evaluate(d=>{const set=d.style.setProperty.bind(d.style);d.style.setProperty=(name,value)=>{if(/^--(glass|menu)-/.test(name))throw new Error('forced');set(name,value);}; /* only the machine's own */});await page.setViewportSize({width:1366,height:820});await settled(page,game,'standard');
    assert.equal(await score(page,game),before,`${game}: the same run and score`);await gone(page,'run');
    await page.keyboard.press('p');await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',dialog);await page.waitForFunction(([g,t])=>(g==='maze'?window.MazeGame:window.ShooterGame).game.time>t,[game,JSON.parse(before)[2]],{timeout:8000}); // the run goes on
    await context.close();
   }
  },
  /* Sound in the machine: it starts with the first tap, the sound button silences it, and a hidden page is silent. The level is read where the game hands
     its sound to the speakers, so the browser itself may stay muted. */
  async sound(){
   const tapped=()=>{const connect=AudioNode.prototype.connect,taps=new Map();AudioNode.prototype.connect=function(to,...rest){if(!(to instanceof AudioDestinationNode)||to.context instanceof OfflineAudioContext)return connect.call(this,to,...rest);
     let tap=taps.get(to.context);if(!tap){tap=to.context.createAnalyser();tap.fftSize=2048;connect.call(tap,to);taps.set(to.context,tap);}connect.call(this,tap,...rest);return to;};
    window.heard=async ms=>{let peak=0;const data=new Float32Array(2048),end=performance.now()+ms;while(performance.now()<end){for(const [context,tap] of taps)if(context.state==='running'){tap.getFloatTimeDomainData(data);for(const v of data)peak=Math.max(peak,Math.abs(v));}await new Promise(r=>setTimeout(r,30));}return {peak,states:[...taps.keys()].map(c=>c.state)};};};
   for(const game of ['maze','shooter']){
    const {context,page}=await open(game,{view:'cabinet',viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:engine===chromium,setup:tapped}),{dialog}=GAMES[game],hear=ms=>page.evaluate(ms=>heard(ms),ms),state=want=>page.waitForFunction(([d,w])=>document.querySelector(d)?.dataset.state===w,[dialog,want]),panel=act=>page.locator(`${dialog} :is(.maze-tools, .kv-tools) [data-act="${act}"]`);
    assert.equal((await hear(100)).peak,0,`${game}: nothing sounds before the first tap`);
    await page.locator('#play-game').tap();await state(game==='maze'?'screen':'title');await settled(page,game,'cabinet');await page.locator(game==='maze'?'.maze-screens [data-act="play"]':'.kv-screen [data-act="play"]').tap();await state('playing');
    const on=await hear(5000);assert(on.peak>.001&&on.states.includes('running'),`${game}: sound after the tap (${JSON.stringify(on)})`);
    // The sound button: on the panel in Kaleidovoid, in the pause menu in aMAZEment.
    if(game==='shooter')await panel('mute').tap();else{await panel('pause').tap();await state('paused');await page.locator(`${dialog} [data-act="sound"]:visible`).tap();await page.locator(`${dialog} [data-act="resume"]:visible`).first().tap();await state('playing');}
    await page.waitForTimeout(500);const muted=await hear(2500);assert(muted.peak<.0005,`${game}: silent when the sound button says so (${muted.peak})`);
    if(game==='shooter')await panel('mute').tap();else{await panel('pause').tap();await state('paused');await page.locator(`${dialog} [data-act="sound"]:visible`).tap();await page.locator(`${dialog} [data-act="resume"]:visible`).first().tap();await state('playing');}
    const again=await hear(5000);assert(again.peak>.001,`${game}: and back again (${again.peak})`);
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));});
    await page.waitForTimeout(1500);const hidden=await hear(1500);assert(hidden.peak<.0005&&!hidden.states.includes('running'),`${game}: a hidden page is silent (${JSON.stringify(hidden)})`);
    console.log(`${game} sound: peak ${on.peak.toFixed(3)}, muted ${muted.peak.toFixed(4)}, again ${again.peak.toFixed(3)}, hidden ${hidden.states}`);await context.close();
   }
  },
  async quiet(){
   const {context,page}=await open('maze',{reducedMotion:'reduce',setup:()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});}});await menu(page,'maze');await page.locator('.maze-dialog [data-view-choice="cabinet"]').click();await settled(page,'maze','cabinet');await GAMES.maze.start(page);await settled(page,'maze','cabinet');
   assert.equal(await page.locator('.maze-panel').evaluate(p=>getComputedStyle(p).animationName),'none','no camera move');await page.keyboard.press('p');await page.waitForTimeout(300);await page.locator('.maze-dialog [data-act="view"]').click();await settled(page,'maze','standard');await context.close();
  }
 };
 try{
  if(part&&!parts[part])throw new Error(`No part called ${part}`);
  for(const [name,run] of Object.entries(parts))if(!part||part===name){await run();console.log(`ok ${name}`);}
  assert.deepEqual(errors,[]);console.log('PASS: both views');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

/*
 * The seizure warning in front of both games, and how calm the page's own previews are before anybody has read it.
 * Serve the site, then: node tests/arcade-warning.browser.cjs   PART=warning|sizes|calm|preview|legacy runs one part, SECONDS=120 films the previews longer.
 * The previews are measured like maze-flash.browser.cjs does it: stepped, 60 pictures a second, with the meter of shooter-flash.browser.cjs.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,out=process.env.SCREENSHOT_DIR||'/tmp/arcade-warning';fs.mkdirSync(out,{recursive:true});
const source=fs.readFileSync(path.join(__dirname,'shooter-flash.browser.cjs'),'utf8'),start=source.indexOf('function meterSource()'),meter=source.slice(start,source.indexOf('\n}\n',start)+2);
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit.launch():chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']})),errors=[];
 const open=async(game,options={},file='index.html',setup)=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.addInitScript(g=>{localStorage.setItem('arcadeGame',g);localStorage.setItem('mazeMuted','true');},game);if(setup)await page.addInitScript(setup);
  await page.goto(new URL(file,root).href);if(file==='index.html'){await page.locator('#play-game').scrollIntoViewIfNeeded();if(game==='shooter')await page.waitForSelector('.arcade-screen[data-state="ready"]');else await page.waitForFunction(()=>window.createMazeScreens&&window.createMazeFinaleView);}
  return {context,page};
 };
 const SAY={maze:/blinking lights, moving patterns and moving backgrounds/,shooter:/flashing lights, fast patterns and moving backgrounds/},BOX={maze:'.maze-dialog',shooter:'.kv-dialog'},OTHER={maze:'shooter',shooter:'maze'};
 const up=page=>page.locator('.arcade-warning').evaluateAll(all=>all.some(d=>d.open)),shown=page=>page.waitForSelector('.arcade-warning[open]'),playing=(page,game)=>page.waitForSelector(BOX[game]+'[open]'),none=(page,game)=>page.locator(BOX[game]+'[open]').count().then(n=>assert.equal(n,0,'the game has not opened'));
 const focus=page=>page.evaluate(()=>document.activeElement.dataset.warning||document.activeElement.id),settle=page=>page.waitForTimeout(450); // a double tap counts once
 const calmer=(page,game)=>page.evaluate(g=>ArcadeWarning.motion(g).matches,game),leave=(page,game)=>page.evaluate(b=>document.querySelector(b).close(),BOX[game]);
 const back=async page=>{await page.keyboard.press('Escape');await page.waitForFunction(()=>!document.querySelector('.arcade-warning').open);}; // WebKit closes a moment after the key
 const part=async(name,run)=>{if(!only||only===name){await run();console.log('ok',name);}};
 try{
  await part('warning',async()=>{
   for(const game of ['maze','shooter']){
    // Keyboard: the heading first, a held key chooses nothing, Escape leads back, nothing closes by itself.
    const {context,page}=await open(game);await page.locator('#play-game').focus();await page.keyboard.press('Enter');await shown(page);assert.equal(await focus(page),'arcade-warning-title');await none(page,game);
    if(game==='maze')assert.equal(await page.locator('#pacman-maze').getAttribute('data-running'),'false','the preview rests behind it');
    const text=await page.locator('#arcade-warning-text').innerText();assert.match(text,SAY[game]);assert.match(text,/photosensitive epilepsy, including people who have never had a seizure before\./);assert.match(text,/Stop playing at once and see a doctor if you feel dizzy, your vision changes, or your eyes or muscles twitch\./);assert.match(text,/Do not play if flashing lights have ever given you a seizure\./);assert.match(text,/Calmer picture lowers the risk but does not remove it\./);assert.doesNotMatch(text,/\bsafe\b/i);
    const dialog=page.getByRole('dialog',{name:'Seizure warning'});assert.equal(await dialog.count(),1);assert.equal(await dialog.getAttribute('aria-describedby'),'arcade-warning-text');assert.equal(await dialog.getByRole('button').count(),2);
    const still=await page.screenshot();await page.waitForTimeout(2500);assert((await page.screenshot()).equals(still),'a still picture, and no clock');
    await page.keyboard.press('ArrowRight');assert.equal(await focus(page),'go');await page.keyboard.press('ArrowRight');assert.equal(await focus(page),'calm');await page.locator('#arcade-warning-title').focus();
    if(process.env.BROWSER!=='webkit'){await page.keyboard.press('Tab');assert.equal(await focus(page),'go');await page.keyboard.press('Tab');assert.equal(await focus(page),'calm');} // Safari leaves buttons out of Tab until it is told otherwise
    await back(page);await none(page,game);assert.equal(await focus(page),'play-game');
    await page.keyboard.press('Enter');await shown(page);await page.evaluate(()=>{document.querySelector('.arcade-warning').close();});await page.waitForTimeout(100);await none(page,game); // closed by the browser: Play still asks again
    await page.keyboard.press('Enter');await shown(page);await page.locator('[data-warning="go"]').focus();assert.equal(await page.evaluate(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true}))),false,'a held key is ignored');
    await page.keyboard.press('Enter');await playing(page,game);assert.equal(await up(page),false);
    await leave(page,game);await page.locator('#play-game').click();await playing(page,game);assert.equal(await up(page),false,'once per visit');await leave(page,game);
    // Always there to read again.
    await page.locator('#play-game').click();await page.locator(BOX[game]+' [data-act="more"]').click();
    await page.getByRole('button',{name:'Seizure warning'}).click();assert.equal(await up(page),true);await back(page);assert(await page.locator(BOX[game]).evaluate(d=>d.open),'the game is still open behind it');await context.close();
    // Every other way in: codes, the level map, the game's own functions, and the arrows from one game to the other.
    const code=await open(game,{},'index.html',()=>{localStorage.setItem('arcadeCodes.maze','9-3');localStorage.setItem('arcadeCodes.shooter','10-F');}),q=code.page;
    if(game==='maze'){await q.locator('#maze-levels').click();await shown(q);await none(q,game);await back(q);assert.equal(await focus(q),'maze-levels');await q.evaluate(()=>MazeGame.start());await shown(q);await none(q,game);await back(q);await q.evaluate(()=>MazeGame.levels());}
    else await q.evaluate(()=>ShooterGame.open());
    await shown(q);await none(q,game);await settle(q);await q.locator('[data-warning="go"]').click();await playing(q,game);
    await q.evaluate(([a,b])=>{Arcade.change(a,b,1);},[game,OTHER[game]]);await shown(q);await none(q,OTHER[game]);assert.match(await q.locator('#arcade-warning-text').innerText(),SAY[OTHER[game]],'each game has its own');await code.context.close();
    // The machine's screen is pressed instead of the button.
    const glass=await open(game),g=glass.page;await g.waitForTimeout(600);await g.locator(game==='maze'?'#pacman-maze':'.arcade-screen canvas').click({position:{x:4,y:4},force:true});await shown(g);await none(g,game);await glass.context.close();
   }
  });
  await part('sizes',async()=>{
   for(const game of ['maze','shooter'])for(const [width,height,touch] of [[1440,900],[1024,768],[390,844,true],[390,664,true],[320,568,true],[568,320,true],[844,390,true]])for(const reducedMotion of ['no-preference','reduce']){
    const at=`${game} ${width}x${height} ${reducedMotion}`;let context,page,late=0;
    for(let k=0;k<12;k++){
     ({context,page}=await open(game,{viewport:{width,height},reducedMotion,...(touch&&{hasTouch:true,isMobile:true})}));
     // When the warning came up and when a tap reached it: a tap in the first 400 ms chooses nothing. A slow computer may deliver it later; then the attempt is repeated.
     await page.evaluate(()=>{new MutationObserver(()=>{if(!window.cameUp&&document.querySelector('.arcade-warning[open]'))window.cameUp=performance.now();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});addEventListener('click',()=>{if(window.cameUp)window.tapped=performance.now()-window.cameUp;},true);});
     await page.locator('#play-game')[touch?'tap':'click']();await shown(page);if(!touch)break;
     await page.touchscreen.tap(width/2,height-60);await page.waitForFunction(()=>window.tapped>=0);late=await page.evaluate(()=>window.tapped);if(late<395){assert.equal(await up(page),true,`${at}: a tap after ${Math.round(late)} ms chooses nothing`);break;}
     await context.close();
    }
    assert(late<395,`${at}: no tap arrived in time, the computer is too slow for this test`);
    const r=await page.evaluate(()=>{const d=document.querySelector('.arcade-warning'),box=e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom,b.width,b.height];};return {scroll:d.scrollHeight>d.clientHeight||d.scrollWidth>d.clientWidth,all:[...d.querySelectorAll('h2,p,span:not([hidden]),button')].map(e=>({font:parseFloat(getComputedStyle(e).fontSize),box:box(e)})),buttons:[...d.querySelectorAll('button')].map(box),suggested:d.querySelector('.is-suggested')?.dataset.warning||''};});
    assert.equal(r.scroll,false,`${at}: nothing to scroll`);for(const e of r.all){assert(e.font>=16,`${at}: ${e.font} px`);assert(e.box[0]>=0&&e.box[1]>=0&&e.box[2]<=width&&e.box[3]<=height,`${at}: ${e.box}`);}
    assert.deepEqual(r.buttons[0].slice(4).map(Math.round),r.buttons[1].slice(4).map(Math.round),`${at}: buttons of one size`);assert(r.buttons.every(b=>b[5]>=44));assert.equal(r.suggested,reducedMotion==='reduce'?'calm':'',at);
    await page.screenshot({path:`${out}/${game}-${width}x${height}-${reducedMotion}.png`});await settle(page);await page.locator('[data-warning="go"]')[touch?'tap':'click']();await playing(page,game);await context.close();
   }
   // The second half of a double tap on Play chooses nothing.
   const {context,page}=await open('maze',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});await page.evaluate(()=>{ArcadeWarning.read('maze');});const b=await page.locator('[data-warning="go"]').boundingBox();await back(page);await page.evaluate(()=>{ArcadeWarning.read('maze');});await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);assert.equal(await up(page),true);await settle(page);await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);assert.equal(await up(page),false);await context.close();
  });
  await part('calm',async()=>{
   for(const game of ['maze','shooter']){
    const {context,page}=await open(game),toggle=page.locator(BOX[game]+' [data-act="calm"]');
    await page.locator('#play-game').click();await settle(page);await page.locator('[data-warning="calm"]').click();await playing(page,game);assert.equal(await calmer(page,game),true);assert.equal(await calmer(page,OTHER[game]),false,'for this game only');
    const run=async p=>{await p.locator(game==='shooter'?'.kv-dialog [data-act="play"]':'.maze-screens [data-act="play"]').click();await p.waitForSelector(BOX[game]+'[data-state="playing"]');await p.keyboard.press('p');await p.waitForSelector(BOX[game]+'[data-state="paused"]');};
    await run(page);await page.waitForTimeout(300);await page.screenshot({path:`${out}/pause-${game}.png`});assert.equal(await toggle.textContent(),'Calmer picture on');assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    const lines=()=>page.evaluate(g=>g==='maze'?getComputedStyle(document.querySelector('.maze-stage'),'::after').display:getComputedStyle(document.querySelector('.kv-stage'),'::after').display,game),off=await lines();assert.equal(off,'none');
    await toggle.click();assert.equal(await toggle.textContent(),'Calmer picture off');assert.equal(await calmer(page,game),false);assert.notEqual(await lines(),off,'the CRT lines are back');await toggle.click();assert.equal(await lines(),off);
    await leave(page,game);await page.waitForTimeout(400);assert.equal(await page.locator(game==='maze'?'#pacman-maze':'.arcade-screen canvas').getAttribute('data-running'),'false','the preview rests too');
    // The next visit asks again and suggests what was chosen; Continue takes it back.
    const next=await context.newPage();await next.goto(new URL('index.html',root).href);if(game==='shooter')await next.evaluate(()=>localStorage.setItem('arcadeGame','shooter')).then(()=>next.reload());await next.locator('#play-game').scrollIntoViewIfNeeded();if(game==='shooter')await next.waitForSelector('.arcade-screen[data-state="ready"]');
    await next.locator('#play-game').click();await shown(next);assert.equal(await next.locator('.is-suggested').getAttribute('data-warning'),'calm');await settle(next);await next.locator('[data-warning="go"]').click();await playing(next,game);assert.equal(await calmer(next,game),false);await context.close();
    // What the device asks for stays, whatever is chosen here.
    const calm=await open(game,{reducedMotion:'reduce'}),q=calm.page;await q.locator('#play-game').click();assert.match(await q.locator('#arcade-warning-text').innerText(),/Your device keeps it on/);await settle(q);await q.locator('[data-warning="go"]').click();await playing(q,game);assert.equal(await calmer(q,game),true);
    await run(q);assert(await q.locator(BOX[game]+' [data-act="calm"]').isDisabled());await calm.context.close();
   }
   // Blocked storage: the warning still comes, once, and nothing on the page throws. Nothing is remembered, so the page opens its first game, Kaleidovoid.
   const {context,page}=await open('shooter',{},'index.html',()=>{for(const name of ['getItem','setItem'])Storage.prototype[name]=()=>{throw new DOMException('blocked','SecurityError');};});
   assert.equal(await page.locator('#primary-color').inputValue().catch(()=>''),'#6c1aff','the page wears its own colors');assert.deepEqual(errors,[]);
   await page.locator('#play-game').click();await shown(page);await settle(page);await page.locator('[data-warning="calm"]').click();await playing(page,'shooter');assert.equal(await calmer(page,'shooter'),true);await leave(page,'shooter');await page.locator('#play-game').click();await playing(page,'shooter');assert.equal(await up(page),false);await context.close();
  });
  await part('legacy',async()=>{
   const {context,page}=await open('maze',{},'legacy/index.html'),running=()=>page.locator('#pacman-maze').getAttribute('data-running');await page.locator('#pacman-maze').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');assert.equal(await page.locator('#play-game').count(),0,'no game starts here, so there is nothing to warn of');
   await page.evaluate(()=>localStorage.setItem('arcadeCalm.maze','on'));await page.reload();await page.locator('#pacman-maze').scrollIntoViewIfNeeded();await page.waitForTimeout(600);assert.equal(await running(),'false','the calmer picture holds here too');await context.close();
  });
  await part('preview',async()=>{
   for(const [game,file] of [['maze','index.html'],['shooter','index.html'],['maze','legacy/index.html']]){
    const {context,page}=await open(game,{},file),name=`${game} preview${file==='index.html'?'':' (legacy)'}`,seconds=+process.env.SECONDS||90,where=game==='maze'?'#pacman-maze':'.arcade-screen canvas';
    await page.evaluate(`(()=>{${meter}\nmeterSource();})()`);await page.locator(where).scrollIntoViewIfNeeded();await page.waitForFunction(w=>document.querySelector(w).dataset.running==='true',where);
    const r=await page.evaluate(async({game,where,seconds})=>{
     const real=setTimeout.bind(window),canvas=document.querySelector(where);let now=performance.now(),jobs=[],id=0;performance.now=()=>now;window.requestAnimationFrame=f=>{jobs.push([++id,f]);return id;};window.cancelAnimationFrame=n=>{jobs=jobs.filter(j=>j[0]!==n);};
     await new Promise(done=>real(done,300)); // the last real picture hands over to the stepped clock
     let W=0,H=0,m,c,before='',changed=0;const worst={general:0,red:0,alone:0,at:0};
     for(let f=0;f<seconds*60;f++){
      now+=1000/60;const todo=jobs;jobs=[];for(const [,job] of todo)job(now);
      if(canvas.width!==W||canvas.height!==H){W=canvas.width;H=canvas.height;c=Object.assign(document.createElement('canvas'),{width:W,height:H}).getContext('2d',{willReadFrequently:true,alpha:false});m=game==='maze'?createMeter(W,H,19,15,4,4,60):createMeter(W,H,10,15,4,3,60);}
      c.drawImage(canvas,0,0);const d=c.getImageData(0,0,W,H).data,[general,red]=m.add(d);if(general.flashes>worst.general){worst.general=general.flashes;worst.at=f/60;}worst.red=Math.max(worst.red,red.flashes);worst.alone=Math.max(worst.alone,general.alone);
      if(f%60===0){let sum=0;for(let i=0;i<d.length;i++)sum=(sum*31+d[i])>>>0;if(String(sum)!==before)changed++;before=String(sum);}
      if(f%240===0)await new Promise(done=>real(done));
     }
     return {...worst,changed,W,H};
    },{game,where,seconds});
    console.log(`${name}: ${r.general} flashes a second${r.general?` (at ${r.at.toFixed(1)} s)`:''}, red ${r.red}, without the area rule up to ${r.alone}; ${seconds} s of ${r.W}x${r.H}, a new picture in ${r.changed} of them`);
    assert(r.changed>seconds*.8,`${name} was moving while it was measured`);assert(r.general<=2&&r.red===0,name);await context.close();
   }
  });
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

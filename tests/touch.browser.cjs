/* Both games under a thumb: drag to fly, swipe to turn. Serve the site, then: node tests/touch.browser.cjs
   BROWSER=webkit uses Safari's engine. Chromium gets real touches through its debugger; Playwright's WebKit has none for
   drags, so there the same pointer events are made in the page. SCREENSHOT_DIR=folder keeps the pictures. */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const fs=require('node:fs');
(async()=>{
 const safari=process.env.BROWSER==='webkit',engine=safari?webkit:chromium;let browser;
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/touch-review',tag=safari?'webkit':'chromium';fs.mkdirSync(out,{recursive:true});
 const errors=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
 // A new browser for every game: Playwright's WebKit drops to a few frames a second after some pages with film in them.
 const open=async(w,h,asked=false)=>{
  await browser?.close();browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:3}),page=await context.newPage();if(!asked)await throughWarning(page);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.goto(new URL('index.html',root).href);
  const cdp=safari?null:await context.newCDPSession(page),down=new Map();
  // type: down, move, up or cancel; every finger has a number.
  const touch=async(type,id,x,y)=>{
   if(type==='up'||type==='cancel')down.delete(id);else down.set(id,{x,y,id});
   if(cdp)return cdp.send('Input.dispatchTouchEvent',{type:{down:'touchStart',move:'touchMove',up:down.size?'touchMove':'touchEnd',cancel:'touchCancel'}[type],touchPoints:type==='cancel'?[]:[...down.values()]});
   await page.evaluate(([type,id,x,y,first])=>{const held=window.__held=window.__held||{},at=type==='down'?held[id]={el:document.elementFromPoint(x,y),x,y}:held[id];if(x!==undefined){at.x=x;at.y=y;}
    const init={pointerId:id,pointerType:'touch',isPrimary:first,clientX:at.x,clientY:at.y,bubbles:true,cancelable:true};
    if(type==='up')at.el.dispatchEvent(new Event('touchend',{bubbles:true,cancelable:true}));
    if(type==='down')at.free=at.el.dispatchEvent(new Event('touchstart',{bubbles:true,cancelable:true}));
    at.el.dispatchEvent(new PointerEvent('pointer'+type,init));},[type,id,x,y,type==='down'&&down.size===1]);
  };
  const line=async(id,from,to,n,ms=16)=>{for(let i=1;i<=n;i++){await touch('move',id,from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n);if(ms)await wait(ms);}};
  return {context,page,touch,line};
 };
 const quiet=page=>page.evaluate(()=>[scrollX,scrollY,visualViewport.scale,String(getSelection())].join());
 const ship=page=>page.evaluate(async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);const g=ShooterGame.game;return {at:document.querySelector('.kv-dialog').dataset.state+' '+g.state,x:g.ship.x,y:g.ship.y,hue:g.ship.hue,shots:g.shots.filter(s=>s.on).length,pixel:parseFloat(document.querySelector('.kv-stage').style.getPropertyValue('--pixel'))};});
 // The game's own picture reaches every edge, and everything that is up lies on the screen.
 const fills=async(page,css,w,h)=>{const all=await page.locator(css).evaluateAll(l=>l.filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect().toJSON()));assert(Math.min(...all.map(b=>b.left))<=.5&&Math.min(...all.map(b=>b.top))<=.5&&Math.max(...all.map(b=>b.right))>=w-.5&&Math.max(...all.map(b=>b.bottom))>=h-.5,'edge to edge '+JSON.stringify(all));};
 const middle=async(page,css)=>{const b=await page.locator(css).boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
 try{
  for(const [w,h,name] of [[390,844,'portrait'],[844,390,'landscape']]){
   {
    const {context,page,touch,line}=await open(w,h);
    await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();
    await page.waitForSelector('.kv-dialog[data-state="title"]');assert.equal(await page.locator('.kv-line').textContent(),'Drag one finger anywhere to fly. The ship fires by itself.');await page.screenshot({path:`${out}/kaleidovoid-title-${name}-${tag}.png`});
    await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForFunction(()=>ShooterGame.game?.state==='play',null,{timeout:45000});
    const still=await quiet(page);await page.waitForSelector('.kv-hint:not([hidden])');assert.equal(await page.locator('.kv-hint').textContent(),'Drag anywhere to fly.');await page.screenshot({path:`${out}/kaleidovoid-${name}-${tag}.png`});
    const calm=()=>page.evaluate(()=>{const g=ShooterGame.game;g.ship.safe=1e9;g.ship.x=90;g.ship.y=200;});
    // Far from the picture: the lowest strip of the screen upright, the right edge on its side.
    const base=h>w?[w/2,h-12]:[w-60,h/2-60];
    await calm();let a=await ship(page);const step=1.15/a.pixel;
    await touch('down',1,...base);await line(1,base,[base[0]-40,base[1]-30],8);await wait(60);let b=await ship(page);
    assert(Math.abs(b.x-(a.x-40*step))<1&&Math.abs(b.y-(a.y-30*step))<1,`${name}: with the finger ${JSON.stringify([a,b])}`);
    await wait(250);let c=await ship(page);assert(Math.abs(c.x-b.x)<.01&&Math.abs(c.y-b.y)<.01,'no drift once the finger stops');
    assert(await page.locator('.kv-hint').evaluate(el=>el.textContent!=='Drag anywhere to fly.'),'the hint is gone');assert.equal(await page.evaluate(()=>localStorage.shooterFlown),'true');
    await page.waitForFunction(()=>ShooterGame.game.shots.some(s=>s.on),null,{timeout:3000}); // it fires while the finger is down
    // A second finger changes the color, and a third on the glass does not steer.
    await page.evaluate(()=>{ShooterGame.game.begin('3-1');ShooterGame.game.timer=.05;});await page.waitForFunction(()=>ShooterGame.game.state==='play',null,{timeout:45000});await page.waitForSelector('.kv-pad [data-act="shift"]:visible');await calm();a=await ship(page);
    const now=[base[0]-40,base[1]-30];await touch('down',2,...await middle(page,'.kv-pad [data-act="shift"]'));await page.waitForFunction(hue=>ShooterGame.game.ship.hue!==hue,a.hue,{timeout:3000}); // second finger, other color
    await line(1,now,[now[0]+30,now[1]],5);await touch('up',2);await wait(60);b=await ship(page);assert(Math.abs(b.x-a.x-30*step)<1,'and the first still flies');
    await line(1,[now[0]+30,now[1]],[now[0],now[1]],4);b=await ship(page);assert(Math.abs(b.x-a.x)<1,'still flying after it');
    await touch('down',3,w/2,h/2);await line(3,[w/2,h/2],[w/2+60,h/2],4);await wait(40);assert(Math.abs((await ship(page)).x-b.x)<.01,'only one finger flies');
    await touch('up',3);await touch('cancel',1);
    await wait(40);b=await ship(page);
    await touch('down',4,...base);await wait(40);assert(Math.abs((await ship(page)).x-b.x)<.01,'a new finger does not make it jump');
    // Finger to ship: from the event to the first frame that shows it.
    await calm();const late=page.evaluate(()=>new Promise(done=>{const all=[];let last=0;addEventListener('pointermove',e=>{if(!ShooterGame.game)return;const x=ShooterGame.game.ship.x,t=performance.now();const look=()=>{if(!ShooterGame.game)return;if(ShooterGame.game.ship.x!==x){all.push(performance.now()-t);if(all.length===10)done(all);}else if(performance.now()-t<500)requestAnimationFrame(look);};requestAnimationFrame(look);},true);setTimeout(()=>done(all),8000);}));
    for(let i=1;i<=14;i++){await touch('move',4,base[0]+(i%2?-12:12),base[1]);await wait(70);}
    const ms=(await late).sort((p,q)=>p-q);console.log(`${tag} ${name}: finger to ship ${ms[ms.length>>1].toFixed(1)} ms in the middle, ${ms.at(-1).toFixed(1)} at most`);assert(ms.length>=5&&ms[ms.length>>1]<50);
    // A flick across the whole stage arrives at the edge within a few frames, and turns back at once.
    await calm();await line(4,base,[base[0]-160,base[1]],2,0);await wait(80);assert((await ship(page)).x<=a.x-60,'a flick is followed all the way');
    assert.equal(await quiet(page),still,'the page did not move, zoom or select');if(safari)assert.equal(await page.evaluate(()=>window.__held[4].free),false,'Safari may not start its own gesture');
    await touch('up',4);
    // Pause under a second thumb, while the first finger flies. The menu has the sound and Close.
    await touch('down',5,...base);await wait(30);await touch('down',6,...await middle(page,'.kv-tools [data-act="pause"]'));await wait(40);await touch('up',6);await touch('up',5);await page.waitForSelector('.kv-dialog[data-state="paused"]');
    const muted=()=>page.locator('.kv-tools [data-act="mute"]').getAttribute('aria-pressed'),was=await muted();await page.locator('.kv-tools [data-act="mute"]').tap();assert.notEqual(await muted(),was);assert(await page.locator('.kv-tools [data-act="close"]').isVisible());await page.screenshot({path:`${out}/kaleidovoid-paused-${name}-${tag}.png`});
    // The back gesture pauses, and leaves only from the pause.
    await page.locator('[data-act="resume"]').tap();await page.waitForSelector('.kv-dialog[data-state="playing"]');await fills(page,'.kv-stage canvas, .kv-around',w,h);
    await page.evaluate(()=>history.back());await page.waitForSelector('.kv-dialog[data-state="paused"]');await page.evaluate(()=>history.back());await page.waitForFunction(()=>!document.querySelector('.kv-dialog').open);
    await wait(150);assert.equal(await page.evaluate(()=>history.state?.arcade),undefined,'nothing stays in the history');assert(!/viewport-fit/.test(await page.locator('meta[name=viewport]').getAttribute('content')));
    await context.close();
   }
   {
    const {context,page,touch,line}=await open(w,h);
    await page.evaluate(()=>{const core=window.PacmanCore,make=core.createGame;window.__turns=[];core.createGame=(...a)=>{const g=make(...a),turn=g.turn;g.turn=d=>{window.__turns.push(d);window.__at=performance.now();turn(d);};return window.__maze=g;};});
    await page.locator('#play-game').scrollIntoViewIfNeeded();await page.locator('#play-game').tap();await page.locator('.maze-screens [data-act="play"]').tap();await page.waitForSelector('.maze-swipe:not([hidden])');const still=await quiet(page);await page.waitForFunction(()=>document.querySelector('.maze-ready').hidden);
    await page.screenshot({path:`${out}/amazement-${name}-${tag}.png`});
    const turns=()=>page.evaluate(()=>window.__turns.splice(0).join('')),free=()=>page.evaluate(()=>{const g=window.__maze;g.lives=9;});await free();
    const base=h>w?[60,h-70]:[w-60,h-16];await turns(); // beside the pad, or under it
    // Taps, also shaky ones, and slow small moves turn nothing. Up, left, down, right are 0, 1, 2, 3.
    await touch('down',1,...base);await touch('up',1);await touch('down',1,200,250);await line(1,[200,250],[205,254],2);await touch('up',1);assert.equal(await turns(),'','a tap never steers');
    // One finger, a whole round, starting outside the maze.
    let at=[...base],line4=[[-40,0],[0,-40],[40,0],[0,-40],[-40,0]];await touch('down',2,...at);for(const [x,y] of line4){await line(2,at,[at[0]+x,at[1]+y],5);at=[at[0]+x,at[1]+y];}await touch('up',2);
    assert.equal((await turns()).replace(/(.)\1+/g,'$1'),'10301','corner after corner without lifting');
    assert(await page.locator('.maze-swipe').isHidden());assert.equal(await page.evaluate(()=>localStorage.mazeSwiped),'true');
    // Short, fast flicks; one that leaves the stage; one that is cancelled.
    for(const [x,y,want] of [[18,0,'3'],[-18,0,'1'],[0,18,'2'],[0,-18,'0']]){await touch('down',3,...[w/2,h/2]);await touch('move',3,w/2+x,h/2+y);await touch('up',3);assert.equal(await turns(),want,`flick ${[x,y]}`);}
    const s=await page.locator('.maze-stage').boundingBox();await touch('down',4,s.x+30,s.y+20);await line(4,[s.x+30,s.y+20],[s.x+30,1],4);assert.match(await turns(),/^0+$/);await line(4,[s.x+30,1],[s.x+90,1],4);assert.match(await turns(),/^3+$/,'still steering outside the stage');await touch('cancel',4);
    await touch('down',5,...base);await wait(20);assert.equal(await turns(),'');await touch('up',5);
    // A turn asked for early waits for its corner.
    const early=await page.evaluate(()=>{const g=window.__maze;return [0,1,2,3].filter(d=>g.pac.d!==d&&(d+2)%4!==g.pac.d&&g.maze.next[g.pac.t*4+d]<0)[0];});
    if(early!==undefined){const [x,y]=[[0,-20],[-20,0],[0,20],[20,0]][early];await touch('down',6,w/2,h/2);await touch('move',6,w/2+x,h/2+y);await touch('up',6);assert.equal(await page.evaluate(()=>window.__maze.pac.want),early,'remembered');}
    await turns();const late=page.evaluate(()=>new Promise(done=>{const all=[];let t=0;addEventListener('pointermove',()=>{t=performance.now();const n=window.__turns.length;queueMicrotask(()=>0);setTimeout(()=>{if(window.__turns.length>n)all.push(window.__at-t);},0);},true);setTimeout(()=>done(all),1500);}));
    for(let i=0;i<8;i++){await touch('down',7,w/2,h/2);await touch('move',7,w/2+(i%2?-20:20),h/2);await touch('up',7);await wait(60);}
    const ms=(await late).sort((p,q)=>p-q);console.log(`${tag} ${name}: finger to turn ${ms.at(-1).toFixed(1)} ms at most, of ${ms.length}`);assert(ms.length>3&&ms.at(-1)<16);
    // The maze has the screen; the pad waits in the pause menu, and stays once it is asked for.
    await fills(page,'.maze-stage canvas, .maze-around',w,h);assert(await page.locator('.maze-pad').isHidden());const large=await page.locator('.maze-stage canvas').boundingBox();if(h>w)assert(large.width>=w*.85,`the maze fills the width: ${large.width}`);
    assert.equal(await quiet(page),still,'the page did not move, zoom or select');
    await page.evaluate(()=>history.back());await page.waitForSelector('.maze-dialog[data-state="paused"]');await page.screenshot({path:`${out}/amazement-paused-${name}-${tag}.png`});
    await page.locator('.maze-overlay [data-act="pad"]').tap();await page.locator('.maze-overlay [data-act="resume"]').tap();await wait(150);assert(await page.locator('.maze-pad').isVisible());await page.screenshot({path:`${out}/amazement-pad-${name}-${tag}.png`});
    const [up,foot]=[await page.locator('[data-dir="0"]').boundingBox(),await page.locator('[data-dir="2"]').boundingBox()],board=await page.locator('.maze-stage canvas').boundingBox();assert(foot.y+foot.height-up.y<=110,'a small pad');assert(h>w?board.y+board.height<=up.y:board.x+board.width<=(await page.locator('[data-dir="1"]').boundingBox()).x,'beside the maze, not on it');
    await turns();await page.evaluate(()=>{const g=window.__maze;g.pac.p=0;});await page.locator('[data-dir="1"]').tap();assert.match(await turns(),/1/);
    await page.reload();await page.locator('#play-game').scrollIntoViewIfNeeded();await page.locator('#play-game').tap();await page.locator('.maze-screens [data-act="play"]').tap();await page.waitForSelector('.maze-dialog[data-state="playing"]');await wait(100);assert(await page.locator('.maze-pad').isVisible(),'remembered');assert(await page.locator('.maze-swipe').isHidden());
    await context.close();
   }
  }
  // The back gesture closes the seizure warning: before a game it leads back to the page, over a game it leads back to the game.
  for(const game of ['maze','shooter']){
   const {context,page}=await open(390,664,true),up=yes=>page.waitForFunction(yes=>!!document.querySelector('.arcade-warning[open]')===yes,yes),back=()=>page.evaluate(()=>history.back()),mark=()=>page.evaluate(()=>!!history.state?.arcade),box={maze:'.maze-dialog',shooter:'.kv-dialog'}[game],here=page.url();
   await page.locator('.maze-card').scrollIntoViewIfNeeded();if(game==='shooter'){await page.locator('.arcade-bar .is-next').tap();await page.waitForSelector('.arcade-screen[data-state="ready"]');}
   for(let i=0;i<2;i++){await page.locator('#play-game').tap();await up(true);await back();await up(false);await wait(200);assert.equal(page.url(),here);assert.equal(await page.locator(`${box}[open]`).count(),0,'no game behind it');assert.equal(await mark(),false,'nothing stays in the history');}
   await page.locator('#play-game').tap();await up(true);await wait(450);await page.locator('[data-warning="go"]').tap();await page.waitForSelector(`${box}[open]`);await wait(200);assert.equal(await mark(),true,'the game has the gesture now');
   if(game==='shooter'){
    await page.locator('.kv-screen [data-act="more"]').tap();await page.locator('.kv-screen [data-act="warning"]').tap();await up(true);await back();await up(false);await page.waitForSelector('.kv-dialog[open][data-state="more"]');await wait(100);assert.equal(await mark(),true);
    await back();await page.waitForSelector('.kv-dialog[open][data-state="title"]');
   }else{await page.locator('.maze-screens [data-act="play"]').tap();await page.waitForSelector('.maze-dialog[data-state="playing"]');await back();await page.waitForSelector('.maze-dialog[data-state="paused"]');}
   // One more back asks before the game closes, back again keeps it open, as often as it is done; only Exit closes it.
   for(let i=0;i<2;i++){await back();await page.waitForSelector('.arcade-leave[open]');await wait(200);assert.equal(await mark(),true);assert.equal(await page.locator(`${box}[open]`).count(),1);await back();await up(false);await wait(200);assert.equal(page.url(),here);assert.equal(await page.locator(`${box}[open]`).count(),1,'still in the game');assert.equal(await mark(),true,'the game has the gesture again');}
   await back();await page.waitForSelector('.arcade-leave[open]');await wait(450);await page.locator('.arcade-leave [data-leave="go"]').tap(); // a double tap on Close does not count as Exit
   await page.waitForFunction(box=>!document.querySelector(box).open,box);await wait(200);assert.equal(page.url(),here);assert.equal(await mark(),false);await context.close();
  }
  assert.deepEqual(errors,[]);console.log(`PASS (${tag})`);
 }finally{await browser?.close();}
})().catch(error=>{console.error(error);process.exit(1);});

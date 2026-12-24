/*
 * Worlds 7 to 9 of the maze in a real page. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/maze-dream.browser.cjs
 *   PART=boss|touch|still|end runs one part, BROWSER=webkit uses Safari's engine, SHOTS=folder keeps the pictures.
 * The last boss is beaten here with real input only: no key, then the Pause button and its phone, then Backspace, Enter, taps.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});

(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,browser=await engine.launch(),errors=[];
 const open=async(options={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.goto(new URL('index.html',root).href);
  await page.evaluate(()=>{localStorage.setItem('mazeMuted','true');localStorage.setItem('arcadeCodes.maze','9-3');const make=PacmanCore.createGame;PacmanCore.createGame=options=>{const game=make(options);if(!options.pilot)window.run=game;return game;};});
  await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.addMazeDreamSound&&window.createMazeFinaleView);
  return {context,page};
 };
 const shot=(page,name)=>shots?page.screenshot({path:`${shots}/${name}.png`}):null;
 const practise=async(page,id)=>{await page.locator('#maze-levels').click();await page.locator(`[data-level="${id}"]`).focus();await page.getByRole('button',{name:'Start',exact:true}).click();await page.waitForFunction(()=>window.run?.state==='play');};
 const phase=(page,n)=>page.waitForFunction(n=>window.run.finale.phase===n,n,{timeout:40000});
 const boards=page=>page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/maze.*(score|board|best|initial)/i.test(k)).sort()));
 const part=async(name,run)=>{if(only&&only!==name)return;await run();console.log('PASS',name);};

 /* Calls everybody through the Pause screen. press(locator) is a click or a tap. */
 const callAll=async(page,press,name)=>{
  for(let n=1;n<=6;n++){
   await page.waitForFunction(n=>window.run.finale.calls===n-1&&window.run.finale.arriving<=0,n,{timeout:20000});
   if(n===1){await page.waitForFunction(()=>window.run.finale.lives<1,null,{timeout:60000});assert.equal(await page.evaluate(()=>window.run.lives),3,'its counter is a lie');await page.waitForTimeout(300);await shot(page,`9-3-alone-${name}`);assert(await page.locator('[data-act="pause"]').evaluate(el=>el.classList.contains('is-ringing')),'the Pause button is the clue');}
   await press(page.locator('[data-act="pause"]'));const call=page.locator('[data-act="call"]');await call.waitFor();
   if(n===1)await shot(page,`9-3-phone-${name}`);
   await press(call);assert.equal(await page.evaluate(()=>window.run.finale.calls),n);
   if(n===1||n===6)await shot(page,`9-3-answer${n}-${name}`);
   await press(page.locator('[data-act="resume"]'));
  }
 };

 try{
  await part('boss',async()=>{
   const {context,page}=await open();await practise(page,'9-3');const before=await boards(page);
   await page.keyboard.press('ArrowRight');await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>window.run.finale.pieces),0);await shot(page,'9-3-hello-1440');
   await phase(page,2); // nothing pressed: it forgets you are there
   await callAll(page,l=>l.click(),'1440');await phase(page,3);
   const eraser=page.locator('[data-erase]');await eraser.waitFor();assert(await eraser.evaluate(el=>el===document.activeElement),'Erase has the focus');
   await page.waitForFunction(()=>window.run.finale.ink.reduce((a,b)=>a+b)>=8);await shot(page,'9-3-name-1440');
   await page.keyboard.press('p');assert.equal(await page.locator('.maze-dialog').getAttribute('data-state'),'paused');await page.keyboard.press('p');
   for(let k=0;await page.evaluate(()=>window.run.finale.known>0);k++){assert(k<400);await page.keyboard.press(k%3?'Backspace':'Enter');await page.waitForTimeout(90);}
   await shot(page,'9-3-nameless-1440');
   await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='cleared',null,{timeout:15000});
   assert.equal(await boards(page),before,'it never touches a stored score');assert(!(await page.evaluate(()=>JSON.stringify(localStorage))).includes('999'),'nor leaves one');
   await context.close();
  });

  await part('touch',async()=>{
   const {context,page}=await open({viewport:{width:390,height:844},hasTouch:true});await practise(page,'9-3');await phase(page,2);
   await callAll(page,l=>l.tap(),'390');await phase(page,3);await page.locator('[data-erase]').waitFor();
   for(const box of await page.locator('.maze-naming button').evaluateAll(all=>all.map(b=>b.getBoundingClientRect().toJSON())))assert(box.width>=44&&box.height>=44&&box.left>=0&&box.right<=390);
   await page.waitForFunction(()=>window.run.finale.ink.reduce((a,b)=>a+b)>=8);await shot(page,'9-3-name-390');
   for(let k=0;await page.evaluate(()=>window.run.finale.known>0);k++){assert(k<400);await page.locator(k%4?'[data-erase]':'[data-slot="0"]').tap({timeout:3000}).catch(()=>{});await page.waitForTimeout(70);}
   await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='cleared',null,{timeout:15000});await context.close();
  });

  // Reduced motion: the picture stands still unless the game itself moves, and every new stage can be played.
  await part('still',async()=>{
   const {context,page}=await open({reducedMotion:'reduce'}),frame=()=>page.evaluate(()=>{const c=document.querySelector('.maze-stage canvas').getContext('2d').getImageData(0,0,270,160).data;const old=window.kept||c;window.kept=c;let n=0;for(let i=0;i<c.length;i+=4)if(c[i]!==old[i]||c[i+1]!==old[i+1]||c[i+2]!==old[i+2])n++;return n/(c.length/4);});
   for(const id of ['7-1','8-2','9-1']){
    await practise(page,id);await page.evaluate(()=>{window.run.pilot=PacmanCore.createPilot(window.run.maze);});await page.waitForFunction(()=>window.run.score>40||window.run.deaths);await shot(page,`${id}-still`);
    // Nobody moves: then nothing may.
    await page.evaluate(()=>{window.run.step=()=>{};});await page.waitForTimeout(700);await frame();for(let k=0;k<4;k++){await page.waitForTimeout(170);const moved=await frame();assert(moved<.02,`${id} holds still but for feet and eyes: ${moved}`);}
    await page.locator('[data-act="close"]').click();
   }
   await practise(page,'9-3');await page.waitForTimeout(1200);await shot(page,'9-3-still');await context.close();
  });

  // After 6-3 it only seems to be over. After 9-3 it is, with the real score and initials; one more level is there for whoever wants it.
  await part('end',async()=>{
   const {context,page}=await open(),state=()=>page.locator('.maze-dialog').getAttribute('data-state');
   await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await page.waitForFunction(()=>window.run?.state==='play');
   const win=()=>page.evaluate(()=>{const g=window.run;window.run=null;if(g.finale){g.finale.phase=3;g.boss.hp=1;g.finale.known=0;g.finale.gone=3;return;}if(g.boss){while(g.boss.hp>0)g.hurtBoss(g.ghosts.find(x=>x.kind.boss));return;}const last=[...g.maze.pellets.keys()].find(t=>g.maze.pellets[t]===1&&g.maze.pellets[t+1]===1&&g.maze.next[(t+1)*4+1]===t);g.pellets.fill(0);g.pellets[last]=1;g.left=1;g.ghosts.forEach(x=>{x.state='house';x.wait=1e9;});Object.assign(g.pac,{t:last+1,d:PacmanCore.LEFT,want:PacmanCore.LEFT,p:0});});
   for(let i=0;i<27;i++){
    await page.waitForFunction(()=>window.run?.state==='play'&&window.run.time>.2&&document.querySelector('.maze-dialog').dataset.state==='playing',null,{timeout:20000});await win();
    if(i%3<2)continue;
    await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='scene',null,{timeout:15000});
    if(i===17){const told=page.waitForFunction(()=>/not yet/.test(document.querySelector('.maze-title-card').textContent),null,{timeout:14000});for(const s of [2,6.4,8,9.4,11])await page.waitForTimeout(s===2?2000:s===6.4?4400:1500).then(()=>shot(page,`end-false-${s}-1440`));await told;await page.waitForFunction(()=>window.run?.state==='play'&&window.run.stage.id==='7-1',null,{timeout:12000});continue;}
    if(i===20||i===23){await page.waitForTimeout(3000);await shot(page,`scene-${(i+1)/3}-1440`);}
    if(i===26){await page.waitForTimeout(5500);await shot(page,'end-true-1-1440');await page.waitForTimeout(4000);await shot(page,'end-true-2-1440');await page.waitForTimeout(3700);await shot(page,'end-true-3-1440');}
    await page.keyboard.press('Enter');
   }
   await page.waitForFunction(()=>document.querySelector('.maze-dialog').dataset.state==='over');await page.waitForTimeout(300);await shot(page,'end-result-1440');
   const kept=await page.evaluate(()=>JSON.parse(localStorage.getItem('mazeProgress')));assert.equal(kept.cleared.length,27);for(const prize of ['end','bosses','home'])assert(kept.achievements.includes(prize),prize);
   const board=await page.evaluate(()=>Object.entries(localStorage).filter(([k])=>/score|board/i.test(k)).map(e=>e.join('=')).join('\n'));assert(!board.includes('999999999'));
   const more=page.locator('[data-act="next"]');assert.equal(await more.textContent(),'One more?');await more.click();await page.waitForFunction(()=>window.run?.stage?.id==='256'||document.querySelector('[data-hud="level"]').textContent==='00');assert.equal(await state(),'playing');
   const rows=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('arcadeScores.maze'))?.rows.map(r=>r.level)||[]);assert.deepEqual(await rows(),[],'one run, one row: it waits for level 256');
   await page.locator('[data-act="close"]').click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('arcadeScores.maze'))?.rows.length>0,null,{timeout:5000});assert.deepEqual(await rows(),['9-3'],'leaving early keeps the score of the real end');
   await context.close();
  });
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

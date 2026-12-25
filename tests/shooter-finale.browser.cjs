/*
 * Behind the glass in a real page: the level select, the files that are fetched late, and all four phases. Serve the site, then:
 * SITE_URL=http://127.0.0.1:8796/ node tests/shooter-finale.browser.cjs   PART=runs one part, BROWSER=webkit uses Safari's engine, SHOTS=folder keeps the pictures.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,shots=process.env.SHOTS,PHASES=['x2','xl','xg','xs','x3'];
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[];
 const open=async(options={},{lose,slow}={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage(),net={lose:!!lose,asked:[]};await throughWarning(page);page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',async r=>{const url=r.request().url();net.asked.push(url);if(net.lose&&/shooter-x2-void-acts/.test(url))return r.abort();if(slow&&/shooter-(x2-(?!skies)|host)/.test(url)){await new Promise(done=>setTimeout(done,slow));}return /^(data|blob):/.test(url)||new URL(url).origin===new URL(root).origin?r.continue():r.abort();});
  await page.goto(new URL('index.html',root).href);await page.evaluate(()=>localStorage.setItem('mazeMuted','true'));
  await page.locator('.maze-card').scrollIntoViewIfNeeded();const next=page.locator('.arcade-bar .is-next');
  if(options.hasTouch)await next.tap();else await next.click();await page.waitForSelector('.arcade-screen[data-state="ready"]');
  if(options.hasTouch)await page.locator('#play-game').tap();else await page.locator('#play-game').click();
  await page.waitForSelector('.kv-dialog[data-state="title"]');const map=page.locator('.kv-screen [data-act="map"]');if(options.hasTouch)await map.tap();else await map.click();await page.waitForSelector('.kv-dialog[data-state="map"]');
  return {context,page,net};
 };
 const state=page=>page.locator('.kv-dialog').getAttribute('data-state'),said=page=>page.locator('.kv-pick').innerText(),stage=page=>page.evaluate(()=>ShooterGame.game?.stage.id);
 const flying=async(page,id)=>{await page.waitForFunction(id=>document.querySelector('.kv-dialog').dataset.state==='playing'&&ShooterGame.game?.stage.id===id,id);const t=await page.evaluate(()=>ShooterGame.game.time);await page.waitForFunction(t=>ShooterGame.game.time>t+.3,t);};
 const toMap=async page=>{await page.keyboard.press('Escape');await page.locator('.kv-screen [data-act="leave"]').click();await page.waitForSelector('.kv-dialog[data-state="map"]');};
 const code=async(page,text)=>{await page.locator('.arcade-code input').fill(text);await page.locator('.arcade-code button').click();};
 const shot=(page,name)=>shots&&page.screenshot({path:`${shots}/${name}.png`});
 const part=async(name,run)=>{if(!only||only===name){await run();console.log('ok',name);}};
 try{
  await part('mouse',async()=>{
   const {context,page,net}=await open(),stop=id=>page.locator(`.kv-stop[data-value="${id}"]`);
   await stop('1-3').hover();await page.waitForFunction(()=>document.querySelector('.kv-stop[data-value="1-3"]').hasAttribute('data-chosen'));assert.match(await said(page),/1-3/);await page.waitForTimeout(900);assert.equal(await state(page),'map','pointing only chooses');
   await stop('1-1').focus();await page.locator('[data-act="from"]').click();await flying(page,'1-1');await toMap(page);
   await stop('1-2').click();await flying(page,'1-2');await toMap(page);
   await code(page,await page.evaluate(()=>ArcadeCodes.create({game:'shooter',levels:[]}).code('4-1')));const lock=page.locator('.kv-lock').first(),shut=await lock.getAttribute('data-stage');
   await lock.click();assert.match(await said(page),/is locked\. Type its code/);await page.waitForTimeout(200);assert.equal(await state(page),'map');await shot(page,`locked-${shut}`);
   assert(!net.asked.some(u=>/shooter-x2-void/.test(u)),'the last place is not loaded with the game');await context.close();
  });
  await part('keyboard',async()=>{
   const {context,page}=await open(),at=id=>page.evaluate(id=>document.querySelector(`.kv-stop[data-value="${id}"]`).focus(),id);
   await at('1-2');assert.match(await said(page),/1-2/);assert.equal(await state(page),'map','the keys choose, Enter starts');
   await page.keyboard.press('Enter');await flying(page,'1-2');await toMap(page);
   await at('1-3');assert.match(await said(page),/1-3/);await page.locator('[data-act="from"]').focus();await page.keyboard.press('Enter');await flying(page,'1-3');await context.close();
  });
  await part('touch',async()=>{
   const {context,page}=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3}),stop=id=>page.locator(`.kv-stop[data-value="${id}"]`);
   await stop('1-2').tap();assert.match(await said(page),/1-2/);await page.waitForTimeout(900);assert.equal(await state(page),'map','one tap only selects');
   await page.locator('[data-act="from"]').tap();await flying(page,'1-2');await page.locator('.kv-dialog [data-act="pause"]').first().tap();await page.locator('.kv-screen [data-act="leave"]').tap();
   await page.waitForTimeout(700);await stop('1-3').tap();await stop('1-3').tap();await flying(page,'1-3');await context.close();
  });
  await part('phases',async()=>{
   const {context,page}=await open(),stop=id=>page.locator(`.kv-stop[data-value="${id}"]`);assert.equal(await stop('x2').count(),0,'said to nobody');
   await code(page,'paper tube');assert.match(await page.locator('.arcade-code').innerText(),/Behind the Glass is open/i);for(const id of PHASES)assert.equal(await stop(id).count(),1,id);await shot(page,'map');
   for(const id of PHASES){await stop(id).focus();assert.match(await said(page),/: (Kaleidovoid|Uncle Static|Everybody|Somebody asleep|Void)$/);await shot(page,`chosen-${id}`);await page.locator('[data-act="from"]').click();await flying(page,id);await page.waitForTimeout(3500);await shot(page,`play-${id}`);assert.equal(await stage(page),id);await toMap(page);}
   await context.close();
  });
  await part('first',async()=>{ // each of the four as the very first thing after loading, when none of the late files is there; also when they come slowly
   for(const slow of [0,1500])for(const id of PHASES){
    const {context,page,net}=await open({},{slow}),late=()=>net.asked.filter(u=>/shooter-x2-(bosses|void-acts)/.test(u)).length;await code(page,'papertube');assert.equal(late(),0,'nothing of it is there yet');
    await page.locator(`.kv-stop[data-value="${id}"]`).click();if(await state(page)==='map'&&!/^Loading /.test(await said(page)))await page.locator('[data-act="from"]').click();
    if(slow){assert.match(await said(page),/^Loading /,id);assert.equal(await state(page),'map');}
    await page.waitForFunction(()=>document.querySelector('.kv-dialog').dataset.state==='playing'||/could not/.test(document.querySelector('.kv-pick')?.textContent));assert.equal(await state(page),'playing',`${id} starts${slow?' on a slow line':''}`);await flying(page,id);assert(late()>1);await context.close();
   }
  });
  await part('failure',async()=>{
   const {context,page,net}=await open({},{lose:true});await code(page,'papertube');await page.locator('[data-act="from"]').click();
   await page.waitForFunction(()=>/could not be loaded/.test(document.querySelector('.kv-pick').textContent));assert.equal(await state(page),'map');assert.equal(await page.locator('[data-act="from"]').innerText(),'Start');await shot(page,'failed');
   net.lose=false;await page.waitForTimeout(3200);await page.locator('[data-act="from"]').click();await flying(page,'x2');await context.close();
  });
  await part('marks',async()=>{
   const {context,page}=await open();await code(page,'papertube');await page.locator('.kv-stop[data-value="xg"]').click();await flying(page,'xg');
   await page.waitForFunction(()=>ShooterGame.game.checkpoint);await page.evaluate(()=>{ShooterGame.game.score=0;ShooterGame.game.lives=0;ShooterGame.game.state='over';});await page.waitForSelector('.kv-dialog[data-state="over"]');await shot(page,'mark');
   assert.match(await page.locator('.kv-screen').innerText(),/Continue from your last mark in All/i);await page.locator('[data-act="continue"]').click();await flying(page,'xg');assert(await page.evaluate(()=>ShooterGame.game.lives)>0);await toMap(page);
   await page.locator('.kv-stop[data-value="x3"]').click();await flying(page,'x3');await page.evaluate(()=>{ShooterGame.game.outcome='free';ShooterGame.game.state='ending';});
   await page.waitForSelector('.kv-dialog[data-state="ending"]');assert.match(await page.locator('.kv-screen').innerText(),/Nobody is missing/i);await shot(page,'ending');await context.close();
  });
  await part('wall',async()=>{ // what was broken stays broken for whoever continues
   const {context,page}=await open();await code(page,'papertube');await page.locator('[data-act="from"]').click();await flying(page,'x2');
   await page.evaluate(()=>{const g=ShooterGame.game;g.score=0;g.checkpoint={id:'x2',part:0,score:0,danced:0,wall:2};g.lives=0;g.state='over';});await page.waitForSelector('.kv-dialog[data-state="over"]');
   assert.match(await page.locator('.kv-screen').innerText(),/stays broken/i);await page.locator('[data-act="continue"]').click();await flying(page,'x2');await page.waitForFunction(()=>ShooterGame.game.boss.wake?.solved===2);await context.close();
  });
  await part('run',async()=>{ // a counted run on Abyss goes on from the last stage, waits for the files, and ends where Void does
   const {context,page,net}=await open();await page.locator('[data-act="title"]').click();await page.evaluate(()=>localStorage.removeItem('shooterMet'));
   await page.locator('.kv-screen [data-act="modes"]').click();await page.locator('.kv-screen button',{hasText:/abyss/i}).first().click();await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForSelector('.kv-dialog[data-state="playing"]');
   assert(!net.asked.some(u=>/shooter-x2-void-acts/.test(u)));await page.evaluate(()=>ShooterGame.game.begin('10-F'));await page.waitForFunction(()=>ShooterPacks.ready('x2'));
   await page.evaluate(()=>{const g=ShooterGame.game;g.outcome='kept';g.state='clear';g.timer=0;});await flying(page,'x2');
   await page.evaluate(()=>{const g=ShooterGame.game;g.lives=0;g.state='over';});await page.waitForSelector('.kv-dialog[data-state="over"]');await shot(page,'over-run');
   if(await page.locator('.kv-screen [data-act="end"]').count())await page.locator('.kv-screen [data-act="end"]').click();await page.locator('[data-act="continue"]').click();await flying(page,'x2');assert.equal(await page.evaluate(()=>ShooterGame.game.difficulty),'abyss');
   await page.locator('.kv-dialog [data-act="pause"]').first().click().catch(()=>{});await context.close();
  });
  assert.deepEqual(errors,[]);console.log('all parts fine');
 }catch(error){console.error(error,errors);process.exitCode=1;}finally{await browser.close();}
})();

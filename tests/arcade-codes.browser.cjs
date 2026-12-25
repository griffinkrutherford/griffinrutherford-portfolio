/*
 * Level codes in a real page. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-codes.browser.cjs
 *   PART=maze|shooter|phone runs one part, BROWSER=webkit uses Safari's engine, SHOTS=folder keeps the pictures.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[];
 const shot=(page,name)=>shots&&page.screenshot({path:`${shots}/${name}.png`});
 // A reload cuts off the sounds that are still being fetched. WebKit reports each of them as a page error of the page that is going. Only those, only of that page, and only until the new page is there.
 const leaving=new Set(),CUT=/^\/[\w.:-]+\/audio\/arcade\/[\w/-]+\.mp3\?v=\d+ due to access control checks\.$/;
 const reload=async page=>{const there=frame=>{if(frame===page.mainFrame()){leaving.delete(page);page.off('framenavigated',there);}};leaving.add(page);page.on('framenavigated',there);await page.reload();};
 const open=async(options={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>{if(!(leaving.has(page)&&CUT.test(e.message)))errors.push(e.message);});page.setDefaultTimeout(15000);
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.goto(new URL('index.html',root).href);await page.evaluate(()=>localStorage.setItem('mazeMuted','true'));await ready(page);return {context,page};
 };
 const ready=async page=>{await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.ArcadeCodes);};
 const word=(page,game,id)=>page.evaluate(([game,id])=>ArcadeCodes.create({game,levels:[]}).code(id),[game,id]);
 const enter=async(page,text)=>{await page.locator('.arcade-code input').fill('');await page.locator('.arcade-code input').click();await page.keyboard.type(text);await page.keyboard.press('Enter');};
 const usable=(page,selector,key)=>page.locator(selector).evaluateAll((all,key)=>all.filter(b=>!b.disabled).map(b=>b.dataset[key]),key);
 const part=async(name,run)=>{if(!only||only===name){await run();console.log('ok',name);}};
 try{
  await part('maze',async()=>{
   const {context,page}=await open(),map=()=>page.locator('#maze-levels').click(),state=()=>page.locator('.maze-dialog').getAttribute('data-state');
   await map();assert.deepEqual(await usable(page,'.maze-level','level'),['1-1','1-2','1-3','2-1','2-2','2-3','3-1','3-2','3-3']);assert.equal(await page.locator('.maze-world').count(),4,'three worlds and one question mark');assert.doesNotMatch(await page.locator('.maze-screens').innerHTML(),/Night Shift|Soft Hours|The Hum|4-1/);await shot(page,'maze-locked');
   await enter(page,'wasd mp');assert.match(await page.locator('.arcade-code').innerText(),/opens nothing/i);assert.equal(await state(),'screen','letters in the box are only letters');
   await enter(page,await word(page,'maze','7-2'));const open72=await usable(page,'.maze-level','level');assert.equal(open72.length,20);assert.equal(open72.at(-1),'7-2');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.level),'7-2');await shot(page,'maze-open');
   await page.keyboard.press('Enter');assert.equal(await page.locator('[data-hud="level"]').textContent(),'7-2');await page.keyboard.press('p');
   assert.match(await page.locator('.maze-overlay-text').innerText(),new RegExp(await word(page,'maze','7-2'),'i'),'a run from here shows its codes like any other');
   await reload(page);await ready(page);await map();assert.equal((await usable(page,'.maze-level','level')).length,20,'remembered');
   await enter(page,'256');await page.locator('[data-level="256"]').waitFor();await context.close();
   // A run that starts at the last open level goes on into a locked one and shows its code, which stays locked on the map.
   const two=await open(),p=two.page;await p.evaluate(()=>{const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});
   await p.locator('#maze-levels').click();await p.locator('[data-level="3-3"]').click();await p.waitForFunction(()=>window.run?.state==='play');await p.evaluate(()=>{run.state='won';});
   await p.waitForSelector('.maze-dialog[data-state="scene"]');await p.keyboard.press('Enter');await p.waitForSelector('.maze-dialog[data-level="4-1"][data-state="playing"]');await p.keyboard.press('p');assert.match(await p.locator('.maze-overlay-text').innerText(),new RegExp(await word(p,'maze','4-1'),'i'));
   await p.locator('.maze-overlay [data-act="map"]').click();assert(!(await usable(p,'.maze-level','level')).includes('4-1'),'only the code opens it');await p.locator('.maze-screens [data-act="title"]').click();await p.locator('#maze-title, .maze-screens [data-act="map"]').last().click();
   // A run shows the code on the level's card and on the pause screen.
   await p.locator('.maze-screens [data-act="title"]').click();await p.locator('.maze-screens [data-act="play"]').click();
   for(let i=0;i<9;i++){const id=await p.locator('.maze-dialog').getAttribute('data-level');await p.waitForFunction(()=>window.run?.state==='play');await p.evaluate(()=>{run.state='won';});await p.waitForFunction(id=>{const d=document.querySelector('.maze-dialog');return d.dataset.state==='scene'||d.dataset.level!==id;},id);if(await p.locator('.maze-dialog').getAttribute('data-state')==='scene'){await p.keyboard.press('Enter');await p.waitForFunction(id=>document.querySelector('.maze-dialog').dataset.level!==id,id);}}
   const code=await word(p,'maze','4-1');assert.equal(await p.locator('.maze-dialog').getAttribute('data-level'),'4-1');await p.waitForSelector('.maze-title-card:visible');assert.match(await p.locator('.maze-title-card').innerText(),new RegExp(code,'i'));await shot(p,'maze-card');
   await p.keyboard.press('p');assert.match(await p.locator('.maze-overlay-text').innerText(),new RegExp(code,'i'));await shot(p,'maze-pause');await two.context.close();
  });
  await part('shooter',async()=>{
   const {context,page}=await open(),map=async()=>{await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');await page.locator('[data-act="map"]').click();};
   await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await map();
   const first=await usable(page,'.kv-stop','value');assert.equal(first.length,13);assert.equal(first.at(-1),'3-B');assert.equal(await page.locator('.kv-map li').count(),4,'three skies and one question mark');assert.doesNotMatch(await page.locator('.kv-screen').innerHTML(),/Garden|Room Tone|Before Color|4-1/);await shot(page,'kv-locked');
   await enter(page,'wasd mp');assert.match(await page.locator('.arcade-code').innerText(),/opens nothing/i);assert.equal(await page.evaluate(()=>localStorage.mazeMuted),'true');assert.equal(await page.locator('.kv-dialog').getAttribute('data-state'),'map');
   let inBox=false;for(let i=0;i<30&&!inBox;i++){await page.keyboard.press('Tab');inBox=await page.evaluate(()=>document.activeElement.matches('.arcade-code input'));}assert(inBox,'the box is reached with Tab');
   assert.equal(await page.locator('.kv-stop[data-chosen]').getAttribute('data-value'),'3-B','Tab came past it last');await page.locator('[data-value="3-B"]').click();await page.waitForSelector('.kv-dialog[data-state="playing"]');await page.evaluate(()=>{const g=ShooterGame.game;g.ship.safe=1e9;g.state='clear';g.timer=0;g.boss.on=false;});await page.waitForFunction(()=>ShooterGame.game.stage.id==='4-1');
   const fourth=await word(page,'shooter','4-1');await page.waitForFunction(code=>document.querySelector('.kv-banner').textContent.includes(code),fourth);await page.keyboard.press('p');await page.locator('[data-act="leave"]').click();assert(!(await usable(page,'.kv-stop','value')).includes('4-1'),'only the code opens it');
   await enter(page,await word(page,'shooter','10-F'));assert.equal((await usable(page,'.kv-stop','value')).length,42);assert.equal(await page.locator('.kv-map .is-locked').count(),0,'with everything open nothing is asked');assert.match(await page.locator('.arcade-code').innerText(),/up to 10-F is open/i);await shot(page,'kv-open');
   await page.locator('[data-act="from"]').click();assert.equal(await page.evaluate(()=>ShooterGame.game.stage.id),'10-F');await context.close();
   const two=await open(),p=two.page;await p.locator('.arcade-bar .is-next').click();await p.waitForSelector('.arcade-screen[data-state="ready"]');await p.locator('#play-game').click();await p.locator('[data-act="play"]').click();
   await p.evaluate(()=>{ShooterGame.game.begin('4-1');ShooterGame.game.ship.safe=1e9;});const code=await word(p,'shooter','4-1');
   await p.waitForFunction(code=>document.querySelector('.kv-banner').textContent.includes(code),code);await shot(p,'kv-banner');await p.keyboard.press('p');assert.match(await p.locator('.kv-screen').innerText(),new RegExp(code,'i'));await shot(p,'kv-pause');await two.context.close();
  });
  await part('phone',async()=>{
   for(const [width,height] of [[390,844],[320,568]]){
    const {context,page}=await open({viewport:{width,height},hasTouch:true,isMobile:true});const fits=async()=>{await page.waitForTimeout(500);for(const b of await page.locator('.arcade-code input, .arcade-code button').evaluateAll(all=>all.map(e=>e.getBoundingClientRect().toJSON())))assert(b.left>=0&&b.right<=width&&b.height>=44&&b.width>=44,`${width}: ${JSON.stringify(b)}`);};
    await page.locator('#maze-levels').tap();await fits();await shot(page,`maze-phone-${width}`);
    await page.locator('.arcade-code input').fill(await word(page,'maze','9-3'));await page.locator('.arcade-code button').tap();assert.equal((await usable(page,'.maze-level','level')).length,27);
    await page.getByRole('button',{name:'Start',exact:true}).tap();assert.equal(await page.locator('[data-hud="level"]').textContent(),'9-3');
    await page.locator('.maze-dialog [data-act="pause"]').tap();assert(await page.locator('.maze-dialog [data-act="close"]').isVisible(),'Close is on the pause screen');await page.locator('.maze-dialog [data-act="close"]').tap();await page.waitForFunction(()=>!document.querySelector('.maze-dialog').open);
    await page.locator('.arcade-bar .is-next').first().tap();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').tap();await page.locator('[data-act="map"]').last().tap();await page.waitForSelector('.kv-map');await fits();assert(await page.locator('.kv-screen').evaluate(el=>el.scrollWidth<=el.clientWidth+1),`the map fits ${width}`);await shot(page,`kv-phone-${width}`);
    await page.locator('.arcade-code input').fill(await word(page,'shooter','8-2'));await page.locator('.arcade-code button').tap();assert.equal((await usable(page,'.kv-stop','value')).at(-1),'8-2');await context.close();
   }
  });
  assert.deepEqual(errors,[]);console.log('PASS');
 }catch(e){console.log('FAIL',errors.join(' | '),String(e.stack).slice(0,900));process.exitCode=1;}finally{await browser.close();}
})();

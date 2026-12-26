/*
 * The tube glass over both arcade games: always on, one still layer on whole device pixels. Only the calmer picture and more contrast go without.
 *   SITE_URL=http://127.0.0.1:8000/ node tests/arcade-tube.browser.cjs
 */
const assert=require('node:assert/strict'),{chromium}=require('playwright'),throughWarning=require('./through-warning.cjs');
const site=process.env.SITE_URL||'http://127.0.0.1:8000/';
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const open=async(options={},setup)=>{
  const context=await browser.newContext({viewport:{width:1280,height:800},...options});if(setup)await context.addInitScript(setup);
  const page=await context.newPage(),errors=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site,{waitUntil:'domcontentloaded'});await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.getElementById('pacman-maze')?.width>1&&window.Arcade?.change);
  return {context,page,errors};
 };
 const glass=(page,selector)=>page.evaluate(s=>{
  const box=document.querySelector(s),style=getComputedStyle(box),layer=getComputedStyle(box,'::after'),device=n=>parseFloat(style.getPropertyValue(n)||0)*devicePixelRatio;
  return {shown:layer.display!=='none'&&layer.backgroundImage!=='none',still:layer.animationName==='none',sizes:['--pixel','--lit-rows','--third','--line-top','--line-left'].map(device),blend:layer.mixBlendMode,edge:getComputedStyle(box,'::before').display!=='none',glow:!!box.querySelector('.arcade-glow')&&getComputedStyle(box.querySelector('.arcade-glow')).display!=='none',gray:['--lit','--dark'].map(n=>parseInt(style.getPropertyValue(n).slice(4)))};
 },selector);
 const whole=({sizes},where)=>{for(const n of sizes)assert(Math.abs(n-Math.round(n))<.02,`${where}: whole device pixels, not ${sizes}`);};
 const maze=async page=>{await page.evaluate(()=>window.Arcade.pick('maze'));await page.waitForSelector('.maze-card[data-game="maze"]');await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await page.waitForSelector('.maze-dialog[data-state="playing"]');};
 const shooter=async page=>{await page.evaluate(()=>window.Arcade.pick('shooter'));await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForSelector('.kv-dialog[data-state="playing"]');};
 try{
  for(const deviceScaleFactor of [1,1.25,1.5,2,3])for(const [name,start,box] of [['aMAZEment',maze,'.maze-stage'],['Kaleidovoid',shooter,'.kv-stage']]){
   const {context,page,errors}=await open({deviceScaleFactor});await start(page);
   const seen=await glass(page,box),where=`${name} at ${deviceScaleFactor}`;assert(seen.shown&&seen.still,`${where}: on by default and still`);whole(seen,where);assert(seen.glow&&seen.edge);
   const [dots,lit]=seen.sizes,[high,low]=seen.gray;assert.equal(seen.blend,'overlay');assert(Math.abs((high*lit+low*(dots-lit))/dots-127.5)<1.5,`${where}: the lit rows gain what the dark rows lose, ${seen.gray}`);assert(dots<2||lit<dots&&low<high,`${where}: a dark line in every row`);
   assert.deepEqual(errors,[]);await context.close();
  }
  // In the cabinets the glass lies over the picture too.
  {const {context,page}=await open({deviceScaleFactor:2});
   for(const [id,box] of [['maze','.maze-screen'],['shooter','.kv-tube']]){
    await page.evaluate(id=>window.Arcade.pick(id),id);await page.waitForFunction(b=>document.querySelector(`${b} .arcade-glow`),box,{timeout:60000});
    const [layer,glow,picture]=await page.evaluate(b=>{const e=document.querySelector(b),z=(n,p)=>parseInt(getComputedStyle(n,p).zIndex)||0;return[z(e,'::after'),z(e.querySelector('.arcade-glow')),z(e.querySelector('canvas'))];},box);assert(layer>=picture&&glow>=picture,`${box}: ${layer} and ${glow} over ${picture}`);
   }await context.close();}
  // There is no switch, in either game or on any of their screens, and one that was once switched off no longer counts.
  let context,page;const old=()=>{if(!sessionStorage.getItem('old')){sessionStorage.setItem('old','1');localStorage.setItem('arcadeTube','off');}};
  const lit=async(page,box,where,{edge=true,glow=true}={})=>{const g=await glass(page,box);assert(g.shown&&(g.edge||!edge)&&(g.glow||!glow),`${where}: the glass is on ${JSON.stringify(g)}`);},no=async(page,where)=>assert.equal(await page.locator('[data-act="tube"]').count()+await page.locator('.maze-dialog button,.kv-dialog button').filter({hasText:/CRT/}).count(),0,`${where}: no switch`);
  for(const [name,start,box,preview,more] of [['aMAZEment',maze,'.maze-stage','.maze-screen','.maze-screens'],['Kaleidovoid',shooter,'.kv-stage','.kv-tube','.kv-dialog']])for(const [kind,options] of [['a desktop',{}],['a phone',{viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true}],['less motion',{reducedMotion:'reduce'}]]){
   const where=`${name}, ${kind}`;({context,page}=await open(options,old));
   assert.equal(await page.evaluate(()=>localStorage.getItem('arcadeTube')),null,`${where}: the old choice is forgotten`);
   await page.evaluate(id=>window.Arcade.pick(id),name==='aMAZEment'?'maze':'shooter');await page.waitForFunction(b=>document.querySelector(b)&&document.querySelector(`${b} .arcade-glow`),preview,{timeout:60000});await lit(page,preview,`${where}, on the card`,{edge:false}); // the machine on the card has an edge of its own

   await page.locator('#play-game').click();await page.locator(`${more} [data-act="more"]`).waitFor({state:'attached'});await lit(page,box,`${where}, menu`,{glow:name==='Kaleidovoid'}); // aMAZEment's street has no picture of a game yet that could glow
   await page.locator(`${more} [data-act="more"]`).evaluate(b=>b.click());await page.waitForTimeout(300);await no(page,`${where}, More`);
   if(name==='Kaleidovoid'){await page.locator('.kv-dialog [data-act="help"]').evaluate(b=>b.click());await page.waitForSelector('.kv-dialog[data-state="help"]');await no(page,`${where}, help`);await page.locator('.kv-screen [data-act="title"]').evaluate(b=>b.click());}
   else await page.locator('.maze-screens [data-act="title"]').evaluate(b=>b.click());
   await page.waitForTimeout(300);await page.locator(`${more} [data-act="play"]`).evaluate(b=>b.click());const dialog=box==='.maze-stage'?'.maze-dialog':'.kv-dialog';await page.waitForSelector(`${dialog}[data-state="playing"]`);await lit(page,box,where);
   await page.keyboard.press('p');await page.waitForSelector(`${dialog}[data-state="paused"]`);await no(page,`${where}, Pause`);await lit(page,box,`${where}, Pause`);await context.close();
  }
  // It can be seen on the menus and on the pause menu, not only behind them: the same place with and without the glass is not the same picture.
  const seenOn=async(page,sign,where)=>{
   const b=await page.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8&&r.x>=0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight;}),r=e.getBoundingClientRect();return {x:Math.round(r.x+r.width/2-10),y:Math.round(r.y+r.height/2-6),width:20,height:12};},sign);b.x-=20;b.width=60;b.y-=8;b.height=28;
   const shot=async()=>(await page.screenshot({clip:b})).toString('base64'),on=await shot(),style=await page.addStyleTag({content:'.maze-stage::after,.kv-stage::after{visibility:hidden!important}'}),off=await shot();await style.evaluate(e=>e.remove());
   const share=await page.evaluate(async([a,b])=>{const read=async s=>{const i=new Image();i.src='data:image/png;base64,'+s;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height).data;},p=await read(a),q=await read(b);let n=0,lit=0;for(let i=0;i<p.length;i+=4){if(Math.max(q[i],q[i+1],q[i+2])<48||Math.min(q[i],q[i+1],q[i+2])>240)continue;lit++;if(Math.abs(p[i]-q[i])+Math.abs(p[i+1]-q[i+1])+Math.abs(p[i+2]-q[i+2])>6)n++;}return lit<20?-1:n/lit;},[on,off]);
   assert(share>.6,`${where}: the glass lies over it, ${(share*100).toFixed(0)}% of what is neither black nor white, which the glass leaves alone`);
  };
  for(const [game,dialog] of [['maze','.maze-dialog'],['shooter','.kv-dialog']])for(const [kind,options] of [['a desktop',{}],['a phone',{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}]]){
   ({context,page}=await open(options,()=>localStorage.setItem('arcadeView','full')));await page.evaluate(id=>window.Arcade.pick(id),game);await page.waitForTimeout(500);
   await page.locator('#play-game').click();await page.locator(`${dialog} [data-act="more"]`).first().waitFor({state:'attached'});await page.waitForTimeout(1200);await seenOn(page,`${dialog} [data-act="more"]`,`${game}, ${kind}, menu`);
   await page.locator(`${dialog} [data-act="play"]`).first().evaluate(b=>b.click());await page.waitForSelector(`${dialog}[data-state="playing"]`);await page.keyboard.press('p');await page.waitForSelector(`${dialog}[data-state="paused"]`);await page.waitForTimeout(500);
   await seenOn(page,`${dialog} [data-act="restart"]`,`${game}, ${kind}, Pause`);await context.close();
  }
  // The calmer picture has none, as the seizure warning says: chosen for one game it leaves the other alone.
  const none=async(page,box)=>{const g=await glass(page,box);assert(!g.shown&&!g.edge&&!g.glow,`${box}: no glass`);};
  for(const [game,start,box,dialog] of [['maze',maze,'.maze-stage','.maze-dialog'],['shooter',shooter,'.kv-stage','.kv-dialog']]){
   ({context,page}=await open());await start(page);await page.keyboard.press('p');const calm=page.locator(dialog+' [data-act="calm"]');
   await calm.click();await none(page,box);
   assert.equal(await page.evaluate(g=>ArcadeWarning.motion(g).matches,game==='maze'?'shooter':'maze'),false);
   await calm.click();assert((await glass(page,box)).shown,'back again');await context.close();
  }
  ({context,page}=await open({contrast:'more'}));await maze(page);assert(!(await glass(page,'.maze-stage')).shown,'more contrast switches it off');await context.close();
  ({context,page}=await open({forcedColors:'active'}));await shooter(page);assert(!(await glass(page,'.kv-stage')).shown);await context.close();
  // Storage that refuses.
  ({context,page}=await open({},()=>{Storage.prototype.setItem=Storage.prototype.removeItem=()=>{throw new DOMException('blocked','SecurityError');};}));await maze(page);assert((await glass(page,'.maze-stage')).shown);await context.close();
  console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

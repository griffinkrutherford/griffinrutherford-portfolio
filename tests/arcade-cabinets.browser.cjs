/*
 * The rendered machines on the homepage card. Serve the site, then: node tests/arcade-cabinets.browser.cjs
 * PART=rest|turn|hand|parts|sizes|calm|missing|inside runs one part; without it all of them run.
 */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,part=process.env.PART;
 const browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}:{}),...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/arcade-cabinets-review';fs.mkdirSync(out,{recursive:true});
 const errors=[];
 const open=async({setup,block,...options}={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage(),asked=[];await throughWarning(page);
  page.on('pageerror',e=>{if(!/js\/script\.js/.test(e.stack))errors.push(e.stack||`${e.name}: ${e.message} (no stack) at ${page.url()}`);}); // this one reads the storage unguarded, which has nothing to do with the arcade
  page.on('console',m=>{if(m.type()==='error'&&!/net::ERR_FAILED|Failed to load resource|due to access control|requestStorageAccess/.test(m.text()))errors.push(m.text());});
  await page.route('**/*',r=>{const url=r.request().url();if(/images\/arcade\//.test(url))asked.push(url);if(block?.test(url))return r.fulfill({status:404,body:''});return /^(data|blob):/.test(url)||new URL(url).origin===new URL(root).origin?r.continue():r.abort();});
  if(setup)await page.addInitScript(setup);
  await page.goto(new URL('index.html',root).href);
  return {context,page,asked};
 };
 const middle=page=>page.locator('.maze-card').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
 const near=async page=>{await middle(page);await page.waitForSelector('.arcade-stage.is-ready');await middle(page);};
 const settled=(page,id)=>page.waitForFunction(id=>!document.querySelector('.arcade-stage').dataset.turning&&document.querySelector(`[data-machine="${id}"]`).classList.contains('is-front'),id);
 const box=(page,selector)=>page.locator(selector).evaluate(el=>{const b=el.getBoundingClientRect();return {left:b.left,top:b.top,right:b.right,bottom:b.bottom,width:b.width,height:b.height};});
 const SCREEN={maze:['#pacman-maze',270,160],shooter:['.arcade-screen canvas',180,270]};
 /* The canvas must be whole pixels, on the display's own pixels, and exactly where Blender says the glass is. */
 const pinned=async(page,id,label,between=false)=>{
  const [canvas,w,h]=SCREEN[id];await page.waitForFunction(s=>document.querySelector(s)?.getBoundingClientRect().width>10,canvas);
  const seen=await page.evaluate(([canvas,id])=>{
   const box=el=>{const b=el.getBoundingClientRect();return [b.left,b.top,b.width,b.height];},machine=document.querySelector(`[data-machine="${id}"]`);
   return {canvas:box(document.querySelector(canvas)),front:box(machine.querySelector('.arcade-front')),stage:box(document.querySelector('.arcade-stage')),ratio:devicePixelRatio,plate:box(machine.querySelector('.arcade-plate'))};
  },[canvas,id]);
  const sheet=await page.evaluate(id=>fetch(`images/arcade/${id}/cabinet.json`).then(r=>r.json()),id);
  const scale=seen.canvas[2]*seen.ratio/w,tall=seen.stage[3]>=1000;if(between){assert(scale>.7&&scale<2,`${label}: a size in between, not ${scale}`);const copy=await page.evaluate(id=>{const c=document.querySelector(`[data-machine="${id}"] .arcade-copy`),live=c.parentElement.querySelector('canvas:not(.arcade-copy)'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return {times:c.width/live.width,shown:!c.hidden,smooth:getComputedStyle(c).imageRendering,lit:a.some((v,i)=>i%4<3&&v>90)};},id);assert.deepEqual(copy,{times:Math.ceil(scale-.001),shown:true,smooth:'auto',lit:true},`${label}: a whole copy, made smaller smoothly`);}
  else assert(scale>.98&&Math.abs(scale-Math.round(scale))<.02,`${label}: whole pixels, not ${scale}`);
  if(!between)for(const edge of [0,1]){const at=seen.canvas[edge]*seen.ratio-(edge?seen.stage[1]:seen.stage[0])*seen.ratio;assert(Math.abs(at-Math.round(at))<.05,`${label}: on the display's pixels, not ${at}`);}
  {const at=seen.stage[0]*seen.ratio;assert(Math.abs(at-Math.round(at))<.05,`${label}: the stage starts on one too, not ${at}`);}
  // The picture of the machine gives the size of a metre; the glass must follow from the manifest alone.
  const metre=seen.front[2]/sheet.rest.box[2],glass=[seen.front[0]+(-sheet.screen[0]/2-sheet.rest.box[0])*metre,seen.front[1]+(-sheet.screen[1]/2-sheet.rest.box[1])*metre,sheet.screen[0]*metre,sheet.screen[1]*metre];
  if(tall){const top=seen.front[1],feet=seen.front[1]+(sheet.spots.floor[1]+.12-sheet.rest.box[1])*metre;assert(top>=seen.stage[1]&&feet<=seen.stage[1]+seen.stage[3],`${label}: the whole machine shows, from crown to feet`);}
  glass.forEach((v,i)=>assert(Math.abs(v-seen.canvas[i])<1,`${label}: the game fills the glass (${glass} against ${seen.canvas})`));
  return seen;
 };
 const parts={
  async rest(){
   const {context,page,asked}=await open();
   assert.deepEqual(asked,[],'nothing is fetched while the card is far away');const high=()=>page.locator('.maze-card').evaluate(el=>el.offsetHeight),before=await high();
   await near(page);await settled(page,'maze');assert.equal(await high(),before,'the card keeps its height when the machines arrive');await pinned(page,'maze','aMAZEment');
   const inView=async(w,h)=>{for(const s of ['#play-game','#maze-levels','#pacman-maze'])if(await page.locator(s).isVisible()){const b=await box(page,s);assert(b.top>=0&&b.bottom<=h&&b.left>=0&&b.right<=w,`${s} is in view together with the rest`);}};
   await inView(1440,900);await page.locator('.maze-card').screenshot({path:`${out}/maze.png`});
   // Clicking the glass starts the game; the pictures over it must not be in the way.
   const glass=await box(page,'#pacman-maze');await page.mouse.click(glass.left+6,glass.top+6);assert(await page.locator('.maze-dialog').isVisible(),'the screen starts the game');
   await page.locator('.maze-screens [data-act="play"]').click();await page.waitForSelector('.maze-dialog[data-state="playing"]');await page.keyboard.press('Escape');await page.locator('.maze-dialog [data-act="close"]').first().click();
   assert.equal(await page.locator('.arcade-stage img:not([alt=""])').count(),0,'the pictures are silent for screen readers');
   const folder=path.join(__dirname,'../images/arcade'),size=f=>fs.statSync(path.join(folder,f)).size;
   let first=size('room.webp');for(const id of ['maze','shooter']){const sheet=JSON.parse(fs.readFileSync(path.join(folder,id,'cabinet.json')));first+=size(`${id}/rest.avif`)+size(`${id}/still.webp`);const turn=sheet.turn.reduce((n,s)=>n+(s.yaw?size(`${id}/${s.file}`):0),size(`${id}/machine.bin`));assert(turn<=1.2*1048576,`${id} turns in ${turn} bytes`);}
   assert(first<=350*1024,`the pictures at rest weigh ${first} bytes`);
   await context.close();
  },
  async turn(){
   const {context,page}=await open();await near(page);await page.waitForSelector('.arcade-stage[data-turns="ready"]',{timeout:30000});
   const before=await box(page,'.maze-card');
   const film=await page.evaluate(()=>new Promise(done=>{
    const stage=document.querySelector('.arcade-stage'),plates=[...document.querySelectorAll('.arcade-plate')],times=[],shapes=new Set();let last=0;
    document.querySelector('.arcade-bar .is-next').click();
    const run=now=>{if(last)times.push(now-last);last=now;shapes.add(plates.map(p=>p.style.visibility).join());if(stage.dataset.turning)requestAnimationFrame(run);else done({times,late:times.indexOf(Math.max(...times)),shapes:[...shapes],kind:stage.dataset.turning});};requestAnimationFrame(run);
   }));
   const sorted=[...film.times].sort((a,b)=>a-b);console.log(`turn: ${film.times.length} frames, median ${sorted[sorted.length>>1].toFixed(1)} ms, 95% ${sorted[Math.floor(sorted.length*.95)].toFixed(1)} ms, longest ${sorted.at(-1).toFixed(1)} ms (number ${film.late+1})`);
   assert(film.times.length>20,'the machines move, they do not jump');assert(film.shapes.includes('hidden,hidden'),'both screens are drawn with their machines on the way');assert(sorted[sorted.length>>1]<34);
   await settled(page,'shooter');await page.waitForSelector('.arcade-screen[data-state="ready"]');await pinned(page,'shooter','Kaleidovoid');
   const after=await box(page,'.maze-card');assert(Math.abs(after.height-before.height)<1&&Math.abs(after.top-before.top)<1,'nothing on the page moves');
   await page.waitForFunction(()=>document.querySelector('.arcade-screen canvas').dataset.running==='true');assert.equal(await page.locator('#pacman-maze').getAttribute('data-running'),'false','the machine in the back rests');
   await page.locator('.maze-card').screenshot({path:`${out}/kaleidovoid.png`});
   // Impatient fingers: every press counts and the last one wins.
   await page.evaluate(()=>{const [back,next]=document.querySelectorAll('.arcade-bar .arcade-arrow');next.click();next.click();back.click();});
   await settled(page,'maze');await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');await pinned(page,'maze','after many presses');
   // The machine in the back comes forward when somebody clicks it.
   const stage=await box(page,'.arcade-stage'),metre=await page.locator('[data-machine="maze"]').evaluate(el=>parseFloat(el.style.getPropertyValue('--metre'))),glass=await box(page,'#pacman-maze');
   await page.mouse.click(Math.min(stage.right-20,glass.left+glass.width/2+.85*metre),glass.top+40);await settled(page,'shooter');
   await context.close();
  },
  async hand(){
   const {context,page}=await open();await near(page);await page.waitForSelector('.arcade-stage[data-turns="ready"]',{timeout:30000});
   const glass=await box(page,'#pacman-maze'),x=glass.left+glass.width/2,y=glass.top+glass.height/2,look=async()=>(await page.screenshot({clip:{x:x-60,y:y-60,width:120,height:120}})).toString('base64');
   // The machine follows the hand, a drag is not a click, and afterwards it faces the visitor again, on whole pixels.
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-60,y,{steps:4});await page.waitForTimeout(80);const first=await look();assert(first.length>4000,'the game stays on the glass while the machine turns');assert(await page.locator('.arcade-stage').evaluate(el=>el.classList.contains('is-turned')));
   await page.mouse.move(x-160,y,{steps:4});await page.waitForTimeout(80);assert.notEqual(await look(),first);await page.locator('.maze-card').screenshot({path:`${out}/by-hand.png`});
   await page.mouse.up();assert(!await page.locator('.maze-dialog').isVisible(),'turning does not start the game');
   await page.waitForFunction(()=>!document.querySelector('.arcade-stage').classList.contains('is-turned'),null,{timeout:12000});await pinned(page,'maze','after turning by hand');
   await page.locator('.arcade-turner').click();await page.waitForTimeout(700);await page.locator('.arcade-turner').click();await page.waitForTimeout(900);
   assert.match(await page.locator('.arcade-status').textContent(),/Back of the machine/);
   await page.locator('.maze-card').screenshot({path:`${out}/back.png`});
   // A drag over the machine behind changes the game.
   const metre=await page.locator('[data-machine="maze"]').evaluate(el=>parseFloat(el.style.getPropertyValue('--metre'))),side=x+.85*metre;await page.mouse.move(side,y);await page.mouse.down();await page.mouse.move(side-120,y,{steps:5});await page.mouse.up();await settled(page,'shooter');
   await context.close();
  },
  async parts(){
   const {context,page}=await open();await near(page);await page.waitForSelector('.arcade-stage.has-turner',{timeout:30000});
   const part=name=>page.locator(`[data-machine="maze"] .arcade-touch [data-part="${name}"]`),names=await page.locator('[data-machine="maze"] .arcade-touch button').evaluateAll(all=>all.map(b=>b.getAttribute('aria-label')));
   assert(names.length>=5&&names.every(Boolean),'every part has a name');assert.equal(await page.locator('[data-machine="maze"] .arcade-touch [tabindex="0"]').count(),1,'one stop for the keyboard');
   await part('stick').focus();await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(()=>document.activeElement.dataset.part),'left');
   await part('sign').click();assert.match(await page.locator('.arcade-status').textContent(),/lamp is off/);await page.locator('.maze-card').screenshot({path:`${out}/lamp-off.png`});await part('sign').click();assert.match(await page.locator('.arcade-status').textContent(),/lamp is on/);
   await part('side').click();assert(!await page.locator('.maze-dialog').isVisible());await part('coin').click();await page.locator('.maze-dialog').waitFor({state:'visible',timeout:3000});
   await context.close();
  },
  async sizes(){
   for(const [width,height,deviceScaleFactor] of [[320,640,2],[320,568,2],[360,560,3],[360,640,3],[375,553,2],[375,553,3],[384,700,3.75],[412,780,2.625],[390,844,3],[390,664,3],[430,932,3],[844,390,3],[768,1024,2],[820,1180,2],[1024,768,1],[1280,720,1.5],[1366,768,1],[1440,900,2],[1920,1080,1]]){
    const {context,page}=await open({viewport:{width,height},deviceScaleFactor,...(Math.min(width,height)<800&&deviceScaleFactor>=2?{hasTouch:true}:{})});await near(page);await settled(page,'maze');
    for(const id of ['maze','shooter']){
     if(id==='shooter'){await page.locator('.arcade-bar .is-next').click();await settled(page,id);await page.waitForSelector('.arcade-screen[data-state="ready"]');}
     const seen=await pinned(page,id,`${id} at ${width}x${height}`,[[320,640,2],[320,568,2],[360,640,3],[375,553,2],[384,700,3.75],[390,664,3],[390,844,3],[412,780,2.625],[768,1024,2]].some(([w,h,r])=>w===width&&h===height&&r===deviceScaleFactor));assert(seen.canvas[0]>=seen.stage[0]&&seen.canvas[0]+seen.canvas[2]<=seen.stage[0]+seen.stage[2]&&seen.canvas[1]>=seen.stage[1]&&seen.canvas[1]+seen.canvas[3]<=seen.stage[1]+seen.stage[3],`${id} at ${width}: the whole screen shows`);
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),'no sideways scrolling');
     // The whole machine shows, from the roof to the feet; on phones and tablets on one screen, together with its buttons.
     const sheet=await page.evaluate(id=>fetch(`images/arcade/${id}/cabinet.json`).then(r=>r.json()),id),at=`${id} at ${width}x${height}`,[left,top,wide,high]=seen.canvas,[sx,sy,sw,sh]=seen.stage,metre=wide/sheet.screen[0],x=left+wide/2,y=top+high/2;
     {const [l,t,r,b]=sheet.outline,space=[x+l*metre-sx,y+t*metre-sy,sx+sw-x-r*metre,sy+sh-y-b*metre].map(v=>+v.toFixed(1)),least=width<=900?7.9:0;assert(space.every(v=>v>=least),`${at}: the machine's outline lies inside the picture (left, top, right, bottom: ${space})`);
      if(width<=430)assert(space[0]>=sw*.035&&space[3]>=sh*.035,`${at}: with air on the left and below (${space})`);}
     if(width<=900){await middle(page);await page.waitForTimeout(150);const card=await box(page,'.maze-card'),play=await box(page,'#play-game'),stage=await box(page,'.arcade-stage'),arrow=await box(page,'.arcade-bar .is-next');
      assert(stage.top>=-6&&[play,arrow].every(b=>b.top>=0&&b.bottom<=height),`${at}: the machine, the arrows and Play on one screen (${stage.top} to ${play.bottom})`);if(width!==320)assert(card.height<=height,`${at}: the whole card on one screen, not ${card.height}`);
      if(width<700)for(const s of ['#play-game',...(id==='maze'?['#maze-levels']:[])]){const [wide2,text]=await page.locator(s).evaluate(el=>[el.offsetWidth,el.scrollWidth-el.clientWidth]);assert(wide2>=96&&text<=1,`${at}: ${s} has room for its words (${wide2} wide)`);}
      const menu=Math.min(...await page.locator('.theme-picker-button, .quick-links-button').evaluateAll(all=>all.map(el=>el.getBoundingClientRect().left).filter(v=>v>0)));assert(menu<width&&x+(sheet.spots.sign[0]+.27)*metre<=menu+4,`${at}: the menu buttons leave the sign free`);}
     await page.screenshot({path:`${out}/${id}-${width}x${height}.png`});
    }
    await context.close();
   }
  },
  async finger(){
   // One finger, moved up over the machine, scrolls the page; moved sideways it turns the machine. (Only Chromium can be given a finger that scrolls.)
   if(process.env.BROWSER==='webkit')return;
   const {context,page}=await open({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true});await near(page);await settled(page,'maze');await page.waitForSelector('.arcade-stage[data-turns="ready"]',{timeout:30000});await middle(page);await page.waitForTimeout(400);
   const client=await context.newCDPSession(page),glass=await box(page,'#pacman-maze'),swipe=(xDistance,yDistance)=>client.send('Input.synthesizeScrollGesture',{x:Math.round(glass.left+glass.width/2),y:Math.round(glass.top+glass.height/2),xDistance,yDistance,gestureSourceType:'touch',speed:900,preventFling:true}),from=await page.evaluate(()=>scrollY);
   await page.evaluate(()=>{window.turned=0;new MutationObserver(()=>{if(document.querySelector('.arcade-stage').classList.contains('is-turned'))window.turned++;}).observe(document.querySelector('.arcade-stage'),{attributes:true});});
   await swipe(0,220);await page.waitForTimeout(300);const to=await page.evaluate(()=>scrollY);assert(from-to>120,`the page scrolls under the finger, by ${from-to}`);assert.equal(await page.evaluate(()=>window.turned),0,'and the machine stands still');
   await middle(page);await page.waitForTimeout(300);const still=await page.evaluate(()=>scrollY);await swipe(-120,0);assert(await page.evaluate(()=>window.turned)>0,'sideways it turns');assert.equal(await page.evaluate(()=>scrollY),still);assert(!await page.locator('.maze-dialog').isVisible());await context.close();
  },
  async smooth(){
   // Every side is there before the machine can be turned: nothing arrives during a turn, and no angle is drawn from pictures further apart than two neighbours.
   const watch=()=>{window.seen={gaps:[],adds:0};let made;Object.defineProperty(window,'ArcadeMachine',{configurable:true,get:()=>made,set(real){made={...real,create(canvas){const own=real.create(canvas);if(!own)return own;return {...own,
     add(...a){window.seen.adds++;return own.add(...a);},
     draw(list,at){for(const {machine,yaw,seenAt=yaw} of list){const off=machine.views.filter(v=>v.picture).map(v=>((v.yaw-seenAt)%360+540)%360-180);window.seen.gaps.push(Math.min(...off.filter(v=>v>=0))-Math.max(...off.filter(v=>v<=0)));}return own.draw(list,at);}};}};}});};
   const {context,page}=await open({setup:watch}),fresh=()=>page.evaluate(()=>{window.seen={gaps:[],adds:0};}),check=async label=>{const {gaps,adds}=await page.evaluate(()=>window.seen),wide=gaps.filter(g=>!(g<=15.01)).length;assert(gaps.length>10,`${label}: it moved`);assert.deepEqual({adds,wide},{adds:0,wide:0},`${label}: no picture arrives late or is missing`);};
   await near(page);await page.waitForSelector('.arcade-stage[data-full="maze"]',{timeout:60000});await middle(page);await page.waitForTimeout(300);
   const flick=async()=>{const glass=await box(page,'[data-machine].is-front .arcade-plate'),x=glass.left+glass.width/2,y=glass.top+glass.height/2;for(let n=0;n<3;n++){await page.mouse.move(x+60,y);await page.mouse.down();for(let i=1;i<=8;i++){await page.mouse.move(x+60-i*22,y);await page.waitForTimeout(8);}await page.mouse.up();await page.waitForTimeout(400);}};
   await fresh();await flick();await page.locator('.arcade-turner').click();await page.waitForTimeout(700);await check('aMAZEment turns');
   await page.waitForFunction(()=>!document.querySelector('.arcade-stage').classList.contains('is-turned'),null,{timeout:15000});
   await fresh();await page.locator('.arcade-bar .is-next').click();await settled(page,'shooter');assert.equal(await page.evaluate(()=>window.seen.gaps.filter(g=>!(g<=15.01)).length),0,'changing places: no side is missing');
   // Asked to turn at once, it waits for its last sides and then does.
   await page.locator('.arcade-turner').click();await page.waitForFunction(()=>document.querySelector('.arcade-stage').classList.contains('is-turned'),null,{timeout:20000});assert.equal(await page.locator('.arcade-stage').getAttribute('data-full'),'shooter');
   await fresh();await flick();await check('Kaleidovoid turns');await context.close();
  },
  async calm(){
   const {context,page,asked}=await open({reducedMotion:'reduce',setup:()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});}});
   await near(page);await settled(page,'shooter');await page.locator('.arcade-bar .is-next').click();await settled(page,'maze'); // no storage, so no earlier choice: Kaleidovoid comes first
   await page.evaluate(()=>{const stage=document.querySelector('.arcade-stage');window.phases=[];new MutationObserver(()=>window.phases.push(stage.dataset.turning||'done')).observe(stage,{attributeFilter:['data-turning']});});
   await page.locator('.arcade-bar .is-next').click();await page.waitForFunction(()=>window.phases.includes('done'));assert.deepEqual(await page.evaluate(()=>window.phases),['fade','back','done'],'a plain fade');
   await settled(page,'shooter');await page.waitForSelector('.arcade-screen[data-state="ready"]');await pinned(page,'shooter','without motion');
   
   assert.equal(await page.locator('.arcade-screen canvas').getAttribute('data-running'),'false');await context.close();
  },
  async missing(){
   let {context,page}=await open({block:/images\/arcade\/shooter\/rest/});await middle(page);await page.waitForFunction(()=>!document.querySelector('.has-cabinets'));
   assert.equal(await page.locator('.arcade-stage').count(),0);assert(await page.locator('#pacman-maze').isVisible(),'the plain card is back');
   await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');assert(await page.locator('.kv-marquee').isVisible());assert(!await page.locator('.maze-screen').isVisible());
   await page.waitForFunction(()=>document.querySelector('.arcade-screen canvas').dataset.running==='true');
   await page.locator('.arcade-bar .is-next').click();
   await middle(page); // Playwright scrolls the page itself when the arrow still slides at its fifth try, and the maze rests out of sight
   await page.waitForFunction(()=>document.getElementById('pacman-maze').dataset.running==='true');await context.close();
   // Only the angles are gone: the machines still change places.
   ({context,page}=await open({block:/turn-|machine\.bin/}));await near(page);await page.waitForTimeout(600);
   await page.locator('.arcade-bar .is-next').click();await settled(page,'shooter');await pinned(page,'shooter','without the angles');await context.close();
  },
  async inside(){
   const {context,page}=await open();await near(page);await settled(page,'maze');await page.waitForFunction(()=>window.createMazeScreens);
   await page.locator('#play-game').click();const mini=page.locator('.maze-games .arcade-mini');await mini.waitFor();await page.waitForFunction(()=>document.querySelector('.maze-games .arcade-mini').naturalWidth>0);
   assert.equal(await mini.getAttribute('alt'),'');await page.screenshot({path:`${out}/inside-maze.png`});
   await page.locator('.maze-games .is-next').click();await page.waitForSelector('.kv-dialog[open] .kv-cabinet .arcade-mini');await page.waitForTimeout(500);await page.screenshot({path:`${out}/inside-kaleidovoid.png`});
   for(const [width,height] of [[1440,900],[1024,768],[390,844],[320,640]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(500);
    const seen=await page.evaluate(()=>{const screen=document.querySelector('.kv-screen'),mini=screen.querySelector('.arcade-mini'),tall=screen.scrollHeight,box=el=>el.getBoundingClientRect(),name=box(screen.querySelector('.arcade-name')),[a,b]=[...screen.querySelectorAll('.arcade-arrow')].map(box),m=box(mini);
     mini.style.display='none';const without=screen.scrollHeight;mini.style.display='';return {extra:tall-without,clear:!m.width||m.left>=a.right-1&&m.right<=b.left+1,shown:!!m.width};});
    assert(seen.extra<=1,`${width}: the small machine makes the start screen ${seen.extra} pixels longer`);assert(seen.clear,`${width}: the small machine is clear of the arrows`);if(width===1440){assert(seen.shown);assert(await page.locator('.kv-screen').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'the start screen fits');}
   }
   await context.close();
  }
 };
 try{
  if(part&&!parts[part])throw new Error(`No part called ${part}`);
  for(const [name,run] of Object.entries(parts))if(!part||part===name){await run();console.log(`ok ${name}`);}
  assert.deepEqual(errors,[]);console.log('PASS: the rendered machines');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

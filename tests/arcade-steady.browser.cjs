/*
 * The game keeps time with its music, on the real page: it is as fast with sound as without, no piece changes its speed, and the beat never runs back,
 * whatever stops and starts the sound. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-steady.browser.cjs   PART=speed|ways runs one part.
 */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,SECONDS=+process.env.SECONDS||40;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 const open=async()=>{
  const context=await browser.newContext({viewport:{width:1280,height:860}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>{if(!/js\/script\.js/.test(e.stack))errors.push(e.stack);});
  await page.route('**/*',r=>{const url=r.request().url();return /^(data|blob):/.test(url)||new URL(url).origin===new URL(root).origin?r.continue():r.abort();});
  await page.addInitScript(()=>{
   try{localStorage.setItem('arcadeGame','shooter');sessionStorage.setItem('arcadeWarned.shooter','yes');sessionStorage.setItem('arcadeWarned.maze','yes');}catch(e){}
   let kept;window.loops=[];Object.defineProperty(window,'ArcadeSamples',{configurable:true,get:()=>kept,set(v){kept=v;const make=v.create;v.create=(...a)=>window.samples=make(...a);}});
   const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.loop&&this.buffer.duration>3)loops.push(this);return start.apply(this,a);};
   // Every frame: does the beat of this flight in this world go on, and does what is heard keep its speed?
   const seen=window.seen={back:0,slid:0,far:0,frames:0};let game,world,beat,name,rate,count;
   const look=()=>{requestAnimationFrame(look);const g=window.ShooterGame?.game,m=window.samples?.music.playing;seen.frames++;
    if(g){if(g===game&&g.world===world&&g.beat<beat-1e-9)seen.back++;game=g;world=g.world;beat=g.beat;}
    if(m&&m.name!=='void/last'){if(m.name===name&&loops.length===count&&Math.abs(m.rate/rate-1)>1e-6)seen.slid++;name=m.name;rate=m.rate;count=loops.length;}else name='';};requestAnimationFrame(look);
  });
  await page.goto(new URL('index.html',root).href);await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');
  return {context,page,errors};
 };
 const state=(page,name)=>page.waitForSelector(`.kv-dialog[data-state="${name}"]`),heard=(page,name)=>page.waitForFunction(name=>samples.music.playing?.name===name,name,{timeout:40000});
 const resume=page=>page.locator('.kv-dialog [data-act="resume"]').first().evaluate(b=>b.click());
 const fly=async page=>{await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.evaluate(()=>{const g=ShooterGame.game;g.lives=9;g.begin('2-1');setInterval(()=>{if(ShooterGame.game&&!window.fall)ShooterGame.game.ship.safe=9;},100);});await heard(page,'void/w2');};
 const good=async(page,what)=>{const s=await page.evaluate(()=>({...seen}));console.log(`  ${what}: ${s.frames} frames, beat back ${s.back}, slides ${s.slid}`);assert.equal(s.back,0,`${what}: the beat runs back`);assert.equal(s.slid,0,`${what}: the music slides`);};
 const part=async(name,run)=>{if(only&&only!==name)return;const t=Date.now();await run();console.log(`PASS ${name} ${((Date.now()-t)/1000).toFixed(1)} s`);};
 try{
  await part('speed',async()=>{
   const rate={};for(const how of ['on','off']){
    const {context,page}=await open();await fly(page);if(how==='off')await page.keyboard.press('m');await page.waitForTimeout(1500);
    // The game gives away what is longer than a tenth of a second in one frame, with or without sound: that is taken off the real time.
    const r=await page.evaluate(seconds=>new Promise(done=>requestAnimationFrame(first=>{const g=ShooterGame.game,from=g.time,ear=loops.at(-1).context,heard=ear.currentTime;let last=first,lost=0,beats=0,b=g.beat,w=g.world,due=0;const go=now=>{const d=(now-last)/1000;last=now;lost+=Math.max(0,d-.1);if(g.world===w&&g.beat>=b){beats+=g.beat-b;due+=Math.min(d,.1)*g.bpm/60;}b=g.beat;w=g.world;if(now-first<seconds*1000)requestAnimationFrame(go);else done({real:(now-first)/1000,lost,game:g.time-from,ear:ear.currentTime-heard,beats,due,playing:!!samples.music.playing});};requestAnimationFrame(go);})),SECONDS);
    assert.equal(r.playing,how==='on');rate[how]=r.game/(r.real-r.lost);console.log(`  sound ${how}: ${r.game.toFixed(2)} s of game in ${r.real.toFixed(2)} s, ${r.lost.toFixed(2)} s lost in long frames: ${(rate[how]*100).toFixed(2)} %; ${r.beats.toFixed(1)} beats of ${r.due.toFixed(1)}; the sound card's own clock: ${r.ear.toFixed(2)} s`);await context.close();
   }
   assert(Math.abs(rate.on/rate.off-1)<.01,`${rate.on} with sound, ${rate.off} without`);assert(Math.abs(rate.on-1)<.01);
  });
  await part('ways',async()=>{
   const {context,page,errors}=await open(),same=async what=>{const t=await page.evaluate(async()=>{const at=ShooterGame.game.time;await new Promise(r=>setTimeout(r,1500));return ShooterGame.game.time-at;});assert(t>.7,`${what}: the game goes on, ${t}`);await good(page,what);};
   await heard(page,'void/theme');await page.waitForTimeout(1500);await good(page,'the title, with the game playing itself');
   await fly(page);await same('a flight begins');
   for(let i=0;i<2;i++){await page.keyboard.press('Escape');await state(page,'paused');await page.waitForTimeout(700);await resume(page);await state(page,'playing');await heard(page,'void/w2');await same('Pause');}
   await page.locator('.kv-dialog [data-act="close"]').first().evaluate(b=>{b.click();});
   const asked=await page.waitForSelector('.arcade-leave[open]',{timeout:3000}).catch(()=>null);assert(asked,'closing asks first');await page.waitForTimeout(900);await page.evaluate(()=>document.querySelector('.arcade-leave [data-leave="stay"]').click());await page.waitForTimeout(300);if(await page.locator('.kv-dialog').getAttribute('data-state')==='paused')await resume(page);await state(page,'playing');await heard(page,'void/w2');await same('the question before closing');
   for(let i=0;i<4;i++){await page.keyboard.press('m');await page.waitForTimeout(i%2?300:900);}await heard(page,'void/w2');await same('sound off and on');
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(900);await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(300);if(await page.locator('.kv-dialog').getAttribute('data-state')==='paused')await resume(page);await state(page,'playing');await heard(page,'void/w2');await same('another tab');
   await page.evaluate(()=>{window.fall=true;const g=ShooterGame.game;g.lives=1;g.ship.ships=1;g.ship.safe=0;g.state='over';});await page.waitForFunction(()=>!['playing'].includes(document.querySelector('.kv-dialog').dataset.state),null,{timeout:20000});console.log('  after the last ship:',await page.locator('.kv-dialog').getAttribute('data-state'));await good(page,'game over');await page.waitForTimeout(1500);
   const again=await page.evaluate(()=>{window.fall=false;const b=[...document.querySelectorAll('.kv-dialog [data-act="continue"],.kv-dialog [data-act="again"],.kv-dialog [data-act="retry"],.kv-dialog [data-act="restart"]')].find(b=>!b.hidden);b?.click();return b?.dataset.act||[...document.querySelectorAll('.kv-screen [data-act]')].map(b=>b.dataset.act).join();});console.log('  goes on with:',again);await state(page,'playing');await page.waitForFunction(()=>ShooterGame.game?.state==='play');await heard(page,'void/w2');await same('Continue');
   await page.keyboard.press('Escape');await state(page,'paused');await page.locator('.kv-dialog [data-act="leave"]').first().evaluate(b=>b.click());await page.waitForFunction(()=>['map','title'].includes(document.querySelector('.kv-dialog').dataset.state));if(await page.locator('.kv-dialog').getAttribute('data-state')==='title'){await page.waitForTimeout(400);await page.locator('.kv-dialog [data-act="map"]').first().evaluate(b=>b.click());}await state(page,'map');await heard(page,'void/theme');await page.waitForTimeout(1500);await good(page,'level select');
   assert.deepEqual(errors,[]);await context.close();
  });
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

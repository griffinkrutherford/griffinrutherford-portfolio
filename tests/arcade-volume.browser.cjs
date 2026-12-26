/*
 * The Sound panel of both games on the real page: reached from the first menu and from a pause, with keys, mouse and finger, what is heard while it is
 * moved, that nothing of the music is fetched while it is off, and that a fight finds its beat again. Nothing is heard here: the browser is muted.
 * Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-volume.browser.cjs   PART=panel|keep|heard|fight|preview, GAME=maze|shooter, SIZE=desktop
 */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{loudness}=require('../js/arcade-volume.js');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,GAMES=process.env.GAME?[process.env.GAME]:['maze','shooter'];
const DIALOG={maze:'.maze-dialog',shooter:'.kv-dialog'},PHONE={viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 const open=async(game,{options={},view='standard',before,by=browser}={})=>{
  const context=await by.newContext({viewport:{width:1280,height:800},...options}),page=await context.newPage(),errors=[],music=[];page.on('pageerror',e=>{if(!/js\/script\.js/.test(e.stack))errors.push(e.stack);});
  await page.route('**/*',r=>{const url=r.request().url();if(/audio\/(void|maze)\//.test(url)||/\/(void|maze)\/[^/]+\.(webm|m4a|mp3|ogg|opus)/.test(url))music.push(url);return /^(data|blob):/.test(url)||new URL(url).origin===new URL(root).origin?r.continue():r.abort();});
  await page.addInitScript(([game,view])=>{
   try{localStorage.setItem('arcadeGame',game);localStorage.setItem('arcadeView',view);for(const g of ['maze','shooter'])sessionStorage.setItem(`arcadeWarned.${g}`,'yes');}catch(e){}
   let kept;Object.defineProperty(window,'ArcadeSamples',{configurable:true,get:()=>kept,set(v){kept=v;const make=v.create;v.create=(...a)=>{const made=window.samples=make(...a),play=made.effects.play;window.played=[];made.effects.play=(name,...rest)=>{played.push([name,performance.now()]);return play(name,...rest);};return made;};}});
   // A meter in front of the way out.
   const join=AudioNode.prototype.connect;AudioNode.prototype.connect=function(to,...rest){if(to instanceof AudioDestinationNode&&this.context instanceof AudioContext){const meter=this.context.createAnalyser();meter.fftSize=2048;join.call(this,meter);window.meter=meter;}return join.call(this,to,...rest);};
   window.level=async seconds=>{const data=new Float32Array(2048);let sum=0,n=0;const end=performance.now()+seconds*1000;while(performance.now()<end){meter.getFloatTimeDomainData(data);for(const v of data)sum+=v*v;n+=data.length;await new Promise(r=>setTimeout(r,40));}return 10*Math.log10(sum/n+1e-12);};
  },[game,view]);
  if(before)await page.addInitScript(before);
  await page.goto(new URL('index.html',root).href);await page.locator('.maze-card').scrollIntoViewIfNeeded();if(game==='shooter')await page.waitForSelector('.arcade-screen[data-state="ready"]');else await page.waitForFunction(()=>window.ArcadeVolume&&document.querySelector('.maze-card').dataset.game==='maze');
  await page.locator('#play-game').click();const d=DIALOG[game],press=act=>page.waitForFunction(([d,act])=>{const b=[...document.querySelectorAll(`${d} [data-act="${act}"]`)].find(b=>b.offsetParent);b?.click();return !!b;},[d,act]);
  await page.waitForFunction(d=>[...document.querySelectorAll(`${d} [data-act="more"]`)].some(b=>b.offsetParent),d,{timeout:60000});
  const slider=kind=>page.locator(`${d} [role="slider"][data-value="${kind}"]`),toggle=kind=>page.locator(`${d} [role="switch"][data-value="${kind}"]`),set=kind=>page.evaluate(kind=>({at:ArcadeVolume.at(kind),on:ArcadeVolume.on(kind),gain:ArcadeVolume.gain(kind)}),kind);
  const there=()=>slider('music').waitFor(),pause=async()=>{await press('play');await page.waitForSelector(`${d}[data-state="playing"]`);if(game==='shooter')await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.waitForTimeout(400);await page.keyboard.press('Escape');await page.waitForSelector(`${d}[data-state="paused"]`);await page.waitForTimeout(300);};
  return {context,page,errors,music,d,press,slider,toggle,set,there,pause};
 };
 const part=async(name,run)=>{if(only&&only!==name)return;for(const game of GAMES){const t=Date.now();await run(game);console.log(`PASS ${name} ${game} ${((Date.now()-t)/1000).toFixed(1)} s`);}};
 const near=(a,b,far,what)=>assert(Math.abs(a-b)<=far,`${what}: ${a}, not ${b}`);
 try{
  await part('panel',async game=>{
   for(const [size,options,view] of [['desktop',{},'standard'],['cabinet',{},'cabinet'],['phone',PHONE,'standard'],['phone cabinet',PHONE,'cabinet'],['small phone cabinet',{...PHONE,viewport:{width:320,height:568}},'cabinet'],['phone on its side',{...PHONE,viewport:{width:844,height:390}},'standard'],['tablet',{...PHONE,viewport:{width:820,height:1180}},'standard'],['small phone on its side',{...PHONE,viewport:{width:568,height:320}},'cabinet']]){
    if(process.env.SIZE&&process.env.SIZE!==size)continue;
    const {context,page,errors,d,press,slider,toggle,set,there,pause}=await open(game,{options,view}),where=`${game}, ${size}`;
    for(const from of ['More','Pause']){
     if(from==='More')await press('more');else{await page.keyboard.press('Escape');await page.waitForTimeout(400);await pause();}
     await page.waitForTimeout(250);await press('volume');await there();await page.waitForTimeout(350);
     const low=await page.evaluate(([d,g])=>document.querySelector(`${d} ${g}`).getBoundingClientRect().height,[d,game==='maze'?'.maze-stage':'.kv-stage'])<200; // a glass as low as this has no room for four rows of 44
     // Real controls with a name and a value, large enough, inside the glass and beside one another.
     const boxes=await page.evaluate(d=>[...document.querySelectorAll(`${d} [role="slider"],${d} [role="switch"],${d} [data-act="back"],${d} [data-act="title"]`)].filter(e=>e.offsetParent).map(e=>{const b=e.getBoundingClientRect();return {role:e.getAttribute('role'),name:e.getAttribute('aria-label'),now:e.getAttribute('aria-valuenow'),text:e.getAttribute('aria-valuetext'),checked:e.getAttribute('aria-checked'),x:b.x,y:b.y,w:b.width,h:b.height,top:document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e};}),d);
     assert.deepEqual(boxes.filter(b=>b.role).map(b=>b.name).sort(),['Effects','Effects volume','Music','Music volume'],where);
     for(const b of boxes){assert(b.top,`${where}, ${from}: ${b.name||'Back'} is covered`);assert(b.x>=-1&&b.y>=-1&&b.x+b.w<=page.viewportSize().width+1&&b.y+b.h<=page.viewportSize().height+1,`${where}: ${b.name} is cut off`);if(b.role)assert(b.h>=(low?24:43.9)&&b.w>=43.9,`${where}: ${b.name} is ${b.w} by ${b.h}`);
      for(const o of boxes)if(o!==b)assert(b.x+b.w<=o.x+1||o.x+o.w<=b.x+1||b.y+b.h<=o.y+1||o.y+o.h<=b.y+1,`${where}, ${from}: ${b.name} and ${o.name||'Back'} overlap`);}
     // Keys: the slider that is chosen follows left and right, Enter and Space switch, up and down change between the two.
     assert(await slider('music').evaluate(e=>e===document.activeElement),`${where}: the first slider is chosen`);const first=(await set('music')).at;
     await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');assert.equal((await set('music')).at,first-2,where);assert.equal(await slider('music').getAttribute('aria-valuenow'),String(first-2));assert.equal(await slider('music').getAttribute('aria-valuetext'),`${first-2} of 10`);
     await page.keyboard.press('Enter');assert.deepEqual([(await set('music')).on,await slider('music').getAttribute('aria-valuetext'),await toggle('music').getAttribute('aria-checked')],[false,'Off','false'],where);await page.keyboard.press('Space');assert.deepEqual([(await set('music')).on,(await set('music')).at],[true,first-2]);
     await page.keyboard.press('ArrowDown');assert(await slider('effects').evaluate(e=>e===document.activeElement),`${where}: down leads to the effects`);await page.keyboard.press('Home');assert.equal((await set('effects')).on,false);assert.equal(await slider('effects').getAttribute('aria-valuenow'),'0');await page.keyboard.press('Enter');assert.equal((await set('effects')).at,10,'back where it stood');await page.keyboard.press('ArrowUp');assert(await slider('music').evaluate(e=>e===document.activeElement));
     // A mouse or a finger: anywhere on it, and then along with it, also past its end.
     const b=await slider('music').boundingBox(),room=Number(await slider('music').getAttribute('data-room')),x=n=>b.x+b.width*(room+(1-2*room)*n/10),y=b.y+b.height/2;
     if(options.hasTouch){const cdp=await context.newCDPSession(page),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await touch('touchStart',x(4),y);await page.waitForTimeout(60);assert.equal((await set('music')).at,4,`${where}: a finger`);for(const n of [5,6,7,8]){await touch('touchMove',x(n),y+20);await page.waitForTimeout(40);}assert.equal((await set('music')).at,8,`${where}: drawn along`);await touch('touchEnd');await page.waitForTimeout(150);}
     else{await page.mouse.move(x(4),y);await page.mouse.down();assert.equal((await set('music')).at,4,`${where}: a mouse`);await page.mouse.move(x(6),y+60);assert.equal((await set('music')).at,6);await page.mouse.move(b.x+b.width+80,y);assert.equal((await set('music')).at,10,'past the end');await page.mouse.move(x(8),y);await page.mouse.up();await page.mouse.move(x(2),y);assert.equal((await set('music')).at,8,'let go');}
     if(options.hasTouch)await toggle('effects').tap();else await toggle('effects').click();assert.equal((await set('effects')).on,false,`${where}: the switch`);if(options.hasTouch)await toggle('effects').tap();else await toggle('effects').click();assert.equal((await set('effects')).on,true);
     // One step back, on the entry it came from.
     await page.keyboard.press('Escape');await page.waitForTimeout(350);assert.equal(await page.locator(`${d} [role="slider"]:visible`).count(),0,`${where}: Escape leaves it`);assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'volume',`${where}, ${from}`);
    }
    // P goes on with the game out of the panel.
    await press('volume');await there();await page.keyboard.press('p');await page.waitForSelector(`${d}[data-state="playing"]`);assert.equal(await page.locator(`${d} [role="slider"]:visible`).count(),0);
    assert.deepEqual(errors,[],where);await context.close();console.log(`  ${where}: ok`);
   }
  });
  await part('keep',async game=>{
   const {context,page,errors,press,there,set}=await open(game);await press('more');await press('volume');await there();for(let i=0;i<3;i++)await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await page.keyboard.press('m');
   assert.equal(await page.evaluate(()=>localStorage.getItem('mazeMuted')),'true');assert.deepEqual([(await set('music')).at,(await set('effects')).on],[7,false],'mute leaves both alone');await page.keyboard.press('m');assert.equal(await page.evaluate(()=>localStorage.getItem('mazeMuted')),'false');
   await page.reload();await page.waitForFunction(()=>window.ArcadeVolume);assert.deepEqual([(await set('music')).at,(await set('effects')).on],[7,false],'after a reload');
   const other=game==='maze'?'shooter':'maze';await page.locator('.maze-card').scrollIntoViewIfNeeded();assert.deepEqual(errors,[]);await context.close();
   // Storage that refuses everything; only the test's own choice of the game gets through.
   const blocked=await open(other,{before:()=>{for(const how of ['getItem','setItem','removeItem']){const real=Storage.prototype[how];Storage.prototype[how]=function(key,...rest){if(this===window.localStorage&&key!=='arcadeGame')throw new DOMException('blocked','SecurityError');return real.call(this,key,...rest);};}}});
   await blocked.press('more');await blocked.press('volume');await blocked.there();await blocked.page.keyboard.press('ArrowLeft');assert.equal((await blocked.set('music')).at,9,'without storage it holds for this visit');assert.deepEqual(blocked.errors,[]);await blocked.context.close();
  });
  await part('heard',async game=>{
   const {context,page,errors,press,there,pause,slider}=await open(game);await page.waitForFunction(()=>window.samples?.music.playing,null,{timeout:60000});await page.waitForTimeout(2500);
   await press('more');await press('volume');await there();const effect=game==='maze'?null:'capsule';
   // The music alone, at several steps: measured where it leaves the page.
   await page.evaluate(()=>ArcadeVolume.turn('effects',false));const at={};for(const n of [10,7,4,1]){await page.evaluate(n=>ArcadeVolume.set('music',n),n);await page.waitForTimeout(500);at[n]=await page.evaluate(()=>level(5));}
   console.log(`  ${game}, music at 10, 7, 4, 1: ${[10,7,4,1].map(n=>at[n].toFixed(1)).join(', ')} dB; without the squeeze ${[7,4,1].map(n=>(20*Math.log10(loudness(n))).toFixed(1)).join(', ')} below 10`);
   assert(at[10]>at[7]+1.5&&at[7]>at[4]+4&&at[4]>at[1]+10,JSON.stringify(at));
   await page.evaluate(()=>ArcadeVolume.turn('music',false));await page.waitForTimeout(900);assert(await page.evaluate(()=>!samples.music.playing),'music that is off does not play');assert(await page.evaluate(()=>level(.6))<-100,'silence');
   await page.evaluate(()=>{ArcadeVolume.set('music',10);ArcadeVolume.set('effects',9);});await page.waitForFunction(()=>samples.music.playing,null,{timeout:20000});
   // A pull at the effects gives examples: soon, never more than a few a second, and one at the end.
   await slider('effects').focus();await page.evaluate(()=>{played.length=0;});for(let i=0;i<16;i++){await page.keyboard.press(i%2?'ArrowRight':'ArrowLeft');await page.waitForTimeout(50);}await page.waitForTimeout(600);
   const times=await page.evaluate(()=>played.map(p=>p[1]));assert(times.length>=2&&times.length<=8,`${times.length} examples`);for(let i=1;i<times.length;i++)assert(times[i]-times[i-1]>180,'not too many');if(effect)assert.equal(await page.evaluate(()=>played[0][0]),effect);
   // Paused: asleep until one of them is moved, then the music is heard, softly, until the panel is left.
   await page.keyboard.press('Escape');await page.waitForTimeout(200);await page.keyboard.press('Escape');await page.waitForTimeout(200);await pause();await press('volume');await there();await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>meter.context.state),'suspended','a pause is quiet');
   await page.keyboard.press('ArrowLeft');await page.waitForFunction(()=>meter.context.state==='running'&&samples.music.playing,null,{timeout:40000});await page.waitForTimeout(700);const soft=await page.evaluate(()=>level(2));assert(soft>-60,`heard while paused, ${soft}`);
   await page.keyboard.press('Escape');await page.waitForFunction(()=>meter.context.state==='suspended');await page.keyboard.press('p');await page.waitForFunction(()=>meter.context.state==='running'&&samples.music.playing,null,{timeout:40000});
   assert.deepEqual(errors,[]);await context.close();
  });
  await part('fight',async game=>{
   // Off from the start: nothing of it is fetched, the game keeps time by itself, and on again its beat is right.
   const {context,page,errors,music,d,press}=await open(game,{before:()=>{if(!localStorage.getItem('arcadeVolume'))localStorage.setItem('arcadeVolume','{"music":{"at":10,"on":false}}');}});
   await page.waitForFunction(()=>window.samples);await press('play');await page.waitForSelector(`${d}[data-state="playing"]`);if(game==='shooter'){await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.evaluate(()=>{const g=ShooterGame.game;g.lives=9;g.begin('2-B');setInterval(()=>{if(ShooterGame.game)ShooterGame.game.ship.safe=9;},100);});}
   await page.waitForTimeout(4000);assert.deepEqual(music,[],'no music is fetched while it is off');assert(await page.evaluate(()=>!samples.music.playing));
   if(game==='shooter')await page.evaluate(()=>{window.seen={back:0,far:0,n:0};let was=null,world;const look=()=>{requestAnimationFrame(look);const g=ShooterGame.game,p=samples.music.playing;if(!g)return;if(was!==null&&world===g.world&&g.beat<was-1e-9)seen.back++;was=g.beat;world=g.world;};look();});
   for(let i=0;i<3;i++){await page.evaluate(()=>ArcadeVolume.turn('music',true));await page.waitForFunction(()=>samples.music.playing,null,{timeout:60000});await page.waitForTimeout(1600);
    if(game==='shooter'){const far=await page.evaluate(async()=>{let most=0;for(let i=0;i<40;i++){const g=ShooterGame.game,p=samples.music.pulse;if(p!==null)most=Math.max(most,Math.abs(g.beat-p));await new Promise(r=>setTimeout(r,25));}return most;});console.log(`  beat of the game and of what is heard: at most ${far.toFixed(3)} apart`);assert(far<.35,`${far} beats apart`);}
    await page.evaluate(()=>ArcadeVolume.turn('music',false));await page.waitForTimeout(700);assert(await page.evaluate(()=>!samples.music.playing));}
   assert(music.length>0,'the test sees what is fetched');if(game==='shooter')assert.equal(await page.evaluate(()=>seen.back),0,'the beat never runs back');assert.deepEqual(errors,[]);await context.close();
  });
  await part('preview',async game=>{
   // The machines on the page keep to it too. Their buttons are only there where a machine can be drawn.
   const drawn=await chromium.launch({headless:true,channel:'chromium',args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});try{
   const {context,page}=await open(game,{by:drawn,before:()=>{const make=AudioContext.prototype.createOscillator;window.tones=0;AudioContext.prototype.createOscillator=function(...a){tones++;return make.apply(this,a);};}});await page.evaluate(d=>document.querySelector(d).close(),DIALOG[game]);await page.waitForTimeout(600);
   const middle=()=>page.evaluate(()=>document.querySelector('.maze-card').scrollIntoView({block:'center',behavior:'instant'}));await middle();await page.waitForSelector('.arcade-stage.is-ready',{timeout:60000});await middle();
   await page.locator(`[data-machine="${game}"] .arcade-touch button`).first().waitFor({state:'attached',timeout:60000});
   const poke=()=>page.evaluate(async game=>{const from=tones;for(const b of document.querySelectorAll(`[data-machine="${game}"] .arcade-touch button:not([data-part="coin"])`)){b.click(); /* a coin starts the game */ await new Promise(r=>setTimeout(r,60));}return tones-from;},game);
   const loud=await poke();await page.evaluate(()=>ArcadeVolume.turn('effects',false));const quiet=await poke();console.log(`  noises of the machine: ${loud}, with the effects off ${quiet}`);assert.equal(quiet,0);assert(loud>0,'it makes noises');await context.close();}finally{await drawn.close();}
  });
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

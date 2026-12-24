/*
 * The recorded sound of both games in a real page. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-sound.browser.cjs
 *   PART=shooter|decode|missing|maze runs one part, BROWSER=webkit uses Safari's engine.
 * Every sound source the games start is written down, with the time it was asked for and the time it was due.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART;
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,browser=await engine.launch(engine===chromium?{args:['--autoplay-policy=no-user-gesture-required']}:{}),errors=[];
 const open=async(route)=>{
  const context=await browser.newContext({viewport:{width:1280,height:860}}),page=await context.newPage(),asked=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/audio\/arcade/.test(r.url()))asked.push(r.url().replace(/.*arcade\/|\.mp3.*/g,''));});
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  if(route)await page.route('**/audio/arcade/**',route);
  await page.addInitScript(()=>{
   localStorage.setItem('arcadeCodes.maze','9-3');localStorage.setItem('arcadeCodes.shooter','10-F');
   window.heard={buffers:[],tones:0,gains:[]};const wrap=(proto,name,fn)=>{const was=proto[name];proto[name]=function(...a){fn.call(this,...a);return was.apply(this,a);};};
   wrap(AudioBufferSourceNode.prototype,'start',function(when=0,offset=0,length){heard.buffers.push({at:this.context.currentTime,late:Math.max(0,when-this.context.currentTime),loop:this.loop,span:this.loopEnd-this.loopStart,offset,length,seconds:this.buffer.duration});heard.context=this.context;});
   wrap(OscillatorNode.prototype,'start',()=>{heard.tones++;});
   const make=()=>{const was=ArcadeSamples.create;ArcadeSamples.create=(...a)=>window.samples=was(...a);};let kept;Object.defineProperty(window,'ArcadeSamples',{configurable:true,get:()=>kept,set(v){kept=v;make();}});
  });
  await page.goto(new URL('index.html',root).href);await page.locator('.maze-card').scrollIntoViewIfNeeded();
  return {context,page,asked};
 };
 const part=async(name,run)=>{if(only&&only!==name)return;const t=Date.now();await run();console.log('PASS',name,((Date.now()-t)/1000).toFixed(1),'s');};
 const playing=page=>page.evaluate(()=>samples.music.playing),until=(page,file,ms=15000)=>page.waitForFunction(f=>window.samples?.music.playing?.file===f,file,{timeout:ms});
 const shooter=async page=>{await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');};
 try{
  await part('shooter',async()=>{
   const {context,page,asked}=await open();await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.waitForTimeout(600);assert.deepEqual(asked,[],'nobody pressed Play: nothing is fetched');
   await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');await until(page,'void/theme');assert.match(asked[0],/^fx\//,'effects first');
   await page.locator('.kv-dialog [data-act="play"]').click();await until(page,'void/w1');
   // On the beat: where the tape is against where the game is, right after a frame.
   const drift=()=>page.evaluate(async()=>{await new Promise(requestAnimationFrame);const p=samples.music.playing,own=samples.list.music[p.file],due=ShooterGame.game.beat*60/own.bpm,d=((due-p.place)%own.seconds+own.seconds*1.5)%own.seconds-own.seconds/2;return d*1000;});
   const off=[];await page.waitForTimeout(1500);for(let i=0;i<16;i++){off.push(await drift());await page.waitForTimeout(120);}off.sort((a,b)=>a-b);console.log('  off the beat, ms: median',off[8].toFixed(1),'worst',Math.max(...off.map(Math.abs)).toFixed(1));assert(Math.abs(off[8])<25,`median ${off[8]}`);
   // From the event to the sound, by the sound card's own clock.
   await page.waitForFunction(()=>ShooterGame.game.state==='play');await page.evaluate(()=>{heard.buffers=[];heard.tones=0;});await page.keyboard.down(' ');await page.waitForTimeout(900);await page.keyboard.up(' ');
   const shots=await page.evaluate(()=>heard.buffers.filter(b=>!b.loop));assert(shots.length>3,'shots are recordings');assert(shots.every(b=>b.late<.02),'and start at once');
   const span=await page.evaluate(()=>samples.list.music['void/w1'].seconds);
   // Pause holds the tape, and mute and hidden stop it.
   await page.keyboard.press('p');await page.waitForFunction(()=>heard.context.state==='suspended');const a=(await playing(page)).place;await page.waitForTimeout(300);assert.equal((await playing(page)).place,a,'pause holds the tape');await page.keyboard.press('p');await page.waitForFunction(()=>heard.context.state==='running');
   await page.keyboard.press('m');await page.waitForFunction(()=>!samples.music.playing);await page.evaluate(()=>{heard.buffers=[];});await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>heard.buffers.length),0,'nothing starts while the sound is off');await page.keyboard.press('m');await until(page,'void/w1');
   // Every world has its music; a boss changes it; left worlds are let go.
   const go=id=>page.evaluate(id=>{const g=ShooterGame.game;g.lives=9;g.begin(id);g.ship.safe=1e9;},id);
   await go('2-1');await until(page,'void/w2');await go('2-B');await until(page,'void/boss');await go('5-1');await until(page,'void/w5');assert.equal(await page.evaluate(()=>samples.music.ready('void/w1')),false,'world 1 is let go');assert(Math.abs(span-17.142857)<.001);
   await page.waitForTimeout(700);const five=await playing(page);assert(five.rate>.98&&five.rate<1.02);
   // Time turns, and so does the tape: from the same place.
   await go('10-1');await until(page,'void/w10',20000);await page.waitForFunction(()=>samples.music.playing.back,null,{timeout:14000});const turn=await playing(page);await page.waitForTimeout(500);const later=await playing(page);assert(later.back&&((turn.place-later.place+12)%12)<1.5&&later.place!==turn.place,'it runs back');
   // The last one has its own piece, and then nothing.
   await go('10-F');await until(page,'void/last',20000);const rates=[];for(let i=0;i<12;i++){rates.push((await playing(page)).rate);await page.waitForTimeout(150);}assert(new Set(rates.map(r=>r.toFixed(3))).size>3,'its tape is not steady');
   await page.waitForFunction(()=>ShooterGame.game.boss.last);await page.evaluate(()=>{ShooterGame.game.boss.last.off=true;});await page.waitForFunction(()=>!samples.music.playing,null,{timeout:5000});
   await page.evaluate(()=>ShooterGame.close());await page.waitForFunction(()=>heard.context.state==='suspended');assert.equal(await page.evaluate(()=>['void/last','void/theme','void/w10'].some(f=>samples.music.ready(f))),false,'closing lets the music go');
   await context.close();
  });
  await part('decode',async()=>{
   // Browsers differ in what they do with the silence an mp3 adds. Wherever a file is cut, its blow has to be where the list says.
   const {context,page}=await open();await shooter(page);await until(page,'void/theme');
   const found=await page.evaluate(async()=>{const list=ArcadeSoundList,c=new OfflineAudioContext(1,44100,44100),out=[];for(const name of ['hit','pop','start','rescue','bite-hum']){const b=await c.decodeAudioData(await(await fetch(`audio/arcade/fx/${name}.mp3`)).arrayBuffer()),d=b.getChannelData(0),{seconds,hits}=list.effects[name],lead=ArcadeSamples.delay;let top=0;for(const v of d)top=Math.max(top,Math.abs(v));out.push([name,(d.findIndex(v=>Math.abs(v)>top*.1)/b.sampleRate-lead-hits[0][0])*1000,(b.duration-seconds)*1000]);}return out;});
   console.log('  ms from the list, ms longer:',found.map(([n,a,l])=>`${n} ${a.toFixed(1)} ${l.toFixed(1)}`).join(', '));for(const [name,ms] of found)assert(ms>=-1&&ms<8,`${name} ${ms}`);await context.close();
  });
  await part('missing',async()=>{
   // Files that are not there, or never come: the games make their own sounds.
   for(const [name,route] of [['missing',r=>r.fulfill({status:404,body:''})],['broken',r=>r.fulfill({status:200,contentType:'audio/mpeg',body:'not a sound'})],['slow',()=>{}]]){
    const {context,page}=await open(route);await shooter(page);await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForFunction(()=>ShooterGame.game?.state==='play');
    await page.evaluate(()=>{heard.tones=0;});await page.keyboard.down(' ');await page.waitForFunction(()=>heard.tones>40,null,{timeout:8000}).catch(()=>{throw new Error(`${name}: the written music does not play`);});await page.keyboard.up(' ');assert.equal(await page.evaluate(()=>samples.music.playing),null);
    await page.evaluate(()=>ShooterGame.close());
    await page.locator('.arcade-bar .is-next').click();await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await page.waitForFunction(()=>document.querySelector('.maze-dialog')?.dataset.state==='playing');await page.evaluate(()=>{heard.tones=0;});await page.waitForFunction(()=>heard.tones>1,null,{timeout:12000}).catch(()=>{throw new Error(`${name}: the maze does not bite aloud`);});await context.close();
   }
  });
  /* One direction may end at a wall, sooner on a busy machine: keep turning until enough coins are eaten, whatever the maze. */
  const roam=async(page,done,why)=>{for(let i=0;i<24;i++){await page.keyboard.press(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'][i%4]);await page.waitForTimeout(450);if(await page.evaluate(done))return;}throw new Error(why);};
  await part('maze',async()=>{
   const {context,page,asked}=await open();await page.waitForFunction(()=>window.addMazeRecordings&&window.createMazeScreens);await page.evaluate(()=>{const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});await page.waitForTimeout(500);assert.deepEqual(asked,[],'nothing before Play');
   await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await until(page,'maze/street');assert.match(asked[0],/^fx\//,'effects first');
   await page.waitForFunction(()=>window.run?.state==='play');await page.evaluate(()=>{heard.tones=0;});await roam(page,()=>heard.tones>3,'the maze does not bite aloud');
   await page.locator('[data-act="pause"]').click();await page.waitForFunction(()=>heard.context.state==='suspended');const a=(await playing(page)).place;await page.waitForTimeout(300);assert.equal((await playing(page)).place,a,'pause holds the tape');
   await page.locator('[data-act="resume"]').click();await page.keyboard.press('Escape');await page.evaluate(()=>document.querySelector('.maze-dialog').close());await page.waitForFunction(()=>!samples.music.playing&&heard.context.state==='suspended');
   const practise=async(id,file,more)=>{await page.locator('#maze-levels').click();await until(page,'maze/theme');await page.locator(`[data-level="${id}"]`).focus();await page.getByRole('button',{name:'Practice level'}).click();await until(page,file);await page.waitForTimeout(250);if(more)await more();const p=await playing(page);await page.evaluate(()=>document.querySelector('.maze-dialog').close());await page.waitForFunction(()=>!samples.music.playing);return p;};
   await practise('2-1','maze/ice',async()=>{await page.waitForFunction(()=>window.run?.state==='play');await page.evaluate(()=>{heard.buffers=[];});await roam(page,()=>heard.buffers.filter(b=>!b.loop&&b.length<=.2).length>2,'bites are not recordings');const bites=await page.evaluate(()=>heard.buffers.filter(b=>!b.loop));assert(bites.every(b=>b.late<.02));});
   for(const [id,file] of [['6-1','maze/clock'],['8-1','maze/house'],['8-3','maze/boss'],['5-3','maze/boss'],['9-1','maze/hum'],['9-3','maze/last']])await practise(id,file);
   await page.evaluate(()=>localStorage.setItem('mazeMuted','false'));await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await until(page,'maze/street');await page.locator('[data-act="mute"]').click();await page.waitForFunction(()=>!samples.music.playing);await page.locator('[data-act="mute"]').click();await until(page,'maze/street');
   await context.close();
  });
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

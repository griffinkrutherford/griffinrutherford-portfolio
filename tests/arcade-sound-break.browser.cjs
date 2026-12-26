/*
 * What the sound of both games does when something goes wrong. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-sound-break.browser.cjs
 *   PART=name runs one part, BROWSER=webkit uses Safari's engine, MEASURE=1 only prints the numbers (to compare with an older version).
 * An analyser listens to everything on its way to the speakers; "heard" means a running clock and a signal.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',only=process.env.PART,measure=!!process.env.MEASURE;
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,browser=await engine.launch(engine===chromium?{args:['--autoplay-policy=no-user-gesture-required']}:{}),errors=[],bad=[];
 const check=(name,yes)=>{if(!yes)bad.push(name);console.log(yes?'  ok  ':'  BAD ',name);};
 const open=async route=>{
  const context=await browser.newContext({viewport:{width:1280,height:860}}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  if(route)await page.route('**/audio/arcade/**',route);
  await page.addInitScript(()=>{
   const codes=()=>{localStorage.setItem('arcadeCodes.maze','9-3');localStorage.setItem('arcadeCodes.shooter','10-F');};codes();
   window.ears=[];window.loops=[];window.fx=0;window.tones=0;
   const connect=AudioNode.prototype.connect,ears=new WeakMap();
   AudioNode.prototype.connect=function(to,...rest){if(to instanceof AudioDestinationNode&&!(to.context instanceof OfflineAudioContext)&&this.context.state!=='closed'){let ear=ears.get(to.context);if(!ear){ear=to.context.createAnalyser();ear.fftSize=8192;ears.set(to.context,ear);window.ears.push({ear,clock:-1,data:new Float32Array(8192)});}connect.call(this,ear);}return connect.call(this,to,...rest);};
   {let kept;Object.defineProperty(window,'ArcadeSamples',{configurable:true,get:()=>kept,set(v){kept=v;const was=v.create;v.create=(...a)=>window.samples=was(...a);}});}
   const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(!(this.context instanceof OfflineAudioContext)){window.game=this.context;if(this.loop)loops.push({t:performance.now(),span:this.loopEnd-this.loopStart});else fx++;}return start.apply(this,a);};
   const hum=OscillatorNode.prototype.start;OscillatorNode.prototype.start=function(...a){tones++;window.game=this.context;return hum.apply(this,a);};
   window.listen=()=>{let top=0;for(const e of ears_()){const t=e.ear.context.currentTime,moved=t!==e.clock;e.clock=t;if(e.ear.context.state!=='running'||!moved)continue;e.ear.getFloatTimeDomainData(e.data);for(const v of e.data)top=Math.max(top,Number.isFinite(v)?Math.abs(v):0);}return top;};
   function ears_(){return window.ears;}
   /* For so many ms, and at least three looks however slow the page is: the share of looks at which something was heard, and the loudest moment. */
   window.hear=ms=>new Promise(done=>{const end=performance.now()+ms;let all=0,on=0,top=0,last=performance.now(),silent=0,longest=0,gap=0;const id=setInterval(()=>{const now=performance.now(),v=listen();all++;gap=Math.max(gap,now-last);if(v>1e-4){on++;silent=0;}else{silent+=now-last;longest=Math.max(longest,silent);}top=Math.max(top,v);last=now;if(now>=end&&all>=3){clearInterval(id);done({share:on/all,top,longest:Math.round(longest),all,on,gap:Math.round(gap),state:window.game?.state,music:window.samples?.music.playing?.name});}},60);});
   let hidden=false;Object.defineProperty(document,'hidden',{get:()=>hidden});window.hide=v=>{hidden=v;document.dispatchEvent(new Event('visibilitychange'));};
  });
  await page.goto(new URL('index.html',root).href);await page.locator('.maze-card').scrollIntoViewIfNeeded();return {context,page};
 };
 const part=async(name,run)=>{if(only&&!only.split(',').includes(name))return;const t=Date.now();console.log('==',name);try{await run();}catch(e){bad.push(`${name}: ${e.message.split('\n')[0]}`);console.log('  BAD ',name,e.message.split('\n')[0]);}console.log('  ',((Date.now()-t)/1000).toFixed(1),'s');};
 const hear=(page,ms=1500)=>page.evaluate(ms=>window.hear(ms),ms),state=page=>page.evaluate(()=>window.game?.state);
 const sounding=async(page,ms=12000)=>{const t=Date.now(),seen=[];while(Date.now()-t<ms){const h=await hear(page,400);if(h.share>.6){if(seen.length>3)console.log('   waited through',JSON.stringify(seen));return Date.now()-t;}seen.push([h.all,h.on,h.gap,h.state,h.music]);}console.log('   waited through',JSON.stringify(seen));return -1;};
 const pick=async(page,name)=>{for(let i=0;i<3;i++){if((await page.locator('.maze-card .arcade-bar .arcade-name').innerText()).toLowerCase().includes(name))break;await page.locator('.maze-card .arcade-bar .is-next').click();await page.waitForTimeout(900);}};
 const title=async page=>{await pick(page,'kaleido');await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');};
 const flying=async page=>{await title(page);await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.evaluate(()=>{ShooterGame.game.lives=9;ShooterGame.game.ship.safe=1e9;});await sounding(page);};
 const walking=async page=>{await pick(page,'amaze');await page.locator('#play-game').click();await page.locator('.maze-screens [data-act="play"]').click();await page.waitForFunction(()=>document.querySelector('.maze-dialog')?.dataset.state==='playing');await sounding(page);};
 const heardAgain=async(page,what,most=4000)=>{const ms=await sounding(page,8000);console.log(`   ${what}: ${ms<0?'silent for good':`heard again after ${ms} ms`}`);check(`${what} comes back`,ms>=0&&ms<most+400);};
 try{
  await part('outside',async()=>{
   for(const [name,enter,key] of [['Kaleidovoid',flying,'ArrowLeft'],['aMAZEment',walking,'ArrowRight']]){
    const {context,page}=await open();await enter(page);
    await page.evaluate(()=>window.game.suspend());await page.waitForTimeout(300);await heardAgain(page,`${name}, put to sleep from outside`);await page.keyboard.press(key);
    await page.evaluate(()=>window.game.close());await page.waitForTimeout(300);await heardAgain(page,`${name}, closed from outside`,6000);
    await page.evaluate(()=>{const at=window.game.currentTime;Object.defineProperty(window.game,'currentTime',{get:()=>at});window.stood=window.game;});assert.equal(await page.evaluate(()=>stood.state),'running');await page.waitForTimeout(300);await heardAgain(page,`${name}, a clock that stands still`,8000);console.log('   contexts:',await page.evaluate(()=>ears.map(e=>e.ear.context.state+(e.ear.context===stood?' (stood)':'')+' '+e.ear.context.currentTime.toFixed(1)).join(', ')));
    assert(await page.evaluate(()=>ears.filter(e=>e.ear.context.state==='running').length)<3,'old ones are closed');await context.close();
   }
  });
  await part('tab',async()=>{
   const {context,page}=await open();await title(page);await sounding(page);await page.evaluate(()=>hide(true));await page.waitForTimeout(500);check('quiet in a hidden tab',(await hear(page,600)).share===0);await page.evaluate(()=>hide(false));await heardAgain(page,'Kaleidovoid title after another tab');
   await page.evaluate(()=>ShooterGame.close());
   await walking(page);await page.keyboard.press('p');await page.waitForTimeout(500);check('quiet while paused',(await hear(page,600)).share===0);await page.locator('.maze-overlay [data-act="restart"]').click();await heardAgain(page,'aMAZEment, Pause then Restart');
   await page.keyboard.press('p');await page.waitForTimeout(500);await page.locator('.maze-overlay [data-act="map"]').click();await heardAgain(page,'aMAZEment, Pause then the map');
   await page.evaluate(()=>hide(true));await page.waitForTimeout(500);await page.evaluate(()=>hide(false));await heardAgain(page,'aMAZEment map after another tab');await context.close();
  });
  await part('frames',async()=>{
   const {context,page}=await open();await flying(page);await page.waitForTimeout(1500);
   const back=async what=>{const t=await page.evaluate(async()=>{await new Promise(r=>setTimeout(r,9000));const n=loops.length;loops.length=0;await new Promise(r=>setTimeout(r,3000));const all=[];for(let i=0;i<15;i++){await new Promise(requestAnimationFrame);const own=ArcadeSoundList.music['void/w1'],p=samples.music.playing;const turn=own.long?240/own.bpm:own.seconds;all.push(((ShooterGame.game.beat*60/own.bpm-p.place)%turn+turn*1.5)%turn-turn/2+(game.baseLatency||0)+(game.outputLatency||0)); /* the game keeps to what is heard, not to what is sent out */ await new Promise(r=>setTimeout(r,60));}return {n,more:loops.length,off:all.sort((a,b)=>a-b)[7]*1000};});console.log(`   then ${what}: ${t.n} new start, ${t.off.toFixed(1)} ms off the beat`);check('at most one new start afterwards',t.n<=1&&t.more===0);check('back in the right bar',Math.abs(t.off)<25);};
   const gaps=async(ms,every,n)=>{await page.evaluate(()=>{loops.length=0;});const ear=hear(page,every*n);await page.evaluate(([ms,every,n])=>new Promise(done=>{let i=0;const go=()=>{const end=performance.now()+ms;while(performance.now()<end);if(++i<n)setTimeout(go,every-ms);else done();};go();}),[ms,every,n]);await ear;const n2=await page.evaluate(()=>loops.length);console.log(`   ${n} stops of ${ms} ms: the music starts over ${n2} times`);return n2;};
   for(const ms of [200,350,500]){check(`no restart after stops of ${ms} ms`,await gaps(ms,1100,8)===0);await back('12 calm seconds');}
   check('no restart after many stops of 130 ms',await gaps(130,260,30)===0);
   await back('12 calm seconds'); // what the stops left behind is not the slow device's
   if(engine===chromium){const wire=await context.newCDPSession(page);await wire.send('Emulation.setCPUThrottlingRate',{rate:6});await page.evaluate(()=>{loops.length=0;});await page.waitForTimeout(10000);const n=await page.evaluate(()=>loops.length);console.log(`   six times slower for 10 s: the music starts over ${n} times`);check('no restart on a slow device',n===0);await wire.send('Emulation.setCPUThrottlingRate',{rate:1});}
   await context.close();
  });
  await part('many',async()=>{
   const {context,page}=await open();await flying(page);await page.waitForTimeout(1500);await page.evaluate(()=>{fx=0;});const ear=hear(page,3000);for(let i=0;i<30;i++){await page.keyboard.press(' ');await page.waitForTimeout(40);}const h=await ear;console.log('   30 quick shots: recordings',await page.evaluate(()=>fx),'loudest',h.top.toFixed(2));check('no clipping',h.top<1);
   // Everything that was asked for while the sound slept must not go off at once.
   await page.evaluate(async()=>{const g=window.game,no=()=>Promise.reject(new Error('interrupted'));g.resume=no;await g.suspend();fx=0;tones=0;});await page.keyboard.down(' ');await page.waitForTimeout(2500);const slept=await page.evaluate(()=>{delete window.game.resume;return fx+tones;});await page.keyboard.up(' ');await page.keyboard.press('ArrowLeft');console.log('   sounds saved up during 2.5 s of sleep:',slept,'loudest on waking',(await hear(page,1200)).top.toFixed(2));check('nothing is saved up',slept===0);await context.close();
  });
  await part('doors',async()=>{
   const {context,page}=await open();await pick(page,'kaleido');await page.waitForSelector('.arcade-screen[data-state="ready"]');
   for(let i=0;i<20;i++){await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[open]');await page.waitForTimeout(i%4*60);await page.evaluate(()=>ShooterGame.close());await page.waitForTimeout(i%3*50);}
   await page.waitForTimeout(700);check('Kaleidovoid is quiet when closed',(await hear(page,500)).share===0);await page.locator('#play-game').click();await heardAgain(page,'Kaleidovoid after 20 visits');await page.evaluate(()=>ShooterGame.close());
   await pick(page,'amaze');for(let i=0;i<20;i++){await page.locator('#play-game').click();await page.waitForSelector('.maze-dialog[open]');await page.waitForTimeout(i%4*60);await page.evaluate(()=>document.querySelector('.maze-dialog').close());await page.waitForTimeout(i%3*50);}
   await page.waitForTimeout(900);check('aMAZEment is quiet when closed',(await hear(page,500)).share===0);await page.locator('#play-game').click();await heardAgain(page,'aMAZEment after 20 visits');
   for(let i=0;i<10;i++){await page.keyboard.press('p');await page.waitForTimeout(i*12);}await page.waitForTimeout(500);if(await page.locator('.maze-dialog').getAttribute('data-state')==='paused')await page.keyboard.press('p');await heardAgain(page,'aMAZEment after quick pauses');
   for(let i=0;i<10;i++){await page.locator('.maze-dialog [data-act="mute"]').click();await page.waitForTimeout(i*15);}await heardAgain(page,'aMAZEment after quick mutes');await page.evaluate(()=>document.querySelector('.maze-dialog').close());
   await flying(page);for(let i=0;i<10;i++){await page.keyboard.press('m');await page.waitForTimeout(i*15);}await heardAgain(page,'Kaleidovoid after quick mutes');console.log('   contexts made:',await page.evaluate(()=>ears.length));await context.close();
  });
  await part('line',async()=>{
   let down=true;const {context,page}=await open(r=>down?r.abort():r.continue());await title(page);await page.waitForTimeout(2500);await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.evaluate(()=>{ShooterGame.game.lives=9;ShooterGame.game.ship.safe=1e9;});await page.waitForTimeout(1000);down=false;
   const t=Date.now();const back=await page.waitForFunction(()=>loops.length>0,null,{timeout:20000}).then(()=>Date.now()-t,()=>-1);console.log('   the line is back: music after',back,'ms');check('music comes in the same stage',back>=0);
   await page.evaluate(()=>{fx=0;});await page.keyboard.down(' ');const shot=await page.waitForFunction(()=>fx>3,null,{timeout:25000}).then(()=>Date.now()-t,()=>-1);await page.keyboard.up(' ');console.log('   recorded shots after',shot,'ms');check('recorded effects come too',shot>=0);await context.close();
  });
  await part('gone',async()=>{
   // The line is down for 90 seconds, longer than all tries. Then it is back, and the recordings with it, without a reload.
   const watch=(page,log)=>page.on('request',r=>{if(/audio\/arcade/.test(r.url()))log.push([Date.now(),r.url().replace(/.*arcade\/|\.mp3.*/g,'')]);}),most=list=>Math.max(0,...Object.values(list.reduce((n,[,f])=>({...n,[f]:(n[f]||0)+1}),{})));
   const check90=async(name,page,log,from,comeBack)=>{
    const rest=log.filter(([t])=>t>from+75000).length;console.log(`   ${name}: ${log.length} requests while the line was down, ${rest} of them in the last 15 s, ${most(log)} for the file asked for most`);
    check(`${name}: it rests after its tries`,rest<=1);check(`${name}: no more than seven tries for one file`,most(log)<=7);log.length=0;await page.evaluate(()=>{loops.length=0;fx=0;});const t=Date.now();await comeBack();
    const music=await page.waitForFunction(()=>window.samples.music.playing&&loops.length,null,{timeout:45000}).then(()=>Date.now()-t,()=>-1);await page.waitForTimeout(6000);const effects=await page.evaluate(()=>['key','coin','shot','start'].filter(n=>samples.effects.ready(n)).length);
    console.log(`   ${name}: music after ${music} ms, ${log.length} requests, ${await page.evaluate(()=>loops.length)} loop started`);check(`${name}: the music returns`,music>=0);check(`${name}: the effects return`,effects>0);check(`${name}: every file is fetched once`,most(log)===1);check(`${name}: nothing plays twice`,await page.evaluate(()=>loops.length)===1);
   };
   let down=true;const gate=r=>down?r.abort():r.continue(),a=await open(gate),b=await open(gate),lost=[],off=[];watch(a.page,lost);watch(b.page,off);
   await title(a.page);await a.page.locator('.kv-dialog [data-act="play"]').click();await a.page.waitForFunction(()=>ShooterGame.game?.state==='play');const keep=setInterval(()=>a.page.evaluate(()=>{ShooterGame.game.lives=9;ShooterGame.game.ship.safe=1e9;}).catch(()=>{}),2000);const t=Date.now();
   await pick(b.page,'amaze');await b.page.locator('#play-game').click();await b.page.waitForSelector('.maze-dialog[data-state="screen"]');const u=Date.now();await b.context.setOffline(true); // the start street: its music plays for as long as one likes
   await a.page.waitForTimeout(90000-(Date.now()-t));
   await check90('Kaleidovoid, the next stage begins',a.page,lost,t,async()=>{down=false;await a.page.evaluate(()=>ShooterGame.game.begin('1-2'));});clearInterval(keep);await a.context.close();
   await b.page.waitForTimeout(Math.max(0,90000-(Date.now()-u)));await check90('aMAZEment, the browser is online again',b.page,off,u,()=>b.context.setOffline(false));await b.context.close();
  });
  if(errors.length)console.log('page errors',[...new Set(errors)]);console.log(bad.length?`${bad.length} BAD:\n ${bad.join('\n ')}`:'PASS');
  if(!measure){assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

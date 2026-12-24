/*
 * Flashing in worlds 7 to 9 of the maze and in every boss fight, by WCAG 2.3.1, and how long a frame takes. Serve the site, then: node tests/maze-flash.browser.cjs
 *   ONLY=7-1,9-3 films some levels. LUNA=1 brings Luna into every level again and again. SPEED=1 measures frame times on a four times slower processor instead.
 * Frames are stepped, not timed: the page's own clock is replaced, 60 pictures a second. The meter is the one of
 * shooter-flash.browser.cjs, which explains it and checks it against flicker whose answer is known.
 */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs'),path=require('node:path');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',LIMIT=3,SPEED=!!process.env.SPEED;
const source=fs.readFileSync(path.join(__dirname,'shooter-flash.browser.cjs'),'utf8'),start=source.indexOf('function meterSource()'),meter=source.slice(start,source.indexOf('\n}\n',start)+2);
const films=(process.env.ONLY||'1-3,2-3,3-3,4-3,5-3,6-3,7-1,7-2,7-3,8-1,8-2,8-3,9-1,9-2,9-3,9-3 swallowed').split(',');

/* Plays one level through the game's own loop and measures every picture. */
async function film({name,seconds,speed,luna}){
 const [id,way]=name.split(' ');
 localStorage.setItem('arcadeCodes.maze','9-3');document.querySelector('#maze-levels').click();document.querySelector('.arcade-warning[open] [data-warning="go"]')?.click();document.querySelector(`[data-level="${id}"]`).focus();[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Practice level').click();
 const canvas=document.querySelector('.maze-stage canvas'),game=window.run,brain=PacmanCore.createPilot(game.maze,{goals:!!game.stage.boss});
 if(way!=='swallowed')game.pilot=game.stage.autoplay?game.stage.autoplay(brain):brain;
 const W=canvas.width,H=canvas.height,c=canvas.getContext('2d'),m=speed?null:createMeter(W,H,19,15,4,4,60),worst={general:0,red:0,at:0,redAt:0,times:[]};
 if(speed){ // the real clock: how far apart the pictures are
  const until=performance.now()+seconds*1000;let last=0;
  await new Promise(done=>requestAnimationFrame(function next(now){if(last)worst.times.push(now-last);last=now;game.lives=Math.max(game.lives,3);if(now<until&&game.state!=='over'&&document.querySelector('.maze-dialog').dataset.state==='playing')requestAnimationFrame(next);else done();}));
 }
 else
 for(let f=0;f<seconds*60&&game.state!=='over'&&document.querySelector('.maze-dialog').dataset.state==='playing';f++){
  if(way==='swallowed'&&f%90===0)game.turn([0,1,2,3][f/90%4]);
  game.lives=Math.max(game.lives,3);if(luna&&game.luna&&!game.luna.on&&game.item?.name!=='luna'){const t=game.maze.next[game.pac.t*4+game.pac.d];if(t>=0)game.item={t,left:2,name:'luna'};}
  nextFrame();if(game.luna?.on)worst.luna=true;
  const [general,red]=m.add(c.getImageData(0,0,W,H).data);
  if(general.flashes>worst.general){worst.general=general.flashes;worst.at=game.time;}if(red.flashes>worst.red){worst.red=red.flashes;worst.redAt=game.time;}
  if(f%240===0)await new Promise(r=>realTimeout(r));
 }
 worst.time=game.time;worst.phase=game.finale?.phase;
 document.querySelector('[data-act="close"]').click();return worst;
}

(async()=>{
 const browser=await chromium.launch(),errors=[];
 try{
  for(const name of films){
   const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
   await page.goto(new URL('index.html',root).href);await page.addScriptTag({content:meter+'meterSource();'});
   await page.evaluate(()=>{localStorage.setItem('mazeMuted','true');const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});
   await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.addMazeDreamSound&&window.createMazeFinaleView);
   if(!SPEED)await page.evaluate(()=>{ // from here on time only passes when nextFrame() says so
    window.realTimeout=setTimeout.bind(window);let now=performance.now(),jobs=[],id=0;
    performance.now=()=>now;window.requestAnimationFrame=f=>{jobs.push([++id,f]);return id;};window.cancelAnimationFrame=n=>{jobs=jobs.filter(j=>j[0]!==n);};
    window.nextFrame=()=>{now+=1000/60;const todo=jobs;jobs=[];for(const [,f] of todo)f(now);};
   });
   if(SPEED)await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate',{rate:4});
   const r=await page.evaluate(film,{name,seconds:SPEED?20:name==='9-3'?70:40,speed:SPEED,luna:!!process.env.LUNA});await context.close();if(process.env.LUNA)assert(SPEED||r.luna,`${name}: Luna was filmed`);
   if(SPEED){const t=r.times.slice(30).sort((a,b)=>a-b),at=k=>t[Math.floor(t.length*k)].toFixed(1);console.log(`${name}: median ${at(.5)} ms, 95% ${at(.95)} ms, 99% ${at(.99)} ms (${t.length} frames)`);assert(Number(at(.95))<=20,name);}
   else{console.log(`${name}: ${r.general} flashes a second${r.general?` (at ${r.at.toFixed(1)} s)`:''}, red ${r.red}${r.red?` (at ${r.redAt.toFixed(1)} s)`:''}, ${r.time.toFixed(0)} s filmed${r.phase?`, phase ${r.phase}`:''}`);assert(r.general<=LIMIT&&r.red<=LIMIT,name);}
  }
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

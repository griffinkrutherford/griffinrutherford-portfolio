/*
 * Every power-up of both games lies in the green light: the lists come from the rules, so a new one cannot be forgotten.
 * Serve the site, then: node tests/arcade-glow.browser.cjs  (BROWSER=webkit uses Safari's engine)
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/';
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[];
 try{
  for(const reducedMotion of ['no-preference','reduce']){
   const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
   await page.goto(new URL('index.html',root).href);
   await page.evaluate(()=>{localStorage.setItem('mazeMuted','true');localStorage.setItem('arcadeCodes.maze','9-3');const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};
    window.rims=(canvas,x,y,r)=>{const c=canvas.getContext('2d'),[R,G,B]=[1,3,5].map(i=>parseInt(ArcadeGlow.RIM.slice(i,i+2),16));let n=0;for(let a=0;a<64;a++){const d=c.getImageData(Math.round(x+Math.cos(a/64*6.2832)*r),Math.round(y+Math.sin(a/64*6.2832)*r),1,1).data;if(d[0]===R&&d[1]===G&&d[2]===B)n++;}return n/64;};});
   /* The maze: what lies in the level now, and each power-up any level can bring. */
   await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.MazeLevels&&window.createMazeFinaleView);
   for(const id of ['1-2','3-1','7-1','9-1']){ // one of each way of drawing; 3-1 is dark
    await page.locator('#maze-levels').click();await page.locator(`[data-level="${id}"]`).focus();await page.evaluate(()=>[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Practice level').click());
    await page.waitForFunction(()=>window.run?.state==='play');
    const names=await page.evaluate(()=>[...new Set([...MazeLevels.STAGES.flatMap(s=>s.items||[]),'luna'])]);assert(names.length>=5,names.join());
    for(const name of names){
     await page.evaluate(name=>{run.lives=9;run.fruit=null;const {W}=run.maze,far=[...run.pellets.keys()].filter(t=>run.pellets[t]===1&&Math.hypot(t%W-run.pac.t%W,(t/W|0)-(run.pac.t/W|0))>6&&t%W>1&&t%W<W-2&&t/W>2&&t/W<run.maze.H-3);run.item={t:far[far.length>>1],left:9,name};},name);
     let share=0;for(let i=0;i<20&&!(share>.3);i++){await page.waitForTimeout(90);share=await page.evaluate(()=>{const T=PacmanArt.TILE,{W}=run.maze,c=document.querySelector('.maze-stage canvas'),s=t=>[(t%W+.5)*T,((t/W|0)+.5)*T];let best=0;for(const r of [6,7,8,9])for(const dx of [-1,0,1])for(const dy of [-1,0,1]){const [x,y]=s(run.item?.t??0);best=Math.max(best,rims(c,x+dx,y+dy,r));}return best;});} // a busy machine draws late
     assert(share>.3,`${id} ${name}: ${share} of a ring`);
    }
    await page.evaluate(()=>document.querySelector('.maze-dialog [data-act="close"]').click());await page.waitForTimeout(400);
   }
   /* The shooter: every kind, the capsule, Luna's helmet and a fighter on its way to the ship, in every world. */
   await page.locator('.maze-card .arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');
   const bare=await page.evaluate(()=>{
    const data={...ShooterStages,...ShooterWorlds,...ShooterBosses},bare=[],kinds=[...ShooterPowers.KINDS,'capsule','luna'];
    for(const world of new Set(data.STAGES.map(s=>s.world))){
     const id=data.STAGES.find(s=>s.world===world).id,canvas=document.createElement('canvas'),box=document.createElement('div');box.append(canvas);canvas.width=180;canvas.height=270;
     const g=ShooterCore.createGame({data,difficulty:'drift',seed:5,start:id,practice:true}),view=ShooterGame.createView(canvas);
     for(const kind of [...kinds,'stray']){
      for(const o of [...g.items,...g.strays])o.on=false;if(kind==='stray')Object.assign(g.strays[0],{on:true,kind:'star',x:90,y:130,vx:0,vy:0,t:0,waits:false});else Object.assign(g.items[0],{on:true,kind,x:90,y:130,t:0,high:kind==='tide'});
      view.draw(g,.5);let best=0;for(let r=6;r<=12;r++)for(const dx of [-1,0,1])for(const dy of [-1,0,1])best=Math.max(best,rims(canvas,90+dx,130+dy,r));if(best<.5)bare.push(`${id} ${kind} ${best}`);
     }
    }
    return bare;
   });
   assert.deepEqual(bare,[]);await context.close();console.log('ok',reducedMotion);
  }
  assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

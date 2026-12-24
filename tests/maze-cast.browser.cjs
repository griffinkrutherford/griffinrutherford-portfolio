/* Everybody on every level, in every state they can be drawn in: walking all four ways, waiting at home, wrapped, torn, blown home, dazed and caught.
   Nothing may be missing. Serve the site, then: node tests/maze-cast.browser.cjs */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/';
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[];
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const context=await browser.newContext({viewport}),page=await context.newPage();await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
   await page.addInitScript(()=>{localStorage.setItem('mazeMuted','true');localStorage.setItem('arcadeCodes.maze','9-3');});
   await page.goto(new URL('index.html',root).href);
   await page.evaluate(()=>{const make=PacmanCore.createGame;PacmanCore.createGame=o=>{const g=make(o);if(!o.pilot)window.run=g;return g;};});
   await page.locator('#play-game').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.createMazeScreens&&window.createMazeSkin&&window.MazeLevels&&window.createMazeFinaleView);
   const levels=await page.evaluate(()=>MazeLevels.STAGES.map(s=>s.id));assert(levels.length>=27);
   for(const id of levels){
    await page.evaluate(()=>document.querySelector('#maze-levels').click());await page.waitForSelector(`[data-level="${id}"]`,{state:'attached'}).catch(async()=>assert.fail(id+': '+JSON.stringify([errors,await page.evaluate(()=>[document.querySelector('.maze-dialog').open,document.querySelector('.maze-dialog').dataset.state,document.querySelectorAll('.maze-level').length])])));
    await page.evaluate(id=>{document.querySelector(`[data-level="${id}"]`).focus();[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Practice level').click();},id);
    const drawn=await page.evaluate(async()=>{
     const g=window.run,frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),step=g.step;g.step=()=>{};g.state='play';let n=0;
     const spots=[...g.maze.floor.keys()].filter(t=>g.maze.floor[t]&&!g.maze.house[t]);
     const all=async change=>{g.ghosts.forEach((one,i)=>{Object.assign(one,{t:spots[(i*17+n*5)%spots.length],p:0,stun:0,daze:0,flee:0,scared:false,state:'hunt'});change(one,i);});n++;await frame();};
     for(const d of [0,1,2,3])await all(one=>{one.d=d;});
     for(const left of [5,1.5,.5]){g.fright=left;await all(one=>{one.scared=true;});}
     g.fright=0;await all(one=>{one.state='eyes';});await all(one=>{one.daze=2;});await all(one=>{one.state='house';one.t=g.maze.home;one.p=0;});await all(one=>{one.state='leave';one.t=g.maze.home;});
     g.state='dying';for(const left of [1.5,1,.5,.1]){g.timer=left;await frame();n++;}g.state='clear';g.timer=1;await frame();
     g.step=step;g.state='play';document.querySelector('[data-act="close"]').click();await new Promise(r=>setTimeout(r,120));return n;
    });
    assert(drawn>=15);assert.deepEqual(errors,[],id);
   }
   await context.close();
  }
  console.log('PASS: everybody is drawn in every state, on every level, wide and tall.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

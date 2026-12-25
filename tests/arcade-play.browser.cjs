/*
 * One level of each game, really played inside its machine: the games' own pilots decide, and what they decide goes in as keys, as a finger or as a
 * gamepad (a stand-in, because a browser under test has none). Serve the site, then: node tests/arcade-play.browser.cjs
 * The pilots play with real luck and may lose a level: each hand has three goes. That every single swipe arrives is tests/maze-swipes.browser.cjs.
 * GAME=maze|shooter, HAND=keys|finger|pad and VIEW=cabinet|standard narrow it down.
 */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),throughWarning=require('./through-warning.cjs');
(async()=>{
 const engine=process.env.BROWSER==='webkit'?webkit:chromium,browser=await engine.launch({headless:true,...(engine===chromium?{channel:'chromium',args:['--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}:{})});
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR||'/tmp/arcade-play-review',way=process.env.VIEW||'cabinet';fs.mkdirSync(out,{recursive:true});
 const GAMES={maze:{dialog:'.maze-dialog',play:'.maze-screens [data-act="play"]'},shooter:{dialog:'.kv-dialog',play:'.kv-screen [data-act="play"]'}},errors=[];
 const one=async(game,hand)=>{
  const finger=hand==='finger',context=await browser.newContext(finger?{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{viewport:{width:1440,height:900}}),page=await context.newPage(),{dialog}=GAMES[game];
  await throughWarning(page);page.on('pageerror',e=>{if(!/js\/(script|kirby-sfx)\.js/.test(e.stack))errors.push(e.stack);});await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.addInitScript(([g,v,pad])=>{localStorage.setItem('arcadeGame',g);localStorage.setItem('arcadeView',v);localStorage.setItem('mazeMuted','true');
   if(pad){const stick={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.standIn=stick;Object.defineProperty(navigator,'getGamepads',{value:()=>[stick]});addEventListener('load',()=>setInterval(()=>dispatchEvent(new Event('gamepadconnected')),500));}},[game,way,hand==='pad']);
  await page.goto(new URL('index.html',root).href);await page.waitForFunction(()=>window.MazeGame&&window.Arcade&&window.ArcadeView);
  await page.locator('#play-game').evaluate(b=>b.click());await page.waitForSelector(`${dialog}[open]`,{timeout:20000});await page.waitForFunction(([d,v])=>(document.querySelector(d).dataset.view||'standard')===v,[dialog,way],{timeout:15000});await page.waitForTimeout(500);
  // In through the menu, with the same hand.
  const press=async n=>{await page.evaluate(i=>{standIn.buttons[i]={pressed:true,value:1};},n);await page.waitForTimeout(90);await page.evaluate(i=>{standIn.buttons[i]={pressed:false,value:0};},n);await page.waitForTimeout(90);};
  // A finger or a stick sent from outside the page is slower than a hand, so aMAZEment is played on Easy with them, chosen in its own menu.
  if(game==='maze'&&hand!=='keys'){await page.locator('.maze-screens [data-act="modes"]').click();await page.locator('.maze-screens [data-act="mode"][data-value="easy"]').click();await page.waitForTimeout(400);if(hand==='pad')await page.locator(GAMES[game].play).focus();}
  if(finger)await page.locator(GAMES[game].play).tap();else if(hand==='pad')await press(0);else await page.keyboard.press('Enter');
  await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',dialog,{timeout:20000});
  await page.evaluate(g=>{
   const at=()=>(g==='maze'?window.MazeGame:window.ShooterGame).game,mind=g==='shooter'?(window.ShooterPilot||window.shooterPilot).create({}):null;let maze=null,pilot=null;
   window.wish=()=>{const x=at();if(!x)return null;if(g==='shooter'){const w=mind.fly(x)||{};return {x:Math.sign(w.move||0),y:-Math.sign(w.climb||0),fire:!!w.fire,shift:!!w.shift,score:x.score,lives:x.lives,at:x.stage.id,state:x.state,time:x.time};}
    const board=x.board||x.maze;if(board!==maze){maze=board;pilot=window.PacmanCore.createPilot(maze);}const d=pilot(x);return {d,score:x.score,lives:x.lives,at:`${x.stage?.no||x.level} part ${x.part}`,state:x.state,time:x.time};};
  },game);
  const cdp=finger?await context.newCDPSession(page):null,touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const down=new Set(),hold=async keys=>{for(const k of [...down])if(!keys.includes(k)){down.delete(k);await page.keyboard.up(k);}for(const k of keys)if(!down.has(k)){down.add(k);await page.keyboard.down(k);}};
  const ARROW=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'],STEP=[[0,-1],[-1,0],[0,1],[1,0]];let first=null,now=null,last=null,spot=[195,600],held=false;const until=Date.now()+Number(process.env.SECONDS||150)*1000;
  while(Date.now()<until){
   now=await page.evaluate(()=>window.wish());if(!now)break;first=first||now;if(now.at!==first.at||['over','ending'].includes(now.state)||await page.locator(dialog).getAttribute('data-state')!=='playing')break;
   if(game==='shooter'){
    if(hand==='keys')await hold([now.x<0?'ArrowLeft':now.x>0?'ArrowRight':'',now.y<0?'ArrowUp':now.y>0?'ArrowDown':'',' '].filter(Boolean));
    else if(hand==='pad')await page.evaluate(w=>{standIn.axes[0]=w.x;standIn.axes[1]=w.y;standIn.buttons[0]={pressed:true,value:1};},now);
    else{if(!held||spot[0]<30||spot[0]>360||spot[1]<420||spot[1]>780){if(held)await touch('touchEnd');spot=[195,600];await touch('touchStart',...spot);held=true;}spot=[spot[0]+now.x*5,spot[1]+now.y*5];await touch('touchMove',...spot);}
   }else if(now.d!==last&&now.d>=0){last=now.d;
    if(hand==='keys')await page.keyboard.press(ARROW[now.d]);else if(hand==='pad')await page.evaluate(([x,y])=>{standIn.axes[0]=x;standIn.axes[1]=y;},STEP[now.d]);
    else{const [x,y]=STEP[now.d];await touch('touchStart',195,500);await touch('touchMove',195+x*20,500+y*20);await touch('touchEnd');}}
   await page.waitForTimeout(12);
  }
  await hold([]);if(held)await touch('touchEnd');await page.screenshot({path:`${out}/${game}-${hand}-${way}.png`});
  const done=now&&now.at!==first.at;console.log(`${game} with ${hand}, ${way}: ${first.at} -> ${now?.at}, ${done?'level cleared':now?.state}, ${now?.score} points, ${now?.lives} lives, ${now?.time.toFixed(0)} s`);
  assert(now.score>first.score,`${game} with ${hand}: it scores`);await context.close();return done;
 };
 try{
  const lost=[];for(const game of Object.keys(GAMES))if(!process.env.GAME||process.env.GAME===game)for(const hand of ['keys','finger','pad']){if(process.env.HAND&&process.env.HAND!==hand)continue;if(hand==='finger'&&engine!==chromium){console.log('finger: needs Chromium');continue;}let won=false;for(let go=0;go<3&&!won;go++)won=await one(game,hand);if(!won)lost.push(`${game} with ${hand}`);}
  assert.deepEqual(errors,[]);assert.deepEqual(lost,[],'every hand clears the level');console.log('PASS: played');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

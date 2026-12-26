/*
 * One pixel size in what is drawn inside the canvases of both games, and in the pictures beside them. Every draw is watched as it happens:
 * its size against its source, turning, position, smoothing, rectangles that start between pixels, curves, and art with a coarser grain.
 * Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/pixel-scale.browser.cjs
 *   PART=fly,menus,maze,dom runs some parts; DIFF=drift,abyss; STAGES=1-B,x3; REPORT=file writes everything seen; ALL=1 does not fail.
 */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),throughWarning=require('./through-warning.cjs');
const root=process.env.SITE_URL||'http://127.0.0.1:8796/',parts=process.env.PART?.split(',');

/* What may be another size, and why. `at` is matched against the place of the draw (file, line, function). */
const EXEMPT=[
 {name:'cabinet',at:/arcade-view\.js|arcade-cabinets\.js/,why:'the machines and their room are Blender renders'},
 {name:'glow',at:/glow [^ ]*js\/arcade\.js/,why:'soft light behind the CRT glass'},
];
/* Faults in pictures that others are redrawing: reported in their own table, not failed here. */
const OTHERS=[
 {name:'letters',at:/shooter-letters\.js|arcade-lettering\.js/,why:'fonts'},
 {name:'The Index',at:/shooter-bosses\.js/,from:'52x60',why:'being redrawn'},
 {name:'The Gardener',at:/shooter-bosses\.js/,from:'98x86',why:'being redrawn'},
 {name:'redrawn bosses',at:/shooter-boss-looks\.js|maze-bosses\.js|maze-giants|shooter-x2-void\.js/,why:'being redrawn, VOID\'s scribble too'},
 /* Open: the awards cabinet shows small things twice as large. At their own size they are too small to read (tried); they need drawn large pictures. */
 {name:'awards cabinet, needs drawn large pictures',at:/(big|onShelf) js\/maze-menu\.js/,why:'open art task'},
 {name:'ships',at:/shooter-squad-look\.js|shooter-hull-art\.js|shooter-hybrid-art\.js/,why:'hulls and fusions are being redrawn'},
];

/* Runs in the page before anything else. */
function instrument(){
 const seen=new Map(),ids=new WeakMap(),feeds=[],shown=new Set(),grain=new WeakMap();let count=0;
 const P=CanvasRenderingContext2D.prototype,draw=P.drawImage,rect=P.fillRect;
 const id=c=>{let n=ids.get(c);if(n===undefined)ids.set(c,n=++count);return n;};
 const whole=v=>Math.abs(v-Math.round(v))<.002;
 const place=()=>new Error().stack.split('\n').slice(3).filter(l=>/\/js\//.test(l)).slice(0,3).map(l=>l.trim().replace(/^at /,'').replace(/https?:\/\/[^/]+\//,'').replace(/\?v=[\d.]+/,'').replace(/:\d+\)?$/,'').replace(/[()]/g,'')).join(' < ');
 window.__scene='start';
 function note(canvas,kind,key,detail,extra){
  const target=id(canvas);if(canvas.isConnected)shown.add(target);
  const full=`${kind}|${key}|${target}`;let r=seen.get(full);
  if(!r){if(seen.size>60000)return;seen.set(full,r={kind,detail,scene:window.__scene,target,size:`${canvas.width}x${canvas.height}`,at:place(),n:0,...extra});}
  r.n++;
 }
 /* The side of the squares a picture is made of: 1 unless every square of two or three, on one grid, is of one colour. */
 function coarse(c){
  if(grain.has(c))return grain.get(c);
  let found=1;const {width:w,height:h}=c;
  if(w<=200&&h<=200&&w*h>=36){
   const copy=document.createElement('canvas');copy.width=w;copy.height=h;const to=copy.getContext('2d',{willReadFrequently:true});draw.call(to,c,0,0);
   const d=new Uint32Array(to.getImageData(0,0,w,h).data.buffer);
   for(const k of [4,3,2]){
    for(let oy=0;oy<k&&found===1;oy++)for(let ox=0;ox<k&&found===1;ox++){
     let ok=true,full=0;const colours=new Set();
     for(let y=oy-k;y<h&&ok;y+=k)for(let x=ox-k;x<w&&ok;x+=k){
      let first=null;for(let j=0;j<k&&ok;j++)for(let i=0;i<k;i++){const X=x+i,Y=y+j,v=X<0||Y<0||X>=w||Y>=h?0:d[Y*w+X];if(first===null)first=v;else if(v!==first){ok=false;break;}}
      if(ok&&first){full++;colours.add(first);}
     }
     if(ok&&full>=8&&colours.size>=2)found=k;
    }
    if(found>1)break;
   }
  }
  grain.set(c,found);return found;
 }
 P.drawImage=function(source,...a){
  const canvas=this.canvas,out=draw.call(this,source,...a);
  if(!(canvas instanceof HTMLCanvasElement))return out;
  const W=source.naturalWidth||source.width,H=source.naturalHeight||source.height;
  let sx=0,sy=0,sw=W,sh=H,dx,dy,dw,dh;
  if(a.length===2){[dx,dy]=a;dw=W;dh=H;}else if(a.length===4){[dx,dy,dw,dh]=a;}else[sx,sy,sw,sh,dx,dy,dw,dh]=a;
  if(!sw||!sh||!dw||!dh)return out;
  const m=this.getTransform(),target=id(canvas);if(source instanceof HTMLCanvasElement){const from=id(source);(feeds[target]||(feeds[target]=new Set())).add(from);}
  const rx=Math.hypot(m.a,m.b)*Math.abs(dw/sw),ry=Math.hypot(m.c,m.d)*Math.abs(dh/sh),turned=(Math.abs(m.a)>1e-6&&Math.abs(m.b)>1e-6);
  const px=m.a*dx+m.c*dy+m.e,py=m.b*dx+m.d*dy+m.f,between=!turned&&!(whole(px)&&whole(py))||![sx,sy,sw,sh].every(whole);
  const degrees=Math.atan2(m.b,m.a)*180/Math.PI,stepped=turned&&!this.imageSmoothingEnabled&&Math.abs(degrees/22.5-Math.round(degrees/22.5))<.01;
  /* A whole screen that folds or opens does so by whole rows and columns, as long as nothing is smoothed. */
  const screen=(W===180&&H===270||W===270&&H===160)&&!this.imageSmoothingEnabled&&!turned;
  const scaled=(Math.abs(rx-1)>.001||Math.abs(ry-1)>.001)&&!screen;
  const extra=()=>({from:`${W}x${H}`,part:`${sw}x${sh}`,onto:`${Math.round(dw*100)/100}x${Math.round(dh*100)/100}`,rx:Math.round(rx*1000)/1000,ry:Math.round(ry*1000)/1000,smooth:this.imageSmoothingEnabled});
  if(turned&&!stepped)note(canvas,'turned freely',`${W}x${H}`,`${Math.round(Math.atan2(m.b,m.a)*180/Math.PI)} degrees`,extra());
  else if(!turned&&scaled)note(canvas,Math.abs(rx-ry)>.001?'uneven size':whole(rx)?'whole size':'broken size',`${W}x${H}|${sw}x${sh}>${Math.round(dw)}x${Math.round(dh)}`,`${rx.toFixed(2)} x ${ry.toFixed(2)}`,extra());
  if(between)note(canvas,'between pixels',`${W}x${H}`,`${px.toFixed(2)}, ${py.toFixed(2)}`,extra());
  if((turned&&!stepped||scaled||between)&&this.imageSmoothingEnabled)note(canvas,'smoothing on',`${W}x${H}`,`${rx.toFixed(2)} x ${ry.toFixed(2)}`,extra());
  if(!scaled&&source instanceof HTMLCanvasElement){const k=coarse(source);if(k>1)note(canvas,'coarse art',`${W}x${H}|${k}`,`squares of ${k}`,{from:`${W}x${H}`,rx:k,ry:k});}
  return out;
 };
 P.fillRect=function(x,y,w,h){
  const canvas=this.canvas;
  if(canvas instanceof HTMLCanvasElement&&!(Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(w)&&Number.isInteger(h))){const m=this.getTransform(),v=[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,m.a*w+m.c*h,m.b*w+m.d*h];if(w&&h&&!v.every(whole))note(canvas,'soft edge',`${Math.round(w)}x${Math.round(h)}`,`rectangle at ${v.map(n=>n.toFixed(2)).join(', ')}`);}
  return rect.call(this,x,y,w,h);
 };
 for(const name of ['arc','arcTo','ellipse','quadraticCurveTo','bezierCurveTo','lineTo','stroke','strokeRect','strokeText','fillText','createLinearGradient','createRadialGradient','createConicGradient']){
  const own=P[name];if(!own)continue;
  P[name]=function(...a){if(this.canvas instanceof HTMLCanvasElement)note(this.canvas,'smooth path',name,name);return own.apply(this,a);};
 }
 /* Only what reaches a canvas that was on the page. */
 window.__take=()=>{
  const reach=new Set(shown),todo=[...reach];while(todo.length){for(const n of feeds[todo.pop()]||[])if(!reach.has(n)){reach.add(n);todo.push(n);}}
  const out=[...seen.values()].filter(r=>reach.has(r.target));seen.clear();return out;
 };
}

/* The pictures the page itself lays out: canvases and background pictures, at an even number of device pixels to one of theirs. */
function beside(scene){
 const out=[],d=devicePixelRatio,near=v=>Math.abs(v-Math.round(v))<.03;
 for(const el of document.querySelectorAll('.kv-dialog[open] *, .maze-dialog[open] *, .luna-card, .luna-card *, .arcade-bar *, .maze-card *')){
  if(el.closest('[hidden], .arcade-booth, .arcade-plate, .arcade-glow, .glass-lens, .liquid-glass, .arcade-stage'))continue;
  const b=el.getBoundingClientRect();if(b.width<2||b.height<2||getComputedStyle(el).visibility==='hidden')continue;
  const say=(what,kx,ky,size)=>{if(!(near(kx)&&near(ky)&&near(kx-ky)&&kx>.9))out.push({kind:'page picture',detail:`${kx.toFixed(3)} x ${ky.toFixed(3)} device pixels to a pixel`,scene,at:`${what} ${el.tagName.toLowerCase()}.${[...el.classList].join('.')} of ${el.parentElement.className}`,from:size,rx:kx,ry:ky,n:1});};
  const css=getComputedStyle(el),wide=v=>parseFloat(v)||0;
  if(el.tagName==='CANVAS'||el.tagName==='IMG'){const w=el.tagName==='CANVAS'?el.width:el.naturalWidth,h=el.tagName==='CANVAS'?el.height:el.naturalHeight;
   const blank=el.tagName==='CANVAS'&&el.getContext('2d')&&!el.getContext('2d').getImageData(0,0,w,h).data.some(v=>v);
   if(w&&!blank&&!el.matches('.arcade-mini'))say('element',wide(css.width)*d/w,wide(css.height)*d/h,`${w}x${h}`);}
  for(const pseudo of [null,'::before','::after']){
   const s=getComputedStyle(el,pseudo),url=/url\("(data:image\/png[^"]*)"\)/.exec(s.backgroundImage)?.[1];if(!url)continue;
   const image=new Image();image.src=url;const w=image.naturalWidth,h=image.naturalHeight;if(!w)continue;
   const boxW=parseFloat(s.width),boxH=parseFloat(s.height),size=s.backgroundSize;let kx,ky;
   if(size==='contain'){kx=ky=Math.min(boxW/w,boxH/h);}else{const [a,c]=size.split(' '),px=(v,box,own)=>!v||v==='auto'?own:v.endsWith('%')?parseFloat(v)/100*box:parseFloat(v);kx=px(a,boxW,w)/w;ky=(c?px(c,boxH,h)/h:kx);}
   say('background'+(pseudo||''),kx*d,ky*d,`${w}x${h}`);
  }
 }
 return out;
}

(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),errors=[],found=[],scenes=new Set();
 const open=async(options={},game='shooter',store={})=>{
  const context=await browser.newContext({viewport:{width:1440,height:900},...options}),page=await context.newPage();page.setDefaultTimeout(120000);await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.addInitScript(instrument);
  await page.addInitScript(([game,store])=>{if(sessionStorage.__set)return;sessionStorage.__set=1;localStorage.clear();localStorage.arcadeGame=game;localStorage.mazeMuted='true';localStorage.shooterFighters='star,crab,book,moth,star+crab,crab+book,star+moth';localStorage.shooterMixtures='prism+echo';for(const [k,v] of Object.entries(store))localStorage.setItem(k,v);},[game,store]);
  await page.goto(new URL('index.html',root).href);return {context,page};
 };
 const take=async page=>{const got=await page.evaluate(()=>window.__take());found.push(...got);};
 const scene=async(page,name)=>{scenes.add(name);await page.evaluate(n=>{window.__scene=n;},name);};
 const ready=async options=>{const o=await open(options);await o.page.locator('.maze-card').scrollIntoViewIfNeeded();await o.page.waitForFunction(()=>window.ShooterGame,null,{timeout:60000});return o;};
 const part=async(name,run)=>{if(parts&&!parts.includes(name))return;const t=Date.now();await run();console.log(`part ${name}: ${Math.round((Date.now()-t)/1000)} s`);};

 /* Every stage of Kaleidovoid, flown by the pilot through the game's own drawing: enemies, bosses with each phase, allies, items, Luna. */
 const fly=async()=>{
  const list=await (async()=>{const {context,page}=await ready();await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');if(!process.env.ALL)assert(await page.evaluate(()=>!!window.ShooterPixels),'whole-pixel sizes are there before anything behind the glass is');const ids=await page.evaluate(async()=>{for(const f of Object.keys(ShooterPacks.FILES))await ShooterPacks.fetch(f);return [...ShooterStages.STAGES,...ShooterStages.ASIDE,...(ShooterWorlds.STAGES||[]),...(ShooterWorlds.ASIDE||[])].map(s=>[s.id,s.kind]).filter((s,i,all)=>all.findIndex(t=>t[0]===s[0])===i);});await context.close();return ids;})();
  const only=process.env.STAGES?.split(','),diffs=process.env.DIFF?.split(',')||['calm','drift','fever','abyss'];
  const jobs=[];for(const difficulty of diffs)for(const [id,kind] of list){if(only&&!only.includes(id))continue;const boss=kind==='boss';if(boss&&(difficulty==='calm'||difficulty==='fever'))continue;jobs.push({id,difficulty,boss});}
  const worker=async()=>{
   const {context,page}=await ready();await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');
   await page.evaluate(async()=>{for(const f of Object.keys(ShooterPacks.FILES))await ShooterPacks.fetch(f);ShooterGame.close();document.querySelector('.maze-card').style.display='none';});
   await take(page);
   for(let job;(job=jobs.shift());){
    const name=`${job.id} ${job.difficulty}`;await scene(page,name);
    let note;try{note=await page.evaluate(async({id,difficulty,boss})=>{
     const box=document.body.appendChild(document.createElement('div')),canvas=box.appendChild(Object.assign(document.createElement('canvas'),{width:180,height:270}));
     const outside=box.appendChild(document.createElement('canvas'));
     const data={...ShooterStages,...ShooterWorlds,...ShooterBosses},fighters=ShooterSquad.ORDER?[...ShooterSquad.KINDS,...ShooterSquad.ORDER]:ShooterSquad.KINDS,view=ShooterGame.createView(canvas),pilot=ShooterPilot.create(),phases=new Set(),stages=new Set(),powers=[...ShooterPowers.KINDS];
     let total=0;
     // A boss is met twice: by the strongest ship, and by a bare one, so that each phase lasts long enough to show itself.
     for(const [round,wings] of (boss?[[0,['star+star','star+crab']],[1,[]]]:[[0,[]]])){
      const g=ShooterCore.createGame({data,difficulty,seed:3+round,start:id,practice:!!boss,wings});
      let phase=-1,since=0,beyond=0;const seconds=boss?(difficulty==='drift'?110:80):difficulty==='drift'||difficulty==='abyss'?32:22;
      for(let f=1;f<=seconds*60&&g.state!=='done'&&beyond<600;f++){
       if(g.stage.id!==id){beyond++;if(!boss)break;}stages.add(g.stage.id);
       g.lives=9;if(g.state==='ending'&&g.stage.onward)g.onward();
       const b=g.boss;if(b.on){phases.add(`${g.stage.id}:${b.phase+1}`);if(b.phase!==phase){phase=b.phase;since=f;}if(f-since>(round?16:22)*60&&!b.dying&&!g.stage.id.startsWith('x'))b.hp=Math.min(b.hp,1);}
       if(!boss&&f%240===0){const kinds=[...powers,'capsule','luna'],kind=kinds[(f/240+id.length+difficulty.length)%kinds.length|0];Object.assign(g.items[0],{on:true,kind,x:g.ship.x,y:150,vx:0,vy:30,t:0});}
       if(!boss&&f%400===0&&g.strays?.[0]){const kind=fighters[(f/400+id.length)%fighters.length|0];Object.assign(g.strays[0],{on:true,kind,x:g.ship.x,y:g.ship.y-30,vx:0,vy:10,t:0,waits:false});}
       if(f%900===300&&g.state==='play'){g.take('echo');g.take(powers[(f/900|0)%powers.length]);}
       let hands=pilot.fly(g);
       if(g.stage.id==='x2'&&b.on&&b.wake?.gone)hands={...hands,fire:false,tap:false,drag:0,lift:0,move:Math.abs(b.x-g.ship.x)>2?Math.sign(b.x-g.ship.x):0,climb:Math.abs(b.y-g.ship.y)>2?Math.sign(g.ship.y-b.y):0};
       g.step(hands);g.step(pilot.fly(g));for(let i=0;i<g.eventCount;i++)view.show(g.events[i],g);g.drain();view.step(1/60,g);if(f%3===0){view.draw(g,f/60);total++;}
       if(f%300===0)await new Promise(r=>setTimeout(r));
      }
     }
     box.remove();return {phases:[...phases],frames:total};
    },job);}catch(e){errors.push(`${name}: ${e.message.split('\n')[0]}`);console.log(`could not fly ${name}: ${e.message.split('\n')[0]}`);await take(page);continue;}
    for(const p of note.phases)scenes.add(`${p} ${job.difficulty}`);
    await take(page);console.log(`flew ${name}: ${note.frames} frames ${note.phases.join(' ')}`);
   }
   await context.close();
  };
  await Promise.all([worker(),worker(),worker()]);
 };

 /* The menus, hangar, cards, scores and ending of Kaleidovoid, as a player sees them, and the demo in the card. */
 const menus=async()=>{
  for(const [w,h,ratio] of [[1440,900,1],[1300,760,1.75],[390,844,3]]){
   const phone=w<500,{context,page}=await open({viewport:{width:w,height:h},deviceScaleFactor:ratio,...(phone&&{hasTouch:true,isMobile:true})});
   await page.locator('.maze-card').scrollIntoViewIfNeeded();await scene(page,`card ${ratio}`);await page.waitForFunction(()=>window.ShooterGame,null,{timeout:60000});await page.waitForTimeout(5000);found.push(...await page.evaluate(beside,`card ${ratio}`));await take(page);
   await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');
   const look=async(name,ms=2500)=>{await scene(page,`${name} ${ratio}`);await page.waitForTimeout(ms);found.push(...await page.evaluate(beside,`${name} ${ratio}`));await take(page);};
   const act=a=>page.evaluate(a=>{const el=[...document.querySelectorAll(`.kv-screen [data-act="${a}"]`)][0];if(!el)return false;el.click();return true;},a);
   await look('title',6000);
   for(const s of ['modes','map','scores']){if(await act(s))await look(s,3500);await act('title');}
   for(const s of ['mixtures','help','scores','sky','warning']){await act('title');await act('more');if(s==='mixtures')await look('more',2000);if(await act(s)){await look(s,3500);const topics=await page.evaluate(()=>[...document.querySelectorAll('.kv-screen [data-act="topic"], .kv-screen [data-act="mixture"], .kv-screen [data-act="leaf"]')].map((e,i)=>i));for(const i of topics.slice(0,8)){await page.evaluate(i=>document.querySelectorAll('.kv-screen [data-act="topic"], .kv-screen [data-act="mixture"], .kv-screen [data-act="leaf"]')[i]?.click(),i);await look(`${s} leaf ${i}`,900);}}await page.keyboard.press('Escape');}
   await act('title');await act('map');for(const id of ['3-1','5-1','7-1','10-1','x2']){await page.evaluate(id=>document.querySelector(`.kv-screen [data-act="stop"][data-value="${id}"]`)?.click(),id);await look(`map ${id}`,1500);}
   await act('title');if(await act('play')){await page.waitForTimeout(400);await look('story card',1500);}
   await page.evaluate(()=>{const g=ShooterGame.game;if(!g)return;g.begin('3-1');g.timer=.05;g.ship.safe=1e9;});await page.waitForTimeout(1500);
   await page.evaluate(()=>{const g=ShooterGame.game;['star','crab'].forEach((kind,i)=>Object.assign(g.strays[i],{on:true,kind,x:g.ship.x,y:g.ship.y,vx:0,vy:0,t:0,waits:false}));g.take('prism');g.take('echo');});await look('play',2500);
   await page.keyboard.press('p');await look('paused');await page.evaluate(()=>document.querySelector('.kv-screen [data-act="resume"]')?.click());
   await page.evaluate(()=>{ShooterGame.game.state='over';});await look('over',3000);
   await act('title');await page.evaluate(()=>{ShooterGame.close();});await page.waitForTimeout(300);
   await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');await act('play');await page.waitForTimeout(500);
   await page.evaluate(()=>{const g=ShooterGame.game;g.begin('7-F');g.timer=.05;g.ship.safe=1e9;g.lives=9;});await page.waitForTimeout(3000);await page.evaluate(()=>{const g=ShooterGame.game;g.boss.on=false;g.state='ending';});await look('ending',6000);
   await context.close();
  }
 };

 /* The level select, from wherever the game was left. */
 const levels=async page=>{await page.evaluate(()=>window.MazeGame.stop());await page.waitForFunction(()=>!document.querySelector('.maze-dialog')?.open);
  // The game hears of its closing a moment later; a click before that is lost.
  for(let go=0;;go++){await page.waitForTimeout(500);await page.evaluate(()=>{if(!document.querySelector('.maze-dialog')?.open)document.querySelector('#maze-levels').click();});try{await page.waitForSelector('.maze-screens [data-level]',{state:'attached',timeout:20000});return;}catch(e){if(go===4)throw e;await page.evaluate(()=>window.MazeGame.stop());}}};

 /* Every level of aMAZEment, its bosses, its menus, cards, scores and endings. */
 const maze=async()=>{
  const progress=JSON.stringify({version:1,open:27,cleared:Array.from({length:27},(_,i)=>i),bosses:[],times:{},practice:{},achievements:['first','chain','calm','fruit','cork','past','help'],difficulty:'normal'});
  const enter=async(options)=>{const o=await open(options,'maze',{'arcadeCodes.maze':'9-3',mazeProgress:progress});await o.page.locator('#play-game').scrollIntoViewIfNeeded();await o.page.waitForFunction(()=>window.createMazeScreens&&window.createMazeSkin&&window.MazeLevels&&window.createMazeFinaleView,null,{timeout:60000});await o.page.evaluate(()=>{const make=PacmanCore.createGame;PacmanCore.createGame=options=>{const game=make(options);if(!options.pilot)window.run=game;return game;};});await o.page.waitForTimeout(400);return o;};
  const ids=await (async()=>{const {context,page}=await enter();const ids=await page.evaluate(()=>MazeLevels.ALL.map(s=>[s.id,!!s.boss]));await context.close();return ids;})();
  const only=process.env.STAGES?.split(','),jobs=ids.filter(([id])=>!only||only.includes(id));
  const worker=async()=>{
   const {context,page}=await enter();await take(page);
   for(let job;(job=jobs.shift());){
    const [id,boss]=job;await scene(page,`maze ${id}`);
    await levels(page);
    const there=await page.evaluate(id=>{const el=document.querySelector(`[data-level="${id}"]`);if(!el)return false;el.focus();const go=[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Start');go?.click();return !!go;},id);
    if(!there){console.log(`maze ${id}: not in the level select`);await page.evaluate(()=>MazeGame.stop());continue;}
    // Somebody keeps moving, nobody is caught for good, and a boss is bitten now and then so that every part of it is seen.
    const keys=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
    for(let i=0;i<(boss?46:14);i++){
     await page.keyboard.press(keys[(i*7+(i>>2))%4]);await page.waitForTimeout(500);
     await page.evaluate(({i,boss})=>{const g=window.run;if(!g)return;g.lives=9;if(boss&&i%11===10&&g.boss?.hp>1){const other=g.ghosts.find(x=>x.boss);if(other){g.i=other.i;g.hurtBoss(other);}}if(i===4&&g.ghosts){g.fright=6;for(const x of g.ghosts)if(x.state==='hunt')x.scared=true;}},{i,boss});
    }
    await take(page);
    await page.evaluate(()=>MazeGame.stop());await page.waitForTimeout(300);console.log(`played ${id}`);
   }
   await context.close();
  };
  await Promise.all([worker(),worker(),worker()]);
  if(only)return;
  for(const [w,h,ratio] of [[1440,900,1],[1300,760,1.75],[390,844,3]]){
   const phone=w<500,{context,page}=await enter({viewport:{width:w,height:h},deviceScaleFactor:ratio,...(phone&&{hasTouch:true,isMobile:true})});
   const look=async(name,ms=2500)=>{await scene(page,`maze ${name} ${ratio}`);await page.waitForTimeout(ms);found.push(...await page.evaluate(beside,`maze ${name} ${ratio}`));await take(page);};
   await look('card',4000);
   await page.locator('#play-game').click();await look('title',5000);
   const act=name=>page.evaluate(name=>{const b=document.querySelector(`.maze-screens [data-act="${name}"]`);if(!b)return false;b.click();return true;},name);
   for(const way of [['map'],['scores'],['modes'],['more'],['more','awards']]){
    let there=true;for(const name of way){there=await act(name)&&there;await page.waitForTimeout(500);}
    if(!there){console.log(`maze menu without ${way.join('>')}`);continue;}
    const name=way.join(' ');await look(name,2500);for(let k=0;k<3;k++){await page.keyboard.press('ArrowRight');await look(`${name} ${k}`,500);}
    for(let k=0;k<way.length;k++){await act('title');await page.waitForTimeout(500);}
   }
   await page.evaluate(()=>MazeGame.stop());await page.waitForTimeout(300);
   await page.locator('#maze-levels').click();await look('levels',3000);
   for(const id of ['2-3','6-3','9-3']){await levels(page);await page.evaluate(id=>{document.querySelector(`[data-level="${id}"]`).focus();[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Start')?.click();},id);await page.waitForTimeout(2600);await page.keyboard.press('p');await look(`paused ${id}`,900);await page.keyboard.press('p');await page.waitForTimeout(300);
    await page.evaluate(()=>{const g=window.run;if(g){g.lives=1;g.state='over';}});await look(`over ${id}`,3000);await page.evaluate(()=>MazeGame.stop());await page.waitForTimeout(300);}
   for(const id of ['1-3','2-3','3-3','4-3','5-3','6-3','7-3','8-3','9-3','256']){
    await levels(page);
    if(!await page.evaluate(id=>{const el=document.querySelector(`[data-level="${id}"]`);if(!el)return false;el.focus();[...document.querySelectorAll('.maze-screens button')].find(b=>b.textContent==='Start')?.click();return true;},id))continue;
    await page.waitForTimeout(3200);await page.evaluate(()=>{if(window.run)window.run.state='won';});
    for(let k=0;k<4;k++){await look(`scene ${id} ${k}`,2200);}
    await page.evaluate(()=>MazeGame.stop());await page.waitForTimeout(300);
   }
   await context.close();
  }
 };

 try{
  await part('fly',fly);await part('menus',menus);await part('maze',maze);
 }finally{await browser.close();}
 /* One line for each place and kind. */
 const rows=new Map();
 for(const r of found){const key=`${r.kind}|${r.at}|${r.from||''}`;let row=rows.get(key);if(!row)rows.set(key,row={kind:r.kind,at:r.at,from:r.from,part:r.part,onto:r.onto,size:r.size,detail:r.detail,scenes:new Set(),n:0,rx:[r.rx,r.rx],ry:[r.ry,r.ry]});row.scenes.add(r.scene);row.n+=r.n;if(r.rx){row.rx=[Math.min(row.rx[0]??r.rx,r.rx),Math.max(row.rx[1]??r.rx,r.rx)];row.ry=[Math.min(row.ry[0]??r.ry,r.ry),Math.max(row.ry[1]??r.ry,r.ry)];}}
 const all=[...rows.values()].map(r=>({...r,scenes:[...r.scenes],exempt:EXEMPT.find(e=>e.at.test(r.at))?.name,others:OTHERS.find(e=>e.at.test(r.at)&&(!e.from||e.from===r.from))?.name}));
 if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify({scenes:[...scenes],rows:all,errors},null,1));
 const wrong=all.filter(r=>!r.exempt&&!r.others);
 console.log(`${scenes.size} scenes, ${all.length} places, ${wrong.length} faults, ${all.filter(r=>r.others).length} left to others, ${all.filter(r=>r.exempt).length} exempt`);
 for(const r of wrong.slice(0,80))console.log(`${r.kind}: ${r.at} | ${r.from||''} ${r.detail} | ${r.scenes.slice(0,4).join(', ')} (${r.scenes.length})`);
 for(const r of all.filter(r=>r.others).slice(0,40))console.log(`left to others (${r.others}) ${r.kind}: ${r.at} | ${r.from||''} ${r.detail} | ${r.scenes[0]}`);
 if(process.env.ALL)return;
 assert.deepEqual(errors,[]);assert.equal(wrong.length,0);console.log('PASS: one pixel size in everything that is drawn.');
})().catch(e=>{console.error(e.message.slice(0,4000));process.exit(1);});

/*
 * Kaleidovoid's reading pages: How to play, the mixtures and fighters, the endings. Everything on them can be reached with keys, a mouse and a finger.
 *   SITE_URL=http://127.0.0.1:8000/ [PART=help|mixtures|ending|turning|flash] [SHOTS=dir] node tests/shooter-pages.browser.cjs
 */
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright'),throughWarning=require('./through-warning.cjs');
const site=process.env.SITE_URL||'http://127.0.0.1:8000/',DESK={viewport:{width:1440,height:900}},phone=(width,height,more)=>({viewport:{width,height},deviceScaleFactor:2,hasTouch:true,isMobile:true,...more});
(async()=>{
 const browser=process.env.BROWSER==='webkit'?await webkit.launch():await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const open=async (options,first)=>{
  const context=await browser.newContext(options),page=await context.newPage(),errors=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  if(first)await page.addInitScript(first);
  await page.addInitScript(()=>{Object.assign(localStorage,{arcadeGame:'shooter',shooterMixtures:'prism+echo',shooterPowers:'prism,echo',shooterFighters:'star'});});
  await page.goto(site,{waitUntil:'domcontentloaded'});await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.ShooterGame,null,{timeout:60000});await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');
  // Presses the middle of what is seen, as a hand does; a covered button would not hear it.
  const press=async selector=>{const b=await page.locator(selector).boundingBox();assert(b,`${selector} is there`);const at=[b.x+b.width/2,b.y+b.height/2];if(options.hasTouch)await page.touchscreen.tap(...at);else await page.mouse.click(...at);await page.waitForTimeout(150);};
  const done=async()=>{assert.deepEqual(errors,[]);await context.close();};
  return {page,press,done};
 };
 const state=page=>page.evaluate(()=>document.querySelector('.kv-dialog').dataset.state),focus=page=>page.evaluate(()=>{const {act,value}=document.activeElement.dataset;return value||act;});
 const to=async(page,press,name)=>{await press('.kv-screen [data-act="more"]');await press(`.kv-screen [data-act="${name}"]`);assert.equal(await state(page),name);await page.waitForTimeout(400);};
 // Drawn, inside the window, none over another or over Close and the sound, and wide enough for a finger.
 const fits=async(page,what)=>{
  const wrong=await page.evaluate(()=>{
   const screen=document.querySelector('.kv-screen'),laid=[...screen.querySelectorAll('button.is-laid')],others=[...document.querySelectorAll('.kv-dialog button, .kv-dialog a')].filter(b=>!screen.contains(b)&&b.getClientRects().length),out=screen.hasAttribute('data-drawn')?[]:['not drawn'],rect=b=>b.getBoundingClientRect(),name=b=>b.dataset.value||b.dataset.act||b.textContent.trim();
   for(const b of laid){const r=rect(b);if(r.width<43.5||r.height<43.5)out.push(`${name(b)} is ${r.width}x${r.height}`);if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(`${name(b)} leaves the window`);
    for(const o of [...laid.slice(laid.indexOf(b)+1),...others]){const q=rect(o);if(Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)out.push(`${name(b)} lies over ${name(o)}`);}}
   return out;
  });
  assert.deepEqual(wrong,[],what);
 };
 const shot=(page,name)=>process.env.SHOTS&&page.screenshot({path:`${process.env.SHOTS}/${name}.png`});
 const parts={
  async help(){
   const TOPICS=['fly','chain','beat','captors','fuse','power','capsules'];
   for(const [name,options] of [['desktop',DESK],['phone',phone(390,844)],['small',phone(320,568,{reducedMotion:'reduce'})],['wide',phone(844,390)]]){
    const {page,press,done}=await open(options);await to(page,press,'help');await fits(page,`help, ${name}`);
    for(const id of TOPICS){await press(`.kv-screen [data-value="${id}"]`);assert.equal(await focus(page),id,'a press chooses it');}
    assert.equal(await page.locator('.kv-help li').count(),7);assert.match(await page.locator('.kv-help').textContent(),/Captors Shoot one down, and the fighter it holds flies beside you\./,'the words are on the page');
    const auto=page.locator('.kv-screen [data-act="auto"]'),was=await auto.getAttribute('aria-pressed');await press('.kv-screen [data-act="auto"]');assert.notEqual(await auto.getAttribute('aria-pressed'),was);
    await press('.kv-screen [data-value="fuse"]');await shot(page,`help-${name}`);await press('.kv-screen [data-act="title"]');assert.equal(await state(page),'title');await done();
   }
   const {page,press,done}=await open(DESK);await to(page,press,'help');await page.locator('.kv-screen [data-value="fly"]').focus();
   for(const id of TOPICS.slice(1)){await page.keyboard.press('ArrowRight');assert.equal(await focus(page),id);}
   await page.keyboard.press('ArrowDown');assert.match(await focus(page),/auto|tube/);await page.keyboard.press('Escape');assert.equal(await state(page),'title');await done();
  },
  async mixtures(){
   for(const [name,options] of [['desktop',DESK],['phone',phone(390,844)],['small',phone(320,568,{reducedMotion:'reduce'})],['wide',phone(844,390)]]){
    const {page,press,done}=await open(options);await to(page,press,'mixtures');const all=await page.locator('.kv-mix').evaluateAll(list=>list.map(b=>b.dataset.value)),seen=new Set();
    for(let tray=0;tray<30&&seen.size<all.length;tray++){
     await fits(page,`mixtures, ${name}, tray ${tray+1}`);const here=await page.locator('.kv-mix.is-laid').evaluateAll(list=>list.map(b=>b.dataset.value));
     for(const id of [here[0],here.at(-1)]){await press(`.kv-mix[data-value="${id}"]`);assert.equal(await page.locator('.kv-mix[data-chosen]').getAttribute('data-value'),id);}
     here.forEach(id=>seen.add(id));await press('.kv-screen [data-act="leaf"][data-value="1"]');await page.waitForTimeout(150);
    }
    assert.deepEqual([...seen].sort(),[...all].sort(),`every one has been on a tray, ${name}`);
    // What nobody has found gives neither its name nor its picture away.
    const secrets=await page.locator('.kv-mix:not(.is-found):not(.is-hinted)').evaluateAll(list=>list.filter(b=>b.querySelector('canvas')||!/^\?*\s*(Not found yet)?\.?$/i.test(b.textContent.trim())).map(b=>b.textContent));assert.deepEqual(secrets,[]);
    await page.locator('[data-value="prism+echo"]').focus();await page.waitForTimeout(200);assert(await page.locator('[data-value="prism+echo"]').evaluate(b=>b.matches('.is-laid')),'the tray follows the focus');assert.match(await page.locator('.kv-pick').textContent(),/^Kaleidoscope/);
    await shot(page,`mixtures-${name}`);await press('.kv-screen [data-act="title"]');assert.equal(await state(page),'title');await done();
   }
   const {page,press,done}=await open(DESK);await to(page,press,'mixtures');const all=await page.locator('.kv-mix').evaluateAll(list=>list.map(b=>b.dataset.value));await page.locator('.kv-mix').first().focus();
   for(const id of all.slice(1)){await page.keyboard.press('ArrowRight');assert.equal(await focus(page),id,'the arrow goes on, over the edge of a tray too');}
   await page.keyboard.press('Escape');assert.equal(await state(page),'title');await done();
  },
  async ending(){
   // [the ending, how a game gets there, its headline, its buttons]
   const ENDINGS=[['woke',null,/You woke up/,['onward','finish','again']],['free','free',/./,['finish','again']],['out','out',/./,['finish','again']],['kept','kept',/./,['finish','again']],['side','',/The other side/,['again','finish']]];
   for(const [name,options] of [['desktop',DESK],['phone',phone(390,844)],['small',phone(320,568,{reducedMotion:'reduce'})],['wide',phone(844,390)]])for(const [id,outcome,head,acts] of ENDINGS){
    const {page,press,done}=await open(options);await press('.kv-screen [data-act="play"]');await page.waitForFunction(()=>ShooterGame.game?.state==='play');
    await page.evaluate(outcome=>{const g=ShooterGame.game;g.score=123450;if(outcome===null)g.begin('7-F');else if(outcome)g.outcome=outcome;g.state='ending';},outcome);
    if(outcome===null){await page.waitForTimeout(800);if(await state(page)!=='ending')await page.keyboard.press('Enter');}
    await page.waitForSelector('.kv-dialog[data-state="ending"]');await page.waitForTimeout(700);await fits(page,`${id}, ${name}`);assert.match(await page.locator('.kv-screen h3').textContent(),head);
    assert.deepEqual(await page.locator('.kv-screen button.is-laid').evaluateAll(list=>list.map(b=>b.dataset.act)),['turn',...acts]);assert.equal(await focus(page),'turn');await shot(page,`ending-${id}-${name}`);
    if(name==='desktop'){const met=new Set([await focus(page)]);for(const key of ['ArrowDown','ArrowDown','ArrowRight','ArrowLeft']){await page.keyboard.press(key);met.add(await focus(page));}assert.deepEqual([...met].sort(),['turn',...acts].sort(),'the arrows reach every button');}
    // Told a few rows at a time: a press turns the page, the last one leads on to the choice, and the page itself always holds every word.
    await page.waitForTimeout(1500);const whole=await page.locator('.kv-screen p').allTextContents();let turns=0;
    while(await page.locator('.kv-screen [data-act="turn"]').textContent()==='Next'&&turns<9){await press('.kv-screen [data-act="turn"]');turns++;await shot(page,`ending-${id}-${name}-${turns+1}`);}
    assert(turns>=2&&turns<6,`${turns} turns`);assert.equal(await focus(page),acts[0],'then the choice');assert.deepEqual(await page.locator('.kv-screen p').allTextContents(),whole);
    await page.waitForTimeout(1000);/* the choice does not hear a press in its first moments */await press('.kv-screen [data-act="finish"]');assert.notEqual(await state(page),'ending');await done();
   }
  },
  async turning(){
   // Side is the ending whose first choice starts a new round: quick presses on Next must stop at the choice. Enter, the pad and a finger.
   const ended=async(page,press,outcome)=>{await press('.kv-screen [data-act="play"]');await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.evaluate(o=>{ShooterGame.game.outcome=o;ShooterGame.game.state='ending';},outcome);await page.waitForSelector('.kv-dialog[data-state="ending"]');await page.waitForTimeout(1300);};
   const word=page=>page.locator('.kv-screen [data-act="turn"]').textContent();
   const pad=()=>{const buttons=Array.from({length:17},()=>({pressed:false,value:0}));window.hold=on=>{buttons[0].pressed=on;};navigator.getGamepads=()=>[{axes:[0,0,0,0],buttons,mapping:'standard'}];};
   for(const [how,options,first] of [['Enter',DESK],['pad',DESK,pad],['finger',phone(390,844)]]){
    const {page,press,done}=await open(options,first);await ended(page,press,'');
    const go=how==='Enter'?()=>page.keyboard.press('Enter'):how==='pad'?async()=>{await page.evaluate(()=>window.hold(true));await page.waitForTimeout(70);await page.evaluate(()=>window.hold(false));await page.waitForTimeout(70);}:()=>press('.kv-screen [data-act="turn"]');
    for(let i=0;i<9&&await word(page)==='Next';i++)await go();
    assert.equal(await word(page),'Read again',how);if(how!=='finger'){await go();await page.waitForTimeout(100);}
    assert.equal(await state(page),'ending',`${how}: a quick second press starts nothing`);assert.equal(await focus(page),'again');assert.equal(await page.evaluate(()=>ShooterGame.game.loop),0);
    await page.waitForTimeout(1000);if(how==='finger')await press('.kv-screen [data-act="again"]');else await go();await page.waitForFunction(()=>ShooterGame.game.loop===1);await done();
   }
  },
  async flash(){
   // The light of 20 by 30 fields of the picture, frame by frame: a flash is up and down again by a tenth of full light. At most two a second in any field.
   for(const outcome of ['','free','out','kept',null]){
    const {page,press,done}=await open(DESK,()=>{const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){const root=attach.call(this,o);if(this.className==='arcade-menu')window.sheet=root;return root;};});
    await press('.kv-screen [data-act="play"]');await page.waitForFunction(()=>ShooterGame.game?.state==='play');await page.evaluate(o=>{const g=ShooterGame.game;if(o===null)g.begin('7-F');else g.outcome=o;g.state='ending';},outcome);
    if(outcome===null){await page.waitForTimeout(800);await page.keyboard.press('Enter');}await page.waitForSelector('.kv-dialog[data-state="ending"]');
    const {most,frames}=await page.evaluate(async()=>{
     const W=20,H=30,c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true}),fields=Array.from({length:W*H},()=>({low:9,high:-1,way:0,at:[]})),lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;let most=0,frames=0;
     for(const start=performance.now();performance.now()-start<5000;){const now=await new Promise(requestAnimationFrame);x.drawImage(window.sheet.querySelector('canvas'),0,0,W,H);const d=x.getImageData(0,0,W,H).data;frames++;
      fields.forEach((f,i)=>{const l=.2126*lin(d[i*4])+.7152*lin(d[i*4+1])+.0722*lin(d[i*4+2]);f.low=Math.min(f.low,l);f.high=Math.max(f.high,l);
       if(f.way<=0&&l-f.low>=.1){if(f.way)f.at.push(now);f.way=1;f.low=f.high=l;}else if(f.way>=0&&f.high-l>=.1){if(f.way)f.at.push(now);f.way=-1;f.low=f.high=l;}
       most=Math.max(most,f.at.filter(t=>now-t<1000).length/2);});}
     return {most,frames};
    });
    console.log(`flash ${outcome===null?'woke':outcome||'side'}: ${most} a second at most, ${frames} frames`);assert(frames>30,'enough frames to see one');assert(most<=2);await done();
   }
  }
 };
 try{for(const [name,run] of Object.entries(parts))if(!process.env.PART||process.env.PART.split(',').includes(name)){await run();console.log('ok',name);}console.log('PASS');}
 finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

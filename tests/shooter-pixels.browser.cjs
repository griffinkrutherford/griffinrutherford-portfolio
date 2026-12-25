/* Kaleidovoid on whole pixels: picture, letters, icons and Luna's card at every common screen scale, and nothing cut off or pushed out.
   Serve the site, then: node tests/shooter-pixels.browser.cjs  (BROWSER=webkit, SCREENSHOT_DIR for pictures, ONLY=desk1,phone2) */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),throughWarning=require('./through-warning.cjs'),fs=require('node:fs');
const SIZES=[['desk1',1440,900,1],['laptop1',1280,720,1],['desk125',1440,900,1.25],['desk15',1440,900,1.5],['desk175',1300,760,1.75],['desk2',1440,900,2],['desk26',1280,800,2.625],
 ['phone2',390,844,2],['phone26',412,915,2.625],['phone3',390,844,3],['small2',320,568,2],['slim1',390,844,1],['side3',844,390,3]];
(async()=>{
 const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),root=process.env.SITE_URL||'http://127.0.0.1:8796/',out=process.env.SCREENSHOT_DIR,only=process.env.ONLY?.split(','),found=[];if(out)fs.mkdirSync(out,{recursive:true});
 for(const [name,width,height,ratio] of SIZES){
  if(only&&!only.includes(name))continue;
  const phone=width<500||height<500,context=await browser.newContext({viewport:{width,height},deviceScaleFactor:ratio,...(phone&&{hasTouch:true,isMobile:true})}),page=await context.newPage(),errors=[];await throughWarning(page);page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  await page.addInitScript(()=>{localStorage.arcadeGame='shooter';localStorage.shooterFighters='star,crab,book,star+crab,crab+book,star+moth';localStorage.shooterMixtures='prism+echo';});
  await page.goto(root);await page.locator('.maze-card').scrollIntoViewIfNeeded();await page.waitForFunction(()=>window.ShooterGame,null,{timeout:60000});await page.evaluate(()=>ShooterGame.open());await page.waitForSelector('.kv-dialog[data-state="title"]');await page.waitForTimeout(700);
  const check=async screen=>{
   await page.waitForTimeout(250);if(out)await page.screenshot({path:`${out}/${name}-${screen}.png`});
   const bad=await page.evaluate(({screen,phone})=>{
    const d=devicePixelRatio,bad=[],whole=v=>Math.abs(v-Math.round(v))<.04,box=document.querySelector('.kv-stage canvas').getBoundingClientRect(),panel=document.querySelector('.kv-panel').getBoundingClientRect(),sheet=document.querySelector('.kv-screen'),named=e=>`${e.className||e.tagName} "${e.textContent.trim().slice(0,20)}"`;
    const name=document.querySelector('.kv-cabinet strong'),arrow=document.querySelector('.kv-cabinet .arcade-arrow');if(name&&arrow&&name.getBoundingClientRect().width&&name.getBoundingClientRect().left<arrow.getBoundingClientRect().right)bad.push('the name lies under the arrow');
    const logo=document.querySelector('.kv-logo');if(logo){const b=logo.getBoundingClientRect(),dot=parseFloat(logo.style.getPropertyValue('--dot'));if(!logo.matches('.is-sign')||![b.left*d,b.top*d,dot*d].every(whole)||b.width<dot*ArcadeLettering.W-.1||b.left<logo.parentElement.getBoundingClientRect().left||b.right>logo.parentElement.getBoundingClientRect().right)bad.push(`the title: ${b.left*d}, ${b.top*d}, a dot of ${dot*d}, ${b.width/dot} dots wide`);}
    if(![box.left*d,box.top*d,box.width*d/180,box.height*d/270].every(whole))bad.push(`the picture: ${box.left*d}, ${box.top*d}, ${box.width*d/180} to a pixel`);
    if(panel.top<-1||panel.bottom>innerHeight+1)bad.push(`the panel: ${panel.top} to ${panel.bottom} of ${innerHeight}`);
    for(const e of document.querySelectorAll('.kv-dialog *')){
     const r=e.getBoundingClientRect(),style=getComputedStyle(e);if(r.width<=1||e.closest('[hidden], .visually-hidden, .kv-around')||style.visibility==='hidden')continue;
     if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){
      if(!whole(parseFloat(style.fontSize)*d/8))bad.push(`letters of ${parseFloat(style.fontSize)*d}: ${named(e)}`);
      if(!e.matches('.is-sign')&&e.scrollWidth>e.clientWidth+2&&style.display!=='inline'&&e.clientWidth)bad.push(`too wide: ${named(e)}`);
     }
     // The sky around the playfield is drawn in whole game pixels, so its last column may run past the edge of the screen.
     if((r.right>innerWidth+1||r.left<-1)&&!e.matches('.kv-around, .arcade-booth *'))bad.push(`outside: ${named(e)}`);
     if(e.tagName==='CANVAS'&&!e.closest('.kv-stage')&&!e.matches('.glass-lens')&&!whole(r.width*d/e.width))bad.push(`an icon at ${r.width*d/e.width}: ${e.className} ${e.width}`);
     if(e.matches('.kv-side .glass-btn')&&r.bottom>innerHeight+1)bad.push(`below the window: ${named(e)}`);
    }
    if(!sheet.hidden){
     if(sheet.scrollWidth>sheet.clientWidth+1)bad.push(`the screen is ${sheet.scrollWidth} wide in ${sheet.clientWidth}`);
     if(sheet.clientHeight<panel.height*.6)bad.push(`the screen is only ${sheet.clientHeight} high in ${panel.height}`);
    }
    const luna=document.querySelector('.luna-card');if(luna&&luna.scrollWidth>luna.clientWidth+1)bad.push(`Luna: ${luna.scrollWidth} in ${luna.clientWidth}`);
    if(screen==='title'&&!phone&&sheet.scrollHeight>sheet.clientHeight+1)bad.push(`the title needs ${sheet.scrollHeight} of ${sheet.clientHeight}`);
    return [...new Set(bad)];
   },{screen,phone});
   for(const b of bad)found.push(`${name} ${screen}: ${b}`);
  };
  const act=a=>page.locator(`.kv-screen [data-act="${a}"]`).first().click();
  await check('title');for(const s of ['modes','map','more','mixtures','help','scores']){if(['mixtures','help'].includes(s))await act('more');await act(s);await check(s);await act('title');}
  await act('play');await page.evaluate(()=>{const g=ShooterGame.game;g.begin('3-1');g.timer=.05;g.ship.safe=1e9;});await page.waitForFunction(()=>ShooterGame.game.state==='play');
  await page.evaluate(()=>{const g=ShooterGame.game;['star','crab'].forEach((kind,i)=>Object.assign(g.strays[i],{on:true,kind,x:g.ship.x,y:g.ship.y,vx:0,vy:0,t:0,waits:false}));});await page.waitForFunction(()=>ShooterGame.game.ship.ships===3);
  await page.evaluate(()=>{ShooterGame.game.ship.safe=1e9;ShooterGame.game.take('prism');ShooterGame.game.take('echo');});await page.waitForTimeout(500);await check('play');await page.keyboard.press('p');await check('paused');
  await page.locator('.kv-screen [data-act="resume"]').click();await page.evaluate(()=>{ShooterGame.game.state='over';});await page.waitForSelector('.kv-dialog[data-state="over"]');await check('over');
  found.push(...errors.map(e=>`${name}: ${e}`));await context.close();console.log('looked at',name);
 }
 await browser.close();assert.deepEqual(found,[]);console.log('PASS');
})().catch(e=>{console.error(e.message.slice(0,6000));process.exit(1);});

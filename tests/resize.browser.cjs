/* Boxes that are watched and resized: Safari reports an endless loop when a game answers a size from inside its own observer.
   Serve the site, then: BROWSER=webkit node tests/resize.browser.cjs. The turning machines need the graphics card, so Chromium is started with it. ROUNDS=6 fresh pages each: a phone that is turned while playing,
   machines that arrive late, and plain loads. Every size must be right a second later. */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const throughWarning=require('./through-warning.cjs');
const {readFileSync,readdirSync}=require('node:fs'),path=require('node:path');
(async()=>{
 // Every box of the games is watched through Arcade.watchSize; js/pacman.js has a short stand-in, because legacy/ has no js/arcade.js.
 const js=path.join(__dirname,'../js'),own=readdirSync(js).filter(f=>/^(arcade|shooter|maze|pacman)/.test(f)&&/new ResizeObserver/.test(readFileSync(path.join(js,f),'utf8')));
 if(!process.env.BEFORE)assert.deepEqual(own.sort(),['arcade.js','pacman.js']);
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',rounds=Number(process.env.ROUNDS||6),browser=await (process.env.BROWSER==='webkit'?webkit.launch():chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']})),failed={turned:0,late:0,loaded:0},errors=[];
 const open=async(size,delay,scale=3)=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,isMobile:true,deviceScaleFactor:scale}),page=await context.newPage(),own=[];await throughWarning(page);page.on('pageerror',e=>own.push(e.message));
  await page.route('**/*',async r=>{const url=new URL(r.request().url());if(!/^(data|blob):$/.test(url.protocol)&&url.origin!==new URL(root).origin)return r.abort();if(delay&&/images\/arcade\//.test(url.pathname))await new Promise(done=>setTimeout(done,delay()));return r.continue().catch(()=>{});});
  await page.goto(new URL('index.html',root).href);await page.locator('.maze-card').scrollIntoViewIfNeeded();return {context,page,own};
 };
 // One second later everything has its right size: measuring again after a resize event, on the same screen, changes nothing.
 const settled=async(page,where)=>{
  await page.waitForTimeout(1000);
  const [before,after]=await page.evaluate(async()=>{
   const shape=()=>{const from=document.querySelector('dialog[open]')||document.querySelector('.maze-card'),o=from.getBoundingClientRect();return [from.dataset.state||'card',...[...from.querySelectorAll('canvas,button,[class*=stage],[class*=screen]')].map(t=>{const r=t.getBoundingClientRect();return `${t.tagName}.${t.className} ${[r.x-o.x,r.y-o.y,r.width,r.height].map(Math.round).join(' ')}`;})];};
   const a=shape();dispatchEvent(new Event('resize'));await new Promise(done=>setTimeout(done,400));return [a,shape()];});
  assert.equal(before[0],after[0],'still the same screen');assert(before.length>4,'there is something to measure');assert.deepEqual(before,after,`${where}: a size was left wrong`);
 };
 const turn=async page=>{for(const [width,height] of [[844,390],[390,844],[844,390],[390,844]]){await page.setViewportSize({width,height});await page.waitForTimeout(350);}};
 try{
  for(let i=0;i<rounds;i++){
   {const {context,page,own}=await open({width:390,height:844});await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');
    await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForTimeout(900);await turn(page);await page.keyboard.press('p');await page.waitForSelector('.kv-dialog[data-state="paused"]');await settled(page,'paused');if(own.length)failed.turned++;errors.push(...own);await context.close();}
   {const {context,page,own}=await open({width:390,height:844},()=>200+Math.random()*900);await page.locator('.arcade-bar .is-next').click();await turn(page);await page.waitForTimeout(1500);await turn(page);await settled(page,'card');if(own.length)failed.late++;errors.push(...own);await context.close();}
   for(const [size,scale] of [[{width:320,height:640},2],[{width:390,height:844},3],[{width:412,height:780},2.625]]){const {context,page,own}=await open(size,null,scale);await page.waitForSelector('.arcade-stage.has-turner');await settled(page,`loaded at ${size.width}`);if(own.length)failed.loaded++;errors.push(...own);await context.close();}
  }
  console.log(`pages with an error, of ${rounds}: turned while playing ${failed.turned}, machines late ${failed.late}, loaded ${failed.loaded} (three sizes a round)`);assert.deepEqual([...new Set(errors)],[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

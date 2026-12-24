/* Boxes that are watched and resized: Safari reports an endless loop when a game answers a size from inside its own observer.
   Serve the site, then: BROWSER=webkit node tests/resize.browser.cjs. ROUNDS=6 fresh pages each: a phone that is turned while playing,
   and machines that arrive late. */
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync,readdirSync}=require('node:fs'),path=require('node:path');
(async()=>{
 // Every box of the games is watched through Arcade.watchSize; js/pacman.js has a short stand-in, because legacy/ has no js/arcade.js.
 const js=path.join(__dirname,'../js'),own=readdirSync(js).filter(f=>/^(arcade|shooter|maze|pacman)/.test(f)&&/new ResizeObserver/.test(readFileSync(path.join(js,f),'utf8')));
 if(!process.env.BEFORE)assert.deepEqual(own.sort(),['arcade.js','pacman.js']);
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',rounds=Number(process.env.ROUNDS||6),browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch(),failed={turned:0,late:0},errors=[];
 const open=async(size,delay)=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,isMobile:true,deviceScaleFactor:3}),page=await context.newPage(),own=[];page.on('pageerror',e=>own.push(e.message));
  await page.route('**/*',async r=>{const url=new URL(r.request().url());if(!/^(data|blob):$/.test(url.protocol)&&url.origin!==new URL(root).origin)return r.abort();if(delay&&/images\/arcade\//.test(url.pathname))await new Promise(done=>setTimeout(done,delay()));return r.continue().catch(()=>{});});
  await page.goto(new URL('index.html',root).href);await page.locator('.maze-card').scrollIntoViewIfNeeded();return {context,page,own};
 };
 const turn=async page=>{for(const [width,height] of [[844,390],[390,844],[844,390],[390,844]]){await page.setViewportSize({width,height});await page.waitForTimeout(350);}};
 try{
  for(let i=0;i<rounds;i++){
   {const {context,page,own}=await open({width:390,height:844});await page.locator('.arcade-bar .is-next').click();await page.waitForSelector('.arcade-screen[data-state="ready"]');await page.locator('#play-game').click();await page.waitForSelector('.kv-dialog[data-state="title"]');
    await page.locator('.kv-dialog [data-act="play"]').click();await page.waitForTimeout(900);await turn(page);if(own.length)failed.turned++;errors.push(...own);await context.close();}
   {const {context,page,own}=await open({width:390,height:844},()=>200+Math.random()*900);await page.locator('.arcade-bar .is-next').click();await turn(page);await page.waitForTimeout(1500);await turn(page);if(own.length)failed.late++;errors.push(...own);await context.close();}
  }
  console.log(`pages with an error, of ${rounds}: turned while playing ${failed.turned}, machines late ${failed.late}`);assert.deepEqual([...new Set(errors)],[]);console.log('PASS');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

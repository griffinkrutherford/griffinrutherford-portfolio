/*
 * The two arcade apps in a browser: first visit, without a connection, a new version, a broken one, a full disk, installing, and the way back.
 * It brings its own server. APP=kaleidovoid|amazement and PART=offline|update|broken|off|room|install narrow it down.
 */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {serve,ROOT}=require('./arcade-app-server.cjs'),{APPS,plan}=require('../tools/arcade-app/build.cjs');
const out=process.env.SCREENSHOT_DIR||path.join(os.tmpdir(),'arcade-app-review');fs.mkdirSync(out,{recursive:true});
/* Not named Android: there the games ask for full screen, and a browser without a window then paints the page over the game. */
const PHONE={viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (Linux; a phone) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'};
const DIALOG={kaleidovoid:'.kv-dialog',amazement:'.maze-dialog'},MENU={kaleidovoid:'.kv-screen',amazement:'.maze-screens'},SLOW={timeout:120000};
/* The site as it would be after a change, as a map for the server: {file: new text}. */
function next(app,edit){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arcade-next-'));
 try{for(const part of ['index.html','js','css','fonts','audio','images/arcade','tools','kaleidovoid','amazement']){fs.mkdirSync(path.dirname(path.join(dir,part)),{recursive:true});execFileSync('cp',['-R',...(process.platform==='darwin'?['-c']:[]),path.join(ROOT,part),path.join(dir,part)]);}
  const changed=edit({read:file=>fs.readFileSync(path.join(dir,file),'utf8'),write:(file,text)=>fs.writeFileSync(path.join(dir,file),text)}),made=plan(app,dir);
  return {release:made.release,files:new Map([...changed.map(file=>[file,fs.readFileSync(path.join(dir,file))]),...Object.entries(made.out)])};
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
(async()=>{
 const browser=await chromium.launch({headless:true}),done=[];
 const world=async(app,options={})=>{
  const server=await serve(),context=await browser.newContext({...PHONE,...options}),errors=[];context.setDefaultTimeout(120000);
  const open=async()=>{const page=await context.newPage();page.on('pageerror',e=>errors.push(e.stack));await page.goto(`${server.url}${app}/`);await page.waitForSelector('.arcade-warning[open]',SLOW);return page;};
  const enter=async page=>{await page.waitForTimeout(450);await page.locator('[data-warning="go"]').click();await page.waitForSelector(`${DIALOG[app]}[open]`,SLOW);await page.waitForFunction(s=>document.querySelector(`${s} [data-act="play"]`),MENU[app],SLOW);};
  const start=async page=>{await page.locator(`${MENU[app]} [data-act="play"]`).evaluate(b=>b.click());await page.waitForFunction(d=>document.querySelector(d).dataset.state==='playing',DIALOG[app],SLOW);};
  const ready=page=>page.waitForFunction(()=>document.querySelector('.app-state').textContent==='Ready to play offline.',null,{timeout:240000});
  const saved=page=>page.evaluate(async name=>{const box=await caches.open(name);return (await box.keys()).map(r=>new URL(r.url).searchParams.get('kept')).filter(Boolean).sort();},`arcade-app:${app}`);
  return {server,context,errors,open,enter,start,ready,saved,mark:page=>page.evaluate(()=>document.documentElement.dataset.release),end:async()=>{await context.close();await server.stop();}};
 };
 /* For questions with an answer that takes time: page.waitForFunction would take the promise itself for a yes. */
 const until=async(page,ask,arg,what)=>{const end=Date.now()+120000;while(!await page.evaluate(ask,arg)){assert(Date.now()<end,what);await page.waitForTimeout(200);}};
 const state=(page,which)=>until(page,async w=>!!(await navigator.serviceWorker.getRegistration())?.[w],which,`a worker is ${which}`);
 const PARTS={
  async offline(app){
   const w=await world(app),{release}=plan(app),listed=new Set(release.files.map(([address])=>{const u=new URL(address,`${w.server.url}${app}/`);return u.pathname+u.search;}));
   let page=await w.open();
   assert.equal(await page.evaluate(d=>document.querySelector(d),DIALOG[app]),null,'the warning comes before the game');await page.screenshot({path:`${out}/${app}-warning.png`});
   await w.enter(page);await page.waitForTimeout(800);await page.screenshot({path:`${out}/${app}-first.png`});await w.start(page);await w.ready(page);
   assert.equal((await w.saved(page)).length,new Set(release.files.map(f=>f[1])).size,'everything of the list is kept, and nothing else');
   assert.deepEqual([...new Set(w.server.asked)].filter(url=>!listed.has(url)&&!url.endsWith('/sw.js')&&url!=='/favicon.ico'),[],'nothing is asked for that is not in the list');
   const home=await w.context.newPage();await home.goto(w.server.url,{waitUntil:'domcontentloaded'});assert.equal(await home.evaluate(()=>navigator.serviceWorker.controller),null,'the homepage has no worker');
   assert.deepEqual(await home.evaluate(async()=>(await navigator.serviceWorker.getRegistrations()).map(r=>new URL(r.scope).pathname)),[`/${app}/`]);await home.close();await page.close();
   // The line is cut: every connection is dropped.
   w.server.down=true;const failed=[];page=await w.open();page.on('requestfailed',r=>failed.push(r.url()));
   assert(await page.evaluate(()=>!!navigator.serviceWorker.controller));await w.enter(page);await w.start(page);
   if(app==='kaleidovoid')await page.evaluate(()=>window.ShooterPacks.fetch('x2'));
   const lost=await page.evaluate(async urls=>{const bad=[];for(const url of urls){const a=await fetch(url).catch(()=>null);if(!a?.ok)bad.push(url);}return bad;},release.files.map(f=>f[0]).filter(f=>f!=='./'));assert.deepEqual(lost,[],'every file is there without a connection');
   await page.waitForTimeout(1500);assert.equal(await page.evaluate(d=>document.querySelector(d).dataset.state,DIALOG[app]),'playing');await page.screenshot({path:`${out}/${app}-offline.png`});
   assert.deepEqual(failed.filter(url=>!url.endsWith('sw.js')),[]);assert.equal(await page.evaluate(()=>fetch('../js/arcade.js?v=other').then(()=>'answered',()=>'none')),'none','another ?v= is never answered from what is kept');
   // Back: pause, then the question.
   await page.evaluate(()=>history.back());await page.waitForFunction(d=>document.querySelector(d).dataset.state==='paused',DIALOG[app]);await page.evaluate(()=>history.back());await page.waitForSelector('.arcade-leave[open]');
   await page.waitForTimeout(450);await page.locator('[data-leave="go"]').click();await page.waitForFunction(d=>!document.querySelector(d).open,DIALOG[app]);await page.screenshot({path:`${out}/${app}-front.png`});
   await page.locator('.app-front [data-app-act="play"]').click();await page.waitForSelector(`${DIALOG[app]}[open]`);assert.deepEqual(w.errors,[]);await w.end();
  },
  async update(app){
   const w=await world(app),own=app==='kaleidovoid'?'js/shooter-credits.js':'js/maze-ghosts.js',song=`audio/arcade/${APPS[app].sounds}/boss.mp3`;let page=await w.open();await w.enter(page);await w.start(page);await w.ready(page);const old=await w.mark(page);
   const url=plan(app).release.files.find(f=>f[0].includes(own))[0],body=await page.evaluate(u=>fetch(u).then(a=>a.text()),url);
   // One file of the game keeps its number and has another content, one sound is new, and the page is another one.
   const later=next(app,({read,write})=>{write(own,`${read(own)}\nwindow.nextRelease = true;\n`);write('tools/arcade-app/page.html',read('tools/arcade-app/page.html').replace('</main>','<i hidden>next</i></main>'));write(song,'another song');return [own,song];});
   await page.close();page=await w.open();await w.enter(page);await w.start(page);w.server.asked.length=0;for(const [file,data] of later.files)w.server.change.set(file,data);
   await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await state(page,'waiting');
   const fetched=w.server.asked.filter(u=>!u.endsWith('sw.js'));assert(fetched.length>=3&&fetched.length<=6,`only what changed is loaded: ${fetched} of ${w.server.asked}`);
   await page.waitForTimeout(1500);assert(['playing','over'].includes(await page.evaluate(d=>document.querySelector(d).dataset.state,DIALOG[app])),'the run goes on, or was lost without a hand on it');assert.equal(await w.mark(page),old);
   assert.equal(await page.evaluate(u=>fetch(u).then(a=>a.text()),url),body,'the running game still gets its own files');
   // A second page of the old version: the new one has to wait, and nobody is thrown out.
   const second=await w.open();assert.equal(await w.mark(second),old);await second.close();assert.equal(await page.evaluate(d=>document.querySelector(d).dataset.state!=='closed',DIALOG[app]),true);
   // Everything is closed and opened again, without a connection.
   await page.close();w.server.down=true;page=await w.open();assert.notEqual(await w.mark(page),old,'the next start is the new version');await w.enter(page);await w.start(page);assert.equal(await page.evaluate(()=>window.nextRelease),true);
   assert.deepEqual(await w.saved(page),[...new Set(later.release.files.map(f=>f[1]))].sort(),'only the new version is left');
   // The same, but the old page is only loaded again, as a browser does it: it is the only one, so the new version begins at once.
   w.server.down=false;w.server.change.clear();await page.reload();await page.waitForSelector('.arcade-warning[open], dialog[open]');await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await state(page,'waiting');await page.reload();
   await page.waitForFunction(m=>document.documentElement.dataset.release===m,old,SLOW);assert.deepEqual(w.errors,[]);await w.end();
  },
  async broken(app){
   const w=await world(app),own=app==='kaleidovoid'?'js/shooter-credits.js':'js/maze-ghosts.js';let page=await w.open();await w.ready(page);const old=await w.mark(page),before=await w.saved(page);
   const later=next(app,({read,write})=>{write(own,`${read(own)}\nwindow.nextRelease = true;\n`);write('js/arcade-glow.js',`${read('js/arcade-glow.js')}\n/* next */\n`);write('tools/arcade-app/page.html',read('tools/arcade-app/page.html').replace('</main>','<i hidden>next</i></main>'));return [own,'js/arcade-glow.js'];});
   const tries=async what=>{
    await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(async r=>{const end=new Promise(go=>r.addEventListener('updatefound',()=>{const i=r.installing;i.addEventListener('statechange',()=>{if(['redundant','installed'].includes(i.state))go(i.state);});},{once:true}));await r.update().catch(()=>{});return end;})).then(s=>assert.equal(s,'redundant',what));
    await page.close();w.server.down=true;page=await w.open();assert.equal(await w.mark(page),old,`${what}: the last working version`);await w.enter(page);await w.start(page);assert.equal(await page.evaluate(()=>window.nextRelease),undefined);for(const sum of before)assert((await w.saved(page)).includes(sum));w.server.down=false;
   };
   for(const [file,data] of later.files)w.server.change.set(file,data);w.server.change.set(own,null);await tries('a file is missing');
   w.server.change.delete(own);await tries('a file is still the old one');w.server.change.set(own,'<html>Sorry</html>');await tries('a file is something else');
   w.server.change.set(own,later.files.get(own));await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));await state(page,'waiting');await page.close();page=await w.open();assert.notEqual(await w.mark(page),old,'once it is whole it comes');
   // The browser throws away a part of the game: it plays from the network, and is whole again afterwards.
   await w.ready(page);await page.evaluate(async([name,sum])=>{const box=await caches.open(name);for(const r of await box.keys())if(r.url.includes(sum))await box.delete(r);},[`arcade-app:${app}`,later.release.files.find(f=>f[0].includes(own))[1]]);
   await page.close();page=await w.open();await w.enter(page);await w.ready(page);assert.equal((await w.saved(page)).length,new Set(later.release.files.map(f=>f[1])).size);assert.deepEqual(w.errors,[]);await w.end();
  },
  async off(app){
   const other=Object.keys(APPS).find(a=>a!==app),w=await world(app);let page=await w.open();await w.ready(page);await page.evaluate(()=>{localStorage.setItem('arcadeProbe','kept');return caches.open('somebody-else');});
   const more=await w.context.newPage();await more.goto(`${w.server.url}${other}/`);await until(more,async n=>(await (await caches.open(n)).keys()).length>50,`arcade-app:${other}`,'the other app saves itself');await more.close();
   w.server.change.set(`${app}/sw.js`,fs.readFileSync(path.join(ROOT,'tools/arcade-app/off.js')));await page.evaluate(()=>navigator.serviceWorker.getRegistration().then(r=>r.update()));
   await until(page,async n=>!(await caches.keys()).includes(n),`arcade-app:${app}`,'its files are gone');await page.close();page=await w.open();
   await page.waitForTimeout(4000);const left=await page.evaluate(async()=>({caches:await caches.keys(),scopes:(await navigator.serviceWorker.getRegistrations()).map(r=>new URL(r.scope).pathname),worker:!!navigator.serviceWorker.controller,probe:localStorage.getItem('arcadeProbe')}));
   assert.deepEqual(left.caches.sort(),[`arcade-app:${other}`,'somebody-else'].sort(),'only its own things are gone');assert.deepEqual(left.scopes,[`/${other}/`]);assert.equal(left.worker,false);assert.equal(left.probe,'kept');
   await w.enter(page);await w.start(page);assert.deepEqual(w.errors,[]);
   // And back on again.
   w.server.change.clear();await page.close();page=await w.open();await w.ready(page);await w.end();
  },
  async room(app){
   const w=await world(app),page=await w.context.newPage(),cdp=await w.context.newCDPSession(page);await cdp.send('Storage.overrideQuotaForOrigin',{origin:w.server.url.slice(0,-1),quotaSize:300000});
   page.on('pageerror',e=>w.errors.push(e.stack));await page.goto(`${w.server.url}${app}/`);await page.waitForSelector('.arcade-warning[open]');await page.waitForTimeout(6000);await w.enter(page);await w.start(page);
   assert.equal(await page.evaluate(()=>!!navigator.serviceWorker.controller),false);assert.match(await page.locator('.app-state').textContent(),/still plays online/);assert.deepEqual(w.errors,[]);await w.end();
   // No worker at all, as in some private windows.
   const bare=await world(app,{serviceWorkers:'block'}),plain=await bare.open();await bare.enter(plain);await bare.start(plain);await bare.end();
  },
  async install(app){
   const w=await world(app);let page=await w.open();await w.enter(page);
   const more=async()=>{await page.locator(`${MENU[app]} [data-act="more"]`).evaluate(b=>b.click());await page.waitForFunction(s=>document.querySelector(`${s} [data-act="warning"]`),MENU[app]);};
   await more();assert.equal(await page.locator(`${MENU[app]} [data-step]`).count(),0,'no other game to choose');assert.equal(await page.locator(`${MENU[app]} [data-act="app"]`).count(),0,'no button where the browser offers nothing');await page.locator(`${MENU[app]} [data-act="title"]`).evaluate(b=>b.click());
   await page.evaluate(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.prompted=true;};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e);window.held=e.defaultPrevented;});assert(await page.evaluate(()=>window.held));
   await more();await page.waitForTimeout(700);await page.screenshot({path:`${out}/${app}-more.png`});
   const boxes=await page.evaluate(s=>[...document.querySelectorAll(`${s} button`)].filter(b=>b.offsetParent).map(b=>{const r=b.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,b.textContent];}),MENU[app]);
   for(const a of boxes){assert(a[0]>=-1&&a[1]>=0&&a[2]<=391&&a[3]<=844,`${a[4]} is on the screen`);for(const b of boxes)if(a!==b)assert(a[2]<=b[0]+1||b[2]<=a[0]+1||a[3]<=b[1]+1||b[3]<=a[1]+1,`${a[4]} and ${b[4]} do not overlap`);}
   await page.locator(`${MENU[app]} [data-act="app"]`).click();await page.waitForSelector('.app-page[open]');await page.screenshot({path:`${out}/${app}-install.png`});await page.locator('.app-page [data-app-act="install"]').click();await page.waitForFunction(()=>window.prompted&&!document.querySelector('.app-page').open);
   assert.deepEqual(w.errors,[]);await w.end();
   // An iPhone, as far as the page can tell.
   const i=await world(app,{viewport:{width:393,height:740},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'});await i.context.addInitScript(()=>Object.defineProperty(Navigator.prototype,'standalone',{get:()=>false,configurable:true}));
   page=await i.open();await i.enter(page);await more();await page.locator(`${MENU[app]} [data-act="app"]`).click();await page.waitForSelector('.app-page[open]');await page.waitForTimeout(300);await page.screenshot({path:`${out}/${app}-iphone.png`});
   assert.equal(await page.locator('.app-page [data-app-act="install"]').isVisible(),false);assert.equal(await page.locator('.app-steps li').count(),3);assert(await page.evaluate(()=>{const s=document.querySelector('.app-page');return s.scrollHeight<=s.clientHeight+1&&s.scrollWidth<=s.clientWidth+1;}),'it fits');await page.locator('.app-page [data-app-act="back"]').click();assert.deepEqual(i.errors,[]);await i.end();
  }
 };
 try{
  for(const app of Object.keys(APPS))if(!process.env.APP||process.env.APP===app)for(const part of Object.keys(PARTS))if(!process.env.PART||process.env.PART===part){await PARTS[part](app);done.push(part);console.log(`${app} ${part}: ok`);}
  assert(done.length>0,'nothing ran');console.log(`PASS: arcade apps, ${done.length} parts`);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);}); // its server would keep it alive

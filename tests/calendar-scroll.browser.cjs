/* The booking calendar must not scroll the page by itself. Serve the site, then:
 *   SITE_URL=http://127.0.0.1:8000/ node tests/calendar-scroll.browser.cjs      (BROWSER=webkit uses Safari's engine)
 * Calendly's script is replaced by one that does what theirs did on the live site: a frame, a new height, and scrollIntoView. */
const assert=require('node:assert/strict'),playwright=require('playwright');
const root=process.env.SITE_URL||'http://127.0.0.1:8000/';
const widget=`{const box=document.querySelector('.calendly-inline-widget'),frame=document.createElement('iframe');frame.srcdoc='<button>Pick a day</button>';box.append(frame);
 window.calendarMoves=()=>box.scrollIntoView();setTimeout(()=>{box.style.height='900px';window.calendarMoves();window.calendarMoved=true;},1500);}`;
(async()=>{
 const browser=await playwright[process.env.BROWSER||'chromium'].launch();
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const page=await browser.newPage({viewport});
   await page.route('**/*',route=>{const url=new URL(route.request().url());return url.hostname==='assets.calendly.com'?route.fulfill({contentType:'text/javascript',body:url.pathname.endsWith('widget.js')?widget:''}):url.origin===new URL(root).origin||/^(data|blob|about):/.test(url.href)?route.continue():route.abort();});
   await page.goto(root,{waitUntil:'domcontentloaded'});
   const calendar=()=>page.locator('.calendly-inline-widget').evaluate(el=>Math.round(el.getBoundingClientRect().top));
   // Somebody looks at the page below the calendar while it loads.
   await page.locator('.maze-card').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
   await page.waitForFunction(()=>window.calendarMoved);await page.waitForTimeout(600);
   assert(await calendar()<-300,`${viewport.width}: the page stays where the visitor was, below the calendar`);
   // Somebody uses the calendar: then it may bring itself into view.
   await page.locator('.calendly-inline-widget').evaluate(el=>el.scrollIntoViewIfNeeded?.()??Element.prototype.scrollIntoView.call(el));await page.waitForTimeout(300);
   await page.frameLocator('.calendly-inline-widget iframe').locator('button').click();await page.mouse.wheel(0,250);await page.waitForTimeout(400);
   await page.evaluate(()=>window.calendarMoves());await page.waitForTimeout(900);assert(Math.abs(await calendar())<120,`${viewport.width}: in use, the calendar still scrolls to its own top (${await calendar()})`);
   await page.close();console.log(`ok ${viewport.width}`);
  }
  // The page keeps room for the calendar at every width; without Calendly only a link is left, not a gap.
  for(const [width,height] of [[320,885],[390,832],[768,832],[1440,894]]){
   const page=await browser.newPage({viewport:{width,height:900}});let blocked=false;
   await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.hostname==='assets.calendly.com')return blocked?route.abort():route.fulfill({contentType:'text/javascript',body:''});return url.origin===new URL(root).origin||/^(data|blob|about):/.test(url.href)?route.continue():route.abort();});
   const box=()=>page.locator('.calendly-inline-widget').evaluate(el=>el.offsetHeight);
   await page.goto(root,{waitUntil:'domcontentloaded'});assert.equal(await box(),height,`room for the calendar at ${width}`);
   blocked=true;await page.reload({waitUntil:'domcontentloaded'});await page.locator('.calendly-inline-widget a').waitFor();assert(await box()<140,`without Calendly there is no gap at ${width}, not ${await box()}`);
   assert.equal(await page.locator('.calendly-inline-widget a').getAttribute('href'),'https://calendly.com/griffinkrutherford/30min');await page.close();
  }
  console.log('PASS: the calendar leaves the page alone');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

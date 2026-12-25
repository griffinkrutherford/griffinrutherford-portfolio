/* The Zen theme behind the palette button. Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/home-zen.browser.cjs */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const root=process.env.SITE_URL||'http://127.0.0.1:8796/',browser=await chromium.launch({headless:true});
 try{await Promise.all([[1440,900],[390,844]].map(async([width,height])=>{
  const page=await(await browser.newContext({viewport:{width,height}})).newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>/^(data|blob):/.test(r.request().url())||new URL(r.request().url()).origin===new URL(root).origin?r.continue():r.abort());
  const open=async()=>{await page.goto(new URL('index.html',root).href,{waitUntil:'domcontentloaded'});await page.locator('.theme-picker-button').click();};
  const is=async(on,why)=>{assert.equal(await page.locator('.zen-theme-btn').getAttribute('aria-pressed'),String(on),why);assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('zen')),on,why);};
  await open();await is(false,'a first visit keeps the moving map');
  await page.locator('.zen-theme-btn').click();await is(true,'the button turns it on');
  await open();await is(true,'it is remembered');
  for(const other of ['.random-theme-btn','.reset-theme-btn','.rainbow-theme-btn']){await page.locator('.zen-theme-btn').click();await is(true);await page.locator(other).click();await page.waitForFunction(()=>!document.documentElement.classList.contains('zen'),null,{timeout:10000});/* the rainbow leaves it with its first step */await is(false,`${other} leaves it`);}
  await page.locator('.zen-theme-btn').click();await page.waitForTimeout(200);await is(true,'it ends the rainbow for good');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.deepEqual(errors,[]);
 }));}finally{await browser.close();}
 console.log('zen theme: all checks passed');
})().catch(e=>{console.error(e);process.exit(1);});

/* The hidden door on the homepage, and that an early build works by itself: nothing shared with the regular games, and their saves stay as they are. */
const assert=require('node:assert/strict'),{chromium}=require('playwright'),site=process.env.SITE_URL||'http://127.0.0.1:8976/',shots=process.env.SHOTS;
(async()=>{const browser=await chromium.launch({args:['--mute-audio']});try{
 for(const [app,phone] of [['kaleidovoid',false],['amazement',true]]){
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:800},hasTouch:phone,isMobile:phone}),page=await context.newPage(),errors=[],asked=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if((r.headers().referer||'').includes('/early/'))asked.push(r.url());}); // the homepage may still be loading its ownawait page.route('**/*',r=>r.request().url().startsWith(site)||/^(data|blob):/.test(r.request().url())?r.continue():r.abort());
  await page.goto(site,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.getElementById('arcade-knock')?.style.cssText);
  assert.equal(await page.locator('a[href*="early"]').count(),0,'nothing on the page shows the way');
  await page.evaluate(()=>{localStorage.setItem('shooterCleared','1-1,1-2');localStorage.setItem('shooterMuted','true');localStorage.setItem('mazeMuted','true');});
  const sign=page.locator('#arcade-knock');await sign.scrollIntoViewIfNeeded();
  if(phone){for(let i=0;i<4;i++)await sign.tap();assert.equal(await page.locator('.early-door[open]').count(),0,'four knocks are not enough');await sign.tap();}else await page.keyboard.type('knock');
  await page.waitForSelector('.early-door[open]');if(shots)await page.screenshot({path:`${shots}/door-${app}.png`});
  const before=await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));asked.length=0;errors.length=0;
  await page.locator(`.early-door a[href="/early/${app}/"]`).click();await page.waitForURL(`**/early/${app}/`);
  await page.waitForFunction(()=>{document.querySelector('.arcade-warning[open] [data-warning="go"]')?.click();return document.querySelector('.kv-dialog[open],.maze-dialog[open]');},null,{timeout:60000});await page.waitForTimeout(4000);if(shots)await page.screenshot({path:`${shots}/early-${app}.png`});
  const outside=asked.filter(u=>u.startsWith(site)&&!u.startsWith(`${site}early/`));assert.deepEqual(outside,[],'an early game asks only for its own files');
  const after=await page.evaluate(()=>{const all=Object.entries(localStorage);return{plain:JSON.stringify(all.filter(([k])=>!k.startsWith('early')).sort()),own:all.filter(([k])=>k.startsWith('early.')).map(([k])=>k)};});
  assert.equal(after.plain,before,'the regular saves stay as they are');assert(after.own.includes('early.shooterCleared'),'it begins with a copy of the progress');
  assert.deepEqual(errors,[]);console.log('ok',app,after.own.length,'saves of its own');await context.close();
 {const second=await browser.newContext(),p=await second.newPage();await p.goto(`${site}early/${app}/`);const cdp=await second.newCDPSession(p),{url,errors:wrong}=await cdp.send('Page.getAppManifest');assert.equal(url,`${site}early/${app}/app.webmanifest`);assert.deepEqual(wrong,[]);assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e=>e.errorId!=='in-incognito'),[],'it can be installed');
  await p.waitForFunction(()=>/Ready to play offline/.test(document.querySelector('.app-state')?.textContent||''),null,{timeout:150000});assert.deepEqual(await p.evaluate(()=>caches.keys()),[`arcade-app:early-${app}`]);
  await second.setOffline(true);await p.reload();await p.waitForFunction(()=>{document.querySelector('.arcade-warning[open] [data-warning="go"]')?.click();return document.querySelector('.kv-dialog[open],.maze-dialog[open]');},null,{timeout:60000});console.log('ok',app,'can be installed and plays offline');await second.close();}
 }console.log('PASS');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

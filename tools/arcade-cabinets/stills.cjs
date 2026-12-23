/*
 * Takes a picture of each game playing itself, for the screens of machines that are not running yet.
 * Serve the site, then: SITE_URL=http://127.0.0.1:8000/ node tools/arcade-cabinets/stills.cjs <folder>
 */
const {chromium} = require('playwright');
const fs = require('node:fs'), path = require('node:path');
const out = process.argv[2], root = process.env.SITE_URL || 'http://127.0.0.1:8000/';
(async () => {
    const browser = await chromium.launch();
    try {
        for (const [game, canvas, wait] of [['maze', '#pacman-maze', 5200], ['shooter', '.arcade-screen canvas', 6500]]) {
            const page = await browser.newPage({viewport: {width: 1440, height: 900}});
            // The same show every time.
            await page.addInitScript(id => { localStorage.setItem('arcadeGame', id); let n = 7; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; }, game);
            await page.goto(root); await page.locator('#play-game').scrollIntoViewIfNeeded();
            await page.waitForFunction(selector => document.querySelector(selector)?.dataset.running === 'true', canvas); await page.waitForTimeout(wait);
            const url = await page.locator(canvas).evaluate(el => el.toDataURL());
            fs.mkdirSync(out, {recursive: true}); fs.writeFileSync(path.join(out, `still-${game}.png`), Buffer.from(url.split(',')[1], 'base64'));
            await page.close();
        }
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

/* The machine's downloads: one that fails is tried again after 1 s and 4 s, the game is playable meanwhile, and on a slow line the machine is there with the start screen.
   Serve the site, then: SITE_URL=http://127.0.0.1:8796/ node tests/arcade-view-load.browser.cjs */
const {chromium} = require('playwright'), assert = require('node:assert/strict'), through = require('./through-warning.cjs');
const root = process.env.SITE_URL || 'http://127.0.0.1:8796/';
(async () => {
    const browser = await chromium.launch();
    async function open(game, {fails = 0, file = '', slow = false} = {}) {
        const context = await browser.newContext({viewport: {width: 1440, height: 900}}), page = await context.newPage(), asked = [], errors = []; await through(page);
        page.on('pageerror', error => errors.push(error.message));
        await page.addInitScript(g => { localStorage.setItem('arcadeGame', g); localStorage.setItem('arcadeView', 'cabinet'); localStorage.setItem('mazeMuted', 'true'); localStorage.setItem('shooterMuted', 'true'); }, game);
        await page.route('**/*', route => new URL(route.request().url()).origin === new URL(root).origin ? route.continue() : route.abort());
        if (file) await page.route(url => url.pathname.endsWith(`arcade/${game}/${file}`) && url.search === '?v=3', route => { asked.push(Date.now()); return asked.length <= fails ? route.abort() : route.continue(); });
        if (slow) { const line = await context.newCDPSession(page); await line.send('Network.enable'); await line.send('Network.emulateNetworkConditions', {offline: false, latency: 60, downloadThroughput: 1.5e6 / 8, uploadThroughput: 1e6 / 8}); }
        await page.goto(root, {waitUntil: 'commit'}); await page.waitForFunction(() => window.MazeGame && window.Arcade?.pick && window.ArcadeView, null, {timeout: 60000});
        await page.locator('.maze-card').scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelector('#play-game').click());
        await page.waitForFunction(() => { const dialog = document.querySelector('dialog[open]'); return dialog?.dataset.state && dialog.dataset.state !== 'loading'; }, null, {timeout: 60000});
        return {page, asked, errors, started: Date.now(), close: () => context.close(), view: () => page.evaluate(() => document.querySelector('dialog[open]').dataset.view || 'plain')};
    }
    const cabinet = (run, timeout) => run.page.waitForFunction(() => document.querySelector('dialog[open]')?.dataset.view === 'cabinet', null, {timeout});
    try {
        for (const game of ['maze', 'shooter']) {
            for (const file of ['cabinet.json', 'play.avif']) {
                const run = await open(game, {fails: 2, file}); assert.equal(await run.view(), 'plain', `${game}: the plain window while ${file} is missing`);
                await cabinet(run, 12000); assert.equal(run.asked.length, 3); const gaps = [run.asked[1] - run.asked[0], run.asked[2] - run.asked[1]];
                assert(gaps[0] >= 950 && gaps[0] < 3000 && gaps[1] >= 3950 && gaps[1] < 7000, `${game} ${file}: ${gaps}`); assert.deepEqual(run.errors, []); await run.close(); console.log(`ok: ${game}, ${file} arrives at the third try (${gaps.join(' and ')} ms)`);
            }
            const never = await open(game, {fails: 99, file: 'play.avif'}); await never.page.waitForFunction(() => document.querySelector('dialog[open]').dataset.noCabinet === '', null, {timeout: 15000});
            assert.equal(await never.view(), 'plain'); assert.equal(never.asked.length, 3); assert.deepEqual(never.errors, []);
            await never.page.keyboard.press('Enter'); await never.page.waitForFunction(() => ['playing', 'ready', 'scene', 'screen'].includes(document.querySelector('dialog[open]').dataset.state), null, {timeout: 15000}); await never.close(); console.log(`ok: ${game} goes on in the plain window when it never arrives`);
            const slow = await open(game, {slow: true}); await cabinet(slow, 30000); const late = Date.now() - slow.started; assert(late < 4000, `${game}: ${late} ms after the start screen`); assert.deepEqual(slow.errors, []); await slow.close(); console.log(`ok: ${game} on 1.5 Mbit, the machine ${late} ms after the start screen`);
        }
        console.log('PASS');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });

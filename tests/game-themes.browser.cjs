/* The two themes made from the games: what a visitor can do in each of them, by finger, mouse and keys, on small and large screens.
   PAGE_URL=http://127.0.0.1:8794/90s.html SCREENSHOT_DIR=/tmp/game-themes node tests/game-themes.browser.cjs */
const {chromium} = require('playwright'), assert = require('node:assert/strict'), fs = require('node:fs');
const base = process.env.PAGE_URL || 'http://127.0.0.1:8794/90s.html', out = process.env.SCREENSHOT_DIR || '/tmp/game-themes-review';
const PARTS = ['nineties-about', 'nineties-resume', 'nineties-skills', 'nineties-projects', 'nineties-guestbook', 'nineties-links'];
(async () => {
    fs.mkdirSync(out, {recursive: true}); const browser = await chromium.launch({headless: true, ...(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {})});
    const errors = [], asked = []; let weight = 0;
    const open = async (theme, options = {}) => {
        const context = await browser.newContext({viewport: {width: 1440, height: 900}, ...options}), page = await context.newPage(); asked.length = 0; weight = 0;
        await page.addInitScript(() => { window.heard = 0; const Real = window.AudioContext; window.AudioContext = class extends Real { constructor(...a) { super(...a); window.heard++; } }; });
        page.on('pageerror', e => errors.push(`${theme}: ${e.message}`)); page.on('response', async r => { asked.push(new URL(r.url()).pathname); if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
        await page.goto(theme ? `${base}?theme=${theme}` : base); if (theme) await page.waitForFunction(name => window.GameThemes?.now === name, theme); await page.waitForTimeout(500); return page;
    };
    const wide = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    /* Buttons, links, words and pictures of the page never lie on each other. */
    const clash = page => page.evaluate(() => {
        const list = [...document.querySelectorAll('.theme-toggle-btn, .nineties-toggle-btn, .kv-logo, .am-logo, .nineties-name, .nineties-subtitle, .g-button, .kv-field, .kv-help, .kv-eye, .kv-tray button, .kv-case canvas, .kv-case h3, .kv-case p, .am-town, .am-purse, .am-street canvas, .am-person canvas, .am-person h3, .am-person p, .am-cell canvas, .am-cell p, .am-cell button, .nineties-section-title, .experience-card, .skill-bar, .nineties-section tr, .guestbook-submit')].map(e => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width && b.height), bad = [];
        for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) { const [e, a] = list[i], [f, b] = list[k]; if (e.contains(f) || f.contains(e)) continue; const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 1 && y > 1) bad.push(`${e.className} / ${f.className}`); }
        const cutOff = [...document.querySelectorAll('.g-button, .kv-route a, .am-row a, .am-door span, .am-cell button')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => `cut: ${e.textContent}`); return [...new Set([...bad, ...cutOff])];
    });
    const words = page => page.evaluate(parts => parts.map(id => document.getElementById(id)).every(e => { const s = getComputedStyle(e); return e.offsetHeight > 60 && s.visibility === 'visible' && s.display !== 'none'; }) && /Founder & CEO/.test(document.getElementById('nineties-resume').innerText), PARTS);
    const shot = (page, name, options) => page.screenshot({path: `${out}/${name}.png`, ...options});
    try {
        /* Nothing of the games is fetched before one of the themes is chosen, and nothing of the endings ever. */
        let page = await open('');
        assert(!asked.some(p => /js\/(shooter|maze)|theme-(games|kaleidovoid|amazement)|game-themes\//.test(p)), 'Vista loads nothing of the games');
        const before = await page.evaluate(() => document.querySelector('.nineties-title-container').innerHTML.replace(/\s+/g, ' '));
        for (const theme of ['kaleidovoid', 'amazement', 'kaleidovoid', 'vista']) { await page.locator('#theme-toggle').click(); await page.locator(`.theme-option[data-theme="${theme}"]`).click(); if (theme !== 'vista') await page.waitForFunction(name => window.GameThemes.now === name, theme); }
        await page.waitForTimeout(200); assert.equal(await page.locator('[class^="kv-"], [class^="am-"], [class*=" kv-"], [class*=" am-"]').count(), 0, 'a theme takes everything away with it');
        assert.equal(await page.evaluate(() => document.querySelector('.nineties-title-container').innerHTML.replace(/\s+/g, ' ').replace(/ data-g[^ >]*/g, '')), before, 'the header is as it was');
        assert(!asked.some(p => /shooter-(x2|x3|last|dream)|maze-(dream|finale|story)/.test(p)), 'nothing of the endings is fetched'); await page.context().close();

        /* Kaleidovoid */
        page = await open('kaleidovoid'); assert(await words(page)); assert.deepEqual(await clash(page), []); assert(await wide(page) <= 0); await shot(page, 'kaleidovoid-desktop'); assert.equal(await page.evaluate(() => window.heard), 0, 'silent until something is touched');
        const field = page.locator('.kv-hero .kv-field'), box = await field.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height - 40); await page.mouse.down(); for (let i = 0; i < 24; i++) { await page.mouse.move(box.x + box.width * (.2 + .6 * (i % 12) / 12), box.y + box.height - 40); await page.waitForTimeout(90); if (i === 14) await shot(page, 'kaleidovoid-shooting'); } await page.mouse.up();
        assert.match(await page.locator('.kv-help').textContent(), /fallen into the sky/); assert.equal(await page.evaluate(() => window.heard), 1);
        await field.focus(); const had = parseInt(await page.locator('.kv-help').textContent()); await page.keyboard.down(' '); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1200); await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(2400); await page.keyboard.up('ArrowLeft'); await page.keyboard.up(' ');
        assert(parseInt(await page.locator('.kv-help').textContent()) > had, 'the keys fly and shoot too');
        await page.locator('#kv-glass').scrollIntoViewIfNeeded(); await page.locator('.kv-tray button').nth(8).click(); await page.locator('.kv-tray button').nth(20).click(); await page.getByRole('button', {name: 'More mirrors'}).click(); assert.match(await page.locator('.kv-knobs output').textContent(), /7 mirrors/);
        const eye = page.locator('.kv-eye'); await eye.scrollIntoViewIfNeeded(); await eye.focus(); const turn = +await eye.getAttribute('aria-valuenow'); for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); assert.notEqual(+await eye.getAttribute('aria-valuenow'), turn); await page.getByRole('button', {name: 'Wind-Up Pier'}).click(); await page.waitForTimeout(900); await page.locator('#kv-glass').screenshot({path: `${out}/kaleidovoid-glass.png`});
        const cases = page.locator('.kv-case'); assert.equal(await cases.count(), 6); await cases.first().scrollIntoViewIfNeeded(); await cases.nth(0).locator('canvas').click(); await cases.nth(1).getByRole('button', {name: 'Second colors'}).click(); assert.equal(await cases.nth(1).locator('button').getAttribute('aria-pressed'), 'true'); await cases.nth(3).locator('canvas').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1900); await page.locator('#kv-bosses').screenshot({path: `${out}/kaleidovoid-bosses.png`});
        assert.doesNotMatch(await page.locator('body').innerText(), /Gardener|The Architect|Choir|Other Pilot|Void Terminal|Garden of|Cathedral|The Seam/, 'names nobody has unlocked are not told');
        await page.locator('.kv-route a', {hasText: 'Resume'}).click(); await page.waitForTimeout(1300); assert.equal(await page.evaluate(() => document.activeElement.id), 'nineties-resume'); assert.equal(await page.locator('.kv-route a[aria-current]').innerText(), 'Resume'); await shot(page, 'kaleidovoid-resume');
        const sound = page.locator('[data-game-sound]'); await sound.click(); assert.equal(await sound.textContent(), 'Sound off'); await page.context().close();

        /* aMAZEment */
        page = await open('amazement'); assert(await words(page)); assert.deepEqual(await clash(page), []); assert(await wide(page) <= 0); await shot(page, 'amazement-desktop'); assert.equal(await page.evaluate(() => window.heard), 0);
        const town = page.locator('.am-town canvas'), purse = page.locator('.am-purse b'); await town.focus(); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(1200); await page.keyboard.up('ArrowLeft'); assert(+await purse.textContent() > 2, 'Clasp picks up coins'); assert.equal(await page.evaluate(() => window.heard), 1);
        const map = await town.boundingBox(), walked = +await purse.textContent(); await page.mouse.click(map.x + 12, map.y + map.height - 12); await page.waitForTimeout(3200); assert(+await purse.textContent() > walked, 'a tap sends Clasp there'); await shot(page, 'amazement-walk');
        await page.locator('.am-door', {hasText: 'Projects'}).click(); await page.waitForFunction(() => document.activeElement.id === 'nineties-projects', null, {timeout: 9000}); await page.waitForTimeout(900); await shot(page, 'amazement-projects');
        const lane = page.locator('.am-person canvas').nth(3); await lane.scrollIntoViewIfNeeded(); await lane.hover(); await page.waitForTimeout(1200); await page.locator('#am-neighbors').screenshot({path: `${out}/amazement-neighbors.png`});
        const cells = page.locator('.am-cell'); await cells.first().scrollIntoViewIfNeeded(); for (let i = 0; i < 6; i++) for (let k = 0; k <= i % 3; k++) await cells.nth(i).locator('button').click(); await page.waitForTimeout(250); await page.locator('#am-cabinet').screenshot({path: `${out}/amazement-cabinet.png`}); await cells.nth(2).locator('button').click(); assert.match(await cells.nth(2).locator('p').textContent(), /other colors/);
        const road = page.locator('.am-street canvas').nth(2); await road.scrollIntoViewIfNeeded(); const r = await road.boundingBox(); for (let x = 40; x < r.width; x += 60) await page.mouse.click(r.x + x, r.y + r.height - 30); assert(await page.locator('.am-street .am-say:visible').count() > 0, 'neighbors answer'); await shot(page, 'amazement-street');
        await page.locator('.am-row a', {hasText: 'Guestbook'}).click(); await page.waitForTimeout(1200); assert.equal(await page.evaluate(() => document.activeElement.id), 'nineties-guestbook'); await page.context().close();

        /* Every size, by finger, and with little motion */
        for (const theme of ['kaleidovoid', 'amazement']) {
            for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [844, 390], [1024, 768]]) {
                page = await open(theme, {viewport: {width, height}, hasTouch: true, isMobile: width < 700, deviceScaleFactor: 1}); assert(await wide(page) <= 0, `${theme} ${width}: no sideways scrolling`); assert.deepEqual(await clash(page), [], `${theme} ${width}`); assert(await words(page));
                if (width === 390) {
                    await shot(page, `${theme}-phone`); if (theme === 'kaleidovoid') { const f = await page.locator('.kv-hero .kv-field').boundingBox(); for (let i = 0; i < 12; i++) { await page.touchscreen.tap(f.x + f.width * (.15 + .7 * (i % 6) / 6), f.y + f.height * .4); await page.waitForTimeout(260); } assert.match(await page.locator('.kv-help').textContent(), /fallen/); }
                    else { await page.locator('.am-door', {hasText: 'Links'}).tap(); await page.waitForTimeout(700); await shot(page, 'amazement-phone-walk'); await page.waitForFunction(() => document.activeElement.id === 'nineties-links', null, {timeout: 9000}); }
                    await shot(page, `${theme}-phone-full`, {fullPage: true});
                }
                await page.context().close();
            }
            page = await open(theme, {reducedMotion: 'reduce'}); await page.waitForTimeout(500); const one = await page.screenshot(), two = (await page.waitForTimeout(700), await page.screenshot()); assert(one.equals(two), `${theme} stands still with reduced motion`); await page.context().close();
        }
        assert.deepEqual(errors, []); console.log('ok: both game themes');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });

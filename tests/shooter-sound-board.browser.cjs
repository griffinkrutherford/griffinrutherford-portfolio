/* The sound board of Kaleidovoid: every card, the thumbs, a fight and a phone's width, with the browser muted. Serve the site, then: SITE_URL=http://127.0.0.1:8797/ node tests/shooter-sound-board.browser.cjs   BOARD=file tests the one-file version, SHOTS=folder keeps pictures */
const {chromium} = require('playwright'), assert = require('node:assert/strict'), path = require('node:path');
(async () => {
    const browser = await chromium.launch({args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']}), page = await browser.newPage({viewport: {width: 1280, height: 900}}), errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(process.env.BOARD ? `file://${process.env.BOARD}` : new URL('tests/shooter-sound-board.html', process.env.SITE_URL || 'http://127.0.0.1:8797/').href); await page.waitForSelector('body[data-ready]');
    assert.equal(await page.evaluate(() => board.context), null, 'silent before the first tap');
    const cards = await page.locator('.sound').count(), kinds = await page.evaluate(() => ShooterPowers.ORDER.length + ShooterPowers.KINDS.length + 1 + Object.keys(ShooterSquad.FIGHTERS).length); assert.ok(cards > kinds + 60, `${cards} cards`);
    const missed = () => page.evaluate(() => board.music.ears.stats.missed), sounds = () => page.evaluate(() => board.music.ears.stats.played);
    const alone = page.getByRole('button', {name: /^Alone/}), n = await alone.count(); let before = 0;
    for (let i = 0; i < n; i++) { await alone.nth(i).evaluate(b => b.click()); if (i === 0) { await page.waitForTimeout(1500); before = await sounds(); continue; } await page.waitForFunction(b => board.music.ears.stats.played > b, before, {timeout: 8000}).catch(() => errors.push(`card ${i} is silent`)); before = await sounds(); }
    assert.equal(await missed(), 0);
    /* Which fights can be found at all. */
    const fights = page.getByRole('button', {name: /^In a fight/}), lost = [], many = await fights.count(), step = process.env.ALL ? 1 : 9;
    for (let i = 0; i < many; i += step) { const b = fights.nth(i), name = await b.getAttribute('aria-label'); await b.evaluate(x => x.click()); const ok = await page.waitForFunction(() => board.fight || /could not/.test(document.querySelector('#now').textContent), null, {timeout: 30000}).then(() => page.evaluate(() => !!board.fight), () => false); if (!ok) lost.push(name); }
    console.log(`${cards} cards, ${n} alone, ${Math.ceil(many / step)} fights tried, not found: ${lost.join('; ') || 'none'}`); assert.ok(lost.length <= many / step * 0.1);
    before = await sounds(); await page.getByRole('button', {name: 'In a fight: The Choir', exact: true}).click(); await page.waitForFunction(() => board.fight); await page.waitForTimeout(4000); assert.ok(await sounds() > before + 10, 'a fight is heard');
    if (process.env.SHOTS) await page.screenshot({path: path.join(process.env.SHOTS, 'board-wide.png')});
    await page.click('#leave'); assert.equal(await page.evaluate(() => !!board.fight), false);
    await page.getByRole('button', {name: 'Comet: good', exact: true}).click(); await page.getByRole('button', {name: 'Tide: not good', exact: true}).click(); await page.reload(); await page.waitForSelector('body[data-ready]');
    assert.equal(await page.getByRole('button', {name: 'Comet: good', exact: true}).getAttribute('aria-pressed'), 'true'); assert.match(await page.locator('textarea').inputValue(), /Good: Comet \(shot:comet\)\s+Not good: Tide/);
    await page.setViewportSize({width: 360, height: 760}); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing sticks out on a phone'); if (process.env.SHOTS) { await page.screenshot({path: path.join(process.env.SHOTS, 'board-phone.png')}); await page.getByText('Lasers', {exact: true}).scrollIntoViewIfNeeded(); await page.screenshot({path: path.join(process.env.SHOTS, 'board-phone-lasers.png')}); }
    await browser.close(); assert.deepEqual(errors, []); console.log('ok');
})().catch(error => { console.error(error); process.exit(1); });

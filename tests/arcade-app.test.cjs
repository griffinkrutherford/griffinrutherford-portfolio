/* The arcade apps as files: up to date, complete, and with nothing in them that the site does not want to say. The browser part is tests/arcade-app.browser.cjs. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto');
const {APPS, ROOT, plan, stale} = require('../tools/arcade-app/build.cjs');
const read = file => fs.readFileSync(path.join(ROOT, file)), text = file => read(file).toString();
const offAt = app => text(`${app}/sw.js`) === text('tools/arcade-app/off.js');

test('pages, manifests and workers are made from the files as they are now', () => assert.deepEqual(stale().filter(file => !(file.endsWith('sw.js') && offAt(file.split('/')[0]))), [], 'run node tools/arcade-app/build.cjs'));

for (const app of Object.keys(APPS)) {
    const {release, out} = plan(app), html = out[`${app}/index.html`], manifest = JSON.parse(out[`${app}/app.webmanifest`]);
    test(`${app}: every file of the list is there, once, with the sum the worker will look for`, () => {
        assert.equal(new Set(release.files.map(file => file[0])).size, release.files.length);
        for (const [address, sum, size, kind] of release.files) if (address !== './' && address !== 'app.webmanifest') {
            const data = read(path.join(app, address.split('?')[0])); assert.equal(data.length, size, address); assert(crypto.createHash('sha256').update(data).digest('hex').startsWith(sum), address); assert([0, 1].includes(kind));
        }
        assert(html.includes(release.files[0][1]), 'the page carries its mark');
    });
    test(`${app}: the page loads the same files as the homepage, with the same numbers`, () => {
        const home = text('index.html'), listed = new Set(release.files.map(file => file[0]));
        for (const [, url] of html.matchAll(/(?:src|href)="(\.\.\/[^"]+)"/g)) { assert(listed.has(url), `${url} is kept`); if (!url.includes('arcade-app.')) assert(home.includes(`"${url.slice(3)}"`), `${url} is on the homepage, too`); }
        assert(!/https?:/.test(html), 'nothing from another address');
        const at = file => { const i = html.indexOf(file); assert(i > 0, file); return i; }; assert(at('js/arcade-app.js') < at('js/arcade-warning.js') && at('js/arcade-warning.js') < at('js/arcade.js'), 'the app and the warning come before the game');
    });
    test(`${app}: the manifest describes an app of its own`, () => {
        assert.equal(manifest.id, `/${app}/`); assert.equal(manifest.scope, `/${app}/`); assert.equal(manifest.start_url, `/${app}/`); assert.equal(manifest.display, 'fullscreen'); assert.deepEqual(manifest.display_override, ['fullscreen', 'standalone']);
        for (const purpose of ['any', 'maskable']) for (const size of [192, 512]) assert(manifest.icons.some(icon => icon.purpose === purpose && icon.sizes === `${size}x${size}`));
        assert.match(html, /<link rel="manifest" href="app\.webmanifest">/); assert.match(html, /<link rel="apple-touch-icon"/);
    });
    test(`${app}: the icons are whole pixels`, () => {
        for (const name of fs.readdirSync(path.join(ROOT, app, 'icons'))) {
            const data = read(`${app}/icons/${name}`), size = data.readUInt32BE(16); assert.equal(size, Number(/-(\d+)\.png$/.exec(name)[1])); assert.equal(data.readUInt32BE(20), size);
            const from = data.indexOf('IDAT'), raw = zlib.inflateSync(data.subarray(from + 4, from + 4 + data.readUInt32BE(from - 4))), at = (x, y) => raw.readUIntBE(y * (size * 3 + 1) + 1 + x * 3, 3), edges = new Set(); assert.equal(raw.length, size * (size * 3 + 1));
            for (let y = 0; y < size; y++) for (let x = 1; x < size; x++) if (at(x, y) !== at(x - 1, y)) edges.add(x);
            const all = [...edges].sort((a, b) => a - b), dot = Math.min(...all.slice(1).map((x, i) => x - all[i])); assert(dot >= 4, `${name}: ${dot}`); assert(all.every(x => (x - all[0]) % dot === 0), `${name} has one size of dots`);
        }
    });
    test(`${app}: nothing is said that should not be`, () => {
        for (const said of [html, JSON.stringify(manifest), text('js/arcade-app.js'), text('tools/arcade-app/icons.cjs'), ...fs.readdirSync(path.join(ROOT, app, 'icons'))]) { assert(!/\bkal\b/i.test(said)); assert(!/\bAI\b/.test(said)); assert(!/\p{Extended_Pictographic}/u.test(said)); }
        assert.match(html, /<img class="app-icon"[^>]* alt="">/);
    });
}
test('only the two apps ever ask for a worker, each for its own folder', () => {
    for (const file of ['index.html', '90s.html', 'secret.html', 'legacy/index.html']) assert(!/serviceWorker|arcade-app\.js|rel="manifest"/.test(text(file)), file);
    const users = fs.readdirSync(path.join(ROOT, 'js')).filter(file => text(`js/${file}`).includes('serviceWorker')); assert.deepEqual(users, ['arcade-app.js']);
    assert.match(text('js/arcade-app.js'), /register\('sw\.js', \{scope: '\.\/', updateViaCache: 'none'\}\)/); assert(!fs.existsSync(path.join(ROOT, 'sw.js')));
});

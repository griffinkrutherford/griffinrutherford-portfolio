/*
 * Puts the newest build of both games into early/, next to the games everybody gets. js/early-door.js on the homepage leads there.
 *
 *   node tools/early/build.cjs <folder of the newer build>
 *
 * early/ holds every file such a game asks for, so that nothing is shared with the regular games. Its pages keep their saves under names of their own
 * (tools/early/saves.js), begin with a copy of the regular progress, are not found by search engines and cannot be installed.
 */
const fs = require('node:fs'), path = require('node:path');
const from = path.resolve(process.argv[2] || ''), root = path.join(__dirname, '..', '..'), to = path.join(root, 'early');
const {APPS, plan} = require(path.join(from, 'tools/arcade-app/build.cjs')), saves = fs.readFileSync(path.join(__dirname, 'saves.js'), 'utf8').trim();
fs.rmSync(to, {recursive: true, force: true});
const put = (file, data) => { const place = path.join(to, file); fs.mkdirSync(path.dirname(place), {recursive: true}); fs.writeFileSync(place, data); };
const once = (text, a, b) => { if (text.split(a).length !== 2) throw new Error(`tools/early/build.cjs expected this once: ${a}`); return text.replace(a, () => b); };
const all = new Set();
for (const app of Object.keys(APPS)) {
    const {release, out} = plan(app, from);
    for (const [address] of release.files) if (address.startsWith('../')) all.add(address.slice(3).split('?')[0]);
    for (const icon of ['icon-192.png', 'icon-512.png']) put(`${app}/icons/${icon}`, fs.readFileSync(path.join(from, app, 'icons', icon)));
    let page = out[`${app}/index.html`];
    page = once(page, '    <link rel="manifest" href="app.webmanifest">\n', `    <meta name="robots" content="noindex, nofollow">\n    <script>\n${saves}\n    </script>\n`);
    page = page.replace(/ *<link rel="apple-touch-icon"[^>]*>\n/, '').replace(/ *<meta name="(mobile|apple-mobile)-web-app-capable"[^>]*>\n/g, '');
    page = once(page, '<p class="app-state" role="status"></p>', '<p>Early build. Its flash tests are not finished: please skip it if flashing lights affect you.</p>\n        <p class="app-state" role="status"></p>');
    put(`${app}/index.html`, page);
}
for (const file of all) put(file, fs.readFileSync(path.join(from, file)));
console.log(`early/: ${all.size} files and two pages`);

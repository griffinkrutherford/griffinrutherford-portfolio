/*
 * Puts the newest build of both games into early/, next to the games everybody gets. js/early-door.js on the homepage leads there.
 *
 *   node tools/early/build.cjs <folder of the newer build>
 *
 * early/ holds every file such a game asks for, so that nothing is shared with the regular games. Its pages keep their saves under names of their own
 * (tools/early/saves.js), begin with a copy of the regular progress and are not found by search engines. They can be installed
 * beside the regular apps: another name, another address and another shelf for what they save (tools/arcade-app/worker.js).
 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const sum = data => crypto.createHash('sha256').update(data).digest('hex');
const from = path.resolve(process.argv[2] || ''), root = path.join(__dirname, '..', '..'), to = path.join(root, 'early');
const {APPS, plan} = require(path.join(from, 'tools/arcade-app/build.cjs')), saves = fs.readFileSync(path.join(__dirname, 'saves.js'), 'utf8').trim();
fs.rmSync(to, {recursive: true, force: true});
const put = (file, data) => { const place = path.join(to, file); fs.mkdirSync(path.dirname(place), {recursive: true}); fs.writeFileSync(place, data); };
const once = (text, a, b) => { if (text.split(a).length !== 2) throw new Error(`tools/early/build.cjs expected this once: ${a}`); return text.replace(a, () => b); };
const all = new Set();
for (const app of Object.keys(APPS)) {
    const {release, out} = plan(app, from);
    for (const [address] of release.files) if (address.startsWith('../')) all.add(address.slice(3).split('?')[0]);
    for (const icon of fs.readdirSync(path.join(from, app, 'icons'))) put(`${app}/icons/${icon}`, fs.readFileSync(path.join(from, app, 'icons', icon)));
    let page = out[`${app}/index.html`];
    page = once(page, '    <link rel="manifest" href="app.webmanifest">\n', `    <link rel="manifest" href="app.webmanifest">\n    <meta name="robots" content="noindex, nofollow">\n    <script>\n${saves}\n    </script>\n`);
    const {name} = APPS[app]; page = once(page, `<title>${name}</title>`, `<title>${name} Early</title>`); page = once(page, `web-app-title" content="${name}"`, `web-app-title" content="${name} Early"`);
    page = once(page, '<p class="app-state" role="status"></p>', '<p>Early build. Its flash tests are not finished: please skip it if flashing lights affect you.</p>\n        <p class="app-state" role="status"></p>');
    /* The page carries the sum of itself, by which the worker knows it. The list of the release is the same but for the page and the manifest. */
    page = page.replace(/data-release="\w*"/, 'data-release=""'); const mark = sum(page).slice(0, 16); page = page.replace('data-release=""', `data-release="${mark}"`); put(`${app}/index.html`, page);
    const manifest = `${JSON.stringify({...JSON.parse(out[`${app}/app.webmanifest`]), id: `/early/${app}/`, name: `${name} Early`, short_name: `${name} Early`, start_url: `/early/${app}/`, scope: `/early/${app}/`}, null, 2)}\n`; put(`${app}/app.webmanifest`, manifest);
    const files = release.files.map(([address, was, size, kind]) => address === './' ? [address, mark, Buffer.byteLength(page), kind] : address === 'app.webmanifest' ? [address, sum(manifest).slice(0, 32), Buffer.byteLength(manifest), kind] : [address, was, size, kind]);
    const list = {app: `early-${app}`, version: sum(JSON.stringify(files)).slice(0, 12), files};
    put(`${app}/sw.js`, `/* Made by tools/early/build.cjs. */\nconst RELEASE = ${JSON.stringify(list)};\n${fs.readFileSync(path.join(from, 'tools/arcade-app/worker.js'), 'utf8')}`);
}
for (const file of all) put(file, fs.readFileSync(path.join(from, file)));
console.log(`early/: ${all.size} files and two pages`);

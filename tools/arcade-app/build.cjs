/*
 * Makes the two arcade apps from what the site has. Run it after every change to a file of the games, last before the commit:
 *
 *   node tools/arcade-app/build.cjs           writes the pages, manifests and workers in kaleidovoid/ and amazement/
 *   node tools/arcade-app/build.cjs --check   says whether they are up to date (tests/arcade-app.test.cjs does the same)
 *   node tools/arcade-app/build.cjs --off     the way back: the workers remove themselves and all they have saved (tools/arcade-app/off.js)
 *
 * Nothing about the files is written down twice: which there are and their ?v= come from index.html, js/arcade.js, js/pacman.js, js/shooter-packs.js,
 * the list of sounds and the machines' lists. Something new that a game loads in another way has to be added in `later` below;
 * tests/arcade-app.browser.cjs plays the games and fails when they ask for a file that is not in the list.
 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..', '..');
const APPS = {
    kaleidovoid: {game: 'shooter', name: 'Kaleidovoid', description: 'Strange skies, one small ship.', without: /js\/(pacman\.|pacman-core|maze-)/, sounds: 'void'},
    amazement: {game: 'maze', name: 'aMAZEment', description: 'One purse. Nosy neighbors.', without: /js\/shooter/, sounds: 'maze'}
};
/* Only for the homepage: its glass, its scrolling, its turning machines. */
const HOMEPAGE = /^(vendor\/|js\/(home-|script\.js|ai-token|arcade-cabinets|arcade-machine))/;

function plan(app, root = ROOT) {
    const read = file => fs.readFileSync(path.join(root, file), 'utf8'), own = APPS[app], index = read('index.html');
    const need = (match, what) => { if (!match) throw new Error(`tools/arcade-app/build.cjs does not understand ${what} any more`); return match[1]; };
    const evaluate = (code, more = {}) => vm.runInNewContext(code, more);

    /* What the homepage loads with tags, without what is only for the homepage. */
    const local = all => [...all].map(m => m[1]).filter(url => !/^https?:/.test(url));
    const styles = local(index.matchAll(/<link rel="stylesheet" href="([^"]+)"/g));
    const scripts = local(index.matchAll(/<script src="([^"]+)"/g)).filter(url => !HOMEPAGE.test(url) && !own.without.test(url));
    const sum = data => crypto.createHash('sha256').update(data).digest('hex'), mark = file => sum(fs.readFileSync(path.join(root, file))).slice(0, 8);
    styles.push(`css/arcade-app.css?v=${mark('css/arcade-app.css')}`); scripts.unshift(`js/arcade-app.js?v=${mark('js/arcade-app.js')}`);

    /* What js/arcade.js, js/pacman.js and js/shooter-packs.js add. */
    const code = [...styles, ...scripts], later = [], arcade = read('js/arcade.js'), version = need(arcade.match(/const VERSION = '([^']+)'/), 'the version in js/arcade.js');
    if (own.game === 'shooter') {
        const list = need(arcade.match(/const shooter = (\[.*?\]\.map\(.*?\));\n/s), 'the list of js/shooter-*.js in js/arcade.js');
        const entry = need(arcade.match(/(styles: \[[^\]]*\], files: \[[^\]]*\])/), 'the files of the game in js/arcade.js');
        const {styles: more, files} = evaluate(`const shooter = ${list}; ({${entry}})`);
        const packs = evaluate(`(${need(read('js/shooter-packs.js').match(/const FILES = (\{.*?\});\n/s), 'js/shooter-packs.js')})`);
        code.push(...[...more, ...files, ...Object.values(packs).flat().map(part => `js/shooter-${part}.js`)].map(file => `${file}?v=${version}`));
    } else {
        const pacman = read('js/pacman.js'), tag = evaluate(`(${need(pacman.match(/const tag = (file => [^;]+);/), 'tag() in js/pacman.js')})`);
        const files = evaluate(need(pacman.match(/Promise\.all\((\['arcade-scores\.css'.*?\])\.map\(add\)/s), 'the list in js/pacman.js'));
        code.push(...files.map(file => `${file.endsWith('.css') ? 'css' : 'js'}/${file}?v=${tag(file)}`));
    }
    /* A file that a tag has brought is not loaded again under another number. */
    const seen = new Set(), once = code.filter(url => { const file = url.split('?')[0]; return !seen.has(file) && seen.add(file); });
    /* The games' letters lie inside css/arcade-fonts.css, so there are no font files to list. */
    if (!/src: url\('data:font/.test(read('css/arcade-fonts.css')) || /url\((?!'data:)/.test(read('css/arcade-fonts.css'))) throw new Error('css/arcade-fonts.css loads files now: list them here');

    const list = require(path.join(root, 'js/arcade-sound-list.js')), treatments = require(path.join(root, 'js/arcade-treatments.js')), sound = file => `audio/arcade/${file}.mp3?v=${list.version}`;
    for (const name of new Set([...Object.keys(list.music), ...Object.values(treatments).map(one => one.file)])) if (name.startsWith(`${own.sounds}/`)) later.push(sound(name));
    /* An effect that only the files of the other game name stays out. When in doubt it comes along: they are small. */
    const mine = once.filter(url => url.startsWith('js/')).map(url => url.split('?')[0]).filter(file => file !== 'js/arcade-sound-list.js').map(read).join('\n');
    const theirs = fs.readdirSync(path.join(root, 'js')).filter(file => (own.game === 'maze' ? /^shooter/ : /^(maze|pacman)/).test(file)).map(file => read(`js/${file}`)).join('\n');
    const names = (text, name) => new RegExp(`['"\`]${name}['"\`]|\\b${name}:`).test(text);
    for (const name of Object.keys(list.effects)) if (names(mine, name) || !names(theirs, name)) later.push(sound(`fx/${name}`));
    if (list.voices?.[own.sounds]) later.push(sound(`fx/voices-${own.sounds}`));

    const view = need(read('js/arcade-view.js').match(/const VERSION = '([^']+)'/), 'the version in js/arcade-view.js'), machine = `images/arcade/${own.game}/`;
    const parts = Object.keys(JSON.parse(read(`${machine}cabinet.json`)).close.parts).filter(part => part !== 'lamp');
    later.push(...['cabinet.json', 'play.avif', ...parts.map(part => `play-${part}.avif`)].map(file => `${machine}${file}?v=${view}`), `images/arcade/room.webp?v=${view}`, `${machine}mini.webp`);
    for (const file of fs.readdirSync(path.join(root, 'images/arcade')).sort()) if (/^luna-.*\.png$/.test(file)) later.push(`images/arcade/${file}?v=${need(read('js/arcade-luna.js').match(/luna-\$\{mood\}\.png\?v=(\w+)/), 'the pictures in js/arcade-luna.js')}`);

    const icons = ['icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-180.png'], tab = '    ';
    const made = page => read('tools/arcade-app/page.html').replace(/\{\{(\w+)\}\}/g, (all, key) => ({
        ...own, mark: page, canvas: own.game === 'maze' ? '<canvas id="pacman-maze" aria-hidden="true"></canvas>' : '',
        styles: styles.map(url => `${tab}<link rel="stylesheet" href="../${url}">`).join('\n'), scripts: scripts.map(url => `${tab}<script src="../${url}"></script>`).join('\n')
    })[key]);
    const pageMark = sum(made('')).slice(0, 16), html = made(pageMark);
    const manifest = `${JSON.stringify({
        id: `/${app}/`, name: own.name, short_name: own.name, description: own.description, lang: 'en-US', start_url: `/${app}/`, scope: `/${app}/`, display: 'fullscreen', display_override: ['fullscreen', 'standalone'],
        background_color: '#07040f', theme_color: '#07040f', categories: ['games'],
        icons: [192, 512].flatMap(size => [['icon', 'any'], ['maskable', 'maskable']].map(([file, purpose]) => ({src: `icons/${file}-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose})))
    }, null, 2)}\n`;

    const entry = (address, file, kind) => { const data = file === null ? Buffer.from(manifest) : fs.readFileSync(path.join(root, file)); return [address, sum(data).slice(0, 32), data.length, kind]; };
    const files = [['./', pageMark, Buffer.byteLength(html), 2], entry('app.webmanifest', null, 1), ...icons.map(icon => entry(icon, `${app}/${icon}`, 1)),
        ...once.map(url => entry(`../${url}`, url.split('?')[0], 1)), ...later.map(url => entry(`../${url}`, url.split('?')[0], 0))];
    const release = {app, version: sum(JSON.stringify(files)).slice(0, 12), files};
    const worker = `/* Made by tools/arcade-app/build.cjs from tools/arcade-app/worker.js. Change that one. */\nconst RELEASE = {"app": "${app}", "version": "${release.version}", "files": [\n${files.map(file => JSON.stringify(file)).join(',\n')}\n]};\n${read('tools/arcade-app/worker.js')}`;
    return {release, out: {[`${app}/index.html`]: html, [`${app}/app.webmanifest`]: manifest, [`${app}/sw.js`]: worker}};
}
/* What is not as it would be made now. */
function stale(root = ROOT) {
    return Object.keys(APPS).flatMap(app => Object.entries(plan(app, root).out)).filter(([file, text]) => !fs.existsSync(path.join(root, file)) || fs.readFileSync(path.join(root, file), 'utf8') !== text).map(([file]) => file);
}
module.exports = {APPS, ROOT, plan, stale};

if (require.main === module) {
    const [mode] = process.argv.slice(2), write = (file, text) => fs.writeFileSync(path.join(ROOT, file), text);
    if (mode === '--check') { const old = stale(); console.log(old.length ? `Out of date: ${old.join(', ')}. Run node tools/arcade-app/build.cjs` : 'Up to date'); process.exitCode = old.length ? 1 : 0; }
    else for (const app of Object.keys(APPS)) {
        if (mode === '--off') { write(`${app}/sw.js`, fs.readFileSync(path.join(__dirname, 'off.js'), 'utf8')); console.log(`${app}: the worker removes itself`); continue; }
        const {release, out} = plan(app), size = kind => (release.files.filter(file => !kind === !file[3]).reduce((all, file) => all + file[2], 0) / 1e6).toFixed(2);
        for (const [file, text] of Object.entries(out)) write(file, text);
        console.log(`${app} ${release.version}: ${release.files.length} files, ${size(1)} MB for the game, ${size(0)} MB of sound and pictures`);
    }
}

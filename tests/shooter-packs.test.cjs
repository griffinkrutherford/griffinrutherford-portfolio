/* What is behind the glass comes later: the game starts without it, the place is whole when its files are there, and one that did not come is asked for again. Run: node --test tests/shooter-packs.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, `../js/${name}`), 'utf8'), names = /const shooter = \[([^\]]+)\]/.exec(read('arcade.js'))[1].match(/'[^']+'/g).map(n => n.slice(1, -1));

/* A page with every early file, in its order, and nothing more. */
function open() {
    const asked = [], page = {addEventListener() {}, document: {addEventListener() {}, currentScript: {src: 'https://here/js/shooter-packs.js?v=7'}, createElement: () => ({remove() {}}), head: {append: el => asked.push(el)}}, setTimeout, console}; page.self = page.window = page; vm.createContext(page);
    for (const name of ['arcade-sound-list', 'arcade-treatments', 'arcade-samples']) vm.runInContext(read(`${name}.js`), page, {filename: name});
    for (const name of names) if (!/^(credits|deep-look|menu)$/.test(name)) vm.runInContext(read(`shooter-${name}.js`), page, {filename: name});
    return {page, asked, data: {...page.ShooterStages, ...page.ShooterWorlds, ...page.ShooterBosses}, bring() { for (const el of asked.splice(0)) { vm.runInContext(read(el.src.split('/').at(-1).split('?')[0]), page); el.onload(); } }};
}
const still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false}, run = (g, n) => { while (n--) { g.step(still); g.drain(); } };

test('every world of the journey is there from the start, and what is behind the glass once its files are', async () => {
    const {page, asked, data, bring} = open(), packs = page.ShooterPacks; assert.equal(asked.length, 0);
    for (const world of data.WORLDS) assert.ok(packs.ready(world.id), world.id);
    for (const place of data.PLACES) {
        assert.ok(!packs.ready(place.id)); const coming = packs.fetch(place.id), many = asked.length; assert.ok(many > 1 && asked.every(el => el.src.startsWith('https://here/js/shooter-') && el.src.endsWith('?v=7'))); packs.fetch(place.id); assert.equal(asked.length, many, 'asked for once');
        bring(); await coming; assert.ok(packs.ready(place.id));
    }
    for (const stage of data.ASIDE) assert.ok((data.BOSSES[stage.boss] || data.BEHIND[stage.boss]).phases.length, stage.id);
    const pixels = new Uint32Array(180 * 270); data.PLACES[0].paint(pixels, 3, .5, {W: 180, H: 270, scroll: 40, beat: 4, calm: false, final: false, ship: 90}); assert.ok(new Set(pixels).size > 4, 'it has a sky');
});

test('the last stage waits for what is behind it, and a file that did not come is asked for again', async () => {
    const {page, asked, data, bring} = open(), packs = page.ShooterPacks, g = page.ShooterCore.createGame({data, seed: 1, start: '10-F', difficulty: 'abyss'});
    const lost = packs.fetch('x2'); asked.splice(0).forEach(el => el.onerror()); await assert.rejects(lost); g.state = 'clear'; g.outcome = 'kept'; g.timer = 0; g.waiting = !packs.ready('x2'); run(g, 240); assert.equal(g.stage.id, '10-F');
    await new Promise(done => setTimeout(done, 3100)); const again = packs.fetch('x2'); bring(); await again; g.waiting = !packs.ready('x2'); run(g, 12); assert.equal(g.stage.id, 'x2');
});

test('where the files never come, the journey ends as it does without them', () => {
    const {page, data} = open(), g = page.ShooterCore.createGame({data, seed: 1, start: '10-F', difficulty: 'abyss'}); g.state = 'clear'; g.outcome = 'kept'; g.timer = 0; g.closed = true; run(g, 12); assert.equal(g.state, 'ending');
});

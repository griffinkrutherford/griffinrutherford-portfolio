/* The second set of colors every boss wears on the highest difficulty: complete, nothing but colors, and no brighter than what the flash tests allowed before.
   node --test tests/arcade-second.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../js', name), 'utf8'), HEX = /^#[0-9a-f]{6}$/;
const line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, light = c => [.2126, .7152, .0722].reduce((sum, w, i) => sum + w * line(parseInt(c.slice(1 + i * 2, 3 + i * 2), 16)), 0);
const Second = require('../js/shooter-second.js'), {BOSSES, BEHIND, wear} = require('../js/shooter-bosses.js');

test('every boss of Kaleidovoid has one', () => {
    const own = {last: 'shooter-last-look.js', x2: 'shooter-x2-glass.js', x3: 'shooter-x2-void.js', xs: 'shooter-shell-mask.js', xg: ''}; // these keep theirs beside their pictures; Everybody is the others again
    for (const id of [...Object.keys(BOSSES), ...Object.keys(BEHIND)]) assert(Second[id] || id in own, id);
});
test('each color in it is one its boss is painted with, and is changed', () => {
    const source = read('shooter-bosses.js') + read('shooter-dream-bosses.js') + read('shooter-host.js');
    for (const [id, set] of Object.entries(Second)) for (const [from, to] of Object.entries(set)) { assert.match(from, HEX, id); assert.match(to, HEX, `${id} ${from}`); assert(source.includes(`'${from}'`), `${id}: nobody is painted with ${from}`); assert.notEqual(from, to, id); }
});
test('the light before an attack, the outline and white are the same for everybody', () => {
    for (const [id, set] of Object.entries(Second)) for (const c of ['#ffe066', '#0a0618', '#ffffff']) assert(!(c in set), `${id} ${c}`);
});
test('the bosses that fill the picture are tone for tone as light as before', () => {
    const near = (a, b, who) => assert(Math.abs(light(a) - light(b)) < .012, `${who}: ${a} and ${b}`), list = (text, name) => new Function(`return ${new RegExp(`${name} = ([\\[{][\\s\\S]*?\\n    [\\]}]);`).exec(text)[1]}`);
    const look = require('../js/shooter-last-look.js'), faded = list(read('shooter-last-look.js'), 'FADED')(); for (const [kind, colors] of Object.entries(look.COLOURS)) colors.forEach((c, i) => near(c, faded[kind][i], kind));
    const text = read('shooter-x2-void.js'), first = list(text, 'const INKS')(), jade = new Function('INKS', `return ${/const JADE = (\[[\s\S]*?\n    \]);/.exec(text)[1]}`)(first); first.forEach((ramp, k) => ramp.forEach((c, i) => near(c, jade[k][i], `Void ${k}`)));
});
test('every boss of aMAZEment has one, for each of its colors', () => {
    const sets = [...require('../js/maze-art.js').BOSSES, require('../js/maze-dream-art.js').STAYED];
    for (const {colours, second} of sets) { assert.deepEqual(Object.keys(second).sort(), Object.keys(colours).sort()); assert(Object.keys(colours).some(k => colours[k] !== second[k])); for (const c of Object.values(second)) assert.match(c, HEX); }
});
test('wearing it changes no rule', () => {
    const Core = require('../js/shooter-core.js'), data = {...require('../js/shooter-stages.js'), ...require('../js/shooter-worlds.js'), BOSSES}, play = on => { wear(on); const g = Core.createGame({data, difficulty: 'abyss', seed: 5, start: '2-B', practice: true}); for (let i = 0; i < 2400; i++) { g.lives = 9; g.step({move: i % 240 < 120 ? 1 : -1, fire: true}); } return JSON.stringify([g.score, g.boss.hp, g.ship.x, g.bullets.filter(b => b.on).map(b => [b.x, b.y])]); };
    assert.equal(play(false), play(true)); wear(false);
    for (const file of ['shooter-core.js', 'pacman-core.js', 'maze-bosses.js']) assert(!/ShooterSecond|shooter-second|\.wear\(/.test(read(file)), file);
});

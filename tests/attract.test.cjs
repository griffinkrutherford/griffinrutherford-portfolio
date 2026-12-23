/* The games that play themselves on the homepage show only what everybody can choose from the start. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');

test('the Kaleidovoid demo stays in the first three worlds, without bosses', () => {
    const reel = JSON.parse(read('shooter.js').match(/const REEL = (\[.*?\]);/)[1].replace(/'/g, '"')), stages = [...read('shooter-stages.js').matchAll(/'(\d+-[\dBF]\+?)'/g)].map(m => m[1]);
    assert.ok(reel.length >= 6);
    for (const id of reel) { assert.match(id, /^[123]-\d/); assert.ok(stages.includes(id), `${id} is a stage`); }
    assert.doesNotMatch(read('shooter.js').match(/class="kv-marquee"[^`]*/)[0], /\b(ten|eleven|\d+) (skies|bosses|worlds)/i, 'the sign does not count what is hidden');
});
test('the aMAZEment demo stays in the first three worlds, without bosses', () => {
    const pick = read('pacman.js').match(/levels\.STAGES\.filter\((stage => [^:]*?)\) : \[\]/)[1], {STAGES} = require('../js/maze-levels.js'), shown = STAGES.filter(eval(pick));
    assert.ok(shown.length >= 6);
    for (const s of shown) assert.ok(!s.boss && +s.id.split('-')[0] <= 3, s.id);
    const seen = new Set(shown.map((_, t) => shown[((t + 1) * 5) % shown.length].id)); assert.equal(seen.size, shown.length, 'the tour comes to every one of them');
});

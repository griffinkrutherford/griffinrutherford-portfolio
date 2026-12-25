/* The twelve attacks of the kaleidoscope: each is announced, each has its own shape and colors, none comes twice in a row, and each can be flown unhurt. node --test tests/shooter-glass.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), attacks = require('../js/shooter-x2-attacks.js'), {ALL, PLAY, marks} = attacks, shots = require('../js/shooter-x2-shots.js'), bullets = require('../js/shooter-bullets.js'), pilots = require('../js/shooter-pilot.js');
const LEVELS = ['calm', 'drift', 'fever', 'abyss'], WARN = [1.4, 1.1, .9, .7], IDS = Object.keys(ALL), homeOf = id => PLAY.findIndex(l => l.includes(id));
/* One attack alone, twice; it is held in the stretch of the fight it belongs to. */
function fly(id, difficulty, seed, seen = () => {}) {
    const home = homeOf(id), list = PLAY[home], g = core.createGame({data, difficulty, seed, start: 'x2', practice: true, half: home || undefined}), pilot = pilots.create(); let hits = 0, done = 0, on = false; PLAY[home] = [id];
    try { while (g.time < 60 && done < 2) { g.lives = 9; const b = g.boss; if (b.wake && b.entering <= 0) { b.hp = b.maxHp * (home === 2 ? .3 : .95); if (b.attack.state === 'rest') { if (on) done++; on = false; } else if (b.attack.id === id) on = true; } g.step(pilot.fly(g)); for (let i = 0; i < g.eventCount; i++) if (g.events[i].type === 'playerHit') hits++; seen(g); g.drain(); } } finally { PLAY[home] = list; }
    assert(done === 2, `${id} came twice`); return hits;
}
for (const [level, difficulty] of LEVELS.entries()) test(`${difficulty}: nothing of an attack can hurt before it was shown for as long as was promised`, () => {
    for (const id of IDS) { let shown = null, met = false; fly(id, difficulty, 4 + level, g => { const a = g.boss.attack; if (a.id !== id || a.state === 'rest') { shown = null; met = false; return; } if (shown === null && marks(g).length) shown = g.time; if (!met && g.bullets.some(b => b.on && !b.safe && b.t < .02 && b.from === id && !(b.hue === attacks.LOOKS.NAIL && b.u > 8))) { met = true; if (id !== 'shards') assert(shown !== null && g.time - shown >= WARN[level] - .05, `${id}: ${shown === null ? 'not shown' : (g.time - shown).toFixed(2) + ' s'}`); } }); }
});
test('every attack has a shape and colors that no other one has', () => {
    const used = new Map(), draw = bullets.draw; bullets.draw = () => {};
    try { for (const id of IDS) { const hues = new Set(); fly(id, 'drift', 6, g => { for (const b of g.bullets) if (b.on && b.from === id) hues.add(b.hue); }); assert(hues.size, id); for (const h of hues) { assert(!used.has(h) || h === attacks.LOOKS.BUBBLE, `${id} throws what ${used.get(h)} throws: ${h}`); used.set(h, id); } } } finally { bullets.draw = draw; }
    assert.equal(new Set(Object.values(shots.RUN).map(v => v.join())).size, Object.keys(shots.RUN).length);
});
test('never the same attack twice in a row, and not always in one order', () => {
    const orders = new Set(); for (const seed of [1, 2, 3]) { const g = core.createGame({data, difficulty: 'drift', seed, start: 'x2', practice: true}), pilot = pilots.create(), order = []; let last = ''; while (g.time < 75) { g.lives = 9; g.boss.hp = Math.max(g.boss.hp, g.boss.maxHp * .9); g.step(pilot.fly(g)); g.drain(); const a = g.boss.attack, now = a.state === 'fire' ? a.id : ''; if (now && now !== last) order.push(now); last = now; } assert(order.length > 4); order.forEach((id, i) => assert.notEqual(id, order[i - 1])); orders.add(order.join()); } assert(orders.size > 1);
});
/* One flight without a hit shows that it is possible. The pilot is no master: it gets through the garland unhurt about every second time, so it has eight tries. */
test('each of them can be flown unhurt on every difficulty', () => { for (const difficulty of LEVELS) for (const id of IDS) assert([2, 33, 64, 7, 14, 21, 28, 35].some(seed => fly(id, difficulty, seed) === 0), `${id} on ${difficulty}`); });

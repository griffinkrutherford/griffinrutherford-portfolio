/* Everybody who was fought before, one after the other: who comes, for how long, and that a first shot is thrown only where and when it was drawn. node --test tests/shooter-glitch.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), {CAST, LEAD, SHOW, OUT, TOP} = require('../js/shooter-x2-glitch.js'), pilots = require('../js/shooter-pilot.js'), LEVELS = ['calm', 'drift', 'fever', 'abyss'];
const make = (difficulty, seed) => core.createGame({data, difficulty, seed, start: 'xg', practice: true});
function fly(difficulty, seed, seen = () => {}, whole = false) {
    const g = make(difficulty, seed), pilot = pilots.create(); let hits = 0; while (g.time < 300 && g.stage.id === 'xg') { g.lives = 9; g.step(pilot.fly(g)); for (let i = 0; i < g.eventCount; i++) if (g.events[i].type === 'playerHit') hits++; seen(g); g.drain(); if (!whole && g.boss.dying > 0) break; } return {g, hits};
}
test('every ordinary boss of the journey is in it, in its own world, with an attack that it has', () => {
    const met = data.STAGES.filter(s => s.boss && !s.final).map(s => s.boss); assert.deepEqual(Object.keys(CAST).sort(), met.sort());
    for (const [id, [world, attack]] of Object.entries(CAST)) { assert.equal(data.STAGES.find(s => s.boss === id).world, world, id); assert(data.BOSSES[id].phases.some(p => p.attacks.some(a => a.id === attack)), `${id} ${attack}`); }
});
test('each one throws something in its time, and leaves the game as it was', () => {
    const g = make('drift', 3), list = Object.keys(CAST), threw = new Map(), pilot = pilots.create(); let rules = null;
    while (threw.size < list.length && g.time < 200) { g.lives = 9; g.boss.hp = g.boss.maxHp; g.step(pilot.fly(g)); g.drain(); const s = g.boss.wake; if (!s?.now) continue; rules ??= JSON.stringify(g.rules); assert.equal(JSON.stringify(g.rules), rules, s.now.id); assert(!g.beams.some(b => b.on) && !g.enemies.some(e => e.state), s.now.id); if (g.bullets.some(b => b.on && !b.safe && b.from === s.now.attack.id)) threw.set(s.now.id, s.now.by); }
    assert.equal(threw.size, list.length, list.filter(id => !threw.has(id)).join());
});
for (const [level, difficulty] of LEVELS.entries()) test(`${difficulty}: the next one is announced in time, its first shots leave where they were drawn, and a change makes the old ones harmless`, () => {
    let turn = null, drawn = new Map(), since = 0, thrown = 0;
    fly(difficulty, 5 + level, g => {
        const s = g.boss.wake; if (!s || g.boss.entering > 0) return;
        if (s.next) for (const o of s.next.shots) if (o.first && !drawn.has(o)) drawn.set(o, g.time);
        if (s.now !== turn) { if (turn) assert(g.time - since >= SHOW[level] - .05, 'it stays its time'); turn = s.now; since = g.time; assert(g.bullets.every(b => !b.on || b.safe || b.t < .02), 'nothing old can hurt'); }
        if (s.old <= 0) assert(!g.bullets.some(b => b.on && b.safe), 'they go');
        if (s.now && s.t < .45) for (const b of g.bullets) if (b.on && !b.safe && b.t < .009) { const o = [...drawn].find(([o]) => Math.abs(o.a - b.a) < .01 && Math.hypot(o.x - b.x, o.y - b.y) < 2.5); assert(o, `${s.now.id}: a shot from nowhere`); assert(g.time - o[1] >= LEAD[level] - .03, `${s.now.id}: ${(g.time - o[1]).toFixed(2)} s`); thrown++; }
        for (const b of g.bullets) if (b.on && b.t < .009) assert(b.y >= TOP, 'not over its name');
    });
    assert(thrown > 20, `${thrown}`);
});
test('it can be flown unhurt on every difficulty', () => { for (const difficulty of LEVELS) assert([1, 2, 3].some(seed => fly(difficulty, seed).hits === 0), difficulty); });
test('one bar for all of them, a minute and a half at the most, and the shell round Void after it', () => {
    for (const difficulty of LEVELS) { const {g} = fly(difficulty, 8, () => {}, true); assert.equal(g.stage.id, 'xs', difficulty); assert(g.time > 40 && g.time < 125, `${difficulty} ${g.time.toFixed(0)}`); assert(OUT < .5); }
    const g = make('drift', 2); while (!g.boss.wake) { g.step({}); g.drain(); } assert.equal(g.checkpoint.id, 'xg');
});
test('whoever has no shots of their own borrows shapes and colors that exist', () => {
    const {RUN} = require('../js/shooter-x2-shots.js'), {shapes} = require('../js/shooter-bullets.js'); for (const [shape, run] of require('../js/shooter-x2-glitch-look.js').PLAIN) { assert(shapes.has(`x2 ${shape}`), shape); assert(RUN[run], run); }
});

/* The fight behind the last boss: how one gets there, what it asks for, and that everything they break is whole again afterwards. */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), X2 = require('../js/shooter-x2.js'), pilots = require('../js/shooter-pilot.js'), codes = require('../js/arcade-codes.js');
const LEVELS = Object.keys(core.DIFFICULTIES), make = (start, more) => core.createGame({data, difficulty: 'drift', seed: 5, start, practice: true, ...more});
/* The pilot flies to the end; look(game, event) sees everything on the way. */
function fly(id, difficulty, more = {}, look = () => {}) { const g = make(id, {difficulty, ...more}), pilot = pilots.create(); while (g.time < 600 && g.state !== 'done' && g.stage.id === id) { g.lives = 9; g.step(pilot.fly(g)); look(g, null); for (let i = 0; i < g.eventCount; i++) look(g, g.events[i]); g.drain(); } return g; }

test('the kaleidoscope is reached only from the end of the journey on Abyss, and no list betrays it', () => {
    const last = data.STAGES.find(s => s.final && !s.onward); assert(X2.leads(last, 'abyss', 'out')); for (const level of LEVELS.slice(0, 3)) assert(!X2.leads(last, level, 'out')); assert(!X2.leads(last, 'abyss', '')); assert(!X2.leads(data.STAGES[0], 'abyss', 'out'));
    for (const id of ['x2']) { assert(!data.STAGES.some(s => s.id === id || s.next === id)); assert(data.ASIDE.some(s => s.id === id)); const own = codes.create({game: id, levels: [id], storage: () => ({getItem: () => null, setItem() {}})}); assert(own.code(id)); assert(!own.isOpen(id)); assert.equal(own.enter(own.code(id)), id); assert(own.isOpen(id)); }
});
test('its name changes only for the four patterns and the ring (shooter-collide.test.cjs), one half at a time, and less than a fifth of the fight', () => {
    for (const difficulty of LEVELS) {
        let lit = 0, ring = 0, all = 0; const seen = new Set(), said = [];
        const g = fly('x2', difficulty, {}, (g, e) => { const s = g.boss.wake; if (e) { if (e.type === 'wallDown') said.push(e.role); return; } if (!s || g.state !== 'play' || g.boss.dying) return; all++; assert(['', 'a', 'c'].includes(s.lit)); if (s.lit && s.full.on) ring++; else if (s.lit) lit++; if (s.lit) { if (s.full.on) { assert.equal(s.lit, 'c'); assert(!s.wall); return; } seen.add(s.key + s.lit); assert(s.wall, 'only in a pattern'); } });
        assert.equal(g.state, 'done', difficulty); assert.equal(g.stage.id, 'x2', 'whoever does not look for more has won, and that is all'); assert.equal(g.outcome, ''); assert.deepEqual(said, ['1', '2', '3', '4']); assert.equal(seen.size, 8, [...seen].join()); /* so everybody has seen COLLIDE lit four times */ assert(lit / all < .2, `${difficulty}: ${(lit / all * 100).toFixed(1)}%`); assert((lit + ring) / all < .25, `${difficulty}: with the ring ${((lit + ring) / all * 100).toFixed(1)}%`);
        assert(!g.rules.wrap && !g.safety && !g.boss.wake.wrap, 'the edges are back');
    }
});
test('the name stands long enough before anything of its kind can be met', () => {
    let lit = '', at = 0, stood = 0; fly('x2', 'abyss', {}, (g, e) => { const s = g.boss.wake; if (!s) return; if (e) { if (e.type === 'collide') assert(stood > .8, `${s.key}: ${stood.toFixed(2)} s`); return; } stood = g.time - at; if (s.lit !== lit) { lit = s.lit; at = g.time; } });
});
test('no shot flies where the name stands', () => { fly('x2', 'fever', {}, g => { if (g.boss.wake && !g.boss.dying && g.state === 'play') for (const b of g.bullets) if (b.on && b.t > .05) assert(b.y > 24, `${b.y}`); }); });
test('whoever does not understand gets the old name back, three hints, and keeps the last ship until the last of them', () => {
    const g = make('x2', {difficulty: 'fever'}), pilot = pilots.create(), hints = new Set(); let names = new Set();
    while (g.time < 200 && !(g.boss.wake?.wall)) { g.lives = 9; g.step(pilot.fly(g)); g.drain(); }
    const from = g.time; while (g.time < from + 62) { g.lives = 1; g.step({move: 0, climb: 0, drag: 0, lift: 0, fire: true}); g.drain(); hints.add(g.hint); names.add(g.boss.wake.lit); assert.notEqual(g.state, 'over'); }
    assert.deepEqual([...hints].sort(), [0, 1, 2, 3]); assert.deepEqual([...names].sort(), ['', 'a', 'c']);
    for (const [key, lines] of Object.entries(data.BEHIND.x2.hints)) { assert.equal(lines.length, 3, key); for (const line of lines) assert(line.length < 100, line); }
});
/* The end of it, flown by hand(t, ship): what is pressed t seconds after it broke. */
function leave(difficulty, hand) {
    const g = make('x2', {difficulty, half: 4}), pilot = pilots.create(), names = [], still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false}; let hurt = 0, narrow = 1;
    while (g.state !== 'done' && g.stage.id === 'x2' && g.time < 200) {
        const s = g.boss.wake, t = g.boss.on && s?.gone || 0; if (!t) { g.lives = 9; if (g.boss.entering <= 0 && g.time > 6 && g.boss.hp > 5) g.boss.hp = 5; }
        g.step(t ? {...still, ...hand(t, g.ship)} : pilot.fly(g)); if (t > 4) narrow = Math.min(narrow, s.hole); for (let i = 0; i < g.eventCount; i++) { const e = g.events[i]; if (t && e.type === 'playerHit') hurt++; if (t && e.type === 'name') names.push(e.value); } g.drain();
    }
    assert.equal(hurt, 0, 'nothing there hurts'); return {id: g.stage.id, state: g.state, outcome: g.outcome, names, narrow};
}
const toward = (ship, x, y) => ({move: Math.abs(x - ship.x) < 1 ? 0 : Math.sign(x - ship.x), climb: Math.abs(y - ship.y) < 1 ? 0 : Math.sign(ship.y - y)}), drawn = (ship, x, y) => ({drag: Math.max(-1.5, Math.min(1.5, x - ship.x)), lift: Math.max(-1.5, Math.min(1.5, ship.y - y))});
test('whoever holds fire and flies into the ring goes on, with keys or a finger, on every difficulty', () => {
    for (const difficulty of LEVELS) for (const go of [toward, drawn]) { const r = leave(difficulty, (t, ship) => t > 6 ? go(ship, 90, 104) : {}); assert.equal(r.id, 'xl', `${difficulty} ${go.name}`); assert.deepEqual(r.names, [1]); }
    assert.equal(leave('drift', (t, ship) => t > 12.9 ? toward(ship, 90, 104) : {}).id, 'xl', 'it waits for whoever is nearly there');
});
test('whoever shoots at it makes it small and is told so, and it opens again afterwards', () => {
    let r = leave('fever', (t, ship) => ({...toward(ship, 90, 104), fire: true})); assert.equal(r.id, 'x2'); assert.equal(r.state, 'done'); assert(r.narrow < .5); assert(r.names.includes(2));
    r = leave('fever', (t, ship) => t < 7 ? {fire: true} : t > 9 ? toward(ship, 90, 104) : {}); assert.equal(r.id, 'xl'); assert.deepEqual(r.names.slice(-2), [2, 1]);
});
test('whoever only flies about, or does nothing, has the whole ending', () => { for (const hand of [() => ({}), t => ({move: Math.sin(t) > 0 ? 1 : -1}), t => ({move: Math.sin(t) > 0 ? 1 : -1, fire: true})]) { const r = leave('drift', hand); assert.equal(r.id, 'x2'); assert.equal(r.state, 'done'); assert.equal(r.names.at(-1), 0, 'its own name again'); } });
test('what is broken stays broken after the last ship', () => { for (const wall of [1, 2, 3, 4]) { const g = make('x2', {half: wall}); for (let i = 0; i < 900; i++) { g.lives = 9; g.step({move: 0, climb: 0, drag: 0, lift: 0}); g.drain(); } assert.equal(g.boss.wake.solved, wall); assert.equal(g.boss.phase, wall >= 3 ? 1 : 0); } });
test('lost three times in a row, every fight goes on from its mark each time', () => {
    const lose = g => { for (let i = 0; i < 60 * 30 && g.state !== 'over'; i++) { if (g.ship.dead <= 0) { g.ship.safe = 0; g.lives = 0; g.ship.dead = .01; } g.step({}); g.drain(); } assert.equal(g.state, 'over'); };
    for (const difficulty of LEVELS) for (const [id, half] of [['x2', 1], ['x2', 2], ['xl', true], ['xg', false], ['xs', false], ['xs', true], ['x3', false]]) {
        const g = make(id, {difficulty, half}), at = `${difficulty}, ${id} ${half}`; for (let i = 0; i < 300; i++) { g.lives = 9; g.step({}); g.drain(); }
        if (id === 'x2') g.checkpoint = {id, part: 0, score: 700, danced: 0, wall: half}; else if (id === 'xl' || half) g.checkpoint = {id, half: true, score: 700}; // as it is when that wall or phase has just been reached
        const mark = {...g.checkpoint}, phase = g.boss.phase; assert.equal(mark.id, id, at);
        for (const time of [1, 2, 3]) {
            lose(g); assert.equal(g.checkpoint?.id, id, `${at}, loss ${time}`); assert.equal(g.checkpoint.wall, mark.wall, `${at}, loss ${time}`); g.retry();
            assert.equal(g.lives, g.mode.lives); assert.equal(g.score, mark.score); assert.notEqual(g.state, 'over'); for (let i = 0; i < 300; i++) { g.lives = 9; g.step({}); g.drain(); }
            assert.equal(g.stage.id, id); if (id === 'x2') assert.equal(g.boss.wake.solved, half, `${at}, try ${time}`); else assert.equal(g.boss.phase, phase, `${at}, try ${time}`);
        }
    }
});
test('the five phases follow each other, in practice and in a run, and every one of them can be started by itself', () => {
    for (const practice of [true, false]) {
        const g = make('xl', {practice}), pilot = pilots.create(), way = ['xl']; while (g.time < 900 && !['done', 'ending', 'over'].includes(g.state)) { g.lives = 9; g.step(pilot.fly(g)); g.drain(); if (g.stage.id !== way.at(-1)) way.push(g.stage.id); }
        assert.deepEqual(way, ['xl', 'xg', 'xs', 'x3']); assert.equal(g.state, practice ? 'done' : 'ending'); assert.equal(g.outcome, 'free');
    }
    for (const id of ['x2', 'xl', 'xg', 'xs', 'x3']) { const g = make(id); for (let i = 0; i < 2400; i++) { g.lives = 9; g.step({}); g.drain(); } assert.equal(g.stage.id, id); assert(g.boss.on && g.boss.entering <= 0, id); }
});
test('Uncle Static has a mark in the middle: lost after it, the fight goes on from there', () => {
    const g = make('xl'), pilot = pilots.create(); while (g.boss.phase < 3 && g.time < 200) { g.lives = 9; g.step(pilot.fly(g)); g.drain(); } assert.equal(g.checkpoint.id, 'xl');
    g.lives = 1; while (g.state !== 'over' && g.time < 400) { if (g.ship.dead <= 0) { g.ship.safe = 0; g.lives = 0; g.ship.dead = .01; } g.step({}); g.drain(); } assert.equal(g.state, 'over'); const {score} = g.checkpoint;
    g.retry(); assert.equal(g.stage.id, 'xl'); assert.equal(g.boss.phase, 3); assert.equal(g.score, score); assert.equal(g.lives, g.mode.lives);
});
test('the last boss of the journey is as it was: no mark, nobody before it, and practice ends with it', () => {
    const {last} = data.BOSSES; assert.equal(last.phases.length, 4); assert.equal(last.checkpoint, undefined); assert.equal(last.restraint, true); assert.equal(last.name, 'Somebody Left It On');
    const g = fly('10-F', 'abyss'); assert.equal(g.state, 'done'); assert.equal(g.stage.id, '10-F');
});

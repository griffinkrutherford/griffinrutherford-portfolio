const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), Squad = require('../js/shooter-squad.js');
const {usual, stronger} = Squad, still = {move: 0, drag: 0, fire: false, tap: false, shift: false};
const make = more => core.createGame({data, seed: 7, ...more}), wings = g => g.wings.slice(0, g.ship.ships - 1).map(k => k || Squad.OWN);
const clear = g => { const id = g.stage.id; g.state = 'clear'; g.timer = 0; for (let i = 0; i < 2000 && g.stage.id === id && g.state === 'clear'; i++) { g.ship.safe = 9; g.step(still); } };

test('a run from the middle starts at zero and goes on like any other', () => {
    const g = make({start: '3-1', wings: usual('w3')}); assert.equal(g.score, 0); assert.deepEqual(wings(g), usual('w3'));
    clear(g); assert.equal(g.stage.id, '3-2'); assert.equal(g.state, 'ready');
});
test('the stage remembers what the ship came with, not what is left of it', () => {
    const g = make({start: '2-1', wings: ['star', 'crab'], capsules: 1, halo: true});
    assert.deepEqual(g.entry, {start: '2-1', loop: 0, capsules: 1, halo: true, wings: ['star', 'crab']});
    g.lives = 1; g.score = 5000; g.capsules = 0; assert.deepEqual(g.entry.wings, ['star', 'crab']);
    const next = make({...g.entry}); assert.equal(next.stage.id, '2-1'); assert.equal(next.score, 0); assert.equal(next.lives, core.DIFFICULTIES.drift.lives); assert.equal(next.capsules, 1); assert.equal(next.ship.halo, true); assert.deepEqual(wings(next), ['star', 'crab']);
});
test('three continues in a row change nothing', () => {
    let g = make({start: '4-B', difficulty: 'fever', wings: usual('w4')}); const first = g.entry;
    for (let i = 0; i < 3; i++) { g.score = 777; g.state = 'over'; g = make({difficulty: g.difficulty, ...g.entry}); assert.deepEqual(g.entry, first); assert.equal(g.stage.kind, 'boss'); assert.equal(g.score, 0); assert.equal(g.difficulty, 'fever'); }
});
test('a second round is continued in that round', () => {
    const g = make(); g.state = 'ending'; g.again(); assert.equal(g.entry.loop, 1); assert.equal(make({...g.entry}).loop, 1);
});
test('nobody comes back to a boss bare, and nobody loses a better squad', () => {
    for (const {id} of data.WORLDS) assert.deepEqual(stronger([], id), usual(id));
    assert.deepEqual(stronger(['own', 'own'], 'w3'), usual('w3')); assert.deepEqual(stronger(['star+crab', 'bell'], 'w3'), ['star+crab', 'bell']); assert.deepEqual(stronger(['ring', 'bell'], 'w3'), ['ring', 'bell'], 'as strong: the player keeps their own');
});

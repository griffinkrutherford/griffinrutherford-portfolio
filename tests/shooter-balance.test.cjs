/* The balance table: gains that fall, pauses, halos that fade, and bosses that answer a strong ship. What passes for hard is measured by shooter-measure.cjs. */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), Balance = require('../js/shooter-balance.js'), Layers = require('../js/shooter-layers.js'), {measure} = require('./shooter-measure.cjs'), {flight} = require('./shooter-way.cjs');
const {STEP} = core, LEVELS = Object.keys(core.DIFFICULTIES), FULL = ['star+star', 'star+crab'];
const still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false};
const start = (id, more) => { const g = core.createGame({data, seed: 7, start: id, practice: true, ...more}); g.timer = 0; g.step(still); g.ship.safe = 1e9; return g; };
const run = (g, seconds, watch, input = still) => { for (let i = 0; i < seconds / STEP; i++) { g.step(input); watch?.(g); g.drain(); } };

test('each table has every number for every difficulty, and Calm and Drift are never stricter than before', () => {
    const {old, new: now} = Balance.TABLES;
    assert.deepEqual(Object.keys(now), Object.keys(old));
    for (const table of [old, now]) for (const [key, row] of Object.entries(table)) if (Array.isArray(row)) { assert.equal(row.length, 4, key); assert(row.every(Number.isFinite), key); }
    for (const level of [0, 1]) for (const key of ['kills', 'bossItems', 'hanging', 'lasts', 'pause', 'refill', 'halo', 'after', 'covers', 'last', 'tough', 'own', 'rest']) assert.equal(now[key][level], old[key][level], `${key} on ${LEVELS[level]}`);
    assert.equal(now.layer[0], Balance.NEVER); assert.equal(now.rush[0], 0);
    for (const names of Object.values(now.ownBy)) for (const name of names) assert(Layers.OWN[name], name);
});

test('damage stacks with falling gains: more is always more, and each addition is worth less than the one before', () => {
    for (let level = 0; level < 4; level++) {
        const tune = Balance.pick('new', level), counts = rate => rate * Balance.worth(tune, rate), at = [1, 2, 3, 4, 5, 6].map(n => counts(n * tune.free));
        for (let i = 1; i < at.length; i++) { assert(at[i] > at[i - 1]); if (i > 1) assert(at[i] - at[i - 1] < at[i - 1] - at[i - 2]); }
        assert.equal(Balance.worth(Balance.pick('old', level), 100), 1);
    }
});

test('on Fever and Abyss a mixture is followed by a pause; on Calm and Drift it is not', () => {
    for (const [difficulty, waits] of [['calm', 0], ['drift', 0], ['fever', 8], ['abyss', 14]]) {
        const g = start('1-B', {difficulty}); g.take('echo'); g.take('bloom'); assert(g.power.b);
        run(g, g.power.t + .1, g => g.items.forEach(i => { i.on = false; })); assert.equal(g.power.id, '');
        g.take('prism'); g.take('comet'); assert.equal(g.power.id, waits ? 'comet' : 'prism+comet', difficulty);
        run(g, waits + .1, g => g.items.forEach(i => { i.on = false; })); g.take('tide'); g.take('slow'); assert(g.power.b, `${difficulty}: it mixes again`);
    }
});

test('nothing falls during the pause', () => {
    const g = start('1-B', {difficulty: 'abyss'}); g.take('echo'); g.take('bloom'); let resting = 0, fell = 0, before = 0;
    run(g, 26, g => { const n = g.items.filter(i => i.on).length; if (g.resting()) { resting += STEP; if (n > before) fell++; } before = n; });
    assert(resting > 12); assert.equal(fell, 0);
});

test('a halo fades on Fever and Abyss, and stays on Calm and Drift', () => {
    for (const [difficulty, seconds] of [['calm', 0], ['drift', 0], ['fever', 14], ['abyss', 10]]) {
        const g = start('1-B', {difficulty}); g.ship.halo = true; run(g, (seconds || 40) - .5); assert(g.ship.halo, difficulty); run(g, 1); assert.equal(g.ship.halo, !seconds, difficulty);
    }
});

test('a strong ship brings the next attack sooner, and a second layer; every warning keeps its length', () => {
    const fight = (balance, wings) => {
        const g = start('4-B', {difficulty: 'abyss', balance, wings}), {boss} = g, seen = {rest: [], tells: 0, layers: 0}; let state = '', since = 0, id = '';
        run(g, 240, g => {
            for (const p of boss.parts) p.hp = 1e6; boss.hp = 1e6; if (boss.entering > 0) return;
            since += STEP;
            if (boss.attack.state !== state) {
                const attack = boss.attacks.find(a => a.id === id);
                if (state === 'tell') { assert(since >= attack.tell - .02, `${id}: ${since}`); seen.tells++; }
                if (state === 'rest' && seen.tells > 1) seen.rest.push(since);
                state = boss.attack.state; id = boss.attack.id; since = 0;
            }
            if (state === 'fire' && boss.layer) { seen.layers++; if (boss.attack.t > .02 && boss.attack.t < Layers.WARN) assert(boss.warn, 'the layer is announced'); }
        });
        return {...seen, rest: Math.max(...seen.rest)};
    };
    const old = fight('old', FULL), bare = fight('new', []), full = fight('new', FULL);
    assert(full.rest < bare.rest && bare.rest < old.rest, `${full.rest} ${bare.rest} ${old.rest}`); assert(full.tells > bare.tells, `${full.tells} attacks, ${bare.tells} for a bare ship`);
    assert.equal(old.layers, 0); assert.equal(bare.layers, 0); assert(full.layers > 0);
});

test('Abyss has attacks no other difficulty has', () => {
    for (const difficulty of LEVELS) { const g = start('5-B', {difficulty}), more = g.boss.attacks.filter(a => Layers.OWN[a.id]).length; assert.equal(more, difficulty === 'abyss' ? 2 : 0, difficulty); }
});

test('a full ship beats a boss at most about a third faster than the usual one, and bosses last as long as they should', () => {
    for (const [stage, difficulty, least, most] of [['4-B', 'drift', 60, 100], ['6-B', 'abyss', 75, 125]]) {
        const mean = ship => [5, 82].map(seed => measure({stage, difficulty, ship, skill: 'practiced', seed}).fight).reduce((a, b) => a + b) / 2, usual = mean('usual'), full = mean('full');
        assert(usual > least && usual < most, `${stage} ${usual}`); assert(full > usual * .66, `${stage} ${full} of ${usual}`); assert(full < usual * 1.05, `${stage}: strong stays strong, ${full} of ${usual}`);
    }
});

/* The owner's rule. The whole proof takes long: node tests/shooter-way.cjs . abyss 2 full */
test('a full ship can get through Abyss without a hit', () => { for (const id of ['3-B', '4-1']) { const r = flight(id, 'abyss', 1, 'full'); assert(r.done); assert.equal(r.hits, 0, r.at.join(' ')); } });

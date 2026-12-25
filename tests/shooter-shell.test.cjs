/*
 * The Shell, the fight before Void: its stages, those who look after it, its mark, its name on the map, both masks, its warnings and its light.
 * Run: node --test tests/shooter-shell.test.cjs   FULL=1: without being hit on all four difficulties with six seeds, and the light on all four, with and without the calmer picture (some minutes)
 */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {core, data} = require('./shooter-sim.cjs'), pilots = require('../js/shooter-pilot.js'), R = require('../js/shooter-x2-shell.js'), Attacks = require('../js/shooter-attack-sounds.js'), {listen} = require('./shooter-sounds.cjs'), {flight} = require('./shooter-way.cjs'), {load, film} = require('./shooter-draw.cjs');
const LEVELS = ['calm', 'drift', 'fever', 'abyss'], make = (difficulty, seed = 4, more) => core.createGame({data, difficulty, seed, start: 'xs', practice: true, ...more});
/* Flies the fight and shows every step. */
function fly(difficulty, seed, seen = () => {}, more) { const g = make(difficulty, seed, more), pilot = pilots.create(); while (g.time < 200 && g.stage.id === 'xs' && !['done', 'over'].includes(g.state)) { g.lives = 9; g.step(pilot.fly(g)); seen(g, g.boss, g.boss.wake); g.drain(); } return g; }

test('asleep, whole, cracked, open: in this order, as long as they should be, and then Void', () => {
    for (const [level, difficulty] of LEVELS.entries()) for (const seed of [4, 9]) {
        const at = `${difficulty}, seed ${seed}`, order = [], from = {}, tubes = []; let most = 0; const note = (k, g) => { if (order.at(-1) !== k) { order.push(k); from[k] = g.time; } };
        const g = fly(difficulty, seed, (g, b, s) => { if (!s?.crew || b.entering > 0) return; note(s.end ? 'open' : ['asleep', 'whole', 'cracked'][b.phase], g); most = Math.max(most, s.crew.filter(o => o.state !== 'gone' && o.kind !== 'glove').length); assert.ok(s.crew.filter(o => o.state !== 'gone' && o.kind === 'glove').length < 2, at); if (!b.phase) tubes.push(s.tubes.filter(q => q.cut).length); else assert.equal(s.tubes.filter(q => !q.cut).length, 0, at); });
        assert.deepEqual(order, ['asleep', 'whole', 'cracked', 'open'], at); assert.equal(g.stage.id, 'x3', at); assert.ok(tubes.includes(1) && tubes.includes(3), `${at}: one tube after the other`);
        assert.ok(from.whole - from.asleep > 4 && from.whole - from.asleep < 20, `${at}: asleep for ${from.whole - from.asleep}`); assert.ok(most >= 2 && most <= R.LIMIT[level], `${at}: ${most} at once`);
        const all = g.time - from.asleep; assert.ok(all > 38 && all < [62, 68, 74, 92][level], `${at}: ${all.toFixed(1)} s`);
    }
});
test('nobody has to shoot at it for it to wake, and it is only hurt once the glass is gone', () => {
    const g = make('drift'); let shots = 0; for (let i = 0; i < 120 * 40; i++) { g.lives = 9; g.step({}); g.drain(); if (g.bullets.some(b => b.on)) shots++; } assert.ok(shots > 100); assert.equal(g.boss.phase, 0); assert.equal(g.stage.id, 'xs');
});
test('a face for every attack, always the same one, and it is made before the first shot', () => {
    for (const difficulty of LEVELS) {
        const faces = {}, late = []; let last = ''; fly(difficulty, 6, (g, b, s) => { const a = b.attack; if (!s?.crew || !b.phase || b.dying || !a?.id || !R.MOODS[a.id]) return; const now = `${a.id} ${a.state}`; if (a.state === 'fire' && last !== now) { (faces[a.id] ||= new Set()).add(s.mood); if (s.warp < 1) late.push(a.id); } last = now; });
        assert.deepEqual(late, [], difficulty); for (const [id, set] of Object.entries(faces)) assert.deepEqual([...set], [R.MOODS[id]], `${difficulty} ${id}`); assert.ok(Object.keys(faces).length >= 3, difficulty); assert.equal(new Set(Object.values(R.MOODS)).size, 4);
    }
});
test('those who look after it say what they are going to do, long enough before, and can be sent away', () => {
    const kinds = new Set(), told = new Set(); let left = 0, tape = 0, stopped = 0;
    for (const difficulty of LEVELS) for (const seed of [2, 5]) { const was = new Map(); fly(difficulty, seed, (g, b, s) => { for (const o of s?.crew || []) { const p = was.get(o); kinds.add(o.kind); if (o.state === 'act' && p?.state !== 'act') { assert.equal(p.state, 'tell', o.kind); assert.ok(p.at >= .7, `${difficulty} ${o.kind}: ${p.at}`); told.add(o.kind); } if (o.state === 'tape') tape++; if (o.state === 'gone' && p && p.state !== 'gone') { left++; if (p.state === 'tape') stopped++; assert.ok(!o.call, 'and what it was going to do is off'); } was.set(o, {state: o.state, at: o.at}); } }); }
    assert.deepEqual([...kinds].filter(k => k !== 'glove').sort(), [...R.KINDS].sort()); assert.deepEqual([...told].sort(), [...R.KINDS].sort()); assert.ok(left > 20 && tape && stopped, JSON.stringify({left, tape, stopped}));
});
test('every warning of theirs is heard, for as long as it is seen, and stops with whoever is gone', () => {
    const missing = [...R.KINDS, 'glove'].filter(k => !Attacks.CALLED.xs[k === 'glove' ? 'tape' : k]); assert.deepEqual(missing, []);
    for (const difficulty of ['drift', 'abyss']) { let last = -1, told = 0, heard = 0; const late = [], {ears} = listen('xs', difficulty, {limit: 70, each(game, ears, context) { const s = game.boss?.wake; if (!s?.calls || game.stage.id !== 'xs') return; const fresh = context.started.filter(o => o.at >= context.currentTime - 1e-6); for (const c of s.calls) if (c.n > last) { last = c.n; told++; if (c.off || fresh.some(o => Math.abs(o.buffer.duration / o.rate - o.from / o.rate - c.seconds) < .12)) heard++; else late.push(c.id); } }}); assert.equal(ears.stats.missed, 0, `${[...ears.stats.late]}`); assert.ok(told > 5, `${told}`); assert.equal(heard, told, `${difficulty}: ${late}`); }
});
test('its mark: lost once the glass is gone it goes on with the whole mask, lost against Void it goes on at Void', () => {
    const lose = g => { for (let i = 0; i < 3600 && g.state !== 'over'; i++) { if (g.ship.dead <= 0) { g.ship.safe = 0; g.lives = 0; g.ship.dead = .01; } g.step({}); g.drain(); } assert.equal(g.state, 'over'); g.retry(); for (let i = 0; i < 200; i++) { g.lives = 9; g.step({}); g.drain(); } };
    for (const difficulty of LEVELS) for (const practice of [true, false]) {
        const g = make(difficulty, 3, {practice}), pilot = pilots.create(), on = ok => { while (!ok() && g.time < 300) { g.lives = 9; g.step(pilot.fly(g)); g.drain(); } };
        on(() => g.boss.wake?.crew && g.boss.phase === 2); lose(g); assert.equal(g.stage.id, 'xs', difficulty); assert.equal(g.boss.phase, 1); assert.ok(g.boss.hp > g.boss.maxHp * .9);
        on(() => g.stage.id === 'x3' && g.boss.on && g.boss.entering <= 0); lose(g); assert.equal(g.stage.id, 'x3', `${difficulty}: not once more through the shell`); assert.equal(g.checkpoint.id, 'x3');
    }
});
test('it has its own place on the map between Everybody and Void, and no name before somebody was there', () => {
    const by = Object.fromEntries(data.ASIDE.map(s => [s.id, s])), way = ['x2']; while (by[way.at(-1)].then) way.push(by[way.at(-1)].then); assert.deepEqual(way, ['x2', 'xl', 'xg', 'xs', 'x3']);
    assert.ok(by.xs.quiet?.length === 2 && !/shell|void|mask|egg/i.test(by.xs.quiet.join(' '))); const game = fs.readFileSync(path.join(__dirname, '../js/shooter.js'), 'utf8'); assert.match(game, /label = stage => hushed\(stage\) \? stage\.quiet\[0\]/); assert.match(game, /nameOf = stage => hushed\(stage\) \? stage\.quiet\[1\]/);
});
test('the first mask on the first three difficulties, the second on Abyss, and each of them is painted', () => {
    const window = load(), sum = {}; for (const difficulty of LEVELS) { const g = fly(difficulty, 1, () => {}, {}), k = make(difficulty); for (let i = 0; i < 900; i++) { k.step({}); k.drain(); } assert.equal(k.boss.wake.kiln, difficulty === 'abyss', difficulty); assert.equal(g.stage.id, 'x3'); }
    const {Canvas} = require('./shooter-draw.cjs'), M = window.ShooterShellMask; for (const kiln of [false, true]) { const look = window.ShooterShellLook.create((w, h) => new Canvas(w, h), {kiln}), faces = Object.values(R.MOODS).map(n => { const b = M.board(116, 140, (w, h) => new Canvas(w, h)); look.mask.paint(b, {x: 58, y: 70, size: 50, mood: look.moods[n], t: .6, wild: 1, kiln}); return b.px.slice(); }); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) { let n = 0; for (let p = 0; p < faces[i].length; p++) if (faces[i][p] !== faces[j][p]) n++; assert.ok(n > 1200, `${kiln}: two moods differ in only ${n} pixels`); } sum[kiln] = faces[0].join(); } assert.notEqual(sum.true, sum.false);
});
test('it does not flash: two a second at the most, nothing red, and with the calmer picture too', () => {
    for (const calm of process.env.FULL ? [false, true] : [false]) for (const difficulty of process.env.FULL ? LEVELS : ['abyss']) { const window = load(calm), r = film(window, 'xs', {seed: 9, difficulty}); assert.ok(r.flashes <= 2, JSON.stringify(r)); assert.equal(r.red, 0); }
});
test('there is a way without being hit, in the bare ship', () => {
    for (const level of LEVELS) for (const seed of process.env.FULL ? [1, 2, 3, 4, 5, 6] : [level === 'abyss' ? 3 : 1]) { const r = flight('xs', level, seed, 'bare', {one: true}); assert.ok(r.done, `${level} ${seed}: not finished`); assert.equal(r.hits, 0, `${level} ${seed}: ${r.at.join(' ')}`); }
});

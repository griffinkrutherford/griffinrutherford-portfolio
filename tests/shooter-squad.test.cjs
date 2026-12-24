/* Captured fighters: how they are won, lost, caught again and fused, and what each one does. */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data, playRun, playStage} = require('./shooter-sim.cjs');
const Squad = require('../js/shooter-squad.js'), Look = require('../js/shooter-squad-look.js'), {SHAPES} = require('../js/shooter-power-look.js'), {ORDER: MIXTURES} = require('../js/shooter-powers.js');
const {STEP, STATES} = core, {KINDS, ORDER, FAMILIES, FUSED, FIGHTERS, CARGO, fusion, usual} = Squad, ALL = [...KINDS, ...ORDER];
const still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false, fuse: false}, fire = {...still, fire: true}, fuse = {...still, fuse: true};
const start = (id, more) => { const g = core.createGame({data, seed: 7, start: id, practice: true, ...more}); g.timer = 0; g.step(still); g.seen = []; return g; };
const step = (g, seconds, input = still, watch) => { for (let i = 0; i < seconds / STEP; i++) { watch?.(g); g.step(input); for (let k = 0; k < g.eventCount; k++) g.seen.push({...g.events[k]}); g.drain(); } };
/* Nobody but three foes that stand still. */
function room(wings, more) {
    const g = start('1-1', {wings, ...more}); g.left = 99; step(g, .01); empty(g);
    [40, 92, 150].forEach((x, i) => Object.assign(g.enemies[i], {state: STATES.FALL, role: 'grunt', x, y: 90 + i * 12, hp: 1e6, vx: 0, vy: 0, hue: -1, hurt: 0, snare: 0, t: 0, d: 0, ox: 0, oy: 0, cargo: '', carry: false, home: false}));
    return g;
}
const empty = g => { g.enemies.forEach((e, i) => { if (i > 2 || e.home) e.state = STATES.OFF; }); g.items.forEach(i => { i.on = false; }); };
const calm = g => { g.ship.safe = 9; empty(g); };
const bullet = (g, x, y) => Object.assign(g.bullets.find(b => !b.on), {on: true, x, y, vx: 0, vy: 60, speed: 60, accel: 0, turn: 0, wobble: 0, size: 1, hue: -1, t: 0, near: false});

test('six fighters from six worlds, 15 hybrids and six doubles, each with a name, a line and a face of its own', () => {
    assert.equal(KINDS.length, 6); assert.equal(ORDER.length, 21); assert.equal(new Set(ALL.map(id => FIGHTERS[id].name)).size, 27); assert.equal(new Set(ALL.map(id => FIGHTERS[id].line)).size, 27);
    for (const a of KINDS) for (const b of KINDS) { assert(FUSED[fusion(a, b)]); assert.equal(fusion(a, b), fusion(b, a)); }
    const faces = new Set(ALL.map(id => Look.fighter(id).map(c => c ? 1 : 0).join(''))); assert.equal(faces.size, 27, 'also as an outline');
    for (const id of ALL) { const {dart} = FIGHTERS[id]; if (dart) assert(SHAPES[dart.spec.look], id); }
    const first = {}; for (const s of data.STAGES) if (CARGO[s.id]) first[CARGO[s.id]] ||= s.world;
    assert.deepEqual(KINDS.map(k => first[k]), ['w1', 'w2', 'w3', 'w4', 'w5', 'w6']); for (const id of Object.keys(CARGO)) assert(data.STAGES.find(s => s.id === id).grid.join('').includes('k'), `${id} has a captor`);
    for (const w of data.WORLDS) for (const id of usual(w.id)) assert(FIGHTERS[id]);
});

test('shoot the captor down and its fighter is yours; the second captor of the stage is after your ships', () => {
    const g = start('1-1'); g.ship.safe = 1e9; let held; step(g, 8, still, g => { g.ship.safe = 9; held ||= g.enemies.find(e => e.cargo); });
    assert.equal(held.cargo, 'star'); assert.equal(g.enemies.filter(e => e.cargo).length, 1);
    held.hp = 1; Object.assign(g.shots[0], {on: true, x: held.x, y: held.y + 2, vx: 0, vy: -60, hue: -1, life: 0, volley: 9999, left: 0, last: -1, weight: 1, loose: false, p: require('../js/shooter-powers.js').PLAIN});
    step(g, 4, still, g => { g.ship.safe = 9; }); assert.equal(g.ship.ships, 2); assert.equal(g.wings[0], 'star'); assert(g.seen.some(e => e.type === 'captured' && e.role === 'star'));
});

test('every fighter does something no other one does, and also inside a mixture', () => {
    const trace = (id, mixture) => {
        const g = room(id ? [id] : ['own']), out = []; if (mixture) mixture.split('+').forEach(k => g.take(k));
        step(g, 5, fire, g => { calm(g); const n = Math.round(g.time / STEP); if (n % 60 === 0) for (const x of [-20, -7, 0, 9]) bullet(g, g.ship.x + x, g.ship.y - 60); if (n % 24 === 0) out.push(g.shots.filter(s => s.on).map(s => `${Math.round(s.x)},${Math.round(s.y)}`).sort().join(' '), g.bullets.filter(b => b.on).length); });
        return [out.join('|'), g.reach, g.patience, g.stretch, g.multiplier, !!FIGHTERS[id]?.ring, !!FIGHTERS[id]?.link, FIGHTERS[id]?.plate?.then, FIGHTERS[id]?.scatter].join('/');
    };
    const seen = new Map([[trace(''), 'your ship']]);
    for (const id of ALL) { const now = trace(id); assert(!seen.has(now), `${id} is like ${seen.get(now)}`); seen.set(now, id); }
    for (const id of ALL) for (const mixture of MIXTURES) { const g = room([id, 'star']); mixture.split('+').forEach(k => g.take(k)); step(g, 1.2, fire, calm); assert(g.shots.some(s => s.on), `${id} with ${mixture}`); for (const s of g.shots) if (s.on) assert(Number.isFinite(s.x + s.y), `${id} with ${mixture}`); }
});

test('the smaller traits: rings from the chain, near misses as links, stars from an item, longer power-ups, gifts', () => {
    const loose = g => g.shots.filter(s => s.on && s.loose).length;
    let g = room(['star+bell']); for (let i = 0; i < 6; i++) { g.enemies[5 + i].state = STATES.OFF; Object.assign(g.enemies[i % 3], {state: STATES.FALL, hp: 1, y: 100}); Object.assign(g.shots[40 + i], {on: true, x: g.enemies[i % 3].x, y: 103, vx: 0, vy: -60, hue: -1, life: 0, left: 0, last: -1, volley: i, weight: 1, loose: false, p: require('../js/shooter-powers.js').PLAIN}); step(g, .1, still, g => { g.ship.safe = 9; }); }
    assert(g.chain >= 6); assert(loose(g) >= 8, `${loose(g)} stars`);
    g = room(['crab+bell']); bullet(g, g.ship.x - 6, g.ship.y - 3); g.ship.safe = 0; step(g, .1); assert.equal(g.chain, 1, 'a near miss is a link');
    g = room(['star+ring']); Object.assign(g.items[0], {on: true, kind: 'halo', x: g.ship.x, y: g.ship.y, t: 0, high: false}); step(g, .05); assert(loose(g) >= 14);
    g = room(['bell+ring']); g.take('comet'); assert.equal(g.power.full, 18);
    g = room(['book+ring']); step(g, 14, still, g => { g.ship.safe = 9; g.enemies.forEach(e => { e.state = STATES.OFF; }); g.left = 99; if (Math.round(g.time / STEP) % 90 === 0) for (const dx of [-7, 7]) bullet(g, g.ship.x - 7 + dx, g.ship.y - 30); }); assert(g.items.some(i => i.on) || g.seen.some(e => e.type === 'item'), 'a gift fell');
});

test('two can be fused, which frees a place; a third waits for it', () => {
    const g = room(['crab', 'book']); assert.equal(g.fusable, 'crab+book'); assert.equal(g.ship.ships, 3);
    Object.assign(g.strays[0], {on: true, kind: 'moth', x: 90, y: 200, vx: 0, vy: 0, t: 0, waits: false});
    step(g, 3, still, calm); assert(g.strays[0].waits); assert.equal(g.ship.ships, 3);
    step(g, STEP, fuse, calm); assert.equal(g.wings[0], 'crab+book'); assert(g.seen.some(e => e.type === 'fuse' && e.role === 'crab+book'));
    step(g, 1, still, calm); assert.deepEqual([...g.wings], ['crab+book', 'moth']); assert.equal(g.fusable, '', 'a fused one is finished');
    step(g, .1, fuse, calm); assert.equal(g.ship.ships, 3);
    Object.assign(g.strays[0], {on: true, kind: 'bell', x: 90, y: 200, vx: 0, vy: 0, t: 0, waits: false}); g.ship.halo = false; step(g, 3, still, calm); assert(!g.strays[0].on); assert(g.ship.halo, 'with no place left it leaves a halo');
});

test('your own ship and a fighter: the ship goes back to the reserve and the fighter takes its place', () => {
    const g = room(['own', 'star']), {lives} = g; Object.assign(g.strays[0], {on: true, kind: 'crab', x: 90, y: 240, vx: 0, vy: 0, t: 0, waits: false});
    step(g, 1, still, calm); assert.deepEqual([...g.wings], ['crab', 'star']); assert.equal(g.lives, lives + 1);
});

/* Is the ship hit by what `put` brings, within one step? */
const hit = (g, put) => { empty(g); for (const e of g.enemies) e.state = STATES.OFF; for (const b of g.bullets) b.on = false; Object.assign(g.ship, {safe: 0, dead: 0, taken: 0, halo: false}); g.lives = 9; g.plates.forEach(o => { o.rest = 9; }); g.passed.fill(-9); put(g); g.step(still); g.drain(); return g.lives < 9; };

test('the orb that is drawn is what can be hit, pixel for pixel, on every ship and with everybody beside it', () => {
    const body = new Set(Look.ORB.filter(([, , colour]) => colour !== '#07040f').map(([x, y]) => `${x},${y}`)), near = v => v < 0 ? v + 1 : v; // the edge of a pixel that is closest to the middle
    for (const w of data.WORLDS) for (const ink of [w.palette.bullet, ...w.palette.hues]) { const [r, g, b] = [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16)); assert(Math.hypot(r, g - 255, b - 102) > 120, `${w.id}: ${ink} is too close to the orb's green`); }
    assert.equal(body.size, 16); assert.deepEqual([1, 4], ['#ffffff', '#007a3c'].map(ink => Look.ORB.filter(([, , colour]) => colour === ink).length), 'round, with one point of light'); assert(Look.ORB.length > body.size, 'a dark rim');
    const {KINDS: POWERS} = require('../js/shooter-powers.js'), crews = [[], ['own'], ['own', 'own'], ...ALL.map(id => [id]), ['star+crab', 'moth+ring']];
    const check = (g, name) => { for (let y = -14; y < 14; y++) for (let x = -34; x < 34; x += Math.abs(x) < 5 && Math.abs(y) < 5 ? 1 : 3) {
        const was = hit(g, g => Object.assign(bullet(g, g.ship.x + near(x), g.ship.y + near(y)), {vy: 0, speed: 0, size: 0})); assert.equal(was, body.has(`${x},${y}`), `${name}: ${x},${y}`);
    } };
    for (const crew of crews) { const g = room(crew); g.ship.x = 90; check(g, crew.join(' and ') || 'alone'); }
    for (const id of [...POWERS, ...MIXTURES]) { const g = room([]); g.ship.x = 90; id.split('+').forEach(k => g.take(k)); assert.equal(g.power.id, id); g.ship.halo = false; check(g, id); }
});

test('the light of the orb leaves the hulls their colors: one pixel of it at most lies on a ship', () => {
    const solid = new Set(Look.ORB.map(([x, y]) => `${x},${y}`)), beside = (x, y) => [-1, 0, 1].some(i => [-1, 0, 1].some(j => solid.has(`${x + i},${y + j}`)));
    assert(Look.RIM.length > 8); for (const [x, y] of Look.RIM) assert(!solid.has(`${x},${y}`) && beside(x, y), `${x},${y}`);
});

test('whatever comes at the others passes through them, shot, body or beam, and they shimmer; nothing takes them away', () => {
    for (const id of ['own', ...ALL]) {
        const g = room([id, 'star']); g.ship.x = 90;
        for (const side of [-14, 14]) {
            assert(!hit(g, g => bullet(g, 90 + side, g.ship.y - 1))); assert(g.bullets.some(b => b.on), `${id}: the shot flies on`); assert.equal(g.passed[side < 0 ? 0 : 1], g.time);
            assert(!hit(g, g => Object.assign(g.enemies[0], {state: STATES.FALL, x: 90 + side * 1.4, y: g.ship.y, vx: 0, vy: 0}))); assert.notEqual(g.enemies[0].state, STATES.OFF, `${id}: the body too`); g.enemies[0].y = 60;
        }
        assert(hit(g, g => bullet(g, 90, g.ship.y - 1))); assert.equal(g.ship.ships, 3); assert.deepEqual([...g.wings], [id, 'star']);
        step(g, 5, still, empty); assert.equal(g.ship.ships, 3, 'and after the next ship has come');
    }
});

test('the ship that is flown stays where it is when somebody joins it', () => {
    const g = room([]); g.ship.x = 90; for (const kind of ['star', 'crab']) { Object.assign(g.strays[0], {on: true, kind, x: 90, y: 240, vx: 0, vy: 0, t: 0, waits: false}); step(g, 1.5, still, calm); assert.equal(g.ship.x, 90); }
    assert.equal(g.ship.ships, 3);
});

test('they stay from stage to stage and when a ship is lost', () => {
    const g = room(['crab+moth']); g.begin('4-B'); assert.equal(g.wings[0], 'crab+moth'); assert.equal(g.ship.ships, 2);
    g.ship.dead = .1; step(g, 1); assert.equal(g.ship.ships, 2); assert.equal(g.wings[0], 'crab+moth');
});

test('the last boss: holding fire silences every fighter, silence starves it, and firing feeds it', () => {
    for (const id of ALL) {
        const g = start('10-F', {wings: [id, 'moth']}), hold = g => { g.ship.safe = 9; };
        while (g.state !== 'play' || g.boss.entering > 0 || !g.boss.on) step(g, STEP);
        const before = g.boss.last.hunger; step(g, 5, fire, hold); assert(g.boss.last.hunger > before, `${id}: shots feed it`); assert.equal(g.boss.phase, 0);
        step(g, 4, still, hold); assert(!g.shots.some(s => s.on && !s.loose), `${id} is silent`); step(g, 18, still, hold); assert.equal(g.boss.phase, 1, `${id}: silence starves it`);
    }
});

test('the journey can be made with none, and the best squadron does not flatten a boss', () => {
    assert.equal(playRun('drift', 33, 3600, {captives: false}).state, 'ending');
    for (const id of ['1-B', '4-B', '7-B', '7-F']) { const r = playStage(id, 'drift', 5, 240, {wings: ['crab+moth', 'moth+moth']}); assert(r.done); assert(r.time > 14, `${id} in ${r.time} s`); }
});

test('every ship is drawn whole in every pose, and the hull stays where it is in every form', () => {
    const hex = /^#[0-9a-f]{6}$/, poses = [{}, {f: 1}, {f: 2}, {f: 3}, {lean: -1}, {lean: 1}, {fire: true}, {f: 1, work: true}, {rest: true}, {sand: 0}, {sand: 6}, {birth: 0}, {birth: 1}, {birth: 2}, {fade: 1}, {turn: 0}, {turn: 1}, {turn: 2, fade: 3}];
    for (const id of ALL) {
        const seen = new Set(poses.map(p => { const cells = Look.fighter(id, p); for (const c of cells) assert(!c || hex.test(c), `${id} ${JSON.stringify(p)} ${c}`); return cells.join(); }));
        assert(seen.size >= 13, `${id} has ${seen.size} different poses`);
    }
    const {POWERS, KINDS: POWER_KINDS} = require('../js/shooter-powers.js'), {CORE} = require('../js/shooter-hull-art.js'), forms = ['', ...POWER_KINDS, ...MIXTURES], shapes = new Set(), nose = Look.hull('');
    for (const id of forms) {
        const cells = Look.hull(id); shapes.add(cells.map(c => c ? 1 : 0).join('')); for (const pose of [{}, {fire: true}, {lean: 1, thrust: 2}, {loose: true, fade: 2}, {hue: '#ff8a3a'}]) for (const c of Look.hull(id, pose)) assert(!c || hex.test(c), `${id} ${c}`);
        CORE.forEach((row, j) => [...row].forEach((c, i) => { const at = (8 + j) * Look.WIDE + 13 + i; if (c !== '.' && cells[at] !== nose[at]) assert.fail(`${id || 'plain'}: the hull differs in row ${j}`); }));
    }
    assert.equal(shapes.size, 37); assert(POWERS.prism);
});

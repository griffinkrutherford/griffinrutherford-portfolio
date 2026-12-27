/* Power-ups and their mixtures: every pair does something of its own, and every one ends. */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs');
const Powers = require('../js/shooter-powers.js'), {SHAPES} = require('../js/shooter-power-look.js'), {SPRITES} = require('../js/shooter-art.js');
const {STEP, STATES} = core, {KINDS, POWERS, MIXTURES, ORDER, PLAIN, mixOf} = Powers;
const still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false}, fire = {...still, fire: true};
const start = (id, more) => { const g = core.createGame({data, seed: 7, start: id, practice: true, ...more}); g.timer = 0; g.step(still); return g; };
const step = (g, seconds, input, watch) => { for (let i = 0; i < seconds / STEP; i++) { g.step(input); watch?.(g); for (let k = 0; k < g.eventCount; k++) (g.seen ||= []).push({...g.events[k]}); g.drain(); } };
/* A quiet place: three foes that stand still and a few slow shots, the same every time. */
function room(kinds) {
    const g = start('1-1');
    for (const e of g.enemies) e.state = STATES.OFF;
    for (const b of g.bullets) b.on = false;
    g.items.forEach(i => { i.on = false; }); g.stageTime = 0; g.ship.halo = false;
    [40, 92, 150].forEach((x, i) => Object.assign(g.enemies[i], {state: STATES.HOME, role: 'grunt', x, y: 120 + i * 12, hx: x, hy: 120, hp: 500, vx: 0, vy: 0, hue: -1, hurt: 0, snare: 0, t: 0, d: 0, ox: 0, oy: 0}));
    kinds.forEach(k => g.take(k));
    [[90, 205], [70, 238], [112, 240]].forEach(([x, y], i) => Object.assign(g.bullets[i], {on: true, x, y, vx: 0, vy: 26, speed: 26, accel: 0, turn: 0, wobble: 0, size: 1, hue: -1, t: 0, near: false}));
    return g;
}
/* Lets the clock run; nothing else falls and nothing hits. */
const alone = (g, seconds, input) => step(g, seconds, input, g => { g.ship.safe = 9; g.items.forEach(i => { i.on = false; }); });
/* What one second and a half of firing looks like, as numbers. */
function trace(kinds) {
    const g = room(kinds), out = []; g.ship.safe = 99;
    step(g, 1.5, {...fire, move: .15}, g => {
        if (Math.round(g.time / STEP) % 12) return;
        out.push(g.shots.filter(s => s.on).map(s => `${Math.round(s.x)},${Math.round(s.y)},${s.p.look}`).sort().join(' '), g.bullets.filter(b => b.on).map(b => `${Math.round(b.x)},${Math.round(b.y)}`).join(' '),
            g.echoes.filter(e => e.on).map(e => `${Math.round(e.x)},${Math.round(e.y)}`).join(' '), g.guards.filter(o => o.on).length, g.ship.halo, g.power.spec.pull, g.power.spec.near, g.power.spec.charge);
    });
    return out.join('|');
}

test('eight power-ups, 28 mixtures, each with a name, a line, inks and a shape of its own', () => {
    assert.equal(KINDS.length, 8); assert.equal(ORDER.length, 28);
    assert.equal(new Set([...Object.values(POWERS), ...Object.values(MIXTURES)].map(p => p.name)).size, 36);
    for (const [id, p] of [...Object.entries(POWERS), ...Object.entries(MIXTURES)]) {
        assert(p.line.length > 10 && p.line.length < 90, id); assert(!p.look || SHAPES[p.look], `${id} has a shape`); assert(p.inks.length >= 3); assert(p.seconds >= 8 && p.seconds <= 15);
        for (const more of [p.burst, p.shed, p.seed, p.pulse, p.burst?.piece.seed]) if (more) assert(SHAPES[more.piece.look], `${id} pieces`);
    }
    for (const kind of KINDS) assert(SPRITES[`item-${kind}`], kind);
    for (const a of KINDS) for (const b of KINDS) if (a !== b) { assert(MIXTURES[mixOf(a, b)]); assert.equal(mixOf(a, b), mixOf(b, a)); }
});

test('every power-up and every mixture does something no other one does', () => {
    const seen = new Map([[trace([]), 'nothing']]);
    for (const id of [...KINDS, ...ORDER]) { const now = trace(id.split('+')); assert(!seen.has(now), `${id} is like ${seen.get(now)}`); seen.set(now, id); }
});

test('every mixture ends by itself and leaves nothing behind', () => {
    for (const id of [...KINDS, ...ORDER]) {
        const g = room(id.split('+')), {seconds} = g.power.spec;
        assert.equal(g.power.id, id); alone(g, seconds - .3, fire); assert.equal(g.power.id, id, `${id} lasts`);
        alone(g, 4.5, still); assert.equal(g.state, 'play');
        assert.equal(g.power.id, ''); assert.equal(g.power.spec, PLAIN); assert.equal(g.lull, 1, id);
        assert(!g.echoes.some(e => e.on) && !g.guards.some(o => o.on), id);
        assert(!g.shots.some(s => s.on), `${id}: the last shots are gone`);
    }
});

test('two slots: a second mixes, the same one winds the clock, a third pushes out the older', () => {
    const g = room(['prism']); step(g, 2, still); assert.equal(g.power.b, ''); const left = g.power.t;
    g.take('prism'); assert(g.power.t > left); assert.equal(g.power.b, '');
    g.take('comet'); assert.equal(g.power.id, 'prism+comet'); step(g, 3, still); g.take('comet'); assert.equal(g.power.id, 'prism+comet'); assert.equal(g.power.t, g.power.full);
    g.take('slow'); assert.equal(g.power.id, 'slow+comet'); assert.deepEqual([g.power.a, g.power.b], ['comet', 'slow']);
    step(g, .1, still); assert.deepEqual(g.seen.filter(e => e.type === 'mix').map(e => e.role), ['prism+comet', 'slow+comet']);
});

test('a halo holds until it is hit, also when its clock has run out', () => {
    const g = room(['halo']); alone(g, 14.5, still); assert(g.ship.halo); assert.equal(g.power.a, '');
});

test('power-ups fall in every world and every kind of stage, and never the same twice in a row', () => {
    const {playStage} = require('./shooter-sim.cjs'), kinds = {};
    for (const s of data.STAGES) {
        if (s.kind === 'dance') continue;
        const g = core.createGame({data, seed: 5, start: s.id, practice: true}), pilot = require('../js/shooter-pilot.js').create(); let last = '', n = 0; const was = g.items.map(() => false);
        for (let i = 0; i < 70 / STEP && !g.done; i++) {
            g.step(pilot.fly(g)); g.drain(); g.lives = 9;
            g.items.forEach((item, k) => { if (item.on && !was[k] && KINDS.includes(item.kind)) { assert.notEqual(item.kind, last, s.id); last = item.kind; n++; } was[k] = item.on; });
        }
        (kinds[s.kind] ||= []).push([s.id, n]);
    }
    for (const [kind, list] of Object.entries(kinds)) for (const [id, n] of list) assert(n >= 1, `${kind} ${id}: ${n}`);
    assert(playStage);
});

test('no power-up takes the point out of the last boss: silence still starves it, and a finished phase stays finished', () => {
    for (const id of ORDER) {
        const g = start('10-F'), hold = g => { g.ship.safe = 9; g.lives = 9; g.power.t = 9; };
        while (g.state !== 'play' || g.boss.entering > 0 || !g.boss.on) step(g, STEP, still);
        id.split('+').forEach(k => g.take(k)); const before = g.boss.last.hunger;
        step(g, 6, fire, hold); assert(g.boss.last.hunger > before, `${id}: shots feed it`); assert.equal(g.boss.phase, 0, id);
        step(g, 20, still, hold); assert.equal(g.boss.phase, 1, `${id}: silence starves it`);
    }
});

test('a heap of shots landing at once makes no more sparks than a steady stream, and what a shot falls into is drawn apart, under the boss', () => {
    const effects = require('../js/shooter-effects.js').create(), look = require('../js/shooter-power-look.js').create(() => ({getContext: () => ({fillRect() {}})}));
    const count = draw => { let n = 0; draw({fillRect() { n++; }, drawImage() { n++; }}); return n; }, sparks = () => count(ctx => effects.draw(ctx, {x: 0, y: 0}));
    const land = n => { for (let i = 0; i < n; i++) effects.event({type: i & 1 ? 'deflect' : 'hit', x: 90, y: 60}); };
    land(3); const few = sparks(); land(40); assert(few > 0); assert.equal(sparks(), few);
    const g = start('3-B'), hues = ['#8fd0ff', '#ff9a6a']; let crumbs = 0;
    while (g.state !== 'play' || g.boss.entering > 0 || !g.boss.on) step(g, STEP, still);
    g.take('echo'); g.take('bloom'); step(g, 4, fire, g => { g.ship.safe = 9; crumbs = Math.max(crumbs, count(ctx => look.crumbs(ctx, g, hues))); });
    assert(crumbs > 9, `${crumbs}`); for (const s of g.shots) if (s.loose) s.on = false;
    assert.equal(count(ctx => look.crumbs(ctx, g, hues)), 0); assert(count(ctx => look.shots(ctx, g, hues)) > 0);
});

test('of a fan fired by three ships only the middle one has the full shots, the side ships fire chips', () => {
    const widths = [], look = require('../js/shooter-power-look.js').create((w, h) => ({width: w, height: h, getContext: () => ({fillRect() {}})}));
    const g = start('1-B'); while (g.state !== 'play') step(g, STEP, still);
    g.ship.ships = 3; g.take('prism'); g.take('bloom'); for (let i = 0; i < 60 && !g.shots.some(s => s.on && s.weight < 1); i++) step(g, STEP, fire);
    look.shots({fillRect() {}, drawImage(picture) { widths.push(picture.width); }}, g, ['#8fd0ff', '#ff9a6a']);
    assert.deepEqual(widths.sort(), [4, 4, 4, 4, 4, 4, 5, 5, 5]); // a fleet's shots are narrow; the side ships' still narrower
});

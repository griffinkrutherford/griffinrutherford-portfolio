/* Checks the skies, sprites, bosses, effects and music of the shooter: valid, fair, readable and repeatable. Run: node --test tests/shooter-content.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict');
const {WORLDS, W, H, CAP, luminance} = require('../js/shooter-worlds.js');
const {BOSSES} = require('../js/shooter-bosses.js');
const {SPRITES} = require('../js/shooter-art.js');
const {CUES, VOICES} = require('../js/shooter-music.js');
const effects = require('../js/shooter-effects.js');
const core = require('../js/shooter-core.js');
const stages = require('../js/shooter-stages.js');

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const view = (t, bpm, more) => ({W, H, scroll: t * 26, beat: t * bpm / 60, calm: false, final: false, ship: 90 + 60 * Math.sin(t), ...more});
const ROLES = {grunt: 18, wing: 18, heavy: 18, captor: 20, courier: 18, splitter: 18, mote: 10, dancer: 18, drifter: 18, rock: 22};

test('every sprite is a clean, even grid with known colours, and every role in every world has one', () => {
    for (const [name, s] of Object.entries(SPRITES)) for (const rows of s.frames) {
        assert.ok(rows.length % 2 === 0 && rows[0].length % 2 === 0, `${name} has even sides`);
        assert.equal(rows.length, s.frames[0].length, name);
        for (const row of rows) { assert.equal(row.length, rows[0].length, `${name} is a rectangle`); for (const key of row) assert.ok(key === '.' || /^#[0-9a-f]{6}$/i.test(s.palette[key]), `${name} knows ${key}`); }
    }
    const first = require('node:fs').readFileSync(require.resolve('../js/shooter-enemies.js'), 'utf8'), {after} = require('../js/shooter-enemies.js');
    for (const name of Object.keys(after.SPRITES)) assert.ok(!new RegExp(`\\b${name}: \\[`).test(first), `${name} is a new name`);
    for (const name of ['ship', 'stolen', 'echo', 'capsule', 'item-halo', 'item-prism', 'item-slow', 'item-echo', 'life']) assert.ok(SPRITES[name], name);
    assert.equal(SPRITES.ship.frames.length, 3);
    for (const world of WORLDS) for (const [role, most] of Object.entries(ROLES)) {
        const s = SPRITES[world.looks[role]]; assert.ok(s, `${world.id} ${role}`);
        assert.ok(s.frames[0][0].length <= most && s.frames[0].length <= Math.min(20, most + 2), `${world.id} ${role} fits`);
        if (role !== 'rock') assert.ok(s.frames.length >= 2, `${world.id} ${role} moves`);
        /* A light body and a dark edge, so it reads on any sky. */
        const cells = s.frames.flat().join('').replace(/\./g, ''), bright = [...cells].filter(k => luminance(...rgb(s.palette[k])) > 0.2).length, dark = [...cells].filter(k => luminance(...rgb(s.palette[k])) < 0.03).length;
        assert.ok(bright >= 6 && bright / cells.length > 0.08, `${world.id} ${role} has a light part`); assert.ok(dark > 12, `${world.id} ${role} has a dark edge`);
    }
    const outline = role => WORLDS.map(w => SPRITES[w.looks[role]].frames[0].join('|').replace(/[^.|]/g, '#'));
    for (const role of ['grunt', 'wing', 'heavy', 'captor']) assert.equal(new Set(outline(role)).size, WORLDS.length, `${role} has a shape for every world`);
});

test('skies stay dark enough for shots, never flash, and look the same every time', () => {
    const pixels = new Uint32Array(W * H), again = new Uint32Array(W * H), table = Float32Array.from({length: 256}, (_, v) => luminance(v, 0, 0) / luminance(255, 0, 0));
    const light = p => 0.2126 * table[p & 255] + 0.7152 * table[p >> 8 & 255] + 0.0722 * table[p >> 16 & 255];
    for (const world of WORLDS) for (const [intensity, more] of [[0.2, {}], [1, {}], [1, {final: true}], [0.6, {calm: true}]]) {
        if (more.final && world.id !== 'w7') continue;
        let before = -1, over = 0, count = 0, most = 0;
        for (let t = 0; t < 20; t += 0.5) {
            for (let k = 0; k < 3; k++) {
                const at = t + k / 60; if (k === 1) world.ripple(90, 100, 2);
                world.paint(pixels, at, intensity, view(at, world.bpm, more));
                let sum = 0; for (let i = 0; i < pixels.length; i += 3) { const y = light(pixels[i]); sum += y; count++; if (y > 0.08) over++; if (y > most) most = y; }
                const mean = sum / (pixels.length / 3); if (k && before > 0) assert.ok(Math.abs(mean - before) / before < 0.1, `${world.id} does not flash at ${at}`); before = mean;
            }
        }
        assert.ok(most <= 0.12, `${world.id} brightest ${most.toFixed(3)}`); assert.ok(over / count < 0.05, `${world.id}: ${(over / count * 100).toFixed(1)}% over 0.08`);
        /* Shots: a white core and a rim that differ from the lightest sky. */
        for (const colour of [...world.palette.hues, '#ffffff']) assert.ok((luminance(...rgb(colour)) + 0.05) / (most + 0.05) > 3, `${world.id} ${colour} stands out`);
        assert.ok((luminance(...rgb(world.palette.bullet)) + 0.05) / (0.08 + 0.05) > 2, `${world.id} bullet rim`);
    }
    for (const world of WORLDS) { world.paint(pixels, 50, 0.7, view(50, world.bpm)); world.paint(again, 50, 0.7, view(50, world.bpm)); world.paint(again, 10, 0.7, view(10, world.bpm)); world.paint(again, 50, 0.7, view(50, world.bpm)); assert.deepEqual(again, pixels, `${world.id} repeats`); }
    assert.equal(CAP <= 0.12, true);
});

test('with less motion the skies only drift', () => {
    const a = new Uint32Array(W * H), b = new Uint32Array(W * H);
    for (const world of WORLDS) { world.paint(a, 5, 0.5, view(5, world.bpm, {calm: true})); world.paint(b, 5.1, 0.5, view(5.1, world.bpm, {calm: true})); let changed = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) changed++; assert.ok(changed / a.length < 0.55, `${world.id} changed ${(changed / a.length * 100).toFixed(0)}%`); }
});

test('bosses are complete and every attack is announced', () => {
    assert.deepEqual(Object.keys(BOSSES), ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'final', 'b8', 'b9', 'last']);
    for (const [id, boss] of Object.entries(BOSSES)) {
        assert.equal(boss.id, id); assert.ok(boss.name && boss.line && boss.enter > 0 && boss.w <= 135 && boss.h <= 100, id);
        assert.ok(boss.phases.length >= 2 && boss.phases.length <= 4, id);
        for (const phase of boss.phases) {
            assert.ok(phase.hp > 0 && phase.parts.some(p => p.weak), `${id} has a weak point`);
            for (const a of phase.attacks) assert.ok(a.tell >= (/moonshine|pillars|descant|pass|stare/.test(a.id) ? 0.8 : 0.5) && a.rest > 0 && a.length > 0, `${id} ${a.id} is announced`);
            for (let t = 0; t < 60; t += 0.25) { const one = {}, two = {}; boss.move(t, boss.phases.indexOf(phase), one); boss.move(t, boss.phases.indexOf(phase), two); assert.deepEqual(one, two); assert.ok(one.x > 20 && one.x < 160 && one.y > 30 && one.y < 110, `${id} stays on the screen`); }
            /* A weak point that shuts opens again within six seconds. */
            const state = {id: phase.attacks[0].id, state: 'fire', t: 0, p: 0};
            for (let from = 0; from < 12; from += 1) assert.ok(Array.from({length: 24}, (_, i) => from + i / 4).some(t => phase.parts.some(p => p.weak && (!p.open || p.open(t, state, {parts: []})))), `${id} opens`);
        }
    }
});

/*
 * Lets one phase of a boss attack while the ship is moved by a simple rule, records every shot near the ship's row, and then
 * asks: starting anywhere, is there always a way through for a ship that moves at 90 of its 120 pixels a second?
 */
function record(id, phase, difficulty, seed, steer, seconds = 36) {
    const boss = BOSSES[id], stage = stages.STAGES.find(s => s.boss === id), data = {...stages, WORLDS, BOSSES: {...BOSSES, [id]: {...boss, enter: 0.1, move: (t, _, out) => boss.move(t, phase, out), phases: [boss.phases[phase]]}}};
    const game = core.createGame({data, difficulty, seed, start: stage.id, practice: true}), input = {move: 0, drag: 0, fire: false, tap: false, shift: false}, rows = [], shape = []; let most = 0;
    for (let n = 0; n < seconds / core.STEP; n++) {
        game.ship.safe = 9; input.move = Math.max(-1, Math.min(1, (steer(n * core.STEP) - game.ship.x) / 3)) * (game.mirrored ? -1 : 1); game.step(input); game.drain();
        let live = 0; for (const b of game.bullets) if (b.on) live++; most = Math.max(most, live);
        if (n % 4) continue;
        const row = []; for (const b of game.bullets) if (b.on && Math.abs(b.y - core.SHIP_Y) < 5 + b.size + 1.5) row.push(b.x, 2.6 + b.size); for (const b of game.beams) if (b.on && b.t > b.tell - 0.05) row.push(b.x, 2.6 + b.width / 2);
        /* A wave of sound shuts everything but its one gap. */
        for (const w of game.boss.last?.waves || []) if (w.on && Math.abs(w.y - core.SHIP_Y) < 5) { const low = w.gap - w.wide / 2 + 2, high = w.gap + w.wide / 2 - 2; row.push(low / 2 - 45, low / 2 + 45, (high + 270) / 2, (270 - high) / 2); }
        rows.push(row); shape.push(live);
    }
    return {rows, most, shape, wrap: !!game.rules.wrap};
}
function wayThrough({rows, wrap}, clear) {
    let now = new Uint8Array(181).fill(1), next = new Uint8Array(181), least = 181, at = -1, gap = 181;
    rows.forEach((row, n) => {
        next.fill(0); let count = 0, run = 0, best = 0;
        for (let x = 9; x <= 171; x++) {
            let free = true; for (let k = 0; k < row.length && free; k += 2) { let d = Math.abs(row[k] - x); if (wrap && d > 90) d = 180 - d; if (d < row[k + 1] + clear) free = false; }
            run = free ? run + 1 : 0; best = Math.max(best, run); if (!free) continue;
            for (let d = -3; d <= 3; d++) { let from = x + d; if (wrap) from = (from + 180) % 180; if (from >= 0 && from <= 180 && now[from]) { next[x] = 1; count++; break; } }
        }
        [now, next] = [next, now]; gap = Math.min(gap, best + (2.6 + 1 + clear) * 2); if (count < least) { least = count; at = n / 30; }
    });
    return {least, at, gap};
}
const STEERS = [() => 90, () => 24, () => 156, t => 90 + 70 * Math.sin(t * 0.9)];
module.exports = {record, wayThrough, STEERS};
for (const id of Object.keys(BOSSES)) test(`${id}: there is always a way through, on every difficulty`, () => {
    for (const difficulty of Object.keys(core.DIFFICULTIES)) BOSSES[id].phases.forEach((_, phase) => STEERS.forEach((steer, k) => {
        const seen = record(id, phase, difficulty, 11 + k * 7, steer), way = wayThrough(seen, 3);
        assert.ok(way.least > 0, `${id} phase ${phase + 1} on ${difficulty}, steering ${k}: shut at ${way.at.toFixed(1)} s`);
        assert.ok(way.gap >= 22, `${id} phase ${phase + 1} on ${difficulty}: a gap of only ${way.gap.toFixed(0)}`);
        assert.ok(seen.most < 116, `${id} phase ${phase + 1} on ${difficulty}: ${seen.most} shots`);
    }));
});
test('a fight can be replayed exactly', () => { for (const id of Object.keys(BOSSES)) assert.deepEqual(record(id, 1, 'fever', 5, STEERS[3], 12), record(id, 1, 'fever', 5, STEERS[3], 12)); });

test('effects keep to their fixed lists', () => {
    const fx = effects.create(), world = {id: 'w4'}, game = {world, ship: {x: 90, dead: 0, taken: 0}, state: 'play'}; let drawn = 0; const ctx = {fillStyle: '', fillRect() { drawn++; }};
    for (const type of 'shot kill hit deflect capture rescue lost item capsule playerHit extraLife stage clear perfect boss bossPart bossPhase bossDown beam mirror shift bulletNear combo squad over ending'.split(' ')) for (const w of WORLDS) { game.world = w; fx.event({type, x: 90, y: 80, role: 'grunt', hue: 0, value: 1, beat: true}, game); fx.step(1 / 60, game, false); }
    fx.draw(ctx); assert.ok(drawn > 50 && drawn < 2600, `${drawn} squares`);
    for (let i = 0; i < 400; i++) fx.step(1 / 60, {...game, state: 'over'}, false); drawn = 0; fx.draw(ctx); assert.equal(drawn, 0, 'everything fades'); fx.clear();
});

test('every cue has a key, and every voice an effect asks for is there', () => {
    for (const name of [...WORLDS.flatMap(w => [w.music, w.bossMusic]), 'w10back', 'final', 'last', 'title', 'ending']) { const c = CUES[name]; assert.ok(c, name); assert.ok(c.root > 40 && c.root < 70, name); assert.equal(c.scale.length, 7, name); }
    const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/shooter-music.js'), 'utf8'), sounds = source.slice(source.indexOf('const SOUNDS'));
    for (const [, voice] of [...sounds.matchAll(/tone\('([a-z]+)'/g), ...sounds.matchAll(/run\([^;]*?\], [\d.]+, '([a-z]+)'/g)]) assert.ok(VOICES[voice], voice);
});

/* What is behind the glass: nothing hurts that was not marked, long enough and in that very place, and whoever reads only the marks gets through. node --test tests/shooter-void.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), acts = require('../js/shooter-x2-void-acts.js'), pilots = require('../js/shooter-pilot.js'), {KEYS, WARN, gap, SHOT, SHARD, FACE} = acts, LEVELS = ['calm', 'drift', 'fever', 'abyss'];
const POINTS = []; for (let y = 160; y <= 246; y += 7) for (let x = 9; x <= 171; x += 9) POINTS.push([x, y]);
function fly(difficulty, seed, seen, only) {
    const g = core.createGame({data, difficulty, seed, start: 'x3', practice: true}), pilot = pilots.create(); let time = 0;
    while (time < 200 && g.state !== 'done') { g.lives = 9; const s = g.boss.wake; if (only && s && !s.acts.length) s.bag = [only]; g.step(pilot.fly(g)); time += 1 / 120; seen(g, time); g.drain(); if (g.boss.dying > 0) break; } return {g, time};
}
for (const [level, difficulty] of LEVELS.entries()) test(`${difficulty}: every place that hurts was marked for as long as was promised`, () => {
    const met = new Set();
    for (const only of KEYS) {
        const since = new Map(); let done = 0, last = 0;
        fly(difficulty, 11 + level, (g, time) => {
            const s = g.boss.wake; if (!s || g.boss.entering > 0) return; const act = s.acts[0]; if (act && !last) done++; last = act ? 1 : 0; for (const o of s.acts) met.add(o.id);
            for (const [i, [x, y]] of POINTS.entries()) {
                const inside = s.areas.filter(o => gap(o, x, y) < 1.5), hot = inside.some(o => o.at <= 0) || Math.hypot(x - s.x, y - s.y) < s.r * .9;
                if (!inside.length && !hot) since.delete(i); else if (!since.has(i)) since.set(i, time); if (hot) assert(time - since.get(i) >= WARN[level] - .06, `${only} at ${x},${y}: ${(time - (since.get(i) ?? time)).toFixed(2)} s`);
            }
        }, only);
    }
    assert.equal(met.size, KEYS.length);
});
/* One act again and again, in the bare ship; hand(input, act) may change what the pilot presses. */
function again(difficulty, seed, only, secs, hand = () => {}) {
    const g = core.createGame({data, difficulty, seed, start: 'x3', practice: true, captives: false}), pilot = pilots.create(); let hits = 0;
    while (g.time < secs) { for (const q of g.items) q.on = false; g.lives = 9; g.boss.hp = g.boss.maxHp; const s = g.boss.wake; if (s && !s.acts.length) s.bag = [only]; if (g.boss.entering > 0) g.ship.x = 20 + seed * 37 % 141; const input = pilot.fly(g); hand(input, s?.acts[0]); g.step(input); for (let i = 0; i < g.eventCount; i++) if (g.events[i].type === 'playerHit') hits++; g.drain(); } return hits;
}
for (const only of ['drain', 'gates', 'lamp', 'scrawl']) test(`${only}: whoever reads the marks is never hit, whoever stays where they are is`, () => {
    for (const difficulty of LEVELS) { for (const seed of [1, 2, 3, 4, 5, 6]) assert.equal(again(difficulty, seed, only, 60), 0, `${difficulty}, seed ${seed}`); let hits = 0; for (const seed of [1, 2, 3]) hits += again(difficulty, seed, only, 45, input => { input.move = input.climb = 0; }); assert(hits > 0, `${difficulty}: it asks for nothing`); }
});
test('scrawl: what will follow is to be seen where it starts from the first moment, and is as large as it hits', () => {
    for (const [level, difficulty] of LEVELS.entries()) { let act = null, went = 0, warned = 0; fly(difficulty, 5, g => {
        const s = g.boss.wake, o = s?.acts.find(q => q.id === 'scrawl'), v = s?.scrawl; if (!o || !v) return; if (o !== act) { act = o; assert(o.t < .02 && Math.hypot(v.from.x - g.ship.x, v.from.y - g.ship.y) < 3, 'it waits where the ship was'); assert(Math.abs(s.calls.at(-1).seconds - v.late) < .001 && s.calls.at(-1).id === 'scrawl', 'it is heard for as long as it winds itself up'); }
        const hot = s.areas.filter(q => q.hot === 'scrawl'); assert.equal(hot.length, v.heads.length); for (const [i, q] of hot.entries()) assert(q.r === v.r && q.x === v.heads[i].x && q.y === v.heads[i].y); if (v.now < v.late) assert.equal(hot.length, 0); else went++; if (v.soon < .5) warned++;
    }, 'scrawl'); assert(went > 100, difficulty); }
});
test('every act is met before any comes again', () => {
    for (const difficulty of LEVELS) for (const seed of [1, 2, 3]) { const order = []; let was = null; fly(difficulty, seed, g => { const o = g.boss.wake?.acts[0]; if (o && o !== was) order.push(o.id); was = o; }); const first = order.slice(0, KEYS.length); assert.equal(new Set(first).size, first.length, first.join()); }
});
test('no shot flies that was not announced by its mouth or its line', () => {
    for (const [level, difficulty] of LEVELS.entries()) for (const only of ['spray', 'glass', 'faces']) {
        const lines = new Map(), was = new Map(); fly(difficulty, 5, (g, time) => {
            const s = g.boss.wake; if (!s) return; for (const o of s.acts) for (const m of o.mouths || []) if (!lines.has(m)) lines.set(m, time);
            for (const b of g.bullets) if (b.on) { if (b.hue === SHOT && b.t < .02) assert([...lines].some(([m, at]) => time - at > WARN[level] - .05 && Math.abs(m.a - b.a) < .1), `${only}: a shot from nowhere`); if (b.hue >= SHARD) { if (b.n === 2 && was.get(b)?.n !== 2) was.set(b, {n: 2, at: time}); if (b.n === 3 && was.get(b)?.n === 2) { assert(time - was.get(b).at > WARN[level] - .05); was.delete(b); } } }
        }, only);
    }
});
test('while the set is off no press does anything, and it takes its whole time', () => {
    const run = busy => { const g = core.createGame({data, difficulty: 'drift', seed: 5, start: 'x3', practice: true}); while (!g.boss.wake || g.boss.entering > 0) { g.step({}); g.drain(); } g.boss.hp = .1; const pilot = pilots.create(); while (!g.boss.dying && g.time < 60) { g.lives = 9; g.step(pilot.fly(g)); g.drain(); } let off = 0, x = null; while (g.boss.on && g.time < 200) { const n = Math.floor(g.time * 9); g.step(busy ? {move: n % 3 - 1, climb: n % 2, drag: 0, lift: 0, fire: true, tap: n % 2 === 0, shift: n % 4 === 0, fuse: n % 5 === 0} : {move: 0, climb: 0, drag: 0, lift: 0}); if (g.boss.off) { off += 1 / 120; x ??= g.ship.x; assert.equal(g.ship.x, x); assert(!g.shots.some(q => q.on), 'no shot'); assert(!g.items.some(q => q.on), 'no item'); } g.drain(); } return off; };
    const alone = run(false), pressed = run(true); assert(Math.abs(alone - 6) < .1, alone.toFixed(2)); assert(Math.abs(alone - pressed) < .05);
});
test('for one second after it the buttons of the ending ignore every press, and a key that is still held never counts', () => {
    const text = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/shooter.js'), 'utf8'), cut = (from, to = '\n    }\n') => { const a = text.indexOf(from); assert(a > 0, from); return text.slice(a, text.indexOf(to, a) + to.length); };
    let now = 5000; const did = [], stub = () => {}, known = {state: 'playing', performance: {now: () => now}, game: {outcome: 'free', score: 0, loop: 0}, sound: {cue: stub}, ui: {dialog: {}}, showScreen(name) { known.state = name; }, finish: () => did.push('finish'), toMap: () => did.push('map'), menu: {key: () => false} /* js/arcade-menu.js leaves Enter and Space alone */, String, Number, Math};
    const scope = new Proxy(known, {has: (o, k) => k !== 'undefined' && typeof k === 'string', get: (o, k) => k === Symbol.unscopables ? undefined : k in o ? o[k] : /^again$/.test(k) ? undefined : (...a) => { did.push(k); }});
    const {act, onKey, toEnding} = new Function('scope', `with (scope) { ${cut('    const TRUE_ENDINGS', '\n    };\n')} ${cut('    function toEnding(')} ${cut('    let early = 0;')} ${cut('    function onKey(event)')} return {act, onKey, toEnding}; }`)(scope);
    toEnding(); assert.equal(known.state, 'ending'); did.length = 0;
    for (const t of [0, 400, 990]) { now = 5000 + t; act('finish'); act('again'); } assert.deepEqual(did, []);
    let stopped = 0; const key = (name, repeat) => onKey({key: name, repeat, stopPropagation: stub, preventDefault: () => stopped++}); now = 9000; key('Enter', true); key(' ', true); assert.equal(stopped, 2); key('Enter', false); assert.equal(stopped, 2, 'a new press reaches the button');
    act('finish'); assert(did.length > 0, 'later it works');
});
module.exports = {fly};
test('its grain stays on the picture when it drifts on by a pixel, and its second skin leaves as it came', () => {
    const D = require('./shooter-draw.cjs'), window = D.load(false), canvas = () => new D.Canvas(), bright = d => Float32Array.from({length: 180 * 270}, (_, i) => .2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]);
    const paint = (x, y) => { const c = canvas(), body = window.ShooterX2Void.create(canvas); body.paint(c.getContext('2d'), 5, {x, y, r: 42, ship: {x: 90, y: 236}, skin: 'crowd', turn: 0, tilt: 0}); return bright(c.data); };
    const apart = (a, b) => a.reduce((n, v, i) => n + (Math.abs(v - b[i]) > 20 ? 1 : 0), 0); // a hundredth of a pixel, over the place where it is rounded and beside it
    const beside = apart(paint(93.3, 90), paint(93.31, 90)), across = apart(paint(93.495, 90), paint(93.505, 90)), down = apart(paint(93, 90.495), paint(93, 90.505)); console.log(`# changed: beside ${beside}, across ${across}, down ${down}`);
    assert(across < beside + 150 && down < beside + 150, `${beside} beside, ${across} across, ${down} down`);
    let was = null, gone = 0; fly('abyss', 4, g => { const s = g.boss.wake, two = s?.second; if (was && !two && !(s?.end)) { gone++; assert(was.k < .05, `the second skin went at ${was.k}`); } was = two ? {k: two.k} : null; }); assert(gone > 0);
});
test('every kind of shot is drawn from the first moment', () => {
    const D = require('./shooter-draw.cjs'), window = D.load(false), {game: g, view, canvas: c} = (() => { const canvas = new D.Canvas(), game = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty: 'abyss', seed: 4, start: 'x3', practice: true}); return {game, canvas, view: window.ShooterGame.createView(canvas)}; })();
    const pilot = window.ShooterPilot.create(), seen = {[SHOT]: 0, [SHARD]: 0, [FACE]: 0}; let time = 0;
    while (time < 180 && Object.values(seen).some(n => n < 5)) {
        g.lives = 9; g.step(pilot.fly(g)); time += 1 / 120; g.drain(); const fresh = g.bullets.find(b => b.on && b.hue in seen && seen[b.hue] < 5 && b.t < .02); if (!fresh || !g.boss.wake) continue;
        view.draw(g, time); const {ctx} = c; ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 180, 270); g.boss.def.shard(ctx, {...fresh, x: 90, y: 135}, g.boss); let lit = 0; for (let i = 0; i < c.data.length; i += 4) if (c.data[i] + c.data[i + 1] + c.data[i + 2] > 60) lit++; assert(lit >= 4, `a shot of kind ${fresh.hue} shows ${lit} pixels`); seen[fresh.hue]++;
    }
    assert(Object.values(seen).every(n => n >= 5), JSON.stringify(seen));
});

/*
 * Full Turn, the ring of Kaleidovoid that only a collision gets one through. Flown from 200 places on every difficulty (PLACES=40 is a quick look):
 * whoever touches no gold is hit once, whatever else it does or has; whoever touches some is not hit at all, also with the slowest ship.
 */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), F = require('../js/shooter-x2-collide.js'), pilots = require('../js/shooter-pilot.js');
const LEVELS = Object.keys(core.DIFFICULTIES), PLACES = +process.env.PLACES || 200, {AT, STEP = core.STEP} = {...F}, still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false};
const dice = seed => () => (seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6D2B79F5 | 0, ((seed ^ seed >>> 14) >>> 0) / 4294967296);
/* The fight at the moment the n-th turn begins, the ship at x, y. */
function open(difficulty, n, seed, x = 90, y = 246, prepare) {
    const g = core.createGame({data, difficulty, seed, start: 'x2', practice: true, half: n - 1 || undefined}); let guard = 0;
    while (!g.boss.wake?.full.on) {
        assert(guard++ < 6000, 'it comes'); const s = g.boss.wake; g.lives = 9; if (s && g.boss.entering <= 0) { s.full.n = n - 1; s.drawnIn = 1; s.ran = ''; if (g.boss.attack.state === 'rest') s.drawn = -1; }
        for (const b of g.bullets) b.on = false; g.ship.x = x; g.ship.y = y; g.step(still); g.drain();
    }
    prepare?.(g); return g;
}
/* Flies until the turn is over; hand(g, q) gives the input. */
function through(g, hand, each) {
    const q = g.boss.wake.full, seen = {hits: [], took: 0, shattered: 0, cut: 0, spared: 0}; let last = 0;
    for (let i = 0; q.on && i < 14 / STEP; i++) { for (const item of g.items) item.on = false; g.step(hand(g, q)); last = q.t; for (let k = 0; k < g.eventCount; k++) { const e = g.events[k]; if (e.type === 'playerHit') { if (last < AT.WALL) seen.cut++; else seen.hits.push(last); } if (e.type === 'collide') seen.took++; if (e.type === 'shatter') seen.shattered++; if (e.type === 'spared') seen.spared++; } g.drain(); each?.(g, q); }
    assert(!q.on, 'it ends'); return seen;
}
const gold = q => q.pieces.filter(o => o.on && o.gold && !o.gone), pink = q => q.pieces.filter(o => o.on && !o.gold && !o.gone);
/* Toward a place, with keys, slowly (the button for careful flying), or thrown by a finger. */
function toward(ship, x, y, how) {
    const dx = x - ship.x, dy = ship.y - y, d = Math.hypot(dx, dy) || 1; if (how === 'finger') return {...still, drag: dx, lift: dy};
    return {...still, exact: how === 'slow', move: Math.abs(dx) < .6 ? 0 : dx / d, climb: Math.abs(dy) < .6 ? 0 : dy / d};
}
/* What somebody tries who has not understood: one thing after the other, but no gold is touched and nothing pink either. */
const HAVE = [() => {}, g => { g.take('halo'); }, g => { g.take('halo'); g.take('slow'); }, g => { g.take('prism'); g.take('halo'); }, g => { g.take('slow'); g.take('tide'); }, g => { g.ship.ships = 3; g.wings[0] = 'star'; g.wings[1] = 'crab'; }, g => { g.ship.ships = 2; g.wings[0] = 'book+moth'; }, g => { g.take('halo'); g.take('comet'); }];
function avoider(random, tries) {
    let x = 90, y = 246, t = -9; const how = ['keys', 'finger', 'slow'][tries % 3], dash = tries % 4 === 1, wait = tries % 5 === 0;
    return (g, q) => {
        const {ship} = g; if (!wait && q.t - t > .5) { t = q.t; x = 9 + random() * 162; y = 156 + random() * 90; } if (wait) { x = ship.x; y = ship.y; }
        if (dash && q.t > AT.WALL && q.r > Math.hypot(ship.x - F.X, ship.y - F.Y) - 26) { x = ship.x; y = 156; } // straight through it, as fast as a finger can
        let ax = 0, ay = 0; for (const o of [...gold(q), ...pink(q)]) { const far = o.r + 22, dx = ship.x - o.x, dy = ship.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < far) { ax += dx / d * (far - d); ay += dy / d * (far - d); } }
        const input = ax || ay ? toward(ship, ship.x + ax * 3, ship.y + ay * 3 + (ship.y > 240 ? 0 : 1), how === 'slow' ? 'keys' : how) : toward(ship, x, y, how); return {...input, fire: tries % 2 === 0};
    };
}
/* The shortest way to a gold piece that no pink one lies on: straight, or round one corner. */
function taker(how, from) {
    const free = (q, ax, ay, bx, by) => pink(q).every(o => { const l = (bx - ax) ** 2 + (by - ay) ** 2 || 1, k = Math.max(0, Math.min(1, ((o.x - ax) * (bx - ax) + (o.y - ay) * (by - ay)) / l)); return Math.hypot(ax + k * (bx - ax) - o.x, ay + k * (by - ay) - o.y) > F.CUT + 5 || Math.hypot(ax - o.x, ay - o.y) < F.CUT + 5 && (bx - ax) * (ax - o.x) + (by - ay) * (ay - o.y) > 0; }), corners = []; // beside a pink one the way leads off it
    for (let x = 24; x <= 156; x += 12) for (let y = 158; y <= 246; y += 11) corners.push([x, y]);
    return (g, q) => {
        const {ship} = g; if (q.t < from || q.shell || q.met) return still; let best = null, least = 1e9;
        for (const o of gold(q)) {
            const straight = Math.hypot(o.x - ship.x, o.y - ship.y); if (straight < least && free(q, ship.x, ship.y, o.x, o.y)) { least = straight; best = [o.x, o.y]; }
            for (const [x, y] of corners) { const long = Math.hypot(x - ship.x, y - ship.y) + Math.hypot(o.x - x, o.y - y) + 2; if (long < least && free(q, ship.x, ship.y, x, y) && free(q, x, y, o.x, o.y)) { least = long; best = [x, y]; } }
        }
        return best ? toward(ship, best[0], best[1], how) : still;
    };
}
for (const difficulty of LEVELS) for (const n of [1, 2, 3]) {
    test(`${difficulty}, turn ${n}: without gold there is no way past it, from ${PLACES} places`, () => {
        const random = dice(n * 91 + difficulty.length); let flown = 0, touched = 0;
        for (let i = 0; flown < PLACES; i++) {
            assert(i < PLACES * 2, `${touched} of ${i} touched gold`); const have = HAVE[i % HAVE.length], g = open(difficulty, n, 1 + i, 9 + random() * 162, 156 + random() * 90, have), seen = through(g, avoider(random, i), g => { g.lives = 9; if (i % 7 === 3) g.ship.safe = 5; }); // also somebody whom nothing else could hurt
            if (seen.took || seen.cut) { touched++; continue; } flown++; assert.equal(seen.hits.length, 1, `place ${i}: ${seen.hits.length} hits`); assert.equal(seen.shattered, 0);
        }
    });
    for (const [how, ships] of [['slow', 1], ['slow', 3], ['keys', 1], ['finger', 1]]) test(`${difficulty}, turn ${n}: with gold nobody is hit, ${how}, ${ships} ship${ships > 1 ? 's' : ''}, setting out only when the ring is first seen`, () => {
        const random = dice(n * 17 + ships); for (let i = 0; i < PLACES; i++) { const x = 9 + random() * 162, y = 156 + random() * 90, g = open(difficulty, n, 1 + i, x, y, g => { g.ship.ships = ships; if (ships > 1) { g.wings[0] = 'star'; g.wings[1] = 'crab'; } }), seen = through(g, taker(how, AT.SIGN)); assert.deepEqual([seen.hits.length, seen.cut, seen.took, seen.shattered], [0, 0, 1, 1], `from ${x.toFixed()}, ${y.toFixed()}`); }
    });
}
test('gold counts for whichever ship of the row touches it, a pink piece only for the orb', () => {
    for (const difficulty of LEVELS) for (const [ships, i] of [[2, -1], [3, -1], [3, 1]]) for (const good of [true, false]) {
        const g = open(difficulty, 3, 5, 90, 236, g => { g.ship.ships = ships; g.wings[0] = 'star'; g.wings[1] = 'crab'; }), {WING} = core; let hits = 0, took = 0;
        /* One piece is laid on that side ship and held there, all others are out of reach. */
        const seen = through(g, (g, q) => { q.pieces.forEach((o, n) => { if (!o.on) return; o.x0 = n ? 10 + n * 4 : g.ship.x + i * (WING + 3); o.y0 = n ? 60 : g.ship.y; if (!n) o.gold = good; }); return still; });
        hits = seen.hits.length; took = seen.took; assert.deepEqual([took, seen.shattered, hits, seen.cut], good ? [1, 1, 0, 0] : [0, 0, 1, 0], `${difficulty}, ${ships} ships, side ${i}, ${good ? 'gold' : 'pink'}`);
    }
});
test('the warning is as long on every difficulty: gold glows 1.5 s before the first sign and 3 s before the ring', () => {
    for (const difficulty of LEVELS) for (const n of [1, 3]) { const g = open(difficulty, n, 4), clock = g.time, at = {}; through(g, () => still, (g, q) => { const t = g.time - clock; if (F.glow(q.t) > 0) at.glow ??= t; if (F.glow(q.t) > .5) at.half ??= t; if (q.t > AT.SIGN) at.sign ??= t; if (q.r) at.ring ??= t; if (q.met === 'hit') at.hit ??= t; });
        assert(at.sign - at.glow >= 1.45, `${difficulty}: sign ${at.sign - at.glow}`); assert(at.ring - at.glow >= 3.15, `${difficulty}: ring ${at.ring - at.glow}`); assert(at.ring - at.half >= 1.5); assert(at.hit > at.ring); }
});
test('shots push a gold piece a little and never away, and nothing else flies while it lasts', () => {
    for (const difficulty of LEVELS) { const g = open(difficulty, 2, 9); let low = 999; through(g, (g, q) => { const o = gold(q)[0]; return o && q.t > 1.7 ? {...toward(g.ship, o.x, 246, 'keys'), fire: true} : still; }, (g, q) => { if (q.t > 2 && !q.met) { assert.equal(gold(q).length + (q.shell ? 9 : 0) >= F.SECOND[LEVELS.indexOf(difficulty)], true); for (const o of gold(q)) low = Math.min(low, o.y); } if (q.t > .6) assert(!g.bullets.some(b => b.on), 'no other shot'); }); assert(low > g.roof, `${low}`); }
});
test('three times in the first movement, never twice running, and what it costs the boss does not break the glass', () => {
    for (const difficulty of LEVELS) for (const seed of [5, 8]) {
        const g = core.createGame({data, difficulty, seed, start: 'x2', practice: true}), pilot = pilots.create(), list = []; let last = '', hits = 0, turns = 0;
        while (g.time < 400 && (!g.boss.wake || g.boss.phase === 0)) { g.lives = 9; g.step(pilot.fly(g)); const s = g.boss.wake, q = s?.full; if (s) { const now = q.on ? `turn${q.n}` : s.wall ? s.key : g.boss.attack.state === 'fire' ? g.boss.attack.id : ''; if (now && now !== last) list.push(now); last = now || last; if (q.on) assert(!s.wall); } for (let i = 0; i < g.eventCount; i++) { if (g.events[i].type === 'shatter') turns++; if (q?.on && g.events[i].type === 'playerHit') hits++; } g.drain(); }
        const at = list.map((v, i) => v.startsWith('turn') ? i : -1).filter(i => i >= 0); assert.equal(at.length, 3, `${difficulty}: ${list.join(' ')}`); assert(at.every((v, i) => !i || v - at[i - 1] > 1)); assert.equal(hits, 0, 'the ordinary pilot gets through unhurt'); assert.equal(turns, 3);
    }
});
test('the first time costs nobody the last ship, afterwards it may; twice missed, the gold comes to the ship', () => {
    let g = open('abyss', 1, 3); let seen = through(g, () => still, g => { g.lives = 1; }); assert.deepEqual([seen.hits.length, seen.spared], [0, 1]);
    g = open('abyss', 3, 3, 90, 246, g => { g.boss.wake.full.help = true; }); seen = through(g, () => still); assert.deepEqual([seen.hits.length, seen.took], [0, 1], 'it is enough to wait');
    g = open('abyss', 2, 3, 12, 246); g.lives = 1; for (let i = 0; i < 8 / STEP && g.state === 'play'; i++) { g.step(toward(g.ship, 9, 246, 'keys')); g.drain(); } assert.equal(g.lives, 0);
});
test('somebody who has just lost a ship is left alone', () => { const g = open('fever', 3, 6), seen = through(g, (g, q) => { if (q.t > 2.5 && q.t < 2.52) { g.ship.safe = 0; g.ship.dead = 1.7; } return still; }); assert.equal(seen.hits.length, 0); });

test('drawn: gold has a growing halo and pink has none, and the ring closes every way', () => {
    const {load, Canvas} = require('./shooter-draw.cjs'), window = load(), canvas = new Canvas(), look = window.ShooterX2CollideLook.create({}, window.ShooterX2Collide), thorn = new Canvas(23, 23), ctx = canvas.getContext('2d'); thorn.getContext('2d').fillStyle = '#ff5c8c'; thorn.getContext('2d').fillRect(9, 9, 5, 5);
    const lit = q => { canvas.width = 180; look.under(ctx, {game: null}, q, 0, thorn, () => {}); let n = 0; for (let i = 3; i < canvas.data.length; i += 4) if (canvas.data[i]) n++; return n; }, q = {...F.fresh(), on: true}, one = (gold, t) => { q.t = t; Object.assign(q.pieces[0], {on: true, gold, x: 90, y: 200, r: F.REACH}); return lit(q); };
    let last = 0; for (const t of [.5, 1.2, 1.8, 2.4, 3]) { const now = one(true, t); assert(now > last, `${t}: ${now} after ${last}`); last = now; } assert(one(true, 3) > one(true, .5) * 1.7); assert.equal(one(false, 1), one(false, 1.7));
    for (const t of [3.6, 4.2, 4.8, 5.4]) { canvas.width = 180; q.t = t; q.met = ''; look.over(ctx, {}, q, null, 0, false); const r = F.radius(q); for (let k = 0; k < 720; k++) { const x = Math.round(F.X + Math.cos(k / 360 * Math.PI) * r), y = Math.round(F.Y + Math.sin(k / 360 * Math.PI) * r); if (x > 1 && x < 178 && y > 30 && y < 268) assert(canvas.data[(y * 180 + x) * 4 + 3] > 0, `a gap at ${x}, ${y}`); } }
});

/* From two seconds before the name changes until two seconds after its old name is back, 60 pictures a second. */
for (const calm of [false, true]) test(`it never flashes more than twice a second, and never in red${calm ? ', with Reduce Motion' : ''}`, () => {
    const {load, meters, Canvas} = require('./shooter-draw.cjs'), window = load(calm), createMeter = meters(window), read = [];
    for (const difficulty of calm ? ['abyss'] : LEVELS) for (const n of [1, 3]) for (const takes of [true, false]) {
        const g = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty, seed: 11, start: 'x2', practice: true, half: n - 1 || undefined}), pilot = window.ShooterPilot.create(), canvas = new Canvas(), view = window.ShooterGame.createView(canvas), take = taker('keys', 1.2); let meter = null, time = 0, came = 0, over = 0, most = 0, red = 0, at = 0, shattered = 0;
        while (time < 90 && (!over || time < over + 2)) {
            const s = g.boss.wake, q = s?.full; g.lives = 9; if (s && !came) { if (q.n < n - 1) q.n = n - 1; if (g.boss.attack.state !== 'rest') s.drawnIn = 1; g.boss.hp = Math.max(g.boss.hp, g.boss.maxHp * [.8, .5, .2][n - 1]); }
            for (let k = 0; k < 2; k++) g.step(q?.on ? takes ? {...take(g, q), fire: true} : {...still, fire: true} : pilot.fly(g)); time += 1 / 60; for (let i = 0; i < g.eventCount; i++) { if (g.events[i].type === 'shatter') shattered++; view.show(g.events[i], g); } g.drain(); view.step(1 / 60, g);
            if (q?.on && !came) came = time; if (came && !q.on && !over) over = time; if (!s || g.boss.entering > 0) continue; view.draw(g, time); if (!came && g.boss.attack.state === 'tell') continue;
            meter ||= createMeter(180, 270, 10, 15, 4, 3, 60); const [a, b] = meter.add(canvas.data); if (came && a.flashes > most) { most = a.flashes; at = q.t; } if (came) red = Math.max(red, b.flashes);
        }
        assert(over, 'it came and went'); assert.equal(shattered, takes && n ? 1 : 0); read.push(`${difficulty} ${n} ${takes ? 'taken' : 'missed'}: ${most}${most ? ` at ${at.toFixed(1)}` : ''}, red ${red}`); assert(most <= 2 && red === 0, read.at(-1));
    }
    console.log(read.join('; '));
});

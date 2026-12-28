/*
 * What Kaleidovoid does between its five patterns. Twelve things, three for each stretch, in an order that is drawn anew each time and
 * never the same twice in a row. Each comes from somewhere else, has shots of its own, a beat of its own, and wants something else:
 *   garland   petals close in from the edge, and the gap in them travels        follow the gap
 *   lace      two slow veils of small beads cross                               thread it
 *   light     rows of colored panes; the hollow ones are only light            stand under the hollow one
 *   fingers   they reach down in lanes, stay, and let go                       stand between them
 *   eyes      they shoot at where you were                                     never stand still, never turn back
 *   echo      your own shots come back on the other side of the picture        mind where you shoot
 *   shards    glass flies out, stops, turns, and leaves together               move once it has turned
 *   mirrors   a line is drawn first, then something runs along it and splits   stay off the lines
 *   tube      two walls with a bend in them                                    fly along
 *   one       a single huge slow thing                                         lead it round
 *   rise      bubbles from below                                               look down
 *   doors     three arms go round, each with a door                            go through at the right height
 * A thirteenth, that nobody can fly round, is in shooter-x2-collide.js.
 * A shot says with b.hue what it is (look()), with b.n, b.u and b.v what it still means to do (mind()).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-x2-collide.js')); else root.ShooterX2Attacks = make(root.ShooterX2Collide);
})(typeof self !== 'undefined' ? self : this, function (collide) {
    'use strict';
    const {sin, cos, abs, min, max, floor, hypot, atan2, sqrt, PI} = Math, DOWN = PI / 2, TAU = PI * 2, W = 180, H = 270, X = 90, Y = 104, TOP = 29;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v;
    const PETAL = 1, ECHO = 2, SHARD = 3, NEEDLE = 4, JOINT = 5, NAIL = 6, BEAD = 7, PANE = 8, LIGHT = 9, DOT = 10, BOLT = 11, HUGE = 12, BUBBLE = 13, LINK = 14;
    const WARN = [1.4, 1.1, .9, .7], FIRST = .4; // how long before it hurts one is told where, and how much longer the first time
    const by = (api, ...four) => four[api.level], pace = api => [1.35, 1.1, .95, .8][api.level];

    /* A shot of its own kind at a place of the screen; speed as on Drift. */
    function fire(api, x, y, a, speed, hue, size = 1, more) {
        const b = api.raw(x, y); if (!b) return null; b.a = a; b.speed = speed * api.mode.speed; b.vx = cos(a) * b.speed; b.vy = sin(a) * b.speed; b.hue = hue; b.size = size; if (more) Object.assign(b, more); return b;
    }
    const memory = api => api.boss.wake.now;

    /* plan() decides at the start of the warning what comes first; marks(s, b) says where: lines of points. */
    const ringAt = (x, y, r, from = 0, to = TAU, n = 32) => Array.from({length: n + 1}, (_, i) => { const a = from + (to - from) * i / n; return [x + cos(a) * r, y + sin(a) * r]; }), box = (x, y, u, v) => [[x, y], [u, y], [u, v], [x, v], [x, y]];
    const garland = {id: 'garland', plan(s, api) { s.gap = DOWN + (api.random() - .5) * .5; }, marks: (s, b) => b.attack.state === 'tell' ? [{pts: ringAt(X, Y, 86, s.gap + .5, s.gap + TAU - .5)}, {pts: [[X + cos(s.gap) * 60, Y + sin(s.gap) * 60], [X + cos(s.gap) * 130, Y + sin(s.gap) * 130]], soft: true}] : [], suite: 'petals', tell: .6, length: 9, rest: 1.4, step(t, dt, api) {
        const s = memory(api), v = 34 * api.mode.speed, n = by(api, 40, 48, 54, 60), half = by(api, .3, .25, .21, .18);
        if (t < 6.6 && api.every(t, dt, 1.75 * pace(api), .05)) { s.gap ??= DOWN + (api.random() - .5) * .5; s.way ??= api.random() < .5 ? -1 : 1; const next = s.gap + s.way * .26; if (abs(next - DOWN) > .62) s.way = -s.way; s.gap += s.way * .26; (s.rings ||= []).push({r: 215, gap: s.gap, out: new Uint8Array(n)}); }
        for (const ring of s.rings || []) {
            ring.r -= v * dt; for (let i = 0; i < n; i++) {
                if (ring.out[i]) continue; const a = (i + .5) / n * TAU, c = cos(a), q = sin(a), edge = min(abs(c) > .01 ? 97 / abs(c) : 999, q > 0 ? 171 / q : 72 / max(.01, -q)); if (ring.r > edge) continue; ring.out[i] = 1;
                const off = abs(((a - ring.gap) % TAU + TAU + PI) % TAU - PI); if (off > half) fire(api, X + c * ring.r, Y + q * ring.r, a + PI, 34, PETAL, 1.5, {n: ring.r - 20});
            }
        }
    }};
    /* Beads on two sets of threads. They only ever get as close as the ship is wide. */
    const lace = {id: 'lace', marks: (s, b) => b.attack.state === 'tell' ? [30, 90, 150].flatMap(x => [-1, 1].map(q => ({pts: [[x, TOP], [x + q * 46, TOP + 90]]}))) : [], suite: 'lids', tell: .6, length: 8.5, rest: 1.2, step(t, dt, api) {
        const wide = by(api, 36, 30, 26, 23), v = 27, every = wide / 2 / (v * api.mode.speed * sin(1.12)); if (!api.every(t, dt, every)) return; const k = floor(t / every);
        for (const side of [-1, 1]) { const run = k * wide / 2 / Math.tan(1.12); for (let x = -W; x < W * 2; x += wide) { const at = x + side * (run % wide); if (((floor((x + W) / wide) + k) & 1) === 0 && at > -8 && at < W + 8) fire(api, at, TOP, side < 0 ? PI - 1.12 : 1.12, v, DOT); } }
        for (const side of [-1, 1]) if (k & 1) fire(api, side < 0 ? -6 : W + 6, TOP + (k * 37) % 130, side < 0 ? 1.12 : PI - 1.12, v, DOT);
    }};
    /* Five panes a row. One of them has nothing in it but light. */
    const light = {id: 'light', plan(s, api) { s.pane = floor(api.random() * 5); }, marks: (s, b) => b.attack.state === 'tell' ? [0, 1, 2, 3, 4].filter(p => p !== s.pane).map(p => ({pts: box(p * 36 + 2, TOP + 1, p * 36 + 33, TOP + 40)})) : [], suite: 'glass', tell: .7, length: 9, rest: 1.6, step(t, dt, api) {
        const s = memory(api); if (t > 7.4 || !api.every(t, dt, 1.7 * pace(api), .05)) return; s.pane ??= floor(api.random() * 5); const far = by(api, 1, 1, 2, 2); let next = s.pane; while (next === s.pane) next = clamp(s.pane + floor(api.random() * (far * 2 + 1)) - far, 0, 4); s.pane = next;
        for (let p = 0; p < 5; p++) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const b = fire(api, 4.5 + p * 36 + i * 9, TOP + j * 9, DOWN, 46, p === next ? LIGHT : PANE); if (b) { b.u = p; if (p === next) b.safe = true; } }
    }};
    /* Seven lanes. A finger is a row of joints: each comes out where the one before it did, waits with it, and goes home after it. */
    const fingers = {id: 'fingers', marks: (s, b) => (s.lanes || []).filter(o => o.t < o.wait).flatMap(o => o.lanes.map(l => ({pts: box(18 + l * 24 - 7, TOP + 10, 18 + l * 24 + 7, 204), p: o.t / o.wait, now: o.wait - o.t < .25}))), suite: 'hands', tell: .5, length: 9, rest: 1.4, step(t, dt, api) {
        const s = memory(api), v = 108, round_ = 2.9 * pace(api), many = by(api, 3, 4, 4, 5); s.lanes ||= [];
        if (t < 6.4 && api.every(t, dt, round_, .05)) { const own = clamp(floor((api.g.ship.x - 6) / 24), 0, 6), rest = [0, 1, 2, 3, 4, 5, 6].filter(l => l !== own); while (rest.length > many - 1) rest.splice(floor(api.random() * rest.length), 1); s.lanes.push({t: 0, wait: WARN[api.level], lanes: [own, ...rest], sent: 0}); }
        for (const o of s.lanes) {
            o.t += dt; const at = (o.t - o.wait) * v / 10; if (at < 0) { if (o.t < dt * 1.5) for (const l of o.lanes) fire(api, 18 + l * 24, TOP + 1, DOWN, 9, NAIL, 3, {n: o.wait, u: 9, v: 9}); continue; }
            while (o.sent <= min(20, at)) { const i = o.sent++; for (const l of o.lanes) fire(api, 18 + l * 24 + 2 * sin(i * .8 + l), TOP + 1, DOWN, v / api.mode.speed, i ? JOINT : NAIL, i ? 3.5 : 4, {n: (204 - i * 10) / v, u: 2.6 + o.wait - .9, v: o.t}); }
        }
    }};
    /* They look, they mark the place, they shoot. By then you are somewhere else. */
    const eyes = {id: 'eyes', marks: s => (s.marks || []).filter(m => m.t < m.wait).flatMap(m => { const a = m.eye / 6 * TAU + .3, p = m.t / m.wait, now = m.wait - m.t < .25, x = X + cos(a) * 58, y = Y + sin(a) * 44, q = atan2(m.y - y, m.x - x); return [{pts: ringAt(m.x, m.y, 6, 0, TAU, 12), p, now}, {pts: [[x + cos(q) * 12, y + sin(q) * 12], [x + cos(q) * 260, y + sin(q) * 260]], p: p * .5, now, soft: !now}]; }), suite: 'lids', gaze: 1, tell: .6, length: 8.5, rest: 1.2, step(t, dt, api) {
        const s = memory(api), {ship} = api.g; s.marks ||= []; if (t < 7.4 && api.every(t, dt, .46 * pace(api), .05)) { const k = s.eye = ((s.eye || 0) + 1) % 6; s.marks.push({t: 0, wait: WARN[api.level], eye: k, x: ship.x, y: ship.y}); }
        for (const m of s.marks) {
            const was = m.t; m.t += dt; if (was < m.wait && m.t >= m.wait) { const a0 = m.eye / 6 * TAU + .3, x = X + cos(a0) * 58, y = Y + sin(a0) * 44, a = atan2(m.y - y, m.x - x); for (let i = 0; i < 3; i++) fire(api, x - cos(a) * i * 7, y - sin(a) * i * 7, a, 118, NEEDLE, 1, {u: m.eye}); if (api.level > 1) for (const q of [-.42, .42]) fire(api, x, y, a + q, 88, NEEDLE, 1, {u: m.eye}); }
        }
        s.marks = s.marks.filter(m => m.t < m.wait + .15);
    }};
    /* The picture is folded in the middle: what goes up on one side comes down on the other. shot() below hands them in. */
    const echo = {id: 'echo', marks: (s, b) => [{pts: [[X, TOP], [X, H]], p: .3, soft: true}, {pts: [[W - (b.ship ?? X), TOP + 34], [W - (b.ship ?? X), 246]], p: .1, soft: true}], suite: 'all', tell: .6, length: 8.5, rest: 1.6, step(t, dt, api) {
        const s = memory(api); s.wait = max(0, (s.wait || 0) - dt); if (t < 7 && api.every(t, dt, 2.3 * pace(api), .4)) { const k = s.k = (s.k || 0) + 1, n = by(api, 5, 6, 7, 8); for (let i = 0; i < n; i++) for (const side of [-1, 1]) fire(api, X + side * 10, TOP + 30, DOWN - side * (i + (k & 1) / 2) * .17, 44, ECHO); }
    }, shot(api, shot) { const s = memory(api); if (s.wait > 0) return; s.wait = by(api, .3, .2, .15, .12); fire(api, clamp(W - shot.x, 6, W - 6), 62, DOWN, 74, ECHO, 1.5, {n: 1}); }};
    /* mind() lets them stop and turn. */
    const shards = {id: 'shards', marks: (s, b, g) => g.bullets.filter(q => q.on && q.hue === SHARD && q.n === 2).map(q => ({pts: [[q.x + cos(q.v) * 9, q.y + sin(q.v) * 9], [q.x + cos(q.v) * 44, q.y + sin(q.v) * 44]], p: q.t - 1.05, now: q.t > .8 + WARN[b.level || 0]})), suite: 'glass', tell: .6, length: 9, rest: 1.6, step(t, dt, api) {
        if (t > 6.8 || !api.every(t, dt, 2.5 * pace(api), .05)) return; const n = by(api, 14, 20, 26, 32), off = api.random() * TAU; for (let i = 0; i < n; i++) { const a = off + i / n * TAU, v = 70 + 62 * ((i * 7) % 5) / 4; fire(api, X + cos(a) * 16, Y + sin(a) * 16, a, v / api.mode.speed, SHARD, 1.5, {n: 1, u: v}); }
    }};
    /* Where a line from the middle goes; at the edge it turns back, once. */
    function line(a, x = X, y = Y) { const c = cos(a), q = sin(a), wall = c > 0 ? W - 5 : 5, t1 = abs(c) < .02 ? 999 : (wall - x) / c; return {x: x + c * t1, y: y + q * t1, back: PI - a}; }
    const mirrors = {id: 'mirrors', marks: s => (s.lines || []).filter(l => l.t < l.wait + 1.5).flatMap(l => l.a.flatMap(a => { const e = line(a), p = l.t / l.wait, now = l.wait - l.t < .25; return [{pts: [[X + cos(a) * 16, Y + sin(a) * 16], [e.x, e.y]], p, now}, ...[-.2, .2].map(d => ({pts: [[e.x, e.y], [e.x + cos(e.back + d) * 260, e.y + sin(e.back + d) * 260]], p: p * .6, now}))]; })), suite: 'glass', tell: .5, length: 9, rest: 1.4, step(t, dt, api) {
        const s = memory(api); s.lines ||= []; if (t < 7 && api.every(t, dt, 1.95 * pace(api), .05)) { const n = by(api, 2, 3, 3, 4), off = .28 + api.random() * .35; s.lines.push({t: 0, wait: WARN[api.level], a: Array.from({length: n}, (_, i) => i & 1 ? PI - off - (i >> 1) * .3 : off + (i >> 1) * .3)}); }
        for (const l of s.lines) { l.t += dt; if (l.t > l.wait && l.t < l.wait + .4 && api.every(l.t, dt, .06, l.wait)) for (const a of l.a) fire(api, X + cos(a) * 14, Y + sin(a) * 14, a, 150 / api.mode.speed, BOLT, 1, {n: 1}); }
        s.lines = s.lines.filter(l => l.t < l.wait + 1.6);
    }};
    /* The way through it is as wide as it looks. */
    const tube = {id: 'tube', plan(s, api) { s.phase = api.random() < .5 ? 0 : PI; }, marks(s, b) { if (b.attack.state !== 'tell') return []; const w = by({level: b.level || 0}, 34, 29, 26, 24); return [-1, 1].map(q => ({pts: [[X + q * w, TOP], [X + q * w, 150]]})); }, suite: 'petals', tell: .6, length: 9.5, rest: 1.6, step(t, dt, api) {
        const s = memory(api), wide = by(api, 34, 29, 26, 24); if (!api.every(t, dt, .16 / api.mode.speed)) return; s.phase ??= api.random() < .5 ? 0 : PI; const c = X + 46 * sin(t * .98 + s.phase) * clamp(t / 1.5) + 8 * sin(t * 2.1) * clamp(t / 3);
        for (const side of [-1, 1]) for (let i = 0; i < 3; i++) { const x = c + side * (wide + i * 9); if (x > -4 && x < W + 4) fire(api, x, TOP + i * 3, DOWN, 56, BEAD, i ? 1 : 2, i ? null : {u: side}); }
    }};
    /* It is in no hurry. */
    const one = {id: 'one', marks: (s, b) => b.attack.state === 'tell' ? [{pts: ringAt(X, Y - 30, 25)}, {pts: [[X, Y], [X, 246]], soft: true}] : [], suite: 'dark', maw: .5, tell: 1.2, length: 7.6, rest: 1.6, step(t, dt, api) {
        const s = memory(api); if (!s.big && t < 1) { s.big = 1; fire(api, X, Y - 30, DOWN, 30, HUGE, 25, {n: 6.6}); }
        if (t > 1.5 && t < 5.6 && api.every(t, dt, 1.15 * pace(api), 1.5)) { const big = api.g.bullets.find(b => b.on && b.hue === HUGE); if (big) { const n = by(api, 5, 6, 7, 8), k = s.k = (s.k || 0) + 1; for (let i = 0; i < n; i++) { const a = -DOWN + (i - (n - 1) / 2) * .34 + (k & 1) * .17; fire(api, big.x + cos(a) * 22, big.y + sin(a) * 22, a, 46, BUBBLE, 2, {turn: a < -DOWN ? -.55 : .55}); } } }
    }};
    /* What fell in before comes up again. */
    const rise = {id: 'rise', plan(s, api) { s.k = floor(api.random() * 9); }, marks(s, b) { const list = [], go = b.attack.state === 'tell'; for (let i = 1; i <= 3; i++) { const x = 10 + ((s.k + i) * 61.8) % 160; if (go || b.attack.t < 7) list.push({pts: [[x - 4, 268], [x - 4, 250 + i * 3], [x + 4, 250 + i * 3], [x + 4, 268]], p: 1 - i * .28, now: !go && i === 1}); } return list; }, suite: 'dark', tell: .9, length: 8.6, rest: 2, step(t, dt, api) {
        const s = memory(api); if (t > 7 || !api.every(t, dt, .34 * pace(api))) return; const k = s.k = (s.k ?? floor(api.random() * 9)) + 1, x = 10 + (k * 61.8) % 160; fire(api, x, H + 4, -DOWN + (X - x) * .0035, 33, BUBBLE, 2 + (k % 3), {wobble: .7 * (k & 1 ? 1 : -1)});
    }};
    /* They go round together; mind() moves them. In each a few links are missing, and in the next one other ones. */
    const doors = {id: 'doors', plan(s, api) { s.way = api.random() < .5 ? -1 : 1; }, marks(s, b) { if (b.attack.state !== 'tell') return []; const level = b.level || 0, n = by({level}, 2, 3, 3, 4), half = by({level}, 19, 16, 14.5, 13), list = []; for (let i = 0; i < n; i++) { const hole = [82, 118, 98, 130][(i + (s.way > 0 ? 1 : 0)) % 4], a = -DOWN + i / n * TAU, at = r => [X + cos(a) * r, Y + sin(a) * r]; list.push({pts: [at(20), at(hole - half)]}, {pts: [at(hole + half), at(180)]}, {pts: ringAt(X, Y, hole, a, a + s.way * .5, 8), soft: true}); } return list; }, suite: 'lids', tell: 1, length: 8.8, rest: 1.6, step(t, dt, api) {
        const s = memory(api), n = by(api, 2, 3, 3, 4), way = s.way ??= api.random() < .5 ? -1 : 1, turn = way * by(api, .27, .36, .4, .45); if (s.out === undefined) s.out = 0; const reach = floor(t * 11); while (s.out <= min(17, reach)) { const j = s.out++, r = 24 + j * 9; for (let i = 0; i < n; i++) { const hole = [82, 118, 98, 130][(i + (way > 0 ? 1 : 0)) % 4], a = -DOWN + i / n * TAU + turn * t; if (abs(r - hole) > by(api, 19, 16, 14.5, 13)) fire(api, X + cos(a) * r, Y + sin(a) * r, a, 0, LINK, 3, {n: 8.6 - t, u: r, v: turn, a}); } }
    }};

    /* What its shots do that no other shot does. Called every step for all of them. */
    function mind(api, dt) {
        const {g} = api, {ship} = g;
        for (const b of g.bullets) {
            if (!b.on || b.hue < 1) continue;
            if (b.hue === PETAL) { b.n -= hypot(b.vx, b.vy) * dt; if (b.n <= 22) b.on = false; } // they fall into it
            else if (b.hue === NAIL || b.hue === JOINT) { const v = 108; if (b.u > 8) { b.n -= dt; if (b.n <= 0) b.on = false; } else { b.n -= dt; b.v += dt; b.vy = b.n > 0 ? v : b.v < .9 + b.u ? 0 : -v; if (b.vy < 0 && b.y < TOP + 3) b.on = false; } }
            else if (b.hue === SHARD) {
                if (b.n === 1) { b.u *= Math.exp(-dt * 1.9); b.vx = cos(b.a) * b.u; b.vy = sin(b.a) * b.u; if (b.t > 1.05) { b.n = 2; b.vx = b.vy = 0; b.v = atan2(ship.y - b.y, ship.x - b.x); } }
                else if (b.n === 2) { let d = (b.v - b.a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; b.a += d * min(1, dt * 7); if (b.t > 1.05 + WARN[api.level]) { b.n = 3; b.a = b.v; b.u = 24; } }
                else { b.u = min(112 * api.mode.speed, b.u + 170 * dt); b.vx = cos(b.a) * b.u; b.vy = sin(b.a) * b.u; }
            }
            else if (b.hue === BOLT && b.n === 1 && (b.x < 5 || b.x > W - 5)) { b.n = 0; const back = PI - b.a, v = b.speed * .62; b.x = clamp(b.x, 5, W - 5); b.a = back - .2; b.vx = cos(b.a) * v; b.vy = sin(b.a) * v; const twin = api.raw(b.x, b.y); if (twin) { twin.hue = BOLT; twin.a = back + .2; twin.vx = cos(twin.a) * v; twin.vy = sin(twin.a) * v; } }
            else if (b.hue === HUGE) { b.n -= dt; const a = atan2(ship.y - b.y, ship.x - b.x), v = 27; if (b.n < 1) { b.size = 25 * max(0, b.n); if (b.n <= .1) b.on = false; } else if (b.t > .8) { b.vx += (cos(a) * v - b.vx) * dt * .9; b.vy += (sin(a) * v - b.vy) * dt * .9; } }
            else if (b.hue === LINK) { b.n -= dt; b.a += b.v * dt; const x = X + cos(b.a) * b.u, y = Y + sin(b.a) * b.u; b.vx = -sin(b.a) * b.u * b.v; b.vy = cos(b.a) * b.u * b.v; b.x = x - b.vx * dt; b.y = y - b.vy * dt; b.t = min(b.t, 5); if (b.n <= 0) b.on = false; }
        }
    }
    /* Three for each stretch between two losses; afterwards some come again that fit the dark. */
    const PLAY = [['garland', 'lace', 'light'], ['fingers', 'eyes', 'echo'], ['shards', 'mirrors', 'tube'], ['one', 'rise', 'doors'], ['rise', 'doors', 'eyes', 'shards', 'one']];
    const ALL = {garland, lace, light, fingers, eyes, echo, shards, mirrors, tube, one, rise, doors}, LIST = [...Object.values(ALL), collide.ATTACK];
    /* The next one: from a bag that is shaken when it is empty, and never the last one again. */
    function next(s, random) {
        const list = PLAY[min(4, s.solved)]; if (s.bagOf !== s.solved) s.drawnIn = 0; if (collide.due(s)) return LIST.length - 1; s.drawnIn++;
        if (s.bagOf !== s.solved || !s.bag.length) { s.bag = [...list]; s.bagOf = s.solved; } let k = floor(random() * s.bag.length); if (s.bag[k] === s.did && s.bag.length > 1) k = (k + 1) % s.bag.length; else if (s.bag[k] === s.did) { s.bag = list.filter(v => v !== s.did || list.length < 2); k = floor(random() * s.bag.length); }
        s.did = s.bag.splice(k, 1)[0]; return LIST.indexOf(ALL[s.did]);
    }
    /* A new one begins: what it needs to know, and how long it is announced. The core's own clock for that is slowed or hurried. */
    function begin(api, s) { const b = api.boss, id = b.attack.id; s.ran = id; s.now = {}; b.level = api.level; s.lasts = WARN[api.level] + ((s.seen ||= {})[id] ? 0 : FIRST); s.seen[id] = true; ALL[id]?.plan?.(s.now, api); }
    function hurry(api, s, dt) { if (!ALL[api.boss.attack.id]) return; const b = api.boss, own = ALL[b.attack.id].tell * (api.mode.warn || 1); b.attack.t += dt * (own / s.lasts - 1); }
    function marks(g) { const b = g.boss, def = ALL[b.attack.id], s = b.wake; return def?.marks && s.now ? def.marks(s.now, b, g).map(o => ({p: b.attack.state === 'tell' ? b.attack.p : 1, now: b.attack.state === 'tell' && (1 - b.attack.p) * s.lasts < .25, ...o})) : []; }
    /* For the ears: how long this one is announced, the first time and after that; and what it has just marked while it runs (something else each time, or null). */
    const tells = (id, level) => ALL[id] ? [WARN[level] + FIRST, WARN[level]] : null;
    function calls(g) { const {attack, wake} = g.boss, s = wake?.now; if (!s || attack.state !== 'fire') return null; const o = (attack.id === 'fingers' ? s.lanes : attack.id === 'mirrors' ? s.lines : null)?.at(-1); return o ? o.t < o.wait ? o : null : attack.id === 'shards' && g.bullets.some(b => b.on && b.hue === SHARD && b.n === 2) ? 'turned' : null; }
    /* Where the pilot steers: to what a player sees coming. Under the light, and into the nearest stretch of the tube. */
    function goal(g) {
        const {ship} = g; let low = -99, x = 0, n = 0; const kind = b => b.on && b.y < ship.y - 6 && (b.hue === LIGHT || b.hue === BEAD && b.size === 2);
        for (const b of g.bullets) if (kind(b)) low = max(low, b.y); for (const b of g.bullets) if (kind(b) && b.y > low - 5) { x += b.x; n++; }
        return n > 1 && low > 60 ? {worth: 420, x: x / n, y: 240} : null;
    }
    /* Outside the walls of the tube is no place to be, as thin as it looks there. */
    function dangers(g, danger) { for (const b of g.bullets) if (b.on && b.hue === BEAD && b.size === 2 && b.y > 110) danger(b.x + b.u * 60, b.y, b.vx, b.vy, 60, 3, 700); }
    return {begin, hurry, marks, tells, calls, goal, dangers, LIST, ALL, PLAY, next, mind, line, LOOKS: {PETAL, ECHO, SHARD, NEEDLE, JOINT, NAIL, BEAD, PANE, LIGHT, DOT, BOLT, HUGE, BUBBLE, LINK}};
});

/*
 * The last two forms of Void. Rules only; the pictures are in shooter-x2-end-look.js (js/shooter-gaze.js draws the eye, js/shooter-x2-hole.js the black hole).
 * after(one, look) puts them behind Void's own fight (shooter-x2-void-acts.js), as phases of the same boss:
 *   1 the eye    what it wore falls off. Three acts (ACTS): wide awake it flies like a rubber ball, stares, looks away; then it opens so wide that it is the floor; then nothing is in focus any more.
 *                An act is a list of MOODS, and no ship is so strong that it skips one: the bar only gives way as far as the act has got. After the list it is tired and sinks by itself, so nobody has to shoot
 *   2 the hole   beaten, it is still for a second; then everything of it falls into its own pupil. Three waves: it crosses, it stands and its rings close in,
 *                it shrinks and hurries after the ship. Every wave can be waited out; whoever shoots into it is through sooner. Then it is one point, the eye opens once more, and lets go
 * As in Void's own fight everything that hurts is an area, and one from the moment it is announced (`at` seconds from now it hurts, `end` it is over). WARN is the least time for that.
 * The hole pulls at the ship, but never as strongly as the ship flies when it is slow and exact (PULL < 54).
 * Each form is a mark to go on from: checkpoint.wall is the phase, half: 3 begins with the last moment.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-gaze.js'), require('./shooter-x2-void-acts.js')); else if (root.ShooterX2VoidActs) root.ShooterX2End = make(root.ShooterGaze, root.ShooterX2VoidActs); // without that file the whole pack is asked for again
})(typeof self !== 'undefined' ? self : this, function (Gaze, F) {
    'use strict';
    const {sin, cos, abs, min, max, floor, ceil, hypot, atan2, exp, sqrt, PI} = Math, TAU = PI * 2, DOWN = PI / 2, W = 180, H = 270, TOP = 28, ORB = 2, {clamp, ease, turnOf} = F;
    const by = (api, ...four) => four[api.level], mix = (a, b, k) => a + (b - a) * k;
    const WARN = [1.2, 1, .9, .75], PULL = [18, 25, 32, 38], BALL = 31, PIECE = 32; // BALL, PIECE: what its shots look like (b.hue)
    const call = (s, id, seconds) => { s.calls.push({id, seconds, n: s.called++}); if (s.calls.length > 8) s.calls.shift(); };
    const spit = (api, x, y, a, speed, hue = BALL, size = 2) => { const b = api.raw(x, y); if (!b) return null; b.a = a; b.speed = speed * api.mode.speed; b.vx = cos(a) * b.speed; b.vy = sin(a) * b.speed; b.hue = hue; b.size = size; b.n = 0; return b; };

    /* ---------- The body of the eye ---------- */
    const A = 42, B = 31, FLAT = 1 / 1.31, HOLD = .5 /* it lies flat at the wall for a moment: down and up again at once would flicker */, HOME = {x: 90, y: 94}, shape = Gaze.create(W, H), REACH = shape.reach(shape.rest({w: A, h: B})), L = REACH.x * FLAT, R = W - L, U = TOP + REACH.y * FLAT, D = H - REACH.y * FLAT;
    /* A flight from wall to wall, all of it known before it begins. u: seconds since it left. */
    function plan(x, y, dir, speed, many, home) {
        const legs = [], from = [x, y]; let T = 0, c = cos(dir), s = sin(dir); x = clamp(x, L, R); y = clamp(y, U, D);
        for (let i = 0; i < many; i++) { const tx = c > 0 ? (R - x) / c : c < 0 ? (L - x) / c : 1e9, ty = s > 0 ? (D - y) / s : s < 0 ? (U - y) / s : 1e9, d = max(1, min(tx, ty)), n = tx < ty ? [c > 0 ? -1 : 1, 0] : [0, s > 0 ? -1 : 1], X = x + c * d, Y = y + s * d, t1 = T + d / speed; legs.push({t0: T, t1, x0: x, y0: y, x1: X, y1: Y, c, s, n, i}); if (n[0]) c = -c; else s = -s; T = t1 + HOLD; x = X; y = Y; }
        const [ex, ey] = home, d = max(1, hypot(ex - x, ey - y)), t1 = T + 2 * d / speed; legs.push({t0: T, t1, x0: x, y0: y, x1: ex, y1: ey, c: (ex - x) / d, s: (ey - y) / d, n: null, i: many}); return {legs, from, end: t1 + .35, speed};
    }
    /* Where it is then and how it is pulled: long on the way, flat where it strikes, its area always the same. */
    function pose(p, u) {
        let leg = p.legs[0], before = null; for (const l of p.legs) { if (l.i && u < l.t0 - HOLD) break; before = l.i ? p.legs[l.i - 1].n : null; leg = l; }
        const q = clamp((u - leg.t0) / (leg.t1 - leg.t0)), e = leg.n ? q : 1 - (1 - q) * (1 - q), o = u - leg.t0, z = leg.t1 - u, away = atan2(leg.s, leg.c); let x = mix(leg.x0, leg.x1, e), y = mix(leg.y0, leg.y1, e), kn = 1, an = 0, kf = 1 + .31 * clamp(o / .09) * clamp(z / .06) * (leg.n ? 1 : max(0, 1 - q)), hit = 0;
        if (u < 0) kf = 1 - .2 * ease((u + .3) / .2); if (before) { hit = o < 0 ? 1 : exp(-o * 20) * cos(o * 30); an = before[0] ? 0 : PI / 2; } if (leg.n && z < .04) { hit = ease(1 - max(0, z) / .04); an = leg.n[0] ? 0 : PI / 2; } kn = 1 / (1 + (1 / FLAT - 1) * max(-.5, hit)); if (!leg.n && z < 0) { kn = 1 + .13 * sin(-z * 13) * exp(z * 1.5); an = PI / 2; }
        const m = Gaze.stretch(kf, away, kn, an), out = {x, y, w: A, h: B, m, top: TOP, wave: 0, tear: 0, shiver: 0, phase: 0, seed: 0}, r = shape.reach(out); if (r.x < W / 2) out.x = clamp(x, r.x, W - r.x); out.y = clamp(y, TOP + r.y, H - r.y); return out;
    }
    const still = (x, y, w = A, h = B) => ({x, y, w, h, m: [1, 0, 0, 1], top: TOP, wave: 0, tear: 0, shiver: 0, phase: 0, seed: 0});
    /* Can a ship that starts here and flies at four fifths of its speed always be somewhere else? All places it could have come to, step by step. */
    const CELL = 8, COLS = 21, ROWS = 12, cellX = i => 10 + i * CELL, cellY = j => 157 + j * CELL, LONG = 1 / 12;
    function survives(p, lead, ship) {
        let can = new Uint8Array(COLS * ROWS), next = new Uint8Array(COLS * ROWS); can[clamp(Math.round((ship.y - 157) / CELL), 0, ROWS - 1) * COLS + clamp(Math.round((ship.x - 10) / CELL), 0, COLS - 1)] = 1;
        for (let t = -lead + .3; t < p.end; t += LONG) {
            const a = t < 0 ? null : pose(p, t), b = t < 0 ? null : pose(p, t + LONG / 2), ra = a && shape.reach(a); let any = 0; next.fill(0);
            for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
                let ok = 0; for (let e = -1; e <= 1 && !ok; e++) for (let f = -1; f <= 1; f++) { const I = i + f, J = j + e; if (I >= 0 && J >= 0 && I < COLS && J < ROWS && can[J * COLS + I]) { ok = 1; break; } } if (!ok) continue;
                if (a) { const x = cellX(i), y = cellY(j); if (abs(x - a.x) < ra.x + 26 && abs(y - a.y) < ra.y + 26 && (shape.holds(a, x, y, 7) || shape.holds(b, x, y, 7))) continue; } next[j * COLS + i] = 1; any++;
            }
            if (!any) return false; [can, next] = [next, can];
        }
        return true;
    }

    /* ---------- What the eye does ---------- step(api, s, o, dt): o.t since it began. */
    const mouthful = (api, s, n, wide, speed, turn = 0) => { for (let i = 0; i < n; i++) { const a = DOWN + (n > 1 ? (i / (n - 1) - .5) * wide : 0) + turn; spit(api, s.x + cos(a) * 22, s.y + sin(a) * 20, a, speed); } };
    function fly(api, s, o, dt, {many, fast, rows = 0, twice = false}) {
        const lead = WARN[api.level] + .3; if (!o.plan) {
            let best = null; const home = [70 + api.random() * 40, 90 + api.random() * 12]; for (let k = 0; k < 16 && !best; k++) { const n = max(2, many - (k > 9 ? 2 : k > 5 ? 1 : 0)), side = api.random() < .5 ? -1 : 1, dir = DOWN + side * (.24 + api.random() * .62), p = plan(s.x, s.y, dir, fast, n, home); if (survives(p, lead, api.g.ship)) best = p; }
            o.plan = best || plan(s.x, s.y, s.x > 90 ? PI * .94 : PI * .06, fast, 1, home); o.done = 0; o.length = lead + o.plan.end + .1; call(s, 'dart', lead);
        }
        const u = o.t - lead, {legs} = o.plan; s.body = pose(o.plan, max(u, -.3)); s.x = s.body.x; s.y = s.body.y; s.twice += ((twice && o.t < o.length - .7 ? 1 : 0) - s.twice) * min(1, dt * 3);
        for (const l of legs) { if (l.t1 < u || l.t0 - u > WARN[api.level] + .3 && l.i) continue; s.areas.push({kind: 'leg', leg: l, at: max(.01, l.t0 - u), end: l.t1 - u, order: l.i - legs.findIndex(q => q.t1 >= u), pose: l.n ? {...still(l.x1, l.y1), m: Gaze.stretch(FLAT, l.n[0] ? 0 : PI / 2)} : still(l.x1, l.y1)}); }
        for (const l of legs) if (l.n && l.i >= o.done && u >= l.t1) { o.done = l.i + 1; s.struckAt = {n: l.n, c: l.c, s: l.s, count: (s.struckAt?.count || 0) + 1, age: s.age}; api.emit('thud', l.x1, l.y1); const n = rows || by(api, 2, 3, 3, 4), [nx, ny] = l.n, a = atan2(ny, nx); for (let k = 0; k < n; k++) { const e = n > 1 ? k / (n - 1) * 2 - 1 : 0; if (l.y1 > 170) { if (k % 2) continue; } spit(api, clamp(l.x1 - nx * L - ny * e * 34, 6, W - 6), clamp(l.y1 - ny * (REACH.y * FLAT) + nx * e * 28, TOP + 5, H - 8), a + (nx ? 1 : -1) * e * .75 * (ny > 0 ? 1 : ny < 0 ? -1 : nx), 42); } }
    }
    const rest = (s, dt) => { const k = min(1, dt * 2.2); s.x += (HOME.x + 10 * sin(s.age * .5) - s.x) * k; s.y += (HOME.y + 4 * sin(s.age * .7) - s.y) * k; s.body = still(s.x, s.y); };
    const MIDDLE = {x: 90, y: 112};
    const MOODS = {
        flight: {step(api, s, o, dt) { fly(api, s, o, dt, {many: by(api, 3, 4, 5, 6), fast: by(api, 190, 240, 285, 330)}); }},
        /* Its aim trembles, goes too far, comes back; then it holds still, and only from then on the time counts. */
        stare: {step(api, s, o, dt) {
            rest(s, 0); const {ship} = api.g, warn = WARN[api.level], hot = .3, seek = .75, round = seek + warn + hot + .3, t = o.t % round, many = by(api, 2, 3, 3, 4), n = floor(o.t / round); o.length = many * round; const x = s.x, y = s.y;
            if (t < seek) { if (t < dt * 1.5) call(s, 'stare', seek + warn); const a = atan2(ship.y - y, ship.x - x), late = t / seek; o.real = (o.real ?? a) + turnOf(o.real ?? a, a) * min(1, dt * (late < .8 ? 8 : 0)); o.a = o.real + (n & 1 ? 1 : -1) * .3 * (1 - late) * cos(t * 13); s.aim = {x, y, a: o.a, sure: 0}; }
            else { if (o.said !== n) { o.said = n; o.a = o.real; } const at = max(0, seek + warn - t), end = seek + warn + hot - t; if (end > 0) { s.areas.push({kind: 'beam', x, y, a: o.a, b: o.a, w: 5, at, end, of: warn, hot: 'beam'}); s.aim = {x, y, a: o.a, sure: at > 0 ? 1 : 2, at}; } }
            s.eyeAt = o.a; if (api.level > 0 && t >= seek && t - dt < seek) { const k = by(api, 0, 2, 2, 4); for (let i = 0; i < k; i++) { const side = i & 1 ? 1 : -1, a = o.a + side * (.34 + .3 * (i >> 1)); spit(api, x + cos(a) * 24, y + sin(a) * 22, a, 44); } }
        }},
        /* What is in the air loses its way when it looks aside. Where each of them will go is drawn first. */
        away: {step(api, s, o, dt) {
            rest(s, dt); const warn = WARN[api.level], round = 2 + warn + 1.6, t = o.t % round, many = by(api, 1, 1, 1, 2), rows = by(api, 2, 2, 3, 3), n = by(api, 6, 7, 8, 8); o.length = many * round + .6; if (o.t > many * round) return; if (t < dt * 1.5) o.side = o.side ? -o.side : api.g.ship.x > 90 ? -1 : 1;
            for (let k = 0; k < rows; k++) if (t >= .5 + k * .7 && t - dt < .5 + k * .7) mouthful(api, s, n - (k & 1), 2.5, 46); // well apart: seen double, closer rows would flicker
            if (t >= 2 - .35 && t < 2 + warn + .5) { s.eyeAt = o.side > 0 ? .25 : PI - .25; s.aside = o.side; } if (t >= 2 && t - dt < 2) { call(s, 'away', warn); for (const b of api.g.bullets) if (b.on && b.hue === BALL) { b.n = 1; b.v = warn; b.u = b.a + turnOf(b.a, o.side > 0 ? .5 : PI - .5) * .62; } }
        }},
        /* Behind its lids what flies stands still. It goes on from exactly there. */
        blink: {step(api, s, o, dt) {
            rest(s, dt); const round = 5, t = o.t % round, many = 1, rows = by(api, 2, 2, 3, 3), n = by(api, 6, 8, 8, 10); o.length = many * round; for (let k = 0; k < rows; k++) if (t >= .4 + k * .6 && t - dt < .4 + k * .6) mouthful(api, s, n - (k & 1), 2.6, 44);
            const shut = 2.5; if (t >= shut - .6 && t - dt < shut - .6) call(s, 'blink', .6); s.lid = ease((t - shut + .6) / .6) * (1 - ease((t - shut - .75) / .6)); const held = t > shut - .1 && t < shut + 1.45; for (const b of api.g.bullets) if (b.on && b.hue === BALL) { if (held && b.n !== 2) { b.n = 2; b.v = b.speed; b.vx = b.vy = 0; } else if (!held && b.n === 2) { b.n = 0; b.vx = cos(b.a) * b.v; b.vy = sin(b.a) * b.v; } }
        }},
        /* It opens so wide that it is the floor. Out of the hole come rings, each with one way through. */
        wide: {floor: true, step(api, s, o, dt) {
            const many = by(api, 3, 4, 4, 5), every = by(api, 2.7, 2.3, 2, 1.75), v = by(api, 42, 50, 57, 63), g = by(api, .3, .26, .22, .2), warn = WARN[api.level]; o.rings ||= []; o.sent ??= 0; if (!o.sent) o.side = api.g.ship.x > 90 ? -1 : 1;
            if (o.sent < many && o.t >= .2 + o.sent * every) { o.rings.push({t: 0, a: DOWN + o.side * (.12 + api.random() * .4), turn: (api.random() - .5) * .3}); o.sent++; o.side = -o.side; call(s, 'wide', warn); }
            for (const q of o.rings) { q.t += dt; q.r = 42 + v * max(0, q.t - warn); } o.rings = o.rings.filter(q => q.r < 200); if (o.sent >= many && !o.rings.length) o.length = 0;
            o.rings.forEach((q, i) => { const all = {...MIDDLE, r: q.r, a: q.a, turn: q.turn, g, v}; s.areas.push({kind: 'gate', ...all, at: max(.01, warn - q.t + 6 / v), end: 3, order: i}); if (q.t > warn) s.areas.push({kind: 'arc', ...all, at: 0, end: 3, hot: 'arc'}); });
        }},
        /* The threads of the iris light up, every other one; then those between them. */
        spokes: {floor: true, step(api, s, o, dt) {
            const warn = WARN[api.level], hot = .35, round = warn + hot + by(api, .7, .5, .35, .25), many = by(api, 4, 5, 6, 7), wide = by(api, .62, .54, .48, .44), n = floor(o.t / round), t = o.t % round; o.length = many * round; if (o.said !== n) { o.said = n; if (!n) o.a = atan2(api.g.ship.y - MIDDLE.y, api.g.ship.x - MIDDLE.x); else o.a += wide / 2; call(s, 'stare', warn); }
            const at = max(0, warn - t), end = warn + hot - t; if (end > 0) for (let a = o.a - ceil((o.a + .1) / wide) * wide; a < PI + .3; a += wide) if (a > -.3) s.areas.push({kind: 'beam', ...MIDDLE, a, b: a, w: 4, at, end, of: warn, hot: 'beam'});
        }},
        /* The pupil weeps: turning arms of slow shots, and a pause between them that turns along. */
        tears: {floor: true, step(api, s, o, dt) {
            const arms = by(api, 5, 6, 7, 8), every = by(api, .5, .42, .36, .32), long = by(api, 8, 8.5, 9, 9); o.length = long + 1.5; o.side ||= api.random() < .5 ? -1 : 1; if (o.t < dt * 1.5) call(s, 'wide', 1); if (o.t < .9 || o.t > long || (o.next = (o.next ?? 0) - dt) > 0) return; o.next = every; o.n = (o.n || 0) + 1; if (o.n % 6 > 3) return;
            const turn = o.side * o.n * .085; for (let i = 0; i < arms; i++) { const a = turn + i / arms * TAU, b = spit(api, MIDDLE.x + cos(a) * 26, MIDDLE.y + sin(a) * 26, a, 46); if (b) b.t = max(0, b.t || 0); }
        }},
        /* Everything is there twice. What is real has a thin ring round it. */
        double: {step(api, s, o, dt) { fly(api, s, o, dt, {many: by(api, 3, 3, 4, 4), fast: by(api, 170, 215, 255, 255), rows: by(api, 3, 3, 4, 5), twice: true}); }}
    };
    const ACTS = [
        {id: 'awake', moods: ['flight', 'stare', 'flight', 'away', 'flight']},
        {id: 'wide', moods: ['wide', 'spokes', 'tears', 'wide', 'spokes'], floor: true},
        {id: 'blurred', moods: ['double', 'blink', 'stare', 'double', 'away'], blur: .5}
    ], BREATH = [1.1, .8, .55, .35], TIRED = 7, BETWEEN = 2.2;
    const freshEye = () => ({part: 0, turn: 0, act: null, rest: 1.1, shed: 0, tired: 0});
    /* How far the bar may have sunk: as far as the act has got. */
    const least = e => { const {moods} = ACTS[e.part], o = e.act, k = min(1, (e.turn - (o ? 1 : 0) + (o && o.length < 1e6 ? clamp(o.t / max(.1, o.length)) : 0)) / moods.length); return 1 - (e.part + (e.tired ? 1 : k)) / ACTS.length; };
    const letGo = api => { for (const b of api.g.bullets) if (b.on && b.hue === BALL && b.n === 2) { b.n = 0; b.vx = cos(b.a) * b.v; b.vy = sin(b.a) * b.v; } };
    function eye(api, s, dt) {
        const e = s.eye, b = api.boss, {ship} = api.g, now = ACTS[e.part]; s.age += dt; s.since += dt; s.areas.length = 0; s.lines.length = 0; s.aim = null; s.eyeAt = null; s.aside = 0; s.lid = 0; e.shed += dt;
        s.opened = clamp((s.opened || 0) + (now.floor && s.since > .5 ? dt : -dt) / 1.6); s.floor = ease(s.opened); if (now.floor || s.floor > 0) rest(s, dt);
        if (!e.act) {
            if (!now.floor && s.floor <= 0) rest(s, dt); s.twice += ((now.blur || 0) - s.twice) * min(1, dt * 2); if ((e.rest -= dt) <= 0 && (now.floor ? s.opened >= 1 : s.opened <= 0)) {
                const done = e.turn >= now.moods.length; if (done && !e.tired) e.tired = 1e-6;
                if (done && b.hp <= b.maxHp * (1 - (e.part + 1) / ACTS.length) + .01) { if (e.part + 1 >= ACTS.length) { b.hp = 0; api.endPhase(); return; } e.part++; e.turn = 0; e.tired = 0; e.rest = BETWEEN; api.clear(); } else e.act = {id: now.moods[e.turn++ % now.moods.length], t: 0, length: 1e9};
            }
        } else { const o = e.act; o.t += dt; if (o.id === 'stare' || o.id === 'away' || o.id === 'blink') s.twice += ((o.id === 'stare' ? 0 : now.blur || 0) - s.twice) * min(1, dt * 3); MOODS[o.id].step(api, s, o, dt); if (o.t >= o.length) { letGo(api); e.act = null; e.rest = BREATH[api.level]; } }
        if (e.tired) { e.tired += dt; b.hp = max(b.maxHp * (1 - (e.part + 1) / ACTS.length), b.hp - b.maxHp / ACTS.length / TIRED * dt); }
        for (const b of api.g.bullets) if (b.on && b.hue === BALL && b.n === 1) { b.v -= dt; if (b.v > 0) s.lines.push({x: b.x, y: b.y, a: b.u, at: b.v, l: 26}); else { b.a += turnOf(b.a, b.u) * min(1, dt * 14); b.vx = cos(b.a) * b.speed; b.vy = sin(b.a) * b.speed; if (abs(turnOf(b.a, b.u)) < .01) b.n = 0; } }
        if (ship.dead <= 0) { if (s.floor < .02 && shape.holds(s.body, ship.x, ship.y, ORB - 1)) { s.why = 'body'; api.struck(); } else for (const o of s.areas) if (o.at <= 0 && o.hot && F.gap(o, ship.x, ship.y) < ORB - .5) { s.why = o.hot; api.struck(); break; } }
    }

    /* ---------- The hole ---------- */
    const BIG = 38, MID = {x: 90, y: 146}, START = {x: 90, y: 106}, LAST = {x: 90, y: 118}, WAVE = [20, 19, 15], STEPS = {still: 1, fall: 3.2, shut: 2, calm: 6.6};
    const freshHole = (x, y) => ({step: 'still', t: 0, wave: 0, x, y, x0: x, y0: y, r: 0, lift: PI / 2, roll: 0, turn: 0, pull: 0, light: 1, feed: 0, spent: 0, showers: 0, hop: null, hops: 0, rings: [], sent: 0, due: [], next: 2.8, side: 1, done: false});
    const go = (h, step) => { h.step = step; h.t = 0; h.x0 = h.x; h.y0 = h.y; h.r0 = h.r; h.lift0 = h.lift; };
    /* On to another place along a bent line. The line and the place are to be seen for `wait` seconds before it stirs. */
    function hop(h, x, y, wait, long, bend = .22) { const mx = (h.x + x) / 2 - (y - h.y) * bend * h.side, my = (h.y + y) / 2 + (x - h.x) * bend * h.side; h.hop = {t: 0, wait, long, x0: h.x, y0: h.y, mx: clamp(mx, 34, 146), my: clamp(my, 74, 206), x, y}; h.hops++; }
    const onWay = (p, k) => { const e = ease(k), q = 1 - e; return [q * q * p.x0 + 2 * q * e * p.mx + e * e * p.x, q * q * p.y0 + 2 * q * e * p.my + e * e * p.y]; };
    function travel(api, s, h, dt) {
        const p = h.hop; if (!p) return; p.t += dt; const k = clamp((p.t - p.wait) / p.long); if (k > 0) [h.x, h.y] = onWay(p, k); if (k >= 1) { h.hop = null; return; }
        const pts = []; for (let i = 0; i <= 16; i++) pts.push(onWay(p, k + (1 - k) * i / 16)); s.areas.push({kind: 'ink', way: true, pts, r: h.r, at: max(.01, p.wait - p.t), end: p.wait + p.long - p.t, x: p.x, y: p.y});
    }
    const STOPS = [[-42, 104], [44, 128], [-40, 170], [34, 106], [40, 170], [-44, 122]];
    const KINDS = 17;
    /* Pieces of the worlds, from all sides at once but for two gaps. Small marks at the edge say where each comes in. */
    function shower(api, h, n, speed) {
        const off = api.random() * TAU, hole = floor(api.random() * n), warn = WARN[api.level]; for (let i = 0; i < n; i++) { if (i === hole || i === (hole + 1) % n || i === (hole + (n >> 1)) % n) continue; const a = off + i / n * TAU, c = cos(a), q = sin(a), k = min(c > 0 ? (W + 4 - h.x) / c : c < 0 ? (-4 - h.x) / c : 1e9, q > 0 ? (H - 1 - h.y) / q : q < 0 ? (TOP - 4 - h.y) / q : 1e9); h.due.push({x: h.x + c * k, y: h.y + q * k, at: warn, speed: speed * (.9 + .2 * api.random()), kind: floor(api.random() * KINDS)}); }
    }
    /* A chain of them, all from one place: from behind the ship, so that it has to make way. */
    function stream(api, h, n) { const {ship} = api.g, a = atan2(ship.y - h.y, ship.x - h.x), c = cos(a), q = sin(a), k = min(c > 0 ? (W + 4 - h.x) / c : c < 0 ? (-4 - h.x) / c : 1e9, q > 0 ? (H - 1 - h.y) / q : q < 0 ? (TOP - 4 - h.y) / q : 1e9); for (let i = 0; i < n; i++) h.due.push({x: h.x + c * k, y: h.y + q * k, at: WARN[api.level] + .2 + i * .2, speed: 58, kind: (h.hops + i) % KINDS}); }
    function falls(api, s, h, dt) {
        for (const o of h.due) { o.at -= dt; const a = atan2(h.y - o.y, h.x - o.x); if (o.at > 0) s.lines.push({x: o.x, y: o.y, a, at: o.at, l: 22, rim: true}); else { const b = spit(api, o.x, o.y, a, o.speed, PIECE, 4.5); if (b) b.u = o.kind; } } h.due = h.due.filter(o => o.at > 0);
        for (const b of api.g.bullets) if (b.on && b.hue === PIECE) { const dx = h.x - b.x, dy = h.y - b.y, d = hypot(dx, dy), near = clamp((h.r * 2.4 - d) / (h.r * 1.4)); if (d < h.r + 2) { b.on = false; h.feed = min(1, h.feed + .04); continue; } b.a = atan2(dy, dx); const v = b.speed * (1 + 1.1 * near); b.vx = cos(b.a) * v; b.vy = sin(b.a) * v; b.t = min(b.t, 5); b.long = 5 * near; b.size = 4.5 - 1.5 * near; b.v = near; }
    }
    /* Ship, items and shots. Whoever wants out always gets out. */
    function draws(api, h, dt) {
        const {ship} = api.g, power = PULL[api.level] * h.pull; if (power > 0 && ship.dead <= 0) { const dx = h.x - ship.x, dy = h.y - ship.y, d = hypot(dx, dy) || 1, v = power * clamp(1.35 - d / 150, .12) * dt; if (d > h.r * .5) { ship.x = clamp(ship.x + dx / d * v, 9, 171); ship.y = clamp(ship.y + dy / d * v, api.g.roof, 246); } }
        for (const o of api.g.items) if (o.on) { const dx = h.x - o.x, dy = h.y - o.y, d = hypot(dx, dy) || 1; if (d < h.r) o.on = false; else if (h.pull > 0) { o.x += dx / d * 14 * dt; o.y += dy / d * 10 * dt; } }
        for (const o of api.g.shots) if (o.on) { const dx = h.x - o.x, dy = h.y - o.y, d = hypot(dx, dy) || 1, f = h.pull * 26000 / max(900, d * d) * (h.r / BIG) * 8 * dt; if (d < h.r * 4.5) { const v = hypot(o.vx, o.vy); o.vx += dx / d * f; o.vy += dy / d * f; const k = v / (hypot(o.vx, o.vy) || 1); o.vx *= k; o.vy *= k; } }
    }
    const eased = (from, to, k) => from + (to - from) * ease(k);
    function hole(api, s, dt) {
        const h = s.hole, {g} = api, {ship} = g; s.age += dt; s.since += dt; s.areas.length = 0; s.lines.length = 0; s.aim = null; s.eyeAt = null; s.floor = s.lid = s.twice = s.aside = 0; h.t += dt; h.turn += dt * .18; /* evenly, however much is shot into it: the joints of its bright rows would flicker */ h.feed = max(0, h.feed - dt * .45); const warn = WARN[api.level], rate = 1 + .25 * h.feed, w = h.wave; g.safety = h.step === 'still' || h.step === 'shut' || h.step === 'calm';
        if (h.step === 'still') { if (h.t >= STEPS.still) { go(h, 'fall'); call(s, 'fall', 2.2); } }
        else if (h.step === 'fall') { const k = h.t / STEPS.fall; h.x = eased(h.x0, START.x, k); h.y = eased(h.y0, START.y, k); h.r = 5 * ease(k / .3) + (BIG - 5) * ease((k - .3) / .7); h.lift = eased(PI / 2, .3, (k - .35) / .65); h.roll = -.2 * ease((k - .4) / .6); h.pull = ease((k - .3) / .7); s.areas.push({kind: 'disc', x: START.x, y: START.y, r: BIG, at: max(.01, STEPS.fall - h.t - .3), end: 9}); if (k >= 1) { go(h, 'cross'); h.side = ship.x > 90 ? -1 : 1; } }
        else if (h.step === 'cross') { // it crosses
            h.spent += dt * rate; const fast = by(api, 3.3, 2.8, 2.5, 2.4); if (!h.hop) { if (h.spent >= WAVE[0]) { h.due.length = 0; h.spent = 0; h.wave = 1; hop(h, MID.x, MID.y, warn, fast); go(h, 'middle'); } else { const [x, y] = STOPS[h.hops % STOPS.length]; hop(h, 90 + x * h.side, y, warn, fast); call(s, 'heave', warn); } }
            h.roll += (.24 * h.side * (h.hops & 1 ? -1 : 1) - h.roll) * min(1, dt * .8); if ((h.next -= dt) <= 0 && h.spent < WAVE[0] - .5) { shower(api, h, by(api, 9, 11, 14, 15), by(api, 52, 50, 52, 56)); h.next = by(api, 2.6, 2.1, 1.7, 1.65); if (h.spent > WAVE[0] * .45 && ++h.showers % 2) { stream(api, h, by(api, 5, 7, 9, 11)); h.next += .8; } }
        } else if (h.step === 'middle') { h.lift = eased(h.lift0, .92, h.t / (warn + 2)); if (!h.hop) { go(h, 'rings'); h.a = atan2(ship.y - h.y, ship.x - h.x); h.side = h.a > 0 && h.a < DOWN ? -1 : 1; h.side = api.random() < .5 ? 1 : -1; h.next = 0; } }
        else if (h.step === 'rings') { // it stands; its rings fall into it, and the way through them goes round it
            h.spent += dt * rate; h.next -= dt; const v = by(api, 36, 42, 48, 53), gap = by(api, .34, .29, .25, .22), every = by(api, 2.5, 2.1, 1.8, 1.55), on = by(api, .5, .56, .62, .66); if (h.next <= 0 && h.spent < WAVE[1]) { h.rings.push({r: 196, a: h.a, turn: -.3 * h.side}); if (!h.back && h.spent > WAVE[1] * .5) { h.back = true; h.side = -h.side; } h.a += h.side * on; h.next = every; call(s, 'ring', min(2.6, 70 / v + .8)); }
            for (const q of h.rings) q.r -= v * dt; h.rings = h.rings.filter(q => q.r > h.r - 2); h.rings.forEach((q, i) => { const all = {x: h.x, y: h.y, r: q.r, a: q.a, turn: q.turn, g: gap, v: -v}; s.areas.push({kind: 'arc', ...all, at: 0, end: 9, hot: 'arc', order: i}); if (q.r > 100) s.areas.push({kind: 'gate', ...all, at: 1, end: 9, order: i && h.rings[i - 1].r > 100 ? 1 : 0}); }); if (h.spent >= WAVE[1] && !h.rings.length) { h.spent = 0; h.wave = 2; go(h, 'hunt'); h.next = 1; }
        } else if (h.step === 'hunt') { // it shrinks and hurries after the ship
            h.spent += dt * rate; const k = clamp(h.spent / WAVE[2]); h.r += (mix(BIG, 21, k) - h.r) * min(1, dt * 1.5); h.lift += (.3 - h.lift) * min(1, dt * 1.4); h.roll += (.3 * sin(h.t * .8) - h.roll) * min(1, dt);
            if (!h.hop && h.t > .6) { /* a breath after the last ring: both at once would flicker */ if (h.spent >= WAVE[2]) { go(h, 'grab'); call(s, 'grab', 1.5); } else { const a = atan2(ship.y - h.y, ship.x - h.x), d = min(150, hypot(ship.x - h.x, ship.y - h.y) + 12); h.side = -h.side; hop(h, clamp(h.x + cos(a) * d, 26, 154), clamp(h.y + sin(a) * d, 70, 222), warn, by(api, 1.7, 1.4, 1.2, 1.2) * (h.spent > WAVE[2] * .6 ? .9 : 1), h.spent > WAVE[2] * .6 ? .32 : .1); call(s, 'heave', warn); } }
            if (api.level && (h.next -= dt) <= 0 && h.spent < WAVE[2] - 1) { shower(api, h, by(api, 0, 6, 7, 7), 46); h.next = by(api, 9, 3.4, 2.9, 2.5); }
        } else if (h.step === 'grab') { // it reaches for the ship once more, and stops just short of it
            const d = hypot(ship.x - h.x, ship.y - h.y) || 1, k = h.t / 2.2, room = h.r + 24, v = 34 * sin(PI * clamp(k)); h.pull = max(0, 1 - max(0, k - .7) / .3); if (d > room) { h.x += (ship.x - h.x) / d * min(v * dt, d - room); h.y += (ship.y - h.y) / d * min(v * dt, d - room); } h.feed = max(h.feed, k * .8); if (k >= 1) { api.clear(); go(h, 'shut'); call(s, 'shut', STEPS.shut); }
        } else if (h.step === 'shut') { const k = h.t / STEPS.shut; h.pull = 0; h.due.length = 0; h.r = h.r0 * (1 - ease(k)); h.lift = eased(h.lift0, PI / 2, k); h.roll *= 1 - min(1, dt * 2); ship.safe = max(ship.safe, .5); h.x = eased(h.x0, LAST.x, k); h.y = eased(h.y0, LAST.y, k); if (k >= 1) { h.r = 0; go(h, 'calm'); } }
        else { h.x = LAST.x; h.y = LAST.y; h.r = 0; h.pull = 0; ship.safe = max(ship.safe, .5); if (h.t >= STEPS.calm && !h.done) { h.done = true; s.bare = true; s.x = h.x; s.y = h.y; api.endPhase(); return; } }
        if (h.pull > 0) draws(api, h, dt); travel(api, s, h, dt); falls(api, s, h, dt); s.x = h.x; s.y = h.y;
        if (h.step !== 'still' && h.r > 6 && h.step !== 'shut' && h.step !== 'calm') { s.areas.push({kind: 'disc', x: h.x, y: h.y, r: h.r, at: 0, end: 9, hot: 'hole'}); if (ship.dead <= 0) for (const o of s.areas) if (o.at <= 0 && o.hot && F.gap(o, ship.x, ship.y) < ORB - 1) { s.why = o.hot; api.struck(); break; } }
    }

    /* ---------- The pilot ---------- It knows what is announced and no more. How far a place is from what will hurt, `ahead` seconds from now. */
    function room(s, api, x, y, ahead) {
        let d = 99; if (s.hole) { const h = s.hole, p = h.hop; let [u, v] = [h.x, h.y]; if (p && p.t + ahead > p.wait) [u, v] = onWay(p, clamp((p.t + ahead - p.wait) / p.long)); if (h.r > 6 || h.step === 'fall') d = min(d, hypot(x - u, y - v) - max(h.r, h.step === 'fall' ? BIG : 0)); for (const o of s.areas) if (o.kind === 'arc') d = min(d, F.gap({...o, r: o.r + o.v * ahead}, x, y)); return d; }
        const o = s.eye.act; if (o?.plan) { const lead = WARN[api.level] + .3, p = pose(o.plan, o.t - lead + ahead); for (const k of [14, 9, 4, 0]) if (shape.holds(p, x, y, k)) d = min(d, k - 4); } else if (s.floor < .02) d = min(d, hypot(x - s.x, y - s.y) - 44);
        for (const q of s.areas) if (q.kind === 'beam' && q.at < ahead + .1 && q.end > ahead - .1) d = min(d, F.gap(q, x, y)); else if (q.kind === 'arc') d = min(d, F.gap({...q, r: q.r + q.v * ahead}, x, y)); else if (q.kind === 'gate' && !s.hole) d = min(d, F.gap(q, x, y) < 0 && ahead > 1 ? 2 : 99); return d;
    }
    const AHEAD = [0, .15, .35, .6, .9, 1.2, 1.6];
    function shelter(g) {
        const s = g.boss.wake, {ship} = g, api = {level: g.level}; if (!s) return null; let best = 1e9, bx = ship.x, by_ = ship.y; const top = max(g.roof, s.hole ? 60 : 160), middle = s.hole ? 205 : 214;
        for (let y = top + 2; y <= 244; y += 9) for (let x = 11; x <= 169; x += 8) { const way = hypot(x - ship.x, y - ship.y); let cost = way * .12 + abs(x - 90) * .05 + abs(y - middle) * .04; for (const t of AHEAD) { if (t < way / 120 - .2) { const k = t / (way / 120), d = room(s, api, ship.x + (x - ship.x) * k, ship.y + (y - ship.y) * k, t); if (d < 5) cost += 70 / (.35 + t); continue; } const d = room(s, api, x, y, t); if (d < 5) cost += 80 / (.35 + t); else if (d < 14) cost += (14 - d) * 1.6; } if (s.den && s.den.x === x && s.den.y === y) cost -= 5; if (cost < best) { best = cost; bx = x; by_ = y; } }
        (s.den ||= {}).x = bx; s.den.y = by_; // of two that are equally good it keeps to the one it chose, instead of trembling between them
        return {worth: 420, x: bx, y: by_};
    }
    function dangers(g, danger) {
        const s = g.boss.wake; if (!s) return; if (s.hole) { const h = s.hole, p = h.hop; if (h.r > 6 && h.step !== 'shut' && h.step !== 'calm') { danger(h.x, h.y, 0, 0, h.r * .92, h.r * .92, 900); if (p && p.wait - p.t < 1) for (let t = .1; t < 1.4; t += .15) { const k = clamp((p.t + t - p.wait) / p.long); if (k > 0) { const [x, y] = onWay(p, k); danger(x, y, 0, 0, h.r * .92, h.r * .92, 900); } } } }
        else if (s.floor < .02) { const o = s.eye.act; if (o?.plan) { const lead = WARN[g.level] + .3; for (let t = 0; t < .9; t += .06) { const u = o.t - lead + t, q = pose(o.plan, max(u, -.3)); if (q.y > 110) for (const [a, b] of [[0, 0], [-.55, 0], [.55, 0]]) { const r = shape.reach(q); danger(q.x + a * r.x, q.y + b, 0, 0, r.x * .42, r.y * (a ? .6 : .85), 900); } } } else danger(s.x, s.y, 0, 0, 40, 28, 900); }
        for (const o of s.areas) if (o.kind === 'beam' && o.at < .9) for (let q = 40; q < 230; q += 9) { const x = o.x + cos(o.a) * q, y = o.y + sin(o.a) * q; if (y > 140 && y < 262) danger(x, y, 0, 0, o.w, o.w, 900); }
            else if (o.kind === 'arc') { const span = o.turn * o.v / 110, most = o.v < 0 ? TAU : 3; for (let a = o.v < 0 ? 0 : .1; a < most; a += 7 / o.r) { const x = o.x + cos(a) * o.r, y = o.y + sin(a) * o.r; if (y > 26 && y < H + 20 && x > -14 && x < W + 14 && F.gap(o, x, y) < 0) danger(x, y, cos(a) * o.v - sin(a) * o.r * span, sin(a) * o.v + cos(a) * o.r * span, 4, 4, 900); } }
    }

    function after(one, look) {
        const heart = {id: 'heart', x: 0, y: 0, w: 70, h: 70, weak: true}, idle = [{id: 'void', tell: 1, length: 1e6, rest: 1, step() {}}], WEAR = [.74, .985, 1.235, 1.82], last = b => b.phase > 0;
        const mark = (g, n) => { g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0, wall: n}; };
        return {
            ...one, hush: true, forms: true, acts: ACTS, phases: [...one.phases, {hp: 420, parts: [heart], attacks: idle}, {hp: 100, parts: [heart], attacks: idle}], resume: n => n === true ? 0 : min(2, n),
            start(api, phase) {
                const {boss: b, g} = api; if (!b.phase) { one.start(api, phase); return; } if (!b.wake) { one.start(api, phase); b.wake.x = HOME.x; b.wake.y = HOME.y; } const s = b.wake, n = b.phase; mark(g, n);
                Object.assign(s, {acts: [], later: null, second: null, hit: null, scrawl: null, lamp: null, wave: null, trail: [], pits: [], night: 0, flow: 0, burn: 0, embers: 0, torn: 0, since: 0, twice: 0, lid: 0, floor: 0, aside: 0, give: 0, why: ''}); s.areas.length = s.lines.length = 0;
                if (n === 1) { s.eye = freshEye(); s.body = still(s.x, s.y); s.fresh = b.entering > 0; if (!s.fresh) s.eye.rest = 2.6; } else { s.hole = freshHole(s.x, s.y); s.body ||= still(s.x, s.y); if (api.half === 3) { Object.assign(s.hole, {step: 'calm', x: LAST.x, y: LAST.y}); } }
            },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.wake; if (!b.phase) { one.steer(api, phase, out, dt); return; } if (b.entering > 0) { s.age += dt; out.x = s.x; out.y = s.y; s.x = HOME.x; s.y = HOME.y; s.body = still(s.x, s.y); return; }
                const was = api.g.ship.dead; (b.phase === 1 ? eye : hole)(api, s, dt); if (b.dying) return; s.wild = b.phase === 1 ? 1 - b.hp / b.maxHp : 1; out.x = s.x; out.y = s.y;
                /* What has hit stays to be seen for a moment. */ const {ship} = api.g, struck = ship.dead > 0 ? 2 : ship.safe > 1.2 ? 1 : 0; if (struck > s.struck && was <= 0) s.hit = {for: .9, x: ship.x, y: ship.y}; s.struck = struck; if (s.hit && (s.hit.for -= dt) <= 0) s.hit = null;
            },
            roof: (b, high) => b.phase === 2 && b.wake?.hole && /cross|middle|rings|hunt|grab/.test(b.wake.hole.step) ? 44 : high,
            shot(api, shot) {
                const b = api.boss, s = b.wake; if (!last(b)) return one.shot(api, shot); if (b.entering > 0) return false;
                if (b.phase === 1) { if (s.floor > .02 ? hypot(shot.x - MIDDLE.x, shot.y - MIDDLE.y) > 26 : !shape.holds(s.body, shot.x, shot.y)) return false; b.hp -= max(0, min(b.hp - b.maxHp * least(s.eye), api.counts((shot.weight || 1) * WEAR[api.level]))); api.gain(10 * api.g.multiplier); s.touched = {x: shot.x, y: shot.y, age: s.age}; api.emit('hit', shot.x, shot.y, 1, 'boss'); return true; }
                const h = s.hole; if (h.r < 4 || hypot(shot.x - h.x, shot.y - h.y) > h.r * 1.9) return false; // its ring swallows them: a stream of white over it would flicker
                h.feed = min(1, h.feed + .13 * min(1.5, shot.weight || 1)); s.gulps = (s.gulps || 0) + 1; api.gain(10 * api.g.multiplier); return true; // light goes in, nothing comes out
            },
            goal(g) { const b = g.boss; return !last(b) ? one.goal(g) : b.wake && b.entering <= 0 ? shelter(g) : null; }, dangers(g, danger) { if (last(g.boss)) dangers(g, danger); else one.dangers(g, danger); },
            targets(g, consider) { const b = g.boss; if (!last(b)) one.targets(g, consider); else if (b.entering <= 0) consider(b.wake.x, b.wake.y, 0, 60, -1); },
            cue: b => b.phase === 2 && !b.dying ? 'x2e' : one.cue(b),
            draw(ctx, b, t, calm) { if (!last(b) || !look) one.draw(ctx, b, t, calm); else look.draw(ctx, b, t, calm, one); }, over(ctx, b, t, calm) { if (last(b) && !b.dying) look?.over(ctx, b, t, calm); else one.over(ctx, b, t, calm); },
            top(ctx, b) { if (last(b) && look) look.top(ctx, b); else one.top(ctx, b); }, eye: () => look?.eye() || one.eye(), shard(ctx, q, b) { if (last(b)) look?.shard(ctx, q, b); else one.shard(ctx, q, b); },
            bar(ctx, b, color, t, calm) { return one.bar(ctx, b.phase === 2 ? {...b, hp: 0} : b, color, b.phase === 2 && !calm ? t * 3 : t, calm); }
        };
    }
    return {after, MOODS, ACTS, least, WARN, PULL, BALL, PIECE, HOME, START, LAST, STEPS, WAVE, BIG, A, B, shape, still, plan, pose, survives, onWay, room, shelter};
});

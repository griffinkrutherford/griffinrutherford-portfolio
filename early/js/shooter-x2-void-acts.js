/*
 * What Void does. Rules only; its body is in shooter-x2-void.js, the pictures of all this in shooter-x2-void-look.js.
 * Everything that can hurt is an AREA, and it is one from the moment it is announced: `at` seconds from now it hurts, `end` seconds from
 * now it is over. The rules hurt inside the areas whose time has come, the picture draws the outline of the others, and the pilot reads
 * the same list. So what is marked is what hits, and nothing hits that was not marked. Shots are announced by the line they will fly.
 *   disc {x, y, r}   box {x, y, x1, y1}   beam {x, y, a, b, w}: from a to b, w is half its width   way, ink {pts, r}: along a path   half {side, x}
 *   out {x, y, r}: all but the disc   gate {x, y, r, a, turn, g}: all round x, y that is farther than r, but for a lane that bends   arc: the same, only where r is
 * Each act has one skin, always the same. warn() is how long it is announced: longer when it comes for the first time, or beside another one.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2VoidActs = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, min, max, floor, hypot, atan2, sqrt, PI} = Math, DOWN = PI / 2, TAU = PI * 2, W = 180, H = 270, TOP = 28, LOW = 156, FLOOR = 252;
    const HOME = {x: 90, y: 90}, WARN = [1.4, 1.1, .9, .7], FIRST = .4, BESIDE = .3, SHOT = 21, SHARD = 23, FACE = 24, AIM = .6; // SHOT and so on: what a shot looks like (b.hue)
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, ease = v => (v = clamp(v)) * v * (3 - 2 * v), by = (api, ...four) => four[api.level], turnOf = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

    /* ---------- Areas ---------- */
    const far = (px, py, x, y, a) => { const dx = px - x, dy = py - y, along = dx * cos(a) + dy * sin(a); return along < 0 ? hypot(dx, dy) : abs(dy * cos(a) - dx * sin(a)); };
    const NEAR = 42, SPAN = 110, SLIM = 13, ARC = 3; // a gate begins at the skin; its lane has turned by `turn` when it is SPAN farther out, and is nowhere narrower than SLIM to each side
    const laneAt = (o, d) => o.a + o.turn * (d - NEAR) / SPAN, laneWide = (o, d) => max(SLIM, o.g * d);
    /* How far a point is from an area; 0 or less is inside. */
    function gap(o, px, py) {
        if (o.kind === 'disc') return hypot(px - o.x, py - o.y) - o.r;
        if (o.kind === 'box') return max(o.x - px, px - o.x1, o.y - py, py - o.y1);
        if (o.kind === 'half') return o.side > 0 ? o.x - px : px - o.x;
        if (o.kind === 'out') { let d = 0; for (const [x, y] of o.pts || [[o.x, o.y]]) d = max(d, hypot(px - x, py - y)); return o.r - d; }
        if (o.kind === 'gate' || o.kind === 'arc') { const d = hypot(px - o.x, py - o.y), lane = laneWide(o, d) - abs(turnOf(laneAt(o, d), atan2(py - o.y, px - o.x))) * d; return o.kind === 'arc' ? max(abs(d - o.r) - ARC, lane) : max(o.r - ARC - d, lane); }
        if (o.kind === 'ink') { let d = 999; for (let i = 0; i < o.pts.length; i++) { const [x, y] = o.pts[i], [u, v] = o.pts[max(0, i - 1)], q = u - x, w = v - y, l = q * q + w * w, k = l && l < 400 ? clamp(((px - x) * q + (py - y) * w) / l) : 0; d = min(d, hypot(px - x - q * k, py - y - w * k)); } return d - o.r; } // the line between its points, too
        if (o.kind === 'way') { let d = 999; for (let i = 0; i < o.pts.length; i++) d = min(d, hypot(px - o.pts[i][0], py - o.pts[i][1])); return d - o.r; }
        const at = atan2(py - o.y, px - o.x), span = turnOf(o.a, o.b), into = turnOf(o.a, at); if (span && into * span > 0 && abs(into) < abs(span)) return -1; return min(far(px, py, o.x, o.y, o.a), far(px, py, o.x, o.y, o.b)) - o.w;
    }

    const line = (a, b) => Array.from({length: 13}, (_, k) => [a.x + (b.x - a.x) * k / 12, a.y + (b.y - a.y) * k / 12]);

    /* ---------- Shots ---------- */
    function fire(api, x, y, a, speed, hue, size = 1) { const b = api.raw(x, y); if (!b) return null; b.a = a; b.speed = speed * api.mode.speed; b.vx = cos(a) * b.speed; b.vy = sin(a) * b.speed; b.hue = hue; b.size = size; return b; }
    const rim = (s, a, more = 0) => [s.x + cos(a) * (s.r + more), s.y + sin(a) * (s.r + more)];
    /* Mouths open where shots will come out, one after the other, and shoot in the same order. o.mouths: {a, t, wait, n, wide, speed}. */
    const mouth = (o, a, wait, n = 3, wide = .1, speed = 58) => (o.mouths ||= []).push({a, t: 0, wait, n, wide, speed, shot: 0});
    function mouths(api, s, o, dt) {
        if (!o.mouths) return; for (const m of o.mouths) { m.t += dt; if (m.t < m.wait) continue; if (m.shot < m.n && m.t >= m.wait + m.shot * .1) { const [x, y] = rim(s, m.a, -3), row = m.shot++; fire(api, x, y, m.a + (row & 1 ? 1 : -1) * (row ? m.wide * .5 : 0), m.speed, SHOT, row ? 1 : 2); } }
        o.mouths = o.mouths.filter(m => m.t < m.wait + m.n * .1 + .25);
    }
    /* Beside most of what it does a few mouths go on. */
    const murmur = (api, s, o, dt, period, n = 1) => { if (o.t < o.length - 1 && api.every(o.t, dt, period)) for (let i = 0; i < n; i++) mouth(o, DOWN + (api.random() - .5) * 2.2, o.warn + i * .12, 3, .16, 50); };

    /* For the ears (shooter-ears.js): a warning has just come into sight, and it hurts in so many seconds. Nothing here reads it. */
    const call = (s, id, seconds) => { s.calls.push({id, seconds, n: s.called++}); if (s.calls.length > 8) s.calls.shift(); };

    /* ---------- What it does ---------- step(api, s, o, dt): o.t is the time since it was announced, o.warn how long that takes. */
    const ACTS = {
        spray: {skin: 'crowd', length: 7.5, light: true, step(api, s, o, dt) {
            const every = o.warn + .35; if (o.t < o.length - o.warn - .4 && (o.t <= dt || api.every(o.t, dt, every))) { // a row of open mouths with holes in it
                const n = s.acts.length > 1 ? by(api, 5, 6, 6, 7) : by(api, 7, 9, 11, 13), hole = floor(api.random() * (n - 2)), way = api.random() < .5; call(s, 'spray', o.warn); for (let i = 0; i < n; i++) { const k = way ? i : n - 1 - i; if (k === hole || k === hole + 1) continue; mouth(o, .12 + (k + .5) / n * (PI - .24), o.warn + i * .045, by(api, 2, 3, 3, 4), .09, 60); }
            }
        }},
        laser: {skin: 'holes', length: 9.4, still: true, step(api, s, o, dt) {
            const {ship} = api.g, wait = AIM + o.warn, round_ = wait + 1.7, t = o.t % round_, x = s.x, y = s.y + 5, sweep = by(api, 0, .34, .46, .58), hold = by(api, .6, 1, 1.05, 1.1); if (o.t > o.length - 1.2 && t < dt * 1.5) o.t = o.length;
            if (t < dt * 1.5) { o.way = ship.x > 90 ? -1 : 1; call(s, 'laser', wait); } const aim = atan2(ship.y - y, ship.x - x); if (t < AIM) o.a = (o.a ?? aim) + turnOf(o.a ?? aim, aim) * min(1, dt * 9);
            s.eyeAt = o.a; o.load = ease(t / wait) * (1 - ease((t - wait - hold) / .3)); const b = o.a + o.way * sweep; if (t < AIM) { s.aim = {x, y, a: o.a}; return; } // first it only looks for the ship. It sweeps toward the wall that is nearer; the way out is behind it
            if (t < wait) s.areas.push({kind: 'beam', x, y, a: o.a, b, w: 5, at: wait - t, end: wait - t + hold, of: o.warn}); else if (t < wait + hold) { const k = (t - wait) / hold, now = o.a + o.way * sweep * k; s.areas.push({kind: 'beam', x, y, a: now, b: now, w: 5, at: 0, end: hold * (1 - k), hot: 'beam'}); if (sweep) s.areas.push({kind: 'beam', x, y, a: now, b, w: 5, at: .01, end: hold * (1 - k), of: o.warn, rest: true}); }
        }},
        bounce: {skin: 'press', length: 20, moves: true, step(api, s, o, dt) {
            const R = 29, v = by(api, 105, 128, 146, 162), x0 = R + 1, x1 = W - R - 1, y0 = TOP + R, y1 = FLOOR - R, many = by(api, 4, 5, 6, 7);
            const next = (x, y, vx, vy) => { const tx = vx > 0 ? (x1 - x) / vx : (x0 - x) / vx, ty = vy > 0 ? (y1 - y) / vy : (y0 - y) / vy, t = min(tx, ty); return {x: x + vx * t, y: y + vy * t, vx: tx <= ty ? -vx : vx, vy: ty <= tx ? -vy : vy, t}; };
            if (!o.v) { const a = DOWN + (api.random() < .5 ? -1 : 1) * (.62 + api.random() * .3); o.v = [cos(a) * v, sin(a) * v]; o.n = 0; o.p = [s.x, s.y]; o.spin = 0; call(s, 'bounce', o.warn); }
            s.goR = R; const wait = max(0, o.warn - o.t); o.lean = atan2(o.v[1], o.v[0]);
            if (wait) { s.squash = -.3 * ease(o.t / o.warn); s.lean = o.lean; o.p = [s.x, s.y]; }
            else if (o.n < many) { let left = dt; while (left > 0) { const h = next(o.p[0], o.p[1], ...o.v); if (h.t > left) { o.p[0] += o.v[0] * left; o.p[1] += o.v[1] * left; break; } left -= h.t; o.p = [h.x, h.y]; s.flat = {x: h.vx !== o.v[0] ? Math.sign(o.v[0]) : 0, y: h.vy !== o.v[1] ? Math.sign(o.v[1]) : 0, k: 1}; s.lean = h.vx !== o.v[0] ? 0 : DOWN; s.squash = -.36; s.bend = 0; o.v = [h.vx, h.vy]; o.n++; o.spin = 1; api.emit('thud', h.x, h.y); if (o.n >= many) { o.home = [h.x, h.y]; o.back = 0; break; } } s.x = o.p[0]; s.y = o.p[1]; }
            else { o.back += dt / 1.6; const k = ease(o.back); s.x = o.home[0] + (HOME.x - o.home[0]) * k; s.y = o.home[1] + (HOME.y - o.home[1]) * k; if (o.back >= 1) o.t = o.length; }
            o.spin = max(0, (o.spin || 0) - dt * 2); s.spin += o.spin * dt * 4 * Math.sign(o.v[0]);
            /* The next two contacts and the way there, or more when they come fast. */
            if (o.n < many) { let p = {x: o.p[0], y: o.p[1], vx: o.v[0], vy: o.v[1]}, at = wait; for (let i = 0; i < 2 || at < WARN[api.level] + .15; i++) { if (o.n + i >= many) { s.areas.push({kind: 'way', pts: line(p, HOME), r: R, at, end: at + 1.6, of: o.warn, order: i}); break; }  const h = next(p.x, p.y, p.vx, p.vy), pts = line(p, h); s.areas.push({kind: 'way', pts, r: R, at: max(.01, at), end: at + h.t, of: o.warn, order: i, mark: [h.x, h.y]}); at += h.t; p = h; } }
            else if (o.back < 1) s.areas.push({kind: 'way', pts: line(s, HOME), r: R, at: .01, end: 1, of: o.warn, order: 1});
        }},
        wave: {skin: 'wood', length: 9, still: true, step(api, s, o, dt) {
            const wait = max(1.2, o.warn + .3), hold = .75, t = o.t % (wait + hold + .35); if (t < dt * 1.5) { o.k = (o.k ?? -1) + 1; if (o.k >= 3) { o.t = o.length; return; } o.side = o.k ? (api.random() < .7 ? -o.side : o.side) : api.g.ship.x > 90 ? 1 : -1; call(s, 'wave', wait); }
            s.side = o.side; s.wave = {side: o.side, k: t / wait, front: max(0, t - wait) / hold}; const x = 90; if (t < wait) s.areas.push({kind: 'half', side: o.side, x, at: wait - t, end: wait - t + hold, of: wait}); else if (t < wait + hold) s.areas.push({kind: 'half', side: o.side, x, at: 0, end: wait + hold - t, hot: 'wave'}); else s.wave = null;
        }},
        fire: {skin: 'tiles', length: 9.5, moves: true, step(api, s, o, dt) {
            const R = 30; s.goR = 32; if (!o.pts) { const w = api.random() < .5 ? 1 : -1, low = api.random() < .5, y = low ? 214 : 186; o.way = w; const key = [[HOME.x, HOME.y], [90 - w * 54, 132], [90 - w * 52, y], [90, y + (low ? 4 : -4)], [90 + w * 52, y], [90 + w * 54, 132], [HOME.x, HOME.y]], pts = []; for (let i = 0; i < key.length - 1; i++) { const at = q => key[clamp(q, 0, key.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 8; k++) { const u = k / 8, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3); pts.push([f(0), f(1)]); } } pts.push(key.at(-1)); o.pts = pts; o.trail = []; call(s, 'fire', o.warn); }
            const going = by(api, 5.6, 4.9, 4.4, 4), k = clamp((o.t - o.warn) / going), n = (o.pts.length - 1) * k, i = min(o.pts.length - 2, floor(n)), f = n - i, p = o.pts[i], q = o.pts[i + 1]; o.burn = ease(o.t / o.warn) * (1 - ease((o.t - o.warn - going) / .8)); s.burn = o.burn;
            if (o.t < o.warn) { s.embers = o.t / o.warn; const near = min(1, dt * 2.5); s.x += (HOME.x - s.x) * near; s.y += (HOME.y - s.y) * near; } if (k > 0) { s.x = p[0] + (q[0] - p[0]) * f; s.y = p[1] + (q[1] - p[1]) * f; }
            if (k > 0 && k < 1 && api.every(o.t, dt, .11)) o.trail.push({x: s.x, y: s.y, t: 0}); for (const e of o.trail) e.t += dt; o.trail = o.trail.filter(e => e.t < 1.1); s.trail = o.trail;
            for (const e of o.trail) if (hypot(e.x - s.x, e.y - s.y) > 12) s.areas.push({kind: 'disc', x: e.x, y: e.y, r: 20 * (1 - e.t / 1.3), at: 0, end: 1.1 - e.t, hot: 'trail'}); if (k < 1) s.areas.push({kind: 'way', pts: o.pts.slice(i), r: R + 2, at: max(.01, o.warn - o.t), end: going * (1 - k), of: o.warn, order: 0, along: going * (1 - k)}); else if (o.t > o.warn + going + 1) o.t = o.length;
        }},
        glass: {skin: 'glass', length: 8.4, light: true, step(api, s, o, dt) {
            const round_ = 1 + o.warn + .9; if (o.t < o.length - round_ && (o.t <= dt || api.every(o.t, dt, round_))) { const n = by(api, 9, 13, 16, 20), off = api.random() * TAU; for (let i = 0; i < n; i++) { if (!i) call(s, 'glass', .9 + o.warn); const a = off + i / n * TAU, b = fire(api, ...rim(s, a, -6), a, 0, SHARD, 1.5); if (b) { b.n = 1; b.u = 36 + 26 * ((i * 5) % 4) / 3; b.v = o.warn; b.a = a; } } }
        }},
        faces: {skin: 'nest', length: 8.6, light: true, step(api, s, o, dt) {
            const many = by(api, 5, 7, 9, 12), between = 4.8 / many; o.sent ??= 0; if (o.sent < many && o.t > .2 + o.sent * between) { const k = o.sent++, a = [-.5, PI + .5, .25, PI - .25][k % 4], b = fire(api, ...rim(s, a, 8), a, 0, FACE, 7); call(s, 'faces', .35 + o.warn); if (b) { b.n = 1; b.u = k; b.v = o.warn; b.a = a; } }
        }},
        glitch: {skin: 'snow', length: 7.6, step(api, s, o, dt) {
            const {ship} = api.g, hold = .4, round_ = o.warn + hold + .35, t = o.t % round_; if (o.t > o.length - round_ && t < dt * 1.5) o.t = o.length;
            if (t < dt * 1.5) { const all = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const b = {x: i * 45, y: LOW - 6 + j * 32, x1: i * 45 + 45, y1: LOW + 26 + j * 32}; if (ship.x < b.x - 4 || ship.x > b.x1 + 4 || ship.y < b.y - 4 || ship.y > b.y1 + 4) all.push(b); } while (all.length > by(api, 4, 5, 6, 7)) all.splice(floor(api.random() * all.length), 1); o.tiles = all; o.k = (o.k || 0) + 1; o.jump = [clamp(90 + (api.random() - .5) * 90, 50, 130), 74 + api.random() * 30]; call(s, 'glitch', o.warn); }
            if (t < o.warn + hold) for (const b of o.tiles) s.areas.push({kind: 'box', ...b, at: max(0, o.warn - t), end: o.warn + hold - t, of: o.warn, hot: 'tile'}); s.torn = t < o.warn ? .3 * t / o.warn : 1 - (t - o.warn) / (hold + .35); if (t >= o.warn && t - dt < o.warn) { s.x = o.jump[0]; s.y = o.jump[1]; api.emit('tear', s.x, s.y); }
        }},
        /* Something is let out at the bottom of the picture, and all of it runs there. Swim against it. */
        drain: {skin: 'whirl', length: 20, step(api, s, o, dt) {
            const {ship} = api.g, hold = by(api, 2.2, 2.4, 2.5, 2.6), round_ = o.warn + hold + .6, t = o.t % round_, r = by(api, 21, 23, 24, 25), pull = by(api, 40, 52, 62, 70);
            if (t < dt * 1.5) {
                o.k = (o.k ?? -1) + 1; if (o.k >= 3) { o.t = o.length; return; } const two = o.k > by(api, 9, 1, 1, 0) && s.acts.length < 2; let x, y, n = 0;
                do { x = 36 + api.random() * 108; y = 182 + api.random() * 46; } while (n++ < 40 && hypot(x - ship.x, y - ship.y) < r + 14); o.pits = [[x, y]]; call(s, 'drain', o.warn);
                if (two) { n = 0; let u, v; do { u = 34 + api.random() * 112; v = 180 + api.random() * 50; } while (n++ < 60 && (hypot(u - x, v - y) < r * 2 + 34 || hypot(u - ship.x, v - ship.y) < r + 10)); if (n < 60) o.pits.push([u, v]); }
            }
            if (t < o.warn + hold) for (const [x, y] of o.pits) s.areas.push({kind: 'disc', x, y, r, at: max(0, o.warn - t), end: o.warn + hold - t, of: o.warn, hot: 'pit'});
            const [x, y] = o.pits[0], k = o.flow = ease((t - o.warn + .25) / .5) * (1 - ease((t - o.warn - hold + .1) / .3)); s.eyeAt = atan2(y - s.y, x - s.x); s.flow = max(ease(t / o.warn) * .5, k) * (1 - ease((t - o.warn - hold) / .5)); s.pits = o.pits; if (t >= o.warn && t - dt < o.warn) api.emit('thud', x, y);
            if (k > 0 && ship.dead <= 0) for (const [px, py] of o.pits) { const d = hypot(px - ship.x, py - ship.y) || 1, v = pull * k * clamp(1.3 - d / 140) * dt; if (d > 2) { ship.x += (px - ship.x) / d * v; ship.y = clamp(ship.y + (py - ship.y) / d * v, LOW, 246); } }
        }},
        /* Rings of a lock come off it. Each has one opening, and that turns while the ring grows: the lane bends. */
        gates: {skin: 'lock', length: 30, still: true, step(api, s, o, dt) {
            const many = by(api, 3, 4, 5, 6), every = by(api, 2.3, 2, 1.8, 1.6), v = by(api, 46, 54, 60, 65), g = by(api, .23, .2, .18, .165); o.rings ||= []; o.sent ??= 0; if (!o.sent) { o.x = s.x; o.y = s.y; o.side = api.g.ship.x > 90 ? -1 : 1; }
            if (o.sent < many && o.t >= o.sent * every) { const goes = DOWN + o.side * (.1 + api.random() * .3), turn = (api.random() < .5 ? -1 : 1) * (.2 + api.random() * .28); o.rings.push({t: 0, a: goes - turn, turn}); o.sent++; call(s, 'gates', o.warn + (66 - NEAR) / v); o.side = api.random() < .8 ? -o.side : o.side; }
            for (const q of o.rings) { q.t += dt; q.r = NEAR + v * max(0, q.t - o.warn); } o.rings = o.rings.filter(q => q.r < 190); if (o.sent >= many && !o.rings.length) { o.t = o.length; return; }
            const next = o.rings.filter(q => q.r < 150); o.rings.forEach(q => { const all = {x: o.x, y: o.y, r: q.r, a: q.a, turn: q.turn, g, v}; s.areas.push({kind: 'gate', ...all, at: max(.01, o.warn - q.t + (66 - NEAR) / v), end: 3, of: o.warn + (66 - NEAR) / v, order: max(0, next.indexOf(q))}); if (q.t > o.warn) s.areas.push({kind: 'arc', ...all, at: 0, end: 3, hot: 'arc'}); });
            if (next[0]) { const to = next[0].a + next[0].turn; o.a = (o.a ?? to) + turnOf(o.a ?? to, to) * min(1, dt * 3); s.eyeAt = o.a; }
        }},
        /* The light goes out, but for one window; it wanders, and whoever stays in it is safe. */
        lamp: {skin: 'windows', length: 10.5, step(api, s, o, dt) {
            const r = by(api, 31, 29, 27, 26), v = by(api, 24, 33, 41, 48), STEP = .1, x0 = 32, x1 = 148, y0 = 178, y1 = 226, away = o.length - .9;
            if (!o.pts) { // the whole way is known from the start
                call(s, 'lamp', o.warn);
                let x = clamp(api.g.ship.x, x0, x1), y = clamp(api.g.ship.y, y0, y1), a = x > 90 ? PI : 0, to = null, slow = 0; o.pts = [];
                for (let t = 0; t < o.length + 3; t += STEP) { o.pts.push([x, y]); if (t < o.warn + .3) continue; if (!to || hypot(to[0] - x, to[1] - y) < 14) { const w = to ? to[0] > 90 ? -1 : 1 : x > 90 ? -1 : 1; to = [90 + w * (14 + api.random() * 44), y0 + api.random() * (y1 - y0)]; } slow = min(1, slow + STEP / .8); a += clamp(turnOf(a, atan2(to[1] - y, to[0] - x)), -.3, .3); x = clamp(x + cos(a) * v * slow * STEP, x0, x1); y = clamp(y + sin(a) * v * slow * STEP, y0, y1); }
            }
            const where = t => { const n = max(0, t) / STEP, i = min(o.pts.length - 2, floor(n)), f = min(1, n - i), [p, q] = [o.pts[i], o.pts[i + 1]]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }, [x, y] = where(o.t), ahead = WARN[api.level] + .15;
            s.night = ease(o.t / o.warn) * (1 - ease((o.t - away) / .8)); s.lamp = {x, y, r, on: o.t > o.warn, next: o.t < away - .3 ? Array.from({length: 9}, (_, i) => where(o.t + (i + 1) * .22)) : []}; const [u, w] = where(o.t + 1); s.eyeAt = atan2(w - s.y, u - s.x);
            if (o.t < away) { s.areas.push({kind: 'out', x, y, r, at: max(0, o.warn - o.t), end: away - o.t, of: o.warn, hot: 'dark'}); for (let i = 1; i <= 5; i++) { const at = ahead * i / 5; if (o.t + at > away) break; const [x, y] = where(o.t + at); s.areas.push({kind: 'out', x, y, r, at: max(at, o.warn - o.t), end: 1, of: o.warn, rest: true, order: 1}); }
                const pts = [[x, y]], till = min(away, o.t + ahead); for (let t = (floor(o.t / STEP) + 1) * STEP; t < till; t += STEP) pts.push(where(t)); pts.push(where(till)); s.areas.push({kind: 'out', pts, x, y, r, at: max(ahead, o.warn - o.t), end: 1, of: o.warn, rest: true, order: 1, whole: true}); } // all that it leaves until then
        }},
        /* It crosses out where one has been, the same way and as fast. */
        scrawl: {skin: 'page', length: 9.6, step(api, s, o, dt) {
            const {ship} = api.g, late = o.warn + .45, many = by(api, 1, 2, 2, 3) - (s.acts.length > 1 && api.level > 1 ? 1 : 0), next = by(api, .8, .8, .7, .45), r = by(api, 8, 8, 9, 9), EACH = .05, far = late + (many - 1) * next; o.log ||= []; if (!o.called) { o.called = true; call(s, 'scrawl', late); } if (ship.dead <= 0 && (!o.log.length || o.t - o.log.at(-1).t >= EACH - 1e-6)) { const p = o.log.at(-1), l = p ? hypot(ship.x - p.x, ship.y - p.y) : 0; o.log.push({x: ship.x, y: ship.y, t: o.t, d: p ? p.d + l : 0}); o.from ||= {x: ship.x, y: ship.y}; if (!o.stood || hypot(ship.x - o.stood.x, ship.y - o.stood.y) > 5) o.stood = {x: ship.x, y: ship.y, t: o.t}; } while (o.log.length && o.t - o.log[0].t > far + .5) o.log.shift();
            const left = o.length - o.t, heads = []; for (let i = 0; i < many; i++) { const t = o.t - late - i * next; if (t < 0) continue; let k = o.log.findIndex(p => p.t >= t); if (k < 0) k = o.log.length - 1; if (!o.log[k] || !k && o.log[0].t > t + EACH) continue; const q = o.log[k], p = o.log[max(0, k - 1)], f = q.t > p.t ? clamp((t - p.t) / (q.t - p.t)) : 0, jump = hypot(q.x - p.x, q.y - p.y) > 20; heads.push({x: jump ? p.x : p.x + (q.x - p.x) * f, y: jump ? p.y : p.y + (q.y - p.y) * f}); }
            for (const h of heads) s.areas.push({kind: 'disc', x: h.x, y: h.y, r, at: 0, end: left, hot: 'scrawl'}); /* Only for the picture: where they wait, how long, and how soon the first of them would be where the ship is now. */
            let soon = 9; if (ship.dead <= 0) for (let i = 0; i < many; i++) for (const p of o.log) { const due = p.t + late + i * next - o.t; if (due > -EACH && hypot(p.x - ship.x, p.y - ship.y) < r + 3) { soon = min(soon, max(0, due)); break; } }
            s.scrawl = {log: o.log, now: o.t, late, next, heads, many, r, left, soon, from: o.from, ship: ship.dead > 0 ? null : {x: ship.x, y: ship.y}, still: o.stood ? o.t - o.stood.t : 0};
            let part = null, at = 0; for (const [n, p] of o.log.entries()) { const age = o.t - p.t; let due = 9; for (let i = 0; i < many; i++) if (late + i * next >= age) { due = late + i * next - age; break; } if (due > left + EACH * 2) { part = null; continue; } if (!part || abs(due - at) > .25) { if (part) part.pts.push([p.x, p.y]); part = {kind: 'ink', pts: n ? [[o.log[n - 1].x, o.log[n - 1].y]] : [], r, at: max(.01, due), end: left, of: late, order: 1}; at = due; s.areas.push(part); } part.pts.push([p.x, p.y]); part.at = min(part.at, max(.01, due)); }
            const look = heads[0] || o.log[0]; if (look) { const a = atan2(look.y - s.y, look.x - s.x); o.a = (o.a ?? a) + turnOf(o.a ?? a, a) * min(1, dt * 5); s.eyeAt = o.a; }
        }}
    };
    const ENOUGH = 14, TIRED = 18; // when it has shown so many acts, the rest of its health falls by itself, and it ends after what it is doing: nobody has to see everything twice
    const KEYS = Object.keys(ACTS), BESIDE_OF = {laser: ['spray'], wave: ['spray'], fire: [], glass: ['spray'], faces: [], glitch: ['spray'], spray: ['glass'], bounce: [], drain: ['spray'], gates: [], lamp: [], scrawl: ['glass']};
    const LATER = {drain: .55, scrawl: .5}; // these two become pairs only when it is weak

    /* What its shots do on their own: glass stops, turns, shows its line and leaves; a face looks where it will go, swells and goes. */
    function mind(api, s, dt) {
        const {g} = api, {ship} = g; s.lines.length = 0;
        for (const b of g.bullets) {
            if (!b.on || b.hue < SHARD) continue;
            if (b.hue === SHARD) {
                if (b.n === 1) { b.u *= Math.exp(-dt * 2); b.vx = cos(b.a) * b.u; b.vy = sin(b.a) * b.u; if (b.t > .9) { b.n = 2; b.vx = b.vy = 0; b.accel = 0; const spread = (floor(b.x * 7 + b.y * 3) % 5 - 2) * .13; b.mate = null; b.wobble = 0; b.speed = atan2(ship.y - b.y, ship.x - b.x) + spread; } }
                else if (b.n === 2) { b.a += turnOf(b.a, b.speed) * min(1, dt * 12); b.v -= dt; s.lines.push({x: b.x, y: b.y, a: b.speed, at: b.v, l: 46}); if (b.v <= 0) { b.n = 3; b.a = b.speed; b.u = 40; } }
                else { b.u = min(118 * api.mode.speed, b.u + 200 * dt); b.vx = cos(b.a) * b.u; b.vy = sin(b.a) * b.u; }
            } else if (b.hue === FACE) {
                if (b.n === 1) { const out = 26 * Math.exp(-b.t * 3); b.vx = cos(b.a) * out; b.vy = sin(b.a) * out; if (b.t > .35) { b.n = 2; b.vx = b.vy = 0; b.speed = atan2(ship.y - b.y, ship.x - b.x); } }
                else if (b.n === 2) { b.v -= dt; s.lines.push({x: b.x, y: b.y, a: b.speed, at: b.v, l: 300, w: 7}); b.size = 7 + (b.v < .5 ? 2 * sin((.5 - b.v) * 2 * PI) : 0); if (b.v <= 0) { b.n = 3; b.a = b.speed; b.size = 7; const v = 104 * api.mode.speed; b.vx = cos(b.a) * v; b.vy = sin(b.a) * v; } }
            }
        }
    }

    const fresh = seed => ({calls: [], called: 0, shown: 0, x: HOME.x, y: HOME.y, r: 42, goR: 42, age: 0, rest: 1.6, acts: [], bag: [], did: '', met: {}, areas: [], lines: [], seed, lead: 'crowd', before: 'crowd', grow: 1, out: 0, end: null, worlds: 0, second: null, spin: 0, squash: 0, bend: 0, lean: 0, flat: {x: 0, y: 0, k: 0}, side: 1, wave: null, burn: 0, embers: 0, trail: [], torn: 0, flow: 0, pits: [], night: 0, lamp: null, scrawl: null, eyeAt: null, load: 0, wild: 0, dim: 0, sway: 0, wasX: HOME.x, wasY: HOME.y, struck: 0, hit: null, why: '', near: {x: 0, y: 0, hue: 0}, play: {lead: 'crowd', side: 0, second: '', until: 0, health: 1, step: '', t: 0}});
    function begin(api, s, id, extra = 0) { const first = !s.met[id]; s.met[id] = true; const o = {id, t: 0, warn: WARN[api.level] + (first ? FIRST : 0) + extra, length: ACTS[id].length}; s.acts.push(o); return o; }
    /* From a bag; what is new comes alone. When it is weak, a second one may come beside. */
    function choose(api, s) {
        s.shown++; if (!s.bag.length) s.bag = [...KEYS]; let k = floor(api.random() * s.bag.length); if (s.bag[k] === s.did) k = (k + 1) % s.bag.length; const id = s.bag.splice(k, 1)[0], first = !s.met[id]; s.did = id; const beside = BESIDE_OF[id].filter(v => s.met[v]), both = !first && beside.length && s.wild > max(by(api, .8, .6, .45, .3), LATER[id] || 0);
        begin(api, s, id, both ? BESIDE : 0); s.before = s.lead; s.lead = ACTS[id].skin; s.grow = s.before === s.lead ? 1 : 0; s.later = both ? {id: beside[floor(api.random() * beside.length)], in: .4} : null;
    }
    function step(api, s, dt) {
        const {ship} = api.g; s.age += dt; s.areas.length = 0; s.goR = 42; s.eyeAt = null; s.aim = null; s.wave = null; s.burn = 0; s.embers = 0; s.trail = []; s.torn = 0; s.flow = 0; s.night = 0; s.lamp = s.scrawl = null;
        if (!s.acts.length) { s.rest -= dt; if (s.rest <= 0) choose(api, s); }
        else if (s.later && (s.later.in -= dt) <= 0) { begin(api, s, s.later.id, BESIDE); s.second = {skin: ACTS[s.later.id].skin, x: s.x > 90 ? -.8 : .8, y: .6, k: 0}; s.later = null; }
        const lead = s.acts[0]; if (lead) s.grow = min(1, s.grow + dt / lead.warn); if (s.second?.leaves) { s.second.k -= dt / .7; if (s.second.k <= 0) s.second = null; } else if (s.second) s.second.k = min(1, s.second.k + dt / 1); // it goes as it came: gone at once is a flash
        let moved = false; for (const o of s.acts) { o.t += dt; const def = ACTS[o.id]; if (def.moves) moved = true; def.step(api, s, o, dt); if (o.id === 'laser' || o.id === 'fire') murmur(api, s, o, dt, by(api, 2.6, 2, 1.5, 1.1) * (o.id === 'fire' ? 1.7 : 1)); mouths(api, s, o, dt); if (def.moves) moved = o.t > o.warn; }
        const ended = s.acts.filter(o => o.t < o.length); if (ended.length < s.acts.length) { if (!ended.length) { s.rest = by(api, 2.1, 1.7, 1.4, 1.2) - s.wild * .6; if (s.second) s.second.leaves = true; } s.acts = ended; }
        if (!moved && !s.acts.some(o => ACTS[o.id].still)) { const x = HOME.x + 9 * sin(s.sway * .28), y = HOME.y + 3 * sin(s.sway * .4), k = min(1, dt * (s.acts[0]?.id === 'bounce' || s.acts[0]?.id === 'fire' ? 0 : .7)); s.sway += dt; s.x += (x - s.x) * k; s.y += (y - s.y) * k; }
        s.r += (s.goR - s.r) * min(1, dt * 5); s.bend += (-s.squash * 210 - s.bend * 9) * dt; s.squash += s.bend * dt; s.flat.k = max(0, s.flat.k - dt * 2.2); const fast = hypot(s.x - s.wasX, s.y - s.wasY) / dt; s.wasX = s.x; s.wasY = s.y; s.dim += (max(moved ? 1 : 0, clamp(fast / 14 - .3), s.areas.some(o => o.kind === 'way') ? 1 : 0, lead && s.grow < 1 ? .6 : s.lead === 'glass' ? .5 : s.acts.length > 1 ? .4 : lead ? 0 : .35) - s.dim) * min(1, dt * (moved ? 8 : 4)); // what rushes past must be dark, or it flashes
        s.load = s.acts.reduce((v, o) => max(v, o.load || 0), 0); mind(api, s, dt);
        Object.assign(s.play, {lead: s.lead, side: s.wave ? s.side : 0, second: s.second && !s.second.leaves ? s.second.skin : '', until: lead ? max(0, lead.warn - lead.t) : 0, health: 1 - s.wild});
        /* What has hit stays to be seen for a moment. */
        const struck = ship.dead > 0 ? 2 : ship.safe > 1.2 ? 1 : 0; if (struck > s.struck) s.hit = {...(s.why && s.areas.find(o => o.hot === s.why) || {...s.near, shot: true}), for: .9, px: ship.x, py: ship.y}; s.struck = struck; if (s.hit && (s.hit.for -= dt) <= 0) s.hit = null; s.why = '';
        let near = 30; s.near.hue = 0; for (const b of api.g.bullets) if (b.on) { const d = hypot(b.x - ship.x, b.y - ship.y); if (d < near) { near = d; Object.assign(s.near, {x: b.x, y: b.y, a: b.a, hue: b.hue, size: b.size, u: b.u, n: b.n, v: b.v}); } }
        if (ship.dead <= 0) { const orb = 2; if (hypot(ship.x - s.x, ship.y - s.y) < s.r * .9 + orb) { s.why = 'body'; api.struck(); } else for (const o of s.areas) if (o.at <= 0 && gap(o, ship.x, ship.y) < orb - .5) { s.why = o.hot; api.struck(); break; } }
    }
    /* ---------- Its end ---------- It cannot decide what it is. Behind it every world passes, its faces let go, its eye goes out ring by
       ring, the picture folds into where the eye was. Then the first world is there again as if nothing had been, and somebody turns it off. steps(n): how long each part takes with n worlds. */
    const PASS = 1.1, steps = n => [['doubt', 2.2], ['worlds', n * PASS], ['out', 3], ['fold', 4.2], ['home', 2.4], ['off', 2.6], ['nothing', 3.4]], total = n => steps(n).reduce((v, [, d]) => v + d, 0), SKINS = ['press', 'holes', 'wood', 'nest', 'snow', 'glass', 'tiles', 'crowd'];
    function die(api, dt) {
        const {g, boss: b} = api, s = b.wake, n = s.worlds, e = s.end ||= {step: '', t: 0, k: 0, all: 0, gone: [], shed: 0}, {ship} = g; e.all += dt; s.age += dt; let at = e.all, now = 'nothing', long = 1;
        for (const [id, d] of steps(n)) { if (at < d || id === 'nothing') { now = id; long = d; break; } at -= d; } if (now !== e.step) { e.step = now; api.emit('end', s.x, s.y, 0, now); } e.t = at; e.k = clamp(at / long);
        if (e.all <= dt * 1.5) { s.acts = []; s.flow = s.night = 0; s.lamp = s.scrawl = null; s.areas.length = s.lines.length = 0; s.second = null; s.hit = null; s.burn = s.torn = s.load = 0; s.wave = null; s.eyeAt = s.aim = null; s.trail = []; g.safety = true; g.checkpoint = null; }
        ship.safe = 2; ship.dead = 0; ship.y += (min(ship.y, 236) - ship.y) * dt; const near = .5 * min(1, e.all / 2); s.x += (HOME.x - s.x) * near * dt; s.y += (112 - s.y) * near * dt;
        const through = now === 'doubt' ? 0 : now === 'worlds' ? e.k : 1, skin = SKINS[min(7, floor(through * 8))]; if (skin !== s.lead) { s.before = s.lead; s.lead = skin; s.grow = 0; } s.grow = min(1, s.grow + dt / 1.6);
        s.r += ((now === 'doubt' ? 42 : now === 'fold' ? 24 - 21 * ease(e.k * 1.6 - .6) : 42 - 18 * through) - s.r) * min(1, dt * (now === 'fold' ? 5 : 2)); s.squash += ((now === 'doubt' ? .08 * sin(e.t * 2.4) : 0) - s.squash) * min(1, dt * 5); s.dim += ((now === 'doubt' ? 1 : .35) - s.dim) * min(1, dt * (now === 'doubt' ? 9 : 1.2)); s.wild = .4 * (1 - through); s.flat.k = 0;
        if (now === 'worlds' && e.shed < e.k * 14) { const a = -DOWN + (e.shed * 2.4) % TAU; e.gone.push({x: s.x + cos(a) * s.r * .9, y: s.y + sin(a) * s.r * .8, a, k: e.shed++, t: 0}); } // one after the other they let go, and drift up
        for (const o of e.gone) { o.t += dt; o.x += (cos(o.a) * 16 * Math.exp(-o.t) + 5 * sin(o.t * 1.3 + o.k)) * dt; o.y += (sin(o.a) * 12 * Math.exp(-o.t) - 15 * min(1, o.t)) * dt; } e.gone = e.gone.filter(o => o.y > 10);
        s.out = now === 'out' ? ease(e.k * 1.05) : now === 'doubt' || now === 'worlds' ? 0 : 1; b.off = now === 'off' || now === 'nothing'; if (b.off) for (const list of [g.shots, g.items]) for (const q of list) q.on = false; Object.assign(s.play, {lead: s.lead, second: '', until: 0, health: 0, step: now, t: e.t}); if (b.dying >= 1) { g.outcome = 'free'; g.safety = false; b.off = false; }
    }
    /* ---------- The boss ---------- */
    /* Where nothing is announced: this is all the pilot knows of what comes, and it is all that a player is told. */
    function shelter(g) {
        const s = g.boss.wake, {ship} = g; if (s.scrawl && s.acts.length === 1) { const a = atan2((ship.y - 202) / 40, (ship.x - 90) / 70) + .4; return {worth: 420, x: 90 + 70 * cos(a), y: 202 + 40 * sin(a)}; } // in a wide round nothing is crossed twice too soon
        let best = 1e9, bx = ship.x, by_ = ship.y; const ink = s.scrawl ? s.areas.filter(o => o.kind === 'ink' && o.at < 1.1 || o.hot === 'scrawl').flatMap(o => o.pts ? o.pts.filter((_, i) => !(i & 1)).map(([x, y]) => [x, y, o.at]) : [[o.x, o.y, 0]]) : null;
        for (let y = LOW + 4; y <= 244; y += 10) for (let x = 11; x <= 169; x += 7) {
            let cost = hypot(x - ship.x, y - ship.y) * .16 + abs(x - 90) * .03 + max(0, 34 + s.r - hypot(x - s.x, y - s.y)) * 1.2;
            for (const o of s.areas) { if (o.at > 1.9 || o.whole) continue; const d = gap(o, x, y); if (d < 5) cost += 90 / (.35 + o.at); else if (d < 14) cost += (14 - d) * 2.6; }
            if (ink) { cost += max(0, abs(x - 90) - 48) * .6 + max(0, abs(y - 202) - 26) * .6; const l = hypot(x - ship.x, y - ship.y); for (let q = 8; q < min(l, 70); q += 6) { const u = ship.x + (x - ship.x) * q / l, v = ship.y + (y - ship.y) * q / l; for (const [a, b, at] of ink) if (abs(a - u) < 13 && abs(b - v) < 13 && abs(at - q / 120) < .6) { cost += 90; break; } } } // what is crossed out lies in the way, too
            for (const l of s.lines) if (l.at < 1.1) { const d = far(x, y, l.x, l.y, l.a) - (l.w || 2); if (d < 4) cost += 16; else if (d < 9) cost += 3; }
            for (const o of s.acts) if (o.mouths) for (const m of o.mouths) { const d = far(x, y, s.x, s.y, m.a); if (d < 6) cost += 9; }
            if (cost < best) { best = cost; bx = x; by_ = y; }
        }
        return {worth: 420, x: bx, y: by_};
    }
    function boss(look) {
        const heart = {id: 'heart', x: 0, y: 0, w: 70, h: 70, weak: true}, WEAR = [.74, .985, 1.235, 1.82];
        return {
            id: 'x3', name: 'Void', line: 'There was somebody in there.', w: 60, h: 60, enter: 4, trick: true, slow: true, whole: true, fills: () => true, cue: b => { const now = b.wake?.end?.step; return now === 'off' || now === 'nothing' ? 'off' : now === 'home' ? 'w1' : 'x3'; },
            move(t, phase, out) { out.x = HOME.x; out.y = HOME.y; }, phases: [{hp: 690, parts: [heart], attacks: [{id: 'void', tell: 1, length: 1e6, rest: 1, step() {}}]}],
            start(api) { const {g} = api; api.boss.wake = Object.assign(fresh(api.random()), {worlds: api.worlds.length}); api.boss.off = false; g.outcome = ''; g.safety = false; g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0}; }, shelter,
            dies: b => total(b.wake.worlds), die,
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.wake; for (const q of api.g.bullets) if (q.on && q.y < TOP - 1 && q.hue < SHARD) q.on = false; if (b.entering > 0) { s.age += dt; s.x = b.x; s.y = b.y; s.dim = 1; return; }
                if (s.shown > ENOUGH && b.phase === 0) { b.hp = max(.5, b.hp - b.maxHp / TIRED * dt); if (b.hp <= .5 && !s.acts.length) { api.endPhase(); return; } } s.wild = 1 - b.hp / b.maxHp; step(api, s, dt); out.x = s.x; out.y = s.y;
            },
            shot(api, shot) { const b = api.boss, s = b.wake; if (b.entering > 0 || hypot(shot.x - s.x, shot.y - s.y) > s.r * .85) return false; b.hp -= api.counts((shot.weight || 1) * WEAR[api.level]); api.gain(10 * api.g.multiplier); api.emit('hit', shot.x, shot.y, 1, 'boss'); if (b.hp <= 0) api.endPhase(); return true; },
            hand(g, input) { input.exact = false; }, goal(g) { return g.boss.wake && g.boss.entering <= 0 ? shelter(g) : null; },
            dangers(g, danger) {
                const s = g.boss.wake; if (!s) return; danger(s.x, s.y, 0, 0, s.r * .9, s.r * .9, 900);
                for (const o of s.areas) {
                    if (o.at > .9) continue; if (o.kind === 'disc') danger(o.x, o.y, 0, 0, o.r, o.r, 900); else if (o.kind === 'box') danger((o.x + o.x1) / 2, (o.y + o.y1) / 2, 0, 0, (o.x1 - o.x) / 2, (o.y1 - o.y) / 2, 900); else if (o.kind === 'half') danger(o.side > 0 ? 135 : 45, 200, 0, 0, 45, 60, 900);
                    else if (o.kind === 'ink') for (let i = 0; i < o.pts.length; i += 2) danger(o.pts[i][0], o.pts[i][1], 0, 0, o.r, o.r, 900);
                    else if (o.kind === 'out') { if (o.at < .4) for (let y = 150; y < 254; y += 10) for (let x = 5; x < W; x += 10) if (gap(o, x, y) < 0) danger(x, y, 0, 0, 5, 5, 900); }
                    else if (o.kind === 'gate') continue; else if (o.kind === 'arc') { const {v} = o, w = o.turn * v / SPAN; for (let a = .2; a < 2.95; a += 7 / o.r) { const x = o.x + cos(a) * o.r, y = o.y + sin(a) * o.r; if (y > 100 && x > 0 && x < W && gap(o, x, y) < 0) danger(x, y, cos(a) * v - sin(a) * o.r * w, sin(a) * v + cos(a) * o.r * w, ARC + 1, ARC + 1, 900); } }
                    else if (o.kind === 'way') { for (const [x, y] of o.pts) if (y > 110 && (!o.along || hypot(x - s.x, y - s.y) < 80)) danger(x, y, 0, 0, o.r * .8, o.r * .8, 900); }
                    else { const n = 1 + floor(abs(turnOf(o.a, o.b)) / .06); for (let i = 0; i <= n; i++) { const a = o.a + turnOf(o.a, o.b) * i / n; for (let q = 50; q < 210; q += 9) { const y = o.y + sin(a) * q; if (y > 140 && y < 262) danger(o.x + cos(a) * q, y, 0, 0, o.w, o.w, 900); } } }
                }
                for (const l of s.lines) if (l.at < .5) for (let q = 8; q < l.l * 1.6; q += 9) danger(l.x + cos(l.a) * q, l.y + sin(l.a) * q, 0, 0, l.w || 2, l.w || 2, 500);
            },
            targets(g, consider) { const b = g.boss; if (b.entering <= 0) consider(b.x, b.y, 0, 80, -1); },
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); }, over(ctx, b, t, calm) { look?.over(ctx, b, t, calm); }, top(ctx, b) { look?.top(ctx, b); }, eye: () => look?.eye() || null, shard(ctx, q, b) { look?.shard(ctx, q, b); }, bar: (ctx, b, color, t, calm) => look ? (look.bar(ctx, b, t, calm), true) : false
        };
    }
    return {ACTS, KEYS, PASS, steps, total, boss, shelter, HOME, WARN, SHOT, SHARD, FACE, LOW, FLOOR, fresh, step, gap, laneAt, laneWide, rim, clamp, ease, turnOf};
});

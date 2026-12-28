/*
 * How Void's fight is shown. One language for every danger: a thin line of dashes round the place that will be hit; the dashes run and
 * close, for the last quarter of a second the line is whole, then the attack fills exactly that place. Shape and movement say it, color only helps.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2VoidLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, min, max, floor, round, hypot, atan2, sqrt, PI} = Math, TAU = PI * 2, W = 180, H = 270, K = '#05030a', PINK = '#ff5c8c', SOFT = '#e08cb0', PALE = '#ffc4d8', BONE = '#ece0bc', STRIP = 27;
    const FLAMES = ['#b8603e', '#c0701c', '#a08a18', '#5c9a34', '#2c9484', '#3c84c4', '#7a6cd0', '#a85cb8'];

    /* ---------- Outlines ---------- p: how near it is, 0 to 1. The gaps close; at the end there are none. */
    function trace(ctx, points, p, now, t, soft) {
        const gap = now ? 0 : 1 + round(6 * (1 - p)), beat = 4 + gap, run = floor(t * 16) % beat, wide = soft ? 1 : 2, ink = now ? PALE : soft ? '#b0789a' : '#f0a0c0'; let n = 0; const at = [];
        for (let i = 1; i < points.length; i++) { const [x, y] = points[i - 1], [u, v] = points[i], l = max(1, round(hypot(u - x, v - y))); for (let k = 0; k < l; k++, n++) { const X = x + (u - x) * k / l, Y = y + (v - y) * k / l; if ((n - run + beat * 99) % beat < 4 && X >= 0 && X < W && Y > STRIP && Y < H) at.push(round(X), round(Y)); } }
        ctx.fillStyle = K; for (let i = 0; i < at.length; i += 2) ctx.fillRect(at[i] - 1, at[i + 1] - 1, wide + 2, wide + 2); // dark all round, so that it can be seen on anything
        ctx.fillStyle = ink; for (let i = 0; i < at.length; i += 2) ctx.fillRect(at[i], at[i + 1], wide, wide);
    }
    function create({clamp, smooth, worn}, F) {
        const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); }, dot = (ctx, x, y, w = 1, h = w) => ctx.fillRect(round(x), round(y), w, h);
        const cut = (size, ink) => { const c = canvas(size, size), ctx = c.getContext('2d'), m = (size - 1) / 2; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = ink(x - m, y - m); if (v) { ctx.fillStyle = v; ctx.fillRect(x, y, 1, 1); } } return c; }, put = (ctx, c, x, y) => ctx.drawImage(c, round(x - c.width / 2), round(y - c.height / 2));
        let art = null, fight = null, at = {x: 0, y: 0, size: .56, voice: .5, sway: 1, host: 0, rest: 0, idle: 0}, seen = 0, half = 0, back = null, shown = null, dotted = null;

        function make() {
            const body = window.ShooterX2Void.create(canvas, worn), glass = window.ShooterX2Glass.create(canvas), solid = (size, r, hue, light) => cut(size, (x, y) => { const d = hypot(x, y); return d < 1.3 ? '#ffffff' : d < r ? x + y < -r * .7 ? light : hue : d < r + 1.3 ? K : null; });
            const shards = [['#d0b8f4', '#8a5cd8'], ['#ecc878', '#b87c24'], ['#f0a8c4', '#c0507e']].map(([light, dark]) => Array.from({length: 24}, (_, k) => { const c = cos(k / 24 * TAU), q = sin(k / 24 * TAU), on = (x, y) => { const u = x * c + y * q, v = y * c - x * q; return u > -6 && u < 9 && v > -2.8 * (1 - max(0, u) / 9) * (u < -3 ? (u + 6) / 3 : 1) && v < 2 * (1 - max(0, u) / 9); }; return cut(23, (x, y) => { if (on(x, y)) return hypot(x, y) < 1.3 ? '#ffffff' : y * c - x * q < -.4 ? light : dark; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (on(x + a, y + b)) return K; return null; }); }));
            const mouths = [2, 3, 4, 5, 6].map(r => cut(17, (x, y) => { const d = hypot(x, y / 1.2); return d < r - 1 ? '#020103' : d < r ? '#98b8cc' : d < r + 1.2 ? '#2c4868' : null; }));
            return {body, glass, small: solid(11, 2.4, PINK, PALE), large: solid(13, 3.4, PINK, PALE), shards, mouths, soot: canvas(W, H)};
        }

        const ring = (x, y, r, from = 0, to = TAU) => Array.from({length: 25}, (_, i) => { const a = from + (to - from) * i / 24; return [x + cos(a) * r, y + sin(a) * r]; });
        /* Still hatching says that the inside is meant; where there is none it is safe. */
        function strew(ctx, o) { ctx.fillStyle = '#6a3c5c'; for (let y = STRIP + 4; y < H; y++) for (let x = 9 - y % 10; x < W; x += 10) if (F.gap(o, x, y) < -2) ctx.fillRect(x, y, 1, 1); }
        /* A path is a road of arrowheads, each as wide as what will come, with nothing round at either end; it may lead back to where it begins. Where it will strike stand four corners. */
        function chevrons(ctx, o, p, now, t, soft) {
            const P = o.pts, r = o.r; let gone = 14;
            for (let i = 1; i < P.length; i++) {
                const [x, y] = P[i - 1], [u, v] = P[i], l = hypot(u - x, v - y); if (!l) continue; const c = (u - x) / l, q = (v - y) / l;
                for (let k = 0; k < l; k++) if (++gone >= 24) { gone = 0; const X = x + c * k, Y = y + q * k, wing = n => [X - c * 9 - q * r * n, Y - q * 9 + c * r * n]; trace(ctx, [wing(1), [X + c * 7, Y + q * 7], wing(-1)], .6 + .4 * p, now, 0, soft); }
            }
            if (o.mark) { const [x, y] = o.mark, z = r - 1; ctx.fillStyle = 'rgba(2,1,6,.5)'; ctx.fillRect(round(x - z), round(y - z), z * 2, z * 2); for (const a of [-1, 1]) for (const b of [-1, 1]) trace(ctx, [[x + a * z, y + b * (z - 11)], [x + a * z, y + b * z], [x + a * (z - 11), y + b * z]], .6 + .4 * p, now, 0, soft); }
        }
        /* Where a mouth will spit: small arrowheads in a row, never one line. */
        function darts(ctx, x, y, a, far, ink) { const c = cos(a), q = sin(a); for (const foot of [1, 0]) { ctx.fillStyle = foot ? K : ink; for (let k = 14; k < far; k += 11) for (let n = -3; n <= 3; n++) ctx.fillRect(round(x + c * (k - abs(n)) - q * n) - foot, round(y + q * (k - abs(n)) + c * n) - foot, 1 + foot * 2, 1 + foot * 2); } }
        /* Which way it looks or fires: links, one apart from the next. */
        function links(ctx, x, y, a) { for (let q = 50; q < 260; q += 11) { const X = round(x + cos(a) * q), Y = round(y + sin(a) * q); ctx.fillStyle = K; ctx.fillRect(X - 3, Y - 3, 7, 7); ctx.fillStyle = PALE; ctx.fillRect(X - 2, Y - 2, 5, 5); ctx.fillStyle = K; ctx.fillRect(X - 1, Y - 1, 3, 3); } }
        function outline(ctx, o, t, s) {
            if (o.at > 0 && !o.order && !o.rest) strew(ctx, o);
            const p = clamp(1 - o.at / (o.of || 1)), now = o.at < .25 && !o.order, soft = o.order === 1 || o.rest;
            if (o.kind === 'box') trace(ctx, [[o.x + 1, o.y + 1], [o.x1 - 2, o.y + 1], [o.x1 - 2, o.y1 - 2], [o.x + 1, o.y1 - 2], [o.x + 1, o.y + 1]], p, now, t);
            else if (o.kind === 'half') { ctx.fillStyle = '#4a4450'; for (let n = 0; n < 7; n++) { const r = 40 + n * 32 + (t * 22) % 32; for (let a = -1.5; a < 1.55; a += 7 / r) { const x = s.x + cos(a) * r * o.side, y = s.y + 16 + sin(a) * r; if ((o.side > 0 ? x > o.x : x < o.x) && y > STRIP && y < H) dot(ctx, x, y); } } // rings run to that side only; the other one is quiet
                const e = o.side > 0 ? W - 2 : 1; trace(ctx, [[o.x, H], [o.x, STRIP + 2], [e, STRIP + 2], [e, H - 2], [o.x, H - 2]], p, now, t); }
            else if (o.kind === 'beam') { for (const [a, side] of o.a === o.b ? [[o.a, -1], [o.a, 1]] : [[o.a, F.turnOf(o.a, o.b) > 0 ? -1 : 1], [o.b, F.turnOf(o.a, o.b) > 0 ? 1 : -1]]) { const x = o.x - sin(a) * o.w * side, y = o.y + cos(a) * o.w * side; trace(ctx, [[x + cos(a) * 20, y + sin(a) * 20], [x + cos(a) * 260, y + sin(a) * 260]], p, now, t, o.rest); }
                if (!o.rest) links(ctx, o.x, o.y, o.a); if (o.a !== o.b) { const span = F.turnOf(o.a, o.b), go = (t * 1.3) % 1; ctx.fillStyle = SOFT; for (let r = 90; r < 200; r += 34) for (let i = 0; i < 3; i++) { const a = o.a + span * ((go + i / 3) % 1), x = o.x + cos(a) * r, y = o.y + sin(a) * r, u = a - Math.sign(span) * .05; dot(ctx, x, y, 2); dot(ctx, o.x + cos(u) * (r - 4), o.y + sin(u) * (r - 4)); dot(ctx, o.x + cos(u) * (r + 4), o.y + sin(u) * (r + 4)); } } } // which way it will sweep
            else if (o.kind === 'way') chevrons(ctx, o, p, now, t, soft);
            else if (o.kind === 'disc') trace(ctx, ring(o.x, o.y, o.r), p, now, t);
            else if (o.kind === 'gate') { for (const side of [-1, 1]) { const line = []; for (let d = max(46, o.r); d < 200; d += 8) { const a = F.laneAt(o, d) + side * F.laneWide(o, d) / d; line.push([o.x + cos(a) * d, o.y + sin(a) * d]); } if (line.length > 1) trace(ctx, line, p, false, o.order ? 0 : t, !!o.order); } } // the lane through all the rings to come
        }
        /* Everything in reach runs to where it goes out. */
        function flow(ctx, s) { for (let i = 0; i < 46; i++) { const [x, y] = s.pits[i % s.pits.length], k = (s.age * .5 + hash(i, 3)) % 1, d = 14 + (1 - k * k) * 96, a = hash(i, 8) * TAU + 1.1 * k, c = cos(a), q = sin(a), n = round(2 + 6 * s.flow * k); ctx.fillStyle = k < .3 ? '#4a4468' : '#8078a4'; if (hash(i, 5) < s.flow * 1.6) for (let j = 0; j < n; j++) { const X = x + c * (d + j), Y = y + q * (d + j); if (Y > 140 && Y < H) dot(ctx, X, Y); } } }
        /* Dark all round, but for one window. Behind it, small, the way it will take. */
        function night(ctx, s) {
            const o = s.lamp; ctx.fillStyle = `rgba(2,1,6,${(.8 * s.night).toFixed(2)})`; for (let y = STRIP; y < H; y += 2) { const h = o.r * o.r - (y + 1 - o.y) ** 2, w = h > 0 ? sqrt(h) : 0; if (!w) { ctx.fillRect(0, y, W, 2); continue; } const a = round(o.x - w), b = round(o.x + w); if (a > 0) ctx.fillRect(0, y, a, 2); if (b < W) ctx.fillRect(b, y, W - b, 2); }
            if (s.night > .3) strew(ctx, {kind: 'out', x: o.x, y: o.y, r: o.r}); for (const [i, [x, y]] of o.next.entries()) if (s.night > .3) { ctx.fillStyle = K; dot(ctx, x - 2, y - 2, 5); ctx.fillStyle = i < 3 ? PALE : '#b0789a'; dot(ctx, x - 1, y - 1, 3); }
            if (s.night > .02) trace(ctx, ring(o.x, o.y, o.r), s.night, o.on, s.age);
        }
        /* Where the ship went is a fuse. What will run along it winds itself up at its far end, hollow, while a ring closes round it; when the
           ring is whole it goes, and is as large as it is drawn. Chevrons run ahead of it to the ship; behind it all is crossed out. */
        function tangle(ctx, x, y, r, turns, n, wide, ink) { for (const [w, c] of [[wide + 2, K], [wide, ink]]) { ctx.fillStyle = c; let p = null; for (let i = 0; i <= turns; i++) { const a = i * 2.35 + n * .7, l = (r - 1) * (.72 + .28 * hash(i, n % 5)), q = [x + cos(a) * l, y + sin(a) * l]; if (p) for (let k = 0; k < 12; k++) dot(ctx, p[0] + (q[0] - p[0]) * k / 12 - (w >> 1), p[1] + (q[1] - p[1]) * k / 12 - (w >> 1), w); p = q; } } }
        function hook(ctx, x, y, c, q, size, ink, fat = 1) { for (const foot of [1, 0]) { ctx.fillStyle = foot ? K : ink; for (let n = -size; n <= size; n++) ctx.fillRect(round(x - c * abs(n) - q * n) - foot, round(y - q * abs(n) + c * n) - foot, fat + foot * 2, fat + foot * 2); } } // a chevron, its point ahead
        function scrawl(ctx, s, calm) {
            const o = s.scrawl, {log, ship} = o, gone = o.heads.length, near = o.soon < .35 ? 3 : o.soon < .55 ? 2 : o.soon < .85 ? 1 : 0;
            /* fn(x, y, d, age, c, q) for every pixel of the way that is so many seconds old */
            const walk = (young, old, fn) => { for (let i = 1; i < log.length; i++) { const p = log[i - 1], q = log[i], l = q.d - p.d; if (l < .5 || l > 20) continue; const a = o.now - p.t, b = o.now - q.t; if (b > old || a < young) continue; const c = (q.x - p.x) / l, w = (q.y - p.y) / l; for (let d = Math.ceil(p.d); d < q.d; d++) { const k = (d - p.d) / l, age = a + (b - a) * k; if (age >= young && age <= old) fn(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k, d, age, c, w); } } };
            const last = o.late + (o.many - 1) * o.next, tail = gone < o.many ? 99 : last, run = calm ? 0 : floor(o.now * 44), end = log.length ? log.at(-1).d : 0, step = d => near ? max(0, near - floor((end - d) / 16)) : 0; // what is older than the last of them is burnt; the last stretch before the ship gets thicker in steps
            for (const foot of [2, 0]) { walk(.1, tail, (x, y, d) => { const n = step(d), wide = 2 + n; ctx.fillStyle = foot ? K : n > 1 ? PALE : n ? PINK : '#a06a8c'; dot(ctx, x - (wide + foot) / 2, y - (wide + foot) / 2, wide + foot); }); }
            walk(.14, tail, (x, y, d, age, c, q) => { if ((d - run + 1800000) % 18 === 0) { const n = step(d); hook(ctx, x + c * 2, y + q * 2, c, q, 4 + min(2, n), n > 1 ? PALE : n ? PINK : SOFT, 2); } });
            /* Crossed out: small crosses, and what is left of the line between them falls to crumbs. */
            for (let i = 0; i < gone; i++) { const at = o.late + i * o.next, end = i === o.many - 1 ? .5 : min(.3, o.next - .1); walk(at + .06, at + end, (x, y, d, age) => { const k = (age - at) / end; if (d % 9 === 0 && k < .85) { const z = k < .6 ? 3 : 2; for (const foot of [1, 0]) { ctx.fillStyle = foot ? K : k < .4 ? PINK : k < .7 ? '#a05078' : '#5c3a54'; for (let n = -z; n <= z; n++) { dot(ctx, x + n - foot, y + n - foot, 1 + foot * 2); dot(ctx, x + n - foot, y - n - foot, 1 + foot * 2); } } } else if (hash(d, 3) > k + .2) { ctx.fillStyle = '#5c3a54'; dot(ctx, x + (hash(d, 1) - .5) * 5 * k, y + (hash(d, 2) - .5) * 5 * k); } }); }
            /* Those that wait: each has its ring, the later ones farther out. Only the next one is wound up. */
            if (o.from && gone < o.many && o.left > .3) for (let i = o.many - 1; i >= gone; i--) { const at = o.late + i * o.next, p = clamp(i === gone ? i ? 1 - (at - o.now) / o.next : o.now / at : 0), wait = at - o.now, r = round(o.r + min(5 * i, 5 * wait / o.next) + (i === gone ? 7 * (1 - p) : 7)), spin = calm ? 0 : o.now * .35 + p * p * 1.6;
                trace(ctx, ring(o.from.x, o.from.y, r), i === gone ? p : .15, false, spin, i > gone); if (i === gone) tangle(ctx, o.from.x, o.from.y, 3 + (o.r - 3) * p, 4 + floor(9 * p), calm ? 0 : floor(2 * o.now + 5 * p * p * o.late), 1, '#b0789a'); }
            for (const h of o.heads) { ctx.fillStyle = '#2c0c20'; for (let y = -o.r + 1; y < o.r; y++) { const w = floor(sqrt(o.r * o.r - y * y)); ctx.fillRect(round(h.x) - w, round(h.y) + y, w * 2, 1); } tangle(ctx, h.x, h.y, o.r - 1, 13, calm ? 0 : floor(s.age * 6), 1, PALE); trace(ctx, ring(h.x, h.y, o.r), 1, true, 0); }
            /* Away from it: a bracket at the ship's back, and the open side is the way out. */
            if (ship && o.left > .4 && (o.soon < .5 || o.still > .4)) {
                const from = o.heads.reduce((a, h) => !a || hypot(h.x - ship.x, h.y - ship.y) < hypot(a.x - ship.x, a.y - ship.y) ? h : a, null) || o.from || ship; let c = ship.x - from.x, q = ship.y - from.y; if (hypot(c, q) < 4) { c = ship.x < 90 ? 1 : -1; q = 0; }
                if (c < 0 && ship.x < 26 || c > 0 && ship.x > 154) c = -c * .4; if (q > 0 && ship.y > 232) q = 0; if (q < 0 && ship.y < 165) q = 0; if (abs(c) + abs(q) < 1) c = ship.x < 90 ? 1 : -1; const l = hypot(c, q); c /= l; q /= l;
                const P = (a, b) => [ship.x + c * a - q * b, ship.y + q * a + c * b]; for (const e of [-1, 1]) trace(ctx, [P(-13, e * 3), P(-13, e * 13), P(-3, e * 13)], 1, true, 0); for (let n = 0; n < 2; n++) { const [x, y] = P(17 + n * 7 + (calm ? 0 : floor(o.now * 9) % 3), 0); hook(ctx, x, y, c, q, 4, PALE, 2); }
            }
        }
        function filled(ctx, o, t, s, calm) {
            if (o.hot === 'beam') { const c = cos(o.a), q = sin(o.a); for (let r = 16; r < 280; r++) { const x = o.x + c * r, y = o.y + q * r; if (y > H) break; if (abs(q) > abs(c)) { const w = round(o.w / abs(q)); ctx.fillStyle = '#a03c78'; dot(ctx, x - w, y, w * 2 + 1, 1); ctx.fillStyle = PINK; dot(ctx, x - w + 2, y, w * 2 - 3, 1); ctx.fillStyle = '#fbe894'; dot(ctx, x - 1, y, 3, 1); } else { const w = round(o.w / abs(c)); ctx.fillStyle = PINK; dot(ctx, x, y - w, 1, w * 2 + 1); ctx.fillStyle = '#fbe894'; dot(ctx, x, y - 1, 1, 3); } } }
            else if (o.hot === 'wave') { const front = s.wave ? s.wave.front : 1; for (let n = 0; n < 14; n++) { const r = 34 + n * 15 + (calm ? 0 : front * 26); ctx.fillStyle = n & 1 ? '#6a5e56' : '#b8a888'; const d = 1.6 / r; for (let a = -PI / 2; a <= PI / 2; a += d) { const x = s.x + cos(a) * r * o.side, y = s.y + 16 + sin(a) * r; if (o.side > 0 ? x >= o.x : x < o.x) if (y > STRIP && y < H) dot(ctx, x, y, 2); } } trace(ctx, [[o.x, STRIP + 2], [o.x, H]], 1, true, t); }
            else if (o.hot === 'pit') { const r = o.r; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = hypot(x, y); if (d > r - 1) continue; const a = ((atan2(y, x) / TAU + 1) * 3 + Math.log(d + 2) * 1.3 + t * (calm ? .15 : .5)) % 1; ctx.fillStyle = a < .3 && d > 3 ? d < r * .5 ? '#5a3a68' : '#94547c' : '#07040d'; dot(ctx, o.x + x, o.y + y); } trace(ctx, ring(o.x, o.y, r), 1, true, t); }
            else if (o.hot === 'arc') { for (const [r, wide, ink] of [[o.r - 3, 8, K], [o.r - 2, 5, '#a03c78'], [o.r - 1, 3, PINK]]) { ctx.fillStyle = ink; const step = .9 / o.r; for (let a = -PI; a < PI; a += step) { const X = o.x + cos(a) * (r + wide / 2), Y = o.y + sin(a) * (r + wide / 2); if (Y > STRIP + 3 && Y < H && X > -3 && X < W + 3 && F.gap(o, o.x + cos(a) * o.r, o.y + sin(a) * o.r) < 0) dot(ctx, X - wide / 2, Y - wide / 2, wide); } } }
            else if (o.hot === 'tile') { const w = o.x1 - o.x, h = o.y1 - o.y; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 3) { const v = hash(x + o.x + floor(t * (calm ? 3 : 12)) * 7, y + o.y); ctx.fillStyle = v < .4 ? '#16161e' : v < .7 ? '#31323c' : '#4c4e5a'; ctx.fillRect(o.x + x, o.y + y, 3, 2); } outlineNow(ctx, o, t); }
        }
        const outlineNow = (ctx, o, t) => trace(ctx, [[o.x + 1, o.y + 1], [o.x1 - 2, o.y + 1], [o.x1 - 2, o.y1 - 2], [o.x + 1, o.y1 - 2], [o.x + 1, o.y + 1]], 1, true, t);

        /* ---------- The end ---------- A still picture of every world, taken one at a time long before it is needed. */
        const stills = []; let taking = 0;
        function take(b, all) { if (!b.still) return; const list = window.ShooterWorlds.WORLDS; do { const w = list[taking++]; if (w && (!window.ShooterPacks || window.ShooterPacks.ready(w.id))) { const c = canvas(W, H); b.still(c.getContext('2d'), w, 30 + taking * 3); stills.push(c); } } while (all && taking < list.length); }
        let folded = null;
        /* Worlds pass, and swim a little while they do. At last the picture is pulled in where the eye was, the nearest rows first. */
        function behind(ctx, s, calm) {
            const e = s.end, list = calm ? stills.filter((_, i) => !(i & 1)) : stills, n = list.length, at = e.step === 'doubt' ? -1 : e.step === 'worlds' ? e.k * n : n - 1, i = min(n - 1, floor(at)), part = at - i, from = i < 0 ? back : list[i], to = list[min(n - 1, i + 1)], k = e.step === 'worlds' || i < 0 ? smooth((i < 0 ? e.k * 2 - 1 : calm ? part : (part - .45) / .55)) : 0;
            if (!folded) folded = canvas(W, H).getContext('2d'); folded.drawImage(from, 0, 0); if (k > 0 && to) window.ShooterPixels.fade(folded, to, 0, 0, k);
            ctx.fillStyle = '#020106'; ctx.fillRect(0, 0, W, H); if (e.step === 'home' || e.step === 'off') { if (stills[0]) window.ShooterPixels.fade(ctx, stills[0], 0, 0, e.step === 'off' ? 1 : e.k * 1.8); return; } if (e.step === 'nothing') return; const pull = e.step === 'fold' ? e.k : 0;
            if (calm) { ctx.drawImage(folded.canvas, 0, 0); if (pull) window.ShooterPixels.veil(ctx, '#020106', pull, 0, 0, W, H); return; }
            for (let y = 0; y < H; y += 3) { const far = abs(y - s.y) / H, q = 1 - smooth(pull * 1.5 - far * .5), w = round(W * q), turn = 14 * sin(pull * 9 - far * 8) * pull * q, by = e.step === 'fold' ? turn : 2 * sin(y * .06 + s.age * 1.4); if (w < 1) continue; const top = round(s.y + (y - s.y) * q); ctx.drawImage(folded.canvas, 0, y, W, 3, round(s.x - s.x * q + by), top, w, max(1, round(s.y + (y + 3 - s.y) * q) - top + (pull ? 1 : 0))); }
        }
        /* A picture becomes a line, the line a dot, and the dot was in the middle of its eye. Calmer, it only gets dark. */
        function off(ctx, s, calm) {
            if (calm) { window.ShooterPixels.veil(ctx, '#020106', s.end.step === 'off' ? min(1, s.end.t / 2) : 1, 0, 0, W, H); return; }
            const e = s.end, t = e.step === 'off' ? e.t : 9, X = round(s.x), Y = round(s.y); if (t < .3) { folded.drawImage(ctx.canvas, 0, 0); const h = max(2, round(H * (1 - smooth(t / .3)))); ctx.fillStyle = '#020106'; ctx.fillRect(0, 0, W, H); ctx.drawImage(folded.canvas, 0, 0, W, H, 0, round(Y - h * Y / H), W, h); return; }
            ctx.fillStyle = '#020106'; ctx.fillRect(0, 0, W, H); if (t > 2.5) return; const w = round(W * (1 - smooth((t - .3) / .4))), left = t > 1.7 ? (2.5 - t) / .8 : 1; ctx.fillStyle = left < .35 ? '#3a3450' : left < .7 ? '#8f88b0' : '#f4f0ff'; if (w > 3) { ctx.fillRect(X - (w >> 1), Y, w, 1); ctx.fillStyle = '#8f88b0'; ctx.fillRect(X - (w >> 2), Y + 1, w >> 1, 1); } else ctx.fillRect(X, Y, left < .7 ? 1 : 2, left < .7 ? 1 : 2);
        }
        /* ---------- The body ---------- */
        function draw(ctx, b, t, calm) {
            art ||= make(); const s = b.wake; shown = null; if (!s) return; if (fight !== s) { fight = s; seen = s.age; } const dt = clamp(s.age - seen, 0, .1); seen = s.age; const ship = {x: 90, y: 236}, V = window.ShooterX2Void, wild = calm ? 0 : s.wild, act = s.acts[0];
            const e = s.end; if (!e && taking < window.ShooterWorlds.WORLDS.length && s.age > taking * 1.4) take(b); if (e && taking < window.ShooterWorlds.WORLDS.length) take(b, true);
            half ^= 1; if (e && e.step !== 'doubt') behind(ctx, s, calm); else if (half || !back) window.ShooterX2Glass.wear(worn()), back = art.glass.paint(s.age % 400 + 20, {suite: 'dark', n: 3, many: 6, big: 1.3, hollow: 1, drain: 1, ship, fall: calm ? .01 : .03, spin: calm ? 0 : s.age * .02}); if (e?.step === 'doubt') behind(ctx, s, calm); else if (!e) ctx.drawImage(back, 0, 0);
            for (const o of s.areas) if (o.hot === 'tile' && o.at <= 0 || o.hot === 'wave' || o.hot === 'pit' && o.at <= 0) filled(ctx, o, s.age, s, calm); if (s.flow > .02) flow(ctx, s); if (s.lamp) night(ctx, s); for (const o of s.areas) if (o.at > 0 && o.kind !== 'out' && o.kind !== 'ink') outline(ctx, o, s.age, s);
            if (s.scrawl) scrawl(ctx, s, calm); for (const o of s.areas) if (o.hot === 'arc') filled(ctx, o, s.age, s, calm);
            if (s.aim) links(ctx, s.aim.x, s.aim.y, s.aim.a); // it looks for the ship
            if (s.embers) for (let i = 0; i < 14; i++) { const o = act?.pts, q = (s.embers * 1.4 + i / 14) % 1, p = o && o[floor(q * (o.length - 1))]; if (p) { ctx.fillStyle = FLAMES[i & 7]; dot(ctx, p[0] + 10 * sin(i * 5), p[1] + (s.embers * 40 + i * 9) % 14, 2); } } // they fall where it will go
            /* The eye keeps its place and only sways: a pale thing that wanders over a dark one flickers. Its iris does the looking. */
            const q = V.idle(s.age, wild, calm), big = s.lead === 'nest' || s.lead === 'wood', want = s.eyeAt !== null ? {x: .34 * cos(s.eyeAt), y: .34 * sin(s.eyeAt), size: .54} : big ? {x: 0, y: -.42, size: .42} : {x: q.look.x * .12, y: q.look.y * .12, size: .54}, k = min(1, dt * (s.eyeAt !== null ? 3 : s.acts.length ? 2 : 1)); for (const key of ['x', 'y', 'size']) at[key] += (want[key] - at[key]) * k;
            /* Between two attacks it goes back slowly, and puts on the iris it rests with only if the pause is long: back, another iris, that one off again and up to the next place within a second is a flicker. */
            at.idle = s.acts.length ? 0 : at.idle + dt; const dozes = e || at.idle > .5 && s.rest > .3 ? 1 : 0;
            /* Its pupil is there to the end. */
            if (e && (e.step === 'home' || e.step === 'off' || e.step === 'nothing')) { if (!dotted) { dotted = canvas(6, 6); const to = dotted.getContext('2d'); to.fillStyle = K; to.fillRect(0, 0, 6, 6); to.fillStyle = '#f4f0ff'; to.fillRect(2, 2, 2, 2); } shown = {canvas: dotted, x: round(s.x - 2), y: round(s.y - 2)}; ctx.drawImage(dotted, shown.x, shown.y); return; } if (s.bare) { shown = null; return; } // nothing is left of it but the eye (shooter-x2-end-look.js)
            if (e) for (const o of e.gone) { const c = art.body.face(o.k, 3 - floor((o.t * 1.5) % 2)); put(ctx, c, o.x, o.y); }
            const rest = s.acts.length ? 0 : 1, lies = V.seat(s.r, at.size, at), X = clamp(s.x + lies.x, lies.a, W - lies.a), Y = clamp(s.y + lies.y, STRIP + 2 + lies.b, H - lies.b), scale = s.r / 46, grown = s.lead === 'wood' || s.before === 'wood' && s.grow < 1 ? 0 : 1, alone = calm || s.grow < 1 || act && act.length - act.t < 1;
            /* Lines that sway fast flicker: as long as wood is to be seen it hardly sways, and more or less of it comes slowly. Guests go as they came, by getting smaller. */
            at.sway += ((calm ? 0 : grown) - at.sway) * min(1, dt * 2); at.host = clamp(at.host + (alone ? -dt : dt) * 2.5); const quiet = .25 + .75 * at.sway, slim = calm ? s.lead === 'wood' ? .5 : 1 : .5 + .5 * at.sway, hosts = s.grow < 1 ? s.before : s.lead;
            /* At rest others wander in, but gently, and only when the side of a second leader is gone: that one, they and the next skin one right after the other would flicker. The shorter the pause, the smaller they stay. */
            at.rest += (rest * (s.second ? 0 : clamp(1.4 - abs(s.rest - .7) * 2)) * (hosts === 'wood' || hosts === 'holes' ? .35 : .5) - at.rest) * min(1, dt * 1.2);
            if (typeof window === 'object') window.__uiSeen?.mark(ctx, 'eye', X - lies.w / 2, Y - lies.w * .35, lies.w, lies.w * .7); // a layout test keeps panels off it
            art.body.paint(ctx, s.age, {...q, x: s.x, y: s.y, r: s.r, long: max(.6, 1 + s.squash) * (calm ? 1 : q.long), lean: s.lean, turn: q.turn + s.spin, ship: g_ship(b), look: {x: lies.x / s.r, y: lies.y / s.r}, hide: {x: X - s.x, y: Y - s.y, w: lies.w, h: lies.w * .7}, buds: s.goR < 40 ? q.buds.slice(0, 2).map(v => ({x: v.x * .55, y: v.y * .55, r: v.r * .6})) : q.buds.map(v => ({x: v.x * scale, y: v.y * scale, r: v.r * scale * slim})),
                voice: at.voice += ((rest ? .35 : q.voice + .25) - at.voice) * min(1, dt * 2), waver: q.waver * quiet, skin: s.lead, change: s.grow, second: s.second, guests: calm || at.host <= 0 ? [] : V.guests(s.age, hosts, wild, at.rest).map(o => ({...o, size: o.size * at.host})), load: s.load, flat: {x: s.flat.x * s.flat.k, y: s.flat.y * s.flat.k}, side: s.side, fire: s.burn, cool: 16, coals: s.trail.map(e => ({x: e.x, y: e.y + 3, r: 20 * (1 - e.t / 1.3), heat: 235})), dim: s.dim, wild, calm});
            shown = art.body.gaze(s.age, {x: X, y: Y, w: lies.w, ship: g_ship(b), aim: s.eyeAt, second: s.second, dim: s.dim, rest: dozes, wild, calm, out: s.out});
            for (const o of s.acts) for (const m of o.mouths || []) { const p = clamp(m.t / m.wait), [x, y] = F.rim(s, m.a, -4), now = m.wait - m.t < .25 && m.shot < m.n; if (m.shot < m.n) darts(ctx, x, y, m.a, now ? 60 : 250, now ? PALE : p < .5 ? '#8a5c7c' : '#c88aac'); put(ctx, art.mouths[min(4, floor((m.t < m.wait ? p : 1 - (m.t - m.wait) * 2) * 5))] || art.mouths[0], x, y); }
            for (const l of s.lines) trace(ctx, l.w ? [[l.x + cos(l.a) * 10, l.y + sin(l.a) * 10], [l.x + cos(l.a) * l.l, l.y + sin(l.a) * l.l]] : [[l.x + cos(l.a) * 9, l.y + sin(l.a) * 9], [l.x + cos(l.a) * l.l, l.y + sin(l.a) * l.l]], clamp(1 - l.at), l.at < .25, s.age);
            if (s.hit) { const o = s.hit; if (o.shot) { ctx.fillStyle = PALE; trace(ctx, ring(o.x, o.y, 8), 1, true, s.age); if (o.hue) shard(ctx, o, b); } else if (o.kind === 'box' || o.kind === 'half') outline(ctx, {...o, at: 0}, s.age, s); else if (/^(pit|arc|dark|scrawl)$/.test(o.hot)) trace(ctx, ring(o.px, o.py, 8), 1, true, s.age); } // what it was that hit
            for (const o of s.areas) if (o.hot === 'beam') filled(ctx, o, s.age, s, calm); if (b.entering > 0) top(ctx, b);
        }
        /* Its eye, over everything there is but the orb. */
        function top(ctx, b) { if (shown && !b.off) ctx.drawImage(shown.canvas, shown.x, shown.y); }
        const g_ship = b => ({x: b.ship ?? 90, y: 220});
        function over(ctx, b, t, calm) {
            const s = b.wake; if (s?.end && b.off) { off(ctx, s, calm); return; } if (!s || !(s.torn > 0) || calm) return; const n = floor(s.age * 5); for (let i = 0; i < 3 * s.torn; i++) { const y = STRIP + 4 + floor(hash(n, i) * 110), h = 3 + floor(hash(i, n) * 7), by = round((hash(n + i, 4) - .5) * 16 * s.torn); ctx.drawImage(ctx.canvas, 0, y, W, h, by, y, W, h); }
        }
        /* Splinters grow out of it one after the other: all of them at once would flash. */
        function shard(ctx, q, b) {
            if (!art) return; if (q.hue === F.SHARD) { const c = art.shards[((q.order | 0) % 3 + 3) % 3][(round(q.a / TAU * 24) % 24 + 24) % 24], z = q.n === 1 ? round(23 * clamp(.4 + ((q.t ?? 1) - ((q.order | 0) & 3) * .04) * 4, .4, 1)) : 23; put(ctx, window.ShooterPixels.sized(c, z, z), q.x, q.y); } else if (q.hue === F.FACE) { const c = art.body.face(q.u, q.n === 2 ? min(3, floor(max(0, 1 - q.v * 2) * 4)) : 3), z = round(23 * q.size / 7); put(ctx, window.ShooterPixels.sized(c, z, z), q.x, q.y); } else put(ctx, q.size > 1 ? art.large : art.small, q.x, q.y);
        }
        /* Its name. The O looks at the ship. */
        function bar(ctx, b, t, calm) {
            const s = b.wake, part = b.hp / b.maxHp; ctx.fillStyle = K; ctx.fillRect(0, 0, W, STRIP); ctx.fillStyle = '#231d3a'; ctx.fillRect(0, STRIP, W, 1); ctx.fillStyle = '#3c3854'; ctx.fillRect(18, 4, 144, 2); ctx.fillStyle = PINK; ctx.fillRect(18, 4, round(144 * clamp(part)), 2);
            window.__uiSeen?.text(ctx, 'VOID', 53, 9, 75, 12);
            [...'VOID'].forEach((c, i) => { const g = window.ShooterLetters.letter(c, '#e8ecff', 2, K), x = 53 + i * 21, y = 9 + (calm || !s ? 0 : round(sin(t * 1.3 + i * 1.7) * (1 + s.wild))); if (b.entering <= 0 || i / 4 < (1 - b.entering) * 1.4) { ctx.drawImage(g, x, y); if (c === 'O') { ctx.fillStyle = PINK; ctx.fillRect(x + 5 + round(((b.ship ?? 90) - 90) / 60), y + 5, 2, 2); } } });
        }
        return {draw, over, top, eye: () => shown, shard, bar, prepare: () => { art ||= make(); return art.body.prepare(); }, get body() { art ||= make(); return art.body; }};
    }
    return {create, trace};
});

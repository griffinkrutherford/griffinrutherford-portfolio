/*
 * How the attacks look that only one boss has (shooter-boss-own.js): a shape for every kind, and a sign for every attack.
 * A shape is hollow, a dim outline, as long as it cannot hurt. A sign shows the thing itself: the wet line, the needle, the rope.
 * It is dim and dotted, dark round every dot, so that it can be told from a shot at once. Pixels are cut once.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-bullets.js'), require('./shooter-boss-own.js')); else root.ShooterBossOwnLook = make(root.ShooterBullets, root.ShooterBossOwn);
})(typeof self !== 'undefined' ? self : this, function (bullets, rules) {
    'use strict';
    const {sin, cos, abs, max, min, round, floor, hypot, atan2, sign, PI} = Math, TAU = PI * 2, DOWN = PI / 2, W = 180, H = 270, {OWN, GROWS} = rules;

    /* ---------- Shapes ---------- below 0 is inside; x is ahead */
    const box = (x, y, w, h) => max(abs(x) - w, abs(y) - h), spot = (x, y, r = 1.35) => hypot(x, y) - r;
    const line = (x, y, x0, y0, x1, y1) => { const u = x1 - x0, v = y1 - y0, k = max(0, min(1, ((x - x0) * u + (y - y0) * v) / (u * u + v * v))); return hypot(x - x0 - u * k, y - y0 - v * k); };
    /* edge(x, y, f), mark: a dark line. The last frame is the hollow one. */
    const HOLLOW = {};
    function shape(name, size, frames, turns, edge, {core = 1.35, mark = null} = {}) {
        HOLLOW[name] = frames;
        bullets.shape(name, 'own', {size, frames: frames + 1, turns, fine: true, ink(x, y, f) {
            if (f === frames) { const e = edge(x, y, 0); return e <= 0 && e > -1 ? 1 : 0; }
            const e = edge(x, y, f); return e > 0 ? 0 : spot(x, y, core) <= 0 ? 3 : mark && mark(x, y, f) <= 0 ? 4 : e > -1.1 && y > .4 ? 1 : 2;
        }});
    }
    const turning = (x, y) => (atan2(y, x) + TAU) % TAU;
    /* A curl of foam that rolls over a pearl, and three bubbles beside it. */
    shape('foamcurl', 15, 2, false, (x, y, f) => { const a = turning(x, y), at = f ? .25 : 0; return min(hypot(x, y) - 2.4, a > .1 + at && a < 1.35 + at ? 9 : abs(hypot(x, y) - 4.9) - 1.05 - .5 * sin(a * .5), hypot(x - 5.8, y - 3.6 - at * 2) - 1, hypot(x + 5.2, y - 4.6) - .8); });
    shape('moondrop', 15, 1, true, (x, y) => min(hypot(x - .4, y) - 3, x < 0 && x > -7 ? abs(y) - 2.7 * (x + 7) / 7 : 9), {mark: (x, y) => abs(hypot(x - .4, y) - 2.3) + (x > .8 && y < 0 ? 0 : 9) - .4});
    /* A bell that pumps, with its threads behind it. */
    shape('jelly', 21, 3, true, (x, y, f) => { const open = [1, .82, .66][f], w = 6.4 * open, long = 5.6 + f * .9; return min(max(hypot(x / long, y / w) - 1, (-1.4 + .9 * cos(y * 1.7) - x) / 3) * 3.4, x < 0 && x > -8.6 + f ? min(...[-3.6, 0, 3.6].map(q => abs(y - q * open - .8 * sin(x * .9 + f * 2 + q)) - .75)) : 9); }, {core: 2.2, mark: (x, y) => x > 0 && x < 4.6 ? abs(abs(y) - 3.1 + x * .3) - .42 : 1});
    /* One turn of yarn, its two ends crossed behind it. */
    shape('loopstitch', 15, 1, true, (x, y) => min(hypot(x, y) - 1.9, abs(hypot(x, y) - 4.5) - 1.05, line(x, y, -3.4, -3, -6.6, 2.6) - 1, line(x, y, -3.4, 3, -6.6, -2.6) - 1), {mark: (x, y) => hypot(x, y) > 3.6 && x > -3 ? abs(sin(atan2(y, x) * 6)) - .16 : 1});
    /* One strand of the plait: leans left (0) or right (1). */
    shape('cablestitch', 13, 2, false, (x, y, f) => { const s = f ? 1 : -1, u = (x + y * s) * .707, v = (y - x * s) * .707; return max(hypot(u / 6.2, v / 3.2) - 1) * 3; }, {mark: (x, y, f) => { const s = f ? 1 : -1, u = (x + y * s) * .707, v = (y - x * s) * .707; return abs(abs(u) - 3) - .4 + abs(v) * .05; }});
    /* A stitch that nobody holds: a noose, open behind, with a wavy end. */
    shape('slipstitch', 17, 2, true, (x, y, f) => min(hypot(x, y) - 1.9, x > -1 ? abs(hypot(x + .4, y) - 4.2) - 1.05 : 9, x <= -1 && x > -4.4 ? abs(abs(y) - 4.2 + (x + 1) * -.5) - 1 : 9, x <= -3.6 && x > -8 ? abs(y - 1.3 * sin(x * 1.5 + f * PI)) - 1 : 9));
    /* One leaf of the shutter. */
    shape('blade', 15, 1, true, (x, y) => max((5 * (x - 7) + 12 * y) / 13, (3.4 * (x - 7) - 12 * y) / 12.5, 4 - hypot(x + 8, y), -x - 5.6), {mark: (x, y) => line(x, y, 4.6, .4, -3.6, 2.6) - .35});
    /* A picture frame in pieces: four mitred corners (0 to 3), a rail (4), a post (5). */
    shape('framepiece', 13, 6, false, (x, y, f) => { if (f === 4) return box(x, y, 5, 2.4); if (f === 5) return box(x, y, 2.4, 5); const sx = f === 0 || f === 3 ? 1 : -1, sy = f < 2 ? 1 : -1; return min(box(x - sx * 1.6, y, 3.9, 2.4), box(x, y - sy * 1.6, 2.4, 3.9)); }, {mark: (x, y, f) => f === 4 ? abs(y - 1.3) - .35 : f === 5 ? abs(x - 1.3) - .35 : max(abs(abs(x) - abs(y)) - .4, 1.6 - hypot(x, y))});
    /* A light that was drawn out by its own way. */
    shape('streak', 17, 1, false, (x, y) => min(abs(x) * .36 + abs(y) * 1.25 - 2.5, abs(x) * 1.25 + abs(y) * .55 - 2.5, hypot(x, y) - 1.9));
    shape('carried light', 19, 2, false, (x, y, f) => { const a = atan2(y, x), r = hypot(x, y); return r - 3.4 - 4.4 * max(0, cos(a * 4 + f * PI)) ** 6; }, {core: 2.4});

    /* One of two: a one, as a board writes it. */
    shape('one bit', 13, 1, false, (x, y) => min(box(x, y, 1.9, 4.8), box(x + 2.2, y + 2.6, 1.4, 1.1), box(x, y - 4, 3.8, 1.2)), {mark: (x, y) => abs(x - 1.2) - .3 + (abs(y) < 2.6 ? 0 : 9)});
    /* One ninth of a block: a tile whose corners have been cut. */
    shape('cut tile', 11, 1, false, (x, y) => max(box(x, y, 4.2, 4.2), 1.9 - min(hypot(x - 4.2, y - 4.2), hypot(x + 4.2, y + 4.2))), {mark: (x, y) => abs(x + y) < .7 && hypot(x, y) > 1.9 ? 0 : 1});
    /* A drop of solder on its wire: a ring, and a tail behind it. */
    shape('solder', 15, 1, true, (x, y) => min(hypot(x - 1, y) - 3.6, x < 0 && x > -6.4 ? abs(y) - 1.3 : 9), {mark: (x, y) => abs(hypot(x - 1, y) - 2.5) - .4});

    const put = (ctx, name, ink, b, angle = 0, frame = 0) => bullets.draw(ctx, name, ink, b.x, b.y, angle, b.safe ? HOLLOW[name] : frame), way = b => atan2(b.vy, b.vx);
    bullets.own('foamcurl', (ctx, b, ink) => put(ctx, 'foamcurl', ink, b, 0, b.vy < 0 ? 1 : 0));
    bullets.own('moondrop', (ctx, b, ink) => put(ctx, 'moondrop', ink, b, way(b)));
    bullets.own('jelly', (ctx, b, ink) => put(ctx, 'jelly', ink, b, DOWN + b.v, min(2, floor(max(0, 1 - (b.t % .95) / .5) * 2.99))));
    bullets.own('loop', (ctx, b, ink) => put(ctx, 'loopstitch', ink, b, b.a));
    bullets.own('cable', (ctx, b, ink) => put(ctx, 'cablestitch', ink, b, 0, cos(b.y * rules.LAY + b.n * PI) > 0 ? 1 : 0));
    bullets.own('dropped', (ctx, b, ink) => put(ctx, 'slipstitch', ink, b, DOWN, b.t < b.u ? 0 : floor(b.t * 6) & 1));
    bullets.own('blade', (ctx, b, ink) => put(ctx, 'blade', ink, b, way(b)));
    bullets.own('onebit', (ctx, b, ink) => put(ctx, 'one bit', ink, b));
    bullets.own('pasted', (ctx, b, ink) => put(ctx, 'cut tile', ink, b));
    bullets.own('solder', (ctx, b, ink) => put(ctx, 'solder', ink, b, b.a));
    bullets.own('corner', (ctx, b, ink) => put(ctx, 'framepiece', ink, b, 0, b.v ? b.u & 1 ? 5 : 4 : b.u));
    bullets.own('streak', (ctx, b, ink) => b.n ? bullets.draw(ctx, 'carried light', '#fff0d2', b.x, b.y, 0, floor(b.t * 5) & 1) : put(ctx, 'streak', ink, b));

    /* Which shape and color each attack has, beside those of shooter-bullet-families.js. */
    const DRESS = {b1: {'ebb and flow': ['foamcurl', 2], 'moon pull': ['moondrop', 3], 'little jellies': ['jelly', 1]}, bk1b: {'knit one': ['loopstitch', 1], 'cable stitch': ['cablestitch', 2], 'dropped stitches': ['slipstitch', 0]}, b11: {'shutter speed': ['blade', 0], enlarged: ['framepiece', 1], 'long exposure': ['streak', 2]}, k5a: {'carry the one': ['one bit', 2], 'cut and paste': ['cut tile', 1], traces: ['solder', 0]}};
    for (const [boss, all] of Object.entries(DRESS)) Object.assign(bullets.families.get(boss).attacks, all);

    /* ---------- Signs ---------- */
    const K = '#0a0514';
    /* Dots, dark all round. every: one in so many is set. fn(i) gives a place or nothing. */
    function dots(ctx, n, ink, fn, size = 2) { for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? ink : K; const s = pass ? size : size + 2; for (let i = 0; i < n; i++) { const at = fn(i); if (at) ctx.fillRect(round(at[0]) - (s >> 1), round(at[1]) - (s >> 1), s, s); } } }
    const spotAt = [0, 0], at = (x, y) => { spotAt[0] = x; spotAt[1] = y; return x > 1 && x < W - 1 && y < H ? spotAt : null; };
    const soon = (boss, when, lead) => { const a = boss.attack; if (a.state === 'tell') return when <= 0 ? a.p : 0; const left = when - a.t; return left > 0 && left < lead ? 1 - left / lead : 0; }; // how near something is that comes `when` seconds into the attack
    const arrow = (ctx, x, y, way, ink) => { for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? ink : K; for (let k = -3; k <= 3; k++) ctx.fillRect(round(x - way * abs(k)) - (pass ? 0 : 1), round(y + k) - (pass ? 0 : 1), pass ? 2 : 4, pass ? 1 : 3); } };

    /* The wet line up to which the first run comes, and two posts where the row is open. */
    OWN.b1.ebb.warn = (ctx, boss) => { const p = boss.plan; for (let r = 0; r < p.many; r++) { const k = soon(boss, r * p.wait, 1); if (!k) continue; const door = p.at[r], y0 = rules.SHORE + 57 * boss.plan.pace;
        dots(ctx, floor(45 * k), '#d8b8a0', i => { const x = 90 + (i & 1 ? -1 : 1) * (i + 1 >> 1) * 4; return abs(x - door) < 27 ? null : at(x, y0 + 3 * sin(x * .11)); });
        for (const s of [-1, 1]) dots(ctx, floor(2 + 6 * k), '#ffe9c0', i => at(door + s * 27, y0 + 4 - i * 4)); } };
    /* The other moon: it rises at the side to which everything will go. */
    const MOON = [0, 1, 2].map(n => bullets.shape(`side moon ${n}`, 'own', {size: 27, fine: true, bare: false, ink: (x, y) => { const r = hypot(x, y); if (r > 11.5) return 0; if (abs(hypot(x + 3, y + 3) - 2.6) < .7 || abs(hypot(x - 4, y - 2) - 1.8) < .6 || abs(hypot(x + 1, y - 6) - 1.5) < .6) return 4; return r > 9.6 && x + y > 0 ? 1 : 2; }}));
    OWN.b1.pull.warn = (ctx, boss) => { const p = boss.plan, a = boss.attack; for (let r = 0; r < 2; r++) { const from = r * p.turns, side = r ? -p.side : p.side, k = a.state === 'tell' ? r ? 0 : a.p : r ? a.t > from - 1 ? min(1, a.t - from + 1) : 0 : min(1, max(0, (from + p.turns - a.t) * 1.5)); if (k <= 0) continue;
        const x = 90 + side * 86, y = 172 - 34 * k; bullets.draw(ctx, MOON[0], '#a87894', x, y); for (let n = 0; n < 3; n++) arrow(ctx, x - side * (22 + n * 9), y, side, n < k * 3 ? '#d8a0b8' : '#5c4460'); } };
    /* They light up in the water below her threads, small and empty, in the order in which they come. */
    OWN.b1.jellies.warn = (ctx, boss) => { if (boss.attack.state !== 'tell') return; const p = boss.plan; [0, -26, 22, -12].forEach((x, n) => { if (boss.attack.p > n / 5) bullets.draw(ctx, 'jelly', '#ff48b8', boss.x + x * p.side, boss.y + 58, DOWN, 3); }); };
    /* Where the yarn will go round, in chalk. */
    OWN.bk1b.knit.warn = (ctx, boss) => { if (boss.attack.state !== 'tell') return; const p = boss.plan, n = 9; for (let x = p.shift; x < W - 3; x += rules.KNIT) { const mid = x - p.side * rules.RADIUS; dots(ctx, floor(n * boss.attack.p) + 1, '#a8a0d8', i => at(mid + cos(i / n * TAU) * rules.RADIUS, rules.LOOPS[0] + sin(i / n * TAU) * rules.RADIUS), 1); } };
    /* The rope, before it is there. */
    OWN.bk1b.rope.warn = (ctx, boss) => { const p = boss.plan, a = boss.attack; if (a.state !== 'tell') return; const n = floor(56 * a.p); for (let r = 0; r < p.many; r++) for (let s = 0; s < 2; s++) dots(ctx, n, s ? '#c8b8a8' : '#8c7c84', i => { const y = 22 + i * 4; return at(rules.rope(p.at[r], y, 0) + rules.PLAIT * sin(y * rules.LAY + s * PI), y); }); };
    /* The needle comes in from the side at which the stitches will slip first, and stays while they hang. */
    OWN.bk1b.slips.warn = (ctx, boss) => { const p = boss.plan, a = boss.attack; for (let r = 0; r < 2; r++) { const from = r * p.wait, gone = from + 2.3, now = a.state === 'tell' ? r ? -9 : a.p - 1 : a.t - from; if (now < -1 || now > 2.5) continue; const side = r ? -p.side : p.side, k = now < 0 ? 1 + now : max(0, 1 - max(0, now - 2) * 2), long = floor(170 * k), y = rules.HANGS - 5; if (!long) continue;
        for (const [grow, ink] of [[1, K], [0, '#b89478']]) { ctx.fillStyle = ink; const x0 = side > 0 ? 0 : W - long; ctx.fillRect(x0 - grow, y - grow, long + grow * 2, 2 + grow * 2); const tip = side > 0 ? long : W - long - 4; ctx.fillRect(tip - grow, y - grow, 4 + grow * 2, 1 + grow * 2); }
        ctx.fillStyle = '#e8ccb0'; ctx.fillRect(side > 0 ? 0 : W - long, y, long, 1); arrow(ctx, side > 0 ? min(long, 90) : W - min(long, 90), y + 14, side, '#ffe066'); } };
    /* The number that comes first, written across the top: a one where something will fall, a nought where nothing will. */
    OWN.k5a.carry.warn = (ctx, boss) => { const p = boss.plan; if (boss.attack.state !== 'tell') return; const n = p.gap[0], many = floor(boss.attack.p * 9); for (let i = 0; i < rules.BITS && i < many; i++) { const x = rules.bitX(i); if (n >> 7 - i & 1) bullets.draw(ctx, 'one bit', '#d8b8a0', x, 132, 0, 1); else dots(ctx, 8, '#7ce8c8', k => at(x + 4 * cos(k / 8 * TAU), 132 + 6 * sin(k / 8 * TAU)), 1); } };
    /* The empty place, and beside it the place it will be stuck into, with an arrow between them. */
    OWN.k5a.paste.warn = (ctx, boss) => { const p = boss.plan; for (let r = 0; r < p.many; r++) { const k = soon(boss, r * p.wait, .8); if (!k) continue; const x = p.at[r % 3], way = x < 90 ? 1 : -1; for (const [cx, cy, ink] of [[x, 58, '#d8a0b8'], [x + way * rules.PASTE, 122, '#ffe066']]) dots(ctx, floor(24 * k), ink, i => { const e = i >> 2 & 3, q = ((i & 3) + (i >> 4) * .5) / 2 - 1; return at(cx + (e === 0 ? q : e === 1 ? 1 : e === 2 ? -q : -1) * 17, cy + (e === 0 ? -1 : e === 1 ? q : e === 2 ? 1 : -q) * 17); }, 1); arrow(ctx, x + way * rules.PASTE / 2, 90, way, '#ffe066'); } };
    /* The wires, laid from the top; they stay as long as anything is sent down them. */
    OWN.k5a.traces.warn = (ctx, boss) => { const p = boss.plan, a = boss.attack, k = a.state === 'tell' ? a.p : 1; for (let r = 0; r < p.many; r++) { const x0 = rules.wire(p, r); if (x0 < 6 || x0 > W - 6) continue; const [b0, b1] = rules.BEND, x1 = x0 + p.side * rules.JOG; dots(ctx, floor(60 * k), '#6c8c9c', i => { let s = i * 5.2 + 20; if (s < b0) return at(x0, s); s -= b0; if (s < rules.JOG) return at(x0 + p.side * s, b0); s -= rules.JOG; if (s < b1 - b0) return at(x1, b0 + s); s -= b1 - b0; if (s < rules.JOG) return at(x1 - p.side * s, b1); s -= rules.JOG; return at(x0, b1 + s); }, 1); } };
    /* Six leaves round the lens: shut they meet, open they stand back. The shots jump whenever they stand back. */
    OWN.b11.shutter.warn = (ctx, boss, g) => { const p = boss.plan, a = boss.attack, telling = a.state === 'tell', open = telling ? .5 + .5 * cos(a.p * TAU * 2) : rules.opened(g.time - p.from) ? 1 : 0, r = 27 + 5 * open; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + open * .5; bullets.draw(ctx, 'blade', '#8c74a8', boss.x + cos(q) * r, boss.y + 6 + sin(q) * r, q + 1.9, 0); } };
    /* The same frame, as small as it begins, and the place in front of the ship where the gap will come through. */
    OWN.b11.enlarger.warn = (ctx, boss) => { const p = boss.plan; for (let r = 0; r < p.many; r++) { const k = soon(boss, r * p.wait, .9); if (!k) continue; const small = 7, large = 47, far = 262 - 96, grow = (large - small) / far, T = (246 - 96 - small) / (1 + grow), half = small + grow * T, mid = 90 + (p.at[r] - 90) * T / far, x = mid + ((p.gap[r] + rules.HOLE / 2) / rules.SIDE * 2 - 1 - 1 / rules.SIDE) * half, wide = half * (rules.HOLE + 1) / rules.SIDE - 3;
        dots(ctx, 16, '#c8b8b0', i => { const e = i >> 2, q = (i & 3) / 2 - 1; return at(90 + (e === 0 ? q : e === 1 ? 1 : e === 2 ? -q : -1) * small, 96 + (e === 0 ? -1 : e === 1 ? q : e === 2 ? 1 : -q) * small); }, 1);
        for (const s of [-1, 1]) dots(ctx, floor(1 + 9 * k), '#ffe066', i => { const f = 1 - i / 14; return at(90 + (x + s * wide - 90) * f, 100 + (240 - 100) * f); }); } };
    /* The way of the light, and an arrow at its head; where it will blink there is nothing. */
    OWN.b11.exposure.warn = (ctx, boss) => { const p = boss.plan; for (let r = 0; r < 2; r++) { const k = soon(boss, r * p.wait, .9); if (!k) continue; const side = r ? -p.side : p.side; dots(ctx, floor(28 * k), '#c4cc80', i => { const x = side > 0 ? 8 + i * 6.1 : 172 - i * 6.1, y = rules.arc(x); return abs(90 + (x - 90) * 320 / (y + 74) - p.at[r]) < 27 ? null : at(x, y); }); const x = side > 0 ? 8 + 164 * k : 172 - 164 * k; arrow(ctx, x, rules.arc(x), side, '#ffe066'); for (const s of [-1, 1]) dots(ctx, floor(1 + 4 * k), '#ffe066', i => at(p.at[r] + s * 24, 238 - i * 5)); } };
    return {DRESS, HOLLOW};
});

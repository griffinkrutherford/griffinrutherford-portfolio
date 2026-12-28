/*
 * Small bosses drawn as figures with something to do, by the painter of shooter-boss-looks.js. Only the pictures are here:
 * where one can be hit, how it moves and what it throws stays with its fight (shooter-w1-long.js, -w4-, -w7-), and `aid` of a fight tells what a picture has to know.
 * looks(tools, painter) gives {id: draw(ctx, boss, t, calm)}. Colors go to the canvas as they are: the second set is put on there.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-brush.js'), require('./shooter-hand.js')); else root.ShooterMiniLooks = make(root.ShooterBrush, root.ShooterHand);
})(typeof self !== 'undefined' ? self : this, function (brush, handed) {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, max, min, atan2, PI} = Math, TAU = PI * 2, {E, B, O, cut, both} = brush;

    return function looks(tools, {M}) {
        const {once, put, own, clamp, smooth, DARK, WHITE, WARN} = tools, {Q: P, W, melt, tufts, hand: draw, tile, ground} = handed(tools), L = (...at) => at.length > 2 ? W(...at) : brush.L(...at); // no stiff limbs: from three points on they bend
        const LOOKS = {}, AIR = {soft: true, air: true};
        const dot = (x, y, r, c) => [E(x, y, r, r), [c, c], {flat: true, ...AIR}], stroke = (c, w, ...p) => [L(...p.map(([x, y]) => [x, y, w])), [c, c], {flat: true, ...AIR}];
        const line = (ctx, c, wide, points) => { for (const [w, color] of [[wide + 2, DARK], [wide, c]]) { ctx.fillStyle = color; for (let i = 1; i < points.length; i++) { const [ax, ay] = points[i - 1], [bx, by] = points[i], n = max(1, Math.ceil(hypot(bx - ax, by - ay) / wide * 1.2)); for (let k = 0; k <= n; k++) ctx.fillRect(round(ax + (bx - ax) * k / n - w / 2), round(ay + (by - ay) * k / n - w / 2), w, w); } } };
        /* A sleeve or a trouser leg between two places: it bends, and is thick where it leaves the body. Colors: light, middle, line. */
        const sleeve = (ctx, [light, mid, dark], ax, ay, mx, my, bx, by, thick, thin) => { for (const pass of [0, 1, 2]) for (let k = 0; k <= 18; k++) { const u = k / 18, v = 1 - u, x = ax * v * v + 2 * mx * u * v + bx * u * u, y = ay * v * v + 2 * my * u * v + by * u * u, d = round(thick + (thin - thick) * u); if (pass === 0) { box(ctx, dark, x - d / 2 - 1, y - d / 2, d + 2, d); box(ctx, dark, x - d / 2, y - d / 2 - 1, d, d + 2); } else if (pass === 1) box(ctx, mid, x - d / 2, y - d / 2, d, d); else box(ctx, light, x - d / 2, y - d / 2, max(1, d - 3), 1); } };
        const hard = (...n) => brush.P(...n), rug = (ctx, b, art, y, calm, half, rows, lip) => ground(ctx, b, art, b.x, y, calm, {half, rows, lip});
        const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(round(x), round(y), w, h); };

        const CREAM = ['#fffdf0', '#ffe9c4', '#f0bf90', '#b87a78', '#6c4474', '#2c1c40'], TEAL = ['#a8ece0', '#7fe0d4', '#3a9cb0', '#24608c', '#1c3464', '#101a3c'], ROSE = ['#fff0f4', '#ffb8c8', '#e8708c', '#a03c70', '#581f54', '#280c2c'];
        const BRASS = ['#fff6c8', '#ffd976', '#f0a63c', '#b8681c', '#74381a', '#43201a'], PAPER = ['#fffdf2', '#f6e8cc', '#dcc49a', '#a8845c', '#6c4c44', '#2c1c28'], AGED = ['#dcb894', '#c49874', '#a87c64', '#805850', '#543c48', '#2c1c40'] /* what slides about in large pieces is of old paper: white sheets would flicker */, NAVY = ['#c8f0ff', '#6fb4f0', '#3464b8', '#1f3278', '#141644', '#0c0c28'];

        /* ---------- Night Light: a fish of the deep that would like to sleep, in its cap and under its quilt. Its lamp has a shutter ---------- */
        {
            own('bell');
            const QUILT = ['#8c3c5c', '#805850', '#24608c', '#6c2c5c', '#805838']; // near each other in lightness: the quilt slides over the dark all night
            const fish = once(() => [0, 1].map(up => draw(92, 74, [
                [L([-22, -9, 4], [-31, -14 + up * 5, 3.4], [-39, -21 + up * 7, 2]), TEAL, {v: -0.26}], [L([-22, -9, 4], [-32, -6 + up * 2, 3.4], [-40, 1 - up * 5, 1.6]), TEAL, {v: -0.32}], [L([-30, -10, 2.4], [-41, -10 - up * 2, 1.2]), TEAL, {v: -0.38}],
                [melt(6, L([-32, -10, 2.6], [-21, -9 - up, 5.4], [-10, -12, 12.4 - up * .6], [6, -13, 15.4 - up], [15, -10, 12.6]), L([6, -1, 3.6], [18, 1.4, 4.4], [27, -5, 3.4])), TEAL, {v: -.2, tex: (x, y) => (y > -3.4 - x * .05 + sin(x * .5) * .8 ? .16 : y > -9 && x < 12 && sin(x * .9 + sin(y) * .8) > .72 ? -.06 : 0) + (hypot(x - 14, y - 1) < 1.2 || hypot(x - 20, y - 2.6) < 1.2 || hypot(x - 9, y + 1) < 1 ? -.22 : 0)}], stroke(TEAL[4], .6, [9, -2.6], [17, -2.4], [23, -5], [27, -9.4]),
                [L([5, -1, 3], [-2, 6 - up, 3.6], [-9, 8 - up * 4, 1.6]), TEAL, {v: -0.16, tex: (x, y) => sin(x * 1.3 + y * .5) > .55 ? -.14 : 0}], [P(23, -5, 25.4, -10.6, 27, -5.4), CREAM, {v: .1}],
                [cut(L([-17, -15, 9], [-7, -18, 11.4], [3, -19, 11]), P(-40, -9, 20, -9, 20, 20, -40, 20)), ROSE, {v: -.2, tex: (x, y) => { const u = floor((x + 60 + y * .3) / 7), v = floor((y + 60) / 7), a = (x + 60 + y * .3) % 7, c = (y + 60) % 7; return y > -11 ? AGED[3] : a < 1 || c < 1 ? '#6c2c5c' : QUILT[(u * 3 + v * 2) % 5]; }}],
                [L([13, -25, 6], [4, -31, 4.6], [-7, -31, 3], [-15, -25 - up * 5, 1.4]), ROSE, {v: -0.10, tex: (x, y) => floor((x - y * .5 + 90) / 5) & 1 ? AGED[y < -31 ? 1 : 2] : -.1}], [E(-17, -22 - up * 6, 3.8), AGED, {v: 0.00}], [L([5, -26, 2.2], [13, -20.6, 2.4], [20, -21, 2]), AGED, {v: 0.00}],
                [E(17.4, -13.6, 4.6, 4.2), CREAM, {v: .3}], ...(up ? [dot(19, -12.6, 1.7, DARK), [cut(E(17.4, -13.6, 5, 4.6), P(5, -13.6, 30, -14.6, 30, 10, 5, 10)), TEAL, {v: -0.10}]] : [[cut(E(17.4, -13.6, 5, 4.6), P(5, -11, 30, -12, 30, 10, 5, 10)), TEAL, {v: -0.10}], stroke(DARK, .5, [13.4, -10.8], [17.6, -10], [21.6, -11.6])]),
                [L([10, -27, 1.4], [20, -34, 1.2], [31, -30, 1.1], [36, -16, 1], [32, 0, 1], [20, 8, 1], [8, 5, 1], [1, 3, 1]), TEAL, {v: -0.08}]
            ])));
            const lamp = once(() => [0, 1].map(o => draw(24, 26, [
                [O(0, -9.4, 2.6, 1.6), BRASS], [P(-8, -5, -4, -8.6, 4, -8.6, 8, -5), BRASS, {v: .06}], [B(0, 2.4, 15, 14, 2), BRASS, {tex: (x, y) => o ? (hypot(x * .9, y - 2.6) < 2.6 ? WHITE : hypot(x * .9, y - 2.6) < 5.6 ? '#fff6b0' : '#ffd060') : floor(y + 30) % 3 ? -.12 : -.4}],
                ...(o ? [[P(-9, -4.4, -12, -2, -12, 7, -9, 9.4), BRASS, {v: -.1}], [P(9, -4.4, 12, -2, 12, 7, 9, 9.4), BRASS, {v: -.3}]] : [stroke(BRASS[5], .5, [0, -4], [0, 9]), dot(1.8, 3, 1, BRASS[0])]), [B(0, 10, 17, 3, 1), BRASS, {v: -.04}]
            ])));
            LOOKS.bell = (ctx, b, t, calm) => { const {x, y} = b, o = b.def.aid.wide(b.t); put(ctx, fish()[o], x, y); put(ctx, lamp()[o], x + (calm ? 0 : round(sin(t * 1.6))), y + 12); if (o && b.hurt > .4) box(ctx, WHITE, x - 4, y + 9, 8, 7); };
        }

        /* ---------- Long Story: whoever reads it pulls it along. Every sheet has its picture, and the end is still rolled up ---------- */
        {
            own('eel');
            /* Night and moon, a boat, hills, a house with smoke, a crane, a wave, a lighthouse. */
            const SKY = ['#74688c', AGED[2], '#b87a78', '#74688c', AGED[2], '#4c8c94', '#74688c'], SCENES = [
                (x, y) => hypot(x - 3, y + 2) < 2.6 ? hypot(x - 4.4, y + 3) < 2.2 ? 0 : BRASS[1] : y > 3 + sin(x) * .8 ? '#4c8c94' : (x * 5 + y * 3 | 0) % 17 === 0 ? AGED[2] : 0,
                (x, y) => y > 2.6 ? floor(x + y * 2) % 4 ? '#4c8c94' : '#4c8c94' : y > 0 && abs(x) < 6 - y ? ROSE[3] : x > -.6 && x < .6 && y > -5 ? BRASS[4] : x >= .6 && y < -.4 && x < (y + 6) * .9 ? ROSE[2] : 0,
                (x, y) => y > 1 + 2.4 * sin(x * .5 + 1) ? '#4c8c94' : y > -1.6 + 2 * sin(x * .42 - 1) ? '#4c8c94' : hypot(x - 4, y + 3.4) < 1.6 ? ROSE[2] : 0,
                (x, y) => y > 3.4 ? '#4c8c94' : y > -1 && abs(x + 1) < 3.6 ? hypot(x, y - 2) < 1.2 ? BRASS[1] : ROSE[2] : y > -4 && y <= -1 && abs(x + 1) < (y + 5) * 1.3 ? BRASS[3] : x > 4 && x < 6.5 && y < -2 + x * .2 && floor(y + x) & 1 ? AGED[2] : 0,
                (x, y) => abs(x + 1 - (y < 0 ? y * -.5 : 0)) < .7 && y < 4 ? TEAL[4] : hypot((x + 3) / 3.4, (y + .4) / 1.9) < 1 ? NAVY[2] : hypot(x - 2, y + 4.4) < 1.2 ? ROSE[2] : y > 3.4 ? '#4c8c94' : 0,
                (x, y) => { const r = hypot(x - 1, y - .6); return r < 4.6 && r > 2.6 && !(x > 2 && y > 0) ? TEAL[4] : y > 3 ? '#4c8c94' : r < 1.4 ? AGED[2] : 0; },
                (x, y) => abs(x + 2) < 1.8 + (y + 4) * .12 && y > -3 ? floor(y + 20) % 4 < 2 ? ROSE[2] : AGED[2] : abs(x + 2) < 1.4 && y > -5 ? BRASS[1] : x > 0 && abs(y + 4 + x * .1) < x * .3 ? BRASS[2] : y > 4 ? '#4c8c94' : 0];
            const sheets = once(() => SCENES.map((scene, i) => { const w = 23 - i * .6, h = 18 - i * .3, lean = (i * 7 % 5 - 2) * .05; return draw(30, 26, [
                [brush.P(...[-w / 2, -h / 2 + 1, -w / 4, -h / 2 - .6, w / 5, -h / 2 + .6, w / 2 - 2, -h / 2 - .8, w / 2 + .8, -h / 2 + 2, w / 2 - .8, h / 6, w / 2 + .4, h / 2 - .6, w / 6, h / 2 + .7, -w / 4, h / 2 - .5, -w / 2 + 2.4, h / 2 + .8, -w / 2 - .6, h / 2 - 2, -w / 2 + .6, 0].map((v, n, all) => n & 1 ? v + lean * all[n - 1] : v)), [AGED[2], AGED[2], AGED[2], AGED[3], AGED[3], AGED[3]], {v: .06, tex: (x, y) => { const e = max(abs(x) - w / 2, abs(y) - h / 2); return e > -2.6 + sin(x * .7 + i) * .4 ? (x > w / 2 - 4 && y > h / 2 - 3.6 ? -.16 : 0) : scene(x, y) || SKY[i]; }}]]); }));
            const roll = once(() => draw(30, 34, [[L([4, 8, 1], [6, 13, .8]), ROSE, {v: -.3}], [L([6, 12, 1.8], [7, 16, 2.6]), ROSE, {v: -.2, tex: x => floor(x) & 1 ? -.1 : 0}], [L([-8, 2, 6.4], [8, -2, 6.4]), BRASS, {v: -.52, tex: (x, y) => abs(y + x * .25 - 2) < .6 ? -.08 : abs(x + 2) < 1.4 ? ROSE[3] : 0}], [E(9.6, -2.4, 3, 6.2, -.1), BRASS, {v: -.4, tex: (x, y) => { const r = hypot((x - 9.6) * 2, y + 2.4); return floor(r / 1.5) & 1 ? -.12 : 0; }}], [E(-11, 2.6, 2.4), ROSE], ]));
            LOOKS.eel = (ctx, b, t, calm) => {
                const {aid} = b.def, end = aid.last(b), at = i => [b.x + b.parts[i].x, b.y + b.parts[i].y]; if (end) line(ctx, AGED[2], 8, Array.from({length: end + 1}, (_, i) => at(i)));
                for (let i = end; i > 0; i--) { const [x, y] = at(i); put(ctx, i === end ? roll() : sheets()[i - 1], x, y); if (i === end) box(ctx, b.parts[i].hurt > .4 ? WHITE : WARN, x - 2, y - 2, 4, 4); }
                aid.head(ctx, b, !end);
            };
            /* Short and in a hurry it keeps to its own shadow: heads, sheets and roll would follow each other too fast in the light. */
            let at = 0, px = 0, py = 0, haste = 0;
            LOOKS.eel.dim = b => { const [p] = b.parts, x = b.x + p.x, y = b.y + p.y, dt = b.t - at; if (dt > 0 && dt < .2) haste += (min(140, hypot(x - px, y - py) / dt) - haste) * min(1, dt * 6); else if (dt) haste = 0; at = b.t; px = x; py = y; return b.def.aid.last(b) > 5 ? 0 : .6 * clamp((haste - 40) / 30); };
        }

        /* ---------- Shelf Life: it has read as far as it has eaten ---------- */
        {
            own('worm');
            const LEAF = ['#e8ffa0', '#a8d850', '#7cb840', '#5c9838', '#2c5430', '#10281c'], COVERS = [['#ff8070', '#d83a4c', '#8c1c48'], [TEAL[1], TEAL[3], TEAL[4]], [NAVY[1], NAVY[2], NAVY[3]], ['#ff8070', '#8c1c48', '#4c1038'], [TEAL[1], TEAL[2], TEAL[3]]];
            const head = once(() => [1, -1].map(s => { const X = v => v * s, F = (...p) => L(...p.map(([x, y, r]) => [x * s, y, r])); return draw(46, 44, [
                [F([-2, -9, 1], [-5, -16, .8], [-10, -18, .8]), LEAF, {v: -.2}], [E(X(-11), -18, 2), BRASS, {v: .1}], [F([4, -10, 1], [6, -17, .8], [11, -19, .8]), LEAF], [E(X(12), -19, 2), BRASS, {v: .2}],
                [P(X(7), 6, X(17), 2, X(19), 9, X(14), 8, X(13), 12, X(8), 10), PAPER, {v: .1, tex: (x, y) => floor(y + 20) % 3 === 0 && abs(x) < 15 ? -.24 : 0}],
                [melt(4, F([-5, 0, 8.4], [1, -2, 9.4], [5, 0, 7.6]), F([5, 3, 4.6], [11, 3.6, 3.6])), LEAF, {tex: (x, y) => (y > 5 - x * s * .1 ? .12 : 0) + (hypot(x * s + 7, y - 2) < 1.6 || hypot(x * s + 9, y + 3) < 1.2 || hypot(x * s + 4, y + 7) < 1.2 ? -.18 : 0)}], stroke(LEAF[4], .5, [X(6), 6.6], [X(10), 6.8], [X(13.6), 5]),
                [F([-9, 7, 2], [-3, 10.6, 1.4], [3, 13.6, 3]), COVERS[0], {v: .04}], [F([-3, 10.6, 1.4], [-9, 13.4, 3]), COVERS[0]], [E(X(-3), 10.6, 1.8), COVERS[0], {v: .3}],
                [E(X(4.6), -3, 5.2), BRASS, {v: .1}], [E(X(4.6), -3, 3.8), PAPER, {v: .3}], [F([10, -5, 1], [12, -7, .9]), BRASS], [E(X(12), -3.4, 2.2, 3.4), BRASS, {v: -.1}], [E(X(12.2), -3.4, 1.1, 2.2), PAPER, {v: .3}], stroke(BRASS[3], .5, [X(-.4), -3], [X(-6), -1], [X(-9), 5]),
                [cut(E(X(4.6), -3, 4), P(-30, -4.4, 30, -4.4, 30, 20, -30, 20)), LEAF, {v: -.06}]
            ]); }));
            const HIDE = ['#6ca83c', '#588f38', '#4c8436', '#447838', '#3a6a34', '#346030']; // ring after ring crawls over the same place: they grow into each other, without dark lines between them
            const joint = once(() => [0, 1, 2].map(i => draw(26, 28, [[L([-3, 6, 1.6], [-4, 10, 2], [-6, 11, 1.8]), COVERS[3], {v: -.3}], [L([4, 6, 1.6], [4, 10.6, 2], [2, 11.4, 1.8]), COVERS[3], {v: -.2}], [melt(3, E(-.6, -.6, 8 - i * .9, 7.4 - i * .8), E(2, 2, 6 - i * .7, 6 - i * .7)), HIDE, {v: .04, tex: (x, y) => y > 3.6 ? .1 : hypot(x + 3.6, y - 1 - i) < 1.7 ? -.16 : 0}]])));
            const book = once(() => COVERS.map((list, n) => [0, 1, 2].map(up => { const next = up > 0, cloth = next ? [WARN, WARN, '#f0a63c', '#8c5020'] : [...list, '#1c0c24'], rise = up === 2 ? 4 : 0;
                return draw(52, 40, [
                    [P(-20, -5, 20, -8, 23, 9, 1, 13, -23, 11), cloth, {}],
                    [P(-19, -9, -10, -12, -1, -8, 0, 9, -11, 6, -21, 8), AGED, {v: .02, tex: (x, y) => { const v = y + abs(x + 10) * .24 + 20; return x > -18 && x < -2 && y > -8 && y < 4 && floor(v) % 3 === 0 && (floor(x) * 5 + floor(v) * 3) % 7 ? -.18 : x > -2.6 ? -.2 : 0; }}],
                    [P(1, -8, 10, -13 - rise, 19, -11 - rise, 21, 6 - rise, 11, 4, 0, 9), AGED, {v: .1, tex: (x, y) => { const u = x - 10.5, v = y + 4 + rise * .5; return abs(u) > 6 || abs(v) > 5.4 ? x < 2.4 ? -.2 : 0 : [hypot(u, v) < 3.4 ? ROSE[2] : abs(u) < .7 && v > 0 ? LEAF[3] : 0, v > 1 + sin(u) ? TEAL[2] : hypot(u - 2, v + 3) < 1.6 ? BRASS[2] : 0, (floor(v + 20) % 3 === 0 ? -.2 : hypot((u * 7 + v * 3) % 5, v % 3) < 1 ? NAVY[3] : 0), abs(u - v * .5) < .8 || abs(v + 1) < .7 ? '#d83a4c' : 0, hypot(u + 1, v) < 4 && abs(u + v) > 1 ? NAVY[2] : 0][n]; }}],
                    ...(n & 1 ? [] : [[L([4, 8, 1.3], [6, 14, 1.3], [5, 17, 1.2]), COVERS[(n + 2) % 5], {v: .1}]])
                ]); })));
            LOOKS.worm = (ctx, b, t, calm) => {
                const {x, y, s} = b, {crawl, HOLES, JOINTS} = b.def.aid, grown = 1 - b.entering;
                HOLES.forEach(([hx, hy], i) => { if (grown < .2 + i * .15) return; const next = i === s.from && s.k < 0; put(ctx, book()[i][next ? calm || floor(t * 3) & 1 ? 1 : 2 : 0], x + hx, y + hy); });
                for (let i = JOINTS; i > 0; i--) { const at = crawl(s, s.k - i * .1); if (at) put(ctx, joint()[i > 5 ? 2 : i > 2 ? 1 : 0], x + at[0], y + at[1] + (calm ? 0 : round(sin(t * 3 + i * 1.3) * .8))); }
                if (!s.out) return; const p = b.parts[0], was = crawl(s, s.k - .1), way = was && p.x < was[0] - .4 || !was && HOLES[s.to][0] < HOLES[s.from][0] ? 1 : 0, k = way ? -1 : 1; put(ctx, head()[way], x + p.x, y + p.y);
                box(ctx, b.hurt > .4 ? '#d83a4c' : DARK, x + p.x + k * 5 - 1 + round(clamp((b.ship - x - p.x) / 40, -1, 1)), y + p.y - 3, 2, 3);
            };
        }

        const LEAF = ['#f0ffc0', '#b8e060', '#5ca83c', '#2c6c3c', '#183c34', '#0c1c20'], PETAL = ['#fff0fa', '#ffb4e0', '#f060b4', '#a42c80', '#541c54', '#280c2c'], EARTH = ['#ffe8b8', '#e0ac68', '#a86c40', '#683c34', '#38202c', '#1c1018'], GOLD = ['#fff6c0', '#ffd45c', '#e09830', '#985020', '#502820', '#281418'];
        const STEEL = ['#ffffff', '#c8d4e8', '#8494b8', '#4c5880', '#262c50', '#12142c'], PLUM = ['#ffe0f4', '#f490c8', '#b84898', '#6c2870', '#381444', '#1c0a24'], WOOD = ['#ffe4c0', '#dca070', '#a0644c', '#643844', '#361e34', '#1c101c'];

        /* ---------- Full House: three houses on one bough, and not two alike. Whoever is at home opens and sings ---------- */
        {
            own('trio');
            const thatch = (x, y) => abs(sin(x * 1.1 + y * .3)) < .3 ? -.2 : 0, boards = (x, y) => floor(y + 60) % 5 === 0 ? -.2 : 0;
            /* The birds, from the side: a robin, a hoopoe and a small owl that has turned round. */
            const BIRDS = [
                [[P(-15, 10, -8, 1, -4, 8), EARTH, {v: -.3}], [melt(4, E(-1, 5, 8.4, 7.4, -.3), E(3, -6, 6.6, 6)), EARTH, {tex: (x, y) => { const bib = hypot((x - 4.6) / 5, (y - 3) / 7.4); return bib < 1 ? [['#ffd0a0', '#ff9a60', '#f0703c', '#b84428', '#702030', '#30101c'], bib > .8 ? -.1 : .1] : y > 1 && x < 0 && sin((x - y) * 1.1) > .6 ? -.18 : 0; }}], [P(8.4, -8.6, 16.6, -10, 9.4, -5.6), GOLD, {v: .2}], [P(8.4, -5, 14.6, -2, 7.6, -2.8), GOLD, {}], [E(5, -7, 2), PETAL, {v: .4, ...AIR}], dot(5.6, -7, 1.3, DARK), [L([0, 11, 1], [-1, 14, .8]), GOLD, {}], [L([4, 11, 1], [4, 14, .8]), GOLD, {}]],
                [[P(-1, -7, -11, -15, -5, -14, -6, -21, 0, -16, 3, -22, 5, -15, 10, -18, 7, -7), GOLD, {v: .06, tex: (x, y) => hypot(x, y + 6) > 11.4 ? DARK : 0}], [L([-4, 8, 6.4], [1, 0, 6], [2, -6, 5]), GOLD, {tex: (x, y) => y > 3 && floor((y + x * .5 + 30) / 2.4) & 1 ? (x < 0 ? EARTH[4] : PETAL[0]) : 0}], [L([6, -6, 1.8], [13, -5, 1.2], [18, -1, .7]), EARTH, {v: -.3}], [E(3.6, -7, 1.8), PETAL, {v: .4, ...AIR}], dot(4, -7, 1.2, DARK)],
                [[E(-1, 1, 9, 10.6), EARTH, {tex: M.down(5, 4, .16)}], [L([-7, -7, 2], [-10, -14, .7]), EARTH, {}], [L([5, -8, 2], [9, -13, .7]), EARTH, {}], [E(-3.4, -4, 4.2, 4.6), GOLD, {v: .24}], [E(4, -4, 4.4, 4.8), GOLD, {v: .28}], dot(5, -3.6, 1.9, DARK), dot(-2.2, -3.6, 1.7, DARK), [P(.4, -2, 3.8, -1.6, 2.6, 4), GOLD, {v: -.24}], [L([-7, 11, 1.2], [-5, 9, 1.4]), GOLD, {}], [L([4, 11, 1.2], [4, 9, 1.4]), GOLD, {}]]
            ];
            const house = once(() => [
                o => [ // a cottage under a deep roof of straw
                    [B(1, 4, 32, 24, 1), PETAL, {tex: (x, y) => abs(x - y * .2 + 12) < 1 || abs(x + y * .1 - 14) < 1 ? EARTH[4] : M.grain(x, y) * .3}], [tufts(P(-24, -3, -15, -19, 8, -23, 25, -5, 22, -1, 15, -6, -14, -4, -21, 1), 2.6, .1, 2), GOLD, {v: -.06, tex: thatch}], [B(12, -20, 6, 9, 0, .1), EARTH, {tex: boards}], [B(1, 17, 40, 4, 1, -.03), EARTH, {}], [L([-15, 15, 1], [-17, 9, 1.6], [-14, 6, 2.4]), LEAF, {}], [E(-17, 6, 2), PETAL, {v: .2}]],
                o => [ // a tower that has settled
                    [P(-12, 18, -14, -14, 13, -17, 15, 18), STEEL, {v: -.06, tex: (x, y) => { const row = floor((y + 60) / 5); return (y + 60) % 5 < 1 || (x + 60 + (row & 1) * 4) % 8 < 1 ? -.16 : 0; }}], [P(-19, -13, 2, -37, 19, -17), PLUM, {tex: (x, y) => floor((y + x * .1 + 90) / 3.4) & 1 ? -.14 : 0}], [L([2, -37, .8], [3, -44, .7]), GOLD, {}], [P(3, -44, 12, -42, 3, -39.4), PETAL, {}], [B(1, 18, 34, 4, 1, .03), STEEL, {v: -.2}], [L([11, 17, 1.4], [14, 8, 1.4], [11, 0, 1.2], [14, -8, 1]), LEAF, {tex: (x, y) => floor(y) & 1 ? .2 : 0}], [E(12, 4, 2.6, 1.8), LEAF, {v: .1}], [E(15, -4, 2.6, 1.8), LEAF, {v: .1}]],
                o => [ // a teapot nobody missed
                    [O(21, 1, 8, 4), LEAF, {v: -.1}], [L([-14, 4, 4.4], [-22, -1, 3], [-26, -9, 2.4]), LEAF, {v: .06}], [E(0, 3, 19.6, 15.6), LEAF, {tex: (x, y) => abs(y - 12 + x * x * .006) < 1 ? GOLD[1] : hypot((x + 13) % 9 - 4, y + 5) < 1.4 && abs(x) > 11 ? PETAL[1] : 0}], [E(0, -11.6, 10, 3), LEAF, {v: .16}], [E(1, -15, 2.8), GOLD, {}], [B(0, 18.4, 20, 3.4, 1), LEAF, {v: -.2}]]
            ].map((parts, n) => [0, 1, 2].map(o => { const y0 = 2, gape = [1, 6, 9][o]; return draw(62, 92, [...parts(o), [E(0, y0, 10.4, 10.4), WOOD, {v: -.02}], [E(0, y0, 8.6, 8.6), [DARK, DARK], {flat: true, ...AIR}],
                ...(o === 1 ? [dot(3, -1, 1.2, GOLD[1])] : []),
                ...(o === 0 ? [[E(0, y0, 8.4, 8.4), WOOD, {v: .06, tex: (x, y) => abs(x) < .6 ? -.4 : floor(x + 40) % 3 === 0 ? -.12 : 0}], dot(2.4, 3, 1, GOLD[1])] : [[P(-9, y0 - 8, -9 - gape, y0 - 6, -9 - gape, y0 + 8, -9, y0 + 8), WOOD, {v: .1, tex: x => floor(x + 40) % 3 === 0 ? -.14 : 0}], [P(9, y0 - 8, 9 + gape, y0 - 6, 9 + gape, y0 + 8, 9, y0 + 8), WOOD, {v: -.1, tex: x => floor(x + 40) % 3 === 0 ? -.14 : 0}]]),
                [L([-9, 13.6, 1], [10, 13.6, 1]), WOOD, {v: .2}], ...(o === 2 ? BIRDS[n] : [])]); })));
            LOOKS.trio = (ctx, b, t, calm) => {
                const {x, y} = b, {awake, AT} = b.def.aid; line(ctx, WOOD[2], 4, [[-4, 17], [70, 23], [106, 22], [184, 16]]);
                for (let i = 0; i < 3; i++) { const p = b.parts[i], hx = x + p.x, hy = y + p.y, bx = 90 + AT[i][0], by = i === 1 ? 23 : 20; if (!p.alive) { line(ctx, EARTH[1], 1, [[bx, by], [bx + (calm ? 0 : 2 * sin(t * 3 + i)), by + 16]]); continue; } line(ctx, EARTH[1], 1, [[bx, by], [hx, hy - [18, 36, 14][i]]]);
                    const k = awake(b, i), shake = k > 0 && k < .5 && !calm ? floor(t * 18) & 1 : 0; put(ctx, house()[i][k > .5 ? 2 : k > .25 ? 1 : 0], hx + shake, hy); if (p.hurt > .4) box(ctx, WHITE, hx - 5, hy + 12, 10, 2); }
            };
        }

        /* ---------- Sunday Best: seven pipes, each dressed by somebody else, and a mouse who treads the bellows ---------- */
        {
            own('organ');
            const trim = (list, n) => (x, y) => floor((y + 90) / n) & 1 ? list[2] : 0, brim = (y, w, list, v = 0) => [L([-w, y, 1], [w, y - .6, 1]), list, {v}];
            const PIPE = [
                T => [[B(0, T / 2 - 18, 9, T + 6, 1), STEEL, {}], [E(0, T - 13, 5.6, 2), GOLD, {}], [E(0, -23, 6, 5), PLUM, {}], brim(-20, 8, PLUM, .1)], // a flute in a bowler
                T => [[B(0, T / 2 - 18, 14, T + 8, 0), WOOD, {tex: (x, y) => M.grain(y * 2, x) * .7}], [B(0, T - 14, 16, 3, 0), GOLD, {}], [L([-7, -19, 3], [-4, -26, 4.4], [4, -26, 4.4], [7, -19, 3]), PETAL, {tex: (x, y) => floor(atan2(y + 18, x) * 5 + 40) & 1 ? -.16 : 0}], [L([-6, -15, 1], [0, -10, 1.6], [6, -15, 1]), PETAL, {v: .2}]], // a square one in a bonnet
                T => [[L([0, -18, 3.6], [0, T - 24, 4], [0, T - 13, 8]), GOLD, {}], [B(-1, -26, 10, 11, 0, -.1), PLUM, {v: -.1, tex: (x, y) => y > -23.4 ? PETAL[2] : 0}], brim(-20.4, 8, PLUM)], // a trumpet in a topper
                T => [[B(0, T / 2 - 18, 13, T + 6, 1), STEEL, {tex: (x, y) => y > -6 && y < T - 28 && abs(abs(x) - 4.6) < .7 ? GOLD[2] : 0}], [P(-6, T - 15, 6, T - 15, 2, T - 7, -2, T - 7), GOLD, {}], [B(1, -28, 11, 15, 0, .08), STEEL, {v: -.4, tex: (x, y) => y > -24.6 && y < -22 ? GOLD[1] : 0}], brim(-20.6, 9, STEEL, -.3), [P(-7, -16, 0, -12, -7, -8), PETAL, {}], [P(7, -16, 0, -12, 7, -8), PETAL, {v: -.1}], [E(0, -12, 2), PETAL, {v: .2}]], // the tall one, silk hat and bow tie
                T => [[B(0, T / 2 - 18, 11, T + 6, 3), GOLD, {v: -.12, tex: (x, y) => (y + x * .8 + 90) % 9 < 2.4 ? .3 : 0}], [E(0, T - 14, 7, 2.4), GOLD, {v: .1}], [E(0, -22, 10, 3), WOOD, {}], [E(1, -24.6, 5.4, 4), WOOD, {v: .14}], [L([4, -25, 1.4], [10, -32, 2], [15, -32, .8]), PETAL, {tex: (x, y) => floor(x + y * 2 + 60) & 1 ? .12 : 0}]], // a turned one, straw hat and feather
                T => [[B(-3.6, T / 2 - 18, 6, T + 4, 1), STEEL, {}], [B(3.8, T / 2 - 21, 6, T - 2, 1), STEEL, {v: -.1}], [E(0, T - 13, 7, 2), GOLD, {}], [L([-4, -19, 4], [0, -24, 4.6], [5, -20, 4]), PLUM, {tex: (x, y) => (x + y + 90) % 5 < 1.4 ? PLUM[0] : 0}], [P(-3, -14, 4, -14, 7, -8, 1, -10, -5, -7), PLUM, {v: .1}]], // two old friends under one scarf
                T => [[L([5, -24, 3.4], [0, -19, 4], [0, T - 16, 4.4]), WOOD, {v: -.1}], [E(0, T - 13, 6, 2.2), GOLD, {}], [L([-6, -8, 1.8], [5, -6, 2]), PETAL, {tex: trim(PLUM, 2)}], [L([4, -6, 1.8], [7, 1, 2]), PETAL, {v: -.1}], [E(4, -27, 6, 3), PLUM, {}], [L([5, -26, 1], [12, -25, 1]), PLUM, {v: -.2}]] // a stovepipe with a cap, and a scarf against drafts
            ];
            const pipes = once(() => PIPE.map((make, i) => draw(34, 108, make(b0(i)).map(([s, c, k]) => [s, c, k])))), b0 = i => 26 + (3 - abs(i - 3)) * 9;
            const mouse = once(() => [0, 1].map(d => draw(34, 26, [[L([-8, 7, 1], [-14, 8, .8], [-16, 3, .7]), PETAL, {}], [L([-5, 6, 5.4], [-2, 1, 4.6], [1, -2, 3.4]), PLUM, {tex: (x, y) => sin(x * 1.6 + y * .3) > .7 ? -.14 : 0}], [melt(3, E(2, -5, 4.4, 4), L([4, -4, 2.8], [9, -3, 1.6])), STEEL, {v: -.1}], [E(-2, -9, 3.4, 3.6), STEEL, {}], [E(-1.6, -8.8, 1.8, 2), PETAL, {}], dot(10.4, -3, 1, PETAL[3]), dot(4.6, -5.4, .9, DARK), [L([0, 1, 1.4], [6, 3 + d * 2, 1.4]), PLUM, {v: .14}], [L([0, 8, 1.6], [6, 9 + d, 1.4], [9, 9 + d, 1.4]), STEEL, {v: -.1}]])));
            const chest = once(() => draw(164, 26, [[L([-70, 0, 4], [-78, 2, 4], [-79, -5, 2.4], [-74, -6, 1]), WOOD, {v: .1}], [P(-72, -5, 60, -6, 64, 5, -70, 6), WOOD, {tex: (x, y) => abs(y - 3.6) < .7 ? GOLD[2] : abs(y + 3.4 + x * .015) < .6 ? .2 : y > -2 && y < 2 && abs((x + 100) % 20 - 10) < 6 - abs(y) * 2 ? -.16 : M.grain(x * .5, y) * .5}], [L([58, -1, 6.4], [70, -2, 2]), GOLD, {v: -.06}]]));
            const bellows = once(() => [0, 1].map(d => draw(30, 26, [[P(-10, -6 + d * 4, 10, -4 + d * 3, 12, 7, -10, 7), PETAL, {v: -.1, tex: (x, y) => floor((y + 40) / (d ? 1.6 : 2.4)) & 1 ? -.3 : 0}], [B(0, -6 + d * 4, 24, 3, 1, .08), WOOD, {v: .1}], [B(1, 8, 26, 3, 1), WOOD, {}]])));
            LOOKS.organ = (ctx, b, t, calm) => {
                const {x, y} = b, {sounding, tall, BAR} = b.def.aid, k = sounding(b), v = b.t % BAR, tread = !calm && k >= 0 && v > .4 ? floor(t * 5) & 1 : 0; put(ctx, mouse()[tread], x + 40, y - 38 + tread * 2); put(ctx, chest(), x, y - 29); put(ctx, bellows()[tread], x + 69, y - 29);
                for (let i = 0; i < 7; i++) { const p = b.parts[i], px = x + p.x; if (!p.alive) { box(ctx, DARK, px - 6, y - 27, 12, 6); box(ctx, WOOD[3], px - 5, y - 26, 10, 3); continue; }
                    const on = k === i && b.entering <= 0, swell = on && v > .4 && !calm ? floor(t * 10) & 1 : 0; put(ctx, pipes()[i], px, y - swell); const low = y + tall(i) - 30; box(ctx, DARK, px - 4, low, 9, on || p.open ? 6 : 3); if (on || p.open) box(ctx, p.hurt > .4 ? WHITE : on && v < .4 ? WARN : PETAL[1], px - 3, low + 1, 7, 4); }
            };
        }

        /* ---------- Cut Short: a stork for fine work. Its bill cuts, and the screw it turns on is its eye ---------- */
        {
            own('scissors');
            const engraved = (x, y) => M.down(6, 4, .16)(x, y);
            const bird = once(() => [0, 1, 2, 3, 4].map(q => { const a = .07 + q / 4 * .5, sx = sin(a), cy = cos(a), w = q * 1.6; return draw(96, 116, [
                [O(-10 - w * 2.2, -40 + q, 9, 4), PLUM, {}], [L([-4, -4, 3], [-9 - w, -18, 2.4], [-11 - w * 1.6, -30 + q, 2.4]), PLUM, {v: .06}], [L([-9 - w, -18, 2.2], [-16 - w, -20, 1.6]), PLUM, {}],
                [L([0, 0, 5.4], [-sx * 20, cy * 20, 3.6], [-sx * 43, cy * 43, .6]), STEEL, {v: -.16, tex: (x, y) => abs(x + sx * y) < .6 && y > 8 ? -.2 : 0}],
                [O(28 + w * 1.4, -39 + q, 8, 4), PLUM, {v: -.04}], [P(22 + w, -30, 36 + w, -27, 41 + w, -20, 30 + w, -19, 18, -22), STEEL, {v: -.34, tex: (x, y) => floor((x + y * .5 + 80) / 4) & 1 ? .1 : 0}],
                [melt(6, L([3, -20, 7], [13 + w * .5, -26, 9.4], [25 + w, -26, 5.4]), L([6, -20, 6], [-3, -17, 5], [-5, -8, 4.4], [0, -1, 5.6])), STEEL, {v: .18, tex: (x, y) => y > -12.6 && y < -9.6 + sin(x) * .4 && x < 3 ? [GOLD, .06] : x > 2 ? engraved(x, y) * .7 : 0}],
                [tufts(P(4, -28, 12, -35, 24 + w, -36, 37 + w, -28, 41 + w, -23, 30 + w, -22, 18, -19, 8, -21), 2, -.4, 3), STEEL, {v: .14, tex: (x, y) => { const f = (x * .42 + y + 90 + sin(x * .5) * .8) % 5.4; return f < 1 ? -.26 : f > 4.2 ? .1 : 0; }}], 
                [L([0, 0, 6.4], [sx * 20, cy * 20, 3.8], [sx * 43, cy * 43, .6]), STEEL, {v: .08, tex: (x, y) => y < 9 - x * .3 ? 0 : abs(x - sx * y) < .6 ? -.2 : 0}], [P(-5, -6, -14, -13, -9, -9, -15, -5, -6, -2), PLUM, {v: -.1}], [E(0, -1.6, 9, 8.4, .2), STEEL, {v: .22}], [E(0, 0, 6.4), GOLD, {v: -.02}]
            ]); }));
            LOOKS.scissors = (ctx, b, t, calm) => {
                const {apart, SNIP} = b.def.aid, k = b.t % SNIP, o = apart(k), x = b.x + (k > 1.35 && k < 1.75 && !calm ? floor(t * 22) & 1 : 0), y = b.y; put(ctx, bird()[round(o * 4)], x, y);
                box(ctx, DARK, x - 4, y - 4, 9, 9); box(ctx, b.hurt > .4 ? WHITE : o > .5 ? GOLD[1] : STEEL[3], x - 3, y - 3, 7, 7); if (o > .5) box(ctx, DARK, x - 1 + round(clamp((b.ship - x) / 40, -1, 1)), y - 1, 3, 3); else box(ctx, DARK, x - 2, y, 5, 1);
            };
        }

        const LIGHT = ['#fffff0', '#fff0a0', '#ffd060', '#d08840', '#703c30', '#341a1c'], SILVER = ['#ffffff', '#d0dcf0', '#8c9cc4', '#505c90', '#282c58', '#14142c'], BONE = ['#fffff0', '#f0ecc8', '#c8b890', '#807060', '#403844', '#1c1824'];

        /* ---------- No Strings: a fox out of a wood-carver's shop, dressed for a sea voyage, with the ship in its hand ---------- */
        {
            own('puppet');
            const FUR = ['#ffe0b8', '#f0ac68', '#d89c68', '#985c44', '#5c3440', '#301c30'], VELVET = ['#ffc8e0', '#f06ca8', '#b03078', '#6c1c58', '#341034', '#180818'], SEA = ['#e0fff8', '#80e8d8', '#38a4a8', '#205c78', '#142c4c', '#0a1428'];
            const carved = (x, y) => M.grain(x, y) * .6, harlequin = (x, y) => { const u = floor((x + y * .6 + 90) / 5), v = floor((x - y * .6 + 90) / 5); return (u + v) % 3 === 0 ? SEA[2] : (u + v) % 3 === 1 ? 0 : VELVET[1]; };
            const tail = once(() => [0, 1, 2].map(k => draw(70, 64, [[tufts(L([25, 13, 3], [12, 17, 6.4], [-4, 13 - k, 8.6], [-15, 1 - k * 2, 8.4], [-19, -13 - k * 2, 5.4], [-14 + k * 2, -23 - k, 1.4]), 3, .6, 4), FUR, {v: .04, tex: (x, y) => { const tip = y + k * 2 + sin(x * 1.1) * 2.4 + x * .2; return tip < -13 ? [BONE, tip < -19 ? .16 : 0] : M.fur(-.5, .2)(x, y) + (y > 10 - x * .2 ? -.1 : 0); }}]])));
            /* Two moments: it looks where it is going, and it looks up at whoever holds the strings. Hat and feather come after. */
            const body = once(() => [0, 1].map(k => { const hx = -k, hy = k * -1.4, nose = k * -3.4; return draw(66, 90, [
                [melt(4, L([-1, -8, 5], [0, 2, 8.6], [-1, 12, 9]), L([-4, 13, 6], [-8, 21, 4.6]), L([4, 13, 6], [8, 20, 4.6])), VELVET, {tex: (x, y) => abs(x - 1 - sin(y * .3)) < .7 && y < 11 ? -.3 : harlequin(x + sin(y * .4) * 1.2, y)}], [L([-9, 11, 1.4], [0, 13, 1.6], [10, 10.6, 1.4]), LIGHT, {v: -.1}], [B(3, 12, 5, 5, 1), LIGHT, {v: .1}], dot(3, 1, 1.2, LIGHT[1]), dot(4, 6, 1.2, LIGHT[1]),
                [L([-10, -4, 3], [-3, -.6, 3.6], [6, -1.4, 3.4], [11, -5.4, 2.8]), BONE, {v: .06, tex: x => sin(x * 1.5) > .5 ? -.2 : 0}],
                [tufts(P(-12 + hx, -15 + hy, -16 + hx, -24 + hy, -16 + hx, -33 + hy, -9 + hx, -29 + hy, -3 + hx, -20 + hy), 1.4), FUR, {v: -.04, tex: (x, y) => y < -28 + hy ? [VELVET, -.3] : hypot((x + 10 - hx) / 3, (y + 24 - hy) / 5) < 1 ? [VELVET, -.06] : 0}],
                [melt(6, tufts(E(-2 + hx, -14.6 + hy, 11, 9.4), 1.6, .4, 3), L([5 + hx, -12 + hy, 6.4], [15 + hx, -10 + hy + nose * .5, 3.8], [24 + hx, -9 + hy + nose, 2.4])), FUR, {v: .04, tex: (x, y) => { const u = x - hx, v = y - hy - max(0, u - 5) * nose / 19, jaw = -7.6 + sin(u * .8) * .7 + max(0, u - 4) * .02; return v > jaw && u > -9 ? [BONE, .1] : v > jaw - 1 && u > 3 ? -.34 : M.fur(.7, .1)(x, y) + (hypot(u - 3, v + 8) < 2.6 ? .1 : 0); }}],
                [E(25.4 + hx, -10.6 + hy + nose, 2.6, 2.2), [VELVET[3], VELVET[4], VELVET[4], VELVET[4], VELVET[4], DARK], {}], stroke(VELVET[4], .7, [4 + hx, -16.4 + hy], [6.6 + hx, -14.6 + hy - k], [10 + hx, -15.4 + hy - k]), stroke(FUR[3], .6, [2 + hx, -21 + hy], [6 + hx, -20.6 + hy], [9 + hx, -19 + hy]),
                [P(-14 + k, -25 + hy, 0, -23.6 + hy, 13 + k, -27 + hy, 8 + k, -33 + hy, -3 + k * 2, -40 + hy, -11 + k, -33 + hy), SEA, {v: -.04, tex: (x, y) => abs(y - hy + 28 + x * .1 - x * x * .012) < 1.4 ? [LIGHT, 0] : y < -32 && sin(x * .9 + y) > .8 ? -.14 : 0}], [L([-16 + k, -24 + hy, 1.4], [0, -23 + hy, 2], [15 + k, -27 + hy, 1.4]), SEA, {v: .1}], [tufts(L([-9 + k, -30 + hy, 1.6], [-15 + k * 3, -36 + hy, 2.8], [-22 + k * 4, -36 + hy + k * 2, 1]), 1.6, .3, 2), VELVET, {v: .2, tex: (x, y) => abs(y + 34 - hy - (x + 14) * .1) < .5 ? -.2 : 0}]
            ]); }));
            /* Left hand, left boot, right boot, right hand. */
            const ends = once(() => [
                [[B(3, 1, 6, 7, 1, .2), BONE, {tex: x => floor(x + 30) & 1 ? -.2 : 0}], [melt(3, E(-1, 2, 3.4, 3), L([-2, 3, 2], [-6, 4, 1.4]), L([-2, 0, 1.6], [-5, -3, 1.2])), FUR, {v: .08}]],
                [[P(-4, -7, 3, -7, 3, -1, 9, 1, 11, 5, -4, 5), VELVET, {}], [B(-.5, -6, 9, 4, 1), LIGHT, {}], [B(3, 5.6, 16, 2, 0), FUR, {v: -.4}]], [[P(-4, -7, 3, -7, 3, -1, 9, 1, 11, 5, -4, 5), VELVET, {v: .1}], [B(-.5, -6, 9, 4, 1), LIGHT, {v: .1}], [B(3, 5.6, 16, 2, 0), FUR, {v: -.4}]],
                [[P(3, -5, 9, -3, 15, -5, 11, 1, 5, 1), SILVER, {v: .1}], [P(8, -5, 8, -15, 14, -6), SILVER, {v: .2}], [P(7, -5, 7, -12, 3, -6), SILVER, {}], [B(-3, 2, 6, 7, 1, -.2), BONE, {tex: x => floor(x + 30) & 1 ? -.2 : 0}], [L([1, 2, 3.2], [5, 1, 2.6]), FUR, {tex: carved}]]
            ].map(list => draw(36, 36, list)));
            const cross = once(() => draw(100, 18, [[L([-46, 2, 1.8], [0, 0, 2.6], [46, 1, 1.8]), FUR, {v: -.1, tex: (x, y) => M.grain(x * .5, y)}], [L([-6, -5, 1.6], [7, 6, 1.6]), FUR, {v: .06}], [E(0, 0, 3), LIGHT, {}]]));
            LOOKS.puppet = (ctx, b, t, calm) => {
                const {x, y, s} = b, {LIMBS, HOLD} = b.def.aid; line(ctx, FUR[4], 2, [[x, -4], [x, y - 44]]); put(ctx, cross(), x, y - 42); put(ctx, tail()[calm ? 0 : [0, 1, 2, 1][floor(t * 3.4) & 3]], x - 27, y + 8); const looks = calm || t % 5 < 3.4 ? 0 : 1;
                for (let i = 0; i < 4; i++) { const [ax, ay] = s.at[i], arm = abs(LIMBS[i][0]) > 20, side = Math.sign(LIMBS[i][0]), sx = x + (arm ? 8 : 5) * side, sy = y + (arm ? 0 : 19), ex = x + ax, ey = y + ay - (arm ? 0 : 5), mx = (sx + ex) / 2 + (arm ? 0 : 3), my = (sy + ey) / 2 + (arm ? 5 : 0); sleeve(ctx, arm ? [VELVET[0], VELVET[2], VELVET[4]] : [SEA[1], SEA[3], SEA[5]], sx, sy, mx + (arm ? 0 : side * 2), my + (arm ? 3 : 0), ex, ey, arm ? 7 : 8, arm ? 4 : 5); }
                put(ctx, body()[looks], x, y + 2);
                for (let i = 0; i < 4; i++) { const p = b.parts[i], [ax, ay] = s.at[i]; put(ctx, ends()[i], x + ax, y + ay); const px = x + p.x; if (!p.alive) { box(ctx, SILVER[2], px, y - 40, 1, 7); continue; } const c = p.hurt > .4 ? WARN : SILVER[1]; for (let k = 0; k <= 14; k++) { const u = k / 14; box(ctx, c, x + HOLD[i] + (p.x - HOLD[i]) * sin(u * PI) * 1.4 + (ax - HOLD[i]) * u * u, y - 40 + (ay + 36) * u, 1, 3); } }
            };
        }

        /* ---------- Table Service: under one of the covers sits somebody who was not ordered, and would like to order ---------- */
        {
            own('cloche');
            const GUM = ['#fff0fa', '#ffa8dc', '#f060b8', '#a83088', '#50185c', '#240a30'];
            const cover = once(() => draw(54, 48, [
                [L([-3, -16, 1.8], [-2, -20, 1.6], [3, -22, 1.8], [7, -19, 1.4]), LIGHT, {}], [L([7, -19, 1.2], [11, -18, .7]), LIGHT, {v: -.1}], [E(-1, -15, 5, 2.4), LIGHT, {v: -.06}], // a swan to lift it by
                [cut(E(0, 10, 19.6, 24), P(-40, 11, 40, 11, 40, 60, -40, 60)), SILVER, {v: -.42, tex: (x, y) => { const a = x / (Math.sqrt(max(.02, 1 - ((y - 10) / 24) ** 2)) * 19.6), rib = abs(sin(a * 5.2)); return y > 3 && y < 8 ? (y < 4 || y > 7 ? -.12 : hypot((x + 60) % 7 - 3.5, y - 5.5) < 1.8 ? .16 : -.04) : a < -.42 && a > -.62 && y > -9 && y < 1 && y !== 0 ? .5 : hypot(x - 11, y + 2) < 1.8 ? -.2 : rib < .16 ? -.1 : 0; }}],
                [B(0, 12, 43, 4, 1.6), SILVER, {v: -.4, tex: x => floor(x + 60) % 4 === 0 ? -.1 : 0}]]));
            const cloth = tile((i, j) => { const a = i % 24 < 12, c = j % 24 < 12; return i % 24 === 0 || j % 24 === 0 ? '#6c6494' : a && c ? '#5a5284' : a || c ? '#463e70' : '#383060'; });
            const plate = once(() => draw(62, 16, [[E(0, 1, 27, 5), BONE, {v: -.42, tex: (x, y) => { const r = hypot(x / 27, (y - 1) / 5); return r > .8 ? (floor(atan2((y - 1) * 5.4, x) * 9 + 60) & 1 ? -.12 : .04) : r > .62 ? -.12 : 0; }}]]));
            const diner = once(() => [0, 1].map(k => draw(58, 54, [
                [melt(3, L([-4, 7, 6], [-10, 9.6, 5], [-16, 6, 4], [-16, 0, 2.8]), tufts(P(-13, -2, -20, -7, -15, -10, -10, -9, -10, -3), 1, 0, 3), L([-5, 7, 6], [-1, 0, 6.8], [4, -7, 5.4]), L([5, -8, 3.6], [13, -6.6, 1.4])), GUM, {tex: (x, y) => { const tail = x < -5 && sin(atan2(y - 3, x + 9) * 5) > .8, back = x > -6 && x < 3 && sin((y - x * .5) * 1.1) > .86; return (tail || back ? -.22 : 0) + (hypot(x + 1, y + 3) < 1.4 ? .14 : 0); }}],
                [L([3, 11, 1], [5, 13, 1], [7, 16, .7]), GUM, {v: -.2}], [L([-2, 12, 1], [-4, 14, 1], [-3, 17, .7]), GUM, {v: -.2}],
                [L([6, -11, .6], [13, -18 - k, .6], [21, -16, .5]), GUM, {v: .1}], [L([3, -12, .6], [6, -20, .6], [1, -24 + k, .5]), GUM, {v: .1}], [E(6, -11, 2.6), BONE, {v: .3}], dot(7, -10.8 + k, 1.2, DARK),
                [P(-3, -4, 9, -3, 11, 9, 4, 12, 0, 8), BONE, {v: .1, tex: (x, y) => floor((x + 40) / 2.4) + floor((y + 40) / 2.4) & 1 ? GUM[1] : 0}],
                [L([15, 7, .7], [16, -6 - k * 3, .7]), SILVER, {v: .2}], [P(13, -6 - k * 3, 19, -6 - k * 3, 19, -13 - k * 3, 13, -13 - k * 3), SILVER, {v: .2, tex: x => floor(x + 1) % 2 ? null : 0}], [melt(3, L([4, 2, 1.8], [10, 6, 1.8], [12, 2 - k * 2, 2]), L([12, 1 - k * 2, 3.2], [16, -4 - k * 2, 2.6]), L([12, 3 - k * 2, 2], [18, 1 - k * 2, 1.2])), GUM, {v: .1}]
            ])));
            LOOKS.cloche = (ctx, b, t, calm) => {
                const {x, y, s} = b; rug(ctx, b, cloth, y + 2, calm, 86, 30, '#241a44'); for (let i = 0; i < 3; i++) { const p = b.parts[i], up = i === s.who ? s.up : 0, px = x + p.x, py = y + p.y; put(ctx, plate(), px, py + 14); const guest = whole => { const art = diner()[calm ? 0 : floor(t * 1.7) & 1], left = round(px - art.width / 2), top = round(py + 1 - art.height / 2), hid = whole ? 0 : max(0, round(py + 12 - 24 * up) - top); ctx.drawImage(art, 0, hid, art.width, art.height - hid, left, top + hid, art.width, art.height - hid); if (b.hurt > .4) box(ctx, WHITE, px, py, 8, 6); }; if (up > .1 && up <= .9) guest(false); put(ctx, cover(), px, py - 24 * up); if (up > .9) guest(true); } // it leans out
            };
        }

        const VELVET = ['#ffc8e0', '#f06ca8', '#b03078', '#6c1c58', '#341034', '#180818'], SEA = ['#e0fff8', '#80e8d8', '#38a4a8', '#205c78', '#142c4c', '#0a1428'], GUM = ['#fff0fa', '#ffa8dc', '#f060b8', '#a83088', '#50185c', '#240a30'];

        /* ---------- Smaller Still: turned and painted travelers, one inside the other. A bear, a goose, a hedgehog and a mouse ---------- */
        {
            own('dolls');
            const FUR = ['#ffe0b8', '#d89c68', '#985c44', '#5c3440', '#301c30', '#180e1c'], SCALE = ['#f0ffb0', '#a8e870', '#48b068', '#206858', '#123848', '#081c28'];
            const seam = (list, more) => (x, y) => abs(y) < .6 ? DARK : y < 0 && y > -2.6 ? BONE[1] : more ? more(x, y) : 0, flower = (cx, cy, r, c) => (x, y) => { const d = hypot(x - cx, y - cy); return d < r * .32 ? LIGHT[1] : d < r * (.72 + .28 * cos(atan2(y - cy, x - cx) * 5)) ? c : 0; }, stripes = (n, c) => (x, y) => floor((y + 60) / n) % 2 ? c : 0;
            const four = once(() => [
                [0, 1].map(k => draw(66, 76, [ // the bear has the stick and the honey
                    [L([20, 0, 1.4], [21.4, 14, 1.5], [21, 28, 1.3]), FUR, {v: .1}], [L([20, 0, 1.4], [18, -4.4, 1.5], [14, -2, 1.2]), FUR, {v: .1}], [P(-8, -10, 4, -11, 13, -5, 18, 5, 18, 16, 12, 26, -2, 29, -15, 26, -21, 16, -21, 5, -16, -5), VELVET, {tex: seam(VELVET, (x, y) => y < 0 ? 0 : flower(-8, 13, 8.4, BONE[1])(x, y) || flower(8, 20, 5, SEA[1])(x, y) || (y > 25 ? LIGHT[2] : 0))}],
                    [melt(4, tufts(E(0, -19 + k, 11.4, 10.4 - k * .6), 1.8, .5, 3), E(-8, -26.6 + k * 1.6, 4, 4), E(6, -27 + k * 1.6, 3.4, 3.2), L([7, -16 + k, 5.4], [14, -14.6 + k, 3.6])), FUR, {v: .06, tex: (x, y) => { const v = y - k; return hypot(x + 7.6, v + 26) < 2.4 ? -.3 : v > -20 + (x - 6) * .24 && x > 5 && v < -9 ? .2 : M.fur(.4, .14)(x, y); }}], [E(17.4, -17 + k, 2.5, 2.1), [FUR[3], FUR[4], FUR[4], DARK, DARK, DARK], {}], dot(6.6, -20.6 + k, 1.4, DARK), stroke(FUR[4], .6, [8.6, -11.6 + k], [12, -11.4 + k], [15.8, -12.8 + k]),
                    [L([-10, -9.6, 2.4], [2, -7.2, 2.8], [10.4, -9.4, 2.4]), SEA, {tex: x => sin(x * 1.1) > .1 ? .3 : 0}], [L([-8, -8, 2.4], [-12, -3, 2.6], [-14 - k * 2, 2, 2]), SEA, {v: -.06}], [melt(2, E(9, 8, 6.4, 5.6), E(9, 4, 4.8, 2.4)), LIGHT, {v: -.12, tex: (x, y) => y < 3.6 ? [BONE, .1] : y < 6.4 + sin(x * 1.7) * 1.8 ? .16 : 0}], [L([-6, 3, 3.4], [-1, 7.4, 3.6], [5, 8, 2.8]), FUR, {v: .06, tex: M.fur(.4, .12)}], [B(-1.6, 29, 30, 4, 1.6), FUR, {v: -.06}]])),
                [0, 1].map(k => draw(56, 60, [ // the goose has a bonnet and a basket
                    [tufts(P(-10, 3, -17, -3 - k, -23, -5 - k * 2, -21, 4, -13, 13), 2, .8, 2), BONE, {tex: (x, y) => sin(x + y * 1.2) > .5 ? -.14 : 0}], [P(-7, -7, 4, -8, 11, -3, 14, 5, 13, 14, 7, 21, -3, 22, -12, 19, -16, 11, -15, 2), SEA, {tex: seam(SEA, (x, y) => y < 0 ? 0 : flower(-5, 9, 6.6, VELVET[1])(x, y) || (y > 18 ? LIGHT[2] : 0))}],
                    [melt(4, L([1, -5, 5.4], [1.6, -10 + k, 3.6], [4, -15 + k, 3.6]), E(5, -18 + k, 5.4, 4.8)), BONE, {v: .16, tex: (x, y) => y > -8 && sin(x * 1.2 + y * .5) > .7 ? -.1 : 0}], [P(9, -21 + k, 14, -19.4 + k, 20, -16.6 + k, 14, -14.8 + k, 9, -14.6 + k), LIGHT, {v: -.1, tex: (x, y) => abs(y - k + 17 - (x - 9) * .05) < .5 ? -.3 : 0}],
                    [P(-3, -11 + k, -5.4, -17 + k, -4, -24 + k, 3, -27.4 + k, 9.4, -23.6 + k, 5, -20 + k, 3, -13 + k), VELVET, {v: .1, tex: (x, y) => (floor(x + 60) + floor(y + 60) * 2) % 5 === 0 ? BONE[0] : 0}], [L([2, -12 + k, 1], [6, -10 + k, 1.6], [10, -7 + k * 2, .9]), VELVET, {v: .2}], dot(7, -18.8 + k, 1.2, DARK), [O(11, 3, 5, 5), FUR, {v: .1}], [P(5, 5, 17, 5, 16, 12, 11, 13.4, 6.4, 12), FUR, {tex: (x, y) => floor((x + 60) / 2) + floor((y + 60) / 2) & 1 ? -.2 : 0}], [E(9, 5, 2), VELVET, {v: .1}], [E(13, 5, 2), LIGHT, {}], [tufts(L([-4, 1, 2.6], [1, 5, 3.4], [7, 4.6, 2]), 1.4, .4, 2), BONE, {v: .06}], [B(-1, 22, 23, 3.4, 1.4), FUR, {v: -.06}]])),
                [0, 1].map(k => draw(48, 48, [ // the hedgehog has found an apple
                    [tufts(L([5, -14 + k, 3], [-4, -11 + k, 6.4], [-8, 0, 8], [-5, 11, 6]), 6, .9, 3), FUR, {v: -.14, tex: (x, y) => sin((x - y * .7) * 1.5) > .3 ? .2 : 0}], [P(-3, -6, 5, -7, 11, -2, 13, 6, 11, 13, 4, 16, -4, 14, -8, 6, -7, -2), LIGHT, {tex: seam(LIGHT, (x, y) => y < 0 ? 0 : flower(3, 8, 5.4, VELVET[2])(x, y) || (y > 13 ? VELVET[2] : 0))}],
                    [melt(4, E(3, -8 + k, 6, 5.6), L([6, -7.4 + k, 3.8], [11, -7 + k, 2.4], [15, -8 + k, 1.3])), FUR, {v: .26, tex: (x, y) => hypot(x - 1.4, y + 10 - k) < 2 ? -.3 : 0}], [E(16.4, -8.6 + k, 1.8), [FUR[3], FUR[4], DARK, DARK, DARK, DARK], {}], dot(7.6, -9.4 + k, 1.2, DARK), [melt(2, E(-10.6, -16 + k, 3.4, 4.2), E(-7, -16 + k, 3.4, 4)), VELVET, {v: .16}], [L([-9, -20 + k, .8], [-7, -22 + k, .8]), SCALE, {}], [E(-5.6, -21 + k, 2.4, 1.2, -.3), SCALE, {v: .1}], [L([0, 1, 2], [4, 4, 2.2], [9, 3, 1.6]), FUR, {v: .24}], [B(2, 16.4, 17, 3, 1.4), FUR, {v: -.06}]])),
                [0, 1].map(k => draw(40, 36, [ // and the mouse has the luggage
                    [L([-5, 8, 1], [-11, 9, .9], [-14, 4, .8], [-12, -1 - k, .6]), VELVET, {v: .1}], [P(-4, -4, 3, -4, 7, 1, 7.6, 7, 4, 11, -4, 11, -7.6, 7, -7, 1), SCALE, {tex: seam(SCALE, (x, y) => y > 8 ? LIGHT[1] : y > 0 && floor(x + 60) % 4 === 0 ? SCALE[0] : 0)}], [E(-4, -11 + k, 4, 4.4), SILVER, {tex: (x, y) => hypot(x + 3.6, y + 10.6 - k) < 2.2 ? [VELVET, .1] : 0}], [melt(3, E(0, -6 + k, 4.6, 4.2), L([2, -5.4 + k, 3], [8, -5 + k, 1.4]), E(2.4, -11 + k, 2.6, 3)), SILVER, {v: .06}], dot(9, -5.4 + k, 1.2, VELVET[2]), dot(3.8, -6.8 + k, 1, DARK), [B(8, 7, 9, 7, 1.4), FUR, {tex: x => abs(x - 8) < .8 ? LIGHT[1] : 0}], [O(8, 3, 2, 1.6), FUR, {v: -.1}], [L([1, 1, 1.4], [4, 4, 1.5], [7.4, 3.4, 1.3]), SILVER, {v: .1}], [B(0, 11.4, 13, 2.4, 1), FUR, {v: -.06}]]))
            ]);
            /* The rug they all stand on. */
            const carpet = tile((i, j) => { const u = i % 32 - 15.5, v = j % 24 - 11.5, d = abs(u) * .75 + abs(v); return j % 24 < 2 ? '#5c2450' : d < 3 ? '#8c5a4c' : d < 5 ? '#3c1c44' : d < 10 ? '#4a2c5c' : d < 11.4 ? '#6a4058' : '#33204c'; });
            LOOKS.dolls = (ctx, b, t, calm) => {
                const {x, y, s} = b, n = s.n, art = four().map(two => two[calm ? 0 : floor(t * 2.6) & 1]); rug(ctx, b, carpet, y + [22, 15, 10, 5][n], calm, [44, 36, 30, 24][n], 14, '#1c1030'); if (n && s.shed < .7) { const old = art[n - 1], half = old.height >> 1, k = s.shed / .7, w = old.width; ctx.drawImage(old, 0, 0, w, half, round(x - w / 2 - k * 36), round(y - half - k * 34 + k * k * 30), w, half); ctx.drawImage(old, 0, half, w, half, round(x - w / 2 + k * 36), round(y + k * k * 60), w, half); }
                put(ctx, art[n], x, y); if (b.hurt > .4) box(ctx, WHITE, x - 3, y + [12, 9, 7, 4][n], 6, 2);
            };
        }

        /* ---------- Twice Daily: that is how often it has to go out. A dachshund in a coat of two halves, with the treats inside ---------- */
        {
            own('pill');
            const COAT = ['#fffff0', '#f0ecc8', '#c8b890', '#807060', '#403844', '#1c1824'], HIDE = ['#fff0a0', '#ffd060', '#d08840', '#703c30', '#3c2028', '#1c1018'];
            const shine = (x, y) => y > -9.6 && y < -7.2 ? .3 : 0, hem = (e, c) => (x, y) => abs(x - e) < 1.2 ? c : shine(x, y);
            /* Head and ear, chest and leg are one skin; the ear comes a little late. */
            const front = once(() => [0, 1].map(k => draw(92, 70, [
                [melt(2, L([4, 8, 4.4], [6 - k * 3, 14, 3.2]), E(8.6 - k * 3, 17.6, 4, 2.4)), HIDE, {v: -.18}], [L([-16, 0, 13.4], [-2, .6, 13.6], [6, 0, 11.6]), COAT, {tex: (x, y) => abs(x - 7 + y * y * .012) < 1.5 ? [VELVET, .04] : shine(x, y) + (x > 0 && sin(y * .8 + x) > .86 ? -.12 : 0)}],
                [melt(5, L([7, 6, 6], [8 + k * 3, 12, 3.6], [9 + k * 3, 16.4, 2.8]), E(14 + k * 3, 17.6, 3.6, 2.4), L([7, 0, 9], [10, -8, 7.6], [12, -17, 7.4]), L([13, -18, 7], [21, -15.6, 4.8], [28.6, -13, 3])), HIDE, {v: .03, tex: (x, y) => (y > -13 + (x - 16) * .1 && x > 15 && y < -6 ? .16 : 0) + (x < 14 && y > -4 && y < 9 ? M.fur(.5, .12)(x, y) + .06 : 0) + (hypot(x - 13, y + 24.6) < 2 ? .1 : 0)}],
                [L([4, -6, 1.8], [11, -4.4, 2.2], [18.4, -8.4, 1.8]), VELVET, {v: .1}], [E(14.6, -2, 2.6), LIGHT, {v: .1}], [E(30.4, -15, 2.5, 2.1), [HIDE[3], HIDE[4], HIDE[4], DARK, DARK, DARK], {}], stroke(HIDE[4], .6, [18, -10.8], [23, -10.4], [28.4, -11.2], [29.6, -12.6]),
                [tufts(L([8, -23.6, 3], [4.4 - k, -17, 4.6], [3 - k * 2, -8, 5], [4 - k * 2, -3.6, 3]), 1.4, 0, 3), HIDE, {v: -.24, tex: M.fur(-.2, .14)}], dot(17, -19, 1.5, DARK), dot(16.4, -19.6, .6, HIDE[0]), stroke(HIDE[3], .6, [14, -23], [16.6, -24], [19.4, -22.8])
            ])));
            const back = once(() => [0, 1].map(k => draw(80, 70, [
                [melt(2, L([-6, 8, 4.6], [-6 + k * 3, 14, 3.2]), E(-3 + k * 3, 17.6, 4, 2.4)), HIDE, {v: -.18}], [L([-5, 0, 12.6], [4, .6, 13.6], [16, 0, 13.4]), VELVET, {tex: (x, y) => abs(x + 7 - y * y * .012) < 1.5 ? [COAT, .1] : shine(x, y)}],
                [melt(5, tufts(L([-11, -4, 4.4], [-19, -9, 3], [-25, -16 + k, 2.4], [-28 + k * 3, -25 + k * 2, .9]), 1, .5, 3), L([-10, 0, 6.6], [-9, 7, 7.4]), L([-11, 9, 5], [-13 - k * 3, 14, 3.4]), E(-10 - k * 3, 17.6, 4.4, 2.4)), HIDE, {v: .03, tex: (x, y) => M.fur(.4, .12)(x, y) + (y > 8 && x > -8 ? -.08 : 0)}]
            ])));
            /* The way it always goes: paving, with grass in the joints. */
            const lawn = tile((i, j) => { const row = floor(j / 16), u = (i + (row & 1) * 12) % 24, v = j % 16; return u < 2 || v < 2 ? (i * 5 + j * 3) % 7 < 3 ? '#2c5a48' : '#1c3c3c' : u < 4 || v < 4 ? '#4c4c74' : (i * 7 + j * 11) % 53 < 2 ? '#34345c' : row + floor(i / 24) & 1 ? '#40406a' : '#3a3a62'; });
            const treat = once(() => draw(14, 10, [[L([-2.4, .6, 1.2], [2.4, -.6, 1.2]), LIGHT, {}], [E(-3, -.6, 1.5), LIGHT, {}], [E(-2.6, 2, 1.5), LIGHT, {}], [E(3, -2, 1.5), LIGHT, {}], [E(3, .8, 1.5), LIGHT, {}]]));
            LOOKS.pill = (ctx, b, t, calm) => {
                const {x, y} = b, {split, DOSE} = b.def.aid, open = split(b.t), v = b.t % DOSE; rug(ctx, b, lawn, y + 10, calm, 66, 22, '#0c1c20'); const step = calm ? 0 : floor(t * 5) & 1, shake = v > 2.6 && v < 2.9 && !calm ? floor(t * 20) & 1 : 0;
                if (open > .05) for (let i = 0; i < 12; i++) { const a = i * 2.4 + (calm ? 0 : t * .8), r = 3 + i % 5 * 2.6; put(ctx, treat(), x + cos(a) * r * (1 + open * .4), y + sin(a) * r); }
                /* Each half shows its lining where it has been opened; the halves are cut straight, so nothing of a round end is left. */
                const half = (art, at, s) => { const px = round(x + at), py = round(y), w = art.width, h = art.height, edge = 14; if (s > 0) { const from = (w >> 1) - edge; ctx.drawImage(art, from, 0, w - from, h, px - edge, py - (h >> 1), w - from, h); } else { const to = (w >> 1) + edge; ctx.drawImage(art, 0, 0, to, h, px - (w >> 1), py - (h >> 1), to, h); } if (open > .05) { box(ctx, DARK, px - s * 14 - 1, py - 14, 3, 28); box(ctx, s > 0 ? COAT[2] : VELVET[1], px - s * 13 - 1, py - 13, 1, 26); } };
                half(back()[step], b.parts[1].x - shake, -1); half(front()[step], b.parts[2].x + shake, 1); if (b.hurt > .4) box(ctx, WHITE, x - 3, y - 2, 6, 4);
            };
        }

        /* ---------- Pop Quiz: the teacher is chewing. Gum is not allowed in class ---------- */
        {
            own('gum');
            const HIDE = ['#ffe8c0', '#d8b080', '#a07850', '#684838', '#382830', '#1c1420'], wool = M.fur(.6, .16);
            const camel = once(() => [0, 1, 2].map(k => { const jaw = k === 1 ? 2 : 0, far = k === 2 ? 3 : 0; return draw(124, 164, [
                [melt(7, tufts(L([15, -17, 8.4], [26, -19, 9.4], [36, -31, 10.4], [39, -52, 12.4], [35, -82, 15]), 3.4, -.3, 5), L([13, -16, 9.6], [6, -7, 8.6], [-1, 3, 7])), HIDE, {v: .03, tex: (x, y) => x > 22 || y < -30 ? wool(x, y) * 1.1 + (x + y * .2 > 30 ? -.1 : .04) : y > -1 + x * .5 ? .16 : hypot(x - 9, y + 3) < 3 ? -.08 : 0}], [L([25, -31, 3.4], [30, -21, 4], [30, -11, 3.6]), SILVER, {tex: (x, y) => floor((y + x * .5 + 90) / 3) & 1 ? GUM[2] : 0}], [L([30, -11, 3], [30.6, -2, 4.4], [32, 5, 3.6], [32, 9, 1]), GUM, {v: -.04, tex: (x, y) => floor((y - x * .7 + 90) / 4) & 1 ? SILVER[1] : 0}],
                [L([19, -25, 3.6], [28, -32, 2.6], [34, -33, 1]), HIDE, {v: .1}], [L([2, 9 + far, 6 + jaw * .3], [8 - jaw, 2, 5]), HIDE, {v: -.2}], [melt(4, L([10, -14, 8.6], [5, -6, 8.4], [-1, 3, 7]), E(-3, 5.6, 8, 6.4, .4)), HIDE, {v: .04, tex: (x, y) => y > 1.6 + sin(x * .7) * .8 - x * .1 ? .18 : hypot(x - 9, y + 1) < 3 ? -.12 : 0}], [tufts(L([15, -24, 4.6], [8, -23, 4.2], [4, -18, 2.4]), 2.6, .4, 3), HIDE, {v: -.16, tex: wool}], stroke(HIDE[4], .6, [-9.6, 4], [-7, 5]), stroke(HIDE[4], .5, [-9 + jaw, 10], [-3, 11.4 + far * .3], [4, 9 + far * .3]),
                [E(16, -25, 9.6, 5, -.1), SEA, {v: -.3}], [hard(-9, -28, 10, -38, 33, -33, 33, -31, 14, -23, -9, -26), SEA, {v: -.2, tex: (x, y) => y > -27.8 + (x < 14 ? (x + 9) * .13 : 3 - (x - 14) * .42) ? [SEA, -.4] : hypot(x - 13, (y + 31) * 1.6) < 1.8 ? SILVER[1] : .06}], [L([13, -31, .9], [-4, -28, .9], [-9, -25, 1], [-9.6, -21, 1], [-9.4, -15, 1]), SILVER, {v: .1, soft: true}], [L([-9.4, -16, 1.4], [-10, -10, 2]), GUM, {tex: x => floor(x + 60) & 1 ? -.2 : 0}],
                [L([14, -17, 1], [28, -26, 1.2]), GUM, {v: .1}], [O(2, -7, 6, 5), SILVER, {v: .14}], [L([7.4, -9, .7], [20, -17, .7]), SILVER, {}],
                ...(k === 2 ? [[E(-6, 6, 5, 3.4, .5), GUM, {v: .14}], [L([-9, 8, 1.4], [-11, 15, .9]), GUM, {}], [L([0, 11, 2.4], [2, 17, 1.2]), GUM, {v: .1}], [E(5, 1, 2.6, 2), GUM, {v: .2}]] : [[E(-2, 10.4, 3.4, 1.8), GUM, {v: .1}]])
            ]); }));
            const bubble = once(() => Array.from({length: 12}, (_, n) => { const r = 4 + n * 2, c = r + 2; return draw(c * 2 + 2, c * 2 + 2, [[E(0, 0, r, r), SEA, {flat: true, tex: (x, y) => { const d = hypot(x, y); return d > r - 1.6 ? SEA[1] : hypot(x + r * .42, (y + r * .42) * 1.4) < r * .2 ? WHITE : hypot(x - r * .3, y - r * .34) > r * .86 || hypot(x + r * .1, y + r * .1) > r * .9 ? SEA[2] : SEA[3]; }}]]); }));
            LOOKS.gum = (ctx, b, t, calm) => {
                const {x, y, s} = b, bare = s.bare > 0, r = 4 + 22 * min(1, s.k / b.def.aid.FULL), look = round(clamp((b.ship - x) / 30, -1, 1)); put(ctx, camel()[bare ? 2 : calm ? 0 : floor(t * 3) & 1], x, y);
                const ex = x + 2, ey = y - 7, white = b.hurt > .4 ? '#fff0a0' : WHITE; box(ctx, white, ex - 3, ey - (bare ? 3 : 1), 7, bare ? 6 : 4); box(ctx, DARK, ex - 1 + look, ey - (bare ? 1 : 0), 3, 3); box(ctx, DARK, ex - 4, ey - (bare ? 4 : 2), 9, 1); if (!bare) box(ctx, HIDE[2], ex - 3, ey - 4, 7, 2);
                if (!bare && b.entering <= 0) { put(ctx, bubble()[clamp(round((r - 4) / 2), 0, 11)], x, y + 10 + r); if (s.k > b.def.aid.FULL - .7) box(ctx, WARN, x - 2, y + 10 + r * 2 + 2, 4, 1); }
            };
        }
        return LOOKS;
    };
});

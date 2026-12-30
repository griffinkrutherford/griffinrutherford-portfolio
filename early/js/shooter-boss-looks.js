/*
 * How some of the first bosses look: painted figures with many materials, put together from the shapes of shooter-brush.js.
 * Nothing in here moves a boss, aims or can be hit: that stays with each boss in shooter-bosses.js and shooter-dream-bosses.js.
 * Every picture is painted once, before the fight; a frame only puts pictures together.
 *   looks(tools) gives {id: draw(ctx, boss, t, calm)}
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-brush.js'), require('./shooter-pixels.js'), require('./shooter-boss-looks-2.js')); else root.ShooterBossLooks = make(root.ShooterBrush, root.ShooterPixels, root.ShooterBossLooks2);
})(typeof self !== 'undefined' ? self : this, function (brush, pixels, second) {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, max, min, sqrt, atan2, PI} = Math, TAU = PI * 2, {E, B, P, L, O, cut, both} = brush;

    return function looks(tools) {
        const {paint, once, put, waver, gather, tone, clamp, smooth, telling, alive, part, own, ink, lump, DARK, WHITE, WARN, steady, snap, res, EDGE} = tools;
        const LOOKS = {}, see = (boss, x, reach = 60) => clamp(((boss.ship || 90) - x) / reach, -1, 1);

        /* ---------- The painter ---------- */
        /* Items from the back to the front: [shape, colors light to dark, {v, tex, flat, soft, air}].
           One light, from the upper left; a weaker one comes back from below right. Whoever stands in front throws a shadow on what is behind (not `air`),
           and the line round each thing is the darkest of its own colors. tex(x, y, d, nx, ny): a number is added, a color or null is taken as it is. */
        function draw(w, h, items) {
            if (res() > 1) return drawFine(w, h, items);
            const W = w + 2, H = h + 2, grid = new Array(W * H).fill(null), edge = new Array(W * H).fill(null), boxes = items.map(([s]) => s.box);
            const inside = (k, x, y) => { const b = boxes[k]; return x >= b[0] - 1 && x <= b[2] + 1 && y >= b[1] - 1 && y <= b[3] + 1 && items[k][0](x, y).d <= 0; };
            for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
                const x = i - W / 2 + .5, y = j - H / 2 + .5;
                for (let n = items.length - 1; n >= 0; n--) {
                    if (!inside(n, x, y)) continue; const [shape, list, o = {}] = items[n], {d, nx, ny} = shape(x, y), extra = o.tex ? o.tex(x, y, d, nx, ny) : 0; if (extra === null) continue;
                    edge[j * W + i] = list[list.length - 1]; if (typeof extra === 'string') { grid[j * W + i] = extra; break; }
                    if (d > -1 && !o.soft) { let behind = false; for (let k = n - 1; k >= 0 && !behind; k--) behind = inside(k, x, y); if (behind) { grid[j * W + i] = list[list.length - 1]; break; } }
                    let v = (o.v || 0) + extra + (o.flat ? .56 : .52 - nx * .2 - ny * .27 + (d > -2.6 && nx + ny < -.45 ? .15 : 0) + (d > -2.4 && nx * .8 + ny * .5 > .6 ? .15 : 0));
                    for (let k = n + 1; k < items.length; k++) if (!items[k][2]?.air && inside(k, x - 2, y - 3)) { v -= .17; break; }
                    grid[j * W + i] = tone(list, 1 - clamp(v), i, j); break;
                }
            }
            const at = (i, j) => i >= 0 && j >= 0 && i < W && j < H && grid[j * W + i] ? edge[j * W + i] : null;
            return paint(W, H, (x, y, i, j) => grid[j * W + i] || at(i, j - 1) || at(i - 1, j) || at(i + 1, j) || at(i, j + 1), null);
        }
        /* The same, painted larger: tools.res() pixels for each one, and the lines so much wider. */
        function drawFine(w, h, items) {
            const S = res(), U = w + 2, V = h + 2, W = U * S, H = V * S, far = EDGE * W, rim = -min(1, EDGE / S), boxes = items.map(([s]) => s.box);
            const inside = (k, x, y) => { const b = boxes[k]; return y >= b[1] - 1 && y <= b[3] + 1 && x >= b[0] - 1 && x <= b[2] + 1 && items[k][0](x, y).d <= 0; };
            const {grid, edge} = steady(W * H, () => ({grid: new Array(W * H).fill(null), edge: new Array(W * H).fill(null)}), ({grid, edge}, at) => {
                const x = (at % W + .5) / S - U / 2, y = (floor(at / W) + .5) / S - V / 2;
                for (let n = items.length - 1; n >= 0; n--) {
                    if (!inside(n, x, y)) continue; const [shape, list, o = {}] = items[n], {d, nx, ny} = shape(x, y), extra = o.tex ? o.tex(x, y, d, nx, ny) : 0; if (extra === null) continue;
                    edge[at] = list[list.length - 1]; if (typeof extra === 'string') { grid[at] = extra; break; }
                    if (d > rim && !o.soft) { let behind = false; for (let k = n - 1; k >= 0 && !behind; k--) behind = inside(k, x, y); if (behind) { grid[at] = list[list.length - 1]; break; } }
                    let v = (o.v || 0) + extra + (o.flat ? .56 : .52 - nx * .2 - ny * .27 + (d > -2.6 && nx + ny < -.45 ? .15 : 0) + (d > -2.4 && nx * .8 + ny * .5 > .6 ? .15 : 0));
                    for (let k = n + 1; k < items.length; k++) if (!items[k][2]?.air && inside(k, x - 2, y - 3)) { v -= .17; break; }
                    grid[at] = tone(list, 1 - clamp(v), x + U / 2, y + V / 2); break;
                }
            });
            return paint(U, V, (x, y) => { const i = floor((x + U / 2) * S), j = floor((y + V / 2) * S), at = j * W + i; return grid[at] || j >= EDGE && grid[at - far] && edge[at - far] || i >= EDGE && grid[at - EDGE] && edge[at - EDGE] || i < W - EDGE && grid[at + EDGE] && edge[at + EDGE] || j < H - EDGE && grid[at + far] && edge[at + far] || null; }, null);
        }
        const flip = (shape, x) => { const f = (a, b) => { const h = shape(2 * x - a, b); h.nx = -h.nx; return h; }; f.box = [2 * x - shape.box[2], shape.box[1], 2 * x - shape.box[0], shape.box[3]]; return f; };

        /* ---------- Materials ---------- */
        const rough = (x, y, s) => lump(x + 220, y + 220, s) - .5;
        const M = {
            /* Cloth that hangs from (cx, top): folds that open toward the hem. */
            folds: (cx, top, n = 5, deep = .2) => (x, y) => { const u = (x - cx) / (7 + (y - top) * .32), f = sin(u * n + sin(y * .09 + cx) * .9); return f * deep * clamp((y - top) / 14) + (f > .82 ? .06 : 0) + rough(x, y, 7) * .1; },
            /* Rows of small feathers. */
            down: (w = 5, h = 4, deep = .2) => (x, y) => { const row = floor((y + 200) / h), u = ((x + 200 + (row & 1) * w / 2) % w) / w - .5, k = ((y + 200) % h) / h + u * u * 1.6; return (k > .86 ? -deep : k < .3 ? deep * .5 : 0) + rough(x, y, 6) * .16; },
            fur: (dx = .3, deep = .22) => (x, y) => (lump((x - y * dx) * 2.2 + 300, y * .55 + 300, 3) - .5) * deep * 2,
            grain: (x, y) => sin(y * 1.5 + sin(x * .13) * 3 + rough(x, y * 3, 8) * 5) * .1 + rough(x * .4, y * 2, 3) * .16,
            metal: (x, y, d, nx, ny) => (abs(nx * .7 + ny * .7 + .42) < .13 ? .3 : 0) + (nx + ny > .5 ? -.12 : 0),
            both: (...all) => (x, y, d, nx, ny) => { let sum = 0; for (const f of all) { const v = f(x, y, d, nx, ny); if (typeof v !== 'number') return v; sum += v; } return sum; }
        };
        const C = {
            GOLD: ['#fffbd0', '#ffe07c', '#f0ac44', '#b8702c', '#74401f', '#3c1c1c'], BONE: ['#fffaf0', '#f4e4cc', '#d8b8a0', '#a88484', '#6c5064', '#34243c'],
            PLUM: ['#fbe6ff', '#d8b0f4', '#a878d8', '#7450ac', '#48327c', '#241a4c'], NIGHT: ['#d8dcff', '#9ca0ec', '#6c6cc4', '#484894', '#2c2c64', '#161638']
        };
        /* A line of whole pixels. */
        const wire = (ctx, color, points) => { ctx.fillStyle = ink(color); for (let i = 1; i < points.length; i++) { const [ax, ay] = points[i - 1], [bx, by] = points[i], n = max(1, round(max(abs(bx - ax), abs(by - ay)) * res())); for (let k = 0; k <= n; k++) ctx.fillRect(snap(ax + (bx - ax) * k / n), snap(ay + (by - ay) * k / n), 1, 1); } };

        /* ---------- 6. The Choir: a badger, a heron, a ram, a hare and a tortoise. Whoever sings holds the page up, and it shines ---------- */
        {
            own('b6');
            const {PLUM, GOLD, BONE} = C, LIGHT = ['#7dffd6', '#ff9ad0'];
            const FUR = ['#ffffff', '#dcdce8', '#a4a0bc', '#6c6488', '#403858', '#201830'], COAL = ['#9c94b4', '#6c6084', '#483c60', '#302444', '#1e142e', '#120a1e'], SLATE = ['#f0faff', '#b8d0e8', '#80a0cc', '#5470a8', '#344878', '#1a2448'], WOOL = ['#fffdf0', '#f8e8c8', '#e0bc98', '#b0847c', '#745468', '#3c2a48'];
            const RUST = ['#fff0d0', '#fcc890', '#e09058', '#a85c44', '#6c343c', '#381830'], HIDE = ['#f4f8c0', '#c8d484', '#90a85c', '#5c7850', '#384c48', '#1c2838'], SHELL = ['#ffe8b0', '#d8a868', '#a07048', '#6c4840', '#443040', '#22182c'], ROSE = ['#ffe4ec', '#fca4c0', '#d86494', '#983c74', '#5c2458', '#2c1034'], TEAL = ['#dcfff0', '#8ce4cc', '#48aca4', '#2c7484', '#1c4860', '#102438'];
            const WHITEISH = ['#ffffff', '#ffffff', '#f0faff', '#f0faff', '#b8d0e8', '#344878'];
            const shut = (x, y, side = 1) => [L([x - 2, y, .5], [x, y + 1.2, .6], [x + 2.4, y + .2 * side, .5]), COAL, {flat: true, v: -.5, soft: true, air: true}]; // eyes closed, listening
            /* A robe from the shoulders to a hem that is seen a little from above, with a stole and its fringe. */
            const robe = (w, top, low, trim, lean = 0) => {
                const folds = M.folds(lean * .4, top, 6, .22);
                return [
                    [P(-w * .55, top + 3, -w * .3, top, w * .3, top, w * .55, top + 3, w * .82 + lean, low - 3, w * .5 + lean, low, lean, low + 2, -w * .5 + lean, low, -w * .82 + lean, low - 3), PLUM, {tex: (x, y) => { const hem = low - 4 - ((x - lean) / w) ** 2 * 5; return y > hem && y < hem + 2 ? trim[(floor(x + 90) % 3) ? 1 : 3] : folds(x, y); }}],
                    ...[-1, 1].map(s => [P(s * w * .1, top, s * w * .4, top + 1, s * w * .34 + lean * .5, low - 10, s * w * .1 + lean * .5, low - 9), trim, {v: -.04, tex: (x, y) => { const k = floor(y + 90) % 9; return k < 1 ? trim[0] : k === 4 && floor(x + 90) % 3 === 1 ? GOLD[1] : folds(x, y) * .7; }}])
                ];
            };
            /* Two poses each: 0 waits, 1 sings. x and y count from the voice's place; the page comes later, in front. */
            const CAST = [
                /* The badger is the smallest and points its nose at every note. */
                n => { const up = n * 4; return [
                    ...robe(15, -7, 30, TEAL, -3),
                    [E(1, -7, 9, 5), WOOL, {tex: (x, y) => abs(sin(x * 1.1 + y * .3)) * .2 - .08}],
                    [E(-6, -21 - up * .2, 3.4, 3.4), COAL, {}], [E(-6, -21 - up * .2, 1.6, 1.7), ROSE, {v: -.1, soft: true}],
                    [L([-1, -15 - up * .2, 8.4], [7, -14 - up * .7, 5.4], [14, -14 - up * 1.4, 2.6]), FUR, {v: .1, tex: M.both(M.fur(-.5, .16), (x, y) => { const mid = -17.5 - up * .2 - (x + 6) * (up * .062) + (x > 4 ? (x - 4) * .22 : 0); return abs(y - mid) < 2.3 - max(0, x - 4) * .12 && x > -7 && x < 13 ? COAL[y < mid - .6 ? 1 : 3] : 0; })}],
                    [E(-3, -23 - up * .1, 2.6, 2.2), FUR, {v: .1}], shut(4, -15.5 - up * .55), [E(16, -14.6 - up * 1.5, 2, 1.7), COAL, {v: .12}],
                    [L([-7, -3, 4], [-9, -10, 3]), PLUM, {tex: M.folds(-8, -6, 6, .2)}]
                ]; },
                /* The heron: all neck. It tucks it away and waits. */
                n => { const neck = n ? [[0, -4, 5], [4, -14, 3.8], [2, -25, 3.2], [-1, -35, 3]] : [[0, -4, 5], [6, -11, 4], [7, -19, 3.4], [1, -24, 3.2]], [hx, hy] = n ? [-2, -37] : [-2, -25], a = n ? -.75 : .5, c = cos(a), s = sin(a), tip = (d, o) => [hx - d * c + o * s, hy + d * s + o * c]; return [
                    ...robe(16, -6, 36, GOLD, 0),
                    [P(hx + 2, hy - 2, hx + 9, hy - 6, hx + 17, hy - 5, hx + 9, hy - 3, hx + 14, hy, hx + 5, hy + 1), COAL, {}],
                    [L(...neck), SLATE, {tex: M.down(4, 4, .22)}], ...[0, 1, 2].map(i => [L([-3 + i * 3, -7 + i % 2, 2.4], [-5 + i * 4, 1 + i % 2 * 3, .8]), SLATE, {v: .16}]),
                    [E(hx, hy, 5, 4.2, -a * .6), SLATE, {v: .08, tex: M.down(4, 3, .14)}], [P(...tip(3, -2.4), ...tip(19, .2), ...tip(3, 2.6)), GOLD, {tex: (x, y) => abs((x - hx) * s + (y - hy) * c - .3) < .55 ? GOLD[4] : 0}], [L([hx - 3, hy - 1.4 - s, 1.3], [hx + 5, hy - 3, 1]), COAL, {soft: true}], [E(hx - 1.6, hy + .4, 1, 1), WHITEISH, {flat: true, v: .4, soft: true, air: true}]
                ]; },
                /* The ram has the deep voice, and horns to carry it. */
                n => { const up = n * 5, horn = []; for (let i = 0; i <= 11; i++) { const a = -2 + i * .56, r = 11.5 - i * .72; horn.push([-7 + cos(a) * r, -21 + sin(a) * r, 5 - i * .33]); } return [
                    ...robe(20, -5, 40, ROSE, 0),
                    ...[[-11, -5, 6], [11, -5, 6], [-6, -1, 6.5], [7, -1, 6.5], [0, -3, 7]].map(([x, y, r]) => [E(x, y, r, r * .85), WOOL, {tex: (u, v) => sin(hypot(u - x, v - y) * 2.1 + atan2(v - y, u - x)) * .13 + rough(u, v, 3) * .2}]),
                    [L([1, -23, 8.6], [7, -18 - up * .4, 6.8], [13, -13 - up, 4.8]), BONE, {tex: M.fur(.6, .16)}], [E(14.5, -11.5 - up, 4.4, 3.4, .5), WOOL, {v: .02, soft: true}], [L([15.6, -13 - up, .8], [17, -12 - up, .7]), COAL, {flat: true, v: -.4, soft: true, air: true}], shut(7, -20 - up * .4),
                    ...[[-1, -31, 5], [5, -31, 4.4], [2, -34, 4]].map(([x, y, r]) => [E(x, y, r, r * .8), WOOL, {tex: (u, v) => sin(hypot(u - x, v - y) * 2.1) * .14}]),
                    [L(...horn), GOLD, {tex: (x, y) => { const a = atan2(y + 21, x + 7), r = hypot(x + 7, y + 21); return abs((a * 3.6 + r * .22 + 30) % 1 - .5) < .17 ? -.26 : .04; }}], [L([-1, -15, 2.6], [-6, -9, 1.4]), BONE, {v: -.08}]
                ]; },
                /* The hare: one ear up. For the high notes, both. */
                n => { const up = 5 + n * 3; return [
                    ...robe(15, -6, 35, TEAL, 2), [L([2, -4, 5], [2, -14, 4.6]), RUST, {tex: M.fur(.3)}],
                    [L([5, -24 - up * .3, 3], n ? [10, -36, 3.6] : [11, -33, 3.6], n ? [12, -45, 1.6] : [18, -29, 3], n ? [12, -46, 1] : [20, -20, 1.4]), RUST, {v: -.1, tex: M.fur(.2, .16)}], [L([2, -24, 3], [1, -36, 3.8], [3, -46, 1.4]), RUST, {tex: M.fur(.1, .16)}], [L([1, -28, 1], [0, -36, 1.7], [2, -42, .6]), ROSE, {v: .1, soft: true}],
                    [E(1, -5, 10, 5.5), BONE, {tex: M.fur(.4, .3)}], [E(1, -17 - up * .4, 7.6, 7, -.3), RUST, {tex: M.fur(.5, .18)}], [L([-2, -15 - up * .5, 5], [-8, -13 - up, 3.6]), RUST, {soft: true, tex: M.fur(.7, .14)}], [E(-7, -11.5 - up, 3.6, 2.4), BONE, {soft: true, v: .1}], [E(-11.5, -14.4 - up, 1.4, 1.2), ROSE, {v: -.1}], shut(-3.5, -18 - up * .45, -1)
                ]; },
                /* The tortoise holds the lamp, and has sung this longer than anybody. */
                n => { const up = n * 3; return [
                    [E(8, 3, 16, 19, .15), SHELL, {tex: (x, y, d) => { const u = (x - 8) * .98 + (y - 3) * .15, v = y - 3, row = floor((v + 40) / 9), k = abs(((u + 80 + (row & 1) * 6) % 12) - 6), e = abs(((v + 40) % 9) - 4.5); return d > -3 ? .1 : k > 5.2 || e > 3.9 ? SHELL[4] : (k > 3 || e > 2.4 ? -.05 : .16) + rough(x, y, 3) * .15; }}],
                    ...robe(14, -4, 31, ROSE, -1),
                    [L([1, -1, 5.6], [-3, -8, 4.8], [-6, -14 - up, 4.4]), HIDE, {tex: (x, y) => sin(y * 1.7 + x * .5) * .14}],
                    ...[-6, -2, 2, 6].map((x, i) => [E(x + 1, -2 + (i % 3 ? 1 : 0), 3.6, 3), BONE, {v: .06}]),
                    [E(-9, -18 - up, 7.4, 5.6, .15), HIDE, {tex: (x, y) => rough(x, y, 2.6) * .4}], [P(-13, -21 - up, -19, -16 - up, -17, -13.5 - up, -11, -14 - up), HIDE, {v: .1, soft: true}], shut(-11.5, -19 - up, -1), [E(-15.6, -17.4 - up, .8, .7), COAL, {soft: true, air: true}],
                    [L([7, -2, 4], [9, -10, 3]), PLUM, {tex: M.folds(8, -6, 6, .2)}]
                ]; }
            ];
            const PLACES = [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]].map(([k]) => ({k, x: k * 25, y: 4 + abs(k) * 3})), ORDER = [1, 3, 0, 4, 2];
            const cast = CAST.map(make => [0, 1].map(n => once(() => draw(62, 96, make(n)))));
            /* The page of each voice, shut and dark or open and shining. */
            const paws = [FUR, SLATE, BONE, RUST, HIDE], pages = paws.map((fur, k) => [0, 1, 2].map(n => once(() => {
                const glow = n > 1 ? ['#ffffff', '#ffffff', LIGHT[1], LIGHT[1], '#a83c84', '#50205c'] : ['#ffffff', '#ffffff', LIGHT[0], LIGHT[0], '#2c9c98', '#184860'];
                const hands = y => [-1, 1].flatMap(s => [[L([s * 13, y + 4, 3.6], [s * 10, y + 1, 2.8]), PLUM, {tex: M.folds(s * 12, y - 4, 7, .18)}], [E(s * 8.6, y + 1, 2.8, 2.6), fur, {}]]);
                if (!n) return draw(34, 26, [[B(0, 1, 15, 14, 1.5, k % 2 ? .1 : -.1), C.NIGHT, {tex: (x, y) => abs(abs(x) - 5) < .6 || abs(abs(y - 1) - 4.6) < .6 ? GOLD[3] : hypot(x, y - 1) < 2 ? GOLD[2] : rough(x, y, 4) * .2}], ...hands(3)]);
                const sheet = s => [P(s * .2, -7, s * 5, -9.5, s * 11.5, -8, s * 11, 6, s * 5, 4.6, s * .2, 7), glow, {flat: true, v: .34, tex: (x, y) => { const a = abs(x), row = (y + 21 - (a > 5 ? (a - 5) * -.22 : (5 - a) * .5)) / 3.4, note = hypot(a - (s < 0 ? 7.4 : 4.6), y + (s < 0 ? 4 : 0)) < 1.3; return note ? glow[4] : a < 1 ? glow[3] : a > 2.4 && a < 10 && row - floor(row) < .28 && y > -7 && y < 4.6 ? glow[2] : 0; }}];
                return draw(36, 28, [[P(-12.5, -8, 0, -6, 12.5, -8, 12.5, 7.5, 0, 9, -12.5, 7.5), C.NIGHT, {}], sheet(-1), sheet(1), ...hands(5)]);
            })));
            const fork = once(() => draw(22, 30, [[L([0, 1, 1.4], [0, 13, 1.6]), GOLD, {tex: M.metal}], [cut(E(0, -4, 7, 9), B(0, -8, 7.4, 17, 3)), GOLD, {tex: M.metal}], [E(-1, 9, 3.6, 3), FUR, {}]]));
            const lamp = once(() => draw(24, 32, [[O(0, -11, 3.4, 1.4), GOLD, {}], [P(-7, -4, 0, -10, 7, -4), GOLD, {tex: M.metal}], [B(0, 2, 12, 12, 1), ['#ffffff', '#fff6c8', '#ffdc70', '#f0983c', '#a04c38', '#4c1c34'], {flat: true, tex: (x, y) => abs(abs(x) - 2.6) < .6 ? GOLD[4] : .4 - hypot(x, y - 3) * .07}], [B(0, 9, 14, 3, 1), GOLD, {tex: M.metal}], [E(-4, -10, 2.4, 3), HIDE, {}]]));
            const NAMES = ['v0', 'v1', 'v2', 'v3', 'v4'];
            LOOKS.b6 = (ctx, boss, t, calm) => {
                const {x, y, dying, phase} = boss, go = smooth(dying * 1.2);
                /* Threads run from every hem: they are what holds the sky shut. */
                for (let i = -11; i <= 11; i++) { const long = (13 + (i * i * 7) % 17) * (1 - go), from = y + 38 - abs(i) * .7, sway = calm ? 0 : sin(t * 1.1 + i * .9) * 2.2, x0 = x + i * 5.6; for (let q = 0; q < long; q += 2) { const f = q / long, px = round(x0 + sway * f * f + sin(q * .3 + i) * 1.2 * f), py = round(from + q); ctx.fillStyle = ink(f > .72 ? C.PLUM[4] : i % 3 ? C.PLUM[i & 1 ? 3 : 2] : GOLD[2]); ctx.fillRect(px, py, f < .3 && i % 3 ? 2 : 1, 2); } }
                for (const n of ORDER) {
                    const {k, x: dx, y: dy} = PLACES[n], p = part(boss, NAMES[n]), sings = !!p && p.alive && p.open && !boss.entering && !dying, breath = calm ? 0 : round(sin(t * 1.4 + k * 1.1) * .8), px = x + dx, ax = px + (n === 3 ? 3 : n === 2 ? -2 : 0), py = y + dy + breath, art = cast[n][sings ? 1 : 0]();
                    if (dying) { waver(ctx, art, ax + k * go * 14, py - go * 10, dying * 6, t * .4, dying); continue; } if (boss.entering > .02) { waver(ctx, art, ax, py, 0, t, boss.entering); continue; }
                    if (n === 0 && alive(boss, 'left')) put(ctx, fork(), x - 58, y - 20 + breath); if (n === 4 && alive(boss, 'right')) put(ctx, lamp(), x + 58, y - 19 + breath);
                    put(ctx, art, ax, py);
                    const hue = 1 + ((k + phase) & 1), book = sings && boss.hurt > .4 ? white : pages[n][sings ? hue : 0]; put(ctx, book(), px, y + dy + (sings ? 0 : 3) + breath);
                    if (sings && !calm) for (let i = 0; i < 2; i++) { const q = (t * .7 + i * .5 + n * .3) % 1, sx = round(px + (i ? 8 : -8) + sin(q * 5 + n) * 3), sy = round(y + dy - 10 - q * 16); ctx.fillStyle = DARK; ctx.fillRect(sx - 1, sy - 1, 4, 4); ctx.fillStyle = ink(LIGHT[hue - 1]); ctx.fillRect(sx, sy, 2, 2); }
                }
                if (telling(boss)) gather(ctx, x, y + 14, boss.attack.p, t, boss.attack.id === 'breath' ? '#ff9ad0' : '#7dffd6', 30);
            };
            const white = once(() => draw(36, 28, [[P(-12.5, -8, 0, -6, 12.5, -8, 12.5, 7.5, 0, 9, -12.5, 7.5), C.NIGHT, {}], ...[-1, 1].map(s => [P(s * .2, -7, s * 5, -9.5, s * 11.5, -8, s * 11, 6, s * 5, 4.6, s * .2, 7), [WHITE, WHITE, WHITE, WHITE, WHITE, C.NIGHT[4]], {flat: true}])]));
        }

        /* ---------- 3. The Index: an old ibis that looks everything up, and the two pages it is never done with ---------- */
        {
            own('b3');
            const INKS = [['#bfe4ff', '#5fa8f0', '#2f5fc0', '#1c2f78'], ['#ffd0b0', '#ff7a4a', '#c04e48', '#6a1a34']], PAPER = ['#fffdf2', '#f6e8cc', '#dcc49a', '#a8845c'], OLD = ['#eedfc4', '#e0ceac', '#ccb48c', '#947050'], FAINT = ['#b4bcc8', '#dcb098'];
            const WINE = ['#ffb4a8', '#d86068', '#a03850', '#6c2444', '#401838', '#200c24'], {GOLD} = C, IVORY = ['#ece4d8', '#d4c8c8', '#b8aebc', '#9a90ae', '#746c94', '#302850'], QUILL = ['#c0b8f0', '#8478c4', '#584c94', '#382c68', '#201844', '#100a28'], FACE = ['#a8a0cc', '#6c608c', '#443860', '#2c2044', '#1c122e', '#0e081c'];
            /* What is drawn on a page says its color once more: waves on the blue one, flames on the red one. */
            const waves = (u, v) => { for (let k = 0; k < 3; k++) { const w = v + 10 - k * 9 + 2.6 * abs(cos(u * .26 + k * .5)); if (w > 0 && w < 3.8) return w < 1.3 ? 1 : 2; } return 0; };
            const flames = (u, v) => { for (const [cx, h] of [[-9, 13], [0, 20], [9, 15]]) { const k = (9 - v) / h; if (k < 0 || k > 1) continue; const w = 5.4 * sin(PI * Math.pow(k, .62)) * (1 - k * .3), q = u - cx - 2.4 * sin(k * 4 + cx) * k; if (abs(q) < w * .42) return 2; if (abs(q) < w) return 1; } return 0; };
            const page = (side, hue, gentle) => paint(50, 60, (x, y, px, py) => {
                const u = side < 0 ? 49 - px : px, curl = 4.2 * sin(u / 50 * PI) - 1, top = 4 - curl, end = 55 - curl, paper = gentle ? OLD : PAPER, ink = INKS[hue]; if (py < top) return null;
                if (py > end) return py < end + 4 && u > 1 && u < 49 ? paper[floor(py - end) & 1 ? 2 : 3] : null; // the pages underneath
                const v = py - top, light = .12 + (u < 6 ? (6 - u) * .07 : 0) + u / 260 + v / 330 + rough(px, py, 9) * .06, frame = min(47 - u, v - 1, 49 - v), at = floor(u * .9 + v * .9) % 5;
                if (u > 48.5) return paper[3]; if (frame < 5 && u > 3) { if (frame < 1) return ink[3]; if (frame > 4) return ink[3]; const corner = u > 39 && (v < 9 || v > 41); return corner ? tone(GOLD, .2 + (u - 40 + (v % 41)) / 30, px, py) : v < 6 || v > 43 ? at < 1 && !gentle ? ink[1] : ink[2] : ink[2]; } // a border of leaves, gold at the corners
                const what = (hue ? flames : waves)(u - 25, v - 24); if (v > 10 && v < 37 && u > 9 && u < 41 && what) return gentle ? FAINT[hue] : what === 2 ? ink[1] : ink[2];
                const word = (floor(u) + floor(v / 3) * 5) % 9; if (u > 8 && u < 41 && (v > 6.6 && v < 8 || v > 39 && v < 40.2 || v > 42 && v < 43.2) && word > 1) return gentle ? FAINT[hue] : ink[2];
                return tone(paper, light, px, py);
            }, INKS[hue][3]);
            const pages = once(() => [page(-1, 0), page(1, 1)]), old = once(() => [page(-1, 0, true), page(1, 1, true)]);
            /* The other side of the leaf: marbled paper, as ink floats on water and is combed. Whatever is marbled is shut. It is dim: a pattern that sways must not blink. */
            const VEIN = ['#3a62b4', '#a8484c'], comb = (hue, u, v) => { const q = u + 3.4 * sin(v * .42) + 1.6 * sin(v * .9 + u * .2), near = abs((v * .62 + 4.6 * abs(sin(q * .262)) + 40) % 7 - 3.5); return near < .6 ? VEIN[hue] : tone([INKS[hue][3], '#170d2a'], .15 + near * .22, floor(u) + 60, floor(v) + 60); };
            const backs = once(() => [0, 1].map(hue => paint(50, 60, (x, y, px, py) => {
                const u = hue ? px : 49 - px, curl = 4.2 * sin(u / 50 * PI) - 1, top = 4 - curl, end = 55 - curl; if (py < top) return null; if (py > end) return py < end + 4 && u > 1 && u < 49 ? OLD[floor(py - end) & 1 ? 2 : 3] : null;
                const v = py - top, frame = min(47 - u, v - 1, 49 - v); return frame < 1 ? INKS[hue][3] : frame < 3 && u > 3 ? GOLD[u > 39 && (v < 9 || v > 41) ? 2 : 3] : comb(hue, u, v);
            }, INKS[hue][3])));
            const card = once(() => [0, 1].map(shut => { const hue = 0; return paint(44, 36, (x, y, px, py) => { const ink = INKS[hue], edge = min(21.5 - abs(x), 17.5 - abs(y)); if (y < -14 && x < 4) return null; if (y < -11 && x < 4 || edge < 1.2) return ink[2]; if (edge < 3) return edge < 2 ? ink[1] : ink[0]; if (shut) return comb(hue, x + 25, y + 25); const what = (hue ? flames : waves)(x * 1.1, y - 1); return what ? ink[what === 2 ? 1 : 2] : tone(PAPER, .05 + (x + y + 30) / 160, px, py); }, INKS[hue][3]); }));
            const cover = once(() => draw(112, 66, [[P(-54, -29, 0, -25, 54, -29, 55, 28, 4, 32, -4, 32, -55, 28), WINE, {tex: (x, y, d) => d > -2 ? GOLD[abs(x) > 50 ? 3 : 2] : d > -3 ? GOLD[4] : rough(x, y, 5) * .3}], ...[[-51, -26], [51, -26], [-51, 25], [51, 25]].map(([x, y]) => [E(x, y, 5, 5), GOLD, {tex: M.metal}])]));
            /* The bird, from behind the book: a cloak of feathers, every one of them a pen. */
            const plume = (x0, y0, x1, y1, r, list = QUILL) => { const a = atan2(y1 - y0, x1 - x0), mx = (x0 + x1) / 2 - sin(a) * 3, my = (y0 + y1) / 2 + cos(a) * 3; return [L([x0, y0, r * .5], [mx, my, r], [x1, y1, .7]), list, {tex: (x, y) => { const c = cos(a), s = sin(a), v = (y - my) * c - (x - mx) * s, u = (x - mx) * c + (y - my) * s; return abs(v + u * u * .004) < .7 ? .34 : (floor(u * 1.1 + abs(v) * 1.4 + 90) % 4 === 0 ? -.2 : 0) + (v < 0 ? .08 : -.06); }}]; };
            const body = once(() => draw(150, 110, [
                plume(44, 10, 70, 40, 5), plume(42, 14, 62, 47, 5), plume(38, 16, 52, 50, 5), plume(46, 4, 73, 30, 5), plume(47, -4, 72, 17, 4.6),
                [L([24, 30, 2.4], [20, 42, 1.8]), FACE, {v: .1}], [L([20, 42, 1.5], [12, 46, 1.2]), FACE, {v: .14}], [L([20, 42, 1.5], [27, 46, 1.2]), FACE, {v: .1}], [L([20, 42, 1.5], [20, 48, 1.2]), FACE, {v: .1}], [L([36, 28, 2.4], [40, 38, 2], [34, 45, 1.6]), FACE, {v: .06}], [L([34, 45, 1.4], [28, 49, 1]), FACE, {}], [L([34, 45, 1.4], [40, 49, 1]), FACE, {}],
                [E(47, -4, 19, 31, -.12), IVORY, {tex: M.down(7, 6, .24)}],
                ...[0, 1, 2, 3, 4, 5].map(i => plume(50 + i * 1.6, -20 + i * 7, 67 - abs(i - 2), 6 + i * 7, 4.6, i & 1 ? IVORY : QUILL)),
                ...[0, 1, 2, 3].map(i => plume(-30 - i * 5, 24 - i * 2, -52 - i * 4, 40 - i * 7, 3.6)) // the other wing carries the book from below
            ]));
            /* Its neck comes over the top, and the bill is the finger that goes along the lines. 0 left page, 1 right page, 2 the card. */
            const heads = once(() => [[[-14, -27], 2.35], [[10, -28], 1.95], [[2, -27], 1.75]].map(([[hx, hy], a], n) => [0, 1].map(shut => once(() => {
                const c = cos(a), s = sin(a), bill = []; for (let i = 0; i <= 6; i++) { const k = i / 6, q = a - .6 + k * .8; bill.push([hx + cos(a) * 5 + cos(q) * k * 27, hy + sin(a) * 3 + sin(q) * k * 27, 3.8 - k * 2.5]); }
                return draw(156, 92, [
                    [L([58, -14, 6], [56, -24, 9], [47, -35, 5.4], [33, -40, 3.8], [hx + 13, hy - 7, 3.7], [hx + 3, hy - 1, 4]), IVORY, {tex: M.down(4, 4, .16)}], [L([hx + 17, hy - 9, 3.6], [hx + 9, hy - 5, 4.2], [hx + 2, hy, 4.8]), FACE, {v: .14, soft: true}],
                    ...[0, 1, 2, 3, 4, 5, 6].map(i => { const u = i / 6, x = 47 + u * 17, y = -31 + u * 15; return [L([x, y, 2.6], [x + 5 + u * 3, y - 1 + u * 7, .6]), IVORY, {tex: M.down(3, 3, .16)}]; }), // the ruff stands up off the nape
                    [L(...bill), FACE, {v: .12, tex: (x, y, d, nx, ny) => nx + ny < -.3 ? .26 : 0}], [E(hx, hy - .4, 8.4, 6.6, a - 1.2), FACE, {v: .12}], ...[[-12, 2], [-9, 7], [-5, 11]].map(([u, v]) => [L([hx + 4, hy - 4, 1.7], [hx + v + 5, hy + u, .7]), QUILL, {v: .1}]),
                    [L([hx - 3.4, hy - 1.6, .6], [hx + 3, hy - 2, .6]), FACE, {flat: true, v: -.4, soft: true, air: true}], ...(shut ? [] : [[E(hx - .4, hy - .2, 2.7, 1.5), GOLD, {flat: true, v: .3, air: true, soft: true, tex: (x, y) => abs(x - hx + 1) < 1 ? FACE[5] : 0}]]),
                ]);
            }))));
            const ribbon = once(() => draw(16, 34, [[L([0, -14, 2], [2, 2, 2.2], [-1, 12, 2.4]), WINE, {v: .16, tex: M.folds(0, -14, 5, .2)}], [E(-1, 14, 3, 2.4), GOLD, {}]]));
            /* Which page is open: the same clock as in shooter-bosses.js. */
            const TURN = 5, HINT = .8, BLINK = 1.5, forced = b => (b.s?.forced || 0) > 0;
            LOOKS.b3 = (ctx, boss, t, calm) => {
                const {x, y, dying} = boss, last = boss.phase > 1, art = (boss.gentle || last ? old : pages)(), back = backs(), time = boss.t % TURN, now = last ? 0 : floor(boss.t / TURN) & 1, close = boss.entering > 0 ? smooth(boss.entering) : 0, k = boss.t < TURN || last || calm || close ? 1 : time / .7, bare = s => last || s === now || forced(boss) || k < 1, asleep = last && time >= TURN - BLINK && !forced(boss), top = round(y - 31), mid = round(x), tell = telling(boss);
                if (dying > 0) {
                    /* The pages come loose, line by line, and go up. It looks after them. */
                    if (dying < .75) { waver(ctx, body(), x, y + dying * 12, 0, t, dying * 1.3); waver(ctx, cover(), x, y + dying * 30, dying * 4, t, dying * 1.3); waver(ctx, heads()[2][1](), x, y - dying * 8, 0, t, dying * 1.3); }
                    for (let s = 0; s < 2; s++) { const a = art[s]; for (let r = 0; r < 12; r++) { const late = clamp(dying * 2.2 - r * .08), up = late * late * 130; ctx.drawImage(a, 0, r * 5, 52, 5, round(x + (s ? 0 : -52) + sin(r * 2 + late * 6) * late * 26), round(y - 30 + r * 5 - up), 52, 5); } }
                    return;
                }
                const step = calm ? 0 : round(sin(t * 1.3)), arrive = close > .02 ? close : 0; if (arrive) waver(ctx, body(), x, y, 0, t, arrive); else put(ctx, body(), x, y + step);
                put(ctx, cover(), x, y + 1); if (!close) put(ctx, ribbon(), x + 3, y + 43 + step);
                const wide = round(52 * (1 - close * .86)); for (const s of [0, 1]) {
                    const leaf = (bare(s) ? art : back)[s], left = s ? mid : mid - wide;
                    if (wide === 52) ctx.drawImage(leaf, left, top);
                    else ctx.drawImage(leaf, 0, 0, 52, 62, left, top, wide, 62);
                } // the page it has just read stays under the leaf that comes down on it
                if (k < 1) { const c = cos(k * PI), s = c > 0 ? now : 1 - now, w = max(1, round(abs(c) * 52)); ctx.drawImage(back[s], 0, 0, 52, 62, s ? mid : mid - w, top - round(sin(k * PI) * 7), w, 62); }
                /* The leaf that turns next lifts its corner first. */
                const ahead = last || calm || close ? 0 : clamp((time - TURN + HINT) / HINT); if (ahead > 0 && !bare(1 - now)) { const s = 1 - now, n = round(4 + ahead * 12), cx = mid + (s ? 46 : -47), cy = top + 54; for (let i = 0; i < n; i++) { ctx.fillStyle = PAPER[i > n - 4 ? 0 : 1]; ctx.fillRect(s ? cx - (n - i) : cx, cy - i, n - i + 1, 1); ctx.fillStyle = INKS[s][3]; ctx.fillRect(cx + (s ? -1 : 1) * (n - i), cy - i, 1, 1); } }
                /* In the last chapter it takes one card out, and that one is about you. While it dozes the card lies on its face. */
                if (last) put(ctx, card()[asleep ? 1 : 0], x, y);
                const n = last ? 2 : now, shut = asleep || boss.hurt > .4 || (t * .19) % 1 > .97 ? 1 : 0, head = heads()[n][shut](); if (arrive) waver(ctx, head, x, y, 0, t, arrive); else put(ctx, head, x + (calm ? 0 : round(sin(t * 2.2) * 1.4)), y + (tell ? 3 : 0) - step - (last ? 5 : 0));
                if (boss.hurt > .4 && !close) { ctx.fillStyle = WHITE; for (const s of last ? [0] : [-1, 1].filter(s => bare(s > 0 ? 1 : 0))) { const w = last ? 19 : 22, h = last ? 15 : 24, cx = mid + s * 26, cy = round(y - (last ? 0 : 2)); ctx.fillRect(cx - w, cy - h, w * 2, 1); ctx.fillRect(cx - w, cy + h, w * 2, 1); ctx.fillRect(cx - w, cy - h, 1, h * 2); ctx.fillRect(cx + w, cy - h, 1, h * 2); } }
                if (tell) gather(ctx, x, y + 26, boss.attack.p, t, boss.attack.id === 'flutter' ? '#ff7a4a' : '#5fa8f0');
            };
        }

        /* ---------- 4. The Gardener: a sloth that has not moved for so long that it is the garden ---------- */
        {
            own('b4');
            const MOSS = ['#8c9c64', '#788854', '#687c54', '#5a6e52', '#485a4e', '#1c2434'], MASK = ['#f0dcb0', '#dcc09a', '#c4a482', '#a08474', '#6c5864', '#30263c'], CLAW = ['#d8c8c8', '#b8a8b4', '#9c8ca0', '#7c6c8c', '#544c6c', '#28203c'], STRAW = ['#f8e09c', '#ecc470', '#d8a850', '#b88444', '#84583c', '#3c2430'], BARK = ['#c49c7c', '#a07860', '#805c50', '#60464a', '#3e2e3c', '#1c1424'], POT = ['#ffe0c0', '#f4a878', '#cc7050', '#944848', '#5c3044', '#2c1830'];
            const PETAL = ['#f0a8dc', '#e27cc6', '#dc64b8', '#cc54a8', '#ac4094', '#581c68'], LATE = ['#f0b470', '#e08c54', '#dc7848', '#c8624a', '#ac4c50', '#582048'], LEAF = ['#b4d87c', '#84b850', '#5c9c44', '#34743c', '#1e4c38', '#0c2428'], HEART = ['#fff8b0', '#fff088', '#ffe468', '#f8d458', '#a85c30', '#582c30'];
            const hair = M.fur(.5, .22), leaf = (x, y, a, long = 7, list = LEAF) => { const c = cos(a), s = sin(a); return [L([x, y, 1], [x + c * long * .45, y + s * long * .45, long * .3], [x + c * long, y + s * long, .4]), list, {tex: (u, v) => abs((v - y) * c - (u - x) * s) < .6 ? .2 : 0}]; };
            const daisy = (x, y, list = MASK, r = 2.6) => [E(x, y, r + .7, r * .9 + .6), list, {v: .2, soft: true, air: true, tex: (u, v) => hypot(u - x, v - y) < 1.2 ? HEART[2] : 0}];
            const hooks = (x, y, s = 1) => [-3.4, 0, 3.4].map(k => [L([x + k, y + 1, 1.6], [x + k + s, y - 5, 1.5], [x + k + s * 3.4, y - 7, .7]), CLAW, {}]);
            /* What hangs behind the flower: the bough, two limbs over it, the long back, everything that has settled there. */
            const back = once(() => draw(140, 104, [
                [L([-62, -37, 3], [-30, -33, 4.4], [10, -36, 4.6], [44, -31, 4], [64, -35, 2.4]), BARK, {tex: (x, y) => M.grain(y * 3, x * .5)}], [L([44, -31, 2.6], [56, -24, 1.4]), BARK, {}], leaf(56, -24, .6, 9), leaf(60, -35, -.3, 9), leaf(-60, -37, 2.8, 9), leaf(-46, -36, -2.2, 8), leaf(8, -39, -1.2, 7),
                [L([30, 6, 11], [38, -12, 8], [31, -30, 6]), MOSS, {tex: hair}], ...hooks(30, -32, -1),
                [L([-32, 0, 14], [-18, 18, 17], [4, 24, 17], [24, 16, 16], [33, 4, 13]), MOSS, {tex: hair}],
                [L([-14, 35, 4], [2, 40, 5], [18, 34, 4]), LEAF, {tex: (x, y) => rough(x, y, 2.4) * .7}], [L([-8, 40, 1], [-9, 47, .7]), LEAF, {}], [L([3, 43, 1], [4, 51, .7]), LEAF, {}], [L([13, 39, 1], [12, 45, .7]), LEAF, {}], daisy(-12, 34), daisy(-4, 39, PETAL), daisy(15, 34, PETAL), daisy(23, 28), daisy(8, 38),
                ...[[36, 15, 5], [42, 9, 3.6]].flatMap(([x, y, r]) => [[L([x, y + 5, 1.8], [x, y, 1.5]), MASK, {}], [cut(E(x, y, r, r * .8), B(x, y + r, r * 3, r * 1.6)), POT, {tex: (u, v) => (floor(u * 1.2 + 90) * 3 + floor(v + 90) * 5) % 9 < 2 ? .4 : 0}]]),
                [L([-28, -4, 9], [-22, -18, 6.6], [-16, -30, 5.4]), MOSS, {tex: hair}], ...hooks(-16, -31, 1)
            ]));
            /* Its head, under the hat, asleep or nearly. Two breaths. */
            const head = once(() => [0, 1].map(up => draw(64, 56, [
                [E(3, 7, 14, 12, .3), MOSS, {tex: hair}], [E(-3, 9, 11.5, 8.6, .3), MASK, {v: .06, tex: M.fur(.2, .1)}], [L([-5, 12 - up, 6], [-10, 13 - up, 5]), MASK, {v: .14, soft: true}],
                [L([-5, 7, 2.2], [1, 9, 3], [7, 15, 1.4]), BARK, {soft: true, air: true, tex: hair}], [L([-5, 8, .6], [-2.6, 9.6, .7], [0, 8.6, .5]), BARK, {flat: true, v: -.6, soft: true, air: true}],
                [E(-14, 10.4 - up, 3, 2.2), BARK, {v: -.06}], [L([-12, 16 - up, .5], [-7, 17.6 - up, .5], [-1, 15, .5]), BARK, {flat: true, v: -.2, soft: true, air: true}],
                [E(2, -2, 25, 6.4, .16), STRAW, {tex: (x, y) => { const r = hypot((x - 2) / 25, (y + 2 - x * .16) / 6.4); return abs((r * 7) % 1 - .5) < .16 ? -.14 : (floor(atan2(y + 2, (x - 2) / 3) * 9) & 1) * .07; }}], [E(4, -8, 12, 9, .16), STRAW, {tex: (x, y) => abs((y + x * -.16) * .8 % 2) < .6 ? -.1 : (floor(x + 90) & 1) * .05}], [L([-8, -6, 1.8], [5, -3.6, 2.2], [16, -2.6, 1.6]), PETAL, {v: -.12, tex: (x, y) => sin(x) * .1}],
                leaf(12, -10, -.9, 9), leaf(13, -8, -.1, 9), daisy(13, -9, PETAL, 4), daisy(7, -13, LATE, 3), daisy(-13, -2, MASK, 2.2)
            ])));
            /* The flower it keeps in its lap: shut, opening, open. In autumn it loses petals. */
            const bloom = once(() => [[PETAL, 0], [LATE, 0], [LATE, 3]].map(([list, lost]) => [0, 1, 2].map(n => once(() => {
                const items = [], ring = (count, r, long, w, from, v) => { for (let i = 0; i < count; i++) { if (lost && (i * 7 + count) % 5 < lost - 1 && r > 6) continue; const a = from + i / count * TAU, c = cos(a), s = sin(a) * .84; items.push([L([c * r * .5, s * r * .5, w * .5], [c * (r + long * .55), s * (r + long * .55), w], [c * (r + long), s * (r + long), w * .34]), list, {v, tex: (x, y) => { const q = (y * c - x * s) / w; return abs(q) < .14 ? .16 : abs(abs(q) - .5) < .1 ? -.12 : (hypot(x, y) - r - long * .5) / 90; }}]); } };
                if (n) { for (let i = 0; i < 7; i++) items.push(leaf(cos(i * .9 + .3) * 16, sin(i * .9 + .3) * 13, i * .9 + .3, 15)); ring(11, 12, n > 1 ? 21 : 14, 6.6, .1, -.1); ring(9, 9, n > 1 ? 14 : 11, 6, .45, .03); ring(7, 6, n > 1 ? 8 : 9, 5, .1, .12); if (n > 1) items.push([E(0, 1, 11.5, 9.5), HEART, {tex: (x, y) => { const q = hypot(x / 11.5, (y - 1) / 9.5); return q > .82 ? -.1 : abs(q - .5) < .07 ? -.08 : .06; }}]); }
                else { for (let i = 0; i < 5; i++) items.push(leaf(cos(i * 1.05 - .5) * 9, 8 + sin(i * 1.05 - .5) * 5, i * 1.05 - .5, 15)); for (const [x, w, a] of [[-9, 9, -.3], [9, 9, .3], [-4, 9, -.12], [5, 8, .16]]) items.push([L([x * .7, 12, w * .7], [x, 0, w], [x * .3 + a * 4, -17, 1.4]), list, {tex: (u, v) => abs((u - x * (1 - (12 - v) / 40)) * .5 % 2) < .3 ? -.12 : 0}]); for (const x of [-9, 0, 9]) items.push([L([x, 15, 4.4], [x * 1.2, 6, 3.4], [x * 1.1, -2, .6]), LEAF, {tex: (u) => abs(u - x * 1.1) < .6 ? .2 : 0}]); }
                return draw(82, 70, items);
            }))));
            const paw = once(() => [-1, 1].map(s => draw(50, 34, [[L([-s * 18, -8, 8], [-s * 4, -4, 6.4], [s * 8, -5, 5]), MOSS, {tex: hair}], ...[-3, 0, 3].map(k => [L([s * 9 + k, -5, 1.6], [s * 12 + k, 0, 1.4], [s * 11 + k, 4, .7]), CLAW, {}])])));
            const pot = once(() => [0, 1].map(n => draw(30, 42, [[L([0, -16, .8], [-7, -1, .8]), STRAW, {}], [L([0, -16, .8], [7, -1, .8]), STRAW, {}], [L([0, 2, 1.4], [n ? 1 : -1, -5, 1.2]), LEAF, {}], leaf(-1, -1, -2.6, 9), leaf(1, -1, -.5, 9), ...(n ? [-1, 0, 1].map(k => [L([k * 3, -5, 2.6], [k * 5, -11 + abs(k) * 2, 1]), PETAL, {}]) : [-1, 0, 1].map(k => [L([k * 2, -5, 2.8], [k * 4.4, -10 + abs(k) * 2, 1.2]), LATE, {}])), [P(-8, 1, 8, 1, 6, 12, -6, 12), POT, {tex: (x, y) => abs(y - 7) < 1 ? (floor(x + 90) % 3 ? .2 : -.2) : rough(x, y, 3) * .2}], [B(0, 1, 19, 4, 1.4), POT, {v: .06}], [L([-3, 14, .8], [-5, 19, .5]), LEAF, {}], [L([3, 13, .8], [3, 18, .5]), LEAF, {}]])));
            const petal = once(() => paint(12, 8, (x, y) => hypot(x / 6, y / 4 + x * .05) < 1 ? tone(PETAL, .2 + (x + 6) / 16, x + 9, y + 9) : null, PETAL[5])), sprig = once(() => [-1, 1].map(s => draw(10, 8, [leaf(-4.4 * s, 2, s > 0 ? -.4 : PI + .4, 9)])));
            LOOKS.b4 = (ctx, boss, t, calm) => {
                const {x, y, dying} = boss, a = boss.attack, slow = calm ? 0 : sin(t * .9), up = slow > .2 ? 1 : 0, fall = dying * dying * 26;
                /* Two vines come down from somewhere above and carry the bough. */
                for (const s of [-1, 1]) for (let k = 0, end = y - 36; k < end; k += 3) { const f = 1 - k / end, vx = round(x + s * 46 + (90 - x) * f * .5 + (calm ? 0 : sin(k * .08 + t + s) * 2.4 * f)); ctx.fillStyle = ink(LEAF[5]); ctx.fillRect(vx - 2, k, 5, 3); ctx.fillStyle = ink(LEAF[k % 9 < 6 ? 2 : 1]); ctx.fillRect(vx - 1, k, 2, 3); ctx.fillStyle = ink(LEAF[3]); ctx.fillRect(vx + 1, k, 1, 3); if (k % 18 === 6) { const w = k % 36 === 6 ? 1 : 0; ctx.drawImage(sprig()[w], vx + (w ? 1 : -11), k - 4); } }
                const thin = max(dying > .45 ? (dying - .45) * 1.8 : 0, boss.entering > .02 ? boss.entering : 0), lay = (art, ax, ay) => thin ? waver(ctx, art, ax, ay, 0, t, thin) : put(ctx, art, ax, ay);
                lay(back(), x, y);
                for (const s of [-1, 1]) { const has = alive(boss, s < 0 ? 'left' : 'right') && !dying, sway = calm ? 0 : slow * 2 * s; lay(paw()[s < 0 ? 0 : 1], x + s * 41, y + (has ? 1 + sway * .5 : 5 - abs(slow) * 3)); if (has) lay(pot()[s < 0 ? 0 : 1], x + s * 52, y + 15 + sway * .5); }
                /* The flower opens to speak. In the first verse it is shut in between. */
                const want = dying > 0 ? 1 - dying * 2 : boss.entering > 0 ? 0 : boss.phase === 0 ? a.state === 'tell' ? smooth(a.p * 1.4) : a.state === 'fire' ? 1 : clamp(1 - a.t * 2.2) : 1;
                lay(bloom()[min(2, boss.phase)][want > .75 ? 2 : want > .3 ? 1 : 0](), x, y); lay(head()[up], x - 40, y - 17 + up);
                if (want > .75 && !dying) { // the stamens lean toward whoever comes
                    const to = see(boss, x, 50); for (let i = 0; i < 7; i++) { const q = i / 7 * TAU, sx = round(x + cos(q) * 6 + to * 3), sy = round(y + sin(q) * 4 + 1); ctx.fillStyle = ink(HEART[4]); ctx.fillRect(sx - 1, sy + 1, 2, 2); ctx.fillStyle = boss.hurt > .4 ? WHITE : ink(HEART[0]); ctx.fillRect(sx - 1, sy - 1, 2, 2); }
                    if (boss.hurt > .4) { ctx.fillStyle = WHITE; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; ctx.fillRect(round(x + cos(q) * 13) - 1, round(y + 1 + sin(q) * 11) - 1, 2, 2); } }
                }
                if (dying > 0) for (let k = 0; k < 14; k++) { const f = dying * 1.6 - k * .05; if (f > 0) put(ctx, petal(), x + cos(k * 2.4) * 30 + sin(f * 7 + k) * 12, y + sin(k * 2.4) * 22 + f * 90 + fall * .2); }
                if (dying > .7) return; if (telling(boss)) gather(ctx, x, y + 16, a.p, t, '#c8ff6b', 26);
            };
        }

        /* ---------- 7. The Other Pilot: a goose in a ship it has built after yours, from what stood behind the scenery ---------- */
        {
            own('b7');
            const {GOLD, BONE} = C, FLAT = ['#8c86e4', '#564eb4', '#4840a2', '#3a328a', '#262060', '#120d30'], WOOD = ['#d8ac84', '#a87c60', '#8c6450', '#6c4c44', '#4c3440', '#261a2c'], TIN = ['#c4d4e8', '#8498b8', '#6478a0', '#4c5c88', '#343c68', '#1c1e40'], COPPER = ['#f0c098', '#d88c64', '#a85c48', '#7c4040', '#50283c', '#2c1428'], WING = ['#6a6ca6', '#585a92', '#4e5088', '#44467c', '#383a6c', '#2a285a'], PLUME = ['#f0f0ff', '#d8dcf4', '#b8bce0', '#8c90c0', '#50488c', '#282050'], TAPE = ['#fffbe0', '#f4e4a8', '#d8b878', '#a07c5c', '#645044', '#33252c'];
            const BILL = ['#fff0a0', '#ffc048', '#f08830', '#b45030', '#702c34', '#38142c'], SCARF = ['#f4b0d8', '#e878b4', '#d86098', '#a84084', '#642064', '#301038'], GLASS = ['#f4ffff', '#a8f4fc', '#5cc8e8', '#3484b8', '#24508c', '#142858'], LEATHER = ['#f8d8a8', '#c88c60', '#8c5848', '#5c3840', '#382434', '#1c1220'];
            /* WING and FLAT are close in lightness on purpose: this ship is fast, and fine light lines that rush by would flicker. */
            /* Painted canvas on battens: stars by hand, the edge where the brush stopped. */
            const STARS = [[-32, -20, 2], [-21, -25, 1], [-29, 0, 2], [-18, 5, 1], [-6, -34, 1], [5, -12, 1], [-39, -8, 1], [-4, 34, 1], [3, 26, 1], [7, -30, 2], [-15, -12, 2]];
            const canvas = (x, y, d) => { for (const [sx, sy, r] of STARS) { const a = abs(x - sx), b = abs(y - sy); if (r > 1 ? min(a, b) < .8 && max(a, b) < r + 1.6 || a + b < 2.4 : a + b < 1.3) return TAPE[r > 1 ? 2 : 3]; } if (x < -14 && d < -3 && (floor(x + 92) % 8 === 0 || floor(y + 96) % 8 === 0) && (floor(x) + floor(y)) % 2 === 0) return FLAT[1]; return (d > -2.6 ? .22 : 0) + rough(x, y, 6) * .3 + (floor(x + 90) + floor(y + 90) * 2) % 5 * .012; };
            const tape = (x0, y0, x1, y1) => [L([x0, y0, 2.2], [x1, y1, 2.2]), TAPE, {flat: true, v: -.1, tex: (x, y) => rough(x, y, 2) * .3}];
            const pen = (x0, y0, x1, y1, r) => { const a = atan2(y1 - y0, x1 - x0), c = cos(a), s = sin(a); return [L([x0, y0, r * .6], [(x0 + x1) / 2 + s * 2, (y0 + y1) / 2 - c * 2, r], [x1, y1, 1]), WING, {tex: (x, y) => { const v = (y - y0) * c - (x - x0) * s, u = (x - x0) * c + (y - y0) * s, k = u / hypot(x1 - x0, y1 - y0); return (abs(v) < .7 ? .22 : 0) + (floor(u * .9 + abs(v) * 1.2 + 90) % 4 ? 0 : -.16) - max(0, k - .55) * .9; }}]; };
            const hull = once(() => [0, 1].map(torn => once(() => draw(124, 112, [
                /* Its left wing: a flat like the ones on a stage, copied from yours with a ruler. */
                ...(torn ? [[L([-8, -26, 1.8], [-44, -40, 1.6]), WOOD, {tex: M.grain}], [L([-8, 6, 1.8], [-46, 10, 1.6]), WOOD, {tex: M.grain}], [L([-43, -40, 1.8], [-45, 11, 1.8]), WOOD, {tex: M.grain}], [L([-12, -26, 1.5], [-42, 8, 1.5]), WOOD, {tex: M.grain}], [P(-10, -26, -24, -31, -27, -22, -21, -18, -26, -8, -18, -2, -21, 6, -10, 8), FLAT, {tex: canvas}], [P(-46, -4, -38, -2, -40, 9, -47, 8), FLAT, {tex: canvas}]] : [
                    [P(-6, -30, -24, -30, -24, -36, -46, -36, -46, 12, -36, 12, -36, 4, -26, 4, -26, 12, -8, 12), FLAT, {tex: canvas}], [P(-24, -30, -19, -30, -31, 4, -36, 4), SCARF, {v: -.08, flat: true, tex: (x, y) => rough(x, y, 3) * .5}], [B(-43, -12, 4, 46, 0), WOOD, {tex: (x, y) => M.grain(y, x)}], [L([-44, -34, 1.4], [-12, 8, 1.4]), WOOD, {tex: M.grain}], tape(-34, -34, -26, -26), [B(-41, 13, 7, 9, 1), GOLD, {tex: M.metal}]]),
                /* The right one it already had. */
                ...[0, 1, 2, 3, 4, 5, 6].filter(i => !(torn && (i === 1 || i === 4))).map(i => pen(16 + i * 3.6, -30 + (i % 2), 26 + i * 4.4 + (i > 4 ? 2 : 0), 18 - i * i * .62, 4.4)), ...[0, 1, 2, 3, 4].map(i => pen(12 + i * 5, -31, 18 + i * 6.4, -6 - i * 2.4, 4)), [L([8, -26, 6], [26, -34, 5.4], [46, -30, 3.4]), PLUME, {v: -.2, tex: M.down(6, 4, .12)}], ...(torn ? [tape(27, -20, 35, -13), tape(35, -21, 28, -12)] : []),
                /* Two engines, from two kitchens. */
                [L([-7, -44, 5], [-7, -26, 6]), TIN, {tex: (x, y, d, nx, ny) => M.metal(x, y, d, nx, ny) + (floor(y + 90) % 7 < 1 ? -.24 : 0)}], [E(7, -36, 7.4, 8.4), COPPER, {tex: (x, y, d, nx, ny) => M.metal(x, y, d, nx, ny) + rough(x, y, 3) * .3}], [B(7, -44.5, 8, 4, 1), COPPER, {v: .08, tex: M.metal}], [B(-7, -47, 12, 3, 1), TIN, {tex: M.metal}], [L([-13, -34, 1], [0, -31, 1], [13, -34, 1]), GOLD, {tex: M.metal}],
                /* The body, down to a nose with two flutes for guns. */
                [L([-7, 24, 2.6], [-7, 46, 2.8]), GOLD, {tex: (x, y, d, nx, ny) => M.metal(x, y, d, nx, ny) + (abs(y - 36) < 1 || abs(y - 42) < .7 ? -.3 : 0)}], [L([7, 24, 2.6], [7, 46, 2.8]), TIN, {tex: (x, y, d, nx, ny) => M.metal(x, y, d, nx, ny) + (abs(y - 35) < .7 || abs(y - 40) < 1 ? -.3 : 0)}],
                [P(-11, -28, 11, -28, 15, 2, 14, 24, 6, 38, 0, 42, -6, 38, -14, 24, -15, 2), FLAT, {tex: canvas}], [L([-13, -4, 1.2], [13, -4, 1.2]), WOOD, {tex: M.grain}], [L([-10, -26, 1.2], [10, -6, 1.2]), WOOD, {tex: M.grain}], tape(-11, 33, -4, 27), ...[[-10, -1], [10, -1], [-9, 30], [9, 30]].map(([x, y]) => [E(x, y, 1.3, 1.3), GOLD, {soft: true, v: .1}]),
                [E(0, 14, 14, 18), GOLD, {v: -.06, tex: (x, y, d, nx, ny) => M.metal(x, y, d, nx, ny) * .4}], [E(0, 14, 11.6, 15.6), GLASS, {v: -.3, flat: true, tex: (x, y) => (y - 14) * -.012 + (y > 20 ? -.12 : 0)}], ...[-7, 7].map(x => [E(x, 47, 2, 1.4), LEATHER, {v: -.4, flat: true}])
            ]))));
            /* The pilot itself. It looks after you, a little late. */
            const goose = once(() => [-1, 0, 1].map(way => [0, 1].map(shut => { const X = way || 1, tall = way ? 0 : 1, hx = way * 1.5; return draw(56, 56, [
                [E(0, 26, 9.6, 7), LEATHER, {tex: M.folds(0, 18, 5, .16)}], [L([0, 22, 5], [-X * 2.4, 13, 4], [-X * 1, 5, 3.8], [hx, -1, 4.4]), PLUME, {v: .16, tex: (x, y) => (floor(y + 90) % 4 ? 0 : -.1)}],
                [L([-X * 5, 19, 3.4], [X * 5, 19.6, 3.8]), SCARF, {tex: M.folds(0, 14, 5, .2)}], [E(hx, -2, 7, 6), PLUME, {v: .2}],
                way ? [P(hx + X * 5, -4.6, hx + X * 11, -1.6, hx + X * 17, .8, hx + X * 16, 3, hx + X * 5, 3), BILL, {v: .1, tex: (x, y) => abs(y - .4 - (x - hx) * X * .05) < .5 && (x - hx) * X > 7 ? BILL[4] : 0}] : [P(-3.8, .4, 3.8, .4, 5, 8, 0, 10.4, -5, 8), BILL, {v: .1, tex: (x, y) => abs(y - 7) < .5 ? BILL[3] : 0}],
                [both(E(hx - X * .4, -2.6, 7.8, 7), P(-20, -20, 20, -20, 20, -5.4, -20, -4.4)), LEATHER, {v: .1}], [L([hx - X * 6, -4, 1.7], [hx - X * 5, 2, 1.7]), LEATHER, {v: .1}], [E(hx - X * 1, -10, 1.6, 1.2), LEATHER, {v: .2}],
                ...(way ? [hx + X * 2.6] : [-3, 3]).map(q => [E(q, -1.6, 1.3, shut ? .6 : 1.6), LEATHER, {flat: true, v: -.6, soft: true, air: true}])
            ]); })));
            const shine = once(() => paint(26, 34, (x, y) => { const r = hypot(x / 11, y / 15); return r > 1 || r < .84 ? null : x + y < -9 ? GLASS[0] : x + y > 11 ? GLASS[1] : null; }, null));
            const flame = (ctx, x, y, h, w, a, b) => { for (let k = 0; k < h; k++) { const u = k / h, half = max(1, round(w * (1 - u * u))); ctx.fillStyle = ink(u > .66 ? b : a); ctx.fillRect(round(x) - half, round(y - k), half * 2, 1); } };
            LOOKS.b7 = (ctx, boss, t, calm) => {
                const {x, y, dying, phase} = boss, broken = phase > 0 || !alive(boss, 'left') && !alive(boss, 'right'), art = hull()[broken ? 1 : 0](), thin = dying > 0 ? dying * 1.3 : boss.entering > .02 ? boss.entering * .9 : 0;
                if (phase > 1 && !dying && !calm) for (const s of [1, -1]) waver(ctx, art, x + s * sin(t * 1.3) * 16, y - 5, 0, t, .65); // it practices in two places at once
                if (!dying) { const f = calm ? 9 : 8 + (floor(t * 3) & 1) * 2; flame(ctx, x - 7, y - 49, f, 5, '#ff9ad0', '#b03a80'); flame(ctx, x + 7, y - 47, f - 2, 3, '#8ceeff', '#4a3fb8'); }
                if (thin) waver(ctx, art, x, y, dying ? 0 : boss.entering * 5, t, thin); else if (phase === 0 && broken === false && !(alive(boss, 'left') && alive(boss, 'right'))) { const gone = alive(boss, 'left') ? 1 : 0, a = hull()[0](), b = hull()[1](), k = a.res || 1, W = a.width / k, h = a.height / k, w = W >> 1, X = round(x - W / 2), Y = round(y - h / 2); ctx.drawImage(gone ? a : b, 0, 0, w - 14, h, X, Y, w - 14, h); ctx.drawImage(gone ? b : a, w - 14, 0, W - w + 14, h, X + w - 14, Y, W - w + 14, h); } else put(ctx, art, x, y);
                if (dying > 0) for (let k = 0; k < 12; k++) { const out = dying * dying * 60; ctx.fillStyle = ink(k & 1 ? PLUME[1] : FLAT[1]); ctx.fillRect(round(x + cos(k * 2.4) * (18 + out)), round(y - 6 + sin(k * 2.4) * (18 + out * .7) + out * .6), 4, 2); }
                /* The scarf is the only thing that flies on its own. */
                if (dying < .5) for (const [grow, color] of [[1, SCARF[5]], [0, 0]]) for (let k = 0; k < 30; k++) { const u = k / 30, sx = round(x + 6 + k * 1.5), sy = round(y + 14 - k * .5 + (calm ? 2 : sin(k * .3 - t * 2.4) * 5) * u), w = round(5 - u * 1.5); ctx.fillStyle = ink(color || SCARF[k > 25 ? k & 1 ? 0 : 3 : floor(k / 4) & 1 ? 2 : 1]); ctx.fillRect(sx - grow, sy - grow, w + grow * 2, 3 + grow * 2); }
                if (dying > .55 || thin > .5) return;
                const to = (boss.ship || 90) - x, way = to < -14 ? 0 : to > 14 ? 2 : 1, tell = telling(boss); put(ctx, goose()[way][boss.hurt > .4 || (t * .23) % 1 > .97 ? 1 : 0], x, y + 5 + (tell ? 2 : 0) + (calm ? 0 : round(sin(t * 2) * .8))); put(ctx, shine(), x, y + 14);
                if (boss.hurt > .4) { ctx.fillStyle = WHITE; for (let i = 0; i < 26; i++) { const q = i / 26 * TAU; ctx.fillRect(round(x + cos(q) * 12.6) - 1, round(y + 14 + sin(q) * 16.6) - 1, 2, 2); } }
                if (tell) gather(ctx, x, y + 46, boss.attack.p, t, '#5ff2ff');
            };
        }

        /* ---------- 9. The Last Word: a cockatoo that is its own accordion. Everything you say goes in, and it always has an answer ---------- */
        {
            own('b9');
            const FRAMES = 6, {GOLD} = C, PLUMES = ['#fffef4', '#f4ece8', '#d4c8dc', '#a294bc', '#6c5c90', '#2e2250'], CREST = ['#fffcd0', '#ffe070', '#fcae44', '#d86c3c', '#883848', '#401c38'], BEAK = ['#d0c8ec', '#8c80b4', '#5c4c80', '#3c2c5c', '#261a40', '#140c28'], LACQUER = ['#ffc8c0', '#f06c74', '#b83458', '#7c204c', '#48163c', '#200a20'], FOLD = ['#fff0d8', '#f0c0a8', '#c07c90', '#7c4878', '#482c5c', '#201438'], LIGHT = ['#ffffff', '#fff4c0', '#ffd870', '#f89c48', '#b05048', '#501c3c'];
            const feather = (x0, y0, x1, y1, r, list) => { const a = atan2(y1 - y0, x1 - x0), c = cos(a), s = sin(a); return [L([x0, y0, r * .45], [x0 + (x1 - x0) * .6 + s * r * .8, y0 + (y1 - y0) * .6 - c * r * .8, r], [x1, y1, r * .35]), list, {tex: (x, y) => { const v = (y - y0) * c - (x - x0) * s, u = (x - x0) * c + (y - y0) * s; return (abs(v + r * .3) < .6 ? .2 : 0) + (floor(u + abs(v) * 1.3 + 90) % 5 ? 0 : -.14); }}]; };
            /* The bellows: eleven folds between two lacquered ends. The wider it opens, the taller they stand and the more light comes out. */
            const REACH = 33, bellows = open => { const n = 11, high = u => 14.5 + open * 5 - (open * 3 + 1) * (u * u); const f = (x, y) => { const u = x / REACH; if (abs(u) > 1) return null; const k = (u + 1) / 2 * n, q = abs(k % 1 - .5) * 2, bow = open * 4 * (1 - u * u), tall = high(u) - q * 3.6, v = y - 3 - bow; if (abs(v) > tall) return null; const edge = tall - abs(v), side = k % 1 < .5; return edge < 2 ? tone(GOLD, .16 + q * .5 + (y + 16) / 80, x + 90, y + 90) : q > .86 - open * .34 ? tone(LIGHT, .05 + (.95 - open * .5) * .8 + abs(v) / 60, x + 90, y + 90) : (abs(abs(v) - tall * .55) < 1.1 && q < .5 ? tone(GOLD, .5, x, y) : tone(FOLD, (side ? .2 : .52) + q * .2 + (y + 16) / 90, x + 90, y + 90)); }; return paint(REACH * 2 + 4, 52, f, FOLD[5]); };
            const bag = once(() => Array.from({length: FRAMES}, (_, n) => bellows(n / (FRAMES - 1))));
            const board = (x, s) => [[P(x - 7, -14, x - 3, -18, x + 5, -18, x + 8, -13, x + 8, 18, x + 5, 23, x - 3, 23, x - 7, 19), LACQUER, {tex: (u, v, d) => d > -2.2 ? GOLD[u + v < x ? 1 : 3] : d > -3.2 ? LACQUER[4] : abs(hypot(u - x - .5, (v - 3) * .55) - 5) < .7 ? GOLD[2] : (sin(u * 1.4) * sin(v * .8) > .6 ? .2 : 0) + (abs(nxy(u, v)) < .1 ? .1 : 0)}]], nxy = (u, v) => (u + v * .5) % 9 / 9 - .5;
            /* What is behind the bellows: the tail, long as an evening. */
            const tail = once(() => draw(130, 96, [feather(40, 6, 58, 40, 4.4, PLUMES), feather(38, 8, 48, 45, 4.4, CREST), feather(36, 10, 39, 42, 4, PLUMES), feather(42, 2, 64, 31, 4, CREST), feather(43, -2, 66, 20, 3.8, PLUMES), [L([-40, 27, 2], [44, 30, 2]), GOLD, {tex: (x, y, d, nx, ny) => M.metal(x, y, d, nx, ny) + (floor(x + 90) % 12 < 1 ? -.3 : 0)}], [E(-42, 27, 3.4, 3.4), GOLD, {tex: M.metal}], [E(46, 30, 3.4, 3.4), GOLD, {tex: M.metal}]]));
            const right = once(() => draw(60, 70, [...board(0, 1), [E(8, -4, 11, 15, -.25), PLUMES, {tex: M.down(6, 5, .22)}], feather(10, -8, 2, 16, 4.4, PLUMES), feather(13, -4, 6, 22, 4.4, PLUMES), feather(16, 0, 11, 24, 4, PLUMES), ...[4, 9, 14].map((y, i) => [L([4, y - 6, 2.4], [-5, y - 4, 1.8]), PLUMES, {v: .06}])]));
            const left = once(() => draw(64, 78, [[E(-6, 0, 13, 21, .12), PLUMES, {tex: M.down(6, 5, .22)}], ...board(4, -1), ...[-8, -2, 4, 10].map(y => [E(5, y, 1.9, 1.7), ['#ffffff', '#ffffff', '#f4ece8', '#d4c8dc', '#a294bc', LACQUER[4]], {}]), feather(-10, -8, -1, 14, 5, PLUMES), feather(-14, -4, -5, 20, 5, PLUMES), feather(-16, 2, -9, 25, 4.4, PLUMES), ...[-1, 4].map(y => [L([-2, y, 2.2], [3, y + 1, 1.6]), PLUMES, {v: .06}]), ...[-3, 1, 5].map(k => [L([k - 5, 22, 1.7], [k - 4 + (k > 0 ? 1 : -1), 30, 1.3]), BEAK, {v: .1}])]));
            /* The head, and a crest that goes up with every word. 0 to 3. */
            const heads = once(() => [0, 1, 2, 3].map(up => [0, 1].map(shut => once(() => draw(76, 72, [
                ...[0, 1, 2, 3, 4].map(i => { const a = -.15 - i * .16 - up * (.16 + i * .13), long = 17 + (4 - abs(i - 2)) * 2 + up * 1.4; return feather(4, -5, 4 + cos(a) * long, -6 + sin(a) * long, 3.2, CREST); }),
                [L([2, 26, 11], [0, 12, 9], [0, 2, 10]), PLUMES, {tex: M.down(6, 5, .18)}], [E(0, 1, 11, 10), PLUMES, {v: .06, tex: M.down(5, 5, .1)}], [E(4, 6, 4, 3.4), CREST, {v: .14, soft: true, tex: M.fur(0, .2)}],
                /* A beak like a heavy hook: it looks down along it. */
                [L([-8, 10, 3.4], [-12, 13, 2]), BEAK, {v: -.02}], [L([-6, -1, 6], [-13, 2, 5.4], [-17, 8, 3.6], [-16.4, 14, 1]), BEAK, {v: .08, tex: (x, y, d, nx, ny) => nx + ny < -.7 && nx + ny > -1.1 ? .3 : 0}], [E(-7, -4.6, 2.6, 1.8), BEAK, {v: .2, soft: true}],
                [E(1, -1, 4.6, 3.8, .2), GOLD, {v: .24, soft: true, flat: true, air: true}], [E(.4, -.4, 2.5, shut ? .7 : 2.1), BEAK, {flat: true, v: -.6, soft: true, air: true}], [L([-3.6, -2.6, 1.1], [1, -3.6, 1.3], [5.4, -1.4, .9]), PLUMES, {v: -.16, soft: true, air: true}], ...(shut ? [] : [[E(-.4, -1.2, .7, .7), PLUMES, {flat: true, v: .5, soft: true, air: true}]])
            ])))));
            LOOKS.b9 = (ctx, boss, t, calm) => {
                const s = boss.speech || {jaw: .34, choke: 0}, {dying} = boss, open = dying ? clamp(.6 + dying) * (1 - dying) : clamp(s.jaw + (calm ? 0 : .04 * sin(t * 2))), n = round(clamp((open - .3) / .7) * (FRAMES - 1)), x = boss.x, y = boss.y, tell = telling(boss);
                const thin = dying ? dying * 1.1 : boss.entering > .02 ? boss.entering : 0, lay = (art, ax, ay, k = 0) => thin ? waver(ctx, art, ax + k * dying * 22, ay + dying * 8, 0, t, thin) : put(ctx, art, ax, ay), pull = round(open * 3), breath = calm ? 0 : round(sin(t * 1.6));
                lay(tail(), x + pull, y, 1); lay(bag()[n], x, y); lay(right(), x + 39 + pull, y - 1, 1); lay(left(), x - 40 - pull, y - 1, -1);
                const up = s.choke > .3 ? 3 : tell ? 2 : n > 2 ? 2 : n > 0 ? 1 : 0, shut = s.choke > .3 || (t * .21) % 1 > .97 ? 1 : 0; lay(heads()[up][shut](), x - 46 - pull, y - 21 + breath - (s.choke > .3 ? 3 : 0), -1);
                /* The folds light up when a letter comes back; of several letters in quick succession only the first does that, or the whole bellows would flicker. */
                const lit = boss.lit ||= {from: -9}; if (boss.hurt > .4 && (t - lit.from > .6 || t < lit.from)) lit.from = t;
                if (boss.hurt > .4 && t - lit.from < .12 && !dying) { ctx.fillStyle = WHITE; for (let i = -5; i <= 5; i++) ctx.fillRect(round(x + i * 6), round(y - 12 + abs(i) * .4), 1, 28); }
                if (s.choke > .2 && !calm && !dying) for (let i = 0; i < 5; i++) { const q = 1 - s.choke, fx = x - 36 + i * 18 + sin(q * 7 + i) * 5, fy = y - 16 - q * (16 + i % 3 * 6); ctx.fillStyle = ink(PLUMES[5]); ctx.fillRect(round(fx) - 1, round(fy) - 1, 6, 4); ctx.fillStyle = ink(i & 1 ? CREST[1] : PLUMES[1]); ctx.fillRect(round(fx), round(fy), 4, 2); }
                if (tell) gather(ctx, x, y, boss.attack.p, t, '#8ff0ff', 30);
            };
        }

        /* ---------- 1. Mother Tide: a leafy sea dragon that has the edge of the sea in the bend of her tail, and the moon full of water ---------- */
        {
            own('b1');
            const HIDE = ['#e8b88c', '#d8a27a', '#c88e6c', '#b47a60', '#8c5458', '#3c2040'], DEEP = ['#8cb8dc', '#78a4d0', '#6490c0', '#507ab0', '#40569a', '#1c1c4c'], KELP = ['#a08848', '#8c7644', '#7a643e', '#685440', '#4c3e3a', '#2c2230'], WRACK = ['#58a498', '#44908c', '#357878', '#2c6468', '#224c56', '#142440'];
            const SEA = ['#3c8ca8', '#307a9c', '#286c94', '#1f5480', '#183a64', '#0a1430'], FOAM = ['#c4d0e4', '#a8b8d8', '#94a8cc', '#7c90bc', '#485890', '#1c2450'], MOON = ['#fffef0', '#fff4c8', '#fce4a0', '#e8bc80', '#b07c70', '#4c3048'], POOL = ['#f0fffc', '#b0fcf0', '#6ce4e4', '#34acc4', '#24709c', '#143460'], JELLY = ['#f4b8d0', '#e898bc', '#d880b0', '#b8649c', '#74407c', '#2c1840'];
            /* Her body, from the neck over the back and round under the moon to the tip of the tail. */
            const SPINE = [[-40, -30, 6.4], [-32, -22, 7.6], [-18, -17, 10.6], [0, -19, 12], [16, -17, 11], [27, -7, 8.6], [30, 5, 6.6], [25, 15, 5.2], [13, 21, 4.2], [0, 22.4, 3.5], [-12, 19.6, 3], [-19, 13, 2.6], [-21, 6, 2.2], [-18, 1, 1.8]];
            const FROM = SPINE.reduce((all, p, i) => [...all, i ? all[i - 1] + hypot(p[0] - SPINE[i - 1][0], p[1] - SPINE[i - 1][1]) : 0], []);
            /* How far along her a place is, and on which side of the middle: -1 the outside, 1 the inside. */
            const along = (x, y) => { let best = 1e9, u = 0, v = 0; for (let i = 1; i < SPINE.length; i++) { const [ax, ay, ar] = SPINE[i - 1], [bx, by, br] = SPINE[i], ex = bx - ax, ey = by - ay, l = hypot(ex, ey), k = clamp(((x - ax) * ex + (y - ay) * ey) / (l * l)), r = ar + (br - ar) * k, q = hypot(x - ax - ex * k, y - ay - ey * k) / r; if (q < best) { best = q; u = FROM[i - 1] + l * k; v = ((y - ay) * ex - (x - ax) * ey) / l / r; } } return [u, v]; };
            const RING = 6.4, plates = (x, y) => { const [u, v] = along(x, y), k = (u + v * v * 2.4) / RING % 1; return (k < .16 ? -.24 : k < .34 ? .13 : 0) + (v > .42 ? .14 : v > .3 ? -.14 : 0) + (abs(v + .3) < .09 && k > .3 ? .12 : 0) + rough(x, y, 5) * .16; };
            /* A frond: a stem that bends, with paddles on both sides. */
            const frond = (x, y, a, long, bend, list, n = 4, w = 2.6) => { const items = [], at = k => { const q = a + bend * k; return [x + cos(q) * long * k, y + sin(q) * long * k, q]; };
                for (let i = 1; i <= n; i++) for (const s of [-1, 1]) { const [px, py, q] = at((i - .3 + (s > 0 ? .3 : 0)) / (n + .4)), b = q + bend * .5 + s * .85, l = long * (.3 + .12 * (i & 1)) * (1 - i / n * .25); items.push([L([px, py, .7], [px + cos(b) * l * .6, py + sin(b) * l * .6, w], [px + cos(b + s * .3) * l, py + sin(b + s * .3) * l, w * .45]), list, {v: s * -.05, tex: (u, v) => abs((v - py) * cos(b) - (u - px) * sin(b)) < .5 ? .14 : 0}]); }
                const [ex, ey] = at(1), [mx, my] = at(.5); items.push([L([x, y, 1.7], [mx, my, 1.2], [ex, ey, 1.9]), list, {v: .1}]); return items; };
            const knob = (x, y, a, list, l = 5) => [L([x, y, 2], [x + cos(a) * l, y + sin(a) * l, .5]), list, {v: .1}];
            const dragon = once(() => [[HIDE, KELP], [DEEP, WRACK]].map(([skin, leaf], night) => [0, 1].map(b => once(() => draw(156, 112, [
                ...frond(-9, -27, -1.75, 22, .5 + b * .1, leaf, 4, 2.3), ...frond(25, -20, -.75, 34, .55 - b * .08, leaf, 5, 3.2), ...frond(10, -28, -1.25, 22, .5 - b * .1, leaf, 4), ...frond(-29, -15, 2.75, 17, -.3 + b * .1, leaf, 3, 2.1), ...frond(29, 17, .5, 17, -.5 - b * .1, leaf, 3, 2.2),
                /* The fin on her back, thin as paper. */
                [P(-2, -28, 1, -38, 8, -41, 16, -38, 20, -27), skin, {v: .02, tex: (x, y) => abs((x - 9 + (y + 28) * (x - 9) * .02) % 3) < .7 ? -.2 : .04}],
                [L(...SPINE), skin, {tex: plates}],
                ...[[-26, -28, -2], [-13, -28, -1.8], [22, -26, -.9], [34, -13, -.35], [37, 3, .1], [30, 18, .8]].map(([x, y, a]) => knob(x, y, a, skin)),
                ...(night ? [2, 3, 4, 5, 6, 7].map(i => { const [x, y, r] = SPINE[i]; return [E(x - r * .1, y - r * .1, 1.5, 1.5), POOL, {v: .3, flat: true, soft: true, air: true}]; }) : []),
                /* Head in profile: a long flute of a snout, a heavy brow, leaves for a crown. */
                ...frond(-36, -35, -1.3, 17, -.7 - b * .1, leaf, 3, 2.2), ...frond(-32, -32, -.7, 14, .3, leaf, 3, 1.9),
                [L([-31, -23, 7], [-38, -30, 7.4], [-43, -31, 6.4]), skin, {tex: (x, y) => rough(x, y, 4) * .3 + (abs(hypot(x + 40, y + 29) - 6.4) < .6 && x > -38 ? -.24 : 0)}],
                ...frond(-58, -26, -2.1, 11, .5, leaf, 2, 1.5), [P(-41, -36, -49, -31, -57, -27.4, -64, -26, -68, -27.6, -68.6, -24.6, -66, -22.4, -57, -22.8, -49, -23.6, -42, -24), skin, {v: .06, tex: (x, y) => (x < -48 && floor(x + 90) % 4 < 1 ? -.24 : 0) + (abs(y + 25.4 - (x + 54) * -.12) < .6 && x < -50 ? -.16 : 0) + rough(x, y, 4) * .24}],
                knob(-45, -36, -2, skin, 6), knob(-52, -28, -1.9, skin, 4), ...frond(-47, -25, 1.9, 13, .3, leaf, 2, 1.9),
                [E(-43, -30.4, 3.4, 2.4, .2), skin, {v: -.2, soft: true, flat: true, air: true}], [E(-43.2, -30, 2.3, 1.2, .2), skin, {v: -.6, flat: true, soft: true, air: true}], [E(-44.4, -30.2, .7, .6), leaf, {v: .5, flat: true, soft: true, air: true}], [L([-47, -31.6, 1], [-43, -33, 1.7], [-39, -31, 1]), skin, {v: .14, soft: true, air: true}],
                [P(-25, -17, -14, -14, -10, -7, -17, -5, -23, -9), leaf, {v: .1, tex: (x, y) => abs(atan2(y + 17, x + 25) * 9 % 1.6) < .5 ? -.18 : 0}]
            ])))));
            /* The moon, lying on its back and full to the brim. */
            const moon = once(() => [0, 1].map(hot => draw(34, 28, [
                [E(0, -3.4, 11.4, 3.6), POOL, {v: hot ? .34 : .16, flat: true, tex: (x, y) => abs(y + 3.6 - sin(x * .7) * .8) < .7 ? .22 : 0}],
                [cut(E(0, -1, 14.6, 10.6), E(0, -8.6, 12.4, 7.8)), MOON, {v: .1, tex: (x, y) => [[-7, 3, 2.2], [3, 6, 2.6], [9, 1, 1.6]].some(([a, b, r]) => hypot(x - a, y - b) < r) ? -.2 : rough(x, y, 4) * .2}]
            ])));
            /* The sea by its edge: it comes from far right, goes over her tail, and its hem is foam. Three moments. */
            const sea = once(() => [0, 1, 2].map(n => { const w = n * TAU / 3, low = x => 29 + 2.6 * sin(x * .11 + w) - max(0, x - 34) * .42 - max(0, x - 58) * .62 - max(0, -x - 30) * .5, top = x => x > 26 ? 15 - (x - 26) * .28 + 1.6 * sin(x * .13 + w) : x < -22 ? 20 + (-22 - x) * .1 : 19; return paint(152, 100, (x, y) => {
                if (x < -44 || x > 73) return null; const t0 = top(x), scallop = 3 * abs(sin(x * .28 + w * .5)), l0 = low(x) + scallop; if (y < t0 || y > l0) return null;
                if (y < t0 + 1.2 || y > l0 - 1) return FOAM[y > l0 - 1 ? 2 : 3]; if (y > low(x) - 1.6) return tone(FOAM, .28 + (l0 - y) * .07 + rough(x, y, 2) * .3, x + 90, y + 90);
                const curl = sin((y - t0) * .9 + sin(x * .14 + w) * 2.2 + x * .05); return tone(SEA, .5 + (y - t0) / 40 - (curl > .74 ? .2 : 0) + rough(x, y, 6) * .3, x + 90, y + 90);
            }, SEA[5]); }));
            /* Two jellyfish she keeps as lanterns. */
            const lamp = once(() => [0, 1].map(n => draw(24, 32, [
                ...[-4.4, -1.4, 1.6, 4.6].map((k, i) => [L([k, 1, 1], [k + (n ? 1 : -1) * (i & 1 ? 1.2 : -.6), 6, 1], [k - (n ? 1 : -1), 10 + (i & 1) * 2, .5]), JELLY, {v: -.14}]),
                [cut(E(0, -1, 8.4, 8), B(0, 7, 24, 9)), JELLY, {tex: (x, y) => abs(sin(x * .62)) < .3 && y > -4 ? -.14 : hypot(x, y + 1) < 3.4 ? .22 : 0}], [L([-7, 2, 1.2], [-3.6, 3.2, 1.3], [0, 2, 1.2], [3.6, 3.2, 1.3], [7, 2, 1.2]), FOAM, {v: -.06, soft: true}]
            ])));
            LOOKS.b1 = (ctx, boss, t, calm) => {
                const {x, y, dying} = boss, night = boss.phase > 0 ? 1 : 0, a = boss.attack, tell = telling(boss), breath = calm ? 0 : sin(t * 1.4), beat = breath > 0 ? 1 : 0, thin = dying > 0 ? dying * 1.2 : boss.entering > .02 ? boss.entering * .8 : 0;
                const lay = (art, ax, ay, k = 9) => thin ? waver(ctx, art, ax, ay, (dying || boss.entering) * k, t, thin) : put(ctx, art, ax, ay);
                /* Threads of water that run off the hem. */
                if (!thin) for (let i = 0; i < 9; i++) { const dx = -32 + i * 8, long = 9 + (i * 5 % 4) * 4, hot = tell && a.id === 'drip' && a.p > .4; for (let k = 0; k < long; k += 3) { const px = round(x + dx + (calm ? 0 : sin(k * .16 - t * 1.6 + i) * 1.6)); ctx.fillStyle = ink(SEA[5]); ctx.fillRect(px - 2, round(y + 28 + k), 4, 3); ctx.fillStyle = hot ? WARN : ink(SEA[k > long - 4 ? 1 : 3]); ctx.fillRect(px - 1, round(y + 28 + k), 2, 3); } }
                lay(sea()[calm ? 0 : floor(t * 1.5) % 3], x, y, 14);
                lay(dragon()[night][beat](), x, y);
                for (const s of [-1, 1]) if (alive(boss, s < 0 ? 'left' : 'right') && !dying) { const bob = calm ? 0 : sin(t * 1.7 + s) * 1.5, lx = x + s * 42, ly = y + 2 + bob; wire(ctx, KELP[3], s < 0 ? [[x - 33, y - 14], [lx + 4, ly - 14], [lx, ly - 8]] : [[x + 33, y - 9], [lx - 2, ly - 14], [lx, ly - 8]]); lay(lamp()[(floor(t * 1.2) + (s > 0 ? 1 : 0)) & (calm ? 0 : 1)], lx, ly + 2); }
                if (dying > .6) return;
                lay(moon()[tell ? 1 : 0], x, y + 3 + (beat && !tell ? 1 : 0), 4);
                if (boss.hurt > .4 && !dying) { ctx.fillStyle = WHITE; for (let i = 0; i < 22; i++) { const q = i / 22 * TAU; ctx.fillRect(round(x + cos(q) * 15) - 1, round(y + 3 + sin(q) * 10) - 1, 2, 2); } }
                if (tell) gather(ctx, x, y + (a.id === 'drip' ? 26 : 14), a.p, t, night ? '#ff9fd0' : '#8ff5ea');
            };
        }

        LOOKS.painter = {draw, M}; // for those in shooter-mini-looks.js
        return Object.assign(LOOKS, second({...tools, draw, flip, rough, M, C, wire, see})); // the next eight: shooter-boss-looks-2.js
    };
});

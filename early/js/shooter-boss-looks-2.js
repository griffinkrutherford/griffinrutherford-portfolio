/*
 * How eight more of the great bosses look. The painter, the materials and the rules are those of shooter-boss-looks.js, which hands them over
 * and joins these to its own. Nothing in here moves a boss, aims or can be hit. Tones that lie side by side on something large that moves stay
 * close to each other, or they flicker.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-brush.js'), require('./shooter-hand.js')); else root.ShooterBossLooks2 = make(root.ShooterBrush, root.ShooterHand);
})(typeof self !== 'undefined' ? self : this, function (brush, byHand) {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, max, min, atan2, PI} = Math, TAU = PI * 2, {E, B, P, L, O, cut, both} = brush;

    return function looks({draw, flip, rough, M, C, wire, see, paint, once, put, waver, gather, tone, clamp, smooth, telling, alive, part, own, ink, lump, DARK, WHITE, WARN}) {
        const LOOKS = {};
        /* A picture that comes or goes in rows, or simply stands there. */
        const laying = (ctx, boss, t, far = 14) => { const {dying, entering} = boss, gone = dying > 0 ? dying * 1.15 : entering > .02 ? entering * .85 : 0; return (art, x, y, k = 1) => gone ? waver(ctx, art, x, y, (dying || entering) * far * k, t, gone) : put(ctx, art, x, y); };
        /* White dots round the place that was hit. */
        const struck = (ctx, x, y, rx, ry, n = 20) => { ctx.fillStyle = WHITE; for (let i = 0; i < n; i++) { const q = i / n * TAU; ctx.fillRect(round(x + cos(q) * rx) - 1, round(y + sin(q) * ry) - 1, 2, 2); } };
        /* A list of shapes seen the other way round, x = 0 stays; and one that has grown. */
        const about = items => items.map(([shape, l, o]) => [flip(shape, 0), l, o && o.tex ? {...o, tex: (x, y, d, nx, ny) => o.tex(-x, y, d, nx, ny)} : o]), grown = (items, k) => items.map(([shape, l, o]) => { const f = (x, y) => { const h = shape(x / k, y / k); h.d *= k; return h; }; f.box = shape.box.map(v => v * k); return [f, l, o && o.tex ? {...o, tex: (x, y, d, nx, ny) => o.tex(x / k, y / k, d, nx, ny)} : o]; });
        const open = (boss, id) => { const p = part(boss, id); return !!p && p.alive && p.open; }, PLAIN = {flat: true, soft: true, air: true};

        const {S, Q, W, melt, tufts, hand, tile, ground} = byHand({paint, once, clamp, lump, ink}); // round lines, limbs, tufts and the floor: shooter-hand.js
        /* Its shadow on that floor: whole pixels, smaller the higher it is. */
        const shadow = (ctx, x, y, wide, tall, color = '#120c26') => { ctx.fillStyle = ink(color); for (let r = -tall; r <= tall; r++) { const w = round(wide * Math.sqrt(1 - (r / (tall + .5)) ** 2)); ctx.fillRect(round(x) - w, round(y) + r, w * 2, 1); } };

        /* ---------- 5. The Architect: a cricket made of drawing instruments. It drew itself, inked the front half, and never got further ---------- */
        {
            own('b5');
            const PEAR = ['#f4d090', '#e4b470', '#d09a58', '#b07c48', '#784c34', '#301a20'], STEEL = ['#d8e0f0', '#b4c0dc', '#94a4c8', '#7484b0', '#485484', '#1a2040'], LAMP = ['#f8a888', '#e47c64', '#cc5c50', '#a84448', '#6c2c40', '#281226'], PEN = ['#a4c4fc', '#88acf0', '#6c90e0', '#5074c8', '#344f9c', '#0e1840'], PAPER = ['#8cb0e8', '#7098d8', '#5880c4', '#446aac', '#2c4478', '#10183c'], GLOW = ['#fffce4', '#fff2b8', '#ffe088', '#f8bc5c', '#b06c3c', '#40221c'], INK = ['#c8a8ff', '#9c74ec', '#7448cc', '#50309c', '#301c64', '#140a30'];
            const {GOLD} = C;
            /* Pencil: only a line, and it runs on a little past every corner. */
            const pencil = (...points) => points.slice(1).map(([bx, by], i) => { const [ax, ay] = points[i], l = hypot(bx - ax, by - ay) || 1, ex = (bx - ax) / l * 2.4, ey = (by - ay) / l * 2.4; return [L([ax - ex, ay - ey, .8], [bx + ex, by + ey, .8]), PEN, {...PLAIN, v: .06 - i % 3 * .1}]; });
            const pin = (x, y, r = 3.6) => [[E(x, y, r, r), GOLD, {tex: M.metal}], [E(x, y, r * .34, r * .34), GOLD, {...PLAIN, v: -.4}]];
            /* A steel leg with a scale along its edge. */
            const rule = (x0, y0, x1, y1, r = 2.6) => { const a = atan2(y1 - y0, x1 - x0), c = cos(a), s = sin(a); return [L([x0, y0, r], [x1, y1, r * .8]), STEEL, {tex: (x, y) => { const u = (x - x0) * c + (y - y0) * s, v = (y - y0) * c - (x - x0) * s; return v < -.2 && floor(u + 90) % 4 === 0 ? -.22 : 0; }}]; };
            const point = (x0, y0, x1, y1) => [L([x0, y0, 2.4], [x1, y1, .6]), STEEL, {v: .06, tex: M.metal}];
            /* A set square whose left side is a French curve. */
            const edge = (dx, dy) => P(...[-40, 26, -39, 20, -31, 13, -24, 3, -21, -8, -15, -17, -8, -22, -5, -30, -4, -40, 4, -40, 41, 26].map((v, i) => v + (i & 1 ? dy : dx))), hole = (dx, dy) => P(...[-19, 16, -16, 8, -14, -2, -9, -12, -1, -19, 20, 16].map((v, i) => v + (i & 1 ? dy : dx))), square = cut(edge(0, 0), hole(0, 0)), side = cut(edge(4, 4), hole(4, 4));
            const thigh = (list, x1, y1) => [P(28, 20, 34, 6, 46, -8, x1 + 1, y1 - 3, x1 + 3, y1 + 2, 48, 6, 42, 20, 35, 25), list, {tex: (x, y, d) => d > -2 ? .14 : abs((x - 34) * .75 + (y - 14)) < .8 ? -.26 : M.grain(y, x) * .8}];
            const body = once(() => [0, 1, 2].map(stage => [0, 1].map(b => once(() => draw(132, 124, [
                /* The half that is still only an idea. */
                ...(stage ? [] : [...pencil([12, -14], [22, -50], [50, -46], [26, -6]), ...pencil([22, -50], [36, -18])]),
                ...(stage < 1 ? [] : [[P(10, -12, 20, -50 - b, 36, -52 - b, 52, -44 - b * 2, 30, -4), PAPER, {v: .06, tex: (x, y) => abs((x - 12) * .74 + (y + 10) * 1.0) % 9 < 1 ? .2 : abs((x - y * .9) % 11) < 1 ? .16 : rough(x, y, 9) * .14}]]),
                /* What it is drawn on, rolled up and worn as a tail. */
                [L([14, 2, 7.4], [46, -18, 9]), PAPER, {tex: (x, y) => { const u = (x - 14) * .88 - y * .47; return abs(u - 12) < 1.6 || abs(u - 15.5) < .6 ? -.3 : rough(x, y, 7) * .16; }}], [E(49, -20, 5.4, 9, -.5), PAPER, {v: .16, tex: (x, y) => sin(hypot((x - 49) * 1.4, y + 20) * 1.9 + atan2(y + 20, x - 49)) * .24}],
                /* Legs. The far ones were never finished; the last part rubs out one that was. */
                ...pencil([-6, 26], [-16, 40], [-10, 56]), ...pencil([14, 26], [26, 42], [20, 58]),
                ...(stage > 1 ? [...pencil([30, 18], [58, -12], [44, 18]), ...pencil([58, -12], [60, 54], [50, 57])] : [point(57, -12 + b, 60, 50), rule(60, 50, 50, 57, 1.5), thigh(PEAR, 57, -12 + b), ...pin(57, -12 + b, 3.4)]),
                /* The set square. */
                [side, PEAR, {v: -.3, flat: true}], [square, PEAR, {tex: (x, y, d) => M.grain(x * .7 + y * .5, y) * .7 + (d > -2.2 ? .12 : 0) + (y > 21.5 && y < 25 && floor(x + 90) % 5 === 0 ? -.3 : 0)}],
                [L([-11, -12, 1], [-28, 19, 1]), PEAR, {...PLAIN, v: -.18}],
                /* Neck: two steel rods and a spring. */
                rule(1, -37, -20, -47 - b, 1.6), rule(-1, -33, -21, -42 - b, 1.6), rule(-20, -44 - b, -36, -46 - b, 2.2), ...pin(-20, -44 - b, 3.4), [L([0, -36, 5]), STEEL, {tex: M.metal}], [L([-34, 18, 5]), STEEL, {tex: M.metal}], [L([34, 18, 5]), STEEL, {tex: M.metal}]
            ])))));
            /* The lamp is its head, and looks where the pencil goes. */
            const heads = once(() => [0, 1, 2].map(way => [0, 1].map(lit => once(() => { const a = [.75, .35, -.1][way], c = cos(a), s = sin(a), at = (u, v) => [u * c - v * s, u * s + v * c], q = (...n) => { const o = []; for (let i = 0; i < n.length; i += 2) o.push(...at(n[i], n[i + 1])); return P(...o); }; return draw(52, 48, [
                [E(...at(0, 10), 11, 3.4, a), GLOW, {flat: true, v: lit ? .4 : .12}],
                [L([...at(3, -9), 1], [...at(10, -17), .8], [...at(18, -17), .5]), LAMP, {}], [L([...at(-1, -9), 1], [...at(3, -20), .8], [...at(10, -23), .5]), LAMP, {v: -.1}],
                [q(-4, -11, 5, -11, 13, 9, 6, 11, -6, 11, -13, 9), LAMP, {tex: (x, y) => { const u = x * c + y * s, v = y * c - x * s; return (v > 6.6 ? .16 : v > 5.4 ? -.18 : 0) + (abs(u + 5 + (v - 9) * -.24) < 1.2 ? .22 : 0); }}],
                [E(...at(0, -11), 5, 3.4, a), GOLD, {tex: M.metal}], [E(...at(2, 13), 4, 3, a), GLOW, {flat: true, v: .4}],
                /* The chain that switches it off. */
                ...[0, 1, 2].map(i => [E(...at(-7, 14 + i * 3), .9, .9), GOLD, {flat: true, v: .1}])
            ]); }))));
            /* The arm that draws. Two moments: thinking, and drawing. */
            const arms = once(() => [0, 1, 2, 3].map(k => once(() => { const n = k & 1, drawn = k > 1, hx = n ? -38 : -44, hy = n ? 40 : 32, a = n ? 1.95 : 2.35, c = cos(a), s = sin(a); return draw(140, 130, [
                ...(drawn ? [...pencil([-34, 18], [-54, 4 + n * 3], [hx, hy]), ...pencil([-32, 21], [-51, 9 + n * 3])] : [rule(-34, 18, -54, 4 + n * 3), rule(-54, 4 + n * 3, hx, hy, 2.2), ...pin(-54, 4 + n * 3, 3)]),
                [L([hx - c * 15, hy - s * 15, 2.6], [hx + c * 11, hy + s * 11, 2.6]), GOLD, {tex: (x, y) => { const v = (y - hy) * c - (x - hx) * s, u = (x - hx) * c + (y - hy) * s; return u < -13 ? LAMP[1] : u < -10.6 ? STEEL[1] : v > .7 ? -.24 : v < -.9 ? .1 : 0; }}], [P(hx + c * 11 - s * 2.6, hy + s * 11 + c * 2.6, hx + c * 11 + s * 2.6, hy + s * 11 - c * 2.6, hx + c * 19, hy + s * 19), PEAR, {v: .2, tex: (x, y) => (x - hx) * c + (y - hy) * s > 15.4 ? PEN[3] : 0}],
                [L([hx - 4, hy - 4, 2], [hx + 1, hy, 2]), STEEL, {tex: M.metal}], [L([hx - 2, hy + 3, 1.8], [hx + 3, hy + 3, 1.6]), STEEL, {v: -.1, tex: M.metal}]
            ]); })));
            /* A corner that is still open: a hole in the paper with light behind it. A shut one is screwed down. */
            const corners = once(() => [draw(22, 22, [[E(0, 0, 8.4, 8.4), GOLD, {tex: M.metal}], [E(0, 0, 6, 6), GLOW, {flat: true, v: .3, tex: (x, y) => hypot(x, y) < 3 ? .2 : 0}]]), draw(18, 18, [[E(0, 0, 6.6, 6.6), STEEL, {tex: M.metal}], [B(0, 0, 10, 2, 0, .7), STEEL, {...PLAIN, v: -.4}]])]);
            /* The bottle it is drawn from stands in the middle of it. */
            const bottle = once(() => [0, 1].map(big => draw(34, 34, [[P(-8, -7, 8, -7, 12 + big, 3, 12 + big, 12, -12 - big, 12, -12 - big, 3), INK, {v: .1, tex: (x, y, d) => d > -1.8 ? .24 : y < 0 ? .1 : x < -6 && x > -9 ? .3 : -.02}], [B(0, -9, 12, 5, 1.4), GOLD, {tex: M.metal}], [B(0, 5, 13, 7, 1), GLOW, {flat: true, v: .1, tex: (x, y) => abs(y - 5) < .6 && abs(x) < 4 ? -.4 : 0}]])));
            LOOKS.b5 = (ctx, boss, t, calm) => {
                const {x, y, dying, phase} = boss, lay = laying(ctx, boss, t), tell = telling(boss), sway = calm ? 0 : sin(t * 1.3), b = sway > .2 ? 1 : 0, busy = tell || boss.attack.state === 'fire', way = see(boss, x) < -.3 ? 0 : see(boss, x) > .3 ? 2 : 1;
                lay(body()[min(2, phase)][b](), x, y);
                if (dying < .7) { lay(heads()[way][tell ? 1 : 0](), x - 40, y - 38 - b, 1.4); lay(arms()[(phase && !alive(boss, 'left') ? 2 : 0) + (busy && (calm || sin(t * 5) > -.3) ? 1 : 0)](), x, y, 1.4); }
                if (dying > 0) return;
                if (phase < 2) for (let k = phase ? 1 : 0; k < 3; k++) { const id = k === 0 ? 'top' : k === 1 ? 'right' : 'left', lit = open(boss, id), gx = k === 0 ? 0 : k === 1 ? 34 : -34, gy = k ? 18 : -36; if (phase && !alive(boss, id)) continue; lay(corners()[lit && !phase ? 0 : 1], x + gx, y + gy); if (lit && !phase && boss.hurt > .4) struck(ctx, x + gx, y + gy, 11, 11, 12); }
                if (phase) { lay(bottle()[min(1, phase - 1)], x, y - 2); if (boss.hurt > .4) struck(ctx, x, y - 2, 15, 14); }
                if (tell) gather(ctx, x, y + 30, boss.attack.p, t, '#ffd27a');
            };
        }

        /* ---------- 8. The Good Room: the best settee, under plastic since the day it came, with a cord across it and a china dog to see that nobody sits down ---------- */
        {
            own('b8');
            const PLUSH = ['#e4a0b4', '#d48ca4', '#c47894', '#a86080', '#743c60', '#2c1430'], WOOD = ['#e8b478', '#d09860', '#b47c4c', '#94603c', '#623a30', '#28141c'], CHINA = ['#fffdf4', '#f4eeea', '#dcd8e4', '#b4b4d0', '#7c7ca8', '#2c2c50'], RUST = ['#f4a874', '#dc885c', '#c06c4c', '#985040', '#643438', '#2c1420'], SHADE = ['#fff2c0', '#fce09c', '#f0c47c', '#d8a060', '#985c40', '#3c2020'], CORD = ['#f07880', '#d8606c', '#b84860', '#903450', '#602040', '#28101c'], FOIL = ['#f0f8ff', '#d4e4f4', '#b8cce8', '#94a8d0', '#6070a0', '#282c54'], WAD = ['#fffaf0', '#f8ecd8', '#e8d4bc', '#c8ac9c', '#907078', '#3c2838'], SPRING = ['#f0f4f8', '#ccd8e4', '#a4b4cc', '#7888ac', '#485880', '#1c2440'], HOLLOW = ['#4c2444', '#401c3c', '#341634', '#28102c', '#1e0a24', '#14061a'], SILK = ['#fff8c8', '#ffe894', '#ffd060', '#f0a848', '#a86038', '#442420'];
            const {GOLD} = C;
            const claw = (x, y, way, list = WOOD) => [[melt(2, W([x - way, y - 3, 4.4], [x + way * 4, y + 4, 3.2], [x + way * 1.4, y + 9, 2], [x + way * 3, y + 12, 2.4]), E(x + way * 3.4, y + 13.4, 4.4, 2.7)), list, {tex: (u, v) => hypot((u - x - way) / 2, (v - y) / 2.4) < 1 ? .16 : 0}], [E(x + way * 1, y + 14.4, 1, 1), list, {...PLAIN, v: -.4}], [E(x + way * 4, y + 14.6, 1, 1), list, {...PLAIN, v: -.4}]];
            /* Buttons, pulled in deep; over them the plastic, which catches the light in long slants. */
            const plush = (x, y) => { const u = (x + y * .6 + 200) % 13 - 6.5, v = (x - y * .6 + 200) % 13 - 6.5, dent = max(0, 1 - hypot(u, v) / 4) * -.3; return dent - (min(abs(u), abs(v)) < .5 ? .08 : 0) + sheen(x, y); };
            const sheen = (x, y) => { const k = (x * .8 + y + 300) % 31; return k < 2 ? .3 : k > 4 && k < 5 ? .18 : 0; };
            const BACK = [[-39, 6], [-43, -12], [-42, -30], [-33, -39], [-21, -38], [-9, -29], [2, -17], [14, -10], [27, -9.4], [38, -6], [42, 4]];
            const settee = once(() => [0, 1].map(burst => hand(120, 106, [
                /* The plastic stands off a little everywhere, and is tied at one end. */
                [W(...BACK.slice(1).map(([x, y]) => [x + (x > 30 ? 3 : x < -36 ? -2 : 2), y - 3 + sin(x) * .7, 2 + sin(x * .7) * .6])), FOIL, {v: -.08, tex: (x, y) => rough(x, y, 4) * .3}],
                ...claw(-20, 20, 1).map(([s, l, o]) => [s, l, {...o, v: -.2}]), ...claw(20, 20, -1).map(([s, l, o]) => [s, l, {...o, v: -.2}]),
                [S(1.4, ...BACK.flat(), 42, 22, -39, 22), PLUSH, {tex: plush}],
                [W(...BACK.slice(1, 10).map(([x, y], i) => [x, y, 2 + (i === 4 ? 1.6 : i & 1 ? .5 : 0)])), WOOD, {tex: M.metal}],
                /* One end rolls right over, the other hardly at all. */
                [E(-37, -29, 10, 10), PLUSH, {tex: (x, y) => { const r = hypot(x + 37, y + 29); return (sin(r * 1.4 + atan2(y + 29, x + 37)) * .18) + sheen(x, y); }}], [E(-37, -29, 2.8, 2.8), GOLD, {tex: M.metal}],
                [W([-39, -21, 4.4], [-42, -9, 5.2], [-42, 3, 6], [-38.6, 14, 5.4]), PLUSH, {tex: sheen, v: .04}], [E(39, -3, 6.4, 6.4), PLUSH, {tex: (x, y) => sin(hypot(x - 39, y + 3) * 1.7) * .14 + sheen(x, y)}], [W([39, 0, 4.2], [41, 8, 5], [39.6, 15, 4.6]), PLUSH, {v: -.02, tex: sheen}],
                [Q(-37, 5, -28, 1.6, -12, 2.4, -1, 3.4, 12, 2, 28, 1.8, 36, 5, 37, 12, 30, 16, 12, 16.6, -1, 15.4, -14, 17, -30, 16, -37, 13), PLUSH, {v: .1, tex: (x, y) => (abs(x + 1 + sin(y * .5) * .6) < .6 ? -.24 : 0) + (abs(y - 13 + abs(x + 1) * .02 - 1) < .6 ? -.18 : 0) + (hypot((x + 19) / 9, (y - 6) / 3) < 1 || hypot((x - 17) / 9, (y - 6) / 3) < 1 ? .08 : 0) + sheen(x, y)}],
                [Q(-41, 16, 0, 16, 42, 16, 41, 22, 33, 26, 22, 25, 10, 23, 0, 25.6, -10, 23, -22, 25, -33, 26, -41, 22), WOOD, {tex: (x, y) => M.grain(x, y) * .7 + (hypot((x + 1) / 6, (y - 20) / 2.6) < 1 ? .2 : 0)}],
                ...claw(-36, 24, -1), ...claw(36, 24, 1),
                ...[-37, -27, -17, -7, 3, 13, 23, 33].map((x, i) => [Q(x - 5, 13, x + 5, 13, x + 5.4, 16 + i % 2, x + 1, 19 + i % 3, x - 4, 17.4), FOIL, {v: -.04 + i % 2 * .06, flat: true, tex: (u, v) => v < 14.4 ? .16 : abs(u - x + (v - 14) * .5) < .6 ? .14 : 0}]),
                /* It still has its label on. */
                [W([-46, -25, .7], [-51, -21, .7], [-51, -14, .7]), CORD, PLAIN], [S(.8, -55, -15, -51, -16, -47, -14, -46, -8, -47, -1, -52, 0, -56, -3), CHINA, {flat: true, tex: (x, y) => abs(y + 8) < .6 || abs(y + 5) < .6 ? -.3 : 0}],
                ...(burst ? [
                    /* It fell on its head, and what was kept in it comes out. */
                    [Q(-23, -13, -15, -20, -6, -15, 3, -21, 12, -16, 22, -18, 20, -4, 25, 8, 18, 19, 6, 16, -6, 21, -17, 16, -25, 9, -20, -2), WAD, {v: .06, tex: (x, y) => rough(x, y, 3) * .3}], [Q(-17, -11, -6, -11, 4, -15, 16, -12, 15, -1, 19, 8, 12, 14, -4, 13, -16, 12, -15, 0), HOLLOW, {flat: true}],
                    ...[[-19, 14, -23, -20], [18, 14, 25, -16], [2, -10, 3, -27]].flatMap(([x0, y0, x1, y1]) => [L([x0, y0, .8], [x1, y1, .8]), ...[0, 1, 2, 3, 4].map(i => { const k = i / 4, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; return L([x - 4, y - 1.4, 1.2], [x + 4, y + 1.4, 1.2]); })].map((shape, i) => [shape, SPRING, {soft: true, v: i ? .1 : -.3}])),
                ] : [])
            ])));
            /* The cushion nobody has ever leaned on. */
            const cushion = once(() => [0, 1].map(n => hand(44, 40, [
                ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [L([a * 13, b * 10, 1.6], [a * 17, b * 12.6 + n, 2.2]), CORD, {}]),
                [S(1.1, -15, -12 - n, -7, -9.4 - n * 2, 0, -8.6 - n * 2, 7, -9.6 - n * 2, 15, -12 - n, 13, -5, 12.6, 1, 15, 12, 6, 10 + n, 0, 9.4 + n, -7, 10 + n, -15, 12, -13, 5, -12.6, -1), SILK, {v: .1, tex: (x, y) => { const r = hypot(x, y * 1.2); return r < 2 ? -.4 : abs(r - 6.6) < .7 ? -.18 : (abs(x) - abs(y * 1.2)) ** 2 < .5 ? -.12 : 0; }}]
            ])));
            /* Two brass posts and a cord. Once it is broken it hangs from one of them. */
            const rope = once(() => [0, 1].map(broken => hand(84, 48, [
                [L([-28, -9, 1.5], [-28, 14, 1.7]), GOLD, {tex: M.metal}], [E(-28, 15, 5.4, 2.2), GOLD, {tex: M.metal}], [E(-28, -11, 2.8, 2.8), GOLD, {tex: M.metal}],
                ...(broken ? [[W([-28, -8, 1.6], [-23, -2, 1.8], [-20, 6, 1.8], [-21, 14, 1.3]), CORD, {tex: (x, y) => sin((x + y) * 1.8) * .14}]] : [
                    [L([27, -9, 1.5], [27, 14, 1.7]), GOLD, {tex: M.metal}], [E(27, 15, 5.4, 2.2), GOLD, {tex: M.metal}], [E(27, -11, 2.8, 2.8), GOLD, {tex: M.metal}],
                    [W([-28, -8, 1.6], [-17, 0, 1.9], [-1, 3.6, 2.1], [15, 0, 1.9], [27, -8, 1.6]), CORD, {tex: (x, y) => sin((x + y) * 1.8) * .14}]])
            ])));
            const lamp = once(() => [0, 1].map(lit => hand(40, 66, [
                [W([0, -12, 1.4], [0, 6, 1.2], [0, 11, 2.2], [0, 16, 1.2], [0, 27, 1.8]), GOLD, {tex: M.metal}], [E(0, 28, 6, 2.4), GOLD, {}], [E(0, 2, 2.6, 3.4), CHINA, {}],
                ...[-11, -7, -3, 1, 5, 9].map((x, i) => [L([x + 1, -8, .9], [x + 1, -4 - i % 2, .8]), CORD, {v: .05}]),
                [S(.8, -6, -29, 0, -30.4, 5, -30, 7, -23, 10, -15, 14.6, -9, 7, -7, 0, -6.6, -7, -7, -14.6, -9, -10, -16, -7, -23), SHADE, {flat: !!lit, v: lit ? .34 : -.04, tex: (x, y) => (abs(x * 2.2 / (y + 40) * 5 % 2) < .28 ? -.14 : 0) + (y > -11 ? -.12 : 0)}], [E(0, -31, 1.8, 1.8), GOLD, {}]
            ])));
            /* The china dog. It has been told to sit there, and it does; only its head follows you. */
            /* pose: 0 sits, 1 has seen something, 2 says so, 3 did not expect this. */
            const dogs = once(() => [0, 1].map(way => [0, 1, 2, 3].map(pose => once(() => {
                const [hx, hy] = [[4, -13], [3, -17], [7, -15], [1, -12]][pose], jaw = pose === 2, wag = [0, -3, 3, 2][pose];
                const dog = [
                    [melt(4, W([-9, 16, 3.4], [-15, 14, 2.8], [-17 + wag * .4, 7, 2.4], [-14 + wag, 1, 1]), E(-5, 14, 8, 6.6, -.2), W([-4, 11, 7.6], [0, 3, 6.8], [3, -4, 5]), W([5, 2, 4], [7, 11, 2.8], [6.6, 19, 2.6]), E(9, 20, 3.8, 2.2), E(-3, 20, 5, 2.4)), CHINA, {tex: (x, y) => { const q = hypot((x + 6) / 6.6, (y - 7) / 6.4) + sin(atan2(y - 7, x + 6) * 3) * .1; return q < 1 ? [RUST, q > .84 ? -.08 : .04] : abs(x - 4 - (y - 12) * .1) < .8 && y > 8 && y < 18 ? -.16 : hypot(x - 1, y + 1) < 2 ? .22 : 0; }}],
                    [W([-3, -5, 1.3], [2, -2, 1.7], [7, -4, 1.2]), GOLD, {}], [E(4, 0, 2.3, 2.3), GOLD, {tex: M.metal}],
                    [melt(3, E(hx, hy, 8, 7.4), W([hx + 5, hy + 1, 5], [hx + 11, hy + 2 - (jaw ? 2 : 0), 3.6], [hx + 14, hy + 2.4 - (jaw ? 2.6 : 0), 2.6])), CHINA, {soft: true, v: .06, tex: (x, y) => hypot((x - hx - 1) / 4, (y - hy + 5) / 4) < 1 ? [RUST, .06] : hypot(x - hx + 3, y - hy + 4) < 1.6 ? .2 : 0}],
                    ...(jaw ? [[W([hx + 5, hy + 6, 2.2], [hx + 11, hy + 7, 1.7]), CHINA, {v: -.06}], [W([hx + 7, hy + 4.4, .9], [hx + 12, hy + 3.4, .8]), CORD, {...PLAIN}]] : [[W([hx + 7, hy + 5, .5], [hx + 11, hy + 6, .6], [hx + 14, hy + 4.6, .5]), CHINA, {...PLAIN, v: -.4}]]),
                    [pose === 3 ? W([hx - 3, hy - 6, 2.4], [hx - 8, hy - 9, 3.6], [hx - 13, hy - 7, 2.6]) : pose === 1 ? W([hx - 3, hy - 6, 2.4], [hx - 7, hy - 4, 3.8], [hx - 9, hy + 3, 3.4]) : W([hx - 3, hy - 6, 2.4], [hx - 6, hy, 3.9], [hx - 6, hy + 8, 3.9], [hx - 5, hy + 12, 1.8]), RUST, {}],
                    [E(hx + 15.6, hy + (jaw ? -1.4 : 1), 2.2, 1.9), CHINA, {...PLAIN, tex: () => CHINA[5]}], [E(hx + 4.6, hy - 1.4, pose === 3 ? 2 : 1.5, pose === 3 ? 2.2 : 1.9), CHINA, {...PLAIN, tex: () => CHINA[5]}], [B(hx + 4.5, hy - 2.5, 1, 1), CHINA, {...PLAIN, tex: () => CHINA[0]}]
                ];
                return hand(64, 64, way ? dog : about(dog));
            }))));
            const carpet = tile((i, j) => { const u = abs(i % 24 - 12), v = abs(j % 24 - 12); return u + v > 11 && u + v < 14 ? '#7c4058' : u + v < 4 ? '#886048' : i % 24 === 0 || j % 24 === 0 ? '#502848' : '#5c3050'; });
            const ROOM = 200, upright = once(() => { const c = document.createElement('canvas'); c.width = c.height = ROOM; return c; }), TURN = [PI, -PI / 2, 0, PI / 2], WALLS = [0, 1, 3];
            LOOKS.b8 = (ctx, boss, t, calm) => {
                const {x, y, dying} = boss, r = boss.room || {wall: 0, from: 0, fall: 1, open: 0, wake: [0, 0, 0, 0]}, wide = r.open > 0 || dying > 0, tell = telling(boss);
                /* The eyes in the walls belong to this world: shut, but a lid that has been knocked on does not close all the way again. */
                const eyes = here => { if (dying < .5) for (const wall of WALLS) {
                    if ((wall === r.wall) !== here) continue;
                    const shut = wall === r.wall ? 1 : r.wake[wall] / 4 * .7 + (calm ? 0 : .07 + .07 * sin(t * 5 + wall * 2) * (sin(t * .9 + wall) > .3 ? 1 : 0));
                    wallEye(ctx, wall === 0 ? 90 : wall === 1 ? 180 : 0, wall === 0 ? 15 : 104, wall, boss.entering > 0 ? 0 : shut, wall === r.wall, wall === 0); // the one in the ceiling looks out from under the bar with the name
                } };
                eyes(false);
                if (dying > .92) return;
                const spin = r.fall < 1 ? r.fall * r.fall : 1, a0 = TURN[r.from], turn = (TURN[r.wall] - a0 + PI * 5) % TAU - PI, slip = r.fall < 1 && !calm ? sin(r.fall * PI) : 0;
                /* Everything is put together upright, then turned as one picture in sixteenths of a turn, pixel for pixel. */
                const page = upright(), to = page.getContext('2d'), angle = round((a0 + turn * spin) / TAU * 16) / 16 * TAU, c = round(cos(angle) * 1e6) / 1e6, s = round(sin(angle) * 1e6) / 1e6, lay = laying(to, boss, t, 20);
                to.setTransform(1, 0, 0, 1, 0, 0); to.clearRect(0, 0, ROOM, ROOM); to.translate(ROOM / 2, ROOM / 2);
                /* The carpet comes along to every wall. */
                ground(to, boss, carpet, 0, 27, calm, {half: 58, rows: 23, lip: '#28142c', still: r.wall !== 2 && r.wall !== 0}); if (!dying && !(boss.entering > .02)) shadow(to, 0, 38, 43, 4 - round(slip * 2), '#2c1836');
                const nod = calm ? 0 : round(sin(t * 1.7) * 1.2);
                lay(lamp()[tell || wide ? 1 : 0], 40 + nod * .5 + slip * 9, -27 - slip * 4, 1.4);
                lay(settee()[wide ? 1 : 0], 0, 0);
                if (dying < .5) lay(dogs()[see(boss, x) * (r.wall === 0 ? -1 : 1) > 0 ? 1 : 0][wide ? 3 : tell ? 1 : boss.attack && boss.attack.state === 'fire' && !calm && boss.attack.t % 1.2 < .5 ? 2 : 0](), 9 + slip * 12, -25 - slip * 12 + (calm ? 0 : round(slip * 2)), 1.6);
                lay(rope()[wide ? 1 : 0], 0, 23 + slip * 3, 1.2);
                if (wide && dying < .7) { const puff = calm ? 0 : sin(t * 2.4) > 0 ? 1 : 0; lay(cushion()[puff], 0, -puff); if (boss.hurt > .4 && !dying) struck(to, 0, 0, 19, 16); }
                ctx.save(); ctx.imageSmoothingEnabled = false; ctx.transform(c, s, -s, c, round(x), round(y)); ctx.drawImage(page, -ROOM / 2, -ROOM / 2); ctx.restore(); eyes(true); // the one it stands on looks out from under the carpet
                if (tell) gather(ctx, x, y + 14, boss.attack.p, t, '#a8ffd8', 26);
            };
            /* Half an eye that sticks out of a wall. */
            function wallEye(ctx, ex, ey, wall, open, looking, flat) {
                const far = 21;
                for (let a = -far; a <= far; a++) {
                    const u = a / far, lid = round((1 - u * u) * 19), lit = round(lid * clamp(open));
                    if (lid < 1) continue;
                    const dot = (from, long, colour) => { if (long <= 0) return; ctx.fillStyle = ink(colour); if (flat) ctx.fillRect(ex + a, ey + from, 1, long); else ctx.fillRect(wall === 1 ? ex - from - long : from, ey + a, long, 1); };
                    dot(0, lid + 2, DARK); dot(0, lid, abs(a) % 5 === 2 ? '#d8909c' : '#f0b4b0'); dot(max(0, lid - 2), 2, WHITE);
                    if (lit > 1) { dot(0, lit, '#fff6e0'); const s = Math.sqrt(max(0, 60 - a * a)); if (s > 1) dot(0, min(lit, round(s + 3)), looking ? '#ff8a3c' : '#c05a34'); if (abs(a) < 4) dot(1, min(lit - 1, 6), DARK); }
                    else if (abs(a) % 6 === 0) dot(lid, 4, '#f0b4b0');
                }
            }
        }

        /* ---------- 12. The Other Half: a fox in front of the glass, and the one in the glass, who does as it does. Nearly ---------- */
        {
            own('b12');
            const JADE = ['#c8f4dc', '#9ce0c4', '#74c8b0', '#509c94', '#2c5c68', '#102834'], SNOW = ['#fffdf4', '#f4f0e0', '#dcdcd0', '#acb8bc', '#688090', '#203040'], ROSE = ['#f0a8cc', '#d888bc', '#b86cac', '#8c4c90', '#542c68', '#241438'], DUSK = ['#ffe8f4', '#f4d0e4', '#dcacd0', '#b080b4', '#745088', '#2c1c44'], FROG = ['#f0b068', '#dc9450', '#c07840', '#985838', '#5c3434', '#281820'], SASH = ['#7cc0f0', '#5ca4dc', '#4488c4', '#30689c', '#204468', '#101c34'], HEART = ['#fffbe0', '#ffe8a0', '#ffc070', '#f08058', '#b04060', '#481838'];
            const {GOLD} = C;
            /* x counts from the glass outward. who: 0 the one in the room, 1 the one in the glass. pose: 0 sits, 1 gathers itself, 2 has lost it, 3 stretches up the glass. wag: where the tail has got to. */
            const fox = (who, pose, wag) => {
                const [COAT, PALE, TIE] = who ? [ROSE, DUSK, SASH] : [JADE, SNOW, FROG], [hx, hy] = [[24, -20], [28, -12], [27, -15], [20, -27]][pose], sit = pose === 1 ? 3 : pose === 3 ? -2 : 0, w = [-3, 0, 3][wag], fur = M.fur(who ? .5 : -.3, .1);
                const tail = who ? [[31, 27, 5], [41, 33, 7], [53, 31, 8.6], [61 + w * .4, 19, 8], [60 + w, 6, 5], [54 + w * 1.6, -2, 1.2]] : [[31, 27, 5], [41, 31, 7], [51, 24, 8.8], [53 + w * .4, 9, 8.6], [47 + w, -6, 6.6], [43 + w * 1.6, -16, 3.6], [44 + w * 2, -23, .8]];
                /* One animal in one piece: brush, haunch, back, chest, neck and legs. */
                const body = tufts(melt(5, W(...tail), E(30, 21 + sit * .5, 12, 13.6 - sit * .5, .25), W([hx + 2, hy + 6, 6.4], [21, 0 + sit, 8.4], [25, 15 + sit, 11]), E(17, 5 + sit, 7.4, 10, -.15), W([17, 8 + sit, 5], [15, 21, 3.8], [13, 33, 3]), E(11.4, 34.4, 4, 2.4), W([31, 31, 4], [24, 34.4, 3.2], [19, 35, 2.6])), 1.5, who ? .4 : -.4);
                const haunch = (x, y) => { const r = hypot((x - 29) / 11, (y - 22 - sit * .5) / 12.4), side = atan2(y - 22, x - 29); return side < -.9 || side > 2.3 ? r > .92 && r < 1.08 ? -.22 : r > .72 && r <= .92 ? .1 : 0 : 0; };
                const tip = (x, y) => (who ? 7 - y + (x - 57) * .5 + lump(x * 2 + 90, y + 90, 3) * 5 : -5 - y - (x - 46) * .5 + lump(x * 2 + 90, y + 90, 3) * 6) > 2 && x > 38;
                const coat = (x, y, d, nx, ny) => {
                    if (tip(x, y)) return [PALE, .06];
                    if (x < 21 && y < 13 + sit && y > hy + 9 && x - 9 < 7.6 - abs(y + 2 - sit) * .3 + lump(y * 2 + 90, x + 90, 3) * 3) return [PALE, y > hy + 12 ? -.12 : -.2];
                    if (y > 24 + lump(x * 3 + 90, 90, 3) * 5 && x < 19) return y > 32 && abs(x - 11) < 3.4 && round(x) % 2 ? COAT[5] : COAT[4];
                    /* Night has got into the coat of the other one: a few stars, far apart. */
                    if (who && [[29, 4], [36, 17], [24, 24], [32, 29], [23, -4], [49, 32]].some(([a, b]) => abs(x - a) + abs(y - b) < 1.6)) return PALE[2];
                    return fur(x, y) + haunch(x, y) + (x > 36 && x < 40 && y > 16 ? -.14 : 0);
                };
                const raised = pose === 1 ? [[19, 4, 4.4], [13, 7, 3.6], [8, 1, 3], [6, -5, 2.6]] : pose === 3 ? [[18, -2, 4.6], [14, -9, 3.6], [9, -14, 3], [7, -20, 2.8]] : pose === 2 ? [[18, 5, 4.4], [13, 12, 3.6], [14, 19, 2.8]] : [[18, 4, 4.4], [13, 11, 3.6], [8, 8, 2.8], [5.6, 6, 2.6]];
                const down = pose === 2 || pose === 1, back = down ? Q(hx + 2, hy - 4, hx + 9, hy - 9, hx + 17, hy - 9, hx + 19, hy - 7, hx + 12, hy - 1, hx + 6, hy + 2) : Q(hx + 2, hy - 6, hx + 5, hy - 14, hx + 11, hy - 21, hx + 13, hy - 12, hx + 11, hy - 1);
                const near = down ? Q(hx - 5, hy - 5, hx - 1, hy - 12, hx + 8, hy - 15, hx + 11, hy - 14, hx + 7, hy - 8, hx + 3, hy - 3) : who ? Q(hx - 7, hy - 4, hx - 6, hy - 12, hx - 3, hy - 16, hx + 2, hy - 12, hx + 4, hy - 5) : Q(hx - 7, hy - 4, hx - 6, hy - 14, hx - 2, hy - 22, hx + 2, hy - 15, hx + 4, hy - 5);
                const head = tufts(melt(3.4, E(hx, hy, 10.6, 8.8, -.08), W([hx - 4, hy + 1, 6], [hx - 10, hy + 3, 3.8], [hx - 15, hy + 3.6, 1.9]), Q(hx + 3, hy, hx + 13, hy + 1, hx + 15, hy + 7, hx + 8, hy + 8, hx + 1, hy + 9)), .9, .3);
                return [
                    [back, COAT, {v: -.14, tex: fur}],
                    [body, COAT, {tex: coat}],
                    [W(...raised), COAT, {soft: true, v: .07, tex: (x, y) => x < 12 ? COAT[4] : pose === 2 && y > 14 ? COAT[4] : fur(x, y)}],
                    /* A bow that is tied, and one that has come undone. */
                    [W([hx - 7, hy + 10, 2], [hx, hy + 12, 2.6], [hx + 9, hy + 9, 2]), TIE, {}], ...(who ? [[W([hx - 5, hy + 11, 2], [hx - 8, hy + 17, 2.2], [hx - 5, hy + 25, 1.2]), TIE, {}]] : [[Q(hx - 6, hy + 11, hx - 14, hy + 7, hx - 15, hy + 12, hx - 12, hy + 16), TIE, {v: .08}], [Q(hx - 6, hy + 12, hx - 1, hy + 18, hx - 5, hy + 21, hx - 9, hy + 18), TIE, {v: -.05}], [E(hx - 6, hy + 11.6, 2, 2), TIE, {v: .1}]]),
                    [head, COAT, {soft: true, tex: (x, y) => y > hy + 2.6 + (x > hx + 4 ? 1 : 0) + lump(x * 2 + 90, 90, 3) * 1.8 - 1 ? [PALE, .06] : abs(x - hx + 7) < 2.4 && y > hy - 1 && y < hy + 1 ? .1 : fur(x, y)}],
                    [near, COAT, {soft: true, v: .09, tex: (x, y, d) => d < -2.3 && y < hy - 7 && !down ? [PALE, -.2] : 0}], ...(who && !down ? [[Q(hx - 4, hy - 16, hx - 9, hy - 14, hx - 8, hy - 9, hx - 3, hy - 11), COAT, {v: .14}]] : [[Q(hx - 6, hy - 6, hx - 5, hy - 10, hx - 1, hy - 7, hx + 3, hy - 9, hx + 3, hy - 4), COAT, {soft: true, tex: fur}]]),
                    [E(hx - 16, hy + 2.6, 2.1, 1.7), COAT, {v: -.5, air: true}], [L([hx - 17, hy + 1.8, .4], [hx - 16.6, hy + 1.8, .4]), PALE, {...PLAIN, v: .4}],
                    /* Shut, open, or a little too open. */
                    ...(pose === 0 && !who || pose === 1 && who ? [[W([hx - 7.4, hy - .4, .7], [hx - 5, hy + 1.2, .8], [hx - 2, hy - .2, .7]), COAT, {...PLAIN, v: -.6}]] : [[E(hx - 4.8, hy - .2, 2.7, pose === 2 ? 3 : 2.3), PALE, {...PLAIN, v: .34}], [E(hx - 5.4, hy + .2, 1.9, pose === 2 ? 1.6 : 2.4), COAT, {...PLAIN, tex: () => COAT[5]}], [B(hx - 5.5, hy - 1.5, 1, 1), PALE, {...PLAIN, tex: () => PALE[0]}]])
                ];
            };
            /* Its half of the frame: carved, gilt, and worn where paws have been. */
            const carve = (x, y, d, nx, ny) => { const k = y * .34 + sin(y * .17) * 1.2; return M.metal(x, y, d, nx, ny) * .5 + (abs(x - 2.4 - sin(k) * 1.3) < .8 ? .2 : 0) + (abs(((y + 90) % 19) - 9) < 1 ? -.16 : 0) + (y > -4 && y < 9 ? -.08 : 0); };
            const frame = [
                [S(.7, 0, -40, 3.6, -42, 5, -30, 3.8, -16, 3, -2, 4, 6, 3.6, 18, 5, 30, 4.4, 40, 0, 40), GOLD, {flat: true, v: -.02, tex: carve}],
                [W([1, -44, 3.2], [6, -48, 2.8], [12, -46, 2.2], [14, -41, 1.6], [10, -39, 1.4], [9, -42, 1]), GOLD, {tex: M.metal}], [Q(3, -45, 8, -52, 5, -55, 1, -50), GOLD, {v: .06}],
                [S(.9, 0, 35, 8, 35.4, 20, 38, 30, 37.6, 37, 41, 34, 45, 20, 45.6, 0, 45), GOLD, {tex: (x, y) => M.metal(x, y, -3, 0, 0) + (abs(y - 41 + sin(x * .5) * .8) < .7 ? -.22 : 0)}], [W([33, 43, 2.6], [40, 42, 2.2], [41, 37, 1.6], [37, 36, 1.1]), GOLD, {}]
            ];
            const halves = once(() => [0, 1].map(who => [0, 1, 2, 3].map(pose => [0, 1, 2].map(wag => once(() => { const all = [...fox(who, pose, wag), ...frame]; return hand(146, 118, who ? all : about(all)); })))));
            /* What they have in common, and neither knows. */
            const heart = once(() => [0, 1].map(n => hand(34, 34, grown([[S(1.2, 0, 10, -5, 6, -10, -1, -9.6, -6, -6, -9, -2, -8, 0, -5, 2, -8, 6, -9, 9.6, -6, 10, -1, 5, 6), HEART, {v: .14, tex: (x, y) => (x + y * .4 < 0 ? .1 : -.08) + (hypot(x + 5, y + 4) < 2 ? .3 : 0)}]], n ? 1.16 : 1.05))));
            /* The same floor on both sides, and on each in the colors of whoever stands there. */
            const parquet = (a, b, c) => tile((i, j) => { const k = (floor(i / 12) + floor(j / 12)) & 1; return i % 12 === 0 || j % 12 === 0 ? c : k ? a : b; }), floors = [parquet('#326470', '#245260', '#1a404c'), parquet('#643f70', '#523060', '#40244c')];
            /* What each of them did last, and since when: nobody takes up a new pose within a second of the last one. */
            const held = new WeakMap(), hold = (boss, side, now, t) => { let h = held.get(boss); if (!h) held.set(boss, h = [{}, {}]); const p = h[side], since = t - p.t; if (p.now === undefined || since < 0 || now !== p.now && since > 1.1) { p.now = now; p.t = t; } return p.now; };
            /* They come apart at once and close slowly, or they would clap together and open again within the second. */
            const drift = (boss, now, t) => { let h = held.get(boss); if (!h) held.set(boss, h = [{}, {}]); const since = t - h.t; h.gap = h.gap === undefined || !(since >= 0 && since < .5) ? now : max(now, h.gap - since * .55); h.t = t; return h.gap; };
            LOOKS.b12 = (ctx, boss, t, calm) => {
                const s = boss.halves || {apart: 0}, {x, y, dying} = boss, lost = s.apart > .3, tell = telling(boss), fire = boss.attack && boss.attack.state === 'fire', wide = calm || dying ? s.apart : drift(boss, s.apart, t), gap = round(wide * 14 + dying * 30 + (calm || dying ? 0 : .8 * sin(t * 2) + 1.6)), lay = laying(ctx, boss, t);
                if (dying > .95) return;
                /* The one in the glass is always a little late, and the tails later still. */
                const pose = late => lost || dying ? 2 : tell && boss.attack.p > (late ? .3 : 0) ? 1 : fire && boss.attack.t < .5 + late * .25 && boss.attack.t > late * .2 ? 3 : 0, wag = late => calm ? 1 : round(1 + sin(t * 1.5 - late * .5) * 1.2);
                for (const side of [0, 1]) { const px = x + (side ? 1 : -1) * (gap + 33); ground(ctx, boss, floors[side], px, y + 29, calm, {half: 36, rows: 25, lip: side ? '#241438' : '#102834'}); if (!dying && !(boss.entering > .02)) shadow(ctx, px, y + 42, 26, 4, side ? '#2a1838' : '#102c36'); }
                if (s.apart > .05 || dying) {
                    if (!dying) { ctx.fillStyle = ink(HEART[2]); for (let k = -36; k < 38; k += 5) ctx.fillRect(round(x + (calm ? 0 : 2 * sin(k * .2 + t * 3))), round(y + k), 1, 3); }
                    lay(heart()[!calm && !dying && sin(t * 4) > .4 ? 1 : 0], x, y, .7); if (boss.hurt > .4 && !dying) struck(ctx, x, y, 14, 14, 16);
                }
                lay(halves()[0][hold(boss, 0, pose(0), t)][wag(0)](), x - gap, y); lay(halves()[1][hold(boss, 1, pose(1), t)][wag(1)](), x + gap, y);
                /* Nothing but glass between them. It is as light as the gilding: line, glass and line going past in one second were three flashes. */
                if (!dying && wide <= .05) { ctx.fillStyle = ink(SNOW[3]); ctx.fillRect(round(x) - gap, round(y) - 40, gap * 2, 78); ctx.fillStyle = ink(SNOW[2]); ctx.fillRect(round(x) - gap, round(y) - 24, 1, 30); }
                if (tell) for (const side of [-1, 1]) gather(ctx, x + side * (gap + 24), y + 6, boss.attack.p, t, side < 0 ? '#70e8b4' : '#ff90c0', 18);
            };
        }

        /* ---------- K1. The Lifeguard: a pelican that has been holding its breath for years. Every bubble goes into the pouch, and the pouch is what lifts it ---------- */
        {
            own('bk1a');
            const DOWNY = ['#f0fff4', '#d4ece4', '#b0d0d0', '#86acb8', '#506c8c', '#1c2c48'], BILL = ['#ffd890', '#f8bc68', '#e89c4c', '#c47840', '#7c4438', '#301c24'], POUCH = ['#ffc8a0', '#f4a884', '#e48c74', '#c86c68', '#884458', '#34182c'], CAP = ['#f08878', '#dc6460', '#c04850', '#983448', '#5c2440', '#280f20'], CREAMY = ['#fff4e4', '#f0e0d0', '#dcc8bc', '#b8a0a0', '#786478', '#2c2038'], THROAT = ['#fff0b8', '#ffd490', '#ffb078', '#f08468', '#a84860', '#401c34'], TIN = ['#f4f8ff', '#ccd8ec', '#a0b0d0', '#7484ac', '#444c78', '#181c3c'];
            /* Feathers in loose clusters, not in rows. */
            const plume = (x, y) => (lump(x * 1.3 + y * .4 + 300, y * 1.9 + 300, 4) - .5) * .26, quills = (x, y, a, n) => abs(((x * cos(a) + y * sin(a)) + 90 + sin(y * .2) * 1.4) % n) < 1 ? -.17 : 0;
            /* How full the pouch is: slack, half, nearly, and stretched until it has to open. */
            const SAG = [[-34, -11, -30, -5, -22, -1, -10, 2, 2, 1, 11, -3, 15, -10], [-35, -11, -34, -2, -27, 5, -15, 9.4, -2, 9, 9, 4, 15, -3, 16, -10], [-36, -11, -38.6, -1, -34, 9, -23, 15.6, -9, 17, 5, 13, 15, 4, 18, -9], [-34, -4, -38.6, 5, -34, 14, -23, 19.6, -9, 21, 4, 18, 14, 9, 18, -6]];
            const pouch = once(() => SAG.map((shape, n) => once(() => hand(120, 100, [
                /* The far side of the bill, and what is behind it. */
                ...(n > 2 ? [[Q(...shape, 14, -14, -10, -13), THROAT, {v: .02, flat: true, tex: (x, y) => .34 - hypot((x + 8) / 30, (y - 1) / 18) * .5}], [W([-42, -2, 1.6], [-30, -6, 2.4], [-12, -9, 2.6], [14, -11, 3]), BILL, {v: -.1}]] :
                    [[S(1.2, ...shape, 14, -14, -34, -14), POUCH, {v: .04 + n * .03, tex: (x, y) => { const k = (y + 14) / (18 + n * 5), q = (x + 8 + sin(k * 3) * (x + 8) * .12 + 90) % (8 + n * 2.6); return q < 1 && k > .1 && k < .95 ? -.13 : hypot((x + 24) / 5, (y - n * 2 + 5) / 3) < 1 ? .2 : 0; }}]])
            ]))));
            const rim = once(() => hand(120, 100, [[Q(-34, -4, -39, 5, -34, 14, -23, 20, -9, 21, 4, 18, 14, 9, 18, -6, 14, -7, 10, 7, 2, 13, -9, 16, -22, 14.4, -30, 9, -32, 2, -31, -4), POUCH, {v: .1, tex: (x, y) => hypot((x + 28) / 4, (y - 14) / 2) < 1 ? .24 : 0}]]));
            /* pose: 0 stands, 1 fills its chest and lifts a wing, 2 cannot hold it any longer, 3 blows. */
            const bird = once(() => [0, 1, 2, 3].map(pose => once(() => {
                const up = [0, -2, 1, 2][pose], gape = pose === 2, big = [0, 1.6, -1, .6][pose], hx = 21 - (pose === 3 ? 3 : 0), hy = -29 + up;
                const body = tufts(melt(7, E(20, 18, 17 + big, 15.6 - up * .4, .1), W([34, 20, 11], [45, 19, 7], [54, 17, 3.6], [61, 14, .8]), W([38, 24, 7], [50, 22, 3.4], [58, 22, .8]), W([19, 9, 10 + big], [28, 0, 7.6], [31, -10 + up * .5, 6], [28, -19 + up, 5.6], [hx, hy, 8]), E(hx - 1, hy, 9.4, 8.4)), 1.5, -.5);
                const wing = pose === 1 ? [W([28, 12, 7], [40, 2, 8], [50, -14, 7.4], [55, -28, 4.6], [56, -38, 1])] : pose === 3 ? [W([24, 10, 7], [34, 8, 9], [47, 4, 7.6], [58, -3, 4.4], [65, -10, .9])] : [W([24, 10, 7], [33, 14, 9.6], [44, 20, 7], [53, 24, 3.4], [58, 24, .9])];
                return hand(150, 124, [
                    /* Feet that have been standing in water for a long time. */
                    [melt(2, W([13, 32, 2.6], [10, 38, 2.2]), Q(9, 38, 0, 43, 0, 46, 5, 44, 8, 47, 11, 44, 16, 45, 15, 41, 12, 37)), BILL, {v: -.1}], [melt(2, W([29, 32, 2.6], [28, 37, 2.2]), Q(26, 37, 19, 42, 20, 45, 25, 43, 28, 46, 31, 43, 37, 44, 35, 40, 30, 36)), BILL, {}],
                    [Q(hx + 5, hy - 4, hx + 14, hy - 9, hx + 12, hy - 4, hx + 21, hy - 3, hx + 14, hy, hx + 18, hy + 4, hx + 7, hy + 4), DOWNY, {v: -.06}],
                    [body, DOWNY, {tex: (x, y) => plume(x, y) + (y > 6 && x < 12 + sin(y * .4) * 2 ? .1 : 0) + (x > 40 ? quills(x, y, 1.3, 4) : 0)}],
                    /* The cap, tied under the chin, and its peak turned up. */
                    [Q(hx - 11, hy - 4, hx - 10, hy - 11, hx - 3, hy - 15.4, hx + 5, hy - 14, hx + 11, hy - 8, hx + 11, hy - 2, hx + 1, hy - 6), CAP, {tex: (x, y) => abs(x - hx + (y - hy + 9) * .4) < 2.4 ? .3 : hypot(x - hx + 5, (y - hy + 11) * 1.4) < 2.6 ? .22 : 0}], [W([hx - 12, hy - 4, 1.5], [hx - 1, hy - 7.6, 1.9], [hx + 12, hy - 1.6, 1.4]), CREAMY, {}],
                    /* Dark glasses, pushed up as soon as something has gone wrong. */
                    ...(gape ? [[W([hx - 11, hy - 8, 2.4], [hx - 6, hy - 12, 3.2], [hx - 1, hy - 12, 2.6]), TIN, {v: -.44}], [E(hx - .6, hy - .6, 3.5, 3.8), CREAMY, {...PLAIN, tex: () => CREAMY[0]}], [E(hx - 1.8, hy - .2, 1.7, 2.1), CAP, {...PLAIN, tex: () => CAP[5]}]] : [[Q(hx - 13, hy - 3, hx - 6, hy - 4.6, hx, hy - 4, hx, hy + 1, hx - 4, hy + 5, hx - 9, hy + 5, hx - 12, hy + 2), CAP, {flat: true, v: -.5, tex: (x, y) => abs(x - hx + 9 + (y - hy - 1) * .8) < 1 ? .5 : 0}], [W([hx - 1, hy - 3, .9], [hx + 4, hy - 2.4, .8], [hx + 9, hy, .7]), TIN, {v: -.3}]]),
                    /* The bill, long as an oar and as worn, with its nail at the end. */
                    gape ? [Q(12, -31, 17, -23, 16, -15, 4, -16, -10, -24, -24, -33, -36, -42, -42, -43.6, -45, -41, -46, -45, -42, -50, -35, -49, -24, -44, -8, -37), BILL, {tex: (x, y) => (abs(y - x * .56 + 32) < .7 ? .12 : 0) + (hypot(x + 20, y + 36) < 1.4 ? -.2 : 0) + rough(x, y, 5) * .16}] : [Q(12, -28 + up, 17, -21 + up, 17, -14, 4, -11.6, -14, -10.4, -32, -9.4, -42, -7, -44.6, -3.6, -47.6, -6, -47, -11, -42, -14.6, -30, -17, -12, -21), BILL, {tex: (x, y) => (abs(y - x * .13 + 12.6 + sin(x * .12)) < .7 ? -.2 : 0) + (hypot(x + 20, y + 16) < 1.4 || hypot(x + 2, y + 18) < 1 ? -.2 : 0) + rough(x, y, 5) * .16}],
                    /* The cord. */
                    [W([17, -13, .8], [18, -4, .9], [23, 3, .9], [31, 5, .8]), CAP, {soft: true}],
                    /* One wing on its hip, or up in the air because that was not allowed. */
                    ...wing.map(shape => [tufts(shape, 2.4, pose === 1 ? 1.4 : -.8, 4), DOWNY, {soft: true, v: .05, tex: (x, y, d, nx, ny) => plume(x, y) + (d > -1.6 && ny > .1 ? -.26 : 0) + (pose === 1 ? y < -2 ? quills(x, y, 2.6, 5) : 0 : x > 32 ? quills(x, y, 1.9, 5) : 0)}])
                ]);
            })));
            /* The ring it wears, far side and near side. */
            const buoy = once(() => [0, 1].map(near => hand(112, 44, [[both(cut(E(0, 0, 45, 13), E(0, -3, 29, 5.6)), near ? B(0, 9, 110, 20) : B(0, -11, 110, 20)), CREAMY, {v: -.04, tex: (x, y) => { const a = sin(atan2(y * 3, x) * 2 + .5 + sin(y) * .04); return abs(a) < .46 ? CAP[y > 7 ? 2 : 1] : hypot((x + 22) / 7, (y - 5) / 2) < 1 ? .2 : 0; }}]])));
            const whistle = once(() => hand(22, 18, [[E(1, 1, 5.4, 5), TIN, {tex: M.metal}], [S(.8, -1, -4, -9, -4, -9, -.6, 0, 0), TIN, {v: .08}], [E(1.6, 1, 1.8, 1.8), TIN, {...PLAIN, v: -.6}]]));
            const kept = once(() => hand(14, 14, [[E(0, 0, 4.8, 4.8), ['#e8fcff', '#a8e4f4', '#74c4e4', '#58a8d0', '#4080b0', '#285078'], {v: .02}], [E(-1.6, -1.8, 1.2, 1), CREAMY, {...PLAIN, tex: () => CREAMY[0]}]]));
            const NEST = [[-11, 1], [2, -1], [-23, -1], [-17, 10], [-4, 11], [-29, 8]];
            /* The bottom of the pool, with the black line down the lane. */
            const pool = tile((i, j) => i % 96 > 40 && i % 96 < 54 ? '#142b3f' : i % 16 === 0 || j % 12 === 0 ? '#2b5c6b' : (i * 7 + floor(j / 12) * 5) % 48 < 16 ? '#205462' : '#1d4b59');
            LOOKS.bk1a = (ctx, boss, t, calm) => {
                const s = boss.guard || {air: 0, need: 5, up: 0, open: 0}, {x, y, dying} = boss, gape = s.open > 0 || dying > 0, tell = telling(boss), fire = boss.attack && boss.attack.state === 'fire', bob = calm ? 0 : round(sin(t * 1.7) * 1.2), lay = laying(ctx, boss, t, 18);
                if (dying > .95) return;
                const full = gape ? 3 : min(2, Math.ceil(s.air / max(1, s.need) * 2.4)), hang = gape && !calm ? round(sin(t * 2.2)) : 0, high = round(22 * smooth(s.up || 0));
                /* The floor stays where it is when the pouch lifts it off. */
                ground(ctx, boss, pool, x + 14, y + 34 + high, calm, {half: 56, rows: 27, lip: '#16304c'}); if (!dying && !(boss.entering > .02)) shadow(ctx, x + 18, y + 46 + high, 34 - high, 5 - floor(high / 9), '#183c54');
                lay(buoy()[0], x + 20, y + 24);
                lay(pouch()[full](), x, y + bob + hang);
                if (!dying && !(boss.entering > .02)) for (let i = 0; i < min(6, s.air); i++) { const [u, v] = NEST[i], low = full < 2 ? -1 : 0; put(ctx, kept(), x + u, y + v + low + bob + (calm ? 0 : sin(t * 1.4 + i * 2) * 1.2)); }
                if (gape) lay(rim(), x, y + bob + hang);
                const blow = tell && boss.attack.id === 'whistle';
                lay(bird()[gape ? 2 : tell ? 1 : fire && boss.attack.t < .5 ? 3 : 0](), x, y + bob);
                lay(whistle(), blow ? x - 41 : x + 31, blow ? y - 3 + bob : y + 9 + bob + (calm ? 0 : round(sin(t * 2.1 - .6))), 1.5);
                lay(buoy()[1], x + 20, y + 24, .8);
                if (gape && !dying && boss.hurt > .4) struck(ctx, x - 6, y + 4 + bob, 25, 17);
                if (tell) gather(ctx, x, y + 26, boss.attack.p, t, '#ffd257', 24);
            };
        }

        /* ---------- K1. The Weather House: a page from a pop-up book, bleached on one side and rained on on the other. The cat comes out for the sun, the frog for the rain ---------- */
        {
            own('bk1c');
            const LIME = ['#fff4d8', '#fce4bc', '#f0cc9c', '#d8a87c', '#94684c', '#38202c'], TILE = ['#ffb088', '#f09070', '#d8705c', '#b45454', '#743c4c', '#2c1428'], WET = ['#c4dce8', '#a4c0d8', '#84a0c4', '#6480ac', '#40547c', '#181c3c'], SLATE = ['#94b8e0', '#7498cc', '#5878b4', '#445c98', '#2c3c70', '#101838'], PAGE = ['#fffaf0', '#f4e8dc', '#e4d0c8', '#c4a8b0', '#84688c', '#2c1c40'], MOSS = ['#c4e88c', '#9ccc70', '#74ac5c', '#50884c', '#30584c', '#102430'], DOOR = ['#443060', '#382850', '#2c2044', '#201838', '#18102c', '#0c0818'], BEAM = ['#f0c088', '#d8a068', '#b87c50', '#905c44', '#583840', '#24141c'], CAT = ['#ffe0a0', '#ffc878', '#f4a85c', '#d08048', '#844840', '#341a24'], FROCK = ['#fff8e8', '#ffe8d0', '#f8ccb8', '#dc9c9c', '#94607c', '#38203c'], FROG = ['#d4f49c', '#b0e07c', '#88c468', '#609c5c', '#386050', '#142830'], COAT = ['#fff0a0', '#ffdc70', '#f0bc48', '#c89038', '#805438', '#30201c'], SUN = ['#fff8c8', '#ffe88c', '#ffd050', '#f0a03c', '#a85c34', '#40201c'];
            const {GOLD} = C;
            /* It is cut out of card: a pale rim, then the print. */
            const cutout = f => (x, y, d, nx, ny) => d > -1.7 ? .22 : f ? f(x, y, d, nx, ny) : 0;
            const tiles = (x, y) => { const row = floor((y + 200) / 5), u = (x + 200 + (row & 1) * 3) % 6; return (y + 200) % 5 < 1 || u < .8 && (y + 200) % 5 < 3 ? -.13 : rough(x, y, 5) * .16; };
            const arch = (x, y, w, h) => S(1, x - w, y + h, x - w, y - h * .3, x - w * .7, y - h * .8, x, y - h, x + w * .7, y - h * .8, x + w, y - h * .3, x + w, y + h);
            const page = [[S(1, -55, 26, -49, 24.4, -40, 22, 0, 23, 44, 22, 51, 24.6, 57, 28, 54, 32, 50, 35, 20, 34.4, 0, 36, -20, 34.8, -48, 36, -53, 31), PAGE, {tex: (x, y) => (abs(x + (y - 28) * .4) < .7 ? -.3 : 0) + (x > 6 ? rough(x, y, 6) * .2 : 0)}], [S(.8, -48, 34.6, 0, 36, 50, 33.8, 49, 37, 20, 38, 0, 40, -20, 38.4, -46, 39.6), TILE, {v: -.08}]];
            /* It was never folded quite square: the higher, the further it leans. */
            const LEAN = .2, standing = [
                [S(.7, 12, -20, 11.6, -33, 13, -46, 23, -47, 24, -32, 23, -14), WET, {tex: cutout((x, y) => (y + 90 + (x > 17 ? 2.5 : 0)) % 5 < 1 || abs(x - 17) < .6 && (y + 90) % 5 > 3 ? -.12 : 0)}], [S(.9, 9.6, -45, 18, -45, 27, -47, 27, -51, 18, -50.6, 9.6, -49.4), SLATE, {}],
                /* The dry wall, and the wet one, which has sunk. */
                [S(.7, -34, -10, -20, -21, -6, -30, 2, -30, 2, -4, 3, 27, -14, 26.4, -31, 27, -31.6, 8), LIME, {tex: cutout((x, y) => rough(x, y, 6) * .16 + (x < -24 && y > 14 && hypot((x + 30) / 7, (y - 22) / 6) < 1 ? -.16 : 0))}],
                [S(.7, 1, -28, 14, -22, 27, -11, 38, 0, 37, 12, 38, 28, 20, 26.6, 2, 27, 1, 2), WET, {tex: cutout((x, y) => rough(x * 3, y * .5, 5) * .3)}],
                /* The roof: one half has faded, on the other things grow. */
                [S(1, -46, -3, -46, -7, -41, -12, -30, -23, -21, -35, -10, -46, -4, -43, -1, -36, 0, -30, -8, -28, -18, -17, -28, -8, -36, 0, -41, -.6), TILE, {tex: cutout(tiles)}], [S(1, -10, -46, -3, -45, 8, -35, 17, -30, 28, -19, 38, -10, 47, 3, 46, 7, 42, 9, 33, 3, 24, -7, 12, -16, 4, -25, -4, -31), SLATE, {tex: cutout(tiles)}],
                [tufts(Q(14, -31, 20, -33, 25, -27, 32, -21, 34, -14, 30, -12, 27, -16, 22, -18, 19, -24), 2, .3), MOSS, {tex: (x, y) => rough(x, y, 3) * .3}], [tufts(Q(37, -9, 43, -5, 47, 2, 46, 6, 42, 3), 1.6, .3), MOSS, {}],
                /* Two doors, and each has its own weather. */
                [arch(-19, 11, 11.6, 16), BEAM, {v: .06}], [arch(-19, 12, 9, 14), DOOR, {flat: true}], [arch(20, 12, 11.6, 15), SLATE, {v: .1}], [arch(20, 13, 9, 13), DOOR, {flat: true}],
                /* Geraniums on the one side, a gutter on the other. */
                [Q(-40.6, 13.6, -30.4, 13.6, -32, 18, -33, 20.4, -38, 20.4, -39, 18), BEAM, {}], [W([-40, 12, 1.6], [-36, 9, 3], [-31, 12, 1.6]), MOSS, {soft: true}], [E(-39, 8, 2.2, 2), TILE, {v: .1}], [E(-35, 5, 2.4, 2.2), TILE, {v: .1}], [E(-32, 9, 2, 1.8), TILE, {v: .02}],
                [W([42, 7, 1.7], [38.6, 11, 1.8], [38, 18, 1.6], [38.6, 25, 1.8], [44, 29, 1.7]), WET, {v: -.06, tex: M.metal}],
                /* The dial between them. */
                [P(-14, -22, -3, -29, 9, -22, 8, -10, -13, -10), BEAM, {}], [P(-11.6, -20.6, -3, -26, 6.4, -20.6, 5.6, -12, -10.6, -12), PAGE, {flat: true, v: .1, tex: (x, y) => y > -14 ? PAGE[2] : x < -3 ? SUN[1] : SLATE[1]}],
                /* A tab that should have been glued down. */
                [P(-46, 24, -31, 20, -30, 27, -42, 30), PAGE, {v: -.04, tex: (x, y) => abs(x + 34) < .6 ? -.2 : 0}]
            ].map(([shape, l, o]) => { const f = (x, y) => shape(x + (y - 20) * LEAN, y), [x0, y0, x1, y1] = shape.box; f.box = [x0 - 4, y0, x1 + (20 - y0) * LEAN, y1]; return [f, l, o && o.tex ? {...o, tex: (x, y, d, nx, ny) => o.tex(x + (y - 20) * LEAN, y, d, nx, ny)} : o]; });
            const house = once(() => hand(128, 108, [...page, ...standing]));
            /* The same house with the page shut on it. */
            const shut = once(() => hand(128, 60, [...page.map(([s, l, o]) => { const f = (x, y) => s(x, y + 8); f.box = [s.box[0], s.box[1] - 8, s.box[2], s.box[3] - 8]; return [f, l, {...o, tex: (x, y) => o.tex ? o.tex(x, y + 8) : 0}]; }), ...standing.map(([s, l, o = {}]) => { const f = (x, y) => { const h = s(x, (y - 18) / .24); return {d: h.d * .5, nx: h.nx, ny: h.ny * .4}; }; f.box = [s.box[0], s.box[1] * .24 + 18, s.box[2], s.box[3] * .24 + 18]; return [f, l, {...o, tex: (x, y, d, nx, ny) => o.tex ? o.tex(x, (y - 18) / .24, d, nx, ny) : 0}]; })]));
            /* step 0 and 1 walk, 2 swings an arm. */
            const cat = once(() => [0, 1, 2].map(step => { const k = step === 1 ? 1 : 0, far = step === 2; return hand(48, 52, [
                [W([4, 11, 2.4], [10, 11, 2.2], [13, 6, 2], [11, 0, 1.8], [14 - k, -5, 1.1]), CAT, {tex: (x, y) => floor((x + y) / 2 + 60) % 3 < 1 ? -.14 : 0}],
                [melt(1.6, W([-3, 13, 2.2], [-3 - k, 17, 2]), E(-4 - k, 18.4, 3, 1.8)), CAT, {}], [melt(1.6, W([3, 13, 2.2], [3 + k, 17, 2]), E(3 + k, 18.4, 3, 1.8)), CAT, {}],
                [Q(-3.6, -1, 3.6, -1, 5, 5, 9, 12.4, 5, 15, 0, 14, -4, 15.6, -9, 12.6, -5, 5), FROCK, {tex: (x, y) => y > 11.4 + sin(x) * .6 ? .16 : (floor(x + 90) % 4 === 0 && floor(y + 90) % 4 === 1) ? TILE[1] : abs(x + y * .2 - 3) < .8 && y > 5 ? -.12 : 0}],
                far ? [W([-4, 2, 2], [-9, -1, 1.8], [-13, -6, 1.9]), CAT, {v: .05}] : [W([-4, 2, 2], [-8, 5, 1.8], [-9, 9 - k, 1.9]), CAT, {v: .05}], [W([4, 2, 2], [8, 5, 1.8], [9.4, 8 + k, 1.9]), CAT, {}],
                [tufts(melt(2.4, E(0, -6, 8.4, 7), E(-6, -3, 3.4, 2.8), E(6, -3, 3.4, 2.8)), .9, .2), CAT, {tex: (x, y) => y > -4.4 && abs(x) < 3.6 ? .24 : abs(x) > 5.4 && abs((y + 60) % 3) < 1 ? -.13 : 0}],
                [Q(-9, -8, -11, -17, -7, -15, -3, -11), CAT, {v: .06}], [Q(9, -8, 11, -17, 7, -15, 3, -11), CAT, {v: -.04}],
                [W([-12, -10, 1], [-5, -12, 1.8], [4, -12.4, 1.8], [12.4, -11.4, 1]), SUN, {v: .06}], [Q(-6, -12, -5.4, -17, -2, -19.4, 3, -19, 5.6, -16.4, 6, -12.6), SUN, {tex: (x, y) => y > -14.6 ? [TILE, -.04] : hypot(x + 2, y + 17) < 1.6 ? .2 : 0}],
                [E(0, -3.4, 1.1, .9), TILE, {...PLAIN, v: -.1}], [W([-2, -1.6, .4], [0, -2.2, .4], [2, -1.6, .4]), CAT, {...PLAIN, v: -.4}]
            ]); }));
            const frog = once(() => [0, 1, 2].map(step => { const k = step === 1 ? 1 : 0, far = step === 2; return hand(48, 52, [
                [melt(1.6, W([-3.4, 13, 2.4], [-4.4 - k, 17, 2]), E(-6 - k, 18.4, 4, 1.6)), FROG, {}], [melt(1.6, W([3.4, 13, 2.4], [4.4 + k, 17, 2]), E(6 + k, 18.4, 4, 1.6)), FROG, {}],
                [Q(-4.4, -1, 4.4, -1, 7, 5, 10, 11, 9, 14.4, 4, 15.6, 0, 14.6, -5, 15.8, -10, 14, -9.6, 10, -7, 5), COAT, {tex: (x, y) => abs(x + sin(y * .5) * .5) < .7 ? -.22 : abs(x - 2.4) < 1 && floor(y + 90) % 5 === 1 ? SLATE[2] : hypot((x + 5) / 2, (y - 8) / 4) < 1 ? .12 : 0}],
                [W([-5, 2, 2.4], [-9, 5, 2.2], [-9.6, 9 + k, 2]), COAT, {}], far ? [W([5, 2, 2.4], [10, 0, 2.2], [14, -5, 1.9]), COAT, {}] : [W([5, 2, 2.4], [9, 5, 2.2], [9.6, 8 - k, 2]), COAT, {}],
                [melt(2.6, E(0, -4.4, 10.4, 6), E(-5.4, -10, 3.5, 3.3), E(5.4, -10, 3.5, 3.3)), FROG, {tex: (x, y) => y > -2 + abs(x) * -.05 ? .2 : hypot(x - 5, y + 5) < 1.4 || hypot(x - 8, y + 3) < 1 ? -.14 : 0}], [W([-7, -4, .6], [-3, -2.4, .7], [3, -2.4, .7], [7, -4.2, .6]), FROG, {...PLAIN, v: -.5}],
                [E(-7, -1.4, 1.4, .8), TILE, {...PLAIN, v: .1}], [E(7, -1.6, 1.4, .8), TILE, {...PLAIN, v: .1}]
            ]); }));
            const parasol = once(() => hand(44, 36, [[L([0, -6, .9], [0, 13, .9]), BEAM, {}], [S(1.2, -17, 2, -15.6, -5, -11, -10, -5, -13, 0, -13.8, 5, -13, 11, -10, 15.6, -5, 17, 2, 14, .2, 11, -.4, 8, .2, 6, 2, 3, .2, 0, -.4, -3, .2, -6, 2, -8, .2, -11, -.4, -14, .2), MOSS, {v: .05, tex: (x, y) => { const k = abs(x) / Math.sqrt(max(.1, 1 - ((y - 2) / 17) ** 2)); return k < 6 || k > 13 ? 0 : [PAGE, .08]; }}], [L([0, -13, 1], [0, -16, 1]), BEAM, {}]]));
            const disc = once(() => hand(34, 34, [[melt(1.6, E(0, 0, 8, 8), ...Array.from({length: 11}, (_, i) => { const a = i / 11 * TAU, l = i & 1 ? 14 : 12; return W([cos(a) * 7, sin(a) * 7, 2.6], [cos(a + .12) * 10, sin(a + .12) * 10, 1.8], [cos(a + .3) * l, sin(a + .3) * l, .6]); })), SUN, {v: -.04}], [E(0, 0, 7, 7), SUN, {v: .14, tex: (x, y) => hypot(x, y) > 5.4 ? -.2 : 0}]]));
            const plank = once(() => hand(38, 14, [[S(.8, -15.6, -2, 0, -1.6, 15.6, -2.2, 15, 1.6, 4, 2.2, -14.6, 1.8), BEAM, {tex: M.grain}], [L([-6, 3, 1.2], [6, 3, 1.2]), BEAM, {v: -.2}]]));
            /* The weathercock is a fish. It should know. */
            const fish = once(() => [0, 1].map(way => { const all = [[L([0, 0, 1], [0, 9, 1.1]), GOLD, {v: -.1}], [S(1.3, -13, -3, -9, -6.6, -3, -8, 2, -6.6, 6, -3.6, 9, -6, 13, -8.4, 11.4, -2.6, 13, 3.4, 9, 1, 6, -1.6, 1, 1.4, -5, 2, -10, .4), GOLD, {tex: (x, y) => abs(x + 4) < .7 ? -.26 : M.metal(x, y, -3, 0, 0) * .6}], [E(-8, -3.4, 1, 1), GOLD, {...PLAIN, v: -.6}]]; return hand(34, 28, way ? about(all) : all); }));
            const love = once(() => hand(18, 16, [[S(1.2, 0, 6, -3, 3, -5.6, 0, -5.6, -3, -3, -5, 0, -2.6, 3, -5, 5.6, -3, 5.6, 0, 3, 3), TILE, {v: .12}]]));
            /* The cloth on the table where the book lies open. */
            const table = tile((i, j) => { const a = i % 24 < 12, b = j % 24 < 12; return a && b ? '#6c4c64' : a || b ? '#5c4058' : '#4c344c'; });
            LOOKS.bk1c = (ctx, boss, t, calm) => {
                const s = boss.guard || {open: 0, who: 0}, {x, y, dying} = boss, move = calm ? 0 : 1, lay = laying(ctx, boss, t), pace = move && sin(t * 5) > 0 ? 1 : 0;
                const face = (px, py, green) => { ctx.fillStyle = ink(green ? FROG[5] : CAT[5]); for (const side of [-1, 1]) ctx.fillRect(round(px + side * (green ? 5 : 3.4)) - 1, round(py) + (green ? -11 : -7), 2, green ? 2 : 3); };
                ground(ctx, boss, table, x + 1, y + 27, calm, {half: 66, rows: 26, lip: '#2c1c30'}); if (!(boss.entering > .02) && !dying) shadow(ctx, x + 2, y + 38, 57, 5, '#2c1c30');
                if (dying) { const go = dying * 34; if (dying < .9) lay(shut(), x, y + 18); put(ctx, cat()[pace], x - 9, y + 4 - go); put(ctx, frog()[1 - pace], x + 9, y + 4 - go); put(ctx, parasol(), x + 12, y - 16 - go); face(x - 9, y + 4 - go, 0); face(x + 9, y + 4 - go, 1); return; } // they leave together
                if (s.open > 0) {
                    const meet = smooth(clamp(1 - (s.open - 5.3) / 1.2)), hop = move * round(abs(sin(t * 5)) * 2 * (meet < 1 ? 1 : .5)), gap = 24 - 14 * meet;
                    lay(shut(), x, y + 18); lay(cat()[meet < 1 ? pace : 0], x - gap, y + 6 - hop); lay(frog()[meet < 1 ? 1 - pace : 0], x + gap, y + 6 - (move * 2 - hop) * (meet < 1 ? 1 : .5));
                    face(x - gap, y + 6 - hop, 0); face(x + gap, y + 6 - (move * 2 - hop) * (meet < 1 ? 1 : .5), 1);
                    if (meet === 1) put(ctx, love(), x, y - 20 - move * round(sin(t * 3) * 1.4));
                    if (boss.hurt > .4) struck(ctx, x, y + 5, 25, 20);
                    return;
                }
                lay(fish()[s.who > .5 ? 1 : 0], x + 4, y - 50, .8); lay(house(), x, y);
                if (boss.entering > .02) return;
                /* The needle goes from fair to foul. */
                const a = PI + PI * (.16 + .68 * s.who); ctx.fillStyle = ink(DOOR[4]); for (let i = 0; i < 9; i++) ctx.fillRect(round(x + 4 + cos(a) * i) - (i < 1 ? 1 : 0), round(y - 14 + sin(a) * i) - (i < 1 ? 1 : 0), i < 1 ? 3 : 1, i < 1 ? 3 : 1);
                /* Whoever is out stands on the beam, the other one is a pair of eyes in the dark. */
                for (const [n, art, side] of [[0, cat, -1], [1, frog, 1]]) {
                    const out = smooth(clamp((n ? s.who : 1 - s.who) * 2 - 1)), px = x + side * (20 + 7 * out), bob = move * out * round(sin(t * 4)), py = y + 11 + 9 * out + bob;
                    if (out < .1) { if (!calm && sin(t * .9 + n) < -.96) continue; ctx.fillStyle = ink(n ? FROG[0] : CAT[0]); ctx.fillRect(round(px) - 4, round(y) + 11, 2, n ? 2 : 3); ctx.fillRect(round(px) + 2, round(y) + 11, 2, n ? 2 : 3); continue; }
                    put(ctx, plank(), px, y + 32 + 7 * (out - 1)); if (n) put(ctx, parasol(), px + 9, py - 14); put(ctx, art()[boss.attack && boss.attack.state === 'fire' && !calm && boss.attack.t % 1 < .5 ? 2 : 0], px, py - 4); face(px, py - 4, n); if (!n) put(ctx, disc(), px - 15 * out, py - 16);
                }
                if (telling(boss)) gather(ctx, x + (s.who > .5 ? 20 : -20), y + 16, boss.attack.p, t, s.who > .5 ? '#a8e0ff' : '#ffd257', 24);
            };
        }

        /* ---------- K2. The Thirteenth Sign: a jumping jack cut from the chart it is missing on. The twelve others each left something over ---------- */
        {
            own('k2b');
            const CHART = ['#7c9ce8', '#6484d8', '#5070c4', '#405cac', '#2c3c80', '#10163c'], EDGE = ['#fffaf0', '#f8ecd8', '#ecd8c0', '#d0b4a4', '#907484', '#301c3c'], MANE = ['#ffb478', '#f49860', '#e07c54', '#bc5c50', '#743c50', '#2c1428'], HIDE = ['#fff0dc', '#f4dcc4', '#e4c4ac', '#c4a090', '#806474', '#2c1c34'], HORN = ['#ffe0a0', '#ecc078', '#d09c5c', '#a47448', '#64443c', '#28181c'], SHELL = ['#f8a090', '#e87c78', '#d05c68', '#a84460', '#64305c', '#281230'], SCALE = ['#b4f0dc', '#88dccc', '#60c0bc', '#4498a4', '#2c6078', '#102440'], STAR = ['#fffbe0', '#fff0a8', '#ffd868', '#f0ac44', '#a86838', '#40241c'];
            const {GOLD} = C, cutout = f => (x, y, d, nx, ny) => d > -1.7 ? .2 : f ? f(x, y, d, nx, ny) : 0;
            /* Every limb is cut five times, from pulled in to thrown out, and hangs from (0, 0). */
            const joint = (w, h, items) => once(() => [-2, -1, 0, 1, 2].map(n => once(() => hand(w, h, [...items(n), ...pin]))));
            const pin = [[E(0, 0, 3.4, 3.4), GOLD, {tex: M.metal}], [L([-1.4, 0, .5], [1.4, 0, .5]), GOLD, {...PLAIN, v: -.4}]];
            const STARS = [[-15, -9], [-6, -15], [4, -11], [10, -2], [3, 6], [-9, 9], [16, 9], [-14, 0], [-18, 5]], LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6]];
            const near = (x, y, [ax, ay], [bx, by]) => { const k = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); return hypot(x - ax - (bx - ax) * k, y - ay - (by - ay) * k); };
            /* The chart: twelve fields round the rim, and a notch where one more would have been. */
            const wheel = once(() => [0, 1].map(lit => hand(66, 62, [
                [cut(Q(...Array.from({length: 20}, (_, i) => { const a = i / 20 * TAU, r = 1 + .035 * sin(i * 2.3) + (i === 8 || i === 9 ? .1 : 0); return [cos(a) * 28.6 * r, sin(a) * 26.6 * r]; }).flat()), S(.9, 8, -36, 10, -23, 12, -19, 11, -15, 16, -14, 20, -10, 25, -13, 36, -20)), CHART, {flat: true, v: .14, tex: (x, y, d) => {
                    const r = hypot(x / 28, y / 26), a = (atan2(y, x) / TAU * 13 + 13.4) % 1; if (d > -1.7) return EDGE[1];
                    if (STARS.some(([u, v]) => abs(x - u) + abs(y - v) < (lit ? 2.4 : 1.6))) return STAR[lit ? 0 : 1]; if (LINES.some(([i, j]) => near(x, y, STARS[i], STARS[j]) < .6)) return lit ? STAR[2] : CHART[0];
                    if (abs(r - .8) < .03) return EDGE[2]; if (r > .8) return a < .1 ? EDGE[2] : -.02 - (x + y) / 300; return -.12 - (x + y) / 260 + rough(x, y, 8) * .1;
                }}],
                [S(.8, -24, 14, -18, 15.6, -13, 19, -14, 22, -15, 25, -21, 23, -26, 20, -26, 17), EDGE, {v: -.04, tex: (x, y) => abs(x + 20 + (y - 19) * .4) < .5 ? -.2 : 0}]
            ])));
            /* Lion's ruff, goat's beard, hare's ear, ram's horn. */
            const hair = (x, y) => abs(sin(atan2(y + 5, x + 4) * 11 + hypot(x + 4, y + 5) * .12)) < .3 ? -.13 : 0;
            const head = joint(100, 112, n => { const dy = n * 1.4, dx = abs(n) * -.6, hx = -14 + dx, hy = -10 + dy, jaw = n > 1 ? 3 : 0; return [
                /* The ruff goes over the chart like a collar of cut fringe, each strand by itself. */
                [melt(2, E(-5, -4, 14, 13), ...Array.from({length: 13}, (_, i) => { const a = i / 13 * TAU + .1, l = 18 + (i * 7 % 5) * 1.3; return W([-5 + cos(a) * 10, -4 + sin(a) * 9, 4.4], [-5 + cos(a + .1) * 15, -4 + sin(a + .1) * 14, 3.2], [-5 + cos(a + .26) * l, -4 + sin(a + .26) * l * .94 + dy * .3, .7]); })), MANE, {tex: cutout(hair)}],
                [W([hx + 17, hy - 8, 4], [hx + 19 - n, hy - 19, 5.6], [hx + 23 - n * 2, hy - 30, 4], [hx + 23 - n * 3, hy - 37, .8]), HIDE, {tex: cutout((x, y) => abs(x - hx - 20 + n * 1.6 + (y - hy + 20) * .3) < 2.2 && y > hy - 32 ? [MANE, .06] : 0)}],
                [W([hx - 9, hy + 11 + jaw, 3.6], [hx - 11, hy + 17 + jaw, 2.8], [hx - 8 + n, hy + 23 + jaw, .7]), HIDE, {v: -.1, tex: x => floor(x + 90) % 3 < 1 ? -.1 : 0}],
                ...(jaw ? [[W([hx - 2, hy + 9, 4], [hx - 10, hy + 12, 3.2], [hx - 16, hy + 12, 2.2]), HIDE, {v: -.12}]] : []),
                [melt(4, E(hx + 4, hy - 1, 12, 10.6), W([hx - 3, hy + 3, 8], [hx - 12, hy + 5, 6.2], [hx - 18, hy + 5, 5])), HIDE, {tex: cutout((x, y) => (y > hy + 9.4 ? -.1 : 0) + (hypot((x - hx - 6) / 5, (y - hy - 5) / 3) < 1 ? .1 : 0))}],
                [W([hx - 20, hy + 7, .5], [hx - 15, hy + 8.6, .6], [hx - 9, hy + 6.6, .5]), HIDE, {...PLAIN, v: -.5}], [melt(1.4, E(hx - 21, hy + 1.6, 2.6, 2.1), E(hx - 19.6, hy + 3.4, 1.6, 1.4)), SHELL, {}],
                /* The horn, wound once. */
                [W([hx + 6, hy - 10, 4.6], [hx, hy - 20, 4.4], [hx + 3, hy - 29, 4], [hx + 11, hy - 30, 3.4], [hx + 14, hy - 23, 2.6], [hx + 9, hy - 19, 1.8], [hx + 6, hy - 22, .9]), HORN, {tex: (x, y) => { const k = atan2(y - hy + 22, x - hx - 7) * 3.2 + 40; return k % 2 < .5 ? -.2 : k % 2 < 1 ? .1 : 0; }}],
                /* A button, sewn on. */
                [E(hx, hy, 3.9, 3.9), SCALE, {tex: (x, y) => hypot(x - hx, y - hy) > 2.8 ? -.2 : abs(abs(x - hx) - 1) < .5 && abs(abs(y - hy) - 1) < .5 ? -.6 : 0}]
            ]; });
            /* n: how far the claw is lifted; thrown out it is open. */
            const claw = joint(100, 100, n => { const a = [.5, .28, .05, -.25, -.6][n + 2], px = -21 + n, py = 8 - n * 5, c = cos(a), q = sin(a), at = (u, v, w) => [px - u * c - v * q, py - u * q + v * c, w], gape = 5 + n * 1.6; return [
                [W([0, 0, 3.6], [-8, 7 - n, 3], [-15, 9 - n * 3, 2.8], at(0, 0, 4)), SHELL, {tex: cutout()}],
                [melt(2, W(at(0, 0, 5), at(8, 2, 7.6), at(15, 5, 6), at(23, 3, 3.4), at(27, -3, .8)), W(at(6, -3, 4.6), at(12, -gape - 3, 4), at(20, -gape - 5, 2.6), at(26, -gape, .7))), SHELL, {tex: cutout((x, y) => { const [u, v] = at(8, 3); return hypot((x - u) / 3.4, (y - v) / 2) < 1 ? .16 : rough(x, y, 4) * .26; })}]
            ]; });
            /* It swims, even here: the bend runs through it to the tip. */
            const tail = joint(116, 112, n => { const w = n * 3.4, ex = 31, ey = -10 - w; return [
                [melt(3, W([-3, 0, 6], [8, 1 - n * .6, 8.6], [18, -1 - w * .5, 6.4], [26, -7 - w * .9, 3.4], [ex, ey, 3]), W([ex - 1, ey, 3], [ex + 6, ey - 9, 4.2], [ex + 13, ey - 18, 2.6], [ex + 17, ey - 24, .7]), W([ex - 1, ey, 3], [ex + 7, ey + 2, 4], [ex + 13, ey + 7, 2.6], [ex + 16, ey + 13, .7]), W([8, -6, 2.6], [12, -12 - n, 2.6], [18, -16 - n, .7])), SCALE, {tex: cutout((x, y) => { if (x > ex) return abs((atan2(y - ey, x - ex + 3) * 9 + 40) % 2) < .5 ? -.13 : .04; if (y < -9 && x < 20) return x % 3 < 1 ? -.12 : 0; const u = (x + 60 + (floor((y + 60 + w * x * .01) / 4) & 1) * 3) % 6, v = (y + 60) % 4; return hypot(u - 3, v) > 2.7 && v > 1 ? -.13 : 0; })}]
            ]; });
            /* A goat's leg with a hock. */
            const leg = far => joint(60, 96, n => { const k = n * 2.6; return [
                [melt(1.6, W([0, 0, 5], [1 + k * .4, 8, 4.4], [3 + k * .8, 15, 3], [k, 24 - abs(n) * .6, 2.4])), HIDE, {v: far ? -.22 : 0, tex: cutout((x, y) => (abs(y - 15) < .8 ? -.16 : 0) + (y > 18 && y < 21 ? .08 : 0))}],
                [Q(k - 3, 22 - abs(n) * .6, k + 3, 22 - abs(n) * .6, k + 4.6, 28, k + 4, 31, k + .8, 31, k, 28, k - .8, 31, k - 5, 31, k - 5, 28), HORN, {v: far ? -.26 : -.04}]
            ]; });
            const farLeg = leg(true), nearLeg = leg(false), dot = once(() => hand(12, 12, pin));
            /* It stands on what it was cut from. */
            const sky = tile((i, j) => (i * 13 + j * 29) % 211 === 0 ? '#9c90a0' : i % 48 === 0 || j % 24 === 0 ? '#3c4c84' : hypot(i % 48 - 24, (j % 48 - 24)) > 15 && hypot(i % 48 - 24, (j % 48 - 24)) < 16.4 ? '#3c4c84' : '#28346c');
            LOOKS.k2b = (ctx, boss, t, calm) => {
                const s = boss.sign || {open: 0, flat: 0, rustle: 0}, {x, y, dying} = boss, tell = telling(boss), loose = calm ? 0 : 1 - s.flat, lay = dying ? (art, u, v) => put(ctx, art, u, v) : laying(ctx, boss, t), at = v => clamp(round(v) + 2, 0, 4);
                if (dying > .96) return;
                /* A jumping jack: pull the string, and everything goes up at once. The pins come out in the end, and each piece falls by itself. */
                const pull = tell && !calm ? 1.6 : 0, swing = (n, k) => at(sin(t * k + n) * 1.5 * loose), fall = i => dying * dying * (40 + i * 22), out = 1 + dying * 1.5;
                ground(ctx, boss, sky, x + 1, y + 37, calm, {half: 54, rows: 27, lip: '#10163c'}); if (!dying && !(boss.entering > .02)) shadow(ctx, x + 1, y + 50, 31, 5, '#141a44');
                lay(farLeg()[swing(4, 2.3)](), x + 16 * out, y + 20 + fall(3)); lay(farLeg()[swing(1, 2.6)](), x - 4 * out, y + 21 + fall(1)); lay(tail()[at(sin(t * 1.7) * 1.5 * loose - pull)](), x + 23 * out, y + 3 + fall(2));
                lay(wheel()[s.open > 0 ? 1 : 0], x + (calm ? 0 : round(s.rustle * 2)), y + fall(1.5));
                lay(nearLeg()[swing(0, 2.5)](), x - 14 * out, y + 20 + fall(4)); lay(nearLeg()[swing(3, 2.2)](), x + 6 * out, y + 22 + fall(2));
                lay(head()[at(sin(t * 1.3) * 1.3 * loose + pull * .6)](), x - 24 * out, y - 13 + fall(0)); lay(claw()[at(sin(t * 2.1) * 1.4 * loose + pull)](), x - 19 * out, y + 11 + fall(3));
                if (dying || boss.entering > .02) return;
                if (s.flat > .5) { for (const [px, py] of [[-43, 14], [52, -8], [-14, 47], [6, 49]]) put(ctx, dot(), x + px, y + py); if (boss.hurt > .4) struck(ctx, x, y, 31, 29); }
                if (tell) gather(ctx, x, y + 24, boss.attack.p, t, '#ffd257', 24);
            };
        }

        /* ---------- 11. The Portraitist: a plate camera that wades about on its own three legs, and the mole under the cloth, who sees nothing unless it holds still ---------- */
        {
            own('b11');
            const OAK = ['#f8d0a0', '#e4ac78', '#cc8c5c', '#a86c4c', '#6c4040', '#2c1824'], FOLDS = ['#d8788c', '#c0607c', '#a44c6c', '#843c60', '#542850', '#241230'], CLOTH = ['#8c90d8', '#7478c4', '#5c60ac', '#484c90', '#303468', '#141638'], LINING = ['#f4b48c', '#e09478', '#c4746c', '#985464', '#5c3454', '#28142c'], FUR = ['#d8bcc4', '#bca0b0', '#a0889c', '#806c88', '#504468', '#1c1834'], PINK = ['#ffd8cc', '#fcb8b0', '#ec949c', '#c8708c', '#844c70', '#341c38'], GLASS = ['#f0fcff', '#c4e8f4', '#94ccdc', '#68a0c0', '#3c5c88', '#141c38'], BLADE = ['#6c6c94', '#58587c', '#484868', '#383854', '#28283c', '#101020'], CARD = ['#fff8ec', '#f8ecdc', '#e4d0c4', '#c0a4a8', '#806880', '#2c2038'];
            const {GOLD} = C;
            /* Wooden legs with a knee, like a heron's. The front one is put down with care. */
            const leg = (x0, y0, x1, y1, x2, y2, v = 0) => [[melt(1.6, W([x0, y0, 3.2], [(x0 + x1) / 2 + 1, (y0 + y1) / 2, 2], [x1, y1, 2.8]), W([x1, y1, 2.8], [(x1 + x2) / 2 - 1, (y1 + y2) / 2, 1.6], [x2, y2 - 1, 1.9]), W([x2 - 5, y2 + 1.4, 1.1], [x2, y2 + .6, 1.7], [x2 + 4, y2 + 1.4, 1.1])), OAK, {v, tex: (x, y) => M.grain(x, y) + (abs(y - y2 + 3) < 1 ? -.2 : 0)}], [E(x1, y1, 3, 3), GOLD, {v: v * .6, tex: M.metal}]];
            /* 0 and 1 wade, 2 has planted all three. */
            const legs = once(() => [0, 1, 2].map(step => hand(112, 60, [...leg(20, -22, 34, -4, 28, 22, -.2), ...leg(8, -22, 0, -2 - (step & 1), 8, 24 - (step & 1) * 2, -.06), ...(step === 2 ? leg(-10, -22, -25, -5, -29, 23) : leg(-10, -22, -24, -8 - step * 2, -20, 20 - step * 4))])));
            const camera = once(() => hand(104, 76, [
                /* The back, the bellows, and the front that slides along the rail. */
                [S(.6, -39, 20, -14, 19.6, 14, 20.4, 40, 20, 42.4, 22, 41.6, 26, 20, 26.6, -10, 26, -36, 27, -39.6, 25), OAK, {v: -.12, tex: M.grain}], [L([-30, 21, 1], [36, 20.4, 1]), GOLD, {}],
                [S(.6, 18, -23, 21, -25, 36, -23, 39, -21, 40, -4, 41.6, 16, 39, 19, 22, 21, 19, 19), OAK, {v: -.06, tex: (x, y) => M.grain(x, y) + (hypot(x - 37, y + 19) < 2.4 ? -.2 : 0)}], [S(.7, 23, -16, 25, -18, 33, -17, 35, -15, 36, 10, 34, 13, 25, 14, 23.4, 12), OAK, {v: -.26, flat: true, tex: M.grain}],
                [S(1, -10, -17, -7, -19, -4, -17, -1, -20, 2, -18, 5, -21, 8, -19, 11, -22, 14, -20.6, 20, -23, 22, 19, 16, 18, 12, 20.4, 7, 18, 3, 20, -2, 17.4, -9, 19), FOLDS, {flat: true, v: .02, tex: (x, y) => { const k = (x + 60 + sin((y + 20) * .08) * 1.6) % 6; return (k < 1 ? -.26 : k < 3 ? .14 : -.02) - (y + 20) / 130; }}],
                [S(.6, -37, -17, -35, -19.6, -22, -21, -11, -23, -8.6, -21, -7.6, 0, -6, 18, -8, 20.6, -20, 20.4, -33, 21.4, -35.6, 19, -36, 0), OAK, {tex: (x, y) => M.grain(x, y) + (x < -34 || x > -11 ? -.1 : 0) + (hypot(x + 31, (y - 12) * .8) < 2.4 ? -.2 : 0)}],
                ...[[-33, -16], [-12, -18.6], [-31, 17], [-10, 16]].map(([x, y]) => [E(x, y, 2.2, 2.2), GOLD, {tex: M.metal}]),
                /* A crank, for something. */
                [W([39, -2, 1.4], [45, -2.4, 1.5], [46.6, 0, 1.5], [46, 6, 1.3]), GOLD, {}], [E(46, 7, 2.6, 2.6), OAK, {}]
            ]));
            /* Four openings. There is nothing behind them but glass. */
            const lens = once(() => [.24, .4, .62, .9].map((wide, n) => once(() => hand(44, 44, [
                [E(3, 2, 15.4, 16.4), GOLD, {v: -.24, tex: M.metal}], [E(0, 0, 14.6, 16), GOLD, {tex: M.metal}], [E(0, 0, 11.6, 13), BLADE, {flat: true, tex: (x, y) => { const a = (atan2(y, x) + wide * 2 + hypot(x, y) * .07 + 9) / TAU * 6; return a % 1 < .16 ? .24 : -(a % 1) * .24; }}],
                [P(...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i / 6 * TAU + wide * 2; return [cos(a) * 11.6 * wide, sin(a) * 13 * wide]; })), GLASS, {flat: true, v: n > 2 ? .24 : -.12, tex: (x, y) => abs(x + y * .5 + 3) < 1.4 ? .3 : (x + y) * -.01}]
            ]))));
            /* The cloth: over a back that is bent to the glass, or thrown off. */
            const cloth = once(() => [0, 1].map(off => hand(112, 100, off ? [
                [S(1.5, 6, -30, 9, -40, 17, -48, 28, -50, 39, -44, 46, -32, 50, -14, 52, 6, 55, 20, 53, 27, 48, 23, 44, 25, 40, 31, 35, 27, 30, 24, 26, 29, 22, 24, 20, 0), CLOTH, {tex: M.folds(28, -44, 7, .2)}], [Q(8, -32, 14, -42, 22, -46, 28, -41, 29, -31, 26, -18, 21, -6, 15, -18), LINING, {v: -.1, tex: M.folds(20, -44, 6, .14)}]
            ] : [
                [S(1.5, -10, -16, -9, -25, -4, -35, 5, -44, 16, -48.6, 28, -46.6, 38, -38, 45, -24, 49, -6, 52, 12, 55, 21, 53, 27, 48, 23, 44, 25, 40, 31, 35, 27, 30, 23, 26, 28, 22, 25, 19, 10, 12, -4, 2, -12), CLOTH, {tex: M.folds(16, -46, 7, .2)}], [W([-10, -17, 1.6], [2, -12, 2], [12, -4, 1.8], [19, 10, 2], [22, 26, 1.7]), LINING, {tex: (x, y) => floor(x + y + 90) % 4 < 1 ? -.2 : 0}],
                /* A nose. */
                [E(-10, -21, 3.4, 2.8), PINK, {v: .04}], [E(-11, -22, 1, .8), PINK, {...PLAIN, v: .3}]
            ])));
            /* pose: 0 looks for you, 1 did not see that coming. */
            const mole = once(() => [0, 1].map(pose => hand(60, 56, [
                [tufts(melt(5, W([3, -5, 11], [5, 6, 13], [4, 16, 14]), W([-4, 0, 8], [-14, 3, 6], [-21, 4.6, 3.6]), E(-7, 8, 7, 6)), 1.4, .3), FUR, {tex: (x, y) => M.fur(x < -8 ? 1.4 : .2, .14)(x, y) + (y > 8 + (x + 20) * .1 && x < -4 ? .14 : 0) + (hypot((x - 13) / 3.4, (y + 3) / 4) < 1 ? hypot((x - 13) / 2, (y + 3) / 2.4) < 1 ? -.24 : .12 : 0)}],
                [melt(2, E(-25, 4.6, 3.6, 3.2), W([-22, 5, 2.6], [-20, 5, 2])), PINK, {}], [B(-26, 3, 2, 1), PINK, {...PLAIN, tex: () => PINK[0]}],
                [W([-20, 7, .5], [-24, 11, .5], [-28, 12, .5]), FUR, {soft: true, v: .3}], [W([-18, 8, .5], [-21, 13, .5], [-24, 15, .5]), FUR, {soft: true, v: .3}], [W([-20, 9, .6], [-15, 11.6, .7], [-9, 9, .6]), FUR, {...PLAIN, v: -.4}],
                ...(pose ? [[W([-13, -3, .8], [-10.4, -1.4, .9], [-8, -3.4, .8]), FUR, {...PLAIN, v: -.6}], [W([0, -4, .8], [3, -2.4, .9], [6, -4.6, .8]), FUR, {...PLAIN, v: -.6}]] : [[E(-10, -3, 2.2, 2.7), FUR, {...PLAIN, tex: () => FUR[5]}], [E(3.4, -4, 2.3, 2.8), FUR, {...PLAIN, tex: () => FUR[5]}], [B(-10.5, -4.5, 1, 1), CARD, {...PLAIN, tex: () => CARD[0]}], [B(2.5, -5.5, 1, 1), CARD, {...PLAIN, tex: () => CARD[0]}]]),
                /* A jeweller's glass pushed up, and what it is there for. */
                [W([-9, -11, 1], [2, -14.6, 1.4], [14, -10, 1]), OAK, {v: -.2}], [E(5, -15.4, 5.8, 4.7), GOLD, {tex: M.metal}], [E(5, -15.4, 3.7, 2.8), GLASS, {flat: true, v: .04, tex: (x, y) => abs(x + y + 11) < 1 ? .3 : 0}],
                /* Both hands on the camera: four short fingers each, made for digging. */
                ...[[-13, 14], [13, 13.4]].map(([x, y], i) => [melt(1, E(x, y, 5.6, 4), ...[-4.6, -1.6, 1.6, 4.6].map((u, k) => W([x + u, y + 2, 1.7], [x + u * 1.16, y + 5.4 - abs(k - 1.5) * .7, .9]))), PINK, {v: -.02 * i}])
            ])));
            const rail = once(() => hand(50, 30, [[W([-22, 3, 1.1], [-20, 6, 1.7], [-4, 6.6, 1.4], [17, 5, 1.8]), GOLD, {tex: M.metal}], ...[-11, 0, 11].map(x => [Q(x - 4, 5, x - 2.6, 1, x + 2.6, 1, x + 4, 5), GOLD, {v: -.1}])]));
            const bulb = once(() => [0, 1].map(lit => hand(16, 18, [[E(0, 0, 4.4, 5), lit ? ['#fffbe0', '#fff0b0', '#ffe08c', '#f0b45c', '#a87040', '#40241c'] : GLASS, {v: lit ? .24 : -.24, flat: !!lit}], ...(lit ? [] : [[L([-1.4, 2, .5], [0, -1, .5], [1.4, 2, .5]), GOLD, {soft: true}]])])));
            /* What came out: a smear with a ship in it, or an empty chair. */
            const print = once(() => [0, 1].map(caught => hand(34, 42, [[S(.6, -12, -14, -11, -15.4, 0, -15, 11, -16.4, 12.4, -15, 12, 0, 13, 14, 11, 15.6, -2, 15, -11, 16, -12.4, 14, -11.6, 0), CARD, {flat: true, v: .16}], [P(-10, -13, 10, -13.6, 10.6, 8, -9.4, 8.6), BLADE, {flat: true, v: caught ? .04 : .2}],
                ...(caught ? [-7, -2.4, 2.2, 6.8].map((x, i) => [Q(x, -6 + i, x + 3, 2 + i, x + 1, 5 + i, x - 2, 5 + i, x - 3, 2 + i), GLASS, {soft: true, v: i & 1 ? .1 : -.2}]) : [[L([-4, -8, 1], [-4, 6, 1]), OAK, {soft: true}], [L([-4, 0, 1], [4, 0, 1]), OAK, {soft: true}], [L([4, 1, 1], [4, 7, 1]), OAK, {soft: true}]])])));
            /* The boards of the studio, and the cross where one is to stand. */
            const studio = tile((i, j) => j % 16 === 0 || (i + floor(j / 16) * 29) % 48 === 0 ? '#3c2430' : abs(abs(i % 96 - 48) - abs(j % 96 - 48)) < 2 && abs(i % 96 - 48) < 11 ? '#8c6450' : floor(j / 16) % 3 === 1 ? '#5c3a3e' : '#64423f');
            LOOKS.b11 = (ctx, boss, t, calm) => {
                const s = boss.photo || {mode: 'work', t: 0, iris: .55, shown: 0}, {x, y, dying} = boss, off = s.mode === 'open' || dying > 0 ? 1 : 0, lay = laying(ctx, boss, t, 20);
                if (dying > .95) return;
                /* It holds its own breath while it counts. */
                const still = calm || s.mode === 'count' || s.mode === 'look', step = still ? 2 : sin(t * 2.2) > .3 ? 1 : 0, bob = still ? 0 : round(sin(t * 1.5));
                ground(ctx, boss, studio, x + 2, y + 50, calm, {half: 52, rows: 27, lip: '#24141c'}); if (!dying && !(boss.entering > .02)) shadow(ctx, x + 4, y + 65, 33 + (bob > 0 ? 1 : 0), 5, '#22121e');
                lay(legs()[step], x, y + 44, .5); lay(cloth()[off], x, y + bob);
                if (off && dying < .6) { lay(mole()[boss.hurt > .5 ? 1 : 0], x, y - 36 + bob + (calm ? 0 : round(sin(t * 3) * .8))); }
                lay(camera(), x, y + 6 + bob, 1.2); lay(lens()[clamp(round((s.iris - .3) * 4.4), 0, 3)](), x - 21, y + 5 + bob, 1.2);
                if (dying) return;
                /* The lamps count. All three together mean: now. */
                const lit = s.mode === 'count' ? 1 + floor(s.t / .6) : s.mode === 'look' ? 3 : 0;
                lay(rail(), x - 52, y - 13 + bob); for (let k = 0; k < 3; k++) lay(bulb()[k < lit ? 1 : 0], x - 63 + k * 11, y - 17 + bob);
                if (boss.entering > .02) return;
                if (s.shown > 0) put(ctx, print()[s.caught ? 1 : 0], clamp(x + 60, 22, 160), y - 26 + (2.4 - s.shown) * 6);
                if (s.mode === 'look') { ctx.fillStyle = DARK; ctx.fillRect(round(x) - 39, round(y) + 35, 78, 5); ctx.fillStyle = '#ffe8a0'; ctx.fillRect(round(x) - 38, round(y) + 36, round(76 * (1 - s.t / 1.5)), 3); }
                if (off && boss.hurt > .4) struck(ctx, x - 1, y - 34, 21, 18);
                if (telling(boss) && s.mode === 'work') gather(ctx, x - 14, y + 6, boss.attack.p, t, '#90d8f0', 26);
            };
        }

        /* ---------- K1. Somebody's Sweater: four sleeves by four different hands, one still on its needles, and a moth inside that is cold ---------- */
        {
            own('bk1b');
            /* Wool with little between its lights and darks: a jumper full of strong stitches flickers as it moves. */
            const WOOL = ['#a8c0f0', '#90acec', '#7c98dc', '#6480c4', '#3c4c88', '#141a40'], CREAM = ['#fff4dc', '#f4e4cc', '#e4d0bc', '#c8aca4', '#846c84', '#2c2040'], RED = ['#f8a490', '#e88478', '#d46c6c', '#b05464', '#68345c', '#281230'], MUST = ['#ffe098', '#f4c870', '#dcaa58', '#b88448', '#6c4840', '#2c1a24'], DUSTY = ['#dcb8dc', '#c49cd0', '#a884bc', '#886ca0', '#503c70', '#1c1438'], WINGS = ['#fffbf0', '#fcecd4', '#ecd0b4', '#d0a898', '#8c687c', '#30203c'], NEEDLE = ['#d4f0e4', '#a4d8cc', '#78b8b8', '#54909c', '#345468', '#142434'], HOLE = ['#50345c', '#40284c', '#301c3c', '#24142e', '#180c22', '#0c0614'];
            const {GOLD} = C, TALL = 56, ENDS = [-24, 0, 24], SPOTS = [[0, 1, 2], [2, 0, 1], [1, 2, 0]], place = s => SPOTS[s.round % 3][s.round >> 1 & 1 ? 2 : 0];
            /* Big soft stitches, each a V. */
            const knit = (x, y, k = 1) => { const u = ((x + 300) % 6) - 2.5, v = (y + 300 - abs(u) * .8) % 4; return (abs(u) < .6 ? -.09 : v < 1 ? -.1 : v < 2 ? .07 : 0) * k; };
            const from = (list, x, y, d, nx, ny) => tone(list, .4 - nx * .13 - ny * .16 - knit(x, y) + (d > -3 ? .08 : 0) + (x + y) / 420, floor(x + 200), floor(y + 200));
            /* The rows hang round it in bows. The pattern goes wrong half way across, where somebody else took over. */
            const bow = (x, y) => y - (x + 4) * (x + 4) * .0085 + 4, print = (x, y) => {
                const row = floor((bow(x, y) + 40) / 3), n = floor((x + 91) / 3), late = x > 9 + sin(y * .5) * 1.2; if (row > 20) return RED; if (row === 19) return n & 1 ? CREAM : 0; if (row === 4 || row === 14) return late ? DUSTY : RED;
                if (late) return row > 6 && row < 12 ? (n + row) % 4 < 2 ? MUST : 0 : 0; if (row > 5 && row < 13) { const k = abs((n % 8) - 4), v = abs(row - 9); return k + v === 3 || k + v < 1 ? CREAM : k + v === 5 && v < 2 ? CREAM : 0; } return row === 16 ? n % 3 ? 0 : CREAM : 0;
            };
            const body = once(() => hand(92, 66, [
                [tufts(S(1.4, -31, 28, -35.6, 22, -37, 12, -35, 1, -32.6, -8, -33, -16, -28, -23, -18, -27, -4, -28, 12, -27, 24, -23, 31, -16, 32, -8, 30, 0, 31, 9, 35, 16, 36, 23, 33, 28), .8, .2), WOOL, {tex: (x, y, d, nx, ny) => from(print(x, y) || WOOL, x, bow(x, y), d, nx + clamp((x + 8) / 34, -1, 1) * 1.1 + sin((x * .8 + y * (x < 0 ? .5 : -.5)) * .22) * .5, ny - clamp((y + 10) / 40, -.4, .8) * -1)}],
                /* A patch, and the darning that holds it. */
                [S(1, -31, 12, -25, 11, -19, 13, -18.6, 18, -20, 23, -26, 22, -31.6, 20), DUSTY, {v: .02, tex: (x, y, d) => d > -1.7 && floor(x + y + 90) % 3 ? CREAM[1] : knit(y, x, .7)}]
            ]));
            /* A roll neck that has lost its stiffness and slid to one side, and the two needles nobody took out. */
            const rib = x => ((x + 90) % 4 < 1.1 ? -.15 : 0);
            const collar = once(() => hand(92, 60, [
                [W([-6, 8, 1], [13, -8, 1], [30, -20, 1.3]), NEEDLE, {tex: M.metal}], [E(31, -21, 3, 3), RED, {}],
                [Q(-28, 5, -29, -2, -22, -8, -8, -11, 8, -10, 19, -6, 23, 1, 20, 6), RED, {v: -.08, tex: x => rib(x)}], [E(-4, -1, 20, 6, .07), HOLE, {flat: true}],
                [S(1.5, -29, -1, -23, 4, -12, 7, 2, 7.4, 15, 5, 23, 0, 26.4, 5, 24, 11, 16, 15, 6, 17, -4, 19, -14, 17.6, -25, 15, -32, 9, -33, 3), RED, {v: .06, tex: (x, y) => rib(x + (y - 6) * (x + 4) * -.02)}],
                [W([20, 13, 1.1], [-6, 2, 1.1], [-34, -12, 1.4]), NEEDLE, {v: .2}], [E(-35, -12.6, 3, 3), MUST, {}]
            ]));
            /* What moves in the collar. */
            const feelers = once(() => [0, 1].map(n => hand(36, 26, [-1, 1].flatMap(side => [[W([side * 3, 9, 1], [side * 5, 0, 1], [side * 11, -6 - (side < 0 ? n * 2 : 2 - n * 2), .9]), WINGS, {soft: true}], ...[0, 1, 2, 3].map(i => [L([side * (6 + i * 1.4), 0 - i * 1.7, .5], [side * (10 + i * 1.3), 1 - i * 1.8, .5]), WINGS, {soft: true}])]))));
            /* Four sleeves. n: how far the cuff swings; 3 is held up to be shaken out. */
            const SLEEVES = [
                {to: [-46, -4], from: [-27, -18], r: 7.4, yarn: (x, y) => floor((x + 90 + y * .4) / 5) & 1 ? CREAM : WOOL, cuff: RED}, {to: [46, -4], from: [26, -16], r: 6.6, yarn: () => MUST, cuff: DUSTY},
                {to: [-50, 22], from: [-28, 4], r: 7, yarn: () => RED, cuff: CREAM, cable: true}, {to: [50, 22], from: [27, 6], r: 7, yarn: () => DUSTY, cuff: 0}
            ];
            const sleeve = SLEEVES.map(({to, from: at, r, yarn, cuff, cable}, k) => once(() => [-3, 0, 3, -9].map(sway => once(() => {
                const [x0, y0] = at, x1 = to[0], y1 = to[1] + sway, side = k & 1 ? 1 : -1, mx = (x0 + x1) / 2 + side * 3, my = (y0 + y1) / 2 - 5, a = atan2(y1 - my, x1 - mx), c = cos(a), s = sin(a), across = (u, v) => [x1 + c * u - s * v, y1 + s * u + c * v];
                return hand(136, 92, [
                    [tufts(W([x0 - side * 6, y0 + 1, r + 2], [x0 + side * 3, y0 - 1, r + 1.2], [mx, my + 1, r + .6], [x1 - c * 8, y1 - s * 8, r - 1], [x1 - c * 4, y1 - s * 4, r + .4]), .8, .2), yarn(0, 0), {tex: (x, y, d, nx, ny) => { if (cable) { const u = (x - x0) * c + (y - y0) * s, v = (y - my) * c - (x - mx) * s; return knit(x, y) + (abs(abs(v) - 2.6 * abs(sin(u * .32))) < .9 ? .17 : 0); } return from(yarn(x, y), x, y, d, nx + (hypot((x - mx) / 2.4, (y - my - r * .5) / 3.4) < 1 ? .8 : 0), ny); }}],
                    ...(cuff ? [[W([...across(-3, -(r - 1.4)), 2.6], [...across(-2.2, 0), 3.4], [...across(-3, r - 1.4), 2.6]), cuff, {tex: (x, y) => ((-(x - x1) * s + (y - y1) * c + 90) % 3 < 1 ? -.16 : 0)}], [W([...across(-.4, -(r - 3)), 1.2], [...across(.2, 0), 2], [...across(-.4, r - 3), 1.2]), HOLE, {flat: true, soft: true}]] :
                        /* This one is not finished. */
                        [[L([...across(0, -13), .9], [...across(0, 12), .9]), NEEDLE, {}], [E(...across(0, -13.6), 2.4, 2.4), RED, {}], ...[-5, -1.6, 1.8, 5.2].map(v => [W([...across(-3.6, v), .9], [...across(-.6, v + .3), 1.4], [...across(2, v + 1.2), 1]), CREAM, {soft: true}])])
                ]);
            }))));
            /* n: 0 and 1 breathe, 2 has been hit and pulls its wings in. */
            const moth = once(() => [0, 1, 2].map(n => once(() => { const q = n === 2 ? 6 : n * 2, m = n === 2 ? 5 : 0; return hand(76, 60, [
                /* The far wing, the near wing, and in between a great deal of fluff. */
                [Q(2, -4, 5, -13 + q, 13, -21 + q, 23 - m, -23 + q, 30 - m, -16 + q, 28 - m, -7 + q, 22, -1, 26 - m, 4, 24 - m, 10, 16, 12, 9, 9, 5, 5), WINGS, {v: -.12, tex: (x, y) => { const k = hypot(x - 21 + m, y + 13 - q); return k < 3.4 ? [DUSTY, .1] : (atan2(y, x - 2) * 11 + sin(hypot(x, y) * .4) + 60) % 2 < .3 ? -.08 : hypot(x, y) > 25 - m && hypot(x, y) < 27 - m ? -.1 : 0; }}],
                [Q(-3, -4, -7, -13 + q, -15, -21 + q, -25 + m, -21 + q, -32 + m, -14 + q, -30 + m, -5 + q, -23, 1, -27 + m, 6, -25 + m, 13, -17, 15, -10, 12, -6, 7), WINGS, {tex: (x, y) => { const k = hypot(x + 22 - m, y + 10 - q); return k < 2 ? [RED, 0] : k < 4.4 ? [DUSTY, .1] : (atan2(y, x + 3) * 11 + sin(hypot(x, y) * .4) + 60) % 2 < .3 ? -.08 : hypot(x, y) > 26 - m && hypot(x, y) < 28 - m ? -.1 : 0; }}],
                [tufts(melt(4, E(0, -4, 9, 8.4), W([1, 2, 6.6], [3, 9, 6.6], [5, 15, 4.6], [6, 19, 2])), 2.2, .2, 3), CREAM, {v: .08, tex: (x, y) => (y > 5 && sin(y * 1.5 - x * .2) > .75 ? -.12 : 0) + (abs(hypot(x + 1, y + 1) - 6) < .7 && y > 0 ? -.1 : 0)}],
                ...(n === 2 ? [[W([-5.4, -5, .7], [-3, -3.6, .8], [-1.4, -5, .7]), HOLE, {...PLAIN}], [W([2.4, -5, .7], [4, -3.6, .8], [6, -5, .7]), HOLE, {...PLAIN}]] : [[E(-3.6, -4, 1.8, 2.5), HOLE, {...PLAIN}], [E(3.9, -4.4, 1.8, 2.5), HOLE, {...PLAIN}], [B(-4.5, -5.5, 1, 1), WINGS, {...PLAIN, tex: () => WINGS[0]}], [B(3.5, -5.5, 1, 1), WINGS, {...PLAIN, tex: () => WINGS[0]}]]),
                /* It has made itself a scarf. */
                [W([-7, 2, 2], [1, 5.4, 2.6], [8, 1.6, 2]), RED, {tex: x => (floor(x + 90) % 3 < 1 ? -.12 : 0)}], [W([4, 5, 2.2], [9, 9, 2.4], [8.6, 14, 2.4], [10, 18 - q * .3, 1.8]), RED, {tex: (x, y) => (floor(y + 90) % 3 < 1 ? -.12 : 0)}],
                [W([-3, -12, .9], [-6, -18 + m, .9], [-14, -20 + m, .8]), WINGS, {soft: true}], [W([3, -12, .9], [6, -19 + m, .9], [13, -22 + m, .8]), WINGS, {soft: true}]
            ]); })));
            const knot = once(() => hand(14, 14, [[E(0, 0, 3.6, 3.4), RED, {}], [W([-2, 2, .8], [-4, 3, .8], [-4, 6, .6]), RED, {soft: true}]])), end = once(() => hand(18, 20, [[E(0, -4, 2.8, 2.6), GOLD, {tex: M.metal}], [S(1.1, -2, -3, 2, -3, 4, 1, 5, 6, 2.4, 4, 1, 8, -1, 4.6, -3.4, 7, -4.6, 3), MUST, {v: .1}]]));
            LOOKS.bk1b = (ctx, boss, t, calm) => {
                const s = boss.guard || {pull: 0, open: 0, round: 0}, {x, y, dying} = boss, open = s.open > 0 || dying > 0, off = dying ? 1 : s.pull, top = round(y - TALL / 2), left = floor(TALL * (1 - off) / 4) * 4, tell = telling(boss), lay = laying(ctx, boss, t), quiver = calm ? 0 : sin(t * 6) > 0 ? 1 : 0;
                /* The knitted ground of this place runs on under it: all it needs there is a shadow. */
                if (!dying && !(boss.entering > .02)) shadow(ctx, x, y + 52, round(40 - 18 * off), 6 - round(off * 2), '#1a1430');
                if (dying) { if (dying < .96) put(ctx, moth()[boss.hurt > .5 && !dying ? 2 : quiver](), x + (calm ? 0 : sin(dying * 9) * 12), y + 2 - dying * 60); return; } // it leaves, and takes the scarf
                /* When the rows under them are gone, so are the sleeves. */
                for (const n of [3, 2, 1, 0]) { if (off > (n > 1 ? .45 : .8)) continue; const wave = calm ? 0 : sin(t * 1.2 + n * 1.7), up = tell && boss.attack.id === 'sleeves'; lay(sleeve[n]()[up ? 3 : wave < -.4 ? 0 : wave > .4 ? 2 : 1](), x, y); }
                if (open) { put(ctx, moth()[boss.hurt > .5 && !dying ? 2 : quiver](), x, y + 3 + (calm ? 0 : round(sin(t * 2)))); if (boss.hurt > .4) struck(ctx, x, y + 2, 30, 20); }
                if (boss.entering > .02) lay(body(), x, y);
                else if (left > 0) { // what is left of it, and the row that is coming loose
                    const art = body(), rows = left + 5; ctx.drawImage(art, 0, 0, art.width, min(art.height, off > .02 ? rows : art.height), round(x) - round(art.width / 2), round(y) - round(art.height / 2), art.width, min(art.height, off > .02 ? rows : art.height));
                    if (off > .02) for (let i = 0; i < 11; i++) { const lx = round(x) - 32 + i * 6; ctx.fillStyle = ink(WOOL[5]); ctx.fillRect(lx - 1, top + left - 1, 6, 5); ctx.fillStyle = ink(i & 1 ? CREAM[1] : WOOL[1]); ctx.fillRect(lx, top + left, 4, 3); ctx.fillStyle = ink(WOOL[5]); ctx.fillRect(lx + 1, top + left + 1, 2, 1); }
                }
                if (!open) lay(feelers()[calm || sin(t * 2.3) < .5 ? 0 : 1], x - 4, y - TALL / 2 - 18 + (calm ? 0 : round(sin(t * .9) * 2)));
                lay(collar(), x + 1, y - TALL / 2 - 4);
                if (!open && !(boss.entering > .02)) {
                    for (let i = 0; i < 3; i++) {
                        const real = i === place(s), hx = x + ENDS[i]; if (off > .05 && !real || real && s.held) continue;
                        const twitch = real && !calm ? round(2 * sin(t * 13) * (sin(t * 2.1) > 0 ? 1 : 0)) : 0;
                        for (let pass = 0; pass < 2; pass++) for (let j = 0; j < 7; j++) { ctx.fillStyle = ink(pass ? j & 1 ? CREAM[0] : CREAM[2] : CREAM[5]); ctx.fillRect(round(hx + twitch * j / 7) - (pass ? 0 : 1), top + left + j * 2, pass ? 2 : 4, pass ? 2 : 3); }
                        put(ctx, real ? end() : knot(), hx + twitch, top + left + 17);
                    }
                    if (s.held) { // the thread from the loose row to the ship
                        const x0 = x + 30 * sin(s.pull * 60), y0 = top + left + 2, sx = boss.shipX, sy = boss.shipY - 6, n = max(1, floor(hypot(sx - x0, sy - y0) / 2));
                        for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= n; i++) { const k = i / n, bx = round(x0 + (sx - x0) * k), by = round(y0 + (sy - y0) * k); ctx.fillStyle = ink(pass ? i & 1 ? CREAM[0] : WOOL[0] : WOOL[5]); ctx.fillRect(bx - (pass ? 0 : 1), by - (pass ? 0 : 1), pass ? 2 : 4, pass ? 2 : 4); }
                    }
                }
                if (tell) gather(ctx, x, y + 18, boss.attack.p, t, '#ffd257', 26);
            };
        }

        return LOOKS;
    };
});

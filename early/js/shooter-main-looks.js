/*
 * Four more bosses drawn as figures with a story of their world, by the tools of shooter-hand.js. Only the pictures are here: where one can be hit,
 * how it moves, what it throws and when it opens stays with its fight (shooter-k2-bosses.js, shooter-k3-paint.js, shooter-deep-bosses.js, shooter-k4-bosses.js).
 *   looks(tools) gives {id: draw(ctx, boss, t, calm)}; draw.dim(boss, before), if there is one, says how deep in its own shadow it is
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-brush.js'), require('./shooter-hand.js')); else root.ShooterMainLooks = make(root.ShooterBrush, root.ShooterHand);
})(typeof self !== 'undefined' ? self : this, function (brush, handed) {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, max, min, atan2, PI} = Math, TAU = PI * 2, {E, B, O, cut} = brush;

    return function looks(tools) {
        const {once, put, own, waver, gather, clamp, smooth, telling, DARK, WHITE} = tools, {Q: P, W, melt, tufts, hand: draw, tile, ground, sized} = handed(tools);
        const L = (...at) => at.length > 2 ? W(...at) : brush.L(...at), hard = (...n) => brush.P(...n), LOOKS = {}, AIR = {soft: true, air: true};
        const dot = (x, y, r, c, ry = r) => [E(x, y, r, ry), [c, c], {flat: true, ...AIR}], stroke = (c, w, ...p) => [L(...p.map(([x, y]) => [x, y, w])), [c, c], {flat: true, ...AIR}];
        const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(round(x), round(y), round(w), round(h)); };
        /* A cord, a chain or an arm between two places, hanging through by `sag`. */
        const cord = (ctx, c, wide, ax, ay, bx, by, sag, dark = DARK) => { const n = max(4, Math.ceil(hypot(bx - ax, by - ay) / 2)); for (const [w, color] of [[wide + 2, dark], [wide, c]]) for (let k = 0; k <= n; k++) { const u = k / n; box(ctx, color, ax + (bx - ax) * u - w / 2, ay + (by - ay) * u + sag * 4 * u * (1 - u) - w / 2, w, w); } };
        const CREAM = ['#fffdf0', '#ffe9c4', '#f0bf90', '#b87a78', '#6c4474', '#2c1c40'], BRASS = ['#fff6c8', '#ffd976', '#f0a63c', '#b8681c', '#74381a', '#43201a'];

        /* ---------- The Main Attraction: the band of the fair. The rooster beats the drum, the cat plays the accordion, and they have not been on
           speaking terms since the opening. The mouse on the magnet conducts them all the same. Plus is round, minus is square. ---------- */
        {
            own('k2c');
            const RED = ['#ffd0b8', '#f8705c', '#c43848', '#701c3c', '#2c0c20'], BLUE = ['#d8f0ff', '#70b0f8', '#3c6cc8', '#243c80', '#0c1434'], IRON = ['#ffffff', '#c8d0e0', '#8088a8', '#484c70', '#1c1c34'];
            const chips = (x, y) => sin(x * .7 + sin(y * .5) * 2) * sin(y * .8 - x * .3) > .82;
            const magnet = once(() => draw(136, 74, [
                [L([30, -20, 10], [46, -8, 10], [43, 8, 9.4], [39, 17, 9]), BLUE, {v: -.2}], [L([-38, -16, 10], [-50, 0, 10.4], [-47, 14, 9.6], [-43, 23, 9]), RED, {v: -.2}],
                [melt(3, L([1, -23.5, 9.6], [19, -25, 10.4], [35, -14, 10.6], [40, 2, 9.8], [37, 15, 9])), BLUE, {tex: (x, y) => chips(x, y) ? IRON[2] : hypot(x - 14, y + 23) > 0 && abs(hypot(x - 8, y - 10) - 36) < 1 ? .16 : 0}],
                [melt(3, L([4, -23, 9.6], [-17, -24, 10.6], [-37, -11, 11], [-44, 6, 10], [-41, 21, 9])), RED, {tex: (x, y) => chips(x, y) ? IRON[2] : abs(hypot(x + 8, y - 12) - 38) < 1 ? .16 : 0}],
                [L([-42.6, 14, 9.8], [-41, 23, 9.4]), IRON, {v: .06}], [L([39, 7, 9.6], [37, 16, 9.2]), IRON, {v: -.02}], [E(-41, 25, 7.4, 2.6), IRON, {v: -.34}], [E(36.6, 18, 7.2, 2.4), IRON, {v: -.4}],
                /* where the two halves were riveted, and once came apart */
                [P(-1, -33, 7, -34, 8.4, -24, 6, -14, 0, -13, -2, -23), IRON, {v: -.06}], dot(3, -29, 1.4, IRON[0]), dot(4, -23.6, 1.2, IRON[3]), dot(3, -18, 1.4, IRON[0]),
                ...[[-46, 9, 2.4], [-45, -4, 2.8], [-37, -15, 2.4], [-24, -23.4, 3], [-11, -24.6, 2.3], [16, -26, 2.8], [28, -21.6, 2.4], [37.6, -11, 3], [41, 1, 2.3]].flatMap(([x, y, r]) => [[E(x, y, r, r), BRASS, {v: .22, air: true}], dot(x - .7, y - .8, .8, BRASS[0])])
            ]));
            /* The conductor: a mouse in tails, seen from the side. */
            const mouse = once(() => [0, 1].map(up => draw(30, 28, [
                [L([-3, 8, 1.2], [-9, 9, 1], [-12, 4 + up, .8]), RED, {v: .2}], [melt(3, L([-2, 7, 4.4], [0, 1, 3.6]), L([1, -4, 3.4], [6, -4 - up, 1.6])), IRON, {v: -.12, tex: (x, y) => y > 0 && x < 1.6 ? -.3 : y > 0 ? .3 : 0}],
                [E(-2, -8, 3, 3.4), IRON, {v: -.1}], dot(-1.8, -7.6, 1.4, RED[1]), dot(3.4, -5.4, .9, IRON[4]), dot(7.6, -4.4 - up, 1, RED[2]),
                [L([1, 2, 1.8], [5, 1 - up * 3, 1.5], [8, -1 - up * 6, 1.2]), IRON, {v: -.3}], stroke(BRASS[0], .6, [8, -1 - up * 6], [12, -4 - up * 6]), [L([-1, 11, 1.6], [4, 11.4, 1.2]), IRON, {v: -.4}]
            ])));
            /* ---- He: 0 offended, 1 at the drum, 2 pulled backward by his tail ---- */
            const seat = [[L([-17, 28, 2.2], [0, 29.4, 2.6], [17, 27.4, 2.2]), BRASS, {tex: (x, y) => floor(x * .5 + y) % 5 ? 0 : -.2}]];
            /* The sign on the drum and on the box: one stroke, or two. */
            const sign = (x, y, k, long) => { const s = (a, b) => max(abs(a), abs(b)); return (px, py) => { const a = px - x, b = py - y - a * k; return s(a / long, b / 2.1) <= 1 || long < 7.5 && s(a / 2.1, b / long) <= 1; }; };
            const cock = once(() => [0, 1, 2].map(pose => { const hit = pose === 1, back = pose === 2, hx = back ? 1 : hit ? -8 : -4, hy = back ? -16 : hit ? -15 : -19, mark = sign(-6, 8, -.06, 7.2); return draw(74, 76, [
                /* the tail: sickles of different lengths, all toward the one he does not look at */
                ...[[[8, 7, 3.6], [17, 5, 3.6], [25, 4, 3], [30 + (back ? 3 : 0), 11, 1]], [[8, 6, 3.4], [15, -4, 3.6], [24, -8, 3.2], [32, -3, 2.2], [34, 5, .8]], [[8, 5, 3.4], [12, -9, 3.4], [20, -19, 3.2], [30, -19, 2.4], [35, -11, .8]], [[7, 5, 3], [8, -8, 3], [13, -20, 2.8], [21, -28, 2], [28, -28, .8]]].map((way, i) => [L(...way.map(([x, y, r], k) => back ? [x + k * 1.2, y - k, r] : [x, y, r])), [RED, BRASS, RED, BLUE][i], {v: [-.3, -.34, -.24, -.24][i], tex: (a, b) => sin(a * .6 + b * 1.1) > .84 ? -.06 : 0}]),
                [L([-2, 20, 1.6], [-5, 27, 1.5]), BRASS], [L([6, 20, 1.6], [8, 27, 1.5]), BRASS, {v: -.16}], ...seat, [L([-10, 27, 1.2], [-3, 26.6, 1.3]), BRASS, {v: .06}], [L([4, 27, 1.2], [12, 26.4, 1.3]), BRASS, {v: -.08}],
                /* chest, back and the cape of the neck in one piece */
                [tufts(melt(7, L([-3, 12, 12], [4, 9, 12]), L([0, 2, 9], [hx + 2, hy + 4, 5])), 2, .3, 3), RED, {v: -.14, tex: (x, y) => y < 0 ? [BRASS, (sin(x * .9 + y * .5) > .5 ? -.22 : -.12) - (y < -6 + sin(x) * 2 ? 0 : .14)] : sin(x * .8) * sin(y * .9 + x * .2) > .5 ? -.08 : 0}],
                /* comb, crest, beak and wattle, from the side */
                [P(hx - 4, hy - 3, hx - 7, hy - 8, hx - 3.4, hy - 6.6, hx - 3, hy - 12, hx + 1, hy - 7.4, hx + 4, hy - 11.6, hx + 5.4, hy - 6, hx + 10, hy - 7, hx + 6, hy), RED, {v: .1}],
                [E(hx, hy, 6, 5.6), BRASS, {v: 0, tex: (x, y) => x > hx + 1 && sin(y * 1.6 + x) > .4 ? -.16 : 0}],
                ...(hit ? [[P(hx - 4, hy - 3, hx - 14, hy - 5, hx - 6, hy), CREAM, {v: -.04}], [P(hx - 4, hy + 1, hx - 11, hy + 4, hx - 3, hy + 3), CREAM, {v: -.2}]] : [[P(hx - 4, hy - 2.6, hx - 10, hy - 2.6, hx - 13, hy + 1.4, hx - 4, hy + 2.4), CREAM, {v: -.08}], stroke(CREAM[4], .4, [hx - 11, hy + .4], [hx - 5, hy + .6])]),
                [L([hx - 3, hy + 5, 1.6], [hx - 4.4, hy + 9, 2.4]), RED, {v: .04}], ...(back ? [dot(hx - 1, hy - 1, 1.7, WHITE), dot(hx - 1.6, hy - 1, .8, RED[4])] : [stroke(RED[4], .7, [hx - 3.4, hy - 2 - hit], [hx - .6, hy - 1], [hx + 2, hy - 1.6])]),
                /* the drum: a round skin, cords round the side */
                [L([-4, 8.6, 13.4], [3, 7.6, 13]), RED, {v: -.1, tex: (x, y) => abs((atan2(y - 8, x + 1) * 7 + 40) % 2 - 1) < .3 ? BRASS[3] : 0}], [E(-6, 8, 13.4, 14.2, .06), BRASS, {v: .04}], [E(-6, 8, 11.4, 12.2, .06), RED, {v: -.06, flat: true, tex: (x, y) => mark(x, y) ? '#ffffff' : hypot(x + 6, y - 8) > 10.4 ? -.18 : (x + y < -6 ? .1 : 0)}],
                /* the wing that beats it */
                [tufts(hit ? L([8, 2, 5], [6, -6, 4.4], [-2, -9, 2.6]) : back ? L([9, 4, 5], [15, 0, 4.6], [19, -8, 3]) : L([9, 5, 5.4], [11, 12, 4.8], [7, 19, 2.6]), 1.6, .8, 2), RED, {v: -.1, tex: (x, y) => sin(x * .8 - y * .7) > .6 ? -.1 : 0}],
                ...(hit ? [stroke(CREAM[4], 1.5, [-2, -9], [-12, -3]), stroke(CREAM[1], .7, [-2, -9], [-12, -3]), [E(-13, -2.4, 2.4), CREAM, {v: .2}]] : back ? [stroke(CREAM[1], .8, [19, -8], [25, -14]), [E(25.6, -14.6, 2.4), CREAM, {v: .2}]] : [stroke(CREAM[1], .8, [7, 19], [13, 25]), [E(13.6, 25, 2.4), CREAM, {v: .1}]])
            ]); }));
            /* ---- She: 0 has heard it all, 1 draws the bellows wide, 2 pulled backward, claws out ---- */
            const cat = once(() => [0, 1, 2].map(pose => { const play = pose === 1, back = pose === 2, hx = back ? -1 : 6, hy = back ? -13 : play ? -15 : -17, w = play ? 15 : 11.4, bx = play ? 5 : 6, mark = sign(bx, 9, .07, 8.2); return draw(78, 76, [
                /* she lies on a moon of tin, her tail over its end */
                [cut(E(1, 17, 31, 19.6), (() => { const e = E(4, 6, 29, 20), f = (x, y) => { const h = e(x, y); return {d: -h.d, nx: -h.nx, ny: -h.ny}; }; f.box = [-90, -90, 90, 90]; return f; })()), BRASS, {v: -.36, tex: (x, y) => sin(x * .6) * sin(y * .7 + x * .3) > .72 ? -.1 : 0}],
                [L([-12, 16, 3.6], [-22, 20, 3.8], [-26, 29, 3.4], [-19, 34, 2.6], [-14, 30, 1.8]), BLUE, {v: -.16, tex: (x, y) => floor((x * .5 + y) / 3.4) % 3 === 0 ? -.08 : 0}],
                [tufts(melt(7, L([-9, 14, 10], [-5, 3, 9]), L([-4, 0, 7.4], [hx - 3, hy + 6, 5]), L([-6, 19, 7], [7, 20, 5])), 1.8, -.5, 3), BLUE, {v: -.16, tex: (x, y) => (x < -4 && floor((y - x * .4 + 60) / 4.6) % 2 && x < -8 + sin(y) * 2 ? -.08 : 0) + (x > 0 && y < 2 ? .1 : 0)}],
                /* the ruff of a stage costume */
                [P(hx - 11, hy + 8, hx - 7, hy + 5, hx - 2, hy + 7, hx + 3, hy + 5.6, hx + 6, hy + 9, hx + 2, hy + 12, hx - 3, hy + 11.4, hx - 8, hy + 13), IRON, {v: -.14, tex: x => sin(x * 1.5) > .5 ? -.08 : 0}],
                [P(hx - 6, hy - 3, hx - 9, hy - 12, hx - 1, hy - 6), BLUE, {v: -.1}], [melt(4, E(hx - 1, hy, 7.6, 6.6), L([hx + 3, hy + 1.4, 4], [hx + 8, hy + 1, 2.4])), BLUE, {v: .06, tex: (x, y) => x > hx + 3 && y > hy + .5 ? .26 : y < hy - 2 && sin(x * 1.5) > .6 ? -.16 : 0}],
                [P(hx - 2, hy - 5, hx - 1, hy - 14, hx + 5, hy - 5), BLUE, {v: .1}], [P(hx - .4, hy - 6, hx + .2, hy - 11, hx + 3, hy - 6), RED, {v: .22, air: true}], dot(hx + 10, hy + .2, 1.1, RED[2]),
                ...(back ? [dot(hx + 3, hy - 1.4, 1.8, BRASS[0]), dot(hx + 3.2, hy - 1.4, .8, BLUE[4], 1.6)] : [stroke(BLUE[4], .7, [hx + .4, hy - 1.6], [hx + 3, hy - .4], [hx + 5.4, hy - 1.4])]), stroke(IRON[0], .35, [hx + 7, hy + 2], [hx + 14, hy + 4]), stroke(IRON[0], .35, [hx + 7, hy + 1], [hx + 14, hy]),
                /* the accordion: a square box between two folded sides */
                [hard(bx - w - 1, 0, bx - 8, 1.4, bx - 8, 18, bx - w - 1, 19.6), IRON, {v: -.3, tex: x => floor(x + 60) % 3 === 0 ? -.14 : 0}], [hard(bx + 8, 1.4, bx + w + 1, .4, bx + w + 2, 19, bx + 8, 18), IRON, {v: -.34, tex: x => floor(x + 60) % 3 === 0 ? -.14 : 0}],
                [B(bx - w - 2, 9.6, 5, 21, 1.4), BLUE, {v: -.02, tex: (x, y) => floor(y) % 4 === 0 ? BRASS[2] : 0}], [B(bx + w + 2, 9.8, 5, 20, 1.4), BLUE, {v: -.12, tex: (x, y) => floor(y) % 4 === 0 ? IRON[2] : 0}],
                [B(bx, 9.4, 21, 20, 2), BRASS, {v: -.04}], [B(bx, 9.4, 18.4, 17.4, 1.2), BLUE, {v: -.08, flat: true, tex: (x, y) => mark(x, y) ? '#ffffff' : x + y < 6 ? .1 : 0}],
                /* paws at both ends */
                [tufts(L([-7, 5, 4.6], [-10, 10, 4], [bx - w - 2, 13, 3.2]), 1, 0, 2), BLUE, {v: -.06}], [E(bx - w - 1, 13.6, 3.4, 2.8), IRON, {v: .1}], [L([bx + w + 6, 6, 1.6], [bx + w + 3, 6.6, 2.8]), IRON, {v: .04}]
            ]); }));
            /* ---- Clapped together: his head in her bellows, her tail round his neck. Neither will ever speak of it ---- */
            const knot = once(() => [0, 1].map(k => draw(96, 74, [
                ...[[-32, -14], [-36, -3], [-33, 8]].map(([x, y], i) => [L([-12, 4, 4], [-22, -4 + i * 4, 4.6], [x + 4, y - 2 + k, 3], [x, y + 4 + k, 1.2]), i === 1 ? BRASS : RED, {v: -.28}]),
                [L([18, 14, 4], [30, 10, 4], [35, -2 - k, 3.6], [28, -12 - k, 3], [20, -10, 2]), BLUE, {tex: (x, y) => floor((x * .5 + y + 40) / 3.4) % 3 === 0 ? -.2 : 0}],
                [L([-14, 20, 1.5], [-24, 26, 1.4], [-29, 22 + k, 1.2]), BRASS], [L([-8, 22, 1.5], [-13, 30, 1.4], [-20, 31 - k, 1.2]), BRASS],
                [tufts(melt(7, L([-14, 9, 12], [-6, 10, 12]), L([-7, 0, 8], [-3, -9, 5.4])), 3, .3, 3), RED, {v: -.12, tex: (x, y) => y < 0 ? sin(x * 1.4 + y * .5) > .4 ? [BRASS, -.2] : [BRASS, -.1] : sin(x * .8) * sin(y * .9 + x * .2) > .5 ? -.14 : 0}],
                [tufts(melt(7, L([12, 11, 12], [20, 8, 9]), L([11, 2, 8], [6, -9, 5.6])), 3.4, -.4, 3), BLUE, {v: -.12, tex: (x, y) => (floor((y - x * .4 + 60) / 4.6) % 2 && x > 13 ? -.08 : 0)}],
                /* the bellows, bent round them both like a collar */
                [L([-22, 6, 6], [-9, 13, 7], [6, 14, 7.4], [21, 8, 6]), IRON, {v: -.2, tex: (x, y) => floor(x * .6 + 60) % 3 === 0 ? -.14 : 0}], [E(-24, 6, 5, 9, .2), RED, {v: .02, tex: (x, y) => abs(x + 24) < 1.1 && abs(y - 6) < 4.6 || abs(y - 6) < 1.1 && abs(x + 24) < 3.4 ? '#ffffff' : 0}], [B(25, 7, 9, 17, 2, -.2), BLUE, {v: .02, tex: (x, y) => abs(y - 7) < 1.2 && abs(x - 25) < 3 ? '#ffffff' : 0}],
                /* cheek to cheek */
                [P(-9, -13, -14, -17 + k, -9, -18, -9, -23, -4, -19, 0, -22, 0, -15), RED, {v: .1}], [E(-4, -12, 6.4, 5.8), BRASS, {v: .14}], [P(1, -14, 8, -13, 9.6, -9.6, 0, -9), CREAM, {v: -.06}], [L([-2, -7, 1.6], [-2, -2, 2.4]), RED, {v: .04}], dot(-5, -13, 2.3, WHITE), dot(-5 + (k ? 1 : -1), -12.6, 1, RED[4]),
                [P(16, -14, 24, -21 + k, 21, -11), BLUE, {v: -.1}], [melt(4, E(14, -9, 8, 6.8), L([9, -6, 4], [5, -5, 2.4])), BLUE, {v: .08, tex: (x, y) => x < 10 && y > -7 ? .26 : 0}], [P(9, -14, 9, -24 + k, 16, -15), BLUE, {v: .1}], dot(3.4, -6, 1.1, RED[2]), dot(12, -11, 2.4, BRASS[0]), dot(12 + (k ? -1 : 1), -11, 1, BLUE[4], 2),
                [tufts(L([-20, -1, 4], [-26, -6 - k, 3.6], [-34, -14 - k * 2, 2]), 2, .5, 2), RED, {v: .08}], [L([19, 2, 3.6], [27, 0, 3.2], [32, 5 + k, 2.8]), BLUE, {v: .1}], [E(33, 6 + k, 3.4, 2.8), IRON, {v: .1}],
            ])));
            /* When the two fly together or apart they do it in shadow: so many colors at that speed would flicker. */
            const rush = b => { const s = b.pair, way = s ? abs((s.open > 0 ? 1.45 : s.p) - s.near) : 0; return .66 * max(clamp((way - .16) * 5), s && s.open <= 0 ? clamp((.22 - abs(s.near - .55)) * 8) : 0); };
            LOOKS.k2c = (ctx, b, t, calm) => {
                const s = b.pair, {x, y, dying, attack: a} = b, near = min(1.45, s.near), dizzy = s.open > 0, up = calm ? 0 : floor(t * 1.8) & 1;
                if (dying) { waver(ctx, magnet(), x, y - 14 - dying * 20, dying * 18, t, dying); waver(ctx, cock()[2], x - 20 - dying * 30, y + 26 + dying * 30, dying * 12, t + 1, dying); waver(ctx, cat()[2], x + 20 + dying * 30, y + 26 + dying * 30, dying * 12, t + 2, dying); return; }
                const sway = side => calm ? 0 : sin(t * 1.5 + side) * 2, away = 33 - 14 * near, poles = [[-41, 13], [37, 5]];
                put(ctx, mouse()[dizzy ? 1 : up], x + 7, y - 53); put(ctx, magnet(), x, y - 14);
                if (dizzy) { for (const [i, side] of [-1, 1].entries()) cord(ctx, '#c8d0e0', 2, x + poles[i][0], y + poles[i][1] - 1, x + side * 17, y + 24, 5); put(ctx, knot()[calm ? 0 : floor(t * 1.4) & 1], x, y + 25); if (!calm) for (let i = 0; i < 5; i++) { const q = t * 2 + i / 5 * TAU; box(ctx, i & 1 ? '#f8705c' : '#70b0f8', x + cos(q) * 30 - 1, y + sin(q) * 5 - 2, 3, 3); } }
                else for (const [i, side] of [-1, 1].entries()) {
                    const hx = x + side * away + sway(side) * (1 - near * .6), hy = y + 24 + (calm ? 0 : round(sin(t * 1.7 + side) * .8)), shiver = calm ? 0 : round(sin(t * 3 + side) * s.shy * .8), from = [x + poles[i][0], y + poles[i][1]];
                    for (const e of [-1, 1]) cord(ctx, '#c8d0e0', 1, from[0] + e * 2, from[1] - 1, hx + e * 15, hy + (side < 0 ? 27 : 12 + (e > 0 ? -4 : 0)), 0, IRON[4]);
                    const turn = floor(a.t / .3) % 4 < 2 ? -1 : 1, plays = a.state === 'fire' && (a.id !== 'quarrel' || turn === side), pose = near > .55 ? 2 : plays && (a.id === 'quarrel' || floor(a.t * 1.3) & 1) ? 1 : 0; put(ctx, (side < 0 ? cock() : cat())[pose], hx + shiver, hy);
                }
                if (telling(b)) gather(ctx, x, y + 46, a.p, t, '#ffd257', 24);
            };
            LOOKS.k2c.dim = rush; LOOKS.k2c.fades = .68;
        }

        /* ---------- The Restorer: a raccoon that washes everything, now also paintings. It stands on a stool, looks through three lenses at whatever
           is not clean, and has never seen its own back ---------- */
        {
            own('k3b');
            const SMOCK = ['#bcc6d6', '#acb6c8', '#9ca6ba', '#8a96ac', '#78849c', '#66728c', '#525e78', '#3c4660'], FUR = ['#e4c4a4', '#d8b494', '#c8a084', '#b48c74', '#9c7464', '#805c54', '#643c40'], MASK = ['#66728c', '#525e78', '#3c4660', '#262c48', '#161830'], BRASS = ['#fff4b8', '#e8b450', '#986428', '#5c3420'], PALE = ['#fff8e8', '#e0d0b8', '#a89080', '#6c5450'], GLOVE = ['#e8f8ff', '#b8e0e8', '#78a8bc', '#3c6880', '#1c3448'], INKS = ['#e8503c', '#3c78d0', '#f0b030', '#40a070', '#9058b8'];
            const mirror = items => items.map(([shape, list, o]) => { const f = (x, y) => { const h = shape(-x, y); return {d: h.d, nx: -h.nx, ny: h.ny}; }; f.box = [-shape.box[2], shape.box[1], -shape.box[0], shape.box[3]]; return [f, list, o?.tex ? {...o, tex: (x, y, d, nx, ny) => o.tex(-x, y, d, -nx, ny)} : o]; });
            const rings = (x, y) => floor((y * .9 - x * .35 + 100) / 6.4) & 1, folds = (x, y) => .13 * sin(x * .42 + sin(y * .12) * 1.6);
            const tail = (puff, ...way) => [tufts(L(...way.map(([x, y, r]) => [x, y, r + puff])), 2.4 + puff, .4, 3), FUR, {tex: (x, y) => rings(x, y) ? [MASK, 0] : 0}];
            const stool = [[L([-12, 38, 1.5], [-17, 49, 1.5]), BRASS, {v: -.14}], [L([13, 38, 1.5], [17, 49, 1.5]), BRASS, {v: -.24}], [L([-15, 45, .9], [15, 44, .9]), BRASS, {v: -.3}], [L([-16, 38, 2.4], [0, 39, 2.6], [17, 37.4, 2.3]), BRASS, {v: -.06, tex: (x, y) => floor(x * .4 + y) % 4 ? 0 : -.2}]];
            const shoe = (x, y) => [L([x + 3, y, 2.6], [x - 3, y + .6, 2.4]), MASK, {v: .04}];
            /* the head from the side: ears, a mask over the eye, a pale brow, the snout, and the lenses on their band */
            const head = (hx, hy, {alarm = 0, low = 0} = {}) => [
                [tufts(L([hx + 7, hy - 6, 4], [hx + 11 + alarm * 3, hy - 12 + alarm * 3, 2.6]), 1.2, 0, 2), FUR, {v: -.1}],
                [tufts(melt(5, E(hx + 2, hy, 10.6, 9.6), L([hx - 4, hy + 2, 6], [hx - 11, hy + 4 + low, 3.4], [hx - 14, hy + 4.4 + low, 2.4]), L([hx + 6, hy + 5, 6], [hx + 9, hy + 8, 5])), 2, .4, 3), FUR, {tex: (x, y) => { const m = y - hy + (x - hx) * .22; return m > -3.4 && m < 3 && x < hx + 7 ? [MASK, 0] : m <= -3.4 && m > -6.4 && x < hx + 6 && x > hx - 7 ? [PALE, .1] : m >= 3 && x < hx + 1 ? [PALE, .04] : 0; }}],
                [tufts(L([hx - 1, hy - 7, 4], [hx - 1 + alarm * 6, hy - 14 + alarm * 3, 2.4]), 1.2, 0, 2), FUR, {v: .06, tex: (x, y) => y < hy - 9 && x > hx - 2 ? [MASK, .1] : 0}], [E(hx - 16.4, hy + 3.4 + low, 2.2, 1.8), MASK, {v: -.06}], ...(alarm ? [dot(hx - 10.6, hy + 8.4, 1.4, MASK[4], 1.8)] : [stroke(MASK[3], .4, [hx - 14, hy + 7.4 + low], [hx - 9, hy + 8 + low], [hx - 6, hy + 6.6])]),
                [L([hx - 6, hy - 6, 1], [hx + 3, hy - 9, 1], [hx + 11, hy - 4, 1]), MASK, {v: .2}],
                [E(hx - 6.4, hy - 1, 5.6 + alarm, 6 + alarm), BRASS, {v: .06}], [E(hx - 6.8, hy - 1, 3.9 + alarm, 4.4 + alarm), GLOVE, {v: .1, flat: true, tex: (x, y) => { const q = hypot(x - hx + 8, (y - hy + 1) * .8); return q < (alarm ? 1.6 : 1.7) ? MASK[4] : q < 3 ? GLOVE[2] : x + y < hx + hy - 11 ? '#ffffff' : GLOVE[0]; }}],
                [O(hx + 1, hy - 10, 2.7, 1.3), BRASS, {v: .1}], [O(hx + 5.6, hy - 10.6, 2, 1.1), BRASS, {v: -.06}],
                /* a swab behind the ear */
                stroke(BRASS[2], .7, [hx + 13, hy - 9], [hx + 1, hy - 3]), [tufts(E(hx + 14, hy - 9.6, 2.4, 2), 1, 0, 2), PALE, {v: .2}]
            ];
            const smock = (lean = 0) => [tufts(melt(8, L([4 + lean, -8, 12], [7, 8, 17]), L([7, 8, 17], [6, 19, 17.6])), .8, 0, 6), SMOCK, {tex: (x, y) => folds(x, y) + (y > 26 ? -.05 : 0)}];
            const front = once(() => [0, 1, 2, 3, 4].map(n => {
                const see = n > 2, dab = n === 1, items = [
                    n > 2 ? tail(1.8, [20, 28, 6], [35, 24, 7], [40, 4, 7.4], [30, -18, 5.4], [33, -31, 2]) : tail(0, [20, 28, 6], [34, 27, 6.6], [42 - n, 10, 6.6], [35 + n * 2, -7, 5], [41 + n, -16, 1.8]),
                    ...stool, shoe(-6, 35.6), shoe(10, 35.2),
                    [P(-13, 20, -14, 30, -5, 34, 3, 31.6, 12, 34, 23, 31, 24, 20, 8, 14), SMOCK, {v: -.08, tex: folds}], smock(see ? 3 : 0),
                    /* the front of the smock, its pocket and what is in it */
                    stroke(SMOCK[7], .5, [-6, -6], [-8, 12], [-7, 31]), dot(-10, 18, 1, BRASS[1]), dot(-10, 25, 1, BRASS[1]), [hard(6, 21, 19, 20, 20, 29, 8, 30), SMOCK, {v: .12}], stroke(SMOCK[6], .5, [6, 21.4], [13, 22], [19, 20.4]),
                    stroke('#d89c50', 1, [10, 23], [8, 14]), [E(7.6, 12, 1.7, 2.8), [INKS[0], INKS[0], MASK[4]]], stroke('#d89c50', .8, [14, 22], [15, 15]), [E(15.2, 13, 1.4, 2.6), [INKS[1], INKS[1], MASK[4]]], stroke('#80502c', .8, [18, 22], [20.4, 16]), [E(21, 14.4, 1.6, 2.2), [INKS[2], INKS[2], MASK[4]]],
                    /* a bow tie, tied once and never opened */
                    ...head(see ? 1 : dab ? -9 : -6, see ? -29 : dab ? -20 : -24, {alarm: see ? 1 : 0, low: dab ? 1 : 0}), [P(-11, -10, -4, -8, 3, -11, 2, -4, -4, -6, -10, -3), [INKS[4], INKS[4], '#643c8c', '#402860', '#180e28'], {v: .04}],
                ];
                return draw(108, 106, n === 4 || n === 2 ? mirror(items) : items);
            }));
            /* From behind, on tiptoe. The bow of the apron, and what the others have painted there. */
            const back = once(() => [0, 1].map(k => draw(104, 116, [
                ...stool, shoe(-5, 35), shoe(9, 34), [L([-14, -2, 6], [-24, 8, 6], [-20, 18, 4.6]), SMOCK, {v: -.02, tex: folds}], [E(-18, 20, 4, 3.4), GLOVE, {v: .06}],
                [tufts(melt(8, L([-4, -8, 11], [2, -9, 12]), L([1, 6, 15], [2, 20, 17.6])), .8, 0, 6), SMOCK, {v: .02, tex: (x, y) => {
                    for (const [bx, by, r, c, run] of [[-8, -3, 5, 0, 9], [9, 3, 6, 1, 0], [-10, 17, 4, 2, 11], [6, 21, 5, 3, 0], [14, 14, 3, 4, 8]]) { const q = hypot(x - bx, (y - by) * 1.1) + 1.2 * sin(atan2(y - by, x - bx) * 4 + c); if (q < r || run && abs(x - bx - 1) < 1.3 && y > by && y < by + run) return q < r * .5 && x < bx ? [[INKS[c], INKS[c], MASK[3]], .3] : INKS[c]; }
                    for (const [px, py, r] of [[0, 12, 2.8], [-3, 8, 1.2], [-.6, 7, 1.3], [2, 7.6, 1.2], [4, 9.4, 1.1]]) if (hypot(x - px - 1, y - py + 1) < r) return PALE[0]; return folds(x, y); }}],
                [P(-1, 26, -9, 22, -10, 28, -1, 28, 7, 31, 8, 25), SMOCK, {v: .2}], stroke(SMOCK[6], .6, [0, 28], [-3, 35]), stroke(SMOCK[6], .6, [1, 28], [5, 34]),
                tail(.4, [6, 30, 5], [16, 36 - k, 6.4], [28 + k, 32, 6.8], [36 + k * 2, 18, 6], [32 + k * 4, 6, 4], [38 + k * 4, -2, 1.6]),
                [tufts(L([-11, -30, 4.4], [-17, -38 + k, 2.4]), 1.2, 0, 2), FUR, {v: -.04, tex: (x, y) => y < -35 ? [MASK, 0] : 0}], [tufts(L([5, -32, 4.4], [9, -41 - k, 2.4]), 1.2, 0, 2), FUR, {v: -.1, tex: (x, y) => y < -37 ? [MASK, 0] : 0}],
                [tufts(melt(6, E(-3, -25, 13, 11), L([-3, -18, 9], [-1, -12, 9])), 2.4, .1, 3), FUR, {tex: (x, y) => abs(y + 27 + x * .1) < 1.4 ? [BRASS, .1] : (x < -13 || x > 7) && y > -26 ? [MASK, 0] : hypot(x - 1, y + 20) < 2.8 + .6 * sin(x) ? INKS[1] : 0}], [O(9, -31, 2.7, 1.3), BRASS, {v: .1}]
            ])));
            const pane = once(() => { const edge = (x, y) => max(abs(x) - 44.4 - y * .03, abs(y - .6 + x * .012) - 11.6 + x * .022), gilt = hard(-47.6, -15, -30, -14.2, 0, -15, 30, -14, 47, -14.6, 48, 0, 46.8, 13.6, 20, 13.2, -10, 14.4, -47.4, 14.8, -48.4, 0); return draw(104, 36, [
                [gilt, BRASS, {tex: (x, y) => { const e = edge(x, y); if (e < 0) return e > -1.2 ? GLOVE[4] : null; return e < 1 ? -.24 : sin(x * .9 + y * .6) > .55 ? .2 : 0; }}],
                ...[[-46, -13], [46, -12.6], [-46, 13], [45.4, 12]].map(([x, y], i) => [P(x - 4, y - 2.4, x, y - 4, x + 4, y - 2, x + 3.6, y + 2.4, x, y + 4 - i % 2, x - 3.4, y + 2.8), BRASS, {v: .08 - (i & 1) * .1}]), [P(-7, -15.4, -3, -18, 1, -16.6, 5, -18, 8, -15, 0, -12.6), BRASS, {v: .1}],
                [hard(-34, -10, -26, -10, -38, 10.6, -43, 10.6, -43, 5), [GLOVE[1], GLOVE[1]], {flat: true, ...AIR, tex: (x, y) => sin(y * 1.4 + x * .3) > .93 ? null : '#a8c8d4'}], [hard(-22, -10, -20, -10, -31, 10.6, -33, 10.6), ['#34586c', '#34586c'], {flat: true, ...AIR}],
                [hard(27, -10, 41, -9.6, 41, 0, 33, 9.4, 16, 9.8), ['#24405a', '#24405a'], {flat: true, ...AIR, tex: (x, y) => (floor(x * .5) + floor(y)) % 3 ? null : '#24405a'}], stroke('#34586c', .5, [-42, -9.4], [0, -9.8], [40, -9])
            ]); });
            const grip = once(() => [1, -1].map(s => draw(20, 20, [[E(s * 2, 0, 5, 5.4), GLOVE], [L([s * -1, -3, 1.7], [s * -4.4, -3, 1.5]), GLOVE, {v: .1}], [L([s * -1, .4, 1.7], [s * -5, .4, 1.5]), GLOVE, {v: .02}], [L([s * -1, 3.8, 1.6], [s * -4.2, 3.8, 1.4]), GLOVE, {v: -.06}]])));
            const rag = once(() => [0, 1].map(k => draw(32, 26, [[P(-12, -4 + k * 3, -6, -9, 0, -6, 7, -9 + k * 2, 12, -2, 9, 5, 12, 9 - k * 2, 3, 7, -4, 10, -10, 6), PALE, {tex: (x, y) => hypot(x - 4, y - 1) < 3.4 ? INKS[k ? 0 : 2] : hypot(x + 6, y + 1) < 2 ? INKS[1] : .16 * sin(x * .7 + y * .5)}], [L([1, 6, 3.4], [2, 8, 3.8]), GLOVE, {v: .06}]])));
            const reach = (ctx, ax, ay, mx, my, bx, by) => { for (const pass of [0, 1, 2]) for (let k = 0; k <= 22; k++) { const u = k / 22, v = 1 - u, w = round((12 - 5 * u) * min(1, .5 + k * .17)), px = ax * v * v + 2 * mx * u * v + bx * u * u, py = ay * v * v + 2 * my * u * v + by * u * u; if (!pass) { box(ctx, SMOCK[7], px - w / 2 - 1, py - w / 2, w + 2, w); box(ctx, SMOCK[7], px - w / 2, py - w / 2 - 1, w, w + 2); } else if (pass === 1) box(ctx, SMOCK[4 - (k > 6 && k < 15 ? 1 : 0)], px - w / 2, py - w / 2, w, w); else box(ctx, SMOCK[2], px - w / 2, py - w / 2, max(2, round(w * .4) + (k % 5 > 2 ? 1 : 0)), w - 2); } };
            LOOKS.k3b = (ctx, b, t, calm) => {
                const s = b.care, {x, y, dying, attack: a} = b, wipe = s && s.mode === 'wipe', seen = s && s.mode === 'see';
                if (dying) { waver(ctx, back()[0], x, y, dying * 20, t, dying); return; }
                if (wipe) { const rub = calm ? 0 : round(sin(s.t * 5) * 24), hx = x + 12 + rub, hy = max(20, y - 48); put(ctx, back()[calm ? 0 : floor(s.t * 1.5) & 1], x, y + 2); reach(ctx, x + 11, y - 5, x + 26, y - 20, hx + 1, hy + 8); put(ctx, rag()[calm ? 0 : cos(s.t * 5) > 0 ? 1 : 0], hx, hy); return; }
                const nod = calm ? 0 : round(sin(t * 1.3)), side = seen ? s.spot < x ? 3 : 4 : a.state === 'fire' && floor(a.t * 1.3) & 1 ? 1 : 0, gy = y + 14 + (calm ? 0 : round(sin(t * 1.1) * 2));
                put(ctx, front()[side], x, y + (side < 2 ? 0 : nod)); reach(ctx, x - (side === 4 ? 6 : 8), y + 5, x - 30, y - 5, x - 45, gy); reach(ctx, x + (side === 4 ? 8 : 15), y + 5, x + 36, y - 6, x + 45, gy - 2); put(ctx, pane(), x, gy); put(ctx, grip()[0], x - 45, gy + 3); put(ctx, grip()[1], x + 45, gy + 1);
                if (seen) { const j = calm ? 0 : round(sin(t * 18)), ex = round(x) + (side === 3 ? 22 : -26) + j; box(ctx, DARK, ex, y - 48, 6, 15); box(ctx, '#ffe090', ex + 1, y - 47, 4, 8); box(ctx, '#ffe090', ex + 1, y - 37, 4, 3); }
                if (telling(b)) gather(ctx, x, y + 18, a.p, t, '#ffd45c', 24);
            };
            /* On the way to the stain and back again it is in its own shadow. */
            LOOKS.k3b.dim = (b, before) => { const s = b.care; return s && s.mode === 'work' ? .68 * clamp((abs(s.dx) - 3) / 8) : before(b); };
        }

        /* ---------- The Guest of Honor: a hermit crab that found the present before anybody else did, and moved in. Everyone would like to know what
           is inside. It would rather not say: it is wearing nothing but a cake roll ---------- */
        {
            own('b10');
            const TEARS = [[-22, 4, 13, 10], [20, -8, 12, 9], [-6, 19, 14, 8], [24, 17, 11, 9]], PAPER = ['#fff2c8', '#f0bc58', '#c87840', '#7c4030', '#40202c'], STRIPE = ['#d8fff4', '#58c8b8', '#28807c', '#164850', '#0c2430'], BOW = ['#ffd8e0', '#ff7898', '#c03c68', '#701c48', '#380c28'], CAKE = ['#fffaf0', '#ffe4d8', '#f0b4bc', '#b87094', '#6c3c68', '#2c1430'], CRAB = ['#ffe4c0', '#ffa878', '#e06850', '#a03c4c', '#5c2040', '#280c24'], HOLE = '#1c0a20';
            const paper = (skew, dim) => (x, y) => { const u = x * .92 + y * skew + 3 * sin(y * .09 + 1) + 100, row = floor(u / 9.4), q = u % 9.4, sx = abs((u % 18.8) - 13.6), sy = abs(((y + row * 5 + 90) % 15) - 7), star = sx + sy + min(sx, sy) * 1.6; return star < 2.6 ? PAPER[1] : [row & 1 ? STRIPE : PAPER, dim - (row & 1 ? .16 : .24) + (star < 4.6 ? -.1 : 0) + .1 * sin(x * .16 + y * .23) + (abs(x * .5 + y - 14) < 1.1 && x > -30 && x < -12 || abs(x * -.8 + y + 2) < 1 && x > 6 && x < 19 ? -.22 : 0)]; };
            const leg = (list, v, ...at) => [L(...at), list, {v, tex: (x, y) => sin(x * .9 + y * 1.4) > .86 ? -.16 : 0}];
            const under = once(() => [0, 1].map(k => draw(118, 60, [
                leg(CRAB, -.2, [26, -6, 4], [40, -9 + k * 2, 3.4], [48, 6, 2], [47 + k, 14, .8]), leg(CRAB, -.24, [16, -2, 4], [30, -1 - k * 2, 3.2], [36, 12, 2], [34, 20 - k, .8]), leg(CRAB, -.16, [-14, -2, 4], [-28, 2 + k, 3.2], [-35, 14, 2], [-32, 21, .8]),
                leg(CRAB, -.06, [4, 0, 4], [14, 7 + k * 2, 3.4], [15, 17, 2], [11, 23, .8]), leg(CRAB, 0, [-4, 0, 4], [-12, 8 - k, 3.4], [-16, 18, 2], [-13, 24 - k, .8]),
                /* the large claw, and in it a paper horn nobody has blown yet */
                stroke(PAPER[1], 1, [-49, 7 + k], [-57, 1 + k]), [E(-50, 6 + k, 3, 2.2), BOW, {v: .1}],
                leg(CRAB, .02, [-24, -8, 4], [-37, -3, 4.4], [-41, 8 + k, 4]), [tufts(P(-34, 7 + k, -39, 0 + k, -48, -3 + k, -56, 4 + k, -49, 4 + k, -45, 7 + k, -54, 9 + k, -47, 16 + k, -36, 16 + k), .5, 0, 3), CRAB, {v: .1, tex: (x, y) => hypot(x + 41, y - 10 - k) < 1.3 || hypot(x + 38, y - 6 - k) < 1 ? CRAB[0] : 0}],
                /* the small one holds its glass */
                leg(CRAB, -.1, [28, -6, 3], [42, 0 - k, 3]), [P(38, -2 - k, 46, -4 - k, 51, 0 - k, 45, 4 - k, 39, 4 - k), CRAB, {v: 0}], [hard(43, -13 - k, 53, -12 - k, 50, -3 - k, 45, -3 - k), STRIPE, {v: .2, tex: (x, y) => y > -9 - k ? BOW[1] : 0}]
            ])));
            const box3 = once(() => [0, 1, 2, 3, 4].map(torn => draw(104, 78, [
                [P(-37, 27, -10, 33, 24, 33, 40, 25, 0, 22), BOW, {v: -.5}],
                [hard(20, -18, 41, -14, 42.4, 4, 39.6, 24, 23, 31), PAPER, {tex: (x, y) => paper(-.24, -.24)(x, y)}],
                [hard(-41, -16, -10, -17.4, 22, -18, 23.6, 6, 23, 31, -8, 32.4, -36, 30, -39, 10), PAPER, {tex: (x, y) => {
                    for (let i = 0; i < torn; i++) { const [cx, cy, rx, ry] = TEARS[i], a = atan2(y - cy, x - cx), q = hypot((x - cx) / rx, (y - cy) / ry) + .13 * sin(a * 5 + i * 2) + .08 * sin(a * 11 + i); if (q < .8) { const c = hypot(x - 2, (y - 6) * 1.1); return c < 26 ? (c / 5 - atan2(y - 6, x - 2) / TAU + 3) % 1 < .3 ? CAKE[3] : CAKE[4] : HOLE; } if (q < 1) return x + y < cx + cy ? '#fffaf0' : CAKE[2]; }
                    return paper(.18, 0)(x, y); }}],
                /* the ribbon was tied in a hurry */
                [hard(-8, -17, 1, -17.6, 3, 8, 1, 32, -7, 32.4, -6, 8), BOW, {tex: (x, y) => torn > 2 && hypot((x + 6) / 14, (y - 19) / 8) < 1 ? null : abs(x + 5) < .8 ? .18 : 0}], [hard(23, 4, 42, 0, 41.6, 7, 23.4, 12), BOW, {v: -.2}], ...(torn ? [] : [[hard(-39.6, 5, -10, 9, -6, 8, -6, 14, -12, 15, -38.4, 11.6), BOW, {v: -.02}], [hard(2, 8, 23, 4.6, 23.4, 11, 2, 14), BOW, {v: -.06}]]),
                /* the lid does not sit straight any more */
                [P(-44, -26, -24, -33, 10, -35, 44, -28, 24, -25, -10, -24), STRIPE, {v: .1}], [hard(23, -30, 45, -26.6, 44.4, -13, 24, -16.4), STRIPE, {v: -.24, tex: (x, y) => floor((x - y * .2) / 4) & 1 ? -.12 : 0}],
                [hard(-45, -27, -14, -29.4, 24, -30, 25, -16, -12, -14.6, -44, -12.6), STRIPE, {v: .02, tex: (x, y) => floor((x + 90 + y * .2) / 5) % 3 === 0 ? [PAPER, -.24] : y > -17.6 ? -.16 : 0}], [hard(-9, -29.6, 1, -30, 2, -15, -8, -14.6), BOW, {v: .06}]
            ])));
            const bow = once(() => draw(70, 42, [
                [P(-2, 4, -10, 12, -18, 13, -21, 19, -12, 18, -3, 12, 1, 6), BOW, {v: -.1}], [P(2, 4, 9, 9, 12, 17, 18, 15, 16, 6, 6, 1), BOW, {v: -.16}],
                [P(-2, 2, -12, 7, -23, 3, -27, -6, -21, -13, -11, -11), BOW, {tex: (x, y) => hypot((x + 16) / 6.4, (y + 3) / 4.6) < 1 ? -.4 : sin(x * .5 + y * .9) > .8 ? -.12 : 0}], [P(3, 1, 11, -9, 21, -9, 27, 0, 24, 9, 13, 7), BOW, {v: -.08, tex: (x, y) => hypot((x - 17) / 5, (y - 1) / 4.4) < 1 ? -.36 : 0}],
                [P(-4, -5, 3, -5.4, 5, 1, 2, 6, -4, 5), BOW, {v: .14}], stroke(PAPER[3], .5, [4, 4], [15, 13]), [hard(13, 11, 24, 13, 23, 19, 12, 17), CAKE, {v: .14, tex: (x, y) => abs(y - 15 - (x - 18) * .2) < .6 && x > 15 && x < 22 ? CAKE[3] : 0}]
            ]));
            /* What is left of the box when it has been opened: 0 on the way down, 1 on the floor */
            const wrap = once(() => [0, 1].map(flat => draw(128, 90, flat ? [
                [hard(-30, 8, -56, 14, -60, 32, -46, 36, -22, 30), PAPER, {v: -.06, tex: (x, y) => abs(x * .3 + y - 12) < 1.6 ? .2 : paper(1.1, -.04)(x, y)}], [hard(30, 8, 52, 12, 60, 28, 48, 34, 24, 30), PAPER, {v: -.2, tex: paper(-.9, -.2)}], [hard(-24, 26, 25, 26, 33, 38, 4, 40, -31, 38), STRIPE, {v: -.04, tex: (x, y) => abs(x + 2) < 4 ? [BOW, 0] : floor((x + 90 + y * .4) / 6) % 3 === 0 ? PAPER[1] : 0}],
                [hard(33, -22, 56, -14, 52, 0, 30, -8), STRIPE, {v: -.14, tex: (x, y) => floor((x + y * .2 + 90) / 5) % 3 === 0 ? PAPER[2] : 0}], [P(40, -14, 42, -26, 50, -22, 47, -15, 57, -14, 55, -7, 46, -9), BOW, {v: -.02}]
            ] : [
                [hard(-34, -18, 32, -18, 34, 30, -32, 30), CAKE, {v: -.56}], [hard(-34, -18, -50, -24, -54, 20, -32, 32), PAPER, {v: -.04, tex: paper(.6, -.02)}], [hard(32, -18, 48, -25, 53, 19, 33, 31), PAPER, {v: -.2, tex: paper(-.5, -.2)}], [hard(-33, 28, 34, 28, 38, 38, -37, 38), STRIPE, {v: -.06, tex: (x, y) => floor((x + 90) / 6) % 3 === 0 ? PAPER[1] : 0}], [hard(20, -34, 47, -44, 52, -32, 24, -22), STRIPE, {v: 0}], [P(28, -36, 26, -44, 34, -42, 40, -44, 38, -36), BOW, {v: .04}]
            ])));
            /* The guest: 0 and 1 breathing, 2 with its claws before its eyes. */
            const guest = once(() => [0, 1, 2].map(k => { const shy = k === 2, up = k === 1 ? 1 : 0; return draw(112, 86, [
                leg(CRAB, -.2, [10, 20, 4], [27, 17, 3.4], [37, 27, 2], [38, 35, .8]), leg(CRAB, -.14, [2, 22, 4], [16, 25, 3.4], [22, 32, 2], [20, 39, .8]),
                /* the cake roll, sponge and cream, wound the way a snail would */
                [tufts(melt(6, E(9, 1 - up, 24, 21 + up), L([20, 16, 8], [32, 19, 5], [38, 13, 2.4])), .6, 0, 4), CAKE, {tex: (x, y) => { const c = hypot((x - 9) * .92, y - 1 + up), wind = (c / 6.6 - atan2(y - 1 + up, x - 9) / TAU + 3) % 1; return c < 21 && wind < .3 ? [CAKE, -.08] : [CAKE, -.2 + (sin(x * 1.1) * sin(y * 1.3 + x * .4) > .7 ? -.07 : 0)]; }}],
                /* icing that ran a little while the candles were being argued about */
                [P(-14, -8 - up, -11, -17 - up, -2, -23 - up, 9, -25 - up, 21, -22 - up, 30, -14 - up, 33, -5, 30, -2, 28, -9, 24, -12, 22, -5, 19, -4, 17, -13, 10, -15, 7, -8, 4, -8, 2, -15, -4, -13, -8, -5, -12, -4), BOW, {v: -.02, tex: (x, y) => sin(x * 2.3 + y) * sin(y * 1.9 - x) > .86 ? (x > 9 ? STRIPE[1] : PAPER[1]) : 0}],
                /* front of the body, legs and feelers */
                leg(CRAB, 0, [-14, 21, 4], [-20, 29, 3.4], [-27, 33, 2], [-29, 39, .8]), leg(CRAB, -.04, [-6, 23, 4], [-5, 31, 3.2], [-10, 36, 2], [-9, 41, .8]),
                [tufts(melt(6, L([-6, 14, 10], [-15, 12, 10]), L([-16, 9, 6], [-22, 11, 4])), .6, 0, 3), CRAB, {v: .04, tex: (x, y) => y > 17 ? .2 : hypot(x + 10, y - 9) < 1.5 || hypot(x + 5, y - 13) < 1.3 || hypot(x + 14, y - 5) < 1 ? CRAB[0] : 0}],
                stroke(CRAB[1], .5, [-22, 6], [-34, -4 - up], [-45, -2 + up]), stroke(CRAB[2], .5, [-20, 5], [-28, -12], [-39, -17 - up]),
                /* two stalks that never look the same way, and on one a paper hat that is much too small */
                leg(CRAB, .1, [-13, 5, 2], [-14, -5 - up, 1.8]), leg(CRAB, .14, [-20, 7, 2], [-25, -1, 1.8]), ...(shy ? [[E(-14, -6, 3, 1.8), CRAB, {v: .1}], [E(-26, -2, 2.6, 1.6), CRAB, {v: .16}]] : [[E(-14.4, -7.4 - up, 3.4, 3.8), CAKE, {v: .3}], [E(-26, -2.6, 2.9, 3.2), CAKE, {v: .3}]]),
                [hard(-18.6, -10.4 - up, -11, -21 - up, -10, -9.4 - up), STRIPE, {v: .06, tex: (x, y) => floor((y + x * .4 + 60) / 2.4) & 1 ? PAPER[1] : 0}], [E(-10.8, -21.6 - up, 1.9), BOW, {v: .2}], stroke(CRAB[5], .45, [-23, 15], [-20, 16.4], [-17, 15.4]),
                /* the claws: one waves, or both go up in front of it */
                ...(shy ? [leg(CRAB, .02, [-20, 18, 4], [-33, 14, 4], [-34, 5, 3.6]), [P(-39, 5, -40, -5, -33, -12, -24, -9, -29, -6, -22, -3, -26, 5, -33, 8), CRAB, {v: .14}], leg(CRAB, .02, [-6, 18, 3], [-4, 8, 3]), [P(-8, 7, -12, -1, -7, -7, -6, -2, -1, -4, -1, 4), CRAB, {v: .1}]]
                    : [leg(CRAB, .02, [-20, 18, 4], [-35, 21, 4.4], [-42, 13, 4]), [tufts(P(-36, 13, -38, 4 - up, -46, -4 - up * 2, -53, -1 - up, -48, 3, -46, 6, -54, 6, -51, 13, -43, 17), .5, 0, 3), CRAB, {v: .12, tex: (x, y) => hypot(x + 43, y - 8) < 1.4 || hypot(x + 41, y - 3) < 1 ? CRAB[0] : 0}], leg(CRAB, .04, [-6, 20, 3], [-14, 25, 3]), [P(-13, 22, -19, 21, -24, 25, -19, 26, -22, 30, -13, 29), CRAB, {v: .1}]])
            ]); }));
            const cloth = tile((i, j) => { const u = (i + round(2 * sin(j * .26))) % 24, v = j % 24, a = hypot(u - 12, v - 12); return a < 2.4 ? '#c87840' : u < 11 !== v < 11 ? a > 8 && a < 9.6 ? '#7c4030' : '#701c48' : (i * 7 + j * 13) % 41 === 0 ? '#28807c' : '#40202c'; });
            let hid = -9; // when it last held its claws before its eyes: not at every shot
            LOOKS.b10 = (ctx, b, t, calm) => {
                const s = b.gift, {dying} = b, jolt = calm ? 0 : round(sin(t * 5) * 1.4 * s.shake), x = b.x + jolt, y = b.y, open = s.open > 0 || dying > 0, gone = max(0, (dying - .35) / .65); if (gone) { waver(ctx, guest()[2], x, y + 1, gone * 22, t, gone); return; }
                if (!b.bare) LOOKS.b10.floor(ctx, b, calm);
                if (b.hurt > .5 && (t - hid > 2.6 || t < hid)) hid = t;
                if (open) {
                    const full = s.level ? 6 : 7.5, down = dying || s.open > .22 && s.open < full - .2 ? 1 : 0, k = dying || t - hid < .8 ? 2 : calm ? 0 : floor(t * 1.5) & 1; put(ctx, wrap()[down], x, y + 4); put(ctx, guest()[k], x, y + 1);
                    if (k < 2) { const see = clamp(((b.ship || 90) - x) / 60, -1, 1); box(ctx, '#0c2430', x - 15.4 + see * 1.6, y - 7 - k, 2, 3); box(ctx, '#0c2430', x - 27 - see, y - 2, 2, 2); }
                    for (const [i, [cx, cy]] of [[-5, -20], [3, -24], [12, -24], [20, -21], [27, -15]].entries()) { const px = x + cx, py = y + cy - (k & 1), tall = 9 + i * 5 % 4; box(ctx, '#0c2430', px - 2, py - tall, 5, tall + 1); box(ctx, i & 1 ? '#58c8b8' : '#fffaf0', px - 1, py - tall + 1, 3, tall); box(ctx, i & 1 ? '#fffaf0' : '#ff7898', px - 1, py - tall + 3 + i % 3, 3, 2); if (dying > (i + 1) * .06) { if (!calm) box(ctx, '#b87094', px + round(sin(t * 5 + i)), py - tall - 4 - floor(t * 6 + i) % 4, 2, 2); continue; } const f = calm ? 0 : floor(t * 4 + i * 1.7) & 1; box(ctx, '#f0bc58', px - 1 + f, py - tall - 4, 2, 4); box(ctx, '#fff2c8', px, py - tall - 2, 1, 2); }
                    return;
                }
                const all = [3, 3, 4, 4][s.level || 0], n = clamp(all - s.left, 0, 4), step = calm ? 0 : floor(t * 1.8) & 1; put(ctx, under()[step], x, y + 26); put(ctx, box3()[n], x, y); put(ctx, bow(), x - 2, y - 36 - step);
                /* Through the newest tear one stalk looks out to see who that was. */
                if (n) { const [cx, cy, , ry] = TEARS[n - 1], up = calm ? 1 : clamp(4 * abs(sin(t * .7 + n * 2))), ex = round(x + cx), ey = round(y + cy + (1 - up) * 5); if (up > .3) { box(ctx, CRAB[5], ex - 2, ey, 5, cy + y + ry * .7 - ey); box(ctx, CRAB[1], ex - 1, ey, 3, cy + y + ry * .7 - ey); box(ctx, CRAB[5], ex - 4, ey - 3, 8, 6); box(ctx, '#fffaf0', ex - 3, ey - 2, 6, 4); box(ctx, '#0c2430', ex - 1 + round(clamp(((b.ship || 90) - x) / 60, -1, 1) * 2), ey - 1, 2, 3); box(ctx, CRAB[2], ex - 3, ey - 3, 6, 1); } }
                if (telling(b)) gather(ctx, x, y + 26, b.attack.p, t, '#ffd257', 24);
            };
            /* It is unwrapped, and wraps itself up again, in a moment of shadow. */
            LOOKS.b10.floor = (ctx, b, calm) => ground(ctx, b, cloth, b.x, b.y + 23, calm, {half: 60, rows: 24, lip: '#380c28'}); // the cloth lies there, however far off the present is
            LOOKS.b10.dim = b => { const s = b.gift; return !s || s.open <= 0 ? 0 : .66 * max(clamp((s.open - (s.level ? 5.3 : 6.8)) * 3), clamp((.35 - s.open) * 5)); };
        }

        /* ---------- The House Next Door: it has leaned over the fence for so long that it stays that way. Its roof is its hat, and it lifts it to
           whoever answers nicely. Somebody in the left window owns opera glasses ---------- */
        {
            own('neighbor');
            const WALL = ['#ffe8e0', '#f8b8b0', '#d07c90', '#884c74', '#482850', '#281438'], ROOF = ['#c8a8f0', '#8c64c0', '#5c3c90', '#38225c', '#1c1034'], DOOR = ['#c8fff0', '#58c8a8', '#28887c', '#184c54', '#0c2838'], TRIM = ['#ffffff', '#fff4ec', '#d8c0d4', '#9478a0', '#4c3860'], WARM = ['#fff8d8', '#ffe08c', '#f0a850', '#a05c40', '#543038'], BUSH = ['#c8f0a0', '#78c068', '#38805c', '#1c4840', '#102830'], INSIDE = '#2c1c40', PETAL = '#ff9ab8', CLOTH = ['#ffd0dc', '#f07c98', '#b04470', '#6c2454', '#341030'];
            /* Boards that sag, no two of them alike, and here and there the plaster shows. */
            const boards = (x, y) => { const v = y + 2.2 * sin(x * .05 + 1) + .5 * sin(x * .3) + 100, row = floor(v / 6.2), seam = (x + 100 + row * 17) % 41; return v % 6.2 < 1 + (row % 3 === 0 ? .5 : 0) ? -.24 : seam < 1 ? -.2 : sin(row * 4.7) * .06 + (sin(x * .25 + row * 2) * sin(x * .11 - row) > .72 ? -.1 : 0); };
            const body = once(() => draw(116, 92, [
                [P(22, 34, 36, 36, 43, 20, 41, -12, 26, -14), WALL, {v: -.32, tex: boards}], [P(-37, 36, -39, 14, -45, -4, -46, -20, 0, -22, 31, -20, 29, 4, 31, 22, 30, 37, 0, 39), WALL, {tex: (x, y) => hypot((x - 13) / 7, (y + 8) / 4) + .2 * sin(x * 2 + y) < 1 ? [TRIM, -.1 + (floor(y) % 3 === 0 && floor(x * .4 + y) % 2 ? -.2 : 0)] : boards(x, y)}],
                /* corner posts and the beam the roof sits on, bent like everything else */
                [L([-43, -18, 2.2], [-42, -2, 2], [-36, 16, 2], [-35, 36, 2.4]), TRIM, {v: -.06}], [L([31, -18, 2], [29, 4, 1.8], [31, 36, 2.2]), TRIM, {v: -.16}], [L([-46, -17, 2], [-8, -16.4, 2.2], [32, -18, 2]), TRIM, {v: -.12}],
                /* ivy that has been up there longer than the paint */
                [tufts(melt(4, L([37, 38, 5], [39, 18, 4], [34, 2, 3], [37, -9, 1.6]), L([39, 16, 3], [31, 12, 1.6])), 3, .4, 2), BUSH, {v: -.04, tex: (x, y) => hypot(x - 36, y - 9) < 1.4 || hypot(x - 40, y - 24) < 1.6 ? PETAL : sin(x * 1.3 + y) > .7 ? -.18 : 0}],
                [P(-18, 34, 17, 34, 20, 39, 0, 41, -22, 39), TRIM, {v: -.2, tex: (x, y) => abs(y - 37 - x * .02) < .6 ? -.3 : 0}]
            ]));
            /* The hat: 0 as it is worn, 1 lifted */
            const roof = once(() => [0, 1].map(up => draw(132, 72, [
                /* the chimney goes with it */
                [P(27, 10, 27, -4, 31, -15, 41, -14, 38, -4, 41, 12), WALL, {v: -.14, tex: (x, y) => { const row = floor((y + 60 + x * .1) / 4.2); return (y + 60 + x * .1) % 4.2 < 1 || (x + 60 + row * 4) % 7.6 < 1 ? -.28 : sin(row * 5 + floor((x + row * 4) / 7.6) * 3) * .1; }}], [P(28, -13, 29, -18, 43, -17, 43, -12, 35, -11), ROOF, {v: .1}],
                [melt(3, P(-58, 17, -46, 11, -33, 1, -17, -9, -3, -14, 8, -14, 11, -9, 20, -1, 33, 7, 53, 13, 50, 18, 26, 15, -4, 17, -34, 16), L([3, -11, 4], [12, -17, 3], [20, -16, 2], [23, -12, 1])), ROOF, {tex: (x, y) => { const arch = y + x * x * .004 + 100 + sin(x * .2) * .8, row = floor(arch / 5.4), q = (x + 200 + row * 5.3 + 2 * sin(row * 9 + floor(x / 9))) % 8.2, in5 = arch % 5.4; return in5 > 4.2 - abs(q - 4) * .35 || q < .9 && in5 > 1.6 ? -.26 : (sin(row * 7 + floor((x + row * 5.3) / 8.2) * 5) > .8 ? [CLOTH, -.12] : .1 * sin(row * 3 + floor((x + 200 + row * 5.3) / 8.2) * 2)); }}],
                [L([-59, 16, 1.8], [-34, 17.6, 2], [-2, 18.4, 2.2], [28, 17, 2], [52, 17, 1.6]), TRIM, {v: -.04, tex: (x, y) => floor(x * .3) % 4 === 0 ? -.2 : 0}],
                /* a small window under the ridge: the light is on, whoever is up there */
                [E(-9, 2, 6, 6.6, .1), TRIM, {v: 0}], [E(-9, 2.4, 4, 4.6, .1), WARM, {v: .1, tex: (x, y) => abs(x + 9) < .6 || abs(y - 2) < .6 ? TRIM[3] : up && y > 3 && abs(x + 7) < 2.4 ? INSIDE : 0}],
                /* a feather, as on every good hat */
                [tufts(L([33, 10, 1.4], [44, 2, 3], [54, -10, 2.4], [58, -20 + up * 2, .8]), 1.4, .9, 2), BUSH, {v: .1}], stroke(BUSH[3], .4, [33, 11], [45, 2], [56, -15]), [E(33, 11, 3), WARM, {v: .1}]
            ])));
            /* Left window: 0 curtains nearly drawn, 1 wide open, 2 shutters closed */
            const bay = once(() => [0, 1, 2].map(k => draw(44, 44, [
                [P(-14, -15, 0, -17, 14, -15, 16, -11, -16, -11), ROOF, {v: .04}], [hard(-13.6, -11, 13, -11.4, 14, 10, -13, 10.6), TRIM, {v: -.02}], [hard(-11, -8.6, 11, -9, 11.4, 8, -10.6, 8.4), [INSIDE, INSIDE], {flat: true, tex: (x, y) => k === 1 ? y < -3 ? WARM[2] : hypot(x + 3, y - 4) < 4 || abs(x + 3) < 1 ? WARM[3] : WARM[1] : x > -2 && x < 5 ? WARM[3] : 0}],
                ...(k === 2 ? [[hard(-12, -9.6, -.6, -9.8, -.4, 9, -11.6, 9), DOOR, {v: -.1, tex: (x, y) => floor(y + 40) % 3 === 0 ? -.3 : 0}], [hard(.4, -9.8, 12, -10, 12.2, 8.8, .4, 9), DOOR, {v: -.2, tex: (x, y) => floor(y + 40 + x * .05) % 3 === 0 ? -.3 : 0}]] : [
                    [k ? P(-11, -9, -6, -9, -7, 0, -9.6, 8, -11, 8) : P(-11, -9, 0, -9, -1.6, -1, -4.4, 8, -11, 8), CLOTH, {tex: (x, y) => .24 * sin(x * 1.5 + y * .12)}], [k ? P(11, -9, 6, -9, 7, 0, 9, 8, 11, 8) : P(11, -9, 2, -9, 4, -1, 5.6, 8, 11, 8), CLOTH, {v: -.1, tex: (x, y) => .24 * sin(x * 1.5 - y * .12)}],
                    /* the opera glasses, on their stick */
                    ...(k ? [] : [[L([5, 6, 1.1], [3, 1, 1]), WARM, {v: .04}], [L([4, 0, 2.6], [-3, 1.6, 2.4]), WARM, {v: .04}], [L([4, -3.6, 2.4], [-2.6, -3, 2.2]), WARM, {v: .1}], dot(-4.4, 1.8, 1.4, DOOR[0]), dot(-4, -3, 1.3, DOOR[1])])]),
                [hard(-15.6, 10, 15.6, 9.4, 14, 15.4, -14, 16), WARM, {v: -.2, tex: x => floor(x * .4) % 3 ? 0 : -.14}], [tufts(L([-12, 9, 2.6], [0, 8.6, 3.2], [12, 8.6, 2.4]), 2.4, 0, 2), BUSH, {tex: (x, y) => [[-10, 7], [-4, 6.4], [2, 8], [7, 6], [12, 8]].some(([a, b]) => hypot(x - a, y - b) < 1.6) ? PETAL : 0}]
            ])));
            /* Right window, tall and narrow: a teapot on the sill, the blind half down */
            const sash = once(() => [0, 1, 2].map(k => draw(34, 48, [
                [hard(-9.4, -17, 8, -18, 9.6, 13, -8, 13.6), TRIM, {v: -.12}], [hard(-7, -14.6, 6, -15, 7.4, 11, -5.8, 11.4), [INSIDE, INSIDE], {flat: true, tex: (x, y) => k === 1 ? WARM[y < 2 ? 1 : 2] : y > -2 && x < 1 ? WARM[3] : 0}],
                ...(k === 2 ? [[hard(-7, -14.6, 6, -15, 7.6, 11, -6, 11.4), CLOTH, {v: -.16, tex: (x, y) => floor(y + 40) % 4 === 0 ? -.2 : 0}]] : [[hard(-7, -14.6, 6, -15, 6.4, k ? -11 : -3, -6.6, k ? -10.6 : -2), CLOTH, {v: -.02, tex: (x, y) => floor(y + 40) % 3 === 0 ? -.16 : 0}], stroke(TRIM[1], .4, [1, k ? -10.6 : -2.4], [1.6, k ? -6 : 3]), dot(1.6, k ? -5 : 4, 1, WARM[1]),
                    [melt(2, E(0, 8, 4, 3.4), L([3, 8, 1.2], [6.6, 5, .8])), DOOR, {v: .1}], [O(-4, 8, 2, 1.3), DOOR, {}], dot(0, 4, 1, DOOR[0])]),
                stroke(TRIM[2], .5, [-6.6, -1], [7, -1.6]), [hard(-10.6, 12, 11, 11, 11.6, 14.6, -10, 15.6), TRIM, {v: 0}]
            ])));
            const door = once(() => draw(35, 40, [[P(-15, 17, -15, -4, -11, -15, 0, -18, 11, -15.6, 15, -5, 15, 17, 0, 17.6), TRIM, {v: .04}], [P(-12.6, 17, -12.6, -4, -9, -12.6, 0, -15.2, 9, -13, 12.6, -4, 12.6, 17, 0, 17), DOOR, {v: .02, tex: (x, y) => { const q = floor((x + 40) / 5.2); return (x + 40) % 5.2 < 1 ? -.24 : y > 11 && y < 12.4 || y > -8.4 && y < -7 ? -.16 : sin(q * 5 + y * .3) * .06; }}], [P(2, -11, 6, -9, 6.4, -4, 2, -3, -1, -5, -1.6, -9), WARM, {v: .1, tex: (x, y) => abs(x - 2.4) < .6 || abs(y + 7) < .6 ? DOOR[3] : 0}], [E(9, 4, 1.7), WARM, {v: .2}]]));
            /* Behind the door stands the same house, smaller, with its hat off. */
            const hall = once(() => [0, 1].map(k => draw(34, 40, [
                [P(-13, 17, -13, -4, -9, -13, 0, -15.6, 9, -13.4, 13, -4, 13, 17), WARM, {flat: true, v: .1, tex: (x, y) => .3 - hypot(x, y - 3) / 40 - (y > 12 ? .3 : 0)}], [P(-7, 14, -9, 4, -9.6, -1, 6, -2, 7, 6, 7.6, 14), WALL, {v: .04, tex: (x, y) => floor(y + x * .1) % 3 === 0 ? -.16 : 0}],
                [P(-13, 0 - k * 2, -7, -6 - k * 2, 0, -11 - k * 2, 6, -13 - k * 2, 4, -8 - k * 2, 11, -1 - k * 2, 0, 1 - k * 2), ROOF, {v: .1}], [hard(-2, 14, -2, 7, 2.4, 6.6, 3, 14), DOOR, {v: .1}], [B(-5.4, 6, 3, 4), WARM, {v: .3}], [L([-9, 6, 1], [-12, 1, 1], [-11, -3 - k * 2, 1]), TRIM, {v: .1}]
            ])));
            const glove = once(() => [draw(24, 24, [[melt(2, E(0, 1, 4.6, 4), L([2, -2, 1.8], [5, -6, 1.5]), L([-1, -2, 1.8], [-1, -7, 1.5]), L([-4, 0, 1.6], [-7, -3, 1.4])), TRIM, {v: .12}], [L([-3, 5, 2], [3, 5, 2]), CLOTH, {v: .1}]]), draw(24, 24, [[melt(2, E(0, 0, 4.8, 4.2), L([-4, -2, 1.7], [-5, 3, 1.5])), TRIM, {v: .1}], stroke(TRIM[3], .4, [0, 0], [3, 1]), stroke(TRIM[3], .4, [0, -2], [3, -1.6]), [L([-3, -5, 2], [3, -5, 2]), CLOTH, {v: .1}]])]);
            const can = once(() => [0, 1].map(tip => draw(40, 32, [[O(8, -3, 6, 4.4), DOOR, {v: -.1}], [L([-3, 5 + tip * 2, 1.6], [-10, 1 + tip * 5, 1.4], [-14, -4 + tip * 9, 1.4]), DOOR, {v: .02}], [E(-15, -5 + tip * 10, 2.2, 3, .5), DOOR, {v: .14}], [hard(-5, -5, 7, -6 + tip, 9, 9, -4, 9.6), DOOR, {tex: (x, y) => abs(y - 1) < 1.2 ? .22 : hypot(x - 2, y - 5) < 1.6 ? PETAL : 0}]])));
            const nozzle = once(() => draw(26, 22, [[L([-8, 6, 1.6], [-2, 5, 1.8], [2, 1, 1.8]), BUSH, {v: .1}], [L([2, 1, 2.2], [8, 4, 2.8]), WARM, {v: .1}]]));
            const bush = once(() => [0, 1].map(k => draw(44, 34, [[tufts(k ? melt(5, E(-3, 5, 11, 8), E(7, 1, 8, 8)) : melt(5, E(-6, 1, 9, 9), E(6, 6, 11, 7), E(1, -3, 5, 5)), 3.2, .2, 3), BUSH, {tex: (x, y) => [[-8, -2], [-2, 5], [6, 2], [11, 7], [3, -4]].some(([a, b], i) => i % 2 !== k && hypot(x - a, y - b) < 1.8) ? PETAL : sin(x * .9) * sin(y * 1.1 + x * .3) > .55 ? -.16 : 0}]])));
            const lawn = tile((i, j) => { const n = sin(i * .55 + 2 * sin(j * .21)) * sin(j * .43 + i * .09), d = (i * 31 + j * 17) % 97; return d === 0 ? '#ff9ab8' : d === 48 ? '#ffe08c' : hypot((i % 48) - 24, (j % 32) - 12) < 7 + sin(i) ? (i + j) % 11 ? '#4c3860' : '#9478a0' : n > .5 ? '#38805c' : n < -.55 ? '#102830' : '#1c4840'; });
            LOOKS.neighbor = (ctx, b, t, calm) => {
                // The roof and shutters show the sulk. A rapid shake of all the siding flashes under a full volley.
                const s = b.manners, {dying, attack: a} = b, x = b.x, y = b.y, open = s.open > 0, glad = open || s.glad > 0, hop = calm ? 0 : round(abs(sin(t * 3)) * (glad ? 2 : 0)), sulk = s.lid > .5;
                ground(ctx, b, lawn, b.x, y + 29, calm, {half: 64, rows: 22, lip: '#102830'});
                if (dying) { waver(ctx, body(), x, y, dying * 16, t, dying * .7); waver(ctx, roof()[1], x, y - 34 - dying * 14, dying * 12, t + 1, dying * .7); return; }
                const lift = glad ? 7 + (calm ? 0 : round(1.5 * sin(t * 3))) : 0, ry = y - 34 - hop - lift + (sulk ? 3 : 0), water = a.id === 'sprinkler' && a.state === 'fire', side = floor(a.t / 1.15) & 1, sway = calm ? 0 : sin(t * 1.7);
                /* the hose lies in the grass, the other pipe carries the can */
                cord(ctx, BUSH[1], 2, x - 34, y + 38, x - 53, y + 33, 5, BUSH[4]);
                put(ctx, body(), x, y); const wide = a.id === 'drapes' && a.state === 'fire' || open ? 1 : sulk ? 2 : 0; put(ctx, bay()[wide], x - 27, y + 10); put(ctx, sash()[wide], x + 23, y + 8);
                const w = smooth(s.wide), dx = round(x) - 1, dy = round(y + 20); if (w > .1) { put(ctx, hall()[b.hurt > .5 || !calm && floor(t * 1.3) & 1 ? 1 : 0], dx, dy); const slim = max(6, round(37 * (1 - w * .8))); const leaf = door(); ctx.drawImage(sized(leaf, round(slim * leaf.width / 37), leaf.height), dx - 17 - round(w * 6), dy - 20); }
                else { const talk = !calm && floor(t * 3) % 3 === 0 && s.sulk <= 0 ? 1 : 0; put(ctx, door(), dx, dy); box(ctx, DOOR[4], dx - 8, dy + 3 - talk, 11, 4 + talk * 2); box(ctx, WARM[1], dx - 7, dy + 4 - talk, 9, 1); box(ctx, WARM[2], dx - 7, dy + 5 - talk, 9, 1); }
                put(ctx, roof()[glad ? 1 : 0], x - 4, ry);
                /* left pipe: lifts the hat, or sprays the garden; right pipe: elbow on the fence, or waters */
                const lx = glad ? x - 57 : x - 47, ly = glad ? ry + 20 : y + 29 + sway; cord(ctx, TRIM[2], 3, x - 41, y - 6, x - 55, y + 8, -2, TRIM[4]); cord(ctx, TRIM[2], 3, x - 55, y + 8, lx, ly, 0, TRIM[4]); put(ctx, glove()[glad ? 0 : 1], lx, ly); if (!glad) put(ctx, nozzle(), lx + 2, ly + 4 + (water && !side ? 1 : 0));
                const rx = x + 48, ryy = y + 25 - sway; cord(ctx, TRIM[2], 3, x + 39, y - 8, x + 55, y + 6, -2, TRIM[4]); cord(ctx, TRIM[2], 3, x + 55, y + 6, rx + 3, ryy - 5, 0, TRIM[4]); put(ctx, can()[water && side ? 1 : 0], rx - 5, ryy + 4); put(ctx, glove()[1], rx + 3, ryy - 1);
                for (const k of [0, 1]) put(ctx, bush()[k], x + (k ? 33 : -35), y + 37 + (calm ? 0 : round(sin(t * 1.4 + k * 3))));
                /* The pickets stay where they are and the house slides along behind them: posts that move with it would flicker. */
                const stand = round(x / 10) * 10, foot = round(y); box(ctx, TRIM[4], stand - 47, foot + 40, 33, 3); box(ctx, TRIM[4], stand + 15, foot + 41, 33, 3); for (let i = -4; i <= 4; i++) if (abs(i) > 1) { const px = stand + i * 10 + (i * 7 % 3 - 1), tall = [11, 13, 12, 10, 13][(i + 4) % 5], lean = i === 3 ? 1 : i === -2 ? -1 : 0, top = foot + 47 - tall; for (let r = 0; r < tall; r++) { const off = r < tall / 2 ? lean : 0, half = r === 0 ? 1 : r === 1 ? 2 : 3; box(ctx, TRIM[4], px - half - 1 + off, top + r, half * 2 + 1, 1); if (r) { box(ctx, r > tall - 3 ? BUSH[2] : TRIM[1], px - half + off, top + r, half * 2 - 1, 1); if (half > 2 && r < tall - 2) box(ctx, TRIM[2], px + 1 + off, top + r, 1, 1); } } }
                if (!calm && glad) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1, q = 2 + round(k * 3), sx = round(x + 34 + sin(k * 6 + i) * 3), sy = round(ry - 21 - k * 14); ctx.fillStyle = i & 1 ? TRIM[1] : TRIM[2]; ctx.fillRect(sx - q, sy - q + 1, q * 2, q * 2 - 2); ctx.fillRect(sx - q + 1, sy - q, q * 2 - 2, q * 2); }
                if (telling(b) && !a.shows) gather(ctx, a.id === 'sprinkler' ? x - 46 : x, y + 30, a.p, t, '#c8ffd8', 22);
            };
        }

        return LOOKS;
    };
});

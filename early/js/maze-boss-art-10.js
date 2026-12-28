/* What the last boss wears before it stops pretending, for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, PI, round, max} = Math, TAU = PI * 2, low = list => list.map(([x, y]) => [x, max(1, y)]);
    const wears = {wood: 'wine', panel: 'plum', roof: 'navy', post: 'bone', brass: 'gold', glow: 'light', mail: 'snow', ivy: 'green', bloom: 'rose', boot: 'wood', sock: 'cream', dark: 'ink', mat: 'rust', red: 'red', iron: 'steel'}, second = {wood: 'teal', panel: 'navy', roof: 'rust', brass: 'steel', bloom: 'lemon', boot: 'plum', mat: 'green'};
    const boot = (t, x, y, base = 0) => { t.box(x + 3, y - 5, 6, 3, 'sock', 4 + (base < 0 ? -2 : 0)); t.add([[x + 3, y - 3], [x + 9, y - 3], [x + 9, y + 3], [x, y + 3], [x - 1, y], [x + 2, y - 1]], 'boot', {r: 2.4, base, drop: 0}); t.box(x - 1, y + 3, 10, 1, 'dark', 1); };
    const slab = (t, list, base = 0) => t.add(list, 'wood', {r: 3, straight: true, swell: .7, base, drop: 1, tone: (x, v) => grain(x, v >> 3, 4) > .8 ? -.1 : 0});

    /* A front door that has come out to see who it was. */
    cast('door1', {
        w: 46, h: 43, foot: [25, 27], wears, second,
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 1 : 0), k = round(s * 2), sag = hurt ? 2 : 0;
            boot(t, 28 - k, 38, -.14); boot(t, 17 + k, 38, .04);
            t.add([[34, 12 + y], [39, 14 + y], [39, 34 + b], [34, 36 + b]], 'panel', {r: 2, straight: true, base: -.2, drop: 0});
            t.add([[14, 12 + y], [35, 11 + y], [35, 36 + b], [14, 36 + b]], 'post', {r: 2, straight: true, base: -.04, drop: 0});
            if (act) { // ajar: coats, letters, and a light left on
                t.box(17, 15 + y, 16, 20, 'dark', 0); t.box(24, 15 + y, 8, 20, 'glow', 2); t.box(26, 15 + y, 5, 20, 'glow', 4); t.add([[25, 18 + y], [30, 18 + y], [31, 30 + y], [24, 30 + y]], 'mat', {r: 2, drop: 0}); for (const [x, v] of [[18, 29], [21, 31], [19, 33], [25, 32]]) t.box(x, v + b, 4, 2, 'mail', 5);
                slab(t, [[8, 17 + y], [19, 14 + y], [19, 36 + b], [8, 39 + b]], .04); t.box(10, 27 + y, 6, 2, 'brass', 4); t.box(8, 24 + y, 2, 4, 'brass', 5);
            } else {
                slab(t, [[17, 14 + y], [33, 14 + y], [33, 36 + b], [17, 36 + b]]); for (const [x, v, w, h] of [[19, 28, 5, 6], [26, 28, 5, 6]]) { t.box(x, v + b, w, h, 'panel', 2); t.box(x + 1, v + 1 + b, w - 1, h - 1, 'wood', 4); }
                /* One fan of glass, a ring to knock with, a slot with too much in it. */
                t.add([[18, 21 + y], [20, 17 + y], [25, 15 + y], [30, 17 + y], [32, 21 + y]], 'glow', {r: 2, swell: .4, base: hurt ? -.35 : -.02, drop: 1}); t.line([[25, 16 + y], [25, 20 + y]], 'panel', 1, {bent: false}); t.line([[21, 17 + y], [23, 20 + y]], 'panel', 1, {bent: false}); t.line([[29, 17 + y], [27, 20 + y]], 'panel', 1, {bent: false});
                t.add([[18, 24 + y], [31, 24 + y], [31, 27 + y], [18, 27 + y]], 'brass', {r: 2, straight: true, drop: 1}); t.box(20, 25 + y, 10, 1, 'dark', 0); t.add([[17, 25 + y], [23, 25 + y], [22, 30 + y], [16, 29 + y]], 'mail', {r: 2, straight: true, drop: 1}); t.box(17, 27 + y, 2, 1, 'red', 3); t.box(30, 28 + y, 3, 4, 'brass', 4);
            }
            /* The little roof it keeps on, like a hat indoors. */
            t.add(low([[9, 11 + y + sag], [24, 2 + y + sag], [41, 10 + y], [41, 14 + y], [24, 8 + y + sag], [10, 15 + y + sag]]), 'roof', {r: 2.6, straight: true, base: .04, drop: 2, tone: x => x % 5 === 0 ? -.2 : 0}); t.add(low([[19, 9 + y + sag], [24, 5 + y + sag], [31, 9 + y], [25, 12 + y]]), 'panel', {r: 2, base: -.06, drop: 0}); t.box(23, 7 + y + sag, 3, 3, 'brass', 4); t.add(low([[21, 3 + y + sag], [24, 0 + y], [27, 3 + y + sag]]), 'brass', {r: 2, drop: 0});
            t.line([[39, 13 + y], [41, 20 + y], [38, 26 + y], [41, 32 + b]], 'ivy', 3); for (const [x, v] of [[40, 15], [42, 19], [39, 22], [37, 26], [40, 29], [42, 32]]) t.box(x, v + y, 3, 2, 'ivy', v % 3 ? 4 : 2); t.box(41, 23 + y, 2, 2, 'bloom', 4); t.box(38, 30 + y, 2, 2, 'bloom', 4);
            /* The lamp goes first, to see. */
            const h = hurt ? 3 : act ? -2 : 0; t.line(low([[13, 12 + y + sag], [6, 9 + y + h], [5, 14 + y + h]]), 'iron', 2, {thick: 1}); t.add([[2, 14 + y + h], [8, 14 + y + h], [10, 17 + y + h], [0, 17 + y + h]], 'iron', {r: 2, straight: true, base: -.14, drop: 0}); t.add([[1, 17 + y + h], [9, 17 + y + h], [8, 24 + y + h], [2, 24 + y + h]], 'glow', {r: 2.4, base: hurt ? -.34 : 0, drop: 0}); t.box(5, 18 + y + h, 1, 6, 'iron', 2); t.box(3, 24 + y + h, 5, 1, 'iron', 2);
        }
    });

    /* Put together again by somebody who had only heard of doors: the roof is the boat it rows in, the boots are the hat. */
    cast('door2', {
        w: 47, h: 43, foot: [24, 27], wears, second,
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), k = round(s * 2), a = act ? -3 : 0;
            for (const [x, f, base] of [[33, 35 - k, 2], [15, 13 + k, 4]]) { t.line([[x, 32], [f, 40]], 'brass', base, {bent: false, thick: 2}); t.box(f - 3, 40, 7, 2, 'iron', base); }
            t.add([[12, 13 + y], [32, 8 + y], [37, 30 + b], [17, 35 + b]], 'post', {r: 2, straight: true, base: -.06, drop: 0}); slab(t, [[15, 14 + y], [30, 11 + y], [34, 29 + b], [19, 33 + b]]);
            /* The glass is at the bottom, the slot stands upright, and two handles do not agree. */
            t.add([[20, 26 + y], [32, 23 + y], [32, 27 + b], [27, 31 + b], [22, 31 + b]], 'glow', {r: 2, swell: .4, base: hurt ? -.35 : -.04, drop: 1}); t.line([[26, 25 + y], [27, 30 + b]], 'panel', 1, {bent: false}); t.line([[21, 28 + y], [32, 25 + y]], 'panel', 1, {bent: false});
            t.add([[17, 14 + y], [21, 13 + y], [23, 24 + y], [19, 25 + y]], 'brass', {r: 2, straight: true, drop: 1}); t.line([[19, 15 + y], [21, 23 + y]], 'dark', 0, {bent: false}); t.add([[8 + a, 16 + y], [19, 15 + y], [20, 20 + y], [9 + a, 22 + y]], 'mail', {r: 2, straight: true, drop: 1}); t.box(10 + a, 18 + y, 3, 2, 'red', 3);
            t.box(26, 14 + y, 5, 7, 'panel', 2); t.box(27, 15 + y, 4, 6, 'wood', 4); t.box(29, 20 + y, 4, 3, 'brass', 4);
            /* The roof, the wrong way up. */
            t.add([[4, 28 + b], [8, 27 + b], [24, 34 + b], [40, 27 + b], [44, 28 + b], [40, 34 + b], [24, 40 + b], [8, 34 + b]], 'roof', {r: 3, straight: true, base: .02, drop: 2, tone: x => x % 5 === 0 ? -.2 : 0}); t.box(22, 38 + b, 4, 3, 'brass', 4);
            /* Boots above, soles to the sky, the socks still in them. */
            for (const [x, d, base] of [[25, -k, -.1], [13, k, .06]]) { const v = max(0, y + (d > 0 ? 1 : 0)); t.add([[x + 3, 6 + v], [x + 8, 6 + v], [x + 9, 13 + y], [x + 3, 14 + y]], 'sock', {r: 2, base, drop: 0, tone: (q, w) => w % 3 === 0 ? -.16 : 0}); t.add([[x - 2, 3 + v], [x, 1 + v], [x + 9, 1 + v], [x + 9, 8 + v], [x + 3, 8 + v], [x + 2, 5 + v]], 'boot', {r: 2.4, base, drop: 1}); t.box(x - 2, v, 11, 1, 'dark', 2); }
            /* An arm that was a railing, and the lamp held by its foot. */
            t.line([[34, 15 + y], [41, 18 + y], [42, 11 + y + a]], 'iron', 3, {thick: 2}); t.add(low([[39, 3 + y + a], [46, 4 + y + a], [45, 11 + y + a], [40, 11 + y + a]]), 'glow', {r: 2.4, base: hurt ? -.34 : 0, drop: 0}); t.box(39, 11 + y + a, 7, 2, 'iron', 2); t.box(42, max(1, 4 + y + a), 1, 7, 'iron', 2);
            t.line([[15, 20 + y], [6, 25 + y], [3, 21 + y + a]], 'iron', 4, {thick: 2}); t.add([[0, 16 + y + a], [7, 16 + y + a], [7, 21 + y + a], [1, 22 + y + a]], 'brass', {r: 2, base: .04, drop: 1}); t.box(3, 18 + y + a, 2, 2, 'dark', 1);
        }
    });

    /* What is left of it: a splintered half, a crutch out of the railing, and still the number of the house. */
    cast('door3', {
        w: 44, h: 43, foot: [23, 27], wears, second,
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), k = round(s * 2), a = act ? -4 : 0;
            boot(t, 21 + k, 38, .04); t.line([[34, 20 + y], [36 - k, 41]], 'iron', 2, {bent: false, thick: 2}); t.line([[30, 21 + y], [38, 19 + y]], 'iron', 4, {bent: false, thick: 2});
            t.line([[28, 32], [27 + k, 36]], 'sock', 3, {bent: false, thick: 3});
            /* Boards that end where they broke. */
            slab(t, low([[13, 17 + y], [16, 5 + y], [18, 11 + y], [21, 2 + y], [23, 9 + y], [22, 34 + b], [18, 30 + b], [16, 37 + b], [14, 30 + b]]), .06); slab(t, low([[22, 9 + y], [26, 5 + y], [28, 13 + y], [31, 8 + y], [34, 17 + y], [33, 32 + b], [30, 28 + b], [28, 36 + b], [25, 31 + b], [22, 35 + b]]), -.06); t.line([[22, 9 + y], [23, 20 + y], [22, 34 + b]], 'dark', 0);
            t.add([[21, 17 + y], [29, 14 + y], [33, 18 + y], [32, 21 + y], [22, 22 + y]], 'glow', {r: 2, swell: .4, base: hurt ? -.4 : -.14, drop: 1}); t.line([[24, 15 + y], [27, 21 + y]], 'dark', 1, {bent: false}); t.line([[26, 18 + y], [32, 17 + y]], 'dark', 1, {bent: false});
            t.add([[15, 24 + y], [21, 23 + y], [21, 30 + y], [16, 31 + y]], 'post', {r: 2, straight: true, drop: 1}); t.line([[17, 25 + y], [19, 25 + y], [18, 29 + y]], 'roof', 2, {bent: false}); // number 7
            for (const v of [13, 27]) { t.box(31, v + y, 6, 2, 'brass', 4); t.box(36, v + y + 1, 2, 4, 'brass', 2); } t.line([[12, 14 + y], [17, 12 + y], [23, 13 + y], [33, 11 + y]], 'mail', 4, {thick: 2}); // tied with string
            t.add([[25, 24 + y], [32, 25 + y], [31, 28 + y], [25, 27 + y]], 'brass', {r: 2, drop: 1}); t.box(26, 25 + y, 5, 1, 'dark', 0);
            /* It still holds the mat out: welcome. */
            t.line([[15, 20 + y], [9, 24 + y], [8, 20 + y + a]], 'iron', 4, {thick: 2}); t.add([[1, 16 + y + a], [12, 14 + y + a], [13, 22 + y + a], [2, 25 + y + a]], 'mat', {r: 2, straight: true, drop: 1, tone: (x, v) => (x + v) % 3 === 0 ? -.14 : 0}); t.line([[3, 20 + y + a], [11, 18 + y + a]], 'sock', 4, {bent: false}); for (let x = 2; x < 13; x += 2) t.box(x, 24 + y + a - (x >> 2), 1, 2, 'sock', 3);
        }
    });

    /* The lamp, on its own two feet at last. It never wanted to see any of this. */
    cast('lamp', {
        w: 34, h: 40, foot: [17, 25], wears, second,
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), g = hurt ? -.34 : act ? .1 : -.02;
            boot(t, 17 - k, 35, -.12); boot(t, 9 + k, 35, .04); t.line([[17, 28 + y], [16, 32]], 'iron', 2, {thick: 3});
            /* Wings of a moth that has stayed. */
            t.add(low([[20, 13 + y], [26, 5 + y - (act ? 2 : 0)], [32, 6 + y], [32, 14 + y], [28, 19 + y], [31, 25 + y], [26, 27 + y], [21, 22 + y]]), 'post', {r: 3, swell: 1, base: -.04, drop: 0, tone: (x, v) => (x + v) % 7 === 0 ? -.16 : 0}); t.box(27, 10 + y, 3, 3, 'mat', 3); t.box(27, 21 + y, 2, 2, 'mat', 3);
            t.add([[5, 13 + y], [23, 12 + y], [21, 27 + y], [8, 28 + y]], 'glow', {r: 5, straight: true, base: g, drop: 1}); t.add([[11, 18 + y], [14, 15 + y], [17, 18 + y], [16, 24 + y], [12, 24 + y]], 'mail', {r: 2, base: hurt ? -.3 : .1, drop: 0, line: false}); t.line([[10, 13 + y], [11, 27 + y]], 'iron', 2, {bent: false}); t.line([[18, 13 + y], [18, 27 + y]], 'iron', 1, {bent: false}); t.box(6, 27 + y, 17, 2, 'iron', 3);
            t.add(low([[1, 13 + y], [8, 6 + y], [14, 3 + y], [20, 5 + y], [27, 12 + y], [14, 15 + y]]), 'iron', {r: 4, straight: true, base: -.08, drop: 2}); t.add(low([[11, 5 + y], [12, 1 + y], [16, 0 + y], [17, 5 + y]]), 'brass', {r: 2, drop: 0}); t.box(3, 13 + y, 23, 1, 'brass', 4); t.line([[20, 6 + y], [24, 3 + y], [23, 1 + y]].map(([x, v]) => [x, max(1, v)]), 'iron', 4);
        }
    });

    /* The handle. It has walked off with the key plate, on two keys, and does not want to be turned. */
    cast('handle', {
        w: 36, h: 40, foot: [20, 25], wears, second,
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), a = act ? -5 : hurt ? 5 : 0;
            for (const [x, f, n] of [[26, 28 - k, 2], [19, 17 + k, 4]]) { t.line([[x, 26], [f, 38]], 'iron', n, {bent: false, thick: 2}); t.box(f - 5, 34, 5, 2, 'iron', n); t.box(f - 4, 37, 4, 2, 'iron', n); t.box(f - 1, 37, 3, 2, 'iron', n); }
            t.add(low([[15, 6 + y], [18, 2 + y], [23, 0 + y], [28, 2 + y], [31, 6 + y], [30, 24 + y], [27, 29 + y], [23, 31 + y], [18, 29 + y], [16, 24 + y]]), 'brass', {r: 5, swell: 1.1, base: -.04, drop: 0, tone: (x, v) => grain(x, v, 6) > .88 ? -.12 : 0}); t.box(22, max(1, 2 + y), 2, 1, 'iron', 5); t.add([[19, 15 + y], [27, 15 + y], [27, 19 + y], [19, 19 + y]], 'panel', {r: 2, swell: .4, straight: true, drop: 1}); t.line([[21, 17 + y], [25, 17 + y]], 'bloom', 4, {bent: false});
            t.box(22, 21 + y, 4, 4, 'dark', 0); t.box(23, 24 + y, 2, 5, 'dark', 0); // the hole everybody looks through
            /* The lever: a beak with a scroll at the end, as old handles have. */
            const d = a * .6; t.add(low([[25, 5 + y], [20, 4 + y], [12, 3 + y + d * .4], [5, 6 + y + d], [1, 12 + y + d], [4, 17 + y + d], [9, 16 + y + d], [9, 12 + y + d], [6, 12 + y + d], [8, 9 + y + d], [14, 9 + y + d * .4], [21, 11 + y], [26, 10 + y]]), 'brass', {r: 2.6, swell: 1.1, base: .06, drop: 2}); t.box(6, 13 + y + round(d), 2, 2, 'dark', 1); t.add(ring(23.4, 7.6 + y, 4), 'panel', {r: 2.4, swell: .8, drop: 1}); t.box(22, 6 + y, 2, 2, 'bloom', 4);
            t.line([[30, 9 + y], [34, 14 + y], [33, 21 + y + s]], 'red', 3); t.add([[30, 21 + y], [35, 20 + y], [35, 27 + y], [31, 28 + y]], 'mail', {r: 2, straight: true, drop: 1}); t.box(32, 23 + y, 2, 1, 'dark', 2); t.box(32, 25 + y, 2, 1, 'dark', 2); // its label: spare
        }
    });
});

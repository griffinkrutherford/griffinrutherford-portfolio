/* The night shift, the far side and the clock tower for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max, min} = Math, TAU = PI * 2, low = list => list.map(([x, y]) => [x, max(1, y)]);
    const wheel = (t, x, y, r, rim, hub, p) => { t.add(ring(x, y, r), rim, {r: 3, base: .02, drop: 0}); t.box(x - 1, y - 1, 3, 3, hub, 4); const a = p * TAU; t.dot(x + cos(a) * (r - 1.6), y + sin(a) * (r - 1.6), hub, 4); t.dot(x - cos(a) * (r - 1.6), y - sin(a) * (r - 1.6), hub, 3); };

    /* ---------- Night Shift ---------- */
    /* Soup at three in the morning: a wagon with an awning, a ladle that points, and steam. */
    cast('lunch', {
        w: 46, h: 43, foot: [23, 27], wears: {wood: 'wood', cloth: 'red', white: 'bone', pot: 'steel', soup: 'rust', tire: 'ink', brass: 'gold', green: 'green', steam: 'snow', bun: 'gold'}, second: {wood: 'navy', cloth: 'teal', soup: 'green', bun: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .5 ? -1 : 0, y = b + (hurt ? 2 : 0), a = act ? -4 : 0;
            t.line([[42, 28 + b], [46, 24 + b]], 'brass', 4, {thick: 2}); for (const x of [10, 37]) t.box(x, 9 + y, 2, 18, 'brass', 3);
            t.box(12, 14 + y, 25, 12, 'wood', 0); t.box(13, 15 + y, 23, 1, 'wood', 2); for (const [x, w] of [[29, 3], [33, 3]]) { t.box(x, 18 + y, w, 5, 'green', 3); t.box(x, 18 + y, 1, 5, 'green', 5); t.box(x, 17 + y, w, 1, 'white', 4); } t.box(28, 23 + y, 9, 1, 'wood', 4);
            t.add([[15, 18 + y], [27, 18 + y], [27, 27 + y], [15, 27 + y]], 'pot', {r: 4, straight: true, drop: 0}); t.box(14, 17 + y, 15, 2, 'pot', 5); t.box(16, 16 + y, 11, 1, 'soup', 4); if (!hurt) for (const [x, v] of [[18, 13], [23, 12], [20, 11]]) t.box(x + round(s), v + y, 2, 2, 'steam', 2);
            t.add([[6, 26 + b], [41, 25 + b], [42, 36 + b], [8, 37 + b]], 'wood', {r: 3, straight: true, drop: 0, tone: (x, v) => (v - b) % 4 === 0 ? -.18 : 0}); t.box(4, 25 + b, 39, 2, 'white', 4); t.box(4, 25 + b, 39, 1, 'white', 5); t.box(17, 29 + b, 10, 5, 'white', 4); t.box(19, 30 + b, 6, 1, 'soup', 3); t.box(19, 32 + b, 4, 1, 'wood', 2);
            for (const x of [32, 37]) t.add([[x - 2, 22 + b], [x + 3, 22 + b], [x + 3, 25 + b], [x - 2, 25 + b]], 'bun', {r: 2, base: .08, drop: 0});
            wheel(t, 13, 37, 4.6, 'tire', 'brass', p); wheel(t, 35, 37, 4.6, 'tire', 'brass', p);
            /* The awning: stripes, sagging over the front like a cap pulled low. */
            t.add(low([[2, 13 + y], [9, 3 + y], [38, 2 + y], [45, 11 + y], [44, 14 + y], [3, 16 + y]]), 'cloth', {r: 4, straight: true, swell: 1.1, drop: 2, of: x => floor((x + 2) / 6) % 2 ? 'white' : 'cloth'}); for (let x = 3; x < 44; x += 6) t.box(x + 1, 15 + y + (x < 24 ? 0 : -1), 4, 2, floor((x + 2) / 6) % 2 ? 'white' : 'cloth', 2);
            t.line([[17, 19 + y], [10, 21 + y + a], [3, 19 + y + a]], 'pot', 5, {thick: 2}); t.add([[0, 17 + y + a], [6, 17 + y + a], [5, 23 + y + a], [1, 23 + y + a]], 'pot', {r: 2.4, base: .04, drop: 1}); t.box(1, 17 + y + a, 5, 1, 'soup', 4);
        }
    });

    /* A change machine that leans on people: coins in its cheeks, a lever for an arm, and it is always a coin short. */
    cast('change', {
        w: 44, h: 43, foot: [23, 27], wears: {tin: 'sea', side: 'navy', brass: 'gold', glass: 'cream', coin: 'lemon', copper: 'rust', red: 'red', ink: 'ink', shoe: 'wood', lamp: 'light'}, second: {tin: 'rust', side: 'wine', red: 'sea', brass: 'steel'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), k = round(s * 2);
            for (const [x, f, n] of [[28, 29 - k, 1], [18, 16 + k, 0]]) { t.box(x, 35, 4, 4, 'side', 2); t.box(f - 2, 39, 9, 3, 'shoe', n ? 1 : 3); t.box(f - 2, 39, 6, 1, 'shoe', n ? 2 : 5); }
            t.add([[31, 6 + y], [37, 9 + y], [40, 34 + b], [35, 37 + b]], 'side', {r: 2, straight: true, drop: 0}); t.add([[7, 9 + y], [31, 5 + y], [36, 36 + b], [11, 38 + b]], 'tin', {r: 4, straight: true, drop: 0});
            t.add(low([[6, 10 + y], [9, 4 + y], [19, 1 + y], [29, 2 + y], [33, 7 + y]]), 'red', {r: 4, drop: 1}); t.stamp(['#.#', '.#.', '#.#'], 17, 4 + y, {'#': ['coin', 4]}); t.box(12, 5 + y, 3, 2, 'lamp', hurt ? 1 : 4); t.box(23, 4 + y, 3, 2, 'lamp', act ? 5 : 3);
            /* Glass: three tubes, filled as they should not be. */
            t.add([[10, 12 + y], [27, 10 + y], [28, 21 + y], [11, 23 + y]], 'ink', {r: 2, straight: true, base: -.1, drop: 0}); for (const [x, h, stuff] of [[12, act ? 4 : 7, 'coin'], [17, 4, 'copper'], [22, act ? 9 : 8, 'coin']]) for (let i = 0; i < h; i++) t.box(x, 21 + y - i - (x > 18), 4, 1, stuff, i % 2 ? 4 : 2); t.line([[13, 13 + y], [16, 20 + y]], 'glass', 5, {bent: false});
            t.add([[11, 25 + y], [22, 24 + y], [23, 32 + b], [12, 33 + b]], 'brass', {r: 2.4, straight: true, drop: 1}); t.box(13, 28 + y, 8, 3, 'ink', 0); t.box(14, 30 + y, 3, 1, 'coin', 5); t.box(26, 25 + y, 5, 3, 'glass', 4); t.box(27, 26 + y, 3, 1, 'ink', 1); t.box(27, 30 + y, 4, 1, 'side', 1); t.box(27, 32 + y, 4, 1, 'side', 1);
            /* The spout drops one; the lever goes down for it. */
            t.add([[2, 28 + y], [12, 26 + y], [12, 31 + y], [3, 32 + y]], 'brass', {r: 2.4, base: .06, drop: 1}); if (act) { t.box(1, 34, 4, 4, 'coin', 4); t.box(1, 34, 2, 2, 'coin', 5); }
            const a = act ? 9 : 0; t.line([[35, 18 + y], [41, 14 + y + a], [40, 7 + y + a * 1.5]], 'brass', 4, {thick: 2}); t.add([[38, 3 + y + a * 1.5], [43, 3 + y + a * 1.5], [43, 8 + y + a * 1.5], [38, 8 + y + a * 1.5]], 'red', {r: 2.6, base: .04, drop: 0});
        }
    });

    /* The time clock. Always a minute ahead; holds your card up so that everybody can see it. */
    cast('punch', {
        w: 44, h: 43, foot: [23, 27], wears: {tin: 'moss', trim: 'steel', dial: 'cream', ink: 'ink', card: 'bone', red: 'red', tie: 'wine', shoe: 'ink', shirt: 'snow', brass: 'gold'}, second: {tin: 'plum', card: 'lemon', tie: 'teal', trim: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), a = act ? -4 : 0;
            for (const [x, f, n] of [[27, 28 - k, 1], [20, 18 + k, 0]]) { t.add([[x - 2, 32], [x + 4, 32], [f + 4, 40], [f, 40]], 'ink', {r: 2, base: n ? 0 : .12, drop: 0}); t.box(f - 3, 39, 8, 3, 'shoe', n ? 1 : 2); t.box(f - 3, 39, 5, 1, 'shoe', 4); }
            t.add([[31, 25 + y], [38, 29 + y], [40, 35], [36, 35], [30, 30 + y]], 'shirt', {r: 2.4, base: -.1, drop: 0}); t.box(36, 34, 5, 3, 'brass', 2);
            t.add([[18, 22 + y], [32, 21 + y], [33, 35 + b], [18, 36 + b]], 'shirt', {r: 4, drop: 0}); t.add([[17, 23 + y], [22, 23 + y], [22 + s, 32 + y], [19 + s, 35 + y], [17 + s, 32 + y]], 'tie', {r: 2, drop: 1}); t.box(17, 34 + b, 17, 2, 'ink', 1);
            /* The case, as a head: tall, narrow, sloping forward. */
            t.add([[33, 5 + y], [37, 8 + y], [36, 24 + y], [32, 25 + y]], 'tin', {r: 2, straight: true, base: -.22, drop: 0}); t.add(low([[12, 5 + y], [33, 2 + y], [34, 24 + y], [9, 25 + y]]), 'tin', {r: 3, straight: true, drop: 2}); t.box(14, 5 + y, 17, 1, 'tin', 5);
            t.add(ring(24, 11.5 + y, 6), 'trim', {r: 2, base: .04, drop: 1}); t.add(ring(24, 11.5 + y, 4.4), 'dial', {r: 2, swell: .4, base: .08, drop: 0}); t.line([[24, 11 + y], [24, 8 + y]], 'ink', 0, {bent: false}); const w = act ? p * TAU : .3; t.line([[24, 11 + y], [24 + cos(w) * 3, 11 + y + sin(w) * 3]], 'red', 3, {bent: false}); t.box(27, 2 + y - 1, 4, 2, 'red', act ? 4 : 2);
            t.add([[4, 17 + y], [19, 17 + y], [19, 22 + y], [5, 24 + y]], 'trim', {r: 2.4, straight: true, base: .02, drop: 2}); t.box(4, 20 + y, 11, 2, 'ink', 0); if (hurt) t.box(12, 14 + y, 5, 1, 'ink', 0); else { t.box(11, 12 + y, 5, 3, 'dial', 5); t.box(11, 13 + y, 2, 2, 'ink', 0); t.box(10, 10 + y - act, 7, 2, 'ink', 1); } for (const x of [22, 25, 28]) t.box(x, 20 + y, 2, 2, 'trim', 4);
            t.add([[20, 26 + y], [22, 30 + y], [13, 32 + y + a], [8, 29 + y + a], [10, 26 + y + a]], 'shirt', {r: 2.4, base: .08, drop: 1}); t.box(8, 25 + y + a, 3, 5, 'ink', 2); t.add([[1, 17 + y + a], [8, 16 + y + a], [9, 30 + y + a], [2, 31 + y + a]], 'card', {r: 2, straight: true, base: .04, drop: 1}); for (const v of [20, 23, 26]) t.box(3, v + y + a, 4, 1, v === 23 ? 'red' : 'ink', 3); t.add([[5, 25 + y + a], [10, 25 + y + a], [10, 30 + y + a], [6, 30 + y + a]], 'brass', {r: 2, base: .1, drop: 0});
        }
    });

    /* ---------- Lost Mail ---------- */
    /* A porter bent under his own pan. The dial is his belly, and the needle is his tie. */
    cast('scales', {
        w: 46, h: 42, foot: [23, 26], wears: {coat: 'green', pan: 'steel', dial: 'cream', brass: 'gold', skin: 'skin', cap: 'wine', parcel: 'wood', string: 'cream', ink: 'ink', boot: 'ink', red: 'red'}, second: {coat: 'plum', cap: 'lemon', parcel: 'sea', pan: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : s > .4 ? 1 : 0, k = round(s * 2);
            for (const [x, f, n] of [[31, 32 - k, 1], [24, 22 + k, 0]]) { t.add([[x - 3, 30], [x + 4, 30], [f + 3, 39], [f - 2, 39]], 'coat', {r: 3, base: n ? -.14 : .02, drop: 0}); t.box(f - 4, 38, 9, 3, 'boot', n ? 1 : 2); t.box(f - 4, 38, 6, 1, 'boot', 4); }
            t.add([[17, 20 + y], [23, 15 + y], [34, 15 + y], [40, 22 + y], [38, 32], [28, 35], [18, 33], [14, 27 + y]], 'coat', {r: 8, swell: 1.1, drop: 0, folds: [[[[33, 17 + y], [36, 24 + y], [34, 32]], 1.5, 1]]});
            t.add(ring(24, 26 + y * .5, 7), 'brass', {r: 2, base: .04, drop: 1}); t.add(ring(24, 26 + y * .5, 5.2), 'dial', {r: 2, swell: .4, base: .08, drop: 0}); for (let i = 0; i < 7; i++) t.dot(23.5 + cos(PI + i / 6 * PI) * 4, 25.5 + y * .5 + sin(PI + i / 6 * PI) * 4, 'ink', 1); const n = -PI / 2 + (act ? 1.1 : s * .3); t.line([[24, 27 + y * .5], [24 + cos(n) * 4, 27 + y * .5 + sin(n) * 4]], 'red', 3, {bent: false}); t.box(23, 27 + (y >> 1), 2, 2, 'ink', 1);
            t.box(32, 11 + y, 4, 6, 'brass', 3); t.box(32, 11 + y, 1, 6, 'brass', 5); t.add(low([[11, 9 + y], [45, 8 + y], [41, 13 + y], [16, 14 + y]]), 'pan', {r: 3, straight: true, base: .02, drop: 2}); t.box(11, 9 + y, 34, 1, 'pan', 5);
            /* What there is to carry. */
            const u = act ? -1 : 0; t.add(low([[25, 1 + y + u], [39, 0 + y + u], [40, 9 + y + u], [26, 9 + y + u]]), 'parcel', {r: 3, straight: true, base: .04, drop: 0}); t.box(31, 1 + y, 2, 8, 'string', 4); t.box(26, 4 + y, 14, 1, 'string', 3); t.add([[17, 3 + y + u], [25, 3 + y + u], [25, 9 + y + u], [17, 9 + y + u]], 'red', {r: 2, straight: true, drop: 0}); t.box(20, 3 + y, 2, 6, 'string', 4);
            /* Head low, one arm up to steady it. */
            t.add([[36, 20 + y], [41, 18 + y], [43, 12 + y], [45, 13 + y], [45, 21 + y], [39, 26 + y]], 'coat', {r: 2.4, base: .04, drop: 1}); t.box(42, 10 + y, 4, 3, 'skin', 4);
            t.add([[7, 20 + y], [15, 17 + y], [20, 20 + y], [19, 26 + y], [13, 29 + y], [7, 27 + y]], 'skin', {r: 4, drop: 2}); t.add([[8, 22 + y], [8, 26 + y], [4, 27 + y], [2, 25 + y], [4, 22 + y]], 'skin', {r: 2.4, swell: 1.2, base: .1, drop: 1}); t.box(9, 22 + y, 4, 1, 'ink', 0); if (act) t.box(9, 21 + y, 3, 2, 'dial', 5), t.box(9, 21 + y, 1, 2, 'ink', 0); t.box(17, 22 + y, 2, 4, 'boot', 3); t.box(8, 28 + y, 3, 1, 'ink', 2);
            t.add([[6, 20 + y], [8, 15 + y], [17, 14 + y], [20, 19 + y]], 'cap', {r: 3, base: .06, drop: 1}); t.box(1, 20 + y, 9, 1, 'ink', 2); t.box(7, 19 + y, 13, 1, 'brass', 4);
            t.add([[19, 26 + y], [20, 30], [13, 34], [8, 33], [9, 30]], 'coat', {r: 2.4, base: .12, drop: 1}); t.box(6, 31, 4, 4, 'skin', 3); t.box(6, 31, 2, 2, 'skin', 4);
        }
    });

    /* A frog that franks. The lever is its raised arm, the tray on its back is full, and the tongue is the stamp. */
    cast('franker', {
        w: 46, h: 40, foot: [24, 25], wears: {skin: 'green', belly: 'lemon', iron: 'steel', knob: 'red', letter: 'bone', ink: 'ink', tongue: 'rose', brass: 'gold', white: 'snow', blue: 'sky'}, second: {skin: 'rust', belly: 'cream', knob: 'sea', tongue: 'plum'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : round(s * .6), a = act ? 8 : 0;
            for (let i = 0; i < 4; i++) t.add([[27, 13 - i * 3 + y], [42, 10 - i * 3 + y], [43, 13 - i * 3 + y], [28, 16 - i * 3 + y]].map(([x, v]) => [x + (i % 2), max(1, v)]), 'letter', {r: 2, straight: true, base: i * .03, drop: 0}); t.box(37, 4 + y, 3, 2, 'blue', 2);
            t.add([[24, 13 + y], [43, 10 + y], [45, 17 + y], [28, 20 + y]], 'iron', {r: 2.4, straight: true, drop: 0});
            t.add([[33, 20 + y], [41, 20 + y], [45, 27], [43, 35], [34, 37], [28, 32]], 'skin', {r: 6, swell: 1.1, drop: 0, folds: [[[[34, 24 + y], [39, 28], [37, 34]], 1.5, 1]]}); t.add([[29, 34], [40, 34], [42, 38], [26, 38]], 'skin', {r: 2, base: .06, drop: 0}); for (const x of [27, 30, 33]) t.dot(x, 37, 'skin', 5);
            t.add([[13, 17 + y], [23, 14 + y], [34, 18 + y], [37, 27 + y * .5], [31, 35], [19, 36], [13, 30]], 'skin', {r: 8, swell: 1.1, drop: 1, of: (x, v) => grain(x >> 1, v >> 1, 8) > .93 ? 'brass' : 'skin'}); t.add([[12, 23 + y], [18, 22 + y], [23, 28], [20, 35], [14, 34]], 'belly', {r: 4, drop: 0, line: false});
            t.add([[15, 26], [22, 27], [20, 33], [17, 38], [12, 38], [14, 32]], 'skin', {r: 3, base: .1, drop: 2}); t.box(8, 37, 9, 2, 'skin', 3); for (const x of [8, 11, 14]) t.dot(x, 37, 'skin', 5);
            /* The head is wide and flat. */
            t.add([[3, 16 + y], [9, 11 + y], [18, 9 + y], [26, 12 + y], [28, 18 + y], [22, 23 + y], [9, 24 + y], [2, 21 + y]], 'skin', {r: 6, swell: 1, base: .03, drop: 2}); t.add([[4, 21 + y], [14, 21 + y], [24, 19 + y], [20, 24 + y], [9, 25 + y]], 'belly', {r: 2, base: .02, drop: 0, line: false}); t.line([[3, 20 + y], [13, 21 + y], [25, 17 + y]], 'ink', 1); t.dot(4, 16 + y, 'ink', 1);
            t.add([[12, 11 + y], [13, 6 + y], [19, 5 + y], [22, 9 + y], [20, 13 + y]], 'skin', {r: 3, base: .08, drop: 1}); if (hurt) t.box(13, 9 + y, 5, 1, 'ink', 0); else { t.box(13, 7 + y, 5, 4, 'belly', 5); t.box(13, 8 + y, 4, 2, 'ink', 0); }
            const l = act ? 6 : 0; if (act) { t.line([[8, 21 + y], [3, 24 + y], [1, 28 + y]], 'tongue', 3, {thick: 2}); t.add([[0, 28], [8, 28], [8, 34], [0, 34]], 'letter', {r: 2, straight: true, drop: 0}); t.box(3, 30, 4, 3, 'knob', 3); }
            t.line([[25, 21 + y], [30, 13 + y + a * .5], [28, 4 + y + a]], 'skin', 4, {thick: 2}); t.line([[26, 21 + y], [31, 13 + y + a * .5], [29, 5 + y + a]], 'skin', 2, {thick: 2}); t.add(low([[24, 1 + y + a], [32, 0 + y + a], [33, 5 + y + a], [25, 6 + y + a]]), 'knob', {r: 2.6, base: .08, drop: 1});
        }
    });

    /* ---------- Far Side ---------- */
    /* Half dog, half machine, gone from home for years; the flag on its tail still wags. */
    cast('rover', {
        w: 46, h: 40, foot: [23, 24], wears: {body: 'gold', panel: 'navy', wheel: 'ink', head: 'snow', ear: 'rust', lens: 'sky', arm: 'steel', flag: 'red', ink: 'ink', lamp: 'light'}, second: {body: 'rose', panel: 'teal', ear: 'plum', flag: 'lemon'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, b = s > .5 ? -1 : 0, n = act ? -2 : 0;
            t.line([[39, 24 + b], [43, 15 + b], [42 + s, 6 + b]], 'arm', 4); t.add([[43 + s, 4 + b], [46, 5 + b], [45, 10 + b], [42 + s, 9 + b]], 'flag', {r: 2, straight: true, drop: 0});
            t.line([[12, 34], [21, 27 + b], [30, 33], [38, 34]], 'arm', 3, {thick: 2});
            t.add([[16, 20 + b], [38, 19 + b], [41, 28 + b], [36, 31 + b], [17, 31 + b], [14, 27 + b]], 'body', {r: 4, swell: 1.1, drop: 1, straight: true, tone: (x, v) => x % 7 === 0 ? -.16 : grain(x, v) > .85 ? .1 : 0}); t.box(28, 24 + b, 7, 4, 'ink', 1); t.box(29, 25 + b, 2, 2, 'lamp', hurt ? 1 : 4); t.box(32, 25 + b, 2, 2, 'lens', 3);
            t.box(27, 14 + b, 3, 6, 'arm', 2); t.add(low([[15, 12 + b], [42, 8 + b], [45, 13 + b], [18, 18 + b]]), 'panel', {r: 2, straight: true, base: .02, drop: 2, tone: (x, v) => (x + v) % 5 === 0 ? .26 : 0}); // the sun cells
            for (const [x, r] of [[10, 4], [23, 4], [37, 4]]) { t.add(ring(x, 35, r + .6), 'wheel', {r: 3, base: .04, drop: 0}); t.add(ring(x, 35, 2.2), 'arm', {r: 2, base: .04, drop: 0}); const a = p * TAU + x; t.dot(x - .5 + cos(a) * 3.6, 34.5 + sin(a) * 3.6, 'arm', 4); }
            /* A neck like a lamp's; it sniffs. */
            t.line([[18, 21 + b], [20, 14 + y], [14, 12 + y + n]], 'arm', 4, {thick: 2}); t.add([[2, 14 + y + n], [6, 11 + y + n], [9, 5 + y + n], [17, 4 + y + n], [20, 9 + y + n], [18, 15 + y + n], [11, 18 + y + n], [3, 18 + y + n]], 'head', {r: 4, swell: 1.1, drop: 2}); t.box(0, 14 + y + n, 3, 3, 'ink', 2); t.dot(0, 14 + y + n, 'ink', 5);
            t.add(ring(11, 9.5 + y + n, 2.8), 'ink', {r: 2, base: .06, drop: 0}); if (hurt) t.box(9, 10 + y, 4, 1, 'arm', 3); else { t.box(9, 8 + y + n, 3, 3, 'lens', 3); t.dot(9, 8 + y + n, 'lens', 5); } t.add(low([[15, 6 + y + n], [19, 2 + y + n], [23, 5 + y + n], [23 + s * .5, 13 + y + n], [19, 14 + y + n]]), 'ear', {r: 2.6, base: .06, drop: 1}); t.line([[4, 17 + y + n], [9, 17 + y + n]], 'ink', 2, {bent: false});
            t.add([[9, 24 + b], [15, 23 + b], [15, 27 + b], [10, 27 + b]], 'arm', {r: 2, drop: 0}); t.box(6, 25 + b + (act ? 2 : 0), 4, 1, 'arm', 5); t.box(6, 27 + b, 4, 1, 'arm', 3);
        }
    });

    /* It came down once and has been hopping since: gold foil, long legs, a flag it salutes itself. */
    cast('lander', {
        w: 46, h: 43, foot: [23, 26], wears: {foil: 'gold', cabin: 'bone', leg: 'steel', pad: 'steel', glass: 'navy', flag: 'red', white: 'snow', dish: 'snow', fire: 'light', ink: 'ink'}, second: {foil: 'plum', cabin: 'sky', flag: 'green', glass: 'wine'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : round(s * .6), w = hurt ? 3 : act ? -3 : 0;
            for (const [x, f, n] of [[29, 36 + w, 1], [17, 9 - w, 1], [32, 42 + w, 0], [14, 4 - w, 0]]) { t.line([[x, 24 + y], [f, 38]], 'leg', n ? 1 : 4, {bent: false, thick: 2}); t.line([[x, 30 + y], [f, 37]], 'leg', n ? 1 : 3, {bent: false}); t.box(round(f) - 3, 39, 7, 2, 'pad', n ? 1 : 3); t.box(round(f) - 3, 39, 7, 1, 'pad', n ? 2 : 5); }
            t.add([[20, 31 + y], [27, 31 + y], [30, 36 + y], [17, 36 + y]], 'pad', {r: 2.4, straight: true, base: -.1, drop: 0}); if (act) { t.box(20, 37, 7, 3, 'fire', 4); t.box(22, 37, 3, 5, 'fire', 5); }
            t.add([[11, 22 + y], [35, 21 + y], [36, 29 + y], [31, 32 + y], [16, 32 + y], [11, 29 + y]], 'foil', {r: 3, straight: true, drop: 1, tone: (x, v) => (grain(x / 3 | 0, v / 2 | 0, 6) - .5) * .5}); t.box(20, 24 + y, 7, 8, 'ink', 1); for (const v of [25, 27, 29]) t.box(21, v + y, 5, 1, 'leg', 4);
            t.add(low([[13, 11 + y], [19, 5 + y], [30, 5 + y], [35, 11 + y], [35, 20 + y], [28, 23 + y], [16, 22 + y], [11, 17 + y]]), 'cabin', {r: 5, swell: 1.05, drop: 1, straight: true, folds: [[[[26, 6 + y], [27, 14 + y], [26, 22 + y]], 1, .7]]});
            t.add([[13, 11 + y], [21, 9 + y], [22, 15 + y], [14, 17 + y]], 'glass', {r: 2, straight: true, base: -.08, drop: 1}); t.line([[15, 12 + y], [18, 11 + y]], 'white', 4, {bent: false}); t.box(14, 14 + y, 2, 2, 'fire', hurt ? 0 : 3); t.box(12, 19 + y, 7, 1, 'ink', 2); t.box(29, 14 + y, 4, 3, 'flag', 3); t.box(29, 15 + y, 4, 1, 'white', 5);
            t.line([[29, 6 + y], [32, 2 + y]], 'leg', 4, {bent: false}); t.add(low([[28, 1 + y], [37, 0 + y], [38, 4 + y], [32, 6 + y]]), 'dish', {r: 2.4, base: .04, drop: 0}); t.line([[17, 6 + y], [16, 1 + y]], 'leg', 4, {bent: false}); t.box(15, max(0, 0 + y), 3, 2, 'flag', 4);
            const a = act ? -3 : 0; t.line([[12, 20 + y], [5, 20 + y + a], [4, 14 + y + a]], 'leg', 3, {thick: 2}); t.line([[4, 19 + y + a], [4, 4 + y + a]], 'leg', 5, {bent: false}); t.add([[5, 5 + y + a], [12, 5 + y + a], [11, 8 + y + a], [12, 11 + y + a], [5, 11 + y + a]].map(([x, v]) => [x, max(1, v)]), 'flag', {r: 2, straight: true, base: .04, drop: 1}); t.box(6, 7 + y + a, 3, 2, 'white', 4);
        }
    });

    /* A balloon of old canvas that wants to go up, and a basket with short legs that would rather stay. */
    cast('balloon', {
        w: 42, h: 43, foot: [21, 28], wears: {silk: 'cream', stripe: 'rust', rope: 'gold', basket: 'wood', sand: 'moss', brass: 'steel', ink: 'ink', scarf: 'sea', boot: 'ink', patch: 'red'}, second: {silk: 'lilac', stripe: 'teal', scarf: 'red', patch: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 5 : 0, q = s * 1.2 + (act ? -3 : 0), k = round(s);
            for (const [x, a] of [[14, 10], [20, 17], [25, 25], [28, 32]]) t.line([[x, 31], [a + q * .6, 22 + y]], 'rope', 3, {bent: false});
            t.add(low([[7 + q, 2 + y], [20 + q, 0 + y], [33 + q, 3 + y], [38 + q, 12 + y], [33 + q * .8, 21 + y], [23 + q * .5, 26 + y], [18 + q * .5, 26 + y], [8 + q * .8, 21 + y], [2 + q, 12 + y]].map(([x, v]) => [min(40, max(1, x)), v])), 'silk', {r: 12, swell: 1.05, drop: 0, of: (x, v) => { const u = (x - 20 - q) / (1.2 - abs(v - 11 - y) * .03); return floor((u + 50) / 7) % 2 ? 'stripe' : 'silk'; }, folds: [[[[12 + q, 2 + y], [9 + q, 12 + y], [16 + q, 25 + y]], 1.2, .8], [[[29 + q, 2 + y], [31 + q, 12 + y], [24 + q, 25 + y]], 1.2, .8]]});
            t.add([[25 + q, 13 + y], [32 + q, 12 + y], [33 + q, 18 + y], [26 + q, 19 + y]], 'patch', {r: 2, straight: true, drop: 0}); t.box(18 + round(q * .5), 24 + y, 6, 2, 'rope', 4);
            t.add([[12, 32], [30, 31], [28, 40], [14, 40]], 'basket', {r: 3, straight: true, drop: 0, tone: (x, v) => (floor(x / 2) + v) % 2 ? -.14 : .08}); t.box(11, 31, 20, 2, 'basket', 4); for (const [x, up] of [[15, s > .4], [24, s < -.4]]) t.box(x - 1, 40 - up, 5, 2, 'boot', 3);
            for (const x of [28, 32]) { t.line([[x, 32], [x + 1 + k * .5, 34]], 'rope', 4, {bent: false}); t.add([[x - 1, 34], [x + 3, 34], [x + 4, 39], [x - 1, 39]], 'sand', {r: 2, base: .06, drop: 1}); }
            /* Who is in it: goggles and a scarf. */
            t.add([[14, 27], [18, 25], [23, 26], [24, 31], [14, 31]], 'basket', {r: 3, base: .1, drop: 0}); t.box(12, 28, 8, 3, 'brass', 4); if (!hurt) t.box(13, 29, 3, 1, 'ink', 1); t.box(19, 28, 5, 1, 'ink', 2); t.add([[20, 30], [26, 30], [33 + k, 28 + k], [34 + k, 31 + k], [26, 33]], 'scarf', {r: 2, base: .06, drop: 1}); t.line([[13, 32], [7, 30 + act * -3], [4, 27 + act * -4]], 'brass', 4); t.box(2, 25 - act * 4, 4, 3, 'brass', 5); // a telescope
        }
    });

    /* ---------- Clock Tower ---------- */
    /* A cuckoo clock on bird's legs. At the hour the bird is out, whether one likes it or not. */
    const cuckoo = sings => ({
        w: 46, h: 43, foot: [24, 27], wears: {wood: 'wood', roof: 'green', leaf: 'moss', dial: 'cream', leg: 'rust', bird: 'sea', beak: 'lemon', spring: 'steel', cone: 'rust', ink: 'ink', white: 'snow', brass: 'gold'}, second: {wood: 'slate', roof: 'red', leaf: 'wine', bird: 'lemon', beak: 'rust', cone: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act' || sings, hurt = mood === 'hurt', y = hurt ? 3 : 0, k = round(s * 2), o = hurt ? 7 : sings ? 1 : act ? 3 : 5;
            for (const [x, f, n] of [[31, 32 - k, 1], [24, 23 + k, 0]]) { t.line([[x, 30 + y * .5], [x + 1, 35], [f, 40]], 'leg', n ? 2 : 4, {bent: false, thick: 2}); t.box(f - 4, 40, 9, 2, 'leg', n ? 1 : 3); t.box(f - 4, 40, 6, 1, 'leg', n ? 2 : 5); }
            for (const [x, l] of [[39, 31 - k], [42, 34 + k]]) { t.line([[x, 21 + y], [x, l]], 'brass', 4, {bent: false}); t.add([[x - 2, l], [x + 2, l], [x + 2, l + 4], [x, l + 7], [x - 2, l + 4]], 'cone', {r: 2, base: .04, drop: 0, tone: (a, v) => v % 2 ? -.12 : 0}); }
            t.add([[17, 13 + y], [27, 5 + y], [38, 12 + y], [39, 30 + y * .6], [36, 33 + y * .4], [20, 34 + y * .4], [17, 31 + y * .6]], 'wood', {r: 4, straight: true, drop: 0, tone: (x, v) => x % 5 === 0 ? -.12 : 0});
            t.add(ring(28, 23.5 + y * .8, 6), 'brass', {r: 2, drop: 1}); t.add(ring(28, 23.5 + y * .8, 4.6), 'dial', {r: 2, swell: .4, base: .06, drop: 0}); t.line([[28, 23 + y * .8], [28, 20 + y * .8]], 'ink', 0, {bent: false}); t.line([[28, 23 + y * .8], [sings ? 28 : 31, sings ? 20 + y : 24 + y * .8]], 'ink', 1, {bent: false}); t.box(20, 29 + (y >> 1), 3, 2, 'leaf', 4); t.box(34, 29 + (y >> 1), 3, 2, 'leaf', 4);
            t.box(21, 11 + y, 10, 6, 'ink', 0); t.box(31, 11 + y, 2, 7, 'roof', 4); // the little door
            t.add(low([[11, 16 + y], [26, 2 + y], [29, 2 + y], [44, 14 + y], [42, 17 + y], [28, 7 + y], [13, 19 + y]]), 'roof', {r: 2.4, straight: true, base: .04, drop: 2, tone: (x, v) => (x + v) % 4 === 0 ? -.14 : 0}); t.add(low([[24, 4 + y], [26, 0 + y], [30, 0 + y], [32, 5 + y], [28, 7 + y]]), 'leaf', {r: 2.4, base: .1, drop: 1});
            /* The bird, on its spring. */
            for (let x = 14 + o; x < 23; x++) { t.dot(x, 15 + y + (x % 2 ? 1 : -1), 'spring', x % 2 ? 4 : 2); t.dot(x, 15 + y, 'spring', 3); }
            const e = y + (sings ? -1 : 0); t.add([[4 + o, 12 + e], [8 + o, 8 + e], [14 + o, 9 + e], [17 + o, 14 + e], [14 + o, 20 + e], [8 + o, 21 + e], [4 + o, 17 + e]], 'bird', {r: 4.4, swell: 1.1, base: .04, drop: 2}); t.add([[10 + o, 14 + e], [16 + o, 13 + e], [18 + o, 17 + e], [12 + o, 19 + e]], 'bird', {r: 2, base: -.1, drop: 1}); t.line([[9 + o, 9 + e], [11 + o, 5 + e]], 'bird', 4, {bent: false}); t.dot(12 + o, 4 + e, 'beak', 4);
            if (hurt) t.box(6 + o, 13 + e, 4, 1, 'ink', 0); else { t.box(6 + o, 11 + e, 3, 3, 'white', 5); t.box(6 + o, 12 + e, 2, 2, 'ink', 0); } const m = sings ? 2 : 0; t.add([[5 + o, 13 + e], [-1 + o, 14 + e - m], [5 + o, 16 + e]], 'beak', {r: 2, straight: true, base: .06, drop: 0}); if (sings) t.add([[5 + o, 16 + e], [0 + o, 18 + e], [5 + o, 18 + e]], 'beak', {r: 2, straight: true, base: -.08, drop: 0});
        }
    });
    cast('cuckoo', cuckoo(false)); cast('singing', cuckoo(true));

    /* The mainspring has let itself out for the evening: a snail that has wound its own house. */
    cast('spring', {
        w: 46, h: 38, foot: [24, 23], wears: {steel: 'steel', body: 'teal', key: 'gold', ink: 'ink', white: 'snow', cap: 'red', belly: 'cream'}, second: {steel: 'gold', body: 'wine', key: 'sky', cap: 'plum'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, long = s * 1.4;
            t.add([[4 - long * .3, 32], [10, 29], [20, 30], [34, 30], [43, 33], [46 + long * .3, 36], [40, 37], [6, 37], [2, 35]], 'body', {r: 4, swell: 1.1, drop: 0, tone: x => (x + round(long)) % 6 === 0 ? -.14 : 0}); t.box(6, 36, 34, 1, 'belly', 3);
            t.line([[37, 14], [42, 11]], 'key', 3, {thick: 2}); t.add(low([[40, 5], [45, 4], [45, 10], [42, 11]]), 'key', {r: 2, base: .04, drop: 0}); t.add([[41, 12], [46, 12], [45, 17], [41, 16]], 'key', {r: 2, base: -.04, drop: 0});
            t.add(ring(27, 17.5, 14.4 - (act ? 1 : 0), 14), 'steel', {r: 4, swell: .8, drop: 2, base: -.12});
            { const turn = act ? p * TAU : 0, wind = act ? 1.7 : 2, spiral = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU * 3.1 + turn + 2.6, r = 1.4 + i / 90 * (12.6 - (act ? 1 : 0)); spiral.push([26.5 + cos(a) * r, 17 + sin(a) * r]); } t.line(spiral, 'ink', 1, {bent: false, thick: 2}); t.line(spiral.map(([x, v]) => [x, v - 1]), 'steel', wind > 1.8 ? 5 : 4, {bent: false}); }
            t.box(25, 15, 4, 4, 'key', 4); t.box(25, 15, 2, 2, 'key', 5);
            /* Head with long feelers, one straighter than the other. */
            t.add([[9, 20 + y], [14, 23 + y], [17, 30], [12, 35], [6, 34], [2, 30 + y * .4], [1, 25 + y], [4, 21 + y]], 'body', {r: 5, swell: 1.1, base: .04, drop: 2}); t.line([[5, 22 + y], [3, 16 + y], [5, 12 + y]], 'body', 4, {thick: 1}); t.line([[9, 21 + y], [10, 15 + y], [8, 10 + y]], 'body', 3, {thick: 1}); for (const [x, v] of [[4, 9], [7, 7]]) { t.box(x - 1, v + y, 4, 4, 'white', 4); if (hurt) t.box(x - 1, v + 2 + y, 4, 1, 'ink', 0); else t.box(x - 1, v + 1 + y, 2, 2, 'ink', 0); }
            t.line([[2, 29 + y * .6], [5, 30 + y * .6], [8, 28 + y * .6]], 'ink', 1); t.add([[10, 23 + y], [16, 22 + y], [18, 27], [13, 28]], 'cap', {r: 2, base: .04, drop: 1});
        }
    });

    /* The alarm clock that sleeps in: in bed, on its side. Awake it is another matter. */
    cast('snooze', {
        w: 46, h: 36, foot: [23, 22], wears: {brass: 'gold', dial: 'cream', body: 'red', quilt: 'sea', patch: 'plum', pillow: 'bone', bed: 'wood', ink: 'ink', cap: 'lemon'}, second: {body: 'teal', quilt: 'rose', patch: 'lemon', bed: 'slate', cap: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), hurt = mood === 'hurt', b = round(s * .7), y = hurt ? 1 : 0, k = round(s);
            t.add([[1, 10], [5, 8], [6, 32], [2, 33]], 'bed', {r: 2, straight: true, drop: 0}); t.box(1, 6, 4, 4, 'brass', 4); t.add([[40, 16], [45, 15], [45, 33], [41, 33]], 'bed', {r: 2, straight: true, drop: 0}); t.box(41, 13, 4, 3, 'brass', 4); t.box(4, 28, 39, 4, 'bed', 2); t.box(4, 28, 39, 1, 'bed', 4); for (const [x, up] of [[3, k > 0], [41, k < 0]]) { t.box(x, 32 - up, 3, 3, 'brass', 2); }
            t.add([[5, 18], [16, 16], [18, 28], [5, 28]], 'pillow', {r: 4, swell: 1.1, drop: 0}); t.add([[14, 19], [41, 19], [42, 29], [14, 29]], 'pillow', {r: 2, base: -.12, drop: 0});
            /* The clock with its cheek on the pillow. */
            t.add([[14, 9 + y], [19, 5 + y], [23, 8 + y], [20, 12 + y]], 'brass', {r: 3, base: .02, drop: 0}); t.add([[25, 13 + y], [27, 9 + y], [31, 11 + y], [30, 16 + y]], 'brass', {r: 3, base: -.04, drop: 0});
            t.add(ring(17, 18 + y, 9), 'body', {r: 5, base: .02, drop: 2}); t.add(ring(16, 18 + y, 6.6), 'dial', {r: 3, swell: .5, base: .04, drop: 0}); for (let i = 0; i < 8; i++) t.dot(15.5 + cos(i / 8 * TAU) * 5, 17.5 + y + sin(i / 8 * TAU) * 5, 'ink', 1); t.line([[16, 18 + y], [13, 20 + y]], 'ink', 1, {bent: false}); t.line([[16, 18 + y], [19, 21 + y]], 'ink', 1, {bent: false}); t.box(15, 17 + y, 3, 2, 'body', 3);
            t.add([[18, 20 - b], [27, 15 - b], [37, 17 - b * .5], [43, 21], [44, 31], [22, 32], [18, 27]], 'quilt', {r: 6, swell: 1.1, drop: 2, of: (x, v) => (floor((x + 1) / 5) + floor(v / 5)) % 2 ? 'patch' : 'quilt', tone: (x, v) => (x + 1) % 5 === 0 || v % 5 === 0 ? -.12 : 0}); t.add([[17, 21 - b], [22, 17 - b], [25, 19 - b], [22, 32], [18, 31]], 'pillow', {r: 2, base: .06, drop: 1});
            t.add(low([[8, 12 + y], [12, 7 + y], [18, 4 + y], [13, 2 + y], [7, 3 + y], [3, 8 + y], [2, 12 + y]]), 'cap', {r: 2.6, base: .04, drop: 1}); t.box(1, 12 + y, 3, 3, 'pillow', 4);
        }
    });
    cast('ringing', {
        w: 42, h: 43, foot: [21, 27], wears: {brass: 'gold', dial: 'cream', body: 'red', ink: 'ink', steel: 'steel', shoe: 'plum', cap: 'lemon', white: 'snow'}, second: {body: 'teal', brass: 'steel', shoe: 'red', cap: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), hurt = mood === 'hurt', y = hurt ? 3 : 0, k = round(s * 2), h = s > 0 ? 1 : -1;
            for (const [x, f, n] of [[27, 29 - k, 1], [16, 13 + k, 0]]) { t.line([[x, 32], [f + 1, 38]], 'steel', n ? 2 : 4, {bent: false, thick: 2}); t.box(f - 3, 39, 9, 3, 'shoe', n ? 1 : 3); t.box(f - 3, 39, 6, 1, 'shoe', 5); }
            t.box(20 + h, 2 + y, 3, 7, 'steel', 4); t.box(18 + h * 2, 1 + y, 7, 3, 'steel', 5); t.add(low([[7, 11 + y], [8, 4 + y], [14, 2 + y], [19, 7 + y], [15, 12 + y]]), 'brass', {r: 4, swell: 1.1, drop: 0}); t.add(low([[24, 7 + y], [30, 2 + y], [36, 5 + y], [36, 12 + y], [29, 13 + y]]), 'brass', {r: 4, swell: 1.1, base: -.04, drop: 0});
            t.add(ring(22, 22 + y, 13.4, 13), 'body', {r: 6, base: .02, drop: 1}); t.add(ring(20, 22 + y, 10, 10), 'dial', {r: 4, swell: .5, base: .04, drop: 0}); for (let i = 0; i < 12; i++) t.dot(19.5 + cos(i / 12 * TAU) * 8, 21.5 + y + sin(i / 12 * TAU) * 8, 'ink', i % 3 ? 3 : 0);
            t.line([[20, 22 + y], [18, 15 + y]], 'ink', 0, {bent: false, thick: 2}); t.line([[20, 22 + y], [25, 25 + y]], 'ink', 0, {bent: false, thick: 2}); t.line([[20, 22 + y], [13, 24 + y]], 'cap', 2, {bent: false}); t.box(19, 21 + y, 3, 3, 'body', 4); // twenty past eleven, and it has only just noticed
            const a = round(s); t.line([[33, 24 + y], [39, 20 + y + a], [40, 14 + y + a]], 'steel', 4, {thick: 2}); t.add([[38, 9 + y + a], [42, 9 + y + a], [42, 15 + y + a], [38, 15 + y + a]], 'white', {r: 2, drop: 0}); t.line([[9, 25 + y], [4, 22 + y - a], [3, 16 + y - a]], 'steel', 4, {thick: 2}); t.add([[0, 11 + y - a], [5, 11 + y - a], [5, 17 + y - a], [0, 17 + y - a]], 'white', {r: 2, drop: 0});
            t.add([[31, 11 + y], [37, 14 + y], [40, 22 + y], [36, 20 + y], [32, 16 + y]], 'cap', {r: 2.4, base: .04, drop: 1});
        }
    });
});

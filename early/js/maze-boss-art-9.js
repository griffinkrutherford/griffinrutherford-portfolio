/* The last of the large ones for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max, min} = Math, TAU = PI * 2, low = list => list.map(([x, y]) => [x, max(1, y)]);

    /* ---------- Soft Hours ---------- */
    /* Four nights without sleep, and the bed has had enough and walks. Every bite makes the lids heavier: 0, 1, 2. */
    const awake = tired => ({
        w: 47, h: 43, foot: [23, 27], wears: {bed: 'wood', knob: 'gold', quilt: 'plum', patch: 'sea', sheet: 'bone', skin: 'skin', hair: 'rust', shirt: 'sky', cup: 'red', ink: 'ink', white: 'snow', sheep: 'cream', curtain: 'wine'}, second: {bed: 'slate', quilt: 'teal', patch: 'gold', curtain: 'plum', shirt: 'rose', hair: 'ink'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .4 ? -1 : 0, y = b + tired + (hurt ? 3 : 0), a = act ? -4 : 0;
            for (const [x, up] of [[5, s > .3], [15, s < -.3], [30, s > .3], [40, s < -.3]]) { t.box(x, 37 - up, 3, 4, 'bed', x % 2 ? 3 : 1); t.box(x - 1, 40 - up, 5, 2, 'knob', x % 2 ? 4 : 2); }
            t.box(41, 6 + b, 3, 30, 'bed', 2); t.box(41, 6 + b, 1, 30, 'bed', 4); t.box(40, 3 + b, 4, 4, 'knob', 4); t.add([[37, 9 + b], [43, 8 + b], [44, 24 + b], [40, 30 + b], [36, 20 + b]], 'curtain', {r: 3, drop: 0, folds: [[[[40, 9 + b], [40, 28 + b]], 1.2, .8]]});
            t.add([[28, 14 + b], [36, 12 + b], [40, 22 + b], [38, 30 + b], [27, 30 + b]], 'sheet', {r: 5, swell: 1.1, base: -.04, drop: 0}); // a pillow behind the back
            t.add([[22, 21 + y], [32, 19 + y], [35, 30 + b], [20, 31 + b]], 'shirt', {r: 4, drop: 1, tone: x => x % 4 === 0 ? -.18 : 0});
            t.box(3, 34 + b, 40, 4, 'bed', 2); t.box(3, 34 + b, 40, 1, 'bed', 4); t.add([[2, 20 + b], [6, 18 + b], [7, 36 + b], [3, 37 + b]], 'bed', {r: 2, straight: true, drop: 0}); t.box(2, 16 + b, 5, 4, 'knob', 4);
            t.add([[6, 26 + b], [12, 22 + b + s * .4], [22, 26 + b], [33, 27 + b], [41, 29 + b], [41, 36 + b], [7, 37 + b]], 'quilt', {r: 5, swell: 1.1, drop: 1, of: (x, v) => (floor(x / 6) + floor((v - b) / 5)) % 2 ? 'patch' : 'quilt', tone: (x, v) => x % 6 === 0 || (v - b) % 5 === 0 ? -.12 : 0}); t.add([[8, 24 + b], [13, 21 + b], [16, 25 + b], [11, 27 + b]], 'skin', {r: 2.4, base: .04, drop: 0}); // a foot, outside
            /* The sleepless one, upright. */
            t.add([[19, 11 + y], [28, 9 + y], [33, 13 + y], [32, 20 + y], [25, 23 + y], [19, 21 + y]], 'skin', {r: 5, drop: 2}); t.add([[20, 14 + y], [20, 18 + y], [16, 19 + y], [14, 17 + y], [16, 14 + y]], 'skin', {r: 2, base: .1, drop: 1});
            for (const [x, v, u] of [[21, 2, 18], [25, 0, 24], [30, 1, 27], [35, 4, 30], [37, 9, 32]]) t.add(low([[u - 1, 13 + y], [x, v + y + tired], [u + 5, 12 + y]]), 'hair', {r: 2, straight: true, base: (x % 3) * .05, drop: 0}); t.add([[21, 11 + y], [28, 8 + y], [34, 12 + y], [34, 18 + y], [31, 15 + y], [26, 12 + y]], 'hair', {r: 2.4, base: .02, drop: 0});
            const o = hurt ? 0 : 3 - tired + (act ? 1 : 0); if (o < 1) t.box(20, 15 + y, 5, 1, 'ink', 0); else { t.box(20, 13 + y, 5, o + 1, 'white', 5); t.box(21, 13 + y + (o > 2 ? 1 : 0), 2, min(2, o), 'ink', 0); t.box(20, 12 + y, 5, 1, 'skin', 1); } t.box(20, 17 + y + (o > 3 ? 1 : 0), 4, 1, 'quilt', 3); t.box(20, 20 + y, 3, 1, 'ink', 1); // rings under it
            t.add([[24, 23 + y], [27, 26 + y], [19, 28 + y + a], [14, 26 + y + a], [16, 23 + y + a]], 'shirt', {r: 2.4, base: .1, drop: 1}); t.box(13, 23 + y + a, 3, 4, 'skin', 4); t.add([[7, 17 + y + a], [14, 17 + y + a], [13, 24 + y + a], [8, 24 + y + a]], 'cup', {r: 2.4, straight: true, drop: 1}); t.box(8, 17 + y + a, 6, 1, 'ink', 1); if (!hurt) { t.box(9 + round(s), 13 + y + a, 1, 3, 'white', 2); t.box(12 - round(s), 12 + y + a, 1, 3, 'white', 2); }
        }
    });
    ['awake', 'awake1', 'awake2'].forEach((key, tired) => cast(key, awake(tired)));

    /* ---------- Wrong Way Home ---------- */
    /* A trunk that was packed once and never left. Moss, slippers, a light inside, and a hand with a cup of tea. */
    cast('stayed', {
        w: 46, h: 42, foot: [23, 27], wears: {trunk: 'teal', strap: 'wood', brass: 'gold', dark: 'ink', light: 'light', moss: 'green', slipper: 'rose', label: 'cream', red: 'red', hand: 'bone', cup: 'sky', snail: 'gold', curtain: 'wine'}, second: {trunk: 'rust', slipper: 'sky', curtain: 'navy', cup: 'red', strap: 'slate'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .4 ? -1 : 0, y = b + (hurt ? 1 : 0), k = round(s * 2), o = hurt ? 6 : act ? -3 : 0;
            for (const [x, n] of [[31 - k, 1], [13 + k, 0]]) { t.add([[x - 4, 37], [x + 4, 36], [x + 6, 40], [x - 6, 41]], 'slipper', {r: 2.6, base: n ? -.14 : .04, drop: 0}); t.box(x - 5, 37, 3, 2, 'hand', n ? 2 : 5); }
            t.add([[37, 20 + y], [43, 22 + y], [43, 35 + b], [38, 38 + b]], 'trunk', {r: 2, straight: true, base: -.2, drop: 0});
            /* Inside, between lid and trunk. */
            t.add([[6, 13 + y + o * .5], [40, 12 + y], [40, 24 + y], [7, 24 + y]], 'dark', {r: 2, straight: true, base: -.1, drop: 0}); t.box(9, 17 + y, 28, 6, 'light', hurt ? 0 : 2); t.box(19, 17 + y, 11, 6, 'light', hurt ? 1 : 4); t.line([[24, 14 + y], [24, 18 + y]], 'dark', 1, {bent: false}); t.add([[21, 20 + y], [23, 17 + y], [27, 17 + y], [29, 20 + y]], 'red', {r: 2, straight: true, drop: 0}); t.add([[31, 14 + y], [38, 13 + y], [38, 24 + y], [33, 24 + y]], 'curtain', {r: 2, drop: 0, tone: x => x % 3 === 0 ? -.16 : 0});
            t.add([[5, 22 + y], [39, 21 + y], [39, 38 + b], [6, 38 + b]], 'trunk', {r: 4, straight: true, drop: 0}); t.box(5, 22 + y, 34, 1, 'brass', 4); for (const x of [11, 30]) { t.add([[x, 22 + y], [x + 4, 22 + y], [x + 4, 38 + b], [x, 38 + b]], 'strap', {r: 2, straight: true, drop: 1}); t.box(x, 27 + y, 4, 4, 'brass', 4); t.box(x + 1, 28 + y, 2, 2, 'strap', 1); }
            t.add([[17, 27 + y], [27, 25 + y], [28, 32 + b], [18, 34 + b]], 'label', {r: 2, straight: true, drop: 1}); t.box(20, 28 + y, 5, 1, 'red', 3); t.box(20, 30 + y, 6, 1, 'dark', 3); t.box(34, 25 + y, 4, 4, 'red', 3); t.box(35, 26 + y, 2, 2, 'label', 5); t.add([[6, 33 + b], [10, 32 + b], [9, 37 + b], [6, 37 + b]], 'label', {r: 2, straight: true, base: -.1, drop: 0});
            for (const [x, v] of [[5, 22], [38, 22], [5, 35], [37, 35]]) { t.box(x, v + b, 3, 3, 'brass', 4); t.dot(x, v + b, 'brass', 5); }
            /* The lid, heavy with moss. */
            t.add(low([[4, 14 + y + o], [6, 7 + y + o], [13, 4 + y + o * .7], [35, 4 + y], [41, 8 + y], [42, 14 + y]]), 'trunk', {r: 5, swell: 1.1, straight: true, base: .02, drop: 2}); t.line([[4, 14 + y + o], [41, 14 + y]], 'brass', 4, {bent: false}); for (const x of [11, 30]) t.add(low([[x, 5 + y + o * .5], [x + 4, 4 + y + o * .4], [x + 4, 13 + y + o * .4], [x, 13 + y + o * .7]]), 'strap', {r: 2, straight: true, drop: 1});
            t.add(low([[16, 5 + y], [20, 1 + y], [28, 2 + y], [36, 1 + y], [41, 6 + y], [37, 10 + y], [32, 6 + y], [27, 8 + y], [21, 6 + y]]), 'moss', {r: 2.6, fuzz: .25, base: .02, drop: 1}); t.line([[33, 2 + y], [33, 0 + y]].map(([x, v]) => [x, max(0, v)]), 'moss', 4, {bent: false}); t.box(32, max(0, y), 3, 1, 'slipper', 4); t.add(ring(23, 3.4 + max(0, y), 2.4), 'snail', {r: 2, base: .06, drop: 0}); t.box(19, 5 + y, 4, 1, 'label', 4);
            /* The hand. */
            const a = act ? -4 : 0; t.add([[11, 20 + y], [9, 23 + y], [5, 22 + y + a], [4, 18 + y + a], [8, 17 + y + a * .5]], 'hand', {r: 2.4, base: .02, drop: 1}); t.add([[0, 13 + y + a], [7, 13 + y + a], [6, 19 + y + a], [1, 19 + y + a]], 'cup', {r: 2.4, straight: true, base: .02, drop: 1}); t.box(1, 13 + y + a, 5, 1, 'strap', 3); if (!hurt) t.box(3 + round(s * .8), 9 + y + a, 1, 3, 'hand', 2);
        }
    });

    /* ---------- The Greenhouse ---------- */
    /* A pumpkin that has grown into a prize pig. There was only one of them; it won. */
    cast('prize', {
        w: 47, h: 40, foot: [24, 25], wears: {gourd: 'rust', rib: 'gold', stem: 'green', snout: 'rose', ribbon: 'sky', white: 'snow', leaf: 'moss', ink: 'ink', brass: 'lemon', root: 'wood'}, second: {gourd: 'teal', rib: 'moss', ribbon: 'red', snout: 'gold', leaf: 'plum'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .4 ? -1 : 0, y = b + (hurt ? 4 : 0), k = s * 2, n = act ? -3 : 0;
            for (const [x, f, back] of [[36, 36 - k, 1], [21, 21 - k, 1], [39, 40 + k, 0], [17, 16 + k, 0]]) { t.add([[x - 3, 29], [x + 3, 29], [f + 2.4, 38], [f - 2, 38]], 'root', {r: 2.4, base: back ? -.18 : .06, drop: 0}); t.box(round(f) - 2, 37, 5, 3, 'ink', back ? 1 : 2); }
            t.line([[41, 16 + b], [45, 12 + b], [43, 8 + b], [40, 10 + b], [43, 14 + b]], 'stem', 4);
            t.add([[13, 18 + b], [19, 10 + b], [29, 7 + b], [39, 11 + b], [44, 20 + b], [41, 30 + b], [31, 34 + b], [20, 33 + b], [13, 27 + b]], 'gourd', {r: 11, swell: 1.05, drop: 0, folds: [[[[22, 9 + b], [18, 20 + b], [22, 33 + b]], 2, 1.1], [[[30, 7 + b], [30, 20 + b], [30, 34 + b]], 2, 1.1], [[[37, 10 + b], [41, 20 + b], [37, 32 + b]], 2, 1.1]], tone: (x, v) => grain(x, v >> 1, 2) > .9 ? .08 : 0});
            t.add([[25, 6 + b], [31, 4 + b], [37, 7 + b], [35, 10 + b], [28, 9 + b]], 'leaf', {r: 2, base: .06, drop: 1}); t.add(low([[27, 7 + b], [28, 2 + b], [32, 0 + b], [31, 4 + b], [32, 8 + b]]), 'stem', {r: 2, base: .06, drop: 1});
            /* Rosette: larger than necessary. */
            t.add([[28, 23 + b], [32, 23 + b], [31, 33 + b], [28, 31 + b], [26, 33 + b]], 'ribbon', {r: 2, base: -.06, drop: 1}); t.add([[32, 23 + b], [35, 22 + b], [37, 31 + b], [34, 30 + b], [32, 32 + b]], 'ribbon', {r: 2, base: .02, drop: 1}); t.add(ring(31.5, 19 + b, 6), 'ribbon', {r: 2.4, base: .02, drop: 1, tone: (x, v) => floor((Math.atan2(v - 19 - b, x - 31.5) / TAU + 1) * 12) % 2 ? .16 : -.12}); t.add(ring(31.5, 19 + b, 3.6), 'white', {r: 2, swell: .4, base: .08, drop: 0}); t.box(31, 17 + b, 1, 4, 'ink', 1); t.dot(30, 18 + b, 'ink', 1);
            /* Its head. */
            t.add([[5, 16 + y + n], [10, 12 + y + n], [18, 13 + y + n], [22, 20 + y + n], [19, 27 + y + n], [11, 29 + y + n], [5, 25 + y + n]], 'gourd', {r: 6, swell: 1.1, base: .04, drop: 2, folds: [[[[14, 12 + y + n], [15, 20 + y + n], [13, 29 + y + n]], 1.3, .8]]}); t.add([[2, 18 + y + n], [7, 17 + y + n], [8, 24 + y + n], [3, 25 + y + n]], 'snout', {r: 2.4, base: .04, drop: 1}); t.box(3, 20 + y + n, 1, 2, 'ink', 1); t.box(5, 20 + y + n, 1, 2, 'ink', 1);
            t.add([[14, 14 + y + n], [18, 7 + y + n], [22, 9 + y + n], [22, 16 + y + n], [18, 18 + y + n]], 'leaf', {r: 2.6, base: .06, drop: 1}); t.add([[9, 13 + y + n], [10, 7 + y + n], [14, 9 + y + n], [14, 13 + y + n]], 'leaf', {r: 2, base: -.06, drop: 0}); if (hurt) t.box(9, 18 + y, 4, 1, 'ink', 0); else { t.box(9, 17 + y + n, 3, 2, 'ink', 0); t.dot(9, 17 + y + n, 'white', 5); } t.line([[6, 26 + y + n], [9, 27 + y + n], [12, 25 + y + n]], 'ink', 1); t.box(4, 24 + y + n, 2, 2, 'brass', 4); // a ring, for the show
        }
    });

    /* ---------- Upstairs, Downstairs ---------- */
    /* All that reaches down here of the Lodger. One toe has come through. */
    cast('feet', {
        w: 47, h: 43, foot: [23, 27], wears: {leg: 'sky', stripe: 'navy', skin: 'skin', slipper: 'red', check: 'wine', wool: 'cream', sole: 'ink', cuff: 'sky'}, second: {leg: 'lemon', cuff: 'lemon', stripe: 'rust', slipper: 'green', check: 'teal'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', up = act ? [9, 0] : [max(0, round(s * 4)), max(0, round(-s * 4))];
            for (const [i, x] of [26, 5].entries()) {
                const u = up[1 - i], v = 27 - u, back = i === 0 ? -.12 : .03, q = hurt ? 2 : 0;
                t.add([[x + 7, 1], [x + 17, 1], [x + 16.5, v - 3], [x + 7.5, v - 3]], 'leg', {r: 4, straight: true, base: back, drop: 0, of: X => (X - x) % 4 < 1 ? 'stripe' : 'leg', folds: [[[[x + 15, 8], [x + 10, 13], [x + 9, 18]], 1.4, 1]]}); t.add([[x + 6, v - 6], [x + 18, v - 6], [x + 18, v - 2], [x + 6, v - 2]], 'cuff', {r: 2, base: back + .06, drop: 1});
                t.add([[x + 8, v - 2], [x + 16, v - 2], [x + 16, v + 5], [x + 7, v + 5]], 'skin', {r: 3, base: back, drop: 0});
                t.add([[x - 1, v + 9 + q], [x + 2, v + 4 + q], [x + 8, v + 1 + q], [x + 18, v + 2], [x + 19, v + 12], [x + 1, v + 13]], 'slipper', {r: 6, swell: 1.1, base: back, drop: 1, tone: (X, V) => ((X - x + 60) % 5 === 0 || (V - v + 60) % 5 === 0) ? -.18 : 0}); t.add([[x + 6, v + 1 + q], [x + 18, v], [x + 19, v + 4], [x + 7, v + 5 + q]], 'wool', {r: 2.2, fuzz: .2, base: back + .02, drop: 1});
                t.box(x, v + 13, 19, 2, 'sole', 1); t.box(x + 1, v + 13, 15, 1, 'sole', 3); if (i) { t.add([[x - 2, v + 7], [x + 3, v + 6], [x + 4, v + 11], [x - 1, v + 12]], 'skin', {r: 2.4, base: .08, drop: 0}); t.box(x - 2, v + 8, 2, 2, 'wool', 5); }
            }
        }
    });
    /* And what is upstairs of him: the head, on its pillow, going for a walk. */
    cast('head', {
        w: 47, h: 40, foot: [23, 25], wears: {pillow: 'bone', lace: 'snow', skin: 'skin', cap: 'sky', stripe: 'navy', beard: 'moss', ink: 'ink', white: 'snow', tassel: 'lemon', cheek: 'rose'}, second: {cap: 'lemon', stripe: 'rust', beard: 'plum', pillow: 'sky'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = round(s * .8), y = hurt ? 2 : b * .5;
            t.add([[2, 25], [9, 24], [23, 26], [37, 24], [45, 24], [43, 31], [46, 38], [36, 37], [22, 39], [9, 37], [1, 39], [4, 32]], 'pillow', {r: 7, swell: 1.1, drop: 0, folds: [[[[9, 26], [15, 32], [10, 37]], 1.6, 1], [[[38, 25], [33, 31], [38, 36]], 1.6, 1]]}); for (let x = 6; x < 44; x += 3) t.dot(x, 38 + (x % 2 ? -1 : 0), 'lace', 5);
            t.add([[12, 12 + y], [22, 8 + y], [32, 11 + y], [37, 20 + y], [35, 28 + y], [25, 32 + y], [14, 30 + y], [9, 25 + y], [10, 18 + y]], 'skin', {r: 9, swell: 1.1, drop: 2}); t.add([[27, 20 + y], [32, 18 + y], [34, 23 + y], [31, 27 + y], [28, 25 + y]], 'skin', {r: 2.4, base: .08, drop: 1}); t.box(30, 22 + y, 2, 2, 'skin', 1); // an ear, the size of a room
            t.add([[12, 16 + y], [12, 23 + y], [6, 25 + y], [1, 23 + y], [2, 18 + y], [7, 16 + y]], 'skin', {r: 4, swell: 1.2, base: .08, drop: 1}); t.box(2, 23 + y, 2, 1, 'skin', 1); t.box(15, 23 + y, 4, 3, 'cheek', 3);
            t.add([[5, 26 + y], [12, 23 + y], [20, 26 + y], [26, 24 + y], [22, 30 + y], [14, 29 + y], [7, 31 + y]], 'beard', {r: 2.6, base: .06, drop: 1, folds: [[[[8, 28 + y], [14, 26 + y], [22, 28 + y]], 1, .6]]}); if (act) t.box(11, 30 + y, 6, 3, 'ink', 1);
            if (hurt) t.box(14, 18 + y, 6, 1, 'ink', 0); else { t.box(14, 16 + y, 6, 3 + act, 'white', 5); t.box(14, 17 + y, 3, 2 + act, 'ink', 0); t.box(14, 16 + y, 6, 1 + !act, 'skin', 1); } t.add([[12, 14 + y], [17, 12 + y - act], [23, 14 + y], [18, 16 + y - act]], 'beard', {r: 2, base: .08, drop: 1});
            t.add(low([[11, 13 + y], [14, 6 + y], [22, 2 + y], [32, 2 + y], [40, 8 + y], [44, 17 + y + s], [39, 16 + y], [35, 14 + y], [24, 11 + y]]), 'cap', {r: 5, swell: 1.1, base: .02, drop: 2, of: (x, v) => (x * 2 + v) % 9 < 3 ? 'stripe' : 'cap'}); t.add([[10, 12 + y], [23, 9 + y], [36, 14 + y], [36, 18 + y], [23, 13 + y], [11, 16 + y]], 'lace', {r: 2, base: -.04, drop: 1}); t.add([[41, 16 + y + s], [46, 16 + y + s], [46, 21 + y + s], [41, 21 + y + s]], 'tassel', {r: 2.4, drop: 0});
        }
    });

    /* ---------- Elevator Music ---------- */
    /* The panel of the elevator in its Sunday uniform: floors for buttons, the folding gate for an arm. */
    cast('operator', {
        w: 47, h: 43, foot: [26, 27], wears: {coat: 'wine', trim: 'gold', panel: 'steel', light: 'light', gate: 'gold', glove: 'snow', skin: 'bone', hat: 'red', trousers: 'navy', shoe: 'ink', ink: 'ink', dial: 'cream'}, second: {coat: 'sea', hat: 'plum', gate: 'steel', trousers: 'wine', trim: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), out = act ? 0 : hurt ? 9 : 5, floorNow = floor(p * 4) % 4;
            for (const [x, f, n] of [[32, 34 - k, 1], [25, 24 + k, 0]]) { t.add([[x - 3, 31], [x + 3, 31], [f + 3, 40], [f - 2, 40]], 'trousers', {r: 2.4, straight: true, base: n ? -.14 : .04, drop: 0}); t.box(x, 32, 1, 8, 'trim', n ? 2 : 4); t.box(f - 4, 40, 8, 2, 'shoe', n ? 1 : 2); t.box(f - 4, 40, 5, 1, 'shoe', 5); }
            t.add([[21, 20 + y], [33, 18 + y], [39, 23 + y], [38, 33 + b], [21, 35 + b], [18, 28 + y]], 'coat', {r: 6, swell: 1.05, drop: 0}); t.box(20, 33 + b, 19, 2, 'trim', 3); t.box(20, 33 + b, 19, 1, 'trim', 5);
            t.add([[21, 20 + y], [30, 19 + y], [31, 32 + b], [21, 33 + b]], 'panel', {r: 2, straight: true, base: .02, drop: 1}); for (let i = 0; i < 4; i++) for (const x of [23, 27]) { const on = !hurt && i === 3 - floorNow && x === 23; t.box(x, 21 + i * 3 + y, 2, 2, on ? 'light' : 'ink', on ? 4 : 2); }
            /* The gate: laths that open and close. */
            const x0 = 21, x1 = 1 + out, n = 4, w = (x0 - x1) / n; for (let i = 0; i < n; i++) { const x = x1 + i * w; t.line([[x, 20 + y], [x + w, 31 + y]], 'gate', 2, {bent: false, thick: 1}); t.line([[x, 31 + y], [x + w, 20 + y]], 'gate', 4, {bent: false, thick: 2}); t.dot(x + w / 2, 25.5 + y, 'gate', 5); } t.box(x1, 18 + y, 2, 15, 'panel', 4); t.box(x1, 18 + y, 1, 15, 'panel', 5); t.add([[x1 - 1, 23 + y], [x1 + 4, 23 + y], [x1 + 4, 28 + y], [x1 - 1, 28 + y]].map(([x, v]) => [max(0, x), v]), 'glove', {r: 2, drop: 1});
            t.add([[34, 20 + y], [40, 21 + y], [44, 27 + y], [42, 31 + y], [37, 27 + y]], 'coat', {r: 2.6, base: .06, drop: 1}); t.line([[42, 31 + y], [44, 24 + y], [43, 19 + y]], 'gate', 4, {thick: 2}); t.box(41, 16 + y, 4, 4, 'ink', 3); t.add([[40, 28 + y], [45, 28 + y], [45, 33 + y], [40, 33 + y]], 'glove', {r: 2, drop: 0}); t.add([[31, 18 + y], [39, 19 + y], [41, 23 + y], [33, 22 + y]], 'trim', {r: 2, base: .04, drop: 1, tone: x => x % 2 ? -.16 : 0});
            /* A long polite face under an indicator. */
            t.add([[22, 9 + y], [31, 8 + y], [33, 14 + y], [30, 20 + y], [23, 21 + y], [21, 16 + y]], 'skin', {r: 4, drop: 1}); t.add([[22, 11 + y], [22, 15 + y], [17, 16 + y], [16, 14 + y]], 'skin', {r: 2, base: .1, drop: 1}); if (hurt) t.box(23, 12 + y, 4, 1, 'ink', 0); else { t.box(23, 11 + y, 4, 1 + act * 2, 'ink', 0); t.box(23, 10 + y, 4, 1, 'skin', 1); } t.box(23, 18 + y, 3, 1, 'ink', 1); t.line([[30, 9 + y], [29, 15 + y], [25, 20 + y]], 'ink', 2);
            t.add(low([[19, 9 + y], [20, 3 + y], [25, 0 + y], [32, 1 + y], [35, 8 + y]]), 'hat', {r: 4, straight: true, swell: 1.05, drop: 1}); t.box(19, 8 + y, 16, 2, 'trim', 4); t.add(low([[21, 7 + y], [22, 3 + y], [27, 1 + y], [31, 3 + y], [32, 7 + y]]), 'dial', {r: 2, swell: .3, base: .02, drop: 0}); const d = -PI + (act ? .5 : 1.2 + s * .4); t.line([[27, 6 + y], [27 + cos(d) * 4, max(1, 6 + y + sin(d) * 4)]], 'hat', 3, {bent: false});
        }
    });

    /* ---------- Opposites ---------- */
    /* A magnet, still in love. The poles are its shoes; it carries the old letter, and a candle where others have a head. Which half is red changes. */
    const flame = other => ({
        w: 46, h: 43, foot: [23, 27], wears: {near: other ? 'sky' : 'red', far: other ? 'red' : 'navy', steel: 'steel', wax: 'cream', fire: 'light', letter: 'bone', seal: 'wine', iron: 'ink', rose: 'rose', stem: 'green'}, second: {near: other ? 'lemon' : 'teal', far: other ? 'teal' : 'rust', seal: 'plum'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), k = [max(0, round(s * 2)), max(0, round(-s * 2))], w = hurt ? 2 : 0;
            t.add([[23, 9 + y], [33, 11 + y], [40 + w, 19 + y], [40 + w, 34 - k[1]], [31 + w, 34 - k[1]], [31 + w, 22 + y], [27, 18 + y], [23, 17 + y]], 'far', {r: 4.4, swell: 1.1, drop: 0}); t.add([[31 + w, 33 - k[1]], [40 + w, 33 - k[1]], [41 + w, 41 - k[1]], [30 + w, 41 - k[1]]], 'steel', {r: 3, straight: true, base: -.08, drop: 0});
            t.add([[24, 9 + y], [13, 11 + y], [7 - w, 19 + y], [7 - w, 34 - k[0]], [16 - w, 34 - k[0]], [16 - w, 22 + y], [20, 18 + y], [24, 17 + y]], 'near', {r: 4.4, swell: 1.1, base: .02, drop: 0}); t.add([[7 - w, 33 - k[0]], [16 - w, 33 - k[0]], [17 - w, 41 - k[0]], [6 - w, 41 - k[0]]], 'steel', {r: 3, straight: true, base: .04, drop: 0});
            for (const [x, v] of [[7 - w, 38], [11 - w, 40], [15 - w, 37], [32 + w, 39], [37 + w, 37], [40 + w, 40]]) t.line([[x, v - (x < 20 ? k[0] : k[1])], [x + (x % 2 ? 1 : -1), v + 2 - (x < 20 ? k[0] : k[1])]], 'iron', 2, {bent: false}); // filings that will not let go
            /* A collar of filings, a candle, a flame. */
            t.add([[16, 14 + y], [23, 12 + y], [31, 14 + y], [30, 20 + y], [26, 25 + y], [22, 27 + y], [18, 22 + y]], 'iron', {r: 3, fuzz: .4, base: .06, drop: 2, tone: (x, v) => (x * 3 + v) % 4 === 0 ? .2 : 0});
            t.add(low([[18, 7 + y], [28, 7 + y], [29, 15 + y], [24, 17 + y], [17, 15 + y]]), 'wax', {r: 4, drop: 1, folds: [[[[26, 8 + y], [26, 15 + y]], 1.2, .8]]}); t.box(17, 8 + y, 2, 5, 'wax', 4); if (hurt) { t.line([[23, 7 + y], [24, 4 + y]], 'iron', 2, {bent: false}); t.box(24, 1 + y, 1, 2, 'steel', 3); } else { const h = act ? -1 : 1; t.add(low([[21, 8 + y], [20, 5 + y], [23 + s, 0 + h + y], [27, 5 + y], [26, 8 + y]]), 'fire', {r: 3, base: .02, drop: 0}); t.box(23, 5 + y, 2, 3, 'fire', 5); }
            if (hurt) t.box(18, 11 + y, 4, 1, 'iron', 0); else { t.box(18, 11 + y, 4, 1, 'iron', 0); t.box(18, 10 + y - act, 4, 1, 'iron', 2); }
            /* The letter, and a rose that has seen better days. */
            const a = act ? -4 : 0; t.line([[13, 20 + y], [8, 25 + y + a * .5], [8, 23 + y + a]], 'near', 2, {thick: 2}); t.add([[0, 16 + y + a], [12, 14 + y + a], [13, 22 + y + a], [1, 24 + y + a]], 'letter', {r: 2, straight: true, drop: 1}); t.line([[0, 16 + y + a], [7, 20 + y + a], [12, 14 + y + a]], 'letter', 2, {bent: false}); t.box(5, 19 + y + a, 3, 3, 'seal', 3); t.dot(5, 19 + y + a, 'seal', 5);
            t.line([[35, 22 + y], [39, 26 + y], [41, 18 + y]], 'stem', 3); t.add(ring(41.5, 14.5 + y + (hurt ? 4 : 0), 3.4), 'rose', {r: 3, drop: 0}); t.box(41, 14 + y + (hurt ? 4 : 0), 2, 1, 'rose', 1);
        }
    });
    cast('flame', flame(false)); cast('flameOther', flame(true));

    /* ---------- The Snow Globe ---------- */
    /* A mitten somebody lost, grown into a small elephant: the thumb is its trunk, and the string still leads to the other one. */
    cast('mitten', {
        w: 47, h: 40, foot: [25, 25], wears: {wool: 'red', band: 'cream', cuff: 'cream', string: 'rust', button: 'navy', snow: 'snow', foot: 'wine', ink: 'ink', ear: 'rose'}, second: {wool: 'sea', band: 'lemon', cuff: 'lemon', ear: 'sky', foot: 'navy', string: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 4 : 0), k = s * 1.8, knit = (x, v) => (x + (v % 2)) % 3 === 0 ? -.12 : 0, n = act ? -8 : 0;
            t.line([[41, 11 + b], [45, 7 + b], [43, 3 + b], [46, 1]], 'string', 4);
            for (const [x, f, back] of [[33, 33 - k, 1], [21, 21 - k, 1], [37, 38 + k, 0], [16, 15 + k, 0]]) { t.add([[x - 4, 27], [x + 4, 27], [f + 4, 38], [f - 4, 38]], 'wool', {r: 3.4, base: back ? -.18 : .04, drop: 0, tone: knit}); t.box(round(f) - 4, 37, 8, 2, 'foot', back ? 1 : 3); }
            const snowy = (x, v) => { const q = v - b; return q === 21 || q === 28 ? 'band' : q > 21 && q < 28 && (abs((x + 60) % 8 - 4) === abs(q - 24) || (x + 60) % 8 === 4 && q % 2) ? 'band' : 'wool'; };
            t.add([[12, 18 + b], [18, 11 + b], [28, 9 + b], [38, 11 + b], [43, 19 + b], [42, 29 + b], [35, 33 + b], [20, 33 + b], [12, 28 + b]], 'wool', {r: 9, swell: 1.05, drop: 0, tone: knit, of: snowy});
            t.add([[36, 9 + b], [41, 9 + b], [46, 18 + b], [45, 29 + b], [40, 32 + b], [38, 20 + b]], 'cuff', {r: 3, swell: 1.1, base: .02, drop: 1, tone: (x, v) => v % 2 ? -.12 : 0}); for (const [x, v] of [[45, 33], [42, 36], [46, 37]]) t.box(x - round(s), v, 2, 2, 'snow', 4);
            /* Head, ear, trunk. */
            const trunk = [[8, 14 + y], [3, 18 + y + n * .4], [1, 25 + y + n], [4, 31 + y + n * 1.6], [8, 30 + y + n * 1.6], [6, 26 + y + n], [9, 22 + y + n * .4], [14, 22 + y]]; t.add(trunk, 'wool', {r: 3, swell: 1.1, base: .06, drop: 1, tone: (x, v) => v % 3 === 0 ? -.16 : 0}); t.box(4, 29 + y + n * 1.6, 5, 2, 'band', 4);
            t.add([[6, 15 + y], [10, 8 + y], [18, 6 + y], [24, 11 + y], [24, 20 + y], [17, 24 + y], [9, 22 + y]], 'wool', {r: 6, swell: 1.1, base: .03, drop: 2, tone: knit}); t.add([[17, 8 + y], [24, 6 + y], [30, 11 + y], [30, 20 + y], [25, 24 + y], [19, 18 + y]], 'ear', {r: 4, swell: 1.05, base: -.02, drop: 2, tone: knit, folds: [[[[21, 10 + y], [26, 14 + y], [25, 21 + y]], 1.4, .9]]});
            if (hurt) { t.line([[10, 13 + y], [13, 16 + y]], 'ink', 0, {bent: false}); t.line([[13, 13 + y], [10, 16 + y]], 'ink', 0, {bent: false}); } else { t.box(10, 13 + y, 3, 3, 'button', 1); t.dot(10, 13 + y, 'button', 5); t.dot(12, 15 + y, 'button', 3); } t.add(low([[10, 9 + y], [13, 3 + y], [18, 4 + y], [20, 8 + y]]), 'snow', {r: 2.6, drop: 1}); if (act) for (const [x, v] of [[2, 8], [7, 5], [0, 12]]) t.box(x, v, 2, 2, 'snow', 5);
        }
    });

    /* ---------- The Fun House ---------- */
    /* You must be this tall. A sawn-out giraffe on wheels with a ruler for a neck, and one board less after every bite. */
    const tall = left => {
        const long = left * 4.4, h = round(26 + long), top = round(long);
        return {
            w: 44, h, foot: [23, h - 15], wears: {hide: 'gold', spot: 'wood', rule: 'cream', ink: 'ink', slat: 'red', wheel: 'red', board: 'teal', horn: 'wood', white: 'snow', bolt: 'steel', scarf: 'plum'}, second: {hide: 'sky', spot: 'plum', slat: 'lemon', wheel: 'lemon', board: 'wine', scarf: 'red'},
            paint(t, {p = 0, mood = 'calm'}) {
                const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 2 : 0, lean = hurt ? 2 : act ? -1 : round(s * .6), u = h - 26;
                t.box(7, 20 + u, 33, 2, 'board', 4); t.box(7, 22 + u, 33, 1, 'board', 1); for (const x of [12, 34]) { t.add(ring(x, 22.4 + u, 3), 'wheel', {r: 2.4, drop: 0}); t.dot(x - .5 + cos(p * TAU) * 1.6, 22 + u + sin(p * TAU) * 1.6, 'white', 5); }
                for (const x of [18, 23, 32, 36]) t.box(x, 15 + u, 2, 5, 'hide', x % 2 ? 2 : 4); t.add([[16, 11 + u], [30, 9 + u], [38, 12 + u], [39, 18 + u], [17, 18 + u]], 'hide', {r: 4, straight: true, drop: 0, of: (x, v) => grain(x / 3 | 0, (v - u) / 3 | 0, 3) > .6 ? 'spot' : 'hide'}); t.line([[38, 12 + u], [42, 14 + u], [41, 18 + u + s * .6]], 'spot', 3);
                /* The neck: boards, screwed one on another, and the ruler. */
                const boards = max(1, left + 1); for (let i = 0; i < boards; i++) { const v = 14 + u - (i + 1) * ((long + 5) / boards), q = (i % 2 ? 1 : 0) + lean * (i + 1) / boards; t.add([[15 + q, v], [25 + q, v], [25 + q, v + (long + 5) / boards + .6], [15 + q, v + (long + 5) / boards + .6]], 'hide', {r: 2.4, straight: true, drop: 0, of: (x, w) => x - q > 19 && grain(x / 3 | 0, w / 3 | 0, 5) > .6 ? 'spot' : 'hide'}); t.box(round(15 + q), round(v), 3, max(1, round((long + 5) / boards)), 'rule', 4); t.box(round(15 + q), round(v) + 1, 2, 1, 'ink', 1); t.box(round(23 + q), round(v) + 1, 1, 1, 'bolt', 5); }
                t.box(3 + lean, 12 + y, 13, 2, 'slat', 3); t.box(3 + lean, 12 + y, 13, 1, 'slat', 5); t.box(2 + lean, 10 + y, 2, 6, 'slat', 3); // the slat that measures
                /* Head in profile: painted, and rather proud of it. */
                t.add([[14 + lean, 3 + y], [24 + lean, 2 + y], [27 + lean, 8 + y], [24 + lean, 14 + y], [16 + lean, 13 + y], [6 + lean, 12 + y], [4 + lean, 8 + y], [9 + lean, 6 + y]], 'hide', {r: 4, swell: 1.1, base: .04, drop: 2}); t.add([[4 + lean, 7 + y], [10 + lean, 6 + y], [11 + lean, 12 + y], [5 + lean, 12 + y]], 'rule', {r: 2.4, drop: 0}); t.box(5 + lean, 8 + y, 1, 2, 'ink', 1); t.box(5 + lean, 11 + y, 6, 1, 'ink', 2);
                t.box(17 + lean, y, 2, 4, 'horn', 3); t.box(22 + lean, y, 2, 4, 'horn', 2); t.box(17 + lean, max(0, y - 1), 2, 2, 'slat', 4); t.box(22 + lean, max(0, y - 1), 2, 2, 'slat', 3); t.add([[24 + lean, 4 + y], [31 + lean, 3 + y], [30 + lean, 7 + y], [25 + lean, 8 + y]], 'hide', {r: 2, base: .06, drop: 1}); t.box(21 + lean, 9 + y, 3, 2, 'spot', 2);
                if (hurt) t.box(14 + lean, 6 + y, 5, 1, 'ink', 0); else { t.box(14 + lean, 5 + y, 5, 3, 'white', 5); t.box(14 + lean, 6 + y, 2, 2, 'ink', 0); t.box(13 + lean, 5 + y, 6, 1, 'ink', 1); }
                t.add([[14 + lean, 14 + y], [26 + lean, 13 + y], [27 + lean, 17 + y], [15 + lean, 18 + y]], 'scarf', {r: 2, base: .06, drop: 1}); if (h > 32) t.add([[24 + lean, 16 + y], [29 + lean, 17 + y], [31 + lean + s * .6, 26 + y], [27 + lean + s * .6, 25 + y]], 'scarf', {r: 2, base: .02, drop: 1});
            }
        };
    };
    for (let left = 0; left < 5; left++) cast(`thistall${left}`, tall(left)); cast('thistall', tall(3));

    /* ---------- The Unbuilt Street ---------- */
    /* A table that draws by itself: a lamp to think with, set squares for wings, and the street it has in mind on its back. */
    cast('planner', {
        w: 47, h: 43, foot: [24, 27], wears: {wood: 'wood', sheet: 'navy', line: 'snow', square: 'sea', lamp: 'red', light: 'light', arm: 'steel', pencil: 'lemon', roll: 'bone', ink: 'ink', brass: 'gold'}, second: {sheet: 'wine', lamp: 'green', square: 'rose', wood: 'slate', pencil: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = s * 2.4, n = act ? 5 : hurt ? 4 : 0;
            for (const [x, f, back] of [[36, 32 - k, 1], [18, 24 - k, 1], [38, 42 + k, 0], [16, 12 + k, 0]]) { t.line([[x, 25 + b], [f, 40]], 'wood', back ? 1 : 4, {bent: false, thick: 2}); t.line([[x + 1, 25 + b], [f + 1, 40]], 'wood', back ? 1 : 2, {bent: false}); t.box(round(f) - 2, 40, 5, 2, 'brass', back ? 2 : 4); } t.line([[18, 33], [38, 33]], 'wood', 2, {bent: false});
            t.add([[30, 15 + b], [40, 5 + b], [46, 3 + b], [44, 18 + b], [38, 22 + b]], 'square', {r: 2, straight: true, swell: .6, drop: 0}); t.add([[37, 14 + b], [41, 9 + b], [41, 16 + b], [38, 17 + b]], 'ink', {r: 2, straight: true, base: -.1, drop: 0});
            /* The board, tilted, and the drawing on it. */
            t.add([[10, 26 + b], [31, 12 + b], [45, 18 + b], [27, 33 + b]], 'wood', {r: 2, straight: true, base: -.04, drop: 1}); t.add([[12, 25 + b], [31, 13 + b], [43, 18 + b], [27, 30 + b]], 'sheet', {r: 2, swell: .3, straight: true, base: -.04, drop: 0}); t.line([[17, 26 + b], [34, 15 + b]], 'line', 2, {bent: false}); t.line([[23, 28 + b], [38, 17 + b]], 'line', 2, {bent: false}); for (const [x, v] of [[21, 21], [26, 18], [31, 19]]) { t.box(x, v + b, 4, 4, 'line', 4); t.box(x + 1, v + 1 + b, 2, 3, 'sheet', 2); } t.box(10, 27 + b, 17, 2, 'wood', 4);
            t.add([[25, 32 + b], [44, 19 + b], [46, 22 + b], [28, 35 + b]], 'roll', {r: 2.4, straight: true, base: -.04, drop: 0}); t.box(26, 32 + b, 3, 3, 'ink', 1);
            /* The nearer wing, and the pencil that never rests. */
            t.add([[22, 17 + y], [30, 2 + y], [36, 14 + y]].map(([x, v]) => [x, max(1, v)]), 'square', {r: 3, straight: true, swell: .6, base: .04, drop: 1}); t.add([[27, 13 + y], [30, 7 + y], [33, 13 + y]], 'sheet', {r: 2, straight: true, base: -.1, drop: 0}); for (const x of [24, 27, 30, 33]) t.box(x, 15 + y, 1, 1, 'ink', 1);
            /* The lamp: neck, joint, hood. */
            t.line([[20, 24 + b], [23, 15 + y + n * .4], [15, 6 + y + n]], 'arm', 3, {bent: false, thick: 2}); t.line([[20, 23 + b], [23, 14 + y + n * .4], [15, 5 + y + n]], 'arm', 5, {bent: false}); t.box(22, 13 + y + n * .4, 3, 3, 'brass', 4); t.add(low([[11, 3 + y + n], [18, 1 + y + n], [20, 7 + y + n], [14, 14 + y + n], [3, 16 + y + n], [2, 11 + y + n]]), 'lamp', {r: 5, swell: 1.1, base: .02, drop: 2}); t.add([[2, 12 + y + n], [13, 13 + y + n], [12, 17 + y + n], [3, 18 + y + n]], 'light', {r: 2, base: hurt ? -.3 : act ? .14 : 0, drop: 0}); t.box(12, 6 + y + n, 3, 1, 'ink', 1);
            const q = 24 + round(s * 2) + (act ? 2 : 0); t.line([[9, q - 1], [3, q + 6]], 'pencil', 3, {bent: false, thick: 3}); t.line([[9, q - 1], [3, q + 6]], 'pencil', 5, {bent: false}); t.box(1, q + 8, 2, 2, 'ink', 1); t.box(8, q - 3, 4, 3, 'lamp', 4); t.line([[12, q - 1], [17, 26 + b]], 'arm', 3, {bent: false});
        }
    });
});

/* The snow globe, the museum, the greenhouse and others for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max, min} = Math, TAU = PI * 2, low = list => list.map(([x, y]) => [x, max(1, y)]);

    /* Skis, camera, three jackets; has photographed everything and seen none of it. */
    cast('tourist', {
        w: 46, h: 43, foot: [23, 27], wears: {coat: 'rust', stripe: 'cream', pants: 'sea', hat: 'red', fluff: 'snow', skin: 'skin', camera: 'ink', glass: 'sky', ski: 'lemon', boot: 'ink', bag: 'green', map: 'bone', steel: 'steel'}, second: {coat: 'plum', hat: 'green', ski: 'rose', bag: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), a = act ? -2 : 0;
            t.line([[35, 38 + b], [41, 3 + b], [39, 1]], 'ski', 3, {bent: false, thick: 2}); t.line([[38, 38 + b], [44, 5 + b], [42, 2]], 'ski', 4, {bent: false, thick: 2}); t.line([[37, 24 + b], [43, 25 + b]], 'camera', 2, {bent: false, thick: 2});
            for (const [x, f, n] of [[27, 28 - k, 1], [19, 18 + k, 0]]) { t.add([[x - 3, 31], [x + 4, 31], [f + 4, 39], [f - 2, 39]], 'pants', {r: 3, base: n ? -.14 : .04, drop: 0}); t.box(f - 5, 39, 10, 3, 'boot', n ? 1 : 2); t.box(f - 5, 39, 7, 1, 'boot', 4); }
            t.add([[28, 18 + y], [36, 19 + y], [38, 28 + b], [35, 34 + b], [28, 33 + b]], 'bag', {r: 4, swell: 1.1, drop: 0}); t.box(30, 25 + b, 7, 1, 'bag', 1); t.add([[30, 14 + y], [37, 15 + y], [37, 19 + y], [29, 19 + y]], 'map', {r: 2, drop: 0});
            t.add([[15, 21 + y], [22, 17 + y], [30, 19 + y], [33, 27 + b], [30, 35 + b], [16, 35 + b], [12, 29 + y]], 'coat', {r: 7, swell: 1.15, drop: 1, folds: [[[[13, 26 + y], [22, 27 + y], [32, 25 + y]], 1.5, .9], [[[13, 31 + b], [22, 32 + b], [32, 31 + b]], 1.5, .9]]}); t.line([[25, 18 + y], [27, 26 + y], [26, 34 + b]], 'stripe', 4, {thick: 2});
            t.add([[13, 10 + y], [23, 8 + y], [28, 12 + y], [27, 19 + y], [21, 21 + y], [13, 19 + y]], 'skin', {r: 4, drop: 1}); t.add([[21, 17 + y], [29, 15 + y], [31, 20 + y], [24, 23 + y], [15, 22 + y], [14, 19 + y]], 'stripe', {r: 2.4, base: .04, drop: 1, tone: x => x % 4 === 0 ? -.2 : 0});
            /* The camera stands before the face, always. */
            t.add([[6, 11 + y + a], [15, 10 + y + a], [16, 18 + y + a], [7, 19 + y + a]], 'camera', {r: 2, straight: true, base: .06, drop: 1}); t.box(8, 9 + y + a, 5, 2, 'camera', 4); t.add([[1, 12 + y + a], [7, 11 + y + a], [7, 18 + y + a], [1, 18 + y + a]], 'steel', {r: 3, straight: true, base: -.04, drop: 1}); t.box(0, 13 + y + a, 2, 5, 'glass', hurt ? 1 : 4); if (act) t.box(8, 7 + y + a, 4, 2, 'glass', 5); else t.box(8, 7 + y + a, 4, 2, 'steel', 3);
            t.add([[18, 22 + y], [22, 27 + y], [15, 28 + y], [9, 23 + y + a], [10, 19 + y + a], [14, 21 + y + a]], 'coat', {r: 2.6, base: .1, drop: 2}); t.add([[7, 16 + y + a], [12, 16 + y + a], [13, 21 + y + a], [8, 21 + y + a]], 'pants', {r: 2, base: .1, drop: 1});
            t.add(low([[12, 11 + y], [13, 5 + y], [20, 2 + y], [28, 5 + y], [29, 12 + y], [20, 10 + y]]), 'hat', {r: 4, drop: 1, tone: (x, v) => (v - y) % 4 === 0 ? .2 : 0}); t.add([[11, 10 + y], [20, 8 + y], [30, 11 + y], [29, 14 + y], [20, 12 + y], [12, 13 + y]], 'fluff', {r: 2, fuzz: .15, drop: 1}); t.box(18, max(0, y), 5, 3, 'fluff', 4); t.add([[25, 13 + y], [30, 13 + y], [31, 20 + y], [27, 20 + y]], 'hat', {r: 2, base: .04, drop: 1});
        }
    });

    /* Somebody else was to be the reindeer. The antlers are branches, tied on, and the nose is a bulb on a string. */
    cast('understudy', {
        w: 46, h: 42, foot: [24, 27], wears: {hide: 'wood', belly: 'cream', horn: 'wood', bulb: 'red', cord: 'ink', wreath: 'green', berry: 'red', brass: 'lemon', cloth: 'sea', ink: 'ink', white: 'snow'}, second: {hide: 'slate', wreath: 'rose', bulb: 'lemon', cloth: 'wine'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 4 : 0), k = s * 2.4, n = act ? 2 : 0;
            for (const [x, f, base] of [[36, 36 - k, -.18], [22, 22 - k, -.18], [39, 40 + k, .02], [18, 17 + k, .02]]) { t.add([[x - 2, 26], [x + 3, 26], [f + 2, 38], [f - 1.4, 38]], 'hide', {r: 2.4, straight: true, base, drop: 0}); t.box(round(f) - 2, 38, 5, 3, 'cord', base < 0 ? 1 : 2); }
            t.add([[40, 19 + b], [45, 16 + b], [45, 22 + b], [41, 24 + b]], 'belly', {r: 2, base: .04, drop: 0});
            t.add([[17, 18 + y * .6], [26, 17 + b], [38, 16 + b], [43, 21 + b], [42, 28 + b], [34, 31 + b], [22, 31 + b], [16, 27 + b]], 'hide', {r: 7, swell: 1.1, drop: 1}); t.add([[25, 15 + b], [36, 14 + b], [38, 24 + b], [35, 27 + b], [27, 27 + b], [24, 24 + b]], 'cloth', {r: 3, drop: 1, tone: (x, v) => (v - b) % 5 === 0 ? .18 : 0}); t.line([[25, 26 + b], [37, 26 + b]], 'brass', 4, {bent: false}); for (const [x, v] of [[29, 19], [33, 22], [28, 23], [34, 17]]) t.box(x, v + b, 1, 1, 'brass', 5);
            t.add([[15, 25 + y * .5], [12, 17 + y + n], [15, 12 + y + n], [21, 13 + y + n], [25, 21 + y * .5], [23, 28 + y * .5]], 'hide', {r: 4, base: .02, drop: 1}); t.add([[12, 20 + y + n], [18, 22 + y * .7], [25, 19 + y * .7], [26, 23 + y * .7], [18, 27 + y * .7], [12, 24 + y + n]], 'wreath', {r: 2.4, fuzz: .3, base: .04, drop: 1}); for (const [x, v] of [[14, 22], [19, 24], [23, 21]]) t.box(x, v + y * .7, 2, 2, 'berry', 4); t.box(16, 26 + y * .7, 3, 3, 'brass', 4);
            t.add([[13, 9 + y + n], [19, 8 + y + n], [22, 13 + y + n], [18, 19 + y + n], [10, 21 + y + n], [4, 20 + y + n], [4, 16 + y + n], [9, 13 + y + n]], 'hide', {r: 4, swell: 1.1, base: .05, drop: 2}); t.add([[4, 17 + y + n], [9, 16 + y + n], [10, 21 + y + n], [4, 21 + y + n]], 'belly', {r: 2, drop: 0, line: false});
            t.add(ring(3.5, 16.5 + y + n, 2.9), 'bulb', {r: 3, base: hurt ? -.14 : act ? .14 : .02, drop: 1}); t.line([[6, 15 + y + n], [12, 15 + y + n], [18, 17 + y + n], [21, 13 + y + n]], 'cord', 2); if (hurt) t.box(12, 12 + y, 4, 1, 'ink', 0); else { t.box(12, 11 + y + n, 3, 3, 'white', 5); t.box(12, 12 + y + n, 2, 2, 'ink', 0); }
            t.add([[19, 10 + y + n], [26, 9 + y + n], [25, 13 + y + n], [20, 14 + y + n]], 'hide', {r: 2, base: .1, drop: 1});
            /* Branches: one has a leaf, one leans. */
            const h = max(-1, y + n); for (const [list, tone] of [[[[17, 9 + h], [16, 5 + h], [11, 1 + h]], 4], [[[16, 6 + h], [13, 6 + h], [9, 5 + h]], 3], [[[19, 9 + h], [23, 5 + h], [23, 1 + h]], 4], [[[22, 6 + h], [27, 4 + h], [30, 1 + h]], 3]]) t.line(list.map(([x, v]) => [x, max(1, v)]), 'horn', tone, {thick: 2}); t.box(29, max(1, 2 + h), 3, 2, 'wreath', 4); t.line([[13, 9 + h], [17, 11 + h], [22, 9 + h]], 'brass', 4);
        }
    });

    /* A snow shovel that has pushed so much that it has become a plow, or a very broad duck. */
    cast('shovel', {
        w: 46, h: 41, foot: [25, 26], wears: {blade: 'sea', edge: 'steel', stick: 'wood', grip: 'ink', scarf: 'red', boot: 'navy', snow: 'snow', ink: 'ink', mitt: 'cream'}, second: {blade: 'gold', scarf: 'teal', boot: 'wine'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), a = act ? 2 : 0;
            for (const [x, f, n] of [[33, 34 - k, 1], [27, 25 + k, 0]]) { t.add([[x - 2, 30], [x + 3, 30], [f + 3, 38], [f - 2, 38]], 'boot', {r: 2.4, base: n ? -.1 : .06, drop: 0}); t.box(f - 4, 38, 9, 3, 'boot', n ? 1 : 2); t.box(f - 4, 38, 6, 1, 'boot', 5); }
            t.line([[29, 24 + y], [36, 11 + y], [40, 3 + y]].map(([x, v]) => [x, max(1, v)]), 'stick', 3, {bent: false, thick: 3}); t.line([[30, 23 + y], [36, 11 + y], [40, 3 + y]].map(([x, v]) => [x, max(1, v)]), 'stick', 5, {bent: false}); t.add(low([[35, 1 + y], [45, 5 + y], [44, 8 + y], [34, 4 + y]]), 'grip', {r: 2, base: .08, drop: 0});
            t.add([[21, 15 + y], [30, 14 + y], [36, 20 + y], [37, 29 + b], [31, 34 + b], [21, 33 + b]], 'blade', {r: 6, swell: 1.1, base: -.14, drop: 0}); t.line([[31, 18 + y], [38, 21 + y], [40, 27 + y]], 'mitt', 3, {thick: 2}); t.box(38, 27 + y, 4, 4, 'mitt', 4);
            /* The blade, curved, a little snow riding on it. */
            t.add([[12, 9 + y + a], [23, 11 + y], [30, 17 + y], [29, 27 + b], [24, 34 + b], [13, 37 + b], [3, 37], [6, 31 + b], [9, 23 + y + a], [8, 14 + y + a]], 'blade', {r: 8, swell: 1.1, base: .02, drop: 2, folds: [[[[14, 11 + y + a], [15, 21 + y], [11, 33 + b]], 1.8, .9], [[[21, 13 + y], [23, 22 + y], [18, 33 + b]], 1.8, .9]]});
            t.add([[7, 32 + b], [18, 33 + b], [15, 38], [3, 39], [0, 38]], 'edge', {r: 2, base: .06, drop: 1}); t.add([[0, 35], [4, 30 - a], [9, 29 - a], [13, 33], [9, 38], [1, 39]], 'snow', {r: 4, drop: 0}); t.box(1 + k, 27 - a, 2, 2, 'snow', 4); if (act) for (const [x, v] of [[2, 22], [5, 18], [0, 17]]) t.box(x, v, 2, 2, 'snow', 5);
            if (hurt) t.box(10, 19 + y, 5, 1, 'ink', 0); else { t.box(9, 16 + y + a, 5, 4, 'snow', 5); t.box(9, 17 + y + a, 3, 3, 'ink', 0); t.box(9, 16 + y + a, 5, 1, 'blade', 1); }
            t.add([[22, 9 + y], [31, 11 + y], [36, 18 + y], [32, 20 + y], [27, 16 + y], [21, 13 + y]], 'scarf', {r: 2.4, base: .04, drop: 1, tone: (x, v) => (x + v) % 5 < 2 ? -.18 : 0}); t.add([[33, 17 + y], [39, 15 + y + s], [44, 17 + y + s], [43, 21 + y + s], [35, 21 + y]], 'scarf', {r: 2, drop: 1, tone: x => x % 4 < 1 ? -.2 : 0});
        }
    });

    /* Nobody has ever rung for them. They come anyway, with a cover on the tray and a cover on the head. */
    cast('butler', {
        w: 46, h: 43, foot: [27, 27], wears: {tail: 'ink', shirt: 'snow', vest: 'wine', silver: 'steel', glove: 'bone', trousers: 'slate', shoe: 'ink', bow: 'plum', shade: 'gold', light: 'light', ink: 'ink'}, second: {tail: 'navy', vest: 'gold', shade: 'rose', bow: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), a = act ? -5 : 0;
            for (const [x, f, n] of [[33, 35 - k, 1], [26, 25 + k, 0]]) { t.add([[x - 2, 29], [x + 3, 29], [f + 3, 40], [f - 1, 40]], 'trousers', {r: 2.4, straight: true, base: n ? -.14 : .04, drop: 0}); t.box(f - 4, 40, 8, 2, 'shoe', n ? 1 : 2); t.box(f - 4, 40, 5, 1, 'shoe', 5); }
            t.add([[24, 18 + y], [33, 16 + y], [38, 22 + y], [40, 31 + b], [45, 38 + s], [39, 37], [35, 30 + b], [30, 32 + b], [23, 31 + b], [21, 24 + y]], 'tail', {r: 6, swell: 1.1, base: .06, drop: 1, folds: [[[[33, 19 + y], [35, 27], [40, 36]], 1.4, .9]]}); t.add([[22, 19 + y], [27, 18 + y], [27, 30 + b], [22, 30 + b]], 'vest', {r: 2.4, drop: 0}); t.add([[22, 17 + y], [26, 17 + y], [25, 24 + y], [22, 24 + y]], 'shirt', {r: 2, drop: 0}); t.dot(23, 26 + y, 'shade', 5); t.dot(23, 28 + y, 'shade', 5);
            t.add([[34, 20 + y], [39, 23 + y], [37, 29 + y], [32, 30 + y], [32, 26 + y]], 'tail', {r: 2.6, base: .1, drop: 1}); t.box(31, 26 + y, 4, 4, 'glove', 4); t.box(30, 28 + y, 3, 9, 'shirt', 3); // the napkin
            /* A lamp for a head: it leans, politely. */
            t.box(27, 12 + y, 3, 6, 'shade', 3); t.add([[20, 16 + y], [25, 17 + y], [30, 16 + y], [30, 20 + y], [25, 19 + y], [21, 20 + y]], 'bow', {r: 2, base: .06, drop: 1}); t.box(23, 11 + y, 10, 2, 'light', hurt ? 1 : 4); t.add(low([[22, 2 + y], [31, 1 + y], [37, 12 + y], [18, 13 + y]]), 'shade', {r: 4, straight: true, swell: 1.1, drop: 1, tone: x => x % 4 === 0 ? -.14 : 0}); t.box(18, 12 + y, 19, 1, 'vest', 4); t.box(25, max(0, y), 3, 2, 'shade', 5); for (const x of [20, 24, 28, 32]) t.box(x, 13 + y, 1, 2, 'vest', 3); if (act) t.box(22, 14 + y, 9, 1, 'light', 5);
            /* Tray and cloche. */
            t.add([[25, 21 + y], [28, 25 + y], [19, 28 + y + a * .5], [12, 26 + y + a], [13, 23 + y + a]], 'tail', {r: 2.6, base: .12, drop: 2}); t.add([[8, 23 + y + a], [13, 22 + y + a], [14, 26 + y + a], [9, 27 + y + a]], 'glove', {r: 2, base: .06, drop: 0});
            t.add([[0, 20 + y + a], [20, 19 + y + a], [18, 23 + y + a], [3, 24 + y + a]], 'silver', {r: 2, straight: true, base: .02, drop: 1}); const u = act ? -3 : 0; t.add(low([[2, 20 + y + a + u], [3, 13 + y + a + u], [9, 10 + y + a + u], [16, 13 + y + a + u], [18, 19 + y + a + u]]), 'silver', {r: 5, swell: 1.1, base: .02, drop: 0}); t.box(8, max(0, 8 + y + a + u), 3, 2, 'shade', 4); if (act) t.box(5, 18 + y + a, 9, 2, 'light', 5);
        }
    });

    /* ---------- After Hours ---------- */
    /* Headphones that walk on their own cord like a crab and never stop explaining. */
    cast('guide', {
        w: 46, h: 40, foot: [23, 25], wears: {band: 'steel', pad: 'gold', cup: 'wine', cord: 'ink', ticket: 'cream', ink: 'ink', dial: 'sea', plug: 'gold', word: 'bone'}, second: {pad: 'sky', cup: 'navy', band: 'gold', ticket: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 4 : 0);
            for (const [x, f, up, n] of [[31, 41, s > .3, 1], [30, 35, s < -.3, 1], [14, 5, s < -.3, 0], [16, 13, s > .3, 0], [27, 26, s > .3, 0]]) { t.line([[x, 26 + y], [(x + f) / 2 + (f > 22 ? 3 : -3), 28 + y * .5 - up * 2], [f, 37 - up * 2]], 'cord', n ? 2 : 4, {thick: 2}); t.box(f - 1, 37 - up * 2, 3, 3, 'plug', n ? 2 : 4); }
            t.line([[36, 14 + y], [36, 7 + y], [29, 2 + y], [20, 1 + y], [11, 4 + y], [8, 11 + y]].map(([x, v]) => [x, max(1, v)]), 'band', 3, {thick: 3}); t.line([[35, 9 + y], [29, 2 + y], [20, 1 + y], [11, 4 + y]].map(([x, v]) => [x, max(1, v)]), 'band', 5); t.add(low([[14, 4 + y], [21, 1 + y], [29, 3 + y], [28, 7 + y], [21, 5 + y], [15, 7 + y]]), 'cup', {r: 2, base: .04, drop: 1});
            t.add([[28, 14 + y], [36, 12 + y], [42, 16 + y], [42, 25 + y], [36, 29 + y], [29, 27 + y]], 'cup', {r: 5, swell: 1.1, base: -.08, drop: 0}); t.add([[26, 16 + y], [30, 13 + y], [32, 20 + y], [30, 28 + y], [26, 26 + y]], 'pad', {r: 2.4, base: -.12, drop: 0});
            t.add([[17, 22 + y], [28, 21 + y], [29, 26 + y], [18, 27 + y]], 'band', {r: 2, base: -.1, drop: 0});
            t.add([[5, 13 + y], [12, 9 + y], [19, 12 + y], [22, 20 + y], [19, 28 + y], [12, 31 + y], [5, 27 + y], [3, 20 + y]], 'pad', {r: 4, swell: 1.1, drop: 2}); t.add(ring(11.5, 20 + y, 6.6, 7.6), 'cup', {r: 4, base: .04, drop: 1}); for (const v of [16, 19, 22]) for (const x of [8, 11, 14]) t.box(x, v + y, 1, 2, 'ink', 0); t.box(9, 25 + y, 5, 2, 'dial', act ? 5 : 3);
            /* The ticket it has not given back. */
            t.add([[1, 27 + y], [9, 26 + y], [10, 33 + y], [1, 34 + y]], 'ticket', {r: 2, straight: true, base: .02, drop: 1}); t.box(3, 29 + y, 4, 1, 'cup', 3); t.box(3, 31 + y, 3, 1, 'ink', 3);
            if (act) { t.box(0, 6, 8, 5, 'word', 5); t.box(4, 11, 2, 2, 'word', 4); for (const x of [1, 3, 5]) t.box(x, 8, 1, 1, 'ink', 1); }
        }
    });

    /* Wrapped in his whole wardrobe. Every bite takes a layer off him; under all of it he has pajamas on. */
    const uncle = off => ({
        w: 40, h: 43, foot: [20, 27], wears: {linen: 'cream', wrap: 'bone', scarf: 'red', shawl: 'moss', pajama: 'sky', stripe: 'navy', watch: 'gold', slipper: 'plum', cap: 'sea', ink: 'ink', eye: 'lemon', cane: 'wood'}, second: {scarf: 'teal', shawl: 'plum', pajama: 'rose', stripe: 'wine', slipper: 'green', linen: 'moss'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), wrap = (x, v) => (v * 3 + x + 60) % 11 < 2 ? -.26 : (v * 3 + x + 60) % 11 < 4 ? .08 : 0, night = off > 1;
            for (const [x, f, n] of [[23, 25 - k, 1], [17, 15 + k, 0]]) { t.add([[x - 3, 31], [x + 4, 31], [f + 3, 39], [f - 2, 39]], off ? 'pajama' : 'linen', {r: 3, base: n ? -.14 : .04, drop: 0, tone: off ? x => x % 3 === 0 ? -.2 : 0 : wrap}); t.add([[f - 5, 38], [f + 3, 38], [f + 4, 42], [f - 6, 42]], 'slipper', {r: 2, base: n ? -.1 : .06, drop: 0}); }
            t.line([[27, 33], [33, 36], [36, 33 + s], [39, 38]], 'wrap', 4, {thick: 2}); // the loose end
            t.add([[13, 20 + y], [20, 17 + y], [28, 19 + y], [32, 27 + b], [29, 35 + b], [14, 36 + b], [10, 28 + y]], night ? 'pajama' : 'linen', {r: 8, swell: 1.1, drop: 1, tone: night ? x => x % 4 === 0 ? -.24 : 0 : wrap});
            if (!off) t.add([[19, 17 + y], [29, 17 + y], [35, 25 + y], [34, 33 + b], [27, 31 + b], [20, 24 + y]], 'shawl', {r: 4, swell: 1.1, drop: 2, tone: (x, v) => (x + v) % 5 === 0 || (x - v + 60) % 5 === 0 ? .14 : -.03}); t.line([[13, 27 + y], [17, 30 + y], [22, 27 + y]], 'watch', 4); t.add(ring(14, 29.5 + y, 2.6), 'watch', {r: 2, base: .06, drop: 1});
            t.add([[12, 9 + y], [21, 7 + y], [27, 11 + y], [27, 18 + y], [21, 21 + y], [13, 20 + y], [10, 15 + y]], 'linen', {r: 6, swell: 1.1, base: .02, drop: 2, tone: wrap}); t.add([[11, 13 + y], [11, 17 + y], [6, 18 + y], [4, 16 + y], [6, 13 + y]], 'linen', {r: 2.4, base: .08, drop: 1, tone: wrap}); // the nose, wrapped by itself
            t.box(12, 12 + y, 6, 3, 'ink', 0); if (hurt) t.box(13, 13 + y, 3, 1, 'eye', 2); else t.box(12, 12 + y, 3, 2, 'eye', 4);
            if (off < 1) t.add([[11, 20 + y], [20, 18 + y], [29, 16 + y], [31, 20 + y], [22, 24 + y], [12, 24 + y]], 'scarf', {r: 2.6, base: .04, drop: 1, tone: x => x % 4 === 0 ? -.2 : 0});
            if (off < 2) { t.add(low([[11, 9 + y], [13, 4 + y], [21, 2 + y], [29, 4 + y], [34, 11 + y], [29, 9 + y], [21, 8 + y]]), 'cap', {r: 3.4, base: .04, drop: 1, tone: (x, v) => (x + v) % 6 < 2 ? .14 : -.03}); t.box(33, 11 + y, 4, 4, 'wrap', 5); } else { t.line([[16, 7 + y], [14, 3 + y]], 'wrap', 4, {bent: false}); t.line([[20, 6 + y], [21, 2 + y]], 'wrap', 3, {bent: false}); }
            const a = act ? -6 : 0; t.add([[16, 21 + y], [19, 25 + y], [12, 30 + y + a], [7, 28 + y + a], [8, 25 + y + a]], night ? 'pajama' : 'linen', {r: 2.6, base: .1, drop: 1, tone: night ? x => x % 3 === 0 ? -.2 : 0 : wrap}); t.line([[4, 23 + y + a], [6, 21 + y + a], [8, 24 + y + a], [6, 41 + a]], 'cane', 4, {bent: false, thick: 1}); t.line([[9, 24 + y + a], [7, 41 + a]], 'cane', 2, {bent: false}); t.add([[5, 25 + y + a], [10, 25 + y + a], [10, 30 + y + a], [5, 30 + y + a]], 'wrap', {r: 2, base: .04, drop: 1});
        }
    });
    ['uncle', 'uncle1', 'uncle2'].forEach((key, off) => cast(key, uncle(off)));

    /* An ostrich in service: feathers behind, apron in front, and the head down in other people's dust. */
    cast('duster', {
        w: 46, h: 43, foot: [26, 27], wears: {feather: 'rose', dark: 'wine', neck: 'skin', beak: 'gold', apron: 'snow', dress: 'navy', leg: 'gold', shoe: 'ink', cap: 'snow', ink: 'ink', dust: 'moss'}, second: {feather: 'teal', dark: 'navy', dress: 'wine', neck: 'lilac', leg: 'rust'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b, k = s * 4, n = act ? 14 : hurt ? 8 : 0;
            for (const [x, f, back] of [[30, 31 - k, 1], [26, 25 + k, 0]]) { t.line([[x, 27], [x + 3, 33], [f, 40]], 'leg', back ? 2 : 4, {thick: 2}); t.box(round(f) - 4, 40, 7, 2, 'shoe', back ? 1 : 3); }
            for (const [x, v, w] of [[40, 11, 6], [42, 18, 5], [38, 24, 6], [33, 9, 6]]) t.add(ring(x - w * .2, v + b, w * .85, w * .8), 'feather', {r: 4, swell: 1.1, fuzz: .3, base: -.06, drop: 1});
            t.add([[18, 18 + b], [24, 12 + b], [33, 11 + b], [40, 16 + b], [39, 25 + b], [31, 30 + b], [21, 28 + b]], 'feather', {r: 7, swell: 1.1, fuzz: .3, drop: 1, folds: [[[[24, 14 + b], [32, 17 + b], [39, 17 + b]], 1.7, 1], [[[22, 20 + b], [30, 23 + b], [37, 23 + b]], 1.7, 1]]});
            t.add([[17, 19 + b], [23, 18 + b], [27, 24 + b], [24, 31 + b], [17, 29 + b], [14, 24 + b]], 'dress', {r: 4, drop: 1}); t.add([[14, 21 + b], [18, 20 + b], [22, 26 + b], [19, 32 + b], [14, 30 + b]], 'apron', {r: 2.6, drop: 1}); t.add([[24, 19 + b], [30, 17 + b], [30, 21 + b], [28, 24 + b]], 'apron', {r: 2, base: .04, drop: 1});
            /* The neck does what it wants. */
            const h = [[17, 21 + b], [11, 17 + b + n * .5], [12, 10 + n + b], [9, 6 + n + b]]; t.line(h, 'neck', 2, {thick: 4}); t.line(h, 'neck', 4, {thick: 2});
            t.add([[5, 4 + n + b], [10, 2 + n + b], [14, 5 + n + b], [13, 10 + n + b], [8, 11 + n + b], [4, 8 + n + b]], 'neck', {r: 3, base: .04, drop: 1}); t.add([[5, 6 + n + b], [0, 8 + n + b], [1, 10 + n + b], [6, 10 + n + b]], 'beak', {r: 2, base: .06, drop: 0}); if (hurt) t.box(6, 6 + n + b, 3, 1, 'ink', 0); else { t.box(6, 5 + n + b, 3, 3, 'apron', 5); t.box(6, 6 + n + b, 2, 2, 'ink', 0); } t.add(low([[7, 3 + n + b], [10, 0 + n + b], [15, 1 + n + b], [16, 5 + n + b], [11, 4 + n + b]]), 'cap', {r: 2, base: .06, drop: 1}); t.line([[15, 4 + n + b], [19, 7 + n + b + s]], 'dress', 3);
            if (act) for (const [x, v] of [[1, 32], [4, 35], [0, 37], [8, 34], [11, 37]]) t.box(x, v, 3, 2, 'dust', 4);
        }
    });

    /* ---------- The Greenhouse ---------- */
    /* A goat somebody has fitted with an engine. The bag is its belly: full, fuller, bursting. */
    const mower = full => ({
        w: 46, h: 40, foot: [24, 25], wears: {body: 'red', bag: 'moss', grass: 'green', horn: 'cream', iron: 'steel', tire: 'ink', beard: 'bone', ink: 'ink', stalk: 'lemon'}, second: {body: 'sea', bag: 'rust', grass: 'lemon', horn: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .5 ? -1 : 0, y = b + (hurt ? 3 : 0), g = full * 2.6, n = act ? 3 : 0;
            t.add([[25, 13 + b - g * .7], [35, 10 + b - g], [43, 14 + b - g * .6], [45, 23 + b], [41, 31 + b], [27, 31 + b], [23, 22 + b]], 'bag', {r: 7, swell: 1.1, drop: 0, tone: (x, v) => (x + v * 2) % 5 === 0 ? -.14 : 0, folds: [[[[33, 12 + b - g], [31, 20 + b], [33, 30 + b]], 1.4, 1]]}); t.line([[26, 14 + b - g * .7], [34, 11 + b - g], [42, 14 + b - g * .6]], 'iron', 4, {thick: 2}); for (let i = 0; i < 2 + full * 3; i++) t.line([[27 + i * 1.9, 12 + b - g], [26 + i * 2.1, 8 + b - g + i % 3]], 'grass', 3 + i % 2, {bent: false});
            t.add([[11, 21 + b], [28, 19 + b], [31, 30 + b], [12, 32 + b]], 'body', {r: 4, swell: 1.05, drop: 1}); t.box(18, 16 + b, 9, 5, 'iron', 2); t.box(18, 16 + b, 9, 1, 'iron', 5); for (const x of [19, 21, 23, 25]) t.box(x, 18 + b, 1, 2, 'ink', 0); t.box(22, 13 + b, 2, 3, 'iron', 3); t.box(14, 25 + b, 12, 1, 'horn', 4);
            for (const [x, r] of [[36, 5], [14, 4]]) { t.add(ring(x, 38.6 - r, r), 'tire', {r: 3, base: .04, drop: 0}); t.box(x - 2, 37 - r, 3, 3, 'horn', 3); const a = p * TAU; t.dot(x - .5 + cos(a) * (r - 1.4), 38 - r + sin(a) * (r - 1.4), 'iron', 5); } t.box(20, 33 + b, 10, 2, 'iron', 3);
            /* The head, and the handles where horns should be. */
            t.add([[3, 21 + y + n], [6, 14 + y + n], [12, 11 + y + n], [18, 14 + y + n], [18, 21 + y + n], [11, 25 + y + n], [4, 26 + y + n]], 'body', {r: 5, swell: 1.1, base: .04, drop: 2}); t.add([[1, 21 + y + n], [7, 20 + y + n], [8, 26 + y + n], [2, 27 + y + n]], 'horn', {r: 2.4, drop: 0}); t.box(2, 22 + y + n, 2, 1, 'ink', 1); t.line([[1, 25 + y + n], [5, 25 + y + n], [8, 23 + y + n]], 'ink', 2); t.add([[6, 26 + y + n], [10, 25 + y + n], [9, 32 + y + n * .5], [7, 34 + y * .5]], 'beard', {r: 2, base: .04, drop: 1});
            const h = [[13, 12 + y + n], [15, 6 + y + n], [21, 3 + y + n], [27, 5 + y + n]].map(([x, v]) => [x, max(1, v)]); t.line(h, 'horn', 3, {thick: 3}); t.line(h, 'horn', 5); t.box(25, max(1, 4 + y + n), 5, 3, 'ink', 2); t.add([[16, 13 + y + n], [22, 12 + y + n], [22, 16 + y + n], [17, 17 + y + n]], 'body', {r: 2, base: .08, drop: 1});
            if (hurt) t.box(8, 17 + y, 4, 1, 'ink', 0); else { t.box(8, 15 + y + n, 4, 3, 'stalk', 5); t.box(8, 16 + y + n, 3, 1, 'ink', 0); } t.line([[2, 25 + y + n], [-1, 28 + y + n]].map(([x, v]) => [max(0, x), v]), 'stalk', 4, {bent: false}); t.line([[5, 26 + y + n], [3, 30 + y + n]], 'grass', 4, {bent: false});
        }
    });
    ['mower0', 'mower1', 'mower2'].forEach((key, full) => cast(key, mower(full)));

    /* The birds have made it one of them: a beak of folded newspaper, a cape of feathers, one leg of straw. */
    cast('scarecrow', {
        w: 46, h: 43, foot: [24, 27], wears: {straw: 'gold', sack: 'cream', hat: 'wood', cape: 'navy', plume: 'plum', beak: 'bone', print: 'ink', patch: 'red', stick: 'wood', crow: 'ink', eye: 'lemon'}, second: {cape: 'wine', plume: 'rust', patch: 'sea', hat: 'slate', straw: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = abs(s) > .5 ? -1 : 0, y = b + (hurt ? 3 : 0), a = act ? -7 : 0;
            t.box(28, 30, 2, 12 + b, 'stick', 2); t.box(28, 30, 1, 12 + b, 'stick', 4); t.add([[17, 30], [24, 30], [22 + s, 39], [16 + s, 39]], 'straw', {r: 3, drop: 0, tone: x => x % 3 === 0 ? -.2 : 0}); for (const x of [13, 16, 19, 22]) t.line([[18 + (x - 17) * .4 + s, 37], [x + s, 41]], 'straw', 4, {bent: false}); t.line([[17, 36], [23, 35]], 'patch', 3, {bent: false});
            t.add([[16, 20 + y], [26, 18 + y], [32, 24 + y], [31, 34 + b], [16, 35 + b], [13, 28 + y]], 'sack', {r: 7, swell: 1.1, drop: 1, tone: (x, v) => (x + v) % 3 === 0 ? -.07 : 0}); t.add([[17, 26 + y], [22, 25 + y], [23, 30 + y], [18, 31 + y]], 'patch', {r: 2, straight: true, drop: 1}); for (const x of [15, 19, 23, 27]) t.line([[x, 34 + b], [x - 1, 37 + b]], 'straw', 4, {bent: false});
            /* The cape: three rows, the last ones his own idea. */
            for (const [v, n, l, stuff] of [[25, 6, 10, 'cape'], [21, 5, 8, 'plume'], [17, 5, 6, 'cape']]) for (let i = 0; i < n; i++) { const x = 22 + i * 3.6 + (25 - v) * -.2, q = v + i * 1 + y; t.add([[x, q], [x + 4.4, q + .5], [x + 5.6, q + l * .7], [x + 4, q + l], [x + 1, q + l * .8]].map(([x, v]) => [min(45, x), v]), stuff, {r: 2, base: .02 + (i % 2) * .06, drop: 1}); }
            t.add([[17, 21 + y], [21, 25 + y], [13, 28 + y + a * .7], [6, 26 + y + a], [7, 23 + y + a]], 'sack', {r: 2.4, base: .06, drop: 2}); for (const d of [-3, 0, 3]) t.line([[7, 24 + y + a], [1, 24 + d + y + a]], 'straw', 4, {bent: false}); t.line([[8, 22 + y + a], [9, 27 + y + a]], 'patch', 3, {bent: false});
            t.add([[13, 10 + y], [22, 8 + y], [28, 12 + y], [27, 19 + y], [21, 22 + y], [14, 20 + y]], 'sack', {r: 5, swell: 1.1, base: .02, drop: 2, tone: (x, v) => (x + v) % 3 === 0 ? -.07 : 0}); t.line([[14, 20 + y], [21, 22 + y], [27, 19 + y]], 'patch', 3, {thick: 2});
            t.add([[15, 11 + y], [15, 18 + y], [2, 19 + y], [0, 16 + y]], 'beak', {r: 2.6, straight: true, base: .04, drop: 1, tone: (x, v) => (v - y) % 3 === 0 && x % 6 < 4 ? -.3 : 0}); t.line([[2, 17 + y], [15, 15 + y]], 'print', 2, {bent: false}); if (hurt) { t.line([[16, 12 + y], [19, 15 + y]], 'print', 0, {bent: false}); t.line([[19, 12 + y], [16, 15 + y]], 'print', 0, {bent: false}); } else { t.box(17, 12 + y, 3, 3, 'print', 0); t.dot(17, 12 + y, 'eye', 5); }
            t.add([[7, 11 + y], [18, 7 + y], [31, 8 + y], [35, 12 + y], [25, 11 + y], [14, 12 + y]], 'hat', {r: 2, base: .06, drop: 1}); t.add(low([[14, 9 + y], [16, 3 + y], [21, 1 + y], [26, 3 + y], [28, 9 + y]]), 'hat', {r: 4, drop: 0}); t.box(15, 7 + y, 13, 1, 'patch', 4);
            t.add(low([[27, 6 + y], [31, 2 + y], [36, 4 + y], [40, 8 + y], [33, 9 + y]]), 'crow', {r: 2.4, base: .06, drop: 1}); t.box(26, max(1, 4 + y), 2, 1, 'eye', 3); t.dot(30, 4 + y, 'eye', 5); // the one who had the idea
        }
    });

    /* A garden hose, coiled, with the tap for a hood. It means to water you. */
    cast('hose', {
        w: 44, h: 42, foot: [23, 27], wears: {hose: 'green', line: 'lemon', brass: 'gold', tap: 'red', plaster: 'rose', water: 'sky', ink: 'ink', white: 'snow'}, second: {hose: 'rust', tap: 'navy', brass: 'steel', line: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 6 : 0, l = s * 1.6, band = (x, v) => (x + v) % 7 === 0 ? .24 : 0;
            t.line([[38, 36], [42, 33], [43, 28 + s]], 'hose', 3, {thick: 2}); t.box(41, 25 + round(s), 4, 3, 'brass', 4);
            for (const [v, w, h] of [[36, 18, 5], [31, 15.5, 4.8], [26, 12, 4.4]]) { t.add(ring(24 + (v === 31 ? l * .4 : -l * .3), v + y * .3, w, h), 'hose', {r: 4.4, swell: 1.15, drop: 1, tone: band}); t.line([[24 - w + 4, v + 1 + y * .3], [24, v + 3 + y * .3], [24 + w - 4, v + 1 + y * .3]], 'line', 3); }
            t.add([[10, 34], [16, 33], [17, 38], [11, 38]], 'plaster', {r: 2, base: .06, drop: 0}); t.line([[11, 34], [16, 38]], 'white', 5, {bent: false}); t.box(9, 39, 2, 2, 'water', 4);
            /* The neck rises from the middle. */
            t.add([[20, 28 + y * .4], [30, 27 + y * .4], [33, 19 + y], [29, 11 + y], [22, 10 + y], [20, 14 + y], [25, 18 + y], [23, 22 + y]], 'hose', {r: 4, swell: 1.1, base: .02, drop: 2, tone: band}); t.line([[24, 26 + y * .4], [28, 19 + y], [24, 13 + y]], 'line', 4);
            for (const [x, v, r] of [[25, 3, 3], [33, 6, 3], [35, 13, 3], [30, 18, 2.6]]) t.add(low(ring(x, v + y, r)), 'tap', {r: 2.6, base: .04, drop: 0}); t.add(low([[24, 4 + y], [31, 4 + y], [35, 10 + y], [31, 16 + y], [25, 16 + y], [22, 10 + y]]), 'tap', {r: 4, swell: .8, base: -.02, drop: 1}); t.add(ring(29, 10 + y, 2.6), 'brass', {r: 2, base: .06, drop: 1});
            const n = act ? -2 : 0; t.add([[12, 8 + y + n], [20, 5 + y], [27, 8 + y], [27, 14 + y], [20, 17 + y], [12, 14 + y + n]], 'hose', {r: 5, swell: 1.1, base: .05, drop: 2}); t.add([[5, 8 + y + n], [13, 7 + y + n], [14, 15 + y + n], [5, 14 + y + n]], 'brass', {r: 3, straight: true, base: .02, drop: 1}); t.box(8, 8 + y + n, 1, 7, 'brass', 1); t.box(4, 9 + y + n, 2, 5, 'brass', 5); t.box(3, 10 + y + n, 1, 3, 'ink', 0);
            if (hurt) t.box(15, 10 + y, 4, 1, 'ink', 0); else { t.box(15, 8 + y + n, 4, 3, 'line', 5); t.box(15, 9 + y + n, 2, 2, 'ink', 0); t.box(14, 7 + y + n, 6, 1, 'hose', 1); } if (act) for (const [x, v] of [[0, 10], [1, 13], [0, 16]]) t.box(x, v, 2, 2, 'water', 4); else t.box(2, 15 + y + round(s), 2, 2, 'water', 4);
        }
    });
});

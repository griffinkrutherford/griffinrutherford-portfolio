/* The snow, the night shift and the far side for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max} = Math, TAU = PI * 2;

    /* A cub in a hat with flaps, and the sled it will not leave behind. */
    cast('cub', {
        w: 46, h: 34, foot: [19, 20], wears: {fur: 'snow', hat: 'red', lining: 'cream', mitt: 'red', scarf: 'sea', ink: 'ink', sled: 'wood', iron: 'steel', load: 'gold', rope: 'cream'}, second: {fur: 'gold', hat: 'sea', mitt: 'sea', scarf: 'rose', load: 'green', sled: 'navy'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, k = round(s);
            t.line([[25, 20], [30, 24], [33, 25]], 'rope', 3); t.box(32, 25, 13, 2, 'sled', 4); t.box(32, 27, 13, 1, 'sled', 1); for (const x of [34, 42]) t.box(x, 28, 1, 3, 'iron', 3); t.line([[30, 27], [31, 31], [36, 31], [45, 31]], 'iron', 4, {bent: false});
            t.add([[34, 17], [39, 15], [44, 17], [44, 25], [33, 25]], 'load', {r: 4, drop: 0}); t.line([[33, 20], [44, 20]], 'hat', 3, {bent: false}); t.line([[38, 15], [39, 25]], 'hat', 4, {bent: false}); t.box(37, 13, 4, 2, 'hat', 4); // for somebody
            for (const [x, foot, back] of [[24, 25 - k, 1], [13, 12 - k, 1], [21, 21 + k, 0], [10, 8 + k, 0]]) { t.add([[x - 2, 20], [x + 3, 20], [foot + 3, 30], [foot - 2, 30]], 'fur', {r: 3, base: back ? -.16 : .02, drop: 0}); t.box(foot - 2, 30, 6, 3, 'mitt', back ? 1 : 3); if (!back) t.box(foot - 2, 30, 5, 1, 'mitt', 5); }
            t.add([[10, 15 + y * .5], [18, 13], [26, 15], [29, 21], [25, 27], [12, 27], [8, 22]], 'fur', {r: 7, swell: 1.1, fuzz: .2, drop: 0}); t.box(28, 18, 3, 3, 'fur', 5);
            t.add([[4, 8 + y], [9, 5 + y], [17, 6 + y], [20, 12 + y], [17, 19 + y], [9, 20 + y], [3, 18 + y], [0, 15 + y], [1, 12 + y]], 'fur', {r: 5, swell: 1.1, fuzz: .12, base: .04, drop: 2});
            t.box(0, 12 + y, 3, 2, 'ink', 1); t.dot(0, 12 + y, 'ink', 4); t.line([[2, 16 + y], [5, 17 + y], [7, 16 + y]], 'ink', 2); if (hurt) t.box(6, 12 + y, 3, 1, 'ink', 0); else { t.box(6, 11 + y, 2, 2, 'ink', 0); t.dot(6, 11 + y, 'fur', 5); } t.box(9, 14 + y, 2, 1, 'mitt', 5);
            t.add([[7, 20 + y * .7], [18, 18 + y * .7], [21, 21 + y * .5], [10, 24 + y * .5]], 'scarf', {r: 2, base: .06, drop: 1, tone: x => x % 4 === 0 ? -.2 : 0});
            t.add([[4, 8 + y], [8, 2 + y], [15, 0 + y], [21, 4 + y], [22, 10 + y], [13, 9 + y]].map(([x, v]) => [x, max(1, v)]), 'hat', {r: 4, base: .04, drop: 1}); t.add([[2, 7 + y], [12, 6 + y], [20, 8 + y], [19, 11 + y], [10, 9 + y], [3, 10 + y]], 'lining', {r: 2, fuzz: .2, base: .06, drop: 1});
            const e = act ? -5 : s * .6; t.add([[17, 9 + y], [22, 9 + y], [24 + (act ? 3 : 0), 17 + y + e], [19 + (act ? 4 : 0), 19 + y + e]], 'lining', {r: 2.4, fuzz: .2, drop: 1});
        }
    });

    /* His lamp sees more than he does. Keys, thermos, and a muffler up to the nose: the night is drafty. */
    cast('watchman', {
        w: 44, h: 43, foot: [23, 27], wears: {coat: 'navy', cape: 'sea', skin: 'skin', hair: 'bone', brass: 'gold', lamp: 'light', iron: 'steel', boot: 'ink', flask: 'red', belt: 'wood', muffler: 'gold'}, second: {coat: 'wine', muffler: 'sky', cape: 'rust', flask: 'teal', hair: 'rust'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2);
            for (const [x, f, back] of [[27, 28 - k, 1], [20, 18 + k, 0]]) { t.add([[x - 3, 32], [x + 4, 32], [f + 4, 39], [f - 2, 39]], 'coat', {r: 3, base: back ? -.12 : .04, drop: 0}); t.box(f - 4, 39, 9, 3, 'boot', back ? 1 : 2); t.box(f - 4, 39, 6, 1, 'boot', 4); }
            t.box(34, 23 + y, 6, 11, 'flask', 3); t.box(34, 23 + y, 2, 11, 'flask', 5); t.box(35, 20 + y, 4, 3, 'iron', 4); t.box(34, 27 + y, 6, 1, 'iron', 2);
            t.add([[16, 19 + y], [27, 17 + y], [34, 22 + y], [36, 32 + b], [30, 37 + b], [17, 37 + b], [11, 31 + b], [12, 24 + y]], 'coat', {r: 8, swell: 1.15, drop: 1, folds: [[[[30, 23 + y], [32, 30], [30, 37]], 1.3, 1]]}); t.box(12, 31 + b, 24, 2, 'belt', 2); t.box(15, 30 + b, 4, 4, 'brass', 4); t.box(16, 31 + b, 2, 2, 'belt', 1); for (const v of [23, 27]) t.box(14, v + y, 2, 2, 'brass', 4);
            for (const [x, h] of [[24, 5], [26, 4], [28, 5]]) t.box(x + round(s * .6), 33 + b, 1, h, 'brass', x & 2 ? 4 : 3);
            t.add([[17, 17 + y], [29, 15 + y], [37, 21 + y], [38, 29 + y], [28, 27 + y], [20, 25 + y]], 'cape', {r: 5, swell: 1.1, base: .03, drop: 2, folds: [[[[28, 18 + y], [32, 23 + y], [33, 28 + y]], 1.5, 1]]});
            /* Arm and lamp: they lead. */
            const a = act ? -4 : 0;
            t.add([[21, 21 + y], [24, 25 + y], [16, 28 + y + a], [9, 27 + y + a], [9, 24 + y + a]], 'coat', {r: 2.6, base: .12, drop: 2}); t.add([[7, 23 + y + a], [11, 23 + y + a], [11, 28 + y + a], [7, 28 + y + a]], 'skin', {r: 2, base: .08, drop: 0});
            t.box(5, 24 + y + a, 9, 3, 'iron', 2); t.box(5, 24 + y + a, 9, 1, 'iron', 4); t.add([[1, 21 + y + a], [5, 23 + y + a], [5, 28 + y + a], [1, 30 + y + a]], 'iron', {r: 2, straight: true, base: .08, drop: 0}); t.box(0, 22 + y + a, 1, 7, 'lamp', hurt ? 1 : 5);
            t.add([[13, 9 + y], [23, 7 + y], [28, 11 + y], [27, 18 + y], [21, 21 + y], [14, 19 + y]], 'skin', {r: 5, drop: 1}); t.add([[14, 11 + y], [14, 16 + y], [10, 17 + y], [6, 15 + y], [8, 12 + y]], 'skin', {r: 2.6, swell: 1.2, base: .1, drop: 1});
            t.add([[10, 17 + y], [18, 16 + y], [27, 14 + y], [30, 18 + y], [27, 23 + y], [17, 24 + y], [10, 22 + y]], 'muffler', {r: 3, swell: 1.1, base: .04, drop: 2, tone: (x, v) => (x + v) % 6 < 2 ? .15 : -.05, folds: [[[[11, 20 + y], [20, 20 + y], [29, 17 + y]], 1.2, .8]]}); t.add([[27, 19 + y], [32, 20 + y], [34 + s * .5, 30 + y], [29 + s * .5, 31 + y]], 'muffler', {r: 2, drop: 1, tone: (x, v) => v % 4 < 1 ? .2 : 0}); t.box(24, 11 + y, 3, 3, 'hair', 3); if (hurt) t.box(14, 12 + y, 4, 1, 'boot', 0); else { t.box(14, 11 + y, 3, 3, 'hair', 5); t.box(14, 12 + y, 2, 2, 'boot', 0); }
            t.add([[11, 9 + y], [11, 3 + y], [19, 0 + y], [29, 2 + y], [31, 7 + y], [28, 10 + y], [19, 9 + y]].map(([x, v]) => [x, max(1, v)]), 'coat', {r: 4, base: .08, drop: 1}); t.box(12, 7 + y, 17, 2, 'brass', 3); t.box(15, 3 + y, 4, 3, 'brass', 5); t.add([[6, 9 + y], [12, 8 + y], [22, 9 + y], [20, 11 + y], [8, 11 + y]], 'boot', {r: 2, base: .14, drop: 1});
        }
    });

    /* Rubber boots, oilskin, and the biggest shopping bag of the harbor. */
    cast('pelican', {
        w: 46, h: 42, foot: [24, 26], wears: {down: 'bone', bill: 'gold', bag: 'rust', coat: 'lemon', boot: 'red', fish: 'sea', ink: 'ink', wing: 'steel'}, second: {coat: 'teal', boot: 'plum', bill: 'rose', bag: 'wine', fish: 'lemon'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 4 : 0), k = round(s * 2);
            for (const [x, back] of [[30 - k, 1], [23 + k, 0]]) { t.box(x + 1, 33, 5, 6, 'boot', back ? 1 : 3); if (!back) t.box(x + 1, 33, 2, 6, 'boot', 5); t.box(x - 3, 38, 9, 3, 'boot', back ? 1 : 2); t.box(x - 3, 38, 6, 1, 'boot', back ? 2 : 4); }
            t.add([[38, 25], [45, 27], [43, 31], [45, 33], [37, 34]], 'wing', {r: 2.4, drop: 0});
            t.add([[21, 20 + b], [30, 18 + b], [39, 23 + b], [40, 31 + b], [33, 36 + b], [22, 35 + b], [17, 29 + b]], 'down', {r: 8, swell: 1.1, drop: 0});
            t.add([[24, 19 + b], [32, 18 + b], [41, 24 + b], [42, 31 + b], [34, 31 + b], [26, 28 + b]], 'coat', {r: 5, swell: 1.1, base: .02, drop: 2, folds: [[[[30, 21 + b], [35, 25 + b], [40, 30 + b]], 1.4, 1]]});
            t.add([[24, 7 + y], [30, 8 + y], [31, 15 + y], [29, 21 + b], [32, 27 + b], [24, 30 + b], [21, 24 + b], [24, 16 + y]], 'down', {r: 4, swell: 1.1, base: .02, drop: 2});
            /* The bag under the bill; when it has a fish, one sees it. */
            const o = act ? 4 : 0;
            t.add([[24, 13 + y], [22, 24 + y + o], [15, 28 + y + o], [7, 25 + y + o], [2, 17 + y], [10, 15 + y]], 'bag', {r: 6, swell: 1.1, base: -.02, drop: 2, folds: [[[[19, 17 + y], [16, 22 + y], [14, 27 + y + o]], 1.2, .8], [[[12, 17 + y], [10, 21 + y], [9, 25 + y + o]], 1, .8]]});
            t.add([[11, 14 + y], [7, 9 + y], [2, 7 + y], [7, 6 + y], [8, 2 + y], [12, 7 + y], [15, 14 + y]], 'fish', {r: 2.6, base: .04, drop: 0});
            t.add([[26, 9 + y], [26, 14 + y], [14, 15 + y], [2, 18 + y], [0, 16 + y], [12, 11 + y]], 'bill', {r: 2.4, swell: 1.1, base: .08, drop: 1}); t.dot(1, 18 + y, 'boot', 2); t.dot(1, 17 + y, 'boot', 3);
            t.add([[22, 9 + y], [26, 5 + y], [31, 7 + y], [32, 12 + y], [27, 14 + y], [23, 13 + y]], 'down', {r: 4, base: .06, drop: 1}); if (hurt) t.box(24, 9 + y, 4, 1, 'ink', 0); else { t.box(24, 8 + y, 3, 3, 'coat', 4); t.box(24, 9 + y, 2, 2, 'ink', 0); }
            t.add([[18, 6 + y], [24, 5 + y], [25, 1 + y], [32, 1 + y], [34, 6 + y], [40, 10 + y], [33, 10 + y], [26, 7 + y]], 'coat', {r: 3, base: .1, drop: 1}); t.line([[25, 5 + y], [33, 6 + y]], 'boot', 3, {bent: false});
        }
    });

    /* It brought the whole slope: hut, fir and skis, and a goat that was asleep at the time. */
    cast('avalanche', {
        w: 46, h: 42, foot: [23, 26], wears: {snow: 'snow', rock: 'slate', hut: 'wood', roof: 'red', light: 'light', fir: 'green', goat: 'cream', horn: 'wood', ski: 'gold', ink: 'ink', flag: 'red'}, second: {snow: 'rose', rock: 'plum', roof: 'sea', fir: 'lemon', ski: 'teal', goat: 'ink'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 2 : 0, k = round(s);
            t.line([[36, 24], [41, 12], [45, 4 + k * .5]], 'ski', 4, {thick: 2}); t.line([[34, 26], [43, 17], [45, 12]], 'ski', 3, {thick: 1});
            t.add([[34, 11], [38, 13], [35, 14], [40, 18], [36, 18], [42, 23], [28, 23], [31, 18], [29, 18], [33, 14], [31, 14]].map(([x, v]) => [x + .5, v - 5 + y]), 'fir', {r: 3, straight: true, drop: 0});
            t.add([[7, 18 + y], [14, 14 + y], [23, 16 + y], [32, 14 + y], [40, 20 + y], [43, 30], [38, 38], [27, 41], [14, 40], [4, 36], [2, 27]], 'snow', {r: 13, swell: 1.05, drop: 0, folds: [[[[8, 27 + s], [20, 23 + s], [36, 27 + s], [42, 30]], 2.4, 1.4], [[[5, 34 + s], [18, 31 + s], [31, 34 + s], [39, 36]], 2.2, 1.3]]});
            for (const pts of [[[6, 30], [13, 27], [17, 31], [12, 35], [7, 34]], [[30, 34], [36, 32], [38, 36], [32, 38]]]) t.add(pts.map(([x, v]) => [x, v + k * .5]), 'rock', {r: 2.4, straight: true, drop: 0});
            t.add([[25, 26], [35, 27], [34, 31], [26, 30]].map(([x, v]) => [x, v + k * .5]), 'ski', {r: 2, straight: true, drop: 1}); t.box(28, 28 + round(k * .5), 4, 1, 'ink', 1); // the sign that said: safe
            /* The hut stands level, whatever happens; the light is on. */
            t.add([[8, 12 + y], [24, 10 + y], [25, 21 + y], [10, 23 + y]], 'hut', {r: 2, straight: true, drop: 1, tone: (x, v) => v % 3 === 0 ? -.16 : 0}); t.box(12, 15 + y, 4, 4, 'light', hurt ? 1 : 4); t.box(14, 15 + y, 1, 4, 'hut', 1); t.box(19, 14 + y, 4, 8, 'hut', 1); t.dot(20, 18 + y, 'light', 4);
            t.add([[4, 14 + y], [15, 4 + y], [28, 11 + y], [27, 14 + y], [15, 8 + y], [6, 17 + y]], 'roof', {r: 2, straight: true, base: .05, drop: 1}); t.add([[9, 9 + y], [15, 4 + y], [22, 8 + y], [15, 6 + y]], 'snow', {r: 2, base: .1, drop: 0});
            /* The goat. */
            const g = act ? -1 : 0; t.add([[17, 2 + g], [26, 2 + g], [28, 6 + g], [26, 8 + g], [18, 8 + g]].map(([x, v]) => [x + 3, v + y + 1]), 'goat', {r: 3, fuzz: .2, drop: 1}); for (const x of [21, 24, 28, 30]) t.box(x, 9 + y + g, 1, 3, 'goat', 2);
            t.add([[15, 3 + y + g], [20, 2 + y + g], [21, 6 + y + g], [17, 8 + y + g], [14, 6 + y + g]], 'goat', {r: 2.4, base: .1, drop: 1}); t.line([[19, 3 + y + g], [22, 0 + y + g], [25, 2 + y + g]], 'horn', 3); t.box(16, 4 + y + g, 2, 1, 'ink', act ? 3 : 0); t.box(15, 8 + y + g, 1, 2, 'goat', 5);
            if (act) for (const [x, v] of [[1, 20], [3, 16], [0, 34], [44, 26]]) t.box(x, v, 2, 2, 'snow', 5);
        }
    });

    /* A crane that gives its own orders: hard hat, whistle, and somebody else's lunch on the hook. */
    cast('foreman', {
        w: 47, h: 43, foot: [25, 27], wears: {hull: 'gold', hat: 'lemon', iron: 'steel', track: 'ink', glass: 'sea', apron: 'sky', hook: 'red', lunch: 'red', lamp: 'light', mustache: 'wood'}, second: {hull: 'teal', hat: 'rose', lunch: 'lemon', hook: 'lemon', apron: 'cream', moustache: 'bone'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 2 : 0, a = act ? -3 : 0, turn = floor(p * 4) % 4;
            t.add([[13, 33], [40, 33], [44, 36], [43, 40], [38, 42], [14, 42], [10, 39], [10, 36]], 'track', {r: 3, drop: 0, tone: (x, v) => (v > 40 || v < 35) && (x + turn) % 4 === 0 ? .3 : 0}); for (const x of [16, 23, 30, 37]) { t.box(x - 1, 36, 4, 4, 'iron', 2); t.box(x, 37, 2, 2, 'iron', 4); }
            /* The arm goes up behind the cab and out over everybody. */
            t.line([[33, 28 + y], [27, 5 + y + a * .4], [6, 2 + y + a]].map(([x, v]) => [x, max(1, v)]), 'hull', 3, {bent: false, thick: 2}); t.line([[37, 28 + y], [30, 2 + y + a * .4], [6, 1 + a * .3 + y]].map(([x, v]) => [x, max(1, v)]), 'hull', 5, {bent: false}); for (const [x, v] of [[10, 3], [15, 3], [20, 4], [25, 4]]) t.box(x, v + y + round(a * .6), 1, 2, 'track', 1);
            const h = 15 + (act ? 7 : 0) + round(s * .6); t.box(6, 3 + y, 1, h - 3, 'iron', 4); t.box(5, h + y - 1, 3, 2, 'hook', 4); t.add([[1, h + 3 + y], [12, h + 3 + y], [12, h + 11 + y], [1, h + 11 + y]], 'lunch', {r: 2, straight: true, base: .04, drop: 0}); t.box(4, h + 1 + y, 5, 1, 'iron', 4); t.box(1, h + 6 + y, 11, 1, 'iron', 3); t.box(5, h + 5 + y, 3, 3, 'iron', 5);
            t.add([[36, 21 + y], [44, 20 + y], [46, 30 + y], [37, 31 + y]], 'iron', {r: 3, straight: true, base: -.08, drop: 0}); for (const v of [23, 26]) t.box(39, v + y, 5, 1, 'track', 2);
            t.add([[17, 14 + y], [36, 14 + y], [39, 32], [15, 33]], 'hull', {r: 4, straight: true, drop: 1}); t.add([[17, 17 + y], [27, 17 + y], [27, 23 + y], [16, 23 + y]], 'glass', {r: 2, swell: .3, base: -.12, drop: 0, straight: true, tone: (x, v) => (x + v - y) % 9 < 2 ? .2 : 0}); t.box(30, 17 + y, 6, 6, 'glass', 1); t.box(30, 17 + y, 6, 1, 'glass', 3);
            /* What passes for a face: a visor pulled low, a brush under it, and the whistle. */
            t.add([[12, 27 + y * .6], [18, 23 + y], [27, 24 + y], [30, 28 + y * .6], [22, 28 + y * .6], [15, 30 + y * .6]], 'mustache', {r: 2.4, base: .12, drop: 2}); t.box(9, 28 + round(y * .6), 6, 3, 'iron', 4); t.box(9, 28 + round(y * .6), 6, 1, 'iron', 5); t.box(12, 31 + round(y * .6), 3, 2, 'iron', 3); if (hurt) t.box(18, 20 + y, 6, 1, 'track', 1); else t.box(18, 19 + y, 4, 3, 'lamp', act ? 5 : 3);
            t.add([[24, 29], [36, 29], [37, 37], [25, 38]], 'apron', {r: 2, straight: true, base: -.12, drop: 1}); t.box(27, 31, 7, 4, 'apron', 4); t.box(28, 32, 5, 3, 'apron', 1); t.box(30, 31, 1, 4, 'apron', 4); // the plan of a street
            t.add([[17, 14 + y], [19, 8 + y], [27, 6 + y], [35, 8 + y], [37, 14 + y]], 'hat', {r: 5, base: .02, drop: 0, folds: [[[[24, 7 + y], [25, 13 + y]], -1.4, .8], [[[30, 7 + y], [30, 13 + y]], -1.4, .8]]}); t.add([[11, 15 + y], [17, 13 + y], [38, 13 + y], [38, 16 + y], [18, 16 + y], [12, 17 + y]], 'hat', {r: 2, base: .06, drop: 2});
        }
    });

    /* The day porter carries the sun on her back. A straw hat, dark glasses, and nobody has ever tipped her. */
    cast('sun', {
        w: 46, h: 43, foot: [23, 27], wears: {coat: 'teal', trim: 'cream', skin: 'skin', sun: 'lemon', ray: 'rust', strap: 'wood', hair: 'wine', boot: 'ink', straw: 'gold'}, second: {coat: 'plum', straw: 'sky', sun: 'rose', ray: 'wine', trim: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), C = [30, 15 + y];
            for (let i = 0; i < 12; i++) { if (i > 5 && i < 8) continue; const a = i / 12 * TAU + .1, long = (i % 2 ? 14 : 16) - (hurt ? 3 : 0), w = .17; t.add([[C[0] + cos(a - w) * 10, C[1] + sin(a - w) * 10], [C[0] + cos(a) * long, max(1, C[1] + sin(a) * long)], [C[0] + cos(a + w) * 10, C[1] + sin(a + w) * 10]], 'ray', {r: 2, straight: true, base: .06, drop: 0}); }
            t.add(ring(C[0], C[1], 11.4), 'sun', {r: 9, swell: 1, base: -.04, drop: 0}); t.add(ring(C[0], C[1], 7), 'sun', {r: 3, swell: -.4, base: .1, drop: 0}); for (const [x, v] of [[24, 9], [36, 20], [35, 8]]) t.box(x, v + y, 2, 2, 'ray', 4);
            for (const [x, f, back] of [[25, 26 - k, 1], [19, 17 + k, 0]]) { t.add([[x - 3, 32], [x + 3, 32], [f + 3, 40], [f - 2, 40]], 'coat', {r: 2.6, base: back ? -.12 : .04, drop: 0}); t.box(f - 4, 40, 8, 2, 'boot', back ? 1 : 2); t.box(f - 4, 40, 5, 1, 'boot', 4); }
            t.add([[11, 20 + y], [19, 17 + y], [27, 21 + y], [30, 28 + b], [27, 35 + b], [15, 36 + b], [10, 28 + y]], 'coat', {r: 6, swell: 1.1, drop: 2, folds: [[[[22, 21 + y], [25, 28], [25, 35]], 1.3, 1]]}); t.box(11, 34 + b, 18, 1, 'trim', 4); for (const v of [23, 27, 31]) { t.box(12, v + y, 2, 2, 'trim', 5); t.box(16, v + y, 2, 2, 'trim', 4); }
            t.line([[14, 19 + y], [19, 25 + y], [27, 27 + y]], 'strap', 3, {thick: 2}); t.line([[24, 18 + y], [28, 25 + y]], 'strap', 2, {thick: 2});
            const a = act ? -5 : 0; t.add([[17, 21 + y], [19, 25 + y], [12, 30 + y + a], [6, 29 + y + a], [7, 26 + y + a]], 'coat', {r: 2.6, base: .12, drop: 1}); t.box(6, 25 + y + a, 2, 5, 'trim', 4); t.add([[2, 25 + y + a], [6, 25 + y + a], [6, 30 + y + a], [2, 30 + y + a]], 'skin', {r: 2, base: .08, drop: 0});
            t.add([[7, 11 + y], [16, 9 + y], [20, 13 + y], [18, 19 + y], [12, 21 + y], [7, 19 + y]], 'skin', {r: 4, base: .02, drop: 2}); t.add([[8, 14 + y], [8, 18 + y], [4, 18 + y], [3, 16 + y]], 'skin', {r: 2, base: .1, drop: 0}); t.add([[15, 11 + y], [21, 11 + y], [24, 16 + y], [21, 21 + y], [16, 18 + y]], 'hair', {r: 3, swell: 1.1, drop: 1}); if (hurt) t.box(7, 14 + y, 5, 1, 'boot', 0); else { t.box(6, 13 + y, 7, 3, 'boot', 1); t.box(7, 13 + y, 2, 1, 'boot', 5); t.box(13, 13 + y, 4, 1, 'boot', 1); } t.box(8, 19 + y, 3, 1, 'hair', 3);
            t.add([[9, 9 + y], [11, 4 + y], [18, 4 + y], [20, 9 + y]], 'straw', {r: 3, base: .06, drop: 0, tone: (x, v) => (x + v) % 2 ? -.08 : .03}); t.box(9, 8 + y, 12, 1, 'hair', 3); t.add([[0, 12 + y], [9, 8 + y], [21, 8 + y], [27, 12 + y], [20, 12 + y], [9, 12 + y]], 'straw', {r: 2, base: .08, drop: 2, tone: (x, v) => (x + v) % 2 ? -.08 : .03});
        }
    });

    /* The night porter sits. The moon knows the way; he holds a star on a line, for company. */
    cast('moon', {
        w: 46, h: 42, foot: [23, 25], wears: {moon: 'lemon', coat: 'navy', trim: 'steel', skin: 'skin', cap: 'plum', star: 'light', rod: 'wood', blanket: 'sea', ink: 'ink', hair: 'bone'}, second: {moon: 'sky', coat: 'wine', cap: 'teal', blanket: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 2 : 0, k = s * .6, a = act ? 6 : 0;
            t.add([[5, 14 + k], [7, 23 + k], [14, 31], [24, 34], [34, 31], [41, 23 - k], [42, 12 - k], [45, 21 - k], [43, 31], [36, 38], [25, 41], [13, 39], [4, 31], [1, 22 + k]], 'moon', {r: 6, swell: 1, drop: 0}); for (const [x, v] of [[8, 30], [17, 36], [31, 36], [39, 30]]) { t.box(x, v, 3, 2, 'moon', 1); t.box(x + 1, v + 2, 2, 1, 'moon', 4); }
            t.add([[18, 18 + y], [28, 16 + y], [34, 22 + y], [35, 32], [25, 35], [16, 33]], 'coat', {r: 6, swell: 1.1, drop: 2}); t.box(19, 22 + y, 2, 2, 'trim', 5); t.box(18, 26 + y, 2, 2, 'trim', 5);
            t.add([[17, 26], [28, 25], [36, 29], [37, 35], [28, 38], [16, 36], [11, 31]], 'blanket', {r: 4, swell: 1.1, drop: 1, tone: (x, v) => (x + v) % 6 === 0 || (x - v + 60) % 6 === 0 ? -.16 : .02}); t.add([[9, 30], [15, 30], [14, 35], [8, 38], [6, 34]], 'cap', {r: 2.4, drop: 1});
            t.line([[17, 26 + y], [9, 10 + y + a], [3, 5 + y + a]], 'rod', 3, {thick: 1}); t.line([[3, 5 + y + a], [3, 10 + y + a]], 'trim', 4, {bent: false}); const u = 13 + y + a + round(s * .7); if (u < 40) t.add([[3, u - 4], [4.4, u - 1.2], [7, u - .6], [5, u + 1], [5.6, u + 4], [3, u + 2.4], [.4, u + 4], [1, u + 1], [0, u - .6], [1.6, u - 1.2]].map(([x, v]) => [x + .6, v]), 'star', {r: 2, straight: true, base: .04, drop: 0});
            t.add([[24, 21 + y], [27, 25 + y], [20, 29 + y], [15, 27 + y], [16, 24 + y]], 'coat', {r: 2.4, base: .14, drop: 1}); t.add([[13, 23 + y], [17, 23 + y], [17, 28 + y], [13, 28 + y]], 'skin', {r: 2, base: .06, drop: 0});
            t.add([[17, 10 + y], [27, 8 + y], [30, 13 + y], [28, 19 + y], [21, 20 + y], [17, 17 + y]], 'skin', {r: 4, drop: 2}); t.add([[18, 11 + y], [18, 16 + y], [14, 17 + y], [11, 15 + y], [13, 12 + y]], 'skin', {r: 2.4, swell: 1.2, base: .1, drop: 1}); t.box(19, 13 + y, 4, 1, 'ink', 0); if (act) { t.box(19, 12 + y, 3, 3, 'hair', 5); t.box(19, 13 + y, 2, 2, 'ink', 0); } t.box(18, 18 + y, 3, 1, 'ink', 1); t.box(27, 12 + y, 2, 5, 'hair', 4);
            t.add([[16, 11 + y], [18, 5 + y], [26, 2 + y], [34, 4 + y], [39, 10 + y], [40, 16 + y + s], [36, 14 + y], [32, 10 + y], [28, 10 + y], [22, 9 + y]], 'cap', {r: 3.4, base: .05, drop: 1, tone: (x, v) => (x + v * 2) % 7 < 2 ? .14 : -.03}); t.box(38, 16 + y + round(s), 4, 4, 'star', 3); t.box(38, 16 + y + round(s), 2, 2, 'star', 5);
        }
    });
});

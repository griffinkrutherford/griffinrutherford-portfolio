/* Still more of them for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max} = Math, TAU = PI * 2;

    /* ---------- After Hours ---------- */
    /* His own statue, on horseback; the money ran out at the horse. Looked at, he is a statue again. */
    cast('founder', {
        w: 46, h: 43, foot: [23, 27], wears: {bronze: 'teal', worn: 'gold', dark: 'navy', stone: 'bone', bird: 'steel', beak: 'rust', sash: 'red'}, second: {bronze: 'plum', worn: 'rose', sash: 'lemon', stone: 'moss', dark: 'ink'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 2 : 0, metal = (x, v) => grain(x >> 1, v >> 2, 4) > .86 ? 'worn' : 'bronze', cast = {of: metal}, k = act ? 0 : s;
            /* The horse. */
            for (const [x, foot, stuff] of [[17, 14 - k * 2, 'dark'], [32, 34 - k * 2, 'dark'], [14, act ? 8 : 11 + k * 2, 'bronze'], [35, 36 + k * 2, 'bronze']]) { const up = act && foot === 8 ? 6 : 0; t.add([[x - 2, 26], [x + 3, 26], [x + 1.5, 32], [foot + 3, 39 - up], [foot - 1, 39 - up], [x - 1.5, 32]], stuff, {r: 2, drop: 0, straight: true, base: stuff === 'dark' ? -.05 : .04}); t.box(round(foot) - 2, 38 - up, 5, 2, 'dark', 2); }
            t.line([[38, 23], [42, 25], [42 + s, 32], [44 + s, 35]], 'dark', 3, {thick: 2});
            t.add([[13, 22], [22, 20], [33, 19], [40, 22], [39, 30], [30, 31], [20, 31], [13, 29]], 'bronze', {r: 6, swell: 1.1, drop: 1, ...cast});
            t.add([[19, 28], [10, 25], [8, 19 + y], [5, 21 + y], [1, 22 + y], [0, 19 + y], [5, 14 + y], [9, 11 + y], [10, 14 + y], [15, 18], [21, 21]], 'bronze', {r: 4, base: .05, drop: 2, ...cast}); t.line([[11, 13 + y], [15, 18], [19, 21]], 'dark', 2, {thick: 2}); t.dot(5, 17 + y, 'dark', 0); t.dot(6, 17 + y, 'dark', 0); t.dot(1, 20 + y, 'dark', 1); t.line([[4, 21 + y], [12, 21], [19, 20]], 'sash', 3, {bent: false});
            /* Himself: a great deal of coat. */
            t.add([[20, 12 + y], [30, 11 + y], [35, 18 + y], [41, 24], [40, 28], [31, 26], [25, 25], [18, 22]], 'bronze', {r: 6, swell: 1.1, base: .02, drop: 2, folds: [[[[29, 16 + y], [33, 21], [38, 26]], 1.6, 1]], ...cast});
            t.add([[21, 22], [27, 23], [25, 29], [24, 34], [19, 35], [16, 34], [20, 30]], 'bronze', {r: 3, base: .1, drop: 2, ...cast});
            t.line([[21, 13 + y], [26, 18 + y], [30, 24]], 'sash', 3, {thick: 2}); t.box(24, 14 + y, 2, 2, 'worn', 5);
            /* The arm shows the way. It is always the same way. */
            const a = act ? -3 : 2; t.add([[20, 13 + y], [23, 17 + y], [16, 17 + y + a * .6], [9, 14 + y + a], [9, 11 + y + a], [15, 13 + y + a * .6]], 'bronze', {r: 2.6, base: .12, drop: 1, ...cast}); t.box(5, 11 + y + a, 5, 2, 'worn', 4); t.box(8, 12 + y + a, 3, 3, 'worn', 3);
            t.add([[21, 6 + y], [28, 5 + y], [30, 10 + y], [27, 14 + y], [22, 14 + y], [20, 11 + y], [18, 10 + y]], 'bronze', {r: 3.4, base: .1, drop: 1, ...cast}); t.box(20, 8 + y, 3, 1, 'dark', 0); t.add([[20, 11 + y], [26, 9 + y], [28, 14 + y], [24, 17 + y], [20, 15 + y]], 'bronze', {r: 2, base: -.08, drop: 0});
            t.add([[15, 8 + y], [21, 3 + y], [29, 2 + y], [36, 6 + y], [31, 7 + y], [23, 7 + y]].map(([x, v]) => [x, max(1, v)]), 'bronze', {r: 2.4, base: .1, drop: 1, ...cast});
            if (!hurt) { t.add([[25, 1], [29, 0], [32, 2], [35, 2], [31, 5], [26, 4]], 'bird', {r: 2, base: .1, drop: 0}); t.dot(24, 2, 'beak', 4); t.dot(26, 1, 'dark', 0); } // it does not mind the walking
            if (act) { t.box(4, 39, 38, 3, 'stone', 3); t.box(4, 39, 38, 1, 'stone', 5); t.box(4, 41, 38, 1, 'stone', 1); t.box(18, 40, 9, 1, 'worn', 4); }
        }
    });

    /* ---------- Paper Town ---------- */
    /* Long steps of always the same length: a pair of dividers with a spyglass, a bundle of maps and a measuring tape that has got away. */
    cast('surveyor', {
        w: 46, h: 43, foot: [23, 27], wears: {brass: 'gold', steel: 'steel', map: 'cream', ink: 'navy', coat: 'sea', lens: 'sky', tape: 'lemon', flag: 'red', leather: 'wood'}, second: {brass: 'rose', coat: 'moss', tape: 'teal', flag: 'sky', map: 'sky', leather: 'plum'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, wide = hurt ? 15 : act ? 6 : 10 + s * 3;
            t.line([[30, 22 + y], [38, 27], [35, 33], [42, 36], [44, 41]], 'tape', 4, {thick: 2}); for (const [x, v] of [[36, 26], [37, 31], [39, 35], [43, 39]]) t.dot(x, v, 'ink', 1);
            for (const [d, stuff] of [[1, 1], [-1, 0]]) { const x = 22 + d * wide; t.add([[20, 21 + y], [25, 21 + y], [x + 1.4, 39], [x, 42], [x - 1.4, 39]], 'steel', {r: 2.2, straight: true, base: stuff ? -.12 : .06, drop: stuff ? 0 : 1}); t.add([[19.5, 21 + y], [25.5, 21 + y], [22 + d * wide * .45 + 2.6, 30 + y * .5], [22 + d * wide * .45 - 2.6, 30 + y * .5]], 'brass', {r: 2.4, straight: true, base: stuff ? -.1 : .04, drop: 1}); }
            t.line([[22 - wide * .5, 32], [22, 34], [22 + wide * .5, 32]], 'brass', 3);
            /* Maps on his back, one half unrolled. */
            t.add([[26, 6 + y], [30, 4 + y], [38, 21 + y], [34, 23 + y]], 'map', {r: 2.6, straight: true, drop: 0}); t.add([[30, 9 + y], [34, 7 + y], [41, 19 + y], [37, 22 + y]], 'map', {r: 2.4, straight: true, base: -.05, drop: 1}); for (const [x, v] of [[27, 5], [32, 8]]) t.box(x, v + y, 2, 2, 'ink', 2); t.line([[30, 13 + y], [38, 9 + y]].map(([x, v]) => [x, v + 6]), 'flag', 3, {bent: false});
            t.add([[17, 15 + y], [28, 13 + y], [32, 20 + y], [29, 26 + y], [19, 27 + y], [15, 22 + y]], 'coat', {r: 5, swell: 1.1, drop: 2, folds: [[[[22, 17 + y], [23, 26 + y]], 1.2, .8]]}); t.add([[19, 22 + y], [25.5, 22 + y], [25.5, 27 + y], [19, 27 + y]], 'brass', {r: 3, base: .1, drop: 1}); t.box(21, 24 + y, 3, 1, 'ink', 1);
            /* The head is what he looks through. */
            const l = act ? -3 : 0;
            t.box(20, 10 + y, 3, 5, 'brass', 2);
            t.add([[14, 5 + y + l * .3], [28, 2 + y - l * .3], [29, 8 + y - l * .3], [15, 12 + y + l * .3]], 'brass', {r: 3, straight: true, base: .04, drop: 1}); t.add([[8, 6 + y + l * .6], [16, 4 + y + l * .3], [17, 12 + y + l * .3], [9, 13 + y + l * .6]], 'leather', {r: 3.4, straight: true, drop: 1});
            t.add([[4 + l, 5 + y + l * .8], [9, 5 + y + l * .6], [10, 14 + y + l * .6], [5 + l, 15 + y + l * .8]], 'brass', {r: 2.6, straight: true, base: .08, drop: 1}); t.box(3 + l, 7 + y + l * .8, 2, 7, 'lens', hurt ? 1 : 4); if (!hurt) t.box(3 + l, 8 + y + l * .8, 1, 2, 'lens', 5);
            t.add([[28, 3 + y], [31, 3 + y], [32, 7 + y], [29, 7 + y]], 'leather', {r: 2, straight: true, drop: 0});
            t.line([[22, 4 + y], [22, 0]], 'steel', 4, {bent: false}); t.add([[23, 1], [30, 1], [27, 3], [30, 5], [23, 5]].map(([x, v]) => [x, v - (y ? 0 : 1) + (y ? 1 : 1)]), 'flag', {r: 2, straight: true, base: .04, drop: 0});
            /* His hand, with the other end of the tape. */
            t.add([[18, 17 + y], [21, 20 + y], [14, 24 + y], [8, 23 + y + l], [9, 20 + y + l]], 'coat', {r: 2.4, base: .1, drop: 1}); t.box(5, 20 + y + l, 5, 4, 'tape', 3); t.box(5, 20 + y + l, 5, 1, 'tape', 5); t.box(4, 21 + y + l, 1, 4, 'tape', 4);
        }
    });

    /* ---------- Spelling ---------- */
    /* A very stout bee with reading glasses; the sting is a pen, and every letter she has ever sat on is still there. */
    cast('bee', {
        w: 46, h: 41, foot: [23, 25], wears: {fur: 'lemon', band: 'ink', wing: 'sky', face: 'gold', frame: 'red', lens: 'snow', tile: 'cream', letter: 'navy', book: 'sea', page: 'bone', nib: 'steel', leg: 'ink'}, second: {fur: 'green', band: 'plum', frame: 'sky', book: 'red', wing: 'cream', face: 'lemon'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 3 : 0, k = round(s);
            t.add([[24, 17 + y], [26, 7 + y], [33, 1 + y], [41, 1 + y], [43, 7 + y], [37, 14 + y], [29, 19 + y]], 'wing', {r: 3, swell: .8, base: -.05, drop: 0, folds: [[[[27, 17 + y], [33, 9 + y], [40, 4 + y]], -1.2, .7]]}); t.add([[21, 17 + y], [19, 8 + y], [23, 2 + y], [30, 3 + y], [31, 10 + y], [27, 18 + y]], 'wing', {r: 3, swell: .8, base: .06, drop: 1, folds: [[[[23, 17 + y], [25, 10 + y], [27, 5 + y]], -1.2, .7]]});
            t.add([[38, 27], [43, 29 + (act ? -3 : 0)], [46, 34 + (act ? -6 : 0)], [41, 32 + (act ? -3 : 0)], [38, 32]], 'nib', {r: 2, base: .06, drop: 0}); t.dot(44, 33 + (act ? -6 : 0), 'letter', 1);
            t.add([[16, 19], [26, 16], [36, 19], [41, 26], [40, 33], [33, 38], [23, 37], [16, 32], [13, 25]], 'fur', {r: 9, swell: 1.15, fuzz: .25, drop: 1, of: (x, v) => floor((x - (v - 27) * (v - 27) * .03 - 14) / 5) % 2 === 1 ? 'band' : 'fur'});
            for (const [x, v] of [[19, 35], [25, 37], [31, 36]]) { t.line([[x, v - 1], [x - 1 + k * .6, v + 3], [x - 3 + k, 40]], 'leg', 3, {bent: false}); t.box(round(x - 4 + k), 39, 3, 2, 'leg', 2); }
            /* Two letters in the fur. */
            t.add([[27, 24], [34, 22], [36, 29], [29, 31]], 'tile', {r: 2, straight: true, base: .04, drop: 2}); t.stamp(['##.', '#.#', '##.', '#.#', '##.'], 30, 24, {'#': ['letter', 1]});
            t.add([[21, 30], [26, 31], [25, 36], [20, 35]], 'tile', {r: 2, straight: true, drop: 1}); t.box(22, 32, 2, 1, 'letter', 1); t.box(22, 32, 1, 3, 'letter', 1);
            t.add([[7, 12 + y], [14, 9 + y], [20, 12 + y], [21, 20 + y], [17, 25 + y], [9, 25 + y], [5, 21 + y], [3, 17 + y]], 'face', {r: 5.4, swell: 1.1, fuzz: .15, base: .04, drop: 2}); t.add([[13, 20 + y], [21, 16 + y], [23, 23], [18, 28], [12, 26 + y]], 'lens', {r: 3, fuzz: .3, base: -.1, drop: 1}); // her collar
            t.line([[12, 10 + y], [10, 4 + y], [5, 1 + y], [2, 3 + y]], 'leg', 3); t.box(1, 3 + y, 3, 2, 'leg', 2); t.line([[15, 10 + y], [15, 4 + y], [12, 1 + y]], 'leg', 2); t.box(10, y, 3, 2, 'leg', 2);
            /* Reading glasses, on a chain that has long been lost. */
            t.box(4, 13 + y, 7, 6, 'frame', 3); t.box(5, 14 + y, 5, 4, 'wing', 3); t.box(4, 13 + y, 7, 1, 'frame', 4); t.line([[11, 15 + y], [18, 14 + y]], 'frame', 4, {bent: false}); t.box(2, 15 + y, 2, 1, 'frame', 2);
            if (hurt) t.box(5, 16 + y, 5, 1, 'leg', 0); else { t.box(5, 14 + y, 4, 3 + act, 'lens', 5); t.box(5, 15 + y, 2, 2 + act, 'leg', 0); } t.box(5, 11 + y - act, 6, 1, 'leg', 1); t.line([[5, 22 + y], [8, 23 + y], [11, 21 + y]], 'leg', 1); t.box(13, 20 + y, 3, 2, 'frame', 5);
            /* The big dictionary. */
            const u = act ? -4 : 0;
            t.add([[1, 26 + u], [13, 28 + u], [13, 37 + u], [1, 35 + u]], 'page', {r: 2, straight: true, drop: 1}); t.add([[0, 25 + u], [12, 27 + u], [12, 36 + u], [0, 34 + u]], 'book', {r: 2, straight: true, drop: 0}); t.box(4, 28 + u, 5, 1, 'fur', 4); t.box(5, 30 + u, 3, 3, 'fur', 3); t.add([[12, 27], [17, 28], [15, 32 + u * .5], [10, 33 + u]], 'leg', {r: 2, base: .1, drop: 1});
        }
    });

    /* ---------- Other People's Shoes ---------- */
    /* An old lace-up that has looked for the right one since the move. The laces have become hands; one holds the notice. */
    cast('leftone', {
        w: 46, h: 42, foot: [23, 27], wears: {hide: 'wood', cuff: 'rust', lace: 'cream', sole: 'gold', tongue: 'wine', nail: 'steel', paper: 'bone', ink: 'ink', patch: 'teal', white: 'snow'}, second: {hide: 'navy', cuff: 'sea', lace: 'lemon', tongue: 'rose', patch: 'red', sole: 'rust'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), jaw = hurt ? 0 : act ? 4 : 2;
            t.add([[24, 2 + y], [31, 1 + y], [32, 9 + y], [27, 14 + y], [21, 10 + y]], 'tongue', {r: 3, base: .02, drop: 0});
            t.line([[33, 7 + y], [39, 8 + y], [43, 13 + y + s], [41, 18 + y + s]], 'lace', 4, {thick: 2}); t.box(40, 18 + y + round(s), 2, 4, 'nail', 4);
            /* Leather: a tall shaft that has sunk into folds, and the toe. */
            t.add([[24, 6 + y], [33, 5 + y], [39, 8 + y], [40, 17 + y], [42, 27 + y], [41, 34 + b], [28, 35 + b], [8, 34 + b], [3, 31 + b], [3, 25 + y], [9, 21 + y], [17, 19 + y], [22, 13 + y]], 'hide', {r: 8, swell: 1.1, drop: 0, folds: [[[[26, 21 + y], [33, 19 + y], [40, 22 + y]], 1.8, 1.1], [[[27, 26 + y], [34, 24 + y], [41, 27 + y]], 1.6, 1.1], [[[9, 25 + y], [13, 28 + y], [14, 34 + b]], 1.3, .9]]});
            t.add([[31, 4 + y], [40, 6 + y], [41, 11 + y], [33, 10 + y]], 'cuff', {r: 2.4, base: .08, drop: 1}); t.line([[28, 13 + y], [33, 16 + y], [40, 15 + y]], 'cuff', 4);
            t.add([[36, 21 + y], [42, 22 + y], [42, 34 + b], [35, 34 + b]], 'cuff', {r: 3, base: -.04, drop: 1}); t.add([[15, 25 + y], [22, 24 + y], [23, 30 + y], [16, 31 + y]], 'patch', {r: 2, straight: true, drop: 0}); for (const [x, v] of [[14, 26], [18, 24], [23, 27], [20, 31], [15, 30]]) t.dot(x, v + y, 'lace', 4);
            /* Lacing, and a tired eye where an eyelet was. */
            for (const [x, v] of [[23, 11], [21, 15], [17, 18]]) { t.line([[x - 1, v + y], [x + 6, v + 3 + y]], 'lace', 5, {bent: false}); t.line([[x - 1, v + 1 + y], [x + 6, v + 4 + y]], 'lace', 2, {bent: false}); t.dot(x + 7, v + 3 + y, 'nail', 5); }
            if (hurt) t.box(8, 24 + y, 5, 1, 'ink', 0); else { t.box(7, 22 + y, 6, 5, 'cuff', 2); t.box(8, 23 + y, 4, 3, 'white', 5); t.box(8, 24 + y, 2, 2, 'ink', 0); t.box(7, 22 + y, 6, 1 + !act, 'cuff', 4); }
            /* The sole has come loose in front. */
            t.box(4, 34 + b, 20, jaw + 2, 'ink', 0); for (let x = 8; x < 22; x += 6) t.box(x, 34 + b, 1, 2, 'nail', 5);
            t.add([[24, 34 + b], [43, 33 + b], [44, 38], [31, 39], [25, 38]], 'sole', {r: 2, base: -.04, drop: 0}); t.box(34, 38, 10, 3, 'ink', 2); t.box(34, 38, 10, 1, 'ink', 4);
            t.add([[1, 36 + b + jaw], [12, 36 + b + jaw], [28, 35 + b], [28, 38], [12, 39 + b * .5 + jaw * .4], [1, 39 + b + jaw * .5]].map(([x, v]) => [x, Math.min(41, v)]), 'sole', {r: 2, base: .06, drop: 0});
            const u = act ? -5 : 0;
            t.line([[23, 14 + y], [15, 10 + y + u * .4], [11, 13 + y + u]], 'lace', 4, {thick: 2}); t.add([[1, 6 + y + u], [12, 4 + y + u], [13, 17 + y + u], [2, 19 + y + u]].map(([x, v]) => [x, max(1, v)]), 'paper', {r: 2, straight: true, base: .02, drop: 1}); // "Have you seen": a shoe, turned the other way
            const v = max(3, 8 + y + u); t.box(4, v, 6, 1, 'ink', 1); t.box(7, v + 3, 3, 5, 'cuff', 2); t.box(4, v + 5, 6, 3, 'cuff', 2); t.box(4, v + 8, 7, 1, 'ink', 1);
        }
    });

    /* ---------- Coin Street, Cold Snap ---------- */
    /* The town's own: a green barrel on wheels, a driver who has never been seen without gloves, and the broom. */
    cast('sweeper', {
        w: 46, h: 38, foot: [23, 22], wears: {tank: 'green', cab: 'red', glass: 'sea', rubber: 'ink', steel: 'steel', straw: 'gold', lamp: 'light', glove: 'cream', cap: 'navy', dirt: 'wood'}, second: {tank: 'plum', cab: 'lemon', straw: 'rose', glass: 'navy', cap: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .5 ? -1 : 0, y = b + (hurt ? 1 : 0);
            t.add([[20, 11 + y], [27, 5 + y], [37, 5 + y], [43, 11 + y], [45, 20 + y], [42, 29 + y], [32, 31 + y], [20, 30 + y]], 'tank', {r: 9, swell: 1.15, drop: 0, tone: (x, v) => (x === 29 || x === 37) ? -.22 : x === 30 || x === 38 ? .1 : 0}); t.box(24, 27 + y, 20, 2, 'tank', 1);
            t.box(31, 3 + y, 6, 2, 'steel', 3); t.box(32, 1 + y, 4, 2, 'lamp', act || floor(p * 2) ? 4 : 2); t.line([[42, 9 + y], [45, 5 + y], [45, 1 + y]], 'steel', 3, {bent: false}); t.box(32, 15 + y, 4, 5, 'straw', 4); t.box(33, 14 + y, 2, 7, 'straw', 4); t.box(33, 16 + y, 2, 3, 'tank', 1); // the town's crest
            /* The cab, and who drives. */
            t.add([[8, 15 + y], [11, 7 + y], [22, 6 + y], [24, 31 + y], [6, 31 + y], [5, 22 + y]], 'cab', {r: 4, drop: 2, folds: [[[[6, 23 + y], [23, 23 + y]], 1.2, .8]]});
            t.add([[10, 15 + y], [12, 9 + y], [20, 9 + y], [21, 19 + y], [9, 19 + y]], 'glass', {r: 2, swell: .4, base: -.14, drop: 0, tone: (x, v) => (x + v - y) % 11 < 2 ? .22 : 0});
            if (!hurt) { t.box(14, 12 + y, 6, 2, 'cap', 2); t.box(12, 13 + y, 8, 1, 'cap', 4); t.box(14, 14 + y, 5, 3, 'glove', 3); t.box(12, 15 + y, 2, 2, 'glove', 4); } t.box(13, 17 + y, 7, 2, 'cap', 3);
            t.add([[8, 18 + y], [13, 17 + y], [14, 21 + y], [9, 22 + y]], 'glove', {r: 2, base: .08, drop: 1}); t.box(6, 25 + y, 3, 3, 'lamp', 4); t.box(12, 26 + y, 9, 1, 'cab', 5); t.box(4, 5 + y, 8, 2, 'steel', 4); t.box(4, 5 + y, 2, 5, 'steel', 3); // mirror
            for (const [x, r] of [[34, 6], [18, 5]]) { t.add(ring(x, 37 - r, r), 'rubber', {r: 3, base: .04, drop: 0}); t.box(x - 2, 35 - r, 4, 4, 'steel', 3); t.box(x - 2 + (p < .5 ? 0 : 2), 35 - r + (floor(p * 4) & 1 ? 2 : 0), 2, 2, 'steel', 5); }
            /* The broom: it turns, but only its tips show it. */
            t.box(4, 26 + y, 6, 2, 'steel', 3); t.add([[1, 28], [12, 28], [14, 36], [7, 37], [0, 36]], 'straw', {r: 4, drop: 0, tone: (x, v) => ((x + (v > 33 ? round(s) : 0)) % 3 === 0 ? -.2 : .05)}); t.box(2, 28, 10, 1, 'dirt', 2); if (act) for (const [x, v] of [[1, 24], [4, 22], [0, 20]]) t.box(x, v, 2, 1, 'dirt', 4);
        }
    });

    /* Half of him is moustache. Rime on his back, an old scarf, and very small feet for all that. */
    cast('walrus', {
        w: 46, h: 40, foot: [22, 24], wears: {hide: 'rust', belly: 'gold', whisker: 'cream', tusk: 'bone', ice: 'snow', scarf: 'sea', ink: 'ink', nose: 'ink'}, second: {hide: 'navy', belly: 'slate', scarf: 'red', whisker: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, n = act ? -3 : 0;
            t.add([[36, 30], [42, 29], [45, 33 - s], [43, 38], [36, 38]], 'hide', {r: 3, base: -.08, drop: 0});
            t.add([[13, 14 + y], [22, 8 + y], [32, 11 + y * .5], [40, 20], [43, 31], [38, 37], [24, 38], [11, 37], [8, 27]], 'hide', {r: 11, swell: 1.1, drop: 0, folds: [[[[30, 14], [32, 22], [30, 30]], 1.8, 1.2], [[[37, 20], [37, 28], [34, 35]], 1.6, 1.1]]});
            t.add([[11, 27], [18, 26], [22, 32], [19, 37], [11, 37], [9, 32]], 'belly', {r: 4, base: -.02, drop: 0, line: false});
            t.add([[22, 9 + y], [31, 10 + y * .5], [38, 17], [41, 24], [37, 22], [34, 23], [31, 17], [27, 18], [25, 13 + y * .5]], 'ice', {r: 2.4, drop: 1}); // it has been out for a while
            t.add([[21, 28], [27, 29], [26 - s, 35], [21 - s * 1.5, 39], [14 - s * 1.5, 39], [17, 34]], 'hide', {r: 3, base: .08, drop: 2, folds: [[[[17, 37], [20, 35]], .8, .6]]});
            t.add([[9, 21 + y], [18, 24 + y], [27, 18 + y * .5], [29, 22 + y * .5], [20, 29], [10, 27 + y * .5]], 'scarf', {r: 2.4, base: .05, drop: 1, tone: (x, v) => (x + v) % 6 < 2 ? .16 : -.04}); t.add([[22, 25], [27, 24], [30 + s * .5, 33], [25 + s * .5, 34]], 'scarf', {r: 2, drop: 1, tone: (x, v) => v % 4 < 1 ? .2 : 0});
            t.add([[7, 7 + y + n], [14, 2 + y + n], [22, 4 + y + n], [26, 12 + y], [24, 20 + y], [15, 23 + y], [8, 20 + y + n], [5, 13 + y + n]], 'hide', {r: 7, swell: 1.1, base: .04, drop: 2, folds: [[[[19, 8 + y + n], [21, 13 + y], [20, 18 + y]], 1.1, .8]]});
            for (const [x, base] of [[11, -.1], [5, .06]]) t.add([[x, 17 + y + n], [x + 3.6, 17 + y + n], [x + 3, 25 + y + n], [x + .6, 31 + y + n], [x, 25 + y + n]], 'tusk', {r: 2, base, drop: 1});
            t.add([[0, 14 + y + n], [5, 11 + y + n], [12, 12 + y + n], [18, 15 + y + n], [19, 21 + y + n], [15, 23 + y + n], [11, 20 + y + n], [7, 22 + y + n], [3, 21 + y + n]], 'whisker', {r: 3.4, swell: 1.1, base: .03, drop: 2, folds: [[[[6, 13 + y + n], [5, 21 + y + n]], 1, .7], [[[12, 13 + y + n], [15, 22 + y + n]], 1, .7]]});
            t.add([[2, 10 + y + n], [7, 9 + y + n], [8, 13 + y + n], [3, 14 + y + n]], 'nose', {r: 2, base: .08, drop: 0}); if (hurt) t.box(11, 9 + y, 4, 1, 'ink', 0); else { t.box(11, 8 + y + n, 3, 2, 'ink', 0); t.dot(11, 8 + y + n, 'ice', 5); } t.box(10, 5 + y + n - act, 6, 2, 'whisker', 4);
        }
    });
});

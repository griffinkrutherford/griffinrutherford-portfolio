/* Coin Street, the Laundromat, Lost Mail and more for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max, min} = Math, TAU = PI * 2, low = list => list.map(([x, y]) => [x, max(1, y)]);

    /* Only its front end: the rest of the dog is as long as it is and lies in the streets. */
    cast('longdog', {
        w: 30, h: 28, foot: [17, 15], wears: {coat: 'wood', ear: 'wine', snout: 'gold', ink: 'ink', collar: 'red', brass: 'lemon', white: 'snow'}, second: {coat: 'slate', ear: 'navy', snout: 'bone', collar: 'green'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 3 : 0;
            t.add([[15, 12], [24, 10], [28, 14], [28, 22], [22, 25], [14, 22]], 'coat', {r: 6, drop: 0}); t.add([[14, 12 + y * .5], [19, 11], [22, 23], [17, 25]], 'collar', {r: 2, base: .06, drop: 1}); t.box(15, 23, 4, 4, 'brass', 4); t.box(15, 23, 2, 2, 'brass', 5);
            t.add([[9, 7 + y], [15, 3 + y], [22, 5 + y], [23, 12 + y], [18, 18 + y], [11, 19 + y], [5, 19 + y], [1, 17 + y], [1, 13 + y], [6, 11 + y]], 'coat', {r: 5, swell: 1.1, base: .02, drop: 2}); t.add([[2, 14 + y], [9, 13 + y], [12, 17 + y], [6, 20 + y], [1, 18 + y]], 'snout', {r: 2.6, base: .02, drop: 0, line: false});
            t.box(0, 12 + y, 4, 3, 'ink', 2); t.dot(1, 12 + y, 'ink', 5); t.line([[3, 18 + y], [7, 18 + y], [10, 16 + y]], 'ink', 1); if (hurt) t.box(9, 10 + y, 4, 1, 'ink', 0); else { t.box(9, 8 + y, 3, 3, 'white', 5); t.box(9, 9 + y, 2, 2, 'ink', 0); } t.box(9, 6 + y - act, 5, 1, 'snout', 4);
            t.add([[16, 4 + y], [21, 3 + y], [25, 8 + y], [25 + s, 17 + y], [21 + s, 20 + y], [18, 15 + y], [16, 9 + y]], 'ear', {r: 3.4, swell: 1.1, base: .05, drop: 2});
        }
    });

    /* A tortoise that somebody trusted with the money. The dial is on its back, where it cannot see who turns it. */
    cast('strongbox', {
        w: 46, h: 38, foot: [24, 22], wears: {iron: 'slate', band: 'gold', skin: 'moss', dial: 'cream', ink: 'ink', coin: 'lemon', white: 'snow'}, second: {iron: 'wine', band: 'steel', skin: 'gold', dial: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', k = s * 1.6, pull = hurt ? 6 : 0, n = act ? -3 : 0;
            for (const [x, f, base] of [[33, 33 - k, -.16], [20, 20 - k, -.16], [38, 39 + k, .04], [16, 14 + k, .04]]) { t.add([[x - 3, 26], [x + 4, 26], [f + 4, 35], [f - 3, 35]], 'skin', {r: 3, base, drop: 0}); t.box(round(f) - 3, 34, 7, 3, 'skin', base < 0 ? 1 : 3); for (const i of [0, 2, 4]) t.dot(round(f) - 3 + i, 36, 'white', 3); }
            t.add([[42, 25], [46, 27 + s], [41, 29]], 'skin', {r: 2, drop: 0});
            t.add([[16, 28], [10 + pull, 24], [8 + pull, 18 + n], [14 + pull, 15 + n], [19, 20]], 'skin', {r: 3, base: -.06, drop: 0, folds: [[[[12 + pull, 22], [17, 19]], 1, .6]]});
            t.add([[2 + pull, 16 + n], [5 + pull, 11 + n], [12 + pull, 10 + n], [16 + pull, 14 + n], [14 + pull, 20 + n], [8 + pull, 22 + n], [2 + pull, 20 + n]], 'skin', {r: 4, swell: 1.1, base: .06, drop: 1}); t.line([[2 + pull, 19 + n], [6 + pull, 19 + n], [9 + pull, 17 + n]], 'ink', 1); if (hurt) t.box(6 + pull, 14, 4, 1, 'ink', 0); else { t.box(6, 13 + n, 3, 3, 'white', 5); t.box(6, 14 + n, 2, 2, 'ink', 0); t.box(5, 12 + n, 5, 1, 'skin', 1); }
            t.add([[17, 8], [21, 3], [38, 2], [43, 7], [45, 27], [42, 31], [18, 32], [14, 28]], 'iron', {r: 5, swell: 1.1, drop: 1, straight: true}); t.add([[13, 26], [45, 25], [45, 30], [14, 31]], 'band', {r: 2, straight: true, base: .02, drop: 1}); t.line([[20, 4], [19, 26]], 'band', 3, {bent: false, thick: 2}); t.box(19, 4, 1, 22, 'band', 4);
            for (const [x, v] of [[23, 5], [40, 5], [23, 22], [42, 22]]) { t.box(x, v, 2, 2, 'band', 4); t.dot(x, v, 'band', 5); } t.box(40, 9, 3, 4, 'band', 2); t.box(40, 16, 3, 4, 'band', 2);
            t.add(ring(31, 14, 7.6), 'band', {r: 2, base: .02, drop: 1}); t.add(ring(31, 14, 5.4), 'dial', {r: 3, swell: .5, base: .04, drop: 0}); for (let i = 0; i < 6; i++) t.dot(30.5 + cos(i / 6 * TAU) * 4, 13.5 + sin(i / 6 * TAU) * 4, 'ink', 1);
            const a = act ? p * TAU : .7; t.line([[31, 14], [31 + cos(a) * 4, 14 + sin(a) * 4]], 'ink', 1, {bent: false}); t.box(30, 13, 3, 3, 'band', 4); t.box(27, 1, 6, 2, 'ink', 1); t.box(28, 0, 4, 2, 'coin', 4); // it swallows them on top
        }
    });

    /* A crossing guard on skates, wrapped up to the eyes. The sign has more to say than whoever holds it. */
    cast('warden', {
        w: 46, h: 43, foot: [25, 27], wears: {coat: 'lemon', stripe: 'steel', scarf: 'sea', hat: 'plum', fluff: 'snow', sign: 'red', white: 'bone', pole: 'wood', skin: 'skin', mitt: 'red', iron: 'steel', ink: 'ink'}, second: {coat: 'rose', scarf: 'green', hat: 'teal', sign: 'navy', mitt: 'navy'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 3 : 0, k = round(s * 3), a = act ? -3 : 0, lean = round(s);
            for (const [x, f, base, up] of [[29, 34 + k, -.12, s > .4], [23, 20 - k, .04, s < -.4]]) { t.add([[x - 3, 31], [x + 4, 31], [f + 3, 38 - up], [f - 2, 38 - up]], 'coat', {r: 3, base: base - .1, drop: 0}); t.box(f - 4, 36 - up, 8, 3, 'mitt', base < 0 ? 1 : 3); t.box(f - 5, 40 - up, 11, 1, 'iron', 5); t.box(f - 3, 39 - up, 1, 1, 'iron', 3); t.box(f + 2, 39 - up, 1, 1, 'iron', 3); }
            t.add([[19, 19 + y], [30, 17 + y], [38, 24 + y], [40, 33], [30, 36], [18, 35], [15, 28 + y]], 'coat', {r: 8, swell: 1.15, drop: 1, folds: [[[[31, 21 + y], [34, 28], [33, 35]], 1.6, 1.1]]}); t.box(16, 30, 24, 2, 'stripe', 5); t.box(16, 32, 24, 1, 'stripe', 2); t.line([[27, 19 + y], [28, 30]], 'stripe', 4, {thick: 1, bent: false});
            t.add([[19, 9 + y], [29, 8 + y], [31, 14 + y], [27, 19 + y], [20, 19 + y]], 'skin', {r: 4, drop: 0}); if (hurt) t.box(19, 13 + y, 4, 1, 'ink', 0); else { t.box(19, 12 + y, 3, 2 + act, 'fluff', 5); t.box(19, 12 + y, 2, 2 + act, 'ink', 0); }
            t.add([[15, 16 + y], [23, 14 + y], [32, 14 + y], [35, 19 + y], [30, 23 + y], [20, 23 + y]], 'scarf', {r: 3.4, swell: 1.1, base: .04, drop: 2, folds: [[[[17, 19 + y], [25, 18 + y], [34, 18 + y]], 1.3, .8]]}); t.add([[31, 18 + y], [38, 17 + y], [44, 20 + y + s], [44, 24 + y + s], [36, 22 + y]], 'scarf', {r: 2, base: .04, drop: 1, tone: x => x % 4 === 0 ? -.2 : 0});
            t.add(low([[17, 10 + y], [18, 4 + y], [25, 1 + y], [32, 4 + y], [33, 11 + y], [25, 9 + y]]), 'hat', {r: 4, drop: 1, tone: (x, v) => x % 3 === 0 ? -.14 : 0}); t.add([[16, 9 + y], [25, 7 + y], [33, 9 + y], [33, 12 + y], [25, 11 + y], [17, 12 + y]], 'hat', {r: 2, base: .12, drop: 1}); t.box(24, y ? y - 1 : 0, 4, 3, 'fluff', 4);
            /* Pole and sign: STOP, as a picture. */
            t.line([[9 + lean, 8 + a], [12, 22 + y + a], [16, 39 + a]], 'pole', 3, {thick: 2});
            t.add([[4, 1], [11, 0], [17, 5], [17, 12], [12, 17], [5, 17], [0, 12], [0, 5]].map(([x, v]) => [x + 1 + lean, max(1, v + 3 + a)]), 'sign', {r: 2.4, straight: true, swell: .8, drop: 1}); t.box(4 + lean, 10 + a, 11, 4, 'white', 4); t.box(4 + lean, 10 + a, 11, 1, 'white', 5);
            t.add([[21, 21 + y], [25, 25 + y], [17, 29 + y + a], [11, 28 + y + a], [12, 24 + y + a]], 'coat', {r: 3, base: .08, drop: 2}); t.add([[8, 23 + y + a], [14, 22 + y + a], [15, 28 + y + a], [9, 29 + y + a]], 'mitt', {r: 2.6, base: .06, drop: 1});
        }
    });

    /* ---------- The Laundromat ---------- */
    /* Long legs, a flat back, a shirt for a saddle; the iron is the head, and it steams when it thinks. */
    cast('board', {
        w: 46, h: 43, foot: [25, 27], wears: {cloth: 'sky', leg: 'steel', iron: 'steel', handle: 'red', shirt: 'bone', cord: 'ink', steam: 'snow', button: 'navy', foot: 'ink'}, second: {cloth: 'rose', handle: 'green', shirt: 'lemon', leg: 'gold'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', d = hurt ? 6 : 0, k = s * 2;
            for (const [x, f, base] of [[34, 27 - k, 1], [22, 34 - k, 1], [36, 24 + k, 0], [20, 38 + k, 0]]) { t.line([[x, 19 + d], [f, 40]], 'leg', base ? 1 : 4, {bent: false, thick: 2}); t.box(round(f) - 2, 40, 5, 2, 'foot', base ? 1 : 3); } t.box(28, 29 + (d >> 1), 3, 3, 'handle', 4);
            t.add([[9, 14 + d], [16, 13 + d], [38, 12 + d], [44, 15 + d], [43, 20 + d], [36, 21 + d], [15, 21 + d]], 'cloth', {r: 3, drop: 0, of: (x, v) => (floor(x / 3) + floor((v - d) / 3)) % 2 ? 'cloth' : 'cloth', tone: (x, v) => (floor(x / 3) + floor((v - d) / 3)) % 2 ? -.16 : .1}); t.box(13, 20 + d, 28, 1, 'leg', 2);
            t.add([[24, 11 + d], [36, 10 + d], [38, 20 + d], [40, 28 + d], [36, 30 + d], [33, 24 + d], [31, 31 + d], [26, 30 + d], [25, 20 + d]], 'shirt', {r: 3, drop: 2, folds: [[[[31, 12 + d], [32, 20 + d], [30, 29 + d]], 1.2, .8]]}); for (const v of [15, 19, 23]) t.dot(29, v + d, 'button', 2); t.add([[24, 9 + d], [32, 8 + d], [36, 11 + d], [28, 12 + d]], 'shirt', {r: 2, base: .1, drop: 1});
            /* Neck and head. */
            const n = act ? -3 : 0; t.add([[11, 16 + d], [18, 17 + d], [17, 10 + d], [14, 6 + d + n], [9, 8 + d + n]], 'cloth', {r: 3, base: -.04, drop: 1});
            t.add([[0, 13 + d + n], [6, 6 + d + n], [16, 4 + d + n], [18, 9 + d + n], [17, 13 + d + n]], 'iron', {r: 4, swell: 1.1, base: .04, drop: 2, straight: true}); t.box(0, 13 + d + n, 18, 2, 'iron', 1); t.box(1, 13 + d + n, 16, 1, 'iron', 5);
            t.line([[8, 6 + d + n], [9, 2 + d + n], [16, 2 + d + n], [17, 6 + d + n]].map(([x, v]) => [x, max(1, v)]), 'handle', 4, {thick: 2}); t.line([[17, 4 + d + n], [22, 2 + d], [25, 6 + d]], 'cord', 3); if (hurt) t.box(8, 10 + d, 4, 1, 'button', 0); else { t.box(8, 8 + n, 4, 3, 'shirt', 5); t.box(8, 9 + n, 2, 2, 'button', 0); t.box(8, 8 + n, 4, 1, 'iron', 1); }
            if (act) for (const [x, v] of [[0, 4], [3, 1], [1, 7]]) t.box(x, v, 3, 2, 'steam', 4);
        }
    });

    /* A gentleman's sleeve without the gentleman. Two of them; one is tidy. */
    const cuff = other => ({
        w: 38, h: 38, foot: [19, 23], wears: {sleeve: other ? 'navy' : 'ink', cuff: 'snow', hand: 'gold', stone: other ? 'sea' : 'red', brass: 'gold', dark: 'ink'}, second: {sleeve: other ? 'moss' : 'wine', hand: 'steel', stone: other ? 'green' : 'plum', cuff: 'cream', brass: 'steel'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU + (other ? 2 : 0)), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, l = other ? 2 : 0;
            /* Fingers for legs. */
            for (const [i, x] of [11, 17, 23, 29].entries()) { const up = (i % 2 ? s : -s) > .3 ? 2 : 0, f = x + (i % 2 ? s : -s) * 1.6 - 1; t.add([[x - 3, 23 + y * .6], [x + 3, 23 + y * .6], [x + 2.6, 30], [f + 2, 37 - up], [f - 2, 37 - up], [x - 3.4, 30]], 'hand', {r: 3, swell: 1.1, base: i % 2 ? -.06 : .04, drop: 0}); }
            t.add([[8, 21 + y], [2, 24 + y], [1, 30 + y * .4 - act * 4], [5, 32 + y * .4 - act * 4], [10, 28 + y * .5]], 'hand', {r: 3, base: .08, drop: 1}); // the thumb
            t.add([[7, 19 + y], [32, 18 + y], [33, 26 + y * .6], [20, 29 + y * .5], [7, 27 + y * .6]], 'hand', {r: 5, drop: 1});
            t.add([[9, 14 + y], [10, 6 + y], [14, 1 + y], [28, 1 + y], [31, 6 + y], [31, 14 + y]], 'sleeve', {r: 6, straight: true, drop: 0, folds: [[[[24, 2 + y], [22, 8 + y], [24, 14 + y]], 1.8, 1.1]], tone: (x, v) => (x + v) % 4 === 0 ? .08 : 0}); t.add([[14, 3 + y], [20, 2 + y], [28, 3 + y], [20, 5 + y]], 'dark', {r: 2, base: -.2, drop: 0}); for (const v of [7, 10]) { t.box(27, v + y, 2, 2, 'brass', 4); t.dot(27, v + y, 'brass', 5); }
            t.add([[5, 13 + y + l], [34, 11 + y], [35, 20 + y], [6, 23 + y + l]], 'cuff', {r: 4, straight: true, base: .02, drop: 2}); t.line([[7, 14 + y + l], [33, 13 + y]], 'cuff', 3, {bent: false}); if (other) t.add([[24, 12 + y], [36, 8 + y], [37, 14 + y], [28, 18 + y]], 'cuff', {r: 2, base: .1, drop: 1});
            t.add(ring(14, 17 + y + l * .5, 5), 'brass', {r: 2, base: .06, drop: 1}); t.add(ring(14, 17 + y + l * .5, 3), 'stone', {r: 3, base: hurt ? -.2 : .08, drop: 0}); if (act) t.box(12, 14 + y, 2, 2, 'cuff', 5);
        }
    });
    cast('cuff', cuff(false)); cast('cuff2', cuff(true));

    /* The machine only wears the washing: a wet sweater climbs out of the door, and the goldfish lives here. */
    cast('bigload', {
        w: 46, h: 43, foot: [24, 27], wears: {tin: 'bone', trim: 'steel', glass: 'sea', wool: 'green', cuff: 'gold', fish: 'rust', foam: 'snow', lamp: 'red', ink: 'ink', foot: 'ink'}, second: {tin: 'teal', wool: 'navy', cuff: 'lemon', fish: 'red', trim: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .4 ? -1 : 0, y = b + (hurt ? 1 : 0), a = act ? -7 : 0;
            for (const [x, up] of [[17, s > .4], [36, s < -.4]]) { t.box(x, 38 - up, 5, 3, 'trim', 2); t.box(x - 1, 40 - up, 7, 2, 'foot', 2); }
            t.add([[41, 9 + y], [45, 11 + y], [45, 36 + y], [41, 39 + y]], 'tin', {r: 2, straight: true, base: -.24, drop: 0}); t.add([[13, 7 + y], [42, 7 + y], [42, 39 + y], [13, 39 + y]], 'tin', {r: 3, straight: true, drop: 0}); t.box(14, 14 + y, 28, 1, 'tin', 1); t.box(32, 9 + y, 8, 4, 'ink', 1); for (const [x, n] of [[33, 4], [35, hurt ? 1 : 4], [37, 2]]) t.box(x, 10 + y, 1, 2, 'lamp', n);
            t.add(ring(20, 10.5 + y, 2.4), 'trim', {r: 2, drop: 0}); t.add(ring(26, 10.5 + y, 2.4), 'trim', {r: 2, drop: 0}); t.dot(20, 9 + y, 'ink', 1); t.dot(27, 10 + y, 'ink', 1);
            t.add([[12, 5 + y], [30, 3 + y], [43, 5 + y], [43, 8 + y], [13, 8 + y]], 'trim', {r: 2, straight: true, base: .1, drop: 1}); t.add([[31, 1 + y + 1], [41, 1 + y + 1], [41, 6 + y], [31, 6 + y]], 'wool', {r: 2, drop: 0}); t.box(31, 4 + y, 10, 1, 'cuff', 4); // folded, on top
            t.add(ring(28, 26 + y, 11), 'trim', {r: 2.6, base: .02, drop: 1}); t.add(ring(28, 26 + y, 8.6), 'glass', {r: 4, swell: .6, base: -.14, drop: 0, tone: (x, v) => v < 21 + y + sin(x * .7 + p * TAU) ? -.2 : 0});
            for (const [x, v] of [[31, 21], [34, 24], [32, 31]]) t.box(x, v + y, 2, 2, 'foam', 4); const fx = 31 + round(s); t.add([[fx - 2, 27 + y], [fx + 1, 25 + y], [fx + 3, 27 + y], [fx + 5, 25 + y], [fx + 5, 30 + y], [fx + 3, 28 + y], [fx + 1, 30 + y]], 'fish', {r: 2, base: .1, drop: 0}); t.dot(fx - 1, 27 + y, 'ink', 0);
            /* The sweater. */
            t.add([[25, 20 + y], [28, 26 + y], [24, 33 + y], [15, 34 + y], [8, 30 + y], [9, 22 + y], [16, 18 + y]], 'wool', {r: 6, swell: 1.1, drop: 2, tone: (x, v) => (v - y) % 7 < 2 ? .16 : (x + v) % 3 === 0 ? -.08 : 0, folds: [[[[21, 21 + y], [18, 27 + y], [20, 33 + y]], 1.5, 1]]});
            t.add([[12, 21 + y], [15, 26 + y], [9, 26 + y + a], [5, 20 + y + a], [2, 14 + y + a], [6, 13 + y + a], [9, 18 + y + a]], 'wool', {r: 3, base: .1, drop: 1}); t.add([[1, 11 + y + a], [7, 10 + y + a], [7, 15 + y + a], [2, 16 + y + a]], 'cuff', {r: 2, base: .1, drop: 0});
            t.add([[13, 28 + y], [16, 33 + y], [11, 39], [5, 40], [4, 36], [8, 33 + y]], 'wool', {r: 3, base: .02, drop: 1}); t.add([[2, 35], [7, 36], [6, 41], [1, 40]], 'cuff', {r: 2, base: .1, drop: 0}); t.box(1, 41, 8, 1, 'glass', 4); // it drips
        }
    });

    /* ---------- Low Tide, Lost Mail ---------- */
    /* A hermit crab with a view: one more tower is gone after every wave. */
    cast('castle', {
        w: 46, h: 40, foot: [24, 24], wears: {sand: 'gold', wet: 'wood', crab: 'red', belly: 'cream', ink: 'ink', shell: 'rose', flag: 'sea', white: 'snow'}, second: {sand: 'plum', wet: 'navy', crab: 'sea', shell: 'lemon', flag: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 3 : 0, a = act ? -6 : 0, sandy = (x, v) => grain(x, v, 2) > .86 ? .14 : grain(x, v, 5) > .86 ? -.12 : 0;
            for (const [i, x] of [18, 25, 32, 39].entries()) { const up = (i % 2 ? s : -s) > .3 ? 1 : 0; t.line([[x - 3, 31], [x + 2, 33 - up * 2], [x + 3, 38 - up]], 'crab', i % 2 ? 2 : 4, {thick: 2}); }
            t.add([[15, 20 + y], [22, 14 + y], [33, 13 + y], [42, 20 + y], [44, 32], [30, 35], [14, 33]], 'sand', {r: 8, swell: 1.05, drop: 0, tone: sandy, folds: [[[[14, 26 + y], [28, 24 + y], [43, 27 + y]], 1.6, 1]]});
            for (const [x, top, w] of [[35, 8, 7], [24, 3, 9]]) { t.add([[x, top + y], [x + w, top + y], [x + w + 1, 22 + y], [x - 1, 22 + y]], 'sand', {r: 3.4, straight: true, base: .03, drop: 1, tone: sandy}); for (let i = 0; i < w; i += 3) t.box(x + i, max(1, top - 2 + y), 2, 2, 'sand', 4); t.box(x + (w >> 1), top + 5 + y, 2, 4, 'wet', 1); }
            t.add([[15, 13 + y], [21, 14 + y], [22, 20 + y], [14, 21 + y]], 'sand', {r: 3, base: -.04, drop: 1, tone: sandy}); // this one has gone soft
            t.line([[28, 1 + y], [28, 4 + y]], 'wet', 2, {bent: false}); t.box(29, y + (y ? 0 : 1), 6, 3, 'flag', 4); t.box(33, 1 + y, 2, 1, 'flag', 2); t.add([[34, 26 + y * .5], [38, 23 + y * .5], [41, 27 + y * .5], [38, 30 + y * .5]], 'shell', {r: 2.6, base: .04, drop: 1}); t.box(27, 27 + (y >> 1), 3, 3, 'wet', 1);
            /* Who lives there. */
            t.add([[12, 25 + y * .5], [20, 23 + y * .5], [24, 29], [21, 35], [13, 35], [9, 31]], 'crab', {r: 5, swell: 1.1, drop: 2}); t.line([[13, 26 + y * .5], [11, 21 + y * .5 + (act ? -2 : 0)]], 'crab', 4, {bent: false}); t.line([[17, 25 + y * .5], [17, 20 + y * .5 + (act ? -2 : 0)]], 'crab', 4, {bent: false}); const e = y * .5 + (act ? -2 : 0);
            if (hurt) { t.box(9, 21 + e, 3, 1, 'ink', 0); t.box(16, 20 + e, 3, 1, 'ink', 0); } else { t.box(9, 18 + e, 4, 3, 'white', 5); t.box(9, 19 + e, 2, 2, 'ink', 0); t.box(16, 17 + e, 3, 3, 'white', 4); t.box(16, 18 + e, 2, 2, 'ink', 0); } t.line([[12, 31], [15, 32], [18, 31]], 'ink', 1); t.box(12, 33, 7, 1, 'belly', 3);
            t.add([[13, 29], [15, 33], [9, 33 + a * .3], [6, 30 + a * .6], [8, 27 + a * .6]], 'crab', {r: 2.4, base: .04, drop: 1}); t.add([[1, 22 + a], [5, 25 + a], [5, 20 + a], [10, 22 + a], [11, 28 + a], [7, 32 + a], [2, 30 + a], [0, 26 + a]], 'crab', {r: 3.4, swell: 1.1, base: .08, drop: 1, folds: [[[[4, 26 + a], [7, 28 + a]], 1, .7]]});
        }
    });

    /* A pillar box that has sat there long enough to become an owl. Letters for feathers; the stamp is a foot. */
    cast('postmaster', {
        w: 44, h: 43, foot: [23, 27], wears: {iron: 'red', letter: 'bone', seal: 'wine', brass: 'gold', cap: 'navy', ink: 'ink', white: 'snow', stamp: 'wood', blue: 'sky'}, second: {iron: 'teal', cap: 'wine', letter: 'lemon', seal: 'navy', brass: 'steel'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), up = act ? 5 : max(0, round(s * 1.4));
            t.box(27, 35, 3, 5, 'brass', 2); t.box(24, 39, 9, 2, 'brass', 3); t.box(24, 39, 7, 1, 'brass', 5);
            t.box(15, 33 - up * .5, 4, 6 - up * .5, 'stamp', 3); t.box(15, 33 - up * .5, 1, 6 - up * .5, 'stamp', 5); t.box(11, 38 - up, 11, 3, 'stamp', 3); t.box(11, 38 - up, 11, 1, 'stamp', 5); t.box(12, 41 - up, 9, 1, 'seal', 3);
            t.add([[36, 26 + b], [43, 31 + b], [42, 37 + b], [36, 35 + b]], 'letter', {r: 2, straight: true, base: -.1, drop: 0});
            t.add([[13, 14 + y], [22, 9 + y], [33, 11 + y], [37, 18 + y], [38, 33 + b], [33, 37 + b], [18, 37 + b], [13, 32 + b], [11, 22 + y]], 'iron', {r: 8, swell: 1.1, drop: 1}); t.box(14, 34 + b, 23, 2, 'ink', 1);
            /* The wing is post. */
            for (const [x, v, w] of [[25, 28, 14], [27, 23, 13], [25, 18, 14]]) t.add([[x, v + b], [x + w - 3, v - 3 + b], [x + w, v + 4 + b], [x + 3, v + 8 + b]], 'letter', {r: 2, straight: true, base: (28 - v) * .008, drop: 2}); for (const [x, v] of [[35, 27], [37, 22], [34, 17]]) { t.box(x, v + b, 2, 2, 'seal', 4); } t.box(29, 31 + b, 5, 1, 'blue', 2); t.box(31, 26 + b, 5, 1, 'blue', 2);
            t.box(15, 27 + b, 7, 5, 'white', 4); t.box(16, 28 + b, 5, 1, 'ink', 2); t.box(16, 30 + b, 3, 1, 'ink', 2); // emptied at: never
            /* Head: a slot, a flap for a beak, brows of brass. */
            t.add([[8, 13 + y], [14, 7 + y], [26, 6 + y], [32, 11 + y], [31, 20 + y], [22, 24 + y], [11, 22 + y]], 'iron', {r: 6, swell: 1.1, base: .04, drop: 2}); t.add([[10, 12 + y], [18, 10 + y], [23, 14 + y], [20, 19 + y], [12, 20 + y]], 'letter', {r: 3, base: -.02, drop: 0});
            if (hurt) t.box(12, 15 + y, 6, 1, 'ink', 0); else { t.box(12, 13 + y, 6, 5, 'brass', 4); t.box(12, 14 + y, 4, 4, 'ink', 0); t.dot(13, 14 + y, 'white', 5); t.box(12, 13 + y, 6, 1 + !act, 'brass', 2); } t.add([[6, 15 + y], [11, 14 + y], [11, 20 + y], [5, 25 + y], [3, 20 + y]], 'brass', {r: 2.4, base: .06, drop: 1}); if (act) t.add([[1, 24 + y], [9, 22 + y], [10, 26 + y], [2, 28 + y]], 'letter', {r: 2, straight: true, base: .06, drop: 0});
            t.add([[8, 11 + y], [16, 9 + y], [27, 7 + y], [35, 5 + y], [30, 11 + y], [20, 13 + y]], 'brass', {r: 2, base: .06, drop: 1}); t.add(low([[11, 9 + y], [13, 3 + y], [22, 1 + y], [28, 3 + y], [28, 8 + y]]), 'cap', {r: 3, base: .1, drop: 1}); t.box(16, 4 + y, 4, 3, 'brass', 4);
        }
    });

    /* An acrobat bent into a hoop, holding on to the ankles. The best trick is letting go. */
    cast('band', {
        w: 40, h: 40, foot: [20, 24], wears: {suit: 'red', stripe: 'cream', skin: 'skin', shoe: 'navy', hair: 'ink', sash: 'gold', chalk: 'snow'}, second: {suit: 'sea', stripe: 'lemon', shoe: 'wine', sash: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', C = [20, 20 + (hurt ? 2 : 0)], R = [16.5 + s * .7 + act * 1.4, 15.5 - s * .7 - (hurt ? 2 : 0) + act], at = (a, r = 0) => [C[0] + cos(a * TAU) * (R[0] - r), C[1] + sin(a * TAU) * (R[1] - r)];
            const arc = (from, to, wide, stuff, more = {}) => { const out = [], back = []; for (let i = 0; i <= 14; i++) { const a = from + (to - from) * i / 14, w = typeof wide === 'function' ? wide(i / 14) : wide; out.push(at(a, -w / 2 + 1)); back.push(at(a, w / 2 + 1)); } t.add([...out, ...back.reverse()].map(([x, v]) => [min(39, max(1, x)), min(39, max(1, v))]), stuff, {straight: true, r: 3, swell: 1.1, drop: 0, ...more}); };
            arc(-.02, .24, k => 6 - k * 1.6, 'suit', {tone: (x, v) => floor((Math.atan2(v - C[1], x - C[0]) / TAU + 1) * 26) % 2 ? .2 : -.1}); arc(-.4, 0, k => 7 - abs(k - .5) * 2, 'suit', {of: (x, v) => floor((Math.atan2(v - C[1], x - C[0]) / TAU + 1) * 26) % 2 ? 'suit' : 'stripe'}); arc(-.05, -.01, 8, 'sash', {base: .08});
            arc(.24, .3, 4.4, 'shoe'); const [fx, fv] = at(.3); t.add([[fx - 5, fv - 4], [fx + 1, fv - 4], [fx + 1, fv + 1], [fx - 4, fv + 1]], 'shoe', {r: 2, base: .1, drop: 0});
            arc(.33, .56, 4, 'suit', {base: .1, of: (x, v) => floor((Math.atan2(v - C[1], x - C[0]) / TAU + 1) * 26) % 2 ? 'suit' : 'stripe'}); const [hx, hv] = at(.325); t.add([[hx - 2.4, hv - 3], [hx + 3, hv - 3], [hx + 3, hv + 2], [hx - 2, hv + 2]], 'skin', {r: 2, base: .08, drop: 1});
            /* The head hangs inside the hoop and looks where they are going. */
            const [x, v] = [at(.6, 5)[0] + 2, at(.6, 5)[1] + 3]; t.add([[x - 4, v - 3], [x + 2, v - 5], [x + 6, v - 1], [x + 5, v + 5], [x - 1, v + 6], [x - 5, v + 2]], 'skin', {r: 4, base: .04, drop: 1}); t.add([[x - 5, v - 2], [x - 1, v - 7], [x + 5, v - 6], [x + 9, v - 7], [x + 7, v - 2], [x + 6, v + 3], [x + 3, v - 1]], 'hair', {r: 2.4, base: .1, drop: 1}); t.box(x - 7, v + 1, 3, 2, 'skin', 4); if (hurt) t.box(x - 3, v + 1, 3, 1, 'hair', 0); else { t.box(x - 3, v, 3, 2, 'chalk', 5); t.box(x - 3, v, 1, 2, 'hair', 0); } t.box(x - 3, v + 4, 4, 1, 'suit', 2);
            if (act) for (const a of [.1, .75, .9]) { const [u, w] = at(a, -5); t.box(min(38, max(0, u)), min(38, max(0, w)), 2, 1, 'chalk', 5); }
        }
    });
});

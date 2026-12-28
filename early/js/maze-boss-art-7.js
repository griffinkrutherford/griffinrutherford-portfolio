/* Soft Hours, the way home and the worlds after it for js/maze-boss-art.js, with the paints of js/maze-boss-art-2.js. All look to the left. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art-2.js'), require('./maze-boss-clay.js')); else make(root.MazeBossPaints, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (box, clay) {
    'use strict';
    const {cast, ring} = box, {grain} = clay, {sin, cos, PI, floor, round, abs, max, min} = Math, TAU = PI * 2, low = list => list.map(([x, y]) => [x, max(1, y)]);

    /* ---------- Soft Hours ---------- */
    /* A pillow that would rather fight than be slept on: one corner is a boxing glove, and it leaks feathers. */
    cast('pillow', {
        w: 46, h: 40, foot: [25, 25], wears: {tick: 'rose', stripe: 'wine', button: 'gold', case: 'bone', feather: 'snow', foot: 'plum', ink: 'ink', small: 'sky'}, second: {tick: 'teal', stripe: 'navy', small: 'lemon', foot: 'rust', case: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 5 : 0), k = round(s * 2), a = act ? -5 : 0;
            for (const [x, f, n] of [[32, 33 - k, 1], [22, 20 + k, 0]]) { t.box(x, 33, 4, 5, 'tick', n ? 1 : 2); t.add([[f - 4, 36], [f + 4, 35], [f + 5, 39], [f - 5, 39]], 'foot', {r: 2.4, base: n ? -.12 : .06, drop: 0}); }
            t.add([[14, 11 + y], [10, 5 + y], [15, 7 + y], [25, 9 + y], [36, 7 + y], [43, 3 + y], [41, 11 + y], [40, 21 + y], [43, 33 + b], [38, 32 + b], [27, 34 + b], [16, 33 + b], [11, 36 + b], [13, 27 + b]], 'tick', {r: 9, swell: 1.15, drop: 1, of: x => x % 5 === 0 ? 'stripe' : 'tick', folds: [[[[41, 7 + y], [34, 14 + y], [31, 16 + y]], 2, 1.2], [[[41, 31 + b], [34, 26 + b], [31, 24 + b]], 2, 1.2], [[[13, 32 + b], [20, 27 + b]], 1.6, 1]]});
            t.box(29, 19 + y, 3, 3, 'button', 4); t.dot(29, 19 + y, 'button', 5); t.dot(30, 20 + y, 'button', 1); t.line([[33, 27 + y], [38, 28 + y], [41, 27 + y]], 'case', 5, {bent: false}); for (const x of [34, 36, 38]) t.dot(x, 26 + y, 'case', 5); // sewn up once already
            t.line([[13, 14 + y], [27, 12 + y], [41, 15 + y]], 'foot', 2); t.add([[13, 13 + y], [20, 11 + y], [27, 12 + y], [28, 17 + y], [23, 19 + y], [20, 17 + y], [16, 20 + y], [13, 18 + y]].map(([x, v]) => [x, v - (act ? 3 : 0)]), 'foot', {r: 2.4, base: .06, drop: 1}); // its sleeping mask
            /* A smaller one in its fist. */
            t.add([[16, 23 + y], [18, 28 + y], [12, 29 + y + a * .6], [8, 25 + y + a], [11, 22 + y + a]], 'tick', {r: 3, base: .1, drop: 2}); t.add([[1, 15 + y + a], [6, 17 + y + a], [12, 14 + y + a], [11, 20 + y + a], [13, 27 + y + a], [7, 25 + y + a], [1, 28 + y + a], [3, 21 + y + a]], 'small', {r: 4, swell: 1.1, drop: 1}); t.box(10, 21 + y + a, 3, 5, 'tick', 4);
            for (const [x, v] of [[43, 24], [44, 30], [6, 34]]) t.box(x + round(s * .5), v, 2, 1, 'feather', 5);
        }
    });

    /* The glass of water that has been standing by the bed. It gets lighter each time; the straw does the talking. */
    const glass = left => ({
        w: 38, h: 43, foot: [20, 27], wears: {glass: 'sky', water: 'sea', straw: 'red', white: 'bone', foot: 'navy', lemon: 'lemon', ink: 'ink', coaster: 'wood'}, second: {water: 'rose', straw: 'green', lemon: 'rust', foot: 'wine'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), k = round(s * 2), top = [13, 21, 29][left] + y;
            for (const [x, f, n] of [[23, 25 - k, 1], [16, 14 + k, 0]]) { t.box(x, 36, 3, 4, 'foot', n ? 1 : 3); t.box(f - 2, 39, 8, 3, 'foot', n ? 1 : 2); t.box(f - 2, 39, 5, 1, 'foot', n ? 2 : 4); }
            t.line([[24, 32 + y], [29, 4 + y], [36, 2 + y]], 'straw', 2, {bent: false, thick: 2});
            t.add([[7, 8 + y], [34, 8 + y], [30, 37 + b], [11, 37 + b]], 'glass', {r: 3, straight: true, swell: .7, base: -.2, drop: 0});
            t.add([[7 + (top - y - 8) * .14 + 1.4, top + s], [33.6 - (top - y - 8) * .14 - .6, top - s], [28.6, 35 + b], [12.4, 35 + b]], 'water', {r: 6, straight: true, swell: .8, drop: 0, line: false, tone: (x, v) => v < top + 2 ? .22 : 0});
            t.line([[23, 33 + y], [27, 11 + y]], 'straw', 1, {bent: false, thick: 2}); for (const [x, v] of [[14, 31], [18, 28], [25, 32], [21, 33]]) if (v > top - 2) t.dot(x, v + b, 'glass', 5);
            t.line([[11, 11 + y], [14, 33 + b]], 'glass', 5, {bent: false}); t.line([[12, 11 + y], [13, 20 + y]], 'glass', 4, {bent: false}); t.box(7, 7 + y, 27, 2, 'glass', 4); t.box(7, 7 + y, 27, 1, 'glass', 5); if (hurt) t.line([[29, 12 + y], [26, 17 + y], [28, 21 + y], [25, 25 + y]], 'glass', 5, {bent: false});
            t.add(ring(8, 9 + y, 5.4), 'lemon', {r: 2, base: -.1, drop: 1}); t.add(ring(8, 9 + y, 4), 'lemon', {r: 2, swell: .3, base: .12, drop: 0}); for (const [x, v] of [[8, 6], [5, 10], [11, 11]]) t.line([[8, 9 + y], [x, v + y]], 'white', 5, {bent: false});
            t.line([[29, 5 + y], [30, 1 + y], [37, 0 + y]].map(([x, v]) => [x, max(1, v)]), 'straw', 4, {bent: false, thick: 2}); if (act) for (const [x, v] of [[34, 7], [36, 10], [33, 12]]) t.box(x, v + y, 2, 2, 'water', 4);
            /* Arms akimbo; it has a coaster and means to use it. */
            const a = act ? -5 : 0; t.line([[9, 22 + y], [4, 25 + y + a * .4], [3, 29 + y + a]], 'foot', 3, {thick: 2}); t.add([[0, 28 + y + a], [9, 27 + y + a], [9, 31 + y + a], [0, 32 + y + a]], 'coaster', {r: 2, straight: true, base: .06, drop: 1}); t.line([[32, 21 + y], [36, 25 + y], [31, 28 + y]], 'foot', 2, {thick: 2});
        }
    });
    ['glass', 'glass1', 'glass2'].forEach((key, left) => cast(key, glass(left)));

    /* The bedtime story, walking off with its own ending. */
    cast('story', {
        w: 46, h: 41, foot: [23, 26], wears: {cover: 'plum', page: 'cream', ink: 'ink', gold: 'gold', ribbon: 'red', tree: 'teal', sky: 'sky', boot: 'red', moon: 'lemon', wolf: 'slate'}, second: {cover: 'teal', ribbon: 'lemon', boot: 'lemon', tree: 'wine', sky: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 3 : 0), k = round(s * 2), w = hurt ? 4 : 0;
            for (const [x, f, n] of [[27, 29 - k, 1], [18, 15 + k, 0]]) { t.box(x, 33, 3, 5, 'ink', 2); t.add([[f - 3, 37], [f + 1, 35], [f + 5, 36], [f + 5, 41], [f - 4, 41]], 'boot', {r: 2.4, base: n ? -.14 : .04, drop: 0}); }
            t.line([[25, 32 + y], [27, 36], [25 + s, 41]], 'ribbon', 3, {thick: 1});
            t.add([[1, 10 + y - w], [22, 14 + y], [45, 8 + y - w], [45, 30 + y - w], [23, 36 + y], [2, 32 + y - w]], 'cover', {r: 2, straight: true, drop: 0}); for (const [x, v] of [[2, 11], [43, 9], [43, 28], [3, 30]]) t.box(x, v + y - w, 2, 2, 'gold', 4);
            /* Pages: on the left a wood at night, on the right what it says. */
            for (const n of [2, 1, 0]) { t.add([[4, 7 + n + y - w], [13, 6 + n + y], [22.5, 11 + n + y], [22.5, 32 + n + y], [13, 28 + n + y], [5, 29 + n + y - w]], 'page', {r: 2, swell: .7, straight: true, base: n ? -.14 : .02, drop: 0}); t.add([[23, 11 + n + y], [32, 5 + n + y], [42, 5 + n + y - w], [42, 27 + n + y - w], [33, 27 + n + y], [23, 32 + n + y]], 'page', {r: 2, swell: .7, straight: true, base: n ? -.18 : -.02, drop: 0}); }
            t.add([[6, 9 + y - w], [13, 8 + y], [20, 12 + y], [20, 23 + y], [13, 21 + y], [6, 22 + y - w]], 'sky', {r: 2, swell: .2, straight: true, base: -.34, drop: 0}); t.box(15, 11 + y, 3, 3, 'moon', 4); t.box(16, 10 + y, 2, 2, 'sky', 1); for (const [x, v] of [[7, 13], [10, 15], [16, 17]]) { t.line([[x + 1, v + y], [x - 1, v + 5 + y]], 'tree', 1, {bent: false}); t.line([[x + 1, v + y], [x + 3, v + 5 + y]], 'tree', 2, {bent: false}); t.box(x, v + 3 + y, 3, 3, 'tree', 2); } t.box(6, 24 + y - w, 10, 1, 'ink', 3); t.box(6, 26 + y - w, 7, 1, 'ink', 3);
            for (let i = 0; i < 6; i++) t.line([[26, 13 + i * 3 + y], [i === 5 ? 32 : 40 - (i % 2) * 2, 8 + i * 3 + y + (i === 5 ? 2 : 0)]], 'ink', i ? 3 : 1, {bent: false}); t.box(26, 11 + y, 4, 4, 'ribbon', 3); t.box(27, 12 + y, 2, 2, 'gold', 5); // a large first letter
            t.line([[23, 11 + y], [23, 33 + y]], 'cover', 1, {bent: false});
            /* Something from the wood is leaning out of it, with a reading lamp. */
            const a = act ? -4 : 0; t.add([[11, 20 + y], [15, 21 + y], [12, 26 + y + a], [6, 26 + y + a], [7, 23 + y + a]], 'wolf', {r: 2, base: .06, drop: 2}); t.box(1, 20 + y + a, 6, 8, 'gold', 2); t.box(2, 21 + y + a, 4, 6, 'moon', hurt ? 2 : 5); t.box(1, 19 + y + a, 6, 1, 'gold', 4); t.box(3, 17 + y + a, 2, 2, 'gold', 3);
            if (act) t.add(low([[23, 12 + y], [20, 5 + y], [25, 1 + y], [32, 3 + y], [29, 9 + y]]), 'page', {r: 3, base: .06, drop: 1}); // it turns one
        }
    });

    /* ---------- Wrong Way Home ---------- */
    /* A doormat with the back of a caterpillar. It has been stood on for years and would like to go in. */
    cast('doormat', {
        w: 48, h: 26, foot: [24, 15], wears: {mat: 'wood', bristle: 'gold', edge: 'ink', word: 'cream', key: 'steel', bow: 'red', ink: 'ink', white: 'snow'}, second: {mat: 'slate', bristle: 'sky', bow: 'lemon', word: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', h = hurt ? 6 : 0, hump = 8 - abs(s) * 2 + h;
            t.add([[36, 21], [43, 18], [47, 21], [46, 25], [36, 25]], 'edge', {r: 2, drop: 0}); for (let x = 38; x < 47; x += 2) t.line([[x, 24], [x + 1, 26]], 'bristle', 3, {bent: false});
            t.add([[7, 17], [14, 12 + h * .5], [23, hump], [32, hump + 3], [38, 18], [46, 20], [46, 24], [36, 24], [30, 17], [24, 14 + h], [17, 18], [13, 24], [5, 24]], 'mat', {r: 4, swell: 1.05, drop: 0, tone: (x, v) => grain(x, v, 3) > .6 ? .12 : grain(x, v, 9) > .75 ? -.12 : 0}); for (let x = 12; x < 44; x += 3) { let v = 0; while (v < 25 && !t.mat[v * 48 + x]) v++; if (v < 24) { t.dot(x, v - 1, 'bristle', 4); t.dot(x + 1, v, 'bristle', 3); } }
            t.box(21, 11 + h, 1, 4, 'word', 5); t.box(24, 11 + h, 1, 4, 'word', 5); t.box(22, 12 + h, 2, 1, 'word', 5); t.box(26, 12 + h, 1, 4, 'word', 5); // HI
            for (const [x, up] of [[8, s > .3], [12, s < -.3], [37, s > .3], [42, s < -.3]]) t.box(x, 24 - up, 3, 2, 'edge', 3);
            const n = act ? -5 : 0; t.add([[1, 14 + n + h * .7], [6, 9 + n + h * .7], [14, 10 + n + h * .7], [17, 16 + h * .3], [14, 22], [7, 23 + n * .4], [1, 21 + n * .6]], 'mat', {r: 5, swell: 1.1, base: .06, drop: 2, tone: (x, v) => grain(x, v, 3) > .6 ? .12 : grain(x, v, 9) > .75 ? -.12 : 0}); t.box(0, 15 + n + h, 3, 2, 'edge', 2); if (hurt) t.box(5, 17, 4, 1, 'ink', 0); else { t.box(5, 13 + n, 3, 3, 'white', 5); t.box(5, 14 + n, 2, 2, 'ink', 0); t.box(4, 11 + n, 6, 1, 'bristle', 4); }
            t.line([[3, 20 + n * .6], [6, 21 + n * .5], [9, 19 + n * .6]], 'ink', 1); t.box(1, 21 + n * .6, 5, 1, 'key', 5); t.box(0, 20 + n * .6, 1, 3, 'key', 4); t.dot(5, 22 + n * .6, 'key', 4); t.add([[11, 9 + n + h * .7], [15, 6 + n + h * .7], [16, 11 + n + h * .7], [19, 13 + n * .6 + h * .5], [13, 14 + n + h * .5]], 'bow', {r: 2, base: .06, drop: 1}); // it knows where the key is
        }
    });
    cast('flat', {
        w: 46, h: 22, foot: [23, 11], wears: {mat: 'wood', edge: 'ink', word: 'cream', bristle: 'gold', bow: 'red'}, second: {mat: 'slate', bristle: 'sky', bow: 'lemon', word: 'rose'},
        paint(t, {p = 0}) {
            const s = round(sin(p * TAU));
            for (let x = 3; x < 44; x += 2) { t.box(x, 1, 1, 2, 'bristle', 3); t.box(x, 19, 1, 2, 'bristle', 2); }
            t.add([[2, 3], [44, 3], [44, 19], [2, 19]], 'edge', {r: 2, straight: true, drop: 0}); t.add([[4, 5], [42, 5], [42, 17], [4, 17]], 'mat', {r: 2, straight: true, drop: 0, tone: (x, v) => grain(x, v, 3) > .6 ? .12 : grain(x, v, 9) > .75 ? -.12 : 0});
            t.stamp(['#..#.###', '#..#..#.', '####..#.', '#..#..#.', '#..#..#.', '#..#.###'], 10, 8, {'#': ['word', 4]}); t.box(31, 9, 3, 1, 'edge', 0); t.box(36, 9, 3, 1, 'edge', 0); t.box(33, 13, 4, 1, 'edge', 0); t.add([[37, 1 + s * .4], [41, 3], [45, 1 + s * .4], [44, 7], [38, 7]], 'bow', {r: 2, base: .06, drop: 1});
        }
    });

    /* Musical chairs, all by themselves: a horn grew out of the last one, and nobody may sit. */
    cast('chairs', {
        w: 46, h: 43, foot: [24, 28], wears: {wood: 'wood', horn: 'gold', seat: 'red', inside: 'wine', disc: 'ink', brass: 'lemon', tassel: 'cream', note: 'cream'}, second: {wood: 'slate', horn: 'rose', inside: 'plum', seat: 'green'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = round(s * .7), y = hurt ? 4 : 0, k = s * 1.4;
            for (const [x, f, n] of [[32, 34 - k, 1], [18, 20 - k, 1], [36, 39 + k, 0], [13, 10 + k, 0]]) { t.line([[x, 28 + b], [x + (f - x) * .3, 34], [f, 41]], 'wood', n ? 1 : 4, {thick: 2}); t.line([[x + 1, 28 + b], [x + 1 + (f - x) * .3, 34], [f + 1, 41]], 'wood', n ? 1 : 2, {thick: 1}); }
            t.add([[33, 4 + y], [37, 3 + y], [41, 12 + y], [40, 27 + b], [35, 28 + b], [35, 14 + y]], 'wood', {r: 2.6, drop: 0}); t.line([[37, 8 + y], [38, 24 + b]], 'wood', 1, {bent: false});
            t.add([[9, 23 + b], [38, 22 + b], [40, 28 + b], [36, 31 + b], [12, 32 + b], [8, 28 + b]], 'seat', {r: 4, swell: 1.1, drop: 1}); for (const x of [15, 22, 29]) { t.dot(x, 25 + b, 'seat', 1); t.dot(x + 1, 24 + b, 'seat', 5); } t.box(10, 30 + b, 28, 2, 'wood', 3); for (let x = 11; x < 37; x += 4) t.box(x, 32 + b, 1, 2, 'tassel', 4);
            t.add([[17, 21 + b], [30, 20 + b], [33, 23 + b], [28, 25 + b], [18, 25 + b]], 'disc', {r: 2, base: .06, drop: 1}); t.line([[19, 23 + b], [28, 22 + b]], 'disc', 4, {bent: false}); t.box(23, 22 + b, 3, 2, 'seat', 4);
            /* The horn: a flower that listens and shouts. */
            t.line([[29, 21 + b], [33, 16 + y], [32, 9 + y], [25, 8 + y]], 'horn', 3, {thick: 3}); t.line([[29, 21 + b], [33, 16 + y], [32, 9 + y], [25, 8 + y]], 'horn', 5, {thick: 1});
            const o = act ? 2 : hurt ? -2 : 0; t.add(low([[28, 5 + y], [20, 4 + y - o * .5], [11, 0 + y - o], [5, 3 + y], [3, 10 + y], [5, 18 + y], [12, 21 + y + o], [20, 15 + y], [28, 11 + y]]), 'horn', {r: 6, swell: 1.1, drop: 2, folds: [[[[27, 8 + y], [18, 8 + y], [7, 4 + y]], 1.3, .8], [[[27, 9 + y], [18, 12 + y], [10, 18 + y]], 1.3, .8]]});
            t.add([[10, 2 + y], [13, 9 + y], [12, 17 + y], [8, 18 + y], [5, 11 + y], [6, 4 + y]].map(([x, v]) => [x, max(2, v)]), 'inside', {r: 3, swell: -.6, base: -.1, drop: 0}); t.box(8, 9 + y, 2, 3, 'inside', 0);
            if (act) { t.box(0, 7, 2, 2, 'note', 5); t.box(1, 3, 1, 5, 'note', 5); t.box(1, 3, 2, 1, 'note', 5); }
        }
    });

    /* A refrigerator that walks in its sleep. Everything on it is held up by magnets, also its patience. */
    cast('fridge', {
        w: 44, h: 43, foot: [23, 28], wears: {tin: 'sky', side: 'navy', iron: 'steel', note: 'lemon', card: 'bone', red: 'red', green: 'green', ink: 'ink', milk: 'snow', cap: 'plum', foot: 'ink'}, second: {tin: 'rose', side: 'wine', note: 'sky', cap: 'green'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 1 : 0), k = round(s * 2), o = act ? 1 : 0;
            for (const [x, f, n] of [[29, 30 - k, 1], [16, 14 + k, 0]]) { t.box(x, 36, 4, 4, 'side', 2); t.box(f - 3, 39, 10, 3, 'foot', n ? 1 : 2); t.box(f - 3, 39, 7, 1, 'foot', n ? 2 : 4); }
            t.line([[36, 27 + y], [42, 29], [43, 35], [40 + s, 39]], 'side', 3); t.box(38 + round(s), 38, 4, 3, 'iron', 4);
            t.add([[31, 5 + y], [37, 8 + y], [38, 34 + b], [33, 38 + b]], 'side', {r: 2, straight: true, drop: 0}); t.add(low([[9, 9 + y], [13, 3 + y], [31, 2 + y], [34, 8 + y], [34, 36 + b], [31, 38 + b], [11, 38 + b], [9, 35 + b]]), 'tin', {r: 5, straight: true, drop: 0}); 
            t.box(9, 15 + y, 25, 2, 'side', 1); t.box(9, 17 + y, 25, 1, 'tin', 5); t.add([[7, 19 + y], [10, 18 + y], [10, 27 + y], [7, 27 + y]], 'iron', {r: 2, base: .06, drop: 1});
            /* Everything that hangs there. */
            t.add([[13, 21 + y], [20, 20 + y], [21, 27 + y], [14, 28 + y]], 'note', {r: 2, straight: true, drop: 1}); t.box(15, 23 + y, 4, 1, 'ink', 3); t.box(15, 25 + y, 3, 1, 'ink', 3); t.box(16, 19 + y, 2, 2, 'red', 4); t.add([[23, 19 + y], [32, 20 + y], [31, 27 + y], [22, 26 + y]], 'card', {r: 2, straight: true, drop: 1}); t.box(24, 22 + y, 6, 3, 'green', 3); t.box(26, 21 + y, 2, 2, 'note', 4); t.box(27, 18 + y, 2, 2, 'green', 4); t.add([[24, 29 + y], [30, 29 + y], [30, 35 + b], [23, 34 + b]], 'card', {r: 2, straight: true, base: -.06, drop: 1}); t.box(25, 31 + y, 3, 1, 'red', 3); t.box(12, 31 + y, 3, 3, 'red', 3); t.box(17, 33 + y, 3, 2, 'note', 3);
            /* The upper door does not close any more; the light is always on. */
            t.box(20, 6 + y, 13, 9, 'side', 0); t.box(21, 7 + y, 11, 7, 'note', hurt ? 0 : 4); if (!hurt) { t.box(21, 11 + y, 11, 1, 'iron', 4); t.box(23, 8 + y, 2, 3, 'milk', 5); t.box(26, 9 + y, 4, 2, 'red', 3); t.box(23, 12 + y, 5, 2, 'green', 3); } t.add([[5 - o * 2, 7 + y], [20, 5 + y], [20, 15 + y], [5 - o * 2, 17 + y]], 'tin', {r: 2, straight: true, base: .02, drop: 1}); t.box(7 - o * 2, 9 + y, 2, 5, 'iron', 5);
            t.add(low([[12, 5 + y], [15, 0 + y], [27, 0 + y], [36, 2 + y], [41, 9 + y], [36, 7 + y], [30, 5 + y]]), 'cap', {r: 3, base: .06, drop: 1, tone: (x, v) => (x + v) % 6 < 2 ? .14 : -.03}); t.box(39, 8 + y, 4, 4, 'milk', 4);
            const a = act ? -5 : 0; t.line([[9, 24 + y], [4, 27 + y + a * .4], [4, 24 + y + a]], 'side', 3, {thick: 2}); t.add([[1, 15 + y + a], [3, 12 + y + a], [6, 12 + y + a], [8, 15 + y + a], [8, 24 + y + a], [1, 24 + y + a]], 'milk', {r: 2.4, straight: true, drop: 1}); t.box(2, 18 + y + a, 6, 3, 'tin', 3); // a glass of milk, at least the box
        }
    });

    /* A filing cabinet that has read everything about you, twice, and has not put it back. */
    cast('filings', {
        w: 46, h: 43, foot: [24, 28], wears: {tin: 'moss', side: 'teal', dark: 'ink', brass: 'gold', paper: 'bone', tab: 'red', tab2: 'sky', ink: 'ink', lens: 'sea', foot: 'ink', cup: 'wine'}, second: {tin: 'slate', side: 'navy', tab: 'lemon', brass: 'rose', cup: 'green'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 2 : 0), o = hurt ? 0 : act ? 4 : 0;
            for (const [x, up] of [[18, s > .4], [34, s < -.4]]) { t.box(x, 38 - up, 6, 3, 'foot', 2); t.add(ring(x + 3, 40 - up, 2.4), 'foot', {r: 2, base: .1, drop: 0}); }
            t.add([[36, 8 + y], [43, 11 + y], [43, 36 + b], [38, 39 + b]], 'side', {r: 2, straight: true, base: -.12, drop: 0}); t.add([[15, 8 + y], [37, 7 + y], [38, 38 + b], [15, 39 + b]], 'tin', {r: 3, straight: true, drop: 0});
            /* Paper on top, about to go. */
            for (let i = 0; i < 4; i++) t.add([[19 + i % 2, 7 - i * 1.4 + y], [35 - i, 6 - i * 1.4 + y], [36 - i, 8 - i * 1.4 + y], [20, 9 - i * 1.4 + y]].map(([x, v]) => [x, max(1, v)]), 'paper', {r: 2, straight: true, base: i * .03 - .06, drop: 0}); t.box(38, 3 + y, 5, 5, 'cup', 3); t.box(38, 3 + y, 2, 5, 'cup', 4); t.box(43, 4 + y, 1, 3, 'cup', 4);
            /* Three drawers; the middle one is the mouth of the matter. */
            for (const [v, out] of [[10, 0], [19, 7 + o], [29, 3]]) {
                if (out > 3) { t.box(16, v - 1 + y, 20, 9, 'dark', 0); for (let i = 0; i < 5; i++) { const x = 13 + i * 4 - out * .3; t.box(x, v - 3 + (i % 3) + y, 4, 6, 'paper', 4 - (i % 2)); t.box(x + (i % 2 ? 0 : 1), v - 5 + (i % 3) + y, 3, 2, i % 2 ? 'tab' : 'tab2', 4); } }
                t.add([[16 - out, v + y + out * .15], [35 - out * .5, v - .5 + y], [35 - out * .5, v + 8 + y], [16 - out, v + 8 + y + out * .15]], 'tin', {r: 2, straight: true, base: .06, drop: out > 2 ? 2 : 1}); t.box(22 - round(out * .8), v + 4 + y, 7, 2, 'brass', 4); t.box(22 - round(out * .8), v + 5 + y, 7, 1, 'brass', 2); t.box(23 - round(out * .8), v + 1 + y, 5, 2, 'paper', 5);
            }
            if (hurt) { t.box(19, 13 + y, 4, 1, 'ink', 0); t.box(27, 13 + y, 4, 1, 'ink', 0); } else { t.line([[17, 11 + y], [33, 10 + y]], 'brass', 2, {bent: false}); }
            /* An arm made of lamp, with a magnifying glass. */
            const a = act ? -4 : 0; t.line([[15, 16 + y], [9, 17 + y + a * .4], [7, 13 + y + a]], 'side', 4, {thick: 2}); t.add(ring(6, 8 + y + a * .8, 5.2), 'brass', {r: 2, base: .04, drop: 1}); t.add(ring(6, 8 + y + a * .8, 3.6), 'lens', {r: 2, swell: .4, base: .06, drop: 0}); t.box(4, 6 + y + a * .8, 2, 2, 'lens', 5);
            t.line([[43, 18 + y], [45, 24 + y], [42, 27 + y]], 'side', 3, {thick: 2});
        }
    });

    /* Knitted for somebody with longer arms. It wears itself, and unravels a little with every step. */
    cast('sweater', {
        w: 46, h: 41, foot: [23, 26], wears: {wool: 'plum', band: 'gold', deer: 'cream', cuff: 'wine', yarn: 'plum', needle: 'steel', knob: 'red', moth: 'bone', dark: 'ink'}, second: {wool: 'teal', yarn: 'teal', band: 'rose', cuff: 'navy'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 5 : 0), k = s * 2, a = act ? -9 : 0, knit = (x, v) => (x + (v % 2)) % 3 === 0 ? -.12 : 0;
            t.line([[33, 33], [39, 36], [44, 33], [42, 30], [38, 33], [42, 38], [46, 39]], 'yarn', 4);
            t.add([[31, 11 + y], [37, 14 + y], [43, 23 + y], [42 - k * .4, 33], [36 - k * .4, 33], [35, 24 + y], [30, 19 + y]], 'wool', {r: 4, base: -.1, drop: 0, tone: knit}); t.add([[36 - k * .4, 31], [43 - k * .4, 31], [42 - k * .5, 37], [36 - k * .5, 37]], 'cuff', {r: 2, drop: 0, tone: x => x % 2 ? -.12 : 0});
            t.add(low([[14, 11 + y], [20, 7 + y], [28, 7 + y], [34, 11 + y], [35, 22 + y], [33, 33], [15, 34], [12, 22 + y]]), 'wool', {r: 8, swell: 1.05, drop: 0, tone: knit, folds: [[[[28, 12 + y], [31, 20 + y], [28, 32]], 1.6, 1.1]], of: (x, v) => { const q = floor(v - y); return q >= 17 && q <= 25 ? (q === 17 || q === 25 || (q === 18 || q === 24) && x % 4 < 2 ? 'band' : 'cuff') : 'wool'; }});
            for (const x of [15, 24]) t.stamp(['#.#..', '.#...', '.####', '.#..#', '.#..#'], x, 19 + y, {'#': ['deer', 4]}); // two deer, one after the other
            t.add([[15, 32], [33, 31], [33, 36], [15, 37]], 'cuff', {r: 2, base: .02, drop: 1, tone: x => x % 2 ? -.12 : 0}); for (const [x, up] of [[17, s > .3], [27, s < -.3]]) t.box(x, 38 - up, 5, 2, 'cuff', 2);
            t.add(low([[17, 11 + y], [17, 4 + y], [23, 2 + y], [31, 4 + y], [31, 11 + y], [24, 13 + y]]), 'cuff', {r: 3, swell: 1.1, base: .02, drop: 2, tone: x => x % 2 ? -.12 : 0}); t.add(low([[18, 5 + y], [24, 3 + y], [30, 5 + y], [24, 7 + y]]), 'dark', {r: 2, base: -.1, drop: 0});
            t.line([[20, 9 + y], [27, -1 + y]].map(([x, v]) => [x, max(1, v)]), 'needle', 4, {bent: false}); t.box(27, max(0, y - 1), 3, 3, 'knob', 4); if (!hurt) { t.add([[20, 5 + y], [25, 3 + y], [27, 6 + y], [23, 8 + y]], 'moth', {r: 2, base: .06, drop: 0}); t.dot(21, 5 + y, 'dark', 0); t.line([[21, 4 + y], [19, 2 + y]], 'moth', 3, {bent: false}); } // the tenant
            t.add([[16, 13 + y], [20, 18 + y], [15, 25 + y + a * .5], [9, 32 + a], [3, 31 + a], [6, 22 + y + a * .6], [11, 14 + y]], 'wool', {r: 4, swell: 1.05, base: .06, drop: 2, tone: knit, folds: [[[[14, 18 + y], [9, 25 + y + a * .5]], 1.2, .8]]}); t.add([[2 + k * .4, 30 + a], [9 + k * .4, 31 + a], [8 + k * .6, 37 + a], [2 + k * .6, 37 + a]], 'cuff', {r: 2, base: .06, drop: 1, tone: x => x % 2 ? -.12 : 0});
        }
    });
});

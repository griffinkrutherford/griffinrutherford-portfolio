/*
 * Who lives in Bank Two: The Bookkeeper and the three small bosses, on the modelling table of js/maze-boss-clay.js. Everybody looks to the left.
 * As in js/maze-boss-art.js: one function each, (table, moment) => pixels; ramps are seven colors to a material, the outline first; `second` is worn on the highest difficulty.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-clay.js')); else root.MazeBankArt = make(root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (clay) {
    'use strict';
    const {grain} = clay, {sin, cos, PI, floor, round} = Math, TAU = PI * 2;
    const DIGITS = {0: '###|#.#|#.#|#.#|###', 1: '.#.|##.|.#.|.#.|###', 2: '##.|..#|.#.|#..|###', 5: '###|#..|##.|..#|##.', 6: '.##|#..|###|#.#|###', 9: '###|#.#|###|..#|##.', F: '###|#..|##.|#..|#..'};
    const digit = (t, n, x, y, material, tone) => DIGITS[n].split('|').forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') t.dot(x + i, y + j, material, tone); }));

    const INK = ['#0a0616', '#161028', '#2a2044', '#443862', '#685a86', '#988cb0', '#d4cce0'], PAPER = ['#3c2c44', '#86708a', '#bca6a8', '#e0cebc', '#f4e8cc', '#fffae6', '#ffffff'];
    const BRASS = ['#30180c', '#64381c', '#946024', '#c49034', '#e4bc54', '#f8e08c', '#fffad0'], STEEL = ['#1a2036', '#3a4664', '#5e7090', '#8a9eb6', '#b6c8d2', '#dce8e8', '#ffffff'];
    const BONE = ['#30243a', '#6c5c6c', '#a08c8c', '#ccb8a4', '#eadcc0', '#f9f2dc', '#ffffff'], CORAL = ['#38081c', '#741830', '#b02c3c', '#e04c48', '#f87c5c', '#ffb084', '#ffe4c0'];
    const TEAL = ['#06202c', '#0c404c', '#146a6c', '#22988c', '#48c4a4', '#90e8bc', '#e0ffe0'], VIOLET = ['#160c34', '#30205c', '#50388c', '#7858b8', '#a484d8', '#ccb4ec', '#f2e8ff'], LIME = ['#142c10', '#285818', '#488c20', '#78c030', '#b0e84c', '#dcfc88', '#fcffd8'];

    const BOOKKEEPER = {
        w: 48, h: 41, foot: [23, 25],
        names: ['coat', 'keys', 'brass', 'skin', 'shirt', 'visor', 'paper', 'ink', 'cap', 'shoe', 'lens', 'brick', 'rim'],
        ramps: {
            coat: ['#24081e', '#4e1234', '#842040', '#bc3c4c', '#e4685c', '#fa9c7c', '#ffd4ac'], keys: BONE, brass: BRASS, skin: ['#2a1c18', '#5c4424', '#927434', '#c4a44c', '#e4cc74', '#f8eca4', '#fffcdc'],
            shirt: ['#302c50', '#6468a0', '#94a0c4', '#c0cedc', '#e0eaec', '#f6fbf4', '#ffffff'], rim: ['#3c1810', '#8c4c20', '#c07c34', '#e8ac50', '#fcd07c', '#ffecb4', '#fffbe4'], visor: LIME, paper: PAPER, ink: INK, cap: ['#40200c', '#8a4c10', '#c88420', '#f0b838', '#ffd860', '#fff0a0', '#fffde0'],
            shoe: ['#14081c', '#2c1430', '#4c2444', '#743c58', '#a0606c', '#cc9484', '#f4d0b0'], lens: ['#1c2c44', '#3c5c78', '#6c94a8', '#a0c4c8', '#cce4dc', '#eefaf0', '#ffffff'], brick: ['#0a2028', '#14505c', '#1c7c80', '#34aca0', '#74d8bc', '#b8f4d4', '#f0fff4']
        },
        second: {
            coat: ['#0c1034', '#1c2464', '#2c4498', '#4470c8', '#70a0ec', '#a8d0ff', '#e4f6ff'], visor: ['#300818', '#701030', '#b82048', '#f04860', '#ff8080', '#ffbcac', '#fff0e0'], cap: TEAL, brick: ['#2c100c', '#6c2410', '#a84818', '#e07c28', '#fcac4c', '#ffdc88', '#fff8d8'],
            skin: ['#0c2824', '#1c5048', '#38806c', '#60ac88', '#94d0a4', '#ccf0c4', '#f4ffe8'], shoe: ['#280c24', '#541838', '#8c2c4c', '#c44c60', '#e87c78', '#fcb49c', '#ffe8d0']
        },
        /* A tortoise: nobody else had the patience. One long bow from the shoes over the round shell down to the beak, and behind him runs what he has counted so far. */
        paint(t, {p = 0, mood = 'calm'}) {
            const step = sin(p * TAU), late = sin(p * TAU - 1.1), act = mood === 'act', hurt = mood === 'hurt', b = mood === 'calm' && step > .3 ? -1 : 0, tall = act ? .95 : hurt ? .9 : 1, lean = act ? -.09 : hurt ? .1 : 0;
            const at = (x, y) => [x + (34 - y) * lean, 34 - (34 - y) * tall + b], all = list => list.map(([x, y]) => at(x, y)), n = act ? 2 : hurt ? -2 : 0, head = list => all(list.map(([x, y]) => [x - (act ? 1 : 0), y + n])), one = (x, y) => at(x, y).map(round), top = (x, y) => one(x - (act ? 1 : 0), y + n);
            /* The strip of paper: a wave that comes along a little late. */
            const w = late * 1.6; t.add([...all([[34, 23], [39, 25]]), [43, 28 + w], [45, 32 + w], [43, 36], [45, 39], [40, 39], [39, 35], [41, 32 + w], [38, 29 + w], ...all([[33, 28]])], 'paper', {r: 1.8, base: .08, drop: 0});
            for (const [x, y, red] of [[41, 29], [42, 32, 1], [40, 36]]) t.box(x, round(y + (y < 34 ? w : 0)), 2, 1, red ? 'coat' : 'ink', 2);
            /* Short legs in round shoes. */
            for (const [x, s, back] of [[29, -step, true], [20, step, false]]) {
                const lift = mood === 'calm' && s > .4 ? 2 : 0, fx = x - round(s * 2.4), d = back ? -.2 : 0;
                t.add([[x - 1, 29], [x + 5, 29], [fx + 5, 34 - lift], [fx + 5, 38 - lift], [fx, 38 - lift], [x - 1, 33]], 'coat', {r: 2.6, base: d - .12, drop: 0});
                t.add([[fx + 4, 35 - lift], [fx + 6, 38 - lift], [fx + 4, 40 - lift], [fx - 4, 40 - lift], [fx - 6, 38 - lift], [fx - 3, 36 - lift], [fx, 35 - lift]], 'shoe', {r: 2.2, base: d + .08, drop: 0}); if (!back) t.dot(fx - 3, 37 - lift, 'shoe', 5);
            }
            /* The shell: a dome of large plates over a pale rim. */
            const tail = late * .8;
            t.add([...all([[17, 14], [21, 9], [27, 6], [33, 7], [38, 11], [41, 18]]), ...all([[42, 27]]).map(([x, y]) => [x + tail, y]), ...all([[38, 32], [31, 32], [25, 33], [19, 32], [16, 27], [15, 21]])], 'coat', {r: 12, swell: .95, folds: [[all([[25, 7], [23, 13], [25, 19], [23, 27]]), 1.5, 1], [all([[25, 19], [31, 17], [37, 20], [41, 18]]), 1.5, 1], [all([[31, 17], [32, 11], [29, 6]]), 1.4, 1], [all([[37, 20], [35, 26], [37, 31]]), 1.4, 1]], drop: 1});
            t.add([...all([[18, 29], [26, 31], [35, 29], [41, 23]]), ...all([[43, 27]]).map(([x, y]) => [x + tail, y]), ...all([[38, 33], [28, 35], [19, 33]])], 'rim', {r: 2.4, base: .02, folds: [[all([[25, 30], [25, 35]]), .9, .8], [all([[31, 30], [32, 35]]), .9, .8], [all([[36, 27], [39, 32]]), .9, .8]], drop: 1});
            /* His shirt, and the keys down it like buttons. */
            t.add(all([[14, 16], [18, 15], [20, 20], [20, 26], [18, 30], [15, 27], [14, 21]]), 'shirt', {r: 2.6, base: .04, drop: 0});
            for (const [k, y] of [[0, 20], [1, 24], [2, 28]]) { const [x, v] = one(16, y); t.box(x, v, 3, 2, 'ink', 1); t.box(x, v - 1 + (act && k === 1 ? 1 : 0), 3, 2, k === 1 ? 'cap' : 'keys', 4); }
            /* The back has been mended out of the wrong bank: three whole tiles of garden wall. */
            const [ux, uy] = one(27, 9); [[0, 0], [5, 0], [5, 5]].forEach(([i, j]) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) t.dot(ux + i + x, uy + j + y, 'brick', y === 4 || (x + (y > 1 ? 2 : 0)) % 5 === 4 && y !== 2 ? 0 : y === 2 ? 1 : 3 + (y === 0 ? 1 : 0) - (i + j > 5 ? 1 : 0)); });
            /* The crank in his side. */
            const a = p * TAU + (act ? 1.2 : 0), [cx, cy] = one(34, 24), kx = round(cx + cos(a) * 4), ky = round(cy + sin(a) * 4); t.box(cx - 1, cy - 1, 3, 3, 'brass', 1); t.line([[cx, cy], [kx, ky]], 'brass', 5, {bent: false}); t.add([[kx - 1, ky - 2], [kx + 2, ky - 2], [kx + 3, ky], [kx + 2, ky + 2], [kx - 1, ky + 2], [kx - 2, ky]], 'cap', {r: 2.4, base: .1, drop: 1});
            /* The head, far out of the collar: a heavy lid, a long flat mouth, a blunt beak. */
            t.add(all([[14, 20], [16, 15], [21, 11], [25, 13], [23, 19], [18, 22]]), 'shirt', {r: 2.4, base: .06, drop: 1});
            t.add(head([[21, 18], [23, 12], [21, 6], [15, 3], [9, 4], [5, 7], [2, 10], [1, 14], [3, 16], [5, 18], [10, 19], [15, 21]]), 'skin', {r: 6, swell: 1, base: .06, folds: [[head([[2, 14], [7, 15], [13, 14], [16, 11]]), 1.5, .8], [head([[18, 9], [17, 14], [18, 19]]), .8, .8], [head([[21, 10], [20, 15], [20, 19]]), .7, .8]], drop: 1});
            for (const [x, y, tone] of [[3, 11, 0], [2, 13, 5], [15, 7, 2], [17, 6, 2], [14, 17, 2], [12, 18, 2], [9, 17, 4]]) t.dot(...top(x, y), 'skin', tone);
            { const [x, y] = top(3, 15); if (act) { t.add([[x - 1, y], [x + 5, y - 1], [x + 11, y - 2], [x + 8, y + 2], [x + 2, y + 3]], 'ink', {r: 2, base: -.3, drop: 0}); t.box(x + 3, y + 1, 4, 1, 'coat', 3); } else { t.box(x, y, 4, 1, 'skin', 0); t.box(x + 4, y + (hurt ? 1 : 0), 6, 1, 'skin', 0); t.box(x + 10, y - 1 + (hurt ? 2 : 0), 2, 1, 'skin', 0); } }
            { const [x, y] = top(9, 9); if (hurt) { t.dot(x, y, 'ink', 0); t.dot(x + 1, y + 1, 'ink', 0); t.dot(x + 2, y, 'ink', 0); t.dot(x, y + 2, 'ink', 0); t.dot(x + 2, y + 2, 'ink', 0); } else { t.box(x, y - 1, 3, 5, 'brass', 3); t.box(x - 1, y, 5, 3, 'brass', 3); t.box(x, y, 3, 3, 'lens', 5); t.box(x, y + 1, 2, 2, 'ink', 0); t.dot(x + 2, y, 'lens', 5); t.box(x + 4, y + 1, 5, 1, 'brass', 2); } }
            /* The eyeshade: a round band and a brim that bends down over the nose. */
            t.add(head([[20, 7], [18, 3], [13, 1], [8, 2], [3, 5], [0, 9], [3, 10], [8, 7], [14, 6]]), 'visor', {r: 2.6, base: .12, drop: 1}); for (const [x, y] of [[4, 6], [5, 5], [6, 4], [7, 4]]) t.dot(...top(x, y), 'visor', 5);
            /* The arm is a sleeve, a cuff and one long finger with a rubber cap. */
            const f = act ? 4 : hurt ? 2 : late * 1.4;
            t.add([...all([[25, 17], [29, 21], [26, 26], [20, 29]]), ...all([[14, 29], [11, 27], [12, 24], [18, 24], [21, 21]]).map(([x, y]) => [x, y + f * .5])], 'shirt', {r: 3.6, base: .04, folds: [[all([[25, 25], [22, 24], [21, 22]]), .8, 1]], drop: 1});
            { const [x, y] = one(19, 22); t.line([[x, y + f * .3], [x + 2, y + 3 + f * .3], [x + 2, y + 6 + f * .3]], 'cap', 3, {thick: 2}); }
            t.add([[13, 23], [15, 26], [13, 29], [10, 28], [10, 24]].map(([x, y]) => [x + (34 - y) * lean, y + f * .7 + b]), 'shirt', {r: 1.8, base: .1, drop: 1});
            t.add([[11, 24], [11, 28], [8, 29], [6, 27], [2, 26], [0, 24], [2, 23], [7, 23]].map(([x, y]) => [x + (34 - y) * lean, y + f + b]), 'skin', {r: 2.4, base: .12, drop: 1}); { const x = round(2 + 10 * lean), y = round(24 + f + b); t.box(x - 2, y - 1, 3, 3, 'cap', 4); t.box(x - 2, y - 1, 2, 1, 'cap', 5); t.box(x - 1, y + 1, 2, 1, 'cap', 2); }
        }
    };

    /* A power strip on its own six plugs. The lamp in its switch is the only thing it is proud of. */
    const STRIP = {
        w: 38, h: 24, foot: [19, 16], names: ['case', 'socket', 'pin', 'lamp', 'cord', 'plug'],
        ramps: {case: BONE, socket: INK, pin: BRASS, lamp: CORAL, cord: ['#180e24', '#2c1c40', '#463060', '#685084', '#947cac', '#c4b0cc', '#f0e4f0'], plug: TEAL},
        second: {case: ['#0c2030', '#1c4458', '#30708c', '#54a0b4', '#8cccd0', '#c4f0e4', '#f4fff8'], lamp: LIME, plug: ['#380c24', '#741c40', '#b0345c', '#e0587c', '#f88ca0', '#ffc4c4', '#fff0e8']},
        paint(t, {p = 0, mood = 'calm'}) {
            const hurt = mood === 'hurt', wave = k => hurt ? 0 : round(sin(p * TAU + k * 1.3) * 1.2);
            /* The end of it, up like a tail. */
            t.line([[31, 11], [35, 10], [36, 6 + wave(5)], [34, 3 + wave(5)]], 'cord', 3, {thick: 2});
            [27, 19, 11].forEach((x, k) => { for (const back of [1, 0]) { const l = wave(k * 2 + back) > 0 ? 1 : 0, a = x + back * 4 - round(sin(p * TAU + k * 2 + back * PI)); t.box(a, 14 - l, 3, 5, 'plug', back ? 1 : 3); if (!back) t.box(a, 16 - l, 3, 1, 'plug', 4); t.box(a, 18 - l, 1, 4, 'pin', back ? 2 : 4); t.box(a + 2, 18 - l, 1, 4, 'pin', back ? 2 : 4); } });
            const y = k => 6 + wave(k) + (hurt ? 2 : 0);
            t.add([[2, 9 + y(0) - 4], [6, y(0)], [14, y(1)], [22, y(2)], [30, y(3)], [34, 3 + y(3)], [33, 9 + y(3)], [22, 10 + y(2)], [13, 10 + y(1)], [5, 11 + y(0)]], 'case', {r: 5, swell: 1.1, drop: 1});
            /* Three outlets; each has the same surprised look. */
            [13, 20, 27].forEach((x, k) => { const a = y(k + 1) + 2; t.add([[x, a], [x + 5, a], [x + 5, a + 5], [x, a + 5]], 'case', {r: 1.6, straight: true, base: .12, drop: 0}); t.box(x + 1, a + 1, 1, 2, 'socket', 0); t.box(x + 3, a + 1, 1, 2, 'socket', 0); t.box(x + 2, a + 4, 1, 1, 'socket', 0); if (k === 1 && !hurt) t.dot(x + 1, a + 1, 'lamp', 4); });
            /* Its face: the switch. */
            const a = y(0); t.box(4, a + 1, 7, 8, 'socket', 0); t.add([[5, a + 2], [10, a + 2], [10, a + 8], [5, a + 8]], hurt ? 'socket' : 'lamp', {r: 2.6, straight: true, base: hurt ? .1 : .14, drop: 0}); if (hurt) { t.box(6, a + 5, 3, 1, 'case', 3); } else { t.box(6, a + 3, 1, 2, 'case', 5); t.box(6, a + 6, 3, 1, 'socket', 1); t.box(8, a + 3, 1, 2, 'case', 5); }
        }
    };

    /* It has gone out in all weathers. That is what the boots are for. */
    const BOOTDISK = {
        w: 30, h: 29, foot: [15, 21], names: ['shell', 'label', 'steel', 'ink', 'boot', 'sole', 'pen'],
        ramps: {shell: VIOLET, label: PAPER, steel: STEEL, ink: INK, boot: ['#3a1c08', '#80480c', '#c07c14', '#f0b028', '#ffd458', '#fff09c', '#fffde4'], sole: CORAL, pen: TEAL},
        second: {shell: ['#280a10', '#5c141c', '#94282c', '#cc4c40', '#ec7c5c', '#fcb48c', '#ffe8cc'], boot: ['#062030', '#0c4860', '#187c90', '#30acb0', '#6cd4c4', '#b4f4d8', '#f0fff4'], sole: BONE, pen: VIOLET},
        paint(t, {p = 0, mood = 'calm'}) {
            const step = sin(p * TAU), hurt = mood === 'hurt', b = Math.abs(step) > .6 ? -1 : 0, y = b + (hurt ? 2 : 0), lean = hurt ? 0 : 1;
            for (const [x, s, back] of [[17, -step, true], [9, step, false]]) { const l = s > .4 ? 2 : 0, fx = x - round(s * 2), d = back ? -.16 : 0; t.add([[fx, 19 - l], [fx + 5, 19 - l], [fx + 5, 27 - l], [fx - 3, 28 - l], [fx - 5, 26 - l], [fx - 3, 23 - l], [fx, 22 - l]], 'boot', {r: 2.6, base: d + .04, drop: 0}); t.box(fx - 4, 27 - l, 10, 1, 'sole', back ? 1 : 3); t.box(fx, 19 - l, 6, 1, 'boot', back ? 2 : 5); }
            /* The disk, seen a little from the side. */
            t.add([[24, 2 + y], [27, 4 + y], [26, 21 + y], [23, 21 + y]], 'shell', {r: 2, straight: true, base: -.2, drop: 0});
            t.add([[4 - lean, 3 + y], [22 - lean, 1 + y], [25 - lean, 4 + y], [24, 20 + y], [5, 21 + y]], 'shell', {r: 3, straight: true, drop: 1});
            t.add([[6 - lean, 5 + y], [21 - lean, 3 + y], [21, 11 + y], [6, 12 + y]], 'label', {r: 1.2, straight: true, base: .14, drop: 0}); t.box(6, 5 + y, 14, 1, 'sole', 3);
            /* Two eyes somebody has drawn on the label. */
            if (hurt) for (const x of [8, 15]) { t.dot(x, 7 + y, 'ink', 0); t.dot(x + 2, 7 + y, 'ink', 0); t.dot(x + 1, 8 + y, 'ink', 0); t.dot(x, 9 + y, 'ink', 0); t.dot(x + 2, 9 + y, 'ink', 0); }
            else { t.box(7, 7 + y, 3, 3, 'ink', 0); t.box(14, 7 + y, 3, 3, 'ink', 0); t.dot(7, 7 + y, 'label', 5); t.dot(14, 7 + y, 'label', 5); t.line([[6, 6 + y], [9, 5 + y]], 'ink', 1, {bent: false}); }
            t.box(11, 10 + y, 3, 1, 'pen', 2);
            /* The shutter is its jaw. */
            const j = mood === 'act' || p > .5 ? 1 : 0; t.add([[8, 14 + y], [20, 13 + y], [20, 20 + y + j], [8, 21 + y + j]], 'steel', {r: 1.6, straight: true, base: .02, drop: 1}); t.box(10, 15 + y, 3, 5 + j, 'ink', 0); t.box(10, 15 + y, 1, 5 + j, 'ink', 2); t.line([[15, 15 + y], [15, 19 + y]], 'steel', 1, {bent: false}); t.line([[17, 15 + y], [17, 19 + y]], 'steel', 1, {bent: false});
            t.box(22, 17 + y, 2, 2, 'ink', 0);
        }
    };

    /* Moved into the first thing that fitted. It looks out where the contacts are. */
    const TENANT = {
        w: 40, h: 28, foot: [20, 20], names: ['crab', 'shell', 'label', 'sun', 'hill', 'pin', 'eye'],
        ramps: {crab: CORAL, shell: ['#1c1c30', '#3c3e58', '#5e627c', '#868ca0', '#b0b6c0', '#d6dadc', '#f8faf4'], label: ['#14204c', '#284488', '#3c70b8', '#5ca4dc', '#94d0f0', '#d0f0fc', '#ffffff'], sun: BRASS, hill: LIME, pin: BRASS, eye: INK},
        second: {crab: VIOLET, shell: ['#2c1c10', '#5c4020', '#907038', '#c0a058', '#e0c888', '#f4e8bc', '#fffcec'], label: ['#30082c', '#681450', '#a42c70', '#dc5088', '#f88ca0', '#ffc8bc', '#fff4e4'], hill: TEAL},
        paint(t, {p = 0, mood = 'calm'}) {
            const step = sin(p * TAU), hurt = mood === 'hurt', act = mood === 'act', y = (step > .4 ? -1 : 0) + (hurt ? 1 : 0), k = round(step);
            /* Feet, four of them, under the edge. */
            [[30, 1], [24, -1], [18, 1], [12, -1]].forEach(([x, s], i) => { const l = step * s > .4 ? 1 : 0; t.line([[x, 20], [x + 2, 23 - l], [x - s * k, 26 - l]], 'crab', i % 2 ? 1 : 3, {bent: false, thick: 2}); });
            /* The cartridge, leaning back. */
            t.add([[15, 5 + y], [33, 1 + y], [38, 20 + y], [17, 23 + y]], 'shell', {r: 4, straight: true, drop: 0});
            for (let i = 0; i < 4; i++) t.line([[34 + i * .6, 5 + i * 3 + y], [36.6 + i * .5, 4.6 + i * 3 + y]], 'shell', 1, {bent: false});
            t.add([[18, 7 + y], [31, 4 + y], [34, 15 + y], [20, 18 + y]], 'label', {r: 1.2, straight: true, base: .06, drop: 0, of: (x, v) => (x - 27) ** 2 + (v - y - 9) ** 2 < 8 ? 'sun' : v - y > 14 + sin(x * .6) * 1.5 - (x - 20) * .1 ? 'hill' : 'label'});
            for (let i = 0; i < 6; i++) { t.box(18 + i * 3, 20 + y - (i >> 1), 2, 3, 'pin', 4); t.box(18 + i * 3, 22 + y - (i >> 1), 2, 1, 'pin', 2); }
            /* Who lives in it. */
            t.add([[8, 14 + y], [15, 11 + y], [20, 14 + y], [20, 21 + y], [13, 23 + y], [7, 20 + y]], 'crab', {r: 4.6, swell: 1.1, drop: 1, tone: (x, v) => grain(x >> 1, v >> 1) > .82 ? .1 : 0});
            for (const [x, u] of [[10, 0], [15, 1]]) { const e = hurt ? 3 : 0; t.box(x + 1, 7 + y + u + e, 1, 7 - e, 'crab', 2); t.add([[x - 1, 3 + y + u + e], [x + 3, 3 + y + u + e], [x + 3, 7 + y + u + e], [x - 1, 7 + y + u + e]], 'label', {r: 2.4, base: .2, drop: 0}); if (hurt) t.box(x - 1, 5 + y + u + e, 4, 1, 'eye', 0); else t.box(x - 1, 5 + y + u, 2, 2, 'eye', 0); }
            t.box(10, 19 + y, 5, 1, 'crab', 0); t.dot(9, 18 + y, 'crab', 0);
            /* One claw is for show. */
            const c = act ? -4 : k; t.add([[8, 19 + y], [3, 21 + y + c], [0, 17 + y + c], [1, 11 + y + c], [5, 9 + y + c], [4, 14 + y + c], [7, 10 + y + c], [9, 13 + y + c], [8, 17 + y + c]], 'crab', {r: 3, base: .1, drop: 1}); t.add([[15, 21 + y], [19, 21 + y], [18, 25 + y], [14, 25 + y]], 'crab', {r: 2, base: .06, drop: 0});
        }
    };

    const ALL = {bookkeeper: BOOKKEEPER, strip: STRIP, bootdisk: BOOTDISK, tenant: TENANT};
    const FOIL = ['#3a1d10', '#7a4214', '#a8651a', '#d08c26', '#eeb93e', '#ffdf73', '#fffbe2']; // as everywhere in the game
    /* One moment of one of them, in the usual or the second set of colors. torn: 0 (whole) to 1, or nothing for no foil at all. */
    function render(name, moment = {}, {worn = false, torn = -1} = {}) {
        const one = ALL[name], ramps = worn ? {...one.ramps, ...one.second} : one.ramps, table = clay.table(one.w, one.h, one.names); one.paint(table, moment);
        if (torn < 0) return table.bake(ramps);
        for (let y = 0; y < one.h; y++) for (let x = 0; x < one.w; x++) { const a = (x + y * .6) / 5, b = (y - x * .5) / 4, i = floor(a), j = floor(b); table.shade(x, y, (grain(i, j, 3) - .5) * .3 + (a - i + (b - j) < 1 ? .1 : -.06) + .08); }
        const gold = table.bake(ramps, {foil: FOIL}); if (!torn) return gold;
        const plain = table.bake(ramps), size = one.w * one.h; for (let i = 0; i < size; i++) { const x = i % one.w, y = i / one.w | 0; if (sin(x / 3.3 + y / 5) + sin(y / 2.9 - x / 6) + grain(x >> 1, y >> 1, 5) * .5 < torn * 2.6 - 1.7) gold.data.set(plain.data.subarray(i * 4, i * 4 + 4), i * 4); }
        return gold;
    }
    return {ALL, render, digit};
});

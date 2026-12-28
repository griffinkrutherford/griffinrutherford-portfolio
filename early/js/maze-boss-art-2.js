/*
 * More bosses and small bosses for js/maze-boss-art.js, made the same way and at the same size. Their colors come from one box of paints:
 * wears: {material: paint}, second: {material: paint} for the highest difficulty. The rest of a figure is as described there.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-art.js'), require('./maze-boss-clay.js')); else root.MazeBossPaints = make(root.MazeBossArt, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (art, clay) {
    'use strict';
    const {grain} = clay, {sin, cos, PI, floor, round, abs, max, min} = Math, TAU = PI * 2;
    /* Seven colors to a paint, the outline first; shadows lean to blue and violet, lights to yellow. */
    const PAINTS = {
        plum: ['#1a0c30', '#321a54', '#512a78', '#754498', '#9c68b4', '#c496cc', '#ecCce4'], wine: ['#1f0a22', '#421234', '#701c40', '#a03048', '#c85054', '#e88470', '#fcc09c'],
        red: ['#300a1c', '#621428', '#982430', '#cc3c38', '#ec6848', '#fc9c6c', '#ffd8a8'], rust: ['#2a1018', '#542020', '#843824', '#b45830', '#d88044', '#f4b06c', '#ffe0a8'],
        gold: ['#331523', '#6a3423', '#98582a', '#c58634', '#e6b44c', '#f8dc7c', '#fff6c4'], lemon: ['#4a2418', '#90501c', '#c88420', '#f0b030', '#fcd44c', '#ffec88', '#fffbdc'],
        cream: ['#3c2a34', '#7c6058', '#ac8c70', '#d4b88c', '#ecd8ac', '#fbf0d0', '#ffffff'], bone: ['#3a2c48', '#6c5c7c', '#9c8ca4', '#c8b8c0', '#e4d8d0', '#f8f0e0', '#ffffff'],
        rose: ['#3c1030', '#7c2450', '#b44468', '#dc7084', '#f49ca0', '#ffc8b8', '#fff0e0'], skin: ['#3c1428', '#7a3038', '#a84c42', '#cf7354', '#ea9d70', '#f9c695', '#ffe6c0'],
        green: ['#0f2424', '#1a4434', '#286838', '#448c44', '#74b454', '#acd874', '#e0f4ac'], moss: ['#16201c', '#2c3c2c', '#48583a', '#6c7c48', '#98a05c', '#c4c480', '#ece8b4'],
        teal: ['#0a2030', '#103c4c', '#1a5c64', '#2c8078', '#50a48c', '#88c8a4', '#c8e8c4'], sea: ['#0c2040', '#143c68', '#1f608c', '#3488ac', '#5cb0c4', '#98d4d4', '#dcf4e8'],
        sky: ['#1c2850', '#34509c', '#4c78c4', '#78a8e0', '#a8d0f0', '#d4ecfa', '#ffffff'], navy: ['#0c0e28', '#1a2044', '#2a3666', '#405088', '#6074a8', '#8ca0c8', '#c8d4e8'],
        lilac: ['#241a48', '#4c4080', '#7868ac', '#a694cc', '#ccbce4', '#e8dcf4', '#ffffff'], steel: ['#1a1c34', '#363e5c', '#58647f', '#8290a4', '#acb8c0', '#d4dcd8', '#fbfcf0'], ink: ['#100818', '#1c1028', '#342040', '#54385c', '#7c5c80', '#a88ca4', '#dcc8d0'],
        wood: ['#1e0c18', '#401c20', '#68302a', '#924e34', '#b87440', '#daa058', '#f6cc84'], snow: ['#26305c', '#5868a0', '#8c9cc8', '#b8c8e4', '#dce8f4', '#f4faf8', '#ffffff'],
        light: ['#6a2a10', '#b85c14', '#ec9420', '#ffc040', '#ffe078', '#fff4b4', '#ffffff'], slate: ['#14142e', '#25284e', '#363f6e', '#4b5c8e', '#6a80aa', '#92a9c4', '#c4d6de']
    };
    const dip = wears => Object.fromEntries(Object.entries(wears).map(([name, paint]) => [name, PAINTS[paint]]));
    const cast = (key, {wears, second = {}, ...one}) => { art.ALL[key] = {...one, names: Object.keys(wears), ramps: dip(wears), second: dip(second)}; };
    /* A row of points moved, and turned over. */
    const by = (dx, dy, list) => list.map(([x, y]) => [x + dx, y + dy]);
    const ring = (x, y, r, tall = r) => Array.from({length: 10}, (_, i) => [x + cos(i / 10 * TAU) * r, y + sin(i / 10 * TAU) * tall]);
    const shoe = (t, x, y, wide, stuff, up = 0) => { t.box(x, y - 2 - up, wide - 2, 1, stuff, 3); t.box(x - 1, y - 1 - up, wide, 2, stuff, 2); t.box(x - 1, y - 1 - up, wide - 2, 1, stuff, 4); };

    /* ---------- Lights Out ---------- */
    /* Nobody is in it: a coat that went out by itself, its hat a little above, a mitten on a string, and a mouse who lives in the pocket. */
    cast('coat', {
        w: 44, h: 42, foot: [22, 26], wears: {coat: 'plum', lining: 'wine', hat: 'ink', band: 'red', scarf: 'gold', mitten: 'red', mouse: 'bone', horn: 'cream', string: 'cream', hook: 'steel'},
        second: {coat: 'teal', lining: 'gold', band: 'lemon', scarf: 'red', mitten: 'sky', hat: 'wood'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 3 : 0, k = round(s);
            t.line([[18, 9 + y], [18, 5 + y], [21, 3 + y], [24, 5 + y]], 'hook', 4); // the hanger it left on
            t.add([[28, 15 + y], [34, 13 + y], [40, 15 + y + k], [43, 13 + y + k], [42, 18 + y + k], [35, 18 + y], [28, 19 + y]], 'scarf', {r: 2.4, base: .05, drop: 0, tone: (x, v) => x % 4 === 0 ? -.2 : 0});
            t.add([[12, 16 + y], [20, 13 + y], [28, 14 + y], [32, 19 + y], [33, 28 + y], [37, 38 + k * .6], [32, 40], [27, 38], [22, 40], [16, 38], [10, 40], [7, 37], [10, 28 + y]], 'coat', {r: 8, swell: 1.15, drop: 0, folds: [[[[25, 24 + y], [28, 31], [30, 39]], 2, 1.3], [[[13, 26 + y], [12, 32], [10, 39]], 1.6, 1.1], [[[20, 28 + y], [21, 34], [21, 39]], 1.3, 1]]});
            t.add([[16, 17 + y], [20, 20 + y], [18, 27 + y], [16, 38], [12, 38], [13, 27 + y]], 'lining', {r: 3, base: -.12, drop: 0, line: false});
            for (const v of [23, 28, 33]) { t.box(20, v + y * (v < 30), 4, 2, 'horn', 3); t.box(20, v + y * (v < 30), 4, 1, 'horn', 5); t.dot(24, v + y * (v < 30), 'string', 2); }
            t.add([[23, 29], [32, 29], [33, 35], [24, 36]], 'coat', {r: 2, base: .1, drop: 1});
            if (!hurt) { const m = act ? 2 : 0; t.add([[26, 25 + m], [30, 24 + m], [32, 28 + m], [31, 30], [25, 30]], 'mouse', {r: 2.6, base: .04, drop: 0}); t.box(30, 22 + m, 3, 3, 'mouse', 3); t.dot(31, 23 + m, 'mitten', 4); t.dot(26, 27 + m, 'hat', 0); t.dot(24, 28 + m, 'mitten', 4); t.box(24, 30, 9, 1, 'coat', 5); }
            /* The sleeve in front points when it has seen somebody. */
            const a = act ? -8 : 0;
            t.add([[13, 17 + y], [17, 21 + y], [13, 27 + y + a * .5], [7, 31 + y + a], [2, 29 + y + a], [6, 23 + y + a * .4]], 'coat', {r: 3.6, base: .08, drop: 2, folds: [[[[12, 21 + y], [8, 25 + y + a * .5]], 1, .8]]});
            t.add([[1, 28 + y + a], [6, 31 + y + a], [5, 34 + y + a], [1, 33 + y + a]], 'scarf', {r: 2, base: .06, drop: 0});
            if (act) t.add([[0, 21 + y], [3, 19 + y], [6, 21 + y], [6, 25 + y], [1, 25 + y]], 'mitten', {r: 2.4, base: .08, drop: 0}); else { t.line([[3, 34 + y], [4 + k, 37 + y * .3]], 'string', 4, {bent: false}); t.add([[2 + k, 36], [6 + k, 36], [7 + k, 40], [3 + k, 41]], 'mitten', {r: 2.2, base: .08, drop: 0}); }
            t.add([[13, 17 + y], [12, 9 + y], [16, 12 + y], [21, 15 + y], [26, 11 + y], [31, 7 + y], [32, 15 + y], [28, 20 + y], [18, 21 + y]], 'coat', {r: 3, base: .1, drop: 2}); // the collar, turned up
            t.add([[15, 13 + y], [21, 16 + y], [27, 12 + y], [24, 18 + y], [18, 18 + y]], 'hat', {r: 2, base: -.3, drop: 0});
            const h = hurt ? 4 : act ? -3 : -(s > .4);
            t.add([[13, 8 + h], [15, 2 + h], [22, 0 + h], [28, 3 + h], [29, 8 + h]].map(([x, v]) => [x, max(1, v + 1)]), 'hat', {r: 4, base: .16, drop: 0}); t.box(14, 8 + h, 15, 2, 'band', 3); t.box(14, 8 + h, 6, 1, 'band', 4);
            t.add([[8, 9 + h], [21, 10 + h], [34, 7 + h], [34, 10 + h], [21, 13 + h], [9, 12 + h]], 'hat', {r: 1.8, base: .2, drop: 0});
        }
    });

    /* It knitted its bed itself and has not got out of it yet: a caterpillar with a nightcap and a candle. */
    cast('cocoon', {
        w: 46, h: 40, foot: [22, 24], wears: {bag: 'cream', stripe: 'sea', worm: 'plum', belly: 'rose', cap: 'gold', fluff: 'bone', wax: 'bone', light: 'light', brass: 'gold', ink: 'ink'},
        second: {bag: 'sky', stripe: 'wine', worm: 'rust', belly: 'lemon', cap: 'rose'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, pull = round(s);
            t.add([[17, 25], [23, 20], [32, 18], [40, 21], [44 + pull, 28], [44 + pull, 35], [38, 38], [24, 39], [16, 36]], 'bag', {r: 8, swell: 1.1, drop: 0, of: (x, v) => { const n = floor((x + (v - 28) * .35 + 60) / 5) % 3; return n === 0 ? 'stripe' : 'bag'; }, tone: (x, v) => ((x + v) % 3 === 0 ? -.1 : (x - v + 90) % 3 === 0 ? .07 : 0), folds: [[[[25, 21], [23, 29], [26, 38]], 1.3, 1], [[[34, 19], [33, 28], [36, 37]], 1.3, 1]]});
            t.line([[43 + pull, 26], [45, 22], [42, 18], [44, 15]], 'bag', 4); t.dot(44, 14, 'stripe', 4);
            /* What is out already: three rings, and small hands. */
            t.add([[13, 26 + y * .5], [22, 23 + y * .5], [26, 30], [24, 37], [15, 37], [11, 32]], 'worm', {r: 5, swell: 1.1, drop: 1}); t.add([[11, 28 + y * .5], [15, 28 + y * .5], [16, 36], [12, 35]], 'belly', {r: 2.4, drop: 0, line: false});
            t.add([[16, 23], [23, 19], [28, 24], [28, 36], [23, 39], [18, 36], [20, 29]], 'bag', {r: 2.6, base: .1, drop: 1, tone: (x, v) => v % 2 ? -.12 : .04}); // the edge of the bag
            t.add([[10, 19 + y], [18, 16 + y], [22, 22 + y], [20, 29 + y * .5], [12, 30 + y * .5], [9, 25 + y]], 'worm', {r: 5, swell: 1.1, drop: 2}); t.add([[9, 21 + y], [13, 21 + y], [14, 28 + y * .5], [10, 27 + y * .5]], 'belly', {r: 2.4, drop: 0, line: false});
            t.add([[8, 11 + y], [14, 7 + y], [21, 9 + y], [23, 15 + y], [19, 21 + y], [10, 21 + y], [6, 19 + y], [5, 15 + y]], 'worm', {r: 5, swell: 1.15, base: .04, drop: 2}); t.add([[4, 13 + y], [8, 12 + y], [9, 16 + y], [7, 19 + y], [4, 17 + y]], 'belly', {r: 2.6, base: .06, drop: 0});
            t.box(9, 15 + y, 5, 1, 'ink', 0); t.dot(8, 14 + y, 'ink', 0); if (act) { t.box(9, 13 + y, 4, 3, 'fluff', 5); t.box(9, 14 + y, 2, 2, 'ink', 0); } t.box(7, 19 + y, 3, 1, 'ink', 1); t.box(15, 17 + y, 3, 2, 'belly', 3);
            t.add([[8, 9 + y], [15, 5 + y], [22, 7 + y], [24, 12 + y], [16, 11 + y], [9, 13 + y]], 'fluff', {r: 2.4, fuzz: .15, drop: 1});
            t.add([[11, 8 + y], [16, 2 + y], [24, 1 + y], [31, 5 + y], [33 + pull * .5, 12 + y], [28, 10 + y], [23, 9 + y]], 'cap', {r: 3.4, base: .06, drop: 1, tone: (x, v) => (x + v) % 6 < 2 ? .12 : -.04}); t.add([[31 + pull * .5, 11 + y], [35 + pull * .5, 11 + y], [35 + pull * .5, 15 + y], [31 + pull * .5, 15 + y]], 'fluff', {r: 2.2, drop: 0});
            const a = act ? 0 : 4;
            t.add([[11, 24 + y * .5], [14, 26 + y * .5], [8, 28 + a + y * .5], [4, 28 + a + y * .5], [5, 25 + a + y * .5]], 'worm', {r: 2, base: .12, drop: 1}); t.box(1, 28 + a + y * .5, 8, 2, 'brass', 4); t.box(2, 30 + a + y * .5, 6, 1, 'brass', 2); t.box(3, 23 + a + y * .5, 3, 5, 'wax', 5); t.box(5, 23 + a + y * .5, 1, 5, 'wax', 3);
            if (!hurt) { t.box(3, 20 + a, 3, 3, 'light', 3); t.box(4, 19 + a, 1, 4, 'light', 5); t.dot(4, 18 + a, 'light', 2); }
            for (const [x, n] of [[14, 0], [19, 1]]) t.box(x + (n ? -1 : 1) * (s > .4), 37, 4, 2, 'cap', 3);
        }
    });

    /* ---------- The Laundromat, Low Tide ---------- */
    /* Carved once, for guests: a seal out of soap, on a string. Every bath leaves less of it. */
    const seal = left => ({
        w: [46, 36, 27][left], h: [36, 28, 21][left], foot: [[22, 21], [17, 16], [13, 12]][left], wears: {soap: 'rose', suds: 'snow', rope: 'cream', ink: 'wine'}, second: {soap: 'teal', rope: 'red', suds: 'cream', ink: 'navy'},
        paint(t, {p = 0, mood = 'calm'}) {
            const z = [1, .77, .57][left], s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', q = list => list.map(([x, y]) => [x * z, y * z]), y = hurt ? 6 : 0, n = act ? -2 : 0;
            t.line(q([[17, 15 + y], [25, 6 + y], [34, 5 + y], [37, 11], [31, 17]]), 'rope', 4); t.line(q([[18, 16 + y], [26, 7 + y], [34, 6 + y], [36, 11], [30, 17]]), 'rope', 2);
            t.add(q([[34, 24], [40, 19], [45, 14 - s], [44, 20], [45, 25 - s], [39, 27], [34, 30]]), 'soap', {r: 3 * z, base: .02, drop: 0}); // the tail
            t.add(q([[8, 17 + y], [16, 15 + y], [25, 16], [35, 21], [39, 26], [34, 31], [20, 32], [10, 30], [7, 24]]), 'soap', {r: 9 * z, swell: 1.15, drop: 0, folds: left < 2 ? [[q([[21, 19], [26, 24], [25, 31]]), 1.3, .9]] : []});
            if (left < 2) { const [a, b] = q([[24, 22]])[0].map(round); const wide = left ? 6 : 9; t.box(a, b, wide, 1, 'soap', 1); t.box(a, b + (left ? 3 : 5), wide, 1, 'soap', 5); for (let i = 1; i < wide - 1; i += 2) t.box(a + i, b + 2, 1, left ? 1 : 2, 'soap', 1); } // the maker's name, nearly gone
            t.add(q([[10, 25], [16, 25], [15 - s, 31], [10 - s * 2, 34], [5 - s * 2, 33], [8, 29]]), 'soap', {r: 2.6 * z, base: .08, drop: 1}); // a flipper
            t.add(q([[7, 6 + y + n], [13, 3 + y + n], [18, 6 + y + n], [20, 13 + y], [19, 20 + y], [10, 21 + y], [8, 15 + y], [3, 13 + y + n], [2, 9 + y + n]]), 'soap', {r: 5 * z, swell: 1.1, base: .05, drop: 2});
            const [ex, ey] = q([[10, 8 + y + n]])[0].map(round), [nx, ny] = q([[2, 9 + y + n]])[0].map(round);
            if (hurt) t.box(ex, ey, 3, 1, 'ink', 0); else { t.box(ex, ey, left > 1 ? 1 : 2, left ? 1 : 2, 'ink', 0); if (!left) t.dot(ex, ey, 'suds', 5); } t.box(nx, ny, 2, left > 1 ? 1 : 2, 'ink', 1); t.dot(nx + 3, ny + 3, 'ink', 2); t.dot(nx + 5, ny + 2, 'ink', 2);
            t.line(q([[9, 18 + y], [14, 19.5 + y], [19, 17 + y]]), 'rope', 4);
            for (const [x, v, r] of [[4, 32, 3], [10, 33, 3.4], [17, 33, 3], [24, 33, 3.6], [31, 32, 3.2], [37, 31, 2.6]]) t.add(ring(x * z, v * z, r * z), 'suds', {r: r * z, base: .02, drop: 0});
            if (act && left < 2) t.add(q([[-1, 0], [3, 0], [4, 4], [0, 5]].map(([a, b]) => [a + 2, b + 1])), 'suds', {r: 2, drop: 0});
        }
    });
    ['soap', 'soap1', 'soap2'].forEach((key, left) => cast(key, seal(left)));

    /* A shaving mirror that left the wall and took its folding arm along. In the glass, always a little late: the purse. */
    cast('mirror', {
        w: 42, h: 43, foot: [20, 27], wears: {brass: 'gold', glass: 'sea', china: 'snow', towel: 'rose', brush: 'red', foam: 'bone', purse: 'red', clasp: 'lemon'}, second: {brass: 'steel', glass: 'plum', towel: 'moss', brush: 'sky', china: 'cream'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 4 : 0, a = act ? -2 : 0;
            for (const [x0, x1, up] of [[25, 17, s > .4], [28, 34, s < -.4]]) { t.line([[x0, 30], [(x0 + x1) / 2 + 1, 35 - up], [x1, 40 - up]], 'brass', 3, {thick: 2}); t.box(x1 - 4, 40 - up, 6, 2, 'brass', 3); t.box(x1 - 4, 40 - up, 6, 1, 'brass', 5); }
            /* The arm: crossed laths, folded and stretched. */
            const X = [[23, 31], [30, 25]], end = [18, 20 + y];
            t.line([[30, 31], [24, 25 + y * .5], [31, 20 + y]], 'brass', 2, {bent: false, thick: 2}); t.line([[24, 31], [31, 25 + y * .5], [22, 18 + y]], 'brass', 4, {bent: false, thick: 2}); for (const [u, v] of [[27, 28], [27, 22 + y]]) t.box(u, v, 2, 2, 'brass', 5);
            t.box(19, 30, 15, 3, 'china', 4); t.box(19, 30, 15, 1, 'china', 5); t.box(20, 33, 13, 1, 'china', 1); // its shelf
            t.add([[33, 24], [40, 24], [39, 31], [34, 31]], 'china', {r: 2.4, straight: true, drop: 0}); t.box(33, 26, 6, 1, 'glass', 3); t.line([[36, 24], [38, 17]], 'brush', 4, {bent: false}); t.box(37, 14, 3, 3, 'foam', 5); t.box(37, 14, 1, 3, 'foam', 3);
            t.add([[13, 30], [20, 30], [20, 36 + s], [18, 39 + s], [13, 38 + s]], 'towel', {r: 2.4, drop: 1, tone: (x, v) => v === 35 || v === 33 ? .24 : 0, folds: [[[[16, 31], [16, 38]], 1, .7]]});
            /* The glass, seen a little from the side. */
            t.add([[4, 13 + y + a], [8, 4 + y + a], [17, 1 + y + a], [26, 4 + y + a], [29, 13 + y + a], [26, 22 + y + a], [17, 26 + y + a], [8, 23 + y + a]], 'brass', {r: 3, swell: 1.2, base: .04, drop: 2});
            t.add([[6, 13 + y + a], [10, 6 + y + a], [16, 4 + y + a], [23, 6 + y + a], [25, 13 + y + a], [23, 20 + y + a], [16, 23 + y + a], [9, 21 + y + a]], 'glass', {r: 2, swell: -.6, base: .1, drop: 0, tone: (x, v) => { const d = (x + v - y - a) % 23; return d < 3 ? .2 : d === 4 ? .12 : -.06; }});
            const u = act ? 1 : 0, v = y + a; t.add([[12 + u, 13 + v], [20 + u, 13 + v], [22 + u, 17 + v], [20 + u, 21 + v], [12 + u, 21 + v], [10 + u, 17 + v]], 'purse', {r: 3, base: .06, drop: 0}); t.box(11 + u, 12 + v, 11, 2, 'clasp', 3); t.box(11 + u, 12 + v, 11, 1, 'clasp', 5); t.box(15 + u, 10 + v, 2, 2, 'clasp', 4); t.box(17 + u, 9 + v, 2, 2, 'clasp', 5);
            t.box(3, 12 + y + a, 2, 3, 'brass', 5); t.box(28, 12 + y + a, 3, 3, 'brass', 3); t.box(15, y + a, 4, 2, 'brass', 4); if (hurt) t.line([[12, 7 + y], [16, 12 + y], [14, 17 + y], [20, 21 + y]], 'china', 5, {bent: false});
        }
    });

    /* A bath duck of the old kind, sold as unsinkable: a newspaper hat, the plug on its chain, and a mended place. */
    cast('duck', {
        w: 46, h: 41, foot: [23, 25], wears: {rubber: 'lemon', bill: 'rust', feet: 'rust', hat: 'cream', print: 'ink', chain: 'steel', plug: 'ink', patch: 'red', white: 'snow'}, second: {rubber: 'sky', bill: 'gold', feet: 'gold', patch: 'plum', hat: 'rose', plug: 'red'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = s > .3 ? -1 : 0, y = b + (hurt ? 4 : 0);
            for (const [x, up] of [[18, s > .4 ? 1 : 0], [28, s < -.4 ? 1 : 0]]) { t.box(x + 3, 34, 2, 5 - up, 'feet', 2); t.box(x - 2, 38 - up, 8, 2, 'feet', 3); t.box(x - 2, 38 - up, 8, 1, 'feet', 5); t.dot(x, 39 - up, 'feet', 1); }
            t.add([[12, 23 + b], [20, 20 + b], [29, 22 + b], [36, 19 + b], [43, 13 + b], [45, 16 + b], [44, 26 + b], [39, 33 + b], [30, 36 + b], [19, 36 + b], [11, 32 + b], [9, 27 + b]], 'rubber', {r: 9, swell: 1.15, drop: 0});
            t.add([[21, 24 + b], [30, 23 + b], [40, 21 + b], [38, 28 + b], [31, 32 + b], [24, 31 + b]].map(([x, v]) => [x, v - (act ? 3 : 0) * (x > 30)]), 'rubber', {r: 4, base: .06, drop: 2, folds: [[[[27, 29 + b], [33, 28 + b], [38, 24 + b]], 1.1, .8]]});
            t.add([[36, 25 + b], [41, 23 + b], [41, 28 + b], [37, 30 + b]], 'patch', {r: 2, straight: true, drop: 0}); for (const [x, v] of [[37, 26], [40, 24], [38, 28], [40, 27]]) t.dot(x, v + b, 'white', 4);
            t.add([[11, 11 + y], [17, 7 + y], [25, 9 + y], [28, 15 + y], [26, 21 + y], [24, 26 + b], [14, 26 + b], [12, 20 + y]], 'rubber', {r: 7, swell: 1.1, base: .03, drop: 2});
            t.add([[25, 11 + y], [30, 9 + y], [28, 13 + y], [31, 14 + y], [27, 17 + y]], 'rubber', {r: 2, base: .06, drop: 0}); // a tuft behind
            const o = act ? 3 : 0;
            t.add([[13, 18 + y], [8, 20 + y + o], [2, 20 + y + o], [6, 23 + y + o], [14, 22 + y]], 'bill', {r: 2, base: -.1, drop: 1}); t.add([[14, 13 + y], [8, 16 + y], [0, 15 + y], [2, 19 + y], [9, 20 + y], [15, 19 + y]], 'bill', {r: 2.6, swell: 1.2, base: .08, drop: 1}); t.dot(7, 16 + y, 'bill', 0);
            if (hurt) t.box(16, 14 + y, 5, 1, 'print', 0); else { t.box(16, 12 + y, 5, 4, 'white', 5); t.box(16, 12 + y, 5, 1 + !act, 'rubber', 1); t.box(16, 13 + y, 2, 3, 'print', 0); }
            for (let k = 0; k < 7; k++) t.dot(13 + k * 2, 24 + b + round(sin(k / 6 * PI) * 2), 'chain', k % 2 ? 5 : 3); t.line([[19, 27 + b], [20 + s, 30 + b]], 'chain', 4, {bent: false}); t.box(18 + round(s), 30 + b, 5, 3, 'plug', 2); t.box(18 + round(s), 30 + b, 5, 1, 'plug', 4);
            t.add([[7, 11 + y], [19, 9 + y], [31, 8 + y], [29, 4 + y], [22, 6 + y], [17, 0 + y], [12, 6 + y]].map(([x, v]) => [x, max(1, v)]), 'hat', {r: 2, straight: true, base: .04, drop: 1, tone: (x, v) => (v - y) > 5 && (x * 3 + v) % 5 < 2 ? -.16 : 0}); t.line([[17, 2 + y], [19, 8 + y]], 'print', 3, {bent: false});
        }
    });

    /* ---------- Clock Tower ---------- */
    /* So old that he has grown into his case: nightcap, a beard down to the pendulum, and the minute hand for a stick. */
    cast('clock', {
        w: 46, h: 43, foot: [23, 27], wears: {wood: 'wood', dial: 'cream', brass: 'gold', beard: 'bone', skin: 'skin', cap: 'sea', ink: 'ink', dark: 'ink'}, second: {wood: 'navy', cap: 'red', brass: 'steel', beard: 'lemon', dial: 'sky'},
        paint(t, {p = 0, mood = 'calm'}) {
            const s = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', y = hurt ? 3 : 0, a = act ? -5 : 0;
            for (const [x, up] of [[18, s > .4 ? 1 : 0], [32, s < -.4 ? 1 : 0]]) { t.box(x + 1, 37 - up, 4, 3, 'brass', 2); t.box(x - 2, 40 - up, 8, 2, 'cap', 2); t.box(x - 2, 40 - up, 6, 1, 'cap', 4); } // slippers
            /* The case leans forward, as he does. */
            t.add([[15, 13 + y], [33, 9 + y], [39, 35], [19, 38]], 'wood', {r: 3.4, straight: true, drop: 0, tone: (x, v) => grain(x >> 1, 7) > .6 ? -.07 : 0}); t.add([[33, 9 + y], [38, 13 + y], [43, 34], [39, 36]], 'wood', {r: 2, straight: true, base: -.2, drop: 0});
            t.add([[14, 12 + y], [24, 5 + y], [35, 7 + y], [40, 13 + y], [35, 12 + y], [15, 16 + y]], 'wood', {r: 2.4, base: .14, drop: 2}); t.box(36, 5 + y, 2, 4, 'brass', 4);
            t.add([[17, 35], [40, 32], [42, 37], [18, 40]], 'wood', {r: 2, straight: true, base: .08, drop: 0});
            t.add([[22, 17 + y], [27, 14 + y], [33, 16 + y], [35, 21 + y], [32, 26 + y], [26, 27 + y], [22, 23 + y]], 'brass', {r: 2, base: .04, drop: 1}); t.add([[23.5, 17.5 + y], [28, 15.5 + y], [32, 17.5 + y], [33.5, 21 + y], [31, 25 + y], [26.5, 25.5 + y], [23.5, 22.5 + y]], 'dial', {r: 3, swell: .4, base: .06, drop: 0});
            for (const [x, v] of [[28, 16], [32, 20], [29, 25], [24, 21]]) t.dot(x, v + y, 'ink', 1); t.line([[28, 21 + y], [28 + round(cos(act ? p * TAU : .6) * 3), 21 + y + round(sin(act ? p * TAU : .6) * 3)]], 'ink', 0, {bent: false}); t.line([[28, 21 + y], [27, 18 + y]], 'ink', 0, {bent: false});
            t.add([[27, 28], [35, 27], [37, 34], [29, 35]], 'dark', {r: 2, straight: true, base: -.1, drop: 0}); t.line([[31, 27], [32 + s * 2, 31]], 'brass', 3, {bent: false}); t.box(31 + round(s * 2), 31, 3, 3, 'brass', 4); t.dot(31 + round(s * 2), 31, 'brass', 5);
            /* Beard, head, cap. */
            t.add([[9, 15 + y], [20, 15 + y], [23, 23 + y], [21, 31], [16, 39], [13 + s, 41], [11, 36], [8, 28], [7, 21 + y]], 'beard', {r: 5, swell: 1.1, drop: 2, folds: [[[[14, 21 + y], [15, 29], [14, 39]], 1.5, .9], [[[18, 20 + y], [18, 28], [16, 36]], 1.2, .8], [[[10, 22 + y], [11, 29], [12, 35]], 1.1, .8]]});
            t.add([[8, 9 + y], [15, 7 + y], [21, 10 + y], [21, 17 + y], [15, 20 + y], [8, 18 + y]], 'skin', {r: 4, drop: 1}); t.add([[9, 11 + y], [10, 16 + y], [6, 18 + y], [1, 18 + y], [1, 15 + y], [5, 13 + y]], 'skin', {r: 2.6, swell: 1.2, base: .1, drop: 1}); t.add([[5, 18 + y], [11, 17 + y], [18, 19 + y], [16, 22 + y], [9, 22 + y], [3, 21 + y]], 'beard', {r: 2, base: .08, drop: 1});
            t.box(10, 13 + y, 4, 1, 'ink', 0); if (act) { t.box(10, 12 + y, 4, 3, 'dial', 5); t.box(10, 13 + y, 2, 2, 'ink', 0); } t.box(9, 10 + y - (act ? 1 : 0), 6, 2, 'beard', 5); t.box(18, 13 + y, 2, 4, 'skin', 2);
            t.add([[7, 10 + y], [10, 4 + y], [17, 2 + y], [25, 1 + y], [32, 4 + y], [35 + s, 11 + y], [30, 9 + y], [25, 7 + y], [22, 11 + y], [14, 9 + y]], 'cap', {r: 3.2, base: .05, drop: 1, tone: (x, v) => (x * 2 + v) % 7 < 2 ? .13 : -.03}); t.add([[33 + s, 10 + y], [37 + s, 10 + y], [37 + s, 14 + y], [33 + s, 14 + y]], 'beard', {r: 2, base: .06, drop: 0});
            t.line([[6, 9 + y + a], [6, 22 + y + a], [6, 40]], 'brass', 4, {bent: false}); t.line([[7, 14 + y + a], [7, 40]], 'brass', 2, {bent: false}); t.add([[6.5, 4 + y + a], [9, 9 + y + a], [6.5, 13 + y + a], [4, 9 + y + a]], 'brass', {r: 2, straight: true, base: .1, drop: 0});
            t.add([[4, 24 + y + a * .5], [9, 23 + y + a * .5], [10, 27 + y + a * .5], [4, 28 + y + a * .5]], 'skin', {r: 2.2, base: .08, drop: 1});
        }
    });
    return {PAINTS, cast, shoe, by, ring};
});

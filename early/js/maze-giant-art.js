/*
 * The giant bosses of aMAZEment, modelled in js/maze-boss-clay.js: one function each, (table, moment) => the picture of that moment.
 * moment: {p: where in a slow breath, 0 to 1, mood: 'calm' | 'act' | 'hurt'}. js/maze-giant-view.js puts them into the hall of their maze.
 * RAMPS: seven colors to a material, the outline first, from blue shadow to warm light; `second` is worn on the highest difficulty.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-clay.js')); else root.MazeGiantArt = make(root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (clay) {
    'use strict';
    const {curve, grain} = clay, {sin, cos, PI, floor, round, abs, min, max, hypot} = Math, TAU = PI * 2;
    const square = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

    /* ========== The Mothership: what became of all the coats ========== */

    const MOTHERSHIP = {
        w: 130, h: 122, foot: [65, 47],
        names: ['wool', 'satin', 'knit', 'scarf', 'fur', 'hull', 'light', 'brass', 'eye', 'paper', 'felt', 'thread'],
        ramps: {
            wool: ['#150b2c', '#2a1a50', '#432a74', '#614092', '#8660ac', '#b08cc4', '#dcc0de'], satin: ['#0e1c30', '#163c50', '#1f646c', '#309084', '#5cba98', '#9cdcb0', '#dcf6d0'],
            knit: ['#2c0e28', '#581c3c', '#8a2f4c', '#b84c58', '#dc7868', '#f4ac88', '#ffdcb4'], scarf: ['#38180c', '#703410', '#a45a18', '#d08a28', '#eeb848', '#fbdc80', '#fff6c8'],
            fur: ['#3c2230', '#7a4c40', '#ac7c50', '#d6ac6c', '#efd094', '#fbeac0', '#fffaea'], hull: ['#1c0e20', '#3a1c30', '#5e303a', '#885040', '#b0784e', '#d4a468', '#f2d498'],
            light: ['#6a2a10', '#b85c14', '#ec9420', '#ffc040', '#ffe078', '#fff4b4', '#ffffff'], brass: ['#30180c', '#64381c', '#946024', '#c49034', '#e4bc54', '#f8e08c', '#fffad0'],
            eye: ['#0a0818', '#141434', '#20285c', '#304c8c', '#4c80b8', '#8cc4e0', '#f0ffff'], paper: ['#4a3038', '#8a6c5c', '#b89c78', '#dcc49a', '#f0e0b8', '#fbf2d6', '#ffffff'],
            felt: ['#0f2028', '#1c3c3c', '#2c5c4c', '#487f58', '#74a468', '#a8c884', '#dcecb0'], thread: ['#30141c', '#6c2c34', '#a84c44', '#dc7c54', '#f8b074', '#ffd8a0', '#fff4d4']
        },
        second: {
            wool: ['#2c0e08', '#58200c', '#883814', '#b85c20', '#dc8838', '#f4b868', '#ffe4ac'], satin: ['#200c34', '#401c60', '#643488', '#8c54ac', '#b47cc8', '#d8ace0', '#f4dcf4'],
            knit: ['#0c1c3c', '#183c68', '#245f90', '#3c88b4', '#68b0cc', '#a4d4dc', '#e0f4ec'], scarf: ['#0c2820', '#14503c', '#207858', '#3ca074', '#70c494', '#acE0b4', '#e8f8d8'],
            fur: ['#28203c', '#544c70', '#80789c', '#aca8c0', '#d0d0dc', '#ecf0f0', '#ffffff'], hull: ['#101428', '#202c4c', '#344870', '#506c90', '#7894ac', '#a8c0c8', '#dcece4'],
            eye: ['#1c0410', '#400c20', '#701c30', '#a83c3c', '#dc7450', '#f8b880', '#fff4d8'], felt: ['#2c1018', '#542030', '#80384c', '#ac586c', '#d08490', '#ecb8b8', '#fce4dc']
        },
        paint(t, {p = 0, mood = 'calm', core = false}) {
            const s = (k = 0) => sin((p + k) * TAU), hurt = mood === 'hurt', act = mood === 'act', beat = hurt ? -.75 : s(), wide = .9 + .1 * beat, rise = beat * 5, C = 65, bob = round(-s(.12) * 1.2) + 9, Y = y => y + bob;
            const eaten = (x, y, r) => { for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) if (hypot(i, j) < r - .5 + grain(floor(x) + i, floor(y) + j, 6) * 1.1 && y + j > 0 && x + i > 0 && x + i < 130) t.erase(x + i, y + j); };
            for (const side of core ? [] : [-1, 1]) {
                /* A place on a wing: a from the shoulder outward, b down. It goes up and in when she beats them, and she always leans into a turn. */
                const reach = side < 0 ? .84 : .77, W = (a, b) => [C + side * a * wide * reach, Y((b - 42) * .92 + 44 - a * a / 4200 * rise * 2.4 + side * a * .13)], left = side < 0;
                /* Her trains: two long scarves. */
                const run = k => { const [x, y] = W(38 + k * 4 + sin(k * 5.4 + (p + .1 * side) * TAU) * 6.5 * k, 60 + k * 42); return [x, y]; }, half = k => 8.5 * (1 - k) ** 1.5 + 1.7 + sin(k * PI) * .8, tail = [];
                for (let k = 0; k <= 8; k++) { const [x, y] = run(k / 8); tail.push([x - half(k / 8), y]); } for (let k = 8; k >= 0; k--) { const [x, y] = run(k / 8); tail.push([x + half(k / 8), y + 1]); }
                t.add(tail, left ? 'scarf' : 'thread', {r: 2.4, swell: .7, drop: 1, straight: true, of: (x, y) => floor(y - bob + (x - C) * side * .5) % 8 < 2 ? 'fur' : left ? 'scarf' : 'thread', tone: (x, y) => sin(y / 5 + p * TAU) * .12 + ((x + y) % 3 < 1 ? -.05 : 0)});
                { const [x, y] = run(1); t.add([[x - 2.6, y], [x, y - 2], [x + 2.6, y], [x + 2.2, y + 3], [x, y + 4], [x - 2.2, y + 3]], 'brass', {r: 2.5, swell: 1.2, drop: 0}); } // a bell at the end
                /* The lower wing was a sweater. Its rows run round it, with a border of small stars. */
                t.add([W(6, 46), W(22, 50), W(40, 50), W(54, 55), W(59, 64), W(52, 74), W(39, 77), W(26, 74), W(14, 65)], 'knit', {r: 8, swell: .8, drop: 2, folds: [[[W(8, 48), W(26, 55), W(52, 60)], 2.4, 1.7], [[W(8, 50), W(24, 61), W(44, 72)], 2.2, 1.6], [[W(8, 52), W(18, 62), W(28, 72)], 1.8, 1.4]],
                    of: (x, y, d) => { const u = abs(x - C) / wide, r = floor(hypot(u, (y - bob - 44) * 1.2)), k = floor(abs(x - C) + (y - bob)); return d < 2.6 ? 'scarf' : r > 24 && r < 27 ? 'satin' : r > 31 && r < 38 && abs(r - 34) + abs(k % 8 - 4) < 3.5 ? 'fur' : r > 41 && r < 44 ? 'satin' : 'knit'; }, tone: (x, y) => ((x + (y & 1)) % 2 ? .05 : -.05) + ((y + abs(x - C)) % 3 < 1 ? -.07 : 0)});
                /* The upper wing: a good winter coat, herringbone, with its satin showing where it is turned over. */
                const edge = [W(4, 36), W(14, 27), W(30, 16), W(47, 6), W(61, 2), W(67, 8), W(66, 19), W(62, 30), W(60, 42), W(52, 52), W(40, 55), W(27, 54), W(14, 52), W(5, 48)];
                t.add(edge, 'wool', {r: 9, swell: .9, drop: 3, folds: [[[W(8, 38), W(30, 25), W(62, 7)], 3, 2], [[W(8, 40), W(32, 34), W(63, 22)], 2.6, 1.8], [[W(9, 43), W(32, 43), W(58, 42)], 2.6, 1.8], [[W(10, 46), W(24, 50), W(42, 53)], 1.8, 1.5], [[W(20, 24), W(42, 11), W(60, 4)], -1.6, 1.2]],
                    of: (x, y, d) => { const u = abs(x - C) / wide, v = y - bob; return u > (left ? 47 : 43) + sin(v / 5) * 2 && d < 7 ? 'satin' : 'wool'; },
                    tone: (x, y, d) => { const u = floor(abs(x - C) / wide), v = floor(y - bob), stripe = floor(u / 4) & 1; return (stripe ? (u + v) % 4 < 2 : (v - u + 400) % 4 < 2) ? .055 : -.055; }});
                { // its lapel lies along the front edge, with three buttonholes
                    t.add([W(6, 37), W(17, 27), W(33, 17), W(42, 13), W(38, 23), W(42, 25), W(28, 33), W(12, 42)], 'satin', {r: 3.5, swell: 1, drop: 2, folds: [[[W(33, 18), W(35, 23), W(41, 25)], 1.4, .9]], tone: (x, y) => (x + y * 2) % 7 < 1 ? .1 : 0});
                    for (const [a, b] of [[17, 32], [24, 28.5], [31, 24.5]]) { const [x, y] = W(a, b); t.box(x - 1, y, 3, 1, 'wool', 0); }
                }
                const button = (a, b, r) => {
                    const [x, y] = W(a, b), ring = r => Array.from({length: 10}, (_, k) => [x + cos(k / 10 * TAU) * r, y + sin(k / 10 * TAU) * r]);
                    t.add(ring(r), 'brass', {r: 2.4, swell: 1.2, drop: 2}); if (r < 5) { t.dot(x, y, 'thread', 2); t.dot(x + 1, y - 1, 'thread', 2); t.dot(x - 1, y + 1, 'thread', 2); return; }
                    t.add(ring(r * .6), 'brass', {r: 2, swell: -.8, drop: 0, base: -.06, line: false}); for (const [i, j] of [[-2, -2], [1, -2], [-2, 1], [1, 1]]) t.box(x + i, y + j, 1.5, 1.5, 'eye', 0); t.line([[x - 2, y - 2], [x + 2, y + 2]], 'thread', 3, {bent: false}); t.line([[x + 1, y - 2], [x - 2, y + 1]], 'thread', 2, {bent: false});
                };
                if (left) { // a button as big as a saucer, and a pocket with a flower in it
                    button(51, 24, 6.6);
                    const [x, y] = W(34, 38); t.line([[x, y + 3], [x + 1, y - 2], [x - 1, y - 6]], 'felt', 3); for (const [i, j] of [[0, -9], [-3, -7], [2, -7], [-2, -4], [2, -4]]) { t.box(x + i - 1, y + j, 2, 2, 'thread', 4); t.dot(x + i - 1, y + j, 'thread', 5); } t.box(x - 1, y - 6, 2, 2, 'light', 3); t.dot(x + 2, y - 1, 'felt', 5); t.dot(x + 3, y - 2, 'felt', 4);
                    t.add([W(22, 41), W(45, 38), W(46, 44), W(34, 48), W(23, 45)], 'wool', {r: 2, base: .1, drop: 2, straight: true, tone: (x, y, d) => d > 1 && d < 2.2 ? -.1 : 0}); t.dot(...W(34, 44), 'brass', 5); t.dot(...W(34, 45), 'brass', 2);
                } else { // four small ones, a patch of something else, and the label of who it belonged to
                    for (const [a, b] of [[52, 14], [55, 23], [55, 32], [52, 41]]) button(a, b, 2.8);
                    t.add([W(26, 36), W(39, 33), W(42, 45), W(29, 48)], 'felt', {r: 2, straight: true, drop: 1, tone: (x, y) => (floor(x / 3) + floor(y / 3)) % 2 ? .07 : -.06}); for (let k = 0; k < 14; k++) { const q = [[26, 36], [39, 33], [42, 45], [29, 48], [26, 36]], e = k / 14 * 4, i = floor(e), f = e - i; t.dot(...W(q[i][0] + (q[i + 1][0] - q[i][0]) * f, q[i][1] + (q[i + 1][1] - q[i][1]) * f), 'thread', 4); }
                    const [x, y] = W(14, 47); t.box(x - 1, y, 9, 4, 'paper', 4); t.box(x, y + 1, 6, 1, 'thread', 2); t.box(x + 1, y + 3, 4, 1, 'paper', 1);
                }
                for (const [a, b, r] of left ? [[62, 11, 3], [57, 42, 2.8], [18, 47, 1.8], [44, 62, 2.4]] : [[60, 8, 2.4], [63, 27, 2.8], [46, 50, 2], [34, 66, 2.6]]) eaten(...W(a, b), r); // she has kept nothing for later
            }
            /* The hull: ring behind ring, lit from inside, and it swings behind her. */
            const swing = s(-.18) * 2.4 - 5, along = k => C + swing * k * k;
            for (let k = core ? 1 : 6; k >= 0; k--) { const e = k / 6, y = Y(50 + k * 5.6), r = 9.4 - e * e * 5.6, x = along(e); t.add([[x - r, y - 2.6], [x - r * .5, y - 4.4], [x + r * .5, y - 4.4], [x + r, y - 2.6], [x + r * .92, y + 2.6], [x + r * .45, y + 4.6], [x - r * .45, y + 4.6], [x - r * .92, y + 2.6]], k % 2 ? 'fur' : 'hull', {r: 5, drop: 1, fuzz: k % 2 ? .3 : 0, base: k % 2 ? 0 : .03}); if (k % 2 === 0 && k < 6) for (const i of [-1, 0, 1]) { t.box(x + i * r * .55 - 1, y - 1, 3, 3, 'hull', 0); t.box(x + i * r * .55 - .5, y - .5, 2, 2, 'light', (k + i + 9) % 5 ? 4 : 1); } }
            if (!core) t.add([[along(1) - 3, Y(85)], [along(1) + 3, Y(85)], [along(1.1) + 1.5, Y(91)], [along(1.12), Y(94)], [along(1.1) - 1.5, Y(91)]], 'fur', {r: 3, fuzz: .4});
            /* Her stole. */
            t.add([[C - 15, Y(44)], [C - 14, Y(36)], [C - 7, Y(31)], [C, Y(33)], [C + 7, Y(31)], [C + 14, Y(36)], [C + 15, Y(44)], [C + 10, Y(53)], [C + 3, Y(57)], [C - 3, Y(57)], [C - 10, Y(53)]], 'fur', {r: 8, swell: 1, fuzz: .5, drop: 3, folds: [[[[C - 13, Y(41)], [C - 6, Y(50)], [C, Y(56)]], 1.8, 1.3], [[[C + 13, Y(41)], [C + 6, Y(50)], [C, Y(56)]], 1.8, 1.3]], tone: (x, y) => (grain(x, floor(y / 2), 8) - .5) * .26});
            /* Two feathers for antennae. */
            for (const side of core ? [] : [-1, 1]) {
                const q = curve([[C + side * 4, Y(27)], [C + side * 8, Y(18)], [C + side * (15 + s(.3)), Y(10)], [C + side * (24 + s(.3) * 2), Y(5 + s(.35))], [C + side * (31 + s(.3) * 2), Y(7 + s(.4))]], false, 5);
                q.forEach(([x, y], k) => { const n = k / q.length, long = round(6.5 * sin(min(1, n * .95 + .08) * PI)); if (k % 2) for (let i = 1; i <= long; i++) { t.dot(x + side * i * .3, y - i, 'scarf', i > long - 2 ? 5 : 3); t.dot(x + side * i * .75, y + i * .9, 'scarf', i > long - 2 ? 4 : 2); } }); t.line(q, 'scarf', 1, {bent: false});
            }
            /* The head, a little to one side; she has heard about you. */
            const tilt = hurt ? 2 : s(.4) * .6, H = (x, y) => [C + tilt + x - y * .05 * tilt, Y(36 + y)];
            t.add([H(-8, -6), H(-4, -10), H(4, -10), H(8, -6), H(8, 2), H(4, 8), H(0, 10), H(-4, 8), H(-8, 2)], 'fur', {r: 7, swell: 1, fuzz: .15, drop: 3, base: .02});
            for (const side of [-1, 1]) { const x = side * 4.6; t.add([H(x - 3, -3.5), H(x + side * 1.5, -6), H(x + 3.2, -3), H(x + 2.4, 2), H(x, 4), H(x - 2.6, 1.5)], 'eye', {r: 4, swell: 1.2, drop: 0, base: .06, tone: (a, b) => (a + b) % 2 ? .05 : -.05}); const [a, b] = H(x, 0); t.dot(a - 1, b - 2, 'eye', 5); t.dot(a, b - 2, 'eye', 5); t.box(a - 3, b - (hurt || p > .93 ? 0 : 4), 6, hurt || p > .93 ? 2 : 1, 'fur', 1); t.dot(a + side * 4, b - 5, 'hull', 1); t.dot(a + side * 5, b - 6, 'hull', 1); }
            { const [x, y] = H(0, 6); t.box(x - 1, y - 1, 2, 2, 'hull', 3); t.dot(x - 1, y + 1, 'hull', 1); t.dot(x, y + 1, 'hull', 1); } // she eats in private
            /* A little hat with a pin, and a brooch at the throat. */
            t.add([H(-7, -10), H(-3, -14), H(4, -14.5), H(8, -11), H(4, -9), H(-3, -8.6)], 'knit', {r: 3, drop: 2}); t.add([H(1, -13), H(7, -19), H(11, -18), H(8, -13), H(3, -11)], 'satin', {r: 2, drop: 1, folds: [[[H(2, -12), H(6, -15), H(10, -18)], 1.2, .8]]}); t.dot(...H(1, -12), 'light', 5);
            /* The lamp she carries, small and warm. */
            const glow = act ? 5 : 4, [lx, ly] = [C - 4, Y(49)];
            t.box(lx + 2, ly - 1, 5, 1, 'brass', 4); t.box(lx + 1, ly, 7, 2, 'brass', 3); t.box(lx + 1, ly, 7, 1, 'brass', 5); t.box(lx + 1, ly + 2, 7, 6, 'light', glow - 1); t.box(lx + 3, ly + 3, 3, 4, 'light', 5); t.box(lx + 1, ly + 2, 1, 6, 'brass', 2); t.box(lx + 7, ly + 2, 1, 6, 'brass', 1); t.box(lx, ly + 8, 9, 2, 'brass', 2); t.box(lx, ly + 8, 9, 1, 'brass', 4);
            for (const side of [-1, 1]) t.line([[C + side * 10, Y(47)], [C + side * 8, Y(52)], [C + side * 4, Y(50)]], 'hull', 3, {thick: 2});
        }
    };

    /* ========== The Receptionist: she and the counter have been one piece of furniture for years ========== */

    const DESK = {
        w: 128, h: 108, foot: [62, 104], shoulder: [17, 60],
        names: ['wood', 'marble', 'brass', 'hair', 'skin', 'knit', 'lace', 'glass', 'lens', 'phone', 'paper', 'leaf', 'rose', 'lamp', 'ink'],
        ramps: {
            wood: ['#1e0c18', '#401820', '#682a28', '#924630', '#b8683c', '#da9454', '#f6c480'], marble: ['#22303c', '#486070', '#708c94', '#9cb4b0', '#c4d4c8', '#e6ecdc', '#ffffff'],
            brass: ['#30180c', '#64381c', '#946024', '#c49034', '#e4bc54', '#f8e08c', '#fffad0'], hair: ['#201038', '#40205c', '#683880', '#9058a0', '#b880bc', '#dcacd0', '#f8d8e4'],
            skin: ['#401828', '#84404c', '#b46858', '#dc9474', '#f4bc94', '#ffdcb8', '#fff2dc'], knit: ['#0c2030', '#143c4c', '#1c5c64', '#2c8078', '#50a48c', '#88c8a4', '#c8e8c4'],
            lace: ['#4c3c58', '#8c7c98', '#b8a8b8', '#dcd0d0', '#f0e8e0', '#fcf8ec', '#ffffff'], glass: ['#280818', '#58102c', '#901c3c', '#cc3850', '#ec6c68', '#fca890', '#ffe0c8'],
            lens: ['#1c2c44', '#3c5c78', '#6c94a8', '#a0c4c8', '#cce4dc', '#eefaf0', '#ffffff'], phone: ['#30081c', '#641428', '#a02430', '#d84438', '#f47450', '#ffac78', '#ffe4bc'],
            paper: ['#4a3038', '#8a6c5c', '#b89c78', '#dcc49a', '#f0e0b8', '#fbf2d6', '#ffffff'], leaf: ['#0f2420', '#1c4430', '#2c683c', '#4a9048', '#7cb858', '#b4dc78', '#e4f4b0'],
            rose: ['#401028', '#7c2044', '#b43c5c', '#e06878', '#f89c98', '#ffc8b8', '#fff0e0'], lamp: ['#0c281c', '#14482c', '#20703c', '#34a050', '#6ccc68', '#b8ec90', '#f0ffd0'], ink: ['#100818', '#1c1028', '#342040', '#54385c', '#7c5c80', '#a88ca4', '#dcc8d0']
        },
        second: {
            wood: ['#0c1430', '#182858', '#284480', '#40689c', '#6490b4', '#98bcd0', '#d4ecec'], brass: ['#281c34', '#50406c', '#7c6c98', '#a89cc0', '#d0c8dc', '#ecE8f0', '#ffffff'],
            hair: ['#381008', '#702010', '#a83c18', '#d86424', '#f49040', '#ffc070', '#ffe8b8'], knit: ['#2c0c28', '#581848', '#8c2c68', '#bc4c84', '#dc7ca0', '#f4b0c0', '#ffe0e0'],
            glass: ['#082420', '#0c4838', '#147454', '#2ca074', '#64c898', '#a8e8bc', '#e4fce4'], phone: ['#1c0c3c', '#381c74', '#5c34a8', '#8458d0', '#ac88e8', '#d4bcf8', '#f4ecff'],
            rose: ['#30200c', '#64440c', '#a07414', '#d8a828', '#f4d054', '#fcec98', '#fffce0'], lamp: ['#38180c', '#74300c', '#b45414', '#ec8428', '#ffb454', '#ffdc90', '#fff8d8'], marble: ['#301c28', '#604454', '#8c6c78', '#b8989c', '#dcc4bc', '#f4e4d4', '#ffffff']
        },
        paint(t, {p = 0, mood = 'calm'}) {
            const s = (k = 0) => sin((p + k) * TAU), hurt = mood === 'hurt', act = mood === 'act', bob = round(s() * .8) + (hurt ? 3 : 0), lean = act ? -3 : hurt ? 3 : 0, X = x => x + lean, Y = y => y + bob;
            /* The pigeonholes at the far end, with everybody's papers, and a fern that nobody waters. */
            t.add([[94, 36], [121, 36], [122, 70], [93, 70]], 'wood', {r: 3, straight: true, drop: 0, tone: (x, y) => (grain(x, floor(y / 5), 1) - .5) * .1});
            for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 97 + i * 8, y = 41 + j * 9; t.box(x, y, 6, 7, 'wood', 0); t.box(x, y + 7, 7, 1, 'wood', 4); const n = (i * 5 + j * 7) % 6; if (n === 1) { t.box(x + 1, y + 2, 4, 5, 'rose', 2); t.box(x + 1, y + 2, 1, 5, 'rose', 4); t.box(x + 3, y + 1, 2, 6, 'knit', 3); } else if (n !== 5) for (let k = 0; k < 2 + n % 4; k++) { t.box(x + k % 2, y + 6 - k, 5, 1, k % 2 ? 'paper' : ['paper', 'lace', 'rose', 'leaf'][(n + k) % 4], 4 - k % 2); } else { t.box(x + 2, y + 4, 3, 3, 'phone', 3); t.dot(x + 2, y + 4, 'phone', 5); } }
            t.add([[91, 33], [124, 33], [122, 38], [93, 38]], 'wood', {r: 2, straight: true, base: .08, drop: 2});
            for (let k = 0; k < 13; k++) { const a = -PI * (.04 + k / 12 * .92), long = 13 + grain(k, 4) * 8, sway = s(k * .07) * 1.2; for (let i = 2; i < long; i++) { const e = i / long, x = 107 + cos(a) * i * .95 + sway * e, y = 27 + sin(a) * i * .9 + e * e * 9; t.dot(x, y, 'leaf', 2 + (k % 3)); if (i % 2) { t.dot(x + 1, y + 1, 'leaf', 1 + k % 3); t.dot(x - 1, y + 1, 'leaf', 1 + (k + 1) % 3); } } }
            t.add([[101, 26], [114, 26], [112, 34], [103, 34]], 'marble', {r: 3, drop: 1, of: (x, y) => y > 28 && y < 31 ? 'rose' : 'marble'});

            /* Her cardigan, over her shoulders for the draft. */
            t.add([[X(52), Y(48)], [X(66), Y(48)], [78, Y(54)], [86, Y(62)], [89, 76], [28, 76], [31, Y(62)], [39, Y(54)]], 'knit', {r: 9, drop: 0, folds: [[[[44, Y(56)], [41, 66], [40, 76]], 2.4, 1.6], [[[74, Y(56)], [77, 66], [78, 76]], 2.4, 1.6], [[[50, Y(60)], [48, 68], [49, 76]], 1.6, 1.3]], tone: (x, y) => (x % 3 === 0 ? -.09 : 0) + (y % 2 ? .02 : -.02)});
            t.add([[X(53), Y(50)], [X(65), Y(50)], [69, 76], [51, 76]], 'lace', {r: 4, drop: 0, straight: true, tone: (x, y) => (x + y) % 4 === 0 && (x - y + 80) % 4 === 0 ? -.2 : 0}); for (const y of [64, 69]) t.box(59, y, 2, 2, 'brass', 4);
            t.add([[X(54), Y(44)], [X(65), Y(43)], [X(66), Y(54)], [X(60), Y(57)], [X(53), Y(54)]], 'skin', {r: 4, drop: 2, base: -.12});
            for (let k = 0; k < 9; k++) { const a = PI * (.08 + k / 8 * .84); t.add(square(X(59.5) + cos(a) * 8.6 - 1.4, Y(51) + sin(a) * 6.4 - 1.4, 2.8, 2.8), 'lace', {r: 1.6, swell: 1.4, drop: 1, base: .06}); } // pearls, each a gift from the management

            /* One moment, please. */
            const up = act ? 5 : hurt ? 8 : round(s(.2) * .8);
            t.add([[79, Y(56)], [88, 60], [94, 70], [90, 77], [80, 77], [76, 66]], 'knit', {r: 6, tone: x => x % 3 === 0 ? -.09 : 0}); t.add([[82, 76], [80, 64 + up], [82, 50 + up], [90, 49 + up], [93, 62 + up], [93, 76]], 'knit', {r: 5.5, folds: [[[[81, 66 + up], [86, 68 + up], [92, 64 + up]], 1.8, 1.3], [[[82, 59 + up], [87, 61 + up], [92, 57 + up]], 1.4, 1.1]], tone: x => x % 3 === 0 ? -.09 : 0});
            t.add([[80, 53 + up], [81, 48 + up], [91, 47 + up], [92, 52 + up], [86, 54 + up]], 'lace', {r: 2.4, drop: 1, tone: x => x % 2 ? -.08 : 0});
            t.add([[83, 49 + up], [80, 43 + up], [81, 36 + up], [86, 34 + up], [91, 36 + up], [92, 43 + up], [90, 49 + up]], 'skin', {r: 5, drop: 1}); for (const [x, y] of [[84.4, 38], [87.4, 38], [90, 39]]) t.add([[x - 1.6, y + up], [x, y - 1.4 + up], [x + 1.6, y + up], [x + 1.4, y + 5 + up], [x - 1.4, y + 5 + up]], 'skin', {r: 1.8, drop: 1, base: .03});
            t.add([[79.4, 37 + up], [79, 28 + up], [80, 22 + up], [82, 21 + up], [83.6, 23 + up], [83.6, 30 + up], [84, 38 + up]], 'skin', {r: 2.4, drop: 1, base: .05}); t.box(80, 22 + up, 3, 3, 'rose', 3); t.dot(80, 22 + up, 'rose', 5); t.line([[79, 41 + up], [83, 43 + up], [87, 42 + up]], 'skin', 1);
            t.box(80, 33 + up, 4, 2, 'brass', 4); t.dot(81, 32 + up, 'lens', 5);

            /* A beehive with a filing system. Pencils go in, nothing comes out. */
            t.add([[X(47), Y(38)], [X(41), Y(28)], [X(42), Y(15)], [X(49), Y(6)], [X(60), Y(3)], [X(71), Y(8)], [X(76), Y(19)], [X(75), Y(32)], [X(69), Y(42)], [X(58), Y(36)]], 'hair', {r: 12, swell: 1.1, drop: 2, folds: [[[[X(43), Y(27)], [X(54), Y(19)], [X(74), Y(24)]], 3.6, 1.8], [[[X(43), Y(18)], [X(55), Y(12)], [X(74), Y(16)]], 3.4, 1.7], [[[X(48), Y(10)], [X(58), Y(6)], [X(69), Y(9)]], 2.8, 1.5], [[[X(45), Y(34)], [X(56), Y(26)], [X(74), Y(32)]], 3, 1.7]], tone: (x, y) => sin((x - lean) * .8 + (y - bob) * 2.1 + sin((x - lean) * .16) * 5) * .07});
            const pencil = (x, y, u, v, name) => { t.line([[X(x), Y(y)], [X(x + u), Y(y + v)]], name, 3, {thick: 2, bent: false}); t.line([[X(x), Y(y)], [X(x + u), Y(y + v)]], name, 5, {bent: false}); const e = hypot(u, v); t.box(X(x + u) - (u < 0 ? 1 : 0), Y(y + v) - 1, 2, 2, 'rose', 4); t.dot(X(x + u - u / e * 2), Y(y + v - v / e * 2), 'brass', 5); t.dot(X(x), Y(y) - 1, 'hair', 0); t.dot(X(x), Y(y) + 2, 'hair', 0); };
            pencil(70, 11, 9, -7, 'brass'); pencil(72, 18, 11, -3, 'lamp'); pencil(48, 9, -8, -6, 'phone');
            t.stamp(['.....p', '...ppP', 'ppppPP', '.PPPP.', '..PP..', '..P...'], X(56), Y(1), {p: ['paper', 5], P: ['paper', 3]}); // a paper airplane that landed

            /* Her face, long and patient, with the chin up. */
            t.add([[X(50), Y(23)], [X(47), Y(29)], [X(46.6), Y(37)], [X(50), Y(44)], [X(55), Y(49.4)], [X(59), Y(49)], [X(65), Y(43)], [X(69), Y(35)], [X(69), Y(27)], [X(65), Y(21)], [X(57), Y(20)]], 'skin', {r: 9, swell: .85, drop: 3, base: .03, folds: [[[[X(64), Y(33)], [X(63), Y(39)], [X(58), Y(45)]], 1.5, 1.4]], tone: (x, y) => y < Y(25) ? -.14 : 0});
            t.add([[X(69), Y(31)], [X(73), Y(31)], [X(73), Y(38)], [X(69), Y(39)]], 'skin', {r: 2.5, drop: 1}); t.add([[X(70), Y(39)], [X(74), Y(40)], [X(74.6), Y(46 + s(.3) * .5)], [X(71), Y(48 + s(.3) * .5)], [X(68.6), Y(44)]], 'rose', {r: 3, swell: 1.3, drop: 2});
            t.add([[X(49), Y(24)], [X(54), Y(18)], [X(63), Y(17)], [X(71), Y(23)], [X(72), Y(32)], [X(68), Y(29)], [X(63), Y(24)], [X(55), Y(23.6)]], 'hair', {r: 4, drop: 2, folds: [[[[X(51), Y(23)], [X(60), Y(20)], [X(70), Y(27)]], 1.8, 1.1]]});
            t.add([[X(51), Y(30)], [X(48), Y(34)], [X(44.4), Y(38)], [X(45), Y(40)], [X(49), Y(40.4)], [X(53), Y(38.6)], [X(53), Y(33)]], 'skin', {r: 3.4, swell: 1.2, drop: 2, base: .06}); // the nose
            t.line([[X(50), Y(43.5)], [X(52), Y(43)], [X(54), Y(43.6)], [X(57), Y(43)]], 'rose', 2, {bent: false}); t.box(X(51), Y(42), 3, 1, 'rose', 3); t.box(X(51), Y(44), 4, 1, 'rose', 4); t.dot(X(58), Y(42), 'skin', 1); t.box(X(61), Y(39), 4, 2, 'rose', 4); // lips closed, thank you
            /* Cat-eye frames, and the look over them. */
            const lens = (x, w) => { t.box(X(x), Y(29), w, 5, 'lens', 4); t.box(X(x), Y(29), w, 2, 'hair', 3); t.box(X(x), Y(30), w, 1, 'ink', 0); if (!hurt && p < .92) { t.box(X(x + (act ? 0 : 1)), Y(31), 2, 2, 'ink', 1); t.dot(X(x + (act ? 0 : 1)), Y(31), 'lens', 5); } else t.box(X(x), Y(31), w, 2, 'hair', 3); t.dot(X(x + w - 1), Y(33), 'lens', 5); t.box(X(x), Y(28), w + 1, 1, 'glass', 4); t.box(X(x) - 1, Y(28), 1, 6, 'glass', 3); t.box(X(x + w), Y(28), 1, 6, 'glass', 2); t.box(X(x), Y(34), w, 1, 'glass', 2); };
            lens(47, 5); lens(56, 8); t.box(X(53), Y(30), 2, 1, 'glass', 4); t.box(X(64), Y(27), 4, 2, 'glass', 4); t.box(X(66), Y(26), 3, 1, 'glass', 5); t.box(X(45), Y(27), 2, 1, 'glass', 4); t.dot(X(67), Y(27), 'lens', 5);
            for (const [i, [x, y]] of curve([[X(69), Y(29)], [X(74), Y(38)], [X(76), Y(48)], [70, Y(56)], [64, Y(55)]], false, 6).entries()) t.dot(x, y, 'brass', i % 2 ? 5 : 2);

            /* The counter: marble on mahogany, on brass paws. */
            for (const x of [12, 108]) t.add([[x, 96], [x + 8, 96], [x + 10, 103], [x + 7, 106], [x - 1, 106], [x - 3, 103]], 'brass', {r: 3, drop: 0, folds: [[[[x + 1, 101], [x + 1, 106]], 1.4, .8], [[[x + 5, 101], [x + 5, 106]], 1.4, .8]]});
            t.add([[6, 74], [122, 74], [119, 98], [9, 98]], 'wood', {r: 5, straight: true, drop: 0, tone: (x, y) => (grain(floor(x / 3), floor(y / 9), 2) - .5) * .06 + sin(x * .7 + sin(y * .5) * 1.6) * .04 - (y - 74) * .004});
            for (const [n, x] of [[0, 13], [1, 40], [2, 67], [3, 94]]) {
                t.add([[x, 80], [x + 3, 78], [x + 18, 78], [x + 21, 80], [x + 21, 92], [x + 18, 94], [x + 3, 94], [x, 92]], 'wood', {r: 2, swell: -1.2, straight: true, drop: 0, base: -.02}); t.add([[x + 3, 86], [x + 10.5, 80.6], [x + 18, 86], [x + 10.5, 91.6]], 'wood', {r: 3, straight: true, base: .06, drop: 1});
                for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; t.dot(x + 10.5 + cos(a) * 2.4, 86 + sin(a) * 2, 'brass', k > 2 && k < 5 ? 5 : 3); } t.dot(x + 10.5, 86, 'brass', 5);
            }
            t.box(8, 96, 112, 1, 'brass', 4); t.box(8, 97, 112, 1, 'brass', 1);
            t.add([[2, 70], [126, 70], [126, 75], [2, 75]], 'marble', {r: 2, straight: true, drop: 3, tone: (x, y) => abs(sin(x * .23 + y * .6) + sin(x * .09)) < .16 ? -.24 : 0}); t.box(3, 70, 122, 1, 'marble', 5);

            /* What stands on it. The telephone has no receiver: that one is out looking for you. */
            t.add([[34, 74], [32, 66], [22, Y(63)], [28, Y(57)], [38, Y(60)], [44, 68], [42, 74]], 'knit', {r: 5, drop: 2, tone: x => x % 3 === 0 ? -.09 : 0}); t.add([[33, 73], [25, 72], [24, 68], [31, 66], [37, 68], [37, 73]], 'skin', {r: 3, drop: 2, base: .03}); for (const y of [69, 71]) t.line([[25, y], [29, y]], 'skin', 1); t.box(24, 70, 2, 2, 'rose', 3); t.box(36, 66, 3, 8, 'lace', 4); t.box(38, 66, 1, 8, 'lace', 2);
            t.add([[7, 73], [9, 65], [12, 61], [21, 61], [24, 65], [26, 73]], 'phone', {r: 4, swell: 1.1, drop: 2}); t.box(9, 59, 3, 3, 'brass', 4); t.box(20, 59, 3, 3, 'brass', 3); t.box(11, 60, 10, 1, 'brass', 2); for (let j = -4; j < 5; j++) for (let i = -4; i < 5; i++) { const e = hypot(i, j); if (e < 4.4) t.dot(16 + i, 68 + j, e > 2 ? 'lace' : 'brass', e > 3.6 ? 2 : e > 2 ? 4 : 3); } for (let k = 0; k < 7; k++) { const a = k / 9 * TAU + 1.9 + (act ? p * 6 : 0); t.dot(16 + cos(a) * 3, 68 + sin(a) * 3, 'ink', 1); }
            t.add([[42, 73], [43, 71], [54, 71], [55, 73]], 'brass', {r: 2, drop: 1}); t.add([[44, 72], [45, 67], [49, 65.4], [53, 67], [54, 72]], 'brass', {r: 4, swell: 1.2, drop: 1, base: .05}); t.box(48, 63, 3, 2, 'brass', 3); // for service, ring
            for (let k = 0; k < 6; k++) { t.box(63 - k % 2, 72 - k, 14, 1, k === 3 ? 'rose' : 'paper', k % 2 ? 2 : 5); } t.line([[66, 65], [74, 63]], 'phone', 3, {thick: 2, bent: false});
            /* Numbers, numbers. They run over the edge. */
            const paper = curve([[60, 70], [58, 74], [58.5 + s(.1), 80], [55 + s(.2) * 1.6, 87], [58 + s(.3) * 2, 95], [55 + s(.4) * 2.4, 102]], false, 5); paper.forEach(([x, y], k) => { if (!k) return; t.box(x, y, 7, 2, 'paper', 4); t.box(x + 5, y, 2, 2, 'paper', 3); if (k % 5 === 0) t.box(x, y, 7, 1, 'paper', 1); if (k % 5 === 2) t.box(x + 2, y, 3, 2, 'ink', 1); });
            /* A lamp with a green shade, and a stamp for no. */
            t.box(100, 58, 2, 13, 'brass', 4); t.box(102, 58, 1, 13, 'brass', 1); t.add([[96, 72], [98, 70], [105, 70], [107, 72]], 'brass', {r: 2, drop: 1}); t.add([[89, 60], [93, 54], [109, 54], [113, 60], [110, 62], [92, 62]], 'lamp', {r: 4, swell: 1.2, drop: 3, base: .1}); t.box(93, 62, 17, 1, 'lamp', 5); t.dot(101, 53, 'brass', 5);
        }
    };

    const ALL = {mothership: MOTHERSHIP, desk: DESK};
    /* Wrapped in foil from hat to hem: every material turns to gold foil, and where it tears the old colors come through. */
    const FOIL = ['#3a1d10', '#7a4214', '#a8651a', '#d08c26', '#eeb93e', '#ffdf73', '#fffbe2']; // as everywhere in the game
    /* One moment of one of them, in the usual or the second set of colors. torn: 0 (whole) to 1, or nothing for no foil at all. */
    function render(name, moment = {}, {worn = false, torn = -1} = {}) {
        const one = ALL[name], from = ALL[one.like] || one, ramps = worn ? {...from.ramps, ...from.second} : from.ramps, table = clay.table(one.w, one.h, one.names); one.paint(table, moment);
        if (torn < 0) return table.bake(ramps);
        for (let y = 0; y < one.h; y++) for (let x = 0; x < one.w; x++) { const a = (x + y * .6) / 7, b = (y - x * .5) / 6, i = floor(a), j = floor(b); table.shade(x, y, (grain(i, j, 3) - .5) * .3 + (a - i + (b - j) < 1 ? .1 : -.06) + .08); }
        const gold = table.bake(ramps, {foil: FOIL}); if (!torn) return gold;
        const plain = table.bake(ramps), size = one.w * one.h; for (let i = 0; i < size; i++) { const x = i % one.w, y = i / one.w | 0; if (sin(x / 5.3 + y / 9) + sin(y / 4.7 - x / 11) + grain(x >> 1, y >> 1, 5) * .5 < torn * 2.6 - 1.7) gold.data.set(plain.data.subarray(i * 4, i * 4 + 4), i * 4); }
        return gold;
    }
    return {ALL, render};
});

/*
 * The last giant: the house that built the maze. It has been building all along, with whatever people left behind, and it wears its roof like a hat.
 * form 1 whole, 2 put together again from memory, 3 what is left. For js/maze-giant-art.js, modelled in js/maze-boss-clay.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) make(require('./maze-giant-art.js'), require('./maze-boss-clay.js')); else make(root.MazeGiantArt, root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (giants, clay) {
    'use strict';
    const {curve, grain} = clay, {sin, cos, PI, floor, round, hypot, min, max, abs} = Math, TAU = PI * 2;
    /* Its own walls are a maze as well: 1 is where the bricks stand out. */
    const PLAN = ['11111111111111111', '10001000001000001', '11101011101110101', '10001010001000101', '10111110111011101', '10100000100010001', '10101111101110111', '10001000001000001', '11111111111111111'];
    giants.ALL.house = {
        w: 124, h: 112, foot: [62, 108],
        names: ['brick', 'plaster', 'timber', 'roof', 'door', 'brass', 'glow', 'night', 'ivy', 'bloom', 'boot', 'glove', 'paper', 'stone', 'pipe'],
        ramps: {
            brick: ['#2a0e20', '#4e1a30', '#7c2c3c', '#a84648', '#cc6c58', '#e89c74', '#fccca0'], plaster: ['#3c2844', '#6c4c60', '#a07c7c', '#ccaa94', '#e8d0ac', '#f8e8c8', '#fffbe8'], timber: ['#1c0c18', '#381828', '#582c30', '#7c4838', '#a06c48', '#c49864', '#e8c890'],
            roof: ['#10142c', '#1c2448', '#2c3c68', '#405c88', '#5c84a4', '#88b0bc', '#c0dcd4'], door: ['#0c2428', '#143c40', '#1c5c58', '#2c8070', '#50a488', '#8ccca0', '#d0f0c4'], brass: ['#30180c', '#64381c', '#946024', '#c49034', '#e4bc54', '#f8e08c', '#fffad0'],
            glow: ['#58240c', '#a04c14', '#d88424', '#f4b440', '#fcd870', '#fff0a8', '#fffce4'], night: ['#0c0616', '#160c24', '#241638', '#38244e', '#503868', '#745a88', '#a48cb0'], ivy: ['#0f2420', '#1c4430', '#2c683c', '#4a9048', '#7cb858', '#b4dc78', '#e4f4b0'],
            bloom: ['#401028', '#7c2044', '#b43c5c', '#e06878', '#f89c98', '#ffc8b8', '#fff0e0'], boot: ['#1c0c14', '#3c1c20', '#64342c', '#8c5438', '#b47c4c', '#d8a870', '#f4d8a4'], glove: ['#4c3c58', '#8c7c98', '#b8a8b8', '#dcd0d0', '#f0e8e0', '#fcf8ec', '#ffffff'],
            paper: ['#4a3038', '#8a6c5c', '#b89c78', '#dcc49a', '#f0e0b8', '#fbf2d6', '#ffffff'], stone: ['#22303c', '#384c5c', '#587080', '#80989c', '#a8bcb4', '#d0dccc', '#f4f8e8'], pipe: ['#201c34', '#383454', '#585878', '#7c8098', '#a4acb4', '#d0d8d0', '#fcfcf0']
        },
        second: {
            brick: ['#0c1c2c', '#143848', '#1c5864', '#2c7c7c', '#509c90', '#88c4a8', '#c8e8c8'], roof: ['#300c14', '#5c1820', '#902c28', '#c04c34', '#e07c4c', '#f4b078', '#ffe0b0'], door: ['#30200c', '#64440c', '#a07414', '#d8a828', '#f4d054', '#fcec98', '#fffce0'], brass: ['#281c34', '#50406c', '#7c6c98', '#a89cc0', '#d0c8dc', '#ece8f0', '#ffffff'],
            glow: ['#0c3034', '#14585c', '#209090', '#4cc4b4', '#94e8cc', '#d0fce0', '#f8fff4'], timber: ['#180c2c', '#301c4c', '#4c3070', '#6c4c94', '#9070b4', '#b89cd0', '#e4d0ec'], bloom: ['#30200c', '#64440c', '#a07414', '#d8a828', '#f4d054', '#fcec98', '#fffce0'], boot: ['#140c2c', '#2c1c50', '#483074', '#6c4c98', '#9474b8', '#bca4d4', '#e8d8f0']
        },
        paint(t, {p = 0, mood = 'calm', form = 1}) {
            const s = (k = 0) => sin((p + k) * TAU), hurt = mood === 'hurt', act = mood === 'act', wrong = form === 2, bare = form === 3, air = round(s() * 1.1), sag = hurt ? 4 : 0, up = y => y - air + sag, bend = act ? -3 : hurt ? 3 : 0, X = (x, y) => x + bend * (96 - y) / 90, P = list => list.map(([x, y]) => [X(x, y), y > 88 ? y : up(y)]);
            const boot = (x, y, tip = 0) => { t.add([[x + 5, y - 13], [x + 18, y - 13], [x + 19, y - 4], [x + 17, y + 2], [x - 2, y + 3 - tip], [x - 6, y - 1 - tip], [x - 3, y - 5 - tip], [x + 4, y - 7]], 'boot', {r: 5, drop: 1, folds: [[[[x + 5, y - 7], [x + 11, y - 5], [x + 17, y - 8]], 1.6, 1.1], [[[x + 6, y - 10], [x + 12, y - 9], [x + 18, y - 11]], 1.1, 1]]}); t.line([[x - 5, y + 2 - tip], [x + 5, y + 3], [x + 17, y + 2]], 'boot', 0, {thick: 2}); for (const k of [0, 1, 2]) { t.dot(x + 4 + k * .6, y - 6 - k * 2, 'brass', 4); t.dot(x + 6 + k * .6, y - 6 - k * 2, 'paper', 4); } };
            /* A piece of drainpipe for an arm, in rings. */
            const arm = (points, wide = 4.4) => { const line = curve(points, false, 6), edge = side => line.map(([x, y], i) => { const [a, b] = line[max(0, i - 1)], [c, d] = line[min(line.length - 1, i + 1)], n = hypot(c - a, d - b) || 1; return [x - (d - b) / n * wide * side, y + (c - a) / n * wide * side]; }); t.add([...edge(1), ...edge(-1).reverse()], 'pipe', {r: wide, straight: true, drop: 3, swell: 1.1}); for (let i = 5; i < line.length - 2; i += 6) { const [a, b] = edge(1)[i], [c, d] = edge(-1)[i]; t.line([[a, b], [c, d]], 'pipe', 1, {bent: false}); const [e, f] = edge(1)[i + 1], [g, h] = edge(-1)[i + 1]; t.line([[e, f], [g, h]], 'pipe', 4, {bent: false}); } };
            const hand = (x, y, way = 1) => { t.add([[x - 5, y - 6], [x + 1, y - 7], [x + 6, y - 4], [x + 6, y + 3], [x + 1, y + 5], [x - 5, y + 4], [x - 7, y - 1]], 'glove', {r: 5, drop: 2, base: -.06}); for (const [k, u] of [[0, 0], [1, 1.4], [2, .4]]) t.add([[x - 7 * way, y - 3 + k * 3.6 + u], [x - 3 * way, y - 4.4 + k * 3.6 + u], [x + 2 * way, y - 3.6 + k * 3.6 + u], [x + 2.6 * way, y - 1 + k * 3.6 + u], [x - 3 * way, y - .4 + k * 3.6 + u], [x - 7.6 * way, y - .6 + k * 3.6 + u]], 'glove', {r: 2, swell: 1.2, drop: 1, base: .02}); t.add([[x + 1 * way, y - 5], [x + 4 * way, y - 9.4], [x + 7 * way, y - 8.4], [x + 6 * way, y - 3], [x + 3 * way, y - 1.6]], 'glove', {r: 2.4, drop: 1}); };
            const pane = (x, y, w, h, lit = true) => { const a = round(X(x, y)), b = round(up(y)); t.box(a - 1, b - 1, w + 2, h + 2, 'timber', 1); t.box(a - 1, b - 2, w + 2, 1, 'timber', 5); t.box(a, b, w, h, lit ? 'glow' : 'night', lit ? 3 : 1); if (lit) { t.box(a, b, w >> 1, h >> 1, 'glow', 5); t.box(a + 1, b + h - 2, w - 2, 1, 'glow', 2); } t.box(a + (w >> 1), b, 1, h, 'timber', 2); t.box(a, b + (h >> 1), w, 1, 'timber', 2); t.box(a - 2, b + h + 1, w + 4, 2, 'stone', 4); t.box(a - 2, b + h + 2, w + 4, 1, 'stone', 1); };

            /* It got up on two boots. Nobody had asked it to. */
            boot(34, 106); boot(74, 107, act ? 2 : 0);
            if (!bare) arm(P([[92, 58], [106, 58], [114, 67], [108 + s(.2), 80]])); // the far arm, behind

            /* Ground floor: heavy and a little round, as if it had eaten well. */
            const wall = P([[31, 54], [60, 50], [94, 52], [99, 66], [99, 84], [94, 97], [62, 100], [30, 97], [25, 84], [26, 66]]);
            t.add(wall, 'brick', {r: 15, swell: .8, drop: 0, tone: (x, y) => { const a = floor((x - 26 + 34) / 4.3) % 17, b = floor((y + air - 52 + 27) / 5.2) % 9, stands = PLAN[b]?.[a] === '1', row = floor(y + air) % 3 === 0; return (stands ? .1 : -.3) - (stands && (row || (floor(x) + floor((y + air) / 3) % 2 * 3) % 6 === 0) ? .07 : 0); }, folds: [[[[28, 72], [32, 84], [30, 95]], 2, 2], [[[95, 60], [91, 74], [95, 90]], 2, 2]]});
            for (const [x, y] of [[29, 92], [35, 95], [86, 95], [92, 92], [28, 87], [95, 87]]) t.add([[x - 3, y - 2], [x + 3, y - 2.4], [x + 3.6, y + 2], [x - 3, y + 2.4]], 'stone', {r: 2, drop: 1});
            /* The front door. Behind it is a hall with a door at the end, and behind that one. */
            const D = wrong ? y => 154 - y : y => y, mid = 60, frame = [[46, 98], [46, 74], [49, 66], [55, 61], [60, 60], [66, 61], [72, 66], [75, 74], [75, 98]].map(([x, y]) => [x, D(y) + (wrong ? 0 : 0)]);
            t.add(frame, 'stone', {r: 3, drop: 2, straight: true, tone: (x, y) => floor(y) % 6 === 0 ? -.16 : 0});
            t.add(frame.map(([x, y]) => [mid + .5 + (x - mid - .5) * .8, D(97) + (y - D(98)) * .9]), act ? 'night' : 'door', {r: 2, straight: true, drop: 0, base: act ? -.3 : 0, tone: (x, y) => !act && floor(x) % 5 === 0 ? -.12 : 0});
            if (act) for (let k = 0; k < 4; k++) { const f = [.62, .42, .27, .15][k], w = round(24 * f), h = round(34 * f), x = 60 - (w >> 1), y = round(84 - h * .52); t.box(x - 1, y - 1, w + 2, h + 1, 'timber', 4 - k % 2 * 2); t.box(x, y, w, h, k === 3 ? 'glow' : 'night', k === 3 ? 5 : 2 + k % 2); if (k < 3) { t.box(x, y + h - 2, w, 2, 'bloom', 2); t.box(x, y, 2, h, 'door', 3 - (k & 1)); } }
            else {
                for (const [x, y] of [[51, 78], [62, 78], [51, 88], [62, 88]]) { const v = wrong ? 154 - y - 7 : y; t.box(x, v, 8, 7, 'door', 1); t.box(x + 1, v + 1, 7, 6, 'door', 3); t.box(x + 1, v + 1, 6, 1, 'door', 5); }
                const y = wrong ? 80 : 65; t.add([[50, y + 8], [52, y + 3], [57, y], [64, y], [69, y + 3], [71, y + 8]].map(([x, v]) => [x, wrong ? 162 - v : v]), 'glow', {r: 4, swell: .4, drop: 0}); const base = wrong ? 74 : 73, far = wrong ? 8 : -8; for (const u of [-9, -4, 0, 4, 9]) t.line([[60.5, base], [60.5 + u, base + far * (1 - abs(u) / 22)]], 'timber', 1, {bent: false});
                t.box(55, wrong ? 72 : 85, 11, 3, 'brass', 4); t.box(56, wrong ? 73 : 86, 9, 1, 'night', 0); t.dot(70, 81, 'brass', 5); t.box(69, 82, 2, 3, 'brass', 3); // letters are welcome
            }
            for (const [x, y, w] of [[43, 99, 35], [40, 102, 41]]) { t.box(x, y, w, 3, 'stone', 3); t.box(x, y, w, 1, 'stone', 5); }
            pane(32, 66, 9, 12, !hurt && !bare); { // the tradesmen's entrance: planks, a square frame, a flap for whoever is small enough, and a number that is too long
                const a = round(X(83, 80)) - 6, b = round(up(76)), h = 98 - b; t.box(a - 1, b - 2, 14, h + 2, 'stone', 1); t.box(a - 2, b - 3, 16, 3, 'stone', 4); t.box(a, b, 12, h, 'stone', 3); t.box(a + 1, b + 1, 10, h - 1, bare ? 'night' : 'timber', 2); if (!bare) { for (let k = 0; k < 3; k++) { t.box(a + 1 + k * 3 + (k > 1 ? 1 : 0), b + 1, 3, h - 1, 'timber', 3 + k % 2); t.box(a + 1 + k * 3, b + 1, 1, h - 1, 'timber', 1); } t.box(a + 1, b + 5, 10, 2, 'pipe', 2); t.box(a + 3, b + h - 8, 6, 6, 'timber', 0); t.box(a + 4, b + h - 7, 4, 4, 'glow', 2); t.dot(a + 9, b + 9, 'brass', 5); }
                t.box(a - 1, b - 10, 14, 5, 'timber', 1); t.box(a, b - 9, 12, 3, 'paper', 4); for (const x of [1, 3, 6, 8, 10]) t.box(a + x, b - 8, 1, 1, 'timber', 2);
            }

            /* Upstairs: timber and plaster. It leans out to see the street. */
            const floorUp = P([[29, 31], [56, 25], [86, 27], [98, 51], [94, 56], [60, 54], [27, 58], [22, 53]]);
            t.add(floorUp, 'plaster', {r: 8, swell: .7, drop: 5, tone: (x, y) => (grain(x >> 2, y >> 2, 3) - .5) * .09});
            const beam = (list, tone = 2) => { t.line(P(list), 'timber', tone, {thick: 3, bent: true}); t.line(P(list), 'timber', tone + 2, {thick: 1, bent: true}); };
            beam([[26, 53], [60, 50], [97, 52]]); for (const [a, b, c, d] of [[36, 32, 32, 53], [51, 29, 50, 51], [72, 27, 74, 51], [87, 29, 93, 51]]) beam([[a, b], [(a + c) / 2 - 1, (b + d) / 2], [c, d]]); beam([[50, 41], [43, 47], [33, 52]], 1); beam([[73, 40], [82, 46], [93, 51]], 1);
            pane(35, 36, 9, 11, !bare);
            if (!bare) { // the balcony, and what is left of the washing of eleven families
                const a = round(X(60, 40)), b = round(up(33)); t.box(a, b, 11, 20, 'timber', 1); t.box(a + 1, b + 1, 9, 19, 'night', 2); t.box(a + 1, b + 1, 4, 19, 'bloom', 2); t.box(a + 2, b + 1, 1, 19, 'bloom', 4); t.box(a + 7, b + 4, 2, 6, 'glow', 3);
                t.add(P([[55, 48], [91, 49], [90, 53], [57, 53]]), 'stone', {r: 2, straight: true, drop: 3}); for (let k = 0; k < 9; k++) { const x = round(X(57 + k * 4, 44)); t.box(x, round(up(42)), 1, 6, 'timber', 1); t.box(x + 1, round(up(43)), 1, 4, 'timber', 4); } t.line(P([[54, 41], [92, 42]]), 'timber', 5, {thick: 2, bent: false});
                t.line(P([[71, 34], [80, 37], [92, 33]]), 'paper', 3); for (const [x, y, w, h, ink] of [[74, 35, 5, 7, 'glove'], [81, 37, 3, 8, 'bloom'], [86, 36, 5, 5, 'door']]) t.add(P([[x, y], [x + w, y], [x + w + s(x / 9) * .8, y + h], [x + s(x / 9) * .8, y + h]]), ink, {r: 2, straight: true, drop: 1});
            } else { const a = round(X(78, 40)), b = round(up(36)); t.add([[a - 6, b + 3], [a - 1, b - 2], [a + 7, b], [a + 9, b + 6], [a + 5, b + 13], [a - 3, b + 11]], 'night', {r: 3, straight: true, drop: 0}); for (let k = 0; k < 4; k++) t.box(a - 4 + k % 2, b + 1 + k * 3, 11 - k % 2 * 2, 1, 'timber', 3); } // the plaster has gone here
            const look = act ? -2 : hurt ? 1 : round(s(.1) * 1.2); // one round window with a lamp behind it: that is how it looks out
            const eye = (x, y, r) => { x = X(x, y); y = up(y); t.add(curve([0, 1, 2, 3, 4, 5, 6, 7].map(k => [x + cos(k / 8 * TAU) * (r + 2.4), y + sin(k / 8 * TAU) * (r + 2.4)]), true, 3), 'brass', {r: 2.4, straight: true, drop: 2}); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (hypot(i, j) < r + .3) { const e = hypot(i - look, j - 1); t.dot(x + i, y + j, hurt || e > r * .95 ? 'night' : 'glow', hurt ? 2 : e < r * .35 ? 5 : e < r * .7 ? 4 : e < r * .95 ? 2 : 2); } t.line([[x, y - r], [x, y + r]], 'timber', 1, {bent: false}); t.line([[x - r, y], [x + r, y]], 'timber', 1, {bent: false}); if (hurt) t.line([[x - r, y - 2], [x, y + 1], [x + r, y - 2]], 'brass', 3, {thick: 2}); };

            /* The roof. It lifts it when somebody comes in. */
            const tip = act ? wrong ? -1 : -3 : 0, slip = wrong ? 1 : 0, low = y => y < 34 ? 34 - (34 - y) * .69 : y /* so that it fits under the sky of its hall */, roofAt = list => P(list.map(([x, y]) => [x, low(y)]).map(([x, y]) => [x + slip * 9, y + tip * (x < 60 ? 1 : .4) + slip * (x - 60) * .16]));
            if (bare) { // rafters, and the night between them
                for (const [a, b, c, d] of [[34, 30, 60, 8], [46, 28, 60, 8], [60, 26, 60, 8], [74, 26, 60, 8], [88, 28, 60, 8]]) beam([[a, low(b)], [(a + c) / 2, low((b + d) / 2 - 1)], [c, low(d)]], 2); t.add(roofAt([[68, 9], [80, 14], [94, 27], [100, 34], [84, 31], [74, 22]]), 'roof', {r: 4, drop: 3, tone: (x, y) => floor(y) % 4 === 0 ? -.16 : 0});
            } else {
                /* A chimney like a crooked feather, and what comes out of it is what people had in their pockets. */
                t.add(roofAt([[80, 20], [82, 9], [87, 2], [95, 1], [94, 6], [92, 12], [92, 24]]), 'brick', {r: 4, drop: 0, tone: (x, y) => floor(y) % 3 === 0 ? -.13 : 0}); t.add(roofAt([[84, 1], [97, 0.6], [97, 5], [85, 5]]), 'stone', {r: 2, drop: 1});
                t.add(roofAt([[13, 41], [19, 33], [30, 27], [37, 17], [44, 8], [54, 3], [64, 7], [74, 17], [88, 23], [100, 27], [107, 34], [97, 36], [80, 33], [60, 32], [40, 36], [23, 43]]), 'roof', {r: 11, drop: 4, folds: [[roofAt([[24, 36], [40, 27], [53, 7]]), 2.2, 1.6], [roofAt([[95, 31], [77, 25], [61, 10]]), 2.2, 1.6]], tone: (x, y) => { const row = floor((y + abs(x - 55) * .18) / 4), at = (floor(x) + row % 2 * 3 + 60) % 6; return ((y + abs(x - 55) * .18) / 4 - row < .3 ? -.17 : 0) + (at === 0 ? -.1 : 0) + (grain(floor((x + row % 2 * 3) / 6), row, 8) - .5) * .13; }});
                const brim = roofAt([[14, 41], [38, 35], [60, 31], [82, 32], [105, 34]]); t.line(brim, 'timber', 1, {thick: 3}); t.line(brim, 'brass', 4, {thick: 1});
            }
            if (bare) eye(60, 40, 5); else eye(54 + slip * 9, 23.5 + tip * .6, 6);

            /* Ivy, all down one side, for company. */
            if (form < 3) for (const [k, [x, y]] of curve(P([[92, 38], [97, 48], [93, 58], [98, 68], [94, 78], [97, 90]]), false, 6).entries()) { t.box(x - 1, y, 3, 2, 'ivy', 1 + k % 3); t.dot(x + (k % 2 ? 2 : -2), y + 1, 'ivy', 3 + k % 2); t.dot(x, y - 1, 'ivy', 4); if (k % 7 === 3) { t.box(x - 1, y, 2, 2, 'bloom', 4); t.dot(x - 1, y, 'bloom', 5); } }

            /* The near hand holds a trowel, and the other the next piece of wall. A coin goes into every one: that is why. */
            const hx = act ? 13 : 15, hy = up(act ? 62 : 80 + round(s(.25) * 1.4)); arm([[X(33, 56), up(57)], [20, up(act ? 52 : 56)], [10, up(act ? 56 : 66)], [hx, hy - 4]]);
            if (!bare) { t.add([[hx - 11, hy + 8], [hx - 3, hy + 7], [hx + 3, hy + 11], [hx - 5, hy + 24], [hx - 12, hy + 15]], 'pipe', {r: 3, swell: .8, drop: 2, base: .05}); t.line([[hx, hy], [hx - 3, hy + 8]], 'boot', 3, {thick: 3, bent: false}); }
            hand(hx, hy);
            if (form < 3) { const bx = 109, by = up(82) + round(s(.45)); t.add([[bx - 11, by + 2], [bx + 11, by + 1], [bx + 12, by + 15], [bx - 10, by + 16]], 'brick', {r: 3, straight: true, drop: 2, tone: (x, y) => (floor(y) % 4 === 0 || (floor(x) + (floor(y / 4) % 2) * 4) % 8 === 0) ? -.18 : 0}); t.add([[bx - 4, by + 5], [bx, by + 3.6], [bx + 4, by + 5], [bx + 5, by + 9], [bx, by + 13], [bx - 5, by + 9]], 'brass', {r: 3, drop: 1}); t.box(bx, by + 7, 1, 4, 'brass', 1); hand(bx - 3, by - 1, -1); }
            if (hurt) for (const [x, y] of [[22, 40], [104, 30], [70, 58]]) t.box(x, y, 4, 2, 'brick', 4); // something has come loose
        }
    };
});

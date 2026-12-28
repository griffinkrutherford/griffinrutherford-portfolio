/*
 * The bosses of aMAZEment that have been drawn anew: a little larger than a block of the maze, and no more. One function each, (table, moment) => pixels,
 * on the modelling table of js/maze-boss-clay.js. moment: {p: where in a step, 0 to 1, mood: 'calm' | 'act' | 'hurt'}. foot: the pixel that stands in the middle of its tile.
 * Every pixel is one pixel of the game; nothing is ever enlarged or shrunk. ramps: seven colors to a material, the outline first; `second` is worn on the highest difficulty.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-boss-clay.js')); else root.MazeBossArt = make(root.MazeClay);
})(typeof self !== 'undefined' ? self : this, function (clay) {
    'use strict';
    const {grain} = clay, {sin, PI, floor, round, abs} = Math, TAU = PI * 2;

    const LANDLORD = {
        w: 47, h: 41, foot: [22, 25],
        names: ['coat', 'gold', 'fur', 'skin', 'hair', 'slate', 'brick', 'plaster', 'light', 'book', 'paper', 'leaf', 'cloth', 'glove'],
        ramps: {
            coat: ['#1d0a24', '#38123a', '#5a1a45', '#82264c', '#a93a50', '#cf5d58', '#f0956c'], gold: ['#331523', '#6a3423', '#98582a', '#c58634', '#e6b44c', '#f8dc7c', '#fff6c4'],
            fur: ['#3a2a48', '#6d5b7c', '#9c87a0', '#c6b1b8', '#e4d3c8', '#f7ebd8', '#fffaf0'], skin: ['#3c1428', '#7a3038', '#a84c42', '#cf7354', '#ea9d70', '#f9c695', '#ffe6c0'],
            hair: ['#33304c', '#5f6688', '#8b95b0', '#b6c0cf', '#d8dfe2', '#f1f3ec', '#ffffff'], slate: ['#14142e', '#25284e', '#363f6e', '#4b5c8e', '#6a80aa', '#92a9c4', '#c4d6de'],
            brick: ['#0f2028', '#17383c', '#20524c', '#307058', '#4d9068', '#7db47c', '#b8d89a'], plaster: ['#2a1a30', '#5a4454', '#8a6c68', '#b89680', '#dabf9c', '#f0dfba', '#fff6dc'],
            light: ['#5a2018', '#a84c1c', '#e08428', '#f8b43c', '#ffd868', '#fff0a4', '#fffbe0'], book: ['#1a0f30', '#2c1c58', '#452c80', '#6444a4', '#8a66c0', '#b494d8', '#dcc4ee'],
            paper: ['#4a3038', '#8a6c5c', '#b89c78', '#dcc49a', '#f0e0b8', '#fbf2d6', '#ffffff'], leaf: ['#0f2420', '#1c4430', '#2c683c', '#4a9048', '#7cb858', '#b4dc78', '#e4f4b0'], cloth: ['#1c2850', '#34509c', '#4c78c4', '#78a8e0', '#a8d0f0', '#d4ecfa', '#ffffff'], glove: ['#2a1030', '#7c5a78', '#b490a0', '#dcc4c0', '#f4e6d8', '#fffaf0', '#ffffff']
        },
        second: {
            glove: ['#081c28', '#3c7080', '#70a4ac', '#a8d0cc', '#d4ece0', '#f4fff8', '#ffffff'], coat: ['#06181c', '#0a3038', '#104c50', '#1a6e66', '#2c927a', '#58b890', '#a4deb0'], gold: ['#241c3c', '#4c4470', '#74709c', '#a0a0c4', '#c8cce0', '#e8ecf4', '#ffffff'],
            fur: ['#2c1420', '#54283a', '#82404c', '#b06058', '#d88c6c', '#f0b88c', '#ffe0b8'], skin: ['#1c1c40', '#38407a', '#54649c', '#7a90bc', '#a4bcd4', '#cce0e8', '#f0faf8'],
            hair: ['#40200c', '#803c10', '#b8601c', '#e08c30', '#f8b850', '#ffdc84', '#fff4c4'], slate: ['#2c0e18', '#541c28', '#842c30', '#b44638', '#d86c48', '#f09c6c', '#ffd0a0'],
            brick: ['#20102c', '#3c1c50', '#5c2c70', '#80448c', '#a468a4', '#c894bc', '#ecc8d8'], book: ['#2c1408', '#58280c', '#884414', '#b86c24', '#dc9c40', '#f4c870', '#ffecb4']
        },
        /* A narrow house for a hat, a nose that arrives first, and the rent book under his arm. */
        paint(t, {p = 0, mood = 'calm'}) {
            const step = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = step > .3 ? -1 : 0, y0 = b + (hurt ? 2 : 0), h = hurt ? 3 : 0;
            for (const [x, up] of [[17, step > .5 ? 1 : 0], [26, step < -.5 ? 1 : 0]]) { t.box(x - 1, 37 - up, 5, 3, 'slate', 1); t.box(x - 3, 38 - up, 6, 2, 'slate', 2); t.box(x - 3, 38 - up, 3, 1, 'slate', 4); }
            t.add([[15, 22 + y0], [29, 22 + y0], [34, 29 + y0], [36, 38], [28, 37], [22, 38], [15, 37], [8, 38], [10, 29 + y0]], 'coat', {r: 7, swell: 1.1, drop: 0, folds: [[[[27, 26], [30, 32], [31, 38]], 1.8, 1.3], [[[14, 27], [12, 33], [11, 38]], 1.6, 1.2]], of: (x, y) => y === 35 || y === 36 && x % 3 === 0 ? 'gold' : 'coat'});
            t.box(21, 28 + y0, 1, 9, 'coat', 0); for (const y of [31, 33]) { t.box(18, y + y0, 2, 2, 'gold', 4); t.dot(18, y + y0, 'gold', 5); }
            /* The book. When he has an idea, it goes up. */
            const u = act ? -6 : 0;
            t.add([[28, 24 + y0], [33, 25 + y0], [38, 28 + u + y0], [37, 33 + u + y0], [31, 31 + y0]], 'coat', {r: 3.4, base: .06, drop: 1});
            t.add([[33, 18 + u], [42, 16 + u], [45, 29 + u], [36, 31 + u]], 'paper', {r: 2, straight: true, drop: 1});
            t.add([[32, 18 + u], [41, 16 + u], [44, 28 + u], [35, 30 + u]], 'book', {r: 2, straight: true, drop: 0}); t.line([[34, 19 + u], [40, 18 + u]], 'gold', 4, {bent: false}); t.line([[36, 28 + u], [42, 27 + u]], 'gold', 3, {bent: false}); t.box(37, 21 + u, 3, 4, 'gold', 4); t.box(38, 22 + u, 1, 3, 'book', 1);
            t.add([[35, 27 + u], [39, 26 + u], [40, 30 + u], [36, 31 + u]], 'glove', {r: 2, base: .1, drop: 1});
            /* The other hand carries every key of the street. */
            const s = round(step);
            t.add([[13, 24 + y0], [16, 28 + y0], [11, 32 + y0], [6, 33 + y0], [6, 29 + y0]], 'coat', {r: 3, base: .1, drop: 1}); t.add([[4, 29 + y0], [8, 29 + y0], [8, 33 + y0], [4, 33 + y0]], 'glove', {r: 2, base: .1, drop: 0});
            t.box(4 + s, 34 + y0, 3, 1, 'gold', 4); t.box(3 + s, 35 + y0, 1, 3, 'gold', 5); t.box(5 + s, 35 + y0, 1, 4, 'gold', 3); t.box(7 + s, 35 + y0, 1, 2, 'gold', 4); t.dot(6 + s, 38 + y0, 'gold', 3);
            /* Head. */
            t.add([[14, 14 + y0], [29, 14 + y0], [29, 21 + y0], [25, 25 + y0], [16, 24 + y0]], 'skin', {r: 4, drop: 1});
            t.add([[13, 21 + y0], [30, 20 + y0], [33, 23 + y0], [28, 26 + y0], [21, 25 + y0], [13, 26 + y0]], 'fur', {r: 3, fuzz: .2, drop: 2}); // his collar
            t.add([[15, 15 + y0], [17, 19 + y0], [14, 22 + y0], [9, 23 + y0], [5, 21 + y0], [6, 18 + y0], [11, 16 + y0]], 'skin', {r: 3.6, swell: 1.3, base: .08, drop: 1}); t.dot(9, 22 + y0, 'skin', 0); t.dot(8, 19 + y0, 'skin', 5);
            t.add([[8, 24 + y0], [14, 22 + y0], [21, 22 + y0], [27, 25 + y0], [29, 29 + y0], [22, 28 + y0], [16, 27 + y0], [9, 30 + y0], [6, 28 + y0]], 'hair', {r: 2.6, swell: 1.2, base: .04, drop: 1, folds: [[[[16, 22 + y0], [15, 27 + y0]], 1, .8]]});
            if (hurt) t.box(18, 17 + y0, 5, 1, 'skin', 0); else { t.box(18, 17 + y0, 5, 1, 'skin', 0); t.box(18, 18 + y0, 5, 2, 'hair', 5); t.box(18, 18 + y0, 2, 2, 'slate', 0); t.box(18, 20 + y0, 5, 1, 'skin', 1); } t.box(17, 16 + y0 - (act ? 1 : 0), 7, 1, 'hair', 4); t.box(27, 16 + y0, 2, 5, 'hair', 3);
            /* The house on it: somebody is at home. */
            t.box(27 + h, 0 + y0 + 1, 3, 6, 'skin', 2); t.box(27 + h, y0 + 1, 3, 1, 'skin', 4); t.box(29 + h, 2 + y0, 1, 5, 'skin', 1);
            t.add([[16 + h, 3 + y0], [28 + h, 3 + y0], [31 + h * .5, 12 + y0], [12 + h * .5, 12 + y0]], 'slate', {r: 4, straight: true, drop: 0, tone: (x, y) => (y - y0) % 3 === 0 ? -.16 : (x + (floor((y - y0) / 3) & 1) * 2) % 4 === 0 ? -.08 : .03});
            t.box(15 + h, 2 + y0, 14, 1, 'slate', 4); t.box(18 + h, 5 + y0, 7, 1, 'gold', 4); t.box(18 + h, 6 + y0, 7, 6, 'gold', 1); t.box(19 + h, 6 + y0, 5, 5, 'light', 4); t.box(21 + h, 6 + y0, 1, 5, 'gold', 1); t.box(19 + h, 8 + y0, 5, 1, 'gold', 1);
            t.add([[7, 12 + y0], [36, 12 + y0], [35, 15 + y0], [8, 15 + y0]], 'gold', {r: 2, straight: true, base: .1, drop: 2});
        }
    };

    const MOTHERSHIP = {
        w: 46, h: 42, foot: [22, 24],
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
        /* A moth made of coats nobody came back for: lapels for wings, a beret, a scarf for a tail, and the cloakroom's lamp. */
        paint(t, {p = 0, mood = 'calm'}) {
            const flap = mood === 'hurt' ? -1 : sin(p * TAU), act = mood === 'act' ? 2 : 0, w = 0, C = 22.5, b = 0, side = (s, x) => C + s * (x - C);
            for (const s of [-1, 1]) {
                const X = x => side(s, x), pts = list => list.map(([x, y]) => [X(x), y + b]);
                t.add(pts([[25, 22], [35, 22], [41 - w * .6, 28 + w * .4], [38 - w * .6, 35 + w * .5], [33, 37 + w * .4], [28, 31]]), s > 0 ? 'scarf' : 'knit', {r: 4, drop: 0, tone: (x, y) => (x + y) % 5 === 0 ? -.16 : (x - y + 60) % 5 === 0 ? .14 : 0}); // two different ones below
                t.add(pts([[24, 17], [30, 9 - w * .6 - act], [39 - w * .4, 5 - w - act], [45 - Math.max(0, w), 8 - w - act], [44 - w * .4, 17 - w * .5], [40, 24], [31, 26], [25, 24]]), 'wool', {r: 5, swell: 1.1, drop: 1, folds: [[pts([[27, 20], [34, 15 - w * .4], [41, 10 - w]]), 1.5, 1.1]], of: (x, y, d) => d < 2 && (x - C) * s > 13 ? 'satin' : 'wool'});
                t.add(pts([[24, 17], [28, 12 - w * .4], [34, 14 - w * .4], [30, 19], [27, 24]]), 'satin', {r: 2.6, base: .06, drop: 1}); // its lapel
                for (const [x, y] of [[36, 20], [39, 15]]) { const u = round(X(x) - .5), v = round(y + b - w * .4); t.box(u, v, 2, 2, 'brass', 3); t.dot(u, v, 'brass', 5); }
                for (const [x, y] of [[26, 6], [27, 5], [28, 4], [29, 3], [30, 2], [31, 2]]) { t.dot(X(x) - .5, y + b, 'brass', 3); t.dot(X(x + 1) - .5, y + 1 + b, 'brass', 4); if (x & 1) t.dot(X(x) - .5, y - 1 + b, 'brass', 5); }
            }
            t.add([[19, 24 + b], [26, 24 + b], [26, 31 + b], [24 + flap * .6, 37 + b], [22.5 + flap, 40 + b], [20.6 + flap * .6, 36 + b], [19, 31 + b]], 'hull', {r: 3.4, swell: 1.2, drop: 1, tone: (x, y) => (y - b) % 3 === 0 ? -.2 : .04});
            t.add([[14, 17 + b], [18, 14 + b], [27, 14 + b], [31, 17 + b], [30, 23 + b], [26, 27 + b], [22.5, 29 + b], [19, 27 + b], [15, 23 + b]], 'fur', {r: 5, fuzz: .3, swell: 1, drop: 2, folds: [[[[19, 20 + b], [20, 26 + b]], 1, .8], [[[26, 20 + b], [25, 26 + b]], 1, .8]]});
            t.add([[17, 9 + b], [28, 9 + b], [28, 14 + b], [25, 18 + b], [22.5, 20 + b], [20, 18 + b], [17, 14 + b]], 'fur', {r: 3.6, base: .06, drop: 1});
            /* Long eyes, half closed. */
            for (const [x, out] of [[18, 17], [25, 27]]) if (mood === 'hurt') t.box(x, 14 + b, 3, 1, 'eye', 1); else { t.box(x, 12 + b, 3, 1, 'hull', 2); t.box(x, 13 + b, 3, 3, 'eye', 3); t.box(x, 13 + b, 3, 1, 'eye', 1); t.dot(x, 14 + b, 'eye', 5); t.dot(out, 13 + b, 'hull', 2); t.dot(out, 14 + b, 'eye', 2); }
            t.box(22, 16 + b, 1, 2, 'hull', 1);
            t.add([[15, 8 + b], [18, 5 + b], [26, 4 + b], [30, 7 + b], [29, 10 + b], [16, 11 + b]], 'knit', {r: 3.4, base: .06, drop: 1}); t.dot(23, 3 + b, 'knit', 4);
            t.add([[27, 5 + b], [31, 1 + b], [35, 0 + b], [33, 4 + b], [29, 7 + b]], 'felt', {r: 2, base: .16, drop: 0}); // its feather
            t.box(22, 24 + b, 1, 2, 'brass', 2); t.box(20, 26 + b, 5, 1, 'brass', 4); t.box(20, 27 + b, 5, 5, 'light', 3); t.box(21, 28 + b, 3, 3, 'light', 5); t.box(20, 27 + b, 1, 5, 'brass', 2); t.box(24, 27 + b, 1, 5, 'brass', 2); t.box(20, 32 + b, 5, 1, 'brass', 3);
        }
    };

    const DESK = {
        w: 45, h: 41, foot: [22, 25],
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
        /* Hair like a tower with everything stuck in it, one finger up, and a counter that has learned to walk. */
        paint(t, {p = 0, mood = 'calm'}) {
            const step = sin(p * TAU), act = mood === 'act', hurt = mood === 'hurt', b = step > .3 ? -1 : 0, y0 = b + (hurt ? 1 : 0), f = act ? -4 : 0;
            for (const [x, up] of [[6, step > .5 ? 1 : 0], [34, step < -.5 ? 1 : 0]]) { t.box(x, 37 - up, 5, 3, 'brass', 3); t.box(x, 37 - up, 5, 1, 'brass', 1); t.box(x - 1, 39 - up, 6, 1, 'brass', 4); }
            /* Behind it: cardigan and lace. */
            t.add([[17, 21 + y0], [31, 21 + y0], [37, 28 + y0], [13, 28 + y0]], 'knit', {r: 4, drop: 0}); t.add([[20, 20 + y0], [27, 20 + y0], [25, 28 + y0], [22, 28 + y0]], 'lace', {r: 2.4, drop: 0});
            t.add([[31, 23 + y0], [36, 22 + y0], [39, 17 + f + y0], [42, 18 + f + y0], [41, 27 + y0], [33, 28 + y0]], 'knit', {r: 3, base: .05, drop: 1}); // wait
            t.add([[38, 14 + f + y0], [42, 14 + f + y0], [42, 19 + f + y0], [38, 19 + f + y0]], 'skin', {r: 2.4, base: -.1, drop: 0}); t.box(39, 11 + f + y0, 1, 4, 'skin', 3); t.dot(39, 11 + f + y0, 'rose', 3);
            /* Her face looks to the left, down a long nose, over glasses. */
            t.add([[18, 11 + y0], [29, 10 + y0], [30, 17 + y0], [26, 22 + y0], [21, 22 + y0], [18, 19 + y0]], 'skin', {r: 4, drop: 1});
            t.add([[18, 13 + y0], [20, 14 + y0], [19, 18 + y0], [14, 19 + y0], [13, 17 + y0], [16, 15 + y0]], 'skin', {r: 2, base: .1, drop: 1});
            if (hurt) t.box(19, 14 + y0, 4, 1, 'ink', 1); else { t.box(18, 13 + y0, 5, 5, 'glass', 3); t.box(19, 14 + y0, 3, 3, 'lens', 5); t.box(19, 15 + y0, 1, 2, 'ink', 1); t.box(19, 14 + y0, 3, 1, 'skin', 2); } t.box(23, 14 + y0, 5, 1, 'glass', 3);
            t.box(19, 20 + y0, 3, 1, 'glass', 3); t.box(27, 17 + y0, 2, 3, 'rose', 3); t.dot(27, 17 + y0, 'rose', 5);
            t.add([[16, 11 + y0], [17, 5 + y0], [21, 1 + y0], [28, 1 + y0], [32, 5 + y0], [33, 11 + y0], [31, 16 + y0], [28, 13 + y0], [23, 11 + y0]], 'hair', {r: 5, swell: 1.1, drop: 1, folds: [[[[17, 8 + y0], [24, 6 + y0], [32, 9 + y0]], 1.6, 1], [[[20, 4 + y0], [25, 3 + y0], [30, 5 + y0]], 1.4, .9]]});
            t.line([[28, 6 + y0], [35, 1 + y0]], 'phone', 4, {bent: false}); t.dot(35, 1 + y0, 'paper', 5); t.line([[19, 5 + y0], [14, 1 + y0]], 'brass', 4, {bent: false}); t.dot(14, 1 + y0, 'rose', 4); t.line([[29, 9 + y0], [36, 7 + y0]], 'leaf', 4, {bent: false});
            /* The counter. */
            t.add([[4, 28 + b], [41, 28 + b], [40, 38 + b], [5, 38 + b]], 'wood', {r: 2.4, straight: true, drop: 0, tone: (x, y) => (y & 1) && grain(x >> 2, y) > .7 ? -.1 : 0});
            for (const x of [7, 18, 29]) { t.box(x, 31 + b, 9, 5, 'wood', 1); t.box(x + 1, 32 + b, 8, 4, 'wood', 3); t.box(x + 1, 32 + b, 7, 1, 'wood', 2); t.box(x + 4, 33 + b, 2, 2, 'brass', 4); t.dot(x + 4, 33 + b, 'brass', 5); }
            t.box(5, 37 + b, 36, 1, 'brass', 3); t.box(2, 26 + b, 41, 2, 'marble', 4); t.box(2, 26 + b, 41, 1, 'marble', 5); t.box(2, 28 + b, 41, 1, 'marble', 1); for (const x of [9, 17, 30, 37]) t.dot(x, 27 + b, 'marble', 2);
            /* The telephone; when it rings, the receiver is off. */
            const r = act ? -2 : 0, j = act ? round(step) : 0;
            t.add([[4, 26 + b], [6, 22 + b], [12, 22 + b], [14, 26 + b]], 'phone', {r: 3, straight: true, drop: 0}); t.box(8, 23 + b, 3, 2, 'paper', 4); t.dot(9, 24 + b, 'ink', 1);
            t.box(4 + j, 20 + b + r, 9, 2, 'phone', 4); t.box(4 + j, 20 + b + r, 9, 1, 'phone', 5); t.box(3 + j, 21 + b + r, 3, 2, 'phone', 4); t.box(12 + j, 21 + b + r, 3, 2, 'phone', 3); if (act) for (let k = 0; k < 5; k++) t.dot(15 + (k & 1), 23 + b - k * .5, 'phone', 2);
            /* The roll with everybody's number. */
            t.box(33, 22 + b, 5, 4, 'paper', 4); t.box(33, 22 + b, 5, 1, 'paper', 5); t.box(34, 26 + b, 3, 6 + round(step), 'paper', 5); t.box(34, 29 + b, 3, 1, 'ink', 3);
        }
    };

    const ALL = {landlord: LANDLORD, mothership: MOTHERSHIP, desk: DESK};
    const FOIL = ['#3a1d10', '#7a4214', '#a8651a', '#d08c26', '#eeb93e', '#ffdf73', '#fffbe2']; // as everywhere in the game
    /* One moment of one of them, in the usual or the second set of colors. torn: 0 (whole) to 1, or nothing for no foil at all. */
    /* What is alive, or stuffed, has no straight sides: where its outline runs straight for long, both ends of that stretch step back by a pixel. */
    const SOFT = new Set('landlord mothership coat cocoon soap soap1 soap2 duck small0 small1 small2 small4 small5 small6 bee founder walrus cub watchman pelican avalanche sun moon longdog warden postmaster balloon pillow sweater tourist understudy guide butler uncle uncle1 uncle2 duster scarecrow hose prize head mitten operator stayed'.split(' '));
    function roundOff({w, h, mat, erase}) {
        const thick = (x, y, dx, dy) => { for (let k = 0; k < 5; k++) { const a = x + dx * k, b = y + dy * k; if (a < 0 || b < 0 || a >= w || b >= h || !mat[b * w + a]) return false; } return true; };
        for (const [n, first, dx, dy] of [[h, y => { for (let x = 0; x < w; x++) if (mat[y * w + x]) return [x, y]; }, 1, 0], [h, y => { for (let x = w - 1; x >= 0; x--) if (mat[y * w + x]) return [x, y]; }, -1, 0], [w, x => { for (let y = 0; y < h; y++) if (mat[y * w + x]) return [x, y]; }, 0, 1]]) {
            const edge = Array.from({length: n}, (_, i) => first(i)), same = (a, b) => a && b && (dx ? a[0] === b[0] : a[1] === b[1]);
            for (let i = 0; i < n;) {
                let to = i + 1; while (to < n && same(edge[i], edge[to])) to++; const long = to - i;
                if (edge[i] && long > 5) for (let k = 0; k < long; k++) { const end = Math.min(k, long - 1 - k), [x, y] = edge[i + k], deep = end < long / 9 && long > 9 ? 2 : end < long / 4 - .2 ? 1 : 0; for (let j = 0; j < deep; j++) if (thick(x + dx * j, y + dy * j, dx, dy)) erase(x + dx * j, y + dy * j); }
                i = to;
            }
        }
    }
    function render(name, moment = {}, {worn = false, torn = -1} = {}) {
        const one = ALL[name], ramps = worn ? {...one.ramps, ...one.second} : one.ramps, table = clay.table(one.w, one.h, one.names); one.paint(table, moment); if (SOFT.has(name)) roundOff(table);
        if (torn < 0) return table.bake(ramps);
        for (let y = 0; y < one.h; y++) for (let x = 0; x < one.w; x++) { const a = (x + y * .6) / 5, b = (y - x * .5) / 4, i = floor(a), j = floor(b); table.shade(x, y, (grain(i, j, 3) - .5) * .3 + (a - i + (b - j) < 1 ? .1 : -.06) + .08); }
        const gold = table.bake(ramps, {foil: FOIL}); if (!torn) return gold;
        const plain = table.bake(ramps), size = one.w * one.h; for (let i = 0; i < size; i++) { const x = i % one.w, y = i / one.w | 0; if (sin(x / 3.3 + y / 5) + sin(y / 2.9 - x / 6) + grain(x >> 1, y >> 1, 5) * .5 < torn * 2.6 - 1.7) gold.data.set(plain.data.subarray(i * 4, i * 4 + 4), i * 4); }
        return gold;
    }
    return {ALL, render};
});

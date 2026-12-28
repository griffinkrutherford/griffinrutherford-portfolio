/*
 * Elevator Music, Paper Town and Opposites: the street plans, how streets move, the rule of each world, who lives there, and their
 * bosses. Pure rules, also for node. A rule is a set of hooks for pacman-core.js, like those in maze-dreams.js. Lifts and folds are
 * variants of one maze: the core changes from one to the next when gateLeft runs out, and the hooks here set that clock.
 * Pictures and sounds are in maze-m3-view.js.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports, need = (file, name) => node ? require(file) : root[name];
    const pack = make(need('./pacman-core.js', 'PacmanCore'), need('./maze-ghosts.js', 'MazeGhosts'), need('./maze-place-plans.js', 'MazePlacePlans'));
    if (node) module.exports = pack; else root.MazePacks.add('m3', pack);
})(typeof self !== 'undefined' ? self : this, function (core, known, places) {
    'use strict';
    /* ---------- Street plans ---------- */

    const layouts = (() => {
        /* Pushed about until no side is the mirror of the other. */
        const plans = {
            goingup: {
                wide: [
                    '###########################',
                    '#...#####....S....#####...#',
                    '#.#.#####.##.#.##.#####.#.#',
                    '#.#.#####.#..#..#.#####...#',
                    '#.#.#####...###.#.#######.#',
                    '#...#####.###.....#######.#',
                    '###.#####.###.#.#########.#',
                    '###...#...........#.......#',
                    '###.#...#.#######.#.#.#.###',
                    '#.....#.#.#HHHHH#.#.#.#o###',
                    '#.###.#...###-###.....#.###',
                    '#.###.###.   F   .#.###...#',
                    '#....o###.####.##.#.###.#.#',
                    '#.#.#..##.####.##.#.###.#.#',
                    '#...##.............o......#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#.....#.S.......#',
                    '#.###...#.#.###.#',
                    '#.###.#.#...###.#',
                    '#.###.#.##.####.#',
                    '#.###....#.####.#',
                    '#.######....###.#',
                    '#.###....##.###.#',
                    '#.###.#.###.###.#',
                    '#.###.#.###.###.#',
                    '#...o.......###.#',
                    '#.###.#####..o#.#',
                    '#.###.HHHHH.#...#',
                    '#.###.##-##.#.#.#',
                    '#.###...F.....#.#',
                    '#..o#.###.###.#.#',
                    '#.#.#.###...#.#.#',
                    '#.#.......#.#...#',
                    '#.####.####.###.#',
                    '#...............#',
                    '#################'
                ]
            },
            roundandround: {
                wide: [
                    '###########################',
                    '#...#####....S#...#####...#',
                    '#.#.......###...#.....o.#.#',
                    '#.#.###.#.....#...#.#####.#',
                    '#...o...#.#.#...#...###...#',
                    '#.#.#####.....#...#####.#.#',
                    '#.....#.o.###.#.#.####..#.#',
                    '###.#.#.#....F.......o.##.#',
                    '#...#.....#######.####....#',
                    '#.#...###.#HHHHH#.#####.###',
                    '#...#.....###-###.........#',
                    '###.#.#.#.       .####.##.#',
                    '#...#.o...#.##.##.####....#',
                    '#.#.#####.#.##.##.#####.#.#',
                    '#...#####.......o.#####...#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#.....#.S.......#',
                    '#.###...#.##.##.#',
                    '#.###.#.........#',
                    '#..o..#.##.#.##.#',
                    '#.###....#....o.#',
                    '#.###.##.##.###.#',
                    '#...#.##.##.....#',
                    '#.#.#.......###.#',
                    '#..o#.#####.o...#',
                    '#.###.HHHHH.###.#',
                    '#.###.##-##...#.#',
                    '#.....     .#.#.#',
                    '#.#.#.##.##.#...#',
                    '#.#o#.##F...###.#',
                    '#.....##.##...#.#',
                    '#.#.#.#..##.#.#.#',
                    '#.....#.###.....#',
                    '#.###...###.#.#.#',
                    '#.....#......o..#',
                    '#################'
                ]
            },
            thirteenthfloor: {
                wide: [
                    '###########################',
                    '#...#####........o#####...#',
                    '#.#.#####.#######.#####.#.#',
                    '#.#.#####.#HHHHH#.#####...#',
                    '#.#.#####.###-###.#####.#.#',
                    '#...#####.       .#####.#.#',
                    '###.o..##.##########....#.#',
                    '###.##....#######....#o##.#',
                    '###.##.##.#######.#.#..##.#',
                    '#......##.#######...#.#...#',
                    '#.#.#.###......##.#.#.#.###',
                    '#.#.#.###.#.##....#.......#',
                    '#.#...###....Fo##...###.#.#',
                    '#.#.#o....#######.#####.#.#',
                    '#...#####....S....#####...#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#.......S##..o..#',
                    '#.###.##....###.#',
                    '#.###.#####.###.#',
                    '#.###o#####.###.#',
                    '#.###...F...###.#',
                    '#.###.#####.###.#',
                    '#.###.HHHHH.###.#',
                    '#.###.##-##.###.#',
                    '#.###.     .###.#',
                    '#.####.##.#.###.#',
                    '#.####.##.#.###.#',
                    '#.####.#....###.#',
                    '#.###....##.###.#',
                    '#.....#.##..o.#.#',
                    '#.#.#.#.##.##...#',
                    '#..o#...##....#.#',
                    '#.###.#.###.#.o.#',
                    '#.###...###.###.#',
                    '#.....#.........#',
                    '#################'
                ]
            },
            papertown: {
                wide: [
                    '###########################',
                    '#....S.....o..............#',
                    '#.##.#####.###.#.####.###.#',
                    '#.##.#####.###.#......###.#',
                    '#....#####.###.#.####.###.#',
                    '##.#.......##....####....o#',
                    '##.#.#####.##o##.####.###.#',
                    '#.............##..F.......#',
                    '#.########.##.##.###.#.##.#',
                    '#.##HHH###.##.##.....#....#',
                    '#.###-####.##.##.###.####.#',
                    '#..........##.o...........#',
                    '#.###.####.##.##.###.####.#',
                    '#.###.####.##.##.###.####.#',
                    '#..............o..........#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#....S.##.......#',
                    '#.####.##.###.#.#',
                    '#.##.F.#.o....#.#',
                    '#....#.#.####...#',
                    '#.####.#.########',
                    '#...............#',
                    '###.####.###.##.#',
                    '###.####.###.##.#',
                    '#.o..#.o...#....#',
                    '#.##.#.###.##o#.#',
                    '#.##.#.###.##.#.#',
                    '#...............#',
                    '#########.##.##.#',
                    '###HHHHH#.##.##.#',
                    '#####-###.##.##.#',
                    '#..     ..#..##.#',
                    '#.##.##.#...##..#',
                    '#....##.#.####.##',
                    '####....#o.....##',
                    '#################'
                ]
            },
            foldhere: {
                wide: [
                    '###########################',
                    '#.........o....S..........#',
                    '#.###.##.###.#####.######.#',
                    '#.###.##.###.#####.######.#',
                    '#.........................#',
                    '#.###.##.###.###.###.####o#',
                    '#.....##.###....F....####.#',
                    '#.###.##.###.###.###.####.#',
                    '#.........................#',
                    '#.###.##.###.#######.####.#',
                    '#.###.##.###.###.     ....#',
                    '#........###.....#####.##.#',
                    '#.###.##.....###.#HHH#.##.#',
                    '#.###.##.###.###.##-##.##.#',
                    '#.....o...................#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#..o....S.......#',
                    '#.##.#.####.###.#',
                    '#.##.#......###.#',
                    '#.##...####.###.#',
                    '#.##.#..........#',
                    '#....#.##.#.###o#',
                    '#.##.#.##...###.#',
                    '#.##.#.##.#.###.#',
                    '#...............#',
                    '#.####.####.###.#',
                    '#.####.####.###.#',
                    '#.#.....F.....#.#',
                    '#.#.##.##.###.#.#',
                    '#.#.##.##.###.#.#',
                    '#...............#',
                    '#.##.#.########.#',
                    '#.##.#.###HHH##.#',
                    '#.##.#.####-###.#',
                    '#..o............#',
                    '#################'
                ]
            },
            offthemap: {
                wide: [
                    '###########################',
                    '#...###.............S.....#',
                    '#.#..o..##.##.########.##.#',
                    '#.#.###.##.##.########.##.#',
                    '#.#.....##.....o..##...##.#',
                    '#.###.#.##.##.###....#.#..#',
                    '#.###.#.#..##.###.##.#.#.##',
                    '#.....#...###.##....F.....#',
                    '#.##.########.##.########.#',
                    '#.##.#####.o..##.#HHHHH##.#',
                    '#.o.....##.#####.###-###o.#',
                    '#.#.###.##....##.       .##',
                    '#.#.###....##....#.###.#.##',
                    '#....##.##.##.##.#.###.#.##',
                    '####........o.##.........##',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#....S.###......#',
                    '#.##.#.##.o##.#.#',
                    '#....#....###.#.#',
                    '#.#####.#.##..#.#',
                    '#o#####.#.##.##.#',
                    '#..............o#',
                    '####.#######.#.##',
                    '#....F....##.#..#',
                    '#.#######..#.##.#',
                    '#.#HHHHH##.#.##.#',
                    '#.###-####......#',
                    '#.       .#.#.#.#',
                    '#.#######.#.#.#.#',
                    '#....#....#.#...#',
                    '#.##..o##.#.#o###',
                    '#.#..##.....#...#',
                    '#.#.###.#######.#',
                    '#....#o..#####..#',
                    '####...#.......##',
                    '#################'
                ]
            },
            attraction: {
                wide: [
                    '###########################',
                    '#.............#...S###...##',
                    '#.##.####.#.#.#.##.....#..#',
                    '#..#.####o#.#.#.##.###.##.#',
                    '##.#......#........#......#',
                    '##.####.####.####.##.##.#o#',
                    '##.####.####.####.##.##.#.#',
                    '#....#............F.......#',
                    '#.##.#.###.#.#.#########.##',
                    '#.##...###.#.#.#HHHHH###.##',
                    '#....#.##......###-#####..#',
                    '#.####....##.#.       .##.#',
                    '#....####..#.#.#.#.###.##.#',
                    '#.##.#####.#o#.#.#.###.#..#',
                    '#............#.....###...##',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#..........S....#',
                    '#.####.####.#.#.#',
                    '#.####.####.#.#.#',
                    '#.##.........o..#',
                    '#....#.#.##.#.#.#',
                    '#.##.#.#.##.#.#.#',
                    '#...............#',
                    '###.###.##.##.#.#',
                    '###.#...##.##.#.#',
                    '#.....#.........#',
                    '#.###.#o#######.#',
                    '#.......#HHHHH#.#',
                    '#.####.####-###.#',
                    '#.#....##     #.#',
                    '#.#.#####.###.#.#',
                    '#......##..F#...#',
                    '#.####..#o#.###.#',
                    '#..####.#.#..##.#',
                    '##........##....#',
                    '#################'
                ]
            },
            ironhearts: {
                wide: [
                    '###########################',
                    '#..o....S...######.....o..#',
                    '#.##.####.#.######.######.#',
                    '#.#.....#.#........##.....#',
                    '#...#.#.#...####.#....#####',
                    '#####.#.##.#####.###.######',
                    '##......F....###.o....#####',
                    '##.#.#######...###.##.#####',
                    '#..#.#HHHHH#.#.###.##.....#',
                    '#.##.###-###.#.....######.#',
                    '#....       .#o##.###.....#',
                    '#.##.##.#.##.#.##.###.#.#.#',
                    '#.....o.#....#........#o#.#',
                    '#.##.#####.###.#.##.###.#.#',
                    '#..............#..........#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#....S.....##o..#',
                    '#.#.###.##.##.#.#',
                    '#.#.#...##....#.#',
                    '#.....#####.###.#',
                    '#o###.###...###.#',
                    '#....F##..#..##.#',
                    '#.##.#...###....#',
                    '#.##.#.#######.##',
                    '#.##..o...####..#',
                    '#.#######....##.#',
                    '#.#HHHHH#.##.#..#',
                    '#.###-###.##...##',
                    '#.       ....#.##',
                    '#.#.####.#####o##',
                    '#.#o..##..#....##',
                    '#...#...#...##..#',
                    '#.#.#.#.#.#####.#',
                    '#.#.#.#.#..###..#',
                    '#...#..o##.....##',
                    '#################'
                ]
            },
            oldflame: {
                wide: [
                    '###########################',
                    '#...........####....S.....#',
                    '#.####.#.##......###.####.#',
                    '#.#....#....####.###.####.#',
                    '#.#.##...##..o...###.###..#',
                    '#.#.####.##.####....F....##',
                    '#.#....#.##.####.#######.##',
                    '#.####.#.##......#HHHHH#o##',
                    '#.####o#..#.####.###-###.##',
                    '#.####.##.#.####.       ..#',
                    '#.####.##.#.####.#.######.#',
                    '#................#.o......#',
                    '#.##.#########.######.###.#',
                    '#.##.#########.######.###.#',
                    '#..........o..............#',
                    '###########################'
                ],
                tall: [
                    '#################',
                    '#..o.......S....#',
                    '#.######.####.#.#',
                    '#.####...####.#.#',
                    '#......####..o..#',
                    '#.####.#....#.###',
                    '#.####.#.##.#.###',
                    '#.###.o....F....#',
                    '#..##.#.##.####.#',
                    '##.##.#.##.####.#',
                    '#...............#',
                    '#.####.########.#',
                    '#.####.##HHHHH#.#',
                    '#.####.####-###.#',
                    '#...o..##     #.#',
                    '#.#.#####.###.#.#',
                    '#.#.##..o...#.#.#',
                    '#...##.####.#...#',
                    '#.####.#.....##.#',
                    '#........###....#',
                    '#################'
                ]
            }
        };

        /* ---------- What moves ---------- */

        const car = (y, h, ...stops) => ({y, h, stops});
        const pair = (x, other, w, y, h, cars, more) => [x, other].map(at => ({x: at, w, y, h, cars, ...more}));
        /* Cars that go round: turn k puts car c on slot c + k. */
        const chain = (y, h, count) => Array.from({length: count}, (_, c) => car(y + c * h, h, ...Array.from({length: count}, (_, k) => y + (c + k) % count * h)));
        const turns = (count, one = 0, two = 0) => Array.from({length: count * 2}, (_, k) => [(one + ((k + 1) >> 1)) % count, (two + count * 2 - (k >> 1)) % count]);
        const inTurn = [[0, 0], [1, 0], [1, 1], [0, 1]];
        /* shafts: columns and rows; order: where each shaft's cars stand, one still moment after the other. */
        const lifts = {
            goingup: {
                wide: {shafts: pair(4, 18, 5, 1, 14, [car(6, 9, 6, 1)]), order: inTurn},
                tall: {shafts: pair(2, 12, 3, 2, 17, [car(10, 9, 10, 2)]), order: inTurn}
            },
            roundandround: {
                wide: {shafts: [{x: 4, round: 1}, {x: 18, round: -1}].map(s => ({...s, w: 5, y: 2, h: 12, cars: chain(2, 4, 3)})), order: turns(3)},
                tall: {shafts: [{x: 2, round: 1}, {x: 12, round: -1}].map(s => ({...s, w: 3, y: 3, h: 16, cars: chain(3, 4, 4)})), order: turns(4)}
            },
            thirteenthfloor: {
                wide: {shafts: [...pair(4, 18, 5, 1, 14, [car(6, 9, 6, 1)]), {x: 10, w: 7, y: 6, h: 8, cars: [car(9, 5, 9, 6)]}], order: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 1, 0]]},
                tall: {shafts: pair(2, 12, 3, 2, 17, [car(13, 6, 13, 8, 2)]), order: [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [1, 0], [1, 1], [0, 1]]}
            },
            'place-operator': { // its own place: small cars, three stops each
                wide: {shafts: pair(5, 17, 5, 1, 12, [car(5, 4, 9, 5, 1)]), order: [[1, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2], [0, 1], [1, 1]]},
                tall: {shafts: pair(2, 12, 3, 3, 14, [car(8, 4, 13, 8, 3)]), order: [[0, 1], [0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [1, 0], [1, 1]]}
            }
        };
        /* A strip goes under when somebody steps on one of its dog-ears, which lie outside it. */
        const folds = {
            papertown: {wide: [{x: 11, w: 5, tabs: [[10, 4], [16, 13]]}], tall: [{y: 7, h: 5, tabs: [[9, 12], [14, 6]]}]},
            foldhere: {wide: [{x: 6, w: 6, tabs: [[5, 3], [12, 13]]}, {y: 5, h: 3, tabs: [[14, 8], [23, 4]]}], tall: [{x: 2, w: 4, tabs: [[1, 11], [6, 4]]}, {y: 6, h: 3, tabs: [[13, 9], [8, 5]]}]},
            offthemap: {wide: [{x: 11, w: 5, tabs: [[10, 6], [16, 12]]}, {x: 2, w: 5, tabs: [[7, 6], [24, 12]]}], tall: [{y: 15, h: 4, tabs: [[12, 19], [11, 14]]}, {y: 2, h: 4, tabs: [[11, 6], [13, 1]]}]},
            'place-surveyor': {wide: [{x: 6, w: 4, tabs: [[5, 4], [10, 11]]}, {x: 17, w: 5, tabs: [[16, 9], [22, 14]]}], tall: [{y: 13, h: 3, tabs: [[5, 12], [8, 16]]}, {y: 2, h: 4, tabs: [[3, 1], [11, 6]]}]} // its own place
        };
        return {plans, lifts, folds};
    })();

    /*
     * Streets that move: lifts that carry whole columns, and a map that folds. A moving maze is a set of variants of one plan. Every tile
     * keeps its number, whatever lies on it stays there, and a variant only says where the tile is now (ox, oy) and what it touches.
     */
    const moving = (() => {
        const {DX, DY} = core, AWAY = -60; // where a tile is that lies in a fold: nobody can meet there

        /* One variant. where(t) gives [x, y], or null for a tile that is folded away; shut(t, n) closes a way between two tiles. */
        function variant(base, where, shut = () => false) {
            const {W, H, N, floor, house, flood} = base, cells = new Int16Array(W * H).fill(-1), ox = new Float32Array(N), oy = new Float32Array(N), hidden = new Uint8Array(N), at = [];
            for (let t = 0; t < N; t++) {
                const spot = where(t), x = t % W, y = (t / W) | 0;
                at.push(spot);
                if (!spot) { hidden[t] = 1; oy[t] = AWAY; continue; }
                ox[t] = spot[0] - x; oy[t] = spot[1] - y;
                if (floor[t] || house[t]) cells[spot[1] * W + spot[0]] = t;
            }
            const open = new Int16Array(N * 4).fill(-1), next = new Int16Array(N * 4).fill(-1), nextHome = new Int16Array(N * 4).fill(-1);
            for (let t = 0; t < N; t++) {
                if (!at[t] || (!floor[t] && !house[t])) continue;
                for (let d = 0; d < 4; d++) {
                    const x = at[t][0] + DX[d], y = at[t][1] + DY[d], n = x < 0 || y < 0 || x >= W || y >= H ? -1 : cells[y * W + x];
                    if (n < 0) continue;
                    const closed = shut(t, n);
                    if (floor[t] && floor[n]) { open[t * 4 + d] = n; if (!closed) next[t * 4 + d] = n; }
                    if (!closed) nextHome[t * 4 + d] = n;
                }
            }
            const dist = new Uint8Array(N * N).fill(255);
            for (let t = 0; t < N; t++) if (floor[t]) flood(next, [t], dist.subarray(t * N, (t + 1) * N));
            return {...base, open, next, nextHome, dist, ox, oy, hidden, homeDist: flood(nextHome, [base.home], new Uint8Array(N)), exitDist: flood(nextHome, [base.exit], new Uint8Array(N))};
        }
        const family = variants => { for (const one of variants) one.variants = variants; return variants[0]; };

        /*
         * Lifts. A shaft is {x, w, y, h, cars, turns}: columns x to x + w - 1, rows y to y + h - 1. A car is {y, h}, where it is in the plan, and
         * its stops are rows. Without cars going round, turn k puts every car on its stop k. order lists the stops of all shafts, one still
         * moment after the other; between two of them the shafts that differ close their doors and ride.
         */
        function lifts(base, shafts, order) {
            const {W, N} = base, shaftOf = new Int8Array(N).fill(-1), carOf = new Int8Array(N).fill(-1);
            shafts.forEach((shaft, s) => shaft.cars.forEach((car, c) => {
                for (let y = car.y; y < car.y + car.h; y++) for (let x = shaft.x; x < shaft.x + shaft.w; x++) { shaftOf[y * W + x] = s; carOf[y * W + x] = c; }
            }));
            const rise = (s, c, stop) => shafts[s].cars[c].stops[stop] - shafts[s].cars[c].y;
            const spots = stops => t => [t % W, ((t / W) | 0) + (shaftOf[t] < 0 ? 0 : rise(shaftOf[t], carOf[t], stops[shaftOf[t]]))];
            const variants = [];
            order.forEach((stops, k) => {
                const to = order[(k + 1) % order.length], rides = shafts.map((_, s) => stops[s] !== to[s]);
                // Cars are told apart by their number in the whole house, so that a ride also keeps the cars of one shaft from each other.
                const place = t => shaftOf[t] < 0 ? -1 : shaftOf[t] * 16 + carOf[t], moving = t => shaftOf[t] >= 0 && rides[shaftOf[t]];
                variants.push(Object.assign(variant(base, spots(stops)), {stops, ride: null}));
                variants.push(Object.assign(variant(base, spots(stops), (t, n) => place(t) !== place(n) && (moving(t) || moving(n))), {stops, ride: {from: stops, to, moving: Uint8Array.from({length: N}, (_, t) => moving(t) ? 1 : 0)}}));
            });
            for (const one of variants) Object.assign(one, {shafts, shaftOf, carOf, rest: one.oy.slice()});
            return family(variants);
        }
        /* How far a car has come, 0 to 1: it starts gently and stops gently, and it does not go through the floor. */
        const ease = k => k * k * (3 - 2 * k);
        function carRise(maze, s, c, k) {
            const shaft = maze.shafts[s], car = shaft.cars[c], from = car.stops[maze.ride.from[s]], to = car.stops[maze.ride.to[s]];
            if (!shaft.round) return from + (to - from) * ease(k) - car.y;
            const way = shaft.round * car.h, over = Math.abs(to - from) > car.h; // over the top, and back in from below
            return (over && k >= 0.5 ? to - way : from) + way * ease(k) - car.y;
        }
        function ride(maze, k) {
            for (let t = 0; t < maze.N; t++) if (maze.ride.moving[t]) maze.oy[t] = carRise(maze, maze.shaftOf[t], maze.carOf[t], k);
        }

        /*
         * A map that folds. A fold is {x, w} or {y, h}: that strip goes under, and what lies on its two sides touches. The side with the
         * home stays where it is and the other one comes to it. The variants are the flat map and then one for each fold.
         */
        function folds(base, strips) {
            const {W, N} = base, inside = strips.map(({x, w, y, h}) => Uint8Array.from({length: N}, (_, t) => w ? t % W >= x && t % W < x + w : ((t / W) | 0) >= y && ((t / W) | 0) < y + h));
            const sides = strips.map(({x, w, y}) => (w ? base.door % W >= x : (base.door / W | 0) >= y) ? 1 : -1);
            const flat = Object.assign(variant(base, t => [t % W, (t / W) | 0]), {fold: null});
            const variants = [flat, ...strips.map((strip, f) => {
                const {x, w, y, h} = strip, side = sides[f], push = (at, from, size) => side > 0 ? at < from ? at + size : at : at >= from ? at - size : at;
                return Object.assign(variant(base, t => { const a = t % W, b = (t / W) | 0; return inside[f][t] ? null : w ? [push(a, x, w), b] : [a, push(b, y, h)]; }), {fold: strip});
            })];
            for (const one of variants) Object.assign(one, {strips, inside, sides});
            return family(variants);
        }
        /* k runs from 0, flat, to 1, folded. The numbers are kept in the variant that is in force. */
        function bend(maze, f, k) {
            const {W, N, strips, inside, sides} = maze, {x, w, y, h} = strips[f], side = sides[f], from = w ? x : y, size = w || h, edge = side > 0 ? from + size - 0.5 : from - 0.5, move = w ? maze.ox : maze.oy;
            for (let t = 0; t < N; t++) {
                const at = w ? t % W : (t / W) | 0;
                if (inside[f][t]) { if (!maze.fold) move[t] = (edge - at) * k; } else if (side > 0 ? at < from : at >= from + size) move[t] = side * size * k; else move[t] = 0;
            }
        }

        return {variant, lifts, ride, carRise, ease, folds, bend, AWAY};
    })();

    const {LEFT, RIGHT, DX} = core, {chaser, ambusher, flanker, shy} = known, STILL = 1e-6;
    const anger = game => 2 * (game.boss.max - game.boss.hp) / (game.boss.max - 1), bossOf = game => game.ghosts.find(g => g.boss);
    const about = game => [game.pac, ...game.ghosts];
    const stepTo = ({maze}, e) => { const way = e.t * 4 + e.d; return maze.open[way] >= 0 ? maze.open[way] : maze.nextHome[way]; };
    const hold = (g, seconds) => { g.hold = Math.max(g.hold, seconds); };

    /* ---------- Elevator Music ---------- */

    const DOORS = 0.55, TRAVEL = 1.25;
    /* Whoever stands between a car and the landing when it leaves is put on the nearer side. */
    function clearDoors(game) {
        const {maze} = game, place = t => maze.shaftOf[t] < 0 ? -1 : maze.shaftOf[t] * 16 + maze.carOf[t];
        for (const e of about(game)) {
            const to = e.p > 0 ? stepTo(game, e) : -1;
            if (to < 0 || place(to) === place(e.t) || !(maze.ride.moving[to] || maze.ride.moving[e.t])) continue;
            if (e.p > 0.5) e.t = to;
            e.p = 0;
        }
    }
    const inCar = (maze, a, b) => maze.shaftOf[a] >= 0 && maze.shaftOf[a] === maze.shaftOf[b] && maze.carOf[a] === maze.carOf[b];
    const lift = {
        placed(game) { game.riding = false; game.soothed = 0; game.small = game.small || 0; },
        onGate(game) {
            const {maze} = game;
            game.riding = false;
            if (!maze.ride) {
                for (const g of game.ghosts) if (g.rode) { g.rode = false; hold(g, 0.55); } // after you
                game.gateLeft = game.stage.gate.period * (game.boss ? 1 - 0.18 * anger(game) : 1);
                game.emit('lift-ding');
                return;
            }
            moving.ride(maze, 0);
            for (const g of game.ghosts) if (g.state === 'eyes' && g.p > 0 && maze.nextHome[g.t * 4 + g.d] < 0) { if (g.p > 0.5) g.t = stepTo(game, g); g.p = 0; }
            game.gateLeft = DOORS + TRAVEL; game.gateWarned = true; game.left0 = false;
            game.stage.attacks?.clear(game); // no throwing in the lift
            game.emit('lift-doors');
        },
        tick(game, dt) {
            const {maze, pac} = game;
            if (game.soothed > 0) game.soothed -= dt;
            if (!maze.ride) return;
            for (const g of game.ghosts) { if (g.wind < 0.5) g.wind = 0.5; if (g.habit < 0.5) g.habit = 0.5; }
            const gone = DOORS + TRAVEL - game.gateLeft;
            if (gone < DOORS) return;
            if (!game.left0) {
                game.left0 = true; clearDoors(game);
                game.riding = !!maze.ride.moving[pac.t];
                const other = game.riding ? game.ghosts.find(g => g.state === 'hunt' && !g.scared && inCar(maze, g.t, pac.t)) : null;
                game.emit('lift-ride', {t: pac.t, riding: game.riding});
                if (other) game.emit('lift-talk', {i: other.i, n: game.small++});
                else if (game.riding && (game.alone = (game.alone || 0) + 1) % 2) game.emit('lift-talk', {n: game.alone >> 1, s: maze.shaftOf[pac.t]}); // the lift itself
            }
            moving.ride(maze, Math.min(1, (gone - DOORS) / TRAVEL));
            for (const g of game.ghosts) if (g.state !== 'gone' && maze.ride.moving[g.t]) { hold(g, 0.03); g.rode = true; } // nobody does anything in a lift
        },
        stride: game => game.riding ? STILL : game.soothed > 0 ? 0.72 : 1,
        /* Two in one car stand side by side and look at the numbers. */
        bump: game => game.riding
    };

    /* The landing outside the car somebody is in, on the side they are walking to. */
    function landing(maze, pac, dir) {
        const {W, shaftOf, carOf, oy} = maze;
        if (!shaftOf || shaftOf[pac] < 0) return -1;
        const side = dir === LEFT ? LEFT : RIGHT, shaft = maze.shafts[shaftOf[pac]], x = side === LEFT ? shaft.x : shaft.x + shaft.w - 1, high = (pac / W | 0) + oy[pac];
        let best = -1, least = 99;
        for (let t = x; t < maze.N; t += W) {
            const n = maze.open[t * 4 + side];
            if (shaftOf[t] !== shaftOf[pac] || carOf[t] !== carOf[pac] || n < 0) continue;
            const far = Math.abs((t / W | 0) + oy[t] - high);
            if (far < least) { least = far; best = n; }
        }
        return best;
    }

    /* ---------- Paper Town ---------- */

    const BEND = 0.5, FOLDED = 8.5, FLUTTER = 1.6, REST = 3;
    const FLAT = 0, CLOSING = 1, UNDER = 2, OPENING = 3;
    const tabsOf = maze => maze.tabs || (maze.tabs = maze.strips.map(strip => strip.tabs.map(([x, y]) => maze.id(x, y))));
    const swap = (game, to) => { const n = game.maze.variants.length; game.gate = (to + n - 1) % n; game.gateLeft = 0; };
    const under = (game, e, f) => { const {inside} = game.maze, to = e.p > 0.5 ? stepTo(game, e) : e.t; return !!inside[f][to]; };
    function crossing(game, e) {
        if (e.p === 0 || !game.maze.fold) return false;
        const to = stepTo(game, e), {W, fold} = game.maze, far = Math.abs(to % W - e.t % W) + Math.abs((to / W | 0) - (e.t / W | 0));
        return far > 1 && (far === fold.w + 1 || far === fold.h + 1);
    }
    function close(game, f) {
        const {fold, maze} = game;
        Object.assign(fold, {f, phase: CLOSING, left: BEND, tell: 0});
        game.stage.attacks?.clear(game);
        for (const g of game.ghosts) {
            if (g.state === 'gone') continue;
            const to = g.p > 0 ? stepTo(game, g) : g.t;
            if (g.state === 'eyes' || g.state === 'hunt') if (maze.inside[f][to] !== maze.inside[f][g.t]) { if (g.p > 0.5) g.t = to; g.p = 0; }
            if (!maze.inside[f][g.t]) continue;
            g.hop = null; g.p = 0; g.run = false;
            if (g.state === 'eyes') { g.t = maze.home; continue; }
            g.pressed = true; game.emit('map-filed', {i: g.i, t: g.t});
        }
        game.emit('map-fold', {t: game.pac.t, f});
    }
    const paper = {
        placed(game) {
            const was = game.fold;
            game.fold = {f: was ? was.f : 0, phase: was ? was.phase : FLAT, left: 0, rest: 1, tell: 0, next: 4.5};
            for (const g of game.ghosts) { g.pressed = false; g.hop = null; g.creased = 0; }
            if (!was) for (let f = 0; f < game.maze.strips.length; f++) moving.bend(game.maze, f, 0);
            if (game.fold.phase === CLOSING) { game.fold.phase = FLAT; moving.bend(game.maze, game.fold.f, 0); }
            if (game.fold.phase === OPENING) game.fold.left = BEND;
            game.steps = {t: new Int16Array(64), at: 0, clock: 0}; game.steps.t.fill(game.pac.t); remember(game);
        },
        onGate(game) {
            const {fold, maze} = game;
            game.gateLeft = Infinity; game.gateWarned = false;
            if (maze.fold) { fold.phase = UNDER; fold.left = FOLDED; fold.warned = false; game.emit('map-touch', {t: game.pac.t}); }
            else { fold.phase = OPENING; fold.left = BEND; moving.bend(maze, fold.f, 1); game.emit('map-unfold', {t: game.pac.t}); }
        },
        tick(game, dt) {
            const {fold, maze, pac} = game;
            if ((game.steps.clock += dt) > 0.1) { game.steps.clock = 0; game.steps.t[game.steps.at++ & 63] = pac.t; remember(game); }
            for (const g of game.ghosts) if (g.creased > 0) g.creased -= dt;
            if (fold.phase === FLAT) {
                if (fold.rest > 0) fold.rest -= dt;
                if (fold.tell > 0 && (fold.tell -= dt) <= 0) { if (under(game, pac, fold.f)) { game.die(bossOf(game).i); return; } settle(game, pac, fold.f); close(game, fold.f); }
                return;
            }
            fold.left -= dt;
            if (fold.phase === UNDER) {
                if (!fold.warned && fold.left < FLUTTER) { fold.warned = true; game.emit('map-flutter', {t: pac.t}); }
                if (fold.left <= 0 && game.gateLeft === Infinity && !crossing(game, pac)) {
                    for (const g of game.ghosts) if (crossing(game, g)) { if (g.p > 0.5) g.t = stepTo(game, g); g.p = 0; }
                    game.stage.attacks?.clear(game); swap(game, 0);
                }
            } else {
                const k = Math.max(0, fold.left / BEND);
                moving.bend(maze, fold.f, moving.ease(fold.phase === CLOSING ? 1 - k : k));
                if (fold.left <= 0 && fold.phase === CLOSING && game.gateLeft === Infinity) swap(game, fold.f + 1);
                if (fold.left <= 0 && fold.phase === OPENING) {
                    fold.phase = FLAT; fold.rest = REST;
                    for (const g of game.ghosts) if (g.pressed) { // flat, and not amused
                        g.pressed = false; g.creased = 1.4; g.stun = 1.4; g.hold = 1.4;
                        if (g.boss && !g.scared) game.daze(g, 4.5);
                    }
                }
            }
            if (fold.phase !== UNDER || game.gateLeft === 0) for (const g of game.ghosts) hold(g, 0.03);
            for (const g of game.ghosts) if (g.pressed) { hold(g, 0.05); g.stun = Math.max(g.stun, 0.05); g.flee = 0; }
        },
        arrived(game) {
            const {fold, maze, pac} = game;
            if (fold.phase !== FLAT || fold.rest > 0 || fold.tell > 0 || !maze.strips) return;
            tabsOf(maze).forEach((tabs, f) => { if (fold.phase === FLAT && tabs.includes(pac.t)) close(game, f); });
        },
        stride: game => game.fold.phase === CLOSING || game.fold.phase === OPENING ? STILL : 1,
        /* For the pilot: not into a strip that is about to go under, and no folding away of all that is left. */
        blocked(game, t, n, seconds) {
            const {fold, maze} = game;
            if (!fold || fold.phase !== FLAT) return false;
            if (fold.tell > 0) return !!maze.inside[fold.f][n] && !(maze.inside[fold.f][t] && seconds < fold.tell - 0.2) && seconds > fold.tell - 0.75;
            if (fold.rest > seconds) return false;
            const f = tabsOf(maze).findIndex(tabs => tabs.includes(n));
            if (f < 0) return false;
            const what = game.boss ? 2 : 1;
            for (let k = 0; k < maze.N; k++) if (game.pellets[k] >= what && !maze.inside[f][k]) return false;
            return true;
        }
    };
    /* When a strip goes under, a runner on its edge stands on the side it has reached. */
    function settle(game, e, f) {
        if (e.p === 0) return;
        const to = stepTo(game, e), {inside} = game.maze;
        if (inside[f][to] === inside[f][e.t]) return;
        if (e.p > 0.5) e.t = to;
        e.p = 0;
    }
    /* Where the runner was about four seconds ago; every variant knows it, because the pilot's forecast asks the maze. */
    function remember(game) { const {steps} = game, was = steps.t[(steps.at + 64 - 38) & 63]; for (const one of game.maze.variants) one.was = was; }

    /* ---------- Opposites ---------- */

    const REACH = 6, PLUS = 1, MINUS = -1;
    /* What a plan does not say: which coins are plus and minus, where magnets sit in the walls, and which coins are glued down. */
    function charged(maze) {
        const {N, W, floor, open, dist} = maze, ways = t => [0, 1, 2, 3].filter(d => open[t * 4 + d] >= 0), sign = new Int8Array(N), field = new Int8Array(N * 4), glue = new Int8Array(N), seen = new Uint8Array(N);
        // A street between two corners of the town is all plus or all minus; the crossings are neither.
        const streets = [];
        for (let t = 0; t < N; t++) {
            if (!floor[t] || seen[t] || ways(t).length !== 2) continue;
            const street = [t]; seen[t] = 1;
            for (const a of street) for (const d of ways(a)) { const n = open[a * 4 + d]; if (!seen[n] && ways(n).length === 2) { seen[n] = 1; street.push(n); } }
            streets.push(street);
        }
        const near = a => { const ends = new Set(); for (const t of a) for (const d of ways(t)) { const n = open[t * 4 + d]; if (ways(n).length > 2) for (const e of ways(n)) ends.add(open[n * 4 + e]); } return [...ends]; };
        let plus = 0, minus = 0;
        for (const street of streets) {
            const sum = near(street).reduce((s, t) => s + sign[t], 0), pick = sum > 0 ? MINUS : sum < 0 ? PLUS : plus > minus ? MINUS : PLUS;
            for (const t of street) sign[t] = pick;
            if (pick > 0) plus += street.length; else minus += street.length;
        }
        // Magnets: in the wall at the end of the longest straight streets, far from each other.
        const lanes = [];
        for (let t = 0; t < N; t++) for (let d = 0; d < 4; d++) {
            if (!floor[t] || open[t * 4 + d] >= 0 || maze.portal[t] >= 0) continue;
            const tiles = [t]; let n = t;
            while (open[n * 4 + core.reverse(d)] >= 0 && tiles.length < REACH) { n = open[n * 4 + core.reverse(d)]; tiles.push(n); }
            if (tiles.length === REACH && !tiles.includes(maze.start) && !tiles.includes(maze.exit)) lanes.push({t, d, tiles});
        }
        const magnets = [];
        while (magnets.length < (W > 20 ? 6 : 5)) {
            const free = lanes.filter(one => !one.tiles.some(t => magnets.some(m => m.tiles.includes(t))));
            if (!free.length) break;
            const alone = one => Math.min(40, ...magnets.map(m => dist[m.t * N + one.t] + (m.d === one.d ? 0 : 3)));
            const best = free.reduce((a, b) => alone(b) > alone(a) ? b : a);
            magnets.push({...best, sign: magnets.length % 2 ? MINUS : PLUS});
        }
        for (const {tiles, d, sign: s} of magnets) for (const t of tiles) { field[t * 4 + d] = s; field[t * 4 + core.reverse(d)] = -s; }
        const spots = []; // glued coins: on crossings, for good
        const crossings = Array.from({length: N}, (_, t) => t).filter(t => floor[t] && ways(t).length > 2 && maze.pellets[t] < 2 && t !== maze.start && t !== maze.exit && t !== maze.fruit);
        while (spots.length < (W > 20 ? 8 : 6) && crossings.length) {
            const alone = t => Math.min(40, ...spots.map(s => dist[s * N + t]));
            const best = crossings.reduce((a, b) => alone(b) > alone(a) ? b : a);
            glue[best] = spots.length % 2 ? MINUS : PLUS; if (maze.pellets[best]) { maze.pellets[best] = 0; maze.total--; } spots.push(best); crossings.splice(crossings.indexOf(best), 1);
        }
        return Object.assign(maze, {sign, field, glue, magnets});
    }
    /* Opposites attract: how a magnet in the wall changes the pace of somebody with this pole who walks this way. */
    const drag = (maze, t, d, pole) => { const f = maze.field[t * 4 + d] * pole; return f < 0 ? 1.75 : f > 0 ? 0.55 : 1; };
    function become(game, pole, t) {
        if (!pole || pole === game.pole) return;
        game.pole = pole; game.emit('pole-own', {pole, t});
    }
    const same = (game, g) => g.pole !== 0 && g.pole === game.pole;
    const opposites = {
        placed(game) {
            game.pole = game.pole || PLUS; game.tug = 0; game.clamp = 4;
            game.ghosts.forEach((g, i) => { g.pole = g.kind.pole ?? (i % 2 ? PLUS : MINUS); g.pushed = 0; g.clamped = 0; });
        },
        ate(game, t) { become(game, game.maze.sign[t], t); },
        arrived(game) { become(game, game.maze.glue[game.pac.t], game.pac.t); },
        tick(game, dt) {
            const {maze, pac} = game;
            if (game.tug > 0) game.tug -= dt;
            if (pac.p === 0 && !pac.moving) for (let d = 0; d < 4; d++) if (maze.field[pac.t * 4 + d] * game.pole < 0 && maze.next[pac.t * 4 + d] >= 0) pac.d = d; // standing still is not up to you
            for (const g of game.ghosts) {
                if (g.pushed > 0) g.pushed -= dt;
                if (g.clamped > 0) g.clamped -= dt;
                if (g.state !== 'hunt' || g.scared) continue;
                const far = maze.dist[g.t * maze.N + pac.t], pull = drag(maze, g.t, g.d, g.pole);
                if (!g.run) g.boost = (g.temper || 1) * (pull > 1 ? 1.3 : pull < 1 ? 0.8 : 1) * (g.pole === -game.pole && far <= 6 ? 1.1 : 1);
                if (same(game, g) && far <= 2 && g.stun <= 0 && g.daze <= 0 && !g.boss) push(game, g, 0.3);
            }
            if ((game.clamp -= dt) > 0) return;
            const loose = game.ghosts.filter(g => g.state === 'hunt' && !g.scared && !g.boss && g.pole && g.hold <= 0 && g.flee <= 0);
            for (const a of loose) for (const b of loose) if (a.i < b.i && a.pole === -b.pole && maze.dist[a.t * maze.N + b.t] <= 1) {
                for (const g of [a, b]) { hold(g, 1.5); g.clamped = 1.5; } // how embarrassing
                game.clamp = 9; game.emit('pole-clamp', {t: a.t, i: a.i, with: b.i});
                return;
            }
        },
        stride(game) {
            const {maze, pac} = game;
            let pace = drag(maze, pac.t, pac.d, game.pole);
            if (game.tug > 0) {
                const g = bossOf(game), to = maze.open[pac.t * 4 + pac.d], nearer = to >= 0 && maze.dist[to * maze.N + g.t] < maze.dist[pac.t * maze.N + g.t];
                pace *= nearer === (g.pole !== game.pole) ? 1.4 : 0.6;
            }
            return Math.max(0.4, Math.min(1.9, pace));
        },
        bump(game, g) { if (!same(game, g)) return false; push(game, g, g.boss ? 0.9 : 0.6); return true; }
    };
    function push(game, g, seconds) {
        if (g.pushed <= 0) game.emit('pole-repel', {i: g.i, t: g.t});
        g.pushed = 0.8; g.flee = Math.max(g.flee, seconds); g.run = false; g.turn = true;
    }

    /* ---------- Who lives there ---------- */

    /* Leaves this tile and turns up on another one a moment later, like the sheep in maze-dreams.js. */
    function leap(game, g, to, seconds, type) { Object.assign(g, {hop: {from: g.t, to, seconds}, hold: seconds, stun: seconds, turn: false}); game.emit(type, {t: to, i: g.i}); }
    function leaping(g, dt) {
        if (!g.hop) return false;
        if (g.hold <= 0) { g.hop = null; return false; }
        if (g.hold - dt <= 0) { g.t = g.hop.to; g.p = 0; g.hop = null; g.stun = 0; }
        return true;
    }
    const ghosts = {
        porter: {
            key: 'porter', name: 'Porter', nick: 'After You', look: 'porter', note: 'Holds the door on the side you are walking to. He insists.', base: 0, speed: 0.98,
            habit: ['roll', {look: 'trolley', speed: 7.5}],
            target(maze, tile, pac, dir) { const door = landing(maze, pac, dir); return door >= 0 && door !== tile ? door : pac; }
        },
        muzak: {
            key: 'muzak', name: 'Loudspeaker', nick: 'Track Four', look: 'muzak', note: 'Plays something nice. You slow down before you notice.', base: 3, speed: 0.9,
            think(game, g, dt) {
                g.clock += dt; g.playing = g.clock % 7 > 4;
                if (g.playing && game.maze.dist[g.t * game.maze.N + game.pac.t] <= 4) { if (game.soothed <= 0) game.emit('lift-soothe', {i: g.i, t: g.t}); game.soothed = 0.25; }
            }
        },
        airmail: {
            key: 'airmail', name: 'Airmail', nick: 'Airmail', look: 'airmail', note: 'Flies straight on until something stops it.', base: 0, speed: 1.05,
            habit: ['lob', {look: 'stamp', stay: 1.2}, 0.5],
            step(game, g) { if (g.state === 'hunt' && !g.scared && !(g.flee > 0)) g.run = true; }
        },
        crane: {
            key: 'crane', name: 'Crane', nick: 'Crane', look: 'crane', note: 'Steps over a crease as if the map were folded.', base: 0, speed: 0.92,
            think(game, g, dt) { if (!leaping(g, dt)) g.clock -= dt; },
            spot(game, g) {
                const {maze, fold, pac} = game, x = g.t % maze.W, y = (g.t / maze.W) | 0;
                if (g.clock > 0 || g.stun > 0 || fold.phase !== FLAT || fold.tell > 0) return false;
                for (const strip of maze.strips) {
                    const to = strip.w ? x === strip.x - 1 ? g.t + strip.w + 1 : x === strip.x + strip.w ? g.t - strip.w - 1 : -1
                        : y === strip.y - 1 ? g.t + (strip.h + 1) * maze.W : y === strip.y + strip.h ? g.t - (strip.h + 1) * maze.W : -1;
                    if (to < 0 || !maze.floor[to]) continue;
                    const far = maze.dist[to * maze.N + pac.t];
                    if (far < 3 || far + 4 > maze.dist[g.t * maze.N + pac.t]) continue;
                    g.clock = 5; leap(game, g, to, 0.9, 'hop');
                    return true;
                }
                return false;
            }
        },
        here: {
            key: 'here', name: 'Signpost', nick: 'You Are Here', look: 'here', note: 'It says where you are. It is a little behind.', base: 0, speed: 1.02, restless: true,
            target: (maze, tile, pac) => maze.was ?? pac
        },
        compass: {
            key: 'compass', name: 'Compass', nick: 'Due You', look: 'compass', note: 'Turns until it points at you. Then it is your opposite.', base: 0, speed: 0.94, pole: MINUS,
            think(game, g, dt) {
                if (g.pole !== game.pole) { g.clock = 0; g.turning = false; return; }
                g.clock += dt;
                if (g.clock > 1.8 && !g.turning) { g.turning = true; game.emit('pole-turning', {i: g.i, t: g.t}); }
                if (g.clock > 2.8) { g.clock = 0; g.turning = false; g.pole = -game.pole; hold(g, 0.6); game.emit('pole-flip', {i: g.i, t: g.t}); } // it needs a moment to find you
            }
        },
        clip: {
            key: 'clip', name: 'Paper Clips', nick: 'Clingy', look: 'clip', note: 'No pole of its own. It takes one from the first magnet it passes.', base: 1, speed: 0.96, pole: 0,
            habit: ['trail', {look: 'clips', stay: 2.6}, 0],
            step(game, g) {
                const {maze} = game;
                for (const m of maze.magnets) if (m.tiles.includes(g.t) && g.pole !== m.sign) { g.pole = m.sign; game.emit('pole-flip', {i: g.i, t: g.t}); }
            }
        }
    };

    /* ---------- Bosses ---------- */

    const bosses = {
        operator: {
            key: 'operator', name: 'The Operator', nick: 'The Operator', look: 'operator', boss: true, hp: 5, speed: 0.84, base: 0, restless: true, corner: 0,
            acts: [['roll', {look: 'trolley', speed: 8}], ['leap', {tell: 1.35, lead: 6}], ['rain', {look: 'button', stay: 0.7}, 0.8]], rest: 4.4,
            note: 'Take a token, then snap. Doors that close on it hold it for you.',
            think(game, g, dt) {
                g.boost = 1 + 0.06 * anger(game);
                // It calls the lift early, now and then.
                if (anger(game) > 0 && !game.maze.ride && !game.gateWarned && (g.clock -= dt) <= 0) { g.clock = 8 - anger(game) * 1.5; game.gateLeft = Math.min(game.gateLeft, game.stage.gate.warn); game.emit('lift-call', {i: g.i, t: g.t}); }
            },
            duel: {
                onGate(game) {
                    const {maze} = game, g = bossOf(game);
                    if (!maze.ride || g.state !== 'hunt' || g.stun > 0 || g.daze > 0 || g.away) return;
                    const caught = t => [0, 1, 2, 3].some(d => maze.open[t * 4 + d] >= 0 && maze.next[t * 4 + d] < 0);
                    if (caught(g.t) || (g.p > 0 && caught(stepTo(game, g)))) game.daze(g, 4);
                }
            }
        },
        surveyor: {
            key: 'surveyor', name: 'The Surveyor', nick: 'The Surveyor', look: 'surveyor', boss: true, hp: 6, speed: 0.83, base: 0, restless: true,
            acts: [['line', {look: 'ink', stay: 0.9, tell: 1}], ['rain', {look: 'pin', stay: 0.8}, 0.8], ['roll', {look: 'crumple', speed: 8}]], rest: 4.2,
            note: 'Take a token, then snap. Folded away, it comes out creased.',
            think(game, g, dt) {
                g.boost = 1 + 0.06 * anger(game);
                const {fold, maze, pac} = game;
                if (fold.phase !== FLAT || fold.tell > 0 || fold.rest > 0 || (fold.next -= dt) > 0) return;
                let f = maze.strips.findIndex((_, k) => maze.inside[k][pac.t]); // it would like to fold you
                if (f < 0) f = (game.rnd() * maze.strips.length) | 0;
                Object.assign(fold, {f, tell: 2.4 - 0.2 * anger(game), next: (15 - 3 * anger(game)) * (game.rules.attackRest || 1)});
                hold(g, 0.8); game.emit('map-crease', {f, i: g.i, t: g.t});
            },
            duel: {}
        },
        flame: {
            key: 'flame', name: 'Old Flame', nick: 'Old Flame', look: 'flame', boss: true, hp: 6, speed: 0.86, base: 0, restless: true, pole: MINUS,
            acts: [['roll', {look: 'iron', speed: 8}], ['wave', {look: 'field', reach: 4, tell: 1.1}], ['lob', {look: 'nails', stay: 1.6, wide: true}, 0.6]], rest: 4.4,
            note: 'Take a token, then snap. While you are the same, it cannot touch you. It can change.',
            think(game, g, dt) {
                g.temper = 1 + 0.06 * anger(game);
                const {maze} = game;
                if (g.pole === game.pole) {
                    g.clock += dt;
                    const wait = 4.2 - 0.8 * anger(game);
                    if (g.clock > wait - 0.9 && !g.turning) { g.turning = true; game.emit('pole-turning', {i: g.i, t: g.t}); }
                    if (g.clock > wait) { g.pole = -game.pole; g.clock = 0; g.turning = false; game.emit('pole-flip', {i: g.i, t: g.t}); }
                } else { g.clock = 0; g.turning = false; }
                g.pullIn = (g.pullIn ?? 7) - dt;
                if (g.pullIn <= 0 && maze.dist[g.t * maze.N + game.pac.t] < 14) { g.pullIn = 10 - 1.5 * anger(game); game.tug = 2.2; hold(g, 0.7); game.emit('pole-tug', {i: g.i, t: g.t}); }
                // It walks past a magnet of the other pole, and that is that.
                g.stuck = (g.stuck ?? 0) - dt;
                const magnet = g.stuck <= 0 && g.stun <= 0 ? maze.magnets.find(m => m.t === g.t && m.sign === -g.pole) : null;
                if (magnet) { g.stuck = 14; game.daze(g, 4.5); game.emit('pole-stuck', {i: g.i, t: g.t}); }
            },
            duel: {}
        }
    };

    /* ---------- The list ---------- */

    const WORLDS = {
        lifts: {name: 'Elevator Music', art: 'lifts', rule: 'lifts', hint: 'Whole streets ride up and down. Stand in one when the doors close, and be polite.', fruit: 'ticket'},
        paper: {name: 'Paper Town', art: 'paper', rule: 'folds', hint: 'Step on a dog-ear: the map folds, and two far streets touch.', fruit: 'stamp'},
        poles: {name: 'Opposites', art: 'poles', rule: 'poles', hint: 'You are the last coin you took, + or \u2212. The same push away, opposites pull.', fruit: 'key'}
    };
    const together = (rule, fight = {}) => {
        const both = {...rule, ...fight};
        for (const name of ['tick', 'onGate']) if (rule[name] && fight[name]) both[name] = (game, x) => { rule[name](game, x); if (game.state === 'play') fight[name](game, x); };
        return both;
    };
    /* While everybody has to stand still there is nothing to decide. */
    const waits = game => game.riding || (game.fold && (game.fold.phase === CLOSING || game.fold.phase === OPENING));
    /* The pilot hesitates before a token it would rather keep. After a while it just walks to the nearest coin, if nobody is near. */
    const autoplay = plain => {
        let left = 0, since = 0;
        return game => {
            if (waits(game)) return game.pac.want;
            if (game.left !== left) { left = game.left; since = game.time; }
            const way = plain(game), {maze, pac} = game;
            if (game.boss || game.time - since < 12) return way;
            let best = 255, pick = way;
            for (let d = 0; d < 4; d++) {
                const n = maze.next[pac.t * 4 + d];
                if (n < 0 || paper.blocked(game, pac.t, n, 0.1) || game.ghosts.some(g => g.state === 'hunt' && !g.scared && maze.dist[g.t * maze.N + n] < 5)) continue;
                for (let t = 0; t < maze.N; t++) if (game.pellets[t] && maze.dist[n * maze.N + t] < best) { best = maze.dist[n * maze.N + t]; pick = d; }
            }
            return pick;
        };
    };
    /* world, id, name, plan, cast, page colours, power-ups, how hard (0 to 1) */
    const {porter, muzak, airmail, crane, here, compass, clip} = ghosts;
    const LIST = [
        ['lifts', 'm3a-1', 'Going Up', 'goingup', [chaser, porter, flanker, shy], ['#8a5a2a', '#ffd9a0'], ['shield', 'magnet'], 0.4],
        ['lifts', 'm3a-2', 'Round and Round', 'roundandround', [chaser, porter, muzak, ambusher], ['#2d6b78', '#ffc7a8'], ['shield', 'freeze', 'double'], 0.52],
        ['lifts', 'm3a-3', 'The Thirteenth Floor', 'thirteenthfloor', [bosses.operator, muzak, shy], ['#7d2438', '#f0c878'], null, 0.6],
        ['paper', 'm3b-1', 'Paper Town', 'papertown', [chaser, airmail, here, shy], ['#4f7f8f', '#e8674a'], ['shield', 'magnet'], 0.55],
        ['paper', 'm3b-2', 'Do Not Fold Here', 'foldhere', [chaser, crane, airmail, here], ['#5c8a4a', '#d9507a'], ['shield', 'freeze', 'double'], 0.68],
        ['paper', 'm3b-3', 'Off the Map', 'offthemap', [bosses.surveyor, crane, shy], ['#a8783a', '#3f6fb5'], null, 0.75],
        ['poles', 'm3c-1', 'Attraction', 'attraction', [chaser, clip, flanker, shy], ['#3c7a5c', '#ff7a6a'], ['shield', 'magnet'], 0.62],
        ['poles', 'm3c-2', 'Iron Hearts', 'ironhearts', [chaser, compass, clip, ambusher, shy], ['#7a3f78', '#8fd0ff'], ['shield', 'freeze', 'double'], 0.74],
        ['poles', 'm3c-3', 'Old Flame', 'oldflame', [bosses.flame, compass, clip], ['#a03040', '#9fc8ff'], null, 0.82]
    ];
    const RULES = {lifts: lift, paper, poles: opposites}, times = to => to.ride ? DOORS + TRAVEL : undefined;
    const GATE = {lifts: [{period: 6.5, warn: 1.4, times}, {period: 5.2, warn: 1.3, times}, {period: 5, warn: 1.3, times}], paper: [], poles: []};
    const SAY = {
        'Going Up': 'All collected. We went up together. We did.',
        'Round and Round': 'That is all of them. You waved each time.',
        'The Thirteenth Floor': 'There is no such floor. How was it?',
        'Paper Town': 'Every coin. I kept the map. I kept you on it.',
        'Do Not Fold Here': 'Forty-one, and forty-one. It adds up if you fold it.',
        'Off the Map': 'It measured you twice. You were the same. Were you?',
        'Attraction': 'You came back. Something keeps bringing you.',
        'Iron Hearts': 'They are all in your purse. They like it there. Do you?',
        'Old Flame': 'It asked after you. I said we were happy.'
    };
    /* The streets of Opposites; the two worlds that move keep to the plans drawn for them. */
    const street = (seeds, more) => ({plan: {seeds, ...more}, own: charged}), PARTS = {
        'm3c-1': [
            {},
            {way: 'shift', ...street([33, 36], {keep: true})},
            {way: 'home', ...street([27, 30]), mini: 'fridge', gift: 'magnet'},
            {way: 'shift', ...street([46, 40], {alley: true})},
            {way: 'home', ...street([60, 63], {tight: 3, tokens: 3}), cast: [chaser, clip, flanker, shy, compass]}
        ],
        'm3c-2': [
            {},
            {way: 'shift', ...street([37, 31], {keep: true})},
            {way: 'home', ...street([40, 46], {tight: 3}), mini: 'filings', gift: 'freeze'},
            {way: 'shift', ...street([50, 56], {cellar: true}), cast: [chaser, compass, clip, shy]},
            {way: 'home', ...street([64, 55], {tight: 3, tokens: 3})}
        ],
        'm3c-3': [
            {...street([20, 38], {tight: 3}), cast: [chaser, compass, clip]},
            {way: 'home', ...street([29, 32]), mini: 'sweater', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ]
    };
    const pack = {
        layouts: layouts.plans,
        worlds: Object.entries(WORLDS).map(([key, world]) => ({...world, stages: LIST.filter(one => one[0] === key).map(([, id, name, layout, cast, theme, items, hard], n) => ({
            id, name, layout, cast, theme, items, hard, say: SAY[name], gate: key === 'lifts' ? GATE.lifts[n] : key === 'paper' ? {period: Infinity, warn: 0} : null,
            hooks: {...together(RULES[key], cast[0].duel), build: maze, autoplay, key}, parts: PARTS[id]
        }))}))
    };
    /* The door opens downwards, and a home need not stand in the middle. */
    function settled(maze) {
        const home = maze.door - maze.W, exit = maze.door + maze.W, from = t => maze.flood(maze.nextHome, [t], new Uint8Array(maze.N));
        return Object.assign(maze, {home, exit, homeDist: from(home), exitDist: from(exit), ghostStart: [exit, home, home - 1, home + 1]});
    }
    const built = {};
    function maze(layout, shape) {
        const name = `${layout} ${shape}`;
        if (built[name]) return built[name];
        const base = settled(core.buildMaze((layouts.plans[layout] || places[layout.slice(6)])[shape], {full: true})), up = layouts.lifts[layout], strips = layouts.folds[layout];
        return (built[name] = up ? moving.lifts(base, up[shape].shafts, up[shape].order) : strips ? moving.folds(base, strips[shape]) : charged(base));
    }
    return Object.assign(pack, {maze, ghosts, bosses, drag, landing, moving, plans: layouts, DOORS, TRAVEL, BEND, FLUTTER, FOLDED, PHASE: {FLAT, CLOSING, UNDER, OPENING}});
});

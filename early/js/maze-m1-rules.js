/*
 * Pack M1 of aMAZEment: The Laundromat, Low Tide, Lost Mail. Worlds, street plans, neighbours, bosses and the one rule each world has.
 * Pure rules, also for node; pictures and sounds are in js/maze-m1-view.js. How packs work: js/maze-packs.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js'), require('./maze-attacks.js'), require('./maze-planner.js'), require('./maze-minis.js').tools); else root.MazePacks.add('m1', make(root.PacmanCore, root.MazeAttacks, root.MazePlanner, root.MazeMinis.tools));
})(typeof self !== 'undefined' ? self : this, function (core, attacks, planner, tools) {
    'use strict';
    const {DX, DY, reverse} = core;
    const shapeOf = maze => maze.W === 27 ? 'wide' : 'tall', near = (game, a, b) => game.maze.dist[a * game.maze.N + b];
    const anger = game => game.boss ? game.boss.max - game.boss.hp : 0;
    const once = make => { const made = new WeakMap(); return (stage, maze) => { if (!made.has(maze.open)) made.set(maze.open, make(stage, maze)); return made.get(maze.open); }; };

    /* ---------- The Laundromat: drums in the maze turn a quarter, and whoever is inside comes along ---------- */

    const LOAD = 7, SHAKE = 1.5, SPIN = 0.45; // seconds between two turns, of warning, and of turning
    /* DRUMS[plan][shape]: middle x, middle y, the sides that are open at first (0 up, 1 left, 2 down, 3 right), and which way it turns. */
    const DRUMS = {
        delicates: {wide: [[23, 6, [0, 1, 3], -1], [6, 5, [0, 3], 1], [9, 12, [0, 2], -1], [21, 12, [0, 1, 3], 1]], tall: [[13, 15, [0, 3], -1], [10, 3, [0, 1, 3], 1], [5, 15, [0, 3], -1]]},
        mixedload: {wide: [[19, 3, [0, 2], -1], [8, 9, [0, 3], 1], [14, 10, [0, 3], -1], [12, 3, [0, 2], 1], [20, 10, [0, 3], -1]], tall: [[11, 14, [0, 3], -1], [13, 5, [0, 3], 1], [5, 3, [0, 2], -1]]},
        longcycle: {wide: [[11, 9, [0, 1, 3], -1], [17, 6, [0, 2], 1], [3, 3, [0, 3], -1], [5, 12, [0, 2], 1]], tall: [[13, 15, [0, 2], -1], [9, 3, [0, 1, 3], 1], [7, 13, [0, 3], -1]]},
        'place-bigload': {wide: [[10, 3, [0, 2], 1], [16, 3, [0, 1, 3], -1], [4, 7, [1, 3], -1], [22, 7, [0, 1, 2], 1], [10, 12, [0, 1, 3], -1], [16, 12, [1, 2], 1]], tall: [[5, 4, [0, 2, 3], 1], [11, 4, [1, 2], -1], [5, 15, [0, 1], -1], [11, 15, [0, 1, 2], 1]]} // the boss's own place
    };
    const placedDrum = maze => ([x, y, arms, way]) => ({x, y, arms, way, mid: maze.id(x, y), tiles: [0, 1, 2, 3].map(d => maze.id(x + DX[d], y + DY[d]))});
    /* A street nobody drew: a drum on every crossing that can bear one, so that in no quarter anybody is shut in or cut off. */
    function installed(maze) {
        const rnd = core.random(planner.seedOf(maze)), ARMS = [[0, 3], [0, 1, 3], [0, 2]], drums = [];
        for (const t of planner.crossings(maze)) if (!roofed(maze, t)) for (let k = 0; k < 9; k++) {
            const one = placedDrum(maze)([t % maze.W, (t / maze.W) | 0, ARMS[(rnd() * 3) | 0], rnd() < 0.5 ? 1 : -1]);
            if (roomy(maze, fitted(maze, [...drums, one]))) { drums.push(one); break; }
        }
        return drums;
    }
    /* The house is drawn over the tiles around and above its door. */
    const roofed = (maze, t) => { const x = Math.abs(t % maze.W - maze.door % maze.W), y = (maze.door / maze.W | 0) - (t / maze.W | 0); return x < 5 && y > -3 && y < 5; };
    function roomy(maze, {at, mazes}) {
        for (const one of mazes) for (let t = 0; t < maze.N; t++) {
            if (!maze.floor[t]) continue;
            const spot = at.get(t), shut = spot && spot[1] >= 0 && one.next[t * 4 + reverse(spot[1])] < 0;
            if (maze.portal[t] < 0 && [0, 1, 2, 3].filter(d => one.next[t * 4 + d] >= 0).length < (shut ? 1 : 2)) return false;
            if (!shut && one.dist[maze.start * maze.N + t] === 255 || one.dist[t * maze.N + maze.start] === 255) return false;
        }
        return true;
    }
    /* Each drum with its tiles, and the maze for each quarter. A side that is shut can be left outwards, never entered. */
    const laundry = once((stage, maze) => fitted(maze, stage.plan ? installed(maze) : DRUMS[stage.layout][shapeOf(maze)].map(placedDrum(maze))));
    function fitted(maze, drums) {
        const at = new Map();
        for (const drum of drums) { at.set(drum.mid, [drum, -1]); drum.tiles.forEach((t, d) => at.set(t, [drum, d])); }
        const mazes = [0, 1, 2, 3].map(quarter => core.rewire(maze, (t, d, n) => {
            const to = at.get(n), from = at.get(t);
            if (to && to[1] < 0) return isOpen(to[0], quarter, reverse(d)) ? n : -1;
            if (from && from[1] < 0) return isOpen(from[0], quarter, d) ? n : -1;
            return to && !isOpen(to[0], quarter, to[1]) ? -1 : n;
        }));
        const pair = []; for (const one of mazes) one.pair = pair; // where each sock's friend is
        return {drums, at, mazes};
    }
    const isOpen = (drum, quarter, side) => drum.arms.some(arm => ((arm + drum.way * quarter + 8) & 3) === side);
    /* A quarter turn for one drum, for everybody inside and the way they are going. The coin in the middle stays where it is. */
    function carry(game, drum) {
        const turn = d => (d + drum.way + 4) & 3;
        const ride = who => {
            const side = drum.tiles.indexOf(who.t);
            if (side < 0 && who.t !== drum.mid) return false;
            if (side >= 0) who.t = drum.tiles[turn(side)];
            who.d = turn(who.d); who.ride = drum;
            return true;
        };
        if (ride(game.pac)) { game.pac.want = turn(game.pac.want); game.emit('ride', {t: game.pac.t}); }
        for (const g of game.ghosts) if ((g.state === 'hunt' || g.state === 'leave') && !g.away && ride(g)) { g.hold = Math.max(g.hold, SPIN); if (g.boss && !g.scared) game.daze(g, 2.6); }
    }
    const washing = {
        placed(game) {
            const {mazes} = laundry(game.stage, game.maze);
            game.wash = {quarter: 0, left: LOAD, spin: 0, warned: false, again: 0, ...game.wash, socks: game.wash ? game.wash.socks : 0, treat: null};
            Object.assign(game.wash, {left: LOAD, spin: 0, warned: false, again: 0}); game.pac.ride = null; for (const g of game.ghosts) g.ride = null;
            game.shift(mazes[game.wash.quarter]);
        },
        tick(game, dt) {
            const {wash} = game, {drums, mazes} = laundry(game.stage, game.maze);
            wash.treat = game.fruit;
            for (const g of game.ghosts) if (g.kind.look === 102) for (const other of game.ghosts) if (other !== g && other.kind.look === 102) game.maze.pair[g.i] = other.state === 'hunt' ? other.t : game.pac.t;
            if (wash.spin > 0 && (wash.spin -= dt) <= 0) { game.pac.ride = null; for (const g of game.ghosts) g.ride = null; }
            wash.left -= dt;
            if (!wash.warned && wash.left < SHAKE) { wash.warned = true; game.emit('drum-warn'); }
            if (wash.left > 0) return;
            if (game.stage.waits?.(game, mazes[(wash.quarter + 1) & 3], drums)) { wash.left = 0; return; }
            for (const drum of drums) carry(game, drum);
            wash.quarter = (wash.quarter + 1) & 3; wash.spin = SPIN; game.shift(mazes[wash.quarter]);
            wash.left = wash.again > 0 ? 1.1 : LOAD; wash.warned = wash.again > 0; if (wash.again > 0) wash.again--;
            game.emit('drum');
        },
        stride: game => game.pac.ride ? 0.001 : 1,
        mazeAt(game, later) {
            const {wash} = game, {mazes} = laundry(game.stage, game.maze), turns = later < wash.left ? 0 : 1 + Math.floor((later - wash.left) / LOAD);
            return mazes[(wash.quarter + turns) & 3];
        },
        /* The treat of this world is one sock. The second one makes a pair, which nobody here has seen before. */
        arrived(game) {
            const {wash} = game;
            if (!wash.treat || game.fruit || wash.treat.t !== game.pac.t) return;
            wash.treat = null;
            if (++wash.socks === 2) { game.addScore(2000); game.emit('pair', {points: 2000, t: game.pac.t, say: 'A pair. This has never happened before.'}); }
        }
    };
    /* The two socks look for each other. When they meet they stand still for a moment, and are quicker afterwards. */
    const sock = (name, base, step) => ({
        key: `sock${base}`, name, nick: name, look: 102, base, speed: 0.93, corner: base, note: 'Has lost somebody. Is happier when they meet.',
        target(maze, tile, pac, dir, lead, i) { return maze.dist[tile * maze.N + pac] < 8 || !maze.pair ? core.ghostTarget(maze, base, tile, pac, dir, lead, false) : maze.pair[i] ?? pac; },
        think(game, g, dt) {
            const other = game.ghosts.find(one => one !== g && one.kind.look === 102);
            g.clock -= dt; g.boost = g.clock > 0 && g.clock < 8 ? 1.12 : 1;
            if (!other || other.state !== 'hunt' || other.scared || g.clock > 0 || near(game, g.t, other.t) > 1) return;
            for (const one of [g, other]) { one.hold = 1.3; one.clock = 9.3; }
            game.emit('socks', {t: g.t});
        }
    });
    const LAUNDRY = {
        johns: {key: 'johns', name: 'Long Johns', nick: 'Long Johns', look: 100, base: 0, speed: 0.98, note: 'Somebody\u2019s legs, without the somebody.', habit: ['roll', {look: 'sock', speed: 7}]},
        coat: {key: 'coat', name: 'Good Coat', nick: 'The Good Coat', look: 101, base: 1, speed: 0.92, note: 'Wants to be worn. By you.', habit: ['puddle', {look: 'lint', stay: 5}, 0.4]},
        left: sock('Left', 2), right: sock('Right', 3),
        jumper: {key: 'jumper', name: 'Jumper', nick: 'Jumper', look: 103, base: 3, speed: 0.9, note: 'It does what it is called.', habit: ['leap', {lead: 5, tell: 1.4}, 1.4]}
    };
    const bigLoad = {
        key: 'bigload', name: 'Spin Cycle', nick: 'Spin Cycle', look: 'bigload', boss: true, hp: 5, speed: 0.84, base: 0, restless: true, rest: 4.4,
        note: 'Take a token, then snap. If it rides in a drum it gets dizzy.',
        acts: [['m1suds', {look: 'suds', tell: 1.15, reach: 4, speed: 6}], ['m1spin', {}, 1.2], ['both', {look: 'sock', speed: 7.5}]],
        think(game, g) { g.boost = 1 + 0.06 * anger(game); }, fight: {}
    };
    const ACTS = {
        /* The drum nearest to the runner boils over, out of the sides that are open. */
        m1suds(game, g, o) {
            const {drums} = laundry(game.stage, game.maze), drum = drums.slice().sort((a, b) => near(game, a.mid, game.pac.t) - near(game, b.mid, game.pac.t))[0];
            return game.wash.left > o.tell + 1 && near(game, drum.mid, game.pac.t) < 9 && attacks.wave(game, {t: drum.mid, i: g.i}, o);
        },
        /* It shakes, and every drum turns before its time, twice. */
        m1spin(game, g) {
            const {wash} = game;
            if (wash.left < 3 || wash.again > 0) return false;
            Object.assign(wash, {left: 1.2, warned: true, again: 1}); game.emit('drum-warn', {i: g.i, t: g.t});
            return true;
        }
    };

    /* ---------- Low Tide: the sea comes and goes; what was a wall is a way while it is in ---------- */

    const EBB = 8, FLOOD = 7, RISE = 1.8; // seconds of low water, of high water, and of warning before each change
    const SEA = 0.35; // how high the water comes on the ground's own scale
    /* BARS[plan][shape]: breakwaters, each a list of tiles. */
    const BARS = {
        springtide: {wide: [[[12, 5], [12, 6]], [[21, 7], [22, 7]], [[10, 12], [10, 13]], [[2, 5], [3, 5], [4, 5]], [[16, 5], [16, 6]], [[10, 3], [11, 3]], [[14, 7], [15, 7]], [[21, 3], [22, 3]]], tall: [[[5, 11], [6, 11]], [[7, 12], [7, 13]], [[2, 17], [3, 17]], [[13, 2], [13, 3], [13, 4], [13, 5], [13, 6]], [[13, 12], [13, 13]]]},
        neaptide: {wide: [[[3, 7], [3, 8], [3, 9], [3, 10]], [[8, 8], [9, 8]], [[21, 11], [21, 12], [21, 13]], [[22, 4], [23, 4], [24, 4]], [[12, 7], [12, 8], [12, 9]], [[15, 8], [15, 9]]], tall: [[[9, 8], [9, 9], [9, 10], [8, 10]], [[3, 15], [3, 16]], [[7, 15], [7, 16]], [[13, 6], [13, 7], [13, 8]], [[11, 6], [11, 7], [10, 7]]]},
        bathtime: {wide: [[[14, 10], [14, 11]], [[11, 2], [11, 3], [12, 3], [13, 3], [14, 3]], [[16, 10], [16, 11]], [[19, 5], [20, 5], [21, 5]], [[19, 7], [20, 7], [21, 7]], [[22, 10], [22, 11]], [[1, 8], [1, 9], [2, 9], [3, 9], [4, 9]], [[4, 12], [4, 13]]], tall: [[[4, 7], [5, 7]], [[13, 15], [14, 15]], [[3, 12], [3, 13], [3, 14]], [[3, 9], [3, 10]], [[10, 1], [11, 1], [11, 2], [11, 3]], [[13, 9], [13, 10]], [[9, 8], [10, 8]]]},
        'place-duck': {wide: [[[2, 6], [2, 7]], [[24, 6], [24, 7]], [[4, 2], [4, 3], [4, 4]], [[22, 2], [22, 3], [22, 4]], [[2, 10], [3, 10], [4, 10], [5, 10]], [[21, 10], [22, 10], [23, 10], [24, 10]]], tall: [[[3, 2], [3, 3], [3, 4]], [[13, 2], [13, 3], [13, 4]], [[7, 1], [8, 1], [9, 1]], [[2, 7], [3, 7]], [[13, 7], [14, 7]]]}
    };
    const LAND = {springtide: 1.2, neaptide: 4.1, bathtime: 2.3, 'place-duck': 5.2};
    /* The height of the ground at a place, in tiles. The picture draws the waterline along it. */
    const height = (plan, x, y) => Math.sin(x * 0.52 + LAND[plan]) + Math.sin(y * 0.61 + x * 0.19 + LAND[plan] * 1.7) + 0.35;
    const coast = once((stage, maze) => {
        const bar = new Uint8Array(maze.N), low = new Uint8Array(maze.N);
        if (stage.plan) for (const run of planner.loose(maze, 7)) for (const t of run) bar[t] = 1; else for (const tiles of BARS[stage.layout][shapeOf(maze)]) for (const [x, y] of tiles) bar[maze.id(x, y)] = 1;
        for (let t = 0; t < maze.N; t++) if (maze.floor[t] && (bar[t] || height(stage.layout, t % maze.W, (t / maze.W) | 0) < SEA)) low[t] = 1;
        return {bar, low, mazes: [core.rewire(maze, (t, d, n) => bar[n] && !bar[t] ? -1 : n), core.rewire(maze, (t, d, n) => n)]};
    });
    const wet = (game, who) => game.tide.high && coast(game.stage, game.maze).low[who.t] === 1;
    function tideTurns(game, high, left) {
        Object.assign(game.tide, {high, left, warned: false}); game.shift(coast(game.stage, game.maze).mazes[high ? 1 : 0]); game.emit(high ? 'tide-in' : 'tide-out');
    }
    const sea = {
        placed(game) { game.tide = {high: false, left: EBB, warned: false, treat: null}; game.shift(coast(game.stage, game.maze).mazes[0]); },
        tick(game, dt) {
            const {tide} = game;
            tide.treat = game.fruit; tide.left -= dt;
            if (!tide.warned && tide.left < RISE) { tide.warned = true; game.emit('tide-warn'); }
            if (tide.left <= 0 && game.stage.waits?.(game, coast(game.stage, game.maze).mazes[tide.high ? 0 : 1])) tide.left = 0;
            else if (tide.left <= 0) tideTurns(game, !tide.high, tide.high ? EBB : FLOOD);
        },
        stride: game => wet(game, game.pac) ? 0.72 : 1,
        wade(game, t, later) { const {tide} = game; return coast(game.stage, game.maze).low[t] && (later < tide.left) === tide.high ? 0.72 : 1; },
        tread: (game, g) => { const inside = wet(game, g), {swims = 0.58, walks = 1} = g.kind; return inside ? swims : walks; },
        mazeAt(game, later) {
            const {tide} = game, {mazes} = coast(game.stage, game.maze);
            return mazes[(later < tide.left ? tide.high : later < tide.left + (tide.high ? EBB : FLOOD) ? !tide.high : tide.high) ? 1 : 0];
        },
        /* The treat is a bath plug. Whoever takes it has pulled it out. */
        arrived(game) {
            const {tide} = game;
            if (!tide.treat || game.fruit || tide.treat.t !== game.pac.t) return;
            tide.treat = null; tideTurns(game, false, EBB + 4); game.emit('plug', {t: game.pac.t, say: 'You pulled the plug. Somebody will notice.'});
        }
    };
    const SHORE = {
        lodger: {key: 'lodger', name: 'Hermit', nick: 'The Lodger', look: 120, base: 0, note: 'Moved in this morning. It is not its teapot.', habit: ['line', {look: 'gust', tell: 1.1, reach: 5}]},
        boots: {key: 'boots', name: 'Wellingtons', nick: 'Wellingtons', look: 121, base: 1, speed: 0.96, note: 'Full to the top. They keep walking.', habit: ['puddle', {look: 'brine', stay: 5}, 0.4]},
        gull: {key: 'gull', name: 'Gull', nick: 'The Gull', look: 122, base: 2, speed: 0.94, swims: 1, note: 'Has never once gotten wet. Wants your lunch.', habit: ['lob', {look: 'chip', lead: 4, stay: 0.8}, 0.5]},
        parasol: {key: 'parasol', name: 'Parasol', nick: 'Parasol', look: 123, base: 3, swims: 1.22, walks: 0.72, note: 'Slow on the sand. Not in the sea.', habit: ['wave', {look: 'ring', reach: 3, tell: 1.2}]},
        door: {key: 'door', name: 'Number 14', nick: 'Number 14', look: 124, base: 0, corner: 3, swims: 0.3, speed: 0.98, note: 'A front door. The house is further out.', habit: ['lie', {look: 'token'}, 0.4]}
    };
    const duck = {
        key: 'duck', name: 'The Duck', nick: 'The Duck', look: 'duck', boss: true, hp: 5, speed: 0.84, base: 0, restless: true, rest: 4.2, swims: 1.06, walks: 0.86,
        note: 'Take a token, then snap. When the swell comes, stand on the boards.',
        acts: [['m1swell', {look: 'swell', tell: 1.5, speed: 8}, 0.9], ['m1dive', {lead: 6, tell: 1.3}, 1.3], ['roll', {look: 'soap', speed: 8, bounces: 1}]],
        think(game, g) { g.boost = 1 + 0.05 * anger(game); }, fight: {}
    };
    Object.assign(ACTS, {
        /* One long wave across the board. It takes the low streets near the runner, column by column, and leaves the boards alone. */
        m1swell(game, g, o) {
            const {maze, pac} = game, {low} = coast(game.stage, maze), row = (pac.t / maze.W) | 0, fromLeft = pac.t % maze.W > maze.W / 2;
            let shore = 99;
            for (let t = 0; t < maze.N; t++) if (maze.floor[t] && !low[t]) shore = Math.min(shore, near(game, pac.t, t));
            if (shore > 4) return false;
            const h = attacks.take(game, 'line', o.look, g, o.tell, 0.3);
            if (!h) return false;
            for (let step = 0; step < maze.W; step++) for (let y = Math.max(0, row - 3); y <= Math.min(maze.H - 1, row + 3); y++) {
                const t = maze.id(fromLeft ? step : maze.W - 1 - step, y);
                if (low[t] && maze.portal[t] < 0) attacks.add(h, t, step / o.speed);
            }
            if (h.count < 6) { h.on = false; return false; }
            game.emit('tell-line', {t: h.tiles[0], i: g.i, look: o.look});
            return true;
        },
        /* Under water it goes, and comes up where the runner is about to be. */
        m1dive: (game, g, o) => wet(game, g) && attacks.ACTS.leap(game, g, o)
    });

    /* ---------- Lost Mail: parcels, doors with the same sign, and streets that open when something arrives ---------- */

    const LOAD_PACE = 0.86;
    /* CUTS[plan][shape]: streets behind a shutter. The first opens with the first sign, and so on. */
    const CUTS = {
        firstpost: {wide: [[[6, 2], [6, 3]], [[12, 8], [13, 8]], [[14, 6], [14, 7]], [[4, 7], [4, 8], [4, 9]]], tall: [[[5, 3], [6, 3]], [[8, 7], [9, 7]], [[11, 5], [12, 5]]]},
        secondclass: {wide: [[[13, 6], [14, 6]], [[10, 8], [10, 9], [10, 10], [10, 11], [11, 11]], [[20, 2], [20, 3]], [[22, 7], [22, 8], [22, 9]]], tall: [[[8, 4], [8, 5]], [[10, 11], [10, 12]], [[12, 11], [12, 12]], [[13, 7], [13, 8], [13, 9]]]},
        returntosender: {wide: [[[9, 7], [9, 8], [10, 8]], [[11, 4], [11, 5], [11, 6]], [[23, 5], [24, 5]], [[17, 12], [17, 13]]], tall: [[[4, 13], [4, 14], [4, 15]], [[13, 9], [13, 10], [13, 11]], [[11, 8], [12, 8]], [[10, 9], [10, 10]]]},
        'place-postmaster': {wide: [[[13, 2], [13, 3]], [[6, 8], [7, 8], [8, 8]], [[18, 7], [19, 7], [20, 7]], [[13, 12], [13, 13]]], tall: [[[8, 2], [8, 3]], [[2, 9], [3, 9]], [[13, 9], [14, 9]], [[5, 13], [6, 13], [7, 13]]]}
    };
    const apart = (maze, a, b) => maze.dist[a * maze.N + b];
    /* Where the shutters are, and for each sign (0 round, 1 pointed, 2 square, 3 crossed) its parcel and its door. */
    const office = once((stage, maze) => {
        const behind = new Int8Array(maze.N).fill(-1), cuts = stage.plan ? planner.loose(maze, stage.mini ? 2 : 3) : CUTS[stage.layout][shapeOf(maze)].map(tiles => tiles.map(([x, y]) => maze.id(x, y)));
        cuts.forEach((tiles, sign) => tiles.forEach(t => { behind[t] = sign; }));
        const mazes = new Map(), ways = open => { // open is a set of signs, as bits
            if (!mazes.has(open)) mazes.set(open, core.rewire(maze, (t, d, n) => behind[n] >= 0 && behind[t] !== behind[n] && !(open & 1 << behind[n]) ? -1 : n));
            return mazes.get(open);
        };
        const shut = ways(0), free = t => maze.pellets[t] === 1 && behind[t] < 0 && maze.portal[t] < 0 && !maze.tunnel[t] && apart(shut, maze.start, t) < 255 && t !== maze.fruit, wall = t => t >= 2 * maze.W && maze.rows[(t / maze.W | 0) - 1][t % maze.W] === '#';
        const rnd = core.random(stage.layout.length * 97 + maze.W), doors = [], homes = [];
        const pick = (taken, fits, gap) => {
            for (; gap > 2; gap--) { const all = []; for (let t = 0; t < maze.N; t++) if (free(t) && fits(t) && apart(shut, maze.start, t) > 3 && taken.every(o => apart(shut, o, t) >= gap)) all.push(t); if (all.length) return all[rnd() * all.length | 0]; }
            return maze.fruit;
        };
        cuts.forEach(() => doors.push(pick([...doors, maze.exit], wall, 9)));
        cuts.forEach((_, sign) => homes.push(pick([...homes, ...doors], t => apart(shut, doors[sign], t) > 8, 6)));
        return {behind, cuts, doors, homes, ways};
    });
    const LIES = 0, HELD = 1, DONE = 2;
    const reopen = game => { const {parcels} = game.mail; let open = 0; for (let sign = 0; sign < parcels.length; sign++) if (parcels[sign] === DONE) open |= 1 << sign; game.shift(office(game.stage, game.maze).ways(open)); };
    const mail = {
        placed(game) {
            const {cuts} = office(game.stage, game.maze);
            if (game.mail?.part !== game.part) game.mail = {part: game.part, parcels: cuts.map(() => LIES), held: -1, knocked: -1};
            const {parcels} = game.mail;
            for (let sign = 0; sign < parcels.length; sign++) if (parcels[sign] === HELD) parcels[sign] = LIES; // it goes back to where it lay
            game.mail.held = -1; reopen(game);
        },
        arrived(game) {
            const {mail: post, pac} = game, {doors, homes} = office(game.stage, game.maze), {parcels} = post;
            if (post.held < 0) {
                const sign = homes.findIndex((t, n) => t === pac.t && parcels[n] === LIES);
                if (sign >= 0) { post.held = sign; parcels[sign] = HELD; game.emit('parcel', {t: pac.t}); }
                return;
            }
            const at = doors.indexOf(pac.t);
            if (at < 0) { post.knocked = -1; return; }
            if (at !== post.held) { if (post.knocked !== at) game.emit('wrong-door', {t: pac.t}); post.knocked = at; return; }
            parcels[at] = DONE; post.held = -1; game.addScore(500); game.emit('delivered', {points: 500, t: pac.t, sign: at}); reopen(game);
            if (game.boss && !game.pellets[pac.t]) { game.pellets[pac.t] = 2; game.left++; post.tip = pac.t; } // a token, for the trouble
            if (!game.boss && parcels.every(one => one === DONE)) game.emit('post-done', {t: pac.t, say: 'Everything has arrived. Nothing was sent.'});
        },
        tick(game) { // a tip is given once: it does not grow back on the doorstep
            const {tip} = game.mail;
            if (tip >= 0) for (let i = game.regrow.length; i--;) if (game.regrow[i].t === tip) game.regrow.splice(i, 1);
        },
        stride: game => game.mail.held >= 0 ? LOAD_PACE : 1,
        wade: game => game.mail.held >= 0 ? LOAD_PACE : 1,
        goals(game) { // the self-playing pilot: the boss while it is wrapped, a token, then the post
            const {doors, homes} = office(game.stage, game.maze), {parcels, held} = game.mail, out = [];
            if (game.boss) {
                for (const g of game.ghosts) if (g.boss && g.scared) return [g.t];
                for (let t = 0; t < game.maze.N; t++) if (game.pellets[t] === 2) out.push(t);
                if (out.length && held < 0) return out;
            }
            if (held >= 0) { out.push(doors[held]); return out; }
            for (let sign = 0; sign < parcels.length; sign++) if (parcels[sign] === LIES) out.push(homes[sign]);
            return out;
        }
    };
    const POST = {
        pigeon: {key: 'pigeon', name: 'Pigeon', nick: 'Pigeon', look: 140, base: 0, speed: 0.95, note: 'Used to do this job. Quicker when you carry something.', think(game, g) { g.boost = game.mail && game.mail.held >= 0 ? 1.07 : 1; }, habit: ['lob', {look: 'letter', lead: 4, stay: 0.7}, 0.5]},
        clerk: {key: 'clerk', name: 'Next Window', nick: 'Next Window', look: 141, base: 1, speed: 0.94, note: 'It is always the next window.', habit: ['puddle', {look: 'ink', stay: 5}, 0.4]},
        string: {key: 'string', name: 'String', nick: 'String', look: 142, base: 2, speed: 0.97, note: 'Would like to tie something.', habit: ['trail', {look: 'knot', stay: 2.6, length: 5, slow: true}, 0]},
        parcel: {
            key: 'notaparcel', name: 'Not a Parcel', nick: 'Not a Parcel', look: 143, base: 0, speed: 0.96, corner: 3, note: 'Sits still until you are close. No sign on it.', restless: true,
            think(game, g) {
                const far = near(game, g.t, game.pac.t);
                if (g.sits) { if (far > 4) { g.hold = 0.05; return; } g.sits = false; g.clock = 0; g.hold = 0.55; game.emit('tell', {i: g.i}); }
                else if (g.clock > 9 && far > 7 && g.p === 0) g.sits = true;
            },
            step(game, g) { if (g.state !== 'hunt' || g.scared) g.sits = false; g.clock++; }
        }
    };
    const postmaster = {
        key: 'postmaster', name: 'The Postmaster', nick: 'The Postmaster', look: 'postmaster', boss: true, hp: 5, speed: 0.84, base: 0, restless: true, rest: 4.3,
        note: 'Take a token, then snap. Every parcel you deliver earns one more.',
        acts: [['m1stamp', {look: 'stamp', tell: 1.2, stay: 0.4}, 0.8], ['m1letters', {look: 'letter', tell: 1, speed: 7.5}, 0.7], ['m1recall', {}, 0.9]],
        think(game, g) { g.boost = 1 + 0.06 * anger(game); }, fight: {}
    };
    Object.assign(ACTS, {
        /* Three stamps along the way the runner is going, one after the other. */
        m1stamp(game, g, o) {
            let hit = false;
            for (let k = 0; k < 3; k++) { const to = attacks.ahead(game, 2 + k * 3); if (game.maze.portal[to] < 0) hit = attacks.lob(game, g, to, {...o, wide: k === 1, lag: k * 0.4}) || hit; }
            return hit;
        },
        /* The letter slots of the two doors nearest to the runner open, and something comes out. */
        m1letters(game, g, o) {
            const {doors} = office(game.stage, game.maze), {pac} = game, close = doors.filter(t => near(game, t, pac.t) > 2 && near(game, t, pac.t) < 12).sort((a, b) => near(game, a, pac.t) - near(game, b, pac.t)).slice(0, 2);
            let hit = false;
            for (const t of close) {
                let way = -1, least = 255;
                for (let d = 0; d < 4; d++) { const n = game.maze.next[t * 4 + d]; if (n >= 0 && game.maze.next[n * 4 + d] >= 0 && near(game, n, pac.t) < least) { least = near(game, n, pac.t); way = d; } }
                if (way >= 0) hit = attacks.roll(game, {t, i: g.i}, way, o) || hit;
            }
            return hit;
        },
        /* Return to sender: the last street to open closes again, and its parcel lies where it lay. */
        m1recall(game, g) {
            const {parcels} = game.mail, done = parcels.lastIndexOf(DONE);
            if (done < 0) return false;
            parcels[done] = LIES; reopen(game); game.emit('recall', {t: office(game.stage, game.maze).homes[done], i: g.i, say: 'Returned to sender.'});
            return true;
        }
    });

    /* ---------- Mini bosses, one for each level. What an entry is: js/maze-minis.js ---------- */

    const {far, who, hit, spots, spread, knock, mini, farthest} = tools;
    const rest = (game, g, seconds) => { game.daze(g, seconds); g.stun = seconds + 1; };
    const MINIS = {
        /* Folds out as soon as it sees you, and then it cannot stop. */
        board: {
            hp: 3,
            kind: mini({
                key: 'board', name: 'Ironing Board', nick: 'Ironing Board', speed: 0.8,
                think(game, g, dt) { g.clock -= dt; if (g.run) game.den.ran += dt; },
                spot(game, g) {
                    const way = g.clock > 0 || g.stun > 0 ? -1 : game.sight(g.t, game.pac.t, 14); if (way < 0) return false;
                    Object.assign(g, {d: way, hold: 0.65, run: true, boost: 2.1, clock: 2.2, turn: false}); game.den.ran = 0; game.emit('tell', {i: g.i}); return true;
                },
                crash(game, g) { if (game.den.ran > 0.2) { knock(game, g, 2.2); game.emit('folded', {t: g.t}); } }
            }),
            stage: {
                placed(game) { game.den = {ran: 0}; }, tame: (game, g) => g.daze > 0.3,
                goals(game) { // the pilot shows itself down a long street, and then turns off
                    const g = who(game), {maze} = game; if (g.run || g.stun > 0) return [farthest(game, g.t)];
                    const out = []; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && far(game, g.t, t) > 5 && far(game, g.t, t) < 12 && game.sight(g.t, t, 12) >= 0) out.push(t); return out.length ? out : [farthest(game, g.t)];
                }
            }
        },
        /* Two of them, and they come from both sides. Be gone when they arrive. */
        cuff: {
            hp: 2,
            other: mini({ // walks round to the side where the first one is not
                key: 'cuff2', name: 'Cuff Links', nick: 'Cuff Links', speed: 0.96,
                target(maze, tile, pac, dir, lead) {
                    const {dist, N} = maze; if (dist[tile * N + pac] < 6) return pac;
                    let best = -1, to = pac; for (let t = 0; t < N; t++) if (maze.floor[t] && dist[pac * N + t] === 5 && dist[lead * N + t] < 255 && dist[lead * N + t] > best) { best = dist[lead * N + t]; to = t; } return to;
                }
            }),
            kind: mini({key: 'cuff', name: 'Cuff Links', nick: 'Cuff Links', speed: 0.9}),
            stage: {
                placed(game) { game.den = {}; },
                tick(game) {
                    const [a, b] = game.ghosts, p = game.position(a), q = game.position(b); if (a.stun > 0 || b.stun > 0 || a.state !== 'hunt' || b.state !== 'hunt') return;
                    if (core.gap(game.maze, p.x, p.y, q.x, q.y) > 1.1) return;
                    if (a.d === b.d && far(game, a.t, game.pac.t) > 4) { b.hold = Math.max(b.hold, 0.8); return; } // far from you they only walk behind each other
                    knock(game, a, 2.2); if (game.state === 'play') { rest(game, b, 2.2); b.flee = 6; } game.emit('linked', {t: a.t});
                },
                tame: (game, g) => g.daze > 0.4, goals: game => { const [a, b] = game.ghosts; return a.stun > 0 ? [farthest(game, a.t)] : [farthest(game, a.t, t => Math.abs(far(game, a.t, t) - far(game, b.t, t)) < 5)]; }
            }
        },
        /* A little of it stays behind at every corner. */
        soap: {
            hp: 3,
            kind: mini({
                key: 'soap', name: 'Last Bit of Soap', nick: 'Last Bit of Soap', speed: 0.93,
                step(game, g) {
                    const {den} = game; if (g.d === den.d) return;
                    den.d = g.d; den.foam[g.t] = 6; if (g.stun > 0 || ++den.worn < 11) return;
                    den.worn = 0; g.boost += 0.05; g.hold = 1.2; g.stun = 1.5; game.hurtMini(g.t); g.form = `soap${game.mini.max - game.mini.hp}`; game.emit('thinner', {t: g.t});
                }
            }),
            stage: {
                placed(game) { game.den = {d: -1, worn: 0, foam: new Float32Array(game.maze.N)}; const lost = game.mini.max - game.mini.hp; if (lost) who(game).form = `soap${lost}`; },
                tick(game, dt) { const {foam} = game.den; for (let t = 0; t < foam.length; t++) if (foam[t] > 0) foam[t] -= dt; },
                goals: game => [farthest(game, who(game).t)]
            }
        },
        /* Sand. The sea is looking for it. */
        castle: {
            hp: 3,
            kind: mini({key: 'castle', name: 'Sandcastle', nick: 'Sandcastle', speed: 0.95, swims: 0.7}),
            stage: {
                placed(game) { game.den = {soaked: 0}; },
                tick(game, dt) {
                    const g = who(game), {den} = game; if (g.stun > 0) return;
                    den.soaked = Math.max(0, den.soaked + (wet(game, g) ? dt : -dt)); if (den.soaked < 0.8) return;
                    den.soaked = 0; knock(game, g, 1.8); game.emit('washed', {t: g.t});
                },
                goals(game) { const g = who(game), {low} = coast(game.stage, game.maze); return [farthest(game, g.t, t => low[t] === 1 && far(game, game.pac.t, t) < 255)]; }
            }
        },
        /* It is not after you. It is after lunch. */
        pelican: {
            hp: 4,
            kind: mini({key: 'pelican', name: 'Pelican', nick: 'Pelican', speed: 0.98, swims: 0.9}),
            stage: {
                marks: spots(6), placed(game) { game.den = {fish: false}; },
                onMark(game, mark) { if (mark.on || game.den.fish) return; mark.on = true; mark.left = 9; game.den.fish = true; game.emit('fish', {t: mark.t}); },
                bump(game, g) { if (!game.den.fish) return false; game.den.fish = false; g.hold = 1.8; g.stun = 3; g.boost += 0.04; game.emit('fed', {t: g.t}); game.hurtMini(g.t); return true; },
                tame: game => game.den.fish,
                goals(game) { const g = who(game); if (g.stun > 0.6) return game.marks.filter(m => !m.on).map(m => m.t); return game.den.fish ? [g.t] : game.marks.filter(m => !m.on).map(m => m.t); }
            }
        },
        /* Goes left when you go right. It has never looked where. */
        mirror: {
            hp: 3,
            kind: mini({
                key: 'mirror', name: 'Bathroom Mirror', nick: 'Bathroom Mirror', speed: 1, walks: 1, swims: 1,
                step(game, g) { const mark = game.marks.find(m => m.t === g.t && !m.shut); if (!mark || g.stun > 0) return; mark.shut = true; game.den.todo.length = 0; knock(game, g, 1.8); game.emit('drained', {t: g.t}); }
            }),
            stage: {
                marks: spots(6), placed(game) { game.den = {todo: [], last: -1}; who(game).worn = true; },
                arrived(game) { const {den, pac} = game; if (den.last === pac.t) return; den.last = pac.t; if (who(game).stun <= 0) den.todo.push(reverse(pac.d)); if (den.todo.length > 2) den.todo.shift(); },
                walk(game, g) { const d = game.den.todo.shift(); if (d === undefined) return false; g.d = d; return game.maze.next[g.t * 4 + d] >= 0; },
                /* The pilot thinks for two: the shortest way that puts the other one on a drain. */
                autoplay(brain) {
                    let way = [], from = -1;
                    return game => {
                        const {maze, pac} = game, g = who(game), {next, N} = maze;
                        if (g.stun > 0 || game.ghosts.slice(1).some(o => o.state === 'hunt' && !o.scared && far(game, o.t, pac.t) < 5)) { way = []; from = -1; return brain(game); }
                        if (pac.t === from) return way[0] ?? brain(game);
                        if (way.length && next[from * 4 + way[0]] === pac.t) { way.shift(); from = pac.t; if (way.length) return way[0]; }
                        const drains = new Set(game.marks.filter(m => !m.shut).map(m => m.t)), seen = new Map([[pac.t * N + g.t, null]]), queue = [pac.t * N + g.t]; let end = -1;
                        for (let k = 0; k < queue.length && k < 9000 && end < 0; k++) {
                            const at = queue[k], p = (at / N) | 0, m = at % N;
                            for (let d = 0; d < 4 && end < 0; d++) {
                                const n = next[p * 4 + d]; if (n < 0) continue; const back = next[m * 4 + reverse(d)], o = back >= 0 ? back : m, to = n * N + o;
                                if (seen.has(to) || maze.dist[n * N + o] < 3) continue; seen.set(to, [at, d]); queue.push(to); if (drains.has(o)) end = to;
                            }
                        }
                        way = []; for (let at = end; at >= 0 && seen.get(at); at = seen.get(at)[0]) way.unshift(seen.get(at)[1]);
                        from = pac.t; return way.length ? way[0] : brain(game);
                    };
                },
                goals: game => [farthest(game, who(game).t)]
            }
        },
        /* Tied to a nail. It gives, and gives, and then it does not. */
        band: {
            hp: 4,
            kind: mini({
                key: 'band', name: 'Rubber Band', nick: 'Rubber Band', speed: 1.02,
                step(game, g) {
                    const {den} = game, long = far(game, den.nail, g.t);
                    if (g.worn) { if (g.t !== den.nail) return; g.worn = false; g.boost = 1; g.stun = 1.6; g.hold = 1.3; return; }
                    g.boost = 1.08 - 0.3 * long / den.long; if (long < den.long || g.stun > 0) return;
                    game.hurtMini(g.t); if (game.state !== 'play') return; g.worn = true; g.boost = 3; g.stun = 9; game.emit('snapped-back', {t: g.t});
                }
            }),
            stage: {
                placed(game) { game.den = {nail: -1, long: 15}; },
                tick(game) { const g = who(game), {den} = game; if (den.nail < 0) den.nail = g.t; },
                walk(game, g) { // home, along the way it is stretched
                    const {maze, den} = game; let best = 999; for (let d = 0; d < 4; d++) { const n = maze.next[g.t * 4 + d]; if (n >= 0 && maze.dist[n * maze.N + den.nail] < best) { best = maze.dist[n * maze.N + den.nail]; g.d = d; } } return best < 255;
                },
                tame: (game, g) => g.worn, goals: game => [farthest(game, game.den.nail < 0 ? who(game).t : game.den.nail)]
            }
        },
        /* Weighs everything. The hatch on the floor belongs to the plate a few steps on. */
        scales: {
            hp: 3,
            kind: mini({
                key: 'scales', name: 'Parcel Scales', nick: 'Parcel Scales', speed: 0.95,
                step(game, g) { const mark = game.marks.find(m => m.hatch === g.t && m.on); if (!mark || g.stun > 0) return; mark.on = false; mark.left = 0; mark.shut = true; g.boost += 0.04; knock(game, g, 2); game.emit('weighed', {t: g.t}); }
            }),
            stage: {
                /* Six plates, each with a hatch four steps away. */
                marks(maze) {
                    const out = [], all = spread(maze, 14);
                    for (const t of all) { if (out.length === 6 || out.some(m => m.hatch === t)) continue; const hatch = all.length && Array.from({length: maze.N}, (_, n) => n).find(n => tools.plain({maze}, n) && maze.dist[t * maze.N + n] === 4 && tools.lane(maze, n) && out.every(m => m.hatch !== n && m.t !== n)); if (hatch >= 0) out.push({t, hatch}); }
                    return out;
                },
                placed(game) { game.den = {over: null}; },
                onMark(game, mark) { if (mark.shut || mark.on) return; mark.on = true; mark.left = 3.4; game.emit('creak', {t: mark.hatch}); },
                arrived(game) { const over = game.marks.find(m => m.hatch === game.pac.t); if (over) game.den.over = over; },
                goals(game) {
                    const g = who(game), good = game.marks.filter(m => !m.shut), {over} = game.den; if (g.stun > 0) return [farthest(game, g.t)];
                    if (over && !over.shut && !over.on && far(game, game.pac.t, over.t) <= 4) return [over.t];
                    return good.some(m => m.on) ? [farthest(game, g.t)] : good.map(m => m.hatch);
                }
            }
        },
        /* Everything it sends, it sends to you. A pad that you have stepped on sends it back. */
        franker: {
            hp: 3,
            kind: mini({
                key: 'franker', name: 'Franking Machine', nick: 'Franking Machine', speed: 0.62,
                think(game, g, dt) {
                    g.clock -= dt; const {den} = game; if (den.wind > 0) { den.wind -= dt; g.hold = 0.05; if (den.wind <= 0) { den.mail.push({t: g.t, d: g.d, p: 0, back: false}); game.emit('posted', {t: g.t}); } }
                },
                spot(game, g) {
                    const way = g.clock > 0 || g.stun > 0 ? -1 : game.sight(g.t, game.pac.t, 16); if (way < 0 || far(game, g.t, game.pac.t) < 3) return false;
                    g.d = way; g.clock = 2.4; g.hold = 0.1; game.den.wind = 0.75; game.emit('tell', {i: g.i}); return true;
                }
            }),
            stage: {
                marks: spots(10), placed(game) { game.den = {mail: [], wind: 0}; },
                onMark(game, mark) { if (mark.on) return; mark.on = true; mark.left = 1e9; game.emit('padded', {t: mark.t}); },
                tick(game, dt) {
                    const {den, maze, pac} = game, g = who(game), at = game.position(pac), {W} = maze;
                    for (const one of den.mail) {
                        one.p += dt * (one.back ? 11 : 7.5);
                        while (one.p >= 1 && !one.gone) {
                            const n = maze.next[one.t * 4 + one.d]; one.p -= 1; if (n < 0) { one.gone = true; break; } one.t = n;
                            const pad = one.back ? null : game.marks.find(m => m.t === n && m.on);
                            if (pad) { pad.on = false; pad.left = 0; one.back = true; one.d = reverse(one.d); game.emit('returned', {t: n}); }
                        }
                        if (one.gone) continue;
                        const x = one.t % W + DX[one.d] * one.p, y = (one.t / W | 0) + DY[one.d] * one.p;
                        if (one.back) { const b = game.position(g); if (core.gap(maze, x, y, b.x, b.y) < 0.9 && g.stun <= 0) { one.gone = true; g.boost += 0.05; knock(game, g, 2); game.emit('refused', {t: g.t}); if (game.state !== 'play') return; } }
                        else if (core.gap(maze, x, y, at.x, at.y) < 0.55) { one.gone = true; hit(game, g); if (game.state !== 'play') return; }
                    }
                    den.mail = den.mail.filter(one => !one.gone);
                },
                blocked(game, from, to, time) { // for the pilot: where a letter will be, unless a pad stands in between
                    return game.den.mail.some(one => { if (one.back) return false; let t = one.t; for (let k = 1; k < 16; k++) { t = game.maze.next[t * 4 + one.d]; if (t < 0 || game.marks.some(m => m.t === t && m.on)) return false; if (t === to || t === from) return Math.abs(k / 7.5 - time) < 0.22; } return false; });
                },
                goals(game) { // a pad between the two, stepped on just now
                    const g = who(game), {maze, pac} = game, on = game.marks.filter(m => m.on), out = [];
                    if (g.stun > 0 || on.length < 4) return game.marks.filter(m => !m.on).map(m => m.t);
                    for (const m of on) for (let d = 0; d < 4; d++) { const way = game.sight(m.t, g.t, 14); if (way < 0) continue; let t = m.t; for (let k = 0; k < 3; k++) { t = maze.next[t * 4 + reverse(way)]; if (t < 0) break; if (t !== pac.t) out.push(t); } }
                    return out.length ? out : game.marks.filter(m => !m.on && far(game, g.t, m.t) > 3).map(m => m.t);
                }
            }
        }
    };

    /* ---------- Street plans ---------- */

    const LAYOUTS = {
        delicates: {
            wide: [
                '###########################',
                '#.......####....S...#.....#',
                '#.#####.####.######.#.###.#',
                '#.##.....###.....##.#.###.#',
                '#.##.# #.#######.##.#....o#',
                '#.... . .#######.##...# #.#',
                '###### #.#.......####. . .#',
                '####.....#.#####.####.# #.#',
                '#....#####.#HHH#F.....#...#',
                '#.########o##-##.######.###',
                '#.##.......     .##.....###',
                '#.##.##.# #.#######.# #.###',
                '#.##.##. . .#######. . .###',
                '#.##.##.# #.#######.# #.###',
                '#....##............o....###',
                '###########################'
            ],
            tall: [
                '#################',
                '#.....##........#',
                '#.###.##.# #.##.#',
                '#.###.##. . .##.#',
                '#.###.##.# #.##.#',
                '#.###........S..#',
                '#o###############',
                '#.###...........#',
                '#.#A#.#####.###.#',
                '#...#.#HHH#.#..o#',
                '###.#.##-##.#.###',
                '###.#.     .#.###',
                '###.#.#######.#A#',
                '###F..#.....#...#',
                '###.# #.###.# #.#',
                '###. . ..... . .#',
                '###.# ####### #.#',
                '###.....###.....#',
                '#######.###.#####',
                '#######o....#####',
                '#################'
            ]
        },
        mixedload: {
            wide: [
                '###########################',
                '#..........o...##.....#...#',
                '#.##.#####.# #.##.# #.#.#.#',
                '#.##.#HHH#. . .##. . .#.#.#',
                '#o##.##-##.# #.##.# #.#.#.#',
                '#....     .#...##...#.....#',
                '##########.#.######.#######',
                '####......F#.######.##....#',
                '####.#.# #.#.....#.....##.#',
                '#....#. . .### #.#.# #.##.#',
                '#.####.# #..S . .#. . .##.#',
                '__##.o.....#.# #.#.# #.##__',
                '#....#####.#...#.....#o...#',
                '##########.###.#####.####.#',
                '##########.....#####......#',
                '###########################'
            ],
            tall: [
                '#################',
                '###....S#########',
                '###.# #.####A####',
                '###. . .........#',
                '###.# #####.# #.#',
                '###.....###. . .#',
                '#######..o#.# #.#',
                '#A#######.#.....#',
                '#.......#.#######',
                '#.#####.#.#######',
                '#.#HHH#.#.#.....#',
                '#o##-##.#.#.###.#',
                '#.     .#.#..F..#',
                '#######.#.# #.###',
                '#######.#. . .###',
                '###.....#.# #.###',
                '###.#####....o..#',
                '###.o.....#####.#',
                '#########.#####.#',
                '#########.......#',
                '#################'
            ]
        },
        longcycle: {
            wide: [
                '###########################',
                '#.....##########....o.#####',
                '#.# #.##########.####.#####',
                '#. . .###....o##.####.#####',
                '#.# #.###.###.......#.....#',
                '#o...F....#####.# #.#####.#',
                '#######.#######. . .#####.#',
                '#.......#.....#.# #.##A##.#',
                '#.#######.# #.#...o.......#',
                '#.###A###. . .##.#####.####',
                '#.......#.# #.##.#HHH#.####',
                '###.# #.#o....##.##-##.####',
                '###. . .#.######.     ....#',
                '###.# #.#.######.########.#',
                '###..S....######..........#',
                '###########################'
            ],
            tall: [
                '#################',
                '#....o........###',
                '#.####### #.#.###',
                '#....... . .#.###',
                '#######.# #.#o###',
                '####A##F....#.###',
                '###.....#####.###',
                '###.#########.###',
                '###o#########.#A#',
                '###....##.......#',
                '######.##.#####.#',
                '######....#HHH#.#',
                '####### #.##-##.#',
                '#..... . .     .#',
                '#.###.# ###.# #o#',
                '#.###..o..#. . .#',
                '#.#######.#.# #.#',
                '#....S....#.....#',
                '#########.#####.#',
                '#########.......#',
                '#################'
            ]
        },
        springtide: {
            wide: [
                '###########################',
                '#.....###....######...o.###',
                '#.###.###.##.######.###.###',
                '#.###........###........###',
                '#.###.###.##...S.#.#.##.###',
                '#.........##.###.#.#.##.###',
                '#.##########.###.#.#.##.###',
                '#.....o...........F.......#',
                '#####.#####.#.##.##.#####.#',
                '##A##.#HHH#.#.##.##.......#',
                '#.....##-##.#.##.#A########',
                '#.###.     .........#######',
                '#.....####.##.##.##.......#',
                '#####.####.##.##.########.#',
                '#####.........##....o.....#',
                '###########################'
            ],
            tall: [
                '#################',
                '#....##....S....#',
                '#.##.##.#####.#.#',
                '#.##.##.#...#.#.#',
                '#.##.##.#.#.#.#.#',
                '#.##.##.#o#.#.#.#',
                '#.##.##.#.#.#.#.#',
                '#...F...........#',
                '#.#####.#####.###',
                '#.##A##.#HHH#.###',
                '#....##.##-##.###',
                '####....     .###',
                '####o##.#.###.###',
                '####.##.#.###.A##',
                '#....##.........#',
                '#.#####.#######o#',
                '#.##....#.....#.#',
                '#....##.#.###.#.#',
                '#.##.##.#.###.#.#',
                '#.........###...#',
                '#################'
            ]
        },
        neaptide: {
            wide: [
                '###########################',
                '#......####........##.....#',
                '__####.####.##.###.##.###__',
                '#.......###.o.........###.#',
                '####.##.#######.#####.....#',
                '####.##.#######.#HHH#.###o#',
                '####.##........F##-##.###.#',
                '###...#.##.#.##.     .....#',
                '###.#.#....#.##.#########.#',
                '###.#.#.##.#.##.#####.....#',
                '###.#.#.##............###.#',
                '#.S.....##.####.#.###.###.#',
                '#.#####.##.####.#o###.###.#',
                '#.#####.##.####.#.###.###.#',
                '#......o........#.........#',
                '###########################'
            ],
            tall: [
                '#################',
                '#............####',
                '#.#######.##.####',
                '#.#...o...#..####',
                '#.#.#####.#.#####',
                '#.#.#HHH#.#.....#',
                '__#.##-##.#.#.#__',
                '#.#.     ...#.#.#',
                '#.#####.#.###.#o#',
                '#...###.#.#.....#',
                '###...#...#.#####',
                '###.#.#.###.....#',
                '###.#.#.###.###.#',
                '###.#.#.#..o###.#',
                '###..F....#.....#',
                '###.###.#.#.#####',
                '###.###.#.#.S...#',
                '###.......#.###.#',
                '###.#######.###.#',
                '###.o...........#',
                '#################'
            ]
        },
        bathtime: {
            wide: [
                '###########################',
                '####...o.........#####....#',
                '####.######.####.#####.##.#',
                '#.....#...#....o.......##.#',
                '#.###.#.#.#####.##.###o##.#',
                '#.###.#.#.......##........#',
                '#o###.#.#.#####.##.###.####',
                '#.......#.#HHH#.##.....####',
                '#.###.#.#.##-##.##.###.####',
                '#.....#.#.     ........####',
                '#####.#.####.#.#.###.#.####',
                '#....F....##.#.#.###.#.A###',
                '#.##.####.....o.....S.....#',
                '#.##.#A####.########.#.##.#',
                '#...........########......#',
                '###########################'
            ],
            tall: [
                '#################',
                '#.....o.....#####',
                '#.####.##.#.#####',
                '#.####.##.#.###A#',
                '#.#........S....#',
                '#o#.#####.#####.#',
                '#.#.##A##.#.....#',
                '#.#.......#.#####',
                '#...##.##.......#',
                '###.##.######.#.#',
                '###.##.######.#.#',
                '#..........Fo...#',
                '#.#.#.#####.#####',
                '#.#.#.#HHH#.....#',
                '#.#.#.##-##.###.#',
                '#.#...     .....#',
                '#.#o##.###.#.##.#',
                '#.#.##.###.#.##.#',
                '#.#.##.###o#.##.#',
                '#...##.....#....#',
                '#################'
            ]
        },
        firstpost: {
            wide: [
                '###########################',
                '#................###...####',
                '#.####.#.##.##.#.###.#.####',
                '#.####.#.##.##.#.....#.####',
                '#...S..#.##....#######.####',
                '######.#.#####.....o......#',
                '#......#....##.#####.#.##.#',
                '#.##.#.#.##.##.#####.#....#',
                '#.##.#.#.##..........#.##.#',
                '#.##.#.#.##.##.#####.#.##.#',
                '__.o...#.##.##.#HHH#.#.##__',
                '####.###.##.##.##-##.#...F#',
                '####.#...##.##.     .#.##.#',
                '####.#.####.##.#######.##.#',
                '####...####...o#######....#',
                '###########################'
            ],
            tall: [
                '#################',
                '#.......##....###',
                '#.#####.##.##.###',
                '#.......##.##.###',
                '####.##.##.##o###',
                '####.##......F..#',
                '####.##.#####.#.#',
                '#o.....S......#.#',
                '#.########.####.#',
                '#.......##.##...#',
                '#.###.#.##.##.###',
                '#.###.#.........#',
                '#.###.#.#####.#.#',
                '__###.#.#HHH#.#__',
                '#.###.#.##-##.#.#',
                '#.##....     .#.#',
                '#.##.##.#####...#',
                '#.##o##.#####.###',
                '#.##.##.#####.###',
                '#....##.......###',
                '#################'
            ]
        },
        secondclass: {
            wide: [
                '###########################',
                '#.......####....#.........#',
                '#.#####.####.##.#.##.####.#',
                '#....#o......##.#.##.####.#',
                '#.##.#.#####.##.#.##...o..#',
                '#.##.#.#HHH#.##.#.##.######',
                '#.##.#.##-##........S.....#',
                '#.##...     .##.#.##.#.##.#',
                '#.###.##.#.#.##.#.##.#.##.#',
                '#.###.##.#.#.##.#.##.#.##.#',
                '#o#A#.##.#.#.##.#.........#',
                '#....F##.#......####.#.##.#',
                '#####.##.######.####.#.##.#',
                '#####.##.######.##A#.#.##.#',
                '#####....######...o..#....#',
                '###########################'
            ],
            tall: [
                '#################',
                '#..........S..###',
                '#.#.####.####.###',
                '#.#...........###',
                '#.#.####.####.###',
                '#o#.##A#.####.###',
                '#...#......F....#',
                '#.#.#.#####.#.#.#',
                '#.#.#.#HHH#.#.#.#',
                '#.#.#.##-##.#.#.#',
                '#.#...     .....#',
                '#...#.####.#.##o#',
                '###.#.####.#.A#.#',
                '###........#....#',
                '#######.##.#.####',
                '#######.##.#.####',
                '###..o.....#..###',
                '###.###.#.###.###',
                '###.###.#.###.###',
                '###.....#...o.###',
                '#################'
            ]
        },
        returntosender: {
            wide: [
                '###########################',
                '#...o..####.S....F....#####',
                '#.##.#.####.#####.###.#####',
                '#.##.#.##.........###.....#',
                '#.##.#.##.#.######A######.#',
                '#.##.#.##.#.#.............#',
                '#....#....#.#.########.##.#',
                '#.###A#.#.#......o####.##.#',
                '#.#.....#...#####.......#.#',
                '#.#.###o###.#HHH#.#.###.#.#',
                '#.#.###.###.##-##.#.###.#.#',
                '#.#.###.###.     .#.###o#.#',
                '#...........#####.#.###.#.#',
                '###########.#####.#.###.#.#',
                '###########.o.......###...#',
                '###########################'
            ],
            tall: [
                '#################',
                '#....####.......#',
                '#.##.####.###.#.#',
                '#.##.####.###.#.#',
                '#..........##..o#',
                '####.#####.##.###',
                '####.#HHH#.##.###',
                '####.##-##.##.###',
                '####.     ......#',
                '#.o..##.##.##.#.#',
                '#.##.##.##.##.#.#',
                '#.##......o#A.#.#',
                '#....###.#......#',
                '#.##.###.#.####.#',
                '#.##.###.#.S....#',
                '#.##.###.########',
                '#.#.....F......o#',
                '#.#.####.#.####.#',
                '#.#.####.#.####.#',
                '#...####.o......#',
                '#################'
            ]
        }
    };

    /* The three places as a street of houses, for the start screen. */
    const HOME = {
        washing: {walls: 'house', ground: 'street', sky: ['#12222c', '#2c5a5e', '#ffb7a0'], sign: 'sock', weather: null},
        sea: {walls: 'street', ground: 'street', sky: ['#1c2a4a', '#4f8a9a', '#ffd08a'], sign: 'plug', weather: {name: 'dust', colors: ['#f0d9a0', '#c9a878']}},
        mail: {walls: 'street', ground: 'factory', sky: ['#1e1a2c', '#6a4a4a', '#f0d9a0'], sign: 'letter', weather: null}
    };
    const {johns, coat, left, right, jumper} = LAUNDRY, {lodger, boots, gull, parasol, door} = SHORE, {pigeon, clerk, string, parcel} = POST;
    return {
        shared: {MINIS, laundry, isOpen, SPIN, SHAKE, LOAD, coast, height, wet, SEA, RISE, office, LIES, HELD, DONE}, layouts: LAYOUTS, acts: ACTS,
        worlds: [{
            name: 'The Laundromat', art: 'laundry', rule: 'drums', hint: 'The drums turn. Step in, and come out somewhere else.', fruit: 'sock',
            stages: [
                {id: 'm1a-1', name: 'Delicates', layout: 'delicates', cast: [johns, coat, left, right], theme: ['#2f8f86', '#ffb7a0'], items: ['shield', 'magnet'], hard: 0.46, say: 'All clean. I went round with them. Twice.', hooks: washing, home: HOME.washing, parts: [
                    {cast: [johns, coat, left]},
                    {way: 'home', plan: {seeds: [106, 103], rings: 3, closed: [3, 2]}, cast: [johns, left, right, coat]},
                    {way: 'home', plan: {seeds: [120, 120], tight: 3, rings: 2}, mini: MINIS.board, cast: [coat], gift: 'magnet'},
                    {way: 'home', plan: {seeds: [136, 134], rings: 2, alley: true}, cast: [johns, left, right, jumper]},
                    {way: 'home', plan: {seeds: [145, 143], rings: 3, tight: 3}, cast: [johns, coat, left, right, jumper]}
                ]},
                {id: 'm1a-2', name: 'Mixed Load', layout: 'mixedload', cast: [johns, jumper, left, right, coat], theme: ['#b0527a', '#a9e0d2'], items: ['shield', 'freeze', 'double'], hard: 0.55, say: 'One sock is missing. There was only ever one.', hooks: washing, home: HOME.washing, parts: [
                    {cast: [johns, jumper, left, right]},
                    {way: 'home', plan: {seeds: [160, 159], rings: 3}, cast: [jumper, left, right, coat]},
                    {way: 'home', plan: {seeds: [162, 169], tight: 2, closed: 3, rings: 2}, mini: MINIS.cuff, cast: [MINIS.cuff.other, coat], gift: 'shield'},
                    {way: 'home', plan: {seeds: [183, 178], rings: 2, cellar: true}, cast: [johns, jumper, coat, left, right]},
                    {way: 'home', plan: {seeds: [182, 180], rings: 3, tight: 3}, cast: [johns, jumper, left, right, coat]}
                ]},
                {id: 'm1a-3', name: 'The Long Cycle', layout: 'longcycle', cast: [bigLoad, coat, jumper], theme: ['#3f7f9f', '#f6d36b'], hard: 0.6, say: 'It has stopped. You can still hear it, yes?', hooks: washing, home: HOME.washing, parts: [
                    {way: 'home', plan: {seeds: [190, 193], rings: 2, tight: 4, closed: 7}, cast: [johns, coat, jumper]},
                    {way: 'home', plan: {seeds: [200, 203], tight: 2, closed: 4, rings: 1}, mini: MINIS.soap, cast: [coat], gift: 'shield'},
                    {way: 'home', final: true, tokens: 2}
                ]}
            ]
        }, {
            name: 'Low Tide', art: 'tide', rule: 'tide', hint: 'The sea comes in and goes out. Float over the low walls.', fruit: 'plug',
            stages: [
                {id: 'm1b-1', name: 'Spring Tide', layout: 'springtide', cast: [lodger, boots, gull, parasol], theme: ['#c9824a', '#8fe0d0'], items: ['shield', 'magnet'], hard: 0.48, say: 'The sea is out. It said it would be back by six.', hooks: sea, home: HOME.sea, parts: [
                    {cast: [lodger, boots, gull]},
                    {way: 'home', plan: {seeds: [227, 220], tight: 3}, mini: MINIS.castle, cast: [gull], gift: 'magnet'},
                    {way: 'shift', plan: {seeds: [239, 233], alley: true, closed: [10, 7]}, cast: [lodger, boots, gull]},
                    {way: 'home', plan: {seeds: [250, 242], tight: 3, closed: [7, 5]}, cast: [lodger, boots, gull, parasol]}
                ]},
                {id: 'm1b-2', name: 'Neap Tide', layout: 'neaptide', cast: [gull, door, parasol, lodger], theme: ['#4f8a6a', '#ffd08a'], items: ['shield', 'freeze', 'double'], hard: 0.52, say: 'There is sand in your pockets. It was mine.', hooks: sea, home: HOME.sea, parts: [
                    {cast: [gull, door, parasol]},
                    {way: 'home', plan: {seeds: [260, 260], tight: 3, closed: 3}, mini: MINIS.pelican, cast: [parasol], gift: 'freeze'},
                    {way: 'shift', plan: {seeds: [280, 281], tight: [2, 3], closed: [9, 7], cellar: true}, cast: [gull, door, lodger]},
                    {way: 'home', plan: {seeds: [307, 294], tight: 4, closed: [9, 7]}, cast: [gull, parasol, lodger, boots]}
                ]},
                {id: 'm1b-3', name: 'Bath Time', layout: 'bathtime', cast: [duck, parasol, boots], theme: ['#d86a8a', '#ffe27a'], hard: 0.64, say: 'Somebody has left the water running.', hooks: sea, home: HOME.sea, parts: [
                    {way: 'home', plan: {seeds: [299, 294], tight: 4, closed: 7}, cast: [parasol, boots, lodger]},
                    {way: 'home', plan: {seeds: [300, 300], tight: 2, closed: 3}, mini: MINIS.mirror, cast: [boots], gift: 'shield'},
                    {way: 'home', final: true, tokens: 2}
                ]}
            ]
        }, {
            name: 'Lost Mail', art: 'mail', rule: 'mail', hint: 'Take a parcel to the door with the same sign. A street opens.', fruit: 'letter',
            stages: [
                {id: 'm1c-1', name: 'First Post', layout: 'firstpost', cast: [pigeon, clerk, string, parcel], theme: ['#b5483c', '#f0d9a0'], items: ['shield', 'magnet'], hard: 0.46, say: 'It was for me. I am sure that it was for me.', hooks: mail, home: HOME.mail, parts: [
                    {cast: [pigeon, clerk, string]},
                    {way: 'shift', plan: {seeds: [317, 317], keep: true}, cast: [pigeon, clerk, string]},
                    {way: 'home', plan: {seeds: [320, 320], tight: 3, closed: 3}, mini: MINIS.band, cast: [clerk], gift: 'magnet'},
                    {way: 'shift', plan: {seeds: [331, 330], alley: true}, cast: [pigeon, clerk, string, parcel]},
                    {way: 'home', plan: {seeds: [343, 349], tight: 3}, cast: [pigeon, clerk, string, parcel, clerk]}
                ]},
                {id: 'm1c-2', name: 'Second Class', layout: 'secondclass', cast: [string, parcel, pigeon, clerk], theme: ['#6a7a3a', '#ffb36b'], items: ['shield', 'freeze', 'double'], hard: 0.5, say: 'They have all moved. I kept their keys.', hooks: mail, home: HOME.mail, parts: [
                    {cast: [string, pigeon]},
                    {way: 'shift', plan: {seeds: [354, 358], keep: true}, cast: [string, parcel, pigeon]},
                    {way: 'home', plan: {seeds: [362, 364], tight: 3, closed: 3}, mini: MINIS.scales, cast: [string], gift: 'freeze'},
                    {way: 'shift', plan: {seeds: [371, 370], cellar: true}, cast: [string, parcel, pigeon, clerk]},
                    {way: 'home', plan: {seeds: [382, 388], tight: 3}, cast: [string, parcel, pigeon, clerk, pigeon]}
                ]},
                {id: 'm1c-3', name: 'Return to Sender', layout: 'returntosender', cast: [postmaster, pigeon, parcel], theme: ['#7a4a9a', '#ffd76a'], hard: 0.62, say: 'No such address. I have lived there for years.', hooks: mail, home: HOME.mail, parts: [
                    {way: 'home', plan: {seeds: [390, 396], tight: 4, closed: 7}, cast: [pigeon, parcel, clerk]},
                    {way: 'home', plan: {seeds: [400, 400], tight: 3}, mini: MINIS.franker, cast: [pigeon], gift: 'shield'},
                    {way: 'home', final: true, tokens: 2}
                ]}
            ]
        }]
    };
});

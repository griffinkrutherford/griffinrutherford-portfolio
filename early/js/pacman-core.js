/*
 * Rules, mazes, ghosts and the self-playing pilot for the homepage maze game.
 * Pure logic: no DOM, no timers, no globals, so node can test and simulate it.
 * Positions are a tile, a direction and the progress (0..1) towards the next tile.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.PacmanCore = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const UP = 0, LEFT = 1, DOWN = 2, RIGHT = 3;
    const DX = [0, -1, 0, 1], DY = [-1, 0, 1, 0];
    const reverse = d => (d + 2) & 3;
    const STEP = 1 / 120;

    /*
     * Left halves; the last character is the centre column and the rest is mirrored.
     * # wall   . pellet   o power pellet   _ tunnel (ghosts slow down)
     * - house door   H house   space: floor without a pellet   S start   F fruit
     * Special floors, used by the other worlds in maze-levels.js:
     * ~ ice with a pellet   = bare ice   ^ v < > a belt with a pellet   A B C D pairs of portals
     * x y z sets of gates that take turns (two or three)   2 5 6 the secret tiles
     */
    const WIDE = [
        '##############',
        '#...........##',
        '#o###.#####.##',
        '#.###.#####.##',
        '#.............',
        '#.###.#.######',
        '#.....#.      ',
        '#####.### ###-',
        '_____.    #HHH',
        '#####.### ####',
        '#........     ',
        '#.###.###.####',
        '#o....###.... ',
        '#.###.#####.##',
        '#.............',
        '##############'
    ];
    const TALL = [
        '#########',
        '#.......#',
        '#o##.##.#',
        '#.##.##.#',
        '#........',
        '#.##.#.##',
        '#....#...',
        '####.#.##',
        '####.    ',
        '####.###-',
        '____ #HHH',
        '####.####',
        '#....    ',
        '#.##.##.#',
        '#o.#.... ',
        '##.#.#.##',
        '#........',
        '#.##.##.#',
        '#.##.##.#',
        '#........',
        '#########'
    ];

    const FLIP = {'<': '>', '>': '<'};
    function buildMaze(half, options = {}) {
        const rows = options.full ? half.slice() : half.map(r => r + [...r.slice(0, -1)].reverse().map(c => FLIP[c] || c).join(''));
        const W = rows[0].length, H = rows.length, N = W * H;
        const text = rows.join('');
        const id = (x, y) => y * W + x;
        const floor = new Uint8Array(N), house = new Uint8Array(N), tunnel = new Uint8Array(N), pellets = new Uint8Array(N);
        const ice = new Uint8Array(N), belt = new Uint8Array(N), gate = new Uint8Array(N), key = new Uint8Array(N), portal = new Int16Array(N).fill(-1);
        let door = -1;
        for (let t = 0; t < N; t++) {
            const c = text[t];
            if (c === '-') door = t;
            if (c === '-' || c === 'H') house[t] = 1;
            else if (c !== '#') floor[t] = 1;
            if (c === '_') tunnel[t] = 1;
            if ('.~^v<>'.includes(c)) pellets[t] = 1;
            if (c === 'o') pellets[t] = 2;
            if (c === '~' || c === '=') ice[t] = 1;
            if ('^<v>'.includes(c)) belt[t] = '^<v>'.indexOf(c) + 1;
            if ('xyz'.includes(c)) gate[t] = 'xyz'.indexOf(c) + 1;
            if ('256'.includes(c)) key[t] = Number(c);
            if ('ABCD'.includes(c)) { const twin = text.indexOf(c) === t ? text.lastIndexOf(c) : text.indexOf(c); portal[t] = twin === t ? -1 : twin; }
        }
        const next = new Int16Array(N * 4).fill(-1);      // where Pac-Man and hunting ghosts can go
        const nextHome = new Int16Array(N * 4).fill(-1);  // the same plus the ghost house
        for (let t = 0; t < N; t++) {
            if (!floor[t] && !house[t]) continue;
            const x = t % W, y = (t / W) | 0;
            for (let d = 0; d < 4; d++) {
                const ny = y + DY[d];
                if (ny < 0 || ny >= H) continue;
                const n = id((x + DX[d] + W) % W, ny), to = portal[n] >= 0 ? portal[n] : n; // walking into a portal ends on its twin
                if (floor[t] && floor[n]) next[t * 4 + d] = to;
                if ((floor[n] || house[n])) nextHome[t * 4 + d] = to;
            }
        }
        const queue = new Int16Array(N);
        function flood(graph, from, out) {
            out.fill(255);
            let head = 0, tail = 0;
            for (const s of from) { out[s] = 0; queue[tail++] = s; }
            while (head < tail) {
                const t = queue[head++];
                for (let d = 0; d < 4; d++) {
                    const n = graph[t * 4 + d];
                    if (n >= 0 && out[n] === 255) { out[n] = out[t] + 1; queue[tail++] = n; }
                }
            }
            return out;
        }
        const distances = graph => {
            const dist = new Uint8Array(N * N).fill(255);
            for (let t = 0; t < N; t++) if (floor[t]) flood(graph, [t], dist.subarray(t * N, (t + 1) * N));
            return dist;
        };
        // Off-maze targets (four tiles ahead can be inside a wall) use the closest floor tile.
        const nearest = new Int16Array(N);
        for (let t = 0; t < N; t++) {
            let best = Infinity;
            for (let n = 0; n < N; n++) {
                if (!floor[n]) continue;
                const gap = (t % W - n % W) ** 2 + (((t / W) | 0) - ((n / W) | 0)) ** 2;
                if (gap < best) { best = gap; nearest[t] = n; }
            }
        }
        const mid = (W - 1) / 2, doorY = (door / W) | 0;
        const home = id(mid, doorY + 1), exit = id(mid, doorY - 1);
        let start = text.indexOf('S');
        if (start < 0) for (let y = H - 1; y > doorY + 2; y--) if (text[id(mid, y)] === ' ' && y > doorY + 3) { start = id(mid, y); break; }
        const maze = {
            rows, W, H, N, id, floor, house, tunnel, pellets, ice, belt, gate, key, portal, next, nextHome, dist: null, nearest, flood,
            open: next, // the graph with every gate open, for a step that has already begun
            door, home, exit, start, fruit: text.includes('F') ? text.indexOf('F') : id(mid, doorY + 3),
            homeDist: flood(nextHome, [home], new Uint8Array(N)),
            exitDist: flood(nextHome, [exit], new Uint8Array(N)),
            ghostStart: [exit, home, home - 1, home + 1],
            corners: [nearest[id(W - 2, 1)], nearest[id(1, 1)], nearest[id(W - 2, H - 2)], nearest[id(1, H - 2)]],
            total: pellets.reduce((n, p) => n + (p ? 1 : 0), 0),
            hasIce: ice.includes(1), hasBelts: belt.some(Boolean), variants: null
        };
        // With gates there are two or three mazes that take turns; everything but the ways through is shared.
        // Nobody can walk into a closed gate, but whoever is inside a longer one can always walk on and out.
        maze.variants = gate.some(Boolean) ? (gate.includes(3) ? [1, 2, 3] : [1, 2]).map(closed => {
            const ways = next.map((n, i) => n >= 0 && gate[n] === closed && gate[i >> 2] !== closed ? -1 : n);
            return Object.assign(closed === 1 ? maze : {...maze}, {next: ways, dist: distances(ways)});
        }) : [maze];
        if (!maze.dist) maze.dist = distances(next);
        for (const variant of maze.variants) variant.variants = maze.variants;
        return maze;
    }

    /*
     * The same maze with other ways through it. link(t, d, n) is asked for every step the plan allows, from tile t in direction d to
     * tile n; it answers with a tile (n itself, or somewhere else) or -1. The plan must hold every tile that can ever be walked on.
     * Whoever is between two tiles always arrives (`open`), and whoever blows home does not mind what is shut.
     */
    function rewire(maze, link) {
        const {N, open} = maze, next = new Int16Array(N * 4).fill(-1), dist = new Uint8Array(N * N).fill(255);
        for (let i = 0; i < N * 4; i++) if (open[i] >= 0) next[i] = link(i >> 2, i & 3, open[i]);
        for (let t = 0; t < N; t++) if (maze.floor[t]) maze.flood(next, [t], dist.subarray(t * N, (t + 1) * N));
        const made = {...maze, next, dist};
        made.variants = [made];
        return made;
    }

    function random(seed) {
        let a = seed >>> 0;
        return () => {
            a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    const FRUIT = [
        {name: 'berry', points: 100}, {name: 'orange', points: 300}, {name: 'pear', points: 500},
        {name: 'melon', points: 700}, {name: 'star', points: 1000}, {name: 'gem', points: 2000}
    ];
    const GHOST_NAMES = ['Chaser', 'Ambusher', 'Flanker', 'Shy'];
    const PHASES = [6, 18, 5, 20, 4, 24, 2, Infinity]; // scatter, chase, scatter, ...

    function levelRules(level) {
        const l = level - 1, slow = Math.min(1, l / 5), hard = Math.min(1, l / 9);
        const ghost = 5.6 + 1.7 * hard;
        return {
            pacSpeed: 6.6 + 0.9 * slow,
            ghostSpeed: [ghost, ghost * 0.98, ghost * 0.97, ghost * 0.94],
            frightSpeed: 3.4 + 0.8 * hard,
            tunnelSpeed: 3 + 0.9 * hard,
            eyesSpeed: 13,
            fright: Math.max(1.6, 7 - 0.6 * l),
            release: [0, 1.5, 5, 9].map(s => s * (1 - 0.6 * hard)),
            scatterScale: Math.max(0.3, 1 - 0.12 * l),
            fruit: FRUIT[Math.min(l, FRUIT.length - 1)]
        };
    }

    /* The four personalities. Shared by the real ghosts and the pilot's forecast of them. */
    function ghostTarget(maze, i, ghostTile, pacTile, pacDir, leadTile, scatter) {
        if (scatter) return maze.corners[i];
        if (i === 0) return pacTile;
        const {W, H, nearest} = maze;
        const px = pacTile % W, py = (pacTile / W) | 0;
        const at = (x, y) => nearest[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
        if (i === 1) return at(px + 4 * DX[pacDir], py + 4 * DY[pacDir]);
        if (i === 2) {
            const ax = px + 2 * DX[pacDir], ay = py + 2 * DY[pacDir];
            return at(2 * ax - leadTile % W, 2 * ay - ((leadTile / W) | 0));
        }
        return maze.dist[ghostTile * maze.N + pacTile] > 7 ? pacTile : maze.corners[3];
    }

    /* A ghost's kind says how it aims. The first four use the rules above; maze-ghosts.js and maze-bosses.js add more. */
    const KINDS = GHOST_NAMES.map((name, base) => ({key: name.toLowerCase(), name, base, look: base}));
    function aim(maze, kind, i, tile, pacTile, pacDir, leadTile, scatter) {
        if (scatter && !kind.restless) return maze.corners[(kind.corner ?? i) & 3];
        return kind.target ? kind.target(maze, tile, pacTile, pacDir, leadTile, i) : ghostTarget(maze, kind.base, tile, pacTile, pacDir, leadTile, false);
    }
    /* A belt carries whoever walks along it and holds back whoever walks against it. */
    function beltPace(maze, tile, dir, flipped) {
        const way = maze.belt[tile];
        if (!way) return 1;
        const push = flipped ? reverse(way - 1) : way - 1;
        return push === dir ? 1.45 : push === reverse(dir) ? 0.62 : 1;
    }

    /* Best way on without turning back. Two ghosts at the same junction may still disagree on the target. */
    function steer(maze, tile, dir, target, next = maze.next, dist = maze.dist) {
        const {N} = maze, back = (dir + 2) & 3;
        let best = 999, pick = back;
        for (let d = 0; d < 4; d++) {
            if (d === back) continue;
            const n = next[tile * 4 + d];
            if (n >= 0 && dist[n * N + target] < best) { best = dist[n * N + target]; pick = d; }
        }
        return pick;
    }

    function downhill(graph, field, tile) {
        let best = 255, pick = 0;
        for (let d = 0; d < 4; d++) {
            const n = graph[tile * 4 + d];
            if (n >= 0 && field[n] < best) { best = field[n]; pick = d; }
        }
        return pick;
    }

    /* Horizontal distance wraps, because the tunnel joins the two sides. */
    function gap(maze, ax, ay, bx, by) {
        let dx = Math.abs(ax - bx) % maze.W;
        if (dx > maze.W / 2) dx = maze.W - dx;
        return Math.hypot(dx, ay - by);
    }

    /* Closest approach while both move in straight lines, so two actors cannot swap tiles unseen. */
    function closestApproach(maze, a0, a1, b0, b1) {
        const half = maze.W / 2;
        const wrap = v => v > half ? v - maze.W : v < -half ? v + maze.W : v;
        const x0 = wrap(a0.x - b0.x), y0 = a0.y - b0.y;
        const vx = wrap(wrap(a1.x - b1.x) - x0), vy = a1.y - b1.y - y0;
        const len = vx * vx + vy * vy;
        const t = len ? Math.max(0, Math.min(1, -(x0 * vx + y0 * vy) / len)) : 0;
        return Math.hypot(x0 + vx * t, y0 + vy * t);
    }

    /*
     * One game. Without options.stage it is the endless classic: the same maze again and again, a little harder each time.
     * With a stage (maze-levels.js) it is a single board with its own ghosts, rules, power-ups and perhaps a boss, and ends as 'won'.
     */
    /* On a boss level an eaten bright pellet is back after REGROW seconds; a bitten boss runs away for ESCAPE seconds. */
    const REGROW = 10, ESCAPE = 2.8, NUDGE = 25, NEAR = 7;
    /* After a bite it is the boss's turn: the foil ends, and no bright pellet shines before ANSWER seconds have passed. */
    const ANSWER = 7;
    const CHAIN_STEP = 20, ITEM_TIME = {magnet: 9, freeze: 4.5, double: 12};
    function createGame(options = {}) {
        let maze = options.maze;
        /* A long stage has parts, each a small stage of its own with its own street, people and hooks; `stage` is the one being played. */
        const parts = options.stage?.parts || null, first = parts ? Math.min(options.part || 0, parts.length - 1) : 0;
        let stage = parts ? parts[first] : options.stage || null, cast = stage ? stage.cast : KINDS;
        if (parts) maze = options.mazeOf(stage);
        const rnd = random(options.seed === undefined ? 1 : options.seed), factor = options.factor || 1;
        const game = {
            maze, rnd, stage, quick: !!options.quick, state: 'ready', timer: 0, time: 0, score: options.score || 0, lives: options.lives || 3, level: options.level || 1,
            rules: null, pellets: null, left: 0, fright: 0, combo: 0, phase: 0, phaseLeft: 0, freeze: 0,
            fruit: null, fruitsShown: 0, nextLife: options.nextLife || 5000, events: [], pilot: options.pilot || null,
            pac: {t: 0, d: LEFT, want: LEFT, p: 0, moving: false},
            ghosts: people(),
            board: maze, part: first, parts: parts ? parts.length : 1, way: -1, mini: null, gift: parts?.slice(0, first).filter(part => part.mini).at(-1)?.gift || null, // the way out of a part; the mini boss; what it left you
            // Stage extras; in the classic game they never change.
            item: null, itemsShown: 0, magnet: 0, frozen: 0, double: 0, shield: false, chain: 0, chainLeft: 0, bestChain: 0, caught: 0, deaths: 0,
            spent: false, turned: !!options.turned, // the last boss: bright pellets have stopped working; its second half was reached before
            bricks: [], regrow: [], marks: [], press: 0, beltFlip: false, light: 5.5, gate: 0, gateLeft: Infinity, gateWarned: false, boss: null, bitten: false, unhurt: 0, code: 0, short: false
        };

        function people() {
            return cast.map((kind, i) => ({
                i, kind, name: kind.name, boss: !!kind.boss, t: 0, d: LEFT, p: 0, state: 'house', scared: false, turn: false, wait: 0,
                hold: 0, boost: 1, run: false, stun: 0, clock: 0, daze: 0, flee: 0, inside: 0, worn: false
            }));
        }
        const emit = (type, data) => { game.events.push({type, ...data}); };
        game.emit = emit;
        const luna = options.luna && stage ? options.luna.create(game, options) : null; // maze-luna.js
        game.position = e => ({x: e.t % maze.W + (maze.ox ? maze.ox[e.t] : 0) + DX[e.d] * e.p, y: ((e.t / maze.W) | 0) + (maze.oy ? maze.oy[e.t] : 0) + DY[e.d] * e.p}); // ox, oy: streets that move, maze-m3-moving.js
        game.scatter = () => game.phase % 2 === 0;
        /* The direction of a straight, open line from one tile to another, or -1. */
        game.sight = (from, to, reach = 30) => {
            for (let d = 0; d < 4; d++) {
                let t = from;
                for (let k = 0; k < reach; k++) {
                    const n = maze.next[t * 4 + d];
                    if (n < 0 || n === from || maze.portal[n] >= 0) break;
                    if (n === to) return d;
                    t = n;
                }
            }
            return -1;
        };

        function addScore(points) {
            game.score += Math.round(points * factor * (game.double > 0 ? 2 : 1));
            if (game.score >= game.nextLife) {
                game.lives++;
                game.nextLife += parts ? 45000 : 15000;
                emit('life');
            }
        }
        game.addScore = addScore;

        function place() {
            Object.assign(game.pac, {t: maze.start, d: LEFT, want: LEFT, p: 0, moving: false});
            game.ghosts.forEach((g, i) => {
                const out = i === 0;
                Object.assign(g, {
                    t: maze.ghostStart[i] ?? maze.home, d: out ? LEFT : UP, p: 0, state: g.kind.partner ? 'gone' : out ? 'hunt' : 'house', scared: false, turn: false,
                    wait: game.rules.release[Math.min(i, 3)] + Math.max(0, i - 3) * 3, hold: 0, boost: 1, run: false, stun: 0, clock: 0, daze: 0, flee: 0, inside: 0, worn: false
                });
            });
            game.fright = 0; game.combo = 0; game.freeze = 0; game.phase = 0; game.fruit = null; game.item = null; game.lure = null;
            game.magnet = game.frozen = game.double = game.chain = game.press = 0; game.shield = false; game.bricks.length = 0; game.light = 5.5;
            stage?.attacks?.clear(game);
            game.phaseLeft = PHASES[0] * game.rules.scatterScale;
            game.state = 'ready';
            game.timer = options.quick ? 0 : 1.7;
            luna?.placed();
            if (game.gift === 'shield') game.shield = true; else if (game.gift) game[game.gift === 'freeze' ? 'frozen' : game.gift] = 2 * ITEM_TIME[game.gift];
            if (stage?.mini) enter(); else stage?.placed?.(game);
        }

        function startLevel() {
            game.rules = parts ? options.rulesOf(game.part) : options.rules || levelRules(game.level);
            game.pellets = maze.pellets.slice();
            game.left = maze.total + (stage && stage.missing || 0);
            game.fruitsShown = game.itemsShown = 0; game.way = -1; if (parts) game.luring = options.lures?.fresh(game.luring ? game.luring.n : game.part); game.regrow.length = 0; game.boss = game.mini = null;
            if (stage) {
                if (stage.mini) game.mini = {hp: stage.mini, max: stage.mini};
                const boss = cast.find(kind => kind.boss);
                if (boss) game.boss = {name: boss.name, hp: stage.hp || boss.hp, max: stage.hp || boss.hp};
                if (boss && stage.tokens) { // fewer tokens leave it time to fight; the first and those farthest from it stay
                    const all = []; for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) all.push(t);
                    const far = t => maze.dist[all[0] * maze.N + t]; all.slice(1).sort((a, b) => far(b) - far(a)).slice(stage.tokens - 1).forEach(t => { game.pellets[t] = 1; });
                }
                game.marks = (stage.marks && stage.marks(maze) || []).map(mark => ({on: false, left: 0, ...mark}));
                if (maze.variants.length > 1) game.gateLeft = stage.gate.period;
            }
            stage?.attacks?.start(game);
            place();
        }

        function startFright() {
            stage?.attacks?.clear(game);
            game.fright = game.rules.fright;
            game.combo = 0;
            game.light = 5.5;
            for (const g of game.ghosts) {
                if (g.state === 'eyes' || g.state === 'gone' || g.kind.immune) continue;
                g.scared = true; g.hold = 0; g.run = false; g.boost = 1;
                if (g.state === 'hunt') g.turn = true; // the one moment, with a phase change, when ghosts turn back
            }
            if (game.boss && !game.spent) emit('boss-foil');
        }
        game.startFright = startFright;
        /* The ways through the maze change: next comes from rewire(). Coins and people stay where they are. */
        game.shift = next => { maze = game.maze = next; };
        game.collect = t => eatPellet(t); // a coin that comes by itself

        /* A boss that ran into something cannot move or catch anybody for a while. Only a bite takes health. */
        game.daze = (g, seconds) => {
            Object.assign(g, {daze: seconds, run: false, hold: 0, boost: 1, turn: false});
            emit('dazed', {i: g.i, t: g.t});
        };
        /* A bite: the boss loses one part of its health bar and gets away, so that the next bite takes another bright pellet. */
        game.hurtBoss = g => {
            const boss = game.boss;
            if (!boss || boss.hp <= 0) return;
            boss.hp--; game.unhurt = 0; game.bitten = true;
            const points = 1000 * Math.min(3, boss.max - boss.hp);
            addScore(points);
            emit('boss-hit', {points, i: g.i, t: g.t});
            for (const other of game.ghosts) if (other.boss) Object.assign(other, {stun: ESCAPE, flee: ESCAPE, daze: 0, scared: false, turn: true, run: false, hold: 0.5, boost: 1});
            game.freeze = options.quick ? 0 : 0.35;
            if (boss.hp > 0 && !stage.finale && !stage.token) { // where tokens are something else, they come and go as ever
                game.fright = Math.min(game.fright, 1.2);
                for (const one of game.regrow) one.left = Math.max(one.left, ANSWER);
                for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) { game.pellets[t] = 0; game.left--; game.regrow.push({t, left: ANSWER, time: ANSWER}); }
            }
            if (boss.hp === 0 && stage.fallen?.(game, g)) return; // it gets up again as something else
            if (boss.hp === 0) { emit('boss-down', {i: g.i, t: g.t}); win(); }
        };
        /* The mini boss loses one part of itself; with the last one the way on is open. */
        game.hurtMini = t => {
            if (!game.mini || game.mini.hp <= 0) return;
            const down = --game.mini.hp === 0, points = down ? 2000 : 500;
            addScore(points); emit(down ? 'mini-down' : 'mini-hit', {points, t});
            if (down) { game.gift = stage.gift || null; turn(1.5); }
        };
        /* From one part to the next: the walls move, or the way leads through somebody's home. */
        function turn(wait) { game.state = 'turn'; game.timer = options.quick ? 0 : wait; stage.attacks?.clear(game); emit('part-done'); }
        /* A mini boss comes in from the corner that is farthest away, and is seen before it moves. */
        function enter() {
            const g = game.ghosts[0]; if (!g?.kind.mini) return;
            const t = maze.corners.reduce((a, b) => maze.dist[game.pac.t * maze.N + b] > maze.dist[game.pac.t * maze.N + a] ? b : a);
            Object.assign(g, {state: 'hunt', t, p: 0, wait: 0, hold: 1.6}); g.d = [0, 1, 2, 3].find(d => maze.next[t * 4 + d] >= 0);
            stage.placed?.(game); emit('mini-enters', {t});
        }
        function nextPart() {
            const {pac} = game, x = pac.t % maze.W, y = (pac.t / maze.W) | 0;
            if (game.luna) game.luna.carries = -1; // her token belonged to the old street
            game.part++; stage = game.stage = parts[game.part]; cast = stage.cast;
            maze = game.maze = game.board = options.mazeOf(stage);
            game.ghosts = people(); startLevel();
            if (stage.way === 'home') { Object.assign(pac, {t: maze.exit, want: DOWN}); game.ghosts.forEach(g => { if (g.state === 'hunt') Object.assign(g, {state: 'house', t: maze.home, d: UP}); g.wait += 2.5; }); }
            else { pac.t = maze.nearest[y * maze.W + x]; for (const g of game.ghosts) { g.hold = 1; g.wait += 1; } }
            enter();
            game.state = 'play'; game.freeze = options.quick ? 0 : stage.enters || 0.8; emit('part', {n: game.part, way: stage.way});
        }
        function win() {
            if (parts && game.part < parts.length - 1) {
                if (parts[game.part + 1].way !== 'home' || game.boss) { turn(0.5); return; }
                game.way = maze.exit; emit('way-out', {t: maze.exit}); return;
            }
            game.state = 'clear';
            game.timer = options.quick ? 0 : 1.8 + (options.linger || 0); // long enough to read what is said
            emit('clear');
        }

        function eatPellet(t) {
            const what = game.pellets[t];
            game.pellets[t] = 0;
            game.left--;
            addScore(what === 2 ? 50 : 10);
            emit(what === 2 ? 'power' : 'pellet', stage ? {t} : undefined);
            if (what === 2 && !game.spent && !stage?.token?.(game, t)) startFright(); // a world may want its tokens for something else
            if (!stage) return;
            stage.ate?.(game, t, what);
            game.light = Math.min(5.5, game.light + 0.13);
            game.chain++; game.chainLeft = 1.15; game.bestChain = Math.max(game.bestChain, game.chain);
            if (game.chain % CHAIN_STEP === 0) {
                const points = Math.min(1000, 50 * game.chain / CHAIN_STEP);
                addScore(points); emit('chain', {points, n: game.chain, t});
            }
            if (what === 2 && (game.boss || game.mini) && !game.spent) game.regrow.push({t, left: REGROW, time: REGROW});
            if (what === 2 && stage.powerFlipsBelts) { game.beltFlip = !game.beltFlip; emit('belts'); }
        }

        game.eat = eatPellet;

        function arrive() {
            const pac = game.pac;
            if (game.pellets[pac.t]) {
                eatPellet(pac.t);
                const eaten = maze.total - (game.left - (stage && stage.missing || 0));
                if (!game.boss && !game.mini && ((game.fruitsShown === 0 && eaten >= maze.total * 0.35) || (game.fruitsShown === 1 && eaten >= maze.total * 0.7))) {
                    game.fruitsShown++;
                    game.fruit = {t: maze.fruit, left: 9.5, ...game.rules.fruit};
                    emit('fruit-appears');
                }
            }
            if (game.fruit && pac.t === game.fruit.t) {
                addScore(game.fruit.points);
                emit('fruit', {points: game.fruit.points, t: pac.t});
                game.fruit = null;
            }
            if (!stage) return;
            if (game.magnet > 0) for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 1 && maze.dist[pac.t * maze.N + t] <= 2) eatPellet(t);
            if (stage.items && !game.item && !game.fruit && game.itemsShown < (parts ? 1 : 2) && maze.total - game.left >= maze.total * (game.itemsShown ? 0.85 : 0.52)) {
                game.item = {t: maze.fruit, left: 11, name: luna?.due() ? luna.show() : stage.items[(rnd() * stage.items.length) | 0]};
                game.itemsShown++; emit('item-appears', {name: game.item.name});
            }
            if (game.item && pac.t === game.item.t) {
                if (game.item.name === 'luna') { luna.join(); emit('item', {name: 'luna', t: pac.t}); } else game.find(game.item.name);
                game.item = null;
            }
            const brick = game.bricks.findIndex(b => b.t === pac.t);
            if (brick >= 0) { game.bricks.splice(brick, 1); emit('brick', {t: pac.t}); }
            for (const mark of game.marks) if (mark.t === pac.t && stage.onMark) stage.onMark(game, mark);
            stage.arrived?.(game);
            if (pac.t === game.way) { game.way = -1; turn(0.5); return; }
            if (maze.key[pac.t]) {
                // The way out of the last level: its three numbers, in order.
                const order = [2, 5, 6], n = maze.key[pac.t];
                if (n === order[game.code]) { game.code++; emit('code', {n: game.code, t: pac.t}); }
                else if (n !== order[game.code - 1]) game.code = n === 2 ? 1 : 0;
                if (game.code === 3) { addScore(25600); emit('overflow', {points: 25600, t: pac.t}); win(); }
            }
            if (stage.missing && !game.short && game.left <= stage.missing) { game.short = true; emit('short'); }
        }

        const bricked = t => game.bricks.length > 0 && game.bricks.some(b => b.t === t);
        /* What the floor does to somebody's speed. */
        const pace = (t, d) => maze.hasBelts ? beltPace(maze, t, d, game.beltFlip) : 1;

        function movePac(time) {
            const pac = game.pac, {open, ice, portal} = maze, next = game.ways || maze.next; // ways only the runner has
            while (time > 1e-9) {
                if (pac.p === 0) {
                    const t = pac.t * 4, sliding = ice[pac.t] && pac.moving && next[t + pac.d] >= 0; // no grip, no turning
                    if (!sliding) {
                        if (game.pilot) pac.want = game.pilot(game);
                        if (next[t + pac.want] >= 0) pac.d = pac.want;
                    }
                    if (next[t + pac.d] < 0 && portal[pac.t] >= 0) pac.d = pac.want = [0, 1, 2, 3].find(d => next[t + d] >= 0) ?? pac.d;
                    if (next[t + pac.d] < 0 && maze.belt[pac.t]) {
                        const push = game.beltFlip ? reverse(maze.belt[pac.t] - 1) : maze.belt[pac.t] - 1; // standing still is not an option
                        if (next[t + push] >= 0) pac.d = push;
                    }
                    if (next[t + pac.d] < 0) { pac.moving = false; return; }
                }
                pac.moving = true;
                const to = open[pac.t * 4 + pac.d], speed = game.rules.pacSpeed * pace(pac.t, pac.d) * (bricked(to) ? 0.35 : 1) * (stage?.stride ? stage.stride(game) : 1) * (stage?.attacks ? stage.attacks.pace(game) : 1);
                const move = Math.min(speed * time, 1 - pac.p);
                pac.p += move; time -= move / speed;
                if (pac.p >= 1 - 1e-9) {
                    pac.t = to; pac.p = 0;
                    if (portal[to] >= 0) { pac.want = pac.d; emit('portal', {t: to}); }
                    arrive();
                    if (game.state !== 'play') return;
                }
            }
        }

        /* Turns are remembered until they fit. Reversing is immediate; a turn just past a corner still counts. */
        game.turn = dir => {
            const pac = game.pac;
            if (stage?.steers?.(game, dir)) return; // somebody else is being steered
            pac.want = dir;
            stage?.steered?.(game, dir);
            if (pac.p === 0) return;
            const to = maze.open[pac.t * 4 + pac.d];
            if (dir === reverse(pac.d)) {
                if (maze.ice[pac.t] || maze.ice[to] || maze.portal[to] >= 0 || maze.open[to * 4 + dir] !== pac.t) return; // nobody turns round in a fall
                pac.t = to; pac.d = dir; pac.p = 1 - pac.p;
            } else if (dir !== pac.d && pac.p < 0.25 && !maze.ice[pac.t] && (game.ways || maze.next)[pac.t * 4 + dir] >= 0) {
                pac.d = dir;
            }
        };

        /* Where a neighbour may walk, when that is less than what the runner may: maze.theirs = {next, dist}. */
        const land = g => maze.theirs && !g.kind.free ? maze.theirs : maze;
        function wander(g) {
            const ways = [], {next} = land(g);
            for (let d = 0; d < 4; d++) if (d !== reverse(g.d) && next[g.t * 4 + d] >= 0) ways.push(d);
            g.d = ways.length ? ways[(rnd() * ways.length) | 0] : reverse(g.d);
        }

        /* The way that leads farthest from the runner. */
        function escape(g) {
            let best = -1, pick = reverse(g.d);
            for (let d = 0; d < 4; d++) {
                const n = land(g).next[g.t * 4 + d];
                if (n < 0 || (d === reverse(g.d) && !g.turn)) continue;
                const far = maze.dist[game.pac.t * maze.N + n];
                if (far > best) { best = far; pick = d; }
            }
            g.turn = false;
            return pick;
        }

        function chooseGhostWay(g) {
            const {next, dist} = land(g);
            if (g.state === 'eyes') {
                if (g.t === maze.home) { g.state = 'house'; g.wait = 0.7; g.scared = false; return false; }
                if (maze.homeDist[g.t] === 255) return false; // no way home while the lift is moving
                g.d = downhill(maze.nextHome, maze.homeDist, g.t);
                return true;
            }
            if (g.state === 'leave') {
                if (g.t !== maze.exit) { g.d = downhill(maze.nextHome, maze.exitDist, g.t); return true; }
                g.state = 'hunt'; g.turn = false;
                g.d = game.pac.t % maze.W > g.t % maze.W ? RIGHT : LEFT;
                if (next[g.t * 4 + g.d] < 0) wander(g);
                return next[g.t * 4 + g.d] >= 0;
            }
            if (g.worn) return stage.walk(game, g); // the player walks in them
            if (g.run) {
                if (next[g.t * 4 + g.d] >= 0) return true;
                g.run = false; g.boost = 1;
                g.kind.crash?.(game, g);
                if (g.hold > 0 || g.daze > 0 || game.state !== 'play') return false;
            }
            if (g.flee > 0) { g.d = escape(g); return next[g.t * 4 + g.d] >= 0; }
            if (!g.scared && g.kind.spot && g.kind.spot(game, g)) return false; // crouches here before a charge
            if (g.turn) {
                g.turn = false;
                if (next[g.t * 4 + reverse(g.d)] >= 0) { g.d = reverse(g.d); emit('ghost-turn', {i: g.i}); return true; }
            }
            if (g.scared || (game.rules.cunning < 1 && !g.kind.mini && rnd() > game.rules.cunning)) wander(g);
            else g.d = steer(maze, g.t, g.d, aim(maze, g.kind, g.i, g.t, stage?.seen?.(game, g) ?? game.pac.t, game.pac.d, game.ghosts[0].t, game.scatter()), next, dist);
            return next[g.t * 4 + g.d] >= 0; // a closed gate can leave nowhere to go for a moment
        }

        game.ghostSpeed = g => {
            const r = game.rules;
            if (g.state === 'eyes') return r.eyesSpeed;
            if (g.state === 'leave') return 3.2;
            if (maze.tunnel[g.t]) return r.tunnelSpeed;
            if (g.flee > 0) return r.pacSpeed * 1.15;
            return (g.scared ? r.frightSpeed : r.ghostSpeed[Math.min(g.i, 3)] * (g.kind.speed || 1) * g.boost) * (stage?.tread ? stage.tread(game, g) : 1);
        };

        function moveGhost(g, dt) {
            if (g.state === 'gone') return;
            if (g.state !== 'eyes' && game.frozen > 0) return;
            if (g.inside > 0) { g.inside -= dt; return; }
            if (g.state === 'house') {
                g.wait -= dt;
                if (g.wait > 0) return;
                g.state = 'leave';
            }
            if (g.stun > 0) g.stun -= dt;
            if (g.flee > 0) g.flee -= dt;
            if (g.daze > 0) { g.daze -= dt; return; }
            if (g.state === 'hunt' && !g.scared && g.kind.think) g.kind.think(game, g, dt);
            if (g.hold > 0) { g.hold -= dt; return; }
            let time = dt;
            while (time > 1e-9) {
                if (g.p === 0 && !chooseGhostWay(g)) return;
                const speed = game.ghostSpeed(g) * (g.state === 'eyes' ? 1 : pace(g.t, g.d));
                const move = Math.min(speed * time, 1 - g.p);
                g.p += move; time -= move / speed;
                if (g.p >= 1 - 1e-9) {
                    g.t = (g.state === 'hunt' ? maze.open : maze.nextHome)[g.t * 4 + g.d]; g.p = 0;
                    g.kind.step?.(game, g);
                    if (stage?.stirs && g.state === 'hunt' && !g.scared && maze.portal[g.t] >= 0 && maze.dist[game.pac.t * maze.N + g.t] <= NEAR) { g.inside = stage.stirs; emit('stir', {t: g.t, i: g.i}); return; } // the ring moves before somebody comes out beside the runner
                }
            }
        }

        function meet(g, before, after, ghostBefore) {
            if ((g.state !== 'hunt' && g.state !== 'leave') || g.inside > 0 || g.stun > 0 || (g.daze > 0 && !g.scared)) return false;
            const now = game.position(g);
            // A trip through a portal is not a flight across the board.
            if (stage && Math.hypot(now.x - ghostBefore.x, now.y - ghostBefore.y) > 1.5 && Math.abs(now.x - ghostBefore.x) < maze.W - 2) ghostBefore = now;
            if (closestApproach(maze, before, after, ghostBefore, now) >= (g.boss ? 0.8 : 0.6)) return false;
            if (g.scared) {
                if (g.boss) { g.kind.bitten?.(game, g); game.hurtBoss(g); return game.state !== 'play'; }
                game.combo++; game.caught++;
                const points = 100 * 2 ** game.combo;
                g.state = 'eyes'; g.scared = false; g.turn = false;
                game.freeze = options.quick ? 0 : 0.35;
                addScore(points);
                emit('ghost', {points, i: g.i, t: g.t});
                return false;
            }
            if (stage?.bump?.(game, g)) return game.state !== 'play';
            if (game.shield) {
                game.shield = false; emit('shield', {t: g.t});
                if (g.boss) { g.stun = 2.5; g.hold = 1.5; g.run = false; } else { g.state = 'eyes'; g.hold = 0; g.run = false; }
                return false;
            }
            return die(g.i);
        }
        function die(i) {
            game.lives--; game.deaths++;
            game.state = 'dying';
            game.timer = options.quick ? 0 : 1.5;
            emit('death', {i});
            return true;
        }
        game.die = die;
        game.find = name => { if (name === 'shield') game.shield = true; else game[name === 'freeze' ? 'frozen' : name] = ITEM_TIME[name]; emit('item', {name, t: game.pac.t}); };
        game.reward = (points, type) => { addScore(points); emit(type, {points, t: game.pac.t}); };

        /* Clocks that only stages have. */
        function runStage(dt) {
            for (const name of ['magnet', 'frozen', 'double']) if (game[name] > 0) game[name] = Math.max(0, game[name] - dt);
            if (game.chain && (game.chainLeft -= dt) <= 0) game.chain = 0;
            if (game.item && (game.item.left -= dt) <= 0) game.item = null;
            if (parts && options.lures) options.lures.step(game, dt, rnd);
            if (stage.rule === 'dark') game.light = game.fright > 0 ? 5.5 : Math.max(2.4, game.light - 0.17 * dt);
            for (let i = game.bricks.length; i--;) if ((game.bricks[i].left -= dt) <= 0) game.bricks.splice(i, 1);
            for (let i = game.regrow.length; i--;) if ((game.regrow[i].left -= dt) <= 0) {
                const {t} = game.regrow[i];
                game.regrow.splice(i, 1);
                if (!game.pellets[t]) { game.pellets[t] = 2; game.left++; emit('regrow', {t}); }
            }
            if (game.boss && !game.spent && (game.unhurt += dt) >= NUDGE) { game.unhurt = 0; emit('nudge'); }
            for (const mark of game.marks) if (mark.left > 0 && (mark.left -= dt) <= 0) { mark.left = 0; mark.on = false; }
            if (maze.variants.length > 1) {
                game.gateLeft -= dt;
                if (!game.gateWarned && game.gateLeft < stage.gate.warn) { game.gateWarned = true; emit('gate-warn'); }
                if (game.gateLeft <= 0 && stage.waits?.(game, maze.variants[(game.gate + 1) % maze.variants.length])) game.gateLeft = 0;
                else if (game.gateLeft <= 0) {
                    game.gate = (game.gate + 1) % maze.variants.length; game.gateLeft = stage.gate.period; game.gateWarned = false;
                    maze = game.maze = maze.variants[game.gate];
                    emit('gate');
                    stage.onGate?.(game, game.gate + 1);
                }
            }
            luna?.tick(dt); if (game.state !== 'play') return;
            stage.tick?.(game, dt);
            if (stage.attacks && game.state === 'play') { stage.attacks.habits(game, dt); stage.attacks.tick(game, dt); }
        }

        game.step = (dt = STEP) => {
            if (game.state === 'over' || game.state === 'won') return;
            if (game.state !== 'play') {
                game.timer -= dt;
                if (game.timer > 0) return;
                if (game.state === 'ready') { game.state = 'play'; emit('go');
                // Nobody loses their last life without having been told how a boss is beaten.
                if (game.boss && !game.spent && !game.bitten && (game.lives === 1 || game.deaths > 0)) { game.unhurt = 0; emit('nudge'); } return; }
                if (game.state === 'dying') {
                    if (game.lives > 0) place();
                    else { game.state = 'over'; emit('over'); }
                    return;
                }
                if (game.state === 'turn') { nextPart(); return; }
                if (stage) { game.state = 'won'; emit('won'); return; }
                game.level++;
                startLevel();
                emit('level');
                return;
            }
            if (game.freeze > 0) { game.freeze -= dt; return; }
            game.time += dt;
            if (game.fright > 0) {
                game.fright -= dt;
                if (game.fright <= 0) { game.fright = 0; game.ghosts.forEach(g => { g.scared = false; }); }
            } else {
                game.phaseLeft -= dt;
                if (game.phaseLeft <= 0) {
                    game.phase++;
                    game.phaseLeft = PHASES[game.phase] * (game.scatter() ? game.rules.scatterScale : 1);
                    game.ghosts.forEach(g => { if (g.state === 'hunt' && !g.run) g.turn = true; });
                }
            }
            if (game.fruit && (game.fruit.left -= dt) <= 0) game.fruit = null;
            if (stage) { runStage(dt); if (game.state !== 'play') return; }

            let before = game.position(game.pac);
            movePac(dt);
            if (game.state !== 'play') return;
            const after = game.position(game.pac);
            if (stage && Math.hypot(after.x - before.x, after.y - before.y) > 1.5 && Math.abs(after.x - before.x) < maze.W - 2) before = after;
            for (const g of game.ghosts) {
                const from = game.position(g);
                moveGhost(g, dt);
                if (game.state !== 'play' || meet(g, before, after, from)) return;
            }
            if (game.left === 0 && !game.spent && !game.mini && game.way < 0) {
                if (!game.boss) win();
                else { game.pellets = maze.pellets.slice(); game.left = maze.total; game.regrow.length = 0; luna?.refill(); emit('refill'); }
            }
        };

        startLevel();
        return game;
    }

    /*
     * The self-playing pilot: a beam search over the next few seconds. Every candidate route is played
     * forward against the ghosts' own rules (their targets, speeds, phases and exits), so it sees a pinch
     * coming, takes a power pellet when ghosts are near enough to catch, and only chases what it can reach.
     */
    function createPilot(maze, tuning = {}) {
        const BEAM = tuning.beam || 12, DEPTH = tuning.depth || 24, MAX = BEAM * 4;
        const {W, N, tunnel, ice} = maze;
        let {nextHome, homeDist, exitDist, open, ox, oy} = maze; // with streets that move these follow the game
        let theirs = null, next = maze.next, dist = maze.dist; // with gates these follow the forecast
        // One bit per tile worth visiting (and one for the fruit) records what a route has eaten.
        const bit = new Int16Array(N).fill(-1);
        let bits = 1;
        for (let t = 0; t < N; t++) if (maze.pellets[t] || ((tuning.goals || tuning.parts) && maze.floor[t])) bit[t] = bits++;
        const words = Math.ceil(bits / 32);
        const ate = (s, a, k) => s.eaten[a * words + (k >> 5)] & (1 << (k & 31));
        const eat = (s, a, k) => { s.eaten[a * words + (k >> 5)] |= 1 << (k & 31); };
        const HUNT = 0, HOUSE = 1, LEAVE = 2, EYES = 3, GONE = 4;
        const NAMES = {hunt: HUNT, house: HOUSE, leave: LEAVE, eyes: EYES, gone: GONE};
        const make = (size, G) => ({
            tile: new Int16Array(size), dir: new Int8Array(size), first: new Int8Array(size), value: new Float64Array(size), rank: new Float64Array(size),
            fright: new Float32Array(size), combo: new Int8Array(size), eaten: new Uint32Array(size * words),
            gt: new Int16Array(size * G), gd: new Int8Array(size * G), gp: new Float32Array(size * G), gs: new Int8Array(size * G),
            scared: new Uint8Array(size * G), turn: new Uint8Array(size * G), run: new Uint8Array(size * G), wait: new Float32Array(size * G)
        });
        let G = 4, now = make(MAX, G), then = make(MAX, G), kinds = KINDS, boosts = [1, 1, 1, 1], charging = [], flipped = false;
        const order = new Int16Array(MAX), perTile = new Uint8Array(N), food = new Uint8Array(N), foodTiles = new Int16Array(N), goal = new Uint8Array(N);

        function copy(from, a, to, b) {
            to.first[b] = from.first[a]; to.value[b] = from.value[a]; to.fright[b] = from.fright[a]; to.combo[b] = from.combo[a];
            for (let w = 0; w < words; w++) to.eaten[b * words + w] = from.eaten[a * words + w];
            for (let i = 0; i < G; i++) {
                const p = a * G + i, q = b * G + i;
                to.gt[q] = from.gt[p]; to.gd[q] = from.gd[p]; to.gp[q] = from.gp[p]; to.gs[q] = from.gs[p];
                to.scared[q] = from.scared[p]; to.turn[q] = from.turn[p]; to.wait[q] = from.wait[p]; to.run[q] = from.run[p];
            }
        }

        function forecastGhost(s, a, i, time, rules, scatter) {
            const q = a * G + i, less = theirs && !kinds[i].free, go = less ? theirs.next : next, span = less ? theirs.dist : dist;
            if (s.gs[q] === GONE) return;
            if (s.gs[q] === HOUSE) { s.wait[q] -= time; if (s.wait[q] > 0) return; s.gs[q] = LEAVE; }
            else if (s.wait[q] > 0 && s.gs[q] === HUNT) { s.wait[q] -= time; return; }
            const t0 = s.gt[q];
            let speed = s.gs[q] === EYES ? rules.eyesSpeed : s.gs[q] === LEAVE ? 3.2 : tunnel[t0] ? rules.tunnelSpeed
                : s.scared[q] ? rules.frightSpeed : rules.ghostSpeed[i < 3 ? i : 3] * (kinds[i].speed || 1) * (s.run[q] || !charging[i] ? boosts[i] : 1);
            if (maze.hasBelts && s.gs[q] !== EYES) speed *= beltPace(maze, t0, s.gd[q], flipped);
            let distance = speed * time;
            while (distance > 1e-6) {
                if (s.gp[q] === 0) {
                    const t = s.gt[q];
                    if (s.gs[q] === EYES) {
                        if (t === maze.home) { s.gs[q] = HOUSE; s.wait[q] = 0.7; return; }
                        s.gd[q] = downhill(nextHome, homeDist, t);
                    } else if (s.gs[q] === LEAVE && t !== maze.exit) {
                        s.gd[q] = downhill(nextHome, exitDist, t);
                    } else if (s.gs[q] === LEAVE) {
                        s.gs[q] = HUNT; s.turn[q] = 0;
                        s.gd[q] = s.tile[a] % W > t % W ? RIGHT : LEFT;
                    } else if (s.run[q] && go[t * 4 + s.gd[q]] >= 0) {
                        // A charge goes straight on until a wall ends it.
                    } else if (s.turn[q] && go[t * 4 + ((s.gd[q] + 2) & 3)] >= 0) {
                        s.turn[q] = 0; s.run[q] = 0; s.gd[q] = (s.gd[q] + 2) & 3;
                    } else if (s.scared[q]) {
                        // Real ones wander at random. Assume the worst: they run away.
                        let far = -1, pick = (s.gd[q] + 2) & 3;
                        const back = pick;
                        for (let d = 0; d < 4; d++) {
                            const n = go[t * 4 + d];
                            if (d !== back && n >= 0 && span[n * N + s.tile[a]] > far) { far = span[n * N + s.tile[a]]; pick = d; }
                        }
                        s.gd[q] = pick;
                    } else {
                        s.run[q] = 0;
                        s.gd[q] = steer(maze, t, s.gd[q], aim(maze, kinds[i], i, t, s.tile[a], s.dir[a], s.gt[a * G], scatter), go, span);
                    }
                    if (s.gs[q] === HUNT && go[t * 4 + s.gd[q]] < 0) return;
                }
                const move = Math.min(distance, 1 - s.gp[q]);
                s.gp[q] += move; distance -= move;
                if (s.gp[q] >= 1 - 1e-5) { const way = s.gt[q] * 4 + s.gd[q]; s.gt[q] = s.gs[q] === HUNT && go[way] >= 0 ? go[way] : nextHome[way]; s.gp[q] = 0; }
            }
        }

        /* Returns the gap to a hunting ghost, or -1 when it catches Pac-Man. Eats scared ghosts it touches. */
        function touch(s, a, x, y, depth) {
            let nearest = 9;
            for (let i = 0; i < G; i++) {
                const q = a * G + i;
                if (s.gs[q] !== HUNT && s.gs[q] !== LEAVE) continue;
                const t = s.gt[q], d = s.gd[q], p = s.gp[q];
                let dx = Math.abs(t % W + (ox ? ox[t] : 0) + DX[d] * p - x);
                if (dx > W / 2) dx = W - dx;
                const g = dx + Math.abs(((t / W) | 0) + (oy ? oy[t] : 0) + DY[d] * p - y);
                if (s.scared[q]) {
                    if (g < 0.6) {
                        s.combo[a]++;
                        s.value[a] += (kinds[i].boss ? 900 : Math.min(800, 100 * 2 ** s.combo[a])) * (1 - depth * 0.02);
                        s.gs[q] = EYES; s.scared[q] = 0;
                    }
                } else if (g < 0.85) return -1;
                else if (g < nearest) nearest = g;
            }
            return nearest;
        }

        const floorTiles = [];
        for (let t = 0; t < N; t++) if (maze.floor[t]) floorTiles.push(t);
        const hunters = new Int32Array(12);
        /* How cornered a position is: the tiles Pac-Man would reach before any hunting ghost. */
        function cornered(s, a, ratio) {
            const from = s.tile[a] * N, q = a * G;
            let count = 0;
            for (let i = 0; i < G; i++) if ((s.gs[q + i] === HUNT || s.gs[q + i] === LEAVE) && !s.scared[q + i]) hunters[count++] = (s.gs[q + i] === LEAVE ? maze.exit : s.gt[q + i]) * N;
            if (!count) return 0;
            let room = 0;
            for (let k = 0; k < floorTiles.length && room < 40; k++) {
                const t = floorTiles[k], mine = dist[from + t] * ratio;
                if (ox && dist[from + t] === 255) continue; // folded away
                let free = 1;
                for (let i = 0; i < count; i++) if (dist[hunters[i] + t] <= mine) { free = 0; break; }
                room += free;
            }
            return 40 - room;
        }

        /* Against a boss: a bright pellet, and then the boss. */
        function bossGoals(game) {
            const blue = game.ghosts.filter(g => g.boss && g.scared), out = [];
            if (blue.length) return blue.map(g => g.t);
            for (let t = 0; t < N; t++) if (game.pellets[t] === 2) out.push(t);
            return out;
        }

        let successor = null; // a long stage changes its street: every part gets a pilot of its own
        return function pilot(game) {
            if (game.parts > 1 && (game.board !== maze || !tuning.parts)) {
                if (successor?.part !== game.part) {
                    const {stage} = game, one = createPilot(game.board, {...tuning, parts: true, goals: !!stage.boss || !!stage.goals});
                    successor = {part: game.part, fly: stage.autoplay ? stage.autoplay(one) : one};
                }
                return successor.fly(game);
            }
            const {pac, rules, pellets, ghosts} = game;
            if (ghosts.length !== G) { G = ghosts.length; now = make(MAX, G); then = make(MAX, G); }
            kinds = ghosts.map(g => g.kind); boosts = ghosts.map(g => g.boost); charging = ghosts.map(g => g.run); flipped = game.beltFlip;
            const step = 1 / rules.pacSpeed, gates = maze.variants.length > 1;
            ({next, dist, nextHome, homeDist, exitDist, open, ox, oy} = game.maze); theirs = game.maze.theirs || null;
            let foodCount = 0;
            const goals = game.way >= 0 ? [game.way] : tuning.goals ? game.stage.goals ? game.stage.goals(game) : bossGoals(game) : null;
            goal.fill(0);
            if (goals && goals.length) for (const t of goals) { goal[t] = 1; foodTiles[foodCount++] = t; }
            else for (let t = 0; t < N; t++) if (pellets[t]) foodTiles[foodCount++] = t;
            const {item} = game, helmet = item?.name === 'luna' && game.fright <= 0 && dist[pac.t * N + item.t] * step < item.left - 0.5; // Luna's helmet is worth a walk
            if (helmet) { foodTiles[0] = item.t; foodCount = 1; }
            maze.flood(open, foodTiles.subarray(0, foodCount), food);

            // The root state.
            now.tile[0] = pac.t; now.dir[0] = pac.d; now.first[0] = -1; now.value[0] = 0;
            now.fright[0] = game.fright; now.combo[0] = game.combo;
            for (let w = 0; w < words; w++) now.eaten[w] = 0;
            for (let i = 0; i < G; i++) {
                const g = ghosts[i];
                now.gt[i] = g.t; now.gd[i] = g.d; now.gp[i] = g.p; now.gs[i] = g.kind.mini && game.stage.tame?.(game, g) ? GONE : NAMES[g.state]; // no danger from it now
                now.wait[i] = g.state === 'house' ? g.wait : Math.max(g.hold, g.daze, g.inside || 0, game.frozen);
                now.scared[i] = g.scared ? 1 : 0; now.turn[i] = g.turn ? 1 : 0; now.run[i] = g.run ? 1 : 0;
            }
            let alive = 1, best = pac.d, phase = game.phase, phaseLeft = game.phaseLeft, gate = game.gate, gateLeft = game.gateLeft;
            const fruitTile = game.fruit ? game.fruit.t : -1, lure = game.lure?.kind === 'door' ? null : game.lure, itemTile = game.item ? game.item.t : lure ? lure.t : -1, itemLeft = (game.item || lure)?.left;

            for (let depth = 1; depth <= DEPTH; depth++) {
                let flip = false;
                if (depth * step > game.fright) {
                    phaseLeft -= step;
                    if (phaseLeft <= 0) { phase++; phaseLeft = PHASES[phase] * (phase % 2 ? 1 : rules.scatterScale); flip = true; }
                }
                if (gates && (gateLeft -= step) <= 0) { gate = (gate + 1) % maze.variants.length; const to = maze.variants[gate]; gateLeft = game.stage.gate.times?.(to) ?? game.stage.gate.period; ({next, dist, nextHome, homeDist, exitDist, open, ox, oy} = to); }
                if (game.stage?.mazeAt) { const later = game.stage.mazeAt(game, depth * step); next = later.next; dist = later.dist; } // what the ways through will be then
                const scatter = phase % 2 === 0;
                let made = 0;
                for (let a = 0; a < alive; a++) {
                    const t = now.tile[a];
                    const only = ice[t] && (depth > 1 || pac.moving) && next[t * 4 + now.dir[a]] >= 0 ? now.dir[a] : -1; // still sliding
                    for (let d = 0; d < 4; d++) {
                        const n = next[t * 4 + d];
                        if (n < 0 || (only >= 0 && d !== only)) continue;
                        if (game.stage?.blocked && game.stage.blocked(game, t, n, depth * step)) continue;
                        if (game.stage?.attacks?.threat(game, t, n, depth * step)) continue;
                        const b = made;
                        copy(now, a, then, b);
                        then.tile[b] = t; then.dir[b] = d;
                        if (depth === 1) then.first[b] = d;
                        let time = maze.hasBelts ? step / beltPace(maze, t, d, flipped) : step;
                        if (game.bricks.length && game.bricks.some(brick => brick.t === n)) time /= 0.35;
                        if (game.stage?.wade) time /= game.stage.wade(game, t, depth * step); // slow ground, or a load
                        if (flip) for (let i = 0; i < G; i++) if (then.gs[b * G + i] === HUNT) then.turn[b * G + i] = 1;
                        if (then.fright[b] > 0 && (then.fright[b] -= time) <= 0) for (let i = 0; i < G; i++) then.scared[b * G + i] = 0;
                        const x = t % W + (ox ? ox[t] : 0), y = ((t / W) | 0) + (oy ? oy[t] : 0);
                        for (let i = 0; i < G; i++) forecastGhost(then, b, i, time / 2, rules, scatter);
                        let close = touch(then, b, x + DX[d] / 2, y + DY[d] / 2, depth);
                        if (close < 0) continue;
                        then.tile[b] = n;
                        for (let i = 0; i < G; i++) forecastGhost(then, b, i, time / 2, rules, scatter);
                        const after = touch(then, b, n % W + (ox ? ox[n] : 0), ((n / W) | 0) + (oy ? oy[n] : 0), depth);
                        if (after < 0) continue;
                        close = Math.min(close, after);
                        if (close < 2.5) then.value[b] -= (2.5 - close) * 14;
                        if (game.press > 0 && game.stage.danger && game.stage.danger(game, n) && Math.abs(depth * step - game.press) < 0.3) continue;

                        if (goal[n] && !ate(then, b, bit[n])) { eat(then, b, bit[n]); then.value[b] += 160 * (1 - depth * 0.025); }
                        else if (pellets[n] && !ate(then, b, bit[n])) {
                            eat(then, b, bit[n]);
                            const soon = 1 - depth * 0.018;
                            if (pellets[n] === 1) {
                                // Leftovers are expensive to come back for, so clear them while passing.
                                let around = 0;
                                for (let e = 0; e < 4; e++) { const m = open[n * 4 + e]; if (m >= 0 && pellets[m]) around++; }
                                then.value[b] += (10 + (around < 2 ? 5 : 0)) * soon;
                            } else {
                                // Worth it only for the ghosts caught afterwards, which the forecast adds.
                                then.value[b] += foodCount < 12 ? 10 : -70;
                                then.fright[b] = rules.fright; then.combo[b] = 0;
                                for (let i = 0; i < G; i++) {
                                    const q = b * G + i;
                                    if (then.gs[q] !== EYES && !kinds[i].immune) { then.scared[q] = 1; if (then.gs[q] === HUNT) then.turn[q] = 1; }
                                }
                            }
                        }
                        if (((n === fruitTile && depth * step < game.fruit.left) || (n === itemTile && depth * step < itemLeft)) && !ate(then, b, 0)) {
                            eat(then, b, 0);
                            then.value[b] += n === fruitTile ? Math.min(120, game.fruit.points * 0.4) : 90;
                        }
                        then.rank[b] = then.value[b] - food[n] * 3;
                        order[made] = made;
                        made++;
                    }
                }
                if (!made) return best; // every route ends here: take the one that lasted longest
                if (depth === DEPTH) {
                    let top = -Infinity;
                    for (let a = 0; a < made; a++) {
                        let far = 0;
                        if (foodCount) {
                            far = 60;
                            for (let f = 0; f < foodCount; f++) {
                                const m = foodTiles[f];
                                if (ate(then, a, helmet ? 0 : bit[m])) continue;
                                const g = dist[then.tile[a] * N + m];
                                if (g < far) far = g;
                            }
                            if (far === 60) far = -20; // the board is clear on this route
                        }
                        const score = then.value[a] - far * 4 - cornered(then, a, rules.ghostSpeed[0] / rules.pacSpeed) * (tuning.caution ?? 3);
                        if (score > top) { top = score; best = then.first[a]; }
                    }
                    return best;
                }
                const ranked = order.subarray(0, made).sort((p, q) => then.rank[q] - then.rank[p]);
                perTile.fill(0);
                let kept = 0;
                best = then.first[ranked[0]];
                for (let r = 0; r < made && kept < BEAM; r++) {
                    const a = ranked[r], t = then.tile[a];
                    if (perTile[t] >= 3) continue;
                    perTile[t]++;
                    copy(then, a, now, kept);
                    now.tile[kept] = t; now.dir[kept] = then.dir[a];
                    kept++;
                }
                alive = kept;
            }
            return best;
        };
    }

    /* A score that survives blocked, full or missing storage by staying in memory. */
    function createStore(getStorage, key) {
        let memory = 0;
        return {
            get() {
                try { memory = Math.max(memory, parseInt(getStorage().getItem(key), 10) || 0); } catch (error) { /* storage is blocked */ }
                return memory;
            },
            set(value) {
                memory = Math.max(memory, value);
                try { getStorage().setItem(key, String(memory)); } catch (error) { /* storage is blocked */ }
                return memory;
            }
        };
    }

    return {
        UP, LEFT, DOWN, RIGHT, DX, DY, STEP, reverse, FRUIT, GHOST_NAMES, PHASES,
        mazes: {wide: buildMaze(WIDE), tall: buildMaze(TALL)},
        KINDS, buildMaze, rewire, random, levelRules, aim, beltPace, ghostTarget, steer, gap, closestApproach, createGame, createPilot, createStore
    };
});

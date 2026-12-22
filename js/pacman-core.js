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
     * - house door   H house   space: floor without a pellet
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

    function buildMaze(half) {
        const rows = half.map(r => r + [...r.slice(0, -1)].reverse().join(''));
        const W = rows[0].length, H = rows.length, N = W * H;
        const text = rows.join('');
        const id = (x, y) => y * W + x;
        const floor = new Uint8Array(N), house = new Uint8Array(N), tunnel = new Uint8Array(N), pellets = new Uint8Array(N);
        let door = -1;
        for (let t = 0; t < N; t++) {
            const c = text[t];
            if (c === '-') door = t;
            if (c === '-' || c === 'H') house[t] = 1;
            else if (c !== '#') floor[t] = 1;
            if (c === '_') tunnel[t] = 1;
            if (c === '.') pellets[t] = 1;
            if (c === 'o') pellets[t] = 2;
        }
        const next = new Int16Array(N * 4).fill(-1);      // where Pac-Man and hunting ghosts can go
        const nextHome = new Int16Array(N * 4).fill(-1);  // the same plus the ghost house
        for (let t = 0; t < N; t++) {
            if (!floor[t] && !house[t]) continue;
            const x = t % W, y = (t / W) | 0;
            for (let d = 0; d < 4; d++) {
                const ny = y + DY[d];
                if (ny < 0 || ny >= H) continue;
                const n = id((x + DX[d] + W) % W, ny);
                if (floor[t] && floor[n]) next[t * 4 + d] = n;
                if ((floor[n] || house[n])) nextHome[t * 4 + d] = n;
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
        const dist = new Uint8Array(N * N).fill(255);
        for (let t = 0; t < N; t++) if (floor[t]) flood(next, [t], dist.subarray(t * N, (t + 1) * N));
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
        let start = -1;
        for (let y = H - 1; y > doorY + 2; y--) if (text[id(mid, y)] === ' ' && y > doorY + 3) { start = id(mid, y); break; }
        return {
            rows, W, H, N, id, floor, house, tunnel, pellets, next, nextHome, dist, nearest, flood,
            door, home, exit, start, fruit: id(mid, doorY + 3),
            homeDist: flood(nextHome, [home], new Uint8Array(N)),
            exitDist: flood(nextHome, [exit], new Uint8Array(N)),
            ghostStart: [exit, home, home - 1, home + 1],
            corners: [nearest[id(W - 2, 1)], nearest[id(1, 1)], nearest[id(W - 2, H - 2)], nearest[id(1, H - 2)]],
            total: pellets.reduce((n, p) => n + (p ? 1 : 0), 0)
        };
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

    /* Best way on without turning back. Two ghosts at the same junction may still disagree on the target. */
    function steer(maze, tile, dir, target) {
        const {next, dist, N} = maze, back = (dir + 2) & 3;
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

    function createGame(options = {}) {
        const maze = options.maze;
        const rnd = random(options.seed === undefined ? 1 : options.seed);
        const game = {
            maze, rnd, state: 'ready', timer: 0, time: 0, score: 0, lives: options.lives || 3, level: options.level || 1,
            rules: null, pellets: null, left: 0, fright: 0, combo: 0, phase: 0, phaseLeft: 0, freeze: 0,
            fruit: null, fruitsShown: 0, nextLife: 5000, events: [], pilot: options.pilot || null,
            pac: {t: 0, d: LEFT, want: LEFT, p: 0, moving: false},
            ghosts: GHOST_NAMES.map((name, i) => ({i, name, t: 0, d: LEFT, p: 0, state: 'house', scared: false, turn: false, wait: 0}))
        };

        const emit = (type, data) => { game.events.push({type, ...data}); };
        game.position = e => ({x: e.t % maze.W + DX[e.d] * e.p, y: ((e.t / maze.W) | 0) + DY[e.d] * e.p});
        game.scatter = () => game.phase % 2 === 0;

        function addScore(points) {
            game.score += points;
            if (game.score >= game.nextLife) {
                game.lives++;
                game.nextLife += 15000;
                emit('life');
            }
        }

        function place() {
            Object.assign(game.pac, {t: maze.start, d: LEFT, want: LEFT, p: 0, moving: false});
            game.ghosts.forEach((g, i) => Object.assign(g, {
                t: maze.ghostStart[i], d: i ? UP : LEFT, p: 0, state: i ? 'house' : 'hunt', scared: false, turn: false, wait: game.rules.release[i]
            }));
            game.fright = 0; game.combo = 0; game.freeze = 0; game.phase = 0; game.fruit = null;
            game.phaseLeft = PHASES[0] * game.rules.scatterScale;
            game.state = 'ready';
            game.timer = options.quick ? 0 : 1.7;
        }

        function startLevel() {
            game.rules = levelRules(game.level);
            game.pellets = maze.pellets.slice();
            game.left = maze.total;
            game.fruitsShown = 0;
            place();
        }

        function startFright() {
            game.fright = game.rules.fright;
            game.combo = 0;
            for (const g of game.ghosts) {
                if (g.state === 'eyes') continue;
                g.scared = true;
                if (g.state === 'hunt') g.turn = true; // the one moment, with a phase change, when ghosts turn back
            }
        }

        function arrive() {
            const pac = game.pac, what = game.pellets[pac.t];
            if (what) {
                game.pellets[pac.t] = 0;
                game.left--;
                addScore(what === 2 ? 50 : 10);
                emit(what === 2 ? 'power' : 'pellet');
                if (what === 2) startFright();
                const eaten = maze.total - game.left;
                if ((game.fruitsShown === 0 && eaten >= maze.total * 0.35) || (game.fruitsShown === 1 && eaten >= maze.total * 0.7)) {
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
        }

        function movePac(distance) {
            const pac = game.pac;
            while (distance > 1e-9) {
                if (pac.p === 0) {
                    if (game.pilot) pac.want = game.pilot(game);
                    if (maze.next[pac.t * 4 + pac.want] >= 0) pac.d = pac.want;
                    if (maze.next[pac.t * 4 + pac.d] < 0) { pac.moving = false; return; }
                }
                pac.moving = true;
                const move = Math.min(distance, 1 - pac.p);
                pac.p += move; distance -= move;
                if (pac.p >= 1 - 1e-9) { pac.t = maze.next[pac.t * 4 + pac.d]; pac.p = 0; arrive(); }
            }
        }

        /* Turns are remembered until they fit. Reversing is immediate; a turn just past a corner still counts. */
        game.turn = dir => {
            const pac = game.pac;
            pac.want = dir;
            if (pac.p === 0) return;
            if (dir === reverse(pac.d)) {
                pac.t = maze.next[pac.t * 4 + pac.d]; pac.d = dir; pac.p = 1 - pac.p;
            } else if (dir !== pac.d && pac.p < 0.25 && maze.next[pac.t * 4 + dir] >= 0) {
                pac.d = dir;
            }
        };

        function chooseGhostWay(g) {
            if (g.state === 'eyes') {
                if (g.t === maze.home) { g.state = 'house'; g.wait = 0.7; g.scared = false; return false; }
                g.d = downhill(maze.nextHome, maze.homeDist, g.t);
                return true;
            }
            if (g.state === 'leave') {
                if (g.t !== maze.exit) { g.d = downhill(maze.nextHome, maze.exitDist, g.t); return true; }
                g.state = 'hunt'; g.turn = false;
                g.d = game.pac.t % maze.W > g.t % maze.W ? RIGHT : LEFT;
                return true;
            }
            if (g.turn) {
                g.turn = false;
                if (maze.next[g.t * 4 + reverse(g.d)] >= 0) { g.d = reverse(g.d); emit('ghost-turn', {i: g.i}); return true; }
            }
            if (g.scared) {
                const ways = [];
                for (let d = 0; d < 4; d++) if (d !== reverse(g.d) && maze.next[g.t * 4 + d] >= 0) ways.push(d);
                g.d = ways.length ? ways[(rnd() * ways.length) | 0] : reverse(g.d);
            } else {
                g.d = steer(maze, g.t, g.d, ghostTarget(maze, g.i, g.t, game.pac.t, game.pac.d, game.ghosts[0].t, game.scatter()));
            }
            return true;
        }

        game.ghostSpeed = g => {
            const r = game.rules;
            if (g.state === 'eyes') return r.eyesSpeed;
            if (g.state === 'leave') return 3.2;
            if (maze.tunnel[g.t]) return r.tunnelSpeed;
            return g.scared ? r.frightSpeed : r.ghostSpeed[g.i];
        };

        function moveGhost(g, dt) {
            if (g.state === 'house') {
                g.wait -= dt;
                if (g.wait > 0) return;
                g.state = 'leave';
            }
            let distance = game.ghostSpeed(g) * dt;
            while (distance > 1e-9) {
                if (g.p === 0 && !chooseGhostWay(g)) return;
                const move = Math.min(distance, 1 - g.p);
                g.p += move; distance -= move;
                if (g.p >= 1 - 1e-9) { g.t = maze.nextHome[g.t * 4 + g.d]; g.p = 0; }
            }
        }

        function meet(g, before, after, ghostBefore) {
            if (g.state !== 'hunt' && g.state !== 'leave') return false;
            if (closestApproach(maze, before, after, ghostBefore, game.position(g)) >= 0.6) return false;
            if (g.scared) {
                game.combo++;
                const points = 100 * 2 ** game.combo;
                g.state = 'eyes'; g.scared = false; g.turn = false;
                game.freeze = options.quick ? 0 : 0.35;
                addScore(points);
                emit('ghost', {points, i: g.i, t: g.t});
                return false;
            }
            game.lives--;
            game.state = 'dying';
            game.timer = options.quick ? 0 : 1.5;
            emit('death', {i: g.i});
            return true;
        }

        game.step = (dt = STEP) => {
            if (game.state === 'over') return;
            if (game.state !== 'play') {
                game.timer -= dt;
                if (game.timer > 0) return;
                if (game.state === 'ready') { game.state = 'play'; emit('go'); return; }
                if (game.state === 'dying') {
                    if (game.lives > 0) place();
                    else { game.state = 'over'; emit('over'); }
                    return;
                }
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
                    game.ghosts.forEach(g => { if (g.state === 'hunt') g.turn = true; });
                }
            }
            if (game.fruit && (game.fruit.left -= dt) <= 0) game.fruit = null;

            const before = game.position(game.pac);
            movePac(game.rules.pacSpeed * dt);
            const after = game.position(game.pac);
            for (const g of game.ghosts) {
                const from = game.position(g);
                moveGhost(g, dt);
                if (meet(g, before, after, from)) return;
            }
            if (game.left === 0) {
                game.state = 'clear';
                game.timer = options.quick ? 0 : 1.8;
                emit('clear');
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
        const {W, N, next, nextHome, dist, tunnel, homeDist, exitDist} = maze;
        // One bit per pellet (and one for the fruit) records what a route has eaten.
        const bit = new Int16Array(N).fill(-1);
        let bits = 1;
        for (let t = 0; t < N; t++) if (maze.pellets[t]) bit[t] = bits++;
        const words = Math.ceil(bits / 32);
        const ate = (s, a, k) => s.eaten[a * words + (k >> 5)] & (1 << (k & 31));
        const eat = (s, a, k) => { s.eaten[a * words + (k >> 5)] |= 1 << (k & 31); };
        const HUNT = 0, HOUSE = 1, LEAVE = 2, EYES = 3;
        const make = size => ({
            tile: new Int16Array(size), dir: new Int8Array(size), first: new Int8Array(size), value: new Float64Array(size), rank: new Float64Array(size),
            fright: new Float32Array(size), combo: new Int8Array(size), eaten: new Uint32Array(size * words),
            gt: new Int16Array(size * 4), gd: new Int8Array(size * 4), gp: new Float32Array(size * 4), gs: new Int8Array(size * 4),
            scared: new Uint8Array(size * 4), turn: new Uint8Array(size * 4), wait: new Float32Array(size * 4)
        });
        let now = make(MAX), then = make(MAX);
        const order = new Int16Array(MAX), perTile = new Uint8Array(N), food = new Uint8Array(N), foodTiles = new Int16Array(N);

        function copy(from, a, to, b) {
            to.first[b] = from.first[a]; to.value[b] = from.value[a]; to.fright[b] = from.fright[a]; to.combo[b] = from.combo[a];
            for (let w = 0; w < words; w++) to.eaten[b * words + w] = from.eaten[a * words + w];
            for (let i = 0; i < 4; i++) {
                const p = a * 4 + i, q = b * 4 + i;
                to.gt[q] = from.gt[p]; to.gd[q] = from.gd[p]; to.gp[q] = from.gp[p]; to.gs[q] = from.gs[p];
                to.scared[q] = from.scared[p]; to.turn[q] = from.turn[p]; to.wait[q] = from.wait[p];
            }
        }

        function forecastGhost(s, a, i, time, rules, scatter) {
            const q = a * 4 + i;
            if (s.gs[q] === HOUSE) { s.wait[q] -= time; if (s.wait[q] > 0) return; s.gs[q] = LEAVE; }
            const t0 = s.gt[q];
            const speed = s.gs[q] === EYES ? rules.eyesSpeed : s.gs[q] === LEAVE ? 3.2 : tunnel[t0] ? rules.tunnelSpeed : s.scared[q] ? rules.frightSpeed : rules.ghostSpeed[i];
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
                    } else if (s.turn[q] && next[t * 4 + ((s.gd[q] + 2) & 3)] >= 0) {
                        s.turn[q] = 0; s.gd[q] = (s.gd[q] + 2) & 3;
                    } else if (s.scared[q]) {
                        // Real ones wander at random. Assume the worst: they run away.
                        let far = -1, pick = (s.gd[q] + 2) & 3;
                        const back = pick;
                        for (let d = 0; d < 4; d++) {
                            const n = next[t * 4 + d];
                            if (d !== back && n >= 0 && dist[n * N + s.tile[a]] > far) { far = dist[n * N + s.tile[a]]; pick = d; }
                        }
                        s.gd[q] = pick;
                    } else {
                        s.gd[q] = steer(maze, t, s.gd[q], ghostTarget(maze, i, t, s.tile[a], s.dir[a], s.gt[a * 4], scatter));
                    }
                }
                const move = Math.min(distance, 1 - s.gp[q]);
                s.gp[q] += move; distance -= move;
                if (s.gp[q] >= 1 - 1e-5) { s.gt[q] = nextHome[s.gt[q] * 4 + s.gd[q]]; s.gp[q] = 0; }
            }
        }

        /* Returns the gap to a hunting ghost, or -1 when it catches Pac-Man. Eats scared ghosts it touches. */
        function touch(s, a, x, y, depth) {
            let nearest = 9;
            for (let i = 0; i < 4; i++) {
                const q = a * 4 + i;
                if (s.gs[q] !== HUNT && s.gs[q] !== LEAVE) continue;
                const t = s.gt[q], d = s.gd[q], p = s.gp[q];
                let dx = Math.abs(t % W + DX[d] * p - x);
                if (dx > W / 2) dx = W - dx;
                const g = dx + Math.abs(((t / W) | 0) + DY[d] * p - y);
                if (s.scared[q]) {
                    if (g < 0.6) {
                        s.combo[a]++;
                        s.value[a] += Math.min(800, 100 * 2 ** s.combo[a]) * (1 - depth * 0.02);
                        s.gs[q] = EYES; s.scared[q] = 0;
                    }
                } else if (g < 0.85) return -1;
                else if (g < nearest) nearest = g;
            }
            return nearest;
        }

        const floorTiles = [];
        for (let t = 0; t < N; t++) if (maze.floor[t]) floorTiles.push(t);
        /* How cornered a position is: the tiles Pac-Man would reach before any hunting ghost. */
        function cornered(s, a, ratio) {
            const from = s.tile[a] * N, q = a * 4, hunters = [];
            for (let i = 0; i < 4; i++) if ((s.gs[q + i] === HUNT || s.gs[q + i] === LEAVE) && !s.scared[q + i]) hunters.push((s.gs[q + i] === LEAVE ? maze.exit : s.gt[q + i]) * N);
            if (!hunters.length) return 0;
            let room = 0;
            for (let k = 0; k < floorTiles.length && room < 40; k++) {
                const t = floorTiles[k], mine = dist[from + t] * ratio;
                let free = 1;
                for (let i = 0; i < hunters.length; i++) if (dist[hunters[i] + t] <= mine) { free = 0; break; }
                room += free;
            }
            return 40 - room;
        }

        return function pilot(game) {
            const {pac, rules, pellets} = game;
            const time = 1 / rules.pacSpeed;
            let foodCount = 0;
            for (let t = 0; t < N; t++) if (pellets[t]) foodTiles[foodCount++] = t;
            maze.flood(next, foodTiles.subarray(0, foodCount), food);

            // The root state.
            now.tile[0] = pac.t; now.dir[0] = pac.d; now.first[0] = -1; now.value[0] = 0;
            now.fright[0] = game.fright; now.combo[0] = game.combo;
            for (let w = 0; w < words; w++) now.eaten[w] = 0;
            game.ghosts.forEach((g, i) => {
                now.gt[i] = g.t; now.gd[i] = g.d; now.gp[i] = g.p; now.wait[i] = g.wait;
                now.gs[i] = g.state === 'hunt' ? HUNT : g.state === 'house' ? HOUSE : g.state === 'leave' ? LEAVE : EYES;
                now.scared[i] = g.scared ? 1 : 0; now.turn[i] = g.turn ? 1 : 0;
            });
            let alive = 1, best = pac.d, phase = game.phase, phaseLeft = game.phaseLeft;
            const fruitTile = game.fruit ? game.fruit.t : -1;

            for (let depth = 1; depth <= DEPTH; depth++) {
                let flip = false;
                if (depth * time > game.fright) {
                    phaseLeft -= time;
                    if (phaseLeft <= 0) { phase++; phaseLeft = PHASES[phase] * (phase % 2 ? 1 : rules.scatterScale); flip = true; }
                }
                const scatter = phase % 2 === 0;
                let made = 0;
                for (let a = 0; a < alive; a++) {
                    const t = now.tile[a];
                    for (let d = 0; d < 4; d++) {
                        const n = next[t * 4 + d];
                        if (n < 0) continue;
                        const b = made;
                        copy(now, a, then, b);
                        then.tile[b] = t; then.dir[b] = d;
                        if (depth === 1) then.first[b] = d;
                        if (flip) for (let i = 0; i < 4; i++) if (then.gs[b * 4 + i] === HUNT) then.turn[b * 4 + i] = 1;
                        if (then.fright[b] > 0 && (then.fright[b] -= time) <= 0) for (let i = 0; i < 4; i++) then.scared[b * 4 + i] = 0;
                        const x = t % W, y = (t / W) | 0;
                        for (let i = 0; i < 4; i++) forecastGhost(then, b, i, time / 2, rules, scatter);
                        let close = touch(then, b, x + DX[d] / 2, y + DY[d] / 2, depth);
                        if (close < 0) continue;
                        then.tile[b] = n;
                        for (let i = 0; i < 4; i++) forecastGhost(then, b, i, time / 2, rules, scatter);
                        const after = touch(then, b, n % W, (n / W) | 0, depth);
                        if (after < 0) continue;
                        close = Math.min(close, after);
                        if (close < 2.5) then.value[b] -= (2.5 - close) * 14;

                        if (pellets[n] && !ate(then, b, bit[n])) {
                            eat(then, b, bit[n]);
                            const soon = 1 - depth * 0.018;
                            if (pellets[n] === 1) {
                                // Leftovers are expensive to come back for, so clear them while passing.
                                let around = 0;
                                for (let e = 0; e < 4; e++) { const m = next[n * 4 + e]; if (m >= 0 && pellets[m]) around++; }
                                then.value[b] += (10 + (around < 2 ? 5 : 0)) * soon;
                            } else {
                                // Worth it only for the ghosts caught afterwards, which the forecast adds.
                                then.value[b] += foodCount < 12 ? 10 : -70;
                                then.fright[b] = rules.fright; then.combo[b] = 0;
                                for (let i = 0; i < 4; i++) {
                                    const q = b * 4 + i;
                                    if (then.gs[q] !== EYES) { then.scared[q] = 1; if (then.gs[q] === HUNT) then.turn[q] = 1; }
                                }
                            }
                        }
                        if (n === fruitTile && depth * time < game.fruit.left && !ate(then, b, 0)) {
                            eat(then, b, 0);
                            then.value[b] += Math.min(120, game.fruit.points * 0.4);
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
                                if (ate(then, a, bit[m])) continue;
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
        random, levelRules, ghostTarget, steer, gap, closestApproach, createGame, createPilot, createStore
    };
});

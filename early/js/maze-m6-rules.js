/*
 * Bank Two: the board has run out of house numbers and carries on. Half the street is always loaded from the wrong bank, and a token swaps the halves.
 * In the wrong half some lanes look like walls to the neighbors: only the runner walks through. In the right half everybody does.
 * So every coin can be reached at any time, and what a token changes is where the short cuts are that belong to nobody else.
 * Hooks as in maze-dreams.js; maze.theirs = {next, dist} is where neighbors may walk. What is remembered lies in game.bank; js/maze-m6-view.js draws it.
 *   stage.split   how the street is divided: sides, floors, corners, bands or files (narrow stripes)      stage.carry   seconds after which the count runs over and swaps them by itself
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports, need = (file, name) => node ? require(file) : root[name];
    const made = make(need('./pacman-core.js', 'PacmanCore'), need('./maze-ghosts.js', 'MazeGhosts'), need('./maze-attacks.js', 'MazeAttacks'), need('./maze-planner.js', 'MazePlanner'), need('./maze-minis.js', 'MazeMinis').tools);
    if (node) module.exports = made; else root.MazePacks.add('m6', made);
})(typeof self !== 'undefined' ? self : this, function (core, known, attacks, planner, tools) {
    'use strict';
    const NEVER = 255, WARN = 1.6, FOUND = 3.2, LOADING = 0.88, {far, who, near, knock, mini, farthest, spots, lane} = tools;
    const once = (game, what, note) => { const told = game.told || (game.told = {}); if (told[what]) return {}; told[what] = true; return {note}; };
    const bossOf = game => game.ghosts.find(g => g.boss), anger = game => 2 * (game.boss.max - game.boss.hp) / (game.boss.max - 1);

    /* ---------- The two halves ---------- */

    const SPLITS = {
        sides: (x, y, W) => x < W / 2 ? 0 : 1, floors: (x, y, W, H) => y < H / 2 ? 0 : 1, corners: (x, y, W, H) => (x < W / 2 ? 0 : 1) ^ (y < H / 2 ? 0 : 1),
        bands: (x, y, W) => x >= W / 3 && x < W * 2 / 3 ? 1 : 0, files: (x, y, W) => (x / (W / 5) | 0) & 1
    };
    const maps = new WeakMap();
    function measure(maze, next) {
        const dist = new Uint8Array(maze.N * maze.N).fill(NEVER);
        for (let t = 0; t < maze.N; t++) if (maze.floor[t]) maze.flood(next, [t], dist.subarray(t * maze.N, (t + 1) * maze.N));
        return dist;
    }
    /* half: 0 or 1 for each tile. lanes: up to four short cuts in each half, lane: which one a tile belongs to, or -1. ways[wrong]: where neighbors walk while that half is wrong; ways[2]: everywhere. */
    function mapOf(maze, split) {
        if (!maps.has(maze)) maps.set(maze, {});
        const kept = maps.get(maze); if (kept[split]) return kept[split];
        const {N, W, H} = maze, half = new Uint8Array(N), lane = new Int8Array(N).fill(-1), lanes = [], count = [0, 0];
        for (let t = 0; t < N; t++) half[t] = SPLITS[split](t % W, t / W | 0, W, H);
        for (const run of planner.loose(maze, 14, {least: 1, most: 6, gain: 4, apart: 2})) { const h = half[run[0]]; if (count[h] > 3 || run.some(t => half[t] !== h)) continue; count[h]++; for (const t of run) lane[t] = lanes.length; lanes.push(run); }
        const ways = [0, 1].map(wrong => { const next = maze.next.map((n, i) => n >= 0 && lane[n] >= 0 && half[n] === wrong && lane[i >> 2] !== lane[n] ? -1 : n); return {next, dist: measure(maze, next)}; });
        ways.push({next: maze.next, dist: maze.dist});
        return (kept[split] = {split, half, lane, lanes, count, ways});
    }
    const wrong = (game, t) => game.bank.map.half[t] === game.bank.wrong;
    const open = game => { const {bank, maze} = game; maze.theirs = bank.map.ways[bank.found ? 2 : bank.wrong]; };
    /* The other half is loaded. Whoever stands in a lane that has just become a wall to them may still leave it. */
    function swap(game, why) {
        const {bank} = game;
        bank.wrong ^= 1; bank.since = 0; bank.swaps++; bank.left = bank.every; bank.warned = false; bank.why = why; bank.found = false; bank.inside = 0;
        game.maze.swaps = bank.swaps; open(game);
        game.emit('bank', {t: game.pac.t, why, ...once(game, 'bank', 'The halves have swapped. So have the short cuts.')});
        game.stage.swapped?.(game, why);
    }
    const overflow = {
        placed(game) {
            const map = mapOf(game.maze, game.stage.split || 'sides'), every = game.stage.carry || 0, was = game.bank;
            /* The runner starts in the right half: the first thing they see is a street. */
            if (was?.map !== map) game.bank = {map, wrong: map.half[game.maze.start] ^ 1, since: 99, swaps: 0, every, left: every, warned: false, found: false, inside: 0, why: ''};
            Object.assign(game.bank, {left: every, warned: false, found: false, inside: 0}); game.maze.swaps = game.bank.swaps; game.maze.reel = -1; open(game);
        },
        ate(game, t, what) { if (what === 2) swap(game, 'token'); },
        tick(game, dt) {
            const {bank, pac} = game; bank.since += dt;
            if (bank.every && game.fright <= 0) { // while they run from you the count waits
                bank.left -= dt;
                if (!bank.warned && bank.left <= WARN) { bank.warned = true; game.emit('bank-warn', {t: pac.t}); }
                if (bank.left <= 0) swap(game, 'carry');
            }
            /* Nobody lives in a wall: after a while they find you. */
            const hidden = bank.map.lane[pac.t] >= 0 && wrong(game, pac.t); bank.inside = hidden ? bank.inside + dt : 0;
            if (bank.found !== bank.inside > FOUND) { bank.found = !bank.found; open(game); if (bank.found) game.emit('found', {t: pac.t, ...once(game, 'found', 'They have noticed a wall with somebody in it.')}); }
        },
        tread: (game, g) => !g.scared && wrong(game, g.t) ? LOADING : 1
    };
    /* Aim at the tile from which the runner is nearest, when they stand where a neighbor sees a wall. */
    function reach(maze, tile, target) {
        const {theirs, N} = maze;
        if (!theirs || theirs.dist[tile * N + target] < NEVER) return target;
        let best = tile, least = NEVER * 2;
        for (let t = 0; t < N; t++) if (theirs.dist[tile * N + t] < NEVER) { const gap = maze.dist[t * N + target] * 2 + theirs.dist[tile * N + t] * 0.1; if (gap < least) { least = gap; best = t; } }
        return best;
    }

    /* ---------- Who lives there. Looks 600 and up are drawn in maze-m6-view.js ---------- */

    const goal = kind => kind.target || ((maze, tile, pac, dir, lead) => core.ghostTarget(maze, kind.base, tile, pac, dir, lead, false));
    const local = kind => { const base = goal(kind); return {...kind, target: (maze, tile, pac, dir, lead, i) => reach(maze, tile, base(maze, tile, pac, dir, lead, i))}; };
    const hunting = g => g.state === 'hunt' && !g.scared && g.stun <= 0;
    const people = {
        /* It counts its steps on its own display, faster and faster. After nine comes nothing. */
        sum: local({
            key: 'sum', name: 'Sum', nick: 'Sum', look: 600, note: 'Counts its steps and gets faster. After nine it has to start over.', base: 0, speed: 1,
            think(game, g) { g.count = g.count || 0; if (!g.run) g.boost = 0.82 + 0.045 * g.count; },
            step(game, g) { if (!hunting(g)) { g.count = 0; return; } if (++g.count > 9) { g.count = 0; g.hold = 0.9; game.emit('carried', {t: g.t, i: g.i}); } }
        }),
        /* Now and then it rewinds: back along the street it came from. */
        reel: local({
            key: 'reel', name: 'Side B', nick: 'Side B', look: 601, note: 'A tape. Now and then it rewinds and comes the same way again.', base: 1, speed: 0.96,
            think(game, g, dt) {
                g.log = g.log || []; g.wound = (g.wound ?? 6) - dt;
                if (!hunting(g)) { if (g.back) { g.back = false; game.maze.reel = -1; } return; }
                if (g.back && (g.wound <= 0 || g.t === game.maze.reel)) { g.back = false; g.wound = 7; g.boost = 1; game.maze.reel = -1; g.turn = true; }
                else if (!g.back && g.wound <= 0 && g.log.length > 7) { g.back = true; g.wound = 2.6; g.boost = 1.2; g.hold = 0.5; g.turn = true; game.maze.reel = g.log[0]; game.emit('rewind', {t: g.t, i: g.i}); }
            },
            step(game, g) { if (g.back) return; (g.log = g.log || []).push(g.t); if (g.log.length > 9) g.log.shift(); },
            target: (maze, tile, pac, dir, lead) => maze.reel >= 0 && maze.reel !== tile ? maze.reel : core.ghostTarget(maze, 1, tile, pac, dir, lead, false)
        }),
        /* It has to dial first. After that nothing is as quick. */
        dial: local({
            key: 'dial', name: 'Dial-Up', nick: 'Dial-Up', look: 602, note: 'Sees you, dials, connects. The dialing is your chance.', base: 3, speed: 0.9,
            think(game, g, dt) {
                g.line = (g.line || 0) - dt; g.wait2 = (g.wait2 || 0) - dt; if (!hunting(g)) return;
                g.boost = g.line > 0 && g.hold <= 0 ? 1.28 : 1;
                if (g.wait2 <= 0 && g.p === 0 && game.sight(g.t, game.pac.t, 7) >= 0) { g.wait2 = 8; g.line = 3.4; g.hold = 1; game.emit('dialing', {t: g.t, i: g.i}); }
            }
        }),
        /* Made of what was left of the others. Each swap puts somebody else in front. */
        misc: local({
            key: 'misc', name: 'Misc.', nick: 'Misc.', look: 603, note: 'Parts of four neighbors. Every swap puts another one in charge.', base: 0, speed: 0.97,
            target: (maze, tile, pac, dir, lead) => core.ghostTarget(maze, (maze.swaps || 0) % 4, tile, pac, dir, lead, false)
        })
    };
    people.sum.habit = ['lob', {look: 'nine', lead: 4, stay: 0.8}, 0.4]; people.reel.habit = ['trail', {look: 'tape', stay: 3, length: 5}, 0]; people.dial.habit = ['wave', {look: 'ring', reach: 2, tell: 1.1}]; people.misc.habit = ['puddle', {look: 'static', stay: 4}, 0.4];
    const [cinder, violet, minty, custard] = ['chaser', 'ambusher', 'flanker', 'shy'].map(key => local(known[key])), {sum, reel, dial, misc} = people;

    /* ---------- Small bosses ---------- */

    const nearest = (game, t, list) => list.reduce((best, m) => far(game, t, m.t) < far(game, t, best.t) ? m : best, list[0]);
    const CORD = [13, 12, 11, 10];
    const MINIS = {
        /* It is only as strong as its outlet. Its cord is not as long as it believes. */
        strip: {
            hp: 4,
            kind: mini({
                key: 'strip', name: 'Power Strip', nick: 'Power Strip', speed: 0.96, target: (maze, tile, pac) => reach(maze, tile, maze.outlet >= 0 ? maze.outlet : pac),
                step(game, g) {
                    const {den, maze} = game;
                    if (maze.outlet >= 0) { if (g.t !== maze.outlet) return; den.at = maze.outlet; maze.outlet = -1; g.boost = 1 + 0.04 * (game.mini.max - game.mini.hp); game.emit('plugged', {t: g.t}); return; }
                    if (g.stun > 0 || far(game, den.at, g.t) <= den.cord) return;
                    const old = den.at; knock(game, g, 2); if (!game.mini.hp) return;
                    den.cord = CORD[Math.min(3, game.mini.max - game.mini.hp)]; den.at = -1; maze.outlet = nearest(game, g.t, game.marks.filter(m => m.t !== old)).t; game.emit('unplugged', {t: g.t, ...once(game, 'plug', 'Out comes the plug. It is looking for another outlet.')});
                }
            }),
            stage: {
                marks: spots(5, lane), split: 'sides',
                placed(game) { const g = who(game); game.den = {at: nearest(game, g.t, game.marks).t, cord: CORD[Math.min(3, game.mini.max - game.mini.hp)]}; game.maze.outlet = -1; },
                /* The pilot runs to where the cord does not reach. */
                /* Unplugged it is a strip of plastic. */
                bump: (game, g) => game.den.at < 0, tame: game => game.den.at < 0,
                goals: game => [game.den.at < 0 ? farthest(game, who(game).t) : farthest(game, game.den.at)]
            }
        },
        /* Everything it knows is on that disk. Somebody has left magnets on the floor. */
        bootdisk: {
            hp: 3,
            kind: mini({
                key: 'bootdisk', name: 'Boot Disk', nick: 'Boot Disk', speed: 0.95, target: (maze, tile, pac) => reach(maze, tile, pac),
                think(game, g) { g.afraid = game.den.magnet > 0 && g.stun <= 0 && far(game, g.t, game.pac.t) < 9; g.flee = g.afraid ? 0.05 : 0; }
            }),
            stage: {
                marks: spots(6), placed(game) { game.den = {magnet: 0}; }, tread: (game, g) => g.afraid ? 0.7 : wrong(game, g.t) ? LOADING : 1,
                onMark(game, mark) { if (mark.on || game.den.magnet > 0) return; mark.on = true; mark.left = 13; game.den.magnet = 7; game.emit('magnetized', {t: mark.t, ...once(game, 'magnet', 'A fridge magnet. Disks forget everything near one.')}); },
                tick(game, dt) { const g = who(game), {den} = game; den.magnet = Math.max(0, den.magnet - dt); if (den.magnet > 0 && g.stun <= 0 && g.state === 'hunt' && near(game, g, 1.9)) { den.magnet = 0; knock(game, g, 2); g.boost += 0.05; game.emit('wiped', {t: g.t}); } },
                tame: game => game.den.magnet > 0.6,
                goals: game => game.den.magnet > 0.6 ? [who(game).t] : who(game).stun > 0 ? [farthest(game, who(game).t)] : game.marks.filter(m => !m.on).map(m => m.t)
            }
        },
        /* The shell fits the half it was loaded in. Swap that half away and there is a crab in the open. */
        tenant: {
            hp: 6,
            kind: mini({key: 'tenant', name: 'The Subtenant', nick: 'The Subtenant', speed: 0.95, target: (maze, tile, pac) => reach(maze, tile, pac)}),
            stage: {
                marks: spots(8, lane), placed(game) { game.den = {}; },
                onMark(game, mark) { if (mark.on || game.bank.since < 1) return; mark.on = true; mark.left = 7; game.emit('switched', {t: mark.t}); swap(game, 'switch'); },
                swapped(game) { const g = who(game); if (g.state !== 'hunt' || g.stun > 0 || !wrong(game, g.t)) return; knock(game, g, 2.2); g.boost += 0.05; game.emit('evicted', {t: g.t, ...once(game, 'evicted', 'Its shell did not load. It takes that personally.')}); },
                goals(game) { // a switch while it stands in the right half; otherwise the runner leads it over there
                    const g = who(game), {bank, marks, maze} = game; if (g.stun > 0) return [farthest(game, g.t)];
                    if (!wrong(game, g.t)) return marks.filter(m => !m.on).map(m => m.t);
                    let best = -1, pick = game.pac.t; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && bank.map.half[t] !== bank.wrong && !marks.some(m => m.t === t && !m.on)) { const v = Math.min(9, far(game, g.t, t)) * 2 - far(game, game.pac.t, t); if (v > best || best < 0) { best = v; pick = t; } } return [pick];
                }
            }
        }
    };

    /* ---------- The Bookkeeper ---------- */

    const acts = {
        /* A column of figures, straight down the column the runner is in. */
        column(game, g, o) {
            const {maze, pac} = game, {W, H} = maze, x = pac.t % W, h = game.hazards.find(one => !one.on); if (!h || far(game, g.t, pac.t) < 3) return false;
            const tiles = []; for (let y = 0; y < H; y++) if (maze.floor[y * W + x] && maze.portal[y * W + x] < 0) tiles.push(y * W + x); if (tiles.length < 3) return false;
            Object.assign(h, {kind: 'wave', look: o.look, on: true, owner: g.i, age: 0, tell: o.tell, stay: o.stay, end: 0, count: 0, slow: false, from: tiles[0], speed: 0, bounces: 0, felt: false});
            for (const t of tiles.slice(0, h.tiles.length)) { h.tiles[h.count] = t; h.delays[h.count++] = (t / W | 0) * 0.05; h.end = o.tell + (t / W | 0) * 0.05 + o.stay; }
            game.emit('tell-wave', {t: tiles[0], i: g.i, look: o.look}); return true;
        },
        /* He turns the crank, and the count runs over early. */
        crank(game, g) { const {bank} = game; if (bank.warned || bank.left < 4 || bank.since < 4) return false; bank.left = WARN + 0.01; game.emit('crank', {t: g.t, i: g.i}); return true; }
    };
    const bookkeeper = local({
        key: 'bookkeeper', name: 'The Bookkeeper', nick: 'The Bookkeeper', look: 'bookkeeper', boss: true, hp: 6, speed: 0.87, base: 0, restless: true, rest: 2,
        acts: [['column', {look: 'nine', tell: 1.15, stay: 0.45}], ['line', {look: 'tape', reach: 9, tell: 1.1, lag: 0.03, stay: 0.8}], ['crank', {}, 0.8], ['rain', {look: 'nine', stay: 0.5}, 0.8]],
        note: 'Swap the half he stands in and he loses count. A token does that, and makes him easy to grab.',
        think(game, g) { g.boost = 1 + 0.07 * anger(game); },
        duel: {
            swapped(game) { const g = bossOf(game); if (!g || g.state !== 'hunt' || g.stun > 0 || g.daze > 0 || !wrong(game, g.t)) return; game.daze(g, 2.4); game.emit('miscounted', {t: g.t, i: g.i, ...once(game, 'miscounted', 'He has lost count. He is starting over.')}); }
        }
    });

    /* Streets that somebody has drawn; the parts of the long levels are laid out from numbers. pacman-core.js explains the characters. */
    const layouts = {
        carrytheone: {
            wide: [
                '###########################',
                '#..............o.##########',
                '#.######.#######.##########',
                '#........#######..........#',
                '#o##.###.#########.##.###.#',
                '#.##.###.##.....##.##.....#',
                '#.##.###.##.###.##.##.###.#',
                '#.##.###.##.###....##.###.#',
                '#.##.....##.....##.##.###o#',
                '#....###S##.###.##.##.###.#',
                '#.######....###.##........#',
                '#.######.##.###.##.######.#',
                '#........##.###.##.#HHH##.#',
                '#.##.###.##.###o##.##-###.#',
                '#......F...........     ..#',
                '###########################'
            ],
            tall: [
                '#################',
                '#.......S.......#',
                '#.########.####.#',
                '#...............#',
                '#.##.##.##.####.#',
                '#..o.##.##.####.#',
                '#######.##.####.#',
                '#######.##.####.#',
                '#######.##.####.#',
                '#######....####.#',
                '####....##.####.#',
                '####.#####.####.#',
                '#.Fo...........o#',
                '#.#############.#',
                '#...............#',
                '#.###.#########.#',
                '#.###.#########.#',
                '#.###.#HHH#####.#',
                '#.###.##-######.#',
                '#....o     .....#',
                '#################'
            ]
        },
        outofdigits: {
            wide: [
                '###########################',
                '#..o............#####..o..#',
                '#.##.######.###.#####.###.#',
                '#.##.######.###o#####.###.#',
                '#...................#.....#',
                '#.##.######.##.####.#####.#',
                '#.##.#HHH##.##.####.#####.#',
                '#.##.##-###...............#',
                '#....     ..#######.#####.#',
                '#.###.##.##.#####......S..#',
                '#.###.##.##.#####.####.##.#',
                '_.###.##.##.#####.####.##._',
                '#.###.............####....#',
                '#.#########.#####.#######.#',
                '#.......o...F.............#',
                '###########################'
            ],
            tall: [
                '#################',
                '#o..............#',
                '#.##.##########.#',
                '#.##.##########.#',
                '#.##.####.....S.#',
                '#.........#####.#',
                '#.#######.#####.#',
                '_.#######.#####._',
                '#.###HHH#.#####.#',
                '#.####-##.......#',
                '#...     .##F##.#',
                '#.#######.##.##.#',
                '#.........##.##.#',
                '####.####....##.#',
                '####......##.##o#',
                '####.####.##.##.#',
                '#....####.##o##.#',
                '#.##.####.##.##.#',
                '#o##.####.##.##.#',
                '#...............#',
                '#################'
            ]
        },
        finalbalance: {
            wide: [
                '###########################',
                '#...................#######',
                '#.#####.###########.#######',
                '#.#####.###########o#######',
                '#...................#######',
                '#.##S########.#####.#######',
                '#.##.########.#####.#######',
                '#.##.########.#####F#######',
                '#.##.########.#####.......#',
                '#.##.########.#####.#####.#',
                '#............o............#',
                '#.#####.######.####.#####.#',
                '#.#####........####.#HHH#.#',
                '#.#####.###########.##-##.#',
                '#...o...............     o#',
                '###########################'
            ],
            tall: [
                '#################',
                '#...........S...#',
                '#.#############.#',
                '#........o##....#',
                '#.###F###.##.####',
                '#.....###.##.####',
                '#.#######.##.####',
                '#.###.....##.####',
                '#.....###.##.####',
                '#o###.###.##....#',
                '#.....###.##.##o#',
                '#.###........##.#',
                '#.###.######.##.#',
                '#.###.######....#',
                '#.###.######.##.#',
                '#.....######.##.#',
                '#.###.######.##.#',
                '#.....#HHH##.##.#',
                '#.###.##-###.##.#',
                '#...o.     .....#',
                '#################'
            ]
        }
    };

    function both(rule, fight = {}) {
        const all = {...rule, ...fight};
        for (const name of ['placed', 'arrived', 'ate', 'tick']) if (rule[name] && fight[name]) all[name] = (game, ...more) => { rule[name](game, ...more); if (name === 'placed' || game.state === 'play') fight[name](game, ...more); };
        return all;
    }
    const home = {walls: 'overflow', ground: 'overflow', sky: ['#07060f', '#141040', '#1f6a78'], sign: 'button', weather: null};
    const worlds = [{
        name: 'Bank Two', art: 'overflow', rule: 'overflow', hint: 'One half is loaded wrong. Its lit gaps are yours alone. A token swaps them.', fruit: 'cursor', hooks: overflow, stages: [
            {
                id: 'm6a-1', name: 'Carry the One', view: 'whole', layout: 'carrytheone', cast: [cinder, sum, minty, custard], theme: ['#2c7fb8', '#ffe05c'], items: ['shield', 'magnet'], hard: 0.85, say: 'House 253. There is no house 253. It is lit.', home,
                parts: [
                    {way: 'home', split: 'sides', plan: {seeds: [14, 13], tight: 3}},
                    {way: 'home', split: 'floors', plan: {seeds: [21, 29]}, cast: [cinder, sum, reel, custard]},
                    {way: 'home', split: 'sides', plan: {seeds: [32, 31], tight: 3, closed: 3}, mini: MINIS.strip, cast: [custard], gift: 'magnet'},
                    {way: 'home', split: 'corners', plan: {seeds: [41, 48], alley: true}, cast: [cinder, reel, sum, minty]},
                    {way: 'home', split: 'bands', plan: {seeds: [52, 57]}, cast: [cinder, sum, reel, violet]}
                ]
            }, {
                id: 'm6a-2', name: 'Out of Digits', view: 'whole', layout: 'outofdigits', cast: [cinder, dial, misc, sum], theme: ['#b8327a', '#7ef0c8'], items: ['shield', 'freeze', 'double'], hard: 0.9, say: 'After 254 the sign painter looked at his shoes.', home,
                parts: [
                    {way: 'home', split: 'bands', plan: {seeds: [61, 69]}, cast: [cinder, dial, custard, sum]},
                    {way: 'home', split: 'sides', carry: 13, plan: {seeds: [74, 74], tight: 3}, cast: [cinder, misc, dial, violet]},
                    {way: 'home', split: 'floors', plan: {seeds: [87, 85], tight: 3, closed: 3}, mini: MINIS.bootdisk, cast: [custard], gift: 'shield'},
                    {way: 'home', split: 'files', plan: {seeds: [91, 99], alley: true}, cast: [cinder, misc, dial, reel]},
                    {way: 'home', split: 'corners', carry: 11, plan: {seeds: [104, 101]}, cast: [cinder, sum, misc, dial]}
                ]
            }, {
                id: 'm6a-3', name: 'The Final Balance', view: 'whole', layout: 'finalbalance', cast: [bookkeeper, sum, misc], theme: ['#3f8f3a', '#ff7a5c'], items: null, hard: 0.95, say: 'Two hundred and fifty-five. He says that is plenty.', home,
                parts: [
                    {way: 'home', split: 'floors', carry: 14, plan: {seeds: [115, 113], tight: 3}, cast: [cinder, sum, dial, misc]},
                    {way: 'home', split: 'corners', plan: {seeds: [121, 128], tight: 3, closed: 3}, mini: MINIS.tenant, cast: [custard], gift: 'shield'},
                    {way: 'home', split: 'sides', final: true, carry: 15}
                ]
            }
        ]
    }];
    for (const {stages, hooks} of worlds) for (const one of stages) one.hooks = both(hooks, one.cast.find(kind => kind.boss)?.duel);
    return {worlds, layouts, acts, people, MINIS, SPLITS, mapOf, wrong, swap, bookkeeper, WARN};
});

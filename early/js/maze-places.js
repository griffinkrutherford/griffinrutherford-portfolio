/*
 * Where the bosses live. The last part of a level is not fought in its street but at the boss's own place, which has a plan of its own
 * and one thing in it that takes part. Pure rules; js/maze-places-view.js draws them. A place never hurts: it blocks, slows or shows.
 *   Its plan is in maze-place-plans.js                                 enters   seconds the way in takes; any turn ends it
 *   things   what the boss throws there, each with its shape and its color     throws   which of them each of its attacks takes in turn;
 *            a color is not enough to tell two apart, and speed, time and reach stay the attack's
 *   placed, tick, mazeAt and the rest are hooks as in pacman-core.js; what a place keeps lies in game.place
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js'), require('./maze-place-plans.js')); else root.MazePlaces = make(root.PacmanCore, root.MazePlacePlans);
})(typeof self !== 'undefined' ? self : this, function (core, plans) {
    'use strict';
    /* 0 at first, 1 from half its health on, 2 before the last bite, 3 when it is beaten. */
    const mood = ({boss}) => boss.hp <= 0 ? 3 : boss.hp === 1 ? 2 : boss.hp <= Math.floor(boss.max / 2 + 0.5) ? 1 : 0;
    const bossOf = game => game.ghosts.find(g => g.boss);
    /* Fair play: whatever a place shuts, grows or drops, the runner keeps a way round. Two of the ways from where they stand must meet again elsewhere; hedges that stand or sprout count as shut. */
    function round(game, {next}, more = [], at = game.pac.t) {
        const {hedge, sprouts} = game, seen = new Uint8Array(game.maze.N), shut = t => hedge && (hedge[t] > 0 || sprouts[t] > 0) || more.includes(t); seen[at] = 1;
        for (let d = 0; d < 4; d++) {
            const from = next[at * 4 + d]; if (from < 0 || shut(from)) continue; if (seen[from]) return true;
            const list = [from]; seen[from] = 1; for (let k = 0; k < list.length; k++) for (let e = 0; e < 4; e++) { const t = next[list[k] * 4 + e]; if (t >= 0 && !seen[t] && !shut(t)) { seen[t] = 1; list.push(t); } }
        }
        return false;
    }
    /* So it waits for the moment, unless the runner is in a corner of their own making anyway. In a drum or an elevator one is taken along, and a map folds because the runner stepped on its ear. */
    function waits(game, soon, drums = []) {
        const {pac, maze} = game, ahead = maze.next[pac.t * 4 + pac.d], on = pac.p > 0 && ahead >= 0 ? [pac.t, ahead] : [pac.t];
        return !game.fold && !soon.ride && !drums.some(({mid, tiles}) => on.some(t => t === mid || tiles.includes(t))) && on.some(t => round(game, maze, [], t) && !round(game, soon, [], t));
    }
    const spots = list => maze => list[maze.W === 27 ? 'wide' : 'tall'].map(([x, y]) => ({t: maze.id(x, y)}));

    /* ---------- Something that shuts a lane for a while: a drawer, a crate, a hand. It shows where first, and waits for the runner ---------- */
    const shutMazes = new WeakMap(), shapeOf = maze => maze.W === 27 ? 'wide' : 'tall';
    /* spots: {wide, tall}, each [x, y] and, if larger than a tile, [x, y, w, h]. rests: seconds between two, by mood. twice: from which mood on two come at once. */
    function blocking(name, spots, {warn = 1.3, out = 3, rests = [5, 3.6, 2.8], twice = 2, daze = 3} = {}) {
        const list = maze => spots[shapeOf(maze)], tiles = (maze, n) => { const [x, y, w = 1, h = 1] = list(maze)[n], all = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) all.push(maze.id(x + i, y + j)); return all; };
        /* The ways through while some are out. Whoever stands in one can always walk on. */
        function shut(maze, which) {
            if (!shutMazes.has(maze)) shutMazes.set(maze, new Map());
            const known = shutMazes.get(maze), key = which.join();
            if (!known.has(key)) { const full = new Uint8Array(maze.N); for (const n of which) for (const t of tiles(maze, n)) full[t] = 1; known.set(key, core.rewire(maze, (t, d, n) => full[n] && !full[t] ? -1 : n)); }
            return known.get(key);
        }
        const inside = (maze, n, e) => { const to = e.p > 0 ? maze.open[e.t * 4 + e.d] : e.t; return tiles(maze, n).some(t => t === e.t || t === to); };
        return {
            blocks: list, warn, out,
            placed(game) { game.place = {out: [], next: 3.5, left: 0, open: false}; game.shift(shut(game.board, [])); },
            tick(game, dt) {
                const {place, board} = game, angry = Math.min(2, mood(game)), all = list(board).length;
                if (!place.out.length) {
                    if ((place.next -= dt) > 0) return;
                    const near = list(board).map((_, n) => n).filter(n => { const far = board.dist[game.pac.t * board.N + tiles(board, n)[0]]; return far > 3 && far < 17; });
                    if (!near.length) return;
                    const one = near[game.rnd() * near.length | 0], other = near.find(n => (n - one + all) % all > 2 && n !== one);
                    place.out = angry >= twice && other !== undefined ? [one, other].sort((a, b) => a - b) : [one]; place.left = warn; place.open = false;
                    game.emit(`${name}-warn`, {t: tiles(board, one)[0]}); return;
                }
                place.left = Math.max(0, place.left - dt); if (place.left > 0) return;
                if (!place.open) {
                    if (place.out.some(n => inside(board, n, game.pac))) return; // it waits until the runner is out of the way
                    if (waits(game, shut(board, place.out))) return;
                    place.open = true; place.left = out; game.shift(shut(board, place.out)); game.emit(name, {t: tiles(board, place.out[0])[0]});
                    for (const boss of game.ghosts) if (boss.boss && boss.state === 'hunt' && place.out.some(n => inside(board, n, boss))) game.daze(boss, daze);
                } else { place.out = []; place.open = false; place.next = rests[angry]; game.shift(shut(board, [])); game.emit(`${name}-back`); }
            },
            mazeAt(game, later) { const {out: now, open, left} = game.place; return now.length && open === later < left ? shut(game.board, now) : shut(game.board, []); }
        };
    }

    /* ---------- Something that stands one way or the other: a room that is turned, a shelf on rails. While one way is open the other is shut ---------- */
    /* groups: {wide, tall}, each [tiles shut at first, tiles shut after a turn]. rests and twice as above. */
    function swapping(name, groups, {warn = 1.4, rests = [5, 4, 3], twice = 2, daze = 3} = {}) {
        const list = maze => groups[shapeOf(maze)], shutNow = (maze, n, turned) => list(maze)[n][turned >> n & 1].map(([x, y]) => maze.id(x, y));
        function ways(maze, turned) {
            if (!shutMazes.has(maze)) shutMazes.set(maze, new Map());
            const known = shutMazes.get(maze);
            if (!known.has(turned)) { const full = new Uint8Array(maze.N); list(maze).forEach((_, n) => { for (const t of shutNow(maze, n, turned)) full[t] = 1; }); known.set(turned, core.rewire(maze, (t, d, n) => full[n] && !full[t] ? -1 : n)); }
            return known.get(turned);
        }
        const flipped = ({turned, moving}) => moving.reduce((all, n) => all ^ 1 << n, turned);
        return {
            groups: list, warn,
            placed(game) { game.place = {turned: 0, moving: [], next: 3, left: 0}; game.shift(ways(game.board, 0)); },
            tick(game, dt) {
                const {place, board} = game, angry = Math.min(2, mood(game)), all = list(board).length;
                if (!place.moving.length) {
                    if ((place.next -= dt) > 0) return;
                    const near = list(board).map((_, n) => n).filter(n => list(board)[n].flat().some(([x, y]) => board.dist[game.pac.t * board.N + board.id(x, y)] < 9)), one = near.length ? near[game.rnd() * near.length | 0] : game.rnd() * all | 0;
                    place.moving = angry >= twice && all > 1 ? [one, (one + 1 + (game.rnd() * (all - 1) | 0)) % all] : [one]; place.left = warn;
                    game.emit(`${name}-warn`, {t: board.id(...list(board)[one][0][0])}); return;
                }
                place.left = Math.max(0, place.left - dt); if (place.left > 0) return;
                const soon = flipped(place), full = place.moving.flatMap(n => shutNow(board, n, soon)), inside = e => full.includes(e.t) || e.p > 0 && full.includes(board.open[e.t * 4 + e.d]);
                if (inside(game.pac) || waits(game, ways(board, soon))) return; // it waits until the runner is out of the doorway
                place.turned = soon; place.last = place.moving; place.moving = []; place.next = rests[angry]; game.shift(ways(board, soon)); game.emit(name, {t: full[0]});
                for (const boss of game.ghosts) if (boss.boss && boss.state === 'hunt' && inside(boss)) game.daze(boss, daze);
            },
            mazeAt(game, later) { const {place} = game; return ways(game.board, place.moving.length && later >= place.left ? flipped(place) : place.turned); }
        };
    }

    /* ---------- The Landlord's rent office: long aisles between filing cabinets. A drawer rattles, then it slides out and shuts its aisle ---------- */
    const wideOnes = list => list.map(([x, y]) => [x, y, 2, 1]);
    const office = {
        name: 'The Rent Office', enters: 1.6,
        things: {penny: ['round', 'orange'], ledger: ['book', 'violet'], notice: ['sheet', 'pink'], padlock: ['lock', 'orange']}, throws: [['penny', 'ledger'], ['notice', 'padlock']],
        ...blocking('drawer', {wide: wideOnes([[4, 4], [11, 4], [20, 4], [7, 11], [17, 11], [7, 14], [14, 14], [18, 7]]), tall: wideOnes([[8, 1], [4, 4], [7, 7], [2, 11], [12, 11], [5, 14], [5, 17], [10, 19]])})
    };

    /* ---------- Avalanche's den: the throat of something that sleeps under the glacier. It breathes out, and the straight lanes freeze ---------- */
    const REACH = [13, 19, 32], BREATH = [['calm', 4.5], ['out', 3], ['held', 3], ['in', 1.8]];
    const straight = new WeakMap();
    /* Only lanes that run straight on can freeze: at every corner there is grip. */
    function lanes(maze) {
        if (!straight.has(maze)) {
            const list = new Uint8Array(maze.N), way = (t, d) => maze.open[t * 4 + d] >= 0;
            for (let t = 0; t < maze.N; t++) list[t] = maze.floor[t] && t !== maze.start && maze.dist[maze.exit * maze.N + t] > 2 && (way(t, 0) && way(t, 2) && !way(t, 1) && !way(t, 3) || way(t, 1) && way(t, 3) && !way(t, 0) && !way(t, 2)) ? maze.dist[maze.exit * maze.N + t] : 0;
            straight.set(maze, list);
        }
        return straight.get(maze);
    }
    const throat = {
        name: 'The Throat', enters: 1.7, things: {snowball: ['round', 'ice'], tooth: ['fang', 'pink'], frost: ['spikes', 'ice'], breath: ['swirl', 'pink']}, throws: [['snowball', 'tooth'], ['frost', 'breath']], lanes,
        marks: spots({wide: [[1, 12], [25, 12], [5, 1], [21, 1], [5, 14], [21, 14], [1, 3], [25, 3]], tall: [[1, 3], [15, 3], [1, 12], [15, 12], [4, 1], [12, 1], [1, 15], [15, 15]]}), // teeth, where a run ends
        placed(game) { game.place = {breath: 0, left: BREATH[0][1], cold: 0}; game.maze.ice.fill(0); },
        tick(game, dt) {
            const {place, maze} = game, most = REACH[Math.min(2, mood(game))], far = lanes(maze);
            if ((place.left -= dt) <= 0) { place.breath = (place.breath + 1) % 4; place.left = BREATH[place.breath][1]; if (place.breath % 2) game.emit(place.breath === 1 ? 'breath-out' : 'breath-in'); }
            const name = BREATH[place.breath][0], cold = name === 'out' ? Math.max(place.cold, most * (1 - place.left / 3)) : name === 'in' ? Math.min(place.cold, most * place.left / 1.8) : name === 'held' ? place.cold : 0;
            if ((cold | 0) !== (place.cold | 0)) for (let t = 0; t < maze.N; t++) maze.ice[t] = far[t] && far[t] < (cold | 0) ? 1 : 0;
            place.cold = cold;
        }
    };

    /* ---------- The Mothership's wardrobe: narrow lanes between coats, and a door ajar. Its light sweeps the floor, fills the lantern and holds the moth ---------- */
    const SWING = 1.05, WIDTH = 0.17;
    const door = maze => ({x: (maze.W - 1) / 2, y: maze.H + 1.5});
    /* How the light falls: its middle as an angle from straight up, and half its width. */
    const beam = game => ({middle: Math.sin(game.place.clock * (mood(game) > 1 ? 0.62 : 0.45)) * SWING, half: WIDTH + 0.03 * Math.min(2, mood(game))});
    function lit(game, at) { const from = door(game.maze), {middle, half} = beam(game); return Math.abs(Math.atan2(at.x - from.x, from.y - at.y) - middle) < half; }
    const wardrobe = {
        name: 'The Wardrobe', enters: 1.7, things: {beam: ['flame', 'yellow'], dust: ['cloud', 'violet'], mothball: ['balls', 'mint'], thread: ['loop', 'violet']}, throws: [['beam'], ['dust', 'mothball'], ['thread']], door, beam, lit,
        hall: {wide: [8, 2, 11, 12], tall: [2, 5, 13, 12]}, // where she hangs: tiles from the left and the top, wide and high
        marks: spots({wide: [[1, 6], [25, 7], [10, 1]], tall: [[1, 7], [15, 13], [5, 19]]}), // the lamps
        placed(game) { game.place = {clock: 1.6, full: 0, bask: 0}; }, // it starts beside her hall, over the streets
        tick(game, dt) {
            const {place} = game, boss = bossOf(game);
            place.clock += dt; place.full = Math.max(0, place.full - dt);
            if (lit(game, game.position(game.pac))) game.light = Math.min(5.5, game.light + 3 * dt);
            place.bask = Math.max(0, place.bask - dt);
            if (place.full <= 0 && boss.state === 'hunt' && !boss.scared && !boss.run && boss.daze <= 0 && boss.stun <= 0 && boss.p === 0 && lit(game, game.position(boss))) { place.full = 8; place.bask = 1.6; boss.hold = Math.max(boss.hold, 1.6); game.emit('bask', {i: boss.i, t: boss.t}); }
        }
    };

    /* ---------- The Foreman, inside the machine: a wheel with two rims. The crane's magnet sets a crate down where it hums ---------- */
    const levers = spots => maze => spots[shapeOf(maze)].map(([x, y, row, from, to]) => ({t: maze.id(x, y), zone: Array.from({length: to - from + 1}, (_, k) => maze.id(from + k, row))}));
    const machine = {
        name: 'Inside the Machine', enters: 1.7,
        things: {bolt: ['long', 'steel'], cog: ['wheel', 'yellow'], sparks: ['star', 'orange'], slag: ['drop', 'orange'], scrap: ['shard', 'mint']}, throws: [['bolt', 'cog'], ['sparks'], ['slag', 'scrap']],
        ...blocking('crate', {wide: [[7, 4], [19, 4], [7, 11], [19, 11], [5, 6], [21, 9], [13, 2], [21, 6], [5, 9]], tall: [[8, 3], [4, 4], [12, 4], [2, 10], [14, 10], [4, 15], [12, 15], [6, 13], [10, 13]]}, {out: 4, twice: 1, daze: 3.5}),
        marks: levers({wide: [[3, 7, 14, 7, 11], [23, 7, 14, 15, 19], [5, 12, 4, 10, 12], [21, 12, 4, 14, 16]], tall: [[1, 9, 6, 5, 7], [15, 9, 6, 9, 11], [1, 15, 19, 5, 7], [15, 15, 19, 9, 11]]})
    };

    /* ---------- The Eclipse, on the rim between day and night. The line between them wanders; whoever stands in their own light is slow.
     * After each bite they trade places behind a ring of light: while it is closed nobody gets a bite, and a token waits for it to open ---------- */
    const SLOW = 0.62;
    /* Which side a spot lies on: below 0 it is day. Both are slow while the ring of light is closed. */
    function shade({place, maze}, {x, y}) { const a = place.lean; return (x - maze.W / 2 + 0.5 - place.line) * Math.cos(a) + (y - maze.H / 2 + 0.5) * Math.sin(a); }
    const rim = {
        name: 'The Rim', enters: 1.6, shade,
        things: {flare: ['star', 'yellow'], ember: ['round', 'orange'], tide: ['puddle', 'ice'], sliver: ['crescent', 'steel']}, throws: {sun: [['flare'], ['ember']], moon: [[], ['tide', 'sliver']]},
        trade: 7.5, placed(game) { game.place = {clock: 0, line: 0, lean: 0, ring: 0, trade: 0, hp: game.boss.hp, owed: false, lit: 0}; },
        tick(game, dt) {
            const {place, maze} = game, now = mood(game); if (now === 3) return;
            place.clock += dt; place.line = Math.sin(place.clock * 0.42) * maze.W * 0.3; place.lean = now ? Math.sin(place.clock * 0.3) * 0.7 : 0;
            const old = place.ring, twins = game.ghosts.filter(g => g.boss); place.trade = Math.max(0, place.trade - dt); place.lit = Math.max(0, place.lit - dt);
            if (game.boss.hp < place.hp) { place.hp = game.boss.hp; place.trade = rim.trade; const [a, b] = twins, spot = ({t, p, d}) => ({t, p, d}), there = spot(a); Object.assign(a, spot(b)); Object.assign(b, there); }
            place.ring = place.trade > 0 || now > 1 && place.clock % 9 > 5.5 ? 1 : 0;
            if (place.ring > old) game.emit('corona');
            if (place.ring) for (const g of twins) { if (g.scared) { g.scared = false; place.owed = true; } }
            else if (place.owed) { place.owed = false; place.lit = 0.9; game.startFright(); }
        },
        tread(game, g) { const {ring} = game.place, side = shade(game, game.position(g)); return g.boss && (ring || (g.kind.key === 'sun' ? side < 0 : side > 0)) ? SLOW : 1; }
    };

    /* ---------- Old Father Tick, inside his pocket watch: three hands on one pin. They are the gates: each tick they shut the next notch of the rings ---------- */
    const watch = {
        name: 'The Pocket Watch', enters: 1.5,
        things: {hand: ['long', 'yellow'], ratchet: ['comb', 'mint'], spring: ['coil', 'violet'], jewel: ['prism', 'pink']}, throws: [['hand', 'ratchet'], ['spring', 'jewel']],
        placed(game) { game.place = {ticks: 0}; }, onGate(game) { game.place.ticks++; }
    };

    /* ---------- Wide Awake, behind the eyelid. The lid sinks from above: under it everybody is slow, and nothing is seen that far ---------- */
    const DROOP = [[0.16, 0.42], [0.24, 0.56], [0.4, 0.68]];
    const lid = {
        name: 'Behind the Eyelid', enters: 1.6, under: (game, e) => (game.position(e).y + 0.5) / game.maze.H < game.place.lid,
        things: {lash: ['crescent', 'violet'], glance: ['ring', 'ice'], drop: ['drop', 'ice'], sand: ['grains', 'yellow']}, throws: [['lash', 'glance'], ['drop', 'sand']],
        placed(game) { game.place = {clock: 0, lid: 0}; },
        tick(game, dt) { const {place} = game, now = mood(game), [high, low] = DROOP[Math.min(2, now)]; place.clock += dt; const aim = now === 3 ? 1.2 : high + (low - high) * (0.5 - 0.5 * Math.cos(place.clock * 0.7)); place.lid += (aim - place.lid) * Math.min(1, dt * 2); },
        stride: game => lid.under(game, game.pac) ? 0.8 : 1, tread: (game, g) => lid.under(game, g) ? 0.7 : 1
    };

    /* ---------- The One Who Stayed, in the doll's house: four rooms. One is lifted out and put back a quarter turned, with its doors elsewhere ---------- */
    const doorsOf = (...all) => all.map(([up, left, down, right]) => [[left, right], [up, down]]);
    const dolls = {
        name: 'The Doll\u2019s House', enters: 1.6,
        things: {soldier: ['long', 'pink'], block: ['book', 'yellow'], chair: ['comb', 'mint']}, throws: [[], [], ['soldier', 'block', 'chair']],
        ...swapping('room', {wide: doorsOf([[5, 2], [2, 4], [6, 6], [9, 4]], [[21, 2], [17, 4], [20, 6], [24, 4]], [[5, 8], [2, 11], [6, 13], [9, 10]], [[21, 8], [17, 10], [20, 13], [24, 11]]), tall: doorsOf([[4, 2], [2, 4], [5, 6], [7, 4]], [[12, 2], [9, 4], [11, 6], [14, 4]], [[4, 14], [2, 16], [5, 18], [7, 16]], [[12, 14], [9, 16], [11, 18], [14, 16]])})
    };

    /* `patient`: some bosses sit a token out at the other end of the maze. Every one they get away from makes the next last longer, until they are bitten. */
    const LONGER = 1.5, LONGEST = 4.5;
    function patience(game) {
        const {place, boss, shoes} = game, worn = !!shoes?.on, on = game.fright > 0 || worn, fresh = game.fright > place.fright || worn && !place.chased;
        if (boss.hp !== place.hp) { place.hp = boss.hp; place.missed = 0; }
        else if (place.chased && (fresh || !on)) place.missed++;
        if (fresh) { const more = Math.min(LONGEST, LONGER * place.missed); if (worn) shoes.left += more; else game.fright += more; } // the Left One is worn, not chased
        place.chased = on; place.fright = game.fright;
    }

    /* ---------- Spin Cycle, inside the drum. The paddle wheels are the drums of its world (their places: js/maze-m1-rules.js); at the end every turn is two ---------- */
    const drum = {
        name: 'Inside the Drum', patient: true, enters: 1.6,
        things: {foam: ['grains', 'ice'], bubble: ['ring', 'violet'], sock: ['round', 'pink'], peg: ['comb', 'yellow']}, throws: [['foam', 'bubble'], [], ['sock', 'peg']],
        placed(game) { game.place = {turns: 0, twin: false}; },
        tick(game) {
            const {place, wash} = game; if (wash.warned && !place.warned) { place.turns++; if (mood(game) === 2 && !place.twin && !wash.again) { wash.again = 1; place.twin = true; } else place.twin = false; }
            place.warned = wash.warned;
        }
    };

    /* ---------- The Duck, on the bottom of the tub. Somebody pulls the plug: round the drain the lanes run one way, quick with it and slow against it ---------- */
    const WHIRL = {wide: [9, 11, 17, 14], tall: [5, 14, 11, 17]}, CALM = [5, 4, 3], ARROWS = 1.5, PULL = 3.8, streams = new WeakMap();
    /* The way the water goes on each tile of the ring round the drain, or -1. */
    function stream(maze) {
        if (!streams.has(maze.open)) {
            const [x0, y0, x1, y1] = WHIRL[shapeOf(maze)], flow = new Int8Array(maze.N).fill(-1);
            for (let x = x0; x < x1; x++) { flow[maze.id(x, y0)] = 3; flow[maze.id(x + 1, y1)] = 1; } for (let y = y0; y < y1; y++) { flow[maze.id(x1, y)] = 2; flow[maze.id(x0, y + 1)] = 0; }
            streams.set(maze.open, flow);
        }
        return streams.get(maze.open);
    }
    const drawn = (game, e) => { if (!game.place.on) return 1; const way = stream(game.maze)[e.t]; return way < 0 ? 1 : e.d === way ? 1.35 : e.d === core.reverse(way) ? 0.68 : 1; };
    const tub = {
        name: 'The Bottom of the Tub', enters: 1.7, ring: maze => WHIRL[shapeOf(maze)], stream, arrows: ARROWS,
        things: {crest: ['crescent', 'mint'], froth: ['grains', 'orange'], soap: ['book', 'pink'], fizz: ['ring', 'lime']}, throws: [['crest', 'froth'], [], ['soap', 'fizz']],
        placed(game) { game.place = {on: false, left: 3}; },
        tick(game, dt) {
            const {place} = game, calm = CALM[Math.min(2, mood(game))]; if (mood(game) === 3) { place.on = false; place.left = 9; return; }
            const old = place.left; place.left -= dt; if (!place.on && old > ARROWS && place.left <= ARROWS) game.emit('drain-warn');
            if (place.left <= 0) { place.on = !place.on; place.left = place.on ? PULL : calm; game.emit(place.on ? 'drain' : 'drain-back'); }
        },
        stride: game => drawn(game, game.pac), tread: drawn, wade: (game, t, later) => stream(game.maze)[t] >= 0 && (later < game.place.left) === game.place.on ? 0.85 : 1
    };

    /* ---------- The Postmaster, in the dead-letter office. A flap lifts, then a capsule takes along whoever stands before it, to the other end of the tube ---------- */
    const TUBES = {wide: [[[1, 6], [25, 9]], [[3, 1], [23, 14]], [[2, 14], [23, 1]]], tall: [[[1, 6], [15, 13]], [[15, 6], [1, 13]], [[3, 1], [13, 19]]]}, FLAP = 1.4, SUCK = 1.3;
    const letters = {
        name: 'Dead Letters', patient: true, enters: 1.6, tubes: maze => TUBES[shapeOf(maze)], flap: FLAP,
        things: {seal: ['round', 'orange'], mark: ['ring', 'violet'], dart: ['fang', 'ice'], twine: ['coil', 'pink']}, throws: [['seal', 'mark'], ['dart', 'twine'], []],
        placed(game) { game.place = {tube: -1, open: false, left: 3.5, sent: []}; },
        tick(game, dt) {
            const {place, board, pac} = game, ends = TUBES[shapeOf(board)], far = ([x, y]) => board.dist[pac.t * board.N + board.id(x, y)];
            if ((place.left -= dt) <= 0) {
                if (place.tube < 0) { const near = ends.map((_, n) => n).filter(n => ends[n].some(end => far(end) > 2 && far(end) < 14)); place.tube = near.length ? near[game.rnd() * near.length | 0] : game.rnd() * ends.length | 0; place.left = FLAP; game.emit('flap', {t: board.id(...ends[place.tube][0])}); }
                else if (!place.open) { place.open = true; place.left = SUCK; place.sent = []; }
                else { place.open = false; place.tube = -1; place.left = [4.5, 3.4, 2.2][Math.min(2, mood(game))]; }
            }
            if (!place.open) return;
            const [a, b] = ends[place.tube].map(end => board.id(...end));
            for (const who of [pac, ...game.ghosts]) {
                if (place.sent.includes(who) || who.t !== a && who.t !== b || who.p > 0.3 || who !== pac && who.state !== 'hunt') continue;
                const to = who.t === a ? b : a;
                if (who === pac && game.ghosts.some(g => g.state === 'hunt' && !g.scared && board.dist[g.t * board.N + to] < 6)) continue; // nobody is sent into somebody's arms
                who.t = to; who.p = 0; if (board.next[to * 4 + who.d] < 0) who.d = [0, 1, 2, 3].find(d => board.next[to * 4 + d] >= 0);
                if (who === pac) who.want = who.d; else who.turn = false;
                place.sent.push(who); game.emit('tube', {t: to}); if (who.boss && !who.scared) game.daze(who, 3);
            }
        }
    };

    /* ---------- The Founder, behind his painting: frames within frames. A portrait opens its eyes and looks along its lane: whoever it finds is
     * called out, and he comes quicker. He is looked at himself there, so he takes a pose ---------- */
    const EYES = {wide: [[2, 3, 3], [24, 11, 1], [5, 9, 3], [21, 5, 1], [0, 14, 3], [26, 1, 1]], tall: [[2, 3, 3], [14, 17, 1], [4, 5, 3], [12, 13, 1], [0, 19, 3], [16, 1, 1]]}, GAZE = 9, sights = new WeakMap();
    /* What each portrait sees: the tiles from its wall on, straight ahead. */
    function sight(maze) {
        if (!sights.has(maze.open)) sights.set(maze.open, EYES[shapeOf(maze)].map(([x, y, d]) => { const all = [maze.id(x + core.DX[d], y + core.DY[d])]; while (all.length < GAZE && maze.open[all.at(-1) * 4 + d] >= 0) all.push(maze.open[all.at(-1) * 4 + d]); return all; }));
        return sights.get(maze.open);
    }
    const portraits = {
        name: 'Behind the Painting', patient: true, enters: 1.6, eyes: maze => EYES[shapeOf(maze)], sight, warn: 1.3,
        things: {gilt: ['frame', 'yellow'], cord: ['loop', 'pink'], chisel: ['long', 'steel'], wig: ['cloud', 'violet']}, throws: [['gilt', 'cord'], [], ['chisel', 'wig']],
        placed(game) { game.place = {look: [], open: false, left: 3, called: 0, posed: false}; },
        tick(game, dt) {
            const {place, board, pac} = game, angry = Math.min(2, mood(game)), all = sight(board), boss = bossOf(game);
            place.called = Math.max(0, place.called - dt);
            if ((place.left -= dt) <= 0) {
                if (!place.look.length) { const near = all.map((_, n) => n).sort((a, b) => board.dist[pac.t * board.N + all[a][3]] - board.dist[pac.t * board.N + all[b][3]]); place.look = near.slice(game.rnd() * 3 | 0).slice(0, angry > 1 ? 2 : 1); place.left = portraits.warn; game.emit('eyes-warn', {t: all[place.look[0]][0]}); }
                else if (!place.open) { place.open = true; place.posed = false; place.left = 3; game.emit('eyes', {t: all[place.look[0]][0]}); }
                else { place.look = []; place.open = false; place.left = [4.5, 3.5, 2.5][angry]; }
            }
            if (!place.open) return;
            const seen = e => place.look.some(n => all[n].includes(e.t));
            if (seen(pac)) { if (!place.called) game.emit('called', {t: pac.t}); place.called = 3; }
            if (!place.posed && boss.state === 'hunt' && !boss.scared && boss.stun <= 0 && boss.daze <= 0 && seen(boss)) { place.posed = true; game.daze(boss, 2.4); }
        },
        tread: (game, g) => g.boss && game.place.called > 0 ? 1.2 : 1
    };

    /* ---------- First Prize, in the root cellar. A root pushes through the floor and shuts a lane for a while, like a hedge of its world ---------- */
    const ROOTS = {wide: [[5, 1, 3, 1], [5, 2, 1, 2], [2, 10, 2, 1], [1, 14, 5, 1], [10, 5, 3, 1], [21, 1, 3, 1], [23, 7, 1, 2], [19, 14, 3, 1], [12, 12, 2, 1], [21, 4, 1, 3]], tall: [[2, 1, 3, 1], [12, 1, 3, 1], [7, 4, 1, 3], [3, 11, 1, 3], [6, 7, 2, 1], [13, 7, 1, 2], [6, 14, 2, 1], [15, 11, 1, 3], [10, 19, 3, 1], [5, 15, 1, 2]]};
    const cellar = {
        name: 'The Root Cellar', enters: 1.7, roots: maze => ROOTS[shapeOf(maze)], warn: 1.4,
        things: {thorn: ['fang', 'lime'], petal: ['crescent', 'pink'], seed: ['drop', 'yellow'], bulb: ['round', 'violet']}, throws: [[], ['thorn', 'petal'], ['seed', 'bulb']],
        placed(game) { game.place = {next: 3.5, up: []}; },
        tick(game, dt) {
            const {place, board, sprouts, hedge} = game; if (mood(game) === 3) return;
            place.up = place.up.filter(n => tilesOf(board, ROOTS, n).some(t => sprouts[t] > 0 || hedge[t] > 0)); if ((place.next -= dt) > 0) return;
            const was = place.up.length, angry = mood(game), near = ROOTS[shapeOf(board)].map((_, n) => n).filter(n => { const far = Math.min(...tilesOf(board, ROOTS, n).map(t => board.dist[game.pac.t * board.N + t])); return far > 3 && far < 18 && !place.up.includes(n); }), fair = n => round(game, game.maze, tilesOf(board, ROOTS, n)); // none at all while the runner is shut in
            for (let k = 0; k <= (angry ? 1 : 0) && near.length; k++) {
                const free = near.filter(fair); if (!free.length) break; const n = free[game.rnd() * free.length | 0]; near.splice(near.indexOf(n), 1); place.up.push(n); for (const t of tilesOf(board, ROOTS, n)) if (hedge[t] <= 0) sprouts[t] = cellar.warn;
                game.emit('root-warn', {t: tilesOf(board, ROOTS, n)[0]});
            }
            place.next = place.up.length > was ? [6.5, 5.5, 4.2][angry] : .4; // no room for one now: it tries again soon
        }
    };
    function tilesOf(maze, list, n) { const [x, y, w, h] = list[shapeOf(maze)][n]; return Array.from({length: w * h}, (_, k) => maze.id(x + k % w, y + (k / w | 0))); }

    /* ---------- The Lodger, between two floors. The ceiling sinks in one bay: whoever is under it has to stoop, and he is too tall for that ---------- */
    const BAYS = {wide: [[1, 1, 8, 7], [9, 1, 9, 7], [18, 1, 8, 7], [1, 8, 8, 7], [9, 8, 9, 7], [18, 8, 8, 7]], tall: [[1, 1, 7, 6], [8, 1, 8, 6], [1, 7, 7, 6], [8, 7, 8, 6], [1, 13, 7, 7], [8, 13, 8, 7]]};
    const within = (maze, n, e) => { const [x, y, w, h] = BAYS[shapeOf(maze)][n % 6], a = e.t % maze.W, b = (e.t / maze.W | 0) - (n < 6 ? 0 : maze.deck); return a >= x && a < x + w && b >= y && b < y + h; };
    const joists = {
        name: 'Between the Floors', patient: true, enters: 1.6, warn: 1.4,
        /* Bays 0 to 5 are upstairs, 6 to 11 below: [x, y, w, h] on the board of both floors. */
        bay(maze, n) { const [x, y, w, h] = BAYS[shapeOf(maze)][n % 6]; return [x, y + (n < 6 ? 0 : maze.deck), w, h]; },
        things: {clog: ['round', 'pink'], broom: ['comb', 'yellow'], splinter: ['shard', 'orange'], plate: ['ring', 'ice']}, throws: {feet: [[], ['splinter', 'clog'], ['clog', 'splinter']], head: [[], [], ['plate', 'broom']]},
        under: (game, e) => game.place.open && game.place.bays.some(n => within(game.board, n, e)),
        placed(game) { game.place = {bays: [], open: false, left: 3}; },
        tick(game, dt) {
            const {place, board, pac} = game, angry = Math.min(2, mood(game)); if (mood(game) === 3) { place.open = false; place.bays = []; return; }
            if ((place.left -= dt) > 0) return;
            if (!place.bays.length) {
                const up = pac.t < board.deck * board.W ? 0 : 6, here = [0, 1, 2, 3, 4, 5].filter(n => !within(board, n + up, pac)); // never over the runner's head
                const one = here[game.rnd() * here.length | 0] + up; place.bays = angry ? [one, (one + 6) % 12] : [one]; place.left = joists.warn; game.emit('sag-warn');
            } else if (!place.open) {
                place.open = true; place.left = 3.6; game.emit('sag');
                for (const g of game.ghosts) if (g.boss && g.state === 'hunt' && !g.scared && place.bays.some(n => within(board, n, g))) game.daze(g, 2.6);
            } else { place.open = false; place.bays = []; place.left = [4.5, 3.5, 2.6][angry]; }
        },
        stride: game => joists.under(game, game.pac) ? 0.72 : 1, tread: (game, g) => joists.under(game, g) ? 0.62 : 1
    };

    /* ---------- The Operator, in the shaft. A call button on a landing sends for the cars: they leave at once, with whoever stands in them ---------- */
    const CALL = 1.4, BUTTONS = {wide: [[1, 8], [10, 7], [16, 11], [25, 6]], tall: [[1, 6], [15, 13], [5, 15], [11, 4]]};
    const shaft = {
        name: 'The Shaft', enters: 1.6, call: CALL,
        things: {trunk: ['book', 'orange'], gong: ['round', 'yellow'], floorplate: ['sheet', 'ice'], cable: ['coil', 'mint']}, throws: [['trunk', 'gong'], [], ['floorplate', 'cable']],
        marks: maze => BUTTONS[shapeOf(maze)].map(([x, y]) => ({t: maze.id(x, y), call: true})),
        placed(game) { game.place = {}; for (const mark of game.marks) Object.assign(mark, {on: false, left: 0}); },
        onMark(game, mark) { if (mark.on || game.maze.ride || game.gateLeft <= CALL) return; for (const one of game.marks) Object.assign(one, {on: true, left: 7}); game.gateLeft = CALL; game.emit('lift-call', {t: mark.t}); },
        tick(game) { const boss = bossOf(game); if (mood(game) && boss.state === 'hunt' && boss.p === 0) for (const mark of game.marks) if (mark.t === boss.t) shaft.onMark(game, mark); } // from half on it calls them itself
    };

    /* ---------- The Surveyor, on the blank side of the map. A pen rules a line along a lane; as long as the ink is wet it holds everybody's feet ---------- */
    const PEN = {wide: [[1, 5, 2, 6], [2, 11, 3, 7], [16, 2, 2, 6], [11, 14, 3, 8], [25, 5, 2, 6], [14, 1, 3, 8], [10, 5, 2, 6]], tall: [[1, 12, 2, 6], [5, 2, 2, 6], [11, 8, 2, 6], [15, 6, 2, 7], [6, 1, 3, 7], [3, 19, 3, 8]]}, DRAW = 0.13, WET = [3.4, 4.2, 5];
    const line = (maze, n) => { const [x, y, d, long] = PEN[shapeOf(maze)][n]; return Array.from({length: long}, (_, k) => maze.id(x + core.DX[d] * k, y + core.DY[d] * k)); };
    const inked = ({place, maze}, t) => !maze.hidden[t] && place.lines.some(one => { const k = one.tiles.indexOf(t); return k >= 0 && one.age > blank.warn + k * DRAW; });
    const blank = {
        name: 'The Blank Side', enters: 1.7, warn: 1.3, draw: DRAW, inked,
        things: {blot: ['drop', 'violet'], stencil: ['frame', 'ice'], needle: ['fang', 'pink'], chart: ['sheet', 'orange']}, throws: [['blot', 'stencil'], ['needle'], ['chart']],
        placed(game) { game.place = {lines: [], next: 3.5, stuck: 0}; },
        tick(game, dt) {
            const {place, board, pac} = game, angry = Math.min(2, mood(game)), boss = bossOf(game); if (mood(game) === 3) { place.lines = []; return; }
            place.stuck -= dt; for (const one of place.lines) one.age += dt; place.lines = place.lines.filter(one => one.age < one.until);
            if ((place.next -= dt) <= 0) {
                const near = PEN[shapeOf(board)].map((_, n) => n).filter(n => { const far = Math.min(...line(board, n).map(t => board.dist[pac.t * board.N + t])); return far > 2 && far < 15 && !place.lines.some(one => one.n === n); });
                for (let k = 0; k <= (angry ? 1 : 0) && near.length; k++) { const [n] = near.splice(game.rnd() * near.length | 0, 1), tiles = line(board, n); place.lines.push({n, tiles, age: 0, until: blank.warn + tiles.length * DRAW + WET[angry]}); game.emit('pen-warn', {t: tiles[0]}); }
                place.next = [6, 5, 4.4][angry];
            }
            if (place.stuck <= 0 && boss.state === 'hunt' && !boss.scared && !boss.pressed && boss.stun <= 0 && boss.daze <= 0 && inked(game, boss.t)) { place.stuck = 9; game.daze(boss, 2.4); } // it has ruled itself in
        },
        stride: game => inked(game, game.pac.t) ? 0.72 : 1, tread: (game, g) => inked(game, g.t) ? 0.6 : 1,
        wade: (game, t, later) => game.place.lines.some(one => one.tiles.includes(t) && one.age + later > blank.warn && one.age + later < one.until) ? 0.72 : 1
    };

    /* ---------- Old Flame, inside a locket: two halves and a hinge. Of its five passes one stays open; the others open and shut in pairs ---------- */
    const locket = {
        name: 'Inside the Locket', enters: 1.7,
        things: {match: ['long', 'orange'], smoke: ['cloud', 'pink'], wax: ['drop', 'pink'], tack: ['spikes', 'yellow']}, throws: [['match'], ['smoke'], ['wax', 'tack']],
        ...swapping('hinge', {wide: [[[[13, 1]], [[13, 5]]], [[[13, 14]], [[13, 11]]]], tall: [[[[1, 10]], [[5, 10]]], [[[15, 10]], [[11, 10]]]]})
    };

    /* ---------- The Mitten, in a coat pocket. Fingers feel along the lining: it bulges, then they push through and shut a lane ---------- */
    const pocket = {
        name: 'The Coat Pocket', enters: 1.6,
        things: {wool: ['balls', 'pink'], lint: ['cloud', 'ice'], zipper: ['comb', 'orange'], toggle: ['prism', 'ice']}, throws: [['wool', 'lint'], [], ['zipper', 'toggle']],
        ...blocking('finger', {wide: [[8, 2, 1, 2], [13, 2, 1, 2], [15, 1, 2, 1], [5, 6, 1, 2], [20, 10, 1, 2], [25, 7, 1, 2], [14, 14, 2, 1], [11, 12, 1, 1], [22, 9, 2, 1]], tall: [[8, 2, 1, 2], [5, 5, 1, 2], [11, 5, 1, 2], [1, 11, 1, 2], [15, 9, 1, 2], [5, 16, 1, 2], [9, 14, 2, 1], [13, 11, 1, 2], [11, 17, 1, 1]]}, {out: 3.4, daze: 3})
    };

    /* ---------- The Left One, under the bed. A hand comes in and feels along a lane for a shoe. It passes whoever keeps out of its way, and holds what it finds ---------- */
    const GROPE = {wide: [[1, 1, 3], [25, 4, 1], [1, 9, 3], [25, 14, 1], [1, 14, 3], [25, 9, 1]], tall: [[1, 19, 0], [4, 1, 2], [12, 19, 0], [15, 1, 2], [4, 19, 0], [12, 1, 2]]}, ARM = 11, IN = 1.5, HOLD = 1.4;
    /* How many tiles of its lane the hand covers: it comes, waits and goes. */
    const reach = ({age}, later = 0) => { const a = age + later - under.warn; return a <= 0 ? 0 : ARM * Math.max(0, Math.min(1, a / IN, (IN + HOLD + 0.9 - a) / 0.9)); };
    const lane = (maze, n) => { const [x, y, d] = GROPE[shapeOf(maze)][n]; return Array.from({length: ARM}, (_, k) => maze.id(x + core.DX[d] * k, y + core.DY[d] * k)); };
    const felt = ({place}, t, later) => place.hands.some(one => { const k = one.tiles.indexOf(t); return k >= 0 && k < reach(one, later); });
    const under = {
        name: 'Under the Bed', patient: true, enters: 1.6, warn: 1.4, reach, hands: maze => GROPE[shapeOf(maze)],
        things: {lace: ['loop', 'mint'], fluff: ['cloud', 'mint'], shoetree: ['long', 'lime'], polish: ['round', 'orange']}, throws: [['lace', 'fluff'], [], ['shoetree', 'polish']],
        placed(game) { game.place = {hands: [], next: 3.5}; },
        tick(game, dt) {
            const {place, board, pac} = game, angry = Math.min(2, mood(game)); if (mood(game) === 3) { place.hands = []; return; }
            for (const one of place.hands) one.age += dt; place.hands = place.hands.filter(one => one.age < under.warn + IN + HOLD + 0.9);
            if ((place.next -= dt) <= 0) {
                const free = GROPE[shapeOf(board)].map((_, n) => n).filter(n => { const tiles = lane(board, n); return !place.hands.some(one => one.tiles.some(t => tiles.includes(t))); }), one = free[game.rnd() * free.length | 0], tiles = lane(board, one);
                place.hands.push({n: one, tiles, age: 0, held: []}); game.emit('hand-warn', {t: tiles[0]});
                const other = angry ? free.find(n => n !== one && !lane(board, n).some(t => tiles.includes(t))) : undefined; if (other !== undefined) place.hands.push({n: other, tiles: lane(board, other), age: 0, held: []});
                place.next = [7, 6, 5][angry];
            }
            for (const one of place.hands) for (const g of game.ghosts) if (g.state === 'hunt' && !g.scared && g.stun <= 0 && g.daze <= 0 && !one.held.includes(g.i) && !(game.shoes.on && game.shoes.i === g.i)) {
                const k = one.tiles.indexOf(g.t); if (k < 0 || k >= reach(one)) continue;
                one.held.push(g.i); if (g.boss) game.daze(g, 3); else { g.hold = Math.max(g.hold, 2); g.stun = Math.max(g.stun, 2); } game.emit('hand', {t: g.t, i: g.i});
            }
        },
        stride: game => felt(game, game.pac.t) ? 0.75 : 1, wade: (game, t, later) => felt(game, t, later) ? 0.75 : 1
    };

    /* ---------- This Tall, behind the mirrors: panels between the lanes. While one is shut the other is open ---------- */
    const mirrors = {
        name: 'Behind the Mirrors', enters: 1.7,
        things: {pin: ['long', 'violet'], streamer: ['coil', 'orange'], sliverglass: ['shard', 'ice'], popcorn: ['cloud', 'yellow']}, throws: [['pin', 'streamer'], ['sliverglass', 'popcorn'], []],
        ...swapping('panel', {wide: [[[[4, 3]], [[10, 3]]], [[[22, 3]], [[16, 3]]], [[[8, 13]], [[4, 9]]], [[[18, 13]], [[22, 9]]]], tall: [[[[4, 2]], [[8, 2]]], [[[12, 3]], [[12, 7]]], [[[5, 15]], [[3, 16]]], [[[11, 15]], [[8, 18]]]]})
    };

    /* ---------- Something that comes out over a stretch of floor and stays a while: files, honey. Whoever walks in it is slow ---------- */
    /* spots: [x, y, w, h] in tiles. many: how many at once, by mood. daze: how long it holds the boss who walks into it, 0 for not at all. */
    function spilling(name, spots, {warn = 1.4, stays = 5, rests = [6, 5, 4.2], many = [1, 2, 2], slow = 0.72, heavy = 0.6, daze = 0} = {}) {
        const lies = (game, t, later = 0) => game.place.lies.some(({tiles, age, until}) => age + later > warn && age + later < until && tiles.includes(t));
        const tilesAt = (maze, n) => tilesOf(maze, spots, n).filter(t => maze.floor[t]);
        return {
            spots: maze => spots[shapeOf(maze)], warn, tilesAt,
            placed(game) { game.place = {lies: [], next: 3.5, stuck: 0}; },
            tick(game, dt) {
                const {place, board, pac} = game, angry = Math.min(2, mood(game)), boss = bossOf(game); if (mood(game) === 3) { place.lies = []; return; }
                place.stuck -= dt; for (const one of place.lies) one.age += dt; if (place.lies.some(one => one.age >= one.until)) place.lies = place.lies.filter(one => one.age < one.until);
                if ((place.next -= dt) <= 0) {
                    const near = spots[shapeOf(board)].map((_, n) => n).filter(n => { const far = Math.min(...tilesAt(board, n).map(t => board.dist[pac.t * board.N + t])); return far > 2 && far < 16 && !place.lies.some(one => one.n === n); });
                    for (let k = 0; k < many[angry] && near.length; k++) { const [n] = near.splice(game.rnd() * near.length | 0, 1), tiles = tilesAt(board, n); place.lies.push({n, tiles, age: 0, until: warn + stays}); game.emit(`${name}-warn`, {t: tiles[0]}); }
                    place.next = rests[angry];
                }
                if (daze && place.stuck <= 0 && boss.state === 'hunt' && !boss.scared && boss.stun <= 0 && boss.daze <= 0 && lies(game, boss.t)) { place.stuck = 9; game.daze(boss, daze); }
            },
            stride: game => lies(game, game.pac.t) ? slow : 1, tread: (game, g) => lies(game, g.t) ? heavy : 1, wade: (game, t, later) => lies(game, t, later) ? slow : 1
        };
    }
    /* ---------- The Receptionist, in the archive: the numbered doors are shelves on rails there, and now and then their files slide out. She trips over her own ---------- */
    const archive = {
        name: 'The Archive', patient: true, enters: 1.5,
        things: {slip: ['sheet', 'mint'], clip: ['loop', 'steel'], confetti: ['grains', 'orange'], tab: ['book', 'mint']}, throws: [[], ['slip', 'clip'], [], ['confetti', 'tab']],
        hall: {wide: [7, 2, 13, 12], tall: [2, 7, 13, 12]}, // where her counter stands
        ...spilling('files', {wide: [[7, 1, 3, 1], [15, 1, 3, 1], [22, 1, 3, 1], [6, 3, 1, 3], [6, 10, 1, 3], [20, 3, 1, 3], [20, 9, 1, 3], [22, 7, 3, 1], [25, 8, 1, 3], [9, 14, 3, 1], [21, 14, 3, 1], [3, 11, 3, 1]], tall: [[2, 1, 3, 1], [12, 1, 3, 1], [1, 8, 1, 3], [15, 8, 1, 3], [1, 14, 1, 3], [15, 14, 1, 3], [5, 3, 1, 3], [11, 3, 1, 3], [3, 6, 3, 1], [11, 6, 3, 1], [3, 19, 3, 1], [10, 19, 3, 1]]}, {daze: 2.4})
    };
    /* ---------- The Spelling Bee, in her hive: honey runs down out of a cell. It holds her as well ---------- */
    const hive = {
        name: 'The Hive', enters: 1.6, words: {wide: [['SHUT', 4, 13], ['COLD', 19, 13]], tall: [['SHUT', 3, 18], ['COLD', 10, 18]]},
        things: {nectar: ['puddle', 'violet'], pollen: ['grains', 'lime']}, throws: [[], [], ['nectar', 'pollen']],
        ...spilling('drip', {wide: [[5, 3, 5, 3], [17, 3, 5, 3], [2, 8, 5, 3], [20, 8, 5, 3], [11, 1, 5, 3], [6, 11, 4, 2], [17, 11, 4, 2]], tall: [[1, 3, 5, 3], [11, 3, 5, 3], [6, 3, 5, 3], [3, 6, 4, 3], [10, 6, 4, 3], [2, 10, 4, 3], [11, 10, 4, 3], [4, 13, 4, 3], [9, 13, 4, 3]]}, {stays: 4.6, many: [1, 2, 3], slow: 0.7, heavy: 0.5})
    };

    /* ---------- The Architect, on his drafting table. The ruler moves: its shadow lies there first. Along it one is quick, across it one has to climb ---------- */
    const ROWS = {wide: [1, 4, 11, 14], tall: [1, 4, 7, 11, 14, 19]};
    const ruled = (game, e) => (e.t / game.board.W | 0) !== game.place.row ? 1 : e.d % 2 ? 1.25 : 0.7;
    const table = {
        name: 'The Drafting Table', enters: 1.7, warn: 1.4, rows: maze => ROWS[shapeOf(maze)],
        things: {pencil: ['long', 'violet'], tsquare: ['comb', 'pink'], setsquare: ['prism', 'mint'], pushpin: ['fang', 'ice']}, throws: [[], [], ['pencil', 'tsquare'], ['setsquare', 'pushpin']], // his eraser rubs out what is built, so it stays an eraser
        placed(game) { game.place = {row: -1, to: -1, left: 3}; },
        tick(game, dt) {
            const {place, board, pac} = game, boss = bossOf(game); if (mood(game) === 3 || (place.left -= dt) > 0) return;
            if (place.to < 0) {
                const here = pac.t / board.W | 0, free = ROWS[shapeOf(board)].filter(y => y !== place.row && y !== here); // never on the runner's head
                place.to = free[game.rnd() * free.length | 0]; place.left = table.warn; game.emit('ruler-warn', {t: board.id(1, place.to)}); return;
            }
            place.row = place.to; place.to = -1; place.left = [5.5, 4.5, 3.4][Math.min(2, mood(game))]; game.emit('ruler', {t: board.id(1, place.row)});
            if (boss.state === 'hunt' && !boss.scared && boss.stun <= 0 && boss.daze <= 0 && (boss.t / board.W | 0) === place.row) game.daze(boss, 3);
        },
        stride: game => ruled(game, game.pac), tread: ruled, wade: (game, t, later) => (t / game.board.W | 0) === (game.place.to >= 0 && later > game.place.left ? game.place.to : game.place.row) ? 0.85 : 1
    };

    /* ---------- The Bookkeeper, on the memory map: every room has an address. A wide cursor reads it from the far end to the first page. Under it everybody is slow, and he is slower;
     * when it has read the last address the count runs over and the halves swap (js/maze-m6-rules.js), so the cursor is also the clock ---------- */
    const READ = 1.6; // half its width
    const cursor = game => game.bank ? game.board.W * Math.max(0, game.bank.left / game.bank.every) - 0.5 : -9;
    const read = (game, x) => Math.abs(x - cursor(game)) < READ;
    const memory = {
        name: 'The Memory Map', patient: true, enters: 1.6, cursor, reach: READ,
        things: {numeral: ['book', 'yellow'], stub: ['sheet', 'pink'], paperclip: ['loop', 'mint'], margin: ['long', 'ice']}, throws: [['numeral', 'paperclip'], ['stub', 'margin'], [], ['numeral', 'stub']],
        placed(game) { game.place = {hp: -1}; },
        tick(game) { const {bank, place} = game, now = Math.min(2, mood(game)); if (place.hp === now) return; place.hp = now; const every = [15, 12.5, 10][now]; bank.left *= every / bank.every; bank.every = every; },
        stride: game => read(game, game.position(game.pac).x) ? 0.85 : 1, tread: (game, g) => read(game, game.position(g).x) ? 0.6 : 1,
        wade: (game, t, later) => { const {bank, board} = game; return Math.abs(t % board.W - (board.W * Math.max(0, (bank.left - later) / bank.every) - 0.5)) < READ ? 0.85 : 1; }
    };

    const PLACES = {landlord: office, avalanche: throat, mothership: wardrobe, foreman: machine, sun: rim, clock: watch, awake: lid, stayed: dolls, bigload: drum, duck: tub, postmaster: letters, founder: portraits, prize: cellar, feet: joists, operator: shaft, surveyor: blank, flame: locket, mitten: pocket, leftone: under, thistall: mirrors, desk: archive, bee: hive, planner: table, bookkeeper: memory};
    /* The same attacks, but each time it is the next thing's turn, and never the one that flew last. All that one attack throws is alike. */
    const armed = (game, key, acts, throws) => acts.map(([what, options, ...more], k) => {
        const things = throws[k]; let n = game.rnd() * 4 | 0, when = -1; // short fights should not always begin with the same
        if (!things.length) return [what, options, ...more];
        return [what, Object.defineProperty({...options}, 'look', {enumerable: true, get() { if (when !== game.time) { when = game.time; n++; if (things.length > 1 && `${key}:${things[n % things.length]}` === game.threw) n++; } return `${key}:${things[n % things.length]}`; }}), ...more];
    });
    /* Moves the boss's part of a level to its place: plan, look and what the place does there. The health, attacks and tokens stay as they are. */
    function furnish(part) {
        const key = part.boss?.key, place = PLACES[key]; if (!place) return;
        const hooks = {waits}, both = {};
        for (const name of ['mazeAt', 'marks', 'onMark']) if (place[name]) hooks[name] = place[name];
        for (const name of ['stride', 'tread', 'wade']) if (place[name]) { const was = part[name]; both[name] = (...all) => place[name](...all) * (was ? was(...all) : 1); }
        if (place.words) part.words = place.words;
        const {placed, tick, steered, onGate} = part;
        Object.assign(part, {lair: place, air: part.art, art: `place-${key}`, layout: `place-${key}`, plans: {[`place-${key}`]: plans[key]}, enters: place.enters}, hooks, both, {
            placed(game) { placed?.(game); place.placed(game); Object.assign(game.place, {fresh: true, missed: 0, fright: 0}); for (const g of game.ghosts) if (g.boss && g.kind.acts) g.acts = armed(game, key, g.kind.acts, place.throws[g.kind.key] || place.throws); },
            tick(game, dt) { game.place.fresh = false; for (const h of game.hazards) if (h.on && h.age < 0.02 && h.look.startsWith(key)) game.threw = h.look; tick?.(game, dt); if (place.patient) patience(game); if (game.state === 'play') place.tick?.(game, dt); },
            onGate(game, closed) { onGate?.(game, closed); place.onGate?.(game); },
            steered(game, dir) { if (game.place.fresh && game.state === 'play') game.freeze = 0; steered?.(game, dir); } // whoever knows the way in need not watch it
        });
    }
    return {PLACES, furnish, mood, round};
});

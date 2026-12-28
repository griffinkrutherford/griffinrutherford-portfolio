/*
 * Mini bosses, one for each long level of worlds 1 to 3. None of them is beaten by touching it: each is led, starved, turned or tricked.
 * One entry: hp, how many times; kind, somebody as in maze-ghosts.js (always immune to foil); stage, the hooks its part gets:
 * tame says when it is no danger, for the pilot; placed (every time everybody is put in place), arrived, tick, bump, walk, marks, onMark as in pacman-core.js, and goals or autoplay for the pilot.
 * What a round needs to remember is in game.den, made new by placed. game.hurtMini(t) takes one part of it.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazeMinis = make(root.PacmanCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const {DX, DY, reverse} = core, far = (game, a, b) => game.maze.dist[a * game.maze.N + b], who = game => game.ghosts[0];
    const near = (game, g, reach = 0.9) => { const a = game.position(g), b = game.position(game.pac); return core.gap(game.maze, a.x, a.y, b.x, b.y) < reach; };
    /* What a touch does: the shield goes first. */
    function hit(game, g) { if (game.shield) { game.shield = false; game.emit('shield', {t: game.pac.t}); g.stun = 2.5; } else game.die(g.i); }
    const plain = (game, t) => game.maze.floor[t] && !game.maze.tunnel[t] && !game.maze.ice[t] && game.maze.portal[t] < 0 && t !== game.maze.start && t !== game.maze.exit;
    /* n floor tiles as far from each other as can be, on straight pieces of street. */
    function spread(maze, n, wanted = () => true) {
        const all = [], out = [];
        for (let t = 0; t < maze.N; t++) if (plain({maze}, t) && wanted(t)) all.push(t);
        let from = maze.exit;
        while (out.length < n && all.length) { let best = -1, pick = all[0]; for (const t of all) { const d = Math.min(maze.dist[from * maze.N + t], ...out.map(o => maze.dist[o * maze.N + t])); if (d > best && d < 255) { best = d; pick = t; } } out.push(pick); all.splice(all.indexOf(pick), 1); }
        return out;
    }
    const spots = (n, wanted) => maze => spread(maze, n, wanted && (t => wanted(maze, t))).map(t => ({t}));
    const lane = (maze, t) => { const a = [0, 1, 2, 3].map(d => maze.next[t * 4 + d] >= 0); return a[0] && a[2] && !a[1] && !a[3] || a[1] && a[3] && !a[0] && !a[2]; };
    /* Where a kicked stone goes on: straight, round a bend, and at a fork it curls toward the tile `to`. -1 where it stops. */
    const onward = (maze, t, d, to) => {
        if (maze.next[t * 4 + d] >= 0) return d;
        const [a, b] = [(d + 1) & 3, (d + 3) & 3].map(e => ({e, n: maze.next[t * 4 + e]})).filter(way => way.n >= 0);
        return !a ? -1 : !b || maze.dist[a.n * maze.N + to] <= maze.dist[b.n * maze.N + to] ? a.e : b.e;
    };
    const knock = (game, g, rest) => { game.daze(g, rest); g.stun = rest + 1.2; game.hurtMini(g.t); };
    const mini = more => ({mini: true, immune: true, restless: true, base: 0, ...more});
    /* Where from here the runner is farthest away, for the pilot. */
    const farthest = (game, from, ok = () => true) => { let best = -1, pick = from; for (let t = 0; t < game.maze.N; t++) if (game.maze.floor[t] && ok(t)) { const d = far(game, from, t); if (d < 255 && d > best) { best = d; pick = t; } } return pick; };

    const tools = {far, who, near, hit, plain, spread, spots, lane, onward, knock, mini, farthest}; // for the mini bosses of packs
    return {
        tools,
        /* 1-1. Runs on litter. Whoever picks up the litter first lets it run dry; then its bag hangs open. */
        sweeper: {
            hp: 3,
            kind: mini({
                key: 'sweeper', name: 'Street Sweeper', nick: 'Street Sweeper', speed: 0.86,
                target: (maze, tile, pac) => maze.litter >= 0 ? maze.litter : maze.corners[(tile + pac) & 3],
                think(game, g) {
                    if (g.p) return;
                    let best = 99; game.maze.litter = -1;
                    for (let t = 0; t < game.maze.N; t++) if (game.pellets[t] === 1 && far(game, g.t, t) < best) { best = far(game, g.t, t); game.maze.litter = t; }
                },
                step(game, g) {
                    const {den} = game;
                    if (game.pellets[g.t] === 1) { game.pellets[g.t] = 0; game.left--; den.bag++; den.fuel = Math.min(9, den.fuel + 2); game.emit('swept', {t: g.t}); if (den.bag >= 12) { den.bag = 0; game.stage.litter(game); game.emit('dumped', {t: g.t}); } }
                    else if (--den.fuel <= 0) { game.daze(g, 5); game.emit('stalled', {t: g.t}); }
                }
            }),
            stage: {
                placed(game) { game.den = {fuel: 9, bag: 0}; game.stage.litter(game); },
                /* Three heaps, each a few steps of street long. */
                litter(game) {
                    const {maze, den} = game, tiles = []; game.pellets.fill(0); den.fuel = Math.max(den.fuel, 6);
                    for (let t = 0; t < maze.N; t++) if (plain(game, t)) tiles.push(t);
                    for (let k = 0; k < 3; k++) { const at = tiles[(game.rnd() * tiles.length) | 0]; for (const t of tiles) if (far(game, at, t) <= 4) game.pellets[t] = 1; }
                    game.left = game.pellets.reduce((n, p) => n + p, 0);
                },
                tick(game) { const g = who(game); if (g.daze > 0 && near(game, g)) { g.daze = 0; g.hold = 0.8; g.stun = 1.6; game.den.fuel = 9; game.den.bag = 0; g.boost += 0.06; game.hurtMini(g.t); if (game.mini.hp) game.stage.litter(game); } },
                tame: (game, g) => g.daze > 0.5,
                goals(game) { const g = who(game); if (g.daze > 0.4) return [g.t]; const out = []; for (let t = 0; t < game.maze.N; t++) if (game.pellets[t]) out.push(t); return out; }
            }
        },
        /* 1-2. Walks exactly where you walked. Round a small block, its nose finds its own tail. */
        longdog: {
            hp: 3,
            kind: mini({
                key: 'longdog', name: 'Long Dog', nick: 'Long Dog', speed: 0.95,
                step(game, g) {
                    const {den} = game, knot = den.body.indexOf(g.t);
                    if (den.trail[0] === g.t) den.trail.shift();
                    if (knot > 2 && g.stun <= 0) { den.knot = den.body.slice(0, knot + 1); knock(game, g, 2.4); den.body.length = 0; den.long += 2; game.stage.scent(game); game.emit('knot', {t: g.t}); return; }
                    den.body.unshift(g.t); if (den.body.length > den.long) den.body.length = den.long;
                }
            }),
            stage: {
                placed(game) { const g = who(game); game.den = {trail: [], body: [], knot: null, long: 14 + 2 * (game.mini.max - game.mini.hp)}; g.worn = true; g.hold = 1.2; game.stage.scent(game); },
                /* The shortest way to the runner, for when it has lost the trail. */
                scent(game) { const {maze, den, pac} = game; let t = who(game).t; den.trail.length = 0; for (let k = 0; k < 90 && t !== pac.t; k++) { let best = 999, to = -1; for (let d = 0; d < 4; d++) { const n = maze.next[t * 4 + d]; if (n >= 0 && far(game, n, pac.t) < best) { best = far(game, n, pac.t); to = n; } } if (to < 0) break; den.trail.push(to); t = to; } },
                arrived(game) { if (game.den.trail.at(-1) !== game.pac.t) game.den.trail.push(game.pac.t); },
                walk(game, g) { const to = game.den.trail[0]; if (to === undefined) return false; const d = [0, 1, 2, 3].find(d => game.maze.next[g.t * 4 + d] === to); if (d === undefined) { game.stage.scent(game); return false; } g.d = d; return true; },
                tick(game) {
                    const g = who(game), {body} = game.den, p = game.position(game.pac), {W} = game.maze;
                    if (g.daze <= 0 && game.den.knot) game.den.knot = null;
                    if (g.stun <= 0) for (let k = 1; k < body.length; k++) if (core.gap(game.maze, p.x, p.y, body[k] % W, (body[k] / W) | 0) < 0.5) { hit(game, g); return; }
                },
                blocked: (game, from, to, time) => { const k = game.den.body.indexOf(to); return k >= 0 && who(game).stun <= time && (game.den.body.length - k) > time * 4.5; },
                /* The pilot runs far ahead first, and then round the nearest small block. */
                autoplay(brain) {
                    let ring = null, at = 0;
                    return game => {
                        const {maze, pac, den} = game, g = who(game), lead = den.trail.length;
                        if (g.stun > 0) ring = null;
                        if (!ring && lead > 10 && g.stun <= 0) for (const turn of [1, 3]) for (let d = 0; d < 4 && !ring; d++) { // follow one wall round
                            const path = []; let t = pac.t, way = d;
                            for (let k = 0; k < Math.min(lead, den.long); k++) { const n = maze.next[t * 4 + way]; if (n < 0) break; path.push(way); t = n; if (t === pac.t) { if (path.length < lead - 1) ring = path; at = 0; break; } const side = (way + turn) & 3; if (maze.next[t * 4 + side] >= 0) way = side; else if (maze.next[t * 4 + way] < 0) way = (way + 4 - turn) & 3; }
                        }
                        if (ring && at < ring.length) return ring[at++];
                        if (ring && at++ < ring.length + 12) return brain(game);
                        ring = null; return brain(game);
                    };
                },
                goals: game => [farthest(game, who(game).t, t => !game.den.body.includes(t))]
            }
        },
        /* 1-3. The Landlord's strongbox. Far too heavy for a cellar hatch that you have just run across. */
        strongbox: {
            hp: 3,
            kind: mini({
                key: 'strongbox', name: 'Strongbox', nick: 'Strongbox', speed: 0.93,
                step(game, g) { const mark = game.marks.find(m => m.t === g.t && m.on); if (!mark || g.stun > 0) return; mark.on = false; mark.left = 0; mark.shut = true; knock(game, g, 2.2); g.boost += 0.05; game.emit('fell-in', {t: g.t}); }
            }),
            stage: {
                marks: spots(5, lane), placed(game) { game.den = {}; },
                onMark(game, mark) { if (mark.shut || mark.on) return; mark.on = true; mark.left = 3.2; game.emit('creak', {t: mark.t}); },
                goals: game => { const loose = game.marks.filter(m => !m.shut && !m.on).map(m => m.t); return loose.length && !game.marks.some(m => m.on) ? loose : [farthest(game, who(game).t)]; }
            }
        },
        /* 2-1. Heavier than the ice: every step of it leaves a crack, and the second time there is a hole. */
        walrus: {
            hp: 3,
            kind: mini({
                key: 'walrus', name: 'Walrus', nick: 'Walrus', speed: 0.94,
                step(game, g) { const {maze, den} = game; if (!maze.ice[g.t] || g.stun > 0) return; if (den.crack[g.t] > 0 && den.crack[g.t] < 11) { den.crack.fill(0); den.hole = g.t; knock(game, g, 2.4); game.emit('fell-in', {t: g.t}); } else if (den.crack[g.t] <= 0) { den.crack[g.t] = 12; game.emit('crackle', {t: g.t}); } }
            }),
            stage: {
                placed(game) { game.den = {crack: new Float32Array(game.maze.N), hole: -1}; },
                tick(game, dt) { const {crack} = game.den; for (let t = 0; t < crack.length; t++) if (crack[t] > 0) crack[t] -= dt; if (who(game).daze <= 0) game.den.hole = -1; }, // the frost mends it
                goals: game => { const {maze, den} = game, old = [], ice = []; for (let t = 0; t < maze.N; t++) if (maze.ice[t]) { ice.push(t); if (den.crack[t] > 0 && den.crack[t] < 10) old.push(t); } const g = who(game).t; return old.length && far(game, game.pac.t, g) > 3 ? old : ice.filter(t => far(game, t, g) > 4); }
            }
        },
        /* 2-2. No skating, says the sign. The curling stones slide for whoever kicks them. */
        warden: {
            hp: 2,
            kind: mini({key: 'warden', name: 'Warden', nick: 'Warden', speed: 0.98}),
            stage: {
                placed(game) { game.den = {stones: spread(game.maze, 12).map(t => ({t, d: -1, p: 0, run: 0})), idle: 0}; },
                arrived(game) {
                    const {pac, maze} = game;
                    for (const s of game.den.stones) if (s.t === pac.t && s.d < 0) { s.d = onward(maze, s.t, pac.d, who(game).t); if (s.d < 0) s.d = reverse(pac.d); s.p = 0; s.run = 16; game.den.idle = 0; game.emit('kicked', {t: s.t}); }
                },
                tick(game, dt) {
                    const g = who(game), {maze} = game, at = game.position(g); game.den.idle += dt;
                    for (const s of game.den.stones) {
                        if (s.d < 0) continue;
                        for (let left = 14 * dt; left > 0 && s.d >= 0;) {
                            if (s.p === 0) { s.d = s.run-- > 0 ? onward(maze, s.t, s.d, who(game).t) : -1; if (s.d < 0) { game.emit('clack', {t: s.t}); break; } }
                            const to = maze.next[s.t * 4 + s.d];
                            const go = Math.min(left, 1 - s.p); s.p += go; left -= go; if (s.p >= 1 - 1e-6) { s.t = to; s.p = 0; }
                        }
                        const x = s.t % maze.W + (s.d < 0 ? 0 : DX[s.d] * s.p), y = ((s.t / maze.W) | 0) + (s.d < 0 ? 0 : DY[s.d] * s.p);
                        if (s.d >= 0 && g.stun <= 0 && core.gap(maze, x, y, at.x, at.y) < 0.9) { s.d = -1; s.p = 0; knock(game, g, 1.8); g.boost += 0.08; if (game.state !== 'play') return; }
                    }
                },
                /* The pilot stands behind a stone and lets it come. */
                goals(game) {
                    const {maze, den} = game, g = who(game), good = []; if (den.idle > 9) return den.stones.map(s => s.t); // these lie badly
                    for (const s of den.stones) if (s.d < 0 && far(game, s.t, g.t) > 3) for (let d = 0; d < 4; d++) { const n = maze.next[s.t * 4 + d]; if (n >= 0 && maze.next[s.t * 4 + reverse(d)] >= 0 && [0, 1, 2, 3].every(e => { const m = maze.next[n * 4 + e]; return m < 0 || m === s.t || far(game, m, g.t) > far(game, s.t, g.t) + 1; })) good.push(n); }
                    return good.length ? good : [farthest(game, g.t)];
                },
                blocked: (game, from, to) => game.den.idle <= 9 && game.den.stones.some(s => s.d < 0 && s.t === to),
                /* A stone between the two of them is kicked at once. */
                autoplay(brain) {
                    return game => {
                        const {maze, pac, den} = game, g = who(game);
                        if (g.stun <= 0) for (let d = 0; d < 4; d++) { let t = pac.t; for (let k = 0; k < 6; k++) { t = maze.next[t * 4 + d]; if (t < 0 || t === g.t) break; if (den.stones.some(s => s.t === t && s.d < 0)) { let u = t, e = d; for (let n = 0; n < 12; n++) { e = onward(maze, u, e, g.t); if (e < 0) break; u = maze.next[u * 4 + e]; if ((u === g.t || u === maze.next[g.t * 4 + g.d]) && far(game, t, g.t) > k * 0.8 + 1) return d; } break; } } }
                        return brain(game);
                    };
                }
            }
        },
        /* 2-3. Avalanche's little one. It does what you do, the other way round, and does not look where it goes. */
        cub: {
            hp: 5,
            kind: mini({key: 'cub', name: 'Snow Cub', nick: 'Snow Cub', think(game, g) { g.hold = 0.1; }}), // it is moved by your steps, below
            stage: {
                view: 'whole', marks: spots(6), placed(game) { game.den = {from: -1, way: -1}; },
                /* It takes every step with you and arrives when you do; where its way is shut it goes straight on, or waits. */
                tick(game) {
                    const {pac, maze, den} = game, g = who(game), step = pac.p > 0 ? pac.t * 4 + pac.d : -1;
                    if (g.stun > 0.6) { g.p = 0; den.from = step; den.way = -1; return; }
                    if (step !== den.from) {
                        const back = step >= 0 && den.from >= 0 && g.p < 0.85 && Math.abs(pac.p - 1 + g.p) < 0.15 && maze.next[den.from] === pac.t && maze.next[step] === den.from >> 2;
                        if (den.way >= 0) { g.t = maze.next[den.way]; g.p = 0; const mark = game.marks.find(m => m.t === g.t && !m.shut); if (!back && mark) { mark.shut = true; den.way = -1; den.from = step; knock(game, g, 2); game.emit('buried', {t: g.t}); return; } }
                        const d = back ? reverse(g.d) : pac.d & 1 ? pac.d ^ 2 : pac.d, had = den.way >= 0;
                        den.from = step; den.way = -1;
                        if (step >= 0 && (!back || had)) { if (maze.next[g.t * 4 + d] >= 0) g.d = d; if (maze.next[g.t * 4 + g.d] >= 0) den.way = g.t * 4 + g.d; }
                    }
                    g.p = den.way >= 0 ? pac.p : 0;
                },
                /* The pilot thinks for both of them: which steps bring the other one into a drift, without a meeting. */
                autoplay(brain) {
                    return game => {
                        const {maze, pac} = game, g = who(game), drifts = new Set(game.marks.filter(m => !m.shut).map(m => m.t));
                        if (g.stun > 0) return pac.d;
                        const seen = new Set(), queue = [[pac.t, game.den.way >= 0 ? maze.next[game.den.way] : g.t, g.d, -1, 0]];
                        for (let k = 0; k < queue.length && k < 20000; k++) {
                            const [a, b, face, first, deep] = queue[k];
                            for (let d = 0; d < 4; d++) {
                                const n = maze.next[a * 4 + d]; if (n < 0) continue;
                                const other = d & 1 ? d ^ 2 : d, way = maze.next[b * 4 + other] >= 0 ? other : maze.next[b * 4 + face] >= 0 ? face : -1, m = way < 0 ? b : maze.next[b * 4 + way];
                                if (far(game, n, m) < 3 || deep > 60) continue;
                                const start = first < 0 ? d : first; if (m !== b && drifts.has(m)) return start;
                                const key = (n * maze.N + m) * 4 + Math.max(0, way); if (seen.has(key)) continue; seen.add(key); queue.push([n, m, way < 0 ? face : way, start, deep + 1]);
                            }
                        }
                        return brain(game);
                    };
                },
                goals: game => [farthest(game, who(game).t)]
            }
        },
        /* 3-1. A winter coat that somebody forgot. It is shy of a bright lantern and brave in the dark. Drive it into a wardrobe. */
        coat: {
            hp: 4,
            kind: mini({
                key: 'coat', name: 'Winter Coat', nick: 'Winter Coat', speed: 0.9,
                think(game, g) { g.afraid = game.light > 3.3 && far(game, g.t, game.pac.t) < 8 && g.stun <= 0; g.flee = g.afraid ? 0.05 : 0; },
                step(game, g) { const mark = game.marks.find(m => m.t === g.t && !m.shut); if (!mark || !g.afraid || g.stun > 0) return; mark.shut = true; knock(game, g, 2); game.emit('locked-in', {t: g.t}); }
            }),
            stage: {
                marks: spots(8, lane), placed(game) { game.den = {}; },
                tread: (game, g) => g.afraid ? 0.72 : 1,
                goals(game) { // on the side of it that is away from a wardrobe; coins when the light is low
                    const {maze, pac, marks} = game, g = who(game), coins = []; for (let t = 0; t < maze.N; t++) if (game.pellets[t]) coins.push(t);
                    if (game.light < 4 && coins.length) return coins;
                    const open = marks.filter(m => !m.shut).sort((a, b) => far(game, g.t, a.t) - far(game, g.t, b.t))[0]; if (!open) return [g.t];
                    let best = -99, pick = g.t; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && far(game, t, g.t) < 6 && far(game, t, g.t) > 2) { const v = far(game, t, open.t) - far(game, t, g.t) - far(game, pac.t, t) * 0.2; if (v > best) { best = v; pick = t; } } return [pick];
                }
            }
        },
        /* 3-2. Sees far, but only ahead. The plug of its torch drags along behind it. */
        watchman: {
            hp: 2,
            kind: mini({
                key: 'watchman', name: 'Night Watchman', nick: 'Night Watchman', speed: 0.66,
                target: (maze, tile, pac) => maze.beat >= 0 ? maze.beat : pac,
                think(game, g, dt) {
                    const {maze, den} = game;
                    if (g.stun <= 0 && game.sight(g.t, game.pac.t, 8) === g.d) { if (den.alarm <= 0) game.emit('spotted', {i: g.i}); den.alarm = 1.7; }
                    den.alarm = Math.max(0, den.alarm - dt); g.boost = den.alarm > 0 ? 1.35 : 1;
                    if (den.alarm > 0) maze.beat = -1; else if (maze.beat < 0 || far(game, g.t, maze.beat) < 2) maze.beat = maze.corners[(game.rnd() * 4) | 0];
                }
            }),
            stage: {
                placed(game) { game.den = {alarm: 0}; game.maze.beat = -1; },
                bump(game, g) {
                    const a = game.position(g), b = game.position(game.pac), ahead = (b.x - a.x) * DX[g.d] + (b.y - a.y) * DY[g.d];
                    if (ahead > -0.2 || game.den.alarm > 0) return false;
                    g.hold = 1.8; g.stun = 3; game.den.alarm = 0; game.emit('unplugged', {t: g.t}); game.hurtMini(g.t); return true;
                },
                tame(game, g) { const a = game.position(g), b = game.position(game.pac); return game.den.alarm <= 0 && (b.x - a.x) * DX[g.d] + (b.y - a.y) * DY[g.d] <= 0 && far(game, game.pac.t, g.t) < 7; },
                goals(game) { const g = who(game), {maze} = game; if (g.stun > 0) return [farthest(game, g.t)]; let t = g.t; for (let k = 0; k < 2; k++) { const n = maze.next[t * 4 + reverse(g.d)]; if (n < 0) break; t = n; } return [game.pac.t === t || far(game, game.pac.t, t) < 2 && game.pac.d === g.d ? g.t : t]; },
                autoplay(brain) { return game => { const g = who(game), d = game.sight(game.pac.t, g.t, 6); return g.stun <= 0 && game.den.alarm <= 0 && d >= 0 && d === g.d ? d : brain(game); }; }
            }
        },
        /* 3-3. Somebody winds itself in for the night. Take a loose end and walk, but not across your own thread. */
        cocoon: {
            hp: 4,
            kind: mini({key: 'cocoon', name: 'Cocoon', nick: 'Cocoon', speed: 0.1, think(game, g) { g.hold = 0.1; }}),
            stage: {
                length: 24, placed(game) { game.den = {thread: null, snapped: 0}; }, marks: spots(5, (maze, t) => maze.dist[maze.exit * maze.N + t] > 5),
                onMark(game, mark) { if (game.den.thread || mark.shut) return; mark.on = true; mark.left = 1e9; game.den.thread = [mark.t]; game.emit('thread', {t: mark.t}); },
                snap(game) { const {den} = game; for (const m of game.marks) m.on = false; den.thread = null; den.snapped = 0.8; game.emit('snapped', {t: game.pac.t}); },
                arrived(game) {
                    const {den, pac} = game; if (!den.thread || den.thread.at(-1) === pac.t) return;
                    if (den.thread.includes(pac.t)) { game.stage.snap(game); return; }
                    den.thread.push(pac.t);
                    if (den.thread.length > game.stage.length) { const mark = game.marks.find(m => m.on); mark.on = false; mark.shut = true; den.thread = null; const g = who(game); g.stun = 1; game.emit('unwound', {t: pac.t}); game.hurtMini(g.t); }
                },
                tick(game, dt) { const {den} = game; den.snapped = Math.max(0, den.snapped - dt); if (den.thread) for (const g of game.ghosts) if (g.i && g.state === 'hunt' && !g.scared && g.p < 0.3 && den.thread.indexOf(g.t) > 0) { game.stage.snap(game); return; } },
                blocked: (game, from, to) => !!game.den.thread?.includes(to),
                goals(game) { const {thread} = game.den; return thread ? [farthest(game, game.pac.t, t => !thread.includes(t) && far(game, thread[0], t) > 8)] : game.marks.filter(m => !m.shut).map(m => m.t); }
            }
        }
    };
});

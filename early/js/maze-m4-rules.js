/*
 * M4: three worlds. The Snow Globe (somebody shakes it, and everything loose slides to the new down), Other People's Shoes (a token puts
 * the player into a neighbour while the purse walks alone) and The Fun House (frames that make the purse tiny or huge, and mouse holes).
 * Pure rules, one part per world; js/maze-m4-view.js draws them. js/maze-packs.js says how a pack is built.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports;
    const made = make(node ? require('./pacman-core.js') : root.PacmanCore, node ? require('./maze-ghosts.js') : root.MazeGhosts, node ? require('./maze-attacks.js') : root.MazeAttacks);
    if (node) module.exports = made; else root.MazePacks.add('m4', made);
})(typeof self !== 'undefined' ? self : this, function (core, known, attacks) {
    'use strict';
    const {LEFT, DOWN, RIGHT, reverse} = core, {chaser, ambusher, flanker, shy} = known, acts = {};
    const anger = game => 2 * (game.boss.max - game.boss.hp) / (game.boss.max - 1); // 0 at first, 2 before the last bite

    /* ---------- The Snow Globe ----------
     * The snow drifts towards the new down first; then every loose coin and every neighbour slides that way until a wall or another coin
     * stops it. The purse has boots and stays where it is; coins that fall past it fall in. A token shakes the globe too, towards where
     * the purse is heading. */

    const globe = (() => {
        const WARN = 2, FALL = 2.3, THUD = 0.7, SLIDE = 0.32;
        const heavy = (game, t) => game.maze.pellets[t] === 2; // a token never moves, and its place stays free for the next one
        const loose = g => g.state === 'hunt' && !g.kind.glued && !g.away && !g.hop && g.daze <= 0;

        /* The next tile downhill, or -1 at a wall. Nobody falls through a way out. */
        const below = (maze, t, d) => { const n = maze.next[t * 4 + d]; return n >= 0 && maze.portal[n] < 0 && Math.abs(n % maze.W - t % maze.W) < 2 ? n : -1; };

        /* Moves the coins. globe.from and globe.to keep the journeys, so that the picture can show them. */
        function pour(game, d) {
            const {maze, pellets, pac, globe} = game, feet = pac.p > 0.5 ? maze.open[pac.t * 4 + pac.d] : pac.t, caught = [];
            globe.moves = 0;
            const settled = new Uint8Array(maze.N);
            for (let end = 0; end < maze.N; end++) {
                if (!maze.floor[end] || below(maze, end, d) >= 0) continue;
                // From the lowest tile of a lane upwards: each coin comes to rest on the first free place.
                let free = end;
                for (let t = end; t >= 0; t = below(maze, t, reverse(d))) {
                    if (heavy(game, t)) { free = -1; continue; }
                    if (free < 0) free = t;
                    if (pellets[t] !== 1 || settled[t]) continue;
                    if (passes(maze, t, free, feet, d)) { caught.push(t); continue; }
                    if (t !== free) { pellets[t] = 0; pellets[free] = 1; globe.from[globe.moves] = t; globe.to[globe.moves++] = free; }
                    settled[free] = 1;
                    free = below(maze, free, reverse(d));
                }
            }
            for (const t of caught) if (game.state === 'play') game.eat(t);
            if (caught.length) game.emit('caught-coins', {n: caught.length, t: feet});
        }
        function passes(maze, from, to, feet, d) {
            for (let t = from; t !== to && t >= 0; t = below(maze, t, d)) if (t === feet && t !== from) return true;
            return to === feet && from !== to;
        }

        function tumble(game, g, d) {
            const {maze} = game;
            if (g.p > 0 && g.d !== d) { // half a step is finished in the confusion
                if (g.d === reverse(d)) { g.t = maze.open[g.t * 4 + g.d]; g.p = 1 - g.p; }
                else { if (g.p > 0.5) g.t = maze.open[g.t * 4 + g.d]; g.p = 0; }
            }
            Object.assign(g, {d, run: true, boost: FALL, hold: 0, turn: false, tumble: true});
        }
        function shake(game, d) {
            const {globe} = game;
            globe.down = d; globe.since = 0; globe.left = globe.period; globe.warned = false; globe.next = other(game, d);
            pour(game, d);
            for (const g of game.ghosts) if (loose(g)) tumble(game, g, d);
            game.emit('shake', {d});
        }
        const other = (game, d) => (d + 1 + ((game.rnd() * 3) | 0)) & 3;
        /* Sooner than planned, but never without the snow having shown it. */
        function hurry(game, d) {
            const {globe} = game;
            if (globe.warned || d === globe.down) return false;
            globe.next = d; globe.left = WARN; globe.warned = true; game.emit('shake-warn', {d});
            return true;
        }

        const rule = period => ({
            placed(game) {
                const {N} = game.maze;
                game.globe = game.globe || {from: new Int16Array(N), to: new Int16Array(N), moves: 0};
                Object.assign(game.globe, {down: DOWN, next: game.rnd() < 0.5 ? LEFT : RIGHT, period, left: period * 0.75, since: 9, warned: false, moves: 0});
                for (const g of game.ghosts) g.tumble = false;
            },
            tick(game, dt) {
                const {globe} = game;
                globe.since += dt;
                for (const g of game.ghosts) {
                    if (g.tumble && !g.run) { g.tumble = false; if (g.state === 'hunt') { g.hold = THUD; game.emit('thud', {t: g.t, i: g.i}); } }
                }
                if (game.frozen > 0) return;
                globe.left -= dt;
                if (!globe.warned && globe.left < WARN) { globe.warned = true; game.emit('shake-warn', {d: globe.next}); }
                if (globe.left <= 0) shake(game, globe.next);
            },
            ate(game, t, what) { if (what === 2) shake(game, game.pac.d); },
            stride: game => slope(game, game.pac.d, 1.12, 0.9),
            tread: (game, g) => g.tumble ? g.scared ? 3 : 1 : g.kind.glued ? 1 : slope(game, g.d, 1.2, 0.8),
            /* For the pilot: keep out from under them when the globe is about to be shaken. */
            blocked(game, t, n, seconds) {
                const {globe, maze} = game;
                if (!globe.warned || Math.abs(seconds - globe.left - 0.2) > 0.45 || game.fright > globe.left) return false;
                for (const g of game.ghosts) {
                    if (!loose(g) || g.scared) continue;
                    for (let k = 0, s = g.t; k < 7 && s >= 0; k++, s = below(maze, s, globe.next)) if (s === n) return true;
                }
                return false;
            },
            /* The test pilot may look for coins on every tile, because they move. */
            goals: game => game.boss ? targets(game) : [],
            autoplay(plain) {
                let brain = null;
                return game => (brain = brain || core.createPilot(game.board, {goals: true, parts: true}))(game);
            }
        });
        const slope = (game, d, down, up) => d === game.globe.down ? down : d === reverse(game.globe.down) ? up : 1;
        function targets(game) {
            const blue = game.ghosts.filter(g => g.boss && g.scared).map(g => g.t);
            if (blue.length) return blue;
            const out = [];
            for (let t = 0; t < game.maze.N; t++) if (game.pellets[t] === 2) out.push(t);
            return out;
        }

        /* ---------- Who lives there ---------- */

        const ghosts = {
            lumpy: {
                key: 'lumpy', name: 'Snowman', nick: 'Lumpy', look: 'lumpy', note: 'Every shake puts him together in another order.', base: 2, speed: 0.95, habit: ['roll', {look: 'snowball', speed: 7.5}],
                crash(game, g) { g.order = ((g.order || 0) + 1) % 3; }
            },
            glue: {key: 'glue', name: 'Fir', nick: 'Glue', look: 'glue', note: 'Plastic, and stuck to the ground. Nothing shakes it.', base: 1, speed: 0.9, glued: true, habit: ['lob', {look: 'needle', stay: 1.4}, 0.5]}
        };

        /* Lumps of snow come down whole lanes, from the top of what is now the hill. */
        acts.lumps = (game, g, o) => {
            const {maze, pac, globe} = game, side = (globe.down + 1) & 3;
            let hit = false;
            for (let k = -1; k <= 1; k++) {
                let t = pac.t;
                for (let step = 0; step < Math.abs(k) * 3 && t >= 0; step++) t = below(maze, t, k < 0 ? side : reverse(side));
                if (t < 0) continue;
                for (let up = below(maze, t, reverse(globe.down)), n = 0; up >= 0 && n < 9; up = below(maze, up, reverse(globe.down)), n++) t = up;
                hit = attacks.line(game, g, t, globe.down, {...o, tell: o.tell + (k + 1) * 0.3}) || hit;
            }
            return hit;
        };
        acts.pinch = (game, g) => {
            const {maze, pac, globe} = game;
            // Towards the side on which the purse has the most street above it.
            let best = -1, most = 0;
            for (let d = 0; d < 4; d++) {
                if (d === globe.down) continue;
                let n = 0;
                for (let t = below(maze, pac.t, reverse(d)); t >= 0; t = below(maze, t, reverse(d))) n++;
                if (n > most) { most = n; best = d; }
            }
            return best >= 0 && hurry(game, best);
        };
        const bosses = {
            mitten: {
                key: 'mitten', name: 'The Mitten', nick: 'The Mitten', look: 'mitten', boss: true, hp: 6, speed: 0.84, base: 0, restless: true,
                acts: [['lumps', {look: 'frost', reach: 9, tell: 1.1, lag: 0.07, stay: 0.4}, 1], ['pinch', {}, 0.8], ['wave', {look: 'crack', reach: 4, tell: 1.1}]], rest: 4.4,
                note: 'It is the one who shakes. Take a token, then snap at it. It falls over like everybody.',
                think(game, g) { if (!g.run) g.boost = 1 + 0.07 * anger(game); },
                fight: {}
            }
        };
        return {rule, ghosts, bosses, shake, pour, below, WARN, SLIDE};
    })();

    /* ---------- Other People's Shoes ----------
     * While the player is in somebody else's shoes the purse picks up coins by itself, and everybody else still wants it. Whoever is bumped in
     * borrowed shoes goes home. The boss is beaten the same way: walk it into your own purse, and the purse snaps. */

    const shoes = (() => {
        const DIZZY = 2.2, SLIP = 0.55, PACE = 1.16, ALONE = 0.78, TOUCH = 0.75;
        const wants = g => (g.state === 'hunt' || g.state === 'leave') && !g.worn;

        /* Whose shoes: the boss's, or those of the nearest neighbour who is out in the street. */
        function nearest(game) {
            const {maze, pac} = game;
            let best = null, least = 999;
            for (const g of game.ghosts) {
                if (g.state !== 'hunt' || g.away || g.hop) continue;
                if (g.boss) return g;
                const far = maze.dist[pac.t * maze.N + g.t];
                if (far < least) { least = far; best = g; }
            }
            return best;
        }
        function wear(game) {
            const g = nearest(game), {shoes} = game;
            if (!g) return false;
            attacks.clear(game);
            const speed = game.rules.ghostSpeed[Math.min(g.i, 3)] * (g.kind.speed || 1);
            Object.assign(shoes, {i: g.i, on: true, left: shoes.time, age: 0, bumps: 0, slip: 0});
            Object.assign(g, {worn: true, want: g.d, boost: game.rules.pacSpeed * PACE / speed, hold: 0, daze: 0, flee: 0, run: false, turn: false, habit: 99, wind: 99});
            game.emit('swap', {t: g.t, i: g.i});
            lead(game);
            return true;
        }
        function back(game, dizzy) {
            const {shoes} = game, g = game.ghosts[shoes.i];
            shoes.on = false; shoes.since = 0;
            Object.assign(g, {worn: false, boost: 1, stun: 0, daze: dizzy, habit: 6, wind: 2.5, turn: false});
            game.pac.want = game.pac.d;
            game.emit('back', {t: game.pac.t, i: g.i});
        }

        /* The purse by itself: to the nearest coin, away from whoever is close. It is not very good at this. */
        function lead(game) {
            const {maze, pac, pellets, shoes} = game, {field, list} = shoes;
            let count = 0;
            for (let t = 0; t < maze.N; t++) if (pellets[t] === 1) list[count++] = t;
            maze.flood(maze.next, list.subarray(0, count), field);
            let best = 1e9, pick = pac.d;
            for (let d = 0; d < 4; d++) {
                const n = maze.next[pac.t * 4 + d];
                if (n < 0) continue;
                let cost = field[n] + (d === reverse(pac.d) ? 1.5 : 0) + (pellets[n] === 2 ? 6 : 0);
                for (const g of game.ghosts) {
                    if (!wants(g) || g.boss) continue;
                    const far = maze.dist[g.t * maze.N + n];
                    if (far < 4) cost += (4 - far) * 9;
                }
                if (cost < best) { best = cost; pick = d; }
            }
            pac.want = pick;
        }

        /* For the self-playing pilot: walk the boss to the purse, or throw oneself in front of whoever is nearest to it. */
        function guide(game, g) {
            const {maze, pac} = game;
            let to = pac.t, least = 12;
            if (!g.boss) for (const one of game.ghosts) {
                if (!wants(one)) continue;
                const far = maze.dist[one.t * maze.N + pac.t];
                if (far < least) { least = far; to = one.t; }
            }
            let best = 999, pick = g.want;
            for (let d = 0; d < 4; d++) { const n = maze.next[g.t * 4 + d]; if (n >= 0 && maze.dist[n * maze.N + to] < best) { best = maze.dist[n * maze.N + to]; pick = d; } }
            return pick;
        }

        const rule = {
            placed(game) {
                const {N} = game.maze;
                game.shoes = game.shoes || {field: new Uint8Array(N), list: new Int16Array(N), i: 0, left: 0, time: Math.max(5.5, game.rules.fright + 1.5), bumps: 0, age: 0, since: 9, slip: 0};
                Object.assign(game.shoes, {on: false, left: 0, since: 9});
                for (const g of game.ghosts) g.worn = false;
            },
            token(game) {
                if (game.shoes.on) { game.shoes.left = Math.max(game.shoes.left, Math.min(game.shoes.time, game.shoes.left + 2)); return true; } // it found one by itself
                return wear(game);
            },
            steers(game, d) {
                const {shoes, maze} = game;
                if (!shoes.on) return false;
                const g = game.ghosts[shoes.i];
                g.want = d;
                if (g.p > 0 && d === reverse(g.d) && maze.portal[maze.open[g.t * 4 + g.d]] < 0) { g.t = maze.open[g.t * 4 + g.d]; g.d = d; g.p = 1 - g.p; }
                return true;
            },
            walk(game, g) {
                const {maze, shoes} = game, ways = maze.next, at = g.t * 4;
                if (game.pilot) g.want = guide(game, g);
                // The bigger they are, the more they want to go their own way; a boss that got away before has less pull left.
                if (g.boss && shoes.slip <= 0 && anger(game) > 0 && shoes.age > 0.8 && game.rnd() < (0.05 + 0.05 * anger(game)) / (1 + (game.place?.missed || 0))) {
                    const away = [0, 1, 2, 3].filter(d => ways[at + d] >= 0 && d !== g.want);
                    if (away.length) { shoes.slip = SLIP; g.d = away[(game.rnd() * away.length) | 0]; game.emit('tug', {t: g.t, i: g.i}); return true; }
                }
                if (shoes.slip > 0 && ways[at + g.d] >= 0) return true;
                if (ways[at + g.want] >= 0) g.d = g.want;
                return ways[at + g.d] >= 0;
            },
            arrived(game) { if (game.shoes.on) lead(game); },
            stride: game => game.shoes.on ? ALONE : 1,
            tick(game, dt) {
                const {shoes, maze} = game;
                shoes.since += dt;
                if (!shoes.on) return;
                const g = game.ghosts[shoes.i], at = game.position(g);
                shoes.left -= dt; shoes.age += dt; shoes.slip -= dt; g.stun = 0.05; // nobody is caught by themselves
                if (!game.pac.moving && game.pac.p === 0) lead(game);
                for (const one of game.ghosts) {
                    if (one === g || !wants(one)) continue;
                    const there = game.position(one);
                    if (core.gap(maze, at.x, at.y, there.x, there.y) >= TOUCH) continue;
                    shoes.bumps++; game.caught++;
                    const points = 100 * 2 ** Math.min(4, shoes.bumps);
                    Object.assign(one, {state: 'eyes', scared: false, turn: false, run: false, hold: 0, away: false});
                    game.addScore(points); game.emit('ghost', {points, i: one.i, t: one.t});
                }
                if (g.boss && shoes.age > 0.35) {
                    const purse = game.position(game.pac);
                    if (core.gap(maze, at.x, at.y, purse.x, purse.y) < 0.8) { back(game, 0); game.hurtBoss(g); return; }
                }
                if (shoes.left <= 0) back(game, g.boss ? 1 : DIZZY);
            },
            /* The test pilot steers the purse as long as somebody is in it. */
            autoplay: plain => game => game.shoes.on ? game.pac.want : plain(game)
        };

        /* ---------- Who lives there. sees: what coins look like to them; the skin draws it for everybody ---------- */

        const ghosts = {
            shuffle: {
                key: 'shuffle', name: 'Slippers', nick: 'Shuffle', look: 'shuffle', note: 'Slippers with nobody in them. Three steps, and a rest.', base: 0, speed: 1.12, habit: ['trail', {look: 'steps', stay: 2, length: 4}, 0],
                step(game, g) { if (g.state === 'hunt' && !g.scared && !g.worn && ++g.clock >= 3) { g.clock = 0; g.hold = 0.4; } }
            },
            puddles: {key: 'puddles', name: 'Rubber boots', nick: 'Puddles', look: 'puddles', note: 'Somebody forgot them in the rain. They have not forgotten.', base: 1, speed: 0.95, habit: ['puddle', {look: 'tide', stay: 5}, 0.4]}
        };

        const bosses = {
            leftone: {
                key: 'leftone', name: 'The Left One', nick: 'The Left One', look: 'leftone', boss: true, hp: 6, speed: 0.84, base: 0, restless: true,
                acts: [['line', {look: 'lace', reach: 8, tell: 1, stay: 0.45, lag: 0.04}], ['leap', {tell: 1.3, lead: 6}], ['both', {look: 'tin', speed: 7.5}]], rest: 4.4,
                note: 'Take a token: you are in it now. Walk it into your own purse.',
                think(game, g) { if (!g.worn) g.boost = 1 + 0.06 * anger(game); },
                fight: {}
            }
        };
        return {rule, ghosts, bosses, wear};
    })();

    /* ---------- The Fun House ----------
     * A short frame makes the purse one size smaller, a tall frame one size larger. Tiny: mouse holes are open to it and to nobody else, and
     * nobody sees it from far away. Huge: it fills the street, slowly, and whoever runs into it falls over. The size wears off after a
     * while, but never inside a hole. In a plan m is a mouse hole, s a short frame and t a tall one. */

    const fun = (() => {
        const TINY = 9, HUGE = 6.5, REST = {s: 3, t: 11}, NEAR = 6, KNOCK = 3.2, LINGER = 4.5;

        /* Adds what the plan's letters mean: holes with a coin each, frames, and the ways that only a tiny purse has. */
        function prepare(maze) {
            if (maze.hole) return maze;
            const {N, W, open} = maze, hole = new Uint8Array(N), frame = new Uint8Array(N);
            for (let t = 0; t < N; t++) {
                const c = maze.rows[(t / W) | 0][t % W];
                if (c === 'm') { hole[t] = 1; maze.pellets[t] = 1; maze.total++; }
                if (c === 's' || c === 't') frame[t] = c === 's' ? 1 : 2;
            }
            const next = open.map((n, i) => n >= 0 && hole[n] && !hole[i >> 2] ? -1 : n), far = graph => {
                const dist = new Uint8Array(N * N).fill(255);
                for (let t = 0; t < N; t++) if (maze.floor[t]) maze.flood(graph, [t], dist.subarray(t * N, (t + 1) * N));
                return dist;
            };
            const small = {...maze, hole, frame, next: open, dist: maze.dist};
            small.variants = [small];
            const reach = far(next);
            // Nobody is ever asked how far it is to the middle of a hole: to the others, its nearest way out is as good.
            return Object.assign(maze, {hole, frame, next, dist: reach, small});
        }

        function resize(game, by, t) {
            const {fun} = game, size = Math.max(-1, Math.min(1, fun.size + by));
            if (size === fun.size) return;
            fun.was = fun.size; fun.size = size; fun.since = 0; fun.left = size < 0 ? TINY : size > 0 ? HUGE : 0;
            game.ways = size < 0 ? game.maze.small.next : null;
            game.emit('resize', {t, size, kind: by > 0 ? 'up' : 'down'});
        }
        const inside = game => { const {maze, pac} = game; return maze.hole[pac.t] || pac.p > 0 && maze.hole[maze.open[pac.t * 4 + pac.d]]; };

        /* A broom comes through the hole after whoever stays in it. */
        function sweep(game) {
            const {maze, pac} = game;
            for (let d = 0; d < 4; d++) {
                let end = pac.t, n = maze.open[end * 4 + d];
                if (n < 0) continue;
                while (n >= 0 && maze.hole[n]) { end = n; n = maze.open[end * 4 + d]; }
                if (maze.hole[end]) return attacks.line(game, game.ghosts[0], end, reverse(d), {look: 'broom', reach: 6, tell: 1.4, stay: 0.4, lag: 0.05});
            }
            return false;
        }

        const rule = {
            placed(game) {
                const before = game.maze.total;
                prepare(game.maze);
                if (game.maze.total !== before) { game.pellets = game.maze.pellets.slice(); game.left = game.maze.total; } // the first game on this plan
                Object.assign(game.fun = game.fun || {closed: new Float32Array(game.maze.N)}, {size: 0, was: 0, left: 0, since: 9, inside: 0});
                game.fun.closed.fill(0); game.ways = null;
            },
            tick(game, dt) {
                const {fun, maze} = game;
                fun.since += dt;
                for (let t = 0; t < maze.N; t++) if (fun.closed[t] > 0) fun.closed[t] -= dt;
                const within = inside(game);
                if (fun.size && (fun.left -= dt) <= 0 && !within) resize(game, -fun.size, game.pac.t);
                if (!within) fun.inside = 0;
                else if ((fun.inside += dt) > LINGER) { fun.inside = 0; sweep(game); }
            },
            arrived(game) {
                const {fun, maze, pac} = game, frame = maze.frame[pac.t];
                if (!frame || fun.closed[pac.t] > 0) return;
                if (fun.size === (frame === 1 ? -1 : 1)) return;
                resize(game, frame === 1 ? -1 : 1, pac.t);
                fun.closed[pac.t] = REST[frame === 1 ? 's' : 't'];
            },
            stride: game => [1.1, 1, 0.86][game.fun.size + 1],
            /* Tiny, and more than a few steps away: they go to where they saw it last. */
            seen(game, g) {
                const {maze, pac, fun} = game;
                if (fun.size < 0 && maze.dist[g.t * maze.N + pac.t] > NEAR) return g.last >= 0 ? g.last : maze.corners[g.i & 3];
                return (g.last = maze.hole[pac.t] ? g.last >= 0 ? g.last : maze.exit : pac.t);
            },
            bump(game, g) {
                const {fun} = game;
                if (fun.size < 0 && g.kind.stilts) { if (game.time - (g.under || -9) > 1) { g.under = game.time; game.addScore(100); game.emit('under', {t: g.t, i: g.i, points: 100}); } return true; }
                if (fun.size < 1) return false;
                game.daze(g, g.boss ? 4 : KNOCK); g.d = reverse(g.d); if (g.p > 0) { g.t = game.maze.open[g.t * 4 + reverse(g.d)]; g.p = 1 - g.p; }
                fun.left -= 1; game.addScore(100); game.emit('flat', {t: g.t, i: g.i, points: 100});
                return true;
            },
            goals: game => game.boss ? null : [],
            /* The test pilot does the street first; then it goes through a short frame and into the holes. */
            autoplay() {
                const brains = new Map(), brain = maze => brains.get(maze) || brains.set(maze, core.createPilot(maze, {goals: true})).get(maze);
                return game => {
                    const {maze, fun, pellets} = game, tiny = fun.size < 0, map = tiny ? maze.small : maze, list = [];
                    if (game.boss) {
                        const blue = game.ghosts.filter(g => g.boss && g.scared).map(g => g.t);
                        if (blue.length) list.push(...blue); else for (let t = 0; t < maze.N; t++) if (pellets[t] === 2) list.push(t);
                    } else {
                        for (let t = 0; t < maze.N; t++) if (pellets[t] && !!maze.hole[t] === (tiny || inside(game))) list.push(t);
                        if (!list.length && !tiny) for (let t = 0; t < maze.N; t++) if (maze.frame[t] === 1) list.push(t);
                        if (!list.length) for (let t = 0; t < maze.N; t++) if (pellets[t]) list.push(t);
                    }
                    const view = Object.create(game, {maze: {value: map}, stage: {value: {...game.stage, goals: () => list}}});
                    return brain(map)(view);
                };
            }
        };

        /* ---------- Who lives there ---------- */

        const ghosts = {
            stilts: {key: 'stilts', name: 'Stilts', nick: 'Longshanks', look: 'stilts', note: 'Too tall to bend down. A tiny purse runs between his legs.', base: 0, speed: 1.02, stilts: true, habit: ['line', {look: 'tape', tell: 1.1, reach: 6}]},
            jack: {key: 'jack', name: 'Jack', nick: 'Surprise', look: 'jack', note: 'A box. Its shadow is somewhere else.', base: 1, speed: 0.86, habit: ['leap', {tell: 1.4, lead: 6}, 0]}
        };

        /* He goes into one frame and comes out of another, the one in front of the purse. */
        acts.frame = (game, g, o) => {
            const {maze, pac} = game;
            let best = -1, least = 99;
            for (let t = 0; t < maze.N; t++) {
                if (!maze.frame[t]) continue;
                const far = maze.dist[pac.t * maze.N + t];
                if (far > 3 && far < least && t !== g.t) { least = far; best = t; }
            }
            return best >= 0 && least < 11 && attacks.leap(game, g, best, o);
        };
        const bosses = {
            thistall: {
                key: 'thistall', name: 'This Tall', nick: 'This Tall', look: 'thistall', boss: true, hp: 5, speed: 0.8, base: 0, restless: true,
                acts: [['line', {look: 'tape', reach: 9, tell: 1, stay: 0.4, lag: 0.04}], ['rain', {look: 'pie', stay: 0.6}, 0.8], ['frame', {tell: 1.3}, 0]], rest: 4.4,
                note: 'You must be this tall. Take a token, then snap at him: every bite makes him shorter.',
                think(game, g) { g.boost = 1 + 0.09 * anger(game); },
                fight: {}
            }
        };
        return {rule, ghosts, bosses, prepare, resize, inside};
    })();

    const LAYOUTS = {
        snowglobe: {
            wide: [
                '###########################',
                '######....o################',
                '###....#.#.##########...###',
                '###.#.##.#.....######.#.###',
                '###.#.##.#.###.##..o..#...#',
                '###.#.##.#.###.##.###.###.#',
                '#...S.......##............#',
                '#.#########.##.#####.##.###',
                '#.#########.##.#HHH#.##.###',
                '#........##.##.##-##.##...#',
                '###.##.#.##.##.     .##.#.#',
                '###o##.#.##.##.###.####...#',
                '###.##.#...F##.....####.###',
                '###....#.##.##.#####....###',
                '######...##...o......######',
                '###########################'
            ],
            tall: [
                '#################',
                '######...########',
                '######.#.########',
                '######.#.####...#',
                '######.#.####.#.#',
                '###.......o..F#.#',
                '###.###.#####.#.#',
                '#...###.#HHH#.#.#',
                '#.#o....##-##.#.#',
                '#.#.###.     .#.#',
                '#.#.....##.####.#',
                '#.#####.##.##...#',
                '#...###.##.##.###',
                '###.S...##.##.###',
                '###.###.#..##.###',
                '#...###.#.###o###',
                '#o#####.#.###.###',
                '#.......#.##..###',
                '####.##.#.##.####',
                '####....#....####',
                '#################'
            ]
        },
        donotshake: {
            wide: [
                '###########################',
                '######.S...#.........######',
                '###....###.#.##.####.######',
                '###.#.####o..##.####.######',
                '###.#.######.##......######',
                '###o.......#.##.####.######',
                '###.##.###.#.........######',
                '#..........#.##o####......#',
                '#.##.#####.#.##.####.####.#',
                '#.##.#HHH#................#',
                '#.##.##-##.##.##.#.####.#.#',
                '#o...     .##.##.#.####Fo.#',
                '###.#.####.......#.####.###',
                '###...############.#....###',
                '##################...######',
                '###########################'
            ],
            tall: [
                '#################',
                '######.......####',
                '######.#####o####',
                '#...S.....##.####',
                '#.#.##.##.##.####',
                '#o#.##.##.....###',
                '#.#.##.##.###.###',
                '#.#...F...###.###',
                '#.#.#####.....###',
                '#.#.#############',
                '#...o.....###...#',
                '###.#####.###o#.#',
                '###.#HHH#.###.#.#',
                '###.##-##.###.#.#',
                '###.     .###.#.#',
                '###.#####.....#.#',
                '###.#####.#####.#',
                '###.o.....##....#',
                '#######.#.##.####',
                '#######......####',
                '#################'
            ]
        },
        smallhands: {
            wide: [
                '###########################',
                '######.....#####...########',
                '######.###.#####.#.#....###',
                '######.###.#####.#.#.##.###',
                '######...#..........o.#...#',
                '########.####.#####.#.###.#',
                '###......S.......##.#.###.#',
                '###o##.###.#####.##.#.###.#',
                '###F.....#...o...##.#.###.#',
                '###.####.#.#####..........#',
                '###.####.#.#HHH#.#.##.#.###',
                '###.####.#.##-##.#.##.#.###',
                '###.##.....     .#.##.#.###',
                '###....###.#####.#.##...###',
                '######o...........o########',
                '###########################'
            ],
            tall: [
                '#################',
                '####o........####',
                '####.###.###.####',
                '#....###..S.....#',
                '#.#.####.##.###.#',
                '#.#.####.##.###.#',
                '#.#.####.##.###.#',
                '#....F.....o....#',
                '#####.#####.#.###',
                '#####.#HHH#.#.###',
                '#####o##-##.#.###',
                '#.....     .#...#',
                '#.####.#.#.####.#',
                '#.#......#.####.#',
                '#.#.####.#....o.#',
                '#.#.####.#.######',
                '#o#.####.#.######',
                '#..........######',
                '#################',
                '#################',
                '#################'
            ]
        },
        sizeseven: {
            wide: [
                '###########################',
                '#...#####....o#........####',
                '#.#.#####.###.#.###.##.####',
                '#.#....F......#...........#',
                '#o#.###.#.###.#.###.##.##.#',
                '#.#.###.#.###.#.###.##.##.#',
                '#...###.#.###.#.###.##.##.#',
                '###...........#.###.##.##.#',
                '###.#####.###....##.##....#',
                '#...#HHH#.###.##.##.#####.#',
                '#.#.##-##...o.##.##.#...o.#',
                '#.#.     .######.##.#.#.#.#',
                '__#.#####.....##.##...#.#__',
                '#.#.#########.##.####.#.#.#',
                '#...#########..S......#...#',
                '###########################'
            ],
            tall: [
                '#################',
                '#..........o....#',
                '#.####.###.##.#.#',
                '#...............#',
                '#####.#####.#.#.#',
                '#####.#HHH#.#.#.#',
                '#####.##-##.#.#.#',
                '#.....     ...#.#',
                '#o##.##.#####.#.#',
                '#.##.##.#####..S#',
                '#.##F.....o##.###',
                '#.##.##.##.##.###',
                '#.##.##.##.##.###',
                '#.##.##.##.##.###',
                '#.##.##.##.##.###',
                '#.#...........###',
                '#.#.#.#.###.#####',
                '__#.#.#.###.o..__',
                '#.#.#.#.#######.#',
                '#...#...........#',
                '#################'
            ]
        },
        amile: {
            wide: [
                '###########################',
                '#....o.........########...#',
                '#.####.#####.#.###A####.#.#',
                '#.......F....#...o......#.#',
                '#.####.#.######.#######.#.#',
                '#......#.##.....#######.#.#',
                '########....###.#.......#.#',
                '########.####...#.#####.#.#',
                '######A#.####.###.#HHH#.#.#',
                '#...........#.###.##-##...#',
                '#.###.#.###.......     .#o#',
                '#o###.#.###.##.##.#####.#.#',
                '#.........S.##.##.#.....#.#',
                '###########.##.##.#.###.#.#',
                '###########..o.##.........#',
                '###########################'
            ],
            tall: [
                '#################',
                '###.............#',
                '###.##.##.#####.#',
                '###.##....#####.#',
                '###.##.##F......#',
                '###.##.##.#####.#',
                '###.##.##o......#',
                '#.........#####.#',
                '#o#.#####.##A##.#',
                '#.#.#HHH#.......#',
                '#.#.##-##.#######',
                '#...     .......#',
                '######.##.#.###o#',
                '######.##o#.....#',
                '##A###.##.#.###.#',
                '#...........S...#',
                '#.##.#.#.#.##.###',
                '#.##.#.#.#.##.###',
                '#.##o#.#.#.##.###',
                '#......#......###',
                '#################'
            ]
        },
        theleftone: {
            wide: [
                '###########################',
                '#....S####..........#.....#',
                '#.###.####.###.####.#.###.#',
                '#...#..o.......####.#.###.#',
                '###.####.#####.####.#.###.#',
                '###.####.#####.#.....F..#.#',
                '###.####.#.......#.#.##.#.#',
                '###o.......#####.#.#.##.#.#',
                '###.##.###.#HHH#.#.#.##o#.#',
                '###.##.###.##-##.#.#......#',
                '###........     .#.##.#####',
                '#####.##.#######.#.##.#####',
                '__....##.#......o#.##....__',
                '#.###.##.#.#######.######.#',
                '#...o......#######........#',
                '###########################'
            ],
            tall: [
                '#################',
                '#........##.....#',
                '#.##.###.##.###.#',
                '#.##.###.##..##.#',
                '#o##.###.###o##.#',
                '__...........##__',
                '####.#.#.######.#',
                '####.#.#.######.#',
                '####.#o#......S.#',
                '#....#.##########',
                '#.####.##########',
                '#........F......#',
                '###.#####.#####.#',
                '#...#...#.#HHH#o#',
                '#.#.#.#.#.##-##.#',
                '#.#.#.#.#.     .#',
                '#.#.#.#.#.#######',
                '#.#...#.........#',
                '#.#######.#####.#',
                '#...o...........#',
                '#################'
            ]
        },
        mindyourhead: {
            wide: [
                '###########################',
                '#...#########...#.........#',
                '#.#.#########.#.#.#####.#.#',
                '#.#.#####.....#.#..o....#.#',
                '#.#.....#.###.#.#.#####t#.#',
                '#.###m#.#.mmm.#.#.#HHH#.#.#',
                '#.###m#.#.###.#.#.##-##.#.#',
                '#.........##o.....     ...#',
                '##m###.#.###.#.###.##.#.###',
                '##m###.#s###.#.###.##.#.###',
                '#o.....#.....#.###.##.#.###',
                '#.#.##.#.###.....#...F....#',
                '#.#.mm...###.###.#s###.##.#',
                '#.#.##t#####.###.#.###.##.#',
                '#......#####....S..###o...#',
                '###########################'
            ],
            tall: [
                '#################',
                '###..S.......####',
                '###.##.##.##.####',
                '###.##.mm.##.####',
                '###.##.##.##.####',
                '###o......s.....#',
                '###.#####.#m#.#.#',
                '#..F......#m#.#.#',
                '#.#.#####o......#',
                '#.#t#HHH#.###.#.#',
                '#.#.##-##.###s#.#',
                '#...     .......#',
                '#.####.###.##.#.#',
                '#..........mm.#.#',
                '#.########.##.#o#',
                '#.mmmm..........#',
                '#.####.###.##.###',
                '#.....o.t..##.###',
                '###.###.##.##.###',
                '###...........###',
                '#################'
            ]
        },
        mindthegap: {
            wide: [
                '###########################',
                '#####..o.####.........S...#',
                '#####.##.mmmm.#####.#####.#',
                '#####.##.####.#..o..mm..t.#',
                '#..........##.#s#.#.##.####',
                '#.##.#####....#.#.#.##.####',
                '#.##.#HHH#.##.#.#.#.##.####',
                '#....##-##......#.....F.###',
                '#s##.     .##.#####m###.###',
                '#.##.#####.##.#####m###...#',
                '#o...##....o............#.#',
                '###.###.##.##s#.#.###.#t#.#',
                '###.....mm.##.#.#.mmm.#.#.#',
                '#######.##.##.#.#.###.#.#.#',
                '#######.......#....o......#',
                '###########################'
            ],
            tall: [
                '#################',
                '#.....o###....###',
                '#.####.###.##.###',
                '#.####.mmm.##.###',
                '#......###.mm.###',
                '#t##m#.###.##.###',
                '#.##m#.....S....#',
                '#.##m##.#.#####.#',
                '#..o....#.......#',
                '#.#m###.#m#####o#',
                '#.#m###.#m#####.#',
                '#.#.......s.....#',
                '#.#s#####.#####.#',
                '#......F..#HHH#.#',
                '#######.#.##-##s#',
                '#....o..#.     .#',
                '#t###.#.#.#.#####',
                '#.....#.#.#.....#',
                '#.#####.#.#####.#',
                '#.......o.......#',
                '#################'
            ]
        },
        thistall: {
            wide: [
                '###########################',
                '######.....##.............#',
                '######.###.mm.##.#.###.##t#',
                '#....#.###.##.##.#.###.##.#',
                '#.##.#.....o.....#.###o##.#',
                '#.mm.###.#t#####..........#',
                '#.##.....#.....s.##m##.####',
                '#....###.#.#####.##m##.####',
                '#.##.....#.#HHH#.......####',
                '#....###.#.##-##.####.#####',
                '####o...F..     .####.#####',
                '####.#####.#####.......S..#',
                '####.t.....s.....###o#.##.#',
                '##########.#####.mmm.#.##.#',
                '##########..o....###......#',
                '###########################'
            ],
            tall: [
                '#################',
                '#####.....oFt...#',
                '#####.#####.#m#.#',
                '#####.......#m#.#',
                '#..o..#####.#m#.#',
                '#t#m#.#HHH#.....#',
                '#.#m#.##-##t#####',
                '#.....     .....#',
                '#.###.#.###.#m#.#',
                '#.....#.###.#m#o#',
                '#######.mmm.....#',
                '#.....#.###.#.#.#',
                '#.###.......#.#.#',
                '#.###.##.####s#.#',
                '#o###.##.##.....#',
                '#.###..so...#####',
                '#..S..#####.....#',
                '#.###.......###.#',
                '#.###.#####.###.#',
                '#.....#####.....#',
                '#################'
            ]
        }
    };

    /* ---------- The list ---------- */

    const level = (id, name, layout, cast, theme, items, hard, hooks, say) => ({id, name, layout, cast, theme, items, hard, hooks, say});
    const {lumpy, glue} = globe.ghosts, {shuffle, puddles} = shoes.ghosts, {stilts, jack} = fun.ghosts;
    const worlds = [
        {name: 'The Snow Globe', art: 'globe', rule: 'globe', hint: 'Somebody shakes it. You have boots. The others do not.', fruit: 'marble', stages: [
            level('m4a-1', 'Wish You Were Here', 'snowglobe', [chaser, lumpy, shy, glue], ['#2f6f8f', '#f2d6c4'], ['shield', 'magnet'], 0.5, globe.rule(8), 'It is snowing again. I did not shake it.'),
            level('m4a-2', 'Do Not Shake', 'donotshake', [chaser, lumpy, ambusher, glue, shy], ['#2a5a78', '#ff9a86'], ['shield', 'double'], 0.6, globe.rule(6.6), 'Somebody put you on a shelf. It looked like home.'),
            level('m4a-3', 'Small Hands', 'smallhands', [globe.bosses.mitten, lumpy, glue], ['#a63a3c', '#dff1ff'], null, 0.62, globe.rule(7.4), 'The hand has let go. Who is holding us?')
        ]},
        {name: 'Other People\u2019s Shoes', art: 'shoes', rule: 'shoes', hint: 'A token puts you in their shoes. Your purse walks alone. Look after it.', fruit: 'button', stages: [
            level('m4b-1', 'Size Seven', 'sizeseven', [chaser, shuffle, shy, ambusher], ['#8a3f34', '#f0c25a'], ['shield', 'magnet'], 0.5, shoes.rule, 'They fit. They always fitted. Leave them on.'),
            level('m4b-2', 'A Mile', 'amile', [chaser, shuffle, puddles, flanker, shy], ['#46603a', '#ffb98a'], ['shield', 'freeze', 'double'], 0.6, shoes.rule, 'I walked home as you. Nobody noticed.'),
            level('m4b-3', 'The Left One', 'theleftone', [shoes.bosses.leftone, shuffle, puddles], ['#6b2a3c', '#ffd98a'], null, 0.62, shoes.rule, 'It wanted the right one. Are you the right one?')
        ]},
        {name: 'The Fun House', art: 'fun', rule: 'fun', hint: 'Short frames make you tiny, tall frames huge. Mouse holes are for the tiny.', fruit: 'ticket', stages: [
            level('m4c-1', 'Mind Your Head', 'mindyourhead', [chaser, stilts, shy, jack], ['#a02c52', '#ffe2b0'], ['shield', 'magnet'], 0.5, fun.rule, 'You were bigger yesterday. I measured.'),
            level('m4c-2', 'Mind the Gap', 'mindthegap', [chaser, stilts, jack, flanker, shy], ['#1f7f7a', '#ffc6d2'], ['shield', 'freeze', 'double'], 0.6, fun.rule, 'The one in the mirror waved. I did not.'),
            level('m4c-3', 'You Must Be This Tall', 'thistall', [fun.bosses.thistall, stilts, jack], ['#c0502a', '#c8f0e4'], null, 0.62, fun.rule, 'You are tall enough now. Come in. Come further in.')
        ]}
    ];
    return {worlds, layouts: LAYOUTS, acts, globe, shoes, fun};
});

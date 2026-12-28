/*
 * Pack m2: After Hours, The Greenhouse, and Upstairs, Downstairs. Pure rules and street plans; js/maze-m2-view.js draws them.
 * maze-dreams.js explains the hooks, maze-attacks.js the attacks, maze-packs.js what a pack is.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports;
    const made = make(node ? require('./pacman-core.js') : root.PacmanCore, node ? require('./maze-attacks.js') : root.MazeAttacks, (node ? require('./maze-minis.js') : root.MazeMinis).tools);
    if (node) module.exports = made; else root.MazePacks.add('m2', made);
})(typeof self !== 'undefined' ? self : this, function (core, attacks, tools) {
    'use strict';
    const {far, who, spots, knock, mini, farthest} = tools;
    /* The next step to a tile, for somebody who has something else to do than hunt. False where there is no way. */
    function toward(game, g, to) {
        const {next, dist, N} = game.maze; let best = dist[g.t * N + to]; if (best === 255 || !best) return false;
        for (let d = 0; d < 4; d++) { const n = next[g.t * 4 + d]; if (n >= 0 && dist[n * N + to] < best) { best = dist[n * N + to]; g.d = d; } }
        return true;
    }
    /* How far a boss has come to its end: 0 to 2. */
    const anger = game => 2 * (game.boss.max - game.boss.hp) / (game.boss.max - 1);

    /* ========== After Hours ==========
     * A museum at night. The exhibits move only while you are not facing them; the glass between you does not count. */
    const museum = (() => {
        const {DX, DY} = core, REACH = 9;

        /* The torch: a cone in front of the purse. at is a place in tiles. */
        function lit(pac, d, at) {
            const x = at.x - pac.x, y = at.y - pac.y, ahead = x * DX[d] + y * DY[d], aside = Math.abs(x * DY[d] + y * DX[d]);
            return ahead > 0.2 && ahead <= REACH && aside <= 0.6 + ahead * 0.75;
        }
        const faces = (game, g) => lit(game.position(game.pac), game.pac.d, game.position(g));

        /* An exhibit holds still while it is looked at, each time in another pose. During an alarm nobody pretends any more. */
        function still(game, g) {
            const seen = !(game.alarm > 0) && faces(game, g);
            if (seen && !g.watching) { g.pose = ((g.pose || 0) + 1) % 3; game.emit('still', {i: g.i, t: g.t}); }
            g.watching = seen;
            if (seen) g.hold = Math.max(g.hold, 0.02);
            return seen;
        }

        const museum = {
            placed(game) { game.alarm = 0; game.spot = null; for (const g of game.ghosts) { g.watching = false; g.stared = 0; } },
            tick(game, dt) {
                if (game.alarm > 0) game.alarm = Math.max(0, game.alarm - dt);
                for (const g of game.ghosts) if (g.scared || g.state !== 'hunt') g.watching = false;
                if (game.spot) search(game, dt);
            }
        };

        /* The night watch's lamp from the ceiling: it follows you for a while, slower than you run. In its light the alarm goes off. */
        const LAMP = 1.7;
        function search(game, dt) {
            const {spot} = game, at = game.position(game.pac);
            spot.age += dt;
            if (spot.age > spot.end) { game.spot = null; return; }
            if (spot.age < spot.tell) return;
            const x = at.x - spot.x, y = at.y - spot.y, far = Math.hypot(x, y), step = Math.min(far, spot.speed * dt);
            if (far > 0.01) { spot.x += x / far * step; spot.y += y / far * step; }
            if (far > LAMP || game.fright > 0) return;
            game.alarm = 2.6; game.spot = null; game.emit('alarm', {t: game.pac.t});
        }

        const exhibit = (key, more) => ({key, exhibit: true, ...more, think(game, g, dt) { more.think?.(game, g, dt); still(game, g); }});
        const ghosts = {
            bust: exhibit('bust', {habit: ['line', {look: 'gaze', tell: 1.2, reach: 6}], name: 'Bust', nick: 'Sir Somebody', look: 'bust', base: 0, speed: 1.04, note: 'Marble. Holds still while you face him. Has never been introduced.'}),
            vase: exhibit('vase', {habit: ['lob', {look: 'shard', stay: 1.4}, 0.5], name: 'Vase', nick: 'Please Do Not', look: 'vase', base: 1, speed: 1.02, note: 'Goes where you will be, whenever you are not looking.'}),
            bones: exhibit('bones', {habit: ['roll', {look: 'bone', speed: 8}], name: 'Skeleton', nick: 'Some Assembly', look: 'bones', base: 2, speed: 1.12, note: 'The quickest thing here, and sixty-five million years late.'}),
            armor: exhibit('armor', {habit: ['line', {look: 'halberd', tell: 1, reach: 5}], name: 'Armor', nick: 'Nobody Inside', look: 'armor', base: 3, speed: 1, note: 'There is nobody inside. Do look away and see.'}),
            /* The other way round: the only one that needs to be looked at. */
            camera: {
                key: 'camera', name: 'Camera', nick: 'Camera Three', look: 'camera', habit: ['wave', {look: 'flash', reach: 3, tell: 1.2}], base: 0, speed: 1.08, restless: true, note: 'Moves only while you are looking at it.',
                think(game, g) {
                    const seen = game.alarm > 0 || faces(game, g);
                    if (seen && !g.awake) game.emit('whirr', {i: g.i, t: g.t});
                    g.awake = seen;
                    if (!seen) g.hold = Math.max(g.hold, 0.02);
                }
            }
        };

        /* ---------- What they do besides walking ---------- */

        /* The end of a straight corridor through a tile. */
        function wall(maze, from, d) {
            let t = from;
            for (let k = 0; k < 16; k++) { const n = maze.next[t * 4 + d]; if (n < 0 || maze.portal[n] >= 0) break; t = n; }
            return t;
        }
        const acts = {
            /* Alarm beams: the corridor you are in and the next crossing ahead of it, one after the other. */
            beams(game, g, o) {
                const {maze, pac} = game, d = pac.d, far = attacks.ahead(game, 5), across = (d + 1) & 3;
                const one = wall(maze, far, across), two = wall(maze, pac.t, d);
                const hit = attacks.line(game, g, one, core.reverse(across), {...o, reach: 14, lag: 0});
                return attacks.line(game, g, two, core.reverse(d), {...o, reach: 14, lag: 0, tell: o.tell + 0.9}) || hit;
            },
            /* The lamp starts at the far side of the room. */
            lamp(game, g, o) {
                if (game.spot || game.alarm > 0) return false;
                const {maze} = game, at = game.position(game.pac);
                game.spot = {x: at.x < maze.W / 2 ? maze.W - 4 : 3, y: at.y < maze.H / 2 ? maze.H - 4 : 3, age: 0, speed: o.speed, tell: o.tell, end: o.tell + o.seconds, r: LAMP};
                game.emit('lamp-on', {i: g.i, t: g.t});
                return true;
            }
        };

        /* ---------- The Founder: his own monument ---------- */

        const PATIENCE = 2.6; // seconds of staring before he moves all the same
        const bosses = {
            founder: {
                key: 'founder', name: 'The Founder', nick: 'The Founder', look: 'founder', boss: true, hp: 6, speed: 1.08, base: 0, restless: true,
                acts: [['beams', {look: 'laser', stay: 0.7, tell: 1.1}, 0.4], ['lamp', {speed: 4.6, tell: 0.9, seconds: 6}, 0.5], ['roll', {look: 'cannonball', speed: 7.5, tell: 0.8}]], rest: 3.8,
                note: 'Take a token, then snap him. He cannot pass an empty plinth while you look at him.',
                think(game, g, dt) {
                    g.boost = 1 + 0.06 * anger(game);
                    const mark = game.marks.find(m => m.t === g.t && !m.on);
                    if (!still(game, g)) { g.stared = Math.max(0, g.stared - dt * 1.5); return; }
                    if (mark && g.stun <= 0) { // he takes a pose, and stays in it
                        mark.on = true; mark.left = 14; g.hold = 0; g.stared = 0;
                        game.emit('plinth', {t: g.t, i: g.i}); game.daze(g, 5);
                        return;
                    }
                    if ((g.stared += dt) > PATIENCE) { g.hold = 0; g.watching = false; if (g.stared > PATIENCE + 1.6) g.stared = 0; }
                },
                bitten(game, g) { g.stared = 0; },
                fight: {marks: plinths}
            }
        };
        /* Four crossings, far apart, where nothing else stands. */
        function plinths(maze) {
            const found = [], chosen = [], gap = (a, b) => Math.abs(a % maze.W - b % maze.W) + Math.abs(((a / maze.W) | 0) - ((b / maze.W) | 0));
            for (let t = 0; t < maze.N; t++) {
                if (!maze.floor[t] || maze.portal[t] >= 0 || maze.tunnel[t] || maze.pellets[t] === 2 || t === maze.start || gap(t, maze.exit) < 4) continue;
                if ([0, 1, 2, 3].filter(d => maze.next[t * 4 + d] >= 0).length > 2) found.push(t);
            }
            while (chosen.length < 4 && found.length) {
                const near = t => Math.min(99, ...chosen.map(c => gap(c, t)));
                found.sort((a, b) => near(b) - near(a) || a - b);
                chosen.push(found.shift());
            }
            return chosen.map(t => ({t, plinth: true}));
        }

        /* ---------- Mini bosses. What an entry is: js/maze-minis.js ---------- */

        const minis = {
            /* Has something to say about every number. Press one, and it has to come and say it. */
            guide: {
                hp: 3,
                kind: mini({
                    key: 'guide', name: 'Audio Guide', nick: 'Audio Guide', speed: 0.97,
                    step(game, g) {
                        const {den} = game, mark = den.call; if (!mark || g.t !== mark.t || g.stun > 0) return;
                        den.call = null; g.worn = false;
                        if (!mark.shut) { mark.shut = true; g.hold = 1.5; g.stun = 1.5; game.emit('recites', {t: g.t}); return; }
                        for (const one of game.marks) one.shut = false; // it has lost its place
                        g.boost += 0.03; knock(game, g, 2); game.emit('stutters', {t: g.t});
                    }
                }),
                stage: {
                    marks: spots(5), placed(game) { game.den = {call: null}; },
                    onMark(game, mark) { const g = who(game); if (game.den.call || mark.on || g.stun > 0) return; mark.on = true; mark.left = 4; game.den.call = mark; g.worn = true; game.emit('dialed', {t: mark.t}); },
                    walk: (game, g) => toward(game, g, game.den.call.t),
                    goals(game) { const told = game.marks.filter(m => m.shut), free = game.den.call ? [] : told.length ? told : game.marks; return free.length ? free.map(m => m.t) : [farthest(game, who(game).t)]; }
                }
            },
            /* Wrapped up well, and it shows. The loose end is behind him. */
            uncle: {
                hp: 3,
                kind: mini({
                    key: 'uncle', name: 'Great-Uncle', nick: 'Great-Uncle', speed: 0.94,
                    step(game, g) { const {tail} = game.den; if (g.stun > 0) return; tail.push(g.t); if (tail.length > 10) tail.shift(); }
                }),
                stage: {
                    placed(game) { game.den = {tail: []}; const lost = game.mini.max - game.mini.hp; if (lost) who(game).form = `uncle${lost}`; },
                    arrived(game) {
                        const {tail} = game.den, g = who(game), end = tail.indexOf(game.pac.t); if (end < 0 || end > 1 || tail.length < 8 || g.stun > 0) return;
                        tail.length = 0; g.boost += 0.05; knock(game, g, 1.9); g.form = `uncle${game.mini.max - game.mini.hp}`; game.emit('unwound', {t: game.pac.t});
                    },
                    goals(game) { const {tail} = game.den; return tail.length < 8 ? [farthest(game, who(game).t)] : [tail[0], tail[1]]; }
                }
            },
            /* Cannot leave dust alone. Whoever runs straight ahead for long raises some. */
            duster: {
                hp: 3,
                kind: mini({
                    key: 'duster', name: 'Feather Duster', nick: 'Feather Duster', speed: 1,
                    step(game, g) {
                        const {den} = game, k = den.dust.indexOf(g.t); if (k < 0 || g.stun > 0) return;
                        den.dust.splice(k, 1); g.hold = 0.5; game.emit('dusted', {t: g.t}); if (++den.nose < 4) return;
                        den.nose = 0; den.dust.length = 0; g.worn = false; g.boost += 0.04; knock(game, g, 2); game.emit('sneeze', {t: g.t});
                    }
                }),
                stage: {
                    placed(game) { game.den = {dust: [], nose: 0, straight: 0, d: -1}; },
                    arrived(game) {
                        const {den, pac, maze} = game; den.straight = pac.d === den.d ? den.straight + 1 : 0; den.d = pac.d; if (den.straight < 5) return;
                        den.straight = 1; const t = maze.next[pac.t * 4 + core.reverse(pac.d)]; if (t < 0 || den.dust.includes(t) || den.dust.length > 5) return; den.dust.push(t); game.emit('dust', {t});
                    },
                    tick(game) { const g = who(game); g.worn = g.stun <= 0 && game.den.dust.some(t => far(game, g.t, t) < 14); },
                    walk(game, g) { let to = -1, best = 14; for (const t of game.den.dust) { const d = far(game, g.t, t); if (d > 0 && d < best) { best = d; to = t; } } return to >= 0 && toward(game, g, to); },
                    goals(game) { // the end of the longest street, seen from here
                        const {maze, pac} = game; let out = -1, most = 0; for (let d = 0; d < 4; d++) { let t = pac.t, n = 0; while (maze.next[t * 4 + d] >= 0 && maze.portal[t] < 0 && n < 14) { t = maze.next[t * 4 + d]; n++; } if (n > most && far(game, who(game).t, t) > n) { most = n; out = t; } }
                        return most > 4 ? [out] : [farthest(game, who(game).t)];
                    }
                }
            }
        };

        const {bust, vase, bones, armor, camera} = ghosts;
        const home = {walls: 'house', ground: 'street', sky: ['#101a24', '#2f4a4e', '#d9b27a'], sign: 'ticket', weather: {name: 'dust', colors: ['#e8d8b0', '#8a8068']}};
        return {lit, acts, world: {
            name: 'After Hours', art: 'museum', rule: 'museum', hint: 'The exhibits move only while you are not facing them.', fruit: 'ticket',
            stages: [
                {id: 'm2a-1', name: 'After Hours', layout: 'afterhours', say: "Goodnight, everybody. Goodnight, the one behind you.", cast: [bust, vase, bones, armor], theme: ['#2f6f6a', '#f0cf8a'], items: ['shield', 'magnet'], hard: 0.35, hooks: museum, home, parts: [
                    {cast: [bust, vase, bones]},
                    {way: 'shift', plan: {seeds: [410, 410], keep: true}},
                    {way: 'home', plan: {seeds: [420, 420], tight: 3}, mini: minis.guide, cast: [bust], gift: 'magnet'},
                    {way: 'shift', plan: {seeds: [430, 430], alley: true}, cast: [bust, vase, bones, armor]},
                    {way: 'home', plan: {seeds: [440, 440], tight: 3}, cast: [bust, vase, bones, armor, camera]}
                ]},
                {id: 'm2a-2', name: 'Please Do Not Touch', layout: 'donottouch', say: "We had a picture of this day. You were not in it.", cast: [bust, camera, bones, vase, armor], theme: ['#7a3b4e', '#e9d9b0'], items: ['shield', 'freeze', 'double'], hard: 0.55, hooks: museum, home, parts: [
                    {cast: [bust, camera, bones]},
                    {way: 'shift', plan: {seeds: [450, 450], keep: true}, cast: [bust, camera, bones, vase]},
                    {way: 'home', plan: {seeds: [464, 463], tight: 3, closed: 3}, mini: minis.uncle, cast: [vase], gift: 'shield'},
                    {way: 'shift', plan: {seeds: [470, 470], cellar: true}, cast: [camera, bones, vase, armor]},
                    {way: 'home', plan: {seeds: [480, 480], tight: 3}, cast: [bust, camera, bones, vase, armor]}
                ]},
                {id: 'm2a-3', name: 'The Founder', layout: 'founder', say: "He asked me to say goodbye. Or was it hello?", cast: [bosses.founder, camera, vase], theme: ['#3a4f7c', '#d9a05a'], items: null, hard: 0.65, hooks: museum, home, parts: [
                    {way: 'home', plan: {seeds: [490, 490], tight: 4, closed: 7}, cast: [armor, camera, vase]},
                    {way: 'home', plan: {seeds: [500, 500], tight: 4, closed: 4}, mini: minis.duster, cast: [camera], gift: 'shield'},
                    {way: 'home', final: true, tokens: 2}
                ]}
            ]
        }};
    })();

    /* ========== The Greenhouse ==========
     * A hedge grows where you have just walked, and wilts a few seconds later. You build your own maze while you run, and whoever is
     * left in a small pocket of it is potted. Nothing stays shut for long, so nobody can be locked in for good. */
    const greenhouse = (() => {
        const {reverse} = core, SPROUT = 0.3, LIFE = 4.2, WILT = 0.8, POCKET = 16;

        /* Hedges change the ways of a maze, so every game needs one of its own. The untouched ways stay beside it. */
        function own(maze) {
            const mine = {...maze, next: maze.next.slice(), dist: maze.dist.slice(), whole: maze.next, far: maze.dist};
            mine.variants = [mine];
            return mine;
        }
        const heading = (maze, e) => e.p > 0 ? maze.open[e.t * 4 + e.d] : e.t;

        /* The hedges as they stand now, in the ways and distances that everybody uses. */
        const scratch = new Uint8Array(1024);
        function trim(game) {
            const {maze, hedge} = game, {N, whole, next, dist} = maze;
            for (let i = 0; i < next.length; i++) { const n = whole[i]; next[i] = n >= 0 && hedge[n] > 0 ? -1 : n; }
            for (let t = 0; t < N; t++) if (maze.floor[t]) maze.flood(next, [t], dist.subarray(t * N, (t + 1) * N));
            game.trimmed = false;
            pockets(game);
        }
        /* How many places somebody can still get to, and whether one of them is yours. */
        function pockets(game) {
            const {maze} = game, mine = heading(maze, game.pac);
            for (const g of game.ghosts) {
                if (g.state !== 'hunt') { g.shut = false; continue; }
                const room = maze.flood(maze.next, [g.p > 0 ? heading(maze, g) : g.t], scratch.subarray(0, maze.N));
                let size = 0;
                for (let t = 0; t < maze.N; t++) if (room[t] < 255) size++;
                const shut = size <= POCKET && room[mine] === 255 && room[maze.exit] === 255;
                if (shut && !g.shut) g.shutFor = 0;
                g.shut = shut; g.room = size;
            }
        }
        const busy = (game, t) => {
            const {maze, pac} = game;
            if (pac.t === t || heading(maze, pac) === t) return true;
            for (const g of game.ghosts) if (g.state !== 'gone' && g.state !== 'eyes' && !g.away && (g.t === t || heading(maze, g) === t)) return true;
            return false;
        };
        const fertile = (maze, t) => t >= 0 && maze.floor[t] && maze.portal[t] < 0 && !maze.tunnel[t] && t !== maze.exit;
        const grow = (game, t, life) => { game.hedge[t] = life; game.trimmed = true; };

        const garden = {
            placed(game) {
                if (!game.maze.whole) game.shift(own(game.maze));
                const {maze} = game;
                game.hedge = game.hedge || new Float32Array(maze.N); game.hedge.fill(0);
                game.sprouts = game.sprouts || new Float32Array(maze.N); game.sprouts.fill(0); // seconds until a tile is overgrown
                game.lastTile = maze.start; game.idle = 0; game.topiary = game.topiary || []; game.lifetime = 0;
                for (const g of game.ghosts) { g.shut = false; g.shutFor = 0; g.hop = null; }
                trim(game);
            },
            arrived(game) {
                const {maze, pac, lastTile} = game;
                if (fertile(maze, lastTile) && lastTile !== pac.t) { game.sprouts[lastTile] = SPROUT; game.bed = lastTile; }
                game.lastTile = pac.t;
            },
            tick(game, dt) {
                const {maze, hedge, sprouts} = game;
                if (game.frozen > 0) dt = 0;
                game.idle = game.pac.moving ? 0 : game.idle + dt;
                for (let t = 0; t < maze.N; t++) {
                    if (sprouts[t] > 0 && (sprouts[t] -= dt) <= 0) {
                        sprouts[t] = 0;
                        if (busy(game, t)) { if (game.pac.t !== t) sprouts[t] = 0.05; } // it waits until nobody stands there
                        else { grow(game, t, game.lifetime || LIFE); game.emit('hedge', {t}); }
                    }
                    if (hedge[t] > 0 && (hedge[t] -= dt) <= 0) { hedge[t] = 0; game.trimmed = true; }
                }
                if (game.trimmed) trim(game);
                for (const g of game.ghosts) {
                    if (!g.shut || g.state !== 'hunt') continue;
                    if (g.kind.mini) { g.shut = false; continue; } // has other troubles
                    if ((g.shutFor += dt) < 0.45) continue;
                    g.shut = false; g.shutFor = 0;
                    if (g.boss) { if (g.daze <= 0 && g.stun <= 0) game.daze(g, 5); continue; }
                    pot(game, g);
                }
            },
            mazeAt: game => game.maze,
            /* For the pilot: what it is about to leave behind is closed when it wants to come back. */
            blocked(game, t, n, seconds) { return game.sprouts[n] > 0 && game.sprouts[n] < seconds; }
        };
        /* Locked in. It goes home, and stays here as well: clipped out of the nearest hedge. */
        function pot(game, g) {
            Object.assign(g, {state: 'eyes', scared: false, turn: false, run: false, hold: 0, stun: 0, hop: null});
            game.potted = (game.potted || 0) + 1;
            const points = 200 * Math.min(4, game.potted);
            game.addScore(points); game.emit('potted', {points, i: g.i, t: g.t});
            game.topiary.push({look: g.kind.look, t: g.t});
            if (game.topiary.length > 12) game.topiary.shift();
        }

        /* ---------- Who works here ---------- */

        /* Leaves this tile and comes up on another one; nobody is caught on the way. */
        function digging(g, dt) {
            if (!g.hop) return false;
            if (g.hold <= 0) { g.hop = null; return false; }
            if (g.hold - dt <= 0) { g.t = g.hop.to; g.p = 0; g.hop = null; g.stun = 0; }
            return true;
        }
        const ghosts = {
            cactus: {key: 'cactus', name: 'Cactus', nick: 'Hug', look: 'cactus', habit: ['wave', {look: 'spine', reach: 3, tell: 1.1}], base: 0, speed: 1.02, note: 'Only wants to be held.'},
            shears: {
                key: 'shears', name: 'Shears', nick: 'Snips', look: 'shears', habit: ['line', {look: 'cut', reach: 5, tell: 1}], base: 0, speed: 0.92, restless: true, note: 'Cuts straight through whatever you have grown.',
                think(game, g, dt) { g.clock -= dt; },
                spot(game, g) {
                    const {maze, hedge, pac} = game;
                    if (g.clock > 0) return false;
                    const here = maze.far[g.t * maze.N + pac.t];
                    for (let d = 0; d < 4; d++) {
                        const n = maze.whole[g.t * 4 + d];
                        if (n < 0 || hedge[n] <= 0 || maze.far[n * maze.N + pac.t] >= here) continue;
                        hedge[n] = 0; game.trimmed = true; g.clock = 0.5; g.hold = 0.32; g.d = d;
                        game.emit('snip', {t: n, i: g.i});
                        return true;
                    }
                    return false;
                }
            },
            mole: {
                key: 'mole', name: 'Mole', nick: 'Mr. Under', look: 'mole', habit: ['roll', {look: 'turnip', speed: 7}], base: 2, speed: 0.95, note: 'A hedge is a roof to him.',
                think(game, g, dt) { if (!digging(g, dt)) g.clock -= dt; },
                spot(game, g) {
                    const {maze, pac} = game;
                    if (g.clock > 0 || g.stun > 0 || maze.dist[g.t * maze.N + pac.t] < maze.far[g.t * maze.N + pac.t] + 5) return false;
                    let t = g.t; // under the hedge and a little further, by the way that would be open without it
                    for (let k = 0; k < 7; k++) {
                        let best = maze.far[t * maze.N + pac.t], to = -1;
                        for (let d = 0; d < 4; d++) { const n = maze.whole[t * 4 + d]; if (n >= 0 && maze.far[n * maze.N + pac.t] < best) { best = maze.far[n * maze.N + pac.t]; to = n; } }
                        if (to < 0 || best < 4) return false;
                        t = to;
                        if (k > 0 && game.hedge[t] <= 0 && game.sprouts[t] <= 0) break;
                    }
                    if (game.hedge[t] > 0 || maze.portal[t] >= 0) return false;
                    Object.assign(g, {hop: {from: g.t, to: t, seconds: 1.1}, hold: 1.1, stun: 1.1, turn: false, clock: 4});
                    game.emit('dig', {t, i: g.i});
                    return true;
                }
            },
            can: {
                key: 'can', name: 'Watering can', nick: 'Drip', look: 'can', habit: ['puddle', {look: 'mud', stay: 5}, 0.4], base: 1, speed: 0.94, note: 'What it waters, stays.',
                think(game, g, dt) {
                    const {maze, hedge} = game;
                    for (let t = 0; t < maze.N; t++) if (hedge[t] > WILT && maze.far[g.t * maze.N + t] <= 3) hedge[t] = Math.min(LIFE, hedge[t] + dt);
                }
            }
        };

        /* ---------- What they do besides walking ---------- */

        const acts = {
            /* Shoots come up in front of you and close the way after a moment. Never on both sides of you. */
            plant(game, g, o) {
                const {maze} = game, far = maze.dist[g.t * maze.N + game.pac.t];
                if (far < 5) return false;
                let any = false;
                for (let k = 4; k < 4 + o.length; k++) { const t = attacks.ahead(game, k); if (fertile(maze, t) && game.hedge[t] <= 0 && t !== game.pac.t) { game.sprouts[t] = o.tell; any = true; } }
                if (any) game.emit('plant', {i: g.i, t: attacks.ahead(game, 4)});
                return any;
            },
            /* Seed bombs: harmless a moment after they burst, and a hedge stands there. */
            seeds(game, g, o) {
                const hit = attacks.ACTS.rain(game, g, o);
                if (hit) for (let k = 0; k < 3; k++) { const t = attacks.ahead(game, 3 + k * 2); if (fertile(game.maze, t)) game.sprouts[t] = Math.max(game.sprouts[t], o.tell + k * 0.35 + o.stay + 0.1); }
                return hit;
            }
        };

        /* ---------- First Prize ---------- */

        const bosses = {
            prize: {
                key: 'prize', name: 'First Prize', nick: 'First Prize', look: 'prize', boss: true, hp: 6, speed: 0.88, base: 0, restless: true,
                acts: [['plant', {tell: 1.1, length: 3}, 0.5], ['star', {look: 'vine', reach: 5, stay: 0.6, tell: 1.1}], ['seeds', {look: 'seedbomb', tell: 1.15, stay: 0.4}, 0.7]], rest: 4.2,
                note: 'Take a token, then snap it. Grown in between hedges, it takes root for a while.',
                think(game, g) { g.boost = 1 + 0.07 * anger(game); },
                fight: {}
            }
        };

        /* ---------- Mini bosses ---------- */

        const minis = {
            /* Comes after you the straight way, through whatever has grown. The bag is not very big. */
            mower: {
                hp: 3,
                kind: mini({key: 'mower', name: 'Lawn Mower', nick: 'Lawn Mower', speed: 0.7, think(game, g) { g.worn = g.stun <= 0; }}),
                stage: {
                    placed(game) { game.den = {bag: 0}; game.lifetime = 1.6; who(game).form = 'mower0'; },
                    walk(game, g) {
                        const {maze, hedge, pac, den} = game; let to = -1, least = maze.far[g.t * maze.N + pac.t];
                        for (let d = 0; d < 4; d++) { const n = maze.whole[g.t * 4 + d]; if (n >= 0 && maze.far[n * maze.N + pac.t] < least) { least = maze.far[n * maze.N + pac.t]; to = n; g.d = d; } }
                        if (to < 0 || hedge[to] <= 0) return to >= 0;
                        hedge[to] = 0; game.trimmed = true; den.bag++; g.hold = 0.12; g.form = `mower${Math.min(2, den.bag >> 1)}`; game.emit('snip', {t: to, i: g.i});
                        if (den.bag > 4) { den.bag = 0; g.worn = false; g.form = 'mower0'; g.boost += 0.05; knock(game, g, 2); game.emit('burst-bag', {t: g.t}); }
                        return false;
                    },
                    /* Hedges do not stop it: whoever plans ahead has to count them as open. */
                    blocked(game, from, to, time) { const g = who(game), {maze} = game, near = maze.far[g.t * maze.N + to]; return g.stun <= 0 && near < maze.far[g.t * maze.N + from] && near <= Math.min(6, 1.5 + time * 6); },
                    goals: game => [farthest(game, who(game).t)]
                }
            },
            /* Straw, a hat, no nerves. The birds know. */
            scarecrow: {
                hp: 3,
                kind: mini({key: 'scarecrow', name: 'Scarecrow', nick: 'Scarecrow', speed: 0.76}),
                stage: {
                    marks: spots(9), placed(game) { game.den = {birds: []}; game.lifetime = 2; },
                    onMark(game, mark) {
                        if (mark.on) return; mark.on = true; mark.left = 6; const g = who(game), way = straight(game.maze, mark.t, g.t);
                        game.den.birds.push({t: mark.t, d: way < 0 ? game.pac.d : way, p: 0, far: 0, fetch: way >= 0}); game.emit('caw', {t: mark.t});
                    },
                    tick(game, dt) {
                        const {den, maze} = game, g = who(game);
                        for (const bird of den.birds) {
                            bird.p += dt * 11; while (bird.p >= 1) { bird.p--; bird.far++; const n = maze.whole[bird.t * 4 + bird.d]; if (n >= 0) bird.t = n; else if (bird.fetch) bird.far = 99; }
                            if (bird.far < 99 && bird.fetch && maze.far[bird.t * maze.N + g.t] < 2 && g.stun <= 0) { bird.far = 99; g.boost += 0.05; knock(game, g, 2); game.emit('plucked', {t: g.t}); if (game.state !== 'play') return; }
                        }
                        den.birds = den.birds.filter(bird => bird.far < 18);
                    },
                    goals(game) { const g = who(game), {maze} = game, free = game.marks.filter(m => !m.on), good = free.filter(m => straight(maze, m.t, g.t) >= 0 && maze.far[m.t * maze.N + g.t] > 2); return (good.length ? good : free.length ? free : [{t: farthest(game, g.t)}]).map(m => m.t); }
                }
            },
            /* Winds up, and lets go. A hedge in between sends it all back. */
            hose: {
                hp: 3,
                kind: mini({
                    key: 'hose', name: 'Garden Hose', nick: 'Garden Hose', speed: 0.86,
                    think(game, g, dt) {
                        g.clock -= dt; const {den, maze, pac, hedge} = game; if (den.wind <= 0) return;
                        den.wind -= dt; g.hold = 0.05; if (den.wind > 0) return;
                        den.jet.length = 0; den.wet = 0.45; let t = g.t;
                        for (let k = 0; k < 9; k++) {
                            const n = maze.whole[t * 4 + den.d]; if (n < 0) break;
                            if (hedge[n] > 0) { hedge[n] = 0; game.trimmed = true; g.boost += 0.05; knock(game, g, 2); game.emit('backwash', {t: g.t}); return; }
                            t = n; den.jet.push(t);
                        }
                        game.emit('sprayed', {t: g.t});
                    },
                    spot(game, g) {
                        const {den, maze, pac} = game; if (g.clock > 0 || g.stun > 0) return false; const way = straight(maze, g.t, pac.t); if (way < 0 || maze.far[g.t * maze.N + pac.t] > 8) return false;
                        Object.assign(den, {wind: 0.85, d: way}); g.d = way; g.hold = 0.1; g.clock = 2.4; game.emit('tell', {i: g.i}); return true;
                    }
                }),
                stage: {
                    placed(game) { game.den = {wind: 0, d: 0, jet: [], wet: 0}; },
                    tick(game, dt) { const {den, pac} = game; if (den.wet <= 0) return; den.wet -= dt; if (den.jet.includes(pac.t)) { den.jet.length = 0; tools.hit(game, who(game)); } if (den.wet <= 0) den.jet.length = 0; },
                    blocked(game, from, to, time) { const {den, maze} = game, g = who(game); if (den.wet > time) return den.jet.includes(to); if (den.wind <= 0 || Math.abs(den.wind + 0.2 - time) > 0.3) return false; return straight(maze, g.t, to) === den.d && maze.far[g.t * maze.N + to] < 10 && maze.dist[g.t * maze.N + to] < 10; },
                    goals: game => [farthest(game, who(game).t)]
                }
            }
        };
        /* The direction from a to b along a street, hedges or not; -1 round a corner. */
        function straight(maze, a, b) { for (let d = 0; d < 4; d++) for (let t = maze.whole[a * 4 + d], k = 0; t >= 0 && k < 16; t = maze.whole[t * 4 + d], k++) if (t === b) return d; return -1; }

        const {cactus, shears, mole, can} = ghosts;
        const home = {walls: 'house', ground: 'street', sky: ['#14302c', '#4f8f6a', '#f7d9a0'], sign: 'marble', weather: {name: 'feathers', colors: ['#ffe3ea', '#c9e6a8']}};
        return {own, acts, world: {
            name: 'The Greenhouse', art: 'greenhouse', rule: 'hedges', hint: 'Where you walk, a hedge grows, and wilts again. Lock somebody in.', fruit: 'marble',
            stages: [
                {id: 'm2b-1', name: 'The Greenhouse', layout: 'greenhouse', say: "It has grown since you came. So have I, a little.", cast: [cactus, can, mole, shears], theme: ['#2f7a45', '#ffd2dc'], items: ['shield', 'magnet'], hard: 0.5, hooks: garden, home, parts: [
                    {cast: [cactus, can, shears]},
                    {way: 'shift', plan: {seeds: [510, 510], keep: true}, cast: [cactus, can, mole]},
                    {way: 'home', plan: {seeds: [523, 520], tight: 3, closed: 3}, mini: minis.mower, cast: [can], gift: 'magnet'},
                    {way: 'shift', plan: {seeds: [530, 563], alley: true}, cast: [cactus, can, mole, shears]},
                    {way: 'home', plan: {seeds: [540, 540], tight: 3}, cast: [cactus, can, mole, shears, cactus]}
                ]},
                {id: 'm2b-2', name: 'Hothouse', layout: 'hothouse', say: "Is it warm where you are? I never asked.", cast: [cactus, shears, mole, can, cactus], theme: ['#a8442f', '#d8f09a'], items: ['shield', 'freeze', 'double'], hard: 0.65, hooks: garden, home, parts: [
                    {cast: [cactus, shears, mole]},
                    {way: 'shift', plan: {seeds: [550, 600], keep: true}, cast: [cactus, can]},
                    {way: 'home', plan: {seeds: [566, 563], tight: 3, closed: 3}, mini: minis.scarecrow, cast: [mole], gift: 'shield'},
                    {way: 'shift', plan: {seeds: [570, 579], cellar: true}, cast: [cactus, shears, mole, can]},
                    {way: 'home', plan: {seeds: [580, 585], tight: 3}, cast: [cactus, shears, mole, can, cactus]}
                ]},
                {id: 'm2b-3', name: 'First Prize', layout: 'firstprize', say: "First prize. There was only one of us. Well done, us.", cast: [bosses.prize, can, mole], theme: ['#c96a1c', '#8fc8ff'], items: null, hard: 0.7, hooks: garden, home, parts: [
                    {way: 'home', plan: {seeds: [590, 590], tight: 4, closed: 7}, cast: [cactus, can, mole]},
                    {way: 'home', plan: {seeds: [606, 609], tight: 3, closed: 3}, mini: minis.hose, cast: [can], gift: 'freeze'},
                    {way: 'home', final: true, tokens: 2}
                ]}
            ]
        }};
    })();

    /* ========== Upstairs, Downstairs ==========
     * Two floors at once. A maze here is twice as tall as the picture: the rows of the upper floor, then those of the lower one, with
     * stairs that join the same spot on both, and holes in the boards that only lead down. Whoever falls on somebody's head has won. */
    const stairs = (() => {
        const FELL = 0.45;

        /* Holes: whoever walks into one stands below it. deck is how many rows one floor has. */
        function own(maze) {
            const {N, W, floor, rows} = maze, deck = maze.H / 2, holes = [];
            const next = maze.next.slice(), nextHome = maze.nextHome.slice(), ground = floor.slice(), nearest = maze.nearest.slice();
            for (let t = 0; t < N; t++) if (rows[(t / W) | 0][t % W] === 'h') { holes.push(t); ground[t] = 0; }
            const below = t => t + deck * W, fallen = new Map(holes.map(t => [t, below(t)]));
            for (const graph of [next, nextHome]) for (let i = 0; i < graph.length; i++) {
                if (fallen.has(i >> 2)) graph[i] = -1;
                else if (fallen.has(graph[i])) graph[i] = fallen.get(graph[i]);
            }
            for (let t = 0; t < N; t++) {
                if (fallen.has(nearest[t])) nearest[t] = fallen.get(nearest[t]);
                const far = maze.floor[nearest[t]] && ((nearest[t] / W) | 0) < deck !== ((t / W) | 0) < deck; // a target stays on its floor
                if (far) { let best = 1e9; const top = ((t / W) | 0) < deck; for (let n = top ? 0 : deck * W; n < (top ? deck * W : N); n++) if (ground[n]) { const gap = (n % W - t % W) ** 2 + (((n / W) | 0) - ((t / W) | 0)) ** 2; if (gap < best) { best = gap; nearest[t] = n; } } }
            }
            const dist = new Uint8Array(N * N).fill(255);
            for (let t = 0; t < N; t++) if (ground[t]) maze.flood(next, [t], dist.subarray(t * N, (t + 1) * N));
            const mine = {...maze, deck, holes, floor: ground, next, open: next, nextHome, nearest, dist};
            mine.homeDist = toward(mine, maze.home); mine.exitDist = toward(mine, maze.exit);
            let least = 1e9; // where the attic's own tenant wakes up: a crossing far from the start
            for (let t = 0; t < deck * W; t++) if (ground[t] && maze.portal[t] < 0 && 255 - dist[maze.start * N + t] < least) { least = 255 - dist[maze.start * N + t]; mine.attic = t; }
            mine.variants = [mine];
            return mine;
        }
        /* Steps to one place, over ways that may lead only one way. */
        function toward({N, nextHome, floor, house}, goal) {
            const back = Array.from({length: N}, () => []), far = new Uint8Array(N).fill(255), queue = [goal];
            for (let t = 0; t < N; t++) if (floor[t] || house[t]) for (let d = 0; d < 4; d++) { const n = nextHome[t * 4 + d]; if (n >= 0) back[n].push(t); }
            far[goal] = 0;
            for (const t of queue) for (const from of back[t]) if (far[from] === 255) { far[from] = far[t] + 1; queue.push(from); }
            return far;
        }

        const level = (maze, t) => t < maze.deck * maze.W ? 1 : 0; // 1 upstairs, 0 downstairs
        /* The same spot on the other floor. */
        const across = (maze, t) => level(maze, t) ? t + maze.deck * maze.W : t - maze.deck * maze.W;

        /* Before anybody can be met on the new floor. */
        function changed(game) {
            const {maze, pac} = game;
            const now = level(maze, pac.t);
            if (now !== game.storey) {
                const fell = !(maze.portal[pac.t] >= 0);
                game.storey = now;
                if (fell) game.fell = FELL;
                game.emit(fell ? 'fall' : now ? 'upstairs' : 'downstairs', {t: pac.t});
            }
        }
        const house = {
            placed(game) {
                const {maze} = game;
                game.storey = level(maze, game.pac.t); game.fell = 0; game.idle = 0; game.knocks = 0; game.knocked = game.knocked || false; game.gift = -1;
                for (const g of game.ghosts) {
                    g.level = level(maze, g.t); g.hop = null;
                    if (g.kind.upstairs) Object.assign(g, {t: maze.attic, level: 1, state: 'hunt', wait: 0});
                }
            },
            arrived: changed,
            tick(game, dt) {
                const {maze} = game;
                changed(game);
                game.fell = Math.max(0, game.fell - dt);
                for (const g of game.ghosts) {
                    const at = level(maze, g.t);
                    if (at === g.level) continue;
                    g.level = at;
                    if (g.state !== 'hunt' || maze.portal[g.t] >= 0) continue;
                    Object.assign(g, {stun: Math.max(g.stun, 0.6), hold: Math.max(g.hold, 0.6)}); // it has to get up first
                    game.emit('thud', {t: g.t, i: g.i});
                }
                knocking(game, dt);
            },
            /* Out of the ceiling, onto a head. */
            bump(game, g) {
                if (game.fell <= 0) return false;
                game.fell = Math.max(game.fell, 0.15);
                if (g.boss) { if (g.stun <= 0) game.daze(g, 5); game.emit('bowled', {i: g.i, t: g.t}); return true; }
                Object.assign(g, {state: 'eyes', scared: false, turn: false, run: false, hold: 0, stun: 0});
                game.addScore(300); game.emit('bowled', {points: 300, i: g.i, t: g.t});
                return true;
            }
        };
        /* Stand still for a while, and somebody on the other floor knocks: three times, and then a coin comes through the boards. Once. */
        function knocking(game, dt) {
            const {pac} = game, was = game.idle;
            game.idle = pac.moving ? 0 : game.idle + dt;
            if (game.idle === 0) game.knocks = 0;
            if (game.knocked) return;
            for (const at of [3, 3.5, 4]) if (was < at && game.idle >= at) { game.knocks++; game.emit('knocking', {t: pac.t}); }
            if (game.idle < 5) return;
            game.knocked = true; game.addScore(500); game.emit('gift', {points: 500, t: pac.t});
        }

        /* ---------- Who lives there ---------- */

        const ghosts = {
            lift: {key: 'lift', name: 'Stairlift', nick: 'Miss Rise', look: 'lift', habit: ['line', {look: 'belt', reach: 6, tell: 1}], base: 0, speed: 1, note: 'Always takes the stairs to your floor. Quicker on the way up.', think(game, g) { g.boost = level(game.maze, g.t) < level(game.maze, game.pac.t) ? 1.22 : 1; }},
            parasol: {
                key: 'parasol', name: 'Parasol', nick: 'Gone With It', look: 'parasol', habit: ['lob', {look: 'draught', lead: 4, stay: 0.8, tell: 1.2}, 0.5], base: 1, speed: 0.98, restless: true, note: 'Waits upstairs beside a hole until you walk under it.',
                think(game, g) {
                    const {maze, pac} = game;
                    g.wants = -1;
                    if (level(maze, pac.t)) return;
                    let least = 99;
                    for (const hole of maze.holes) { const n = maze.dist[pac.t * maze.N + across(maze, hole)]; if (n < least) { least = n; g.wants = hole; } }
                    if (!level(maze, g.t) || g.p !== 0 || g.wants < 0) return;
                    const edge = [0, 1, 2, 3].some(d => maze.next[g.t * 4 + d] === across(maze, g.wants) && maze.portal[g.t] < 0);
                    g.perched = edge && least > 3;
                    if (g.perched) g.hold = 0.05; // one step from the edge, looking down
                }
            },
            tub: {key: 'tub', name: 'Bathtub', nick: 'Overflow', look: 'tub', habit: ['leak', {look: 'suds'}, 0.4], base: 2, speed: 0.9, note: 'Leaks. Mind the floor below it.'},
            hatstand: {key: 'hatstand', name: 'Hatstand', nick: 'Was Here First', look: 'hatstand', habit: ['roll', {look: 'hatbox', speed: 7}], base: 3, speed: 1, note: 'Shy, until you turn your back on its floor.', think(game, g) { g.boost = level(game.maze, g.t) === level(game.maze, game.pac.t) ? 0.95 : 1.25; }}
        };

        /* ---------- What they do besides walking ---------- */

        const acts = {
            /* Wet boards, and a puddle on the floor below. */
            leak(game, g, o) {
                const {maze} = game, under = level(maze, g.t) ? across(maze, g.t) : -1;
                let hit = attacks.ACTS.puddle(game, g, o);
                if (under >= 0 && maze.floor[under]) hit = attacks.lob(game, g, under, {tell: 0.9, stay: 5, slow: true, wide: true, look: o.look, lag: 0}) || hit;
                return hit;
            },
            /* From the other floor: a heavy step right above or below you. The boards bend first. */
            stamp(game, g, o) {
                const {maze, pac} = game;
                if (level(maze, g.t) === level(maze, pac.t)) return false;
                let hit = false;
                for (let k = 0; k < o.steps; k++) { const t = attacks.ahead(game, 1 + k * 3); if (maze.floor[t] && maze.portal[t] < 0) hit = attacks.lob(game, g, t, {look: o.look, tell: o.tell, stay: 0.45, wide: k === 1, lag: k * 0.45}) || hit; }
                return hit;
            }
        };

        /* ---------- The Lodger: so tall that he is on both floors ---------- */

        /* Either half keeps to its floor. When you are on the other one, it stands as near above or below you as it can. */
        const half = more => ({
            boss: true, hp: 6, name: 'The Lodger', restless: true,
            target: (maze, tile, pac) => level(maze, tile) === level(maze, pac) ? pac : maze.nearest[across(maze, pac)],
            step(game, g) {
                const {maze} = game;
                if (level(maze, g.t) === more.floor || g.state !== 'hunt') return;
                if (maze.portal[g.t] >= 0) { g.t = maze.portal[g.t]; g.d = [0, 1, 2, 3].find(d => maze.next[g.t * 4 + d] >= 0) ?? g.d; return; }
                const edge = maze.next.indexOf(g.t); // a head does not fall through a hole: he holds on to its edge
                if (level(maze, edge >> 2) === more.floor) Object.assign(g, {t: edge >> 2, d: core.reverse(edge & 3), hold: 0.4});
            },
            ...more,
            think(game, g) { const {maze, pac} = game; g.boost = (1 + 0.06 * anger(game)) * (level(maze, pac.t) === more.floor ? 1 : 0.8); }
        });
        const bosses = {
            feet: half({
                key: 'feet', nick: 'His Feet', look: 'feet', floor: 0, base: 0, speed: 0.9, rest: 4.4,
                acts: [['stamp', {look: 'heel', tell: 1.1, steps: 3}, 0.6], ['wave', {look: 'quake', reach: 4, tell: 1.1}], ['roll', {look: 'slipper', speed: 8, tell: 0.8}]],
                note: 'His feet are downstairs, his head is upstairs. Take a token, then snap either end.',
                fight: {}
            }),
            head: half({
                key: 'head', nick: 'His Head', look: 'head', floor: 1, upstairs: true, base: 1, speed: 0.88, rest: 5,
                acts: [['stamp', {look: 'plaster', tell: 1.2, steps: 2}, 0.6], ['line', {look: 'yawn', reach: 8, tell: 1.1, stay: 0.5}], ['lob', {look: 'pillow', stay: 0.9}, 0.5]],
                note: ''
            })
        };

        const {lift, parasol, tub, hatstand} = ghosts;
        return {own, across, level, acts, world: {
            name: 'Upstairs, Downstairs', art: 'stairs', rule: 'floors', hint: 'Two floors at once. The faint one is the other one. Fall on their heads.', fruit: 'button',
            stages: [
                {id: 'm2c-1', name: 'Upstairs, Downstairs', layout: 'landing', say: "There is a third floor. No. No, there is not.", cast: [lift, tub, parasol, hatstand], theme: ['#8a5a86', '#ffd9a0'], items: ['shield', 'magnet'], hard: 0.6, own, hooks: house},
                {id: 'm2c-2', name: 'Mind Your Head', layout: 'boxroom', say: "Did you knock? Somebody always knocks.", cast: [lift, parasol, hatstand, tub, lift], theme: ['#4f6f9c', '#ffb8a0'], items: ['shield', 'freeze', 'double'], hard: 0.7, own, hooks: house},
                {id: 'm2c-3', name: 'The Lodger', layout: 'lodger', say: "He paid until Thursday. It is always until Thursday.", cast: [bosses.feet, bosses.head, hatstand], theme: ['#6a4a3a', '#a8d8c8'], items: null, hard: 0.85, own, hooks: house}
            ]
        }};
    })();

    /* ========== Street plans ==========
     * pacman-core.js explains the characters. In the last three a plan is two floors: A, B, C and D are stairs, in the same place on
     * both, and h is a hole in the boards. */
    const layouts = {
        afterhours: {
            wide: [
                '###########################',
                '####......######..........#',
                '####.#.##.######.##.#####.#',
                '####.#.##.##...o...F......#',
                '####.#.##.##.###.#####.####',
                '####.........###.#HHH#.####',
                '#....#.###.#.....##-##.####',
                '#.##.#.###.#.###.     .####',
                '#o##.#.###.#.....#.###....#',
                '#............###.#.....##.#',
                '#.##.###.###.#A#.#.###.##.#',
                '#.##....S##........###....#',
                '#.###.##.##o###.##.###.####',
                '#.#A#.##.##.###.##.###.####',
                '#.....##....###.......o####',
                '###########################'
            ],
            tall: [
                '#################',
                '###...o.........#',
                '###.#####.##.##.#',
                '###.......##.##.#',
                '###.#####.##.##.#',
                '#A#.#HHH#.....o.#',
                '#...##-##.#####.#',
                '#.#.     .#####.#',
                '#.#.##.##.......#',
                '#.#.##.##.#######',
                '#.#.##.##.#######',
                '#...............#',
                '#.###.####.#.##.#',
                '#.###.##A#.#.##.#',
                '#o###......#.##.#',
                '#.###.#.##.#.##.#',
                '#....F#.##......#',
                '#.###.#.##.####.#',
                '#.###.#.##.####.#',
                '#.....#.o...S...#',
                '#################'
            ]
        },
        donottouch: {
            wide: [
                '###########################',
                '#......o..#......o..#.....#',
                '#.#####.#.#.#######.#.###.#',
                '#.#####.#.#.#....##.....#.#',
                '#.#####.#.#.#.##.######.#.#',
                '#...........#.S..######.#.#',
                '###.#####.#.#.##.###....#.#',
                '###.#HHH#.#.#.##.....####.#',
                '###.##-##.#.#.##.###.####.#',
                '###.     ...#.##.###.####.#',
                '######.##.#.#.......F..o#.#',
                '#..o...##.#.#########.#.#.#',
                '__#######.#...#######.#.#__',
                '#.#######.###.#######.#.#.#',
                '#.........###..o......#...#',
                '###########################'
            ],
            tall: [
                '#################',
                '#####..S#.......#',
                '#####.#.#.#####.#',
                '#.....#.#..o..#.#',
                '#.###.#.#####.#.#',
                '#.....#.......#o#',
                '#####.#.#####.#.#',
                '#####.#.#####.#.#',
                '#............F#.#',
                '#.#####.#####...#',
                '#..o....#HHH#.#.#',
                '#######.##-##.#.#',
                '####....     ...#',
                '####.#####.##.###',
                '#........#.##o..#',
                '#.######.#.####.#',
                '#.#......#.####.#',
                '#.#.####.#....#.#',
                '__#.####.#.##.#__',
                '#...####o..##...#',
                '#################'
            ]
        },
        founder: {
            wide: [
                '###########################',
                '#.........#......S##.o..###',
                '#.#######.#.#.###.##.##.###',
                '#...o...#.#.#.###.##.##.###',
                '#.#####.#.#.#.###.##.##.###',
                '#.......#.#.#o###.....#...#',
                '#.###.###.#.#.#######.###.#',
                '#.###.###.........###.###.#',
                '#.###.#####.#####.###.###.#',
                '#.........#.#HHH#.###.###.#',
                '######.##.#.##-##.###....o#',
                '###.......#.     .##A#.####',
                '###.#.#####.##.##.........#',
                '###.#.##A##.##.##.#####.#.#',
                '###...o....F...##.........#',
                '###########################'
            ],
            tall: [
                '#################',
                '#.......S##..F..#',
                '#.#.####.##.#.#.#',
                '#.#.#A##.##.#.#.#',
                '#........##o#.#.#',
                '###.##.#........#',
                '###.##.#.###.####',
                '###.##.#........#',
                '###..o...##.###o#',
                '#####.##.##.###.#',
                '#####.##.##.#A#.#',
                '#...............#',
                '#.##.#####.####.#',
                '#.##.#HHH#.####.#',
                '#.##.##-##.####.#',
                '#.o..     ......#',
                '#.####.#.##.#.###',
                '#.####.#.##.#.###',
                '#.####.#.##.#.###',
                '#...........o.###',
                '#################'
            ]
        },
        greenhouse: {
            wide: [
                '###########################',
                '#....###.......##.........#',
                '#.##.###.#####.##.#####.#.#',
                '#.##.###.....#.##....o..#.#',
                '#.##.....###.#.##.#####.#.#',
                '__##.###.###.#....#####..__',
                '#......S.###.#.##.......#.#',
                '#.######.###..o...#####.#.#',
                '#...o........#.##.#HHH#.#.#',
                '#.####.#####.#.##.##-##.#.#',
                '#...F..#####.#.##.     .#.#',
                '####.#.........##.##.##...#',
                '####.#.#######.##.##.##.###',
                '####.#.#######.##o##.##.###',
                '####...#######....##....###',
                '###########################'
            ],
            tall: [
                '#################',
                '#######.........#',
                '#######.#####.#.#',
                '#...........o.#.#',
                '__##.##.#####.#__',
                '#.##.##.#HHH#.#.#',
                '#.##.##.##-##.#.#',
                '#.......     ...#',
                '#o#.#####.#######',
                '#...............#',
                '#.#.##.#o#.####.#',
                '#.#.##.#.#.....S#',
                '#.#.##.#.#.####.#',
                '#.#.##.#.#.####.#',
                '#........#.####.#',
                '###.##.#...#....#',
                '###.##.#.#.#.####',
                '###.##.#.#.#.####',
                '###.##.#.#.#.####',
                '###.....o.F..####',
                '#################'
            ]
        },
        hothouse: {
            wide: [
                '###########################',
                '#######..............##...#',
                '#######.####.####.##.##.#.#',
                '####..o...........##.##.#.#',
                '####.#.#####.####.##.##.#.#',
                '####.#.#HHH#.####F........#',
                '#A##.#.##-##......##.####o#',
                '#......     .####.##.####.#',
                '#.##.##.####....o......##.#',
                '#....##.####.#.#######.##.#',
                '#.##.##.####.#.#######....#',
                '#o##.##......#.##.S....##.#',
                '#.##...o####.#....####.##.#',
                '#.##.##.#A##.#.#######.##.#',
                '#..............#######....#',
                '###########################'
            ],
            tall: [
                '#################',
                '#.....###.......#',
                '#.###.###o###.#.#',
                '#.........###.#.#',
                '###.###.#.###.#.#',
                '###.###.#.###.#.#',
                '###.o......S....#',
                '#A#.#.#.#########',
                '#...#.#.#########',
                '#.###.#.#......o#',
                '#.#.......#####.#',
                '#...#####...###.#',
                '###.#HHH#.#.###.#',
                '###.##-##.#.###.#',
                '#...     ...#...#',
                '#.####.##.###.###',
                '#.####.##.###o###',
                '#F.....##.......#',
                '#.######A#.####.#',
                '#......o........#',
                '#################'
            ]
        },
        firstprize: {
            wide: [
                '###########################',
                '#...o...........##....#####',
                '#.####.########.##.##.#####',
                '#.####.....####.##.##.#####',
                '#.####.###.####.##.##...o.#',
                '#.#....###o.........#.###.#',
                '#.#.##.....####.###.#.#...#',
                '#.#.######.####.###.#.#.#.#',
                '#.#.##...............S#.#.#',
                '#.#.##.##.#####.#####.#.#.#',
                '#......##.#HHH#.#####.....#',
                '__####o##.##-##F...##.###__',
                '#.####....     .##.##.....#',
                '#.####.####.######.##.#####',
                '#......####.........o.#####',
                '###########################'
            ],
            tall: [
                '#################',
                '#....###.o.######',
                '#.##.###.#.######',
                '#.##.###.#.######',
                '#...............#',
                '#.#.##.####.###.#',
                '#.#.............#',
                '#o#.##.#####.####',
                '#.#.##.#HHH#.####',
                '#.#.##o##-##.####',
                '#....F.     ..o.#',
                '#####.#.#.#.###.#',
                '#.....#.#.#.###.#',
                '#.###.#.#.#.###.#',
                '#...............#',
                '__#####.###.###__',
                '#.#####.###.###.#',
                '#.....o.....S...#',
                '#######.###.###.#',
                '#######.........#',
                '#################'
            ]
        },
        landing: {
            wide: [
                '###########################',
                '#.  ...###.  .   .####....#',
                '# ##.#.### ##.### B###.##.#',
                '# ##.#.   .##.### ####.##.#',
                '#.  .#.######.   .    .##.#',
                '####...######.###.####.##.#',
                '####.# ######.###.    .ho.#',
                '####.# ###.h..   .####.## #',
                '####.# ###.## ###.####.## #',
                '#.o....   ..#..##....... .#',
                '#.#########.## ## #.###.###',
                '#.#####.   .## ## #.###.###',
                '#.     .###.A# ## #.   .###',
                '# ##### ###.## ## # ### ###',
                '#.    h.###....  .#.   .C##',
                '###########################',
                '###########################',
                '#. .#.  .  .###...........#',
                '# # # ## ## ###.##B######.#',
                '# # # ## ##.   .###.......#',
                '# # # ## ## ###.   .###.# #',
                '#.....  .## #######.   S# #',
                '#.###.##### ###########.# #',
                '#.....    F..##. o   .#...#',
                '# ##.##### # ## # ### ### #',
                '#.  .#HHH# # ## # ### ### #',
                '####.##-## # ## # ###... .#',
                '####.     ........### #.###',
                '####.#####.#A## #.### #.###',
                '####.#####.#### #.### #.###',
                '####o......####. .   ...C##',
                '###########################'
            ],
            tall: [
                '#################',
                '#. .   ..o###...#',
                '# # ###h#.###.#.#',
                '# # ### #...h.#.#',
                '# # ### # #####.#',
                '# # ### # #####.#',
                '# # ### #h#####.#',
                '#. .   .........#',
                '#C#.####.#.## #B#',
                '###o####.#.## ###',
                '###.    .#.## ###',
                '###.####.#.## ###',
                '###.........#. .#',
                '#########.# ### #',
                '#.   .   .# ### #',
                '# ###.###.#.   .#',
                '# ###.###.#####.#',
                '#.   .##A.......#',
                '#.###.###.##### #',
                '#.....   .     .#',
                '#################',
                '#################',
                '#.     .........#',
                '# #####.#######.#',
                '#.     .     .#.#',
                '#.#####.##### #.#',
                '#.     o##### #.#',
                '#.#####......F..#',
                '#....S..# ## ####',
                '#C#.### # ## ##B#',
                '###.   .# ##.  .#',
                '###.##### ##### #',
                '###.###...   . .#',
                '#.......##### ###',
                '#.###.#.#HHH# ###',
                '#.###.#.##-## ###',
                '#.......     . .#',
                '#### ## #### ## #',
                '#### ## A### ## #',
                '#### ## #### ## #',
                '####.  .    o  .#',
                '#################'
            ]
        },
        boxroom: {
            wide: [
                '###########################',
                '#.  ...###.  .   .####....#',
                '# ##.#.### ##.### C###.##.#',
                '# ##.#.   .##.### ####.##.#',
                '#.  .#.######.   .    .##.#',
                '####...######.###.####.##.#',
                '####.# A#####.###.    ..o.#',
                '####.# ###....   .####.## #',
                '####.# ###.## ###.####h## #',
                '#.o....   ..#..##....... .#',
                '#.#########.## ## #.###.###',
                '#h#####.   .## ## #h###.B##',
                '#.     .###.## ## #.   .###',
                '# ##### ###.## ## # ### ###',
                '#.    h.###....  .#.   .###',
                '###########################',
                '###########################',
                '#. ..o  .#. F  .#####.   .#',
                '# # #.## # #.## ##C## ### #',
                '# # #.## # #.##.     .### #',
                '# # #.## # #....#####.### #',
                '# # #..#. ...##.#HHH#.   .#',
                '#. .##.A#######.##-##.### #',
                '###.##.########.     .### #',
                '#...##...S...##.### #.   .#',
                '#.##########.##.### #.#####',
                '#.#...##...#....### #.#####',
                '#.#.#.##.#.####.   .#.##B##',
                '#.#.#.##.#.##########.....#',
                '#.#.#.##.#.##############.#',
                '#...#..o.#............o...#',
                '###########################'
            ],
            tall: [
                '#################',
                '#. .   ..o##B...#',
                '# # ### #.###.#h#',
                '# # ###h#.....#.#',
                '# # ### # #####.#',
                '# # ### # #####.#',
                '# #h### # #####.#',
                '#. .   .........#',
                '#C#.####.#.## ###',
                '###o####.#.## ###',
                '###.    .#.## ###',
                '###.####.#.## ###',
                '###.........#. .#',
                '#########.# ### #',
                '#.   .   .#h### #',
                '# ###.###.#.   .#',
                '# ###.###.#####.#',
                '#.   .##A.......#',
                '#.###.###.##### #',
                '#.....   .     .#',
                '#################',
                '#################',
                '#.   ...S.##B...#',
                '# ### # # ###.#.#',
                '# ### # # ###.#.#',
                '# ### # # ###.#.#',
                '#. ...o...#...#.#',
                '### #####...###.#',
                '### #HHH#.# ###.#',
                '#C# ##-##.# ###.#',
                '#...     .#.   o#',
                '#.#.#.######### #',
                '#.#.#.#####.   .#',
                '#.#.#.   .# #####',
                '#.#.#.### # #####',
                '#.#.#.### # #####',
                '#.#.#....F..   .#',
                '#.#.## ## # ### #',
                '#.#.## #A #o   .#',
                '#.#.## ## ##### #',
                '#...##.  .     .#',
                '#################'
            ]
        },
        lodger: {
            wide: [
                '###########################',
                '#. .  .#.   .#. .   .o....#',
                '# #.## # ### # # ###.####h#',
                '# #.## # ### # # ###.####.#',
                '# #.....o   . .# ###......#',
                '#. .##.#.#####C#.   .######',
                '#A####.#.###########.######',
                '######...   .   .###.######',
                '######.#####.### ###......#',
                '###......   .   .###.##.#.#',
                '#. .## # ###.###........#.#',
                '# # ## # #D#.######.###o#.#',
                '# # ## #.   .h...##.###.#.#',
                '# # ## #########.##.##B.#.#',
                '#. .  .#########....###...#',
                '###########################',
                '###########################',
                '#...     .######..o    . .#',
                '#.#.##### ######.#.#### # #',
                '#...   .#.......... .## # #',
                '####### # ##### #### ## # #',
                '####### # #HHHC #### ## # #',
                '#A##### # ##-## #### ## # #',
                '#.   .....     ...#..... .#',
                '# ###.#######.###.#.#######',
                '# ###.       .###.#.S.....#',
                '#.   .#######.###.#.#####.#',
                '# ###o####D##.###...#####.#',
                '#.   .    .##.   .#..o....#',
                '##### #### ##.###.#.##B####',
                '#####.    ....   F..#######',
                '###########################'
            ],
            tall: [
                '#################',
                '#.   . .##......#',
                '# ###.# ##.#B##.#',
                '# #C#.# ##.####h#',
                '#.   .# ##.    .#',
                '# ###......####o#',
                '#.   .####......#',
                '#####.####### ###',
                '#.   .    .## ###',
                '# ###.#### ##h###',
                '# ###.#### ## ###',
                '#.....   .....###',
                '#.#o#.###.##.####',
                '#.#.#.###.##.####',
                '#.....   ....####',
                '# ##.#A##.##.##D#',
                '# ##.####.##.  .#',
                '# ##.    .##.## #',
                '# ## #### ##.## #',
                '#.  .####o  .  .#',
                '#################',
                '#################',
                '#.  S......##. .#',
                '# ###.####.#B # #',
                '# #C#.  .#.## # #',
                '#.   .## #.## # #',
                '#.######F..##...#',
                '#o .#.  .#### #.#',
                '#.# # ##.#### #o#',
                '#.# # ##.#### #.#',
                '#.# #.........#.#',
                '#.#. .##### # #.#',
                '#.###.#HHH# # #.#',
                '#.###.##-## # #.#',
                '#.....     .....#',
                '##### ### #.#####',
                '##### A## #.###D#',
                '##### ### #.....#',
                '#.....   ...###.#',
                '#.###.#####.###.#',
                '#....o#####.....#',
                '#################'
            ]
        }
    };

    return {worlds: [museum.world, greenhouse.world, stairs.world], acts: {...museum.acts, ...greenhouse.acts, ...stairs.acts}, layouts, museum, greenhouse, stairs};
});

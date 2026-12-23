/*
 * Worlds 7 to 9: the rule of each world, who walks there, and the bosses of 7-3 and 8-3. The last boss has its own file, maze-finale.js.
 * A world's rule is a set of hooks that pacman-core.js calls: placed (everybody is put back), tick (every moment), ate, arrived,
 * stride (how fast the runner goes), bump (somebody is about to catch it) and blocked (what the pilot must not walk into).
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports;
    const made = make(node ? require('./pacman-core.js') : root.PacmanCore, node ? require('./maze-ghosts.js') : root.MazeGhosts, node ? require('./maze-finale.js') : root.MazeFinale);
    if (node) module.exports = made; else root.MazeDreams = made;
})(typeof self !== 'undefined' ? self : this, function (core, known, finale) {
    'use strict';
    const {UP, DOWN, DX, DY} = core, {chaser, ambusher, flanker, shy} = known;
    const lost = game => game.boss.max - game.boss.hp;

    /* Leaves this tile now and turns up on another one a moment later; nobody can be caught on the way. */
    function leap(game, g, to, seconds, type) {
        Object.assign(g, {hop: {from: g.t, to, seconds}, hold: seconds, stun: seconds, turn: false});
        game.emit(type, {t: to, i: g.i});
    }
    /* Returns true while somebody is on the way. */
    function leaping(g, dt) {
        if (!g.hop) return false;
        if (g.hold <= 0) { g.hop = null; return false; } // a bright pellet called it back
        if (g.hold - dt <= 0) { g.t = g.hop.to; g.p = 0; g.hop = null; g.stun = 0; }
        return true;
    }
    const grounded = game => { for (const g of game.ghosts) g.hop = null; };

    /* ---------- World 7: the walls breathe ---------- */

    const GULP = 0.6; // how long the runner keeps its speed after a swallow
    const soft = {
        placed(game) { game.gulp = 0; game.swallowed = false; grounded(game); },
        tick(game, dt) {
            const {maze, pac} = game, at = pac.p > 0.5 ? maze.open[pac.t * 4 + pac.d] : pac.t, inside = maze.gate[at] === game.gate + 1;
            if (inside) { if (!game.swallowed) game.emit('swallow', {t: at}); game.gulp = GULP; }
            else { if (game.swallowed) game.emit('spat', {t: at}); game.gulp = Math.max(0, game.gulp - dt); }
            game.swallowed = inside;
        },
        stride: game => game.gulp > 0 ? 1.9 : 1,
        /* Out of a swallow like a cork: whoever stands there is bowled over. */
        bump(game, g) {
            if (game.gulp <= 0) return false;
            if (g.boss) { game.hurtBoss(g); return true; }
            Object.assign(g, {state: 'eyes', scared: false, turn: false, run: false, hold: 0, stun: 0, hop: null});
            game.addScore(200); game.emit('bowled', {points: 200, i: g.i, t: g.t});
            return true;
        }
    };

    /* ---------- World 8: you are not alone in your footsteps ---------- */

    const RATE = 120, KEEP = RATE * 45;
    const samples = seconds => Math.round(seconds * RATE);
    const footsteps = delays => ({
        placed(game) {
            grounded(game);
            game.steps = game.steps || {t: new Int16Array(KEEP), d: new Int8Array(KEEP), p: new Float32Array(KEEP), count: 0};
            game.steps.count = 0; game.lastDoor = -1;
            game.selves = delays.map((delay, i) => ({i, at: -samples(delay), t: 0, d: 0, p: 0, on: false, away: 0}));
        },
        tick(game, dt) {
            const {steps, pac, maze} = game, now = steps.count % KEEP, here = game.position(pac);
            steps.t[now] = pac.t; steps.d[now] = pac.d; steps.p[now] = pac.p; steps.count++;
            for (const self of game.selves) {
                if (game.frozen <= 0 && self.at < steps.count - 1) self.at++;
                if (self.at < 0) continue;
                const k = Math.max(self.at, steps.count - KEEP) % KEEP;
                self.t = steps.t[k]; self.d = steps.d[k]; self.p = steps.p[k];
                const there = game.position(self), gap = core.gap(maze, here.x, here.y, there.x, there.y);
                if (!self.on) {
                    if ((self.away -= dt) <= 0 && gap > 3) { self.on = true; game.emit('self', {t: self.t}); }
                    continue;
                }
                if (gap >= 0.55) continue;
                if (game.fright > 0) forget(game, self, 500);
                else if (game.shield) { game.shield = false; game.emit('shield', {t: self.t}); self.on = false; self.away = 5; }
                else { game.met = true; game.die(0); return; }
            }
        },
        arrived(game) { if (game.maze.portal[game.pac.t] >= 0) { game.lastDoor = game.pac.t; game.doorAt = game.time; } },
        blocked(game, t, n, seconds) {
            if (game.fright > seconds + 0.4) return false;
            const {steps} = game;
            for (const self of game.selves) {
                if (!self.on) continue;
                for (let early = -14; early <= 14; early += 7) {
                    const k = self.at + samples(seconds) + early;
                    if (k < 0 || k >= steps.count) continue;
                    const tile = steps.t[k % KEEP];
                    if (tile === n || (tile === t && early > -14)) return true;
                }
            }
            return false;
        }
    });
    function forget(game, self, points) {
        self.on = false; self.away = 9;
        if (points) game.addScore(points);
        game.emit('forgot-self', {t: self.t, points: points || undefined});
    }

    /* ---------- World 9: sound is light, and everybody listens ---------- */

    const hum = {
        placed(game) { game.maze.heard = game.pac.t; game.maze.quiet = 0; share(game); },
        tick(game, dt) { game.maze.quiet += dt; share(game); },
        ate(game, t) { game.maze.heard = t; game.maze.quiet = 0; share(game); }
    };
    /* With gates there are several mazes; all of them hear the same. */
    function share({maze}) { for (const other of maze.variants) { other.heard = maze.heard; other.quiet = maze.quiet; } }
    /* They go to the last sound. After a few seconds of silence they drift apart. */
    const listener = base => (maze, tile, pac, dir, lead, i) => maze.quiet > 3.5 ? maze.corners[(i + Math.floor(maze.quiet / 6)) & 3] : core.ghostTarget(maze, base, tile, maze.heard, dir, lead, false);

    /* ---------- Who lives there. look 11 and up are drawn in maze-dream-skin.js ---------- */

    const ghosts = {
        sheep: {
            key: 'sheep', name: 'Counted', nick: 'Number Nine', look: 11, note: 'Jumps the fences. Somebody is counting.', base: 0, speed: 0.92,
            think(game, g, dt) { if (!leaping(g, dt)) g.clock -= dt; },
            spot(game, g) {
                const {maze, pac} = game, x = g.t % maze.W, y = (g.t / maze.W) | 0;
                if (g.clock > 0 || g.stun > 0) return false;
                for (let d = 0; d < 4; d++) {
                    if (maze.open[g.t * 4 + d] >= 0) continue;
                    let to = -1;
                    for (let far = 2; far < 5 && to < 0; far++) { // the first floor behind the fence
                        const nx = x + far * DX[d], ny = y + far * DY[d];
                        if (nx < 1 || ny < 1 || nx >= maze.W - 1 || ny >= maze.H - 1) break;
                        if (maze.floor[maze.id(nx, ny)]) to = maze.id(nx, ny);
                    }
                    if (to < 0 || maze.gate[to] || maze.portal[to] >= 0) continue;
                    const far = maze.dist[to * maze.N + pac.t];
                    if (far < 3 || far + 3 > maze.dist[g.t * maze.N + pac.t]) continue;
                    g.clock = 4; leap(game, g, to, 0.7, 'hop');
                    return true;
                }
                return false;
            }
        },
        faller: {
            key: 'faller', name: 'Falling', nick: 'Downstairs', look: 12, note: 'Falls fast and climbs slowly. You know the dream.', base: 1, speed: 0.95,
            think(game, g) { g.boost = g.d === DOWN ? 1.4 : g.d === UP ? 0.62 : 1; }
        },
        molar: {
            key: 'molar', name: 'Molar', nick: 'Molly', look: 13, note: 'Puts teeth back where you have been.', base: 2, speed: 0.95,
            step(game, g) {
                const {maze} = game;
                if (g.state !== 'hunt' || g.scared || ++g.clock < 7 || (game.teeth || 0) >= 9 || maze.pellets[g.t] !== 1 || game.pellets[g.t]) return;
                g.clock = 0; game.teeth = (game.teeth || 0) + 1;
                game.pellets[g.t] = 1; game.left++; game.emit('tooth', {t: g.t});
            }
        },
        auntie: {
            key: 'auntie', name: 'Portrait', nick: 'Auntie', look: 14, note: 'Only moves while you move.', base: 0, speed: 1.06, restless: true,
            think(game, g) { g.watching = !game.pac.moving; if (g.watching) g.hold = 0.02; }
        },
        knock: {
            key: 'knock', name: 'Visitor', nick: 'Knock Knock', look: 15, note: 'Comes out of the door you used last. It is polite: it knocks.', base: 3, speed: 0.96,
            think(game, g, dt) {
                if (leaping(g, dt)) return;
                g.clock -= dt;
                const {maze, lastDoor: door} = game;
                if (g.clock > 0 || g.p !== 0 || g.stun > 0 || !(door >= 0) || game.time - game.doorAt < 1.2) return;
                const far = maze.dist[door * maze.N + game.pac.t];
                if (far < 4 || far + 4 > maze.dist[g.t * maze.N + game.pac.t]) return;
                game.lastDoor = -1; g.clock = 6; leap(game, g, door, 1.3, 'knock');
            }
        },
        almost: {key: 'almost', name: 'Almost You', nick: 'Almost You', look: 16, note: 'Goes where you are about to go. It has been practising.', base: 1, speed: 1},
        wasCinder: {key: 'wasCinder', name: 'Forgotten', nick: 'Cinder?', look: 17, note: 'It used to come straight at you. Now it only hears you.', target: listener(0)},
        wasViolet: {key: 'wasViolet', name: 'Forgotten', nick: 'Violet?', look: 18, note: 'It goes a little past the last sound, and listens.', target: listener(1)},
        wasMinty: {key: 'wasMinty', name: 'Forgotten', nick: 'Minty?', look: 19, note: 'It comes to the sound from the other side.', target: listener(2)},
        wasCustard: {key: 'wasCustard', name: 'Forgotten', nick: 'Custard?', look: 20, note: 'It cannot remember what it was afraid of.', target: listener(3)},
        choir: {
            key: 'choir', name: 'Choir', nick: 'Choir', look: 21, note: 'Sings. If you are close, everybody hears where you are.', target: listener(0), speed: 0.88, restless: true,
            think(game, g, dt) {
                if ((g.clock -= dt) > 0) return;
                g.clock = 5; const near = game.maze.dist[g.t * game.maze.N + game.pac.t] <= 6;
                if (near) { game.maze.heard = game.pac.t; game.maze.quiet = 0; share(game); }
                game.emit('sing', {t: g.t, near});
            }
        }
    };

    /* ---------- Their bosses ---------- */

    const bossOf = game => game.ghosts.find(g => g.boss);
    /* The way out of a swallow that is nearest to somebody waiting outside. */
    function mouth(game, from) {
        const {maze} = game, shut = game.gate + 1;
        let best = -1, least = 255;
        for (let t = 0; t < maze.N; t++) {
            if (maze.gate[t] !== shut) continue;
            for (let d = 0; d < 4; d++) {
                const n = maze.open[t * 4 + d];
                if (n < 0 || maze.gate[n] === shut) continue;
                const near = maze.dist[game.pac.t * maze.N + n];
                if (near <= 4 && maze.dist[from * maze.N + n] < least) { least = maze.dist[from * maze.N + n]; best = n; }
            }
        }
        return best;
    }
    const bosses = {
        awake: {
            key: 'awake', name: 'Wide Awake', nick: 'Wide Awake', look: 7, boss: true, hp: 3, speed: 0.84, restless: true, immune: true,
            note: 'It has not slept in years. Let a wall swallow you, and come out of it like a cork.',
            think(game, g, dt) {
                g.boost = 1 + 0.07 * lost(game);
                for (const maze of game.maze.variants) maze.mouth = game.swallowed ? mouth(game, g.t) : -1; // it waits where you will come out
                if (lost(game) && game.sight(g.t, game.pac.t, 12) >= 0) game.gateLeft -= dt * 0.6; // being stared at quickens the breath
            },
            target: (maze, tile, pac) => maze.mouth >= 0 ? maze.mouth : pac,
            fight: {
                goals(game) {
                    const {maze} = game, next = (game.gate + 1) % maze.variants.length + 1, out = [];
                    if (game.gateLeft < 2.6) for (let t = 0; t < maze.N; t++) if (maze.gate[t] === next) out.push(t);
                    return out;
                },
                /* For the tests: waits in a soft corridor until it closes, and comes out where the boss is. */
                autoplay: plain => game => {
                    const {maze, pac} = game, g = bossOf(game), next = (game.gate + 1) % maze.variants.length + 1, here = pac.t * 4;
                    const ways = [0, 1, 2, 3].filter(d => maze.next[here + d] >= 0), far = d => maze.dist[g.t * maze.N + maze.open[here + d]];
                    const stay = group => ways.find(d => maze.gate[maze.open[here + d]] === group);
                    if (game.gulp > 0 && g.stun <= 0) {
                        const near = ways.reduce((a, b) => far(b) < far(a) ? b : a);
                        return far(near) <= 5 || stay(game.gate + 1) === undefined ? near : stay(game.gate + 1);
                    }
                    if (maze.gate[pac.t] === next && game.gateLeft < 1.2 && maze.dist[g.t * maze.N + pac.t] > 2) return stay(next) ?? plain(game);
                    return plain(game);
                }
            }
        },
        stayed: {
            key: 'stayed', name: 'The One Who Stayed', nick: 'The One Who Stayed', look: 8, boss: true, hp: 3, speed: 0.82, base: 0, restless: true, immune: true,
            note: 'It always knows where you are. It never looks at where you were.',
            think(game, g) { g.boost = 1 + 0.06 * lost(game); },
            fight: {
                tick(game) {
                    const g = bossOf(game);
                    if (!g || g.state !== 'hunt' || g.stun > 0) return;
                    const at = game.position(g);
                    for (const self of game.selves) {
                        if (!self.on) continue;
                        const there = game.position(self);
                        if (core.gap(game.maze, at.x, at.y, there.x, there.y) > 0.9) continue;
                        forget(game, self, 0); game.hurtBoss(g);
                        return;
                    }
                }
            }
        },
        ...finale.bosses
    };

    /* ---------- The list ---------- */

    const WORLDS = [
        {name: 'Soft Hours', art: 'flesh', rule: 'soft', hint: 'The walls breathe. Let one swallow you: you come out fast, and nobody can stop you.', fruit: 'milk'},
        {name: 'Wrong Way Home', art: 'house', rule: 'selves', hint: 'Somebody is walking in your footsteps. Do not bump into yourself.', fruit: 'teacup'},
        {name: 'The Hum', art: 'hum', rule: 'hum', hint: 'Sound is light. Where the dots are gone, nobody hears you.', fruit: 'fork'}
    ];
    /* world, name, layout, cast, page colours, power-ups, how hard (0 to 1), hooks */
    const {sheep, faller, molar, auntie, knock, almost, wasCinder, wasViolet, wasMinty, wasCustard, choir} = ghosts;
    const LIST = [
        [6, 'Soft Hours', 'softhours', [chaser, sheep, faller, shy], ['#a8557f', '#ffe9c9'], ['shield', 'magnet'], 0.72, soft],
        [6, 'Deep Sleep', 'deepsleep', [chaser, sheep, molar, faller], ['#6a4bab', '#ffd0d8'], ['shield', 'freeze', 'double'], 0.85, soft],
        [6, 'Wide Awake', 'softhours', [bosses.awake, sheep, molar], ['#3b5ba5', '#ffd9a0'], null, 0.9, soft],
        [7, 'Wrong Way Home', 'wronghome', [chaser, auntie, knock, shy], ['#5f7f35', '#ffcf8a'], ['shield', 'magnet'], 0.7, footsteps([8])],
        [7, 'Nobody\u2019s Kitchen', 'nobodyskitchen', [almost, auntie, knock, flanker], ['#2a7f7c', '#ffb3a0'], ['shield', 'freeze', 'double'], 0.8, footsteps([7, 15])],
        [7, 'Welcome Back', 'wronghome', [bosses.stayed, auntie], ['#96622a', '#9fe0ff'], null, 0.85, footsteps([5, 11])],
        [8, 'The Hum', 'hum', [wasCinder, wasViolet, wasCustard, choir], ['#4b4b66', '#f0f0ff'], ['shield', 'magnet'], 0.8, hum],
        [8, 'All of It at Once', 'allatonce', [wasCinder, wasMinty, choir, wasViolet, wasCustard], ['#5c2f86', '#7fffd0'], ['shield', 'freeze', 'double'], 0.9, hum],
        [8, 'Everything You Ate', 'hollow', [bosses.everything], ['#7a1222', '#ffc2b0'], null, 1, {art: 'hollow'}]
    ];
    const together = (rule, fight) => {
        const both = {...rule, ...fight};
        if (rule.tick && fight.tick) both.tick = (game, dt) => { rule.tick(game, dt); if (game.state === 'play') fight.tick(game, dt); };
        return both;
    };
    return {WORLDS, LIST, ghosts, bosses, together, mouth};
});

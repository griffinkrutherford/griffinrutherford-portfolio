/*
 * Six bosses. None of them loses health to luck: each has one weakness that the maze itself provides.
 * A boss is a ghost kind with boss: true. fight holds what its stage adds: floor marks, what they do, a clock,
 * and goals, the tiles the self-playing pilot walks to when it fights (tests use it to prove that every boss can be beaten).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazeBosses = make(root.PacmanCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const lost = game => game.boss.max - game.boss.hp; // health lost so far: 0, 1 or 2 are the three phases
    const bosses = game => game.ghosts.filter(g => g.boss);
    /* Marks given for the left half of a maze and repeated on the right. */
    const mirrored = (maze, spots) => spots.flatMap(([x, y, more]) => {
        const make = at => ({t: maze.nearest[maze.id(at, y)], ...(more ? more(maze, at === x ? v => v : v => maze.W - 1 - v) : {})});
        return x === (maze.W - 1) / 2 ? [make(x)] : [make(x), make(maze.W - 1 - x)];
    });
    const powers = game => { const out = []; for (let t = 0; t < game.maze.N; t++) if (game.pellets[t] === 2) out.push(t); return out; };
    
    /* Crouch, then charge in a straight line at whoever is in sight. */
    function charge(game, g, {rest, tell, boost}) {
        const way = g.clock > 0 || g.stun > 0 ? -1 : game.sight(g.t, game.pac.t, 14);
        if (way < 0) return false;
        Object.assign(g, {d: way, hold: tell, run: true, boost, clock: rest, turn: false});
        game.emit('tell', {i: g.i});
        return true;
    }

    return {
        landlord: {
            key: 'landlord', name: 'The Landlord', nick: 'The Landlord', look: 0, boss: true, hp: 3, speed: 0.84, base: 0, restless: true,
            note: 'The rent is due. Eat a bright pellet, then bite back.',
            think(game, g, dt) {
                g.boost = g.run ? g.boost : 1 + 0.07 * lost(game);
                g.clock -= dt;
            },
            spot: (game, g) => lost(game) > 0 && charge(game, g, {rest: 6 - lost(game), tell: 0.7, boost: 1.7}),
            crash(game, g) { g.hold = 0.8; },
            caught(game, g) { game.hurtBoss(g); return true; },
            fight: {goals: game => bosses(game)[0].scared ? [bosses(game)[0].t] : powers(game)}
        },
        avalanche: {
            key: 'avalanche', name: 'Avalanche', nick: 'Avalanche', look: 1, boss: true, hp: 3, speed: 0.72, base: 0, restless: true, immune: true,
            note: 'Rolls where it sees you and cannot stop. Make it hit the icicles.',
            think(game, g, dt) {
                g.boost = g.run ? g.boost : 1 + 0.08 * lost(game);
                g.clock -= dt;
            },
            spot: (game, g) => charge(game, g, {rest: 1.2, tell: 0.75 - 0.1 * lost(game), boost: 2.5}),
            crash(game, g) {
                const mark = game.marks.find(m => m.t === g.t && !m.on);
                g.hold = 1; game.emit('crash', {t: g.t});
                if (mark) { mark.on = true; mark.left = 9; game.hurtBoss(g); }
            },
            fight: {
                marks: maze => mirrored(maze, maze.W === 27 ? [[1, 1], [1, 14], [5, 14], [9, 14]] : [[1, 1], [1, 19], [3, 19], [1, 14]]),
                goals: game => game.marks.filter(m => !m.on).map(m => m.t)
            }
        },
        mothership: {
            key: 'mothership', name: 'The Mothership', nick: 'The Mothership', look: 2, boss: true, hp: 3, speed: 0.86, restless: true, immune: true,
            note: 'It eats light. Light every lamp at once and it cannot see: bite it then.',
            think(game, g) {
                g.boost = 1 + 0.06 * lost(game);
                // Drawn to the lamp that was lit last, and puts it out.
                const lit = game.marks.filter(m => m.on).sort((a, b) => b.left - a.left)[0];
                game.maze.lamp = lit && game.marks.some(m => !m.on) ? lit.t : -1;
            },
            target: (maze, tile, pac) => maze.lamp >= 0 ? maze.lamp : pac,
            step(game, g) {
                const mark = game.marks.find(m => m.t === g.t && m.on);
                if (mark && !g.scared) { mark.on = false; mark.left = 0; game.emit('snuff', {t: g.t}); }
            },
            caught(game, g) { game.fright = 0; for (const m of game.marks) { m.on = false; m.left = 0; } game.hurtBoss(g); return true; },
            fight: {
                marks: maze => mirrored(maze, maze.W === 27 ? [[1, 5], [13, 12]] : [[1, 5], [8, 15]]),
                onMark(game, mark) {
                    const [g] = bosses(game);
                    if (g.scared || g.stun > 0 || mark.on) return;
                    mark.on = true; mark.left = 16 - lost(game); game.emit('lamp', {t: mark.t});
                    if (game.marks.some(m => !m.on)) return;
                    game.fright = 6.5; game.combo = 0; game.light = 5.5;
                    Object.assign(g, {scared: true, hold: 6.5, turn: false});
                    game.emit('dazzle');
                },
                goals: game => { const [g] = bosses(game); return g.scared ? [g.t] : game.marks.filter(m => !m.on).map(m => m.t); }
            }
        },
        foreman: {
            key: 'foreman', name: 'The Foreman', nick: 'The Foreman', look: 3, boss: true, hp: 3, speed: 0.86, base: 0, restless: true, immune: true,
            note: 'Never pull a lever while he stands under the press. He would hate that.',
            think(game, g, dt) {
                g.boost = 1 + 0.07 * lost(game);
                if (lost(game) && (g.clock -= dt) <= 0) { g.clock = 9 - lost(game) * 2; game.beltFlip = !game.beltFlip; game.emit('belts'); }
            },
            fight: {
                // Every lever drops the presses in its own stretch of corridor, after a moment's warning.
                marks: maze => {
                    const row = (y, from, to) => (m, side) => ({zone: Array.from({length: to - from + 1}, (_, i) => m.id(side(from + i), y))});
                    return mirrored(maze, maze.W === 27 ? [[1, 4, row(4, 2, 7)], [8, 14, row(14, 3, 6)]] : [[1, 4, row(4, 3, 6)], [1, 17, row(17, 3, 6)]]);
                },
                onMark(game, mark) {
                    if (mark.on || game.press > 0) return;
                    mark.on = true; mark.left = 6; game.press = 0.7; game.zone = mark.zone; game.emit('press-warn', {t: mark.t});
                },
                tick(game, dt) {
                    if (game.press <= 0 || (game.press -= dt) > 0) return;
                    game.press = 0; game.emit('press', {t: game.zone[0]});
                    const under = e => game.zone.includes(e.t) || (e.p > 0.4 && game.zone.includes(game.maze.open[e.t * 4 + e.d]));
                    for (const g of game.ghosts) {
                        if (g.state !== 'hunt' || !under(g)) continue;
                        if (g.boss) game.hurtBoss(g); else { g.state = 'eyes'; g.scared = false; }
                    }
                    if (game.state === 'play' && under(game.pac)) game.die(0);
                },
                danger: (game, tile) => game.zone.includes(tile),
                goals: game => {
                    // Walk away from the press, with him behind.
                    const [g] = bosses(game), {maze} = game, ready = game.marks.filter(m => !m.on);
                    const close = ready.filter(m => m.zone.some(t => maze.dist[g.t * maze.N + t] <= 2) || maze.dist[g.t * maze.N + game.pac.t] > 7);
                    return (close.length ? close : ready).map(m => m.t);
                }
            }
        },
        sun: {
            key: 'sun', name: 'The Eclipse', nick: 'Sol', look: 4, boss: true, hp: 3, speed: 0.86, base: 0, restless: true, twin: true,
            note: 'Two of them, one health bar. Bite both on a single bright pellet.',
            think(game, g) { g.boost = 1 + 0.06 * lost(game); }, caught: half,
            fight: {goals: game => { const open = bosses(game).filter(g => g.scared); return open.length ? open.map(g => g.t) : powers(game); }}
        },
        moon: {
            key: 'moon', name: 'The Eclipse', nick: 'Luna', look: 5, boss: true, hp: 3, speed: 0.86, restless: true, twin: true, note: '',
            target: (maze, tile, pac) => maze.nearest[((pac / maze.W) | 0) * maze.W + maze.W - 1 - pac % maze.W],
            think(game, g) { g.boost = 1 + 0.06 * lost(game); }, caught: half
        },
        clock: {
            key: 'clock', name: 'Old Father Tick', nick: 'Old Father Tick', look: 6, boss: true, hp: 4, speed: 0.88, base: 0, restless: true, immune: true,
            note: 'He stops to wind every gate he walks through. Have one close on him.',
            think(game, g) { g.boost = 1 + 0.06 * lost(game); },
            step(game, g) { if (game.maze.gate[g.t] && g.stun <= 0) { g.hold = 1.5; game.emit('wind', {t: g.t}); } },
            fight: {
                onGate(game, closed) {
                    const [g] = bosses(game), {maze} = game, next = maze.open[g.t * 4 + g.d];
                    if (g.stun <= 0 && (maze.gate[g.t] === closed || (g.p > 0.3 && maze.gate[next] === closed))) game.hurtBoss(g);
                },
                goals: game => {
                    // Stand on the far side of a gate that is about to close.
                    const {maze} = game, closing = (game.gate ^ 1) + 1, out = [];
                    for (let t = 0; t < maze.N; t++) if (maze.gate[t] === closing) for (let d = 0; d < 4; d++) { const n = maze.open[t * 4 + d]; if (n >= 0) out.push(n); }
                    return out;
                }
            }
        }
    };

    function half(game, g) {
        g.half = true; g.scared = false; g.run = false; g.hold = g.stun = game.fright;
        game.emit('half', {i: g.i, t: g.t});
        if (bosses(game).every(other => other.half)) { game.fright = 0; game.ghosts.forEach(other => { other.scared = false; }); game.hurtBoss(g); }
        return true;
    }
});

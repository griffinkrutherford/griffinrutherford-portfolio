/*
 * Six bosses. All of them are beaten in the same way: take a token, and snap while the boss is wrapped in foil. The tokens come back.
 * What makes each one different is how it hunts, and what in its maze leaves it dazed: an easy bite, but never a needed one.
 * A boss is a ghost kind with boss: true. fight holds what its stage adds: floor marks, what they do and a clock.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazeBosses = make(root.PacmanCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const anger = game => 2 * (game.boss.max - game.boss.hp) / (game.boss.max - 1); // 0 at first, 2 before the last bite
    const bosses = game => game.ghosts.filter(g => g.boss);
    /* Marks given for the left half of a maze and repeated on the right. */
    const mirrored = (maze, spots) => spots.flatMap(([x, y, more]) => {
        const make = at => ({t: maze.nearest[maze.id(at, y)], ...(more ? more(maze, at === x ? v => v : v => maze.W - 1 - v) : {})});
        return x === (maze.W - 1) / 2 ? [make(x)] : [make(x), make(maze.W - 1 - x)];
    });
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
            acts: [['roll', {look: 'penny', speed: 7.5}], ['rain', {look: 'notice', stay: 0.6}, 0.8]], rest: 4.9,
            note: 'The rent is due. Take a token: he is wrapped in foil. Then snap.',
            think(game, g, dt) {
                g.boost = g.run ? g.boost : 1 + 0.07 * anger(game);
                g.clock -= dt;
            },
            spot: (game, g) => anger(game) > 0 && charge(game, g, {rest: 6 - anger(game), tell: 0.7, boost: 1.7}),
            crash(game, g) { game.daze(g, 1.2); }, fight: {}
        },
        avalanche: {
            key: 'avalanche', name: 'Avalanche', nick: 'Avalanche', look: 1, boss: true, hp: 4, speed: 0.72, base: 0, restless: true,
            acts: [['both', {look: 'snowball', speed: 7.5}], ['line', {look: 'frost', stay: 0.7}]], rest: 4.5,
            note: 'Take a token, then snap. An icicle on its head keeps it still for you.',
            think(game, g, dt) {
                g.boost = g.run ? g.boost : 1 + 0.08 * anger(game);
                g.clock -= dt;
            },
            spot: (game, g) => charge(game, g, {rest: 1.2, tell: 0.75 - 0.1 * anger(game), boost: 2.5}),
            crash(game, g) {
                const mark = game.marks.find(m => m.t === g.t && !m.on);
                g.hold = 1; game.emit('crash', {t: g.t});
                if (mark) { mark.on = true; mark.left = 9; game.daze(g, 5); }
            },
            fight: {
                marks: maze => mirrored(maze, maze.W === 27 ? [[1, 1], [1, 14], [5, 14], [9, 14]] : [[1, 1], [1, 19], [3, 19], [1, 14]])
            }
        },
        mothership: {
            key: 'mothership', name: 'The Mothership', nick: 'The Mothership', look: 2, boss: true, hp: 4, speed: 0.86, restless: true,
            acts: [['beam', {look: 'beam', reach: 9, tell: 1.1}], ['puddle', {look: 'dust', stay: 6}], ['wave', {look: 'ring', reach: 4}]], rest: 4.2,
            note: 'It eats light. Take a token, then snap. Lighting every lamp blinds it too.',
            think(game, g) {
                g.boost = 1 + 0.06 * anger(game);
                // Drawn to the lamp that was lit last, and puts it out.
                const lit = game.marks.filter(m => m.on).sort((a, b) => b.left - a.left)[0];
                game.maze.lamp = lit && game.marks.some(m => !m.on) ? lit.t : -1;
            },
            target: (maze, tile, pac) => maze.lamp >= 0 ? maze.lamp : pac,
            step(game, g) {
                const mark = game.marks.find(m => m.t === g.t && m.on);
                if (mark && !g.scared) { mark.on = false; mark.left = 0; game.emit('snuff', {t: g.t}); }
            },
            bitten(game) { for (const m of game.marks) { m.on = false; m.left = 0; } },
            fight: {
                marks: maze => mirrored(maze, maze.W === 27 ? [[1, 5], [13, 12]] : [[1, 5], [8, 15]]),
                onMark(game, mark) {
                    const [g] = bosses(game);
                    if (g.daze > 0 || g.stun > 0 || mark.on) return;
                    mark.on = true; mark.left = 16 - anger(game); game.emit('lamp', {t: mark.t});
                    if (game.marks.some(m => !m.on)) return;
                    game.stage.attacks?.clear(game); // like a bright pellet: nothing she had begun still strikes
                    game.fright = 6.5; game.combo = 0; game.light = 5.5;
                    Object.assign(g, {scared: true, hold: 0, daze: 6.5, turn: false});
                    game.emit('dazzle');
                }
            }
        },
        foreman: {
            key: 'foreman', name: 'The Foreman', nick: 'The Foreman', look: 3, boss: true, hp: 5, speed: 0.86, base: 0, restless: true,
            acts: [['roll', {look: 'rivet', speed: 9, tell: 0.8}], ['wave', {look: 'quake', reach: 4, tell: 1.1}], ['rain', {look: 'rivet', stay: 0.4}, 0.8]], rest: 4.2,
            note: 'Take a token, then snap. A lever drops the press and flattens him for a while.',
            think(game, g, dt) {
                g.boost = 1 + 0.07 * anger(game);
                if (anger(game) && (g.clock -= dt) <= 0) { g.clock = 9 - anger(game) * 2; game.beltFlip = !game.beltFlip; game.emit('belts'); }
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
                        if (g.boss) game.daze(g, 5); else { g.state = 'eyes'; g.scared = false; }
                    }
                    if (game.state === 'play' && under(game.pac)) game.die(0);
                },
                danger: (game, tile) => game.zone.includes(tile)
            }
        },
        sun: {
            key: 'sun', name: 'The Eclipse', nick: 'Sol', look: 4, boss: true, hp: 5, speed: 0.86, base: 0, restless: true,
            acts: [['star', {look: 'flare', reach: 4, stay: 0.5, tell: 1.1}], ['roll', {look: 'ember', speed: 8}]], rest: 4.9,
            note: 'Two of them, one health bar. Take a token, then snap at either one.',
            think(game, g) { g.boost = 1 + 0.06 * anger(game); }, fight: {}
        },
        moon: {
            key: 'moon', name: 'The Eclipse', nick: 'Luna', look: 5, boss: true, hp: 5, speed: 0.86, restless: true, acts: [['leap', {tell: 1.3}], ['puddle', {look: 'tide', stay: 6}]], rest: 5.6,
            note: '',
            target: (maze, tile, pac) => maze.nearest[((pac / maze.W) | 0) * maze.W + maze.W - 1 - pac % maze.W],
            think(game, g) { g.boost = 1 + 0.06 * anger(game); }
        },
        clock: {
            key: 'clock', name: 'Old Father Tick', nick: 'Old Father Tick', look: 6, boss: true, hp: 5, speed: 0.88, base: 0, restless: true,
            acts: [['star', {look: 'hand', reach: 5, tell: 0.9, turn: 0.45, stay: 0.4}, 1], ['roll', {look: 'pendulum', speed: 7, bounces: 3}]], rest: 4.5,
            note: 'Take a token, then snap. A gate that shuts on him holds him for you.',
            think(game, g) { g.boost = 1 + 0.06 * anger(game); },
            step(game, g) { if (game.maze.gate[g.t] && g.stun <= 0) { g.hold = 1.5; game.emit('wind', {t: g.t}); } },
            fight: {
                onGate(game, closed) {
                    const [g] = bosses(game), {maze} = game, next = maze.open[g.t * 4 + g.d];
                    if (g.stun <= 0 && (maze.gate[g.t] === closed || (g.p > 0.3 && maze.gate[next] === closed))) game.daze(g, 4);
                }
            }
        }
    };
});

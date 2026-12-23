/*
 * The ghosts of the other worlds, next to the four in pacman-core.js. A kind has a look (its sprite in maze-art.js), a target
 * and, if it does more than walk, think() for every moment it hunts, spot() before it picks a way, step() for every tile and crash() at the end of a charge.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazeGhosts = make(root.PacmanCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const [chaser, ambusher, flanker, shy] = core.KINDS;
    const about = (kind, nick, note) => ({...kind, nick, note});
    const kinds = {
        chaser: about(chaser, 'Cinder', 'Comes straight at you.'),
        ambusher: about(ambusher, 'Violet', 'Aims four tiles ahead of you.'),
        flanker: about(flanker, 'Minty', 'Closes in from the other side.'),
        shy: about(shy, 'Custard', 'Loses its nerve up close.'),
        echo: {
            key: 'echo', name: 'Mirror', nick: 'Echo', look: 4, note: 'Does what you do, on the other side of the maze.', restless: true, speed: 1.05,
            target: (maze, tile, pac) => maze.nearest[((pac / maze.W) | 0) * maze.W + maze.W - 1 - pac % maze.W]
        },
        mason: {
            key: 'mason', name: 'Mason', nick: 'Brix', look: 5, note: 'Leaves bricks behind. You can chew through them, slowly.', base: 1, speed: 0.95,
            step(game, g) {
                const {maze} = game;
                if (g.state !== 'hunt' || g.scared || ++g.clock < 6 || game.bricks.length >= 3) return;
                const t = maze.open[g.t * 4 + core.reverse(g.d)];
                if (t < 0 || t === game.pac.t || maze.gate[t] || maze.portal[t] >= 0 || maze.tunnel[t] || maze.ice[t] || t === maze.fruit || game.pellets[t] === 2) return;
                g.clock = 0;
                if (!game.bricks.some(b => b.t === t)) { game.bricks.push({t, left: 7}); game.emit('brick-laid', {t}); }
            }
        },
        peep: {
            key: 'peep', name: 'Bashful', nick: 'Peep', look: 6, note: 'Stands still while you look at it. Do not look away.', base: 0, speed: 1.1, restless: true,
            think(game, g) {
                g.seen = game.sight(game.pac.t, g.t, 12) === game.pac.d;
                if (g.seen) g.hold = 0.02;
            }
        },
        twofer: {
            key: 'twofer', name: 'Splitter', nick: 'Twofer', look: 7, note: 'Splits in two for every hunt and joins up again to rest.', base: 0, corner: 2,
            think(game, g) {
                const other = game.ghosts[g.i + 1], close = other.state === 'hunt' && game.maze.dist[g.t * game.maze.N + other.t] <= 1;
                if (game.scatter()) { if (close) { other.state = 'gone'; g.small = false; game.emit('merge', {t: g.t}); } }
                else if (other.state === 'gone' && !g.turn && g.p < 0.5) {
                    Object.assign(other, {state: 'hunt', t: g.t, d: g.d, p: g.p, scared: false, turn: false, hold: 0.3, run: false, stun: 0, small: true});
                    g.small = true; game.emit('split', {t: g.t});
                }
            }
        },
        other: {key: 'other', name: 'Splitter', nick: 'The Other One', look: 7, base: 1, corner: 2, partner: true, speed: 0.97},
        bolt: {
            key: 'bolt', name: 'Sprinter', nick: 'Bolt', look: 8, note: 'Crouches when it sees you, then bolts in a straight line.', base: 3, speed: 0.92,
            think(game, g, dt) { g.clock -= dt; },
            spot(game, g) {
                const way = g.clock > 0 ? -1 : game.sight(g.t, game.pac.t, 9);
                if (way < 0) return false;
                Object.assign(g, {d: way, hold: 0.55, run: true, boost: 1.9, clock: 4, turn: false});
                game.emit('tell', {i: g.i});
                return true;
            },
            crash(game, g) { g.hold = 0.45; }
        },
        doze: {
            key: 'doze', name: 'Sleeper', nick: 'Doze', look: 9, note: 'Sleeps until you come near, then is in a very bad mood.', base: 0, speed: 1.08, restless: true,
            think(game, g, dt) {
                const near = game.maze.dist[g.t * game.maze.N + game.pac.t] <= 5;
                if (near) { if (g.clock <= 0) { g.hold = 0.4; game.emit('tell', {i: g.i}); } g.clock = 5; }
                else g.clock -= dt;
                g.asleep = g.clock <= 0;
                if (g.asleep) g.hold = 0.02;
            }
        },
        moth: {
            key: 'moth', name: 'Guard', nick: 'Mothball', look: 10, note: 'Circles the bright pellet you are nearest to.', restless: true,
            think(game) {
                const {maze, pellets, pac} = game;
                let best = 7;
                maze.glow = -1;
                for (let t = 0; t < maze.N; t++) if (pellets[t] === 2 && maze.dist[pac.t * maze.N + t] < best) { best = maze.dist[pac.t * maze.N + t]; maze.glow = t; }
            },
            target: (maze, tile, pac, dir) => maze.glow >= 0 ? maze.glow : core.ghostTarget(maze, 1, tile, pac, dir, pac, false)
        }
    };
    return kinds;
});

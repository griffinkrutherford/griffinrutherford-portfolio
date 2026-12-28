/*
 * Something new and tempting every 15 to 25 seconds of a long level, never explained and never needed: a silver coin that rolls away,
 * a trail that fades, a magpie that carries something off, a door in the wall. Pure rules; drawn by js/maze-minis-view.js.
 * game.lure is the one that is there now: {kind, t, d, p, left}. A world may bring kinds of its own in stage.lures, each like the ones below.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazeLures = make(root.PacmanCore);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (core) {
    'use strict';
    const {reverse} = core, FIRST = 7, EVERY = 15, MORE = 6; // seconds
    const far = (maze, a, b) => maze.dist[a * maze.N + b];
    const free = (game, low, high, rnd) => { // a tile that is neither near nor out of reach
        const {maze, pac} = game; let t = -1;
        for (let k = 0; k < 60; k++) { t = (rnd() * maze.N) | 0; const way = far(maze, pac.t, t); if (maze.floor[t] && !maze.house[t] && maze.portal[t] < 0 && way >= low && way <= high) return t; }
        return -1;
    };
    /* Rolls on by itself; away from the runner when it can. */
    function roll(game, one, dt, rnd) {
        const {maze, pac} = game; one.p += one.speed * dt;
        while (one.p >= 1) {
            one.p--; one.t = maze.next[one.t * 4 + one.d]; let best = -1, high = -1;
            for (let d = 0; d < 4; d++) { const n = maze.next[one.t * 4 + d]; if (n < 0 || maze.portal[n] >= 0 || d === reverse(one.d)) continue; const w = Math.min(9, far(maze, pac.t, n)) + rnd() * 3; if (w > high) { high = w; best = d; } }
            one.d = best < 0 ? reverse(one.d) : best;
        }
    }
    const start = (game, t) => [0, 1, 2, 3].find(d => game.maze.next[t * 4 + d] >= 0 && game.maze.portal[game.maze.next[t * 4 + d]] < 0) ?? -1;
    const touched = (game, one) => { const a = game.position(game.pac), b = game.position(one); return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.8; };
    const mover = (speed, left, got) => ({
        place(game, rnd) { const t = free(game, 6, 12, rnd), d = t < 0 ? -1 : start(game, t); return d < 0 ? null : {t, d, p: 0, left, speed}; },
        tick(game, one, dt, rnd) { roll(game, one, dt, rnd); if (!touched(game, one)) return false; got(game, one, rnd); return true; }
    });

    const KINDS = {
        silver: mover(4.6, 13, game => game.reward(1000, 'silver')),
        /* What it carries is a real find: the level's own power-ups. */
        magpie: mover(5.2, 14, (game, one, rnd) => { const items = game.stage.items || ['shield']; game.find(items[(rnd() * items.length) | 0]); }),
        trail: {
            place(game, rnd) {
                const {maze} = game; let t = free(game, 3, 8, rnd), d = t < 0 ? -1 : start(game, t); if (d < 0) return null;
                const coins = [t];
                while (coins.length < 9) { const ways = [0, 1, 2, 3].filter(e => e !== reverse(d) && maze.next[t * 4 + e] >= 0 && maze.portal[maze.next[t * 4 + e]] < 0 && !coins.includes(maze.next[t * 4 + e])); if (!ways.length) break; d = ways.includes(d) && rnd() < 0.7 ? d : ways[(rnd() * ways.length) | 0]; t = maze.next[t * 4 + d]; coins.push(t); }
                return coins.length < 6 ? null : {t: coins[0], d: 0, p: 0, left: 13, coins, taken: 0};
            },
            tick(game, one) {
                const i = one.coins.indexOf(game.pac.t); if (i < 0) return false;
                one.coins.splice(i, 1); one.taken++; one.t = one.coins[0] ?? one.t;
                if (one.coins.length) { game.reward(20 * one.taken, 'trail'); return false; }
                game.reward(1000, 'trail-done'); return true;
            }
        },
        /* A way through the walls, as long as it stands open; it never lets anybody out beside a neighbor. */
        door: {
            quiet: true, // not while a mini boss is about
            place(game, rnd) {
                const {maze} = game, t = free(game, 4, 9, rnd); if (t < 0) return null;
                for (let k = 0; k < 40; k++) { const to = free(game, 8, 30, rnd); if (to >= 0 && far(maze, t, to) > 13) return {t, d: 0, p: 0, left: 15, to, rest: 0}; }
                return null;
            },
            tick(game, one, dt) {
                const {pac, maze} = game; one.rest = Math.max(0, one.rest - dt); if (pac.t !== one.t && pac.t !== one.to) { one.away = true; return false; }
                if (!one.away || one.rest > 0 || pac.p > 0.3) return false;
                const out = pac.t === one.t ? one.to : one.t; if (game.ghosts.some(g => g.state !== 'house' && far(maze, g.t, out) < 5)) return false;
                pac.t = out; pac.p = 0; one.away = false; one.rest = 1; if (!one.used) { one.used = true; game.reward(300, 'door'); } else game.emit('door', {t: out});
                return false;
            }
        }
    };
    const ORDER = ['silver', 'door', 'trail', 'magpie'];

    /* One clock for all of them. Treats and power-ups count too: whatever appears, the next thing waits its time. */
    function step(game, dt, rnd) {
        const clock = game.luring, kindOf = kind => game.stage.lures?.[kind] || KINDS[kind];
        clock.wait -= dt;
        if (game.lure) {
            const one = game.lure; one.left -= dt;
            if (kindOf(one.kind).tick(game, one, dt, rnd)) game.lure = null; else if (one.left <= 0) { game.lure = null; game.emit('lure-gone', {t: one.t}); }
            return;
        }
        if (game.fruit || game.item) { clock.wait = Math.max(clock.wait, 6); return; }
        if (game.boss || game.way >= 0 || clock.wait > 0) return;
        const names = [...ORDER, ...Object.keys(game.stage.lures || {})], kind = names[clock.n++ % names.length]; if (game.mini && kindOf(kind).quiet) return;
        const one = kindOf(kind).place(game, rnd); if (!one) return;
        game.lure = {kind, ...one}; clock.wait = EVERY + rnd() * MORE; game.emit('lure', {kind, t: one.t});
    }
    return {KINDS, step, fresh: n => ({wait: FIRST, n})};
});

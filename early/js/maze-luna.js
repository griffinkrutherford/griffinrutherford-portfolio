/*
 * Good Girl: Luna from Lune Synth trots along for a while. Pure logic, called by pacman-core.js through options.luna; maze-luna-look.js draws her.
 * Her helmet lies where the power-ups lie, about once a world, never on the first level, and always on the last one.
 *   gather  she picks up coins near the runner. Each counts at once, exactly as if the runner had taken it.
 *   bark    one bark, once, turns a neighbour round that comes too close
 *   token   against a boss: when no brass token is near, she carries one over and puts it down. Taking it is up to the runner.
 * Nobody can catch her and she stands in nobody's way. A token she carries is taken off the count and put back on it, so the level always ends.
 */
(function (root, make) {
    const made = make(typeof module === 'object' && module.exports ? require('./pacman-core.js') : root.PacmanCore);
    if (typeof module === 'object' && module.exports) module.exports = made; else root.MazeLuna = made;
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const SECONDS = 12, WAVE = 1.5, PACE = 1.45, CHANCE = 0.4, LEASH = 6, FAR = 7, NEAR = 3, BARK = 4, BOSS_WAIT = 14;
    const LINE = 'you brought a dog. may it stay?';

    /* Does she come on this level? Decided once, by the seed, with her own dice. */
    function comes(stage, seed) {
        if (!stage || !stage.index || stage.id === '256') return false;
        return !!stage.finale || core.random(seed ^ 0x10a5)() < CHANCE;
    }

    function create(game, {seed = 1}) {
        const stage = game.stage.whole || game.stage, here = comes(stage, seed), luna = game.luna = {on: false, left: 0, bye: 0, t: 0, d: 3, p: 0, moving: false, bark: 0, happy: 0, carries: -1};
        let shown = false, barked = false, told = false, waited = 0;

        /* Everybody is put back, or the coins are. What she carries goes back where she found it. */
        function placed() { drop(luna.carries); luna.on = false; luna.bye = 0; }
        function drop(t) {
            if (luna.carries < 0) return;
            luna.carries = -1;
            if (!game.pellets[t]) game.left++;
            game.pellets[t] = 2;
        }
        const due = () => here && !shown;
        function show() { shown = true; return 'luna'; }
        function join() {
            Object.assign(luna, {on: true, left: SECONDS, bye: 0, t: game.pac.t, d: game.pac.d, p: 0, moving: false, bark: 0, happy: 1, carries: -1});
            barked = false; game.addScore(500);
        }

        const plain = t => { const m = game.maze; return m.floor[t] && !m.gate[t] && !m.tunnel[t] && !m.ice[t] && !m.belt[t] && !m.key[t] && m.portal[t] < 0; };
        const errand = () => game.boss && !game.spent && game.fright <= 0;
        function goal() {
            const {maze, pac, pellets} = game, {N, dist} = maze, me = luna.t * N, him = pac.t * N;
            if (errand()) {
                if (luna.carries >= 0) return pac.t;
                let best = -1, least = 255, near = false;
                for (let t = 0; t < N; t++) if (pellets[t] === 2) { if (dist[him + t] < FAR) near = true; if (dist[me + t] < least) { least = dist[me + t]; best = t; } }
                if (!near && best >= 0) return best;
            }
            let best = -1, least = 99;
            for (let t = 0; t < N; t++) {
                if (pellets[t] !== 1 || dist[him + t] > LEASH) continue;
                const cost = dist[me + t] + (dist[him + t] < 2 ? 4 : 0); // what lies at the runner's feet is the runner's
                if (cost < least) { least = cost; best = t; }
            }
            if (best >= 0) return best;
            let t = pac.t;
            for (let k = 0; k < 2; k++) { const n = maze.next[t * 4 + pac.d]; if (n < 0) break; t = n; }
            if (t !== pac.t) return t;
            for (let d = 0; d < 4; d++) { const n = maze.next[t * 4 + ((pac.d + 2 + d) & 3)]; if (n >= 0) return n; } // it stands still: she sits down next to it
            return t;
        }
        function arrived() {
            const {maze, pac, pellets} = game, t = luna.t;
            if (pellets[t] === 1) { game.eat(t); luna.happy = 0.3; game.emit('luna-coin', {t}); }
            if (!errand()) return;
            const gap = maze.dist[pac.t * maze.N + t];
            if (luna.carries >= 0) { if (gap > 0 && gap <= NEAR && !pellets[t] && plain(t)) { drop(t); luna.happy = 1; game.emit('luna-token', {t}); } return; }
            if (pellets[t] === 2 && gap >= FAR) { pellets[t] = 0; game.left--; luna.carries = t; }
        }
        function walk(dt) {
            let time = dt;
            while (time > 1e-9) {
                const {maze} = game;
                if (luna.p === 0) {
                    const to = goal();
                    let way = -1, least = to === luna.t ? -1 : 255;
                    for (let d = 0; d < 4; d++) { const n = maze.next[luna.t * 4 + d]; if (n >= 0 && maze.dist[n * maze.N + to] < least) { least = maze.dist[n * maze.N + to]; way = d; } }
                    if (way < 0) { luna.moving = false; return; }
                    luna.d = way; luna.moving = true;
                }
                const speed = game.rules.pacSpeed * PACE, move = Math.min(speed * time, 1 - luna.p);
                luna.p += move; time -= move / speed;
                if (luna.p >= 1 - 1e-9) { luna.t = maze.open[luna.t * 4 + luna.d]; luna.p = 0; arrived(); if (game.state !== 'play') return; }
            }
        }
        function bark() {
            if (barked || game.fright > 0) return;
            const {maze, pac} = game;
            for (const g of game.ghosts) {
                if (g.state !== 'hunt' || g.boss || g.run || g.hold > 0 || g.daze > 0 || g.stun > 0 || maze.dist[g.t * maze.N + pac.t] > BARK) continue;
                g.turn = barked = true; luna.bark = 0.7;
                game.emit('luna-bark', {t: luna.t, i: g.i});
                return;
            }
        }
        function tick(dt) {
            if (here && !shown && game.boss && !game.item && (waited += dt) > BOSS_WAIT) { game.item = {t: game.maze.fruit, left: game.spent ? 60 : 14, name: show()}; game.emit('item-appears', {name: 'luna'}); }
            if (!luna.on) return;
            if (luna.happy > 0) luna.happy -= dt;
            if (luna.bark > 0) luna.bark -= dt;
            if (luna.bye > 0) { if ((luna.bye -= dt) <= 0) luna.on = false; return; }
            if (stage.finale && !told && luna.left < SECONDS - 2.5) { told = true; if (game.finale) game.finale.spoke = game.finale.clock; game.emit('say', {text: LINE}); }
            if ((luna.left -= dt) <= 0) { if (luna.p !== 0) { luna.t = game.maze.open[luna.t * 4 + luna.d]; luna.p = 0; } drop(luna.carries); luna.moving = false; luna.bye = WAVE; game.emit('luna-bye', {t: luna.t}); return; }
            walk(dt);
            if (game.state === 'play') bark();
        }
        return {placed, due, show, join, tick, refill() { luna.carries = -1; }};
    }
    return {create, comes, SECONDS, CHANCE, LINE};
});

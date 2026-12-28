/*
 * What ghosts and bosses do besides running: things that roll down a corridor, breath, falling things, waves, embers, puddles,
 * false tokens, and a shadow that arrives before its owner. Pure rules; js/maze-attacks-view.js draws them.
 * Every attack is a hazard from one small pool. It warns first (tell), and every tile it will touch is known from then on,
 * so the picture can show it and the self-playing pilot can plan around it. Eating a bright pellet clears them all.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazeAttacks = make(root.PacmanCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const POOL = 18, ROOM = 72, SLOW = 0.55, HEAVY = 2.4;
    const make = () => ({
        kind: '', look: '', on: false, owner: 0, age: 0, tell: 0, end: 0, stay: 0, count: 0, tiles: new Int16Array(ROOM), delays: new Float32Array(ROOM),
        slow: false, from: 0, speed: 0, bounces: 0, felt: false
    });
    function start(game) { game.hazards = Array.from({length: POOL}, make); game.heavy = 0; }
    function clear(game) {
        for (const h of game.hazards) h.on = false;
        for (const g of game.ghosts) if (g.away) Object.assign(g, {away: false, stun: 0});
        game.heavy = 0;
    }
    function take(game, kind, look, g, tell, stay) {
        let h = game.hazards.find(one => !one.on);
        if (!h) return null;
        return Object.assign(h, {kind, look, on: true, owner: g.i, age: 0, tell: Math.max(Math.min(tell, 0.5), tell * (game.rules.tell || 1)), stay, end: 0, count: 0, slow: false, from: g.t, speed: 0, bounces: 0, felt: false});
    }
    const add = (h, t, delay) => { if (t < 0 || h.count >= ROOM) return; h.tiles[h.count] = t; h.delays[h.count++] = delay; h.end = Math.max(h.end, h.tell + delay + h.stay); };

    /* ---------- The shapes ---------- */

    /* Fills h with the straight corridor from a tile, up to a wall, a portal or `reach`. */
    function lane(game, h, from, d, reach, lag) {
        const {maze} = game;
        let t = from;
        for (let k = 0; k <= reach; k++) {
            add(h, t, k * lag);
            const n = maze.next[t * 4 + d];
            if (n < 0 || n === from || maze.portal[n] >= 0) break;
            t = n;
        }
        return h;
    }
    /* Rolls until a wall stops it; with bounces it comes back. */
    function roll(game, g, d, {look, tell = 0.7, speed = 8, bounces = 0, reach = 26}) {
        const h = take(game, 'roll', look, g, tell, 0);
        if (!h) return false;
        lane(game, h, g.t, d, reach, 0);
        h.speed = speed; h.bounces = bounces; h.end = tell + (h.count - 1) * (bounces + 1) / speed;
        if (h.count < 3) { h.on = false; return false; }
        game.emit('tell-roll', {t: g.t, i: g.i, look});
        return true;
    }
    /* A blow along a corridor, one tile after the other. */
    function line(game, g, from, d, {look, tell = 0.9, stay = 0.35, reach = 7, lag = 0.05}) {
        const h = take(game, 'line', look, g, tell, stay);
        if (!h) return false;
        lane(game, h, from, d, reach, lag);
        if (h.count < 3) { h.on = false; return false; }
        game.emit('tell-line', {t: from, i: g.i, look});
        return true;
    }
    /* Runs outwards through every corridor and dies away after `reach` tiles. */
    function wave(game, g, {look, tell = 1, reach = 4, speed = 7}) {
        const h = take(game, 'wave', look, g, tell, 0.22), {maze} = game;
        if (!h) return false;
        for (let far = 0; far <= reach; far++) for (let t = 0; t < maze.N; t++) if (maze.floor[t] && maze.dist[g.t * maze.N + t] === far) add(h, t, far / speed);
        game.emit('tell-wave', {t: g.t, i: g.i, look});
        return true;
    }
    /* Something thrown in an arc. It stands where it lands for a while. */
    function lob(game, g, to, {look, tell = 1.15, stay = 0.5, slow = false, wide = false, lag = 0}) {
        const h = take(game, 'lob', look, g, tell + lag, stay), {maze} = game;
        if (!h) return false;
        h.slow = slow; add(h, to, 0);
        if (wide) for (let d = 0; d < 4; d++) { const n = maze.next[to * 4 + d]; if (n >= 0 && maze.portal[n] < 0) add(h, n, 0); }
        if (!lag) game.emit('tell-lob', {t: to, i: g.i, look});
        return true;
    }
    /* A trail behind its owner: tiles are added while it walks. */
    function trail(game, g, {look, stay = 2.4, length = 5, slow = false}) {
        const h = take(game, 'trail', look, g, 0.25, stay);
        if (!h) return false;
        h.slow = slow; h.bounces = length; h.end = 1; add(h, g.t, 0);
        game.emit('trail', {t: g.t, i: g.i, look});
        return true;
    }
    /* Looks like a bright pellet, but it does not shine. Whoever takes it gets heavy feet. */
    function lie(game, g, t, look = 'token') {
        const h = take(game, 'lie', look, g, 0.8, 11);
        if (!h) return false;
        add(h, t, 0); game.emit('lie', {t, i: g.i});
        return true;
    }
    /* Its shadow is there first; then it is. */
    function leap(game, g, to, {tell = 1.2} = {}) {
        const h = take(game, 'leap', 'shadow', g, tell, 0.12);
        if (!h) return false;
        add(h, to, 0); h.from = g.t;
        Object.assign(g, {away: true, stun: tell + 0.1, hold: tell, turn: false, run: false});
        game.emit('tell-leap', {t: to, i: g.i});
        return true;
    }

    /* ---------- Time, touch and foresight ---------- */

    /* Where a rolling thing is on its lane, in tiles, `later` seconds from now; -1 when it is over. */
    function rolled(h, later) {
        const at = (h.age + later - h.tell) * h.speed, long = h.count - 1;
        if (at > long * (h.bounces + 1)) return -1;
        const lap = Math.floor(at / long), rest = at - lap * long;
        return at < 0 ? 0 : lap % 2 ? long - rest : rest;
    }
    function strikes(h, k, later, slack) {
        const at = h.age + later - h.tell - h.delays[k];
        return at > -slack && at < h.stay + slack;
    }
    function touched(game, h, tile, spot) {
        if (h.kind === 'roll') {
            if (h.age < h.tell) return false;
            const at = rolled(h, 0), k = Math.floor(at), a = h.tiles[k], b = h.tiles[Math.min(h.count - 1, k + 1)], {W} = game.maze, part = at - k;
            const {ox, oy} = game.maze, ax = a % W + (ox ? ox[a] : 0), ay = ((a / W) | 0) + (oy ? oy[a] : 0); let dx = b % W + (ox ? ox[b] : 0) - ax; if (Math.abs(dx) > 1) dx = -Math.sign(dx);
            return core.gap(game.maze, ax + dx * part, ay + (((b / W) | 0) + (oy ? oy[b] : 0) - ay) * part, spot.x, spot.y) < 0.6;
        }
        for (let k = 0; k < h.count; k++) if (h.tiles[k] === tile && strikes(h, k, 0, 0)) return true;
        return false;
    }

    function tick(game, dt) {
        const {maze, pac} = game;
        if (game.frozen > 0) dt = 0;
        game.heavy = Math.max(0, game.heavy - dt); game.sticky = false;
        const tile = pac.p > 0.5 ? maze.open[pac.t * 4 + pac.d] : pac.t, spot = game.position(pac);
        for (const h of game.hazards) {
            if (!h.on) continue;
            const g = game.ghosts[h.owner], was = h.age;
            h.age += dt;
            if (h.kind === 'trail') follow(game, h, g);
            if (h.kind === 'leap' && was < h.tell && h.age >= h.tell) { Object.assign(g, {away: false, stun: 0, hold: 0.25, t: h.tiles[0], p: 0}); game.emit('landed', {t: g.t, i: g.i}); }
            else if (was < h.tell && h.age >= h.tell && h.kind !== 'trail' && h.kind !== 'lie') game.emit(h.kind === 'lob' ? 'landed' : h.kind, {t: h.tiles[0], i: h.owner, look: h.look});
            if (h.age > h.end) { h.on = false; if (h.kind === 'roll') game.emit('rolled', {t: h.tiles[h.bounces % 2 ? 0 : h.count - 1], look: h.look}); continue; }
            if (!touched(game, h, tile, spot)) continue;
            if (h.slow) { game.sticky = true; if (!h.felt) { h.felt = true; game.emit('sticky', {t: tile}); } continue; }
            if (h.kind === 'lie') { h.on = false; game.heavy = HEAVY; game.emit('lied', {t: tile}); continue; }
            if (h.kind === 'leap') continue; // its owner is there now, and that is enough
            if (game.shield) { game.shield = false; h.on = false; game.emit('shield', {t: tile}); continue; }
            if (game.stage.struck?.(game, h)) continue; // the last one does not kill, it takes back
            game.die(h.owner);
            return;
        }
    }
    function follow(game, h, g) {
        const last = h.tiles[h.count - 1];
        if (g.t !== last && h.count <= h.bounces && g.state === 'hunt' && !g.away) add(h, g.t, h.age);
        h.end = h.tell + h.delays[h.count - 1] + h.stay;
    }
    const pace = game => game.heavy > 0 || game.sticky ? SLOW : 1;

    /* For the pilot: would a runner who steps from t to n in `later` seconds be hit? */
    function threat(game, t, n, later) {
        for (const h of game.hazards) {
            if (!h.on || h.slow) continue;
            if (h.kind === 'roll') {
                for (let k = 0; k < h.count; k++) {
                    if (h.tiles[k] !== n && h.tiles[k] !== t) continue;
                    for (const early of [-0.12, 0, 0.12]) { const at = rolled(h, later + early); if (at >= 0 && h.age + later + early > h.tell - 0.1 && Math.abs(at - k) < (h.tiles[k] === n ? 0.95 : 0.6)) return true; }
                }
                continue;
            }
            for (let k = 0; k < h.count; k++) if (h.tiles[k] === n && (strikes(h, k, later, 0.2) || (h.kind === 'leap' && h.age + later > h.tell - 0.3))) return true;
        }
        return false;
    }

    /* ---------- Who does what ---------- */

    const ahead = (game, tiles) => { // the floor so many steps in front of the runner
        const {maze, pac} = game;
        let t = pac.t, d = pac.d;
        for (let k = 0; k < tiles; k++) {
            if (maze.next[t * 4 + d] < 0) d = [0, 1, 2, 3].find(way => way !== core.reverse(d) && maze.next[t * 4 + way] >= 0) ?? core.reverse(d);
            const n = maze.next[t * 4 + d];
            if (n < 0 || maze.portal[n] >= 0) break;
            t = n;
        }
        return t;
    };
    const free = (game, t) => t >= 0 && !game.maze.gate[t] && game.maze.portal[t] < 0 && game.maze.dist[game.pac.t * game.maze.N + t] < 255;
    const far = (game, g) => game.maze.dist[g.t * game.maze.N + game.pac.t];
    const sight = (game, g, reach) => game.sight(g.t, game.pac.t, reach);
    /* An empty spot near the runner for something false: where a dot used to be, or where a bright pellet has gone. */
    function bait(game) {
        const {maze, pac} = game;
        let best = -1, least = 99;
        for (let t = 0; t < maze.N; t++) {
            const gap = maze.dist[pac.t * maze.N + t];
            if (maze.pellets[t] !== 1 || game.pellets[t] || gap < 4 || gap > 9 || !free(game, t)) continue;
            const score = Math.abs(gap - 6) + game.rnd() * 2;
            if (score < least) { least = score; best = t; }
        }
        return best;
    }
    /* Towards the runner if it sees them. A boss that is near does not wait for that. */
    const facing = (game, g, reach) => { const d = sight(game, g, reach); return d < 0 && g.kind.boss && far(game, g) < 12 ? g.d : d; };
    const ACTS = {
        /* Things that roll. */
        roll: (game, g, o) => { const d = facing(game, g, 14); return d >= 0 && far(game, g) > 2 && roll(game, g, d, o); },
        both: (game, g, o) => { const d = facing(game, g, 14); if (d < 0) return false; const hit = roll(game, g, d, o); roll(game, g, core.reverse(d), o); return hit; },
        /* Breath and beams. */
        line: (game, g, o) => { const d = facing(game, g, 9); return d >= 0 && far(game, g) > 1 && line(game, g, g.t, d, o); },
        star: (game, g, o) => { if (far(game, g) > 9) return false; let hit = false; for (let d = 0; d < 4; d++) hit = line(game, g, g.t, d, {...o, tell: o.tell + d * (o.turn || 0)}) || hit; return hit; },
        beam: (game, g, o) => { // from a wall, along the corridor the runner is in
            const {maze, pac} = game, d = pac.d;
            let t = pac.t;
            for (let k = 0; k < 12; k++) { const n = maze.next[t * 4 + d]; if (n < 0 || maze.portal[n] >= 0) break; t = n; }
            return maze.dist[pac.t * maze.N + t] > 2 && line(game, g, t, core.reverse(d), o);
        },
        wave: (game, g, o) => far(game, g) <= (o.reach || 4) + 3 && far(game, g) > 1 && wave(game, g, o),
        /* Things that fall. */
        lob: (game, g, o) => { const to = ahead(game, o.lead || 4); return free(game, to) && far(game, g) > 3 && lob(game, g, to, o); },
        rain: (game, g, o) => { let hit = false; for (let k = 0; k < 3; k++) { const to = ahead(game, 3 + k * 2); if (free(game, to)) hit = lob(game, g, to, {...o, lag: k * 0.35}) || hit; } return hit; },
        puddle: (game, g, o) => free(game, g.t) && lob(game, g, g.t, {tell: 0.5, stay: 5, slow: true, wide: true, ...o}),
        trail: (game, g, o) => !game.maze.gate[g.t] && trail(game, g, o),
        /* The way the runner came, walked once more by something that learnt it. */
        remember(game, g, o) {
            const f = game.finale, {path, walked} = f, long = Math.min(path.length, walked);
            if (long < 14) return false;
            const h = take(game, 'roll', o.look, g, o.tell, 0);
            if (!h) return false;
            for (let k = 0; k < long; k++) add(h, path[(walked - long + k) % path.length], 0);
            h.speed = o.speed; h.end = o.tell + (h.count - 1) / o.speed;
            game.emit('tell-roll', {t: h.tiles[0], i: g.i, look: o.look});
            return true;
        },
        lie: (game, g, o) => { const t = bait(game); return t >= 0 && lie(game, g, t, o.look); },
        leap: (game, g, o) => { const to = ahead(game, o.lead || 6); return free(game, to) && game.maze.dist[game.pac.t * game.maze.N + to] > 4 && to !== g.t && leap(game, g, to, o); }
    };
    /* A boss chooses from a list: [what, options, how long it stands still]. Never the same twice running. */
    function attack(game, g, dt, list, rest) {
        if (g.wind === undefined) { g.wind = rest * 0.35 * Math.min(1, game.rules.attackRest || 1); g.lastAct = -1; }
        g.wind -= dt; // it plans while it runs away
        if (g.wind > 0 || g.state !== 'hunt' || g.scared || g.stun > 0 || g.daze > 0 || g.run || g.hold > 0 || g.hop || g.away || game.frozen > 0) return;
        const from = (game.rnd() * list.length) | 0;
        for (let k = 0; k < list.length; k++) {
            const n = (from + k) % list.length, [what, options, still = options.tell || 0.4] = list[n];
            if (n === g.lastAct && list.length > 1) continue;
            if (!ACTS[what](game, g, options)) continue;
            g.lastAct = n; g.wind = rest * (game.rules.attackRest || 1); if (!g.away) g.hold = Math.max(g.hold, still);
            return;
        }
        g.wind = 0.3;
    }

    const HABITS = {
        chaser: ['trail', {look: 'ember'}, 0], ambusher: ['lob', {look: 'seed', stay: 1.6}, 0.5], flanker: ['roll', {look: 'mint', speed: 7.5}], shy: ['puddle', {look: 'custard'}, 0.4],
        echo: ['wave', {look: 'ring', reach: 3}], twofer: ['roll', {look: 'marble', speed: 7}], moth: ['puddle', {look: 'dust', stay: 4}, 0.4], doze: ['wave', {look: 'snore', reach: 3, tell: 1.2}],
        sheep: ['puddle', {look: 'wool'}, 0.4], faller: ['lob', {look: 'seed', lead: 2, tell: 1.3, stay: 0.4}, 0.4], molar: ['lie', {look: 'token'}, 0.4], auntie: ['line', {look: 'gaze', tell: 1.2}],
        almost: ['lob', {look: 'seed', lead: 6, stay: 1.6}, 0.5], choir: ['wave', {look: 'ring', reach: 4, tell: 1.2}],
        wasCinder: ['trail', {look: 'ember', stay: 3}, 0], wasViolet: ['lob', {look: 'seed', lead: 5, stay: 2}, 0.5], wasMinty: ['roll', {look: 'mint', speed: 7}], wasCustard: ['puddle', {look: 'custard', stay: 6}, 0.4]
    };
    /* Bosses fight. Ghosts do nothing on the first level and only slow you on the second; later worlds do it more often, but never all at once. */
    function habits(game, dt) {
        const {stage} = game;
        if (stage.boss) { for (const g of game.ghosts) { const acts = g.acts || g.kind.acts; if (acts) attack(game, g, dt, acts, g.rest || g.kind.rest || 6); } return; }
        if (stage.index === 0) return;
        const rest = Math.max(8, 15 - stage.world) * (game.rules.attackRest || 1), most = stage.world < 3 ? 1 : 2;
        let busy = 0;
        for (const h of game.hazards) if (h.on && !h.slow) busy++;
        for (const g of game.ghosts) {
            const habit = HABITS[g.kind.key] || g.kind.habit;
            if (!habit || (stage.world === 0 && habit[0] !== 'puddle')) continue;
            if (g.habit === undefined) g.habit = rest * (0.6 + 0.35 * g.i);
            if (g.state !== 'hunt' || g.scared || (g.kind.key === 'doze') !== !!g.asleep || g.hold > 0.05 || g.run || g.hop || game.frozen > 0) continue;
            if ((g.habit -= dt) > 0) continue;
            const [what, options, still = options.tell || 0.6] = habit;
            if ((busy < most || what === 'puddle') && ACTS[what](game, g, options)) { g.habit = rest; g.hold = still; busy++; } else g.habit = 0.5;
        }
    }

    return {take, add, start, clear, tick, pace, threat, attack, habits, rolled, roll, line, wave, lob, trail, lie, leap, ahead, HABITS, ACTS};
});

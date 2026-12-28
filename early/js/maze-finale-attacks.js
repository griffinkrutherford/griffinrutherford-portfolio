/*
 * What the last boss does to you once it has stopped pretending. Holding still, calling and erasing are still the only answers,
 * but now they have to be given under fire. Everything here is a hazard from maze-attacks.js: it warns, and its tiles never change afterwards.
 * Before anything is thrown, a runner with slow hands is walked through it: if they had no way out, it is not thrown.
 * Nobody loses the run here, but a hit takes back part of what was won. js/maze-finale.js calls this; js/maze-finale-attacks-view.js draws it.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js'), require('./maze-attacks.js')); else root.MazeFinaleAttacks = make(root.PacmanCore, root.MazeAttacks);
})(typeof self !== 'undefined' ? self : this, function (core, attacks) {
    'use strict';
    const REACT = [0.25, 0.35, 0.45, 0.6], TURNS = [-1, 0, 1, 2, 3], LONG = 4.5, SAFE = 2, RAGE = 4, EXCUSE = 1.4, BIG = 4, HUSH = 0.7;
    /* What each phase may do. The last one of each list is the great one: every fourth time, after a moment of silence. */
    const LISTS = [null, ['hand', 'flinch', 'teeth', 'double', 'breath'], ['seal', 'toys', 'grab', 'arms'], ['letters', 'stroke', 'runaway', 'signature']], REST = [0, 4.6, 4.2, 2.3];
    /* Who has come takes something away from it. */
    const AID = [
        'Cinder burns through the bars. The corridors stay open.', 'Violet is ahead of it. You see everything coming sooner.', 'Minty and Custard catch whatever rolls.',
        'The Landlord shuts the doors. No arms reach in.', 'Three big shapes stand in front of you. They take a blow for you now and then.', 'Everybody is here.'
    ];
    const STRUCK = [null, ['oh. warm. you are there.', 'i felt that. so did you.', 'you moved. or i did.'], ['hang up.', 'they saw that.', 'i can reach further than they can.'], ['i wrote over you.', 'hold still. i am signing.', 'that was the pen. sorry. no.']];
    const opened = []; // how each phase began the last time, so that no two fights open alike

    const create = () => ({wind: 2.4, thrown: 0, last: '', hush: 0, next: '', safe: 0, rage: 0, hits: 0, streak: 0, taken: 0, tries: 0, excuse: -1, guard: 0, down: 0, fled: -1, fledFor: 0});
    const kind = game => game.rules.attackRest || 1, easy = game => kind(game) > 1, hard = game => kind(game) < 1;
    const itself = (game, t) => ({i: game.ghosts.findIndex(g => g.boss), t, kind: {boss: true}, d: 0});

    /* ---------- Ways through the maze ---------- */

    const way = (maze, t, d) => { const n = maze.next[t * 4 + d]; return n >= 0 && maze.portal[n] < 0 ? n : -1; };
    function end(maze, t, d) { let n = t; for (let k = 0; k < 30; k++) { const to = way(maze, n, d); if (to < 0 || to === t) break; n = to; } return n; }
    const span = (maze, t, d) => { let k = 0, n = t; while (k < 30 && (n = way(maze, n, d)) >= 0 && n !== t) k++; return k; };
    /* The longer one of the two corridors that cross under the runner: where it starts, and which way it goes. */
    function corridor(game, across = false) {
        const {maze, pac} = game, flat = span(maze, pac.t, core.LEFT) + span(maze, pac.t, core.RIGHT), high = span(maze, pac.t, core.UP) + span(maze, pac.t, core.DOWN), lying = across ? flat < high : flat >= high;
        const d = lying ? game.rnd() < 0.5 ? core.LEFT : core.RIGHT : game.rnd() < 0.5 ? core.UP : core.DOWN;
        return {from: end(maze, pac.t, core.reverse(d)), d, long: lying ? flat : high};
    }
    /* Is this tile under a warning, or being struck? */
    function menaced(game, t) {
        for (const h of game.hazards) {
            if (!h.on || h.slow) continue;
            const at = h.kind === 'roll' && h.age > h.tell ? attacks.rolled(h, 0) : -1;
            for (let k = 0; k < h.count; k++) if (h.tiles[k] === t && (h.kind === 'roll' ? h.bounces > 0 || at < k + 0.8 : h.age < h.tell + h.delays[k] + h.stay)) return true;
        }
        return false;
    }
    /*
     * A walk that stays unhurt until everything thrown so far is over, for somebody who goes on as before for `react` seconds.
     * A runner cannot stop between two walls, so neither can this one. With `route` it returns the directions, one for each tile, or null;
     * otherwise only whether there is one. Flat arrays, used again and again: this runs while the game does.
     */
    const DEEP = 48, HERE = 1, LEAVING = 2;
    let room = 0, danger = null, reached = null, came = null;
    function dread(game, first, beat, deep, spare) { // danger[step * N + tile]: struck when standing or arriving there, or when leaving it
        const {N} = game.maze;
        danger.fill(0, 0, (deep + 1) * N);
        for (const h of game.hazards) {
            if (!h.on || h.slow) continue;
            if (h.kind !== 'roll') {
                for (let k = 0; k < h.count; k++) {
                    const from = h.tell + h.delays[k] - h.age - spare - first, till = from + h.stay + spare * 2;
                    for (let step = Math.max(0, Math.ceil(from / beat)); step <= deep && step * beat < till; step++) danger[step * N + h.tiles[k]] |= HERE;
                }
                continue;
            }
            for (let step = 0; step <= deep; step++) for (let early = -0.12; early < 0.2; early += 0.12) {
                const later = first + step * beat + early, at = attacks.rolled(h, later);
                if (at < 0 || h.age + later <= h.tell - 0.1) continue;
                for (let k = Math.max(0, Math.floor(at)); k <= at + 1 && k < h.count; k++) { const gap = Math.abs(at - k); if (gap < 0.95) danger[step * N + h.tiles[k]] |= gap < 0.6 ? HERE | LEAVING : HERE; }
            }
        }
    }
    function walk(game, react = REACT[2], route = false, spare = 0.2, turn = -1) {
        const {maze, pac} = game, {N, next} = maze, beat = 1 / (game.rules.pacSpeed * attacks.pace(game)), S = N * 4;
        if (room < S) { room = S; danger = new Uint8Array((DEEP + 1) * N); reached = new Uint8Array(S * 2); came = new Int16Array((DEEP + 1) * S); }
        let until = 0, t = pac.t, d = pac.d, step = 0;
        for (const h of game.hazards) if (h.on && !h.slow) until = Math.max(until, h.end - h.age);
        const first = pac.p > 0 ? (1 - pac.p) * beat : beat, deep = Math.min(DEEP, Math.max(1, Math.ceil((Math.min(LONG, until) - first) / beat)));
        dread(game, first, beat, deep, spare);
        const hurt = (from, to, k) => danger[k * N + to] & HERE || (from !== to && danger[k * N + from] & LEAVING);
        if (pac.p > 0) { const n = maze.open[t * 4 + d]; if (hurt(t, n, 0)) return route ? null : false; t = n; step = 1; } // already on the way
        if (turn >= 0 && next[t * 4 + turn] >= 0) d = turn; // it may have made up its mind to turn before it saw anything
        for (; step <= deep && first + (step - 1) * beat < react; step++) { const n = next[t * 4 + d] >= 0 ? next[t * 4 + d] : t; if (hurt(t, n, step)) return route ? null : false; t = n; }
        const start = step;
        let layer = 0;
        reached.fill(0, 0, S); reached[t * 4 + d] = 1;
        for (; step <= deep; step++) {
            const to = 1 - layer;
            let any = false;
            reached.fill(0, to * room, to * room + S);
            for (let at = 0; at < S; at++) {
                if (!reached[layer * room + at]) continue;
                const from = at >> 2;
                if (next[at] < 0 && !hurt(from, from, step) && !reached[to * room + at]) { reached[to * room + at] = 1; came[step * S + at] = at; any = true; } // it leans against its wall
                for (let turn = 0; turn < 4; turn++) {
                    const n = next[from * 4 + turn], id = n * 4 + turn;
                    if (n >= 0 && !reached[to * room + id] && !hurt(from, n, step)) { reached[to * room + id] = 1; came[step * S + id] = at; any = true; }
                }
            }
            if (!any) return route ? null : false;
            layer = to;
        }
        if (!route) return true;
        let best = -1, least = 1e9; // the calmest end: standing somewhere, and not far away
        for (let at = 0; at < S; at++) if (reached[layer * room + at]) { const far = (next[at] < 0 ? 0 : 50) + maze.dist[pac.t * N + (at >> 2)]; if (far < least) { least = far; best = at; } }
        const steps = [];
        for (let k = deep, at = best; k >= start; k--) { steps.push(at & 3); at = came[k * S + at]; }
        return steps.reverse();
    }

    /* ---------- What it throws ---------- */

    const ease = game => { const f = game.finale; return (easy(game) ? 1.35 : hard(game) ? 0.92 : 1) * (f.phase === 2 && helped(f, 2) ? 1.25 : 1); };
    /* Has the n-th call been answered, and is whoever came still standing? */
    const helped = (f, n) => f.phase === 2 && f.calls - (f.arriving > 0 ? 1 : 0) >= n && !(f.fight.down > 0 && f.calls === n);
    const pick = (game, list) => list[(game.rnd() * list.length) | 0];
    function drag(game, look, {tell, lag, stay, across}) {
        const {from, d, long} = corridor(game, across);
        return long > 2 && attacks.line(game, itself(game, from), from, d, {look, tell: tell * ease(game), lag, stay, reach: 26});
    }
    /* Marked tiles that become dangerous all at once and stay so. */
    function marks(game, tiles, look, tell, stay, event) {
        const h = tiles.length ? attacks.take(game, 'line', look, itself(game, tiles[0]), tell * ease(game), stay) : null;
        if (!h) return false;
        for (const t of tiles) attacks.add(h, t, 0);
        if (event) game.emit(event, {t: tiles[0], look});
        return true;
    }
    const near = (game, least, most) => { const {maze, pac} = game, out = []; for (let t = 0; t < maze.N; t++) { const gap = maze.dist[pac.t * maze.N + t]; if (maze.floor[t] && maze.portal[t] < 0 && gap >= least && gap <= most) out.push(t); } return out; };
    const ways = (maze, t) => [0, 1, 2, 3].filter(d => way(maze, t, d) >= 0);
    const THROW = {
        /* 1. It feels its way along the corridor you stand in. */
        hand: game => drag(game, 'grope', {tell: 1.2, lag: 0.13, stay: 0.34}),
        /* Something falls beside you, never on you. Whoever jumps has been heard. */
        flinch(game) {
            const spots = near(game, 1, 2).filter(t => t !== game.pac.t);
            if (game.pac.moving || spots.length < 2) return false;
            for (let k = 0; k < 2; k++) attacks.lob(game, itself(game, game.maze.door), spots.splice((game.rnd() * spots.length) | 0, 1)[0], {look: 'eye', tell: 0.95 * ease(game), stay: 0.35});
            return true;
        },
        /* The wall you lean on has teeth. */
        teeth: game => !game.pac.moving && marks(game, [game.pac.t], 'teeth', 1.25, 1.3, 'tell-teeth'),
        /* Something that looks like you comes the way you came. */
        double(game) {
            const f = game.finale, {path, walked} = f, long = Math.min(path.length, walked);
            if (long < 12) return false;
            const h = attacks.take(game, 'roll', 'you', itself(game, game.pac.t), 1.1 * ease(game), 0);
            if (!h) return false;
            for (let k = 0; k < long; k++) attacks.add(h, path[(walked - long + k) % path.length], 0);
            h.speed = 6.5; h.end = h.tell + (h.count - 1) / h.speed;
            game.emit('tell-roll', {t: h.tiles[0], look: 'you'});
            return true;
        },
        /* It breathes out through every fourth row. */
        breath(game) {
            const {maze, pac} = game, row = (pac.t / maze.W) | 0;
            let hit = false;
            for (let y = row % 4; y < maze.H; y += 4) {
                const tiles = [];
                for (let x = 0; x < maze.W; x++) { const t = y * maze.W + x; if (maze.floor[t] && maze.portal[t] < 0 && maze.dist[pac.t * maze.N + t] < 255) tiles.push(t); }
                hit = marks(game, tiles, 'gust', 1.5, 0.9, hit ? '' : 'tell-wave') || hit;
            }
            return hit;
        },
        /* 2. Bars grow across the crossings around you. */
        seal(game) {
            const spots = near(game, 2, 6).filter(t => ways(game.maze, t).length > 2), tiles = [];
            while (spots.length && tiles.length < 3) tiles.push(spots.splice((game.rnd() * spots.length) | 0, 1)[0]);
            return tiles.length > 1 && marks(game, tiles, 'bars', 1.1, 3.4, 'tell-line');
        },
        /* What the others threw is still in there as well. */
        toys(game) { const {from, d, long} = corridor(game); return long > 4 && attacks.roll(game, itself(game, from), d, {look: pick(game, ['penny', 'snowball', 'rivet', 'pendulum']), tell: 1.05 * ease(game), speed: 8, bounces: 1}); },
        /* A palm comes down in front of you. */
        grab(game) {
            const to = attacks.ahead(game, game.pac.moving ? 3 : 0), tiles = [to];
            for (let d = 0; d < 4; d++) { const n = way(game.maze, to, d); if (n >= 0) tiles.push(n); }
            return marks(game, tiles, 'palm', 1.2, 0.5, 'tell-leap');
        },
        /* Arms out of every end of the maze at once. */
        arms(game) {
            const {maze} = game, ends = [], first = corridor(game);
            for (let t = 0; t < maze.N; t++) if (maze.floor[t] && maze.portal[t] < 0) for (let d = 0; d < 4; d++) if (way(maze, t, core.reverse(d)) < 0 && span(maze, t, d) > 4) ends.push({from: t, d});
            let n = 0;
            for (const one of [first, pick(game, ends), pick(game, ends), pick(game, ends)]) if (one && attacks.line(game, itself(game, one.from), one.from, one.d, {look: 'arm', tell: 1.35 * ease(game), lag: 0.06, stay: 0.55, reach: 9})) n++;
            return n > 1;
        },
        /* 3. It writes, and what it writes falls into the streets. */
        letters(game) {
            let n = 0;
            for (let k = 0; k < 3; k++) { const to = attacks.ahead(game, 1 + k * 2); if (attacks.lob(game, itself(game, game.maze.door), to, {look: 'YOU'[k], tell: (0.95 + k * 0.2) * ease(game), stay: 2.4})) n++; }
            return n > 0;
        },
        /* One stroke along your lane, one across it. */
        stroke(game) { const one = drag(game, 'ink', {tell: 0.95, lag: 0.045, stay: 0.4}), two = drag(game, 'ink', {tell: 1.45, lag: 0.045, stay: 0.4, across: true}); return one || two; },
        /* An initial jumps off its line and rolls away. Until it is back it cannot be erased. */
        runaway(game) {
            const f = game.finale, there = f.ink.findIndex((ink, i) => ink > 0 && i < f.known), {from, d, long} = corridor(game);
            if (there < 0 || long < 4 || f.known < 2 || !attacks.roll(game, itself(game, from), d, {look: 'YOU'[there], tell: 0.9 * ease(game), speed: 7.5, bounces: 1})) return false;
            f.fight.fled = there; f.fight.fledFor = 2.2; game.emit('fled', {n: there});
            return true;
        },
        /* It signs with a flourish: a ring of ink out of the door. */
        signature: game => { const {maze} = game, from = [0, 1, 2, 3].map(d => maze.open[maze.door * 4 + d]).find(t => t >= 0 && maze.floor[t]) ?? game.pac.t; return attacks.wave(game, itself(game, from), {look: 'ink', tell: 1.4 * ease(game), reach: 9, speed: 7}); }
    };
    /* Throws it, unless that would leave no way out. */
    function launch(game, name) {
        const heard = game.events.length, before = game.hazards.map(h => h.on), f = game.finale.fight, fled = [f.fled, f.fledFor];
        if (THROW[name](game) && REACT.every(react => TURNS.every(turn => walk(game, react, false, 0.2, turn)))) return true; // quick hands and slow ones
        game.hazards.forEach((h, i) => { if (!before[i]) h.on = false; });
        game.events.length = heard; [f.fled, f.fledFor] = fled;
        return false;
    }

    /* ---------- The course of it ---------- */

    const allowed = (f, name) => !(name === 'seal' && helped(f, 1) || name === 'toys' && helped(f, 3) || name === 'arms' && helped(f, 4));
    function begin(game) { // a new phase
        const own = game.finale.fight;
        attacks.clear(game); Object.assign(own, {wind: (easy(game) ? 4 : 2.6) * (game.finale.phase === 3 ? 0.6 : 1), thrown: 0, hush: 0, next: '', streak: 0, taken: 0, down: 0, fled: -1, fledFor: 0});
    }
    function tick(game, dt) {
        const f = game.finale, own = f.fight;
        for (const name of ['safe', 'rage', 'guard', 'down', 'fledFor']) own[name] = Math.max(0, own[name] - dt);
        if (own.fledFor === 0) own.fled = -1;
        if (menaced(game, game.pac.t)) own.excuse = f.clock + EXCUSE;
        if (f.phase === 3 && f.known === 0) return; // it has forgotten how
        if (own.hush > 0) {
            if ((own.hush -= dt) > 0) return;
            own.hush = 0;
            if (launch(game, own.next)) { done(game, own.next); return; }
        }
        if ((own.wind -= dt) > 0) return;
        const list = LISTS[f.phase], great = list[list.length - 1];
        if (own.thrown % BIG === BIG - 1 && allowed(f, great) && own.last !== great) { own.next = great; own.hush = HUSH; own.wind = 0.4; own.thrown++; game.emit('hush'); return; }
        const small = list.slice(0, -1).filter(name => allowed(f, name) && name !== own.last && !(own.thrown === 0 && name === opened[f.phase])), name = pick(game, small);
        if (!name || !launch(game, name)) { own.wind = 0.05; if (++own.tries > 12) { own.tries = 0; own.last = ''; } return; } // one try at a time: this must not cost a picture
        if (own.thrown === 0) opened[f.phase] = name;
        own.tries = 0; own.thrown++; done(game, name);
    }
    /* Every letter that is rubbed out makes it lift the pen and hit back. */
    function furious(game) { const own = game.finale.fight; own.wind = Math.min(own.wind, easy(game) ? 1.2 : 0.35); }
    /* Faster as it weakens and while it is angry; slower for somebody who has been hit again and again. */
    function done(game, name) {
        const f = game.finale, own = f.fight, won = f.phase === 1 ? f.pieces : f.phase === 2 ? f.calls * 0.5 : 3 - f.known;
        own.last = name; own.wind = Math.max(f.phase === 3 && !easy(game) ? 1.1 : 1.5, REST[f.phase] * kind(game) * (f.phase === 3 && easy(game) ? 1.5 : 1) * 0.88 ** won * (own.rage > 0 ? 0.75 : 1) * (1 + Math.min(4, own.streak) * 0.22));
    }

    /* A hit. True: that was all, nobody dies here. */
    function struck(game) {
        const f = game.finale, own = f.fight;
        if (!f || f.phase === 0) return false;
        if (own.safe > 0 || f.turning > 0 || f.phase > 3 || f.known === 0) return true;
        if (helped(f, 5) && own.guard === 0) { own.guard = 7; own.safe = 0.9; for (const friend of f.friends) friend.hit = 1.2; game.emit('blocked', {t: game.pac.t}); return true; }
        const deep = hard(game) && own.taken < 2; // twice in each phase it takes back something won; after that it is only a hit, so there is always an end
        own.hits++; own.streak++; own.safe = SAFE; own.rage = RAGE;
        game.emit('struck', {t: game.pac.t, n: own.hits, phase: f.phase});
        if (f.phase === 1) {
            f.doubt *= easy(game) ? 0.5 : 0; f.still = 0; f.bluffed = f.doubt > 0.62; f.notice = Math.min(0.8, f.notice + (easy(game) ? 0.1 : 0.25));
            if (deep && f.pieces > 0) { f.pieces--; own.taken++; game.emit('regained', {n: f.pieces}); }
        } else if (f.phase === 2) {
            if (f.arriving > 0) f.arriving = Math.min(5, f.arriving + (easy(game) ? 0.6 : 1.8));
            else if (f.calls > 0) {
                own.down = easy(game) ? 3 : 7; f.friends[f.friends.length - 1].hit = 1.2; game.emit('knocked', {t: game.pac.t});
                if (deep) { f.calls--; own.taken++; f.hurt -= f.worth(f.calls); f.friends.length = f.standing(f.calls); own.down = 0; game.emit('regained', {n: f.calls}); }
            }
        } else {
            for (let i = 0, left = easy(game) ? 1 : 3; i < f.known; i++) if (f.ink[i] < 3 && left-- > 0) f.ink[i] = 3;
            if (deep && f.known < 3) { f.known++; own.taken++; game.emit('regained', {n: f.known}); }
        }
        f.say(STRUCK[f.phase][own.hits % 3]);
        return true;
    }

    /* ---------- For the tests: somebody who plays it ---------- */

    /* react: seconds until a warning is understood. blind: how many warnings of a hundred are missed altogether. */
    function player(react = 0.25, blind = 0, seed = 1) {
        let plan = [], from = 0, beat = 1, wait = 0, known = -1, seen = [];
        const chance = () => (seed = (seed * 16807) % 2147483647) % 100;
        return game => {
            const {pac, maze} = game;
            let news = 0;
            game.hazards.forEach((h, i) => { if (!h.on) { seen[i] = 0; return; } if (!seen[i]) seen[i] = chance() < blind ? 2 : 1; if (seen[i] === 1) news = news * 31 + h.tiles[0] * 7 + h.count + i; });
            if (news !== known) { known = news; if (news) wait = game.time + react; }
            if (wait && game.time >= wait) {
                wait = 0;
                const hidden = game.hazards.filter((h, i) => h.on && seen[i] === 2); // what was missed is not planned for
                for (const h of hidden) h.on = false;
                plan = walk(game, 0, true) || []; for (const h of hidden) h.on = true;
                from = game.time; beat = 1 / (game.rules.pacSpeed * attacks.pace(game));
            }
            const d = plan[Math.round((game.time - from) / beat)]; // one step for each tile's time
            return d !== undefined && maze.next[pac.t * 4 + d] >= 0 ? d : pac.d;
        };
    }
    return {furious, create, begin, tick, struck, launch, walk, menaced, helped, player, LISTS, THROW, AID, STRUCK, EXCUSE};
});

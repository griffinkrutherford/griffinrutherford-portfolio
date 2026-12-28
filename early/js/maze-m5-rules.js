/*
 * The Waiting Room, Spelling and The Unbuilt Street: the rule of each world, who walks there, and the three bosses.
 * Hooks as in maze-dreams.js. Two more things are used from pacman-core.js: game.shift(maze) opens other ways in the same streets,
 * and maze.theirs = {next, dist} is where neighbours may walk when that is less than what the runner may.
 * What a world remembers lies in game.queue, game.spelling and game.plan; js/maze-m5-view.js draws it.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports;
    const made = make(node ? require('./pacman-core.js') : root.PacmanCore, node ? require('./maze-ghosts.js') : root.MazeGhosts, node ? require('./maze-attacks.js') : root.MazeAttacks);
    if (node) module.exports = made; else root.MazePacks.add('m5', made);
})(typeof self !== 'undefined' ? self : this, function (core, known, attacks) {
    'use strict';
    const {DX, DY} = core, NEVER = 255;
    /* A line under the picture, and for screen readers, the first time something happens. */
    const once = (game, what, note) => { const told = game.told || (game.told = {}); if (told[what]) return {}; told[what] = true; return {note}; };
    const bossOf = game => game.ghosts.find(g => g.boss);
    const anger = game => 2 * (game.boss.max - game.boss.hp) / (game.boss.max - 1);
    const under = game => { const {pac, maze} = game; return pac.p > 0.5 ? maze.open[pac.t * 4 + pac.d] : pac.t; };
    const steps = (game, a, b) => game.maze.dist[a * game.maze.N + b];
    /* Everybody's distances on a graph; walls keep 255. */
    function measure(maze, next) {
        const dist = new Uint8Array(maze.N * maze.N).fill(NEVER);
        for (let t = 0; t < maze.N; t++) if (maze.floor[t]) maze.flood(next, [t], dist.subarray(t * maze.N, (t + 1) * maze.N));
        return dist;
    }
    /* A tile the whole neighbourhood is not standing on. */
    const empty = (game, t) => under(game) !== t && game.pac.t !== t && game.ghosts.every(g => g.t !== t && game.maze.open[g.t * 4 + g.d] !== t);

    /* ---------- The Waiting Room: rooms open when their number is called ---------- */

    const CALL = 7, WARN = 1.6, SOON = 2.4, MACHINE = 8, SIT = 4;
    /* Rows name doors a to h: a letter is a number on the wall. From inside, every door opens. */
    function roomsOf(maze) {
        if (maze.rooms) return maze.rooms;
        const text = maze.rows.join(''), door = new Uint8Array(maze.N), room = new Int8Array(maze.N).fill(-1), queue = [];
        for (let t = 0; t < maze.N; t++) { const n = 'abcdefgh'.indexOf(text[t]); if (n >= 0) door[t] = n + 1; }
        let count = -1; // the first stretch without doors is the hall, where everybody starts
        for (const from of [maze.start, ...Array(maze.N).keys()]) {
            if (!maze.floor[from] || door[from] || room[from] >= 0) continue;
            room[from] = ++count; queue.push(from);
            while (queue.length) { const t = queue.pop(); for (let d = 0; d < 4; d++) { const n = maze.open[t * 4 + d]; if (n >= 0 && !door[n] && room[n] < 0) { room[n] = count; queue.push(n); } } }
        }
        const numbers = Math.max(...door), machines = [], tiles = Array.from({length: numbers}, () => []);
        for (let t = 0; t < maze.N; t++) {
            if (text[t] === 'T') machines.push(t);
            if (!door[t]) continue;
            for (let d = 0; d < 4; d++) { const n = maze.open[t * 4 + d]; if (n >= 0 && room[n] > 0) for (let e = 0; e < maze.N; e++) if (room[e] === room[n] && !tiles[door[t] - 1].includes(e)) tiles[door[t] - 1].push(e); }
        }
        maze.news = {t: new Int16Array(8), at: 0, shown: -1}; // what Last Year's Issue has read; all the ways share it
        /* ways[0]: every door shut; ways[n]: number n is called. */
        const ways = Array.from({length: numbers + 1}, (_, called) => {
            const next = maze.open.map((n, i) => n >= 0 && door[n] && door[n] !== called && room[i >> 2] === 0 ? -1 : n);
            return {...maze, next, dist: measure(maze, next)};
        });
        return (maze.rooms = {door, room, numbers, machines, tiles, ways});
    }
    const left = (game, n) => game.queue.rooms.tiles[n - 1].reduce((sum, t) => sum + (game.pellets[t] ? 1 : 0), 0);
    /* Never in order, never the same again, and rooms that still hold something come up more often. */
    function draw(game) {
        const {queue} = game, all = [];
        for (let n = 1; n <= queue.rooms.numbers; n++) if (n !== queue.called) for (let k = left(game, n) ? 4 : 1; k--;) if (n !== queue.called + 1 || queue.rooms.numbers < 3) all.push(n);
        return all[(game.rnd() * all.length) | 0];
    }
    function call(game, n) {
        const {queue} = game;
        queue.called = n; queue.left = queue.period; queue.warned = false; queue.next = 0;
        if (queue.ticket === n) { queue.ticket = 0; queue.kept = n; } else queue.kept = 0;
        game.shift(queue.rooms.ways[n]); game.emit('number', {n, yours: !!queue.kept, ...(queue.kept ? once(game, 'yours', `Number ${n}. That is you.`) : {})});
    }
    const waiting = {
        placed(game) {
            const rooms = roomsOf(game.maze);
            if (game.queue?.rooms !== rooms) game.queue = {rooms, // another part of the level has other doors
                called: 0, next: 0, left: 3.5, period: game.stage.boss ? 6 : CALL, warned: false, ticket: 0, kept: 0, taken: 0, rest: new Float32Array(rooms.machines.length), everybody: false, sat: 0};
            Object.assign(game.queue, {ticket: 0, kept: 0, left: Math.max(game.queue.left, 3), sat: 0});
            game.shift(rooms.ways[game.queue.called]);
            game.maze.news.t.fill(game.pac.t); game.maze.news.shown = -1;
            game.ghosts.forEach((g, i) => { g.number = 1 + (i * 2 + 1) % rooms.numbers; });
        },
        tick(game, dt) {
            const {queue} = game;
            for (let k = 0; k < queue.rest.length; k++) if (queue.rest[k] > 0) queue.rest[k] -= dt;
            if (queue.sat > 0) { queue.sat -= dt; for (const g of game.ghosts) if (g.state === 'hunt' && !g.boss && !g.scared) g.hold = Math.max(g.hold, 0.02); }
            queue.left -= dt;
            if (!queue.next && queue.left <= WARN) queue.next = queue.ticket || draw(game);
            if (!queue.warned && queue.left <= WARN) { queue.warned = true; game.emit('gate-warn'); }
            if (queue.left <= 0 && game.stage.waits?.(game, queue.rooms.ways[queue.next])) queue.left = 0;
            else if (queue.left <= 0) call(game, queue.next);
        },
        arrived(game) {
            const {queue, pac} = game, k = queue.rooms.machines.indexOf(pac.t);
            if (k < 0 || queue.rest[k] > 0 || queue.ticket) return;
            let best = 0, most = -1;
            for (let n = 1; n <= queue.rooms.numbers; n++) { const worth = left(game, n) * 20 - Math.min(...queue.rooms.tiles[n - 1].map(t => game.maze.dist[t * game.maze.N + pac.t])); if (n !== queue.called && (best === 0 || worth > most)) { most = worth; best = n; } }
            queue.rest[k] = MACHINE; queue.taken++;
            queue.ticket = best; queue.next = 0; queue.warned = false; queue.left = Math.min(queue.left, SOON); // somebody noticed you
            game.emit('ticket', {n: best, t: pac.t, ...once(game, 'ticket', `Number ${best}. You are next.`)});
        },
        mazeAt: (game, later) => game.queue.next && later >= game.queue.left ? game.queue.rooms.ways[game.queue.next] : game.maze, // for the pilot: it reads the board too
        /* Once, a number is called that everybody but you has been waiting for. */
        ate(game) {
            const {queue} = game;
            if (queue.everybody || game.stage.boss || game.left > game.maze.total * 0.4) return;
            queue.everybody = true; queue.sat = SIT; game.emit('everybody', {t: game.pac.t, note: 'Everybody else has been called. Go.'});
        }
    };

    /* ---------- Spelling: take a letter, and the word means something else ---------- */

    const REWRITE = 20, DRY = 1.5;
    /* word: [near, {place of the loose letter: [new word, what it does, what to say]}]. near is what the word does while it is whole. */
    const WORDS = {
        SHUT: ['', {0: ['HUT', 'hut', 'Nobody else fits in.']}],
        START: ['', {4: ['STAR', 'star', 'They are wrapped at once.']}],
        BEAST: ['fast', {2: ['BEST', 'double', 'Everything counts twice.']}],
        BUSY: ['fast', {3: ['BUS', 'bus', 'It does not stop for them.']}],
        WHERE: ['lost', {0: ['HERE', 'here', 'Everybody comes here.'], 1: ['WERE', 'home', 'They are where they were.']}],
        COLD: ['cold', {0: ['OLD', 'old', 'They feel their knees.']}],
        WALL: ['', {0: ['ALL', 'all', 'All of it. Now.']}],
        CLOCK: ['', {0: ['LOCK', 'lock', 'Nobody moves.']}],
        FRIEND: ['kind', {1: ['FIEND', 'fiend', 'Somebody took that badly.']}],
        HEAT: ['fast', {0: ['EAT', 'magnet', 'Coins come to you.'], 1: ['HAT', 'shield', 'It fits. One bump is free.']}]
    };
    const STAY = {SHUT: 0, START: 1, BEAST: 2, BUSY: 3}; // what the first four missing letters spell
    function wordsOf(maze, list) {
        if (maze.words) return maze.words;
        const words = list.map(([word, x, y], n) => ({word, n, x, y, near: WORDS[word][0], tiles: [...word].map((_, i) => maze.id(x + i, y)), loose: Object.keys(WORDS[word][1]).map(Number)}));
        const at = new Int8Array(maze.N).fill(-1);
        for (const one of words) for (const i of one.loose) at[one.tiles[i]] = one.n;
        return (maze.words = {words, at});
    }
    function reopen(game) { // neighbours use a gap once somebody has made it, unless it is a hut
        const {maze, spelling} = game, {at, words} = spelling.map;
        const shut = t => { const n = at[t]; if (n < 0) return false; const state = spelling.states[n]; return state.gone < 0 || words[n].tiles[state.gone] !== t || state.does === 'hut'; };
        maze.theirs.next.set(maze.open.map(n => n >= 0 && shut(n) ? -1 : n));
        const key = spelling.states.map((s, n) => s.gone < 0 || s.does === 'hut' ? '-' : words[n].loose.indexOf(s.gone)).join('');
        const kept = spelling.map.kept || (spelling.map.kept = {});
        maze.theirs.dist = kept[key] || (kept[key] = measure(maze, maze.theirs.next));
    }
    const EFFECTS = {
        hut() {},
        star(game) { game.startFright(); game.fright = Math.min(game.fright, 4.5); },
        double(game) { game.double = 12; }, magnet(game) { game.magnet = 9; }, shield(game) { game.shield = true; }, lock(game) { game.frozen = 4.5; },
        here(game, word, t) { game.spelling.lure = t; game.spelling.lureLeft = 7; game.maze.lure.t = t; },
        home(game) { for (const g of game.ghosts) if ((g.state === 'hunt' || g.state === 'leave') && !g.boss) Object.assign(g, {state: 'eyes', scared: false, turn: false, run: false, hold: 0, stun: 0}); },
        old(game) { game.spelling.old = 10; },
        fiend(game) { const near = game.ghosts.filter(g => g.state === 'hunt').sort((a, b) => steps(game, a.t, game.pac.t) - steps(game, b.t, game.pac.t))[0]; if (near) near.fiend = 9; },
        all(game) { const {maze} = game; game.spelling.pull = []; for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 1 && steps(game, game.pac.t, t) <= 6) game.spelling.pull.push(t); },
        /* A bus on the lane beside the word, on the side where more of them are. It has no brakes and no driver. */
        bus(game, word) {
            const {maze} = game, lanes = [word.y - 1, word.y + 1].map(y => { let a = word.x, b = word.x; while (maze.floor[maze.id(a - 1, y)] && a > 1) a--; while (maze.floor[maze.id(b + 1, y)] && b < maze.W - 2) b++; return {y, a, b, on: game.ghosts.filter(g => ((g.t / maze.W) | 0) === y).length}; });
            const {y, a, b} = lanes.sort((p, q) => q.on - p.on || (q.b - q.a) - (p.b - p.a))[0], right = game.rnd() < 0.5;
            game.spelling.bus = {y, x: right ? a - 1 : b + 1, to: right ? b + 1 : a - 1, dir: right ? 1 : -1, wait: 0.5};
        }
    };
    function take(game, n, i) {
        const {spelling} = game, word = spelling.map.words[n], state = spelling.states[n], [to, does, says] = WORDS[word.word][1][i];
        Object.assign(state, {gone: i, does, left: REWRITE});
        if (word.word in STAY) spelling.found[STAY[word.word]] = 1;
        reopen(game);
        game.addScore(150);
        game.emit('spelled', {t: word.tiles[i], word: to, points: 150, ...once(game, to, `${to}. ${says}`)});
        EFFECTS[does](game, word, word.tiles[i]);
    }
    const near = (game, g, word) => { const {W} = game.maze, x = g.t % W, y = (g.t / W) | 0; return Math.abs(y - word.y) <= 2 && x >= word.x - 2 && x <= word.x + word.word.length + 1; };
    const spelling = {
        placed(game) {
            const {maze} = game, map = wordsOf(maze, game.stage.words[maze.W === 27 ? 'wide' : 'tall']);
            if (game.spelling?.map !== map) game.spelling = {map, // and other words
                states: map.words.map(() => ({gone: -1, does: '', left: 0})), found: [0, 0, 0, 0], lure: -1, lureLeft: 0, old: 0, bus: null, pull: []};
            Object.assign(game.spelling, {lure: -1, lureLeft: 0, old: 0, bus: null}); game.spelling.pull.length = 0;
            maze.lure = maze.lure || {t: -1}; maze.lure.t = -1;
            maze.theirs = {next: maze.open.slice(), dist: null}; reopen(game);
            for (const g of game.ghosts) g.fiend = 0;
        },
        tick(game, dt) {
            const {spelling: s, maze} = game;
            if (s.old > 0) s.old -= dt;
            if (s.lureLeft > 0 && (s.lureLeft -= dt) <= 0) { s.lure = -1; maze.lure.t = -1; }
            for (let k = 3; k-- && s.pull.length;) { const t = s.pull.pop(); if (game.pellets[t] === 1) game.collect(t); if (game.state !== 'play') return; }
            s.states.forEach((state, n) => {
                if (state.gone < 0 || (state.left -= dt) > 0) return;
                const t = s.map.words[n].tiles[state.gone];
                if (!empty(game, t)) { state.left = 0.5; return; }
                state.gone = -1; state.does = ''; reopen(game); game.emit('rewritten', {t});
            });
            for (const g of game.ghosts) {
                if (g.fiend > 0) g.fiend -= dt;
                if (g.boss || g.run) continue;
                let pace = g.fiend > 0 ? 1.4 : s.old > 0 ? 0.55 : 1;
                for (const word of s.map.words) if (s.states[word.n].gone < 0 && word.near && near(game, g, word)) pace *= word.near === 'fast' ? 1.15 : word.near === 'kind' ? 0.6 : word.near === 'lost' ? 0.8 : 1;
                g.pace = pace;
            }
            if (s.bus) drive(game, s.bus, dt);
        },
        stride(game) { for (const word of game.spelling.map.words) if (word.near === 'cold' && game.spelling.states[word.n].gone < 0 && near(game, game.pac, word)) return 0.82; return 1; },
        arrived(game) {
            const {pac, spelling: s} = game, n = s.map.at[pac.t];
            if (n >= 0 && s.states[n].gone < 0) take(game, n, s.map.words[n].tiles.indexOf(pac.t));
        }
    };
    function drive(game, bus, dt) {
        if ((bus.wait -= dt) > 0) return;
        bus.x += bus.dir * 11 * dt;
        for (const g of game.ghosts) {
            if ((g.state !== 'hunt' && g.state !== 'leave') || g.stun > 0) continue;
            const at = game.position(g);
            if (Math.abs(at.y - bus.y) > 0.6 || Math.abs(at.x - bus.x) > 1) continue;
            if (g.boss) game.daze(g, 4); else { Object.assign(g, {state: 'eyes', scared: false, turn: false, run: false, hold: 0}); game.addScore(200); }
            game.emit('bowled', {points: g.boss ? undefined : 200, i: g.i, t: g.t});
        }
        if ((bus.to - bus.x) * bus.dir <= 0) game.spelling.bus = null;
    }

    /* ---------- The Unbuilt Street: it is real where you have walked ---------- */

    const WET = 1.1, FORGOTTEN = 26;
    function link(maze, plan) { // the built tiles, as neighbours see them
        const {next} = maze.theirs;
        for (let i = 0; i < next.length; i++) { const n = maze.open[i]; next[i] = n >= 0 && plan.built[n] === 2 && plan.built[i >> 2] ? n : -1; }
        maze.theirs.dist = measure(maze, next);
    }
    /* One more tile has set: every way that is now shorter leads through it. */
    function join(maze, plan, t) {
        const {N, open} = maze, {next, dist} = maze.theirs;
        plan.built[t] = 2; plan.wet[t] = 0;
        let into = 0, out = 0;
        for (let d = 0; d < 4; d++) { const n = open[t * 4 + d]; if (n >= 0 && plan.built[n]) { next[n * 4 + ((d + 2) & 3)] = t; into++; if (plan.built[n] === 2) { next[t * 4 + d] = n; out++; } } }
        if (!into && !out) return;
        const from = plan.from, to = plan.to;
        for (let a = 0; a < N; a++) {
            let near = NEVER, far = NEVER;
            for (let d = 0; d < 4; d++) {
                const n = open[t * 4 + d];
                if (n < 0 || !plan.built[n]) continue;
                near = Math.min(near, dist[a * N + n]); if (plan.built[n] === 2) far = Math.min(far, dist[n * N + a]);
            }
            from[a] = a === t ? 0 : Math.min(NEVER, near + 1); to[a] = a === t ? 0 : Math.min(NEVER, far + 1);
        }
        for (let a = 0; a < N; a++) if (from[a] < NEVER) for (let b = 0; b < N; b++) { const sum = from[a] + to[b]; if (sum < dist[a * N + b]) dist[a * N + b] = sum; }
    }
    /* Concrete is poured where somebody steps. It carries nobody else until it has set. */
    function build(game, t, wet = WET) {
        const {plan} = game;
        plan.used[t] = game.time;
        if (plan.built[t]) return false;
        plan.built[t] = 1; plan.wet[t] = wet; plan.count++; plan.pouring.push(t);
        const {maze} = game, {next, dist} = maze.theirs, {N} = maze;
        for (let d = 0; d < 4; d++) { // from here to what is already real
            const n = maze.open[t * 4 + d];
            if (n < 0 || plan.built[n] !== 2) continue;
            next[t * 4 + d] = n;
            for (let b = 0; b < N; b++) if (dist[n * N + b] + 1 < dist[t * N + b]) dist[t * N + b] = dist[n * N + b] + 1;
        }
        return true;
    }
    function unbuild(game, tiles) {
        const {plan, maze} = game;
        for (const t of tiles) { plan.built[t] = 0; plan.wet[t] = 0; plan.count--; }
        plan.pouring = plan.pouring.filter(t => plan.built[t] === 1);
        link(maze, plan);
    }
    const unbuilt = {
        placed(game) {
            const {maze, stage} = game, {N} = maze;
            if (game.plan?.of !== game.part) { // each part of a level is a street of its own
                const plan = game.plan = {of: game.part, built: new Uint8Array(N), wet: new Float32Array(N), used: new Float64Array(N), pouring: [], count: 0, whole: 0, from: new Uint8Array(N), to: new Uint8Array(N), look: 1, fades: !!stage.fades};
                for (let t = 0; t < N; t++) if (maze.floor[t]) { plan.whole++; if (maze.exitDist[t] <= 3) { plan.built[t] = 2; plan.count++; } } // the only piece that was ever finished
                maze.theirs = {next: new Int16Array(N * 4).fill(-1), dist: null}; link(maze, plan);
            }
            build(game, game.pac.t);
        },
        tick(game, dt) {
            const {plan, maze, pac} = game;
            for (let k = plan.pouring.length; k--;) { const t = plan.pouring[k]; if ((plan.wet[t] -= dt) <= 0) { plan.pouring.splice(k, 1); join(maze, plan, t); } }
            plan.used[pac.t] = game.time;
            for (const h of game.hazards) if (h.on && h.look === 'eraser' && h.age > h.tell) { // rubs out what it rolls over
                const k = Math.floor(attacks.rolled(h, 0)), t = h.tiles[k];
                if (k >= 0 && plan.built[t] && empty(game, t) && maze.exitDist[t] > 3) { unbuild(game, [t]); game.emit('rubbed', {t}); }
            }
            if (!plan.fades || (plan.look -= dt) > 0) return;
            plan.look = 1;
            const gone = [];
            for (const g of game.ghosts) if (g.state === 'hunt') plan.used[g.t] = game.time;
            for (let t = 0; t < maze.N; t++) if (plan.built[t] === 2 && game.time - plan.used[t] > FORGOTTEN && maze.exitDist[t] > 3 && empty(game, t)) gone.push(t);
            if (gone.length) { unbuild(game, gone); game.emit('forgotten', {t: gone[0], n: gone.length, ...once(game, 'forgotten', 'Streets nobody uses go back to cardboard.')}); }
        },
        arrived(game) { if (build(game, game.pac.t)) game.emit('built', {t: game.pac.t}); }
    };
    /* Aim at the built tile from which the runner is nearest, when they cannot be reached. */
    function reach(maze, tile, target) {
        const {theirs, N} = maze;
        if (!theirs || theirs.dist[tile * N + target] < NEVER) return target;
        let best = tile, least = NEVER * 2;
        for (let t = 0; t < N; t++) if (theirs.dist[tile * N + t] < NEVER) { const gap = maze.dist[t * N + target] * 2 + theirs.dist[tile * N + t] * 0.1; if (gap < least) { least = gap; best = t; } }
        return best;
    }

    /* ---------- Who lives there. Looks 500 and up are drawn in maze-m5-view.js ---------- */

    const goal = kind => kind.target || ((maze, tile, pac, dir, lead) => core.ghostTarget(maze, kind.base, tile, pac, dir, lead, false));
    /* The same person, in a world where a word can call them and a street can end. */
    const local = kind => { const base = goal(kind); return {...kind, target: (maze, tile, pac, dir, lead, i) => reach(maze, tile, maze.lure && maze.lure.t >= 0 ? maze.lure.t : base(maze, tile, pac, dir, lead, i))}; };
    const paced = kind => { const {think} = kind; return {...local(kind), think(game, g, dt) { think?.(game, g, dt); if (!g.run) g.boost = g.pace || 1; }}; };

    const people = {
        row: {
            key: 'row', name: 'Row C', nick: 'Row C', look: 500, note: 'Two chairs with a number. When it is called, they run.', base: 0, speed: 0.92,
            think(game, g) { g.mine = game.queue.called === g.number; g.boost = g.mine ? 1.3 : 0.95; }
        },
        cooler: {key: 'cooler', name: 'Water Cooler', nick: 'Gulp', look: 501, note: 'Goes ahead of you and leaves a puddle.', base: 1, speed: 0.93},
        /* Old news: it goes where you were some seconds ago. */
        issue: {
            key: 'issue', name: 'Last Year\u2019s Issue', nick: 'Last Year\u2019s Issue', look: 502, note: 'Always a few seconds behind. Do not go back.', base: 0, speed: 1.02, restless: true,
            think(game, g, dt) {
                const log = game.maze.news;
                if ((g.clock -= dt) > 0) return;
                g.clock = 0.5; log.at = (log.at + 1) % 8; log.shown = log.t[log.at]; log.t[log.at] = game.pac.t;
            },
            target: (maze, tile, pac) => maze.news.shown >= 0 && maze.news.shown !== tile ? maze.news.shown : pac
        },
        comma: paced({
            key: 'comma', name: 'Comma', nick: 'Comma', look: 503, note: 'Runs, stops for breath, runs again.', base: 0, speed: 1.12,
            step(game, g) { if (g.state === 'hunt' && !g.scared && ++g.clock >= 5) { g.clock = 0; g.hold = 0.75; g.breath = game.time; } }
        }),
        silent: paced({key: 'silent', name: 'Silent K', nick: 'Silent K', look: 504, note: 'You see its shoes. It is there all the same.', base: 1, speed: 0.95, think(game, g) { g.seen = steps(game, g.t, game.pac.t) <= 5; }}),
        query: paced({key: 'query', name: 'Query', nick: 'Query', look: 505, note: 'Is it this way? Turns when you turn.', base: 2, speed: 0.95, think(game, g) { if (g.last !== undefined && g.last !== game.pac.d && !g.scared && g.p === 0) g.turn = true; g.last = game.pac.d; }}),
        cone: local({key: 'cone', name: 'Cone', nick: 'Cone', look: 506, note: 'Stands where the street ends, and waits for more of it.', base: 0, speed: 0.95}),
        /* Lays a little street of its own when yours ends. */
        barrow: local({
            key: 'barrow', name: 'Wheelbarrow', nick: 'Barrow', look: 507, note: 'Brings its own cement. Slowly.', base: 0, speed: 0.88,
            think(game, g, dt) { g.clock -= dt; },
            spot(game, g) {
                const {maze, plan, pac} = game, {N} = maze;
                if (g.clock > 0 || !plan || maze.theirs.dist[g.t * N + pac.t] < NEVER) return false;
                const here = maze.dist[g.t * N + pac.t];
                for (let d = 0; d < 4; d++) {
                    const n = maze.open[g.t * 4 + d];
                    if (n < 0 || plan.built[n] || maze.dist[n * N + pac.t] >= here) continue;
                    build(game, n, 0.9); g.d = d; g.clock = 1.5; g.hold = 1; game.emit('built', {t: n, i: g.i});
                    return true;
                }
                return false;
            }
        }),
        tape: local({
            key: 'tape', name: 'Tape Measure', nick: 'Inch', look: 508, note: 'Takes aim, then shoots out along the street.', base: 3, speed: 0.92,
            think(game, g, dt) { g.clock -= dt; },
            spot(game, g) {
                const way = g.clock > 0 ? -1 : game.sight(g.t, game.pac.t, 8);
                if (way < 0) return false;
                Object.assign(g, {d: way, hold: 0.6, run: true, boost: 1.8, clock: 4.5, turn: false}); game.emit('tell', {i: g.i});
                return true;
            },
            crash(game, g) { g.hold = 0.5; }
        })
    };
    const first = {chaser: known.chaser, ambusher: known.ambusher, flanker: known.flanker, shy: known.shy};
    const spelled = Object.fromEntries(Object.entries(first).map(([key, kind]) => [key, paced(kind)])), planned = Object.fromEntries(Object.entries(first).map(([key, kind]) => [key, local(kind)]));

    const HABITS = {
        cooler: ['puddle', {look: 'water', stay: 5}, 0.4], issue: ['lob', {look: 'page', lead: 4, stay: 0.8}, 0.4], comma: ['wave', {look: 'ring', reach: 2, tell: 1.1}],
        query: ['roll', {look: 'dot', speed: 7}], cone: ['roll', {look: 'cone', speed: 6.5}], barrow: ['puddle', {look: 'cement', stay: 5}, 0.4]
    };
    for (const [key, habit] of Object.entries(HABITS)) people[key].habit = habit;

    /* ---------- Their bosses ---------- */

    const free = game => game.hazards.find(h => !h.on);
    /* A hazard of any shape: tiles with the moment each one strikes. */
    function shape(game, g, look, tell, stay, tiles, type) {
        const h = free(game);
        if (!h || tiles.length < 3) return false;
        Object.assign(h, {kind: 'wave', look, on: true, owner: g.i, age: 0, tell, stay, end: 0, count: 0, slow: false, from: g.t, speed: 0, bounces: 0, felt: false});
        for (const [t, delay] of tiles.slice(0, h.tiles.length)) { h.tiles[h.count] = t; h.delays[h.count++] = delay; h.end = Math.max(h.end, tell + delay + stay); }
        game.emit(type, {t: g.t, i: g.i, look});
        return true;
    }
    const acts = {
        /* In triplicate: three stamps, each where you are at that moment. */
        forms(game, g, o) { if (steps(game, g.t, game.pac.t) < 3) return false; game.forms = {n: 0, left: 0, i: g.i, tell: o.tell}; game.emit('tell-lob', {t: game.pac.t, i: g.i, look: 'stamp'}); return true; },
        /* Next! The open room shuts at once and another number is up. */
        next(game, g) { const {queue} = game; if (queue.left < 2.5 || queue.ticket) return false; queue.left = WARN; queue.next = 0; queue.warned = false; game.emit('next', {t: g.t, i: g.i}); return true; },
        spell(game, g, o) {
            const {maze, pac, bee} = game, from = [];
            if (bee.word) return false;
            const n = (bee.n + 1 + ((game.rnd() * 2) | 0)) % BEE.length;
            for (let t = 0; t < maze.N; t++) { const far = maze.dist[pac.t * maze.N + t]; if (maze.floor[t] && far >= 3 && far <= 6 && maze.portal[t] < 0 && maze.dist[g.t * maze.N + t] > 2 && !(game.spelling.map.at[t] >= 0)) from.push(t); }
            if (!from.length) return false;
            Object.assign(bee, {n, word: BEE[n], age: 0, long: o.tell, letter: from[(game.rnd() * from.length) | 0]});
            game.emit('spelling', {t: bee.letter, i: g.i, word: BEE[n].word});
            return true;
        },
        /* A circle drawn with himself as the point. Be inside it or outside, not on it. */
        circle(game, g, o) {
            const {maze} = game, x = g.t % maze.W, y = (g.t / maze.W) | 0, r = Math.max(2, Math.min(5, Math.round(Math.hypot(game.pac.t % maze.W - x, ((game.pac.t / maze.W) | 0) - y)))), tiles = [];
            if (steps(game, g.t, game.pac.t) > 14) return false;
            for (let t = 0; t < maze.N; t++) if (maze.floor[t] && Math.abs(Math.hypot(t % maze.W - x, ((t / maze.W) | 0) - y) - r) < 0.5) tiles.push([t, 0]);
            return shape(game, g, 'circle', o.tell, o.stay, tiles, 'tell-wave');
        }
    };
    /* What the bee spells, the letter that spoils it, and what is left. */
    const BEE = [{word: 'STING', at: 1, left: 'SING'}, {word: 'SWARM', at: 0, left: 'WARM'}, {word: 'DRONE', at: 1, left: 'DONE'}];

    /* Bells and mixers stand where the rows say R. */
    const marked = maze => [...maze.rows.join('')].flatMap((c, t) => c === 'R' ? [{t}] : []);
    const bosses = {
        desk: {
            key: 'desk', name: 'The Receptionist', nick: 'The Receptionist', look: 'desk', boss: true, hp: 6, speed: 0.86, base: 0, restless: true, rest: 2,
            acts: [['forms', {tell: 1}], ['line', {look: 'rope', reach: 9, tell: 1.1, lag: 0.03, stay: 0.8}], ['next', {}, 0.6], ['rain', {look: 'stamp', stay: 0.5}, 0.8]],
            note: 'Take a token, then snap her up. Ring the bell on the floor: she has to stop and smile.',
            think(game, g) { g.boost = 1 + 0.07 * anger(game); },
            duel: {
                marks: marked,
                onMark(game, bell) { if (bell.on) return; const g = bossOf(game); bell.on = true; bell.left = 15; game.emit('rung', {t: bell.t, ...once(game, 'rung', 'She has to smile until it stops ringing.')}); if (g.state === 'hunt' && !g.scared && g.stun <= 0) game.daze(g, 4); },
                tick(game, dt) {
                    const {forms} = game;
                    if (!forms || (forms.left -= dt) > 0) return;
                    const g = game.ghosts[forms.i];
                    attacks.lob(game, g, game.pac.t, {look: 'stamp', tell: forms.tell, stay: 0.4, lag: 0.001}); forms.left = 0.5;
                    if (++forms.n >= 3) game.forms = null;
                }
            }
        },
        bee: local({
            key: 'bee', name: 'The Spelling Bee', nick: 'The Spelling Bee', look: 'bee', boss: true, hp: 6, speed: 0.88, base: 0, restless: true, rest: 1.8,
            acts: [['spell', {tell: 3.2}, 0.8], ['spell', {tell: 2.8}, 0.8], ['trail', {look: 'honey', stay: 4, length: 6, slow: true}, 0]],
            note: 'Take a token, then snap her up. Steal the gold letter before she has finished the word.',
            think(game, g) { g.boost = 1 + 0.07 * anger(game); },
            duel: {
                placed(game) { game.bee = {n: -1, word: null, age: 0, long: 0, letter: -1, said: '', saidLeft: 0}; },
                tick(game, dt) {
                    const {bee} = game, g = bossOf(game);
                    if (bee.saidLeft > 0) bee.saidLeft -= dt;
                    if (!bee.word) return;
                    if (g.scared || g.state !== 'hunt') { bee.word = null; bee.letter = -1; return; }
                    if ((bee.age += dt) < bee.long) return;
                    const {word} = bee; bee.word = null; bee.letter = -1; bee.said = word; bee.saidLeft = 1.2;
                    if (word.word === 'STING') for (let d = 0; d < 4; d++) attacks.line(game, g, g.t, d, {look: 'sting', tell: 0.7, reach: 8, lag: 0.03});
                    else if (word.word === 'SWARM') for (let k = 0; k < 3; k++) attacks.lob(game, g, attacks.ahead(game, 1 + k * 3), {look: 'swarm', tell: 1, stay: 1, wide: true, lag: k * 0.4});
                    else for (let d = 0; d < 4; d++) attacks.roll(game, g, d, {look: 'drone', tell: 0.7, speed: 8, bounces: 1});
                },
                arrived(game) {
                    const {bee, pac} = game, g = bossOf(game);
                    if (!bee.word || pac.t !== bee.letter) return;
                    const {left: rest} = bee.word;
                    bee.said = {word: rest}; bee.saidLeft = 2.2; bee.word = null; bee.letter = -1;
                    game.addScore(300); game.emit('misspelled', {t: pac.t, word: rest, points: 300, note: `${rest}. That is not what the bee meant.`});
                    if (rest === 'WARM') for (const one of game.ghosts) { if (!one.boss && one.state === 'hunt') one.hold = 4; }
                    game.daze(g, rest === 'SING' ? 5 : 3.5);
                }
            }
        }),
        planner: local({
            key: 'planner', name: 'The Architect', nick: 'The Architect', look: 'planner', boss: true, free: true, hp: 7, speed: 0.86, base: 0, restless: true, rest: 2.2,
            acts: [['circle', {tell: 1.25, stay: 0.35}], ['roll', {look: 'eraser', speed: 7, tell: 0.9}], ['line', {look: 'ruler', reach: 9, tell: 1.1, lag: 0}], ['lob', {look: 'square', lead: 3, wide: true, stay: 0.6}, 0.6]],
            note: 'Take a token, then snap him up. Tip a mixer over: he gets stuck in wet cement.',
            think(game, g) { g.boost = (1 + 0.07 * anger(game)) * (game.plan.built[g.t] ? 1 : 0.72); },
            duel: {
                marks: marked,
                onMark(game, mixer) {
                    if (mixer.on) return;
                    const {maze} = game; mixer.on = true; mixer.left = 14; mixer.spill = 6; mixer.zone = [];
                    for (let t = 0; t < maze.N; t++) if (maze.floor[t] && steps(game, mixer.t, t) <= 3) mixer.zone.push(t);
                    game.emit('tipped', {t: mixer.t, ...once(game, 'tipped', 'Wet cement. Bosses stick to it.')});
                },
                tick(game, dt) {
                    for (const mixer of game.marks) {
                        if (!(mixer.spill > 0)) continue;
                        if ((mixer.spill -= dt) <= 0) { mixer.zone = []; continue; }
                        const g = bossOf(game);
                        if (g.state === 'hunt' && !g.scared && g.stun <= 0 && g.daze <= 0 && mixer.zone.includes(g.t)) { mixer.spill = 0; mixer.zone = []; game.daze(g, 5); game.emit('stuck', {t: g.t, i: g.i}); }
                    }
                }
            }
        })
    };

    /*
     * The streets, laid out like the others; pacman-core.js explains the characters. a to h are doors with a number, T a ticket machine,
     * L a gold letter that can be taken, R a bell or a cement mixer. words: [word, column, row] of its first letter, in the wall between two lanes.
     */
    const layouts = {
        takeanumber: {
            wide: [
                '###########################',
                '#....c.....###.o.......d..#',
                '#.##.#####c###.##.#.##T##.#',
                '#.##...........##.#.##.##.#',
                '#.##.#####.###.##.#.##.##.#',
                '#T##.#HHH#.###.##.#.##.d.o#',
                '#o##.##-##.###....#....####',
                '#....     .a..a##.####.####',
                '####e#.###.######.####.####',
                '####.#.###F.............S.#',
                '####.#.....###.##b#.###.#.#',
                '####.#.###.....##.#.###.#.#',
                '####.e.....###.##.#.###.#.#',
                '##########T###.##b#.###.#.#',
                '##########.o..............#',
                '###########################'
            ],
            tall: [
                '#################',
                '######...a.o..T.#',
                '######.###.####.#',
                '######a###.####.#',
                '#.S..#...#....#.#',
                '#.##.#.#.#.##.#.#',
                '#.##o#.#.#.##.#.#',
                '#.##.#.#.#.##.#.#',
                '#...............#',
                '###.###.#.#######',
                '###.###.#.#######',
                '#.........c....o#',
                '#.####.##.#####.#',
                '#T####.##.#HHH#.#',
                '#.d..d...F##-##c#',
                '#.####.##.     .#',
                '#......##b#####.#',
                '#.####.##.#.....#',
                '#.####.##.#.###.#',
                '#......##ob.....#',
                '#################'
            ]
        },
        pleasehold: {
            wide: [
                '###########################',
                '####.o.....###.b..........#',
                '####.#####.###.#.##o###.#.#',
                '####.#####.###.#.##.###.#.#',
                '####.#####.###.#.##.###.#.#',
                '#.........ST.c.#..........#',
                '#.###.#.#.##.###.#####.####',
                '#.###.#.#.##.....#HHH#.####',
                '#.###.#.#.##d###.##-##.####',
                '#.....F...e..#...     .T..#',
                '####a#.#.#####.#.##e##c##.#',
                '####.#.#.......#.##.##.##.#',
                '####.#.#.#####.#.##.##.##.#',
                '####.#.#.#####.#T##a##d##.#',
                '####.b.o.......#..........#',
                '###########################'
            ],
            tall: [
                '#################',
                '###...Fa...#T...#',
                '###.##.###.#.##.#',
                '###.##.###.#.##.#',
                '###o##.###b#.##.#',
                '#.b.#..........o#',
                '#.#T#.####.#d####',
                '#.#.#.####.#.####',
                '#.#.#..S...#.####',
                '#c#.#.####.#a####',
                '#...............#',
                '#.#####.#####.#.#',
                '#.#HHH#.#####.#.#',
                '#o##-##.#####.#.#',
                '#.     .........#',
                '#####.#c#.##.##.#',
                '#.....#.#.##.##.#',
                '#.###.#o#.##.##.#',
                '#.###.#d#.##.##.#',
                '#.........##....#',
                '#################'
            ]
        },
        nextplease: {
            wide: [
                '###########################',
                '#....#########T.....o.#.T.#',
                '#a##.#########.####.#.#.#.#',
                '#...a#o..#####.####.#R#.#.#',
                '#.#.##.#.#...c......#.#.#.#',
                '#.#.##.#.#.#####.##.S...#.#',
                '#.#.##.#.#c#HHH#.##.###.#.#',
                '#.#......Ro##-##.##.###.#.#',
                '#T#.####.#.     ....#...#.#',
                '#.#.####.####b##.####.###.#',
                '#F....##...##.##.####.###.#',
                '#o#.#.##.#.##..b.####.###.#',
                '#.#.#.##.#.#####.##o......#',
                '#.#.#.##.#.#####.##.#######',
                '#...#......d...d....#######',
                '###########################'
            ],
            tall: [
                '#################',
                '#...#...S####...#',
                '#.#.#T##.####.#.#',
                '#.#.#.##......#.#',
                '#a#a#.##.######.#',
                '#o....##.######.#',
                '#.###...........#',
                '#.....#####.#####',
                '#.###.#HHH#.o..R#',
                '#.###.##-##.###.#',
                '#...o.     .....#',
                '#.##b###.###.####',
                '#.##...b.###.####',
                '#.######.....c..#',
                '#........##.###.#',
                '####.###.##.###.#',
                '####.###.##.###c#',
                '####.......o...F#',
                '####o###.##.###.#',
                '####.R...##....T#',
                '#################'
            ]
        },
        spelling: {
            wide: [
                '###########################',
                '#....###..........#...o...#',
                '#.##.###.#####L##.#.#####.#',
                '#.##.###.###......#.#####.#',
                '#.##.###.###.L###.#.#####.#',
                '#.##.###.###....oF........#',
                '#.o........#.#########L.###',
                '#.##.#####.#.####.......###',
                '#.##.#####.#......#####.###',
                '#........#.#.###L.#HHH#.###',
                '#.###.##.#........##-##.###',
                '__..S.##.###.#.##.     ..__',
                '#####.##.....#o##.#.##.##.#',
                '#####.##.#####.##.#.##.##.#',
                '#####....#####............#',
                '###########################'
            ],
            tall: [
                '#################',
                '#########...o...#',
                '#########.####L.#',
                '#...............#',
                '#.###.#.##.###L.#',
                '__..S.#.##.....__',
                '#.###.#.##.######',
                '#..........######',
                '#.###.L##########',
                '#o..#.....F.....#',
                '#.#.###.##.##.#.#',
                '#.#.###.##.##.#.#',
                '#.#.###.##.##.#.#',
                '#...............#',
                '#.###.#####.#.#.#',
                '#.###.#HHH#.#.#o#',
                '#.....##-##.#.#.#',
                '#####.     ...#.#',
                '#####o###L###.#.#',
                '#####...........#',
                '#################'
            ],
            words: {
                wide: [['START', 18, 6], ['BEAST', 12, 2], ['SHUT', 13, 4], ['BUSY', 13, 9]],
                tall: [['START', 10, 2], ['BEAST', 7, 18], ['SHUT', 6, 8], ['BUSY', 11, 4]]
            }
        },
        silent: {
            wide: [
                '###########################',
                '#...o.....#########.......#',
                '#.#.LL###.#########.L####.#',
                '__#.......#####.......S..__',
                '#.#######.....#.L###.######',
                '#.#######.###.#.........###',
                '#.........###.#.####.##.###',
                '###.#L#######F..####.##.###',
                '###....o..###.######.##...#',
                '###.#####.....#....o....#.#',
                '###.#HHH#.###...LL##.##.#.#',
                '#...##-##.###.#......##.#.#',
                '#.#.     .###.#.####.##.#.#',
                '#.#.L####.###.#.####.##.#.#',
                '#............o..####......#',
                '###########################'
            ],
            tall: [
                '#################',
                '#...............#',
                '#.LL##.#.#LL###.#',
                '#......#.o......#',
                '######.###.#L####',
                '######F.........#',
                '######.##.#####.#',
                '#...##.##.#HHH#.#',
                '#.#.##.##.##-##.#',
                '#.#.##....     .#',
                '#.#.#####.L####.#',
                '#.#............o#',
                '#.#####.####.####',
                '#.#####.####.####',
                '#.#####......####',
                '#.......#.##.####',
                '#o#.#.#.#.##.####',
                '#.#.#.#.#.##....#',
                '__#.#.#.#o#####__',
                '#.....S.#.......#',
                '#################'
            ],
            words: {
                wide: [['FRIEND', 4, 7], ['WHERE', 4, 2], ['CLOCK', 20, 2], ['COLD', 4, 13], ['WALL', 16, 4], ['HEAT', 16, 10]],
                tall: [['WHERE', 10, 2], ['CLOCK', 10, 10], ['WALL', 12, 4], ['HEAT', 2, 2]]
            }
        },
        bee: {
            wide: [
                '###########################',
                '#####......#####..o########',
                '#####.L###.#####.#.########',
                '#.....S....#####.#.########',
                '#.###.####.......#........#',
                '#.o...####.#####.###.####.#',
                '#.###.....o#####.###.####.#',
                '#.###.L###................#',
                '#....F.....#####.#.####.#.#',
                '######.###.#HHH#.#.####...#',
                '######.###.##-##........#.#',
                '#..........     .###.##.#o#',
                '#.#.###.##.###.#.###.##.#.#',
                '__#.###.##.###.#.###.##.#__',
                '#........o.###............#',
                '###########################'
            ],
            tall: [
                '#################',
                '###.......o.#...#',
                '###.L######.#.#.#',
                '###.....#.....#.#',
                '#...###.#.#.#.#.#',
                '#.#.S...#.#.#.#.#',
                '#o##L####.#.#.#.#',
                '#.#.......#.#...#',
                '#.#.#######.###.#',
                '#.#.###o.......o#',
                '#.#.###.#####.###',
                '#.#.....#HHH#.###',
                '#.#.###.##-##.###',
                '__#.###.     ..__',
                '#.#.#####.#####.#',
                '#.#F....#.###...#',
                '#...###.#o###.#.#',
                '###.###.#.###.#.#',
                '###.###.#.###.#.#',
                '###.....#.......#',
                '#################'
            ],
            words: {
                wide: [['SHUT', 6, 7], ['COLD', 6, 2]],
                tall: [['SHUT', 4, 6], ['COLD', 4, 2]]
            }
        },
        planned: {
            wide: [
                '###########################',
                '#....#####....###.....o.###',
                '#.##o#####.##.###.#####.###',
                '#.##.#####.##.###.S..##.###',
                '#.##............#.##.##...#',
                '#.####.######.#.#.##.##.#.#',
                '#....#.######.#o#.##.##.#.#',
                '####.#.######.#.#.......#.#',
                '#..........##.....##.##.#.#',
                '#.##.#####.######.##.##...#',
                '#.##.#HHH#.######.##.##.###',
                '#...F##-##.#..............#',
                '#.##.     .#.####.###.#.#.#',
                '#.##.#####.#.####.###.#.#.#',
                '#....#####o...........#...#',
                '###########################'
            ],
            tall: [
                '#################',
                '####......###...#',
                '####.#.##.###.#.#',
                '####.#.##.....#.#',
                '####.#.######.#.#',
                '####.#.##.....#o#',
                '#......##.###.#.#',
                '#.####.##.......#',
                '#.........##.##.#',
                '####.####o##.##.#',
                '####.####F......#',
                '#o........#######',
                '#.#.#.#.#.......#',
                '#.#.#.#.#.#####.#',
                '#.#.#.#.#.#HHH#.#',
                '#.........##-##.#',
                '#.##.####.     .#',
                '#.##.####.##.####',
                '#.##.####.##.####',
                '#.....S....o.####',
                '#################'
            ]
        },
        temporary: {
            wide: [
                '###########################',
                '####.....##...S...........#',
                '####.###.##.###.#########.#',
                '####.###.##.###.#########.#',
                '####.###.##.###..........o#',
                '#.o..###.##.....##.##.#####',
                '#.##F.......######.##.#####',
                '#.##.###.##.###..o........#',
                '#.##.###.##.....#####.#.#.#',
                '#......o....###.#HHH#.#.#.#',
                '#.##.######.###.##-##.#.#.#',
                '#.##.######.###.     ...#.#',
                '#...........###.###.##.##.#',
                '#.######.##.###.###.##.##.#',
                '#...........###.....##....#',
                '###########################'
            ],
            tall: [
                '#################',
                '###.....o.......#',
                '###.#.###.#.###.#',
                '#...#.###.#.###.#',
                '#.#.#.###.#.....#',
                '#.#.#.....##.##.#',
                '#.#...###.##.##.#',
                '#.#.#.###.##.##.#',
                '#.#.#o........S.#',
                '#..F..##.#.#.##.#',
                '###.#.##.#.#.##.#',
                '###.#.##.#.#.##.#',
                '#.............o.#',
                '#.##.#####.####.#',
                '#.##.#HHH#.####.#',
                '#o##.##-##.#....#',
                '#....     ...####',
                '#####.####.#.####',
                '#####.####.#.####',
                '#####........####',
                '#################'
            ]
        },
        approval: {
            wide: [
                '###########################',
                '#......#####....o.........#',
                '#.##.#.#####.#####.##.###.#',
                '#.##.#.#####.R.....##.###.#',
                '#.##.#.......#####.##.....#',
                '#o.....#####.#HHH#.##.###.#',
                '######.##o...##-##F...#...#',
                '######.##.##.     .####.###',
                '######.##.##.#####.####.###',
                '#.....S##.##.......####o###',
                '#.####.##.##.###.#........#',
                '#........R...###.#.#.####.#',
                '#.###.######.......#.####.#',
                '#.###.######.#####.#.####.#',
                '#.....######.o.....#R.....#',
                '###########################'
            ],
            tall: [
                '#################',
                '#....R..o.......#',
                '#.#.###.###.###.#',
                '#.#.........###.#',
                '#.#####.###.###.#',
                '#.#####.###.###o#',
                '#...###.....###.#',
                '#.#.###.###.###.#',
                '#.............S.#',
                '#####.#####.#####',
                '#####.#HHH#.....#',
                '#####.##-##.###.#',
                '#.....     R....#',
                '#o##.###.####.#.#',
                '#.##.###.#...F#.#',
                '#........#.##.#o#',
                '###.##.#.#.##.#.#',
                '###.##.#.#.##.#.#',
                '###.##.#.#.##.#.#',
                '###..o.#...##...#',
                '#################'
            ]
        }
    };

    /* Hooks of a world and of its boss, one after the other. */
    function both(rule, fight = {}) {
        const all = {...rule, ...fight};
        for (const name of ['placed', 'arrived', 'ate', 'tick']) if (rule[name] && fight[name]) all[name] = (game, ...more) => { rule[name](game, ...more); if (name === 'placed' || game.state === 'play') fight[name](game, ...more); };
        return all;
    }

    const {row, cooler, issue, comma, silent, query, cone, barrow, tape} = people;
    const stage = (id, name, layout, cast, theme, items, hard, say, more) => ({id, name, layout, cast, theme, items, hard, say, ...more});
    const worlds = [
        {
            name: 'The Waiting Room', art: 'waiting', rule: 'waiting', hint: 'Take a number. Doors open when it is called, and they always let you out.', fruit: 'ticket', hooks: waiting, stages: [
                stage('m5a-1', 'Take a Number', 'takeanumber', [first.chaser, row, cooler, first.shy], ['#4f8f7a', '#f2a65a'], ['shield', 'magnet'], 0.55, 'You were next. You have always been next.'),
                stage('m5a-2', 'Please Hold', 'pleasehold', [first.chaser, issue, row, cooler], ['#7a6fb0', '#f4d35e'], ['shield', 'freeze', 'double'], 0.65, 'Seven people are ahead of you. I am all of them.'),
                stage('m5a-3', 'Next, Please', 'nextplease', [bosses.desk, row, issue], ['#a8564a', '#9fd8c4'], null, 0.7, 'She has gone to lunch. She took the lunch with her.')
            ]
        }, {
            name: 'Spelling', art: 'spelling', rule: 'spelling', hint: 'Walk into a gold letter to take it. The word that is left does something else.', fruit: 'spoon', hooks: spelling, stages: [
                stage('m5b-1', 'Four Letters', 'spelling', [spelled.chaser, comma, spelled.shy, spelled.flanker], ['#c4643c', '#ffe08a'], ['shield', 'magnet'], 0.6, 'I only wrote what you took.'),
                stage('m5b-2', 'Silent Letters', 'silent', [spelled.chaser, silent, query, comma], ['#3f6fa8', '#ff9fb0'], ['shield', 'freeze', 'double'], 0.7, 'There is a word for this. There was a'),
                stage('m5b-3', 'The Spelling Bee', 'bee', [bosses.bee, comma, silent], ['#b8860b', '#2b2b45'], null, 0.75, 'G, O, N, E. No. Try again.')
            ]
        }, {
            name: 'The Unbuilt Street', art: 'plan', rule: 'unbuilt', hint: 'Only where you have walked is real. They can only use what you have built.', fruit: 'key', hooks: unbuilt, stages: [
                stage('m5c-1', 'Planned Street', 'planned', [cone, planned.ambusher, planned.shy, planned.flanker], ['#2f6b57', '#e0b765'], ['shield', 'magnet'], 0.75, 'It was not here before you. I was.'),
                stage('m5c-2', 'Temporary Works', 'temporary', [cone, barrow, tape, planned.flanker], ['#8a6234', '#7fd0a8'], ['shield', 'freeze', 'double'], 0.8, 'Leave it open. Somebody may still', {fades: true}),
                stage('m5c-3', 'Final Approval', 'approval', [bosses.planner, cone, barrow], ['#a04a2a', '#f3e2b4'], null, 0.85, 'Approved. By you. By me. By')
            ]
        }
    ];
    /* maze-levels.js reads hooks from a stage: the world's rule, and what its boss adds. */
    for (const {stages, hooks} of worlds) for (const one of stages) { one.hooks = both(hooks, one.cast.find(kind => kind.boss)?.duel); one.words = layouts[one.layout].words || null; }
    return {worlds, layouts, acts, WORDS, BEE, people, bosses, roomsOf, wordsOf, build, unbuild, measure, anger};
});

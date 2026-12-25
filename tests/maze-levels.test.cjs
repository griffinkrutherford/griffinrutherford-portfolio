const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../js/pacman-core.js');
const layouts = require('../js/maze-layouts.js');
const ghosts = require('../js/maze-ghosts.js');
const levels = require('../js/maze-levels.js');
const dreams = require('../js/maze-dreams.js');
const finale = require('../js/maze-finale.js');
const art = require('../js/maze-art.js');
const dreamArt = require('../js/maze-dream-art.js');
const cast = require('../js/maze-cast.js');
const later = require('../js/maze-neighbours.js');
const {create: progressIn, ACHIEVEMENTS} = require('../js/maze-progress.js');
const {play} = require('./maze-sim.cjs');
const {UP, LEFT, DOWN, RIGHT} = core, SHAPES = ['wide', 'tall'], normal = levels.DIFFICULTIES[1];

const start = (id, options = {}) => {
    const setup = levels.setup(levels.find(id), normal, options.shape || 'wide');
    const game = core.createGame({...setup, seed: 3, quick: true, ...options});
    game.step(); game.events.length = 0;
    return game;
};
const away = game => game.ghosts.forEach(g => { if (g.state !== 'gone') g.state = 'house'; g.wait = 1e9; });
const put = (e, maze, x, y, d) => { assert(maze.floor[maze.id(x, y)], `(${x}, ${y}) is a place to stand`); return Object.assign(e, {t: maze.id(x, y), d, p: 0, ...('want' in e ? {want: d} : {state: 'hunt', turn: false})}); };
const STEP = [[0, -1], [-1, 0], [0, 1], [1, 0]];
/* The first straight stretch of n tiles that fits, as the places on it. */
const lane = (maze, d, n, fits = t => maze.pellets[t] === 1) => {
    for (let t = 0; t < maze.N; t++) {
        const at = Array.from({length: n}, (_, i) => [t % maze.W + STEP[d][0] * i, (t / maze.W | 0) + STEP[d][1] * i]);
        if (at.every(([x, y]) => x > 0 && y > 0 && x < maze.W - 1 && y < maze.H - 1 && maze.floor[maze.id(x, y)] && fits(maze.id(x, y)))) return at;
    }
    assert.fail(`no such lane of ${n}`);
};
const run = (game, seconds) => { for (let i = 0; i < seconds * 120; i++) game.step(); };

test('every maze is whole: reachable and leavable with either set of gates shut, and without dead ends', () => {
    for (const stage of levels.ALL) for (const shape of SHAPES) {
        const maze = levels.maze(stage, shape), at = t => `${stage.id} ${shape} (${t % maze.W}, ${t / maze.W | 0})`;
        assert.deepEqual([maze.W, maze.H], shape === 'wide' ? [27, 16] : [17, 21]);
        assert(maze.floor[maze.start] && maze.floor[maze.fruit] && maze.floor[maze.exit], stage.id);
        assert(maze.total > 100 && maze.pellets.filter(p => p === 2).length >= 2, stage.id);
        maze.variants.forEach((variant, shut) => {
            for (let t = 0; t < maze.N; t++) {
                if (!maze.floor[t]) { assert.equal(maze.pellets[t], 0); continue; }
                if (maze.gate[t]) { assert.equal(maze.pellets[t], 0, 'no dots under gates'); continue; }
                assert.notEqual(variant.dist[maze.start * maze.N + t], 255, `${at(t)} is cut off with gates ${shut}`);
                assert.notEqual(variant.dist[t * maze.N + maze.start], 255, `${at(t)} has no way back`);
                if (maze.portal[t] < 0) assert([0, 1, 2, 3].filter(d => maze.open[t * 4 + d] >= 0).length >= 2, `${at(t)} is a dead end`);
            }
        });
        for (let t = 0; t < maze.N; t++) if (maze.portal[t] >= 0) assert.equal(maze.portal[maze.portal[t]], t, 'portals are pairs');
    }
});

test('on ice every dot can still be reached by sliding', () => {
    for (const stage of levels.STAGES.filter(s => levels.maze(s).hasIce)) for (const shape of SHAPES) {
        const maze = levels.maze(stage, shape), seen = new Set(), found = new Set(), queue = [[maze.start, -1]];
        while (queue.length) {
            const [t, d] = queue.pop();
            if (seen.has(t * 5 + d)) continue;
            seen.add(t * 5 + d); found.add(t);
            const slides = maze.ice[t] && d >= 0 && maze.next[t * 4 + d] >= 0;
            for (let e = 0; e < 4; e++) if ((!slides || e === d) && maze.next[t * 4 + e] >= 0) queue.push([maze.next[t * 4 + e], e]);
        }
        for (let t = 0; t < maze.N; t++) if (maze.pellets[t]) assert(found.has(t), `${stage.id} ${shape} ${t % maze.W},${t / maze.W | 0}`);
    }
});

test('nine worlds, each with its own mazes, rule, art and colours, and a boss at the end', () => {
    assert.equal(levels.STAGES.length, 27);
    assert.equal(new Set(levels.STAGES.map(s => `${s.theme.primary}${s.theme.secondary}`)).size, 27);
    assert.equal(new Set(levels.STAGES.map(s => s.layout)).size, 27, 'every level has a street plan of its own');
    assert.equal(new Set(levels.STAGES.map(s => s.rule)).size, 9);
    assert.deepEqual(levels.STAGES.filter(s => s.boss).map(s => s.id), ['1-3', '2-3', '3-3', '4-3', '5-3', '6-3', '7-3', '8-3', '9-3']);
    assert.equal(new Set(levels.STAGES.filter(s => s.boss).map(s => s.boss.key)).size, 9);
    for (const [key, kind] of Object.entries({...ghosts, ...dreams.ghosts})) assert(levels.STAGES.some(s => s.cast.includes(kind)), `${key} appears`);
    for (const stage of levels.ALL) {
        assert(art.WALLS[stage.art] || dreamArt.WORLDS.includes(stage.art), stage.art); assert(art.FRUIT[stage.fruit] || dreamArt.FRUIT[stage.fruit] || cast.TREATS[stage.fruit], stage.fruit);
        for (const colour of Object.values(stage.theme)) assert.match(colour, /^#[0-9a-f]{6}$/);
        for (const item of stage.items || []) assert(art.ITEMS[item]);
    }
});

test('the street plans are our own: lopsided, with the home, the tokens and the ways through in places of their own', () => {
    for (const shape of SHAPES) {
        const homes = new Set(), sides = new Set();
        for (const stage of levels.ALL.filter(s => s.layout !== 'hollow')) {
            const maze = levels.maze(stage, shape), {W, H, floor} = maze, at = `${stage.id} ${shape}`; let same = 0, all = 0;
            for (let y = 1; y < H - 1; y++) for (let x = 1; x < W >> 1; x++) { all++; same += floor[maze.id(x, y)] === floor[maze.id(W - 1 - x, y)]; }
            assert(same / all < 0.8, `${at} is no mirror image: ${same / all}`);
            const corners = maze.pellets.reduce((n, p, t) => n + (p === 2 && Math.min(t % W, W - 1 - t % W) <= 1 && (Math.min((t / W | 0), H - 1 - (t / W | 0)) <= 3)), 0);
            assert(corners < 4, `${at}: not a token in every corner`);
            homes.add(maze.home); for (let t = 0; t < maze.N; t++) if (maze.portal[t] >= 0 && t % W === 0) sides.add(t / W | 0);
        }
        assert(homes.size > 8, `${shape}: ${homes.size} places for the home`);
    }
});

test('difficulties change speed, cunning, fright, lives and points', () => {
    const [easy, plain, hard, eater] = levels.DIFFICULTIES.map(d => levels.rules(levels.find('4-2'), d));
    for (const [a, b] of [[easy, plain], [plain, hard], [hard, eater]]) { assert(a.ghostSpeed[0] < b.ghostSpeed[0]); assert(a.fright > b.fright); assert(a.cunning <= b.cunning); }
    assert.deepEqual(levels.DIFFICULTIES.map(d => d.lives), [5, 3, 3, 1]);
    for (const stage of levels.STAGES) for (const mode of levels.DIFFICULTIES) { const r = levels.rules(stage, mode); if (mode.key !== 'eater') assert(r.ghostSpeed[0] < r.pacSpeed * 1.01, `${stage.id} ${mode.key}`); assert(r.fright > 1.5); }
    const game = start('1-1', {factor: 2.5}); away(game); put(game.pac, game.maze, ...lane(game.maze, RIGHT, 4)[0], RIGHT); run(game, 0.16);
    assert.equal(game.score, 25);
});

test('floors: ice holds a direction, belts carry, portals join, gates take turns, the lantern burns down', () => {
    let game = start('2-1'); away(game);
    put(game.pac, game.maze, 9, 11, RIGHT); run(game, 0.2); assert(game.maze.ice[game.pac.t]); // the ice begins at column 10
    game.turn(RIGHT); run(game, 0.3); game.turn(LEFT); run(game, 0.3);
    assert.equal(game.pac.d, RIGHT, 'no turning back on ice');

    game = start('4-1'); away(game);
    const pace = (dir, x) => { put(game.pac, game.maze, x, 7, dir); game.pac.moving = true; const from = game.position(game.pac).x; run(game, 0.2); return Math.abs(game.position(game.pac).x - from); };
    assert(pace(LEFT, 11) > pace(RIGHT, 8) * 2, 'with the belt and against it');
    game.pellets[game.maze.id(1, 8)] = 2; put(game.pac, game.maze, 1, 9, UP); run(game, 0.3); assert.equal(game.beltFlip, true);

    game = start('5-1'); away(game);
    const a = game.maze.portal.findIndex(t => t >= 0), twin = game.maze.portal[a], into = [0, 1, 2, 3].find(d => game.maze.next[(a + [27, 1, -27, -1][d]) * 4 + d] === twin);
    Object.assign(game.pac, {t: a + [27, 1, -27, -1][into], d: into, want: into, p: 0}); run(game, 0.2);
    assert(game.maze.dist[twin * game.maze.N + game.pac.t] <= 1, 'out on the other side');

    game = start('6-1'); away(game);
    const shut = game.maze; run(game, 7.2); assert.notEqual(game.maze.next, shut.next); assert(game.events.some(e => e.type === 'gate-warn'));

    game = start('3-1'); away(game); game.pellets.fill(0); game.left = 5; const light = game.light; run(game, 4); assert(game.light < light - 0.5);
});

test('the new ghosts do what their notes say', () => {
    const {maze} = start('1-2'); let mirrored = 0;
    for (let y = 1; y < maze.H - 1; y++) for (let x = 1; x < maze.W - 1; x++) if (maze.floor[maze.id(x, y)] && maze.floor[maze.id(maze.W - 1 - x, y)] && !maze.house[maze.id(maze.W - 1 - x, y)]) { mirrored++; assert.equal(ghosts.echo.target(maze, 0, maze.id(x, y)), maze.id(maze.W - 1 - x, y), 'Echo mirrors you'); }
    assert(mirrored > 40);

    let game = start('3-2'), g = game.ghosts.find(one => one.kind.key === 'peep'); away(game);
    const seen = lane(game.maze, RIGHT, 5); put(g, game.maze, ...seen[4], LEFT); put(game.pac, game.maze, ...seen[0], RIGHT); game.pac.p = 0; game.rules = {...game.rules, pacSpeed: 0.001};
    run(game, 1); const held = g.t; assert(game.maze.dist[held * game.maze.N + maze.id(...seen[4])] <= 1, 'watched, Peep stands still');
    game.pac.p = 0; game.pac.d = game.pac.want = LEFT; run(game, 0.4); assert.notEqual(g.t, held, 'and comes when you look away');

    game = start('5-1'); away(game); g = game.ghosts[1]; const other = game.ghosts[2];
    assert.equal(other.state, 'gone'); put(g, game.maze, 25, 1, LEFT); put(game.pac, game.maze, 1, 14, LEFT); game.phase = 1; game.phaseLeft = 3; run(game, 0.5);
    assert.equal(other.state, 'hunt', 'Twofer splits'); game.phase = 2; game.phaseLeft = 40; game.lives = 99;
    for (let i = 0; i < 40 * 120 && other.state !== 'gone' && game.state === 'play'; i++) game.step();
    assert.equal(other.state, 'gone', 'and joins up to rest');

    game = start('4-1'); away(game); g = game.ghosts[1]; put(g, game.maze, 12, 1, LEFT); put(game.pac, game.maze, 25, 12, LEFT); game.rules = {...game.rules, pacSpeed: 0.001}; run(game, 3);
    assert(game.bricks.length > 0, 'Brix lays bricks');
    const tile = game.maze.id(7, 14); game.rules = levels.rules(game.stage, normal); away(game); game.bricks.splice(0, 9, {t: tile, left: 9}); put(game.pac, game.maze, 6, 14, RIGHT); run(game, 0.15); assert.equal(game.pac.t, game.maze.id(6, 14), 'slow through a brick'); run(game, 0.5); assert.equal(game.bricks.length, 0, 'but through');

    game = start('2-2'); away(game); g = game.ghosts[1]; put(g, game.maze, 25, 3, LEFT); put(game.pac, game.maze, 18, 3, LEFT); game.rules = {...game.rules, pacSpeed: 0.001}; game.step();
    assert(g.run && g.hold > 0.4, 'Bolt crouches first'); assert(game.events.some(e => e.type === 'tell')); run(game, 0.7); assert(g.boost > 1.5 || game.state !== 'play', 'then runs');

    game = start('6-1'); away(game); g = game.ghosts[1]; put(g, game.maze, 1, 1, RIGHT); put(game.pac, game.maze, 25, 14, LEFT); run(game, 1); assert.equal(g.asleep, true); assert.equal(g.t, game.maze.id(1, 1), 'Doze sleeps');
});

test('power-ups, chains and the shield', () => {
    const game = start('1-1'), {maze} = game; away(game);
    const row = lane(maze, RIGHT, 5), beside = [0, 1, 2, 3].find(d => maze.open[maze.fruit * 4 + d] >= 0), next = maze.open[maze.fruit * 4 + beside];
    const take = name => { game.item = {t: maze.fruit, left: 5, name}; put(game.pac, maze, next % maze.W, next / maze.W | 0, core.reverse(beside)); run(game, 0.2); assert.equal(game.item, null, name); };
    take('double'); assert(game.double > 10); let was = game.score; put(game.pac, maze, ...row[0], RIGHT); run(game, 0.16); assert.equal(game.score - was, 20);
    const cross = [...maze.pellets.keys()].find(t => maze.pellets[t] === 1 && [0, 1, 2, 3].filter(d => maze.pellets[maze.open[t * 4 + d]] === 1).length >= 3 && maze.open[t * 4 + UP] >= 0 && Math.abs(t % maze.W - next % maze.W) + Math.abs((t / maze.W | 0) - (next / maze.W | 0)) > 6 && !row.some(([x, y]) => Math.abs(x - t % maze.W) + Math.abs(y - (t / maze.W | 0)) < 4));
    take('magnet'); was = game.left; put(game.pac, maze, cross % maze.W, cross / maze.W | 0, UP); run(game, 0.2); assert(was - game.left >= 3, 'coins come along'); game.magnet = 0;
    take('freeze'); put(game.ghosts[0], maze, ...row[4], RIGHT); run(game, 0.5); assert.equal(game.ghosts[0].t, maze.id(...row[4]), 'nobody moves'); game.frozen = 0;
    take('shield'); put(game.pac, maze, ...row[0], RIGHT); put(game.ghosts[0], maze, ...row[3], LEFT); run(game, 0.4); assert.equal(game.lives, 3); assert.equal(game.shield, false); assert.equal(game.ghosts[0].state, 'eyes');
    game.chain = 19; game.chainLeft = 1; game.pellets[maze.id(...row[1])] = 1; put(game.pac, maze, ...row[0], RIGHT); game.events.length = 0; run(game, 0.16);
    assert.equal(game.events.find(e => e.type === 'chain').points, 50);
});

const BOSSES = levels.STAGES.filter(stage => stage.boss && !stage.once), bright = game => game.pellets.reduce((n, p) => n + (p === 2), 0);
const bite = (game, g = game.ghosts.find(one => one.boss)) => { game.lives = 9; Object.assign(g, {state: 'hunt', p: 0, t: game.pac.t, d: game.pac.d}); game.step(); };
const eatAt = (game, t) => { const {maze} = game, d = [0, 1, 2, 3].find(way => maze.open[t * 4 + way] >= 0 && maze.portal[maze.open[t * 4 + way]] < 0); Object.assign(game.pac, {t: maze.open[t * 4 + d], d: core.reverse(d), want: core.reverse(d), p: 0.95, moving: true}); run(game, 0.05); };

test('every boss is beaten the same way: a token, then a snap, and one token is one snap', () => {
    assert.deepEqual(BOSSES.map(s => s.id), ['1-3', '2-3', '3-3', '4-3', '5-3', '6-3', '7-3', '8-3']);
    for (const stage of BOSSES) for (const shape of SHAPES) for (const who of stage.cast.filter(kind => kind.boss)) {
        assert.match(stage.hint, /token.*\bsnap\b/, stage.id); assert.doesNotMatch(stage.hint, /pellet|\bbit|ghost|\bdot|blue/i, stage.id); assert(stage.boss.hp >= 3);
        const game = start(stage.id, {shape}), g = game.ghosts.find(one => one.kind === who), full = game.boss.hp, at = `${stage.id} ${shape} ${who.nick}`; away(game);
        bite(game, g); assert.equal(game.boss.hp, full, `${at}: not without a token`); assert(game.deaths === 1 || g.stun > 0, at);
        const again = start(stage.id, {shape}), h = again.ghosts.find(one => one.kind === who); away(again); if (again.selves) again.selves.forEach(self => { self.at = -1e9; });
        h.state = 'hunt'; eatAt(again, again.maze.pellets.indexOf(2)); assert.equal(h.scared, true, `${at} is wrapped in foil`); assert(again.events.some(e => e.type === 'boss-blue'));
        bite(again, h); assert.equal(again.boss.hp, full - 1, `${at} is snapped at`); assert.equal(h.scared, false);
        const from = again.maze.dist[again.pac.t * again.maze.N + h.t]; for (let i = 0; i < 5; i++) { bite(again, h); } assert.equal(again.boss.hp, full - 1, `${at}: once per token`); assert.equal(again.deaths, 0, 'and nobody is caught by a boss that runs away');
        run(again, 1.6); assert(again.maze.dist[again.pac.t * again.maze.N + h.t] > from + 2, `${at} gets away`);
        again.boss.hp = 1; h.stun = h.flee = 0; again.startFright(); bite(again, h); assert.equal(again.boss.hp, 0); run(again, 0.1); assert.equal(again.state, 'won', at);
    }
});

test('what the mazes do to bosses makes a snap easy, but takes no health', () => {
    const dazed = (game, g, why) => { assert(g.daze > 2, why); assert.equal(game.boss.hp, game.boss.max, why); const was = g.t; game.startFright(); assert(g.scared); run(game, 0.5); assert.equal(g.t, was, 'and it stays there'); bite(game, g); assert.equal(game.boss.hp, game.boss.max - 1); };
    let game = start('2-3'), g = game.ghosts[0]; put(g, game.maze, 8, 1, LEFT); put(game.pac, game.maze, 1, 4, DOWN); Object.assign(g, {run: true, boost: 2.5}); run(game, 1.2); assert(game.marks.some(m => m.on), 'icicles need time to grow back'); dazed(game, g, 'an icicle');
    game = start('3-3'); g = game.ghosts[0]; put(g, game.maze, 25, 12, LEFT); for (const mark of game.marks) game.stage.onMark(game, mark); assert.equal(g.scared, true, 'all lamps lit'); dazed(game, g, 'lamps');
    game = start('4-3'); g = game.ghosts[0]; away(game); const lever = game.marks[0]; put(game.pac, game.maze, 25, 14, UP); Object.assign(g, {state: 'hunt', t: lever.zone[1], d: LEFT, p: 0}); g.hold = 9; game.stage.onMark(game, lever); run(game, 1); dazed(game, g, 'the press');
    game = start('6-3'); g = game.ghosts[0]; away(game); put(game.pac, game.maze, 25, 14, DOWN); Object.assign(g, {state: 'hunt', t: game.maze.gate.indexOf(2), p: 0, hold: 9}); run(game, 5.1); dazed(game, g, 'a closing gate');
    game = start('7-3'); g = game.ghosts[0]; away(game); put(game.pac, game.maze, 14, 1, RIGHT); put(g, game.maze, 17, 1, LEFT); g.hold = 9; run(game, 0.4); dazed(game, g, 'a cork');
    // Dazed is harmless: walking into it costs nothing.
    game = start('1-3'); g = game.ghosts[0]; away(game); game.daze(g, 3); Object.assign(g, {state: 'hunt', t: game.pac.t, p: 0}); run(game, 0.2); assert.equal(game.deaths, 0);
});

test('no boss can be left without a way to win: the tokens always come back', {timeout: 600000}, () => {
    for (const stage of BOSSES) for (const mode of levels.DIFFICULTIES) for (const shape of SHAPES) {
        const at = `${stage.id} ${shape} ${mode.key}`, setup = levels.setup(stage, mode, shape), brain = core.createPilot(setup.maze, {goals: true});
        let playing = false; const game = core.createGame({...setup, seed: 5, quick: true, pilot: g => playing ? brain(g) : g.pac.d}); game.step();
        const hide = () => { away(game); game.selves?.forEach(self => { self.at = -1e9; }); };
        // Everything is eaten and wasted, coins and tokens, twice over.
        for (let round = 0; round < 2; round++) {
            hide(); const powers = []; for (let t = 0; t < game.maze.N; t++) if (game.maze.pellets[t] === 2) powers.push(t);
            game.pellets.fill(0); game.left = 0; for (const t of powers) { game.pellets[t] = 2; game.left++; } game.regrow.length = 0;
            game.left++; // one coin is somewhere else, so that this is not the moment when all coins come back
            for (const t of powers) eatAt(game, t); assert.equal(bright(game), 0, `${at}: all gone`); assert.equal(game.regrow.length, powers.length);
            put(game.pac, game.maze, game.maze.start % game.maze.W, game.maze.start / game.maze.W | 0, LEFT); game.rules = {...setup.rules, pacSpeed: 0.001};
            let waited = 0; while (bright(game) < 2) { run(game, 0.1); waited += 0.1; assert(waited < 14, `${at}: ${waited} s without a token`); }
            run(game, 1); assert.equal(bright(game), powers.length); game.rules = setup.rules;
            for (const t of powers) assert(game.maze.variants.every(maze => maze.dist[game.maze.start * maze.N + t] < 255), `${at}: in reach`);
        }
        // Then the fight goes on from there and is won.
        game.ghosts.forEach((g, i) => { g.t = game.maze.home; g.p = 0; g.state = g.kind.partner ? 'gone' : 'house'; g.wait = i; }); game.lives = 9; playing = true;
        for (let i = 0; i < 300 * 120 && !['won', 'over'].includes(game.state); i++) game.step();
        assert.equal(game.state, 'won', at);
    }
    // Taking the last coin does not end a boss level either.
    const game = start('1-3'); away(game); game.pellets.fill(0); game.left = 1; game.pellets[game.maze.id(3, 1)] = 1; eatAt(game, game.maze.id(3, 1)); run(game, 0.1); assert.equal(game.state, 'play'); assert.equal(bright(game), game.maze.pellets.filter(p => p === 2).length);
    // Whoever does not find out is told.
    game.events.length = 0; run(game, 26); assert(game.events.some(e => e.type === 'nudge'));
});

test('world 7: soft walls let you out, fast, and nobody can stop you then', () => {
    const game = start('7-1'), {maze} = game, g = game.ghosts[0]; away(game);
    const row = 1; assert.deepEqual([4, 5, 6].map(x => maze.gate[maze.id(x, row)]), [1, 1, 1]); assert.equal(game.gate, 0);
    put(game.pac, maze, 3, row, RIGHT); run(game, 0.4); assert.equal(game.pac.t, maze.id(3, row), 'a closed wall is a wall');
    put(game.pac, maze, 5, row, RIGHT); game.events.length = 0; run(game, 0.05); assert.equal(game.swallowed, true, 'inside when it closes');
    put(g, maze, 9, row, LEFT); g.hold = 9; run(game, 0.5); assert(game.events.some(e => e.type === 'spat')); assert.equal(g.state, 'eyes', 'like a cork'); assert.equal(game.lives, 3);
    run(game, 2); put(g, maze, game.pac.t % maze.W, game.pac.t / maze.W | 0, LEFT); game.gulp = 0; run(game, 0.05); assert.equal(game.lives, 2, 'but only then');
    const three = start('7-2'); away(three); const seen = new Set(); for (let i = 0; i < 16; i++) { seen.add(three.gate); run(three, 1); } assert.equal(seen.size, 3, 'three shapes');
});

test('the ghosts of world 7: over the fence, down the stairs, and teeth put back', () => {
    let game = start('7-1'), {maze} = game, g = game.ghosts[1]; away(game); game.phase = 1; game.phaseLeft = 99;
    let fence = null; // a place with a fence that is worth a jump, and somebody behind it
    for (let t = 0; t < maze.N && !fence; t++) for (let d = 0; d < 4 && !fence; d++) {
        const behind = t + 2 * [-maze.W, -1, maze.W, 1][d], to = behind + 3 * [-maze.W, -1, maze.W, 1][d];
        if (maze.floor[t] && !maze.house[t] && maze.open[t * 4 + d] < 0 && maze.pellets[behind] === 1 && maze.pellets[to] === 1 && maze.dist[behind * maze.N + to] === 3 && maze.dist[t * maze.N + to] >= 12) fence = {t, d, to};
    }
    put(g, maze, fence.t % maze.W, fence.t / maze.W | 0, fence.d); put(game.pac, maze, fence.to % maze.W, fence.to / maze.W | 0, UP); game.rules = {...game.rules, pacSpeed: 0.001}; g.clock = 0;
    run(game, 1); assert(game.events.some(e => e.type === 'hop'), 'Number Nine jumps');
    game = start('7-2'); away(game); g = game.ghosts[2]; game.pellets.fill(0); game.left = 1; game.rules = {...game.rules, pacSpeed: 0.001}; put(game.pac, game.maze, 1, 1, UP); put(g, game.maze, 24, 11, LEFT); run(game, 4);
    assert(game.left > 1 && game.events.some(e => e.type === 'tooth'), 'Molly puts teeth back');
});

test('world 8: you follow yourself, exactly, and only a token makes that safe', () => {
    const game = start('8-1'), {maze} = game, [self] = game.selves; away(game); game.lives = 9;
    const trail = []; put(game.pac, maze, 20, 14, LEFT);
    for (let i = 0; i < 9 * 120 && game.state === 'play'; i++) { trail.push(game.pac.t); game.step(); if (i === 200) game.turn(UP); }
    assert.equal(self.on, true); assert.equal(self.t, trail[trail.length - 8 * 120], 'the same way, eight seconds later');
    Object.assign(game.pac, {t: self.t, d: self.d, want: self.d, p: self.p, moving: true});
    const was = game.lives; game.step(); assert.equal(game.lives, was - 1, 'do not bump into yourself');
    const other = start('8-1'); away(other); run(other, 9); const mine = other.selves[0]; if (!mine.on) mine.on = true; other.fright = 3; Object.assign(other.pac, {t: mine.t, d: mine.d, want: mine.d, p: mine.p}); other.step();
    assert.equal(mine.on, false); assert.equal(other.lives, 3); assert(other.events.some(e => e.type === 'forgot-self'));
    const boss = start('8-3'), g = boss.ghosts[0]; away(boss); run(boss, 6); const past = boss.selves[0]; past.on = true; put(boss.pac, boss.maze, 25, 1, UP); Object.assign(g, {state: 'hunt', t: past.t, d: past.d, p: 0, hold: 1}); run(boss, 0.05); assert(g.daze > 4, 'it never looks at where you were'); assert.equal(past.on, false); boss.startFright(); bite(boss, g); assert.equal(boss.boss.hp, boss.boss.max - 1);
});

test('world 9: ghosts go where the last sound was, not where you are', () => {
    const game = start('9-1'), {maze} = game, kind = game.ghosts[0].kind; away(game);
    put(game.pac, maze, ...lane(maze, RIGHT, 5)[0], RIGHT); run(game, 0.3); assert.equal(maze.heard, game.pac.t); assert(maze.quiet < 0.3);
    const heard = maze.heard; game.pellets.fill(0); game.left = 5; run(game, 1); assert.notEqual(game.pac.t, heard); assert.equal(kind.target(maze, 0, game.pac.t, RIGHT, 0, 0), heard);
    run(game, 3); assert(maze.corners.includes(kind.target(maze, 0, game.pac.t, RIGHT, 0, 0)), 'after a while they give up');
});

test('9-3 is won by holding still, asking for help and taking its name away, and by nothing else', () => {
    let running = false; const onward = g => { const d = g.pac.d, next = g.maze.next, t = g.pac.t * 4; return [d, (d + 1) & 3, (d + 3) & 3].find(way => next[t + way] >= 0) ?? d; };
    const game = start('9-3', {lives: 1, pilot: g => running ? onward(g) : g.pac.d}), f = game.finale, texts = []; const go = seconds => { run(game, seconds); texts.push(...game.events.splice(0)); };
    game.pellets[game.maze.id(1, 1)] = 2; put(game.pac, game.maze, 2, 1, LEFT); go(0.3); assert.equal(game.fright, 0, 'a token does nothing'); assert(texts.some(e => e.type === 'stare'));
    // Running never helps, and never ends it either.
    running = true; go(30); running = false; assert.equal(game.state, 'play'); assert(f.lives < 1, 'the counter goes below zero'); assert.equal(game.lives >= 1, true, 'the real one does not'); assert.equal(game.boss.hp, 3);
    // Touching anything while it leans in wakes it.
    game.turn(LEFT); go(3); const deep = f.doubt; assert(deep > 0.3); game.turn(LEFT); go(0.05); assert.equal(f.doubt, 0);
    go(4.6 + 5.6 + 7.2); assert.equal(f.phase, 2); assert.equal(game.boss.hp, 2);
    // Alone it always gets you; with company it does not.
    const lives = f.lives; go(9); assert.equal(f.lives, lives - 1); const names = [];
    while (f.phase === 2) { const who = f.call(); if (who) names.push(who.name); assert.equal(f.call(), null, 'one call at a time'); go(1); }
    assert.equal(names.length, 6); assert.deepEqual(finale.CALLS.map(c => c.hurt), finale.CALLS.map(c => c.hurt).slice().sort((a, b) => a - b), 'each call hurts it more'); assert.equal(game.boss.hp, 1);
    // Its name comes back until it is erased faster than it is written.
    go(6); assert(f.ink.some(Boolean)); assert.equal(game.state, 'play');
    for (let i = 0; i < 200 && f.known; i++) { f.erase(); go(0.24); } assert.equal(f.known, 0); go(4); assert.equal(game.state, 'won'); assert.equal(game.boss.hp, 0);
    for (const e of texts.filter(e => e.type === 'say')) assert(e.text.length < 60);
});

test('9-3 gives plainer and plainer hints, and gets easier for slow hands', () => {
    const game = start('9-3'), tips = [], walk = seconds => { for (let i = 0; i < seconds * 120; i++) { if (i % 60 === 0) game.turn([UP, RIGHT, DOWN, LEFT][(i / 60) & 3]); game.step(); } tips.push(...game.events.splice(0).filter(e => e.type === 'hint').map(e => e.text)); };
    walk(66); assert.deepEqual(tips, finale.TIPS[0]);
    const slow = start('9-3'), f = slow.finale; f.phase = 3; let at = 0;
    while (slow.state === 'play' && slow.time < 240) { if (slow.time > at) { f.erase(); at = slow.time + 0.6; } slow.step(); }
    assert.equal(slow.boss.hp < 3, true); assert.equal(f.known, 0, 'fewer than two presses a second are enough in the end');
});

test('level 256 can never be emptied, but it has a way out', () => {
    for (const shape of SHAPES) {
        const game = start('256', {shape}), {maze} = game; away(game);
        const [from, last] = lane(maze, RIGHT, 2);
        for (let t = 0; t < maze.N; t++) if (game.pellets[t] && t !== maze.id(...last)) { game.pellets[t] = 0; game.left--; }
        put(game.pac, maze, ...from, RIGHT); run(game, 0.3);
        assert.equal(game.state, 'play', 'nine coins short'); assert(game.events.some(e => e.type === 'short'));
        for (const n of [5, 2, 6, 2, 5, 6]) {
            const t = maze.key.indexOf(n), d = [0, 1, 2, 3].find(way => maze.open[t * 4 + core.reverse(way)] >= 0), from = maze.open[t * 4 + core.reverse(d)];
            assert.equal(game.state, 'play'); Object.assign(game.pac, {t: from, d, want: d, p: 0}); run(game, 0.17);
        }
        run(game, 0.1); assert.equal(game.state, 'won', shape); assert(game.events.some(e => e.type === 'overflow'));
    }
});

test('the pilot can beat every level and every boss, in both shapes', {timeout: 600000}, () => {
    for (const stage of levels.STAGES) for (const shape of SHAPES) {
        const won = [1, 2, 3].some(seed => play(stage, {seed, shape, limit: 400, lives: 5}).won);
        assert(won, `${stage.id} ${shape}`);
    }
});

test('the pilot beats the new worlds on every difficulty, with the real tricks', {timeout: 600000}, () => {
    for (const stage of levels.STAGES.slice(18)) for (const {key: difficulty} of levels.DIFFICULTIES) for (const shape of SHAPES) assert([1, 2, 3, 4, 5, 6].some(seed => play(stage, {seed, shape, difficulty}).won), `${stage.id} ${shape} ${difficulty}`);
});

test('the pilot still decides quickly with more ghosts and special floors', () => {
    const {times} = play(levels.find('6-2'), {seed: 4, limit: 30});
    times.sort((a, b) => a - b); assert(times[times.length >> 1] < 2, `${times[times.length >> 1]} ms`);
});

test('progress: runs clear levels and lead to the last one, and old practice scores stay saved', () => {
    const data = {}, storage = () => ({getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; }}), p = progressIn(storage);
    assert.equal(p.killOpen(), false, 'the last level is hidden');
    assert.equal(p.isCleared(0), false);
    p.reach(20); assert.equal(p.killOpen(), false, 'walking past the last level is not enough: 6-3 has to be beaten');
    p.clear(0, false, 52.34); p.clear(0, false, 80); assert.equal(p.isCleared(0), true); assert.equal(p.time(0), 52.3); assert.equal(p.killOpen(), false); p.clear(17, true); assert.equal(p.killOpen(), true);
    assert.deepEqual(levels.ALL.map(stage => stage.index), [...Array(28).keys()], 'a level is saved under its place in the list'); assert.equal(levels.KILL.index, 18, 'where it always was');
    const order = []; for (let stage = levels.STAGES[0]; stage; stage = levels.after(stage)) order.push(stage.id);
    assert.deepEqual(order.slice(15, 21), ['6-1', '6-2', '6-3', '7-1', '7-2', '7-3']); assert.deepEqual(order.slice(-2), ['9-3', '256']);
    // A finished run from before worlds 7 to 9 is still finished.
    data.mazeProgress = JSON.stringify({version: 1, open: 18, cleared: [...Array(18).keys()], bosses: [2, 5, 8, 11, 14, 17], times: {17: 60}, practice: {18: 700}, achievements: ['end', 'byte', 'bosses'], difficulty: 'hard'});
    const old = progressIn(storage); assert.equal(old.killOpen(), true); assert.equal(old.bosses(), 6); assert.equal(old.has('end'), true); assert.equal(old.isCleared(19), false);
    old.clear(21, true, 40); assert.equal(old.bosses(), 6); assert.equal(progressIn(storage).isCleared(21), true); assert.equal(progressIn(storage).time(21), 40); old.earn('boss'); assert.equal(JSON.parse(data.mazeProgress).practice[18], 700, 'nothing saved is thrown away');
    assert.equal(p.earn('boss').name, 'Rent strike'); assert.equal(p.earn('boss'), null); assert.equal(progressIn(storage).has('boss'), true);
    for (const junk of ['{', '5', '{"version":1,"open":"x","cleared":[99,"a"],"practice":{"0":-1,"77":5},"achievements":["no"],"difficulty":"god"}']) { data.mazeProgress = junk; const q = progressIn(storage); assert.equal(q.open, 0); assert.equal(q.difficulty, 'normal'); assert.equal(q.bosses(), 0); }
    const blocked = progressIn(() => { throw new Error('SecurityError'); }); blocked.clear(0); assert.equal(blocked.isCleared(0), true);
    assert(ACHIEVEMENTS.length >= 8);
});

test('sprites are clean grids with known colours', () => {
    const check = (name, rows, width, colours) => rows.forEach(row => { assert.equal(row.length, width, name); for (const key of row) assert(key === '.' || colours[key], `${name}: ${key}`); });
    art.BOSSES.forEach((boss, i) => { assert.equal(boss.rows.length, 22); check(`boss ${i}`, boss.rows, boss.whole ? 22 : 11, boss.colours); });
    check('the one who stayed', dreamArt.STAYED.rows, dreamArt.STAYED.rows[0].length, dreamArt.STAYED.colours);
    for (const group of ['FRUIT', 'ITEMS', 'MARKS']) for (const [name, rows] of Object.entries(art[group])) check(name, rows, rows[0].length, art.PALETTE);
    for (const group of ['FRUIT', 'MARKS']) for (const [name, rows] of Object.entries(dreamArt[group])) check(name, rows, rows[0].length, dreamArt.PALETTE);
    for (const [name, rows] of Object.entries(cast.TREATS)) check(name, rows, rows[0].length, cast.FOUND);
    for (const [name, pictures] of [['coin', cast.COINS], ['token', cast.TOKEN]]) pictures.forEach(rows => check(name, rows, rows[0].length, cast.METAL));
    for (const [pose, pictures] of Object.entries(cast.CLASP)) pictures.forEach(rows => check(`Clasp ${pose}`, rows, rows[0].length, cast.LEATHER));

    // Everybody has a look of their own: two different steps, a face and a back, and an outline nobody else has.
    const everybody = [...cast.NEIGHBOURS, ...Object.values(later)], outline = rows => rows.join('|').replace(/[^.|]/g, '#');
    assert.equal(everybody.length, 4 + Object.keys(later).length);
    for (const {name, art: views, colours} of everybody) {
        for (const view of ['side', 'front', 'back']) { views[view].forEach(rows => check(`${name} ${view}`, rows, rows[0].length, colours)); assert.notDeepEqual(views[view][0], views[view][1], `${name} walks`); }
        assert.notDeepEqual(views.front[0], views.back[0], `${name} has a front and a back`);
        for (const left of [0, 3, 7]) { const w = cast.wrap(views.front[0], colours, left); check(`${name} in foil`, w.rows, w.rows[0].length, w.colours); assert(w.rows.some(row => /[1-4]/.test(row)), `${name} is wrapped`); }
    }
    assert.equal(new Set([cast.CLASP.front[0], ...everybody.map(one => one.art.front[0])].map(outline)).size, everybody.length + 1, 'told apart without colour');

});

test('no borrowed names and no network calls in the game', () => {
    for (const file of fs.readdirSync(path.join(__dirname, '../js')).filter(name => /^(maze-|arcade-scores)/.test(name))) {
        const text = fs.readFileSync(path.join(__dirname, '../js', file), 'utf8');
        assert.doesNotMatch(text, /blinky|pinky|inky|clyde|namco|\bsue\b|pac-?man(?!-core|-art|\.js|Core|Art)/i, file);
        assert.doesNotMatch(text, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|innerHTML/, file);
    }
});

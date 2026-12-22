const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/pacman-core.js');
const {compare, play} = require('./pacman-sim.cjs');
const {UP, LEFT, DOWN, RIGHT} = core;
const mazes = Object.entries(core.mazes);
const wide = core.mazes.wide;
const still = game => { game.ghosts.forEach(g => { g.state = 'house'; g.wait = 1e9; }); };
const started = (options = {}) => { const game = core.createGame({maze: wide, quick: true, ...options}); game.step(); return game; };
const run = (game, seconds) => { for (let i = 0; i < seconds * 120; i++) game.step(); };

test('every pellet, the fruit and the tunnel can be reached, with no dead ends', () => {
    for (const [name, maze] of mazes) {
        assert(maze.total > 100, name);
        for (let t = 0; t < maze.N; t++) {
            if (!maze.floor[t]) { assert.equal(maze.pellets[t], 0); continue; }
            assert.notEqual(maze.dist[maze.start * maze.N + t], 255, `${name}: tile ${t} is cut off`);
            assert([0, 1, 2, 3].filter(d => maze.next[t * 4 + d] >= 0).length >= 2, `${name}: tile ${t} is a dead end`);
        }
        assert(maze.floor[maze.fruit]);
        assert.equal(maze.pellets.filter(p => p === 2).length, 4);
        for (const row of maze.rows) assert.equal(row, [...row].reverse().join(''), 'mirrored');
    }
});

test('Pac-Man and hunting ghosts cannot enter the ghost house', () => {
    for (const [, maze] of mazes) for (let t = 0; t < maze.N; t++) for (let d = 0; d < 4; d++) {
        const n = maze.next[t * 4 + d];
        if (n >= 0) assert.equal(maze.house[n] || maze.house[t], 0);
    }
});

test('the tunnel joins both sides for Pac-Man and for ghosts, and slows ghosts', () => {
    for (const [, maze] of mazes) {
        const y = maze.tunnel.indexOf(1) / maze.W | 0, left = maze.id(0, y), right = maze.id(maze.W - 1, y);
        assert.equal(maze.next[left * 4 + LEFT], right);
        assert.equal(maze.next[right * 4 + RIGHT], left);
        const game = core.createGame({maze, quick: true}); game.step(); still(game);
        Object.assign(game.pac, {t: left, d: LEFT, want: LEFT, p: 0});
        run(game, 0.3);
        assert(game.pac.t % maze.W > maze.W / 2, 'Pac-Man comes out on the right');
        const ghost = game.ghosts[0];
        Object.assign(ghost, {state: 'hunt', t: left, d: LEFT, p: 0, turn: false});
        assert.equal(game.ghostSpeed(ghost), game.rules.tunnelSpeed);
        Object.assign(game.pac, {t: maze.id(maze.W - 2, 4), p: 0});
        run(game, 0.5);
        assert(ghost.t % maze.W > maze.W / 2, 'the ghost comes out on the right');
    }
});

test('ghosts only turn back when a phase changes or a power pellet is eaten', () => {
    for (const [name, maze] of mazes) for (let seed = 1; seed <= 6; seed++) {
        const game = core.createGame({maze, seed, quick: true, pilot: core.createPilot(maze, {beam: 4, depth: 8})});
        const last = game.ghosts.map(() => null);
        let legal = 0;
        while (game.time < 60 && game.state !== 'over') {
            const playing = game.state === 'play'; // ghosts are put back at the start after a life or a level
            game.step();
            const allowed = new Set(game.events.filter(e => e.type === 'ghost-turn').map(e => e.i));
            legal += allowed.size;
            game.events.length = 0;
            game.ghosts.forEach((g, i) => {
                const was = last[i];
                if (was && playing && was.state === 'hunt' && g.state === 'hunt' && was.d === core.reverse(g.d)) {
                    assert(allowed.has(i), `${name} seed ${seed}: ghost ${i} turned back at ${game.time.toFixed(2)}s`);
                }
                last[i] = {d: g.d, state: g.state};
            });
        }
        assert(legal > 0, 'phase changes do turn them');
    }
});

test('the four ghosts have different targets', () => {
    const at = (x, y) => wide.id(x, y), pac = at(13, 10), far = at(1, 1), close = at(15, 10);
    const target = (i, tile, scatter = false) => core.ghostTarget(wide, i, tile, pac, LEFT, at(17, 10), scatter);
    assert.equal(target(0, far), pac, 'chaser: straight at Pac-Man');
    assert.equal(target(1, far), at(9, 10), 'ambusher: four tiles ahead');
    assert.equal(target(2, far), at(5, 10), 'flanker: the chaser mirrored through the tile ahead');
    assert.equal(target(3, far), pac, 'shy: approaches from afar');
    assert.equal(target(3, close), wide.corners[3], 'shy: retreats up close');
    assert.equal(new Set([0, 1, 2, 3].map(i => target(i, far, true))).size, 4, 'each has its own corner');
});

test('ghosts leave the house one after another', () => {
    const game = started(), left = {};
    game.pilot = core.createPilot(wide, {beam: 6, depth: 14});
    while (game.time < 14 && game.lives === 3) {
        game.step();
        for (const g of game.ghosts) if (g.state === 'hunt' && left[g.i] === undefined) left[g.i] = game.time;
    }
    assert(left[0] < left[1] && left[1] < left[2] && left[2] < left[3], JSON.stringify(left));
});

test('an eaten ghost goes home by the shortest way, then comes back out', () => {
    const game = started(); still(game);
    const ghost = game.ghosts[0];
    Object.assign(ghost, {state: 'eyes', t: wide.id(1, 14), d: LEFT, p: 0});
    const steps = wide.homeDist[ghost.t];
    let moves = 0, tile = ghost.t;
    while (ghost.state === 'eyes') { game.step(); if (ghost.t !== tile) { moves++; tile = ghost.t; } }
    assert.equal(moves, steps);
    run(game, 2.5);
    assert.equal(ghost.state, 'hunt');
});

test('collisions are caught even when two actors swap tiles in one step', () => {
    const p = (x, y) => ({x, y});
    assert(core.closestApproach(wide, p(4, 4), p(5, 4), p(5, 4), p(4, 4)) < 0.01, 'swap');
    assert(core.closestApproach(wide, p(26, 8), p(27, 8), p(0, 8), p(-1, 8)) < 0.01, 'swap across the tunnel');
    assert(core.closestApproach(wide, p(4, 4), p(5, 4), p(4, 6), p(5, 6)) > 1.9, 'parallel lanes do not touch');
    const game = started(); still(game);
    Object.assign(game.pac, {t: wide.id(4, 4), d: RIGHT, want: RIGHT, p: 0});
    Object.assign(game.ghosts[0], {state: 'hunt', t: wide.id(6, 4), d: LEFT, p: 0});
    game.step(0.2); // one coarse step carries both past each other
    assert.equal(game.lives, 2);
});

test('scoring: pellets, rising ghost scores, fruit, extra life and the next level', () => {
    const game = started(); still(game);
    Object.assign(game.pac, {t: wide.id(3, 4), d: RIGHT, want: RIGHT, p: 0});
    run(game, 0.3);
    assert.equal(game.score, 10);
    Object.assign(game.pac, {t: wide.id(1, 3), d: UP, want: UP, p: 0});
    run(game, 0.2);
    assert.equal(game.score, 60);
    assert(game.fright > 6);
    const points = [];
    for (const ghost of game.ghosts) {
        Object.assign(ghost, {state: 'hunt', scared: true, turn: false, t: game.pac.t, d: game.pac.d, p: game.pac.p});
        game.events.length = 0; game.step();
        points.push(...game.events.filter(e => e.type === 'ghost').map(e => e.points));
    }
    assert.deepEqual(points, [200, 400, 800, 1600]);
    still(game);
    game.fruit = {t: wide.fruit, left: 5, ...core.FRUIT[0]};
    Object.assign(game.pac, {t: wide.fruit - 1, d: RIGHT, want: RIGHT, p: 0});
    const before = game.score; run(game, 0.2);
    assert(game.score >= before + 100); assert.equal(game.fruit, null);
    game.score = 4995; game.pellets.fill(0); game.left = 1; game.pellets[wide.id(5, 4)] = 1;
    Object.assign(game.pac, {t: wide.id(4, 4), d: RIGHT, want: RIGHT, p: 0});
    run(game, 0.4);
    assert.equal(game.lives, 4, 'extra life'); assert.equal(game.level, 2); assert(game.left >= wide.total - 2, 'the board is full again');
});

test('controls: a turn waits for its corner, reversing is immediate', () => {
    const game = started(); still(game);
    Object.assign(game.pac, {t: wide.id(3, 4), d: RIGHT, want: RIGHT, p: 0});
    run(game, 0.1); game.turn(DOWN); run(game, 0.5);
    assert.equal(game.pac.t % wide.W, 5); assert(((game.pac.t / wide.W) | 0) > 4);
    const y = game.position(game.pac).y; game.turn(UP);
    assert.equal(game.pac.d, UP); assert(Math.abs(game.position(game.pac).y - y) < 1e-6, 'no jump'); game.step();
    assert(game.position(game.pac).y < y);
});

test('movement does not depend on the step size', () => {
    const end = dt => { const game = started(); still(game); Object.assign(game.pac, {t: wide.id(2, 14), d: RIGHT, want: RIGHT, p: 0}); for (let t = 0; t < 2 - 1e-9; t += dt) game.step(dt); return game.position(game.pac).x; };
    assert(Math.abs(end(1 / 120) - end(1 / 60)) < 1e-6);
});

test('levels get harder', () => {
    let last = core.levelRules(1);
    for (let level = 2; level <= 10; level++) {
        const rules = core.levelRules(level);
        assert(rules.ghostSpeed[0] > last.ghostSpeed[0]); assert(rules.fright < last.fright); assert(rules.release[3] < last.release[3]);
        last = rules;
    }
    assert(core.levelRules(40).ghostSpeed[0] < core.levelRules(40).pacSpeed);
});

test('high score works with working, blocked and broken storage', () => {
    const data = {}, store = core.createStore(() => ({getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; }}), 'best');
    assert.equal(store.get(), 0); store.set(900); store.set(300); assert.equal(store.get(), 900); assert.equal(data.best, '900');
    const blocked = core.createStore(() => { throw new Error('SecurityError'); }, 'best');
    assert.equal(blocked.get(), 0); blocked.set(700); assert.equal(blocked.get(), 700);
    const junk = core.createStore(() => ({getItem: () => 'abc', setItem() { throw new Error('QuotaExceeded'); }}), 'best');
    assert.equal(junk.get(), 0); junk.set(50); assert.equal(junk.get(), 50);
});

test('the pilot is repeatable, quick and far better than the old greedy rule', () => {
    const pilot = () => core.createPilot(wide);
    assert.equal(play(wide, pilot, 5, 40).score, play(wide, pilot, 5, 40).score);
    const {greedy, forecast} = compare(12, 'wide', 120);
    assert(forecast.clearRate > greedy.clearRate + 0.3, JSON.stringify({greedy, forecast}));
    assert(forecast.score > greedy.score * 3);
    assert(forecast.survival > greedy.survival * 1.5);
    assert(forecast.decisionMedian < 1, `median decision ${forecast.decisionMedian} ms`);
});

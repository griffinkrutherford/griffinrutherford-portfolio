/* Luna as a power-up in both games: what she does, what she must never do, and that every level still ends. */
const test = require('node:test'), assert = require('node:assert/strict');
const levels = require('../js/maze-levels.js'), mazeCore = require('../js/pacman-core.js'), MazeLuna = require('../js/maze-luna.js');
const {core, data} = require('./shooter-sim.cjs'), pilots = require('../js/shooter-pilot.js'), Luna = require('../js/shooter-luna.js'), sprites = require('../js/luna-sprites.js');
const seedFor = stage => { for (let seed = 1; ; seed++) if (MazeLuna.comes(stage, seed)) return seed; };
const seedWithout = stage => { for (let seed = 1; ; seed++) if (!MazeLuna.comes(stage, seed)) return seed; };
const count = game => game.pellets.reduce((n, p) => n + (p ? 1 : 0), 0) + (game.stage.missing || 0);
function board(id, {seed, pilot, luna = true, ...more} = {}) {
    const stage = levels.find(id), setup = levels.setup(stage, levels.DIFFICULTIES[1], more.shape);
    const plain = pilot ? mazeCore.createPilot(setup.maze, {goals: !!stage.boss}) : null;
    return mazeCore.createGame({...setup, luna: luna ? setup.luna : null, seed: seed || seedFor(stage), quick: true, pilot: plain && (stage.autoplay ? stage.autoplay(plain) : plain), ...more});
}
/* Puts her helmet on the tile the runner is about to reach. */
function give(game) {
    const {pac} = game;
    for (let i = 0; i < 2400 && !game.luna.on && game.state !== 'won'; i++) {
        const {maze} = game, ahead = maze.open[pac.t * 4 + pac.d], to = ahead >= 0 ? ahead : maze.start;
        if (!game.pilot && maze.next[pac.t * 4 + pac.d] < 0) game.turn([0, 1, 2, 3].find(d => maze.next[pac.t * 4 + d] >= 0));
        game.item = {t: to, left: 9, name: 'luna'}; game.step();
    }
    assert.ok(game.luna.on);
}

test('her pictures are whole and small', () => {
    for (const [name, frames] of Object.entries(sprites)) if (name !== 'INKS') for (const rows of Array.isArray(frames[0]) ? frames : [frames]) {
        assert.ok(rows.length <= 18 && rows[0].length <= 18, name);
        for (const row of rows) { assert.equal(row.length, rows[0].length, name); for (const key of row) assert.ok(key === '.' || sprites.INKS[key], `${name} ${key}`); }
    }
});

test('aMAZEment: about once a world, never on the first level or on 256, always on the last', () => {
    const seen = levels.ALL.map(stage => Array.from({length: 400}, (_, seed) => MazeLuna.comes(stage, seed)).filter(Boolean).length / 400);
    assert.equal(seen[0], 0); assert.equal(seen[levels.KILL.index], 0); assert.equal(seen[levels.find('9-3').index], 1);
    for (const stage of levels.STAGES.slice(1, -1)) assert.ok(Math.abs(seen[stage.index] - MazeLuna.CHANCE) < .1, stage.id);
});

test('aMAZEment: no coin is counted twice or lost, on any level, with her in it', () => {
    for (const stage of levels.STAGES.slice(1, -1)) {
        const game = board(stage.id, {pilot: true, lives: 30});
        let pellets = 0, eaten = 0, own = 0, last = count(game);
        while (!['over', 'won'].includes(game.state) && game.time < 240) {
            if (game.state === 'play' && !game.luna.on && game.time > 3 && !own) give(game);
            game.step();
            for (const e of game.events) { if (e.type === 'pellet' || e.type === 'power') pellets++; if (e.type === 'luna-coin') own++; }
            game.events.length = 0;
            assert.equal(game.left, count(game), `${stage.id} at ${game.time}`);
            eaten += Math.max(0, last - count(game)); last = count(game);
        }
        assert.equal(game.state, 'won', stage.id);
        if (!stage.boss) assert.ok(pellets >= game.maze.total && own > 5, `${stage.id} ${pellets} ${own}`);
    }
});

test('aMAZEment: the pilot picks her up, and she leaves by herself', () => {
    const game = board('1-2', {pilot: true, lives: 9});
    let came = 0, bye = 0;
    while (game.state !== 'won' && game.time < 200) { game.step(); for (const e of game.events) { if (e.type === 'item' && e.name === 'luna') came++; if (e.type === 'luna-bye') bye++; } game.events.length = 0; }
    assert.equal(came, 1); assert.ok(bye <= 1);
    const other = board('1-2'); give(other);
    for (const g of other.ghosts) g.state = 'gone';
    for (let i = 0; i < 120 * 14; i++) other.step();
    assert.equal(other.luna.on, false);
});

test('aMAZEment: she turns one neighbour round, once, and nobody can catch her', () => {
    const game = board('2-1'); give(game);
    const g = game.ghosts[0], {maze, pac} = game;
    for (const other of game.ghosts.slice(1)) other.state = 'gone';
    let barks = 0;
    for (let i = 0; i < 120 * 6 && game.state === 'play'; i++) {
        if (i % 60 === 0) { let t = pac.t; for (let n = 0; n < maze.N; n++) if (maze.floor[n] && maze.dist[n * maze.N + pac.t] === 4) t = n; Object.assign(g, {t, p: 0, state: 'hunt', scared: false}); }
        Object.assign(game.luna, {t: g.t, p: 0}); game.step();
        for (const e of game.events) if (e.type === 'luna-bark') barks++;
        game.events.length = 0;
    }
    assert.equal(barks, 1); assert.equal(game.luna.on, true);
});

test('aMAZEment: against a boss she carries a token over and leaves the taking to the runner', () => {
    let fetched = 0, fights = 0;
    for (const stage of levels.STAGES.filter(s => s.boss && !s.boss.partner)) {
        const game = board(stage.id); give(game);
        for (const g of game.ghosts) g.state = 'gone';
        for (let i = 0; i < 1200 && (game.pac.moving || game.fright > 0); i++) game.step(); // the runner waits at a wall
        game.luna.left = MazeLuna.SECONDS;
        const bright = [...game.pellets.keys()].filter(t => game.pellets[t] === 2), {maze, pac} = game;
        for (const t of bright) if (maze.dist[pac.t * maze.N + t] < 9) { game.pellets[t] = 0; game.left--; }
        const many = [...game.pellets].filter(p => p === 2).length, hp = game.boss.hp;
        fights++; const were = fetched;
        for (let i = 0; i < 120 * 11 && game.state === 'play'; i++) { game.step(); for (const e of game.events) { if (e.type === 'luna-token') { fetched++; assert.ok(maze.dist[pac.t * maze.N + e.t] <= 3); } } game.events.length = 0; assert.equal(game.left, count(game)); if (fetched > were) break; }
        assert.equal(game.boss.hp, hp); if (many) assert.ok([...game.pellets].filter(p => p === 2).length >= many - 1);
    }
    assert.ok(fetched >= fights - 1, `${fetched} of ${fights}`);
});

test('aMAZEment: what she carries is put back when everybody is put back', () => {
    const game = board('3-3'); give(game);
    const far = [...game.pellets.keys()].find(t => game.pellets[t] === 2);
    game.pellets[far] = 0; game.left--; game.luna.carries = far; game.die(0);
    for (let i = 0; i < 5; i++) game.step();
    assert.equal(game.pellets[far], 2); assert.equal(game.left, count(game)); assert.equal(game.luna.on, false);
});

test('aMAZEment: the last boss notices her once and is beaten the same way', () => {
    const game = board('9-3', {pilot: true}); let lines = 0;
    while (game.state !== 'won' && game.time < 400) { if (game.time > 1 && !game.luna.on && !lines && game.state === 'play') give(game); game.step(); for (const e of game.events) if (e.type === 'say' && e.text === MazeLuna.LINE) lines++; game.events.length = 0; }
    assert.equal(game.state, 'won'); assert.equal(lines, 1); assert.ok(MazeLuna.LINE.length < 60);
});

test('aMAZEment: without her everything is as it was', () => {
    for (const id of ['1-1', '2-2', '4-1']) {
        const stage = levels.find(id), seed = seedWithout(stage), runs = [true, false].map(luna => { const game = board(id, {pilot: true, seed, luna}); while (!['over', 'won'].includes(game.state)) { game.step(); game.events.length = 0; } return [game.score, game.time, game.state]; });
        assert.deepEqual(runs[0], runs[1]);
    }
});

const idle = {move: 0, climb: 0, fire: false};
/* A quiet stage with nobody in it but the ship and her. */
function sky(id = '2-1', more = {}) {
    const g = core.createGame({data, seed: 3, start: id, practice: true, ...more});
    while (g.state === 'ready') g.step(idle);
    const item = g.items[0]; Object.assign(item, {on: true, kind: 'luna', x: g.ship.x, y: g.ship.y, t: 0, high: false});
    g.drain(); g.step(idle);
    assert.ok(g.luna.on);
    return g;
}
const step = (g, seconds, input = idle, each) => { const seen = {}; for (let i = 0; i < seconds * 120; i++) { g.ship.safe = 9; g.step(input); for (let k = 0; k < g.eventCount; k++) seen[g.events[k].type] = (seen[g.events[k].type] || 0) + 1; each?.(g); g.drain(); } return seen; };

test('Kaleidovoid: about once a world, never in the first stage, always in the two last fights', () => {
    const came = [];
    for (let seed = 1; seed <= 3; seed++) {
        const g = core.createGame({data, difficulty: 'calm', seed: seed * 991}), pilot = pilots.create({}), here = [], fell = new Set(); g.lives = 99;
        while (g.time < 3600 && g.state !== 'over' && (g.state !== 'ending' || g.stage.onward)) { if (g.state === 'ending') g.onward(); g.lives = 9; g.step(pilot.fly(g)); if (g.stage.final) for (const i of g.items) if (i.on && i.kind === 'luna') fell.add(g.stage.id); for (let i = 0; i < g.eventCount; i++) if (g.events[i].type === 'luna') here.push(g.stage.id); g.drain(); }
        assert.equal(g.state, 'ending'); assert.deepEqual([...fell], ['7-F', '10-F']); assert.ok(!here.includes('1-1'));
        const plain = here.filter(id => !/F$/.test(id)).map(id => id.split('-')[0]); assert.equal(new Set(plain).size, plain.length, here.join());
        came.push(here.length);
    }
    assert.ok(came.reduce((a, b) => a + b) / 3 > 4, came.join());
});

test('Kaleidovoid: she brings what falls, and a loose fighter', () => {
    const g = sky(); Object.assign(g.items[1], {on: true, kind: 'prism', x: g.ship.x > 90 ? 30 : 150, y: 60, t: 0, high: false});
    const seen = step(g, 4); assert.ok(seen.lunaFetch >= 1 && seen.item >= 1); assert.equal(g.power.a, 'prism');
    Object.assign(g.strays[0], {on: true, kind: 'star', x: 20, y: 150, vx: 0, vy: -20, t: 0, loose: true, waits: false});
    assert.equal(step(g, 4).captured, 1); assert.equal(g.ship.ships, 2);
});

test('Kaleidovoid: five shots in the helmet make one moonbeam', () => {
    const g = sky(); let n = 0;
    const seen = step(g, 6, idle, () => { for (const b of g.bullets) b.on = false; if (n < 5 * 60 && n++ % 60 === 0) Object.assign(g.bullets[0], {on: true, x: g.luna.x, y: g.luna.y, vx: 0, vy: 1, speed: 1, accel: 0, turn: 0, wobble: 0, size: 1, t: 1, near: false}); });
    assert.equal(seen.lunaCatch, 5); assert.equal(seen.moonbeam, 1);
});

test('Kaleidovoid: she fires a third of what the ship fires, whatever it holds, and always loose', () => {
    for (const kind of ['', 'prism', 'comet']) {
        const g = sky(); if (kind) g.take(kind);
        let ship = 0, hers = 0; const known = new Map();
        step(g, 3, {move: 0, climb: 0, fire: true}, () => { for (const s of g.shots) if (s.on && s.life < .009 && known.get(s) !== g.time) { known.set(s, g.time); if (s.loose) hers++; else ship++; } });
        assert.ok(hers / ship > .25 && hers / ship < .42, `${kind} ${hers} of ${ship}`);
    }
});

test('Kaleidovoid: she goes after a while, with a wave, and cannot hold a stage open', () => {
    const g = sky(), seen = step(g, Luna.SECONDS + 5); assert.equal(seen.lunaBye, 1); assert.equal(g.luna.on, false);
});

test('Kaleidovoid: a boss that must not be shot notices nothing she does; the last one says its line once', () => {
    const g = core.createGame({data, seed: 5, start: '10-F', practice: true}); while (g.state === 'ready' || g.boss.entering > 0) g.step(idle);
    Object.assign(g.items[0], {on: true, kind: 'luna', x: g.ship.x, y: g.ship.y, t: 0, high: false}); g.drain(); g.step(idle); assert.ok(g.luna.on);
    const before = g.boss.last.hunger; let lines = 0, frames = 0;
    const seen = step(g, 11, idle, () => {
        if (frames++ === 480) { g.luna.caught = Luna.FULL - 1; Object.assign(g.bullets.find(b => !b.on), {on: true, x: g.luna.x, y: g.luna.y, vx: 0, vy: 1, speed: 1, accel: 0, turn: 0, wobble: 0, size: 1, t: 1, near: false}); }
        for (let k = 0; k < g.eventCount; k++) if (g.events[k].type === 'lunaSeen') { lines++; assert.equal(g.boss.last.word, Luna.NOTICED.last); }
    });
    assert.ok(seen.moonbeam >= 1); assert.ok(g.boss.last.quiet > 10, 'her beam does not end the quiet');
    assert.equal(lines, 1); assert.ok(g.boss.last.hunger < before);
    for (const line of Object.values(Luna.NOTICED)) assert.match(line, /^[A-Z ]+$/);
});

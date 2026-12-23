const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const core = require('../js/pacman-core.js');
const layouts = require('../js/maze-layouts.js');
const ghosts = require('../js/maze-ghosts.js');
const levels = require('../js/maze-levels.js');
const art = require('../js/maze-art.js');
const pixels = require('../js/pacman-art.js');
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
const put = (e, maze, x, y, d) => Object.assign(e, {t: maze.id(x, y), d, p: 0, ...('want' in e ? {want: d} : {state: 'hunt', turn: false})});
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
    for (const stage of levels.STAGES.filter(s => s.rule === 'ice')) for (const shape of SHAPES) {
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

test('six worlds, each with its own mazes, rule, art and colours, and a boss at the end', () => {
    assert.equal(levels.STAGES.length, 18);
    assert.equal(new Set(levels.STAGES.map(s => `${s.theme.primary}${s.theme.secondary}`)).size, 18);
    assert.equal(new Set(levels.STAGES.filter(s => !s.boss).map(s => s.layout)).size, 12);
    assert.equal(new Set(levels.STAGES.map(s => s.rule)).size, 6);
    assert.deepEqual(levels.STAGES.filter(s => s.boss).map(s => s.id), ['1-3', '2-3', '3-3', '4-3', '5-3', '6-3']);
    assert.equal(new Set(levels.STAGES.filter(s => s.boss).map(s => s.boss.key)).size, 6);
    for (const key of Object.keys(ghosts)) assert(levels.STAGES.some(s => s.cast.includes(ghosts[key])), `${key} appears`);
    for (const stage of levels.ALL) {
        assert(art.WALLS[stage.art], stage.art); assert(art.FRUIT[stage.fruit] || pixels.FRUIT[stage.fruit], stage.fruit);
        for (const colour of Object.values(stage.theme)) assert.match(colour, /^#[0-9a-f]{6}$/);
        for (const item of stage.items || []) assert(art.ITEMS[item]);
    }
});

test('difficulties change speed, cunning, fright, lives and points', () => {
    const [easy, plain, hard, eater] = levels.DIFFICULTIES.map(d => levels.rules(levels.find('4-2'), d));
    for (const [a, b] of [[easy, plain], [plain, hard], [hard, eater]]) { assert(a.ghostSpeed[0] < b.ghostSpeed[0]); assert(a.fright > b.fright); assert(a.cunning <= b.cunning); }
    assert.deepEqual(levels.DIFFICULTIES.map(d => d.lives), [5, 3, 3, 1]);
    for (const stage of levels.STAGES) for (const mode of levels.DIFFICULTIES) { const r = levels.rules(stage, mode); if (mode.key !== 'eater') assert(r.ghostSpeed[0] < r.pacSpeed * 1.01, `${stage.id} ${mode.key}`); assert(r.fright > 1.5); }
    const game = start('1-1', {factor: 2.5}); away(game); put(game.pac, game.maze, 3, 4, RIGHT); run(game, 0.3);
    assert.equal(game.score, 25);
});

test('floors: ice holds a direction, belts carry, portals join, gates take turns, the lantern burns down', () => {
    let game = start('2-1'); away(game);
    put(game.pac, game.maze, 6, 1, RIGHT); run(game, 0.2); // the ice begins at column 7
    game.turn(RIGHT); run(game, 0.3); game.turn(LEFT); run(game, 0.3);
    assert.equal(game.pac.d, RIGHT, 'no turning back on ice');

    game = start('4-1'); away(game);
    const pace = (dir, x) => { put(game.pac, game.maze, x, 4, dir); game.pac.moving = true; const from = game.position(game.pac).x; run(game, 0.2); return Math.abs(game.position(game.pac).x - from); };
    assert(pace(LEFT, 6) > pace(RIGHT, 3) * 2, 'with the belt and against it');
    game.pellets[game.maze.id(1, 3)] = 2; put(game.pac, game.maze, 1, 4, UP); run(game, 0.3); assert.equal(game.beltFlip, true);

    game = start('5-1'); away(game);
    const a = game.maze.portal.findIndex(t => t >= 0), twin = game.maze.portal[a], into = [0, 1, 2, 3].find(d => game.maze.next[(a + [27, 1, -27, -1][d]) * 4 + d] === twin);
    Object.assign(game.pac, {t: a + [27, 1, -27, -1][into], d: into, want: into, p: 0}); run(game, 0.2);
    assert(game.maze.dist[twin * game.maze.N + game.pac.t] <= 1, 'out on the other side');

    game = start('6-1'); away(game);
    const shut = game.maze; run(game, 7.2); assert.notEqual(game.maze.next, shut.next); assert(game.events.some(e => e.type === 'gate-warn'));

    game = start('3-1'); away(game); put(game.pac, game.maze, 1, 1, UP); game.pellets.fill(0); game.left = 5; const light = game.light; run(game, 4); assert(game.light < light - 0.5);
});

test('the new ghosts do what their notes say', () => {
    const {maze} = start('1-2');
    assert.equal(ghosts.echo.target(maze, 0, maze.id(1, 4)), maze.id(25, 4), 'Echo mirrors you');

    let game = start('3-2'), g = game.ghosts.find(one => one.kind.key === 'peep'); away(game);
    put(g, game.maze, 6, 14, LEFT); put(game.pac, game.maze, 2, 14, RIGHT); game.pac.p = 0; game.rules = {...game.rules, pacSpeed: 0.001};
    run(game, 1); const held = g.t; assert(game.maze.dist[held * game.maze.N + maze.id(6, 14)] <= 1, 'watched, Peep stands still');
    game.pac.p = 0; game.pac.d = game.pac.want = LEFT; run(game, 0.4); assert.notEqual(g.t, held, 'and comes when you look away');

    game = start('5-1'); away(game); g = game.ghosts[1]; const other = game.ghosts[2];
    assert.equal(other.state, 'gone'); put(g, game.maze, 25, 1, LEFT); put(game.pac, game.maze, 1, 14, LEFT); game.phase = 1; game.phaseLeft = 3; run(game, 0.5);
    assert.equal(other.state, 'hunt', 'Twofer splits'); game.phase = 2; game.phaseLeft = 40; game.lives = 99;
    for (let i = 0; i < 40 * 120 && other.state !== 'gone' && game.state === 'play'; i++) game.step();
    assert.equal(other.state, 'gone', 'and joins up to rest');

    game = start('4-1'); away(game); g = game.ghosts[1]; put(g, game.maze, 12, 12, LEFT); put(game.pac, game.maze, 25, 1, LEFT); game.rules = {...game.rules, pacSpeed: 0.001}; run(game, 3);
    assert(game.bricks.length > 0, 'Brix lays bricks');
    const tile = game.maze.id(3, 1); game.rules = levels.rules(game.stage, normal); away(game); game.bricks.splice(0, 9, {t: tile, left: 9}); put(game.pac, game.maze, 2, 1, RIGHT); run(game, 0.15); assert.equal(game.pac.t, game.maze.id(2, 1), 'slow through a brick'); run(game, 0.5); assert.equal(game.bricks.length, 0, 'but through');

    game = start('2-2'); away(game); g = game.ghosts[1]; put(g, game.maze, 25, 14, LEFT); put(game.pac, game.maze, 18, 14, LEFT); game.rules = {...game.rules, pacSpeed: 0.001}; game.step();
    assert(g.run && g.hold > 0.4, 'Bolt crouches first'); assert(game.events.some(e => e.type === 'tell')); run(game, 0.7); assert(g.boost > 1.5 || game.state !== 'play', 'then runs');

    game = start('6-1'); away(game); g = game.ghosts[1]; put(g, game.maze, 1, 1, RIGHT); put(game.pac, game.maze, 25, 14, LEFT); run(game, 1); assert.equal(g.asleep, true); assert.equal(g.t, game.maze.id(1, 1), 'Doze sleeps');
});

test('power-ups, chains and the shield', () => {
    const game = start('1-1'), {maze} = game; away(game);
    const take = name => { game.item = {t: maze.fruit, left: 5, name}; put(game.pac, maze, 14, 10, LEFT); run(game, 0.2); assert.equal(game.item, null, name); };
    take('double'); assert(game.double > 10); let was = game.score; put(game.pac, maze, 3, 4, RIGHT); run(game, 0.16); assert.equal(game.score - was, 20);
    take('magnet'); was = game.left; put(game.pac, maze, 5, 13, UP); run(game, 0.2); assert(was - game.left >= 3, 'dots come along'); game.magnet = 0;
    take('freeze'); put(game.ghosts[0], maze, 1, 14, RIGHT); run(game, 0.5); assert.equal(game.ghosts[0].t, maze.id(1, 14), 'nobody moves'); game.frozen = 0;
    take('shield'); put(game.pac, maze, 10, 14, RIGHT); put(game.ghosts[0], maze, 13, 14, LEFT); run(game, 0.4); assert.equal(game.lives, 3); assert.equal(game.shield, false); assert.equal(game.ghosts[0].state, 'eyes');
    game.chain = 19; game.chainLeft = 1; game.pellets[maze.id(2, 1)] = 1; put(game.pac, maze, 1, 1, RIGHT); game.events.length = 0; run(game, 0.16);
    assert.equal(game.events.find(e => e.type === 'chain').points, 50);
});

test('each boss has one weakness, and bright pellets alone do not beat the ones that ignore them', () => {
    for (const id of ['2-3', '3-3', '4-3', '6-3']) { const game = start(id), hp = game.boss.hp; game.startFright(); assert.equal(game.ghosts[0].scared, false, id); assert.equal(game.boss.hp, hp); }
    let game = start('1-3'), g = game.ghosts[0]; game.startFright(); put(g, game.maze, 6, 14, LEFT); put(game.pac, game.maze, 4, 14, RIGHT); run(game, 0.4); assert.equal(game.boss.hp, 2, 'a bite when it is scared'); assert(g.stun > 0);

    game = start('2-3'); g = game.ghosts[0]; put(g, game.maze, 8, 1, LEFT); put(game.pac, game.maze, 1, 3, DOWN); Object.assign(g, {run: true, boost: 2.5}); run(game, 1.2); assert.equal(game.boss.hp, 2, 'icicles'); assert(game.marks.some(m => m.on), 'they need time to grow back');

    game = start('3-3'); g = game.ghosts[0]; put(g, game.maze, 25, 14, LEFT); for (const mark of game.marks) game.stage.onMark(game, mark); assert.equal(g.scared, true, 'all lamps lit'); put(g, game.maze, 6, 14, LEFT); put(game.pac, game.maze, 4, 14, RIGHT); run(game, 0.4); assert.equal(game.boss.hp, 2);

    game = start('4-3'); g = game.ghosts[0]; away(game); const lever = game.marks[0]; put(game.pac, game.maze, 25, 14, UP); put(g, game.maze, 25, 1, LEFT); g.hold = 9; g.t = lever.zone[1]; game.stage.onMark(game, lever); run(game, 1); assert.equal(game.boss.hp, 2, 'the press');

    game = start('5-3'); game.startFright(); const [sun, moon] = game.ghosts; sun.kind.caught(game, sun); assert.equal(game.boss.hp, 3, 'one is not enough'); moon.kind.caught(game, moon); assert.equal(game.boss.hp, 2);

    game = start('6-3'); g = game.ghosts[0]; away(game); put(game.pac, game.maze, 25, 14, UP); const gate = game.maze.gate.indexOf(2); Object.assign(g, {state: 'hunt', t: gate, p: 0, hold: 9}); run(game, 5.1); assert.equal(game.boss.hp, 3, 'a closing gate');
});

test('level 256 cannot be eaten empty, but it has a way out', () => {
    for (const shape of SHAPES) {
        const game = start('256', {shape}), {maze} = game; away(game);
        for (let t = 0; t < maze.N; t++) if (game.pellets[t] && t !== maze.id(1, 1)) { game.pellets[t] = 0; game.left--; }
        put(game.pac, maze, 2, 1, LEFT); run(game, 0.3);
        assert.equal(game.state, 'play', 'nine dots short'); assert(game.events.some(e => e.type === 'short'));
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

test('the pilot still decides quickly with more ghosts and special floors', () => {
    const {times} = play(levels.find('6-2'), {seed: 4, limit: 30});
    times.sort((a, b) => a - b); assert(times[times.length >> 1] < 2, `${times[times.length >> 1]} ms`);
});

test('progress: counted runs clear levels and lead to the last one, practice only keeps its own best', () => {
    const data = {}, storage = () => ({getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; }}), p = progressIn(storage);
    assert.equal(p.isOpen(0) && p.isOpen(17), true); assert.equal(p.isOpen(18), false, 'the last level is hidden');
    assert.equal(p.practise(0, 900), true); assert.equal(p.practise(0, 500), false); assert.equal(p.best(0), 900); assert.equal(p.isCleared(0), false);
    p.clear(0, false, 52.34); p.clear(0, false, 80); assert.equal(p.isCleared(0), true); assert.equal(p.time(0), 52.3); assert.equal(p.isOpen(18), false); p.clear(17, true); assert.equal(p.isOpen(18), true);
    assert.equal(p.earn('boss').name, 'Rent strike'); assert.equal(p.earn('boss'), null); assert.equal(progressIn(storage).has('boss'), true);
    for (const junk of ['{', '5', '{"version":1,"open":"x","cleared":[99,"a"],"practice":{"0":-1,"77":5},"achievements":["no"],"difficulty":"god"}']) { data.mazeProgress = junk; const q = progressIn(storage); assert.equal(q.open, 0); assert.equal(q.best(0), 0); assert.equal(q.difficulty, 'normal'); assert.equal(q.bosses(), 0); }
    const blocked = progressIn(() => { throw new Error('SecurityError'); }); blocked.clear(0); assert.equal(blocked.isCleared(0), true);
    assert(ACHIEVEMENTS.length >= 8);
});

test('sprites are clean grids with known colours', () => {
    const check = (name, rows, width, colours) => rows.forEach(row => { assert.equal(row.length, width, name); for (const key of row) assert(key === '.' || colours[key], `${name}: ${key}`); });
    art.HEADS.forEach((rows, i) => { assert.equal(rows.length, 11); check(`head ${i}`, rows, 14, {W: '#fff', ...art.BODIES[i]}); });
    art.BOSSES.forEach((boss, i) => { assert.equal(boss.rows.length, 22); check(`boss ${i}`, boss.rows, boss.whole ? 22 : 11, boss.colours); });
    for (const group of ['FRUIT', 'ITEMS', 'MARKS']) for (const [name, rows] of Object.entries(art[group])) check(name, rows, rows[0].length, art.PALETTE);
    const outline = rows => rows.join('|').replace(/[^.|]/g, '#');
    assert.equal(new Set([...art.HEADS, ...pixels.GHOSTS.map(frames => frames[0].slice(0, 11))].map(outline)).size, 11, 'told apart without colour');
});

test('no borrowed names and no network calls in the game', () => {
    for (const file of fs.readdirSync(path.join(__dirname, '../js')).filter(name => /^(maze-|arcade-scores)/.test(name))) {
        const text = fs.readFileSync(path.join(__dirname, '../js', file), 'utf8');
        assert.doesNotMatch(text, /blinky|pinky|inky|clyde|namco|\bsue\b|pac-?man(?!-core|-art|\.js|Core|Art)/i, file);
        assert.doesNotMatch(text, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|innerHTML/, file);
    }
});

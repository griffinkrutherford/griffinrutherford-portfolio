const test = require('node:test'), assert = require('node:assert/strict');
const {core, data, playStage, playRun} = require('./shooter-sim.cjs');
const {W, H, STEP, SHIP_Y, HIGH, SHIP_SPEED, DIFFICULTIES, STATES} = core, {STAGES, WORLDS, BOSSES, PATHS, RULES} = data;
const TOTAL = 42, still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false};
const start = (id, more) => { const g = core.createGame({data, seed: 7, start: id, practice: true, ...more}); g.timer = 0; g.step(still); return g; };
const run = (g, seconds, input = still, watch) => { for (let i = 0; i < seconds / STEP; i++) { g.step(input); watch?.(g); for (let k = 0; k < g.eventCount; k++) seen(g).push({...g.events[k]}); g.drain(); } };
const log = new WeakMap(), seen = g => { if (!log.has(g)) log.set(g, []); return log.get(g); };
const types = g => seen(g).map(e => e.type);
const clearSky = g => { for (const e of g.enemies) e.state = STATES.OFF; for (const b of g.bullets) b.on = false; };
const enemy = (g, role, x, y, more) => Object.assign(g.enemies.find(e => e.state === STATES.OFF), {state: STATES.FALL, role, x, y, vx: 0, vy: 0, hp: 1, hue: -1, home: false, dancer: false, carry: false, snare: 0, t: 0, hurt: 0, d: 0, ox: 0, oy: 0, ...more});
const shot = (g, x, y, more) => Object.assign(g.shots.find(s => !s.on), {on: true, x, y, vx: 0, vy: -core.SHOT_SPEED, hue: -1, beat: false, life: 0, volley: 9999, ...more});
const bullet = (g, x, y, vx, vy) => Object.assign(g.bullets.find(b => !b.on), {on: true, x, y, vx, vy, speed: Math.hypot(vx, vy), accel: 0, turn: 0, wobble: 0, size: 1, hue: -1, t: 0, near: false});

test('the journey: 30 stages and seven worlds to the end, then more worlds after it, a boss each, no stage left out', () => {
    assert.equal(STAGES.length, TOTAL); assert.equal(WORLDS.length, 7 + (TOTAL - 30) / 4); assert.equal(new Set(STAGES.map(s => s.id)).size, TOTAL);
    const byId = Object.fromEntries(STAGES.map(s => [s.id, s])), reached = new Set();
    const walk = id => { if (!id || reached.has(id)) return; reached.add(id); const {next} = byId[id]; typeof next === 'object' && next ? (walk(next.low), walk(next.high)) : walk(next); };
    walk('1-1'); assert.equal(reached.size, 30);
    walk(byId['7-F'].onward); assert.equal(reached.size, TOTAL); assert.equal(byId['10-F'].next, null);
    for (const w of WORLDS) assert(STAGES.some(s => s.world === w.id && s.kind === 'boss'), w.id);
    assert.equal(byId['7-F'].next, null); assert.equal(Object.keys(BOSSES).length, 8 + WORLDS.length - 7);
    for (const s of STAGES) {
        if (s.kind === 'boss') assert(BOSSES[s.boss], s.id);
        for (const e of s.entries || []) for (const p of [].concat(e.path)) assert(PATHS[p.replace('~', '')], `${s.id} ${p}`);
        for (const w of s.waves || []) w.role === 'rock' ? assert(w.xs.length) : assert(PATHS[w.path.replace('~', '')], `${s.id} ${w.path}`);
        for (const r of Object.keys(s.rules || {})) assert(RULES[r], `${r} is explained`);
    }
});

test('flight paths are smooth, evenly cut and mirrored exactly', () => {
    const paths = core.compilePaths(PATHS);
    for (const [name, p] of Object.entries(paths)) {
        assert(p.length > 180, name);
        for (let i = 1; i < p.x.length; i++) { const d = Math.hypot(p.x[i] - p.x[i - 1], p.y[i] - p.y[i - 1]); assert(d > .5 && d < 2.05, `${name} step ${d}`); }
        if (name[0] !== '~') assert(Math.abs(p.x[20] + paths['~' + name].x[20] - W) < 1e-3);
        assert(p.x[0] <= 0 || p.x[0] >= W || p.y[0] <= 0 || p.y[0] >= H - 60, `${name} starts off the screen`);
    }
});

test('the same seed and input give the same game', () => {
    assert.deepEqual(playStage('2-2', 'fever', 4), playStage('2-2', 'fever', 4));
    assert.notDeepEqual(playStage('2-2', 'fever', 4), playStage('2-2', 'fever', 5));
});

test('enemies settle into the formation, breathe, and dive from it', () => {
    const g = start('1-1'); g.ship.safe = 1e9;
    let settled = 0, dived = false, low = Infinity, high = 0;
    run(g, 14, still, () => { const n = g.enemies.filter(e => e.state === STATES.SLOT); settled = Math.max(settled, n.length); if (g.enemies.some(e => e.state === STATES.DIVE)) dived = true; if (g.grid.joined === 1) for (const e of n) if (e.col === 0) { low = Math.min(low, e.x); high = Math.max(high, e.x); } });
    assert(settled >= 20, `${settled} settled`); assert(dived); assert(high - low > 4, 'the formation moves');
});

test('a captor takes a reserve ship; winning it back gives two, then three side by side', () => {
    const g = start('1-1'); clearSky(g); g.left = 99;
    for (const want of [2, 3]) {
        g.ship.safe = 0; g.ship.x = 90; const lives = g.lives;
        const captor = enemy(g, 'captor', 90, 142, {state: STATES.SNARE, snare: .01, hp: 2, ox: 90, home: true, col: 3, row: 0});
        for (let i = 0; i < 1000 && !captor.carry; i++) { for (const e of g.enemies) if (e !== captor) e.state = STATES.OFF; run(g, STEP); }
        assert(captor.carry); assert.equal(g.lives, lives - 1);
        for (let i = 0; i < 400; i++) { for (const e of g.enemies) if (e !== captor) e.state = STATES.OFF; run(g, STEP); }
        captor.hp = 1; captor.state = STATES.FALL; captor.x = 60; captor.y = 100; captor.vy = 0; shot(g, 60, 112);
        for (let i = 0; i < 500; i++) { for (const e of g.enemies) if (e !== captor) e.state = STATES.OFF; run(g, STEP); }
        assert.equal(g.ship.ships, want);
    }
    assert(types(g).includes('capture') && types(g).includes('rescue'));
    const x = g.ship.x, before = g.lives; g.ship.safe = 0; for (const b of g.bullets) b.on = false; bullet(g, x, SHIP_Y - 1, 0, 40); run(g, .05);
    assert.equal(g.lives, before - 1, 'a hit costs a ship of the reserve'); assert.equal(g.ship.ships, 3, 'and nobody at its side');
});

test('the last ship is never taken', () => {
    const g = start('1-1'); clearSky(g); g.lives = 1;
    enemy(g, 'captor', 90, 142, {state: STATES.SNARE, snare: .01, hp: 2, ox: 90, home: true, col: 3, row: 0});
    run(g, 3); assert(!types(g).includes('capture'));
});

test('hits: a bullet costs a ship, a halo saves it, the hit box is smaller than the ship', () => {
    const g = start('1-3'); g.ship.safe = 0;
    bullet(g, g.ship.x + 6, SHIP_Y - 1, 0, 30); run(g, .1); assert.equal(g.lives, 3, 'a near miss is a miss'); assert(types(g).includes('bulletNear'));
    g.ship.halo = true; bullet(g, g.ship.x, SHIP_Y - 1, 0, 30); run(g, .05); assert.equal(g.lives, 3); assert.equal(g.ship.halo, false);
    g.ship.safe = 0; bullet(g, g.ship.x, SHIP_Y - 1, 0, 30); run(g, .05); assert.equal(g.lives, 2);
});

test('scoring: chains multiply, diving doubles, the beat doubles, difficulty scales', () => {
    const one = (more, setup, options) => { const g = start('2-1', options); clearSky(g); g.chain = 0; g.multiplier = 1; setup?.(g); const before = g.score; enemy(g, 'wing', 60, 80, more); shot(g, 60, 90, {beat: !!setup?.beat}); run(g, .1); return g.score - before; };
    const plain = one({});
    assert.equal(plain, 80); assert.equal(one({state: STATES.DIVE, a: 0, speed: 0, t: 1, turn: 1}), 160);
    const beat = g => {}; beat.beat = true; assert.equal(one({}, beat), 160);
    assert.equal(one({}, g => { g.chain = 15; g.multiplier = 2; g.chainTime = 2; }), 240);
    assert.equal(one({}, null, {difficulty: 'abyss'}), 160); assert.equal(one({}, null, {difficulty: 'calm'}), 40);
});

test('a fresh press on the beat is a beat shot; holding never is', () => {
    const at = (beat, input) => { const g = start('2-1'); clearSky(g); g.beat = beat; g.ship.cool = 0; g.step({...still, ...input}); return g.shots.find(s => s.on)?.beat; };
    assert.equal(at(8, {tap: true}), true); assert.equal(at(8.5, {tap: true}), false); assert.equal(at(8, {fire: true}), false);
});

test('two colors: only the matching shot hurts, except on Calm where the wrong one does half', () => {
    const hit = (hue, difficulty) => { const g = start('3-1', {difficulty}); clearSky(g); const e = enemy(g, 'grunt', 60, 80, {hue: 0}); shot(g, 60, 90, {hue}); run(g, .1); return e.state === STATES.OFF ? 0 : e.hp; };
    assert.equal(hit(0), 0); assert.equal(hit(1), 1); assert.equal(hit(1, 'calm'), .5);
    const g = start('3-1'); g.step({...still, shift: true}); assert.equal(g.ship.hue, 1);
});

test('wells turn shots but never change their speed', () => {
    const g = start('4-1'); clearSky(g); g.wells[0].x = g.wells[0].x0 = 90; g.wells[0].sway = 0;
    const s = shot(g, 74, 200); run(g, .25); assert(s.vx > 20, `bent by ${s.vx}`); assert(Math.abs(Math.hypot(s.vx, s.vy) - core.SHOT_SPEED) < .01);
});

test('joined edges: the ship leaves on one side and arrives on the other', () => {
    const g = start('5-1'); g.ship.safe = 1e9; let far = 0; run(g, 1, {...still, move: 1}, () => { far = Math.max(far, g.ship.x); }); assert(far > 175); assert(g.ship.x < 90);
    const h = start('1-1'); run(h, 2, {...still, move: 1}); assert.equal(h.ship.x, 171);
});

test('the ship flies forward and back, from the starting line to the middle, and slanting is no faster', () => {
    const g = start('1-3'); g.ship.safe = 1e9;
    run(g, .5, {...still, climb: 1}); assert(Math.abs(SHIP_Y - g.ship.y - SHIP_SPEED / 2) < 1.5); assert.equal(g.ship.x, 90);
    run(g, 2, {...still, climb: 1}); assert.equal(g.ship.y, HIGH); run(g, 2, {...still, climb: -1}); assert.equal(g.ship.y, SHIP_Y);
    for (const input of [{move: 1, climb: 1}, {move: 1}, {climb: 1}]) { g.ship.x = 90; g.ship.y = SHIP_Y; run(g, .3, {...still, ...input}); const far = Math.hypot(g.ship.x - 90, SHIP_Y - g.ship.y); assert(Math.abs(far - SHIP_SPEED * .3) < 1.1, `${JSON.stringify(input)} ${far}`); }
    g.ship.x = 90; g.ship.y = 200; run(g, 10 * STEP, {...still, drag: 1, lift: 1}); assert(Math.abs(g.ship.x - 100) < 1e-6 && Math.abs(g.ship.y - 190) < 1e-6, 'a finger moves it one to one');
    run(g, 10 * STEP, {...still, drag: -9, lift: -9}); assert(Math.abs(Math.hypot(g.ship.x - 100, g.ship.y - 190) - 24) < .01, 'but not faster than it can follow');
});
test('a finger with reach moves the ship at once, and jumps over nothing', () => {
    const g = start('1-3'), fast = {...still, reach: 24};
    run(g, 3, still); g.ship.safe = 1e9; g.ship.x = 60; g.ship.y = 200;
    g.step({...fast, drag: 18, lift: 8}); assert(Math.abs(g.ship.x - 78) < 1e-6 && Math.abs(g.ship.y - 192) < 1e-6, 'all of it in one step');
    g.step({...fast, drag: 90}); assert(Math.abs(g.ship.x - 102) < 1e-6, 'up to its reach');
    for (const [dx, dy, bx, by, hit] of [[24, 0, 72, 200, true], [-24, 0, 48, 200, true], [0, 24, 60, 188, true], [17, 17, 68, 192, true], [24, 0, 72, 180, false], [17, 17, 76, 199, false], [24, 0, 40, 200, false]]) {
        for (const b of g.bullets) b.on = false; for (const e of g.enemies) e.state = 0;
        g.state = 'play'; g.lives = 9; g.ship.ships = 1; g.ship.halo = false; g.ship.dead = g.ship.safe = g.ship.taken = 0; g.ship.x = 60; g.ship.y = 200;
        const b = g.bullets[0]; Object.assign(b, {on: true, near: true, x: bx, y: by, vx: 0, vy: 0, t: 0, accel: 0, turn: 0, wobble: 0, size: 1.5});
        g.step({...fast, drag: dx, lift: dy}); assert.equal(g.lives < 9, hit, `${[dx, dy, bx, by]}`);
    }
});
test('every stage starts on the same line, and a new ship arrives there', () => {
    const g = core.createGame({data, seed: 3}); g.state = 'play'; g.ship.y = 160; g.ship.home = false; g.begin('1-2'); run(g, 1.2, {...still, climb: 1}); assert(g.ship.y < SHIP_Y, 'after it is back the player may fly on');
    g.begin('1-3'); run(g, .8); assert.equal(g.ship.y, SHIP_Y); g.timer = 0; run(g, .1); g.ship.y = 160; g.ship.safe = 0; bullet(g, g.ship.x, 159, 0, 20); run(g, .1); assert.equal(g.lives, 2); run(g, 1.8); assert.equal(g.ship.y, SHIP_Y);
});
for (const y of [SHIP_Y, 200, HIGH]) test(`at height ${y} the ship is hit, aimed at, shoots, collects and is caught where it is`, () => {
    const at = id => { const g = start(id); clearSky(g); for (const e of g.enemies) e.state = STATES.OFF; g.ship.y = y; g.ship.safe = 0; return g; };
    let g = at('1-3'); bullet(g, g.ship.x, y - 1, 0, 30); run(g, .05); assert.equal(g.lives, 2);
    g = at('1-3'); bullet(g, g.ship.x, y === SHIP_Y ? HIGH : SHIP_Y, 0, 1); run(g, .05); assert.equal(g.lives, 3, 'not where it is not');
    g = at('1-3'); g.step({...still, fire: true}); const s = g.shots.find(s => s.on); assert(s.y < y - 8 && s.y > y - 14);
    g = at('1-3'); Object.assign(g.items[0], {on: true, kind: 'halo', x: 90, y: y - 4, t: 0}); run(g, .05); assert(g.ship.halo);
    g = at('1-1'); const captor = enemy(g, 'captor', 90, 142, {state: STATES.SNARE, snare: .01, hp: 2, ox: 90, home: true, col: 3, row: 0}); g.left = 99; run(g, 1.6); assert(captor.carry, 'the snare reaches'); assert(g.ship.takenY <= y);
    g = at('1-1'); enemy(g, 'grunt', 90, y - 2); run(g, .05); assert.equal(g.lives, 2, 'bodies collide');
    g = start('2-B'); g.ship.y = y; run(g, 3); const {boss} = g, a = boss.def.phases[0].attacks; assert(a.length); g.ship.x = 130; g.boss.hp = 1e6;
    g.bullets.forEach(b => { b.on = false; }); g.ship.safe = 0; Object.assign(g.beams[0], {on: true, dx: 130 - boss.x, width: 10, tell: 0, hold: 1, t: 0}); g.ship.dead = 0; const lives = g.lives; run(g, .05); assert(g.lives < lives || g.ship.dead > 0, 'a beam reaches');
});
test('flying forward pays up to double, and nobody can ram a squadron that is still arriving', () => {
    const worth = y => { const g = start('1-3'); clearSky(g); g.ship.y = y; g.chain = 0; g.multiplier = 1; const before = g.score; enemy(g, 'grunt', 20, 80); shot(g, 20, 90); run(g, .1); return g.score - before; };
    assert.equal(worth(SHIP_Y), 50); assert.equal(worth(HIGH), 100); assert(worth(200) > 50 && worth(200) < 100);
    const g = start('1-1'); g.ship.y = HIGH; let met = 0; run(g, 9, still, () => { g.ship.y = HIGH; for (const b of g.bullets) b.on = false; for (const e of g.enemies) if (e.state === STATES.DIVE || e.state === STATES.SNARE) e.state = STATES.JOIN; if (g.enemies.some(e => e.home && e.state === STATES.PATH && Math.abs(e.y - HIGH) < 12)) met++; }); assert(met > 0); assert.equal(g.lives, 3);
});
test('in the house the ship keeps clear of the formation, whichever wall is down', () => {
    const g = start('8-1'); g.ship.safe = 1e9; let least = 1e9, turned = 0; run(g, 34, {...still, climb: 1}, () => { if (g.ship.dead > 0) return; turned = Math.max(turned, g.wall); for (const e of g.enemies) if (e.state === STATES.SLOT && g.fall === 1) least = Math.min(least, Math.hypot(e.x - g.ship.x, e.y - g.ship.y)); }); assert.equal(turned, 3); assert(least > 14, `${least} pixels`);
});
test('no place in the upper half beats a boss for free: whoever hovers there is hit', () => {
    for (const s of STAGES.filter(s => s.kind === 'boss')) for (const x of [9, 90, 171]) for (const y of [HIGH, 200]) {
        let hits = 0;
        for (const seed of [7, 8, 9]) { const g = start(s.id, {seed}); g.lives = 1e6; run(g, 40, still, () => { g.ship.x = x; g.ship.y = y; g.ship.dead = 0; g.ship.safe = Math.min(g.ship.safe, .6); g.out = false; g.boss.hp = Math.max(g.boss.hp, 5); for (let i = 0; i < g.eventCount; i++) if (g.events[i].type === 'playerHit') hits++; }); }
        assert(hits >= 4, `${s.id} at ${x}, ${y}: ${hits}`);
    }
});

test('5-B can be won without a hit, on every difficulty, with the bare ship', () => {
    const pilots = require('../js/shooter-pilot.js');
    for (const difficulty of Object.keys(DIFFICULTIES)) for (const seed of [1, 2, 3]) {
        const g = core.createGame({data, difficulty, seed, start: '5-B', practice: true}), pilot = pilots.create();
        while (g.time < 200 && g.state !== 'done') { g.step(pilot.fly(g)); for (const item of g.items) item.on = false; for (let i = 0; i < g.eventCount; i++) assert.notEqual(g.events[i].type, 'playerHit', `${difficulty}, seed ${seed}, at ${g.time.toFixed(1)} s`); g.drain(); }
        assert.equal(g.state, 'done');
    }
});

test('mirror stretches warn for two seconds before they flip the controls', () => {
    const g = start('6-1'); g.ship.safe = 1e9; let warned = 0, flipped = false;
    run(g, 9.3, still, () => { if (g.mirrorWarn) warned += STEP; if (g.mirrored) flipped = true; });
    assert(flipped); assert(warned > 1.9); const x = g.ship.x; run(g, .2, {...still, move: 1}); assert(g.ship.x < x);
});

test('the room: the wall that looks is down, for the formation, for shots and for dances', () => {
    const g = start('8-1'), {walls, first, every} = g.rules.room; g.ship.safe = 1e9;
    run(g, first - .1); assert.equal(g.wall, 0); assert(g.wallWarn > .9, 'it warns first'); assert(types(g).includes('wall'));
    const middle = () => { const n = g.enemies.filter(e => e.state === STATES.SLOT); return n.reduce((a, e) => a + e.x, 0) / n.length; };
    assert(Math.abs(middle() - 90) < 20); run(g, 3); assert.equal(g.wall, walls[0]); assert(middle() < 60, `they fell to the left wall: ${middle()}`);
    const s = shot(g, 150, 200), b = bullet(g, 150, 60, 0, 30); run(g, .5); assert(s.vx < -10 && b.vx < -5, 'shots lean the same way');
    run(g, every * 2); assert.equal(g.wall, walls[2]); assert(middle() > 120, 'then to the right one');
    const d = start('8-3'); let turned = 0; run(d, 20, still, () => { turned = Math.max(turned, d.wall); for (const e of d.enemies) if (e.state !== STATES.OFF) assert(e.wall < 4 && Number.isFinite(e.x)); }); assert.equal(turned, 3);
});

test('The Good Room is hurt by falling: wake an eye, and it goes there', () => {
    const g = start('8-B'), {boss} = g; g.ship.safe = 1e9; run(g, 4);
    const hp = boss.hp; shot(g, 90, 110); run(g, .3); assert.equal(boss.hp, hp, 'its doors keep shots out');
    for (let i = 0; i < 4; i++) { shot(g, 171, 130); run(g, .2); }
    assert.equal(g.wall, 1); run(g, 1.2); assert(types(g).includes('crash')); assert(boss.hp < hp); assert(boss.x > 120);
    const open = boss.hp; shot(g, boss.x, 150); run(g, .3); assert(boss.hp < open, 'and it lies open');
});

test('the swallow: a shot that hits nothing comes back, a shot that hits is free', () => {
    const g = start('9-1'); g.ship.safe = 1e9; run(g, .1);
    for (const e of g.enemies) e.state = STATES.OFF;
    const lose = n => { for (let i = 0; i < n; i++) { shot(g, 10, 2).volley = 1000 + i + g.belly; run(g, .05); } };
    lose(g.teeth - 1); assert.equal(g.belly, g.teeth - 1); assert.equal(g.returned, 0);
    lose(1); assert.equal(g.belly, 0); assert.equal(g.returned, 1); assert(types(g).includes('hatch')); assert(g.enemies.some(e => e.state === STATES.DIVE && e.role === 'mote'));
    const free = start('8-1'); free.ship.safe = 1e9; run(free, .1); shot(free, 10, 2); run(free, .05); assert.equal(free.belly, 0, 'only in its own world');
});

test('the throat pushes the ship and never crushes it', () => {
    const g = start('9-2'); let least = 180; run(g, 30, {...still, move: 1}, () => { g.ship.safe = 1; g.throat(core.SHIP_Y); least = Math.min(least, g.wallR - g.wallL); if (g.ship.dead <= 0) assert(g.ship.x > g.wallL && g.ship.x < g.wallR); }); assert(least > 60, `${least} wide`);
});

test('The Last Word is hurt by its own letters only, and most by a whole word', () => {
    const g = start('9-B'), {boss} = g; g.ship.safe = 1e9; run(g, 3.4); assert(!boss.entering);
    const hp = boss.hp; shot(g, 90, 120); run(g, .5); assert.equal(boss.hp, hp); assert.equal(boss.speech.longer, 1, 'its next word is longer');
    run(g, 6, still, () => { for (const e of g.enemies) if (e.state === STATES.FALL && e.y > 100) shot(g, e.x, e.y + 6); }); assert(types(g).includes('bossPart'), 'the whole word came back');
    assert(boss.hp < hp - 20 || boss.phase > 0, `${hp} to ${boss.hp}`);
});

test('time turns back: everything retraces its way, nothing dead returns, and the player is left out of it', () => {
    const g = start('10-2'), {first, lasts} = g.rules.time; g.ship.safe = 1e9; run(g, first - .5); assert(g.timeWarn > .5 && !g.reversed, 'it warns first');
    clearSky(g); const e = enemy(g, 'wing', 60, 40, {vy: 30, hp: 9}), b = bullet(g, 100, 90, 0, 40), dead = g.kills, trail = []; b.speed = 40;
    run(g, .5, still, () => { trail.push([e.y, b.y]); }); assert(g.reversed); const low = [e.y, b.y];
    const s = shot(g, 20, 200); run(g, .3); assert(e.y < low[0] - 3 && b.y < low[1] - 3, 'up again'); assert(s.y < 170, 'your shots fly on'); assert(g.stageTime < first, 'the stage clock runs back as well');
    e.state = STATES.OFF; run(g, lasts); assert(!g.reversed); assert.equal(e.state === STATES.FALL, false); assert.equal(g.kills, dead);
    const below = start('10-2'); below.ship.safe = 1e9; run(below, first - .9); clearSky(below); const past = bullet(below, 40, 240, 0, 60); past.speed = 60; run(below, .9); assert(past.on && past.y > H, 'it waits below'); run(below, 1.5); assert(past.y < H, 'and comes back');
});

/* The last boss, one phase at a time. */
const last = (phase, input = still, difficulty = 'drift') => { const g = start('10-F', {difficulty}); g.ship.safe = 1e9; run(g, 4.2, input); for (let i = 0; i < phase; i++) { g.boss.hp = 0; const s = g.boss.last; s.kind === 'feed' ? s.hunger = 0 : 0; if (s.kind !== 'feed') skip(g, input); run(g, 2, input); } assert.equal(g.boss.last.kind, ['feed', 'frame', 'voice', 'power'][phase]); return g; };
const skip = (g, input = still) => { const s = g.boss.last; if (s.kind === 'frame') { g.out = true; s.loose = 0; g.boss.hp = 1; run(g, .02, input); const def = g.boss.def; shot(g, def.slotX(g, s.at), def.lineY(g)); run(g, .02, input); } else if (s.kind === 'voice') { g.boss.hp = 1; const other = {...still, heard: !s.home}; run(g, .1, other); shot(g, g.boss.x, g.boss.y); run(g, .1, other); } };

test('the last boss, 1: its health stands still until nobody has hit it for a good while, and nothing says so too soon', () => {
    const {WORDS, HINTS} = require('../js/shooter-last.js'), aim = g => { g.ship.x = g.boss.x; };
    const waits = {}; for (const difficulty of Object.keys(DIFFICULTIES)) {
        const g = last(0, still, difficulty), s = g.boss.last; run(g, 3, {...still, fire: true}, aim); const full = g.boss.hp, big = s.hunger; assert.equal(full, g.boss.maxHp);
        let t = 0; while (s.hunger >= big && t < 20) { run(g, STEP); t += STEP; } waits[difficulty] = t; assert(t >= 5 && t <= 10, `${difficulty} waits ${t} s`);
        t = 0; while (g.boss.phase === 0 && t < 20) { run(g, STEP); t += STEP; } assert(t > 6 && t < 13, `${difficulty} starves in ${t} s`);
    }
    assert(waits.calm < waits.drift && waits.drift <= waits.abyss);
    // A pause to dodge is not enough, however often; one hit starts the wait again, and what is lost stays lost.
    const g = last(0), s = g.boss.last; for (let i = 0; i < 6; i++) { run(g, 4, still); run(g, .5, {...still, fire: true}, aim); } assert.equal(g.boss.hp, g.boss.maxHp);
    run(g, 10); const thin = s.hunger; assert(thin < .9); run(g, .6, {...still, fire: true}, aim); run(g, 4); assert(Math.abs(s.hunger - thin) < .12, `${thin} to ${s.hunger}`); const held = s.hunger; run(g, .5); assert.equal(s.hunger, held); assert.equal(g.boss.phase, 0);
    // A shot that misses is no shot at it, and one that was fired long ago counts from then.
    const m = last(0), was = m.boss.last; m.ship.x = 12; run(m, 9, {...still, fire: true}, g => { g.ship.x = 12; }); assert(was.hunger < 1, 'only hits count');
    const late = last(0), l = late.boss.last; run(late, 6); const old = late.shots.find(q => !q.on); Object.assign(old, {on: true, x: late.boss.x, y: late.boss.y, vx: 0, vy: -1, life: 1.9, volley: 9e6, loose: false, hue: -1}); run(late, .05); assert(l.quiet > 1.8 && l.quiet < 2.1, `${l.quiet}`);
    // Late, vague hints; only the last one says it, and nothing else does.
    const h = last(0), at = []; let seenHint = 0; run(h, 95, {...still, fire: true}, g => { aim(g); if (g.hint !== seenHint) { seenHint = g.hint; at.push(Math.round(g.boss.last.stuck)); } }); assert.deepEqual(at, [30, 60, 90]);
    const secret = /shoot|shot|fire|stop|feed|fed|hungry|starve|eat|more|again/i; for (const line of [...WORDS.start, ...WORDS.near, ...WORDS.thin, ...HINTS.feed.slice(0, 2)]) assert.doesNotMatch(line, secret, line); assert.match(HINTS.feed[2], /Hold your fire/);
});
test('the last boss, 1: shots make it bigger, and holding fire ends it', () => {
    const g = last(0), s = g.boss.last, before = s.hunger;
    run(g, 6, {...still, fire: true}); assert(s.hunger > before, `${before} to ${s.hunger}`); assert.equal(g.boss.phase, 0);
    run(g, 20); assert.equal(g.boss.phase, 1, 'it starved');
});
test('the last boss, 2: the ship flies out over the page, the shown score falls, the real one never does, and it is paid back twice', () => {
    const g = last(1); g.score = 40000; g.outside.w = 60; g.outside.tall = 90; g.outside.line = 16; const {boss} = g, s = boss.last, def = boss.def;
    run(g, 2, {...still, move: -1}); assert(g.out, 'it is out'); assert(g.ship.x < 60);
    let least = g.score; const real = [];
    for (let i = 0; i < 60 && g.out; i++) { shot(g, def.slotX(g, i % 3 ? s.at : 0), def.lineY(g) + 2); run(g, .05); if (g.out) { least = Math.min(least, def.shown(g)); real.push(g.score); } }
    assert(!g.out && boss.phase === 2); assert(least < 40000 - 4000, `${least} shown`); assert(real.every(v => v === 40000), 'the score is safe'); const back = seen(g).find(e => e.type === 'repay').value; assert(back > 8000 && g.score >= 40000 + back); assert(g.ship.x > 60);
    const slow = last(1), hits = () => types(slow).filter(t => t === 'squeeze').length; run(slow, 45); assert(hits() >= 1, 'staying inside costs ships'); assert(!slow.out); assert.equal(slow.hint, 3);
    for (const difficulty of Object.keys(DIFFICULTIES)) { // whoever does not know the way is told all of it in time: the picture alone never ends the game
        const g = last(1, still, difficulty); let told = 0; g.ship.safe = 0; for (const b of g.bullets) b.on = false;
        run(g, 90, still, () => { for (const b of g.bullets) b.on = false; if (g.hint === 3 && !told) told = g.boss.last.stuck; });
        assert(told > 20 && told < 30, `${difficulty}: told after ${told} s`); assert.equal(g.lives, 1, difficulty); assert.notEqual(g.state, 'over', difficulty); run(g, 3, {...still, move: -1}); assert(g.out, `${difficulty}: the way out is still open`);
    }
});
test('the last boss, 3: only the other setting of the sound lets it out, whichever the player came with', () => {
    for (const home of [true, false]) {
        const kept = {...still, heard: home}, other = {...still, heard: !home}, g = last(2, kept), {boss} = g; assert.equal(boss.last.home, home);
        const hp = boss.hp; shot(g, boss.x, boss.y); run(g, .3, kept); assert.equal(boss.hp, hp, 'not while it is in there');
        run(g, 3, kept); assert(boss.last.waves.some(w => w.on), 'its notes can be seen');
        assert.equal(boss.last.key, home ? 'voice' : 'quiet'); assert.match(boss.def.hints[boss.last.key][2], home ? /Press the Sound button/ : /Turn the sound on/);
        run(g, 1, other); assert(boss.last.bare); assert(boss.last.waves.every(w => !w.on)); shot(g, boss.x, boss.y); run(g, .3, other); assert(boss.hp < hp, `${home} ${hp} ${boss.hp} ${boss.last.bare} ${boss.phase} ${g.state} ${boss.ease}`);
        boss.hp = .5; shot(g, boss.x, boss.y); run(g, .2, other);
        if (home) assert.equal(boss.phase, 3); else { assert.equal(boss.phase, 2, 'it has to be shut in again'); run(g, .2, kept); assert.equal(boss.phase, 3); }
    }
});
test('the last boss, 4: the switch, and then a dot that may be shot or waited for; both end the journey, worth the same', () => {
    const worth = {};
    for (const outcome of ['out', 'kept']) {
        const g = last(3), {boss} = g; shot(g, boss.x, boss.y); run(g, .5); assert.equal(boss.last.off, 0, 'a picture cannot be shot');
        run(g, STEP, {...still, power: true, fire: true}); assert(boss.last.off > 0); run(g, 2.5, {...still, fire: true}); assert(boss.last.dotT > 0); assert(!g.shots.some(s => s.on && s.life < .3), 'a held trigger does not decide');
        const before = g.score; if (outcome === 'out') { run(g, .1); shot(g, boss.last.dotX, boss.last.dotY + 4); run(g, .1); } else run(g, 11);
        assert.equal(g.outcome, outcome); worth[outcome] = seen(g).find(e => e.type === 'bossDown').value; assert(g.score > before);
    }
    assert.equal(worth.out, worth.kept);
});
test('after the seven skies: the credits can be flown through, and the journey goes on or ends there', () => {
    const g = core.createGame({data, seed: 3}); g.begin('7-F'); g.state = 'ending'; g.score = 1234; g.credits(); assert.equal(g.state, 'credits');
    const roll = require('../js/shooter-credits.js').create(['One Boss', 'Another']); let hits = 0; for (let t = 0; t < 90 && !roll.done; t += STEP) { g.step({...still, fire: true}); hits += roll.run(STEP, g.shots); g.drain(); } assert(roll.done, 'they end'); assert(hits > 5, 'letters can be shot'); assert.equal(g.score, 1234);
    g.onward(); assert.equal(g.stage.id, '8-1'); assert.equal(g.state, 'ready'); assert.equal(g.score, 1234);
    const plain = core.createGame({data, seed: 3}); plain.state = 'ending'; plain.credits(); assert.equal(plain.state, 'ending'); plain.onward(); assert.equal(plain.stage.id, '1-1');
});

test('a boss with a trick gives three hints, the last one plain, and only to a player who is stuck', () => {
    for (const [id, b] of Object.entries(BOSSES)) if (b.trick) for (const list of Array.isArray(b.hints) ? [b.hints] : Object.values(b.hints)) { assert.equal(list.length, 3, id); for (const h of list) assert(h.length < 110, h); }
    const g = start('8-B'), at = []; g.ship.safe = 1e9; let was = 0; run(g, 66, still, () => { if (g.hint !== was) { was = g.hint; at.push(Math.round(g.boss.room.stuck)); } }); assert.deepEqual(at, core.HINTS_AT);
});

test('capsules open the high road once', () => {
    for (const [capsules, id] of [[1, '1-2'], [2, '1-2+']]) {
        const g = core.createGame({data, seed: 3}); g.capsules = capsules; g.state = 'clear'; g.timer = 0; g.step(still);
        assert.equal(g.stage.id, id); assert.equal(g.capsules, capsules % 2);
    }
});

test('dances never shoot or hurt, and a perfect one pays 10,000', () => {
    const g = start('1-3'); let bullets = 0;
    run(g, 40, still, () => { bullets += g.bullets.some(b => b.on); if (g.state === 'play') for (const e of g.enemies) if (e.state !== STATES.OFF && e.y > 0 && e.y < 200) shot(g, e.x, e.y + 4); });
    assert.equal(bullets, 0); assert.equal(g.lives, 3); assert(types(g).includes('perfect')); assert.equal(g.bonus, 10000);
});

test('after the ending the journey starts again, faster', () => {
    const g = core.createGame({data, seed: 3}); g.state = 'ending'; g.again(); assert.equal(g.loop, 1); assert.equal(g.stage.id, '1-1'); assert.equal(g.state, 'ready');
});

test('practice stops after its stage', () => { assert(playStage('1-1', 'drift', 2).done); });

test('difficulties get harder in every number', () => {
    const [calm, drift, fever, abyss] = Object.values(DIFFICULTIES);
    for (const key of ['speed', 'fire', 'dives', 'divers', 'hp', 'score']) for (const [a, b] of [[calm, drift], [drift, fever], [fever, abyss]]) assert(a[key] <= b[key] && calm[key] < abyss[key], key);
    assert(calm.lives > drift.lives && drift.lives > abyss.lives);
});

/* The pilot obeys the player's own speed. It gets endless ships here; what matters is that it wins and how much it costs. */
for (const difficulty of Object.keys(DIFFICULTIES)) test(`every stage can be beaten on ${difficulty}`, () => {
    const allowed = {calm: 2, drift: 4, fever: 6, abyss: 8}[difficulty];
    for (const s of STAGES) {
        const r = playStage(s.id, difficulty, 11);
        assert(r.done, `${s.id} after ${r.time} s`); assert(r.hits <= allowed, `${s.id} cost ${r.hits} ships`); assert(r.bullets <= 120);
        if (s.kind === 'dance') assert(r.danced >= 25, `${s.id}: ${r.danced} of 40`);
        assert(r.time > 14 && r.time < 200, `${s.id} takes ${r.time} s`);
    }
});

test('a whole run on Drift reaches the end', () => { assert([2, 33, 64].map(seed => playRun('drift', seed)).filter(r => r.state === 'ending').length >= 2); });

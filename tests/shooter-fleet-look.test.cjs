/*
 * The fleet's shots are cut narrow so that they stay bright without flashing. That is a matter of pictures only: a seeded flight
 * lands the same hits with the same damage whether it is drawn or not.
 * BEFORE=de5d1d84 node tests/shooter-fleet-look.test.cjs also flies it with the files of that commit and compares.
 */
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), {execSync} = require('node:child_process');
const {load, Canvas} = require('./shooter-draw.cjs');
const CREW = ['star', 'book', 'moth', 'crab', 'bell', 'ring'], GIFTS = ['halo', 'prism', 'bloom', 'comet', 'tide', 'echo', 'lantern', 'slow'];
/* Three ships and a new power-up every five seconds, as in the flash test. Returns every hit, what it took and where it left the game. */
function fly(window, {start, difficulty, seed, drawn, seconds = 45}) {
    const g = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty, seed, start, practice: true}), pilot = window.ShooterPilot.create(), view = drawn && window.ShooterGame.createView(new Canvas());
    const trace = []; let given = -9, turn = 0, slim = 0;
    for (let f = 0; f < seconds * 60; f++) {
        g.lives = 9;
        if (g.state === 'play' && g.ship.dead <= 0 && g.ship.taken <= 0 && f / 60 - given > 5) {
            given = f / 60; for (let i = 0; i < 3 - g.ship.ships; i++) Object.assign(g.strays[i], {on: true, kind: CREW[(turn + i) % 6], x: g.ship.x, y: g.ship.y, vx: 0, vy: 0, t: 0, loose: false, waits: false});
            Object.assign(g.items[0], {on: true, kind: GIFTS[turn % 8], x: g.ship.x, y: g.ship.y, t: 0, high: false}); turn++;
        }
        g.step(pilot.fly(g)); g.step(pilot.fly(g));
        for (let i = 0; i < g.eventCount; i++) { const e = g.events[i]; if (drawn) view.show(e, g); if (/^(hit|kill|playerHit|boss)/.test(e.type)) trace.push(`${f} ${e.type} ${e.role || ''} ${Math.round(e.x)},${Math.round(e.y)}`); }
        g.drain(); if (drawn) { view.step(1 / 60, g); view.draw(g, f / 60); }
        if (g.ship.ships > 1) slim++;
        if (f % 60 === 0) trace.push(`${f} score ${g.score} boss ${g.boss.on ? g.boss.hp.toFixed(3) : '-'} foes ${g.enemies.reduce((n, e) => n + (e.state ? e.hp : 0), 0).toFixed(3)} shots ${g.shots.filter(s => s.on).length}`);
    }
    assert(slim > 600, `${start}: the fleet flew`);
    return trace;
}
const RUNS = [{start: '1-1', difficulty: 'drift', seed: 5}, {start: '3-2', difficulty: 'fever', seed: 3}, {start: '4-1', difficulty: 'abyss', seed: 9}, {start: '4-B', difficulty: 'abyss', seed: 2}, {start: 'x2', difficulty: 'abyss', seed: 1}];
const window = load();
let old = null;
if (process.env.BEFORE) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kv-before-'));
    execSync(`git archive ${process.env.BEFORE.replace(/[^\w.~^-]/g, '')} js tests/shooter-draw.cjs tests/shooter-flash.browser.cjs | tar -x -C "${dir}"`, {cwd: path.join(__dirname, '..')});
    old = require(path.join(dir, 'tests/shooter-draw.cjs')).load();
}
for (const run of RUNS) {
    const plain = fly(window, run), hits = plain.filter(l => / (hit|kill) /.test(l)).length;
    assert(hits > 20, `${run.start}: something was hit`);
    assert.deepEqual(fly(window, {...run, drawn: true}), plain, `${run.start}: drawing changed the flight`);
    if (old) assert.deepEqual(fly(old, run), plain, `${run.start}: not the flight of ${process.env.BEFORE}`);
    console.log(`${run.start} ${run.difficulty} ${run.seed}: ${hits} hits and kills, ${plain.at(-1)}${old ? `, same as ${process.env.BEFORE}` : ''}`);
}
console.log('PASS');

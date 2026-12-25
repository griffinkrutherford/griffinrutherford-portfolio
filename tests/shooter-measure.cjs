/*
 * How hard is Kaleidovoid? Pilots of three skills fly every stage on four difficulties with four ships.
 * Usage: node tests/shooter-measure.cjs [old|new] [seeds] [part/parts] [difficulty] [stage] [ship] [skill]; one line of JSON per flight.
 *   ships   bare: one ship, no items. usual: the fighters most players have by then, items as they fall.
 *           full: two fused fighters at its side, items as they fall. best: the same, and a strong mixture whenever the game allows one.
 */
const {core, data} = require('./shooter-sim.cjs'), pilots = require('../js/shooter-pilot.js'), Squad = require('../js/shooter-squad.js');
const SKILLS = {new: {every: 30, misses: .45, sway: 14}, practiced: {every: 14, misses: .25, sway: 7}, expert: {every: 5}};
const FULL = ['star+star', 'star+crab'], STRONG = ['echo', 'bloom'], NEAR = 34;
const SHIPS = {bare: () => ({wings: [], captives: false}), usual: world => ({wings: Squad.usual(world)}), full: () => ({wings: FULL}), best: () => ({wings: FULL})};

function measure({stage, difficulty, ship, skill, seed, limit = 420, mixture = STRONG, balance}) {
    const {world} = [...data.STAGES, ...data.ASIDE].find(s => s.id === stage);
    const g = core.createGame({data, difficulty, seed, start: stage, practice: true, ...(balance && {balance}), ...SHIPS[ship](world)});
    const pilot = pilots.create({...SKILLS[skill], seed: seed + 11, fuses: false}), {boss} = g;
    let hits = 0, lives = 0, steps = 0, on = 0, mixed = 0, near = 0, bullets = 0, fight = 0, wait = 0, attacks = 0, phase = -1, since = 0, before = '';
    const phases = [];
    g.lives = 99;
    while (g.time < limit && g.state !== 'done' && g.state !== 'over') {
        if (ship === 'best' && !g.power.b && !g.resting() && g.state === 'play' && ++wait > 60) { wait = 0; for (const kind of mixture) g.take(kind); }
        g.step(pilot.fly(g));
        if (ship === 'bare') for (const i of g.items) if (i.kind !== 'capsule') i.on = false;
        for (let i = 0; i < g.eventCount; i++) { const e = g.events[i]; if (e.type === 'playerHit') { hits++; if (e.role !== 'halo') lives++; } }
        g.drain();
        if (g.state !== 'play' || boss.on && (boss.entering > 0 || boss.dying > 0)) continue;
        steps++; if (g.power.a) on++; if (g.power.b) mixed++;
        for (const b of g.bullets) if (b.on) { bullets++; if (Math.hypot(b.x - g.ship.x, b.y - g.ship.y) < NEAR) near++; }
        if (!boss.on) continue;
        fight += core.STEP; since += core.STEP;
        if (boss.phase !== phase) { if (phase >= 0) phases.push(+since.toFixed(1)); phase = boss.phase; since = 0; }
        if (boss.attack.state !== before) { before = boss.attack.state; if (before === 'fire') attacks++; }
    }
    if (boss.def) phases.push(+since.toFixed(1));
    const n = steps || 1, r = (v, k = 2) => +v.toFixed(k);
    return {stage, difficulty, ship, skill, seed, done: g.state === 'done', time: r(g.time, 1), fight: r(fight, 1), phases, hits, lives, power: r(on / n), mixed: r(mixed / n), near: r(near / n), bullets: r(bullets / n, 1), attacks};
}
module.exports = {measure, SKILLS, SHIPS, FULL, STRONG};
if (require.main === module) {
    const [balance = 'new', seeds = 2, split = '1/1', only, stage, one, mind] = process.argv.slice(2), [part, parts] = split.split('/').map(Number);
    let n = 0;
    for (const s of [...data.STAGES, ...data.ASIDE]) for (const difficulty of Object.keys(core.DIFFICULTIES)) for (const ship of Object.keys(SHIPS)) for (const skill of Object.keys(SKILLS)) for (let k = 0; k < seeds; k++) {
        if (stage && stage !== '-' && s.id !== stage && !(stage === 'bosses' && s.kind === 'boss') || only && only !== '-' && difficulty !== only || one && one !== '-' && ship !== one || mind && skill !== mind || n++ % parts !== part - 1) continue;
        console.log(JSON.stringify(measure({stage: s.id, difficulty, ship, skill, seed: k * 77 + 5, balance})));
    }
}

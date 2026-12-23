/* Lets the pilot fly every stage on every difficulty. Usage: node tests/shooter-sim.cjs [seeds] [difficulty] [stage] */
const core = require('../js/shooter-core.js'), pilots = require('../js/shooter-pilot.js');
const data = {...require('../js/shooter-stages.js'), ...require('../js/shooter-worlds.js'), ...require('../js/shooter-bosses.js')};
/* Plays one stage on endless lives and counts what it costs. */
function playStage(id, difficulty, seed, limit = 240, {fuses, ...more} = {}) {
    const game = core.createGame({data, difficulty, seed, start: id, practice: true, ...more}), pilot = pilots.create({fuses});
    let hits = 0, most = 0;
    game.lives = 99;
    while (game.time < limit && game.state !== 'done' && game.state !== 'over') {
        game.step(pilot.fly(game));
        for (let i = 0; i < game.eventCount; i++) if (game.events[i].type === 'playerHit') hits++;
        game.drain();
        let live = 0; for (const b of game.bullets) if (b.on) live++; if (live > most) most = live;
    }
    return {id, done: game.state === 'done', time: game.time, hits, score: game.score, bullets: most, danced: game.danced, dancers: game.dancers};
}
function playRun(difficulty, seed, limit = 3600, {fuses, ...more} = {}) {
    const game = core.createGame({data, difficulty, seed, ...more}), pilot = pilots.create({fuses}), route = [game.stage.id];
    let captures = 0, rescues = 0;
    while (game.time < limit && game.state !== 'over' && (game.state !== 'ending' || game.stage.onward)) {
        const before = game.stage.id;
        if (game.state === 'ending') game.onward(); // past the false ending
        game.step(pilot.fly(game));
        for (let i = 0; i < game.eventCount; i++) { if (game.events[i].type === 'capture') captures++; if (game.events[i].type === 'rescue') rescues++; }
        game.drain();
        if (game.stage.id !== before) route.push(game.stage.id);
    }
    return {state: game.state, time: game.time, score: game.score, lives: game.lives, route, captures, rescues, chain: game.bestChain};
}
module.exports = {core, data, playStage, playRun};
if (require.main === module) {
    const seeds = Number(process.argv[2] || 3), only = process.argv[3], stage = process.argv[4];
    for (const difficulty of Object.keys(core.DIFFICULTIES)) {
        if (only && only !== difficulty) continue;
        console.log(`\n${difficulty}`);
        for (const s of data.STAGES) {
            if (stage && s.id !== stage) continue;
            const all = Array.from({length: seeds}, (_, i) => playStage(s.id, difficulty, i * 77 + 5));
            const mean = key => (all.reduce((a, r) => a + r[key], 0) / seeds).toFixed(1);
            console.log(`${s.id.padEnd(5)} ${s.kind.padEnd(9)} done ${all.filter(r => r.done).length}/${seeds}  ${mean('time')} s  hits ${mean('hits')}  score ${mean('score')}  bullets ${Math.max(...all.map(r => r.bullets))}${s.kind === 'dance' ? `  ${mean('danced')}/${all[0].dancers}` : ''}`);
        }
        if (!stage) for (let i = 0; i < seeds; i++) { const r = playRun(difficulty, i * 31 + 2); console.log(`run: ${r.state} ${Math.round(r.time)} s, ${r.score} points, lives ${r.lives}, ${r.route.length} stages to ${r.route.at(-1)}, captured ${r.captures}, rescued ${r.rescues}, chain ${r.chain}`); }
    }
}

/* Plays every stage with the self-playing pilot and prints how hard it is. Run: node tests/maze-sim.cjs [games] [difficulty] [wide|tall] [stage id] */
const {performance} = require('node:perf_hooks');
const core = require('../js/pacman-core.js');
const levels = require('../js/maze-levels.js');

function play(stage, {seed = 1, difficulty = 'normal', shape = 'wide', limit = 300, lives} = {}) {
    const setup = levels.setup(stage, levels.DIFFICULTIES.find(d => d.key === difficulty), shape);
    if (lives) setup.lives = lives;
    const plain = core.createPilot(setup.maze, {goals: !!stage.boss}), brain = stage.autoplay ? stage.autoplay(plain) : plain, times = [], seen = {};
    const game = core.createGame({...setup, seed, quick: true, pilot: g => { const from = performance.now(), d = brain(g); times.push(performance.now() - from); return d; }});
    while (!['over', 'won'].includes(game.state) && game.time < limit) {
        game.step();
        for (const event of game.events) seen[event.type] = (seen[event.type] || 0) + 1;
        game.events.length = 0;
    }
    return {won: game.state === 'won', time: game.time, deaths: game.deaths, score: game.score, left: game.left, boss: game.boss, seen, times, game};
}
function measure(stage, games, options) {
    const runs = Array.from({length: games}, (_, i) => play(stage, {...options, seed: i + 1})), mean = f => runs.reduce((n, r) => n + f(r), 0) / runs.length;
    const times = runs.flatMap(r => r.times).sort((a, b) => a - b), won = runs.filter(r => r.won);
    return {won: won.length / games, deaths: mean(r => r.deaths), seconds: won.length ? won.reduce((n, r) => n + r.time, 0) / won.length : NaN, score: mean(r => r.score), median: times[times.length >> 1]};
}
module.exports = {play, measure};
if (require.main === module) {
    const [games = 20, difficulty = 'normal', shape = 'wide', id] = process.argv.slice(2), rows = {};
    for (const stage of levels.STAGES) {
        if (id && stage.id !== id) continue;
        const m = measure(stage, Number(games), {difficulty, shape});
        rows[`${stage.id} ${stage.name}`] = {'won %': Math.round(m.won * 100), 'lives lost': +m.deaths.toFixed(2), seconds: Math.round(m.seconds), score: Math.round(m.score), 'decision ms': +m.median.toFixed(3)};
    }
    console.table(rows);
}

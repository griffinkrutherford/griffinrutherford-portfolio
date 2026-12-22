/*
 * Headless comparison of the homepage maze pilots: the original greedy rule against the forecasting one.
 * Both play the same maze, seeds and ghosts. Run: node tests/pacman-sim.cjs [games] [wide|tall]
 */
const {performance} = require('node:perf_hooks');
const core = require('../js/pacman-core.js');

/* The rule the homepage used before 2026-12-22: nearest pellet by straight distance, flee within three tiles. */
function greedyPilot(maze, random) {
    const {W, H, N, next, dist} = maze;
    let path = [], planned = -9;
    return game => {
        const pac = game.pac, gx = pac.t % W, gy = (pac.t / W) | 0;
        const ghosts = game.ghosts.map(game.position);
        const away = (x, y) => Math.min(...ghosts.map(g => Math.abs(x - g.x) + Math.abs(y - g.y)));
        const open = [core.UP, core.DOWN, core.LEFT, core.RIGHT].filter(d => next[pac.t * 4 + d] >= 0);
        let want = pac.want;
        if (path[0] === pac.t) path.shift();
        if (!path.length || game.time - planned >= 0.5) {
            planned = game.time;
            if (away(gx, gy) < 3) {
                path = [];
                let best = -Infinity;
                for (const d of open) {
                    const n = next[pac.t * 4 + d], gap = away(n % W, (n / W) | 0);
                    if (gap > best) { best = gap; want = d; }
                }
            } else {
                let best = -Infinity, target = -1;
                for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                    const kind = game.pellets[y * W + x];
                    if (!kind) continue;
                    const score = 1000 - Math.abs(gx - x) - Math.abs(gy - y) + (kind === 2 ? 500 : 0) + (away(x, y) >= 3 ? 200 : 0);
                    if (score > best) { best = score; target = y * W + x; }
                }
                path = [];
                for (let t = pac.t; target >= 0 && t !== target;) {
                    for (let d = 0; d < 4; d++) {
                        const n = next[t * 4 + d];
                        if (n >= 0 && dist[n * N + target] < dist[t * N + target]) { t = n; break; }
                    }
                    path.push(t);
                }
            }
        }
        if (path.length) want = [0, 1, 2, 3].find(d => next[pac.t * 4 + d] === path[0]) ?? want;
        if (next[pac.t * 4 + want] < 0 && next[pac.t * 4 + pac.d] < 0) want = open[(random() * open.length) | 0];
        return want;
    };
}

function play(maze, makePilot, seed, limit = 600) {
    const pilot = makePilot(seed), times = [];
    const game = core.createGame({maze, seed, quick: true, pilot: g => {
        const from = performance.now(), dir = pilot(g);
        times.push(performance.now() - from);
        return dir;
    }});
    let firstLife = 0, firstBoard = 0;
    while (game.state !== 'over' && game.time < limit) {
        game.step();
        for (const event of game.events) {
            if (event.type === 'death' && !firstLife) firstLife = game.time;
            if (event.type === 'clear' && !firstBoard) firstBoard = game.time;
        }
        game.events.length = 0;
    }
    return {score: game.score, boards: game.level - 1, survival: game.time, firstLife: firstLife || game.time, firstBoard, times};
}

function summarise(runs) {
    const mean = key => runs.reduce((sum, run) => sum + run[key], 0) / runs.length;
    const times = runs.flatMap(run => run.times).sort((a, b) => a - b);
    const cleared = runs.filter(run => run.boards > 0);
    return {
        games: runs.length,
        clearRate: cleared.length / runs.length,
        boards: mean('boards'), score: mean('score'), survival: mean('survival'), firstLife: mean('firstLife'),
        firstBoard: cleared.length ? cleared.reduce((sum, run) => sum + run.firstBoard, 0) / cleared.length : null,
        decisionMedian: times[times.length >> 1], decisionMean: times.reduce((a, b) => a + b, 0) / times.length, decisionP99: times[(times.length * 0.99) | 0], decisionMax: times[times.length - 1]
    };
}

function compare(games = 200, mazeName = 'wide', limit = 600) {
    const maze = core.mazes[mazeName], seeds = Array.from({length: games}, (_, i) => i + 1);
    const fresh = core.createPilot(maze);
    return {
        greedy: summarise(seeds.map(seed => play(maze, s => greedyPilot(maze, core.random(s + 9999)), seed, limit))),
        forecast: summarise(seeds.map(seed => play(maze, () => fresh, seed, limit)))
    };
}

module.exports = {greedyPilot, play, compare};
if (require.main === module) {
    const result = compare(Number(process.argv[2]) || 200, process.argv[3] || 'wide', Number(process.argv[4]) || 600);
    for (const row of Object.values(result)) for (const key in row) if (typeof row[key] === 'number') row[key] = Number(row[key].toFixed(3));
    console.table(result);
}

/*
 * Lays out streets from a number: the same number always gives the same street, so the parts of a long level need no drawings of
 * their own. A board is split into uneven blocks again and again, some corridors are closed, and nothing that is left is a dead end.
 * draw(seed, shape, options) gives rows as in maze-layouts.js, or null when this number makes no good street. find() takes the next that does.
 *   tight   how small blocks get: 2 many short corridors, 4 few long ones          tokens  how many (4)
 *   closed  how many corridors are closed (5)     alley  an alley to the other side     cellar  two cellar doors
 *   keep    rows of the board before: the half its home stands in stays, only the walls of the other half move
 *   rings   crossings with a street all round them, five by five: whatever moves in the middle, nobody is cut off
 *   dress   (rows, runs, rnd, taken, home) puts special floors on it; runs are the straight corridors between two corners, as lists of [x, y].
 *           taken holds y * W + x of every tile that gets a token, the treat or the start. false says that this street will not do
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./pacman-core.js')); else root.MazePlanner = make(root.PacmanCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const SIZE = {wide: [27, 16], tall: [17, 21]}, AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    function draw(seed, shape, {tight = 2, closed = 5, tokens = 4, alley = false, cellar = false, keep = null, dress = null, rings = 0} = {}) {
        const [W, H] = SIZE[shape], rnd = core.random(seed * 7919 + (shape === 'tall' ? 17 : 0)), pick = list => list[(rnd() * list.length) | 0];
        const g = Array.from({length: H}, () => Array(W).fill('#')), blocks = [];
        const open = (x, y) => y > 0 && y < H && x >= 0 && x < W && g[y][x] !== '#' && g[y][x] !== 'H' && g[y][x] !== '-';
        const ways = (x, y) => AROUND.reduce((n, [a, b]) => n + (open(x + a, y + b) ? 1 : 0), 0);
        const each = f => { for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) f(x, y); };

        /* Blocks. */
        for (let x = 1; x < W - 1; x++) g[1][x] = g[H - 2][x] = '.';
        for (let y = 1; y < H - 1; y++) g[y][1] = g[y][W - 2] = '.';
        (function split(x0, y0, x1, y1) {
            const w = x1 - x0 + 1, h = y1 - y0 + 1, least = 2, across = w >= 2 * least + 1, down = h >= 3;
            if (!across && !down || w * h <= 5 * tight || w <= 4 * tight && h <= 2 + tight && rnd() < 0.55) { blocks.push([x0, y0, x1, y1]); return; }
            if (across && (!down || rnd() < w / (w + h * 1.35))) {
                const c = x0 + least + ((rnd() * (w - 2 * least)) | 0);
                for (let y = y0; y <= y1; y++) g[y][c] = '.';
                split(x0, y0, c - 1, y1); split(c + 1, y0, x1, y1);
            } else {
                const r = y0 + 1 + ((rnd() * (h - 2)) | 0);
                for (let x = x0; x <= x1; x++) g[r][x] = '.';
                split(x0, y0, x1, r - 1); split(x0, r + 1, x1, y1);
            }
        })(2, 2, W - 3, H - 3);

        let homeAt = null;
        if (keep) { // the other half comes from the board before
            const row = keep.findIndex(r => r.includes('-')), door = keep[row].indexOf('-'), left = door < W / 2, middle = (W - 1) / 2;
            for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (left ? x <= middle : x >= middle) { const c = keep[y][x]; g[y][x] = c === 'H' || c === '-' ? c : c === '#' || c === 'A' ? '#' : '.'; }
            homeAt = [door, row, g[row + 1][door] !== '#' ? 1 : -1];
        } else {
            const fit = blocks.filter(([x0, y0, x1, y1]) => x1 - x0 >= 4 && y1 - y0 >= 2 && y1 < H - 2);
            if (!fit.length) return null;
            const [x0, , x1, y1] = pick(fit), x = x0 + 2 + ((rnd() * (x1 - x0 - 3)) | 0);
            for (const dx of [-1, 0, 1]) g[y1 - 1][x + dx] = 'H';
            g[y1][x] = '-'; homeAt = [x, y1, 1];
        }
        const [hx, hy, side] = homeAt, ringed = [], porch = (x, y) => y === hy + side && Math.abs(x - hx) <= 2 || ringed.some(([a, b]) => Math.abs(x - a) <= 2 && Math.abs(y - b) <= 2);
        for (let k = 0; k < 60 && ringed.length < rings; k++) {
            const x = 3 + ((rnd() * (W - 6)) | 0), y = 3 + ((rnd() * (H - 6)) | 0), half = (W - 1) / 2;
            if (Math.abs(x - hx) < 5 && Math.abs(y - hy) < 5 || ringed.some(([a, b]) => Math.abs(x - a) < 6 && Math.abs(y - b) < 6) || keep && (hx < W / 2 ? x - 3 <= half : x + 3 >= half)) continue;
            const old = g.map(r => r.slice()); let doors = 0;
            for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) g[y + b][x + a] = Math.abs(a) === 2 || Math.abs(b) === 2 || !a || !b ? '.' : '#';
            for (const [a, b] of AROUND) for (let j = -3, last = false; j <= 3; j++) { // what led there still leads there, but never two ways side by side
                const u = x + a * 3 + b * j, v = y + b * 3 + a * j, through = Math.abs(j) < 3 && !last && open(u, v) && open(u + a, v + b);
                if (u > 0 && v > 0 && u < W - 1 && v < H - 1) g[v][u] = through ? '.' : '#'; last = through; if (through) doors++;
            }
            if (doors < 2) for (let v = 0; v < H; v++) g[v] = old[v]; else ringed.push([x, y]);
        }
        if (ringed.length < rings) return null;

        /* Straight corridors between two corners. */
        function runs() {
            const found = [], corner = (x, y) => !(open(x - 1, y) && open(x + 1, y) && !open(x, y - 1) && !open(x, y + 1)) && !(open(x, y - 1) && open(x, y + 1) && !open(x - 1, y) && !open(x + 1, y));
            each((x, y) => {
                if (!open(x, y) || !corner(x, y)) return;
                for (const [a, b] of [[1, 0], [0, 1]]) { const run = []; let u = x + a, v = y + b; while (open(u, v) && !corner(u, v) && u < W - 1 && v < H - 1) { run.push([u, v]); u += a; v += b; } if (run.length && open(u, v)) found.push(run); }
            });
            return found;
        }
        function trim() { for (let again = true; again;) { again = false; each((x, y) => { if (open(x, y) && ways(x, y) < 2) { g[y][x] = '#'; again = true; } }); } }
        function whole() {
            const seen = new Set(), queue = []; let all = 0;
            each((x, y) => { if (open(x, y)) { all++; if (!queue.length) { queue.push([x, y]); seen.add(y * W + x); } } });
            while (queue.length) { const [x, y] = queue.pop(); for (const [a, b] of AROUND) { const n = (y + b) * W + x + a; if (open(x + a, y + b) && !seen.has(n)) { seen.add(n); queue.push([x + a, y + b]); } } }
            return seen.size === all;
        }
        trim();
        for (let k = 0, left = closed; k < 40 && left > 0; k++) {
            const run = pick(runs()), old = g.map(r => r.slice());
            if (!run || run.some(([x, y]) => porch(x, y))) continue;
            for (const [x, y] of run) g[y][x] = '#';
            trim();
            let thick = 0; each((x, y) => { if (!open(x, y)) thick++; });
            if (whole() && [-2, -1, 0, 1, 2].every(d => open(hx + d, hy + side)) && thick < (W - 2) * (H - 2) * 0.6) left--; else for (let y = 0; y < H; y++) g[y] = old[y];
        }
        /* A square of floor or a cut-off corner is no street. */
        for (let y = 1; y < H - 2; y++) for (let x = 1; x < W - 2; x++) if (open(x, y) && open(x + 1, y) && open(x, y + 1) && open(x + 1, y + 1)) return null;
        if (!whole() || ![-2, -1, 0, 1, 2].every(d => open(hx + d, hy + side))) return null;

        /* What stands in it. */
        const from = (x, y) => { const far = new Int16Array(W * H).fill(999), queue = [[x, y]]; far[y * W + x] = 0; for (let k = 0; k < queue.length; k++) { const [u, v] = queue[k]; for (const [a, b] of AROUND) { const n = (v + b) * W + u + a; if (open(u + a, v + b) && far[n] === 999) { far[n] = far[v * W + u] + 1; queue.push([u + a, v + b]); } } } return far; };
        const tiles = []; each((x, y) => { if (open(x, y) && !porch(x, y)) tiles.push([x, y]); });
        const byHome = from(hx, hy + side), away = tiles.filter(([x, y]) => byHome[y * W + x] > 11);
        if (away.length < 20) return null;
        const start = pick(away), byStart = from(...start), put = [], gaps = [byStart];
        for (let k = 0; k < tokens; k++) { // each as far as it can be from the others
            let best = -1, at = null;
            for (const [x, y] of tiles) { const far = Math.min(...gaps.map(field => field[y * W + x])) + rnd() * 5; if (far > best && far < 900) { best = far; at = [x, y]; } }
            put.push(at); gaps.push(from(...at));
        }
        const treat = pick(tiles.filter(([x, y]) => byStart[y * W + x] > 5 && !put.some(([a, b]) => a === x && b === y)));
        if (alley) {
            const rows = []; for (let y = 3; y < H - 3; y++) if (open(1, y) && open(W - 2, y) && Math.abs(y - hy) > 1) rows.push(y);
            if (!rows.length) return null;
            const y = pick(rows); g[y][0] = g[y][W - 1] = '_';
        }
        if (cellar) {
            const niche = []; each((x, y) => { if (!open(x, y) && g[y][x] === '#' && y > 1 && ways(x, y) === 1 && open(x, y + 1) && Math.abs(x - hx) + Math.abs(y - hy) > 4) niche.push([x, y]); });
            niche.sort((a, b) => a[0] - b[0]);
            if (niche.length < 2 || niche.at(-1)[0] - niche[0][0] < W / 2) return null;
            for (const [x, y] of [niche[0], niche.at(-1)]) g[y][x] = 'A';
        }
        const taken = new Set([start, treat, ...put].map(([x, y]) => y * W + x));
        if (dress && dress(g, runs().filter(run => run.every(([x, y]) => !porch(x, y))), rnd, taken, [hx, hy]) === false) return null;
        for (let d = -2; d <= 2; d++) g[hy + side][hx + d] = ' ';
        for (const [x, y] of put) g[y][x] = 'o';
        g[start[1]][start[0]] = 'S'; g[treat[1]][treat[0]] = 'F';
        return g.map(row => row.join(''));
    }
    function find(seed, shape, options) { for (let k = 0; k < 400; k++) { const rows = draw(seed + k * 101, shape, options); if (rows) return rows; } throw new Error(`no street for ${seed}`); }

    /* ---------- What the rules of a world need in a street that nobody drew. All of it follows from the street alone. ---------- */

    const seedOf = maze => { let n = 7; for (const row of maze.rows) for (let i = 0; i < row.length; i++) n = (n * 31 + row.charCodeAt(i)) >>> 0; return n; };
    const exits = (maze, t, shut = null) => [0, 1, 2, 3].map(d => maze.open[t * 4 + d]).filter(n => n >= 0 && !(shut && shut.has(n)));
    /* Up to n corridors that can all be shut at once: the rest stays in one piece without dead ends, and each of them is a real short cut. */
    function loose(maze, n, {least = 2, most = 5, gain = 6, apart = 3} = {}) {
        const rnd = core.random(seedOf(maze) + n), seen = new Set(), all = [], out = [], shut = new Set();
        const lane = t => maze.floor[t] && exits(maze, t).length === 2 && maze.portal[t] < 0 && !maze.tunnel[t] && t !== maze.start && t !== maze.fruit && maze.pellets[t] !== 2 && maze.dist[maze.exit * maze.N + t] > 3;
        for (let t = 0; t < maze.N; t++) if (!seen.has(t) && lane(t)) { const run = [t]; seen.add(t); for (let k = 0; k < run.length; k++) for (const o of exits(maze, run[k])) if (!seen.has(o) && lane(o)) { seen.add(o); run.push(o); } if (run.length >= least && run.length <= most) all.push(run); }
        const field = from => { const far = new Int16Array(maze.N).fill(-1), queue = [from]; far[from] = 0; for (let k = 0; k < queue.length; k++) for (const o of exits(maze, queue[k], shut)) if (far[o] < 0) { far[o] = far[queue[k]] + 1; queue.push(o); } return far; };
        while (all.length && out.length < n) {
            const run = all.splice((rnd() * all.length) | 0, 1)[0], rim = [...new Set(run.flatMap(t => exits(maze, t)).filter(t => !run.includes(t)))];
            if (rim.length !== 2 || out.some(other => other.some(t => maze.dist[t * maze.N + run[0]] < apart))) continue;
            run.forEach(t => shut.add(t));
            const far = field(maze.start); let whole = true; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && !shut.has(t) && far[t] < 0) whole = false;
            if (whole && rim.every(t => exits(maze, t, shut).length >= 2) && field(rim[0])[rim[1]] >= run.length + gain) out.push(run); else run.forEach(t => shut.delete(t));
        }
        return out;
    }
    /* Crossings with four open sides, none beside another or beside the home. */
    function crossings(maze, gap = 5) {
        const out = []; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && exits(maze, t).length === 4 && maze.portal[t] < 0 && maze.dist[maze.exit * maze.N + t] > 3 && maze.dist[maze.start * maze.N + t] > 2 && out.every(o => maze.dist[o * maze.N + t] >= gap)) out.push(t);
        return out;
    }
    return {draw, find, loose, crossings, seedOf};
});

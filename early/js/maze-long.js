/*
 * Long levels. A level is a list of parts, and every part is a small stage: it has everything its level has, and changes what it names.
 * This file turns a list of parts into stages, and holds the lists of worlds 1 to 8. How to write one is in tools/maze-long/HOWTO.md.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports, need = (file, name) => node ? require(file) : root[name];
    const made = make(need('./maze-ghosts.js', 'MazeGhosts'), {...need('./maze-minis.js', 'MazeMinis'), ...(node ? require('./maze-minis-2.js') : {})}, need('./maze-places.js', 'MazePlaces'), need('./maze-dreams.js', 'MazeDreams').ghosts);
    if (node) module.exports = made; else root.MazeLong = made;
})(typeof self !== 'undefined' ? self : this, function (ghosts, minis, places, dreamt) {
    'use strict';
    const {chaser, ambusher, flanker, shy, echo, bolt, moth, peep, mason, twofer, other} = ghosts;

    const {doze} = ghosts, {sheep, faller, molar, auntie, knock, almost} = dreamt;
    /* Hooks a boss brought into its level stay out of the parts before it: those have what the other levels of their world have. */
    const without = stage => Object.fromEntries([...new Set([...Object.keys(stage.boss?.fight || {}), ...Object.keys(stage.boss?.duel || {})])].map(name => [name, stage.worldHooks?.[name]]));
    /* A mini boss does not switch its world off: what both do, the world does first. Everything else is the guest's. */
    function guest(world, mine) {
        const both = {...mine};
        for (const name of ['placed', 'arrived', 'tick', 'ate', 'onGate']) {
            const first = world[name], then = mine[name];
            if (first && then) both[name] = (game, ...more) => { first(game, ...more); if (name === 'placed' || game.state === 'play') then(game, ...more); };
        }
        const shut = world.blocked, also = mine.blocked; if (shut && also) both.blocked = (...step) => shut(...step) || also(...step);
        return both;
    }
    function extend(stage, parts) {
        if (!parts && places.PLACES[stage.boss?.key]) parts = [{final: true}]; // not long yet: the whole level is the last fight
        if (!parts) return stage;
        stage.parts = parts.map(({mini, final, ...one}, n) => {
            const host = typeof mini === 'string' ? minis[mini] : mini; // a pack brings its own along
            const world = Object.assign(Object.create(stage), {whole: stage, parts: null, part: n, plan: null}, final ? {} : {...without(stage), boss: null, cast: stage.cast.filter(kind => !kind.boss)}, one);
            return Object.assign(world, host ? {...guest(world, host.stage), host: host.kind.key, mini: host.hp, cast: [host.kind, ...(one.cast || [])], items: null} : {});
        });
        if (parts.at(-1).final) places.furnish(stage.parts.at(-1)); // the last fight is at the boss's own place
        return stage;
    }

    /* A slide of ice in some of the longer corridors, never at a corner, so that every coin can be reached. */
    const icy = share => (g, runs, rnd) => { for (const run of runs) if (run.length > 1 && rnd() < share) for (const [x, y] of run) g[y][x] = '~'; };
    const OPEN = c => c !== undefined && c !== '#' && c !== 'H' && c !== '-', BESIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    /* Belts along whole corridors. A long one runs one way, and the way back is another street. */
    const belts = share => (g, runs, rnd) => { let n = 0; for (const run of runs) if (run.length > 2 && rnd() < share) { const across = run[0][1] === run[1][1], c = rnd() < 0.5 ? (across ? '>' : 'v') : across ? '<' : '^'; for (const [x, y] of run) g[y][x] = c; n++; } return n > 3; };
    /* Pairs of rings, each in a niche of its own; the two of a pair stand far apart. */
    const ringed = pairs => (g, runs, rnd, taken, [hx, hy]) => {
        const W = g[0].length, H = g.length, niches = [];
        for (let y = 2; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
            if (g[y][x] !== '#' || Math.abs(x - hx) + Math.abs(y - hy) < 5) continue;
            const ways = BESIDE.filter(([a, b]) => OPEN(g[y + b][x + a])); if (ways.length === 1 && !taken.has((y + ways[0][1]) * W + x + ways[0][0])) niches.push([x, y]);
        }
        const gap = ([x, y], [u, v]) => Math.abs(x - u) + Math.abs(y - v), used = [];
        for (let k = 0; k < pairs; k++) {
            const free = niches.filter(one => used.every(other => gap(one, other) > 4)); if (free.length < 2) return false;
            const a = free[(rnd() * free.length) | 0], b = free.reduce((far, one) => gap(one, a) > gap(far, a) ? one : far, a); if (gap(a, b) < 9) return false;
            for (const [x, y] of [a, b]) g[y][x] = 'ABCD'[k]; used.push(a, b);
        }
    };
    /* Gates: n corridors of each set. With all of one set shut, the rest is still one piece without a dead end. */
    const gated = (n, sets = 'xy', most = 2) => (g, runs, rnd, taken) => {
        const W = g[0].length, H = g.length, start = [...taken][0], count = Object.fromEntries([...sets].map(c => [c, 0])), pool = runs.filter(run => run.length <= most && run.every(([x, y]) => !taken.has(y * W + x)));
        const whole = shut => {
            const seen = new Set([start]), queue = [start]; let all = 0;
            for (let t = 0; t < W * H; t++) { const x = t % W, y = (t / W) | 0; if (!OPEN(g[y][x]) || g[y][x] === shut) continue; all++; if (x && x < W - 1 && BESIDE.filter(([a, b]) => OPEN(g[y + b]?.[x + a]) && g[y + b][x + a] !== shut).length < 2 && !/[A-D]/.test(g[y][x])) return false; }
            for (const t of queue) for (const [a, b] of BESIDE) { const x = (t % W + a + W) % W, y = ((t / W) | 0) + b, to = y * W + x; if (OPEN(g[y]?.[x]) && g[y][x] !== shut && !seen.has(to)) { seen.add(to); queue.push(to); } }
            return seen.size === all;
        };
        while (pool.length) {
            const run = pool.splice((rnd() * pool.length) | 0, 1)[0], c = [...sets].reduce((a, b) => count[b] < count[a] ? b : a); if (count[c] >= n) break;
            if (run.some(([x, y]) => BESIDE.some(([a, b]) => BESIDE.some(([p, q]) => sets.includes(g[y + b + q]?.[x + a + p]))))) continue;
            const old = run.map(([x, y]) => g[y][x]); for (const [x, y] of run) g[y][x] = c;
            if (whole(c)) count[c]++; else run.forEach(([x, y], i) => { g[y][x] = old[i]; });
        }
        return Object.values(count).every(k => k >= 2);
    };
    /* One floor after the other. */
    const PARTS = {
        '1-1': [
            {cast: [chaser, shy, flanker]},
            {way: 'shift', plan: {seeds: [11, 11], keep: true}},
            {way: 'home', plan: {seeds: [21, 21], tight: 3}, mini: 'sweeper', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [31, 31], alley: true}},
            {way: 'home', plan: {seeds: [41, 41], tight: 3, closed: 7}, cast: [chaser, ambusher, flanker, shy, shy]}
        ],
        '1-2': [
            {cast: [chaser, echo, shy]},
            {way: 'shift', plan: {seeds: [12, 12], keep: true}, cast: [chaser, ambusher, shy]},
            {way: 'home', plan: {seeds: [53, 55], tight: 2, closed: 3}, mini: 'longdog', gift: 'shield'},
            {way: 'shift', plan: {seeds: [32, 32], cellar: true}},
            {way: 'home', plan: {seeds: [42, 42], tight: 3}, cast: [chaser, ambusher, echo, shy, flanker]}
        ],
        '1-3': [
            {plan: {seeds: [15, 15], tight: 4, closed: 9}, cast: [chaser, shy, flanker]},
            {way: 'home', plan: {seeds: [55, 56]}, mini: 'strongbox', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ],
        '2-1': [
            {cast: [chaser, shy, echo]},
            {way: 'shift', plan: {seeds: [14, 68], keep: true, dress: icy(0.3)}},
            {way: 'home', plan: {seeds: [24, 24], dress: icy(0.6)}, mini: 'walrus', gift: 'freeze'},
            {way: 'shift', plan: {seeds: [34, 34], alley: true, dress: icy(0.4)}},
            {way: 'home', plan: {seeds: [44, 44], tight: 3, dress: icy(0.6)}, cast: [chaser, ambusher, shy, echo, bolt]}
        ],
        '2-2': [
            {cast: [chaser, bolt, shy]},
            {way: 'shift', plan: {seeds: [15, 16], closed: [5, 2], keep: true, dress: icy(0.35)}},
            {way: 'home', plan: {seeds: [74, 83], tight: 3, closed: [3, 2]}, mini: 'warden', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [35, 35], cellar: true, dress: icy(0.45)}},
            {way: 'home', plan: {seeds: [45, 47], tight: 3, closed: [5, 2], dress: icy(0.7)}, cast: [chaser, bolt, flanker, shy, bolt]}
        ],
        '2-3': [
            {plan: {seeds: [64, 16], tight: 3, dress: icy(0.4)}, cast: [chaser, shy, echo]},
            {way: 'home', plan: {seeds: [26, 26], closed: 3}, mini: 'cub', gift: 'shield'},
            {way: 'home', final: true, hp: 5, tokens: 2}
        ],
        '3-1': [
            {cast: [chaser, moth, shy]},
            {way: 'shift', plan: {seeds: [17, 17], keep: true}},
            {way: 'home', plan: {seeds: [27, 27]}, mini: 'coat', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [37, 37], cellar: true}, cast: [chaser, moth, doze, shy]},
            {way: 'home', plan: {seeds: [47, 47], tight: 3, tokens: 3}, cast: [chaser, moth, flanker, shy, doze]}
        ],
        '3-2': [
            {cast: [chaser, moth]},
            {way: 'shift', plan: {seeds: [26, 18], closed: [8, 5], keep: true}},
            {way: 'home', plan: {seeds: [71, 70]}, mini: 'watchman', gift: 'freeze'},
            {way: 'shift', plan: {seeds: [39, 38], closed: [8, 5], alley: true}, cast: [chaser, moth, peep, ambusher]},
            {way: 'home', plan: {seeds: [56, 48], tight: 3, tokens: 3}, cast: [chaser, moth, peep, ambusher, peep]}
        ],
        '3-3': [
            {plan: {seeds: [20, 20], tight: 3}, cast: [chaser, shy, moth]},
            {way: 'home', plan: {seeds: [66, 29], tight: 4}, mini: 'cocoon', cast: [moth, shy], gift: 'shield'},
            {way: 'home', final: true, hp: 5, tokens: 2}
        ],
        '4-1': [
            {cast: [chaser, mason, shy]},
            {way: 'shift', plan: {seeds: [30, 30], keep: true, dress: belts(0.4)}},
            {way: 'home', plan: {seeds: [28, 28], tight: 3, dress: belts(0.9)}, mini: 'lunch', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [41, 53], alley: true, dress: belts(0.55)}, cast: [chaser, mason, flanker, bolt]},
            {way: 'home', plan: {seeds: [66, 69], tight: 3, tokens: 3, dress: belts(0.8)}, cast: [chaser, mason, flanker, shy, mason]}
        ],
        '4-2': [
            {cast: [chaser, mason, bolt]},
            {way: 'shift', plan: {seeds: [31, 25], keep: true, dress: belts(0.5)}},
            {way: 'home', plan: {seeds: [32, 32], tight: 3, dress: belts(0.35)}, mini: 'change', gift: 'shield'},
            {way: 'shift', plan: {seeds: [42, 39], cellar: true, dress: belts(0.6)}, cast: [chaser, mason, bolt, shy]},
            {way: 'home', plan: {seeds: [55, 70], tight: 3, tokens: 3, dress: belts(0.9)}, cast: [chaser, mason, bolt, ambusher, bolt]}
        ],
        '4-3': [
            {plan: {seeds: [39, 27], tight: 3, dress: belts(0.6)}, powerFlipsBelts: true, cast: [chaser, shy, mason]},
            {way: 'home', plan: {seeds: [31, 31], dress: belts(0.4)}, powerFlipsBelts: true, mini: 'punch', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ],
        '5-1': [
            {cast: [chaser, twofer, other, shy]},
            {way: 'shift', plan: {seeds: [22, 22], keep: true, dress: ringed(2)}},
            {way: 'home', plan: {seeds: [28, 28], dress: ringed(3)}, mini: 'rover', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [36, 36], alley: true, dress: ringed(2)}},
            {way: 'home', plan: {seeds: [52, 46], tight: 3, dress: ringed(3)}, cast: [chaser, twofer, other, flanker, shy, peep]}
        ],
        '5-2': [
            {cast: [chaser, twofer, other, echo]},
            {way: 'shift', plan: {seeds: [25, 37], keep: true, dress: ringed(2)}},
            {way: 'home', plan: {seeds: [30, 30], tight: 3, dress: ringed(1)}, mini: 'lander', gift: 'freeze'},
            {way: 'shift', plan: {seeds: [49, 49], closed: 7, dress: ringed(3)}},
            {way: 'home', plan: {seeds: [56, 62], tight: 3, tokens: 3, dress: ringed(3)}, cast: [chaser, twofer, other, echo, peep, bolt]}
        ],
        '5-3': [
            {plan: {seeds: [35, 35], tight: 3, dress: ringed(3)}, cast: [chaser, twofer, other, shy]},
            {way: 'home', plan: {seeds: [34, 34], dress: ringed(2)}, mini: 'balloon', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ],
        '6-1': [
            {cast: [chaser, doze, shy]},
            {way: 'shift', plan: {seeds: [40, 37], keep: true, dress: gated(2)}},
            {way: 'home', plan: {seeds: [22, 22], dress: gated(4)}, mini: 'cuckoo', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [41, 47], cellar: true, dress: gated(4)}},
            {way: 'home', plan: {seeds: [52, 49], tokens: 3, dress: gated(5)}, cast: [chaser, doze, ambusher, shy, flanker]}
        ],
        '6-2': [
            {cast: [chaser, doze, twofer, other]},
            {way: 'shift', plan: {seeds: [30, 33], keep: true, dress: gated(3)}, cast: [chaser, doze, bolt, shy]},
            {way: 'home', plan: {seeds: [32, 35], tight: 3, dress: gated(3)}, mini: 'spring', gift: 'freeze'},
            {way: 'shift', plan: {seeds: [41, 47], alley: true, dress: gated(4)}, cast: [chaser, doze, bolt, ambusher]},
            {way: 'home', plan: {seeds: [69, 57], tokens: 3, dress: gated(5)}, cast: [chaser, doze, twofer, other, bolt, shy]}
        ],
        '6-3': [
            {plan: {seeds: [47, 44], dress: gated(4)}, cast: [chaser, bolt, doze]},
            {way: 'home', plan: {seeds: [37, 40], dress: gated(3)}, mini: 'snooze', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ],
        '7-1': [
            {cast: [chaser, sheep, shy]},
            {way: 'shift', plan: {seeds: [47, 44], keep: true, dress: gated(2, 'xy', 3)}},
            {way: 'home', plan: {seeds: [23, 44], dress: gated(4, 'xy', 3)}, mini: 'pillow', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [36, 36], alley: true, dress: gated(4, 'xy', 3)}},
            {way: 'home', plan: {seeds: [68, 50], tokens: 3, dress: gated(3, 'xyz', 3)}, cast: [chaser, sheep, faller, shy, flanker]}
        ],
        '7-2': [
            {cast: [chaser, sheep, molar]},
            {way: 'shift', plan: {seeds: [51, 60], tight: 3, keep: true, dress: gated(2, 'xy', 3)}},
            {way: 'home', plan: {seeds: [27, 36], tight: 2, dress: gated(3, 'xy', 3)}, mini: 'glass', gift: 'freeze'},
            {way: 'shift', plan: {seeds: [82, 52], tight: 3, cellar: true, dress: gated(4, 'xy', 3)}},
            {way: 'home', plan: {seeds: [69, 48], tokens: 3, dress: gated(3, 'xyz', 3)}, cast: [chaser, sheep, molar, faller, shy]}
        ],
        '7-3': [
            {plan: {seeds: [42, 39], tight: 3, closed: 8, dress: gated(4, 'xy', 3)}, cast: [chaser, sheep, molar]},
            {way: 'home', plan: {seeds: [38, 38], dress: gated(3, 'xy', 3)}, mini: 'story', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ],
        '8-1': [
            {cast: [chaser, auntie, shy]},
            {way: 'shift', plan: {seeds: [37, 19], keep: true, dress: ringed(1)}},
            {way: 'home', plan: {seeds: [28, 34], dress: ringed(2)}, mini: 'doormat', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [47, 53], alley: true, dress: ringed(2)}},
            {way: 'home', plan: {seeds: [67, 55], tokens: 3, dress: ringed(3)}, cast: [chaser, auntie, knock, shy, ambusher]}
        ],
        '8-2': [
            {cast: [almost, auntie, knock]},
            {way: 'shift', plan: {seeds: [26, 35], keep: true, dress: ringed(1)}},
            {way: 'home', plan: {seeds: [44, 29], dress: ringed(1)}, mini: 'chairs', gift: 'shield'},
            {way: 'shift', plan: {seeds: [45, 42], closed: 4, dress: ringed(2)}},
            {way: 'home', plan: {seeds: [52, 52], tokens: 3, dress: ringed(3)}, cast: [almost, auntie, knock, flanker, shy]}
        ],
        '8-3': [
            {plan: {seeds: [36, 27], dress: ringed(2)}, cast: [almost, auntie, knock]},
            {way: 'home', plan: {seeds: [49, 31], dress: ringed(2)}, mini: 'butler', gift: 'shield'},
            {way: 'home', final: true, tokens: 2}
        ],
        'm4a-1': [
            {},
            {way: 'shift', plan: {seeds: [21, 39], keep: true}},
            {way: 'home', plan: {seeds: [27, 39], tight: 2}, mini: 'tourist', gift: 'magnet'},
            {way: 'shift', plan: {seeds: [49, 40], alley: true}},
            {way: 'home', plan: {seeds: [51, 57], tight: 3, tokens: 3}}
        ],
        'm4a-2': [
            {},
            {way: 'shift', plan: {seeds: [28, 37], keep: true}},
            {way: 'home', plan: {seeds: [31, 28]}, mini: 'understudy', gift: 'freeze'},
            {way: 'shift', plan: {seeds: [42, 39], closed: 5}},
            {way: 'home', plan: {seeds: [64, 64], tight: 3, tokens: 3}}
        ],
        'm4a-3': [
            {plan: {seeds: [20, 26]}},
            {way: 'home', plan: {seeds: [41, 47], tight: 2}, mini: 'shovel', gift: 'shield'},
            {way: 'home', final: true}
        ]
    };
    return {extend, PARTS, dress: {belts, ringed, gated}};
});

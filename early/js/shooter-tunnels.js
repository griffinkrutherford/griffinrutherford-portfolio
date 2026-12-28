/*
 * What the wormhole of Kaleidovoid is made of. Three lists, everything painted with the pen of shooter-walls.js:
 * WALLS   one entry per world (its wall, 128 x 128 pixels: it goes on from top to bottom and is mirrored from side to side), and one per
 *         bonus level (f1 and so on), which have the tunnel to themselves. mark(p, r, q) is the thing of that world that flies ahead.
 *         *wall may stop with `yield` wherever a piece of about two milliseconds is done, so that no frame of the game waits for it.
 * BOTH    one entry per pair of neighbors: the thing between the two marks, which belongs to both worlds at once.
 * shape: see SHAPES in shooter-journey.js. p draws in pixels, q in units of r; three colors in a list are dark, middle and light.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-worlds.js')); else root.ShooterTunnels = make(root.ShooterWorlds);
})(typeof self !== 'undefined' ? self : this, function (Worlds) {
    'use strict';
    const {noise} = Worlds, {floor, sin, cos, hypot, atan2, abs, max, min, round, PI} = Math, TAU = PI * 2, SIZE = 128;
    /* A number from 0 to 1 that is always the same for the same place. */
    const chance = (x, y = 0) => { const n = sin(x * 127.1 + y * 311.7) * 43758.5453; return n - floor(n); }, pick = (list, x, y) => list[floor(chance(x, y) * list.length)];
    const around = (n, fn, turn = 0) => { for (let i = 0; i < n; i++) { const a = (i + turn) / n * TAU; fn(cos(a), sin(a), i, a); } };
    /* The nearest of some points, and how close the second one is: panes, cells, stones. */
    const cells = (points, x, y) => { let one = 1e9, two = 1e9, at = 0; for (let i = 0; i < points.length; i++) { const dx = x - points[i][0], dy = abs(y - points[i][1]), d = hypot(dx, min(dy, SIZE - dy)); if (d < one) { two = one; one = d; at = i; } else if (d < two) two = d; } return [at, two - one, one]; };
    const CREAM = ['#b89a80', '#f0dcb8', '#fff6e0'], RED = ['#5a1428', '#a82c40', '#e05a5c'], GOLD = ['#8a4a1c', '#e09a3c', '#ffe08a'], STONE = ['#2c2f5c', '#5a62a0', '#9aa8e0'], GLASS = ['#e0465a', '#f09a3a', '#f0d850', '#4cc06a', '#3aa0d8', '#8a5ae0'];

    const cloud = new Map(), noiseOf = (seed, x, y) => { if (!cloud.has(seed)) cloud.set(seed, noise(seed, 4, 2)); return cloud.get(seed)[(y * 2 & 255) << 8 | x * 2 & 255]; };
    /* Things that stand in a wall and also fly ahead. r: from the middle to the edge. */
    const WOOD = ['#5a3014', '#a8662c', '#e8a858'];
    const chair = (q, x, y, r, seat = ['#7a2430', '#c84a50', '#ff9080']) => { q.box(x - .62 * r, y - .98 * r, .2 * r, 1.96 * r, WOOD); q.box(x + .44 * r, y + .1 * r, .2 * r, .88 * r, WOOD); q.box(x - .62 * r, y - .98 * r, 1.24 * r, .2 * r, WOOD); q.box(x + .44 * r, y - .98 * r, .2 * r, 1.1 * r, WOOD); q.box(x - .42 * r, y - .6 * r, .86 * r, .14 * r, WOOD); q.box(x - .42 * r, y - .3 * r, .86 * r, .14 * r, WOOD); q.poly([[x - .8 * r, y + .3 * r], [x - .56 * r, y], [x + .62 * r, y], [x + .86 * r, y + .3 * r]], seat); };
    const BONE = ['#a08a78', '#f0e2c8', '#fffcf4'];
    const tooth = (q, x, y, r) => { q.poly([[x - .8 * r, y - .5 * r], [x - .5 * r, y - .86 * r], [x - .16 * r, y - .7 * r], [x + .16 * r, y - .7 * r], [x + .5 * r, y - .86 * r], [x + .8 * r, y - .5 * r], [x + .72 * r, y + .1 * r], [x + .54 * r, y + r], [x + .3 * r, y + .9 * r], [x + .12 * r, y + .34 * r], [x - .12 * r, y + .34 * r], [x - .3 * r, y + .9 * r], [x - .54 * r, y + r], [x - .72 * r, y + .1 * r]], BONE); };
    const bars = (q, x, y, r, n, ink) => { q.box(x - r, y - r, 2 * r, .16 * r, ink); q.box(x - r, y + .84 * r, 2 * r, .16 * r, ink); for (let i = 0; i < n; i++) q.box(x - r + i * (1.86 * r) / (n - 1), y - r, .14 * r, 2 * r, ink); };
    const goggles = (q, x, y, r, glass) => { q.line(x - r, y - .1 * r, x + r, y - .1 * r, '#c84a50', .22 * r); for (const s of [-1, 1]) { q.disc(x + s * .48 * r, y, .46 * r, ['#a83040', '#f06a60', '#ffb0a0']); q.disc(x + s * .48 * r, y, .33 * r, glass); } };
    const egg = (q, x, y, r) => { q.poly([[x - r, y - .1 * r], [x - .6 * r, y - .7 * r], [x + .1 * r, y - .8 * r], [x + .8 * r, y - .6 * r], [x + r, y + .1 * r], [x + .6 * r, y + .5 * r], [x + .4 * r, y + .85 * r], [x - .2 * r, y + .66 * r], [x - .7 * r, y + .7 * r]], ['#c8c0c0', '#fff8ec', '#ffffff']); q.disc(x + .05 * r, y - .05 * r, .4 * r, ['#d87818', '#ffb828', '#fff090']); };
    const ball = (q, x, y, r, [dark, mid, lit]) => { q.disc(x, y, r, (u, v) => hypot(u, v) > .9 ? dark : u < 0 ? floor((u * .5 + v + 3) * 5) & 1 ? mid : lit : floor((u - v * .4 + 3) * 5) & 1 ? mid : dark); };
    const present = (q, x, y, r, box, bow) => { q.box(x - .82 * r, y - .3 * r, 1.64 * r, 1.26 * r, box); q.box(x - .94 * r, y - .5 * r, 1.88 * r, .34 * r, box); q.box(x - .14 * r, y - .5 * r, .28 * r, 1.46 * r, bow[1]); q.disc(x - .34 * r, y - .7 * r, .3 * r, bow, .22 * r); q.disc(x + .34 * r, y - .7 * r, .3 * r, bow, .22 * r); q.disc(x, y - .62 * r, .14 * r, bow[2]); };
    const balloon = (q, x, y, r, ink) => { q.disc(x, y - .22 * r, .7 * r, ink, .78 * r); q.poly([[x, y + .5 * r], [x + .18 * r, y + .74 * r], [x - .18 * r, y + .74 * r]], ink[0]); for (let i = 0; i < 4; i++) q.line(x + (i & 1 ? .1 : -.1) * r, y + (.7 + i * .08) * r, x + (i & 1 ? -.1 : .1) * r, y + (.78 + i * .08) * r, '#f0e8ff'); };
    const umbrella = (q, x, y, r, inks) => { q.box(x - .05 * r, y - .9 * r, .1 * r, 1.7 * r, WOOD); q.ring(x + .16 * r, y + .8 * r, .2 * r, .1 * r, WOOD[1]); q.disc(x, y + .1 * r, r, (u, v) => v > .02 + .12 * abs(sin(u * 3 * PI / 2 * 1.35)) ? '' : hypot(u, v) > .93 ? inks[0] : floor((u / Math.sqrt(1.02 - v * v) + 1) * 2.5) & 1 ? inks[1] : inks[2]); };
    const PAPER = ['#8898b8', '#d8e4f0', '#ffffff'];
    const boat = (q, x, y, r, ink) => { q.poly([[x - .42 * r, y + .2 * r], [x, y - .8 * r], [x + .42 * r, y + .2 * r]], ink); q.line(x, y - .7 * r, x, y + .2 * r, ink[0]); q.poly([[x - r, y - .06 * r], [x - .5 * r, y + .18 * r], [x, y + .02 * r], [x + .5 * r, y + .18 * r], [x + r, y - .06 * r], [x + .56 * r, y + .7 * r], [x - .56 * r, y + .7 * r]], ink); };
    const horns = (q, x, y, r, ink) => { for (const s of [-1, 1]) for (let i = 0; i <= 22; i++) { const a = i / 22 * 4.6 - 1.9, d = (.38 - i * .012) * r; q.disc(x + s * (.56 * r + cos(a) * d), y - .1 * r + sin(a) * d, (.17 - i * .005) * r, i % 4 < 2 ? ink[1] : ink[0]); } };
    const ram = (q, x, y, r, ink, face) => { horns(q, x, y, r, ink); q.poly([[x - .4 * r, y - .56 * r], [x + .4 * r, y - .56 * r], [x + .34 * r, y + .2 * r], [x + .16 * r, y + .74 * r], [x - .16 * r, y + .74 * r], [x - .34 * r, y + .2 * r]], face); for (const s of [-1, 1]) q.box(x + s * .2 * r - .05 * r, y - .16 * r, .1 * r, .16 * r, '#1a1430'); };
    const theta = (q, x, y, r) => { q.disc(x, y, .8 * r, ['#a06828', '#f0b848', '#fff0b0'], r); q.disc(x, y, .52 * r, '#24140c', .72 * r); q.box(x - .56 * r, y - .17 * r, 1.12 * r, .34 * r, ['#c8c0b0', '#fffdf4', '#ffffff']); q.disc(x + .06 * r, y, .16 * r, '#3c78c8'); q.disc(x + .06 * r, y, .08 * r, '#0a0618'); };
    /* It is dark in there, and somebody is looking out. */
    const hole = (q, x, y, r, ink, iris) => { q.disc(x, y, r, (u, v) => { const d = hypot(u, v), t = (atan2(v, u) / TAU * 3 + d * 1.7 + 4) % 1; return d < .6 ? '#07040f' : t < .34 ? ink[0] : t < .7 ? ink[1] : ink[2]; }); q.disc(x, y, .4 * r, '#f4ede2', .24 * r); q.disc(x, y, .19 * r, iris); q.disc(x, y, .1 * r, '#07040f'); };
    const LEAVES = ['#1c5a40', '#40a068', '#b0f0a0'];
    const bush = (q, x, y, r) => { q.box(x - .1 * r, y + .5 * r, .2 * r, .3 * r, WOOD); q.poly([[x - .36 * r, y + .74 * r], [x + .36 * r, y + .74 * r], [x + .26 * r, y + r], [x - .26 * r, y + r]], ['#8a3a4c', '#d87080', '#ffc0b8']); q.disc(x, y + .24 * r, .46 * r, LEAVES, .34 * r); q.disc(x, y - .24 * r, .36 * r, LEAVES, .3 * r); q.disc(x, y - .7 * r, .24 * r, LEAVES); };
    const cat = (q, x, y, r, ink, eyes) => { for (const s of [-1, 1]) q.poly([[x + s * .82 * r, y - .92 * r], [x + s * .8 * r, y - .1 * r], [x + s * .16 * r, y - .5 * r]], ink); q.disc(x, y + .1 * r, .84 * r, ink, .72 * r); for (const s of [-1, 1]) { q.disc(x + s * .36 * r, y, .2 * r, eyes, .17 * r); q.box(x + s * .36 * r - .04 * r, y - .14 * r, .08 * r, .3 * r, '#140c20'); } q.poly([[x - .1 * r, y + .28 * r], [x + .1 * r, y + .28 * r], [x, y + .4 * r]], '#ff9aa8'); q.line(x, y + .4 * r, x - .16 * r, y + .5 * r, '#140c20', .05); q.line(x, y + .4 * r, x + .16 * r, y + .5 * r, '#140c20', .05); };
    const spiral = (q, x, y, r, ink) => { q.disc(x, y, r, (u, v) => { const d = hypot(u, v), t = (d * 3.1 - atan2(v, u) / TAU + 2) % 1; return d > .93 ? ink[0] : t < .2 ? ink[0] : t < .42 ? ink[2] : ink[1]; }); };
    const boot = (q, x, y, r, ink) => { q.poly([[x - .5 * r, y - .9 * r], [x + .2 * r, y - .9 * r], [x + .22 * r, y + .1 * r], [x + .8 * r, y + .3 * r], [x + .9 * r, y + .68 * r], [x - .56 * r, y + .68 * r]], ink); q.box(x - .6 * r, y + .66 * r, 1.54 * r, .2 * r, '#2a1a14'); q.box(x - .56 * r, y - .94 * r, .84 * r, .18 * r, ink); for (let i = 0; i < 3; i++) q.line(x + .02 * r, y + (-.5 + i * .24) * r, x + .24 * r, y + (-.46 + i * .24) * r, '#ffe9a8', .06); };
    const camera = (q, x, y, r, glass) => { q.box(x - .3 * r, y - .8 * r, .6 * r, .3 * r, ['#182430', '#38505c', '#80a8b8']); q.box(x - r, y - .56 * r, 2 * r, 1.3 * r, ['#182430', '#38505c', '#80a8b8']); q.box(x - r, y - .1 * r, 2 * r, .44 * r, WOOD); q.disc(x, y + .1 * r, .54 * r, ['#6a7880', '#c0d0d8', '#ffffff']); q.disc(x, y + .1 * r, .4 * r, glass); q.disc(x + .74 * r, y - .34 * r, .12 * r, '#ffe08a'); };
    const shard = (q, x, y, r, ink) => { q.poly([[x + .1 * r, y - r], [x + .62 * r, y - .2 * r], [x + .2 * r, y + r], [x - .56 * r, y + .3 * r], [x - .4 * r, y - .46 * r]], ink); q.poly([[x + .1 * r, y - r], [x + .06 * r, y + .02 * r], [x - .4 * r, y - .46 * r]], ink[2]); q.poly([[x + .06 * r, y + .02 * r], [x + .2 * r, y + r], [x - .56 * r, y + .3 * r]], ink[1]); q.poly([[x + .06 * r, y + .02 * r], [x + .62 * r, y - .2 * r], [x + .2 * r, y + r]], ink[0]); };
    const keyhole = (q, x, y, r, ink) => { q.disc(x, y - .3 * r, .3 * r, ink); q.poly([[x - .14 * r, y - .1 * r], [x + .14 * r, y - .1 * r], [x + .32 * r, y + .62 * r], [x - .32 * r, y + .62 * r]], ink); };

    const WALLS = {
        /* ---------- The worlds ---------- */

        /* Water at night, with light on it, and moons that swim. */
        w1: {
            shape: 'waves',
            *wall(p) {
                const a = noise(31, 4, 2); yield; const b = noise(32, 4, 2), WATER = ['#0c1260', '#0e2580', '#0e2580', '#1240a0', '#1560a8', '#2c9cc0', '#6fe9e0'];
                yield; yield* p.slow((x, y) => { const d = abs(a[(y * 2 & 255) << 8 | x * 2 & 255] - b[(y * 2 + 64 & 255) << 8 | x * 2 & 255]); return WATER[d < 3 ? 6 : d < 7 ? 5 : d < 13 ? 4 : d < 24 ? 3 : d < 48 ? 2 : (x + y & 3) === 0 ? 1 : 0]; });
                for (const [x, y, r, low, high] of [[30, 30, 20, '#6a2a94', '#d070b0'], [98, 78, 24, '#8a4a5c', '#f0a860'], [40, 100, 12, '#1c5a92', '#58c4cc']]) {
                    for (let k = -2; k <= 2; k++) for (let j = 0; j < r * 1.3 - abs(k) * 4; j++) p.dot(x + k * r * .38 + 2 * sin(j * .32 + k), y + r * .3 + j, j % 7 < 5 ? low : high);
                    p.disc(x, y, r, (u, v) => v > .38 ? '' : u + v < -.75 && u * u + v * v < .8 ? high : u * u + v * v > .82 ? high : (floor(x + u * r) + floor(y + v * r) & 1) && u + v < -.1 ? high : low);
                }
            },
            mark(p, r) {
                for (let k = -2; k <= 2; k++) for (let j = 0; j < r * 1.1 - abs(k) * r * .16; j++) p.dot(k * r * .36 + r * .1 * sin(j * 5 / r + k), r * .2 + j, k & 1 ? '#ffb0c0' : '#9ff4ff');
                p.disc(0, 0, r, (u, v) => v > .36 ? '' : u * u + v * v > .84 ? '#5a2c86' : u + v < -.8 ? '#fff6e0' : u + v < -.2 ? '#ffd9a0' : u + v < .35 ? '#f0a870' : '#c4707c');
                if (r > 8) { p.box(-r * .35, -r * .05, 2, 2, '#2a1440'); p.box(r * .3, -r * .05, 2, 2, '#2a1440'); }
            }
        },
        /* The candy tent, wheels that turn each other, and strings of bulbs. */
        /* The candy tent, wheels that turn each other, and strings of bulbs. */
        w2: {
            shape: 'gear',
            wall(p) {
                p.fill((x, y) => { const s = x + 7 * sin(y / SIZE * TAU) + 64 & 31, blue = s > 15; return (s & 15) < 1 ? '#14082a' : blue ? (s & 15) < 4 ? '#2456a0' : '#1b1f6c' : (s & 15) < 4 ? '#b8304a' : '#7a1a52'; });
                p.gear(34, 32, 25, 11, ['#3a1a2e', '#9a5226', '#e0a044']); p.gear(92, 88, 31, 13, ['#0c1c3c', '#1c6484', '#58ccd4']); p.gear(30, 104, 13, 8, ['#3a1a2e', '#9a5226', '#e0a044']);
                for (const y0 of [4, 62]) for (let x = 0; x < SIZE; x++) { const y = y0 + 9 * sin((x + 16) / 64 * PI) ** 2; p.dot(x, y, '#2a1430'); if (x % 11 === 5) p.box(x - 1, y + 1, 3, 3, x % 2 ? '#f0b850' : '#6fd6ee'); }
            },
            mark(p, r) { p.gear(0, 0, r, r > 12 ? 12 : 9, ['#7a3a24', '#e09a3c', '#ffe08a']); p.disc(0, 0, r * .2, '#fff0b0'); p.disc(0, 0, max(1, r * .1), '#b8304a'); }
        },
        /* Shelves all the way round, and pages that have come loose. */
        w3: {
            shape: 'eight',
            *wall(p) {
                const SPINES = [['#4a1424', '#8a2a3c', '#c85a50'], ['#1c2c6a', '#2a4fae', '#6a9ae0'], ['#1c4438', '#2f7a5a', '#6ac08a'], ['#5a3a14', '#a8742c', '#e8b860'], ['#3a1c54', '#6c3a94', '#a878d0']];
                p.fill(() => '#160a18');
                for (let row = 0; row < 4; row++) {
                    const foot = row * 32 + 28; p.box(0, foot, SIZE, 4, '#4a2618'); p.box(0, foot, SIZE, 1, '#a8683c');
                    for (let x = -2, n = 0; x < SIZE; n++) {
                        const wide = 5 + floor(chance(n, row) * 6), tall = 17 + floor(chance(row, n + 9) * 9), ink = pick(SPINES, n + 3, row); if (chance(n + 50, row) < .12) { x += 6; continue; }
                        p.box(x, foot - tall, wide - 1, tall, ink[1]); p.box(x, foot - tall, 1, tall, ink[2]); p.box(x + wide - 2, foot - tall, 1, tall, ink[0]); p.box(x + 1, foot - tall + 4, wide - 3, 1, '#f0c868'); p.box(x + 1, foot - 5, wide - 3, 1, '#f0c868'); x += wide;
                    }
                    yield;
                }
                for (const [x, y, a] of [[34, 20, .4], [92, 62, -.5], [52, 104, .9]]) { const u = cos(a) * 13, v = sin(a) * 13; p.poly([[x - u + v, y - v - u], [x + u + v, y + v - u], [x + u - v, y + v + u], [x - u - v, y - v + u]].map(([i, j]) => [x + (i - x) * .9, y + (j - y) * .9]), CREAM); for (let i = -2; i <= 2; i++) p.line(x - u * .6 - v * i * .28, y - v * .6 + u * i * .28, x + u * .6 - v * i * .28, y + v * .6 + u * i * .28, '#8a6a70'); }
            },
            mark(p, r, q) {
                q.poly([[-1, -.5], [0, -.36], [1, -.5], [1, .66], [0, .82], [-1, .66]], RED);
                for (const s of [-1, 1]) { q.poly([[0, -.44], [s * .45, -.72], [s * .9, -.62], [s * .9, .5], [s * .45, .42], [0, .66]], CREAM); if (r > 8) for (let i = 0; i < 4; i++) q.line(s * .18, -.34 + i * .22, s * .76, -.44 + i * .22, '#a8846c'); }
                q.line(0, -.42, 0, .66, '#8a5a50'); q.poly([[.1, .6], [.26, .56], [.26, 1], [.18, .9], [.1, 1]], '#e0465a');
            }
        },
        /* A hedge that looks back. */
        w4: {
            shape: 'petals',
            *wall(p) {
                const LEAF = ['#0c2a20', '#14402a', '#1f6a34', '#3c9a40', '#8ad060'], spots = Array.from({length: 46}, (_, i) => [chance(i, 1) * SIZE, chance(i, 2) * SIZE]);
                yield* p.slow((x, y) => { const [at, edge, d] = cells(spots, x, y), [cx, cy] = spots[at], a = chance(at, 5) * TAU, rib = abs((x - cx) * sin(a) - (y - cy) * cos(a)); return edge < 1.4 ? LEAF[0] : rib < .7 ? LEAF[3] : d < 4 ? LEAF[2] : LEAF[1 + (at & 1)]; });
                for (const [x, y, r, ink] of [[30, 26, 13, ['#6a1458', '#c83aa0', '#ff8fd8']], [96, 48, 17, ['#7a2a10', '#e07a30', '#ffc868']], [44, 90, 15, ['#3a1c7a', '#7a50d8', '#b8a0ff']], [104, 108, 10, ['#6a1458', '#c83aa0', '#ff8fd8']]]) {
                    around(8, (c, s) => p.disc(x + c * r, y + s * r, r * .5, ink)); p.eye(x, y, r * .8, ['#1c6a8a', '#58d0d8']); yield;
                }
            },
            mark(p, r, q) { around(8, (c, s) => q.disc(c * .66, s * .66, .36, ['#8a1f7a', '#e060b8', '#ffb0e0'])); q.eye(0, 0, .56, ['#2f7a2a', '#a0e060']); }
        },
        /* Flights of steps that lead into each other, and windows between them. */
        w5: {
            shape: 'arch',
            *wall(p) {
                yield* p.slow((x, y) => {
                    const up = y < 64, s = up ? x : 127 - x, t = (y + (s >> 3) * 8 + (up ? 0 : 24)) & 63, joint = (y & 15) === 0 || ((x + (y >> 4) * 13) % 26) === 0;
                    return t < 2 ? '#a8b8f0' : t < 8 ? (s & 7) < 1 ? '#7c88cc' : '#4a55a8' : t < 11 ? '#2a3078' : t < 24 ? joint ? '#1c2060' : '#30389a' : t < 34 ? (s & 7) < 2 ? '#30389a' : '#0c0c2a' : joint ? '#141646' : '#20256a';
                });
                for (const [x, y] of [[26, 46], [78, 14], [100, 82], [46, 112]]) {
                    p.disc(x, y, 9, '#8a94d0'); p.box(x - 9, y, 19, 17, '#8a94d0'); yield;
                    for (let j = -7; j < 15; j++) for (let i = -7; i <= 7; i++) if (j >= 0 || hypot(i, j) < 7.4) p.dot(x + i, y + j, (i + 7) % 5 === 4 || (j + 8) % 6 === 0 ? '#14143a' : pick(GLASS, floor((i + 7) / 5) + x, floor((j + 8) / 6) + y));
                }
            },
            mark(p, r, q) {
                q.disc(0, 0, 1, STONE); q.disc(0, 0, .84, '#14143a'); around(8, (c, s, i) => q.disc(c * .58, s * .58, .19, [GLASS[i % 6], GLASS[i % 6], '#fff0c0'])); around(8, (c, s) => q.line(c * .3, s * .3, c * .84, s * .84, '#5a62a0'), .5);
                q.disc(0, 0, .3, STONE); q.poly([[0, -.26], [.13, .04], [0, .18], [-.13, .04]], ['#f08a3a', '#ffd060', '#fff6d0']);
            }
        },
        /* Cloth that somebody has closed in a hurry, and what looks out between the stitches. */
        w6: {
            shape: 'slit',
            *wall(p) {
                yield* p.slow((x, y) => { const f = sin(x / 9 + 2 * sin(y / 64 * PI)) + .6 * sin(x / 4.2 + y / 32 * PI); return ['#1c0c44', '#2c1464', '#401e86', '#5a2ca8', '#7a48c8'][max(0, min(4, floor(f * 1.5 + 2.4)))]; });
                for (const [x0, lean] of [[34, 1], [96, -1]]) { for (let y = 0; y < SIZE; y++) { const x = x0 + 7 * sin(y / SIZE * TAU) * lean, w = 5 + 4 * sin(y / 64 * TAU); p.box(x - w, y, w * 2, 1, '#0a0418'); p.dot(x - w - 1, y, '#a878e8'); p.dot(x + w, y, '#a878e8'); } yield; for (let y = 6; y < SIZE; y += 13) { const x = x0 + 7 * sin(y / SIZE * TAU) * lean; p.line(x - 12, y - 3, x + 11, y + 3, '#5a340c', 3); p.line(x - 12, y - 3, x + 11, y + 2, '#ffcc50', 2); } }
                p.eye(35, 36, 6, ['#1c8a6a', '#8fffe0']); p.eye(95, 98, 7, ['#1c8a6a', '#8fffe0']); for (const [x, y, r] of [[66, 20, 8], [64, 86, 7]]) { p.disc(x, y, r, ['#6a3c10', '#d89838', '#ffe090']); p.disc(x, y, r - 3, '#a86c20'); for (const [i, j] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) p.box(x + i - 1, y + j - 1, 2, 2, '#2a1408'); }
            },
            mark(p, r, q) { q.poly([[-1, 0], [-.6, -.42], [0, -.6], [.6, -.42], [1, 0], [.6, .42], [0, .6], [-.6, .42]], ['#3a1c78', '#6a3ab8', '#a878e8']); q.poly([[-.8, 0], [-.4, -.24], [0, -.32], [.4, -.24], [.8, 0], [.4, .24], [0, .32], [-.4, .24]], '#0a0418'); q.eye(0, 0, .3, ['#1c8a6a', '#8fffe0']); for (const x of [-.6, -.3, 0, .3, .6]) q.line(x - .06, -.62 + abs(x) * .3, x + .06, .62 - abs(x) * .3, '#ffcc50', .07); }
        },
        /* The wall behind the wall: cables, stars that are painted on, and eyes in the paint. */
        w7: {
            shape: 'five',
            *wall(p) {
                yield* p.slow((x, y) => { const seam = (x & 31) === 0 || (y + (x >> 5 & 1) * 21) % 64 === 0, v = noiseOf(7, x, y); return seam ? '#0a0620' : v > 150 ? '#2a2070' : v > 110 ? '#20185a' : '#181248'; });
                const star = (x, y, r, ink) => p.poly(Array.from({length: 10}, (_, i) => { const a = i / 10 * TAU - PI / 2, d = i & 1 ? r * .45 : r; return [x + cos(a) * d, y + sin(a) * d]; }), ink);
                for (const [x, y, r] of [[34, 30, 17], [94, 66, 20], [38, 100, 13], [100, 14, 9]]) { star(x, y, r, ['#8a5a1c', '#e0a848', '#ffe8a0']); p.eye(x, y + 1, r * .4, ['#3a2f9a', '#a8b0ff']); yield; }
                for (let y = 0; y < SIZE; y++) { p.box(62 + 5 * sin(y / 64 * TAU), y, 3, 1, '#8a2a5a'); p.dot(62 + 5 * sin(y / 64 * TAU), y, '#e070a8'); p.box(12 + 4 * sin(y / 128 * TAU + 1), y, 2, 1, '#4a5ab8'); }
                for (let i = 0; i < 18; i++) p.dot(chance(i, 21) * 128, chance(i, 22) * 128, '#c4ccff');
            },
            mark(p, r, q) { q.poly(Array.from({length: 10}, (_, i) => { const a = i / 10 * TAU - PI / 2, d = i & 1 ? .5 : 1; return [cos(a) * d, sin(a) * d]; }), GOLD); q.eye(0, .04, .4, ['#3a2f9a', '#a8b0ff']); }
        },
        /* Wallpaper, a skirting board, and chairs where there was no room for any. */
        w8: {
            shape: 'square',
            *wall(p) {
                yield* p.slow((x, y) => { const u = x & 15, v = y & 15, stripe = (x >> 4) & 1, bloom = hypot(u - 8, v - 8); return u < 1 ? '#103028' : stripe ? bloom < 2 ? '#c8a050' : bloom < 4 && ((u ^ v) & 1) ? '#58a080' : '#24584a' : '#1c4a3c'; });
                for (const y of [54, 118]) { p.box(0, y, SIZE, 9, ['#4a2a10', '#8a5424', '#c88a48']); p.box(0, y, SIZE, 1, '#e0a860'); }
                yield; for (const [x, y] of [[32, 26], [92, 88]]) { p.box(x - 17, y - 14, 35, 28, '#a8702c'); p.box(x - 15, y - 12, 31, 24, '#0c1c28'); p.box(x - 15, y + 5, 31, 7, '#285848'); p.disc(x + 7, y - 4, 4, ['#a87830', '#ffd080', '#fff0c0']); }
                chair(p, 94, 40, 12); chair(p, 34, 104, 12);
            },
            mark(p, r, q) { chair(q, 0, 0, 1); }
        },
        /* Two rows of molars, all the way round, set in mint paste. Somebody brushed for once, and it is closing. */
        w9: {
            shape: 'molars',
            *wall(p) {
                yield* p.slow((x, y) => { const f = x + y + 4 * sin(y / 64 * TAU) & 31, v = noiseOf(5, x, y) >> 5; return f < 3 ? '#0c4a4c' : f < 13 ? v & 1 ? '#1c7470' : '#1a6c6a' : f < 16 ? '#48a89c' : f < 20 ? '#c4c0a8' : f < 23 ? '#48a89c' : v & 1 ? '#145c5e' : '#125456'; });
                /* A crown seen from above is a square with four bumps and a cross between them. */
                for (const y0 of [6, 70]) { for (let n = 0; n < 4; n++) { const x = n * 32 + 3, y = y0 + (n & 1) * 2; p.box(x - 1, y - 1, 27, 28, '#0a2c34'); p.box(x, y, 25, 26, '#b4a888'); p.box(x, y, 24, 24, '#dccfac'); p.box(x + 1, y, 22, 1, '#f4ecd0'); p.box(x, y + 1, 1, 22, '#f4ecd0');
                    for (const [i, j] of [[3, 3], [14, 3], [3, 14], [14, 14]]) { p.box(x + i, y + j, 8, 7, '#ece2c4'); p.box(x + i, y + j, 7, 1, '#fbf6e4'); p.box(x + i + 1, y + j + 7, 7, 1, '#a89a78'); } p.box(x + 11, y + 3, 2, 19, '#8c7c60'); p.box(x + 3, y + 11, 19, 2, '#8c7c60'); if ((n + y0) % 3 === 0) p.box(x + 9, y + 9, 6, 6, ['#8c5a1c', '#e0a848', '#ffe8a0']); } yield; }
            },
            mark(p, r, q) { tooth(q, 0, 0, 1); q.eye(0, -.22, .32, ['#1c6a6a', '#8ff0ff']); }
        },

        /* Bars, straw, a palm that is painted on, and something asleep behind them. */
        k3a: {
            shape: 'square',
            *wall(p) {
                yield* p.slow((x, y) => { const v = noiseOf(9, x, y); return y % 64 < 40 ? v > 140 ? '#123c30' : '#0e2e28' : (x * 3 + y * 5 + (v >> 4)) % 11 < 3 ? '#c89838' : '#7a5418'; });
                for (const [x, y] of [[36, 18], [98, 82]]) { p.box(x - 1, y - 6, 3, 26, WOOD); around(6, (c, s) => p.line(x, y - 6, x + c * 13, y - 8 + s * 7 + abs(c) * 3, '#38a060', 2)); yield; }
                p.eye(94, 20, 5, ['#9a6a1c', '#ffd98a'], .3); p.eye(106, 20, 5, ['#9a6a1c', '#ffd98a'], .3); p.eye(30, 86, 6, ['#1f8a62', '#b8ffe0'], .5); p.eye(45, 86, 6, ['#1f8a62', '#b8ffe0'], .5); yield;
                for (const y of [38, 102]) p.box(0, y, SIZE, 5, ['#183830', '#4a8070', '#a8d8c0']); for (let x = 3; x < SIZE; x += 14) for (let y = 0; y < SIZE; y++) if (y % 64 < 40) { p.dot(x, y, '#a8d8c0'); p.dot(x + 1, y, '#4a8070'); p.dot(x + 2, y, '#4a8070'); p.dot(x + 3, y, '#183830'); }
            },
            mark(p, r, q) { q.box(-.8, -.8, 1.6, 1.6, '#0c2420'); q.eye(-.3, .1, .22, ['#9a6a1c', '#ffd98a'], .3); q.eye(.3, .1, .22, ['#9a6a1c', '#ffd98a'], .3); bars(q, 0, 0, 1, 6, ['#386858', '#78b8a0', '#d0ffe8']); }
        },
        /* Tiles, a lane, a ladder, and the light that comes from too far up. */
        k1a: {
            shape: 'square',
            *wall(p) {
                yield* p.slow((x, y) => { const tile = x % 8 === 0 || y % 8 === 0, v = noiseOf(11, x, y), net = abs(v - 128) < 5, lane = x > 58 && x < 66; return tile ? '#0a3448' : lane ? '#0c2038' : net ? '#60d8e0' : chance(x >> 3, y >> 3) < .1 ? '#0e4c68' : '#14688a'; });
                for (let y = 0; y < SIZE; y++) for (const x of [22, 42]) p.box(x, y, 2, 1, '#c8d8e0'); for (let y = 4; y < SIZE; y += 16) p.box(22, y, 22, 3, ['#587890', '#a8c0d0', '#f0ffff']);
                yield; for (let y = 0; y < SIZE; y += 8) p.disc(104, y + 3, 3, y % 32 < 16 ? ['#8a2a20', '#e85a48', '#ffb0a0'] : ['#a8a8b0', '#f0f0f0', '#ffffff']); for (const [x, y, r] of [[84, 30, 7], [78, 92, 9], [120, 60, 5]]) { p.ring(x, y, r, 2, '#a8fbff'); p.dot(x - r / 2, y - r / 2, '#ffffff'); }
            },
            mark(p, r, q) { goggles(q, 0, 0, 1, ['#14607c', '#38b0d0', '#c8ffff']); }
        },
        /* A stove that has been on since yesterday, pans, and what became of breakfast. */
        k2a: {
            shape: 'round',
            *wall(p) {
                yield* p.slow((x, y) => { const c = (x >> 4) + (y >> 4) & 1, v = noiseOf(13, x, y); return (x & 15) === 0 || (y & 15) === 0 ? '#3a1810' : v > 176 ? '#e08028' : c ? '#a84a24' : '#c8c0a8'; });
                for (const [x, y] of [[34, 32], [98, 78]]) { p.box(x - 3, y + 14, 6, 26, WOOD); p.disc(x, y, 21, ['#141820', '#2c343c', '#58686c']); p.disc(x, y, 17, ['#1c242c', '#1c242c', '#38444c']); yield; }
                egg(p, 32, 31, 12); egg(p, 100, 76, 13); for (const [x, y] of [[92, 22], [28, 100], [66, 118]]) { p.disc(x, y, 8, ['#1c4a50', '#2c8088', '#98e8e8']); p.disc(x, y, 5, '#c84828'); p.disc(x - 1, y - 1, 2, '#ffd060'); }
            },
            mark(p, r, q) { egg(q, 0, 0, 1); q.box(-.12, -.2, .1, .14, '#5a2a10'); q.box(.12, -.2, .1, .14, '#5a2a10'); }
        },
        /* Running paint, a brush that has walked off, and hands. */
        k3b: {
            shape: 'waves',
            *wall(p) {
                const RUN = [['#3a5ab0', '#7aa0f0'], ['#b84838', '#ff9078'], ['#c89020', '#ffe070'], ['#2c8a70', '#80e8c0'], ['#8a3c94', '#e090e8']];
                yield* p.slow((x, y) => { const i = floor(x / 13), n = floor(chance(i, 31) * 5), end = 30 + chance(i, 32) * 90, from = chance(i, 33) * 128, at = (y - from + 256) % 128, u = x % 13, w = at < end - 5 ? 5 : 6; return at < end && abs(u - 6) < w && !(at > end - 3 && abs(u - 6) > 3) ? u < 4 ? RUN[n][1] : RUN[n][0] : (x + y * 3) % 7 < 1 ? '#34406c' : '#262c4c'; });
                for (const [x, y, i] of [[26, 30, 2], [92, 66, 1], [44, 106, 4]]) { around(9, (c, s, k) => p.disc(x + c * (11 + 4 * chance(k, i)), y + s * (11 + 4 * chance(k, i)), 3, RUN[i][k & 1])); p.disc(x, y, 11, [RUN[i][0], RUN[i][0], RUN[i][1]]); p.eye(x, y, 5, ['#34507c', '#d8f4ff']); yield; }
            },
            mark(p, r, q) { q.poly([[-.42, -.5], [.42, -.5], [.6, .9], [-.6, .9]], ['#6a7090', '#c0c8e0', '#ffffff']); q.box(-.6, .84, 1.2, .16, ['#4a5070', '#9098b8', '#e0e8ff']); q.box(-.36, -.1, .84, .5, ['#1c4aa8', '#3a78e8', '#a0c8ff']); q.box(-.24, -.72, .48, .24, ['#4a5070', '#9098b8', '#e0e8ff']); q.disc(0, -.84, .2, ['#1c4aa8', '#3a78e8', '#a0c8ff']); }
        },
        /* Knitted, by somebody who dropped a stitch. */
        k1b: {
            shape: 'waves',
            *wall(p) {
                const ROW = [['#28306c', '#4a58b0'], ['#8c2438', '#d85a68'], ['#28306c', '#4a58b0'], ['#c8a868', '#ffe9b8'], ['#28306c', '#4a58b0'], ['#2c7868', '#9fe8d8'], ['#28306c', '#4a58b0'], ['#8c2438', '#d85a68']];
                yield* p.slow((x, y) => { const s = (x & 7) - 3.5, v = y + abs(s) * 1.1 & 127, row = ROW[v >> 4], t = v & 7; return t < 1.5 || abs(s) < .6 ? '#0c0c2c' : t < 4 ? row[1] : row[0]; });
                for (const [x, y, r, ink] of [[30, 28, 15, ['#8c2438', '#e06070', '#ffb0b0']], [98, 72, 18, ['#2c7868', '#58c0a8', '#c8fff0']]]) { ball(p, x, y, r, ink); yield; for (let i = 0; i < 70; i++) p.box(x + r - 2 + i * .4 * (x > 60 ? -1 : 1) - (x > 60 ? r : 0), y + r - 2 + 6 * sin(i / 9) + i * .15, 2, 2, ink[1]); }
                p.disc(46, 100, 8, ['#a88848', '#ffe9b8', '#ffffff']); for (const [i, j] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) p.box(46 + i, 100 + j, 2, 2, '#4a3418');
            },
            mark(p, r, q) { ball(q, 0, 0, .86, ['#8c2438', '#e06070', '#ffb0b0']); q.line(.5, .6, .95, .9, '#e06070', .1); q.line(-.9, -.95, .5, .5, '#e8d8b8', .1); q.line(.9, -.95, -.5, .5, '#e8d8b8', .1); q.disc(-.9, -.92, .13, '#ffe9b8'); q.disc(.9, -.92, .13, '#ffe9b8'); }
        },
        /* Bunting, presents, and candles that will not go out. */
        w10: {
            shape: 'eight',
            *wall(p) {
                yield* p.slow((x, y) => { const v = (x + y) % 32; return v < 3 ? '#c8a040' : v < 16 ? '#8a3a5c' : v < 19 ? '#c8a040' : '#5c2450'; });
                for (const y0 of [2, 66]) { for (let x = 0; x < SIZE; x++) p.dot(x, y0 + 5 * sin(x % 32 / 32 * PI), '#fff0d0'); for (let i = 0; i < 9; i++) { const x = i * 15 + 1, y = y0 + 1 + 5 * sin((x + 6) % 32 / 32 * PI); p.poly([[x, y], [x + 12, y], [x + 6, y + 13]], [['#1c6a62', '#30b0a0', '#9ffff0'], ['#c89020', '#ffd257', '#fff8c0'], ['#3a50b8', '#7898ff', '#d0e0ff']][i % 3]); } yield; }
                present(p, 32, 42, 14, ['#1c6a62', '#30a090', '#9ffff0'], ['#c84060', '#ff8098', '#ffd0d8']); present(p, 98, 106, 15, ['#3a40a8', '#6878e8', '#c0d0ff'], ['#c89020', '#ffd257', '#fff8c0']);
                for (const [x, y] of [[92, 40], [40, 106], [24, 106], [56, 106]]) { p.box(x - 2, y - 6, 5, 17, (u, v) => floor((u + v * 3 + 9) * 1.5) & 1 ? '#ff90a8' : '#fff0e8'); p.disc(x, y - 10, 2.5, ['#ff9030', '#ffd060', '#fff8d0'], 4); }
            },
            mark(p, r, q) { present(q, 0, .04, 1, ['#1c6a62', '#30a090', '#9ffff0'], ['#c84060', '#ff8098', '#ffd0d8']); }
        },
        /* A fair with two halves that do not speak to each other. */
        k2c: {
            shape: 'gear',
            *wall(p) {
                yield* p.slow((x, y) => { const left = x + 5 * sin(y / 64 * TAU) < 64, d = (x + (y >> 4 & 1) * 8) % 16 - 8, e = y % 16 - 8, spot = abs(d) + abs(e) < 6; return abs(x + 5 * sin(y / 64 * TAU) - 64) < 1.5 ? '#ffe8d0' : left ? spot ? '#ffb4a0' : '#9c3454' : spot ? '#94d4ff' : '#3464a8'; });
                for (const [x, y, ink] of [[30, 30, ['#2860a8', '#58a8f0', '#d0f0ff']], [98, 60, ['#a82c48', '#f06878', '#ffd0c8']], [34, 94, ['#2860a8', '#58a8f0', '#d0f0ff']], [98, 118, ['#a82c48', '#f06878', '#ffd0c8']]]) { p.disc(x, y, 18, '#241028'); balloon(p, x, y, 15, ink); yield; }
            },
            mark(p, r, q) { balloon(q, 0, .02, 1.02, ['#a82c48', '#f06878', '#ffd0c8']); }
        },
        /* Umbrellas from above, wet asphalt, and the lights of somewhere else. */
        k4b: {
            shape: 'arch',
            *wall(p) {
                yield* p.slow((x, y) => { const v = noiseOf(17, x, y), rain = (x * 5 + y * 2) % 37 === 0; return rain ? '#a0e4ff' : v > 170 ? '#5878c0' : v > 130 ? '#2c4888' : '#1c3064'; });
                for (let y = 0; y < SIZE; y += 32) p.box(60, y, 7, 19, ['#c8862c', '#ffc858', '#fff0b0']);
                for (const [x, y, r, inks] of [[28, 26, 19, ['#14183c', '#c83c58', '#ff8898']], [100, 50, 18, ['#14183c', '#d89020', '#ffe070']], [30, 88, 17, ['#14183c', '#2c8878', '#80e8c8']], [100, 112, 16, ['#14183c', '#7848b8', '#c898ff']]]) { p.disc(x, y, r, (u, v) => { const a = (atan2(v, u) / TAU + 1) * 8, d = hypot(u, v); return d > .92 - .12 * abs((a % 1) - .5) ? '' : d > .84 || a % 1 < .06 ? inks[0] : d < .1 ? '#ffffff' : inks[1 + (floor(a) & 1)]; }); yield; }
            },
            mark(p, r, q) { umbrella(q, 0, 0, 1, ['#14183c', '#c83c58', '#ff8898']); }
        },
        /* Squared paper, what was plotted on it, and signs, one of which is awake. */
        k3d: {
            shape: 'square',
            *wall(p) {
                yield* p.slow((x, y) => x % 32 < 1 || y % 32 < 1 ? '#4a78b0' : x % 8 < 1 || y % 8 < 1 ? '#244a80' : '#142a5c');
                for (const [mid, wide, ink] of [[34, 22, '#f088b0'], [92, 26, '#7ce0c8']]) { for (let y = 0; y < SIZE; y++) { const x = round(mid + wide * sin(y / SIZE * TAU * (mid > 50 ? 1 : 2))); p.box(x, y, 3, 1, ink); } yield; }
                theta(p, 30, 32, 20); yield; theta(p, 98, 96, 23); yield;
                for (const [x, y, ink] of [[96, 26, ['#5848b0', '#a088f0', '#e0d0ff']], [32, 98, ['#207c80', '#58d0b0', '#d0fff0']]]) if (x > 60) { p.box(x - 17, y - 14, 34, 7, ink); p.box(x - 11, y - 8, 6, 24, ink); p.box(x + 5, y - 8, 6, 24, ink); } else { p.poly([[x - 18, y - 14], [x + 18, y - 14], [x, y + 17]], ink); p.poly([[x - 7, y - 8], [x + 7, y - 8], [x, y + 4]], '#142a5c'); }
            },
            mark(p, r, q) { theta(q, 0, 0, 1); }
        },
        /* Rain that was folded, and boats that will last one trip. */
        k1c: {
            shape: 'six',
            *wall(p) {
                yield* p.slow((x, y) => { const u = (x + y) % 32, v = (x - y + 128) % 32, crease = u < 1 || v < 1, n = floor((x + y) / 32) + floor((x - y + 128) / 32); return crease ? '#0c2038' : ['#1c4470', '#285a8c', '#143458'][n % 3]; });
                for (let i = 0; i < 26; i++) { const x = chance(i, 41) * 124, y = chance(i, 42) * 128; p.poly([[x, y], [x + 3, y + 7], [x, y + 9], [x - 3, y + 7]], ['#4888b0', '#a8e0ff', '#ffffff']); }
                yield; boat(p, 32, 28, 17, ['#a87c40', '#ffe0a0', '#fffae0']); yield; boat(p, 96, 74, 19, ['#a84c48', '#f08c78', '#ffd8c8']); yield; boat(p, 38, 108, 13, ['#3c7c78', '#80d0c0', '#e0fff8']);
                for (const [x, y] of [[90, 18], [80, 118]]) { p.disc(x - 8, y, 8, PAPER); p.disc(x + 8, y, 8, PAPER); p.disc(x, y - 4, 10, PAPER); }
            },
            mark(p, r, q) { boat(q, 0, .04, 1, ['#a87c40', '#ffe0a0', '#fffae0']); }
        },
        /* Cut paper by night: the signs, on threads, with their pins. */
        k2b: {
            shape: 'round',
            *wall(p) {
                yield* p.slow((x, y) => { const d = hypot(x - 64, min(abs(y - 64), 128)) % 22; return d < 1.2 ? '#c49a4c' : chance(x, y) < .006 ? '#fff2c4' : y & 64 ? '#202c74' : '#2c3c94'; });
                ram(p, 32, 32, 18, ['#8a6428', '#e0b058'], ['#8898b8', '#f0ead8', '#ffffff']); yield;
                for (const [x, y, r] of [[98, 24, 13], [30, 98, 10]]) { p.disc(x, y, r, ['#a87c38', '#f0c870', '#fff2c4']); p.disc(x + r * .45, y - r * .2, r * .8, '#2c3c94'); }
                for (const [x, y] of [[98, 84], [66, 118]]) { p.disc(x, y, 9, ['#2c7898', '#60b8e0', '#d0f4ff'], 6); p.poly([[x + 7, y], [x + 15, y - 6], [x + 15, y + 6]], ['#2c7898', '#60b8e0', '#d0f4ff']); p.dot(x - 4, y - 2, '#0a0c1c'); yield; }
                const POINTS = [[12, 62], [30, 72], [52, 66], [74, 48], [94, 56], [118, 44]]; for (let i = 1; i < 6; i++) p.line(...POINTS[i - 1], ...POINTS[i], '#8fe4ff'); for (const [x, y] of POINTS) p.disc(x, y, 2, '#fff2c4');
            },
            mark(p, r, q) { ram(q, 0, .08, 1, ['#8a6428', '#e0b058'], ['#8898b8', '#f0ead8', '#ffffff']); }
        },
        /* Everything there ever was, pressed flat, with the rings it came in on. */
        k3e: {
            shape: 'gear',
            *wall(p) {
                const at = Array.from({length: 26}, (_, i) => [chance(i, 61) * 128, chance(i, 62) * 128, floor(chance(i, 63) * 4)]), wrap = d => { d = abs(d); return min(d, 128 - d); };
                yield* p.slow((x, y) => { let a = 1e9, b = 1e9, tone = 0; for (const [px, py, t] of at) { const d = hypot(wrap(px - x), wrap(py - y)); if (d < a) { b = a; a = d; tone = t; } else if (d < b) b = d; } return b - a < 1.6 ? '#120824' : b - a < 3 ? '#7458b0' : ['#30205c', '#3c2a70', '#284a5c', '#443050'][tone]; });
                hole(p, 32, 34, 21, ['#5c38a0', '#a078e0', '#a7f2d4'], '#5c489c'); yield; hole(p, 96, 98, 17, ['#2c6c78', '#58b8a4', '#d6c2ff'], '#2c6c78'); yield;
                p.disc(97, 32, 16, ['#6c5494', '#b8a4dc', '#f0e8ff']); for (const [x, y, r] of [[91, 28, 4], [102, 38, 5], [103, 25, 2]]) p.disc(x, y, r, '#8c78b4'); yield;
                const star = (x, y, r) => { const list = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, d = i & 1 ? r * .5 : r; list.push([x + cos(a) * d, y + sin(a) * d]); } p.poly(list, ['#b08870', '#f4e0b0', '#fffbe8']); }; star(34, 98, 17); star(66, 66, 9); star(64, 8, 7);
            },
            mark(p, r, q) { hole(q, 0, 0, 1, ['#5c38a0', '#a078e0', '#a7f2d4'], '#5c489c'); }
        },
        /* Hedges cut into guests, and cups. */
        k4c: {
            shape: 'arch',
            *wall(p) {
                yield* p.slow((x, y) => { const trellis = (x + y) % 21 < 2 || (x - y + 128) % 21 < 2; return trellis ? '#c890d8' : noiseOf(19, x, y) > 128 ? '#5c346c' : '#4a285a'; });
                for (const [x, y, r] of [[30, 30, 24], [98, 92, 25]]) { bush(p, x, y, r); p.box(x - 5, y - r * .28, 3, 3, '#103020'); p.box(x + 3, y - r * .28, 3, 3, '#103020'); yield; }
                for (const [x, y] of [[94, 26], [34, 96]]) { p.disc(x, y + 13, 17, ['#a87890', '#f0c8d0', '#ffffff'], 4); p.box(x - 11, y - 8, 22, 12, ['#4a9080', '#88d8c0', '#e0fff4']); p.disc(x, y + 4, 11, ['#4a9080', '#88d8c0', '#e0fff4'], 7); p.ring(x + 13, y - 1, 6, 2, '#88d8c0'); p.disc(x, y - 8, 11, '#8a4a2c', 3); yield; }
                for (let i = 0; i < 9; i++) p.disc(chance(i, 51) * 122, chance(i, 52) * 128, 3, ['#c04878', '#ff90b0', '#ffe0e8']);
            },
            mark(p, r, q) { bush(q, 0, 0, 1); }
        },
        /* The living room, on its side, and whoever still finds a place to lie. */
        k3c: {
            shape: 'square',
            *wall(p) {
                yield* p.slow((x, y) => { const b = y % 32; return x < 14 ? b < 1 || (x + (y >> 5) * 7) % 14 === 0 ? '#3c1c28' : (x + b * 3) % 13 < 1 ? '#a86458' : '#7c4048' : x < 18 ? '#c89058' : (y + (x >> 4 & 1) * 8) % 16 < 2 && x % 16 > 5 && x % 16 < 11 ? '#a088d8' : x % 16 < 1 ? '#6048a0' : '#4c3a78'; });
                p.box(56, 6, 32, 42, '#d8a058'); p.box(59, 9, 26, 36, '#284878'); p.box(71, 9, 2, 36, '#d8a058'); p.box(59, 26, 26, 2, '#d8a058'); p.disc(78, 18, 4, '#fff0b0'); yield;
                cat(p, 100, 78, 17, ['#1c1430', '#403060', '#7860a8'], ['#a87820', '#ffe080']); yield; cat(p, 42, 112, 12, ['#8a4420', '#e08848', '#ffd098'], ['#308878', '#a0ffe0']); yield;
                p.box(22, 66, 24, 3, WOOD); p.box(22, 69, 3, 20, WOOD); p.box(43, 69, 3, 20, WOOD); p.poly([[27, 66], [41, 66], [37, 54], [31, 54]], ['#a87830', '#ffd880', '#fff4c8']);
            },
            mark(p, r, q) { cat(q, 0, 0, 1, ['#302448', '#584888', '#a090d8'], ['#a87820', '#ffe080']); }
        },
        /* Pillars nobody has built, moss, and a low light. */
        k4a: {
            shape: 'arch',
            *wall(p) {
                yield* p.slow((x, y) => { const u = x % 43, rib = u < 13, v = noiseOf(23, x, y); return rib ? u < 3 ? '#58a058' : v > 150 ? '#3c8040' : u > 10 ? '#143c20' : '#2f6a3a' : v > 165 ? '#4c9048' : v > 120 ? '#1c4c2c' : '#103420'; });
                for (const [x, y] of [[28, 24], [71, 74], [114, 18]]) { p.disc(x, y, 10, ['#6a4418', '#c08838', '#fff2a8'], 18); p.disc(x, y + 1, 7, (u, v) => floor((u + 1) * 2.2) + floor((v + 1) * 3) & 1 ? '#f0c050' : '#58a8a8', 14); yield; }
                for (const [x, y, r] of [[28, 84, 13], [112, 104, 11]]) { p.disc(x - 2, y + r, r * 1.3, ['#6a7838', '#b0c060', '#f0ffb0'], 4); spiral(p, x, y, r, ['#6a4018', '#b87838', '#ffd890']); yield; }
                for (let i = 0; i < 12; i++) p.disc(chance(i, 61) * 124, chance(i, 62) * 128, 2, '#fff2a8');
            },
            mark(p, r, q) { q.poly([[-1, .9], [-.7, .62], [.5, .62], [.72, .1], [.98, .1], [1, .5], [.74, .9]], ['#6a7838', '#b0c060', '#f0ffb0']); q.line(.8, .14, .7, -.24, '#b0c060', .07); q.line(.92, .14, 1, -.24, '#b0c060', .07); spiral(q, -.14, -.02, .74, ['#6a4018', '#b87838', '#ffd890']); }
        },
        /* Under the stairs: boards, coats, boots, and one lamp. */
        k4d: {
            shape: 'arch',
            *wall(p) {
                yield* p.slow((x, y) => { const u = x % 21, v = y % 64, grain = (x * 3 + (noiseOf(29, x, y) >> 2)) % 9 < 1; return u < 1 ? '#1c1008' : v < 2 ? '#1c1008' : grain ? '#50361c' : (x / 21 | 0) & 1 ? '#6a4a24' : '#5a3e20'; });
                for (const [x, y, ink] of [[30, 12, ['#1c2448', '#38488c', '#7890d8']], [96, 74, ['#5a1c24', '#a03c40', '#f08878']]]) { p.box(x - 2, y - 6, 5, 4, GOLD); p.poly([[x - 5, y - 3], [x + 6, y - 3], [x + 15, y + 32], [x - 14, y + 32]], ink); p.line(x, y, x, y + 31, ink[0]); for (let j = 8; j < 30; j += 7) p.dot(x + 2, y + j, '#ffe9a8'); yield; }
                boot(p, 34, 92, 15, ['#4a2814', '#985c30', '#e0a868']); yield; boot(p, 92, 34, 14, ['#1c3c34', '#3c7c68', '#90d8b8']); yield;
                p.line(62, 0, 62, 48, '#1c1008'); p.disc(62, 55, 6, ['#ffc860', '#fff0b0', '#ffffff']); p.box(59, 46, 7, 4, GOLD);
            },
            mark(p, r, q) { boot(q, -.12, .04, 1, ['#5a3218', '#a86838', '#f0b878']); }
        },
        /* Strips of film, and trays in which somebody is coming up. */
        w11: {
            shape: 'slit',
            *wall(p) {
                yield* p.slow((x, y) => { const strip = x > 22 && x < 66, hole = strip && (x < 29 || x > 59) && y % 8 < 4 && x !== 23 && x !== 65 && x !== 28 && x !== 60; return hole ? '#b8ecff' : strip ? '#0c141c' : (y + (x >> 3)) % 32 < 1 ? '#486878' : noiseOf(37, x, y) > 140 ? '#2c4c64' : '#243c50'; });
                for (let i = 0; i < 4; i++) { const y = i * 32 + 3; p.box(31, y, 27, 26, ['#80602c', '#c8a058', '#ffe08a']); p.disc(44, y + 17, 8, '#382818', 9); p.disc(44, y + 8, 5, '#382818'); p.dot(42, y + 8, '#ffe08a'); p.dot(46, y + 8, '#ffe08a'); if (i & 1) p.disc(51, y + 8, 3, '#382818'); yield; }
                camera(p, 98, 30, 19, ['#142838', '#3878a0', '#c0f0ff']); yield; p.box(80, 80, 38, 30, ['#486878', '#90b8c8', '#f0ffff']); p.box(83, 83, 32, 24, '#142838'); p.disc(99, 100, 9, '#58889c', 7); p.disc(99, 91, 5, '#58889c');
            },
            mark(p, r, q) { camera(q, 0, 0, 1, ['#142838', '#3878a0', '#c0f0ff']); }
        },
        /* Everything twice, and a crack between the two. */
        w12: {
            shape: 'six',
            *wall(p) {
                const spots = Array.from({length: 24}, (_, i) => [(i % 4 + .1 + chance(i, 71) * .8) * 32, (floor(i / 4) + .1 + chance(i, 72) * .8) * 21.3]);
                yield* p.slow((x, y) => { const [at, edge] = cells(spots, x, y), [cx, cy] = spots[at], pink = at % 2, t = x - cx + (y - cy) * .6; return edge < 1.3 ? '#e0fff4' : edge < 2.4 ? '#0a1828' : t < -9 ? pink ? '#e080d0' : '#60d8b0' : (x + y * 2 + at * 5) % 23 < 2 ? pink ? '#ffb8e0' : '#a8ffe0' : t < 5 ? pink ? '#9c3888' : '#2c8c74' : pink ? '#5c1c50' : '#145044'; });
                for (const [x, y, ink] of [[34, 40, ['#7a2468', '#ffb8e0']], [94, 40, ['#1c6a58', '#a8ffe0']], [34, 106, ['#1c6a58', '#a8ffe0']], [94, 106, ['#7a2468', '#ffb8e0']]]) p.eye(x, y, 9, ink);
            },
            mark(p, r, q) { shard(q, 0, 0, 1, ['#1c6a58', '#48c0a0', '#d0fff0']); }
        },
        /* A wall of old sets, each with an evening of its own, and somebody has tidied the cables. */
        w13: {
            shape: 'square', dark: '#140a20', edge: '#ffc878',
            *wall(p) {
                const PAPER_ = ['#4a1c44', '#3c1640', '#5c2650']; yield* p.slow((x, y) => { const s = x + 2 * sin(y / SIZE * TAU * 2) & 31, dot = (x + (y >> 4 & 1) * 16 & 31) - 16, v = (y & 15) - 8; return hypot(dot, v) < 2.4 ? '#a84c60' : s < 2 ? '#24102c' : PAPER_[s < 15 ? 0 : s < 18 ? 2 : 1]; });
                for (const [x0, y0, x1, y1, sag, ink] of [[0, 52, 70, 60, 9, '#1c1018'], [58, 118, 127, 108, 11, '#6c3a20'], [80, 50, 127, 62, 7, '#1c1018']]) for (let i = 0; i <= 90; i++) { const k = i / 90; p.box(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * sin(k * PI), 2, 2, ink); } yield;
                const CASE = [['#5c2c14', '#a85c28', '#f0a858'], ['#184a50', '#2c8c88', '#90e0c8'], ['#6c2030', '#c04850', '#ffa090'], ['#5c4818', '#b08c34', '#ffe08c'], ['#3c2c6c', '#6c58b0', '#b8a8f0']];
                /* What is on: hills in the morning, fish, a wheel of prizes, a curtain, the weather, a train. u and v run from -1 to 1. */
                const SHOWS = [
                    (u, v) => hypot(u - .35, v + .3) < .3 ? '#ffd860' : v > .3 + .22 * sin(u * 4 + 1) ? (v > .66 ? '#286830' : '#48a048') : v > -.1 ? '#f0a070' : '#5890d0',
                    (u, v) => hypot((u + .3) / .34, (v + .15) / .22) < 1 ? u < -.5 ? '#ffe0a0' : '#ff9048' : u > .02 && u < .22 && abs(v + .15) < (u - .02) * 1.2 ? '#ff9048' : u > .5 && abs(u - .68 - .1 * sin(v * 7)) < .07 && v > -.4 ? '#38a060' : v > .74 ? '#c8a868' : v < -.7 ? '#58c0d8' : '#1c5c98',
                    (u, v) => { const r = hypot(u, v), a = floor((atan2(v, u) / TAU + 1.04) * 8) & 7; return r > .84 ? '#38205c' : r < .16 ? '#fff0c0' : ['#e05050', '#f0b840', '#40a070', '#4870c8', '#c050a0', '#f0b840', '#e05050', '#40a0b8'][a]; },
                    (u, v) => v > .66 ? '#a86c30' : v < -.7 + .12 * abs(sin(u * 6)) ? '#ffc048' : abs(u) < .2 + v * .12 ? '#fff0b8' : floor((u + (u < 0 ? -.3 : .3) * v) * 7 + 20) & 1 ? '#c03048' : '#841c3c',
                    (u, v) => hypot(u + .3, v + .1) < .3 || hypot(u, v + .22) < .34 || hypot(u + .06, v - .08) < .28 ? '#e8f0ff' : v > .3 && v < .7 && (floor((u + 1) * 6 + v * 3) % 3) === 0 ? '#80c0ff' : hypot(u - .5, v + .5) < .26 ? '#ffd860' : v > .8 ? '#48a048' : '#4878b8',
                    (u, v) => v > .56 ? (floor((u + 1) * 7) & 1 ? '#5c3420' : '#c89058') : v > .1 && u > -.8 && u < .5 && abs((u + 1) % .46 - .23) < .2 ? '#c84840' : v > -.2 && u > .5 && u < .84 ? '#385888' : hypot(u - .5, v + .56) < .2 || hypot(u - .16, v + .7) < .16 ? '#e8d8f0' : v < -.2 + .3 * abs(sin(u * 3 + .6)) ? '#e0885c' : '#9c4c58'
                ];
                const set = (x, y, w, h, wood, show, legs) => {
                    p.line(x + w * .5, y - 1, x + w * .24, y - 9, '#c8c0d8'); p.line(x + w * .5, y - 1, x + w * .8, y - 11, '#c8c0d8'); p.disc(x + w * .8, y - 11, 1, '#fff0d0'); p.disc(x + w * .5, y, 4, wood, 2);
                    p.box(x - 2, y - 1, w + 4, h + 3, '#180c14'); p.box(x, y, w, h, wood); p.box(x + 1, y + 1, w - 2, 1, wood[2]); const sw = floor(w * .68), sh = h - 8, cx = x + 4 + sw / 2, cy = y + 4 + sh / 2;
                    p.disc(cx, cy, sw / 2 + 1, '#180c14', sh / 2 + 2); p.box(x + 5, y + 3, sw - 2, sh + 2, '#180c14'); p.box(x + 6, y + 5, sw - 4, sh - 2, SHOWS[show]); p.line(x + 8, y + 6, x + 8 + sw * .3, y + 6, '#d8f0ff');
                    const kx = x + sw + 4 + (w - sw - 4) / 2; p.disc(kx, y + h * .26, 3, ['#50381c', '#e8c070', '#fff4c8']); p.line(kx, y + h * .26, kx + 1, y + h * .26 - 2, '#50381c'); p.disc(kx, y + h * .52, 2, ['#50381c', '#d8a050', '#fff0b8']); for (let i = 0; i < 3; i++) p.box(kx - 3, y + h * .7 + i * 2, 6, 1, wood[0]);
                    if (legs) for (const s of [.16, .8]) p.line(x + w * s, y + h + 1, x + w * s + (s < .5 ? -3 : 3), y + h + 8, wood[0], 2);
                };
                set(6, 14, 48, 34, CASE[0], 0, true); yield; set(70, 10, 38, 28, CASE[1], 2); yield; set(88, 62, 36, 30, CASE[2], 1, true); yield; set(20, 72, 54, 38, CASE[3], 3); yield; set(60, 44, 24, 18, CASE[4], 4); yield; set(92, 106, 30, 19, CASE[0], 5);
            },
            mark(p, r, q) {
                const wood = ['#6c3418', '#c87434', '#ffc078']; q.line(-.1, -.5, -.52, -1, '#e8e0f0', .07); q.line(.02, -.5, .5, -.96, '#e8e0f0', .07); q.disc(-.52, -.98, .09, '#ffffff'); q.disc(.5, -.94, .09, '#ffffff');
                q.poly([[-.98, -.5], [.74, -.5], [.98, -.62], [.98, .5], [.74, .7], [-.98, .7]], wood[0]); q.box(-1, -.52, 1.78, 1.22, wood); for (const x of [-.72, .44]) q.line(x, .7, x + (x < 0 ? -.12 : .12), 1, wood[0], .12);
                q.box(-.86, -.38, 1.16, .94, '#1c1024'); q.box(-.78, -.3, 1, .78, (u, v) => hypot(u - .3, v + .2) < .36 ? '#ffe070' : v > .4 + .2 * sin(u * 4) ? '#48b060' : v > 0 ? '#ffa078' : '#58a0e0'); q.line(-.7, -.22, -.4, -.22, '#ffffff', .06);
                q.disc(.54, -.18, .14, ['#5c3c18', '#ffe098', '#ffffff']); q.disc(.54, .16, .1, ['#5c3c18', '#ffe098', '#ffffff']); for (const y of [.36, .48]) q.line(.42, y, .64, y, wood[0], .05);
            }
        },
        /* A garden drawn in squares, seen from above; where the counter ran out, the wrong drawer of squares was opened. */
        k5a: {
            shape: 'square', dark: '#04060e', edge: '#7ce8ff',
            *wall(p) {
                const MAP = ['ttp.ww#z', '.tp.ww0s', 'pppp##z1', '.b.pt.sz', 'tb.p..0#', 'wwwppp1s', 'w.wt.pz0', '..pp.ts#'], GROUND = {t: 0, p: 1, w: 2, b: 3, '.': 4}, GLYPH = {0: ['.###.', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '.###.']};
                for (let j = 0; j < 8; j++) { for (let i = 0; i < 8; i++) {
                    const c = MAP[j][i], X = i * 16, Y = j * 16, n = chance(i, j + 5);
                    if (c in GROUND && c !== '0') p.box(X, Y, 16, 16, ['#143c28', '#6c4c28', '#1c4c90', '#143c28', '#143c28'][GROUND[c]]); else p.box(X, Y, 16, 16, ['#0c1024', '#1c0c28', '#0c2028'][floor(n * 3)]);
                    if (c === 't') { p.disc(X + 8, Y + 8, 7, '#08200c'); p.disc(X + 7, Y + 7, 6, ['#1c6034', '#38904c', '#88d070']); p.dot(X + 9, Y + 9, '#ff7858'); }
                    else if (c === 'p') { for (let k = 0; k < 6; k++) p.dot(X + 2 + chance(k, i + j * 8) * 12, Y + 2 + chance(k + 9, i + j * 8) * 12, k & 1 ? '#8c683c' : '#4c3418'); }
                    else if (c === 'w') for (let k = 0; k < 3; k++) { const x = X + 1 + chance(k, i * 3 + j) * 9, y = Y + 2 + k * 5; p.box(x, y, 4, 1, '#58a8e0'); p.box(x + 4, y + 1, 2, 1, '#3878c0'); }
                    else if (c === 'b') { p.box(X + 1, Y + 1, 14, 13, '#401820'); for (let k = 0; k < 4; k++) p.box(X + 2, Y + 2 + k * 3, 12, 2, k & 1 ? '#a84840' : '#c86048'); }
                    else if (c === '.') { if (n > .45) { p.line(X + 5, Y + 11, X + 4, Y + 8, '#48a058'); p.line(X + 7, Y + 11, X + 8, Y + 7, '#48a058'); } if (n > .8) p.dot(X + 11, Y + 5, '#ffe080'); }
                    else if (c === '#') p.fill((x, y) => x >= X && x < X + 16 && y >= Y && y < Y + 16 ? (x >> 2) + (y >> 2) & 1 ? '#5c6488' : '#20243c' : '', Y, Y + 16);
                    else if (c === 'z') for (let k = 0; k < 2; k++) for (const [x, y, w, h] of [[1, 1, 6, 1], [1, 1, 1, 6], [3, 3, 4, 1], [6, 3, 1, 4], [3, 6, 4, 1]]) for (let m = 0; m < 2; m++) p.box(X + m * 8 + x, Y + k * 8 + y, w, h, '#d048a0');
                    else if (c === 's') for (let k = 0; k < 4; k++) { p.box(X + 1 + (k & 1) * 3, Y + 1 + k * 4, 10, 2, k & 1 ? '#f0a040' : '#8858d8'); p.box(X + 2 + (k & 1) * 3, Y + 1 + k * 4, 2, 2, '#fff0c0'); }
                    else GLYPH[c].forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '#') p.box(X + 3 + x * 2, Y + 2 + y * 2, 2, 2, c === '1' ? '#58d8c0' : '#48b8f0'); });
                } yield; }
                for (let y = 0; y < SIZE; y += 6) p.box(95, y, 1, 3, '#7ce8ff');
            },
            mark(p, r, q) {
                q.poly([[-.84, -.9], [.6, -.9], [.84, -.66], [.84, .64], [-.84, .64]], ['#403868', '#7468b0', '#b8b0f0']); q.box(-.6, .64, 1.2, .3, '#2c2440'); for (let i = 0; i < 6; i++) q.box(-.54 + i * .19, .68, .1, .24, '#ffd060');
                q.box(-.62, -.62, 1.22, .92, ['#187868', '#30b098', '#b0fff0']); q.box(-.52, -.52, 1.02, .72, '#0c1830'); q.box(-.52, .02, 1.02, .18, '#38904c'); q.box(-.06, -.24, .1, .28, '#88d070'); q.box(-.26, -.36, .22, .16, '#88d070'); q.box(.02, -.44, .24, .18, '#c0f090'); q.box(.3, -.4, .12, .12, '#ffe080'); for (const x of [-.6, -.36, -.12]) q.line(x, .44, x + .12, .44, '#403868', .08);
            }
        },

        /* ---------- The bonus levels: more color than anywhere else, and no way out in sight ---------- */

        /* Paper lanterns on their strings, from dusk to dusk. */
        f1: {
            shape: 'six', kind: 'tube', dark: '#12062e', edge: '#ffc860', clear: .8,
            *wall(p) {
                /* Lanterns by turns in the bays between the gold ribs. They are flat here, because the tunnel draws out what is near.
                   The gold is dull, so that yellow shots and numbers stand out on it.
                   Each color goes from its light in the middle to the paper's dark edge. */
                const LIT = [['#ffc850', '#7c4a14', '#4c2410'], ['#ff70c0', '#80286c', '#481450'], ['#60d8ff', '#1c5c84', '#102c5c']], hung = [];
                for (let n = 0; n < 4; n++) for (const x of n & 1 ? [64] : [20, 108]) hung.push([x, n * 32 + 19, n & 1 ? n >> 1 ? 2 : 1 : 0]);
                yield* p.slow((x, y) => {
                    let near = 9; for (const [cx, cy] of hung) { const dy = abs(y - cy); near = min(near, hypot((x - cx) / 16, min(dy, SIZE - dy) / 11)); }
                    const v = near + ((x + y & 1) ? .14 : 0); return v < 1.3 ? '#6c2866' : v < 1.7 ? '#481c6c' : v < 2.2 ? '#2c1256' : '#180a3a';
                });
                for (let y = 0; y < SIZE; y += 32) { p.box(0, y, SIZE, 6, (u, v) => v < -.6 ? '#78521c' : v < .4 ? '#5e3e12' : '#3c220c'); p.box(0, y + 6, SIZE, 2, '#0c0424'); for (let x = 8; x < SIZE; x += 16) p.box(x - 2, y, 3, 6, '#0c0424'); yield; }
                for (const [x, y, n] of hung) {
                    const [lit, mid, low] = LIT[n]; p.disc(x, y, 16, '#0c0424', 10.5);
                    p.disc(x, y, 14.5, (u, v) => abs((v * 3.5 + 9) % 1 - .5) < .14 ? low : hypot(u, v * .8) < .55 ? lit : hypot(u, v) < .82 ? mid : low, 9);
                    for (const side of [-10, 8]) p.box(x - 6, y + side, 12, 2, '#ffd870'); yield;
                }
            }
        },
        /* Ribs of candy, rolled lollipops and gum. */
        f2: {
            shape: 'waves', kind: 'tube', dark: '#260840', edge: '#ffb0e0', clear: .9,
            *wall(p) {
                const RIB = [['#c81860', '#ff4a94', '#ffb8d8'], ['#e04cb0', '#ff90d8', '#ffc8ec'], ['#0c9a80', '#28e0b0', '#c0ffe0'], ['#e04cb0', '#ff90d8', '#ffc8ec'], ['#6a28d8', '#a060ff', '#dcc0ff'], ['#e04cb0', '#ff90d8', '#ffc8ec'], ['#e07008', '#ffb020', '#fff090'], ['#e04cb0', '#ff90d8', '#ffc8ec']];
                yield* p.slow((x, y) => { const v = (y + 5 * sin(x / 128 * TAU * 2) + 128) % 128, i = floor(v / 16), t = v % 16, ink = RIB[i], wide = i & 1 ? 9 : 16; return t < 1 ? '#5a1468' : i & 1 && t > wide ? RIB[(i + 1) % 8][0] : t < 5 ? ink[2] : t < 11 ? ink[1] : ink[0]; });
                for (const [x, y, r, a, b] of [[28, 24, 17, '#ff3a78', '#ffe8f0'], [98, 58, 20, '#2090ff', '#fff080'], [40, 92, 15, '#18c878', '#f0fff0'], [100, 112, 12, '#ff8a18', '#fff0d0']]) { p.disc(x, y, r + 1, '#5a1468'); p.disc(x, y, r, (u, v) => { const d = hypot(u, v), t = (atan2(v, u) / TAU * 5 + d * 1.6 + 5) % 1; return d > .93 ? a : t < .5 ? a : b; }); yield; }
                for (let i = 0; i < 12; i++) p.disc(8 + chance(i, 7) * 112, chance(i, 8) * 128, 3, RIB[i % 4 * 2]);
            }
        },
        /* A reef that has learned to glow. */
        f3: {
            shape: 'petals', kind: 'tube', dark: '#03183c', edge: '#5affd8', clear: .6,
            *wall(p) {
                const a = noise(71, 4, 2); yield; yield* p.slow((x, y) => ['#062a5c', '#083c78', '#0a5290', '#0c70a0'][a[(y * 2 & 255) << 8 | x * 2 & 255] >> 6]);
                const INKS = [['#a01060', '#ff2a90', '#ffb0d8'], ['#a03808', '#ff7a20', '#ffe080'], ['#3a8a08', '#90f020', '#f0ffb0'], ['#5a18b8', '#a848ff', '#e8b8ff'], ['#a01828', '#ff3a48', '#ffb0a0']];
                const branch = (x, y, a, long, thick, ink) => { if (long < 5) { p.disc(x, y, 2, ink[2]); return; } const u = x + cos(a) * long, v = y + sin(a) * long; p.line(x, y, u, v, ink[0], thick + 1); p.line(x, y, u, v, ink[1], thick); for (const turn of [-.55, .5]) branch(u, v, a + turn, long * .7, max(1, thick - 1), ink); };
                for (const [x, y, a, long, i] of [[0, 30, .1, 16, 0], [127, 60, 3.3, 17, 1], [2, 96, -.3, 15, 3], [127, 118, 2.9, 14, 2], [60, 10, 1.3, 13, 4]]) { branch(x, y, a, long, 4, INKS[i]); yield; }
                for (const [x, y, r, i] of [[62, 62, 10, 3], [92, 88, 8, 4], [38, 118, 9, 1], [88, 24, 7, 2]]) { p.disc(x, y, r, INKS[i]); around(7, (c, s) => p.disc(x + c * r * .6, y + s * r * .6, 1.6, INKS[(i + 1) % 5][2])); }
                for (let i = 0; i < 16; i++) { const x = chance(i, 3) * 126, y = chance(i, 4) * 128, r = 2 + i % 3; p.ring(x, y, r, 1, '#8af4ff'); }
            }
        },
        /* All the colors there are, in lead. */
        f4: {
            shape: 'six', kind: 'glass', dark: '#140830', edge: '#ffe08a',
            *wall(p) {
                const HUES = [['#8a0c28', '#ff2a50', '#ff9aa8'], ['#8a3a08', '#ff8018', '#ffd090'], ['#8a6a08', '#ffd820', '#fff6b0'], ['#1c7a20', '#40d840', '#c8ffb0'], ['#087a7a', '#18d8d0', '#b8fff8'], ['#1c38b0', '#3a78ff', '#b8d8ff'], ['#4a18b0', '#8a48ff', '#dcc0ff'], ['#8a1470', '#f03ac0', '#ffb8ec']];
                const spots = Array.from({length: 40}, (_, i) => [(i % 5 + .2 + chance(i, 1) * .7) * 26, (floor(i / 5) + .15 + chance(i, 2) * .7) * 16]);
                yield* p.slow((x, y) => { const [at, edge, d] = cells(spots, x, y); if (edge < 1.8) return '#0c0418'; const ink = HUES[(floor(spots[at][1] / 16) + (at % 5 >> 1)) & 7], [cx, cy] = spots[at]; return edge < 3.4 && x - cx + y - cy < 0 ? ink[2] : (x - y + at * 7 & 15) < 2 ? ink[2] : d > 9 ? ink[0] : ink[1]; });
            }
        },
        /* Every rocket of the evening at once, over the water. */
        f5: {
            shape: 'eight', kind: 'tube', dark: '#0a0838', edge: '#8af0ff', clear: .6,
            *wall(p) {
                yield* p.slow((x, y) => { const v = .5 - .5 * cos(y / SIZE * TAU * 2); return ['#101070', '#1c1a90', '#3420a8', '#5a24a8'][min(3, floor(v * 4 + ((x + y & 1) ? .15 : 0)))]; });
                const INKS = [['#ff2a6a', '#ffb8c8'], ['#ffb010', '#fff6b0'], ['#20e0a0', '#d0ffe8'], ['#40a8ff', '#d0f0ff'], ['#d048ff', '#f4d0ff'], ['#a0f020', '#f4ffc0'], ['#ff6a18', '#ffe0a0']];
                let n = 0; for (const [x, y, r] of [[32, 22, 24], [94, 40, 28], [38, 78, 27], [100, 104, 24], [66, 116, 15], [68, 58, 12]]) {
                    const [ink, lit] = INKS[n], [other] = INKS[(n + 3) % 7]; n++;
                    around(r > 20 ? 16 : 10, (c, s, i) => { for (let d = r * .25; d < r; d += 1) { if (d < r * .8 && d % 5 > 3.4) continue; p.box(x + c * d, y + s * d + d * d / r * .12, 2, 2, i & 1 ? other : ink); } p.disc(x + c * r, y + s * r + r * .12, 2, lit); }); p.disc(x, y, 2.5, lit); yield;
                }
                for (let i = 0; i < 40; i++) p.box(chance(i, 11) * 126, chance(i, 12) * 128, 1 + (i & 1), 1, INKS[i % 7][1]);
            }
        }
    };

    const BOTH = {
        /* A book that has to be wound. */
        'w2>w3'(p, r, q) { p.gear(0, 0, r * .92, 10, GOLD); WALLS.w3.mark(p, r, q.at(0, .06, .74)); q.box(-.07, -.98, .14, .5, '#ffe08a'); q.ring(-.2, -1, .2, .1, '#ffe08a'); q.ring(.2, -1, .2, .1, '#ffe08a'); },
        /* Its pages are petals, and the last word is asleep. */
        'w3>w4'(p, r, q) {
            around(8, (c, s, i) => { const t = (x, y) => [c * x - s * y, s * x + c * y]; q.poly([t(.2, -.14), t(.75, -.34), t(1, -.12), t(1, .12), t(.75, .34), t(.2, .14)], i & 1 ? CREAM : ['#c8a090', '#ffe8d8', '#fffaf0']); if (r > 8) for (const y of [-.12, 0, .12]) q.line(...t(.5, y), ...t(.86, y), '#a87c80'); });
            q.disc(0, 0, .42, RED); q.line(-.24, .02, -.1, .12, '#ffe0c0'); q.line(-.1, .12, .1, .12, '#ffe0c0'); q.line(.1, .12, .24, .02, '#ffe0c0');
        },
        /* A flower in lead and glass. */
        'w4>w5'(p, r, q) {
            q.ring(0, 0, 1, .12, STONE); around(8, (c, s, i) => { const ink = GLASS[i % 6]; q.disc(c * .56, s * .56, .31, '#14143a'); q.disc(c * .56, s * .56, .25, [ink, ink, '#fff0c0']); }); q.disc(0, 0, .44, '#14143a'); q.eye(0, 0, .38, ['#f08a3a', '#ffd060']);
        },
        /* The window has cracked, and somebody has sewn it. */
        'w5>w6'(p, r, q) { WALLS.w5.mark(p, r, q); q.poly([[-.1, -1], [.16, -.4], [-.06, 0], [.2, .4], [0, 1], [-.12, 1], [0, .4], [-.3, 0], [-.04, -.4], [-.24, -1]], '#0a0418'); for (const y of [-.72, -.42, -.12, .18, .48, .76]) q.line(-.34, y - .04, .3, y + .06, '#40e0b8', .08); },
        /* The stitches hold five points together. */
        'w6>w7'(p, r, q) { WALLS.w7.mark(p, r, q); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; for (const d of [.55, .75]) q.line(cos(a) * d - sin(a) * .16, sin(a) * d + cos(a) * .16, cos(a) * d + sin(a) * .16, sin(a) * d - cos(a) * .16, '#40e0b8', .07); } q.poly([[-.44, .04], [0, -.14], [.44, .04], [0, .24]], '#0a0418'); for (const x of [-.24, 0, .24]) q.line(x, -.16, x, .26, '#40e0b8', .07); },
        /* Somebody painted a star on the back of a chair. It watches who sits down. */
        'w7>w8'(p, r, q) { chair(q, 0, 0, 1, GOLD); WALLS.w7.mark(p, r, q.at(0, -.44, .52)); },
        /* It has four legs and a back, and it is a molar. */
        'w8>w9'(p, r, q) { q.box(-.62, -1, .18, 1.2, BONE); q.box(.44, -1, .18, 1.2, BONE); q.box(-.62, -1, 1.24, .22, BONE); q.box(-.42, -.62, .86, .14, BONE); q.box(-.42, -.32, .86, .14, BONE); q.poly([[-.86, .02], [.86, .02], [.76, .4], [.6, 1], [.42, .94], [.24, .46], [-.24, .46], [-.42, .94], [-.6, 1], [-.76, .4]], BONE); q.poly([[-.7, .02], [-.5, -.12], [.5, -.12], [.7, .02], [.5, .16], [-.5, .16]], ['#7a2430', '#e0708c', '#ffb0c0']); },
        /* A cage in the mouth: the teeth are the bars. */
        'w9>k3a'(p, r, q) { q.poly([[-1, -.5], [-.5, -.95], [.5, -.95], [1, -.5], [1, .5], [.5, .95], [-.5, .95], [-1, .5]], ['#641438', '#b83a64', '#ff90b0']); q.box(-.8, -.6, 1.6, 1.2, '#14040f'); for (let i = 0; i < 5; i++) { q.poly([[-.8 + i * .32, -.62], [-.5 + i * .32, -.62], [-.56 + i * .32, .02], [-.74 + i * .32, .02]], BONE); q.poly([[-.74 + i * .32, .0], [-.56 + i * .32, .0], [-.5 + i * .32, .62], [-.8 + i * .32, .62]], BONE); } },
        /* The bars are in front of the glasses, so one of us is outside. */
        'k3a>k1a'(p, r, q) { goggles(q, 0, 0, 1, '#0c2420'); for (const s of [-1, 1]) { for (const x of [-.2, 0, .2]) q.line(s * .48 + x, -.3, s * .48 + x, .3, '#d0ffe8', .08); } },
        /* Two eggs, sunny side out. */
        'k1a>k2a'(p, r, q) { goggles(q, 0, 0, 1, '#fff8ec'); for (const s of [-1, 1]) q.disc(s * .48, .02, .2, ['#d87818', '#ffb828', '#fff090']); },
        /* A palette, and one of the colors is breakfast. */
        'k2a>k3b'(p, r, q) { q.disc(0, 0, 1, WOOD, .82); q.disc(.5, .4, .16, '#170a26'); q.disc(-.6, -.1, .17, ['#1c4aa8', '#3a78e8', '#a0c8ff']); q.disc(-.36, .44, .17, ['#b84838', '#ff7060', '#ffc0b0']); q.disc(.62, -.2, .16, ['#2c8a70', '#50d0a0', '#c0ffe0']); egg(q, .02, -.26, .42); },
        /* The picture is still wet. */
        'k3b>w13'(p, r, q) { WALLS.w13.mark(p, r, q); for (const [x, y, h, ink] of [[-.74, .34, .5, '#ff7060'], [-.46, .4, .3, '#3a78e8'], [-.2, .38, .6, '#50d0a0'], [.06, .4, .36, '#ffb828']]) { q.box(x, y, .16, h, ink); q.disc(x + .08, y + h, .11, ink); } },
        /* A set that somebody knitted, needles and all. */
        'w13>k1b'(p, r, q) {
            const inks = ['#8c2438', '#e06070', '#ffb0b0']; q.line(0, -.5, -.6, -1, '#e8d8b8', .09); q.line(0, -.5, .6, -1, '#e8d8b8', .09); q.disc(-.6, -.98, .12, '#c8a868'); q.disc(.6, -.98, .12, '#c8a868');
            q.disc(0, .16, 1, (u, v) => abs(u) ** 4 + abs(v) ** 4 > .82 ? '' : inks[floor((v + 2) * 6 + abs((u + 1) * 5 % 2 - 1) * 1.2) % 3], .74); q.disc(-.16, .16, .56, '#2c1024', .46); q.disc(-.16, .16, .48, (u, v) => floor((v + 2) * 5 + abs((u + 1) * 4 % 2 - 1)) & 1 ? '#9fe8d8' : '#5ab0a8', .38); q.disc(.62, -.02, .13, '#ffe9b8'); q.disc(.62, .34, .1, '#ffe9b8'); q.line(.5, .84, .96, .98, inks[1], .08);
        },
        /* What comes out of the tube is wool. */
        'k3b>k1b'(p, r, q) { q.poly([[-1, -.7], [-.76, -1], [.14, -.3], [-.3, .16]], ['#6a7090', '#c0c8e0', '#ffffff']); q.poly([[.02, -.24], [.16, -.1], [-.06, .12], [-.2, .02]], ['#4a5070', '#9098b8', '#e0e8ff']); q.line(.02, .02, .2, .2, '#e06070', .14); ball(q, .42, .42, .54, ['#8c2438', '#e06070', '#ffb0b0']); },
        /* A present that somebody knitted, box and all. */
        'k1b>w10'(p, r, q) { const inks = ['#8c2438', '#e06070', '#ffb0b0']; present(q, 0, .04, 1, (u, v) => { const s = abs(((u + 1) * 5) % 2 - 1); return inks[floor((v + 2) * 5 + s * 1.2) % 3]; }, ['#c8a868', '#ffe9b8', '#ffffff']); q.line(-1, -1, .1, .3, '#e8d8b8', .08); q.line(1, -1, -.1, .3, '#e8d8b8', .08); },
        /* The present is on a string, and it floats. */
        'w10>k2c'(p, r, q) { balloon(q, 0, 0, 1, ['#1c6a62', '#30a090', '#9ffff0']); q.disc(0, -.22, .7, u => abs(u) < .16 ? '#ff8098' : '', .78); q.disc(0, -.3, .7, (u, v) => abs(v) < .13 ? '#ff8098' : '', .7); q.disc(-.2, -.98, .2, ['#c84060', '#ff8098', '#ffd0d8'], .13); q.disc(.2, -.98, .2, ['#c84060', '#ff8098', '#ffd0d8'], .13); },
        /* A balloon with a handle, for bad weather. */
        'k2c>k4b'(p, r, q) { umbrella(q, 0, .04, .96, ['#14183c', '#3464a8', '#ff9088']); q.disc(0, -.42, .5, ['#a82c48', '#f06878', '#ffd0c8'], .56); q.line(-.46, .1, .46, .1, '#fff0e8', .06); },
        /* An umbrella that has turned over, with a sail: it will do for one crossing. */
        'k4b>k1c'(p, r, q) { q.box(-.05, -.8, .1, 1, WOOD); q.poly([[.06, -.86], [.6, -.1], [.06, -.02]], PAPER); q.poly([[-.06, -.7], [-.5, -.1], [-.06, -.02]], PAPER); q.disc(0, .02, 1, (u, v) => v < 0 ? '' : v < .12 * abs(sin(u * 6.4)) ? '' : hypot(u, v) > .92 ? '#14183c' : floor((u / Math.sqrt(1.02 - v * v) + 1) * 2.5) & 1 ? '#c83c58' : '#ff8898', .82); },
        /* An umbrella that stands on two legs, as a certain letter does. */
        'k4b>k3d'(p, r, q) { const INK = ['#5848b0', '#a088f0', '#e0d0ff']; q.box(-.44, -.1, .2, .9, INK); q.box(.24, -.1, .2, .9, INK); q.disc(.46, .76, .16, INK, .1); q.disc(-.5, .78, .16, INK, .1); umbrella(q, 0, -.1, .98, ['#14183c', '#3464a8', '#ff9088']); q.box(-.9, -.1, 1.8, .16, INK); },
        /* Homework, folded, and it floats. */
        'k3d>k1c'(p, r, q) { boat(q, 0, .06, 1, ['#3c5498', '#c0dcff', '#f4fbff']); for (let i = 0; i < 6; i++) q.line(-.5 + i * .2, .3, -.44 + i * .176, .68, '#84a8e8'); q.line(-.72, .42, .72, .42, '#84a8e8'); q.ring(0, -.16, .19, .06, '#a03470'); q.line(-.16, -.16, .16, -.16, '#a03470', .06); },
        /* A boat with the horns of a ram for a bow. */
        'k1c>k2b'(p, r, q) { horns(q, 0, .02, .94, ['#8a6428', '#e0b058']); boat(q, 0, .1, .82, PAPER); for (const [x, y] of [[-.3, .46], [0, .56], [.3, .46]]) q.disc(x, y, .06, '#e0b058'); q.line(-.3, .46, 0, .56, '#8fb4d8'); q.line(0, .56, .3, .46, '#8fb4d8'); },
        /* The ram looks out of the hole. Or its horns have become one. */
        'k2b>k3e'(p, r, q) { hole(q, 0, .06, .82, ['#5c38a0', '#a078e0', '#d6c2ff'], '#c49a4c'); horns(q, 0, .04, 1.02, ['#8a6428', '#e0b058']); for (const [x, y] of [[-.3, -.66], [0, -.8], [.3, -.66]]) q.disc(x, y, .07, '#fff2c4'); q.line(-.3, -.66, 0, -.8, '#8fe4ff'); q.line(0, -.8, .3, -.66, '#8fe4ff'); },
        /* A cup of it. It has already drunk the spoon. */
        'k3e>k4c'(p, r, q) { const CUP = ['#4a9080', '#88d8c0', '#e0fff4']; q.disc(0, .8, .84, ['#a87890', '#f0c8d0', '#ffffff'], .18); q.ring(.74, .24, .27, .1, CUP[1]); q.poly([[-.74, -.16], [.74, -.16], [.5, .68], [.24, .8], [-.24, .8], [-.5, .68]], CUP); q.disc(0, -.24, .78, CUP, .56); hole(q, 0, -.26, .58, ['#5c38a0', '#a078e0', '#a7f2d4'], '#5c489c'); for (const [x, y] of [[-.34, .4], [.02, .54], [.36, .38]]) q.disc(x, y, .08, '#ff90b0'); },
        /* A ram that somebody clipped out of a hedge. */
        'k2b>k4c'(p, r, q) { q.poly([[-.36, .66], [.36, .66], [.26, .98], [-.26, .98]], ['#8a3a4c', '#d87080', '#ffc0b8']); ram(q, 0, -.06, .96, ['#8a6428', '#e0b058'], LEAVES); around(7, (c, s) => q.disc(c * .26, -.6 + s * .16, .16, LEAVES)); },
        /* The ram again, in as few squares as will do. */
        'k2b>k5a'(p, r, q) { const HORN = '#e0b058', DARK = '#8a6428', FACE = '#7468b0'; ['.HHH....HHH.', 'HD.DH..HD.DH', 'H..HHFFHH..H', 'HH.DFFFFD.HH', '.HD.FFFF.DH.', '....EFFE....', '....FFFF....', '....FFFF....', '.....FF.....', '.....NN.....'].forEach((row, y) => { for (let x = 0; x < 12; x++) if (row[x] !== '.') q.box(-1 + x / 6, -.86 + y / 5.6, .19, .2, {H: HORN, D: DARK, F: FACE, E: '#fff0b0', N: '#ff90b8'}[row[x]]); }); },
        /* The gardener had only square shears. */
        'k5a>k4c'(p, r, q) { q.poly([[-.36, .7], [.36, .7], [.26, 1], [-.26, 1]], ['#8a3a4c', '#d87080', '#ffc0b8']); q.box(-.1, .5, .2, .24, WOOD); for (const [x, y, w, h] of [[-.8, -.1, 1.6, .64], [-.56, -.6, 1.12, .52], [-.24, -1, .72, .42]]) { q.box(x, y, w, h, LEAVES[0]); q.box(x, y, w - .08, h - .1, LEAVES[1]); q.box(x + .06, y + .05, w * .5, .12, LEAVES[2]); } for (const [x, y] of [[-.5, .2], [.4, .1], [.1, -.36], [-.3, -.3]]) q.box(x, y, .16, .16, '#ff90b0'); },
        /* It was clipped into a cat, or it is one. */
        'k4c>k3c'(p, r, q) { q.poly([[-.36, .72], [.36, .72], [.26, 1], [-.26, 1]], ['#8a3a4c', '#d87080', '#ffc0b8']); cat(q, 0, -.08, .94, LEAVES, ['#a87820', '#ffe080']); for (const [x, y] of [[-.6, .3], [.1, -.44], [.62, .34], [-.2, .5]]) q.disc(x, y, .08, '#ff90b0'); },
        /* Asleep, wound up so tightly that it has become a shell. */
        'k3c>k4a'(p, r, q) { for (const s of [-1, 1]) q.poly([[.44 + s * .3, -.86], [.46 + s * .34, -.36], [.4 + s * .02, -.52]], ['#302448', '#584888', '#a090d8']); spiral(q, -.06, .06, .9, ['#302448', '#584888', '#a090d8']); q.disc(.46, -.3, .36, ['#302448', '#584888', '#a090d8'], .3); q.line(.26, -.28, .4, -.24, '#ffe080', .06); q.line(.54, -.24, .68, -.28, '#ffe080', .06); },
        /* A snail that has moved into a boot. */
        'k4a>k4d'(p, r, q) { boot(q, -.1, .06, .98, ['#5a3218', '#a86838', '#f0b878']); spiral(q, -.24, -.44, .5, ['#6a4018', '#c08840', '#ffd890']); q.line(.76, .34, .7, .0, '#b0c060', .08); q.line(.88, .4, .98, .06, '#b0c060', .08); q.disc(.7, -.02, .09, '#f0ffb0'); q.disc(.98, .04, .09, '#f0ffb0'); },
        /* The lamp is the lens. */
        'k4d>w11'(p, r, q) { camera(q, 0, .02, 1, '#fff0b0'); q.disc(0, .12, .28, ['#ffc860', '#fff6d0', '#ffffff']); around(8, (c, s) => q.line(c * .34, .12 + s * .34, c * .5, .12 + s * .5, '#ffe9a8', .06)); q.line(0, -1, 0, -.78, '#c89058', .07); },
        /* An iris of splinters. */
        'w11>w12'(p, r, q) { q.disc(0, 0, 1, ['#38505c', '#80a8b8', '#e0f4ff']); q.disc(0, 0, .84, '#0c141c'); around(6, (c, s, i) => { const t = (x, y) => [c * x - s * y, s * x + c * y]; q.poly([t(.82, -.34), t(.8, .36), t(.24, .22), t(.3, -.1)], i & 1 ? ['#5c1c50', '#c05cac', '#ffc8f0'] : ['#1c6a58', '#48c0a0', '#d0fff0']); }); q.disc(0, 0, .13, '#fff6d0'); }
    };
    return {WALLS, BOTH};
});

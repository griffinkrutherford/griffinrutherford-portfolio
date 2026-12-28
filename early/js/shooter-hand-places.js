/*
 * Places of the bosses, large and small, painted as one picture each: seen from somewhere, with near and far and one light (shooter-scene.js).
 * What a place does stays in shooter-boss-places.js; here is only how it looks: ART[id](tools) gives {pal, open(x, y, k), paint(ix, t, p, calm)}, as there.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-scene.js')); else root.ShooterHandPlaces = make(root.ShooterScene);
})(typeof self !== 'undefined' ? self : this, function (scene) {
    'use strict';
    const {OPEN} = scene, W = 180, H = 270, SIZE = W * H, {floor, abs, sin, cos, min, max, atan2, sqrt} = Math, PI = Math.PI, TAU = PI * 2, hypot = (x, y) => sqrt(x * x + y * y);
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, part = v => v - floor(v), lit = v => clamp(v, 0, .999);
    /* [colors dark to light, how light at most]: the n-th fills the numbers from n * 16. */
    const palette = ({ramp}, ...ramps) => { const pal = new Uint32Array(256); ramps.forEach(([stops, cap], n) => ramp(pal, n * 16, 16, stops, cap)); return pal; };
    const apart = (x, y, k) => abs(x - 89.5) < smooth(k) * 91;

    const ART = {
        /* Shelf Life: on the board, as small as it is. The books are a cliff; beyond the edge lies the room, and somebody forgot the lamp. */
        *worm(tools) {
            yield* scene.ready(tools);
            const {random, wave} = tools, pal = palette(tools, [['#0a0818', '#2a1024', '#5c2030', '#94503c'], .052], [['#080a1c', '#1e1838', '#46305c', '#7c5670'], .05], [['#070c18', '#10282e', '#2c4c44', '#6a7450'], .05], [['#0a0814', '#241420', '#54301f', '#94602f'], .058],
                [['#0c0a16', '#3a2c30', '#7c6448', '#b8a070'], .085], [['#050818', '#0a1430', '#142650', '#28467a'], .05], [['#0a1838', '#28507c', '#6a98a8'], .085], [['#140a14', '#5a2a18', '#b06a24', '#f0b850'], .1], [['#04040c', '#0c0a18', '#1a1224'], .02]);
            /* What lies beyond, a little wider than the glass, for it moves. */
            const B = W + 8, far = scene(tools, {w: B}), {cloud, grain} = far;
            const FLOOR = 176, win = (x, y) => { const u = x - 146 - (y - 60) * .04, v = y - 64; return abs(u) < 25 && v > -46 && v < 44 + u * .06 && (v > -28 || hypot(u, (v + 28) * 1.25) < 25) ? [u, v] : null; };
            yield* far.wall(900, (x, y) => {
                const g = cloud(x, y), wn = win(x, y);
                if (wn) { const [u, v] = wn, moon = hypot(u + 8, v + 19), bar = min(abs(u - 1), abs(v + 8), abs(v - 18)); if (bar < 1.3) return 5.12; if (moon < 9) return 4 + lit(.96 - (hypot(u + 11, v + 17) < 3 || hypot(u + 5, v + 23) < 2 || hypot(u + 6, v + 13) < 1.5 ? .22 : 0) - (u + v > -20 ? .1 : 0)); const c = cloud(x * 2, y * 5 + 40); return 6 + lit(.2 + .28 * smooth(1.2 - moon / 34) + (c > .55 ? (c - .55) * .8 : 0) - (y > 88 + 5 * wave(x / 19) + 3 * wave(x / 7) ? .4 : 0)); }
                const dx = x - 146, curtain = y > 12 && y < 150 && (abs(dx - 34 - 2 * wave(y / 60)) < 10 + y * .02 || abs(dx + 35 + 2 * wave(y / 70)) < 8 + y * .03);
                if (curtain) return 5 + lit(.42 + .2 * wave(x / 7 + y / 300) - (y - 60) * .0016 + (abs(dx) < 33 ? .18 : -.05));
                if (y > FLOOR) { const d = (y - FLOOR) / 94, z = 1 / (d + .16), px = x - 146 + (y - FLOOR) * .62, wide = 13 + d * 34, u = px / wide, v = part(z * .62), on = abs(u) < 1 && y > 188 && abs(abs(u) - .02) > .06 && abs(d - .32) > .02 && abs(d - .68) > .028; const board = abs((x - 96) * z * .11 % 1); return 5 + lit(.2 + d * .1 + g * .16 - (board < .07 ? .1 : 0) + (on ? .36 - abs(u) * .06 + (grain(x, y) - .5) * .1 : 0)); }
                /* The other bookcases, too far away to read. */
                const row = part((y + 8 - (x - 90) * .05) / 31), tall = .28 + .3 * grain(floor(x / 3) * 37, floor((y + 8) / 31) * 61); if (x < 110) return 5 + lit(.1 + (row < .12 ? .16 : row > tall ? .1 + .12 * grain(floor(x / 3) * 53, floor(y / 31) * 17) : 0) + g * .06);
                return 5 + lit(.17 + g * .12 + .16 * smooth(1.4 - hypot(dx, y - 60) / 60) - (y > FLOOR - 9 ? .1 : 0));
            });
            /* A chair somebody got up from, and the lamp beside it. */
            const lamp = [170, 132];
            far.ink(100, 90, B, 215, 500, (x, y) => {
                const lx = x - lamp[0], ly = y - lamp[1], shade = abs(lx) < 6 + (ly + 8) * .45 && ly > -9 && ly < 5; if (shade) return 7 + lit(.72 + ly * .02 - abs(lx + 1) * .03); if (abs(lx) < 1.2 && ly > 4 && ly < 62) return 3.3; if (hypot(lx / 8, (ly - 62) / 2.5) < 1) return 3.35;
                const u = x - 139, v = y - 170, back = hypot(u / 15, (v + 12) / 25) < 1 && v < 8, seat = abs(u - 2) < 19 && v > -1 && v < 18 + u * .05, arm = hypot((u - 19) / 5, (v - 3) / 7) < 1 || hypot((u + 17) / 5, (v - 3) / 7) < 1, leg = v >= 17 && v < 25 && (abs(u + 14) < 1.6 || abs(u - 17) < 1.6);
                if (leg) return 3.12; if (arm) return .3 + clamp(u * .012 + (v < 0 ? .22 : 0), -.1, .4); if (seat) return .2 + (v < 3 ? .26 : 0) + clamp(u * .008, -.1, .2); if (back) return .3 + clamp(u * .017 - v * .004, -.16, .3) + (hypot(u % 8 - 4, (v + 60) % 9 - 4) < 1.2 ? -.1 : 0); return -1;
            });
            yield; const beyond = yield* far.done({bend: 1.6, steps: 9, rim: .08}); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const i = y * B + x, d = hypot((x - lamp[0]) * .8, y - lamp[1] - 6), c = beyond[i]; if (c >> 4 === 5 && y < 206) { const g = 36 - d + (grain(x, y) - .5) * 16 + (cloud(x * 3, y * 3) - .5) * 14; if (g > 0) beyond[i] = 48 + min(15, (c & 15) * .8 + 1.5 + min(5, g * .22)); } }

            /* The board, and what stands on it. Everything is a little different each time. */
            function* near(eaten) {
                const s = scene(tools, {eye: [2, 40, 0], mid: [98, 112], far: 170}), next = random(431), glow = (x, y, z, k = 1) => { const d = hypot(hypot(x - 70, y - 60), z - 190); return k * (1.12 - d / 330); }; let z = 12, n = 0;
                s.face([-90, 0, 8], [100, 0, 0], [0, 0, 700], (u, v, x, y, z) => { if (x > 6 + .8 * wave(z / 61) + .3 * wave(z / 17)) return -1; const g = s.grain(z * 1.1, x * 11 + 6 * wave(z / 90)), foot = clamp((x + 32) / 14); return 3 + lit((.16 + .5 * glow(x, y, z)) * (.45 + .55 * foot) + (g - .5) * .3 * clamp(90 / z) - (abs(x + 7 + 2 * wave(z / 80)) < .35 ? .2 : 0) + (x > 3.4 ? .2 : 0)); });
                yield; s.face([5, -9, 8], [0, 0, 700], [0, 9, 0], (u, v, x, y, z) => 3 + lit(.14 + .22 * glow(x, y, z) + (s.grain(z, y * 14) - .5) * .16));
                yield; s.face([-90, 142, 8], [96, 0, 0], [0, 0, 700], (u, v, x, y, z) => 3 + lit(.05 + .16 * glow(x, y, z) + (s.grain(z, x * 9) - .5) * .12 + (x > 3 ? .12 : 0)));
                yield; s.face([6, 142, 8], [0, 0, 700], [0, 11, 0], (u, v, x, y, z) => 3 + lit(.2 + .3 * glow(x, y, z) + (s.grain(z, y * 14) - .5) * .2));
                s.face([-74, 0, 8], [0, 0, 700], [0, 142, 0], () => 8.3);
                while (z < 520) {
                    yield;                    const thick = 7 + next() * next() * 24, tall = 58 + next() * 60 - (n % 5 === 3 ? 18 : 0), back = -31 - next() * 6, lean = n % 7 === 4 ? 13 : n % 7 === 5 ? 9 : (next() - .5) * 3, hue = [0, 1, 3, 2, 0, 2, 1, 0, 3][n % 9], bands = [tall * (.12 + next() * .06), tall * (.3 + next() * .1), tall * (.68 + next() * .08), tall * (.86 + next() * .05)], worn = next(), gone = next(), id = n++;
                    if (n % 6 === 2) z += 3 + next() * 7; const at = z; z += thick + .3;
                    const hole = id === 3 || worn < .3 ? [at + thick * (.3 + .4 * next()), tall * (.35 + .4 * next()), 2.4 + next() * 3.6] : null;
                    if (eaten && gone < .55) { s.face([back + 1, 0, at], [0, 0, thick], [0, 5 + gone * 14, 0], (u, v, x, y, z) => y > 3 + gone * 9 + 3 * wave(z / 9) + 2 * wave(z / 3.7) ? -1 : 4 + lit(.2 + .4 * glow(x, y, z) + (s.grain(z * 9, y * 3) - .5) * .4)); continue; }
                    /* the cover that looks at us where the next one is lower */
                    s.face([back - 42, 0, at], [42, 0, 0], [0, tall, lean], (u, v, x, y, z) => hue + lit(.07 + .2 * glow(x, y, z) + (u > .97 ? .12 : 0)));
                    s.face([back, 0, at], [0, 0, thick], [0, tall, lean], (u, v, x, y, z) => {
                        const nick = tall - y, corner = (u < .5 ? u : 1 - u) * thick; if (nick < 2.2 * smooth(1 - corner / 3) + 1.4 * max(0, wave(z / 8 + id)) - .4) return -1; if (hole && hypot(z - hole[0] - lean * v, (y - hole[1]) * .9) < hole[2] * (1 + .16 * wave((z + y) / 7))) return 8.1; if (id === 4) { const p = z - at - thick * .5, q = y - 40, r = hypot(p, q); if (r < 4.6) return r > 3.7 ? 3.75 : abs(p) < .5 || abs(q) < .5 ? 3.1 : 7 + lit(.9 - (q + 4) * .04); if (abs(p) < 5.5 && q > -6.4 && q < -4.6) return 3.7; }
                        const round = .62 * sin(clamp(u * .92 + .08) * PI) ** .7 + .22 * (1 - u), lum = .1 + glow(x, y, z) * (.18 + round * .5) - smooth(1 - y / 16) * .14 + (s.grain(z * 5, y * 2) - .5) * .13 * clamp(110 / z); let raised = 0;
                        for (const b of bands) { const d = y - b - .5 * wave(z / 17 + id); if (abs(d) < 1.1) raised = d > 0 ? .13 : -.12; else if (worn > .45 && abs(abs(d) - 2.3) < .5 && s.grain(z * 4, b * 7) > .38) return 4 + lit(lum * .72); }
                        if (thick > 15 && id % 3 === 0 && v > .4 && v < .6 && u > .2 && u < .8) { const e = min(u - .2, .8 - u) * thick; return (e < 1 ? 4 : 8) + lit(e < 1 ? lum * .7 : .5 + (s.grain(z * 9, y * 9) > .6 ? .4 : 0)); }
                        return hue + lit(lum + raised);
                    });
                }
                /* One has slipped down and lies half over the edge; its ribbon hangs into the dark. */
                s.block(-17, 0, 132, 32, 6.5, 24, (side, u, v, x, y, z) => side === 2 ? 1 + lit(.3 + .36 * glow(x, y, z) + (s.grain(x * 7, z * 5) - .5) * .16 - (min(u, 1 - u) < .07 || min(v, 1 - v) < .1 ? .14 : 0)) : v > .16 && v < .84 ? 4 + lit(.3 + .3 * glow(x, y, z) + .16 * wave(y * .9)) : 1 + lit(.3 + .2 * glow(x, y, z)));
                s.face([11, -21, 142], [3, 0, 0], [0, 22, 0], (u, v, x, y) => abs(x - 12.5 - wave(y / 26) * .9) > 1 ? -1 : 0 + lit(.35 + .25 * v + .2 * u));
                /* Crumbs of paper, where it has been. */
                for (let k = 0; k < 15; k++) { const cx = -27 + next() * 30, cz = 42 + next() ** 2 * 190, q = .7 + next() * 1.5; s.face([cx, .3, cz], [q * 1.6, .1, q * .5], [-q * .3, .3, q * 1.7], (u, v, x, y, z) => hypot(u - .5, v - .5) > .52 ? -1 : 4 + lit(.34 + .4 * glow(x, y, z))); }
                yield; return yield* s.done({bend: 1.5, steps: 8, sun: 1, rim: .12});
            }
            const whole = yield* near(false), bare = yield* near(true), when = new Uint8Array(SIZE);
            const next = random(9), DUST = Array.from({length: 20}, () => [next() * W, next() * H, next()]);
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) when[i] = clamp(24 + 200 * cloud(x * 2 + 9, y * 2) + 26 * grain(x * 3, y * 3), 1, 250);
            return {pal, open: apart, paint(ix, t, p) {
                const hunger = clamp(p.mood * .46 + p.down * .1) * 255, by = floor(4 + 3.4 * wave(t * .023));
                for (let y = 0, i = 0; y < H; y++) for (let x = 0, b = y * B + by; x < W; x++, i++, b++) { const c = when[i] < hunger ? bare[i] : whole[i]; ix[i] = c === OPEN ? beyond[b] : c; }
                for (const [x0, y0, k] of DUST) { const x = floor(x0 + 7 * wave(t * .03 + k) + 180) % W, y = floor(y0 + t * (1.2 + k * 1.5)) % H, i = y * W + x, c = ix[i]; if (c >> 4 === 5 || c >> 4 === 6) ix[i] = 96 + 8; }
            }};
        },

        /* Tall Order: from where its head is. The town lies far below, somebody up here has hung out the washing, and the clouds go by between. */
        *stilts(tools) {
            yield* scene.ready(tools);
            const {random, wave, BAYER} = tools, next = random(39), pal = palette(tools, [['#080c26', '#161c48', '#342e60', '#66507c'], .058], [['#181a3e', '#343660', '#5c5a84', '#8c86a4'], .078], [['#0e0818', '#321a32', '#64344a', '#a06454'], .046], [['#0c1028', '#22264c', '#44406e', '#74688c'], .05], [['#0c0a1a', '#282038', '#54404e', '#8c7468'], .055], [['#1c0e14', '#6c3818', '#c07c2c', '#ffcc68'], .1], [['#080818', '#181830', '#2c2c48', '#484460'], .04], [['#201c30', '#58546c', '#9c98a8'], .074]);
            const s = scene(tools, {eye: [0, 150, 0], nod: -.5, mid: [90, 148], far: 178}), {cloud, grain} = s, moon = [38, 26];
            yield* s.wall(5000, (x, y) => {
                const d = hypot(x - moon[0], y - moon[1]), hill = 55 + 7 * wave(x / 260 + .1) + 3 * wave(x / 71) + 2 * cloud(x * 5, 9), far = 49 + 8 * wave(x / 190 + .55) + 2 * wave(x / 47); if (y > hill) return 3 + lit(.16 + .1 * cloud(x * 3, y * 3)); if (y > far) return 0 + lit(.5 - (y - far) * .01);
                if (d < 13) return 7 + lit(.95 - (hypot(x - 34, y - 22) < 3.6 || hypot(x - 43, y - 30) < 2.6 || hypot(x - 41, y - 19) < 1.6 ? .22 : 0) - max(0, (x - moon[0] + y - moon[1]) * .012)); return 0 + lit(.16 + y * .006 + .24 * smooth(1.15 - d / 62) + (cloud(x, y * 3) - .5) * .12);
            });
            const street = z => 20 * sin(z / 74 + .6) + 13 * sin(z / 33) - 6, lane = (x, z) => min(abs(x - street(z)) - 8, abs(z - 236 - x * .32 - 9 * sin(x / 41)) - 6, abs(z - 410 + x * .2) - 7), LAMPS = [[118, 1], [160, -1], [205, 1], [262, -1], [330, 1], [430, -1], [560, 1]].map(([z, d]) => [street(z) + d * 8, z]);
            s.face([-900, 0, 40], [1800, 0, 0], [0, 0, 1500], (u, v, x, y, z) => { const l = lane(x, z), fog = clamp(z / 900); let near = 99; for (const [a, b] of LAMPS) near = min(near, hypot(x - a, z - b)); const g = (grain(x * 2, z * 2) - .5) * .14; return l < 0 ? near < 17 ? 5 + lit(.42 - near * .021 + g) : 6 + lit(.44 + fog * .2 + g - (l > -1.5 ? .12 : 0)) : near < 13 && z < 400 ? 4 + lit(.3 + g) : 6 + lit(.15 + fog * .3 + g); }); yield;
            /* Every house its own: how wide, how high, which way its ridge runs, how far it has sunk. The moon is on the left. */
            const house = (x, z, w, d, tall, roof, along, lit3) => {
                const far = z > 330, R = far ? 3 : 2, L = far ? 3 : 4, fog = clamp((z - 90) / 620) * .26 - .1 * clamp((150 - z) / 90), tint = (next() - .5) * .2, hung = 2.4, id = next() * 50, win = (a, b, wide, high) => { const c = floor(a / 6.5), r = floor(b / 9), p = a - c * 6.5 - 3.25, q = b - r * 9 - 4.5; return abs(p) < 1.3 && abs(q) < 2.1 && a > 2 && a < wide - 2 && b < high - 2 ? part((c * 7 + r * 13 + id) * .37) < lit3 ? 2 : 1 : 0; };
                const wall = (base, wide) => (u, v, X, Y) => { const k = win(u * wide, Y, wide, tall); return k === 2 ? 5 + lit(.86) : L + lit(base + fog + tint * .5 - (k ? .2 : 0) - (tall - Y < 3 ? .12 : 0) + (grain(X * 3, Y * 3) - .5) * .1); };
                const tiles = (base, run) => (u, v, X, Y, Z) => { const e = (v - .5) * 1, course = part(v * 7 + .16 * wave(u * run / 23 + id)), g = grain(u * run * 3 + id * 9, floor(v * 7) * 31); return R + lit(base + fog + tint + (g - .5) * .18 - (course < .2 && !far ? .13 : 0) + (v > .93 ? .16 : 0) - e * .06); };
                const gable = (base) => (u, v, X, Y) => v > 1 - abs(u - .5) * 2 ? -1 : L + lit(base + fog + tint * .5);
                const x1 = x + w, z1 = z + d, sag = 1;
                s.face([x, 0, z], [w, 0, 0], [0, tall, 0], wall(.27, w)); s.face(x > 0 ? [x, 0, z] : [x1, 0, z], [0, 0, d], [0, tall, 0], wall(x > 0 ? .44 : .14, d), true);
                if (along) { s.face([x - hung, tall - sag, z - hung], [w + hung * 2, 0, 0], [0, roof + sag, d / 2 + hung], tiles(.38, w), true); s.face([x - hung, tall - sag, z1 + hung], [w + hung * 2, 0, 0], [0, roof + sag, -d / 2 - hung], tiles(.2, w), true); s.face(x > 0 ? [x, tall, z] : [x1, tall, z], [0, 0, d], [0, roof, 0], gable(x > 0 ? .44 : .14), true); }
                else { s.face([x - hung, tall - sag, z - hung], [0, 0, d + hung * 2], [w / 2 + hung, roof + sag, 0], tiles(.58, d), true); s.face([x1 + hung, tall - sag, z - hung], [0, 0, d + hung * 2], [-w / 2 - hung, roof + sag, 0], tiles(.2, d), true); s.face([x, tall, z], [w, 0, 0], [0, roof, 0], gable(.27), true); }
                if (next() < .75) { const a = x + w * (.2 + next() * .5), b = z + d * (.35 + next() * .3), t = 3.5; s.block(a, tall + roof * .3, b, t, roof * .8 + 4, t, (side, u, v) => L + lit([.3, x > 0 ? .5 : .16, .5][side] + fog - (v > .84 && side < 2 ? .14 : 0))); }
            };
            let count = 0; for (let z = 62; z < 820; z += 24 + z * .055) { for (let x = -40 - z * .62 + next() * 20; x < 40 + z * .62;) { const w = 17 + next() * 17, d = 17 + next() * 11, dz = (next() - .5) * 10, clear = min(lane(x, z + dz), lane(x + w, z + dz), lane(x + w / 2, z + dz + d), lane(x, z + dz + d), lane(x + w, z + dz + d), lane(x + w / 2, z + dz)); if (clear > .5 && !(x > 40 && x < 92 && z > 260 && z < 330)) { house(x, z + dz, w, d, 13 + next() * 15, 9 + next() * 9, next() < .45, .3); if (!(++count & 3)) yield; } x += w + 2 + next() * 9; } }
            /* The one tower that comes near to its height. */
            s.block(58, 0, 292, 17, 92, 17, (side, u, v, x, y) => hypot((u - .5) * 17, y - 78) < 5 && side < 2 ? 5 + lit(.7 - (abs(u - .5) * 17 < .8 && y > 77 || abs(y - 78) < .8 && u > .5 ? .5 : 0)) : 4 + lit([.3, .5, .4][side] - (v > .95 || abs(y - 66) < 1.4 ? -.14 : 0) - (abs((u - .5) * 17) < 1.6 && y > 40 && y < 54 ? .22 : 0) + (grain(x * 3, y * 2) - .5) * .12));
            s.face([55, 92, 289], [23, 0, 0], [0, 44, 11], (u, v) => abs(u - .5) > .5 * (1 - v) ** 1.25 ? -1 : 2 + lit(u < .45 ? .62 : .26)); yield;
            const back = yield* s.done({bend: .9, steps: 8, rim: .1, sun: -1});
            /* Quite near: two chimneys and a line between them. */
            const n = scene(tools, {}); const stack = (x0, x1, top, side) => n.ink(x0 - 4, top - 14, x1 + 4, H, 20, (x, y) => { const u = (x - x0) / (x1 - x0), cap = y < top + 6 && y >= top, pot = y < top && y > top - 12 && abs(abs(u - .5) - .24) < .13 + (y < top - 9 ? .04 : 0); if (pot) return 2 + lit(.5 - (part(u * 2) - .5) * .5); if (!cap && (u < 0 || u > 1) || y < top) return -1; const row = floor((y - top) / 7), m = part((x + row * 5.3 + 2 * cloud(row * 40, x * 9)) / 12), joint = part((y - top) / 7) < .15 || m < .09; return 2 + lit((side ? .4 - u * .26 : .5 - u * .3) + (cap ? .12 : 0) - (joint ? .12 : 0) + (part((row * 7 + floor((x + row * 5.3) / 12) * 3) * .618) - .5) * .13); });
            stack(-9, 17, 205, 0); stack(161, 186, 214, 1); const near = yield* n.done({bend: 1.2, steps: 7, rim: .12});
            const WASH = [[24, 12, 17, 0], [41, 8, 20, 1], [58, 15, 12, 2], [80, 10, 17, 0], [97, 14, 14, 2], [118, 6, 21, 1], [131, 11, 15, 0], [146, 9, 11, 2]], line = x => 212 + 14 * (1 - ((x - 88) / 74) ** 2) + (x - 88) * .03;
            const CLOUD = new Uint8Array(65536); for (let y = 0, i = 0; y < 256; y++) for (let x = 0; x < 256; x++, i++) { const c = cloud(x, y * 2) + (cloud(x * 3, y * 5) - .5) * .28; CLOUD[i] = clamp((c - .5) * 5) * 255; } yield;
            return {pal, open: (x, y, k) => y > H - 1 - smooth(k) * (H + 1), paint(ix, t, p) {
                const rise = floor(p.mood * 16);
                ix.set(back);
                for (let y = 60; y < 206; y++) { const near = y > 132 ? 1 : 0, go = floor(t * (near ? 5 : 3)) + near * 90, bare = near ? 66 + abs(y - 168) ** 1.5 * .95 : 50 + abs(y - 92) * 6, row = (y + rise + near * 30 & 255) << 8; for (let x = 0; x < W; x++) { const thin = bare + 22 * wave((x + go) / 77), a = CLOUD[row | x + go & 255] - thin; if (a <= 0) continue; const i = y * W + x, low = CLOUD[(row + 768 & 65535) | x + go + 2 & 255] - thin; if (a > 14 + BAYER[(y & 3) << 2 | x & 3] * 2) ix[i] = 16 + min(12, 3 + floor(a / 25) + (low > a + 9 ? 3 : low < a - 9 ? -2 : 0)); } }
                for (let x = 15; x < 163; x++) ix[floor(line(x)) * W + x] = 112 + 7;
                for (let k = 0; k < WASH.length; k++) { const [x0, w, h, kind] = WASH[k], blow = wave(t * .16 + k * .17), at = line(x0 + w / 2); for (let j = 0; j < h; j++) { const v = j / h, off = floor(blow * 3.4 * v * v + 1.2 * wave(t * .2 + v * .5 + k * .3) * v), slim = kind === 2 ? 0 : kind === 1 ? floor(abs(v - .4) * 2) : v < .3 ? 0 : 2; for (let u = slim; u < w - slim; u++) { if (kind === 1 && j > h * .45 && abs(u - w / 2) < 1) continue; const x = x0 + u + off, y = floor(at + 1 + j + (j === h - 1 && (u + k & 3) === 0 ? 1 : 0)); if (x >= 0 && x < W && y < H) ix[y * W + x] = 112 + clamp(floor(9 - u / w * 4 + 2.4 * wave(u / w * .8 + v * .3 + t * .16 + k * .2) - v * 2 - (j < 1 ? 3 : 0)), 2, 13); } } }
                for (let i = 190 * W; i < SIZE; i++) if (near[i] !== OPEN) ix[i] = near[i];
            }};
        },

        /* The Good Room as nobody may see it: its things under sheets, the moon let in from the left. What hung on the walls has left its outline. */
        *b8(tools) {
            yield* scene.ready(tools);
            const {random, wave, BAYER} = tools, pal = palette(tools, [['#070b16', '#10202c', '#204044', '#4c7464'], .04], [['#0c0714', '#26142a', '#48223a', '#704048'], .04], [['#0b0d22', '#24284a', '#4a4c6a', '#827a78', '#c2ab88'], .074], [['#120a10', '#3c2018', '#74482a', '#a87840'], .062], [['#0c1230', '#1c2c58', '#34548a', '#6c8cb0'], .06], [['#1c1408', '#7c5c20', '#d8b45c'], .1]);
            const s = scene(tools, {eye: [0, 44, 0], mid: [90, 142], far: 190}), {cloud, grain} = s, C = [-34, 0, 292], A = [-150, 0, -290], B = [330, 0, -96];
            /* One turn of the paper's vine: no leaf sits quite where the last one did. */
            const paper = (u, y, shift) => { const n = floor(u / 26), a = part(u / 26) * 26 - 13, bow = 6 * wave(y / 62 + n * .37), stem = abs(a - bow), k = floor(y / 17 + n * .4), b = part(y / 17 + n * .4) * 17 - 8.5, dir = (k + n) & 1 ? 1 : -1, q = (a - bow) * dir, leaf = q > 0 && q < 9 + (k * 7 + n * 5) % 4 && abs(b + q * .55 - 2) < 3.4 * sin(q / 12 * PI) + .2, bloom = (k * 5 + n * 3) % 7 === 0 && hypot(q - 7, b) < 4.4 + 1.2 * cos(atan2(b, q - 7) * 5); return (bloom ? .4 - hypot(q - 7, b) * .035 : leaf ? .26 - (b + q * .55 > 2 ? .12 : 0) : stem < .9 ? .17 : 0) + shift; };
            const wallAt = (len, seed, bright, marks) => (u, v, x, y, z) => {
                const along = u * len, g = grain(along * 2, y * 2) - .5;
                if (y < 9) return 3 + lit(.16 + .4 * bright + (y > 7.6 ? .16 : y < 1 ? -.1 : 0) + g * .08); if (y < 46) { const q = part(along / 41) * 41, e = min(q - 5, 36 - q, y - 13, 41 - y); return 1 + lit(.1 + .3 * bright + (y > 43.5 ? .22 : e > 0 && e < 1.6 ? -.12 : e >= 1.6 ? .05 : 0) + g * .06); }
                const low = .13 + bright * .5 + (cloud(along + seed, y * 2) - .5) * .16 - (y - 46) * .0006;
                for (const [mu, my, mw, mh, hung] of marks) { const p = along - mu + (y - my) * (hung ? .1 : 0), q = y - my - p * (hung ? .1 : 0), e = min(mw - abs(p), mh - abs(q)); if (e > 0) return hung ? e < 3 ? 5 + lit(.28 + bright * .5 + (e < 1 ? -.14 : 0) + (q > mh - 3 ? .16 : 0)) : 0 + lit(.06 + (hypot(p / 5, (q - 2) / 7) < 1 ? .18 : 0) + (q < -5 && abs(p) < 10 + q * .2 ? .12 : 0)) : 0 + lit(paper(along, y, low) + .1 + (e < 1 ? .05 : 0)); if (hung && q > mh && q < mh + 12 && abs(abs(p) - (mh + 12 - q) * .8) < .7) return 1.3; }
                return 0 + lit(paper(along, y, low));
            };
            s.face(C, A, [0, 300, 0], wallAt(326, 11, .2, [[120, 118, 26, 32, 0]])); yield;
            s.face(C, B, [0, 300, 0], (u, v, x, y, z) => wallAt(344, 90, .42 * smooth(1.25 - hypot(u * 344 - 120, y - 96) / 150), [[72, 124, 24, 30, 1], [168, 112, 34, 26, 0]])(u, v, x, y, z)); yield;
            /* The carpet lies askew, and the light of a window lies on it. */
            const pane = (x, z) => { const u = (x + 12 + (z - 90) * .42) / 25, v = (z - 62) / 74; return u > -1 && u < 1 && v > 0 && v < 1 && abs(u) > .07 && abs(v - .5) > .035 ? 1 - v * .25 : 0; };
            s.face([-400, 0, 20], [900, 0, 0], [0, 0, 400], (u, v, x, y, z) => {
                const a = (x - 6) * .955 + (z - 165) * .297, b = (z - 165) * .955 - (x - 6) * .297, e = min(98 - abs(a), 104 - abs(b)) + 1.4 * wave(a / 37 + b / 51), light = pane(x, z), fade = clamp(1.25 - abs(z - 120) / 260), g = grain(x * 3, z * 3) - .5;
                if (e < 0) { const n = floor(x / 13), crack = abs(part(x / 13) - .5) > .465; return (light ? 4 : 3) + lit((light ? .3 + light * .3 : .1 + .16 * fade) - (crack ? .12 : 0) + (part(n * .618) - .5) * .1 + (grain(x * 2, z * .4) - .5) * .12 - (e > -4 ? .08 : 0)); }
                if (e < 3) return 1 + lit(.42 * fade + (part((a + b) / 2.2) < .4 ? -.18 : .06)); const m = hypot(a, b * 1.05), t = atan2(b, a), rose = m < 34 + 5 * cos(t * 8) ? .1 + .1 * cos(m * .55 + cos(t * 8)) : 0, vine = e < 22 ? abs(e - 12.5 - 4 * wave((abs(a) > abs(b) * .94 ? b : a) / 29)) < 1.7 ? .17 : e > 19.5 || e < 5 ? .1 : 0 : paper(a + 200, b + 200, 0) * .5;
                return light ? 4 + lit(.2 + light * .24 + rose * 1.2 + vine * 1.2 + g * .16) : 1 + lit(.14 + .2 * fade + rose + vine + g * .1);
            }); yield;
            const room = yield* s.done({bend: 1.1, steps: 9, rim: 0});
            /* Under every sheet stands something. shape: how high it is at u (-1 to 1), in parts of its height; bare(x, y): the thing itself, for the sheet slips. */
            const roll = (u, from, r) => { const d = clamp((abs(u) - from) / r); return 1 - sqrt(max(0, 1 - d * d)); }; // cloth goes round a corner, never over an edge
            const THINGS = [
                {x: 92, w: 17, top: 60, base: 178, n: 0, folds: [[-.74, .1, .16], [-.3, .3, .13], [.12, .22, .17], [.56, .12, .15], [.86, .3, .1]], relief: (u, v) => .1 * smooth(1 - abs(v - .25) / .05) * (abs(u) < .8 ? -1 : 0), shape: (u, v) => 1 - .07 * roll(u, 0, .8) - .5 * roll(u, .62, .3), waist: v => v < .23 ? .86 : .74 + .26 * smooth((v - .3) / .7), slip: 0, bare: () => 3.3},
                {x: 34, w: 37, top: 102, base: 196, n: 1, folds: [[-.9, .4, .1], [-.7, .42, .13], [-.36, .5, .14], [-.02, .56, .17], [.3, .5, .13], [.62, .42, .12], [.88, .46, .1]], relief: (u, v) => { const q = abs(u + .03); return q < .56 ? v < .5 ? .05 - .2 * smooth((v - .22) / .28) - .1 * smooth((q - .3) / .24) : .22 * smooth((v - .5) / .03) * smooth(1.1 - (v - .52) / .13) - .05 : .1 * smooth(1.2 - (v - .36) / .1) - .1 * smooth(1 - (q - .56) / .07) * (v > .4 ? 1 : 0); }, shape: u => { const q = abs(u + .03); return max(1 - .32 * roll(q, .2, .36), .62 - .22 * roll(q - .76, 0, .26)) - (q > .98 ? .2 : 0); }, waist: v => .93 + .07 * smooth((v - .5) * 2), slip: 0, bare: () => 1.4},
                {x: 149, w: 32, top: 80, base: 202, n: 2, folds: [[-.86, .1, .12], [-.52, .44, .13], [-.14, .5, .16], [.2, .47, .13], [.52, .2, .15], [.84, .34, .11]], relief: (u, v) => .15 * smooth(1 - abs(v - .43) / .06) - .11 * smooth(1 - abs(v - .55) / .09), shape: u => 1 - .16 * roll(u, .62, .36) + .012 * sin(u * 5), waist: v => .9 + .1 * smooth((v - .4) / .6), slip: .62, bare: (u, v) => 3 + lit(.46 - u * .2 - (abs(v - .045) < .012 || abs(v - .42) < .01 ? .2 : 0) + (abs(v - .06) < .008 ? .2 : 0))},
                {x: 78, w: 33, top: 180, base: 230, n: 3, folds: [[-.84, .16, .11], [-.5, .3, .14], [-.12, .34, .16], [.26, .3, .14], [.62, .24, .13], [.88, .3, .09]], relief: (u, v) => .13 * smooth(1.1 - v / .3) - .04, shape: u => .93 - .3 * roll(u, .4, .58) - .06 * cos(u * 2.6), waist: v => .88 + .12 * smooth(v * 1.3), slip: 0, bare: () => 1.4}];
            for (const o of THINGS) {
                const ow = o.wide = o.w * 2 + 18, tall = o.base - o.top, oh = o.high = tall + 22, c = scene(tools, {w: ow, h: oh}), b = scene(tools, {w: ow, h: oh}), {n} = o;
                const mid = x => (x - ow / 2 + .5) / o.w, topAt = u => 8 + tall * (1 - o.shape(clamp(u, -1, 1))), slipAt = u => o.slip ? smooth((u - .12) / .8) ** 1.4 * tall * .36 : 0; // one corner has slid down
                c.ink(0, 0, ow, oh, 10, (x, y) => {
                    const v = clamp((y - 8) / tall), u = mid(x) / o.waist(v) / (1 + .1 * smooth((v - .8) * 5)), from = topAt(u) + slipAt(u), d = y - from; if (abs(u) > 1 || d < 0) return -1;
                    let turn = 0, foot = 0; for (const [f0, start, wide] of o.folds) { const q = (u - f0 * (1 + .06 * v) - .05 * wave(v * .5 + f0)) / (wide * (.55 + .6 * v)); if (abs(q) < 2.4) { const e = Math.exp(-q * q * 1.5), k = smooth((v - start * .7) / .55); turn -= q * e * k; foot += e * k; } }
                    const hem = 8 + tall + 1 + 2.4 * foot - 5.5 * u * u; if (y > hem) return -1; // it touches the floor all along, further forward where a fold comes down
                    const over = smooth(1 - d / 9), low = smooth(1 - (hem - y) / 7);
                    return 2 + lit(.46 - .24 * u * abs(u) - .05 * u + turn * .6 + over * (.2 - .12 * u) + (d > 4 ? o.relief(u, v) : 0) - low * .13 + (y > hem - 1.4 ? .05 : 0) - smooth((abs(u) - .86) * 7) * (u > 0 ? .14 : -.02) + (o.slip && d < 3.5 && u > .15 ? .12 : 0));
                }); b.ink(0, 0, ow, oh, 10, (x, y) => { const v = clamp((y - 8) / tall), u = mid(x) / o.waist(v), d = y - topAt(u) - 1; return abs(u) > .94 || d < 0 || y > 8 + tall - 3 ? -1 : o.bare(u, v) + (d < 2 ? .2 : 0); });
                o.cloth = yield* c.done({bend: .5, steps: 9, rim: 0, dither: .35}); o.under = yield* b.done({bend: .6, steps: 7, rim: .1}); yield;
            }
            /* Where each stands, the floor is darker, away from the moon. */
            for (const o of THINGS) for (let y = o.base - 9; y < min(H, o.base + 13); y++) for (let x = 0; x < W; x++) { const q = hypot((x - o.x - 9 - (y - o.base) * .5) / (o.w + 9), (y - o.base - 1) / 11), i = y * W + x, c = room[i]; if (q < 1 && y > 168 + (x - 72) * .1) room[i] = (c & 240) + max(1, (c & 15) - (q < .82 ? 5 : 3)); }
            return {pal,
                open: (x, y, k) => y < smooth(k) * 300 - 14 * (1 + wave(x / 44 + .1)) - 4 * (1 + wave(x / 13)), // a sheet is drawn over the picture
                paint(ix, t, p) {
                    ix.set(room); const lift = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 2 - 1) : 0, odd = clamp(p.mood - 1);
                    for (const o of THINGS) {
                        const {n, wide, high, cloth, under} = o, tall = o.base - o.top, down = smooth(p.down * 1.6 - n * .15), slip = clamp(p.mood) * (1 - down) * (n === 3 ? 12 : 21), up = lift && n === (p.side < 0 ? 1 : 2) ? lift : 0, left = o.x - (wide >> 1);
                        for (let a = 0; a < wide; a++) {
                            const x = left + a; if (x < 0 || x >= W) continue; const u = (a - wide / 2) / o.w, breath = 1.2 * wave(t * .09 + n * .3 + u * .12) + odd * 7 * max(0, wave(u * .9 + t * .06 + n * .2)), size = (1 - down * .86) * (1 + breath / tall), bare = u > .1 ? slip * smooth((u - .1) * 1.5) : slip * .12, hem = up * 24 * max(0, 1 - abs(u + p.side * .2) * 1.35);
                            for (let y = max(0, floor(o.base - tall * size - 9)); y < min(H, o.base + 11); y++) {
                                const from = floor(8 + tall - (o.base - y) / size), i = y * W + x; if (from < 0 || from >= high) continue; const f = from * wide + a, c = from - bare < 0 ? OPEN : cloth[(from - floor(bare)) * wide + a], low = y > o.base - hem + 2 * wave(a / 15);
                                if (low) { if (c !== OPEN) ix[i] = y < o.base - hem + 4 ? 32 + 2 : 32; } else if (c !== OPEN) ix[i] = c; else if (!down && under[f] !== OPEN && (bare > .5 || o.slip)) ix[i] = under[f];
                            }
                        }
                        if (odd > .1 && !down) for (let s = -1; s < 2; s += 2) { const ex = floor(o.x + s * 6 + 2 * wave(t * .03 + n * .2)), ey = floor(o.top + 27 + n * 3), open = odd * 3; for (let y = -3; y < 4; y++) for (let x = -4; x < 5; x++) if ((x / 4.5) ** 2 + (y / open) ** 2 < 1) ix[(ey + y) * W + clamp(ex + x, 0, W - 1)] = abs(x) < 2 && abs(y) < 2 ? 33 : 35; } // that is no furniture
                    }
                }};
        }
    };
    /* The wallpaper of Room Tone, 256 x 256, without an end in any direction: two old climbers, every leaf and bloom drawn for its own spot.
       front: ramps 0 to 3 (paper, leaves, gold, blooms), OPEN where the layer behind shows, SHADE where a leaf throws its shadow on it. */
    const SHADE = 254;
    function* paper(tools, seed) {
        yield* scene.ready(tools); const {random, noise, BAYER} = tools, N = 256, next = random(seed), soft = yield* tools.noising(seed + 5, 6, 3), front = new Uint8Array(N * N).fill(OPEN), back = new Uint8Array(N * N);
        const g = (x, y) => soft[(y & 255) << 8 | x & 255] / 255, tone = (v, x, y) => { const t = clamp(v + (g(x * 3, y * 3) - .5) * .13) * 8, f = t - floor(t); return min(15, floor((floor(t) + (f > .55 || f > .46 && (x + y & 1) ? 1 : 0)) * 15 / 8 + .5)); };
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) back[y << 8 | x] = max(1, tone(.17 + .16 * g(x, y) + (g(x * 9, y) - .5) * .07, x, y));
        /* Everything grows along a bent line from (x, y) in the direction a: along it p from 0 to long, across it q. */
        const stamp = (to, x, y, r, fn) => { for (let j = floor(y - r); j <= y + r; j++) for (let i = floor(x - r); i <= x + r; i++) { const v = fn(i - x, j - y, i, j); if (v !== undefined && v >= 0) to[(j & 255) << 8 | i & 255] = v; } };
        const leaf = (to, x, y, a, long, wide, curl, bank, light, teeth) => { const c = cos(a), s = sin(a), n = next() * 9, side = -s * .7 - c * -.7 > 0 ? 1 : -1; // which half looks up to the light
            stamp(to, x, y, long * 1.15, (u, v, i, j) => { const p = (u * c + v * s) / long; if (p < 0 || p > 1) return; const q = v * c - u * s - curl * long * p * p, half = wide * sin(PI * p ** .72) * (1 + (teeth ? .16 * sin(p * long * 1.15 + n) : 0)), e = half - abs(q); if (e < 0) return; if (abs(q) < .55 && p < .9) return bank + tone(light + .3, i, j);
                const vein = teeth && abs(part((p * long - abs(q) * .8) / 5.2) - .5) < .09 && e > 1.2, up = q * side < 0; return bank + max(1, tone(light + (up ? .17 : -.1) + (e < 1 ? up ? .16 : -.2 : 0) - (vein ? .13 : 0) - p * .1 - (abs(q) < 1.6 ? .05 : 0), i, j)); }); };
        const bloom = (x, y, r, kind) => { const turn = next() * 6; for (let ring = 0; ring < 3; ring++) { const count = [7, 6, 4][ring], far = r * [.62, .36, .1][ring]; for (let k = 0; k < count; k++) { const a = turn + ring * .5 + (k + (next() - .5) * .35) / count * TAU, size = r * [.5, .4, .3][ring] * (.85 + next() * .3), px = x + cos(a) * far, py = y + sin(a) * far * .9; // petals lie over each other from the outside in
            stamp(front, px, py, size + 1, (u, v, i, j) => { const d = hypot(u * (1 + .15 * cos(a)), v * (1.06 + .15 * sin(a))) + .7 * sin(atan2(v, u) * 5 + k); if (d > size) return; return 48 + max(1, tone(.34 + ring * .1 - (u * .5 + v * .7) / size * .24 + (size - d < 1.1 ? u + v < 0 ? .22 : -.24 : 0) - (abs(u * sin(a) - v * cos(a)) < .5 && d < size * .7 ? .1 : 0), i, j)); }); } }
            stamp(front, x, y, r * .24, (u, v, i, j) => hypot(u, v) < r * .22 ? 32 + tone(.62 - (u + v) / r * 1.6 - (i * 7 + j * 5) % 3 * .1, i, j) : undefined);
            if (kind) for (const [u, v] of [[-3, -2], [3, -3], [-3, -1], [3, -2], [-1, 4], [0, 4], [1, 4], [2, 3]]) front[(floor(y + v) & 255) << 8 | floor(x + u) & 255] = 49; }; // nearly a face
        const bud = (x, y, a, r) => { leaf(front, x, y, a - .35, r * 1.7, r * .5, .1, 16, .4, 0); leaf(front, x, y, a + .35, r * 1.7, r * .5, -.1, 16, .3, 0); leaf(front, x + cos(a) * r * .6, y + sin(a) * r * .6, a, r * 1.8, r * .62, 0, 48, .46, 0); };
        const climber = (at, y) => { const [x0, wide, p, sway] = at; return x0 + wide * sin(y / N * TAU + p) + sway * sin(y / N * TAU * 3 + p * 2); };
        /* Behind: the same plant further in, only shadows of leaves. */
        for (let k = 0; k < 46; k++) { const x = next() * N, y = next() * N, a = next() * TAU; leaf(back, x, y, a, 20 + next() * 22, 5 + next() * 5, (next() - .5) * .6, 0, .34 + next() * .1, 1); if (!(k & 7)) yield; }
        const TWO = [[62, 25, .4, 5], [190, 28, 2.5, 6]];
        TWO.forEach((at, n) => { for (let y = 0; y < N; y += .5) { const x = climber(at, y), w = 1.5 + .7 * sin(y / 19 + n); for (let q = -w; q <= w; q += .5) front[(floor(y) & 255) << 8 | floor(x + q) & 255] = 32 + max(2, tone(.4 - q * .15 + (g(y * 6, n * 50) - .5) * .4, floor(x + q), floor(y))); } }); yield;
        /* Its leaves, by turns to both sides, never two alike. */
        for (let n = 0; n < 2; n++) for (let k = 0; k < 13; k++) {
            const y = k * N / 13 + next() * 9, x = climber(TWO[n], y), dir = k & 1 ? 1 : -1, a = dir > 0 ? -.55 + next() * .9 : PI + .55 - next() * .9, long = 25 + next() * 17, stalk = 5 + next() * 7;
            for (let p = 0; p < stalk; p += .5) front[(floor(y + sin(a) * p + p * p * .02) & 255) << 8 | floor(x + cos(a) * p) & 255] = 38; leaf(front, x + cos(a) * stalk, y + sin(a) * stalk, a, long, 7 + next() * 4.5, (next() - .5) * .75, 16, .36 + next() * .1, 1);
            if (k % 3 === 1) leaf(front, x, y + 4, a + dir * .9, 14 + next() * 7, 4.5, dir * .3, 16, .3, 0); if (k % 4 === 2) bud(x + dir * 6, y - 8, -PI / 2 + dir * .7, 5 + next() * 2); yield;
        }
        [[38, 38, 17], [97, 118, 13], [30, 196, 14], [168, 74, 15], [228, 20, 12], [222, 152, 18], [150, 222, 14], [98, 246, 11]].forEach(([x, y, r], k) => bloom(x, y, r, k === 5)); yield;
        /* A tendril here and there, and gold dust where the printer was generous. */
        for (let k = 0; k < 9; k++) { const y0 = next() * N, n = k & 1, x0 = climber(TWO[n], y0), dir = next() < .5 ? 1 : -1; for (let p = 0; p < 1; p += .012) { const r = 9 * (1 - p) + 1, a = p * 9; front[(floor(y0 - p * 16 + sin(a) * r * .8) & 255) << 8 | floor(x0 + dir * (p * 20 + cos(a) * r * .5)) & 255] = 41; } }
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y << 8 | x; if (front[i] === OPEN) for (const [u, v] of [[2, 2], [2, 3], [1, 2], [3, 3], [1, 1], [3, 4]]) { const c = front[(y - v & 255) << 8 | x - u & 255]; if (c !== OPEN && c !== SHADE) { front[i] = SHADE; break; } } }
        return {front, back};
    }
    /* What hangs on it. The frames are carved, and whoever sat in them has stepped out, all but one. */
    function picture(k, hw, hh) {
        const w = hw * 2 + 7, h = hh * 2 + 7, to = new Uint8Array(w * h).fill(OPEN), oval = k === 1 || k === 4;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const u = x - hw - 3, v = y - hh - 3, a = atan2(v / hh, u / hw), e = oval ? (1 - hypot(u / hw, v / hh)) * min(hw, hh) + .7 * abs(sin(a * 6)) : min(hw - abs(u), hh - abs(v)) - (min(hw - abs(u), hh - abs(v)) < 1.4 && hypot(hw - abs(u), hh - abs(v)) < 2 ? 2 : 0), knob = hypot(u, v + hh - 1) < 4 || !oval && hypot(abs(u) - hw + 1, abs(v) - hh + 1) < 3.2; let c = OPEN;
            if (e >= 4) { // the painting, dark with age
                const g = part(sin(x * 12.9 + y * 78.2) * 437.5) * .08, dim = .2 - hypot(u / hw, v / hh) * .1 + g; let l = dim;
                if (k === 0) l = v > 5 ? .3 + g - (v - 5) * .012 : abs(u + 1) < 5 && v > -7 ? .62 - abs(u + 2) * .05 : v > 0 && abs(u + 1) < 7 ? .5 : dim; // a chair
                else if (k === 1) l = v > 2 + 2.5 * sin(u / 5) ? .42 - (v - 2) * .02 - (abs(u - 1 - 3 * sin(v / 4)) < 1 + (v - 2) * .16 ? -.3 : 0) : hypot(u - 4, v + 6) < 2.6 ? .95 : .26 + (v + hh) * .008; // a way over the hills
                else if (k === 2) { const r = hypot(u / 5, (v + 3) / 6.5); l = r < 1 ? abs(abs(u) - 2) < 1 && v > -5 && v < -2 ? .02 : .72 - (u + v) * .025 : v > 4 && abs(u) < 5 + (v - 4) * .75 ? .42 - u * .02 : dim; } // the one who stayed
                else if (k === 3) l = abs(u) < 1 && v > -9 ? .6 : v > -10 && v < -6 && abs(u) < 5 - (v + 10) * .4 ? .74 : hypot(u, (v - 9) * 2) < 6 ? .4 : v > 9 ? .3 + g : dim; // a stand, with a hat
                else l = v > 6 ? .34 + g : hypot(u + 1, v - 3) < 4 ? .66 - (u + v) * .03 : abs(u + 1 - (v + 8) * .3) < .8 && v > -8 && v < 0 ? .5 : hypot(u - 1.5, v + 8) < 2.5 ? .8 : dim; // one flower in a jug
                c = 48 + max(1, floor(clamp(l) * 15));
            } else if (e >= 0 || knob) c = 32 + max(1, floor(clamp(knob ? .62 - (u / hw + v / hh) * .16 : e < 1 ? .2 : e < 3 ? .58 - (u / hw * .7 + v / hh) * .24 + (part((x + y) / 4) < .3 ? -.14 : 0) : .1) * 15));
            to[y * w + x] = c;
        }
        return {w, h, to};
    }
    return {ART, paper, picture, SHADE, OPEN, W, H, SIZE, clamp, smooth, part, lit, palette, apart};
});

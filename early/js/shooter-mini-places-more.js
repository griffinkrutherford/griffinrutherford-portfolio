/*
 * The rooms of the small bosses of worlds 4 to 9, made like those of shooter-mini-places.js and with its tools.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-mini-places.js')); else root.ShooterMiniPlacesMore = make(root.ShooterMiniPlaces);
})(typeof self !== 'undefined' ? self : this, function (first) {
    'use strict';
    const {kit, clamp, smooth, part} = first;
    const W = 180, H = 270, IDS = ['can', 'snail', 'trio', 'crow', 'candles', 'lift', 'slinky', 'organ', 'gargoyle', 'scissors', 'cushion', 'zipper', 'spool', 'spot', 'bags', 'puppet', 'cuckoo', 'umbrella', 'cloche', 'dolls', 'teeth', 'pill', 'gum', 'tail'];
    const {floor, abs, sin, cos, min, max, sqrt, round, atan2} = Math, PI = Math.PI, TAU = PI * 2, hypot = (x, y) => sqrt(x * x + y * y);

    function rooms(tools) {
        const {wave, random, BAYER} = tools, {tone, wall, dot, box, cord, round0, palette, grain, cloud, iris, down, apart} = kit(tools);
        const up = (x, y, k) => y > H - 1 - smooth(k) * (H + 1), dots = (x, y) => BAYER[(y & 3) << 2 | x & 3] / 16;
        return {
            /* Daily Duty: a greenhouse. What stands on the shelves is well looked after, and grows. */
            can() {
                const pal = palette([0, 24, ['#08161c', '#12303a', '#24525a'], .05], [24, 16, ['#0c1410', '#24382c', '#48604a'], .06], [40, 16, ['#2a120c', '#6c3020', '#a85a38'], .08], [56, 24, ['#0c2410', '#22562a', '#5c9c48'], .09], [80, 8, ['#70304c', '#d880a0'], .11]), next = random(51);
                const back = wall((x, y) => { const s = [116, 196].find(s => y >= s && y < s + 6); if (s) return y === s ? 38 : 30; if (y > 252) return tone(24, 16, .3 + .3 * grain(x, y), x, y); if (x % 36 < 3 || y % 58 < 3) return x % 36 < 1 || y % 58 < 1 ? 36 : 28; const shine = part((x + y) / 90); return tone(0, 24, .3 + .2 * cloud(x, y) + (shine < .12 ? .22 : 0) - y / 1400, x, y); });
                const pots = []; for (const y of [116, 196, 252]) for (let x = 14; x < 172; x += 31) pots.push({x: x + floor(next() * 7), y, w: 8 + floor(next() * 3), tall: 14 + next() * 14, lean: next() - .5, bud: next() < .5, n: pots.length});
                for (const o of pots) for (let j = 0; j < 13; j++) { const w = o.w - (j > 9 ? 2 : j > 3 ? 1 : 0) + (j < 3 ? 1 : 0); for (let x = -w; x <= w; x++) dot(back, o.x + x, o.y - 13 + j, tone(40, 16, .7 - (x + w) / w * .28 - (j === 3 ? .25 : 0), o.x + x, j)); }
                return {pal, open: up, paint(ix, t, p) {
                    ix.set(back);
                    for (const o of pots) { const tall = o.tall * (1 + .45 * p.mood), sway = 2 * wave(t * .13 + o.n * .21); for (let j = 0; j < tall; j++) { const q = j / tall, x = o.x + (o.lean * 14 + sway) * q * q; box(ix, x, o.y - 14 - j, 2, 1, 66); if (j % 6 === 4) { const s = j / 6 & 1 ? 1 : -1; for (let i = 1; i < 8 - q * 3; i++) box(ix, x + s * i, o.y - 14 - j - floor(i * .6), 1, i > 5 ? 1 : 2, 60 + (i & 3) * 3 + (s > 0 ? 6 : 0)); } }
                        if (o.bud) round0(ix, o.x + o.lean * 14 + sway, o.y - 15 - tall, 1.5 + p.mood * 1.6, (d, u, v) => 85 - clamp(floor(u + v), -2, 4)); }
                }};
            },
            /* No Rush: on a leaf. There was more of it yesterday. */
            snail() {
                const pal = palette([0, 40, ['#06180c', '#123c1c', '#2c6428', '#5c8c34'], .066], [40, 8, ['#2c4a1c', '#7ca848'], .09], [48, 16, ['#100a08', '#2a1c14', '#46301f'], .035], [64, 16, ['#103c3c', '#4c9c94', '#c0f0e0'], .111]), next = random(52);
                const holes = Array.from({length: 17}, (_, n) => ({x: n % 2 ? 158 - next() * 34 : 22 + next() * 34, y: 20 + n * 15, r: 7 + next() * 9, at: n * 5 % 17 / 17})), drops = Array.from({length: 14}, () => ({x: 12 + next() * 156, y: 12 + next() * 246, r: 2 + next() * 3}));
                const vein = (x, y) => { const u = abs(x - 90 - 10 * sin(y / 70)), v = part((y + u * .75) / 38), side = v * 38; return u < 3.5 - y / 130 ? 2 : side < 2 && u > 3 ? 1 : 0; };
                const back = wall((x, y) => { const n = vein(x, y); if (n) return n > 1 ? 46 : 42; const u = abs(x - 90 - 10 * sin(y / 70)), v = part((y + u * .75) / 38); return tone(0, 40, .28 + .3 * sin(v * PI) + .16 * grain(x, y) - u / 500, x, y); }), soil = wall((x, y) => tone(48, 16, .2 + .7 * grain(x * 2, y * 2), x, y));
                return {pal, open: iris, paint(ix, t, p) {
                    ix.set(back);
                    for (const o of holes) { const r = o.r * clamp(p.mood * .7 + .35 - o.at * .9); if (r > 1) round0(ix, o.x, o.y, r + 1.5, (d, u, v, x, y) => d + 1.6 * sin(atan2(v, u) * 5) > r ? 6 : soil[y * W + x]); }
                    for (const o of drops) round0(ix, o.x, o.y + (t * 1.5) % 9, o.r, (d, u, v) => 64 + clamp(floor(5 + (u + v) * 1.2 + (hypot(u + o.r * .4, v + o.r * .4) < 1.1 ? 9 : 0)), 0, 15));
                }};
            },
            /* Full House: a garden in a bottle. */
            trio() {
                const pal = palette([0, 24, ['#0a1020', '#18263c', '#2c4258'], .04], [24, 32, ['#0a2016', '#1c4a2c', '#4a7c3c', '#8ca85c'], .08], [56, 24, ['#1c1410', '#4c3828', '#84684c', '#b09878'], .08], [80, 8, ['#406070', '#a0c8d0'], .111]);
                const edge = y => y < 34 ? 46 : y < 66 ? 46 + 36 * smooth((y - 34) / 32) : 82, layer = (x, y) => y + 4 * sin(x / 21) + 2 * sin(x / 8 + 1);
                const back = wall((x, y) => { const u = abs(x - 89.5), e = edge(y); if (u > e) return tone(0, 24, .3 + .35 * grain(x >> 2, y * 3) - y / 700, x, y); if (u > e - 2) return 83; if (y > 262) return 82; const v = layer(x, y); if (v > 248) return tone(56, 24, part(x / 7 + (y >> 2 & 1) * .5) < .2 || y % 5 < 1 ? .1 : .4 + .4 * grain(x * 3, y * 3), x, y); if (v > 236) return tone(56, 24, .75, x, y); if (v > 212) return tone(56, 24, .12 + .15 * grain(x * 2, y), x, y);
                    const mossy = 212 - 14 * abs(sin(x / 17)) - 9 * abs(sin(x / 9 + 2)); if (y > mossy) return tone(24, 32, .2 + (y - mossy) / 60 + .3 * grain(x * 3, y * 3), x, y); return tone(24, 32, .02 + .1 * cloud(x, y) + y / 1700, x, y); });
                return {pal, open: up, paint(ix, t, p) {
                    ix.set(back);
                    for (let n = 0; n < 9; n++) { const x0 = 18 + n * 18, tall = 26 + n * 37 % 30 + p.mood * 26, turn = n & 1 ? 1 : -1; for (let j = 0; j < tall; j++) { const q = j / tall, x = x0 + turn * 9 * q * q + 1.5 * wave(t * .1 + n * .3) * q, y = 206 - j, leaf = 7 * (1 - q); dot(ix, x, y, 46); if (j % 3 === 0) for (let i = 1; i < leaf; i++) { dot(ix, x + i, y - i * .5, 40 - (n % 3) * 3); dot(ix, x - i, y - i * .5, 36 - (n % 3) * 3); } } }
                    for (let y = 70; y < 200; y++) if (y % 23 > 3) { dot(ix, 15 + sin(y / 40) * 2, y, 86); dot(ix, 16 + sin(y / 40) * 2, y, 84); } // light on the glass
                    for (let n = 0; n < 8; n++) { const y = 60 + (n * 47 + t * 5) % 140; dot(ix, 12 + n * 21, y, 87); }
                }};
            },
            /* Day Shift: a field after the harvest. The birds never minded. */
            crow() {
                const pal = palette([0, 32, ['#141230', '#38264e', '#7c4454', '#c07848'], .075], [32, 32, ['#1c1208', '#4a3214', '#84602a', '#b89048'], .07], [64, 8, ['#0a0810', '#221a28'], .02], [72, 8, ['#c07040', '#f0c070'], .111]), next = random(54);
                const back = wall((x, y) => { const sun = hypot(x - 132, (y - 112) * 1.05), hill = 118 + 5 * sin(x / 31) + 2 * sin(x / 11); if (y < hill) { if (sun < 19) return y % 5 < (y - 96) / 9 ? 72 : 77; return tone(0, 32, .12 + y / 150 + .16 * cloud(x * 2, y * 5) + max(0, .2 - sun / 300), x, y); } if (y < hill + 2) return 65; const z = y - hill + 7, row = part((x - 90) / z * 1.9), stub = part((x * 3 + y * 7) / 11 + grain(x, y)); return tone(32, 32, .2 + .35 * abs(row - .5) * 2 + min(.2, z / 700) + (stub < .16 && z > 24 ? .24 : 0) - .1 * grain(x, y), x, y); });
                for (const x of [6, 48, 90, 132, 174]) box(back, x, 122, 4, 28, 68); for (const y of [128, 139]) box(back, 0, y, W, 2, 67);
                for (const [x, y, s] of [[26, 184, 9], [152, 176, 8], [150, 236, 14]]) for (let j = -s; j <= s * .8; j++) for (let i = -s; i <= s; i++) if (hypot(i, j * 1.15) < s) dot(back, x + i, y + j, tone(32, 32, .72 - (i + j) / s * .22 - (floor(hypot(i, j)) % 3 < 1 ? .2 : 0), x + i, y + j));
                const birds = Array.from({length: 9}, (_, n) => ({x: 10 + n * 20, y: 119 + next() * 2, v: 9 + next() * 9, at: n * 4 % 9 / 9 * 1.9}));
                return {pal, open: (x, y, k) => x < smooth(k) * (W + 1), paint(ix, t, p) {
                    ix.set(back);
                    for (const o of birds) { const off = clamp(p.mood - o.at + p.down); if (!off) { box(ix, o.x, o.y, 5, 4, 64); box(ix, o.x + 4, o.y - 2, 3, 3, 64); continue; } const x = o.x + off * 60, y = o.y - off * 95, w = 5, beat = round(2 * wave(t * .9 + o.v)); if (y < 4) continue; for (let i = 0; i < w; i++) { dot(ix, x + i, y - i * .4 * beat, 64); dot(ix, x - i, y - i * .4 * beat, 64); } box(ix, x - 1, y, 3, 2, 64); }
                }};
            },
            /* Low Light: a vault under the church. The niches hold what is left of the last candles. */
            candles() {
                const pal = palette([0, 32, ['#0c0a14', '#221c30', '#3e3448', '#5c4c58'], .045], [32, 24, ['#2a1408', '#7a4014', '#d08830'], .1], [56, 8, ['#584c40', '#a89878'], .09], [64, 8, ['#f0a030', '#fff0b0'], .111]), niches = []; for (const y of [66, 146, 226]) for (const x of [24, 90, 156]) niches.push({x, y, n: niches.length});
                const back = wall((x, y) => { for (const o of niches) { const u = abs(x - o.x), v = y - o.y; if (u < 17 && v < 24 && v > -12 - sqrt(max(0, 289 - u * u))) return u > 14 || v > 20 || v < -9 - sqrt(max(0, 196 - u * u)) ? tone(0, 32, .85 - u / 60, x, y) : tone(0, 32, .05, x, y); } const row = floor(y / 11), a = (x + (row & 1) * 11) % 22; return a < 1 || y % 11 < 1 ? 3 : tone(0, 32, .35 + .3 * grain(x, y) + ((floor((x + (row & 1) * 11) / 22) * 7 + row * 3) % 5) * .035, x, y); });
                return {pal, open: down, paint(ix, t, p) {
                    ix.set(back);
                    for (const o of niches) { const tall = 15 - o.n * 5 % 7 - p.mood * 2, y = o.y + 20 - tall, lit = o.n * 4 % 9 >= p.mood * 2 && !p.down, r = 26 + 1.5 * wave(t * .5 + o.n * .37); if (lit) round0(ix, o.x, y - 5, r, (d, u, v, x, yy) => { const c = ix[yy * W + x]; return c < 32 ? tone(32, 24, (1 - d / r) * .6 + c / 130, x, yy) : -1; });
                        for (let j = 0; j < tall; j++) box(ix, o.x - 3, y + j, 7, 1, j < 2 ? 62 : 59 - (j & 1)); box(ix, o.x + 2, y + 2, 2, 5, 61); if (lit) { box(ix, o.x - 1, y - 6, 3, 5, 66); box(ix, o.x, y - 8 + round(wave(t * .7 + o.n)), 1, 6, 71); } }
                }};
            },
            /* Wrong Floor: in the shaft. It stops where it likes. */
            lift() {
                const pal = palette([0, 32, ['#0a0c10', '#1c2228', '#363c42', '#50565a'], .045], [32, 16, ['#30200c', '#8c6428', '#d8b060'], .1], [48, 16, ['#121418', '#4c545c', '#a0a8ac'], .09], [64, 8, ['#4a1810', '#c85030'], .09]), PART = 96, DIGITS = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71122', '75757', '75717'];
                const strip = new Uint8Array(W * PART); for (let y = 0; y < PART; y++) for (let x = 0; x < W; x++) { const door = x > 46 && x < 134 && y > 18 && y < 88, u = x - 90, brick = y % 12 < 1 || (x + (floor(y / 12) & 1) * 9) % 18 < 1; strip[y * W + x] = y > 89 ? tone(48, 16, y < 91 ? .7 : .25, x, y) : door ? (x < 49 || x > 131 || y < 21 ? tone(32, 16, .5, x, y) : abs(u) < 1 ? 1 : (abs(u) % 10 < 1 ? 36 : (abs(u) + y) % 20 < 1 || (abs(u) - y + 200) % 20 < 1 ? 35 : tone(0, 32, .14, x, y))) : tone(0, 32, brick ? .12 : .42 + .22 * grain(x, y), x, y); }
                return {pal, open: apart, paint(ix, t, p) {
                    const at = t * (9 + 5 * p.mood), go = floor(at);
                    for (let y = 0, i = 0; y < H; y++) { const v = ((y + go) % PART + PART) % PART; for (let x = 0; x < W; x++, i++) ix[i] = strip[v * W + x]; }
                    for (let k = -1; k < 4; k++) { const y = k * PART - go % PART, n = ((floor(go / PART) + k) % 10 + 10) % 10; if (y > H) continue; box(ix, 81, y + 2, 18, 13, 34); box(ix, 82, y + 3, 16, 11, 1); [...DIGITS[n]].forEach((bits, j) => { for (let i = 0; i < 3; i++) if (bits >> 2 - i & 1) box(ix, 87 + i * 2, y + 4 + j * 2, 2, 2, 70); }); }
                    for (const x of [14, 163]) { box(ix, x, 0, 4, H, 52); box(ix, x, 0, 1, H, 60); } for (const x of [27, 31, 149, 153]) for (let y = 0; y < H; y++) dot(ix, x, y, y + go & 2 ? 58 : 50);
                }};
            },
            /* Going Down: a stairwell from the very top. */
            slinky() {
                const pal = palette([0, 40, ['#0c0a1c', '#241c40', '#4c3860', '#80587c'], .06], [40, 16, ['#2c1408', '#7c4418', '#c48438'], .1], [56, 16, ['#3a0c18', '#7c2434', '#b04850'], .07]), polar = new Float32Array(W * H * 2); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { polar[i * 2] = hypot(x - 90, (y - 135) * .82); polar[i * 2 + 1] = atan2((y - 135) * .82, x - 90) / TAU + .5; }
                return {pal, open: iris, paint(ix, t, p) {
                    const turn = t * .012 + p.mood * .05;
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        const r = polar[i * 2], a = polar[i * 2 + 1]; if (r < 9) { ix[i] = tone(0, 40, .02 + (9 - r) * .012, x, y); continue; }
                        const wind = Math.log(r / 9) / .62 - a - turn, ring = floor(wind), q = wind - ring, deep = min(1, r / 130), step = part((a + ring) * 14), n = floor((a + ring) * 14) & 1;
                        ix[i] = q < .07 ? 46 + floor(deep * 8) : q < .11 ? 2 : q > .93 ? 4 : q > .36 && q < .7 ? tone(56, 16, .15 + deep * .6 - (step < .12 ? .25 : 0) + n * .08, x, y) : tone(0, 40, .1 + deep * .55 - (step < .12 ? .16 : 0) + n * .1 + .08 * grain(x, y), x, y);
                    }
                }};
            },
            /* Sunday Best: the front of the organ. The pipes that sound shiver a little. */
            organ() {
                const pal = palette([0, 32, ['#0c0e18', '#2c3040', '#646878', '#a8a8ac'], .08], [32, 24, ['#1c0c08', '#4a2414', '#844a28'], .06], [56, 8, ['#8c6420', '#e8c068'], .11]), pipes = [];
                for (let n = 0, x = 6; x < 172; n++) { const far = abs(x - 86) / 86, tower = far < .22 || far > .72, w = tower ? 13 : 8; pipes.push({x, w, top: far < .22 ? 18 + far * 60 : far > .72 ? 34 + (1 - far) * 50 : 78 - 30 * sin((far - .22) * 6.3), mouth: tower ? 176 : 158, n}); x += w + 1; }
                const back = wall((x, y) => y > 216 ? tone(32, 24, y < 220 ? .9 : (x - 6) % 42 < 3 || y > 262 || y < 226 ? .6 : .3 + .2 * grain(x >> 2, y), x, y) : tone(32, 24, .1 + .16 * grain(x, y >> 2), x, y)); for (let x = 0; x < W; x++) { box(back, x, 8 + 5 * abs(sin(x / 9)), 1, 4, 58); dot(back, x, 217, 62); }
                return {pal, open: up, paint(ix, t, p) {
                    ix.set(back); const now = floor(t * (2 + p.mood));
                    for (const o of pipes) { const sounds = (o.n * 7 + now * 5) % 11 < 1 + p.mood * 1.5, off = sounds ? round(wave(t * 3 + o.n)) : 0; for (let y = floor(o.top); y < 216; y++) { const foot = y > o.mouth + 6 ? (y - o.mouth - 6) / (210 - o.mouth) * o.w * .36 : 0; for (let i = floor(foot); i < o.w - foot; i++) { const q = (i + .5) / o.w, v = y - o.mouth; dot(ix, o.x + i + off, y, v > -5 && v < 3 && q > .2 && q < .8 ? (sounds ? 60 : 1) : v === 3 || y === floor(o.top) ? 57 : tone(0, 32, .12 + .8 * max(0, sin((q * .9 + .12) * PI)) ** 2 * (1 - abs(q - .35)), o.x + i, y)); } } }
                }};
            },
            /* Sore Point: the button drawer. */
            cushion() {
                const pal = palette([0, 24, ['#1c0e0a', '#44261a', '#74482e'], .055], [24, 16, ['#3c0c1c', '#8c2c44', '#d86c7c'], .08], [40, 16, ['#0c2838', '#2c6480', '#78b0c0'], .08], [56, 16, ['#3c2c0c', '#8c6c24', '#d8b45c'], .08], [72, 16, ['#201838', '#54448c', '#9c8cc8'], .08]), next = random(61), CELL = 45;
                const many = Array.from({length: 24}, (_, n) => ({x: n % 4 * CELL + CELL / 2, y: floor(n / 4) * CELL + CELL / 2, hue: [24, 40, 56, 72][(n * 3 + floor(n / 4)) % 4], own: Array.from({length: 5}, () => ({x: (next() - .5) * 21, y: (next() - .5) * 21, r: 5 + next() * 5, four: next() < .5, turn: next() * 3}))}));
                const back = wall((x, y) => { const u = x % CELL, v = y % CELL; if (u < 3 || v < 3) return tone(0, 24, u < 1 || v < 1 ? .95 : .6 + .3 * grain(x, y), x, y); return tone(0, 24, .1 + (u < 7 || v < 7 ? 0 : .13) + .1 * grain(x, y), x, y); });
                return {pal, open: (x, y, k) => x > W - 1 - smooth(k) * (W + 1), paint(ix, t, p) {
                    ix.set(back);
                    many.forEach((c, n) => { const hop = (n * 5 + floor(t * 1.5)) % 23 < p.mood * 2 ? 2 * abs(wave(t * .75)) : 0; for (const o of c.own) { const x = c.x + o.x + 1, y = c.y + o.y + 1 - hop, r = o.r; round0(ix, x, y, r, (d, u, v) => { if (hypot(abs(u * cos(o.turn) + v * sin(o.turn)) - 1.7, o.four ? abs(v * cos(o.turn) - u * sin(o.turn)) - 1.7 : v * cos(o.turn) - u * sin(o.turn)) < 1) return 2; return c.hue + clamp(floor((d > r - 1.7 ? 8 : 5) - (u + v) * .7), 1, 13); }); } });
                }};
            },
            /* Halfway: a pair of jeans, near enough to count the threads. */
            zipper() {
                const pal = palette([0, 40, ['#0a1224', '#182c50', '#2c4c78', '#4c74a0'], .06], [40, 8, ['#704010', '#d89040'], .1], [48, 16, ['#241810', '#70502c', '#c8a068'], .09], [64, 8, ['#4c1410', '#8c3424'], .05]);
                const seams = [], line = (x, y) => seams.push([x, y]); for (let y = 0; y < H; y++) { line(100 + (y > 170 ? 0 : 0), y); line(106, y); } for (let x = 0; x < 62; x++) for (const d of [0, 6]) { line(x, 54 + sqrt(max(0, 3844 - (62 - x) ** 2)) * .62 + d - 12); line(179 - x, 54 + sqrt(max(0, 3844 - (62 - x) ** 2)) * .62 + d - 12); } for (let x = 0; x < W; x++) { line(x, 9); line(x, 26); }
                const back = wall((x, y) => { const twill = (x + y * 2) % 5 < 2, edge = abs(x - 109) < 1 || abs(y - 29) < 1; return tone(0, 40, .3 + (twill ? .13 : 0) + .2 * cloud(x * 2, y) + .12 * grain(x * 3, y * 3) - (edge ? .25 : 0) + (y < 29 ? .08 : 0), x, y); });
                for (const x of [22, 62, 118, 158]) { box(back, x - 5, 3, 10, 31, 9); for (let y = 3; y < 34; y++) if (y % 4 < 3) { dot(back, x - 4, y, 44); dot(back, x + 4, y, 44); } } for (const [x, y] of [[8, 50], [60, 46], [172, 50], [120, 46]]) round0(back, x, y, 3, (d, u, v) => 56 - floor(u + v) * 2); box(back, 132, 214, 38, 24, 65); box(back, 133, 215, 36, 22, 68); for (let x = 0; x < 28; x++) if (x % 7 < 5) { box(back, 137 + x, 221, 1, 2, 46); if (x < 20) box(back, 137 + x, 228, 1, 2, 46); }
                return {pal, open: apart, paint(ix, t, p) { ix.set(back); const gone = p.mood * .3, lift = wave(t * .15); seams.forEach(([x, y], n) => { if ((n >> 1) % 6 < 4 && part(n * .0137 + .2) > gone) box(ix, x, y, 1, 1, 45); }); for (let n = 0; n < 5 + p.mood * 7; n++) { const x = 9 + n * 41 % 164, y = 60 + n * 67 % 196; for (let j = 0; j < 7; j++) dot(ix, x + j * .8 + lift * j * .3, y + j * j * .12, 44); } }};
            },
            /* Loose End: knitted, up to a certain row. */
            spool() {
                const pal = palette([0, 24, ['#280c18', '#6c2438', '#b05458'], .06], [24, 24, ['#2c2010', '#74603c', '#b8a478'], .075], [48, 24, ['#0c2024', '#1c4c50', '#489088'], .06], [72, 16, ['#0c0a14', '#1c1828'], .015]), MARK = ['..#...#..', '.###.###.', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
                const yarn = (n, m) => { const row = (m % 27 + 27) % 27, w = MARK[row - 9]; if (w) { return w[((n * 1 + 1) % 11 + 11) % 11] === '#' ? 24 : 0; } return row < 2 || row === 6 || row > 25 ? 24 : row > 2 && row < 5 ? 48 : row === 20 || row === 22 ? 48 : 0; };
                const knit = wall((x, y) => { const n = floor(x / 8), u = x % 8, slope = u < 4 ? u : 7 - u, yy = y + 6 - slope * 1.3, m = floor(yy / 6), v = part(yy / 6), base = yarn(n, m); return tone(base, 24, .75 - v * .5 - (u === 0 || u === 7 ? .28 : 0) - (u === 3 || u === 4 ? .15 : 0) + .1 * grain(x * 2, y * 2), x, y); });
                return {pal, open: up, paint(ix, t, p) {
                    const rest = 26 + p.mood * 62 + p.down * 60, row = floor(rest / 6) * 6, at = part(t * .11) * 2, x0 = floor((at < 1 ? at : 2 - at) * 172);
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const slope = x % 8 < 4 ? x % 8 : 7 - x % 8; ix[i] = y + 6 - slope * 1.3 < row + (x < x0 ? 6 : 0) ? tone(72, 16, .3 + .4 * grain(x, y), x, y) : knit[i]; }
                    let px = x0, py = row + 3; for (let j = 0; j < row + 4; j++) { const y = row + 3 - j, x = x0 + (j < 14 ? 0 : 0) + (88 - x0) * j / (row + 4) + 7 * sin(j * .32 + t) * min(1, j / 20); cord(ix, px, py, x, y, 14, 2); px = x; py = y; }
                }};
            },
            /* Your Cue: before the curtain. */
            spot() {
                const pal = palette([0, 40, ['#1c040c', '#480c1c', '#801c2c', '#a83c38'], .05], [40, 16, ['#34200c', '#946420', '#e0b050'], .1], [56, 24, ['#140c0a', '#38221a', '#64402c'], .045]);
                const fold = (x, y, s) => .42 + .3 * sin((x + s * 6 * sin(y / 80)) / 5.2 + sin(x / 23) * 2), back = wall((x, y) => y > 222 ? tone(56, 24, y < 226 ? .95 : .3 + ((floor((x - 90) / (y - 160) * 12) & 1) ? .16 : 0) + .2 * grain(x, y * 4), x, y) : y > 212 ? (y - 212 + x % 3 < 11 ? tone(40, 16, .5 - (x % 3) * .15, x, y) : 1) : 0);
                return {pal, open: apart, paint(ix, t, p) {
                    const breath = wave(t * .07), a = [t * .06, t * .06 + .5]; ix.set(back);
                    for (let y = 0; y < 213; y++) for (let x = 0; x < W; x++) { const swag = y < 30 + 13 * abs(sin(x / 57.3 * 1.0 * 3)); ix[y * W + x] = swag ? tone(0, 40, .4 + .32 * sin((y - 13 * abs(sin(x / 19.1))) / 3), x, y) : tone(0, 40, fold(x, y, breath) * (1 - y / 700) - (y < 48 ? .2 : 0), x, y); if (swag && y > 26 + 13 * abs(sin(x / 19.1))) ix[y * W + x] = 46 + x % 3; }
                    for (const q of a) { const cx = 90 + 58 * wave(q), cy = 130 + 34 * wave(q * 1.6 + .2), r = 30 - 5 * p.mood; round0(ix, cx, cy, r, (d, u, v, x, y) => { const c = ix[y * W + x]; return c < 40 ? min(39, c + 6 + floor(p.mood * 2)) : -1; }); }
                }};
            },
            /* Dead Weight: up in the flies, where the ropes come together. */
            bags() {
                const pal = palette([0, 32, ['#0a0c12', '#1c2026', '#34363a', '#4c4a48'], .035], [32, 24, ['#2a1e10', '#6c5430', '#b09460'], .085], [56, 16, ['#1c0e08', '#50301c', '#885c38'], .06], [72, 8, ['#702018', '#c05038'], .08]), ropes = Array.from({length: 13}, (_, n) => ({x: 9 + n * 13.4, n, v: (n * 7 % 5 - 2) * 3}));
                const back = wall((x, y) => { const beam = [[0, 16], [98, 12], [236, 16]].find(([a, h]) => y >= a && y < a + h); if (beam) return tone(56, 16, (y - beam[0] < 2 ? .85 : .45) + .3 * grain(x >> 2, y * 3) - (y - beam[0] > beam[1] - 3 ? .3 : 0), x, y); return tone(0, 32, .18 + (floor(x / 15) & 1 ? .1 : 0) + .2 * grain(x, y >> 3) - (x % 15 < 1 ? .15 : 0), x, y); });
                return {pal, open: down, paint(ix, t, p) {
                    ix.set(back);
                    for (const o of ropes) { const run = o.v * t * (1 + p.mood * .5), slack = o.n * 5 % 13 < p.mood * 3 ? 4 * wave(t * .3 + o.n * .2) : 0; for (let y = 0; y < H; y++) { const x = o.x + slack * sin(y / H * PI * 2), k = (floor(y + run) % 6 + 6) % 6; box(ix, x, y, 3, 1, 33); dot(ix, x + (k >> 1), y, 50); dot(ix, x + (k + 2 >> 1) % 3, y, 43); }
                        round0(ix, o.x + 1, 104, 6, d => d > 4.4 ? 60 : d < 1.6 ? 68 : 57); if (o.n & 1) box(ix, o.x - 1, 16 + ((floor(run) * 1 + o.n * 31) % 200 + 200) % 200, 5, 9, 75); box(ix, o.x - 1, 238, 5, 13, 66); for (let j = 0; j < 4; j++) box(ix, o.x - 2 + (j & 1), 241 + j * 2, 6, 1, 48); }
                }};
            },
            /* No Strings: a paper theatre with a paper sea. */
            puppet() {
                const pal = palette([0, 24, ['#141838', '#2c3464', '#5c5c8c', '#a07c8c'], .065], [24, 24, ['#081c2c', '#14445c', '#3c8494'], .07], [48, 16, ['#382c18', '#8c7444', '#d8c088'], .1], [64, 16, ['#380c14', '#7c2028', '#bc4840'], .065], [80, 8, ['#b89c50', '#f0dc98'], .111]);
                const back = wall((x, y) => { const cx = 120, cy = 62, d = hypot(x - cx, y - cy), ray = floor(atan2(y - cy, x - cx) / TAU * 24 + 24) & 1; if (d < 15) return d > 13 ? 51 : 84; if (d < 24 && ray) return 82; return tone(0, 24, .15 + y / 260 + (ray ? .06 : 0) + .06 * grain(x, y), x, y); }), clouds = [[34, 58, 1], [92, 96, -1], [146, 118, 1]];
                return {pal, open: apart, paint(ix, t, p) {
                    ix.set(back);
                    clouds.forEach(([x, y, s], n) => { const cx = x + 9 * wave(t * .05 + n * .3) * s; box(ix, cx, 0, 1, y - 6, 20); for (const [u, v, r] of [[-13, 2, 7], [0, -3, 10], [13, 2, 7]]) round0(ix, cx + u, y + v, r, (d, i, j) => j + v > 5 ? -1 : d > r - 1.3 ? 48 : 54); });
                    for (let row = 0; row < 5; row++) { const y0 = 150 + row * 23 - p.mood * 7, s = row & 1 ? 1 : -1, off = s * (12 * wave(t * (.09 + p.mood * .05) + row * .2)); for (let x = 0; x < W; x++) { const u = part((x + off + row * 11 + 60) / 30), top = y0 + 9 * (1 - sin(u * PI)) - 4; for (let y = floor(top); y < min(H, y0 + 34); y++) dot(ix, x, y, y < top + 2 ? 45 : tone(24, 24, .5 - row * .07 + (y - top) / 90 * (row & 1 ? 1 : -1), x, y)); } }
                    for (const s of [0, 1]) for (let y = 0; y < H; y++) { const w = 13 + 5 * sin(y / 27); for (let i = 0; i < w; i++) dot(ix, s ? 179 - i : i, y, i > w - 2 ? 52 : tone(64, 16, .5 + .35 * sin(i / 2.2), i, y)); } for (let x = 0; x < W; x++) { const h = 13 + 6 * abs(sin(x / 14.3)); for (let y = 0; y < h; y++) dot(ix, x, y, y > h - 2 ? 53 : tone(64, 16, .4 + .3 * sin(x / 3), x, y)); }
                }};
            },
            /* Quarter Past: behind the dial. */
            cuckoo() {
                const pal = palette([0, 24, ['#120c0a', '#2c1e16', '#4c3626'], .035], [24, 32, ['#2c1c08', '#6c4814', '#b08430', '#e0c070'], .09], [56, 24, ['#1c2024', '#4c565c', '#98a0a0'], .08]);
                const gears = [[52, 92, 44, 22, 1, 24], [126, 58, 26, 13, -22 / 13, 56], [129, 142, 34, 17, -22 / 17, 24], [58, 196, 38, 19, 22 / 19 * .999, 56], [136, 226, 30, 15, -22 / 15, 24]];
                const back = wall((x, y) => tone(0, 24, .3 + .25 * grain(x, y >> 2) + (x % 45 < 1 ? -.2 : 0), x, y));
                return {pal, open: iris, paint(ix, t, p) {
                    ix.set(back); const beat = floor(t * 2) + smooth(part(t * 2) * 3), turn = beat * .045 * (1 + floor(p.mood) * .5) * (p.down ? 0 : 1);
                    for (const [cx, cy, R, n, v, hue] of gears) { const len = hue === 24 ? 32 : 24; round0(ix, cx + 3, cy + 4, R + 2, () => 1); round0(ix, cx, cy, R + 4, (d, u, w, x, y) => { const a = atan2(w, u) + turn * v, tooth = part(a / TAU * n + .25) < .5; if (d > (tooth ? R + 3.5 : R - 1)) return -1; if (d < 3) return 2; if (d < R * .24) return hue + floor(len * .7); const spoke = part(a / TAU * 5), open = d > R * .36 && d < R * .72 && spoke > .16 && spoke < .84; return open ? -1 : tone(hue, len, .38 + (d > R - 4 ? .16 : 0) - (u + w) / R * .16 + .08 * grain(x, y), x, y); }); }
                }};
            },
            /* Rain Check: a window, and the street behind it. It can wait. */
            umbrella() {
                const pal = palette([0, 32, ['#080e1a', '#142438', '#2c4258', '#4c6074'], .05], [32, 16, ['#4c300c', '#a87020', '#f0c060'], .1], [48, 16, ['#241812', '#543c2c', '#887058'], .06], [64, 16, ['#1c3844', '#5c94a0', '#c4e8ec'], .111]), next = random(68);
                const LAMPS = [[34, 96, 12], [66, 128, 8], [118, 88, 14], [150, 132, 9], [100, 156, 7], [40, 176, 10], [140, 186, 12]], runs = Array.from({length: 20}, () => ({x: 12 + next() * 156, v: 9 + next() * 20, at: next() * 300, r: 1.4 + next() * 1.6})), beads = Array.from({length: 90}, () => [12 + next() * 156, 12 + next() * 220, next()]);
                const back = wall((x, y) => { const u = abs(x - 89.5); if (y > 238) return tone(48, 16, y < 242 ? .95 : .5 + .3 * grain(x >> 2, y * 2), x, y); if (x < 9 || x > 170 || y < 9 || u < 3 || abs(y - 124) < 3) return tone(48, 16, u < 1 || y === 122 || x === 8 || y === 8 ? .85 : .45, x, y); let v = .25 + .16 * cloud(x, y * 2) + (y > 60 + 30 * (floor(x / 27) * 7 % 4) / 3 ? -.12 : .1), warm = 0; for (const [a, b, r] of LAMPS) { const d = hypot(x - a, y - b); if (d < r) warm = max(warm, .35 + .25 * (d > r - 2 ? 1 : 0)); } return warm ? tone(32, 16, warm, x, y) : tone(0, 32, v, x, y); });
                for (const [x, y, q] of beads) if (abs(x - 89.5) > 4 && abs(y - 124) > 4) { dot(back, x, y, 68 + floor(q * 5)); if (q > .6) dot(back, x + 1, y, 67); }
                return {pal, open: apart, paint(ix, t, p) {
                    ix.set(back);
                    runs.forEach((o, n) => { if (n > 9 + p.mood * 6) return; const y = (o.at + t * o.v * (1 + (floor(t * .7 + n * .4) & 1))) % 230 + 9, x = o.x + 2 * sin(y / 13 + n); if (abs(x - 89.5) < 5) return; for (let j = 0; j < 26; j++) { const yy = y - j; if (yy > 10 && yy < 237 && abs(yy - 124) > 3) dot(ix, o.x + 2 * sin(yy / 13 + n), yy, j < 12 ? 66 : 65); } if (y < 236 && abs(y - 124) > 5) round0(ix, x, y, o.r, (d, u, v) => u + v < -.6 ? 78 : 71); });
                }};
            },
            /* Table Service: the table from above, laid for four. */
            cloche() {
                const pal = palette([0, 24, ['#280c10', '#5c1c24', '#8c3438'], .045], [24, 24, ['#2c2824', '#5c544c', '#8c8478'], .07], [48, 24, ['#1c2830', '#54707c', '#a4c0c4'], .1], [72, 8, ['#202020', '#a0a0a0'], .1], [80, 8, ['#7c5414', '#d8a840'], .1]), SEATS = [[46, 76], [134, 76], [46, 200], [134, 200]];
                const back = wall((x, y) => { const a = floor(x / 12) & 1, b = floor(y / 12) & 1, weave = (x + y) % 3 < 1 ? .06 : 0; return a && b ? tone(0, 24, .72 - weave, x, y) : a || b ? tone(0, 24, .36 + ((x ^ y) & 1) * .16, x, y) : tone(24, 24, .5 + weave + .1 * grain(x, y), x, y); });
                for (const [cx, cy] of SEATS) { round0(back, cx + 2, cy + 3, 30, () => 2); round0(back, cx, cy, 29, (d, u, v, x, y) => abs(d - 25) < .8 ? 83 : tone(48, 24, d > 20 ? .55 - (u + v) / 150 : d > 18.6 ? .2 : .42 + (u + v) / 160, x, y)); for (const s of [-1, 1]) { box(back, cx + s * 37 - 1, cy - 20, 2, 42, 76); if (s < 0) { for (const i of [-3, 0, 3]) box(back, cx - 37 + i, cy - 28, 1, 11, 76); box(back, cx - 40, cy - 18, 7, 2, 76); } else box(back, cx + 36, cy - 27, 4, 22, 77); } }
                return {pal, open: iris, paint(ix, t, p) {
                    ix.set(back);
                    SEATS.forEach(([cx, cy], n) => { const left = 1 - clamp(p.mood * 2.2 - n), a0 = n * 1.7; if (left <= 0) { for (let k = 0; k < 7; k++) dot(ix, cx + 13 * cos(k * 2.4 + n), cy + 11 * sin(k * 3.1 + n), 84); return; } round0(ix, cx, cy, 14, (d, u, v, x, y) => { const a = part((atan2(v, u) + a0) / TAU); if (a > left) return -1; return d > 12 ? 82 : part(a * 8) < .06 ? 81 : tone(0, 24, .85 - d / 40 + .1 * grain(x * 2, y * 2), x, y); }); if (left > .5) for (let k = 0; k < 3; k++) { const y = cy - 6 - (t * 6 + k * 9) % 27; dot(ix, cx + 3 * sin(y / 4 + k), y, 70); dot(ix, cx + 3 * sin(y / 4 + k), y + 1, 68); } });
                    round0(ix, 90, 138, 9, (d, u, v) => d > 7.5 ? 58 : d < 3 ? 87 : 80); for (let a = 0; a < TAU; a += .8) dot(ix, 90 + 5 * cos(a + t * .1), 138 + 5 * sin(a + t * .1), 85);
                }};
            },
            /* Chatterbox: the bathroom, quite early. */
            teeth() {
                const pal = palette([0, 32, ['#0c2028', '#1c4450', '#3c6c74', '#6c9898'], .058], [32, 16, ['#101820', '#2c3c4c', '#607890'], .06], [48, 16, ['#4c1c2c', '#a84c64', '#e8a0a8'], .1], [64, 16, ['#383c40', '#888c8c', '#d8dcd8'], .111]);
                const back = wall((x, y) => { const u = x - 90, v = y - 92, d = hypot(u / 56, v / 66); if (d < 1) return d > .93 ? tone(64, 16, .35 - (u + v) / 500, x, y) : tone(32, 16, .3 + (part((x + y) / 70) < .16 ? .25 : 0) + .1 * cloud(x, y), x, y); if (y > 206 && y < 212) return tone(64, 16, y < 208 ? .5 : .25, x, y); if (y >= 212) { const e = hypot((x - 90) / 82, (y - 212) / 52); if (e < 1) return tone(64, 16, .34 - e * .1 - (y - 212) / 300, x, y); } const a = x % 18, b = y % 18, dark = (floor(x / 18) + floor(y / 18)) % 5 === 0; return a < 1 || b < 1 ? 3 : tone(0, 32, (dark ? .22 : .48) + (a < 3 || b < 3 ? .14 : 0) - (a > 15 || b > 15 ? .1 : 0) + .05 * grain(x, y), x, y); });
                box(back, 138, 182, 19, 24, 37); box(back, 139, 183, 17, 22, 42); for (const [x, c, s] of [[142, 58, -5], [151, 44, 5]]) { cord(back, x, 200, x + s, 152, c, 3); box(back, x + s - 1, 146, 6, 10, 75); } box(back, 22, 196, 34, 10, 56); box(back, 56, 198, 6, 6, 72); box(back, 24, 199, 22, 2, 60);
                return {pal, open: up, paint(ix, t, p) {
                    ix.set(back); // foam, more and more of it
                    for (let n = 0; n < 10 + p.mood * 13; n++) { const y = 262 - (n * 41 + t * (5 + n % 4 * 2)) % 190, r = 2 + n % 4 * 1.4; if (y < 78 + n % 5 * 20) continue; const x = 14 + n * 67 % 152 + 4 * wave(t * .13 + n * .3); round0(ix, x, y, r, (d, u, v) => d > r - 1.1 ? 70 : u + v < -r * .8 ? 78 : -1); }
                }};
            },
            /* Twice Daily: a blister pack. One is missing, and then the next. */
            pill() {
                const pal = palette([0, 40, ['#141c24', '#34424c', '#606c74', '#90989c'], .052], [40, 16, ['#3c1420', '#94384c', '#e08890'], .085], [56, 16, ['#443c28', '#908464', '#d8d0a8'], .09], [72, 8, ['#0c4048', '#2c888c'], .07]), CELLS = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) CELLS.push([27 + c * 42, 30 + r * 42, (r * 4 + c) * 7 % 24 / 24]);
                const back = wall((x, y) => { const a = (x + y) % 6 < 1 || (x - y + 300) % 6 < 1; if (y > 256 || y < 5) return tone(72, 8, .5 + .3 * ((x >> 2) & 1), x, y); if (abs(x - 90) < 1 && y % 6 < 3) return 1; return tone(0, 40, .3 + (a ? .14 : 0) + .22 * cloud(x * 2, y * 2) + (part((x + y * .6) / 120) < .12 ? .16 : 0), x, y); });
                return {pal, open: (x, y, k) => x < smooth(k) * (W + 1), paint(ix, t, p) {
                    ix.set(back); const gone = .06 + p.mood * .36;
                    CELLS.forEach(([cx, cy, at]) => { const out = at < gone; for (let v = -17; v <= 17; v++) for (let u = -13; u <= 13; u++) { const d = hypot(u, max(0, abs(v) - 5)); if (d > 12.6) continue; const shell = d > 11; let c; if (shell) c = 34 - floor((u + v) / 5); else if (out) c = abs(u * .8 + v * .3 + 3 * sin(v)) < 2 + (v & 1) ? 1 : 12 + floor(dots(u + 20, v + 20) * 4); else if (d < 9) c = (v < 0 ? 40 : 56) + clamp(floor(8 - u * .6 - (d > 7.6 ? 3 : 0)), 1, 14); else c = 8; dot(ix, cx + u, cy + v, c); } if (!out) box(ix, cx - 5, cy - 9, 2, 7, 54); });
                }};
            },
            /* Pop Quiz: the blackboard. Nobody wiped it, and somebody is still adding to it. */
            gum() {
                const pal = palette([0, 32, ['#0c1012', '#1c2426', '#2c3638', '#3e4a4a'], .034], [32, 16, ['#241408', '#5c3818', '#98683c'], .065], [48, 16, ['#48504e', '#98a09c', '#e0e4dc'], .11], [64, 8, ['#8c4058', '#e090a0'], .1]);
                const back = wall((x, y) => { if (x < 7 || x > 172 || y < 7 || y > 238) return y > 238 && y < 241 ? 45 : tone(32, 16, .5 + .3 * grain(x < 7 || x > 172 ? x * 4 : x >> 2, x < 7 || x > 172 ? y >> 2 : y * 4), x, y); const wiped = cloud(x + floor(18 * sin(y / 30)), y * 2); return tone(0, 32, .3 + .5 * max(0, wiped - .4) + .1 * grain(x, y), x, y); }); box(back, 30, 234, 24, 8, 42); box(back, 30, 240, 24, 3, 52); for (const [x, c] of [[70, 60], [84, 68], [120, 60]]) box(back, x, 239, 9, 2, c);
                const SUMS = ['2+2=4', '7-3=4', '4x1=4', '9-5=?', '3+1=4', '8/2=4'], FONT = {0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 7: '71122', 8: '75757', 9: '75717', '+': '02720', '-': '00700', '=': '07070', x: '05250', '/': '11244', '?': '71202'};
                const write = (ix, text, x, y, c, left) => [...text].forEach((ch, n) => { if (n >= left) return; [...FONT[ch]].forEach((bits, j) => { for (let i = 0; i < 3; i++) if (bits >> 2 - i & 1) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((x + i * 3 + a * 5 + j * 7 + b * 3) % 7) dot(ix, x + (n * 4 + i) * 3 + a, y + j * 3 + b, c); }); });
                return {pal, open: down, paint(ix, t, p) {
                    ix.set(back); const far = 1.4 + p.mood * 1.9 + part(t * .07) * .7; SUMS.forEach((s, n) => { const left = (far - n) * 8; if (left > 0) write(ix, s, 18 + (n & 1) * 80, 52 + floor(n / 2) * 62 + (n & 1) * 14, n === 3 ? 68 : 57, left); });
                    for (const [x, y, r] of [[118, 24, 20], [28, 190, 23]]) for (const [a, b, c, d] of [[0, .3, .7, .3], [.7, .3, .7, 1], [.7, 1, 0, 1], [0, 1, 0, .3], [0, .3, .3, 0], [.3, 0, 1, 0], [1, 0, .7, .3], [1, 0, 1, .7], [1, .7, .7, 1]]) cord(ix, x + a * r, y + b * r, x + c * r, y + d * r, 55); // a box, as everybody draws it
                }};
            },
        };
    }
    return {IDS, rooms};
});

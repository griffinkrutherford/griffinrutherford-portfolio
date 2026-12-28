/*
 * Where the small bosses of the first three worlds are met: rooms that open with them and close behind them. The others: shooter-mini-places-more.js.
 * They only look. What a room does to the ship stays with the large bosses (shooter-boss-places.js), which also opens and closes these.
 * rooms(tools) gives {id: () => ({pal, open(x, y, k), paint(ix, t, p, calm)})}, as there. p.mood runs from 0 to 2 as the boss gets weaker.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterMiniPlaces = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const W = 180, H = 270, SIZE = W * H, IDS = ['urchin', 'bell', 'eel', 'lanterns', 'clam', 'jack', 'metronome', 'wheel', 'stilts', 'pen', 'partners', 'stamp', 'worm'];
    const {floor, abs, sin, cos, min, max, sqrt, round, atan2} = Math, PI = Math.PI, TAU = PI * 2, hypot = (x, y) => sqrt(x * x + y * y);
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, part = v => v - floor(v);

    /* What all rooms are drawn with. */
    function kit({ramp, noise, BAYER}) {
        /* v from 0 to 1 becomes one of the n tones that start at `from`. */
        const tone = (from, n, v, x, y) => from + clamp(floor(v * n + BAYER[(y & 3) << 2 | x & 3] / 16 - .5), 0, n - 1);
        const wall = fn => { const to = new Uint8Array(SIZE); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) to[i] = fn(x, y); return to; };
        const dot = (ix, x, y, c) => { x = floor(x); y = floor(y); if (x >= 0 && x < W && y >= 0 && y < H) ix[y * W + x] = c; };
        const box = (ix, x, y, w, h, c) => { x = floor(x); y = floor(y); for (let j = max(0, y); j < min(H, y + h); j++) for (let i = max(0, x); i < min(W, x + w); i++) ix[j * W + i] = c; };
        const cord = (ix, ax, ay, bx, by, c, thick = 1) => { const n = max(1, Math.ceil(max(abs(bx - ax), abs(by - ay)))); for (let i = 0; i <= n; i++) box(ix, ax + (bx - ax) * i / n, ay + (by - ay) * i / n, thick, thick, c); };
        const round0 = (ix, cx, cy, r, fn) => { for (let y = floor(cy - r); y <= cy + r; y++) for (let x = floor(cx - r); x <= cx + r; x++) { const d = hypot(x - cx, y - cy); if (d <= r && x >= 0 && x < W && y >= 0 && y < H) { const c = fn(d, x - cx, y - cy, x, y); if (c >= 0) ix[y * W + x] = c; } } };
        const FONT = {D: '65556', A: '25755', T: '72222', E: '74647', U: '55557', 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717'};
        const word = (ix, text, x, y, c, big = 1) => [...text].forEach((ch, n) => { const rows = FONT[ch]; if (rows) [...rows].forEach((bits, j) => { for (let i = 0; i < 3; i++) if (bits >> 2 - i & 1) box(ix, x + (n * 4 + i) * big, y + j * big, big, big, c); }); });
        const palette = (...ramps) => { const pal = new Uint32Array(256); for (const [from, n, stops, cap] of ramps) ramp(pal, from, n, stops, cap); return pal; };
        const fine = noise(901, 7, 3), rough = noise(902, 5, 3), grain = (x, y) => rough[(y & 255) << 8 | x & 255] / 255, cloud = (x, y) => fine[(y & 255) << 8 | x & 255] / 255;
        const iris = (x, y, k) => hypot(x - 90, y - 135) < smooth(k) * 166, down = (x, y, k) => y < smooth(k) * (H + 1), apart = (x, y, k) => abs(x - 89.5) < smooth(k) * 91;
        return {tone, wall, dot, box, cord, round0, word, palette, grain, cloud, iris, down, apart};
    }

    function rooms(tools) {
        const {wave, random, BAYER} = tools, {tone, wall, dot, box, cord, round0, word, palette, grain, cloud, iris, down, apart} = kit(tools);

        return {
            /* Prickles: on a pincushion. The pins stand up as it loses its own. */
            urchin() {
                const pal = palette([0, 32, ['#180a1a', '#3a1636', '#642a54', '#8a4470'], .058], [32, 16, ['#143038', '#4a8a92', '#c0ece4'], .1], [48, 16, ['#2c1a10', '#7a5024', '#d8a850'], .1]), next = random(31);
                const back = wall((x, y) => { const u = part((x + y * .8) / 48), v = part((x - y * .8 + 480) / 48), e = min(u, 1 - u, v, 1 - v), puff = sin(PI * u) * sin(PI * v); return e < .025 ? 2 : tone(0, 32, .12 + .62 * puff ** .8 + .14 * grain(x, y), x, y); });
                for (let n = -3; n < 9; n++) for (let m = -3; m < 9; m++) { const x = (n + m) * 24, y = (n - m) * 30 + 150; round0(back, x, y, 4.5, (d, u, v) => 48 + clamp(floor(9 - (u + v) * .9 - (d > 3.4 ? 5 : 0)), 0, 15)); }
                const pins = Array.from({length: 22}, (_, n) => ({x: n & 1 ? 146 + next() * 32 : 2 + next() * 32, y: 12 + n * 11.6, lean: (n & 1 ? 1 : -1) * (.3 + next() * .5), long: 15 + next() * 8, hue: n % 3}));
                return {pal, open: iris, paint(ix, t, p) {
                    ix.set(back);
                    pins.forEach((o, n) => { const up = .45 + .55 * smooth(p.mood - n % 5 * .2), a = o.lean + .06 * wave(t * .2 + n * .3), x = o.x + sin(a) * o.long * up, y = o.y - cos(a) * o.long * up; box(ix, o.x - 1, o.y, 4, 2, 2); cord(ix, o.x, o.y, x, y, 41); const from = o.hue ? 32 : 48; round0(ix, x, y, 3.2, (d, u, v) => from + clamp(floor(10 - (u + v) * 1.4), 2, 15)); });
                }};
            },
            /* Night Light: a room where somebody has just been put to bed. */
            bell() {
                const pal = palette([0, 32, ['#0a0e22', '#1a2246', '#30366a', '#4c4a88'], .05], [32, 32, ['#1c1c40', '#40407c', '#7478b8', '#d8e0ff'], .1], [64, 16, ['#05070f', '#0e1228', '#1c2242'], .03], [80, 16, ['#0c2246', '#2c5a8a', '#98c8dc'], .1], [95, 2, ['#c8a040', '#ffd860'], .112]);
                const TOYS = ['......#...........##....', '.....##..........####...', '....###...........##....', '...####....###...####...', '..#####....###..######..', '......#....###...####...', '#########..###..######..', '.#######.#######.####...', '..#####..#######.####...'];
                const back = wall((x, y) => {
                    if (y > 214) return y < 220 ? 74 : tone(0, 32, .22 + .2 * grain(x * 2, y) - ((x + (floor((y - 220) / 12) & 1) * 30) % 60 < 1 || (y - 220) % 12 < 1 ? .2 : 0), x, y);
                    if (x > 112 && x < 162 && y > 30 && y < 98) { const u = x - 137, v = y - 64; if (abs(u) > 21 || abs(v) > 30) return 78; if (abs(u) < 1.5 || abs(v) < 1.5) return 78; const moon = hypot(u - 9, v + 14); return moon < 7 && hypot(u - 5, v + 16) > 6 ? 95 : (x * 7 + y * 13) % 97 < 1 ? 92 : tone(80, 10, .15 + (y - 30) / 160, x, y); }
                    if (y > 128 && y < 132 && x > 100) return 77; return tone(0, 32, .3 + .1 * grain(x, y) + (floor(x / 9) & 1 ? .13 : 0) - y / 2400, x, y);
                });
                TOYS.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') box(back, 112 + i * 2, 110 + j * 2, 2, 2, 70 + (i + j) % 3); }));
                return {pal, open: apart, paint(ix, t, p) {
                    ix.set(back); const far = (84 - 16 * p.mood) * (1 + .04 * wave(t * .24)) + p.down * 60;
                    for (let y = 100; y < H; y++) for (let x = 0; x < 150; x++) { const i = y * W + x, d = hypot(x - 30, (y - 196) * 1.1) / far, c = ix[i]; if (d < 1 && c < 32) ix[i] = tone(32, 32, (1 - d) ** 1.2 * .4 + c / 150, x, y); }
                    /* The light itself: a small moon in the socket. */
                    box(ix, 27, 206, 7, 8, 50); round0(ix, 30, 196, 11, (d, u, v) => hypot(u - 5, v + 3) > 8.5 ? 96 : -1);
                }};
            },
            /* Long Story: a picture scroll that never ends. Hills, a boat, a village, the moon, and again. */
            eel() {
                const pal = palette([0, 32, ['#241a16', '#4a3828', '#685038', '#806a4a'], .07], [32, 8, ['#1c1a20', '#3c3a40'], .035], [40, 24, ['#0a0c14', '#182030', '#2c3c4c'], .04], [64, 16, ['#2c1810', '#6a4020', '#b8843c'], .09], [80, 8, ['#48201c', '#7c3830'], .055], [88, 8, ['#1c3438', '#385c5c'], .05]);
                const PART = 110, LONG = PART * 4, WIDE = 128, strip = new Uint8Array(LONG * WIDE), put = (x, y, c) => { x = floor(x); y = (floor(y) % LONG + LONG) % LONG; if (x >= 0 && x < WIDE) strip[y * WIDE + x] = c; };
                const hill = (y0, tall, at, wide, c) => { for (let x = 0; x < WIDE; x++) { const top = y0 - tall * max(0, 1 - abs(x - at) / wide) ** 1.3 - 3 * grain(x * 2, y0); for (let y = floor(top); y < y0; y++) if (y - top < 2 || BAYER[(y & 3) << 2 | x & 3] / 16 > .25 + (y - top) / (tall + 6)) put(x, y, y - top < 2 ? c + 1 : c + 4); } };
                hill(100, 58, 40, 46, 32); hill(100, 38, 92, 40, 88); for (let k = 0; k < 3; k++) for (let x = 0; x < 22; x++) put(70 + k * 10 + x, 22 + k * 5 + 2 * sin(x / 7 * PI), 36);
                for (let k = 0; k < 6; k++) for (let x = 0; x < WIDE; x++) if ((x + k * 9) % 26 < 19) put(x, PART + 66 + k * 7 - 2.5 * abs(sin((x + k * 9) / 13 * PI)), 90);
                for (let y = 0; y < 34; y++) { for (let x = 0; x < y * .62; x++) put(66 + x, PART + 22 + y, x < 1 || x > y * .62 - 2 ? 33 : 82); put(64, PART + 20 + y, 33); put(63, PART + 20 + y, 33); } for (let y = 0; y < 8; y++) for (let x = y; x < 46 - y; x++) put(42 + x, PART + 58 + y, y < 1 ? 35 : 33);
                for (const [x, y, w] of [[14, 74, 26], [48, 82, 30], [86, 72, 26]]) { for (let j = 0; j < 14; j++) for (let i = -j; i <= w + j; i += 1) if (j < 12) put(x + (w >> 1) + (i - w / 2) * j / 12, PART * 2 + y - 14 + j, j > 9 ? 81 : 83); for (let j = 0; j < 20; j++) for (let i = 2; i < w - 2; i++) put(x + i, PART * 2 + y - 2 + j, i < 3 || i > w - 4 || j > 18 ? 33 : abs(i - w / 2) < 3 && j > 8 ? 34 : (j & 7) === 4 && i % 7 < 3 ? 68 : 6); }
                for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) if (hypot(x, y) < 17 && hypot(x - 7, y + 4) > 14) put(84 + x, PART * 3 + 36 + y, 72); hill(PART * 3 + 104, 22, 26, 52, 32); for (const [x, y] of [[22, 20], [40, 44], [58, 16], [112, 62], [30, 66]]) { put(x, PART * 3 + y, 71); for (const d of [-1, 1]) { put(x + d, PART * 3 + y, 68); put(x, PART * 3 + y + d, 68); } }
                return {pal, open: down, paint(ix, t, p) {
                    const go = floor(t * (7 + p.mood * 2));
                    for (let y = 0, i = 0; y < H; y++) { const v = ((y - go) % LONG + LONG) % LONG, rule = v % PART;
                        for (let x = 0; x < W; x++, i++) { const u = x - 26; if (u < -6 || u >= WIDE + 6) { ix[i] = tone(40, 24, .3 + .3 * grain(x, y + 70), x, y); continue; } if (u < 0 || u >= WIDE) { ix[i] = (v & 7) < 4 ? 80 : 82; continue; } ix[i] = rule < 1 ? 80 : strip[v * WIDE + u] || tone(0, 32, .5 + .22 * grain(x, v) - (u < 5 || u > 122 ? .14 : 0), x, y); } }
                    for (const y of [2, 260]) { box(ix, 14, y, 152, 8, 66); for (let j = 1; j < 7; j++) box(ix, 15, y + j, 150, 1, 74 - abs(j - 2) * 2); for (const x of [7, 166]) box(ix, x, y - 1, 7, 10, 77); }
                }};
            },
            /* The Parade: a street hung with flags, and everybody has gone home but three. */
            lanterns() {
                const pal = palette([0, 24, ['#0a0a20', '#1a1840', '#3a2c5c'], .035], [24, 24, ['#140e20', '#2c2038', '#4a3448', '#644858'], .05], [48, 8, ['#4a2a1c', '#c08840'], .09], [56, 24, ['#0c0c18', '#22222e', '#3e3c48'], .04], [80, 8, ['#4a1424', '#a83c50'], .075], [88, 8, ['#0e3a40', '#3c8c88'], .075], [96, 8, ['#54380c', '#b08834'], .085]), next = random(34);
                const lit = Uint8Array.from({length: 256}, () => next() < .22 ? 1 : 0);
                const back = wall((x, y) => {
                    const u = x - 89.5, q = max(1.5, abs(u)), v = y - 92, h = v / q; if (h > 1.15) { const z = 120 / v; return tone(56, 24, .3 + .4 * min(1, v / 150) - (part(z * 9) < .14 || part(u / v * 5 + (floor(z * 9) & 1) * .5) < .12 ? .25 : 0) + .15 * grain(x, y), x, y); }
                    const roof = -1.25 - .22 * (floor(92 / q * 1.4) % 3); if (h < roof) return (x * 11 + y * 17) % 211 < 1 && y < 80 ? 23 : tone(0, 24, .15 + y / 170, x, y);
                    const z = 92 / q * 1.4, n = floor(z), a = part(z), floors = floor((h + 2) * 2.2), b = part((h + 2) * 2.2); if (h > roof && h < roof + .08) return 26; if (a > .28 && a < .72 && b > .24 && b < .74 && q > 9) return lit[(n * 7 + floors * 3 + (u > 0 ? 90 : 0)) & 255] ? tone(48, 8, .5, x, y) : 25; return tone(24, 24, .62 - min(.4, .8 / q * 6) + .12 * grain(x, y) - (a < .05 ? .2 : 0) + (n & 1 ? .08 : 0), x, y);
                });
                const paper = Array.from({length: 26}, (_, n) => ({x: next() * W, y: next() * H, v: 7 + next() * 8, n}));
                return {pal, open: apart, paint(ix, t, p) {
                    ix.set(back);
                    for (let n = 0; n < 5; n++) { const top = 14 + n * 21, wide = 90 - n * 12, sag = 13 - n * 2, high = 9 - n; for (let k = 0, x = -wide; x < wide; x++, k++) { const y = top + sag * (1 - (x / wide) ** 2) + wave(t * .16 + n * .2 + x / 200); dot(ix, 90 + x, y, 60); const w = high + 2, c = k % w - w / 2, long = high * (1 - abs(c) / (w / 2)); for (let j = 1; j < long; j++) dot(ix, 90 + x + wave(t * .3 + k / 40) * j / 7, y + j, [80, 88, 96][floor(k / w) % 3] + clamp(6 - n, 1, 6)); } }
                    /* What was thrown is still coming down; more of it, the closer the end. */
                    for (const o of paper) { if (o.n > 9 + p.mood * 8) break; const y = (o.y + t * o.v) % (H + 8) - 4; box(ix, o.x + 5 * wave(t * .2 + o.n * .37), y, 2, 1 + (floor(t * 2 + o.n) & 1), [84, 92, 100][o.n % 3]); }
                }};
            },
            /* Shut-In: a door with nine bolts. They are drawn back one by one, and there is light behind it. */
            clam() {
                const pal = palette([0, 32, ['#0c1418', '#1c3038', '#34505a', '#507078'], .062], [32, 24, ['#14100c', '#4a3820', '#8c7040', '#c8ac70'], .1], [56, 16, ['#2c1c1c', '#90503c', '#f0b070'], .1]);
                const back = wall((x, y) => { // a front door: four panels, a slot for letters, a keyhole
                    if (x < 8 || x > 171) return tone(32, 12, .35 + .3 * grain(x, y), x, y); if (x > 38 && x < 88 && y > 136 && y < 148) return y < 138 || y > 145 || x < 41 || x > 85 ? 50 : y < 140 ? 52 : 33;
                    const lock = hypot(x - 108, y - 142); if (lock < 8) return lock < 2.6 || abs(x - 108) < 1.5 && y > 142 && y < 148 ? 32 : 45 + floor(4 - (x - 108 + y - 142) * .3);
                    for (const [l, u, r, d] of [[20, 14, 66, 124], [76, 14, 116, 124], [20, 160, 66, 244], [76, 160, 116, 244]]) if (x >= l && x < r && y >= u && y < d) { const e = min(x - l, r - 1 - x, y - u, d - 1 - y); if (e < 4) return tone(0, 32, x - l === e || y - u === e ? .1 : .85, x, y); return tone(0, 32, .36 + .3 * grain(x + l, y >> 3), x, y); }
                    return tone(0, 32, .46 + .3 * grain(x, y >> 3), x, y);
                });
                const BOLTS = [22, 44, 82, 106, 132, 158, 184, 236, 256];
                return {pal, open: (x, y, k) => x > W - 1 - smooth(k) * (W + 1), paint(ix, t, p) {
                    ix.set(back); const gap = 1 + p.mood * 2.5 + p.down * 12;
                    for (let y = 0; y < H; y++) for (let x = floor(171 - gap); x < 172; x++) ix[y * W + x] = tone(56, 16, .5 + .3 * p.mood / 2 + .08 * wave(y / 90 + t * .1), x, y);
                    BOLTS.forEach((y, n) => {
                        const back = smooth(p.mood * 5.2 - n) * 24, chain = n % 3 === 1; box(ix, 120, y - 5, 34, 11, 33); box(ix, 121, y - 4, 32, 9, 40); box(ix, 171, y - 5, 9, 11, 33); box(ix, 172, y - 4, 8, 9, 42);
                        if (chain) for (let i = 0; i < 9; i++) { const free = back > 12, x = free ? 150 - i * .4 : 150 + i * 3, sag = free ? i * 3 : 7 * sin(i / 8 * PI); box(ix, x, y + sag, 3, 3, i & 1 ? 50 : 45); }
                        else { box(ix, 126 - back, y - 2, 50, 5, 34); box(ix, 126 - back, y - 1, 50, 3, 49); box(ix, 126 - back, y - 1, 50, 1, 53); box(ix, 134 - back, y - 6, 4, 6, 51); }
                        for (const x of [123, 149]) dot(ix, x, y + 3, 54);
                    });
                }};
            },
            /* Boxed Jack: in a larger box, whose lid is not quite closed either. */
            jack() {
                const pal = palette([0, 24, ['#1c0814', '#4c1428', '#782440'], .05], [24, 24, ['#0c1024', '#20284c', '#3a4470'], .05], [48, 24, ['#2c1c0c', '#785020', '#c89848'], .09], [72, 16, ['#10141c', '#4c5868', '#98a8b8'], .1]), EDGE = .46;
                const back = wall((x, y) => {
                    const u = (x - 89.5) / 90, v = (y - 135) / 135, m = max(abs(u), abs(v)); if (m < EDGE) { const a = floor((x + y * .7 + 400) / 15) + floor((x - y * .7 + 400) / 15) & 1; return tone(a ? 0 : 24, 24, .24 + .16 * grain(x, y) - abs(u) * .2, x, y); } if (m < EDGE + .018) return 56;
                    const side = abs(u) > abs(v), light = (m - EDGE) / (1 - EDGE); if (!side && v < 0 && y < 7) return tone(48, 24, .85 - y / 30, x, y); const deep = .46 / m, plank = floor((1 - deep) * 11), seam = part((1 - deep) * 11) < .08; return tone(plank & 1 ? 0 : 24, 24, .16 + light * (side ? .5 : v > 0 ? .62 : .34) + .1 * grain(x, y) - (seam ? .14 : 0), x, y); /* planks, not rays */
                });
                return {pal, open: iris, paint(ix, t, p) {
                    ix.set(back);
                    /* Two loose springs that keep time. */
                    for (const s of [-1, 1]) { const long = 58 + p.mood * 14 + 5 * wave(t * .5 + (s > 0 ? .5 : 0)); for (let a = 0; a < 7 * TAU; a += .05) { const k = a / (7 * TAU), x = 90 + s * 66 + 13 * cos(a) + s * 5 * wave(k * .5 + t * .25), y = 262 - k * long + 3.5 * sin(a); box(ix, x, y, 2, 2, sin(a) > 0 ? 85 : 76); } }
                }};
            },
            /* The Tutor: a music room. The keys go down by themselves. */
            metronome() {
                const pal = palette([0, 32, ['#08140f', '#143024', '#28503a', '#406a4c'], .05], [32, 24, ['#2a2418', '#6c6044', '#b0a47c'], .1], [56, 8, ['#0a0808', '#241c1c'], .02], [64, 16, ['#241008', '#5c2c14', '#985830'], .07]), next = random(37);
                const notes = Array.from({length: 24}, (_, n) => ({x: 34 + (n % 8) * 18 + floor(next() * 5), row: floor(n / 8), at: floor(next() * 9), open: next() < .3})), staff = (row, line, x) => 34 + row * 62 + line * 7 + 4 * sin(x / 34 + row);
                const back = wall((x, y) => { if (y > 218) return y < 224 ? tone(64, 16, .7 - (y - 218) * .08, x, y) : 40; const d = part(x / 22) - .5, e = part((y + (floor(x / 22) & 1) * 13) / 26) - .5, leaf = abs(d) * 2 + abs(e) * 1.4; return tone(0, 32, .3 + .14 * grain(x, y) + (leaf < .42 ? .13 : 0), x, y); });
                for (let row = 0; row < 3; row++) for (let line = 0; line < 5; line++) for (let x = 6; x < 174; x++) dot(back, x, staff(row, line, x), 40);
                const white = (ix, k, held) => { const x = k * 15; for (let y = 224; y < 263 + held; y++) for (let i = 1; i < 14; i++) dot(ix, x + i, y, tone(32, 24, .74 - (i > 11 ? .2 : 0) - held * .04 - (y < 230 ? .25 : 0), x + i, y)); }, black = ix => { for (const k of [1, 2, 4, 5, 6, 8, 9, 11]) { box(ix, k * 15 - 4, 224, 9, 27, 57); box(ix, k * 15 - 3, 224, 6, 24, 61); } };
                box(back, 0, 224, W, 46, 57); for (let k = 0; k < 12; k++) white(back, k, 0); black(back);
                return {pal, open: down, paint(ix, t, p) {
                    ix.set(back); const beat = t * (1.24 + p.mood * .3), now = floor(beat) % 24;
                    notes.forEach((o, n) => { const hop = n === now ? 4 * sin(part(beat) * PI) : 0, y = staff(o.row, 0, o.x) + o.at * 3.5 - hop; round0(ix, o.x, y, 4, (d, u, v) => abs(u * .5 + v) > 2.6 ? -1 : o.open && d < 1.8 ? 10 : 50); const up = o.at > 4 ? -1 : 1; box(ix, o.x + (up < 0 ? 3 : -4), up < 0 ? y - 17 : y, 1, 17, 48); });
                    white(ix, now % 12, 3); black(ix);
                }};
            },
            /* Round Trip: under the big wheel, on the last night. Fewer and fewer cabins are lit. */
            wheel() {
                const pal = palette([0, 32, ['#0a0a1e', '#1c1638', '#3c2450', '#64385c'], .045], [32, 16, ['#141420', '#3c3a54', '#74708c'], .07], [48, 16, ['#1c0c10', '#6c2830', '#b05448'], .07], [64, 16, ['#3c2810', '#a07830', '#f0d080'], .1], [80, 8, ['#06060e', '#12101e'], .012]);
                const back = wall((x, y) => { const hill = 232 + 5 * sin(x / 19) + 3 * sin(x / 7), top = x < 58 ? 206 + abs(x - 28) * .9 : x > 128 ? 200 + abs(x - 154) * 1.05 : 999; if (y > hill) return tone(80, 8, .5 - (y - hill) / 90, x, y); if (y > top) return floor(atan2(x - (x < 90 ? 28 : 154), y - 190) * 9 + 40) & 1 ? tone(48, 16, .3, x, y) : 34; return (x * 13 + y * 29) % 263 < 1 && y < 170 ? 40 : tone(0, 32, .1 + y / 330 + .12 * cloud(x, y), x, y); });
                return {pal, open: iris, paint(ix, t, p) {
                    ix.set(back); const cx = 90, cy = 126, R = 82, turn = t * .16; cord(ix, cx, cy, 56, 236, 38, 3); cord(ix, cx, cy, 124, 236, 38, 3);
                    for (let a = 0; a < TAU; a += .009) { dot(ix, cx + R * cos(a), cy + R * sin(a), 42); dot(ix, cx + (R - 7) * cos(a), cy + (R - 7) * sin(a), 38); }
                    for (let n = 0; n < 12; n++) { const a = turn + n / 12 * TAU, x = cx + R * cos(a), y = cy + R * sin(a); cord(ix, cx, cy, x, y, 36); const lit = n * 5 % 12 >= p.mood * 5, sway = floor(1.5 * wave(t * .2 + n * .3)); box(ix, x - 6 + sway, y + 3, 13, 11, 81); box(ix, x - 5 + sway, y + 4, 11, 9, n & 1 ? 56 : 41); box(ix, x - 4 + sway, y + 5, 9, 4, lit ? 74 : 33); box(ix, x - 7 + sway, y + 1, 15, 3, 60); }
                    round0(ix, cx, cy, 7, d => d > 5.6 ? 34 : 68);
                }};
            },
            /* First Draft: a page of a sketchbook. Everything on it is drawn, crossed out and drawn again. */
            pen() {
                const pal = palette([0, 32, ['#0c1026', '#1c2446', '#303c64', '#485478'], .056], [32, 8, ['#2c4468', '#5c7ca0'], .07], [40, 8, ['#4c1c34', '#a04460'], .07], [64, 16, ['#4c5478', '#8c98b8', '#d0d8e8'], .1]);
                const back = wall((x, y) => { if (x === 26 || x === 28) return 44; if (x % 15 === 14 || y % 15 === 14) return tone(0, 32, .66, x, y); const hole = hypot(x - 12, (y % 90) - 45); if (hole < 5) return hole > 3.8 ? 20 : 1; return tone(0, 32, .45 + .14 * grain(x, y), x, y); });
                const circle = (x, y, r, a = 0, b = TAU) => Array.from({length: 17}, (_, i) => [x + r * cos(a + (b - a) * i / 16), y + r * sin(a + (b - a) * i / 16)]), DRAWN = [
                    [Array.from({length: 11}, (_, i) => [sin(i / 5 * PI) * (i & 1 ? 7 : 17), -cos(i / 5 * PI) * (i & 1 ? 7 : 17)])],
                    [[[-14, 15], [-14, -3], [0, -16], [14, -3], [14, 15], [-14, 15]], [[-4, 15], [-4, 4], [4, 4], [4, 15]], [[-17, 0], [0, -16], [17, 0]]],
                    [[[0, -18], [6, -8], [6, 8], [-6, 8], [-6, -8], [0, -18]], [[6, 2], [13, 13], [6, 8]], [[-6, 2], [-13, 13], [-6, 8]], circle(0, -4, 3)],
                    [circle(0, -4, 12, -PI, 0), [[-12, -4], [-6, -1], [0, -4], [6, -1], [12, -4]], [[0, -4], [0, 13], [4, 16], [8, 13]]]
                ];
                const sketches = Array.from({length: 12}, (_, n) => ({lines: DRAWN[(n + (n / 3 | 0)) % 4], x: 54 + n % 3 * 46, y: 50 + floor(n / 3) * 58 + (n * 7) % 9, lean: ((n * 5) % 7 - 3) * .06}));
                return {pal, open: (x, y, k) => x + y < smooth(k) * 452, paint(ix, t, p) {
                    ix.set(back); const far = 4 + (t * .14 + p.mood * 3) % 8; // the last one is only being drawn
                    sketches.forEach((o, n) => { if (n > far) return; const place = ([u, v]) => [o.x + u * cos(o.lean) - v * sin(o.lean), o.y + u * sin(o.lean) + v * cos(o.lean)]; let left = n + 1 > far ? part(far) * 1.6 * o.lines.reduce((sum, l) => sum + l.length, 0) : 99;
                        for (const line of o.lines) for (let i = 1; i < line.length && left > 0; i++, left--) { const a = place(line[i - 1]), b = place(line[i]); cord(ix, a[0], a[1], b[0], b[1], 72); }
                        if (n + 1.6 < far && n % 4 !== 2) { cord(ix, o.x - 17, o.y - 13, o.x + 17, o.y + 13, 46, 2); cord(ix, o.x + 16, o.y - 14, o.x - 16, o.y + 14, 46, 2); } });
                }};
            },
            /* Plus One: a dance floor from above. */
            partners() {
                const pal = palette([0, 32, ['#180e10', '#38221e', '#5c3a2c', '#7c543c'], .06], [48, 16, ['#2c2010', '#7c602c', '#c4a050'], .09]);
                const back = wall((x, y) => { const d = hypot(x - 89.5, y - 128), a = atan2(y - 128, x - 89.5); if (abs(d - 74) < 2 || abs(d - 66) < 1) return tone(48, 16, .5 + .2 * grain(x, y), x, y); if (d < 65) { const ray = part(a / TAU * 16), long = 1 - abs(ray - .5) * 2; if (d < 20 + long * 38) return tone(long > .5 ? 48 : 0, long > .5 ? 12 : 32, .22 + .2 * (ray < .5 ? 1 : 0) + .15 * grain(x, y), x, y); }
                    const bx = floor(x / 24), by = floor(y / 24), turn = bx + by & 1, u = turn ? y % 24 : x % 24, v = turn ? x % 24 : y % 24, plank = floor(u / 8); return u % 8 < 1 || v < 1 ? 3 : tone(0, 32, .36 + .26 * grain(turn ? v * 2 + bx * 40 : u * 9 + plank * 31, turn ? u * 9 + plank * 31 : v * 2 + by * 40) + ((plank + bx * 2 + by) % 3) * .06, x, y); });
                return {pal, open: iris, paint(ix, t, p) { // light from two chandeliers, which waltz as well
                    ix.set(back); const a = t * (.5 + p.mood * .2);
                    for (const s of [0, PI]) { const cx = 90 + 46 * cos(a + s), cy = 128 + 74 * sin(a + s); for (let y = max(0, floor(cy - 46)); y < min(H, cy + 46); y++) for (let x = max(0, floor(cx - 40)); x < min(W, cx + 40); x++) { const i = y * W + x, c = ix[i], d = hypot((x - cx) / 40, (y - cy) / 46); if (d < 1 && c < 32) ix[i] = min(31, c + floor((1 - d) * 12 + BAYER[(y & 3) << 2 | x & 3] / 16)); } }
                }};
            },
            /* Overdue: the slip at the back of the book. The dates go on and on. */
            stamp() {
                const pal = palette([0, 32, ['#201a14', '#4c4030', '#6c5c44', '#847454'], .072], [32, 8, ['#141018', '#2c2434'], .025], [40, 8, ['#582c2c', '#643838'], .045], [48, 8, ['#2c3c4c', '#3c4c5c'], .045], [56, 16, ['#1c0c10', '#481c20', '#703430'], .045]), next = random(42);
                const dates = Array.from({length: 52}, (_, n) => ({x: 26 + n % 4 * 34 + floor(next() * 5 - 2), y: 57 + floor(n / 4) * 17 + floor(next() * 5 - 2), text: `${1 + floor(next() * 28)}`.padStart(2, '0') + ' ' + `${1 + floor(next() * 8)}`.padStart(2, '0'), ink: next() < .5 ? 49 : 51})).map(o => o.text === '20 04' ? {...o, text: '22 04'} : o);
                const back = wall((x, y) => { if (x < 16 || x > 163 || y < 10) return tone(56, 16, .35 + .3 * grain(x, y) + (x < 5 || x > 174 ? .15 : 0), x, y); if (x < 18 || x > 161 || y < 12) return 33; if (y > 51 && ((y - 51) % 17 < 1 || (x - 22) % 34 < 1) || y > 48 && y < 51) return 34; return tone(0, 32, .55 + .2 * grain(x, y) - (hypot(x - 18, y - 270) < 50 ? .1 : 0), x, y); });
                word(back, 'DATE DUE', 57, 26, 33, 2);
                return {pal, open: down, paint(ix, t, p) {
                    ix.set(back); const many = 14 + (t * .5) % 12 + p.mood * 13; dates.forEach((o, n) => { if (n < many) word(ix, o.text, o.x, o.y, o.ink + (n > many - 1.5 ? 3 : 0)); });
                }};
            },
        };
    }
    return {IDS, rooms, kit, clamp, smooth, part};
});

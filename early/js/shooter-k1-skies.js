/*
 * The skies of pack K1, made with the tools of shooter-worlds.js and under the same limits as all others.
 * A world of this pack goes by its id, not by its place.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK1Skies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, floor, hypot, min, max, sqrt} = Math, TAU = Math.PI * 2;
    const DIGIT = {0: '75557', 3: '71717', M: '57555'};

    function skies({w, h, ramp, clamp, wave, BAYER, random, noising}) {
        /*
         * The Deep End, on the best day of the summer. A tiled wall with depth signs, and in front of it everybody who does not want to get out:
         * in a swim ring, on an air mattress, over a noodle, astride a rubber crocodile. From down here one mostly sees how they paddle.
         * Three depths: the wall, what is lost and who is small, and the bathers. The signs go on for far too long, and behind a pane, far down
         * and tiny, somebody swims who is much too big.
         */
        function* pool(seed) {
            const pal = new Uint32Array(256), next = random(seed), rough = yield* noising(seed + 1, 8, 3), TW = 76, TH = 146, KICKS = 12, SW = 48, SH = 40, SIGN = 696, signs = new Uint8Array(w * SIGN), light = new Uint8Array(65536);
            ramp(pal, 0, 32, ['#031420', '#06283c', '#0a4058', '#146076', '#2c8494'], 0.066); ramp(pal, 32, 16, ['#02080e', '#06141e', '#0c2836'], 0.05); ramp(pal, 48, 16, ['#020a14', '#04182a', '#0a3044', '#1c5464'], 0.06); ramp(pal, 240, 8, ['#0a2430', '#46625e'], 0.08); ramp(pal, 248, 4, ['#1c5466', '#4c7478'], 0.09);
            /* What there is, twelve steps each: four skins, red, blue, yellow, white, green, black rubber. The water takes the warmth out of all of them. */
            const INKS = [['#100a1a', '#2c1e2c', '#4c3438', '#6c4a40'], ['#0a0816', '#20161e', '#402822', '#684630'], ['#06060f', '#14101a', '#281a18', '#4c3222'], ['#120e22', '#302434', '#50403e', '#70504a'],
                ['#14081a', '#3c1024', '#6c2030', '#983038'], ['#080c24', '#182450', '#28407c', '#3c5898'], ['#1c1010', '#402810', '#644618', '#785418'], ['#101820', '#28343c', '#404c4c', '#565a50'], ['#04141c', '#0a2c30', '#12483e', '#1c5c48'], ['#06080e', '#101820', '#1c2834', '#304050']];
            INKS.forEach((inks, i) => ramp(pal, 64 + i * 12, 12, inks, i < 4 ? 0.074 : 0.068));
            const RED = 5, BLUE = 6, YELLOW = 7, WHITE = 8, GREEN = 9, BLACK = 10, FOAM = 11, brighter = new Uint8Array(256 * 5); for (let k = 0; k < 5; k++) for (let i = 0; i < 256; i++) brighter[k << 8 | i] = i >= 64 && i < 184 ? min(i - (i - 64) % 12 + 11, i + k) : i;
            const lerp = (list, k) => { let i = 0; while (i < list.length - 2 && list[i + 1][0] < k) i++; const [a, p] = list[i], [b, q] = list[i + 1], f = clamp((k - a) / (b - a), 0, 1); return p + (q - p) * f * f * (3 - 2 * f); }, bump = (x, y, rx, ry) => Math.exp(-((x / rx) ** 2) - (y / ry) ** 2);

            /* ---------- A table to model on: every shape puts down how near it is, what it is made of, and how light its print is ---------- */
            const z = new Float32Array(TW * TH), stuff = new Uint8Array(TW * TH), print = new Float32Array(TW * TH); let W = TW, H = TH, MX = TW / 2;
            const clear = (a, b) => { W = a; H = b; MX = a / 2; z.fill(-99); stuff.fill(0); print.fill(0); };
            const dab = (x, y, v, what, tint = 0) => { const i = y * W + x; if (v > z[i]) { z[i] = v; stuff[i] = what; print[i] = tint; } };
            /* A shape goes over a piece of the table; f(X, y) gives the height or nothing. X is counted from the middle. They wait in a row, so that shoot() can stop for breath between them. */
            const say = {what: 0, tint: 0}, row = [], shape = (x0, y0, x1, y1, what, f) => { row.push(() => { for (let y = max(0, floor(y0)); y < min(H, y1); y++) for (let x = max(0, floor(x0 + MX)); x < min(W, x1 + MX); x++) { say.what = what; say.tint = 0; const v = f(x - MX + .5, y + .5); if (v !== undefined) dab(x, y, v, say.what, say.tint); } }); };
            const ball = (cx, cy, cz, rx, ry, what, tint = 0, deep = min(rx, ry)) => shape(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, what, (x, y) => { const e = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2; say.tint = tint; return e > 0 ? cz + deep * sqrt(e) : undefined; });
            /* A limb from a to b. left and right: how far it reaches to either side of the bone on the way. */
            function limb([ax, ay, az], [bx, by, bz], left, right, fat, what, more) {
                const long = max(1, hypot(bx - ax, by - ay)), dx = (bx - ax) / long, dy = (by - ay) / long, r = 11 * fat, rows = Array.from({length: 33}, (_, i) => [lerp(left, i / 32) * fat, lerp(right, i / 32) * fat]);
                shape(min(ax, bx) - r, min(ay, by) - r, max(ax, bx) + r, max(ay, by) + r, what, (x, y) => {
                    const k = ((x - ax) * dx + (y - ay) * dy) / long; if (k < -.12 || k > 1.05) return undefined; const u = (x - ax) * -dy + (y - ay) * dx, half = rows[clamp(Math.round(k * 32), 0, 32)][u < 0 ? 1 : 0], q = u / half; if (abs(q) >= 1) return undefined;
                    return az + (bz - az) * k + half * sqrt(1 - q * q) + (more ? more(u, k, long) : 0);
                });
            }
            const OUT = [[0, 8.6], [.25, 9.2], [.6, 7.8], [.88, 5.7], [1, 5.6]], IN = [[0, 8.2], [.2, 7.8], [.6, 6.1], [.8, 6.7], [.93, 5.9], [1, 5.3]], CALF = [[0, 5.5], [.1, 5.2], [.3, 7], [.55, 5.5], [.85, 3.3], [1, 3.4]], SHIN = [[0, 5.3], [.12, 4.9], [.38, 6.3], [.62, 4.8], [.86, 3.1], [1, 3.5]], ARM = [[0, 3.8], [.3, 4.3], [.8, 2.7], [1, 2.6]];
            /* s: which side of the body it belongs to. foot: '', 'fins' or 'socks'. turn: where the toes point. */
            function leg(hip, knee, ankle, s, who, turn = .14) {
                const {fat, skin} = who, side = s || 1, L = side > 0 ? IN : OUT, R = side > 0 ? OUT : IN, sock = who.foot === 'socks', first = skin + 1; if (hip) limb(hip, knee, L, R, fat, first, (u, k, long) => 1.5 * bump(u * side + 4, (k - .8) * long, 2.6, 6) - 1.1 * bump(u * side - 1, (k - .72) * long, 1.1, 9));
                limb(knee, ankle, side > 0 ? SHIN : CALF, side > 0 ? CALF : SHIN, .4 + .6 * fat, first, (u, k, long) => { if (sock && k > .42) { say.what = WHITE; say.tint = floor(k * long) % 9 < 2 ? -.2 : 0; } return .8 * bump(u * side + .8, (k - .45) * long, 1, 14) - .7 * bump(u * side - 2.4, (k - .4) * long, .9, 9); });
                const [kx, ky, kz] = knee, [ax, ay, az] = ankle; ball(kx, ky - .5, kz + 4.4 * fat, 4.4 * fat, 5 * fat, first, 0, 2.6);
                if (who.foot === 'fins') { shape(ax - 14, ay - 3, ax + 14, ay + 27, BLACK, (x, y) => { const fy = y - ay, fx = x - ax - side * fy * turn, half = 3.4 + max(0, fy) * .26; return abs(fx) < half && fy < 26 - abs(fx) * .2 ? az + 4 - fy * .1 + (abs(abs(fx) - half + 1) < 1 ? 1.6 : 0) + .8 * cos(fx * 1.4) * min(1, max(0, fy - 8) / 8) : undefined; }); return; }
                shape(ax - 9, ay - 4, ax + 9, ay + 18, sock ? WHITE : first, (x, y) => {
                    const fy = y - ay, fx = x - ax - side * fy * turn, half = fy < 11 ? 3.5 + max(0, fy) * .17 : 5.4, d = fx / half; let v; if (abs(d) < 1 && fy < 12.6 - .16 * (fx * side + 5)) v = az + 1 + 3.4 * sqrt(1 - d * d) - max(0, fy) * .12 + .7 * bump(fx * side + 1.4, fy - 5, 1.2, 6);
                    if (sock) say.tint = fy > 10 ? -.2 : 0; else for (let toe = 0; toe < 5; toe++) { const td = hypot((fx * side - (toe ? toe * 1.65 - 1.7 : -3.6)) / (toe ? 1.05 : 1.7), (fy - 12.7 + toe * .75) / (toe ? 2.3 : 3)); if (td < 1) v = max(v ?? -99, az + 1.6 + 2 * sqrt(1 - td * td)); } return v;
                });
            }
            /* A forearm that trails in the water, and a hand with its fingers a little apart. */
            function arm(elbow, wrist, s, who, spread) {
                limb(elbow, wrist, ARM, ARM, who.fat, who.skin + 1); const [x, y, d] = wrist, dx = x - elbow[0], dy = y - elbow[1], l = hypot(dx, dy), a = Math.atan2(dy, dx); ball(x + dx / l * 3, y + dy / l * 3, d, 3.7, 4.2, who.skin + 1, 0, 2.6);
                for (let f = 0; f < 5; f++) { const b = a + (f - 2) * (.2 + spread * .12) * s, from = 4.4, to = f === 0 ? 7.6 : 10 - abs(f - 2.4) * .7; limb([x + cos(b) * from, y + sin(b) * from, d + .6], [x + cos(b) * to, y + sin(b) * to, d], [[0, 1.15], [1, .95]], [[0, 1.15], [1, .95]], 1, who.skin + 1); }
            }
            /* Trunks around the hips: two short legs of cloth, wide open below, in one pattern. */
            const PRINTS = {plain: () => 0, stripes: u => floor(u / 4) & 1 ? .15 : -.1, hoops: (u, y) => floor(y / 5) & 1 ? .15 : -.12, check: (u, y) => floor(u / 5) + floor(y / 5) & 1 ? .14 : -.12, dots: (u, y) => hypot((u + 90) % 9 - 4, (y + (floor((u + 90) / 9) & 1) * 4) % 9 - 4) < 2.1 ? .26 : -.04,
                flowers: (u, y) => { const p = (u + 90 + floor(y / 13) * 6) % 13 - 6, q = y % 13 - 6, r = hypot(p, q); return r < 1.2 ? -.2 : r < 3 + 1.6 * cos(5 * Math.atan2(q, p) + y / 13) ? .26 : -.06; }};
            function trunks(top, hips, knees, long, who, f) {
                const wear = PRINTS[who.wear], half = 9 + 9 * who.fat; hips.forEach(([hx, hy, hz], n) => { const [kx, ky, kz] = knees[n], down = max(10, ky - hy); shape(hx - 24, top, hx + 24, hy + long + 3, who.cloth, (x, y) => { const c = (y - hy) / down, u = x - hx - (kx - hx) * max(0, c), r = (10.2 + max(0, c) * 5) * (.3 + .7 * who.fat) + .7 * sin(y * .3 + f), q = u / r; if (abs(q) >= 1 || y > hy + long + 1.2 * sin(x * .24 + f + n)) return undefined; say.tint = wear(x, y); return hz + (kz - hz) * max(0, c) + 1.8 + r * sqrt(1 - q * q) + .8 * sin(u * .62 + y * .07 + n * 2) * min(1, max(0, y - top) / 12); }); });
                shape(-half, top, half, top + 16, who.cloth, (x, y) => { const q = x / half; if (abs(q) >= 1 || y > top + 16 - abs(x) * .15) return undefined; say.tint = wear(x, y); return 11.5 * sqrt(1 - q * q) + .5 * sin(x * .45 + y * .1); });
            }

            /* ---------- What carries them ---------- */
            const tube = (at, many, r, paint) => { const pts = Array.from({length: many + 1}, (_, k) => at(k / many)); let x0 = 99, x1 = -99, y0 = 99, y1 = -99; for (const [x, y] of pts) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } shape(x0 - r, y0 - r, x1 + r, y1 + r, RED, (x, y) => { let best = -99, at1 = 0; for (let k = 0; k <= many; k++) { const [px, py, pz] = pts[k], e = r * r - (x - px) ** 2 - (y - py) ** 2; if (e > 0 && pz + sqrt(e) > best) { best = pz + sqrt(e); at1 = k / many; } } if (best < -90) return undefined; paint(at1, x, y); return best; }); };
            const ring = (inks, parts) => tube(k => { const a = k * TAU; return [27 * cos(a), 20 + 8.5 * sin(a), 15 * sin(a)]; }, 64, 8, k => { say.what = inks[floor(k * parts) % inks.length]; say.tint = abs(k * parts % 1 - .5) > .46 ? -.12 : 0; });
            const mattress = () => shape(-37, 6, 37, 33, BLUE, (x, y) => { const bend = y - .0022 * x * x, row = (bend - 7) / 5.4, n = floor(row), u = (row - n) * 2 - 1, end = 36 - (abs(u) > .6 ? 1.5 : 0); if (n < 0 || n > 3 || abs(x) > end) return undefined; const pinch = min(1, (end - abs(x)) / 4), head = x < -22; say.what = head ? RED : n & 1 ? YELLOW : BLUE; if (abs(x + 22) < 1) say.tint = -.16; return 9 + n * 2.4 + 4 * sqrt(1 - u * u) * pinch ** .5 + (abs(x % 11) < .8 ? -.6 : 0); });
            const noodle = () => tube(k => { const u = k * 2 - 1; return [32 * u, 27 - 17 * u * u, 15 - 5 * u * u]; }, 60, 5, k => { say.what = GREEN; say.tint = floor(k * 30) & 1 ? .07 : -.03; });
            function crocodile() {
                shape(-37, 6, 37, 34, GREEN, (x, y) => { const u = (x + 6) / 27, half = abs(u) < 1 ? 11 * sqrt(1 - u * u * .85) : 0, tail = x < -12 ? max(0, 7 * (1 - (-12 - x) / 25)) : 0, snout = x > 10 ? 6.4 - max(0, x - 31) ** 2 * .16 + 1.2 * bump(x - 32, 0, 3, 1) : 0, r = max(half, tail, snout), q = (y - 18 + (x > 10 ? .06 * (x - 10) : 0)) / r; if (r <= 0 || abs(q) >= 1) return undefined; if (q > .15 && q < .95) { say.what = YELLOW; say.tint = abs((x + 80) % 5 - 2.5) > 2 ? -.14 : 0; } if (x > 15 && abs(q - .02 - .16 * (floor(x / 2) & 1)) < .13) say.what = WHITE; return 4 + r * sqrt(1 - q * q); });
                for (const [x, y] of [[-20, 27], [13, 26]]) { ball(x, y, 12, 5, 4.4, GREEN); for (const d of [-3, 0, 3]) ball(x + d, y + 4, 13, 1.4, 1.6, WHITE); } ball(17, 10, 13, 4, 3.4, GREEN, .06);
            }
            /* The water closes over all of it: a broken seam of foam along the upper edge, and a line of light below that. */
            function surface(from, to, base) { row.push(() => { for (let x = 0; x < W; x++) { const X = x - MX + .5; if (X < from - 7 || X > to + 7) continue; let y = 0; while (y < base + 10 && z[y * W + x] < -50) y++; const free = X < from || X > to || y >= base + 9, level = free ? base + floor(1.4 * sin(X * .5)) : y, thick = free ? (rough[x * 9 & 255] > 120 ? 1 : 0) : 2 + floor(rough[(x * 11 & 255) + 2560] / 90); for (let k = 0; k < thick; k++) { const j = level - 1 - k; if (j >= 0) { z[j * W + x] = 30; stuff[j * W + x] = FOAM; print[j * W + x] = k; } } if (!free) for (let k = 0; k < 2; k++) if (stuff[(level + k) * W + x] !== FOAM) print[(level + k) * W + x] += .3 - k * .14; } }); }

            /* ---------- Who is here today ---------- */
            const swing = (f, s) => sin(f + (s > 0 ? Math.PI : 0)), bicycle = (f, s, hx, hy) => { const g = f + (s > 0 ? Math.PI : s < 0 ? 0 : Math.PI / 2), lift = .5 + .42 * sin(g), back = .55 - .42 * sin(g + .9), kx = hx + s * (2.4 + 3 * lift), ky = hy + 44 * cos(lift), kz = 24 * sin(lift); return [[hx, hy, 0], [kx, ky, kz], [kx - s * 2, ky + 42 * cos(back), kz - 22 * sin(back)]]; };
            const PEOPLE = [
                /* She rides a bicycle that is not there. */
                {skin: 0, cloth: RED, fat: 1, wear: 'dots', foot: '', bottom: 134, draw(f) { const legs = [-1, 1].map(s => bicycle(f, s, s * 9.6, 32)); legs.forEach((l, n) => leg(...l, n * 2 - 1, this)); trunks(20, legs.map(l => l[0]), legs.map(l => l[1]), 16, this, f); ring([WHITE, BLUE], 8); surface(-34, 34, 7); }},
                /* He lies crosswise on a mattress, his ankles crossed, one hand in the water. */
                {skin: 1, cloth: BLUE, fat: .95, wear: 'plain', foot: '', bottom: 92, draw(f) { const sway = 2.5 * sin(f); leg(null, [12, 30, 8], [23 + sway, 69, 9], -1, this, .3); leg(null, [27, 30, 7], [16 + sway, 70, 13], 1, this, .3); arm([-20, 27, 9], [-23 + 6 * sin(f), 50 + 1.5 * cos(f), 10], 1, this, .5 + .5 * sin(f)); mattress(); surface(-35, 35, 7); }},
                /* Three legs, and all of them are having a good time. */
                {skin: 3, cloth: YELLOW, fat: .84, wear: 'flowers', foot: 'socks', bottom: 128, draw(f) { const legs = [-1, 1, 0].map(s => { const k = .5 + .5 * sin(f + s * 2.1), hx = s * 11.5; return [[hx, 32, 0], [hx + s * 2 + (s ? 0 : 2 * sin(f)), 32 + 40 - k * 3, 8 + 9 * k], [hx + s * (3 + 4 * k) + (s ? 0 : 5 * sin(f)), 110 - k * 7, 2]]; }); legs.forEach((l, n) => leg(...l, [-1, 1, 0][n], this)); trunks(20, legs.map(l => l[0]), legs.map(l => l[1]), 17, this, f); ring([GREEN, YELLOW, WHITE], 9); surface(-34, 34, 7); }},
                /* A frog kick, both arms over a noodle. */
                {skin: 2, cloth: WHITE, fat: .96, wear: 'hoops', foot: 'fins', bottom: 140, draw(f) {
                    const o = .5 + .5 * sin(f), p = .5 + .5 * sin(f - .9), legs = [-1, 1].map(s => [[s * 8.4, 44, 0], [s * (11 + 9 * o), 44 + 38 - 8 * o, 6 + 12 * o], [s * (8 + 12 * p), 44 + 72 - 16 * o + 4 * p, 4]]); legs.forEach((l, n) => leg(...l, n * 2 - 1, this, .1 + .2 * p)); trunks(38, legs.map(l => l[0]), legs.map(l => l[1]), 11, this, f);
                    shape(-19, 7, 19, 46, WHITE, (x, y) => { const half = 17 - 2.6 * sin(clamp((y - 12) / 30, 0, 1) * Math.PI), q = x / half; say.tint = PRINTS.hoops(x, y); return abs(q) < 1 ? 10 * sqrt(1 - q * q) + .4 * sin(x * .5 + y * .2) : undefined; }); noodle(); shape(-26, 7, 26, 12, FOAM, (x, y) => { say.tint = y > 10 ? 2 : 1; return rough[(floor(x + 60) * 9 & 255) + 5120] / 34 + 5 > y ? 30 : undefined; }); for (const s of [-1, 1]) arm([s * 20, 12, 17], [s * (23 + 1.5 * sin(f + s)), 33, 18], s, this, .3); surface(-33, 33, 8);
                }},
                /* Off to somewhere, on a crocodile: one leg on this side, one on the other. */
                {skin: 0, cloth: GREEN, fat: 1.14, wear: 'check', foot: '', bottom: 118, draw(f) { const near = swing(f, 1), other = swing(f, -1); leg([8, 26, -9], [12 + other * 2, 58, -7], [12 + other * 6, 96, -10], 1, this); crocodile(); const hip = [-7, 15, 13], knee = [-9 + near * 2, 56 - near, 22], c = this.cloth; leg(hip, knee, [-8 + near * 7, 97 - abs(near) * 3, 16], -1, this); this.cloth = RED; shape(-22, 8, 8, 40, RED, (x, y) => { const u = (x + 7.5 - near * max(0, y - 20) * .05) / (9.4 + max(0, y - 14) * .13); say.tint = PRINTS.check(x + 40, y); return abs(u) < 1 && y > 8 + 5 * u * u && y < 36 + sin(x * .3 + f) - u * u * 2 ? 16 + 11 * sqrt(1 - u * u) : undefined; }); this.cloth = c; surface(-36, 36, 8); }}
            ];
            /* What drifts between them: a small dog who paddles, a duck from below, a ring to dive for, and goggles somebody is looking for up there. */
            const THINGS = [
                f => {
                    for (const [x, g, d] of [[-7, 0, -3], [9, 2.4, -3], [-4, 3.1, 6], [13, 5.5, 6]]) { const a = .75 * sin(f + g), kx = x - 5 * sin(a) - 1, ky = 22 + 5 * cos(a); limb([x, 17, d], [kx, ky, d + 1], [[0, 3.2], [1, 2.2]], [[0, 3.2], [1, 2.2]], 1, YELLOW); limb([kx, ky, d + 1], [kx - 5 * cos(a * .8) * .6, ky + 6, d + 1], [[0, 2.1], [1, 1.8]], [[0, 2.1], [1, 1.8]], 1, WHITE); }
                    ball(3, 14, 2, 15, 7.6, YELLOW); ball(8, 12, 5, 6.5, 5, WHITE, -.05, 5); limb([15, 11, 2], [21, 7 + 1.5 * sin(f * 2), 2], [[0, 2.2], [1, 1]], [[0, 2.2], [1, 1]], 1, YELLOW); limb([-7, 13, 3], [-14, 10, 5], [[0, 6], [1, 5]], [[0, 6], [1, 5]], 1, YELLOW); ball(-15, 9.5, 5, 6.6, 6, YELLOW, .04); ball(-20.5, 11.5, 6, 4.2, 3, WHITE, .02); ball(-23.6, 10.4, 9, 1.5, 1.3, BLACK, -.3);
                    limb([-11, 7, 11], [-9.5, 15, 11], [[0, 2], [.6, 3], [1, 1.6]], [[0, 2], [.6, 3], [1, 1.6]], 1, 2, () => 0); ball(-17, 8.6, 11, 1.1, 1.2, BLACK, -.4); surface(-22, 18, 5);
                },
                f => { for (const s of [-1, 1]) { const a = .7 * sin(f + (s > 0 ? Math.PI : 0)), kx = s * 5.5, ky = 21 + 2 * a; limb([kx, 15, 2], [kx + s, ky, 6], [[0, 1.4], [1, 1.2]], [[0, 1.4], [1, 1.2]], 1, YELLOW); shape(kx - 7, ky - 1, kx + 8, ky + 10, YELLOW, (x, y) => { const q = y - ky, u = x - kx - s, long = 7.5 + 1.2 * cos(u * 2.1); if (q < 0 || abs(u) > 1 + q * .62 || q > long * (1 - .35 * abs(a))) return undefined; say.tint = .16; return 8 + .9 * cos(u * 2.1); }); } ball(0, 12, 2, 14, 7.4, WHITE); ball(0, 13.5, 5, 9, 4.6, WHITE, .06, 5); ball(14.5, 8.5, 1, 4.5, 2.6, WHITE, -.06); surface(-15, 17, 5); },
                () => tube(k => { const a = k * TAU; return [11 * cos(a) - 2 * sin(a), 20 + 9 * sin(a), 5 * cos(a)]; }, 40, 3.2, k => { say.what = floor(k * 8) & 1 ? RED : WHITE; }),
                () => { tube(k => { const u = k * 2 - 1; return [19 * u, 13 - 7 * cos(u * 2.6) + 5 * u, -4]; }, 40, 1.4, () => { say.what = BLACK; say.tint = .2; }); for (const s of [-1, 1]) { ball(s * 7.4, 20 + s * 1.8, 3, 7, 5.4, BLACK, .16); ball(s * 7.4, 20 + s * 1.8, 6.5, 5.2, 3.8, BLUE, .02, 2); ball(s * 7.4 - 2, 18.6 + s * 1.8, 8.4, 1.6, .9, WHITE, .3, .6); } ball(0, 20, 5, 2.4, 1.3, BLACK, .2); }
            ];
            /* Light on the table, from the upper left; then the colors go into a book of pictures. */
            function* shoot(book, at) {
                for (const put of row.splice(0)) { put(); yield; }
                const deep = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -99 : z[y * W + x], step = (a, b, c) => { const p = b - a, q = c - b; return abs(p) > 7 && abs(q) > 7 ? 0 : abs(p) > 7 ? q : abs(q) > 7 ? p : (p + q) / 2; };
                for (let y = 0; y < H; y++) { if (!(y & 7)) yield; for (let x = 0; x < W; x++) {
                    const i = y * W + x, m = stuff[i]; if (!m) continue; if (m === FOAM) { book[at + i] = 251 - min(3, print[i]); continue; } const here = z[i], gx = step(deep(x - 1, y), here, deep(x + 1, y)), gy = step(deep(x, y - 1), here, deep(x, y + 1)); let v = .1 + .8 * max(0, (.5 * gx + .42 * gy + .76) / sqrt(gx * gx + gy * gy + 1));
                    for (let s = 2; s < 16; s += 2) if (deep(x - s, y - s) - here > s * 1.1 + (m > 4 ? 3.5 : 1.5)) { v *= .62; break; }
                    if (deep(x + 1, y) < -50 || deep(x - 1, y) < -50 || deep(x, y + 1) < -50) v *= .5; if (gx * gx + gy * gy > 9) v *= .85; if (m > 4) v = v * .8 + .03;
                    v = (v + print[i]) * (1.1 - y * .0022) + (rough[(y * 3 & 255) << 8 | x * 3 & 255] / 255 - .5) * .08; book[at + i] = 64 + (m - 1) * 12 + clamp(floor(v * 11 + (BAYER[(y & 3) << 2 | x & 3] - 7.5) / 15), 0, 9);
                } }
            }
            const people = new Uint8Array(PEOPLE.length * KICKS * TW * TH), things = new Uint8Array(THINGS.length * KICKS * SW * SH);
            for (const [n, who] of PEOPLE.entries()) for (let k = 0; k < KICKS; k++) { yield; clear(TW, TH); who.draw(k / KICKS * TAU); yield* shoot(people, (n * KICKS + k) * TW * TH); }
            for (const [n, draw] of THINGS.entries()) for (let k = 0; k < KICKS; k++) { yield; clear(SW, SH); draw(k / KICKS * TAU); yield* shoot(things, (n * KICKS + k) * SW * SH); }

            /* ---------- The wall ---------- */
            const stamp = (text, x0, y0, big) => [...text].forEach((ch, n) => { const rows = DIGIT[ch]; for (let y = 0; y < 5 * big; y++) for (let x = 0; x < 3 * big; x++) if (+rows[floor(y / big)] >> 2 - floor(x / big) & 1) signs[(y0 + y) * w + x0 + n * 4 * big + x] = 1; });
            /* It is getting deeper. It has been for a while. */
            [['3', 14, 4], ['30', 110, 4], ['300', 10, 4], ['3000', 108, 4], ['30000', 6, 3], ['300000', 106, 3], ['3000000', 4, 2]].forEach(([text, x, big], n) => { const y = SIGN - 40 - n * 96; stamp(text, x, y, big); stamp('M', x + text.length * 4 * big + 2, y + 5 * big - 10, 2); });
            /* The pane: a round window in the wall with a rim of brass, and behind it the real depth. */
            const PX = 138, PY = 158, PR = 34; for (let y = -PR - 5; y <= PR + 5; y++) for (let x = -PR - 5; x <= PR + 5; x++) { const r = hypot(x + .5, y + .5); if (r > PR + 4.5) continue; const X = PX + x; if (X < 0 || X >= w) continue; const a = Math.atan2(y, x) / TAU * 10 + 10.25, bolt = hypot((a % 1 - .5) * TAU * PR / 10, r - PR - 2) < 1.5; signs[(PY + y) * w + X] = r < PR - .5 ? 2 : r < PR + .5 ? 3 : 4 + clamp(floor(3.4 - (x + y) / PR * 2.2 + (bolt ? 2 : 0) - (r > PR + 3.5 ? 2 : 0)), 0, 7); }
            /* The one who is too big, breast stroke, twelve steps: shoulders, a bathing cap, arms and legs that open and close. Beside this swimmer, other people are dots. */
            const GW = 46, GH = 30, giant = new Uint8Array(GW * GH * KICKS); for (let k = 0; k < KICKS; k++) {
                yield; const f = k / KICKS * TAU, o = .5 - .5 * cos(f), rods = [[20, 15, 31, 14, 4], [31, 14, 35, 13.6, 2]]; for (const s of [-1, 1]) { const ex = 27 + 9 * (1 - o), ey = 14 + s * (4 + 5 * o); rods.push([28, 14 + s * 2.4, ex, ey, 1.6], [ex, ey, 36 - 13 * o + 7 * (1 - o), 14 + s * (1.4 + 9 * o * (1 - o * .4)), 1.2]); const p = .5 + .5 * sin(f + .6), kx = 12 + 3 * p, ky = 15 + s * (2 + 6 * p); rods.push([20, 15 + s * 2, kx, ky, 2.1], [kx, ky, 4 + 5 * p, 15 + s * (1.4 + 8 * p), 1.4]); }
                for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let c = 0; for (const [ax, ay, bx, by, r] of rods) { const q = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1), d = hypot(x - ax - (bx - ax) * q, y - ay - (by - ay) * q); if (d < r) c = max(c, y - ay - (by - ay) * q < 0 ? 58 : 56); } const cap = hypot(x - 38, y - 13.5); if (cap < 3.2) c = cap < 3.2 && x > 37 ? 62 : 59; giant[(k * GH + y) * GW + x] = c; }
            }
            /* The net of light that water throws on a wall. */
            for (let y = 0; y < 256; y++) { if (!(y & 7)) yield; for (let x = 0; x < 256; x++) { const a = abs(sin(x / 256 * TAU * 5 + 1.6 * sin(y / 256 * TAU * 3))), b = abs(sin(y / 256 * TAU * 6 + 1.4 * sin(x / 256 * TAU * 4 + 1))); light[y << 8 | x] = max(0, 8 - min(a, b) * 26); } }
            /* Who comes when, and where: never two of a kind in a row, and mostly along the sides. */
            const ORDER = [0, 4, 1, 3, 2, 0, 1, 4, 3, 2], LEFTS = [-6, 104, 4, 110, 0, 108, -4, 100, 2, 106], DRIFT = [0, 2, 1, 3], beat = Array.from({length: 20}, () => ({k: next() * KICKS, x: floor(next() * 9) - 4, y: floor(next() * 14) - 7, fast: .8 + next() * .4}));
            /* Pictures of wide x tall from a book, clipped to the screen; the net of light plays on them too. */
            function show(ix, book, at, wide, tall, X0, Y0, lx, ly) {
                for (let y = max(0, -Y0); y < tall && Y0 + y < h; y++) { const src = at + y * wide, line = (Y0 + y) * w + X0, net = (y + ly & 255) << 8; for (let x = max(0, -X0); x < wide && X0 + x < w; x++) { const c = book[src + x]; if (c) ix[line + x] = brighter[light[net | x + lx & 255] >> 1 << 8 | c]; } }
            }
            return {pal, paint(ix, t, live) {
                const wall = floor(live.s * 0.3), base = SIGN << 10, l1 = floor(t * 5), l2 = floor(t * 3.4), deep = live.open, stroke = floor(t * 2.2) % KICKS * GH, gx = floor(PX - GW / 2 + 9 * wave(t * .021)), gy = PY - 12 + floor(4 * wave(t * .034));
                for (let y = 0, i = 0; y < h; y++) {
                    const v = y - wall + base, ty = v % 12, sv = v % SIGN, sg = sv * w, row = (y & 3) << 2, bend = floor(1.5 * wave(y / 90 + t * 0.12)), dim = 17 - y * 0.034 - deep * 3, net = (v + l1 & 255) << 8;
                    for (let x = 0; x < w; x++, i++) {
                        const u = x + bend + 12, tx = u % 12, dots = BAYER[row | x & 3], sign = signs[sg + x];
                        if (sign > 1) {
                            if (sign > 2) { ix[i] = sign === 3 ? 48 : 64 + (YELLOW - 1) * 12 + sign - 3; continue; }
                            const px = x - gx, py = sv - gy, big = px >= 0 && px < GW && py >= 0 && py < GH ? giant[(stroke + py) * GW + px] : 0; if (big) { ix[i] = big; continue; }
                            ix[i] = 49 + clamp(floor((PY + PR - sv) * .07 + dots / 12 + (abs((x + sv * .5) % 23 - 9) < 3 ? 1 : 0)), 0, 7); continue;
                        }
                        if (u >= 90 && u < 114) { ix[i] = tx === 0 || ty === 0 ? 33 : 38 + (dots >> 3) + (light[net | u + l2 & 255] >> 1); continue; }
                        if (sign) { ix[i] = tx === 0 || ty === 0 ? 241 : 244 + (dots >> 3); continue; }
                        const tile = ((floor(u / 12) * 7 + floor(v / 12) * 13) % 5) * 0.7;
                        ix[i] = clamp(floor(dim + tile + light[net | u - l2 & 255] * 0.7 + dots / 16 - (tx === 0 || ty === 0 ? 6 : 0) + (tx === 1 || ty === 1 ? 2 : 0)), 0, 31);
                    }
                }
                /* The others down there: three swimmers with rings, each two pixels wide. */
                for (let k = 0; k < 3; k++) { const y = PY + 15 - k * 13 + wall - base % SIGN, x = PX - 19 + k * 17 + floor(3 * wave(t * .03 + k * .3)), Y = ((y % SIGN) + SIGN) % SIGN; if (Y < h - 3) { const i = Y * w + x; ix[i] = ix[i + 1] = 63; ix[i + w] = 60; ix[i + w + 1 - (floor(t * 1.5 + k) & 1)] = 58; } }
                /* Then what drifts, then the bathers. All of them bob; none of them hurries. */
                for (let near = 0; near < 2; near++) {
                    const s = floor(live.s * (near ? 0.6 : 0.42)), PITCH = near ? 106 : 118, first = -floor(s / PITCH) - 2, lean = (live.ship - 0.5) * (near ? 6 : 3), wide = near ? TW : SW, tall = near ? TH : SH;
                    for (let r = first; r < first + 6; r++) {
                        const id = (r % 10 + 10) % 10, b = beat[near * 10 + id], n = near ? ORDER[id] : DRIFT[id % 4], X0 = floor((near ? LEFTS[id] : 40 + (id * 37) % 64) + b.x - lean + 2 * wave(t * .05 * b.fast + b.k / 8)), Y0 = floor(r * PITCH + s + b.y + 1.6 * wave(t * .16 * b.fast + b.k)), kick = floor(t * 3.2 * b.fast + b.k) % KICKS; if (Y0 >= h || Y0 + tall < 0) continue;
                        show(ix, near ? people : things, (n * KICKS + kick) * wide * tall, wide, tall, X0, Y0, l2 + X0, l1 + Y0 - s & 255);
                        /* Bubbles rise from their feet. */
                        const foot = Y0 + (near ? PEOPLE[n].bottom : 30); if (near || n < 2) for (let k = 0; k < (near ? 5 : 3); k++) { const up = (t * .22 * b.fast + k * .37 + b.k) % 1, x = X0 + floor(wide / 2 + ((k * 23 + id * 7) % 40 - 20) * wide / TW + 2.4 * wave(up * 2 + k * .3)), y = foot - floor(up * (near ? 62 : 26)); if (x < 1 || x >= w - 2 || y < 1 || y >= h - 2) continue; const i = y * w + x; if (k & 1) ix[i] = 251; else { ix[i - w] = ix[i - 1] = 251; ix[i + 1] = ix[i + w] = 249; } }
                    }
                }
            }};
        }

        /* Loose Ends. The sky is a jumper: five pixels to a stitch. In every row of people one of them is not a person. */
        const PEOPLE = ['...11.....', '...11.....', '.111111111', '11.11...1.', '...11.....', '..1111....', '..1..1....', '.11..11...'], SHIP = ['....2.....', '...222....', '...232....', '..22222...', '.2222222..', '.22.2.22..', '.2..3..2..', '..........'];
        const TREE = ['....1.....', '...111....', '..11111...', '...111....', '..11111...', '.1111111..', '....1.....', '....1.....'], EYE = ['..........', '..11111...', '.1.....1..', '1..222..1.', '1..222..1.', '.1.....1..', '..11111...', '..........'];
        const BAND = ['4.4.4.4.4.', '.4.4.4.4.4'], LINE = ['1111111111'], WAVE = ['5...5...5.', '.5.5.5.5.5', '..5...5...'], GAP = ['..........'];
        const ROWS = [[PEOPLE, 1], [GAP], [BAND], [GAP], [WAVE], [GAP], [TREE], [GAP], [LINE], [GAP], [EYE], [GAP], [LINE], [GAP], [BAND], [GAP], [WAVE], [GAP]].flatMap(([rows, people]) => rows.map((row, i) => ({row, ship: people ? SHIP[i] : null})));
        function knitted(seed) {
            const pal = new Uint32Array(256), next = random(seed), SW = 5, SH = 4, YARNS = 6, holes = new Uint8Array(64 * 64), many = ROWS.length;
            /* A ramp of eight for every wool: ground, cream, silver, gold, red, green. */
            [['#0c0a26', '#1e2054', '#30387c'], ['#1c1412', '#443830', '#5c5040'], ['#142034', '#30445c', '#4c6474'], ['#2c1c08', '#644814', '#7c5c1c'], ['#28040c', '#701830', '#8c2438'], ['#041a1c', '#144844', '#1c605a']].forEach((inks, i) => ramp(pal, i * 8, 8, inks, i === 0 ? 0.05 : i === 4 ? 0.066 : 0.076));
            ramp(pal, 48, 8, ['#020108', '#0a0618', '#1a1030'], 0.03);
            holes.fill(255); for (let n = 0; n < 72; n++) { let at = floor(next() * holes.length); const long = 2 + floor(next() * 7), worth = floor(next() * 40); for (let j = 0; j < long; j++, at = at + 64 & 4095) holes[at] = worth; } // a dropped stitch runs down
            /* Where in the stitch a pixel lies: two legs that lean together, light on the upper edge. */
            const leg = new Int8Array(SW * SH); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const a = abs(x - 2), v = (y + 4 - a) % 4; leg[y * SW + x] = x === 2 ? 1 : v === 0 ? 2 : v === 3 ? 4 : 6 - (x > 2 ? 1 : 0); }
            return {pal, paint(ix, t, live) {
                const s = floor(live.s * 0.42), loose = 5 + live.open * 13, mine = floor(live.ship * 35);
                for (let y = 0; y < h; y++) {
                    for (let x = 0, i = y * w; x < w; x++, i++) {
                        /* The whole cloth breathes a little, a pixel at a time. */
                        const u = x + floor(1.4 * wave(y / 120 + t * 0.07)) + 10, v = y - s + (1 << 18) + floor(1.6 * wave(x / 150 - t * 0.05)), cx = floor(u / SW), cy = floor(v / SH), px = u - cx * SW, py = v - cy * SH, band = ROWS[cy % many], half = cy % (many * 2) >= many ? 5 : 0;
                        const at = (cx + half) % 10, person = band.ship && floor((cx + half) / 10) === floor((mine + half + 2) / 10), k = (person ? band.ship : band.row)[at], hole = holes[(cy & 63) << 6 | cx & 63];
                        if (hole < loose) { ix[i] = 48 + (py === 1 && (hole & 1) || px === 0 ? 4 : px === 4 ? 3 : 1); continue; } // dropped: what is behind it is not a sky
                        const wool = k === '.' ? 0 : +k, shade = leg[py * SW + px] - ((BAYER[(y & 3) << 2 | x & 3] + (hole & 63)) > 170 ? 1 : 0);
                        ix[i] = wool * 8 + clamp(shade, 0, 7);
                    }
                }
            }};
        }

        /* Paper Weather. A map at night: two coasts that are two faces, asleep and nose to nose, and the weather between them. */
        const MARKS = [
            ['.......1.......', '.1.....1.....1.', '..1.........1..', '.....11111.....', '....1222221....', '...122222221...', '...122122122...', '11.122222221.11', '...122222221...', '...121222121...', '....1211121....', '.....11111.....', '..1.........1..', '.1.....1.....1.', '.......1.......'],
            ['......1111......', '....11222211....', '...1222222221...', '.1112222222221..', '12222222222222..', '122222222222222.', '122222222222222.', '.11111111111111.', '................', '..1...1...1...1.', '.1...1...1...1..', '1...1...1...1...'],
            ['1111..1...11.', '...1.11..1..1', '.111..1...11.', '...1..1......', '1111.111.....'], ['.....1..1...11.', '.....1..1..1..1', '111..1111...11.', '........1......', '........1......'], ['.111..', '1...1.', '...1..', '..1...', '......', '..1...'],
            ['1...1', '1...1', '11111', '1...1', '1...1'], ['1....', '1....', '1....', '1....', '11111']
        ];
        function weather(seed) {
            const pal = new Uint32Array(256), next = random(seed), TALL = 288, coast = new Int16Array(TALL), map = new Uint8Array(w * TALL), marks = new Uint8Array(w * TALL), lids = new Uint8Array(w * TALL);
            ramp(pal, 0, 16, ['#0a1228', '#14264a', '#1c3a64', '#285078'], 0.055); ramp(pal, 16, 16, ['#1c1410', '#3c2e24', '#54422e', '#645038'], 0.07); ramp(pal, 32, 4, ['#0a1020', '#30587c'], 0.07); ramp(pal, 36, 4, ['#141020', '#604838'], 0.075); ramp(pal, 40, 8, ['#241020', '#a04838', '#c0a068'], 0.078); ramp(pal, 48, 8, ['#0a1024', '#5c7ca0', '#8ca4b8'], 0.078); ramp(pal, 56, 4, ['#04050c', '#100c1c'], 0.03);
            /* The line of a face from the forehead to the neck: [height, how far it reaches out]. */
            const FACE = [[0, 26], [26, 30], [52, 37], [70, 33], [78, 36], [104, 54], [112, 53], [118, 42], [126, 44], [134, 49], [139, 43], [145, 48], [153, 42], [160, 40], [174, 47], [188, 43], [200, 28], [224, 21], [256, 22], [288, 26]];
            for (let y = 0; y < TALL; y++) { let i = 0; while (FACE[i + 1][0] < y) i++; const [y0, a] = FACE[i], [y1, b] = FACE[i + 1], k = (y - y0) / (y1 - y0), s = k * k * (3 - 2 * k); coast[y] = floor(a + (b - a) * s); }
            const at = y => (y % TALL + TALL) % TALL;
            /* The other one lies half a face lower. */
            for (let y = 0; y < TALL; y++) for (let x = 0; x < w; x++) {
                const left = coast[y] - x, right = coast[at(y + 40)] - (w - 1 - x), in1 = max(left, right); map[y * w + x] = in1 > 0 ? min(63, 32 + in1) : max(0, 31 + in1);
                for (const [v, u] of [[y, x], [at(y + 40), w - 1 - x]]) { const lid = 78 + floor(5 * sin(clamp((u - 14) / 17, 0, 1) * Math.PI)); if (u > 13 && u < 32 && v === lid) lids[y * w + x] = 1; if (u > 13 && u < 32 && v > lid && v < lid + 5 && (u - v + 200) % 5 === 0) lids[y * w + x] = 1; if (hypot((u - 23) / 9, (v - 77) / 5.4) < 1) lids[y * w + x] |= hypot(u - 25, v - 77) < 2.6 ? 4 : 2; }
            }
            const stamp = (m, x0, y0, ink) => MARKS[m].forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.' && x0 + x < w) marks[at(y0 + y) * w + x0 + x] = ink + (c === '2' ? 4 : 2); }));
            stamp(0, 84, 22, 40); stamp(2, 82, 44, 48); stamp(1, 62, 84, 48); stamp(3, 64, 102, 48); stamp(5, 100, 128, 48); stamp(0, 72, 168, 40); stamp(4, 82, 188, 48); stamp(1, 86, 214, 48); stamp(2, 90, 232, 48); stamp(6, 60, 252, 48); stamp(3, 150, 204, 48); stamp(4, 8, 8, 48);
            const shake = Array.from({length: 4}, () => next() * TAU);
            return {pal, paint(ix, t, live) {
                const s = floor(live.s * 0.45), awake = live.open > 0.72, turn = t * 0.05;
                for (let y = 0, i = 0; y < h; y++) {
                    const v = at(y - s), r = v * w, V = y - s, crease = ((V % 96) + 96) % 96, row = (y & 3) << 2, a = 1.7 * sin(V * 0.021 + shake[0] + turn) + 0.9 * sin(V * 0.043 - turn * 1.6 + shake[1]);
                    for (let x = 0; x < w; x++, i++) {
                        const dots = BAYER[row | x & 3], m = marks[r + x], land = map[r + x]; if (m) { ix[i] = m; continue; }
                        const lid = lids[r + x]; if (lid && awake && lid > 1) { ix[i] = lid & 4 ? 56 : 52; continue; } if (lid & 1) { ix[i] = 57; continue; }
                        /* Lines of equal pressure, or of equal sleep. */
                        const p = a + 1.5 * wave(x * 0.0047 + V * 0.0016 + turn * 0.2) + 1.1 * wave(x * 0.0031 - V * 0.0027 + shake[2]), f = p * 2.2 - floor(p * 2.2), line = f < 0.11, fold = (x + 30) % 60 === 0 || crease === 0, lit = (x + 30) % 60 === 1 || crease === 1;
                        if (line) { ix[i] = (land > 32 ? 38 : 34) + (dots > 7 ? 1 : 0); continue; }
                        const step = (floor((x + 30) / 60) + floor((V + 960) / 96) & 1) * 1.6 + (fold ? -4 : lit ? 3 : 0) + dots / 16;
                        if (land > 32) ix[i] = 16 + clamp(floor(8 + step - (land - 32) * 0.12 + (land < 35 ? 4 : 0)), 0, 15); else ix[i] = clamp(floor(5.4 + step + (land > 27 && (land & 1) ? 3 : 0) + f * 2), 0, 15);
                    }
                }
            }};
        }

        return {k1a: pool, k1b: knitted, k1c: weather};
    }
    return skies;
});

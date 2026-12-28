/*
 * The sky of the TV world: whatever happens to be on. One picture for each kind of stage.
 *   MORNING   (formation, and wherever nobody flies) the show for the smallest: hills of card, a sun on a stick, a lawn of felt patches
 *   CHANNELS  (scroll) somebody cannot decide: weather, cooking, a western, a quiz, a film about the sea, a shop, and round again
 *   GALA      (dance, boss) Saturday night: an orchestra under an arch of lamps, and a floor that turns
 * Weather, cooking and quiz are the floors Uncle Static presents later. Between two channels the picture rolls once, with a strip of grey
 * snow at the join; with less motion it is dissolved. Which channel is on hangs on time as the game feels it: when that runs back, so do they.
 * floors: the pictures of shooter-static-look.js. All of it is made for this site; no show, channel or person in it is a real one.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterTvSkies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, max, min, floor, hypot, atan2, PI} = Math, TAU = PI * 2, W = 180, H = 270, SIZE = W * H, N = 256;
    const EACH = 8.5, ROLL = .7, KINDS = {formation: 'morning', scroll: 'channels', dance: 'gala', boss: 'gala'}, CHANNELS = ['weather', 'cooking', 'western', 'quiz', 'sea', 'shop'], SHARED = {weather: 1, cooking: 2, quiz: 3};
    /* Runs of 32 steps, as many as a picture needs: the usual colors, and those of the highest difficulty. */
    const COLORS = {
        morning: [[
            [['#0c2440', '#164468', '#28648c', '#4c88a0'], .064], [['#10240c', '#24481c', '#3c6c2c', '#64903c'], .062], [['#301808', '#6c3c10', '#a06c1c', '#c89c3c'], .07],
            [['#280c1c', '#58203c', '#843858', '#a86078'], .058], [['#0c2424', '#1c4c48', '#30746c', '#58988c'], .064], [['#201830', '#48406c', '#746c98', '#a09cb8'], .072]
        ], [
            [['#1c0c30', '#38205c', '#5c3c84', '#8464a4'], .058], [['#2c1008', '#5c2814', '#8c4824', '#b07040'], .06], [['#08282c', '#145458', '#30847c', '#64a898'], .07],
            [['#241c08', '#50400f', '#7c6820', '#a08c40'], .064], [['#300c1c', '#64203c', '#943c5c', '#b0647c'], .058], [['#101c30', '#2c4468', '#587498', '#8ca0b8'], .072]
        ]],
        western: [[
            [['#241038', '#5c2448', '#944038', '#bc7038'], .062], [['#200c10', '#48201c', '#743c24', '#985c38'], .058], [['#2c1408', '#64380f', '#94602c', '#b0885c'], .066], [['#0c1c14', '#1c3c28', '#38603c', '#5c8050'], .06]
        ], [
            [['#081c30', '#144460', '#2c7480', '#64a08c'], .062], [['#0c1020', '#20284c', '#3c4878', '#606c9c'], .058], [['#141c24', '#34444c', '#586c70', '#849490'], .066], [['#280c20', '#541c44', '#7c3c68', '#a06088'], .058]
        ]],
        sea: [[
            [['#04101c', '#083048', '#0c5468', '#308088'], .06], [['#081c14', '#104030', '#20644c', '#488868'], .056], [['#28100c', '#642c20', '#98503c', '#b88060'], .062], [['#0c0c20', '#20204c', '#3c3c74', '#606498'], .056]
        ], [
            [['#0c0820', '#241848', '#443070', '#705498'], .056], [['#200c18', '#4c1c34', '#783850', '#9c607c'], .056], [['#082420', '#145048', '#307c6c', '#64a08c'], .064], [['#100818', '#281434', '#482850', '#6c4874'], .054]
        ]],
        shop: [[
            [['#1c0824', '#401450', '#682c78', '#904c98'], .052], [['#281408', '#684010', '#a07424', '#c8a454'], .07], [['#0c1c28', '#24485c', '#4c7c90', '#88acb8'], .07], [['#28080c', '#5c1820', '#903038', '#b05c5c'], .056]
        ], [
            [['#08201c', '#104840', '#247060', '#4c9480'], .058], [['#201c24', '#504c5c', '#84808c', '#b0acb4'], .072], [['#28100c', '#642c1c', '#9c5434', '#bc845c'], .064], [['#0c1430', '#1c306c', '#3c549c', '#6480b8'], .056]
        ]],
        gala: [[
            [['#0c0820', '#20144c', '#3c2470', '#603c94'], .05], [['#281006', '#6c380c', '#a86c1c', '#d0a040'], .07], [['#200810', '#50142c', '#802848', '#a04c68'], .054], [['#0a0a14', '#20202c', '#3c3848', '#605c6c'], .06], [['#0c1828', '#1c3c5c', '#346488', '#6090ac'], .064]
        ], [
            [['#200810', '#4c1424', '#782c3c', '#984c58'], .054], [['#0c2020', '#24504c', '#4c8078', '#84aca0'], .07], [['#0c1028', '#1c2858', '#344884', '#5870a4'], .054], [['#0c0c0c', '#242020', '#443c38', '#6c625c'], .06], [['#241808', '#54400f', '#846c24', '#a89450'], .066]
        ]]
    };
    /* Hills of card, from far to near: where, how high, how long a wave, bank, how light, what is printed on them, how fast they go by. */
    const HILLS = [{y: 72, a: 9, k: 3, bank: 5, v: 12, print: 0, go: 2.2}, {y: 84, a: 8, k: 4, bank: 3, v: 13, print: 1, go: 4}, {y: 97, a: 7, k: 5, bank: 4, v: 14, print: 2, go: 6.5}];
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => (v = clamp(v)) * v * (3 - 2 * v), wrap = (v, n) => (v % n + n) % n;

    function create({ramp, noise, BAYER, wave}, floors) {
        const soft = noise(431, 6, 4), pals = {}, tables = {}, drops = {}, c = (bank, v) => bank << 5 | (v < 0 ? 0 : v > 31 ? 31 : v), dot = (x, y) => BAYER[(y & 3) << 2 | x & 3] / 16, S = (x, y) => soft[(y & 255) << 8 | x & 255] - 128;
        const palOf = (show, second) => pals[show + second] ||= COLORS[show][+second].reduce((pal, [stops, cap], i) => { ramp(pal, i * 32, 32, stops, cap); return pal; }, new Uint32Array(256));
        const table = (name, fn) => tables[name] ||= (() => { const t = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) t[y << 8 | x] = fn(x, y); return t; })();
        const drop = (name, wide, tall, fn) => drops[name] ||= (() => { const d = new Uint8Array(wide * tall); for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) d[y * wide + x] = fn(x, y); return {d, wide, tall}; })();
        const hang = (ix, {d, wide, tall}, x0) => { x0 = wrap(floor(x0), wide); for (let y = 0; y < tall; y++) for (let x = 0; x < W; x++) ix[y * W + x] = d[y * wide + (x + x0) % wide]; };
        /* A floor seen from low down: one distance for each row. top: the horizon; near: how large a step at the lower edge. */
        const lie = (ix, map, {top, near, turn = 0, x = 0, z = 0, dark = 8}) => {
            const ca = cos(turn), sa = sin(turn);
            for (let y = top; y < H; y++) {
                const v = y - top + 1, step = near * 84 / (v + 6), fog = dark * smooth(1 - v / 80), row = y * W, cx = x - 90 * step, cz = -step * 150, du = step * ca, dw = step * sa; let u = cx * ca - cz * sa + 65536, w = cx * sa + cz * ca + z + 65536;
                for (let q = 0; q < W; q++, u += du, w += dw) { const k = map[(w & 255) << 8 | u & 255], s = (k & 31) - fog + dot(q, y); ix[row + q] = k & 224 | (s < 0 ? 0 : s); }
            }
        };
        const light = (ix, x, y, rx, ry, by) => { for (let j = max(0, floor(y - ry)); j < min(H, y + ry); j++) for (let i = max(0, floor(x - rx)); i < min(W, x + rx); i++) { const e = ((i - x) / rx) ** 2 + ((j - y) / ry) ** 2; if (e >= 1) continue; const at = j * W + i, q = (ix[at] & 31) + by * (e > .72 ? .5 : 1) + dot(i, j) * .9; ix[at] = ix[at] & 224 | (q > 31 ? 31 : q); } };
        /* Cut out and set in: px says what is at (u, v), 0 to leave it; anything else is a color, and one more. */
        const cut = (ix, x, y, w, h, px, under = 104) => { x = floor(x); y = floor(y); for (let v = max(0, -y); v < h && y + v < under; v++) for (let u = max(0, -x); u < w && x + u < W; u++) { const k = px(u, v); if (k) ix[(y + v) * W + x + u] = k - 1; } };

        const SHOWS = {
            morning(ix, t) {
                const LINE = 104, patches = table('felt', (x, y) => {
                    const px = x >> 6, py = y >> 6, u = x & 63, v = y & 63, kind = [0, 2, 1, 3, 1, 3, 0, 2, 2, 0, 3, 1, 3, 1, 2, 0][py * 4 + px], bank = [1, 4, 5, 3][kind], base = [15, 13, 9, 11][kind], seam = u < 2 || v < 2, stitch = (u > 3 && u < 6 && (v & 7) < 4) || (v > 3 && v < 6 && (u & 7) < 4);
                    const print = kind === 0 ? hypot((u & 15) - 8, (v & 15) - 8) < 3 : kind === 1 ? (u + v & 15) < 5 : kind === 2 ? (u >> 3 ^ v >> 3) & 1 : abs((u & 31) - 16) + abs((v & 31) - 16) < 7;
                    return seam ? c(bank, 5) : stitch ? c(5, 22) : c(bank, base + (print ? 4 : 0) + S(x * 2, y * 2) / 40);
                });
                hang(ix, drop('paper', 256, LINE, (x, y) => c(0, 7 + y * .17 + ((x >> 4) + (y >> 4) & 1 ? 1.2 : 0) + dot(x, y))), t * 1.2);
                /* The sun is on a stick, and its rays go round a little like a cogwheel. */
                const sx = 132 + 3 * sin(t * .5), sy = 40 + 3 * sin(t * .37), roll = t * .22;
                cut(ix, sx - 24, sy - 24, 48, 80, (u, v) => { const x = u - 23.5, y = v - 23.5, r = hypot(x, y), a = atan2(y, x) + roll; if (r < 13) return 1 + c(2, r > 11.4 ? 13 : 23 + (x + y < -6 ? 3 : 0) - (hypot(abs(x) - 8, y - 4) < 2.4 ? 7 : 0) - (abs(abs(x) - 4.5) < 1 && abs(y + 2) < 1.8 ? 20 : 0) - (abs(x) < 4.2 && abs(y - 6 + x * x * .16) < .8 ? 20 : 0)); if (r < 22 && r > 14.5 && abs(wrap(a / TAU * 10, 1) - .5) < .30 - (r - 14.5) * .025) return 1 + c(2, 17); return y > 13 && abs(x) < 1.2 ? 1 + c(5, 9) : 0; });
                /* Two clouds hang on threads, and the threads go up out of the picture. */
                for (const [n, y0] of [[0, 26], [1, 50]]) { const x = wrap(n * 130 + 24 + t * (3 + n), 250) - 50, y = y0 + 2.4 * sin(t * .8 + n * 2); cut(ix, x, 0, 44, 70, (u, v) => { const w = v - y; if (w < -4 && (u === 12 || u === 31)) return 1 + c(5, 13); const d = min(hypot(u - 12, w - 3) - 8, hypot(u - 23, w) - 10, hypot(u - 33, w - 4) - 7, max(abs(u - 22) - 14, abs(w - 7) - 4)); return d < 0 ? 1 + c(5, d > -1.2 ? 14 : 25 - (w > 5 ? 4 : 0)) : 0; }); }
                HILLS.forEach((hill, n) => {
                    const far = t * hill.go; for (let x = 0; x < W; x++) {
                        const p = floor(x + far), u = wrap(p, 256), top = hill.y + hill.a * sin(u / 256 * TAU * hill.k / (n ? 1 : 1)) + hill.a * .5 * sin(u / 256 * TAU * (hill.k * 2 + 1) + n);
                        for (let y = max(0, floor(top)); y < LINE; y++) { const d = y - top, on = hill.print === 0 ? (u + y * 2 & 15) < 4 : hill.print === 1 ? hypot((u & 15) - 8, (floor(d) & 15) - 9) < 3 : (floor(d) & 7) < 3; ix[y * W + x] = c(hill.bank, d < 1.5 ? 24 : hill.v + (on ? 4 : 0) - d * .12 + dot(x, y)); }
                    }
                    /* Card trees stand on it, each on its foot. */
                    for (let k = 0; k < 3; k++) { const at = wrap(k * 97 + n * 43 - far, 291) - 30, u = wrap(floor(at + 9 + far), 256), foot = hill.y + hill.a * sin(u / 256 * TAU * hill.k) + hill.a * .5 * sin(u / 256 * TAU * (hill.k * 2 + 1) + n) + 3, tall = 15 + n * 3; cut(ix, at, foot - tall, 18, tall, (x, y) => { const v = tall - y; if (v < 5) return abs(x - 8.5) < 1.6 ? 1 + c(2, 10) : 0; const e = k & 1 ? hypot(x - 8.5, y - 5.5) - 6 : abs(x - 8.5) - (y + 1) * .62 ; return e < 0 && x < 16 ? 1 + c(k & 1 ? 1 : 4, e > -1.3 ? 9 : 19 - (x > 9 ? 3 : 0)) : 0; }, LINE); }
                });
                lie(ix, patches, {top: LINE, near: 1.05, x: 24 * sin(t * .09), z: t * 14, turn: .16 * sin(t * .07), dark: 5});
            },
            western(ix, t) {
                const LINE = 108, sand = table('sand', (x, y) => { const h = S(x, y), crack = abs(S(x + 40, y * 2)) < 5, tie = abs(x - 128) < 20 && (y & 15) < 5, rail = abs(abs(x - 128) - 13) < 2; return rail ? c(0, 27) : tie ? c(1, 9) : c(2, 14 + h / 22 - (crack ? 5 : 0)); });
                hang(ix, drop('mesas', 420, LINE, (x, y) => {
                    const sun = hypot(x - 200, y - 74), far = 78 - ((x / 61 | 0) * 37 % 23) * (wrap(x, 61) > 9 && wrap(x, 61) < 50 ? 1 : 0), m = wrap(x + 20, 105), wide = 17 + ((x + 20) / 105 | 0) * 7 % 15, near = abs(m - 52) < wide - (101 - y) * .12 + 3 ? 52 + ((x + 20) / 105 | 0) * 11 % 17 : abs(m - 52) < wide + 14 ? 66 + (abs(m - 52) - wide) * 2.4 : 101;
                    if (y > near) { const band = (y + (S(x, 9) >> 5)) % 9; return c(1, 20 - (m - 30) * .17 + (band < 3 ? 3 : 0) + (S(x * 5, 77) > 30 ? -2 : 0)); } if (y > far) return c(1, 21 + dot(x, y)); if (sun < 25) return c(0, (y - 74) % 6 > 3 && y > 70 ? 21 : 30); return c(0, 6 + y * .2 + (floor(y / 7) & 1 ? 1.3 : 0) + dot(x, y));
                }), 110 + 34 * sin(t * .06) + t * 1.5);
                lie(ix, sand, {top: LINE, near: 1.1, x: 128 + 12 * sin(t * .1), z: t * 34, turn: .1 * sin(t * .13), dark: 6});
                for (let k = 0; k < 4; k++) { // a cactus comes by, on the left and on the right
                    const part = wrap(t * .11 + k / 4, 1), near = part ** 3, size = .25 + near * 1.6, x = 90 + (k & 1 ? 1 : -1) * (26 + near * 128) + 6 * sin(t * .1), foot = LINE + 3 + near * 168, w = floor(26 * size), h = floor(38 * size);
                    cut(ix, x - w / 2, foot - h, w, h, (u, v) => { const a = u / size - 13, b = v / size, arm = (s, y0, y1) => abs(a - s * 8) < 2.4 && b > y0 && b < y1 || abs(b - y1) < 2.4 && a * s > 0 && a * s < 10; const on = abs(a) < 3.6 && b > 1 || arm(-1, 10, 21) || arm(1, 6, 16); return on ? 1 + c(3, (floor(a) & 1 ? 20 : 14) - (a > 1 ? 3 : 0)) : 0; }, H);
                }
            },
            /* Under water. Light comes down in ribbons; a very large animal goes by, in no hurry. */
            sea(ix, t) {
                const ray = new Uint8Array(W * 2); for (let x = 0; x < W * 2; x++) ray[x] = clamp(5 + 3 * wave(x / 47 + t * .05) + 2.4 * wave(x / 21 - t * .037), 0, 11);
                for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) ix[y * W + x] = c(0, 25 - y * .083 + ray[x + (y * .42 | 0)] * (1 - y / 330) - 5 + dot(x, y));
                const wx = 230 - wrap(t * 9, 420), wy = 84 + 7 * sin(t * .3), flick = sin(t * 1.1);
                cut(ix, wx, wy - 34, 170, 80, (u, v) => { const x = (u - 66) / 66, y = v - 34, body = u < 132 ? 25 * (1 - abs(x) ** 2.6) ** .6 * (1 - u / 400) : 0, tail = u >= 118 ? 3.5 + (u - 118) * .02 : 0, yy = y - (u > 96 ? (u - 96) * .09 * flick - (u - 96) * .1 : 0), fluke = u > 142 && abs(yy) < (u - 142) * .72 && abs(yy) > (u - 156) * .9; if (abs(yy) > max(body, tail) && !fluke) return abs(u - 62 - (y - 20) * .8) < 8 && y > 16 && y < 38 ? 1 + c(3, 11) : 0; const belly = yy > body * .42 && u < 92; return 1 + c(belly ? 0 : 3, u > 23 && u < 27 && y > 1 && y < 5 ? 2 : belly ? (floor(yy) % 3 ? 19 : 14) : 17 - yy * .22 + (y < -body + 2 ? 3 : 0)); }, H);
                for (let k = 0; k < 9; k++) { const x0 = 6 + k * 21 + (k * 7 & 3), tall = 60 + k * 53 % 78; for (let y = H - tall; y < H; y++) { const v = (H - y) / tall, x = x0 + 9 * v * wave(t * .16 + k * .3 - v * .5), leaf = floor(3.4 + 3 * abs(sin(y * .22 + k))) * (1 - v * .7); for (let u = floor(x - leaf); u <= x + leaf; u++) if (u >= 0 && u < W) ix[y * W + u] = c(1, abs(u - x) < 1 ? 20 : 11 + (u < x ? 3 : 0)); } }
                for (let k = 0; k < 14; k++) { const out = k % 7, x = wrap(t * 13 * (k < 7 ? 1 : -.8) + out * 13 + k * 3, 240) - 30, y = (k < 7 ? 44 : 176) + (out * 29 % 31) + 3 * sin(t + k); cut(ix, x, y, 9, 6, (u, v) => { const a = k < 7 ? u : 8 - u; return hypot((a - 5.4) / 3.3, (v - 2.5) / 2.4) < 1 || a < 3 && abs(v - 2.5) < 3 - a ? 1 + c(2, v < 2 ? 25 : 18) : 0; }, H); }
            },
            /* A shop that never shuts: a velvet table turns, and on it is one of everything. */
            shop(ix, t) {
                const HUB = 150, spin = t * .16; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                    const u = x - 90, v = (y - HUB) * 1.55, r = hypot(u, v), a = atan2(v, u) + spin; if (r > 172) { const s = wrap((atan2(y - HUB, u) - spin * .3) / TAU * 18, 1); ix[y * W + x] = c(3, (s < .5 ? 11 : 16) + dot(x, y)); continue; }
                    const ring = r / 43 | 0, inside = r - ring * 43, many = [1, 6, 12, 18][ring] || 18, slot = wrap(a / TAU * many + ring * .37, 1) - .5, across = slot * TAU / many * (ring * 43 + 21.5), along = inside - 21.5, d = ring ? hypot(across, along) : r; let k;
                    if (inside < 2) k = c(1, 25); else if (d < 14) { const good = floor(wrap(a / TAU * many + ring * .37, many)) % 3; k = d > 12 ? c(1, 22) : good === 0 ? (d > 5 && d < 8 ? c(1, 28) : d < 3 ? c(2, 28) : c(3, 12)) : good === 1 ? (abs(across) + abs(along) < 8 ? c(2, across + along < 0 ? 27 : 18) : c(0, 7)) : (abs(across) < 6 && abs(along) < 6 ? c(3, abs(across) < 1.6 || abs(along) < 1.6 ? 28 : 18) : c(2, 9)); } else k = c(0, 13 + ((floor((u * cos(spin) - v * sin(spin)) / 7) + floor((u * sin(spin) + v * cos(spin)) / 7)) & 1 ? 2.5 : 0) - r * .02 + dot(x, y));
                    ix[y * W + x] = k;
                }
            },
            gala(ix, t) {
                const LINE = 112, parquet = table('dance', (x, y) => { const u = (x & 63) - 32, v = (y & 63) - 32, star = min(abs(u) * 2.6 + abs(v), abs(u) + abs(v) * 2.6, (abs(u) + abs(v)) * .9 + abs(abs(u) - abs(v)) * 1.7) < 25, ring = abs(max(abs(u), abs(v)) - 30) < 1.6; return ring ? c(1, 13) : star ? c(1, atan2(v, u) / PI * 8 + 16 & 1 ? 15 : 20) : c(2, 13 + ((u >> 2) + (v >> 4) & 1 ? 2 : 0)); });
                hang(ix, drop('hall', 256, LINE, (x, y) => {
                    const u = wrap(x, 64) - 32, r = hypot(u, (y - 62) * .8), arch = r < 26 && y < 62 || abs(u) < 26 && y >= 62, rim = !arch && (r < 31 && y < 62 || abs(u) < 31 && y >= 62), lamp = wrap(y < 62 ? atan2(y - 62, u) * 8 : y / 4.2, 1) < .5; if (rim) return c(1, lamp ? 27 : 11); if (!arch) return c(2, 11 + (x % 8 < 4 ? 3 : 0) + dot(x, y));
                    return c(0, (y < 60 ? 6 + y * .12 : 13) + 5 * max(0, 1 - hypot(u, y - 74) / 30) + dot(x, y));
                }), 40 + 26 * sin(t * .08));
                /* The orchestra in two rows, each behind its lit desk; the bows go together. */
                for (let row = 0; row < 2; row++) for (let k = 0; k < 8 + row; k++) {
                    const gap = 25, x = 90 + (k - (7 + row) / 2) * gap - 26 * sin(t * .08) * (.5 + row * .2), y = 74 + row * 18 + 1.2 * sin(t * 2.2 + k * .9), kind = (k * 5 + row * 3) % 4, bow = 3.4 * sin(t * 2.2 + row);
                    cut(ix, x - 9, y - 6, 19, 24, (u, v) => { const a = u - 9; if (v < 7 && hypot(a, v - 3.4) < 3.4) return 1 + c(3, a < -1 ? 15 : 9); if (kind < 2 && abs(v - 8 - (a - bow) * .3) < .7 && abs(a - bow) < 7) return 1 + c(1, 22); if (kind === 2 && abs(a - 3 - v * .2) < 1.6 && v > 4 && v < 13) return 1 + c(1, 25); if (kind === 3 && hypot(a - 5, v - 9) < 4) return 1 + c(1, hypot(a - 5, v - 9) < 2 ? 9 : 24); if (v > 11 && v < 18 && abs(a) < 6) return 1 + c(4, v < 13 ? 26 : 12); return v > 6 && abs(a) < 3 + (v - 6) * .5 ? 1 + c(3, 6) : 0; }, LINE);
                }
                lie(ix, parquet, {top: LINE, near: 1.05, x: 32 + 90 * sin(t * .05), z: 40 + 90 * cos(t * .05), turn: t * .12, dark: 5});
                for (const n of [0, 1]) { const x = 90 + (n ? 48 : -48) * cos(t * .31), y = 200 + (n ? 34 : -34) * sin(t * .23); light(ix, x, y, 40, 21, 5); }
            }
        };

        const one = new Uint32Array(SIZE), two = new Uint32Array(SIZE), seen = {s: 0}; let now = 0;
        function put(into, ix, show, t, second) {
            let pal; const shared = SHARED[show]; if (shared) { pal = floors(second).floor(ix, shared, t, seen); } else { SHOWS[show](ix, t); pal = palOf(show, second); } for (let i = 0; i < SIZE; i++) into[i] = pal[ix[i]];
        }
        const showOf = (view, feel) => { const kind = KINDS[view.stageKind] || 'morning'; if (kind !== 'channels') return {on: kind, was: '', k: 1}; const at = max(0, feel), n = floor(at / EACH), part = at - n * EACH; return {on: CHANNELS[n % CHANNELS.length], was: n && part < ROLL ? CHANNELS[(n - 1) % CHANNELS.length] : '', k: part / ROLL}; };
        return {
            showOf,
            paint(pixels, ix, t, view) {
                const second = view.game?.difficulty === 'abyss', feel = view.flow === undefined ? t : view.flow, show = showOf(view, view.calm ? feel / .12 : feel); seen.wheel = t * .35; now = view.calm ? 7 : (view.flow === undefined ? t : view.flow) + 20;
                put(show.was ? one : pixels, ix, show.on, now, second); if (!show.was) return;
                put(two, ix, show.was, now, second); const k = smooth(show.k);
                if (view.calm) { for (let i = 0; i < SIZE; i++) pixels[i] = dot(i % W, i / W | 0) < k ? one[i] : two[i]; return; }
                const BAR = 30, up = floor(k * (H + BAR)); for (let y = 0; y < H; y++) { const from = y + up; if (from < H) pixels.set(two.subarray(from * W, from * W + W), y * W); else if (from >= H + BAR) pixels.set(one.subarray((from - H - BAR) * W, (from - H - BAR) * W + W), y * W); else for (let x = 0; x < W; x++) { const v = 22 + (soft[(from * 7 + floor(t * 24) * 31 & 255) << 8 | x * 3 & 255] ^ x * 37 + y * 91) % 44; pixels[y * W + x] = (255 << 24 | v + 5 << 16 | v << 8 | v) >>> 0; } }
            }
        };
    }
    return {create, KINDS, CHANNELS, SHARED, EACH, ROLL, COLORS};
});

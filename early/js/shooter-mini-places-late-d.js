/*
 * The rooms of the small bosses of Carry the One, made like those of shooter-mini-places-late-a.js and with its tools.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-mini-places.js'), require('./shooter-mini-places-late-a.js'), require('./shooter-brush.js'), require('./shooter-k5-tiles.js')); else root.ShooterMiniPlacesLateD = make(root.ShooterMiniPlaces, root.ShooterMiniPlacesLateA, root.ShooterBrush, root.ShooterK5Tiles);
})(typeof self !== 'undefined' ? self : this, function (first, late, brush, tiles) {
    'use strict';
    const {clamp, smooth, part} = first, {E, B, P, L, O} = brush, {GLYPHS} = tiles;
    const W = 180, H = 270, IDS = ['coins', 'offbyone', 'wireframe'], {floor, abs, sin, cos, min, max, sqrt, PI} = Math, hypot = (x, y) => sqrt(x * x + y * y);
    const bit = (n, u, v) => GLYPHS[n & 15][v & 7] >> (7 - (u & 7)) & 1;

    function rooms(tools) {
        const {T, C, scene, box, dot, grain, cloud, across} = late.studio(tools);
        const tilewise = (x, y, k) => ((x >> 3) * 7 + (y >> 3) * 5 + (x >> 3) * (y >> 3) * 3) % 41 < smooth(k) * 42; // a room that loads, a few tiles here and a few there
        return {
            /* Coin Return: inside the machine. The coins go down the runs, and the boxes at the bottom are nearly full. */
            coins: () => scene([[['#0c0c18', '#24243c', '#4c4868'], .045], [['#2c1c10', '#7c5428', '#c89848'], .085], [['#140c10', '#3c2028', '#6c3c3c'], .045], [['#7c5418', '#ffd868'], .111], [['#102028', '#285868', '#589098'], .06]],
                (x, y) => T(0, .26 + (x % 60 < 1 || y % 54 < 1 ? -.2 : 0) + (hypot(x % 60 - 6, y % 54 - 6) < 1.6 ? .26 : 0) + .1 * grain(x, y * 2) - y / 1400, x, y),
                [[B(90, 132, 150, 176, 6), C(2)], [B(90, 132, 138, 164, 4), C(2), {v: -.34, flat: true}],
                    ...[[26, 66, 116, 78], [154, 98, 64, 110], [26, 130, 116, 142], [154, 162, 64, 174]].flatMap(([a, b, c, d]) => [[L([a, b, 2.4], [c, d, 2.4]), C(1), {tex: x => x % 12 < 1 ? -.3 : 0}], [E(a, b, 4), C(1), {v: .1}]]),
                    [B(90, 248, 176, 44, 3), C(4)], ...[34, 90, 146].flatMap(x => [[B(x, 248, 44, 32, 3), C(0), {v: -.24}], [B(x, 230, 24, 4, 1), C(1), {v: .16}]]), [B(90, 22, 40, 10, 3), C(1)], [B(90, 22, 22, 3, 1), C(0), {v: -.3}]], tilewise,
                (ix, t, p) => { /* one coin after the other, with a stop at every corner */
                    const runs = [[30, 60, 114, 71], [150, 92, 68, 103], [30, 124, 114, 135], [150, 156, 68, 167]];
                    for (let n = 0; n < 5; n++) { const k = part(n / 5 + t * .045), r = floor(k * 4), u = part(k * 4), [a, b, c, d] = runs[r], x = a + (c - a) * u, y = b + (d - b) * u; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const q = hypot(i, j); if (q < 4.4) dot(ix, x + i, y + j, q > 3.3 ? 82 : abs(i) < 1 ? 78 : 92 - floor((i + j) * .8)); } }
                    const full = 5 + p.mood * 9 - p.down * 6; for (const x0 of [34, 90, 146]) for (let y = 262; y > 262 - full - (x0 % 5); y -= 2) for (let x = x0 - 19; x < x0 + 19; x++) dot(ix, x, y, (x + y * 3) % 7 < 1 ? 74 : 86 - floor((262 - y) * .2)), dot(ix, x, y - 1, 76); }),
            /* Off by One: a hall with a long carpet. Every seventh column has slipped, the lamp too, and they have hung the picture to match. */
            offbyone: () => scene([[['#0e1c2c', '#28486c', '#5880a0'], .055], [['#2c1010', '#7c3030', '#b86848'], .07], [['#241c10', '#6c5430', '#b09058'], .08], [['#6c5020', '#ffe8a8'], .111], [['#102418', '#2c5c40', '#689868'], .06]],
                (x, y) => { const col = x >> 4, v = y + (col % 4 === 2 ? 8 : 0); return v > 214 ? T(1, .34 + ((x + v) % 16 < 2 || (x - v + 400) % 16 < 2 ? .2 : 0) + .08 * grain(x, v) - (v < 220 ? .16 : 0), x, y) : v > 200 ? T(2, .4 - (v - 200) / 60 + (v < 203 ? .2 : 0), x, y) : v > 146 ? T(2, .26 + (x % 16 < 1 ? -.16 : x % 16 < 3 ? .1 : 0) + (v < 150 ? .24 : 0), x, y) : T(0, .34 + ((x & 15) > 5 && (x & 15) < 10 && v % 24 > 6 && v % 24 < 14 && !((x & 15) === 5 + (v % 24 - 6) % 5) ? .13 : 0) + .05 * grain(x, v), x, y); },
                [[33, 1], [113, 0], [147, 0]].flatMap(([x, k]) => [[B(x, 92 + k * 8, 26, 36, 1), C(2), {v: .1}], [B(x, 92 + k * 8, 19, 29), C(4), {v: -.1, tex: (u, v) => v > 98 + 6 * sin(u / 5) ? .2 : 0}]]).concat([[L([72, 0, .8], [72, 40, .8]), C(2)], [P(62, 54, 82, 54, 77, 40, 67, 40), C(3), {v: .1}], [B(20, 190, 26, 5, 1), C(2), {v: .14}], [L([12, 192, 1.6], [12, 216, 1.6]), C(2)], [L([28, 192, 1.6], [28, 216, 1.6]), C(2)], [E(20, 176, 8, 11), C(4), {v: .1}], [B(20, 185, 12, 6, 2), C(1)]]), across,
                (ix, t, p) => { /* a dropped antler tip walks along the skirting, one column at a time; the wrong column drops a little farther */
                    const k = floor(t * 1.5) % 14, x0 = k * 16 - 24; for (let x = 0; x < 13; x++) for (let j = -2; j <= 2; j++) if (abs(j) < 1.5 || x < 3 || x > 9) dot(ix, x0 + x, 206 + j + ((x0 + x >> 4) % 4 === 2 ? -8 : 0), 90 - abs(j) * 2);
                    const drop = floor(p.mood * 1.5) * 8; if (drop) for (const c of [4, 9]) for (let y = H - 1; y >= drop; y--) for (let x = c * 16; x < c * 16 + 16; x++) ix[y * W + x] = ix[(y - drop) * W + x];
                    if (p.down > .3) for (let j = 0; j < 7; j++) for (let i = 0; i < 28; i++) dot(ix, 76 + i, 228 + j, T(4, .7, i, j)); }),
            /* Wire Frame: a desert of 41 lines. The sun was counted too. */
            wireframe: () => { const HOR = 108, peaks = [[-10, 0], [18, 34], [34, 16], [58, 52], [82, 14], [104, 40], [128, 10], [150, 46], [172, 20], [196, 0]], ridge = x => { for (let i = 1; i < peaks.length; i++) if (x <= peaks[i][0]) { const [a, b] = peaks[i - 1], [c, d] = peaks[i]; return HOR - b - (d - b) * (x - a) / (c - a); } return HOR; };
                return scene([[['#02030a', '#080c24', '#141a40'], .02], [['#0c2c3c', '#1c7c8c', '#58e0d8'], .1], [['#1c0820', '#702860', '#e870b8'], .095], [['#4c4c60', '#e8e8f0'], .11]],
                    (x, y) => { if (y > HOR) return T(0, .3 + (y - HOR) / 500, x, y); const r = ridge(x); if (y > r) return T(0, .12, x, y); const d = hypot(x - 128, y - 44); return d < 25 ? (y % 6 < 1 + max(0, y - 36) / 7 ? T(0, .3, x, y) : T(2, .72 - (y - 20) / 90, x, y)) : (x * 37 + y * 91) % 1013 < 2 ? 88 : T(0, .4 - y / 420, x, y); },
                    peaks.slice(1).flatMap(([x, y], i) => [[L([peaks[i][0], HOR - peaks[i][1], .5], [x, HOR - y, .5]), C(1), {v: .2, flat: true}], [L([x, HOR - y, .4], [x + (i & 1 ? 7 : -7), HOR, .4]), C(1), {v: -.2, flat: true}]]), (x, y, k) => abs(y - HOR) < smooth(k) * 170,
                    (ix, t, p) => { const go = part(t * .35), swell = p.mood * 5; for (let x = 0; x < W; x++) dot(ix, x, HOR, 40); /* the floor comes nearer, line by line, and has a hill or two when things get serious */
                        for (let n = 0; n < 12; n++) { const z = (n + 1 - go) / 1.6, y0 = HOR + 74 / z; if (y0 > H + 12 || z < .2) continue; for (let x = 0; x < W; x++) dot(ix, x, y0 - swell / z * max(0, sin((x - 90) * z / 26 + n * 1.7 - floor(t * .35) * 0)) * .8, clamp(25 + floor(9 / z + 4), 26, 43)); }
                        for (let k = -9; k <= 9; k++) for (let y = HOR + 2; y < H; y++) { const x = 90 + (k + .5) * (y - HOR) * .34; dot(ix, x, y, clamp(25 + floor((y - HOR) / 11), 25, 39)); }
                        const n = 0xf8 + floor(t) & 0xff; for (let d = 0; d < 4; d++) for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) if (bit(d < 2 ? 0 : d === 2 ? n >> 4 : n, u, v)) dot(ix, 10 + d * 8 + u, 12 + v, 84); }); }
        };
    }
    return {IDS, rooms};
});

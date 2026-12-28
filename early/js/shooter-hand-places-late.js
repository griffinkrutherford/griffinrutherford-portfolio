/*
 * The places of six large bosses of the later worlds, painted like those of shooter-hand-places.js: behind the canvas, inside the oven, the paper night,
 * the filings, the weather house, the china cupboard. When and where each takes part is in shooter-boss-places.js; the signs stand where they always stood.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-scene.js'), require('./shooter-hand-places-more.js')); else root.ShooterHandPlacesLate = make(root.ShooterScene, root.ShooterHandPlacesMore);
})(typeof self !== 'undefined' ? self : this, function (scene, first) {
    'use strict';
    const {OPEN, W, H, SIZE, clamp, smooth, part, lit, palette} = first, {floor, abs, sin, cos, min, max, atan2, sqrt} = Math, PI = Math.PI, TAU = PI * 2, hypot = (x, y) => sqrt(x * x + y * y);

    Object.assign(first.ART, {
        /* The Restorer: behind the picture. Old wood, old cloth, and everything that was ever mended on it. What comes through is wet. */
        *k3b(tools) {
            yield* scene.ready(tools);
            const {wave, BAYER} = tools, pal = palette(tools, [['#120c14', '#33281f', '#54432f', '#755f40'], .066], [['#0e080a', '#2e1a14', '#5a3820', '#8c6034'], .062], [['#1c0a1c', '#4c1c40', '#843a60', '#b8688c'], .066], [['#1c140c', '#5c4418', '#a88434', '#f0d088'], .1], [['#080c22', '#182650', '#38588c', '#8cacc8'], .085], [['#1c1c24', '#4c4c54', '#90908c', '#d0ccc0'], .09], [['#08100e', '#142a26', '#2c4c3c', '#547050'], .05]);
            const HOLES = [[46, 64, 15], [132, 82, 12], [58, 176, 13], [128, 196, 16]];
            const s = scene(tools, {turn: .07, nod: .05, eye: [-14, -8, 0], mid: [90, 135], far: 200}), {grain, cloud} = s, Z = 200, DEEP = 17;
            const BARS = [[-116, -170, 34, 340], [82, -170, 34, 340], [-116, 116, 232, 34], [-116, -150, 232, 34], [-10, -170, 17, 340], [-116, -10, 232, 16]], under = (x, y) => { for (const [a, b, c, d] of BARS) if (x > a && x < a + c && y > b && y < b + d) return true; return false; };
            const light = (x, y) => 1.05 - hypot(x + 70, y - 110) / 330;
            const patch = (x, y) => max(abs(x - 44 + (y - 58) * .12) - 17, abs(y - 58 - (x - 44) * .12) - 14) + 1.3 * wave(x / 13) + wave(y / 9), wire = x => 96 - 15 * (1 - (x / 78) ** 2);
            s.face([-150, -190, Z], [300, 0, 0], [0, 380, 0], (u, v, x, y) => {
                const l = light(x, y), weave = ((floor(x * 1.1) + floor(y * 1.1) & 1) - .5) * .035, pull = .07 * wave(cloud(x, y) * 2.4 + (x + y) / 170), shade = under(x - 7, y + 9) ? .17 : under(x - 11, y + 14) ? .09 : 0, q = patch(x, y), stain = hypot((x + 52) / 26, (y + 74) / 20) + (cloud(x * 3, y * 3) - .5) * .7;
                if (q < 0) return 0 + lit(.36 + l * .34 + weave * 2 - shade + (q > -1.3 ? -.12 : 0) + (q > -4 && part((x - y) / 5) < .3 ? .2 : 0)); if (hypot(x - 52, y - 92) < 9 && abs(y - 92) > 99) return 0;
                return 0 + lit(.16 + l * .46 + weave + pull - shade + (q < 2.2 ? -.12 : 0) + (stain < 1 ? stain > .86 ? -.13 : -.055 : 0) - (abs(y - wire(x) + 9) < 1 && abs(x - 6) < 78 ? .1 : 0));
            }); yield;
            const wood = (l, along, x, y, seed) => { const a = along ? y : x, b = along ? x : y, knot = hypot((a - 40 * wave(seed) - 30) / 9, (b % 34 - 14) / 4), ring = wave((b + 2.4 * wave(a / 70 + seed)) / 5.5 + (knot < 2 ? 1 / (knot + .4) : 0)); return 1 + lit(l + ring * .07 + (grain(along ? x * 5 : x, along ? y : y * 5) - .5) * .13 - (knot < .7 ? .18 : 0)); };
            BARS.forEach(([a, b, c, d], n) => { const along = d > c, seed = n * .37 + .1, bow = along ? 1.6 * wave(n * .3) : 0; s.block(a + bow, b, Z - DEEP + (n > 3 ? 4 : 0), c, d, DEEP - (n > 3 ? 4 : 0) - .2, (side, u, v, x, y, z) => { const l = light(x, y); if (side === 0) { const e = min(u * c, (1 - u) * c, v * d, (1 - v) * d); return wood(.16 + l * .42 + (e < 1.6 ? .12 : 0), along, x, y, seed); } return wood((side === 1 ? x < 0 ? .1 : .34 : y > 0 ? .08 : .4) * (.6 + l * .5), along, side === 1 ? z * 2 : x, y, seed); }); }); yield;
            /* Corners held with wedges, the cloth folded over and tacked down, two eyes of brass with a wire between them. */
            for (const [x, y, a] of [[-84, 112, 1], [82, 112, -1], [-84, -114, -1], [82, -114, 1]]) s.face([x - 9, y - 6 * a, Z - DEEP - 1], [18, 9 * a, 0], [2, 9, 0], (u, v) => 1 + lit(.52 - u * .12 - (v < .2 ? .2 : 0)));
            const fold = (o, a, b, n) => s.face(o, a, b, (u, v, x, y) => { const e = v + .16 * (cloud(u * 260 + n * 40, n * 33) - .5) + .05 * wave(u * 9 + n); if (e > .84) return -1; const tack = abs(part(u * 12 + .13 * wave(u * 3)) - .5), hold = abs(v - .5) < .11 && tack < .06; return hold ? 5.6 : 0 + lit(.3 + light(x, y) * .34 + (e > .78 ? .14 : 0) - (tack > .42 ? .1 : 0) + (cloud(x * 4, y * 4) - .5) * .12); });
            fold([-116, -170, Z - DEEP - .6], [0, 340, 0], [19, 0, 0], 0); fold([116, 170, Z - DEEP - .6], [0, -340, 0], [-19, 0, 0], 1); fold([116, 150, Z - DEEP - .7], [-232, 0, 0], [0, -20, 0], 2); fold([-116, -150, Z - DEEP - .7], [232, 0, 0], [0, 20, 0], 3); yield;
            for (let x = -72; x < 84; x += 3) s.face([x, wire(x), Z - 9], [3.2, wire(x + 3) - wire(x), 0], [0, 1.5, 0], () => 5.42, x > -72); for (const x of [-73, 85]) s.ink(...[s.seen(x, 98, Z - DEEP - 3)].flatMap(([a, b]) => [a - 6, b - 6, a + 6, b + 6]), Z - DEEP - 3, (X, Y) => { const [a, b] = s.seen(x, 98, Z - DEEP - 3), q = hypot(X - a, Y - b); return q < 5 && q > 2 ? 3 + lit(.55 - (X - a + Y - b) * .06) : -1; });
            /* A slip of paper with a seal, and a web nobody has disturbed. */
            s.face([-74, -56, Z - .6], [31, 3, 0], [-2, 19, 0], (u, v) => { const e = min(u, 1 - u) * 31 + .8 * wave(v * 2) , f = min(v, 1 - v) * 19 + .7 * wave(u * 3); if (min(e, f) < .7 || u + v < .16) return -1; if (hypot(u * 31 - 24, v * 19 - 6) < 4.2) return 2.55 - (hypot(u * 31 - 24, v * 19 - 6) < 2 ? .15 : 0); return 5 + lit(.42 - (v > .3 && v < .86 && u > .1 && u < .9 && part(v * 5) < .3 && cloud(u * 200, floor(v * 5) * 40) > .36 ? .16 : 0) - (abs(u - .52) < .02 ? .08 : 0)); });
            { const [a, b] = s.seen(9, 114, Z - 6); s.ink(a, b, a + 34, b + 30, Z - 8, (x, y) => { const u = x - a, v = y - b, q = hypot(u, v), t = atan2(v, u) / (PI / 2); return t > .02 && t < .98 && (part(t * 4) < .9 / (q * .4 + .5) || q < 30 && abs(part(q / 7 + .16 * abs(part(t * 4) - .5)) - .5) < .07) && q < 33 ? 5.24 : hypot(u - 17, v - 15) < 1.7 ? 5.02 : -1; }); }
            const rear = yield* s.done({bend: 1.1, steps: 9, rim: .1}); yield;
            /* What is on the other side: water by night, a small ship, and gold around it. */
            const f = scene(tools), moon = [122, 74]; yield* f.wall(10, (x, y) => {
                const e = min(x, W - 1 - x, y, H - 1 - y); if (e < 16) { const along = min(x, W - 1 - x) < min(y, H - 1 - y) ? y : x, scroll = wave(along / 27) * 2.2; return 3 + lit(.4 + .3 * sin(e / 16 * PI * 2.2) + (abs(e - 8 - scroll) < 1.5 ? .24 : 0) + (min(x, y) < 16 ? .12 : -.08) - (e < 1.2 || e > 14.6 ? .3 : 0)); }
                const d = hypot(x - moon[0], y - moon[1]), hill = 150 + 9 * wave(x / 120 + .1) + 4 * wave(x / 47) + 2 * cloud(x * 6, 3), brush = (cloud(x * 2, y * 5) - .5) * .16; if (d < 13) return 5 + lit(.9 - (x - moon[0] + y - moon[1]) * .012); const u = x - 70, v = y - 163;
                if (v < 9 && v > 0 && abs(u) < 13 - v * .55) return 1 + lit(.3 + (v < 2 ? .25 : 0)); if (v <= 0 && v > -34 && (abs(u) < .8 || u > 1 && u < (v + 34) * .42 || u < -1 && u > -(v + 30) * .34)) return abs(u) < .8 ? 1.3 : 5 + lit(.42 - u * .018 + brush);
                if (y < hill) return 4 + lit(.2 + (y - 14) * .0022 + .4 * smooth(1.2 - d / 52) + brush); if (y < 170) return 6 + lit(.3 + brush * 2 + (y - hill < 2 ? .2 : 0)); return 4 + lit(.16 + brush + (abs(x - moon[0] - 6 * wave(y / 13)) < 3 + (y - 170) * .09 && cloud(x * 3, y * 9) > .42 ? .42 : wave(y / 6.5 + cloud(x * 2, y) * 2) > .72 ? .12 : 0));
            }); const front = yield* f.done({bend: .5, steps: 9, rim: 0});
            return {pal,
                open: (x, y, k) => { const f = 1 - ((y - 135) / 150) ** 2, d = abs(x - 90 - (y - 135) * .3); return k >= 1 || d < smooth(k) ** 1.4 * 330 * (f * .75 + .1); }, // one cut, and the cloth folds back
                paint(ix, t, p) {
                    const wet = p.act === 'tell' ? smooth(p.p) : p.act ? 1 : 0, sag = clamp(p.mood), torn = clamp(p.mood - 1), round = clamp(p.down * 1.5), half = abs(cos(round * PI)) * 90, face = round > .5 ? front : rear, back = round <= .5, cx = 90 + p.side * 46;
                    if (!round) ix.set(rear); else for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) ix[i] = abs(x - 89.5) >= half ? 1 : face[y * W + clamp(floor(90 + (x - 89.5) / max(1, half) * 90), 0, W - 1)];
                    if (round || !back) return;
                    if (sag) for (let y = 18; y < 252; y++) for (let x = 14; x < 166; x++) { const i = y * W + x; if (ix[i] >> 4 === 0) ix[i] = clamp(ix[i] + floor(sag * 3 * wave(x / 82 + (((y % 130) / 130 - .5) ** 2) * 1.6) + BAYER[(y & 3) << 2 | x & 3] / 16), 1, 15); }
                    if (torn) for (const [a, b, q] of HOLES) for (let y = b - q - 3; y < b + q + 3; y++) for (let x = a - q - 3; x < a + q + 3; x++) { const i = y * W + x, d = hypot(x - a, (y - b) * 1.2) + 2.5 * wave(atan2(y - b, x - a) / TAU * 5 + a) + .8 * wave((x * 3 + y * 5) / 11), r = q * torn; if (ix[i] >> 4 !== 0 || d > r + 1.6) continue; const ex = abs(x - a - 3 * wave(t * .05 + b)) - 5, ey = y - b; ix[i] = d > r ? (y > b ? 13 : 9) : d > r - 1.6 ? 1 : abs(ey) < 4 && hypot(ex, ey * 1.4) < 3.2 ? hypot(ex, ey) < 1.4 ? 49 : 60 : 48; }
                    if (wet) for (let y = max(0, p.y - 40); y < min(H, p.y + 34); y++) for (let x = floor(cx - 31); x < cx + 31; x++) { const i = y * W + x, u = x - cx, v = y - p.y + 6, a = atan2(v, u) / TAU, e = 24 * wet - hypot(u, v * 1.1) - 2.6 * wave(a * 6 + .3) - 1.6 * wave(a * 11 + .1); if (e <= 0 || ix[i] >> 4 > 1) continue; const deep = ix[i] & 15; ix[i] = 32 + clamp(floor(deep * .5 + (e < 1.6 ? 1 : e < 4 ? 5 : 3) + (hypot(u + 7 * wet, v + 8 * wet) < 3.4 * wet ? 5 : 0)), 1, 14); }
                }};
        },

        /* Grandmother's Good Pot: inside the oven. The rods hang one behind the other, the near ones thick, and every one has sagged in its own way. */
        *k2a(tools) {
            yield* scene.ready(tools);
            const {wave, BAYER} = tools, pal = palette(tools, [['#0c0a12', '#231a20', '#42302c', '#6a4a3a'], .05], [['#0a0810', '#1a141a', '#30242a', '#4a3a3a'], .034], [['#1c1014', '#5a2410', '#b8581a', '#ffc058'], .1], [['#121218', '#34343e', '#6c6c74', '#a4a09c'], .07], [['#1c120e', '#6c4a28', '#c89454', '#f0d090'], .095], [['#0a0c16', '#181f30', '#2e3a50', '#4c5c70'], .048]);
            const s = scene(tools, {eye: [0, 0, 0], mid: [90, 112], far: 150}), {grain, cloud} = s, X = 96, TOP = 112, LOW = -158, NEAR = 40, FAR = 330;
            const soot = (a, b) => (cloud(a * 1.2, b * 1.2) - .5) * .28 + (grain(a * 2, b * 2) - .5) * .08, plate = (a, b, w, h) => { const p = part(a / w), q = part(b / h), e = min(p * w, (1 - p) * w, q * h, (1 - q) * h), r = hypot(min(p, 1 - p) * w - 5, min(q, 1 - q) * h - 5); return e < .9 ? -.17 : e < 2 ? .07 : r < 1.9 ? r < 1 ? .2 : -.1 : 0; };
            const burnt = (a, b) => { const c = floor(a / 13), w = 1.4 + 1.2 * wave(c * .37), long = 26 + 30 * abs(wave(c * .61)); return part(c * .618) < .4 && b < long && abs(part(a / 13) * 13 - 6.5 - wave(b / 30)) < w * (1 - .5 * b / long) + (b > long - 4 ? .8 : 0); };
            for (const side of [-1, 1]) { s.face([X * side, LOW, NEAR], [0, 0, FAR - NEAR], [0, TOP - LOW, 0], (u, v, x, y, z) => { const rail = [-96, -34, 40].some(r => abs(y - r) < 3.2), under = [-96, -34, 40].some(r => y < r - 3 && y > r - 9); return rail ? 3 + lit(.34 + soot(z, y) + ([-96, -34, 40].some(r => abs(y - r - 2) < 1) ? .2 : 0)) : 0 + lit(.3 + plate(z + 20, y + 10, 74, 88) + soot(z, y) - (z - 90) * .0006 - (under ? .14 : 0) - (burnt(z, TOP - y) ? .14 : 0)); }); yield; }
            s.face([-X, TOP, NEAR], [X * 2, 0, 0], [0, 0, FAR - NEAR], (u, v, x, y, z) => 1 + lit(.3 + soot(x, z) + plate(x + 48, z, 96, 74))); yield;
            s.face([-X, LOW, NEAR], [X * 2, 0, 0], [0, 0, FAR - NEAR], (u, v, x, y, z) => { const stain = hypot((x - 22) / 46, (z - 170) / 40) + (cloud(x * 2, z * 2) - .5) * .8; return stain < 1 ? 1 + lit(.16 + (stain > .86 ? .22 : 0) + (cloud(x * 6, z * 6) > .66 ? .2 : 0)) : 0 + lit(.36 + soot(x, z) + plate(x + 48, z, 96, 74)); }); yield;
            /* The back wall, and in it the small window of the door; somebody has been put in there before us. */
            const WX = 0, WY = 22; s.face([-X, LOW, FAR], [X * 2, 0, 0], [0, TOP - LOW, 0], (u, v, x, y) => { const e = max(abs(x - WX) / 66, abs(y - WY) / 38, (abs(x - WX) + abs(y - WY) - 14) / 76); if (e < 1) return e > .9 ? 3 + lit(.6 + (y - WY) * .006 - (e > .97 ? .26 : 0)) : 4.04; return 1 + lit(.36 + plate(x + 48, y + 20, 96, 90) + soot(x, y) - (e < 1.08 ? .18 : 0)); }); yield;
            /* Two racks: wire, not quite even, with what fell through it still hanging on. */
            for (const [y, z0, z1] of [[-34, 120, 318], [-96, 96, 300]]) s.face([-X + 2, y, z0], [X * 2 - 4, 0, 0], [0, 0, z1 - z0], (u, v, x, Y, z) => { const a = part((x + .8 * wave(z / 61)) / 12.6), bar = abs(a - .5) * 12.6 < 1.1 + z * .0022, cross = min(z - z0, z1 - z, abs(z - (z0 + z1) / 2)) < 2.6; return cross ? 3 + lit(.42 + soot(x, z)) : bar ? 3 + lit(.28 + (a < .5 ? .14 : 0) + soot(x, z)) : -1; }); yield;
            const back = yield* s.done({bend: 1, steps: 8, rim: .08}); yield;
            /* The rods: [height, thickness, from, to, sag, how often it waves, turn]. The second is the one that drips. */
            const RODS = [[74, 2.2, 34, 146, 2, 3.5, .1], [116, 3, 14, 166, 0, 0, 0], [158, 4, 0, 180, 5, 1.7, .3], [200, 5.4, -8, 188, 9, 1.1, .7]], rod = new Uint8Array(SIZE), form = new Uint8Array(SIZE), glow = new Uint8Array(SIZE), at = (n, x) => { const [y, , , , sag, often, turn] = RODS[n]; return y + sag * (1 - ((x - 90) / 98) ** 2) * .8 + (n === 1 ? .8 * wave(x / 71) : 2.2 * wave(x / 180 * often + turn) + .9 * wave(x / 23 + turn)) + (n === 2 && abs(x - 106) < 38 ? (38 - abs(x - 106)) ** 2 * .017 : 0); };
            RODS.forEach(([y0, r, a, b], n) => { for (let x = 0; x < W; x++) { const y = at(n, x), on = x >= a && x <= b && !(n === 2 && abs(x - 106) < 15); for (let Y = max(0, floor(y - 34)); Y < min(H, y + 34); Y++) { const i = Y * W + x, d = Y - y, e = abs(d) / r; if (on && e < 1.05) { rod[i] = n + 1; form[i] = clamp(floor(9 - d / r * 3.4 + (grain(x * 3, Y * 3) - .5) * 4 - (e > .8 ? 2 : 0)), 1, 15); } else if (on) glow[i] = max(glow[i], floor(clamp(1 - (abs(d) - r) / 30) ** 1.6 * 60) * 4 + n); } } }); yield;
            for (const [x, y] of [[46, 74], [134, 74], [22, 116], [90, 116], [158, 116], [30, 158], [160, 158], [20, 200], [102, 200], [170, 200]]) for (let j = -7; j < 5; j++) for (let k = -2; k < 3; k++) { const X = x + k, Y = floor(at(RODS.findIndex(r => r[0] === y), x)) + j, i = Y * W + X; if (j < -2 ? abs(k) < 2 : abs(k) === 2 || j > 2) { rod[i] = 0; glow[i] = 0; back[i] = 48 + clamp(5 - k * 2 - (j > 2 ? 2 : 0), 1, 9); } } // what they hang on
            const kept = new Uint8Array(SIZE); let state = '';
            return {pal,
                open: (x, y, k) => y < smooth(k) * 302 - 28 * ((x - 90) / 90) ** 2, // the oven door comes down
                paint(ix, t, p) {
                    const heat = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 1.5 - .5) : 0, more = clamp(p.mood), steam = clamp(p.mood - 1), cool = smooth(p.down * 1.2), hot = [.5, .25 + heat * .75, .08 + more * .3, .16 + more * .1], now = [heat, more, cool].map(v => floor(v * 24 + .5)).join();
                    if (now === state) ix.set(kept); else {
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        const n = rod[i]; if (n) { const v = hot[n - 1] * (1 - cool); ix[i] = 32 + clamp(floor(1 + form[i] * (.28 + v * .62) + v * 4), 1, 15); continue; }
                        let c = back[i]; const g = glow[i], dots = BAYER[(y & 3) << 2 | x & 3]; if (g) { const v = hot[g & 3] * (1 - cool) * (g >> 2) / 60 * 7 + dots / 20; c = (c & 240) + min(15, (c & 15) + floor(v)); } if (dots < cool * 17 && c < 32) c = 80 + (c & 15); ix[i] = c;
                    }
                    kept.set(ix); state = now; }
                    /* Who looks in: a tin loaf that has risen over its rim, its crust split for a brow, two vents that follow you. */
                    for (let y = -15; y <= 15; y++) for (let x = -26; x <= 26; x++) {
                        const i = (102 + y) * W + 90 + x; if (back[i] >> 4 !== 4 || rod[i]) continue; const X = x - 2.4 * wave(t * .03), rise = -8 + X * X * .02 + 1.2 * wave(X / 9 + 2) - (X > 4 ? 1.5 : 0), body = abs(X) < (y > 5 ? 15 - (y - 5) * .3 : 18 - max(0, 1 - y) * .16) && y > rise, slit = abs(y + 2.6 - X * .1 - wave(X / 13) * .7) < .9 && abs(X) < 12, vent = abs(abs(X + .5) - 6) < 2.4 && abs(y - 1.4) < .9;
                        let c = 66; if (p.down > .5) c = body ? 65 : 74; else if (body) c = y > 5 ? 48 + clamp(floor(8 - X * .25 - (y - 5) * .3 - (floor(X + 60) % 5 ? 0 : 3) + (y < 7 ? 3 : 0)), 2, 13) : vent ? 65 : slit ? 76 : 64 + clamp(floor(11 - (X + 3) * .22 - (y - rise) * .42 + (y - rise < 1.6 ? 1.6 : 0)), 4, 13);
                        if (steam && BAYER[(y + 20 & 3) << 2 | x + 32 & 3] < steam * 11 && wave(x / 31 + y / 47 + t * .04) + wave(x / 17 - t * .05) > .7 - steam) c = 55; ix[i] = c;
                    }
                    if (p.act === 'tell') for (let x = 14; x < W - 14; x++) if (x % 22 > 15) { const y = floor(at(1, x)) + 3, long = p.p * 6 * sin((x % 22 - 15) / 7 * PI); for (let j = 0; j < long; j++) ix[(y + j) * W + x] = 32 + 5 + floor(heat * 7) - (j > long - 2 ? -2 : 0); } // what is baked onto it lets go
                }};
        },

        /* The Thirteenth Sign: a night made of paper, sheet behind sheet. Somebody has cut animals out of the sky, and the lamp behind it shines through. */
        *k2b(tools) {
            yield* scene.ready(tools);
            const {wave, random, BAYER} = tools, pal = palette(tools, [['#080c22', '#141c42', '#24306a', '#3c4c8c'], .042], [['#0e0e2a', '#22265a', '#3e4484', '#6468a8'], .055], [['#120a22', '#321c48', '#583464', '#84527c'], .052], [['#0c0818', '#22122a', '#3e2038', '#5c3448'], .04], [['#3a1c10', '#8c5420', '#dca048', '#ffe0a0'], .092], [['#2c343c', '#788894', '#c8d4d8'], .1], [['#2c0c10', '#6c2830', '#a04c50'], .08]);
            const blob = (x, y, a, b) => (x / a) ** 2 + (y / b) ** 2 - 1, kits = scene(tools), {cloud, grain} = kits;
            const HOLES = [[40, 84, .16, (x, y) => min(blob(x, y, 19, 9), max(abs(y) - (x - 13) * .8, x - 29))], // a fish
                [138, 64, -.14, (x, y) => min(blob(x + 2, y + 2, 9, 10), blob(x - 1, y - 11, 13, 9), blob(x + 6, y + 21, 3, 11), blob(x - 4, y + 20, 3.2, 12), blob(x - 14, y - 13, 4, 4))], // a hare
                [92, 116, -.1, (x, y) => min(blob(x, y, 15, 5.4), blob(x + 13, y + 4, 5, 4.4), blob(x + 19, y + 3.4, 3.6, 1.5), max(blob(x + 3, y + 8, 17, 17), -blob(x + 12, y + 14, 17, 17)), max(abs(y - 1) - (x - 10) * .5, x - 25 + abs(y - 1) * -.5))], // a bird
                [158, 118, .1, (x, y) => hypot(x, y) - 9 - 4 * cos(atan2(y, x) * 5)], [66, 40, .3, (x, y) => hypot(x, y) - 4 - 2 * cos(atan2(y, x) * 5)], [22, 134, 0, (x, y) => hypot(x, y) - 3.4 - 1.8 * cos(atan2(y, x) * 5)], [110, 26, .2, (x, y) => hypot(x, y) - 3 - 1.6 * cos(atan2(y, x) * 4)]];
            const WW = W + 24, HH = H + 20, torn = (a, seed) => 4 * wave(a / 61 + seed) + 1.8 * wave(a / 19 + seed * 2) + 3.4 * (cloud(a * 5, seed * 90) - .5) + 1.6 * (grain(a * 4, seed * 70) - .5);
            /* A sheet: where it reaches (above 0 inside, in pixels from its edge), its ramp, its light. Along the tear the white of the paper shows. */
            function* sheet(reach, ramp, light) { const s = scene(tools, {w: WW, h: HH}); yield* s.wall(10, (x, y) => { const e = reach(x - 12, y - 10); return e < 0 ? -1 : ramp + lit(light(x - 12, y - 10) + (cloud(x * 1.4, y * 1.4) - .5) * .13 + (grain(x * 3, y * 1.5) - .5) * .09 + (e < 1.3 + 1.6 * grain(x * 3, y * 3) ? .3 : e < 5 ? .05 : 0)); }); return yield* s.done({bend: .4, steps: 9, rim: 0}); }
            const cut = (x, y) => { let best = 99; for (const [a, b, lean, form] of HOLES) { const u = x - a, v = y - b; if (abs(u) > 46 || abs(v) > 46) continue; const c = cos(lean), q = sin(lean), f = form(u * c + v * q, v * c - u * q); best = min(best, abs(f) < 1 && f > -1 && (a < 100 || b < 100) && a !== 158 && b !== 40 && b !== 26 && a !== 22 ? f * 7 : f); } return best; };
            const sky = yield* sheet((x, y) => cut(x, y), 0, (x, y) => .3 + y * .0016 - (abs(part((x + y * .3) / 88) - .5) < .012 ? .1 : 0));
            const hill = (x, k) => k === 1 ? 156 + 26 * wave(x / 210 + .62) + 9 * wave(x / 77 + .2) + torn(x, .3) : k === 2 ? 194 + 20 * wave(x / 240 + .1) + 8 * wave(x / 83 + .7) + torn(x, .8) : 238 - 26 * smooth(abs(x - 96) / 100) ** 2 * 1.6 + torn(x, 1.4);
            const tree = (x, y, a, base, size) => { const u = (x - a - wave(y / 60) * 1.5) / size, v = (base - y) / size; if (v < 0 || v > 1) return -9; const step = part(v * 4 + .1), w = v < .12 ? .035 : (1 - v) * .3 * (.62 + .6 * (1 - step)); return (w - abs(u)) * size; };
            const far = yield* sheet((x, y) => max(y - hill(x, 1), tree(x, y, 28, 172, 42), tree(x, y, 46, 178, 32), tree(x, y, 158, 162, 36)), 1, (x, y) => .4 - (y - hill(x, 1)) * .0035);
            const mid = yield* sheet((x, y) => max(y - hill(x, 2), tree(x, y, 142, 214, 62), tree(x, y, 164, 212, 50), tree(x, y, 14, 204, 40), min(6 - abs(x - 60), y - 178), min(11 - abs(x - 60) + (y - 180) * .7, 182 - y)), 2, (x, y) => .42 - (y - hill(x, 2)) * .004 - (abs(x - 60) < 2 && y > 186 && y < 191 ? .3 : 0));
            const near = yield* sheet((x, y) => max(y - hill(x, 3), 20 + torn(y, 2.2) * 1.3 - x - 30 * smooth((y - 30) / 150) + 14 * smooth(1 - y / 40), x - 158 - torn(y, 2.9) * 1.3 - 34 * smooth((y - 20) / 130) + 10 * smooth(1 - y / 40)), 3, (x, y) => .38 - max(0, y - 220) * .003);
            const LAYERS = [[far, .35], [mid, .7], [near, 1.1]], PUNCH = [[24, 36, 12], [150, 32, 10], [76, 72, 11], [170, 90, 9], [104, 150, 10], [40, 168, 12], [128, 196, 13], [84, 226, 9]], kept = new Uint8Array(SIZE); let state = '';
            return {pal,
                open: (x, y, k) => x + (270 - y) * .8 + 9 * wave((x - y) / 90) < smooth(k) * 430 - 12, // the night is taken off by one corner
                paint(ix, t, p) {
                    const move = .35 + clamp(p.mood) * .65, more = clamp(p.mood - 1), last = smooth(p.down * 1.2), act = p.act === 'tell' ? smooth(p.p) : p.act ? max(0, 1 - p.p * 6) : 0, dx = 9 * move * wave(t * .037), dy = 5 * move * wave(t * .031 + .2);
                    const sx = floor(12.5 + dx * .2), sy = floor(10.5 + dy * .2), at = LAYERS.map(([, k]) => [floor(12.5 - dx * k), floor(10.5 - dy * k)]), now = [sx, sy, floor(t * 2), at].join();
                    if (now === state) ix.set(kept); else {
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        let c = OPEN, from = 0; for (let n = 2; n >= 0 && c === OPEN; n--) { const [a, b] = at[n]; c = LAYERS[n][0][(y + b) * WW + x + a]; from = n + 1; }
                        if (c === OPEN) { from = 0; c = sky[(y + sy) * WW + x + sx]; if (c === OPEN) { const under = sky[max(0, y + sy - 3) * WW + max(0, x + sx - 2)] !== OPEN; c = 64 + clamp(floor(7 + cloud(x * 2 + 40, y * 2 + floor(t * 2)) * 5 - (under ? 5 : 0) + BAYER[(y & 3) << 2 | x & 3] / 16), 1, 12); from = 9; } }
                        /* The sheet in front of it throws its shadow down and to the right. */
                        if (from < 3) for (let n = 2; n >= from; n--) { const [a, b] = at[n], X = x + a - 3, Y = y + b - 4; if (X >= 0 && Y >= 0 && LAYERS[n][0][Y * WW + X] !== OPEN || LAYERS[n][0][(y + b + 2) * WW + min(WW - 1, x + a + 2)] !== OPEN && n === from) { c = (c & 240) + max(0, (c & 15) - 4); break; } }
                        ix[i] = c;
                    }
                    kept.set(ix); state = now; }
                    if (more) for (const [a, b, q] of PUNCH) { const r = q * more; for (let y = max(0, floor(b - r)); y < min(H, b + r); y++) for (let x = max(0, floor(a - r)); x < min(W, a + r); x++) { const d = hypot(x - a, y - b) + .6 * wave(atan2(y - b, x - a) / TAU * 3 + a); if (d < r) ix[y * W + x] = hypot(x - a - 2, y - b - 3) > r - .5 ? 66 : 64 + clamp(floor(5 + cloud(x * 2 + 40, y * 2) * 5), 1, 11); } }
                    if (p.act) { const x0 = 90 + p.side * 96, wide = .08 + act * .42; for (let y = max(0, p.y - 34); y < p.y + 34; y++) for (let x = p.side < 0 ? 0 : 130; x < (p.side < 0 ? 50 : W); x++) { const u = (x0 - x) * p.side, v = y - p.y; let c = -1;
                        for (const s of [-1, 1]) { const a = atan2(v * s, u) - wide, q = hypot(u, v), off = q * sin(a); if (q < 48 && off > -1 && off < 5.5 - q * .11) c = 80 + clamp(floor(11 - off * 1.6 + s * 2), 0, 15); } if (hypot(u - 9, v) < 2.4) c = 97; if (c >= 0) ix[y * W + x] = c; } }
                    if (last) for (let y = 0; y < min(H, last * 292); y++) for (let x = 0; x < W; x++) { const rim = last * 284 - y + torn(x, 3.3); if (rim > 0) ix[y * W + x] = 16 + clamp(floor(4 + (cloud(x * 1.4, y * 1.4) - .5) * 3 + (rim < 2.5 ? 6 : rim < 9 ? 1 : 0) + BAYER[(y & 3) << 2 | x & 3] / 16), 0, 15); } // one more sheet, and nothing cut into it yet
                }};
        },

        /* Main Attraction: iron filings on a sheet over two poles. They lie along the pull like fur, thick where it is strong, and the light goes slowly over them. */
        *k2c(tools) {
            yield* scene.ready(tools);
            const {wave, random, BAYER} = tools, next = random(48), pal = palette(tools, [['#0c080e', '#2c1418', '#5e2a28', '#a05444'], .062], [['#080a14', '#142036', '#2a4468', '#5880a8'], .062], [['#0c0a14', '#1c1624', '#302434'], .024], [['#141218', '#38343c', '#6c666c', '#b0a49c'], .085]);
            const {cloud, grain} = scene(tools), P = [48, 74], Q = [132, 74], hair = new Uint8Array(SIZE), far = new Uint8Array(SIZE), thick = new Uint8Array(SIZE), odd = new Uint8Array(SIZE), raw = new Float32Array(SIZE);
            const pull = (x, y) => { const ax = x - P[0], ay = y - P[1], bx = x - Q[0], by = y - Q[1], a = 1 / (ax * ax + ay * ay + 30), b = 1 / (bx * bx + by * by + 30), u = ax * a - bx * b, v = ay * a - by * b, n = hypot(u, v) || 1; return [u / n, v / n]; };
            const seed = new Float32Array(SIZE); for (let i = 0; i < SIZE; i++) seed[i] = next();
            for (let y = 0, i = 0; y < H; y++) { if (!(y & 7)) yield; for (let x = 0; x < W; x++, i++) { let sum = seed[i], n = 1; for (const way of [-1, 1]) { let X = x, Y = y; for (let k = 0; k < 9; k++) { const [u, v] = pull(X, Y); X += u * way; Y += v * way; const a = floor(X + .5), b = floor(Y + .5); if (a < 0 || a >= W || b < 0 || b >= H) break; sum += seed[b * W + a]; n++; } } raw[i] = sum / n; } }
            for (let y = 0, i = 0; y < H; y++) { if (!(y & 31)) yield; for (let x = 0; x < W; x++, i++) {
                const a = hypot(x - P[0], y - P[1]), b = hypot(x - Q[0], y - Q[1]), near = min(a, b), flow = atan2(y - P[1], x - P[0]) - atan2(y - Q[1], x - Q[0]), lump = cloud(x * 1.6 + 20, y * 1.6);
                const deep = clamp(1.15 - near / 210 + (lump - .5) * 1.1 + .16 * wave(flow * 2.1)), light = (raw[i] - .5) * 3.4 + (raw[i] - raw[max(0, i - W - 1)]) * 1.6; far[i] = floor((part(Math.log((a + 6) / (b + 6)) * .9 + flow * .08)) * 255);
                /* The two ends of the magnet press through the sheet: a rounded square, and the filings stand on its edge. */
                const c = a < b ? P : Q, box = max(abs(x - c[0]), abs(y - c[1])) * .6 + near * .4 - 15 - wave(atan2(y - c[1], x - c[0]) / TAU * 2) * .7, ridge = smooth(1 - abs(box - 1) / 6), side = -((x - c[0]) + (y - c[1])) / (near + 1);
                hair[i] = box < -1 ? 0 : clamp(floor((.32 + light * (.24 + .26 * clamp(1.3 - near / 70)) + (deep - .5) * .22 + ridge * (.16 + side * .16)) * 15), 1, 14); thick[i] = box < -1 ? 0 : max(1, floor(deep * 255)); odd[i] = floor(cloud(x * 5, y * 5) * 200 + seed[i] * 55); if (box < -1) hair[i] = clamp(floor(4 + side * 3 + (box > -3 ? side * 3 : 0) + grain(x * 3, y * 3) * 3), 1, 11);
            } }
            const NEEDLES = Array.from({length: 46}, (_, n) => ({a: n * 2.39996, r: sqrt((n + .5) / 46) * 23, long: 9 + next() * 10, light: next()})).sort((a, b) => sin(a.a) * a.r - sin(b.a) * b.r);
            return {pal,
                open: (x, y, k) => x < 90 ? y < smooth(k) * 276 : y > 270 - smooth(k) * 276, // the poles change places
                paint(ix, t, p) {
                    const drift = clamp(p.mood), blend = clamp(p.mood - 1), fall = p.down, up = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 1.6 - .6) : 0, X0 = 90 + p.side * 52, go = t * .035, wrong = 200 - blend * 74;
                    for (let y = 0, i = 0; y < H; y++) { const b = 90 + (5 + drift * 22) * wave(y / 190 + t * .03); for (let x = 0; x < W; x++, i++) {
                        const dots = BAYER[(y & 3) << 2 | x & 3], deep = thick[i], light = hair[i]; if (fall && deep) { ix[i] = 32 + clamp(floor(5 + dots / 9 - y * .008), 1, 9); continue; }
                        const left = x + ((odd[i] & 15) - 7) * .5 < b !== (blend > 0 && deep > 0 && odd[i] > wrong), tone = left ? 0 : 16; if (deep && deep < 88 + dots * 2 && light < 8) { ix[i] = 32 + clamp(floor(4 + deep / 40 + dots / 9 - (light > 5 ? 0 : 2)), 0, 9); continue; }
                        const run = far[i] / 255 - go, glow = deep ? 2.6 * wave(run) * wave(run) : 0; ix[i] = tone + clamp(floor(light - 1 + glow + dots / 16), 1, 15);
                    } }
                    if (fall) for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) { const i = y * W + x; if (!thick[i] || hair[i] < 6) continue; const chance = odd[i] / 255, k = clamp(fall * 2.2 - chance * .9 - (H - y) / 900), low = H - 1 - chance * (20 + 9 * wave(x / 71 + .2)), Y = floor(y + max(0, low - y) * k * k); if (Y >= 0 && Y < H) ix[Y * W + x] = (k > .6 ? 48 : x < 90 ? 0 : 16) + clamp(hair[i] - 1, 1, 13); }
                    /* Here they stand up, before they let go. */
                    if (up) for (const n of NEEDLES) { const x = X0 + cos(n.a) * n.r, y = p.y + sin(n.a) * n.r * .8, long = n.long * up, dx = cos(n.a) * n.r * .02 * long, dy = -long * .55 + sin(n.a) * n.r * .02 * long; for (let q = 0; q <= long; q += .7) { const k = q / long, X = floor(x + dx * k), Y = floor(y + dy * k), i = Y * W + X; if (X < 1 || X >= W - 1 || Y < 0 || Y >= H - 4) continue; if (k < .5) { const j = floor(y + q * .4) * W + floor(x + q * .6); if (j < SIZE && floor(x + q * .6) < W) ix[j] = (ix[j] & 240) + 1; } ix[i] = (p.side < 0 ? 0 : 16) + clamp(floor(6 + k * 7 + n.light * 2.5), 1, 15); if (k < .45) ix[i + 1] = (p.side < 0 ? 0 : 16) + 3; } }
                }};
        },

        /* The Weather House: from inside. One half is always fine, one always wet; between them stands the post that both of them hang on. */
        *bk1c(tools) {
            yield* scene.ready(tools);
            const {wave, BAYER} = tools, FLOOR = 206, pal = palette(tools, [['#1c100c', '#4a2c18', '#7c5228', '#b0843c'], .062], [['#0a0e1a', '#182840', '#2c4864', '#54788c'], .054], [['#140c0c', '#362218', '#5e4028', '#907048'], .058], [['#50260c', '#a86820', '#f0bc50'], .086], [['#0a0a1a', '#20284c', '#4c5c8c', '#8ca0b8'], .08], [['#1a1410', '#44482a', '#74783c'], .058], [['#280e10', '#702c28', '#b45c40'], .068]);
            /* Each half reaches a little past the post, because the post does not stay where it is. */
            function* half(sun) {
                const up = scene(tools, {eye: [0, -6, 0], mid: [90, 128], far: 150}), {grain, cloud} = up, turn = ([a, b, c]) => [a, -b, c], s = { // down is down in here
                    face: (o, a, b, fn, same) => up.face(turn(o), turn(a), turn(b), (u, v, x, y, z) => fn(u, v, x, -y, z), same), seen: (x, y, z) => up.seen(x, -y, z), ink: up.ink,
                    block: (x, y, z, a, b, c, fn) => up.block(x, -y - b, z, a, b, c, (side, u, v, X, Y, Z) => fn(side, u, 1 - v, X, -Y, Z))}, m = sun ? 1 : -1, X = 90, Z = 190, G = FLOOR - 122, wall = sun ? 0 : 1, paper = (x, y) => (cloud(x * 2, y * 2) - .5) * .13 + (grain(x * 4, y * 4) - .5) * .06;
                const lit0 = (x, y, z) => sun ? .5 - hypot(x + 60, y - 10) / 420 : .4 - hypot(x - 50, y + 10) / 480;
                s.face([-150, -230, Z], [300, 0, 0], [0, 230 + G + 40, 0], (u, v, x, y) => { let q = 0; const X0 = x * m; if (y > 44) q = part((x + .8 * wave(y / 50)) / 15) < .08 ? -.14 : y < 48 ? .16 : y < 51 ? -.12 : .02; else { const a = part(x / 26 + (floor(y / 30) & 1) * .5) * 26 - 13, b = part(y / 30) * 30 - 15; if (sun) { const f = hypot(a, b + 4), petal = 4.6 + 1.6 * cos(atan2(b + 4, a) * 5); if (f < 1.8) q = .22; else if (f < petal) q = .12; else if (abs(a - wave(b / 30)) < .8 && b > 0 && b < 11 || hypot((a - 3) / 3.4, (b - 6) / 1.7) < 1) return 5 + lit(.32 + lit0(x, y) * .3); } else if (max(abs(a) * .7 + abs(b) * .5) < 3 && b < 3 || hypot(a, b - 1.4) < 2.4) q = .12; } return wall + lit(lit0(x, y) + q + paper(x, y) - (y < -90 ? .1 : 0) - smooth((abs(X0) - 95) / 50) * .1); }); yield;
                s.face([-150 * m, -230, 40], [0, 0, Z - 40], [0, 230 + G + 40, 0], (u, v, x, y, z) => wall + lit(.26 + paper(z, y) + (y > 44 && part(z / 15) < .08 ? -.1 : 0))); yield;
                s.face([-190, G, 60], [380, 0, 0], [0, 0, Z - 60], (u, v, x, y, z) => { const row = floor((z + 3 * wave(x / 160)) / 17), e = part((z + 3 * wave(x / 160)) / 17), rug = 1 - hypot((x + 20 * m) / 62, (z - 132) / 34), wet = sun ? 0 : hypot((x - 34) / 34, (z - 128) / 14) + (cloud(x * 3, z * 3) - .5) * .7; if (sun && rug > 0) return (part(rug * 4.2) < .5 ? 6 : 0) + lit(.4 + (cloud(x * 7, z * 7) - .5) * .2 - (rug < .05 ? .16 : 0)); if (!sun && wet < 1) return 4 + lit(.3 + (wet > .84 ? .22 : 0) + (abs(x - 30) < 6 && part(z / 5) < .4 ? .2 : 0)); return wall + lit(.3 + (row % 3) * .045 - (e < .08 ? .17 : e < .16 ? -.05 : 0) + paper(x, z * 2) - (part(x / 74 + row * .37) < .02 ? .14 : 0) - (z > Z - 7 ? .14 : 0)); }); yield;
                for (const [a, b] of [[-150, 60], [-150, 132]]) s.block(-160, -152, b, 320, 15, 13, (side, u, v, x, y, z) => 2 + lit([.36, .2, .14][side] + (grain(x, y * 4 + z) - .5) * .16 + (side === 0 && v > .86 ? -.12 : 0)));
                if (sun) { // a bench with a pot of geraniums, and a parasol nobody has folded
                    for (const x of [-46, 8]) s.block(x, G - 22, 158, 5, 22, 14, side => 2 + lit([.36, .2, .5][side])); s.block(-54, G - 27, 152, 76, 5, 24, (side, u, v, x, y, z) => 2 + lit([.5, .3, .66][side] + (grain(x, z * 5) - .5) * .16 - (side === 0 && v > .8 ? .1 : 0)));
                    const [a, b] = s.seen(12, G - 27, 160); s.ink(a - 20, b - 34, a + 20, b + 1, 159, (x, y) => { const u = x - a, v = b - y; if (v < 13 && abs(u) < 6 + v * .22) return 6 + lit(.5 - u * .035 - (v > 9 && v < 10.4 ? .2 : 0) + (v > 10 ? .1 : 0)); let c = -1; for (let k = 0; k < 11; k++) { const X = 13 * cos(k * 2.4) * sqrt((k + 1) / 11), Y = 21 + 8 * sin(k * 2.4) * sqrt((k + 1) / 11), q = hypot(u - X, (v - Y) * 1.15); if (q < 4.4) c = k % 3 ? 5 + lit(.62 - (u - X - v + Y) * .06) : 6 + lit(.86 - q * .1); } return c < 0 && abs(u) < 3 && v > 12 && v < 19 ? 5.3 : c; });
                } else { // boots, and an umbrella that has given up
                    const [a, b] = s.seen(66, G, 168); s.ink(a - 22, b - 70, a + 24, b + 2, 166, (x, y) => { const u = x - a, v = b - y; if (v < 26 && abs(u) < 9 - (v > 22 ? 0 : 1)) return 2 + lit(.5 - u * .035 - (part(v / 6.5) < .2 ? .16 : 0)); const X = u - (v - 24) * .12; if (v >= 24 && v < 62 && abs(X) < 1.5 + 4.6 * sin(clamp((v - 20) / 42) * PI)) return 6 + lit(.46 - X * .05 - (part(X / 3.4 + .5) < .24 ? .18 : 0)); return v >= 60 && v < 66 && abs(X) < 1 || v > 63 && abs(hypot(X - 3, v - 66) - 3) < .9 && v > 65 ? 2.6 : -1; });
                    for (const [q, l] of [[30, 0], [42, .06]]) { const [c, d] = s.seen(q, G, 150); s.ink(c - 9, d - 20, c + 12, d + 1, 149, (x, y) => { const u = x - c, v = d - y, leg = abs(u) < 4 && v > 4 && v < 17 + wave(u / 9), foot = v <= 6 && u > -4.5 && u < 9 - max(0, v - 3) * 1.6; return leg || foot ? 3 + lit(.34 - l - u * .035 + (v > 14 ? .14 : 0) - (v < 1.6 ? .22 : 0)) : -1; }); }
                }
                return yield* up.done({bend: .8, steps: 9, rim: .08});
            }
            const FINE = yield* half(true), WET = yield* half(false), {cloud, grain} = scene(tools);
            const post = new Uint8Array(9 * H), leaf = new Uint8Array(40 * H), card = new Uint8Array(SIZE); for (let y = 0; y < H; y++) { for (let x = 0; x < 9; x++) { const u = x - 4, turn = wave(y / 67) > .88 ? .12 : 0; post[y * 9 + x] = 32 + floor(lit(.52 - u * .07 + turn + (grain(x * 6, y) - .5) * .3 - (abs(u) > 3 ? .22 : 0)) * 16); }
                for (let x = 0; x < 40; x++) { const v = y - 85, e = min(x, 33 - x, v, 122 - v), panel = max(abs(x - 16.5) - 10, abs(abs(v - 60) - 29) - 23), heart = hypot(abs(x - 16.5) - 2, v - 29) < 3 || abs(x - 16.5) + abs(v - 31) * 1.1 < 5 && v > 29; leaf[y * 40 + x] = 32 + floor(lit(heart ? .04 : .42 + (grain(x * 5, y) - .5) * .22 + (abs(panel) < 1 ? -.16 : panel < 0 ? .05 : panel < 2 ? .1 : 0) - (e < 1 ? .24 : 0) + (hypot(x - 28, v - 62) < 2.2 ? .34 : 0)) * 16); }
                for (let x = 0; x < W; x++) card[y * W + x] = 32 + floor(lit(.4 + (cloud(x * 1.5, y * 1.5) - .5) * .2 + (part(x / 5) < .3 ? -.05 : 0) - (abs(x - 90 - wave(y / 90)) < .8 ? .16 : 0)) * 16); } yield;
            return {pal,
                open: (x, y, k) => abs(x - 90) < smooth(k) * 100 - max(0, 60 - y) * .5 * (1 - k), // the front swings open, gable and all
                paint(ix, t, p) {
                    const lean = clamp(p.mood) * 13, both = clamp(p.mood - 1), awake = p.mood > .5, look = clamp((p.ship - 60) / 30, -1.5, 1.5), flat = smooth(p.down * 1.2), here = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 2 - 1) : 0, sway = lean * wave(t * .05) / 110, left = max(both, p.side < 0 ? here : 0), right = max(both, p.side > 0 ? here : 0);
                    for (let y = 0, i = 0; y < H; y++) {
                        const mid = 90 + sway * (y - FLOOR), fold = 140 - flat * 124; if (abs(y - 150) > fold) { for (let x = 0; x < W; x++, i++) ix[i] = card[i] + (abs(y - 150) < fold + 2 ? 4 : 0); continue; } // folded: only the back of the box is left
                        for (let x = 0; x < W; x++, i++) {
                            const d = floor(x - mid + .5); if (abs(d) < 5) { ix[i] = post[y * 9 + d + 4]; continue; }
                            const sun = d < 0, edge = sun ? x : W - 1 - x, open = sun ? left : right, dots = BAYER[(y & 3) << 2 | x & 3];
                            if (edge < 36 && y > 82 && y <= FLOOR) { const gap = 2 + open * 22; if (edge < gap) ix[i] = sun ? 48 + clamp(floor(5 + 4 * open - edge * .15 + dots / 9), 0, 12) : (x * 3 + y - floor(t * 40)) % 23 < 3 && abs(x * 7 % 5) < 2 ? 74 : 65 + clamp(floor(3 + dots / 9 + open * 2 + (y > 180 ? 1 : 0)), 0, 8); else if (edge < 34 && y > 84) ix[i] = max(33, leaf[y * 40 + floor((edge - gap) / (34 - gap) * 33.9)] - floor(open * 4)); else ix[i] = 32 + (edge < 35 && y > 83 ? 2 : 10); continue; }
                            let c = (sun ? FINE : WET)[i]; if (open) { const g = open * max(0, 1 - (y > FLOOR ? hypot(edge - 10, (y - FLOOR) * 1.6) / 70 : hypot(edge - 10, y - 140) / 90)) * 5 + dots / 16; c = (c & 240) + min(14, (c & 15) + floor(g)); }
                            if (abs(d) < 12 && y < FLOOR + 6) c = (c & 240) + max(0, (c & 15) - (abs(d) < 8 ? 3 : 1)); ix[i] = c;
                        }
                    }
                    if (flat > .9) return; const fold = 140 - flat * 124;
                    /* The sun is cut from three sheets and hangs on a thread. Later it is awake. */
                    const cx = 58 + 2 * wave(t * .07), cy = 146, tilt = .1 * wave(t * .05); for (let y = 0; y < cy + 36; y++) for (let x = y < 112 ? floor(cx) - 1 : 36; x < (y < 112 ? cx + 2 : 86); x++) {
                        if (abs(y - 150) > fold || abs(x - 90 - sway * (y - FLOOR)) < 5) continue; const u = x - cx, v = y - cy, q = hypot(u, v), a = atan2(v, u) + tilt, k = part((a + PI) / TAU * 11), n = floor((a + PI) / TAU * 11) % 11, long = 24 + n * 7 % 5 * 1.6, ray = abs(k - .5 + .1 * wave(q / 30)) < .5 * (1 - (q - 15) / (long - 14)), i = y * W + x; let c = -1;
                        if (v < -18 && abs(u) < .7) c = 38; else if (q < 14) { const rim = q > 12.4, lid = 1 - (u / 8.4) ** 2, eye = lid > 0 && abs(v) < 4.6 * lid; c = 48 + clamp(floor(9.4 - (u + v) * .16 + (rim ? (u + v < 0 ? 2 : -3) : 0) + (cloud(x * 5, y * 5) - .5) * 2), 2, 14); if (awake && eye) c = hypot(u - look * 2.4, v) < 2 ? 49 : hypot(u - look * 2.4, v) < 3.5 ? 104 : 61; else if (awake ? lid > -.2 && abs(abs(v) - 4.6 * max(0, lid)) < .8 : abs(v - 1.6 * lid) < .8 && lid > 0) c = 50; }
                        else if (q < 17) c = 48 + clamp(floor(5 - (u + v) * .1), 1, 9); else if (q < long && ray) c = (n & 1 ? 48 : 96) + clamp(floor((k < .5 ? 9 : 6) - (u + v) * .06), 2, 13);
                        if (c < 0 && v > -26) { const U = u - 3, V = v - 4, Q = hypot(U, V); if (Q < 21) ix[i] = (ix[i] & 240) + max(1, (ix[i] & 15) - 3); } else if (c >= 0) ix[i] = c;
                    }
                    /* A window, and the weather running down it. */
                    for (let y = 100; y < 182; y++) for (let x = 94; x < 146; x++) { if (abs(y - 150) > fold || x - 90 - sway * (y - FLOOR) < 5) continue; const u = x - 121 - .5 * wave(y / 60), v = y - 140, e = max(abs(u) - 17, abs(v) - 31), i = y * W + x; if (e > 4) { if (v > 34 && v < 40 && abs(u) < 24) ix[i] = 32 + clamp(floor(v < 36 ? 12 : 7 - v % 3), 1, 14); else if (e < 7 && u > 0 && v > -30) ix[i] = (ix[i] & 240) + max(1, (ix[i] & 15) - 3); continue; }
                        if (e > 0) { ix[i] = 32 + clamp(floor(9 - (u + v * .5) * .08 - (e > 3 || e < 1 ? 4 : 0)), 1, 13); continue; } if (abs(u) < 1.6 || abs(v + 4) < 1.4) { ix[i] = 32 + (u < -.4 || v + 4 < -.4 ? 10 : 5); continue; }
                        const lane = floor(u / 5), run = ((v + 40 + lane * lane * 13 % 60 - t * (4 + (lane & 3))) % 58 + 58) % 58, wet = abs(u - lane * 5 - 2.5 - .9 * wave(v / 19 + lane * .4)) < .8, hill = 12 + 6 * wave(u / 47 + .1) + 2 * wave(u / 13), tree = v > hill - 15 && v < hill && abs(u - 9) < (v - hill + 15) * .36; ix[i] = 64 + clamp(floor((v > hill || tree ? 2.4 : 4.6 + v * .03 + (cloud(x * 3, y * 6) - .5) * 5) + (wet && run > 16 ? run > 54 ? 5 : 2 : 0) + BAYER[(y & 3) << 2 | x & 3] / 16), 1, 13); }
                }};
        },

        /* Good Posture: inside the china cupboard, which lies on its side as soon as you do. */
        *k3c(tools) {
            yield* scene.ready(tools);
            const {wave, random, BAYER} = tools, next = random(945), {cloud, grain} = scene(tools), T = 340, C = 170, SHELVES = [34, 82, 124, 174, 220, 262, 310];
            const pal = palette(tools, [['#0c080e', '#22161a', '#3c2826', '#584034'], .034], [['#160c08', '#4c2c18', '#80502a', '#b48448'], .062], [['#14141e', '#404454', '#7c8490', '#ccd0cc'], .088], [['#0a1020', '#20386c', '#4468a4', '#88a8cc'], .066], [['#1c0c08', '#6c3018', '#b46c34', '#f0bc78'], .07], [['#081412', '#1c3c34', '#48705c', '#90b090'], .058], [['#200c14', '#64283c', '#a45868', '#dc9c98'], .066]);
            const wood = new Uint8Array(T * T), china = new Uint8Array(T * T), item = new Uint8Array(T * T), shade = new Uint8Array(T * T), rows = new Int8Array(T), edge = x => 1.1 * wave(x / 150) + .6 * wave(x / 37);
            for (let y = 0; y < T; y++) { if (!(y & 31)) yield; let row = 0; while (row < 6 && y >= SHELVES[row] + 7) row++; rows[y] = row; for (let x = 0; x < T; x++) { const on = y - SHELVES[row] - edge(x + row * 90); let c;
                if (on >= 0 && on < 7) c = 1 + lit(.42 + (grain(x * .7, y * 5) - .5) * .3 + (on < 1.3 ? .26 : on > 5 ? -.24 : 0) - (cloud(x * 3, row * 40) > .72 && on < 3 ? .2 : 0)); // the front of the board, worn where cups are put down
                else { const under = y - SHELVES[max(0, row - 1)] - 7, plank = part((x + 1.3 * wave(y / 160)) / 37), top = row ? smooth(1 - under / 17) * .3 : 0, floorLight = on > -5 ? .13 : 0; c = 0 + lit(.44 + (grain(x * 4, y * .6) - .5) * .28 + (cloud(x, y) - .5) * .2 - (plank < .035 ? .24 : plank < .07 ? -.08 : 0) - top + floorLight - (on > -1.2 ? .22 : 0)); } wood[y * T + x] = floor(c * 16); } }
            /* The ware. A form gives, for a place from its middle and a height, how far round it is (-1 to 1) and its ramp, or nothing. */
            const turned = (m, r) => abs(m) < r ? m / r : 9, band = (h, a, b) => h > a && h < b, FORMS = [
                [17, 15, (m, h) => { const q = turned(m, h < 2 ? 3.4 : 4.6 + min(h, 8) * .38); return h < 14 && q < 9 ? [h > 12.6 ? -1.2 : q, band(h, 6, 8.4) || band(h, 10.4, 11.2) ? 3 : 2] : abs(hypot(m - 9.4, (h - 7.6) * .9) - 3.6) < 1.2 && m > 6 ? [.3, 2] : 0; }], // cup
                [27, 27, (m, h) => { const q = hypot(m, h - 13); return q > 13 ? 0 : [(m - h + 13) / 20 + (abs(q - 8.4) < .6 ? .5 : q < 8 ? -.1 : 0), band(q, 9.6, 11.2) && part(atan2(h - 13, m) / TAU * 14) < .6 || q < 5.4 && abs(q - 3.4 - 1.5 * cos(atan2(h - 13, m) * 4)) < .8 ? 3 : 2]; }], // plate on its edge
                [30, 23, (m, h) => { if (h > 19) return h < 23 && hypot(m, h - 21) < 2 ? [m / 2, 4] : 0; const q = turned(m, h > 16 ? 5.4 - (h - 16) * .8 : 10.6 * sqrt(max(0, 1 - ((h - 8) / 10) ** 2))); if (q < 9) return [q + (abs(h - 15.8) < .6 ? .7 : 0), hypot(m + 1, h - 8) < 3.4 + 1.2 * cos(atan2(h - 8, m + 1) * 5) ? 6 : 5]; return m > 8 && m < 16 && abs(h - 5 - (m - 8) * 1.35) < 2.2 - (m - 8) * .1 ? [.1, 5] : abs(hypot(m + 11, h - 10) - 4.6) < 1.2 && m < -8 ? [-.3, 5] : 0; }], // the teapot
                [12, 20, (m, h) => { const q = h < 1.6 ? turned(m, 4) : h < 8 ? turned(m, .9) : turned(m, 4.6 - (h - 14) ** 2 * .03); return h < 20 && q < 9 ? [h > 8 && abs(q) < .7 ? 1.25 - (h < 14 ? .5 : 0) : -.2, h > 8 && h < 14 ? 6 : 2] : 0; }], // a glass, a little left in it
                [26, 17, (m, h) => { const k = floor(h / 5.4), v = h - k * 5.4, q = turned(m, 6.6 + v * .9 - k * .7); return k < 3 && q < 9 ? [q + (v > 4.4 ? -.6 : v < 1 ? .5 : 0), k === 1 ? 3 : band(v, 2, 3) ? 4 : 2] : 0; }], // bowls in each other
                [20, 29, (m, h) => { const r = h < 14 ? 8.6 * sqrt(max(.1, 1 - ((h - 8) / 10.4) ** 2)) : h < 22 ? 3.8 + (h - 18) ** 2 * .05 : 5 + (h - 22) * .3, q = turned(m, r); return h < 27 && q < 9 ? [h > 25.6 ? -1 : q, h > 13 && h < 14.6 ? 3 : 4] : abs(hypot((m - 7) * 1.1, (h - 17) * .7) - 4.6) < 1.1 && m > 5 ? [.2, 4] : 0; }], // a brown jug
                [23, 11, (m, h) => { const q = turned(m, 9.6 * sqrt(clamp(h / 10 + .12))); return h < 10.4 && q < 9 ? [h > 9 ? -1.1 : q, band(h, 4, 6.4) && part(m / 4.6) < .55 ? 3 : 2] : 0; }]]; // a bowl
            let last = -1; SHELVES.forEach((base, row) => { const room = row ? base - SHELVES[row - 1] - 9 : 30; for (let x0 = 7 + next() * 12; x0 < T - 14;) {
                let kind = floor(next() * 7); while (kind === last || FORMS[kind][1] > room) kind = (kind + 1) % 7; last = kind; const [wide, high, form] = FORMS[kind], id = 1 + floor(next() * 250), swap = next() < .34, tilt = (next() - .5) * .05;
                for (let h = -1; h < high + 1; h++) for (let u = -4; u < wide + 9; u++) { const m = u - wide / 2, H0 = h + .5 + m * tilt, f = H0 >= 0 && form(m, H0), X = floor(x0 + u), Y = floor(base + edge(x0 + row * 90) - 1 - h); if (!f || X < 0 || X >= T || Y < 0) continue; const [q, ramp] = f, light = .6 - q * .27 + (abs(q + .45) < .13 ? .2 : 0) + (q > .8 ? .07 : 0) + (cloud(X * 5, Y * 5) - .5) * .12 - (h < 1 ? .16 : 0); china[Y * T + X] = floor((swap && ramp === 3 ? 6 : swap && ramp === 5 ? 3 : ramp) * 16 + floor(lit(light) * 11) * 1.45); item[Y * T + X] = id; const a = Y + 3, b = X + 5; if (a < base && b < T) shade[a * T + b] = id; }
                x0 += wide + 2 + next() * 8;
            } }); yield;
            const CRACK = new Uint8Array(T * T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (abs(x - C - 26 * wave(y / 97) - 9 * wave(y / 31 + .3) - 3 * (y % 11 < 5 ? 1 : -1)) < .8 || abs(y - C - 40 - 17 * wave(x / 83) - 5 * wave(x / 23) - 2 * (x % 9 < 4 ? 1 : -1)) < .7) CRACK[y * T + x] = 1; yield;
            const door = new Uint8Array(SIZE); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = max(abs(x - 86) - 58, abs(abs(y - 135) - 58) - 46), knob = hypot(x - 164, y - 135); door[y * W + x] = knob < 6 ? 64 + clamp(floor(9 - (x - 164 + y - 135) * .9), 2, 14) : 16 + floor(lit(.34 + (grain(x * 4, y * .5) - .5) * .3 + (cloud(x, y) - .5) * .14 + (abs(e) < 1.4 ? -.2 : e > 1.4 && e < 4 ? (x + y < 200 ? .12 : -.05) : e < 0 && e > -5 ? .07 : 0) + (x > 177 ? .2 : 0)) * 16); }
            const place = (q, x, y) => q === 1 ? [W - y * 2 / 3, x * 1.5] : q === 2 ? [W - x, H - y] : q === 3 ? [y * 2 / 3, H - x * 1.5] : [x, y]; // as in shooter-k3-side.js
            return {pal,
                open: (x, y, k) => x < smooth(k) * 216 - abs(y - 135) * .22, // the cupboard door swings aside
                paint(ix, t, p, calm) {
                    const turn = calm ? floor(p.spin + .5) : p.spin, q = (floor(turn + .5) % 4 + 4) % 4, a = turn * TAU / 4, ca = cos(a), sa = sin(a), lean = clamp(p.mood) * .09 * (1 + .25 * wave(t * .05)), gone = clamp(p.mood - 1) * 255, over = floor(smooth(p.down * 1.2) * 200), still = abs(turn - floor(turn + .5)) < .02, broken = p.mood > .5;
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        if (x < over) { ix[i] = door[y * W + clamp(x - over + W, 0, W - 1)]; continue; }
                        const dx = x - 89.5, dy = y - 134.5, side = dx * ca + dy * sa, u = floor(C + side), v = floor(C + dy * ca - dx * sa + side * lean), at = clamp(v, 0, T - 1) * T + clamp(u, 0, T - 1), c = china[at];
                        if (c && item[at] > gone) { ix[i] = broken && CRACK[at] ? c & 240 | 1 : c; continue; } const w = wood[at]; ix[i] = w < 16 && shade[at] > gone ? max(0, w - 3) : w;
                    }
                    if (over || !still || !p.act && p.mood < 1.6) return;
                    /* The one cup that matters; when the shelves are bare it is the last, and it does not fall. */
                    const own = p.act !== '', out = p.act === 'tell' ? smooth(p.p * 1.6) : own ? 1 - smooth(p.p * 3 - 2) : 1, [cx, cy] = own ? place(q, 90 + p.side * (90 - 36 * out), p.y) : [89.5 + 3 * sa, 134.5 - 3 * ca], tip = own ? -p.side * (p.act === 'tell' ? smooth(p.p * 2 - 1) * 1.2 : 1.2 * out) : .06 * wave(t * .2), c = cos(a + tip), s = sin(a + tip);
                    for (let y = max(0, floor(cy - 16)); y < min(H, cy + 16); y++) for (let x = max(0, floor(cx - 16)); x < min(W, cx + 16); x++) {
                        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s, r = 8 - max(0, v) ** 2 * .06, cup = max(abs(u) - r, -v - 7, v - 7), grip = max(abs(hypot(u - 9.4, v + 1) - 3.8) - 1.2, -u + 7), e = min(cup, grip); if (e > 1.2) continue; const k = u / r;
                        ix[y * W + x] = e > 0 ? 33 : cup < 0 && v < -5 ? 32 + (v < -6.2 ? 14 : 5) : (cup < 0 && (abs(v + 1.6) < 1.5 || abs(v - 3) < .5) ? 48 : 32) + clamp(floor(10 - k * 4.5 + (abs(k + .45) < .16 ? 3 : 0) + BAYER[(y & 3) << 2 | x & 3] / 16), 2, 15);
                    }
                }};
        }
    });
    return first;
});

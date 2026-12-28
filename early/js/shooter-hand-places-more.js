/*
 * More places painted as one picture each, like those of shooter-hand-places.js and with its tools: the doll's house, the roof in the rain,
 * the tailor's table, the board of the old game.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-scene.js'), require('./shooter-hand-places.js')); else root.ShooterHandPlacesMore = make(root.ShooterScene, root.ShooterHandPlaces);
})(typeof self !== 'undefined' ? self : this, function (scene, first) {
    'use strict';
    const {OPEN, W, H, SIZE, clamp, smooth, part, lit, palette, apart} = first, {floor, abs, sin, cos, min, max, atan2, sqrt} = Math, PI = Math.PI, TAU = PI * 2, hypot = (x, y) => sqrt(x * x + y * y);

    Object.assign(first.ART, {
        /* Smaller Still: on the floor of a nursery stands a house, and on the floor of its nursery stands a house. One lamp after another goes out. */
        *dolls(tools) {
            yield* scene.ready(tools);
            const {wave} = tools, pal = palette(tools, [['#0a0a1c', '#191a38', '#302e58', '#544c78'], .042], [['#120c14', '#30202a', '#5a3a36', '#8c6248'], .05], [['#1c0c1c', '#4c2038', '#8c4450', '#c07868'], .06], [['#0a1624', '#1c3c4c', '#3c6c70', '#78a08c'], .058], [['#1c140c', '#5c4020', '#a07838', '#e0bc70'], .07], [['#5a2c10', '#c07828', '#ffd878'], .1], [['#0c0a18', '#241c38', '#443458', '#6c5478'], .05]);
            const A = .42, ca = cos(A), sa = sin(A), at = (u, y, w) => [-10 + u * ca + w * sa, y, 158 - u * sa + w * ca], dir = (u, y, w) => [u * ca + w * sa, y, -u * sa + w * ca], WIDE = 104, FLOORS = [2, 34, 64, 91];
            const ROOMS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) ROOMS.push({u: -52 + c * 52, y: FLOORS[r], h: FLOORS[r + 1] - FLOORS[r] - 2.5, n: r * 2 + c, paper: [4, 2, 3, 4, 2, 3][r * 2 + c]});
            let spots = null;
            function* night(on) {
                const s = scene(tools, {eye: [0, 40, 0], mid: [90, 172], far: 172}), {grain, cloud} = s, own = (x, z) => [(x + 10) * ca - (z - 158) * sa, (x + 10) * sa + (z - 158) * ca];
                s.face([-400, 0, 20], [800, 0, 0], [0, 0, 420], (u, v, x, y, z) => { const p = (x + 6 * wave(z / 900)) / 19, n = floor(p), end = part(z / 118 + n * .37) < .012, [a, b] = own(x, z), k = on && b < 0 ? clamp(1 - hypot((a + 4) / 62, (b + 4) / 62)) : 0, dark = abs(a - 14) < 58 && b > -3 && b < 70 ? .1 : 0; return (k > .22 ? 1 : 0) + lit(.2 + k * .5 + (part(n * .618) - .5) * .08 + (grain(x * 1.7, z * .35) - .5) * .16 - (part(p) < .04 || end ? .12 : 0) - dark + clamp((200 - abs(z - 130)) / 900)); }); yield;
                /* Far behind it the wall of the large room, and a door that somebody left on the latch. */
                s.face([-500, 0, 430], [1000, 0, 0], [0, 520, 0], (u, v, x, y) => {
                    const d = x - 128; if (d > -34 && d < 34 && y < 176) return d < -27 ? 5 + lit(.34 + .1 * grain(x, y) - (d < -32 ? .16 : 0)) : 0 + lit(.2 - (max(abs(abs(d - 2) - 14) - 9, abs(abs(y - 86) - 40) - 30) > 0 ? .05 : 0) + (hypot(d + 21, y - 84) < 2.6 ? .25 : 0));
                    if (abs(d) < 39 && y < 182) return 0 + lit(.32 - (d < 0 ? 0 : .08)); if (y < 18) return 0 + lit(.27 + (y > 15 ? .1 : 0));
                    const row = floor(y / 34), col = floor(x / 31 + (row & 1) * .5), a = part(x / 31 + (row & 1) * .5) * 31 - 15.5 - 5 * wave(row * .3 + col * .4), b = part(y / 34) * 34 - 17 + 5 * wave(col * .23 + row * .6), star = hypot(a, b) < 2.4 + (row * 7 + col * 5) % 3 * .5 + 1.4 * cos(atan2(b, a) * 5 + col); return 0 + lit(.13 + .08 * cloud(x, y) + (star ? .22 : 0) + max(0, 1 - hypot(d + 32, (y - 60) * .5) / 70) * .16 - y * .0002);
                }); yield;
                /* The house: every room a box of its own, open to us. */
                for (const o of ROOMS) {
                    const D = 34, P = o.paper, glow = (u, y, w) => on ? clamp(1.15 - hypot(hypot(u - 26, (y - o.h * .72) * 1.15), w - 14) / 38) : .12;
                    s.face(at(o.u + 1.5, o.y, D), dir(49, 0, 0), [0, o.h, 0], (u, v) => {
                        const a = u * 49, y = v * o.h, q = part(a / 8 + (o.n & 1 ? floor(y / 8) * .5 : 0)) * 8 - 4, z = part(y / 8) * 8 - 4, figure = o.n % 3 === 0 ? abs(q) < 1 + .4 * wave(y / 9) : o.n % 3 === 1 ? hypot(q, z) < 1.7 : abs(q + wave(y / 11) * 2) < .8 || hypot(q - 2, z) < 1.2, e = max(abs(a - 33), abs(y - 17)), g = glow(a, y, D);
                        if (!(o.n & 1) && e < 7) return e > 5.6 || abs(a - 33) < .6 ? 1 + lit(.16 + g * .4) : 0 + lit(.55 + (y - 17) * .02); return P + lit(.1 + g * .55 + (figure ? .13 : 0) - (y < 3 ? .14 : 0));
                    });
                    for (const [a, k] of [[1.5, .45], [50.5, .4]]) s.face(at(o.u + a, o.y, 0), dir(0, 0, D), [0, o.h, 0], (u, v) => P + lit(.05 + glow(a - 1.5, v * o.h, u * D) * k + (part(u * D / 8) < .25 ? .08 : 0) - (v < .1 ? .1 : 0)));
                    s.face(at(o.u + 1.5, o.y, 0), dir(49, 0, 0), dir(0, 0, D), (u, v) => 1 + lit(.16 + glow(u * 49, 0, v * D) * .6 - (part(v * D / 5 + .1) < .16 ? .12 : 0))); s.face(at(o.u + 1.5, o.y + o.h, 0), dir(49, 0, 0), dir(0, 0, D), (u, v) => 1 + lit(.1 + glow(u * 49, o.h, v * D) * .3 - (part(u * 5) < .12 ? .06 : 0))); yield;
                    const box = (u, y, w, du, dy, dw, m, l) => { for (const [a, b, c, k] of [[at(o.u + u, o.y + y, w), dir(du, 0, 0), [0, dy, 0], 0], [at(o.u + u, o.y + y, w), dir(0, 0, dw), [0, dy, 0], -.12], [at(o.u + u, o.y + y + dy, w), dir(du, 0, 0), dir(0, 0, dw), .16]]) s.face(a, b, c, () => m + lit((l + k) * (on ? 1 : .4)), k !== 0); };
                    if (o.n === 0) { box(8, 0, 12, 12, 11, 12, 3, .5); box(8, 11, 21, 12, 8, 3, 3, .44); box(28, 0, 14, 14, 9, 9, 4, .4); } // a kitchen
                    else if (o.n === 1) { // the same again, smaller
                        box(14, 0, 9, 21, 13, 12, 2, .58); s.face(at(o.u + 12, o.y + 13, 8), dir(25, 0, 0), dir(0, 9, 7), (u, v) => abs(u - .5) > .5 - v * .16 ? -1 : 6 + lit(on ? .62 - (part(v * 4) < .25 ? .2 : 0) : .2)); for (const [a, b] of [[17, 2], [17, 7.5], [25, 7.5], [30, 2], [30, 7.5]]) s.face(at(o.u + a, o.y + b, 8.8), dir(3, 0, 0), [0, 3.6, 0], () => on ? 5.86 : 1.1);
                    } else if (o.n === 2) { box(6, 0, 10, 27, 6, 17, 4, .5); box(6, 6, 10, 8, 3, 15, 3, .72); box(4, 0, 9, 2.5, 15, 19, 1, .42); } // a bed
                    else if (o.n === 3) { box(9, 0, 18, 15, 22, 11, 1, .5); box(33, 0, 12, 10, 8, 10, 2, .5); } // a wardrobe
                    else if (o.n === 4) { box(10, 0, 12, 24, 9, 9, 1, .5); box(16, 9, 14, 4, 5, 4, 3, .6); }
                    else { box(8, 0, 12, 9, 7, 9, 4, .52); box(12, 7, 14, 6, 5, 6, 2, .5); box(30, 0, 10, 12, 5, 12, 3, .5); } // boxes under the roof
                    s.face(at(o.u + 25.7, o.y + o.h - 7, 13), dir(.9, 0, 0), [0, 7, 0], () => 1.2); s.face(at(o.u + 22, o.y + o.h - 11, 12.6), dir(8, 0, 0), [0, 5, 0], (u, v) => abs(u - .5) > .5 - v * .26 ? -1 : on ? 5 + lit(.95 - v * .2) : 1.34);
                }
                /* What holds it: floors, posts, the roof whose shingles were cut by hand, a front that has been swung aside. */
                const beam = (o, a, b, l) => s.face(o, a, b, (u, v, x, y, z) => 1 + lit(l + (on ? .1 : 0) + (grain(x * 3 + z, y * 3) - .5) * .16));
                for (const y of [-1, 31.5, 61.5, 88.5]) beam(at(-53, y, -1), dir(WIDE + 2, 0, 0), [0, 3.4, 0], .5); for (const u of [-53, -1.7, 50.5]) beam(at(u, 0, -1.2), dir(3, 0, 0), [0, 91, 0], .46);
                s.face(at(53.5, 0, -1), dir(0, 0, 37), [0, 91, 0], (u, v) => { const a = u * 37, y = v * 91; return abs(part(y / 30) * 30 - 17) < 6 && abs(a - 18) < 5 ? on ? 5 + lit(.4 - (abs(a - 18) < .6 ? .3 : 0)) : 1.05 : 6 + lit(.15 + (part(y / 5) < .2 ? -.06 : 0) + (cloud(a * 5, y * 4) - .5) * .1); });
                s.face(at(-59, 89, -7), dir(WIDE + 14, 0, 0), dir(0, 40, 25), (u, v, x, y, z) => {
                    if (abs(u - .5) > .5 - .004 * wave(v * 3) - v * .035) return -1; const h = v * 9 + .25 * wave(u * 1.7), r = floor(h), a = u * 118 / 8 + (r & 1) * .5 + part(r * .37) * .4, id = part(sin(floor(a) * 12.9 + r * 78.2) * 43.7 + 50), low = part(h);
                    return id < .035 && r > 1 ? 1.12 : 6 + lit(.46 + (id - .5) * .22 - (part(a) < .1 ? .16 : 0) - (low < .17 ? .14 : low > .8 ? -.07 : 0) + (cloud(x * 3, z * 3) - .5) * .1);
                });
                s.face(at(56, 91, -5), dir(0, 0, 44), [0, 38, 0], (u, v) => abs(u - .5) > .5 - v * .5 ? -1 : 6 + lit(.13));
                for (const [u, w, t, h] of [[-34, 14, 10, 26], [28, 19, 8, 19]]) { s.face(at(u, 112, w), dir(t, 0, 0), [0, h, 0], (a, v) => 2 + lit(.36 + (v > .86 ? .14 : 0) - (part(v * 5) < .2 ? .12 : 0))); s.face(at(u + t, 112, w), dir(0, 0, t), [0, h, 0], () => 2.12); }
                s.face(at(-53, 0, -1), dir(-24, 0, -43), [0, 90, 0], (u, v) => { const a = u * 49, y = v * 90, q = abs(abs(a - 25) - 12), h = abs(part(y / 30) * 30 - 17); return h < 6.5 && q < 5 ? q < .7 || h < .7 ? 1.4 : -1 : 2 + lit((on ? .36 : .16) - u * .16 + (part(a / 6) < .3 ? .06 : 0) + (a < 1.5 || a > 47.5 || y > 88 ? .16 : 0)); }); yield;
                /* What else lies about, as large as it is to a doll: a ball, building blocks, and the leg of a chair one cannot see. */
                s.ink(0, 190, 40, 250, 30, (x, y) => { const u = x - 12, v = y - 222, d = hypot(u, v), a = atan2(v, u) / TAU + .1; return d > 18 ? -1 : (part(a * 3 + .12 * wave(d / 44)) < .5 ? 2 : 4) + lit(.38 - (u + v * 1.3) * .011 - (d > 16.6 ? .1 : 0)); });
                for (const [x, y, z, q, turn, m] of [[40, 0, 74, 13, .3, 3], [30, 0, 96, 11, -.25, 2], [41, 13, 79, 9, .6, 4]]) { const c = cos(turn) * q, d = sin(turn) * q, side = l => (u, v) => m + lit(l - (min(u, v, 1 - u, 1 - v) < .1 ? -.1 : hypot(u - .5, v - .5) < .24 ? .12 : 0)); s.face([x, y, z], [c, 0, -d], [0, q, 0], side(.34)); s.face([x, y, z], [d, 0, c], [0, q, 0], side(.5), true); s.face([x + c, y, z - d], [d, 0, c], [0, q, 0], side(.16), true); s.face([x, y + q, z], [c, 0, -d], [d, 0, c], side(.52), true); }
                s.ink(150, 0, 180, H, 20, (x, y) => { let ring = 0; for (const r of [66, 73, 196, 204]) ring = max(ring, 3.4 - abs(y - r)); const w = 7.5 + 2.6 * sin(clamp((y - 74) / 121) * PI) + ring, u = (x - 172 - (y - 135) * .02) / w; return abs(u) > 1 ? -1 : 1 + lit(.3 - u * .26 + (ring > 0 ? .06 : 0) + (grain(x * 3, y * .6) - .5) * .12 - (y > 235 ? .06 : 0)); });
                spots = ROOMS.map(o => s.seen(...at(o.u + 26, o.y + o.h / 2, 10))); return yield* s.done({bend: 1, steps: 9, rim: .08});
            }
            const all = yield* night(true), none = yield* night(false), whose = new Uint8Array(SIZE);
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (all[i] !== none[i]) { let best = 1e9; spots.forEach(([a, b], n) => { const d = hypot(x - a, y - b); if (d < best) { best = d; whose[i] = n + 1; } }); }
            const dark = new Uint8Array(7), ORDER = [4, 3, 0, 5, 2]; // in the room with the smaller house it stays light
            return {pal, open: apart, paint(ix, t, p) {
                const off = floor(p.mood * 2.6); for (let k = 0; k < 5; k++) dark[ORDER[k] + 1] = k < off ? 1 : 0;
                for (let i = 0; i < SIZE; i++) ix[i] = dark[whose[i]] ? none[i] : all[i];
                for (let k = 0; k < 7; k++) { const x = floor(30 + part(k * .618) * 70 + 5 * wave(t * .04 + k * .3)), y = floor(214 - part(t * .014 + k * .29) * 90), i = y * W + x; if (ix[i] >> 4 < 2) ix[i] = 80 + 5; } // dust in the lamplight
            }};
        },

        /* Old Drain: up on the great roof, in the rain it is there for. Its row of brothers looks out over the town; the water runs past them all. */
        *gargoyle(tools) {
            yield* scene.ready(tools);
            const {random, wave} = tools, next = random(59), pal = palette(tools, [['#0a101c', '#182636', '#304656', '#5c7a80'], .05], [['#0e1614', '#20321f', '#3c5232', '#68784c'], .042], [['#0e0e1a', '#24283a', '#464e60', '#78828c'], .056], [['#0a1220', '#142236', '#243a50', '#3a566a'], .036], [['#0c1c28', '#204450', '#4c8088', '#a8d4d4'], .095], [['#2a1810', '#8c5420', '#ecb050'], .09], [['#100c14', '#2c2430', '#4c4048'], .04]);
            const s = scene(tools, {eye: [0, 150, 0], nod: -.42, turn: 0, mid: [96, 128], far: 170}), {grain, cloud} = s, EAVE = 26, rise = [-150, 128, 0], slope = hypot(150, 128);
            yield* s.wall(4000, (x, y) => y < 50 + 4 * cloud(x * 3, 4) ? 3 + lit(.5 + (cloud(x, y * 3) - .5) * .5 - y * .003) : 3 + lit(.2 + .22 * smooth(1.3 - (y - 46) / 50) + (cloud(x * 2, y * 2) - .5) * .14));
            /* Below, in the haze, roofs and a few lit windows. */
            for (let z = 700; z > 230; z -= 38) { for (let x = 45 + next() * 20; x < 60 + z * .75;) { const w = 26 + next() * 30, h = 14 + next() * 34, haze = clamp((z - 200) / 520) * .24, id = next() * 40; s.face([x, -300, z], [w, 0, 0], [0, 300 + h + 14, 0], (u, v, X, Y) => { const top = h + 14 * (1 - abs(u - .5) * 2); if (Y > top) return -1; const a = part((X + id) / 8), b = part(Y / 10); return a < .3 && b < .35 && Y < h - 2 && part(sin(floor((X + id) / 8) * 7.1 + floor(Y / 10) * 3.7 + id) * 91 + 9) < .2 && Y > -110 ? 5 + lit(.62 - haze) : 3 + lit(.17 + haze + (Y > top - 3 ? .1 : 0) - (Y < h ? .05 : 0) + clamp(-Y / 300) * .16); }); x += w + next() * 10; } yield; }
            /* The slope of slates on the left. Each row was laid by somebody, and some rows by somebody else. */
            const ROW = 8.4, moss = (z, h) => cloud(z * .9 + 20, h * 1.6 + 60) + .4 * (grain(z * 2, h * 3) - .5);
            s.face([-EAVE, 0, 30], [0, 0, 700], rise, (u, v, x, y, z) => {
                const h = v * slope + 1.1 * wave(z / 83) + .7 * wave(z / 29 + v), r = floor(h / ROW), q = h / ROW - r, size = 9 + (r * 5 % 4), a = z / size + (r & 1) * .5 + part(r * .38) * .5 + .12 * wave(z / 47 + r * .3), c = floor(a), e = part(a), id = part(sin(c * 12.9 + r * 78.2) * 437.5 + 500), round = .3 * (2 * abs(e - .5)) ** 3, low = q - round * .7 - id * .1; // how far above its lower edge
                if (id < .022) return 6 + lit(.16 + (q > .4 && q < .55 ? .2 : 0)); const m = moss(z, h), far = clamp((z - 60) / 420), seam = min(e, 1 - e) * size < .55 + far; // one is missing
                const base = .26 + (id - .5) * .2 + (low < .13 ? -.17 : low < .3 ? .15 : 0) - (seam ? .13 : 0) + far * .12 - clamp((90 - z) / 90) * .1; if (m > .7 - (low < .2 ? .06 : 0)) return 1 + lit(base + .1 + (m - .7) * .7); const wet = abs(wave(z / 37 + .25 * wave(h / 40)) - .55) < .14 && low > .3 ? .13 : 0; return 0 + lit(base + wet);
            }); yield;
            /* The gutter: lead, bent in places, full to the brim. Water is ramp 4 and moves. */
            const bent = z => 1.3 * wave(z / 140) + .5 * wave(z / 41);
            s.face([-EAVE - 1, -1, 30], [13, 0, 0], [0, 0, 700], (u, v, x, y, z) => u < .84 ? 4 + lit(.3 + .2 * cloud(z * 2, u * 40) - u * .12) : 2 + lit(.5 - (grain(z, 9) > .62 ? .12 : 0)));
            s.face([-EAVE + 12, -13, 30], [0, 0, 700], [0, 14, 0], (u, v, x, y, z) => { const k = v * 14 - bent(z) * .4; return k > 13.4 ? 2.6 : 2 + lit(.2 + (k > 10 ? .2 : k > 8.6 ? -.1 : 0) + (part(z / 46) < .07 ? .16 : 0) + (grain(z, y * 6) - .5) * .12); });
            s.face([-EAVE + 9, -190, 30], [0, 0, 700], [0, 178, 0], (u, v, x, y, z) => 2 + lit(.1 + .12 * clamp(z / 400) + (part(z / 92) < .12 ? .1 : 0) + (part(y / 19) < .07 ? -.05 : 0) + (grain(z, y) - .5) * .1)); yield;
            /* Its brothers, one behind the other, each with a beard of water. */
            const STONE = [[132, 1], [212, .92], [318, 1.06], [470, .95]], pour = [];
            for (const [z, big] of STONE) {
                const [x0, y0, away] = s.seen(-EAVE + 10, 2, z), k = 170 / away * big * 1.25, lean = big > 1 ? -2 : 1;
                s.ink(x0 - 6 * k, y0 - 22 * k, x0 + 42 * k, y0 + 16 * k, away - 12, (x, y) => {
                    const u = (x - x0) / k, v = (y - y0) / k, neck = 1 + u * -.18 + 3 * sin(u / 26 * PI), th = 6.5 - u * .07, body = u > -4 && u < 24 && abs(v - neck + 2) < th, head = hypot((u - 25) / 8.5, (v + 5 + lean * .4) / 7) < 1, jaw = u > 22 && u < 35 && v > -4 - (u - 24) * .1 && v < 2 + (35 - u) * .16, mouth = u > 27 && v > -4.4 && v < -1.2, ear = abs(u - 19 + (v + 12) * .35) < 2.6 - abs(v + 13) * .26 && v < -7 && v > -21, wing = u > -3 && u < 15 && v < -4 && v > -19 + (u - 2) ** 2 * .12 - (part((u + 3) / 6) < .5 ? 0 : 2.6), brow = hypot(u - 27, v + 8.4) < 1.5;
                    if (mouth && (head || jaw)) return 2.04; if (brow) return 2.08; if (head) return 2 + lit(.42 - (u - 25) * .015 - (v + 5) * .032 + (grain(x * 4, y * 4) - .5) * .12); if (jaw) return 2 + lit(.3 - v * .02); if (ear) return 2 + lit(.46 - (v + 13) * .015); if (body) return 2 + lit(.36 - (v - neck + 2) * .035 + (cloud(x * 6, y * 6) > .62 ? -.1 : 0)); if (wing) return 2 + lit(.3 + (part((u + 3) / 6) < .16 ? .2 : 0) - (v + 10) * .006); return -1;
                });
                pour.push([x0 + 31 * k, y0 - 2.4 * k, k]); yield;
            }
            const back = yield* s.done({bend: 1.1, steps: 8, rim: .12}), DROPS = Array.from({length: 54}, () => ({x: next() * 210, y: next() * 290, v: next()}));
            return {pal, open: (x, y, k) => y < smooth(k) * (H + 1), paint(ix, t, p) {
                ix.set(back);
                for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (ix[i] >> 4 === 4) { const v = wave(y / 23 - t * .55 + x / 61) + .6 * wave(y / 9.5 - t * .8 + x / 17); ix[i] = 64 + clamp(floor((ix[i] & 15) + v * 1.7), 2, 9); }
                for (const [x0, y0, k] of pour) { const w = max(1, floor(k * (1.4 + p.mood * .5))); for (let y = 0; y < 96 * k; y++) { const q = y / (96 * k), x = x0 + sqrt(q) * 9 * k + 1.2 * wave(q * 1.4 - t * .5) * q, Y = floor(y0 + y); if (Y >= H) break; for (let a = 0; a < w; a++) { const X = floor(x + a); if (X < W && !(q > .55 && (X * 5 + Y * 3 & 7) < (q - .5) * 14)) ix[Y * W + X] = 64 + clamp(floor(8 + 2 * wave(y / 13 - t * 1.1 + a * .2) - q * 5), 3, 10); } } }
                const much = 26 + p.mood * 14; for (let n = 0; n < much && n < 54; n++) { const o = DROPS[n], near = o.v > .6, y = (o.y + t * (near ? 175 : 120)) % 290, x = (o.x - y * .16 + 420) % 210 - 14, long = near ? 8 : 5; for (let j = 0; j < long; j++) { const X = floor(x + j * .16), Y = floor(y - j); if (X >= 0 && X < W && Y >= 0 && Y < H) ix[Y * W + X] = near ? 71 : 68; } }
                for (let n = 0; n < 8; n++) { const at = t * .8 + n * .37, q = part(at), m = floor(at), x = 8 + (n * 53 + m * 31) % 70, y = 128 + (n * 71 + m * 47) % 132, r = 1 + q * 4; if (q < .7 && x < 84 - (y - 128) * .1) for (let a = 0; a < 9; a++) { const X = floor(x + r * cos(a * .7)), Y = floor(y + r * .5 * sin(a * .7)); if (X >= 0 && Y < H) ix[Y * W + X] = 70; } }
            }};
        },

        /* Cut Short: the tailor's table at night, from the height of a pin. The paper has been drawn on; where the line is cut it curls up from the cloth. */
        *scissors(tools) {
            yield* scene.ready(tools);
            const {random, wave} = tools, next = random(83), pal = palette(tools, [['#0f0d1a', '#292530', '#4c4438', '#74684a'], .078], [['#0a0c24', '#161c4c', '#2c3a78', '#5066a0'], .045], [['#120c14', '#30202a', '#583a34', '#8a6244'], .05], [['#3c1020', '#902c3c', '#e07068'], .085], [['#1c1420', '#4c4450', '#94909a', '#d4d0c8'], .085], [['#1c140c', '#5c4018', '#a87c2c', '#e8c468'], .08], [['#08080f', '#12121e', '#20202e'], .02], [['#0c0c1c', '#1c1c38', '#34305a', '#5a4c70'], .035]);
            /* The piece on the paper, as somebody drew it: a sleeve and half a back, in inches of the table. */
            const LINE = [[-34, 58], [-39, 92], [-33, 128], [-47, 158], [-30, 190], [-6, 202], [10, 188], [24, 196], [47, 176], [38, 146], [45, 112], [36, 78], [20, 60], [-4, 70], [-34, 58]], path = [];
            for (let k = 0; k < LINE.length - 1; k++) { const [a, b, c, d] = [LINE[max(0, k - 1)], LINE[k], LINE[k + 1], LINE[min(LINE.length - 1, k + 2)]], n = floor(hypot(c[0] - b[0], c[1] - b[1]) / 1.5); for (let j = 0; j < n; j++) { const q = j / n, f = i => .5 * (2 * b[i] + (c[i] - a[i]) * q + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * q * q + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * q ** 3); path.push([f(0), f(1)]); } }
            const NEAR = new Float32Array(130 * 190), WHEN = new Uint16Array(130 * 190), IN = new Uint8Array(130 * 190); // over the paper, per inch: how far the line is, which part of it, inside or not
            for (let j = 0, i = 0; j < 190; j++) { if (!(j & 7)) yield; for (let x = 0; x < 130; x++, i++) { const X = x - 65, Z = j + 40; let best = 1e9, inside = 0; for (let k = 0, l = path.length - 1; k < path.length; l = k++) { const [ax, az] = path[k], [bx, bz] = path[l], d = (ax - X) ** 2 + (az - Z) ** 2; if (d < best) { best = d; WHEN[i] = k; } if (az > Z !== bz > Z && X < (bx - ax) * (Z - az) / (bz - az) + ax) inside ^= 1; } NEAR[i] = sqrt(best); IN[i] = inside; } }
            const spot = (x, z) => clamp(floor(z - 40), 0, 189) * 130 + clamp(floor(x + 65), 0, 129), when = new Uint16Array(SIZE).fill(9999), sheet = (x, z) => min(62 + 1.6 * wave(z / 53) + .7 * wave(z / 13) - abs(x), z - 44 - 1.5 * wave(x / 37), 224 + 2 * wave(x / 43) - z);
            function* table(cut) {
                const s = scene(tools, {eye: [4, 104, -22], nod: -.52, turn: -.06, mid: [90, 128], far: 172}), {grain, cloud} = s, lamp = (x, z) => 1.2 - hypot((x + 40) * .8, z - 170) / 185;
                yield* s.wall(5000, (x, y) => 7 + lit(.2 + .1 * cloud(x, y) + .16 * smooth(1 - hypot(x - 34, y - 14) / 70)));
                const top = (u, v, x, y, z) => {
                    const l = lamp(x, z), e = sheet(x, z), rag = z < 246 + 5 * wave(x / 90) && x > -96 + 6 * wave(z / 70) && x < 88 + 7 * wave(z / 80);
                    if (e > 0) {
                        const i = spot(x, z), d = NEAR[i], k = WHEN[i], a = IN[i]; if (cut || d < 8) { const [X, Y] = s.seen(x, 0, z), q = floor(Y) * W + floor(X); if (d < 8 && X >= 0 && X < W && Y >= 0 && Y < H) for (const o of [0, -1, 1, -W, W]) if (q + o >= 0 && q + o < SIZE && when[q + o] > k) when[q + o] = k; }
                        if (cut && d < 1.5) return 1 + lit(.1 + l * .2); const crease = abs(x - 8 - .8 * wave(z / 40)) < .5 || abs(z - 140 - wave(x / 50)) < .5, curl = cut && d < 6 ? (a ? .16 : -.02) * smooth(1 - (d - 1.5) / 4.5) : 0, mark = !cut && d < 1 && k % 7 < 5 ? .34 : 0, grid = part(x / 20 + .02 * wave(z / 40)) < .035 || part(z / 20) < .035 ? .035 : 0;
                        const arrow = abs(x - 2) < .7 && z > 104 && z < 162 || z > 154 && z < 163 && abs(abs(x - 2) - (163 - z) * .6) < .8 || abs(x + 22) < 4 && abs(z - 100 - abs(x + 22) * .7) < .7 ? .2 : 0;
                        const fold = abs(cloud(x * 1.5 + 30, z * 1.5) - .5), dent = abs(cloud(x * 2.3 + 90, z * 1.2 + 70) - .47); return 0 + lit(.06 + l * .62 + (fold < .035 ? .1 : 0) + (cloud(x * 1.5 + 33, z * 1.5 + 3) - cloud(x * 1.5 + 27, z * 1.5 - 3)) * .55 - (dent < .013 ? .06 : 0) + (a ? .045 : 0) + curl - mark - arrow - grid - (crease ? .1 : abs(x - 9.4) < .7 ? -.06 : 0) - (e < 1.2 ? -.1 : 0));
                    }
                    if (rag) return 1 + lit(.1 + l * .42 + (cloud(x * 1.3, z * 1.7) - .5) * .5 + (part((x + z) / 3.2) < .3 ? .05 : 0) - (e > -5 && (x > 0 || z < 60) ? .13 : 0)); const board = part((x + 4 * wave(z / 200)) / 38); return 2 + lit(.12 + l * .4 + (grain(x * 3, z * .5) - .5) * .2 - (board < .03 ? .14 : 0) - (sheet(x, z) > -14 ? .02 : 0));
                }; for (let z = -10; z < 282; z += 14.6) { s.face([-190, 0, z], [380, 0, 0], [0, 0, 14.6], top, z > -10); yield; }
                if (cut) for (let k = 4; k < path.length - 3; k += 1) { const [x, z] = path[k], [a, b] = path[k + 2], n = hypot(a - x, b - z) || 1, nx = (b - z) / n, nz = -(a - x) / n, side = IN[spot(x + nx * 4, z + nz * 4)] ? 1 : -1, h = 4.6 + 2 * wave(k / 19) + wave(k / 7); s.face([x + nx * side * 1.4, 0, z + nz * side * 1.4], [a - x, 0, b - z], [nx * side * h * .5, h, nz * side * h * .5], (u, v) => 0 + lit(.3 + lamp(x, z) * .5 * (.6 + v * .5) - (nx * side > 0 ? 0 : .16)), true); if (!(k & 31)) yield; }
                /* Pins as tall as masts, each with its shadow away from the lamp. */
                for (const [x, z, big] of [[-55, 62, 1], [56, 66, 1.1], [-56, 214, 1], [55, 210, 1.05], [3, 118, .95], [-20, 176, 1]]) { const px = x + 5, pz = z - 6; s.face([x, .4, z], [22 * big, 0, -17 * big], [.9, 0, 1.3], () => .16, true); const [ax, ay, aw] = s.seen(x, 0, z), [bx, by, bw] = s.seen(px, 19 * big, pz), r = 2.6 * 172 / bw; s.ink(min(ax, bx) - r - 1, by - r - 1, max(ax, bx) + r + 1, ay + 1, bw - 2, (X, Y) => { const q = hypot(X - bx, Y - by); if (q < r) return 3 + lit(.5 - (X - bx + (Y - by) * 1.3) / r * .2 + (hypot(X - bx + r * .4, Y - by + r * .4) < r * .3 ? .4 : 0)); const f = (Y - by) / (ay - by); return f > 0 && f < 1 && abs(X - bx - (ax - bx) * f) < .8 ? 4 + lit(.62 - f * .2) : -1; }); }
                /* A spool that is a tower, chalk, and a tape that comes from far away and goes on over the edge. */
                const [tx, ty, tw] = s.seen(-84, 0, 212), k = 172 / tw; s.ink(tx - 24 * k, ty - 52 * k, tx + 24 * k, ty + 9 * k, tw - 20, (x, y) => { const u = (x - tx) / k, v = (ty - y) / k, rim = r => r - 1 + sqrt(max(0, 1 - (u / 19) ** 2)) * -5; if (abs(u) < 19 && (v > rim(1) && v < rim(7) || v > rim(40) && v < rim(46))) return 2 + lit(.6 - u * .014); if (hypot(u / 19, (v - 45) / 5) < 1) return 2 + lit(hypot(u / 4, (v - 45) / 1.6) < 1 ? .04 : .74 - u * .008); const w = 14 + sin(clamp((v - 5) / 36) * PI) * 1.8; return abs(u) < w && v > rim(6) && v < 42 ? 3 + lit(.36 - u * .017 + (part((v + u * .1) / 2.6) < .36 ? -.12 : .04) + (abs(u + 6) < 2 ? .12 : 0)) : -1; });
                const TAPE = z => 74 + 13 * wave(z / 190 + .1) + 5 * wave(z / 74); for (let z = 24; z < 262; z += 5) { const x0 = TAPE(z), x1 = TAPE(z + 5), up = 1.4 + 1.2 * wave(z / 60); s.face([x0, up, z], [13, 1.2 * wave(z / 47), 0], [x1 - x0, 1.2 * (wave((z + 5) / 60) - wave(z / 60)), 5.2], (u, v, x, y, Z) => 5 + lit(.16 + lamp(x, Z) * .44 + .1 * wave(z / 60) - (part(Z / 4) < .24 && u < (floor(Z / 4) % 5 ? .28 : .5) ? .24 : 0) - (u < .07 || u > .93 ? .14 : 0)), z > 24); }
                s.block(-82, 0, 96, 17, 5, 11, (side, u, v, x, y, z) => 4 + lit([.42, .24, .62][side] + (cloud(x * 6, z * 6) - .5) * .16)); yield;
                /* The one who will wear it waits at the end of the table, without a head to turn. */
                s.ink(112, 0, 164, 92, 900, (x, y) => { const u = x - 139, v = y - 40, w = v < -24 ? 4.5 : v < -13 ? 5 + (v + 24) * 1.5 : 20 - 7 * sin(clamp((v + 8) / 46) * PI) + (v > 26 ? (v - 26) * .1 : 0); return v < -31 || abs(u) > w ? -1 : 7 + lit((abs(u) < .8 ? .22 : .42) - u * .013 - (v < -29 ? .1 : 0) + (cloud(x * 4, y * 3) - .5) * .08); });
                return yield* s.done({bend: .8, steps: 8, rim: .1});
            }
            const whole = yield* table(false), open = yield* table(true);
            return {pal, open: (x, y, k) => x + y < smooth(k) * 452, paint(ix, t, p) {
                const far = (.14 + (t * .011) % .22 + p.mood * .3 + p.down * .2) * path.length; for (let i = 0; i < SIZE; i++) ix[i] = when[i] <= far ? open[i] : whole[i];
            }};
        },

        /* Second Helping: a very old game, left open on the carpet before the fire. The ladders are real ones; the snake has gone from its place. */
        *tail(tools) {
            yield* scene.ready(tools);
            const {random, wave} = tools, next = random(127), pal = palette(tools, [['#120e18', '#302630', '#54443a', '#7a6646'], .068], [['#0c1218', '#1a2c30', '#324a42', '#56684c'], .055], [['#140a16', '#341a30', '#562c3e', '#7c4a4a'], .05], [['#0e0a16', '#281830', '#422840', '#603c4c'], .042], [['#180e0c', '#4a2c18', '#84542a', '#c08c48'], .068], [['#2a0c08', '#8c3410', '#e88428', '#ffd070'], .1], [['#0a0812', '#18121e', '#2c2028'], .03], [['#3a3034', '#8c8478', '#e0d4b8'], .095]);
            const s = scene(tools, {eye: [6, 132, -34], nod: -.6, turn: .05, mid: [90, 128], far: 172}), {grain, cloud} = s, fire = (x, z) => 1.12 - hypot((x + 20) * .7, z - 300) / 330;
            const rows = [40], cols = []; for (let r = 0; r < 9; r++) rows.push(rows[r] + 21 + next() * 3); const LONG = rows[9]; for (let r = 0; r < 9; r++) { const c = [-72]; for (let k = 1; k < 6; k++) c.push(-72 + k * 24 + (next() - .5) * 4); c.push(72); cols.push(c); }
            const HUE = Array.from({length: 54}, (_, i) => [0, 1, 0, 2, 0, 1][(i + floor(i / 6) * 2 + (next() < .2 ? 1 : 0)) % 6]), WEAR = Array.from({length: 54}, () => next()), SIGN = Array.from({length: 54}, () => floor(next() * 11));
            /* The small paintings in the squares: a moon, a star, a leaf, a key, a fish, a cup; most are only a worn frame. */
            const sign = (k, u, v) => k === 0 ? hypot(u, v) < 5.5 && hypot(u - 2.6, v - 1) > 4.6 : k === 1 ? hypot(u, v) < 3.4 + 2.2 * cos(atan2(v, u) * 5) : k === 2 ? abs(u + v) < 7 && abs(u - v) < 3.6 * cos((u + v) / 7 * 1.5) && abs(u - v) > .5 : k === 3 ? abs(hypot(u + 3.5, v) - 2.4) < 1 || abs(v) < .8 && u > -1.4 && u < 6 || u > 3.6 && u < 5.6 && v < 0 && v > -2.8 : k === 4 ? hypot((u + 1) / 5, v / 2.7) < 1 || u > 3 && u < 7 && abs(v) < (u - 3) * .8 : k === 5 ? v > -1 && v < 4 && abs(u) < 4.4 - max(0, 2 - v) * 1.2 || abs(hypot(u - 5, v - 1.5) - 1.8) < .7 : false;
            yield* s.wall(5000, () => 6.1);
            s.face([-260, 0, 372], [520, 0, 0], [0, 240, 0], (u, v, x, y) => { const mouth = abs(x + 24) < 42 && y < 62 + 8 * sqrt(max(0, 1 - ((x + 24) / 42) ** 2)), frame = abs(x + 24) < 58 && y < 92; if (mouth) { const g = hypot((x + 24) / 34, (y - 4) / 26), log = abs(y - 10 - (x + 24) * .1) < 4.5 && abs(x + 24) < 28 || abs(y - 17 + (x + 24) * .16) < 3.6 && abs(x + 20) < 20; return log ? 5 + lit(.16 + .22 * cloud(x * 7, y * 7) + (y < 11 ? .14 : 0)) : g < 1 ? 5 + lit(.62 - g * .48 + (cloud(x * 5, y * 4) - .5) * .3) : 6 + lit(.2); } if (frame) return 2 + lit(.36 + (y > 84 ? .2 : 0) - (part(y / 13) < .1 || part((x + (floor(y / 13) & 1) * 11) / 22) < .05 ? .12 : 0) + (cloud(x * 3, y * 3) - .5) * .14); return 6 + lit(.34 + .2 * cloud(x, y) + (part(x / 24) < .3 ? .1 : 0)); }); yield;
            const onBoard = (x, z) => min(80 - abs(x), z - rows[0] + 8, LONG + 8 - z), LADDERS = [[-38, 62, -58, 148], [52, 92, 28, 196], [-6, 158, -34, 238]].map(([a, b, c, d]) => ({a, b, c, d, n: hypot(c - a, d - b)}));
            const shadow = (x, z) => { for (const o of LADDERS) { const u = ((x - o.a) * (o.c - o.a) + (z - o.b) * (o.d - o.b)) / o.n, high = 15 * sin(clamp(u / o.n) * PI), q = ((x - o.a) * (o.d - o.b) - (z - o.b) * (o.c - o.a)) / o.n - high * .75; if (u > 0 && u < o.n && (abs(abs(q) - 6.5) < 1.1 || abs(q) < 6.5 && part(u / 10) < .2)) return true; } return false; };
            /* Where the snake lay: its color has been kept from the light. */
            const gone = (x, z) => { const c = 20 * wave((z - 60) / 104) + 10, w = 5.5 - max(0, z - 170) * .06; return z > 66 && z < 214 && abs(x - c) < w ? 1 : z <= 66 && z > 56 && hypot(x - 10 - 20 * wave(0), z - 62) < 7.5 ? 1 : 0; };
            s.face([-300, 0, 0], [600, 0, 0], [0, 0, 372], (u, v, x, y, z) => {
                const l = fire(x, z), e = onBoard(x, z); if (z > 338) return 2 + lit(.2 + l * .24 - (part(x / 26) < .05 ? .1 : 0)); if (e > 0) return 6.2;
                const a = x + 3 * wave(z / 90), b = abs(a), border = b > 122 && b < 150, tuft = (grain(x * 3, z * 3) - .5) * .16, vine = border ? abs(b - 136 - 7 * wave(z / 46)) < 2.6 || hypot(b - 136 + 5 * wave(z / 46), part(z / 23) * 23 - 11) < 4.4 : hypot(part(a / 37 + (floor(z / 41) & 1) * .5) * 37 - 18, part(z / 41) * 41 - 20) < 5 + 2.4 * cos(atan2(part(z / 41) * 41 - 20, part(a / 37 + (floor(z / 41) & 1) * .5) * 37 - 18) * 4); return (border ? 2 : 3) + lit(.1 + l * .34 + tuft + (vine ? .14 : 0) - (e > -9 && x > 0 || e > -4 ? .14 : 0));
            }); yield;
            /* The board: two halves, the hinge a little up. */
            const MID = rows[4] + 12, lift = 5; for (const half of [0, 1]) {
                const z0 = half ? MID : rows[0] - 8, z1 = half ? LONG + 8 : MID, y0 = half ? lift : 2, y1 = half ? 2 : lift;
                s.face([-80, y0, z0], [160, 0, 0], [0, y1 - y0, z1 - z0], (u, v, x, y, z) => {
                    const e = min(onBoard(x, z) - .8 * cloud(x * 5, z * 5), 99), l = fire(x, z) * .56; if (e < .2) return -1; if (shadow(x, z)) return (e < 7 ? 4 : HUE[0]) + lit(.08 + l * .32); if (abs(z - MID) < .7) return .06; const worn = cloud(x * 2.2, z * 2.2) > .7 ? .12 : 0;
                    if (e < 7.4) return 4 + lit(.1 + l * .7 + (e < 1.4 ? .13 : e > 6.2 ? -.14 : 0) + (abs(e - 4) < .7 && part((x + z) / 9) < .55 ? .18 : 0) + (grain(x * 3, z * 3) - .5) * .12); let r = 0; while (r < 8 && z >= rows[r + 1]) r++; let c = 0; while (c < 5 && x >= cols[r][c + 1]) c++;
                    const n = r * 6 + c, x0 = cols[r][c], x1 = cols[r][c + 1], q = min(x - x0, x1 - x, z - rows[r], rows[r + 1] - z), mark = sign(SIGN[n], x - (x0 + x1) / 2, (rows[r] + rows[r + 1]) / 2 - z); if (gone(x, z)) return 0 + lit(.2 + l * .85 + (gone(x - 1.4, z + 1) ? 0 : -.12)); return HUE[n] + lit(.1 + l * .6 + (WEAR[n] - .5) * .12 + (q < .8 ? -.13 : q > 1.8 && q < 2.6 ? .07 : 0) + (mark ? HUE[n] ? .2 : -.17 : 0) + worn + (cloud(x * 3 + n * 9, z * 3) - .5) * .16);
                }); yield;
            }
            s.face([-80, -3, rows[0] - 8], [160, 0, 0], [0, 5.4, 0], () => 4.14);
            for (const o of LADDERS) { // rails and rungs, bent like a small bridge
                const nx = (o.d - o.b) / o.n, nz = -(o.c - o.a) / o.n, on = (u, q) => [o.a + (o.c - o.a) * u / o.n + nx * q, 5 + 15 * sin(u / o.n * PI), o.b + (o.d - o.b) * u / o.n + nz * q];
                for (const q of [-6.5, 6.5]) for (let u = 0; u < o.n; u += 6) { const a = on(u, q - 1), b = on(min(o.n, u + 6.4), q - 1); s.face(a, [nx * 2.2, 0, nz * 2.2], b.map((v, i) => v - a[i]), (k, v, x, y, z) => 4 + lit(.32 + fire(x, z) * .4 + (k < .5 ? .1 : -.08)), u > 0 || q > 0); s.face([a[0], a[1] - 2.4, a[2]], b.map((v, i) => v - a[i]), [0, 2.4, 0], () => 4.2, true); }
                for (let u = 5, k = 0; u < o.n - 2; u += 10, k++) { if (o.b === 92 && k === 4) continue; const a = on(u + (k % 3 - 1) * .6, -6), b = on(u - (k % 3 - 1) * .5, 6); s.face(a, b.map((v, i) => v - a[i]), [0, 1.2, 2.1], (v, w, x, y, z) => 4 + lit(.26 + fire(x, z) * .42), true); } yield;
            }
            /* A die that came to lie against the edge. */
            { const [x, z, q] = [-88, 74, 17], c = cos(.5) * q, d = sin(.5) * q, side = (l, dots) => (u, v) => { for (const [a, b] of dots) if (hypot(u - a, v - b) < .11) return 6.1; return min(u, v, 1 - u, 1 - v) < .05 ? 7 + lit(l - .1) : 7 + lit(l + (cloud(u * 60, v * 60) - .5) * .1); }; s.face([x, 0, z], [c, 0, -d], [0, q, 0], side(.2, [[.25, .25], [.75, .75], [.5, .5]])); s.face([x + c, 0, z - d], [d, 0, c], [0, q, 0], side(.12, [[.3, .7], [.7, .3]]), true); s.face([x, q, z], [c, 0, -d], [d, 0, c], side(.44, [[.27, .25], [.27, .5], [.27, .75], [.73, .25], [.73, .5], [.73, .75]]), true); }
            const back = yield* s.done({bend: .9, steps: 9, rim: .1}), WAY = []; for (let n = 0; n < 54; n++) { const r = floor(n / 6), c = r & 1 ? 5 - n % 6 : n % 6, x = (cols[r][c] + cols[r][c + 1]) / 2 + 3, z = (rows[r] + rows[r + 1]) / 2 - 2, [a, b, w] = s.seen(x, 4, z); WAY.push([a, b, 172 / w]); }
            return {pal, open: (x, y, k) => abs(x - 90) * .5 + H - y < smooth(k) * 330 - 12, paint(ix, t, p) {
                ix.set(back); const go = t * (.4 + .18 * p.mood);
                /* The counters go on by themselves, square by square. */
                for (let k = 0; k < 3; k++) { const at = go + k * 17, n = floor(at) % 54, hop = smooth(part(at) * 2.6), [ax, ay, aw] = WAY[n], [bx, by, bw] = n < 53 ? WAY[n + 1] : WAY[n], x = ax + (bx - ax) * hop, w = aw + (bw - aw) * hop, ground = ay + (by - ay) * hop, y = ground - 9 * w * sin(hop * PI), R = 6.4 * w, bank = [32, 16, 64][k];
                    for (let v = floor(-R * 2.9); v <= R; v++) for (let u = floor(-R - 2); u <= R + 3; u++) { const X = floor(x + u), Y = floor(y + v), G = floor(ground + v); if (X < 0 || X >= W) continue; if (hypot((u - 2) / (R + 1), v / (R * .55)) < 1 && G >= 0 && G < H && y > ground - 2) { const i = G * W + X; if (hypot(u / R, v / (R * .5)) >= 1) ix[i] = (ix[i] & 240) + max(1, (ix[i] & 15) - 4); }
                        const base = hypot(u / R, v / (R * .5)) < 1, neck = v < 0 && v > -R * 1.8 && abs(u) < R * (.32 + .5 * clamp(1 + v / R)), head = hypot(u, v + R * 2.05) < R * .62; if ((base || neck || head) && Y >= 0 && Y < H) ix[Y * W + X] = bank + clamp(floor(9 - u / R * 4 - (head ? (v + R * 2.05) / R * 4 : base && !neck ? 2 : 0)), 2, 14); }
                }
            }};
        }
    });
    return first;
});

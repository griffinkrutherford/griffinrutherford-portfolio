/*
 * The porcelain egg that Void hides in, and the theatre mask on its front. Painted pixel by pixel like the body of Void: one height field,
 * one light from the upper left, eight tones to a colour and a 4 by 4 pattern between them.
 * Its own design: an egg that is widest at the bottom, a kaleidoscope for a hairline, two eyes that do not match, a moustache and a beard
 * of question marks. Every mood is a set of numbers, so one melts into the next; the mood announces the attack.
 * paint(board, {x, y, size, mood, t, look}) writes tones into a board; mood is made with mix(MOODS.a, MOODS.b, k).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterShellMask = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, exp, floor, round, hypot, sqrt, min, max, atan2, PI} = Math, TAU = PI * 2;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, lerp = (a, b, k) => a + (b - a) * k, smooth = v => (v = clamp(v)) * v * (3 - 2 * v);
    const hash = (a, b = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const DITHER = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], v => (v + .5) / 16 - .5);
    /* Eight tones each, dark to light. The dark ends lean to violet, the light ends to candle light. */
    const INKS = {
        bone: ['#100e20', '#262442', '#48456a', '#746c8a', '#a197a4', '#cbbfba', '#e9ddcb', '#fdf6e4'],
        sea: ['#04121a', '#0a2a34', '#114a50', '#1f6f6c', '#3d9484', '#6cb79c', '#a5d8b8', '#e2f8dc'],
        plum: ['#10061a', '#270f34', '#46194e', '#6b2a66', '#913f78', '#b66288', '#d8949f', '#f6d2c4'],
        gold: ['#140c10', '#36201c', '#603a24', '#8e5c2c', '#b98438', '#dcae52', '#f2d484', '#fff4c8'],
        ink: ['#05040c', '#0b0918', '#131026', '#1e1a38', '#2e294e', '#474068', '#766e92', '#c4bccc'],
        verdi: ['#06141a', '#0f2a30', '#1d4648', '#33685f', '#52907c', '#7eb69a', '#b2d8ba', '#e6f6dc'],
        bottle: ['#03110c', '#08241a', '#0f3c2a', '#1c5a3c', '#36805a', '#62a87c', '#9ccfa0', '#dcf4cc'],
        blue: ['#04070f', '#0a1222', '#121f38', '#1d3050', '#2e476c', '#4a668a', '#7a93ae', '#c0d0dc'],
        celadon: ['#141c20', '#2a3c3c', '#4a6460', '#72907f', '#9db7a0', '#c2d3b8', '#dfe6cd', '#f8f6e4'],
        clay: ['#140c0c', '#2c1a16', '#4a2e24', '#6c4836', '#90664a', '#b48a66', '#d2b08a', '#ecd6b4'],
        glow: ['#0c0a24', '#241c50', '#443a86', '#6e64b4', '#9c94d8', '#c4c0f0', '#e4e2fc', '#fbfaff'],
        rope: ['#1a1216', '#3c2a2a', '#66503e', '#927a56', '#bca274', '#dac898', '#f0e4be', '#fffae6'],
        wood: ['#0e0810', '#2a1618', '#4a2822', '#6e4028', '#935d34', '#b88148', '#d8a868', '#f4d69c'],
        coral: ['#160814', '#38142a', '#64243c', '#94404c', '#bc6458', '#d88c6c', '#f0b890', '#fde6c4'],
        dark: ['#020106', '#05040e', '#0a0918', '#110f24', '#1a1832', '#252344', '#343258', '#484870']
    };
    const WORDS = {}; for (const [name, list] of Object.entries(INKS)) WORDS[name] = Uint32Array.from(list, s => { const [r, g, b] = [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; });
    const BLACK = WORDS.dark[0];

    /* A picture in whole pixels. put: a colour and how light it is, 0 to 1. */
    function board(w, h, canvas) {
        const c = canvas(w, h), ctx = c.getContext('2d'), image = ctx.createImageData(w, h), px = new Uint32Array(image.data.buffer);
        const at = {canvas: c, w, h, px,
            put(x, y, ink, tone, grain = .85) { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = floor(tone * 8 + DITHER[(y & 3) << 2 | x & 3] * grain); px[y * w + x] = WORDS[ink][k < 0 ? 0 : k > 7 ? 7 : k]; },
            clear() { px.fill(0); return at; },
            /* Dark all round whatever has been painted. */
            edge(colour = BLACK) { const was = px.slice(); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (!was[i] && (x && was[i - 1] || x < w - 1 && was[i + 1] || y && was[i - w] || y < h - 1 && was[i + w])) px[i] = colour; return at; },
            show() { ctx.putImageData(image, 0, 0); return c; }};
        return at;
    }

    /* mw how wide the mouth is, lift how far its corners rise, open, my how low it sits, bite 1: the teeth are shut; skew: one corner higher.
       brows: height, slope (up: the outer end is higher), arch. eyes: how far open, how much they hang. cheek: how far the smile pushes them up. */
    const MOODS = {
        asleep: {mw: .5, lift: .15, open: .03, my: .5, bite: 1, skew: .03, bl: -.33, bls: -.05, bla: .08, br: -.36, brs: -.05, bra: .12, el: .07, er: .06, hl: .1, hr: .12, cheek: .3},
        charming: {mw: .77, lift: .33, open: .105, my: .55, bite: 1, skew: .05, bl: -.4, bls: .05, bla: .15, br: -.52, brs: .1, bra: .22, el: .95, er: .8, hl: 0, hr: -.1, cheek: 1},
        bored: {mw: .5, lift: .02, open: .05, my: .47, bite: 1, skew: -.09, bl: -.3, bls: .02, bla: .02, br: -.42, brs: -.1, bra: .1, el: .42, er: .34, hl: .12, hr: .2, cheek: .15},
        offended: {mw: .44, lift: -.16, open: .11, my: .44, bite: 1, skew: .06, bl: -.27, bls: .26, bla: .02, br: -.38, brs: .34, bra: .08, el: .66, er: 1, hl: -.3, hr: -.35, cheek: .1},
        pleading: {mw: .5, lift: -.08, open: .19, my: .5, bite: 0, skew: 0, bl: -.42, bls: -.26, bla: .08, br: -.46, brs: -.3, bra: .1, el: 1.1, er: 1.15, hl: .32, hr: .36, cheek: .25}
    };
    /* A second face for the same egg, to choose from: celadon out of the kiln. sag: how much of the smile the right corner has already given up. */
    const KILN = {
        asleep: {mw: .46, lift: .1, open: .012, my: .5, bite: 1, skew: 0, bl: -.34, bls: -.16, bla: .05, br: -.36, brs: -.2, bra: .05, el: .07, er: .06, hl: .22, hr: .3, cheek: .15, sag: 1.5},
        charming: {mw: .66, lift: .3, open: .1, my: .5, bite: 1, skew: 0, bl: -.44, bls: -.04, bla: .1, br: -.4, brs: -.24, bra: .05, el: .85, er: .9, hl: .02, hr: .34, cheek: .55, sag: 1.62},
        bored: {mw: .46, lift: .07, open: .045, my: .48, bite: 1, skew: -.04, bl: -.32, bls: -.04, bla: .02, br: -.34, brs: -.16, bra: .02, el: .4, er: .34, hl: .14, hr: .3, cheek: .1, sag: 2.2},
        offended: {mw: .44, lift: .04, open: .1, my: .48, bite: 1, skew: .05, bl: -.28, bls: .16, bla: .02, br: -.33, brs: -.02, bra: .04, el: .7, er: .85, hl: -.2, hr: .1, cheek: .1, sag: 5},
        pleading: {mw: .48, lift: .05, open: .16, my: .5, bite: 0, skew: .03, bl: -.42, bls: -.3, bla: .06, br: -.44, brs: -.36, bra: .05, el: 1.05, er: 1.1, hl: .3, hr: .42, cheek: .15, sag: 4}
    };
    const mix = (a, b, k) => { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k); return o; };
    /* The outline: a at height v (down, -1 to 1) is half its width. Widest below the middle; that is what makes it an egg and no chin. */
    const wide = v => sqrt(max(0, 1 - v * v)) * (.9 + .16 * v - .03 * v * v);

    /* One question mark, as points along the brush: x, y in its own size, w how thick. */
    const HOOK = (() => { const list = []; for (let i = 0; i <= 26; i++) { const a = PI * 1.04 + i / 26 * PI * 1.32; list.push([.3 * cos(a), -.22 + .27 * sin(a), .045 + .045 * sin(i / 26 * PI)]); } const [x, y] = list[26]; for (let i = 1; i <= 8; i++) { const k = i / 8; list.push([lerp(x, .0, smooth(k)), lerp(y, .27, k), .085 - .025 * k]); } list.push([0, .47, .085]); return list; })();

    function create() {
        const SIDE = 170, field = new Float32Array(SIDE * SIDE), mark = new Uint8Array(SIDE * SIDE), inked = new Float32Array(SIDE * SIDE);
        /* Cracks in the glaze, as fine as hair: the borders between the nearest and the next of some points. */
        const crackle = (() => { const n = 96, map = new Uint8Array(n * n), p = Array.from({length: 26}, (_, i) => [hash(i, 1) * n, hash(i, 2) * n]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 1e9, b = 1e9; for (const [u, v] of p) { const d = hypot(x - u, y - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } map[y * n + x] = b - a < .8 ? 1 : 0; } return (u, v) => map[(floor((v + 1) * 47) % n + n) % n * n + (floor((u + 1) * 47) % n + n) % n]; })();

        /* The same for the kiln: wide cracks with ink in them (2), and a finer net between (1). */
        const net = (() => { const n = 128, map = new Uint8Array(n * n), p = []; for (let i = 0; i < 400 && p.length < 74; i++) { const u = hash(i, 51) * n, v = hash(i, 52) * n, big = p.length < 20 ? 24 : 9; if (p.every(q => hypot(q[0] - u, q[1] - v) > big)) p.push([u, v]); } const layer = (count, wide, mark) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 1e9, b = 1e9; const X = x + 3 * sin(y * .21), Y = y + 3 * sin(x * .17); for (let i = 0; i < count; i++) { const d = hypot(X - p[i][0], Y - p[i][1]); if (d < a) { b = a; a = d; } else if (d < b) b = d; } if (b - a < wide) map[y * n + x] = mark; } }; layer(p.length, .95, 1); layer(20, 1.15, 2); return (u, v) => map[clamp(floor((v + 1) * 63), 0, n - 1) * n + clamp(floor((u + 1) * 50 + 14), 0, n - 1)]; })();

        /* Where everything is on the face, for one mood at one moment. */
        function plan(m, t, wild) {
            const mouth = u => { const k = abs(u) / m.mw; return m.my - m.lift * (m.sag && u > 0 ? 1 - m.sag : 1) * k ** 1.7 + m.skew * u - .05 * m.open + .012 * wild * sin(u * 7 + t * 1.7); };
            const gape = u => { const k = u / m.mw; return k * k >= 1 ? 0 : m.open * (1 - k * k) ** .62 * (1 + .12 * sin(u * 3 + t * .9) * wild); };
            const brow = (side, k) => side < 0 ? m.bl + m.bls * -(k - .4) - m.bla * sin(clamp(k) * PI) : m.br + m.brs * -(k - .4) - m.bra * sin(clamp(k) * PI);
            return {mouth, gape, brow};
        }
        /* Distance to an eye hole in its own size: under 1 is inside. The left is round and surprised, the right long and knowing. */
        function hole(u, v, side, m) {
            const cx = side < 0 ? -.37 : .385, cy = side < 0 ? -.13 : -.15, w = side < 0 ? .175 : .215, h = side < 0 ? .125 * m.el : .1 * m.er, hang = side < 0 ? m.hl : m.hr;
            const x = (u - cx) / w, y = v - cy - hang * abs(u - cx) + (side > 0 ? .045 : .02) * (1 - x * x);
            const up = y < 0; return hypot(x, y / (h * (up ? 1.1 : side > 0 ? .55 : .85) + 1e-4)) ** 1 * (abs(x) > 1 ? 1.2 : 1);
        }

        /* pace: after so many rows it stops for a while, so that a face can be painted over several pictures. Nobody else may paint with the same brushes until it is done. */
        function paint(to, s) { for (const _ of painting(to, s)); }
        function* painting(to, s, pace = 0) {
            const {x: X, y: Y, size, t = 0, mood: m, wild = 1, light = 1, shine = 1, kiln = false} = s, A = size, B = size * 1.3, w = floor(A * 1.08) + 3, h = floor(B) + 3, W = w * 2 + 1, H = h * 2 + 1, face = plan(m, t, wild), fine = 1 / A;
            const id = (i, j) => (j + h) * SIDE + i + w;
            for (let j = 0; j < H; j++) { field.fill(-9, j * SIDE, j * SIDE + W); mark.fill(0, j * SIDE, j * SIDE + W); inked.fill(0, j * SIDE, j * SIDE + W); }
            /* The brush: it writes in face coordinates, and lies on the same moving skin. */
            const dab = (u, v, r, what) => { const cx = u * A, cy = v * B, R = r * A; for (let j = floor(cy - R); j <= cy + R + 1; j++) for (let i = floor(cx - R); i <= cx + R + 1; i++) if (hypot(i - cx, j - cy) <= R && abs(i) <= w && abs(j) <= h) mark[id(i, j)] = what; };
            const hook = (u, v, big, turn, flip, what = 1) => { const c = cos(turn), q = sin(turn); for (const [x, y, r] of HOOK) { const a = x * big * flip, b = y * big; dab(u + a * c - b * q, v + (a * q + b * c) * A / B, max(r * big, .62 / A), what); } };
            const sway = (i, n = 1) => wild * n * sin(t * 1.15 + i * 1.9);
            /* Brows: one long brush stroke each, with a curl where it ends. */
            for (const side of [-1, 1]) { const n = 34; for (let i = 0; i <= n; i++) { const k = i / n, u = side * (.13 + k * .56), v = face.brow(side, k) + .012 * sway(k * 3); dab(u, v, .016 + .05 * sin(clamp(k * 1.08) * PI) ** .8 * (1 - .4 * k), side < 0 ? 3 : 2); } const e = face.brow(side, 1); for (let i = 0; i < 16; i++) { const a = i / 15 * 4.4, r = .07 * (1 - i / 22); if (!kiln) dab(side * (.69 + r * sin(a)), e + (r * cos(a) - .07) * A / B, .017, side < 0 ? 3 : 2); } }
            /* Moustache: two question marks a side that lean away from the nose; they ride on the upper lip. */
            if (kiln) { // no moustache: they run out of the sadder eye, down the cheek, and gather at the jaw
                for (let i = 0; i < 4; i++) { const u = .42 + .09 * i - .02 * i * i, v = .04 + i * .2, gone = abs(v - face.mouth(u)) < face.gape(u) + .1; if (!gone) hook(u, v, .26 - .02 * i, -.2 + .2 * sway(i), i & 1 ? -1 : 1, 4); } hook(-.62, .36, .22, .3 + .15 * sway(6), -1, 4);
            } else for (const side of [-1, 1]) for (let i = 0; i < 2; i++) { const u = side * (.2 + i * .235) * min(1.08, .62 + m.mw * .6) + .01, big = i ? .27 : .35, v = min(face.mouth(u), .52) - face.gape(u) - .1 - big * .36; hook(u, v, big, side * (.42 + i * .4) + .12 * sway(i + side), side, 1); }
            /* Beard: a fringe of them along the whole lower rim, each as if asked after the last. Nothing pointed in the middle. */
            for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .37 + .04, u = sin(a) * .74, v = .06 + cos(a) * .77, big = .25 + .035 * (i % 2); const room = smooth((v - face.mouth(u) - face.gape(u) - .06) / .12); if (room > .25 && (!kiln || i < 4)) hook(u, v, big * room, -a * .75 + .15 * sway(i + 9), i & 1 ? 1 : -1, kiln ? 4 : 2); }

            const fu = .06, fv = -.55; // the middle of the kaleidoscope
            for (let j = -h; j <= h; j++) { if (pace && !((j + h) % pace)) yield; const v0 = (j + .5) / B; for (let i = -w; i <= w; i++) {
                const u0 = (i + .5) / A, a = wide(v0); if (abs(u0) >= a) continue;
                const rr = u0 * u0 / (a * a || 1) * (1 - v0 * v0) + v0 * v0, u = u0 + wild * .012 * sin(v0 * 5 + t * .8), v = v0 + wild * .012 * sin(u0 * 4.4 - t * .7);
                let z = .92 * sqrt(max(0, 1 - rr));
                const nx = u - .035 * sin(v * 6 + .8), down = smooth((v + .34) / .5), stop = 1 - smooth((v - .235) / .05);
                z += .2 * exp(-((nx / (.055 + .05 * down)) ** 2)) * down * stop + .1 * exp(-((nx / .1) ** 2 + ((v - .19) / .075) ** 2)) + .05 * exp(-(((abs(nx) - .12) / .055) ** 2 + ((v - .22) / .045) ** 2)); // nose
                for (const side of [-1, 1]) { const q = u * side; if (q < -.1) continue; const b = face.brow(side, clamp((q - .13) / .56)); z += .085 * exp(-(((v - b - .03) / .07) ** 2)) * exp(-(((q - .4) / .34) ** 4)); z += (.05 + .12 * m.cheek) * exp(-(((q - .5) / .2) ** 2 + ((v - .24 + .05 * m.cheek) / .15) ** 2)); z -= .13 * exp(-(((q - .38) / .24) ** 2 + ((v + .12) / .14) ** 2)); }
                const mo = face.mouth(u), ga = face.gape(u), inside = abs(u) < m.mw ? 1 : exp(-(((abs(u) - m.mw) / .05) ** 2)), off = v - mo;
                z += .06 * inside * (exp(-(((off + ga + .035) / .035) ** 2)) + 1.2 * exp(-(((off - ga - .04) / .04) ** 2))); // lips
                z -= .09 * m.cheek * exp(-(((abs(u) - m.mw - .06) / .06) ** 2 + ((v - face.mouth(m.mw * Math.sign(u)) + .02) / .13) ** 2)); // the fold beside a smile
                z += .09 * exp(-((u / .24) ** 2 + ((v - .82) / .13) ** 2));
                field[id(i, j)] = z;
            } }
            for (let j = -h; j <= h; j++) { if (pace && !((j + h) % pace)) yield; const v0 = (j + .5) / B; for (let i = -w; i <= w; i++) {
                const n = id(i, j), z = field[n]; if (z < -5) continue; const at = q => field[q] < -5 ? z - .12 : field[q], gx = (at(n + 1) - at(n - 1)) * A * .5, gy = (at(n + SIDE) - at(n - SIDE)) * A * .5, l = 1 / sqrt(gx * gx + gy * gy + 1), nx = -gx * l, ny = -gy * l, nz = l;
                const u0 = (i + .5) / A, u = u0 + wild * .012 * sin(v0 * 5 + t * .8), v = v0 + wild * .012 * sin(u0 * 4.4 - t * .7);
                const lit = max(0, nx * -.46 + ny * -.42 + nz * .78), spec = max(0, nx * -.3 + ny * -.38 + nz * .875) ** 60, back = max(0, nx * .75 + ny * .5 - .3) * .5;
                let tone = (.1 + .74 * lit ** 1.3 + back) * light, ink = 'bone', grain = .85;
                const ao = field[n - 3] !== undefined ? clamp((at(n + 3) + at(n - 3) + at(n + 3 * SIDE) + at(n - 3 * SIDE)) / 4 - z, 0, .1) * 3.2 : 0; tone -= ao;
                const mo = face.mouth(u), ga = face.gape(u), off = v - mo, eyeL = hole(u, v, -1, m), eyeR = hole(u, v, 1, m), eye = min(eyeL, eyeR), side = eyeL < eyeR ? -1 : 1;
                if (kiln) ink = 'celadon';
                /* The kaleidoscope: mirrored pieces round the forehead that slide outward. It ends in points, like a crown pulled too low. */
                { const du = u - fu, dv = (v - fv) * 1.3, r = hypot(du, dv), a = atan2(dv, du) / TAU * 14 + .15 * sin(t * .22), k = abs(a - round(a)) * 2, low = v - (-.47 + .2 * abs(u) ** 1.6 + .1 * (k - .5) - (abs(u) > .5 ? 0 : .05)); const brow = v - face.brow(u < 0 ? -1 : 1, clamp((abs(u) - .13) / .56));
                    if (low < 0 && brow < -.055) { const q = r * 6.2 - t * .16 * wild, ring = floor(q + k * .8), f = q + k * .8 - ring, piece = ((ring % 5) + 5) % 5; ink = (kiln ? ['blue', 'celadon', 'gold', 'verdi', 'blue'] : ['sea', 'plum', 'gold', 'sea', 'ink'])[piece]; if (f < .13 || k < .06 && piece !== 2) { ink = 'gold'; tone += .06; } else tone = tone * (.62 + .3 * f) + (piece === 4 ? 0 : .03); if (low > -.022) { ink = 'gold'; tone += .05; } if (r < .075) { ink = r < .042 ? 'ink' : 'gold'; } } }
                /* Cheeks: a flower on one side, a star on the other. */
                { const du = u + .63, dv = (v - .12 + .05 * m.cheek) * 1.3, r = hypot(du, dv), a = atan2(dv, du) / TAU; const p = .5 + .5 * cos((a * 5 + t * .05 * wild) * TAU); if (!kiln && r < .075 + .07 * p) { ink = r < .04 ? 'gold' : r < .05 + .045 * p ? 'coral' : 'plum'; tone *= .95; } }
                { const du = u - .58, dv = (v - .17 + .05 * m.cheek) * 1.3, r = hypot(du, dv), a = atan2(dv, du) / TAU * 8 + t * .06 * wild, k = abs(a - round(a)) * 2; if (!kiln && r < .17 * (1 - .52 * k)) { ink = r < .05 ? 'gold' : a - round(a) < 0 ? 'sea' : 'plum'; tone *= .95; } }
                /* Make-up round the eyes. */
                if (kiln) { if (eye < 1.3 && eye > 1.12) { ink = 'blue'; tone = tone * .7 + .05; } } else if (eye < (side < 0 ? 1.55 : 1.42) && ink === 'bone') { ink = side < 0 ? 'sea' : 'plum'; tone *= .9; }
                if (side < 0 && eye >= 1.55 && eye < 2.3 && v > -.12) { const a = atan2(v + .13, u + .37) / TAU * 18, k = abs(a - round(a)) * 2; if (k < .55 * (2.3 - eye) / .75 && ink === 'bone') { ink = 'sea'; tone *= .9; } } // painted lashes
                /* Lips, then what is between them. */
                const lip = .05 * (1 - (abs(u) / (m.mw + .06)) ** 6); if (abs(u) < m.mw + .05 && abs(off) < ga + max(.012, lip)) { ink = 'plum'; tone = tone * .92 + .02; if (kiln) { const worn = hash(floor(u * 17 + 60), floor(v * 21 + 40)) * .5 + .5 * abs(sin(u * 11 + v * 6)); ink = worn < .62 ? 'gold' : 'clay'; tone += worn < .62 ? .1 : .06; } }
                if (mark[n]) { ink = kiln ? 'blue' : mark[n] === 2 ? 'plum' : mark[n] === 3 ? 'sea' : 'ink'; tone = mark[n] === 1 ? tone * .5 + .08 : tone * .5 + .04; grain = .5; }
                if (kiln) { // what the fire did: a net of cracks with ink rubbed into them, specks of iron, the ring where the glaze stopped, a drop that never fell
                    if (ink === 'celadon' || ink === 'blue' && v < -.3) { const line = net(u, v); if (line === 2 && v < .52) { ink = 'blue'; tone = tone * .66 + .02; } else if (line) tone -= .1; else if (hash(i + 90, j + 300) > .986) { ink = 'clay'; tone *= .6; } }
                    const foot = v0 - .84 - .03 * sin(u0 * 9 + 1) - .02 * sin(u0 * 23); if (foot > 0 && !mark[n]) { ink = 'clay'; tone = tone * .9 + (foot < .025 ? .16 : 0) - (floor(v0 * 40) & 1 ? .05 : 0); }
                    if (v > .84 && v < .93 && abs(u - .2) < .035 * (1 + sin((v - .84) / .09 * PI))) { ink = 'celadon'; tone += .12; }
                    if (abs(hypot(u + .5, (v + .02) * 1.3) - .2) < .012 && u < -.42 && v > .02) { ink = 'clay'; tone *= .85; } // where it stood on its stand
                } else if (ink === 'bone' && crackle(u * .8, v)) tone -= .085;
                tone += spec * .4 * shine;
                if (abs(u) < m.mw && abs(off) < ga) {
                    const k = off / ga, col = u / .098 + .5, f = col - floor(col), up = 1 - .5 * m.bite * 0, long = m.bite > .5 ? 1 : .34 + m.bite * .6, top = off < 0; // teeth: a long upper row and a short lower one
                    const seam = -.0 + .16, isTop = k < seam, gap = f < fine / .098 * 1.02, row = isTop ? k + 1 < (1 + seam) * long : 1 - k < (1 - seam) * long * .8;
                    if (!row) { ink = 'dark'; tone = .1; } else if (gap || abs(k - seam) * ga < fine * .75) { ink = 'ink'; tone = .16; grain = 0; }
                    else { ink = 'bone'; tone = (.5 + .42 * (1 - abs(u) / m.mw) - .2 * (isTop ? max(0, -.55 - k) * 2 : k) + .12 * (f < .5 ? 1 : 0) - .1 * hash(floor(col), isTop ? 3 : 8)) * light; }
                    if (kiln && row) { const id = floor(col), lost = id === -3 || id === 1 || id === 2 || id === 5 || id === -1 && !isTop, drawn = id < -3 || id === 4; if (lost) { ink = 'dark'; tone = .06 + .06 * (isTop ? k + 1 : 1 - k); grain = .85; } else if (drawn) { ink = gap || abs(k - seam) * ga < fine * .75 ? 'blue' : 'celadon'; tone = ink === 'blue' ? .4 : .62; } } // some are only painted on, some are gone
                    if (abs(off) > ga - fine * 1.1) { ink = 'dark'; tone = .08; }
                }
                if (eye < 1) { if (s.through && !(eye > .72 && v > -.13)) continue; ink = 'dark'; tone = .06; const thick = eye > .72 && (v > -.13) ; if (thick) { ink = kiln ? 'clay' : 'bone'; tone = .24 + .18 * (u > (side < 0 ? -.37 : .38) ? 1 : 0); } if (s.gaze) { const g = s.gaze(u, v, side); if (g && !thick) { ink = g[0]; tone = g[1]; } } }
                to.put(X + i, Y + j, ink, tone, grain);
            } }
        }
        return {paint, painting, plan, hole};
    }
    return {create, board, mix, MOODS, KILN, INKS, WORDS, BLACK, wide, clamp, lerp, smooth, hash};
});

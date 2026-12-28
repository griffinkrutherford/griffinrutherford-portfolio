/*
 * What Uncle Static looks like, and every picture that is on while he presents (rules: shooter-static.js).
 * The floors lie flat somewhere and are seen from low down: for every row there is one distance, and the picture under it is read
 * from a table once made. They move by going on and by turning; how light a spot is changes little and slowly.
 *   FLOORS   how each lies and moves: the studio, weather, kitchen, wheel, test card, the studio at night
 * A channel is changed as an old set does it: the whole picture rolls up once. With less motion it is dissolved, and the floors stand still.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-static.js'), require('./shooter-letters.js'), require('./shooter-pixels.js'), () => require('./shooter-worlds.js').tools, require('./shooter-bullets.js')); else root.ShooterStaticLook = make(root.ShooterStatic, root.ShooterLetters, root.ShooterPixels, () => root.ShooterWorlds.tools, root.ShooterBullets);
})(typeof self !== 'undefined' ? self : this, function (rules, letters, pixels, toolsOf, bullets) {
    'use strict';
    const {sin, cos, abs, max, min, floor, round, hypot, atan2, sqrt, exp, log2, PI} = Math, TAU = PI * 2, W = 180, H = 270, SIZE = W * H, {ON, GOES} = rules;
    const FLOORS = {
        studio: 'parquet under a curtain, the camera goes slowly sideways', weather: 'a map from high above, it turns', kitchen: 'a tablecloth that is pulled toward you',
        wheel: 'a funnel of lamps around a hub, it spins', card: 'floor and ceiling of one long corridor, you run into it', night: 'a wet roof under a town, it lies still and the lights go by'
    };
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => (v = clamp(v)) * v * (3 - 2 * v);

    /* ---------- The pictures ---------- */
    function pictures(second) {
        const {ramp, noise, BAYER, wave} = toolsOf(), soft = noise(811, 5, 4), fine = noise(97, 12, 3), pals = [], tex = [], N = 256;
        /* Two sets of colors for each: the usual one, and that of the highest difficulty. Eight runs of 32 steps. */
        const COLORS = [
            [[['#1a0c10', '#44201c', '#6c3a28', '#8c5838'], .062], [['#1c0612', '#4c1426', '#7c2838', '#a04a42'], .056], [['#180c08', '#5c3c1c', '#a07838'], .07]],
            [[['#06141c', '#0c2c3c', '#144858', '#206470'], .058], [['#141a0c', '#2c3c18', '#4c5c28', '#74783c'], .066], [['#241c10', '#5c4c2c', '#90805c'], .07]],
            [[['#240a12', '#541c24', '#803038', '#9c4a40'], .058], [['#1c1a20', '#4c4850', '#807874', '#a09488'], .072], [['#0c1c1c', '#1c4040', '#38605c', '#5c8078'], .064]],
            [[['#100820', '#281448', '#442468', '#643c84'], .052], [['#241004', '#5c3008', '#94580c', '#b88424'], .068], [['#0c0c14', '#282434', '#4c4458'], .06]],
            [[['#101014', '#2c2c34', '#50505c', '#74747c'], .07], [['#10102c', '#282468', '#443c94'], .05], [['#20080c', '#581c24', '#883438'], .056], [['#08201c', '#144c40', '#2c7058'], .06], [['#241c04', '#5c4c10', '#908020'], .07]],
            [[['#04060e', '#0a1424', '#14263c', '#345878'], .062], [['#06050e', '#120e20', '#201834', '#3c3060'], .058], [['#201408', '#6c4818', '#b08434'], .07]]
        ];
        const OTHER = [
            [[['#081418', '#143438', '#285854', '#487c70'], .062], [['#0c0a24', '#1c1c50', '#303480', '#505ca0'], .056], [['#141418', '#484c54', '#8c9098'], .07]],
            [[['#1c0c14', '#402030', '#643848', '#845860'], .058], [['#1c1408', '#443414', '#705424', '#907840'], .066], [['#101c24', '#345464', '#6c8c94'], .07]],
            [[['#06141c', '#10343c', '#20585c', '#407c78'], .058], [['#201c14', '#544c38', '#887c5c', '#a89c78'], .072], [['#20100c', '#4c2c1c', '#744c34', '#946c50'], .064]],
            [[['#1c0c04', '#44200c', '#703c14', '#905c28'], .052], [['#041c1c', '#0c4848', '#1c7470', '#409890'], .068], [['#100c10', '#302830', '#544850'], .06]],
            [[['#141210', '#34302c', '#5c544c', '#807468'], .07], [['#04201c', '#0c4c44', '#207064'], .05], [['#241804', '#5c400c', '#906c1c'], .056], [['#1c0c24', '#442458', '#6c4480'], .06], [['#240c08', '#602c1c', '#94503c'], .07]],
            [[['#0c0608', '#241014', '#401c20', '#743c40'], .062], [['#0c0808', '#201418', '#342024', '#5c3c40'], .058], [['#0c1c20', '#285860', '#609098'], .07]]
        ];
        const palOf = n => pals[n] ||= (second ? OTHER : COLORS)[n].reduce((pal, [stops, cap], i) => { ramp(pal, i * 32, 32, stops, cap); return pal; }, new Uint32Array(256));
        const table = (n, fn) => tex[n] ||= (() => { const t = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) t[y << 8 | x] = fn(x, y); return t; })();
        const c = (bank, v) => bank * 32 + clamp(floor(v), 0, 31), dot = (x, y) => BAYER[(y & 3) << 2 | x & 3] / 16, S = (x, y) => soft[(y & 255) << 8 | x & 255] - 128, F = (x, y) => fine[(y & 255) << 8 | x & 255] - 128;
        /* A flat floor: x to the side, z away. top: the horizon; near: how large a step at the lower edge; shade by distance. */
        const lie = (ix, t, map, {top, near, turn = 0, x = 0, z = 0, dark = 9, flip = false, to = H}) => {
            const ca = cos(turn), sa = sin(turn);
            for (let v = 1; v < (flip ? top : to - top); v++) {
                const y = flip ? top - v : top + v, step = near * 84 / (v + 5), fog = dark * smooth(1 - v / 74), row = y * W, cx = x + -90 * step, cz = -step * 150, du = step * ca, dw = step * sa; let u = cx * ca - cz * sa + 65536, w = cx * sa + cz * ca + z + 65536;
                for (let q = 0; q < W; q++, u += du, w += dw) { const k = map[(w & 255) << 8 | u & 255], s = (k & 31) - fog + dot(q, y); ix[row + q] = k & 224 | (s < 0 ? 0 : s > 31 ? 31 : s); }
            }
        };
        const back = (ix, top, fn) => { for (let y = 0; y < top + 1; y++) for (let x = 0; x < W; x++) ix[y * W + x] = fn(x, y); };
        /* Backdrops are made once, as wide as they have to be. */
        const drops = [], drop = (n, wide, tall, fn) => drops[n] ||= (() => { const d = new Uint8Array(wide * tall); for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) d[y * wide + x] = fn(x, y); return {d, wide}; })();
        const hang = (ix, {d, wide}, x0, top) => { x0 = ((floor(x0) % wide) + wide) % wide; for (let y = 0; y <= top; y++) for (let x = 0; x < W; x++) ix[y * W + x] = d[y * wide + (x + x0) % wide]; };

        const PAINT = [
            /* The studio. Boards run away from you; one round light lies on them. */
            (ix, t, s, f) => {
                const map = table(0, (x, y) => { const board = x >> 4, u = x & 15, end = (y + board * 77 & 127) < 2; return u === 0 || end ? c(0, 4) : c(0, 15 + (board * 37 % 7) - 3 + F(x * 3, y >> 2) / 26 + (u === 1 ? 2 : 0)); }), sway = 20 * sin(t * .16);
                hang(ix, drop(0, 256, 100, (x, y) => { const fold = .5 + .5 * cos(x / 32 * TAU + .7 * sin(x / 64 * TAU)), hem = y > 91 - 2 * fold; return hem ? c(2, 8 + 15 * fold - (y & 1) * 4) : y < 15 + 5 * abs(sin(x / 64 * PI)) ? c(1, 9 + 12 * abs(cos(x / 16 * PI)) + (y & 3 ? 0 : 3)) : c(1, 4 + 19 * fold ** 1.6 - (92 - y) * .06 + dot(x, y)); }), 60 + sway, 98);
                lie(ix, t, map, {top: 98, near: 1, x: 128 + sway * 2, z: 20, turn: .12 * sin(t * .11), dark: 7});
                const lx = 90 + 24 * sin(t * .23), dim = f.dim; for (let y = 100; y < H; y++) for (let x = 0; x < W; x++) { const e = ((x - lx) / 74) ** 2 + ((y - 196) / 46) ** 2, i = y * W + x, k = e < 1 ? 5 * (1 - dim) : -4 - 5 * dim, q = (ix[i] & 31) + k + dot(x, y); ix[i] = ix[i] & 224 | (q < 0 ? 0 : q > 31 ? 31 : q); }
                if (dim) for (let y = 0; y < 99; y++) for (let x = 0; x < W; x++) { const i = y * W + x, q = (ix[i] & 31) - 7 * dim; ix[i] = ix[i] & 224 | (q < 0 ? 0 : q); }
            },
            /* The map. Land and water in steps, each step with its line. */
            (ix, t) => {
                const map = table(1, (x, y) => { const h = S(x, y) + F(x, y) * .16, land = h > 6, step = floor(h / 11), edge = abs(h / 11 - round(h / 11)) < .09, grid = (x & 63) === 0 || (y & 63) === 0; if (abs(h - 6) < 2) return c(2, 20); return land ? c(1, 10 + step * 2.2 + (edge ? 5 : 0) + (grid ? 2 : 0)) : c(0, 17 + step * 1.6 + (edge ? 4 : 0) + (grid ? 3 : 0)); });
                lie(ix, t, map, {top: -46, near: 1.5, x: 40 * sin(t * .05), z: t * 9, turn: .5 * sin(t * .09), dark: 0}); for (let i = 0; i < 180 * 20; i++) { const q = (ix[i] & 31) - (20 - i / 180) * .5; ix[i] = ix[i] & 224 | (q < 0 ? 0 : q); }
            },
            /* The kitchen: tiles, a shelf, and a checked cloth. */
            (ix, t) => {
                const map = table(2, (x, y) => { const a = x >> 5 & 1, b = y >> 5 & 1, thread = (x + y & 3) === 0 ? 1 : 0; return a && b ? c(0, 25 + thread) : a || b ? c(0, 15 + ((x ^ y) & 1) * 3 + thread) : c(1, 13 + thread + F(x * 4, y * 4) / 50); });
                hang(ix, drop(2, 256, 100, (x, y) => { const u = x % 20, v = y % 16, grout = u === 0 || v === 0, shelf = y > 42 && y < 47; if (y > 94) return c(1, 9); if (shelf) return c(0, y === 43 ? 20 : 9); const jar = x % 43, tall = 12 + (x / 43 | 0) * 7 % 13; if (y > 42 - tall && y < 43 && jar > 6 && jar < 26 - (x / 43 | 0) * 3 % 8) return c((x / 43 | 0) % 2, jar < 10 ? 18 : jar > 20 ? 7 : 12 + (y < 45 - tall ? 6 : 0)); return c(2, (grout ? 9 : 17 + ((x / 20 | 0) * 5 + (y / 16 | 0) * 3) % 3) - (y > 46 && y < 52 ? 5 : 0) + (u === 1 || v === 1 ? 2 : 0)); }), 30 + 8 * sin(t * .12), 94);
                lie(ix, t, map, {top: 94, near: 1.15, x: 14 * sin(t * .12) + 16, z: t * 17, turn: .1 * sin(t * .13), dark: 6});
            },
            /* The wheel. Parts and rings around the hub; the free parts have lamps. */
            (ix, t, s) => {
                const {A, R} = polar(), spin = floor((-s.wheel / TAU * 1024 % 1024 + 1024)) % 1024, go = floor(t * 20) & 255, each = 1024 / rules.PARTS;
                for (let i = 0; i < SIZE; i++) {
                    const a = A[i] + spin & 1023, part = floor(a / each), u = a / each - part, r = R[i] - go & 255, free = part % 3 === 0, near = R[i] / 9; let k = free ? 39 + near * .62 : part % 3 === 1 ? 5 + near * .8 : 70 + near * .6;
                    if (u < .05 || u > .95) k = 64 + 24; else if (free && (r & 31) < 5 && abs(u - .5) < .13) k = 32 + 27; else if (!free && (r & 63) < 3) k += 5; ix[i] = k + dot(i % W, i / W | 0);
                }
            },
            /* The test card: a corridor of colored strips, under a ceiling of the same. */
            (ix, t) => {
                const strips = [0, 4, 3, 1, 2, 3, 1, 0], map = table(4, (x, y) => { const bank = strips[x >> 5], line = (y & 31) < 2 || (x & 31) === 0; return bank === 0 && (y & 32) ? c(0, line ? 22 : 7) : c(bank, line ? 24 : 15 + ((y >> 3) & 3)); }), look = {top: 122, near: 1.3, x: 128 + 26 * sin(t * .13), z: t * 30, turn: .06 * sin(t * .17), dark: 12};
                lie(ix, t, map, look); lie(ix, t, map, {...look, flip: true}); for (let x = 0; x < W; x++) ix[122 * W + x] = 0;
            },
            /* Late. A town, and all of it again in the wet roof. */
            (ix, t) => {
                const LINE = 112, town = drop(5, 360, LINE + 1, (x, y) => {
                    const back_ = x / 15 | 0, tall = 24 + back_ * 29 % 34, near = (x + 7) / 24 | 0, high = 14 + near * 47 % 38, lamp = (a, b, n) => (a * 7 + b * 13 + n * 5) % 11 < 3; if (y > LINE - high) return (x + 7) % 24 > 20 ? 1 : x % 5 > 1 && x % 5 < 4 && y % 7 > 2 && y % 7 < 6 && lamp(x / 5 | 0, y / 7 | 0, near) ? c(2, 19) : c(1, 5); if (y > LINE - tall - 16) return x % 4 === 1 && y % 5 === 2 && lamp(x >> 2, y / 5 | 0, back_) ? c(2, 12) : c(1, 12);
                    return (x * 197 + y * 131 + x * y * 7) % 397 === 0 ? c(0, 28) : c(0, 5 + y * .13 + dot(x, y));
                }); hang(ix, town, t * 5, LINE);
                const ox = floor(t * 5); for (let y = LINE + 1; y < H; y++) { const v = y - LINE, up = LINE - floor(v * .74) - 1, slide = floor(1.6 * wave(v / 29 - t * .14) * (1 + v / 90)), seam = (v * v / 90 | 0) % 14 < 1; for (let x = 0; x < W; x++) { const k = up > 0 ? town.d[up * 360 + (x + ox + slide + 720) % 360] : 2, q = (k & 31) * .62 - v * .02 + dot(x, y) - (seam ? 2 : 0); ix[y * W + x] = k & 224 | (q < 0 ? 0 : q); } }
            }
        ];
        let around = null; const polar = () => around ||= (() => { const A = new Int16Array(SIZE), R = new Int16Array(SIZE); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const u = x - 89.5, v = y - rules.HUB; A[i] = floor((atan2(v, u) / TAU + 1) * 1024) & 1023; R[i] = floor(log2(hypot(u, v) + 12) * 30); } return {A, R}; })();

        const ix = new Uint8Array(SIZE), one = new Uint32Array(SIZE), two = new Uint32Array(SIZE); let canvas = null, image = null, view = null, to = null;
        const full = (into, n, t, s, f) => { PAINT[n](ix, t, s, f); const pal = palOf(n); for (let i = 0; i < SIZE; i++) into[i] = pal[ix[i]]; };
        /* What is on, and what is on beside it in the lower half; they meet in a crooked line. */
        const whole = (into, spare, on, beside, t, s, f) => { full(into, on, t, s, f); if (beside < 0) return; full(spare, beside, t, s, f); for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { const line = 132 + (x - 90) * .22 + 3 * wave(x / 60 + t * .1); if (y > line) into[y * W + x] = y < line + 2 ? 0xff08040a : spare[y * W + x]; } } };
        let keep = null;
        function paint(ctx, t, s, f, calm) {
            if (!canvas) { canvas = f.canvas(W, H); to = canvas.getContext('2d'); image = to.createImageData(W, H); view = new Uint32Array(image.data.buffer); }
            whole(one, two, s.on, s.beside, t, s, f);
            if (s.turn < 1) {
                keep ||= new Uint32Array(SIZE); const k = smooth(s.turn); whole(keep, two, s.was, s.wasBeside, t, s, f);
                if (calm) { for (let i = 0; i < SIZE; i++) if (dot(i % W, i / W | 0) >= k) one[i] = keep[i]; view.set(one); }
                else { const BAR = 26, up = floor(k * (H + BAR)); for (let y = 0; y < H; y++) { const from = y + up; if (from < H) view.set(keep.subarray(from * W, from * W + W), y * W); else if (from < H + BAR) { const q = from - H; for (let x = 0; x < W; x++) view[y * W + x] = q > 9 && q < 16 && (x * 7 + q * 5 & 31) < 9 ? 0xff30282c : 0xff0c080a; } else view.set(one.subarray((from - H - BAR) * W, (from - H - BAR) * W + W), y * W); } }
            } else view.set(one);
            to.putImageData(image, 0, 0); ctx.drawImage(canvas, 0, 0);
        }
        /* The upper edge of the picture again, over what comes from there. */
        return {paint, /* one floor by itself, for the sky of his world: paints numbers, gives the colors */ floor(into, n, t, s) { PAINT[n](into, t, s, {dim: 0}); return palOf(n); }, edge(ctx, tall) { if (canvas) ctx.drawImage(canvas, 0, 0, W, tall, 0, 0, W, tall); }};
    }

    /* ---------- What he throws ---------- */
    const box = (x, y, w, h) => max(abs(x) - w, abs(y) - h), ball = (x, y, r = 1.35) => hypot(x, y) - r, own = (name, look) => bullets.shape(name, 'own', {fine: true, ...look});
    const ink_ = (e, core, y = 0, mark = 1) => e > 0 ? 0 : core <= 0 ? 3 : mark <= 0 ? 4 : e > -1.1 && y > .4 ? 1 : 2;
    own('playing card', {size: 15, turns: true, ink: (x, y) => ink_(max(box(x, y, 6, 4.2), abs(x) + abs(y) - 9.4), abs(x) * .8 + abs(y) - 2.2, y - 2.4, min(hypot(x + 4.2, y + 2.4) - .7, hypot(x - 4.2, y - 2.4) - .7))});
    /* What only looks like him (shooter-host.js) deals cards with nothing on them, and beside its shots others that are only the line of a thing: nothing in it, no dark edge. Those never hurt. */
    own('blank card', {size: 15, turns: true, ink: (x, y) => ink_(max(box(x, y, 6, 4.2), abs(x) + abs(y) - 9.4), ball(x, y), y - 2.4)});
    const line = (name, size, turns, e) => own(name, {size, turns, bare: true, ink: (x, y) => abs(e(x, y)) < .62 ? 3 : 0});
    line('hollow card', 15, true, (x, y) => max(box(x, y, 5.6, 3.8), abs(x) + abs(y) - 8.6)); line('hollow hand', 13, false, (x, y) => (hypot(x / 4.4, y / 5.6) - 1) * 5); line('hollow drop', 13, true, (x, y) => x > 0 ? hypot(x, y) - 2.6 : abs(y) - 2.6 * (1 + x / 6)); line('hollow shot', 9, false, (x, y) => hypot(x, y) - 2.8);
    /* An open hand, seen from the side; the other is its mirror. */
    const palm = (x, y) => { const f = round(y + 6) / 2 | 0, long = [4.2, 5.4, 5, 3.6][clamp(f, 0, 3)]; if (y < -6.4 || y > 6.4) return 0; if (y < 1.6 && x > 0) return x > long ? 0 : round(y + 6) & 1 ? 4 : ball(x + 1.4, y) <= 0 ? 3 : 2; return min(hypot((x + 1.4) / 3.6, y / 5) - 1, box(x - .6, y - 4.6, 1.3, 1.2)) > 0 ? 0 : ball(x + 1.4, y) <= 0 ? 3 : 2; };
    own('left hand', {size: 13, ink: (x, y) => palm(-y, x)}); own('right hand', {size: 13, ink: (x, y) => palm(-y, -x)});
    own('sung note', {size: 15, frames: 2, ink: (x, y, f) => ink_(min(hypot(x * .9 + y * .3, y * 1.2) - 3, box(x - 2.6, y + 3.4, .8, 3.8), box(x - 4, y + 6.2 - f, 1.7, .9)), ball(x, y), y)});
    own('forecast rain', {size: 13, turns: true, ink: (x, y) => ink_(x > 0 ? hypot(x, y) - 2.9 : abs(y) - 2.9 * (1 + x / 6.4), ball(x, y), y)});
    own('served dish', {size: 21, frames: 2, ink: (x, y, f) => { const e = f ? hypot(x / 8, y / 7.6) : hypot(x / 9, y / 4.6), r = f ? e * 7.8 : e * 6.6; return ink_((e - 1) * 5, ball(x, y, 2.4), y, abs(e - .68) - .055); }});
    own('lit bulb', {size: 13, turns: true, ink: (x, y) => ink_(min(hypot(x - .6, y) - 3.3, box(x + 3.8, y, 1.6, 1.7)), ball(x, y), y, x < -2.6 ? abs(abs(x + 3.8) - .8) - .3 : 1)});
    /* Four of them fall close behind each other. Anything that repeats along the column would flicker where it passes, so light and shade run its whole length, and only its two ends are round (frames: the lowest, between, the last). */
    own('bar of color', {size: 17, frames: 3, bare: true, ink: (x, y, f) => { const q = abs(x), end = f === 1 ? 0 : max(0, (f ? -y : y) - 1.5), side = end ? 6.6 * sqrt(max(0, 1 - (end / 5.6) ** 2)) : 6.6; if (end > 5.6 || abs(y) > 6.6 && !end || q > side + .9) return 0; return q > side ? 4 : q > side - 1.6 ? x > 0 ? 1 : 2 : q < 1.7 && end < 2.6 ? 3 : 2; }});
    own('seen again', {size: 13, turns: true, ink: (x, y) => ink_(min(box(x, y, 5, 1.7), hypot(x - 4.6, y) - 1.7), box(x - 1, y, 2.6, .7), y)});
    /* What only looks like him throws it back: the bright spot sits in the head, not along the shaft. */
    own('seen wrong', {size: 13, turns: true, ink: (x, y) => ink_(min(box(x, y, 5, 1.7), hypot(x - 4.6, y) - 1.7), ball(x - 4, y, 1.1), y)});
    /* The strokes of its letters are whole as well: five rows of single blocks flicker where they pass. */
    own('canned laugh', {size: 9, bare: true, ink: (x, y) => { const q = abs(x); return abs(y) > 3.4 || q > 4.4 ? 0 : q > 3.4 ? 4 : q < 1.3 ? 3 : x > 1.4 ? 1 : 2; }});
    const drawn = {dealt: (c, b, i) => bullets.draw(c, b.safe ? 'hollow card' : b.n ? 'blank card' : 'playing card', i, b.x, b.y, b.a + PI / 2), clap: (c, b, i) => bullets.draw(c, b.safe ? 'hollow hand' : b.n < 0 ? 'left hand' : 'right hand', i, b.x, b.y), sung: (c, b, i) => bullets.draw(c, 'sung note', i, b.x, b.y, 0, floor(b.t / .3) & 1), shower: (c, b, i) => bullets.draw(c, b.safe ? 'hollow drop' : 'forecast rain', i, b.x, b.y, atan2(b.vy, b.vx)), plate: (c, b, i) => bullets.draw(c, 'served dish', i, b.x, b.y, 0, b.v ? 1 : 0), wedge: (c, b, i) => bullets.draw(c, 'lit bulb', i, b.x, b.y, b.a), slab: (c, b, i) => bullets.draw(c, 'bar of color', SLABS[b.order % 7] || i, b.x, b.y, 0, b.n < 1 ? 0 : b.n > 2 ? 2 : 1), husk: (c, b, i) => bullets.draw(c, 'hollow shot', i, b.x, b.y)};
    const SLABS = ['#fff0d2', '#ffc21a', '#ff861c', '#ff62c4', '#b97aff', '#f4835c', '#98a0ff']; for (const [kind, draw] of Object.entries(drawn)) bullets.own(kind, draw);
    bullets.family('static', {colors: ['#fff0d2', '#ffc21a', '#ff861c', '#b97aff', '#ff62c4', '#98a0ff'], place: ['canned laugh', 1], attacks: {dealing: ['playing card', 0], applause: ['left hand', 2], jingle: ['sung note', 1], 'the weather': ['forecast rain', 5, 3], 'the kitchen': ['served dish', 0], 'the wheel': ['lit bulb', 1, 2], 'the test card': ['bar of color', 3], 'the rerun': ['seen again', 4], laughter: ['canned laugh', 1, 2], 'rain in the kitchen': ['forecast rain', 5, 3], 'cards on the card': ['playing card', 0]}});
    bullets.family('xl', {colors: ['#fff0d2', '#ffc21a', '#ff861c', '#b97aff', '#ff62c4', '#98a0ff'], attacks: {'blank cards': ['blank card', 0], 'the empty hall': ['hollow hand', 2], 'the wrong weather': ['hollow drop', 5, 3], 'he leaves again': ['seen wrong', 1]}});

    /* ---------- The set and the man ---------- */
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    function create({paint, ink, once, put, tone, telling, worn}) {
        const WOOD = ['#e8b070', '#b87840', '#824a28', '#54301c', '#2a1610'], GLOW = ['#c8e4dc', '#86b4b4', '#4a7480', '#28465a', '#142438'], WHITE = '#ffffff', INK = '#14101c', BRASS = ['#fff0b0', '#e0b050', '#a06c28', '#5c3a18'], CLAY = ['#d8b48c', '#8c5a3c', '#5a3226', '#341c1c'], LACE = ['#fffdf0', '#d8d4c4', '#a09c9c'], FELT = ['#6c6480', '#443c5c', '#2c2440', '#1a1428'];
        const TUBE = ['#fbfff2', '#d6eadc', '#9cbcb8', '#5e8290', '#33495e', '#182234'], grain = (x, y) => ((x * 73 ^ y * 151 ^ x * y * 7) >>> 0) % 97 / 97, CX = -9, CY = -4, RX = 38, RY = 28;
        const lace = (x, y) => { const ax = abs(x), low = y + 5 - 2.6 * abs(cos(x * .31)); if (ax > 27 || y < -5 || low > 1.8) return null; return low > .2 ? LACE[1] : round(y) === -2 && (round(ax) & 3) < 2 || round(y) === -4 && (round(ax) & 3) === 0 ? '#6c5448' : LACE[y < -4 ? 0 : (round(ax) + round(y)) % 5 ? 0 : 1]; };
        /* A cupboard with round shoulders on casters, 118 wide: a tube, two knobs, a row of four small lamps, a cloth over the speaker. */
        const set = once(() => paint(120, 92, (x, y) => {
            const ax = abs(x); if (y > 36) { const leg = abs(ax - 45); if (y < 40) return leg < 6 ? WOOD[3] : null; return hypot(leg, y - 42) < 3.6 ? hypot(leg, y - 42) < 1.3 ? BRASS[0] : BRASS[2] : null; }
            const shoulder = y < -28 ? sqrt(max(0, 1 - ((y + 28) / 14) ** 2)) : 1; if (ax > 44 + 14 * shoulder || y < -41) return null; const doily = lace(x, y + 36); if (doily) return doily;
            const q = hypot((x - CX) / RX, (y - CY) / RY) * .55 + .45 * max(abs(x - CX) / RX, abs(y - CY) / RY); if (q < 1) return q > .93 ? GLOW[4] : '#1c3448'; if (q < 1.08) return tone(BRASS, .1 + (x - CX + y - CY + 54) / 120, x + 90, y + 90); if (q < 1.13) return WOOD[4];
            if (y > 28 && ax < 50) return y < 29.6 || y > 35 || ax > 49 ? WOOD[4] : (round(x) + round(y)) % 3 ? CLAY[1] : CLAY[0];
            for (const [ky, turn] of [[-19, .6], [-4, 2.2]]) { const d = hypot(x - 44, y - ky); if (d < 6.4) return d > 5.3 ? WOOD[4] : abs((x - 44) * sin(turn) - (y - ky) * cos(turn)) < .9 && (x - 44) * cos(turn) + (y - ky) * sin(turn) > -1 ? INK : tone(BRASS, .15 + (x - 44 + y - ky + 6) / 15, x + 90, y + 90); }
            if (x > 37 && x < 51 && y > 7 && y < 24) return round(y) & 1 ? WOOD[4] : BRASS[1];
            return tone(WOOD, .16 + (y + 40) / 110 + .12 * sin(x * .42 + 2.4 * sin(y * .11)) + (ax > 53 ? .2 : 0), x + 90, y + 90);
        }));
        /* His face: heights, and the lines of an old picture that bend over them. */
        const bump = (x, y, cx, cy, rx, ry) => exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
        const looks = (x, y) => { const ax = abs(x), w = y < -4 ? 15 * sqrt(max(0, 1 - ((y + 4) / 15) ** 2)) : 15 + 1.6 * sin((y + 4) / 7) - max(0, y - 8) ** 1.6 * .5; if (y > 18 || w < 1) return null; if (ax >= w) { const ear = hypot((ax - 17) / 3.6, (y - 1) / 6.4); return ear < 1 ? 5 * (1 - ear) + 1 : null; }
            return 12 * (1 - (ax / w) ** 2.6) ** .6 + 3 * bump(ax, y, 7, -7.4, 5.4, 1.8) - 4 * bump(ax, y, 7, -2.6, 4, 2.4) + 3 * bump(ax, y, 10.6, 4, 3, 3) - 1.6 * bump(ax, y, 7.6, 1.4, 3, 1) + 5 * bump(x, y, 0, 2.6, 2.8, 4.2) - (y > 3 && y < 14 ? 1.6 * exp(-(((ax - 6 - (y - 3) * .5) / 1.1) ** 2)) : 0); };
        const lit = (x, y) => { const z = looks(x, y); if (z === null) return null; const g = (a, b) => looks(a, b) ?? z - 3, gx = (g(x + 1, y) - g(x - 1, y)) / 2, gy = (g(x, y + 1) - g(x, y - 1)) / 2; return clamp((1 - (.7 * gx + .45 * gy + .55) / hypot(gx, gy, 1)) * .8); };
        const tuft = (x, y) => { const ax = abs(x); return ax > 12.6 && ax < 19 && y > -8 && y < -1.5 + (ax - 13) * .4; }, shown = (x, y) => tuft(x, y) ? .12 + .3 * grain(round(x) + 40, round(y) + 40) : lit(x, y), BIG = 1.42;
        const lined = (x, y) => { for (let k = 24; k > -24; k--) { const from = k * 2 / BIG, z = looks(x, from); if (z === null) continue; const at = (from - (z - 4) * .22) * BIG; if (abs(y - at) < .55) return shown(x, from); if (y > at) return null; } return undefined; };
        const head = once(() => paint(66, 54, (x, y) => { const v = lined(x / BIG, y), inside = shown(x / BIG, y / BIG); if (inside === null) return v === null || v === undefined ? null : tone(TUBE, v, 0, 0); return v === null || v === undefined ? tone(TUBE, min(1, inside * .8 + .42), round(x) + 90, round(y) + 90) : tone(TUBE, v * .8, round(x) + 90, round(y) + 90); }, null));
        /* The mustache is most of his mouth: its ends hang (-1), lie (0) or curl up (1), and under it he is silent, talks, laughs or sings. */
        const MOUTH = {shut: null, open: [6, 3.4], laugh: [10.5, 5.6], sing: [3.6, 4.6]}, CURL = {'-1': -.45, 0: 0, 1: 1};
        const whisker = (x, y, curl, mouth) => {
            const m = MOUTH[mouth], v = y + (m ? 2 : 0), u = abs(x) / 18; if (u > 1) { return null; } const lift = u * u * CURL[curl] * 9.5, top = -4.6 + u * u * 6.6 - lift, low = 2 + u * 4.6 - (abs(x) < 1.4 ? 2 : 0) - lift;
            if (v >= top && v <= low) return v > low - 1 ? TUBE[3] : TUBE[[0, 0, 1, 1, 2, 0, 3][floor(grain(round(x) + 60, round(y) + 60) * 7)]]; if (!m) return null;
            const d = hypot(x / m[0], (v - 1.4 - m[1] * .7) / m[1]); return v < low || d > 1 ? null : d > .84 ? TUBE[3] : mouth === 'laugh' && v < low + 2.4 && abs(x) < 8 ? TUBE[round(x) % 3 ? 0 : 1] : mouth === 'laugh' && hypot(x / 6, (v - 10) / 3) < 1 ? TUBE[3] : TUBE[5];
        };
        const smiles = new Map(), smile = (curl, mouth) => { const key = curl + mouth; if (!smiles.has(key)) smiles.set(key, once(() => paint(42, 34, (x, y) => whisker(x, y, curl, mouth), TUBE[4]))); return smiles.get(key)(); };
        /* tilt: the inner end goes up (worried), 0, or down (stern); three steps each way. */
        const brows = new Map(), brow = (side, tilt) => { const lean = -side * tilt || 0; if (!brows.has(lean)) brows.set(lean, once(() => paint(18, 13, (x, y) => abs(y - x * lean * .2) < 2.3 - abs(x) * .17 ? TUBE[grain(round(x) + 9, round(y) + 9) > .5 ? 0 : 1] : null, TUBE[4]))); return brows.get(lean)(); };
        /* His hands: old plugs of brown clay with two brass pins, in cuffs. */
        const mitt = once(() => paint(26, 30, (x, y) => { const ax = abs(x); if (y < -6) return abs(ax - 5) < 1.9 && y > -14 ? y > -13 && abs(ax - 5) < .9 && y < -9 ? BRASS[0] : BRASS[1] : null; if (y < 5) return ax < 10.6 - max(0, -4 - y) * 1.2 - max(0, y - 2) * .8 ? hypot(x, y) < 1.9 ? BRASS[y < 0 ? 1 : 3] : tone(CLAY, .12 + (x + y + 14) / 32, x + 90, y + 90) : null; if (y < 13) return ax < 12 ? y > 10 && round(ax) === 8 ? BRASS[0] : round(x + 30) % 4 === 0 ? LACE[2] : LACE[y < 6.6 ? 0 : 1] : null; return null; }));
        /* A bowler, a little too small; and an alarm clock that says ten. */
        const hat = once(() => paint(40, 24, (x, y) => { const dome = hypot(x / 13.5, (y - 4) / 14); if (y < 4 && dome < 1) return y > .4 ? '#a04038' : tone(FELT, .1 + (x + y + 22) / 44, x + 90, y + 90); const brim = hypot(x / 19.4, (y - 6 + abs(x) * .1) / 3.4); return brim < 1 ? FELT[y - 6 + abs(x) * .1 < -.6 ? 0 : 2] : null; }));
        const clock = once(() => paint(22, 22, (x, y) => { const d = hypot(x, y - 1); if (d > 8.4) { for (const s of [-1, 1]) { if (hypot(x - s * 5.6, y + 7.4) < 3) return BRASS[y < -8 ? 0 : 1]; if (hypot(x - s * 5, y - 9.4) < 1.6) return BRASS[2]; } return null; } return d > 6.6 ? tone(BRASS, .15 + (x + y + 9) / 22, x + 90, y + 90) : abs(x) < .8 && y < 1.5 && y > -4 || x < .4 && abs(y - 1 - x * .6) < .8 && x > -4 ? INK : d > 5.4 && abs(sin(atan2(y - 1, x) * 6)) < .3 ? CLAY[2] : LACE[0]; }));
        /* What each lamp under the tube stands for. */
        const ICONS = ['..#.#.. .#####. ####### ####### .#.#.#. #.#.#..'.split(' '), '....... .#####. #.....# #.###.# #.....# .#####.'.split(' '), '..###.. .#.#.#. #..#..# ####### #..#..# .#####.'.split(' '), '##.##.# ##.##.# ##.##.# ##.##.# ##.##.# .......'.split(' ')];
        const foil = once(() => paint(11, 10, (x, y) => hypot(x / 5.2, y / 4.7) + .22 * sin(x * 2.1 + y * 1.3) > 1.02 ? null : ['#ffffff', '#c4ccdc', '#8c94b0', '#5c6484'][floor(clamp(.18 + (x + y) / 16 + grain(round(x) + 20, round(y) + 20) * .5) * 3.99)]));
        const SHIP = ['......W', '......W', '.....LC', '.....LC', '....LLC', '....LSC', '...ALSS', '...ALSS', 'A..LLSV', 'L.ALSSV', 'LLALSDV', 'LLLSSDS', 'LLSSDDS', 'LSSDD.O', 'LSD...O', 'SD....Y'], TINT = {W: '#ffffff', L: '#c8dcd8', C: '#a0c4c4', S: '#7ca0a8', D: '#4a6c7c', A: '#c8a0b0', V: '#7c90a8', O: '#c8b0a0', Y: '#c8b0a0'};
        const ghost = once(() => paint(14, 16, (x, y, px, py) => TINT[SHIP[15 - py][px < 7 ? px : 13 - px]] || null, null));
        /* The chair he sat in, and the lamp beside it: all there is in the picture once he has gone. */
        const room = once(() => paint(70, 50, (x, y) => {
            const lamp = hypot((x - 19) / 9, (y + 12) / 6); if (y > -19 && y < -9 && abs(x - 19) < 5 + (y + 19) * .4) return TUBE[1]; if (abs(x - 19) < .8 && y >= -9 && y < 16) return TUBE[3]; if (y > 15 && y < 17.4 && abs(x - 19) < 5) return TUBE[3];
            const cx = x + 6; if (y > -13 && y < 5 && abs(cx) < 11 - max(0, -8 - y) * 1.3) return abs(cx) > 9 ? TUBE[3] : (round(cx) + round(y)) % 6 === 0 ? TUBE[3] : TUBE[2]; if (y >= 5 && y < 10 && abs(cx) < 13) return y < 6.4 ? TUBE[1] : TUBE[3]; if (y > -2 && y < 10 && abs(abs(cx) - 13) < 2.4) return y < .4 ? TUBE[1] : TUBE[2]; if (y >= 10 && y < 17 && abs(abs(cx) - 11) < 1.4) return TUBE[4];
            if (y > 16.6) return round(y) & 1 ? TUBE[4] : (hypot(x - 14, (y - 18) * 3) < 22 ? TUBE[3] : TUBE[4]); return lamp < 2.4 && (round(x) + round(y) & 1) ? TUBE[4] : round(y) & 1 ? '#1c3448' : TUBE[5];
        }, null));
        /* He himself, from the side, in his coat: four steps. Lines run through him, as he comes from there. */
        const walker = once(() => [0, 1, 2, 3].map(n => paint(40, 76, (x, y) => {
            const step = sin(n / 4 * TAU), v = (list, k) => list[min(list.length - 1, k)], line = round(y) & 1 ? 1 : 0; // he goes to the left
            const dome = hypot((x + 1) / 9, (y + 27) / 9); if (y < -27 && dome < 1) return y > -30 ? '#a04038' : FELT[x < -3 ? 0 : 1]; if (y >= -27 && y < -24.6 && abs(x + 1) < 13) return FELT[y < -26 ? 0 : 2];
            /* A heavy brow, a long nose, and the mustache before all the rest of him. */
            const tash = hypot((x + 9) / 6.4, (y + 13.4 - (x + 9) * .16) / 3.1); if (tash < 1) return tash > .8 && y > -13 ? TUBE[3] : TUBE[grain(round(x) + 20, round(y) + 40) > .72 ? 1 : 0]; if (hypot((x + 10.6) / 4, (y + 17.8 + (x + 10) * .5) / 2.3) < 1) return TUBE[y < -18 ? 1 : 2];
            if (y > -24 && y < -21.4 && x < -3 && x > -10) return TUBE[0]; if (y >= -21.4 && y < -20 && x < -4 && x > -8) return TUBE[5]; if (abs(x + (y > -14 ? 0 : .6)) < 7.4 - max(0, y + 12) * .5 && y > -25 && y < -8) return hypot((x - 2.4) / 2, (y + 17.4) / 3) < 1 ? TUBE[x > 2.6 ? 4 : 1] : x > 3 && y < -19 ? TUBE[line ? 1 : 3] : v(TUBE, 2 + line + (x > 4 ? 1 : 0));
            const wide = 9 + (y + 10) * .13; if (y > -11 && y < 20 && abs(x) < wide) { const swing = 6 * step * clamp((y + 8) / 20), arm = abs(x + 1 + swing) < 3 && y < 9; return arm ? y > 6 ? CLAY[0] : v(FELT, 0 + line) : v(FELT, (x > wide - 3 ? 2 : 1) + line); }
            for (const s of [-1, 1]) { const at = s * step * (y - 18) * .5; if (y >= 20 && y < 33 && abs(x - at) < 3) return v(FELT, s > 0 ? 1 : 2); if (y >= 33 && y < 36.4 && x > at - 7.4 && x < at + 3) return INK; } return null;
        })));

        function rods(ctx, x, y, t, calm, bare) {
            for (const side of [-1, 1]) { const sway = calm ? 0 : 1.6 * sin(t * 2.1 + side), at = k => side < 0 ? [-2 - k * 1.5 + sway * k / 18, k * .72] : [2 + (k < 10 ? k * .8 : 8 + (k - 10) * 2) + sway * k / 18, k < 10 ? k * 1.1 : 11 + (k - 10) * .2];
                for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = ink(pass ? '#b8bccc' : INK); for (let k = 0; k < 18; k += .5) { const [u, v] = at(k), px = round(x + u), py = round(y - v); pass ? ctx.fillRect(px, py, 1, 2) : ctx.fillRect(px - 1, py - 1, 3, 4); } } const [u, v] = at(18); if (side > 0 || bare) put(ctx, foil(), x + u, y - v); }
        }
        const EAR = {x: -31, y: -57}; // where the hat hangs, from the middle of the set
        /* open: 0 to 4 rows each way; 'glad' and 'tight' are closed eyes of two kinds. lid: rows of heavy lid over it. */
        function glance(ctx, x, y, open, lid, lx, ly, side) {
            x = round(x); y = round(y); ctx.fillStyle = ink(TUBE[5]);
            if (open === 'shut') { ctx.fillRect(x - 5, y, 11, 2); return; }
            if (open === 'glad') { for (let i = -5; i < 6; i++) ctx.fillRect(x + i, y - 2 + round(i * i * .15), 1, 2); return; }
            if (open === 'tight') { for (let i = 0; i < 8; i++) { const v = abs(i - 3.5) - 3.5; ctx.fillStyle = ink(TUBE[0]); ctx.fillRect(x + side * (round(v * 2) + 3) - 1, y - 3 + i, 4, 2); } for (let i = 0; i < 8; i++) { const v = abs(i - 3.5) - 3.5; ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(x + side * (round(v * 2) + 3), y - 4 + i, 3, 2); } return; }
            const half = 5, tall = open; for (let j = -tall - 1; j <= tall + 1; j++) { const w = round((half + 1) * sqrt(max(0, 1 - (j / (tall + 1.6)) ** 2))); ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(x - w, y + j, w * 2 + 1, 1); if (abs(j) <= tall && w > 1) { ctx.fillStyle = ink(TUBE[j < lid - tall ? 2 : 0]); ctx.fillRect(x - w + 1, y + j, w * 2 - 1, 1); } }
            const px = x + round(lx * 3), py = y + round(clamp(ly, -1, 1) * max(0, tall - 1)) + (lid > 1 ? 1 : 0); for (let j = -1; j < 2; j++) if (py + j >= y - tall + lid && py + j <= y + tall) { ctx.fillStyle = ink(TUBE[4]); ctx.fillRect(px - 1, py + j, 3, 1); ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(px, py + j, 1, 1); }
            if (lid) { ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(x - half + 1, y - tall + lid - 1, half * 2 - 1, 1); }
        }
        /* One look for each thing he does: eyes (both, or left and right), lids, brows (up, tilt), mustache and mouth. gaze: where he looks when it is not at the ship. */
        const LOOKS = {
            plain: {open: 2, curl: 0, mouth: 'shut'}, hello: {open: 3, up: 3, curl: 1, mouth: 'open'},
            applause: {open: 'glad', up: 4, tilt: -1, curl: 1, mouth: 'open'}, dealing: {open: [3, 1], up: [5, -1], tilt: [0, 2], curl: 1, mouth: 'shut'}, jingle: {open: 'shut', up: 5, tilt: -2, curl: 0, mouth: 'sing', beat: true},
            'the weather': {open: 3, up: 3, tilt: -1, curl: 0, mouth: 'open', gaze: s => [(s.high.x - 90) / 44, 1]}, 'the kitchen': {open: 3, up: 1, curl: 1, mouth: 'laugh', gaze: (s, b) => [clamp(b.plan.side * cos(b.attack.t * PI), -1, 1), 1]},
            'the wheel': {open: 4, up: 6, curl: 0, mouth: 'sing', gaze: s => [cos(s.wheel * 9), sin(s.wheel * 9)]}, 'the test card': {open: 2, lid: 2, up: -2, curl: -1, mouth: 'shut', gaze: () => [0, 0]},
            'the rerun': {open: 3, up: 3, tilt: -3, curl: 1, mouth: 'shut', gaze: (s, b) => [(s.ghostX - b.x) / 40, -1]}, laughter: {open: 'tight', up: 3, tilt: 1, curl: 1, mouth: 'laugh', beat: true},
            'rain in the kitchen': {open: [4, 2], up: [6, 0], tilt: [-1, 1], curl: 0, mouth: 'open', gaze: () => [0, 1], cross: 1}, 'cards on the card': {open: 2, up: -3, tilt: 3, curl: 1, mouth: 'shut'},
            wince: {open: 'tight', up: -3, tilt: 3, curl: -1, mouth: 'open'}, tired: {open: 2, lid: 2, up: 0, tilt: -3, curl: -1, mouth: 'open'}, clock: {open: 3, up: 4, curl: 0, mouth: 'shut', gaze: () => [1, -1]}, fond: {open: 'glad', up: 2, tilt: -2, curl: 1, mouth: 'shut'}
        };
        const idOf = b => b.attacks[b.attack.index]?.like || b.attack.id; // the other one's programmes are his, with something wrong
        function mood(b, s) {
            const a = b.attack, id = idOf(b), left = s.left; if (left) return left < GOES.clock ? 'tired' : left < GOES.hat ? 'clock' : left > GOES.bow ? 'fond' : 'plain'; if (s.wince > 0) return 'wince'; if (s.copy && a.state === 'fire' && a.t < 1) return 'clock'; // it looks at the clock when the programme has changed already
            if (a.state !== 'rest' && LOOKS[id]) return s.worn && a.state === 'fire' && a.t > 1.6 && id !== 'laughter' ? 'tired' : id; return s.kind !== 'evening' && b.ease <= 0 && a.t > .15 && b.entering <= 0 ? 'clock' : s.worn ? 'tired' : s.wordT < 2 || b.entering > 0 ? 'hello' : 'plain';
        }
        /* How far each band of three lines has slid: the edges of a picture never hold, and one tear wanders through it. */
        const slipped = (n, t, calm) => { if (calm) return 0; const roam = floor((t * .2 % 1) * 40) - 8; return n < 2 || n > 15 ? round(2 * sin(t * 1.3 + n * 1.9)) : n === roam ? 3 : n === roam + 1 ? -2 : 0; };
        function person(ctx, x, y, t, b, s, calm, {nod = 0} = {}) {
            const how = LOOKS[mood(b, s)], of = (v, i) => Array.isArray(v) ? v[i] : v ?? 0, beat = how.beat && !calm ? round(1.4 * sin(t * 7)) : 0, art = head(), half = art.width / 2; x = round(x); y = round(y + nod + beat); for (let n = 0; n * 3 < art.height; n++) { const from = n * 3, tall = min(3, art.height - from); ctx.drawImage(art, 0, from, art.width, tall, x - half + slipped(n, t, calm), y - art.height / 2 + from, art.width, tall); }
            const [lx, ly] = how.gaze?.(s, b) || [clamp(((b.ship || 90) - b.x + 9) / 45, -1, 1), .7], blink = (t * .21) % 1 > .965;
            [-1, 1].forEach((side, i) => { const open = of(how.open, i); glance(ctx, x + side * 10, y - 4, blink && open > 0 ? 'shut' : open, of(how.lid, i), how.cross ? -side : lx, ly, side); put(ctx, brow(side, of(how.tilt, i)), x + side * 11, y - 11 - of(how.up, i) + (calm ? 0 : round(.6 * sin(t * 1.1 + side)))); });
            put(ctx, smile(how.curl, how.beat && !calm && how.mouth === 'sing' && sin(t * 7) < -.3 ? 'open' : how.mouth), x + (calm ? 0 : round(1.2 * sin((t - .35) * 1.4))), y + 15);
        }
        function arm(ctx, x0, y0, x1, y1) { const n = max(4, round(hypot(x1 - x0, y1 - y0) / 3)); for (let pass = 0; pass < 2; pass++) for (let k = 0; k <= n; k++) { const f = k / n, px = round(x0 + (x1 - x0) * f), py = round(y0 + (y1 - y0) * f + 5 * sin(f * PI)); ctx.fillStyle = ink(pass ? (k & 1 ? '#8a7aa8' : '#5c4c7c') : INK); pass ? ctx.fillRect(px - 2, py - 2, 4, 4) : ctx.fillRect(px - 3, py - 3, 6, 6); } }
        function mirror(ctx, art, x, y, side) { if (side > 0) { put(ctx, art, x, y); return; } ctx.save(); ctx.translate(round(x) * 2, 0); ctx.scale(-1, 1); put(ctx, art, x, y); ctx.restore(); }
        function lamps(ctx, x, y, s, t, calm) { for (let n = 0; n < 4; n++) { const px = round(x - 34 + n * 17), py = round(y), now = s.on === n + 1 || s.beside === n + 1, next = s.next === n + 1 && !now; ctx.fillStyle = INK; ctx.fillRect(px - 6, py - 5, 13, 11); ctx.fillStyle = ink(now ? BRASS[0] : next ? BRASS[1] : CLAY[1]); ICONS[n].forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === '#') ctx.fillRect(px - 3 + i, py - 3 + j, 1, 1); }); if (now || next) { ctx.fillRect(px - 5, py - 4, 1, 9); ctx.fillRect(px + 5, py - 4, 1, 9); } if (next) { const dy = calm ? 0 : floor(t * 4) & 1; ctx.fillStyle = INK; ctx.fillRect(px - 3, py + 6 + dy, 7, 6); ctx.fillStyle = ink('#ffe066'); for (let k = 0; k < 3; k++) ctx.fillRect(px - k, py + 7 + dy + k, k * 2 + 1, 1); } } }

        /* ---------- What is announced ---------- */
        const dots = (ctx, n, color, fn, size = 2) => { for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? color : INK; const z = pass ? size : size + 2; for (let i = 0; i < n; i++) { const p = fn(i); if (p) ctx.fillRect(round(p[0]) - (z >> 1), round(p[1]) - (z >> 1), z, z); } } };
        const centers = (ctx, s, k, t, calm) => { for (const c of [s.high, s.low]) { const high = c === s.high, color = high ? '#ffe7a3' : '#c8b8e8'; for (let r = 0; r < 3; r++) { const R = 15 + r * 13 + (calm ? 0 : (high ? 1 : -1) * (t * 7 % 13)), n = floor(R * 1.1); if (R < 47) dots(ctx, floor(n * k), color, i => { const a = i / n * TAU; return [c.x + cos(a) * R * 1.12, c.y + sin(a) * R * .8]; }, 1); } if (k > .3) letters.write(ctx, high ? 'H' : 'L', c.x, c.y, color, {size: 2}); } };
        function signs(ctx, b, s, t, calm) {
            const a = b.attack, p = b.plan, id = idOf(b), tell = a.state === 'tell', on = a.state === 'fire'; if (!tell && !on) return;
            if (id === 'the weather' || id === 'rain in the kitchen') centers(ctx, s, tell ? a.p : s.high.on, t, calm);
            if (id === 'the kitchen' || id === 'rain in the kitchen') { const wait = id === 'the kitchen' ? 2 : 3, late = id === 'the kitchen' ? 0 : .6; for (let n = 0; n < (wait > 2 ? 2 : 3); n++) { const left = tell ? n ? 9 : 1 - a.p : n * wait + late - a.t, k = tell && !n ? a.p : left < 1 && left > -1.4 ? min(1, 1 - left) : 0; if (k <= 0) continue; rules.PLACES.forEach((x, i) => { const side = n & 1 ? -p.side : p.side, gone = -left - .15 * (side > 0 ? 5 - i : i) > .75; if (i === p.at[n]) { if (k > .5) for (const q of [-1, 1]) dots(ctx, 5, '#a8f0c8', j => [x + q * 13, rules.EDGE + 4 + j * 5]); return; } if (!gone) dots(ctx, floor(14 * k), '#ffd0a0', j => [x + cos(j / 14 * TAU) * 11, rules.EDGE - 2 + sin(j / 14 * TAU) * 6]); }); } }
            if (id === 'the test card' || id === 'cards on the card') { const wait = id === 'the test card' ? 1.55 : 3.2, many = id === 'the test card' ? 4 : 2; for (let n = 0; n < many; n++) { const k = tell ? n ? 0 : a.p : n * wait > a.t ? clamp(1 - (n * wait - a.t) / .95) : 0; if (k <= 0) continue; for (let c = 0; c < 7; c++) if (rules.down(p, n, c)) { const x = (c + .5) * rules.COLUMN; for (const q of [-1, 1]) dots(ctx, floor(21 * k), '#ffc0a0', j => [x + q * 10.5, 124 + j * 7]); if (k > .5) for (let r = 0; r < 3; r++) for (let q = -4; q < 5; q++) { ctx.fillStyle = ink('#ffc0a0'); ctx.fillRect(round(x + q), 132 + r * 34 + 4 - abs(q), 1, 2); } } } }
            if (id === 'the wheel' && (tell || a.t < .8)) for (let i = 0; i < rules.PARTS; i++) if (rules.lit(i)) { const m = s.wheel + (i + .5) * TAU / rules.PARTS, k = tell ? a.p : 1; if (sin(m) > .5) dots(ctx, floor(9 * k), '#ffe7a3', j => [90 + cos(m) * (74 + j * 15), rules.HUB + sin(m) * (74 + j * 15)]); }
            if (id === 'dealing' && tell) for (const q of [-1, 1]) if (q === p.side) dots(ctx, floor(12 * a.p), '#ffe7a3', j => { const r = j / 11, d = PI * (q > 0 ? 1 : 0) + q * r * -1.3; return [b.x + q * (rules.HAND - 34 * sin(r * 1.5)), b.y + 24 + 34 * (1 - cos(r * 1.5))]; });
            if (id === 'applause' && tell) for (let i = 0; i < 5; i++) if (i !== floor(p.at[0] / 36) % 5) for (const q of [-1, 1]) dots(ctx, 3, '#ffc0a0', j => [18 + i * 36 + q * (3.5 + 10 * (1 - a.p)), 122 + j * 4]);
            if (id === 'jingle' && tell) for (const q of [-1, 1]) dots(ctx, floor(8 * a.p), '#ffe7a3', j => [b.x + q * rules.HAND + (j + 1 >> 1) * 7 * -q, b.y + 26 + (j >> 1) * 9]);
            if (id === 'laughter' && tell && a.p > .3) letters.write(ctx, 'HA', b.x, 146, '#ffc0a0', {size: 2});
        }

        /* ---------- Together ---------- */
        let floorOf = [null, null]; const frame = {dim: 0, canvas: canvasOf};
        function draw(ctx, b, t, calm) {
            const s = b.show, dying = b.dying > 0, left = s.left, second = worn() ? 1 : 0, clockT = calm ? 0 : t + left; frame.dim = dying ? smooth((left - GOES.plug) / 1.4) * .8 : 0;
            (floorOf[second] ||= pictures(!!second)).paint(ctx, calm ? 3 : clockT, s, frame, calm); const {x, y} = b, bob = calm ? 0 : sin(t * 1.4), resting = b.attack.state === 'rest', a = b.attack;
            const other = !!s.copy, ear = other ? -EAR.x : EAR.x, clockX = other ? -29 : 29; // whoever only looks like him has it all the wrong way round, and stands there without a shadow and without a glint
            if (!other) shadow(ctx, x, y + 47, 60); const empty = left > GOES.walk + .5, hatOn = dying ? smooth((left - GOES.hat) / 1.1) : 0;
            rods(ctx, x - 5, y - 40, t, calm, hatOn > .2); put(ctx, clock(), x + clockX, y - 50 + (calm || !resting ? 0 : round(sin(t * 30) * .5))); if (hatOn <= .05) put(ctx, hat(), x + ear, y + EAR.y + 3);
            put(ctx, set(), x, y); const fx = x - 9, fy = y - 4;
            if (empty) put(ctx, room(), fx, fy); else { const slide = smooth((left - GOES.walk + .7) / 1.1) * 74, look = {nod: dying && left > GOES.bow ? 5 * sin(clamp((left - GOES.bow) / 1.3) * PI) : bob * .7}; cut(ctx, fx, fy, (to, u, v) => { if (slide) put(to, room(), u, v); person(to, u + slide, v + 1, t, b, s, calm, look); if (hatOn >= 1) put(to, hat(), u + slide, v - 17 + look.nod); }, slide, dying ? 1 : smooth((b.t - WARM) / .8)); }
            if (!other) shine(ctx, fx, fy); lamps(ctx, x - 9, y + 32, other ? wrongly(s) : s, t, calm); s.eye?.(ctx, x + 44, y - 19, 4);
            hands(ctx, b, s, t, calm, left, hatOn); signs(ctx, b, s, t, calm);
            if (s.ghost > 0) { const g = ghost(); pixels.fade(ctx, g, s.ghostX - g.width / 2, s.ghostY - g.height / 2, min(1, s.ghost) * .8); }
            if (left > GOES.walk + .4 && left < GOES.gone) walk(ctx, b, left - GOES.walk - .4, calm);
            say(ctx, s, t, calm);
        }
        const OFF = {on: 0, beside: -1, next: -1}, wrongly = s => { OFF.on = s.on ? s.on % 4 + 1 : 0; return OFF; }; // the lamp of another channel
        function shadow(ctx, x, y, half) { ctx.fillStyle = '#08040c'; for (let j = -5; j <= 5; j++) { const w = round(half * sqrt(1 - (j / 6) ** 2)); for (let i = -w + (j & 1); i < w; i += 2) ctx.fillRect(round(x + i), round(y + j), 1, 1); } }
        /* Only what lies on the glass. He is wheeled in switched off (a face full of fine lines that comes down the picture flickers); when he stands, it opens from the middle, as an old tube does. */
        const WARM = 3.3;
        let spare = null; function cut(ctx, x, y, fn, needed, lit) { if (lit <= 0) return; if (!needed && lit >= 1) { fn(ctx, x, y); return; } if (!spare) spare = canvasOf(70, 50); const to = spare.getContext('2d'); to.clearRect(0, 0, 70, 50); fn(to, 35, 25); const tall = max(1, round(25 * lit)); ctx.drawImage(spare, 0, 25 - tall, 70, tall * 2, round(x) - 35, round(y) - tall, 70, tall * 2); }
        function shine(ctx, x, y) { ctx.fillStyle = ink(GLOW[1]); for (let k = 0; k < 8; k++) ctx.fillRect(round(x) - 34, round(y) - 8 - k, 1 + (k > 4 ? k - 4 : 0), 1); ctx.fillStyle = ink(GLOW[0]); ctx.fillRect(round(x) - 32, round(y) - 17, 8, 1); }
        function hands(ctx, b, s, t, calm, left, hatOn) {
            const {x, y} = b, a = b.attack, gone = left > GOES.walk + .3; if (gone) return;
            for (const side of [-1, 1]) {
                if (s.copy && !b.parts.some(p => p.id === (side < 0 ? 'left' : 'right') && p.alive)) continue;
                const wave = calm ? 0 : 3 * sin(t * 3 + side), lift = telling(b) ? -5 * a.p : a.state === 'fire' && idOf(b) === 'dealing' ? -3 : 0; let hx = x + side * rules.HAND, hy = y + 20 + wave + lift;
                if (idOf(b) === 'applause' && a.state !== 'rest' && !left) hx = x + side * (rules.HAND - (calm ? 6 : 12 * (.5 - .5 * cos(b.t / rules.CLAP * TAU)))); if (telling(b) && s.kind !== 'evening' && side > 0 && b.attacks[a.index].on !== undefined) { hx = x + 52; hy = y - 2 + 6 * cos(a.p * PI); } // he turns the dial
                if (left && side < 0) { const k = smooth((left - GOES.hat + .6) / .6), down = smooth((left - GOES.hat - 1.1) / .6), tip = smooth((left - GOES.bow) / .4) * (1 - smooth((left - GOES.bow - 1.3) / .4)); hx += (x + EAR.x - 8 - hx) * k * (1 - down); hy += (y + EAR.y + 8 - hy) * k * (1 - down); if (hatOn > 0 && hatOn < 1) { hx = x + EAR.x + (22 - 8) * hatOn; hy = y + EAR.y + 8 + 33 * hatOn; } if (tip) { hx += (x - 34 - hx) * tip; hy += (y - 14 - hy) * tip; } }
                if (left && side > 0) { const k = smooth((left - GOES.plug + .7) / .7); hx += (x + 66 - hx) * k; hy += (y + 34 - hy) * k; }
                arm(ctx, x + side * 54, y + 16, hx, hy + 5); mirror(ctx, mitt(), hx, hy, side); if (left && side < 0 && hatOn > .05 && hatOn < 1) put(ctx, hat(), hx + 10, hy - 12);
            }
        }
        function walk(ctx, b, t, calm) { const k = t / (GOES.gone - GOES.walk - .4), stop = smooth((k - .36) / .12) * (1 - smooth((k - .56) / .12)), x = 214 - 262 * (k < .42 ? k : k < .6 ? .42 : k - .18) / .82, y = 196, step = stop > .5 ? 0 : floor(t * 6) & 3, bow = calm ? 0 : round(stop * 3); shadow(ctx, x, y + 38, 15); /* the end of his own cord comes after him */ ctx.fillStyle = INK; for (let i = 0; i < 40; i++) ctx.fillRect(round(x + 8 + i), round(y + 20 + 17 * smooth(i / 16) + (i > 16 ? sin(i * .4 + (calm ? 0 : t * 3)) : 0)), 2, 2); ctx.drawImage(mitt(), round(x + 44), round(y + 26)); put(ctx, walker()[step], x, y + (step & 1) + bow); }
        /* The light of the empty picture falls on the boards, and it reaches as far as the ship. */
        function say(ctx, s, t, calm) { if (!s.word || s.wordT > 2.6) return; const n = s.word.length * clamp(s.wordT * 1.8); letters.write(ctx, s.word, 90, 144, '#fff6d8', {skip: i => i > n, dy: i => calm ? 0 : sin(t * 1.7 + i * .7) * .8}); }
        /* What falls comes out from under his name and passes behind his hat and his clock. Nobody can fly up there. */
        const EDGE = 23; function top(ctx, b) { if (b.dying > 0) return; floorOf[worn() ? 1 : 0]?.edge(ctx, EDGE); ctx.fillStyle = '#08040c'; for (let x = 0; x < W; x++) ctx.fillRect(x, EDGE - (x & 1), 1, 1); const other = b.show.copy; put(ctx, clock(), b.x + (other ? -29 : 29), b.y - 50); put(ctx, hat(), b.x + (other ? -EAR.x : EAR.x), b.y + EAR.y + 3); }
        /* For the shape that only looks like him: the picture that is on (upside down), the set, a hand, the face the other way up, and him going past once more. */
        function ground(ctx, s, t, calm, over) { frame.dim = 0; const second = worn() ? 1 : 0, pics = floorOf[second] ||= pictures(!!second); if (over) { ctx.save(); ctx.translate(0, H); ctx.scale(1, -1); } pics.paint(ctx, calm ? 3 : t, s, frame, calm); if (over) ctx.restore(); }
        let mask = null; function face(ctx, x, y, t, b, s, calm, flip) { mask ||= canvasOf(70, 50); const to = mask.getContext('2d'); to.clearRect(0, 0, 70, 50); person(to, 35, 26, t, b, s, calm); ctx.save(); ctx.translate(round(x), round(y)); ctx.scale(1, flip); ctx.drawImage(mask, -35, -25); ctx.restore(); }
        function stroll(ctx, x, y, t, calm, way, part) { const step = calm ? 0 : floor(t * 6) & 3, art = walker()[step], w = art.width; if (way < 0) pixels.fade(ctx, art, round(x) - w / 2, round(y) - art.height / 2 + (step & 1), part); else { ctx.save(); ctx.translate(round(x) * 2, 0); ctx.scale(-1, 1); pixels.fade(ctx, art, round(x) - w / 2, round(y) - art.height / 2 + (step & 1), part); ctx.restore(); } }
        /* He himself, for a few seconds when everything is over: on a small screen, with his hat on, and he waves with his left hand. */
        const HOME = {ship: 90, x: 90, parts: [], attacks: [], attack: {id: '', index: 0, state: 'rest', t: 0}}, FOND = {left: GOES.bow + 1, wince: 0};
        function wave(ctx, x, y, t, calm) {
            x = round(x); y = round(y); for (let j = -29; j <= 29; j++) { const w = round(39 * (1 - (abs(j) / 30) ** 6) ** .5); ctx.fillStyle = INK; ctx.fillRect(x - w - 1, y + j, w * 2 + 2, 1); ctx.fillStyle = ink(BRASS[abs(j) > 26 ? 2 : 1]); ctx.fillRect(x - w, y + j, w * 2, 1); }
            put(ctx, room(), x, y); person(ctx, x, y + 3, t, HOME, FOND, calm); put(ctx, hat(), x, y - 14); mirror(ctx, mitt(), x - 27 + (calm ? 0 : round(3 * sin(t * 5))), y + 15, -1);
        }
        return {draw, top, over() {}, pieces: {wave, ground, face, stroll, arm, mirror, set: () => set(), mitt: () => mitt(), foot: 38}};
    }
    let himself = null; const alone = []; // for the sky of his world
    return {create, FLOORS, floors: second => alone[+second] ||= pictures(second), wave: (...at) => himself?.pieces.wave(...at), bosses(tools) { tools.own('static'); return {static: rules.boss(himself = create(tools))}; }};
});

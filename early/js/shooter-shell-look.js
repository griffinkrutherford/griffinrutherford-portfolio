/*
 * The Shell, Void's first form, in its four states: asleep in a specimen tank, the mask whole, the mask cracked and held together by those
 * who look after it, and open. The tank is a machine first: a straight glass cylinder between brass collars, a bolted lid, a gauge, a valve
 * wheel. What is alive about it comes from other animals: bellows for lungs, vertebrae for a cable duct, beetle legs for feet, a heart in a jar.
 * Pictures only: nothing here moves a bullet or knows a rule. The room, the tank and all pieces are painted once and laid again after that;
 * only the mask is painted anew, at most RATE times a second.
 * scene(ctx, name, t, more) paints 180 x 270 game pixels: 'asleep', 'whole', 'cracked' or 'open'. more.body(ctx, x, y, r) paints Void itself.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-shell-mask.js'), require('./shooter-shell-cast.js')); else root.ShooterShellLook = make(root.ShooterShellMask, root.ShooterShellCast);
})(typeof self !== 'undefined' ? self : this, function (M, Cast) {
    'use strict';
    const {sin, cos, abs, exp, floor, round, hypot, sqrt, min, max, atan2, PI} = Math, TAU = PI * 2, W = 180, H = 270, {clamp, lerp, smooth, hash, MOODS} = M;
    const noise = (x, y) => { const i = floor(x), j = floor(y), a = smooth(x - i), b = smooth(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

    /* kiln: the other mask, still to be chosen or not. */
    function create(canvas, {kiln = false} = {}) {
        const moods = kiln ? M.KILN : MOODS, plain = M.create(), mask = {...plain, paint: (to, s) => plain.paint(to, {...s, kiln})}, cast = Cast.create(canvas), front = M.board(W, H, canvas), skin = M.board(W, H, canvas), part = M.board(W, H, canvas);
        const BRASS = 'gold', kept = new Map(), once = (key, w, h, paint) => { let c = kept.get(key); if (!c) { const b = M.board(w, h, canvas); paint(b); c = b.show(); kept.set(key, c); } return c; };
        const RATE = 12, beat = t => floor(t * RATE) / RATE;
        const line = (b, x, y, u, v, r0, r1, ink, light) => { const l = hypot(u - x, v - y) || 1, n = Math.ceil(l * 2), nx = -(v - y) / l, ny = (u - x) / l; for (let k = 0; k <= n; k++) { const q = k / n, r = lerp(r0, r1, q); for (let j = -r; j <= r; j += .5) { const s = j / r || 0, lit = max(0, nx * s * -.5 + ny * s * -.6 + sqrt(max(0, 1 - s * s)) * .65); b.put(round(x + (u - x) * q + nx * j), round(y + (v - y) * q + ny * j), ink, light * (.14 + .8 * lit), .5); } } };
        /* A straight pipe with flanges; only ever level or upright. */
        const pipe = (b, x, y, u, v, r, light, ink = BRASS) => { const flat = y === v, l = abs(flat ? u - x : v - y), sign = Math.sign(flat ? u - x : v - y); for (let k = 0; k <= l; k++) { const ring = k % 17 < 2 || k > l - 2, R = r + (ring ? 1 : 0); for (let j = -R - 1; j <= R + 1; j++) { const X = flat ? x + k * sign : x + j, Y = flat ? y + j : y + k * sign; b.put(X, Y, abs(j) > R ? 'dark' : ink, abs(j) > R ? 0 : light * (.2 + .62 * max(0, 1 - abs(j + R * .35) / R / 1.3) + (ring ? .1 : 0)), .5); } } };
        const bolt = (b, x, y, light) => { b.put(x, y, BRASS, light * .98, 0); b.put(x + 1, y, BRASS, light * .75, 0); b.put(x, y + 1, BRASS, light * .6, 0); b.put(x + 1, y + 1, BRASS, light * .2, 0); };

        /* Lungs, but for a machine: pleated bellows between two brass plates. fill 0 to 2. */
        const bellows = (n, fill, light) => cast.cut(`bellows${n}${fill}${light}`, 34, 14 + n * 8, b => {
            const tall = 6 + fill, plate = (y, up) => { for (let x = 1; x < 33; x++) for (let j = 0; j < 5; j++) b.put(x, y + j, BRASS, light * (.9 - x * .016 - j * .1 - (j === 4 ? .15 : 0)), .4); for (const x of [4, 28]) bolt(b, x, y + 1, light); };
            for (let i = 0; i < n; i++) for (let j = 0; j < tall; j++) { const k = 1 - abs((j + .5) / tall * 2 - 1), e = round(6 - k * 4), upper = j < tall / 2; for (let x = e; x < 34 - e; x++) { const s = (x - 16.5) / 15; b.put(x, 6 + i * tall + j, j === 0 ? 'ink' : k > .8 ? 'bone' : 'verdi', light * (j === 0 ? .2 : (upper ? .72 : .4) - s * .24 + (k > .8 ? .02 : 0) - (abs((x + 1) % 9) < 1 ? .1 : 0)), .7); } }
            plate(1); plate(6 + n * tall);
        });
        /* The cable duct: vertebrae, bone on a cord, held in a square socket at either end. */
        function spine(b, x, y, n, light) {
            for (let i = -8; i < n * 9 + 8; i++) for (let j = -2; j < 3; j++) b.put(x + j, y + i, 'blue', light * (.55 - j * .12), .3);
            for (let i = 0; i < n; i++) for (let v = 0; v < 8; v++) for (let u = -9; u < 10; u++) { const side = abs(u) > 4, on = v < 7 && (side ? v > 1 + (abs(u) - 4) * .35 && v < 5 + (abs(u) - 4) * .25 : true) && !(v === 3 && abs(u) === 4), rim = !on && v < 8 && abs(u) < 6; if (on) b.put(x + u, y + i * 9 + v, 'bone', light * (.78 - u * .03 - v * .06 - (abs(u) < 2 && v > 1 && v < 5 ? .42 : 0)), .5); else if (rim) b.put(x + u, y + i * 9 + v, 'dark', 0, 0); }
            for (const Y of [y - 13, y + n * 9]) for (let v = 0; v < 13; v++) for (let u = -8; u < 9; u++) b.put(x + u, Y + v, v === 0 || v === 12 || abs(u) === 8 ? 'dark' : BRASS, v === 0 || v === 12 || abs(u) === 8 ? 0 : light * (.78 - u * .03 - v * .03), .5); for (const Y of [y - 8, y + n * 9 + 5]) for (const u of [-5, 4]) bolt(b, x + u, Y, light);
        }
        /* The pump: a heart cast in copper, with its pipes sawn off square, in a jar of its own. squeeze 0 or 1. */
        const pump = (squeeze, light) => cast.cut(`pump${squeeze}${light}`, 26, 46, b => {
            for (let y = 5; y < 41; y++) for (let x = 2; x < 24; x++) { const s = (x - 12.5) / 11; b.put(x, y, 'bottle', light * (y < 10 ? .16 : .34 + .1 * sin(y * .3) + (abs(s) > .8 ? .2 : 0)), .9); if (y === 10) b.put(x, y, 'bottle', light * .8, 0); }
            for (let y = 5; y < 18; y++) for (let i = 0; i < 4; i++) b.put(14 + i, y, BRASS, light * (y % 5 === 0 ? .95 : .7 - i * .13), 0); // it hangs on one pipe from the lid
            for (let y = 13; y < 38; y++) for (let x = 3; x < 23; x++) { const k = 1 / (1 - squeeze * .09), u = (x - 12.5) * k / 8.4, v = (y - 24.5) * k / 9.5, a = u * u + v * v * .9 - .72, w = a * a * a + u * u * v * v * v * 1.1; if (w < 0) { const z = clamp(-a * 1.5), band = abs(v + u * .3 - .02) < .13; b.put(x, y, band ? BRASS : 'wood', light * (band ? .8 - u * .25 : .3 + .4 * z - u * .22 - v * .16 + (abs(u + .4) < .14 && abs(v + .45) < .16 ? .35 : 0)), .5); } }
            for (let y = 11; y < 39; y++) { b.put(4, y, 'bottle', light * .95, 0); if (y < 28) b.put(6, y, 'bottle', light * .7, 0); } for (const Y of [0, 40]) for (let y = 0; y < 5; y++) for (let x = 0; x < 26; x++) b.put(x, Y + y + (Y ? 0 : 1), BRASS, light * (.88 - x * .02 - y * .1), .4);
        });
        /* A valve wheel, seen from the front, with five spokes. */
        function wheel(b, X, Y, r, turn, light) { for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = hypot(x, y), a = (atan2(y, x) - turn) / TAU * 5, spoke = abs(a - round(a)) * TAU / 5 * d < 1.3, rim = abs(d - r + 1.5) < 1.7, hub = d < 3.4; if (rim || hub || spoke && d < r) b.put(X + x, Y + y, 'verdi', light * (.62 - (x + y) / r * .22 + (hub ? .12 : 0)), .4); else if (d < r + 1 && d > r) b.put(X + x, Y + y, 'dark', 0, 0); } bolt(b, X, Y, light); }
        function gauge(b, X, Y, r, at, light) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = hypot(x, y); if (d > r + .3) continue; const a = atan2(y, x), tick = d > r - 4 && y < 3 && abs(sin(a * 6)) < .3; b.put(X + x, Y + y, d > r - 1.7 ? BRASS : tick ? 'ink' : 'bone', light * (d > r - 1.7 ? .7 - (x + y) * .04 : tick ? .3 : .92), .2); } for (let k = 0; k < r - 2; k++) b.put(round(X + cos(at) * k), round(Y + sin(at) * k), 'ink', .1, 0); }

        const T = {l: 46, r: 134, top: 70, low: 190, level: 80}, LEGS = [[42, 212, 27, 203, 23, 220, 17, 232], [54, 216, 48, 211, 46, 224, 42, 234], [138, 212, 154, 205, 157, 221, 163, 232], [124, 216, 131, 212, 132, 225, 135, 234]];
        const grime = (x, y, k = 1) => clamp((noise(x * .13, y * .1) - .56) * 5 * k);
        /* What is left of the glass: straight splinters along the edges. */
        const shardAt = (x, y) => { const e = min(x - T.l, T.r - 1 - x, y - T.top, (T.low - y) * 1.2), a = floor((abs(x - 90) > 34 ? y : x) / 11), f = (abs(x - 90) > 34 ? y : x) / 11 - a, long = 5 + 17 * hash(a + 9, abs(x - 90) > 34 ? x < 90 ? 1 : 2 : y < 130 ? 3 : 4); return e < long * (hash(a, 5) > .5 ? 1 - f : f); };

        /* The room and the tank in it. broken: the glass has given way and the light in it has gone out. */
        const hall = broken => once(`hall${broken}`, W, H, b => {
            const dim = broken ? .56 : 1, room = broken ? .72 : 1;
            for (let y = 0; y < 224; y++) for (let x = 0; x < W; x++) { // a wall of riveted plates, no two the same size, and one lamp somewhere up on the left
                const row = floor((y + 6) / 46), y0 = (y + 6) % 46, off = [0, 31, 12, 44, 20][row], wide = 58, X = x + off, x0 = X % wide, col = floor(X / wide), v = hash(col, row + 3), lamp = clamp(1.05 - hypot(x - 30, (y - 40) * .8) / 210), rivet = (x0 === 4 || x0 === wide - 5) && y0 % 13 === 6 || (y0 === 4 || y0 === 41) && x0 % 13 === 4;
                let tone = (.16 + .13 * v + .09 * noise(x * .07, y * .05)) * (.45 + .8 * lamp), ink = 'blue'; const run = clamp((noise(x * .3, row * 9) - .62) * 4) * (1 - y0 / 46); if (run > .25) { ink = 'verdi'; tone *= .95; } if (y0 < 1 || x0 < 1) { ink = 'dark'; tone = .1; } else if (y0 === 1 || x0 === 1) tone += .1 * lamp; if (rivet) tone += .2 * lamp; b.put(x, y, ink, room * tone, .9);
            }
            { const X = 168, Y = 122, R = 62; for (let y = Y - R - 7; y < Y + R + 7; y++) for (let x = X - R - 7; x < W; x++) { const d = hypot(x - X, y - Y), a = atan2(y - Y, x - X) / TAU * 26, tooth = abs(a - round(a)) < .27, on = d < R + (tooth ? 7 : 0) && (d > R - 11 || d < 14 || abs(sin(atan2(y - Y, x - X) * 2.5)) * d < 5); if (on && y < 224) b.put(x, y, 'ink', room * (.2 + (d > R - 2 || abs(d - R + 11) < 1 ? .14 : 0)), .9); } } // a gear in the dark behind it
            pipe(b, 0, 210, 40, 210, 4, .5 * room, 'verdi'); pipe(b, W - 1, 34, 128, 34, 3, .5 * room, 'verdi');
            for (let y = 224; y < H; y++) for (let x = 0; x < W; x++) { const k = (y - 224) / 46, z = 1 / (.25 + k), u = (x - 78) * z * .09, row = floor(z * 4), seam = abs(u + (row & 1) * .5 - round(u + (row & 1) * .5)) < .035 * z || abs(z * 4 - round(z * 4)) < .1; b.put(x, y, 'blue', room * (seam ? .06 : .2 - .1 * k + .1 * hash(floor(u + (row & 1) * .5 + .5), row) + .1 * clamp(1 - abs(x - 90) / 70) * (1 - k)), .9); if (y === 224) b.put(x, y, 'dark', 0, 0); }

            /* Feet of a beetle: thigh, shin, claw, each a hard shell. */
            for (const [x, y, u, v, p, q, m, n] of LEGS) { line(b, x, y, u, v, 5, 4, 'dark', 0); line(b, u, v, p, q, 4.5, 3.2, 'dark', 0); line(b, p, q, m, n, 3, 1.8, 'dark', 0); line(b, x, y, u, v, 4, 3, 'blue', 1.05 * dim); line(b, u, v, p, q, 3.4, 2, 'blue', 1.15 * dim); line(b, p, q, m, n, 1.8, .7, 'verdi', dim); for (let i = 1; i < 4; i++) { const k = i / 4; b.put(round(lerp(u, p, k) + (x < 90 ? -4 : 4)), round(lerp(v, q, k)), 'blue', .8 * dim, 0); } }
            /* The big parts: lid, collars, foot plate. A turned cylinder of brass; where it has been wet it is green. */
            const drum = (x0, x1, y0, y1, bolts, shade = 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (x === x0 || x === x1 || y === y0 || y === y1) { b.put(x, y, 'dark', 0, 0); continue; } const s = (x - (x0 + x1) / 2) / ((x1 - x0) / 2), lit = .2 + .66 * sqrt(max(0, 1 - ((s + .38) / 1.45) ** 2)) - (s > .5 ? (s - .5) * .5 : 0), edge = y === y0 + 1 ? .16 : y > y1 - 3 ? -.2 : 0, g = grime(x, y + x0, y > (y0 + y1) / 2 ? 1.5 : .8); b.put(x, y, g > .5 ? 'verdi' : BRASS, dim * shade * (lit + edge), .7); } for (let i = 0; i < bolts; i++) bolt(b, round(lerp(x0 + 5, x1 - 6, i / (bolts - 1))), floor((y0 + y1) / 2), dim); };
            for (let i = 0; i < 6; i++) { const x = 53 + i * 14; for (let y = 40; y < 47; y++) for (let j = 0; j < 5; j++) b.put(x + j, y, y === 40 || j === 4 ? 'dark' : BRASS, y === 40 ? 0 : dim * (.9 - j * .16 - (y - 41) * .04), 0); }
            pipe(b, 66, 45, 66, 35, 4, .95 * dim); pipe(b, 62, 34, 116, 34, 4, .95 * dim); pipe(b, 113, 34, 113, 26, 4, .95 * dim); drum(48, 132, 46, 54, 2); drum(40, 140, 54, 70, 2); drum(40, 140, 190, 206, 2, .62); drum(34, 146, 206, 217, 9, .58); // the foot lies in the shade of the tank: the ship's own shots pass over it, and over bright brass they flickered
            for (let x = 43; x < 138; x++) for (let y = 57; y < 68; y++) { const k = floor((x - 43) / 8), f = (x - 43) / 8 - k, up = (y - 57) / 11 > f, n = (k + (up ? 2 : 0) + (k >> 2)) % 4, lead = abs((y - 57) / 11 - f) < .08 || f < .12 || y === 57 || y === 67, s = (x - 90) / 50; b.put(x, y, lead ? 'ink' : ['sea', 'gold', 'blue', 'bone'][n], dim * (lead ? .14 : .7 - s * .26 - (s > .4 ? .1 : 0)), .5); } // a band of harlequin glass, cut like the paint on the mask
            for (let y = T.top + 1; y < T.low; y++) for (let x = T.l; x < T.r; x++) { // what one sees through the glass: the back of the tank, staves and all
                const s = (x + .5 - 90) / 44, stave = abs(sin(Math.asin(clamp(s, -1, 1)) * 7)) < .16; b.put(x, y, broken ? 'blue' : 'bottle', (broken ? .13 : .2) + .1 * (1 - s * s) - (stave ? .08 : 0) - (broken ? .06 * (y - 70) / 120 : 0), .9);
                if (broken) { if (y > 178) b.put(x, y, 'bottle', y === 179 ? .5 : .3 - .1 * s, .8); if (shardAt(x, y)) b.put(x, y, 'bottle', .36 + (x < 90 ? .12 : 0) + (shardAt(x - 1, y) && shardAt(x + 1, y) ? 0 : .3), .5); }
            }
            for (const x of [T.l - 1, T.r]) for (let y = 71; y < 190; y++) b.put(x, y, broken ? 'blue' : 'bottle', broken ? .5 : .8, 0);
            for (const x of [T.l - 5, T.r - 1]) for (const y of [96, 176]) for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) b.put(x + i, y + j, j === 0 || j === 6 ? 'dark' : BRASS, j === 0 || j === 6 ? 0 : dim * (.85 - i * .08 - j * .05), .3); // clamps
            pipe(b, 26, 84, 40, 84, 3, .85 * dim); pipe(b, 20, 95, 20, 122, 3, .8 * dim); wheel(b, 20, 84, 13, .3, dim); pipe(b, 32, 146, 45, 146, 3, .8 * dim); pipe(b, 140, 62, 160, 62, 3, .85 * dim); spine(b, 145, 112, 9, .95 * dim); pipe(b, 152, 166, 160, 166, 2, .8 * dim); gauge(b, 64, 198, 7, broken ? 2.6 : -1.1, dim);
            /* Whoever built it thought of a latch, on the inside. */
            const off = broken ? 7 : 0; for (let j = 0; j < 13; j++) for (let i = 0; i < 7; i++) b.put(126 + i, 153 + j, BRASS, dim * (.9 - i * .06 - j * .03 - (i > 1 && i < 5 && (j === 2 || j === 10) ? .5 : 0)), 0); for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) b.put(115 + i, round(158 + j - off * (13 - i) / 13), BRASS, dim * (.98 - j * .2), 0); for (let j = -1; j < 7; j++) for (let i = 0; i < 3; i++) b.put(113 + i, 156 + j - off, BRASS, dim * (.95 - j * .08), 0);
            if (broken) { // it runs out low on the left, over the collar and along the floor
                for (let y = 180; y < 236; y++) { const w = y < 206 ? 4 : 3, X = 49 - (y > 190 ? 2 : 0) - (y > 206 ? 11 : 0) - (y > 217 ? 0 : 0); for (let i = 0; i < w; i++) b.put(X + i + (y > 206 ? round(noise(y * .3, 1)) : 0), y, 'bottle', .85 - i * .14 - (y % 7 === 0 ? .2 : 0), .3); if (y === 190 || y === 206) for (let x = y === 206 ? 36 : 46; x < 52; x++) b.put(x, y, 'bottle', .8, 0); }
                for (let y = 234; y < 246; y++) for (let x = 0; x < 92; x++) { const k = hypot((x - 40) / (44 + 9 * noise(x * .2, 2)), (y - 239.5) / 5.6); if (k < 1) b.put(x, y, 'bottle', .34 + (k > .82 ? .2 : 0) + (abs(y - 238) < 1 && noise(x * .2, 8) > .5 ? .35 : 0), .6); }
            }
        });
        /* The parts that breathe and beat, before or behind the helpers. */
        function alive(ctx, t, light) { const air = k => round(1 + sin(t * 1.05 + k)); put(ctx, bellows(5, air(0), light), 3, 121); put(ctx, bellows(4, air(2.2), light), 145, 48); put(ctx, pump(t * 1.1 % 1 < .22 ? 1 : 0, light), 153, 146); }

        /* Pictures inside pictures. */
        const put = (ctx, c, x, y) => ctx.drawImage(c, round(x), round(y));
        /* String: it hangs a little, and has a dark edge so that it can be followed over anything. */
        function string(b, list, slack = 0, ink = 'rope') { for (const pass of [0, 1]) for (let i = 1; i < list.length; i++) { const [x, y] = list[i - 1], [u, v] = list[i], n = max(2, round(hypot(u - x, v - y) * 1.5)); for (let k = 0; k <= n; k++) { const q = k / n, X = round(lerp(x, u, q)), Y = round(lerp(y, v, q) + 4 * slack * q * (1 - q)); if (!pass) { for (let j = -1; j < 2; j++) for (let o = -1; o < 2; o++) b.put(X + o, Y + j, 'dark', 0, 0); } else b.put(X, Y, ink, (k >> 1) % 2 ? .92 : .62, 0); } } }
        /* A brass clip, pushed over an edge like a clothes peg. side: where its ring is, 1 right or -1 left. Nothing goes through anything. */
        function clip(b, x, y, side) { x = round(x); y = round(y); for (let j = -3; j < 4; j++) for (let i = -5; i < 6; i++) { const ring = i > 2, on = ring ? abs(j) < 3 && !(i === 3 && abs(j) < 1) && !(i === 4 && abs(j) < 1) && i < 5 : abs(j) < 3 && i > -5; b.put(x + i * side, y + j, on ? 'gold' : 'dark', on ? (j < 0 ? .95 : .62) - (i === 1 ? .3 : 0) : 0, 0); } }
        /* A strip of tape, torn at both ends and not quite flat. */
        function tape(b, x, y, u, v, wide = 9) {
            const l = hypot(u - x, v - y), c = (u - x) / l, s = (v - y) / l; for (let j = round(min(y, v)) - wide; j < max(y, v) + wide; j++) for (let i = round(min(x, u)) - wide; i < max(x, u) + wide; i++) {
                const p = (i - x) * c + (j - y) * s, q = (j - y) * c - (i - x) * s, tear = 1.6 * abs((q + 20) % 4 - 2); if (abs(q) > wide / 2 + 1 || p < tear - 1 || p > l - tear + 1) continue; if (abs(q) > wide / 2 || p < tear || p > l - tear) { b.put(i, j, 'dark', 0, 0); continue; }
                const fold = abs(p - l * .44 + q * .5) < .8 || abs(p - l * .6 - q * .3) < .6; b.put(i, j, 'rope', .74 - q * .035 + (fold ? -.24 : 0) + .1 * sin(p * .35) + (q < -wide / 2 + 1.2 ? .16 : 0), .5); }
        }

        /* The mask as pieces. which(x, y): the piece a pixel belongs to, -1 for one that is missing. moves[n]: {x, y, a}, turned round its own middle. */
        function pieces(to, which, moves, thick = 3) {
            const id = new Int8Array(W * H).fill(-1), box = moves.map(() => ({n: 0, x: 0, y: 0})); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (skin.px[i]) { const n = id[i] = which(x, y); if (n >= 0) { box[n].n++; box[n].x += x; box[n].y += y; } }
            const white = M.WORDS.bone[7], inner = M.WORDS.bone, spots = [];
            moves.forEach((m, n) => {
                const o = box[n]; if (!o.n || !m) return; const cx = o.x / o.n, cy = o.y / o.n, c = cos(m.a || 0), s = sin(m.a || 0); part.clear(); spots[n] = (x, y) => [cx + m.x + (x - cx) * c - (y - cy) * s, cy + m.y + (x - cx) * s + (y - cy) * c];
                const find = (x, y) => { const dx = x - cx - m.x, dy = y - cy - m.y, u = round(cx + dx * c + dy * s), v = round(cy + dy * c - dx * s); return u < 0 || v < 0 || u >= W || v >= H ? -1 : id[v * W + u] === n ? v * W + u : -1; };
                for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const at = find(x, y); if (at >= 0) { const broken = find(x - 1, y) < 0 && id[at - 1] !== -1 || find(x, y - 1) < 0 && id[at - W] !== -1; part.px[y * W + x] = broken && hash(x >> 1, y >> 1) > .22 ? white : skin.px[at]; continue; }
                    for (let k = 1; k <= thick; k++) { const under = find(x - k, y - round(k * .7)); if (under >= 0) { part.px[y * W + x] = inner[k === 1 ? 5 : k === 2 ? 3 : 2]; break; } } }
                part.edge(); if (m.dim) for (let i = 0; i < part.px.length; i++) if (part.px[i]) { const v = part.px[i]; part.px[i] = (255 << 24 | (v >> 16 & 255) * m.dim << 16 | (v >> 8 & 255) * m.dim << 8 | (v & 255) * m.dim) >>> 0; }
                for (let i = 0; i < part.px.length; i++) if (part.px[i]) to.px[i] = part.px[i];
            });
            return spots;
        }
        /* A crack that has not opened: dark, with a chipped edge below it. */
        function crack(b, x, y, a, l, seed, split = 1) { for (let i = 0; i < l; i++) { a += (hash(seed, i) - .5) * .9; x += cos(a); y += sin(a); if (b.px[round(y) * W + round(x)]) { b.put(round(x), round(y), 'dark', .02, 0); if (b.px[round(y + 1) * W + round(x + 1)]) b.put(round(x + 1), round(y + 1), 'bone', .95, 0); b.put(round(x), round(y), 'dark', .02, 0); } if (split && i === floor(l * .45)) crack(b, x, y, a + (hash(seed, 77) > .5 ? .9 : -.9), l * .45, seed + 13, split - 1); } }

        /* All pieces of a broken mask, each a picture of its own, cut once. */
        const sets = new Map();
        function broken(key, face, which, moves, thick) { let set = sets.get(key); if (!set) { skin.clear(); face(); const spots = []; set = moves.map((m, n) => { if (!m) return null; const b = M.board(W, H, canvas), only = moves.map((q, i) => i === n ? q : null); spots[n] = pieces(b, which, only, thick)[n]; return b.show(); }); set.spots = spots; sets.set(key, set); } return set; }
        const shadow = (ctx, x, y, w) => { ctx.fillStyle = '#020106'; for (let j = -1; j < 3; j++) { const h = round(w * sqrt(1 - (j - .5) ** 2 / 5)); ctx.fillRect(round(x - h / 2), y + j, h, 1); } };

        /* The liquid: one square of cloud that repeats, laid twice at two speeds. */
        const CLOUD = (() => { const n = 64, m = new Float32Array(n * n), at = (x, y, s) => { const i = floor(x), j = floor(y), a = smooth(x - i), b = smooth(y - j), h = (p, q) => hash(((p % s) + s) % s, ((q % s) + s) % s + s * 7); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) m[y * n + x] = at(x / 16, y / 16, 4) * .62 + at(x / 6.4, y / 6.4, 10) * .38; return m; })();
        const BUBBLES = Array.from({length: 22}, (_, i) => [hash(i, 1), hash(i, 2), hash(i, 3)]), GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        let wet = null, wetAt = -1;
        /* kept: a picture W x H of whoever hangs in it, painted before; null: nobody does any more. Left out, it is painted here. */
        function inside(t, kept) { // all that is behind the glass
            if (!wet) wet = M.board(T.r - T.l, T.low - T.top - 1, canvas); if (wetAt === t) return wet.canvas; wetAt = t; const X0 = T.l, Y0 = T.top + 1, b = wet, sway = sin(t * .5) * 1.5, breath = sin(t * 1.05); skin.clear();
            if (kept) { const dx = round(sway), dy = round(breath * 1.3); for (let y = 82; y < 178; y++) for (let x = 50; x < 130; x++) skin.px[(y + dy) * W + x + dx] = kept[y * W + x]; }
            else if (kept !== null) { mask.paint(skin, {x: round(90 + sway), y: round(129 + breath * 1.3), size: 33, mood: moods.asleep, t: t * .5, wild: 1.2, light: 1.02}); skin.edge(M.WORDS.bottle[0]); }
            if (kept !== null) for (const [x, u] of [[70, 77], [112, 105]]) for (let y = 71; y < 101; y++) { const k = (y - 71) / 30, X = round(lerp(x, u + sway, k)), link = y % 6 < 4; for (let i = -2; i < 3; i++) if (link ? abs(i) === 2 || y % 6 === 0 || y % 6 === 3 : i === 0) skin.put(X + i, y, BRASS, i < 0 ? .9 : .55, 0); } // chains
            for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
                const gx = x + X0, gy = y + Y0, i = gy * W + gx, here = skin.px[i], s = (gx + .5 - 90) / 44, k = y * b.w + x, l = here ? ((here & 255) * .3 + (here >> 8 & 255) * .55 + (here >> 16 & 255) * .15) / 255 : 0;
                if (gy < T.level) { if (here) b.px[k] = here; else b.put(x, y, 'bottle', .15 + .08 * (1 - s * s), .9); continue; } if (gy === T.level) { b.put(x, y, 'bottle', .86 - abs(s) * .2, 0); continue; } if (gy === T.level + 1) { b.put(x, y, 'bottle', .5, .4); continue; }
                const cloud = CLOUD[(floor(gy + t * 5) & 63) << 6 | floor(gx + t * 3) & 63] * .6 + CLOUD[(floor(gy * 1.7 - t * 4) & 63) << 6 | floor(gx * 1.7 + 20) & 63] * .4, deep = (gy - 80) / 110, murk = clamp((cloud - .5) * 1.7 + .08 + deep * .42), side = s * s * s * s;
                if (here && GRID[(gy & 3) << 2 | gx & 3] / 16 >= murk * .8 + side * .3) b.px[k] = here; else if (here) b.put(x, y, 'bottle', .12 + l * .8, .5);
                else b.put(x, y, 'bottle', .3 + .22 * (1 - s * s) + .26 * (murk - .3) - .12 * deep + side * .2, .9);
            }
            BUBBLES.forEach(([p, q, s], i) => { const up = (q + t * (.04 + s * .05)) % 1, x = round(6 + p * 76 + 2 * sin(t + i)), y = round(b.h - 2 - up * (b.h - 12)); b.put(x, y, 'bottle', .95, 0); if (s > .5) { b.put(x + 1, y, 'bottle', .7, 0); b.put(x, y + 1, 'bottle', .7, 0); b.put(x + 1, y + 1, 'bottle', .4, 0); } });
            for (let y = 2; y < b.h - 2; y++) { for (const x of [5, 6, 9]) b.put(x, y, 'bottle', (x === 9 ? .56 : .74) - (y < 10 ? .2 : 0), 0); if (y > 40 && !(y % 3)) b.put(b.w - 6, y, 'bottle', .8, 0); } // light runs straight down the glass
            return b.show();
        }
        const latchOver = () => once('latch', 20, 13, b => { for (let j = 0; j < 13; j++) for (let i = 0; i < 7; i++) b.put(13 + i, j, BRASS, .9 - i * .06 - j * .03 - (i > 1 && i < 5 && (j === 2 || j === 10) ? .5 : 0), 0); for (let i = 0; i < 13; i++) for (let j = 0; j < 4; j++) b.put(2 + i, 5 + j, BRASS, .98 - j * .2, 0); for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++) b.put(i, 3 + j, BRASS, .95 - j * .07, 0); b.edge(); });

        function asleep(ctx, t) {
            put(ctx, hall(false), 0, 0); put(ctx, inside(beat(t)), T.l, T.top + 1); put(ctx, latchOver(), 113, 153); alive(ctx, t, 1);
            shadow(ctx, 158, 256, 20); shadow(ctx, 20, 256, 18); shadow(ctx, 58, 266, 54);
            put(ctx, cast.umbrella(1), 0, 31 + sin(t)); put(ctx, cast.moth([0, 1, 2, 1][floor(t * 5) & 3]), 104, 78 + 2 * sin(t * 2)); put(ctx, cast.ladder(58, 10, 0), 132, 198); put(ctx, cast.door(floor(t * 1.5) & 1), 3, 213); put(ctx, cast.choir(3), 26, 240);
        }
        /* The face is painted RATE times a second; in between it only floats. */
        let faceAt = '', faceKept = M.board(W, H, canvas);
        function whole(ctx, t, m = {}) {
            put(ctx, hall(true), 0, 0); alive(ctx, t, .56); const now = beat(t), mood = m.mood || moods.charming, key = `${now}|${mood.mw}|${mood.open}|${mood.br}`;
            if (key !== faceAt) { faceAt = key; faceKept.clear(); mask.paint(faceKept, {x: 90, y: 121, size: 50, mood, t: now, wild: 1}); faceKept.edge(); faceKept.show(); } put(ctx, faceKept.canvas, 0, 2 * sin(t * .9)); if (m.alone) return;
            shadow(ctx, 160, 254, 18); shadow(ctx, 18, 251, 20); shadow(ctx, 64, 264, 54); put(ctx, cast.ladder(66, -8, floor(t * 3) % 6), -3, 182); put(ctx, cast.moth([0, 1, 2, 1][floor(t * 6) & 3]), 134, 38 + 3 * sin(t * 2.2)); put(ctx, cast.umbrella(1), -1, 32 + 2 * sin(t * 1.4)); put(ctx, cast.door(floor(t * 2) & 1), 143, 211); put(ctx, cast.choir(floor(t * 3) % 3), 32, 238);
        }

        /* The break: lightning, not a line. From the upper left to the lower right, and never through the middle. */
        const BREAK = [[40, 58], [54, 66], [72, 58], [82, 86], [89, 72], [98, 104], [106, 88], [117, 118], [128, 98], [140, 119], [151, 99], [163, 120], [173, 106], [184, 124], [200, 116]];
        const seam = y => { let i = 1; while (i < BREAK.length - 1 && BREAK[i][0] < y) i++; const [a, x] = BREAK[i - 1], [b, u] = BREAK[i]; return lerp(x, u, clamp((y - a) / (b - a))) + 1.5 * (hash(floor(y / 2), 9) - .5); };
        function cracked(ctx, t) {
            put(ctx, hall(true), 0, 0); alive(ctx, t, .56); const pull = round(sin(t * 2.1) * .7);
            put(ctx, once('hollow', W, H, b => { for (let j = 50; j < 190; j++) for (let i = 36; i < 146; i++) { const v = (j - 120) / 62, r = abs(i - 90) / 46; if (abs(v) < 1 && r < M.wide(v)) b.put(i, j, 'ink', .1 + .16 * noise(i * .12, j * .12), 1); } }), 0, 0);
            const X = 71 + 2.5 * sin(t * .8), Y = 114 + 1.5 * sin(t * .57); put(ctx, eye(beat(t)), X - 14, Y - 14); // too large for the hole it looks through
            const chips = (x, y) => hypot(x - 116, (y - 72) * 1.2) + 5 * (hash(floor(x / 4), floor(y / 4)) - .5) < 8, set = broken('cracked', () => { mask.paint(skin, {x: 90, y: 121, size: 49, mood: M.mix(moods.charming, moods.pleading, .12), t: 2.6, wild: .6, through: true}); crack(skin, 92, 74, .3, 26, 5); crack(skin, 118, 118, -.5, 24, 21); crack(skin, 104, 152, 2.6, 26, 8); crack(skin, 66, 72, 2.4, 22, 31); }, (x, y) => chips(x, y) ? -1 : x < seam(y) ? 0 : 1, [{x: -6, y: 6, a: -.05}, {x: 9, y: -6, a: .07}], 3);
            put(ctx, set[0], -pull, 0); put(ctx, set[1], pull, 0);
            put(ctx, once('mended', W, H, b => { // separate stitches, knotted on either side, and tape where there was no more string
                const at = set.spots; for (const y of [78, 126]) { const p = at[0](seam(y) - 2, y), q = at[1](seam(y) + 2, y - 3); string(b, [[p[0] + 4, p[1]], [q[0] - 4, q[1]]], .5); clip(b, ...p, 1); clip(b, ...q, -1); }
                const rim = at[0](46, 146); string(b, [[rim[0] - 4, rim[1]], [32, 192], [22, 232]], .8); clip(b, ...rim, -1); tape(b, 51, 80, 97, 62, 10); tape(b, 88, 180, 136, 160, 10);
            }), 0, 0);
            shadow(ctx, 158, 238, 20); shadow(ctx, 18, 252, 18); shadow(ctx, 144, 265, 54); put(ctx, cast.ladder(66, 14, 2), 124, 170); put(ctx, cast.door(1), 1, 209); put(ctx, cast.moth([0, 1][floor(t * 7) & 1]), 133, 46 + 2 * sin(t * 3)); put(ctx, cast.hanging(), 82, 199); put(ctx, cast.palm(), 60, 174); put(ctx, cast.choir(floor(t * 3) % 3), 112, 239);
            put(ctx, cast.cut('chip', 13, 11, q => { for (let y = 1; y < 10; y++) for (let x = 1; x < 12; x++) if (abs(x - 6) * .9 + abs(y - 5 - (x > 6 ? 1 : 0)) < 5) q.put(x, y, y > 7 ? 'bone' : x > 7 ? 'gold' : 'sea', y > 7 ? .3 : .8 - x * .02, .2); }), 149, 77 + 2 * sin(t * 3));
        }
        /* Void's eye behind the mask. */
        let looking = null, lookedAt = -1;
        function eye(t) { if (!looking) looking = M.board(29, 29, canvas); if (lookedAt === t) return looking.canvas; lookedAt = t; for (let y = 0; y < 29; y++) for (let x = 0; x < 29; x++) { const dx = x - 14, dy = y - 14, r = hypot(dx, dy) / 10; if (r > 1.4) continue; const a = atan2(dy, dx) / TAU * 8, k = abs(a - round(a)) * 2, q = r * 3 + k * .9 - t * .35, n = ((floor(q) % 4) + 4) % 4; looking.put(x, y, r > 1 ? 'blue' : r < .22 ? 'dark' : r < .34 ? 'bone' : ['sea', 'gold', 'blue', 'coral'][n], r > 1 ? .75 : r < .22 ? 0 : r < .34 ? .95 : .7 + .1 * (q - floor(q)), .4); } return looking.show(); }

        const SEEDS = [[58, 66], [88, 58], [118, 70], [44, 104], [70, 100], [108, 104], [136, 110], [58, 128], [124, 130], [96, 152], [46, 162], [136, 172], [84, 186]];
        const near = (x, y) => { let best = 0, far = 1e9; x += 7 * (noise(x * .16, y * .16) - .5) + 3 * (hash(floor(x / 3), floor(y / 3)) - .5); y += 7 * (noise(x * .16 + 40, y * .16) - .5); for (let i = 0; i < SEEDS.length; i++) { const [u, v] = SEEDS[i], e = i === 9 ? hypot((x - u) / 1.45, (y - v) / 1.15) : hypot(x - u, y - v); if (e < far) { far = e; best = i; } } return best; };
        function open(ctx, t, more = {}) {
            put(ctx, hall(true), 0, 0); alive(ctx, t, .56); const d = round(sin(t * .7) * 1.5);
            const face = () => mask.paint(skin, {x: 90, y: 121, size: 50, mood: moods.charming, t: 2, wild: .6});
            const back = broken('back', face, near, [{x: -42, y: -14, a: -.7, dim: .62}, null, {x: 48, y: 10, a: .8, dim: .62}, null, null, null, null, null, null, null, null, null, null], 3), fore = broken('fore', face, near, [null, null, null, {x: -28, y: 26, a: -.5}, null, null, null, {x: -34, y: 88, a: -1.1}, null, {x: 38, y: 38, a: kiln ? .1 : .82}, null, null, null], 4);
            back.forEach((c, i) => c && put(ctx, c, 0, i ? -d : d)); if (more.body) more.body(ctx, 82, 112, 43); fore.forEach((c, i) => c && i !== 9 && put(ctx, c, 0, i === 3 ? -d : 0));
            put(ctx, once('loose', W, H, b => { string(b, [[139, 71], [137, 110], [134, 166]], 0); string(b, [[26, 226], [34, 240], [50, 246], [62, 240]], 1.5); clip(b, 139, 70, -1); }), 0, 0); put(ctx, fore[9], d, 0);
            shadow(ctx, 14, 258, 18); shadow(ctx, 70, 267, 54); shadow(ctx, 159, 262, 16); put(ctx, cast.door(0, true), -3, 216); put(ctx, cast.moth(0, true), 6, 34); put(ctx, cast.umbrella(1, true), 139, 216); put(ctx, cast.choir(3), 38, 241);
        }
        const SCENES = {asleep, whole, cracked, open};
        return {scene: (ctx, name, t, more) => SCENES[name](ctx, t, more), whole, cast, mask, moods, parts: {hall, inside, latchOver, alive, shadow, string, clip, tape, crack, eye, seam, near, once, T}}; // parts: what shooter-x2-shell-look.js moves about in the fight
    }
    return {create, MOODS};
});

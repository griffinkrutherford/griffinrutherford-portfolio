/*
 * The Shell, Void's first form, in its four states: asleep in a tank that is half grown and half built, the mask whole, the mask cracked
 * and held together by those who look after it, and open. Pictures only: nothing here moves a bullet or knows a rule.
 * scene(ctx, name, t, more) paints 180 x 270 game pixels: 'asleep', 'whole', 'cracked' or 'open'. more.body(ctx, x, y, r) paints Void itself.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-shell-mask.js'), require('./shooter-shell-cast.js')); else root.ShooterShellLook = make(root.ShooterShellMask, root.ShooterShellCast);
})(typeof self !== 'undefined' ? self : this, function (M, Cast) {
    'use strict';
    const {sin, cos, abs, exp, floor, round, hypot, sqrt, min, max, atan2, PI} = Math, TAU = PI * 2, W = 180, H = 270, {clamp, lerp, smooth, hash, MOODS} = M;
    const noise = (x, y) => { const i = floor(x), j = floor(y), a = smooth(x - i), b = smooth(y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

    function create(canvas) {
        const mask = M.create(), cast = Cast.create(canvas), front = M.board(W, H, canvas), skin = M.board(W, H, canvas), part = M.board(W, H, canvas), halls = {};
        const curve = (p, n = 40) => Array.from({length: n + 1}, (_, i) => { const k = i / n, q = 1 - k; return [q * q * q * p[0] + 3 * q * q * k * p[2] + 3 * q * k * k * p[4] + k * k * k * p[6], q * q * q * p[1] + 3 * q * q * k * p[3] + 3 * q * k * k * p[5] + k * k * k * p[7]]; });

        /* A tube, grown: rings like a windpipe, a wet line of light along its upper left side. */
        function tube(b, p, r0, r1, ink, light, t = 0) {
            const pts = curve(p, 160); let far = 0;
            for (let i = 1; i < pts.length; i++) {
                const [x, y] = pts[i], [u, v] = pts[i - 1], l = hypot(x - u, y - v) || 1, nx = -(y - v) / l, ny = (x - u) / l; far += l; const k = i / pts.length, ring = abs(sin(far * .42)), swell = .5 + .5 * sin(far * .07 - t * 2.2), r = lerp(r0, r1, k) * (.88 + .16 * ring + .1 * swell);
                for (let q = -r; q <= r; q += .5) { const s = q / r, z = sqrt(max(0, 1 - s * s)), lit = max(0, (nx * s) * -.5 + (ny * s) * -.6 + z * .62); b.put(round(x + nx * q), round(y + ny * q), abs(s) > .93 ? 'dark' : ink, abs(s) > .93 ? .02 : light * (.12 + .74 * lit + .14 * ring - (ring < .3 ? .16 : 0) + .14 * swell * z)); }
            }
        }
        /* A valve with two lids. shut: 0 open, 1 closed. Behind the lids there is only light. */
        function valve(b, X, Y, r, shut, light) {
            for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) {
                const d = hypot(x, y); if (d > r + 1.6) continue; if (d > r + .8) { b.put(X + x, Y + y, 'dark', 0); continue; }
                const dir = (-x * .6 - y * .7) / r; if (d > r - 1.8) { b.put(X + x, Y + y, 'gold', light * (.56 + .36 * dir - ((atan2(y, x) + 9) * 4 % 2 < .5 ? .15 : 0))); continue; }
                const open = (1 - shut) * (r - 2) * sqrt(max(0, 1 - (x / (r - 1.5)) ** 2)) * .8; if (abs(y) <= open - .5) b.put(X + x, Y + y, 'glow', light * (.85 - d / r * .4)); else b.put(X + x, Y + y, abs(y) < open + .8 ? 'ink' : 'plum', light * (.6 + .3 * dir + (y < 0 ? .08 : -.08)));
            }
        }

        const POD = {x: 90, top: 28, low: 216}, GLASS = {x: 90, y: 122, w: 48, h: 77};
        const girth = y => { const k = clamp((y - POD.top) / (POD.low - POD.top)); return (21 + 50 * sin(clamp(k * 1.03) ** .82 * PI) ** .62 + 6 * k) * (k > .9 ? sqrt(max(.02, 1 - ((k - .9) / .1) ** 2)) : 1); };
        const pane = (x, y) => { const v = (y - GLASS.y) / GLASS.h, w = GLASS.w * (1 - abs(v) ** (v < 0 ? 1.9 : 2.5)) * (1 + .1 * v); return w <= 0 ? 9 : abs(x - GLASS.x) / w; }; // under 1 is glass
        /* How far inside the frame, in pixels. */
        const inset = (x, y) => { let d = 99; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; for (let r = 1; r < 16; r += 1.5) if (r < d && pane(x + cos(a) * r, y + sin(a) * r) >= 1) d = r; } return d; };

        /* The room: a vault of ribs that goes a long way back, roots, and the tank in it. broken: the glass has given way. */
        function hall(broken) {
            const key = broken ? 'broken' : 'whole'; if (halls[key]) return halls[key];
            const b = M.board(W, H, canvas), dim = broken ? .5 : 1, room = broken ? .62 : 1, depth = new Uint8Array(W * H);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // the vault: arch behind arch, each smaller and darker
                const dx = (x - 90) / 1.02, dy = y - 150, r = hypot(dx, dy * (dy < 0 ? .72 : .42)) + 5 * noise(x * .05, y * .05), k = r / 19, f = k - floor(k), n = floor(k), near = clamp((n - 1) / 5), warp = noise(x * .09 + n * 7, y * .07);
                const rib = f > .56, z = rib ? sin((f - .56) / .44 * PI) : 0, lit = rib ? .14 + .28 * z * (x < 90 ? .75 : 1.05) + .1 * warp : .04 + .12 * f; b.put(x, y, rib ? 'flesh' : 'ink', room * lit * (.35 + .75 * near), 1);
            }
            for (let y = 222; y < H; y++) for (let x = 0; x < W; x++) { const k = (y - 222) / 48, wet = noise(x * .06, y * .22) ; if (y > 224 + 5 * noise(x * .06, 3)) b.put(x, y, 'ink', room * (.1 + .16 * wet * (1 - k) + (abs(x - 90) < 50 * (1 - k) + 8 ? .13 * (1 - k) : 0)), 1); }
            const T = (p, a, c, ink, l) => tube(b, p, a, c, ink, l * dim);
            T([-6, 60, 26, 58, 8, 118, 34, 138], 7, 5, 'flesh', .62); T([188, 44, 150, 52, 178, 108, 146, 132], 8, 5, 'flesh', .58); T([-8, 214, 22, 238, 18, 178, 42, 176], 6, 5, 'sea', .5); T([190, 226, 160, 232, 170, 180, 140, 184], 7, 5, 'sea', .5);
            T([52, 0, 50, 26, 84, 20, 82, 46], 8, 9, 'flesh', .74); T([136, 0, 130, 24, 98, 18, 98, 46], 6, 8, 'flesh', .7); T([94, -6, 90, 10, 90, 22, 90, 40], 9, 11, 'sea', .62);
            for (const [x, to, r] of [[60, 22, 5], [78, 62, 4], [102, 120, 4], [122, 160, 5]]) T([x, 200, x + (to - x) * .2, 226, to, 214, to + (to - x) * .3, 238], r + 2, 1.5, 'flesh', .66);

            for (let y = POD.top; y <= POD.low; y++) { const R = girth(y); for (let x = floor(90 - R - 1); x <= 90 + R + 1; x++) {
                const s = (x + .5 - 90) / R; if (abs(s) > 1) { b.put(x, y, 'dark', 0, 0); continue; }
                const g = pane(x, y), z = sqrt(1 - s * s), f = (y + 15 * s * s) / 15.5, rib = .5 + .5 * cos((f - floor(f)) * TAU), crest = smooth((rib - .55) / .3), vein = abs(noise(x * .11, y * .06 + 9) - .5) < .035 && crest < .3, slope = sin((f - floor(f)) * TAU) * .24;
                const lit = max(0, s * -.42 - slope * .5 + z * .74), low = clamp((y - 165) / 60), back = max(0, s - .55) * .35; let tone = .06 + .74 * lit + back - .16 * low, ink = crest > .5 ? 'bone' : vein ? 'sea' : 'flesh'; if (crest > .5) tone += .04; else tone -= .1 * (1 - crest);
                if (g < 1.16) { const e = (g - 1) / .16; ink = g < 1 ? 'dark' : 'gold'; tone = g < 1 ? .1 : .2 + .5 * (x < 90 ? 1 - e : e) + .22 * (y < 122 ? 1 : 0) - (floor(y / 9 + (x < 90 ? 0 : .5)) !== floor((y + 1) / 9 + (x < 90 ? 0 : .5)) ? .3 : 0); } else if (g < 1.26) tone *= .55;
                if (g < 1) { const v = (y - GLASS.y) / GLASS.h, sx = (x - 90) / 60, ribs = abs(sin((y + 24 * sx * sx) * .2)); ink = 'flesh'; tone = .07 + .2 * ribs * (.4 + abs(sx)) - .1 * v; } // the back wall
                b.put(x, y, ink, tone * dim, .9);
                if (g < 1) depth[y * W + x] = min(40, round(inset(x, y) * 2));
            } }
            /* Whoever built it thought of a latch, on the inside. */
            const latch = (light, off = 0) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) if (i < 6 || j % 8) b.put(121 + i, 143 + j, i === 0 || j === 0 ? 'gold' : 'gold', light * (.86 - i * .06 - j * .04 - (i > 1 && i < 5 && j > 2 && j < 6 ? .4 : 0)), 0); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) b.put(115 + i, round(146 + j - off * (12 - i) * .5), 'gold', light * (.95 - j * .24), 0); for (let j = -2; j < 5; j++) for (let i = 0; i < 3; i++) b.put(113 + i, round(146 + j - off * 6), 'gold', light * (.9 - (j + 2) * .07), 0); };
            for (const [x, y, r, s] of [[33, 139, 8, 0], [147, 133, 8, .55], [41, 178, 7, 1], [140, 185, 7, .15], [90, 40, 8, .3]]) valve(b, x, y, r, s, dim);
            if (broken) { for (let y = 40; y < 205; y++) for (let x = 38; x < 142; x++) { const d = depth[y * W + x]; if (d && d < 22) { const a = atan2(y - 122, (x - 90) * 1.5) / TAU * 22, tooth = abs(a - round(a)) * 2, long = 5 + 15 * hash(round(a) + 40, 5); if (d < long * (1 - tooth * .9)) b.put(x, y, tooth < .12 ? 'glow' : 'sea', .3 + (x < 90 ? .1 : 0) - tooth * .12, .5); } } latch(.62, 1); }
            return halls[key] = {board: b, depth, canvas: b.show(), latch};
        }

        /* Pictures inside pictures. */
        const put = (ctx, c, x, y) => ctx.drawImage(c, round(x), round(y));
        const flipped = new Map(); const flip = (c, across = false) => { const key = c; let f = flipped.get(key); if (!f) { f = canvas(c.width, c.height); const from = c.getContext('2d').getImageData(0, 0, c.width, c.height), x = f.getContext('2d'), to = x.createImageData(c.width, c.height), a = new Uint32Array(from.data.buffer), o = new Uint32Array(to.data.buffer); for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) o[j * c.width + i] = a[(across ? j : c.height - 1 - j) * c.width + (across ? c.width - 1 - i : i)]; x.putImageData(to, 0, 0); flipped.set(key, f); } return f; };
        /* String: it hangs a little, and has a dark edge so that it can be followed over anything. */
        function string(b, list, slack = 0, ink = 'rope') { for (const pass of [0, 1]) for (let i = 1; i < list.length; i++) { const [x, y] = list[i - 1], [u, v] = list[i], n = max(2, round(hypot(u - x, v - y) * 1.5)); for (let k = 0; k <= n; k++) { const q = k / n, X = round(lerp(x, u, q)), Y = round(lerp(y, v, q) + 4 * slack * q * (1 - q)); if (!pass) { for (let j = -1; j < 2; j++) for (let o = -1; o < 2; o++) b.put(X + o, Y + j, 'dark', 0, 0); } else b.put(X, Y, ink, (k >> 1) % 2 ? .92 : .62, 0); } } }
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

        /* Void's eye behind the mask. It is too large for every hole. */
        const iris = (t, X, Y, R) => (u, v) => { const dx = u - X, dy = (v - Y) * 1.3, r = hypot(dx, dy) / R; if (r > 1.5) return null; if (r > 1) return ['glow', .5 - (r - 1) * .75]; if (r < .3) return r > .2 ? ['glow', .95] : ['dark', 0]; const a = atan2(dy, dx) / TAU * 8, k = abs(a - round(a)) * 2, q = r * 3.4 + k * .9 - t * .35, n = ((floor(q) % 4) + 4) % 4; return r > .92 ? ['dark', .1] : [['sea', 'gold', 'plum', 'coral'][n], .66 + .12 * (q - floor(q))]; };

        const MOTES = Array.from({length: 26}, (_, i) => [hash(i, 1), hash(i, 2), hash(i, 3)]);

        const shadow = (ctx, x, y, w) => { ctx.fillStyle = '#020106'; for (let j = -1; j < 3; j++) { const h = round(w * sqrt(1 - (j - .5) ** 2 / 5)); ctx.fillRect(round(x - h / 2), y + j, h, 1); } };
        function asleep(ctx, t) {
            const room = hall(false), b = front; b.px.set(room.board.px); skin.clear(); const sway = sin(t * .5) * 1.5, breath = sin(t * 1.05);
            mask.paint(skin, {x: round(90 + sway), y: round(118 + breath * 1.4), size: 36, mood: MOODS.asleep, t: t * .5, wild: 1.2, light: .98});
            /* What holds it: three cords, grown into its crown. */
            for (const [x, y, q, r] of [[70, 50, -11, 1.8], [90, 46, 1, 2.4], [111, 51, 12, 1.8]]) tube(b, [x, y, x + 3, y + 8, 90 + sway + q - 3, 62, 90 + sway + q, 82], r + 1, r, 'flesh', 1.05, t);
            for (let y = 45; y < 200; y++) for (let x = 40; x < 141; x++) {
                const i = y * W + x, d = room.depth[i]; if (!d) continue; const here = skin.px[i] || (b.px[i] !== room.board.px[i] ? b.px[i] : 0), v = here || b.px[i], l = ((v & 255) * .3 + (v >> 8 & 255) * .55 + (v >> 16 & 255) * .15) / 255;
                const cloud = noise(x * .045 + t * .07, y * .075 - t * .05) * .65 + noise(x * .13 - t * .1, y * .19 + t * .04) * .35, level = clamp((y - 60) / 150), murk = clamp((cloud - .5) * 2.1 + .16 + level * .5, 0, 1);
                const shaft = max(0, 1 - abs(x - 74 - (y - 45) * .16) / 14) * (1 - level) * .16, grain = ((x * 7 + y * 13) % 16) / 16 * .001;
                if (here) { b.px[i] = here; if (hash(x + y * W, 0) * .0 + [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) << 2 | x & 3] / 16 < murk * .82 + grain) b.put(x, y, 'sea', .1 + l * .78 + cloud * .08, .5); } else b.put(x, y, 'sea', .12 + l * .5 + .27 * murk + shaft + (1 - clamp(hypot(x - 90, (y - 118) * .75) / 62)) * .24, .9);
            }
            for (let i = 0; i < 26; i++) { const [p, q, s] = MOTES[i], k = (q + t * (.03 + s * .04)) % 1, x = round(52 + p * 76 + 2 * sin(t + i)), y = round(192 - k * 140); if (y > 44 && room.depth[y * W + x] > 8) { b.put(x, y, 'sea', .9, 0); if (s > .55) { b.put(x + 1, y, 'sea', .6, 0); b.put(x, y + 1, 'sea', .6, 0); b.put(x + 1, y + 1, 'sea', .42, 0); } } }
            /* The rim of kaleidoscope glass: cut petals, two rows, mirrored from side to side. */
            for (let y = 45; y < 200; y++) for (let x = 40; x < 141; x++) { const d = room.depth[y * W + x] / 2; if (!d || d > 11) continue; const a = atan2(y - 122, abs(x - 89.5) * 1.55) / PI * 13 + 40, k = abs(a - round(a)) * 2, row = d < 9.5 - 6 * k * k, col = ((round(a) % 4) + 4) % 4; if (!row) { if (d < 11 - 6 * k * k) b.put(x, y, 'ink', .1, 0); continue; } const lead = k > .9 || abs(d - 4.4 + 2 * k) < .5; b.put(x, y, lead ? 'ink' : ['sea', 'plum', 'gold', 'glow'][(col + (d < 4.4 - 2 * k ? 1 : 0)) % 4], lead ? .14 : .42 + .22 * (1 - k) + (x < 90 && y < 122 ? .16 : 0) + .06 * sin(t * .4 + round(a)), .6); }
            room.latchOn ||= (() => { const was = room.board.px.slice(); room.latch(1); const now = room.board.px.slice(); room.board.px.set(was); return now.map((v, i) => v === was[i] ? 0 : v); })(); for (let i = 0; i < b.px.length; i++) if (room.latchOn[i]) b.px[i] = room.latchOn[i];
            /* Light lies on the glass itself. */
            for (let y = 60; y < 150; y++) for (const [o, w] of [[0, 4], [7, 1]]) { const x = round(61 + o - 9 * sin((y - 50) / 110 * PI) + 9); for (let i = 0; i < w; i++) if (room.depth[y * W + x + i] > 18 && ((x + i & 1) | (y & 1)) === 0) b.put(x + i, y, 'sea', .97, 0); }
            const lids = [.5 + .5 * sin(t * .9), .5 + .5 * sin(t * .7 + 2), .5 + .5 * sin(t * .8 + 4), .5 + .5 * sin(t * .6 + 1), .5 + .5 * sin(t * .75 + 3)]; [[33, 139, 8], [147, 133, 8], [41, 178, 7], [140, 185, 7], [90, 40, 8]].forEach(([x, y, r], i) => valve(b, x, y, r, smooth(lids[i] * 1.3), 1));
            put(ctx, b.show(), 0, 0);
            const flap = [0, 1, 2, 1][floor(t * 5) & 3]; shadow(ctx, 153, 229, 20); shadow(ctx, 24, 230, 18); shadow(ctx, 139, 263, 28); put(ctx, cast.ladder(76, 14, 0), 126, 151); put(ctx, cast.moth(flap), 108, 68 + 2 * sin(t * 2)); put(ctx, cast.door(floor(t * 1.5) & 1), 7, 187); put(ctx, cast.umbrella(1), 1, 74 + sin(t)); put(ctx, cast.choir(3), 112, 234);
        }

        /* Behind the egg in all later pictures: the room, further off, and what has run out of the tank. */
        function after(ctx, t) { put(ctx, hall(true).canvas, 0, 0); }
        function whole(ctx, t, m = {}) {
            after(ctx, t); skin.clear(); const y = 119 + 2 * sin(t * .9);
            for (let j = 45; j < 200; j++) for (let i = 20; i < 160; i++) { const r = hypot((i - 90) / 62, (j - y) / 78); if (r < 1) skin.put(i, j, 'glow', max(0, (1 - r) * .7 - .04), 1.1); }
            for (let i = 0; i < skin.px.length; i++) if (skin.px[i] === M.WORDS.glow[0]) skin.px[i] = 0; put(ctx, skin.show(), 0, 0); skin.clear();
            mask.paint(skin, {x: 90, y: round(y), size: 50, mood: m.mood || MOODS.charming, t, wild: m.wild ?? 1}); skin.edge(); put(ctx, skin.show(), 0, 0); if (m.alone) return;
            shadow(ctx, 160, 228, 18); shadow(ctx, 22, 228, 20); shadow(ctx, 63, 264, 28); put(ctx, cast.ladder(66, -8, floor(t * 3) % 6), 1, 159); put(ctx, cast.moth([0, 1, 2, 1][floor(t * 6) & 3]), 134, 40 + 3 * sin(t * 2.2)); put(ctx, cast.umbrella(1), -1, 52 + 2 * sin(t * 1.4)); put(ctx, cast.door(floor(t * 2) & 1), 143, 185); put(ctx, cast.choir(floor(t * 3) % 3), 36, 235);
        }

        const seam = y => 91 + 5 * sin(y * .071 + 1) + 7 * (hash(floor(y / 7), 4) - .5) * (1 - abs((y % 7) - 3.5) / 5) + 3 * (hash(floor(y / 3), 9) - .5);
        function cracked(ctx, t) {
            after(ctx, t); skin.clear(); const b = front.clear(), Y = 119, pull = sin(t * 2.1) * .7;
            for (let j = 48; j < 192; j++) for (let i = 36; i < 146; i++) { const v = (j - Y) / 63, r = abs(i - 90) / 47; if (abs(v) < 1 && r < M.wide(v)) { const near = 1 - clamp(hypot((i - 92) / 22, (j - 112) / 56)); b.put(i, j, near > .02 ? 'glow' : 'ink', near > .02 ? near * (.34 + .34 * abs(sin(atan2(j - 112, (i - 92) * 1.6) * 9 + 3 * noise(i * .08, j * .08 + t * .4))) + .12 * sin(hypot(i - 92, j - 112) * .5 - t * 1.5)) : .06, 1); } } // the inside
            mask.paint(skin, {x: 90, y: Y, size: 49, mood: M.mix(MOODS.charming, MOODS.pleading, .18), t, wild: .6, gaze: iris(t, -.29 + .03 * sin(t * .8), -.08, .17)});
            crack(skin, 97, 92, -.5, 34, 5); crack(skin, 88, 128, 2.7, 30, 21); crack(skin, 96, 150, .5, 32, 8); crack(skin, 86, 70, 3.5, 24, 31); crack(skin, 95, 178, -.35, 20, 17);
            const bits = (x, y) => hypot(x - 104, (y - 66) * 1.2) + 5 * (hash(floor(x / 4), floor(y / 4)) - .5) < 8 || hypot((x - 128) * 1.1, y - 150) + 4 * (hash(floor(x / 3), floor(y / 3)) - .5) < 7;
            const at = pieces(b, (x, y) => bits(x, y) ? -1 : x < seam(y) ? 0 : 1, [{x: -9 + pull * .5, y: 5, a: -.075}, {x: 10 - pull * .5, y: -4, a: .085}]);
            /* Laced like a boot, and taped where the lace has run out. */
            const holes = [82, 97, 112, 127].map(y => [at[0](seam(y) - 8, y), at[1](seam(y) + 8, y)]), lace = []; holes.forEach(([l, r], i) => { lace.push(l, r); }); string(b, [...lace], .4); for (const pair of holes) for (const [x, y] of pair) { for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (abs(i) + abs(j) < 4) b.put(round(x) + i, round(y) + j, 'gold', i + j < 0 ? .9 : .5, 0); b.put(round(x), round(y), 'dark', 0, 0); }
            const knob = [21, 190]; string(b, [holes[3][0], [40, 176], knob], .5); tape(b, 65, 71, 113, 60, 10); tape(b, 72, 178, 112, 169, 10); tape(b, 60, 166, 38, 150, 8);
            put(ctx, b.show(), 0, 0);
            shadow(ctx, 154, 226, 20); shadow(ctx, 18, 213, 18); shadow(ctx, 150, 264, 28); put(ctx, cast.ladder(68, 20, 2), 119, 155); put(ctx, cast.door(1), 1, 170); put(ctx, cast.moth([0, 1][floor(t * 7) & 1]), 130, 46 + 2 * sin(t * 3)); put(ctx, cast.choir(floor(t * 3) % 3), 123, 235); put(ctx, flip(cast.umbrella(1)), 72, 180 + sin(t * 2)); 
            { const c = cast.cut('chip', 13, 11, q => { for (let y = 1; y < 10; y++) for (let x = 1; x < 12; x++) if (abs(x - 6) * .9 + abs(y - 5 - (x > 6 ? 1 : 0)) < 5) q.put(x, y, y > 7 ? 'bone' : x > 7 ? 'gold' : 'sea', y > 7 ? .3 : .8 - x * .02, .2); }); put(ctx, c, 146, 77 + 2 * sin(t * 3)); }
        }

        const SEEDS = [[58, 66], [88, 58], [118, 70], [44, 104], [70, 100], [108, 104], [136, 110], [62, 126], [122, 134], [90, 150], [50, 160], [132, 166], [90, 186]];
        function open(ctx, t, more = {}) {
            after(ctx, t); const b = front.clear(); skin.clear(); mask.paint(skin, {x: 90, y: 119, size: 50, mood: MOODS.pleading, t, wild: .6});
            const near = (x, y) => { let best = 0, far = 1e9; x += 7 * (noise(x * .16, y * .16) - .5) + 3 * (hash(floor(x / 3), floor(y / 3)) - .5); y += 7 * (noise(x * .16 + 40, y * .16) - .5); for (let i = 0; i < SEEDS.length; i++) { const [u, v] = SEEDS[i], d = i === 9 ? hypot((x - u) / 1.75, (y - v) / 1.05) : hypot(x - u, y - v); if (d < far) { far = d; best = i; } } return best; };
            const d = sin(t * .7) * 1.5, back = [{x: -46, y: -20 + d, a: -.7, dim: .62}, {x: 2, y: -34, a: .3, dim: .55}, {x: 50, y: -26 - d, a: .8, dim: .62}, null, null, null, null, null, null, null, null, null, null], fore = [null, null, null, {x: -30, y: 16 - d, a: -.5}, null, null, {x: 28, y: 26 + d, a: .6}, {x: -44, y: 78, a: -1.1}, {x: 34, y: 66 - d, a: 1.2}, {x: 0, y: 47 + d, a: .16}, null, null, null];
            const cup = pieces; cup(b, near, back, 3); put(ctx, b.show(), 0, 0); if (more.body) more.body(ctx, 90, 106, 45); b.clear(); cup(b, near, fore, 4);
            string(b, [[24, 212], [30, 228], [47, 235], [58, 232]], 1.5); string(b, [[128, 188], [134, 204], [140, 214]], 2); put(ctx, b.show(), 0, 0);
            shadow(ctx, 14, 256, 18); shadow(ctx, 57, 267, 28); put(ctx, cast.door(0, true), -3, 214); put(ctx, cast.moth(2, true), 137, 168); put(ctx, cast.umbrella(0, true), 142, 216); put(ctx, cast.choir(3), 30, 238);
        }
        const SCENES = {asleep, whole, cracked, open};
        return {scene: (ctx, name, t, more) => SCENES[name](ctx, t, more), whole, cast, mask, hall};
    }
    return {create, MOODS};
});

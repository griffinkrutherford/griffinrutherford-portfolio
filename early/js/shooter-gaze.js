/*
 * An eye by itself, worked out pixel by pixel the way Void's body is: few colors, worn dithering, hard edges, one size of pixel. Nothing in the game loads this file yet.
 * In the iris lies a plane, seen in perspective: eight-sided rings of tiles round a hole. When the eye looks somewhere the plane tilts there, and when it opens wide the same plane tips over and is the floor.
 * It is made of rubber: `stretch` gives the pull along any direction, its area always stays the same.
 *   const gaze = ShooterGaze.create(180, 270);
 *   gaze.sky(bytes, {t, shift, drift, sway})   the dark behind it, two planes that meet at a horizon; its rows answer the moods
 *   gaze.eye(bytes, pose)                      everything of it; see rest() for what a pose holds
 *   gaze.echo(bytes, pose, step, at)           only some of its rows, dark: where it has just been
 *   gaze.outline(bytes, pose, color, dash)     only its rim: where it will be
 *   gaze.reach(pose)                           {x, y}: how far it reaches from its middle, as it is stretched now
 *   gaze.holds(pose, x, y)                     whether a point lies in it, without the waves and tears of its rows
 * Bytes are plain RGBA. Lengths are pixels, times are the caller's.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterGaze = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {PI, abs, atan2, ceil, cos, floor, hypot, max, min, round, sin, sqrt} = Math, TAU = PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
    const hash = (a, b = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const DITHER = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], v => (v + .5) / 16 - .5);
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), word = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, words = s => Uint32Array.from(s.split(' '), c => word(rgb('#' + c))), dark = (c, k) => c.map(v => round(v * k));
    const glow = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const even = (c, to) => { for (let i = 0; i < 140; i++) { const y = glow(c); if (abs(y - to) < to * .03) break; c = y > to ? c.map(v => v * .97) : c.map(v => v + (255 - v) * .03); } return c.map(round); };
    /* The colors that travel. All are equally bright, so nothing flashes when they pass; pink and mint are missing, they belong to the shots and to the orb. */
    const TRAVEL = ['#b8603e', '#c0701c', '#a08a18', '#5c9a34', '#2c9484', '#3c84c4', '#7a6cd0', '#a85cb8'].map(rgb), WAYS = TRAVEL.length, STEPS = 5, way = v => (floor(v) % WAYS + WAYS) % WAYS;
    const THREAD = Uint32Array.from(TRAVEL, c => word(even(c, .2))), LINE = Uint32Array.from(TRAVEL, c => word(even(c, .27))), GHOST = Uint32Array.from(TRAVEL, c => word(dark(c, .42))), GROUND = [];
    /* The iris has the 24 colors of Void's own eye (js/shooter-x2-void.js), because it is the same eye. */
    const HUES = 24, wheel = i => { const h = i / HUES * 6, f = v => 255 * (1 - (i < 2 || i > 21 ? .46 : .64) * clamp(1 - abs((h - v + 9) % 6 - 3) + 1)); return [f(3), f(5), f(1)]; }, WHEEL = Array.from({length: HUES}, (_, i) => wheel(i));
    /* What it could wear: Void's skins, all in the same middle light. Cold stone, stretched, ink and paper, snow, mirrors, and nothing at all. */
    const WHITE = {holes: words('0a0c12 1e2630 384654 566a78 6a8090 7e94a0'), press: words('0c0812 1e1430 382650 563e74 785c98 9078ac'), wood: words('0a0a0e 14181e 343c44 6c7680 7c8690 8a949e'), snow: words('1c1c24 31323c 474a56 5c606e 727886 8a90a0'), tiles: words('04070e 0c1626 1a2c46 2c4868 46688c 5c7ca0'), none: words('100c12 2a242a 4a4144 6c6260 82786e 968a7c')};
    GROUND.push(...WHEEL.flatMap(c => [.003, .011, .024, .042, .066].map(k => word(even(c, k)))));
    /* It flies fast and often over the same place, so in flight all that is large on it stays within a tenth of the full light of the dark behind it: then nothing of it counts as a flash. Only lines and small
       things are brighter. `glow` (0 to 1) lets it light up slowly where it rests. */
    const GLOWS = 8, lift = (list, to) => { const top = max(...list.map(glow)), k = (to / top) ** (1 / 2.3); return list.map(c => c.map(v => round(min(255, v * k)))); }, bytes = c => [c & 255, c >> 8 & 255, c >> 16 & 255];
    const DRESS = Object.fromEntries(Object.entries(WHITE).map(([name, list]) => [name, Array.from({length: GLOWS}, (_, g) => Uint32Array.from(lift([...list].map(bytes), .084 + .12 * g / (GLOWS - 1)), word))]));
    const PLANES = Array.from({length: GLOWS}, (_, g) => { const q = g / (GLOWS - 1); return Uint32Array.from(WHEEL.flatMap(c => [.02, .035 + .03 * q, .07 + .05 * q, .086 + .096 * q, .135 + .1 * q].map(k => word(even(c, k))))); });
    const SKINS = ['holes', 'press', 'wood', 'snow', 'tiles', 'none'], NIGHT = words('030208 070813 0c0f20 121a2f 1a2740 223350'), INK = word([8, 4, 12]), HOLE = word([2, 1, 3]), PALE = word([150, 146, 160]);
    /* The matrix that leads from the picture back to the unstretched eye: first pulled k times as long along the angle a, then once more along b. */
    const one = (k, a) => { const c = cos(a), s = sin(a), u = 1 / k, v = k; return [c * c * u + s * s * v, c * s * (u - v), c * s * (u - v), s * s * u + c * c * v]; };
    const stretch = (k, a, k2 = 1, b = 0) => { const p = one(k, a), q = one(k2, b); return [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]]; };

    function create(W, H) {
        let out = null, from = null; const see = b => { if (from !== b.buffer) { from = b.buffer; out = new Uint32Array(b.buffer, b.byteOffset, W * H); } return out; };
        /* One point of the plane, 1 = the rim of the iris. Leaves the color in `hue` and gives its light, 0 to 4; -1 is the hole. */
        let hue = 0;
        function plane(X, Y, p, dot) {
            const x = abs(X), y = abs(Y), slant = (x + y) * Math.SQRT1_2; let i, flat, aside; // which of the eight sides this is, how far out on it, and how far to its left or right
            if (x >= slant) { flat = x; aside = y; i = X > 0 ? 0 : 4; } else if (y >= slant) { flat = y; aside = x; i = Y > 0 ? 2 : 6; } else { flat = slant; aside = abs(x - y) * Math.SQRT1_2; i = X > 0 ? Y > 0 ? 1 : 7 : Y > 0 ? 3 : 5; }
            if (flat < p.pupil) return -1; const z = Math.log(flat * 4) * p.rings - p.rush, n = floor(z), part = z - n, across = aside / flat * 2.4142, odd = n + i & 1;
            hue = ((n * 5 + (odd ? 8 : 0) + floor(p.hue * 2 + dot * .8)) % HUES + HUES) % HUES; if (part < .1 || across > .93) return 0; // joints
            const star = across + abs(part - .55) * 2; return star < .62 ? 4 : star < .82 ? 1 : odd ? 3 : 2; // in every tile a small diamond with a dark edge
        }
        /* Which of its patterns it wears at a point: s, n from its middle, light 0 to 5. */
        const WEAR = {
            holes(s, n, t) { const j = floor(n / 9 + 50), u = s / 12 + (j & 1) * .5 + 50, i = floor(u), x = (u - i - .5) * 2, y = (n / 9 + 50 - j - .5) * 2, d = x * x + y * y * (1.3 + .5 * sin(t * 2 + i + j)); return d < .3 ? 0 : d < .52 ? 1.4 : d < .7 ? 5 : 3.6; },
            press(s, n, t) { const v = sin(s * .21 + 2 * sin(n * .11 + t)) + sin(n * .27 - t * 1.3 + 1.6 * sin(s * .09)); return 2.9 + v * 1.15; },
            wood(s, n, t) { const d = hypot(s + 20, n * 1.7 - 6) * .17 + .45 * sin(atan2(n, s + 20) * 5) - t * .4; return d - floor(d) < .3 ? .4 : 4; },
            snow(s, n, t) { return hash(floor(s), floor(n) - floor(t * 15)) * 1.5 + 2.6; },
            tiles(s, n) { const u = s / 8 + 50, v = n / 8 + 50, i = floor(u), j = floor(v), x = u - i, y = v - j; return x < .13 || y < .13 ? .3 : 2.6 + 1.7 * hash(i, j) + (x < .28 || y < .28 ? .7 : 0); },
            none() { return 3.5; }
        };
        /* Rows move by whole pixels: waves run through it, single ones shiver, and where it has hit something it is torn. */
        let floor_ = null, steady = false, odd = 0;
        const slip = (Y, p) => { let v = p.wave * (sin(Y * .16 + p.phase) + .55 * sin(Y * .37 - p.phase * 1.7)); if (p.tear > .02) { const k = floor((Y + p.seed * 5) / (3 + p.seed % 3)); if (hash(k, p.seed) < .5) v += (hash(k, p.seed + 40) - .5) * 24 * p.tear; } if (p.shiver && hash(Y, p.shiver) < .14) v += hash(Y, p.shiver + 9) < .5 ? -2 : 2; return round(v); };
        const lids = (s, p, k) => { const g = 1 - (s / (p.w + k * 1.3)) ** 2; return g <= 0 ? -1 : g ** .66; };
        const holds = (p, x, y, k = 0) => { const [a, b, c, d] = p.m, dx = x - p.x, dy = y - p.y, s = a * dx + b * dy, n = c * dx + d * dy, g = lids(s, p, k); return g >= 0 && abs(n) < (p.h + k) * g; };
        function reach(p) { const [a, b, c, d] = p.m, q = a * d - b * c; let x = 0, y = 0; for (let i = 0; i <= 20; i++) { const s = (i / 10 - 1) * p.w, n = p.h * max(0, 1 - (s / p.w) ** 2) ** .66; for (const v of [n, -n]) { x = max(x, abs(d * s - b * v) / q); y = max(y, abs(a * v - c * s) / q); } } return {x: x + 3, y: y + 3}; }
        /* Everything within `wide` of it. The lines round it stay as thick as they are, however it is pulled. */
        function each(p, wide, paint, half = false) {
            const r = reach(p), [a, b, c, d] = p.m, px = round(p.x), py = round(p.y), near = p.w * .5, flat = p.h * .55, y0 = max(p.top, floor(py - r.y - 5)), y1 = min(H - 1, ceil(py + r.y + 5));
            for (let Y = half && (y0 & 1) !== odd ? y0 + 1 : y0; Y <= y1; Y += half ? 2 : 1) {
                const mid = px + slip(Y - py, p), dy = Y + .5 - py, x0 = max(0, floor(mid - r.x - 6)), x1 = min(W - 1, ceil(mid + r.x + 6));
                for (let X = x0; X <= x1; X++) { const dx = X + .5 - mid, s = a * dx + b * dy, n = c * dx + d * dy; if (abs(s) < near && abs(n) < flat) { paint(Y * W + X, s, n, X, Y, true); continue; } const g = lids(s, p, wide); if (g >= 0 && abs(n) < (p.h + wide) * g) paint(Y * W + X, s, n, X, Y, false); }
            }
        }
        /* The threads of light in the white. They grow from the rim, most of them near the two corners, toward the iris and never into it, and sway like weed in water. They are laid out unstretched, so that
           they follow every pull. What their colors do always means the same:
           run: how far the colors have traveled inward (it may go backward); toward: {x, y, k} they race to that side; one: {color, k, x, y} they drain to one color and lean toward a point;
           ripple: {x, y, age} a wave away from a place that was hit; torn (0 to 1): out of order; settle (0 to 1): one by one they come to rest; twice: a second set, out of step; many (0 to 1). */
        const NW = 64, NH = 48, net = new Uint8Array(NW * NH * 4), ROOTS = [0, 1, .16, .9, -.17, -.88, .42, .7, -.4, -.66, .08, 1.1, -.09, -1.06, .55, -.54, .3, -.76].map((a, i) => ({a: a * PI, end: (hash(i, 2) - .5) * .5, ph: hash(i, 3) * TAU, pace: .7 + .7 * hash(i, 4), fork: .2 + .25 * hash(i, 5), bow: (hash(i, 6) - .5) * 5}));
        const dot2 = (x, y, c) => { x = floor(x); y = floor(y); if (x >= -NW && x < NW && y >= -NH && y < NH) net[(y + NH) * NW * 2 + x + NW] = c; };
        function weave(p) {
            net.fill(0); const v = p.threads, n = round(4 + 14 * v.many), sets = v.twice ? 2 : 1, still = v.settle || 0, R = p.iris * 1.16, [lx, ly] = p.look;
            for (let k = 0; k < n; k++) {
                const o = ROOTS[k], rest = clamp(still * (n + 3) - k), rx = p.w * .97 * Math.sign(cos(o.a)) * abs(cos(o.a)) ** .6, ry = p.h * max(0, 1 - (rx / p.w) ** 2) ** .66 * Math.sign(sin(o.a)) * .94; let to = atan2(ry - ly, rx - lx) + o.end; const pull = v.one ? v.one.k : 0; if (pull) { const d = atan2(v.one.y - ly, v.one.x - lx); to += (((d - to) % TAU + TAU * 1.5) % TAU - PI) * .45 * pull; }
                const trace = (x0, y0, x1, y1, from, seed, thick) => {
                    const long = hypot(x1 - x0, y1 - y0), steps = ceil(long * 1.7), nx = -(y1 - y0) / (long || 1), ny = (x1 - x0) / (long || 1);
                    for (let i = 0; i <= steps; i++) {
                        const q = i / steps, fix = sin(q * PI) ** .7; let shock = 0, sway = (sin(q * long * .24 - p.t * 5.2 * o.pace + seed) * v.sway + (o.bow + seed % 3) * .5) * fix, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q; if (rest) sway = (o.bow * .5 + 1.4 * sin(q * long * .24 + seed)) * fix * rest + sway * (1 - rest);
                        if (v.ripple) { const e = hypot(x - v.ripple.x, y - v.ripple.y) - v.ripple.age * 130; const w = Math.exp(-(e * e) / 70) * max(0, 1 - v.ripple.age * 1.3); sway += 6 * w; if (w > .3) shock = 4; } x += nx * sway; y += ny * sway; if (hypot(x - lx, y - ly) < R) continue;
                        const along = (from + q * long) * .2; let c = along - v.run + k * 1.3 + shock; if (v.toward) c += ((x * v.toward.x + y * v.toward.y) * .16 - along - k * 1.3) * v.toward.k; if (v.torn && hash(floor(along * 2), k) < v.torn) c += 3 + k; if (rest > .5) c = [6, 5, 4, 7][k & 3]; if (pull > .05 + .9 * (1 - q)) c = v.one.color;
                        for (let z = 0; z < sets; z++) { const X = x + z * 3, Y = y + z * 2; dot2(X, Y, way(c + z * 4) + 1); if (thick && q < .55) dot2(X, Y + 1, way(c + z * 4) + 1); }
                    }
                };
                const x1 = lx + cos(to) * R, y1 = ly + sin(to) * R; trace(rx, ry, x1, y1, 0, o.ph, k < 4); const fx = rx + (x1 - rx) * o.fork, fy = ry + (y1 - ry) * o.fork, t2 = to + (o.end > 0 ? -.42 : .42); if (k < 8) trace(fx, fy, lx + cos(t2) * R * 1.12, ly + sin(t2) * R * 1.12, hypot(fx - rx, fy - ry), o.ph + 2, false);
            }
        }
        function eye(b, p) {
            see(b); const whole = out, wide = p.floor > .98; if (wide) { if (!floor_) floor_ = new Uint32Array(W * H); out = floor_; odd ^= 1; } // as wide as the picture: every second row now, the others next time, as Void does it
            const threads = p.threads && p.w <= NW; if (threads) weave(p); const t = p.t, [lx, ly] = p.look, R = p.iris, worn = WEAR[p.skin], old = WEAR[p.before], shine = round(clamp(p.glow) * (GLOWS - 1)), inks = DRESS[p.skin][shine], inks0 = DRESS[p.before][shine], bare = DRESS.none[shine], open = p.floor, sheet = open > .5 ? GROUND : PLANES[shine], limit = 1 + open * 60, C = cos(p.spin), S = -sin(p.spin), awake = p.open > .99 && !p.flutter && !p.under;
            each(p, 3.6, (at, s, n, X, Y, middle) => { // middle: so far inside that no curve has to be asked
                const dot = DITHER[(Y & 3) << 2 | X & 3], g0 = middle ? .8 : lids(s, p, 0);
                if (g0 < 0 || abs(n) >= p.h * g0) { const g1 = lids(s, p, 1), g2 = lids(s, p, 2.7); out[at] = g1 >= 0 && abs(n) < (p.h + 1) * g1 ? INK : g2 >= 0 && abs(n) < (p.h + 2.7) * g2 ? LINE[way(atan2(n, s) / TAU * 8 + 40 + p.hue * .8 + sin(Y * .4 + p.phase) * .3)] : INK; return; }
                /* The lids. One corner of them flutters by itself. */
                const h = p.h * g0, top = n + h, corner = awake ? 0 : max(0, 1 - abs(s - p.side * p.w * .62) / (p.w * .42)), upper = h * 1.3 * (1 - p.open) + p.flutter * corner, lower = h * .75 * (1 - p.open) + p.under * max(0, 1 - abs(s + p.side * p.w * .3) / (p.w * .6)), over = upper - top, below = lower - (h - n);
                if (over > 0 || below > 0) { const k = max(over, below); out[at] = k < 1.3 ? LINE[way(s * .06 + p.hue + 40)] : k < 2.4 ? INK : bare[clamp(floor(1.9 + dot - (floor(k) % 5 === 0 ? 1 : 0)), 0, 5)]; return; }
                /* Through the iris: sheared row by row, and divided by how far away the point is. */
                const dy = (n - ly) / R, dx = (s - lx) / R + p.shear * dy, w = 1 + p.tiltX * dx + p.tiltY * dy, q = dx * dx + dy * dy;
                if (w > .06 && (q < 1 || open > 0)) { const u = dx / w, v = dy / w; if (q < 1 || u * u + v * v < limit * limit) {
                    if (open < .02 && q > .86) { out[at] = INK; return; }
                    const l = plane(u * C + v * S, v * C - u * S, p, dot); if (l < 0) { const e = sqrt(u * u + v * v) / p.pupil; out[at] = e > .42 && e < .64 && open < .02 ? PALE : HOLE; return; }
                    let light = l; if (w < .34) light = min(light, (w - .06) * 11 + dot * 2); if (over > -4 && open < .02) light -= 1.2; out[at] = sheet[hue * STEPS + clamp(round(light + dot * .5), 0, 4)]; return;
                } }
                if (open > .1) { out[at] = NIGHT[clamp(floor(1 + dot), 0, 5)]; return; }
                const grow = hash(floor((s + 200) / 5), floor((n + 200) / 4)) * .7 + .3 * hash(floor(s + 200), floor(n + 200)), fresh = grow < p.change, edge = min(-over, -below), sideways = abs(s) / p.w; let light = (fresh ? worn : old)(s, n, t);
                if (threads) { const v = net[(floor(n) + NH) * NW * 2 + floor(s) + NW]; if (v) { out[at] = v === 255 ? INK : THREAD[v - 1]; return; } }
                out[at] = (fresh ? inks : inks0)[clamp(floor(light - (edge < 2.5 ? 1.6 : edge < 5 && n < 0 ? 1 : 0) - max(0, sideways - .7) * 4 - p.dim + .5 + dot), 0, 5)];
            }, wide && steady); if (wide) { out = whole; out.set(floor_); } steady = wide;
        }
        /* Echoes are rows it has left behind, not a soft copy. */
        function echo(b, p, step, at) { see(b); each(p, 2, (i, s, n, X, Y) => { if ((Y + at) % step === 0) out[i] = GHOST[way(Y * .07 + p.hue + 40)]; }); }
        function outline(b, p, color, dash = 0, run = 0) { see(b); const c = word(color); each(p, 1, (i, s, n) => { const g = lids(s, p, -.8); if (g >= 0 && abs(n) < (p.h - .8) * g) return; if (!dash || (floor((atan2(n, s) / TAU + 1) * 48 + run) % dash + dash) % dash < dash / 2) out[i] = c; }); }
        /* The dark: below a floor, above a ceiling, both of large eight-sided tiles. */
        function sky(b, {t = 0, shift = 0, drift = 0, sway = 0, horizon = 118}) {
            see(b);
            for (let Y = 0; Y < H; Y++) {
                const q = Y - horizon, d = abs(q) + 5, z = 74 / d, m = round(sway * sin(Y * .07 + t * 1.3) + drift * sin(floor(Y / 6) * 2.4)), v = z * 1.5 + (q < 0 ? .35 : 0) + shift + 40, j = floor(v), y = v - j, near = clamp(.12 + d / 95), k = z / 46, f = min(y, 1 - y), base = (90 - m) * k - 40 - (j & 1) * .5;
                for (let X = 0; X < W; X++) {
                    const u = X * k - base, i = floor(u), x = u - i, e = min(x, 1 - x), dot = DITHER[(Y & 3) << 2 | X & 3]; let l = e < .06 || f < .07 ? 0 : e + f < .3 ? .6 : hash(i, j) < .4 ? 3.2 : 1.9; // cut corners make the tiles eight-sided
                    if (1 - e - f < .22) l = max(.4, l - 1.4); out[Y * W + X] = NIGHT[clamp(floor(l * near + .5 + dot * .9), 0, 4)];
                }
            }
        }
        const rest = more => ({x: W / 2, y: H * .4, w: 40, h: 30, m: [1, 0, 0, 1], top: 0, wave: 0, phase: 0, tear: 0, seed: 0, shiver: 0, open: 1, side: 1, flutter: 0, under: 0, look: [0, 0], iris: 21, pupil: .25, rings: 2.4, rush: 0, spin: 0, shear: 0, tiltX: 0, tiltY: 0, floor: 0, hue: 0, skin: 'none', before: 'none', change: 1, threads: null, t: 0, dim: 0, glow: 1, ...more});
        return {W, H, sky, eye, echo, outline, reach, holds, rest};
    }
    return {create, stretch, SKINS};
});

/*
 * A real kaleidoscope, painted pixel by pixel. In a chamber (a flat picture nobody sees) things fall toward a point; mirrors
 * fold the whole screen onto one narrow slice of it. Behind them is a shaft that has no floor. Nothing here knows what the
 * things look like once they are mirrored: a closed lid is a petal until it opens.
 * chamber: 16 bits a pixel, what it is made of << 8 | how bright. One table by angle (4096 steps) says where each slice looks.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Glass = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, tan, abs, floor, ceil, round, hypot, atan2, sqrt, exp, log, min, max, PI} = Math, TAU = PI * 2;
    const W = 180, H = 270, M = 44, BW = W + M * 2, BH = H + M * 2, CW = 256, CH = 184, EDGE = 20, CSIZE = CW * CH, S = 96, STEPS = 4096, FRAMES = 6;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, smooth = v => (v = clamp(v)) * v * (3 - 2 * v), mix = (a, b, k) => a + (b - a) * k;
    const hash = (a, b) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const DITHER = Uint8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], v => v * 2);
    const line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, back = v => v <= .0031308 ? v * 12.92 * 255 : (1.055 * v ** (1 / 2.4) - .055) * 255;

    /* What things are made of. Pink and mint are missing: they belong to the shots and to the orb. */
    const SKIN = 1, BONE = 2, SEA = 3, BRASS = 4, INK = 5, PUPIL = 6, WINE = 7, LAMP = 8, HAZE = 9, VIOLET = 10, ROSE = 11, SHADE = 15;
    const INKS = {
        [SKIN]: ['#0c0408', '#2c0c14', '#5a1a1c', '#8c3424', '#b85634', '#d87e4c', '#eaa872', '#f6d0a0'],
        [BONE]: ['#0c0a0c', '#2a2422', '#544a40', '#7e705c', '#a6967a', '#cbbb98', '#e6dab8', '#fbf4dc'],
        [SEA]: ['#02080c', '#04181e', '#082e36', '#0f4a50', '#1c6a6a', '#3a8c84', '#6cb0a0', '#aad4c0'],
        [BRASS]: ['#0a0602', '#241604', '#4a2e08', '#7a4e0c', '#a87418', '#d09c2c', '#ecc452', '#fbe894'],
        [INK]: ['#030308', '#080a18', '#10152e', '#1a2448', '#2a3a68', '#44588c', '#6c84b0', '#a4b8d4'],
        [PUPIL]: ['#010103', '#020206', '#04040a', '#07080f', '#0c0e18', '#161a28', '#2c3448', '#7c8ca4'],
        [WINE]: ['#080206', '#1c0610', '#380c1c', '#561426', '#782232', '#983a3e', '#b85c54', '#d88c78'],
        [LAMP]: ['#1a1206', '#4a3410', '#86621e', '#c09236', '#e4bc5a', '#f6dc8c', '#fff0bc', '#fffbe6'],
        [VIOLET]: ['#06030c', '#140a26', '#281648', '#42266e', '#603a96', '#8258ba', '#a884d6', '#d2bcee'],
        [ROSE]: ['#0a0408', '#280a1a', '#501430', '#80244a', '#ae3c62', '#d0627c', '#e8949c', '#f8c8bc'],
        [HAZE]: ['#020206', '#05060d', '#090c17', '#0f1423', '#161e31', '#202b42', '#2d3c57', '#3e5070']
    };

    /* The same on the highest difficulty: a winter morning. Silver for brass, malachite for the teal glass, sapphire for rose. Every tone is as light as the one it stands for. */
    const FROST = {
        [SKIN]: ['#0a0314', '#201128', '#3f274b', '#674377', '#876795', '#a48daf', '#c2b0cb', '#e0d1e8'],
        [SEA]: ['#010902', '#041a09', '#0c3017', '#194c28', '#3d6947', '#62886a', '#86ad8d', '#acd5b3'],
        [BRASS]: ['#03070e', '#121922', '#293543', '#47596e', '#6e8095', '#98a6b6', '#bdcad6', '#dee9f3'],
        [WINE]: ['#000407', '#010f16', '#051f2a', '#0a3140', '#264653', '#405e68', '#5c7c86', '#7fa5af'],
        [VIOLET]: ['#0c0201', '#1d0b04', '#35190a', '#542b15', '#6b4633', '#846756', '#aa8f7c', '#dac1ab'],
        [ROSE]: ['#020514', '#09142d', '#172a52', '#2a4581', '#4d649b', '#7485ad', '#9baccd', '#c4d4ef']
    };
    let frost = false;

    /* ---------- The things ---------- x, y from -1 to 1; -y points to where everything falls. Each gives [made of, brightness 0..1] or null. */

    const dome = (x, y) => { const d = x * x + y * y; return d >= 1 ? 0 : sqrt(1 - d); };
    /* A petal of teal glass, narrow where it falls to. The line across it is only a vein, until it opens. */
    function lid(x, y, open) {
        const wide = .8 * sqrt(max(0, 1 - y * y)) * (.74 + .3 * y) * (y < -.6 ? 1 - (-.6 - y) * .5 : 1), ax = abs(x); if (ax > wide) return null;
        const k = max(0, 1 - (ax / .62) ** 2), arc = .16 + .13 * k, up = arc - open * .52 * k, low = arc + open * .2 * k, rim = min(wide - ax, 1 - abs(y));
        if (open > .04 && y > up && y < low && ax < .6) {
            const cy = .1, r = hypot(x, (y - cy) * 1.02), shade = clamp((y - up) / .2), side = 1 - (ax / .64) ** 4;
            if (r < .25) { if (r < .1 + .03 * (1 - open)) return hypot(ax - .05, y - cy + .08) < .032 ? [BONE, 1] : [PUPIL, .2]; const f = atan2(y - cy, x); return r > .215 ? [INK, .12] : hypot(ax - .09, y - cy + .11) < .04 ? [BONE, 1] : [BRASS, (.42 + .3 * sin(f * 23 + 3 * sin(f * 7)) * (r - .1) * 5 + (y - cy + .1) * 1.1) * (.4 + .6 * shade)]; }
            return [BONE, clamp((.92 * side - .1 * r) * (.3 + .7 * shade) - (r < .29 ? .25 : 0))];
        }
        const above = y < (up + low) / 2, slit = above ? up - y : y - low; if (slit < .035 && ax < .64) return [INK, .1];
        const ray = atan2(x, abs(y - arc) + .5), vein = sin(ray * 26) > .86 - (above ? .1 : .25) ? .17 : 0, fold = open > .04 && slit < .3 ? .1 * sin(slit * 40) : 0, edge = rim < .055;
        return [edge ? BRASS : rim < .16 ? VIOLET : SEA, clamp(edge ? .7 : .24 + .5 * sqrt(clamp(rim / .55)) - (above ? .1 : 0) * y - vein + fold - .16 * exp(-slit * 10), .06, .95)];
    }
    function finger(x, y, bend) {
        /* Three bones; each turns a little further than the one before. */
        let best = 9, part = 0, along = 0, px = 0, py = .98, a = -PI / 2 - .05, c = 0; const long = [.7, .6, .46], thick = [.25, .215, .18];
        for (let i = 0; i < 3; i++) {
            const dx = cos(a), dy = sin(a), k = clamp((x - px) * dx + (y - py) * dy, 0, long[i]), ox = x - px - dx * k, oy = y - py - dy * k, w = thick[i] * (1 - .13 * sin(k / long[i] * PI)) - .02 * k, d = hypot(ox, oy) / w - 1; if (d < best) { best = d; part = i; along = k / long[i]; c = (ox * -dy + oy * dx) / w; }
            px += dx * long[i]; py += dy * long[i]; a += .07 + bend * (i ? .85 : .5);
        }
        if (best > 0) return null;
        /* In a knitted glove: mustard and teal, a stripe for every inch, ribs along it. */
        const stripe = floor((part + along) * 3.4) & 1, rib = sin(c * 11) > .55 ? .07 : 0, h = -best; return [stripe ? SEA : BRASS, clamp((stripe ? .34 : .2) + .55 * sqrt(h * (2 - h)) - c * .14 - rib, .05, .9)];
    }
    /* Its folds are faint: it turns, and strong ones would glitter. */
    function button(x, y, open) {
        const r = hypot(x, y); if (r > .92) return null; const f = atan2(y, x), hole = open * .5;
        if (r < hole) return [PUPIL, hypot(x + hole * .3, y + hole * .35) < .1 ? .95 : .15]; if (r > .8) return [BRASS, .22 + .5 * clamp((-x - y) * .8 + .3)];
        if (r > .72) return [INK, .08]; return [BRASS, clamp(.34 + .09 * sin(f * 18 + 2 * sin(f * 5)) + .3 * (r - hole) - .5 * exp(-(r - hole) * 14) * (open > .05 ? 1 : 0) + .1 * (-x - y))];
    }
    function shard(x, y, seed) {
        /* A polygon cut from flat planes, each in its own light. */
        let edge = 9; const n = 5 + floor(seed * 3); for (let i = 0; i < n; i++) { const a = (i + hash(i, seed * 99 | 0) * .6) / n * TAU; edge = min(edge, .55 + .34 * hash(i + 9, seed * 77 | 0) - (x * cos(a) + y * sin(a))); } if (edge < 0) return null;
        const plane = floor((atan2(y + .12, x - .16) / TAU + 1) * n), table = edge > .24, made = [SEA, BRASS, INK, VIOLET, ROSE][floor(seed * 5)];
        return [made, edge < .035 ? .98 : table ? .34 + .26 * (x + y * .5) + (abs(x - y * .8 + .1) < .05 ? .4 : 0) : .2 + .62 * hash(plane, seed * 55 | 0)];
    }
    function shell(x, y) {
        const r = hypot(x * 1.15, y), a = atan2(y, x), wob = .86 + .07 * sin(a * 3 + 1); if (r > wob) return null;
        const s = log(r + .06) * 6.2 + a; return r < .13 ? [PUPIL, .2] : [VIOLET, clamp(.42 + .34 * sin(s) * (.5 + r * .6) + .12 * sin(s + 1.2) + .18 * dome(x + .2, y + .2) - (wob - r < .06 ? .3 : 0), .05, .95)];
    }
    function feather(x, y) {
        const wide = .5 * sqrt(max(0, 1 - y * y)) * (y > .3 ? 1 - (y - .3) * .9 : 1), ax = abs(x); if (ax > wide || ax > wide - .06 && sin((y * 1.4 - ax) * 40) > .2) return null;
        const e = hypot(x / .26, (y + .4) / .3); if (e < .42) return [PUPIL, .2]; if (e < .72) return [BRASS, .72]; if (e < 1) return [SEA, .3]; if (ax < .035) return [BONE, .7];
        return [y + ax > .1 ? INK : SEA, clamp(.45 + .28 * sin((y - ax * .9) * 46) - ax * .5)];
    }
    function door(x, y) {
        if (abs(x) > .62 || abs(y) > .95) return null; if (abs(x) > .5 || y < -.83) return [BONE, abs(x) > .57 || y < -.9 ? .3 : .55];
        if (abs(x + .06 * y) < .2) { const who = hypot(x / .1, (y - .02) / .1) < 1 || abs(x) < .13 - .05 * clamp((.3 - y) * 3) && y > .1; return who ? [PUPIL, .1] : [LAMP, .95 - .3 * abs(y)]; }
        const u = (abs(x) - .2) / .3, v = (y + .85) % .6 / .6; return [WINE, clamp(.3 + (abs(u - .5) < .28 && v > .15 && v < .85 ? .18 : 0) + (abs(u - .5) > .24 && abs(u - .5) < .3 ? -.16 : 0))];
    }
    const CRAFT = ['....K....', '...KWK...', '...KWK...', '..KBWBK..', '..KBWBK..', '.KBBWBBK.', 'KBBWWWBBK', 'KBKRWRKBK', '.K.KRK.K.'];
    function craft(x, y) { const c = CRAFT[floor((y + 1) * 4.5)]?.[floor((x + 1) * 4.5)]; return !c || c === '.' ? null : c === 'K' ? [PUPIL, .15] : c === 'W' ? [BONE, .95] : c === 'R' ? [WINE, .8] : [LAMP, .5]; }
    const KINDS = {lid, finger, button, shard0: (x, y) => shard(x, y, .12), shard1: (x, y) => shard(x, y, .3), shard2: (x, y) => shard(x, y, .5), shard3: (x, y) => shard(x, y, .72), shard4: (x, y) => shard(x, y, .94), shell, feather, door, craft}, MOVES = {lid: 1, finger: 1, button: 1};
    const made = new Map();
    /* One thing cut out, with a dark rim and a shadow that falls on what lies under it. */
    function cut(kind, open = 0) {
        const f = MOVES[kind] ? round(clamp(open) * (FRAMES - 1)) : 0, key = kind + f; let c = made.get(key); if (c) return c; c = new Uint16Array(S * S); const pic = KINDS[kind];
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = pic(((x + .5) / S * 2 - 1) * 1.12, ((y + .5) / S * 2 - 1) * 1.12, f / (FRAMES - 1)); if (p) c[y * S + x] = p[0] << 8 | round(clamp(p[1]) * 254) + 1; }
        const full = c.slice(), R = 6;
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; if (full[i]) continue; let near = 99; for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < S && v < S && full[v * S + u]) near = min(near, hypot(a, b)); } if (near < 2.6) c[i] = PUPIL << 8 | 20; else if (near <= R) c[i] = SHADE << 8; }
        made.set(key, c); return c;
    }

    /* ---------- Tables ---------- */

    let T = null;
    function tables() {
        const ang = new Uint16Array(BW * BH), rad = new Uint16Array(BW * BH), near = new Uint8Array(W * 2 * H * 2), polar = new Uint8Array(CSIZE), turn = new Uint16Array(CSIZE);
        for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) { const dx = x - BW / 2 + .5, dy = y - M - 104 + .5, i = y * BW + x; ang[i] = floor((atan2(dy, dx) / TAU + 1) * STEPS) & STEPS - 1; rad[i] = round(hypot(dx, dy) * 8); }
        for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) { const d = hypot(x - W, (y - H) * .92); near[y * W * 2 + x] = round(255 * mix(.34, 1, smooth((d - 15) / 44))); }
        for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const u = x - EDGE + .5, v = y - EDGE + .5; polar[y * CW + x] = min(255, round(hypot(u, v))); turn[y * CW + x] = floor((atan2(v, u) / TAU + 1) * STEPS) & STEPS - 1; }
        /* The shaft: 256 deep, 128 from the middle of a wall to its corner. A corridor, papered, with doors. */
        const shaft = new Uint16Array(256 * 128 * 2);
        for (let lit = 0; lit < 2; lit++) for (let z = 0; z < 256; z++) for (let l = 0; l < 128; l++) {
            const bay = z & 63, u = (l % 32 - 16) / 16, v = (z % 32 - 16) / 16, leaf = abs(hypot(u * 1.2, v) - .62), slit = abs(v) + u * u * .4; // paper: again and again something like a closed eye
            let m = INK, b = .24 + (leaf < .1 ? .26 : 0) + (slit < .1 && abs(u) < .55 ? .34 : 0); if (l > 112) { m = BONE; b = .2 + (z >> 1 & 7 ? .3 : 0) * (l > 116 ? 1 : .4); }
            if (bay < 6) { m = BRASS; b = .16 + bay * .07; } else if (bay < 8) { m = PUPIL; b = .1; }
            const at = z & 127; if (at > 74 && at < 122 && l < 56) { m = WINE; b = l > 48 ? .5 : (l > 20 && l < 42 && at > 80 && at < 116 ? .3 : .2); if (l < (lit ? 16 : 2)) { m = LAMP; b = lit ? .9 - .02 * l : .4; if (lit && l < 6 && at > 88 && at < 112) { m = PUPIL; b = .1; } } }
            shaft[lit << 15 | z << 7 | l] = m << 8 | round(b * 254) + 1;
        }
        /* Where the glass has been struck: which splinter a pixel belongs to, and how early the line beside it shows (0: no line). */
        const splinter = new Uint8Array(W * H), split = new Uint8Array(W * H), seeds = Array.from({length: 15}, (_, i) => { const a = i * 2.4 + hash(i, 5), r = 12 * sqrt(i) * (1 + i * .1); return [58 + cos(a) * r * 1.1, 66 + sin(a) * r * 1.5]; });
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let one = 1e9, two = 1e9, at = 0, to = 0; seeds.forEach(([a, b], i) => { const d = hypot(x - a, y - b) + 1.5 * sin(x * .3 + i) * (i & 1); if (d < one) { two = one; to = at; one = d; at = i; } else if (d < two) { two = d; to = i; } }); splinter[y * W + x] = at; split[y * W + x] = two - one < 1.1 ? 1 + max(at, to) : two - one < 2.6 ? 101 + max(at, to) : 0; }
        const deep = new Uint16Array(CW), fog = new Uint8Array(CW); for (let u = 0; u < CW; u++) { deep[u] = floor(3000 / (u + 3)); fog[u] = round(255 * smooth((u - 5) / 85)); }
        return T = {splinter, split, ang, rad, near, polar, turn, shaft, deep, fog};
    }
    /* Colors for how much of them is left: 0 whole, 1 gone. Wine stays longest, lamplight for good. */
    const mixed = new Map();
    function colors(drain, cap) {
        const key = (round(drain * 24) * 100 + round(cap * 100)) * 2 + (frost ? 1 : 0); let pal = mixed.get(key); if (pal) return pal; pal = new Uint32Array(16 * 8); drain = round(drain * 24) / 24;
        for (const [m, list] of Object.entries(frost ? {...INKS, ...FROST} : INKS)) list.forEach((c, i) => {
            let rgb = [1, 3, 5].map(k => line(parseInt(c.slice(k, k + 2), 16))); const light = rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722, keep = 1 - drain * (+m === LAMP || +m === HAZE ? 0 : +m === WINE ? .82 : .94), top = +m === LAMP || +m === BONE ? cap * 1.5 : cap;
            rgb = rgb.map((v, k) => mix(light * [.98, 1, 1.08][k], v, keep)); const knee = top * .55, k = light > knee ? knee + (top - knee) * (1 - exp(-(light - knee) / (top - knee) * .6)) : light, by = k / max(light, 1e-5);
            pal[m << 3 | i] = (255 << 24 | round(back(min(1, rgb[2] * by))) << 16 | round(back(min(1, rgb[1] * by))) << 8 | round(back(min(1, rgb[0] * by)))) >>> 0;
        });
        for (let i = 0; i < 8; i++) pal[i] = 0xff080302; mixed.set(key, pal); return pal;
    }

    const SUITES = {
        petals: ['lid', 'shard0', 'lid', 'button', 'lid', 'feather', 'shard3'], hands: ['finger', 'shard2', 'finger', 'button', 'finger', 'shell'], glass: ['shard0', 'shard1', 'shard4', 'button', 'shard3', 'shard2', 'shard1', 'shard4', 'shard0'], taken: ['craft'], dark: ['finger', 'finger', 'finger', 'shell'], lids: ['lid'],
        all: ['lid', 'shard1', 'finger', 'button', 'feather', 'shell', 'shard0', 'lid', 'shard2', 'door']
    };
    function create(makeCanvas) {
        const canvas = makeCanvas(W, H), ctx = canvas.getContext('2d'), image = ctx.createImageData(W, H), px = new Uint32Array(image.data.buffer), chambers = new Uint16Array(CSIZE * 4);
        const LC = new Int16Array(STEPS * 2), LS = new Int16Array(STEPS * 2), LB = new Int32Array(STEPS * 2), LL = new Uint8Array(STEPS * 2), LK = new Uint8Array(STEPS * 2), LV = new Uint8Array(STEPS * 2), HA = new Uint8Array(STEPS), HR = new Uint8Array(256), shift = new Int32Array(15);

        /* A cut-out laid into chamber `at`, its middle at u, v; `half` is half its size. */
        function lay(at, art, u, v, half, angle, light, slope) {
            const reach = half * 1.36, y0 = max(-6, floor(v - reach)), y1 = min(CH - EDGE - 1, floor(v + reach)), c = cos(angle) / half * S / 2, s = sin(angle) / half * S / 2, L = round(light * 256), dx = c * 1024 | 0, dy = -s * 1024 | 0;
            for (let y = y0; y <= y1; y++) {
                const x0 = max(-6, floor(max(u - reach, y * slope - 6))), x1 = min(CW - EDGE - 1, floor(u + reach)); if (x1 < x0) continue;
                let sx = ((x0 + .5 - u) * c + (y + .5 - v) * s + S / 2) * 1024 | 0, sy = ((y + .5 - v) * c - (x0 + .5 - u) * s + S / 2) * 1024 | 0, i = at + (y + EDGE) * CW + x0 + EDGE;
                for (let x = x0; x <= x1; x++, i++, sx += dx, sy += dy) {
                    const a = sx >> 10, b = sy >> 10; if (a < 0 || b < 0 || a >= S || b >= S) continue; const p = art[b * S + a]; if (!p) continue;
                    if (p >> 8 === SHADE) { const q = chambers[i]; chambers[i] = q ? q & 0xff00 | (q & 255) >> 1 : SHADE << 8; } else chambers[i] = p & 0xff00 | (p & 255) * L >> 8;
                }
            }
        }

        /* Everything that falls, at time t. The same t gives the same picture, so a late mirror only has to be told an earlier time. */
        function fill(slot, t, s) {
            const at = slot * CSIZE, half = PI / s.n, slope = 1 / tan(half), N = s.many ?? 13; chambers.fill(0, at, at + CSIZE);
            const go = t * (s.fall ?? .06) * N, first = floor(go), part = go - first, list = SUITES[s.suite] || SUITES.all;
            for (let k = N; k >= 0; k--) { // the farthest first
                const id = first - k, age = (k + part) / N; if (age > 1 || !N) continue; const h1 = hash(id, 1), h2 = hash(id, 2), h3 = hash(id, 3), kind = list[((id % list.length) + list.length) % list.length], u0 = 250 * exp(-age * 3.5) * (s.spread || 1);
                const straight = kind === 'lid' || kind === 'finger', axis = kind === 'finger' ? half * (.34 + .32 * (id >> 1 & 1)) : straight ? (id & 1 ? half : 0) : half * h1, sway = straight ? 0 : half * .55 * sin(t * (.3 + h2 * .4) + h3 * TAU), th = axis + sway, size = u0 * (straight ? .34 + .06 * h2 : .2 + .16 * h2) * (kind === 'finger' ? 1.25 : 1) * (s.big ?? 1);
                const own = kind === 'lid' ? s.gaze || 0 : kind === 'finger' ? .12 + (s.grip || 0) * .8 : (s.gaze || 0) * .9, spin = straight ? 0 : (h2 - .5) * t * .9 + h3 * TAU, light = mix(.45, 1, smooth((u0 / (s.spread || 1) - 8) / 90)) * (s.light ?? 1);
                lay(at, cut(kind, own), u0 * cos(th), u0 * sin(th), size, th - PI / 2 + spin, light, slope);
            }
            core(at, s);
        }
        /* The middle, where all of it falls: an O. It can open into a mouth, or be the hole of one eye. */
        function core(at, s) {
            const {polar, turn} = T, r0 = s.hole ?? 12, maw = s.maw || 0, iris = s.iris || 0, R = r0 + maw * 46, out = maw > .02 ? R + 16 * smooth(maw * 3) + 3 : iris > .02 ? r0 + iris * 120 : r0 + 5, rows = min(CH, EDGE + ceil(out) + 1), cols = min(CW, EDGE + ceil(out) + 1);
            for (let y = EDGE - 6; y < rows; y++) for (let x = EDGE - 6; x < cols; x++) {
                const i = y * CW + x, r = polar[i]; if (r > out) continue; const a = turn[i]; let p;
                if (r < r0 && maw < .02) p = PUPIL << 8 | 30 + (r > r0 - 2 ? 20 : 0);
                else if (maw > .02) {
                    const f = a / STEPS * s.n * 3, off = f - round(f), g = abs(off) * 2, tip = R - (5 + 13 * maw) * sqrt(max(0, 1 - (g * .98) ** 5));
                    if (r > R) p = BRASS << 8 | clamp(170 - (r - R) * 9 + 30 * cos(off * TAU), 20, 230); else if (r > tip && g < .9) p = BONE << 8 | clamp(245 - g * 110 - (r - tip) * 5, 30, 255); else p = r > tip - 7 * maw && r > r0 ? INK << 8 | clamp(80 - (tip - r) * 9, 12, 90) : PUPIL << 8 | 24;
                } else if (iris > .02) { const k = (r - r0) / (out - r0), f = a / STEPS * TAU; p = k > .93 ? INK << 8 | 40 : BRASS << 8 | clamp(60 + 70 * sin(f * s.n * 5 + 3 * sin(f * s.n * 2 + r * .05)) * (.4 + k) + 120 * exp(-((k - .28) ** 2) * 30) + 40 * k - 90 * exp(-k * 16), 14, 235); }
                else p = BRASS << 8 | (r > r0 + 3 ? 60 : s.hollow ? r < r0 + 1.6 ? 255 : 30 : 210);
                chambers[at + i] = p;
            }
        }

        /* One picture's mirrors into bank 0 or 1 of the tables by angle. */
        function mirrors(bank, t, s, free) {
            const slices = s.n * 2, spin = (s.spin || 0) / TAU * STEPS, slots = new Map([[0, free]]); fill(free, t, s); let used = free + 1;
            for (const w of s.wrong || []) if (w.late > 0 && !slots.has(w.late) && used < 4) { fill(used, t - w.late, {...s, ...w.as}); slots.set(w.late, used++); }
            for (let a = 0; a < STEPS; a++) {
                const q = ((a + spin) % STEPS + STEPS) % STEPS / STEPS * slices, id = floor(q), f = q - id, odd = id & 1, w = s.wrong?.find(v => v.slice === id), part = odd ? 1 - f : f, fold = part * PI / s.n + (w?.tilt || 0), i = bank * STEPS + a;
                LC[i] = round(cos(fold) * 4096); LS[i] = round(sin(fold) * 4096); LB[i] = (slots.get(w?.late || 0) ?? free) * CSIZE + (EDGE + round(w?.dv || 0)) * CW + EDGE + round(w?.du || 0); LL[i] = min(127, floor(part * 128)); LV[i] = s.hollow || w?.hollow ? 1 : 0; LK[i] = min(255, round(255 * (s.dim ?? 1) * (w?.light ?? 1) * (odd ? .84 : 1)));
            }
            return used;
        }
        /* s: n mirrors, spin (their slow turn), wrong: slices that fail [{slice, late (seconds), hollow, tilt, du, dv, light, as}], hollow: all of it is void,
           cx, cy (how far the middle is from its place), ship, crack 0..1; next, open: another picture that grows out of the middle, so many pixels wide */
        function paint(t, s) {
            if (!T) tables(); const {ang, rad, near, shaft, deep, fog, splinter, split} = T, pal = colors(s.drain || 0, s.cap ?? .2), used = mirrors(0, t, s, 0); let gate = 0;
            if (s.next && s.open > 0) { mirrors(1, t, {...s, wrong: null, ...s.next}, used); gate = round(s.open * 8); }
            for (let a = 0; a < STEPS; a++) HA[a] = round(30 + 16 * sin(a / STEPS * TAU * 3 + t * .21) + 14 * sin(a / STEPS * TAU * 2 - t * .13)); const breath = .5 + .5 * sin(t * 1.1); for (let r = 0; r < 256; r++) HR[r] = round(clamp(smooth((r - 14) / 120) * 90 + 34 * sin(r * .045 + t * .7) + 22 * breath, 0, 190) * (s.haze ?? 1));
            const crack = s.crack || 0, shown = floor(crack * 15); for (let i = 0; i < 15; i++) shift[i] = i < shown || crack >= 1 ? round((hash(i, 8) - .5) * 9) * BW + round((hash(i, 9) - .5) * 11) : 0;
            const scroll = floor(t * (s.sink ?? 14) + (s.start || 0)) & 255, lit = s.room > .5 ? 1 << 15 : 0, rear = round((s.rear ?? .5) * 256), cx = M + round(s.cx || 0), cy = M + round(s.cy || 0), far = -(round((s.cy || 0) * 1.4) * BW + round((s.cx || 0) * 1.4)), sx = W - round(s.ship.x), sy = H - round(s.ship.y);
            for (let y = 0, i = 0; y < H; y++) {
                const row = (y & 3) << 2; let b0 = (y + cy) * BW + cx, n = (y + sy) * W * 2 + sx;
                for (let x = 0; x < W; x++, i++, b0++, n++) {
                    const b = b0 + shift[splinter[i]], r = rad[b], bank = r < gate ? STEPS : 0, a = ang[b] + bank, dots = DITHER[row | x & 3]; let p = chambers[LB[a] + (r * LC[a] >> 15) + (r * LS[a] >> 15) * CW], k = LK[a] * near[n] >> 8, v;
                    if (gate && abs(r - gate) < 14) { p = (LV[a] ? HAZE : BRASS) << 8; v = (abs(r - gate) < 9 ? 220 : 30) + dots; }
                    else if (LV[a]) { const thing = p > 0xff && p >> 8 !== SHADE, h = HR[r >> 3] + HA[a & STEPS - 1]; v = !thing ? h + dots - 12 : (p === 0x4ff ? 150 : h * ((p >> 8 === BONE ? 1 : .06) + (p & 255) * .0012)) + dots - 16; p = HAZE << 8; } // there, a thing is only where the dark is darker
                    else {
                        if (p < 0x100 || p >> 8 === SHADE) { const q = b + far, u = rad[q] * LC[ang[q] + bank] >> 15; k = ((k * fog[u] >> 8) * rear >> 8) >> (p ? 1 : 0); p = shaft[lit | (deep[u] - scroll & 255) << 7 | LL[ang[q] + bank]]; }
                        v = ((p & 255) * k >> 8) + dots - 12;
                    }
                    if (shown) { const e = split[i]; if (e && (e > 100 ? e - 101 : e - 1) < shown) { if (e > 100) v -= 70; else { p = BONE << 8; v = 150 + dots; } } }
                    px[i] = pal[(p >> 8) << 3 | (v < 0 ? 0 : v > 255 ? 7 : v >> 5)];
                }
            }
            ctx.putImageData(image, 0, 0); return canvas;
        }
        return {paint, cut};
    }
    return {create, wear(on) { frost = on; }, KINDS, cut, S, INKS, SUITES, smooth, clamp, mix, hash};
});

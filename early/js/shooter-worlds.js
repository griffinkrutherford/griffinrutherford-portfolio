/*
 * The moving skies of the homepage shooter; the ones after the end come from shooter-dream-skies.js. Each one is painted like an old 256-colour screen: every pixel holds a
 * colour number, most of it looked up from maps made once, and a palette turns the numbers into colours at the end.
 * No sky colour is brighter than CAP, so shots and ships always stand out. Nothing is allocated while a frame is drawn.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-dream-skies.js'), require('./shooter-bonus.js'), require('./shooter-order.js'), [[require('./shooter-k1-stages.js'), () => require('./shooter-k1-skies.js')], [require('./shooter-k2-stages.js'), () => require('./shooter-k2-skies.js')], [require('./shooter-k4-stages.js'), () => require('./shooter-k4-skies.js')], [require('./shooter-k5-stages.js'), () => require('./shooter-k5-skies.js')]], require('./shooter-k3.js'), require('./shooter-x2.js'), () => require('./shooter-x2-skies.js'), () => require('./shooter-static-look.js')); else root.ShooterWorlds = make(root.ShooterDreamSkies, root.ShooterBonus, root.ShooterOrder, [[root.ShooterK1Stages, () => root.ShooterK1Skies], [root.ShooterK2Stages, () => root.ShooterK2Skies], [root.ShooterK4Stages, () => root.ShooterK4Skies], [root.ShooterK5Stages, () => root.ShooterK5Skies]], root.ShooterK3, root.ShooterX2, () => root.ShooterX2Skies, () => root.ShooterStaticLook);
})(typeof self !== 'undefined' ? self : this, function (after, bonus, order, packs, k3, x2, x2Skies, studio) {
    'use strict';

    const w = 180, h = 270, SIZE = w * h, TAU = Math.PI * 2;
    /* Relative luminance: most of the sky stays under WIDE, small lights under CAP. */
    const WIDE = 0.074, CAP = 0.112;
    const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

    /* ---------- Colour ---------- */
    const toLinear = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    const toGamma = v => v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
    const hex = s => [1, 3, 5].map(i => toLinear(parseInt(s.slice(i, i + 2), 16) / 255));
    const luminance = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const byte = v => Math.round(toGamma(clamp(v, 0, 1)) * 255);
    const pack = c => (255 << 24 | byte(c[2]) << 16 | byte(c[1]) << 8 | byte(c[0])) >>> 0;
    /* Fills pal[from .. from + count) with a smooth run through the stops, dimmed where it would pass the cap. */
    function ramp(pal, from, count, stops, cap = WIDE) {
        const colours = stops.map(s => typeof s === 'string' ? hex(s) : s);
        for (let i = 0; i < count; i++) {
            const at = i / Math.max(1, count - 1) * (colours.length - 1), k = Math.min(colours.length - 2, Math.floor(at)), f = at - k;
            const c = colours[k].map((v, j) => v + (colours[k + 1][j] - v) * f), y = luminance(c);
            pal[from + i] = pack(y > cap ? c.map(v => v * cap / y) : c);
        }
    }
    const mix = (p, q, f) => (255 << 24 | ((p >> 16 & 255) + ((q >> 16 & 255) - (p >> 16 & 255)) * f) << 16 | ((p >> 8 & 255) + ((q >> 8 & 255) - (p >> 8 & 255)) * f) << 8 | ((p & 255) + ((q & 255) - (p & 255)) * f)) >>> 0;

    /* ---------- Seeded chance and tiling noise ---------- */
    function random(seed) {
        let a = seed >>> 0;
        return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }
    /*
     * Some skies take longer to make than a frame lasts. Their makers are generators that stop for breath after every few rows (yield),
     * so that a world can be made in small slices while something else is shown: see ahead() below. whole() makes it in one go.
     */
    const whole = job => { let r = job.next(); while (!r.done) r = job.next(); return r.value; };
    /* 256 x 256 bytes of soft noise that tiles in both directions. */
    const noise = (seed, cells, octaves) => whole(noising(seed, cells, octaves));
    function* noising(seed, cells = 4, octaves = 3) {
        const next = random(seed), sum = new Float32Array(65536), out = new Uint8Array(65536);
        for (let o = 0, size = cells, gain = 1; o < octaves; o++, size *= 2, gain *= 0.5) {
            const grid = Float32Array.from({length: size * size}, next), step = 256 / size;
            for (let y = 0; y < 256; y++) {
                const gy = y / step, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy), r0 = y0 % size * size, r1 = (y0 + 1) % size * size;
                for (let x = 0; x < 256; x++) {
                    const gx = x / step, x0 = Math.floor(gx), fx = gx - x0, sx = fx * fx * (3 - 2 * fx), c0 = x0 % size, c1 = (x0 + 1) % size;
                    const top = grid[r0 + c0] + (grid[r0 + c1] - grid[r0 + c0]) * sx, low = grid[r1 + c0] + (grid[r1 + c1] - grid[r1 + c0]) * sx;
                    sum[y << 8 | x] += (top + (low - top) * sy) * gain;
                }
                if ((y & 15) === 15) yield;
            }
        }
        let lo = Infinity, hi = -Infinity;
        for (const v of sum) { if (v < lo) lo = v; if (v > hi) hi = v; }
        for (let i = 0; i < 65536; i++) out[i] = (sum[i] - lo) / (hi - lo) * 255;
        return out;
    }
    const BAYER = Uint8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
    const SIN = Float32Array.from({length: 1024}, (_, i) => Math.sin(i / 1024 * TAU));
    const wave = turns => SIN[Math.floor(turns * 1024) & 1023];

    /* Angle (0 to 255) and distance of every pixel in a square of side 2 x DISC, shared by everything round. */
    const DISC = 72, SIDE = DISC * 2;
    let discAngle, discRadius;
    function makeDisc() {
        if (discAngle) return;
        discAngle = new Uint8Array(SIDE * SIDE); discRadius = new Uint8Array(SIDE * SIDE);
        for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
            const dx = x - DISC + 0.5, dy = y - DISC + 0.5;
            discAngle[y * SIDE + x] = Math.floor(Math.atan2(dy, dx) / TAU * 256) & 255;
            discRadius[y * SIDE + x] = Math.hypot(dx, dy);
        }
    }

    /*
     * ---------- The skies ----------
     * Each maker returns {pal, paint(ix, t, live)}. ix is one byte per pixel. live: s how far the sky has scrolled, beat 1 on
     * the beat and fading, open 0..1 how far the world has woken up, ship 0..1, move 0 when the visitor asked for less motion.
     */

    /* 1. A rock pool at night. Light ripples on the water, and moons swim in it like jellyfish. */
    function moonpool(seed) {
        const pal = new Uint32Array(256), a = noise(seed + 1, 6, 2), b = noise(seed + 2, 6, 2), next = random(seed + 3);
        ramp(pal, 0, 64, ['#0c1260', '#0e2580', '#1240a0', '#1c7ab8', '#6fe9e0'], 0.076);
        ramp(pal, 64, 64, ['#083a66', '#0a4c7c', '#0c6090', '#139aa0', '#a0ffe0'], 0.076);
        ramp(pal, 128, 64, ['#2c1070', '#431688', '#6a22a0', '#b0409f', '#ffb0c0'], 0.076);
        ramp(pal, 192, 32, ['#2c1a66', '#6a3494', '#94467e', '#a85a5c', '#f2a65a'], CAP);
        ramp(pal, 224, 32, ['#0e2a66', '#1c5088', '#1f6a92', '#4fc0c8'], CAP);
        const moons = Array.from({length: 5}, (_, i) => ({x: (0.08 + 0.21 * i + next() * 0.06) * w, r: 11 + next() * 12, y: (i * 0.37 % 1) * (h + 120), v: 0.25 + next() * 0.4, p: next(), bank: i % 2 ? 224 : 192}));
        return {pal, paint(ix, t, live) {
            const ay = 25600000 - Math.floor(live.s * 0.8), ax = Math.floor(20 * wave(t * 0.02)) + 256, by = 25600000 - Math.floor(live.s * 1.25), bx = Math.floor(t * 5);
            for (let y = 0, i = 0; y < h; y++) {
                const ra = (y + ay & 255) << 8, rb = (y + by & 255) << 8, depth = 36 - y / h * 34 + 4 * wave(y / 200 + t * 0.06), row = (y & 3) << 2;
                for (let x = 0; x < w; x++, i++) {
                    let d = a[ra | x + ax & 255] - b[rb | x + bx & 255];
                    if (d < 0) d = -d;
                    const c = d > 60 ? 0 : 60 - d, dither = BAYER[row | x & 3];
                    ix[i] = (c * c * c >> 12) + (depth + dither > 36 ? 128 : depth + dither > 17 ? 0 : 64);
                }
            }
            for (let m = 0; m < moons.length; m++) {
                const o = moons[m], r = o.r, cy = (o.y + live.s * o.v) % (h + 120) - 60, pump = wave(t * 0.45 + o.p), cx = o.x + 7 * wave(t * 0.04 + o.p), rx = r * (1 + 0.1 * pump);
                for (let y = Math.max(0, Math.floor(cy - r)), end = Math.min(h, cy + r * 2.5); y < end; y++) {
                    const v = (y - cy) / r;
                    if (v < 0.3) {
                        const half = rx * Math.sqrt(Math.max(0, 1 - v * v)), to = Math.min(w, cx + half);
                        for (let x = Math.max(0, Math.ceil(cx - half)); x < to; x++) {
                            const u = (x - cx) / rx, e = u * u + v * v;
                            ix[y * w + x] = o.bank + clamp(19 - 10 * (u + v) - e * 9 + BAYER[(y & 3) << 2 | x & 3] * 0.35 + (e > 0.86 ? 7 : 0), 0, 31);
                        }
                    } else for (let k = -2; k <= 2; k++) {
                        if (v > 2.4 - Math.abs(k) * 0.4) continue;
                        const x = Math.round(cx + k * rx * 0.4 + v * 2.4 * wave(v * 0.5 - t * 0.45 + k * 0.17));
                        if (x >= 0 && x < w) ix[y * w + x] = o.bank + clamp(21 - v * 7, 0, 31);
                    }
                }
            }
        }};
    }

    /* 2. A pier at closing time: a candy sunburst, wheels that are gears, strings of bulbs that chase each other on the beat. */
    function pier(seed) {
        makeDisc();
        const pal = new Uint32Array(256), angle = new Uint8Array(SIZE), far = new Uint8Array(SIZE), next = random(seed);
        ramp(pal, 0, 32, ['#1c0832', '#4a1050', '#8a1a58', '#b8304a']);
        ramp(pal, 32, 32, ['#0c0a30', '#1b1460', '#1d2a80', '#2456a0']);
        ramp(pal, 64, 32, ['#1a0826', '#4a1a3a', '#8a4428', '#e09a3a'], 0.087);
        ramp(pal, 96, 32, ['#0a0c2c', '#123a6a', '#1a6684', '#5fd8d8'], 0.087);
        ramp(pal, 128, 8, ['#4a2420', '#e0a84a'], CAP); ramp(pal, 136, 8, ['#10304a', '#6fd6ee'], CAP);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const dx = x - w / 2 + 0.5, dy = y - h * 0.4 + 0.5, r = Math.hypot(dx, dy);
            angle[y * w + x] = Math.floor(Math.atan2(dy, dx) / TAU * 256 + 10 * Math.sin(r / 24)) & 255;
            far[y * w + x] = Math.min(29, r * 0.17 + BAYER[(y & 3) << 2 | x & 3] / 16);
        }
        const wheels = [{x: 14, y: 40, r: 44, teeth: 12, bank: 64, turn: 6}, {x: 172, y: 132, r: 56, teeth: 16, bank: 96, turn: -4.5}, {x: 34, y: 232, r: 34, teeth: 9, bank: 64, turn: 8}];
        const strings = Array.from({length: 4}, (_, i) => ({y: i * 76, sag: 12 + next() * 12, shift: Math.floor(next() * 40)}));
        return {pal, paint(ix, t, live) {
            const spin = Math.floor(t * 6);
            for (let i = 0; i < SIZE; i++) {
                const s = angle[i] + spin & 31, d = far[i];
                ix[i] = (s < 16 ? 30 : 62) - (s & 15 && (s & 15) > 1 ? d : Math.min(30, d + 7));
            }
            for (let k = 0; k < wheels.length; k++) {
                const g = wheels[k], gy = Math.floor(g.y + 4 * wave(t * 0.05 + k * 0.3)), rot = Math.floor(t * g.turn) & 255;
                for (let y = Math.max(0, gy - g.r - 6), y1 = Math.min(h, gy + g.r + 6); y < y1; y++) for (let x = Math.max(0, g.x - g.r - 6), x1 = Math.min(w, g.x + g.r + 6), m = (y - gy + DISC) * SIDE + x - g.x + DISC; x < x1; x++, m++) {
                    const r = discRadius[m], an = discAngle[m] + rot & 255, edge = g.r + ((an * g.teeth & 255) < 128 ? 5 : 0);
                    if (r > edge) continue;
                    const inner = g.r - 7, hub = g.r * 0.26 | 0, spoke = an * 6 & 255;
                    if (r < inner && r > hub && spoke > 30) continue;
                    const sheen = SIN[(discAngle[m] + 96 & 255) << 2] * 7;
                    ix[y * w + x] = g.bank + clamp(12 + sheen + (r > edge - 2 ? 10 : r === inner || r === hub ? -6 : 0) + (r < hub - 4 ? -7 : 0), 1, 31);
                }
            }
            const chase = Math.floor(live.count);
            for (let k = 0; k < strings.length; k++) {
                const s = strings[k], base = (s.y + live.s * 0.5) % (h + 34) - 28;
                for (let x = 0; x < w; x++) {
                    const at = x + s.shift, u = (at % 60) / 30 - 1, y = Math.floor(base + s.sag * (1 - u * u));
                    if (y < 0 || y >= h - 4) continue;
                    ix[y * w + x] = 64;
                    if (at % 10 !== 5 || x < 1 || x > w - 2) continue;
                    const lit = (Math.floor(at / 10) + chase & 3) === 0, c = (k & 1 ? 136 : 128) + (lit ? 5 + Math.round(live.beat * 2) : 2), i = (y + 2) * w + x;
                    ix[i - w] = ix[i] = ix[i + w] = ix[i - 1] = ix[i + 1] = c;
                }
            }
        }};
    }

    /* 3. A shaft lined with books that has no floor. The letters have let go of the pages and drift upwards. */
    const GLYPHS = ['.#.#.####.##.#', '##.#.###.#.###.', '.###..#..#...##', '##.#.##.##.###.', '####..##.#..###', '#.##.####.##.#', '###.#..#..#.###', '#.##.##.##.#.#.', '###..#.#.#..###', '.#.#.##.##.#.#.'];
    function library(seed) {
        const pal = new Uint32Array(256), next = random(seed), W = w + 48, H = h + 48;
        const depth = new Uint8Array(W * H), along = new Uint8Array(W * H), shade = new Uint8Array(W * H), books = new Uint8Array(65536);
        const inks = [['#6a1c3a', '#d8485a'], ['#1c2a76', '#4a6fe0'], ['#0f4a4a', '#2fa08a'], ['#5a3a16', '#d99a3a'], ['#3a1c76', '#8a58e0'], ['#26203e', '#7a6aa0'], ['#6a2416', '#d8623a']];
        /* Eight steps of darkness for each of 32 texture colours. */
        for (let s = 0; s < 8; s++) {
            const f = (s / 7) ** 1.7, tint = c => hex(c).map((v, j) => v * f + [0.004, 0.002, 0.014][j]);
            inks.forEach((ink, k) => ramp(pal, s * 32 + k * 4, 4, ink.map(tint), 0.055));
            ramp(pal, s * 32 + 28, 4, [tint('#170d20'), tint('#7a5a3a')], 0.055);
        }
        for (let shelf = 0; shelf < 16; shelf++) for (let u = 0; u < 256;) {
            const wide = Math.min(256 - u, 3 + Math.floor(next() * 5)), ink = Math.floor(next() * inks.length), tall = 10 + Math.floor(next() * 5), gap = next() < 0.06, band = 4 + Math.floor(next() * 4);
            for (let k = 0; k < wide; k++, u++) for (let v = 0; v < 16; v++) {
                let c = 28;
                if (v < 2) c = v ? 29 : 31;
                else if (!gap && v < tall + 1) c = ink * 4 + (k === wide - 1 ? 0 : v === band || v === band + 5 || k === 0 ? 3 : 1 + (k < 3 ? 1 : 0));
                books[(shelf << 4 | v) << 8 | u] = c;
            }
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const dx = (x - W / 2 + 0.5) / w, dy = (y - H / 2 + 0.5) / h, side = Math.abs(dx) > Math.abs(dy), m = Math.max(Math.abs(dx), Math.abs(dy)), i = y * W + x;
            depth[i] = Math.floor(34 / (m + 0.01)) & 255;
            along[i] = Math.floor(((side ? dy : dx) / m + 1) * 32 + (side ? dx < 0 ? 0 : 128 : dy < 0 ? 64 : 192)) & 255;
            shade[i] = clamp((m - 0.02) * 2.3, 0, 1) * 7 * 16;
        }
        const letters = Array.from({length: 30}, () => ({x: next() * w, y: next() * (h + 20), v: 0.3 + next() * 0.8, g: Math.floor(next() * GLYPHS.length), p: next(), c: Math.floor(next() * 6)}));
        const bits = GLYPHS.map(g => Uint8Array.from({length: 15}, (_, i) => g[i] === '#' ? 1 : 0));
        return {pal, paint(ix, t, live) {
            const ox = Math.floor(24 + clamp(12 * wave(t * 0.03) + (0.5 - live.ship) * 18, -23, 23)), oy = Math.floor(24 + 14 * wave(t * 0.021 + 0.2)), go = Math.floor(live.s * 0.7), roll = Math.floor(t * 1.5);
            for (let y = 0, i = 0; y < h; y++) {
                let m = (y + oy) * W + ox; const row = (y & 3) << 2;
                for (let x = 0; x < w; x++, i++, m++) {
                    const s = shade[m] + BAYER[row | x & 3] >> 4;
                    ix[i] = (s > 7 ? 7 : s) << 5 | books[(along[m] + roll & 255) << 8 | depth[m] + go & 255];
                }
            }
            for (let k = 0; k < letters.length; k++) {
                const l = letters[k], y0 = Math.floor(h + 8 - (l.y + live.s * l.v) % (h + 20)), x0 = Math.floor(l.x + 6 * wave(t * 0.09 + l.p)), g = bits[l.g];
                for (let j = 0; j < 15; j++) if (g[j]) { const x = x0 + j % 3, y = y0 + (j / 3 | 0); if (x >= 0 && x < w && y >= 0 && y < h) ix[y * w + x] = 224 | l.c * 4 + 3; }
            }
        }};
    }

    /* 4. Petals that never stop unfolding, and between them eyes. They open on the beat and look at the ship. */
    function garden(seed) {
        const pal = new Uint32Array(256), petal = new Uint8Array(SIZE), next = random(seed), run = new Uint32Array(192), cy = h * 0.42;
        /* Flat petals with a dark rim, the way they would be cut from paper. */
        const cuts = ['#0f2a3a', '#0d3a38', '#12503a', '#1d6636', '#357a30', '#2a1450', '#4a1a5e', '#7a2272', '#a82c80', '#6a1c66', '#3a1452', '#1a1040'], one = new Uint32Array(2);
        for (let k = 0; k < 192; k++) { const c = hex(cuts[k >> 4]), f = (k & 15) < 2 ? 0.35 : 0.72 + (k & 15) * 0.02; ramp(one, 0, 2, [c.map(v => v * f), c], 0.066); run[k] = one[0]; }
        ramp(pal, 192, 16, ['#1a0a2e', '#4a2a6a', '#a99ac8', '#d8d0ea'], 0.108);
        ramp(pal, 208, 16, ['#1c4a10', '#4f9a2a', '#c8ff6b'], CAP);
        ramp(pal, 224, 8, ['#08040f', '#2a0a35', '#7a2a7a'], 0.05);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const dx = x - w / 2 + 0.5, dy = y - cy + 0.5, l = Math.log(Math.hypot(dx, dy) + 14) * 58, th = Math.atan2(dy, dx) / TAU * 9 + 9;
            const leaf = Math.abs((th + (Math.floor(l / 24) & 1) * 0.5) % 1 * 2 - 1);
            petal[y * w + x] = Math.floor(l * 1.7 + 30 * Math.sqrt(1 - leaf * leaf * 0.98) + 10 * leaf) % 192;
        }
        const eyes = [];
        for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) eyes.push({x: c * 60 + (r & 1) * 30 - 6 + next() * 10, y: r * 46 + next() * 8, r: 10 + Math.floor(next() * 8), p: next()});
        return {pal, paint(ix, t, live) {
            const flow = Math.floor(t * 11);
            for (let k = 0; k < 192; k++) pal[k] = run[(k + 1920000 - flow) % 192];
            ix.set(petal);
            const tx = live.ship * w, ty = live.view?.shipY ?? 246;
            for (let k = 0; k < eyes.length; k++) {
                const e = eyes[k], ey = Math.floor((e.y + live.s * 0.4) % 322 - 26), ex = Math.floor(e.x + 4 * wave(t * 0.05 + e.p)), rx = e.r;
                const want = clamp(0.9 * wave(t * 0.06 + e.p) + 0.1 + live.open * 0.7 + live.beat * 0.3, 0, 1), ry = rx * 0.64 * want;
                const dx = tx - ex, dy = ty - ey, d = Math.sqrt(dx * dx + dy * dy) || 1, ax = dx / d * rx * 0.36, ay = dy / d * rx * 0.2, iris = rx * 0.44, pupil = rx * (0.17 + 0.06 * live.beat);
                for (let y = -Math.ceil(rx * 0.7); y <= rx * 0.7; y++) {
                    const py = ey + y; if (py < 0 || py >= h) continue;
                    for (let x = -rx; x <= rx; x++) {
                        const px = ex + x; if (px < 0 || px >= w) continue;
                        const u = x / rx, arch = 1 - u * u, lid = arch * ry, socket = arch * rx * 0.7, up = Math.abs(y), i = py * w + px;
                        if (up > socket) continue;
                        if (up > lid) { ix[i] = up > socket - 1.3 ? 230 : 226 + (y < 0 ? 2 : 0); continue; }
                        const p = x - ax, q = y - ay, r = Math.sqrt(p * p + q * q);
                        ix[i] = r < pupil ? 224 : r < iris ? 208 + clamp(4 + (iris - r) * 1.2 + (q > 0 ? 4 : 0), 0, 15) : up > lid - 1.2 ? 193 : 192 + clamp(11 - (y < 0 ? 4 : 0) - Math.abs(u) * 5, 2, 15);
                    }
                }
            }
        }};
    }

    /* 5. Stairs drawn so that floor, wall and ceiling keep changing places. Behind the arches it is all the other way up. */
    function cathedral() {
        makeDisc();
        const pal = new Uint32Array(256), tile = new Uint8Array(32 * 48), mask = new Uint8Array(144 * w);
        for (let y = 0; y < 48; y++) for (let x = 0; x < 32; x++) for (let r = Math.floor(y / 24) - 1; r <= Math.floor(y / 24); r++) {
            /* Cubes seen from a corner. Each face carries the edges of three or four steps. */
            const u = (x + (r & 1) * 16) % 32, v = y - r * 24, d = Math.abs(u - 15.5) / 2, e = Math.abs(v - 7.5);
            let face = -1, step = 0;
            if (d + e < 8) { face = 0; step = Math.floor((u - 15.5) / 2 + v - 7.5 + 32); }
            else if (v >= 8 - d && v < 32 - d && v > 7) { face = u < 16 ? 1 : 2; step = Math.floor(v + d + 64); }
            if (face >= 0) tile[y * 32 + x] = face * 8 + ((step & 3) === 0 ? 7 : (step & 3) === 3 ? 1 : 3 + (step >> 2 & 1));
        }
        for (let y = 0; y < 144; y++) for (let x = 0; x < w; x++) {
            const u = Math.abs((x + 78) % 112 - 56 + 0.5), arch = (wide, top) => u < wide && y > top && y < 124 + (wide > 24 ? 4 : 0) && (y > top + 38 || Math.hypot(u + 24, y - top - 40) < wide + 24);
            mask[y * w + x] = arch(24, 24) ? 1 : arch(26, 21) ? 3 : arch(29, 17) ? 2 : 0;
        }
        const near = [], away = [], blank = () => new Uint32Array(8);
        [['#2c2e7a', '#6a7ae0'], ['#181b50', '#3f45a4'], ['#0b0d2c', '#262866']].forEach((c, k) => ramp(near[k] = blank(), 0, 8, c));
        [['#7a2a4a', '#f07a5a'], ['#4a184e', '#a83a6a'], ['#1e0a2c', '#5a1c50']].forEach((c, k) => ramp(away[k] = blank(), 0, 8, c));
        ramp(pal, 48, 8, ['#0a0614', '#3a2a3e', '#b08a52'], 0.079);
        ['#e8486a', '#3a7af0', '#e8a83a', '#2fb88a', '#8a4af0', '#e8653a'].forEach((c, k) => ramp(pal, 64 + k * 8, 8, ['#0c0818', c], 0.079));
        return {pal, paint(ix, t, live) {
            /* Light moves from face to face, so the same drawing is read a different way up. */
            const turn = t * 0.085, whole = Math.floor(turn), part = clamp((turn - whole) * 2.6 - 1.6, 0, 1);
            for (let f = 0; f < 3; f++) for (let k = 0; k < 8; k++) {
                pal[f * 8 + k] = mix(near[(f + whole) % 3][k], near[(f + whole + 1) % 3][k], part);
                pal[24 + f * 8 + k] = mix(away[(f + 2 * whole) % 3][k], away[(f + 2 * whole + 2) % 3][k], part);
            }
            const ny = 9600000 - Math.floor(live.s * 0.7), nx = Math.floor(t * 4), ay = Math.floor(live.s * 0.5), ax = 6400000 - Math.floor(t * 9), arch = Math.floor(live.s * 0.35) % 144;
            for (let y = 0, i = 0; y < h; y++) {
                const a = (y + ny) % 48 * 32, b = (47 - (y + ay) % 48) * 32; let m = (y - arch + 144) % 144 * w;
                for (let x = 0; x < w; x++, i++, m++) {
                    const k = mask[m];
                    ix[i] = k === 0 ? tile[a + (x + nx & 31)] : k === 1 ? 24 + tile[b + (x + ax & 31)] : k === 3 ? 54 : 49;
                }
            }
            /* The rose window: rings of coloured glass that turn against each other. */
            const gx = w / 2, gy = Math.floor(h * 0.3 + 4 * wave(t * 0.04)), R = 44;
            for (let y = gy - R; y < gy + R; y++) for (let x = gx - R, m = (y - gy + DISC) * SIDE + DISC - R; x < gx + R; x++, m++) {
                const r = discRadius[m]; if (r >= R) continue;
                const ring = r < 9 ? 0 : r < 21 ? 1 : r < 33 ? 2 : 3, an = (discAngle[m] + (ring & 1 ? 1 : -1) * Math.floor(t * (3 + ring)) & 255) * (4 + ring * 4), cell = an >> 8, edge = an & 255;
                ix[y * w + x] = r > R - 3 ? 54 : r === 9 || r === 21 || r === 33 || ring && edge < 42 - ring * 4 ? 48 : 64 + (cell + ring * 2) % 6 * 8 + clamp(3 + (edge >> 6) + live.beat, 0, 7);
            }
        }};
    }

    /* 6. The sky has a seam, and something has been sewing it shut. Behind it is another sky, which is awake. */
    function seam(seed) {
        const pal = new Uint32Array(256), threads = noise(seed + 5, 4, 3), rough = noise(seed + 9, 4, 4), swirl = new Uint8Array(SIZE), run = new Uint32Array(128);
        ramp(pal, 0, 64, ['#07041a', '#0d0828', '#1a0f48', '#33186e', '#6a42aa']);
        ramp(run, 0, 128, ['#08282e', '#0f6a62', '#23a888', '#5a3a8a', '#c03a88', '#6a1c5e', '#1c1048', '#08282e']);
        ramp(pal, 192, 16, ['#3a1a5a', '#c05a9a', '#ffd0ea'], CAP); ramp(pal, 208, 8, ['#4a3a6a', '#b9aad8'], CAP); ramp(pal, 216, 16, ['#010a0c', '#0a3a3a', '#4affc8'], 0.078);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const dx = x - w / 2 + 0.5, dy = (y - h * 0.38) * 0.8, r = Math.hypot(dx, dy);
            swirl[y * w + x] = Math.floor(Math.log(r + 6) * 64 + Math.atan2(dy, dx) / TAU * 256 + 12 * Math.sin(r / 9)) & 127;
        }
        return {pal, paint(ix, t, live) {
            const flow = Math.floor(t * 13), ty = Math.floor(live.s * 0.45), wide = 8 + live.open * 22 + 3 * wave(t * 0.09) + 2.5 * live.beat;
            for (let k = 0; k < 128; k++) pal[64 + k] = run[k + flow & 127];
            /* Something round goes by on the far side. */
            const ox = w / 2 + 30 * wave(t * 0.031), oy = h * 0.4 + h * 0.34 * wave(t * 0.023 + 0.3);
            for (let y = 0, i = 0; y < h; y++) {
                const mid = w / 2 + 14 * wave(y / 260 + t * 0.02), taper = 7 + SIN[Math.floor((y + 20) / (h + 40) * 512)] * wide, torn = (y - ty & 255) << 8;
                const a = Math.floor(mid - taper + (rough[torn | 90] - 128) * 0.1), b = Math.floor(mid + taper + (rough[torn | 200] - 128) * 0.1), row = (y - (ty >> 1) & 255) << 8, dy = (y - oy) * (y - oy);
                for (let x = 0; x < w; x++, i++) {
                    if (x > a && x < b) {
                        const e = Math.min(x - a, b - x), dx = x - ox, q = dx * dx + dy;
                        ix[i] = e < 4 ? 209 - e * 4 : q < 1444 ? q < 130 ? 216 : 217 + clamp((Math.sqrt(q) - 11) * 0.55 - (q > 900 ? (q - 900) * 0.022 : 0), 0, 14) : 64 + swirl[i];
                    } else {
                        /* The threads of this sky are drawn in towards the tear. */
                        const gap = x <= a ? a - x : x - b, pull = 900 / (gap + 12) | 0, n = threads[row | x + (x <= a ? pull : -pull) & 255], k = n * 3 & 63, near = gap < 40 ? (40 - gap) * 0.4 : 0;
                        ix[i] = clamp((k < 4 ? 44 : k < 8 ? 26 : 8 + (n >> 5)) + near - (gap >> 3), 0, 63);
                    }
                }
            }
            /* The stitches. They let go one after another as the world wakes. */
            for (let s = 0; s < 10; s++) {
                if ((s * 7 + 3) % 10 < live.open * 9) continue;
                const y0 = s * 27 + 8, mid = w / 2 + 14 * wave(y0 / 260 + t * 0.02), reach = 24 + (s & 1) * 6;
                for (let x = -reach; x <= reach; x++) {
                    const i = Math.floor(y0 + x * (s & 1 ? 0.22 : -0.22) + 2 * wave(x / 90 + 0.25)) * w + Math.floor(mid + x);
                    ix[i] = 214; ix[i + w] = 208;
                }
            }
        }};
    }

    /* 7. All six skies, folded into rings round the thing that was behind them. */
    function behind(seed) {
        const pal = new Uint32Array(256), next = random(seed), W = w + 32, H = h + 32, ring = new Uint8Array(W * H), round = new Uint8Array(W * H), dark = new Uint8Array(W * H), art = new Uint8Array(65536), n = noise(seed + 4, 8, 2), m = noise(seed + 6, 8, 2);
        [['#0d1a55', '#1c67a6', '#6fe9e0'], ['#4a1050', '#b82a50', '#ffb63d'], ['#3a1c2a', '#8a4a3a', '#e7c38a'], ['#0f3a34', '#3a8a2e', '#ff7fd1'], ['#171a48', '#5a68c8', '#e0a03a'], ['#170d3e', '#5a3a9a', '#7dffd6']].forEach((c, k) => ramp(pal, k * 40, 40, ['#04020c', ...c]));
        ramp(pal, 240, 12, ['#05030e', '#1a1246', '#6f66d6', '#c8c4ff'], CAP); pal[252] = pack(hex('#02010a'));
        for (let y = 0; y < 256; y++) {
            const band = Math.floor(y / 256 * 6), v = y - band * 256 / 6, edge = Math.min(v, 42.6 - v);
            for (let x = 0; x < 256; x++) {
                let c;
                if (band === 0) c = 8 + Math.max(0, 28 - Math.abs(n[y << 8 | x] - m[y << 8 | x]));
                else if (band === 1) c = (x + (v >> 1) & 31) < 16 ? 26 : (x & 7) < 2 && Math.floor(v) % 14 < 3 ? 39 : 10;
                else if (band === 2) c = v % 14 < 1.5 ? 4 : (x & 7) === 0 ? 5 : 10 + ((x >> 3) * 37 + Math.floor(v / 14) * 11) % 24;
                else if (band === 3) { const q = Math.hypot(Math.abs((x & 31) - 15.5) / 13, (v - 21) / 21); c = q < 0.2 ? 2 : q < 0.45 ? 38 : q < 0.95 ? 14 + (1 - q) * 16 : 6; }
                else if (band === 4) c = (v & 7) < 1 ? 36 : ((x & 15) + (v >> 3 & 1) * 8 & 15) < 8 ? 24 - (v & 7) : 9;
                else { const k = n[y << 8 | x] * 4 & 63; c = k < 10 ? 36 : 6 + (k >> 4); }
                art[y << 8 | x] = band * 40 + clamp(edge < 1.5 ? 1 : edge < 3 ? c * 0.6 : c, 0, 39);
            }
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const dx = x - W / 2 + 0.5, dy = y - 16 - h * 0.36, r = Math.hypot(dx, dy * 0.94), i = y * W + x;
            ring[i] = Math.floor(Math.log(r + 8) * 110) & 255; round[i] = Math.floor(Math.atan2(dy, dx) / TAU * 256) & 255; dark[i] = Math.min(255, r);
        }
        const dust = Uint8Array.from({length: 65536}, () => next() * 256), turn = new Int32Array(6), motes = Array.from({length: 40}, () => ({a: next(), r: next(), v: 0.03 + next() * 0.05}));
        /* In the last fight the rings have eyes too: shut from its third part on, open in the fourth. When it falls, they close. */
        const EYES = [[18, 172, 11], [58, 190, 9], [121, 180, 10], [163, 204, 12], [33, 226, 13], [87, 240, 10], [139, 250, 11], [8, 262, 9], [170, 160, 8], [13, 38, 9], [167, 40, 10]]; let seen = 0, was = 0;
        function stare(ix, t, live) {
            const phase = live.view.bossPhase, want = phase > 2 ? 2 : phase > 1 ? 1 : 0, dt = clamp(t - was, 0, 0.1); was = t; seen = live.move ? seen + clamp(want - seen, -dt * 0.8, dt * 0.8) : want;
            if (seen > 0) EYES.forEach(([ex, ey, wide], k) => {
                const far = Math.floor(wide * Math.min(1, seen)), open = Math.max(0, seen - 1) * (live.move && (t * 0.17 + k * 0.29) % 1 < 0.03 ? 0.2 : 1), look = clamp((live.ship * w - ex) / 40, -1, 1) * wide * 0.3;
                for (let u = -far; u <= far; u++) { const x = ex + u, tall = Math.round((1 - (u / wide) ** 2) * wide * 0.5 * open); if (x < 0 || x >= w) continue; for (let v = -tall - 1; v <= tall + 1; v++) if (ey + v < h) ix[(ey + v) * w + x] = Math.abs(v) > tall ? 246 : Math.hypot(u - look, v) < wide * 0.22 ? 252 : Math.hypot(u - look, v) < wide * 0.42 ? 249 : 244; }
            });
        }
        return {pal, paint(ix, t, live) {
            const go = 25600000 - Math.floor(t * 10), lean = clamp((live.ship - 0.5) * 20, -15, 15), ox = Math.floor(16 - lean), oy = Math.floor(16 + 4 * wave(t * 0.05)), cy = h * 0.36;
            for (let k = 0; k < 6; k++) turn[k] = Math.floor(t * (k & 1 ? 5 : -4) * (1 + k * 0.12)) & 255;
            const pupil = 24 + 2 * wave(t * 0.11) - 2 * live.beat + live.final * 8;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0, k = (y + oy) * W + ox; x < w; x++, i++, k++) {
                const r = dark[k];
                if (r < pupil) { ix[i] = r > pupil - 2 ? 245 : 252; continue; }
                const row = (ring[k] + go & 255) << 8;
                ix[i] = art[row | round[k] + turn[(row >> 8) * 6 >> 8] & 255];
            }
            if (live.final) stare(ix, t, live);
            /* The lids: nearly shut when the world starts, wide open for the last fight. */
            if (!live.final) for (let x = 0; x < w; x++) {
                const u = (x - w / 2) / (w * 0.62), tall = 10 + live.open * live.open * h * 0.62, lid = (1 - u * u) * tall, top = Math.floor(cy - lid), end = Math.floor(cy + lid);
                for (let y = 0; y < top && y < h; y++) { const d = top - y; ix[y * w + x] = d < 2 ? 246 : d < 5 ? 243 : dust[y & 255 | (x & 255) << 8] > 251 ? 245 : d < 30 && BAYER[(y & 3) << 2 | x & 3] > d >> 1 ? 242 : 240; }
                for (let y = Math.max(0, end); y < h; y++) { const d = y - end; ix[y * w + x] = d < 2 ? 246 : d < 5 ? 243 : dust[y & 255 | (x & 255) << 8] > 251 ? 245 : d < 30 && BAYER[(y & 3) << 2 | x & 3] > d >> 1 ? 242 : 240; }
            }
            for (let k = 0; k < motes.length; k++) {
                const o = motes[k], r = (1 - (o.r + t * o.v) % 1) * h * 0.8 + pupil * 0.7, x = Math.floor(w / 2 + lean + r * wave(o.a + r / 700 + 0.25)), y = Math.floor(cy + r * wave(o.a + r / 700));
                if (x >= 0 && x < w && y >= 0 && y < h) ix[y * w + x] = 248;
            }
        }};
    }

    /* Two faint stars that never scroll. They are at the same place in every world, and a little brighter in each. */
    const WATCH = new Uint32Array(9); ramp(WATCH, 0, 9, ['#3a3a6a', '#a8a8e0', '#ffffff'], CAP);
    const EYE_Y = Math.floor(h * 0.36), EYE_X = 26;
    function watchers(ix, pal, index, t, live) {
        const shut = live.move && (t * 0.13 + index * 0.31) % 1 < 0.03;
        pal[254] = WATCH[index]; pal[255] = WATCH[index + 2];
        for (let s = -1; s <= 1; s += 2) {
            const i = EYE_Y * w + w / 2 + s * EYE_X;
            if (shut) { ix[i - 1] = ix[i] = ix[i + 1] = 254; continue; }
            ix[i] = 255; ix[i - 1] = ix[i + 1] = ix[i - w] = ix[i + w] = 254;
            if (index > 3) ix[i - 2] = ix[i + 2] = ix[i - 2 * w] = ix[i + 2 * w] = 254;
        }
    }

    /* Bends the picture along a circle: the pixels there are swapped for the ones a little further out. */
    function bend(pixels, cx, cy, radius, power) {
        const steps = Math.floor(radius * 6.6), push = 1 + power * 5;
        for (let s = 0; s < steps; s++) {
            const f = s / steps, c = wave(f + 0.25), d = wave(f), x = Math.floor(cx + c * radius), y = Math.floor(cy + d * radius), x2 = Math.floor(cx + c * (radius + push)), y2 = Math.floor(cy + d * (radius + push));
            if (x < 0 || y < 0 || x >= w || y >= h || x2 < 0 || y2 < 0 || x2 >= w || y2 >= h) continue;
            const p = pixels[y2 * w + x2], r = p & 255, g = p >> 8 & 255, k = r * r * 0.21 + g * g * 0.72 + (p >> 16 & 255) * (p >> 16 & 255) * 0.07 < 4200 ? 1 + power * 0.16 : 1;
            pixels[y * w + x] = (255 << 24 | Math.min(255, (p >> 16 & 255) * k) << 16 | (p >> 8 & 255) * k << 8 | Math.min(255, (p & 255) * k)) >>> 0;
        }
    }

    /* Joins a sky to the engine. `paint` fills a plain array of pixels, so tests can look at it without a canvas. */
    function world(index, make, facts) {
        const id = facts.id || `w${index + 1}`;
        let sky = null, job = null, ix = null, image = null, own = null, turn = 0, last = -1, now = 0, quiet = false;
        const live = {s: 0, beat: 0, count: 0, open: 0.2, ship: 0.5, move: 1, final: 0, view: null}, rings = Array.from({length: 6}, () => ({x: 0, y: 0, at: -9, big: 1}));
        const start = () => { const made = make((facts.seed ?? index) * 977 + 88); return typeof made.next === 'function' ? made : {next: () => ({done: true, value: made})}; }, finish = made => { sky = made; job = null; ix = new Uint8Array(SIZE); };
        const build = () => { if (!sky) finish(whole(job || start())); };
        /*
         * Makes the sky before it is needed, for at most ms milliseconds a call; says true when it is done. Call it once a frame while
         * nobody has to steer. Whoever forgets it loses nothing: what is missing is made when the world is entered.
         */
        function ahead(ms = 5) {
            if (sky) return true; job = job || start(); const end = performance.now() + ms;
            do { const r = job.next(); if (r.done) { finish(r.value); return true; } } while (performance.now() < end); return false;
        }
        function paint(pixels, t, intensity, view) {
            build();
            const calm = !!view.calm, first = t < last || t - last > 1; last = now = t; quiet = calm;
            const ship = view.ship == null ? 0.5 : view.ship / w, beat = view.beat || 0, part = beat - Math.floor(beat);
            live.move = calm ? 0 : 1; live.final = view.final ? 1 : 0; live.count = calm ? 0 : beat; live.beat = calm ? 0 : (1 - part) * (1 - part);
            live.s = calm ? 40 + t * 3 : 40 + (view.scroll || 0);
            live.open = first || calm ? intensity : live.open + (intensity - live.open) * 0.06; live.ship = calm ? 0.5 : first ? ship : live.ship + (ship - live.ship) * 0.08;
            const time = calm ? 7 : t; live.view = view;
            if (sky.whole) { sky.whole.paint(pixels, ix, time, view); return; } // a sky that puts several pictures together does so itself
            sky.paint(ix, time, live); if (index < 7) watchers(ix, sky.pal, index, time, live); // later, nobody is watching
            const pal = sky.pal;
            for (let i = 0; i < SIZE; i++) pixels[i] = pal[ix[i]];
            if (!calm) for (let k = 0; k < rings.length; k++) {
                const r = rings[k], age = t - r.at;
                if (age >= 0 && age < 0.9) bend(pixels, r.x, r.y, 4 + age * 80 * r.big, 1 - age / 0.9);
            }
        }
        return {
            id, ...facts, music: id, bossMusic: facts.id ? `${id}-boss` : `b${index + 1}`, paint, ahead,
            looks: Object.fromEntries(['grunt', 'wing', 'heavy', 'captor', 'courier', 'splitter', 'mote', 'dancer', 'drifter', 'rock'].map(role => [role, `${id}-${role}`])),
            prepare(makeCanvas) {
                build();
                if (own) return;
                own = makeCanvas(w, h); const ctx = own.getContext('2d');
                image = ctx.createImageData(w, h); image.view = new Uint32Array(image.data.buffer); image.ctx = ctx;
            },
            draw(ctx, t, intensity, view) {
                paint(image.view, t, intensity, view); image.ctx.putImageData(image, 0, 0); ctx.drawImage(own, 0, 0);
            },
            ripple(x, y, big = 1) { if (quiet) return; const r = rings[turn++ % rings.length]; r.x = x; r.y = y; r.at = now; r.big = big; }
        };
    }

    /* In The Seam the formation is one creature: threads join its pieces, a pulse runs along them, and a gap opens where one is lost. */
    /* Somebody left a light on. It stays where it is while the garden goes by, and says something now and then. */
    const LAMP = {x: 151, y: 63, every: 14, blinks: [0, 1, 1.5, 2.5], lasts: .24};
    function lamp(ctx, game, t) {
        const part = t % LAMP.every; let wide = false; for (const at of LAMP.blinks) if (part >= at && part < at + LAMP.lasts) wide = true;
        ctx.fillStyle = wide ? '#fff6d8' : '#a89c80'; ctx.fillRect(LAMP.x - (wide ? 2 : 0), LAMP.y, wide ? 5 : 2, 2);
    }
    function threads(ctx, game, t, slot, calm) {
        const all = game.enemies;
        for (let i = 0; i < all.length; i++) {
            const a = all[i]; if (a.state !== slot) continue;
            for (let k = i + 1; k < all.length; k++) {
                const b = all[k]; if (b.state !== slot) continue;
                const dx = b.x - a.x, dy = b.y - a.y; if (dx * dx + dy * dy > 620) continue;
                for (let j = 1; j < 9; j++) {
                    const f = j / 9, hot = !calm && (t * 1.4 + (a.col + a.row) * 0.17 + f * 0.2) % 1 < 0.16;
                    ctx.fillStyle = hot ? '#7dffd6' : '#8a68c8'; ctx.fillRect(Math.round(a.x + dx * f), Math.round(a.y + dy * f + (calm ? 1 : 2 * wave(t * 0.7 + f * 0.5 + i * 0.1))), 1, 1);
                }
            }
        }
    }

    const WORLDS = [
        world(0, moonpool, {name: 'Moonpool', line: 'The tide went out and left the moons behind.', bpm: 112, palette: {primary: '#0e6aa8', secondary: '#b83a8a', hues: ['#7ffcff', '#ffb03a'], bullet: '#ff4f8b', dark: '#080726'}}),
        world(1, pier, {name: 'Wind-Up Pier', line: 'Everything here runs on a spring, and somebody keeps winding it.', bpm: 120, palette: {primary: '#a81f4f', secondary: '#1f5fae', hues: ['#8ff3ff', '#ffb52e'], bullet: '#ff4b3a', dark: '#120828'}}),
        world(2, library, {name: 'The Unbound Library', line: 'The books have learned to fly, and the shelves have no floor.', bpm: 116, palette: {primary: '#8a2a3c', secondary: '#2a4fae', hues: ['#8fd0ff', '#ff9a6a'], bullet: '#ffcf4a', dark: '#0d0716'}}),
        world(3, garden, {name: 'Garden of Regard', line: 'Do not mind the flowers. They are only looking.', bpm: 108, palette: {primary: '#8a1f7a', secondary: '#2f7a2a', hues: ['#c8ff6b', '#ff8fe0'], bullet: '#ff5fc0', dark: '#0a0a1c'}}),
        world(4, cathedral, {name: 'Cathedral of Wrong Stairs', line: 'Every step goes up, and all of them lead here.', bpm: 126, palette: {primary: '#3a45b8', secondary: '#b0405a', hues: ['#8fdcff', '#ffb35a'], bullet: '#ff6a5a', dark: '#090a22'}}),
        world(5, seam, {name: 'The Seam', line: 'Someone sewed the sky shut. The thread is wearing thin.', bpm: 100, palette: {primary: '#5a2a9a', secondary: '#0f7a6a', hues: ['#8fffe0', '#ff9ad0'], bullet: '#ff5fa8', dark: '#070418'}}),
        world(6, behind, {name: 'What Was Behind It', line: 'It was there in every sky. You flew past it every time.', bpm: 92, palette: {primary: '#3a2f9a', secondary: '#8a2a5a', hues: ['#c4ccff', '#ffd27a'], bullet: '#b47bff', dark: '#04020c'}})
    ];
    WORLDS[5].under = threads;
    WORLDS[3].under = lamp;
    const tools = {w, h, SIZE, CAP, WIDE, ramp, clamp, wave, SIN, BAYER, random, noise, noising, hex, pack};
    const later = after(tools, second => studio().floors(second)), behind13 = later.pop(); later.forEach(([make, facts]) => WORLDS.push(world(WORLDS.length, make, facts)));
    for (const [card, skies] of packs) for (const facts of card.WORLDS) WORLDS.push(world(WORLDS.length, seed => skies()(tools)[facts.id](seed), facts)); // their skies come later
    for (const facts of k3.WORLDS) WORLDS.push(world(WORLDS.length, seed => k3.parts[facts.id].sky(tools, seed), facts));
    /* The place behind the glass is no world of the journey: it is in no list, and its sky comes with its files. */
    const tv = WORLDS.find(w => w.id === 'w13'), PLACES = [Object.assign(world(12, ...behind13), {music: tv.music, bossMusic: tv.bossMusic, looks: tv.looks}), Object.assign(world(60, seed => x2Skies()(tools)[x2.ID](seed), x2.WORLD), {music: x2.ID, bossMusic: x2.ID, looks: tv.looks})]; // nobody lives there; what is carried in looks as it did
    return {WORLDS: order.sorted(WORLDS), PLACES, BONUS: bonus.PLACES, tools, W: w, H: h, CAP, WIDE, EYES: {x: EYE_X, y: EYE_Y}, random, noise, luminance: (r, g, b) => luminance([r, g, b].map(v => toLinear(v / 255)))};
});

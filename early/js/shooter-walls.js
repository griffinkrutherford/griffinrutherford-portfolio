/*
 * Makes the walls and the things of shooter-tunnels.js ready for the wormhole (shooter-journey.js): the pen they are painted with, three
 * distances of eight tones each, and all of it in small pieces, so that no frame of the game waits. A world without a wall gets one from
 * its own sky, and its captor for a mark, so nothing is missing before somebody has painted them.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-worlds.js'), require('./shooter-tunnels.js')); else root.ShooterWalls = make(root.ShooterWorlds, root.ShooterTunnels);
})(typeof self !== 'undefined' ? self : this, function (Worlds, Tunnels) {
    'use strict';
    const {WALLS, BOTH} = Tunnels, {min, max, round, floor, ceil, hypot, atan2, abs, PI} = Math, TAU = PI * 2, SIZE = 128, WIDE = .07, CAP = .095, LONG = .078, {luminance, WORLDS, W, H} = Worlds;
    const parts = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), pack = c => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
    const light = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    /* LONG: a bonus level is looked at for most of a minute, so it keeps the rule of the skies. CAP: a flash is a change of .1, so nothing the walls do can be one, however fast somebody taps through a flight. */
    /* As dark as the skies are, or shots of light would run along the walls; and never a pure red, which counts as a flash sooner than any other color. */
    function dim([r, g, b], cap) {
        while (r > 40 && light(r) > .7 * (light(r) + light(g) + light(b))) if (b >= g) b += 2; else g += 2;
        const c = [r, g, b]; let low = 0, high = 1; if (luminance(...c) <= cap) return c;
        for (let i = 0; i < 7; i++) { const k = (low + high) / 2; if (luminance(...c.map(v => round(v * k))) > cap) high = k; else low = k; } return c.map(v => round(v * low));
    }
    /* An ink is a color, three of them (dark, middle, light: lit from the upper left), or a function of the place inside, from -1 to 1. */
    const inked = (ink, u, v) => typeof ink === 'string' ? ink : typeof ink === 'function' ? ink(u, v) : ink[u + v < -.62 ? 2 : u + v > .62 ? 0 : 1];

    /* Draws whole pixels; k is the size of one unit, x0 and y0 where its middle lies. In a wall whatever leaves at the bottom comes back at the top. */
    function pen(set, k = 1, x0 = 0, y0 = 0) {
        const X = x => x0 + x * k, Y = y => y0 + y * k;
        const p = {
            dot(x, y, ink) { set(floor(X(x)), floor(Y(y)), ink); },
            fill(fn, from = 0, to = SIZE) { for (let y = from; y < to; y++) for (let x = 0; x < SIZE; x++) { const ink = fn(x, y); if (ink) set(x, y, ink); } },
            *slow(fn) { for (let y = 0; y < SIZE; y += 16) { p.fill(fn, y, y + 16); yield; } },
            box(x, y, w, h, ink) { w = max(1, round(w * k)); h = max(1, round(h * k)); x = floor(X(x)); y = floor(Y(y)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = inked(ink, i / w * 2 - 1, j / h * 2 - 1); if (c) set(x + i, y + j, c); } },
            disc(x, y, r, ink, ry = r) { x = floor(X(x)); y = floor(Y(y)); r *= k; ry *= k; for (let j = -ceil(ry); j <= ry; j++) for (let i = -ceil(r); i <= r; i++) { const u = i / (r + .3), v = j / (ry + .3); if (u * u + v * v <= 1) { const c = inked(ink, u, v); if (c) set(x + i, y + j, c); } } },
            ring(x, y, r, thick, ink) { p.disc(x, y, r, (u, v) => hypot(u, v) * (r * k + .3) > (r - thick) * k ? inked(ink, u, v) : ''); },
            line(x0_, y0_, x1, y1, ink, thick = 0) { const a = X(x0_), b = Y(y0_), c = X(x1), d = Y(y1), t = max(1, round(thick * k)), n = max(1, ceil(max(abs(c - a), abs(d - b)))); for (let i = 0; i <= n; i++) for (let v = 0; v < t; v++) for (let u = 0; u < t; u++) set(round(a + (c - a) * i / n - (t - 1) / 2) + u, round(b + (d - b) * i / n - (t - 1) / 2) + v, ink); },
            poly(points, ink) {
                const at = points.map(([x, y]) => [X(x), Y(y)]), xs = at.map(q => q[0]), ys = at.map(q => q[1]), left = min(...xs), right = max(...xs), top = min(...ys), low = max(...ys);
                for (let y = floor(top); y <= low; y++) for (let x = floor(left); x <= right; x++) {
                    let inside = false; const cx = x + .5, cy = y + .5; for (let i = 0, j = at.length - 1; i < at.length; j = i++) if (at[i][1] > cy !== at[j][1] > cy && cx < (at[j][0] - at[i][0]) * (cy - at[i][1]) / (at[j][1] - at[i][1]) + at[i][0]) inside = !inside;
                    if (inside) { const c = inked(ink, (cx - left) / (right - left) * 2 - 1, (cy - top) / (low - top) * 2 - 1); if (c) set(x, y, c); }
                }
            },
            /* An eye that is open, by the colors of its iris; lid: how far it is shut. */
            eye(x, y, r, [dark, lit], lid = 0) { p.disc(x, y, r, (u, v) => { const d = hypot(u, v); return v < lid * 2 - 1 ? dark : d > .86 ? '#2a1430' : d < .26 ? '#120818' : hypot(u + .28, v + .3) < .17 ? '#ffffff' : d < .6 ? (u + v < 0 ? lit : dark) : u + v > .7 ? '#c8b0c0' : '#fff4e8'; }); },
            /* A wheel with teeth: rim, spokes and hub. */
            gear(x, y, r, teeth, [dark, mid, lit]) {
                x = floor(X(x)); y = floor(Y(y)); r *= k; const deep = max(2, r * .16);
                for (let j = -ceil(r + deep); j <= r + deep; j++) for (let i = -ceil(r + deep); i <= r + deep; i++) {
                    const d = hypot(i, j), a = (atan2(j, i) / TAU + 1) % 1, out = r + ((a * teeth % 1) < .5 ? deep : 0), spoke = abs((a * 6 % 1) - .5) * TAU * d / 6 < max(1, r * .1);
                    if (d > out || d < r * .16 || d < r * .7 && d > r * .32 && !spoke) continue;
                    set(x + i, y + j, d > out - 1.2 ? dark : i + j < -r * .5 ? lit : i + j > r * .6 ? dark : mid);
                }
            },
            /* The same pen with its middle elsewhere and smaller. */
            at: (x, y, size = 1) => pen(set, k * size, X(x), Y(y))
        };
        return p;
    }

    /* The thing of a world ('w1') or of a pair ('w2>w3'), r pixels from its middle to its edge, with a dark line around it. */
    const things = id => id.includes('>') ? BOTH[id] : WALLS[id]?.mark;
    function mark(id, pens, ctx, middle, r) {
        const draw = things(id); if (!draw) { const art = (pens.sprite(`${id}-captor`) || pens.sprite(`${id}-heavy`))[0]; ctx.drawImage(art, middle - (art.width >> 1), middle - (art.height >> 1)); return; }
        const at = new Map(), side = middle * 2 + 1, set = (x, y, hex) => { x += middle; y += middle; if (x >= 0 && y >= 0 && x < side && y < side) at.set(y * side + x, hex); };
        draw(pen(set), r, pen(set, r)); ctx.fillStyle = '#170a26';
        for (const i of at.keys()) for (const n of [i - 1, i + 1, i - side, i + side]) if (!at.has(n)) ctx.fillRect(n % side, floor(n / side), 1, 1);
        for (const [i, hex] of at) { ctx.fillStyle = hex; ctx.fillRect(i % side, floor(i / side), 1, 1); }
    }

    const kept = new Map();
    /* Makes a wall in pieces: {id, shape, kind, shades (three distances of eight tones), edge, dark, mean}. The last three stay in memory. */
    function* build(id, pens) {
        if (kept.has(id)) return;
        const own = WALLS[id] || {}, world = WORLDS.find(w => w.id === id) || {palette: {dark: '#0a0614', hues: ['#8f86c4']}}, dark = parts(own.dark || world.palette.dark), flat = new Float32Array(SIZE * SIZE * 3), inks = new Map();
        const set = (at, key, make) => { let c = inks.get(key); if (!c) inks.set(key, c = make()); flat[at] = c[0]; flat[at + 1] = c[1]; flat[at + 2] = c[2]; };
        for (let i = 0; i < flat.length; i++) flat[i] = dark[i % 3]; yield;
        if (own.wall || !world.paint) { const work = own.wall?.(pen((x, y, hex) => { if (x >= 0 && x < SIZE) set(((y & 127) << 7 | x) * 3, hex, () => { const c = parts(hex); return dim(c, max(...c) > 190 ? id[0] === 'f' ? LONG : CAP : WIDE); }); })); if (work?.next) yield* work; }
        else { // its sky, folded so that it has no seam
            const sky = new Uint32Array(W * H); world.prepare(pens.canvas); world.paint(sky, 7, .5, {calm: true});
            for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const v = sky[(70 + (y < 64 ? y * 2 : 254 - y * 2)) * W + 26 + x]; set((y << 7 | x) * 3, v, () => dim([v & 255, v >> 8 & 255, v >> 16 & 255], CAP)); }
        }
        yield; const shades = [], sum = new Float32Array(3), mean = [0, 0, 0]; for (let i = 0; i < flat.length; i++) mean[i % 3] += flat[i] / SIZE / SIZE;
        for (const step of [1, 2, 4]) { // further away the pixels of the wall are larger, or they would swarm
            if (step > 1) for (let y = 0; y < SIZE; y += step) for (let x = 0; x < SIZE; x += step) {
                sum.fill(0); for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) for (let n = 0; n < 3; n++) sum[n] += flat[((y + j << 7) + x + i) * 3 + n];
                for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) for (let n = 0; n < 3; n++) flat[((y + j << 7) + x + i) * 3 + n] = sum[n] / step / step;
            }
            for (let tone = 0; tone < 8; tone++) {
                yield; const k = (tone / 7) ** (step > 1 && own.clear || 1.4), // clear: how plainly the far rings show, 1.4 as a rule, less for more
                    made = new Uint32Array(SIZE * SIZE), [r, g, b] = dark;
                for (let i = 0, at = 0; i < made.length; i++, at += 3) made[i] = 0xff000000 | b + (flat[at + 2] - b) * k + .5 << 16 | g + (flat[at + 1] - g) * k + .5 << 8 | r + (flat[at] - r) * k + .5;
                shades.push(made);
            }
        }
        kept.set(id, {id, shape: own.shape || 'round', kind: own.kind, shades, edge: pack(dim(parts(own.edge || world.palette.hues[0]), .092)), dark: pack(dark), mean: pack(mean.map(v => round(v)))}); if (kept.size > 3) kept.delete(kept.keys().next().value);
    }
    function get(id, pens) { for (const _ of build(id, pens)); return kept.get(id); }
    return {SIZE, LIST: WALLS, BOTH, get, build, mark, has: id => kept.has(id)};
});

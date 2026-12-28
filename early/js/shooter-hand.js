/*
 * Tools for figures that should look drawn by hand: round lines, limbs that swell, parts that grow into each other, tufts, a painter that sets
 * small clusters instead of dots, and a piece of floor in perspective. For shooter-boss-looks-2.js, shooter-mini-looks.js and shooter-main-looks.js.
 *   hand(tools) gives {S, Q, W, melt, tufts, hand, tile, ground, sized}
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-brush.js'), require('./shooter-pixels.js')); else root.ShooterHand = make(root.ShooterBrush, root.ShooterPixels);
})(typeof self !== 'undefined' ? self : this, function (brush, pixels) {
    'use strict';
    const {min, max, abs, floor, round, atan2, PI} = Math, TAU = PI * 2, {P, L} = brush;

    return function hand({paint, once, clamp, lump, ink}) {
        /* ---------- By hand: for everything that lives, hangs or is sewn ---------- */
        /* A closed line through points as a hand would draw it: round, except where it turns so sharply that a corner is meant. S(k, ...) sets that turn. */
        const curve = (at, i, k, n, closed) => { const p = j => at[closed ? (j + n) % n : clamp(j, 0, n - 1)], [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; return b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k)); };
        const S = (sharp, ...n) => {
            const at = n.reduce((all, v, i) => (i & 1 ? all[all.length - 1].push(v) : all.push([v]), all), []), size = at.length, line = [];
            const corner = at.map(([x, y], i) => { const [ax, ay] = at[(i + size - 1) % size], [bx, by] = at[(i + 1) % size], a = atan2(y - ay, x - ax), b = atan2(by - y, bx - x); return abs(((b - a + PI * 3) % TAU) - PI) > sharp; });
            for (let i = 0; i < size; i++) { const j = (i + 1) % size, a = at[(i + size - 1) % size], b = at[i], c = at[j], d = at[(j + 1) % size], from = corner[i] ? [2 * b[0] - c[0], 2 * b[1] - c[1]] : a, to = corner[j] ? [2 * c[0] - b[0], 2 * c[1] - b[1]] : d; for (let q = 0; q < 4; q++) line.push(...curve([from, b, c, to], 1, q / 4, 4, false)); }
            return P(...line);
        };
        const Q = (...n) => S(1.35, ...n);
        /* A limb that bends and swells evenly. */
        const W = (...at) => { const line = []; for (let i = 0; i < at.length - 1; i++) for (let q = 0; q < 5; q++) line.push(curve(at, i, q / 5, at.length, false)); return L(...line, at[at.length - 1]); };
        /* Parts that grow into each other; k is how wide the flesh between them is. */
        const melt = (k, ...parts) => { const f = (x, y) => { let d = 1e9, nx = 0, ny = 0; for (const s of parts) { const b = s.box; if (x < b[0] - 9 || x > b[2] + 9 || y < b[1] - 9 || y > b[3] + 9) continue; const h = s(x, y), e = h.d, u = h.nx, v = h.ny; if (d > 1e8) { d = e; nx = u; ny = v; continue; } const m = clamp(.5 + .5 * (d - e) / k); d = d * (1 - m) + e * m - k * m * (1 - m); nx = nx * (1 - m) + u * m; ny = ny * (1 - m) + v * m; } return {d, nx, ny}; }; f.box = [0, 1, 2, 3].map(i => (i < 2 ? min : max)(...parts.map(s => s.box[i])) + (i < 2 ? -2 : 2)); return f; };
        /* Hair, down or wool at the edge: tufts of different lengths that lie in one direction. */
        const tufts = (shape, long = 1.5, dx = .5, size = 3) => { const f = (x, y) => { const h = shape(x, y); return {d: h.d + long * .5 - lump((x - y * dx) * 1.5 + 300, (y + x * dx * .4) * .8 + 300, size) * long, nx: h.nx, ny: h.ny}; }; f.box = shape.box.map((v, i) => v + (i < 2 ? -long : long)); return f; };
        /* The same items as for draw(). No dots between two tones but small clusters; the line is thinner toward the light; whatever stands alone is wiped away. */
        /* Hair and grain may stray only so far from the light and shadow under them: a body that walks sideways would otherwise blink at every point it passes. */
        const light = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }, STRAY = .046, mixed = {};
        const calmer = (form, grain) => {
            const a = ink(form), b = ink(grain), key = a + b; if (a === b) return a; if (mixed[key]) return mixed[key];
            const blend = k => '#' + [1, 3, 5].map(i => round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
            let k = 1; while (k > .1 && abs(light(blend(k)) - light(a)) > STRAY) k -= .1; return mixed[key] = blend(k);
        };
        const hand = (w, h, items) => {
            const wide = w + 2, high = h + 2, grid = new Array(wide * high).fill(null), rim = new Array(wide * high).fill(null), keep = new Uint8Array(wide * high), boxes = items.map(([s]) => s.box);
            const inside = (k, x, y) => { const b = boxes[k]; return x >= b[0] - 1 && x <= b[2] + 1 && y >= b[1] - 1 && y <= b[3] + 1 && items[k][0](x, y).d <= 0; };
            const step = (list, v, i, j, grain = 0) => { const n = list.length - 1, at = (v, more) => list[clamp(floor((1 - clamp(v)) * n + more), 0, n - 1)], drawn = at(v, (lump(i + 60, j + 60, 3) - .5) * .7); return abs(grain) > .3 ? drawn : calmer(at(v - grain, 0), drawn); };
            for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) {
                const x = i - wide / 2 + .5, y = j - high / 2 + .5, at = j * wide + i;
                for (let n = items.length - 1; n >= 0; n--) {
                    if (!inside(n, x, y)) continue; const [shape, list, o = {}] = items[n], {d, nx, ny} = shape(x, y), extra = o.tex ? o.tex(x, y, d, nx, ny) : 0; if (extra === null) continue;
                    rim[at] = list; keep[at] = o.soft || o.air ? 1 : 0; if (typeof extra === 'string') { grid[at] = extra; break; }
                    if (Array.isArray(extra)) { grid[at] = step(extra[0], .52 + extra[1] - nx * .2 - ny * .27, i, j); break; }
                    if (d > -1 && !o.soft && nx + ny > -.5) { let behind = false; for (let k = n - 1; k >= 0 && !behind; k--) behind = inside(k, x, y); if (behind) { grid[at] = list[list.length - (nx + ny > .25 ? 1 : 2)]; break; } }
                    let v = (o.v || 0) + extra + (o.flat ? .56 : .54 - nx * .2 - ny * .27 + (d > -2.6 && nx + ny < -.45 ? .14 : 0) + (d > -2.2 && nx * .8 + ny * .5 > .6 ? .12 : 0));
                    for (let k = n + 1; k < items.length; k++) if (!items[k][2]?.air && inside(k, x - 2, y - 3)) { v -= .17; break; }
                    grid[at] = step(list, v, i, j, extra); break;
                }
            }
            const full = (i, j) => i >= 0 && j >= 0 && i < wide && j < high && grid[j * wide + i] ? 1 : 0, round8 = (i, j) => full(i - 1, j - 1) + full(i, j - 1) + full(i + 1, j - 1) + full(i - 1, j) + full(i + 1, j) + full(i - 1, j + 1) + full(i, j + 1) + full(i + 1, j + 1);
            const gone = [], filled = []; for (let j = 1; j < high - 1; j++) for (let i = 1; i < wide - 1; i++) { const at = j * wide + i, n = round8(i, j); if (grid[at] && !keep[at] && n < 3) gone.push(at); else if (!grid[at] && n > 5) { const from = [at - 1, at + 1, at - wide, at + wide].find(q => grid[q]); if (from !== undefined) filled.push([at, from]); } }
            for (const at of gone) grid[at] = null; for (const [at, from] of filled) { grid[at] = grid[from]; rim[at] = rim[from]; }
            const line = (i, j, lit) => { if (!full(i, j)) return null; const list = rim[j * wide + i]; return list[list.length - (lit ? 2 : 1)]; };
            return paint(wide, high, (x, y, i, j) => grid[j * wide + i] || line(i, j - 1) || line(i - 1, j) || line(i, j + 1, true) || line(i + 1, j, true), null);
        };
        /* A piece of floor under it, seen in perspective: every row is a row of a flat pattern, wider the nearer it is. The pattern stays where it is in the
           world while its owner walks over it, and the whole piece tips toward the side it stands on. With less motion it lies still.
           Nothing is stretched: for every pixel of the row one pixel of the pattern is chosen. */
        const FLOOR = 96, floors = pixels.rows(180, 40), tile = pattern => once(() => paint(FLOOR * 4, FLOOR, (x, y, i, j) => pattern(i % FLOOR, j), null));
        const ground = (ctx, boss, art, x, y, calm, {half = 62, rows = 28, lip = '#1c1434', go = 0, still = false} = {}) => {
            const gone = boss.dying > 0 ? boss.dying : boss.entering > .02 ? boss.entering : 0, at = calm || still ? 0 : boss.x - 90, tip = calm || still ? 0 : clamp(at / 50, -1, 1) * .22; x = round(x); y = round(y); half *= 1 - gone; if (half < 6) return; const middle = 90; floors.start(art());
            for (let r = 0; r < rows; r++) {
                const k = (r + .5) / rows * 2 - 1, wide = round(half * Math.sqrt(1 - k * k) * (1 + k * .14)), deep = 30 / (r + 11), long = 2 * wide * deep, down = round(deep * 40 + (calm ? 0 : go)), left = x - wide + round(tip * (r - rows / 2)); if (wide < 2) continue;
                ctx.fillStyle = ink(lip); ctx.fillRect(left - 1, y + r, wide * 2 + 2, 4); const sx = (((at * deep - long / 2) % FLOOR) + FLOOR) % FLOOR; floors.row(sx, ((down % FLOOR) + FLOOR) % FLOOR, min(long, FLOOR * 3 - 1), left - x + middle, r, wide * 2);
            }
            floors.put(ctx, x - middle, y);
        };
        return {S, Q, W, melt, tufts, hand, tile, ground, sized: pixels.sized};
    };
});

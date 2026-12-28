/*
 * The modelling table for the bosses of aMAZEment (js/maze-boss-art.js). A figure is built out of flat outlines that are given a height:
 * they swell toward their middle, folds are pressed into them and seams stand out, and one lamp at the upper left lights the lot.
 * What comes out is pixels: a material and one of its six tones each, so that a second set of colors costs nothing but another list.
 * Pure numbers, no canvas: also for node.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeClay = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {min, max, abs, floor, round, sqrt, hypot, sin, cos, PI} = Math, clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
    const LAMP = [-0.5, -0.66, 0.56], TONES = 6;
    /* A smooth line through all points; closed ones come round again. */
    function curve(points, closed = false, fine = 7) {
        const n = points.length, out = [], at = i => closed ? points[(i % n + n) % n] : points[clamp(i, 0, n - 1)];
        for (let i = 0; i < (closed ? n : n - 1); i++) {
            const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
            for (let k = 0; k < fine; k++) { const t = k / fine, u = t * t, v = u * t; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * v))); }
        }
        if (!closed) out.push(points[n - 1]);
        return out;
    }
    const grain = (x, y, s = 0) => { const v = sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); };

    return {
        curve, grain, TONES,
        /* names: the materials in order. A pixel keeps the number of its material (from 1), how light it is, and which piece it belongs to. */
        table(w, h, names) {
            const size = w * h, mat = new Uint8Array(size), lit = new Float32Array(size), piece = new Uint8Array(size), own = new Uint8Array(size), number = Object.fromEntries(names.map((name, i) => [name, i + 1])); let pieces = 0;
            const inside = new Uint8Array(size), far = new Float32Array(size), high = new Float32Array(size), soft = new Float32Array(size);
            function mask(outline) { // whole pixels whose middle lies inside
                let x0 = w, x1 = 0, y0 = h, y1 = 0; inside.fill(0);
                for (const [x, y] of outline) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
                x0 = max(0, floor(x0) - 1); x1 = min(w - 1, floor(x1) + 1); y0 = max(0, floor(y0) - 1); y1 = min(h - 1, floor(y1) + 1);
                for (let y = y0; y <= y1; y++) {
                    const cuts = [], v = y + 0.5;
                    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) { const [ax, ay] = outline[i], [bx, by] = outline[j]; if (ay > v !== by > v) cuts.push(ax + (v - ay) / (by - ay) * (bx - ax)); }
                    cuts.sort((a, b) => a - b);
                    for (let k = 0; k + 1 < cuts.length; k += 2) for (let x = max(0, Math.ceil(cuts[k] - 0.5)); x < min(w, cuts[k + 1] - 0.5); x++) inside[y * w + x] = 1;
                }
                return [x0, y0, x1, y1];
            }
            const me = {
                w, h, mat, lit, piece,
                /*
                 * One piece. outline: points, smoothed unless straight. r: how far from its edge it goes on swelling. folds: [points, depth, width] pressed in (below 0: stands out).
                 * bump(x, y): more height; tone(x, y, far): lighter or darker; of(x, y): another material here; base: how light it is; drop: how far its shadow falls.
                 * within: only on pieces already there of these numbers.
                 */
                add(outline, material, {r = 6, swell = 1, folds = [], bump, tone, of, base = 0, drop = 2, straight = false, fuzz = 0, smooth = 1, line = true, within = null} = {}) {
                    const n = ++pieces, path = straight ? outline : curve(outline, true), [x0, y0, x1, y1] = mask(path);
                    if (fuzz) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { // fur and feathers: the edge is not a line
                        const i = y * w + x; if (inside[i] === 1 && x > 0 && y > 0 && x < w - 1 && y < h - 1 && !(inside[i - 1] & 1 && inside[i + 1] & 1 && inside[i - w] & 1 && inside[i + w] & 1) && grain(x, y, 3) < fuzz) inside[i] = 3;
                    }
                    if (fuzz) for (let i = 0; i < size; i++) if (inside[i] === 3) inside[i] = 0;
                    if (within) for (let i = 0; i < size; i++) if (inside[i] && !within.includes(piece[i])) inside[i] = 0;
                    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; far[i] = inside[i] ? min(x ? far[i - 1] + 1 : 1, y ? min(far[i - w] + 1, x ? far[i - w - 1] + 1.41 : 1, x < w - 1 ? far[i - w + 1] + 1.41 : 1) : 1) : 0; }
                    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) { const i = y * w + x; if (inside[i]) far[i] = min(far[i], x < w - 1 ? far[i + 1] + 1 : 1, y < h - 1 ? min(far[i + w] + 1, x < w - 1 ? far[i + w + 1] + 1.41 : 1, x ? far[i + w - 1] + 1.41 : 1) : 1); }
                    const presses = folds.map(([points, deep, wide = 2]) => [curve(points), deep, wide]);
                    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                        const i = y * w + x; if (!inside[i]) { high[i] = 0; continue; }
                        const e = 1 - min(1, (far[i] - 0.5) / r); let v = sqrt(max(0, 1 - e * e)) * r * swell;
                        for (const [line, deep, wide] of presses) { let near = 1e9, at = 0; for (let k = 0; k < line.length; k++) { const d = (line[k][0] - x - 0.5) ** 2 + (line[k][1] - y - 0.5) ** 2; if (d < near) { near = d; at = k; } } if (near < wide * wide * 9) v -= deep * Math.exp(-near / (wide * wide)) * sin(PI * min(1, 0.12 + at / line.length * 0.88)) ** 0.6; }
                        high[i] = v + (bump ? bump(x, y, far[i]) : 0);
                    }
                    for (let k = 0; k < smooth; k++) { // a little softer, or every middle would be a ridge
                        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (!inside[i]) continue; let sum = high[i] * 2, many = 2; for (const j of [i - 1, i + 1, i - w, i + w]) if (inside[j]) { sum += high[j]; many++; } soft[i] = sum / many; }
                        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (inside[i]) high[i] = soft[i]; }
                    }
                    if (drop) for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) if (inside[y * w + x]) for (let k = 1; k <= drop; k++) { const u = x + (k + 1 >> 1), v = y + k, i = v * w + u; if (u < w && v < h && mat[i] && !inside[i] && own[i] !== n) { lit[i] -= 0.17; own[i] = n; } }
                    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                        const i = y * w + x; if (!inside[i]) continue;
                        const a = inside[i - 1] ? high[i - 1] : high[i] - 0.8, b = inside[i + 1] ? high[i + 1] : high[i] - 0.8, c = inside[i - w] ? high[i - w] : high[i] - 0.8, d = inside[i + w] ? high[i + w] : high[i] - 0.8;
                        const gx = (a - b) / 2, gy = (c - d) / 2, size = sqrt(gx * gx + gy * gy + 1), light = (gx * LAMP[0] + gy * LAMP[1] + LAMP[2]) / size;
                        const name = of && of(x, y, far[i]) || material;
                        mat[i] = number[name]; piece[i] = line ? n : piece[i] || n; own[i] = n; lit[i] = 0.12 + 0.72 * max(0, light) + base + (tone ? tone(x, y, far[i]) : 0);
                    }
                    return n;
                },
                /* Single pixels of a known tone, 0 to 5. They belong to the piece under them. */
                dot(x, y, material, tone) { x = round(x); y = round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; mat[i] = number[material]; lit[i] = (tone + 0.5) / TONES; if (!piece[i]) piece[i] = 255; },
                box(x, y, wide, tall, material, tone) { for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) me.dot(x + i, y + j, material, tone); },
                line(points, material, tone, {thick = 1, bent = true} = {}) { const path = bent ? curve(points) : points; for (let k = 0; k + 1 < path.length; k++) { const [ax, ay] = path[k], [bx, by] = path[k + 1], n = Math.ceil(max(abs(bx - ax), abs(by - ay))) || 1; for (let s = 0; s <= n; s++) for (let t = 0; t < thick; t++) me.dot(floor(ax + (bx - ax) * s / n), floor(ay + (by - ay) * s / n) + t, material, tone); } },
                /* Drawn by hand: rows of characters; key: {character: [material, tone]}. */
                stamp(rows, x, y, key) { rows.forEach((row, j) => [...row].forEach((c, i) => { if (key[c]) me.dot(x + i, y + j, ...key[c]); })); },
                shade(x, y, by) { x = round(x); y = round(y); if (x >= 0 && y >= 0 && x < w && y < h) lit[y * w + x] += by; },
                erase(x, y) { const i = round(y) * w + round(x); mat[i] = 0; piece[i] = 0; },
                /* The finished picture. ramps: {material: seven colors, the outline first}. A line in the material's own darkest color runs round everything, and a fainter one where a piece lies over another. */
                bake(ramps, {foil = null} = {}) {
                    const data = new Uint8ClampedArray(size * 4), known = {}, rgb = hex => known[hex] || (known[hex] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16))), lists = names.map(name => (foil || ramps[name]).map(rgb));
                    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                        const l = x ? i - 1 : -1, r = x < w - 1 ? i + 1 : -1, u = y ? i - w : -1, d = y < h - 1 ? i + w : -1; let color;
                        if (!mat[i]) { const next = [u, l, r, d].find(j => j >= 0 && mat[j]); if (next === undefined) continue; color = lists[mat[next] - 1][0]; } else {
                            const mine = lists[mat[i] - 1]; let tone = clamp(floor(lit[i] * TONES), 0, TONES - 1);
                            if ([l, r, u, d].some(j => j >= 0 && mat[j] && piece[j] > piece[i] && piece[j] !== 255)) tone = -1; // someone lies over it here
                            color = mine[tone + 1];
                        }
                        data.set(color, i * 4); data[i * 4 + 3] = 255;
                    }
                    return {w, h, data};
                }
            };
            return me;
        }
    };
});

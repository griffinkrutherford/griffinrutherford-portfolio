/*
 * Pictures put together from shapes, for the small bosses of the later worlds and for their rooms. A shape says for a pixel how deep it lies
 * inside (below 0) and which way its surface faces there. A list of shapes is drawn from the back to the front: each has its own row of
 * colors, light to dark, light from the upper left, and a dark line where it lies on another.
 *   E(x, y, rx, ry, turn) an egg    B(x, y, w, h, r, turn) a board, its middle at x, y    P(x0, y0, x1, y1 ...) corners    L([x, y, r] ...) a limb
 *   S(n, [x, y, r] ...) a limb that bends through its points, n steps between two of them   R(n, x0, y0, x1, y1 ...) an outline that does
 *   O(x, y, r, thick) a hoop        cut(a, b) a without b                                 both(a, b) only where they meet
 *   V([x, y, r] ...) a limb without corners              U(x0, y0, x1, y1 ...) the same corners as P, rounded     M(k, a, b ...) grown together, k pixels soft
 *   [shape, colors, {v, tex, flat, soft}]: v lighter (more) or darker (less); tex(x, y, d) gives a color, a number that is added, or nothing; soft: no line.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBrush = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {abs, min, max, hypot, sin, cos, sqrt, floor} = Math, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
    const hit = {d: 9, nx: 0, ny: 0}, at = (d, nx, ny) => { hit.d = d; hit.nx = nx; hit.ny = ny; return hit; };
    const turned = (cx, cy, a, fn) => { if (!a) return (x, y) => fn(x - cx, y - cy); const c = cos(a), s = sin(a); return (x, y) => { const u = x - cx, v = y - cy, h = fn(u * c + v * s, v * c - u * s), {nx, ny} = h; h.nx = nx * c - ny * s; h.ny = nx * s + ny * c; return h; }; };
    /* Where a shape can be at all: a wall is painted shape by shape. */
    const within = (fn, x0, y0, x1, y1) => { fn.box = [x0, y0, x1, y1]; return fn; };
    const E = (x, y, rx, ry = rx, a = 0) => within(turned(x, y, a, (u, v) => { const p = u / rx, q = v / ry, r = hypot(p, q); return at((r - 1) * min(rx, ry), p, q); }), x - max(rx, ry), y - max(rx, ry), x + max(rx, ry), y + max(rx, ry));
    const B = (x, y, w, h, r = 0, a = 0) => within(turned(x, y, a, (u, v) => { const p = abs(u) - w / 2 + r, q = abs(v) - h / 2 + r, d = min(max(p, q), 0) + hypot(max(p, 0), max(q, 0)) - r; return at(d, u / w * 1.2, v / h * 1.6); }), ...(a ? [x - hypot(w, h) / 2, y - hypot(w, h) / 2, x + hypot(w, h) / 2, y + hypot(w, h) / 2] : [x - w / 2, y - h / 2, x + w / 2, y + h / 2]));
    function P(...n) {
        const k = n.length / 2; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < k; i++) { x0 = min(x0, n[i * 2]); x1 = max(x1, n[i * 2]); y0 = min(y0, n[i * 2 + 1]); y1 = max(y1, n[i * 2 + 1]); }
        return within((x, y) => {
            let inside = false, best = 1e9; for (let i = 0, j = k - 1; i < k; j = i++) { const ax = n[j * 2], ay = n[j * 2 + 1], bx = n[i * 2], by = n[i * 2 + 1], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)); best = min(best, hypot(x - ax - ex * t, y - ay - ey * t)); if (ay > y !== by > y && x < ex * (y - ay) / (ey || 1e-9) + ax) inside = !inside; }
            return at(inside ? -best : best, ((x - x0) / (x1 - x0 || 1) - .5) * 1.2, ((y - y0) / (y1 - y0 || 1) - .5) * 1.6);
        }, x0, y0, x1, y1);
    }
    function L(...points) {
        const n = points.length - 1, side = (i, s) => (s < 0 ? min : max)(...points.map(p => p[i] + s * p[2])); return within((x, y) => {
            let d = 1e9, nx = 0, ny = 0; for (let i = 0; i < max(1, n); i++) { const [ax, ay, ar] = points[i], [bx, by, br] = points[min(n, i + 1)], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)), r = ar + (br - ar) * t, u = x - ax - ex * t, v = y - ay - ey * t, q = hypot(u, v) - r; if (q < d) { d = q; nx = u / r; ny = v / r; } }
            return at(d, nx, ny);
        }, side(0, -1), side(1, -1), side(0, 1), side(1, 1));
    }
    /* Through all points without a corner. A point that is there twice makes one. */
    const bend = (points, n, round) => { const m = points.length, of = i => points[round ? (i + m) % m : max(0, min(m - 1, i))], out = []; for (let i = 0; i < (round ? m : m - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [of(i - 1), of(i), of(i + 1), of(i + 2)]; out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } if (!round) out.push(points[m - 1]); return out; };
    const S = (n, ...points) => L(...bend(points, n)), R = (n, ...v) => P(...bend(Array.from({length: v.length / 2}, (_, i) => [v[i * 2], v[i * 2 + 1]]), n, true).flat());
    const O = (x, y, r, thick) => within((px, py) => { const u = px - x, v = py - y, q = hypot(u, v) || 1, d = abs(q - r) - thick / 2; return at(d, u / q * (q - r) / thick * 2, v / q * (q - r) / thick * 2); }, x - r - thick, y - r - thick, x + r + thick, y + r + thick);
    const cut = (a, b) => within((x, y) => { const o = b(x, y).d, h = a(x, y); h.d = max(h.d, -o); return h; }, ...a.box), both = (a, b) => within((x, y) => { const o = b(x, y).d, h = a(x, y); h.d = max(h.d, o); return h; }, ...a.box);
    /* A curve through all its points. */
    const curve = (points, closed, many) => { const n = points.length, get = i => closed ? points[(i % n + n) % n] : points[max(0, min(n - 1, i))], out = []; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = get(i - 1), b = get(i), c = get(i + 1), d = get(i + 2); for (let k = 0; k < many; k++) { const t = k / many; out.push(b.map((_, q) => b[q] + .5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + t * (3 * (b[q] - c[q]) + d[q] - a[q]))))); } } if (!closed) out.push(points[n - 1]); return out; };
    const V = (...points) => L(...curve(points, false, 5).map(([x, y, r]) => [x, y, max(.4, r)]));
    const U = (...n) => P(...curve(Array.from({length: n.length / 2}, (_, i) => [n[i * 2], n[i * 2 + 1]]), true, 5).flat());
    const M = (k, ...shapes) => within((x, y) => { let sum = 0, nx = 0, ny = 0, best = 1e9; for (const f of shapes) { const h = f(x, y), w = Math.exp(-max(-60, min(60, h.d / k))); if (h.d < best) best = h.d; sum += w; nx += h.nx * w; ny += h.ny * w; } return best > k * 4 ? at(best, 0, 0) : at(-k * Math.log(sum), nx / sum, ny / sum); }, ...[min, min, max, max].map((f, i) => f(...shapes.map(o => o.box[i])) + (i < 2 ? -k : k)));
    /* How light a shape is there, 0 dark to 1 light; or what its pattern says: a color, or null for a hole. */
    const LINE = -1; let plain = 0; // plain: the same place without its pattern
    function shade(item, x, y, covers) {
        const o = item[2], h = item[0](x, y); if (h.d > 0) return null; const {d, nx, ny} = h, tex = o && o.tex ? o.tex(x, y, d) : 0; if (typeof tex === 'string' || tex === null) return tex;
        if (d > -1 && !(o && o.soft) && covers()) return LINE;
        plain = clamp((o && o.v || 0) + (o && o.flat ? .58 : .56 - nx * .17 - ny * .29 + (d > -2.2 && nx + ny < -.35 ? .16 : 0))); return clamp(plain + (tex || 0));
    }
    /* Knitting, planks, plaid: a fine pattern that moves with its owner changes every pixel many times a second. So it keeps only a part of its contrast. */
    const QUIET = .6;
    /* A picture for the painter of shooter-bosses.js, x and y from the middle. */
    const pictures = ({paint, tone}) => (w, h, ...items) => paint(w, h, (x, y, i, j) => {
        for (let n = items.length - 1; n >= 0; n--) { const [, colors] = items[n], v = shade(items[n], x, y, () => { for (let k = n - 1; k >= 0; k--) if (items[k][0](x, y).d <= 0) return true; return false; }); if (v !== null) return typeof v === 'string' ? v : v === LINE ? colors[colors.length - 1] : v === plain ? tone(colors, 1 - v, i, j) : [tone(colors, 1 - v, i, j), tone(colors, 1 - plain, i, j), QUIET]; }
        return null;
    });
    /* The same for whoever is soft. Light and shadow meet in small clusters and not in a grid; the line round a thing has the thing's own color and
       is lighter where the light comes from; below, something comes back from the floor; and what a pencil would not have left standing is cleaned up. */
    const byHand = ({paint}) => (w, h, ...items) => {
        const n = w * h, who = new Int8Array(n).fill(-1), what = new Array(n).fill(null), clump = (x, y) => ((Math.imul(floor((x + (y >> 1) * 2) / 4) * 73 + (y >> 1) * 179, 2654435761) >>> 20) / 4096 - .5) * .07; // more of it would flicker as soon as somebody bobs up and down
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const x = i - w / 2 + .5, y = j - h / 2 + .5; let k = items.length - 1, v = null; for (; k >= 0 && v === null; k--) v = shade(items[k], x, y, () => { for (let q = k - 1; q >= 0; q--) if (items[q][0](x, y).d <= 0) return true; return false; }); if (v === null) continue; k++;
            const c = items[k][1], last = c.length - 1, at = j * w + i; who[at] = k; if (typeof v === 'string') { what[at] = v; continue; } const {nx, ny, d} = items[k][0](x, y);
            if (v === LINE) { what[at] = c[nx + ny < -.5 ? max(0, last - 2) : nx + ny < .35 ? last - 1 : last]; continue; }
            let q = floor((1 - clamp(plain + (v - plain) * .75 + clump(i, j))) * last + .5); if (ny > .72 && d > -2.4 && q > 1) q--; what[at] = c[clamp(q / last) * last];
        }
        for (let round = 0; round < 2; round++) for (let at = w; at < n - w; at++) { const near = [at - 1, at + 1, at - w, at + w], full = near.filter(q => what[q]); if (!what[at]) { if (full.length > 2) { what[at] = what[full[0]]; who[at] = who[full[0]]; } continue; } if (!full.length) { what[at] = null; continue; } if (full.length === 4 && !near.some(q => what[q] === what[at]) && near.filter(q => what[q] === what[near[0]]).length > 2 && !(items[who[at]][2] || {}).fine) what[at] = what[near[0]]; }
        return paint(w, h, (x, y, i, j) => {
            const at = j * w + i; if (what[at]) return what[at]; const right = i < w - 1 && what[at + 1], below = j < h - 1 && what[at + w], left = i && what[at - 1], above = j && what[at - w]; if (!(right || below || left || above)) return null;
            const from = above ? at - w : left ? at - 1 : below ? at + w : at + 1, c = items[who[from]][1]; return c[c.length - (above || left ? 1 : 2)];
        }, null);
    };
    /* On the wall of a room, `to`: here the colors are [number of the darkest, how many]. Every shape is painted over the ones before. */
    const onWall = (to, W, H, tone) => (...items) => {
        for (const item of items) { const [shape, [from, n], o] = item, [x0, y0, x1, y1] = shape.box; for (let y = max(0, floor(y0)); y < min(H, y1 + 1); y++) for (let x = max(0, floor(x0)); x < min(W, x1 + 1); x++) { const v = shade(item, x, y, () => !(o && o.bare)); if (v !== null) to[y * W + x] = typeof v === 'string' ? +v : v === LINE ? from : tone(from, n, v, x, y); } }
        return to;
    };
    return {E, B, P, L, S, R, O, V, U, M, cut, both, pictures, byHand, onWall};
});

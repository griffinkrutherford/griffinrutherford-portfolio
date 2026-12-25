/*
 * The pictures for shooter-x2-collide.js. What is to be touched is a cut stone in gold with a halo that keeps growing and a trail of light;
 * what cuts is the pink thorn that Kaleidovoid always shows for that, without any light round it. So the two differ in shape as well.
 * Everything swells softly; the ring is one bright line that passes each place once.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2CollideLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, atan2, sqrt, min, max, ceil, PI} = Math, TAU = PI * 2, W = 180, H = 270, STRIP = 28, K = '#05030a', GOLD = '#ffcf4a', DEEP = '#c8841c', LIGHT = '#fff2b0', PINK = '#ff5c8c';
    const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], FACETS = 48, INKS = ['#c03a70', '#ff5c8c', '#e8487c', '#ff86ac'];
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, off = (a, b) => abs(((a - b) % TAU + TAU + PI) % TAU - PI);
    function create(brushes, F) {
        const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, made = new Map(), {AT, RING, X, Y} = F;
        const cut = (key, size, ink) => { let c = made.get(key); if (c) return c; c = canvas(size, size); const ctx = c.getContext('2d'), m = size >> 1; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = ink(x - m, y - m); if (v) { ctx.fillStyle = v; ctx.fillRect(x, y, 1, 1); } } made.set(key, c); return c; };
        const put = (ctx, c, x, y) => ctx.drawImage(c, round(x) - (c.width >> 1), round(y) - (c.height >> 1));
        /* Six faces round a flat top, each lit in its own way; it turns by twelfths. */
        const stone = (r, turn) => cut(`stone${r},${turn}`, r * 2 + 5, (x, y) => { const a = atan2(y, x) + turn / 12 * PI / 3, part = ((a % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6, d = hypot(x, y) * cos(part) / cos(PI / 6); if (d > r + 1.4) return ''; if (d > r) return K; if (d < r * .45) return hypot(x + r * .2, y + r * .2) < r * .2 ? '#ffffff' : LIGHT; return [GOLD, LIGHT, GOLD, DEEP, DEEP, GOLD][((floor(a / (PI / 3)) % 6) + 6) % 6]; });
        /* The halo in sixteen steps: it reaches farther and gets denser, in whole pixels. */
        const halo = (r, step) => cut(`halo${r},${step}`, (r + 14) * 2 + 1, (x, y) => { const d = hypot(x, y), far = 3 + step * .7, k = (1 - (d - r) / far) * (.25 + step / 16 * .6); return d > r - 1 && d < r + far && k * 16 > ORDER[(y & 3) * 4 + (x & 3)] + .5 ? d < r + far * .4 ? GOLD : DEEP : ''; });
        const gather = step => cut(`gather${step}`, 121, (x, y) => { const d = hypot(x, y), far = 24 + step * 2.2, k = (1 - d / far) * (.12 + step * .035); return d > 14 && k * 16 > ORDER[(y & 3) * 4 + (x & 3)] + .5 ? '#a03c78' : ''; });
        const shell = turn => cut(`shell${turn}`, 39, (x, y) => { const a = atan2(y, x) + turn / 12 * PI / 4, part = ((a % (PI / 4)) + PI / 4) % (PI / 4) - PI / 8, d = hypot(x, y) * cos(part) / cos(PI / 8); return d > 18.4 || d < 13 ? '' : d > 17 || d < 14 ? K : abs(part) > PI / 8 - .06 ? '#ffffff' : d > 16 ? LIGHT : (floor(a / (PI / 4)) & 1) ? GOLD : DEEP; });
        const orb = () => cut('orb', 9, (x, y) => { const d = hypot(x, y); return d < 1.2 ? '#ffffff' : d < 2.3 ? GOLD : d < 3.3 ? DEEP : d < 4.3 ? K : ''; });

        /* The closed ring, row by row. gone(a): is this face of it still there? */
        function ring(ctx, r, gone) {
            const span = (y, x0, x1, ink) => { x0 = max(0, round(x0)); x1 = min(W, round(x1)); if (x1 > x0) { ctx.fillStyle = ink; ctx.fillRect(x0, y, x1 - x0, 1); } };
            const faces = (y, x0, x1, dy) => { for (let x = max(0, floor(x0)); x < min(W, x1); x += 4) { const a = atan2(dy, x + 2 - X); if (gone?.(a)) continue; const n = floor((a / TAU + 1) * FACETS), d = hypot(x + 2 - X, dy) - r; span(y, max(x, x0), min(x + 4, x1), d > 5 || d < -5 ? K : d > 3 ? '#ffd0e0' : INKS[n % 4]); } };
            for (let y = max(STRIP, ceil(Y - r - 6)); y < min(H, Y + r + 7); y++) {
                const dy = y - Y, out = sqrt(max(0, (r + 6) ** 2 - dy * dy)), inner = r > 6 && abs(dy) < r - 6 ? sqrt((r - 6) ** 2 - dy * dy) : 0;
                if (!inner) { faces(y, X - out, X + out, dy); continue; }
                if (out - inner > 18) { faces(y, X - out, X - inner, dy); faces(y, X + inner, X + out, dy); continue; }
                for (const side of [-1, 1]) { const a = atan2(dy, side * inner); if (gone?.(a)) continue; const at = d => { const k = sqrt(max(0, (r + d) ** 2 - dy * dy)); return X + side * k; }, row = (a, b, ink) => span(y, min(at(a), at(b)), max(at(a), at(b)), ink); row(-6, 6, K); row(-5, 5, INKS[floor((a / TAU + 1) * FACETS) % 4]); row(3, 5, '#ffd0e0'); }
            }
        }
        /* It breaks from the place where the ship stood, and its faces fly on a little way. */
        function shards(ctx, q) {
            const at = atan2(q.metY - Y, q.metX - X), age = q.t - q.metAt, r = F.radius({...q, t: q.metAt}); ring(ctx, r, a => off(a, at) < age * 2.5);
            for (let i = 0; i < FACETS * 5; i++) {
                const a = i / (FACETS * 5) * TAU, late = age - off(a, at) / 2.5; if (late < 0 || late > .55) continue; const far = r + late * (30 + i * 37 % 40) * 1.6, x = round(X + cos(a) * far), y = round(Y + sin(a) * far + late * late * 60), z = (late < .2 ? 4 : late < .4 ? 3 : 2) - (i & 1); if (y < STRIP) continue;
                ctx.fillStyle = INKS[i % 4]; ctx.fillRect(x - (z >> 1), y - (z >> 1), z, z); if (z > 2) { ctx.fillStyle = '#ffd0e0'; ctx.fillRect(x - 1, y - 1, 1, 1); }
            }
        }
        const trails = Array.from({length: 6}, () => ({x: new Float32Array(10), y: new Float32Array(10), at: 0, t: -9}));
        /* Behind the ship: the light it gathers, the first line, the pieces, and the ring. */
        function under(ctx, b, q, t, thorn, trace) {
            if (!q.on) return; const shine = F.glow(q.t), step = round(shine * 15);
            if (q.t > AT.SIGN && !q.met && q.t < AT.WALL + .6) { const k = clamp((q.t - AT.SIGN) / (AT.WALL - AT.SIGN)); put(ctx, gather(round(k * 15)), X, Y); if (q.t < AT.WALL) trace(ctx, Array.from({length: 41}, (_, i) => [X + cos(i / 40 * TAU) * (24 + 16 * k), Y + sin(i / 40 * TAU) * (24 + 16 * k)]), k, q.t > AT.WALL - .25, t); }
            const ship = b.game?.ship;
            q.pieces.forEach((o, i) => {
                const old = trails[i]; if (!o.on) { old.t = -9; return; } if (old.t < 0 || q.t < old.t) { old.x.fill(o.x); old.y.fill(o.y); old.t = q.t; } if (q.t - old.t > .07) { old.t = q.t; old.at = (old.at + 1) % 10; old.x[old.at] = o.x; old.y[old.at] = o.y; }
                if (o.gone && floor(o.gone * 20) % 2 && o.gone > .3) return;
                if (!o.gold) { put(ctx, thorn, o.x, o.y); return; }
                const r = o.r > F.REACH ? 9 : 6;
                for (let k = 9; k > 0; k--) { const j = (old.at + 10 - k) % 10, z = k < 4 ? 3 : k < 7 ? 2 : 1; if (hypot(old.x[j] - o.x, old.y[j] - o.y) < r) continue; ctx.fillStyle = k < 5 ? GOLD : DEEP; ctx.fillRect(round(old.x[j]) - (z >> 1), round(old.y[j]) - (z >> 1), z, z); }
                if (!o.gone && ship && q.t > AT.LINES && !q.met && ship.dead <= 0) { const dx = ship.x - o.x, dy = ship.y - o.y, d = hypot(dx, dy); ctx.fillStyle = GOLD; for (let v = r + 4 + (q.t * 20) % 5; v < d - 12; v += 5) ctx.fillRect(round(o.x + dx / d * v), round(o.y + dy / d * v), 1, 1); }
                put(ctx, halo(r, o.gone ? max(0, step - round(o.gone * 25)) : step), o.x, o.y); put(ctx, stone(r, floor(q.t * 5) % 12), o.x, o.y);
            });
        }
        /* Before the ship: its shell, and the ring, which nothing hides. */
        function over(ctx, b, q, ship, t, calm) {
            if (!q?.on) return; if (q.shell && ship && ship.dead <= 0) put(ctx, shell(calm ? 0 : floor(q.t * 6) % 12), ship.x, ship.y);
            if (q.met === 'broken') shards(ctx, q); else if (q.t >= AT.WALL) ring(ctx, F.radius(q));
        }
        return {under, over, orb(ctx, q, x, y) { if (!q?.shell) return false; put(ctx, orb(), x, y); return true; }};
    }
    return {create};
});

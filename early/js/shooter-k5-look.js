/*
 * What the rule of Carry the One looks like: the seam, and whoever is on its wrong side. Baked once, and set on whole pixels.
 */
(function () {
    'use strict';
    const K = '#07040f', {round, floor, min, max, abs} = Math, H = 270, TILE = 8, made = new WeakMap();
    const box = (ctx, ink, x, y, w, h) => { ctx.fillStyle = ink; ctx.fillRect(x, y, w, h); };
    /* The same picture with one tile in somebody else's colors, and the corners of its tiles to be seen. The outline stays as it is. */
    function tile(picture) {
        let c = made.get(picture); if (c) return c; c = document.createElement('canvas'); const w = c.width = picture.width, h = c.height = picture.height, x = c.getContext('2d'); x.drawImage(picture, 0, 0);
        const from = x.getImageData(0, 0, w, h), d = from.data, u0 = (w >> 1), v0 = h > 12 ? 1 : 0; for (let v = v0; v < min(h, v0 + TILE); v++) for (let u = u0; u < min(w, u0 + TILE); u++) { const i = (v * w + u) * 4, [r, g, b] = [d[i], d[i + 1], d[i + 2]]; if (d[i + 3] && r + g + b > 150) { d[i] = g; d[i + 1] = b; d[i + 2] = r; } }
        x.putImageData(from, 0, 0); x.fillStyle = '#e8fcff'; for (const [u, v] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) x.fillRect(u, v, 1, 1); made.set(picture, c); return c;
    }
    window.ShooterK5Look = {
        /* Draws somebody on the wrong side and says so; with less motion it only wears the colors. */
        drawn(ctx, picture, e, g, calm) {
            const s = g.seam; if (!s || !s.on || g.world.id !== 'k5a' || e.x < s.x0 || e.x >= s.x1 || e.y < s.y0 || e.y >= s.y1) return false;
            const p = tile(picture), x = calm ? round(e.x) : floor(e.x / TILE) * TILE + 4, y = calm ? round(e.y) : floor(e.y / TILE) * TILE + 4; ctx.drawImage(p, x - (p.width >> 1), y - (p.height >> 1)); return true;
        },
        /* The boss stands on the board: its shadow in rows of whole pixels, wider the lower it comes. */
        stands(ctx, b, calm) {
            const near = max(0, min(1, (b.y - 66) / 16)), wide = round(46 + near * 10) + (b.phase > 1 ? -6 : 0), y0 = round(b.y + 45), x0 = round(b.x + 4); for (let j = -8; j <= 9; j++) {
                const w = round(wide * Math.sqrt(1 - (j / 9.6) ** 2)); if (abs(j) > 6) { ctx.fillStyle = '#04050c'; for (let x = -w; x < w; x += 2) ctx.fillRect(x0 + x + (j & 1), y0 + j, 1, 1); } else box(ctx, '#04050c', x0 - w, y0 + j, w * 2, 1);
                if (j > 0) { const n = 2 + (j >> 1); box(ctx, '#2c5c60', x0 - w - 1, y0 + j, n, 1); box(ctx, '#5c3054', x0 + w - n + 1, y0 + j, n, 1); } // the board shines back at its edge
            }
        },
        /* The seam itself: a row of stitches made of single tiles, brighter than anything behind it and darker than any shot. */
        under(ctx, g) {
            const s = g.seam, b = g.boss; if (b.on && b.def.id === 'k5a' && !b.entering && !b.dying) this.stands(ctx, b); if (!s || !s.on || g.world.id !== 'k5a' || !g.rules.seam) return; const {x0, x1, y0, y1} = s;
            const post = x => { box(ctx, K, x - 2, 0, 3, H); for (let y = 0; y < H; y += TILE) box(ctx, y >> 3 & 1 ? '#3c6c8c' : '#8c4078', x - 1, y + 1, 1, TILE - 2); };
            const rail = y => { box(ctx, K, 0, y - 2, 180, 3); for (let x = 0; x < 180; x += TILE) box(ctx, x >> 3 & 1 ? '#3c6c8c' : '#8c4078', x + 1, y - 1, TILE - 2, 1); };
            if (y1 <= y0) return; if (x0 > 0) post(x0); if (x1 < 180) post(x1); if (y0 > 0) rail(y0); if (y1 < H) rail(y1);
        }
    };
})();

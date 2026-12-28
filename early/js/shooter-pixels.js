/*
 * Turning and fading for Kaleidovoid without leaving its grid of pixels: turned pictures come in 16 steps, each cut from the
 * original pixel by pixel, and nothing is ever half transparent: what fades loses its pixels in the order of a 4 by 4 pattern.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterPixels = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {round, floor, ceil, hypot, sin, cos, max, min, PI} = Math, TAU = PI * 2, STEPS = 16, LEVELS = 16, W = 180, H = 270;
    const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

    const step = angle => ((round(angle / TAU * STEPS) % STEPS) + STEPS) % STEPS;
    /* Which pixel of the original belongs at x, y of the turned one? Whole numbers in, whole numbers out. */
    function source(x, y, w, h, side, turn) {
        const a = turn / STEPS * TAU, c = cos(a), s = sin(a), dx = x + .5 - side / 2, dy = y + .5 - side / 2;
        return [floor(dx * c + dy * s + w / 2 + 1e-6), floor(dy * c - dx * s + h / 2 + 1e-6)];
    }
    const frames = new WeakMap();
    function frame(art, turn) {
        let set = frames.get(art); if (!set) frames.set(art, set = []);
        if (set[turn]) return set[turn];
        const {width: w, height: h} = art, side = ceil(hypot(w, h)) + 2 & ~1, made = canvas(side, side), ctx = made.getContext('2d'), from = art.getContext('2d').getImageData(0, 0, w, h).data, to = ctx.createImageData(side, side);
        for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const [u, v] = source(x, y, w, h, side, turn); if (u < 0 || v < 0 || u >= w || v >= h) continue; const i = (v * w + u) * 4, j = (y * side + x) * 4; for (let k = 0; k < 4; k++) to.data[j + k] = from[i + k]; }
        ctx.putImageData(to, 0, 0); return set[turn] = made;
    }
    /* A picture round x, y, turned to the nearest step. */
    function turned(ctx, art, x, y, angle) { const f = frame(art, step(angle)); ctx.drawImage(f, round(x) - f.width / 2, round(y) - f.height / 2); }

    /*
     * A picture in another size, made of whole pixels of the original: rows and columns are left out or taken twice.
     * Each size is made once. `stamp` names what is on a picture that gets painted again.
     */
    const sizes = new WeakMap();
    function sized(art, w, h, stamp = '') {
        if (w === art.width && h === art.height) return art;
        let set = sizes.get(art); if (!set || set.stamp !== stamp) { sizes.set(art, set = new Map()); set.stamp = stamp; }
        const key = w * 4096 + h; let made = set.get(key); if (made) return made;
        made = canvas(w, h); set.set(key, made);
        const {width, height} = art, from = art.getContext('2d').getImageData(0, 0, width, height).data, ctx = made.getContext('2d'), to = ctx.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (floor((y + .5) * height / h) * width + floor((x + .5) * width / w)) * 4, j = (y * w + x) * 4; for (let k = 0; k < 4; k++) to.data[j + k] = from[i + k]; }
        ctx.putImageData(to, 0, 0); return made;
    }

    /*
     * A picture put together row by row out of single pixels of another one, like a floor in perspective: each pixel shows the one pixel of
     * the pattern that lies there. start(art), row(from x, from y, how much of it, to x, to y, how wide), put(ctx, x, y).
     */
    const bytes = new WeakMap();
    function rows(w, h) {
        let sheet = null, ctx = null, image = null, to = null, from = null, wide = 0;
        return {
            start(art) {
                if (!sheet) { sheet = canvas(w, h); ctx = sheet.getContext('2d'); image = ctx.createImageData(w, h); to = new Uint32Array(image.data.buffer); }
                from = bytes.get(art); if (!from) { const d = art.getContext('2d').getImageData(0, 0, art.width, art.height).data; bytes.set(art, from = new Uint32Array(new Uint8ClampedArray(d).buffer)); } wide = art.width; to.fill(0);
            },
            row(sx, sy, long, x, y, n) { if (y < 0 || y >= h) return; const each = long / n; for (let i = max(0, -x), end = min(n, w - x); i < end; i++) to[y * w + x + i] = from[sy * wide + floor(sx + (i + .5) * each)]; },
            put(onto, x, y) { ctx.putImageData(image, 0, 0); onto.drawImage(sheet, x, y); }
        };
    }

    /* What is taken away at each level, for the whole screen. */
    const holes = []; let sheet = null;
    function hole(level) {
        if (holes[level]) return holes[level];
        const c = holes[level] = canvas(W, H), ctx = c.getContext('2d'); ctx.fillStyle = '#000000';
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ORDER[(y & 3) << 2 | x & 3] >= level) ctx.fillRect(x, y, 1, 1);
        return c;
    }
    const levelOf = k => max(0, min(LEVELS, round(k * LEVELS)));
    /* A picture whose left upper corner is at x, y; k says how much of it is there. */
    function fade(ctx, art, x, y, k) {
        const level = levelOf(k); if (!level) return; x = round(x); y = round(y);
        if (level === LEVELS) { ctx.drawImage(art, x, y); return; }
        if (!sheet) sheet = canvas(W, H).getContext('2d');
        sheet.globalCompositeOperation = 'copy'; sheet.drawImage(art, x, y); sheet.globalCompositeOperation = 'destination-out'; sheet.drawImage(hole(level), 0, 0); ctx.drawImage(sheet.canvas, 0, 0);
    }
    /* A field of one color, as thin as k. */
    const inks = new Map();
    function veil(ctx, colour, k, x, y, w, h) {
        const level = levelOf(k); if (!level) return;
        if (level < LEVELS) {
            const key = colour + level; let p = inks.get(key);
            if (!p) { const c = canvas(4, 4), tile = c.getContext('2d'); tile.fillStyle = colour; for (let i = 0; i < 16; i++) if (ORDER[i] < level) tile.fillRect(i & 3, i >> 2, 1, 1); inks.set(key, p = ctx.createPattern(c, 'repeat')); }
            ctx.fillStyle = p;
        } else ctx.fillStyle = colour;
        ctx.fillRect(round(x), round(y), round(w), round(h));
    }
    return {turned, sized, rows, fade, veil, step, source, STEPS};
});

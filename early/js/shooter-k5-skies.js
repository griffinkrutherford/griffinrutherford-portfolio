/*
 * The sky of Carry the One, made with the tools of shooter-worlds.js and under the same limits. live.view.game is the game that is played,
 * or nothing: then the right half is the wrong one. Where the picture is wrong is decided by the rules (shooter-k5-rules.js, g.seam).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k5-tiles.js')); else root.ShooterK5Skies = make(root.ShooterK5Tiles);
})(typeof self !== 'undefined' ? self : this, function (tiles) {
    'use strict';

    return function skies({w, h, ramp}) {
        const {floor} = Math, {WIDE, HIGH, INKS, GLYPHS} = tiles;

        /* A garden from above, and the same garden from the wrong shelf. Two bars of light travel down the wrong part, a tile at a time. */
        function board() {
            const pal = new Uint32Array(256), {right, wrong} = tiles.boards();
            INKS.forEach((ink, n) => { ramp(pal, n * 4, 4, ink, n < 6 ? .056 : .076); if (n > 5) ramp(pal, 24 + n * 4, 4, [ink[1], ink[1], ink[2], ink[3]], .078); }); // 48 and up: the same under a bar
            ramp(pal, 72, 4, ['#04060c', '#384460', '#8c9cc0', '#e8f0ff'], .1);
            const write = (ix, n, x, y) => { for (let d = 0; d < 4; d++) { const g = GLYPHS[n >> (12 - d * 4) & 15]; for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) { const X = x + d * 8 + u, Y = y + v; if (X < w && Y >= 0 && Y < h) ix[Y * w + X] = g[v] >> (7 - u) & 1 ? 74 : 72; } } };
            return {pal, paint(ix, t, live) {
                const s = live.view.game?.seam, x0 = s ? s.x0 : 96, x1 = s ? s.x1 : w, y0 = s ? s.y0 : 0, y1 = s ? s.y1 : h, roll = floor(live.s * .5) % HIGH, go = floor(live.move * t * 1.5);
                for (let y = 0; y < h; y++) {
                    const from = ((y - roll + HIGH) % HIGH) * WIDE, to = y * w, odd = y >= y0 && y < y1, bar = (((y >> 3) - go) % 17 + 17) % 17 < 2;
                    for (let x = 0; x < w; x++) ix[to + x] = right[from + x];
                    if (odd) for (let x = x0; x < x1; x++) ix[to + x] = wrong[from + x] + (bar ? 24 : 0);
                }
                /* The board counts rows. After 00FF comes 0000, and nobody minds. */
                const n = 0xe8 + floor(t * live.move * 2) & 0xff, wide = x1 - x0; if (wide > 40) for (let y = 40; y < h; y += 96) if (y > y0 && y + 8 < y1) write(ix, (n + y * 2 & 0xff) << 8 & 0xff00 | n, x0 + 8 + ((wide - 48 >> 4) << 3), y);
            }};
        }
        return {k5a: board};
    };
});

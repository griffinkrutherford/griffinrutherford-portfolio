/*
 * Kaleidovoid's lettering, drawn dot by dot: the A is the ship, the first O a kaleidoscope, the second one the void.
 *   ArcadeLettering.draw((x, y, w, h, colour) => ..., left, top)   in a field of ArcadeLettering.W by ArcadeLettering.H dots
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeLettering = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const W = 186, H = 44, TOP = 9, TALL = 26, NIGHT = '#0b0420', CYAN = '#4df3ff', PINK = '#ff4fa3', VIOLET = '#6c1aff', DEEP = '#3a1a9a';
    const GLASS = ['#5ff2ff', '#ff5fa2', '#ffd93d', '#9a5cff', '#1fd0a8', '#ff8a4d'];

    /* The ship that stands for the A: dot(x, y, colour), x from -9 to 9, the nose at y 0. `flame`: rows of fire under it. */
    const AT = {x: 30, y: TOP}, TAIL = 23, FIRE = 6;
    function craft(dot, flame = FIRE) {
        for (let y = 0; y < TAIL; y++) {
            const half = y < 5 ? 1 : y < 9 ? 2 : y < 13 ? 3 : 3 + Math.round((y - 12) * .55);
            for (let i = -half; i <= half; i++) dot(i, y, Math.abs(i) === half && y > 3 ? i < 0 ? CYAN : PINK : y > 8 && y < 14 && Math.abs(i) < 2 ? '#2a5cff' : i < 0 ? '#ffffff' : '#cfd6ff');
        }
        for (let i = -9; i <= 9; i++) { dot(i, 20, i < 0 ? CYAN : PINK); dot(i, 21, i < 0 ? '#ffffff' : '#cfd6ff'); if (Math.abs(i) > 6) for (let y = 15; y < 20; y++) dot(i, y, y === 15 ? '#ffd93d' : i < 0 ? '#ffffff' : '#b48cff'); }
        for (let y = 0; y < flame; y++) { const k = Math.min(5, Math.floor(y * FIRE / flame)); for (let i = -2 + (k >> 1); i <= 2 - (k >> 1); i++) dot(i, TAIL + y, k < 2 ? '#ffffff' : k < 4 ? '#ffd93d' : '#ff8a4d'); }
    }

    /* away: the ship has left its place. */
    function draw(put, left = 0, top = 0, {away = false, flame = FIRE} = {}) {
        const shadow = [];
        const cells = Array.from({length: H}, () => Array(W).fill('')), free = Array.from({length: H}, () => Array(W).fill('')); // letters; and what has colours of its own
        const box = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) cells[TOP + j][i] = 'W'; };
        const slope = (x0, y0, x1, y1, wide) => { for (let y = y0; y <= y1; y++) box(Math.round(x0 + (x1 - x0) * (y - y0) / (y1 - y0)), y, wide, 1); };
        const bar = x => box(x, 0, 5, TALL), dee = x => { bar(x); box(x, 0, 10, 5); box(x, 21, 10, 5); box(x + 8, 1, 4, 4); box(x + 8, 21, 4, 4); box(x + 9, 3, 4, 20); };
        const dot = (x, y, colour) => { if (x >= 0 && y >= 0 && x < W && y < H) free[y][x] = colour; };

        bar(3); slope(12, 0, 7, 11, 6); slope(7, 13, 13, 25, 6);                          // K
        bar(41); box(41, 21, 12, 5);                                                         // L
        bar(56); box(56, 0, 12, 5); box(56, 10, 10, 5); box(56, 21, 12, 5);                  // E
        bar(71); dee(79);                                                                    // I D
        slope(125, 0, 131, 25, 5); slope(137, 0, 131, 25, 5);                                // V
        bar(160); dee(168);                                                                  // I D

        /* A: the ship, nose up, with its flame; or, while it is away, the faint line where it stood. */
        if (!away) craft((x, y, colour) => dot(AT.x + x, TOP + y, colour), flame); else {
            const body = new Set(); craft((x, y) => body.add(`${x} ${y}`), 0);
            for (const key of body) { const [x, y] = key.split(' ').map(Number); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !body.has(`${x + i} ${y + j}`))) shadow.push([AT.x + x, TOP + y]); }
        }

        /* The first O: twelve mirrored slices of coloured glass in a brass ring. */
        const cx = 108.5, cy = TOP + 12.5;
        for (let y = -16; y < 17; y++) for (let x = -16; x < 17; x++) {
            const dx = x + .5, dy = y + .5, r = Math.hypot(dx, dy); if (r > 15.4) continue;
            let a = Math.atan2(dx, -dy) / (Math.PI / 6); a = Math.abs(((a % 2) + 3) % 2 - 1); // folded into one slice, from 0 to 1
            const ring = r > 13.4, petal = r / 13.4, edge = petal - a * .32, k = edge > .72 ? 3 : edge > .5 ? 1 : edge > .3 ? 0 : 2;
            dot(Math.floor(cx + dx), Math.floor(cy + dy), ring ? dx + dy < 0 ? '#ffe9a8' : '#c98a2b' : Math.abs(edge - .72) < .035 || Math.abs(edge - .5) < .035 ? NIGHT : r < 2.6 ? '#ffffff' : a > .86 && r > 6 ? GLASS[4] : GLASS[k]);
        }
        /* The second O: a hole that light falls into. */
        const vx = 149, vy = TOP + 13;
        for (let y = -13; y < 13; y++) for (let x = -8; x < 8; x++) {
            const dx = x + .5, dy = (y + .5) * 8 / 13, r = Math.hypot(dx, dy); if (r > 8) continue;
            const turn = (Math.atan2(dy, dx) / Math.PI + 1 + r * .16) % 1;
            dot(vx + x, vy + y, r > 5.6 ? dx < -1 ? CYAN : dx > 2 ? PINK : '#ffffff' : r > 3.9 ? turn < .5 ? VIOLET : DEEP : r > 3.1 && turn < .22 ? '#b48cff' : NIGHT);
        }
        dot(vx, vy, '#ffffff');

        const solid = (x, y) => y >= 0 && y < H && x >= 0 && x < W && !!(cells[y][x] || free[y][x]), letter = (x, y) => y >= 0 && y < H && cells[y][x] === 'W';
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) put(left + x - 2, top + y - 1, 5, 5, NIGHT);
        /* Each letter is seen through glass: a cyan and a pink one beside it, a violet step below. */
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (letter(x, y)) { put(left + x, top + y + 1, 1, 2, VIOLET); }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (letter(x, y)) { if (!solid(x - 1, y)) put(left + x - 1, top + y, 1, 1, CYAN); if (!solid(x + 1, y)) put(left + x + 1, top + y, 1, 1, PINK); }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            if (letter(x, y)) { const cut = (x * 2 + y * 3) % 47; put(left + x, top + y, 1, 1, cut < 5 ? '#d9f8ff' : cut > 25 && cut < 29 ? '#ffd6ea' : y > TOP + 19 ? '#e4dcff' : '#ffffff'); }
            if (free[y][x]) put(left + x, top + y, 1, 1, free[y][x]);
        }
        for (const [x, y] of shadow) put(left + x, top + y, 1, 1, '#3d2f78');
        /* Stars that the ship has passed, falling towards the void. */
        for (let i = 0; i < 28; i++) { const x = 8 + i * 6, near = x > 100; if (i % 9 === 4) { put(left + x - 1, top + 41, 3, 1, GLASS[i % 6]); put(left + x, top + 40, 1, 3, GLASS[i % 6]); } else put(left + x, top + 41, near ? 2 : 1, 1, near ? '#b48cff' : '#8f86d8'); }
    }
    return {W, H, AT, TAIL, draw, craft};
});

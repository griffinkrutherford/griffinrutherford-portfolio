/*
 * Paints the street the maze is made of: rows of small houses seen from above and in front, cobbles, the neighbours' home and the wordmark.
 * put(x, y, w, h, colour) is all it needs, so the same painter serves a canvas and a test.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeStreet = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const TILE = 10, hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

    /* light, body, dark of a roof; plaster and its shade */
    const ROOFS = [['#b8654f', '#93463f', '#643039'], ['#a4566b', '#7d3a52', '#552a45'], ['#ad7650', '#865440', '#5b3a3a'], ['#80699a', '#5b4776', '#3e2f57']];
    const PLASTER = [['#b98f80', '#8a6266'], ['#a5858f', '#775c6b'], ['#b09a82', '#836d66'], ['#94798f', '#6b526e']];
    const LIT = '#ffd977', GLOW = '#fff2bd', UNLIT = '#4a3454', LINE = '#1f1128';

    function floor(put, W, H) {
        put(0, 0, W, H, '#38264a');
        for (let y = 0, row = 0; y < H; y += 4, row++) for (let x = -(row % 2) * 3; x < W; x += 6) {
            const n = hash(x, y);
            put(x, y, 5, 3, n > 0.82 ? '#493459' : n < 0.2 ? '#3a2849' : '#412e51');
            put(x, y, 4, 1, n > 0.6 ? '#523b62' : '#483356');
        }
    }

    /* solid(tx, ty) says where a house stands. Walls are six pixels thick; the roof is lifted by RISE, so a front shows under it. */
    const RISE = 4;
    function houses(put, solid, tw, th) {
        const W = tw * TILE, H = th * TILE, mask = new Uint8Array(W * H);
        const block = (x, y, w, h) => { for (let j = y; j < y + h && j < H; j++) mask.fill(1, j * W + x, j * W + Math.min(W, x + w)); };
        for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (solid(x, y)) {
            const px = x * TILE + 1, py = y * TILE + 3, r = solid(x + 1, y), d = solid(x, y + 1);
            block(px, py, r ? 18 : 8, 6);
            if (d) block(px, py, 8, 16);
            if (r && d && solid(x + 1, y + 1)) block(px, py, 18, 16);
        }
        const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x];
        const run = (x, y, dx, dy) => { let n = 0; while (at(x + dx * (n + 1), y + dy * (n + 1)) && n < 40) n++; return n; };
        const house = (x, y) => Math.floor(hash(Math.floor((x + (Math.floor(y / 40) % 2) * 13) / 27), Math.floor(y / 40) + 3) * 4) % 4;
        // light from the windows on the stones, then a line round everything
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) && !at(x, y + 1)) { put(x, y + 1, 1, 1, '#251633'); if (x % 9 > 1 && x % 9 < 7) put(x, y + 2, 1, 2, (x + y) % 2 ? '#7a5058' : '#5b3d55'); }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) { put(x - 1, y - RISE, 3, 1, LINE); put(x, y - RISE - 1, 1, 1, LINE); put(x - 1, y, 3, 1, LINE); }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) {
            const kind = house(x, y), roof = ROOFS[kind], [wall, shade] = PLASTER[kind], below = run(x, y, 0, 1);
            if (!at(x, y + 1)) { // the front of the house under the eaves
                const k = x % 9, edge = !at(x - 1, y) || !at(x + 1, y), lit = hash(Math.floor(x / 9), y) > 0.3;
                for (let j = 0; j < RISE; j++) put(x, y - j, 1, 1, edge ? shade : j === RISE - 1 ? shade : (k === 3 || k === 4 || k === 5) && j > 0 ? lit ? k === 4 && j === 2 ? GLOW : LIT : UNLIT : j === 0 ? shade : wall);
            }
            const left = run(x, y, -1, 0), right = run(x, y, 1, 0), up = run(x, y, 0, -1), wide = left + right > up + below;
            const from = wide ? up : left, to = wide ? below : right, ridge = Math.abs(from - to) < 1.5 + (from + to) % 2, along = wide ? x : y, across = wide ? y : x;
            const seam = at(x - 1, y) && house(x - 1, y) !== kind || at(x, y - 1) && house(x, y - 1) !== kind;
            const c = seam ? roof[2] : ridge ? roof[0] : from < to ? (along + (across % 4 > 1 ? 2 : 0)) % 4 === 0 ? roof[1] : across % 2 ? roof[0] : roof[1] : (along + (across % 4 > 1 ? 2 : 0)) % 4 === 0 || !to ? roof[2] : roof[1];
            put(x, y - RISE, 1, 1, c);
        }
        for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (solid(x, y) && solid(x + 1, y) && hash(x, y + 9) > 0.78) { // chimneys
            const px = x * TILE + 5, py = y * TILE - 2;
            put(px - 1, py - 1, 5, 5, LINE); put(px, py, 3, 1, '#d99a80'); put(px, py + 1, 3, 2, '#8a4648'); put(px + 2, py + 1, 1, 2, '#5f2f40');
        }
    }

    /* The neighbours' own front door: five tiles wide, four and a half tall, a way out at the bottom. open runs from 0 to 1. */
    function home(put, x, y, open = 1) {
        const p = (a, b, w, h, c) => put(x + a, y + b, w, h, c);
        p(1, 7, 48, 34, LINE); p(0, 5, 50, 13, LINE); p(3, 1, 44, 5, LINE); p(8, -2, 34, 4, LINE);
        for (let j = 0; j < 16; j++) { // a steep slate roof
            const inset = Math.max(1, 9 - j), w = 50 - inset * 2;
            for (let i = 0; i < w; i++) p(inset + i, j, 1, 1, j === 0 ? '#c5aed6' : (i + inset + (j % 4 > 1 ? 2 : 0)) % 4 === 0 ? '#57436f' : j % 2 ? '#8068a0' : '#725a92');
        }
        p(1, 16, 48, 2, '#46355c');
        p(3, 18, 44, 22, '#e9b994'); p(3, 18, 44, 1, '#b0776c'); p(44, 19, 3, 21, '#c08a78'); // front
        for (let j = 21; j < 40; j += 4) for (let i = 4; i < 44; i += 11) p(i + (j % 8 ? 5 : 0), j, 3, 1, '#d8a182');
        p(35, -6, 7, 9, LINE); p(36, -5, 5, 2, '#ffb68c'); p(36, -3, 5, 5, '#a8504a'); p(39, -3, 2, 5, '#783546'); // chimney
        p(21, 4, 8, 8, LINE); p(22, 5, 6, 6, '#e9b994'); p(23, 6, 4, 4, LIT); p(24, 6, 1, 4, '#9a5a4a'); // attic
        for (const wx of [5, 36]) { // windows with curtains and a flower box
            p(wx, 22, 9, 10, LINE); p(wx + 1, 23, 7, 8, LIT); p(wx + 1, 23, 2, 5, '#f09a7e'); p(wx + 6, 23, 2, 5, '#f09a7e'); p(wx + 4, 23, 1, 8, '#9a5a4a'); p(wx + 3, 25, 1, 3, GLOW);
            p(wx - 1, 31, 11, 3, LINE); p(wx, 32, 9, 1, '#a8504a');
            for (let i = 0; i < 9; i += 2) { p(wx + i, 30, 1, 1, '#6cc45e'); p(wx + i + (i % 4 ? 0 : 1), 29, 1, 1, i % 4 ? '#e0c2ff' : '#ff8f9c'); }
        }
        p(17, 20, 16, 21, LINE); p(18, 21, 14, 20, '#8a4a3c'); p(20, 23, 10, 18, '#2b1530'); // frame
        p(20, 23, 10, 18, LIT); p(22, 25, 6, 16, GLOW); p(20, 23, 10, 1, '#e39a4e');
        const leaf = Math.round(10 - open * 7); // the door swings in to the left
        p(20, 23, leaf, 18, '#2f8f86'); p(20, 23, 1, 18, '#7fd6c4'); p(20 + leaf - 1, 23, 1, 18, '#1b5a5c');
        if (leaf > 5) { p(22, 26, 4, 5, '#226e6b'); p(20 + leaf - 3, 32, 1, 2, '#f5bd3f'); }
        p(15, 24, 2, 4, LINE); p(15, 25, 1, 2, GLOW); p(33, 24, 2, 4, LINE); p(34, 25, 1, 2, GLOW); // lamps
        p(15, 40, 20, 3, LINE); p(16, 40, 18, 2, '#dac6cf'); p(16, 42, 18, 1, '#9c8496'); // two steps
        p(13, 43, 24, 3, LINE); p(14, 43, 22, 1, '#dac6cf'); p(14, 44, 22, 1, '#9c8496');
        p(16, 46, 18, 5, LINE); p(17, 46, 16, 4, '#c98a4a'); for (let i = 0; i < 16; i += 2) p(17 + i, 46 + i / 2 % 2, 1, 3, '#a4672f'); p(20, 47, 10, 2, '#f3d79a'); // the doormat
    }

    /* ---------- The wordmark ---------- */

    const INK = {W: '#fbe9cf', w: '#d9ab8c', R: '#ea5545', r: '#ff9678', d: '#ad3040', L: LIT, l: GLOW, T: '#69d9be', s: '#ffe3c8', S: '#5a2140', G: '#f2b63c'};
    const SMALL = {
        a: ['..#####...', '.#######..', '.##...###.', '.......##.', '..#######.', '.########.', '###...###.', '##.....##.', '###...###.', '.#########', '..####.###'],
        m: ['##.###..###..', '#############', '###..###..###', '##....##...##', '##....##...##', '##....##...##', '##....##...##', '##....##...##', '##....##...##', '##....##...##', '##....##...##'],
        e: ['..#####..', '.#######.', '###...###', '##.....##', '#########', '#########', '##.......', '##.......', '###...###', '.#######.', '..#####..'],
        n: ['##.####..', '########.', '###...###', '##.....##', '##.....##', '##.....##', '##.....##', '##.....##', '##.....##', '##.....##', '##.....##'],
        t: ['.##....', '.##....', '.##....', '######.', '######.', '.##....', '.##....', '.##....', '.##....', '.##....', '.##..##', '.######', '..####.']
    };
    const WORD = {W: 164, H: 46};
    /* aMAZEment: gate posts and a banner for the M, a house for the A, stairs for the Z, shelves for the E, and small letters cut from leather. */
    function wordmark(put, ox, oy) {
        const {W, H} = WORD, cells = Array.from({length: H}, () => Array(W).fill(''));
        const box = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) cells[j][i] = c; };
        const small = (x, letter) => { const rows = SMALL[letter]; rows.forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') cells[36 - rows.length + j][x + i] = j < 1 || rows[j - 1][i] !== '#' ? 'r' : 'R'; })); };
        small(2, 'a');
        box(16, 9, 6, 27, 'W'); box(36, 9, 6, 27, 'W'); box(15, 7, 8, 3, 'G'); box(35, 7, 8, 3, 'G');
        for (let i = 0; i < 7; i++) { box(22 + i, 12 + i, 1, 7, 'W'); box(35 - i, 12 + i, 1, 7, 'W'); }
        box(61, 3, 4, 8, 'd'); box(60, 2, 6, 2, 'r');
        for (let i = 0; i < 13; i++) { box(56 - i, 4 + i, i * 2 + 2, 1, 'R'); box(56 - i, 4 + i, 2, 1, 'r'); if (i % 3 === 2) for (let k = 57 - i + 2 + i % 2; k < 56 + i; k += 4) cells[4 + i][k] = 'd'; }
        box(47, 17, 20, 19, 'W'); box(52, 21, 10, 15, 'S'); box(53, 22, 8, 14, 'L'); box(55, 25, 4, 11, 'l');
        box(73, 9, 21, 6, 'W'); box(73, 30, 21, 6, 'W');
        for (let i = 0; i < 5; i++) box(87 - i * 3, 15 + i * 3, 7, 3, 'W');
        box(99, 9, 6, 27, 'W'); box(105, 9, 12, 5, 'W'); box(105, 20, 9, 5, 'W'); box(105, 31, 12, 5, 'W');
        box(108, 15, 2, 5, 'T'); box(110, 16, 1, 4, 'R'); box(111, 17, 2, 3, 'L'); box(107, 28, 5, 3, 'G'); box(108, 26, 3, 2, 'd');
        small(121, 'm'); small(137, 'e'); small(148, 'n'); small(158 - 1, 't');
        const at = (x, y) => cells[y] && cells[y][x];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) { put(ox + x - 1, oy + y - 1, 3, 5, LINE); }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === 'W' || at(x, y) && !at(x, y + 1)) if (!at(x, y + 1)) put(ox + x, oy + y + 1, 1, 'Rrd'.includes(at(x, y)) ? 1 : 2, 'Rrd'.includes(at(x, y)) ? INK.d : '#8f5a5e');
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const c = at(x, y);
            if (c) put(ox + x, oy + y, 1, 1, c === 'W' ? !at(x + 1, y) ? INK.w : (x * 7 + y * 3) % 23 === 0 ? '#eed4b4' : INK.W : INK[c]);
        }
        // one thread runs under the whole word, and out of it
        for (let x = 3; x < 152; x++) if (x % 5 < 3) put(ox + x, oy + 42, 1, 1, INK.r);
    }

    return {TILE, ROOFS, floor, houses, home, WORD, wordmark, hash};
});

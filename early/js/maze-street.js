/*
 * Paints what the mazes are built of. A wall is a raised thing: a top seen from above and a front that shows under it.
 * Each world brings a material (what its tops and fronts are made of), a floor and its own front door for the neighbours.
 * Everything is drawn once on a board of pixels, so the same painter serves a canvas and a test.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeStreet = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const TILE = 10, hash = (x, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
    const parsed = new Map();
    const rgb = c => { let v = parsed.get(c); if (!v) { v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); parsed.set(c, v); } return v; };
    const hex = v => '#' + v.map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('');
    const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * k)); };

    /* A picture in memory. */
    function createBoard(w, h) {
        const data = new Uint8ClampedArray(w * h * 4);
        return {
            w, h, data,
            put(x, y, bw, bh, colour) {
                const [r, g, b] = rgb(colour);
                for (let j = Math.max(0, y); j < Math.min(h, y + bh); j++) for (let i = Math.max(0, x); i < Math.min(w, x + bw); i++) { const at = (j * w + i) * 4; data[at] = r; data[at + 1] = g; data[at + 2] = b; data[at + 3] = 255; }
            }
        };
    }

    /* ---------- Floors: quiet, so that people and coins stand out ---------- */

    const FLOORS = {
        street: {base: '#4b3b62', line: '#3b2d50', spot: '#584774'}, ice: {base: '#527fa4', line: '#467297', spot: '#6795b8'}, cellar: {base: '#3a3a45', line: '#2c2c36', spot: '#474754'},
        factory: {base: '#666b75', line: '#555a63', spot: '#7d838e'}, moon: {base: '#57527a', line: '#4c476d', spot: '#6d6890'}, clock: {base: '#4b4459', line: '#3a3447', spot: '#5a536a'}, glitch: {base: '#36463f', line: '#2a3831', spot: '#43564d'}
    };
    function floor(put, W, H, name = 'street') {
        const {base, line, spot} = FLOORS[name];
        put(0, 0, W, H, base);
        if (name === 'clock') { for (let y = 0; y < H; y += 5) put(0, y, W, 1, line); for (let y = 0; y < H; y += 5) for (let x = (y * 7) % 31; x < W; x += 37) put(x, y, 1, 5, line); return; }
        if (name === 'factory') { for (let y = 0; y < H; y += 20) put(0, y, W, 1, line); for (let x = 0; x < W; x += 20) put(x, 0, 1, H, line); for (let y = 2; y < H; y += 20) for (let x = 2; x < W; x += 20) put(x, y, 1, 1, spot); return; }
        for (let y = 0, row = 0; y < H; y += 5, row++) for (let x = -(row % 2) * 4; x < W; x += 8) {
            const n = hash(x, y);
            if (name === 'moon' ? n > 0.86 : n > 0.8) put(x + 1, y + 1, name === 'moon' ? 2 : 5, name === 'moon' ? 1 : 3, spot);
            if (name === 'street' || name === 'cellar') { if (n < 0.34) put(x, y, 1, 4, line); if (n < 0.5) put(x, y + 4, 8, 1, line); }
        }
    }

    /* ---------- Walls ---------- */

    const LIT = '#ffd977', GLOW = '#fff2bd', LINE = '#170c20';
    const ROOFS = [['#c9806a', '#a5574b', '#6d3840'], ['#bd7383', '#944c62', '#61324c'], ['#c4936a', '#9a6a4c', '#653f40'], ['#9a83b4', '#71598e', '#483863']];
    const PLASTER = [['#cba38f', '#8d6568'], ['#b898a0', '#7b606f'], ['#c0aa8e', '#86706a'], ['#a68ba0', '#6e5572']];
    /* Patches of another stuff inside one level: 0, 1 or 2, with a ragged border. */
    const patch = (x, y) => { const v = Math.sin(x / 41 + Math.sin(y / 27) * 1.5) + Math.sin(y / 37 + x / 90 + 2) * 0.8 + ((x * 3 + y * 5) % 7) * 0.02; return v > 0.55 ? 1 : v < -0.75 ? 2 : 0; };
    const wave = (x, y) => Math.sin(x / 6 + Math.sin(y / 9) * 2) * 0.9 + Math.sin(y / 5 + x / 17) * 0.8;
    /* What rises where. worn, if there is one, moves the edge of a block in or out by up to two pixels. at is {x, y, up, down, left, right}: how far the wall goes on from a pixel in each direction. j counts up from the ground. */
    const MATERIALS = {
        street: {
            rise: 4,
            house: (x, y) => Math.floor(hash(Math.floor((x + (Math.floor(y / 40) % 2) * 13) / 27), Math.floor(y / 40) + 3) * 4) % 4,
            front(p, j, lit) {
                const kind = this.house(p.x, p.y), [wall, shade] = PLASTER[kind], k = p.x % 9;
                if (!p.left || !p.right || j === 3 || j === 0) return shade;
                return k > 2 && k < 6 ? lit || hash(Math.floor(p.x / 9), p.y) > 0.35 ? k === 4 && j === 2 ? GLOW : LIT : '#4a3454' : wall;
            },
            top(p) {
                const kind = this.house(p.x, p.y), roof = ROOFS[kind], wide = p.left + p.right > p.up + p.down, from = wide ? p.up : p.left, to = wide ? p.down : p.right, along = wide ? p.x : p.y, across = wide ? p.y : p.x;
                if (p.left && this.house(p.x - 1, p.y) !== kind || p.up && this.house(p.x, p.y - 1) !== kind) return roof[2];
                if (Math.abs(from - to) < 1.5 + (from + to) % 2) return roof[0];
                const tile = (along + (across % 4 > 1 ? 2 : 0)) % 4 === 0;
                return from < to ? tile ? roof[1] : across % 2 ? roof[0] : roof[1] : tile || !to ? roof[2] : roof[1];
            }
        },
        ice: { // a glacier, packed snow, and bare rock under it; for the near view see maze-skin.js
            rise: 4,
            worn: (x, y) => patch(x, y) === 2 ? wave(x, y) * 0.6 : wave(x, y) + 0.4,
            front(p, j) {
                const kind = patch(p.x, p.y);
                if (kind === 1) return j === 3 ? '#f4f8fb' : (p.x + j) % 9 < 2 ? '#b9cbdb' : '#cddbe7';
                if (kind === 2) return j === 3 ? '#e6eff6' : (p.x >> 1) % 5 === j % 5 ? '#5a6278' : '#6f7890';
                return !p.left || !p.right ? '#4f7fae' : (p.x * 7 + (p.x >> 2)) % 13 < 2 ? '#b4d9ec' : p.x % 9 === 0 ? '#4f7fae' : '#7baed0';
            },
            top(p) {
                const kind = patch(p.x, p.y), drift = Math.sin(p.x / 9 + p.y / 4) + Math.sin(p.y / 7) > 0.9;
                if (kind === 1 || p.up < 2 + wave(p.x, 0)) return drift ? '#d3e0ec' : hash(p.x, p.y) > 0.95 ? '#ffffff' : '#e9f0f6';
                if (kind === 2) return !p.left ? '#a9b2c4' : drift ? '#e0e9f1' : (p.x + p.y * 2 + (p.y >> 3) * 5) % 17 < 2 ? '#6f7890' : '#8d96ab';
                return !p.left ? '#d3e6f4' : (p.x * 2 + p.y) % 23 === 0 ? '#d3e6f4' : Math.sin(p.x / 5 + p.y / 7) + Math.sin(p.y / 4) > 0.9 ? '#8db3d2' : '#a3c3dd';
            }
        },
        cellar: {
            rise: 5,
            front(p, j) { // shelves with jars
                if (!p.left || !p.right || j === 0 || j === 4) return j === 4 ? '#8a5f3e' : '#54361f';
                const k = p.x % 5, n = hash(Math.floor(p.x / 5), p.y);
                return k === 0 || k === 4 || n < 0.18 ? '#1c1013' : j === 3 ? k === 2 ? '#d9c9a4' : '#1c1013' : ['#b5533c', '#c98f35', '#6f8a4a', '#7a5a8c'][Math.floor(n * 40) % 4];
            },
            top: p => !p.up || !p.left ? '#a07650' : p.y % 5 === 0 ? '#4b301e' : (p.x + (p.y / 5 | 0) * 17) % 29 === 0 ? '#4b301e' : hash(p.x >> 2, p.y) > 0.8 ? '#7a5536' : '#694829'
        },
        factory: { // machines under sheet metal, brick, and pallets
            rise: 5,
            near: {
                line: '#41454f',
                front(p, j) {
                    const kind = patch(p.x, p.y);
                    if (kind === 1) return j % 2 ? '#7a4438' : '#8d5143';
                    if (kind === 2) return j === 4 || j === 0 ? '#8a6238' : '#73512f';
                    return j === 4 ? '#93a1b1' : j === 0 || !p.left || !p.right ? '#4b5563' : (p.x + j) % 6 < 3 ? '#a3843a' : '#6f6236';
                },
                top(p) {
                    const kind = patch(p.x, p.y);
                    if (kind === 1) return p.y % 4 === 0 || (p.x + (p.y >> 2) % 2 * 4) % 8 === 0 ? '#985946' : '#a8624d';
                    if (kind === 2) return p.x % 5 === 0 || p.y % 14 < 2 ? '#8a6238' : '#9f7545';
                    return !p.up || !p.left ? '#98a5b4' : p.x % 20 === 0 || p.y % 20 === 0 ? '#717e8d' : (p.x + p.y) % 20 < 3 ? '#8b99a8' : '#808e9e';
                }
            },
            front(p, j) {
                const kind = patch(p.x, p.y);
                if (kind === 1) return j % 2 ? '#7a4438' : (p.x + j) % 6 === 0 ? '#5f332c' : '#a15c48';
                if (kind === 2) return p.x % 8 < 2 || j === 4 || j === 0 ? '#8a6238' : '#3a2a22';
                return j === 4 ? '#aab6c4' : j === 0 ? '#2b313b' : !p.left || !p.right ? '#4b5563' : p.x % 20 > 12 && p.x % 20 < 17 ? j === 2 ? p.x % 2 ? '#ff7a3d' : '#ffc24a' : '#39414d' : (p.x + j) % 6 < 3 ? '#e2b126' : '#2a2620';
            },
            top(p) {
                const kind = patch(p.x, p.y);
                if (kind === 1) return p.y % 4 === 0 ? '#8d5143' : (p.x + (p.y >> 2) % 2 * 4) % 8 === 0 ? '#8d5143' : hash(p.x >> 3, p.y >> 2) > 0.7 ? '#c07a5f' : '#ad6650';
                if (kind === 2) return p.x % 5 === 0 ? '#5d432c' : p.y % 14 < 2 ? '#8a6238' : (p.y + p.x * 3) % 11 === 0 ? '#93683d' : '#b3854f';
                return !p.up || !p.left ? '#b9c6d4' : p.x % 10 === 4 && p.y % 10 === 4 ? '#d5dfe9' : p.x % 20 === 0 || p.y % 20 === 0 ? '#5a6675' : (p.x + p.y) % 20 < 3 ? '#93a1b1' : '#808e9e';
            }
        },
        moon: { // dust, rust and basalt, with craters that bite into the edge
            rise: 5,
            worn(x, y) {
                let edge = wave(x, y) * 1.1;
                for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = Math.floor(x / 15) + a, v = Math.floor(y / 15) + b, n = hash(u, v + 40); if (n < 0.45) continue; const dx = x - (u + hash(u, v)) * 15, dy = y - (v + hash(v, u)) * 15, r = 2.5 + n * 3; if (dx * dx + dy * dy < r * r) edge = -2.4; } // a thin wall keeps its middle
                return edge;
            },
            front(p, j) { const kind = patch(p.x, p.y), [lip, rock, crack] = [['#8583ad', '#5d5a8a', '#4b4875'], ['#c08a78', '#8d5a55', '#704349'], ['#6f8794', '#465763', '#37454f']][kind]; return hash(p.x, p.y) > 0.95 && j > 0 && j < 4 ? '#8df0e0' : j === 4 ? lip : (p.x + j * 3) % 11 < 3 ? crack : rock; },
            top(p) {
                const [light, dust, deep, rim, grain] = [['#cfcde8', '#a09fc6', '#7a78a6', '#bdbbdc', '#b3b2d6'], ['#ecc6ae', '#c08e7e', '#935f5c', '#dcae98', '#cd9e8b'], ['#c4d8df', '#8ea6b0', '#647b86', '#aabfc8', '#9db4bd']][patch(p.x, p.y)];
                const cx = p.x % 19 - 9, cy = (p.y + ((p.x / 19 | 0) % 3) * 5) % 16 - 7, r = cx * cx + cy * cy * 1.6;
                return !p.up || !p.left || !p.right || !p.down ? light : r < 8 ? deep : r < 17 ? cy < 0 ? deep : rim : hash(p.x, p.y) > 0.9 || Math.sin(p.x / 7 + p.y / 5) > 0.93 ? grain : dust;
            }
        },
        clock: {
            rise: 5,
            front(p, j) { // a long case with little pendulums behind glass
                const k = p.x % 11;
                return j === 4 ? '#e8b04a' : j === 0 ? '#3b1c1c' : !p.left || !p.right || k === 0 || k === 6 ? '#6e3a2c' : k < 6 ? j === 1 && k === 3 || j === 2 && k > 1 && k < 5 ? '#ffd977' : k === 3 ? '#c98a3a' : '#1f0f12' : '#8a4b36';
            },
            top: p => !p.up || !p.left ? '#b0714f' : p.down < 1 ? '#94592b' : (p.x + (Math.abs(p.y % 12 - 6) >> 1)) % 6 === 0 ? '#51291f' : p.y % 12 === 0 ? '#8a5640' : '#6d3c2c'
        },
        house: { // the walls of a home with its ceiling taken off
            rise: 6,
            near: {
                line: '#472c3a',
                front: (p, j) => j === 0 ? '#5a3a34' : j === 1 ? '#7c5447' : !p.left || !p.right ? '#7d5a50' : j === 5 ? '#a08372' : '#8f6d5e',
                top: p => p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2 ? '#9f8270' : '#7d5c54'
            },
            front: (p, j) => j === 0 ? '#4a2c24' : j === 1 ? '#8a5a44' : !p.left || !p.right ? '#7d5a50' : j === 5 ? '#e0c49a' : p.x % 6 === 2 && j === 3 ? '#e79a7c' : p.x % 6 < 3 ? '#b98f78' : '#a87f6c',
            top: p => !p.up || !p.left ? '#f3dfc0' : p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2 ? '#c9ab8c' : (p.x + p.y) % 6 === 0 ? '#6d4c46' : '#7d5a50'
        },
        glitch: { // sheets of the street's ledger, stacked
            rise: 3,
            front: (p, j) => j % 2 ? '#cfc6a6' : '#8f8767',
            top: p => !p.up || !p.left ? '#e9e2c4' : p.x % 27 === 5 ? '#c97f7a' : p.y % 4 === 0 ? '#b0bcae' : p.y % 4 === 2 && hash(p.x >> 1, p.y) > 0.62 ? '#a39d92' : '#d2caac'
        }
    };

    /* The same blocks with another edge: worn(x, y) pixels further out, or in. */
    function wear(stones, W, H, worn) {
        const out = new Uint8Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const is = stones[y * W + x]; let far = 9;
            for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const u = Math.max(0, Math.min(W - 1, x + a)), v = Math.max(0, Math.min(H - 1, y + b)); if (stones[v * W + u] !== is) far = Math.min(far, a * a + b * b); }
            out[y * W + x] = (is ? Math.sqrt(far) : 1 - Math.sqrt(far)) + worn(x, y) > 0.5 ? 1 : 0;
        }
        return out;
    }
    /* What leans against a block and reaches over its edge, a few to a level: rows of letters and their colors. */
    const LEANS = {
        factory: [['kkkkkkk', 'kaaaaak', 'kabbbak', 'kababak', 'kabbbak', 'kaaaaak', 'kkkkkkk'], ['.kkkkkkkkk.', 'kcddddddcck', 'kceeeeeecek', '.kkkkkkkkk.'], ['.kkk.', 'kfffk', 'kgfgk', 'kfffk', 'kgfgk', 'kfffk', '.kkk.']],
        ice: [['...kkk...', '..kwwwk..', '.kwwwwsk.', 'kwwwwwssk', 'kkkkkkkkk'], ['...k...', '..khk..', '.khhwk.', '..khk..', '.khhhk.', 'khhhhwk', '.kktkk.', '..kkk..']],
        moon: [['..kkkk..', '.kmmmnk.', 'kmmnnnnk', 'kmnnnnok', '.kkkkkk.'], ['.kkk.', 'kmmnk', 'kmnok', '.kkk.']]
    };
    const LEAN = {k: LINE, a: '#a87740', b: '#d3a561', c: '#c2cbd6', d: '#8a97a6', e: '#6b7785', f: '#c25a3a', g: '#8e3d2c', w: '#ffffff', s: '#c3d6e6', h: '#3f7566', t: '#7a5236', m: '#d8d2e6', n: '#a39dbd', o: '#77718f'};

    /* solid(tx, ty) says where a wall stands. tint, if there is one, colours the tops a little; lit wakes every window. Nothing leans or stands on the first `clear` rows. */
    function walls(put, solid, tw, th, name = 'street', {tint = null, lit = false, near = false, clear = 0} = {}) {
        const W = tw * TILE, H = th * TILE, stones = new Uint8Array(W * H), stuff = MATERIALS[name], {rise} = stuff, {line = LINE, top = stuff.top, front = stuff.front} = near && stuff.near || {};
        const block = (x, y, w, h) => { for (let j = y; j < y + h && j < H; j++) stones.fill(1, j * W + x, j * W + Math.min(W, x + w)); };
        for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) if (solid(x, y)) {
            const px = x * TILE + 2, py = y * TILE + 3, right = solid(x + 1, y), down = solid(x, y + 1);
            block(px, py, 6, 6);
            if (right) block(px, py, 16, 6);
            if (down) block(px, py, 6, 16);
            if (right && down && solid(x + 1, y + 1)) block(px, py, 16, 16);
        }
        const mask = stuff.worn ? wear(stones, W, H, stuff.worn) : stones, at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x], runs = [0, 1, 2, 3].map(() => new Uint8Array(W * H));
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) { runs[0][y * W + x] = at(x, y - 1) ? Math.min(60, runs[0][(y - 1) * W + x] + 1) : 0; runs[1][y * W + x] = at(x - 1, y) ? Math.min(60, runs[1][y * W + x - 1] + 1) : 0; }
        for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) if (at(x, y)) { runs[2][y * W + x] = at(x, y + 1) ? Math.min(60, runs[2][(y + 1) * W + x] + 1) : 0; runs[3][y * W + x] = at(x + 1, y) ? Math.min(60, runs[3][y * W + x + 1] + 1) : 0; }
        const each = visit => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y * W + x]) visit(x, y); };
        each((x, y) => { put(x - 1, y - rise, 3, 1, line); put(x, y - rise - 1, 1, 1, line); put(x - 1, y, 3, 1, line); put(x, y + 1, 1, 1, line); });
        const p = {x: 0, y: 0, up: 0, left: 0, down: 0, right: 0};
        each((x, y) => {
            const i = y * W + x;
            p.x = x; p.y = y; p.up = runs[0][i]; p.left = runs[1][i]; p.down = runs[2][i]; p.right = runs[3][i];
            if (!p.down) for (let j = 0; j < rise; j++) put(x, y - j, 1, 1, front.call(stuff, p, j, lit));
            let c = top.call(stuff, p);
            if (tint) c = mix(c, tint, name === 'street' ? 0.2 : name === 'glitch' ? 0 : 0.08);
            put(x, y - rise, 1, 1, lit ? mix(c, '#fff2d0', 0.4) : c);
        });
        const leans = LEANS[name];
        if (leans) for (let y = Math.max(1, clear); y < th - 1; y++) for (let x = 1; x < tw - 1; x++) if (solid(x, y) && !solid(x, y + 1) && hash(x + 3, y + 21) > 0.78) {
            const rows = leans[Math.floor(hash(y, x) * leans.length)], px = x * TILE + 5 - (rows[0].length >> 1), py = y * TILE + 11 - rows.length;
            rows.forEach((row, b) => [...row].forEach((key, a) => { if (key !== '.') put(px + a, py + b, 1, 1, LEAN[key]); }));
        }
        if (name === 'street') for (let y = Math.max(1, clear); y < th; y++) for (let x = 0; x < tw; x++) if (solid(x, y) && solid(x + 1, y) && hash(x, y + 9) > 0.84) { // chimneys
            const px = x * TILE + 6, py = y * TILE - 2;
            put(px - 1, py - 1, 5, 5, LINE); put(px, py, 3, 1, '#e0a68c'); put(px, py + 1, 3, 2, '#95504e'); put(px + 2, py + 1, 1, 2, '#653244');
        }
    }

    /* ---------- The neighbours' front door ---------- */

    const HOMES = {
        street: {roof: ['#c5aed6', '#8068a0', '#725a92', '#57436f'], front: ['#efc29c', '#c08a78', '#d8a182'], door: ['#7fd6c4', '#2f8f86', '#1b5a5c'], step: '#e6d3da', mat: ['#c98a4a', '#a4672f', '#f3d79a']},
        ice: {roof: ['#ffffff', '#eaf5ff', '#d3e8f8', '#b5d2ea'], front: ['#b9ddf2', '#7fb0d6', '#d9f1ff'], door: ['#ffb29c', '#d9614f', '#8f3440'], step: '#f0f8ff', mat: ['#d9614f', '#a83f42', '#ffd9c8']},
        cellar: {roof: ['#c08a5a', '#8a5f3e', '#76502f', '#54361f'], front: ['#7d6a68', '#574849', '#938080'], door: ['#e0b878', '#a8733a', '#6b4420'], step: '#a79a98', mat: ['#6f8a4a', '#4d6433', '#c9d3a0']},
        factory: {roof: ['#d5dfe9', '#8b9aab', '#7a899a', '#56626f'], front: ['#c9873c', '#8a5626', '#e0a85a'], door: ['#ffe08a', '#e2b126', '#8f6a14'], step: '#aab6c4', mat: ['#39414d', '#2a2f39', '#e2b126']},
        moon: {roof: ['#ffffff', '#dfe4ff', '#c6cbf0', '#9a9fd0'], front: ['#c6cbf0', '#8a8fc4', '#e6e9ff'], door: ['#ffc1a0', '#f07a4a', '#a3452c'], step: '#d3d2ee', mat: ['#3ca79c', '#26706c', '#c2fff2']},
        clock: {roof: ['#ffd977', '#b3623f', '#9c5236', '#6a3026'], front: ['#d99a62', '#93573a', '#efbd86'], door: ['#8fd0a8', '#2f7a5c', '#1c4a3c'], step: '#e6c79a', mat: ['#7a2f4a', '#571f36', '#f0b84a']}
    };
    HOMES.glitch = {...HOMES.street, roof: ['#fffbe6', '#f0ead0', '#dcd4b4', '#b5ac88'], front: ['#fffbe6', '#cfc6a6', '#e08a86']};
    HOMES.flesh = {roof: ['#ffd9d0', '#d98a94', '#c87684', '#9c5470'], front: ['#eeb0a8', '#b56f80', '#ffd0c4'], door: ['#fff4ec', '#e0d0d0', '#a88a9c'], step: '#fff4ec', mat: ['#c25a72', '#963f5e', '#ff9aa8']}; // asleep, and warm
    HOMES.house = {roof: ['#f3dfc0', '#9a6a4c', '#865840', '#5f3c30'], front: ['#c9a184', '#8f6a58', '#dcb898'], door: ['#c8e0b0', '#7f9a55', '#4f6638'], step: '#f3dfc0', mat: ['#8a4a5a', '#683446', '#f0b8a0']}; // a doll's house, in a house
    HOMES.hum = {roof: ['#8d86c8', '#2a2450', '#221d42', '#4a4480'], front: ['#1c1838', '#4a4480', '#2a2450'], door: ['#c9c4ff', '#4a4480', '#2a2450'], step: '#8d86c8', mat: ['#2a2450', '#1c1838', '#6a63a0']};
    const HOME = {w: 50, h: 34};
    /* x, y is the upper left corner of a house 50 wide and 34 tall; the steps and the doormat lie below it, on the street. open runs from 0 to 1. */
    function home(put, x, y, open = 1, name = 'street') {
        const {roof, front, door, step, mat} = HOMES[name] || HOMES.street, p = (a, b, w, h, c) => put(x + a, y + b, w, h, c);
        if (HOMES[name]?.draw) { HOMES[name].draw(p); return; } // a boss's place has no cottage in it
        p(1, 5, 48, 30, LINE); p(0, 6, 50, 8, LINE); p(5, 0, 40, 7, LINE); p(8, -2, 34, 3, LINE);
        for (let j = 0; j < 13; j++) {
            const inset = Math.max(1, 8 - j), w = 50 - inset * 2;
            for (let i = 0; i < w; i++) p(inset + i, j - 1, 1, 1, j === 0 ? roof[0] : (i + inset + (j % 4 > 1 ? 2 : 0)) % 4 === 0 ? roof[3] : j % 2 ? roof[1] : roof[2]);
        }
        p(1, 12, 48, 1, LINE);
        p(3, 13, 44, 21, front[0]); p(3, 13, 44, 1, front[1]); p(44, 13, 3, 21, front[1]);
        for (let j = 16; j < 33; j += 4) for (let i = 4; i < 44; i += 11) p(i + (j % 8 ? 5 : 0), j, 3, 1, front[2]);
        p(35, -7, 7, 8, LINE); p(36, -6, 5, 2, '#ffb68c'); p(36, -4, 5, 4, '#a8504a'); p(39, -4, 2, 4, '#783546'); // chimney
        for (const wx of [3, 34]) { // two wide windows with a flower box: whoever waits looks out of them (js/pacman.js)
            p(wx, 14, 13, 13, LINE); p(wx + 1, 15, 11, 11, LIT); p(wx + 3, 16, 7, 9, GLOW); p(wx + 1, 15, 11, 1, '#f09a7e');
            p(wx - 1, 26, 15, 3, LINE); p(wx, 27, 13, 1, '#a8504a');
            for (let i = 0; i < 13; i += 2) { p(wx + i, 26, 1, 1, '#6cc45e'); if (i % 4) p(wx + i, 25, 1, 1, i % 3 ? '#e0c2ff' : '#ff8f9c'); }
        }
        p(17, 14, 16, 21, LINE); p(18, 15, 14, 20, '#8a4a3c');
        p(20, 17, 10, 18, LIT); p(22, 19, 6, 16, GLOW); p(20, 17, 10, 1, '#e39a4e');
        const leaf = Math.round(10 - open * 7); // the door swings in to the left
        p(20, 17, leaf, 18, door[1]); p(20, 17, 1, 18, door[0]); p(19 + leaf, 17, 1, 18, door[2]);
        if (leaf > 5) { p(22, 20, 4, 5, door[2]); p(17 + leaf, 26, 1, 2, '#f5bd3f'); }
        p(15, 34, 20, 3, LINE); p(16, 34, 18, 1, step); p(16, 35, 18, 1, mix(step, '#4a3454', 0.4));
        p(17, 37, 16, 5, LINE); p(18, 37, 14, 4, mat[0]); for (let i = 0; i < 14; i += 2) p(18 + i, 37 + i / 2 % 2, 1, 3, mat[1]); p(21, 38, 8, 2, mat[2]); // the doormat
    }

    /* ---------- Ways out: a cellar door in one house that comes up in another, or an alley under an arch ---------- */

    function cellarDoor(put, x, y, name) {
        const {door, step} = HOMES[name] || HOMES.street, p = (a, b, w, h, c) => put(x + a, y + b, w, h, c);
        p(-2, -3, 14, 14, LINE); p(-1, -2, 12, 2, step); p(0, 0, 10, 10, '#0b0610');
        for (let j = 0; j < 4; j++) p(1, 2 + j * 2, 8, 1, mix('#0b0610', step, 0.16 + j * 0.2)); // steps, lighter where the street light reaches them
        p(-1, 0, 2, 10, door[1]); p(9, 0, 2, 10, door[1]); p(-1, 0, 1, 10, door[0]); p(10, 0, 1, 10, door[2]); p(0, 5, 1, 1, '#f5bd3f'); p(9, 5, 1, 1, '#f5bd3f');
    }
    function alley(put, x, y, name, right) {
        const {step} = HOMES[name] || HOMES.street, p = (a, w, h, b, c) => put(right ? x + 10 - a - w : x + a, y + b, w, h, c);
        p(0, 3, 12, -1, '#0b0610'); p(3, 2, 12, -1, '#140b1c');
        p(5, 4, 3, -4, LINE); p(5, 4, 3, 10, LINE); p(6, 2, 2, -4, step); p(6, 2, 2, 11, step); p(8, 1, 2, -3, LIT); // posts and a lamp
    }

    /* The home and the ways out alone, for worlds that build their own walls. */
    function fixtures(maze, name, doors, board = createBoard(maze.W * TILE, maze.H * TILE)) {
        const door = maze.door, down = maze.exit > door;
        for (let y = 0; y < maze.H; y++) {
            for (const x of [0, maze.W - 1]) if (maze.rows[y][x] === '_') alley(board.put, x * TILE, y * TILE, name, x > 0);
            if (doors) for (let x = 0; x < maze.W; x++) if (maze.portal[maze.id(x, y)] >= 0) cellarDoor(board.put, x * TILE, y * TILE, name);
        }
        home(board.put, door % maze.W * TILE + 5 - HOME.w / 2, (((door / maze.W) | 0) - (down ? 2 : 0)) * TILE - 5, 1, name);
        return board;
    }

    /* The whole still picture of a maze: floor, walls, home and ways out. */
    function paint(maze, name, options) {
        const board = createBoard(maze.W * TILE, maze.H * TILE), door = maze.door, dx = door % maze.W, dy = (door / maze.W) | 0, down = maze.exit > door;
        const own = (x, y) => Math.abs(x - dx) < 3 && (down ? y <= dy && y > dy - 3 : y >= dy && y < dy + 3);
        const solid = (x, y) => y >= 0 && y < maze.H && x >= 0 && x < maze.W && maze.rows[y][x] === '#' && !own(x, y);
        if (options.floor) floor(board.put, board.w, board.h, name);
        walls(board.put, solid, maze.W, maze.H, name, options);
        fixtures(maze, name, options.doors, board);
        return board;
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
    const WORD = {W: 166, H: 44};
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

    return {TILE, FLOORS, MATERIALS, HOMES, HOME, createBoard, floor, walls, home, fixtures, paint, WORD, wordmark, hash, mix, patch, wave};
});

/*
 * Pictures of Bank Two. Both halves are painted whole, once: the street as it should be, and the same street from the wrong bank, made of tiles of the other worlds,
 * some with foreign colors, some a few rows too low, letters and digits among them. What is seen is put together tile by tile, and a swap changes each tile once.
 * js/maze-m6-rules.js holds the rules, js/maze-m6-art.js the big ones. Fetched shortly before one of these levels is played.
 */
(window.MazePackViews = window.MazePackViews || {}).m6 = function (kit, skin, sound) {
    'use strict';
    const {still, street, figures, pixels, sprite, veil} = kit, TILE = pixels.TILE, {hash, mix, FLOORS, MATERIALS, HOMES} = street, art = window.MazeBankArt, INK = '#170c20', {round, floor, min, max, abs, sin, cos} = Math;
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); };
    const paint = (w, h, draw) => { const c = canvasOf(w, h); draw(brush(c.getContext('2d'))); return c; };
    const spot = (maze, t) => [t % maze.W * TILE, (t / maze.W | 0) * TILE];

    /* ---------- Digits of the street's own counter: 3 by 5, up to F ---------- */

    const HEX = [...pixels.DIGITS.map(rows => rows.join('')), '.#.#.#####.##.#', '##.#.###.#.###.', '.###..#..#...##', '##.#.##.##.###.', '####..##.#..###', '####..##.#..#..'];
    const digit = (put, n, x, y, ink, size = 1) => { for (let i = 0; i < 15; i++) if (HEX[n][i] === '#') put(x + i % 3 * size, y + (i / 3 | 0) * size, size, size, ink); };
    const number = (put, text, x, y, ink, size = 1) => [...text].forEach((one, k) => digit(put, parseInt(one, 16), x + k * 4 * size, y, ink, size));

    /* ---------- The neighbors: things that were once the latest thing ---------- */

    const steps = (body, legs) => legs.map(feet => [...body, ...feet]), views = (legs, front, side, back) => ({front: steps(front, legs), side: steps(side, legs), back: steps(back, legs)});
    const rub = (rows, keys, by) => rows.map(row => [...row].map(c => keys.includes(c) ? by : c).join('')), right = rows => rows.map(row => row.replace(/([^e])(e+)([^ek.])/g, (all, a, b, c) => a + c + b));
    const SHOES = [['....kfk..kfk....', '...kffk..kffk...', '...kkkk..kkkk...'], ['...kfk....kfk...', '..kffk....kffk..', '..kkkk....kkkk..']], METAL = [['...kSk....kSk...', '..kkkk....kkkk..'], ['....kSk..kSk....', '...kkkk..kkkk...']];
    const SUM = ['..kkkkkkkkkkkk..', '.kTTTTTTTTTTTtk.', '.kTkkkkkkkkkTtk.', '.kTkggeggeggTtk.', '.kTkggeggeggTtk.', '.kTkgggggggGTtk.', '.kTTTTTTTTTTTtk.', '.kTwwTwwTrrTttk.', '.kTnnTnnTqqTttk.', '.kTwwTwwTrrTttk.', '.kTnnTnnTrrTttk.', '.kTTTTTTTqqTttk.', '.kttttttttttttk.', '..kkkkkkkkkkkk..'];
    const REEL = ['.kkkkkkkkkkkkkk.', 'kPPPPPPPPPPPPPpk', 'kPssssssssssPPpk', 'kPsrrrrrrrrsPPpk', 'kPssssssssssPPpk', 'kPkkkkkkkkkkPPpk', 'kPkWWWkkWWWkPPpk', 'kPkWeWkkWeWkPPpk', 'kPkWWWkkWWWkPPpk', 'kPkkkkkkkkkkPPpk', 'kPPPPPPPPPPPPPpk', 'kpPkyykkkyykPppk', '.kkkkkkkkkkkkkk.'];
    const DIAL = ['.kkkk......kkkk.', 'kRRRRkkkkkkRRRRk', 'kRRRRRRRRRRRRRqk', 'kqqqqRRRRRRqqqqk', '.kkkkkkkkkkkkkk.', 'kBBBBBBBBBBBBBbk', 'kBWWWBBBWWWBBBbk', 'kBWeWBBBWeWBBBbk', 'kBWWWBBBWWWBBBbk', 'kBBBBBBBBBBBBBbk', 'kBkgkykrkBBBBbbk', 'kbbbbbbbbbbbbbbk', '.kkkkkkkkkkkkkk.'];
    /* Four neighbors, a quarter each, and nobody has checked whether they fit. */
    const quarters = (a, b, c, d) => Array.from({length: 13}, (_, y) => y < 6 ? a[y].slice(0, 8) + b[y].slice(8) : c[y].slice(0, 8) + d[min(y + 1, d.length - 1)].slice(8));
    const MISC = quarters(DIAL, SUM, REEL, SUM), C = {
        k: '#1a1030', e: '#1a1030', T: '#38c0c8', t: '#1f7c90', g: '#c4f07c', G: '#8cc050', w: '#fff6e0', n: '#b8a890', r: '#ff5f6a', q: '#b8303c', P: '#8a62e0', p: '#5636a0', s: '#ffe9b0', W: '#ffffff', y: '#ffd23f', R: '#ff8a3c', B: '#ecdfc0', b: '#a8947c', f: '#ff5f6a', S: '#a8b4d0'
    };
    figures.add(600, {name: 'Sum', art: views(SHOES, SUM, right(SUM), rub(SUM, 'ewnrq', 'T')), colours: C, tone: {L: '#c4f07c', B: '#38c0c8'}});
    figures.add(601, {name: 'Side B', art: views(METAL, REEL, right(REEL), rub(REEL, 'e', 'W')), colours: C, tone: {L: '#ffe9b0', B: '#8a62e0'}});
    figures.add(602, {name: 'Dial-Up', art: views(SHOES, DIAL, right(DIAL), rub(DIAL, 'eW', 'B')), colours: {...C, f: '#5636a0', q: '#b8501c'}, tone: {L: '#ecdfc0', B: '#ff8a3c'}});
    figures.add(603, {name: 'Misc.', art: views([SHOES[0].map((row, j) => row.slice(0, 8) + (METAL[0][j - 1] || '................').slice(8)), SHOES[1].map((row, j) => row.slice(0, 8) + (METAL[1][j - 1] || '................').slice(8))], MISC, right(MISC), rub(MISC, 'e', 'k')), colours: C, tone: {L: '#ffe9b0', B: '#ff5f6a'}});
    skin.addFruit('cursor', ['.kk.........', '.kwk........', '.kwwk.......', '.kwwwk......', '.kwwwwk.....', '.kwwwwwk....', '.kwwwwwwk...', '.kwwwwkkkk..', '.kwkwwk.....', '.kk.kwwk....', '.....kwwk...', '......kk....'], {k: '#170c20', w: '#fff6e0'});

    /* ---------- What they throw and leave behind ---------- */

    const {attacks} = skin, tile = draw => [0, 1].map(n => paint(TILE, TILE, put => draw(put, n)));
    attacks.addThing('nine', ['kkkkkkk', 'kyyyyyk', 'kykkkyk', 'kykkkyk', 'kyyyyyk', 'kkkkkyk', 'kkkkkyk', 'kyyyyyk', 'kkkkkkk'], {k: INK, y: '#ffd23f'});
    attacks.addLook('nine', tile((put, n) => { put(1, 0, 8, 10, INK); digit(put, 9, 2, 0 + n, '#ffd23f', 2); }));
    attacks.addLook('tape', tile((put, n) => { for (let x = 0; x < TILE; x++) { const y = 4 + round(sin((x + n * 3) * 1.25) * 2); put(x, y - 1, 1, 4, INK); put(x, y, 1, 2, x % 4 ? '#8a5a3c' : '#e0a070'); } }));
    attacks.addPuddle('static', ['#5636a0', '#8a62e0', '#ffe9b0']);

    /* ---------- What the street is built of ---------- */

    const EDGE = '#7fe4ff', LINEWORK = '#4a6cf0', BODY = '#1d2470', DEEP = '#12164c', LAMP = '#ffe05c', CURB = '#30e0bc', GAP = '#c8ff5c';
    FLOORS.overflow = {base: '#0f0e28', line: '#19183c', spot: '#19183c'};
    /* As drawn: vector lines on dark blue blocks, a lit window here and there, and a number for each house. */
    MATERIALS.overflow = {
        rise: 5,
        front: (p, j) => j === 0 ? DEEP : j === 4 ? LINEWORK : !p.left || !p.right ? DEEP : p.x % 10 > 3 && p.x % 10 < 7 && j > 0 ? hash(p.x / 10 | 0, p.y) > .3 ? LAMP : '#38408c' : '#181d5c',
        top(p) {
            if (!p.up || !p.left || !p.right || !p.down) return !p.up || !p.left ? EDGE : LINEWORK;
            const least = min(p.up, p.left, p.down, p.right); if (least === 3) return LINEWORK; if (least < 3) return least === 1 ? DEEP : BODY;
            const a = p.x % 20, b = p.y % 20, box = a > 4 && a < 15 && b > 4 && b < 15, rim = a === 5 || a === 14 || b === 5 || b === 14, kind = hash(p.x / 20 | 0, p.y / 20 | 0); // a yard, a skylight, or nothing
            if (least > 5 && box && kind > .3) return rim ? '#3a50c4' : kind > .8 ? (a + b) % 5 < 2 ? '#3c98d8' : '#2c62b0' : a > 7 && a < 12 && b > 7 && b < 12 ? kind > .6 ? '#c84c94' : '#3cb4a4' : '#141a58';
            return (p.x + p.y) % 6 === 0 ? '#2c3694' : BODY;
        }
    };
    HOMES.overflow = {...HOMES.street, roof: ['#ffb0c8', '#e8488c', '#b02a70', '#701850'], front: ['#fff0c8', '#c89c78', '#ffffff'], mat: ['#2ca89c', '#146a6c', '#c4fce4']};
    /* The memory map in relief: cells with an address, somebody's sheet lying open on the larger ones. */
    FLOORS['place-bookkeeper'] = {base: '#0d0a1f', line: '#171232', spot: '#171232'};
    MATERIALS['place-bookkeeper'] = {
        rise: 6,
        front: (p, j) => j === 5 ? '#5cae98' : j === 0 ? '#0a2a30' : !p.left || !p.right || p.x % 10 === 0 ? '#0e3c40' : j === 3 && p.x % 10 > 2 && p.x % 10 < 8 ? '#3c9a84' : '#1c6864',
        top: p => !p.up || !p.left ? '#74c4a8' : p.down < 1 || p.right < 1 ? '#0e3c40' : p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2 ? '#2c9484' : p.x % 5 === 0 || p.y % 5 === 0 ? '#17544f' : '#1c6a62'
    };
    HOMES['place-bookkeeper'] = {
        step: LAMP, door: ['#ffb0c8', '#c03870', '#701850'],
        draw(p) { // his counter: a grille, a lamp with a green shade, and the book, which is far too thick
            p(1, 5, 48, 30, INK); p(2, 6, 46, 28, '#6a3428'); p(2, 6, 46, 2, '#c87c48'); for (let x = 4; x < 47; x += 7) p(x, 9, 5, 12, '#4c2420');
            p(5, 9, 11, 13, INK); p(6, 10, 9, 11, LAMP); for (let x = 7; x < 15; x += 3) p(x, 10, 1, 11, '#94602a'); p(34, 9, 11, 13, INK); p(35, 10, 9, 11, LAMP); for (let x = 36; x < 44; x += 3) p(x, 10, 1, 11, '#94602a');
            p(17, 14, 16, 21, INK); p(18, 15, 14, 20, '#d9a04a'); p(20, 17, 10, 18, '#ffe49a'); p(22, 19, 6, 16, '#fff6d0');
            p(11, 0, 28, 9, INK); p(12, 1, 26, 3, '#b8325c'); p(12, 4, 26, 3, '#fff6d8'); for (let x = 13; x < 37; x += 2) p(x, 5, 1, 1, '#b8a890'); p(12, 7, 26, 1, '#80204c'); p(36, 1, 2, 6, '#e8708c'); p(5, 3, 5, 3, '#78c030'); p(4, 6, 7, 1, '#dcfc88');
            p(1, 27, 15, 2, '#e89c60'); p(34, 27, 15, 2, '#e89c60');
        }
    };

    /* ---------- The other bank ---------- */

    const SOURCES = ['street', 'ice', 'factory', 'house', 'moon', 'cellar', 'clock'].filter(name => MATERIALS[name]);
    const RAMPS = [['#2c0c54', '#7030b0', '#e050a0', '#ffc8d8'], ['#04343c', '#0c7c80', '#38d0b0', '#e0ffd8'], ['#48140c', '#a83c18', '#f89030', '#fff0a8'], ['#0c1c5c', '#2c58c8', '#60b0f8', '#e8f8ff'], ['#143c10', '#3c8820', '#a0dc40', '#fcffc8'], ['#40103c', '#a02860', '#f86060', '#ffe0a8']].map(ramp => ramp.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))));
    const GLYPHS = ['.###.#...##...#######...##...##...#', '####.#...##...#####.#...##...#####.', '.#####....#....#....#....#.....####', '####.#...##...#####.#.#..#..#.#...#', '#...##..#.#.#..##...#.#..#..#.#...#', '.###.#...#....#...#...#.........#..', '#...##...#.#.#...#...#.#.#...##...#', '.###.#...##...##...##...#.###......', '#####....#...#...#...#...#....#####'];
    const PARTS = [SUM, REEL, DIAL], partInk = Object.fromEntries(Object.entries(C).map(([key, hex]) => [key, [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))]));
    const solidIn = maze => { const dx = maze.door % maze.W, dy = maze.door / maze.W | 0; return (x, y) => x >= 0 && y >= 0 && x < maze.W && y < maze.H && maze.rows[y][x] === '#' && !(abs(x - dx) < 3 && y <= dy && y > dy - 3); };
    const LINE = [23, 12, 32], isLine = (d, i) => d[i] === LINE[0] && d[i + 1] === LINE[1] && d[i + 2] === LINE[2];
    /* The same walls, each run of tiles from another world. The outline is never touched, so a wall stays a wall, and along it the curb is lit. */
    function otherBank(maze, base, map, through, light = .86) {
        const W = maze.W * TILE, H = maze.H * TILE, out = street.createBoard(W, H), {put, data} = out, solid = solidIn(maze), sheets = SOURCES.map(name => { const one = street.createBoard(W, H); street.walls(one.put, solid, maze.W, maze.H, name); return one.data; });
        put(0, 0, W, H, base); const night = [1, 3, 5].map(i => parseInt(base.slice(i, i + 2), 16));
        for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) {
            const block = x + (y >> 1) * 5 >> 1, n = hash(block, y >> 1), m = hash(block + 7, (y >> 1) + 3), sheet = sheets[n * sheets.length | 0], ramp = m > .34 ? RAMPS[hash(block, y + 40 >> 1) * RAMPS.length | 0] : null, low = m > .8 ? 3 : 0;
            const glyph = hash(x + 3, y + 9), sign = GLYPHS[glyph * 97 % 1 * GLYPHS.length | 0], piece = PARTS[glyph * 53 % 1 * 3 | 0], px = glyph * 31 % 1 * 2 | 0, py = glyph * 71 % 1 * 2 | 0;
            for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) {
                const X = x * TILE + i, Y = y * TILE + j, at = (Y * W + X) * 4; if (!sheet[at + 3]) continue;
                let r = sheet[at], g = sheet[at + 1], b = sheet[at + 2]; if (r === LINE[0] && g === LINE[1] && b === LINE[2]) { data[at] = r; data[at + 1] = g; data[at + 2] = b; continue; }
                if (low) { const from = (y * TILE + (j + 10 - low) % 10) * W * 4 + X * 4; if (sheet[from + 3] && !isLine(sheet, from)) { r = sheet[from]; g = sheet[from + 1]; b = sheet[from + 2]; } }
                if (ramp) { const lum = (r * 3 + g * 6 + b) / 2550; const level = min(3, lum * 4.1 | 0), weave = level === 3 && (X + Y * 2) % 5 < 2 ? 2 : level === 0 && X % 4 === 0 && Y % 4 === 0 ? 1 : level; [r, g, b] = ramp[weave]; }
                if (glyph > .72 && glyph < .87 && i > 1 && i < 7 && j > 0 && j < 8) { const on = sign[(j - 1) * 5 + i - 2] === '#'; [r, g, b] = on ? [255, 246, 216] : night; }
                else if (glyph >= .87) { const key = piece[min(12, j + py * 4)]?.[i + px * 6]; if (key && key !== '.' && key !== 'k') [r, g, b] = partInk[key]; }
                const keep = light - (i === 0 || j === 0 ? .1 : 0); data[at] = r * keep; data[at + 1] = g * keep; data[at + 2] = b * keep; // each sheet has its own faint grid
            }
        }
        const free = (x, y) => { const i = (y * W + x) * 4; return data[i] === night[0] && data[i + 1] === night[1] && data[i + 2] === night[2]; }, lit = [];
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (free(x, y) && (x + y) % 5 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => isLine(data, ((y + b) * W + x + a) * 4))) lit.push([x, y]);
        /* The floor is open memory: here and there its address. */
        for (let t = 0; t < maze.N; t++) if (maze.floor[t] && map.lane[t] < 0 && hash(t, 3) > .7) { const [x, y] = spot(maze, t); number(put, (t * 37 & 255).toString(16).padStart(2, '0'), x + 2, y + 2, '#2a1f50'); }
        const quiet = light < .7, gap = quiet ? '#8aac40' : GAP; for (const [x, y] of lit) put(x, y, 1, 1, quiet ? '#1f9482' : CURB); // under a large boss every light is held down
        /* A gap that neighbors take for a wall: thin tiles, one can see through them, and an arrow of light at either end. */
        map.lanes.forEach((run, n) => run.forEach((t, k) => {
            const [x, y] = spot(maze, t), ramp = RAMPS[(n + k) % RAMPS.length], flat = maze.floor[t - 1] || maze.floor[t + 1]; if (through) put(x, y, TILE, TILE, '#1a1434');
            for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) if ((i + j) % 2 === 0 && (i >> 1) % 2 === (j >> 1) % 2) { const [r, g, b] = ramp[(i + j) % 4 ? 1 : 2]; const at = ((y + j) * W + x + i) * 4; data[at] = r; data[at + 1] = g; data[at + 2] = b; data[at + 3] = 255; }
            if (flat) { put(x, y, TILE, 1, gap); put(x, y + 6, TILE, 1, gap); } else { put(x, y, 1, TILE, gap); put(x + 9, y, 1, TILE, gap); }
        }));
        return out;
    }
    function rightBank(maze, name, map, theme) {
        const out = street.createBoard(maze.W * TILE, maze.H * TILE), {put} = out, {base, line} = FLOORS[name]; put(0, 0, out.w, out.h, base);
        for (let t = 0; t < maze.N; t++) if (maze.floor[t]) { const [x, y] = spot(maze, t); put(x, y, 1, 1, line); put(x + 5, y, 1, 1, line); put(x, y + 5, 1, 1, line); }
        street.walls(put, solidIn(maze), maze.W, maze.H, name, {tint: theme});
        for (const run of map.lanes) for (const t of run) { const [x, y] = spot(maze, t), flat = maze.floor[t - 1] || maze.floor[t + 1]; for (const k of [1, 6]) flat ? put(x + k, y, 2, 1, '#5a7a3c') : put(x, y + k, 1, 2, '#5a7a3c'); } // where the gaps will be
        return out;
    }
    const seeThrough = ({w, h, data}, base) => { const n = parseInt(base.slice(1), 16); for (let i = 0; i < data.length; i += 4) if ((data[i] << 16 | data[i + 1] << 8 | data[i + 2]) === n) data[i + 3] = 0; return {w, h, data}; };

    /* ---------- Under the rooms of the small bosses, and under the memory map ---------- */

    const LANDS = {
        strip: {size: 128, fog: '#08061a', inks: ['#1c1440', '#2a2058', '#6a3444', '#1f5a70', '#6a5c48', '#0c0a24', '#4a3e78'], horizon: .18, speed: 7, // behind the desk, where the cables live
            paint(put) { put(0, 0, 128, 128, 0); for (let k = 0; k < 128; k += 16) put(0, k, 128, 1, 1); [[14, 2], [38, 3], [70, 6], [101, 4]].forEach(([x, ink], n) => { for (let y = 0; y < 128; y++) { const a = x + round(sin(y / 128 * 6.2832 * (1 + n % 2) + n) * 9); put(a - 1, y, 5, 1, 5); put(a, y, 3, 1, ink); } }); for (const [x, y] of [[54, 20], [4, 84], [86, 60]]) { put(x, y, 14, 18, 6); put(x + 1, y + 1, 12, 16, 1); for (const v of [3, 10]) { put(x + 4, y + v, 1, 4, 4); put(x + 9, y + v, 1, 4, 4); } } }},
        bootdisk: {size: 128, fog: '#06101c', inks: ['#0c2434', '#14384c', '#1f6a78', '#48c4a4', '#ffd23f', '#e8488c', '#0a1a28'], horizon: .2, speed: 8, // the disk from inside: tracks, sectors, and one that is being read
            paint(put) { put(0, 0, 128, 128, 0); for (let y = 0; y < 128; y += 8) for (let x = 0; x < 128; x += 16) { const n = hash(x + 1, y + 2); put(x + 1, y + 1, 14, 6, n > .94 ? 5 : n > .87 ? 4 : n > .7 ? 3 : n > .4 ? 2 : 1); put(x + 1, y + 1, 14, 1, n > .7 ? 2 : 1); put(x + 3, y + 3, n * 9 | 0, 1, 6); } }},
        tenant: {size: 128, fog: '#140818', inks: ['#2c1030', '#481c48', '#ff7a5c', '#ffb084', '#5ca4dc', '#c49034', '#180a20'], horizon: .18, speed: 7, // a shelf of cartridges, seen from above
            paint(put) { put(0, 0, 128, 128, 6); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 32 + (j & 1) * 8, y = j * 32, ink = [2, 4, 5, 3][(i + j * 3) % 4]; put(x + 2, y + 2, 26, 27, 1); put(x + 2, y + 2, 26, 2, 0); put(x + 5, y + 6, 20, 14, ink); put(x + 7, y + 8, 16, 2, 0); for (let k = 0; k < 6; k++) put(x + 6 + k * 3, y + 24, 2, 5, 5); } }},
        book: {size: 128, fog: '#080616', inks: ['#120e30', '#1c1648', '#1e3c88', '#1f6e62', '#8a2c58', '#8a7020', '#0c0a22'], horizon: .16, speed: 9, // memory without an end: pages, and in some of them something lies
            paint(put) { put(0, 0, 128, 128, 0); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 16, y = j * 16, n = hash(i + 2, j + 5); put(x, y, 16, 1, 1); put(x, y, 1, 16, 1); if (n > .45) for (let k = 0; k < 9; k++) if (hash(k + i * 9, j) > .4) put(x + 3 + k % 3 * 4, y + 3 + (k / 3 | 0) * 4, 3, 3, n > .92 ? 5 : n > .82 ? 4 : n > .65 ? 3 : 2); } }}
    };

    /* ---------- The large ones: modeled in js/maze-m6-art.js ---------- */

    /* A modeled picture as rows with one letter for each pair of colors, for those who draw from rows. turn: it faces the other way. */
    function rowsOf(name, moment, {turn = false, cut = null} = {}) {
        const calm = art.render(name, moment), worn = art.render(name, moment, {worn: true}), [x0, y0, w, h] = cut || [0, 0, calm.w, calm.h], rows = [], hex = (d, i) => '#' + [0, 1, 2].map(k => d[i + k].toString(16).padStart(2, '0')).join('');
        for (let y = y0; y < y0 + h; y++) { let row = ''; for (let i = 0; i < w; i++) { const x = turn ? x0 + w - 1 - i : x0 + i, at = (y * calm.w + x) * 4; if (!calm.data[at + 3]) { row += '.'; continue; } const a = hex(calm.data, at), b = hex(worn.data, at), key = a + b; if (!letters.has(key)) { const c = String.fromCharCode(0x4e00 + letters.size); letters.set(key, c); tones[c] = a; other[c] = b; } row += letters.get(key); } rows.push(row); }
        return rows;
    }
    const letters = new Map(), tones = {}, other = {}, minis = {};
    for (const name of ['strip', 'bootdisk', 'tenant']) { minis[name] = [[], rowsOf(name, {p: .25}, {turn: true}), rowsOf(name, {p: .75}, {turn: true})]; const down = rowsOf(name, {mood: 'hurt'}, {turn: true}); minis[`${name}-down`] = [[], down, down]; }
    const outlet = [0, 1].map(on => paint(TILE, TILE + 1, put => { put(0, 0, 10, 11, INK); put(1, 1, 8, 9, on ? '#fff6e0' : '#c8b8a0'); put(1, 1, 8, 1, '#ffffff'); for (const y of [3, 6]) { put(3, y, 1, 2, INK); put(6, y, 1, 2, INK); } if (on) put(2, 9, 6, 1, '#ff5f6a'); }));
    const magnet = [0, 1].map(gone => paint(TILE, TILE, put => { if (gone) { for (const [x, y] of [[1, 2], [8, 2], [1, 7], [8, 7]]) put(x, y, 1, 1, '#6a5aa0'); return; } put(1, 0, 8, 9, INK); put(2, 1, 6, 4, '#ff5f6a'); put(2, 5, 2, 2, '#ff5f6a'); put(6, 5, 2, 2, '#ff5f6a'); put(2, 7, 2, 1, '#e8f0ff'); put(6, 7, 2, 1, '#e8f0ff'); put(4, 4, 2, 5, INK); put(3, 1, 3, 1, '#ffc0b8'); }));
    const toggle = [0, 1].map(on => paint(TILE, TILE, put => { put(0, 1, 10, 9, INK); put(1, 2, 8, 7, '#a8b4d0'); put(1, 2, 8, 1, '#ffffff'); put(3, 3, 4, 5, INK); put(4, on ? 6 : 1, 2, 3, on ? '#8a94b0' : '#ff5f6a'); if (!on) put(4, 1, 2, 1, '#ffc0b8'); }));
    skin.minis.add({
        art: minis, colours: tones, second: Object.fromEntries(Object.keys(minis).map(name => [name, other])),
        poses: {strip: (g, game) => g.stun > 0 || game.den?.at < 0 ? {form: 'strip-down'} : {}, bootdisk: g => g.stun > 0 ? {form: 'bootdisk-down'} : {}, tenant: g => g.stun > 0 ? {form: 'tenant-down'} : {}},
        ground: {
            strip(c, game) { // the cord lies where the street runs; near its end it is tight and turns red
                const {maze, den, ghosts: [g]} = game, put = brush(c); for (const m of game.marks) { const [x, y] = spot(maze, m.t); c.drawImage(outlet[den.at === m.t || maze.outlet === m.t ? 1 : 0], x, y - 1); }
                if (den.at < 0) return; let t = g.t, left = maze.dist[den.at * maze.N + t]; const tight = left > den.cord - 3, ink = tight ? '#ff5f6a' : '#a48cd8';
                for (let k = 0; k < 40 && t !== den.at; k++) { let to = -1; for (let d = 0; d < 4; d++) { const n = maze.next[t * 4 + d]; if (n >= 0 && maze.dist[den.at * maze.N + n] < maze.dist[den.at * maze.N + t]) { to = n; break; } } if (to < 0) break; const [x, y] = spot(maze, t), [u, v] = spot(maze, to), a = min(x, u) + 4, b = min(y, v) + 7; put(a, b, abs(u - x) + 2, abs(v - y) + 2, INK); put(a, b, abs(u - x) + 1, abs(v - y) + 1, ink); t = to; }
            },
            bootdisk(c, game) { for (const m of game.marks) c.drawImage(magnet[m.on ? 1 : 0], ...spot(game.maze, m.t)); },
            tenant(c, game) { for (const m of game.marks) c.drawImage(toggle[m.on ? 1 : 0], ...spot(game.maze, m.t)); }
        },
        as: {plugged: 'item', unplugged: 'snuff', magnetized: 'item', wiped: 'crash', switched: 'gate-warn', evicted: 'crash'}
    });
    skin.addBoss('bookkeeper', {whole: true, rows: rowsOf('bookkeeper', {p: 0}, {cut: [0, 0, 27, 24]}), colours: {...tones}, second: {...other}}); // his portrait: visor, glasses, beak

    /* In the maze his lights are held down, his colors are not: a bright figure with dark lines that runs across a dark street flickers (see the flash meter). From KNEE on, light counts for little. */
    const STEPS = 8, STEP = 1.6, KNEE = {calm: [.085, .08], foil: [.08, .07]}, line = v => (v / 255) ** 2.2;
    function hold({data}, [knee, rest]) { for (let i = 0; i < data.length; i += 4) { if (data[i] === 238 && data[i + 1] === 250 && data[i + 2] === 240) continue; /* the glass in front of his eye */ const light = .2126 * line(data[i]) + .7152 * line(data[i + 1]) + .0722 * line(data[i + 2]); if (light > knee) { const k = ((knee + (light - knee) * rest) / light) ** (1 / 2.2); for (const n of [i, i + 1, i + 2]) data[n] *= k; } else if (light < .02) { data[i] = max(data[i], 46); data[i + 1] = max(data[i + 1], 34); data[i + 2] = max(data[i + 2], 58); } } }
    const sets = {}, wearing = skin.outfit(tones => tones, {on: 'first'}, {on: 'second'}); let turned = null;
    function body() {
        const on = wearing().on === 'second', id = on ? 2 : 1; if (sets[id]) return sets[id];
        const set = sets[id] = {calm: [], act: [], hurt: [], foil: [], ...art.ALL.bookkeeper}, jobs = [];
        const job = (kind, n, moment, torn) => () => { const {w, h, data} = art.render('bookkeeper', moment, {worn: on, torn}), c = set[kind][n] = canvasOf(w, h), x = c.getContext('2d'); const held = new ImageData(new Uint8ClampedArray(data), w, h); hold(held, KNEE[kind === 'foil' ? 'foil' : 'calm']); x.putImageData(held, 0, 0); };
        job('calm', 0, {p: 0})(); for (let n = 1; n < STEPS; n++) jobs.push(job('calm', n, {p: n / STEPS})); jobs.push(job('hurt', 0, {mood: 'hurt'})); [0, .4, .75].forEach((torn, n) => jobs.push(job('foil', n, {mood: 'hurt'}, torn))); for (let n = 0; n < STEPS; n++) jobs.push(job('act', n, {p: n / STEPS, mood: 'act'}));
        (function next() { const one = jobs.shift(); if (one) { one(); setTimeout(next, 12); } })();
        return set;
    }
    /* He is larger than a block: over the walls, under all that counts, and always whole. */
    function large(c, game, time) {
        const g = game.ghosts.find(one => one.boss); if (!g || g.state === 'gone' || game.state === 'clear' || game.state === 'dying' && game.timer < 1.2) return;
        const set = body(), at = game.position(g), moving = !still.matches, W = game.maze.W * TILE; if (!turned || turned.g !== g) turned = {g, act: 0, left: true, x: at.x};
        if (abs(at.x - turned.x) < 2 && abs(at.x - turned.x) > .02) turned.left = at.x < turned.x; turned.x = at.x;
        if (game.hazards.some(h => h.on && h.age < h.tell && h.age < .3) || game.bank.warned) turned.act = time + .9;
        const dizzy = g.daze > 0 || g.stun > 0 && g.flee <= 0, n = moving && g.hold <= 0 && !dizzy ? floor(time / STEP % 1 * STEPS) : 0, list = turned.act > time ? set.act : set.calm;
        const picture = (g.scared ? set.foil[skin.foilStep(game.fright)] : dizzy ? set.hurt[0] : list[n]) || set.calm[n] || set.calm[0], flip = !turned.left, foot = flip ? set.w - 1 - set.foot[0] : set.foot[0];
        const hx = round((at.x + .5) * TILE), hy = round((at.y + .5) * TILE), x = max(1, min(W - set.w - 1, hx - foot)), y = max(1, hy - set.foot[1]);
        c.fillStyle = 'rgba(14, 6, 22, .45)'; for (const [w, k] of [[16, 0], [26, 1], [26, 2], [16, 3]]) c.fillRect(hx - w / 2, max(hy + 3, y + set.h - 3) + k, w, 1);
        if (!flip) { c.drawImage(picture, x, y); return; } c.save(); c.translate(x + set.w, y); c.scale(-1, 1); c.drawImage(picture, 0, 0); c.restore();
    }
    function above(place, g, at, time) { // what is said over his head
        const moving = !still.matches, high = min(20, round((at.y + .5) * TILE) - 4);
        if (g.daze > 0 || g.stun > 0 && g.flee <= 0) for (let k = 0; k < 3; k++) { const a = (moving ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffd93d' : '#ffffff', 2), at, round(cos(a) * 15), -high + round(sin(a) * 2)); }
    }

    /* ---------- The street ---------- */

    const plate = paint(35, 21, put => { put(0, 0, 35, 21, INK); put(1, 1, 33, 19, '#5636a0'); put(1, 1, 33, 1, '#ccb4ec'); put(2, 2, 31, 17, '#0a0818'); put(4, 0, 1, 1, '#ccb4ec'); put(30, 0, 1, 1, '#ccb4ec'); put(3, 14, 29, 1, '#241c50'); });
    const tags = Array.from({length: 10}, (_, n) => paint(7, 9, put => { put(0, 0, 7, 9, INK); put(1, 1, 5, 7, n > 6 ? '#ffd23f' : '#c4f07c'); digit(put, n, 2, 2, INK); }));
    function overflow(stage, maze) {
        const lair = !!stage.lair, name = lair ? 'place-bookkeeper' : 'overflow', open = lair || !!stage.mini, W = maze.W * TILE, H = maze.H * TILE, {mapOf} = window.MazePacks.all().find(p => p.name === 'm6'), map = mapOf(maze, stage.split || 'sides'), base = FLOORS[name].base;
        const right = rightBank(maze, name, map, stage.theme.primary), wrong = otherBank(maze, lair ? base : '#100920', map, open, lair ? .56 : .86); if (open) { seeThrough(right, base); seeThrough(wrong, lair ? base : '#100920'); }
        const [hx, hy] = spot(maze, maze.door); for (const one of [right, wrong]) street.home(one.put, hx - 20, hy - 25, 1, name);
        const banks = [kit.picture(right), kit.picture(wrong)], shown = new Int8Array(maze.N).fill(-1), sheet = canvasOf(W, H), s = sheet.getContext('2d'), land = open ? window.createMazeDepth(W, H, lair ? LANDS.book : LANDS[stage.host] || LANDS.strip) : null, house = String(252 + (+String((stage.whole || stage).id).slice(-1) || 1));
        let from = maze.start;
        /* One tile after the other, column by column from where it happened: each place changes once. */
        function load(bank) {
            const x0 = from % maze.W, all = still.matches || bank.since > 1.6;
            for (let t = 0; t < maze.N; t++) { const want = map.half[t] === bank.wrong ? 1 : 0; if (shown[t] === want || !all && shown[t] >= 0 && bank.since < abs(t % maze.W - x0) * .045 + hash(t, 2) * .16) continue; shown[t] = want; const [x, y] = spot(maze, t); s.clearRect(x, y, TILE, TILE); s.drawImage(banks[want], x, y, TILE, TILE, x, y, TILE, TILE); }
        }
        const counter = ({bank}) => (bank.every ? bank.left <= 0 || bank.since < .5 ? 0 : 65535 - floor(floor(bank.left * 2) / 2 / bank.every * 65280) : bank.swaps & 255).toString(16).padStart(4, '0');
        return {
            ownWalls: true, town: true, load, shown,
            back(c, game, time) {
                load(game.bank); if (land) land(c, still.matches ? 0 : time); c.drawImage(sheet, 0, 0); if (this.props) c.drawImage(this.props, 0, 0); if (lair && window.MazePlaces.mood(game) < 3) large(c, game, time);
            },
            over(c, game) { // the sign over their door: the number of the house, and what the count has come to
                const put = brush(c), x = hx + 5 - 17, y = hy - 27, soon = game.bank.warned; c.drawImage(plate, x, y); number(put, house, x + 6, y + 3, '#ffd23f', 2); number(put, counter(game), x + 10, y + 15, soon ? '#ff8a90' : '#30e0bc');
            },
            ghost(c, place, g, game, at, time) { if (g.boss) { if (!lair) return false; above(place, g, at, time); return true; } return false; },
            front(c, game, pac, time, place) {
                for (const g of game.ghosts) if (g.kind.key === 'sum' && g.state === 'hunt' && !g.scared) place(tags[g.count || 0], game.position(g), 0, -13);
                if (stage.host === 'bootdisk' && game.den?.magnet > 0 && (game.den.magnet > 2 || game.den.magnet * 2 % 1 > .5)) place(magnet[0], game.position(game.pac), 0, -13);
            },
            hear(event) { if (event.type === 'bank') from = event.t; }
        };
    }
    return {looks: {overflow}};
};

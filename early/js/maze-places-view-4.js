/* Four more places of js/maze-places.js: behind the painting, the root cellar, between the floors, the shaft. */
(window.MazePlaceViews = window.MazePlaceViews || []).push(function (kit, skin, tools) {
    'use strict';
    const {passing, ease, part, scene, coins, rooms, since, family, solidIn, INK, TILE} = tools;
    const {street, sprite, picture, shape, still} = kit, {PLACES, mood} = window.MazePlaces, {hash, MATERIALS, FLOORS, HOMES} = street, {LOOKS} = skin.dream;
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); };
    const oval = (put, x, y, rx, ry, ink) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.6)) ** 2)); put(x - w, y + j, w * 2 + 1, 1, ink); } };
    const middle = maze => [maze.door % maze.W * TILE + 5, (maze.door / maze.W | 0) * TILE];
    const corners = (put, x, y, w, h, ink) => { for (const [a, b, i, j] of [[0, 0, 4, 1], [0, 0, 1, 4], [w - 4, 0, 4, 1], [w - 1, 0, 1, 4], [0, h - 1, 4, 1], [0, h - 4, 1, 4], [w - 4, h - 1, 4, 1], [w - 1, h - 4, 1, 4]]) put(x + a, y + b, i, j, ink); };
    const around = inner => ({ghost: (c, place, g, game, at, ...more) => mood(game) === 3 || !!inner.ghost?.(c, place, g, game, at, ...more), runner: (...all) => !!inner.runner?.(...all), hear: (...all) => inner.hear?.(...all)});

    /* ---------- The Founder: Behind the Painting ---------- */

    const LINEN = ['#5a4636', '#8f7355', '#b89a72', '#d2b68a', '#f0dcae'], GILT = ['#6b431c', '#b07a2c', '#e2b557', '#ffe9a6'];
    FLOORS['place-founder'] = {base: '#4a2333', line: '#3d1c2b', spot: '#5a2d3e'};
    MATERIALS['place-founder'] = { // canvas from behind: bare linen, stretcher bars with a wedge in each corner, a gilt edge toward the visitor
        rise: 6,
        front: (p, j) => j === 5 ? GILT[3] : j === 0 ? GILT[0] : j === 3 ? GILT[1] : p.x % 7 === 3 ? GILT[3] : GILT[2],
        top(p) {
            const from = Math.min(p.up, p.left, p.down, p.right);
            return !p.up || !p.left ? LINEN[4] : !p.down || !p.right ? LINEN[0] : from < 3 ? (p.x + p.y) % 11 === 0 ? LINEN[1] : LINEN[2] : from === 3 ? LINEN[0] : (p.x + p.y * 2) % 4 === 0 ? LINEN[2] : (p.x * 2 + p.y) % 5 === 0 ? LINEN[4] : LINEN[3];
        }
    };
    HOMES['place-founder'] = {
        step: '#ffe9a6', door: ['#ffe9a6', '#b07a2c', '#6b431c'],
        draw(p) { // his own portrait from the back, large, with its wire and a label nobody was meant to read
            p(0, 1, 50, 34, INK); p(1, 2, 48, 32, GILT[2]); p(1, 2, 48, 1, GILT[3]); p(1, 2, 1, 32, GILT[3]); p(3, 32, 46, 2, GILT[1]); p(4, 5, 42, 28, INK); p(5, 6, 40, 27, LINEN[3]); for (let y = 7; y < 32; y += 3) for (let x = 6 + y % 2 * 2; x < 44; x += 5) p(x, y, 2, 1, LINEN[4]);
            p(5, 6, 40, 3, LINEN[1]); p(5, 6, 3, 27, LINEN[1]); p(42, 6, 3, 27, LINEN[1]); p(5, 6, 40, 1, LINEN[2]);
            for (let k = 0; k < 18; k++) { p(7 + k, 12 - (k >> 2), 1, 1, INK); p(42 - k, 12 - (k >> 2), 1, 1, INK); } p(24, 0, 3, 9, INK); p(25, 1, 1, 7, '#c9d3e8');
            p(9, 16, 7, 9, INK); p(10, 17, 5, 7, '#fffaf0'); for (const y of [18, 20, 22]) p(11, y, 3, 1, '#8f7355'); p(35, 17, 5, 6, '#c2453a'); p(36, 18, 3, 4, '#fffaf0');
            p(17, 14, 16, 21, INK); p(18, 15, 14, 20, '#3d1c2b'); p(20, 17, 10, 18, '#ffd977'); p(22, 19, 6, 16, '#fff2bd');
        }
    };
    /* Three who paid for a wing each: an admiral, a lady in her tallest hair, and a hound. */
    const SITTERS = [
        ['....bbbb....', '..bbbbBBBb..', '.bggggggggB.', 'bbDsssssSDBb', '..wDDsDDSS..', '.wwsssss_S..', '.wWsHssSss..', '..WssSSSsS..', '...WsDDDS...', '..ggSSSSgg..', '.gccrwWccgcc', 'ccccrrwccccC'],
        ['.....hhhh...', '....hhHhhh..', '...hHhghHhh.', '...hhhHhhhH.', '...sHhhhHhH.', '..ss_shhhhH.', '..HssSShHH..', '.sssSkSHhH..', '..sssSS.h...', '..mmsS..h...', '...ssSS.....', '..psgsgPp...'],
        ['..f......F..', '.fFf....fFF.', '.fFffffffFF.', '..fHfffffF..', '..f_Fff_FF..', '...ffHfFF...', '...fHwwfF...', '....HwwF....', '....DDDD....', '.w.w.DD.W.W.', 'wWwWwWwWwWwW', '.WwWwWwWwWW.']
    ], DYES = [
        {b: '#3a4a8a', B: '#232c5c', g: '#f0bd54', s: '#e0a07c', S: '#b06a54', H: '#ffd6b4', D: '#6b3430', w: '#e8e4ee', W: '#9d98b4', c: '#2c3a6e', C: '#1a2246', r: '#c2453a', _: '#6b3430'},
        {h: '#d8cfe4', H: '#9a8cb4', g: '#ff8aa8', s: '#f4c8ac', S: '#c98a78', k: '#e07a78', m: '#a8324a', p: '#4f8a7a', P: '#2c5a54', _: '#7a4440'},
        {f: '#c98a4c', F: '#8a5430', H: '#f0bc7c', w: '#fff0d8', D: '#2a1a24', W: '#a9a2c4', _: '#4a2a22'}
    ];
    const sitter = [0, 1, 2].map(n => shape(`place-sitter${n}`, 16, 16, c => { const put = brush(c); put(0, 0, 16, 16, INK); put(1, 1, 14, 14, GILT[2]); put(1, 1, 14, 1, GILT[3]); put(1, 1, 1, 14, GILT[3]); put(2, 14, 13, 1, GILT[0]); put(14, 2, 1, 13, GILT[0]); for (const [i, j] of [[1, 1], [14, 1], [1, 14], [14, 14]]) put(i, j, 1, 1, GILT[4] || GILT[3]); put(2, 2, 12, 12, '#2c3a3c'); for (let j = 0; j < 9; j++) put(2, 2 + j, Math.max(0, 7 - j), 1, '#4a5c56'); SITTERS[n].forEach((row, j) => [...row].forEach((one, i) => { if (one !== '.') put(2 + i, 2 + j, 1, 1, DYES[n][one]); })); }));
    const GAZES = [[5, [5, 8]], [5, [3]], [4, [4, 7]]]; // the row their eyes are in, and where
    function gallery(stage, maze, colours) {
        const lair = PLACES.founder, W = maze.W * TILE, H = maze.H * TILE, eyes = lair.eyes(maze), sight = lair.sight(maze), spots = rooms(maze, 3, 2);
        const hung = askew => scene(maze, 'place-founder', null, {
            under(put) { for (let y = 5; y < H; y += 20) for (let x = 5 + y / 20 % 2 * 10; x < W; x += 20) for (const [a, b] of [[0, -3], [-2, -1], [2, -1], [-3, 1], [3, 1], [0, 3], [0, 0]]) put(x + a, y + b, 1, 1, '#6a3648'); },
            onto(put) {
                spots.forEach(([x, y], n) => { // stacked against the wall: some show their label
                    const lean = askew ? (hash(n, 5) * 3 | 0) - 1 : 0; for (let i = 0; i < 20; i++) { const d = Math.round((i - 10) / 10 * lean * 2); put(x + 5 + i, y + 2 + d, 1, 14, i === 0 || i === 19 ? INK : [LINEN[1], LINEN[3]][i > 1 && i < 18 ? 1 : 0]); put(x + 5 + i, y + 1 + d, 1, 1, INK); put(x + 5 + i, y + 2 + d, 1, 2, LINEN[2]); put(x + 5 + i, y + 14 + d, 1, 2, LINEN[1]); put(x + 5 + i, y + 16 + d, 1, 1, INK); }
                    if (n % 2) { put(x + 11, y + 7, 8, 5, '#fffaf0'); put(x + 12, y + 8, 5, 1, '#8f7355'); put(x + 12, y + 10, 4, 1, '#8f7355'); } else { put(x + 14, y + 4, 2, 10, LINEN[1]); put(x + 14, y + 4, 1, 10, LINEN[2]); }
                    if (askew > 1 && n % 3 === 0) for (let k = 0; k < 11; k++) { const w = k < 3 || k > 8 ? 1 : 3; put(x + 9 + k, y + 4 + k, w, 1, INK); if (w > 1) put(x + 10 + k, y + 4 + k, 1, 1, '#ffe9a6'); } // torn, and it is bright behind it
                });
            }
        });
        const boards = [0, 1, 2].map(n => picture(hung(n))), nights = boards.map(one => LOOKS.museum(stage, maze, colours, one)), {ghost, runner} = around(nights[0]);
        const at = ([x, y]) => [Math.min(W - 17, Math.max(1, x * TILE - 3)), Math.min(H - 17, Math.max(1, y * TILE - 5))], pale = [middle(maze)[0] - 24, middle(maze)[1] - 24];
        return {
            ownWalls: true, town: true, ghost, runner,
            back(c, game) { c.drawImage(boards[Math.min(2, mood(game))], 0, 0); },
            over(c, game, time) {
                const {place} = game, now = mood(game), put = brush(c); if (now < 3) nights[now].over(c, game, time);
                else { put(pale[0] - 1, pale[1] - 1, 50, 34, INK); put(...pale, 48, 32, '#b8909c'); put(pale[0] + 1, pale[1] + 1, 46, 30, '#d8b8bc'); for (let k = 0; k < 40; k++) put(pale[0] + 2 + (hash(k, 2) * 43 | 0), pale[1] + 2 + (hash(k, 6) * 27 | 0), 2, 1, '#e8ccd0'); put(pale[0] + 23, pale[1] + 1, 2, 2, INK); } // a pale rectangle on the wall
                const looks = n => now < 3 && place.look?.includes(n);
                eyes.forEach((one, n) => {
                    const [x, y] = at(one), d = one[2], open = looks(n) ? place.open ? 2 : 1 + (place.left < lair.warn / 2 ? 1 : 0) : 0; c.drawImage(sitter[n % 3], x, y);
                    if (!open) return; const [line, spots] = GAZES[n % 3], row = y + 2 + line; for (const i of spots) { put(x + 2 + i, row - open + 1, 2, open, '#ffffff'); put(x + 2 + i + (d === 3 ? 1 : 0), row, 1, 1, INK); } corners(put, x - 1, y - 1, 18, 18, place.open ? '#ffffff' : '#ffe08a');
                    const lane = sight[n], step = still.matches || !place.open ? 0 : Math.floor(time * 6) % 5; // what it sees, as a line of dots; while it looks, they run
                    lane.forEach((t, k) => { const u = t % maze.W * TILE, v = (t / maze.W | 0) * TILE; if (!place.open) { put(u + 4, v + 4, 2, 2, '#ffe08a'); return; } for (const q of [0, 5]) { const s = d === 3 ? q + step : 9 - q - step; put(u + (s + 10) % 10, v, 2, 1, '#ffe9a6'); put(u + (s + 10) % 10, v + 9, 2, 1, '#ffe9a6'); } });
                });
                const boss = game.ghosts.find(g => g.boss); if (now < 3 && place.called > 0 && boss.state === 'hunt') { const p = game.position(boss), x = Math.round(p.x * TILE) + 3, y = Math.round(p.y * TILE) - 21; put(x - 1, y - 1, 5, 9, INK); put(x, y, 3, 4, '#ffd977'); put(x, y + 5, 3, 2, '#ffd977'); } // somebody has called him
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, pac, time, ...more) { const now = mood(game); if (now < 3) nights[now].front(c, game, pac, time, ...more); },
            /* A frame opens in the middle of the picture, and one climbs through it. */
            enter(c, old, now, p) {
                c.drawImage(old, 0, 0); const k = ease(p), w = Math.round(k * (W / 2 + 14)), h = Math.round(k * (H / 2 + 14)), x = (W >> 1) - w, y = (H >> 1) - h, put = brush(c); if (w < 2 || h < 2) return;
                put(x - 10, y - 10, w * 2 + 20, h * 2 + 20, INK); put(x - 9, y - 9, w * 2 + 18, h * 2 + 18, GILT[2]); put(x - 9, y - 9, w * 2 + 18, 2, GILT[3]); put(x - 9, y - 9, 2, h * 2 + 18, GILT[3]); put(x - 5, y - 5, w * 2 + 10, h * 2 + 10, GILT[1]); put(x - 2, y - 2, w * 2 + 4, h * 2 + 4, INK);
                const a = Math.max(0, x), b = Math.max(0, y), i = Math.min(W, x + w * 2) - a, j = Math.min(H, y + h * 2) - b; c.drawImage(now, a, b, i, j, a, b, i, j);
            }
        };
    }

    /* ---------- First Prize: The Root Cellar ---------- */

    const LOAM = ['#2a1a20', '#4a2f2a', '#6b4634', '#8a6044', '#b98a5e'], ROOT = ['#5a3a34', '#b08a62', '#e6c896', '#fff0c8'];
    FLOORS['place-prize'] = {base: '#1f1a26', line: '#191520', spot: '#2c2432'};
    MATERIALS['place-prize'] = { // earth, cut with a spade: pebbles, a fine root here and there
        rise: 7,
        front: (p, j) => j === 6 ? LOAM[4] : j === 0 ? LOAM[0] : hash(p.x >> 1, p.y * 5 + (j >> 1)) > 0.86 ? '#a39a94' : (p.x * 3 + j) % 13 === 0 ? ROOT[1] : j > 3 ? LOAM[2] : LOAM[1],
        top(p) {
            const vein = Math.sin(p.x / 9 + Math.sin(p.y / 7) * 2) + Math.sin(p.y / 5), stone = hash(p.x >> 2, p.y >> 2) > 0.95;
            return !p.up || !p.left ? LOAM[4] : p.down < 1 || p.right < 1 ? LOAM[1] : stone ? (p.x & 3) + (p.y & 3) < 3 ? '#c9beb4' : '#8a7f80' : Math.abs(vein) < 0.05 ? ROOT[1] : hash(p.x, p.y) > 0.92 ? LOAM[3] : vein > 1.1 ? LOAM[1] : LOAM[2];
        }
    };
    HOMES['place-prize'] = {
        step: '#ffd98c', door: ['#e8a070', '#b8623e', '#6b3426'],
        draw(p) { // the pot it lives in, seen from below ground
            for (let j = 0; j < 29; j++) { const w = 23 - (j >> 2); p(25 - w, 6 + j, w * 2, 1, INK); p(26 - w, 6 + j, w * 2 - 2, 1, '#c07256'); p(26 - w, 6 + j, 3, 1, '#f0b898'); p(19 + w, 6 + j, 5, 1, '#8a4636'); } p(0, 0, 50, 9, INK); p(1, 1, 48, 7, '#d98a68'); p(1, 1, 48, 1, '#ffd2b0'); p(1, 6, 48, 2, '#9c5442');
            for (const [x, y, w] of [[9, 14, 4], [36, 19, 5], [12, 24, 3], [35, 27, 4]]) { p(x, y, w, 1, '#8a4636'); p(x + 1, y + 1, w - 2, 1, '#f0b898'); }
            for (const [x, h] of [[8, 5], [15, 3], [31, 4], [40, 6]]) { p(x, 32, 1, h, ROOT[2]); p(x + 1, 33 + (h >> 1), 1, h >> 1, ROOT[1]); }
            oval(p, 25, 26, 9, 9, INK); oval(p, 25, 26, 8, 8, '#4a2f2a'); p(20, 23, 11, 12, '#ffd977'); p(22, 21, 7, 14, '#fff2bd');
        }
    };
    /* A root over one tile: a crack, a tip, the whole thing. */
    const ROOTLINGS = [
        ['..........', '..........', '....d.....', '...dd.d...', '..d.ddd...', '....d..d..', '...d......', '..........', '..........', '..........'],
        ['..........', '.....w....', '....wl....', '....wb....', '..w.lb.w..', '..lwlbwl..', '...lbbb...', '..dlbbd...', '.dd.dd.d..', '..........'],
        ['..wl...wl.', '.wlbd.wlbd', '.wlbdwlbd.', '..wlblbd..', 'wl.wlbbdwl', 'lbwllbbblb', '.dlbbdlbd.', '.wlbd.dlbd', 'wlbd...wlb', '.dd.....dd']
    ].map(rows => () => sprite(rows, {d: ROOT[0], b: ROOT[1], l: ROOT[2], w: ROOT[3]}));
    const JARS = ['#ffb03a', '#e8507a', '#8fd06a', '#b98af0'];
    function cellarView(stage, maze, colours) {
        const inner = LOOKS[stage.air](stage, maze, colours), {ghost, runner, hear} = around(inner), lair = PLACES.prize, W = maze.W * TILE, H = maze.H * TILE, ended = since(), roots = lair.roots(maze), rootling = ROOTLINGS.map(make => make()), shelves = rooms(maze, 3, 2), solid = solidIn(maze);
        const cut = grown => scene(maze, 'place-prize', null, {
            onto(put) {
                shelves.forEach(([x, y], n) => { // last year's harvest
                    if (n % 2) { put(x + 4, y + 6, 22, 11, INK); put(x + 5, y + 7, 20, 9, LOAM[2]); for (const j of [7, 11, 15]) put(x + 5, y + j, 20, 1, ROOT[1]); for (let k = 0; k < 4; k++) { oval(put, x + 8 + k * 5, y + 6 - k % 2, 2, 2, INK); put(x + 7 + k * 5, y + 5 - k % 2, 3, 2, k % 2 ? '#e8804a' : '#d9a05a'); } return; }
                    put(x + 2, y + 14, 26, 3, INK); put(x + 3, y + 14, 24, 1, ROOT[1]); for (let k = 0; k < 4; k++) { const a = x + 4 + k * 6; put(a, y + 5, 5, 9, INK); put(a + 1, y + 7, 3, 6, JARS[(n + k) % 4]); put(a + 1, y + 5, 3, 1, '#fff2d6'); put(a + 1, y + 7, 1, 4, '#fffaf0'); }
                });
                for (let y = 1; y < maze.H; y++) for (let x = 0; x < maze.W; x++) if (solid(x, y - 1) && !solid(x, y) && hash(x, y) < grown * 0.3) { const a = x * TILE + (hash(y, x) * 7 | 0), h = 3 + (hash(x, y + 9) * 4 | 0); put(a, y * TILE - 4, 1, h, ROOT[2]); put(a + 1, y * TILE - 3, 1, h - 2, ROOT[1]); put(a + (x % 2 ? 2 : -1), y * TILE - 5 + h, 1, 2, ROOT[2]); }
            }
        });
        const boards = [0, 1, 2].map(n => picture(cut(n))), [mx, my] = middle(maze);
        /* One light falls in from above, and everything grows toward it. */
        const beam = shape(`place-beam${W}`, W, H, c => { const put = brush(c); for (let y = 0; y < H; y++) { const from = W - 70 - Math.round(y * 0.6), to = from + 34 + (y >> 2); if (y % 2) for (let x = from + (from + (y >> 1) * 2 & 3); x < to; x += 4) put(x, y, 1, 1, '#d9c890'); } });
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game) { const now = mood(game); c.drawImage(boards[Math.min(2, now)], 0, 0); if (now > 1) c.drawImage(beam, 0, 0); },
            over(c, game, time) {
                const {place, hedge, sprouts} = game, now = mood(game), gone = ended(game, time), put = brush(c);
                if (now === 3) { // it is picked: daylight where the pot stood, and the ribbon
                    const r = Math.round(ease(Math.min(1, gone / 0.8)) * 16); oval(put, mx, my - 6, r + 9, r + 1, INK); oval(put, mx, my - 6, r + 8, r, '#ffe9b0'); oval(put, mx, my - 6, Math.max(1, r), Math.max(1, r - 6), '#fffaf0');
                    put(mx - 5, my + 11, 4, 8, '#3f6fd0'); put(mx + 2, my + 11, 4, 8, '#3f6fd0'); oval(put, mx, my + 8, 6, 6, INK); oval(put, mx, my + 8, 5, 5, '#6f9cf0'); oval(put, mx, my + 8, 3, 3, '#fff2bd'); put(mx, my + 6, 1, 5, '#8a5626'); return;
                }
                inner.over(c, game, time);
                for (const n of place.up || []) {
                    const [x, y, w, h] = roots[n]; let soon = false;
                    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                        const t = maze.id(x + i, y + j), left = hedge[t], coming = sprouts[t]; if (left <= 0 && coming <= 0) continue; if (left <= 0) soon = true;
                        put((x + i) * TILE, (y + j) * TILE, TILE, TILE, FLOORS['place-prize'].base); c.drawImage(rootling[left > 0.5 ? 2 : left > 0 || coming < 0.6 ? 1 : 0], (x + i) * TILE, (y + j) * TILE);
                    }
                    if (soon) corners(put, x * TILE, y * TILE, w * TILE, h * TILE, '#ffe08a');
                }
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* Down the flower pot: its rim, its soil, and out through the hole below. */
            enter(c, old, now, p) {
                const y = Math.round((1 - ease(p)) * (H + 64)), put = brush(c); passing(c, old, now, y - 64, y, W, H);
                put(0, y - 65, W, 66, INK); put(0, y - 64, W, 12, '#d98a68'); put(0, y - 64, W, 2, '#ffd2b0'); put(0, y - 54, W, 2, '#9c5442'); put(0, y - 51, W, 50, LOAM[1]); put(0, y - 51, W, 4, LOAM[2]);
                for (let k = 0; k < W / 9; k++) { const x = k * 9 + (hash(k, 3) * 6 | 0), h = 14 + (hash(k, 8) * 30 | 0); for (let j = 0; j < h; j += 2) put(x + Math.round(Math.sin(j / 5 + k) * 2), y - 47 + j, j < h / 2 ? 2 : 1, 2, k % 3 ? ROOT[1] : ROOT[2]); if (k % 4 === 0) put(x + 4, y - 30 + (hash(k, 1) * 18 | 0), 3, 2, '#a39a94'); }
            }
        };
    }

    /* ---------- The Lodger: Between the Floors ---------- */

    const BEAM = ['#3a2030', '#6b3f38', '#98604a', '#c08a62', '#f0c896'], PIPES = ['#2f4a4a', '#5f9a8a', '#a8dcc0'];
    FLOORS['place-feet'] = {base: '#221a2c', line: '#19131f', spot: '#352a40'}; FLOORS['place-feet-up'] = {base: '#1c2430', line: '#151b25', spot: '#2c3646'};
    const joist = light => ({ // long beams, sawn, with nails in rows
        rise: 5,
        front: (p, j) => j === 4 ? BEAM[4] : j === 0 ? BEAM[0] : p.x % 20 === 9 && j === 2 ? '#d8d0e0' : BEAM[1],
        top: p => !p.up || !p.left ? BEAM[4] : p.down < 1 || p.right < 1 ? BEAM[1] : p.y % 10 === 5 && p.x % 20 === 9 ? '#d8d0e0' : (p.y + Math.round(Math.sin(p.x / 17 + (p.y / 10 | 0)) * 1.4)) % 5 === 0 ? light ? BEAM[2] : BEAM[1] : light ? BEAM[3] : BEAM[2]
    });
    MATERIALS['place-feet'] = joist(false); MATERIALS['place-feet-up'] = joist(true);
    HOMES['place-feet'] = {
        step: '#ffe0b0', door: ['#ffe0b0', '#c08a62', '#6b3f38'],
        draw(p) { // he sleeps folded, in a trunk: here are his bed, his lamp and his hat
            p(0, 4, 50, 31, INK); p(1, 5, 48, 29, '#5a6a9c'); p(1, 5, 48, 2, '#aab8e0'); for (let y = 11; y < 34; y += 6) p(1, y, 48, 1, '#424f7c'); for (const x of [1, 46]) { p(x, 5, 3, 29, '#e2b557'); p(x, 5, 1, 29, '#ffe9a6'); }
            p(4, 9, 42, 11, INK); p(5, 10, 40, 9, '#2b2038'); p(6, 14, 38, 5, '#fff2d6'); p(6, 14, 9, 4, '#ffffff'); p(16, 14, 28, 5, '#c2607a'); for (let x = 18; x < 44; x += 6) p(x, 14, 2, 5, '#e08a9c');
            p(38, 0, 9, 5, INK); p(39, 0, 7, 4, '#4a3a5c'); p(36, 4, 13, 2, INK); p(9, -3, 1, 6, INK); p(6, 0, 7, 5, INK); p(7, 1, 5, 3, '#ffe08a');
            p(17, 20, 16, 15, INK); p(18, 21, 14, 14, '#424f7c'); p(20, 23, 10, 12, '#ffd977'); p(22, 25, 6, 10, '#fff2bd');
        }
    };
    /* Between the beams: pipes below, wool and what has fallen through the cracks above. */
    function stuffing(put, solid, w, h, name) {
        for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) {
            if (!solid(x, y) || !solid(x + 1, y) || !solid(x + 2, y) || !solid(x, y + 1) || !solid(x + 1, y + 1) || !solid(x + 2, y + 1) || !solid(x, y - 1)) continue;
            const a = x * TILE, b = y * TILE;
            if (name === 'place-feet') { put(a, b + 1, 30, 6, INK); put(a, b + 2, 30, 4, PIPES[1]); put(a, b + 2, 30, 1, PIPES[2]); put(a, b + 5, 30, 1, PIPES[0]); if (x % 3 === 0) { put(a + 12, b, 5, 8, INK); put(a + 13, b + 1, 3, 6, PIPES[2]); } } else for (let k = 0; k < 6; k++) { const u = a + k * 5 + 1, v = b + 2 + (hash(x + k, y) * 4 | 0); put(u, v, 4, 3, '#d8a0b0'); put(u, v, 3, 1, '#f4c8d0'); put(u + 1, v + 2, 3, 1, '#a8708a'); }
            x += 2;
        }
    }
    function crawl(stage, maze, colours) {
        const lair = PLACES.feet, inner = LOOKS[stage.air](stage, maze, colours, {names: ['place-feet', 'place-feet-up'], furnish: stuffing}), {ghost, runner, hear} = around(inner), W = maze.W * TILE, deck = maze.deck * TILE, ended = since(), full = maze.H * TILE;
        const whole = tools.canvasOf(W, full), w = whole.getContext('2d'); inner.back(w);
        const cracks = tools.canvasOf(W, full), k = brush(cracks.getContext('2d')); for (let n = 0; n < maze.W / 2; n++) for (const up of [0, 1]) { const x = n * 20 + 4 + (hash(n, up) * 8 | 0); for (let y = 6; y < deck - 6; y += 2) if (hash(n, y >> 5) > 0.45) k(x, y + up * deck, 1, 2, '#ffd98a'); }
        const [mx, my] = middle(maze);
        return {
            ownWalls: true, slide: inner.slide, runner, hear, ghost,
            back(c, game, time) {
                const {place} = game, now = mood(game); c.drawImage(whole, 0, 0); if (now === 2) c.drawImage(cracks, 0, 0); // there is light on up there
                if (now < 3 && place.open) for (const n of place.bays) { const [x, y, a, b] = lair.bay(maze, n).map(v => v * TILE); c.fillStyle = INK; c.fillRect(x, y, a, 5); c.drawImage(whole, x, y, a, b - 4, x, y + 4, a, b - 4); }
            },
            over(c, game, time) {
                const {place} = game, now = mood(game), put = brush(c), gone = ended(game, time); inner.over?.(c, game, time);
                if (now === 3) { const h = Math.round(ease(Math.min(1, gone / 0.9)) * 24); for (const v of [my, my - deck]) { put(mx - 25, v - 25, 50, 34, INK); put(mx - 24, v - 24, 48, h + 8, '#fff2bd'); put(mx - 24, v - 24 + h + 8, 48, 24 - h, BEAM[2]); for (let j = 0; j < h; j += 6) { put(mx - 9, v - 22 + j, 18, 2, '#8a5a44'); put(mx - 10, v - 24 + j, 2, 8, '#8a5a44'); put(mx + 8, v - 24 + j, 2, 8, '#8a5a44'); } } return; } // a trapdoor, and a ladder in it: it goes through both floors
                for (const n of place.bays || []) {
                    const [x, y, a, b] = lair.bay(maze, n).map(v => v * TILE), ink = place.open ? '#f0c896' : '#ffe08a';
                    for (let u = 0; u < a; u += 8) for (const v of [0, b - 1]) put(x + u, y + v, place.open ? 6 : 3, 1, ink); for (let v = 0; v < b; v += 8) for (const u of [0, a - 1]) put(x + u, y + v, 1, place.open ? 6 : 3, ink);
                    if (place.open) for (let u = 6; u < a - 4; u += 12) for (let v = 6; v < b; v += 12) { put(x + u, y + v, 3, 1, ink); put(x + u + 1, y + v + 1, 1, 1, ink); } // it presses down
                    else for (let q = 0; q < 16; q++) { const f = still.matches ? hash(q, 3) : (hash(q, 3) + time * 0.9) % 1; put(Math.round(x + 3 + hash(q, n) * (a - 6)), Math.round(y + 2 + f * (b - 5)), 1, q % 3 ? 1 : 2, q % 2 ? '#f4e0c8' : '#c9a890'); }
                }
                if (now && !still.matches) for (let q = 0; q < 3; q++) { const x = Math.round((time * 26 + q * W / 3) % W), y = 20 + q * 50; if (hash(x >> 4, q) > 0.6) for (const v of [y, y + deck]) { put(x, v - 3, 1, 2, PIPES[2]); put(x - 3, v - 1, 2, 1, PIPES[2]); put(x + 3, v - 1, 2, 1, PIPES[2]); } } // somebody knocks on the pipes
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* The stair folds away under one's feet, one step after the other. Both pictures stand still; only the edge of the step runs across. */
            enter(c, old, now, p) {
                c.drawImage(now, 0, 0); const steps = Math.ceil(deck / 20), put = brush(c), edge = 12;
                for (let n = 0; n < steps; n++) {
                    const f = ease(part(p, n / steps * 0.6, n / steps * 0.6 + 0.4)), left = Math.round((1 - f) * (W + edge)) - edge, y = n * 20, back = n % 2, from = back ? W - left : 0; if (f >= 1) continue;
                    if (left > 0) c.drawImage(old, from, y, left, 20, from, y, left, 20);
                    const x = back ? W - left - edge : left; put(x, y, edge, 20, BEAM[1]); put(x, y + 17, edge, 1, INK); put(x, y + 18, edge, 2, BEAM[3]); put(back ? x : x + edge - 1, y, 1, 20, INK);
                }
            }
        };
    }

    /* ---------- The Operator: The Shaft ---------- */

    const STEEL = ['#1c262b', '#35474d', '#557076', '#7f9fa0', '#cfe4da'];
    MATERIALS.lifts3 = { // riveted plates between girders; painted floor numbers nobody sees
        rise: 6,
        front: (p, j) => j === 5 ? STEEL[4] : j === 0 ? STEEL[0] : j === 3 && (p.x >> 2) % 2 ? '#f0a03c' : j === 3 ? '#2a1c1c' : STEEL[1],
        top: p => !p.up || !p.left ? STEEL[4] : p.down < 1 || p.right < 1 ? STEEL[1] : p.up < 3 || p.down < 3 || p.left < 3 || p.right < 3 ? (p.x + p.y) % 6 === 0 ? STEEL[4] : STEEL[3] : Math.abs((p.x + p.y) % 24 - 12) < 2 || Math.abs((p.x - p.y + 240) % 24 - 12) < 2 ? STEEL[2] : STEEL[0]
    };
    HOMES['place-operator'] = {
        step: '#ffd98a', door: ['#ffd98a', '#d9a04a', '#8a5a22'],
        draw(p) { // the machine room: a wheel, and the cables that go over it
            p(0, 2, 50, 33, INK); p(1, 3, 48, 31, STEEL[2]); p(1, 3, 48, 1, STEEL[4]); p(1, 3, 1, 31, STEEL[3]); for (let x = 3; x < 49; x += 5) { p(x, 5, 1, 1, STEEL[4]); p(x, 32, 1, 1, STEEL[4]); }
            for (const x of [12, 38]) { oval(p, x, 15, 9, 9, INK); oval(p, x, 15, 8, 8, '#d98a3c'); oval(p, x, 15, 6, 6, '#6b3a22'); p(x - 7, 15, 15, 1, '#ffc07a'); p(x, 8, 1, 15, '#ffc07a'); oval(p, x, 15, 2, 2, '#ffe0a8'); p(x - 9, 15, 1, 20, '#c9d3d8'); p(x + 9, 15, 1, 20, '#c9d3d8'); }
            p(18, 5, 14, 8, INK); p(19, 6, 12, 6, '#2a141c'); p(20, 8, 2, 2, '#ffb03a'); p(24, 8, 2, 2, '#8a5a22'); p(28, 8, 2, 2, '#8a5a22');
            p(17, 15, 16, 20, INK); p(18, 16, 14, 19, '#d9a04a'); p(20, 18, 10, 17, '#ffd977'); p(22, 20, 6, 15, '#fff2bd');
        }
    };
    const button = [0, 1].map(on => shape(`place-call${on}`, 10, 10, c => { const put = brush(c); put(1, 1, 8, 8, INK); put(2, 2, 6, 6, on ? '#8a5a22' : '#d9a04a'); put(2, 2, 6, 1, on ? '#d9a04a' : '#fff0b8'); put(4, 3, 2, 1, on ? '#ffd977' : INK); put(3, 4, 4, 1, on ? '#ffd977' : INK); put(3, 6, 4, 1, on ? '#ffd977' : INK); put(4, 7, 2, 1, on ? '#ffd977' : INK); }));
    function shaftView(stage, maze, colours) {
        const inner = LOOKS[stage.air](stage, maze, colours), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), {shafts} = maze;
        const wall = shape(`place-shaft${W}`, W, 80, c => { const put = brush(c); put(0, 0, W, 80, '#0b0f14'); for (let y = 0; y < 80; y += 5) for (let x = y / 5 % 2 * 4; x < W; x += 9) if (hash(x, y) > 0.4) put(x, y, 7, 1, '#1b232b'); for (const x of [W * 0.3 | 0, W * 0.7 | 0]) { put(x, 0, 2, 80, '#4a4152'); for (let y = 0; y < 80; y += 4) put(x, y, 2, 1, '#8c7f92'); } put(0, 36, W, 6, STEEL[1]); put(0, 36, W, 1, STEEL[4]); });
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game, time) {
                inner.back(c, game, time); const now = mood(game), put = brush(c);
                for (const {t, on} of game.marks) c.drawImage(button[on ? 1 : 0], t % maze.W * TILE, (t / maze.W | 0) * TILE);
                if (now === 1 || now === 2) shafts.forEach((s, n) => { const span = s.h * TILE, y = s.y * TILE + (still.matches ? 30 : Math.floor(time * 34 + n * 70) % span), a = s.x * TILE, b = s.w * TILE; for (const x of [a, a + b - 2]) put(x, y, 2, Math.min(8, s.y * TILE + span - y), '#ffd98a'); if (now === 2) for (let k = 0; k < span; k += 4) put(a + (b >> 1) + (still.matches ? 0 : (k / 4 + Math.floor(time * 8)) % 2 ? 1 : -1), s.y * TILE + k, 1, 2, '#c9d3d8'); }); // floors go by; the cables hum
            },
            over(c, game, time) {
                const {gateLeft, gateWarned, marks} = game, now = mood(game), put = brush(c), gone = ended(game, time); inner.over(c, game, time);
                if (now === 3) { const w = Math.round(ease(Math.min(1, gone / 0.8)) * 7); put(mx - 7, my - 9, 14, 19, INK); put(mx - w, my - 8, w * 2, 18, '#fffaf0'); put(mx - 11, my - 24, 22, 12, INK); put(mx - 10, my - 23, 20, 10, '#2a141c'); for (const [x, y, a, b] of [[-3, -21, 5, 1], [-3, -21, 1, 6], [-3, -16, 6, 1], [2, -18, 1, 3], [0, -18, 3, 1]]) put(mx + x, my + y, a, b, '#ffd98a'); return; } // G
                if (gateWarned && !game.maze.ride && marks.some(m => m.on)) for (const s of shafts) corners(put, s.x * TILE - 1, s.y * TILE - 1, s.w * TILE + 2, s.h * TILE + 2, gateLeft > 0 ? '#ffb03a' : '#ffffff');
            },
            dots: inner.dots,
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* The folding gate closes, the floor sinks, the shaft goes by. */
            enter(c, old, now, p) {
                const y = Math.round((1 - ease(part(p, 0.12, 0.9))) * (H + 80)), put = brush(c), shut = p < 0.5 ? ease(part(p, 0, 0.18)) : 1 - ease(part(p, 0.84, 1)), w = Math.round(shut * W / 2);
                passing(c, old, now, y - 80, y, W, H); c.drawImage(wall, 0, y - 80);
                if (w < 2) return; put(0, 0, w, H, '#141b20'); put(W - w, 0, w, H, '#141b20'); // a door behind the lattice, or its bars would flicker
                for (const side of [0, 1]) for (let k = 0; k <= 8; k++) { const x = Math.round(k / 8 * w), u = side ? W - 1 - x : x; put(u - 1, 0, 3, H, INK); put(u, 0, 1, H, '#a87a34'); const v = Math.round((k + 1) / 8 * w) - x; if (k < 8) for (let q = 0; q < H; q += 24) for (let i = 0; i < v; i++) { const j = q + Math.round(i / v * 12); put(side ? u - i : u + i, j, 1, 1, '#6f5230'); put(side ? u - i : u + i, q + 24 - (j - q), 1, 1, '#6f5230'); } }
            }
        };
    }

    /* ---------- What they throw ---------- */

    family('founder', {
        gilt: ['wwwwwwwl', 'wllllllb', 'wl....lb', 'wl....lb', 'wl....lb', 'wl....lb', 'wllllllb', 'lbbbbbbd'],
        cord: ['.www....', 'wl.lw...', 'w...lw..', 'wl...lwl', '.lw...lb', '..lwl.bb', '...lbbb.', '.....bd.'],
        chisel: ['..........', '......wwb.', 'wwwwwwwlbb', 'wlllllwlbb', 'lbbbbblbbd', '......bbd.', '..........', '..........'],
        wig: ['...www....', '.wwlllww..', 'wllwwllllb', 'wlwllwllbb', 'llllllllbb', 'wlwwllwlbb', '.llwwllbb.', '..bbbbbb..']
    });
    family('prize', {
        thorn: ['w.........', 'wwl.......', '.wwwll....', '..wwwwlll.', '..lwwwwwwl', '.lllbbbb..', 'lbbb......', 'b.........'],
        petal: ['...wwwl...', '..wwllllb.', '.wwll..lbb', 'wwll....lb', 'wll.......', 'wllb......', '.lbbb..lb.', '..bbbbbb..'],
        seed: ['...ww...', '..wwll..', '..wlll..', '.wwlllb.', '.wllblb.', '.wllblb.', '.llbbbb.', '..bbbb..'],
        bulb: ['...wl...', '...wl...', '..wwlb..', '.wwlllb.', 'wwlwlblb', 'wllwlblb', '.llllbb.', '..bbbb..']
    });
    family('feet', {
        clog: ['.wwww.....', 'wwlllw....', 'wl..llw...', 'wl..lllwww', 'wllllllllb', 'wlllllllbb', 'bbbbbbbbbb', 'dd....dddd'],
        broom: ['....wl..', '....wl..', '....lb..', '..wwwwll', '.wwwwlll', '.wlwlwlb', '.wlwlblb', '.b.b.b.b'],
        splinter: ['ww......', 'wwl.....', '.wwl..w.', '..wwlwl.', '...wwlb.', '..wlwwlb', '.wl..wlb', '.b....bb'],
        plate: ['..wwww..', '.wllllb.', 'wl.ww.lb', 'wlw..wlb', 'wlw..wlb', 'wl.ww.lb', '.llllbb.', '..bbbb..']
    });
    family('operator', {
        trunk: ['...wwww...', 'wwwwwwwwwb', 'wllwllwllb', 'wllwllwllb', 'lllwllwllb', 'wllwllwllb', 'wllwllwllb', 'bbbbbbbbbd'],
        gong: ['...wwll...', '..wllllb..', '.wllllllb.', '.wlwllllb.', 'wllwlllllb', 'wlllllllbb', 'bbbbbbbbbb', '...lbbd...'],
        floorplate: ['wwwwwwww', 'wllddllb', 'wlldlllb', 'wllddllb', 'wllldllb', 'wllddllb', 'wllllllb', 'bbbbbbbb'],
        cable: ['..wwwl..', '.wl..lb.', 'wl.wl.lb', 'wl.lwl.b', 'wl..lb.b', '.wl...lb', '..lbbbb.', '......bb']
    });
    Object.assign(LOOKS, {'place-founder': gallery, 'place-prize': cellarView, 'place-feet': crawl, 'place-operator': shaftView});
});

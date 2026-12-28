/* Four more places of js/maze-places.js: behind the mirrors, the archive, the hive, the drafting table. */
(window.MazePlaceViews = window.MazePlaceViews || []).push(function (kit, skin, tools) {
    'use strict';
    const {ease, part, word, scene, dimmed, coins, rooms, since, family, INK, TILE} = tools;
    const {street, picture, shape, still} = kit, {PLACES, mood} = window.MazePlaces, {hash, MATERIALS, FLOORS, HOMES} = street, {LOOKS} = skin.dream, WARN = '#ffe9c9';
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); };
    const middle = maze => [maze.door % maze.W * TILE + 5, (maze.door / maze.W | 0) * TILE];
    const corners = (put, x, y, w, h, ink) => { for (const [a, b, i, j] of [[0, 0, 4, 1], [0, 0, 1, 4], [w - 4, 0, 4, 1], [w - 1, 0, 1, 4], [0, h - 1, 4, 1], [0, h - 4, 1, 4], [w - 4, h - 1, 4, 1], [w - 1, h - 4, 1, 4]]) put(x + a, y + b, i, j, ink); };
    const around = inner => ({ghost: (c, place, g, game, at, ...more) => mood(game) === 3 || !!inner.ghost?.(c, place, g, game, at, ...more), runner: (...all) => !!inner.runner?.(...all), hear: (...all) => inner.hear?.(...all)});
    const spot = (maze, t) => [t % maze.W * TILE, (t / maze.W | 0) * TILE];

    /* ---------- This Tall: Behind the Mirrors ---------- */

    const PINE = ['#33202a', '#6e4a38', '#93684a', '#b98a5e', '#dcb584'], GLASS = ['#27455c', '#4f86a0', '#8cc3cf', '#dff6f4'];
    FLOORS['place-thistall'] = {base: '#241a30', line: '#1c1426', spot: '#2e223c'};
    MATERIALS['place-thistall'] = { // the back of a flat: a frame of laths, and canvas that nobody was meant to see
        rise: 5,
        front: (p, j) => j === 4 ? PINE[4] : j === 0 ? PINE[0] : !p.left || !p.right || p.x % 20 < 2 ? PINE[1] : PINE[2],
        top: p => !p.up || !p.left ? PINE[4] : p.down < 1 || p.right < 1 ? PINE[0] : p.up < 3 || p.left < 3 || p.down < 3 || p.right < 3 ? PINE[3] : p.up === 3 || p.left === 3 ? PINE[0] : (p.x + p.y * 3) % 11 === 0 ? '#5a5468' : hash(p.x >> 2, p.y >> 1) > 0.94 ? '#7b7488' : '#6a6378'
    };
    HOMES['place-thistall'] = {
        step: '#ffca4a', door: ['#a8f0dc', '#38a89c', '#1d6a68'],
        draw(p) { // the back of the ticket booth: props, a coat on a nail, and light from the front
            p(2, 4, 46, 31, INK); p(3, 5, 44, 30, PINE[2]); for (let x = 3; x < 47; x += 9) p(x, 5, 1, 30, PINE[1]); p(1, 2, 48, 5, INK); p(2, 3, 46, 3, PINE[4]);
            for (let k = 0; k < 11; k++) { p(5 + k, 9 + k * 2, 3, 2, PINE[4]); p(42 - k, 9 + k * 2, 3, 2, PINE[4]); } p(37, 10, 6, 9, '#c94a6c'); p(37, 10, 6, 2, '#ff9ab0'); p(7, 9, 7, 6, '#38a89c'); p(8, 10, 5, 1, '#a8f0dc');
            p(17, 14, 16, 21, INK); p(18, 15, 14, 20, '#d9a04a'); p(20, 17, 10, 18, '#ffd977'); p(22, 19, 6, 16, '#fff2bd');
        }
    };
    function backstage(stage, maze, colours) {
        const lair = PLACES.thistall, inner = LOOKS.fun(stage, maze, colours), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), groups = lair.groups(maze);
        const props = put => rooms(maze, 3, 2).forEach(([x, y], n) => { // mirrors leaning with their backs to us
            put(x + 5, y + 2, 20, 15, INK); put(x + 6, y + 3, 18, 13, PINE[1]); put(x + 8, y + 5, 14, 9, '#4a4458'); for (let k = 0; k < 9; k++) { put(x + 8 + k * 14 / 9 | 0, y + 5 + k, 2, 1, PINE[3]); put(x + 21 - k * 14 / 9 | 0, y + 5 + k, 2, 1, PINE[3]); }
            if (n % 2) { put(x + 11, y + 1, 8, 2, INK); put(x + 12, y + 1, 6, 1, '#ffca4a'); }
        });
        const set = scene(maze, 'place-thistall', null, {onto: props}), nights = [picture(set), dimmed(set, '#1a1030', 0.86), dimmed(set, '#1a1030', 0.72), dimmed(set, '#ffe2b0', 0.9)];
        const across = (x, y) => maze.rows[y][x - 1] !== '#' && maze.rows[y][x + 1] !== '#';
        const pane = (put, x, y, k, blind) => { // k from 0, away, to 1, shut
            const u = x * TILE, v = y * TILE, flat = !across(x, y), h = Math.round(16 * k); put(flat ? u - 1 : u + 3, flat ? v + 3 : v - 1, flat ? 12 : 4, flat ? 4 : 12, INK); put(flat ? u : u + 4, flat ? v + 4 : v, flat ? 10 : 2, flat ? 2 : 10, PINE[2]); if (h < 3) return; // only its rail
            put(u - 1, v + 10 - h, 12, h, INK); put(u, v + 11 - h, 10, h - 2, PINE[3]); if (h < 6) return; const [d, b, l, w] = blind ? ['#3a3448', '#5b5468', '#6f687c', '#8a8398'] : GLASS; put(u + 1, v + 12 - h, 8, h - 4, b); put(u + 1, v + 12 - h, 8, 1, d);
            for (let q = 0; q < h - 5; q++) { const at = 7 - q; if (at >= 0 && at < 8) put(u + 1 + at, v + 13 - h + q, 1, 1, w); if (at + 3 >= 0 && at + 3 < 8) put(u + 1 + at + 3, v + 13 - h + q, 1, 1, l); }
        };
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game) { c.drawImage(nights[mood(game)], 0, 0); },
            over(c, game, time) {
                const {place} = game, now = mood(game), put = brush(c), gone = ended(game, time); if (now < 3) inner.over(c, game, time);
                groups.forEach((group, n) => {
                    const turned = place.turned >> n & 1, soon = now < 3 && place.moving?.includes(n), blind = now === 3 || now && n % 2 === 0;
                    group.forEach((tiles, side) => tiles.forEach(([x, y]) => {
                        const shut = now < 3 && side === turned, k = soon && place.left < 0.3 ? shut ? 0.75 : 0.35 : shut ? 1 : 0; pane(put, x, y, k, blind);
                        if (soon) corners(put, x * TILE - 2, y * TILE - 2, 14, 14, shut ? '#8a8398' : WARN);
                    }));
                });
                if (now === 3) { // the board that says how tall: it was only as high as a knee
                    const k = still.matches ? 1 : ease(part(gone, 0.1, 0.6)), h = Math.round(24 * k); if (h > 6) { put(mx - 16, my + 34 - h, 32, h, INK); put(mx - 15, my + 35 - h, 30, h - 2, '#fff6e0'); put(mx - 15, my + 35 - h, 30, 2, '#d93a68'); }
                    if (k === 1) { put(mx - 11, my + 18, 22, 2, '#38a89c'); for (let q = 0; q < 4; q++) put(mx - 11 - q, my + 18 - q, 1, 2 + q * 2, '#38a89c'); word(put, 'TALL', mx - 7, my + 23, '#8e2a53'); }
                }
            },
            dots(c, game, time) { coins(c, game, time, t => mood(game) < 3 && groups.some((group, n) => group[game.place.turned >> n & 1].some(([x, y]) => maze.id(x, y) === t))); },
            front(c, game, ...more) { if (mood(game) < 3) inner.front?.(c, game, ...more); },
            /* Into a crooked mirror: the picture is drawn in from both sides, sways, and opens again as the other one. */
            enter(c, old, now, p) {
                const near = p < 0.45, k = 0.3 + 0.7 * (near ? 1 - ease(p / 0.45) : ease(part(p, 0.45, 1))), one = near ? old : now, put = brush(c), sway = Math.sin(k * Math.PI) * 14; put(0, 0, W, H, GLASS[1]);
                for (let x = -H; x < W; x += 46) for (let y = 0; y < H; y += 2) { put(x + y, H - y, 9, 2, GLASS[2]); put(x + y + 14, H - y, 3, 2, GLASS[2]); }
                for (let y = 0; y < H; y += 2) { const w = Math.round(W * k), x = Math.round((W - w) / 2 + Math.sin(y / 17 + p * 7) * sway); { const a = Math.max(0, x), l = Math.min(W, x + w) - a; c.drawImage(one, a, y, l, 2, a, y, l, 2); } if (k < 0.99) { put(x - 4, y, 4, 2, INK); put(x - 3, y, 2, 2, '#ffca4a'); put(x + w, y, 4, 2, INK); put(x + w + 1, y, 2, 2, '#ffca4a'); } }
            }
        };
    }

    /* ---------- The Receptionist: The Archive ---------- */

    const TIN = ['#1c2a30', '#33505a', '#4b7078', '#74999a', '#b8d2c8'], FILES = ['#c96a4a', '#d9a94e', '#5f9c8a', '#7f78b8', '#b85a72'], PAPER = ['#a89a80', '#e0d3b4', '#f4ecd6', '#fffdf2'];
    FLOORS['place-desk'] = {base: '#221d2b', line: '#1a1622', spot: '#2c2636'};
    MATERIALS['place-desk'] = { // steel shelves, full to the edge: the backs of the files in front, dust on top
        rise: 7,
        front: (p, j) => j === 6 ? TIN[4] : j === 0 ? TIN[0] : !p.left || !p.right || j === 1 ? TIN[1] : p.x % 4 === 3 ? INK : j === 4 ? PAPER[1] : FILES[hash(p.x >> 2, p.y / 20 | 0) * 5 | 0],
        top: p => !p.up || !p.left ? TIN[4] : p.down < 1 || p.right < 1 ? TIN[0] : p.up === 2 || p.down === 2 || p.left === 2 || p.right === 2 ? TIN[1] : hash(p.x >> 1, p.y) > 0.96 ? TIN[3] : TIN[2]
    };
    HOMES['place-desk'] = {
        step: '#ffe08a', door: ['#ffe08a', '#d9a04a', '#8a5a22'],
        draw(p) { // a card index as big as a house; one drawer has been taken out and lived in
            p(1, 2, 48, 33, INK); p(2, 3, 46, 32, '#8a5638'); p(2, 3, 46, 2, '#d99a6a'); p(46, 5, 2, 30, '#6a3f2c');
            for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = 4 + i * 11, y = 7 + j * 9; p(x, y, 9, 7, INK); p(x + 1, y + 1, 7, 5, '#b0744a'); p(x + 2, y + 2, 5, 2, PAPER[2]); p(x + 4, y + 5, 1, 1, '#ffe08a'); }
            p(17, 15, 16, 20, INK); p(18, 16, 14, 19, '#d9a04a'); p(20, 18, 10, 17, '#ffd977'); p(22, 20, 6, 15, '#fff2bd');
        }
    };
    /* Under the shelves the waiting room goes on without an end: squares of linoleum, rows of seats, ropes to stand between. */
    const LOBBY = {
        size: 128, fog: '#100b19', inks: ['#3d3358', '#2b2342', '#4d4170', '#8a3f52', '#8c6c44', '#477a7a', '#305560', '#80507a', '#55365c', '#b8a078'], horizon: .2, speed: 11,
        paint(put) {
            for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { put(i * 16, j * 16, 16, 16, i + j & 1); put(i * 16, j * 16, 16, 1, 2); put(i * 16, j * 16, 1, 16, 2); }
            for (const y of [24, 40]) { put(0, y, 128, 1, 3); for (let x = 7; x < 128; x += 16) { put(x - 1, y - 1, 3, 3, 4); put(x, y, 1, 1, 9); } } // where one waits in line
            for (const [y, one, other] of [[68, 5, 6], [100, 7, 8]]) for (let x = 6; x < 122; x += 12) { put(x, y, 9, 8, other); put(x + 1, y, 7, 5, one); put(x, y + 9, 9, 2, other); if (x % 5 === 2) { put(x + 2, y + 1, 4, 3, 9); } } // some of the seats have a paper on them
        },
        ceiling(put) { put(0, 0, 128, 128, 1); for (let k = 0; k < 128; k += 32) { put(0, k, 128, 2, 2); put(k, 0, 2, 128, 2); } for (const [x, y] of [[8, 8], [72, 40], [8, 72], [72, 104]]) { put(x, y, 40, 14, 4); put(x + 2, y + 2, 36, 10, 9); } } // lights that are on day and night
    };
    skin.lobby = LOBBY; // js/maze-giant-view.js: she sits in it
    const through = ({w, h, data}, name) => { const {base, line, spot: mark} = FLOORS[name], floor = new Set([base, line, mark].map(hex => parseInt(hex.slice(1), 16))); for (let i = 0; i < data.length; i += 4) if (floor.has(data[i] << 16 | data[i + 1] << 8 | data[i + 2])) data[i + 3] = 0; return {w, h, data}; };
    function archiveView(stage, maze, colours) {
        const lair = PLACES.desk, inner = LOOKS.waiting(stage, maze, colours), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), doors = window.MazePacks.all().find(one => one.name === 'm5').roomsOf(maze).door;
        const rails = put => { for (let t = 0; t < maze.N; t++) if (doors[t]) { const [x, y] = spot(maze, t), flat = maze.floor[t - 1] || maze.floor[t + 1]; for (const k of [2, 7]) flat ? put(x + k, y - 4, 1, 18, TIN[3]) : put(x - 4, y + k, 18, 1, TIN[3]); } };
        const boxes = now => put => rooms(maze, 2, 2).forEach(([x, y], n) => {
            if (n % 3 === 1) return; const open = now > n % 3 / 2, tint = FILES[n % 5]; put(x + 3, y + 3, 14, 11, INK); put(x + 4, y + 4, 12, 9, '#c79a62'); put(x + 4, y + 4, 12, 3, open ? '#3a2430' : '#e6c08a'); put(x + 7, y + 8, 6, 3, PAPER[2]); put(x + 8, y + 9, 3, 1, tint);
            if (open) for (let k = 0; k < 4; k++) put(x + 5 + k * 3, y + 1 + (k & 1), 2, 5, k % 2 ? PAPER[2] : tint);
        });
        const litter = now => put => { rails(put); if (!now) return; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && hash(t, 7) > 1 - now * 0.12) { const [x, y] = spot(maze, t); put(x + 1, y + 2 + t % 4, 4, 3, '#5a5160'); put(x + 2, y + 3 + t % 4, 2, 1, '#403848'); } };
        const sets = [0, 1, 2, 3].map(now => through(scene(maze, 'place-desk', null, {under: litter(Math.min(now, 2)), onto: boxes(now)}), 'place-desk')), lobby = window.createMazeDepth(W, H, LOBBY), nights = [picture(sets[0]), dimmed(sets[1], '#160f22', 0.9), dimmed(sets[2], '#160f22', 0.74), picture(sets[3])];
        const sheet = (put, x, y, n) => { put(x - 1, y - 1, 7, 6, INK); put(x, y, 5, 4, n % 3 ? PAPER[1] : PAPER[2]); put(x + 1, y + 1, 3, 1, n % 4 ? '#8d8398' : FILES[n % 5]); };
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game, time) {
                const now = mood(game), put = brush(c); lobby(c, still.matches || now === 3 ? 0 : time); c.drawImage(nights[now], 0, 0); if (now === 3) return;
                for (const {tiles, age, until} of game.place.lies || []) { // the pile: more and more of it, and at the end it is swept away
                    const n = age < lair.warn ? 0 : Math.min(3, 1 + Math.floor((age - lair.warn) * 9)), left = until - age < 0.4 ? 1 : n;
                    for (const t of tiles) { const [x, y] = spot(maze, t); for (let k = 0; k < left; k++) sheet(put, x + (hash(t, k) * 5 | 0), y + (hash(k, t) * 5 | 0) + 1, t + k); }
                }
            },
            over(c, game, time) {
                const now = mood(game), put = brush(c), gone = ended(game, time); if (now < 3) inner.over(c, game, time);
                if (now < 3) for (const {tiles, age} of game.place.lies || []) if (age < lair.warn) for (const t of tiles) { // first the backs of the files come out a little
                    const [x, y] = spot(maze, t); corners(put, x, y, 10, 10, WARN); if (age > lair.warn / 2) { put(x + 3, y + 2, 4, 5, INK); put(x + 4, y + 3, 2, 3, FILES[t % 5]); }
                }
                if (now === 3 && (still.matches || gone > 0.2)) { put(mx - 24, my + 14, 49, 13, INK); put(mx - 23, my + 15, 47, 11, PAPER[2]); put(mx - 23, my + 25, 47, 1, PAPER[0]); word(put, 'NEXT PLEASE', mx - 21, my + 18, '#8e3a34'); }
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* The flap of her counter: it comes down once and is lifted, and one is on the side where the paper goes. */
            enter(c, old, now, p) {
                const y = Math.round((p < 0.42 ? ease(p / 0.42) : 1 - ease(part(p, 0.54, 1))) * (H + 10)), put = brush(c); c.drawImage(p < 0.48 ? old : now, 0, 0); if (y < 3) return;
                put(0, 0, W, y - 7, '#7a4a34'); for (let v = (y - 7) % 15; v < y - 7; v += 15) put(0, v, W, 1, '#5e3628'); for (let x = 9; x < W; x += 34) put(x, 0, 14, Math.max(0, y - 20), '#8a5638'); put(0, y - 7, W, 6, '#d99a6a'); put(0, y - 7, W, 1, '#f4c08e'); put(0, y - 1, W, 2, INK); put((W >> 1) - 8, y - 5, 16, 2, '#8d98a6');
            }
        };
    }

    /* ---------- The Spelling Bee: The Hive ---------- */

    const WAX = ['#40202a', '#8a4a1e', '#c9801f', '#eeb23c', '#ffd977'], HONEY = ['#a85a10', '#f09a1a', '#ffc24a', '#fff0b8'];
    /* Six-sided cells, 14 wide and 12 high: 0 at a wall of wax, more toward the middle. */
    const cell = (x, y) => { const row = Math.floor(y / 12), a = Math.abs(((x + (row & 1) * 7) % 14 + 14) % 14 - 6.5), b = (y % 12 + 12) % 12, cut = b < 3 ? 3 - b : b > 9 ? b - 9 : 0; return Math.min(6.5 - a - cut * 1.6, 9); };
    FLOORS['place-bee'] = {base: '#2c1a30', line: '#241528', spot: '#38223c'};
    MATERIALS['place-bee'] = { // comb: closed cells on top, wax that has run in front
        rise: 6,
        front: (p, j) => j === 5 ? WAX[4] : j === 0 ? WAX[0] : j < 1 + hash(p.x >> 1, p.y / 20 | 0) * 4 ? WAX[1] : WAX[2],
        top: p => { const k = cell(p.x, p.y); return !p.up || !p.left ? WAX[4] : p.down < 1 || p.right < 1 ? WAX[0] : k < 1 ? WAX[1] : k < 2 ? WAX[3] : hash((p.x + (Math.floor(p.y / 12) & 1) * 7) / 14 | 0, p.y / 12 | 0) > 0.8 ? '#e59a28' : WAX[2]; }
    };
    HOMES['place-bee'] = {
        step: '#ffe08a', door: ['#ffe08a', '#d9a04a', '#8a5a22'],
        draw(p) { // a straw hive, ring on ring
            for (let k = 0; k < 7; k++) { const w = [22, 32, 39, 44, 47, 48, 48][k], y = 1 + k * 5; p(25 - (w >> 1) - 1, y, w + 2, 5, INK); p(25 - (w >> 1), y, w, 4, k % 2 ? '#d9a04a' : '#c98a36'); p(25 - (w >> 1), y, w, 1, '#ffe6a0'); for (let x = 25 - (w >> 1) + (k & 1) * 3; x < 25 + (w >> 1); x += 6) p(x, y + 1, 1, 3, '#8a5a22'); }
            p(17, 15, 16, 20, INK); p(18, 17, 14, 18, '#7a4a1e'); p(20, 18, 10, 17, '#ffd977'); p(22, 20, 6, 15, '#fff2bd');
        }
    };
    function hiveView(stage, maze, colours) {
        const lair = PLACES.bee, inner = LOOKS.spelling(stage, maze, colours), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), open = Array.from({length: maze.N}, (_, t) => t).filter(t => maze.floor[t]);
        /* Cells that stand open: first two or three, then most of them, in the end all, and empty. */
        const hollow = now => put => rooms(maze, 2, 2).forEach(([x, y], n) => { if (n % 4 >= now + 1) return; for (let j = 0; j < 12; j++) { const cut = j < 3 ? 3 - j : j > 8 ? j - 8 : 0, w = 14 - cut * 3; put(x + 10 - (w >> 1), y + 4 + j, w, 1, j ? now > 2 ? '#5a3020' : '#6a3418' : WAX[0]); if (now < 3 && j > 4) put(x + 11 - (w >> 1), y + 4 + j, w - 2, 1, j === 5 ? HONEY[2] : HONEY[1]); } });
        const sets = [0, 1, 2, 3].map(now => scene(maze, 'place-bee', null, {onto: hollow(now)})), nights = [picture(sets[0]), picture(sets[1]), dimmed(sets[2], '#2a1026', 0.8), dimmed(sets[3], '#4a2a30', 0.85)];
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game) {
                const now = mood(game), put = brush(c); c.drawImage(nights[now], 0, 0); if (now === 3) return;
                for (const {tiles, age, until} of game.place.lies || []) { // it runs from the first tile to the last, and dries up the same way
                    if (age < lair.warn) continue; const from = tiles.length * part(until - age, 0.6, 0) | 0, to = Math.ceil(tiles.length * part(age - lair.warn, 0, 0.5)), wet = t => { const k = tiles.indexOf(t); return k >= from && k < to; };
                    for (let k = from; k < to; k++) { const t = tiles[k], [x, y] = spot(maze, t), a = wet(t - 1) ? 0 : 1, b = wet(t + 1) ? 0 : 1, u = wet(t - maze.W) ? 0 : 1, v = wet(t + maze.W) ? 0 : 1; put(x + a, y + u, 10 - a - b, 10 - u - v, HONEY[0]); put(x + a * 2, y + u * 2, 10 - (a + b) * 2, 10 - (u + v) * 2 - 1, '#c9760f'); if (hash(t, 3) > 0.45) { put(x + 2, y + 3, 4, 1, HONEY[2]); put(x + 2, y + 4, 1, 1, HONEY[2]); } }
                }
            },
            over(c, game, time) {
                const now = mood(game), put = brush(c), gone = ended(game, time); if (now < 3) inner.over(c, game, time);
                if (now < 3) for (const {tiles, age} of game.place.lies || []) if (age < lair.warn) { for (const t of tiles) corners(put, ...spot(maze, t), 10, 10, WARN); const [x, y] = spot(maze, tiles[0]), k = 2 + Math.floor(part(age, 0, lair.warn) * 5); put(x + 5 - (k >> 1) - 1, y - 8, k + 2, k + 5, INK); put(x + 5 - (k >> 1), y - 7, k, k + 3, HONEY[1]); put(x + 5 - (k >> 1), y - 6, 1, k, HONEY[3]); } // a drop grows under a cell
                if (now === 2) for (let k = 0; k < 14; k++) { const a = (still.matches ? 0 : time * 0.7) + k * 2.4, x = Math.round(W / 2 + Math.cos(a) * W * (0.2 + k % 5 * 0.06)), y = Math.round(H / 2 + Math.sin(a * 1.3) * H * (0.2 + k % 4 * 0.07)); put(x - 1, y - 1, 3, 2, INK); put(x, y - 1, 1, 1, '#e59a28'); } // the others are leaving
                if (now === 3) [...'GONE'].forEach((one, n) => { if (!still.matches && gone < 0.2 + n * 0.22) return; const x = mx - 32 + n * 16, y = my + 12 + (n & 1) * 6; for (let j = 0; j < 14; j++) { const cut = j < 4 ? 4 - j : j > 9 ? j - 9 : 0, w = 16 - cut * 3; put(x + 8 - (w >> 1), y + j, w, 1, INK); if (j && j < 13) put(x + 9 - (w >> 1), y + j, w - 2, 1, j < 3 ? WAX[4] : WAX[3]); } word(put, one, x + 7, y + 5, WAX[0]); }); // for once without a mistake
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* Cell after cell is filled, from the middle, and opened again. */
            enter(c, old, now, p) {
                const put = brush(c), far = Math.hypot(W, H) / 2; c.drawImage(p < 0.5 ? old : now, 0, 0);
                for (let j = -1; j * 12 < H; j++) for (let i = -1; i * 14 < W + 14; i++) {
                    const x = i * 14 - (j & 1) * 7, y = j * 12, late = Math.hypot(x + 7 - W / 2, y + 6 - H / 2) / far * 0.22, k = p < 0.5 ? part(p, late, late + 0.18) : 1 - part(p, 0.54 + late, 0.76 + late), h = Math.round(14 * ease(k)); if (h < 2) continue;
                    put(x, y + 7 - (h >> 1), 14, h, WAX[1]); if (h > 5) { put(x + 1, y + 8 - (h >> 1), 12, h - 2, WAX[2]); put(x + 3, y + 9 - (h >> 1), 6, 1, WAX[4]); }
                }
            }
        };
    }

    /* ---------- The Architect: His Drafting Table ---------- */

    const BLUE = ['#122448', '#1a3362', '#24437a', '#5f8cc9', '#b8d8f4'], CARD = ['#5f6f94', '#a9bcd8', '#d4e2f0', '#f6fbff'], RED = '#ff6a5a';
    FLOORS['place-planner'] = {base: BLUE[1], line: BLUE[1], spot: BLUE[1]};
    MATERIALS['place-planner'] = { // models of white card, with a roof line of red thread
        rise: 5,
        front: (p, j) => j === 4 ? CARD[3] : j === 0 ? BLUE[0] : !p.left || !p.right ? CARD[0] : j === 2 && p.x % 6 > 1 && p.x % 6 < 4 ? BLUE[2] : CARD[1],
        top: p => !p.up || !p.left ? CARD[3] : p.down < 1 || p.right < 1 ? CARD[0] : p.up === 3 && p.left > 2 && p.right > 2 || p.left === 3 && p.up > 2 && p.down > 2 || p.down === 3 && p.left > 2 && p.right > 2 || p.right === 3 && p.up > 2 && p.down > 2 ? '#d9685a' : CARD[2]
    };
    HOMES['place-planner'] = {
        step: '#ffe08a', door: ['#ffe08a', '#d9a04a', '#8a5a22'],
        draw(p) { // his box of drawing things, lid up
            p(1, 3, 48, 32, INK); p(2, 4, 46, 14, '#8a4a3a'); p(4, 6, 42, 10, '#3f6a6a'); p(2, 4, 46, 1, '#d98a6a'); p(2, 18, 46, 17, '#b0683f'); p(2, 18, 46, 2, '#e6a870');
            for (const [x, ink] of [[6, '#ffb03a'], [11, '#7fc0dc'], [36, '#ff8a9a'], [41, '#8fd6a0']]) { p(x, 7, 4, 11, INK); p(x + 1, 9, 2, 9, ink); p(x + 1, 8, 2, 1, CARD[3]); }
            p(17, 13, 16, 22, INK); p(18, 14, 14, 21, '#d9a04a'); p(20, 16, 10, 19, '#ffd977'); p(22, 18, 6, 17, '#fff2bd');
        }
    };
    function tableView(stage, maze, colours) {
        const lair = PLACES.planner, W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), wide = W > H;
        const ruled = put => { for (let x = 0; x < W; x += 5) put(x, 0, 1, H, x % 50 ? '#1c3768' : BLUE[2]); for (let y = 0; y < H; y += 5) put(0, y, W, 1, y % 50 ? '#1c3768' : BLUE[2]); };
        const set = scene(maze, 'place-planner', null, {under: ruled}), built = picture(set);
        const flat = shape(`place-blueprint${W}`, W, H, c => { // the same streets, in white line
            const put = brush(c), solid = (x, y) => maze.rows[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] === '#'; put(0, 0, W, H, BLUE[1]); ruled(put);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solid(x, y)) { const edge = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1); put(x, y, 1, 1, edge ? BLUE[4] : (x + y) % 6 === 0 ? BLUE[3] : BLUE[2]); }
        });
        const inner = LOOKS.plan(stage, maze, colours, {flat, built, line: BLUE[3]}), {ghost, runner, hear} = around(inner), spots = rooms(maze, 3, 2);
        const notes = shape(`place-rednotes${W}`, W, H, c => { const put = brush(c); spots.forEach(([x, y], n) => { if (n % 2) return; if (n % 4) for (let k = 0; k < 12; k++) { put(x + 9 + k, y + 4 + k, 2, 1, RED); put(x + 20 - k, y + 4 + k, 2, 1, RED); } else for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; put(Math.round(x + 15 + Math.cos(a) * 11), Math.round(y + 10 + Math.sin(a) * 7), 2, 1, RED); } }); }); // everything here has been marked wrong
        const lamp = shape(`place-lamp${W}`, W, H, c => { const put = brush(c); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const far = Math.hypot((x - W * 0.34) / 1.25, y - H * 0.62) / (wide ? 62 : 58); if (far > 1 && (far > 1.18 || (x + y) % 2)) put(x, y, 1, 1, 'rgba(10, 15, 36, 0.5)'); } });
        const ruler = (put, y) => { // of clear plastic, so the drawing under it can be read
            for (let x = 0; x < maze.W; x++) if (maze.floor[y * maze.W + x]) { const u = x * TILE, v = y * TILE; put(u, v, 10, 10, '#3f7f9c'); put(u, v, 10, 1, '#a8e6ff'); put(u, v + 9, 10, 1, '#1c4660'); for (const k of [1, 3, 5, 7, 9]) put(u + k, v + 1, 1, k === 5 ? 4 : 2, '#c8f0ff'); }
        };
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game, time) {
                const now = mood(game), {place} = game, put = brush(c); if (now === 3) { c.drawImage(built, 0, 0); return; }
                inner.back(c, game, time); if (place.row >= 0) ruler(put, place.row);
                if (place.to >= 0) for (let x = 0; x < maze.W; x++) if (maze.floor[place.to * maze.W + x]) { const u = x * TILE, v = place.to * TILE; for (let j = 0; j < 10; j++) for (let i = j & 1; i < 10; i += 2) put(u + i, v + j, 1, 1, BLUE[0]); put(u + 2, v, 5, 1, WARN); put(u + 2, v + 9, 5, 1, WARN); } // its shadow lies there first
            },
            over(c, game, time) {
                const now = mood(game), put = brush(c), gone = ended(game, time); if (now < 3) { inner.over(c, game, time); if (now) c.drawImage(notes, 0, 0); if (now === 2) c.drawImage(lamp, 0, 0); return; }
                if (!still.matches && gone < 0.25) return; put(mx - 38, my + 12, 76, 19, RED); put(mx - 36, my + 14, 72, 15, BLUE[1]); put(mx - 35, my + 15, 70, 13, '#ffd9d0'); word((x, y, w, h, ink) => put(mx - 32 + x * 2, my + 17 + y * 2, 2, 2, ink), 'APPROVED', 0, 0, '#c23a34'); // stamped at last
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, ...more) { const now = mood(game); if (now === 3) return; inner.front(c, game, ...more); },
            /* A sheet is unrolled over the street. */
            enter(c, old, now, p) {
                const x = Math.round(ease(p) * (W + 20)) - 4, put = brush(c); c.drawImage(old, 0, 0); if (x > 0) c.drawImage(now, 0, 0, Math.min(W, x), H, 0, 0, Math.min(W, x), H);
                const r = 5 + Math.round((1 - p) * 9); put(x, 0, r + 2, H, INK); for (let k = 0; k < r; k++) put(x + 1 + k, 0, 1, H, k < 2 ? CARD[1] : k < r / 2 ? CARD[3] : k < r - 2 ? CARD[1] : CARD[0]); for (let y = 8; y < H; y += 34) put(x + 1 + (r >> 1), y, 1, 15, BLUE[3]);
            }
        };
    }

    /* ---------- What they throw ---------- */

    family('thistall', {
        pin: ['..........', '.wwww.....', 'wwwwww.www', 'wllwlldwll', 'wllblldlbb', 'llbbbb.bbb', '.bbbb.....', '..........'],
        streamer: ['.www....', 'wl.lb...', 'w...b...', '.wwwb...', '...lbww.', '...b..lb', '...bl.lb', '....bbb.'],
        sliverglass: ['.....ww.', '....wwl.', '...wwll.', 'ww.wlllb', '.wwwllbb', '.wwllbb.', '..wlbb..', '...bb...'],
        popcorn: ['..www...', '.wwwlww.', 'wwlwwwll', 'wwwwlwlb', '.lwwwwbb', '.wllwlb.', '..blbb..', '...bb...']
    });
    family('desk', {
        slip: ['wwwwwwww', 'wddddddw', 'wwwwwwww', 'wdddwwlw', 'wwwwwllw', 'wddwllbb', 'wwwwlbb.', 'bbbbbb..'],
        clip: ['.wwwwww.', 'wl....lb', 'w.wwww.b', 'w.l..b.b', 'w.l..b.b', 'l.l..b..', 'l....b..', '.lbbb...'],
        confetti: ['ww...ll.', 'ww...lb.', '...ww...', '.b.wl..w', 'bb....ww', '...bb...', '.ww.b.lb', '.wl...bb'],
        tab: ['.wwww...', 'wllllbbb', 'wwwwwwwb', 'wldddlwb', 'wllllllb', 'wlddlllb', 'wllllllb', 'bbbbbbbd']
    });
    family('bee', {
        nectar: ['....llll....', '..llwwllbb..', '.lwwllllbbb.', 'llwllllbbbbb', 'lwllllllbbbb', 'llllwlllbbbd', 'bllllllbbbbd', '.bblllbbbbd.', '..bbbbbbdd..', '....bbdd....'],
        pollen: ['...ww...l...', '..wwll.lll..', '.wwlllb.lbb.', '..llbb.ww...', '.l..b.wwll..', 'lwl..wwlllb.', 'llbb..llbbb.', '.bb.ww.bbb..', '...wllb...l.', '....bb...lb.']
    });
    family('planner', {
        pencil: ['..........', '..........', '.ddwwwwww.', 'dwwlllllww', 'dwwllllllb', '.ddbbbbbb.', '..........', '..........'],
        tsquare: ['wwwwwwww', 'wlllllll', 'bbbwlbbb', '...wl...', '...wl...', '...wl...', '...wl...', '...bb...'],
        setsquare: ['w.......', 'ww......', 'www.....', 'wwdw....', 'wwddww..', 'wwdddww.', 'wwwwwwww', 'bbbbbbbb'],
        pushpin: ['....www.', '...wlllb', '...llllb', '.wwlllb.', '..wllbb.', '..wwbb..', '.d.bb...', 'd.......']
    });
    Object.assign(LOOKS, {'place-thistall': backstage, 'place-desk': archiveView, 'place-bee': hiveView, 'place-planner': tableView});
});

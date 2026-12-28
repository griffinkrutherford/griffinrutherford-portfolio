/* Four more places of js/maze-places.js: the doll's house, inside the drum, the bottom of the tub, the dead-letter office. */
(window.MazePlaceViews = window.MazePlaceViews || []).push(function (kit, skin, tools) {
    'use strict';
    const {passing, iris, ease, part, word, scene, dimmed, coins, rooms, since, beaten, family, INK, TILE} = tools;
    const {core, street, sprite, picture, shape, still} = kit, {PLACES, mood} = window.MazePlaces, {hash, MATERIALS, FLOORS, HOMES} = street, {LOOKS} = skin.dream;
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); };
    const oval = (put, x, y, rx, ry, ink) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.6)) ** 2)); put(x - w, y + j, w * 2 + 1, 1, ink); } };
    const middle = maze => [maze.door % maze.W * TILE + 5, (maze.door / maze.W | 0) * TILE];
    /* What its world draws on top of the walls (drums, doors, tides) stays; whoever is drawn in a way of their own there is so here too. */
    const world = (stage, maze, colours) => { const inner = LOOKS[stage.air](stage, maze, colours); return {inner, ghost: (c, place, g, game, at, ...more) => mood(game) === 3 || !!inner.ghost?.(c, place, g, game, at, ...more), runner: (...all) => !!inner.runner?.(...all), hear: event => inner.hear?.(event)}; };
    /* The walls alone, with nothing where the floor is: what differs over two floors is floor. */
    function cutout(maze, name, extra) {
        const boards = ['#000000', '#ffffff'].map(ink => { FLOORS[name] = {base: ink, line: ink, spot: ink}; return scene(maze, name, null, extra); }), [one, two] = boards, data = new Uint8ClampedArray(one.data);
        for (let i = 0; i < data.length; i += 4) if (data[i] !== two.data[i]) data[i + 3] = 0;
        return {...one, data};
    }

    /* ---------- The One Who Stayed: The Doll's House ---------- */

    const PAPERS = [['#7a3f58', '#935068', '#e6a8b4'], ['#2f5f63', '#3d7675', '#a4dcc8'], ['#6b5a2c', '#84703a', '#ead48c'], ['#454a86', '#585ea0', '#b4b8f0']], WOOD = ['#3a2230', '#8a5a3c', '#b07a4c', '#d9a86a', '#ffe0a8'];
    let house = [0, 0];
    const roomAt = (x, y) => (x > house[0] ? 1 : 0) + (y > house[1] ? 2 : 0);
    FLOORS['place-stayed'] = {base: '#2c1f2e', line: '#251a28', spot: '#382839'};
    MATERIALS['place-stayed'] = { // thin plywood, sawn by hand, papered on the inside; another paper in every room
        rise: 6,
        front(p, j) { const [deep, body, light] = PAPERS[roomAt(p.x, p.y)]; return j === 5 ? WOOD[4] : j === 0 ? WOOD[1] : j === 1 ? WOOD[3] : p.x % 6 === 2 && j === 3 ? light : p.x % 6 < 3 ? body : deep; },
        top(p) { return !p.up || !p.left ? WOOD[4] : p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2 ? WOOD[3] : (p.x + Math.round(Math.sin(p.y / 9) * 2)) % 8 === 0 ? WOOD[1] : WOOD[2]; }
    };
    HOMES['place-stayed'] = {
        step: '#ffe0a8', door: ['#e6a8b4', '#935068', '#3a2230'],
        draw(p) { // the landing, with a window as large as a face
            p(0, 5, 50, 30, INK); p(1, 6, 48, 28, WOOD[3]); p(1, 6, 48, 1, WOOD[4]); for (let x = 5; x < 49; x += 8) p(x, 7, 1, 27, WOOD[2]);
            for (let j = 0; j < 9; j++) { p(3 + j * 2, 8 - j, 44 - j * 4, 1, j === 8 ? INK : j % 3 ? '#935068' : '#7a3f58'); p(2 + j * 2, 8 - j, 2, 1, INK); p(46 - j * 2, 8 - j, 2, 1, INK); }
            oval(p, 25, 13, 11, 9, INK); oval(p, 25, 13, 10, 8, WOOD[4]); oval(p, 25, 13, 8, 7, '#1b1838'); p(20, 9, 2, 1, '#9aa4e6'); p(30, 16, 1, 1, '#9aa4e6');
            p(17, 23, 16, 12, INK); p(18, 24, 14, 11, '#ffd977'); p(20, 26, 10, 9, '#fff2bd'); for (const x of [6, 38]) { p(x, 24, 7, 8, INK); p(x + 1, 25, 5, 6, '#ffd977'); p(x + 3, 25, 1, 6, WOOD[1]); }
        }
    };
    /* Furniture for a wall w wide; x, y is its upper left corner. */
    const FURNITURE = [
        (put, x, y, w) => { put(x, y - 4, w, 12, INK); put(x + 1, y - 3, w - 2, 10, '#7f8cd8'); put(x + 1, y - 3, w - 2, 1, '#c3ccf6'); put(x + 1, y - 2, 6, 8, '#fffaf0'); put(x + 2, y, 4, 4, '#ffd9b8'); put(x + 7, y - 2, 2, 9, '#c3ccf6'); for (let k = 12; k < w - 3; k += 5) put(x + k, y, 2, 2, '#fff2bd'); }, // somebody is in bed
        (put, x, y, w) => { put(x, y - 3, w, 10, INK); put(x + 1, y - 2, w - 2, 8, '#f4fbff'); put(x + 3, y, w - 6, 4, '#5cc8ff'); put(x + 3, y, w - 6, 1, '#a8e6ff'); put(x + w - 5, y - 6, 2, 5, '#c9d3e8'); put(x + w - 8, y - 6, 4, 2, '#c9d3e8'); put(x + 6, y + 1, 3, 2, '#ffd23f'); },
        (put, x, y, w) => { put(x, y - 5, w, 13, INK); put(x + 1, y - 4, w - 2, 5, '#a2512f'); put(x + 1, y - 4, w - 2, 1, '#d98a54'); put(x + 1, y + 1, w - 2, 4, '#fffaf0'); for (let k = 3; k < w - 2; k += 3) put(x + k, y + 1, 1, 2, INK); put(x + 1, y + 5, w - 2, 2, '#7a3420'); put(x + (w >> 1) - 3, y - 7, 6, 5, '#fff2d6'); },
        (put, x, y, w) => { put(x + 2, y - 2, w - 4, 8, INK); put(x + 3, y - 1, w - 6, 5, '#b9423e'); put(x + 3, y - 1, w - 6, 1, '#ff9a8a'); for (let k = 5; k < w - 5; k += 6) { put(x + k, y, 4, 3, '#fffaf0'); put(x + k + 1, y + 1, 2, 1, '#ffd23f'); } },
        (put, x, y, w) => { put(x, y - 8, w, 16, INK); put(x + 1, y - 7, w - 2, 14, '#7a4a2c'); put(x + 1, y - 7, w - 2, 1, '#b07a4c'); for (const j of [-5, 1]) { put(x + 2, y + j, w - 4, 5, '#2b1c26'); for (let k = 0; k < w - 7; k += 3) put(x + 3 + k, y + j + 1 + (k * 7 + j) % 2, 2, 4, ['#e6a8b4', '#a4dcc8', '#ead48c', '#b4b8f0'][(k + j + 9) % 4]); } } // books, each as large as a stamp
    ];
    const doorleaf = () => shape('place-dollsdoor', 10, 14, c => { const put = brush(c); put(0, 0, 10, 14, INK); put(1, 1, 8, 12, WOOD[2]); put(1, 1, 8, 1, WOOD[4]); put(2, 3, 6, 4, WOOD[1]); put(2, 8, 6, 4, WOOD[1]); put(7, 7, 1, 1, '#ffd23f'); });
    /* The front of the house, half of it: it hangs on hinges at the outer edge. */
    const front = (w, h) => shape(`place-front${w}x${h}`, w, h, c => {
        const put = brush(c); put(0, 0, w, h, '#e9d6b8'); for (let y = 0; y < h; y += 5) put(0, y, w, 1, '#c9ab88'); put(0, 0, w, 10, '#7a3f58'); for (let x = 0; x < w; x += 6) put(x, 5, 3, 5, '#935068'); put(0, 10, w, 2, INK);
        for (let y = 26; y < h - 30; y += 48) for (let x = 12; x < w - 22; x += 40) { put(x, y, 24, 28, INK); put(x + 1, y + 1, 22, 26, '#fffaf0'); put(x + 3, y + 3, 18, 22, '#ffd977'); put(x + 3, y + 3, 5, 22, '#d98a94'); put(x + 16, y + 3, 5, 22, '#d98a94'); put(x + 11, y + 3, 2, 22, '#fffaf0'); put(x + 3, y + 13, 18, 2, '#fffaf0'); }
        put(w - 2, 0, 2, h, INK); put(0, 0, 1, h, '#fffaf0');
    });
    const mirrored = one => shape(`${one.width}x${one.height}place-front-right`, one.width, one.height, c => { c.translate(one.width, 0); c.scale(-1, 1); c.drawImage(one, 0, 0); });
    function dolls(stage, maze, colours) {
        const {inner, ghost, runner} = world(stage, maze, colours), wide = maze.W === 27, W = maze.W * TILE, H = maze.H * TILE, sets = PLACES.stayed.groups(maze), half = W + 1 >> 1, left = front(half, H), right = mirrored(left), ended = since();
        house = wide ? [135, 75] : [85, 105];
        const areas = (wide ? [[2, 2, 8, 5], [17, 2, 8, 5], [2, 8, 8, 6], [17, 8, 8, 6]] : [[2, 2, 6, 5], [9, 2, 6, 5], [2, 14, 6, 5], [9, 14, 6, 5]]).map(all => all.map(v => v * TILE));
        const board = scene(maze, 'place-stayed', null, {
            under(put) { areas.forEach(([x, y, w, h], n) => { const [deep, body] = PAPERS[n]; for (let j = y; j < y + h; j += 5) for (let i = x; i < x + w; i += 5) put(i, j, 5, 5, [(i + j) / 5 % 2 ? '#3d2434' : '#33202e', (i + j) / 5 % 2 ? '#1d3238' : '#172a30', i / 5 % 2 ? '#3a2c1e' : '#33271c', (i / 5 + j / 5 * 2) % 5 ? '#23264a' : '#2b2f5a'][n]); put(x, y, 1, 1, deep); put(x + w, y, 1, 1, body); }); },
            onto(put) { areas.forEach(([x, y, w], n) => FURNITURE[n](put, x + 22, y + 23, w - 44)); const [x] = middle(maze); for (const y of wide ? [26, 106] : []) FURNITURE[4](put, x - 15, y, 30); }
        }), lit = picture(board), night = dimmed(board, '#0d0a1c', 0.45), leaf = doorleaf();
        return {
            ownWalls: true, town: true, ghost, runner,
            back(c, game, time) {
                const {place} = game, now = mood(game), dark = now === 3 ? 0 : now; c.drawImage(lit, 0, 0);
                const gone = still.matches ? 0 : Math.floor(time / 8);
                areas.forEach(([x, y, w, h], n) => {
                    const out = (n - gone % 4 + 4) % 4 < dark, up = place.moving?.includes(n) ? Math.round(ease(Math.min(1, (PLACES.stayed.warn - place.left) * 2.5)) * 4) : 0;
                    if (up) { c.fillStyle = '#0d0a1c'; c.fillRect(x, y + h - 6, w, 6); } // it hangs in the air
                    if (out || up) c.drawImage(out ? night : lit, x, y, w, h, x, y - up, w, h);
                    if (up) for (const [a, b] of [[0, 0], [w - 5, 0], [0, h - 1], [w - 5, h - 1]]) { c.fillStyle = '#ffe98a'; c.fillRect(x + a, y + b - up, 5, 1); }
                });
            },
            over(c, game, time) {
                const {place} = game; inner.over(c, game, time);
                sets.forEach((set, n) => { const up = place.moving?.includes(n) && place.left < PLACES.stayed.warn - 0.3 ? 3 : 0; for (const [x, y] of set[place.turned >> n & 1]) c.drawImage(leaf, x * TILE, y * TILE - 4 - up); if (up) for (const [x, y] of set[1 - (place.turned >> n & 1)]) { c.fillStyle = '#ffe98a'; for (const [a, b, w, h] of [[0, 0, 3, 1], [0, 0, 1, 3], [7, 0, 3, 1], [9, 0, 1, 3], [0, 9, 3, 1], [0, 7, 1, 3], [7, 9, 3, 1], [9, 7, 1, 3]]) c.fillRect(x * TILE + a, y * TILE + b, w, h); } });
                if (mood(game) === 2) { // somebody large looks in
                    const [x, y] = middle(maze), at = game.position(game.pac), dx = Math.sign(at.x * TILE - x) * (Math.abs(at.x * TILE - x) > 20 ? 3 : 0), dy = Math.sign(at.y * TILE - y) * (Math.abs(at.y * TILE - y) > 30 ? 2 : 0), put = brush(c);
                    oval(put, x, y - 12, 8, 7, '#b8725e'); for (let i = -8; i <= 8; i++) { // skin up to the frame; the lid hangs over one corner more than over the other
                        const u = (i + 1) / 9, high = Math.round(4.6 * (1 - u * u)) - (i < -4 ? 1 : 0), low = Math.round(3.6 * (1 - u * u)); if (high + low < 1) { put(x + i, y - 12, 1, 1, '#7a3f3c'); continue; }
                        put(x + i, y - 12 - high, 1, high + low, Math.abs(i) > 6 ? '#e0b8b0' : '#fff6e6'); put(x + i, y - 12 - high, 1, 1, '#c9a8b8'); put(x + i, y - 13 - high, 1, 1, INK); put(x + i, y - 14 - high, 1, 1, '#e8a68c'); put(x + i, y - 12 + low, 1, 1, '#e8a68c'); if (i % 3 === 0) put(x + i + Math.sign(i), y - 15 - high, 1, 2, INK);
                    }
                    c.drawImage(iris(4, 0, ['#1f4f6b', '#3f8fb0', '#8fd0d8']), 0, 1, 9, 7, x + dx - 4, y - 15 + dy, 9, 7);
                }
            },
            dots(c, game, time) { const full = new Set(game.place.turned === undefined ? [] : sets.flatMap((set, n) => set[game.place.turned >> n & 1].map(([x, y]) => maze.id(x, y)))); coins(c, game, time, t => full.has(t)); },
            front(c, game, pac, time, place, draw) {
                if (mood(game) < 3) { inner.front(c, game, pac, time, place, draw); return; }
                const w = Math.round(ease(Math.min(1, ended(game, time) / 1.6)) * half * 0.62); c.drawImage(left, half - w, 0, w, H, 0, 0, w, H); c.drawImage(right, 0, 0, w, H, W - w, 0, w, H); // closed gently, all but a gap
            },
            /* The house stands on the table. Its front opens, and one is inside. */
            enter(c, old, now, p) {
                const shut = p < 0.35 ? ease(p / 0.35) : 1 - ease(part(p, 0.5, 1)), w = Math.round(shut * half); c.drawImage(p < 0.42 ? old : now, 0, 0);
                if (w) { c.drawImage(left, 0, 0, w, H, 0, 0, w, H); c.drawImage(right, half - w, 0, w, H, W - w, 0, w, H); if (w < half) for (const x of [w - 3, W - w]) { c.fillStyle = WOOD[0]; c.fillRect(x - 1, 0, 5, H); c.fillStyle = WOOD[3]; c.fillRect(x, 0, 3, H); } }
            }
        };
    }

    /* ---------- Spin Cycle: Inside the Drum ---------- */

    const STEEL = ['#1b2b36', '#40586a', '#5d7a8c', '#86a5b4', '#d6ecf0'];
    let axis = [0, 0];
    FLOORS['place-bigload'] = {base: '#1b3235', line: '#172c30', spot: '#234046'};
    MATERIALS['place-bigload'] = { // the drum's own steel: holes in rows, and ribs that all point to the middle
        rise: 5,
        front: (p, j) => j === 4 ? STEEL[3] : j === 0 ? STEEL[0] : p.x % 5 === 2 && j === 2 ? STEEL[0] : STEEL[1],
        top(p) {
            const dx = p.x - axis[0], dy = (p.y - axis[1]) * 1.25, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / (Math.PI * 2) * 24;
            return !p.up || !p.left ? STEEL[4] : p.down < 1 || p.right < 1 ? STEEL[1] : Math.abs(a - Math.round(a)) * r < 5 ? STEEL[3] : p.x % 5 === 2 && p.y % 5 === 2 ? STEEL[0] : p.x % 5 === 3 && p.y % 5 === 3 ? STEEL[3] : STEEL[2];
        }
    };
    HOMES['place-bigload'] = {
        step: '#d6ecf0', door: ['#d6ecf0', '#86a5b4', '#40586a'],
        draw(p) { // the round window in its door, from the wrong side: out there somebody has put down their basket
            oval(p, 25, 17, 24, 17, INK); oval(p, 25, 17, 23, 16, STEEL[3]); oval(p, 25, 16, 22, 15, STEEL[4]); oval(p, 25, 17, 20, 14, INK); oval(p, 25, 17, 19, 13, '#ffe6b0');
            for (let y = 6; y < 22; y += 5) p(8, y, 35, 1, '#f0c98a'); p(6, 22, 39, 1, '#c98a54'); p(9, 23, 33, 5, '#e0a86a');
            p(9, 13, 9, 9, INK); p(10, 14, 7, 7, '#5fb0a8'); for (let k = 0; k < 7; k += 2) p(10 + k, 15, 1, 6, '#8fd6c8'); p(11, 11, 5, 3, '#ff8fb0'); p(33, 8, 8, 14, INK); p(34, 9, 6, 13, '#fffaf0'); oval(p, 37, 15, 2, 2, '#5d7a8c');
            p(17, 22, 16, 13, INK); p(18, 23, 14, 12, STEEL[1]); p(20, 25, 10, 10, '#ffe6b0');
        }
    };
    /* What is in this load, wet and heavy. */
    const WASH = [
        [['..kkk....kkk..', '.kAAAkkkkAAAk.', 'kAAAAAAAAAAAAk', 'kaAAAAAAAAAAak', '.kkkAAAAAAkkk.', '..kAAAAAAAAk..', '..kABBAABBAk..', '..kAAAAAAAAk..', '..kABBAABBAk..', '..kaAAAAAAak..', '...kkkkkkkk...'], ['#ff8a5a', '#c2553a', '#ffd9a0']],
        [['kkkkkkkkkkkk', 'kBBBBBBBBBBk', 'kAAAAAAAAAAk', 'kAAAAkkAAAAk', 'kAAAk..kAAAk', 'kAAAk..kAAAk', 'kaAAk..kAAak', 'kaAAk..kAAak', 'kkkkk..kkkkk'], ['#6f8cff', '#3f55b8', '#ffe08a']],
        [['.kkkkkk.....', 'kBBBBBBk....', 'kAAAAAAk....', 'kBBBBBBk....', 'kAAAAAAkkk..', 'kAAAAAAAAAk.', 'kaAAAAAAABBk', '.kaaaAAAABBk', '..kkkkkkkkk.'], ['#ff8fc0', '#b8447c', '#fffaf0']]
    ].map(([rows, [A, a, B]]) => () => sprite(rows, {k: INK, A, a, B}));
    function drum(stage, maze, colours) {
        const [cx, cy] = middle(maze); axis = [cx, cy - 8];
        const {inner, ghost, runner, hear} = world(stage, maze, colours), W = maze.W * TILE, H = maze.H * TILE, wash = WASH.map(make => make()), suds = Array.from({length: maze.N}, (_, t) => t).filter(t => maze.floor[t] && hash(t, 3) > 0.45);
        const board = scene(maze, 'place-bigload', null), lit = picture(board), dry = dimmed(board, '#fff0d0', 0.8), heaps = rooms(maze, 2, 2).filter((_, n) => n % 3 !== 1), ended = since();
        const puff = [0, 1].map(n => shape(`place-puff${n}`, 12, 9, c => { const put = brush(c); for (const [x, y, r] of n ? [[4, 5, 3], [8, 4, 2]] : [[3, 4, 2], [8, 5, 3]]) { oval(put, x, y, r, r, '#4a6f7a'); oval(put, x, y - 1, r - 1, r - 1, '#7fa6ac'); put(x - 1, y - 2, 1, 1, '#b9d6d6'); } }));
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game, time) {
                const now = mood(game), gone = ended(game, time); c.drawImage(now === 3 ? dry : lit, 0, 0);
                if (now === 1 || now === 2) for (const t of suds) { const n = (t + (still.matches ? 0 : Math.floor(time * 1.5))) & 1; c.drawImage(puff[n], t % maze.W * TILE - 1, (t / maze.W | 0) * TILE + (t % 3)); } // over the floor, never over anybody
                const hop = game.wash.warned && !still.matches && now < 3;
                heaps.forEach(([x, y], n) => { if (gone) return; const one = wash[n % 3]; c.drawImage(one, x + 10 - (one.width >> 1), y + 8 - (one.height >> 1) - (hop && (Math.floor(time * 4) + n) % 2 ? 1 : 0)); });
                if (now === 3) { const [x, y] = middle(maze); c.drawImage(wash[2], x + 14, y + 8); } // one sock
            },
            over(c, game, time) { inner.over(c, game, time); },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, pac, time, place, draw) { inner.front(c, game, pac, time, place, draw); },
            /* The round door swings open on its hinge, and one is in it. */
            enter(c, old, now, p) {
                c.drawImage(old, 0, 0); const wide = ease(p) * (W * 0.72), high = Math.min(H * 0.72, 40 + ease(p * 1.6 > 1 ? 1 : p * 1.6) * H * 0.72), mx = W >> 1, my = H >> 1;
                for (let y = 0; y < H; y++) {
                    const q = 1 - ((y - my) / high) ** 2; if (q <= 0) continue; const w = Math.round(wide * Math.sqrt(q)), v = Math.max(0, w - Math.round(9 * Math.min(1, wide / 40)));
                    c.fillStyle = INK; c.fillRect(mx - w - 1, y, w * 2 + 2, 1); c.fillStyle = STEEL[3]; c.fillRect(mx - w, y, w * 2, 1); c.fillStyle = STEEL[4]; c.fillRect(mx - w, y, 2, 1);
                    const x = Math.max(0, mx - v), l = Math.min(W, mx + v) - x; if (l > 0) c.drawImage(now, x, y, l, 1, x, y, l, 1);
                }
            }
        };
    }

    /* ---------- The Duck: The Bottom of the Tub ---------- */

    const ENAMEL = ['#4f4f7c', '#7f82ad', '#a4a8cc', '#c6cae4', '#f4f6ff'];
    MATERIALS['place-duck'] = { // enamel, with a chip in it here and there
        rise: 7,
        front: (p, j) => j === 6 ? ENAMEL[4] : j === 0 ? '#4a4a7a' : j < 3 ? ENAMEL[0] : ENAMEL[1],
        top: p => !p.up || !p.left ? ENAMEL[4] : p.up < 3 || p.left < 3 ? ENAMEL[3] : p.down < 2 || p.right < 2 ? ENAMEL[1] : hash(p.x >> 1, p.y >> 1) > 0.992 ? '#4a4a7a' : ENAMEL[2]
    };
    HOMES['place-duck'] = {
        step: '#ffd98a', door: ['#ffe6a0', '#e0a03c', '#8a5626'],
        draw(p) { // it lives in the sponge
            p(2, 1, 46, 34, INK); p(0, 5, 50, 27, INK); p(3, 2, 44, 32, '#ffc84a'); p(1, 6, 48, 25, '#ffc84a'); p(3, 2, 44, 2, '#ffe9a0'); p(1, 6, 2, 22, '#ffe9a0'); p(3, 31, 44, 3, '#e0962c'); p(46, 8, 3, 23, '#e0962c');
            for (const [x, y, r] of [[8, 9, 2], [15, 6, 1], [21, 11, 2], [31, 7, 2], [39, 10, 3], [7, 18, 1], [12, 24, 2], [41, 20, 2], [37, 27, 1], [5, 29, 1], [27, 14, 1], [44, 28, 1]]) { oval(p, x, y, r, r, '#a8641c'); if (r > 1) p(x - 1, y + r, r + 1, 1, '#ffe9a0'); }
            p(17, 18, 16, 17, INK); p(18, 19, 14, 16, '#a8641c'); p(20, 21, 10, 14, '#fff2bd');
        }
    };
    const chevron = [[0, -1], [-1, 0], [0, 1], [1, 0]];
    function tub(stage, maze, colours) {
        const {inner, ghost, runner} = world(stage, maze, colours), W = maze.W * TILE, H = maze.H * TILE, place = PLACES.duck, ring = place.ring(maze), flow = place.stream(maze), ended = since();
        const [x0, y0, x1, y1] = ring.map(v => v * TILE), mx = (x0 + x1 >> 1) + 5, my = (y0 + y1 >> 1) + 3, rx = (x1 - x0 >> 1) - 9, drain = put => { oval(put, mx, my, rx, 9, INK); oval(put, mx, my, rx - 1, 8, '#c9a24a'); oval(put, mx, my - 1, rx - 2, 7, '#ffe08a'); oval(put, mx, my, rx - 3, 6, '#2a2140'); for (let k = -2; k < 3; k++) { put(mx + k * (rx / 3.4 | 0) - 1, my - 6, 3, 13, '#c9a24a'); put(mx + k * (rx / 3.4 | 0) - 1, my - 6, 1, 13, '#ffe08a'); } };
        const walls = picture(cutout(maze, 'place-duck', {onto: drain})); FLOORS['place-duck'] = {base: '#b7b9d8', line: '#a7a9cc', spot: '#d3d6ea'};
        const empty = picture(scene(maze, 'place-duck', null, {onto: drain})), toy = sprite(['....kkkk....', '...kYYYYk...', '..kYYkYYk...', '..kYYYYOOk..', '..kYYYYkk.k.', '.kkYYYk..kYk', 'kYYYYYYkkYYk', 'kYYyyYYYYYYk', 'kYYYyyyYYYk.', '.kyyyyyyyk..', '..kkkkkkk...'], {k: '#3a1a10', Y: '#ffd23f', y: '#e09a1e', O: '#ff8a3c'});
        const tiles = Array.from({length: maze.N}, (_, t) => t).filter(t => flow[t] >= 0), open = Array.from({length: maze.N}, (_, t) => t).filter(t => maze.floor[t]);
        return {
            ownWalls: true, town: true, ghost, runner,
            back(c, game, time) {
                const now = mood(game), gone = ended(game, time), put = brush(c);
                if (now === 3) { c.drawImage(empty, 0, 0); return; }
                inner.back(c, game, time); c.drawImage(walls, 0, 0);
                const {on, left} = game.place; if (on === undefined || !on && left > place.arrows) return;
                const step = still.matches ? 0 : Math.floor(time * (on ? 8 : 0)) % 10; // arrows of dots first; when they move, the water does
                for (let n = 0; n < tiles.length; n += 2) {
                    const t = tiles[n];
                    const [dx, dy] = chevron[flow[t]], x = t % maze.W * TILE + 5 + dx * (step - 5), y = (t / maze.W | 0) * TILE + 5 + dy * (step - 5);
                    for (const k of on ? [-2, -1, 0, 1, 2] : [-2, 0, 2]) put(x - dx * Math.abs(k) + dy * k, y - dy * Math.abs(k) + dx * k, on ? 2 : 1, on ? 2 : 1, '#8fd6e6');
                }
                if (on) for (let k = 0; k < 26; k++) { const a = k * 0.6 + (still.matches ? 0 : time * 5), r = 1 - k / 28; put(Math.round(mx + Math.cos(a) * (rx - 4) * r), Math.round(my + Math.sin(a) * 6 * r), 2, 1, k % 3 ? '#8fd6e6' : '#ffffff'); }
            },
            over(c, game, time) {
                const now = mood(game), gone = ended(game, time);
                if (now === 3) { c.drawImage(toy, mx - 6, my - 8 - (still.matches || gone > 1 ? 0 : Math.round(Math.abs(Math.sin(gone * 6)) * 4 * (1 - gone)))); return; } // it is only a duck
                inner.over(c, game, time);
                if (now) for (let k = 0; k < 6; k++) { // somebody has turned on the tap: rings where the drops fall
                    const at = (still.matches ? 0.5 : time * 0.8 + k / 6) % 1, t = open[(k * 37 + (still.matches ? 0 : Math.floor(time * 0.8 + k / 6) * 53)) % open.length], x = t % maze.W * TILE + 5, y = (t / maze.W | 0) * TILE + 5, r = 1 + Math.round(at * 4);
                    c.fillStyle = at < 0.6 ? '#8fb4d6' : '#6d8fbf'; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r - 1, r - 1], [1 - r, r - 1], [r - 1, 1 - r], [1 - r, 1 - r]]) c.fillRect(x + a, y + b, 1, 1);
                }
                if (now === 2) { const a = still.matches ? 0.5 : Math.sin(time * 0.9) * 0.6; for (let k = 0; k < 34; k++) { const r = k * 4, x = Math.round(mx + Math.sin(a * (r / 136)) * r), y = my - r; if (y < 4) break; c.fillStyle = INK; c.fillRect(x - 1, y - 1, 4, 4); c.fillStyle = k % 2 ? '#c9d6de' : '#ffffff'; c.fillRect(x, y, 2, 2); } } // the chain of the plug
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, pac, time, at, draw) { if (mood(game) < 3) inner.front(c, game, pac, time, at, draw); },
            /* Down through the water, with a few bubbles on their way up. */
            enter(c, old, now, p) {
                const y = Math.round((1 - ease(p)) * H); passing(c, old, now, y, y, W, H);
                const put = brush(c); for (let x = 0; x < W; x += 2) { const v = y + Math.round(Math.sin(x / 9 + p * 12) * 2); put(x, v - 2, 2, 2, '#ffffff'); put(x, v, 2, 2, '#5f3f74'); }
                for (let k = 0; k < 9; k++) { const r = 4 + k % 3 * 4, x = Math.round(hash(k, 4) * W), v = Math.round(H * (1.5 - p * (1.4 + hash(k, 9) * 0.8)) + k * 9); for (let q = 0; q < 28; q++) put(Math.round(x + Math.cos(q * 0.2244) * r), Math.round(v + Math.sin(q * 0.2244) * r), 1, 1, '#ffffff'); put(x - (r >> 1), v - (r >> 1), 2, 2, '#ffffff'); }
            }
        };
    }

    /* ---------- The Postmaster: Dead Letters ---------- */

    const SHELF = ['#1d2236', '#36405c', '#4a5678', '#68779c', '#a9b8d8'], MAIL = ['#fff2d6', '#e6cfa0', '#c9b0d8', '#a8d0d8', '#ffc0a8'];
    FLOORS['place-postmaster'] = {base: '#28342c', line: '#1d2620', spot: '#35453a'};
    MATERIALS['place-postmaster'] = { // tall shelves; in every hole something that never arrived
        rise: 7,
        front(p, j) { const k = p.x % 5; if (!p.left || !p.right || k === 0 || j === 0 || j === 6) return j === 6 ? SHELF[4] : SHELF[1]; return hash(p.x / 5 | 0, p.y) > 0.3 && k < 4 && j > 1 && j < 5 ? MAIL[(p.x / 5 | 0) * 7 % 5] : SHELF[0]; },
        top: p => !p.up || !p.left ? SHELF[4] : p.down < 1 || p.right < 1 ? SHELF[1] : p.x % 30 === 0 || p.y % 10 === 9 ? SHELF[1] : p.y % 10 === 0 ? SHELF[3] : SHELF[2]
    };
    HOMES['place-postmaster'] = {
        step: '#e6cfa0', door: ['#ffb09c', '#c2453a', '#7f2830'],
        draw(p) { // one very large letter box
            p(2, 4, 46, 31, INK); p(4, 1, 42, 6, INK); p(8, -1, 34, 4, INK); p(3, 6, 44, 28, '#c2453a'); p(5, 3, 40, 4, '#c2453a'); p(9, 1, 32, 3, '#e8705a'); p(3, 6, 2, 26, '#e8705a'); p(44, 7, 3, 27, '#8a2a30'); p(3, 31, 44, 3, '#8a2a30');
            p(8, 7, 34, 9, INK); p(9, 8, 32, 2, '#ffe08a'); p(9, 10, 32, 5, '#1b0d14'); p(9, 14, 32, 1, '#c9963c'); p(13, 11, 9, 4, '#fff2d6'); p(24, 12, 11, 3, '#e6cfa0'); p(26, 10, 6, 3, '#fff2d6');
            for (const x of [6, 36]) { p(x, 20, 8, 9, INK); p(x + 1, 21, 6, 7, '#fff2d6'); for (let k = 0; k < 3; k++) p(x + 2, 22 + k * 2, 4, 1, '#8a7a9a'); }
            p(17, 19, 16, 16, INK); p(18, 20, 14, 15, '#7f2830'); p(20, 22, 10, 13, '#ffe0a0');
        }
    };
    const PIPE = [['#6b3a24', '#d98a3c', '#ffd08a'], ['#1f5a5a', '#3fae9c', '#b0f0dc'], ['#4a2f7a', '#8f6ad8', '#d8c4ff']], ENVELOPE = ['kkkkkkkkkkkk', 'kAaAAAAAAaAk', 'kAAaAAAAaAAk', 'kAAAaAAaAAAk', 'kAAAAaaAAAAk', 'kAAAAAAAAAAk', 'kaaaaaaaaaak', 'kkkkkkkkkkkk'];
    function deadLetters(stage, maze, colours) {
        const {inner, ghost, runner} = world(stage, maze, colours), W = maze.W * TILE, H = maze.H * TILE, solid = tools.solidIn(maze), tubes = PLACES.postmaster.tubes(maze), {flap} = PLACES.postmaster, ended = since();
        const one = MAIL.map(A => sprite(ENVELOPE, {k: INK, A, a: '#8a7a6a'})), pile = angry => scene(maze, 'place-postmaster', null, {
            under(put) { if (angry) for (let t = 0; t < maze.N; t++) if (maze.floor[t] && hash(t, 7) < angry * 0.16) { const x = t % maze.W * TILE, y = (t / maze.W | 0) * TILE; for (let k = 0; k < 3; k++) { const a = x + (hash(t, k) * 5 | 0), b = y + (hash(k, t) * 6 | 0); put(a, b, 6, 4, '#4a5648'); put(a + 1, b + 1, 4, 1, '#5f6c58'); } } },
            onto(put) {
                for (let n = 0; n < 3; n++) { const [dark, body, light] = PIPE[n], d = n * 3; for (const [x, y, w, h] of [[d, d, W - d * 2, 3], [d, H - d - 3, W - d * 2, 3]]) { put(x, y, w, h, dark); put(x, y, w, 1, light); put(x, y + 1, w, 1, body); } for (const x of [d, W - d - 3]) { put(x, d, 3, H - d * 2, dark); put(x, d, 1, H - d * 2, light); put(x + 1, d, 1, H - d * 2, body); } }
                for (let y = 2; y < maze.H - 2; y++) for (let x = 2; x < maze.W - 3; x++) if (solid(x, y) && solid(x + 1, y) && solid(x, y - 1) && hash(x, y) > 0.55) { const high = 2 + (hash(y, x) * 4 | 0); for (let k = 0; k < high; k++) { put(x * TILE + 3 + k % 2, y * TILE - 1 - k * 2, 13, 4, INK); put(x * TILE + 4 + k % 2, y * TILE - k * 2, 11, 2, MAIL[(x + y + k) % 5]); } x++; }
            }
        }), boards = [0, 1, 2].map(n => picture(pile(n))), quiet = dimmed(pile(2), '#0c0e1a', 0.6);
        /* A flap in the pipe beside the lane; lifted by `up`, it shows the hole behind it. */
        const flaps = tubes.map((ends, n) => ends.map(([x, y]) => { const [dx, dy] = x === 1 ? [-1, 0] : x === maze.W - 2 ? [1, 0] : y === 1 ? [0, -1] : [0, 1]; return {x: (x + dx) * TILE, y: (y + dy) * TILE, n}; }));
        const hatch = (put, {x, y, n}, up) => { const [dark, body, light] = PIPE[n]; put(x - 1, y - 1, 12, 12, INK); put(x, y, 10, 10, dark); put(x + 1, y + 1, 8, 8, '#0c0e1a'); if (up < 8) { put(x + 1, y + 1, 8, 8 - up, body); put(x + 1, y + 1, 8, 1, light); if (up < 5) put(x + 4, y + 2, 2, 6 - up, light); } };
        return {
            ownWalls: true, town: true, ghost, runner,
            back(c, game) { const now = mood(game); c.drawImage(now === 3 ? quiet : boards[now], 0, 0); },
            over(c, game, time) {
                const {place} = game, now = mood(game), gone = ended(game, time), put = brush(c); if (now < 3) inner.over(c, game, time);
                flaps.forEach((ends, n) => {
                    const mine = place.tube === n && now < 3, up = !mine ? now === 2 && !still.matches && Math.floor(time * 3 + n) % 3 === 0 ? 1 : 0 : place.open ? 8 : Math.round(Math.min(1, (flap - place.left) / flap) * 7);
                    ends.forEach((end, k) => {
                        hatch(put, end, up); if (!mine) return;
                        const [x, y] = tubes[n][k].map(v => v * TILE), [, , light] = PIPE[n]; // the tile in front of it is marked as long as somebody can be taken along
                        for (const [a, b, w, h] of [[0, 0, 3, 1], [0, 0, 1, 3], [7, 0, 3, 1], [9, 0, 1, 3], [0, 9, 3, 1], [0, 7, 1, 3], [7, 9, 3, 1], [9, 7, 1, 3]]) put(x + a, y + b, w, h, light);
                        if (place.open && !still.matches) for (let q = 0; q < 3; q++) { const f = (time * 2 + q / 3) % 1; put(Math.round(x + 4 + (end.x - x) * f), Math.round(y + 4 + (end.y - y) * f), 2, 2, light); }
                    });
                });
                if (now === 3) { const [x, y] = middle(maze), f = Math.min(1, gone / 1.4); c.drawImage(one[0], x + 14 + (f < 1 ? Math.round(Math.sin(f * 9) * 4) : 0), Math.round(y - 20 + ease(f) * 30)); } // one letter arrives
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, pac, time, place, draw) { if (mood(game) < 3) inner.front(c, game, pac, time, place, draw); },
            /* Through the slot: brass above, brass below, and the street stays outside. */
            enter(c, old, now, p) {
                c.drawImage(old, 0, 0); const h = Math.round(ease(p) * (H / 2 + 12)), my = H >> 1, put = brush(c), top = Math.max(0, my - h), low = Math.min(H, my + h);
                if (low > top) c.drawImage(now, 0, top, W, low - top, 0, top, W, low - top);
                for (const [y, side] of [[my - h - 9, 0], [my + h, 1]]) { put(0, y - 1, W, 11, INK); put(0, y, W, 9, '#c9963c'); put(0, y, W, 2, '#ffe08a'); put(0, y + 7, W, 2, '#8a5f1c'); if (!side) word(put, 'LETTERS', (W >> 1) - 14, y + 2, '#3a2110'); }
            }
        };
    }

    /* ---------- What they throw ---------- */

    family('stayed', {
        soldier: ['...ww...', '..wlbb..', '..bddb..', '.lbbbbd.', 'wlwbbwbd', '.lbbbbd.', '..lb.bd.', '..dd.dd.'],
        block: ['..wwwwww', '.wllllwb', 'wwwwwwbb', 'wbbbblbb', 'wbddblbb', 'wbddblbd', 'wbbbblbd', 'lllllld.'],
        chair: ['ww......', 'wl......', 'wl......', 'wlwwwwww', 'wllllllb', 'wbbbbbbb', 'wb....bd', 'wb....bd']
    });
    family('bigload', {
        foam: ['..ww.lb.', '.wwwlwwb', 'wwlwbwlb', '.lb.wwwl', 'ww.wwlbb', 'wwlwlbb.', '.lbb.wl.', '..b..bb.'],
        bubble: ['..wwww..', '.wb..bw.', 'wb.ww.bw', 'w.w....w', 'w.w....w', 'wb....bw', '.wb..bw.', '..wwww..'],
        sock: ['.wwwwl..', '.bbbbb..', '.wwwll..', '.bbbbb..', '.wwllllb', 'wwllllbb', 'wlllbbbd', '.bbbddd.'],
        peg: ['wl..lb..', 'wl..lb..', 'wl..lb..', 'wlwwlb..', 'wwwwwwww', 'wlbblbbb', 'wl..lb..', 'bb..dd..']
    });
    family('duck', {
        crest: ['...wwww.', '..wwlllw', '.wwlb.ww', '.wlb....', 'wwlb....', 'wllbb..w', 'wlllbbbl', 'bbbbbbbb'],
        froth: ['.www....', 'wwwwl...', 'wwwlb.ww', '.wlb.www', '..b..wwl', '.ww...bb', 'wwwl....', '.wlb....'],
        soap: ['.wwwwwwwl.', 'wwlllllllb', 'wlwwwwwlbb', 'wlwbbbwlbb', 'wlwwwwwlbd', 'wlllllllbd', 'bbbbbbbbbd', '.bdddddd..'],
        fizz: ['..wwww..', '.wllllb.', 'wl....bb', 'wl.ww.lb', 'wl.w..lb', 'wl....bb', '.bllbbb.', '..bbbb..']
    });
    family('postmaster', {
        seal: ['.ww.lll.', 'wwllllbb', 'wllddlbb', '.ldwwdb.', 'lldwwdbb', 'lllddbbd', 'bblbbbdd', '.bb.bdd.'],
        mark: ['.wwwwww.', 'wl....lw', 'w.wwww.w', 'w......w', 'w.wwww.w', 'w......w', 'wl....lw', '.wwwwww.'],
        dart: ['ww........', 'wwwww.....', '.wwwwwww..', '.dwwwwwwww', '..dddwwwwl', '..lllllll.', '.llllb....', 'bbb.......'],
        twine: ['...lwwl...', '.lwllbbwl.', '.wllwwlbb.', 'wlbwllwlbb', 'wbwllbblwb', 'wlwlbblwbb', 'lbbwwwwbbd', '.lbbbbbbd.', '..bbbbdd.w', '........w.']
    });
    Object.assign(LOOKS, {'place-stayed': dolls, 'place-bigload': drum, 'place-duck': tub, 'place-postmaster': deadLetters});
});

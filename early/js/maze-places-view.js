/*
 * Draws the bosses' places of maze-places.js: what they are built of, who lives in the middle, how they change with the fight,
 * the way in (enter) and the last picture. A place is painted once for each mood; only light, breath and drawers move.
 */
window.addMazePlaces = function (kit, skin) {
    'use strict';
    const {core, figures, street, picture, shape, still, veil} = kit, {PLACES, mood} = window.MazePlaces, {hash, mix, MATERIALS, FLOORS, HOMES} = street, TILE = 10, INK = '#170c20';
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const ease = p => p * p * (3 - 2 * p), part = (p, from, to) => Math.min(1, Math.max(0, (p - from) / (to - from)));
    const word = (put, text, x, y, ink) => [...text].forEach((letter, n) => LETTERS[letter].forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') put(x + n * 4 + i, y + j, 1, 1, ink); })));
    const LETTERS = {I: ['###', '.#.', '.#.', '.#.', '###'], U: ['#.#', '#.#', '#.#', '#.#', '###'], A: ['.#.', '#.#', '###', '#.#', '#.#'], D: ['##.', '#.#', '#.#', '#.#', '##.'], G: ['.##', '#..', '#.#', '#.#', '.##'], P: ['##.', '#.#', '##.', '#..', '#..'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'], R: ['##.', '#.#', '##.', '#.#', '#.#'], E: ['###', '#..', '##.', '#..', '###'], N: ['#.#', '###', '###', '#.#', '#.#'], T: ['###', '.#.', '.#.', '.#.', '.#.'], O: ['###', '#.#', '#.#', '#.#', '###'], F: ['###', '#..', '##.', '#..', '#..'], L: ['#..', '#..', '#..', '#..', '###'], S: ['###', '#..', '###', '..#', '###'], ' ': []};
    const solidIn = maze => { // where a wall stands; the home in the middle is not one
        const dx = maze.door % maze.W, dy = (maze.door / maze.W) | 0;
        return (x, y) => x >= 0 && y >= 0 && x < maze.W && y < maze.H && maze.rows[y][x] === '#' && !(Math.abs(x - dx) < 3 && y <= dy && y > dy - 3);
    };
    const beaten = (c, place, g, game) => mood(game) === 3; // the last picture is of the place alone
    /* One still picture: floor, what lies on it, walls, what stands on them, the home. */
    function scene(maze, name, tint, {under, onto} = {}) {
        const board = street.createBoard(maze.W * TILE, maze.H * TILE);
        street.floor(board.put, board.w, board.h, name); under?.(board.put);
        street.walls(board.put, solidIn(maze), maze.W, maze.H, name, {tint}); onto?.(board.put);
        street.home(board.put, maze.door % maze.W * TILE - 20, ((maze.door / maze.W) | 0) * TILE - 25, 1, name);
        return board;
    }
    function dimmed({w, h, data}, night, keep) {
        const out = new Uint8ClampedArray(data), n = [1, 3, 5].map(i => parseInt(night.slice(i, i + 2), 16));
        for (let i = 0; i < out.length; i += 4) for (let k = 0; k < 3; k++) out[i + k] = n[k] + (out[i + k] - n[k]) * keep;
        return picture({w, h, data: out});
    }
    /* Places for something large on top of the walls: w by h tiles of solid wall, none touching another, none over the home. */
    function rooms(maze, w, h) {
        const solid = solidIn(maze), used = new Set(), list = [];
        for (let y = 0; y <= maze.H - h; y++) for (let x = 0; x <= maze.W - w; x++) {
            const all = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) all.push((y + j) * maze.W + x + i);
            if (all.some(t => used.has(t) || !solid(t % maze.W, t / maze.W | 0))) continue;
            all.forEach(t => used.add(t)); list.push([x * TILE, y * TILE]);
        }
        return list;
    }
    /* When the fight ended: 0 while it lasts, then the time that has passed since. */
    const since = () => { let fell = 0; return (game, time) => { if (mood(game) < 3) fell = 0; else if (!fell) fell = time; return fell ? still.matches ? 9 : time - fell + 0.001 : 0; }; };
    /* Coins and tokens as everywhere, but not where something stands on them. */
    function coins(c, game, time, hidden) {
        const {maze} = game;
        for (let t = 0; t < maze.N; t++) {
            const kind = game.pellets[t]; if (!kind || hidden(t)) continue;
            const x = t % maze.W * TILE, y = (t / maze.W | 0) * TILE;
            if (kind === 2) c.drawImage(figures.token[still.matches ? 0 : figures.glint(time, t)], x, y - 1); else figures.lay(c, t, x, y);
        }
    }

    /* ---------- The Landlord: The Rent Office ---------- */

    const GREEN = {dark: '#13231f', deep: '#213f37', body: '#2f5a4c', light: '#477a66', edge: '#86b09a'}, BRASS = '#e0a83f', PAPER = '#ead9b2';
    FLOORS['place-landlord'] = {base: '#5c2b30', line: '#4c222a', spot: '#6a3536'};
    MATERIALS['place-landlord'] = { // filing cabinets, a drawer to a tile
        rise: 6,
        front(p, j) {
            const k = p.x % TILE;
            if (!p.left || !p.right || k === 2) return GREEN.dark;
            return j === 5 ? GREEN.light : j === 0 ? GREEN.dark : j === 3 && k > 4 && k < 9 ? PAPER : j === 1 && k > 5 && k < 8 ? BRASS : GREEN.body;
        },
        top: p => !p.up || !p.left ? GREEN.edge : !p.right || p.down < 1 ? GREEN.deep : p.x % TILE === 2 ? GREEN.deep : p.x % TILE === 3 ? GREEN.light : hash(p.x >> 1, p.y) > 0.93 ? GREEN.light : GREEN.body
    };
    HOMES['place-landlord'] = {
        step: '#c98a4a', door: ['#8d98a6', '#5b6470', '#39404b'],
        draw(p) { // his safe, wide open, with a window for paying on each side
            p(0, 2, 50, 33, INK); p(1, 3, 48, 31, '#5b6470'); p(1, 3, 48, 1, '#b4c0cd'); p(1, 3, 1, 31, '#8d98a6'); p(47, 4, 2, 30, '#39404b'); p(2, 32, 46, 2, '#39404b');
            for (const [x, y] of [[3, 5], [44, 5], [3, 29], [44, 29]]) { p(x, y, 2, 2, BRASS); p(x + 1, y + 1, 1, 1, '#8a5626'); }
            p(14, 3, 22, 9, INK); p(15, 4, 20, 7, BRASS); p(15, 10, 20, 1, '#8a5626'); word(p, 'RENT', 17, 5, '#3a1c22');
            for (const x of [3, 34]) { p(x, 13, 13, 14, INK); p(x + 1, 14, 11, 12, '#ffd977'); p(x + 3, 15, 7, 11, '#fff2bd'); for (let k = 2; k < 12; k += 3) p(x + k, 14, 1, 12, '#8a5626'); p(x - 1, 26, 15, 2, BRASS); }
            p(17, 12, 16, 23, INK); p(19, 14, 12, 21, '#ffd977'); p(21, 17, 8, 18, '#fff2bd'); for (let y = 16; y < 30; y += 5) { p(19, y, 12, 1, '#a8702a'); }
            p(14, 12, 5, 22, INK); p(15, 13, 3, 20, '#8d98a6'); p(15, 13, 1, 20, '#b4c0cd'); p(15, 21, 3, 3, BRASS); // the door, a hand thick
            p(15, 35, 20, 2, INK); p(16, 35, 18, 1, '#c98a4a');
        }
    };
    const SPINES = ['#8e3a3c', '#a86a34', '#5a4378', '#35607a', '#7a5a2c'];
    /* What stands on the cabinets; x, y is the lower left corner. */
    const THINGS = {
        coins(put, x, y, n) { [6, 9, 4].forEach((high, k) => { const a = x + k * 6, h = high - (n + k) % 3; put(a - 1, y - h * 2 + 4, 7, h * 2 - 3, INK); for (let j = 0; j < h - 2; j++) { put(a, y - j * 2 - 1, 5, 1, '#c98a2e'); put(a, y - j * 2, 5, 1, '#8a5626'); } put(a, y - h * 2 + 5, 5, 1, '#ffe08a'); put(a, y - h * 2 + 6, 5, 1, BRASS); }); },
        ledgers(put, x, y, n) { for (let j = 0; j < 4; j++) { const a = x + (n * 3 + j * 5) % 3, ink = SPINES[(n + j) % 5]; put(a - 1, y - j * 3 - 3, 17, 5, INK); put(a, y - j * 3 - 2, 15, 2, ink); put(a, y - j * 3, 15, 1, PAPER); put(a, y - j * 3 - 2, 2, 3, mix(ink, '#ffffff', 0.25)); } },
        binders(put, x, y, n) { put(x - 1, y - 10, 18, 12, INK); for (let k = 0; k < 4; k++) { const ink = SPINES[(n + k * 2) % 5], h = 8 + (n + k) % 2; put(x + k * 4, y - h, 3, h + 1, ink); put(x + k * 4, y - h, 1, h + 1, mix(ink, '#ffffff', 0.25)); put(x + k * 4 + 1, y - h + 2, 1, 2, PAPER); } },
        bills(put, x, y) { put(x, y - 5, 13, 7, INK); for (let j = 0; j < 5; j++) put(x + 1 + j % 2, y - j, 11, 1, j % 2 ? '#cbb68c' : PAPER); put(x + 6, y - 11, 1, 7, '#b4c0cd'); put(x + 3, y - 3, 5, 1, '#a34a44'); },
        box(put, x, y, n) { put(x - 1, y - 10, 17, 12, INK); put(x, y - 9, 15, 4, '#c79a62'); put(x, y - 5, 15, 6, '#9c7040'); put(x + 6, y - 9, 3, 7, '#e3c692'); put(x + 2, y - 3, 4, 2, n % 2 ? '#5a3a24' : '#a34a44'); }, // it is time to move out
        fallen(put, x, y, n) { for (let k = 0; k < 3; k++) { const ink = SPINES[(n + k) % 5]; put(x + k * 5 - 1, y - 3 - k % 2 * 2, 8, 6, INK); put(x + k * 5, y - 2 - k % 2 * 2, 6, 3, ink); put(x + k * 5, y + 1 - k % 2 * 2, 6, 1, PAPER); } }
    };
    /* A drawer nobody shut again. */
    function hanging(put, x, y) { put(x, y, 10, 7, INK); put(x + 1, y, 8, 2, '#c79a62'); put(x + 1, y + 1, 8, 1, PAPER); put(x + 1, y + 2, 8, 4, GREEN.light); put(x + 3, y + 3, 4, 1, PAPER); put(x + 4, y + 5, 2, 1, BRASS); }
    function notice(put, x, y, n, fresh) { const ink = fresh ? '#a58a72' : '#6b4442', line = fresh ? '#6b4442' : '#4f2c30'; put(x, y, 5, 6, ink); put(x + 1, y + 1, 3, 1, line); put(x + 1, y + 3, 2 + n % 2, 1, line); if (n % 3 === 0) put(x + 3, y + 4, 1, 1, '#a34a44'); }
    function officeScene(maze, angry) {
        const solid = solidIn(maze), kinds = [['coins', 'ledgers', 'binders', 'coins', 'bills'], ['coins', 'fallen', 'bills', 'ledgers', 'fallen'], ['box', 'box', 'fallen', 'box', 'bills'], ['box']][angry];
        return scene(maze, 'place-landlord', null, {
            under(put) { for (let t = 0; t < maze.N; t++) { const n = hash(t, 5) * 100 | 0; if (maze.floor[t] && n < [18, 40, 58, 30][angry]) notice(put, t % maze.W * TILE + n % 5, (t / maze.W | 0) * TILE + n % 3 - 1, n, angry && n % 4 === 0); } },
            onto(put) {
                for (let y = 1; y < maze.H - 2; y++) for (let x = 1; x < maze.W - 2; x++) {
                    if (![0, 1].every(a => [0, 1].every(b => solid(x + a, y + b))) || solid(x, y - 1) && y > 1 || solid(x - 1, y) && solid(x - 2, y) && solid(x - 3, y) === false) continue;
                    const n = hash(x, y + 2) * 97 | 0; if (n % 9 < [8, 7, 6, 3][angry]) THINGS[kinds[n % kinds.length]](put, x * TILE + 5, y * TILE + 9, n); x += 1;
                }
                for (let t = maze.W; angry && t < maze.N - maze.W; t++) if (solid(t % maze.W, t / maze.W | 0) && maze.floor[t + maze.W] && solid(t % maze.W - 1, t / maze.W | 0) && solid(t % maze.W + 1, t / maze.W | 0) && hash(t, 8) < 0.1 + angry * 0.12) hanging(put, t % maze.W * TILE + 2, (t / maze.W | 0) * TILE + 4);
            }
        });
    }
    const forRent = () => shape('place-forrent', 38, 13, c => { const put = (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); }; put(0, 0, 38, 13, INK); put(1, 1, 36, 11, PAPER); put(1, 11, 36, 1, '#cbb68c'); word(put, 'FOR RENT', 4, 4, '#8e2a33'); });
    const POOL = 74, mask = () => shape('place-pool', POOL * 2, POOL * 2, c => { c.fillStyle = '#fff'; for (let y = 0; y < POOL * 2; y++) for (let x = 0; x < POOL * 2; x++) { const r = Math.hypot(x - POOL + 0.5, (y - POOL + 0.5) * 1.15); if (r < POOL - 12 || r < POOL - 6 && (x + y) % 2 || r < POOL && x % 2 && y % 2) c.fillRect(x, y, 1, 1); } });
    /* A drawer that is `far` out (0 to 9 pixels), with its files standing in it. */
    function drawer(c, x, y, far, lit) {
        const top = y - 2;
        if (far > 0) {
            c.fillStyle = INK; c.fillRect(x - 1, top, 22, far + 7);
            c.fillStyle = GREEN.deep; c.fillRect(x, top, 20, far);
            for (let j = 1; j < far - 1; j += 3) { c.fillStyle = j % 2 ? PAPER : '#c79a62'; c.fillRect(x + 2, top + j, 16, 2); c.fillStyle = '#a34a44'; c.fillRect(x + 3 + j * 2 % 11, top + j, 3, 1); }
        }
        const front = top + far;
        c.fillStyle = GREEN.light; c.fillRect(x, front, 20, 1); c.fillStyle = lit ? '#3f7a63' : GREEN.body; c.fillRect(x, front + 1, 20, 4); c.fillStyle = GREEN.dark; c.fillRect(x, front + 5, 20, 1);
        c.fillStyle = lit ? '#ffd977' : PAPER; c.fillRect(x + 6, front + 1, 8, 2); c.fillStyle = BRASS; c.fillRect(x + 7, front + 4, 6, 1);
    }
    function office(stage, maze) {
        const boards = [0, 1, 2, 3].map(angry => officeScene(maze, angry)), lit = boards.map(picture), dim = boards.map(board => dimmed(board, '#160e26', 0.5)), W = maze.W * TILE, H = maze.H * TILE, lamp = canvasOf(POOL * 2, POOL * 2), l = lamp.getContext('2d');
        const list = PLACES.landlord.blocks(maze), blocked = new Uint8Array(maze.N); let fell = 0;
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) {
                const now = mood(game); if (now < 3) fell = 0; else if (!fell) fell = time;
                if (now === 3) { c.drawImage(lit[3], 0, 0); return; }
                c.drawImage(dim[now], 0, 0);
                const swing = still.matches ? 0.3 : Math.sin(time * [0.55, 0.8, 0.8][now]) * [0.55, 0.9, 0.35][now], x = Math.round(W / 2 + swing * (W / 2 - 30)) - POOL, y = Math.round(H * 0.5 - Math.abs(swing) * H * 0.16) - POOL; // one lamp on a long cord
                l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, POOL * 2, POOL * 2); l.drawImage(mask(), 0, 0); l.globalCompositeOperation = 'source-in'; l.drawImage(lit[now], -x, -y); c.drawImage(lamp, x, y);
            },
            over(c, game, time) {
                const {place} = game, now = mood(game); blocked.fill(0); if (!place.out) return;
                if (now === 3) { const far = still.matches ? 9 : Math.round(9 * part(time - fell, 0.1, 0.5)); for (const [x, y] of list) drawer(c, x * TILE, y * TILE, far, true); return; } // nothing left in his books that is not open
                for (const n of place.out) {
                    const [x, y] = list[n], px = x * TILE, py = y * TILE, rattle = !place.open && !still.matches ? Math.floor(time * 14) % 3 - 1 : 0;
                    if (!place.open) { c.fillStyle = '#c98a2e'; for (const [a, b, w, h] of [[0, 0, 4, 1], [0, 0, 1, 3], [16, 0, 4, 1], [19, 0, 1, 3], [0, 6, 4, 1], [0, 4, 1, 3], [16, 6, 4, 1], [19, 4, 1, 3]]) c.fillRect(px + a, py + b, w, h); } // this far it will come
                    const far = !place.open ? place.left < PLACES.landlord.warn / 2 ? 2 : 0 : Math.round(9 * Math.min(1, (3 - place.left) * 7, place.left * 5));
                    drawer(c, px + rattle, py, far, true);
                    if (place.open) blocked[maze.id(x, y)] = blocked[maze.id(x + 1, y)] = 1;
                }
            },
            dots(c, game, time) { coins(c, game, time, t => blocked[t]); },
            front(c, game) { if (mood(game) === 3) c.drawImage(forRent(), maze.door % maze.W * TILE - 14, (maze.door / maze.W | 0) * TILE - 5); },
            /* The street goes up like a shutter, and his office was behind it all along. */
            enter(c, old, now, p) { // the picture on it stands still, only its edge moves: slats that run would flicker
                const W = old.width, H = old.height, up = Math.round(ease(part(p, 0.18, 1)) * (H + 12)), edge = H - up, roll = Math.min(16, 5 + (up / 14 | 0));
                c.drawImage(now, 0, 0);
                if (edge > 0) { c.fillStyle = veil(INK, 0.5); c.fillRect(0, edge, W, 9); c.drawImage(old, 0, 0, W, edge, 0, 0, W, edge); }
                for (let y = H - H % 10; y > roll; y -= 10) if (y < edge - 6) { c.fillStyle = '#6d3840'; c.fillRect(0, y, W, 1); c.fillStyle = '#c9806a'; c.fillRect(0, y + 1, W, 1); } // its slats
                if (edge > 0) { c.fillStyle = INK; c.fillRect(0, edge - 5, W, 6); c.fillStyle = '#8d98a6'; c.fillRect(0, edge - 4, W, 3); c.fillStyle = BRASS; c.fillRect((W >> 1) - 9, edge - 3, 18, 3); }
                if (edge > -12) { c.fillStyle = INK; c.fillRect(0, 0, W, roll + 1); for (let y = 0; y < roll; y++) { c.fillStyle = y < 2 ? '#c9806a' : y < roll - 3 ? '#a5574b' : '#6d3840'; c.fillRect(0, y, W, 1); } }
            }
        };
    }

    /* ---------- Avalanche: The Throat ---------- */

    const GUM = ['#4a3a68', '#665088', '#836aa2', '#a58cc0'];
    FLOORS['place-avalanche'] = {base: '#141a3a', line: '#10142e', spot: '#1b2348'};
    let ridge = 0, centre = [0, 0], warm = 0;
    MATERIALS['place-avalanche'] = { // frozen gums; under every edge hangs a row of teeth
        rise: 6,
        front(p, j) {
            const k = (p.x + 1) % 5, long = 1 + (hash(p.x / 5 | 0, p.y) > 0.6 ? 0 : 1);
            if (j === 5) return GUM[2];
            return j >= long + Math.abs(k - 2) * 1.5 - 1 ? k === 1 ? '#ffffff' : k > 2 ? '#a9c4e0' : '#e3f0fa' : '#0b0e24';
        },
        top(p) {
            const r = Math.hypot(p.x - centre[0], (p.y - centre[1]) * 1.25), n = ((r + Math.sin(p.x / 9) * 2 + Math.sin(p.y / 7) * 2 - ridge) % 12 + 12) % 12;
            const c = n < 2 ? GUM[3] : n < 5 ? GUM[2] : n < 9 ? GUM[1] : GUM[0];
            return !p.up || !p.left ? '#d3e6f4' : p.up < 2 && (p.x + p.y) % 3 ? '#a9c4e0' : warm && r < 74 && n < 5 ? mix(c, '#ff9a5a', 0.5 - r / 220) : c;
        }
    };
    HOMES['place-avalanche'] = {
        step: '#a9c4e0', door: ['#836aa2', '#665088', '#4a3a68'],
        draw(p) { // the gullet, with a tonsil on each side
            const inner = warm ? ['#5a1f3a', '#a8483c', '#f08a3c', '#ffd08a'] : ['#0b0e24', '#1f1a44', '#33306a', '#4f5a9a'];
            for (let j = -4; j < 35; j++) { const w = Math.round(25 * Math.sqrt(Math.max(0, 1 - ((j - 17) / 25) ** 2)) + 3); p(25 - w, j, w * 2, 1, INK); p(26 - w, j, w * 2 - 2, 1, j % 5 === 0 ? GUM[1] : GUM[2]); p(26 - w, j, 2, 1, '#d3e6f4'); }
            for (const x of [2, 35]) { p(x + 1, 13, 11, 14, INK); p(x, 15, 13, 10, INK); p(x + 1, 15, 11, 10, inner[2]); p(x + 2, 14, 9, 12, inner[2]); p(x + 3, 16, 7, 8, inner[3]); }
            for (let j = 0; j < 27; j++) { const w = Math.min(9, 3 + j); p(25 - w, 8 + j, w * 2, 1, INK); if (w > 3) p(26 - w, 8 + j, w * 2 - 2, 1, inner[j < 9 ? 1 : j < 18 ? 2 : 3]); }
            for (let k = 0; k < 4; k++) { const h = k % 3 ? 4 : 6; for (let j = 0; j < h; j++) p(17 + k * 4 + (j >> 1), 13 + j, Math.max(1, 4 - j), 1, j ? '#e3f0fa' : '#ffffff'); } // it has teeth in there too
            p(23, 5, 4, 5, INK); p(24, 5, 2, 9, '#c58ab0'); p(23, 12, 4, 4, '#c58ab0'); p(23, 12, 1, 3, '#e6b4d0');
        }
    };
    /* Where its eyes are: the middle, and how wide the wall leaves them. */
    const EYES = {wide: [[95, 28, 25, 7], [175, 28, 25, 7]], tall: [[40, 174, 17, 9], [130, 174, 17, 9]]};
    /* An iris: fibers that run to the middle, a dark rim, the shadow of the lid on top. slit: the pupil of something that hunts. */
    const iris = (r, slit, [deep, mid, light]) => shape(`place-iris${r}${slit}${mid}`, r * 2 + 1, r * 2 + 1, c => {
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
            const far = Math.hypot(i, j); if (far > r + 0.3) continue;
            const thread = hash(Math.round(Math.atan2(j, i) * 4) + 20, r), black = slit ? Math.abs(i) <= (Math.abs(j) < r * 0.55 ? 1 : 0) && Math.abs(j) < r : far < r * 0.45;
            c.fillStyle = black ? INK : far > r - 0.9 || j < -r * 0.6 ? deep : j > 0 && thread > 0.45 || far < r * 0.62 && thread > 0.7 ? light : mid; c.fillRect(i + r, j + r, 1, 1);
        }
        c.fillStyle = '#ffffff'; c.fillRect(r - Math.ceil(r * 0.5), r - Math.ceil(r * 0.5), 2, 2); c.fillRect(r + (r >> 1), r + (r >> 1), 1, 1);
    });
    function eye(c, [x, y, w, h], open, at, hot) {
        const [white, shade, vein] = hot ? ['#ffe0b0', '#d9a07c', '#c8644c'] : ['#dcecf2', '#93aecb', '#8f8cc0'], fill = (a, b, l, k, ink) => { c.fillStyle = ink; c.fillRect(a, b, l, k); };
        const rim = j => Math.round(w * (1 - Math.abs(j / (h + 0.5)) ** 1.5) ** 0.8), slant = i => Math.round(i / w * 2) * (x < 100 && w < 20 || w > 20 && x < 135 ? 1 : -1); // almond, and both lean toward the middle
        for (let i = -w - 2; i <= w + 2; i++) { const u = Math.min(1, Math.abs(i) / (w + 2)), tall = Math.round((h + 2) * (1 - u * u)), b = y + slant(i); fill(x + i, b - tall - 2, 1, 2, GUM[1]); fill(x + i, b - tall, 1, tall * 2 + 1, INK); if (tall > 2) fill(x + i, b - tall + 1, 1, 1, GUM[3] || GUM[2]); }
        for (let i = -w; i <= w; i++) {
            const u = Math.abs(i) / w, tall = Math.round(h * (1 - u * u)), gap = Math.round(tall * open), b = y + slant(i); if (tall < 1) continue;
            fill(x + i, b - tall, 1, tall * 2, GUM[2]); fill(x + i, b + gap, 1, Math.max(1, tall - gap), GUM[1]); if (open < 0.3) continue;
            fill(x + i, b - gap, 1, gap * 2, u > 0.8 ? shade : white); fill(x + i, b - gap, 1, Math.min(2, gap), shade); if (u > 0.5 && hash(i, 3) > 0.45) fill(x + i, b + Math.round((hash(i >> 2, 5) - 0.5) * gap), 1, 1, vein);
        }
        if (open < 0.3) { for (let k = -w + 3; k < w - 1; k += 4) fill(x + k, y + slant(k) + 1, 1, 3, '#d3e6f4'); return; }
        const dx = at.x * TILE + 5 - x, dy = at.y * TILE + 5 - y, far = Math.hypot(dx, dy) || 1, r = Math.round(h * 0.85), px = x + Math.round(dx / far * w * 0.42), py = y + slant(px - x) + Math.round(dy / far * h * 0.2);
        const low = Math.floor(h * open * (1 - ((px - x) / w) ** 2)), top = Math.max(py - r, y + slant(px - x) - low), end = Math.min(py + r + 1, y + slant(px - x) + low); if (end > top) c.drawImage(iris(r, 1, hot ? ['#7a2a24', '#d8643c', '#ffb04a'] : ['#2b4a86', '#5f8fc8', '#a8d4ee']), 0, top - py + r, r * 2 + 1, end - top, px - r, top, r * 2 + 1, end - top);
    }
    const rime = n => shape(`place-rime${n}`, TILE, TILE, c => { c.fillStyle = '#2d5680'; c.fillRect(0, 0, TILE, TILE); c.fillStyle = '#335f8c'; for (let k = 0; k < TILE; k++) { c.fillRect((k + n * 3) % TILE, 9 - k, 1, 1); c.fillRect((k + n * 3 + 4) % TILE, 9 - k, 1, 1); } c.fillStyle = '#e8f6ff'; c.fillRect(n * 2 + 1, 2 + n, 3, 1); c.fillRect(n * 2 + 2, 1 + n, 1, 3); }); // dark enough that whatever crosses the ice does not flicker on it (tests/maze-flash.browser.cjs)
    const crystals = n => shape(`place-frost${n}`, TILE, TILE, c => { for (let k = 0; k < 4 + n * 5; k++) { const x = hash(k, n) * 9 | 0, y = 1 + (hash(k, n + 7) * 9 | 0), lean = k % 2; c.fillStyle = k % 3 ? '#3f6f9e' : '#a8d4ee'; c.fillRect(x, y, 1, 1); if (n) c.fillRect(x + lean, y - 1, 1, 1); } });
    function throat(stage, maze) {
        const W = maze.W * TILE, H = maze.H * TILE, far = PLACES.avalanche.lanes(maze), eyes = EYES[maze.W === 27 ? 'wide' : 'tall']; let fell = 0;
        centre = [maze.door % maze.W * TILE + 5, (maze.door / maze.W | 0) * TILE - 5];
        const made = [0, 1].map(hot => { warm = hot; return [0, 3, 6, 9].map(step => { ridge = step; return picture(scene(maze, 'place-avalanche', null)); }); }); warm = ridge = 0;
        const flakes = Array.from({length: 110}, (_, k) => ({x: hash(k, 11) * W, y: hash(k, 12) * H, v: 10 + hash(k, 13) * 12}));
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) {
                const now = mood(game), {cold = 0, breath = 0} = game.place; if (now < 3) fell = 0; else if (!fell) fell = time;
                const step = still.matches || now === 3 ? 0 : breath === 1 ? Math.floor(time * 2.5) % 4 : breath === 3 ? 3 - Math.floor(time * 2.5) % 4 : Math.floor(time * 0.7) % 2; // the walls move with the breath
                c.drawImage(made[now === 2 ? 1 : 0][step], 0, 0);
                for (let t = 0; t < maze.N; t++) {
                    if (!far[t] || !cold) continue;
                    const over = cold - far[t], x = t % maze.W * TILE, y = (t / maze.W | 0) * TILE; if (over < -3) continue;
                    if (maze.ice[t]) c.drawImage(rime(t % 3), x, y); else c.drawImage(crystals(over < -1.5 ? 0 : 1), x, y); // frost creeps ahead of the ice
                }
                const wide = now === 3 ? still.matches ? 0 : 1 - part(time - fell, 0.2, 1.2) : 1;
                if (now) eyes.forEach((one, k) => { if (k < Math.min(2, now)) eye(c, one, wide, game.position(game.pac), now > 1); });
            },
            front(c, game, pac, time) {
                if (mood(game) !== 3) return;
                const age = still.matches ? 1 : part(time - fell, 0.3, 1.8); c.fillStyle = '#f4faff'; // then it only snows
                for (let k = 0; k < flakes.length * age; k++) { const one = flakes[k], y = (one.y + (still.matches ? 0 : time * one.v)) % H; c.fillRect(Math.round(one.x + Math.sin(time * 0.8 + k) * 3 * (still.matches ? 0 : 1)), Math.round(y), k % 3 ? 1 : 2, k % 3 ? 1 : 2); }
            },
            /* Down through the ice, layer under layer, into what lies beneath. */
            enter(c, old, now, p) {
                const H = old.height, ice = strata(old.width, Math.round(H * 1.5)), y = H - Math.round(ease(p) * (H + ice.height));
                if (y > 0) c.drawImage(old, 0, 0); else c.drawImage(now, 0, 0);
                c.drawImage(ice, 0, y);
            }
        };
    }
    const strata = (w, h) => shape(`place-strata${w}`, w, h, c => {
        const tones = ['#c6dcec', '#8fb2d0', '#5f8fc8', '#3d6896', '#28406e', '#1b2348'];
        for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { const k = Math.max(0, Math.min(5, (y + Math.sin(x / 19) * 5 + Math.sin(x / 7 + y / 40) * 3) / h * 6 | 0)), n = hash(x >> 1, y >> 1); c.fillStyle = n > 0.985 ? tones[Math.max(0, k - 1)] : tones[k]; c.fillRect(x, y, 1, 1); }
        for (let k = 0; k < 16; k++) { const x = hash(k, 21) * w | 0, y = hash(k, 22) * h | 0; c.fillStyle = tones[Math.max(0, (y / h * 6 | 0) - 1)]; for (let i = 0; i < 9 + k % 7; i++) c.fillRect(x + i, y + (i * (k % 3 - 1) >> 1), 2, 1); }
        const lost = [figures.of(0).walk[2][0], figures.token[0], figures.of(3).walk[2][0], figures.coins[0], figures.coins[0]]; // some have been down here for a while
        lost.forEach((one, k) => { const x = Math.round(w * [0.2, 0.62, 0.78, 0.4, 0.5][k]), y = Math.round(h * [0.3, 0.42, 0.62, 0.7, 0.2][k]); const pale = canvasOf(one.width, one.height), q = pale.getContext('2d'); q.drawImage(one, 0, 0); for (let j = 0; j < one.height; j++) for (let i = j % 2; i < one.width; i += 2) q.clearRect(i, j, 1, 1); c.drawImage(pale, x, y); });
    });

    /* ---------- The Mothership: The Wardrobe ---------- */

    const COATS = [['#6b4378', '#8d5f9a', '#432a50'], ['#6b5a34', '#93804e', '#443820'], ['#8a4238', '#b05f4c', '#572824'], ['#35506e', '#4f7396', '#213348'], ['#a07848', '#c79c66', '#694c2c'], ['#4a6248', '#6b8866', '#2e3f2e']], CEDAR = ['#8a5f3e', '#6b4630', '#4a2f22', '#a87a50'];
    FLOORS['place-mothership'] = {base: '#4a3226', line: '#3a261d', spot: '#573c2d'};
    let bare = false;
    const RACK = 16, coat = (x, y) => COATS[(hash(y / 9 | 0, (x + 8) / 40 | 0) * 6 + (y / 9 | 0)) % 6 | 0], across = p => { const all = p.left + p.right + 1, one = all / Math.max(1, Math.round(all / RACK)); return p.left % one * RACK / one | 0; }, wood = p => p.left + p.right > 58 || p.left + p.right < 11;
    MATERIALS['place-mothership'] = { // coats on their rails, shoulder behind shoulder; the wardrobe itself is cedar
        rise: 6,
        front(p, j) {
            if (wood(p)) return j === 5 ? CEDAR[3] : j === 0 ? CEDAR[2] : p.x % 20 === 0 ? CEDAR[2] : CEDAR[1];
            const x = across(p), [body, light, dark] = coat(p.x - across(p), p.y);
            if (bare) return x === 7 || x === 8 ? j > 4 ? '#e0b25a' : CEDAR[2] : j === 0 ? '#2b1c18' : '#3a261d';
            return x < 1 || x > 14 || j === 0 && x % 4 === 1 ? '#1f1412' : x === 7 || x === 8 ? dark : x === 6 || x === 9 ? light : j === 0 ? dark : x % 4 === 2 ? dark : body;
        },
        top(p) {
            if (wood(p)) return !p.up || !p.left ? CEDAR[3] : p.x % 20 === 0 || (p.y + (p.x / 20 | 0) * 3) % 13 === 0 ? CEDAR[2] : CEDAR[p.down < 1 ? 1 : 0];
            const x = across(p), k = p.y % 9, e = Math.min(x, RACK - 1 - x), middle = e === 7;
            if (bare) { const hang = k - 2 - (7 - e >> 1); return hang === 0 && e > 0 ? '#e0b98a' : hang === 1 && e > 1 ? '#7a5636' : middle ? '#8a5f3e' : '#33221b'; } // only the hangers are left
            if (k === 0 || (k === 1 || k === 8) && e < 3 || (k === 2 || k === 7) && e < 1) return middle ? '#e0b25a' : '#1f1412';
            const [body, light, dark] = coat(p.x - across(p), p.y);
            if (middle && k < 4) return k === 3 ? '#fff2bd' : '#e0b25a'; // the hook
            return e > 4 && k > 1 && k < 5 ? e === 5 || k === 4 ? dark : light : e === 3 ? dark : k < 3 ? light : k > 6 ? dark : body;
        }
    };
    HOMES['place-mothership'] = {
        step: '#c79c66', door: ['#a07848', '#7a5636', '#573c2d'],
        draw(p) { // a travelling trunk stood on its end; something has eaten its way in
            p(1, -4, 48, 39, INK); p(2, -3, 46, 37, '#7a4a34'); p(2, -3, 46, 1, '#b0785a'); p(2, -3, 1, 37, '#b0785a'); p(46, -2, 2, 36, '#57301f');
            for (const y of [2, 30]) { p(2, y, 46, 3, '#4a2a1e'); p(2, y, 46, 1, '#c79c66'); }
            for (const [x, y] of [[2, -3], [43, -3], [2, 29], [43, 29]]) { p(x, y, 5, 5, '#e0b25a'); p(x + 1, y + 1, 3, 3, '#a8702a'); }
            p(8, 7, 9, 5, '#d9c7ae'); p(9, 8, 5, 1, '#8e3a3c'); p(9, 10, 7, 1, '#6b5a34'); p(35, 6, 7, 6, '#4f7396'); p(36, 7, 5, 4, '#d9c7ae'); p(38, 8, 2, 2, '#8a4238'); // where it has been
            for (const x of [3, 34]) for (let j = 0; j < 12; j++) { const w = 6 - Math.round(Math.abs(j - 5.5) * 0.5) - j % 2; p(x + 6 - w, 14 + j, w * 2 + 1, 1, INK); p(x + 7 - w, 14 + j, w * 2 - 1, 1, j < 4 ? '#e39a4e' : '#ffd977'); }
            for (let j = 0; j < 23; j++) { const w = Math.min(8, 3 + j) - (j * 7 % 3 === 0 ? 1 : 0); p(25 - w, 12 + j, w * 2, 1, INK); if (w > 2) p(26 - w, 12 + j, w * 2 - 2, 1, j < 5 ? '#a8702a' : j < 12 ? '#e39a4e' : '#ffd977'); }
        }
    };
    function hatbox(put, x, y, n) { const [body, light, dark] = COATS[n % 6]; put(x - 1, y - 11, 18, 14, INK); put(x, y - 10, 16, 5, light); put(x, y - 6, 16, 1, dark); put(x + 1, y - 5, 14, 7, body); for (let k = 2; k < 14; k += 4) put(x + k, y - 5, 2, 7, light); put(x + 7, y - 10, 2, 4, '#f2dcae'); put(x + 5, y - 9, 6, 1, '#f2dcae'); }
    /* Where moths have been at the back of it. */
    const HOLES = Array.from({length: 11}, (_, k) => [0.06 + hash(k, 31) * 0.88, 0.05 + hash(k, 32) * 0.85, 4 + k % 3 * 2]);
    function wardrobe(stage, maze) {
        const W = maze.W * TILE, H = maze.H * TILE, solid = solidIn(maze), paint = empty => { bare = empty; const board = scene(maze, 'place-mothership', null, {
            under(put) { for (let y = 0; y < H; y += 10) { put(0, y, W, 1, '#3a261d'); for (let x = y * 7 % 53; x < W; x += 61) put(x, y, 1, 10, '#3a261d'); } }, // floorboards
            onto(put) { if (!empty) for (let y = 1; y < maze.H - 2; y++) for (let x = 1; x < maze.W - 2; x++) if ([0, 1, 2].every(a => solid(x + a, y) && solid(x + a, y + 1)) && !solid(x, y - 1)) { hatbox(put, x * TILE + 6, y * TILE + 11, hash(x, y) * 60 | 0); x += 2; } }
        }); bare = false; return empty ? dimmed(board, '#ffd9a0', 0.76) : picture(board); }, full = paint(false), empty = paint(true);
        let fell = 0;
        /* The doors stand at the lower edge, a hand apart. */
        function doors(c, open) {
            const x = W / 2, gap = Math.round(3 + open * (W / 2 - 14)); c.fillStyle = INK; c.fillRect(0, H - 6, W, 6);
            for (const side of [-1, 1]) { const from = side < 0 ? 0 : x + gap, w = x - gap; c.fillStyle = '#8a5f3e'; c.fillRect(from, H - 5, w, 5); c.fillStyle = '#c79c66'; c.fillRect(from, H - 5, w, 1); c.fillStyle = '#e0b25a'; c.fillRect(side < 0 ? from + w - 5 : from + 3, H - 4, 2, 3); }
            c.fillStyle = '#fff2bd'; c.fillRect(x - gap, H - 6, gap * 2, 6);
        }
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) { const now = mood(game); if (now < 3) fell = 0; else if (!fell) fell = time; c.drawImage(full, 0, 0); if (now < 3) return; const reach = Math.round(H * (still.matches ? 1 : ease(part(time - fell, 0.1, 1.2)))); if (reach) c.drawImage(empty, 0, H - reach, W, reach, 0, H - reach, W, reach); }, // daylight comes in from the doors
            front(c, game, pac, time) {
                const now = mood(game), open = now === 3 ? still.matches ? 1 : ease(part(time - fell, 0.1, 1.2)) : 0;
                if (now === 3) { // dust in the daylight
                    for (let k = 0; k < 30 * open; k++) { c.fillStyle = '#fff2bd'; c.fillRect(hash(k, 41) * W | 0, Math.round((hash(k, 42) * H - (still.matches ? 0 : time * 5) + H * 9) % H), 1, 1); }
                } else if (!still.matches && game.place.clock !== undefined) { // dust in the beam
                    const {middle, half} = PLACES.mothership.beam(game), from = PLACES.mothership.door(maze); c.fillStyle = '#fff2bd';
                    for (let k = 0; k < 16; k++) { const r = 24 + (hash(k, 51) * 200 + time * 4) % 200, a = middle + (hash(k, 52) - 0.5) * half * 1.8; c.fillRect(Math.round(from.x * TILE + 5 + Math.sin(a) * r), Math.round(from.y * TILE + 5 - Math.cos(a) * r), 1, 1); }
                }
                doors(c, open);
            },
            /* A coat falls over everything, and somebody parts it. */
            enter(c, old, now, p) {
                const W = old.width, H = old.height, cloth = curtain(W, H), y = Math.round((ease(part(p, 0, 0.36)) - 1) * (H + 8)), apart = Math.round(part(p, 0.46, 1) * (W / 2 + 8)), half = W >> 1;
                c.drawImage(p < 0.42 ? old : now, 0, 0);
                c.drawImage(cloth, 0, 0, half, H + 8, -apart, y, half, H + 8); c.drawImage(cloth, half, 0, W - half, H + 8, half + apart, y, W - half, H + 8);
            }
        };
    }
    /* The inside of the coat that falls: two fronts, a lining, big buttons. */
    const curtain = (w, h) => shape(`place-coat${w}`, w, h + 8, c => {
        const mid = w >> 1; c.fillStyle = '#523a78'; c.fillRect(0, 0, w, h + 8);
        for (let x = 0; x < w; x++) { const fold = (x + Math.round(Math.sin(x / 11) * 3)) % 17; c.fillStyle = fold < 2 ? '#4a3370' : fold < 5 ? '#5a4183' : '#523a78'; // folds in nearly one tone: strong stripes would flicker when it opens
            c.fillRect(x, 0, 1, h + 6); }
        for (let y = 0; y < h; y++) { const lapel = Math.max(0, Math.round((h * 0.55 - y) * 0.42)); if (lapel) { c.fillStyle = '#7656a0'; c.fillRect(mid - lapel, y, lapel * 2, 1); c.fillStyle = INK; c.fillRect(mid - lapel - 1, y, 1, 1); c.fillRect(mid + lapel, y, 1, 1); } }
        for (const side of [-1, 1]) { const w2 = 46, x = mid + side * Math.round(w * 0.27) - 23, y = Math.round(h * 0.68); c.fillStyle = INK; c.fillRect(x - 1, y - 1, w2 + 2, 15); c.fillStyle = '#6b4f94'; c.fillRect(x, y, w2, 12); c.fillStyle = '#8f6fb8'; c.fillRect(x, y, w2, 1); c.fillStyle = '#c79c66'; for (let k = 2; k < w2; k += 4) c.fillRect(x + k, y + 10, 2, 1); } // pockets
        for (let j = 0; j < 9; j++) { const y = Math.round(h * 0.2) + j, out = Math.round((h * 0.55 - y) * 0.42); c.fillStyle = INK; c.fillRect(mid - out - 1, y, 9 - j, 1); c.fillRect(mid + out - 8 + j, y, 9 - j, 1); } // the notch of the lapel
        c.fillStyle = INK; c.fillRect(mid - 1, 0, 2, h + 8); c.fillRect(0, h + 6, w, 2); c.fillStyle = '#c79c66'; for (let x = 1; x < w; x += 5) c.fillRect(x, h + 4, 3, 1);
        for (let k = 0; k < 3; k++) for (const side of [-1, 1]) { const x = mid + side * 14 - 4, y = Math.round(h * (0.62 + k * 0.13)); c.fillStyle = INK; c.fillRect(x - 1, y, 10, 8); c.fillRect(x, y - 1, 8, 10); c.fillStyle = '#8c6a3c'; c.fillRect(x, y + 1, 8, 6); c.fillRect(x + 1, y, 6, 8); c.fillStyle = '#4a2f22'; for (const [a, b] of [[2, 2], [5, 2], [2, 5], [5, 5]]) c.fillRect(x + a, y + b, 1, 1); }
    });
    /* What the place's own light takes out of the dark: the wedge from the door, and the holes. */
    skin.shine = (n, game, time) => {
        if (game.stage.art !== 'place-mothership' || game.place.clock === undefined) return;
        if (mood(game) === 3) { n.clearRect(0, 0, game.maze.W * TILE, game.maze.H * TILE); return; }
        const {maze} = game, W = maze.W * TILE, H = maze.H * TILE, {middle, half} = PLACES.mothership.beam(game), from = PLACES.mothership.door(maze), x = from.x * TILE + 5, y = from.y * TILE + 5, a = Math.tan(middle - half), b = Math.tan(middle + half); n.fillStyle = '#000';
        for (let j = 0; j < H; j++) { const l = Math.round(x + a * (y - j)), r = Math.round(x + b * (y - j)); n.fillRect(l, j, r - l, 1); for (const e of [l - 2, l - 4, r + 1, r + 3]) if ((e + j) % 2) n.fillRect(e, j, 1, 1); }
        const holes = [0, 6, 11][Math.min(2, mood(game))];
        for (let k = 0; k < holes; k++) { const [u, v, size] = HOLES[k], hx = Math.round(u * W), hy = Math.round(v * H); for (let j = -size; j <= size; j++) { const w = Math.round(Math.sqrt(size * size - j * j)); n.fillRect(hx - w, hy + j, w * 2 + 1, 1); if (j % 2) { n.fillRect(hx - w - 2, hy + j, 1, 1); n.fillRect(hx + w + 2, hy + j, 1, 1); } } }
    };

    /* What they throw: d dark, b body, l light, w the core; the dark outline is added. Nothing here looks like something to pick up, and none is cream: that is the color of warnings. */
    const {attacks} = skin, COLORS = {
        orange: ['#a8421c', '#ff8a2e', '#ffc06a', '#fff3d6'], violet: ['#5a35b0', '#9a6bff', '#c9adff', '#f4edff'], pink: ['#a82a6c', '#ff5aa8', '#ffa6d0', '#fff0f7'], ice: ['#2b6fb5', '#5cc8ff', '#a8e6ff', '#f2fcff'],
        mint: ['#1f8a6a', '#3fe0a8', '#a0f5d4', '#effff8'], yellow: ['#a87a10', '#ffd02e', '#ffe98a', '#fffbe0'], steel: ['#4d5c8a', '#93a6dc', '#ccd7f7', '#ffffff'], lime: ['#5a8a1c', '#a8e03c', '#d8f58a', '#fbffe6']
    };
    function outlined(rows, [d, b, l, w]) {
        const wide = rows[0].length + 2, blank = '.'.repeat(wide), in_ = [blank, ...rows.map(row => `.${row}.`), blank], full = (x, y) => in_[y]?.[x] && in_[y][x] !== '.';
        return kit.sprite(in_.map((row, y) => [...row].map((one, x) => one !== '.' ? one : full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1) ? 'k' : '.').join('')), {k: INK, d, b, l, w});
    }
    const turned = one => { const out = canvasOf(one.width, one.height), c = out.getContext('2d'); c.translate(one.width, 0); c.scale(-1, 1); c.drawImage(one, 0, 0); return out; };
    const tiled = one => { const out = canvasOf(TILE, TILE); out.getContext('2d').drawImage(one, (TILE - one.width) >> 1, (TILE - one.height) >> 1); return out; };
    /* Rows of 12 by 10 lie on the ground; all others fly and also fill a tile. */
    function family(key, all) {
        for (const [name, rows] of Object.entries(all)) {
            const colors = COLORS[PLACES[key].things[name][1]], one = outlined(rows, colors), look = `${key}:${name}`;
            if (rows[0].length === 12) { attacks.addPuddle(look, one); continue; }
            attacks.addThing(look, one); attacks.addLook(look, [one, turned(one)].map(tiled));
        }
    }
    family('landlord', {
        penny: ['..bbbbb..', '.bllllbd.', 'bllbbblbd', 'blbwwblbd', 'blbwblbbd', 'blbwwblbd', 'bllbbblbd', '.bllllbd.', '..bdddd..'],
        ledger: ['bbbbbbbbd', 'bblllbbdw', 'bblwlbbdw', 'bblllbbdw', 'bbbbbbbdw', 'bbbbbbbdw', 'dddddddww', '.wwwwwwww'],
        notice: ['wwwwwb..', 'wddddwb.', 'wwwwwwww', 'wdddddww', 'wwwwwwww', 'wdddwbbw', 'wwwwwbbw', 'bbbbbbbb'],
        padlock: ['..llll..', '.lb..bd.', '.lb..bd.', 'bllllllb', 'blbwwbbd', 'blbwwbbd', 'blbbwbbd', 'dddddddd']
    });
    family('avalanche', {
        snowball: ['..wwwbb..', '.wwlwwbb.', 'wwwwwlwbb', 'wlwwwwbbb', 'wwwlwwwbb', 'wwwwwbwbd', 'bwlwwwbbd', '.bbwbbbd.', '..bbddd..'],
        tooth: ['.www.www.', 'wwwwwwwwl', 'wwwwwwwwl', 'wwwwwwwll', 'llwwwwlll', 'blllllllb', 'bbll.llbb', 'bbb...bbb', '.bd...bd.', '.d.....d.'],
        frost: ['...w....', '...wl..w', '.w.wl.wl', '.wlwlbwl', 'wlbwlbwb', 'wlbwlbbb', 'lbblbbbd', 'bbdbbddd'],
        breath: ['..wwwl..', '.wwllbb.', 'wwl.wwbb', '.d.wwlbb', '.ll..bbb', 'wwllbbbd', '.lbbbbd.', '..bbdd..']
    });
    family('mothership', {
        beam: ['...w....', '..wl..w.', '.wwlb.l.', '.wwwlbl.', 'wwwwwlb.', 'lwwwwlbb', 'blwwlbbd', '.bbbbdd.'],
        dust: ['....lll.....', '..lllllbb...', '.lwwlllbbbb.', 'llwlllbbbbbb', 'lllllbbblbbb', 'bllbbbblllbb', 'bbbbbbbblbbd', '.bbbbbbbbbd.', '..bbddbbdd..', '....d...d...'],
        mothball: ['...www......', '..wwwlb.....', '..wwlbb.www.', '..wlbbbwwwlb', '...bbb.wwlbb', '.www...wlbbb', 'wwwlb...bbb.', 'wwlbb.......', 'wlbbb.......', '.bbb........'],
        thread: ['.lwwlb..', 'lwddddb.', 'lddwlddb', 'bdwddldb', 'bdlddddb', 'bddbbbdl', '.bdddddw', 'bwlbbllb']
    });

    /* ---------- A mini boss has no place of its own, but the stage takes notice: it gets darker and the weather turns. Each time it is had, some of the light comes back ---------- */

    const WEATHER = [['#c98a4a', '#8a5a3c', 34, 9, 3, 2], ['#f2fcff', '#9fc4dc', 90, 26, 2, 1], ['#c9adff', '#7a64a8', -22, 5, 1, 1]]; // leaves, driving snow, dust in the cellar: two colors, speed across and down, size
    let dark = 0, stageOf = null, seenAt = 0;
    skin.hush = function (c, game, time) {
        const {hp, max} = game.mini, W = game.maze.W * TILE, H = game.maze.H * TILE, aim = hp ? 0.18 + 0.2 * hp / max : 0, [one, other, across, down, w, h] = WEATHER[Math.min(2, game.stage.world)], t = still.matches ? 0 : time;
        if (stageOf !== game.maze) { stageOf = game.maze; dark = still.matches ? aim : 0; seenAt = time; }
        const step = Math.min(0.1, Math.max(0, time - seenAt)) * 0.4; seenAt = time; dark = still.matches ? aim : dark < aim ? Math.min(aim, dark + step) : Math.max(aim, dark - step);
        c.fillStyle = `rgba(14, 8, 34, ${Math.round(dark * 50) / 50})`; c.fillRect(0, 0, W, H);
        for (let k = 0; k < Math.round(dark * 70); k++) { const x = hash(k, 5) * W + t * across * (0.7 + hash(k, 8) * 0.6), y = hash(k, 6) * H + t * down + Math.sin(t * 1.3 + k) * 3; c.fillStyle = k % 3 ? one : other; c.fillRect(Math.round((x % W + W) % W), Math.round(y % H), w, h); }
    };

    /* A way in between two pictures: the old one above, the new one below, and both stand still. A whole maze sliding by would flicker. */
    const passing = (c, old, now, from, to, W, H) => { if (from > 0) c.drawImage(old, 0, 0, W, Math.min(H, from), 0, 0, W, Math.min(H, from)); if (to < H) { const y = Math.max(0, to); c.drawImage(now, 0, y, W, H - y, 0, y, W, H - y); } };

    const tools = {passing, iris, canvasOf, ease, part, word, solidIn, beaten, scene, dimmed, coins, rooms, since, family, INK, TILE};
    for (const more of window.MazePlaceViews || []) more(kit, skin, tools);
    Object.assign(skin.dream.LOOKS, {'place-landlord': office, 'place-avalanche': throat, 'place-mothership': wardrobe});
};

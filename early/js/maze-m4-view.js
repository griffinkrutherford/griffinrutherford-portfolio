/*
 * Draws the worlds of maze-m4-rules.js and gives them their sounds. Fetched shortly before one of them is played.
 * Pictures are made once from rows of characters, like everywhere in this game; most of them are painted by a few lines of code first.
 */
(window.MazePackViews = window.MazePackViews || {}).m4 = function (kit, skin, sound) {
    'use strict';
    const {figures, street, core, pixels, sprite, still} = kit, TILE = pixels.TILE, {DX, DY, UP, LEFT, DOWN, RIGHT, reverse} = core, {hash} = street, cast = window.MazeCast;
    const canvasOf = figures.canvasOf, looks = {};
    const painted = (w, h, draw) => { const c = canvasOf(w, h), x = c.getContext('2d'); draw((a, b, i, j, colour) => { x.fillStyle = colour; x.fillRect(a, b, i, j); }, x); return c; };
    /* Paints rows of characters and puts a dark line round them. */
    function rows(w, h, paint, line = 'k') {
        const grid = Array.from({length: h}, () => Array(w).fill('.')), at = (x, y) => (grid[y] || [])[x];
        const put = (x, y, i, j, c) => { for (let b = Math.max(0, y); b < Math.min(h, y + j); b++) for (let a = Math.max(0, x); a < Math.min(w, x + i); a++) grid[b][a] = c; };
        /* A round shape: rows as wide as an ellipse, lit from the upper left. */
        const ball = (x, y, i, j, light, body, dark) => { for (let b = 0; b < j; b++) { const v = (b + 0.5) / j * 2 - 1, half = Math.max(1, Math.round(Math.sqrt(1 - v * v) * i / 2)), a = x + Math.floor(i / 2) - half, wide = half * 2 - (i % 2 ? 1 : 0) + (i % 2 ? 2 : 0) - (i % 2 ? 1 : 0); put(a, y + b, wide, 1, body); if (b < j * 0.45) put(a + 1, y + b, Math.max(1, wide >> 2), 1, light); if (b > j * 0.6) put(a + 1, y + b, wide - 1, 1, dark); else put(a + wide - 2, y + b, 2, 1, dark); } };
        paint(put, ball, at);
        const out = grid.map(row => row.slice());
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (grid[y][x] === '.' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => (at(x + a, y + b) || '.') !== '.')) out[y][x] = line;
        return out.map(row => row.join(''));
    }
    const both = frames => ({side: frames, front: frames, back: frames});
    const moving = () => !still.matches;
    const spotOf = (maze, t) => [(t % maze.W) * TILE, ((t / maze.W) | 0) * TILE];

    /* ---------- The Snow Globe ---------- */

    const SNOW = {k: '#16262f', W: '#f7fbf8', w: '#cfe0e2', b: '#9dbcc6', O: '#ff9a4a', o: '#c9642a', R: '#e0523c', r: '#a83436', e: '#16262f', T: '#8a5a3c', t: '#5f3a2a', G: '#4f8f62', g: '#2f6650', d: '#1f4740', Y: '#f5c85a'};
    /* Three balls and what belongs to them. Each shake puts them on top of each other in another order. */
    const lumpy = (order, step, back) => rows(16, 19, (put, ball) => {
        const parts = {head: 5, chest: 5, seat: 6}, wide = {head: 9, chest: 11, seat: 14};
        put(step ? 4 : 3, 17, 3, 1, 'T'); put(step ? 9 : 10, 17, 3, 1, 'T'); put(step ? 5 : 4, 16, 1, 2, 'T'); put(step ? 10 : 11, 16, 1, 2, 'T');
        let y = 1;
        for (const part of order) {
            const w = wide[part], x = (16 - w) >> 1;
            ball(x, y, w, parts[part], 'W', 'W', 'w');
            if (part === 'head' && !back) { put(x + 2, y + 1, 1, 2, 'e'); put(x + 6, y + 1, 1, 2, 'e'); put(x + 4, y + 2, 4, 1, 'O'); put(x + 4, y + 3, 1, 1, 'o'); }
            if (part === 'chest') { put(x, y, w, 1, 'R'); put(x + 1, y + 1, 2, 3, back ? 'w' : 'R'); put(x + 1, y + 3, 2, 1, back ? 'w' : 'r'); }
            if (part === 'seat' && !back) { put(7, y + 1, 2, 1, 'e'); put(7, y + 3, 2, 1, 'e'); }
            y += parts[part];
        }
    });
    const ORDERS = [['head', 'chest', 'seat'], ['seat', 'head', 'chest'], ['chest', 'seat', 'head']];
    ORDERS.forEach((order, n) => figures.add(n ? `lumpy${n}` : 'lumpy', {name: 'Lumpy', art: {side: [lumpy(order, 0), lumpy(order, 1)], front: [lumpy(order, 0), lumpy(order, 1)], back: [lumpy(order, 0, true), lumpy(order, 1, true)]}, colours: SNOW, tone: {L: '#ffffff', B: '#cfe0e2'}}));
    /* A plastic fir on a round foot with a price sticker under it. It hops, foot and all. */
    const fir = (step, back) => rows(16, 18, put => {
        const y = step ? 0 : 1;
        for (const [from, n] of [[1, 4], [4, 5], [8, 5]]) for (let j = 0; j < n; j++) { const half = 1 + j + (from > 4 ? 2 : from > 1 ? 1 : 0); put(8 - half, y + from + j, half * 2, 1, 'G'); put(8, y + from + j, half, 1, 'g'); if (j === n - 1) put(8 - half, y + from + j, half * 2, 1, 'd'); if (j < 2) put(8 - half, y + from + j, half + 1, 1, 'W'); }
        put(7, y, 2, 1, 'Y'); put(7, y + 13, 2, 1, 'T'); put(3, y + 14, 10, 2, 'W'); put(4, y + 16 - step, 8, 1, 'w');
        if (!back) { put(5, y + 7, 1, 2, 'e'); put(9, y + 7, 1, 2, 'e'); put(6, y + 10, 3, 1, 'e'); put(3, y + 10, 1, 1, 'R'); put(11, y + 11, 1, 1, 'Y'); }
    });
    figures.add('glue', {name: 'Glue', art: {side: [fir(0), fir(1)], front: [fir(0), fir(1)], back: [fir(0, true), fir(1, true)]}, colours: SNOW, tone: {L: '#f7fbf8', B: '#4f8f62'}});

    /* The Mitten: the cuff is a hat, the thumb is a trunk, and what is left of the hand is an elephant. It walks on its fingers. */
    const KNIT = {k: '#3a0f1c', R: '#d9433c', r: '#a82a38', L: '#ff8068', W: '#fff4e4', w: '#d9c3b4', i: '#220812', e: '#fff4e4', E: '#220812'}, KNIT2 = {k: '#1c1038', R: '#8a5cd0', r: '#5c3a98', L: '#b89cf0', W: '#ffe29a', w: '#cc9c50', i: '#140a28', e: '#fff4e4', E: '#140a28'};
    const ELEPHANT = [
        '....kkkkkkkkkkkk.............', '...kiiiiiiiiiiiik............', '..kWWwWWwWWwWWwWWk...........', '..kWWwWWwWWwWWwWWk...........', '..kWWwWWwWWwWWwWWk...........',
        '..kWWwWWwWWwWWwWWk...........', '...kwwwwwwwwwwwwk........kkk.', '...kRRRRRRRRRRRRRk......kRrrk', '..kLRRLLLLRRRRRRRRk.....kRkRk', '..kLRLRRRRLRRRWWRRRk....kkkRk',
        '.kLRLRRrRRRLRRWERRRRk....kRRk', '.kLRLRrRrRRLRRRRRRRRRkkkkRRk.', '.kLRLRRrRRRLRRRRRRkRRRRRRRrk.', '.kLRLRRRRRRLRRRRRRkkRRRRrrk..', '.kLRRLRRRRLRRwwRRRk.kkkkkk...',
        '.kLRRRLLLLRRRkwwRRk..........', '.kLRrRRRrRRRrRkkRk...........', '.kLRRRrRRRrRRRrRRk...........', '.kRRrRRRrRRRrRRRrk...........', '.kRRRRkkRRRRkkRRrk...........',
        '.kRRrRkkRrRRkkRRrk...........', '.kRRRk..kRRRk.kRrk...........', '.kkkkk..kkkkk.kkkk...........'
    ];
    const mitten = (step, tired) => rows(ELEPHANT[0].length, ELEPHANT.length, put => {
        ELEPHANT.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') put(x, y - (step && y < 18 ? -1 : 0), 1, 1, c); })); // the weight goes down on every other step
        if (tired) { put(14, 9 + step, 3, 2, 'R'); put(14, 10 + step, 3, 1, 'E'); }
    });
    skin.addBoss('mitten', {rows: mitten(0), colours: KNIT, second: KNIT2, whole: true});
    const mittens = skin.outfit(colours => [mitten(0), mitten(1), mitten(0, true)].map(one => sprite(one, colours)), KNIT, KNIT2);

    const NEEDLE = ['...kk....', '..kGGk...', '.kGGGgk..', 'kkGGgkk..', '.kGGGgk..', 'kGGGGGgk.', '.kkkkkk..', '...kk....', '.........'];
    skin.attacks.addThing('needle', NEEDLE, SNOW); skin.attacks.addLook('needle', skin.attacks.spikes('#1f4740', '#4f8f62', '#e6f6ea'));
    /* A crack in the glass: a white star with a dark edge. */
    skin.attacks.addLook('crack', [0, 1].map(n => painted(TILE, TILE, put => {
        const lines = n ? [[5, 0, 1, 10], [0, 5, 10, 1], [2, 2, 1, 1], [3, 3, 1, 1], [7, 7, 1, 1], [8, 8, 1, 1]] : [[4, 0, 1, 10], [0, 4, 10, 1], [7, 1, 1, 1], [6, 2, 1, 1], [2, 6, 1, 1], [1, 7, 1, 1], [3, 3, 3, 3]];
        for (const [x, y, w, h] of lines) put(x - 1, y - 1, w + 2, h + 2, '#16262f'); for (const [x, y, w, h] of lines) put(x, y, w, h, '#ffffff');
    })));

    street.FLOORS.globe = {base: '#133843', line: '#102f39', spot: '#19434e'};
    street.HOMES.globe = {roof: ['#e9f4f2', '#7fa9b2', '#9cc3c8', '#5c8791'], front: ['#a35c3a', '#6e3a2a', '#c47c4e'], door: ['#f7fbf8', '#d9433c', '#8a2434'], step: '#f0c25a', mat: ['#2f6650', '#1f4740', '#f7fbf8']};
    /* Moulded hedges. The snow lies on whichever side is down. */
    let downhill = DOWN;
    street.MATERIALS.globe = {
        rise: 5,
        front: (p, j) => j === 0 ? '#122e31' : !p.left || !p.right ? '#1c4642' : downhill === DOWN && j < 3 + (p.x * 5 % 7 < 3 ? 1 : 0) ? j === 1 ? '#c4d9dc' : '#f2f8f5' : (p.x * 3 + j * 5) % 7 < 2 ? '#38755a' : '#245249',
        top(p) {
            const near = [p.up, p.left, p.down, p.right][downhill], deep = 2 + Math.round(hash(downhill % 2 ? p.y >> 1 : p.x >> 1, downhill) * 2);
            if (near < deep && downhill !== DOWN) return near === deep - 1 ? '#c4d9dc' : '#f2f8f5';
            return !p.up || !p.left ? '#74b083' : p.down < 1 || p.right < 1 ? '#275a4c' : (p.x % 5 === 2 && p.y % 4 === 1) || (p.x % 5 === 4 && p.y % 4 === 3) ? '#5f9c70' : hash(p.x, p.y) > 0.93 ? '#2c6350' : '#3a7a5c';
        }
    };

    /* own: {name, turned(d)} for a place that is shaken but is no globe: its material, told which side is down. */
    looks.globe = function (stage, maze, colours, own) {
        const W = maze.W * TILE, H = maze.H * TILE, wide = W > H, house = (x, y) => Math.abs(x - maze.door % maze.W) < 3 && y <= ((maze.exit > maze.door ? maze.door : maze.door + 2 * maze.W) / maze.W | 0) && y > ((maze.exit > maze.door ? maze.door : maze.door + 2 * maze.W) / maze.W | 0) - 3;
        const solid = (x, y) => y >= 0 && y < maze.H && x >= 0 && x < maze.W && maze.rows[y][x] === '#' && !house(x, y), name = own?.name || 'globe';
        const a = W / 2, b = H / 2, bend = wide ? 2.7 : 3.4, out = (x, y) => Math.abs((x + 0.5 - a) / (a - 1)) ** bend + Math.abs((y + 0.5 - b) / (b - 1)) ** bend;
        const room = figures.canvasOf(W, H), glass = room.getContext('2d');
        // Outside the glass: a shelf at night, wallpaper above and wood below.
        if (!own) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const r = out(x, y); if (r < 1) continue;
            const rim = r < 1.045, edge = r < 1.02, wood = y > H * 0.72;
            glass.fillStyle = edge ? '#0d222a' : rim ? (x < a) === (y < b) && y < b ? '#f7fbf8' : '#86b7bf' : wood ? y % 7 === 0 ? '#3a1d1a' : (x + (y / 7 | 0) * 23) % 41 === 0 ? '#3a1d1a' : hash(x >> 3, y) > 0.8 ? '#6b3a2a' : '#5a2e24' : (Math.abs(x % 14 - 7) + Math.abs(y % 14 - 7)) % 7 === 3 ? '#4a3350' : '#33233c';
            glass.fillRect(x, y, 1, 1);
        }
        // What the window of the room leaves on the glass.
        glass.fillStyle = '#dff1ee'; if (!own) for (const [x, y, w, h] of wide ? [[24, 47, 2, 14], [27, 38, 2, 8], [30, 32, 2, 5]] : [[14, 46, 2, 14], [17, 38, 2, 7]]) if (!maze.floor[maze.id(x / TILE | 0, y / TILE | 0)]) glass.fillRect(x, y, w, h);
        const picture = d => { downhill = d; own?.turned(d); const board = street.createBoard(W, H); street.walls(board.put, solid, maze.W, maze.H, name, {tint: own ? null : stage.theme.primary}); const c = kit.picture(board); c.getContext('2d').drawImage(room, 0, 0); return c; };
        const walls = [];
        const ground = kit.picture((() => { const board = street.createBoard(W, H); street.floor(board.put, W, H, name); return board; })());
        const eye = own ? [] : giant(W, H), home = kit.picture(street.fixtures(maze, name, false));
        const [hx, hy] = [maze.door % maze.W * TILE + 5, (((maze.door / maze.W) | 0) - (maze.exit > maze.door ? 2 : 0)) * TILE];
        // The house has no roof but a globe, and in the globe is this maze.
        const dome = painted(44, 22, put => {
            for (let y = 0; y < 20; y++) for (let x = 0; x < 44; x++) { const r = Math.abs((x + 0.5 - 22) / 21) ** 2.6 + Math.abs((y + 0.5 - 10) / 10) ** 2.6; if (r < 1) put(x, y, 1, 1, r > 0.86 ? '#16262f' : r > 0.74 ? x < 22 && y < 10 ? '#ffffff' : '#7fa9b2' : '#0e2a33'); }
            put(1, 17, 42, 5, '#16262f'); put(2, 18, 40, 3, '#a35c3a'); put(2, 18, 40, 1, '#e09a62');
        });
        const tiny = canvasOf(27, 14), map = tiny.getContext('2d'), image = map.createImageData(27, 14), dots = new Uint32Array(image.data.buffer), ink = c => { const [r, g, bl] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return (255 << 24 | bl << 16 | g << 8 | r) >>> 0; };
        const INKS = {wall: ink('#5f9c70'), floor: ink('#0e2a33'), coin: ink('#c9b28c'), you: ink('#ff5a48'), them: ink('#ffffff'), snow: ink('#dff1ee')};
        const FLAKES = 90, fx = new Float32Array(FLAKES), fy = new Float32Array(FLAKES), pace = new Float32Array(FLAKES);
        for (let i = 0; i < FLAKES; i++) { fx[i] = hash(i, 1) * W; fy[i] = hash(i, 2) * H; pace[i] = 0.5 + hash(i, 3); }
        const came = new Int16Array(maze.N).fill(-1); let last = 0, shakes = 0;

        function minimap(c, game, time) {
            const pac = game.pac, from = wide ? 1 : Math.max(0, Math.min(maze.H - 14, ((pac.t / maze.W) | 0) - 7)), left = (27 - maze.W) >> 1, stirred = game.globe.since < 1.5;
            dots.fill(INKS.floor);
            for (let y = 0; y < 14; y++) for (let x = 0; x < maze.W; x++) {
                const t = (y + from) * maze.W + x;
                dots[y * 27 + x + left] = maze.floor[t] ? game.pellets[t] ? INKS.coin : INKS.floor : INKS.wall;
            }
            const mark = (t, colour) => { const y = ((t / maze.W) | 0) - from; if (y >= 0 && y < 14) dots[y * 27 + t % maze.W + left] = colour; };
            for (const g of game.ghosts) if (g.state === 'hunt') mark(g.t, INKS.them);
            mark(pac.t, INKS.you);
            if (stirred) for (let k = 0; k < 18; k++) dots[((hash(k, 5) * 14 + (moving() ? time * 9 : 0)) % 14 | 0) * 27 + (hash(k, 6) * 27 | 0)] = INKS.snow;
            map.putImageData(image, 0, 0);
            c.drawImage(dome, hx - 22, hy - 5); c.drawImage(tiny, hx - 13, hy - 2);
        }
        function snow(c, game, time) {
            const {globe} = game, dt = moving() ? Math.min(0.05, Math.max(0, time - last)) : 0, d = globe.warned ? globe.next : globe.down, storm = globe.since < 0.9 ? 95 : globe.warned ? 26 : 7;
            last = time;
            for (let i = 0; i < FLAKES; i++) {
                const v = storm * pace[i] * dt;
                fx[i] = (fx[i] + DX[d] * v + Math.sin(time * 1.3 + i) * dt * 4 + W) % W; fy[i] = (fy[i] + DY[d] * v + Math.cos(time * 1.1 + i) * dt * 4 + H) % H;
                const x = Math.floor(fx[i]), y = Math.floor(fy[i]);
                if (out(x, y) > 0.97) continue;
                c.fillStyle = i % 3 ? '#cfe0e2' : '#ffffff'; c.fillRect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2);
            }
        }
        /* Three arrows on the side that is about to be down. They fill up one after the other. */
        function sign(c, game) {
            const {globe} = game; if (!globe.warned) return;
            const d = globe.next, full = Math.min(3, Math.floor((1 - globe.left / 2) * 4)), x = d === LEFT ? 5 : d === RIGHT ? W - 6 : W >> 1, y = d === UP ? 5 : d === DOWN ? H - 6 : H >> 1;
            for (let k = -1; k <= 1; k++) {
                const px = x + (d % 2 ? 0 : k * 13), py = y + (d % 2 ? k * 13 : 0), lit = k + 1 < full;
                for (const [grow, colour] of [[1, '#16262f'], [0, lit ? '#ff6a4a' : '#e9f4f2']]) for (let j = 0; j < 4; j++) {
                    const half = 3 - j + grow, along = j - 1; c.fillStyle = colour;
                    if (d % 2) c.fillRect(px + (d === RIGHT ? along : -along) - (grow ? 1 : 0), py - half, 1 + grow * 2, half * 2 + 1); else c.fillRect(px - half, py + (d === DOWN ? along : -along) - (grow ? 1 : 0), half * 2 + 1, 1 + grow * 2);
                }
            }
        }
        return {
            ownWalls: true,
            back(c, game, time) {
                const {globe} = game, d = globe.down;
                c.drawImage(ground, 0, 0);
                if (!own && shakes % 3 === 2 && globe.since < 4.5) c.drawImage(eye[globe.since < 0.25 || globe.since > 4.2 ? 0 : 1], 0, 0); // somebody looks in to see how it went
                c.drawImage(walls[d] || (walls[d] = picture(d)), 0, 0);
                c.drawImage(home, 0, 0); if (!own) minimap(c, game, time);
            },
            /* Coins on their way are drawn where they are, not where they will be. */
            dots(c, game, time) {
                const {globe, pellets} = game, k = Math.min(1, globe.since / 0.32), sliding = k < 1 && moving(), part = k * k;
                if (sliding) for (let i = 0; i < globe.moves; i++) came[globe.to[i]] = globe.from[i];
                for (let t = 0; t < maze.N; t++) {
                    if (!pellets[t]) continue;
                    let [x, y] = spotOf(maze, t);
                    if (pellets[t] === 2) { c.drawImage(figures.token[moving() ? figures.glint(time, t) : 0], x, y - 1); continue; }
                    if (sliding && came[t] >= 0) { const [u, v] = spotOf(maze, came[t]); x = Math.round(u + (x - u) * part); y = Math.round(v + (y - v) * part); }
                    figures.lay(c, t, x, y);
                }
                if (sliding) for (let i = 0; i < globe.moves; i++) came[globe.to[i]] = -1;
            },
            front(c, game, pac, time) { snow(c, game, time); sign(c, game); },
            hear(event) { if (event.type === 'shake') shakes++; },
            ghost(c, place, g, game, at, time) {
                if (g.state === 'eyes') return false;
                if (g.kind.key === 'lumpy' && !g.scared && g.order) { place(figures.of(`lumpy${g.order}`).walk[g.d][moving() ? Math.floor(time * 7) % 2 : 0], at); return true; }
                if (g.kind.key !== 'mitten' || g.scared) return false;
                const dizzy = g.tumble || g.daze > 0 || (g.stun > 0 && g.flee <= 0);
                place(mittens()[dizzy ? 2 : moving() ? Math.floor(time * 5) % 2 : 0], at, 0, -4);
                if (dizzy) for (let k = 0; k < 3; k++) { const turn = (moving() ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffd93d' : '#ffffff', 2), at, Math.round(Math.cos(turn) * 11), -17 + Math.round(Math.sin(turn) * 2)); }
                return true;
            }
        };
    };
    /* An eye as large as the globe, behind it: two pictures, half open and open, a shade lighter than the water. */
    function giant(W, H) {
        return [0.45, 1].map(open => painted(W, H, put => {
            const a = W / 2, b = H / 2, long = W * 0.47, tall = Math.min(H * 0.4, W * 0.3) * open, iris = Math.min(W, H) * 0.27;
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const u = (x + 0.5 - a) / long, lid = tall * (1 - u * u), v = y + 0.5 - b, r = Math.hypot(x + 0.5 - a, v);
                if (Math.abs(u) >= 1 || Math.abs(v) > lid) continue;
                put(x, y, 1, 1, Math.abs(v) > lid - 2 ? '#0a2028' : Math.hypot(x - a + iris * 0.3, v + iris * 0.3) < iris * 0.13 ? '#c9ecea' : r < iris * 0.42 ? '#071a21' : r < iris ? r > iris - 2 ? '#0c2830' : Math.abs(Math.sin(Math.atan2(v, x - a) * 14)) < 0.35 ? '#4b8f8a' : '#357873' : (x + y) % 9 === 0 ? '#5d8f95' : '#4d7f87');
            }
        }));
    }

    /* ---------- Other People's Shoes ---------- */

    const HALL = {k: '#241018', R: '#b5443c', r: '#7c2830', L: '#ec8a6a', W: '#fff4e0', w: '#d8c4ac', Y: '#f5c23c', y: '#b88324', H: '#fff0a4', i: '#12080e', e: '#ffe9a8', B: '#7d4a2c', b: '#523020', C: '#a8683c', P: '#ff8ea0', p: '#c9506c', S: '#c9d0de', G: '#5c8f6a'};
    const HALL2 = {...HALL, k: '#0e1428', B: '#3468a8', b: '#1c3c68', C: '#74a8e0', P: '#ffb45a', p: '#c8742c', y: '#a8705c', i: '#080c18'}; // The Left One's Sunday leather
    /* Two slippers, one step apart. Something looks out of them. */
    const slippers = (step, back) => rows(17, 10, put => {
        for (const [x, up] of [[1, step ? 2 : 0], [9, step ? 0 : 2]]) {
            const y = 2 - up + 1;
            put(x + 1, y, 5, 1, 'W'); put(x, y + 1, 7, 2, 'W'); put(x + 1, y + 1, 5, 2, 'i'); if (!back) { put(x + 2, y + 1, 1, 1, 'e'); put(x + 4, y + 1, 1, 1, 'e'); }
            put(x, y + 3, 7, 3, 'R'); put(x + 1, y + 3, 1, 3, 'L'); put(x + 3, y + 3, 1, 3, 'r'); put(x + 5, y + 3, 1, 3, 'r'); put(x, y + 4, 7, 1, 'r'); put(x + 1, y + 6, 5, 1, 'w');
        }
    });
    figures.add('shuffle', {name: 'Shuffle', art: {side: [slippers(0), slippers(1)], front: [slippers(0), slippers(1)], back: [slippers(0, true), slippers(1, true)]}, colours: HALL, tone: {L: '#fff4e0', B: '#b5443c'}});
    /* Rubber boots, full of rain. */
    const boots = (step, back) => rows(17, 16, put => {
        for (const [x, up] of [[1, step ? 2 : 0], [9, step ? 0 : 2]]) {
            const y = 2 - up + 1;
            put(x, y, 5, 10, 'Y'); put(x, y, 1, 10, 'H'); put(x + 4, y, 1, 10, 'y'); put(x, y, 5, 2, 'i'); put(x + 1, y, 3, 1, 'S'); put(x, y + 2, 5, 1, 'W');
            put(x, y + 8, 7, 3, 'Y'); put(x + 5, y + 8, 2, 1, 'H'); put(x, y + 11, 7, 1, 'y'); if (!back) { put(x + 1, y + 5, 1, 2, 'k'); put(x + 3, y + 5, 1, 2, 'k'); }
        }
    });
    figures.add('puddles', {name: 'Puddles', art: {side: [boots(0), boots(1)], front: [boots(0), boots(1)], back: [boots(0, true), boots(1, true)]}, colours: HALL, tone: {L: '#fff0a4', B: '#f5c23c'}});
    /* The Left One: an old lace-up. Its sole has come off in front, and that is a mouth, with nails for teeth. */
    const shoe = (open, eyes) => rows(30, 25, put => {
        const jaw = open ? 3 : 1;
        put(3, 2, 11, 6, 'B'); put(3, 2, 2, 14, 'C'); put(3, 7, 14, 9, 'B'); put(15, 9, 5, 7, 'B'); put(19, 11, 5, 5, 'B'); put(23, 12, 4, 4, 'B'); put(24, 12, 2, 1, 'C'); put(3, 15, 24, 1, 'b'); put(4, 1, 9, 2, 'i');
        put(10, 0, 5, 7, 'C'); put(11, 0, 3, 6, 'P'); // the tongue one expects
        for (let n = 0; n < 4; n++) { put(12 + n * 3, 5 + n * 2, 4, 1, 'W'); put(13 + n * 3, 6 + n * 2, 1, 1, 'w'); } put(17, 3, 3, 1, 'W'); put(19, 4, 1, 3, 'W');
        put(3, 16, 9, 3 + (jaw > 1 ? 1 : 0), 'y'); put(3, 16, 9, 1, 'w'); put(11, 16, 17, jaw + 1, 'i');
        for (let x = 13; x < 27; x += 3) put(x, 16, 1, 1 + (jaw > 1 ? 1 : 0), 'S');
        for (let x = 11; x < 28; x++) { const y = 17 + (x > 14 ? jaw : jaw - 1); put(x, y, 1, 2, 'y'); put(x, y, 1, 1, 'w'); }
        if (open) { put(18, 18, 11, 2, 'P'); put(26, 19, 3, 4, 'P'); put(28, 19, 1, 4, 'p'); put(19, 19, 7, 1, 'p'); } // and the one one does not
        for (const x of [16, 21]) { const y = x === 16 ? 9 : 11; if (eyes === 'shut') put(x - 1, y + 1, 4, 1, 'k'); else { put(x - 1, y - 1, 4, 4, 'W'); put(x + 1, y, 2, 2, 'k'); } }
        put(5, 20, 4, 2, 'b'); put(5, 22, 5, 1, 'b');
    });
    skin.addBoss('leftone', {rows: shoe(true), colours: HALL, second: HALL2, whole: true});
    const leftOne = skin.outfit(colours => [shoe(false), shoe(true), shoe(true, 'shut')].map(one => { const c = sprite(one, colours); return [c, figures.mirrored(c)]; }), HALL, HALL2);
    skin.attacks.addThing('tin', ['..kkkkk..', '.kSWSSSk.', 'kkkkkkkkk', 'kRRWWRRrk', 'kRWkkWRrk', 'kRRWWRRrk', 'kkkkkkkkk', '.kSSSSSk.', '..kkkkk..'], HALL); // shoe polish
    skin.attacks.addLook('lace', [0, 1].map(n => painted(TILE, TILE, put => { for (let x = 0; x < TILE; x++) { const y = 4 + Math.round(Math.sin((x + n * 5) / 10 * Math.PI * 2) * 2.4); put(x, y - 1, 1, 4, '#241018'); } for (let x = 0; x < TILE; x++) { const y = 4 + Math.round(Math.sin((x + n * 5) / 10 * Math.PI * 2) * 2.4); put(x, y, 1, 2, x % 3 ? '#fff4e0' : '#e0a83c'); } })));

    /* What the coins are to the one whose shoes these are. You have been picking up their things. */
    const LOST = {
        chaser: ['..kkkk.', '.kxxOxk', 'kxOYOxk', 'kxxOYOk', 'kkxxxkk', '.kkkkk.'], ambusher: ['...k...', '..kLk..', '.kLBBk.', 'kLBBBnk', 'kBBBBnk', '.kkkkk.'], flanker: ['.kkkkk.', 'kEWWEEk', 'kEEWWEk', 'kWEEWWk', 'kWWEEWk', '.kkkkk.'],
        shy: ['...kGk.', '..kGk..', '.kkkkk.', 'kPEEEEk', 'kEEEEDk', '.kkkkk.'], shuffle: ['.kkkk..', '.kEEk..', '.kWWk..', '.kWWkkk', '.kWWWWk', '.kkkkkk'], puddles: ['.kk.kk.', 'kWkkWkk', 'kGGGGGk', 'kGgggGk', '.kGGGk.', '..kkk..'],
        leftone: ['.kkk...', 'kCCk...', 'kCCWkk.', 'kCCCCCk', 'kYYYYYk', 'kkkkkkk']
    };
    const THEIRS = {k: '#1c0a10', x: '#7a5a4e', O: '#ff7a2a', Y: '#ffd35c', L: '#e4f8ff', B: '#5fb4ea', n: '#2f78b8', E: '#e2414d', W: '#ffffff', G: '#6cc45e', g: '#d8f5c0', P: '#ffb0b8', D: '#9a2436', C: '#a8683c'};
    const lost = Object.fromEntries(Object.entries(LOST).map(([key, art]) => [key, sprite(art, THEIRS)]));
    /* And this is the purse, as they have always seen it. */
    const FEAR = {...cast.LEATHER, T: '#fff8dc', x: '#ffe14d'};
    const maw = step => rows(20, 21, (put, ball) => {
        const up = step ? 0 : 2;
        put(2, up, 16, 3, 'G'); put(2, up, 16, 1, 'g'); put(9, up - 1, 2, 2, 'g'); put(2, up + 3, 16, 7 - up, 'i'); for (let x = 3; x < 17; x += 3) { put(x, up + 3, 2, 2, 'T'); put(x, up + 5, 1, 1, 'T'); put(x + 1, 7, 2, 2, 'T'); put(x + 1, 6, 1, 1, 'T'); }
        put(1, 9, 18, 2, 'G'); put(1, 10, 18, 1, 'o'); put(1, 11, 18, 6, 'R'); put(1, 11, 2, 6, 'L'); put(16, 11, 3, 6, 'D'); put(2, 16, 16, 1, 'D');
        put(4, 12, 4, 2, 'x'); put(12, 12, 4, 2, 'x'); put(6, 12, 1, 2, 'k'); put(13, 12, 1, 2, 'k'); put(4, 11, 2, 1, 'd'); put(14, 11, 2, 1, 'd'); for (let x = 4; x < 16; x += 2) put(x, 15, 1, 1, 's');
        for (const x of [4, 12]) { const lift = (x === 4) === !!step ? 1 : 0; put(x, 17, 3, 2 - lift, 'C'); put(x, 19 - lift, 4, 1, 'b'); }
    });
    const monster = [0, 1].map(step => figures.standing(maw(step), FEAR));

    street.HOMES.shoes = {roof: ['#e9b0a0', '#8a3f34', '#763229', '#54231f'], front: ['#e8d0a0', '#b0905c', '#f7e6c0'], door: ['#8fc49a', '#3f7a55', '#25503a'], step: '#f7e6c0', mat: ['#b88324', '#8a5f18', '#fff0a4']};
    const PAIRS = [['#c9403c', '#7c2830'], ['#f5c23c', '#b88324'], ['#5c8f6a', '#35543f'], ['#4b8fe0', '#2c5aa0'], ['#fff4e0', '#b8a48c'], ['#1d1420', '#5a4a62'], ['#ff8ea0', '#c9506c']];
    const SIDE = ['XX......', 'XXX.....', 'XXXXXXX.', 'oooooooo'], HEEL = ['..XX....', 'XXXXX...', 'oXXXXXXX', 'o....ooo'];
    street.MATERIALS.shoes = { // racks: whoever lives here has left theirs outside
        rise: 6,
        front(p, j) {
            const x = p.x % 10, n = hash(Math.floor(p.x / 10), p.y);
            if (j === 5) return '#e8c070'; if (j === 0) return '#4a2a18'; if (x === 0 || !p.left || !p.right) return '#7d4a2c';
            const mark = (n > 0.7 ? HEEL : SIDE)[4 - j][x - 1], pair = PAIRS[Math.floor(n * 97) % PAIRS.length];
            return n < 0.14 || !mark || mark === '.' ? '#1c0d10' : mark === 'o' ? pair[1] : pair[0];
        },
        top: p => !p.up || !p.left ? '#f0d08a' : p.down < 1 || p.right < 1 ? '#86602a' : p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2 ? '#c99a48' : (p.x + (p.y / 6 | 0) * 13) % 31 === 0 || p.y % 6 === 0 ? '#93692e' : hash(p.x >> 2, p.y) > 0.86 ? '#bd8f42' : '#ad7f38'
    };
    looks.shoes = function (stage, maze) {
        const W = maze.W * TILE, H = maze.H * TILE, ground = painted(W, H, put => { // the runner in the hall, worn in the middle
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.abs(x % 10 - 5) + Math.abs(y % 10 - 5); put(x, y, 1, 1, a === 0 ? '#7a4a2c' : a === 4 ? '#4d2028' : a > 7 ? '#2c1018' : '#3a161e'); }
        });
        const bar = (c, x, y, part) => { const w = 14, on = Math.max(0, Math.round((w - 2) * Math.min(1, part))); c.fillStyle = '#241018'; c.fillRect(x - 7, y, w, 4); c.fillStyle = '#7c5a3c'; c.fillRect(x - 6, y + 1, w - 2, 2); c.fillStyle = part < 0.3 ? '#ff8a5a' : '#fff0a4'; c.fillRect(x - 6, y + 1, on, 2); };
        const middle = at => [Math.round((at.x + 0.5) * TILE), Math.round((at.y + 0.5) * TILE)];
        return {
            back(c) { c.drawImage(ground, 0, 0); },
            dots(c, game, time) {
                const {shoes} = game, seen = shoes.on && lost[game.ghosts[shoes.i].kind.key];
                for (let t = 0; t < maze.N; t++) {
                    if (!game.pellets[t]) continue;
                    const [x, y] = spotOf(maze, t);
                    if (game.pellets[t] === 2) c.drawImage(figures.token[moving() ? figures.glint(time, t) : 0], x, y - 1);
                    else if (seen) c.drawImage(seen, x + 2, y + 2);
                    else figures.lay(c, t, x, y);
                }
            },
            runner(c, place, game, at, time) {
                if (!game.shoes.on || game.state !== 'play') return false;
                place(monster[moving() ? Math.floor(time * 7) % 2 : 0], at);
                return true;
            },
            ghost(c, place, g, game, at, time) {
                if (g.state === 'eyes' || g.kind.key !== 'leftone' || g.scared) return false;
                const dizzy = g.daze > 0 || g.stun > 0 && g.flee <= 0 && !g.worn, frame = moving() ? Math.floor(time * 5) % 2 : 0, left = g.d === LEFT ? 1 : 0;
                place(leftOne()[dizzy ? 2 : g.away ? 1 : frame][left], at, 0, -5 - frame);
                return true;
            },
            /* An arrow, and how long the shoes will hold. */
            front(c, game, pac, time) {
                const {shoes} = game; if (!shoes.on || game.state !== 'play') return;
                const g = game.ghosts[shoes.i], [x, y] = middle(game.position(g)), top = Math.max(9, y - (g.boss ? 27 : 20)), hop = moving() ? Math.floor(time * 4) % 2 : 0;
                bar(c, x, top, shoes.left / shoes.time);
                for (const [grow, colour] of [[1, '#241018'], [0, '#ffffff']]) { c.fillStyle = colour; for (let j = 0; j < 4; j++) c.fillRect(x - 4 + j - grow, top - 7 - hop + j - grow + 1, (4 - j) * 2 + grow * 2, 1 + grow * 2 - (grow && j < 3 ? 1 : 0)); }
            }
        };
    };

    /* ---------- The Fun House ---------- */

    const FAIR = {k: '#1c1226', R: '#d93a68', r: '#94204a', L: '#ff94ac', W: '#fff6e0', w: '#dcc8b4', T: '#38a89c', t: '#1d6a68', c: '#a8f0dc', Y: '#ffca4a', y: '#c08422', H: '#fff2b0', e: '#1c1226', B: '#a8683c', b: '#6b3c28', S: '#f2b890', s: '#c9805c', i: '#0f0816', n: '#d09a64'};
    const FAIR2 = {...FAIR, Y: '#8fd0e8', H: '#dcf8ff', y: '#4f8fb0', B: '#6a54b0', b: '#382c6c', R: '#ffca4a', L: '#fff2b0', r: '#b85c34', T: '#e87a9c', t: '#94405c', c: '#ffc4d0', n: '#c0a0e0'}; // This Tall, repainted for the winter season
    /* Longshanks: hat, coat, and then a great deal of trousers. */
    const stilts = (step, back) => rows(16, 29, put => {
        put(5, 1, 6, 4, 'r'); put(5, 1, 2, 4, 'R'); put(3, 5, 10, 1, 'R'); put(5, 4, 6, 1, 'Y'); put(5, 6, 6, 4, back ? 'B' : 'S'); put(10, 6, 1, 4, back ? 'b' : 's');
        if (!back) { put(6, 7, 1, 2, 'e'); put(9, 7, 1, 2, 'e'); put(6, 9, 4, 1, 'W'); }
        put(3, 10, 10, 5, 'T'); put(3, 10, 2, 5, 'c'); put(11, 10, 2, 5, 't'); if (!back) { put(8, 11, 1, 1, 'Y'); put(8, 13, 1, 1, 'Y'); }
        const legs = step ? [[4, 6], [10, 8]] : [[5, 3], [9, 11]];
        for (const [from, to] of legs) for (let j = 0; j < 12; j++) { const x = Math.round(from + (to - from) * j / 11); put(x, 15 + j, 2, 1, (j >> 1) % 2 ? 'W' : 'R'); if (j === 11) put(x, 27, 3, 1, 'B'); }
    });
    figures.add('stilts', {name: 'Longshanks', art: {side: [stilts(0), stilts(1)], front: [stilts(0), stilts(1)], back: [stilts(0, true), stilts(1, true)]}, colours: FAIR, tone: {L: '#fff6e0', B: '#38a89c'}});
    /* Surprise: a box that cannot keep its lid shut. */
    const box = (step, back) => rows(18, 18, put => {
        const up = step ? 5 : 0, y = 6;
        if (up) { for (let j = 0; j < 4; j++) put(6 + (j % 2), y - 1 + j - 1, 5, 1, j % 2 ? 'w' : 'k'); put(5, 0, 7, 5, 'Y'); put(5, 0, 2, 5, 'H'); put(11, 1, 1, 4, 'y'); if (!back) { put(7, 1, 1, 2, 'e'); put(10, 1, 1, 2, 'e'); put(7, 3, 4, 1, 'r'); } }
        put(2, y + (up ? 1 : 0), 13, 2, 'R'); if (!up && !back) { put(4, y + 2, 9, 1, 'i'); put(6, y + 2, 1, 1, 'Y'); put(10, y + 2, 1, 1, 'Y'); }
        put(2, y + 3, 13, 7, 'T'); put(2, y + 3, 1, 7, 'c'); put(14, y + 3, 1, 7, 't'); put(2, y + 9, 13, 1, 't');
        put(8, y + 4, 1, 5, 'Y'); put(6, y + 6, 5, 1, 'Y'); put(7, y + 5, 3, 3, 'Y'); put(15, y + 5, 2, 1, 'B'); put(16, y + 3 + (up ? 2 : 0), 1, 2, 'R');
        put(step ? 3 : 4, 16, 3, 1, 'B'); put(step ? 11 : 10, 16, 3, 1, 'B');
    });
    figures.add('jack', {name: 'Surprise', art: {side: [box(0), box(1)], front: [box(0), box(1)], back: [box(0, true), box(1, true)]}, colours: FAIR, tone: {L: '#fff2b0', B: '#38a89c'}});
    /* This Tall: a height board from a fairground, sawn out in the shape of a giraffe. Its neck has as many planks as it has left, and a red slat measures. */
    const sign = (boards, step, face) => rows(32, 20 + boards * 5, put => {
        const spots = (list, c) => { for (const [x, y, w = 1, h = 1] of list) put(x, y, w, h, c); };
        /* two horns, an ear, and a head in profile; the muzzle is a piece of its own, screwed on */
        spots([[9, 0, 3, 2], [14, 0, 3, 2]], 'b'); spots([[9, 0], [14, 0]], 'B'); spots([[10, 2, 1, 3], [15, 2, 1, 3]], 'y'); spots([[2, 5, 6, 2], [3, 7, 5, 1], [1, 4, 3, 1]], 'Y'); spots([[3, 5, 4, 1]], 'n'); spots([[4, 7, 4, 1]], 'y');
        put(8, 4, 10, 1, 'H'); put(7, 5, 13, 9, 'Y'); put(7, 13, 11, 4, 'Y'); put(7, 5, 1, 12, 'H'); put(17, 14, 1, 3, 'y'); spots([[8, 6, 3, 3], [9, 11, 4, 2], [15, 4, 3, 1]], 'B'); spots([[10, 8], [12, 12]], 'b');
        put(19, 7, 8, 8, 'W'); put(27, 9, 1, 5, 'W'); put(19, 7, 8, 1, 'H'); put(20, 14, 7, 1, 'w'); put(19, 7, 1, 8, 'w'); put(25, 9, 1, 1, 'b'); put(21, 12, 7, 1, 'b'); put(21, 11, 1, 1, 'b'); spots([[20, 8], [20, 14]], 'b'); // it says nothing: it only measures
        if (face === 'dizzy') { put(13, 6, 5, 5, 'W'); spots([[13, 6], [14, 7], [15, 8], [16, 9], [17, 10], [17, 6], [16, 7], [14, 9], [13, 10]], 'i'); }
        else { put(13, 7, 5, 1, 'i'); put(12, 6, 1, 1, 'i'); put(18, 6, 1, 1, 'i'); put(13, 8, 5, 2, 'W'); put(14 + (step ? 1 : 0), 8, 2, 2, 't'); put(13, 10, 5, 1, 'y'); } // painted on, with lashes, and not very interested
        for (let n = 0; n < boards; n++) { const y = 17 + n * 5, x = 7 + (n % 2); put(x, y, 11, 5, 'Y'); put(x, y, 11, 1, 'H'); put(x + 10, y + 1, 1, 4, 'y'); put(x, y + 4, 11, 1, 'y');
            spots(n % 2 ? [[x + 6, y + 1, 3, 2], [x + 7, y + 3, 2, 1]] : [[x + 5, y + 2, 4, 2], [x + 6, y + 1, 2, 1]], 'B'); put(x, y, 4, 5, 'W'); put(x + 3, y, 1, 5, 'w'); put(x, y + 1, 1, 1, 'k'); put(x, y + 2, 3, 1, 'r'); put(x, y + 4, 1, 1, 'k'); put(x + 9, y + 1, 1, 1, 'b'); } // a ruler runs down the neck
        put(18, 17, 9, 2, 'n'); put(18, 18, 9, 1, 'b'); put(27, 15, 2, 6, 'R'); put(27, 15, 1, 6, 'L'); // you must be this tall
        const foot = 17 + boards * 5; put(4, foot, 18, 1, 'c'); put(4, foot + 1, 18, 1, 't'); for (const x of [5, 18]) { put(x, foot + 1, 3, 2, 'r'); put(x + (step ? 2 : 0), foot + 1, 1, 1, 'L'); } // on little wheels
    });
    skin.addBoss('thistall', {rows: sign(2, 0), colours: FAIR, second: FAIR2, whole: true});
    const TALL = skin.outfit(colours => [1, 2, 3, 4, 5].map(n => ({walk: [0, 1].map(step => sprite(sign(n - 1, step), colours)), dizzy: sprite(sign(n - 1, 0, 'dizzy'), colours), foil: skin.foiled(sign(n - 1, 0), colours)})), FAIR, FAIR2);
    skin.attacks.addThing('pie', ['.........', '..kkkkk..', '.kWWWWWk.', 'kWLWWWWWk', 'kWWWWRWWk', 'kYYYYYYyk', '.kyyyyyk.', '..kkkkk..', '.........'], FAIR); skin.attacks.addLook('pie', skin.attacks.swirl('#dcc8b4', '#ff94ac', '#ffffff'));
    skin.attacks.addLook('tape', [0, 1].map(() => painted(TILE, TILE, put => { put(0, 1, TILE, 8, '#1c1226'); put(0, 2, TILE, 6, '#ffca4a'); put(0, 2, TILE, 1, '#fff2b0'); for (let x = 1; x < TILE; x += 2) put(x, 5 - (x % 4 === 1 ? 1 : 0), 1, x % 4 === 1 ? 4 : 3, '#1c1226'); })));
    skin.attacks.addLook('broom', [0, 1].map(n => painted(TILE, TILE, put => { for (let x = 0; x < TILE; x++) { put(x, 1 + (x + n) % 3, 1, 8 - (x + n) % 2, '#1c1226'); put(x, 2 + (x + n) % 3, 1, 5, x % 3 ? '#e0b060' : '#a8683c'); } put(0, 4, TILE, 1, '#d93a68'); })));

    /* The purse at any size: the same leather, the same brass, drawn anew and never enlarged. */
    const bag = (w, h, view, step) => rows(w + 2, h + 2, put => {
        const legs = Math.max(2, Math.round(h * 0.17)), brass = Math.max(2, Math.round(h * 0.24)), top = 1 + (step === 2 ? 0 : 1), body = h - legs, side = view === 'side' ? 1 : 0, eye = Math.max(1, Math.round(h * 0.14)), thick = Math.max(1, w >> 3);
        put(1, brass, w, body - brass + 1, 'R'); put(1, brass, thick, body - brass + 1, 'L'); put(w + 1 - thick, brass, thick, body - brass + 1, 'D'); put(1, body, w, 1, 'D');
        put(1, top, w, brass - top + 1, 'G'); put(2, top, w - 2, 1, 'g'); if (h > 12) { put(1, brass, w, 1, 'o'); put((w >> 1) - 1, top - 1, 2, 2, 'g'); put((w >> 1) + 2, top - 1, 2, 2, 'g'); }
        if (view === 'back') { if (h > 12) { put((w >> 1) - 3, brass + 3, 8, 6, 's'); put((w >> 1) - 2, brass + 4, 6, 4, 'P'); } }
        else { const y = brass + Math.max(1, Math.round(h * 0.1)); put(1 + Math.round(w * (side ? 0.42 : 0.24)), y, thick, eye + 1, 'e'); put(1 + Math.round(w * (side ? 0.74 : 0.62)), y, thick, eye + 1, 'e'); }
        if (h > 12) for (let x = 3; x < w; x += 3) put(x, body - 2, 1, 1, 's');
        const wide = Math.max(1, Math.round(w * 0.2));
        [Math.round(w * 0.2), Math.round(w * 0.62)].forEach((x, n) => { const lift = step % 2 && (n === 0) === (step === 1) ? 1 : 0; put(1 + x, body + 1, wide, legs - lift, 'C'); put(1 + x, h - lift, wide + 1, 1, 'b'); });
    });
    const sizes = {}, bags = (w, h) => sizes[`${w} ${h}`] || (sizes[`${w} ${h}`] = ['back', 'side', 'front', 'side'].map((view, d) => [0, 1, 2, 3].map(step => { const c = figures.standing(bag(w, h, view, step), cast.LEATHER); return d === LEFT ? figures.mirrored(c) : c; })));

    street.HOMES.fun = {roof: ['#fff6e0', '#d93a68', '#c02e5a', '#fff6e0'], front: ['#fff0d0', '#d8b898', '#ffffff'], door: ['#a8f0dc', '#38a89c', '#1d6a68'], step: '#ffca4a', mat: ['#38a89c', '#1d6a68', '#fff2b0']};
    street.MATERIALS.fun = {
        rise: 6,
        front: (p, j) => j === 5 ? p.x % 6 < 2 ? '#fff2b0' : '#a8602c' : j === 0 ? '#4a1430' : !p.left || !p.right ? '#6b1f3c' : p.x % 8 < 4 ? p.x % 8 === 0 ? '#fff6e0' : '#ecd8bc' : p.x % 8 === 4 ? '#e2527c' : '#b8305a',
        top(p) { const a = p.x % 20 - 10, b = p.y % 20 - 10; return !p.up || !p.left ? '#8fe0d0' : p.down < 1 || p.right < 1 ? '#154a4c' : p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2 ? '#2c8a82' : Math.abs(a) + Math.abs(b) < 2 ? '#ffca4a' : (Math.abs(a) + Math.abs(b)) % 10 === 9 ? '#2a7f78' : '#216e6a'; }
    };
    looks.fun = function (stage, maze) {
        const W = maze.W * TILE, H = maze.H * TILE, letter = (x, y) => maze.rows[y][x], down = maze.exit > maze.door, hx = maze.door % maze.W, hy = (maze.door / maze.W) | 0;
        const own = (x, y) => Math.abs(x - hx) < 3 && (down ? y <= hy && y > hy - 3 : y >= hy && y < hy + 3), solid = (x, y) => y >= 0 && y < maze.H && x >= 0 && x < maze.W && '#m'.includes(letter(x, y)) && !own(x, y);
        // A floor of black and plum tiles that somebody has pulled out of shape.
        const ground = painted(W, H, put => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = Math.floor((x + Math.sin(y / 23) * 7) / 7), v = Math.floor((y + Math.sin(x / 31) * 9) / 7); put(x, y, 1, 1, (u + v) % 2 ? '#2c1e40' : '#1d142c'); } });
        const board = street.createBoard(W, H); street.walls(board.put, solid, maze.W, maze.H, 'fun', {tint: stage.theme.primary}); dig(board.put); street.fixtures(maze, 'fun', false, board);
        const walls = kit.picture(board), spots = [], frames = [];
        // Mirrors hang where a wall is wide enough for one, and not next to each other.
        for (let k = 0; k < maze.N && spots.length < 8; k++) {
            const t = (k * 137) % maze.N, x = t % maze.W, y = (t / maze.W) | 0;
            for (const [w, h] of k % 2 ? [[3, 2], [2, 3]] : [[2, 3], [3, 2]]) {
                let free = y > 0 && y + h < maze.H && x > 0 && x + w < maze.W && spots.every(s => Math.abs(s.x / TILE - x - w / 2) + Math.abs(s.y / TILE - y - h / 2) > 6);
                for (let j = 0; free && j < h; j++) for (let i = 0; i < w; i++) if (!solid(x + i, y + j) || letter(x + i, y + j) === 'm') free = false;
                if (free) { spots.push({x: (x + w / 2) * TILE, y: (y + h / 2) * TILE - 1, wide: w > h}); break; }
            }
        }
        for (let t = 0; t < maze.N; t++) if ('st'.includes(letter(t % maze.W, (t / maze.W) | 0))) frames.push([t, letter(t % maze.W, (t / maze.W) | 0)]);
        /* Mouse holes: a passage under the boards, open to the eye, with a round door at each end. */
        function dig(put) {
            for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) {
                if (letter(x, y) !== 'm') continue;
                const px = x * TILE, py = y * TILE, across = letter(x - 1, y) !== '#' && letter(x + 1, y) !== '#';
                if (across) { put(px, py + 1, TILE, 8, '#8a5a3c'); put(px, py + 2, TILE, 6, '#120a1a'); put(px, py + 7, TILE, 1, '#2c1e40'); } else { put(px + 1, py, 8, TILE, '#8a5a3c'); put(px + 2, py, 6, TILE, '#120a1a'); put(px + 7, py, 1, TILE, '#2c1e40'); }
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    if ('#m'.includes(letter(x + dx, y + dy)) || across !== !!dx) continue;
                    if (dx) { const a = px + (dx > 0 ? 7 : -1); put(a, py - 1, 4, 11, '#1c1226'); put(a + 1, py, 2, 9, '#ffca4a'); put(a, py + 2, 4, 6, '#120a1a'); }
                    else { const b = py + (dy > 0 ? 6 : -3); put(px - 1, b, 12, 5, '#1c1226'); put(px, b + 1, 10, 3, '#ffca4a'); put(px + 2, b, 6, 5, '#120a1a'); }
                }
            }
        }
        const door = (kind, shut) => kit.shape(`fun${kind}${shut}`, 14, 22, c => {
            const tall = kind === 't', h = tall ? 21 : 10, top = 22 - h, put = (x, y, w, i, colour) => { c.fillStyle = colour; c.fillRect(x, y, w, i); }, [light, body] = tall ? ['#fff2b0', '#ffca4a'] : ['#ffb8c8', '#d93a68'];
            put(0, top, 14, h, '#1c1226'); put(1, top + 1, 12, h - 1, body); put(1, top + 1, 12, 1, light); put(1, top + 1, 1, h - 1, light); put(3, top + 3, 8, h - 3, '#1c1226');
            for (let y = top + 3; y < 22; y++) for (let x = 3; x < 11; x++) put(x, y, 1, 1, shut ? '#4a3a5c' : (x + y) % 7 < 2 ? '#e8fff8' : '#9ad8d0');
            if (shut) { put(3, top + 5, 8, 1, '#8a7a9c'); return; }
            const y = tall ? top + 6 : top + 4, points = tall ? [1, 3, 5] : [5, 3, 1]; points.forEach((w, j) => put(7 - ((w + 1) >> 1), y + j, w + 1, 1, '#1c1226')); if (tall) put(6, y + 3, 2, 5, '#1c1226');
        });
        const glass = spots.map(() => ({x: 0, y: 0, d: DOWN, seen: 0, stays: 0})), past = []; let watched = -1, wasAt = 0;
        /* Crooked mirrors. What they show is a third of a second late. */
        function mirrors(c, game, time) {
            const pac = game.position(game.pac);
            if (moving() && time - wasAt > 0.05) { wasAt = time; past.push({x: pac.x, y: pac.y, d: game.pac.d}); if (past.length > 7) past.shift(); }
            const late = past[0] || {...pac, d: game.pac.d};
            spots.forEach((spot, i) => {
                const {wide} = spot, w = wide ? 18 : 12, h = wide ? 11 : 18, x = Math.round(spot.x - w / 2), y = Math.round(spot.y - h / 2) - 2, one = glass[i];
                c.fillStyle = '#1c1226'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#ffca4a'; c.fillRect(x - 1, y - 1, w + 2, h + 2); c.fillStyle = '#5a8f9c'; c.fillRect(x, y, w, h);
                c.fillStyle = '#86c0c4'; for (let k = 0; k < 3; k++) c.fillRect(x + 2 + k, y + h - 4 - k * 2, 1, 2);
                const dx = (late.x + 0.5) * TILE - spot.x, dy = (late.y + 0.5) * TILE - spot.y, near = Math.hypot(dx, dy) < 46;
                if (near) { one.seen = time; one.d = late.d; one.x = Math.round(dx / 46 * (w / 2)); }
                else if (one.seen && time - one.seen < 0.3 && watched < 0 && hash(i, Math.floor(time)) > 0.45) { watched = i; one.stays = time + 5; } // this one does not go with you
                const stays = watched === i && time < one.stays; if (watched === i && !stays) { watched = -1; one.seen = 0; }
                if (!near && !stays) return;
                const picture = (wide ? bags(12, 7) : bags(6, 14))[stays && !near ? DOWN : one.d][0];
                c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(picture, x + (w >> 1) - (picture.width >> 1) + (stays && !near ? 0 : one.x), y + h - (wide ? 9 : 16)); c.restore();
            });
        }
        return {
            ownWalls: true,
            back(c, game, time) { c.drawImage(ground, 0, 0); c.drawImage(walls, 0, 0); mirrors(c, game, time); },
            over(c, game) { for (const [t, kind] of frames) { const [x, y] = spotOf(maze, t); c.drawImage(door(kind, game.fun.closed[t] > 0), x - 2, y - 12); } },
            runner(c, place, game, at, time) {
                const {size, was, since, left} = game.fun;
                if (game.state !== 'play') return false;
                const shows = since < 0.24 && moving() ? Math.floor(since / 0.08) % 2 ? size : was : left < 1.2 && size && moving() && Math.floor(left * 5) % 2 && left > 0 ? 0 : size; // it wavers before it changes
                if (!shows) return false;
                place((shows < 0 ? bags(8, 8) : bags(22, 24))[game.pac.d][game.pac.moving && moving() ? Math.floor(time * (shows < 0 ? 20 : 9)) % 4 : 0], at, 0, shows < 0 ? -1 : 2);
                return true;
            },
            ghost(c, place, g, game, at, time) {
                if (g.state === 'eyes') return false;
                if (g.boss) {
                    const look = TALL()[Math.max(0, Math.min(4, game.boss.hp - 1))], dizzy = g.daze > 0 || g.stun > 0 && g.flee <= 0, frame = moving() ? Math.floor(time * 5) % 2 : 0;
                    const picture = g.scared ? look.foil[skin.foilStep(game.fright)] : dizzy ? look.dizzy : look.walk[frame];
                    place(picture, at, 2, 8 - (picture.height >> 1)); return true;
                }
                if (g.daze > 0 && !g.scared) { place(kit.figures.of(g.kind.look).walk[DOWN][0], at, 0, 2); for (let k = 0; k < 3; k++) { const turn = (moving() ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffca4a' : '#ffffff', 2), at, Math.round(Math.cos(turn) * 9), -10 + Math.round(Math.sin(turn) * 2)); } return true; }
                return false;
            }
        };
    };

    /* Sounds: recordings that are there already, treated so that each world sounds like itself. */
    Object.assign(sound.voices, {globe: {wave: 'sine', coin: 698, tune: [784, 1047, 988, 784, 659, 698], power: [440, 1320]},
        shoes: {wave: 'triangle', coin: 392, tune: [294, 294, 349, 294, 440, 392], power: [392, 196]}, fun: {wave: 'square', coin: 466, tune: [523, 622, 554, 740, 698, 523], power: [311, 1245], soft: 0.4}});
    const played = sound.play;
    sound.play = function (type, ...more) {
        if (type === 'shake-warn') [1568, 1319, 1175].forEach((n, i) => this.note(n, n * 0.98, 0.3, 'sine', 0.3, i * 0.16));
        else if (type === 'shake') { this.note(220, 60, 0.4, 'triangle', 0.7); for (let i = 0; i < 9; i++) this.note(1400 + (i * 397) % 900, 1200, 0.06, 'triangle', 0.22, i * 0.035); }
        else if (type === 'thud') this.note(130, 55, 0.12, 'triangle', 0.5);
        else if (type === 'caught-coins') this.note(1760, 2637, 0.16, 'triangle', 0.5);
        else if (type === 'swap') [392, 523, 330, 659].forEach((n, i) => this.note(n, n * 1.4, 0.09, 'triangle', 0.55, i * 0.06));
        else if (type === 'back') [659, 330, 523, 392].forEach((n, i) => this.note(n, n * 0.7, 0.09, 'triangle', 0.45, i * 0.06));
        else if (type === 'tug') this.note(150, 95, 0.18, 'square', 0.22);
        else if (type === 'resize') { const up = more[1] === 'up'; for (let i = 0; i < 6; i++) this.note(up ? 196 * 1.16 ** i : 784 / 1.16 ** i * (i % 2 ? 1.1 : 1), up ? 220 * 1.16 ** i : 720 / 1.16 ** i, 0.07, 'triangle', 0.5, i * 0.05); }
        else if (type === 'under') [988, 1319].forEach((n, i) => this.note(n, n, 0.06, 'triangle', 0.4, i * 0.06));
        else if (type === 'flat') { this.note(170, 48, 0.26, 'square', 0.3); this.note(90, 40, 0.3, 'triangle', 0.9); }
        else played.call(this, type, ...more);
    };
    return {looks};
};

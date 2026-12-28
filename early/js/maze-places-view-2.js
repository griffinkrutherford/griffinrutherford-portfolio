/* Four more places of js/maze-places.js: inside the machine, the rim between day and night, the pocket watch, behind the eyelid. */
(window.MazePlaceViews = window.MazePlaceViews || []).push(function (kit, skin, tools) {
    'use strict';
    const {canvasOf, ease, part, scene, dimmed, coins, rooms, since, beaten, family, INK, TILE} = tools;
    const {street, picture, shape, still} = kit, {PLACES, mood} = window.MazePlaces, {hash, mix, MATERIALS, FLOORS, HOMES} = street, {LOOKS} = skin.dream;
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); };
    const disc = (put, x, y, r, ink) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r + r * 0.6 - j * j)); put(x - w, y + j, w * 2 + 1, 1, ink); } };
    const middle = maze => [maze.door % maze.W * TILE + 5, (maze.door / maze.W | 0) * TILE];

    /* ---------- The Foreman: Inside the Machine ---------- */

    const IRON = ['#2a2224', '#4d3a34', '#6b5044', '#94705a', '#c9a07a'];
    let hot = 0;
    FLOORS['place-foreman'] = {base: '#171b22', line: '#10131a', spot: '#232935'};
    MATERIALS['place-foreman'] = { // boiler plate, riveted, with the teeth of a rack under every edge
        rise: 6,
        front: (p, j) => j === 5 ? IRON[3] : j > 2 ? p.x % 10 < 1 ? IRON[0] : IRON[1] : p.x % 5 < 3 ? j === 0 ? '#1c1618' : IRON[2] : '#0d0f14',
        top(p) {
            const glow = hot && hash(p.x / 20 | 0, p.y / 20 | 0) > 0.55; // some plates are too hot to touch by now
            if (!p.up || !p.left) return glow ? '#ffb060' : IRON[4];
            if (p.x % 20 === 0 || p.y % 20 === 0) return IRON[1];
            if ((p.x % 20 === 3 || p.x % 20 === 17) && (p.y % 20 === 3 || p.y % 20 === 17)) return IRON[4];
            return glow ? (p.x + p.y) % 2 ? '#a8502c' : '#8c4430' : p.right < 1 || p.down < 1 ? IRON[1] : IRON[2];
        }
    };
    HOMES['place-foreman'] = {
        step: '#c9a07a', door: ['#c9a07a', '#6b5044', '#2a2224'],
        draw(p) { // the hub: a boiler with a fire in it
            p(0, 1, 50, 34, INK); p(1, 2, 48, 32, IRON[2]); p(1, 2, 48, 2, IRON[4]); p(1, 31, 48, 3, IRON[1]); for (const x of [8, 41]) p(x, 4, 1, 27, IRON[1]);
            for (let k = 0; k < 6; k++) for (const x of [4, 45]) p(x, 6 + k * 4, 1, 1, IRON[4]);
            for (let k = 0; k < 3; k++) { p(3, 9 + k * 8, 4, 5, INK); p(4, 10 + k * 8, 2, 3, ['#3fe0a8', '#ffd02e', '#ff8a2e'][k]); p(43, 9 + k * 8, 4, 5, INK); p(44, 10 + k * 8, 2, 3, IRON[3]); }
            for (let j = -13; j < 14; j++) { const w = Math.round(Math.sqrt(182 - j * j)); p(25 - w, 17 + j, w * 2, 1, INK); if (Math.abs(j) < 13) { const v = Math.round(Math.sqrt(156 - j * j)); p(25 - v, 17 + j, v * 2, 1, j < -6 ? '#5a2a26' : j < 0 ? '#a8421c' : j < 7 ? '#ff8a2e' : '#ffc06a'); } }
            for (const [x, h] of [[15, 5], [20, 9], [25, 6], [30, 10], [34, 4]]) p(x, 24 - h, 2, h + 3, '#ffe0a0');
            for (let k = 0; k < 5; k++) p(13 + k * 6, 8, 1, 26, IRON[0]); p(16, 28, 18, 7, INK); p(17, 29, 16, 6, '#ffc06a');
        }
    };
    /* A cogwheel in three positions; between them it has gone on by a third of a tooth. */
    const cog = (r, teeth, [dark, body, light], n) => shape(`place-cog${r}${body}${n}`, r * 2 + 3, r * 2 + 3, c => {
        const put = brush(c), m = r + 1, holes = r > 9 ? 5 : 0;
        for (let y = 0; y < r * 2 + 3; y++) for (let x = 0; x < r * 2 + 3; x++) {
            const i = x - m, j = y - m, far = Math.hypot(i, j), turn = Math.atan2(j, i) / (Math.PI * 2) + 1, edge = (turn * teeth + n / 3) % 1 < 0.5 ? r : r - (r > 9 ? 2.6 : 2);
            if (far > edge + 1) continue;
            const spoke = (Math.floor((turn + n / 3 / teeth) * holes) + 0.5) / holes - n / 3 / teeth, hole = holes && Math.hypot(i - Math.cos(spoke * Math.PI * 2) * r * 0.52, j - Math.sin(spoke * Math.PI * 2) * r * 0.52) < r * 0.17;
            put(x, y, 1, 1, far > edge || hole || far < 1.2 ? INK : far < r * 0.26 ? light : far > r - (r > 9 ? 4 : 3) ? i + j < 0 ? light : dark : body);
        }
    });
    const magnet = () => shape('place-magnet', 14, 9, c => { const put = brush(c); put(0, 1, 14, 6, INK); put(1, 0, 12, 3, INK); put(2, 1, 10, 3, '#e2553c'); put(1, 3, 4, 4, '#e2553c'); put(9, 3, 4, 4, '#e2553c'); put(1, 6, 4, 2, '#e9eefc'); put(9, 6, 4, 2, '#e9eefc'); put(3, 1, 8, 1, '#ffb090'); });
    const crate = () => shape('place-crate', 12, 14, c => { const put = brush(c); put(0, 0, 12, 14, INK); put(1, 1, 10, 7, '#d3a05c'); put(1, 8, 10, 5, '#a06c34'); put(1, 4, 10, 1, '#a06c34'); put(3, 1, 1, 7, '#f0c98a'); put(8, 1, 1, 7, '#f0c98a'); put(2, 10, 8, 1, '#6b4420'); });
    function machine(stage, maze) {
        const plates = [0, 1].map(now => { hot = now; return scene(maze, 'place-foreman', null); }), lit = plates.map(picture), cold = dimmed(plates[0], '#0c0e16', 0.6), over3 = rooms(maze, 3, 3), W = maze.W * TILE, blocked = new Uint8Array(maze.N), ended = since(); hot = 0;
        const list = PLACES.foreman.blocks(maze), wheels = [...over3.map(([x, y], n) => [x + 15, y + 12, 12, n]), ...rooms(maze, 2, 2).filter(([x, y]) => !over3.some(([a, b]) => x > a - 20 && x < a + 30 && y > b - 20 && y < b + 30)).map(([x, y], n) => [x + 10, y + 7, 7, n])];
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) {
                const now = mood(game), gone = ended(game, time); c.drawImage(now === 3 ? cold : lit[now === 2 ? 1 : 0], 0, 0);
                const run = still.matches ? 0 : gone ? Math.min(gone, 1.2) * 2 + 40 : time * [2.5, 3.5, 5][now]; // it runs down slowly
                for (const [x, y, r, n] of wheels) { const k = Math.floor(run + n) % 3, turn = n % 2 ? 2 - k : k; c.drawImage(cog(r, r > 9 ? 10 : 8, r > 9 ? ['#4a3a30', '#8a6a4c', '#d9b080'] : ['#3a4254', '#7484a0', '#c6d2e6'], turn), x - r - 1, y - r - 1); }
            },
            over(c, game, time) {
                const {place} = game, now = mood(game), gone = ended(game, time); blocked.fill(0);
                if (now === 3) { const [x, y] = middle(maze), far = Math.min(1, gone / 1.4), px = Math.round(x + ease(far) * 24); c.drawImage(cog(4, 6, ['#4a3a30', '#c9a07a', '#ffe0b0'], still.matches ? 0 : Math.floor(far * 14) % 3), px - 5, y + 10); return; } // one last part rolls out
                for (const n of place.out || []) {
                    const [x, y] = list[n], px = x * TILE - 1, py = y * TILE - 3, late = !place.open, high = late ? Math.round(ease(Math.min(1, place.left / PLACES.foreman.warn)) * 26) : Math.round(26 * Math.max(0, 1 - place.left * 3));
                    if (late) { const put = brush(c), r = 5 - (high >> 3); put(px + 6 - r, py + 9 - (r >> 1), r * 2, r, '#07080c'); for (const [a, b, w, h] of [[0, 3, 3, 1], [0, 3, 1, 3], [9, 3, 3, 1], [11, 3, 1, 3], [0, 13, 3, 1], [0, 11, 1, 3], [9, 13, 3, 1], [11, 11, 1, 3]]) put(px + a, py + b, w, h, '#ffd02e'); }
                    const top = py - high, sway = late && !still.matches ? Math.round(Math.sin(time * 5)) : 0, held = late || place.left < 0.5 || place.left > PLACES.foreman.out - 0.4;
                    if (held) { c.fillStyle = INK; c.fillRect(px + 5 + sway, 0, 2, Math.max(0, top - 6)); c.drawImage(magnet(), px - 1 + sway, top - 8); }
                    c.drawImage(crate(), px + sway, top); if (place.open) blocked[maze.id(x, y)] = 1;
                }
            },
            dots(c, game, time) { coins(c, game, time, t => blocked[t]); },
            /* The press comes down on the street, and goes up again on the inside. */
            enter(c, old, now, p) {
                const H = old.height, down = Math.round((p < 0.4 ? ease(p / 0.4) : 1 - ease(part(p, 0.55, 1))) * (H + 14)); c.drawImage(p < 0.48 ? old : now, 0, 0);
                if (down) c.drawImage(press(W, H + 14), 0, down - H - 14);
            }
        };
    }
    const press = (w, h) => shape(`place-press${w}`, w, h, c => {
        const put = brush(c); put(0, 0, w, h, '#3d3230'); for (let x = 0; x < w; x += 45) put(x, 0, 1, h - 14, '#332928'); for (let y = h - 14; y > 0; y -= 40) { put(0, y, w, 1, '#332928'); for (let x = 5; x < w; x += 15) put(x, y - 5, 2, 2, '#57463f'); }
        put(0, h - 14, w, 14, INK); put(0, h - 13, w, 8, '#8d7a3c'); for (let x = -8; x < w; x += 16) for (let j = 0; j < 8; j++) put(x + j, h - 13 + j, 8, 1, '#2a2620'); put(0, h - 5, w, 3, '#94705a');
    });

    /* ---------- The Eclipse: The Rim ---------- */

    let night = false;
    const DAY = {base: '#5e3f34', line: '#53372e', spot: '#6b4a3a'}, DARK = {base: '#141536', line: '#101129', spot: '#22245a'}, SUNNY = ['#7a4a34', '#b8733f', '#d99a52', '#f0c078', '#ffe6ae'], MOONY = ['#23255c', '#3a3f86', '#535aa8', '#7b84cc', '#c3ccf6'];
    MATERIALS['place-sun'] = { // clay that the sun has baked on one side, and the frost of the night on the other
        rise: 6,
        front(p, j) { const t = night ? MOONY : SUNNY; return j === 5 ? t[3] : j === 0 ? t[0] : p.x % 12 > 4 && p.x % 12 < 8 && j < 4 ? night ? '#ffe08a' : t[0] : t[1]; },
        top(p) { const t = night ? MOONY : SUNNY, n = hash(p.x >> 1, p.y); return !p.up || !p.left ? t[4] : p.up < 2 ? t[3] : p.down < 1 ? t[1] : night ? n > 0.985 ? '#fff6e0' : n > 0.9 ? t[1] : t[2] : (p.y + Math.round(Math.sin(p.x / 11) * 2)) % 7 === 0 ? t[1] : t[2]; }
    };
    HOMES['place-sun'] = {
        step: '#f0c078', door: ['#f0c078', '#b8733f', '#7a4a34'],
        draw(p) { // one face, half of it day and half of it night
            const edge = (x, y) => { const turn = Math.atan2(y - 17, x - 25), far = Math.hypot(x - 25, (y - 17) * 1.06); return x < 25 ? 17.5 + 6.5 * Math.abs(((turn / Math.PI * 11 + 22) % 2) - 1) ** 1.4 - far : 20.5 + (turn < -0.9 ? (-0.9 - turn) * 4 : 0) - far; }; // flames on one side, a horn on the other
            const hill = (x, y, a, b, wide, high) => high * Math.exp(-((x - a) ** 2) / wide - (y - b) ** 2 / wide), side = x => Math.abs(x - 25);
            const rise = (x, y) => { const s = side(x), far = Math.hypot(x - 25, y - 17), bend = 9.5 + (s - 8) ** 2 / 26; // carved, not drawn: ball, brow, socket, nose, cheek
                return 0.6 * Math.sqrt(Math.max(0, 420 - far * far)) + 2.6 * Math.exp(-((y - bend) ** 2) / 3) * (s > 2 && s < 15 ? 1 : 0.3) + hill(s, y, 8.5, 14, 14, -3.4) + hill(s, y, 12, 20.5, 12, 2.6) + (y > 7 && y < 22 ? (y - 5) * 0.34 * Math.exp(-(s * s) / (2 + y / 6)) : 0) + hill(s, y, 3, 21, 2, 1.6)
                    + (x > 25 ? hill(x, y, 40, 11, 4, -2.4) + hill(x, y, 42, 21, 3, -2) + hill(x, y, 34, 5, 3, -1.8) + hill(x, y, 37, 27, 3, -2) : 0); };
            const GOLD = ['#7a2f22', '#b8542a', '#e8862e', '#ffb940', '#ffe08a', '#fff6d0'], SILVER = ['#1f2158', '#3a3f86', '#5f68b4', '#8f98dc', '#c3ccf6', '#f2f5ff'];
            for (let y = -1; y < 35; y++) for (let x = 0; x < 50; x++) {
                const room = edge(x, y); if (room < 0) continue; if (room < 1) { p(x, y, 1, 1, INK); continue; }
                const flame = x < 25 && Math.hypot(x - 25, (y - 17) * 1.06) > 17.5, a = rise(x + 1, y) - rise(x - 1, y), b = rise(x, y + 1) - rise(x, y - 1), light = flame ? 0.42 + hash(x >> 1, y >> 1) * 0.2 : (0.5 * a + 0.62 * b + 1.1) / Math.sqrt(a * a + b * b + 4) * 0.95 + 0.12;
                p(x, y, 1, 1, (x < 25 ? GOLD : SILVER)[Math.max(0, Math.min(5, Math.floor(light * 5.4 + ((x + y) % 2 ? 0.22 : -0.22))))]);
            }
            for (const [x, y, w] of [[12, 13, 2], [14, 12, 5], [19, 13, 2]]) p(x, y, w, 1, INK); p(13, 14, 7, 2, '#fff6d0'); p(14, 16, 5, 1, '#b8542a'); p(16, 13, 3, 3, '#a8421c'); p(17, 13, 1, 3, INK); // awake, under a heavy lid
            for (const [x, y, w] of [[29, 14, 2], [31, 15, 5], [36, 14, 2]]) p(x, y, w, 1, INK); for (const x of [30, 33, 36]) p(x, 16, 1, 2, INK); p(31, 13, 5, 2, '#8f98dc'); p(31, 13, 4, 1, '#c3ccf6'); // the moon sleeps
            for (let j = 0; j < 12; j++) { const w = Math.min(8, 4 + j); p(25 - w, 23 + j, w * 2, 1, INK); if (j > 1) { p(26 - w, 23 + j, w - 1, 1, '#8a3a24'); p(25, 23 + j, w - 1, 1, '#1b1c48'); } }
        }
    };
    /* The same flowers on both sides: open while they are in the sun. */
    function flower(put, x, y, n) {
        put(x + 6, y + 8, 1, 6, night ? '#2a4a5a' : '#4f7a3a'); put(x + 3, y + 11, 3, 1, night ? '#2a4a5a' : '#6b9a48');
        if (night) { put(x + 4, y + 2, 5, 8, INK); put(x + 5, y + 3, 3, 6, '#6a5ab0'); put(x + 5, y + 3, 1, 4, '#a79be0'); return; }
        disc(put, x + 6, y + 5, 5, INK); disc(put, x + 6, y + 5, 4, n % 2 ? '#ffd24a' : '#ff9a4a'); disc(put, x + 6, y + 5, 2, '#7a3a24'); put(x + 5, y + 4, 1, 1, '#c98a4a');
    }
    function rim(stage, maze) {
        const W = maze.W * TILE, H = maze.H * TILE, spots = rooms(maze, 2, 2), paint = dark => { night = dark; FLOORS['place-sun'] = dark ? DARK : DAY; return scene(maze, 'place-sun', null, {onto(put) { spots.forEach(([x, y], n) => flower(put, x + 3, y, n)); }}); };
        const darkBoard = picture(paint(true)), day = paint(false), sunny = picture(day), morning = dimmed(day, '#ffe9c0', 0.72), ended = since(); night = false;
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) {
                const {place} = game, gone = ended(game, time);
                if (gone) { const y = Math.round(ease(Math.min(1, gone / 1.3)) * H); c.drawImage(darkBoard, 0, 0); c.drawImage(morning, 0, H - y, W, y, 0, H - y, W, y); return; } // the sun comes up from below
                c.drawImage(darkBoard, 0, 0); if (place.clock === undefined) return;
                const slope = Math.tan(place.lean), x0 = W / 2 + place.line * TILE;
                for (let y = 0; y < H; y += 2) { // the line between them, dithered
                    const x = Math.max(0, Math.min(W, Math.round(x0 - (y - H / 2) * slope))); if (x > 0) c.drawImage(sunny, 0, y, x, 2, 0, y, x, 2);
                    if (x > 0 && x < W) { c.fillStyle = '#ffe6ae'; c.fillRect(x, y, 1, 2); c.fillStyle = '#ff9a5a'; c.fillRect(x + 1 + (y >> 1) % 2, y, 1, 1); }
                }
            },
            over(c, game) {
                if (!game.place.ring || mood(game) === 3) return;
                const [x, y] = middle(maze); // the corona: slow for both of them
                for (let k = 0; k < 96; k++) { const a = k / 96 * Math.PI * 2, r = 31 + (k % 8 === 0 ? 5 : k % 4 === 0 ? 2 : 0); c.fillStyle = k % 8 ? '#ffe08a' : '#fffbe0'; c.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y - 8 + Math.sin(a) * r * 0.82) - 1, 2, 2); }
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            /* A token taken behind the ring: a small dull coin circles the runner, and lights up when the ring opens. */
            front(c, game, pac, time) {
                const {owed, lit} = game.place; if (!owed && !(lit > 0) || game.state !== 'play') return;
                const a = still.matches ? -Math.PI / 2 : time * 3.2, far = lit > 0 ? 11 + Math.round((0.9 - lit) * 6) : 11, put = brush(c);
                const x = Math.round((pac.x + 0.5) * TILE + Math.cos(a) * far), y = Math.round((pac.y + 0.5) * TILE + Math.sin(a) * far), [rim, body, light] = lit > 0 ? ['#b8641c', '#ffd650', '#fffbe0'] : ['#4a3a2a', '#8f7038', '#b8985a'];
                if (!(lit > 0) && PLACES.sun.shade(game, pac) < 0) { put(x - 2, y - 4, 5, 9, '#fff0c0'); put(x - 4, y - 2, 9, 5, '#fff0c0'); put(x - 3, y - 3, 7, 7, '#fff0c0'); } // on the brown day side it needs a rim
                put(x - 2, y - 3, 5, 7, INK); put(x - 3, y - 2, 7, 5, INK); put(x - 1, y - 2, 3, 5, rim); put(x - 2, y - 1, 5, 3, rim); put(x - 1, y - 1, 3, 3, body); put(x - 1, y - 1, 1, 2, light);
                if (lit > 0) for (const [i, j] of [[-6, 0], [5, 0], [0, -6], [0, 5]]) put(x + i, y + j, i ? 2 : 1, j ? 2 : 1, '#fffbe0');
            },
            /* The street goes under behind the curve of the world. */
            enter(c, old, now, p) {
                c.drawImage(old, 0, 0); const top = ease(p) * (H + 46);
                for (let x = 0; x < W; x += 2) { const y = Math.round(top - ((x - W / 2) / W) ** 2 * 150); if (y <= 0) continue; const h = Math.min(H, y); c.drawImage(now, x, 0, 2, h, x, 0, 2, h); if (y < H) { c.fillStyle = '#ffe6ae'; c.fillRect(x, y, 2, 1); c.fillStyle = '#ff9a5a'; c.fillRect(x, y + 1, 2, 2); c.fillStyle = INK; c.fillRect(x, y + 3, 2, 3); } }
            }
        };
    }

    /* ---------- Old Father Tick: The Pocket Watch ---------- */

    const BRASS = ['#3a2630', '#6e4a34', '#a2713a', '#d3a04c', '#ffe09a'];
    let dial = [0, 0];
    FLOORS['place-clock'] = {base: '#1c1a30', line: '#17152a', spot: '#282544'};
    MATERIALS['place-clock'] = { // brass plates, turned on a lathe: every scratch goes round the same pin
        rise: 5,
        front: (p, j) => j === 4 ? BRASS[3] : j === 0 ? BRASS[0] : p.x % 4 === 0 ? BRASS[0] : BRASS[1],
        top(p) { const r = Math.hypot(p.x - dial[0], p.y - dial[1]), ring = r % 9; return !p.up || !p.left ? BRASS[4] : p.right < 1 || p.down < 1 ? BRASS[1] : ring < 1 ? BRASS[1] : ring < 2 ? BRASS[3] : (p.x * 3 + p.y * 5) % 23 === 0 ? BRASS[3] : BRASS[2]; }
    };
    HOMES['place-clock'] = {
        step: '#d3a04c', door: ['#d3a04c', '#a2713a', '#3a2630'],
        draw(p) { // the barrel with the mainspring in it
            for (let j = -18; j < 18; j++) { const w = Math.round(Math.sqrt(24 * 24 - (j * 1.28) ** 2)); p(25 - w, 17 + j, w * 2, 1, INK); if (Math.abs(j) < 17) p(27 - w, 17 + j, w * 2 - 4, 1, j < -12 ? BRASS[4] : BRASS[2]); }
            for (let j = -13; j < 14; j++) for (let i = -18; i < 19; i++) { const r = Math.hypot(i, j * 1.28); if (r > 18) continue; const turn = (r - Math.atan2(j, i) / (Math.PI * 2) * 5 + 5) % 5; p(25 + i, 17 + j, 1, 1, r < 3 ? BRASS[4] : turn < 1.6 ? '#9fb2e6' : turn < 2.6 ? '#4d5c8a' : '#1c1a30'); }
            p(24, 16, 3, 3, '#ff5aa8'); p(24, 16, 1, 1, '#fff0f7'); for (let j = 0; j < 10; j++) { const w = Math.min(7, 4 + j); p(25 - w, 25 + j, w * 2, 1, INK); if (j > 1) p(26 - w, 25 + j, w * 2 - 2, 1, '#ffd98a'); }
        }
    };
    /* The three hands as they lie when one set of notches is shut; blued steel from the pin to the notch. */
    function hands(maze, set) {
        const out = canvasOf(maze.W * TILE, maze.H * TILE), put = brush(out.getContext('2d')), [cx, y0] = middle(maze), cy = y0 - 8, groups = []; let seen = new Set();
        for (let t = 0; t < maze.N; t++) if (maze.gate[t] === set && !seen.has(t)) { const all = [t]; for (const n of all) for (const d of [1, -1, maze.W, -maze.W]) if (maze.gate[n + d] === set && !all.includes(n + d)) all.push(n + d); all.forEach(n => seen.add(n)); groups.push(all); }
        for (const [wide, ink] of [[3, INK], [2, '#3d63b0'], [0, '#a9c4ff']]) for (const all of groups) {
            const x = all.reduce((a, t) => a + t % maze.W, 0) / all.length * TILE + 5, y = all.reduce((a, t) => a + (t / maze.W | 0), 0) / all.length * TILE + 5, far = Math.hypot(x - cx, y - cy);
            for (let r = 27; r < far + 7; r++) { const w = Math.min(wide, wide - (r > far + 2 ? 1 : 0)), px = Math.round(cx + (x - cx) / far * r), py = Math.round(cy + (y - cy) / far * r); put(px - w, py - w, w * 2 + 1, w * 2 + 1, ink); }
            if (wide) for (const t of all) put(t % maze.W * TILE + (wide > 2 ? 0 : 1), (t / maze.W | 0) * TILE + (wide > 2 ? 0 : 1), wide > 2 ? 10 : 8, wide > 2 ? 10 : 8, ink); else for (const t of all) put(t % maze.W * TILE + 2, (t / maze.W | 0) * TILE + 2, 6, 1, ink);
        }
        return out;
    }
    function watch(stage, maze) {
        const [cx, cy] = middle(maze); dial = [cx, cy - 8];
        const W = maze.W * TILE, H = maze.H * TILE, marks = put => { for (let k = 0; k < 60; k++) { const a = k / 60 * Math.PI * 2, x = Math.round(cx + Math.sin(a) * (W / 2 - 4)), y = Math.round(cy - 8 - Math.cos(a) * (H / 2 - 4)); if (y > 2 && y < H - 4) put(x - 1, y - 1, k % 5 ? 1 : 3, k % 5 ? 1 : 3, BRASS[4]); } };
        const board = scene(maze, 'place-clock', null, {onto: marks}), lit = picture(board), rest = dimmed(board, '#14121f', 0.62), pointing = maze.variants.map((_, n) => hands(maze, n + 1)), wheels = rooms(maze, 2, 2).map(([x, y], n) => [x + 10, y + 8, n]), ended = since();
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) {
                const now = mood(game), gone = ended(game, time); c.drawImage(now === 3 ? rest : lit, 0, 0);
                const ticks = still.matches || gone ? 0 : Math.floor(time * [2, 3, 5][now]); // they step, they do not glide
                for (const [x, y, n] of wheels) { const k = (n % 2 ? ticks : ticks * 2) % 3; c.drawImage(cog(8, 12, n % 3 === 1 ? ['#4d5c8a', '#93a6dc', '#e9eefc'] : ['#6e4a34', '#d3a04c', '#ffe09a'], k), x - 9, y - 9); if (n % 3 === 0) { c.fillStyle = '#ff5aa8'; c.fillRect(x - 1, y - 1, 3, 3); c.fillStyle = '#fff0f7'; c.fillRect(x - 1, y - 1, 1, 1); } }
            },
            over(c, game, time) {
                const now = mood(game); if (now === 3) { c.drawImage(pointing[0], 0, 0); return; }
                if (now) { const a = (still.matches ? 0 : Math.floor(time * (now > 1 ? 4 : 1))) / 60 * Math.PI * 2; for (let r = 28; r < H / 2 - 6; r += 1) { c.fillStyle = r % 6 < 4 ? '#ff5aa8' : '#ffa6d0'; c.fillRect(Math.round(cx + Math.sin(a) * r), Math.round(cy - 8 - Math.cos(a) * r), 1, 1); } } // the second hand touches nobody
                c.drawImage(pointing[game.gate], 0, 0);
                if (game.gateWarned) { const next = (game.gate + 1) % pointing.length + 1; c.fillStyle = '#a9c4ff'; for (let t = 0; t < maze.N; t++) if (maze.gate[t] === next) for (const [a, b, w, h] of [[0, 0, 3, 1], [0, 0, 1, 3], [7, 0, 3, 1], [9, 0, 1, 3], [0, 9, 3, 1], [0, 7, 1, 3], [7, 9, 3, 1], [9, 7, 1, 3]]) c.fillRect(t % maze.W * TILE + a, (t / maze.W | 0) * TILE + b, w, h); }
            },
            dots(c, game, time) { coins(c, game, time, t => maze.gate[t] === game.gate + 1); },
            /* The case springs open, round as it is, and one falls in. */
            enter(c, old, now, p) {
                c.drawImage(old, 0, 0); const r = Math.round(ease(p) * (Math.hypot(W, H) / 2 + 8)), mx = W >> 1, my = H >> 1;
                for (let y = Math.max(0, my - r); y < Math.min(H, my + r); y++) {
                    const w = Math.round(Math.sqrt(r * r - (y - my) ** 2)), v = Math.max(0, Math.round(Math.sqrt(Math.max(0, (r - 7) ** 2 - (y - my) ** 2))));
                    c.fillStyle = INK; c.fillRect(mx - w - 1, y, w * 2 + 2, 1); c.fillStyle = BRASS[2]; c.fillRect(mx - w, y, w * 2, 1); c.fillStyle = BRASS[4]; c.fillRect(mx - w, y, 1, 1);
                    if (v) { const x = Math.max(0, mx - v), l = Math.min(W, mx + v) - x; c.drawImage(now, x, y, l, 1, x, y, l, 1); }
                }
            }
        };
    }

    /* ---------- Wide Awake: Behind the Eyelid ---------- */

    const SKIN = ['#4a2450', '#6e3a68', '#93507e', '#b96d92', '#eaa4b4'], WHITE = ['#8f8ab0', '#b9b6d2', '#dcdcec', '#f6f6ff'];
    let eyes = [];
    FLOORS['place-awake'] = {base: '#23122e', line: '#1d0e26', spot: '#301a3e'};
    MATERIALS['place-awake'] = { // warm skin, and the white of two eyes seen from behind
        rise: 6,
        front(p, j) { const t = inEye(p) ? WHITE : SKIN; return j === 5 ? t[3] : j === 0 ? '#1d0e26' : (p.x + (j >> 1)) % 7 === 0 ? t[0] : t[1]; },
        top(p) {
            const n = Math.sin(p.x / 13 + p.y / 8) + Math.sin(p.y / 5 - p.x / 21);
            if (inEye(p)) return !p.up || !p.left ? '#ffffff' : Math.abs((p.y + Math.sin(p.x / 5) * 3) % 17) < 1 && hash(p.x >> 3, p.y >> 3) > 0.45 ? '#e39ab4' : p.down < 2 ? WHITE[1] : WHITE[2];
            return !p.up || !p.left ? SKIN[4] : p.down < 1 ? SKIN[1] : Math.abs(n) < 0.12 ? SKIN[1] : n > 1.1 ? SKIN[3] : SKIN[2];
        }
    };
    const inEye = p => eyes.some(([x, y, w, h]) => ((p.x - x) / w) ** 2 + ((p.y - y) / h) ** 2 < 1);
    HOMES['place-awake'] = {
        step: '#eaa4b4', door: ['#eaa4b4', '#93507e', '#4a2450'],
        draw(p) { // somebody is trying to sleep in there: a bed, from the foot end
            p(2, 6, 46, 29, INK); p(3, 7, 44, 27, '#7a4a34'); p(3, 7, 44, 2, '#b0785a'); for (const x of [0, 45]) { p(x, 2, 5, 33, INK); p(x + 1, 3, 3, 31, '#9a6a4c'); p(x + 1, 3, 3, 3, '#ffd9a0'); }
            p(7, 1, 36, 11, INK); p(8, 2, 34, 9, '#dcdcec'); p(8, 2, 34, 2, '#ffffff'); p(24, 2, 2, 9, '#b9b6d2'); // two pillows
            p(5, 10, 40, 18, INK); for (let y = 0; y < 16; y++) for (let k = 0; k < 5; k++) p(6 + k * 8, 11 + y, k === 4 ? 6 : 8, 1, ((y >> 2) + k) % 2 ? '#5a6fc0' : '#8a5ab0'); p(6, 11, 38, 2, '#f6f6ff');
            p(17, 22, 16, 13, INK); p(18, 23, 14, 12, '#23122e'); p(20, 25, 10, 10, '#ffd9a0');
        }
    };
    function lid(stage, maze, colours) {
        const wide = maze.W === 27, W = maze.W * TILE, H = maze.H * TILE, balls = wide ? [[65, 64], [205, 64]] : [[45, 54], [125, 54]]; eyes = balls.map(([x, y]) => wide ? [x, y, 54, 46] : [x, y, 36, 36]);
        const board = scene(maze, 'place-awake', null), open = picture(board), shut = dimmed(board, '#150a26', 0.42), inner = LOOKS.flesh(stage, maze, colours), ended = since(), r = wide ? 11 : 9;
        const lashes = shape(`place-lashes${W}`, W, 14, c => { const put = brush(c); put(0, 0, W, 4, INK); put(0, 0, W, 2, SKIN[4]); put(0, 2, W, 1, SKIN[2]); for (let x = 3; x < W; x += 9) { const bend = x < W / 2 ? -1 : 1; for (let k = 0; k < 9; k++) put(x + Math.round(bend * k * k / 22), 3 + k, k < 5 ? 2 : 1, 1, INK); } });
        /* A soft wall: it swells from both sides until it is shut. */
        function gums(c, game) {
            const count = maze.variants.length, {warn} = stage.gate;
            for (let t = 0; t < maze.N; t++) {
                const set = maze.gate[t]; if (!set) continue;
                const x = t % maze.W * TILE, y = (t / maze.W | 0) * TILE, now = set === game.gate + 1, next = set === (game.gate + 1) % count + 1, grow = now ? 5 : next && game.gateLeft < warn ? 1 + Math.round(3 * (1 - game.gateLeft / warn)) : 1, along = maze.floor[t - 1] || maze.floor[t + 1];
                for (const side of [0, 1]) { const at = side ? TILE - grow : 0; c.fillStyle = now ? '#d77f9a' : SKIN[3]; if (along) c.fillRect(x, y + at, TILE, grow); else c.fillRect(x + at, y, grow, TILE); c.fillStyle = now ? '#8a3a5e' : SKIN[4]; const edge = side ? TILE - grow : grow - 1; if (along) c.fillRect(x, y + edge, TILE, 1); else c.fillRect(x + edge, y, 1, TILE); }
            }
        }
        return {
            ownWalls: true, town: true, ghost: beaten,
            back(c, game, time) {
                const now = mood(game), at = game.position(game.pac), gone = ended(game, time), edge = Math.round(gone ? ease(Math.min(1, gone / 1.3)) * (H + 14) : (game.place.lid || 0) * H + (now === 2 && !still.matches ? Math.round(Math.sin(time * 6)) : 0));
                inner.back(c, game, time); c.drawImage(open, 0, 0); gums(c, game);
                const put = brush(c);
                for (const [x, y] of balls) { // they follow the runner, from behind as from the front
                    const dx = at.x * TILE + 5 - x, dy = at.y * TILE + 5 - y, far = Math.hypot(dx, dy) || 1, px = x + Math.round(dx / far * 3), py = y + Math.round(dy / far * 3) - 3;
                    disc(put, px, py, r + 1, INK); disc(put, px, py, r, now ? '#e0744a' : '#3f8fb0'); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; put(Math.round(px + Math.cos(a) * (r - 3)), Math.round(py + Math.sin(a) * (r - 3)), 1, 1, now ? '#ffd08a' : '#a8e6ff'); } disc(put, px, py, now > 1 ? 7 : 5, INK); put(px - 4, py - 5, 3, 3, '#ffffff');
                }
                if (now === 1 || now === 2) for (let k = 0; k < 4; k++) { const a = (still.matches ? 0 : time * 0.12) + k * 1.7, x = Math.round(W / 2 + Math.cos(a) * W * 0.36), y = Math.round(H / 2 + Math.sin(a * 1.3) * H * 0.36); for (let q = 0; q < 20; q++) put(Math.round(x + Math.cos(q * 0.314) * 7), Math.round(y + Math.sin(q * 0.314) * 7), 1, 1, k % 2 ? '#6fae9a' : '#b070c0'); } // what it stared at is still there
                if (edge > 0) c.drawImage(shut, 0, 0, W, Math.min(H, edge), 0, 0, W, Math.min(H, edge)); c.drawImage(lashes, 0, edge - 2);
            },
            dots(c, game, time) { coins(c, game, time, t => maze.gate[t] === game.gate + 1); },
            front(c, game, pac, time, place, runner) { if (mood(game) < 3) inner.front(c, game, pac, time, place, runner); },
            /* One long blink. */
            enter(c, old, now, p) {
                const shutBy = p < 0.42 ? ease(p / 0.42) : 1 - ease(part(p, 0.55, 1)), from = Math.round(shutBy * H * 0.62), below = Math.round(shutBy * H * 0.4), put = brush(c); c.drawImage(p < 0.48 ? old : now, 0, 0);
                put(0, 0, W, from, SKIN[1]); put(0, from - 5, W, 3, SKIN[2]); put(0, H - below, W, below, SKIN[1]); put(0, H - below + 2, W, 3, SKIN[2]); if (from > 1) c.drawImage(lashes, 0, from - 2);
            }
        };
    }

    /* ---------- What they throw ---------- */

    family('foreman', {
        bolt: ['.bbbb......', 'bllllb.....', 'blwwlbbbbbb', 'blwwllwlwlw', 'bbllbbdbdbd', 'dbbbbd.....', '.dddd......'],
        cog: ['...bb.bb...', '.bbbbbbbbb.', '.bllllllbb.', 'bbl.....bbb', 'bbl.www.bbb', '..l.www.b..', 'bbl.www.bbb', 'bbl.....bbd', '.bbbbbbbdd.', '.bbbbbbddd.', '...bb.dd...'],
        sparks: ['...w...b', 'b..w..b.', '.b.l.b..', '..lwl...', 'wwlwwlww', '..lwl...', '.b.l.b..', 'b..w...b'],
        slag: ['...bb...', '..bllb..', '..blwb..', '.blwwbb.', 'bllwwlbb', 'blwwwlbd', 'bblllbbd', '.bbbddd.'],
        scrap: ['bb......', 'blb...b.', 'bwlbbbb.', '.bwwlb..', '.blwwlb.', 'bblwwwlb', 'b..bbllb', '.....bbd']
    });
    family('sun', {
        flare: ['b..ww..b', '.b.ww.b.', '..lwwl..', 'wwwwwwww', 'wwwwwwww', '..lwwl..', '.b.ww.b.', 'b..ww..b'],
        ember: ['...bbbb...', '..bbllbb..', '.bbllllbb.', 'bbllwwllbb', 'bllwwwwllb', 'bllwwwwllb', 'bbllwwllbd', '.bbllllbd.', '..bbbbdd..', '...bbdd...'],
        tide: ['..lll....l..', '.lwwll.llll.', 'lwlbbllwwbbl', 'llbbbbllbbbb', 'bbbblbbbbbbb', 'bblwwlbblbbd', '.bbllbblwlbd', '.bbbbbbbbbd.', '..dbbbdbbd..', '....d...d...'],
        sliver: ['...wwwww....', '..wwllll....', '.wwlb.......', '.wlb........', 'wwlb........', 'wwlbb.......', '.wllbb...bl.', '.wwllbbbbll.', '..wwwllllw..', '....wwww....']
    });
    family('clock', {
        hand: ['..w.....', '.wlb....', 'wwwwwwww', 'wwwwwwww', 'llllllll', 'bbbbbbbb', '.wlb....', '..b.....'],
        ratchet: ['w.w.w.w.', 'wbwbwbwb', 'wbwbwbwb', 'wwwwwwww', 'llllllll', 'bbbbbbbb', 'bbbbbbbd', '.dddddd.'],
        spring: ['...bbbbb..', '..bllllbb.', '.bl....lbb', 'bl.bbb..lb', 'bl.bwwb.lb', 'bl.blwb.lb', 'bbl....wlb', '.bblwwwlb.', '..bbbbbb.b', '........bb'],
        jewel: ['..wwwwww..', '.wllllllb.', 'wwwwwwwbbb', 'wlwllllbbb', '.wlwwlbbd.', '.blwwlbbd.', '..blwlbd..', '..blwbdd..', '...blbd...', '....bd....']
    });
    family('awake', {
        lash: ['wwb.....', '.wwb....', '..wlb...', '..wwlb..', '...wlb..', '..wwlb..', '.wwlb...', 'wwlb....'],
        glance: ['..llll..', '.lwwwwl.', 'lwbddbwl', 'lwd..dwl', 'lwd..dwl', 'lwbddbwl', '.lwwwwl.', '..bbbb..'],
        drop: ['...ww...', '...wl...', '..wwlb..', '..wllb..', '.wwllbb.', 'wwlllbbb', 'wllbbbbd', '.lbbbdd.'],
        sand: ['.ww..lb.', '.wl..bb.', '....w...', 'lw.wwl.w', 'bb.wlb.l', '....b...', '.wl..lw.', '.lb..bb.']
    });

    Object.assign(LOOKS, {'place-foreman': machine, 'place-sun': rim, 'place-clock': watch, 'place-awake': lid});
});

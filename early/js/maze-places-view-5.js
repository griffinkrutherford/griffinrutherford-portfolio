/* Four more places of js/maze-places.js: the blank side of the map, inside the locket, the coat pocket, under the bed. */
(window.MazePlaceViews = window.MazePlaceViews || []).push(function (kit, skin, tools) {
    'use strict';
    const {passing, ease, part, scene, coins, rooms, since, family, INK, TILE} = tools;
    const {street, picture, shape, still} = kit, {PLACES, mood} = window.MazePlaces, {hash, MATERIALS, FLOORS, HOMES} = street, {LOOKS} = skin.dream;
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); };
    const oval = (put, x, y, rx, ry, ink) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.6)) ** 2)); put(x - w, y + j, w * 2 + 1, 1, ink); } };
    const middle = maze => [maze.door % maze.W * TILE + 5, (maze.door / maze.W | 0) * TILE];
    const corners = (put, x, y, w, h, ink) => { for (const [a, b, i, j] of [[0, 0, 4, 1], [0, 0, 1, 4], [w - 4, 0, 4, 1], [w - 1, 0, 1, 4], [0, h - 1, 4, 1], [0, h - 4, 1, 4], [w - 4, h - 1, 4, 1], [w - 1, h - 4, 1, 4]]) put(x + a, y + b, i, j, ink); };
    const around = inner => ({ghost: (c, place, g, game, at, ...more) => mood(game) === 3 || !!inner.ghost?.(c, place, g, game, at, ...more), runner: (...all) => !!inner.runner?.(...all), hear: (...all) => inner.hear?.(...all)});

    /* ---------- The Surveyor: The Blank Side of the Map ---------- */

    const SHEET = ['#8d8576', '#c9bfa8', '#e9e0ca', '#f6f0e0', '#fffdf4'], GRAPHITE = '#7f7c86', WETINK = ['#3a2170', '#7a4ae0', '#a98aff', '#f4edff'];
    MATERIALS.paper3 = { // the back of the paper: nothing on it but fibers, and what shows through from the front
        rise: 4,
        front: (p, j) => j === 3 ? SHEET[4] : !p.left || !p.right || j === 0 ? SHEET[0] : SHEET[1],
        top: p => !p.up || !p.left ? SHEET[4] : p.down < 1 || p.right < 1 ? SHEET[1] : hash(p.x >> 1, p.y) > 0.965 ? SHEET[1] : Math.abs(Math.sin(p.x / 23) * 9 + p.y % 46 - 23) < 1 ? SHEET[2] : SHEET[3]
    };
    HOMES['place-surveyor'] = {
        step: '#ffe08a', door: ['#ffe08a', '#d9a04a', '#8a5a22'],
        draw(p) { // the folded cover of the map, stood up like a tent; the only side with a picture on it
            for (let j = 0; j < 34; j++) { const w = 12 + (j * 13 / 34 | 0); p(25 - w, 1 + j, w * 2, 1, INK); p(26 - w, 1 + j, w * 2 - 2, 1, j < 9 ? '#fff6df' : '#d9563c'); p(25, 1 + j, w - 1, 1, j < 9 ? '#e3d4b2' : '#b8402f'); }
            p(13, 1, 24, 1, INK); for (let k = 0; k < 4; k++) p(17 + k * 4, 4, 3, 3, k % 2 ? '#3f6fb5' : '#5f8f5e'); p(9, 14, 5, 1, '#ffb098'); p(8, 18, 6, 1, '#ffb098');
            p(17, 14, 16, 21, INK); p(18, 15, 14, 20, '#d9a04a'); p(20, 17, 10, 18, '#ffd977'); p(22, 19, 6, 16, '#fff2bd');
        }
    };
    /* What it has sketched so far, in pencil, a little house or a tree at a time. s solid line, c the color it gets later. */
    const SKETCHES = [
        ['......ssss..........', '....ss....ss........', '..ss........ss......', 'sscccccccccccss.....', '.scccccccccccs..ss..', '.sc.ss.cc.ss.s.sccs.', '.sc.ss.cc.ss.ssccccs', '.sccccccccccc.sccccs', '.scccsscccccs..sccs.', '.scccsscccccs...ss..', '.sssssssssssssssssss'],
        ['.........s..........', '........sss.........', '.......s.c.s........', '....ss.s.c.s.ss.....', '...s....sss....s....', 'ss.sccc.s.s.cccs.ss.', '...s....sss....s....', '....ss.s.c.s.ss.....', '.......s.c.s........', '........sss.........', '.........s..........'],
        ['....sss.......ss....', '...sccc s....s..s...', '..sccccccs..s....s..', '..sccccccs.s..ss..s.', '...sccccs.s..s..s..s', '....ssss.s..s....s..', '.....ss.s..s..cc..s.', '.....ss.s.s..cccc..s', '.....ss.ss..cccccc..', '.....ss.s..cccccccc.', 'ssssssssssssssssssss']
    ], TINTS = ['#d9765a', '#4c86c0', '#6fa06a'];
    function blankSide(stage, maze, colours) {
        const lair = PLACES.surveyor, W = maze.W * TILE, H = maze.H * TILE, spots = rooms(maze, 3, 2), ended = since(), [mx, my] = middle(maze);
        const page = now => put => spots.forEach(([x, y], n) => {
            const row = (n * 5 + 1) % 3, a = x + 5, b = y + 3; if (now < 3 && n % 3 > now) return;
            if (now === 3) { for (let k = 0; k < 14; k++) put(a + (hash(n, k) * 20 | 0), b + (hash(k, n) * 12 | 0), k % 4 ? 1 : 2, 1, k % 3 ? '#e08aa0' : GRAPHITE); return; } // rubbed out; the crumbs are still there
            SKETCHES[row].forEach((line, j) => [...line].forEach((one, i) => { if (one === 's' || one === 'c' && now > 1) put(a + i, b + j, 1, 1, one === 's' ? now > 1 ? '#3d3a4c' : GRAPHITE : TINTS[row]); }));
        });
        const inner = LOOKS[stage.air](stage, maze, colours, [0, 1, 2, 3].map(page)), {ghost, runner, hear} = around(inner);
        return {
            ownWalls: true, town: true, ghost, runner, hear, back: inner.back,
            over(c, game, time) {
                const {place, maze: live} = game, now = mood(game), put = brush(c), gone = ended(game, time);
                if (now < 3) inner.over(c, game, time);
                else { // it drew a frame round itself, and the pencil lies there
                    const k = Math.round(ease(Math.min(1, gone / 0.9)) * 120), way = [[0, 0, 1, 0, 40], [40, 0, 0, 1, 20], [40, 20, -1, 0, 40], [0, 20, 0, -1, 20]]; let n = 0; for (const [x, y, i, j, long] of way) for (let q = 0; q < long; q++) if (n++ < k) put(mx - 20 + x + i * q, my + 12 + y + j * q, 2, 2, SHEET[4]);
                    for (let q = 0; q < 22; q++) { put(mx - 11 + q, my + 24 - (q >> 1), 1, 4, INK); put(mx - 11 + q, my + 25 - (q >> 1), 1, 2, q < 3 ? '#3d3a4c' : q < 6 ? '#f2dfb8' : q > 18 ? '#e08aa0' : '#ffb03a'); }
                }
                if (now < 3) for (const {tiles, age, until} of place.lines || []) {
                    const drawn = (age - lair.warn) / lair.draw, dry = until - age, warm = Math.min(tiles.length, Math.ceil(age / lair.warn * tiles.length)); let tip = null;
                    tiles.forEach((t, k) => {
                        if (live.hidden[t] || game.fold.phase === 1 || game.fold.phase === 3) return;
                        const x = Math.round((t % maze.W + live.ox[t]) * TILE), y = Math.round(((t / maze.W | 0) + live.oy[t]) * TILE), flat = Math.abs(tiles[1] - tiles[0]) === 1;
                        if (k > drawn) { if (k < warm || age > lair.warn) for (const q of [1, 6]) flat ? put(x + q, y + 4, 3, 2, WETINK[2]) : put(x + 4, y + q, 2, 3, WETINK[2]); if (!tip && age > lair.warn - 0.4) tip = [x, y]; return; }
                        if (dry < 0.5 && (k + (t / maze.W | 0)) % 2) return; // it dries in patches
                        const b = dry < 0.5 ? 2 : 3; flat ? (put(x, y + 5 - b - 1, 10, b * 2 + 2, INK), put(x, y + 5 - b, 10, b * 2, WETINK[1]), put(x, y + 4 + b, 10, 1, WETINK[0]), put(x + (k * 3) % 6, y + 3, 4, 1, WETINK[3])) : (put(x + 5 - b - 1, y, b * 2 + 2, 10, INK), put(x + 5 - b, y, b * 2, 10, WETINK[1]), put(x + 4 + b, y, 1, 10, WETINK[0]), put(x + 3, y + (k * 3) % 6, 1, 4, WETINK[3]));
                    });
                    if (tip) for (let q = 0; q < 26; q++) { const w = q < 7 ? 1 + (q >> 1) : 4, x = tip[0] + 5 + (q >> 1), y = tip[1] + 5 - q; put(x - 1, y, w + 2, 1, INK); put(x, y, w, 1, q < 7 ? q === 4 ? INK : '#ffe08a' : q % 9 === 0 ? '#ffe08a' : '#2f6f9c'); } // the pen
                }
            },
            dots: inner.dots,
            front(c, game, ...more) { if (mood(game) < 3) inner.front?.(c, game, ...more); },
            /* The whole map is turned over like a page, from the right. */
            enter(c, old, now, p) {
                const k = ease(p), put = brush(c); c.drawImage(now, 0, 0); if (k >= 1) return;
                const edge = Math.round(W * (1 - k)), back = Math.min(edge, W - edge); c.drawImage(old, 0, 0, edge, H, 0, 0, edge, H);
                if (back > 1) { put(edge - back, 0, back, H, SHEET[2]); for (let y = 6; y < H; y += 9) put(edge - back + 3, y, Math.max(0, back - 9), 1, SHEET[1]); put(edge - back - 1, 0, 2, H, INK); put(edge - back + 1, 0, 2, H, SHEET[4]); put(edge - 5, 0, 4, H, SHEET[1]); }
                put(edge - 1, 0, 2, H, INK);
            }
        };
    }

    /* ---------- Old Flame: Inside the Locket ---------- */

    const GOLD = ['#5a2f1c', '#a8702a', '#dba545', '#f6d078', '#fff3c0'], ROSE = ['#7a2f4c', '#c9607e', '#f0a8b4', '#ffe6dc'];
    MATERIALS.poles3 = { // chased gold: a rim, and one curl to every two tiles
        rise: 5,
        front: (p, j) => j === 4 ? GOLD[4] : j === 0 ? GOLD[0] : j === 2 && p.x % 5 === 2 ? GOLD[3] : GOLD[1],
        top(p) {
            const x = p.x % 20 - 9.5, y = p.y % 20 - 9.5, r = Math.hypot(x, y), turn = (Math.atan2(y, x) / Math.PI + 1) * 3;
            return !p.up || !p.left ? GOLD[4] : p.down < 1 || p.right < 1 ? GOLD[0] : p.up === 2 || p.left === 2 || p.down === 2 || p.right === 2 ? GOLD[1] : p.up > 2 && p.left > 2 && p.down > 2 && p.right > 2 && r < 9 && Math.abs(r - 1.5 - turn) < 0.6 ? GOLD[0] : GOLD[2];
        }
    };
    HOMES['place-flame'] = {
        step: '#fff3c0', door: ['#fff3c0', '#dba545', '#5a2f1c'],
        draw(p) { // the clasp: a gold heart with a keyhole one can walk through
            const heart = (grow, ink) => { for (let j = 0; j < 34; j++) { const y = (j - 11) / 13, half = j < 11 ? 24 - Math.max(0, 5 - j) * 1.6 : 24 - Math.max(0, j - 24) * 1.1; if (y < 3) p(Math.round(25 - half - grow), 1 + j, Math.round(half * 2 + grow * 2), 1, ink); } };
            heart(1, INK); heart(0, GOLD[2]); p(20, 0, 10, 3, '#33142a'); p(22, 3, 6, 2, '#33142a'); p(4, 5, 14, 1, GOLD[4]); p(32, 5, 12, 1, GOLD[4]); p(2, 8, 1, 14, GOLD[4]); p(46, 9, 2, 14, GOLD[1]);
            for (const x of [8, 41]) { p(x - 2, 14, 5, 5, GOLD[1]); p(x - 1, 15, 3, 3, ROSE[1]); p(x - 1, 15, 1, 1, ROSE[3]); }
            oval(p, 25, 15, 9, 9, INK); p(18, 17, 15, 18, INK); oval(p, 25, 15, 7, 7, '#ffd977'); p(20, 17, 11, 18, '#ffd977'); oval(p, 25, 16, 4, 5, '#fff2bd'); p(22, 18, 7, 17, '#fff2bd');
        }
    };
    /* The two of them, cut in shell as such pictures are: light where the knife left the most. The purse large and small, the horseshoe small. */
    const CAMEO = {l: ROSE[3], m: ROSE[2], d: ROSE[1], s: ROSE[0]};
    const PURSE = ['...........llllll...........', '.........ll......ll.........', '........l....dd....l........', '.......ll...dssd...ll.......', '.....llllllllddllllllll.....', '....lmmmmmmmmmmmmmmmmmmd....', '....llllllllllllllllllld....', '...lmmdmmmmdmmmmmdmmmmddd...', '...lmmmdmmmmdmmmmdmmmdmdd...', '..lmmmmmmmmmmmmmmmmmmmmdd...', '..lmmdddmmmmmmmdddmmmmmddd..', '.lmmdmmmdmmmmmdmmmdmmmmmdd..', '.lmmsssssmmmmmsssssmmmmmdd..', '.lmsmsmsmmmmmmmsmsmsmmmmdd..', '.lmmmmmmmmlmmmmmmmmmmmmmdd..', '.lmddmmmmmlmmmmmmddmmmmddd..', '.lmmmmmmssmmmsmmmmmmmmmddd..', '..lmmmmmmmsssmmmmmmmmmddd...', '..lmmdmmmmmmmmdmmmmmmddddd..', '...llmdddmmmmddmmmmdddddd...', '.....dddddddddddddddddd.....'];
    const PURSE_SMALL = ['....llllll....', '...l..dd..l...', '..llllddllll..', '.lmmmmmmmmmmd.', '.llllllllllld.', 'lmmdmmmmdmmmdd', 'lmmmmmmmmmmmdd', 'lmsssmmsssmmdd', 'lmmmsmmmmsmmdd', 'lmmmmssmmmmmdd', 'lmmdmmmmmdmmdd', '.lmmddmmmddddd', '..dddddddddd..'];
    const SHOE_SMALL = ['...llllllll...', '.llmmmmmmmmdd.', '.lmmsmmmmsmmd.', 'lmmmmmmmmmmmdd', 'lmsssmddmsssdd', 'lmmmsd..dsmmdd', 'lmsmd....dmsmd', 'lmmmd....dmmmd', 'lmsmd....dmsmd', 'lmmmd....dmmmd', 'lmmmd....dmmmd', 'lllld....lllld', 'dddd......dddd'];
    /* A cameo, w by h: who is in it, and what has happened to it. who 0 the horseshoe, 1 the purse. */
    function cameo(put, x, y, w, h, who, now) {
        const a = x + (w >> 1), b = y + (h >> 1), rx = (w >> 1) - 1, ry = (h >> 1) - 1, wide = w > 44, s = wide ? 2 : 1;
        oval(put, a, b, rx, ry, INK); oval(put, a, b, rx - 1, ry - 1, GOLD[3]); oval(put, a, b, rx - 2, ry - 2, GOLD[1]); oval(put, a, b, rx - 3, ry - 3, now === 3 ? '#5a2c44' : ROSE[0]);
        if (now === 3) { for (const [i, j] of [[-7, -3], [6, -4], [-6, 3], [7, 4]]) put(a + i * s, b + j * s, 2, 2, GOLD[3]); return; } // only the four little claws that held the picture
        const cut = (rows, turned) => rows.forEach((row, j) => [...row].forEach((key, i) => { if (key === '.') return; const face = turned && j > rows.length * 0.42 && (i > 1 && i < row.length - 4); put(a - (row.length >> 1) + i, b - (rows.length >> 1) + j - (wide ? 0 : 1), 1, 1, face ? i === row.length >> 1 || (i + j * 3) % 11 === 0 ? ROSE[0] : ROSE[1] : CAMEO[key]); }));
        if (who) cut(wide ? PURSE : PURSE_SMALL, now > 0); // the purse has turned its back: a plain seam, and no face
        else { cut(SHOE_SMALL); if (now) put(a + 4, b, 1, 3, '#8fd0ff'); }
        if (now > 1) { let q = a + 2; for (let j = -ry + 1; j < ry; j++) { q += hash(j, who) > 0.5 ? 1 : -1; put(q, b + j, 1, 1, INK); if (j % 3 === 0) put(q + 1, b + j, 1, 1, ROSE[3]); } } // the glass has cracked
    }
    function halves(stage, maze, colours) {
        const lair = PLACES.flame, inner = LOOKS[stage.air](stage, maze, colours), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, wide = W > H, ended = since(), [mx, my] = middle(maze), groups = lair.groups(maze);
        const big = wide ? rooms(maze, 5, 4).slice(-1) : [], small = wide ? [] : rooms(maze, 4, 2).slice(-2);
        const over = [0, 1, 2, 3].map(now => shape(`place-cameos${W}${now}`, W, H, c => {
            const put = brush(c); big.forEach(([x, y]) => cameo(put, x + 1, y + 2, 48, 38, 1, now)); small.forEach(([x, y], n) => cameo(put, x + 1, y, 38, 19, n, now));
            // The hinge: knuckles on the walls between the passes, a pin through them all.
            const long = wide ? H : W, at = wide ? 125 : 95, way = i => wide ? maze.rows[i][12] === '#' : maze.rows[10][i] === '#';
            for (let i = 0; i < long / TILE; i++) if (way(i)) { const [x, y, w, h] = wide ? [at, i * TILE, 20, TILE] : [i * TILE, at, TILE, 20]; put(x, y, w, h, INK); for (let k = 1; k < 19; k++) { const ink = k < 3 ? GOLD[3] : k < 6 ? GOLD[4] : k < 11 ? GOLD[2] : k < 16 ? GOLD[1] : GOLD[0]; wide ? put(x + k, y, 1, h - 1, ink) : put(x, y + k, w - 1, 1, ink); } }
        }));
        const board = shape(`place-lid${W}`, W, H, c => { const put = brush(c); put(0, 0, W, H, INK); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const x = i % 20 - 9.5, y = j % 20 - 9.5, r = Math.hypot(x, y); put(i, j, 1, 1, i < 3 || j < 3 ? GOLD[4] : r < 9 && Math.abs(r - 1.5 - (Math.atan2(y, x) / Math.PI + 1) * 3) < 0.6 ? GOLD[1] : GOLD[2]); } });
        const pin = (put, [x, y], on, ink) => { const u = x * TILE, v = y * TILE; if (!on) { put(wide ? u + 1 : u - 1, wide ? v - 1 : v + 1, wide ? 8 : 3, wide ? 3 : 8, GOLD[1]); put(wide ? u + 1 : u + 8, wide ? v + 8 : v + 1, wide ? 8 : 3, wide ? 3 : 8, GOLD[1]); return; } put(u, v, 10, 10, INK); put(u + 1, v + 1, 8, 8, GOLD[2]); put(u + 1, v + 1, 8, 1, GOLD[4]); put(u + 1, v + 8, 8, 1, GOLD[0]); put(u + 3, v + 3, 4, 4, ink); put(u + 3, v + 3, 1, 1, ROSE[3]); };
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game, time) { inner.back(c, game, time); },
            over(c, game, time) {
                const {place} = game, now = mood(game), put = brush(c), gone = ended(game, time); c.drawImage(over[now], 0, 0); if (now < 3) inner.over(c, game, time);
                groups.forEach((group, n) => {
                    const turned = place.turned >> n & 1, soon = place.moving?.includes(n);
                    group.forEach((tiles, side) => tiles.forEach(one => { pin(put, one, now < 3 && side === turned, ROSE[1]); if (soon) corners(put, one[0] * TILE - 1, one[1] * TILE - 1, 12, 12, side === turned ? '#ffffff' : '#ffb03a'); if (soon && side !== turned) { const k = still.matches ? 2 : Math.floor((1 - place.left / lair.warn) * 5); for (let q = 0; q < k; q++) put(one[0] * TILE + 1 + q * 2, one[1] * TILE + 4, 1, 2, '#ffb03a'); } }));
                });
                if (now === 3) { const k = Math.min(6, gone * 9 | 0); put(mx - 9, my + 14, 18, 11, INK); if (k) { put(mx - 8, my + 15, 16, 9, ROSE[3]); put(mx - 7, my + 16, 14, 7, ROSE[2]); for (let q = 0; q < k; q++) put(mx - 5 + q * 2, my + 18 + (q % 2), 1, 1, ROSE[0]); } } // the picture has fallen out, face down, with a line written on it
            },
            dots: inner.dots,
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* The locket was shut: its lid splits along the hinge and both halves open. */
            enter(c, old, now, p) {
                const shut = ease(part(p, 0, 0.3)), open = ease(part(p, 0.4, 1)), put = brush(c);
                if (p < 0.4) { c.drawImage(old, 0, 0); if (wide) { const w = Math.round(shut * W / 2); c.drawImage(board, 0, 0, w, H, 0, 0, w, H); c.drawImage(board, W - w, 0, w, H, W - w, 0, w, H); } else { const h = Math.round(shut * H / 2); c.drawImage(board, 0, 0, W, h, 0, 0, W, h); c.drawImage(board, 0, H - h, W, h, 0, H - h, W, h); } return; }
                c.drawImage(now, 0, 0); if (wide) { const w = Math.round((1 - open) * W / 2); if (w) { c.drawImage(board, 0, 0, w, H, 0, 0, w, H); c.drawImage(board, W - w, 0, w, H, W - w, 0, w, H); put(w, 0, 2, H, INK); put(W - w - 2, 0, 2, H, INK); } } else { const h = Math.round((1 - open) * H / 2); if (h) { c.drawImage(board, 0, 0, W, h, 0, 0, W, h); c.drawImage(board, 0, H - h, W, h, 0, H - h, W, h); put(0, h, W, 2, INK); put(0, H - h - 2, W, 2, INK); } }
            }
        };
    }

    /* ---------- The Mitten: The Coat Pocket ---------- */

    const TWEED = ['#2a2230', '#4a3b4a', '#6b5560', '#8d7276', '#c4a58c'], STITCH = '#b98f6a', GLOVE = ['#1f4a6b', '#3f86b0', '#7fc0dc', '#d6f1f7'];
    let floorSide = 2; // which side is down: the lint collects there
    FLOORS['place-mitten'] = {base: '#1d2230', line: '#181c28', spot: '#262d3e'};
    MATERIALS['place-mitten'] = { // tweed, herringbone, with a seam along every edge
        rise: 5,
        front: (p, j) => j === 0 ? TWEED[0] : j === 4 ? TWEED[4] : !p.left || !p.right ? TWEED[0] : p.x % 5 === 2 && j === 2 ? STITCH : TWEED[1],
        top(p) {
            const near = [p.up, p.left, p.down, p.right][floorSide], edge = Math.min(p.up, p.left, p.down, p.right), rib = p.x % 12 < 6 ? p.x + p.y : p.x - p.y + 600;
            return edge === 0 ? !p.up || !p.left ? TWEED[4] : TWEED[0] : near < 2 && hash(p.x, p.y) > 0.4 ? '#d8d4dc' : edge === 2 && (p.x + p.y) % 5 < 3 ? STITCH : edge < 3 ? TWEED[2] : rib % 4 < 2 ? TWEED[2] : hash(p.x, p.y) > 0.95 ? '#c9705a' : TWEED[3];
        }
    };
    HOMES['place-mitten'] = {
        step: '#ffe08a', door: ['#ffe08a', '#d9a04a', '#8a5a22'],
        draw(p) { // a matchbox somebody has moved into, its drawer pulled out a little
            p(1, 3, 48, 32, INK); p(2, 4, 46, 30, '#e6b04a'); p(2, 4, 46, 1, '#fff0b8'); p(2, 4, 1, 30, '#fff0b8'); p(46, 5, 2, 29, '#a8702a'); p(2, 9, 45, 2, '#c9483a'); p(2, 31, 45, 3, '#5a3a44'); for (let x = 3; x < 46; x += 3) p(x, 32, 1, 1, '#a88a8a');
            p(6, 13, 9, 14, INK); p(7, 14, 7, 12, '#fff2d6'); p(10, 17, 1, 8, '#a8702a'); p(9, 15, 3, 3, '#c9483a'); p(36, 13, 9, 14, INK); p(37, 14, 7, 12, '#ffd977'); p(40, 14, 1, 12, '#8a5a22'); p(37, 19, 7, 1, '#8a5a22');
            p(17, 13, 16, 22, INK); p(18, 14, 14, 21, '#d9a04a'); p(20, 16, 10, 19, '#ffd977'); p(22, 18, 6, 17, '#fff2bd');
        }
    };
    /* What has been in there since last winter. None of it is of any use. */
    const LEFTOVERS = [
        put => { for (const [x, y, w] of [[5, 6, 16], [3, 8, 21], [4, 10, 22], [6, 12, 17]]) { put(x - 1, y - 1, w + 2, 4, INK); } for (const [x, y, w] of [[5, 6, 16], [3, 8, 21], [4, 10, 22], [6, 12, 17]]) put(x, y, w, 2, '#f4f0ea'); for (const [x, y, w] of [[8, 7, 5], [14, 9, 7], [6, 11, 6], [17, 11, 5]]) put(x, y, w, 1, '#b8b0c0'); }, // a tissue
        put => { put(3, 5, 25, 11, INK); put(4, 6, 23, 3, '#a83a56'); put(4, 6, 23, 1, '#f08a9c'); for (let x = 4; x < 27; x += 2) put(x, 9, 1, 6, '#c9506c'); }, // a comb
        put => { oval(put, 10, 10, 7, 6, INK); oval(put, 10, 10, 6, 5, '#7a3a22'); oval(put, 10, 13, 4, 1, '#d9b080'); put(6, 7, 3, 2, '#d98a5a'); oval(put, 22, 11, 5, 4, INK); oval(put, 22, 11, 4, 3, '#8a4628'); put(19, 9, 2, 1, '#e8a070'); } // two chestnuts
    ];
    function pocketView(stage, maze, colours) {
        const lair = PLACES.mitten, inner = LOOKS[stage.air](stage, maze, colours, {name: 'place-mitten', turned(d) { floorSide = d; }}), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), spots = rooms(maze, 3, 2), blocks = lair.blocks(maze);
        const clutter = shape(`place-pocket${W}`, W, H, c => { const put = brush(c); spots.forEach(([x, y], n) => { if (n % 5 !== 1) LEFTOVERS[n % 3]((a, b, w, h, ink) => put(x + a, y + b, w, h, ink)); }); });
        /* Holes in the lining: first one, with its threads, then three with daylight behind them. */
        const hole = [1, 2].map(now => shape(`place-hole${W}${now}`, W, H, c => { const put = brush(c); spots.filter((_, n) => n % 5 === 1 && (now > 1 || n < 5)).slice(0, 3).forEach(([x, y], n) => { const r = 4 + now; oval(put, x + 15, y + 9, r + 5, r, INK); oval(put, x + 15, y + 9, r + 3, r - 2, now > 1 ? '#bfe6ff' : '#5a7a9c'); for (let k = 0; k < 7; k++) put(x + 10 - r + (hash(n, k) * (r * 2 + 8) | 0), y + 9 - r + (k % 2) * r * 2 - 1, 1, 4, STITCH); }); }));
        /* A gloved finger along its w by h tiles, from the wall it comes out of. grown 0 to 1. */
        function finger(put, [x, y, w = 1, h = 1], grown) {
            const tall = h >= w, long = (tall ? h : w) * TILE, n = Math.round(long * grown), u = x * TILE, v = y * TILE; if (n < 3) return;
            for (let k = 0; k < n; k++) { const tip = Math.max(0, 3 - (n - 1 - k)), ink = k % 4 === 3 ? GLOVE[0] : GLOVE[1]; if (tall) { put(u + tip, v + k, 10 - tip * 2, 1, INK); put(u + 1 + tip, v + k, 8 - tip * 2, 1, ink); put(u + 2 + tip, v + k, 2, 1, GLOVE[2]); } else { put(u + k, v + tip, 1, 10 - tip * 2, INK); put(u + k, v + 1 + tip, 1, 8 - tip * 2, ink); put(u + k, v + 2 + tip, 1, 2, GLOVE[2]); } }
            tall ? put(u + 3, v + n - 1, 4, 1, INK) : put(u + n - 1, v + 3, 1, 4, INK); tall ? put(u + 3, v + n - 4, 2, 1, GLOVE[3]) : put(u + n - 4, v + 3, 1, 2, GLOVE[3]);
        }
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game, time) { inner.back(c, game, time); const now = mood(game); c.drawImage(clutter, 0, 0); if (now) c.drawImage(hole[Math.min(1, now - 1)], 0, 0); },
            over(c, game, time) {
                const {place} = game, now = mood(game), put = brush(c), gone = ended(game, time); inner.over?.(c, game, time);
                if (now === 3) { // turned inside out: daylight along the opening, and the other mitten
                    const h = Math.round(ease(Math.min(1, gone / 0.8)) * 11); for (let x = 0; x < W; x++) { const b = h + Math.round(Math.sin(x / 13) * 2); if (h) { put(x, 0, 1, b + 1, INK); put(x, 0, 1, b, '#d6f1ff'); put(x, 0, 1, Math.max(0, b - 5), '#ffffff'); } }
                    oval(put, mx, my + 20, 8, 9, INK); oval(put, mx, my + 20, 7, 8, '#c9403c'); put(mx - 12, my + 17, 6, 7, INK); put(mx - 11, my + 18, 5, 5, '#c9403c'); put(mx - 7, my + 26, 15, 5, INK); put(mx - 6, my + 27, 13, 3, '#fff2d6'); put(mx - 4, my + 14, 2, 4, '#ff8a7a'); return;
                }
                for (const n of place.out || []) {
                    const one = blocks[n], [x, y, w = 1, h = 1] = one;
                    if (place.open) finger(put, one, still.matches ? 1 : ease(Math.min(1, (lair.out - place.left) / 0.2, place.left / 0.2 + 0.1)));
                    else { const k = 1 - place.left / lair.warn, r = Math.round(1 + k * 3), push = still.matches ? 0 : Math.floor(time * 4) & 1; finger(put, one, 0.18 + 0.16 * k + push * 0.05); corners(put, x * TILE - 1, y * TILE - 1, w * TILE + 2, h * TILE + 2, '#ffe08a'); for (let q = 0; q < r; q++) put(x * TILE + 3 + q * 2 - (q >> 2), (y + h) * TILE - 4, 1, 2, '#ffe08a'); }
                }
            },
            dots: inner.dots,
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* One slides in from above, past the seam and the lining. */
            enter(c, old, now, p) {
                const y = Math.round((1 - ease(p)) * (H + 40)), put = brush(c); passing(c, old, now, y - 40, y, W, H);
                put(0, y - 41, W, 42, INK); put(0, y - 40, W, 40, TWEED[2]); for (let x = 1; x < W; x += 6) put(x, y - 38, 2, 36, TWEED[1]); // ribs that run the way it goes
                for (const j of [5, 33]) for (let x = 2; x < W; x += 8) put(x, y - 40 + j, 5, 1, STITCH); put(0, y - 40, W, 2, TWEED[4]);
            }
        };
    }

    /* ---------- The Left One: Under the Bed ---------- */

    const BOX = ['#4a2f2a', '#8a5f42', '#b98a5c', '#d8ae78', '#f4d6a0'], SKIN = ['#8a4a3c', '#d99a78', '#f4c4a0', '#ffe8d0'], SLEEVE = ['#2c4a7a', '#6f9cd6', '#e6f0fa'];
    FLOORS['place-leftone'] = {base: '#2b1d2c', line: '#231725', spot: '#362539'};
    MATERIALS['place-leftone'] = { // boxes nobody has opened since the move, taped shut
        rise: 6,
        front: (p, j) => j === 5 ? BOX[4] : j === 0 ? BOX[0] : p.x % 20 > 7 && p.x % 20 < 12 ? '#e6cf9a' : p.x % 20 === 0 ? BOX[0] : BOX[1],
        top: p => !p.up || !p.left ? BOX[4] : p.down < 1 || p.right < 1 ? BOX[0] : p.x % 20 > 7 && p.x % 20 < 12 ? p.x % 20 === 8 ? '#fff0c0' : '#e6cf9a' : p.y % 20 === 10 ? BOX[1] : hash(p.x >> 2, p.y) > 0.92 ? BOX[2] : BOX[3]
    };
    HOMES['place-leftone'] = {
        step: '#ffe08a', door: ['#ffe08a', '#d9a04a', '#8a5a22'],
        draw(p) { // a shoebox on its side, with tissue paper for curtains
            p(0, 2, 50, 33, INK); p(1, 3, 48, 31, '#c9506c'); p(1, 3, 48, 6, '#f08a9c'); p(1, 3, 48, 1, '#ffd0d6'); p(1, 9, 48, 1, INK); p(4, 13, 42, 21, INK); p(5, 14, 40, 20, '#4a2436');
            for (const x of [6, 36]) { for (let k = 0; k < 8; k += 2) p(x + k, 14, 1, 16 - k % 4 * 2, '#fff6ea'); p(x, 14, 8, 3, '#fff6ea'); } p(34, 4, 11, 4, '#fff2d6'); p(36, 5, 6, 1, INK); p(36, 7, 4, 1, INK);
            p(17, 15, 16, 20, INK); p(18, 16, 14, 19, '#d9a04a'); p(20, 18, 10, 17, '#ffd977'); p(22, 20, 6, 15, '#fff2bd');
        }
    };
    const LOST = [
        put => { put(4, 9, 22, 7, INK); put(5, 10, 20, 5, '#5f9c70'); put(5, 4, 10, 8, INK); put(6, 5, 8, 7, '#5f9c70'); put(6, 5, 8, 2, '#fff2d6'); put(7, 11, 3, 3, '#a8dcb0'); put(21, 11, 4, 4, '#fff2d6'); }, // a sock
        put => { put(3, 5, 24, 11, INK); put(4, 6, 22, 9, '#3f6fb5'); put(4, 6, 22, 1, '#a0c8f4'); for (let k = 0; k < 6; k++) put(7 + k * 3, 9 + k % 2 * 2, 2, 2, k % 2 ? '#ffd977' : '#f08a9c'); }, // a game with a piece missing
        put => { for (const [x, y, r] of [[9, 10, 5], [16, 8, 5], [21, 11, 4]]) oval(put, x, y, r, r - 1, '#6b5a72'); for (const [x, y, r] of [[9, 9, 4], [16, 7, 4], [21, 10, 3]]) oval(put, x, y, r, r - 1, '#a898b0'); for (const [x, y] of [[4, 5], [25, 14], [12, 14], [19, 3]]) put(x, y, 3, 1, '#a898b0'); } // dust
    ];
    function bedView(stage, maze, colours) {
        const lair = PLACES.leftone, inner = LOOKS[stage.air](stage, maze, colours), {ghost, runner, hear} = around(inner), W = maze.W * TILE, H = maze.H * TILE, ended = since(), [mx, my] = middle(maze), list = lair.hands(maze);
        const board = picture(scene(maze, 'place-leftone', null, {
            under(put) { for (let y = 0; y < H; y += 14) { put(0, y, W, 1, '#1c121e'); for (let x = (y / 14 % 3) * 40; x < W; x += 120) put(x, y, 1, 14, '#1c121e'); } for (let k = 0; k < 90; k++) put(hash(k, 1) * W | 0, hash(k, 2) * H | 0, 2, 1, '#4a3650'); },
            onto(put) { rooms(maze, 3, 2).forEach(([x, y], n) => { if (n % 4 < 3) LOST[n % 3]((a, b, w, h, ink) => put(x + a, y + b, w, h, ink)); }); }
        }));
        /* Daylight under the hem of the bedspread: none, on one side, on both; at the end somebody has lifted it. */
        const light = [1, 2, 3].map(now => shape(`place-hem${W}${now}`, W, H, c => { const put = brush(c), deep = [16, 26, 60][now - 1]; for (let x = 0; x < W; x++) for (let j = 0; j < deep; j++) { const f = 1 - j / deep; if ((x + j) % 2 || hash(x, j) > f) continue; put(x, H - 1 - j, 1, 1, f > 0.6 ? '#fff2c8' : '#e6b878'); if (now > 1) put(x, j, 1, 1, f > 0.6 ? '#fff2c8' : '#e6b878'); } }));
        function hand(put, [x, y, d], far) { // the arm along its lane; at its tip four fingers and a thumb
            const px = x * TILE + 5, py = y * TILE + 5, i = [0, -1, 0, 1][d], j = [-1, 0, 1, 0][d], n = Math.round(far * TILE);
            const slab = (a, b, w, ink) => { const long = b - a; if (long <= 0) return; if (i) put(i > 0 ? px - 5 + a : px + 5 - b, py - w, long, w * 2, ink); else put(px - w, j > 0 ? py - 5 + a : py + 5 - b, w * 2, long, ink); };
            slab(-10, n - 20, 6, INK); slab(-10, n - 21, 5, SLEEVE[1]); for (let k = 0; k < n - 24; k += 9) slab(k, k + 3, 5, SLEEVE[2]); slab(n - 24, n - 20, 7, INK); slab(n - 23, n - 21, 6, SLEEVE[0]);
            slab(Math.max(0, n - 20), n - 7, 7, INK); slab(Math.max(0, n - 20), n - 8, 6, SKIN[1]);
            for (let q = 0; q < 4; q++) { const off = -7 + q * 4, tip = n - (q === 0 || q === 3 ? 3 : 0) + (still.matches ? 0 : Math.round(Math.sin(n / 5 + q * 1.6))), a = Math.max(0, n - 9), long = tip - a; if (long < 3) continue; const cell = (from, to, side, w, ink) => { if (i) put(i > 0 ? px - 5 + from : px + 5 - to, py + side, to - from, w, ink); else put(px + side, j > 0 ? py - 5 + from : py + 5 - to, w, to - from, ink); }; cell(a, tip, off, 4, INK); cell(a, tip - 1, off + 1, 2, SKIN[1]); cell(tip - 3, tip - 1, off + 1, 2, SKIN[3]); }
        }
        return {
            ownWalls: true, town: true, ghost, runner, hear,
            back(c, game) { c.drawImage(board, 0, 0); const now = mood(game); if (now) c.drawImage(light[now - 1], 0, 0); },
            over(c, game, time) {
                const {place} = game, now = mood(game), put = brush(c), gone = ended(game, time); inner.over?.(c, game, time);
                if (now === 3) { // both of them, side by side
                    const k = Math.round((1 - ease(Math.min(1, gone / 0.7))) * 30); for (const [x, flip] of [[mx - 13 - k, 0], [mx + 2 + k, 1]]) { put(x, my + 14, 12, 13, INK); put(x + 1, my + 15, 10, 11, '#8a5630'); put(x + 2, my + 15, 8, 4, '#3a1420'); put(x + 1, my + 25, 10, 1, '#fff2d6'); put(x + (flip ? 8 : 3), my + 21, 1, 3, '#c98a52'); for (const v of [20, 22]) put(x + 4, my + v, 4, 1, '#fff2d6'); } return;
                }
                for (const one of place.hands || []) {
                    const [x, y, d] = list[one.n], far = lair.reach(one), i = [0, -1, 0, 1][d], j = [-1, 0, 1, 0][d];
                    if (one.age < lair.warn + 1.5) for (let k = 0; k < one.tiles.length; k++) { // light falls along the lane first
                        const u = (x + i * k) * TILE, v = (y + j * k) * TILE; if (k > one.age / lair.warn * one.tiles.length) break; if (k < far) continue;
                        for (const q of [1, 6]) i ? (put(u + q, v, 3, 1, '#ffe08a'), put(u + q, v + 9, 3, 1, '#ffe08a')) : (put(u, v + q, 1, 3, '#ffe08a'), put(u + 9, v + q, 1, 3, '#ffe08a'));
                    }
                    if (far > 0.2) hand(put, list[one.n], far);
                    else { const u = x * TILE, v = y * TILE; for (let k = 0; k < 4; k++) put(i ? u + (d === 3 ? 0 : 7) : u + 1 + k * 2, i ? v + 1 + k * 2 : v + (d === 2 ? 0 : 7), i ? 3 : 1, i ? 1 : 3, SKIN[2]); } // the fingertips under the hem
                }
            },
            dots: inner.dots,
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* The bedspread with its fringe is lifted, one is under it, and it falls shut behind. */
            enter(c, old, now, p) {
                const down = p < 0.45 ? ease(part(p, 0, 0.4)) : 1 - ease(part(p, 0.5, 1)), y = Math.round(down * (H + 8)), put = brush(c); c.drawImage(p < 0.45 ? old : now, 0, 0); if (y < 2) return;
                put(0, 0, W, y - 8, INK); for (let x = 0; x < W; x += 12) { put(x, 0, 12, y - 9, x % 24 ? '#a83a56' : '#c65a6c'); put(x + 5, 0, 1, y - 9, '#8a2c48'); } // stripes that run the way it falls
                put(0, y - 9, W, 2, STITCH); for (let x = 1; x < W; x += 4) put(x, y - 7, 2, 5 + (x % 3), STITCH);
            }
        };
    }

    /* ---------- What they throw ---------- */

    family('surveyor', {
        blot: ['w..ww...', '..wwwl.w', '.wwllll.', 'wwllllbb', '.wllbbb.', 'w.lbbb.d', '...bb...', '.b....b.'],
        stencil: ['wwwwwwww', 'wl.ll.lb', 'w......b', 'wl.ww.lb', 'wl.ww.lb', 'w......b', 'wl.ll.lb', 'bbbbbbbb'],
        needle: ['ww........', '.wwww.....', '.wwwwwl...', '..wwd.wlll', '..lld.dbbb', '.lllbbb...', '.bbbb.....', 'bb........'],
        chart: ['.wwwwwwww.', 'wdwwwwwwdw', 'wdlllllldw', 'wdwwlwwwdw', 'ldwlwlwwdl', 'ldlwwwlldl', 'ldbbbbbbdl', '.bbbbbbbb.']
    });
    family('flame', {
        match: ['..........', '.www......', 'wwwwl.....', 'wwwlldllll', 'wwllbdbbbb', 'llbbb.....', '.bbb......', '..........'],
        smoke: ['..www...', '.wwwll..', 'wwllwwl.', 'wlwwwllb', '.wwlllbb', 'wllbwlb.', '.lbbllbb', '..bb.bb.'],
        wax: ['...w....', '...ww...', '..www...', '..wwwl..', '.wwwwlb.', '.wwwwlb.', 'bwwwwlbb', 'bbbbbbbb'],
        tack: ['...ww...', '...ww...', '.w.wl.l.', '..wwll..', 'wwwllbbb', '..llbb..', '.l.lb.b.', '...bb...']
    });
    family('mitten', {
        wool: ['..wwww..', '.wlwwlb.', 'wlwllwlb', 'wwlwwllb', 'wllwllbb', 'lwwllbbb', '.llbbbb.', '..bbbb.b'],
        lint: ['.w..ww..', 'wwwwlw.w', '.wllwwl.', 'wwlwlllb', '.lwwllb.', 'wllllbbb', '.b.lbb..', 'b..b..b.'],
        zipper: ['wwwwwwww', 'wllwwllb', '.l.ll.l.', '..wwll..', '..w..b..', '..w..b..', '..wllb..', '...bb...'],
        toggle: ['...ww...', '..wwll..', '.wwwlll.', 'wwdwldbb', 'wwdwldbb', '.lllbbb.', '..llbb..', '...bb...']
    });
    family('leftone', {
        lace: ['.wl..wl.', 'w..ww..l', 'w..lw..l', '.wlwl.b.', '..wllb..', '.wl.lb..', 'wl...lb.', 'w.....bb'],
        fluff: ['..w.ww..', '.wwwwwl.', 'wwlwwll.', '.wwlwlbb', 'wwlllbb.', '.lwllbbb', 'w.lbbb..', '..b..b.b'],
        shoetree: ['..........', '.wwww.....', 'wwwwwl....', 'wwwwlldlww', 'wwwlldllbb', 'llllbb....', '.bbbb.....', '..........'],
        polish: ['..wwww..', '.wllllb.', 'wldddllb', 'wdwwwdlb', 'wdwlwdbb', 'lldddbbb', '.lbbbbb.', '..bbbb..']
    });
    Object.assign(LOOKS, {'place-surveyor': blankSide, 'place-flame': halves, 'place-mitten': pocketView, 'place-leftone': bedView});
});

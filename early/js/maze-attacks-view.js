/*
 * Draws the hazards of maze-attacks.js. The same three signs everywhere, readable without colour: brackets round a tile mean
 * "here, soon" and fill from below as the time runs out; anything with a dark outline and teeth is dangerous; soft round puddles only slow.
 * All pictures are made once. Nothing blinks.
 */
window.createMazeAttacksView = function (kit) {
    'use strict';
    const {pixels, sprite, art, still} = kit, TILE = pixels.TILE, INK = '#2b0f1e';
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const paint = (w, h, draw) => { const c = canvasOf(w, h), x = c.getContext('2d'); draw((a, b, i, j, colour) => { x.fillStyle = colour; x.fillRect(a, b, i, j); }, x); return c; };
    const P = {k: INK, W: '#fffaf0', w: '#d9cfe6', R: '#e2555c', r: '#ffa49a', C: '#c26e42', c: '#ffb98a', D: '#8f4527', G: '#f2b63c', g: '#fff0a8', o: '#a5681f', S: '#aeb6d4', s: '#e9eefc', x: '#636c93', B: '#9fdcff', b: '#e8f8ff', n: '#4f86c6', F: '#ff8a3c', f: '#ffe08a', E: '#c23a2e', P: '#f3e2bd', p: '#c9a878', V: '#9b6be0'};
    const THINGS = {
        penny: ['..kkkkk..', '.kcCCCCk.', 'kcCcccCDk', 'kCcCCCCDk', 'kCcCDCCDk', 'kCCcccCDk', 'kCCCCCDDk', '.kCDDDDk.', '..kkkkk..'],
        snowball: ['..kkkkk..', '.kbbbBBk.', 'kbbbBbBBk', 'kbBbbbBnk', 'kbbbBbBnk', 'kbBbbBBnk', 'kBbBBBnnk', '.kBBnnnk.', '..kkkkk..'],
        rivet: ['..kkkkk..', '.kssSSSk.', 'kssSSSSxk', 'kkkkkkkkk', '..kSSxk..', '..ksSxk..', '..kSSxk..', '..kSxxk..', '...kkk...'],
        mint: ['..kkkkk..', '.kWRRWWk.', 'kWWRWWRRk', 'kRRWWRRWk', 'kRWWkWWRk', 'kWRRWWRRk', 'kRRWWRWWk', '.kWWRRWk.', '..kkkkk..'],
        marble: ['..kkkkk..', '.kbbVVVk.', 'kbbVVRRVk', 'kbVVRRVVk', 'kVVRRVGVk', 'kVRRVGGVk', 'kVRVGGVVk', '.kVVVVVk.', '..kkkkk..'],
        key: ['..kkkk.....', '.kgGGok....', 'kgokkGokkkk', 'kGk..kGGGGk', 'kGokkGokGok', '.koGGok.kGk', '..kkkk..kkk'],
        pendulum: ['....k....', '...kok...', '..kkkkk..', '.kgGGGok.', 'kgGGGGGok', 'kgGkkkGok', 'kGGGkGGok', '.kGGGook.', '..kkkkk..'],
        ember: ['...k.k...', '..kEkEk..', '.kEFEFEk.', 'kEFFfFFEk', 'kEFffffEk', 'kEFfWfFEk', 'kEFffFFEk', '.kEEFEEk.', '..kkkkk..'],
        notice: ['kkkkkkkk.', 'kWWWWWWkk', 'kWRRRWWwk', 'kWWWWWWWk', 'kWkkkkWWk', 'kWWWWWWWk', 'kWkkkWRWk', 'kWWWWRRRk', 'kkkkkkkkk'],
        seed: ['...kk....', '..kVVk...', '.kVVVVk..', 'kVVGGVVk.', 'kVVGGVVk.', '.kVVVVk..', '..knnk...', '..knnk...', '...kk....'],
        tear: ['....k....', '...kbk...', '..kbBBk..', '.kbbBBBk.', 'kbbBBBBnk', 'kbBBBBnnk', 'kBBBBnnnk', '.kBnnnnk.', '..kkkkk..']
    };
    const turnedThing = (flat, n) => { const size = Math.max(flat.width, flat.height); return paint(size, size, (put, x) => { x.translate(size / 2, size / 2); x.rotate(n * Math.PI / 2); x.drawImage(flat, -(flat.width >> 1) - size % 2 / 2, -(flat.height >> 1) - size % 2 / 2); }); };
    const things = Object.fromEntries(Object.entries(THINGS).map(([name, rows]) => [name, [0, 1, 2, 3].map(n => turnedThing(sprite(rows, P), n))]));

    /* What fills a tile while it is dangerous: two frames each. */
    const flame = (deep, mid, light) => [0, 1].map(n => paint(TILE, TILE, put => {
        const tops = n ? [5, 2, 4, 0, 2, 5, 1, 3, 1, 5] : [4, 3, 1, 3, 0, 2, 4, 1, 3, 5];
        tops.forEach((top, x) => { put(x, top, 1, TILE - top, INK); put(x, top + 1, 1, TILE - top - 1, deep); if (x > 0 && x < 9) put(x, top + 3, 1, Math.max(0, 7 - top), mid); if (x > 2 && x < 7) put(x, top + 5, 1, Math.max(0, 5 - top), light); });
    }));
    const spikes = (deep, mid, light) => [0, 1].map(n => paint(TILE, TILE, put => {
        for (const [x, top] of n ? [[0, 2], [5, 0]] : [[0, 0], [5, 2]]) for (let y = 0; y < TILE - top; y++) { // two thick spikes, light on one side
            const w = Math.min(5, 1 + (y >> 1) * 2), a = x + ((5 - w) >> 1); put(a, y + top, w, 1, INK);
            if (w > 1) { put(a + 1, y + top, w - 2, 1, mid); put(a + 1, y + top, 1, 1, light); if (w > 3) put(a + 3, y + top, 1, 1, deep); } else put(a, y + top, 1, 1, light);
        }
    }));
    const swirl = (deep, mid, light) => [0, 1].map(n => paint(TILE, TILE, put => {
        for (const [x, y, w] of n ? [[1, 1, 7], [0, 4, 8], [2, 7, 7]] : [[0, 2, 8], [2, 5, 8], [0, 8, 6]]) { put(x, y - 1, w, 3, INK); put(x, y, w, 1, light); put(x + w - 2, y - 1, 2, 1, mid); put(x, y + 1, 2, 1, deep); }
    }));
    const LOOKS = {
        ember: flame('#c23a2e', '#ff8a3c', '#ffe08a'), flare: flame('#c2571a', '#ffb84a', '#fff3c4'), frost: spikes('#4f86c6', '#9fdcff', '#ffffff'), seed: spikes('#3f7a3a', '#6fb95a', '#d6f5a8'), rivet: spikes('#636c93', '#aeb6d4', '#ffffff'), notice: spikes('#b3372f', '#e2555c', '#ffd0c4'),
        tear: spikes('#4f86c6', '#9fdcff', '#ffffff'), hand: spikes('#a5681f', '#f2b63c', '#fff0a8'), beam: flame('#c9a24a', '#ffe08a', '#fffbe2'), gaze: swirl('#8d76b5', '#cfc2e4', '#ffffff'), gust: swirl('#8a7a9e', '#d9cfe6', '#fffaf0'),
        ring: swirl('#9b6be0', '#cfa8ff', '#ffffff'), snore: swirl('#6a7fb5', '#b5c8f0', '#ffffff'), quake: spikes('#7a4a2e', '#c98a5a', '#ffe0b8')
    };
    const steps = paint(TILE, TILE, put => { for (const [x, y] of [[1, 5], [6, 1]]) { put(x, y, 3, 4, INK); put(x, y, 2, 3, '#f0c9a0'); } });
    const PUDDLES = {custard: ['#a5681f', '#f0cf7a', '#fff0b8'], dust: ['#6c6284', '#a99fc2', '#d9d2ea'], wool: ['#8b83a8', '#e9e4f5', '#ffffff'], tide: ['#2b4f98', '#4f86c6', '#b5e0ff']};
    const puddle = ([rim, body, light]) => paint(14, 12, put => {
        const wide = [6, 10, 12, 14, 14, 14, 14, 14, 12, 12, 10, 6];
        wide.forEach((w, y) => { const x = (14 - w) >> 1; put(x, y, w, 1, rim); if (y > 0 && y < 11) put(x + 1, y, w - 2, 1, body); }); put(4, 2, 4, 1, light); put(3, 3, 2, 2, light); put(9, 7, 2, 1, light);
    }), puddles = Object.fromEntries(Object.entries(PUDDLES).map(([name, tones]) => [name, puddle(tones)]));
    const fog = paint(14, 14, put => { [6, 10, 12, 14, 14, 14, 14, 14, 14, 14, 14, 12, 10, 6].forEach((w, y) => put((14 - w) >> 1, y, w, 1, '#120818')); });
    /* The false token: the right shape, but dull, cracked and flat on the ground. It never turns. */
    const lie = paint(11, 11, put => { [5, 7, 9, 11, 11, 11, 11, 11, 9, 7, 5].forEach((w, y) => { const x = (11 - w) >> 1; put(x, y, w, 1, INK); if (y > 0 && y < 10) put(x + 1, y, w - 2, 1, y < 6 ? '#8d7a66' : '#6d5c50'); }); put(6, 1, 1, 3, INK); put(5, 4, 1, 2, INK); put(6, 6, 1, 1, INK); put(4, 7, 2, 1, INK); });
    /* Brackets that fill up: ten steps. */
    const warnings = Array.from({length: 11}, (_, n) => paint(TILE, TILE, put => {
        for (const [x, y] of [[0, 0], [6, 0], [0, 9], [6, 9]]) { put(x, y, 4, 1, '#ffe9c9'); } for (const [x, y] of [[0, 0], [9, 0], [0, 6], [9, 6]]) put(x, y, 1, 4, '#ffe9c9');
        for (let y = TILE - 1; y > TILE - 1 - n; y--) for (let x = 1; x < TILE - 1; x++) if ((x + y) % 4 < 2 && y > 0 && y < 9) put(x, y, 1, 1, '#ff7a4a');
    }));
    let selves = null;

    function draw(c, game, time) {
        if (!game.hazards) return;
        const {maze} = game, W = maze.W, rules = game.stage.attacks, moving = !still.matches, frame = moving ? Math.floor(time * 5) & 1 : 0;
        const put = (picture, x, y) => c.drawImage(picture, Math.round(x - picture.width / 2), Math.round(y - picture.height / 2)), at = t => (t % W + 0.5) * TILE, down = t => (((t / W) | 0) + 0.5) * TILE;
        for (const h of game.hazards) {
            if (!h.on) continue;
            const warned = Math.min(1, h.age / h.tell), step = Math.min(10, Math.floor(warned * 11));
            if (h.kind === 'roll') {
                if (h.age < h.tell) { for (let k = 1; k < h.count; k++) if (k <= warned * h.count) c.drawImage(warnings[step], (h.tiles[k] % W) * TILE, ((h.tiles[k] / W) | 0) * TILE); }
                const place = rules.rolled(h, 0), k = Math.max(0, Math.floor(place)), a = h.tiles[k], b = h.tiles[Math.min(h.count - 1, k + 1)], part = Math.max(0, place - k);
                let dx = b % W - a % W; const dy = ((b / W) | 0) - ((a / W) | 0); if (Math.abs(dx) > 1) dx = -Math.sign(dx);
                const x = at(a) + dx * part * TILE, y = down(a) + dy * part * TILE, turn = moving && h.age > h.tell ? Math.floor(h.age * 9) & 3 : 0;
                if (h.look === 'you') {
                    selves = selves || art.pac.map(set => set.map(picture => { const s = canvasOf(picture.width, picture.height), i = s.getContext('2d'); i.drawImage(picture, 0, 0); i.globalCompositeOperation = 'source-atop'; i.fillStyle = 'rgba(70, 40, 110, .72)'; i.fillRect(0, 0, s.width, s.height); return s; }));
                    const way = dx > 0 ? 3 : dx < 0 ? 1 : dy < 0 ? 0 : 2; put(selves[way][frame ? 2 : 0], x, y);
                } else put(things[h.look][turn], x, y);
                continue;
            }
            if (h.kind === 'leap') { // the shadow comes first
                const t = h.tiles[0], r = 3 + Math.round(warned * 7); c.fillStyle = 'rgba(18, 8, 24, .72)';
                for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); if (Math.abs(j) <= r * 0.7) c.fillRect(Math.round(at(t)) - w, Math.round(down(t)) + Math.round(j * 0.7), w * 2, 1); }
                c.drawImage(warnings[step], (t % W) * TILE, ((t / W) | 0) * TILE); continue;
            }
            if (h.kind === 'lie') { if (h.age > 0.2) put(lie, at(h.tiles[0]), down(h.tiles[0])); continue; }
            for (let k = 0; k < h.count; k++) {
                const t = h.tiles[k], since = h.age - h.tell - h.delays[k], x = (t % W) * TILE, y = ((t / W) | 0) * TILE;
                if (since > h.stay) continue;
                if (h.slow) { if (since > -0.2) { if (h.look === 'dust') put(fog, x + 5, y + 5); put(puddles[h.look] || puddles.dust, x + 5, y + 5); } continue; }
                if (since < 0) { if (h.kind !== 'trail') c.drawImage(warnings[step], x, y); continue; }
                c.drawImage(h.look === 'steps' ? steps : (LOOKS[h.look] || LOOKS.ember)[frame], x, y);
            }
            if (h.kind === 'lob' && h.age < h.tell && !h.slow) {
                const fly = Math.max(0, (h.age - Math.max(0, h.tell - 1.1)) / Math.min(h.tell, 1.1)), t = h.tiles[0];
                if (h.age >= h.tell - 1.1) put(things[h.look][moving ? Math.floor(fly * 6) & 3 : 0], at(h.from) + (at(t) - at(h.from)) * fly, down(h.from) + (down(t) - down(h.from)) * fly - Math.sin(fly * Math.PI) * 26);
            }
        }
        if (game.heavy > 0 || game.sticky) { // heavy feet: two weights
            const p = game.position(game.pac), x = Math.round((p.x + 0.5) * TILE), y = Math.round((p.y + 0.5) * TILE);
            for (const side of [-5, 2]) { c.fillStyle = INK; c.fillRect(x + side - 1, y + 5, 5, 5); c.fillStyle = '#aeb6d4'; c.fillRect(x + side, y + 6, 3, 3); }
        }
    }
    /* For packs: a thing that flies or rolls (rows, 9 x 9 or so, with colours), what fills a dangerous tile (two frames of 10 x 10), a puddle [rim, body, light] or a picture of one. */
    return Object.assign(draw, {
        addThing(name, rows, colours = P) { const flat = rows.width ? rows : sprite(rows, colours); things[name] = [0, 1, 2, 3].map(n => turnedThing(flat, n)); },
        addLook(name, frames) { LOOKS[name] = frames; }, addPuddle(name, tones) { puddles[name] = tones.width ? tones : puddle(tones); }, flame, spikes, swirl, colours: P
    });
};

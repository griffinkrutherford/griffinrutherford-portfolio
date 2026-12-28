/*
 * What the rules of the four worlds of shooter-k4-stages.js look like on the screen. Made for this site, one character is one pixel.
 */
(function () {
    'use strict';
    const K = '#07040f', {round, floor, sin} = Math;
    function bake(rows, ink) { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const x = c.getContext('2d'); rows.forEach((row, j) => [...row].forEach((k, i) => { if (ink[k]) { x.fillStyle = ink[k]; x.fillRect(i, j, 1, 1); } })); return c; }
    const mirror = rows => rows.map(r => r + [...r].reverse().slice(1).join(''));
    const put = (ctx, art, x, y) => ctx.drawImage(art, round(x) - (art.width >> 1), round(y) - (art.height >> 1));

    /* ---------- a. Moss Cathedral ---------- */
    const BUD = mirror(['...K', '..KH', '.KHH', '.KHW', 'KGHW', 'KGGH', '.KGG', '..KK']), BLOWN = [
        mirror(['....KK', '..KKPP', '.KPPKP', 'KPPPKP', 'KPPKAA', '.KKAAW', 'KPPKAA', 'KPPPKP', '.KPPKP', '..KKPP', '....KK']),
        mirror(['...KKK', '..KPPP', '.KKPQP', 'KPPKPP', 'KPQPKA', 'KPPKAW', '.KKPKA', '..KPPK', '.KPQPP', '.KPPKK', '..KK..']),
        mirror(['..K..K', '.KPKKP', '.KPPKP', 'KKKPPP', 'KPPPAA', '.KPAAW', 'KPPPAA', 'KKKPPP', '.KPPKP', '.KPKKP', '..K..K'])
    ], INKS = [{P: '#fff2f6', Q: '#ff9ac0', A: '#ffc83c'}, {P: '#ff9ac8', Q: '#fff0f8', A: '#ffe27a'}, {P: '#a8c8ff', Q: '#ffffff', A: '#ffd24a'}];
    const FLUFF = mirror(['W..W', '.W.W', '..WW', '...W', '..KK', '.KHH', '.KHW', '..KK']);
    let art = null;
    function baked(hot) { return art || (art = {bud: bake(BUD, {K, H: hot, G: '#5cb04a', W: '#ffffff'}), blown: BLOWN.map((rows, i) => bake(rows, {K, W: '#ffffff', ...INKS[i]})), fluff: bake(FLUFF, {K, H: hot, W: '#ffffff'}), leaf: ['#8ee06a', '#4c9a3c']}); }
    function garden(ctx, g, time, calm) {
        const a = baked('#ff7a5c'), {SEEDS, RIPE} = window.ShooterK4Rules;
        for (const b of g.bullets) if (b.on && b.kind) {
            const x = round(b.x), y = round(b.y);
            if (b.kind === 'bud' || b.kind === 'flower') {
                /* It hangs by a thread of root from nothing at all. */
                ctx.fillStyle = K; ctx.fillRect(x - 1, y + 3, 3, 9); ctx.fillStyle = a.leaf[1]; ctx.fillRect(x, y + 4, 1, 7); ctx.fillStyle = a.leaf[0]; ctx.fillRect(x + (b.v & 1 ? 1 : -2), y + 8, 2, 1);
            }
            if (b.kind === 'bud') put(ctx, a.bud, x, y);
            else if (b.kind === 'flower') {
                const old = b.t > RIPE, shake = old && !calm ? round(sin(b.t * 30)) : 0; put(ctx, a.blown[b.v], x + shake, y);
                /* Somebody lives in it. */
                const k = calm ? 0 : b.t * 5 + b.v * 2, bx = round(x + 5 * sin(k)), by = round(y - 5 + 2 * sin(k * 1.7)); ctx.fillStyle = K; ctx.fillRect(bx - 1, by - 1, 4, 4); ctx.fillStyle = '#ffd23c'; ctx.fillRect(bx, by, 2, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by - 1, 1, 1);
                if (old) { const left = 1 - (b.t - RIPE) / (SEEDS - RIPE), n = Math.ceil(left * 4); ctx.fillStyle = '#ff7a5c'; for (let i = 0; i < n; i++) ctx.fillRect(x - 5 + i * 3, y - 10, 2, 2); }
            } else if (b.kind === 'sprout') { ctx.fillStyle = K; ctx.fillRect(x - 2, y - 2, 4, 5); ctx.fillStyle = a.leaf[0]; ctx.fillRect(x - 1, y - 1, 2, 3); }
            else if (b.kind === 'fluff') put(ctx, a.fluff, x, y - 2);
        }
    }

    /* ---------- b. Rush Hour ---------- */
    /* Seen a little from above: a bright roof, a row of windows, somebody in most of them. The front has a lamp and a bumper. */
    const COATS = [['#f0c060', '#8c5428', '#6c3c24', '#4c2424'], ['#f08c78', '#983040', '#742034', '#48142c'], ['#84d4b8', '#2c6c64', '#1c5054', '#123c48'], ['#a0b0f0', '#445498', '#343f78', '#1c2458']], WINDOW = [['#b87c38', '#ac7034'], ['#b85848', '#ac5044'], ['#5c8c68', '#50805f'], ['#7468a8', '#685c9c']]; // hardly lighter than the coach: many small lights going past are a flicker
    let trains = null, track = null;
    function carriage(coat, long, seed, engine = true) {
        const c = document.createElement('canvas'); c.width = long + 2; c.height = 23; const x = c.getContext('2d'), [l, b, d, n] = coat, lit = WINDOW[Math.max(0, COATS.indexOf(coat))], box = (ink, px, py, w, h) => { x.fillStyle = ink; x.fillRect(px, py, w, h); };
        const parts = Math.max(1, round(long / 40)), one = floor((long + 1) / parts);
        for (let k = 0; k < parts; k++) {
            const x0 = 1 + k * one, w = k === parts - 1 ? long + 1 - x0 : one - 2; box(K, x0 - 1, 0, w + 2, 23); box(b, x0, 1, w, 20); box(l, x0, 1, w, 2); box(d, x0, 7, w, 1); box(n, x0, 17, w, 4); box(d, x0, 3, w, 1);
            for (let i = 0; i < floor(w / 9); i++) { const u = x0 + 3 + i * 9; box(d, u, 4, 5, 2); box(d, u - 1, 8, 8, 1); box(lit[(i + k + seed) & 1], u, 9, 6, 6); if ((i * 5 + k * 3 + seed) % 4) { box(b, u + 1, 12, 4, 3); box(b, u + 2, 10, 2, 3); } }
            if (k < parts - 1) { box(b, x0 + w, 4, one - w, 14); for (let j = 5; j < 18; j += 3) box(d, x0 + w, j, one - w, 1); }
            for (let i = 0; i < 2; i++) box('#0c0a18', x0 + 4 + i * (w - 14), 19, 7, 3);
        }
        if (engine) { const e = long; box(K, e - 9, 0, 11, 23); box(b, e - 8, 2, 7, 18); box(l, e - 8, 2, 6, 2); box(n, e - 8, 17, 8, 3); box(K, e - 7, 6, 6, 6); box('#a8e8ff', e - 6, 7, 5, 4); box('#ffffff', e - 1, 13, 2, 3); box('#ff5060', e - 1, 17, 2, 3); x.clearRect(e, 0, 2, 3); x.clearRect(e + 1, 3, 1, 3); }
        return c;
    }
    const flip = art => { const c = document.createElement('canvas'); c.width = art.width; c.height = art.height; const x = c.getContext('2d'); x.translate(art.width, 0); x.scale(-1, 1); x.drawImage(art, 0, 0); return c; };
    function rails(ctx, g, time, calm) {
        if (!track) { track = document.createElement('canvas'); track.width = 180; track.height = 15; const x = track.getContext('2d'); for (let i = 0; i < 180; i += 6) { x.fillStyle = '#0a0a18'; x.fillRect(i, 0, 4, 15); x.fillStyle = '#2c2438'; x.fillRect(i + 1, 1, 2, 13); } for (const y of [3, 10]) { x.fillStyle = '#0a0a18'; x.fillRect(0, y - 1, 180, 4); x.fillStyle = '#6c7490'; x.fillRect(0, y, 180, 1); x.fillStyle = '#343a54'; x.fillRect(0, y + 1, 180, 1); } }
        if (!trains) trains = COATS.map((coat, i) => { const a = carriage(coat, window.ShooterK4Rules.LONG, i); return [flip(a), a]; });
        const lanes = g.rules.trains.lanes || [0, 1, 2];
        for (const k of lanes) {
            const r = g.rails[k], y = r.y; ctx.drawImage(track, 0, y - 7);
            for (const side of [0, 1]) { const at = side ? 174 : 1, here = r.on && r.tell > 0 && (r.dir > 0 ? !side : side), lit = here; /* steady: a lamp that blinks over a full picture flickers */ ctx.fillStyle = K; ctx.fillRect(at - 1, y - 17, 7, 9); ctx.fillStyle = lit ? '#ffd84a' : here ? '#7c4a20' : '#2c2438'; ctx.fillRect(at, y - 16, 5, 7); }
            if (r.on && r.tell > 0) { /* Arrows on the rails: from this side, that way. */
                const go = calm ? 0 : floor((1.7 - r.tell) * 4) % 12; ctx.fillStyle = '#ffd84a'; for (let i = 0; i < 4; i++) { const x = r.dir > 0 ? 10 + i * 12 + go : 169 - i * 12 - go; for (let j = 0; j < 4; j++) { ctx.fillRect(x + r.dir * j, y - 4 + j, 2, 1); ctx.fillRect(x + r.dir * j, y + 3 - j, 2, 1); } }
            }
            if (r.on && !r.tell) {
                const x = round(r.x), left = r.dir > 0 ? x - r.len - 1 : x - 1;
                ctx.drawImage(trains[r.look % 4][r.dir > 0 ? 1 : 0], left, y - 11);
                /* Light falls ahead of it. */
                ctx.fillStyle = '#ffe9a0'; for (let i = 0; i < 26; i += 2) for (let j = -(i >> 2) - 1; j <= (i >> 2) + 1; j++) if ((j + (i >> 1)) % (i > 14 ? 3 : 2) === 0) ctx.fillRect(x + r.dir * (i + 3), y + 4 + j, 1, 1);
                if (r.ridden) { ctx.fillStyle = K; const n = Math.min(5, floor(r.ridden / .18)); ctx.fillRect(round(g.ship.x) - 14, round(g.ship.y) + 11, 29, 5); for (let i = 0; i < 5; i++) { ctx.fillStyle = i < n ? '#ffd84a' : '#4a4266'; ctx.fillRect(round(g.ship.x) - 12 + i * 5, round(g.ship.y) + 12, 4, 3); } }
                /* The last window: somebody waves at whoever has come along. */
                if (r.paid) { const wx = round(r.x - r.dir * (r.len - 8)); ctx.fillStyle = K; ctx.fillRect(wx - 2, y - 19 + (calm ? 0 : floor(time * 4) & 1), 5, 9); ctx.fillStyle = '#ffd0a8'; ctx.fillRect(wx - 1, y - 18 + (calm ? 0 : floor(time * 4) & 1), 3, 3); ctx.fillRect(wx, y - 15, 1, 5); }
            }
        }
        if (g.rules.trains.sleeper) for (const w of g.stage.waves) {
            const age = g.stageTime - w.at; if (age < 0) continue; const back = w.path[0] === '~', y = {1: 58, 2: 88, 3: 118}[w.path.at(-1)], pace = g.rules.trains.pace, front = pace * age, last = front - pace * (w.n - 1) * w.gap - 32; if (last > 190) continue;
            const art = nightCars[w.n + (w.gap * 1000 | 0) * 10] || (nightCars[w.n + (w.gap * 1000 | 0) * 10] = [0, 1].map(k => { const a = sleeping(COATS[3 - k], round(front - last), w.n, pace * w.gap); return a; })); ctx.drawImage(art[back ? 1 : 0], round(back ? 180 - front : last), y - 14);
        }
    }
    const nightCars = {};
    /* The sleeping car: one tall window for each berth. */
    function sleeping(coat, long, n, step) {
        const c = document.createElement('canvas'); c.width = long; c.height = 29; const x = c.getContext('2d'), [l, b, d, k] = coat; x.fillStyle = K; x.fillRect(0, 0, long, 29); x.fillStyle = b; x.fillRect(1, 1, long - 2, 25); x.fillStyle = l; x.fillRect(1, 1, long - 2, 2); x.fillStyle = k; x.fillRect(1, 22, long - 2, 4); x.fillStyle = d; x.fillRect(1, 3, long - 2, 1);
        for (let i = 0; i < n; i++) { const u = round(16 + i * step); x.fillStyle = K; x.fillRect(u - 10, 4, 20, 19); x.fillStyle = '#141c40'; x.fillRect(u - 9, 5, 18, 17); x.fillStyle = '#28346c'; x.fillRect(u - 9, 5, 18, 2); }
        return c;
    }

    /* ---------- c. Small Talk ---------- */
    const PAPER = '#d6cae2', SAID = '#4a2c5c', FACES = [['.#...#.', '.......', '#.....#', '.#...#.', '..###..'], ['.#...#.', '.......', '..###..', '.#...#.', '#.....#']];
    function box(ctx, x, y, w, h, ink, edge) { ctx.fillStyle = edge; ctx.fillRect(x + 1, y - 1, w - 2, h + 2); ctx.fillRect(x - 1, y + 1, w + 2, h - 2); ctx.fillRect(x, y, w, h); ctx.fillStyle = ink; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2); }
    function speech(ctx, g, time, calm) {
        const t = g.talk, {letter, write} = window.ShooterLetters; void letter; if (g.neighbor.on) neighborly(ctx, g, time, calm);
        /* It is beaten. It has not finished. */
        if (g.boss.on && g.boss.dying > .25) { const bx = round(g.boss.x); box(ctx, bx - 64, 114, 128, 16, PAPER, K); ctx.fillStyle = PAPER; ctx.fillRect(bx - 3, 108, 6, 7); write(ctx, 'ANYWAY, WHERE WAS I?', bx, 122, SAID, FLAT); return; }
        if (!t.on) return;
        const x = round(t.x), y = round(t.y), h = t.half, cross = t.state === 'cross', shake = cross && !calm ? round(sin(t.t * 40) * (1 - t.t / 1.3) * 2) : 0, pop = Math.min(1, t.t * 8), hh = round(8 * (t.state === 'ask' ? pop : 1)), text = t.state === 'ask' ? t.text : cross ? t.outcome === -1 ? 'WELL! REALLY!' : 'I SAID...' : 'HOW NICE!';
        /* The tail goes up to whoever is speaking. */
        const tx = Math.max(x - h + 8, Math.min(x + h - 8, round(t.px))), top = Math.max(round(t.py) + 9, y - 22); for (let j = top; j < y - hh; j++) { const half = Math.max(0, round((j - top) / (y - hh - top || 1) * 4)); ctx.fillStyle = K; ctx.fillRect(tx - half - 1, j, half * 2 + 3, 1); ctx.fillStyle = PAPER; ctx.fillRect(tx - half, j, half * 2 + 1, 1); }
        box(ctx, x - h + shake, y - hh, h * 2, hh * 2, cross ? '#ffd0d0' : PAPER, K); if (pop === 1) write(ctx, text, x + shake, y, cross ? '#b02848' : SAID, FLAT);
        if (t.state === 'ask') { const left = 1 - t.t / t.left; ctx.fillStyle = left < .3 ? '#ff5a78' : '#b8a0d0'; ctx.fillRect(x - h + 3, y + 6, round((h * 2 - 6) * left), 1); }
        for (const a of t.answers) if (a.on) {
            const ax = round(a.x), ay = round(a.y), w = a.half; ctx.fillStyle = K; ctx.fillRect(ax - 1, y + hh + 1, 3, ay - y - hh - 6); ctx.fillStyle = PAPER; ctx.fillRect(ax, y + hh, 1, ay - y - hh - 5);
            box(ctx, ax - w + 1, ay - 5, w * 2 - 2, 10, '#3c2850', a.got ? '#ffffff' : '#b8a0d0'); if (a.got) { ctx.fillStyle = '#7a5aa8'; ctx.fillRect(ax - w + 2, ay - 4, round((w * 2 - 4) * Math.min(1, a.got / window.ShooterK4Rules.CHOOSE)), 8); }
            write(ctx, a.text, ax, ay, '#ffffff', FLAT);
            /* Where it is made easy, every answer has a face. */
            if (t.marks) { const rows = FACES[a.polite ? 0 : 1]; ctx.fillStyle = K; ctx.fillRect(ax - 5, ay + 6, 11, 9); ctx.fillStyle = a.polite ? '#8cf0b0' : '#ff9ab0'; rows.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '#') ctx.fillRect(ax - 3 + i, ay + 8 + j, 1, 1); }); }
        }
    }
    const FLAT = {edge: ''};
    const SIGNS = {comma: ['.KKK.', 'KWWHK', 'KWHHK', 'KHHHK', '.KHHK', 'KHHK.', 'KKK..'], bang: ['.KKK.', 'KWHHK', 'KWHHK', 'KWHHK', 'KHHHK', '.KHK.', 'KKKKK', 'KWHHK', 'KHHHK', '.KKK.'], query: ['.KKKKK.', 'KWHHHHK', 'KHHKHHK', '.KKKHHK', '..KHHK.', '..KHHK.', '..KKKK.', '..KWHK.', '..KHHK.', '...KK..']};
    let signs = null;
    function marks(ctx, g) { signs = signs || Object.fromEntries(Object.entries(SIGNS).map(([k, rows]) => [k, bake(rows, {K, W: '#ffffff', H: '#ff6a92'})])); for (const b of g.bullets) if (b.on && signs[b.kind]) { put(ctx, signs[b.kind], b.x, b.y); if (b.kind === 'bang' && b.t < .55) { ctx.fillStyle = '#ffffff'; const n = floor(b.t / .14); for (let i = 0; i < n; i++) ctx.fillRect(round(b.x) + 6, round(b.y) + 3 - i * 3, 2, 2); } } }
    /* The neighbor: curlers, pearls, and a smile that is a little wider each time. */
    let heads = null; const HAIR = ['#ffd8f0', '#d890d0', '#94589c', '#50306c'], SKIN = ['#fff0d8', '#ffd0b0', '#e09c90', '#a06480'], DRESS = ['#d8ffe8', '#84d8b0', '#409880', '#205c5c'], tone4 = (list, v) => list[Math.max(0, Math.min(3, floor(v * 4)))];
    function drawn(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), full = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ink = fn(i - w / 2 + .5, j - h / 2 + .5); if (ink) { full[j * w + i] = 1; x.fillStyle = ink; x.fillRect(i, j, 1, 1); } } x.fillStyle = K; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!full[j * w + i] && (i && full[j * w + i - 1] || i < w - 1 && full[j * w + i + 1] || full[(j - 1) * w + i] || full[(j + 1) * w + i])) x.fillRect(i, j, 1, 1); return c; }
    function neighborly(ctx, g, time, calm) {
        const o = g.neighbor;
        heads = heads || [0, 1, 2, 3, 4, 5, 6].map(n => { const k = 1 + n * .07, wide = 7 + n * 1.5; return drawn(round(66 * k), round(62 * k), (px, py) => {
            const x = px / k, y = py / k, ax = Math.abs(x), face = Math.hypot(x / 16, (y + 4) / 17), curl = Math.min(...[[-15, -14], [-8, -22], [0, -25], [8, -22], [15, -14], [-19, -4], [19, -4]].map(([a, b]) => Math.hypot(x - a, y - b)));
            if (curl < 6.4) return curl > 5.2 ? HAIR[3] : Math.abs((x + y + 90) % 4) < 1.1 ? HAIR[2] : tone4(HAIR, curl / 8 + .1); if (face < 1) {
                const smile = y - 5 + x * x * .018 * (n > 3 ? 1.3 : 1), open = 1.6 + n * .7; if (ax < wide && Math.abs(smile) < open * Math.sqrt(1 - (x / wide) ** 2) + .5) return Math.abs(smile) < .5 ? '#803050' : n > 4 && floor(x + 60) % 3 === 0 ? '#803050' : '#ffffff'; if (Math.hypot(ax - 11, y - 2) < 3) return '#ff9ab0'; return tone4(SKIN, .12 + face * .35 + (y + 20) / 90 + x / 90); }
            if (y > 12 && y < 17 && ax < 9) return floor(x + 60) % 3 ? '#ffffff' : '#c8b8d8'; if (y > 12 && ax < 10 + (y - 12) * 1.25) return floor(x + 90) % 8 < 1 || floor(y + 60) % 8 < 1 ? DRESS[0] : tone4(DRESS, .3 + ax / 60 + (y - 12) / 50); return null; }); });
        const art = heads[Math.min(6, o.n)], bob = calm ? 0 : round(sin(time * 2)), x = round(o.x), y = round(o.y) + bob, k = 1 + Math.min(6, o.n) * .07; put(ctx, art, x, y);
        /* The eyes do not blink. At the fifth answer they stop looking at the ship, and look at you. */
        for (const side of [-1, 1]) { const ex = x + round(side * 6 * k), ey = y - round(7 * k), r = o.n > 3 ? 4 : 3, l = o.n > 4 ? 0 : Math.max(-1, Math.min(1, round((g.ship.x - x) / 40))); ctx.fillStyle = K; ctx.fillRect(ex - r - 1, ey - r, r * 2 + 3, r * 2 + 1); ctx.fillRect(ex - r, ey - r - 1, r * 2 + 1, r * 2 + 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(ex - r, ey - r, r * 2 + 1, r * 2 + 1); ctx.fillStyle = '#409880'; ctx.fillRect(ex - 1 + l, ey - 1, 3, 3); ctx.fillStyle = K; ctx.fillRect(ex + l, ey, 1, 1); }
        for (let i = 0; i < o.of; i++) { ctx.fillStyle = K; ctx.fillRect(90 - o.of * 5 + i * 10, 5, 9, 7); ctx.fillStyle = i < o.n ? '#8cf0b0' : '#5a4470'; ctx.fillRect(91 - o.of * 5 + i * 10, 6, 7, 5); }
        /* The fence is between you. */
        const fy = round(o.y) + round(24 * k); for (let i = -5; i <= 5; i++) { const fx = x + i * 10; ctx.fillStyle = K; ctx.fillRect(fx - 4, fy - 5, 9, 17); ctx.fillStyle = '#fff4f8'; ctx.fillRect(fx - 3, fy - 2, 7, 13); ctx.fillRect(fx - 1, fy - 4, 3, 2); ctx.fillStyle = '#c0a8d0'; ctx.fillRect(fx + 2, fy - 2, 2, 13); } ctx.fillStyle = '#d8c4e4'; ctx.fillRect(x - 54, fy + 3, 108, 2);
    }

    /* ---------- d. The Lamp Under the Stairs ---------- */
    /* What is not in the light is a pair of eyes. */
    function eyes(ctx, e, time) {
        const x = round(e.x), y = round(e.y), shut = (time * .7 + e.n * .37) % 1 > .92; if (shut) return; const big = e.role === 'heavy' || e.role === 'rock' ? 4 : 3;
        for (const s of [-1, 1]) { ctx.fillStyle = K; ctx.fillRect(x + s * big - 2, y - 2, 4, 5); ctx.fillStyle = e.role === 'captor' ? '#ff9a80' : '#ffe08c'; ctx.fillRect(x + s * big - 1, y - 1, 2, 3); ctx.fillStyle = K; ctx.fillRect(x + s * big - (e.n & 1), y, 1, 1); }
    }
    const SHADE = mirror(['.....KK', '.....KG', '...KKGG', '..KGGHH', '.KGGHHH', 'KGGHHHH', 'KKKKKKK']), BULB = mirror(['.KYY', 'KYWW', 'KYWW', 'KYYW', '.KYY', '..KK']), MOTHS = [mirror(['KK..K.', 'KPPKKP', '.KPPPH', '..KPHH', '...KPH', '....KK']), mirror(['......', '...KKK', '.KKPPH', 'KPPPHH', 'KPPKPH', '.KK.KK'])];
    let dark = null;
    function lampLight(ctx, g, time, calm) {
        const {lamp, dread, ship} = g; dark = dark || {shade: bake(SHADE, {K, G: '#3c7c5c', H: '#78c08c'}), bulb: bake(BULB, {K, Y: '#ffd860', W: '#ffffff'}), moths: MOTHS.map(m => bake(m, {K, P: '#ffb090', H: '#fff0d8'}))};
        /* The cord is tied somewhere further up than there is a ceiling. */
        const x0 = 90, y0 = -50; for (let k = 0; k < 60; k++) { const f = k / 60, x = round(x0 + (lamp.x - x0) * f), y = round(y0 + (lamp.y - y0) * f); if (y < 0) continue; ctx.fillStyle = K; ctx.fillRect(x - 1, y, 3, 2); ctx.fillStyle = '#8c7c60'; ctx.fillRect(x, y, 1, 2); }
        const s = sin(lamp.a), c = Math.cos(lamp.a); window.ShooterPixels.turned(ctx, dark.shade, lamp.x - 3 * s, lamp.y - 3 * c, -lamp.a); put(ctx, dark.bulb, lamp.x + 4 * s, lamp.y + 4 * c + 1);
        if (lamp.lit > 0) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; ctx.fillRect(round(lamp.x + Math.cos(a) * 11), round(lamp.y + sin(a) * 11), 2, 2); } }
        for (const b of g.bullets) if (b.on && b.kind === 'moth') put(ctx, dark.moths[calm ? 0 : floor(b.t * 10) & 1], b.x, b.y);
        if (g.state !== 'play' || ship.dead > 0 || g.stage.kind === 'dance') return;
        /* In the dark the ship cannot be hit: a small moon says so. And then somebody begins to look. */
        const x = round(ship.x), y = round(ship.y); if (!g.lit(ship.x, ship.y)) { ctx.fillStyle = K; ctx.fillRect(x + 8, y - 13, 7, 7); ctx.fillStyle = '#b8d8ff'; ctx.fillRect(x + 9, y - 12, 3, 5); ctx.fillRect(x + 11, y - 8, 3, 1); ctx.fillRect(x + 11, y - 12, 2, 1); }
        const n = dread.grip > 0 ? 5 : floor(dread.t / dread.most * 5); for (let i = 0; i < n; i++) { const a = 2.2 + i * 1.25, ex = Math.max(6, Math.min(174, round((dread.grip > 0 ? dread.x : x) + Math.cos(a) * 21))), ey = Math.min(264, round((dread.grip > 0 ? dread.y : y) + sin(a) * 15)); for (const d of [-2, 2]) { ctx.fillStyle = K; ctx.fillRect(ex + d - 2, ey - 2, 4, 5); ctx.fillStyle = '#ff9a80'; ctx.fillRect(ex + d - 1, ey - 1, 2, 3); } }
        if (dread.grip > 0) { /* Fingers close from both sides. Whoever moves away is not there any more. */
            const k = 1 - dread.grip / window.ShooterK4Rules.GRIP, reach = round(30 - 20 * k), dx = round(dread.x), dy = round(dread.y); for (const side of [-1, 1]) for (let f = 0; f < 4; f++) { const fy = dy - 10 + f * 6, from = side * (reach + (f === 0 || f === 3 ? 3 : 0)); ctx.fillStyle = K; ctx.fillRect(dx + (side < 0 ? from - 22 : from - 1), fy - 1, 23, 6); ctx.fillStyle = '#4c4470'; ctx.fillRect(dx + (side < 0 ? from - 21 : from), fy, 21, 4); ctx.fillStyle = '#a89cd0'; ctx.fillRect(dx + (side < 0 ? from - 3 : from), fy, 3, 2); }
        }
    }

    window.ShooterK4Look = {
        eyes,
        under(ctx, g, time, calm) { if (g.rules.trains) rails(ctx, g, time, calm); },
        over(ctx, g, time, calm) { if (g.rules.bloom) garden(ctx, g, time, calm); if (g.rules.talk) { speech(ctx, g, time, calm); marks(ctx, g); } if (g.rules.lamp) lampLight(ctx, g, time, calm); }
    };
})();

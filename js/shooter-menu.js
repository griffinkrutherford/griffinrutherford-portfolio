/*
 * What Kaleidovoid's menus look like (js/arcade-menu.js lays the real buttons over them). Every one is the game's own picture, 180 by 270, with the
 * sky mirrored around it. The ship is the cursor, every choice is a slice of glass, a harder game folds the picture tighter, a pause is a stopped
 * tape, and the last ship takes the picture with it.
 *
 *   ArcadeMenu.create({look: ShooterMenu.create(), info: () => ({...})})
 *     info: {scene(ctx, id, time) paints the sky of a stage, sky(ctx, worldId, time) that of a world, frame: the game's canvas, ship, best, home: a stage id,
 *            hues: five colors, difficulty, difficulties: [{id, name, lives}], worlds: [{id, name, stops: [{id, name, kind, high, open, cleared, clean}]}],
 *            fighter(id): its picture, met(id): was it ever won, ending: which one, more: is anything still locked, chosen, stage, place, rows, score, chain, touch, first, run: the game itself}
 */
window.ShooterMenu = (() => {
    'use strict';
    const {canvas, dither, hash, ranks, viewOf, drawView, among, small, FACES} = window.ArcadeMenu, face = FACES.shooter, fold = (text, wide) => window.ArcadeMenu.fold(text, wide, small(face)), createPen = ctx => window.ArcadeMenu.createPen(ctx, face);
    const W = 180, H = 270, MID = W / 2;
    const INK = '#07040f', NIGHT = '#0a0820', SUN = '#ffd93d', ICE = '#7ffcff', WHITE = '#ffffff', PALE = '#cfc8e6', DIM = '#8a86c8', RIM = '#4a4680', RED = '#ff5c5c';
    const GLASS = {
        calm: ['#7fe6ee', '#3fb0c8', '#2a7ab8', '#b8f0ff', '#1f5a94', '#69d9be'], drift: ['#5ff2ff', '#ff5fa2', '#ffd93d', '#9a5cff', '#1fd0a8', '#ff8a4d', '#2a5cff'],
        fever: ['#ff5a3c', '#ffd93d', '#ff8a4d', '#ff4f8b', '#c02a6a', '#fff27a'], abyss: ['#5a2a8a', '#a8243c', '#2a1a5a', '#e0304c', '#4a1440', '#6a3ac8']
    };
    const FOLDS = {calm: [4, 7], drift: [6, 11], fever: [9, 13], abyss: [14, 15]}; // mirrors, and pieces of glass between them
    const EDGE = {edge: INK}, CENTER = {align: 'center', edge: INK}, PLAIN = {align: 'center'}, NOTE = {align: 'center', mixed: true}, LIT = {...NOTE, edge: INK}; // NOTE and LIT: longer texts and codes, in the small letters
    const count = n => n.toLocaleString('en-US');
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const tone = (hex, k) => rgb(hex).map(v => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1)))));
    const word = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, LEAD = word(rgb(INK));

    /* ---------- Glass ---------- */

    const kept = new Map();
    function once(key, build) { if (!kept.has(key)) { if (kept.size > 90) kept.clear(); kept.set(key, build()); } return kept.get(key); }

    /* Loose pieces of glass, seen flat: a color, a lit side, a dark side and lead around it. Time lets them drift. */
    function pieces(data, w, h, seed, many, tones, t) {
        const seeds = [];
        for (let i = 0; i < many; i++) seeds.push([(hash(seed, i) + Math.sin(t * .22 + i * 2.4) * .07) * w, (hash(i, seed + 9) + Math.cos(t * .17 + i * 1.7) * .09) * h, tones[i % tones.length]]);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            let near = 1e9, next = 1e9, a = seeds[0], b = a;
            for (const s of seeds) { const dx = x - s[0], dy = y - s[1], d = dx * dx + dy * dy; if (d < near) { next = near; b = a; near = d; a = s; } else if (d < next) { next = d; b = s; } }
            const rim = (next - near) / (2 * Math.hypot(a[0] - b[0], a[1] - b[1]) + .01);
            data[y * w + x] = rim < .62 ? LEAD : rim < 1.7 ? a[2][(x - a[0]) * .8 + y - a[1] < 0 ? 1 : 2] : a[2][0];
        }
    }
    /* A real kaleidoscope: the mirrors never move (one table says which piece of glass each pixel shows), the glass behind them does. */
    function createWheel(r, id, hole, seed) {
        const [folds, many] = FOLDS[id], size = r * 2 + 1, half = Math.PI / folds, w = r + 1, h = Math.ceil(r * Math.sin(half)) + 1, from = new Int32Array(size * size).fill(-1);
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
            const d = Math.hypot(x, y); if (d > r + .3 || d < hole) continue;
            let a = (Math.atan2(y, x) % (2 * half) + 2 * half) % (2 * half); if (a > half) a = 2 * half - a;
            from[(y + r) * size + x + r] = Math.min(h - 1, Math.round(d * Math.sin(a))) * w + Math.min(w - 1, Math.round(d * Math.cos(a)));
        }
        const picture = canvas(size, size), ctx = picture.getContext('2d'), image = ctx.createImageData(size, size), out = new Uint32Array(image.data.buffer), glass = new Uint32Array(w * h);
        const tones = GLASS[id].map((c, i) => [word(tone(c, .78 + i % 3 * .16)), word(tone(c, 1.5)), word(tone(c, .5))]);
        let shown = -1;
        return (pen, x, y, t) => {
            const now = Math.floor(t * 20);
            if (now !== shown) { shown = now; pieces(glass, w, h, seed, many, tones, t); for (let i = 0; i < from.length; i++) out[i] = from[i] < 0 ? 0 : glass[from[i]]; ctx.putImageData(image, 0, 0); }
            pen.center(picture, x, y);
        };
    }
    const wheel = (pen, x, y, r, id, t, {hole = 0, seed = 7} = {}) => once(`wheel ${r} ${id} ${hole} ${seed}`, () => createWheel(r, id, hole, seed))(pen, x, y, t);
    const ring = (pen, x, y, r, colour) => pen.center(once(`ring ${r} ${colour}`, () => {
        const c = canvas(r * 2 + 1, r * 2 + 1), g = c.getContext('2d'); g.fillStyle = colour;
        for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d <= r + .3 && d > r - 1.7) g.fillRect(i + r, j + r, 1, 1); }
        return c;
    }), x, y);

    /* ---------- Sky ---------- */

    const pane = canvas(W, H), paneCtx = pane.getContext('2d', {alpha: false});
    const everything = (pen, m, run) => run(-m.out.left, -m.out.top, m.out.left + W + m.out.right, m.out.top + H + m.out.bottom);
    /* The picture on the pane, mirrored to every side until the window is full; dimmer out there, so that the picture itself stands out. */
    function spread(pen, m, dim) {
        const {ctx} = pen, {left, top, right, bottom} = m.out;
        for (let a = -Math.ceil(left / W); a <= Math.ceil(right / W); a++) for (let b = -Math.ceil(top / H); b <= Math.ceil(bottom / H); b++) {
            ctx.save(); ctx.translate(a * W + (a & 1 ? W : 0), b * H + (b & 1 ? H : 0)); ctx.scale(a & 1 ? -1 : 1, b & 1 ? -1 : 1); ctx.drawImage(pane, 0, 0); ctx.restore();
        }
        if (dim) everything(pen, m, (...box) => pen.veil(...box, INK, dim));
        if (left) pen.veil(-left, -top, left, top + H + bottom, INK, .5); if (right) pen.veil(W, -top, right, top + H + bottom, INK, .5);
    }
    const backdrop = (pen, m, id, dim = 0) => { m.info.scene(paneCtx, id, (m.still ? 0 : m.t) + 7); spread(pen, m, dim); };
    function lens(pen, m, x, y, r, id, dim, rim, t) {
        const size = r * 2 + 1, mask = once(`mask ${r}`, () => { const c = canvas(size, size); createPen(c.getContext('2d')).disc(r, r, r, '#fff'); return c; }), c = once(`lens ${r}`, () => canvas(size, size)), g = c.getContext('2d');
        m.info.sky(paneCtx, id, t); g.globalCompositeOperation = 'source-over'; g.drawImage(pane, MID - r, 120 - r, size, size, 0, 0, size, size); createPen(g).veil(0, 0, size, size, INK, dim);
        g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); pen.center(c, x, y); ring(pen, x, y, r, rim);
    }
    /* A quiet night in the tall picture, for lists and charts; around it the same sky as around the first screen. */
    /* A sky seen from far away: lit up until it clearly is one, so that only a locked one is dark. */
    const distant = (m, world, r) => once(`distant ${r} ${world.id}`, () => {
        const size = r * 2 + 1, c = canvas(size, size), g = c.getContext('2d', {willReadFrequently: true}), copy = canvas(size, size);
        m.info.sky(paneCtx, world.id, 5); const near = canvas(size * 2, size * 2); near.getContext('2d').drawImage(pane, MID - r * 2, 120 - r * 2, size * 2, size * 2, 0, 0, size * 2, size * 2);
        g.drawImage(window.ShooterPixels.sized(near, size, size), 0, 0); // every second pixel of every second row
        const light = () => { const {data} = g.getImageData(0, 0, size, size); let sum = 0; for (let i = 0; i < data.length; i += 4) sum += Math.max(data[i], data[i + 1], data[i + 2]); return sum / (size * size); };
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3 && light() < 120; i++) { copy.getContext('2d').drawImage(c, 0, 0); g.drawImage(copy, 0, 0); }
        if (light() < 120) createPen(g).veil(0, 0, size, size, world.hue, .5);
        g.globalCompositeOperation = 'destination-in'; g.drawImage(once(`mask ${r}`, () => { const k = canvas(size, size); createPen(k.getContext('2d')).disc(r, r, r, '#fff'); return k; }), 0, 0);
        return c;
    });
    function night(pen, m) {
        backdrop(pen, m, m.info.home, .3); pen.box(0, 0, W, H, NIGHT);
        for (let i = 0; i < W * H / 700; i++) { const k = hash(i, 3); pen.box(hash(5, i) * W, (hash(i, 5) * H + (m.still ? 0 : m.t * (1 + k * 4))) % H, 1, 1, k > .8 ? WHITE : k > .5 ? DIM : RIM); }
    }
    const blink = m => m.still || m.t % 1.2 < .8; // slower than one flash a second

    /* ---------- Pieces every screen uses ---------- */

    const index = (m, act) => m.items.findIndex(item => item.act === act);
    const place = (m, spots) => m.items.map(item => spots[item.act] || null);
    /* Every screen but the first has its way back in the same corner. */
    const backBox = m => [2, 2, Math.max(m.tap, 52), Math.max(m.tap, 18)];
    function back(pen, m) { const on = ['title', 'end', 'back'].includes(m.items[m.at]?.act), [x, y,, h] = backBox(m), ink = on ? SUN : PALE; pen.arrow(x + 3, y + (h >> 1), 'left', ink, 4); pen.text('Back', x + 11, y + (h >> 1) - 4, ink, EDGE); }
    /* A column of choices with the ship in front of the chosen one. */
    function column(m, acts, x, y, step) {
        const list = m.items.filter(item => acts.includes(item.act)), wide = Math.min(m.W + Math.max(0, m.out.right - 1) - x + 10, Math.max(0, ...list.map(item => item.text.length)) * 8 + 20), tall = Math.max(m.tap, step); y = Math.min(y, Math.floor(m.H + Math.max(0, m.out.bottom - 10) - 4 - list.length * tall)); // on a phone held sideways they begin higher, so that the last one is not cut off
        return Object.fromEntries(list.map((item, i) => [item.act, [x - 10, y + i * tall, wide, tall]]));
    }
    function choices(pen, m, acts) {
        const list = m.items.filter(item => item.box && acts.includes(item.act)); if (!list.length) return;
        const [x, y, w] = list[0].box; pen.veil(x - 22, y - 3, w + 30, list.length * list[0].box[3] + 6, INK, .85); // readable over any picture
        for (const item of list) {
            const on = item === m.items[m.at], text = item.el.textContent.trim(), ty = item.box[1] + (item.box[3] >> 1) - 4;
            if (on) { pen.box(x + 4, ty - 5, text.length * 8 + 11, 18, SUN); pointer(pen, m, x - 8, m.cursor.y); }
            pen.text(text, x + 10, ty, on ? INK : WHITE);
        }
    }
    let lying = null;
    function pointer(pen, m, x, y) {
        const {ship} = m.info;
        if (!lying) { lying = canvas(ship.height, ship.width); const g = lying.getContext('2d'); g.translate(ship.height, 0); g.rotate(Math.PI / 2); g.drawImage(ship, 0, 0); }
        pen.center(lying, x, y);
    }
    /* A row of words to press along the bottom. */
    function pressed(pen, m, item, text = item.text) { const [x, y, w, h] = item.box, on = item === m.items[m.at], ty = y + (h >> 1) - 4; if (on) pen.box(x + (w - text.length * 8) / 2 - 5, ty - 5, text.length * 8 + 10, 18, SUN); pen.text(text, x + w / 2, ty, on ? INK : WHITE, on ? PLAIN : CENTER); }

    /* ---------- The first screen ---------- */

    /* The five signs of the first screen, 21 pixels wide in the smallest pixels of the picture, each a small thing with light and shade:
       a cut stone, a chart with a road between planets, a cup, a dial, a brass wheel with a lens. d darkest, m the color, l light, w white, s gold, o dark gold, i ice, n night. */
    const ICONS = {
        play: ['.....................', '....d................', '....ddd..............', '....dwldd............', '....dlwlldd..........', '....dllwllmdd........', '....dlllwlmmmdd......', '....dllllwmmmmmdd....', '....dlllllwmmmmmmdd..', '....dllllliwmmmmmmmdd', '....dmmmmmmiwwwwwwwwd', '....dmmmmmoonnooooodd', '....dmmmmoonooooodd..', '....dmmmoonooood.....', '....dmmoonoodd.......', '....dmoonodd.........', '....doondd...........', '....dnodd............', '....ddd..............', '....d................', '.....................'],
        map: ['...............s.....', '...ddd........sws....', '..dllmd........s.....', '.dlwlmmd...........d.', '.dllmmmd.w.......dlmd', '.dmmmmnd...w....dlwmm', '..dmmnd......w..dmmmn', '...ddd........w..dmnd', '..................dd.', '.i...........w.......', '..........w..........', '.......w.............', '....w................', '...........dddd...i..', '..w......dslllsd.....', '.......iidswlllmdii..', '..w..iid.dslllmmd.dii', '....i....dmlmmmnd...i', '....iid..ddmmnndd.dii', '......iiiiiiiiiiiii..', '...........ddd.......'],
        scores: ['.....................', '....ddddddddddddd....', '...dwllllmmmmmmnnd...', '....ddddddddddddd....', '.dddswlllmmsmmnnoddd.', 'dslldlwllmsssmnndnnod', 'dld.dlwlsssssssnd.dnd', 'dld.dlwllsssssmnd.dnd', 'dsldlwllmsssmmnndnod.', '.dslddwllsmsmnndnod..', '..dddldwllmmmndddd...', '......dwllmmnnd......', '.......dwlmmnd.......', '........dlmnd........', '.........dmd.........', '........dslod........', '.........dmd.........', '.......ddlmndd.......', '......dwllmmnnd......', '.....dsssssooood.....', '.....ddddddddddd.....'],
    };
    const SIGN = 21, signs = {
        modes(x, y) { // a dial: a scale from quiet to bright, a needle, a hub
            const r = Math.hypot(x, y - 3), a = Math.atan2(-(y - 3), x) / Math.PI; if (y > 7) return ''; if (y > 4) return Math.abs(x) > 8 ? '' : y === 7 || Math.abs(x) === 8 ? 'd' : x < -2 ? 'l' : x < 4 ? 'm' : 'n';
            if (r > 10.6) return ''; if (r > 9.5) return 'd'; if (r > 8.5) return a > .6 ? 'w' : a > .3 ? 'l' : 'm';
            const along = x * .62 - (y - 3) * .785, off = Math.abs(x * .785 + (y - 3) * .62); if (r < 2.6) return r < 1.3 ? 'w' : 's'; if (along > 0 && along < 7.6 && off < 1.25 - along * .11) return 'w';
            if (r > 5.6 && r < 8) return Math.abs(a * 6 - Math.round(a * 6)) < .16 ? 'd' : a > .67 ? 'i' : a > .34 ? 's' : 'l'; return y > 3 ? 'd' : 'n';
        },
        more(x, y) { // a wheel with eight teeth, lit from the upper left, and glass in the middle
            const r = Math.hypot(x, y), a = Math.atan2(y, x), tooth = Math.cos(a * 8) > .15 ? 10.4 : 7.9, light = (-x - y) / (r + .1); if (r > tooth) return ''; if (r > tooth - 1.1) return 'd';
            if (r > 5.4) return light > .8 ? 'w' : light > .1 ? 'l' : light > -.8 ? 'm' : 'n'; if (r > 4.3) return 'd';
            if (Math.hypot(x + 1.6, y + 1.6) < 1.2) return 'w'; const k = Math.floor((a / Math.PI + 1) * 4); return r < 1.5 ? 's' : k % 2 ? 'i' : 'o';
        }
    };
    const sign = (name, hue, lit) => once(`sign ${name} ${hue} ${lit}`, () => {
        const c = canvas(SIGN, SIGN), g = c.getContext('2d'), k = lit ? 1.25 : 1, css = t => `rgb(${t.join(',')})`, half = SIGN >> 1;
        const inks = {d: css(tone(hue, .22)), n: css(tone(hue, .5 * k)), m: css(tone(hue, k)), l: css(tone(hue, 1.38 * k)), w: '#fffdf4', s: SUN, o: '#a8641e', i: '#9fe8ff'};
        for (let y = 0; y < SIGN; y++) for (let x = 0; x < SIGN; x++) { const ink = signs[name] ? signs[name](x - half, y - half) : ICONS[name][y][x]; if (inks[ink]) { g.fillStyle = inks[ink]; g.fillRect(x, y, 1, 1); } }
        return c;
    });
    const FAN = ['modes', 'map', 'play', 'scores', 'more'], NAMES = {modes: 'Skill', map: 'Levels', play: 'Play', scores: 'Scores', more: 'More'};
    const SPAN = [-Math.PI * .96, -Math.PI * .04], WEDGE = (SPAN[1] - SPAN[0]) / FAN.length, wayOf = i => SPAN[0] + WEDGE * (i + .5), HUB = {x: MID, y: 214, inner: 38, outer: 80}, AMID = (HUB.inner + HUB.outer) / 2;
    const slice = (i, lit, hue) => once(`slice ${i} ${lit} ${hue}`, () => {
        const {inner, outer} = HUB, c = canvas(outer * 2 + 1, outer + 3), g = c.getContext('2d'), image = g.createImageData(c.width, c.height), out = new Uint32Array(image.data.buffer), w = outer, h = Math.ceil(outer * WEDGE), glass = new Uint32Array(w * h);
        pieces(glass, w, h, 20 + i, 9, [.75, 1, 1.3].map(k => [word(tone(hue, k)), word(tone(hue, 1.6)), word(tone(hue, .5))]), 0);
        for (let y = -outer; y <= 2; y++) for (let x = -outer; x <= outer; x++) {
            const d = Math.hypot(x, y); if (d < inner || d > outer) continue;
            const a = Math.atan2(y, x), at = ((a > 0 ? a > Math.PI / 2 ? -Math.PI : 0 : a) - SPAN[0]) / WEDGE - i; if (at < .02 || at > .98) continue;
            const rim = Math.min(at, 1 - at) * WEDGE * d;
            let ink = d < inner + 1 || d > outer - 1 || rim < 1.6 ? LEAD : d > outer - 4 ? word(tone(hue, lit ? 1.9 : .6)) : glass[Math.min(h - 1, Math.floor(at * WEDGE * d)) * w + Math.min(w - 1, Math.floor(d - inner))];
            if (!lit && dither(x + outer, y + outer) < .42) ink = LEAD;
            out[(y + outer) * c.width + x + outer] = ink;
        }
        g.putImageData(image, 0, 0);
        return c;
    });
    /* Something round and dark, with a crack of light. It is no choice, and nothing says what it is. */
    function secret(pen, m, x, y) {
        pen.disc(x, y, 14, INK); ring(pen, x, y, 13, RIM);
        const wide = m.still ? 1 : 1 + Math.round(Math.max(0, Math.sin(m.t * .9)) * 1.4);
        for (let j = -8; j < 9; j++) pen.box(x + Math.round(Math.sin(j * .7) * 2 + j * .25), y + j, wide, 1, SUN);
    }
    /* Nobody there: the game plays by itself, then shows its table, then waits again. */
    function waiting(pen, m) {
        const at = m.still ? -1 : (m.quiet - 15) % 42; m.attract = m.quiet > 15 && at < 26; if (!m.attract) return false;
        if (at < 16) { paneCtx.drawImage(m.info.frame, 0, 0, W, H); spread(pen, m, 0); }
        else { night(pen, m); table(pen, m, at - 16); }
        if (blink(m)) pen.text(m.info.touch ? 'Tap to play' : 'Push start', MID, 254, SUN, CENTER);
        return true;
    }
    const push = [0, 0, 1, 0, 0], LOW = 114;
    const title = {
        place(m) {
            const size = Math.max(m.tap, 28), spots = {};
            FAN.forEach((act, i) => { spots[act] = [Math.round(HUB.x + Math.cos(wayOf(i)) * AMID - size / 2), Math.round(HUB.y + Math.sin(wayOf(i)) * AMID - size / 2), size, size]; });
            const small = Math.max(m.tap, 20); spots.sky = [22 - (small >> 1), LOW - (small >> 1), small, small];
            const low = Math.max(m.tap, 22), views = {cabinet: [0, H - low, 96, low], standard: [96, H - low, 84, low]};
            return m.items.map(item => item.el.dataset.step ? [item.el.dataset.step === '-1' ? 0 : W - small, 78 - (small >> 1), small, small] : spots[item.act] || views[viewOf(item)] || null);
        },
        draw(pen, m) {
            if (waiting(pen, m)) return;
            const open = m.still ? 1 : Math.min(1, m.t / .5), now = m.items[m.at]?.act, on = FAN.indexOf(now), {hues} = m.info;
            backdrop(pen, m, m.info.home, .3);
            window.ArcadeLettering.draw((x, y, w, h, colour) => pen.box(x, y, w, h, colour), -2, 20);
            secret(pen, m, W - 22, LOW);
            FAN.forEach((act, i) => {
                push[i] += ((i === on ? 1 : 0) - push[i]) * (m.still ? 1 : .25);
                const lit = i === on, far = push[i] * 7 - (1 - open) * 30, dx = Math.cos(wayOf(i)) * far, dy = Math.sin(wayOf(i)) * far, x = HUB.x + Math.cos(wayOf(i)) * AMID + dx, y = HUB.y + Math.sin(wayOf(i)) * AMID + dy;
                if (hash(i, 4) > open) return;
                pen.put(slice(i, lit, hues[i]), HUB.x - HUB.outer + dx, HUB.y - HUB.outer + dy); pen.disc(x, y, 13, INK); pen.center(sign(act, hues[i], lit), x, y);
            });
            FAN.forEach((act, i) => {
                if (act === 'play') return;
                const low = i === 0 || i === 4, a = wayOf(i), x = HUB.x + Math.cos(a) * (low ? AMID + 4 : HUB.outer + 10), y = low ? HUB.y + 5 : HUB.y + Math.sin(a) * (HUB.outer + 10) - 7;
                pen.text(NAMES[act], Math.max(25, Math.min(W - 25, x)), y, i === on ? WHITE : PALE, CENTER);
            });
            pen.text(now === 'sky' ? 'Home sky' : 'Play', HUB.x, HUB.y - 22, WHITE, CENTER);
            pen.center(m.info.ship, HUB.x + (on < 0 || m.still ? 0 : (m.cursor.x - HUB.x) * .2), HUB.y - 4);
            if (blink(m)) pen.text(m.info.touch ? 'Tap to play' : 'Push start', MID, 238, SUN, CENTER);
            if (m.info.best) pen.text(`Hi ${count(m.info.best)}`, MID, m.items.some(viewOf) ? 226 : 254, ICE, CENTER);
            for (const {el, act, box} of m.items) {
                const lit = el === document.activeElement;
                if (el.dataset.viewChoice && box) { // the way it is played now stands on a lit plate
                    const now = el.getAttribute('aria-pressed') === 'true', x = box[0] + 4; if (now) { pen.box(x - 2, 248, box[2] - 5, 21, lit ? SUN : PALE); pen.box(x - 1, 249, box[2] - 7, 19, INK); }
                    drawView(pen, m.items.find(item => item.el === el), x + 3, 249, lit ? SUN : now ? WHITE : PALE);
                }
                if (act === 'sky' && box) { wheel(pen, 22, LOW, 11, 'drift', m.still ? 4 : lit ? m.t * 2 + 4 : m.t * .3 + 4, {seed: 5}); ring(pen, 22, LOW, 12, lit ? SUN : PALE); }
                if (el.dataset.step && box) pen.arrow(el.dataset.step === '-1' ? 3 : W - 4, 78, el.dataset.step === '-1' ? 'left' : 'right', lit ? SUN : PALE, 6);
            }
        }
    };

    /* ---------- Difficulty: the same glass, folded tighter ---------- */

    const modes = {
        place(m) { let i = 0; return m.items.map(({act}) => act === 'mode' ? [2 + 44 * i++, 196, 44, 56] : act === 'title' ? backBox(m) : null); },
        draw(pen, m) {
            const {difficulties} = m.info, at = m.items[m.at]?.act === 'mode' ? m.items[m.at].value : m.info.difficulty, now = difficulties.find(d => d.id === at) || difficulties[0], t = m.still ? 4 : m.t + 4;
            night(pen, m); wheel(pen, MID, 106, 82, now.id, t); ring(pen, MID, 106, 83, SUN); pen.disc(MID, 106, 40, SUN); pen.disc(MID, 106, 37, INK);
            pen.text(now.name, MID, 95, WHITE, PLAIN); pen.text(`${now.lives} ships`, MID, 111, SUN, PLAIN);
            for (const item of m.items) {
                if (item.act !== 'mode') continue;
                const on = item.value === now.id, x = item.box[0] + 22, size = on ? 20 : 16;
                wheel(pen, x, 220, size, item.value, on && !m.still ? t : 4, {seed: 9}); if (!on) pen.veil(x - size, 220 - size, size * 2 + 1, size * 2 + 1, NIGHT, .4); ring(pen, x, 220, size, on ? SUN : RIM);
                pen.text(difficulties.find(d => d.id === item.value).name, x, 246, on ? SUN : DIM, PLAIN);
            }
            if (m.items[m.at]?.act === 'mode') pen.center(m.info.ship, m.cursor.x, 262);
            back(pen, m);
        }
    };

    /* ---------- Levels: a chart of the skies found so far ---------- */

    const MARK = {formation: WHITE, scroll: ICE, dance: '#ff9ad2', boss: RED, mini: '#ff8a4d'}, CHART = {x: MID, y: 96, r: 58};
    const worldOf = (m, id) => m.info.worlds.find(w => w.stops.some(s => s.id === id));
    /* All skies stand small below, each always in its own place, so that nothing moves away from under a finger or a mouse; the last one is only a question. */
    function skies(m) {
        const {worlds} = m.info, n = worlds.length + (m.info.more ? 1 : 0), cols = n > 5 ? Math.ceil(n / Math.ceil(n / 8)) : n, rows = Math.ceil(n / (cols || 1)), cell = Math.min(40, Math.floor((W - 8) / (cols || 1)), Math.floor(46 / (rows || 1)));
        return Array.from({length: n}, (_, i) => { const row = Math.floor(i / cols), here = Math.min(cols, n - row * cols); return {world: worlds[i] || null, r: (cell >> 1) - 2, x: Math.round(MID + (i % cols - (here - 1) / 2) * cell), y: Math.round(198 + (row - (rows - 1) / 2) * cell)}; });
    }
    /* A road through one sky: its stages in a zigzag, the high road above them. */
    function road(world) {
        const {x, y, r} = CHART, low = world.stops.filter(s => !s.high), points = new Map();
        low.forEach((s, i) => points.set(s.id, {x: Math.round(x + (low.length < 2 ? 0 : -.7 + 1.4 * i / (low.length - 1)) * r), y: Math.round(y + (i === low.length - 1 ? 0 : i % 2 ? -.1 : .34) * r)}));
        for (const s of world.stops) if (s.high) points.set(s.id, {x: points.get(s.id.replace('+', ''))?.x ?? x, y: Math.round(y - .58 * r)});
        return points;
    }
    function mark(pen, s, x, y) {
        const big = s.kind === 'boss' ? 7 : 5, colour = s.open ? MARK[s.kind] || WHITE : RIM;
        pen.disc(x, y, big + 1, INK);
        if (s.kind === 'boss') { pen.disc(x, y, 7, colour); pen.disc(x, y, 4, s.open ? WHITE : INK); pen.disc(x, y, 1, INK); }
        else for (let j = -big; j <= big; j++) { const w = s.kind === 'dance' ? big - Math.abs(j) : s.kind === 'scroll' ? Math.abs(j) < big - 1 ? 2 : 1 : Math.round((big - Math.abs(j)) ** 2 / big); pen.box(x - w, y + j, w * 2 + 1, 1, colour); }
        if (s.cleared) pen.box(x - 2, y + big + 3, 5, 1, SUN);
        if (s.clean) pen.box(x - 1, y + big + 2, 3, 3, WHITE); // without a hit
    }
    const map = {
        enter(m) { m.world = worldOf(m, m.info.chosen)?.id || m.info.worlds[0].id; },
        follow(m) { const id = m.items[m.at]?.value; if (id && id !== m.info.chosen && m.items[m.at].act === 'stop') m.info.choose(id); const next = id && worldOf(m, id)?.id; if (!next || next === m.world) return false; m.world = next; return true; },
        place(m) {
            const points = road(m.info.worlds.find(w => w.id === m.world)), far = skies(m), size = Math.max(m.tap, 16), tall = Math.max(m.tap, 18), hang = index(m, 'hang') >= 0;
            return m.items.map(item => {
                const {el, act, value} = item, sky = value && worldOf(m, value);
                if (sky) {
                    const at = points.get(value); if (at) return [at.x - (size >> 1), at.y - (size >> 1), size, size];
                    if (value !== sky.stops[0].id) return null; // one button for a sky far away: its first stage
                    item.far = true; const spot = far.find(s => s.world?.id === sky.id), side = Math.max(size, spot.r * 2); return [spot.x - (side >> 1), spot.y - (side >> 1), side, side];
                }
                if (el.tagName === 'INPUT') return [52, 224, 74, tall];
                if (el.type === 'submit') return [126, 224, Math.max(m.tap, 40), tall];
                const low = Math.min(tall, m.H - 247); // down to the foot of the glass, never below it
                return act === 'title' ? backBox(m) : act === 'from' ? [hang ? 7 : 45, 247, hang ? 72 : 90, low] : act === 'hang' ? [84, 247, 86, low] : null;
            });
        },
        /* Left and right follow the road stage by stage, up and down lead to the high road and from sky to sky. */
        step(m, from, way) {
            const {act, value} = m.items[from], {worlds} = m.info, at = worlds.findIndex(w => w.id === m.world), {stops} = worlds[at];
            if (act !== 'stop' || !stops.some(s => s.id === value)) return -1;
            const open = stops.filter(s => s.open), find = id => m.items.findIndex(item => item.act === 'stop' && item.value === id), here = open.findIndex(s => s.id === value);
            if (way === 'left' || way === 'right') return find(open[here + (way === 'left' ? -1 : 1)]?.id);
            const high = value.endsWith('+'), road = find(high ? value.slice(0, -1) : `${value}+`);
            if (road >= 0 && high === (way === 'down')) return road;
            const sky = worlds[at + (way === 'down' ? 1 : -1)]; return sky ? find(sky.stops[0].id) : way === 'down' ? index(m, 'from') : -1;
        },
        draw(pen, m) {
            const {x, y, r} = CHART, here = m.info.worlds.find(w => w.id === m.world), points = road(here), far = skies(m);
            night(pen, m);
            for (const s of far) {
                pen.line(x, y, s.x, s.y, RIM, 1, 3);
                if (s.world) { pen.center(distant(m, s.world, s.r), s.x, s.y); ring(pen, s.x, s.y, s.r, s.world.id === here.id ? SUN : WHITE); continue; }
                pen.disc(s.x, s.y, s.r, INK); for (let i = 0; i < s.r * 9; i++) { const a = hash(i, 2) * 6.283, d = Math.sqrt(hash(2, i)) * (s.r - 2); pen.box(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 2, 1, hash(i) > .5 ? DIM : RIM); }
                ring(pen, s.x, s.y, s.r, RIM); pen.disc(s.x, s.y, 6, INK); pen.text('?', s.x + 1, s.y - 4, SUN, PLAIN);
            }
            lens(pen, m, x, y, r, m.world, .3, SUN, m.still ? 5 : m.t + 5);
            let last = null;
            here.stops.forEach((s, i) => {
                const at = points.get(s.id); if (!s.high) { if (last) pen.line(last.x, last.y, at.x, at.y, WHITE, 2, 1); last = at; return; }
                if (last) pen.line(last.x, last.y, at.x, at.y, SUN, 2, 2); const next = here.stops.slice(i + 1).find(n => !n.high); if (next) { const to = points.get(next.id); pen.line(at.x, at.y, to.x, to.y, SUN, 2, 2); }
            });
            for (const s of here.stops) { const at = points.get(s.id); mark(pen, s, at.x, at.y); }
            const chosen = here.stops.find(s => s.id === m.info.chosen), at = chosen && points.get(chosen.id);
            if (at) { ring(pen, at.x, at.y, 11, SUN); pen.center(m.info.ship, at.x, at.y + 19 + (m.still ? 0 : Math.round(Math.sin(m.t * 3)))); }
            pen.text(here.name, MID, 25, WHITE, CENTER); if (chosen) pen.text(`${chosen.label || chosen.id} ${chosen.name}`, MID, 161, SUN, CENTER);
            for (const item of m.items) {
                const {el, act, box} = item; if (!box) continue;
                const on = el === document.activeElement, ty = box[1] + (box[3] >> 1) - 4;
                if (act === 'from') pressed(pen, m, item); else if (act === 'hang') {
                    if (on) pen.box(83, ty - 5, 87, 18, SUN); const ink = on ? INK : WHITE;
                    pen.box(156, ty - 1, 9, 9, ink); pen.box(157, ty, 7, 7, on ? SUN : INK); if (el.getAttribute('aria-pressed') === 'true') pen.box(158, ty + 1, 5, 5, on ? INK : SUN); // on or off
                    pen.text(item.text, 88, ty, ink, on ? {} : EDGE);
                }
                else if (el.type === 'submit') pressed(pen, m, item, 'Open');
                else if (el.tagName === 'INPUT') { pen.text('Code', 18, ty, ICE, {...EDGE, body: true}); const typed = el.value.toUpperCase().slice(-8); for (let k = 0; k < 8; k++) pen.box(54 + k * 9, ty + 10, 7, 1, on && k === Math.min(7, typed.length) && blink(m) ? SUN : DIM); [...typed].forEach((l, k) => pen.text(l, 54 + k * 9, ty, WHITE, {body: true})); }
            }
            // A locked stage, one that is loading or cannot be: that is more urgent than what a code has opened.
            const waits = m.items.some(item => item.act === 'from' && item.el.getAttribute('aria-busy') === 'true'), news = m.words(waits ? '.kv-pick' : '.kv-pick.is-wrong') || m.words('.arcade-code [role="status"]');
            if (news) { const rows = fold(news, W - 12), gap = Math.min(12, Math.floor(46 / rows.length)); pen.box(0, 174, W, 48, INK); pen.lines(news, MID, rows.length > 3 ? 175 : 180, W - 12, ICE, {...NOTE, gap}); }
            back(pen, m);
        }
    };

    /* ---------- Pause: the tape stands still ---------- */

    const PAUSED = ['resume', 'restart', 'auto', 'volume', 'view', 'calm', 'leave'];
    /* Where the list starts: under the large word, or on a small glass, where the buttons need the height, under a small one. */
    const pauseTop = m => { const tall = Math.max(m.tap, 21), many = m.items.filter(item => PAUSED.includes(item.act)).length, y = 238 - many * tall; return y >= 82 ? 88 - Math.max(0, 88 - y) : Math.max(20, 254 - many * tall); };
    /* The frozen game with its sky around it. The canvas of the game may be gone by the next frame, so it is copied once. */
    function freeze(m) { const c = canvas(W, H); c.getContext('2d').drawImage(m.info.frame, 0, 0, W, H); m.frozen = c; }
    const paused = {
        enter: freeze,
        place: m => place(m, column(m, PAUSED, 32, pauseTop(m), 21)),
        draw(pen, m) {
            const {ctx} = pen, key = `${m.out.left} ${m.out.top}`;
            if (m.held?.key !== key || m.held.of !== m.frozen) { m.info.scene(paneCtx, m.info.stage, 7); spread(pen, m, .3); pen.put(m.frozen, 0, 0); const c = canvas(ctx.canvas.width, ctx.canvas.height); c.getContext('2d').drawImage(ctx.canvas, 0, 0); m.held = {key, of: m.frozen, c}; }
            const {c} = m.held, roll = m.still ? 0 : m.t * 9, bands = [[70, 12, 9], [222, -20, 13]].map(([y, far, tall]) => [Math.round((y + m.out.top + roll) % c.height), far, tall]);
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0);
            for (const [at, most, tall] of bands) for (let y = Math.max(0, at - tall); y < Math.min(c.height, at + tall); y++) { const far = Math.round(most * (1 - Math.abs(y - at) / tall)); if (far) { ctx.drawImage(c, 0, y, c.width, 1, far, y, c.width, 1); ctx.drawImage(c, 0, y, c.width, 1, far > 0 ? far - c.width : far + c.width, y, c.width, 1); } }
            const step = m.still ? 0 : Math.floor(m.t * 8);
            for (const [at,, tall] of bands) for (let j = 0; j < tall >> 1; j++) for (let x = 0; x < c.width;) { const w = 1 + Math.floor(hash(x, at + j + step) * 14); if (hash(at + j, x + step) > .6) { ctx.fillStyle = DIM; ctx.fillRect(x, at + j, w, 1); } x += w + 1; }
            ctx.restore(); everything(pen, m, (...box) => pen.veil(...box, NIGHT, .35));
            const top = m.items.find(item => item.box && PAUSED.includes(item.act))?.box[1] ?? pauseTop(m), small = top < 82, up = Math.max(0, 88 - top); // the heading goes along with the list
            if (small) pen.text('Pause', 8, 6, WHITE, EDGE); else { for (const x of [30, 41]) { pen.box(x - 1, 53 - up, 8, 24, INK); pen.box(x, 54 - up, 6, 22, WHITE); } pen.text('Pause', 58, 58 - up, WHITE, {size: 2, edge: INK}); }
            pen.text(m.info.label, W - 8, small ? 6 : 32 - up, SUN, {align: 'right', edge: INK});
            choices(pen, m, PAUSED);
            const code = m.words('.kv-new'); if (code) pen.lines(code, MID, small ? 258 : 242, W - 8, ICE, LIT);
        }
    };

    /* ---------- High scores ---------- */

    const HOUSE = ['Starfish', 'Butterfly', 'Pinwheel', 'Crab', 'Dragonfly', 'Book', 'Sparkler', 'Bell', 'Peacock', 'Ring'];
    function table(pen, m, t) {
        const rows = ranks(m.info.rows, HOUSE), most = Math.sqrt(rows[0].score);
        wheel(pen, MID, 30, 24, 'drift', m.still ? 4 : m.t * .7 + 4, {seed: 15}); ring(pen, MID, 30, 25, SUN); pen.text('Farthest out', MID, 60, SUN, CENTER);
        rows.forEach((row, i) => {
            const y = 78 + i * 17, far = m.still ? 1 : Math.max(0, Math.min(1, t * 2.2 - i * .1)), end = Math.round(150 * Math.sqrt(row.score) / most * far), now = row.place && row.place === m.info.place, ink = now ? SUN : row.place ? WHITE : DIM;
            for (let k = 0; k < end; k++) if (hash(k, i) < .25 + .7 * k / end) pen.box(8 + k, y + 10, 1, 1, GLASS.drift[i % 7]);
            if (!far) return;
            pen.box(8 + end, y + 9, 3, 3, WHITE); pen.text(row.name, 8, y, ink, EDGE); pen.text(count(row.score), 136, y, ink, {align: 'right', edge: INK}); if (row.level) pen.text(row.level, 174, y, now ? SUN : DIM, {align: 'right', edge: INK});
        });
    }
    const scores = {
        place(m) { const again = [40, 250, 100, Math.max(m.tap, 18)]; return place(m, {title: backBox(m), end: backBox(m), continue: again, new: again}); },
        draw(pen, m) {
            night(pen, m); table(pen, m, m.t);
            const again = m.items.find(item => ['continue', 'new'].includes(item.act)); if (again) pressed(pen, m, again); back(pen, m);
        }
    };

    /* ---------- The end of a run: the picture falls apart, just as it was ---------- */

    const OVER = {new: 'New game', map: 'Levels', scores: 'Scores', title: 'Menu'}; // short words, two in a row below the big one
    function shatter(pen, m) {
        const {ctx} = pen, {left, top} = m.out; m.info.scene(paneCtx, m.info.stage, 7); spread(pen, m, 0); pen.put(m.frozen, 0, 0);
        const wide = ctx.canvas.width, tall = ctx.canvas.height, from = new Uint32Array(ctx.getImageData(0, 0, wide, tall).data.buffer), many = Math.round(wide * tall / 2300), seeds = Array.from({length: many}, (_, i) => [hash(i, 11) * wide, hash(11, i) * tall]);
        const own = new Uint8Array(wide * tall), rim = new Float32Array(wide * tall), shards = seeds.map(([x, y]) => ({x, y, l: 1e4, t: 1e4, r: -1, b: -1}));
        for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
            let near = 1e9, next = 1e9, a = 0, b = 0;
            for (let i = 0; i < many; i++) { const dx = x - seeds[i][0], dy = y - seeds[i][1], d = dx * dx + dy * dy; if (d < near) { next = near; b = a; near = d; a = i; } else if (d < next) { next = d; b = i; } }
            const at = y * wide + x, s = shards[a]; own[at] = a; rim[at] = (next - near) / (2 * Math.hypot(seeds[a][0] - seeds[b][0], seeds[a][1] - seeds[b][1]) + .01);
            s.l = Math.min(s.l, x); s.r = Math.max(s.r, x); s.t = Math.min(s.t, y); s.b = Math.max(s.b, y);
        }
        const light = word(tone(m.info.hues[0], 1.6)), shade = word(tone(m.info.hues[1], .5)); // edges in the colors of that sky
        shards.forEach((s, i) => {
            if (s.r < 0) return;
            const c = s.picture = canvas(s.r - s.l + 1, s.b - s.t + 1), g = c.getContext('2d'), image = g.createImageData(c.width, c.height), out = new Uint32Array(image.data.buffer);
            for (let y = s.t; y <= s.b; y++) for (let x = s.l; x <= s.r; x++) { const at = y * wide + x; if (own[at] === i && rim[at] >= 1) out[(y - s.t) * c.width + x - s.l] = rim[at] < 2.2 ? x - s.x + y - s.y < 0 ? light : shade : from[at]; }
            g.putImageData(image, 0, 0); s.l -= left; s.t -= top; s.x -= left; s.y -= top;
        });
        return {key: `${wide} ${tall}`, shards};
    }
    const ends = m => m.items.filter(item => item.act === 'continue' || OVER[item.act]);
    const over = {
        enter(m) { if (m.lost !== m.info.run) { freeze(m); m.lost = m.info.run; } m.broken = null; /* back from the high scores the last picture is still this one */ m.entry = m.items.some(i => i.el.classList.contains('arcade-step')); m.won = !!m.info.won; },
        place(m) {
            if (!m.entry) { const tall = Math.max(m.tap, 24), y = Math.min(182, H - tall * 3), first = ends(m)[0]; return m.items.map(item => item === first ? [30, y, 120, tall] : (i => i < 0 ? null : [i % 2 ? 94 : 6, y + tall * (1 + (i >> 1)), 80, tall])(ends(m).indexOf(item) - 1)); }
            const size = Math.max(m.tap, 22);
            return m.items.map(({el}) => {
                const slot = el.closest('.arcade-slot'); if (!slot) return el.classList.contains('arcade-save') ? [22, 238, 64, Math.max(m.tap, 22)] : [94, 238, 64, Math.max(m.tap, 22)];
                return [Math.round(MID + ([...slot.parentElement.children].indexOf(slot) - 1) * 58 - size / 2), el.classList.contains('is-down') ? 186 : 114 - size, size, size];
            });
        },
        draw(pen, m) {
            if (m.entry) { initials(pen, m); return; }
            const {ctx} = pen, t = m.still ? .9 : m.t;
            if (m.won) { night(pen, m); wheel(pen, MID, 94, 86, 'drift', t + 3); }
            else {
                if (m.broken?.key !== `${ctx.canvas.width} ${ctx.canvas.height}`) m.broken = shatter(pen, m);
                everything(pen, m, (...box) => pen.box(...box, INK));
                m.broken.shards.forEach((s, i) => {
                    if (!s.picture) return;
                    const late = Math.max(0, t - .15 - (1 - s.y / H) * .5 - hash(i, 1) * .25), away = 1 - Math.exp(-t * 3), y = s.t + (hash(i, 2) - .5) * 12 * away + late * late * (m.still ? 0 : 5 + Math.max(0, 26 - late * 9));
                    if (y < H + m.out.bottom) pen.put(s.picture, s.l + (s.x - MID) * .14 * away, y);
                });
            }
            pen.disc(MID, 94, 74, INK); ring(pen, MID, 94, 74, m.won ? SUN : m.info.hues[1]);
            let y = 36; y += pen.lines(m.words('h3'), MID, y, 116, WHITE, CENTER) + 4;
            const share = m.still ? 1 : Math.min(1, m.t / 1.1), points = count(Math.round(m.info.score * share)); pen.text(points, MID, y, SUN, {align: 'center', size: points.length > 8 ? 1 : 2}); y += 22;
            pen.text(`${m.info.label}  Chain ${m.info.chain}`, MID, y, ICE, PLAIN); y += 13;
            const code = /Code for \S+: ([^.]+)/i.exec(m.words('.kv-note')); if (code) pen.text(code[1].trim(), MID, y, ICE, NOTE);
            pen.lines(m.words('.kv-again').split('. ')[1] || '', MID, y + 17, 104, PALE, NOTE);
            const list = ends(m), [, top] = list[0].box; pen.veil(4, top - 3, W - 8, H - top + 3, INK, .85); // readable over any picture
            list.forEach((item, i) => pressed(pen, m, item, i ? OVER[item.act] : item.text));
        }
    };
    const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-';
    function initials(pen, m) {
        const slots = [...m.items[0].el.closest('.arcade-slots').children], on = slots.findIndex(s => s.classList.contains('is-active')), save = m.items.find(i => i.el.classList.contains('arcade-save')), saving = save.el === document.activeElement;
        backdrop(pen, m, m.info.stage, .5); const low = m.tap > 24; pen.lines(m.words('h3'), MID, low ? 40 : 28, 160, ICE, CENTER); pen.text(count(m.info.score), MID, low ? 56 : 52, WHITE, {...CENTER, size: 2});
        slots.forEach((slot, i) => {
            const letter = slot.querySelector('.arcade-letter').textContent, x = MID + (i - 1) * 58, live = i === on && !saving, r = live ? 28 : 25;
            wheel(pen, x, 150, r, 'drift', live && !m.still ? m.t * 2 : 1 + LETTERS.indexOf(letter) * .6, {seed: 30 + i * 3}); if (!live) pen.veil(x - r, 150 - r, r * 2 + 1, r * 2 + 1, INK, .4);
            ring(pen, x, 150, r, live ? SUN : RIM); pen.disc(x, 150, 17, INK); ring(pen, x, 150, 17, live ? SUN : RIM); pen.text(letter, x + 1, 139, live ? WHITE : PALE, {align: 'center', size: 3});
            if (live) { pen.arrow(x, 112, 'up', SUN, 6); pen.arrow(x, 188, 'down', SUN, 6); }
        });
        const hint = m.words('.arcade-hint'); if (/other/i.test(hint)) pen.lines(hint, MID, 210, 168, RED, LIT);
        pressed(pen, m, save); pressed(pen, m, m.items[index(m, 'end')]);
    }

    /* ---------- More ---------- */

    const extras = m => m.items.map(item => item.act).filter(act => act !== 'title');
    /* The longer the list, the smaller the wheel above it. */
    const listTop = m => Math.min(128, 246 - extras(m).length * Math.max(m.tap, 24));
    const more = {
        place: m => place(m, {...column(m, extras(m), 48, listTop(m), 24), title: backBox(m)}),
        draw(pen, m) { const r = Math.max(20, Math.min(46, (listTop(m) - 30) >> 1)); night(pen, m); wheel(pen, MID, 24 + r, r, 'fever', m.still ? 4 : m.t * .8 + 4, {seed: 21}); ring(pen, MID, 24 + r, r + 1, SUN); choices(pen, m, extras(m)); back(pen, m); }
    };

    /* ---------- Sound: two channels of the ship's mixing desk ---------- */

    const DESK = '#1d1a3a', PLATE = '#2c2856', BRIGHT = '#55508c', LAMPS = [ICE, ICE, ICE, ICE, ICE, ICE, SUN, SUN, SUN, '#ff8a4d'];
    const CHANNELS = ['music', 'effects'], ROOM = 16; // from the end of a slider's box to the end of its groove
    /* For both: name, lamp and switch in one row, the fader below it. */
    const channel = m => { const low = backBox(m)[3] + 2, most = Math.floor((H - low - 4) / 4), row = Math.min(most, Math.max(m.finger, 22)), tall = row + Math.min(most, Math.max(m.finger, 34)), head = H - low - tall * 2 > 40 ? 34 : 0, gap = Math.max(1, Math.min(14, Math.floor((H - 6 - low - head - tall * 2) / 2))); return {row, tall, gap, head, top: i => low + head + i * (tall + gap)}; };
    const volume = {
        enter(m) { m.caps = {}; },
        place(m) {
            const {row, tall, top} = channel(m);
            return m.items.map(({act, value, el}) => { const y = top(CHANNELS.indexOf(value)); if (act === 'slider') { el.dataset.room = ROOM / (W - 12); return [6, y + row, W - 12, tall - row]; } return act === 'switch' ? [W - 74, y, 66, row] : ['back', 'title'].includes(act) ? backBox(m) : null; });
        },
        step: (m, from, way) => way === 'up' || way === 'down' ? among(m, from, way) : from,
        draw(pen, m) {
            const {ArcadeVolume: set} = window, {row, tall, head, top} = channel(m), chosen = m.items[m.at];
            night(pen, m); if (head) pen.text('Sound', MID, top(0) - 28, WHITE, {align: 'center', size: 2, edge: INK});
            CHANNELS.forEach((kind, i) => {
                const y = top(i), on = set.on(kind), at = set.at(kind), here = chosen?.value === kind, ty = y + (row >> 1) - 4, left = 6 + ROOM, wide = W - 12 - ROOM * 2, groove = y + row + ((tall - row) >> 1) + 3, heard = on && !m.info.muted();
                // The plate with its four screws.
                pen.box(3, y - 1, W - 6, tall + 2, here ? SUN : INK); pen.box(4, y, W - 8, tall, DESK); pen.box(4, y, W - 8, 1, BRIGHT); pen.box(4, y + tall - 1, W - 8, 1, INK);
                for (const x of [7, W - 10]) for (const sy of [y + 3, y + tall - 6]) { pen.box(x, sy, 3, 3, BRIGHT); pen.box(x, sy + 1, 3, 1, INK); }
                pen.text(set.KINDS[kind], 15, ty, here ? SUN : WHITE, EDGE); pen.text(on ? String(at) : 'Off', W - 66, ty, on ? ICE : DIM, {align: 'right', edge: INK});
                // The switch: a rocker with a lamp in it.
                const pressed = chosen?.act === 'switch' && here, sx = W - 54, sy = y + (row >> 1) - 7; pen.box(sx - 2, sy - 2, 40, 18, pressed ? SUN : INK); pen.box(sx, sy, 36, 14, PLATE);
                pen.box(on ? sx + 18 : sx, sy, 18, 14, on ? '#1fd0a8' : RIM); pen.box(on ? sx + 18 : sx, sy, 18, 1, on ? '#b8ffe8' : DIM); pen.box(on ? sx + 18 : sx, sy + 12, 18, 2, on ? '#0f6e5c' : INK);
                pen.box(sx + 26, sy + 4, 2, 6, on ? INK : DIM); { const x = sx + 6, ink = on ? DIM : WHITE; pen.box(x + 1, sy + 4, 4, 1, ink); pen.box(x + 1, sy + 9, 4, 1, ink); pen.box(x, sy + 5, 1, 4, ink); pen.box(x + 5, sy + 5, 1, 4, ink); }
                // Ten lamps over ten marks.
                for (let n = 0; n <= set.STEPS; n++) {
                    const x = Math.round(left + wide * n / set.STEPS); pen.box(x, groove + 6, 1, n % 5 ? 2 : 4, n % 5 ? DIM : WHITE); if (!n) continue;
                    const lit = heard && n <= at, a = Math.round(left + wide * (n - 1) / set.STEPS) + 2; pen.box(a, groove - 14, x - a, 4, lit ? LAMPS[n - 1] : INK); if (lit) pen.box(a, groove - 14, x - a, 1, WHITE);
                }
                pen.box(left - 3, groove - 1, wide + 6, 3, INK); pen.box(left - 3, groove + 2, wide + 6, 1, BRIGHT);
                // The cap glides after the finger.
                const goal = left + wide * at / set.STEPS, cap = m.caps[kind] = m.still || m.caps[kind] === undefined ? goal : m.caps[kind] + (goal - m.caps[kind]) * .45, x = Math.round(cap);
                pen.box(x - 6, groove - 8, 13, 17, INK); pen.box(x - 5, groove - 7, 11, 15, here && chosen.act === 'slider' ? SUN : PALE); pen.box(x - 5, groove - 7, 2, 15, WHITE); pen.box(x + 4, groove - 7, 2, 15, here && chosen.act === 'slider' ? '#b8860f' : DIM); pen.box(x, groove - 7, 1, 15, INK);
            });
            const y = top(1) + tall + 8; if (m.info.muted() && y < H - 10) pen.text('All sound is muted', MID, y, SUN, CENTER);
            back(pen, m);
        }
    };

    /* ---------- How to play: seven things, each shown by the thing itself ---------- */

    const NARROW = 11; // from one row of a longer text to the next
    const PROSE = {...PLAIN, mixed: true}; // longer texts have small letters
    /* A row to be read on the night: no star shines through its letters or beside them. */
    const say = (pen, row, y, ink, style = PLAIN) => { pen.box(2, y - 2, W - 4, 8 * (style.size || 1) + (style.mixed ? 5 : 4), NIGHT); pen.text(row, MID, y, ink, style); };
    /* A switch at the foot of a screen: its name and a small box, filled when it is on. */
    function toggle(pen, m, item, text) {
        const [x, y, w, h] = item.box, on = item === m.items[m.at], wide = text.length * 8 + 13, left = Math.round(x + (w - wide) / 2), ty = y + (h >> 1) - 4, ink = on ? INK : item.el.disabled ? DIM : WHITE;
        if (on) pen.box(left - 4, ty - 5, wide + 8, 18, SUN);
        pen.text(text, left, ty, ink, on ? {} : EDGE); pen.box(left + wide - 9, ty - 1, 9, 9, ink); pen.box(left + wide - 8, ty, 7, 7, on ? SUN : INK); if (item.el.getAttribute('aria-pressed') === 'true') pen.box(left + wide - 7, ty + 1, 5, 5, on ? INK : SUN);
    }
    const capsule = (pen, x, y, full = true) => { pen.box(x - 5, y - 3, 11, 7, INK); pen.box(x - 4, y - 2, 9, 5, full ? SUN : RIM); pen.box(x - 3, y - 1, 3, 1, full ? WHITE : DIM); pen.box(x, y - 2, 1, 5, INK); };
    /* Somebody nobody has won yet is only an outline. */
    const guest = (m, id) => m.info.met(id) ? m.info.fighter(id) : once(`guest ${id}`, () => { const from = m.info.fighter(id), c = canvas(from.width, from.height), g = c.getContext('2d'); g.drawImage(from, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = DIM; g.fillRect(0, 0, c.width, c.height); return c; });
    /* The small sign on each of the seven tiles. */
    const SIGNS = {
        fly(pen, x, y, ink) { pen.arrow(x, y - 8, 'up', ink, 4); pen.arrow(x, y + 8, 'down', ink, 4); pen.arrow(x - 8, y, 'left', ink, 4); pen.arrow(x + 8, y, 'right', ink, 4); pen.box(x - 1, y - 1, 3, 3, ink); },
        chain(pen, x, y, ink) { pen.text('x8', x, y - 4, ink, PLAIN); },
        beat(pen, x, y, ink) { ring(pen, x, y, 8, ink); pen.disc(x, y, 2, ink); },
        captors(pen, x, y, ink) { ring(pen, x, y - 1, 8, ink); pen.box(x - 3, y - 3, 7, 4, ink); pen.box(x - 1, y - 5, 3, 8, ink); },
        fuse(pen, x, y, ink) { pen.disc(x - 6, y - 4, 2, ink); pen.disc(x + 6, y - 4, 2, ink); pen.line(x - 4, y - 2, x, y + 3, ink); pen.line(x + 4, y - 2, x, y + 3, ink); pen.disc(x, y + 5, 3, ink); },
        power(pen, x, y, ink) { for (let i = -7; i <= 7; i++) { const w = 7 - Math.abs(i); pen.box(x - w, y + i, w * 2 + 1, 1, ink); } pen.box(x, y - 7, 1, 15, INK); pen.box(x - 7, y, 15, 1, INK); },
        capsules(pen, x, y, ink) { for (const dy of [-5, 4]) { pen.box(x - 6, y + dy - 2, 13, 5, ink); pen.box(x, y + dy - 2, 1, 5, INK); } }
    };
    /* What happens, in a window w by h: its middle is (0, 0), t runs on, and `sky` is behind it. */
    const LESSONS = {
        fly(pen, m, w, h, t) {
            const x = Math.sin(t * 1.1) * w * .3, y = h / 2 - 14 - (1 + Math.sin(t * .8)) * (h - 28) * .22;
            for (let i = 0; i < 4; i++) { const far = (t * 1.6 + i / 4) % 1; pen.box(x - 1, y - 12 - far * h, 2, 5, ICE); }
            pen.center(m.info.ship, x, y); ring(pen, x, y, 6 + Math.round((1 + Math.sin(t * 3)) * 1.5), SUN); pen.box(x - 1, y - 1, 3, 3, WHITE);
        },
        chain(pen, m, w, h, t) {
            const at = m.still ? 5 : Math.floor(t * 1.6) % 8, part = m.still ? 0 : t * 1.6 % 1;
            for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 20; if (i > at) { pen.disc(x, 6, 5, GLASS.drift[i % 7]); pen.box(x - 2, 3, 2, 2, WHITE); } else if (i === at) for (let k = 0; k < 6; k++) pen.box(x + Math.cos(k * 1.05) * (3 + part * 9), 6 + Math.sin(k * 1.05) * (3 + part * 9), 2, 2, GLASS.drift[(i + k) % 7]); }
            pen.text(`x${at + 1}`, (at - 3.5) * 20, -14, SUN, CENTER);
        },
        beat(pen, m, w, h, t) {
            const part = m.still ? .95 : t * .9 % 1, r = Math.round(6 + (1 - part) * (h / 2 - 8)), hit = part > .88 || part < .1; ring(pen, 0, 2, 7, DIM); ring(pen, 0, 2, r, hit ? SUN : ICE); pen.center(m.info.ship, 0, 2);
            for (const side of [-1, 1]) for (let i = 1; i < 5; i++) pen.box(side * (18 + i * 12), 2 - i % 2 * 2, 2, 5, RIM); if (hit) pen.text('x2', 30, -4, SUN, EDGE);
        },
        captors(pen, m, w, h, t) {
            const part = m.still ? .8 : t * .28 % 1, free = part > .5, k = Math.min(1, Math.max(0, part - .5) * 4), x = -44, y = h / 2 - 14, bx = 34, by = -h / 2 + 15;
            pen.center(m.info.ship, x, y); pen.center(guest(m, 'star'), bx + (x + 20 - bx) * k, by + (y - by) * k);
            if (!free) { ring(pen, bx, by, 13, ICE); const far = part * 2; pen.line(x, y - 8, x + (bx - x) * far, y - 8 + (by - y + 8) * far, ICE, 2, 5); } else if (k < 1) for (let i = 0; i < 9; i++) pen.box(bx + Math.cos(i * .7) * (12 + k * 9), by + Math.sin(i * .7) * (12 + k * 9), 2, 1, ICE);
        },
        /* Two on the left, what they become on the right: the picture says so at any moment. */
        fuse(pen, m, w, h, t) {
            const near = m.still ? .4 : Math.min(1, t * .4 % 1 * 1.6), r = Math.min(18, (h >> 1) - 3), gap = 20 - Math.round(near * 10);
            pen.center(guest(m, 'star'), -46 - gap, 0); pen.center(guest(m, 'crab'), -46 + gap, 0); if (gap > 14) pen.text('+', -46, -4, WHITE, CENTER);
            pen.box(-8, -1, 14, 3, SUN); pen.arrow(10, 0, 'right', SUN, 5); wheel(pen, 46, 0, r, 'drift', m.still ? 3 : t * .5, {seed: 12}); pen.disc(46, 0, 8, INK); pen.text('?', 47, -4, SUN, PLAIN);
        },
        power(pen, m, w, h, t) {
            const near = m.still ? .4 : Math.min(1, t * .4 % 1 * 1.6), r = Math.min(13, (h >> 1) - 5), gap = 20 - Math.round(near * 10);
            for (const [side, id] of [[-1, 'calm'], [1, 'fever']]) { wheel(pen, -46 + side * gap, 0, r, id, m.still ? 3 : t, {seed: 9}); ring(pen, -46 + side * gap, 0, r, WHITE); }
            pen.box(-4, -1, 14, 3, SUN); pen.arrow(14, 0, 'right', SUN, 5); wheel(pen, 50, 0, r + 5, 'drift', m.still ? 3 : t, {seed: 5}); ring(pen, 50, 0, r + 5, SUN);
        },
        capsules(pen, m, w, h, t) {
            const have = m.still ? 2 : Math.floor(t * .8) % 4, open = have > 1, low = h / 2 - 9, high = -h / 2 + 9;
            pen.line(-70, low, 72, low, WHITE, 2, 1); pen.line(-18, low, 12, high, open ? SUN : RIM, 2, 2); pen.line(12, high, 72, high, open ? SUN : RIM, 2, 2);
            for (const x of [-18, 30, 66]) pen.disc(x, low, 3, WHITE); for (const x of [30, 66]) pen.disc(x, high, 3, open ? SUN : RIM); for (let i = 0; i < 2; i++) capsule(pen, -60 + i * 16, high + 4, i < have);
        }
    };
    const TOPICS = Object.keys(LESSONS), topicOf = m => m.items.find(item => item.act === 'topic' && item.value === m.topic);
    const lesson = m => { const cols = m.tap * 7 > W - 4 ? 4 : 7, h = Math.max(m.tap, 24), y = Math.max(m.tap, 24) + 6; return {cols, w: Math.floor((W - 4) / cols), h, y, under: y + Math.ceil(7 / cols) * h + 5, foot: H - Math.max(m.tap, 24) - 2}; };
    const help = {
        enter(m) { m.topic = TOPICS[0]; },
        follow(m) { const {act, value} = m.items[m.at]; if (act === 'topic') m.topic = value; return false; },
        place(m) {
            const {cols, w, h, y, foot} = lesson(m), low = H - foot - 2;
            return m.items.map(({act, value}) => {
                if (act === 'topic') { const i = TOPICS.indexOf(value), row = Math.floor(i / cols), many = Math.min(cols, 7 - row * cols); return [Math.round((W - many * w) / 2) + i % cols * w, y + row * h, w, h]; }
                return act === 'title' ? backBox(m) : act === 'auto' ? [MID - 50, foot, 100, low] : null;
            });
        },
        step(m, from, way) { const {act, value} = m.items[from], to = TOPICS[TOPICS.indexOf(value) + (way === 'left' ? -1 : 1)]; return act === 'topic' && (way === 'left' || way === 'right') && to ? m.items.findIndex(item => item.act === 'topic' && item.value === to) : -1; },
        draw(pen, m) {
            const {ctx} = pen, {under, foot} = lesson(m), item = topicOf(m), said = item.el.parentElement.textContent.trim().slice(item.text.length), rows = fold(said, W - 8), text = foot - 4 - rows.length * NARROW, name = text - 20, h = Math.min(74, name - under - 5), mid = under + Math.floor((name - 5 - under) / 2), w = W - 8;
            night(pen, m);
            for (const {act, value, box} of m.items) if (act === 'topic') {
                const x = box[0] + (box[2] >> 1), y = box[1] + (box[3] >> 1), on = value === m.topic; pen.box(x - 12, y - 11, 24, 23, on ? SUN : RIM); pen.box(x - 11, y - 10, 22, 21, on ? SUN : INK); SIGNS[value](pen, x, y, on ? INK : ICE);
            }
            if (h > 19) { // a small window with large buttons has room for the words only
            const top = mid - (h >> 1); m.info.sky(paneCtx, m.info.worlds[0].id, m.still ? 5 : m.t + 5); ctx.drawImage(pane, 4, 90, w, h, 4, top, w, h); pen.veil(4, top, w, h, INK, .35);
            ctx.save(); ctx.beginPath(); ctx.rect(4, top, w, h); ctx.clip(); ctx.translate(MID, mid); LESSONS[m.topic](pen, m, w, h, m.still ? 1 : m.t); ctx.restore();
            for (const y of [top - 1, top + h]) pen.box(4, y, w, 1, RIM); for (const x of [3, 4 + w]) pen.box(x, top, 1, h, RIM);
            }
            say(pen, item.text, name, SUN, {...CENTER, size: 2}); rows.forEach((row, i) => say(pen, row, text + i * NARROW, WHITE, PROSE));
            for (const it of m.items) if (it.act === 'auto') toggle(pen, m, it, 'Auto-fire');
            back(pen, m);
        }
    };

    /* ---------- Mixtures and fighters: a tray of small windows ---------- */

    /* The tray holds as many windows as fit a finger; the rest are on further trays. m.leaves: the buttons of every tray. */
    const tray = m => { const c = Math.max(m.tap, 24), cols = Math.floor((W - 4) / c), y = Math.max(m.tap, 24) + 24, foot = H - Math.max(m.tap, 22) - 2, rows = Math.max(1, Math.floor((foot - 74 - y) / c)); return {c, cols, rows, y, foot}; };
    const leafOf = (m, item) => m.leaves.findIndex(leaf => leaf.includes(item));
    const mixtures = {
        enter(m) { m.leaf = -1; },
        follow(m) { const leaf = leafOf(m, m.items[m.at]), turned = leaf >= 0 && leaf !== m.leaf; if (turned) m.leaf = leaf; return turned; },
        place(m) {
            const {c, cols, rows, y, foot} = tray(m), all = m.items.filter(item => item.act === 'mixture'), lists = [...new Set(all.map(item => item.el.parentElement))];
            m.leaves = lists.flatMap(list => { const own = all.filter(item => item.el.parentElement === list); return Array.from({length: Math.ceil(own.length / (cols * rows))}, (_, i) => own.slice(i * cols * rows, (i + 1) * cols * rows)); });
            if (m.leaf < 0 || m.leaf >= m.leaves.length) m.leaf = Math.max(0, m.leaves.findIndex(leaf => leaf.some(item => item.el.hasAttribute('data-chosen'))));
            const here = m.leaves[m.leaf], left = Math.floor((W - cols * c) / 2), note = here[0].el.parentElement.previousElementSibling;
            [m.about, m.count] = note.textContent.trim().split(/(?=Found: )/); m.list = note.previousElementSibling.textContent;
            return m.items.map(item => {
                const i = here.indexOf(item); if (i >= 0) return [left + i % cols * c, y + Math.floor(i / cols) * c, c, c];
                return item.act === 'title' ? backBox(m) : item.act === 'leaf' ? [item.value === '-1' ? 4 : 96, foot, 80, H - foot - 2] : null;
            });
        },
        step(m, from, way) {
            const all = m.leaves.flat(), at = all.indexOf(m.items[from]), {cols} = tray(m), here = m.leaves[m.leaf], i = here.indexOf(m.items[from]); if (at < 0) return -1;
            if (way === 'left' || way === 'right') return m.items.indexOf(all[at + (way === 'left' ? -1 : 1)]);
            const to = here[i + (way === 'up' ? -cols : cols)]; if (to) return m.items.indexOf(to);
            return way === 'up' ? index(m, 'title') : m.items.findIndex(item => item.act === 'leaf' && item.value === (i % cols < cols / 2 ? '-1' : '1'));
        },
        draw(pen, m) {
            const {c, y, foot} = tray(m), here = m.leaves[m.leaf], on = m.items[m.at];
            night(pen, m); say(pen, m.list, y - 21, WHITE, CENTER); say(pen, m.count.replace('.', ''), y - 11, ICE, CENTER);
            for (const {el, box} of here) {
                const [x, top] = box, mid = x + (c >> 1), at = top + (c >> 1), found = el.classList.contains('is-found'), half = el.classList.contains('is-hinted'), chosen = el.hasAttribute('data-chosen'), art = [...el.querySelectorAll('canvas')];
                pen.box(x + 1, top + 1, c - 2, c - 2, chosen ? SUN : found ? '#6a3ac8' : RIM); pen.box(x + 2, top + 2, c - 4, c - 4, found ? '#2a1258' : INK);
                pen.ctx.save(); pen.ctx.beginPath(); pen.ctx.rect(x + 2, top + 2, c - 4, c - 4); pen.ctx.clip();
                art.forEach((picture, i) => pen.center(picture, mid + (art.length > 1 ? i * 8 - 4 : 0), at + (art.length > 1 ? i * 8 - 4 : 0))); if (half) pen.veil(x + 2, top + 2, c - 4, c - 4, INK, .5); pen.ctx.restore();
                if (!art.length) pen.text('?', mid + 1, at - 4, DIM, PLAIN);
            }
            const said = on?.act === 'mixture' ? m.words('.kv-pick') : m.about.trim(), rows = fold(said, W - 8), top = foot - 5 - rows.length * NARROW, under = y + Math.ceil(m.leaves[m.leaf].length / tray(m).cols) * c, room = top - under;
            // Where there is room, the chosen one stands in a window of its own.
            const chosen = m.items.find(item => item.el.hasAttribute('data-chosen')), r = Math.min(24, (room >> 1) - 5);
            if (r > 13 && chosen) {
                const x = MID, at = under + (room >> 1), found = chosen.el.classList.contains('is-found'), art = [...chosen.el.querySelectorAll('canvas')];
                if (found) wheel(pen, x, at, r, 'drift', m.still ? 3 : m.t + 3, {hole: 14, seed: 17}); pen.disc(x, at, 14, INK); ring(pen, x, at, r, found ? SUN : RIM);
                if (art.length) art.forEach((picture, i) => pen.center(picture, x + (art.length > 1 ? i * 10 - 5 : 0), at)); else pen.text('?', x + 1, at - 4, DIM, PLAIN); if (art.length && !found) pen.veil(x - 14, at - 14, 29, 29, INK, .5);
            }
            rows.forEach((row, i) => say(pen, row, top + i * NARROW, on?.act === 'mixture' && chosen.el.classList.contains('is-found') ? WHITE : PALE, PROSE));
            for (const item of m.items) if (item.act === 'leaf') pressed(pen, m, item);
            back(pen, m);
        }
    };

    /* ---------- The endings: one thing to look at, and what is said about it ---------- */

    const LAST = {
        marble(pen, m, r) { lens(pen, m, 0, 0, r, m.info.worlds[0].id, 0, WHITE, m.still ? 5 : m.t * .6 + 5); pen.disc(-r * .45, -r * .45, Math.max(1, r >> 3), WHITE); },
        /* There is still a picture behind it. */
        woke(pen, m, r) { wheel(pen, 0, 0, r + 8, 'drift', m.still ? 3 : m.t * .5 + 3, {hole: r, seed: 4}); LAST.marble(pen, m, r); },
        /* Everybody falls out of the hole one looks in through. */
        free(pen, m, r) {
            const t = m.still ? 1.2 : m.t; for (let i = 0; i < 34; i++) { const a = hash(i, 4) * 6.283, part = (hash(4, i) + t * .09) % 1, d = r * .5 + part * (r * .5 + Math.max(8, r * .6)); pen.box(Math.cos(a) * d, Math.sin(a) * d * .8, part > .5 ? 3 : 2, part > .5 ? 3 : 2, GLASS.drift[i % 7]); }
            ring(pen, 0, 0, r, SUN); pen.disc(0, 0, r - 4, WHITE); ring(pen, 0, 0, r - 3, ICE);
        },
        /* A dark screen with the last dot of light, and a plug that lies beside it. */
        out(pen, m, r) {
            const w = Math.round(r * 1.5), h = Math.round(r * .95), k = m.still ? 0 : Math.max(0, 1 - m.t / 1.6); pen.box(-w - 3, -h - 3, w * 2 + 6, h * 2 + 6, RIM); pen.box(-w, -h, w * 2, h * 2, INK); pen.box(-Math.round(w * .8 * k), 0, Math.round(w * 1.6 * k) + 2, 2, k ? WHITE : DIM);
            pen.line(w + 3, h, w + 14, h + 4, DIM); pen.box(w + 14, h - 1, 9, 9, PALE); pen.box(w + 23, h, 4, 2, DIM); pen.box(w + 23, h + 5, 4, 2, DIM);
        },
        /* Warm, small, and a lamp left on for it. */
        kept(pen, m, r) {
            const x = Math.round(r * .9), foot = r; for (let k = 3; k > 0; k--) for (let j = 0; j < r * k * .5; j++) { const w = Math.round(Math.sqrt(1 - (j / (r * k * .5)) ** 2) * r * k * .5); pen.veil(x + 8 - w, foot - 14 - j, w * 2, 1, '#ff8a4d', .16); if (j < 14) pen.veil(x + 8 - w, foot - 14 + j, w * 2, 1, '#ff8a4d', .16); } pen.box(-r * 2, foot, r * 4, 2, '#8a5a3c');
            pen.box(x + 7, foot - 20, 2, 20, PALE); pen.box(x + 3, foot - 2, 10, 2, PALE); for (let j = 0; j < 11; j++) pen.box(x + 4 - (j >> 1), foot - 31 + j, 8 + (j >> 1) * 2, 1, j > 8 ? '#fff27a' : SUN);
            const small = Math.max(7, r >> 1); wheel(pen, -x, foot - small - 1, small, 'fever', m.still ? 3 : m.t * .4 + 3, {seed: 8}); ring(pen, -x, foot - small - 1, small, SUN);
        }
    };
    const FINAL = ['onward', 'finish', 'again'], label = item => window.ArcadeMenu.fold(item.el.textContent, item.box[2] - 4, face), PAGE = 5;
    /* What is said, a few rows at a time: whole sentences while they fit, and the points on a page of their own. */
    function leaves(list) {
        const pages = [];
        for (const p of list) {
            let text = '';
            for (const sentence of p.textContent.trim().split(/(?<=[.?!]) /)) { const next = `${text} ${sentence}`.trim(); if (text && fold(next, W - 8).length > PAGE) { pages.push({p, rows: fold(text, W - 8)}); text = sentence; } else text = next; }
            pages.push({p, rows: fold(text, W - 8)});
        }
        return pages.flatMap(({p, rows}) => Array.from({length: Math.ceil(rows.length / PAGE)}, (_, i) => ({ink: p.matches('.kv-note') ? ICE : WHITE, rows: rows.slice(i * PAGE, (i + 1) * PAGE)})));
    }
    const ending = {
        enter(m) { m.page = 0; },
        place(m) {
            const list = m.items.filter(item => FINAL.includes(item.act)), tall = Math.max(m.tap, 24), one = m.tap > 30, top = H - 3 - tall * (one || list.length < 2 ? 1 : 2), third = Math.floor((W - 4) / list.length); // where a finger needs a lot of the picture, all stand in one row
            m.pages = leaves([...list[0].el.closest('.kv-screen').querySelectorAll('p')].filter(p => !p.closest('.luna-card')));
            return m.items.map(item => { if (item.act === 'turn') return [2, top - 80, W - 4, 76]; const i = list.indexOf(item); return i < 0 ? null : one ? [2 + i * third, top, third, tall] : i ? list.length === 2 ? [6, top + tall, W - 12, tall] : [i === 1 ? 4 : 90, top + tall, 86, tall] : [6, top, W - 12, tall]; });
        },
        draw(pen, m) {
            const list = m.items.filter(item => item.box && item.act !== 'turn'), turn = m.items.find(item => item.act === 'turn'), {rows, ink} = m.pages[m.page], name = m.words('h3'), big = name.length < 12 ? 2 : 1, [, text] = turn.box, top = text - big * 8 - 6;
            backdrop(pen, m, m.info.home, m.info.ending === 'out' ? .9 : .55);
            // Close and the sound keep the upper right corner, unless they stand above the picture.
            const high = m.out.top > 30 && m.tap < 31 ? 26 - m.out.top : m.tap > 30 ? 32 : 24, room = top - 4 - high, r = Math.min(m.info.ending === 'out' ? 42 : 50, (room >> 1) - 9); // the plug beside the screen needs its room
            if (r > 9) { pen.ctx.save(); pen.ctx.translate(MID, high + (room >> 1)); LAST[m.info.ending](pen, m, r); pen.ctx.restore(); }
            pen.veil(0, top - 4, W, H - top + 4, INK, .9); pen.box(0, text - 1, W, 78, INK);
            pen.text(name, MID, top, SUN, {...CENTER, size: big}); rows.forEach((row, i) => pen.text(row, MID, text + 3 + i * NARROW, ink, PROSE));
            // Where one is in the text, and the way on.
            const foot = text + 66, on = turn === m.items[m.at], word = turn.el.textContent, wide = word.length * 8; m.pages.forEach((_, i) => pen.box(10 + i * 8, foot + 1, 5, 5, i === m.page ? SUN : RIM));
            if (on) pen.box(W - wide - 24, foot - 4, wide + 20, 15, SUN); pen.text(word, W - wide - 19, foot, on ? INK : SUN, {}); if (blink(m)) pen.arrow(W - 9, foot + 3, 'right', on ? INK : SUN, 4);
            for (const item of list) {
                const [x, by, w, h] = item.box, lines = label(item), on = item === m.items[m.at], wide = Math.max(...lines.map(row => row.length)) * 8 + 10, high = lines.length * 10 + 8, at = by + ((h - high) >> 1);
                if (on) pen.box(x + (w - wide) / 2, at, wide, high, SUN); lines.forEach((row, i) => pen.text(row, x + w / 2, at + 5 + i * 10, on ? INK : WHITE, PLAIN));
            }
        }
    };

    /* From one screen to the next: the old picture closes like the end of a tube. */
    function pass(pen, before, share) {
        const {ctx} = pen, {width, height} = before, reach = Math.hypot(width, height) / 2 * (1 - share);
        const mid = width >> 1;
        for (let y = 0; y < height; y += 2) { const half = Math.floor(Math.min(width - mid, reach - Math.abs(y - height / 2) * (1 + (Math.floor(y / 10) & 1) * .18))), from = mid - half, wide = Math.min(width, mid + half) - Math.max(0, from); if (half > 0) ctx.drawImage(before, Math.max(0, from), y, wide, 2, Math.max(0, from), y, wide, 2); }
    }

    return {create: () => ({face, title, modes, map, paused, scores, over, more, volume, help, mixtures, ending, pass})};
})();

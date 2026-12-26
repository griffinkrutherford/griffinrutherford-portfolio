/*
 * The first eight bosses of the homepage shooter: how they move, what they throw and how they look.
 * The ones after the end are in shooter-dream-bosses.js, and the very last in shooter-last.js.
 * Moves and attacks depend only on time, the difficulty and the engine's seeded chance, so a fight can be replayed exactly.
 * Each one is painted pixel by pixel on a small canvas the first time it is drawn; after that a frame only puts pieces together.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-dream-bosses.js'), require('./shooter-last.js'), require('./shooter-x2.js'), require('./shooter-second.js'), require('./shooter-x2-bosses.js')); else root.ShooterBosses = make(root.ShooterDreamBosses, root.ShooterLast, root.ShooterX2, root.ShooterSecond);
})(typeof self !== 'undefined' ? self : this, function (after, last, x2, SECOND, behind) {
    'use strict';

    const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor, round, hypot, max, min, PI} = Math;
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v;
    const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
    const DARK = '#0a0618', WHITE = '#ffffff', WARN = '#ffe066';

    /* On the highest difficulty everybody wears a second set of colors (shooter-second.js). dress: the set in use while one of them is painted. */
    let dress = null, worn = false, owner = '';
    const ink = c => dress && dress[c] || c;

    /* ---------- Painting, done once ---------- */
    let newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    /* A colour from a list, light to dark; v 0 is the first. Neighbours meet in a narrow seam of dots: wide dotted areas
       flicker when a boss drifts across the screen (tests/shooter-flash.browser.cjs). */
    const SEAM = 0.3, tone = (list, v, x, y) => list[clamp(floor(clamp(v) * (list.length - 1) + 0.5 + ((BAYER[(y & 3) << 2 | x & 3] + 0.5) / 16 - 0.5) * SEAM), 0, list.length - 1)];
    /* fn(x, y) gives a colour or nothing; x and y count from the middle. A dark line is added all round. */
    function paint(w, h, fn, line = DARK) {
        const canvas = newCanvas(w + 2, h + 2), ctx = canvas.getContext('2d'), image = ctx.createImageData(w + 2, h + 2), data = image.data, full = new Uint8Array((w + 2) * (h + 2));
        const set = (i, c) => { const [r, g, b] = rgb(ink(c)); data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = b; data[i * 4 + 3] = 255; };
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x - w / 2 + 0.5, y - h / 2 + 0.5, x, y); if (c) { const i = (y + 1) * (w + 2) + x + 1; full[i] = 1; set(i, c); } }
        if (line) for (let i = 0; i < full.length; i++) if (!full[i] && (full[i - 1] || full[i + 1] || full[i - w - 2] || full[i + w + 2])) set(i, line);
        ctx.putImageData(image, 0, 0);
        return canvas;
    }
    /* Art is made on first use and kept, once for each set of colors. own says whose the next pieces are; ready makes one more of them ahead of the fight. */
    const PIECES = {}, own = id => { owner = id; PIECES[id] = []; };
    const once = make => { const art = [null, null], get = () => art[dress ? 1 : 0] || (art[dress ? 1 : 0] = make()); PIECES[owner]?.push({get, made: () => !!art[dress ? 1 : 0]}); return get; };
    const dressed = (id, does) => { const was = dress; dress = worn && SECOND[id] || null; try { return does(); } finally { dress = was; } };
    const ready = id => dressed(id, () => { const next = PIECES[id]?.find(p => !p.made()); if (next) next.get(); return !next; });

    /* ---------- Putting pieces together, every frame ---------- */
    const put = (ctx, art, x, y) => ctx.drawImage(art, round(x - art.width / 2), round(y - art.height / 2));
    /* The same, with every second row pushed sideways: things that arrive through water or lose their hold. */
    function waver(ctx, art, x, y, amount, t, thin = 0) {
        const x0 = round(x - art.width / 2), y0 = round(y - art.height / 2), w = art.width;
        for (let r = 0; r < art.height; r += 2) {
            if (thin > 0 && (r * 7 + (r >> 2) * 5) % 31 < thin * 31) continue;
            ctx.drawImage(art, 0, r, w, 2, round(x0 + sin(r * 0.21 + t * 5) * amount), y0 + r, w, 2);
        }
    }
    /* An eye. open 0..1; lx, ly say where it looks, each -1..1. */
    function eye(ctx, x, y, rx, ry, open, lx, ly, white, iris, pupil, lid) {
        x = round(x); y = round(y); white = ink(white); iris = ink(iris); pupil = ink(pupil); lid = ink(lid);
        const high = ry * clamp(open), ir = min(rx, ry) * 0.72, pr = ir * 0.48, ix = lx * (rx - ir) * 0.8, iy = ly * ry * 0.3;
        for (let j = -ry; j <= ry; j++) {
            const half = rx * Math.sqrt(max(0, 1 - (j * j) / (ry * ry + 1))); if (half < 1) continue;
            const l = round(x - half), wide = round(half * 2);
            if (abs(j) > high) { ctx.fillStyle = abs(j) > high + 1.2 || high < 1 ? lid : DARK; ctx.fillRect(l, y + j, wide, 1); continue; }
            ctx.fillStyle = white; ctx.fillRect(l, y + j, wide, 1);
            const a = j - iy; band(ctx, x + ix, y + j, ir, a, x - half, x + half, iris); band(ctx, x + ix, y + j, pr, a, x - half, x + half, pupil);
            if (a > -ir * 0.7 && a < -ir * 0.2) { ctx.fillStyle = WHITE; ctx.fillRect(round(x + ix - ir * 0.5), y + j, max(1, round(ir * 0.3)), 1); }
        }
    }
    function band(ctx, x, y, r, a, from, to, colour) {
        if (abs(a) >= r) return;
        const s = Math.sqrt(r * r - a * a), l = max(round(x - s), round(from)), e = min(round(x + s), round(to));
        if (e > l) { ctx.fillStyle = colour; ctx.fillRect(l, y, e - l, 1); }
    }
    /* Before every attack light gathers where the shots will come from. */
    function gather(ctx, x, y, p, t, colour = WARN, reach = 22) {
        const r = (1 - p) * reach + 4;
        for (let i = 0; i < 8; i++) {
            const a = i / 8 * TAU + p * 2, px = round(x + cos(a) * r), py = round(y + sin(a) * r);
            ctx.fillStyle = DARK; ctx.fillRect(px - 2, py - 2, 4, 4); ctx.fillStyle = i & 1 ? WHITE : colour; ctx.fillRect(px - 1, py - 1, 2, 2);
        }
    }
    /* A soft chain of small blocks from one place to another. */
    function strand(ctx, x, y, length, step, swing, t, shift, size, colour) {
        ctx.fillStyle = ink(colour);
        for (let k = 0; k < length; k += step) ctx.fillRect(round(x + sin(k * 0.11 - t * 3 + shift) * swing * k / length), round(y + k), size, step);
    }
    const part = (boss, id) => { for (let i = 0; i < boss.parts.length; i++) if (boss.parts[i].id === id) return boss.parts[i]; return null; };
    const alive = (boss, id) => { const p = part(boss, id); return !!p && p.alive; };
    const open = (boss, id) => { const p = part(boss, id); return !!p && p.alive && p.open; };
    const telling = boss => boss.attack.state === 'tell' && boss.dying <= 0;

    const BOSSES = {};

    /* ---------- 1. Mother Tide: a full moon that swims like a jellyfish ---------- */
    {
        own('b1');
        const CREAM = ['#ffffff', '#fff3d6', '#ffdcb0', '#ffb59a', '#e58296', '#a8558f'], NIGHT = ['#c9f7ff', '#8fd8f0', '#6a9fe0', '#6a6cc8', '#5a429c', '#3f2670'];
        const CRATERS = [[-14, -14, 6], [10, -20, 4], [18, -6, 5], [-22, 1, 3], [2, -27, 3], [-5, -7, 2]];
        const body = list => once(() => paint(76, 72, (x, y) => {
            const r = hypot(x / 1.08, y + 4), rim = 14 + 3 * abs(sin(x * 0.26));
            if (y > rim || (y <= 10 ? r > 31 : abs(x) > 33 - (y - 10) * 0.8)) return null;
            if (y > rim - 2) return list[1];
            if (y > 9) return tone(list, 0.72 + (y - 9) * 0.05 + 0.12 * sin(x * 0.52), x + 90, y + 90);
            let v = 0.12 + ((x * 0.55 + y * 0.8) + 26) / 74;
            for (const [cx, cy, cr] of CRATERS) { const d = hypot(x - cx, y - cy); if (d < cr) v += 0.2; else if (d < cr + 1.3) v += x + y > cx + cy ? -0.16 : 0.1; }
            return tone(list, v, x + 90, y + 90);
        }));
        const full = body(CREAM), dark = body(NIGHT);
        const small = list => once(() => paint(16, 16, (x, y) => hypot(x, y) > 8 ? null : tone(list, 0.3 + (x + y) / 22 + (hypot(x + 2, y + 2) < 2.2 ? 0.25 : 0), x + 9, y + 9)));
        const moonlet = small(CREAM), shadow = small(NIGHT);
        const BIG = {size: 2}, FALL = {accel: 28}, SWAY = {wobble: 1.1};
        const rings = {id: 'rings', tell: 0.8, length: 3.4, rest: 0.9, step(t, dt, api) {
            /* Rings on the water, each with a piece missing. */
            if (!api.every(t, dt, 1.15 - api.level * 0.08)) return;
            const n = 6 + api.level * 2, gap = floor(api.random() * 5) - 2;
            for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 16, DOWN + i * 1.25 / n, 56);
        }};
        const drip = {id: 'drip', tell: 0.7, length: 3, rest: 0.8, step(t, dt, api) {
            /* The arms let go of one drop at a time, never two neighbours in a row. */
            if (api.every(t, dt, 0.24 - api.level * 0.035)) { const k = floor(t / (0.24 - api.level * 0.035) + 0.5) * 4 % 9; api.shoot(-32 + k * 8, 24, DOWN, 46, FALL); }
        }};
        const swell = {id: 'swell', tell: 0.8, length: 3.6, rest: 0.9, step(t, dt, api) {
            if (api.every(t, dt, 0.24 - api.level * 0.03)) { const a = 0.95 * sin(t * 1.7); api.shoot(-30, 14, DOWN + a - 0.15, 66, SWAY); api.shoot(30, 14, DOWN + a + 0.15, 66, SWAY); }
        }};
        const moonshine = {id: 'moonshine', tell: 0.8, length: 2.6, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 9)) { api.beam(-38, 12, 0.9, 1.2); api.beam(38, 12, 0.9, 1.2); }
            if (t > 0.8 && api.every(t, dt, 0.7)) api.shoot(0, 16, api.aim(0, 16), 62, BIG);
        }};
        const eyePart = {id: 'eye', x: 0, y: 3, w: 28, h: 18, weak: true}, dome = {id: 'dome', x: 0, y: -18, w: 58, h: 18};
        BOSSES.b1 = {
            id: 'b1', name: 'Mother Tide', line: 'She pulls the sea along by its edges.', w: 96, h: 64, enter: 3,
            move(t, phase, out) { out.x = 90 + (phase ? 44 : 34) * sin(t * (phase ? 0.62 : 0.5)); out.y = 62 + 6 * sin(t * 1.3); },
            phases: [
                {hp: 50, parts: [eyePart, {id: 'left', x: -42, y: 2, w: 16, h: 16, hp: 10}, {id: 'right', x: 42, y: 2, w: 16, h: 16, hp: 10}, dome], attacks: [rings, drip]},
                {hp: 60, parts: [eyePart, dome], attacks: [swell, moonshine, rings, drip]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying} = boss, night = boss.phase > 0, pump = calm ? 0 : sin(t * 2.6), arms = night ? NIGHT : CREAM;
                for (let i = -4; i <= 4; i++) {
                    const long = (30 + (i & 1) * 8 - abs(i) * 2 + pump * 2) * (1 - dying * 0.6), hot = telling(boss) && boss.attack.id !== 'moonshine' ? boss.attack.p : 0;
                    strand(ctx, x + i * 7 - 2, y + 18, long, 3, 4 + dying * 10, calm ? 1 : t, i * 0.8, 4, DARK); strand(ctx, x + i * 7 - 1, y + 17, long, 3, 4 + dying * 10, calm ? 1 : t, i * 0.8, 2, hot > 0.5 ? WARN : arms[boss.ease > 0.1 ? 5 : i & 1 ? night ? 3 : 2 : night ? 4 : 3]);
                }
                for (let s = -1; s <= 1; s += 2) {
                    const id = s < 0 ? 'left' : 'right';
                    if (!alive(boss, id) || dying) continue;
                    ctx.fillStyle = ink(arms[3]); for (let k = 0; k < 4; k++) ctx.fillRect(round(x + s * (31 + k * 2)), round(y + 6 + sin(k + t * 2) * 2), 2, 2);
                    put(ctx, night ? shadow() : moonlet(), x + s * 42, y + 2 + (calm ? 0 : sin(t * 2 + s) * 1.5));
                }
                const art = night ? dark() : full();
                if (dying > 0) waver(ctx, art, x, y, dying * 16, t, dying);
                else if (boss.entering > 0.02 && !calm) waver(ctx, art, x, y, boss.entering * 9, t);
                else put(ctx, art, x, y + pump * 0.8);
                if (dying > 0.6) return;
                const look = clamp((90 - x) / 40, -1, 1), wide = dying > 0 ? 0.5 - dying : boss.entering > 0 ? 1 - boss.entering * 1.3 : telling(boss) ? 1 : 0.72 + 0.1 * pump;
                eye(ctx, x, y + 2 + pump * 0.8, 16, 10, (t * 0.21) % 1 > 0.97 ? 0 : wide, look * 0.6, 0.7, boss.hurt > 0.4 ? '#ffe6ec' : '#fffdf2', night ? '#ff8fb8' : '#2f7fc4', '#1a0f3a', night ? '#5a429c' : '#e58296');
                if (telling(boss)) gather(ctx, x, y + (boss.attack.id === 'drip' ? 26 : 14), boss.attack.p, t, night ? '#ff9fd0' : '#8ff5ea');
            }
        };
    }

    /* ---------- 2. Ringmaster Pike: a clockwork fish in a top hat, who keeps strict time ---------- */
    {
        own('b2');
        const BRASS = ['#fff6c8', '#ffd976', '#f0a63c', '#b8681c', '#74381a', '#43201a'], RED = ['#ff9a8a', '#f04a4f', '#a81f4a', '#5c1238'], NAVY = ['#8fd8ff', '#3f86d8', '#24408f', '#161c50'];
        /* gentle: among everybody his scales are worn smooth, for bright ones that bob flash. */
        const WORN = ['#e6b45c', '#dfa952', '#d59c49', '#c98e41', '#ba7e3a', '#a86c33'], PALE = ['#e8c096', '#e0b58a', '#d6a87e', '#ca9a72'];
        const [fish, worn] = [false, true].map(gentle => once(() => paint(72, 56, (x, y) => {
            const wide = 34 - (y < -8 ? (y + 8) * (y + 8) * 0.045 : (y + 8) * (y + 8) * 0.012), r = hypot(x / wide, y / 27); if (r > 1) return null;
            const lips = hypot(x / 20, (y - 15) / 11);
            if (lips < 1) return lips > 0.8 ? tone(RED, 0.15 + (x + y) / 60, x + 90, y + 90) : lips > 0.62 ? RED[3] : '#1a0a20';
            /* Scales, in rows like roof tiles. */
            const row = floor((y + 40) / 6), sx = ((x + 60 + (row & 1) * 4.5) % 9) - 4.5, sy = (y + 40) % 6, edge = abs(hypot(sx, sy * 0.9) - 4.6) < 0.8, koi = sin(x * 0.11 + 1.3) + sin(y * 0.17 - x * 0.06) > 0.75;
            return tone(gentle ? koi ? PALE : WORN : koi ? ['#fffdf0', '#ffe9c8', '#f0b890', '#b87058'] : BRASS, 0.12 + (x * 0.35 + y * 0.8 + 24) / 74 + (edge ? 0.24 : 0) + r * r * 0.1, x + 90, y + 90);
        })));
        const fan = side => paint(34, 40, (x, y) => {
            x *= side; const dx = x + 17, r = hypot(dx, y * 0.9), a = Math.atan2(y, dx), rib = abs((a * 4.2 + 20) % 1 - 0.5), edge = 31 + 2.5 * sin(a * 26); // the ribs run out from the body
            return dx < 0 || abs(a) > 1.02 || r > edge ? null : rib < 0.1 ? RED[3] : tone(RED, 0.05 + r / 44 + rib * 0.3, x + 90, y + 90);
        });
        const fans = once(() => [fan(-1), fan(1)]);
        const hat = once(() => paint(48, 30, (x, y) => {
            if (y > 10) return hypot(x / 24, (y - 12) / 3.4) < 1 ? tone(NAVY, 0.45 + (x + 24) / 90, x + 90, y + 90) : null;
            if (abs(x) > 14 - y * 0.12) return null;
            if (y > 4) return tone(RED, 0.2 + (x + 14) / 40, x + 90, y + 90);
            return tone(NAVY, 0.25 + (x + 14) / 38 + (y < -13 ? -0.25 : 0), x + 90, y + 90);
        }));
        const spring = once(() => paint(16, 14, (x, y) => abs(((y + 20) % 5) - 2.5 - x * 0.12) < 1 ? '#dfe9ff' : null));
        const gears = once(() => Array.from({length: 6}, (_, f) => paint(28, 28, (x, y) => {
            const r = hypot(x, y), a = Math.atan2(y, x) + f / 6 * TAU / 9, tooth = cos(a * 9) > 0 ? 13.6 : 10.8;
            if (r > tooth || r < 2.4) return null;
            if (r > 4.5 && r < 8 && cos(a * 3) > -0.2) return null;
            return tone(NAVY, 0.15 + (x + y + 14) / 42, x + 20, y + 20);
        })));
        const keys = once(() => [1, 0.7, 0.25, 0.7].map(k => paint(30, 24, (x, y) => {
            const u = x / k; if (y > 3) return abs(x) < 2 ? BRASS[2] : null;
            const r = hypot(abs(u) - 7.5, y + 4); return r < 7 && r > 3 ? tone(BRASS, 0.1 + (x + y + 16) / 36, x + 20, y + 20) : abs(x) < 2 ? BRASS[1] : null;
        })));
        const heart = once(() => paint(20, 20, (x, y) => { const r = hypot(x, y); return r > 10 ? null : r > 7.6 ? tone(BRASS, 0.3 + (x + y) / 26, x + 20, y + 20) : '#3a0f24'; }));
        const BIG = {size: 2}, SPIN = {turn: 0.35}, SPUN = {turn: -0.35};
        const march = {id: 'march', tell: 0.8, length: 4, rest: 0.5, step(t, dt, api) {
            /* Two ranks take turns, one on each beat: step into the empty place. */
            if (api.every(t, dt, 0.5)) { const k = floor(t / 0.5 + 0.5) & 1; for (let i = -3; i <= 3; i++) if ((i & 1) === k) api.shoot(i * 13, 24, DOWN + i * 0.13, 64 + api.level * 3, BIG); }
        }};
        const wheel = {id: 'wheel', tell: 0.8, length: 4, rest: 1, step(t, dt, api) {
            const arms = api.level > 1 ? 4 : 3;
            if (api.every(t, dt, 0.24 - api.level * 0.03)) for (let i = 0; i < arms; i++) api.shoot(0, 14, t * 1.15 + i * TAU / arms, 62);
        }};
        const cymbals = {id: 'cymbals', tell: 0.6, length: 4, rest: 0.8, step(t, dt, api) {
            if (!api.every(t, dt, 1)) return;
            for (let i = 0; i < 4 + (api.level > 1 ? 1 : 0); i++) { api.shoot(-40, 6, DOWN + 0.5 - i * 0.3, 66, SPIN); api.shoot(40, 6, DOWN - 0.5 + i * 0.3, 66, SPUN); }
        }};
        const roll = {id: 'roll', tell: 0.7, length: 4, rest: 0.8, step(t, dt, api) {
            /* Three quick knocks and a rest, always towards the ship. */
            const k = t % 1; if (k < 0.5 && api.every(t, dt, 0.125)) api.shoot(k < 0.25 ? -14 : 14, 20, api.aim(k < 0.25 ? -14 : 14, 20), 84);
        }};
        const chest = {id: 'heart', x: 0, y: 14, w: 22, h: 18, weak: true}, fins = [{id: 'left', x: -46, y: 4, w: 24, h: 26, hp: 14}, {id: 'right', x: 46, y: 4, w: 24, h: 26, hp: 14}];
        BOSSES.b2 = {
            id: 'b2', name: 'Ringmaster Pike', line: 'The show must go on, and on, and on.', w: 116, h: 84, enter: 3,
            move(t, phase, out) { const beat = t * 2 * PI; out.x = 90 + (phase ? 30 : 22) * sin(t * 0.55); out.y = 76 + 2.5 * abs(sin(beat / 2)) + (phase ? 5 * sin(t * 0.8) : 0); },
            phases: [
                {hp: 62, parts: [chest, ...fins, {id: 'hat', x: 0, y: -30, w: 44, h: 22}], attacks: [march, cymbals, roll]},
                {hp: 70, parts: [chest, {id: 'brow', x: 0, y: -18, w: 60, h: 12}], attacks: [wheel, march, roll, cymbals]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying} = boss, fly = dying * 70, turn = calm ? 0 : floor(t * 12), popped = boss.phase > 0, tick = calm ? 0 : floor(t * 8) & 3;
                put(ctx, keys()[tick], x + fly * 0.4, y - (popped ? 30 : 46) - fly * 1.2);
                for (let s = -1; s <= 1; s += 2) if (alive(boss, s < 0 ? 'left' : 'right') || dying > 0 && dying < 0.5) {
                    const fx = x + s * (44 + fly), fy = y + 2 + fly * fly * 0.02 + (calm ? 0 : 2 * sin(t * TAU + s)); put(ctx, fans()[s < 0 ? 0 : 1], fx + s * 5, fy); put(ctx, gears()[s < 0 ? turn % 6 : 5 - turn % 6], fx - s * 8, fy + 2);
                }
                if (dying < 0.85) (dying ? waver(ctx, fish(), x, y + 2, 0, t, dying) : put(ctx, (boss.gentle ? worn : fish)(), x, y + 2));
                if (popped) { const hop = calm ? 0 : 3 * abs(sin(t * TAU)); put(ctx, spring(), x, y - 26 - hop / 2 - fly); put(ctx, spring(), x, y - 34 - hop - fly); put(ctx, hat(), x + sin(dying * 5) * 14, y - 48 - hop - fly * 1.4); }
                else put(ctx, hat(), x, y - 32);
                if (dying > 0.5) return;
                const shut = (t * 0.27) % 1 > 0.96, look = sin(t * 0.8) * 0.7;
                eye(ctx, x - 15, y - 5, 8, 7, dying ? 0.2 : shut ? 0 : 0.9, look, 0.7, '#fff6e0', '#a81f4a', '#1a0a20', '#b8681c');
                eye(ctx, x + 15, y - 5, 8, 7, dying ? 0.2 : shut ? 0 : telling(boss) ? 1 : 0.6, look, 0.7, '#fff6e0', '#a81f4a', '#1a0a20', '#b8681c');
                put(ctx, heart(), x, y + 14);
                ctx.fillStyle = ink(boss.hurt > 0.4 ? WHITE : telling(boss) ? WARN : '#ff5f6f');
                const r = 4 + (calm ? 0 : 1.4 * abs(cos(t * TAU))); for (let j = -5; j <= 5; j++) { const half = round(Math.sqrt(max(0, r * r - j * j))); if (half) ctx.fillRect(round(x) - half, round(y + 14) + j, half * 2, 1); }
                ctx.fillStyle = ink('#43201a'); /* A waxed moustache, of course. */
                for (let k = 0; k < 6; k++) { const up = k * k * 0.22; ctx.fillRect(round(x) - 6 - k * 3, round(y + 4 - up), 3, 3); ctx.fillRect(round(x) + 3 + k * 3, round(y + 4 - up), 3, 3); }
                if (telling(boss)) { if (boss.attack.id === 'cymbals') { gather(ctx, x - 44, y + 6, boss.attack.p, t, '#7fe6ff', 16); gather(ctx, x + 44, y + 6, boss.attack.p, t, '#7fe6ff', 16); } else gather(ctx, x, y + 16, boss.attack.p, t); }
            }
        };
    }

    /* ---------- 3. The Index: a book that has started to read you ---------- */
    {
        own('b3');
        const PAPER = ['#fffdf2', '#f6e8cc', '#dcc49a', '#a8845c'], OLD = ['#eedfc4', '#eadabd', '#e4d3b3', '#dccaa8'], FAINT = ['#cfccc6', '#e6c0a8'], INKS = [['#bfe4ff', '#5fa8f0', '#2f5fc0', '#1c2f78'], ['#ffd0b0', '#ff7a4a', '#c04e48', '#6a1a34']];
        /* gentle: among everybody the page is old and its lines are faint, for clear print that sways flashes. */
        const page = (side, hue, gentle) => paint(50, 58, (x, y, px, py) => {
            const u = side < 0 ? 49 - px : px, curl = 2.4 * sin(u / 50 * PI), top = 3 - curl, end = 57 - curl; // u counts from the fold
            if (py < top || py > end) return null;
            const v = py - top, ink = INKS[hue];
            if (u > 45 || v < 3 || v > 51) return tone(ink, 0.3 + v / 90, px, py);
            if (u > 42 || v < 5 || v > 48) return ink[3];
            if (u < 5) return tone(gentle ? OLD : PAPER, 0.85 - u * 0.12, px, py);
            const row = floor(v / 5), at = v % 5, word = (u * 7 + row * 31) % 23;
            if (v > 13 && v < 40 && hypot((u - 24) / 17, (v - 26) / 13) < 1) return hypot((u - 24) / 17, (v - 26) / 13) > 0.9 ? ink[2] : tone(gentle ? OLD : PAPER, 0.4, px, py);
            if (at < 1.2 && u > 7 && u < 40 && word > 4) return gentle ? FAINT[hue] : ink[2];
            return tone(gentle ? OLD : PAPER, 0.1 + u / 160, px, py);
        });
        const pages = once(() => [-1, 1].map(side => [0, 1].map(hue => page(side, hue)))), old = once(() => [-1, 1].map(side => [0, 1].map(hue => page(side, hue, true))));
        const cover = once(() => paint(112, 64, (x, y) => abs(x) > 55 && abs(y) > 30 ? null : abs(x) < 3 ? '#3a1428' : (abs(abs(x) - 52) < 1 || abs(abs(y) - 29) < 1) ? '#d9a04a' : tone(['#b8485a', '#8a2a3c', '#551a34', '#33102a'], 0.2 + (x + y + 80) / 190, x + 90, y + 90)));
        const RED = {hue: 1}, BLUE = {hue: 0}, LOOP = {wobble: 1.6, hue: 0}, LOOP2 = {wobble: -1.6, hue: 1}, BIG = {size: 2};
        const lines = {id: 'lines', tell: 0.8, length: 4.4, rest: 0.9, step(t, dt, api) {
            /* Lines of text with one word missing. The missing word moves a little from line to line. */
            const gapTime = 1.05 - api.level * 0.06;
            if (api.every(t, dt, gapTime)) { const row = floor(t / gapTime + 0.5), gap = round(2.6 * sin(row * 1.1 + floor(api.time))); for (let i = -5; i <= 5; i++) if (abs(i - gap) > 1) api.shoot(i * 9, 28, DOWN + i * 0.075, 58, row & 1 ? RED : BLUE); }
        }};
        const flutter = {id: 'flutter', tell: 0.7, length: 3.6, rest: 0.8, step(t, dt, api) {
            if (api.every(t, dt, 0.32 - api.level * 0.04)) { const a = 0.7 * sin(t * 2.1); api.shoot(-34, 20, DOWN + a, 60, LOOP); api.shoot(34, 20, DOWN - a, 60, LOOP2); }
        }};
        const notes = {id: 'notes', tell: 0.6, length: 3, rest: 0.8, step(t, dt, api) {
            /* Footnotes: a mark either side of the ship and one large full stop. */
            if (!api.every(t, dt, 0.75)) return; const a = api.aim(0, 24);
            api.shoot(0, 24, a, 70, BIG); api.shoot(0, 24, a - 0.34, 66, RED); api.shoot(0, 24, a + 0.34, 66, BLUE); if (api.level > 1) { api.shoot(0, 24, a - 0.68, 62, RED); api.shoot(0, 24, a + 0.68, 62, BLUE); }
        }};
        const chapter = {id: 'chapter', tell: 0.8, length: 4, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 0.16)) { const k = t / 4, a = DOWN + 1.1 - 2.2 * abs(k * 2 % 2 - 1); api.shoot(0, 26, a, 72, BLUE); if (api.level > 0) api.shoot(0, 26, a + 0.85, 60, RED); }
        }};
        const TURN = 5, side = t => floor(t / TURN) & 1;
        const left = hue => ({id: 'left', x: -26, y: 0, w: 38, h: 40, weak: true, hue}), right = hue => ({id: 'right', x: 26, y: 0, w: 38, h: 40, weak: true, hue});
        BOSSES.b3 = {
            id: 'b3', fades: .72, name: 'The Index', line: 'It has your name in it, twice.', w: 116, h: 68, enter: 3,
            move(t, phase, out) { out.x = 90 + (phase > 1 ? 34 : 24) * sin(t * 0.5); out.y = 58 + 5 * sin(t * 0.9) + (phase > 1 ? 4 * sin(t * 1.7) : 0); },
            phases: [
                {hp: 46, parts: [left(() => 0), right(() => 1)], attacks: [lines, notes]},
                {hp: 48, parts: [left(t => side(t)), right(t => 1 - side(t))], attacks: [flutter, lines, notes]},
                {hp: 46, parts: [{id: 'reader', x: 0, y: 0, w: 38, h: 30, weak: true, hue: t => side(t)}], attacks: [chapter, flutter, lines]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying} = boss, art = (boss.gentle ? old : pages)(), now = boss.phase ? side(boss.t) : 0, k = boss.phase ? boss.t % TURN / 0.7 : 1, close = boss.entering > 0 ? smooth(boss.entering) : 0;
                if (dying > 0) {
                    /* The pages come loose, line by line, and go up. */
                    if (dying < 0.7) waver(ctx, cover(), x, y + dying * 30, dying * 4, t, dying * 1.4);
                    for (let s = 0; s < 2; s++) { const a = art[s][s]; for (let r = 0; r < 12; r++) { const late = clamp(dying * 2.2 - r * 0.08), up = late * late * 130; ctx.drawImage(a, 0, r * 5, 52, 5, round(x + (s ? 0 : -52) + sin(r * 2 + late * 6) * late * 26), round(y - 30 + r * 5 - up), 52, 5); } }
                    return;
                }
                put(ctx, cover(), x, y + 1);
                const wide = round(52 * (1 - close * 0.86)), top = round(y - 31), mid = round(x);
                ctx.drawImage(art[0][now], 0, 0, 52, 60, mid - wide, top, wide, 60); ctx.drawImage(art[1][1 - now], 0, 0, 52, 60, mid, top, wide, 60);
                if (boss.phase && k < 1 && !calm) { const c = cos(k * PI), w = max(1, round(abs(c) * 52)), lift = round(sin(k * PI) * 7); if (c > 0) ctx.drawImage(art[1][now], 0, 0, 52, 60, mid, top - lift, w, 60); else ctx.drawImage(art[0][now], 0, 0, 52, 60, mid - w, top - lift, w, 60); }
                if (close > 0.5) return;
                const aim = clamp(((boss.ship || 90) - x) / 50, -1, 1), shut = (t * 0.19) % 1 > 0.97 ? 0 : telling(boss) ? 1 : 0.75;
                if (boss.phase < 2) for (let s = 0; s < 2; s++) { const ink = INKS[s ? 1 - now : now]; eye(ctx, x + (s ? 25 : -25), y - 2, 14, 10, shut, aim, 0.7, boss.hurt > 0.4 ? '#fff0a0' : WHITE, ink[1], DARK, ink[2]); }
                else { const ink = INKS[now]; eye(ctx, x, y - 1, 22, 16, shut, aim, 0.7, boss.hurt > 0.4 ? '#fff0a0' : WHITE, ink[1], DARK, ink[2]); }
                if (telling(boss)) gather(ctx, x, y + 26, boss.attack.p, t, boss.attack.id === 'flutter' ? '#ff7a4a' : '#5fa8f0');
            }
        };
    }

    /* ---------- 4. The Gardener: one closed eye among all the open ones ---------- */
    {
        own('b4');
        const PETAL = ['#ffe6fa', '#ff9fe0', '#e84fb8', '#a8288f', '#5c1660'], LEAF = ['#e8ffb0', '#a9e84f', '#4f9a35', '#1f5230'], LATE = ['#fff0c0', '#ffc05a', '#e8703a', '#a03050', '#4a1450'];
        const flower = (list, count, holes) => paint(96, 84, (x, y) => {
            const r = hypot(x, y * 1.12), a = Math.atan2(y, x) / TAU + 1; let c = null;
            for (let ring = 1; ring >= 0; ring--) {
                const k = a * count + ring * 0.5, n = floor(k), u = abs(k % 1 * 2 - 1); if (holes && (n * 7 + ring * 3) % 5 < holes) continue;
                const long = (ring ? 46 : 35) * (1 - 0.32 * u * u * u) - u * 3; if (r > long || r < 12) continue;
                c = tone(list, (ring ? 0.35 : 0.08) + (long - r) / 50 * 0.75 + (u > 0.86 ? 0.35 : 0) + (u < 0.08 ? 0.16 : 0), x + 90, y + 90);
            }
            return r < 21 ? tone(LEAF, 0.25 + (x + y + 20) / 60, x + 90, y + 90) : c;
        });
        const bloom = once(() => [flower(PETAL, 9, 0), flower(LATE, 9, 2), flower(LATE, 9, 4)]);
        const bud = once(() => paint(22, 24, (x, y) => { const r = hypot(x / 9.5, (y + 2) / 9.5); return r < 1 ? tone(PETAL, 0.2 + (x + y + 14) / 36, x + 30, y + 30) : y > 4 && hypot(abs(x) - 5, y - 8) < 4 ? LEAF[1] : null; }));
        const petal = once(() => paint(12, 8, (x, y) => hypot(x / 6, y / 4 + x * 0.05) < 1 ? tone(PETAL, 0.2 + (x + 6) / 16, x + 9, y + 9) : null));
        const FALL = {wobble: 2.2}, BIG = {size: 2}, CURL = {turn: 0.25}, CURL2 = {turn: -0.25};
        const petals = {id: 'petals', tell: 0.7, length: 3.8, rest: 0.8, step(t, dt, api) { if (api.every(t, dt, 0.24 - api.level * 0.035)) { const k = floor(t * 5); api.shoot(((k * 5) % 9 - 4) * 10, 20, DOWN + ((k * 5) % 9 - 4) * 0.11, 52, FALL); } }};
        const gaze = {id: 'gaze', tell: 0.8, length: 3, rest: 0.9, step(t, dt, api) {
            /* It looks, then it speaks: two lines of shots with the ship between them, closing slowly. */
            if (api.every(t, dt, 0.2)) { const a = api.aim(0, 6), w = 0.3 - t * 0.035; api.shoot(0, 6, a - w, 82); api.shoot(0, 6, a + w, 82); }
            if (api.every(t, dt, 1.4)) api.shoot(0, 6, api.aim(0, 6), 60, BIG); // and whoever waits in a corner is seen as well
        }};
        const pollen = {id: 'pollen', tell: 0.8, length: 4, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 5)) { api.well(50, 168, 700, 4); api.well(130, 168, 700, 4); }
            if (api.every(t, dt, 0.8 - api.level * 0.05)) { const n = 7 + api.level * 2, o = (floor(t / 0.8 + 0.5) & 1) * 0.5; for (let i = 0; i < n; i++) api.shoot(0, 8, 0.25 + (i + o) / n * (PI - 0.5), 54, i & 1 ? CURL : CURL2); }
        }};
        const unfold = {id: 'unfold', tell: 0.8, length: 4, rest: 0.9, step(t, dt, api) { if (api.every(t, dt, 0.17 - api.level * 0.02)) { const a = t * 2.4; api.shoot(cos(a) * 20, sin(a) * 16, a, 60); if (api.level > 1) api.shoot(-cos(a) * 20, -sin(a) * 16, a + PI, 60); } if (api.every(t, dt, 1.3)) api.shoot(0, 10, api.aim(0, 10), 56, BIG); }};
        const awake = (t, a) => a.state !== 'rest' || a.t < 0.45, buds = [{id: 'left', x: -52, y: 14, w: 18, h: 20, hp: 12}, {id: 'right', x: 52, y: 14, w: 18, h: 20, hp: 12}];
        BOSSES.b4 = {
            id: 'b4', name: 'The Gardener', line: 'It closed its eye so the others could open theirs.', w: 124, h: 84, enter: 3.2,
            move(t, phase, out) { out.x = 90 + (22 + phase * 5) * sin(t * (0.42 + phase * 0.06)); out.y = 62 + 5 * sin(t * 0.7); },
            phases: [
                {hp: 42, parts: [{id: 'eye', x: 0, y: 0, w: 38, h: 26, weak: true, open: awake}, ...buds], attacks: [petals, gaze]},
                {hp: 46, parts: [{id: 'eye', x: 0, y: 0, w: 38, h: 28, weak: true}], attacks: [pollen, petals, gaze]},
                {hp: 46, parts: [{id: 'eye', x: 0, y: 0, w: 38, h: 30, weak: true}], attacks: [unfold, gaze, pollen]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying} = boss, sway = calm ? 0 : sin(t * 1.1) * 2;
                /* It hangs from somewhere above. */
                for (let k = 0; k < y; k += 4) { const sx = round(x + (90 - x) * (1 - k / y) * 0.6 + sin(k * 0.09 + t) * 3 * (1 - k / y)); ctx.fillStyle = DARK; ctx.fillRect(sx - 4, k, 8, 4); ctx.fillStyle = ink(LEAF[k >> 2 & 1 ? 2 : 1]); ctx.fillRect(sx - 2, k, 4, 4); if (k % 24 === 8) { ctx.fillRect(sx + 4, k - 2, 6, 4); ctx.fillRect(sx - 10, k + 4, 6, 4); } }
                for (let s = -1; s <= 1; s += 2) if (alive(boss, s < 0 ? 'left' : 'right') && !dying) {
                    ctx.fillStyle = ink(LEAF[2]); for (let k = 0; k < 5; k++) ctx.fillRect(round(x + s * (24 + k * 5)), round(y + 6 + k * 1.5 + sway), 5, 3);
                    put(ctx, bud(), x + s * 52, y + 14 + sway * s); eye(ctx, x + s * 52, y + 12 + sway * s, 6, 5, (t * 0.4 + s) % 1 > 0.93 ? 0 : 1, sin(t) * 0.8, 0.7, WHITE, '#6fc02a', DARK, '#a8288f');
                }
                const art = bloom()[dying > 0 ? 2 : boss.phase], grow = boss.entering > 0 ? 1 - smooth(boss.entering) * 0.75 : 1;
                if (dying > 0.55) { if (dying < 0.95) waver(ctx, art, x, y, 2, t, (dying - 0.5) * 2); }
                else if (grow < 1) { const w = round(98 * grow), h = round(86 * grow); ctx.drawImage(art, round(x - w / 2), round(y - h / 2), w, h); }
                else put(ctx, art, x, y);
                if (dying > 0) for (let k = 0; k < 14; k++) { const f = dying * 1.6 - k * 0.05; if (f > 0) put(ctx, petal(), x + cos(k * 2.4) * 34 + sin(f * 7 + k) * 12, y + sin(k * 2.4) * 28 + f * 90); }
                if (dying > 0.7) return;
                const aim = clamp(((boss.ship || 90) - x) / 50, -1, 1), a = boss.attack;
                const want = dying > 0 ? 0.6 - dying : boss.entering > 0 ? 0 : boss.phase === 0 ? a.state === 'tell' ? smooth(a.p * 1.4) : a.state === 'fire' ? 1 : clamp(1 - a.t * 2.2) : (t * 0.17) % 1 > 0.97 ? 0 : 0.95;
                eye(ctx, x, y, 19, 13, want, aim, 0.6, boss.hurt > 0.4 ? '#ffd0f0' : WHITE, boss.phase === 2 ? '#ff8a3a' : '#7fd02a', DARK, '#4f9a35');
                if (boss.phase === 2 && want > 0.5) for (let k = 0; k < 6; k++) { const q = k / 6 * TAU + (calm ? 0 : t); ctx.fillStyle = DARK; ctx.fillRect(round(x + aim * 8 + cos(q) * 7) - 1, round(y + 3 + sin(q) * 6) - 1, 2, 2); }
                if (telling(boss)) gather(ctx, x, y + 16, a.p, t, '#c8ff6b', 26);
            }
        };
    }

    /* ---------- 5. The Architect: a solid that cannot be built, and knows it ---------- */
    {
        own('b5');
        const COOL = [['#ffffff', '#dfe8ff', '#b4c4ff'], ['#86a0ff', '#6680f0', '#4c62d0'], ['#3a4498', '#2a327c', '#1c2256']], WARM = [['#fffbe8', '#ffe6b0', '#ffc878'], ['#ff8f66', '#f06a50', '#cc4650'], ['#8a2458', '#681c50', '#441444']];
        /* Three bars with 120 degrees between them. Each one passes in front of the next, all the way round. */
        const solid = (faces, turn) => paint(100, 96, (x, y) => {
            const u = 7.4, d = [0, 1, 2].map(k => { const a = turn + DOWN + k * TAU / 3; return (x * cos(a) + (y + 4) * sin(a)) / u; });
            const m = d.indexOf(max(...d)), n = (m + 1) % 3, q = (m + 2) % 3;
            if (d[m] > 3.6 || d[m] < 0.7) return null;
            if (min(...d) < -5.4) return null;
            const f = d[m] > 2.15 ? (d[n] > 2.15 ? n : m) + 1 : m, along = (d[n] - d[q]) * 0.05 + 0.45, step = abs(((d[n] - d[q]) * 0.9 + 40) % 1 - 0.5) < 0.09;
            return step && d[m] <= 2.15 ? faces[(f + 1) % 3][2] : tone(faces[f % 3], along, x + 90, y + 90);
        });
        const FRAMES = 12, spin = faces => once(() => Array.from({length: FRAMES}, (_, f) => solid(faces, f / FRAMES * TAU / 3))), cool = spin(COOL), warm = spin(WARM);
        const gem = (a, b, c) => paint(16, 16, (x, y) => abs(x) + abs(y) > 8 ? null : abs(x) + abs(y) < 3 ? WHITE : y < 0 ? x < 0 ? a : b : x < 0 ? b : c);
        const gems = once(() => [gem('#ffe9a0', '#ffc04a', '#d8783a'), gem('#7a86c8', '#5a64a8', '#3a4280')]);
        const BIG = {size: 2}, SLOW = {accel: 18};
        const stairs = {id: 'stairs', tell: 0.8, length: 4.2, rest: 0.8, step(t, dt, api) {
            /* A flight of stairs comes down across the screen, then one the other way. */
            if (api.every(t, dt, 0.15 - api.level * 0.01)) { const k = floor(t / 0.15) % 14, way = floor(t / 2.1) & 1 ? -1 : 1; // two steps in seven are missing
                if (k % 7 !== 2 && k % 7 !== 3) api.shoot((k - 6.5) * 13 * way, 30, DOWN, 62); if (api.level > 1 && k % 4 === 0) api.shoot((6.5 - k) * 13 * way, 30, DOWN, 62); }
        }};
        const pillars = {id: 'pillars', tell: 0.8, length: 3.6, rest: 0.9, step(t, dt, api) {
            if (api.every(t, dt, 6)) { api.beam(-46, 12, 0.9, 0.8); api.beam(46, 12, 0.9, 0.8); } if (api.every(t, dt, 6, 1.8)) api.beam(0, 14, 0.9, 0.8);
            if (api.level > 0 && api.every(t, dt, 0.9)) api.shoot(0, 26, api.aim(0, 26), 60, BIG);
        }};
        const tiles = {id: 'tiles', tell: 0.8, length: 4, rest: 0.9, step(t, dt, api) {
            /* A floor of tiles, laid like bricks, with the same place left open twice. */
            if (api.every(t, dt, 0.75)) { const row = floor(t / 0.75 + 0.5), gap = ((row >> 1) * 3) % 5 - 2; for (let i = -3; i <= 3; i++) if (abs(i - gap) > 0.6) api.shoot(i * 22 + (row & 1 ? 11 : 0), 30, DOWN, 56, BIG); }
        }};
        const corners = {id: 'corners', tell: 0.7, length: 4, rest: 0.9, step(t, dt, api) {
            if (api.every(t, dt, 0.46 - api.level * 0.06)) { const k = floor(t / 0.42) % 3, a = DOWN + 0.55 * sin(t * 1.3), dx = k === 0 ? 0 : k === 1 ? 32 : -32, dy = k ? 16 : -36; api.shoot(dx, dy, a, 66); api.shoot(dx, dy, a + 0.42, 66); api.shoot(dx, dy, a - 0.42, 66); }
        }};
        const plumb = {id: 'plumb', tell: 0.7, length: 3, rest: 0.8, step(t, dt, api) { // the lines never reach the edge, so who waits there is aimed at
            if (abs(api.ship - 90) > 55 && api.every(t, dt, 1.2, 0.5)) api.shoot(0, 26, api.aim(0, 26), 56, BIG);
            if (api.every(t, dt, 0.5)) { const k = floor(t * 2) * 3 % 7 - 3; api.shoot(k * 14, 28, DOWN, 40, SLOW); api.shoot(k * 14 - 9, 24, DOWN, 40, SLOW); api.shoot(k * 14 + 9, 24, DOWN, 40, SLOW); }
        }};
        const corner = (id, x, y, k) => ({id, x, y, w: 20, h: 20, weak: true, open: t => floor(t / 2.6) % 3 === k});
        BOSSES.b5 = {
            id: 'b5', name: 'The Architect', line: 'It drew itself, and forgot where the paper was.', w: 110, h: 100, enter: 3,
            move(t, phase, out) { out.x = 90 + 26 * sin(t * 0.45); out.y = 66 + 5 * sin(t * 0.9); },
            phases: [
                {hp: 30, parts: [corner('top', 0, -36, 0), corner('right', 34, 18, 1), corner('left', -34, 18, 2), {id: 'beam', x: 0, y: 22, w: 34, h: 10}], attacks: [tiles, corners, plumb]},
                {hp: 40, parts: [{id: 'void', x: 0, y: -3, w: 26, h: 24, weak: true}, {id: 'right', x: 34, y: 18, w: 20, h: 20, hp: 10}, {id: 'left', x: -34, y: 18, w: 20, h: 20, hp: 10}], attacks: [stairs, pillars, corners]},
                {hp: 38, parts: [{id: 'void', x: 0, y: -3, w: 30, h: 26, weak: true}], attacks: [corners, tiles, stairs, pillars]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying, phase} = boss, art = (phase ? warm : cool)(), turning = boss.gentle ? 2 : 0.6; // seconds; gentle: among everybody it turns slower, for its white side flashes
                const cycle = phase === 2 && !calm ? t * 5 : phase === 0 && !calm ? smooth(clamp((t % 2.6 - 2.6 + turning) / turning)) * FRAMES : 0, frame = floor(cycle) % FRAMES;
                if (dying > 0 || boss.entering > 0.02) {
                    /* It folds: flat one way, then flat the other. */
                    const k = dying > 0 ? 1 - dying : 1 - boss.entering, w = round(102 * max(0.03, abs(cos((1 - k) * PI * 2.5)) * (dying ? k : 1))), h = round(98 * max(0.03, abs(cos((1 - k) * PI * 1.5)) * (dying ? k : 1)));
                    if (dying < 0.97) { const c = window.ShooterPixels.sized(art[frame], w + 1 & ~1, h + 1 & ~1); put(ctx, c, x, y); }
                    if (dying > 0.3) for (let i = 0; i < 9; i++) put(ctx, gems()[i & 1], x + cos(i * 2.4) * dying * 70, y + sin(i * 2.4) * dying * 60); return;
                }
                put(ctx, art[frame], x, y);
                if (phase < 2) for (let k = phase ? 1 : 0; k < 3; k++) {
                    const id = k === 0 ? 'top' : k === 1 ? 'right' : 'left', lit = open(boss, id); if (phase && !alive(boss, id)) continue;
                    const gx = k === 0 ? 0 : k === 1 ? 34 : -34, gy = k ? 18 : -36; put(ctx, gems()[lit ? 0 : 1], x + gx, y + gy);
                    if (lit && !phase) { ctx.fillStyle = ink(boss.hurt > 0.4 ? WHITE : WARN); const r = 11 + (calm ? 0 : round(sin(t * 6))); ctx.fillRect(round(x + gx) - r, round(y + gy) - 1, 2, 2); ctx.fillRect(round(x + gx) + r - 2, round(y + gy) - 1, 2, 2); ctx.fillRect(round(x + gx) - 1, round(y + gy) - r, 2, 2); ctx.fillRect(round(x + gx) - 1, round(y + gy) + r - 2, 2, 2); }
                }
                if (phase) eye(ctx, x, y - 3, phase > 1 ? 13 : 10, phase > 1 ? 10 : 8, (t * 0.2) % 1 > 0.97 ? 0 : 1, sin(t * 0.9) * 0.6, 0.6, boss.hurt > 0.4 ? '#ffe0a0' : '#fff6e0', '#3a45b8', DARK, '#741f54');
                if (telling(boss)) gather(ctx, x, y + 28, boss.attack.p, t, '#ffd27a');
            }
        };
    }

    /* ---------- 6. The Choir: five voices, one body, holding the sky shut from the other side ---------- */
    {
        own('b6');
        const SKIN = ['#ffffff', '#efdcff', '#c9a6f5', '#8f62c8', '#5a3890', '#321c58'];
        const body = once(() => paint(132, 58, (x, y) => {
            let v = null;
            for (let k = -2; k <= 2; k++) { const cx = k * 25, cy = -4 + abs(k) * 4, r = hypot((x - cx) / 13.5, (y - cy) / 17); if (r < 1) { const q = 0.12 + ((x - cx) * 0.5 + (y - cy) + 14) / 46 + r * r * 0.12; v = v === null ? q : min(v, q + 0.1); } }
            const hem = 22 - abs(x) * 0.12 + 3 * sin(x * 0.5);
            if (v === null && y > 2 && y < hem && abs(x) < 63 - (y - 2) * 0.4) v = 0.62 + 0.18 * sin(x * 0.8) + (y - 2) / 80;
            return v === null ? null : tone(SKIN, v, x + 90, y + 90);
        }));
        const hand = once(() => [1, -1].map(s => paint(22, 24, (x, y) => { x *= s; const palm = hypot(x / 8, (y - 3) / 8) < 1; for (let k = 0; k < 4; k++) if (abs(x - (-7 + k * 4.6)) < 1.7 && y < 2 && y > -11 + abs(k - 1.4) * 2.4) return tone(SKIN, 0.2 + (y + 12) / 40, x + 30, y + 30); return palm ? tone(SKIN, 0.3 + (x + y + 6) / 32, x + 30, y + 30) : null; })));
        const LIGHT = ['#7dffd6', '#ff9ad0'], BIG = {size: 2};
        const canon = {id: 'canon', tell: 0.8, length: 4.2, rest: 0.8, step(t, dt, api) {
            /* One voice after another, and each has the same three notes. */
            if (api.every(t, dt, 0.46 - api.level * 0.05)) { const k = floor(t / (0.46 - api.level * 0.05) + 0.5) % 5 - 2, n = api.level > 1 ? 2 : 1; for (let i = -n; i <= n; i++) api.shoot(k * 25, 12, DOWN - k * 0.12 + i * 0.36, 62); }
        }};
        const chord = {id: 'chord', tell: 0.9, length: 4, rest: 1, step(t, dt, api) {
            if (!api.every(t, dt, 1.25 - api.level * 0.08)) return; const quiet = floor(api.random() * 5) - 2;
            for (let k = -2; k <= 2; k++) if (k !== quiet) for (let i = 0; i < 2; i++) api.shoot(k * 25 + i * 11 - 5, 12, DOWN + k * 0.13, 56, BIG);
        }};
        const breath = {id: 'breath', tell: 0.8, length: 4.4, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 6)) api.well(90, 150, -900, 4.4);
            if (api.every(t, dt, 0.28 - api.level * 0.035)) { const k = floor(t / 0.26) * 3 % 5 - 2; api.shoot(k * 25, 12, DOWN + 0.22 * sin(t * 1.6), 64); }
        }};
        const descant = {id: 'descant', tell: 0.8, length: 4.2, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 7)) { api.beam(-50, 12, 0.9, 0.8); api.beam(0, 12, 0.9, 0.8); api.beam(50, 12, 0.9, 0.8); } if (api.every(t, dt, 7, 2.1)) { api.beam(-25, 12, 0.9, 0.8); api.beam(25, 12, 0.9, 0.8); }
            if (api.level > 0 && api.every(t, dt, 1.4)) api.shoot(0, 12, api.aim(0, 12), 56);
        }};
        const voice = (k, pick) => ({id: 'v' + (k + 2), x: k * 25, y: 4 + abs(k) * 3, w: 20, h: 20, weak: true, open: (t, a, boss) => pick(floor(t / 1.7), k + 2, boss)});
        const solo = (n, k) => n * 2 % 5 === k || n * 2 % 5 === (k + 3) % 5, trio = (n, k) => (n + k) % 2 === 0, all = () => true;
        const five = pick => [-2, -1, 0, 1, 2].map(k => voice(k, pick));
        BOSSES.b6 = {
            id: 'b6', name: 'The Choir', line: 'It is holding the note so the sky stays closed.', w: 134, h: 62, enter: 3.4,
            move(t, phase, out) { out.x = 90 + (14 + phase * 2) * sin(t * 0.5); out.y = 56 + 4 * sin(t * 0.8) + phase * 2; },
            phases: [
                {hp: 40, parts: [...five(solo), {id: 'left', x: -58, y: -20, w: 20, h: 20, hp: 12}, {id: 'right', x: 58, y: -20, w: 20, h: 20, hp: 12}], attacks: [canon, chord]},
                {hp: 46, parts: five(trio), attacks: [descant, canon, breath]},
                {hp: 46, parts: five(all), attacks: [chord, breath, canon, descant]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying, phase} = boss, sing = calm ? 0 : sin(t * 4), let_go = smooth(dying * 1.2);
                for (let i = -5; i <= 5; i++) { const long = (22 + (i * i * 7) % 11 + (calm ? 0 : 3 * sin(t * 1.7 + i))) * (1 - let_go); strand(ctx, x + i * 11 - 2, y + 18, long, 3, 5, calm ? 1 : t * 0.6, i * 1.3, 5, DARK); strand(ctx, x + i * 11 - 1, y + 17, long, 3, 5, calm ? 1 : t * 0.6, i * 1.3, 3, SKIN[i & 1 ? 3 : 4]); }
                for (let s = -1; s <= 1; s += 2) if (alive(boss, s < 0 ? 'left' : 'right') && !dying) { ctx.fillStyle = ink(SKIN[3]); for (let k = 0; k < 5; k++) ctx.fillRect(round(x + s * (50 + k * 2)), round(y - 2 - k * 3), 5, 4); put(ctx, hand()[s < 0 ? 0 : 1], x + s * 58, y - 20 + sing); }
                if (dying > 0) waver(ctx, body(), x, y, dying * 6, t * 0.4, dying); else if (boss.entering > 0.02) waver(ctx, body(), x, y, 0, t, boss.entering); else put(ctx, body(), x, y);
                for (let k = -2; k <= 2; k++) {
                    const id = k === -2 ? 'v0' : k === -1 ? 'v1' : k === 0 ? 'v2' : k === 1 ? 'v3' : 'v4', wide = open(boss, id) && !boss.entering, mx = round(x + k * 25), my = round(y + 3 + abs(k) * 4), hum = calm ? 0 : sin(t * 9 + k);
                    const h = dying > 0 ? 7 * (1 - dying) : wide ? 7 + hum : 1.4, w = wide || dying ? 6 : 5; if (dying > 0.8) continue;
                    ctx.fillStyle = ink(SKIN[4]); ctx.fillRect(mx - 6, my - 11, 4, 1); ctx.fillRect(mx + 2, my - 11, 4, 1); ctx.fillRect(mx - 7, my - 10, 1, 1); ctx.fillRect(mx + 6, my - 10, 1, 1);
                    for (let j = -8; j <= 8; j++) { const q = 1 - j * j / (h * h + 0.6); if (q <= 0) continue; const half = max(1, round(w * Math.sqrt(q))); ctx.fillStyle = DARK; ctx.fillRect(mx - half - 1, my + j, half * 2 + 2, 1); if (half > 2 && abs(j) < h - 1) { ctx.fillStyle = ink(boss.hurt > 0.4 && wide ? WHITE : LIGHT[(k + phase) & 1]); ctx.fillRect(mx - half + 2, my + j, half * 2 - 4, 1); } }
                    /* In the last verse something in there looks back. */
                    if (phase === 2 && wide && !dying) { ctx.fillStyle = DARK; ctx.fillRect(mx - 1 + round(sin(t * 0.7) * 1.4), my - 2, 2, 4); }
                }
                if (telling(boss)) gather(ctx, x, y + 14, boss.attack.p, t, boss.attack.id === 'breath' ? '#ff9ad0' : '#7dffd6', 30);
            }
        };
    }

    /* ---------- 7. The Other Pilot: your own ship, very large, seen from the wrong side ---------- */
    {
        own('b7');
        const SHIP = ['......W', '......W', '.....LC', '.....LC', '....LLC', '....LSC', '...ALSS', '...ALSS', 'A..LLSV', 'L.ALSSV', 'LLALSDV', 'LLLSSDS', 'LLSSDDS', 'LSSDD.O', 'LSD...O', 'SD....Y'];
        const at = (cx, cy) => cy < 0 || cy > 15 || cx < 0 || cx > 13 ? '.' : SHIP[15 - cy][cx < 7 ? cx : 13 - cx];
        const FILL = {W: '#6f66d6', C: '#4a3fb8', L: '#2c2468', S: '#1c1648', D: '#120d30', A: '#b03a80', V: '#3a2f8a', O: '#ff9ad0', Y: '#ffe7a3'};
        const hull = once(() => paint(84, 96, (x, y, px, py) => {
            const cx = floor(px / 6), cy = floor(py / 6), key = at(cx, cy); if (key === '.') return null;
            const u = px % 6, v = py % 6, edge = (u === 0 && at(cx - 1, cy) === '.') || (u === 5 && at(cx + 1, cy) === '.') || (v === 0 && at(cx, cy - 1) === '.') || (v === 5 && at(cx, cy + 1) === '.');
            return edge ? '#c4ccff' : (u === 0 && at(cx - 1, cy) !== key) || (v === 0 && at(cx, cy - 1) !== key) ? '#4a3fb8' : FILL[key];
        }));
        const next = (() => { let a = 7; return () => (a = a * 16807 % 2147483647) / 2147483647; })(), STARS = [];
        while (STARS.length < 34) { const px = floor(next() * 84), py = floor(next() * 96); if ('LSD'.includes(at(floor(px / 6), floor(py / 6)))) STARS.push({x: px - 42, y: py - 48, p: next()}); }
        const BIG = {size: 2}, BOLT = {accel: 60};
        const volley = {id: 'volley', tell: 0.6, length: 4, rest: 0.7, step(t, dt, api) {
            /* Your own shots, coming the other way. */
            if (api.every(t, dt, 0.2)) { api.shoot(-7, 46, DOWN, 90, BOLT); api.shoot(7, 46, DOWN, 90, BOLT); if (api.level > 0 && floor(t / 0.2) % 3 === 0) { api.shoot(-34, 0, DOWN + 0.12, 70); api.shoot(34, 0, DOWN - 0.12, 70); } }
        }};
        const spread = {id: 'spread', tell: 0.7, length: 3.6, rest: 0.8, step(t, dt, api) {
            if (api.every(t, dt, 0.9 - api.level * 0.07)) { const o = (floor(t / 0.9 + 0.5) & 1) * 0.13; const n = 3 + (api.level > 1 ? 1 : 0); for (let i = -n; i <= n; i++) api.shoot(0, 40, DOWN + i * 0.26 + o, 72); const at = api.aim(0, 40); if (abs(at - DOWN) > n * 0.26 + 0.15) api.shoot(0, 40, at, 72); /* beside it is not behind it */ }
        }};
        const memory = {id: 'memory', tell: 0.7, length: 4, rest: 0.9, step(t, dt, api) {
            /* It shoots where you were. */
            if (api.every(t, dt, 0.38 - api.level * 0.05)) { api.shoot(-34, -6, api.aim(-34, -6), 74); api.shoot(34, -6, api.aim(34, -6), 74); }
        }};
        const halo = {id: 'halo', tell: 0.8, length: 4, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 1.3 - api.level * 0.1)) { const n = 11 + api.level * 3, o = api.random(); for (let i = 0; i < n; i++) api.shoot(0, 10, (i + o) / n * TAU, 58, i % 4 ? undefined : BIG); }
        }};
        const pass = {id: 'pass', tell: 0.8, length: 3.4, rest: 1, step(t, dt, api) { if (api.every(t, dt, 6)) api.beam(0, 22, 0.9, 2); if (t > 0.6 && api.every(t, dt, 0.55)) { api.shoot(-36, 6, DOWN + 0.05, 60); api.shoot(36, 6, DOWN - 0.05, 60); } }};
        const glass = {id: 'glass', x: 0, y: 14, w: 22, h: 30, weak: true};
        BOSSES.b7 = {
            id: 'b7', name: 'The Other Pilot', line: 'It has been practicing being you.', w: 86, h: 98, enter: 3.6,
            move(t, phase, out) { const k = phase > 1 ? 1.25 : 1; out.x = 90 + 40 * sin(t * 0.66 * k) * (0.7 + 0.3 * sin(t * 0.31)); out.y = 66 + 4 * sin(t * 1.1); },
            phases: [
                {hp: 38, parts: [glass, {id: 'left', x: -30, y: -20, w: 24, h: 36, hp: 16}, {id: 'right', x: 30, y: -20, w: 24, h: 36, hp: 16}], attacks: [volley, spread]},
                {hp: 40, parts: [glass, {id: 'keel', x: 0, y: -30, w: 40, h: 20}], attacks: [memory, volley, halo]},
                {hp: 42, parts: [glass], attacks: [pass, spread, memory, halo]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying, phase} = boss, art = hull();
                if (phase > 1 && !dying && !calm) { waver(ctx, art, x + sin(t * 1.3) * 16, y - 5, 0, t, 0.65); waver(ctx, art, x - sin(t * 1.3) * 16, y - 5, 0, t, 0.65); }
                if (dying > 0) waver(ctx, art, x, y, 0, t, dying * 1.3); else if (boss.entering > 0.02) waver(ctx, art, x, y, boss.entering * 5, t, boss.entering * 0.9); else put(ctx, art, x, y);
                for (let k = 0; k < STARS.length; k++) {
                    const s = STARS[k], out = dying * dying * 3; if (boss.entering > s.p) continue;
                    if (!dying && (s.x < -16 && !alive(boss, 'left') || s.x > 16 && !alive(boss, 'right')) && phase === 0 && (k & 1)) continue;
                    ctx.fillStyle = ink((s.p + (calm ? 0 : t * 0.3)) % 1 > 0.6 ? WHITE : '#8f86ff'); const big = dying > 0.2 && k % 3 === 0 ? 2 : 1; ctx.fillRect(round(x + s.x * (1 + out)), round(y + s.y * (1 + out)), big, big);
                }
                if (phase === 0 && !dying) for (let s = -1; s <= 1; s += 2) if (!alive(boss, s < 0 ? 'left' : 'right')) { ctx.fillStyle = DARK; for (let k = 0; k < 9; k++) ctx.fillRect(round(x + s * (26 + (k * 5) % 12)), round(y - 34 + k * 4), 7, 3); }
                /* The engines, pointing up. */
                if (!dying) for (let s = -1; s <= 1; s += 2) { const f = calm ? 8 : 7 + (floor(t * 12) & 1) * 4; ctx.fillStyle = ink('#ff9ad0'); ctx.fillRect(round(x) + (s < 0 ? -6 : 1), round(y - 48 - f), 5, f); ctx.fillStyle = WHITE; ctx.fillRect(round(x) + (s < 0 ? -5 : 2), round(y - 48 - f / 2), 3, floor(f / 2)); }
                if (dying > 0.5) return;
                eye(ctx, x, y + 14, 9, 14, boss.entering > 0.3 ? 0 : (t * 0.23) % 1 > 0.97 ? 0 : dying ? 0.5 - dying : telling(boss) ? 1 : 0.7, clamp(((boss.ship || 90) - x) / 40, -1, 1), 0.5, boss.hurt > 0.4 ? '#ffd0ea' : '#eef0ff', '#5ff2ff', '#0a0618', '#4a3fb8');
                if (telling(boss)) gather(ctx, x, y + 46, boss.attack.p, t, '#5ff2ff');
            }
        };
    }

    /* ---------- 8. The Backdrop: it was behind every sky ---------- */
    {
        own('final');
        const LOOKS = [['#eafff8', '#8ff5ea', '#2fa8c8', '#1c4a9a'], ['#fff3c4', '#ffb63d', '#e85e5a', '#8a1a58'], ['#fff7e2', '#ff9a6a', '#7a6ae8', '#3a2a90'], ['#f4ffd0', '#c8ff6b', '#ff7fd1', '#8a1f7a']];
        const iris = once(() => LOOKS.map((list, n) => paint(92, 92, (x, y) => {
            const r = hypot(x, y); if (r > 45 || r < 15) return null; const a = Math.atan2(y, x) / TAU + 1, fibre = 0.5 + 0.5 * sin(a * TAU * (24 + n * 4) + 3 * sin(r * 0.25 + n)), ring = 0.5 + 0.5 * sin(r * 0.6 - n + 2 * sin(a * TAU * 3));
            if (r > 42.5) return list[3]; if (r < 17) return list[0];
            return tone(list, 0.12 + (r - 15) / 40 + fibre * 0.35 - ring * 0.22, x + 90, y + 90);
        }, '#0a0618')));
        const lamp = once(() => paint(26, 34, (x, y) => { const d = Math.sqrt(abs(x) / 13) + Math.sqrt(abs(y) / 17); return d > 1.02 ? null : d < 0.62 ? WHITE : d < 0.84 ? '#ffe7a3' : '#b48cff'; }));
        const COLOURS = LOOKS.map(l => l[1]), BIG = {size: 2}, HOT = {hue: 1}, COLD = {hue: 0}, SWAY = {wobble: 1.4}, CURL = {turn: 0.22}, CURL2 = {turn: -0.22};
        const lash = {id: 'lash', tell: 0.8, length: 4, rest: 0.8, step(t, dt, api) {
            /* Each lash falls in turn, from the edge to the middle and out again. */
            if (api.every(t, dt, 0.16 - api.level * 0.015)) { const a = 1.25 * sin(t * 1.55); api.shoot(sin(a) * 40, 24, DOWN - a * 0.72, 66); if (api.level > 0 && floor(t / 0.14) % 2) api.shoot(-sin(a) * 40, 24, DOWN + a * 0.72, 54); }
        }};
        const blink = {id: 'blink', tell: 0.9, length: 4.2, rest: 0.9, step(t, dt, api) {
            if (!api.every(t, dt, 1.2 - api.level * 0.06)) return; const n = 8 + api.level * 2, gap = floor(api.random() * 7) - 3; for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 10, DOWN + i * 1.35 / n, 58);
        }};
        /* It remembers the way you came. Six short echoes, one from each world. */
        const pool = {id: 'pool', tell: 0.6, length: 2.4, rest: 0.3, step(t, dt, api) { if (api.every(t, dt, 1.1)) { const gap = floor(api.random() * 5) - 2; for (let i = -6; i <= 6; i++) if (abs(i - gap) > 1) api.shoot(0, 20, DOWN + i * 0.2, 58, COLD); } }};
        const pierside = {id: 'pierside', tell: 0.6, length: 2.6, rest: 0.3, step(t, dt, api) { if (api.every(t, dt, 0.652)) { const k = floor(t / 0.652 + 0.5) & 1; for (let i = -3; i <= 3; i++) if ((i & 1) === k) api.shoot(i * 14, 24, DOWN + i * 0.13, 64, BIG); } }};
        const margin = {id: 'margin', tell: 0.6, length: 2.6, rest: 0.3, step(t, dt, api) { if (api.every(t, dt, 0.95)) { const row = floor(t / 0.95 + 0.5), gap = (row * 3) % 5 - 2; for (let i = -5; i <= 5; i++) if (abs(i - gap) > 1) api.shoot(i * 9, 24, DOWN + i * 0.075, 60, row & 1 ? HOT : COLD); } }};
        const regard = {id: 'regard', tell: 0.6, length: 2.6, rest: 0.3, step(t, dt, api) { if (api.every(t, dt, 0.21)) { const a = api.aim(0, 6), w = 0.32 - t * 0.03; api.shoot(0, 6, a - w, 80, CURL); api.shoot(0, 6, a + w, 80, CURL2); } }};
        const steps = {id: 'steps', tell: 0.6, length: 2.6, rest: 0.3, step(t, dt, api) { if (api.every(t, dt, 0.15)) { const k = floor(t / 0.15) % 14; if (k % 7 !== 2 && k % 7 !== 3) api.shoot((k - 6.5) * 13, 26, DOWN, 64); } }};
        const verse = {id: 'verse', tell: 0.6, length: 2.6, rest: 0.6, step(t, dt, api) { if (api.every(t, dt, 0.4)) { const k = floor(t / 0.4 + 0.5) % 5 - 2; for (let i = -1; i <= 1; i++) api.shoot(k * 20, 18, DOWN - k * 0.12 + i * 0.36, 62); } }};
        const stare = {id: 'stare', tell: 0.8, length: 4.4, rest: 1, step(t, dt, api) {
            if (api.every(t, dt, 7)) { api.beam(-26, 12, 1, 1); api.beam(26, 12, 1, 1); } if (api.every(t, dt, 7, 2.3)) { api.beam(-62, 14, 1, 0.9); api.beam(0, 14, 1, 0.9); api.beam(62, 14, 1, 0.9); }
            if (api.every(t, dt, 1.1)) api.shoot(0, 10, api.aim(0, 10), 58, BIG);
        }};
        const tears = {id: 'tears', tell: 0.7, length: 4, rest: 0.8, step(t, dt, api) { if (api.every(t, dt, 0.22 - api.level * 0.025)) { const k = floor(t / 0.2) * 4 % 9 - 4; api.shoot(k * 14, 26, DOWN + k * 0.05, 54, SWAY); } }};
        const everything = {id: 'everything', tell: 0.9, length: 6, rest: 1.1, step(t, dt, api) {
            /* Two slow spirals that never quite close. */
            if (api.every(t, dt, 0.2 - api.level * 0.02)) { api.shoot(0, 0, t * 1.3, 52, COLD); api.shoot(0, 0, PI - t * 1.3, 52, HOT); } if (api.every(t, dt, 1.5)) api.shoot(0, 10, api.aim(0, 10), 62, BIG);
        }};
        const pupil = {id: 'pupil', x: 0, y: 0, w: 38, h: 38, weak: true, open: (t, a) => a.id !== 'blink' || a.state !== 'tell'};
        BOSSES.final = {
            id: 'final', name: 'The Backdrop', line: 'You have been flying in front of it this whole time.', w: 130, h: 90, enter: 5, pageMoment: {phase: 3, seconds: 6},
            move(t, phase, out) { out.x = 90 + (phase === 2 ? 16 : phase === 3 ? 10 : 6) * sin(t * 0.4); out.y = 90 + 3 * sin(t * 0.6); },
            phases: [
                {hp: 56, parts: [pupil, {id: 'left', x: -54, y: 0, w: 18, h: 26, hp: 16}, {id: 'right', x: 54, y: 0, w: 18, h: 26, hp: 16}], attacks: [lash, blink]},
                {hp: 64, parts: [pupil], attacks: [pool, pierside, margin, regard, steps, verse]},
                {hp: 64, parts: [pupil], attacks: [stare, tears, blink]},
                {hp: 70, parts: [pupil], attacks: [everything, lash, stare, tears]}
            ],
            draw(ctx, boss, t, calm) {
                const {phase, dying, attack} = boss, come = boss.entering > 0;
                /* It does not arrive. It opens, in the place where it has always been. */
                const x = come ? 90 : round(boss.x), y = come ? 90 : round(boss.y);
                const shut = attack.id === 'blink' && attack.state === 'tell' ? 1 - abs(attack.p * 2 - 1) : 0; // it only shuts to attack: an idle blink on top of a phase change flashes
                const wide = dying > 0 ? 1 - smooth(dying * 1.15) : boss.entering > 0 ? smooth(1 - boss.entering * 1.15) : 1 - shut, high = 50 * wide;
                const echo = phase === 1 && attack.id ? ECHO(attack.id) : phase, art = iris()[echo & 3], aim = clamp(((boss.ship || 90) - x) / 90, -1, 1) * 5, ix = x + round(aim), iy = y + 2;
                /* The iris, only where the lids leave it bare. */
                const top = max(0, round(47 - high)), tall = min(94 - top, round(high * 2)); if (tall > 1) ctx.drawImage(art, 0, top, 94, tall, ix - 47, iy - 47 + top, 94, tall);
                const r = 15 + (calm ? 0 : sin(t * 1.4)) - (telling(boss) ? attack.p * 4 : 0);
                for (let j = -17; j <= 17; j++) { const half = round(Math.sqrt(max(0, r * r - j * j))); if (!half || abs(j) > high) continue; ctx.fillStyle = ink(boss.hurt > 0.4 ? '#3a1a5a' : '#05030e'); ctx.fillRect(ix - half, iy + j, half * 2, 1); }
                if (high > 14) {
                    /* What it sees: a small page with a few cards on it, and in its last minutes only you. */
                    ctx.fillStyle = ink(COLOURS[echo & 3]);
                    if (phase < 2) { ctx.fillRect(ix - 6, iy - 8, 12, 2); ctx.fillRect(ix - 6, iy - 4, 5, 4); ctx.fillRect(ix + 1, iy - 4, 5, 4); ctx.fillRect(ix - 6, iy + 2, 12, 3); }
                    else { ctx.fillStyle = WHITE; ctx.fillRect(ix - 1, iy - 5, 2, 4); ctx.fillRect(ix - 2, iy - 1, 4, 3); ctx.fillRect(ix - 4, iy + 2, 8, 2); }
                    /* The two stars. */
                    const s = calm ? 2 : 2 + (sin(t * 2) > 0.6 ? 1 : 0); ctx.fillStyle = WHITE;
                    for (let k = -1; k <= 1; k += 2) { const sx = ix + k * 24, sy = iy - 18; if (abs(sy - iy) > high) continue; ctx.fillRect(sx - 1, sy - s - 1, 2, s * 2 + 2); ctx.fillRect(sx - s - 1, sy - 1, s * 2 + 2, 2); }
                }
                /* Lids and lashes, column by column. */
                for (let i = -45; i <= 45; i++) {
                    const u = i / 45, lid = (1 - u * u) * high, cx = x + i * 2; if (cx < -2 || cx > 180) continue;
                    ctx.fillStyle = DARK; ctx.fillRect(cx, round(iy - lid) - 3, 2, 6); ctx.fillRect(cx, round(iy + lid) - 2, 2, 5);
                    ctx.fillStyle = ink(i & 3 ? '#c4ccff' : WHITE); ctx.fillRect(cx, round(iy - lid) - 1, 2, 2); ctx.fillStyle = ink('#8f86ff'); ctx.fillRect(cx, round(iy + lid), 2, 1);
                    if (i % 9 === 0 && abs(i) < 42) { const glow = telling(boss) && attack.id === 'lash' && abs(abs(u) - attack.p) < 0.25; for (let k = 0; k < 5; k++) { ctx.fillStyle = DARK; ctx.fillRect(cx + round(u * k * 5) - 1, round(iy - lid) - 6 - k * 3, 4, 4); ctx.fillStyle = ink(glow ? WARN : k < 3 ? '#c4ccff' : '#8f86ff'); ctx.fillRect(cx + round(u * k * 5), round(iy - lid) - 5 - k * 3, 2, 3); } }
                }
                for (let s = -1; s <= 1; s += 2) if (alive(boss, s < 0 ? 'left' : 'right') && !dying && wide > 0.6) { const px = x + s * 54, k = calm ? 0 : round(2 * sin(t * 2 + s)); put(ctx, lamp(), px, y + 1 + k); }
                if (telling(boss) && attack.id !== 'blink') gather(ctx, ix, iy + 24, attack.p, t, COLOURS[echo & 3], 26);
            }
        };
        const ORDER = ['pool', 'pierside', 'margin', 'regard', 'steps', 'verse'], ECHO = id => max(0, ORDER.indexOf(id));
    }

    Object.assign(BOSSES, after.bosses({paint, once, put, waver, eye, gather, strand, tone, clamp, smooth, telling, alive, part, own, ink, DARK, WHITE, WARN}), {last: last.boss()});
    /* Whoever has a second set in shooter-second.js draws in it while it is worn. */
    const both = defs => { for (const def of Object.values(defs)) if (SECOND[def.id] && def.draw) { const plain = def.draw; def.draw = (ctx, boss, t, calm) => { dress = worn ? SECOND[def.id] : null; plain(ctx, boss, t, calm); dress = null; }; } return defs; };
    both(BOSSES);
    owner = '';
    /* Those behind the glass come later (shooter-packs.js): until then there is only the name, for the map. */
    const BEHIND = Object.fromEntries(Object.entries(x2.BOSSES).map(([id, name]) => [id, {id, name}]));
    const join = pack => Object.assign(BEHIND, both(pack.bosses({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, own, ink, worn: () => worn, DARK, WHITE, WARN}))); if (behind) join(behind);
    return {BOSSES, BEHIND, join, ready, wear(on) { worn = on; last.wear(on); }, prepare(makeCanvas) { newCanvas = makeCanvas; }};
});

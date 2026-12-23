/*
 * The eight bosses of the homepage shooter: how they move, what they throw and how they look.
 * Moves and attacks depend only on time, the difficulty and the engine's seeded chance, so a fight can be replayed exactly.
 * Each one is painted pixel by pixel on a small canvas the first time it is drawn; after that a frame only puts pieces together.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBosses = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor, round, hypot, max, min, PI} = Math;
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v;
    const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
    const DARK = '#0a0618', WHITE = '#ffffff', WARN = '#ffe066';

    /* ---------- Painting, done once ---------- */
    let newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    /* A colour from a list, light to dark; v 0 is the first. Neighbours are mixed with a dot pattern. */
    const tone = (list, v, x, y) => list[clamp(floor(clamp(v) * (list.length - 1) + (BAYER[(y & 3) << 2 | x & 3] + 0.5) / 16), 0, list.length - 1)];
    /* fn(x, y) gives a colour or nothing; x and y count from the middle. A dark line is added all round. */
    function paint(w, h, fn, line = DARK) {
        const canvas = newCanvas(w + 2, h + 2), ctx = canvas.getContext('2d'), image = ctx.createImageData(w + 2, h + 2), data = image.data, full = new Uint8Array((w + 2) * (h + 2));
        const set = (i, c) => { const [r, g, b] = rgb(c); data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = b; data[i * 4 + 3] = 255; };
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x - w / 2 + 0.5, y - h / 2 + 0.5, x, y); if (c) { const i = (y + 1) * (w + 2) + x + 1; full[i] = 1; set(i, c); } }
        if (line) for (let i = 0; i < full.length; i++) if (!full[i] && (full[i - 1] || full[i + 1] || full[i - w - 2] || full[i + w + 2])) set(i, line);
        ctx.putImageData(image, 0, 0);
        return canvas;
    }
    /* Art is made on first use and kept. */
    const once = make => { let art = null; return () => art || (art = make()); };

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
        x = round(x); y = round(y);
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
        ctx.fillStyle = colour;
        for (let k = 0; k < length; k += step) ctx.fillRect(round(x + sin(k * 0.11 - t * 3 + shift) * swing * k / length), round(y + k), size, step);
    }
    const part = (boss, id) => { for (let i = 0; i < boss.parts.length; i++) if (boss.parts[i].id === id) return boss.parts[i]; return null; };
    const alive = (boss, id) => { const p = part(boss, id); return !!p && p.alive; };
    const open = (boss, id) => { const p = part(boss, id); return !!p && p.alive && p.open; };
    const telling = boss => boss.attack.state === 'tell' && boss.dying <= 0;

    const BOSSES = {};

    /* ---------- 1. Mother Tide: a full moon that swims like a jellyfish ---------- */
    {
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
            const n = 6 + api.level, gap = floor(api.random() * 5) - 2;
            for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 16, DOWN + i * 1.25 / n, 56);
        }};
        const drip = {id: 'drip', tell: 0.7, length: 3, rest: 0.8, step(t, dt, api) {
            /* The arms let go of one drop at a time, never two neighbours in a row. */
            if (api.every(t, dt, 0.24 - api.level * 0.025)) { const k = floor(t / (0.24 - api.level * 0.025) + 0.5) * 4 % 9; api.shoot(-32 + k * 8, 24, DOWN, 46, FALL); }
        }};
        const swell = {id: 'swell', tell: 0.8, length: 3.6, rest: 0.9, step(t, dt, api) {
            if (api.every(t, dt, 0.2)) { const a = 0.95 * sin(t * 1.7); api.shoot(-30, 14, DOWN + a - 0.15, 66, SWAY); api.shoot(30, 14, DOWN + a + 0.15, 66, SWAY); }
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
                {hp: 62, parts: [eyePart, {id: 'left', x: -42, y: 2, w: 16, h: 16, hp: 10}, {id: 'right', x: 42, y: 2, w: 16, h: 16, hp: 10}, dome], attacks: [rings, drip]},
                {hp: 74, parts: [eyePart, dome], attacks: [swell, moonshine, rings, drip]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying} = boss, night = boss.phase > 0, pump = calm ? 0 : sin(t * 2.6), arms = night ? NIGHT : CREAM;
                for (let i = -4; i <= 4; i++) {
                    const long = (30 + (i & 1) * 8 - abs(i) * 2 + pump * 2) * (1 - dying * 0.6), hot = telling(boss) && boss.attack.id !== 'moonshine' ? boss.attack.p : 0;
                    strand(ctx, x + i * 7 - 2, y + 18, long, 3, 4 + dying * 10, calm ? 1 : t, i * 0.8, 4, DARK); strand(ctx, x + i * 7 - 1, y + 17, long, 3, 4 + dying * 10, calm ? 1 : t, i * 0.8, 2, hot > 0.5 ? WARN : arms[i & 1 ? 2 : 3]);
                }
                for (let s = -1; s <= 1; s += 2) {
                    const id = s < 0 ? 'left' : 'right';
                    if (!alive(boss, id) || dying) continue;
                    ctx.fillStyle = arms[3]; for (let k = 0; k < 4; k++) ctx.fillRect(round(x + s * (31 + k * 2)), round(y + 6 + sin(k + t * 2) * 2), 2, 2);
                    put(ctx, night ? shadow() : moonlet(), x + s * 42, y + 2 + (calm ? 0 : sin(t * 2 + s) * 1.5));
                }
                const art = night ? dark() : full();
                if (dying > 0) waver(ctx, art, x, y, dying * 16, t, dying);
                else if (boss.entering > 0.02 && !calm) waver(ctx, art, x, y, boss.entering * 9, t);
                else put(ctx, art, x, y + pump * 0.8);
                if (dying > 0.6) return;
                const look = clamp((90 - x) / 40, -1, 1), wide = dying > 0 ? 0.5 - dying : boss.entering > 0 ? 1 - boss.entering * 1.3 : telling(boss) ? 1 : 0.72 + 0.1 * pump;
                eye(ctx, x, y + 2 + pump * 0.8, 16, 10, (t * 0.21) % 1 > 0.97 ? 0 : wide, look * 0.6, 0.7, boss.hurt > 0.4 ? '#ffb0c8' : '#fffdf2', night ? '#ff8fb8' : '#2f7fc4', '#1a0f3a', night ? '#5a429c' : '#e58296');
                if (telling(boss)) gather(ctx, x, y + (boss.attack.id === 'drip' ? 26 : 14), boss.attack.p, t, night ? '#ff9fd0' : '#8ff5ea');
            }
        };
    }

    return {BOSSES, prepare(makeCanvas) { newCanvas = makeCanvas; }};
});

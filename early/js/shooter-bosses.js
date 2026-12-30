/*
 * The first eight bosses of the homepage shooter: how they move, what they throw and how they look.
 * The painted ones are drawn in shooter-boss-looks.js and shooter-boss-looks-2.js.
 * The ones after the end are in shooter-dream-bosses.js and shooter-deep-bosses.js, the last one of the last world is shooter-static.js, and what is behind the glass in shooter-last.js.
 * Moves and attacks depend only on time, the difficulty and the engine's seeded chance, so a fight can be replayed exactly.
 * Each one is painted pixel by pixel on a small canvas the first time it is drawn; after that a frame only puts pieces together.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-dream-bosses.js'), require('./shooter-last.js'), require('./shooter-deep-bosses.js'), require('./shooter-boss-attacks.js'), [require('./shooter-k1-stages.js'), require('./shooter-k2-stages.js'), require('./shooter-k4-stages.js'), require('./shooter-k5-stages.js')], [require('./shooter-w1-long.js'), require('./shooter-w4-long.js'), require('./shooter-w7-long.js'), require('./shooter-late-a.js'), require('./shooter-late-b.js'), require('./shooter-late-c.js'), require('./shooter-late-d.js'), require('./shooter-k1-bosses.js'), require('./shooter-k2-bosses.js'), require('./shooter-k4-bosses.js'), require('./shooter-k5-bosses.js'), require('./shooter-static-look.js')], require('./shooter-k3.js'), require('./shooter-boss-length.js'), require('./shooter-x2.js'), require('./shooter-second.js'), require('./shooter-second-more.js'), require('./shooter-x2-bosses.js'), require('./shooter-boss-looks.js'), require('./shooter-mini-looks.js'), require('./shooter-main-looks.js')); else root.ShooterBosses = make(root.ShooterDreamBosses, root.ShooterLast, root.ShooterDeepBosses, root.ShooterBossAttacks, [root.ShooterK1Stages, root.ShooterK2Stages, root.ShooterK4Stages, root.ShooterK5Stages], [root.ShooterW1Long, root.ShooterW4Long, root.ShooterW7Long, root.ShooterLateA, root.ShooterLateB, root.ShooterLateC, root.ShooterLateD, root.ShooterStaticLook], root.ShooterK3, root.ShooterBossLength, root.ShooterX2, root.ShooterSecond, root.ShooterSecondMore, null, root.ShooterBossLooks, root.ShooterMiniLooks, root.ShooterMainLooks);
})(typeof self !== 'undefined' ? self : this, function (after, last, deep, more, cards, packs, k3, length, x2, SECOND, LATER, behind, looks, minis, mains) {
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
    /* A figure is made of shapes, so it can be painted as fine as one likes: for a boss that comes nearer than its own size, or turns (shooter-mode7.js).
       RES pixels stand where one stood, RES being odd: then the middle one is the very pixel of the plain picture. The work is done in slices: when the time is up it stops (PAUSE) and goes on there the next time. */
    let RES = 1, until = 0, job = null; const EDGE = 3, PAUSE = {}, clock = typeof performance === 'object' ? performance : Date;
    let left = null; // the loop that was interrupted: it goes on without everything round it being set up again
    const run = l => { const {w, count, each} = l; while (w.i < count) { each(w.data, w.i++); if (!(w.i & 31) && clock.now() > until) return false; } return true; };
    function steady(count, begin, each) { const w = job.list[job.n++] ||= {i: 0, data: begin()}, l = {w, count, each, res: RES, dress}; if (w.i < count && !run(l)) { left = l; throw PAUSE; } return w.data; }
    /* What does() gives, or null: there is more to do. */
    function fine(res, ms, does) {
        RES = res; until = clock.now() + ms;
        try { if (left) { const l = left; RES = l.res; dress = l.dress; if (!run(l)) return null; left = null; RES = res; dress = null; } return does(); } catch (e) { if (e !== PAUSE) throw e; return null; } finally { RES = 1; dress = null; job = null; }
    }
    const snap = v => round(v * RES) / RES, dot = v => RES * (floor(v * RES) - (RES - 1) / 2) & 3; // to the grid it is painted on; where in the pattern of dots
    const SEAM = 0.3, tone = (list, v, x, y) => RES > 1 ? tone1(list, v, dot(x), dot(y)) : tone1(list, v, x, y), tone1 = (list, v, x, y) => list[clamp(floor(clamp(v) * (list.length - 1) + 0.5 + ((BAYER[(y & 3) << 2 | x & 3] + 0.5) / 16 - 0.5) * SEAM), 0, list.length - 1)];
    /* [color, another, how much of the other] */
    const mixed = ([a, b, k]) => { const to = rgb(ink(b)); return rgb(ink(a)).map((n, i) => round(n + (to[i] - n) * k)); };
    /* fn(x, y) gives a colour or nothing; x and y count from the middle. A dark line is added all round. */
    function paint(w, h, fn, line = DARK) {
        if (RES > 1) return paintFine(w, h, fn, line);
        const canvas = newCanvas(w + 2, h + 2), ctx = canvas.getContext('2d'), image = ctx.createImageData(w + 2, h + 2), data = image.data, full = new Uint8Array((w + 2) * (h + 2));
        const set = (i, c) => { const [r, g, b] = typeof c === 'string' ? rgb(ink(c)) : mixed(c); data[i * 4] = r; data[i * 4 + 1] = g; data[i * 4 + 2] = b; data[i * 4 + 3] = 255; };
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x - w / 2 + 0.5, y - h / 2 + 0.5, x, y); if (c) { const i = (y + 1) * (w + 2) + x + 1; full[i] = 1; set(i, c); } }
        if (line) for (let i = 0; i < full.length; i++) if (!full[i] && (full[i - 1] || full[i + 1] || full[i - w - 2] || full[i + w + 2])) set(i, line);
        ctx.putImageData(image, 0, 0);
        return canvas;
    }
    const words = new Map(), number = c => { if (typeof c !== 'string') { const [r, g, b] = mixed(c); return (0xff000000 | b << 16 | g << 8 | r) >>> 0; } c = ink(c); let n = words.get(c); if (n === undefined) { const [r, g, b] = rgb(c); words.set(c, n = (0xff000000 | b << 16 | g << 8 | r) >>> 0); } return n; };
    function paintFine(w, h, fn, line) {
        const S = RES, W = w * S, wide = (w + 2) * S, high = (h + 2) * S, far = EDGE * wide, dark = line ? number(line) : 0;
        const px = steady(W * h * S, () => new Uint32Array(wide * high), (to, n) => { const X = n % W, Y = floor(n / W), c = fn((X + 0.5) / S - w / 2, (Y + 0.5) / S - h / 2, floor(X / S), floor(Y / S)); if (c) to[(Y + S) * wide + X + S] = number(c); });
        const all = steady(1, () => ({}), o => { const image = new Uint32Array(px); if (line) for (let i = 0; i < px.length; i++) if (!px[i]) { const x = i % wide; if (x >= EDGE && px[i - EDGE] || x < wide - EDGE && px[i + EDGE] || px[i - far] || px[i + far]) image[i] = dark; }
            o.canvas = newCanvas(wide, high); o.canvas.res = S; const ctx = o.canvas.getContext('2d'), to = ctx.createImageData(wide, high); new Uint32Array(to.data.buffer).set(image); ctx.putImageData(to, 0, 0); });
        return all.canvas;
    }
    /* Art is made on first use and kept, once for each set of colors. own says whose the next pieces are; ready makes one more of them ahead of the fight. */
    const PIECES = {}, own = id => { owner = id; PIECES[id] = []; };
    const once = make => { const whose = owner, art = [null, null], begun = [], get = () => { const n = (dress ? 1 : 0) + (RES > 1 ? RES * 2 : 0); if (!art[n]) { const now = owner, before = job; owner = whose; if (RES > 1) { job = begun[n] ||= {list: [], n: 0}; job.n = 0; } try { art[n] = make(); begun[n] = null; } finally { owner = now; job = before; } } return art[n]; }; PIECES[owner]?.push({get, made: () => !!art[dress ? 1 : 0]}); return get; };
    const dressed = (id, does) => { const was = dress; dress = worn && SECOND[id] || null; try { return does(); } finally { dress = was; } };
    const ready = id => dressed(id, () => { const next = PIECES[id]?.find(p => !p.made()); if (next) next.get(); return !next; });

    /* A limb: points [x, y, half its width] joined to one body. Says for a pixel how far along (0..1), how far across (-1..1)
       and which way the surface faces there; nothing outside. */
    function limb(points) {
        const n = points.length - 1;
        return (x, y) => {
            let best = null, near = 1;
            for (let i = 0; i < n; i++) {
                const [ax, ay, ar] = points[i], [bx, by, br] = points[i + 1], dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), r = ar + (br - ar) * k, ex = x - ax - dx * k, ey = y - ay - dy * k, d = hypot(ex, ey) / r;
                if (d < near) { near = d; best = {u: (i + k) / n, v: dx * ey > dy * ex ? d : -d, nx: ex / r, ny: ey / r, r}; }
            }
            return best;
        };
    }
    /* Uneven spots, the same every time: 0..1, in lumps of about s pixels. */
    const speck = (x, y) => { const h = Math.imul(x * 374761393 + y * 668265263 | 0, 1274126177); return ((h ^ h >>> 15) >>> 0) % 1024 / 1024; };
    const lump = (x, y, s) => { x = x / s + 50; y = y / s + 50; const i = floor(x), j = floor(y), a = smooth(x - i), b = smooth(y - j); return (speck(i, j) * (1 - a) + speck(i + 1, j) * a) * (1 - b) + (speck(i, j + 1) * (1 - a) + speck(i + 1, j + 1) * a) * b; };

    /* ---------- Putting pieces together, every frame ---------- */
    const put = (ctx, art, x, y) => { const k = art.res || 1; ctx.drawImage(art, round(x - art.width / k / 2), round(y - art.height / k / 2)); };
    /* The same, with every second row pushed sideways: things that arrive through water or lose their hold. */
    function waver(ctx, art, x, y, amount, t, thin = 0) {
        const k = art.res || 1, w = art.width / k, h = art.height / k, x0 = round(x - w / 2), y0 = round(y - h / 2);
        for (let r = 0; r < h; r += 2) {
            if (thin > 0 && (r * 7 + (r >> 2) * 5) % 31 < thin * 31) continue;
            ctx.drawImage(art, 0, r, w, 2, round(x0 + sin(r * 0.21 + t * 5) * amount), y0 + r, w, 2);
        }
    }
    /* An eye. open 0..1; lx, ly say where it looks, each -1..1. */
    function eye(ctx, x, y, rx, ry, open, lx, ly, white, iris, pupil, lid) {
        x = round(x); y = round(y); white = ink(white); iris = ink(iris); pupil = ink(pupil); lid = ink(lid);
        const high = ry * clamp(open), ir = min(rx, ry) * 0.72, pr = ir * 0.48, ix = lx * (rx - ir) * 0.8, iy = ly * ry * 0.3;
        for (let j = Math.ceil(-ry); j <= ry; j++) {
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

    /* ---------- Bodies that swell, squash, lean and come nearer while they attack ----------
       sways[attack](o, a, boss, ship): what it does during that attack: o.wide, o.tall (1: as it is drawn), o.spin (radians, about hub), o.lift (pixels down).
       It is part of the rules: its hit places, where its shots start and where it aims from go with it, so that all of that is where it is seen.
       shooter-mode7.js draws it that way. In attacks that are not listed, and for whoever asks for a calm picture, it keeps its shape. */
    const REST = {wide: 1, tall: 1, spin: 0, lift: 0, turn: 0}, aim = {...REST, step: 0}, toward = (v, to, most, dt) => v + max(-most * dt, min(most * dt, (to - v) * min(1, dt * 10)));
    function sway(api, out, dt) {
        const {boss} = api, {def, attack: a} = boss, o = boss.pose ||= {...REST, step: 0, on: false, was: '', left: 0, whirl: 0}, own = def.sways[a.id], [hx, hy] = def.hub;
        if (boss.entering > 0) { Object.assign(o, REST); o.step = 0; o.on = false; o.was = ''; o.left = 0; o.whirl = 0; return; }
        // The renderer drops the pose immediately when motion is reduced. Match it before resolving hits.
        if (api.g.calm && (o.on || o.whirl || o.turn || o.lift || o.wide !== 1 || o.tall !== 1)) { Object.assign(o, REST); o.whirl = 0; }
        const free = !api.g.calm && boss.ease <= 0 && !(boss.dying > 0); if (free && a.state === 'tell' && o.was !== 'tell' && own) o.step++; o.was = a.state;
        Object.assign(aim, REST); aim.step = o.step; if (free && own && !(def.still && def.still(a))) own(aim, a, boss, api.ship);
        const pace = .34; // no faster: so it needs no dusk, and keeps its full colors while it fights
         o.wide = toward(o.wide, aim.wide, pace, dt); o.tall = toward(o.tall, aim.tall, pace, dt); o.spin = toward(o.spin, aim.spin, .32, dt); o.lift = toward(o.lift, aim.lift, 16, dt); out.y += o.lift;
        let there = 0; for (let i = 0; i < boss.parts.length; i++) if (boss.parts[i].alive) there++; if (def.whirls && free && there < o.left && !(def.still && def.still(a))) o.whirl = 1; o.left = there; // it has lost something: once round
        if (o.whirl > 0) o.whirl = max(0, o.whirl - dt / 1.2); const turn = o.spin + (o.whirl > 0 ? TAU * smooth(1 - o.whirl) : 0); o.turn = turn; o.on = abs(o.wide - 1) + abs(o.tall - 1) + abs(o.spin) + abs(o.lift) * .1 > .012 || o.whirl > 0;
        const c = cos(turn), s = sin(turn), C = abs(c), D = abs(s);
        for (const p of boss.parts) { const q = p.def, x = q.x - hx, y = q.y - hy; if (!o.on) { p.x = q.x; p.y = q.y; p.w = q.w; p.h = q.h; continue; } p.x = hx + (x * c - y * s) * o.wide; p.y = hy + (x * s + y * c) * o.tall; p.w = (q.w * C + q.h * D) * o.wide; p.h = (q.w * D + q.h * C) * o.tall; }
    }
    /* What an attack is given then: the same tools, but from where the body is. */
    const bodies = new WeakMap(), body = api => { let own = bodies.get(api); if (own) return own; const {boss} = api, at = [0, 0];
        const place = (x, y) => { const o = boss.pose, [hx, hy] = boss.def.hub; if (!o?.on) { at[0] = x; at[1] = y; return; } const c = cos(o.turn), s = sin(o.turn); x -= hx; y -= hy; at[0] = hx + (x * c - y * s) * o.wide; at[1] = hy + (x * s + y * c) * o.tall; };
        own = Object.create(api, {
            launch: {value(kind, x, y, angle, more) {
                if (boss.def.id !== 'b6') return api.launch(kind, x, y, angle, more);
                place(x, y);
                return api.launch(kind, at[0], at[1], angle, more);
            }},
            shoot: {value(x, y, a, v, more) { place(x, y); const b = api.shoot(at[0], at[1], a, v, more); if (b && boss.def.grows && boss.pose?.wide > 1.1) b.size = max(b.size, 2); return b; }}, // who is near throws larger shots
            aim: {value(x, y) { place(x, y); return api.aim(at[0], at[1]); }}, beam: {value(x, ...more) { place(x, 0); return api.beam(at[0], ...more); }}
        }); bodies.set(api, own); return own; };
    // Keep attacks themselves intact. The phase registry and sound cues share those definitions.
    const embody = def => {
        def.attackFrame = body;
        const before = def.steer;
        def.steer = (api, phase, out, dt) => {
            before?.(api, phase, out, dt);
            sway(api, out, dt);
            const {pose, s} = api.boss;
            if (def.id === 'b6' && s?.glint) {
                const note = s.glint, x = note.k * 25, y = 3 + abs(note.k) * 4;
                note.x = pose.on ? (x * cos(pose.turn) - y * sin(pose.turn)) * pose.wide : x;
                note.y = pose.on ? (x * sin(pose.turn) + y * cos(pose.turn)) * pose.tall : y;
            }
        };
    };

    /* ---------- 1. Mother Tide: a sea dragon with the edge of the sea over her tail; drawn in shooter-boss-looks.js ---------- */
    {
        own('b1');
        const BIG = {size: 2}, FALL = {accel: 28}, SWAY = {wobble: 1.1};
        const rings = {id: 'rings', tell: 0.8, length: 3.4, rest: 0.9, step(t, dt, api) {
            /* Rings on the water, each with a piece missing. */
            if (!api.every(t, dt, 1.35 - api.level * 0.08)) return;
            const n = 6 + api.level * 2, gap = floor(api.random() * 5) - 2;
            // Every ring has one that comes straight at the ship, so that waiting anywhere is no answer.
            const step = 1.25 / n, to = max(-1.2, min(1.2, api.aim(0, 16) - DOWN)), turn = to - round(to / step) * step;
            for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 16, DOWN + turn + i * step, 56);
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
        /* A giant out on the water: far off by the horizon, nearer with every attack, and then so near that she looks down on you. What she throws grows with her. */
        const STEPS = [.6, .78, .97, 1.2], comes = more => (o, a, boss, ship) => { const k = STEPS[(o.step + 3) % 4]; o.wide = o.tall = k; o.lift = (1 - k) * 30; o.spin = .06 * sin(boss.t * .8); more?.(o, a, boss, ship); };
        const SEA_SWAYS = {
            rings: comes((o, a) => { if (a.state === 'fire') { const u = a.t / 1.3 % 1, k = 1 + .06 * sin(u * TAU); o.wide *= k; o.tall *= 2 - k; } }),
            drip: comes(), swell: comes((o, a) => { if (a.state === 'fire') o.spin = .2 * sin(a.t * 1.5); }), // she lies over as her two streams do
            moonshine: o => { const k = STEPS[(o.step + 3) % 4]; o.wide = o.tall = k; o.lift = (1 - k) * 30; } // her light stands still, and so does she
        };
        BOSSES.b1 = {
            id: 'b1', name: 'Mother Tide', line: 'She pulls the sea along by its edges.', w: 96, h: 64, enter: 4.4, opens: .34, turns: 3.4, hub: [0, 3], grows: true,
            sways: SEA_SWAYS,
            move(t, phase, out) { out.x = 90 + (phase ? 44 : 34) * sin(t * (phase ? 0.45 : 0.42)); out.y = 62 + 5 * sin(t * 0.8); }, // as wide as ever, but slowly: the fine drawing of a quick figure flickers at every point it passes (the same for The Index, The Gardener and The Other Pilot)
            phases: [
                {hp: 50, parts: [eyePart, {id: 'left', x: -42, y: 2, w: 16, h: 16, hp: 10}, {id: 'right', x: 42, y: 2, w: 16, h: 16, hp: 10}, dome], attacks: [rings, drip]},
                {hp: 60, parts: [eyePart, dome], attacks: [swell, moonshine, rings, drip]}
            ]
        };
    }

    /* ---------- 2. Ringmaster Pike: an old showfish, and the whole band. He keeps strict time ---------- */
    {
        own('b2');
        const BRASS = ['#fff6c8', '#ffd976', '#f0a63c', '#b8681c', '#74381a', '#43201a'], SKIN = ['#fdf6cc', '#b4e4b0', '#62bc9c', '#36868a', '#285470', '#1c3050'], RED = ['#ffb098', '#f0564c', '#b8284c', '#701c48', '#3c1238'], CREAM = ['#fffdf0', '#fff0cc', '#f0cc98', '#c08c74'], NAVY = ['#a8c8f8', '#5880d0', '#304c9c', '#1e2c68', '#121a40'];
        /* He stands on his tail, chest out and nose in the air, and his long back curves away behind the drum. Four breaths. */
        const BREATH = [[0, 0], [1, -1], [2, -2], [1, -1]], spots = (x, y, l) => lump(x + 160, y + 140, 5) > 0.7 && l.v < 0.45;
        const fish = once(() => BREATH.map(([dx, dy], n) => once(() => {
            const back = limb([[-10 + dx, -17 + dy, 16], [-3 + dx, -1, 18.5], [10 + dx, 13, 16], [24, 25, 10.5], [36, 33, 5.5], [41, 33, 4]]), bill = limb([[-10 + dx, -18 + dy, 16.5], [-25 + dx, -25 + dy, 11.5], [-40 + dx, -31 + dy * 2, 6.6], [-52 + dx, -36 + dy * 2, 4.6], [-59 + dx, -40 + dy * 3, 3.2]]);
            return paint(140, 104, (x, y) => {
                const head = bill(x, y), body = back(x, y), l = head && (!body || x < -10 + dx) ? head : body;
                /* The tail stands on the floor and taps. */
                const fx = x - 42, fy = y - 33, fr = hypot(fx, fy), fa = Math.atan2(fy, fx), tap = (n % 2) * 0.12; if (!l && fr < 15 + 3 * abs(sin(fa * 4.5 + 1)) && fa > -1.3 + tap && fa < 0.95 + tap) return abs((fa * 5 + 9) % 1 - 0.5) < 0.14 ? RED[3] : tone(RED, 0.15 + fr / 30, x + 90, y + 90);
                /* A sail on his back, one flap folded over. */
                const sail = back(x - 7, y + 8 + 2 * sin(x * 0.5)); if (!l) return sail && sail.v < 0.2 && x > 2 && y < 22 ? abs((x * 0.35 + y * 0.12 + 40) % 2 - 1) < 0.2 ? RED[3] : tone(RED, 0.2 + (y + 20) / 70 + (lump(x + 90, y + 90, 4) - 0.5) * 0.3, x + 90, y + 90) : null;
                if (l === head) {
                    const mouth = y - (-29 + dy * 2 + (x + 50) * -0.02 - (x - dx + 58) * -0.31 + (x > -31 ? (x + 31) ** 2 * -0.05 : 0)); if (x < -21 + dx && abs(mouth) < 0.8) return SKIN[5]; // a long smile that turns up at the end
                    if (hypot((x + 21 - dx) / 4, (y + 13 - dy) / 2.4) < 1) return '#f8a898'; if (mouth > 0 && x < -18) return tone(CREAM, 0.2 + mouth / 16 + (x + 60) / 160, x + 90, y + 90); if (abs(hypot(x + 14 - dx, y + 16 - dy) - 12) < 0.7 && x > -9) return SKIN[4]; // cheek, chin, gill
                }
                if (l.v > 0.52 && l === body) return tone(CREAM, 0.15 + (l.v - 0.5) * 0.8 + ((l.u * 22) % 1 < 0.16 ? 0.3 : 0) + (x + 10) / 130, x + 90, y + 90);
                return tone(SKIN, 0.42 + l.nx * 0.2 + l.ny * 0.3 + (spots(x, y, l) ? -0.2 : 0) + (lump(x + 200, y + 200, 6) - 0.5) * 0.2, x + 90, y + 90);
            });
        })));
        /* His cape: stars of different sizes, one corner mended with the wrong cloth. */
        const STARS = [[-6, -14, 3], [9, -4, 2], [18, -17, 3.4], [3, 9, 2.6], [21, 6, 2], [-15, 3, 2], [13, 19, 3]], cape = once(() => [0, 1, 2, 3].map(f => once(() => paint(76, 68, (x, y) => {
            const w = f * TAU / 4, left = -20 - (y + 34) * 0.3 + 2 * sin(y * 0.14 + w), right = 6 + (y + 34) * 0.44 + 3 * sin(y * 0.12 - w), low = 25 + 5 * sin(x * 0.2 + w) - abs(x - 6) * 0.16; if (x < left || x > right || y > low || y < -32 + x * 0.12) return null;
            if (y > low - 4) return x % 6 < 1 ? BRASS[3] : BRASS[y > low - 1.6 ? 2 : 1]; for (const [u, v, r] of STARS) { const dx = x - u - sin(y * 0.14 + w), dy = y - v, q = hypot(dx, dy), k = Math.atan2(dy, dx); if (q < r * (0.72 + 0.4 * cos(k * 5 + u))) return BRASS[1]; }
            if (x > 8 && x < 20 && y > 8 && y < 16) return (floor(x) + floor(y)) % 4 < 2 ? NAVY[1] : CREAM[1]; return tone(RED, 0.4 + 0.2 * sin((x - y * 0.25) * 0.3 + w * 0.5) + (x + 20) / 160 + (y + 30) / 220, x + 90, y + 90);
        }))));
        /* The drum, with a heart on it, laced up by hand. Later it is patched. */
        const HEART = (x, y) => { x /= 6.4; y = -(y - 0.4) / 6.4; return (x * x + y * y - 0.72) ** 3 - x * x * y ** 3 < 0; };
        const drum = once(() => [0, 1, 2].map(worn => paint(36, 34, (x, y) => {
            const r = hypot(x / 15, (y + 2) / 13.6), side = hypot(x / 15, (y - 3) / 13.6); if (r > 1) { if (side > 1) return null; const z = floor((Math.atan2(y, x) + 0.1) * 5); return abs((Math.atan2(y, x) * 5 + 20) % 1 - 0.5) < 0.16 ? CREAM[1] : tone(RED, z & 1 ? 0.35 : 0.55, x + 90, y + 90); }
            if (r > 0.86) return tone(BRASS, 0.15 + (x + y + 22) / 50, x + 90, y + 90); if (worn > 0 && abs(x - 8) < 3.4 && abs(y + 7 - x * 0.1) < 2.4 || worn > 1 && abs(x + 8) < 2.4 && abs(y - 4) < 3.4) return (floor(x) + floor(y)) % 3 ? '#e8b890' : '#c08c74'; // plasters
            return tone(CREAM, 0.08 + r * 0.3 + (x + y + 16) / 90, x + 90, y + 90);
        })));
        const cymbal = once(() => [-1, 1].map(side => [0, 1].map(bent => paint(34, 24, (x, y) => { const u = x * 0.96 + y * 0.28 * side, v = (y * 0.96 - x * 0.28 * side) + (bent && u * side > 5 ? (u * side - 5) * 0.5 : 0), r = hypot(u / (side < 0 ? 15 : 12.5), v / (side < 0 ? 9 : 7.6)); if (r > 1) return null; if (r < 0.26) return r < 0.12 ? RED[1] : BRASS[4]; return tone(BRASS, 0.24 + (floor(r * 7) & 1) * 0.12 + (u + v * 1.6) / 60 + r * 0.12, x + 90, y + 90); }))));
        const flag = once(() => paint(22, 28, (x, y) => abs(x + 8) < 1 ? BRASS[4] : x > -7 && x < 9 && y > -12 + sin(x * 0.5) && y < -1 + sin(x * 0.5) ? tone(CREAM, 0.2 + 0.3 * sin(x * 0.6), x + 20, y + 20) : null)); // somebody's handkerchief
        const hat = once(() => paint(38, 32, (x, y) => { const u = x * 0.95 - y * 0.31, v = y * 0.95 + x * 0.31, puff = 9.5 + max(0, -v) * 0.22 + 0.8 * sin(v * 0.9); if (hypot(u / 17, (v - 8) / 2.9) < 1) return u < -4 ? NAVY[0] : u < 8 ? NAVY[1] : NAVY[2]; if (abs(u) > puff || v > 7 || v < -13 + (u - 2) ** 2 * 0.03 + (u > 3 ? 2 : 0)) return null; if (v > 2.6) return RED[u < 3 ? 1 : 2]; if (hypot(u - 8, v - 1) < 2) return '#ffffff'; return tone(NAVY, 0.22 + (u + 11) / 34 + (v < -10 ? -0.2 : 0) + (lump(x + 60, y + 60, 4) - 0.5) * 0.3, x + 90, y + 90); }));
        /* A fin that holds something: from the body to where the thing is. */
        const sleeve = (ctx, x0, y0, x1, y1, bow) => { for (const [grow, ink] of [[2, DARK], [0, SKIN[3]], [-3, SKIN[2]]]) { ctx.fillStyle = ink; for (let i = 0; i <= 12 * RES; i++) { const k = i / 12 / RES, w = snap(7 - 2.5 * k) + grow; ctx.fillRect(snap(x0 + (x1 - x0) * k - w / 2), snap(y0 + (y1 - y0) * k + sin(k * PI) * bow - w / 2), w, w); } } };
        const tash = (ctx, x, y, side, droop, twirl) => { for (const [off, ink] of [[1, DARK], [0, '#a8582c']]) { ctx.fillStyle = ink; for (let k = 0; k < 15; k += 1 / RES) { const u = k / 14, cx = x + side * (k * 0.9 + (u > 0.7 ? -(u - 0.7) * 9 * (1 - droop) : 0)), cy = y + sin(u * PI) * 3 * (1 - droop) + (droop ? k * 0.7 : -max(0, u - 0.4) * (9 + twirl)); ctx.fillRect(snap(cx) - off, snap(cy) - off, 3 - (k > 9 ? 1 : 0) + off * 2 - (off ? 0 : 0), 2 + off * 2); } } };
        const BIG = {size: 2}, SPIN = {turn: 0.35}, SPUN = {turn: -0.35};
        const march = {id: 'march', tell: 0.8, length: 4, rest: 0.5, step(t, dt, api) {
            /* Two ranks take turns, one on each beat: step into the empty place. */
            if (api.every(t, dt, 0.5)) { const k = floor(t / 0.5 + 0.5) & 1; for (let i = -3; i <= 3; i++) if ((i & 1) === k) api.shoot(i * 13, 24, DOWN + i * 0.13, 64 + api.level * 3, BIG); }
        }};
        const wheel = {id: 'wheel', tell: 1.1, length: 4, rest: 1, step(t, dt, api) {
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
        /* All drum and belly: he squashes and stretches to the beat, on his tail, never in the air by halves. */
        const FOOT = 34, bounce = (o, k) => { o.tall = k; o.wide = 2 - k; o.lift = (1 - k) * FOOT; };
        const RING_SWAYS = {
            march: (o, a) => { bounce(o, 1 + .14 * cos(a.t * PI / 1.5)); o.spin = .12 * sin(a.t * PI / 3); }, // from one side to the other
            cymbals: (o, a) => { if (a.state === 'rest') return; const k = a.state === 'fire' ? 1.04 - .12 * cos(a.t * PI) : 1 - .08 * a.p; o.wide = o.tall = k; o.lift = (1 - k) * FOOT * .5; }, // takes a breath, larger and larger, and crash
            roll: (o, a, boss, ship) => { if (a.state === 'rest') return; bounce(o, 1 + .13 * sin(a.t * PI / 1.4)); o.spin = max(-.26, min(.26, (boss.x - ship) / 90)); }, // bends over to whom he drums at
            wheel: (o, a) => { if (a.state !== 'fire') return; const k = 1 - .3 * sin(a.p * TAU); o.wide = o.tall = k; o.spin = .3 * sin(a.t); o.lift = (1 - k) * 20; } // near, and far, and swinging
        };
        BOSSES.b2 = {
            id: 'b2', name: 'Ringmaster Pike', line: 'The show must go on, and on, and on.', w: 116, h: 84, enter: 4, opens: .36, turns: 3, hub: [0, 14], whirls: true, sways: RING_SWAYS, still: a => a.id === 'wheel' && a.state === 'tell',
            move(t, phase, out) { const beat = t * 2 * PI; out.x = 90 + (phase ? 30 : 22) * sin(t * 0.55); out.y = 76 + 2.5 * abs(sin(beat / 2)) + (phase ? 5 * sin(t * 0.8) : 0); },
            phases: [
                {hp: 62, parts: [chest, ...fins, {id: 'hat', x: 0, y: -30, w: 44, h: 22}], attacks: [march, cymbals, roll]},
                {hp: 70, parts: [chest, {id: 'brow', x: 0, y: -18, w: 60, h: 12, away: a => a.id === 'wheel' && a.state === 'tell'}], attacks: [wheel, march, roll, cymbals]}
            ],
            draw(ctx, boss, t, calm) {
                const {x, y, dying} = boss, worn = min(2, boss.phase), step = calm ? 0 : floor(t * 4) & 3, beat = calm ? 0.5 : t % 1, thump = beat < 0.12, [dx, dy] = BREATH[step], tell = telling(boss), crash = !dying && boss.attack.id === 'cymbals' && (tell ? boss.attack.p > 0.7 : boss.attack.state === 'fire' && boss.attack.t % 1 < 0.2);
                if (dying > 0.45) { // a deep bow, and he is gone (he stands still for it: thinned rows that move would flicker); the hat stays in the air a little longer
                    const down = (dying - 0.45) / 0.55; waver(ctx, fish()[2](), x, y + 8, 0, t, down); waver(ctx, drum()[2], x, y + 24, 0, t, down); put(ctx, hat(), x - 20 + down * 14, y - 52 - sin(down * PI) * 12); return;
                }
                const bow = dying ? round(dying * 18) : 0;
                put(ctx, cape()[step](), x + 20 + (worn ? 4 : 0), y - 4 + bow);
                /* What the right fin holds is behind him, what the left one holds is in front. When it is shot away he waves a handkerchief. */
                for (const side of [1, -1]) {
                    if (side < 0) put(ctx, fish()[step](), x, y + bow);
                    const id = side < 0 ? 'left' : 'right', p = part(boss, id), has = p && p.alive, up = crash ? -1 : 0, hx = x + side * (46 - (crash ? 8 : 0)), hy = y + 4 + (calm ? 0 : round(3 * sin(t * PI + side))) + up * 6 + bow; if (dying > 0.3) continue;
                    sleeve(ctx, x + side * (side < 0 ? 12 : 20), y + 4 + bow, hx, hy + (has ? 0 : 6), side < 0 ? 5 : 3); if (has) put(ctx, cymbal()[side < 0 ? 0 : 1][p.hp < 7 ? 1 : 0], hx, hy); else if (side < 0) put(ctx, flag(), hx + 6 + (calm ? 0 : round(2 * sin(t * 4))), hy - 8);
                }
                /* The eye is all eyelid and dignity, and behind a glass. In the end the glass hangs on its string. */
                const ex = round(x - 25 + dx), ey = round(y - 28 + dy + bow), see = clamp(((boss.ship || 90) - x + 20) / 50, -1, 1), shut = dying > 0 || boss.hurt > 0.5 || (t * 0.27) % 1 > 0.96;
                for (let j = -5; j < 5 + 1 / RES; j += 1 / RES) { const half = snap(Math.sqrt(29 - j * j)); ctx.fillStyle = BRASS[worn > 1 ? 3 : 1]; if (worn < 2) ctx.fillRect(ex - half - 1, ey + j, half * 2 + 2, 1); ctx.fillStyle = shut || j < (tell ? -3 : -1) ? SKIN[2] : '#fffbe8'; ctx.fillRect(ex - half + 1, ey + j, half * 2 - 2, 1); }
                ctx.fillStyle = SKIN[4]; ctx.fillRect(ex - 5, ey + (shut ? 1 : tell ? -4 : -2), 10, 1); if (!shut) { ctx.fillStyle = DARK; ctx.fillRect(round(ex - 1 + see * 2), ey - (tell ? 3 : 1), 3, tell ? 5 : 4); }
                ctx.fillStyle = BRASS[2]; for (let k = 0; k < 14; k++) ctx.fillRect(round(ex + 5 + k * 0.7), round(ey + 3 + sin(k / 14 * PI) * 4 + k * 0.5), 1, 1); if (worn > 1) { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.fillRect(round(ex + 15 + cos(a) * 4), round(ey + 15 + sin(a) * 4), 1, 1); } }
                tash(ctx, x - 47 + dx, y - 27 + dy * 2 + bow, -1, 0, thump ? 3 : 0); tash(ctx, x - 40 + dx, y - 25 + dy * 2 + bow, 1, worn > 1 ? 1 : 0, thump ? 3 : 0);
                if (worn > 0) { ctx.fillStyle = '#e8b890'; ctx.fillRect(round(x - 47 + dx), round(y - 40 + dy * 2 + bow), 7, 3); ctx.fillRect(round(x - 45 + dx), round(y - 42 + dy * 2 + bow), 3, 7); } // his poor nose
                /* The hat: on his head, then in the air, always about to come down. */
                const float = worn ? 10 + (calm ? 0 : round(4 * sin(t * 2.2))) : thump ? 2 : 0; put(ctx, hat(), x - 1 + dx + (worn ? 4 : 0) + dying * 20, y - 43 + dy + bow - float - dying * 26);
                put(ctx, drum()[worn], x, y + 16 + (thump ? 1 : 0) + bow);
                ctx.fillStyle = boss.hurt > 0.4 ? WHITE : tell ? WARN : '#f0404c'; const big = thump ? 1.18 : 1; const u = 1 / RES; for (let j = -8; j < 8; j += u) for (let i = -8; i < 9; i += u) if (HEART((i + u / 2) / big, (j + u / 2) / big)) ctx.fillRect(round(x) + i, round(y) + 14 + j + bow, u, u);
                if (telling(boss)) { if (boss.attack.id === 'cymbals') { gather(ctx, x - 44, y + 6, boss.attack.p, t, '#7fe6ff', 16); gather(ctx, x + 44, y + 6, boss.attack.p, t, '#7fe6ff', 16); } else gather(ctx, x, y + 16, boss.attack.p, t); }
            }
        };
    }

    /* ---------- 3. The Index: a book that has started to read you ---------- */
    {
        own('b3');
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
        /* It reads one page at a time, five seconds each; the other lies shut and turns shots away. In the end it reads both and blinks for a while
           before each new line. A charge of the second level or more throws open what is shut. */
        const TURN = 5, HINT = 0.8, BLINK = 1.5, FORCED = 0.8, side = t => floor(t / TURN) & 1, forced = b => (b.s?.forced || 0) > 0, reads = (t, b, s) => side(t) === s || forced(b);
        const two = () => [0, 1].map(s => ({id: s ? 'right' : 'left', x: s ? 26 : -26, y: 0, w: 38, h: 40, weak: true, open: (t, a, b) => reads(t, b, s)})), awake = (t, b) => t % TURN < TURN - BLINK || forced(b);
        BOSSES.b3 = {
            id: 'b3', fades: .72, name: 'The Index', line: 'It has your name in it, twice.', w: 116, h: 68, enter: 3,
            move(t, phase, out) { out.x = 90 + (phase > 1 ? 34 : 24) * sin(t * (phase > 1 ? 0.28 : 0.34)); out.y = 58 + 5 * sin(t * 0.7) + (phase > 1 ? 2 * sin(t * 1.3) : 0); },
            start(api) { api.boss.s = {forced: 0}; }, steer(api, phase, out, dt) { const {s} = api.boss; if (s.forced > 0) s.forced -= dt; },
            hit(api, p, s) { if (s.charged) s.p.force *= p.open ? 0.85 : 0.5; /* paper is soft, and opening it takes half the force */ if (!p.open && s.charged && s.level > 1) { api.boss.s.forced = FORCED; p.open = true; api.emit('open', api.boss.x + p.x, api.boss.y); } },
            phases: [
                {hp: 46, parts: two(), attacks: [lines, notes]},
                {hp: 48, parts: two(), attacks: [flutter, lines, notes]},
                {hp: 46, parts: [{id: 'reader', x: 0, y: 0, w: 38, h: 30, weak: true, open: (t, a, b) => awake(t, b)}], attacks: [chapter, flutter, lines]}
            ],
        };
    }

    /* ---------- 4. The Gardener: one closed eye among all the open ones ---------- */
    {
        own('b4');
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
            move(t, phase, out) { out.x = 90 + (22 + phase * 5) * sin(t * 0.28); out.y = 62 + 5 * sin(t * 0.6); },
            phases: [
                {hp: 42, parts: [{id: 'eye', x: 0, y: 0, w: 38, h: 26, weak: true, open: awake}, ...buds], attacks: [petals, gaze]},
                {hp: 46, parts: [{id: 'eye', x: 0, y: 0, w: 38, h: 28, weak: true}], attacks: [pollen, petals, gaze]},
                {hp: 46, parts: [{id: 'eye', x: 0, y: 0, w: 38, h: 30, weak: true}], attacks: [unfold, gaze, pollen]}
            ],
        };
    }

    /* ---------- 5. The Architect: a cricket made of drawing instruments, half of it still in pencil; drawn in shooter-boss-looks-2.js ---------- */
    {
        own('b5');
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
        /* An instrument: it swings like a plumb line, opens like compasses, and changes its scale, one step at a time. */
        const SCALE = [1, .86, .72, .86, 1, 1.14], PLAN_SWAYS = {
            plumb: (o, a) => { if (a.state !== 'rest') o.spin = .3 * sin(a.t * 1.05); }, corners: (o, a) => { if (a.state === 'fire') { o.spin = .24 * sin(a.t * 1.3); o.wide = o.tall = 1 - .14 * sin(a.p * PI); } }, // as its fan of shots does
            stairs: (o, a) => { if (a.state === 'fire') { const k = SCALE[floor(a.t / .7) % 6]; o.wide = o.tall = k; o.lift = (1 - k) * 40; } }, tiles: (o, a) => { if (a.state === 'fire') { const k = floor(a.t / .75) & 1; o.wide = o.tall = k ? 1.12 : .92; } }, // lays each row
            pillars: o => { o.wide = o.tall = 1.16; }
        };
        BOSSES.b5 = {
            id: 'b5', name: 'The Architect', line: 'It drew itself, and forgot where the paper was.', w: 110, h: 100, enter: 4.4, opens: .3, turns: 3, hub: [0, 0], sways: PLAN_SWAYS,
            move(t, phase, out) { out.x = 90 + 26 * sin(t * 0.45); out.y = 66 + 5 * sin(t * 0.9); },
            phases: [
                {hp: 30, parts: [corner('top', 0, -36, 0), corner('right', 34, 18, 1), corner('left', -34, 18, 2), {id: 'beam', x: 0, y: 22, w: 34, h: 10}], attacks: [tiles, corners, plumb]},
                {hp: 40, parts: [{id: 'void', x: 0, y: -3, w: 26, h: 24, weak: true}, {id: 'right', x: 34, y: 18, w: 20, h: 20, hp: 10}, {id: 'left', x: -34, y: 18, w: 20, h: 20, hp: 10}], attacks: [stairs, pillars, corners]},
                {hp: 38, parts: [{id: 'void', x: 0, y: -3, w: 30, h: 26, weak: true}], attacks: [corners, tiles, stairs, pillars]}
            ],
        };
    }

    /* ---------- 6. The Choir: five voices, one body, holding the sky shut from the other side ---------- */
    {
        own('b6');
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
        /* The one shot that costs no ship: a splinter of the sky's own mirror. First a glint in a mouth, a second long; then it sinks, slowly, toward a place beside the ship.
           One at a time, never while one still works, and at least twelve seconds after the last. */
        const SHARD = {first: 8, rest: 12, tell: 1, speed: 52, beside: 24}, mouth = k => [k * 25, 3 + abs(k) * 4];
        function mirror(api, dt) {
            const {boss, g} = api, {s} = boss; if (g.mirrored || g.ship.dead > 0) { s.glint = null; s.wait = max(s.wait, SHARD.rest / 2); return; }
            if (s.glint) { if ((s.glint.t -= dt) > 0) return; const {x, y} = s.glint, to = clamp((g.ship.x + s.glint.side * SHARD.beside - 12) / 156) * 156 + 12, b = api.shoot(x, y, Math.atan2(g.ship.y - boss.y - y, to - boss.x - x), SHARD.speed, BIG); if (b) b.kind = 'shard'; s.glint = null; s.wait = SHARD.rest; return; }
            if ((s.wait -= dt) > 0 || g.bullets.some(b => b.on && b.kind === 'shard')) return;
            const k = floor(api.random() * 5) - 2, [x, y] = mouth(k); s.glint = {k, x, y, t: SHARD.tell, side: api.random() < 0.5 ? -1 : 1}; api.emit('mirror', boss.x + x, boss.y + y, 0, 'tell');
        }
        BOSSES.b6 = {
            id: 'b6', name: 'The Choir', line: 'It is holding the note so the sky stays closed.', w: 134, h: 62, enter: 3.4,
            move(t, phase, out) { out.x = 90 + (14 + phase * 2) * sin(t * 0.5); out.y = 56 + 4 * sin(t * 0.8) + phase * 2; },
            start(api) { const {boss} = api; if (!boss.phase || !boss.s) boss.s = {wait: SHARD.first, glint: null}; else boss.s.glint = null; },
            steer(api, phase, out, dt) { if (!api.boss.entering && api.boss.ease <= 0) mirror(api, dt); },
            phases: [
                {hp: 40, parts: [...five(solo), {id: 'left', x: -58, y: -20, w: 20, h: 20, hp: 12}, {id: 'right', x: 58, y: -20, w: 20, h: 20, hp: 12}], attacks: [canon, chord]},
                {hp: 46, parts: five(trio), attacks: [descant, canon, breath]},
                {hp: 46, parts: five(all), attacks: [chord, breath, canon, descant]}
            ],
        };
    }

    /* ---------- 7. The Other Pilot: your own ship, very large, seen from the wrong side ---------- */
    {
        own('b7');
        const BIG = {size: 2}, BOLT = {accel: 60};
        const volley = {id: 'volley', tell: 0.6, length: 4, rest: 0.7, step(t, dt, api) {
            /* Your own shots, coming the other way. */
            if (api.every(t, dt, 0.34)) { api.shoot(-7, 46, DOWN, 90, BOLT); api.shoot(7, 46, DOWN, 90, BOLT); if (api.level > 0 && floor(t / 0.34) % 2 === 0) { api.shoot(-34, 0, DOWN + 0.12, 70); api.shoot(34, 0, DOWN - 0.12, 70); } }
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
            move(t, phase, out) { const k = phase > 1 ? 1.25 : 1; out.x = 90 + 40 * sin(t * 0.34 * k) * (0.7 + 0.3 * sin(t * 0.21)); out.y = 66 + 4 * sin(t * 0.8); },
            phases: [
                {hp: 38, parts: [glass, {id: 'left', x: -30, y: -20, w: 24, h: 36, hp: 16}, {id: 'right', x: 30, y: -20, w: 24, h: 36, hp: 16}], attacks: [volley, spread]},
                {hp: 40, parts: [glass, {id: 'keel', x: 0, y: -30, w: 40, h: 20}], attacks: [memory, volley, halo]},
                {hp: 42, parts: [glass], attacks: [pass, spread, memory, halo]}
            ],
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

    const tools = {paint, once, put, waver, eye, gather, strand, tone, clamp, smooth, telling, alive, part, own, ink, limb, lump, worn: () => worn, DARK, WHITE, WARN, steady, snap, res: () => RES, EDGE};
    /* Those of shooter-second-more.js set their colors on the canvas themselves: this one passes everything on and changes only the colors. */
    const inks = new WeakMap(), dyed = ctx => {
        if (!inks.has(ctx)) { const does = {}; inks.set(ctx, new Proxy(ctx, {get: (to, key) => typeof to[key] === 'function' ? does[key] || (does[key] = (...a) => to[key](...a)) : to[key], set(to, key, v) { to[key] = key === 'fillStyle' || key === 'strokeStyle' ? ink(v) : v; return true; }})); }
        return inks.get(ctx);
    };
    /* Whoever has a second set in shooter-second.js draws in it while it is worn. */
    const both = defs => { for (const def of Object.values(defs)) if (SECOND[def.id] && def.draw) { const plain = def.draw; const all = def.id in LATER; def.draw = (ctx, boss, t, calm) => { dress = worn ? SECOND[def.id] : null; plain(dress && all ? dyed(ctx) : ctx, boss, t, calm); dress = null; }; } return defs; };
    Object.assign(BOSSES, after.bosses(tools), deep.bosses(tools));
    /* Painted figures: shooter-boss-looks.js, shooter-boss-looks-2.js, shooter-main-looks.js and, for the small ones, shooter-mini-looks.js. A small one goes to pieces as before. */
    const {painter, ...figures} = looks(tools), small = minis(tools, painter), great = {...figures, ...mains(tools)};
    const wear = (def, look) => { const {dim, fades} = look, before = def.dim || (() => 0); def.draw = look; if (dim) def.dim = b => dim(b, before); if (fades) def.fades = fades; if (look.floor) def.floor = look.floor; };
    const painted = defs => { for (const def of Object.values(defs)) if (great[def.id]) wear(def, great[def.id]); else if (small[def.id]) { const parting = def.draw, look = small[def.id]; def.draw = (ctx, b, t, calm) => (b.dying ? parting : look)(ctx, b, t, calm); if (look.dim) def.dim = look.dim; } return defs; }; painted(BOSSES);
    both(length.fit(more.extend(BOSSES)));
    owner = '';
    /* How the later ones move while they attack (the first three say so where they are made). */
    const STEPS = [.72, 1.12, .86, 1], far = (o, lift = 0) => { const k = STEPS[(o.step + 3) % 4]; o.wide = o.tall = k; o.lift = (1 - k) * lift; return k; };
    // The order of the attacks is chosen by the fight. Motion follows the current beat.
    function readAcross(o, a) {
        const beat = sin(a.t * 1.9);
        o.wide = 1 - .16 * beat;
        o.tall = 1 - .08 * beat;
        o.spin = .05 * beat;
    }
    function inhale(o, a) {
        const breath = cos(a.t * 2.1);
        o.wide = 1 - .16 * breath;
        o.tall = 1 + .13 * breath;
        o.spin = .055 * sin(a.t * 2.1);
    }
    const BODIES = {
        b3: {turns: 2.6, hub: [0, 0], sways: {lines: readAcross, flutter: readAcross, notes: readAcross, chapter: readAcross}},
        b6: {turns: 2.8, hub: [0, 0], sways: {
            canon: inhale, chord: inhale, descant: inhale, breath: inhale,
            strings(o, a) {
                // Let the thread start on its original mark and avoid pulling its outer end offscreen.
                if (a.state !== 'fire') return;
                o.tall = 1 + .085 * sin(a.t * 2.2);
                o.wide = 1 - .055 * sin(a.t * 2.2);
            }
        }},
        /* Hangs on two vines, swings a little, and bends down to look. */
        b4: {enter: 4, turns: 3, hub: [0, 0], sways: {
            petals: (o, a) => { if (a.state === 'fire') { o.wide = o.tall = .84; o.spin = .14 * sin(a.t * 1.2); } }, bramble: (o, a) => { if (a.state === 'fire') { o.wide = o.tall = 1.08; o.spin = .16 * sin(a.t * 1.6); } }, gaze: (o, a) => { if (a.state !== 'rest') { o.wide = o.tall = 1 + .2 * (a.state === 'tell' ? a.p * .5 : 1); o.lift = 6; } },
            pollen: (o, a) => { if (a.state === 'fire') { const k = 1 + .11 * sin(a.t * 2); o.tall = k; o.wide = 2 - k; } }, unfold: (o, a) => { if (a.state === 'fire') { o.wide = o.tall = 1.04 - .14 * cos(a.t * 1.4); o.spin = .12 * sin(a.t * 1.1); } }
        }},
        /* Banks in its turns, and is now far ahead, now close. */
        b7: {enter: 4.2, turns: 3, hub: [0, 0], sways: {
            volley: (o, a) => { far(o, -10); o.spin = .16 * sin(a.t * 1.3); }, spread: o => { far(o, -10); }, memory: (o, a, boss, ship) => { far(o, -10); o.spin = max(-.24, min(.24, (boss.x - ship) / 220)); }, // it leans the way you went
            halo: o => { far(o, -10); }, 'both of us': (o, a, boss, ship) => { far(o, -10); o.spin = max(-.24, min(.24, (ship - boss.x) / 220)); }, pass: (o, a) => { o.wide = o.tall = a.state === 'rest' ? 1 : 1.14; }
        }},
        /* All bellows: every other letter pulls it wide, and it comes nearer when it has something to say to you. */
        b9: {enter: 3.2, turns: 3, hub: [0, 0], sways: {
            say: (o, a) => { if (a.state === 'fire') { const k = .1 * sin(a.t * 3.4); o.wide = 1 + k; o.tall = 1 - k; } else if (a.state === 'tell') { o.wide = .9; o.tall = 1.08; } }, spit: (o, a) => { if (a.state !== 'rest') o.wide = o.tall = a.state === 'tell' ? .84 : 1.14; },
            chew: (o, a) => { if (a.state === 'fire') { const k = 1 - .12 * sin(a.t * 2.4); o.tall = k; o.wide = 2 - k; } }
        }},
        /* From the far end of the table, one course nearer each time. Once it is open it sits still. */
        b10: {enter: 4, turns: 3, hub: [0, 26], sways: Object.fromEntries(['candles', 'confetti', 'horns', 'a slice each'].map(id => [id, (o, a, boss) => { if (boss.gift?.open > 0) {
                // The paper springs loose, then the guest settles on the table.
                const age = (boss.gift.level ? 6 : 7.5) - boss.gift.open;
                if (age < 1.6) {
                    const spring = sin(PI * age / 1.6);
                    o.tall = 1 + .1 * spring;
                    o.wide = 1 - .07 * spring;
                }
                return;
            }
            const k = far(o); o.tall = k * (1 + .05 * sin(boss.t * 3)); }]))}
    };
    const moving = defs => { for (const def of Object.values(defs)) { if (!def.phases) continue; Object.assign(def, BODIES[def.id]); if (def.turns) { def.fine = fine; if (def.sways) embody(def); } } return defs; }; // painted larger, for shooter-mode7.js
    moving(BOSSES);
    /* Bosses that come later: until then there is only the name, for the map. */
    for (const card of cards) for (const [id, name] of Object.entries(card.BOSSES)) BOSSES[id] = {id, name};
    const join = pack => { Object.assign(BOSSES, moving(both(painted(length.fit(more.extend(pack.bosses(tools))))))); owner = ''; }; packs.forEach(join);
    for (const card of Object.values(k3.BOSSES)) BOSSES[card.id] = {...card}; // a name now, the rest with its world
    k3.join((part, id) => { Object.assign(BOSSES[id], part.boss(tools)); both(painted({[id]: BOSSES[id]})); owner = ''; length.fit(BOSSES); });
    /* Those behind the glass come later (shooter-packs.js): until then there is only the name, for the map. */
    const BEHIND = Object.fromEntries(Object.entries(x2.BOSSES).map(([id, name]) => [id, {id, name}]));
    const joinBehind = pack => Object.assign(BEHIND, both(pack.bosses(tools))); if (behind) joinBehind(behind);
    return {BOSSES, BEHIND, join, joinBehind, ready, wear(on) { worn = on; last.wear(on); }, prepare(makeCanvas) { newCanvas = makeCanvas; }};
});

/*
 * The place in the lettering where the ship that flies alone stands (js/shooter-lone.js), and its way out of there and back.
 *
 *   const door = ShooterLoneDoor.create({read, write, won, cue})
 *     read(key), write(key, value)   what this browser remembers    won()   whether it may leave by now    cue(name)   plays a sound
 *   door.open     it may be chosen            door.out     it is flown now
 *   door.enter(text)   true when that was the word for it
 *   door.take()   out, or back in             door.busy    it is on its way
 *   ShooterLoneDoor.logo(pen, m, door, left, top), ship(pen, m, door, x, y, own) and over(pen, m, door) are called by the start screen (js/shooter-menu.js)
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-lettering.js'), require('./shooter-lone-look.js')); else root.ShooterLoneDoor = make(root.ArcadeLettering, root.ShooterLoneLook);
})(typeof self !== 'undefined' ? self : this, function (Lettering, Look) {
    'use strict';
    const {round, floor, sin, cos, min, max, hypot, atan2, PI} = Math, TAU = PI * 2;
    const KEYS = {open: 'shooterDoor', ship: 'shooterShip'}, WORD = 'kfcdoxlask', INKS = ['#ffffff', '#ffd93d', '#ff8a4d', '#4df3ff', '#2a5cff', '#2a2a86'];
    const SHAKE = 1.3, FLIGHT = 2.2, SETTLE = .5, HOME = 1.3, WAIT = .4, FADE = 1.8; // seconds

    /* A word is only known by its sum, and only letters and digits count. */
    function sum(text) {
        let a = 0xdeadbeef, b = 0x41c6ce57;
        for (const c of String(text).toUpperCase().replace(/[^A-Z0-9]/g, '')) { a = Math.imul(a ^ c.charCodeAt(0), 2654435761); b = Math.imul(b ^ c.charCodeAt(0), 1597334677); }
        a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
        return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
    }

    function create({read, write, won = () => false, cue = () => {}, word = WORD}) {
        let since = null, told = 0, landed = null;
        const door = {
            way: '',
            get open() { return read(KEYS.open) === 'open' || won(); },
            get out() { return door.open && read(KEYS.ship) === 'lone'; },
            get hull() { return door.out ? 'lone' : ''; },
            get busy() { return !!door.way; },
            enter(text) { if (sum(text) !== word) return false; write(KEYS.open, 'open'); return true; },
            take() { if (!door.open || door.busy) return false; const out = !door.out; write(KEYS.ship, out ? 'lone' : ''); door.way = out ? 'out' : 'home'; since = null; told = 0; return true; },
            /* How long it has been on its way, by the clock of the screen; a screen that was left meanwhile finds it there. */
            time(m) {
                if (!door.way) return -1;
                if (since === null) since = m.t;
                const t = m.t - since, all = m.still ? FADE : door.way === 'out' ? SHAKE + FLIGHT + SETTLE : WAIT + HOME + SETTLE;
                if (t < 0 || t >= all) { landed = t >= all && door.way === 'out' ? m.t : null; door.way = ''; return -1; }
                return t;
            },
            /* For a few seconds after it has come out. */
            fresh: m => door.out && landed !== null && m.t >= landed && m.t < landed + 3.5,
            once(n, name) { if (told < n) { told = n; cue(name); } }
        };
        return door;
    }

    /* ---------- The way ---------- */

    /* A soft line through points, as a table of places at even distances. */
    function road(points) {
        const all = [], get = i => points[max(0, min(points.length - 1, i))];
        for (let i = 0; i < points.length - 1; i++) for (let k = 0; k < 24; k++) {
            const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)], t = k / 24, at = n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
            all.push([at(0), at(1)]);
        }
        all.push(points.at(-1)); const far = [0]; for (let i = 1; i < all.length; i++) far.push(far[i - 1] + hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
        return part => { const to = max(0, min(1, part)) * far.at(-1); let i = 1; while (i < far.length - 1 && far[i] < to) i++; const k = (to - far[i - 1]) / (far[i] - far[i - 1] || 1), [p, q] = [all[i - 1], all[i]]; return {x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, turn: atan2(q[1] - p[1], q[0] - p[0]) + PI / 2}; };
    }
    const HEART = Look.HEART - 5; // from its nose down to its middle, as it stands in the lettering
    const roads = new Map();
    function wayOf(kind, from, to) {
        const key = `${kind} ${from} ${to}`; if (roads.has(key)) return roads.get(key);
        const loop = [90, 104, 33], turn = Array.from({length: 9}, (_, i) => [loop[0] + loop[2] * cos(i / 8 * TAU), loop[1] + loop[2] * sin(i / 8 * TAU)]);
        const made = road(kind === 'out' ? [from, [from[0] + 1, from[1] - 24], [from[0] + 26, 12], [96, 26], [121, 62], ...turn, [138, 156], [146, 214], [120, 256], [to[0] + 6, 254], [to[0], to[1] + 22], to] : [from, [from[0], from[1] - 34], [66, 128], [to[0] + 2, 96], [to[0], to[1] + 24], to]);
        roads.set(key, made); return made;
    }

    /* The ship turned by any angle, in whole pixels: 32 pictures at most. */
    const turned = new Map(), SPAN = 43;
    function picture(turn, thrust = 1) {
        const n = ((round(turn / TAU * 32) % 32) + 32) % 32, key = `${n} ${thrust}`; if (turned.has(key)) return turned.get(key);
        const c = document.createElement('canvas'), ctx = c.getContext('2d'), cells = Look.cells({thrust}), a = n / 32 * TAU, mid = SPAN >> 1, dark = '#07040f', at = (x, y) => { const u = round(x * cos(a) + y * sin(a)) + 15, v = round(-x * sin(a) + y * cos(a)) + Look.HEART; return u >= 0 && u < Look.W && v >= 0 && v < Look.H ? cells[v * Look.W + u] : ''; };
        c.width = c.height = SPAN;
        for (let y = -mid; y <= mid; y++) for (let x = -mid; x <= mid; x++) { const ink = at(x, y) || ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => at(x + i, y + j)) ? dark : ''); if (ink) { ctx.fillStyle = ink; ctx.fillRect(x + mid, y + mid, 1, 1); } }
        turned.set(key, c); return c;
    }

    /* ---------- The start screen ---------- */

    const logos = new Map(), EDGE = 4;
    /* The lettering is drawn once for each look. `lit`: only the two letters beside the ship, in warm light; `dim`: all the rest, as a shadow. */
    function lettering(away, flame, only = '') {
        const key = `${away} ${flame} ${only}`; if (logos.has(key)) return logos.get(key);
        const c = document.createElement('canvas'), ctx = c.getContext('2d'); c.width = Lettering.W + EDGE * 2; c.height = Lettering.H + EDGE * 2;
        const beside = x => x < 55, letters = ['#ffffff', '#d9f8ff', '#ffd6ea', '#e4dcff'];
        Lettering.draw((x, y, w, h, colour) => {
            const near = beside(x - EDGE); if (only === 'lit' && !(near && w === 1 && h === 1 && letters.includes(colour) && y < EDGE + Lettering.AT.y + 26 && Math.abs(x - EDGE - Lettering.AT.x) > 10) || only === 'dim' && near) return;
            ctx.fillStyle = only === 'lit' ? '#ffe28a' : only === 'dim' ? '#0b0420' : colour; ctx.fillRect(x, y, w, h);
        }, EDGE, EDGE, {away, flame});
        logos.set(key, c); return c;
    }
    const IDLE = [7, 9, 8, 10, 9, 10, 8, 9, 7], EVERY = 7, FIRST = 1.6; // rows of fire while the engine idles, now and then
    function logo(pen, m, door, left, top) {
        door.spot = [left + Lettering.AT.x, top + Lettering.AT.y + HEART]; const t = door.time(m), {way} = door, item = m.items.find(i => i.act === 'lone'), lit = !!item && item.el === document.activeElement, put = (picture, alpha = 1, x = 0) => { pen.ctx.globalAlpha = alpha; pen.put(picture, left - EDGE + x, top - EDGE); pen.ctx.globalAlpha = 1; };
        let flame = 6;
        const glow = way === 'out' && t >= 0 ? Math.sin(min(1, t / (m.still ? FADE : SHAKE + .5)) * PI) : 0, name = () => { if (glow > 0) { put(lettering(false, 6, 'dim'), glow * .6); put(lettering(false, 6, 'lit'), glow); } }; // the light comes and goes in one slow wave
        if (m.still && t >= 0) { put(lettering(false, flame), way === 'out' ? 1 - t / FADE : t / FADE); put(lettering(true, flame), way === 'out' ? t / FADE : 1 - t / FADE); name(); return; }
        const away = way ? true : door.out;
        if (!away && door.open) { const at = (m.t - FIRST) % EVERY; if (m.still) flame = lit ? 10 : 8; else if (lit) flame = 9 + (floor(m.t * 9) & 1); else if (at >= 0 && at < 1) flame = IDLE[floor(at * IDLE.length)]; }
        put(lettering(away, away ? 6 : flame)); name();
        if (lit && !door.busy) { const [x, y] = door.spot; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pen.box(x + i * 13 - (i > 0 ? 4 : 0), y + j * 19, 5, 1, '#ffd93d'); pen.box(x + i * 13, y + j * 19 - (j > 0 ? 4 : 0), 1, 5, '#ffd93d'); } }
    }
    /* The ship that waits at the start. While one comes, the other drops out of the picture. */
    function ship(pen, m, door, x, y, own) {
        const t = door.time(m), {way} = door, half = SPAN >> 1; door.dock = [90, y];
        const lone = () => pen.put(picture(0), x - half, y - half), usual = (down = 0) => { if (y + down < m.H + 20) pen.center(own, x, y + down); };
        if (t < 0) { if (door.out) lone(); else usual(); return; }
        if (m.still) { const k = t / FADE; pen.ctx.globalAlpha = way === 'out' ? k : 1 - k; lone(); pen.ctx.globalAlpha = way === 'out' ? 1 - k : k; usual(); pen.ctx.globalAlpha = 1; return; }
        if (way === 'out') usual(90 * max(0, (t - SHAKE) / .8) ** 2); else usual(90 * max(0, 1 - max(0, t - WAIT - HOME * .5) / .8) ** 2);
    }
    /* What flies above everything: the ship on its way, its trail, and pieces of the lettering. */
    const shard = (i, n) => { const v = sin(i * 127.1 + n * 311.7) * 43758.5; return v - floor(v); };
    function over(pen, m, door) {
        const t = door.time(m); if (t < 0 || m.still || !door.spot || !door.dock) return;
        const {spot, dock} = door, out = door.way === 'out', wait = out ? SHAKE : WAIT, long = out ? FLIGHT : HOME, half = SPAN >> 1, go = wayOf(door.way, out ? spot : dock, out ? dock : spot);
        const eased = p => { p = max(0, min(1, p)); return out ? p < .12 ? p * p / .12 * .5 : .06 + (p - .12) / .88 * .94 : p * p * (3 - 2 * p); }, at = time => go(eased((time - wait) / long));
        const ring = (x, y, r, ink) => { for (let k = 0; k < 40; k++) pen.box(x + cos(k / 40 * TAU) * r, y + sin(k / 40 * TAU) * r, 1, 1, ink); };
        door.once(1, out ? 'loneWakes' : 'loneLeaves');
        if (t < wait) { // it pulls at its place
            const k = t / wait, from = out ? spot : dock; pen.put(picture(0, k > .4 ? 2 : 1), from[0] - half + round(sin(t * 75) * k * 1.6), from[1] - half + round(cos(t * 58) * k * .8) + round(k * k * 2));
            if (out) for (let i = 0; i < 10; i++) { const life = (t * 1.8 + shard(i, 3)) % 1; if (life < k) pen.box(from[0] + (shard(i, 1) - .5) * 28 * life, from[1] + 13 + life * 20, 2, 2, INKS[1 + floor(life * 3)]); }
            return;
        }
        door.once(2, out ? 'loneBreaks' : 'loneFlies');
        const free = t - wait;
        if (out && free < 1.1) for (let i = 0; i < 20; i++) { // the pieces it has torn off
            const a = shard(i, 1) * TAU, v = 24 + 50 * shard(i, 2), x = spot[0] + cos(a) * v * free, y = spot[1] + sin(a) * v * free + 90 * free * free; if (free > .7 && i & 1) continue;
            pen.box(x, y, 1 + i % 2, 1 + (i >> 1) % 2, ['#4df3ff', '#ff4fa3', '#6c1aff', '#cfd6ff'][i % 4]);
        }
        if (out && free < .5) ring(spot[0], spot[1], 8 + 40 * (1 - (1 - free * 2) ** 2), free < .25 ? '#4df3ff' : '#2a5cff');
        const p = min(1, free / long), now = at(t);
        if (p < 1) for (let k = 14; k > 0; k--) { const then = at(max(wait, t - k * .018)); if (hypot(then.x - now.x, then.y - now.y) < 9) continue; const s = k < 5 ? 3 : k < 9 ? 2 : 1; pen.box(then.x - (s >> 1), then.y - (s >> 1), s, s, INKS[min(5, floor(k / 2.6))]); }
        const land = free - long, turn = p >= .985 ? 0 : now.turn; // the last bit it stands upright
        const dip = land > 0 ? round(3 * sin(min(1, land / .32) * PI)) : 0; if (land > 0) { door.once(3, 'loneLands'); if (land < .4) ring(now.x, now.y, 12 + 26 * (1 - (1 - land / .4) ** 2), land < .2 ? '#ffd93d' : '#8a6a2a'); }
        pen.put(picture(turn, land > 0 ? 0 : 2), now.x - half, now.y - half + (out ? dip : -dip));
    }

    /* The small sign beside a score that was flown with it. */
    const SIGN = ['...w...', '...w...', '..wbs..', '..wbs..', '.gwwsg.', 'cwwwssp', 'c..f..p'], COLORS = {w: '#ffffff', s: '#cfd6ff', b: '#2a5cff', g: '#ffd93d', c: '#4df3ff', p: '#ff4fa3', f: '#ff8a4d'};
    const sign = (box, x, y) => SIGN.forEach((row, j) => [...row].forEach((ink, i) => { if (COLORS[ink]) box(x + i, y + j, 1, 1, COLORS[ink]); }));

    return {create, sum, logo, ship, over, sign, KEYS, TIMES: {SHAKE, FLIGHT, SETTLE, HOME, WAIT, FADE}};
});

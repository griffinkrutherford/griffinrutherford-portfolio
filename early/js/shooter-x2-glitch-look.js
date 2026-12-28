/*
 * How everybody is shown who comes back: over a still picture of their own sky, in strips that do not quite fit.
 * A change is a change of shape. Strip by strip the next sky takes the place of this one, and all skies are equally dark.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2GlitchLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, max, floor, round} = Math, W = 180, H = 270, K = '#05030a', PALE = '#ffc4d8', BAND = 9, DARK = 26; // DARK: how bright a sky is on the average, of 255
    const PLAIN = [['petal', 'petal'], ['pane', 'pane'], ['splinter 1', 'glass'], ['rings', 'rings'], ['hexagon', 'hexagon'], ['bead', 'weft']]; // for whoever has no shots of their own
    const TRAILS = {b1: 21}; // from how far below the middle somebody's pale, thin strands hang: in shadow here, because they sweep across a dark sky and would flicker
    const INKS = ['#c05a8c', '#8a6ad0', '#c08a3c', '#b84a4a'];

    function create({clamp, smooth}, G, voids) {
        const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
        const FACES = 6, MANY = 8, MID = {x: 90, y: 104}, faces = [], small = new Map(); let folded = null, bits = null; // the last of those who came, for the pattern their pieces make
        const skies = new Map(), edges = new WeakMap(), todo = Object.values(G.CAST).map(v => v[0]); let sheet = null, side = null, ready = false;
        const world = id => window.ShooterWorlds.WORLDS.find(w => w.id === id);
        /* One sky, brought to the same darkness as the others. */
        function sky(b, id) {
            if (skies.has(id)) return skies.get(id); const c = canvas(W, H), ctx = c.getContext('2d'), w = world(id); skies.set(id, c); ctx.fillStyle = K; ctx.fillRect(0, 0, W, H); if (!w || !b.still || window.ShooterPacks && !window.ShooterPacks.ready(id)) return c;
            b.still(ctx, w, 31); const {data} = ctx.getImageData(0, 0, W, H); let sum = 0, n = 0; for (let i = 0; i < data.length; i += 68) { sum += data[i] * .21 + data[i + 1] * .72 + data[i + 2] * .07; n++; }
            const cover = 1 - DARK / max(DARK, sum / n); if (cover > 0) { ctx.globalAlpha = cover; ctx.fillStyle = K; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } return c;
        }
        /* A little of what comes later, each time it is called, so that nothing has to wait for it then. */
        function prepare(b, andVoid) { if (todo.length) sky(b, todo.pop()); else if (andVoid && !ready) ready = voids?.prepare() !== false; }

        const on = (ctx, b, x, y) => { const X = b.x, Y = b.y; b.x = x; b.y = y; b.def.draw(ctx, b, b.t, false); b.x = X; b.y = Y; };
        /* Whoever this turn belongs to, whole or in halves, in their own colors or not, on a clear canvas. */
        function body(q) {
            sheet ||= canvas(W, H).getContext('2d'); sheet.clearRect(0, 0, W, H); on(sheet, q.body, q.body.x, q.body.y);
            if (q.half) { side ||= canvas(W, H).getContext('2d'); side.clearRect(0, 0, W, H); on(side, q.half, q.body.x, q.body.y); const x = round(q.body.x); sheet.clearRect(x, 0, W - x, H); sheet.drawImage(side.canvas, x, 0, W - x, H, x, 0, W - x, H); }
            const from = TRAILS[q.id]; if (from) { const top = round(q.body.y) + from; sheet.globalCompositeOperation = 'source-atop'; sheet.fillStyle = '#1a1030'; for (let i = 0; i < 6; i++) { sheet.globalAlpha = i < 5 ? .3 + i * .1 : .74; sheet.fillRect(0, top + i, q.half ? round(q.body.x) : W, i < 5 ? 1 : 80); } sheet.globalAlpha = 1; sheet.globalCompositeOperation = 'source-over'; }
            if (q.wrong === 'ink') { sheet.globalCompositeOperation = 'source-atop'; sheet.globalAlpha = .55; for (let y = round(q.body.y) - 98, i = 0; y < 220; y += 14, i++) { sheet.fillStyle = INKS[(i + q.n) % INKS.length]; sheet.fillRect(0, y, W, 14); } sheet.globalAlpha = 1; sheet.globalCompositeOperation = 'source-over'; }
            return sheet.canvas;
        }
        /* The points on the edge of somebody's shape, in no order: enough of them light up to know who it is. */
        function edge(q) {
            let list = edges.get(q); if (list) return list; edges.set(q, list = []); const at = {x: 0, y: 0}; q.body.def.move(q.from * G.PACE, q.body.phase, at); q.body.x = at.x; q.body.y = at.y + q.body.lift;
            const {data} = body(q).getContext('2d').getImageData(0, 0, W, 160), full = (x, y) => x >= 0 && x < W && y >= 0 && y < 160 && data[(y * W + x) * 4 + 3] > 90;
            for (let y = G.TOP + 2; y < 160; y++) for (let x = 0; x < W; x++) if (full(x, y) && !(full(x - 1, y) && full(x + 1, y) && full(x, y - 1) && full(x, y + 1))) list.push(x, y); return list;
        }
        const slip = (y, n, calm) => calm ? 0 : hash(y, n * 3.1) < .3 ? round((hash(n, y) - .5) * 28) : 0;
        function strip(ctx, c, y, h, by) { ctx.drawImage(c, 0, y, W, h, by, y, W, h); if (by) ctx.drawImage(c, 0, y, W, h, by > 0 ? by - W : by + W, y, W, h); }

        /* One eye among them that belongs to none of these shapes: Void's. It lies on whoever is here, each time somewhere else, and looks at the ship. Small, and darker than what surrounds it. */
        const EYE = 29; let lens = null, seat = null, image, px;
        function watch(ctx, b, s, q, calm) {
            const {body} = voids || {}; if (!body?.peep) return; if (!lens) { lens = canvas(EYE, EYE); image = lens.getContext('2d').createImageData(EYE, EYE); px = new Uint32Array(image.data.buffer); }
            if (q) seat = {x: q.body.x + (hash(q.n, 21) < .5 ? -1 : 1) * (13 + 9 * hash(q.n, 22)), y: q.body.y - 6 + 18 * hash(q.n, 23)}; else if (s.end || !seat) { const k = seat ? .08 : 1; seat = {x: (seat?.x ?? 0) * (1 - k) + b.x * k, y: (seat?.y ?? 0) * (1 - k) + b.y * k}; }
            const x = clamp(round(seat.x), 16, W - 16), y = max(44, round(seat.y)); body.peep(px, EYE, {t: calm ? s.age * .3 : s.age, r: 6, x, y, ship: {x: b.ship ?? 90, y: 220}, light: .72, lids: true}); lens.getContext('2d').putImageData(image, 0, 0); ctx.drawImage(lens, x - (EYE >> 1), y - (EYE >> 1));
        }
        function draw(ctx, b, t, calm) {
            const s = b.wake; if (!s) return; if (floor(s.age * 5) !== s.did) { s.did = floor(s.age * 5); prepare(b, true); }
            const q = s.now, next = s.next, come = next ? clamp(next.ahead / s.lead) : 0;
            ctx.fillStyle = K; ctx.fillRect(0, 0, W, H); if (s.end) { gone(ctx, b, s, calm); watch(ctx, b, s, null, calm); return; }
            for (let y = 0, i = 0; y < H; y += BAND, i++) { const flip = next && come * 1.05 > hash(i, next.n) * .9 + .1, who = flip ? next : q; if (who) strip(ctx, sky(b, who.world), y, BAND, slip(i, who.n, calm)); }
            if (q && !calm) { const other = skies.get(q.other === q.id ? q.world : G.CAST[q.other][0]), x = floor(hash(q.n, 8) * 110), y = 150 + floor(hash(q.n, 9) * 70); if (other) ctx.drawImage(other, x, y, 62, 34, x, y, 62, 34); } // a piece that belongs elsewhere
            if (q) {
                const c = body(q), torn = calm ? 0 : clamp(1 - s.t / .3), beat = floor(s.t * 1.1); for (let y = floor(q.body.y - 70), i = 0; y < q.body.y + 80; y += 5, i++) { const by = calm ? 0 : round((hash(i, q.n) - .5) * 34 * torn * torn) + (hash(i, beat + q.n * 9) < .1 ? round((hash(beat, i) - .5) * 14) : 0); ctx.drawImage(c, 0, y, W, 5, by, y, W, 5); }
            }
            if (s.seats.length) crowd(ctx, s, calm);
            if (q && s.kept !== q.n && s.t > .5) { s.kept = q.n; keep(q); }
            if (next) announce(ctx, s, next, come, calm); watch(ctx, b, s, q, calm);
        }
        /* Somebody's picture, kept small enough for the pattern. */
        function keep(q) { const c = canvas(90, 90), w = max(60, q.body.def.w || 60) + 16; c.getContext('2d').drawImage(body(q), round(q.body.x - w / 2), round(q.body.y - w / 2), w, w, 0, 0, 90, 90); faces.push({c, sky: skies.get(q.world)}); if (faces.length > FACES) faces.shift(); if (!small.has(q.id)) small.set(q.id, portrait(c)); }
        /* A piece of somebody: broken along five edges, dark round it. at: where in the picture its middle is; z: how many of its pixels become one. */
        function broken(c, size, seed, u, v, z, rim) {
            const o = canvas(size, size), ctx = o.getContext('2d'), m = (size - 1) / 2, from = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, sides = Array.from({length: 5}, (_, i) => { const a = (i + .6 * hash(i, seed)) / 5 * 6.2832; return [cos(a), sin(a), m * (.7 + .26 * hash(seed, i))]; });
            const depth = (x, y) => { let d = 99; for (const [a, b, r] of sides) d = Math.min(d, r - x * a - y * b); return d; };
            for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
                const d = depth(x - m, y - m); if (d < 0) continue; if (d < 1.1) { ctx.fillStyle = rim || K; ctx.fillRect(x, y, 1, 1); continue; } let r = 0, g = 0, b = 0, n = 0;
                for (let j = 0; j < z; j++) for (let i = 0; i < z; i++) { const k = ((floor(v + (y - m) * z) + j) * c.width + floor(u + (x - m) * z) + i) * 4; if (from[k + 3] > 90) { r += from[k]; g += from[k + 1]; b += from[k + 2]; n++; } }
                ctx.fillStyle = n * 2 >= z * z ? `rgb(${r / n | 0},${g / n | 0},${b / n | 0})` : rim ? '#4a2c58' : '#1a1030'; ctx.fillRect(x, y, 1, 1);
            } return o;
        }
        const portrait = c => { const lit = broken(c, 27, c.width + small.size * 3, 45, 40, 2, ''), dark = canvas(27, 27), d = dark.getContext('2d'); d.drawImage(lit, 0, 0); d.globalCompositeOperation = 'source-atop'; d.globalAlpha = .58; d.fillStyle = K; d.fillRect(0, 0, 27, 27); return {lit, dark}; };
        /* Those who were here, at the sides: in the dark until it is their turn. */
        function crowd(ctx, s, calm) {
            for (const [n, q] of s.seats.entries()) {
                const c = small.get(q.id) || [...small.values()][n % max(1, small.size)]; if (!c || q.in <= 0) continue; const side = n & 1 ? 1 : -1, x = round(q.x + side * (1 - smooth(q.in)) * 30), y = round(q.y + (calm ? 0 : 1.6 * sin(s.age * 1.3 + n * 2))), up = clamp(q.lit / .35);
                ctx.drawImage(c.dark, x - 13, y - 13); if (up > 0) window.ShooterPixels.fade(ctx, c.lit, x - 13, y - 13, up); if (q.lit) voids?.trace(ctx, [[x + cos(q.a) * 15, y + sin(q.a) * 15], [x + cos(q.a) * 46, y + sin(q.a) * 46]], clamp(q.lit / G.CALL), q.lit > G.CALL * .7, s.age, true);
            }
        }
        function bit(n) { if (!bits || bits.of !== faces.length && bits.length < G.PIECES) bits = Object.assign(Array.from({length: G.PIECES}, (_, i) => { const c = faces[i % max(1, faces.length)]?.c; return c && [broken(c, 17, i + 3, 36 + 18 * hash(i, 1), 32 + 18 * hash(1, i), 1, PALE)]; }), {of: faces.length}); return bits[n]?.[0]; }
        /* The next one: its edge, more of it each moment, and where its first shots will leave and go. */
        function announce(ctx, s, q, p, calm) {
            const list = edge(q), now = p > .72, run = calm ? 0 : floor(s.age * 12); for (const foot of [1, 0]) { ctx.fillStyle = foot ? K : now ? PALE : '#e08cb0'; for (let i = 0; i < list.length; i += 2) { const x = list[i], y = list[i + 1]; if (now || (x + y + run) % 7 < 2 + p * 5) ctx.fillRect(x, y + foot, 1, 1); } }
            for (const o of q.shots) if (o.first) voids?.trace(ctx, [[o.x + cos(o.a) * 6, o.y + sin(o.a) * 6], [o.x + cos(o.a) * 40, o.y + sin(o.a) * 40]], p, now, s.age, true);
        }
        /* They fall to pieces where they are, and the pieces are the pattern: from the middle outward one after the other is mirrored, until nobody is left in it.
           The pattern is what the next shape begins with (js/shooter.js keeps the last picture under it). */
        const plan = () => {
            const seeds = [[MID.x, MID.y]]; for (const [n, r] of [[6, 26], [10, 58], [14, 96], [15, 138], [13, 176]]) for (let i = 0; i < n; i++) { const a = (i + .7 * hash(i, n)) / n * 6.2832, d = r * (.86 + .28 * hash(n, i)); seeds.push([MID.x + cos(a) * d, MID.y + sin(a) * d]); }
            const whose = new Uint8Array(W * H), rim = new Uint8Array(W * H), turn = new Float32Array(W * H), far = new Float32Array(W * H), due = seeds.map(([x, y], i) => .08 + Math.hypot(x - MID.x, y - MID.y) / 190 * .62 + hash(i, 5) * .08);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let near = 1e9, two = 1e9, at = 0; for (let i = 0; i < seeds.length; i++) { const u = seeds[i][0] - x, v = seeds[i][1] - y, d = u * u + v * v; if (d < near) { two = near; near = d; at = i; } else if (d < two) two = d; } const k = y * W + x; whose[k] = at; rim[k] = Math.sqrt(two) - Math.sqrt(near) < 1.3 ? 1 : 0; turn[k] = Math.atan2(y - MID.y, x - MID.x); far[k] = Math.hypot(x - MID.x, y - MID.y); }
            const pool = canvas(256, 256), out = canvas(W, H), c = out.getContext('2d'); return {seeds, whose, rim, turn, far, due, pool, out, c, image: c.createImageData(W, H), was: null, of: null};
        };
        function gone(ctx, b, s, calm) {
            folded ||= plan(); const f = folded, k = s.end;
            if (f.of !== s) { // once: how it looked, and all their faces close together
                f.of = s; const last = canvas(W, H), l = last.getContext('2d'), p = f.pool.getContext('2d', {willReadFrequently: true}); l.fillStyle = K; l.fillRect(0, 0, W, H); if (s.now) { l.drawImage(sky(b, s.now.world), 0, 0); l.drawImage(body(s.now), 0, 0); } f.was = l.getImageData(0, 0, W, H).data;
                p.fillStyle = K; p.fillRect(0, 0, 256, 256); const list = faces.length ? faces : [{c: last, sky: null}]; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const o = list[(x + y * 3) % list.length]; if (o.sky) p.drawImage(o.sky, 40 + x * 20, 90 + y * 10, 70, 64, x * 64, y * 64, 64, 64); }
                for (let y = -1; y < 5; y++) for (let x = -1; x < 5; x++) { const o = list[(x + 2 + (y + 2) * 3) % list.length]; p.drawImage(o.c, x * 60 + (y & 1) * 30, y * 58, 78, 78); } f.from = p.getImageData(0, 0, 256, 256).data; faces.length = 0;
            }
            const {data} = f.image, slice = Math.PI / MANY, spin = calm ? 0 : k * .22, dim = .62;
            for (let i = 0; i < W * H; i++) {
                const n = f.whose[i], q = (k - f.due[n]) / .16; let r, g, bl, o = i * 4;
                if (q >= 1 || calm && q > .5) { let a = (f.turn[i] + spin + 12.5664) % (slice * 2); if (a > slice) a = slice * 2 - a; const u = (floor(cos(a) * f.far[i] * 1.25 + 24 + k * 14)) & 255, v = (floor(sin(a) * f.far[i] * 1.25 + 30)) & 255, m = (v << 8 | u) * 4; r = f.from[m] * dim; g = f.from[m + 1] * dim; bl = f.from[m + 2] * dim; }
                else if (q > 0 && !calm) { const [sx, sy] = f.seeds[n], x = i % W, y = (i - x) / W, z = max(.08, 1 - q), u = floor(sx + (x - sx) / z), v = floor(y + q * 3); if (u < 0 || u >= W || f.whose[y * W + u] !== n || v >= H) { r = 5; g = 3; bl = 10; } else { const m = (v * W + u) * 4; r = f.was[m]; g = f.was[m + 1]; bl = f.was[m + 2]; } }
                else { const m = i * 4; r = f.was[m]; g = f.was[m + 1]; bl = f.was[m + 2]; if (f.rim[i] && k > f.due[n] - .16) { r *= .3; g *= .3; bl *= .3; } }
                data[o] = r; data[o + 1] = g; data[o + 2] = bl; data[o + 3] = 255;
            }
            f.c.putImageData(f.image, 0, 0); ctx.drawImage(f.out, 0, 0);
        }
        function shard(ctx, q, b) {
            const s = b.wake, bullets = window.ShooterBullets;
            if (q.kind === 'piece') { // hollow until it counts
                const x = round(q.x), y = round(q.y), c = bit(q.n); if (q.safe || !c) { ctx.fillStyle = PALE; for (let i = 0; i < 12; i++) if (i % 3) ctx.fillRect(round(x + cos(i / 12 * 6.2832) * 6), round(y + sin(i / 12 * 6.2832) * 6), 1, 1); } else ctx.drawImage(c, x - 8, y - 8); return;
            }
            if (q.safe) { const z = s.old > .2 ? 3 : 1; ctx.fillStyle = '#8a86a8'; ctx.fillRect(round(q.x) - (z >> 1), round(q.y) - (z >> 1), z, z); return; } // it does nothing any more
            const who = s.now; if (!who) return; bullets.bud(ctx, who.by, q); if (bullets.shot(ctx, who.by, q)) return; const [shape, run] = PLAIN[who.n % PLAIN.length]; if (q.t * q.speed < 40) { ctx.fillStyle = K; ctx.fillRect(round(q.x) - 2, round(q.y) - 2, 5, 5); ctx.fillStyle = PALE; ctx.fillRect(round(q.x) - 1, round(q.y) - 1, 3, 3); return; } // many leave through one place: large ones would flicker there
            bullets.draw(ctx, `x2 ${shape}`, bullets.tint(window.ShooterX2Shots.RUN[run], (sin(q.order * .52) + 1) / 2), q.x, q.y, Math.atan2(q.vy, q.vx), q.t * 8);
        }
        /* Whose name it is, with letters of the next one between them. */
        function title(b, t, calm) {
            const s = b.wake, q = s?.now, plain = v => v.toUpperCase().replace(/’/g, "'"); if (!q) return {text: s?.next ? ' ' : 'EVERYBODY'}; const mine = plain(q.name), other = s.next ? plain(s.next.name) : '', p = s.next ? s.next.ahead / s.lead : 0;
            return {text: [...mine].map((c, i) => other && hash(i, s.n) < p ? other[i] || ' ' : !calm && hash(i, q.n) < .14 ? "#*?/+"[floor(hash(q.n, i) * 5)] : c).join(''), dy: i => calm ? 0 : hash(i, q.n + 2) < .2 ? hash(q.n, i) < .5 ? -2 : 2 : 0};
        }
        return {draw, shard, title, prepare};
    }
    return {create, PLAIN};
});

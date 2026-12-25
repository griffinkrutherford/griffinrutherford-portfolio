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
            let list = edges.get(q); if (list) return list; edges.set(q, list = []); const at = {x: 0, y: 0}; q.body.def.move(q.from, q.body.phase, at); q.body.x = at.x; q.body.y = at.y + q.body.lift;
            const {data} = body(q).getContext('2d').getImageData(0, 0, W, 160), full = (x, y) => x >= 0 && x < W && y >= 0 && y < 160 && data[(y * W + x) * 4 + 3] > 90;
            for (let y = G.TOP + 2; y < 160; y++) for (let x = 0; x < W; x++) if (full(x, y) && !(full(x - 1, y) && full(x + 1, y) && full(x, y - 1) && full(x, y + 1))) list.push(x, y); return list;
        }
        const slip = (y, n, calm) => calm ? 0 : hash(y, n * 3.1) < .3 ? round((hash(n, y) - .5) * 28) : 0;
        function strip(ctx, c, y, h, by) { ctx.drawImage(c, 0, y, W, h, by, y, W, h); if (by) ctx.drawImage(c, 0, y, W, h, by > 0 ? by - W : by + W, y, W, h); }

        function draw(ctx, b, t, calm) {
            const s = b.wake; if (!s) return; if (floor(s.age * 5) !== s.did) { s.did = floor(s.age * 5); prepare(b, true); }
            const q = s.now, next = s.next, come = next ? clamp(next.ahead / s.lead) : 0;
            ctx.fillStyle = K; ctx.fillRect(0, 0, W, H); if (s.end) { gone(ctx, b, s, calm); return; }
            for (let y = 0, i = 0; y < H; y += BAND, i++) { const flip = next && come * 1.05 > hash(i, next.n) * .9 + .1, who = flip ? next : q; if (who) strip(ctx, sky(b, who.world), y, BAND, slip(i, who.n, calm)); }
            if (q && !calm) { const other = skies.get(q.other === q.id ? q.world : G.CAST[q.other][0]), x = floor(hash(q.n, 8) * 110), y = 150 + floor(hash(q.n, 9) * 70); if (other) ctx.drawImage(other, x, y, 62, 34, x, y, 62, 34); } // a piece that belongs elsewhere
            if (q) {
                const c = body(q), torn = calm ? 0 : clamp(1 - s.t / .3), beat = floor(s.t * 1.1); for (let y = floor(q.body.y - 70), i = 0; y < q.body.y + 80; y += 5, i++) { const by = calm ? 0 : round((hash(i, q.n) - .5) * 34 * torn * torn) + (hash(i, beat + q.n * 9) < .1 ? round((hash(beat, i) - .5) * 14) : 0); ctx.drawImage(c, 0, y, W, 5, by, y, W, 5); }
            }
            if (next) announce(ctx, s, next, come, calm);
        }
        /* The next one: its edge, more of it each moment, and where its first shots will leave and go. */
        function announce(ctx, s, q, p, calm) {
            const list = edge(q), now = p > .72, run = calm ? 0 : floor(s.age * 12); for (const foot of [1, 0]) { ctx.fillStyle = foot ? K : now ? PALE : '#e08cb0'; for (let i = 0; i < list.length; i += 2) { const x = list[i], y = list[i + 1]; if (now || (x + y + run) % 7 < 2 + p * 5) ctx.fillRect(x, y + foot, 1, 1); } }
            for (const o of q.shots) if (o.first) voids?.trace(ctx, [[o.x + cos(o.a) * 6, o.y + sin(o.a) * 6], [o.x + cos(o.a) * 40, o.y + sin(o.a) * 40]], p, now, s.age, true);
        }
        /* All of them at once, a strip each; then the strips close. */
        function gone(ctx, b, s, calm) {
            const list = [...skies.values()], k = smooth(s.end * 1.15), {x, y} = b; for (let i = 0; i * BAND < H; i++) { const c = list[(i * 7 + (calm ? 0 : floor(s.end * 3))) % list.length], top = i * BAND, w = round(W * (1 - k)); if (c && w > 1) ctx.drawImage(c, 0, top, W, BAND, round(x - w / 2), round(y + (top - y) * (1 - k)), w, max(1, round(BAND * (1 - k)))); }
        }
        function shard(ctx, q, b) {
            const s = b.wake, bullets = window.ShooterBullets; if (q.safe) { const z = s.old > .2 ? 3 : 1; ctx.fillStyle = '#8a86a8'; ctx.fillRect(round(q.x) - (z >> 1), round(q.y) - (z >> 1), z, z); return; } // it does nothing any more
            const who = s.now; if (!who) return; bullets.bud(ctx, who.by, q); if (bullets.shot(ctx, who.by, q)) return; const [shape, run] = PLAIN[who.n % PLAIN.length]; if (q.t * q.speed < 40) { ctx.fillStyle = K; ctx.fillRect(round(q.x) - 2, round(q.y) - 2, 5, 5); ctx.fillStyle = PALE; ctx.fillRect(round(q.x) - 1, round(q.y) - 1, 3, 3); return; } // many leave through one place: large ones would flicker there
            bullets.draw(ctx, `x2 ${shape}`, bullets.tint(window.ShooterX2Shots.RUN[run], (sin(q.order * .52) + 1) / 2), q.x, q.y, Math.atan2(q.vy, q.vx), q.t * 8);
        }
        /* Whose name it is, with letters of the next one between them. */
        function title(b, t, calm) {
            const s = b.wake, q = s?.now, plain = v => v.toUpperCase().replace(/’/g, "'"); if (!q) return {text: s?.next ? ' ' : 'KALEIDOVOID'}; const mine = plain(q.name), other = s.next ? plain(s.next.name) : '', p = s.next ? s.next.ahead / s.lead : 0;
            return {text: [...mine].map((c, i) => other && hash(i, s.n) < p ? other[i] || ' ' : !calm && hash(i, q.n) < .14 ? "#*?/+"[floor(hash(q.n, i) * 5)] : c).join(''), dy: i => calm ? 0 : hash(i, q.n + 2) < .2 ? hash(q.n, i) < .5 ? -2 : 2 : 0};
        }
        return {draw, shard, title, prepare};
    }
    return {create, PLAIN};
});

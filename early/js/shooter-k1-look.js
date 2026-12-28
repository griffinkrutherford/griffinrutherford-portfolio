/*
 * What the rules of pack K1 look like on the screen: bubbles with what they carry, and the surface of the water.
 * Whole pixels only; pieces are cut once.
 */
(function () {
    'use strict';
    const {sin, cos, round, floor, abs, hypot, max, min, PI} = Math, TAU = PI * 2, K = '#07040f', W = 180;
    const cut = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ink = fn(i - w / 2 + .5, j - h / 2 + .5); if (ink) { x.fillStyle = ink; x.fillRect(i, j, 1, 1); } } return c; };

    /* ---------- The Deep End ---------- */

    const skins = new Map();
    /* A clear ball: a bright rim with a dark line on both sides, a window in it, and light from below. */
    function skin(r, gold) {
        const key = r * 2 + (gold ? 1 : 0); let made = skins.get(key); if (made) return made;
        const rim = gold ? '#ffe066' : '#c8f4ff', side = r * 2 + 4;
        made = cut(side, side, (x, y) => {
            const d = hypot(x, y); if (d > r + 1.4) return null; if (d > r + .4) return K; if (d > r - .8) return rim; if (d > r - 1.7) return y > r * .3 ? '#5cc4e4' : K;
            if (hypot(x + r * .42, y + r * .46) < r * .24) return '#ffffff'; if (y > r * .45 && d > r - 3.2 && (round(x + 40) & 1)) return '#5cc4e4'; return null;
        });
        skins.set(key, made); return made;
    }
    function bubbles(ctx, g, time, calm) {
        for (const b of g.bubbles) {
            if (!b.on) continue;
            const r = round(b.r + (calm ? 0 : b.hit)), art = skin(r, b.n >= 8), x = round(b.x), y = round(b.y);
            for (let i = 0; i < b.n; i++) { const a = i * 2.4 + (calm ? 0 : time * 1.6 + b.seed), q = 1.5 + (r - 5) * Math.sqrt(i / 8), px = round(x + cos(a) * q), py = round(y + sin(a) * q); ctx.fillStyle = K; ctx.fillRect(px - 2, py - 2, 4, 5); ctx.fillStyle = i & 1 ? '#ffffff' : '#a8fbff'; ctx.fillRect(px - 1, py - 1, 2, 3); }
            ctx.drawImage(art, x - art.width / 2, y - art.height / 2);
        }
    }
    /* Above the surface it is an ordinary evening in an ordinary hall, and dry. */
    function surface(ctx, g, time, calm) {
        const y = g.waterline; if (y < -6) return;
        window.ShooterPixels.veil(ctx, '#241410', .5, 0, 0, W, max(0, round(y)));
        for (let x = 0; x < W; x += 3) { const up = round(y + (calm ? 0 : 1.6 * sin(x * .11 + time * 2) + sin(x * .27 - time * 1.3))); ctx.fillStyle = K; ctx.fillRect(x, up - 1, 3, 4); ctx.fillStyle = '#c8f4ff'; ctx.fillRect(x, up, 3, 1); ctx.fillStyle = '#3c94b4'; ctx.fillRect(x, up + 1, 3, 1); }
    }

    /* ---------- Loose Ends ---------- */

    /* A thread between two places, sagging, two pixels thick with a dark edge; `ply` turns the light on it. */
    function thread(ctx, x0, y0, x1, y1, sag, light, ply, dim = '#f0cdb0') {
        const n = max(2, floor(hypot(x1 - x0, y1 - y0) / 2)); if (n > 140) return;
        for (let pass = 0; pass < 2; pass++) { if (!pass) ctx.fillStyle = K; for (let i = 0; i <= n; i++) { const k = i / n, x = round(x0 + (x1 - x0) * k), y = round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)); if (pass) { ctx.fillStyle = (i + ply & 3) < 2 ? light : dim; ctx.fillRect(x, y, 2, 2); } else ctx.fillRect(x - 1, y - 1, 4, 4); } }
    }
    const TASSEL = ['...KKK...', '..KEEEK..', '..KEEEK..', '.KKWWWKK.', '.KEEEEEK.', 'KEEWEWEEK', 'KEWEEEWEK', 'KEKEKEKEK', 'KEKEKEKEK', '.K.K.K.K.'];
    let tassel = null; const trail = new Float32Array(64); let head = 0, seen = -1;
    function yarn(ctx, g, time, calm) {
        const {yarn} = g, {threads} = yarn; tassel = tassel || cut(9, 10, (x, y) => ({K, E: '#ffd257', W: '#ffffff'})[TASSEL[y + 4.5]?.[x + 4]]);
        for (let k = 0; k < threads.length; k++) {
            const t = threads[k]; if (!t.on) continue; let before = null;
            for (let i = 0; i < t.n; i++) { if (t.who[i] < 0) continue; const e = g.enemies[t.who[i]]; if (!e.state) continue; if (before && hypot(e.x - before.x, e.y - before.y) < 130) thread(ctx, before.x, before.y, e.x, e.y, 5, '#74546c', i, '#684c60'); before = e; }
            if (!before) continue;
            if (yarn.held === k) thread(ctx, before.x, before.y, g.ship.x, g.ship.y - 6, 12 * max(0, 1 - yarn.pull / 12), '#f0cdb0', 0);
            else ctx.drawImage(tassel, round(before.x) + 6 + (calm ? 0 : round(1.5 * sin(time * 7 + k))), round(before.y) + 4);
        }
    }
    /* What has been pulled out is knitted again, behind the ship. */
    function scarf(ctx, g, time) {
        const {ship, yarn} = g, now = floor(time * 30); if (now !== seen) { seen = now; head = head + 1 & 31; trail[head * 2] = ship.x; trail[head * 2 + 1] = ship.y; }
        if (!yarn.scarf || ship.dead > 0 || ship.taken > 0) return;
        for (let i = min(24, yarn.scarf); i > 0; i--) { const at = (head - (i >> 1) + 32 & 31) * 2, x = round(trail[at] || ship.x), y = round(ship.y + 7 + i * 1.6); ctx.fillStyle = K; ctx.fillRect(x - 3, y - 1, 7, 4); ctx.fillStyle = (i >> 1) % 3 ? '#e84c50' : '#fff4e0'; ctx.fillRect(x - 2, y, 5, 2); }
    }

    /* ---------- Paper Weather ---------- */

    /* The back of the page: somebody has nearly finished the crossword. */
    let back = null;
    const underside = () => back || (back = cut(W, 64, (x, y) => {
        const X = x + 90 | 0, Y = y + 32 | 0, cx = X / 12 | 0, cy = Y / 12 | 0, u = X % 12, v = Y % 12; if (cx > 9) { const line = Y % 5 === 1 && X > 124 && X < 176 - (Y * 7 % 23); return line ? '#3a3648' : '#4c4658'; }
        if (u === 0 || v === 0) return '#1c1828'; if ((cx * 5 + cy * 3 + (cx * cy) % 4) % 5 === 0) return '#1c1828'; const mark = (cx * 7 + cy * 11) % 6; if (mark > 3) return '#585268';
        const a = u - 6, b = v - 6; return [abs(a) < 3 && (b === -3 || b === 3 || abs(a) === 2 && abs(b) < 4), abs(b) < 4 && (a === 0 || b === -3 && abs(a) < 3), abs(b) < 4 && (a === -2 || b === 3 && a < 3 && a > -3), abs(b) < 4 && abs(a) === 2 || b === 0 && abs(a) < 2][mark] ? '#1c1e4c' : '#585268';
    }));
    function creases(ctx, g) {
        const {page} = g; if (page.warn <= 0) return;
        const set = page.warn > .77; // while the creases travel with the ship they show only near the edges, and the stitches stand still: two bright lines across the page, running and wandering, flickered
        for (const [y, side] of [[round(page.top), 1], [round(page.bottom), -1]]) {
            for (let x = 0; x < W; x += 8) { if (!set && x > 40 && x < W - 48) continue; ctx.fillStyle = K; ctx.fillRect(x - 1, y - 1, set ? 9 : 6, 3); ctx.fillStyle = set ? '#f4ecd8' : '#ffd257'; ctx.fillRect(x, y, set ? 8 : 4, 1); }
            for (let i = 0; i < 5; i++) for (const x of [2 + i, W - 3 - i]) { ctx.fillStyle = K; ctx.fillRect(x - 1, y + side * (3 + i) - 1, 3, 3); } // arrows at both ends: this goes to that
            for (let i = 0; i < 5; i++) { ctx.fillStyle = '#ffd257'; const n = 5 - i; ctx.fillRect(2, y + side * (3 + i), n, 1); ctx.fillRect(W - 2 - n, y + side * (3 + i), n, 1); }
        }
    }
    /* The finished picture is folded: what is above the upper crease comes down to the lower one, and the back of the page shows. */
    function folded(ctx, g) { // shut and open in one step: a picture that slides under itself passes every point with several edges, and that flickered
        const {page} = g; if (page.shut <= 0 || !page.folded) return;
        const tall = round(page.bottom - page.top), top = round(page.top); if (tall < 1 || top < 1) return;
        ctx.drawImage(ctx.canvas, 0, 0, W, top, 0, tall, W, top); ctx.drawImage(underside(), 0, 64 - tall, W, tall, 0, 0, W, tall);
        ctx.fillStyle = K; ctx.fillRect(0, tall - 1, W, 2); ctx.fillRect(0, top + tall, W, 2); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(0, top + tall - 1, W, 1); ctx.fillRect(0, tall - 2, W, 1);
        window.ShooterPixels.veil(ctx, '#05030c', .5, 0, top + tall + 2, W, 4);
    }

    window.ShooterK1Look = {
        last(ctx, g) { if (g.rules.fold) { creases(ctx, g); folded(ctx, g); } },
        under(ctx, g, time, calm) { if (g.rules.water) surface(ctx, g, time, calm); if (g.rules.yarn) yarn(ctx, g, time, calm); if (g.world.id === 'k1b') scarf(ctx, g, time); },
        over(ctx, g, time, calm) { if (g.rules.water) bubbles(ctx, g, time, calm); }
    };
})();

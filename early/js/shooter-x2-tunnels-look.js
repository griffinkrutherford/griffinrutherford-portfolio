/*
 * The picture of shooter-x2-tunnels.js. The walls are those of the bonus levels' wormholes (shooter-journey.js); the next length opens in the middle of the last one.
 * In front of all of them hangs what one shoots at: the last flower of the pattern, and the one thing in it that no mirror repeats.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-bullets.js')); else root.ShooterX2TunnelsLook = make(root.ShooterBullets);
})(typeof self !== 'undefined' ? self : this, function (bullets) {
    'use strict';
    const {sin, cos, abs, min, max, floor, round, hypot, atan2, sqrt, PI} = Math, TAU = PI * 2, W = 180, H = 270, K = '#05030a', PINK = '#ff5c8c', PALE = '#e8ecff', {shape, tint} = bullets;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, smooth = v => (v = clamp(v)) * v * (3 - 2 * v);
    /* 1 the dark, 2 the color, 3 the light. Each is what its wall is made of. */
    shape('x2 lantern', 'big', {size: 15, frames: 2, ink(x, y, f) { const w = 4.6 * sqrt(max(0, 1 - (y / 5) ** 2)), ax = abs(x - (y > 5 ? f * .8 - .4 : 0)); return abs(y) > 5.4 ? ax < .8 && y > 0 && y < 7 ? 3 : 0 : abs(y) > 4.3 ? ax < 2.2 ? 1 : 0 : ax > w ? 0 : abs(y) % 2.6 > 1.9 ? 1 : ax < w * .45 ? 3 : 2; }});
    shape('x2 candy', 'round', {size: 13, frames: 4, ink(x, y, f) { const r = hypot(x, y), a = atan2(y, x) + r * .7 + f * TAU / 12; return r > 4.7 ? 0 : r < 1 ? 3 : ((a / TAU * 3 % 1) + 1) % 1 < .5 ? 3 : 2; }});
    shape('x2 bubble', 'ring', {size: 13, frames: 2, ink(x, y, f) { const r = hypot(x, y * (f ? 1.08 : .96)); return r > 5 ? 0 : hypot(x + 1.8, y + 1.8) < 1.3 ? 3 : r > 3.5 ? 2 : 1; }});
    shape('x2 leaded', 'long', {size: 15, core: .5, ink(x, y) { const u = x < 0 ? -x / 4 : x / 6.4, v = abs(y) / 3.4; return u + v > 1 ? 0 : abs(y) < .6 ? 1 : y < 0 ? 3 : 2; }});
    shape('x2 spark', 'round', {size: 13, frames: 2, ink(x, y, f) { const r = hypot(x, y), a = atan2(y, x) + f * PI / 8, edge = 2.2 + 3.2 * max(0, cos(a * 4)) ** 3; return r > edge ? 0 : r < 1.8 ? 3 : 2; }});
    const KIND = {lanterns: ['lantern', ['#ffc850', '#ff8ab8', '#78dcff']], candy: ['candy', ['#ff5a9c', '#48d8b4', '#a878ff']], coral: ['bubble', ['#78ece0', '#ffa07c', '#c89cff']], panes: ['leaded', ['#ff6a80', '#ffd048', '#58d890', '#64b4ff', '#c884ff']], rockets: ['spark', ['#ff7a9c', '#ffd060', '#70e8b8', '#7cc0ff', '#dc90ff']]};

    function create({worn}, F, {snow = null, peep = null} = {}) {
        const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
        let places = null, sheet = null, image = null, pixels = null, lens = null, flower = null, dug = 0, fight = null, from = -1, now = -1;
        const place = n => (places ||= F.WALLS.map(id => window.ShooterJourney.place(id)))[n];
        /* The walls of one length after the other, a few milliseconds of them each time. True: all done. */
        function prepare() { if (dug >= F.WALLS.length) return true; if (place(dug).ready(canvas)) dug++; return dug >= F.WALLS.length; }
        /* On the highest difficulty gold is lime there and pink is mint, like light over ice. Nothing in it may become a pure red, which would flash as it goes by. The glass is a little darker in both: it has the most edges. */
        function walls(ctx, n, t, calm, ship, open) {
            if (!sheet) { sheet = canvas(W, H); image = sheet.getContext('2d').createImageData(W, H); pixels = new Uint32Array(image.data.buffer); }
            place(n).paint(pixels, t, 1, {beat: t * 1.6, calm, ship, open}); const cold = worn(), glass = F.ACTS[n].id === 'panes';
            if (cold) for (let i = 0; i < pixels.length; i++) { const v = pixels[i], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; pixels[i] = v & 0xff000000 | max(b, g * 102 >> 8) << 16 | r << 8 | g + b >> 1; }
            if (glass) for (let i = 0; i < pixels.length; i++) { const v = pixels[i]; pixels[i] = v & 0xff000000 | (v >>> 1 & 0x7f7f7f) + (v >>> 3 & 0x1f1f1f); }
            sheet.getContext('2d').putImageData(image, 0, 0); ctx.drawImage(sheet, 0, 0);
        }
        function middle(ctx, b, t, calm) {
            const cold = worn(), hurt = b.hurt > .5 && !calm; flower ||= [0, 1].map(cool => Array.from({length: 8}, (_, f) => { const size = 45, c = canvas(size, size), g = c.getContext('2d'), INK = cool ? ['#141c34', '#3c5484', '#88a8d8', '#dcecff'] : ['#34101c', '#8c3454', '#e08464', '#ffe4a8'];
                for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x - 22, v = y - 22, r = hypot(u, v), a = atan2(v, u) + f / 8 * TAU / 8, k = abs(((a / TAU * 8 % 1) + 1) % 1 - .5) * 2, edge = 20 - 8 * k ** 1.6; if (r > edge + 1.2 || r < 7) continue; const inner = 13 - 5 * (1 - k);
                    g.fillStyle = r > edge ? K : r > edge - 1.3 ? INK[2] : k > .9 ? K : r < 8.4 ? INK[3] : r < inner ? INK[(k * 3 | 0) & 1 ? 1 : 0] : INK[k < .3 ? 2 : 1]; g.fillRect(x, y, 1, 1); } return c; }));
            const c = flower[cold ? 1 : 0][calm ? 0 : floor(t * 3) & 7], jolt = hurt ? 1 : 0; ctx.drawImage(c, F.X - 22 + jolt, F.Y - 22); ctx.fillStyle = K; for (let y = -7; y <= 7; y++) { const w = round(sqrt(max(0, 52 - y * y))); ctx.fillRect(F.X - w, F.Y + y, w * 2 + 1, 1); }
            const look = peep?.(); if (!look) return; const S = 25; if (!lens) { const c = canvas(S, S), image = c.getContext('2d').createImageData(S, S); lens = {c, image, px: new Uint32Array(image.data.buffer)}; }
            look(lens.px, S, {t: b.t, r: 5, x: F.X, y: F.Y, ship: {x: b.ship ?? 90, y: 236}, light: .9, lids: true}); lens.c.getContext('2d').putImageData(lens.image, 0, 0); ctx.drawImage(lens.c, F.X - 12, F.Y - 12);
        }
        /* Where something will come from: a ring of dots that closes, and stands still for whoever wants less movement. */
        function marks(ctx, s, calm) {
            for (const o of s.marks) { const k = clamp(o.t / F.WARN), r = calm ? 6 : 13 - 7 * k, n = o.side ? 8 : 12; ctx.fillStyle = k > .7 ? '#ffffff' : PINK; for (let i = 0; i < n; i++) { const a = i / n * TAU; ctx.fillRect(round(o.x + cos(a) * r) - 1, round(o.y + sin(a) * r) - 1, 2, 2); } ctx.fillStyle = PALE; ctx.fillRect(round(o.x) - 1, round(o.y) - 1, 2, 2); }
        }
        function draw(ctx, b, t, calm) {
            const s = b.wake, ship = b.ship ?? 90; if (!s) { ctx.fillStyle = K; ctx.fillRect(0, 0, W, H); return; } while (!prepare());
            if (fight !== s) { fight = s; from = -1; now = b.phase; } if (b.phase !== now) { from = now; now = b.phase; }
            const into = s.age - s.since, k = smooth(into / 1.9), first = b.entering > 0 || from < 0 && into < 1.9;
            if (from >= 0 && k < 1) { walls(ctx, from, t, calm, ship, 1); if (calm) { const under = canvas(W, H); walls(under.getContext('2d'), now, t, calm, ship, 1); window.ShooterPixels.fade(ctx, under, 0, 0, k); } else walls(ctx, now, t, calm, ship, max(.02, k)); }
            else { if (first) { ctx.fillStyle = K; ctx.fillRect(0, 0, W, H); } walls(ctx, now, t, calm, ship, first && !calm ? max(.02, k) : 1); }
            middle(ctx, b, t, calm); marks(ctx, s, calm);
            if (s.end > .3 && snow) window.ShooterPixels.fade(ctx, snow()[floor(t * (calm ? 2 : 10)) % 6], 0, 0, smooth((s.end - .3) / 2)); // the pattern becomes the snow of a set
        }
        function shard(ctx, q) { const [name, run] = KIND[q.from] || KIND.panes, go = atan2(q.vy, q.vx); bullets.draw(ctx, `x2 ${name}`, tint(run, (q.order * 7 % run.length + .5) / run.length), q.x, q.y, name === 'leaded' ? go : 0, name === 'candy' ? q.t * 6 : q.t * 3); }
        function bar(ctx, part) {
            ctx.fillStyle = K; ctx.fillRect(0, 0, W, 27); ctx.fillStyle = '#231d3a'; ctx.fillRect(0, 27, W, 1); ctx.fillStyle = '#3c3854'; ctx.fillRect(18, 4, 144, 2); ctx.fillStyle = PINK; ctx.fillRect(18, 4, round(144 * clamp(part)), 2);
            [...'KALEIDO VOID'].forEach((c, i) => { if (c !== ' ') window.ShooterLetters.write(ctx, c, 30 + i * 11, 13, PALE, {size: 2, edge: K}); });
        }
        return {draw, prepare, shard, bar};
    }
    return {create, KIND};
});

/*
 * The fighters at the ship's side, drawn. A captured one is still the creature it was, with a bright line round it instead of a dark
 * one. A fused one is made of both: the upper half of the first and the lower half of the second, inside a golden line.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterSquadLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const DARK = '#07040f', OURS = '#5ff2ff', FUSED = '#ffd93d', {round, cos, sin, min} = Math;
    /* The rows of a fighter as colors, '' for nothing. */
    function rows(id, frame, sprites, families) {
        const [a, b = a] = id.split('+'), [top, low] = [a, b].map(k => sprites[families[k].look]), line = id.includes('+') ? FUSED : OURS;
        const from = s => s.frames[frame % s.frames.length].map(row => [...row].map(k => k === '.' ? '' : s.palette[k] || '#ffffff'));
        const upper = from(top), lower = from(low), half = upper.length >> 1, all = upper.map((row, y) => y < half ? row : lower[y]);
        const empty = (x, y) => !all[y]?.[x], dark = colour => [1, 3, 5].reduce((sum, i) => sum + parseInt(colour.slice(i, i + 2), 16), 0) < 190;
        return all.map((row, y) => row.map((colour, x) => colour && dark(colour) && (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)) ? line : colour));
    }
    function create(makeCanvas, sprites, families) {
        const cut = new Map();
        function picture(id, frame = 0) {
            const key = id + frame; let c = cut.get(key); if (c) return c;
            const all = rows(id, frame, sprites, families); c = makeCanvas(all[0].length, all.length); const ctx = c.getContext('2d');
            all.forEach((row, y) => row.forEach((colour, x) => { if (colour) { ctx.fillStyle = colour; ctx.fillRect(x, y, 1, 1); } }));
            cut.set(key, c);
            return c;
        }
        const dots = (ctx, x, y, r, n, turn, colour) => { ctx.fillStyle = colour; for (let k = 0; k < n; k++) ctx.fillRect(round(x + cos(k / n * 6.2832 + turn) * r), round(y + sin(k / n * 6.2832 + turn) * r), 1, 1); };
        return {
            picture,
            frame: (time, calm) => calm ? 0 : Math.floor(time * 4) & 1,
            /* The covers: a bar that is there, or the two ends of one that is coming back. */
            plates(ctx, g) {
                if (g.ship.dead > 0) return;
                for (const o of g.plates) if (o.on) {
                    const x = round(o.x), y = round(o.y);
                    ctx.fillStyle = DARK; ctx.fillRect(x - 6, y - 2, 13, 4); ctx.fillStyle = o.rest > 0 ? '#7a4a5a' : '#ffb0a0';
                    if (o.rest > 0) { ctx.fillRect(x - 5, y - 1, 2, 2); ctx.fillRect(x + 4, y - 1, 2, 2); } else { ctx.fillRect(x - 5, y - 1, 11, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 5, y - 1, 11, 1); }
                }
            },
            /* A fighter on its way: to the ship, waiting for a place, or knocked loose. The ring closes as its time runs out. */
            strays(ctx, g, time, calm, own) {
                for (const s of g.strays) if (s.on) {
                    const c = s.kind === 'own' ? own : picture(s.kind, 0);
                    ctx.drawImage(c, round(s.x - c.width / 2), round(s.y - c.height / 2));
                    if (s.loose || s.waits) dots(ctx, s.x, s.y, 11 + 9 * (1 - min(1, s.t / (s.loose ? 5.5 : 9))), 14, calm ? 0 : time * 1.5, s.loose ? '#ffffff' : FUSED);
                }
            },
            /* Above a captor: what it holds, on a line. */
            held(ctx, e, time, calm) {
                const y = round(e.y) - 17, x = round(e.x + (calm ? 0 : 1.5 * sin(time * 3 + e.n))), c = picture(e.cargo, 0);
                ctx.fillStyle = OURS; for (let k = 0; k < 4; k++) ctx.fillRect(x, y + 6 + k * 2, 1, 1);
                ctx.drawImage(c, x - (c.width >> 1), y - (c.height >> 1)); dots(ctx, x, y, 12, 12, calm ? 0 : time, '#ffffff');
            }
        };
    }
    return {create, rows};
});

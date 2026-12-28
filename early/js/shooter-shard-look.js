/*
 * The shard of The Choir: a tall splinter of a mirror. It costs no ship; whoever touches it steers the wrong way round for three seconds.
 * The rule is in shooter-core.js (passing), when it comes in shooter-bosses.js. Here: the splinter, the glint in the mouth it will come from, and the sign on the ship.
 */
(function () {
    'use strict';
    const {sin, cos, abs, max, min, round, floor, PI} = Math, INK = '#07040f', WHITE = '#ffffff', GOLD = '#ffd93d', GLASS = ['#f4fbff', '#b9d8f2', '#7f9fd0', '#4a5a9a'];
    /* Half a turn in sixteen pictures would flicker; it only sways, so three do. W: the bright slanted edge, a b c: glass from light to dark, g: the silver behind it, seen from the side. */
    const ROWS = ['.....W...', '....WWa..', '....Waa..', '...WWaab.', '...Waabb.', '..WWabbb.', '..Waabbcg', '.WWaWbccg', '.WaaWbccg', 'WWaWabccg', 'WaaWabcg.', 'WaWaabcg.', '.aWabccg.', '.aaabcg..', '..aabcg..', '..abcg...', '...bcg...', '...bg....', '....g....'];
    let pics = null;
    function paint(makeCanvas) {
        const of = {W: WHITE, a: GLASS[0], b: GLASS[1], c: GLASS[2], g: GLASS[3]};
        return [-1, 0, 1].map(lean => {
            const w = 15, h = ROWS.length + 2, c = makeCanvas(w, h), ctx = c.getContext('2d'), cells = [];
            ROWS.forEach((row, y) => [...row].forEach((k, x) => { if (k !== '.') cells.push([x + 3 + round(lean * (9 - y) / 6), y + 1, of[k]]); }));
            ctx.fillStyle = INK; for (const [x, y] of cells) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
            for (const [x, y, ink] of cells) { ctx.fillStyle = ink; ctx.fillRect(x, y, 1, 1); }
            return c;
        });
    }
    const box = (ctx, ink, x, y, w, h) => { ctx.fillStyle = ink; ctx.fillRect(round(x), round(y), w, h); };
    /* Four points and a slanted line: light on glass. */
    function glint(ctx, x, y, r) { const n = round(r); for (let i = -n; i <= n; i++) { const q = abs(i) < n * .4 ? WHITE : GLASS[1]; box(ctx, q, x + i, y, 1, 1); box(ctx, q, x, y + i, 1, 1); } if (n > 3) box(ctx, WHITE, x - 1, y - 1, 3, 3); }

    function draw(ctx, g, t, calm, makeCanvas) {
        const {boss, ship} = g, told = boss.on && !boss.dying && boss.s?.glint;
        if (told) { const k = 1 - told.t, x = boss.x + told.x, y = boss.y + told.y; glint(ctx, x, y, 2 + k * 7); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, r = (1 - k) * 16 + 4; box(ctx, GLASS[1], x + cos(a) * r, y + sin(a) * r, 1, 2); } }
        for (const b of g.bullets) if (b.on && b.kind === 'shard') {
            pics = pics || paint(makeCanvas); const sway = calm ? 1 : round(1 + .8 * sin(b.t * 2.2)), pic = pics[sway]; ctx.drawImage(pic, round(b.x) - 7, round(b.y) - 10);
            const run = floor(b.t * 14) % 26; if (!calm && run < 14) box(ctx, WHITE, b.x + 3 - run * .3, b.y - 8 + run, 2, 1); // the light that runs down it
        }
        if (g.mirrored && ship.dead <= 0) sign(ctx, g, t, calm);
    }
    /* On both sides an arrow that points the way the ship will really go when it is steered to the other: they cross. Under it, the time that is left. */
    function sign(ctx, g, t, calm) {
        const {ship} = g, x = round(ship.x), y = round(ship.y), left = max(0, g.mirrorLeft), out = 19 + (ship.ships > 1 ? 15 : 0), step = calm ? 0 : floor(t * 6) % 3;
        for (const side of [-1, 1]) {
            const at = x + side * (out - step); // dark first, one pixel larger, then gold
            for (const [ink, o] of [[INK, 1], [GOLD, 0]]) { for (let i = 0; i < 4; i++) box(ctx, ink, at - side * (3 - i) - o, y - i - o, 1 + 2 * o, 1 + i * 2 + 2 * o); box(ctx, ink, (side > 0 ? at + 1 : at - 3) - o, y - o, 3 + 2 * o, 1 + 2 * o); }
            for (let i = 0; i < 8; i++) box(ctx, i < 3 ? WHITE : GLASS[1], x + side * (out + 8) - (i - 4 >> 1), y - 8 + i * 2, 1, 2); // a frame of glass
        }
        const wide = round(24 * min(1, left / 3)); box(ctx, INK, x - 13, y + 17, 26, 4); box(ctx, GOLD, x - 12, y + 18, wide, 2);
    }
    window.ShooterShardLook = {draw};
})();

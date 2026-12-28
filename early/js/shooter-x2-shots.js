/*
 * What Kaleidovoid throws, cut out of its own picture: each of its twelve attacks has a shape and a run of colors that no other one has.
 * Along a pattern the color travels, so that all its shots together are one figure. LIGHT is only light: hollow, and it does nothing.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-bullets.js')); else root.ShooterX2Shots = make(root.ShooterBullets);
})(typeof self !== 'undefined' ? self : this, function (bullets) {
    'use strict';
    const {sin, cos, abs, max, min, floor, round, hypot, atan2, sqrt, PI} = Math, TAU = PI * 2, {shape, tint} = bullets;
    const six = (x, y) => max(abs(y), abs(x) * .866 + abs(y) * .5), long = 'long', round_ = 'round';

    shape('x2 petal', long, {size: 13, ink(x, y) { const w = 3.2 * sqrt(max(0, 1 - (x / 6) ** 2)) * (1 - x * .06); return abs(x) > 6 || abs(y) > w ? 0 : abs(y) < .6 && x > -3 ? 3 : y < -1 && x < 3 ? 3 : abs(y) > w - 1 ? 1 : 2; }});
    shape('x2 bead', long, {size: 15, core: .5, ink: (x, y) => abs(x) + abs(y) < 1.6 ? 3 : abs(x) + abs(y) * 1.3 < 4.6 ? (y < 0 ? 3 : 2) : x < -2 && x > -7 && abs(y) < .6 && floor(x) & 1 ? 1 : 0}); // on a thread
    /* Folded once. A wall of them is one bright band in slow steps of color: seams, rims or strong folds in it would flicker as it sinks (tests/shooter-flash.browser.cjs). */
    shape('x2 pane', 'plate', {size: 9, bare: true, core: .12, ink: (x, y) => abs(x) > 4.6 || abs(y) > 4.6 ? 0 : x + y < 0 ? 3 : 2});
    const under = (ctx, q, K) => { const tall = q.hue === K.PANE ? 5 : q.hue === K.BEAD ? 7 : 0; if (tall) { ctx.fillStyle = '#0a0514'; ctx.fillRect(round(q.x) - 5, round(q.y) - tall, 11, tall * 2 + 1); } };
    shape('x2 light', round_, {size: 11, ink: () => 0});
    shape('x2 joint', 'big', {size: 15, ink: (x, y) => abs(x) > 4.6 || abs(y) > 6.6 ? 0 : x < -1.5 && x > -3.6 ? 3 : abs(x) > 3.6 ? 1 : 2}); // no gap between two of them: a finger that slides must not flicker
    shape('x2 nail', 'big', {size: 15, ink: (x, y) => abs(x) > 4.6 || y < -6 || y > 7 - x * x * .17 ? 0 : y > 1 && y < 3 ? 1 : y >= 3 ? 3 : abs(x) > 3.6 ? 1 : 2}); // the closed tip of a striped glove;
    shape('x2 eye', long, {size: 17, core: .5, frames: 6, ink(x, y, f) { const open = [1, 1, .9, .45, .15, .6][f], h = 4.2 * sqrt(max(0, 1 - (x / 7.4) ** 2)), d = hypot(x - 1, y); return abs(x) > 7.4 || abs(y) > h ? 0 : abs(y) > h * open - .4 ? 2 : d < 1.2 ? 3 : d < 2.6 ? 1 : 3; }}); // it blinks
    shape('x2 fold', long, {size: 15, ink(x, y) { const v = x + abs(y) * 1.25; return abs(y) > 4.6 ? 0 : v < 5 && v > 2.2 ? 3 : v < -.6 && v > -3 ? 2 : 0; }}); // two folded corners, one after the other
    for (const side of [-1, 1]) shape(`x2 splinter ${side}`, long, {size: 17, core: .55, ink(x, y) { y *= side; const thin = 1 - max(0, x) / 9; return x < -5.5 || x > 8 || y < -2.8 * thin * (x < -3 ? (x + 5.5) / 2.5 : 1) || y > 1.9 * thin ? 0 : y < -.4 ? 3 : abs(y) < .6 ? 1 : 2; }});
    shape('x2 ribbon', long, {size: 17, frames: 4, ink(x, y, f) { const w = 1.5 * sin(x * .75 + f * PI / 2), d = abs(y - w); return abs(x) > 7 || d > 1.7 ? 0 : cos(x * .75 + f * PI / 2) > .2 ? d < .8 ? 3 : 2 : 1; }}); // it turns over
    shape('x2 rings', 'ring', {size: 15, bare: true, ink: (x, y) => abs(x) > 4.6 || abs(y) > 6.6 ? 0 : x < -2.4 ? 3 : 2}); // links of a chain: close together they are one band with a dark edge only round the whole, for the same reason as the panes
    for (const z of [2, 3, 4]) shape(`x2 spore ${z}`, round_, {size: z * 2 + 9, frames: 2, ink(x, y, f) { const r = hypot(x, y), a = atan2(y, x) + f * .39; return r < z * .5 ? 3 : r < z + .9 ? hypot(x + z * .4, y + z * .4) < 1.1 ? 3 : r > z ? 2 : 1 : r < z + 2.6 && cos(a * 8) > .72 ? 2 : 0; }});
    shape('x2 hexagon', 'big', {size: 13, frames: 2, ink(x, y, f) { const d = six(x, y), a = ((atan2(y, x) + TAU) % (PI / 3)), seam = f && min(a, PI / 3 - a) * hypot(x, y) < .5; return d > 5 ? 0 : hypot(x, y) < 1.4 ? 3 : seam ? 1 : d > 3.6 ? 3 : floor((atan2(y, x) + PI) / (PI / 3)) & 1 ? 2 : 1; }}); // six triangles
    const RUN = {petal: ['#ff7ab0', '#ffa06a', '#ffe08a'], warp: ['#ffc21a', '#ff861c'], weft: ['#c07aff', '#8c50ff'], pane: ['#ff8a5c', '#ffcf5c', '#ff86c0'], hand: ['#c8b8f0', '#fff2d0'], iris: ['#ffc21a', '#ff48b8', '#cfe424', '#ff861c', '#b060ff', '#5a48f0'], fold: ['#c89cff', '#ff9ae0'], glass: ['#ff48b8', '#b97aff', '#ffb01a', '#4a48f0', '#c4e020'], ribbon: ['#ffe27a', '#ff8a6a', '#e07cff'], rings: ['#ffb45c', '#ff78a8', '#b080ff'], spore: ['#c0a0ff', '#ffb8a0'], hexagon: ['#ffd06a', '#ff8a80', '#c47cff']};
    const wave = v => (sin(v) + 1) / 2;

    /* Which picture a shot has; K: what it is (b.hue), from shooter-x2-attacks.js. False if it is not one of these. */
    function draw(ctx, q, K, t) {
        const go = atan2(q.vy, q.vx), one = (name, color, a = go, frame = 0) => { bullets.draw(ctx, `x2 ${name}`, color, q.x, q.y, a, frame); return true; }, to = (name, run, k, a, frame) => one(name, tint(RUN[run], k), a, frame);
        switch (q.hue) {
            case K.PETAL: return to('petal', 'petal', wave(go * 3));
            case K.DOT: return to('bead', q.vx > 0 ? 'warp' : 'weft', q.order & 1); // two sets of threads
            case K.PANE: return to('pane', 'pane', q.u / 4, 0);
            case K.LIGHT: { ctx.fillStyle = '#7c86b8'; const x0 = round(q.x) - 4, y0 = round(q.y) - 4; for (let y = y0 + (y0 & 1); y < y0 + 9; y += 2) for (let x = x0 + (x0 & 1); x < x0 + 9; x += 2) if (!(x + y & 3)) ctx.fillRect(x, y, 1, 1); return true; } // its dots stand still while the pane slides over them: moving along they would flicker
            case K.JOINT: return to('joint', 'hand', 1 - q.y / 270, 0); case K.NAIL: return to('nail', 'hand', 1 - q.y / 270, 0);
            case K.NEEDLE: return one('eye', RUN.iris[q.u], go, q.t * 9); case K.ECHO: return to('fold', 'fold', q.y / 270);
            case K.SHARD: return one(`splinter ${q.order & 1 ? 1 : -1}`, RUN.glass[q.order % 5], q.a);
            case K.BOLT: return to('ribbon', 'ribbon', min(1, q.t / 1.6), go, q.t * 12);
            case K.BEAD: return to('rings', 'rings', wave(q.y * .03 - t), 0);
            case K.BUBBLE: { const z = max(2, min(4, round(q.size))); return to(`spore ${z}`, 'spore', q.x / 180, 0, q.t * 2); }
            case K.LINK: return to('hexagon', 'hexagon', (q.u - 24) / 153, 0, q.t * 2);
        }
        return false;
    }
    return {draw, under, RUN};
});

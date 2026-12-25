/*
 * The green light round everything that helps, the same in both games: a capsule with two rings, and light round it that swells and
 * fades once in two seconds. Green means "take it" and nothing else does, so every power-up is drawn through around().
 * It also reads without color: nothing else is round, dark inside and has a second ring of dashes that turns.
 * The dots of the light lie still on the screen while it moves over them: dots that move along flicker (tests/shooter-flash.browser.cjs).
 * A dark line on both sides of the ring keeps it apart from a bright or a green ground. Whole pixels, each picture painted once.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeGlow = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, floor, round, max, hypot, atan2, PI} = Math, TAU = PI * 2;
    const RIM = '#8dffae', GLOW = '#2fe070', DARK = '#04160c', PULSE = 2, LEVELS = 4, TURNS = 6, DASHES = 8;
    const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // fades are thinned out, never half clear
    /* How bright it is now, 0 to 3, and how far the dashes have turned. With Reduce Motion they stand still, a little below the middle. */
    const level = (time, calm) => calm ? 1 : round((LEVELS - 1) * (.5 + .5 * sin(time * TAU / PULSE)));
    const turn = (time, calm) => calm ? 0 : floor(time * 5) % TURNS;
    /* The ring stands clear of the picture. `far`: how far the light reaches beyond it. */
    const radius = picture => max(6, Math.ceil(max(picture.width, picture.height) / 2) + 1);
    /* What is at x, y from the middle: a color or nothing. atX, atY: where the middle is on the screen, for the dots. */
    function ink(x, y, r, far, lit, turned, atX = 0, atY = 0) {
        const d = hypot(x, y);
        if (d < r - .5) return DARK;
        if (d < r + .5) return RIM;
        if (d < r + 1.5) return DARK;
        const part = ((atan2(y, x) / TAU + 1) * DASHES + turned / TURNS) % 1;
        if (d < r + 2.5) return part < .55 ? RIM : DARK;
        const k = (1 - (d - r - 2.5) / far) * (.4 + .2 * lit);
        return k > 0 && k * 16 > ORDER[(y + atY & 3) * 4 + (x + atX & 3)] + .5 ? GLOW : '';
    }
    function create(makeCanvas, far = 6) {
        const made = new Map();
        const paint = (key, r, m, pick) => {
            let c = made.get(key); if (c) return c; c = makeCanvas(m * 2 + 1, m * 2 + 1); const ctx = c.getContext('2d');
            for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const colour = (hypot(x, y) < r + 2.5) === pick.rings ? ink(x, y, r, far, pick.lit, pick.turned, pick.atX, pick.atY) : ''; if (colour) { ctx.fillStyle = colour; ctx.fillRect(x + m, y + m, 1, 1); } }
            made.set(key, c); return c;
        };
        /* Under the picture, with its middle at x, y. r: for a picture with an empty edge. */
        function around(ctx, picture, x, y, time, calm, r = radius(picture)) {
            const X = round(x), Y = round(y), lit = level(time, calm), turned = turn(time, calm), atX = X & 3, atY = Y & 3, m = r + 2 + far;
            ctx.drawImage(paint(`light ${r} ${lit} ${atX} ${atY}`, r, m, {rings: false, lit, turned: 0, atX, atY}), X - m, Y - m); ctx.drawImage(paint(`rings ${r} ${turned}`, r, r + 2, {rings: true, lit: 0, turned}), X - r - 2, Y - r - 2);
        }
        return {around};
    }
    return {create, ink, level, radius, RIM, GLOW, DARK, PULSE};
});

/*
 * The rule of Carry the One, played by shooter-core.js: a part of the picture is wrong. Pure logic, no allocation while a stage runs.
 * g.seam says which part: a rectangle in whole tiles of 8 pixels, x0 y0 (inside) to x1 y1 (outside). Whoever flies there is drawn in steps
 * (shooter-k5-look.js), and is still where it is, to within half a tile; nothing about being hit changes. A shot of the ship that has been
 * there loads as another one: wide, or through, or two. The hooks are those of shooter-k2-rules.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-powers.js')); else root.ShooterK5Rules = make(root.ShooterPowers);
})(typeof self !== 'undefined' ? self : this, function (Powers) {
    'use strict';
    const {cos, sin, floor, min, max, PI} = Math, W = 180, H = 270, HIGH = 272, TILE = 8, DOWN = PI / 2, UP = -DOWN;
    const LEFT = 80, RIGHT = 96, BAND = 96, TICK = .56, SLIDE = .14; // where a half ends or begins; how high the band is; seconds a tile of its way takes, and while the sides change
    /* What a shot can turn into. Never less than what it was. */
    const LOADED = [
        {...Powers.PLAIN, name: 'wide', look: 'gem', inks: ['#ffffff', '#ffc848', '#c04890'], big: 3, force: 1.35},
        {...Powers.PLAIN, name: 'through', look: 'comet', inks: ['#ffffff', '#7ce8ff', '#2c60c0'], tail: 5, pass: 3, force: 1.35},
        {...Powers.PLAIN, name: 'two', look: 'leaf', inks: ['#ffffff', '#90f070', '#208048'], force: .8}
    ].map(Object.freeze);
    const ON = .5, OFF = .34, TURN = 2.1, SWING = 15; // a parcel goes, and waits; how fast and how far two change places

    function board(g, {shoot, throwShot}) {
        const seam = g.seam = {on: false, mode: '', x0: RIGHT, x1: W, y0: 0, y1: H, aim: RIGHT, t: 0, loaded: 0};
        const inside = (x, y) => seam.on && x >= seam.x0 && x < seam.x1 && y >= seam.y0 && y < seam.y1; let turn = 0;
        const half = right => { seam.x0 = right ? RIGHT : 0; seam.x1 = right ? W : LEFT; seam.y0 = 0; seam.y1 = H; };
        return {
            inside,
            begin() { const mode = g.rules.seam || ''; Object.assign(seam, {on: !!mode, mode, t: 0}); g.place.seam = seam; half(mode !== 'left'); if (mode === 'band') { seam.x0 = 0; seam.x1 = W; seam.y0 = 0; seam.y1 = 0; } },
            step(dt) {
                if (!seam.on) return; seam.t += dt;
                if (seam.mode === 'band') { const top = floor(seam.t / TICK) * TILE % (HIGH + BAND) - BAND + TILE; seam.y0 = max(0, top); seam.y1 = max(0, min(H, top + BAND)); if (seam.y1 >= H - 2) seam.y1 = H; return; }
                /* The boss changes sides with every stage of the fight: the wrong part walks over, a tile at a time. */
                if (seam.mode !== 'boss' || seam.t < SLIDE) return; seam.t = 0;
                const right = !(g.boss.on && !g.boss.def.mini && g.boss.phase & 1), to0 = right ? RIGHT : 0, to1 = right ? W + 4 : LEFT; let far = seam.x1 === W ? W + 4 : seam.x1;
                if (seam.x0 < to0 && far >= to1) seam.x0 += TILE; else if (seam.x0 > to0) seam.x0 -= TILE; if (far < to1) far += TILE; else if (far > to1 && seam.x0 <= to0) far -= TILE; seam.x1 = min(W, far);
            },
            shot(s) {
                if (s.hot || s.loose || !inside(s.x, s.y)) return false;
                s.hot = 1.5; seam.loaded++; if (s.p !== Powers.PLAIN) { s.weight *= 1.15; return false; } // somebody who carries something keeps it
                const p = LOADED[turn = (turn + 1) % LOADED.length], {x, y, hue} = s; s.p = p; s.left = p.pass;
                if (p.name === 'two') { const o = throwShot(x + 3, y, UP + .09, hue); if (o) { o.p = p; o.hot = 1.5; o.volley = s.volley; s.x -= 3; } }
                return false;
            },
            launch(kind, x, y, angle) {
                if (kind === 'parcel') { const b = shoot(x, y, angle, 76, {size: 2}); if (b) { b.kind = 'parcel'; b.u = b.vx; b.v = b.vy; } }
                else if (kind === 'swapped') for (let i = -1; i <= 1; i += 2) { const mid = max(SWING + 8, min(W - SWING - 8, x)), b = shoot(mid + i * SWING, y, DOWN, 54, {size: 2}); if (!b) return; b.kind = 'swapped'; b.u = mid; b.v = i; b.n = 0; }
            },
            bullet(b) {
                if (b.kind === 'parcel') { const goes = b.t % (ON + OFF) < ON; b.vx = goes ? b.u : 0; b.vy = goes ? b.v : 0; }
                else if (b.kind === 'swapped') { b.x = b.u + b.v * SWING * cos(b.t * TURN); b.vx = -b.v * SWING * TURN * sin(b.t * TURN); }
                return false;
            },
            /* The pilot likes to stand where its shots are worth more, if nothing else calls. */
            goal(g, worth, gap) { if (!seam.on || seam.mode === 'band') return null; const foe = g.boss.on ? g.boss.x : 90, x = max(seam.x0 + 10, min(seam.x1 - 10, foe)), v = 34 - gap(g, x, g.ship.x) * .3; return v > worth ? {worth: v, x, y: 246} : null; }
        };
    }
    return {OWN: {k5a: board}, LOADED, TILE};
});

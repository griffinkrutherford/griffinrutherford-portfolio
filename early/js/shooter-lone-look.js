/*
 * How the ship that flies alone looks (js/shooter-lone.js): the very ship of the lettering, dot for dot, in every pose, and its needle.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-lettering.js')); else root.ShooterLoneLook = make(root.ArcadeLettering);
})(typeof self !== 'undefined' ? self : this, function (Lettering) {
    'use strict';
    const {round, abs, floor, hypot, min, max} = Math;
    const W = 31, H = 40, MID = 15, NOSE = 5, HEART = 20; // the row of the picture that lies on the ship's place; the orb is there, under the window

    /* One pose as W * H colors. thrust 0 to 2; fire: it has just let go of a needle; swept: the wings lie back; folded 0 to 1: how far they are folded in. */
    function cells({thrust = 1, fire = false, swept = false, folded = 0} = {}) {
        const out = new Array(W * H).fill(''), put = (x, y, colour) => { if (abs(x) <= MID && y >= 0 && y < H) out[y * W + MID + x] = colour; };
        Lettering.craft((x, y, colour) => {
            const wing = abs(x) - (y < 13 ? 3 : 4); // what is outside the body
            if (y >= Lettering.TAIL || wing <= 0) { put(x, y + NOSE, y < 2 && fire ? '#fff2a0' : colour); return; }
            const side = x < 0 ? -1 : 1, in_ = round(wing * folded), down = swept ? (wing > 2 ? 2 : wing > 0 ? 1 : 0) : 0;
            put(x - side * in_, y + NOSE + down + round(folded * wing * .5), fire && colour === '#ffd93d' ? '#ffffff' : colour);
        }, [3, 6, 9][thrust]);
        return out;
    }

    /* The needle: a white point, a bright shaft, and a trail that thins out behind it. `wide`: its half width. */
    const HUES = ['#ffffff', '#b8f6ff', '#4df3ff', '#2a8cff', '#2348c8', '#2a2a86'], DUSK = '#07040f';
    function needle(ctx, s, inks, boss) {
        const v = hypot(s.vx, s.vy) || 1, ux = s.vx / v, uy = s.vy / v, wide = 1 + (s.p.big ? 1 : 0), long = min(46, 8 + s.life * v * .8), at = (k, w, h, colour) => { ctx.fillStyle = colour; ctx.fillRect(round(s.x - ux * k - w / 2), round(s.y - uy * k), w, h); };
        const small = s.weight < 1 && boss;
        for (let k = long; k > 9; k -= 2) { const part = k / long; if (part > .6 && floor(k / 2) & 1) continue; at(k, part > .5 ? 1 : wide, 2, inks[part > .75 ? 5 : part > .5 ? 4 : part > .3 ? 3 : 2]); }
        if (!small) for (let k = -1; k < 11; k++) at(k, wide * 2 + 1, 1, DUSK);
        for (let k = 0; k < 10; k++) at(k, k < 2 ? 1 : wide * 2 - 1, 1, k < 6 ? inks[0] : inks[1]);
        at(4, wide * 2 + 1, 2, inks[2]);
    }
    const hued = new Map(), shade = (hex, k) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return `rgb(${v.map(n => round(n * k)).join()})`; };
    const inksOf = hue => { if (!hue) return HUES; let set = hued.get(hue); if (!set) hued.set(hue, set = ['#ffffff', hue, hue, shade(hue, .7), shade(hue, .5), shade(hue, .3)]); return set; };

    return {W, H, HEART, cells, shots(ctx, g, hues) { for (const s of g.shots) if (s.on && s.p.lance) needle(ctx, s, inksOf(s.hue >= 0 ? hues[s.hue] : ''), g.boss.on); }, needle, kick: g => { const t = g.time - g.firedAt; return t < .2 ? round(4 * (1 - max(0, t) / .2)) : 0; }};
});

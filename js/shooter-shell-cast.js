/*
 * Those who look after the shell. They are not wicked, they are worried: a door that has walked out of its wall, a ladder that is still
 * looking for one, a moth with keyholes in its wings, an umbrella with a glove, a choir of teeth. No two have the same outline.
 * Each is cut once per pose, eight tones to a colour, dark all round. back: seen from behind, on their way out.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-shell-mask.js')); else root.ShooterShellCast = make(root.ShooterShellMask);
})(typeof self !== 'undefined' ? self : this, function (M) {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, sqrt, min, max, atan2, PI} = Math, TAU = PI * 2, {clamp, hash, smooth} = M;

    function create(canvas) {
        const kept = new Map();
        const cut = (key, w, h, paint) => { let c = kept.get(key); if (!c) { const b = M.board(w, h, canvas); paint(b); c = b.edge().show(); kept.set(key, c); } return c; };
        const each = (b, fn) => { for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const v = fn(x, y); if (v) b.put(x, y, v[0], v[1], v[2] ?? .7); } };
        /* A limb: a line with a thickness and a light side. */
        const limb = (b, pts, r, ink, tone = .6) => { for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i - 1], [u, v] = pts[i], n = max(1, round(hypot(u - x, v - y) * 2)); for (let k = 0; k <= n; k++) { const cx = x + (u - x) * k / n, cy = y + (v - y) * k / n; for (let j = -Math.ceil(r); j <= r; j++) for (let q = -Math.ceil(r); q <= r; q++) if (hypot(q, j) <= r) b.put(round(cx + q), round(cy + j), ink, tone - (q + j) * .16 / max(1, r), .3); } } };

        /* The door: tall, arched, ajar. What leaks out of it is not the light of this room. */
        const door = (pose = 0, back = false) => cut(`door${pose}${back}`, 34, 44, b => {
            const step = pose ? 1 : 0;
            limb(b, [[12, 31], [step ? 8 : 11, 36], [step ? 11 : 12, 41]], .8, 'gold', .55); limb(b, [[21, 31], [step ? 25 : 23, 35], [step ? 21 : 22, 41]], .8, 'gold', .45);
            for (const [x, w] of [[step ? 7 : 8, 6], [step ? 20 : 21, 6]]) { for (let i = 0; i < w; i++) { b.put(x + i, 41, 'plum', i < 2 ? .8 : .55, 0); if (i < w - 1) b.put(x + i, 42, 'plum', .35, 0); } }
            each(b, (x, y) => {
                const top = 11, cx = 16.5, dx = x - cx, arch = y < top ? hypot(dx, (y - top) * 1.15) : abs(dx); if (y > 31 || arch > 11.6 || y < 0) return null;
                const lit = .62 - dx * .018 - (y - 12) * .008;
                if (arch > 8.9) return ['bone', lit + (dx < 0 ? .12 : -.12) + (arch > 11 ? -.14 : 0) - ((y * 7 + (dx > 0 ? 3 : 0)) % 23 === 0 ? .25 : 0)];
                if (back) return ['wood', lit - .2 - (x % 4 === 0 ? .16 : 0) + (y === 9 || y === 10 || y === 24 || y === 25 ? .16 : 0)];
                const leaf = dx < 4.4 - (y - 16) * .02; // the leaf stands a little open
                if (!leaf) return dx < 5.8 ? ['glow', .98 - abs(y - 17) * .012] : ['glow', .74 - (dx - 6) * .1 - abs(y - 17) * .012];
                if (dx > 3.2) return ['wood', .18];
                if (hypot(dx - 1.4, y - 19) < 1.7) return ['gold', dx < 1.6 && y < 19 ? .95 : .6];
                if (abs(dx + 3) < 3.2 && abs(y - 23.5) < 1.2) return y < 23.4 ? ['dark', .1] : ['gold', .7]; // a slot for letters
                const pane = abs(dx + 2.6) < 3.3 && (y > 5 && y < 15 || y > 26 && y < 30); if (pane) { const edge = abs(dx + 2.6) > 2.4 || y === 6 || y === 14 || y === 27 || y === 29; return ['wood', lit - (edge ? .22 : -.02) + (dx + 2.6 > 2.4 || y === 14 || y === 29 ? .22 : 0)]; }
                return ['wood', lit + .08 - (x + y * 3) % 11 * .006];
            });
        });
        /* The ladder: it bends where it is worried. tall: how many game pixels; turn: how far it leans over its height. */
        const ladder = (tall = 58, turn = 12, wave = 0) => cut(`ladder${tall}_${turn}_${wave}`, 50, tall + 8, b => {
            const mid = k => 25 + turn * (k - .5) + 3 * sin(k * 5 + wave), at = k => 4 + k * (tall - 4), half = k => 5.2 + 2.6 * k, rungs = floor(tall / 8);
            for (let i = 0; i < rungs; i++) { const k = (i + .6) / rungs, tilt = 1.2 * sin(i * 2.3 + wave), y = at(k); for (let x = -half(k); x <= half(k); x++) { const h = round(y + tilt * x / 6); b.put(round(mid(k) + x), h, 'wood', .8, .2); b.put(round(mid(k) + x), h + 1, 'wood', .42, .2); } }
            for (const side of [-1, 1]) { limb(b, Array.from({length: 13}, (_, i) => [mid(i / 12) + side * half(i / 12), at(i / 12)]), 1.2, 'gold', side < 0 ? .66 : .5); const x = round(mid(1) + side * half(1)), y = tall; for (let i = -2; i < 4; i++) { b.put(x + (side > 0 ? i : -i), y + 1, 'sea', .7, 0); b.put(x + (side > 0 ? i : -i), y + 2, 'sea', .5, 0); if (i < 3) b.put(x + (side > 0 ? i : -i), y + 3, 'sea', .3, 0); } // slippers
                const X = mid(0) + side * half(0); limb(b, [[X, 5], [X + side * 1, 2], [X + side * 3.5, 1.5], [X + side * 4.5, 4]], .9, 'gold', .7); } // it holds on with these
        });
        /* The moth: the holes in its wings are keyholes, and something is lit behind them. flap 0 wide, 1 half shut, 2 folded. */
        const moth = (flap = 0, back = false) => cut(`moth${flap}${back}`, 46, 34, b => {
            const wide = [1, .72, .38][flap];
            each(b, (x, y) => {
                const dx = abs(x - 22.5) / wide, side = x < 22.5 ? -1 : 1; let best = null;
                for (const low of [0, 1]) { const cx = low ? 8.5 : 11.5, cy = low ? 22.5 : 12.5, rx = low ? 8 : 11.5, ry = low ? 8.6 : 8.2, tip = low ? 0 : (dx - 11) * .34, a = (dx - cx) / rx, q = (y - cy + tip) / ry, d = hypot(a, q) * (1 + .055 * cos(atan2(q, a) * (low ? 9 : 11)));
                    if (d < 1 && !(low === 0 && best)) { const vein = abs(sin(atan2(y - 16, dx) * 9)) < .16 ? -.12 : 0, lit = .56 - side * .07 - (y - 14) * .012 + vein; const kx = abs(dx - (low ? 9 : 13)), ky = y - (low ? 21 : 10) + (low ? 0 : (dx - 13) * .3), key = hypot(kx, ky) < 2.3 || ky > 0 && ky < 5.4 && kx < .8 + ky * .22, halo = hypot(kx, ky) < 3.8 || ky > 0 && ky < 6.6 && kx < 2 + ky * .22; best = !back && key ? ['glow', .95 - max(0, ky) * .06, .2] : !back && halo ? ['ink', .12, 0] : d > .86 ? ['rope', lit + .2] : d > .66 ? ['plum', lit - .02] : low ? ['coral', lit - .06] : ['plum', lit + .1 - (d < .4 ? .1 : 0)]; } }
                const body = hypot((x - 22.5) / 2.7, (y - 17) / 9.5); if (body < 1) return ['rope', .68 - (x - 22) * .09 - (y % 3 === 0 ? .2 : 0)]; return best;
            });
            limb(b, [[21, 8], [18, 3], [14, 2]], .5, 'gold', .8); limb(b, [[24, 8], [27, 3], [31, 2]], .5, 'gold', .7); for (const x of [13, 31]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) b.put(x + i - 1, 1 + j, 'gold', .8, 0); // feelers that are keys
        });
        /* The umbrella: open, and carried by a glove with nobody in it. Upright or turned over. */
        const umbrella = (open = 1, back = false) => cut(`umbrella${open}${back}`, 40, 46, b => {
            const cx = 19.5;
            limb(b, [[cx, 3], [cx, 32]], .5, 'bone', .7);
            each(b, (x, y) => {
                const dx = x - cx;
                if (open) { const r = hypot(dx / 18.4, (y - 17) / 13.5); if (r < 1 && y <= 17 - 0) { const k = dx / (18.4 * sqrt(max(.02, 1 - ((y - 17) / 13.5) ** 2))), rib = (k * 2.5 + 2.5), f = rib - floor(rib), scallop = 17 - 3.4 * sin(f * PI); if (y > scallop) return null; const lit = .66 - k * .3 - (y - 6) * .012 - (f < .1 ? .2 : 0) + .1 * sin(f * PI); return [floor(rib) & 1 ? 'sea' : 'bone', back ? lit - .2 : lit]; } }
                else { const k = (y - 4) / 20; if (k > 0 && k < 1) { const w = 1 + 4.2 * sin(k * PI * .8), fold = sin(dx * 1.5 + y * .35); if (abs(dx) < w) return [fold > 0 ? 'sea' : 'bone', .6 - dx * .05 + fold * .1]; } }
                return null;
            });
            /* The glove: cuff, back of the hand, four fingers round the stick, a thumb. */
            each(b, (x, y) => {
                const dx = x - cx, dy = y - 34; if (y > 38 && y < 44) { const w = 5 + (y - 38) * .5; return abs(dx) < w ? [y === 39 || y === 43 ? 'gold' : 'bone', .72 - dx * .05 - (abs(dx) < 1 && y === 41 ? .4 : 0)] : null; }
                const palm = hypot(dx / 6.2, dy / 5.4) < 1; if (!palm) { if (hypot(dx + 6.2, dy + 3.4) < 2.2) return ['bone', .85]; return null; }
                const finger = dx > -2.4 && dy < 3.4; if (finger && (y - 30) % 3 === 0) return ['bone', .3, 0]; return ['bone', .84 - dx * .055 - dy * .03, .5];
            });
        });
        /* The choir: three sets of teeth in ruffs, each at another vowel. sing: a number that moves their mouths. */
        const choir = (sing = 0, back = false) => cut(`choir${sing}${back}`, 54, 30, b => {
            for (let n = 0; n < 3; n++) { const cx = 10 + n * 17, base = 15 - (n === 1 ? 4 : 0), gap = back ? 0 : [[1, 5, 3], [4, 2, 6], [6, 3, 1], [0, 0, 0]][sing & 3][n];
                each(b, (x, y) => { const dx = x - cx, top = base + 7; if (y > top && abs(dx) < 4 + (y - top) * .5 && y < 29) return ['plum', .5 - dx * .05 - (abs(dx) % 3 < 1 ? .14 : 0)]; if (abs(y - top - 2) < 2.1 && abs(dx) < 8.4) return ['bone', .8 - abs(sin(dx * 1.25)) * .34 - (y > top + 2 ? .16 : 0), .3]; return null; });
                if (back) { each(b, (x, y) => { const dx = x - cx, dy = y - base, d = hypot(dx / 7.6, dy / 7.4); if (d > 1) return null; if (dy > 3.6 - dx * dx * .03) return (dx + 15) % 3 < 1 ? ['bone', .28, 0] : ['bone', .66 - dx * .04, .3]; return ['coral', .66 - dx * .035 - dy * .03 - (abs(dx) < 1 ? .14 : 0) - (abs(dy + 1.5 - dx * dx * .05) < .6 ? .1 : 0)]; }); continue; }
                for (const up of [1, 0]) for (let x = -7; x <= 7; x++) { const bend = round(x * x * .055), at = up ? base - gap / 2 - 3 : base + gap / 2 + 1; for (let j = 0; j < 5; j++) { const y = round(at) + (up ? j - 4 + bend + 2 : j - bend + 1), gum = up ? j < 2 : j > 2, slit = (x + 14) % 3 === 0; if (abs(x) === 7 && (up ? j === 4 : j === 0)) continue; b.put(cx + x, y, gum ? 'coral' : 'bone', gum ? .62 - x * .03 : slit ? .3 : .92 - max(0, x) * .04, .3); } }
                if (gap > 1) each(b, (x, y) => { const dx = x - cx; const Y = y - base, hole = abs(dx) < 5.6 && abs(Y) < gap / 2 + 1.5; return hole && !b.px[y * b.w + x] ? ['dark', .3, 0] : null; }); }
        });
        return {door, ladder, moth, umbrella, choir, cut};
    }
    return {create};
});

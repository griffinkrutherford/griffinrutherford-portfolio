/*
 * Those who look after the shell. They are not wicked, they are worried: a door that has walked out of its wall, a ladder that is still
 * looking for one, a moth with keyholes in its wings, an umbrella with a glove, a choir of wind-up teeth. No two have the same outline.
 * Each is cut once per pose, eight tones to a colour, dark all round. back: seen from behind, on their way out.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-shell-mask.js')); else root.ShooterShellCast = make(root.ShooterShellMask);
})(typeof self !== 'undefined' ? self : this, function (M) {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, sqrt, min, max, atan2, PI} = Math, TAU = PI * 2, {clamp, hash, smooth} = M;

    function create(canvas) {
        const kept = new Map();
        /* shaded(() => door(0)): the same picture in the shadow, half as light. */
        let shade = false; const shaded = draw => { shade = true; try { return draw(); } finally { shade = false; } };
        const cut = (key, w, h, paint) => { if (shade) key += ' shaded'; let c = kept.get(key); if (!c) { const b = M.board(w, h, canvas); paint(shade ? {...b, put: (x, y, ink, tone, ...more) => b.put(x, y, ink, tone * .5, ...more)} : b); c = b.edge().show(); kept.set(key, c); } return c; };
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
        /* The canopy of an umbrella round cx, its rim at low; panels of sea and bone. */
        const canopy = (b, cx, low, back) => each(b, (x, y) => { const dx = x - cx, r = hypot(dx / 18.4, (y - low) / 13.5); if (r >= 1 || y > low) return null; const k = dx / (18.4 * sqrt(max(.02, 1 - ((y - low) / 13.5) ** 2))), rib = k * 2.5 + 2.5, f = rib - floor(rib); if (y > low - 3.4 * sin(f * PI)) return null; const lit = .66 - k * .3 - (y - low + 11) * .012 - (f < .1 ? .2 : 0) + .1 * sin(f * PI); return [floor(rib) & 1 ? 'sea' : 'bone', back ? lit - .2 : lit]; });
        /* An empty glove, open and seen from its palm: every finger by itself, spread, the thumb to the side. */
        const glove = (b, x, y, k = 1) => {
            const finger = (a, from, l, ox) => limb(b, [[x + ox * k + cos(a) * from * k, y + sin(a) * from * k], [x + ox * k + cos(a) * l * k, y + sin(a) * l * k]], 1.3 * k, 'bone', .84);
            for (const [a, l, ox] of [[-2.12, 13, -3], [-1.75, 15.5, -1.2], [-1.38, 15.5, 1.2], [-1.0, 13, 3]]) finger(a, 4, l, ox); finger(-.22, 3, 10.5, 2);
            each(b, (X, Y) => { const u = (X - x) / k, v = (Y - y) / k; if (v > 5.5 && v < 12) { const w = 4.4 + (v - 5.5) * .4; return abs(u) < w ? [v < 7 || v > 10.6 ? 'gold' : 'bone', .8 - u * .05] : null; } const d = hypot(u / 6.2, v / 6.2); if (d > 1) return null; return ['bone', .92 - u * .04 - v * .03 - (abs(v + 1 - u * .3) < .5 && abs(u) < 4 ? .3 : 0) - (abs(v - 2.4 + u * .4) < .45 && u < 3.5 ? .22 : 0), .4]; });
        };
        /* The umbrella: open, balanced on the tip of one finger. */
        const umbrella = (open = 1, back = false) => cut(`umbrella${back}`, 40, 50, b => { limb(b, [[18.5, 2], [18.5, 21]], .5, 'gold', .75); canopy(b, 18.5, 14, back); glove(b, 20, 37); });
        /* The same two when the glove is needed elsewhere: it holds something up from below, and the umbrella hangs by its crook. */
        const palm = () => cut('palm', 40, 40, b => glove(b, 19, 23, 1.25));
        const hanging = () => cut('hanging', 40, 38, b => { limb(b, [[24, 5], [23, 2], [20.5, 1.5], [19.5, 4], [19.5, 34]], .6, 'gold', .75); const up = M.board(40, 38, canvas); canopy(up, 19.5, 15); for (let y = 0; y < 38; y++) for (let x = 0; x < 40; x++) { const v = up.px[(37 - y) * 40 + x]; if (v) b.px[y * 40 + x] = v; } });
        /* The choir: three wind-up jaws in a row, low and wide like a little organ, ivory in ink blue on brass. The key is on the side. sing: a number that moves their mouths. */
        const choir = (sing = 0) => cut(`choir${sing & 3}`, 66, 28, b => {
            const box = (x, y, w, h, ink, tone, fall = .02) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.put(x + i, y + j, ink, tone - i * fall - j * .05, .3); };
            for (let n = 0; n < 3; n++) {
                const x = 1 + n * 19, gap = [[1, 5, 3], [4, 2, 6], [6, 3, 1], [1, 1, 1]][sing & 3][n], up = 13 - gap, lean = c => c === 0 || c === 3 ? 1 : 0; // the row of teeth is bent: the outer ones stand further back
                box(x + 2, up - 5, 13, 1, 'blue', .98); box(x + 1, up - 4, 15, 4, 'blue', .86); box(x + 1, 21, 15, 2, 'blue', .74);
                for (let c = 0; c < 4; c++) { const X = x + 1 + c * 4, d = lean(c); box(X, up - 2 - d, 3, 5, 'rope', 1.04 - c * .05, .03); b.put(X, up - 2 - d, 'blue', .8, 0); b.put(X + 2, up - 2 - d, 'blue', .7, 0); box(X, 16, 3, 5, 'rope', .96 - c * .05, .03); b.put(X, 20, 'blue', .66, 0); b.put(X + 2, 20, 'blue', .6, 0); if (c < 3) { box(X + 3, up - 1, 1, 3, 'ink', .25, 0); box(X + 3, 16, 1, 4, 'ink', .25, 0); } }
                box(x + 1, 23, 16, 2, 'gold', .9, .025); for (const f of [1, 11]) { box(x + f, 25, 4, 1, 'gold', .7); box(x + f - 1, 26, 6, 1, 'gold', .5); } // one spring plate, two flat feet
                b.put(x + 16, up - 1, 'gold', .8, 0); limb(b, [[x + 16, up], [x + 17, (up + 21) / 2], [x + 16, 21]], .5, 'gold', .7); // the hinge
            }
            box(58, 17, 3, 2, 'gold', .8); for (let y = 11; y < 25; y++) for (let x = 60; x < 65; x++) { const hole = x > 60 && x < 64 && (y > 12 && y < 16 || y > 19 && y < 23), corner = (x === 64 || x === 60) && (y === 11 || y === 24); if (!hole && !corner) b.put(x, y, 'gold', .95 - (x - 60) * .06 - (y - 11) * .03, 0); }
        });
        return {shaded, door, ladder, moth, umbrella, palm, hanging, choir, cut};
    }
    return {create};
});

/*
 * One finished picture, moved through depth row by row: turned, scaled, tipped until it lies down as the floor, flipped like a card, bent over a drum.
 * Every row (or every column, for a card on an upright hinge) is one straight line through the picture, and every pixel of the screen shows the one
 * pixel that lies there: nothing is smoothed, nothing is half there, nothing of the picture before stays behind. The pixels of the screen never grow:
 * a boss is painted again from its own shapes, three times as fine, and five times where it comes nearest (def.fine in shooter-bosses.js), and
 * that is what is looked up. So who comes nearer has more to show. Until that is done, and for other pictures, their edges are made finer (finer).
 *   SHOWS   boss -> what it does as it arrives (come), between two phases (over) and before an attack (sign)
 *   ATTACKS while it attacks a boss moves by its own `sways` in shooter-bosses.js; that moves its hit places too, and here it is only drawn that way
 *   GROUND  boss -> what the ground under it answers; shooter-boss-places.js and shooter-boss-floors.js ask motion()
 * Only pictures. A boss with `turns` in shooter-bosses.js cannot be hit while it is on its way (shooter-core.js), whatever is shown here.
 * A body is never tipped or laid down like a sheet: it grows and shrinks, turns within the picture, bobs, squashes and stretches. In depth lie only the
 * ground, the water, the sky, and what is flat: a sheet of paper, a card, a poster (`plan`), paint on a barrel.
 * With Reduce Motion the ground stands still and a boss goes and comes in its place, pixel by pixel.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterMode7 = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const W = 180, H = 270, F = 230, {floor, round, abs, sin, cos, min, max, asin, sqrt, hypot, tan, PI} = Math, TAU = PI * 2, DEG = PI / 180;
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, seg = (t, a, b) => clamp((t - a) / (b - a)), soft = (t, a, b) => smooth((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
    const land = v => { v = clamp(v); const u = v - 1; return 1 + u * u * (2.4 * u + 1.4); }; // a little too far, and back

    /* ---------- The tool ---------- */

    /* Twice as fine, by the edges: a corner is filled where the two neighbors beside it agree (EPX). */
    function finer(from, w, h) {
        const to = new Uint8Array(w * h * 4), wide = w * 2;
        for (let y = 0, i = 0, o = 0; y < h; y++, o += wide) for (let x = 0; x < w; x++, i++, o += 2) {
            const p = from[i], a = y ? from[i - w] : 0, b = x < w - 1 ? from[i + 1] : 0, c = x ? from[i - 1] : 0, d = y < h - 1 ? from[i + w] : 0;
            to[o] = c === a && c !== d && a !== b ? a : p; to[o + 1] = a === b && a !== c && b !== d ? b : p; to[o + wide] = d === c && d !== b && c !== a ? c : p; to[o + wide + 1] = b === d && b !== a && d !== c ? d : p;
        }
        return to;
    }
    const CLOSE = 116; // so many pixels of a picture round its point are seen at most, from 2.9 times its size on
    /* Half as large, for far away: of four pixels the one that comes twice, so that no color is new and thin lines break up less. */
    function coarser(from, w, h) {
        const wide = w >> 1, high = h >> 1, to = new Uint8Array(wide * high);
        for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { const i = y * 2 * w + x * 2, a = from[i], b = from[i + 1], c = from[i + w], d = from[i + w + 1]; to[y * wide + x] = a === b || a === c || a === d ? a : b === c || b === d ? b : c === d ? c : a || b; }
        return to;
    }
    /* Darker sets of the same colors. No color of a set is lighter than its CAP, so the last one is dusk: whatever moves in it, however fast, cannot flash (a flash is a change of .1). */
    const CAP = [1, .46, .25, .085], LUM = c => ((c & 255) * 2 + (c >> 8 & 255) * 5 + (c >> 16 & 255)) >> 3, bright = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, byte = v => round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055));
    const darker = (c, cap) => { let R = bright(c & 255), G = bright(c >> 8 & 255), B = bright(c >> 16 & 255); if (cap < 1 && R > .7 * (R + G + B)) { const more = R / .7 - R - G - B; B += more * .7; G += more * .3; } /* no strong red may move either: it turns to wine */ const l = .2126 * R + .7152 * G + .0722 * B, k = cap / (cap + l * (1 - cap)), cool = cap < 1 ? 1.12 : 1; return (0xff000000 | byte(min(1, B * k * cool)) << 16 | byte(G * k) << 8 | byte(R * k)) >>> 0; };
    const pack = hex => (parseInt(hex.slice(5, 7), 16) << 16 | parseInt(hex.slice(3, 5), 16) << 8 | parseInt(hex.slice(1, 3), 16) | 0xff000000) >>> 0;
    /* The number of a color in a picture. 0 is nothing. A color after the 255th becomes the one nearest to it. */
    function code(art, c) {
        if (c >>> 24 < 128) return 0; let n = art.known.get(c); if (n !== undefined) return n; const {colors} = art;
        if (colors.length < 256) { n = colors.length; colors.push((c | 0xff000000) >>> 0); } else { let best = 1e9; for (let k = 1; k < 256; k++) { const o = colors[k], e = abs((o & 255) - (c & 255)) + abs((o >> 8 & 255) - (c >> 8 & 255)) + abs((o >> 16 & 255) - (c >> 16 & 255)); if (e < best) { best = e; n = k; } } } art.known.set(c, n); return n;
    }
    function tint(art) { if (art.tinted === art.colors.length) return; art.tinted = art.colors.length; art.inks.plain = CAP.map(cap => Uint32Array.from(art.colors, c => c ? darker(c, cap) : 0)); for (const [name, f] of Object.entries(art.sets)) art.inks[name] = CAP.map(cap => Uint32Array.from(art.colors, c => c ? darker(f(c, LUM(c)), cap) : 0)); }
    /* px, py: the point it turns about. sets: more colors, name -> f(color, its lightness from 0 to 255) */
    function picture(pixels, w, h, px, py, sets = {}) {
        const art = {w, h, px, py, reach: max(hypot(px, py), hypot(w - px, py), hypot(px, h - py), hypot(w - px, h - py)), one: new Uint8Array(w * h), half: null, four: null, three: null, bold: null, five: null, ox: 0, oy: 0, colors: [0], known: new Map(), sets, tinted: 0, inks: {}, stage: 0};
        for (let i = 0; i < w * h; i++) art.one[i] = code(art, pixels[i]); tint(art); return art;
    }
    /* The rest of it, a step at a time. True once it is all there. */
    function finish(art) {
        if (art.stage === 0) { art.half = coarser(art.one, art.w, art.h); art.two = finer(art.one, art.w, art.h); art.stage = 1; return false; }
        if (art.stage === 1) { art.four = art.three ? null : finer(art.two, art.w * 2, art.h * 2); art.two = null; art.stage = 2; }
        return true;
    }
    /* Its outline a little wider: for when it is a little smaller than it is, or the thin line round it would break. */
    function bolder(from, w, h) {
        let was = from; for (let n = 0; n < 2; n++) { const to = was.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (!was[i]) to[i] = was[i - 1] || was[i + 1] || was[i - w] || was[i + w]; was = to; } return was;
    }

    /*
     * Lays the picture into `to` (W x H colors). q: x, y where its point is on the screen; size; tall: squeezed or drawn out; spin: turned in its own plane;
     * tip: tipped away at its upper edge (PI / 2: seen from the edge, more: its back, `back`); hinge 1: the same about an upright hinge, its right side away;
     * drum: bent over a drum of that radius, `on` being the place of the picture that is in front, around again after `turn`; dark: 0 to 3; inks: a set of colors;
     * lag: how far its lower edge trails to the side; low: the last row it may touch. Gives the rows it touched in `rows`.
     */
    const rows = {from: H, to: 0, grown: 0 /* the most that a pixel of a picture has been enlarged: never over 1 */, tipped: 0 /* how often a body lay in depth: never */}, REST = {x: 90, y: 135, size: 1, tall: 1, spin: 0, tip: 0, hinge: 0, drum: 0, on: 0, turn: 0, dark: 0, most: 3, inks: 'plain', lag: 0, low: H, back: null};
    function lay(to, front, q) {
        if (q.tip && !front.plan) rows.tipped++; const c = cos(q.spin), s = sin(q.spin), ct = cos(q.tip), st = sin(q.tip), side = q.hinge, outer = side ? W : H, across = side ? H : W, oc = side ? q.x : q.y, ic = side ? q.y : q.x, step = side ? W : 1;
        const grow = q.size * (side ? 1 : q.tall), wide = q.size * (side ? q.tall : 1), base = q.dark + (abs(ct) < .5 ? 1 : 0), end = side ? outer : min(outer, q.low);
        let first = outer, last = -1;
        for (let o = 0; o < end; o++) {
            const Y = (o + .5 - oc) / grow; let art = front, b, near = 1, seen = true, dark = base;
            if (q.drum) { const e = Y / q.drum; if (e <= -1 || e >= 1) continue; const a = asin(e); b = q.drum * a + q.on; near = .9 + .1 * cos(a); dark += e < -.86 ? 2 : e < -.62 ? 1 : e > .9 ? 3 : e > .72 ? 2 : e > .42 ? 1 : 0; if (q.turn) b = ((b + front.py) % q.turn + q.turn) % q.turn - front.py; }
            else { const den = F * ct + Y * st; if (den > -1e-3 && den < 1e-3) continue; b = Y * F / den; if (b > front.reach || b < -front.reach) continue; near = F / (F - b * st); if (near <= 0) continue; seen = den > 0; if (st && near < .7) dark++; }
            if (!seen) { if (q.back) art = q.back; else dark++; }
            const k = wide * near, five = k > 2.9 && art.five, m = five ? 5 : k > .62 && art.three ? 3 : k > .62 && art.four ? 4 : k < .4 && art.half ? .5 : 1, src = five || (m === 3 ? k < .96 || q.spin || q.tip ? art.bold : art.three : m === 4 ? art.four : m === 1 ? art.one : art.half), sw = five ? CLOSE * 5 : floor(art.w * m), sh = five ? CLOSE * 5 : floor(art.h * m), px = five ? art.px - art.ox : art.px, py = five ? art.py - art.oy : art.py, ink = art.inks[q.inks] || art.inks.plain, colors = ink[dark > 3 ? 3 : dark < 0 ? 0 : dark | 0];
            if (k > m * rows.grown) rows.grown = k / m;
            const trail = q.lag ? q.lag * wide * (b / art.reach + .3) * abs(b / art.reach + .3) : 0, a = (.5 - ic - trail) / k, d = m / k;
            /* u, v: the pixel of the picture at the start of this line, and how far the next one is. Its back is seen the right way up. */
            let u, v, du, dv; if (side) { const B = seen ? b : -b; u = (px + B * c + a * s) * m; v = (py - B * s + a * c) * m; du = s * d; dv = c * d; } else { const B = seen ? b : -b; u = (px + a * c + B * s) * m; v = (py - a * s + B * c) * m; du = c * d; dv = -s * d; }
            let i0 = 0, i1 = across; // only the part of the line that meets the picture
            if (du > 1e-9) { i0 = max(i0, -u / du); i1 = min(i1, (sw - u) / du); } else if (du < -1e-9) { i0 = max(i0, (sw - u) / du); i1 = min(i1, -u / du); } else if (u < 0 || u >= sw) continue;
            if (dv > 1e-9) { i0 = max(i0, -v / dv); i1 = min(i1, (sh - v) / dv); } else if (dv < -1e-9) { i0 = max(i0, (sh - v) / dv); i1 = min(i1, -v / dv); } else if (v < 0 || v >= sh) continue;
            i0 = Math.ceil(i0 + 1e-7); i1 = min(across, Math.ceil(i1 - 1e-7)); if (i1 <= i0) continue; if (side && i1 > q.low) i1 = q.low;
            let j = side ? i0 * W + o : o * W + i0; u += du * i0; v += dv * i0;
            for (let i = i0; i < i1; i++, j += step, u += du, v += dv) { const n = src[(v | 0) * sw + (u | 0)]; if (n) to[j] = colors[n]; }
            if (side) { if (i0 < first) first = i0; if (i1 > last) last = i1; } else { if (o < first) first = o; last = o + 1; }
        }
        if (first < rows.from) rows.from = first; if (last > rows.to) rows.to = last;
    }

    /*
     * The same, with the light of the place: whoever moves fast is in the dusk, and the light goes on as he comes to rest. That is how one sees where he lands,
     * and that is why nothing that turns can flicker. Its n-th picture is compared with the n-th of the moment before.
     */
    const seen = Array.from({length: 4}, () => ({...REST, light: 0, at: -9})), pace = {n: 0, t: 0}, QUICK = [14, 32, 54], begin = t => { if (t < pace.t) for (const s of seen) s.at = -9; pace.n = 0; pace.t = t; };
    let leaving = null; // at a change of phase: the pose it was in, out of which it eases
    function lit(art, q) {
        if (leaving && art.pose !== undefined && art.phase === wasPhase && !q.plan) { q.size *= leaving.wide; q.tall *= leaving.tall / leaving.wide; q.spin += leaving.turn; }
        const s = seen[pace.n++ & 3], dt = pace.t - s.at, far = .6 * min(120, art.reach * max(q.size, s.size)) /* most of it is nearer to its middle than to its edge */; let level = 3;
        if (dt > 0 && dt < .2) {
            const speed = (hypot(q.x - s.x, q.y - s.y) + abs(q.spin - s.spin) * far + abs(q.tip - s.tip) * far * .8 + (abs(q.size / s.size - 1) + abs(q.tall - s.tall)) * far + abs(q.on - s.on) * q.size) / dt; level = min(q.most, speed > QUICK[2] ? 3 : speed > QUICK[1] ? 2 : speed > QUICK[0] ? 1 : 0);
            s.light += clamp(level - s.light, -3.2 * dt, 14 * dt);
        } else if (dt) s.light = s.at >= 0 ? 0 : pace.t > .2 ? 3 : s === seen[0] ? s.light : 0; // from an attack into the change: the dusk it was in goes on
        s.at = pace.t; for (const k of ['x', 'y', 'spin', 'tip', 'size', 'tall', 'on']) s[k] = q[k]; q.dark = max(q.dark, round(s.light));
    }
    function move(to, art, q) { lit(art, q); lay(to, art, q); }

    /* ---------- What is laid ---------- */

    const lump = (x, y, n) => { const h = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); }, a = x / n, b = y / n, i = floor(a), j = floor(b), u = smooth(a - i), v = smooth(b - j); return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v); };
    /* A picture that is painted here is {w, h, px, py, f}: f(x, y) from its middle gives a color or nothing. It is painted like the figures: plain at once, then three times as fine. */
    let grain = 1;
    const at = (art, x, y) => { const g = grain > 1 && art.three ? 3 : 1, w = art.w * g, i = floor((x + art.px) * g), j = floor((y + art.py) * g); return i < 0 || j < 0 || i >= w || j >= art.h * g ? 0 : (g > 1 ? art.three : art.one)[j * w + i]; };
    const light = (art, n) => n ? LUM(art.inks.plain[0][n]) : -1;
    /* Is there a line of a drawing here: at the outside, or where light and dark meet? */
    const line = (art, x, y) => { const n = at(art, x, y), l = light(art, n); if (!n) return false; return l < 34 || !at(art, x - 1, y) || !at(art, x + 1, y) || !at(art, x, y - 1) || !at(art, x, y + 1) || l - light(art, at(art, x + 1, y)) > 52 || l - light(art, at(art, x, y + 1)) > 52; };

    const SHEET = {w: 146, h: 132}, TRACING = ['#a8c0dc', '#94aed0', '#829cc2', '#6e88b0', '#5a739c', '#465c86'], LEAD = ['#20305c', '#30447a'];
    /* The Architect's sheet: folded twice, dog-eared, with the ring of a cup; he is on it in pencil. The other side has a stamp, and he shows through. */
    const paper = (fig, back) => ({...SHEET, px: SHEET.w / 2, py: SHEET.h / 2, f: (x, y) => {
        const w = 70 - 1.6 * lump(y + 90, back ? 9 : 3, 9), h = 63 - 1.4 * lump(x + 90, 5, 11), ear = (back ? -x : x) + -y; if (abs(x) > w || abs(y) > h || ear > 119) return null; if (x > 60 && abs(y - 22) < 3.4 - (70 - x) * .5) return null; // a tear
        if (ear > 104) return ear > 117 || ear < 105.4 ? LEAD[0] : TRACING[ear > 111 ? 0 : 1]; // the ear, folded over
        const fold = min(abs(x - 1 - lump(y + 80, 1, 20)), abs(y + 2 - lump(x + 80, 2, 20))), edge = min(w - abs(x), h - abs(y)); if (edge < 1) return LEAD[0];
        let k = 1.7 + (x + y) / 120 + (lump(x + 200, y + 200, 17) - .5) * 1.8 + (back ? 1 : 0); if (fold < .8) k += 1.6; else if (fold < 2) k -= .8; if (edge < 3) k -= .7;
        if (!back) { const cup = abs(hypot(x + 43, (y - 42) * 1.06) - 12); if (cup < 1.1 && lump(x + 60, y, 6) > .3) k += 1.3; }
        if (back) { const sx = x * .97 - y * .2 - 34, sy = y * .97 + x * .2 + 35; if (abs(sx) < 20 && abs(sy) < 9 && lump(x * 3, y * 3, 3) > .18) { const e = min(20 - abs(sx), 9 - abs(sy)); if (e < 1.6 || abs(sy + 3) < 1 && abs(sx) < 14 || abs(sy - 2) < 1 && abs(sx + 3) < 10) return '#4c5c94'; } }
        const u = back ? -x : x; if (fig && line(fig, u, y - 1)) return back ? TRACING[min(5, floor(k) + 2)] : LEAD[(floor(x * .4 + y * .7) & 3) === 0 ? 1 : 0]; if (fig && !back && at(fig, u, y - 1) && (floor(x + y * 2) % 7 + 7) % 7 === 0) k += .9; // shaded with the side of the pencil
        return TRACING[clamp(floor(k), 0, 5)];
    }});
    /* The barrel: staves of worn paint, three hoops, and he himself on it in an oval, once as he was and once as he will be. */
    const BARREL = {w: 172, r: 62}; BARREL.turn = round(TAU * BARREL.r); const PAINT = ['#4a62a0', '#3a4e8c', '#2c3c74', '#202c5c', '#161e44'], HOOP = ['#e0b878', '#b88848', '#8c5c34', '#5c3828'], CARD = ['#e0c8a4', '#ccb08c', '#b09074'];
    const barrel = figures => ({w: BARREL.w, h: BARREL.turn, px: BARREL.w / 2, py: BARREL.turn / 2, f: (x, y) => {
        const half = BARREL.turn / 2, n = y < 0 ? 0 : 1, Y = y + (n ? -half / 2 : half / 2), rim = BARREL.w / 2 - abs(x); if (rim < .8) return '#120c1c';
        if (rim < 8) { const k = rim < 2 ? 0 : rim > 6 ? 3 : 1 + (lump(x + 90, y + 400, 5) > .55 ? 1 : 0); return floor(y + 400) % 23 < 2 && rim > 3 && rim < 6 ? HOOP[0] : HOOP[k]; }
        const oval = hypot(x / 69, Y / 74); if (oval < 1) { const fig = figures[n], c = at(fig, x + 2, Y - 2); if (c) return '#' + [0, 8, 16].map(b => (fig.inks.plain[0][c] >> b & 255).toString(16).padStart(2, '0')).join(''); return oval > .965 ? HOOP[3] : oval > .92 ? HOOP[(floor(x * .3 + Y * .2) & 1)] : CARD[clamp(floor(oval * 1.9 + (lump(x + 200, Y + 200, 13) - .5) * 1.2), 0, 2)]; }
        const stave = ((y + 400) % 26 + 26) % 26; if (stave < 1.2) return PAINT[4];
        if (abs(Y) > 62 && hypot(abs(x) - 46, abs(Y) - 80) < 6.5 * (.62 + .38 * cos(Math.atan2(abs(Y) - 80, abs(x) - 46) * 5))) return HOOP[0];
        return PAINT[clamp(floor(1 + stave / 13 + (lump(x * .3 + 90, y + 400, 4) - .5) * 1.6), 0, 3)];
    }});

    /* ---------- Who does what ---------- */

    const SEA = 86, FOAM = [pack('#7c90bc'), pack('#a8b8d8')], DEEP = pack('#040d28'), DEEPER = pack('#071a3c'), GLIMMER = pack('#2c6c80'), DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // SEA: the row of her horizon
    const spot = (to, x, y, c) => { x = round(x); y = round(y); if (x < 0 || x >= W || y < 0 || y >= H) return; to[y * W + x] = c; if (y < rows.from) rows.from = y; if (y >= rows.to) rows.to = y + 1; };
    /* Mother Tide under water, from above: a long shadow without an edge, that bends as it swims toward us, head first, with her leaves along both sides and the moon as a glimmer. y: where her head is. */
    function shadow(to, x, y, long, wide, t) {
        for (let r = max(SEA + 4, floor(y - long)); r < min(H, y); r++) {
            const u = (y - r) / long, body = (u < .16 ? sqrt(u / .16) * .62 : u < .3 ? .62 + (u - .16) * 1.6 : u < .5 ? .85 : .85 * (1 - (u - .5) / .5) ** .8), leaf = u > .12 && u < .8 ? .55 * max(0, sin(u * 34)) ** 2 * (1 - u * .7) : 0, mid = x + sin(u * 5.2 - t * 6) * wide * .42 * (.25 + u), half = wide * (body + leaf);
            for (let X = Math.ceil(mid - half - 5); X <= mid + half + 5; X++) { if (X < 0 || X >= W) continue; const d = (half + 5 - abs(X - mid)) / 10; if (d * 16 <= DOTS[(r & 3) << 2 | X & 3]) continue; const g = hypot((X - mid) / (wide * .34), (u - .36) * long / (wide * .34)); to[r * W + X] = g < 1 && (1 - g) * 22 > DOTS[(r & 3) << 2 | X & 3] ? GLIMMER : d > 1.05 ? DEEP : DEEPER; }
            if (r < rows.from) rows.from = r; if (r >= rows.to) rows.to = r + 1;
        }
        for (let i = 0; i < 26; i++) { const k = i / 26, side = i & 1 ? 1 : -1, Y = y - 6 - k * long * .9, X = x + side * (wide * .5 + k * wide * 1.25) + 2 * sin(i * 3); if (Y > SEA + 8 && (i * 7 + floor(t * 9)) % 5) for (let n = 0; n < 4 - k * 2; n++) spot(to, X + side * n, Y - n * .5, FOAM[i >> 1 & 1]); } // the wake
        for (let i = 0; i < 9; i++) { const k = (t * .9 + i / 9) % 1, X = x + sin(i * 2.4) * wide * .7, Y = y - long * (.1 + (i * 3 % 9) / 11) - k * 12; if (Y > SEA + 8 && Y < H) { const c = FOAM[i & 1]; spot(to, X, Y, c); if (k < .7) { spot(to, X + 2, Y, c); spot(to, X + 1, Y - 1, c); spot(to, X + 1, Y + 1, c); } } } // bubbles
    }
    /* The line where the water cuts her off: a crest that runs along it. */
    const crest = (to, x, y, half, t, k = 1) => { for (let X = round(x - half); X <= x + half; X++) { const e = 1 - abs(X - x) / half, h = min(1, half / 80) * (2 * sin(X * .13 + t * 5) + 1.2 * sin(X * .37 - t * 4) + .7 * sin(X * .83 + t * 3)); if (e * 4 * k < (X * 7 % 5) / 5) continue; spot(to, X, y + h, FOAM[1]); spot(to, X, y + h + 1, FOAM[0]); if (X & 1) spot(to, X, y + h + 2, FOAM[0]); spot(to, X, y + h - 1, X % 3 ? FOAM[1] : FOAM[0]); } };
    /* A ring of foam where somebody comes out of the water: short strokes, the near ones longer. */
    function foam(to, x, y, rx, k, low = H) { for (let n = 0; n < 26; n++) { if ((n * 7 + 3) % 10 / 10 > k) continue; const a = n / 26 * TAU + .2 * sin(n * 5), X = round(x + cos(a) * rx * (1 + .07 * sin(n * 3))), Y = round(y + sin(a) * rx * .26), wide = 2 + (n * 5 % 4) + (sin(a) > 0 ? 3 : 0); if (Y < 0 || Y >= low) continue; for (let i = 0; i < wide; i++) if (X + i >= 0 && X + i < W) to[Y * W + X + i] = FOAM[n & 1]; if (Y < rows.from) rows.from = Y; if (Y >= rows.to) rows.to = Y + 1; } }
    const shade = (to, x, y, rx, ry, color) => { if (rx < 1) return; for (let r = -floor(ry); r <= ry; r++) { const Y = round(y) + r, w = round(rx * sqrt(max(0, 1 - (r / (ry + .5)) ** 2))); if (Y < 0 || Y >= H) continue; for (let X = max(0, round(x) - w); X < min(W, round(x) + w); X++) to[Y * W + X] = color; if (Y < rows.from) rows.from = Y; if (Y >= rows.to) rows.to = Y + 1; } };
    function rope(to, x0, y0, x1, y1, wide, color, dark) { const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) { const X = round(x0 + (x1 - x0) * i / n), Y = round(y0 + (y1 - y0) * i / n); if (Y < 0 || Y >= H) continue; for (let k = -1; k <= wide; k++) if (X + k >= 0 && X + k < W) to[Y * W + X + k] = k < 0 || k === wide || (i >> 1) % 4 === 0 ? dark : color; if (Y < rows.from) rows.from = Y; if (Y >= rows.to) rows.to = Y + 1; } }

    /* Small lights in a ring: where it was hit, and where the light gathers before an attack. */

    const q = {...REST}, put = more => Object.assign(q, REST, more);
    /* T: seconds since it began, long: how many it has; b: the boss, whose place it ends at; pic(name): a picture, or null while it is being made. */
    // The book returns to its drawer. Other cards pass it while it is far away.
    // Only the drawer changes depth. The pages and the spine stay face-on.
    const CARD_EDGE = pack('#b29a74');
    function drawer(side) {
        return (to, T, long, b, pic) => {
            const t = seg(T, 0, long), away = sin(PI*t) ** 2, x = b.x + side*26*sin(TAU*t)*away;
            const y = b.y + 17*away, size = 1 - .62*away;
            if (away > .25) {
                const gap = round(70 - 19*away), reach = round((away-.25)*34);
                for (const dir of [-1, 1]) {
                    const left = round(x + dir*gap);
                    for (let line = 0; line < 3; line++) {
                        const row = round(y - reach/2 + line*4);
                        if (row < 0 || row >= H) continue;
                        rope(to, left - reach/2, row, left + reach/2, row, 1, CARD_EDGE, CARD_EDGE);
                    }
                }
            }
            move(to, pic(String(t < .5 ? b.phase-1 : b.phase)+'0', t < .5),
                put({x, y, size, tall: 1 - .08*away, dark: 0}));
        };
    }
    // The choir takes one breath together, then passes the beat from side to side.
    function refrain(side) {
        return (to, T, long, b, pic) => {
            const t = seg(T, 0, long), breath = sin(PI*t) ** 2, beat = sin(TAU*t)*breath;
            move(to, pic(String(t < .5 ? b.phase-1 : b.phase)+'0', t < .5),
                put({x:b.x + side*10*beat, y:b.y - 9*breath, size:1 - .12*breath,
                    tall:1 + .19*beat, spin:side*.105*beat, dark:0}));
        };
    }
    const SHOWS = {
        b3: {
            pivot: [0,0],
            come(to, T, long, b, pic) {
                if (T < .6) return;
                const t = soft(T, .6, long-.1), settle = sin(PI*t);
                move(to, pic('00'), put({x:mix(27,b.x,t), y:mix(-18,b.y,t)+14*settle,
                    size:.23+.77*t, tall:1-.09*settle, dark:0}));
            },
            over: [drawer(1), drawer(-1), drawer(1)],
            warm: [0,1,2,3].flatMap(phase => [0,1].flatMap(frame =>
                (phase < 2 ? [1,2,4,5] : [3]).map(state => `${phase}${frame}/${state}`))),
            // Keep the readable page and forced opening in lockstep with the actual targets.
            of(b) {
                if (b.phase > 1) return b.parts[0].open ? 0 : 3;
                if (b.t % 5 >= 4.2 && !(b.parts[0].open && b.parts[1].open)) return b.parts[1].open ? 5 : 4;
                return b.parts[1].open ? (b.parts[0].open ? 2 : 1) : 0;
            },
            as(b, state) {
                if (state === 1) b.t += 5.8;
                if (state === 3) b.t = 4;
                if (state === 4 || state === 5) b.t = (state === 5 ? 9.4 : 4.4) + (b.t > 1 ? .32 : 0);
                b.s = state === 2 ? {forced:1} : undefined;
            }
        },
        b6: {
            pivot: [0,0],
            come(to, T, long, b, pic) {
                if (T < .7) return;
                const t = soft(T, .7, long-.1), hymn = sin(TAU*t)*(1-t);
                move(to, pic('00'), put({x:b.x + 18*hymn, y:mix(-35,b.y,t)+12*sin(PI*t),
                    size:.52+.48*t, tall:1-.16*hymn, spin:.15*hymn, dark:0}));
            },
            over: [refrain(-1), refrain(1), refrain(-1)], opens: 'voices'
        },
        b1: {
            pivot: [0, 3], close: ['10', '11'],
            /* Far away on the horizon, upright and small, no more than a sail; she swims nearer, from one side to the other, larger with every stroke. */
            come(to, T, long, b, pic, m) {
                if (T < .9) return; const e = seg(T, .9, long - .75), home = soft(T, long - 1, long), stroke = sin(T * 5.2), size = Math.exp(mix(Math.log(.13), Math.log(1.16), e ** 1.25)) * mix(1, 1 / 1.16, home), side = 52 * sin(e * 7.6) * (1 - e) ** .7;
                const x = mix(90 + side, b.x, soft(e, .55, 1)), y = mix(SEA - 26 * size + 5, b.y + 3, soft(e, .35, 1)) + 2.2 * stroke * size * (1 - home), foot = y + 30 * size, wet = 1 - soft(e, .6, .98);
                move(to, pic(`0${stroke > 0 ? 0 : 1}`), put({x, y: y + (x - 90) * tan(m.roll) * wet, size, spin: m.roll * wet * .7 + .1 * stroke * (1 - home) + .16 * cos(e * 7.6) * (1 - e), low: wet > .02 ? round(foot + 6 * (1 - wet) * size) : H, dark: size < .24 ? 2 : size < .42 ? 1 : 0, lag: 10 * stroke * (1 - home)}));
                if (wet > .02) { const Y = foot + (x - 90) * tan(m.roll) * wet + 6 * (1 - wet) * size - 1; crest(to, x, Y, 72 * size, T, wet * 2); if (size > .3) foam(to, x, Y + 5 * size, 80 * size, wet * .8); }
            },
            over: [
                /* She sinks behind the waves, line by line, and swims by under the ship, only a shadow. At night she comes up in front of us, large, in foam. */
                (to, T, long, b, pic, m) => {
                    const line = round(b.y + 36);
                    if (T < 1.15) { const k = seg(T, .25, 1.1), down = k * k * 118, breath = -9 * sin(seg(T, 0, .4) * PI); move(to, pic(`0${floor(T * 4) & 1}`, true), put({x: b.x + 4 * sin(T * 9) * k, y: b.y + 3 + breath + down, spin: .16 * k, tall: 1 + .07 * sin(seg(T, 0, .5) * PI), low: k > 0 ? line : H, dark: k > .7 ? 1 : 0, lag: 14 * sin(T * 8) * k})); if (k > 0) { crest(to, b.x, line - 1, 80 * (1 - k * .45), T, 2 * (1 - k * k)); foam(to, b.x, line + 5, 84 - 30 * k, 1 - k * .7); } }
                    if (T > .85 && T < 2.35) { const f = seg(T, .85, 2.35), near = f ** 1.35; shadow(to, mix(b.x, 90, soft(f, 0, .5)) + 10 * sin(f * 5), mix(line + 14, 500, near), mix(26, 200, near), mix(9, 46, near), T); }
                    if (T > 1.85) {
                        const f = seg(T, 1.85, 2.75), up = 1 - (1 - f) ** 2.4, home = soft(T, 2.6, long), size = mix(1.34, 1, home), water = 168, y = mix(mix(water + 88, 92, up), b.y + 3, home), x = mix(90, b.x, home), wet = 1 - soft(T, 2.5, 3);
                        move(to, pic(`1${floor(T * 2.6) & 1}`), put({x, y, size, spin: .12 * sin(f * PI * 1.5) * (1 - home), tall: 1 + .1 * sin(f * PI) * (1 - home), low: wet > 0 ? water + round((1 - wet) * 26) : H, dark: f < .35 ? 1 : 0, lag: -16 * sin(f * PI)}));
                        if (wet > 0) { crest(to, x, water - 1 + (1 - wet) * 26, 98 * min(1, f * 4), T, 2 * wet); foam(to, x, water + 7 + (1 - wet) * 26, 104 * min(1, f * 3), wet); for (let i = 0; i < 16; i++) { const a = (i * 5 % 16) / 16, k = clamp(f * 1.6 - a * .3); if (k > 0 && k < 1) { const X = x + (i / 15 - .5) * 170 * (.6 + k * .5), Y = water - sin(k * PI) * (26 + a * 44); spot(to, X, Y, FOAM[1]); spot(to, X + 1, Y, FOAM[0]); spot(to, X, Y + 1, FOAM[0]); } } }
                    }
                },
                /* Far out, and then so near that nothing is there but the moon she carries. */
                (to, T, long, b, pic, m) => {
                    const art = pic(`1${floor(T * 2.6) & 1}`, T < 1.6), away = soft(T, 0, .75), rush = soft(T, .7, 1.6), home = soft(T, 1.95, long - .15), k = rush * (1 - home), far = away * (1 - rush), size = Math.exp(mix(0, Math.log(4.8), k) + mix(0, Math.log(.36), far));
                    move(to, art, put({x: mix(b.x, 90, max(k, far * .7)) + 24 * sin(T * 2.4) * far, y: mix(mix(b.y + 3, 74, far), 138, k), size, spin: .42 * k + m.roll * (1 - k) * .8 * (1 - home), tall: 1 + .08 * sin(rush * PI), dark: far > .9 ? 1 : 0, lag: 22 * sin(T * 3) * far - 14 * sin(home * PI)}));
                }
            ]
        },
        b5: {
            pivot: [0, 0], close: ['10', '20'], opens: true, extra: {front: pic => paper(pic('00'), false), rear: pic => paper(pic('00'), true), other: pic => paper(pic('10'), false)},
            /* A sheet comes down, over and over, and stands. What is on it takes on color and steps out; the sheet lies down on the plan. */
            come(to, T, long, b, pic, m) {
                if (T < .7) return; const front = pic('front'), rear = pic('rear'), f = seg(T, .7, 2.5), fall = f * (2 - f), turns = 1 - land(f), home = soft(T, 3.3, long), X = mix(90, b.x, home), Y0 = mix(70, b.y, home), y = mix(46, Y0, fall) + 52 * sin(f * PI), x = mix(150, X, fall) - 60 * sin(f * PI * 1.5) * (1 - f), size = mix(.2, 1, fall), down = soft(T, 3.25, long - .05), hit = sin(seg(T, 2.35, 2.62) * PI);
                const lie = put({x: mix(x, 90, down), y: y + down * 66 + 200 * soft(T, 3.75, long) * down, size: size * (1 + down * .5), tall: 1 - .06 * hit, spin: turns * .7 + m.turn * down * .4, tip: turns * PI * 3 + down * 1.3, back: rear, dark: down > .7 ? 2 : down > .3 ? 1 : 0, lag: 24 * sin(f * PI * 3) * (1 - f)}); move(to, front, lie);
                /* the color runs down over the lines */
                const ink = seg(T, 2.6, 3.25); if (ink > 0) move(to, pic(`0${floor(T * 2) & 1}`), put({x: X, y: Y0, size: 1 + .07 * sin(seg(T, 3.1, 3.6) * PI), low: ink < 1 ? round(Y0 - 64 + 126 * ink) : H}));
            },
            over: [
                /* The color runs out of him upward: he is a drawing on his sheet. The sheet is turned over, and on its back is another one, who takes on color and steps out. */
                (to, T, long, b, pic) => {
                    const out = seg(T, .3, .75), f = soft(T, .75, 1.95), ink = seg(T, 2, 2.5), gone = soft(T, 2.45, long), here = land(seg(T, 0, .35)), lift = sin(f * PI);
                    move(to, pic(f < .5 ? 'front' : 'other'), put({x: b.x, y: b.y + (1 - here) * 40 + gone * 210 - 5 * lift, size: mix(.55, 1, here) * (1 - .2 * lift) * (1 + gone * .3), hinge: gone ? 0 : 1, tip: gone ? gone * 1.25 : (f < .5 ? f : f - 1) * PI, dark: 3}));
                    if (out < 1) move(to, pic('00', true), put({x: b.x, y: b.y, low: round(b.y + 64 - 128 * out), size: 1 + .05 * sin(seg(T, 0, .3) * PI)})); else if (ink > 0) move(to, pic('10'), put({x: b.x, y: b.y, low: ink < 1 ? round(b.y - 64 + 128 * ink) : H, size: 1 + .06 * sin(seg(T, 2.45, 2.85) * PI)}));
                },
                /* The bottle it all comes from: it comes so near that there is nothing else, and goes back. */
                (to, T, long, b, pic) => { const k = soft(T, .1, 1.25) * (1 - soft(T, 1.6, long - .1)), s = Math.exp(Math.log(4.8) * k), up = sin(seg(T, 0, .3) * PI); move(to, pic(T < 1.42 ? '10' : '20', T < 1.42), put({x: mix(b.x, 90, k), y: mix(b.y - 2, 150, k), size: s * (1 - .07 * up), spin: -.5 * k, py: 0})); },
                /* Like compasses: far back over the plan, once round on the point, and near again. */
                (to, T, long, b, pic) => { const f = soft(T, .1, long - .25), far = sin(f * PI), k = far * far * (3 - 2 * far); move(to, pic(T < long * .47 ? '20' : '30', T < long * .47), put({x: mix(b.x, 90, k) + 26 * sin(f * TAU), y: b.y + 34 * k, spin: TAU * land(f), size: Math.exp(Math.log(.36) * k)})); }
            ]
        },
        b2: {
            pivot: [0, 14], landing: true, extra: {barrel: pic => barrel([pic('00'), pic('10')])},
            /* Shot up out of the middle of the ring, over and over, past the edge of the picture almost, and down on his tail. */
            come(to, T, long, b, pic) {
                if (T < 1.3) return; const f = seg(T, 1.3, 2.75), up = 1 - (1 - f) * (1 - f), g = soft(T, 2.6, 3.4), hit = sin(seg(T, 3.3, 3.55) * PI), size = mix(.05 + 1.5 * up, 1, g), y = mix(mix(118, 128, up), b.y + 14, g), x = mix(90, b.x, g), high = sin(seg(T, 1.3, 3.4) * PI);
                shade(to, mix(90, x, .7), mix(124, y + 40, g), 34 * (.3 + .7 * f) * (1 - high * .25) * (1 - soft(T, 3.4, long)), 9 * (.3 + .7 * f), pack('#4a2826'));
                move(to, pic(hit > .4 ? '02' : f < 1 ? '01' : '00'), put({x, y: y + hit * 5, size, tall: 1 - .13 * hit + .1 * sin(f * PI), spin: -(1 - up) * TAU * 2.25 - (1 - g) * TAU * .25 * up, dark: f < .12 ? 2 : f < .2 ? 1 : 0, lag: 34 * (1 - g) * up}));
            },
            over: [
                /* A painted barrel rolls in from the front row, right over him, and on to the far side of the ring. */
                (to, T, long, b, pic) => {
                    const f = seg(T, .05, long - .1), away = f ** .85, size = Math.exp(mix(Math.log(2.6), Math.log(.42), away)), y = (b.y + 161) * size - 155 /* where the ring would have its horizon */, over = size < 1.02, hop = -11 * sin(seg(T, .35, .95) * PI), bob = over ? 1 - Math.exp(-(T - long * .5) * 3.2) * cos((T - long * .5) * 11) : 1; // it has gone over him, and he springs back
                    const he = () => move(to, pic(over ? '10' : hop < -2 ? '02' : '00', !over), put({x: b.x, y: b.y + 14 + (over ? 10 * (1 - bob) : hop), tall: over ? .76 + .24 * bob : 1 - hop * .008, size: 1}));
                    const it = () => { if (f >= 1) return; shade(to, 90, y + 58 * size, 84 * size, 8 * size, pack('#2c1620')); move(to, pic('barrel'), put({x: mix(90, b.x, sin(f * PI)), y, size, drum: BARREL.r, on: T * 170 - 20, turn: BARREL.turn, dark: size < .22 ? 2 : size < .4 ? 1 : 0})); };
                    if (over) { it(); he(); } else { he(); it(); } // in front of him, then behind
                },
                /* On the trapeze: away to the far side of the ring, and near, and away, and near. */
                (to, T, long, b, pic) => {
                    const k = soft(T, 0, .35) * (1 - soft(T, long - .75, long - .1)), a = sin(T * 3.5 - .2) * k, size = Math.exp(.62 * -a + (a > 0 ? -.35 * a : 0)), spin = .5 * a, x = mix(b.x, 90, k) - 16 * sin(T * 1.75) * k, y = mix(b.y + 14, 104, k) - 30 * a * k - 18 * a * a * k, c = cos(spin), s = sin(spin), pin = (u, v) => [x + (u * c - v * s) * size, y + (u * s + v * c) * size];
                    if (k > .05) for (const side of [-1, 1]) { const [px, py] = pin(side * 44, -16); rope(to, 90 + side * 30, -4, px, mix(-4, py, min(1, k * 1.6)), size > 1.15 ? 2 : 1, pack('#b88848'), pack('#2c1620')); }
                    move(to, pic(T < long * .5 ? '10' : '20', T < long * .5), put({x, y, size, spin, lag: -30 * cos(T * 3.5 - .2) * k, dark: 0}));
                }
            ],
            /* One cartwheel about his own drum: the heart, the one place that can be hit, stays where it is. */
            sign: {id: 'wheel', show(to, p, b, pic) { const f = smooth(p); move(to, pic(`${b.phase}1`), put({x: b.x, y: b.y + 14, spin: f * TAU, lag: 20 * sin(f * PI), size: 1 + .1 * sin(f * PI)})); }}
        },
        b4: {
            pivot: [0, 0], also: ['00/2', '01/2', '00/1'], of: b => { if (b.phase || b.dying > 0) return 0; const a = b.attack, open = a.state === 'tell' ? smooth(a.p * 1.4) : a.state === 'fire' ? 1 : clamp(1 - a.t * 2.2); return open > .75 ? 0 : open > .3 ? 1 : 2; }, as: (one, st) => { one.attack.t = [0, .22, 1][st]; },
            /* Let down on its vines out of the dark above, much too near, and swinging. */
            come(to, T, long, b, pic) {
                if (T < .8) return; const f = seg(T, .8, 2.7), rest = 1 - soft(T, 1.6, long), swing = sin((T - .8) * 2.3) * rest, size = 1 + .3 * rest, stop = sin(seg(T, 2.2, 3.1) * PI);
                move(to, pic(`0${swing > 0 ? 0 : 1}/2`), put({x: mix(90, b.x, 1 - rest) - 34 * swing, y: mix(-78, b.y, 1 - (1 - f) ** 3) + 4 * stop, size, tall: 1 + .1 * stop, spin: .26 * swing}));
            },
            over: [
                /* Drawn up, and let down again on the far side of the garden; it comes back as that turns. */
                (to, T, long, b, pic) => {
                    if (T < 1.1) { const k = seg(T, .2, 1.1), dip = sin(seg(T, 0, .4) * PI); move(to, pic('00', true), put({x: b.x, y: b.y + 8 * dip - 190 * k * k, tall: 1 + .1 * dip, spin: .12 * k})); return; }
                    const f = soft(T, 1.1, long), down = 1 - (1 - seg(T, 1.1, 1.8)) ** 3, size = Math.exp(Math.log(.44) * (1 - f)), swing = sin((T - 1.1) * 3) * (1 - f); move(to, pic(`1${swing > 0 ? 0 : 1}`), put({x: mix(48, b.x, f) + 16 * swing, y: mix(-60, mix(34, b.y, f), down), size, spin: -.2 * swing}));
                },
                /* It takes a breath, and the flower with it: large, and larger, and it is open for good. */
                (to, T, long, b, pic) => { const k = soft(T, .1, 1.5) * (1 - soft(T, 1.75, long - .1)), beat = sin(T * 7) * .07 * sin(seg(T, .2, long) * PI); move(to, pic(T < 1.5 ? '10' : '20', T < 1.5), put({x: mix(b.x, 90, k), y: mix(b.y, 104, k), size: Math.exp(Math.log(2) * k), tall: 1 + beat, spin: .16 * sin(T * 2.2) * k})); },
                /* The vines swing it from one wall to the other, near in the middle and small at the sides. */
                (to, T, long, b, pic) => { const k = soft(T, .1, .7) * (1 - soft(T, long - .8, long - .05)), a = sin((T - .1) * 3.1) * .62 * k; move(to, pic(T < long / 2 ? '20' : '30', T < long / 2), put({x: mix(b.x, 90, k) + 84 * sin(a), y: b.y + 30 * k * cos(a * 2), size: 1 + k * (.45 * cos(a * 2.6) - .05), spin: -a * .7})); }
            ]
        },
        b7: {
            pivot: [0, 0], also: ['00/1', '00/2', '01/1', '01/2'], of: b => { const to = (b.ship || 90) - b.x; return to < -14 ? 1 : to > 14 ? 2 : 0; }, as: (one, st) => { one.ship = [90, 40, 140][st]; },
            /* A point of light over the horizon, from one side to the other, and once round on its own nose. */
            come(to, T, long, b, pic) {
                if (T < .8) return; const f = seg(T, .8, long - .5), home = soft(T, long - 1.1, long), size = mix(Math.exp(mix(Math.log(.1), Math.log(1.3), f)), 1, home), arc = sin(f * 5.6) * (1 - f) ** .6;
                move(to, pic(`0${floor(T * 5) & 1}`), put({x: mix(90 + 58 * arc, b.x, home), y: mix(70 + 26 * sin(f * 3), b.y, home), size, spin: .7 * cos(f * 5.6) * (1 - f) + TAU * soft(T, long * .45, long * .82), dark: size < .22 ? 1 : 0}));
            },
            over: [
                /* It flies the curve you have flown: away to the left, small, round, and back. */
                (to, T, long, b, pic) => { const f = soft(T, .05, long - .05), a = f * TAU, away = (1 - cos(a)) / 2; move(to, pic(T < long / 2 ? '00' : '10', T < long / 2), put({x: mix(b.x, 90, away) - 52 * sin(a), y: b.y + 18 * away, size: Math.exp(Math.log(.3) * away), spin: -.75 * sin(a)})); },
                /* Nose to nose. */
                (to, T, long, b, pic) => { const k = soft(T, .1, 1.35) * (1 - soft(T, 1.7, long - .1)); move(to, pic(T < 1.5 ? '10' : '20', T < 1.5), put({x: mix(b.x, 90, k), y: mix(b.y, 122, k), size: Math.exp(Math.log(2.5) * k), spin: .34 * sin(T * 2.1) * k})); },
                /* A whole loop: up and over you, and in again from the horizon, upside down until it is close. */
                (to, T, long, b, pic) => {
                    if (T < 1) { const k = seg(T, .1, 1); move(to, pic('20', true), put({x: b.x, y: b.y - 210 * k * k, size: 1 + 1.1 * k * k})); return; }
                    const f = soft(T, 1.05, long - .05); if (T < 1.05) return; move(to, pic('30'), put({x: mix(90, b.x, f) + 30 * sin(f * PI), y: mix(88, b.y, f) + 26 * sin(f * PI), size: Math.exp(Math.log(.16) * (1 - f)), spin: PI * (1 - soft(T, 1.5, long - .3)), dark: f < .08 ? 1 : 0}));
                }
            ]
        },
        b9: {
            pivot: [0, 0], also: ['00/1', '01/1', '00/3', '00/5'], of: b => { const s = b.speech; return s ? s.choke > .3 ? 6 : clamp(round((s.jaw - .3) / .14), 0, 5) : 0; }, as: (one, st) => { one.speech = {jaw: st > 5 ? .7 : .3 + .14 * st, choke: st > 5 ? .4 : 0}; },
            /* Hops in from far back in the throat, and lands on its own bellows each time. */
            come(to, T, long, b, pic) {
                if (T < .7) return; const f = seg(T, .7, long - .5), n = f * 3, u = n % 1, hop = f < 1 ? sin(u * PI) : 0, size = mix(.24, 1, smooth(f)), flat = f < 1 ? max(0, 1 - min(u, 1 - u) * 6) : 1 - soft(T, long - .5, long), side = f < 1 ? sin(n * PI / 2) * (1 - f) : 0;
                move(to, pic(flat > .5 ? '00' : '00/3'), put({x: mix(90, b.x, f) + 46 * side, y: mix(104, b.y, smooth(f)) - 44 * hop * size + 10 * flat * size, size: size * (1 + .12 * flat), tall: 1 - .22 * flat, spin: .2 * hop * (floor(n) & 1 ? 1 : -1), dark: size < .3 ? 1 : 0}));
            },
            over: [
                /* It draws breath, narrow and tall, and then says it to your face. */
                (to, T, long, b, pic) => { const air = soft(T, .05, .8) * (1 - soft(T, .9, 1.15)), k = soft(T, .9, 1.4) * (1 - soft(T, 2, long - .1)), shake = sin(T * 9) * .05 * k; move(to, pic(T < .9 ? '00' : k > .3 ? '10/5' : '10', T < .9), put({x: mix(b.x, 90, k), y: mix(b.y, 112, k) - 6 * air, size: (1 - .1 * air) * Math.exp(Math.log(2.1) * k), tall: 1 + .3 * air - shake})); }
            ]
        },
        b10: {
            pivot: [0, 26], plain: true, also: ['00/1', '00/2', '00/3', '00/5', '00/4'], of: b => { const s = b.gift; if (s.open > 0) return s.open > .22 && s.open < (s.level ? 6 : 7.5) - .2 ? 5 : 6; return clamp([3, 3, 4, 4][s.level || 0] - s.left, 0, 4); }, as: (one, st) => { one.bare = true; one.gift = {level: 3, left: 4 - (st > 4 ? 0 : st), open: st === 5 ? 3 : st > 5 ? .1 : 0, shake: 0, dent: 0}; },
            /* From the far end of the table, in short proud hops, one for each course. */
            come(to, T, long, b, pic) {
                if (T < .7) return; const f = seg(T, .7, long - .4), n = f * 5, u = n % 1, hop = f < 1 ? sin(u * PI) : 0, near = (floor(n) + smooth(u)) / 5, size = Math.exp(Math.log(.16) * (1 - (f < 1 ? near : 1))), flat = f < 1 ? max(0, 1 - min(u, 1 - u) * 7) : 1 - soft(T, long - .4, long);
                shade(to, b.x, mix(150, b.y + 34, f), 40 * size * (1 - hop * .3), 5 * size, pack('#120c16')); move(to, pic(`0${floor(n) & 1}`), put({x: b.x, y: mix(150, b.y + 26, f) - 20 * hop * size, size, tall: 1 - .16 * flat + .06 * hop, spin: .1 * hop * (floor(n) & 1 ? 1 : -1), dark: size < .26 ? 1 : 0}));
            },
            over: [
                /* Something in it wants out: it jumps, swells, turns once in the air, and sits there again, wrapped up as new. */
                (to, T, long, b, pic) => { const up = sin(seg(T, .5, 2.3) * PI), crouch = sin(seg(T, 0, .5) * PI), bump = Math.exp(-max(0, T - 2.3) * 5) * (T > 2.3 ? cos((T - 2.3) * 12) : 0); move(to, pic(T < 1.4 ? '00' : '10'), put({x: mix(b.x, 90, up), y: b.y + 26 + 52 * up, size: 1 + .75 * up, tall: 1 - .2 * crouch - .16 * bump, spin: TAU * soft(T, .6, 2.2)})); },
                /* Down to the far end of the table for the last course, and back in three hops. */
                (to, T, long, b, pic) => {
                    const off = soft(T, .1, 1.1), back = seg(T, 1.2, long - .2), n = back * 3, u = n % 1, hop = back > 0 && back < 1 ? sin(u * PI) : 0, near = back < 1 ? (floor(n) + smooth(u)) / 3 : 1, k = off * (1 - near), size = Math.exp(Math.log(.26) * k);
                    move(to, pic(T < 1.15 ? '10' : '20', T < 1.15), put({x: b.x, y: mix(b.y + 26, 150, k) - 26 * hop * size, size, tall: 1 + .08 * hop, spin: .12 * hop * (floor(n) & 1 ? 1 : -1)}));
                }
            ]
        }
    };

    /* ---------- What the ground answers ----------
       roll: the horizon, lean: from seen from above to running away into depth, turn: about the ship, rush: how much farther it has run. */
    const WARN = pack('#ffe066'), FAST = 36 * DEG, motion_ = {id: '', at: NaN, roll: 0, lean: 0, turn: 0, rush: 0, high: 0, flow: 0, went: 0}, want = {roll: 0, lean: 0, turn: 0, rush: 0, high: 0};
    const GROUND = {
        b1(p, t) {
            if (p.come > 0) { const k = 1 - p.come; want.roll = 17 * DEG * sin(seg(k, .25, .92) * TAU); want.rush = 55; }
            else if (p.over > 0) { const k = 1 - p.over, s = p.phase & 1 ? 1 : -1; want.roll = s * 25 * DEG * (sin(seg(k, .06, .62) * PI) - .5 * sin(seg(k, .62, 1) * PI)); want.rush = 50; }
            else if (p.doing === 'swell' && p.state === 'fire') want.roll = 15 * DEG * sin(p.since * 1.7) * smooth(p.since * 2); // with the two streams of its shots
            else if (p.doing === 'undertow' && p.state === 'fire') want.roll = -11 * DEG * sin(p.since * 1.3);
        },
        b5(p, t) {
            want.lean = p.come > 0 ? .25 * smooth(1 - p.come) : p.phase ? 1 : .25; const quarter = [0, 62, -14, 40][p.phase] || 0; // each time it leaves the plan lying another way
            want.turn = (quarter + (p.phase && p.doing === 'stairs' ? 30 : 0)) * DEG;
            if (!p.phase || p.come > 0) return; want.roll = clamp((p.ship - 90) / 70, -1, 1) * -13 * DEG; want.high = p.over > 0 ? 1 : p.doing === 'pillars' || p.doing === 'plumb' ? 0 : .5 + .5 * sin(t * .5); // it is flown over: it banks with the ship, now higher, now lower
        },
        b4(p) { want.turn = (p.phase * 50 + (p.doing === 'petals' ? 14 : p.doing === 'unfold' ? -16 : 0)) * DEG; }, // the round garden goes on turning, one bed at a time
        b7(p, t) { // it is flown over: it banks with the ship, and the other way for the one who practices being you
            want.rush = 46; want.roll = p.come > 0 ? 18 * DEG * sin(seg(1 - p.come, .15, .95) * TAU) : p.over > 0 ? 22 * DEG * sin(seg(1 - p.over, .05, .95) * TAU) : clamp((p.ship - 90) / 70, -1, 1) * -15 * DEG; want.high = .5 + .5 * sin(t * .4);
        },
        b9(p) { want.roll = p.over > 0 ? 8 * DEG * sin((1 - p.over) * TAU) : p.doing === 'chew' && p.state !== 'rest' ? 6 * DEG : p.doing === 'say' && p.state === 'fire' ? -4 * DEG : 0; want.rush = p.come > 0 || p.over > 0 ? 40 : p.doing === 'chew' && p.state === 'fire' ? 16 : 0; }, // it swallows, and the throat leans
        b10(p, t) { want.rush = p.come > 0 ? 40 : p.over > 0 ? -34 : 0; want.roll = p.over > 0 ? 6 * DEG * sin((1 - p.over) * TAU) : 0; }, // along under the long table
        b2(p) {
            want.lean = p.come > 0 ? sin(seg(1 - p.come, .1, .9) * PI) * .9 : p.over > 0 ? mix(p.phase > 1 ? .6 : .2, 1, sin((1 - p.over) * PI)) : p.phase ? .6 : .2;
            if (p.doing === 'wheel' && p.state === 'fire' || p.come > 0 || p.over > 0) want.rush = 30; // it turns under him
        }
    };
    /* Asked once for each picture by the painter of the place. No faster than FAST, whatever is wanted. */
    function motion(p, t, calm) {
        const m = motion_; if (m.id !== p.id || p.come > .97) { m.id = p.id; m.at = t; m.roll = m.lean = m.turn = m.rush = m.high = m.flow = m.went = 0; }
        if (calm) { m.at = NaN; m.roll = m.lean = m.turn = m.high = 0; return m; }
        const dt = t - m.at > 0 && t - m.at < .2 ? t - m.at : 0; m.at = t; want.roll = want.lean = want.turn = want.rush = want.high = 0; if (!p.down) GROUND[p.id]?.(p, t);
        const go = (now, to, fast) => now + clamp((to - now) * min(1, dt * 5), -fast * dt, fast * dt); m.roll = go(m.roll, want.roll, p.id === 'b5' ? 9 * DEG : p.id === 'b7' && !(p.come > 0 || p.over > 0) ? 11 * DEG : FAST); m.turn = go(m.turn, want.turn, p.id === 'b5' ? 27 * DEG : p.id === 'b4' ? 13 * DEG : FAST); m.high = go(m.high, want.high, .5); m.lean = go(m.lean, want.lean, p.down ? 3 : .8);
        if (p.id === 'b2') { if (m.went > 3.4) { m.went += dt; want.rush = 0; if (m.went > 5.4) m.went = 0; } else if (want.rush) m.went += dt; else m.went = max(0, m.went - dt); } // the ring never turns for longer than that without a rest
        m.flow += clamp(want.rush - m.flow, -90 * dt, 90 * dt); m.rush += m.flow * dt; return m;
    }

    /* ---------- On the screen ---------- */

    let canvas = null, own = null, image = null, view = null, sheet = null, ready = null, wasWear = 0, wasPhase = 0;
    const POSES = [[.4, ''], [3.1, ''], [1.05, '']]; // moments of its own drawing: at rest, the other half of a breath, and landing
    function open(makeCanvas) { if (canvas) return; canvas = makeCanvas(W, H); own = canvas.getContext('2d'); image = own.createImageData(W, H); view = new Uint32Array(image.data.buffer); sheet = makeCanvas(W, H).getContext('2d', {willReadFrequently: true}); sheet.imageSmoothingEnabled = false; }
    /* The boss as it stands there by itself, quiet, for a portrait. */
    const sitter = {bare: false, speech: undefined, gift: undefined, def: null, x: 90, y: 135, phase: 0, parts: [], attack: {id: '', state: 'rest', t: 0, p: 0, index: 0}, hurt: 0, entering: 0, dying: 0, t: 0, ease: 0, ship: 90, warn: null}, big = {}, clock = typeof performance === 'object' ? performance : Date, budget = {until: 0, ms: 0}, late = () => clock.now() > budget.until;
    /* Which of its parts are gone and which are open, as a number. 0: all there, none open. */
    function wearOf(b, opens) { let n = 0; for (let i = 0; i < b.parts.length; i++) { const p = b.parts[i]; if (!p.alive) n |= 1 << i; else if (opens && p.open && p.def.open && (!b.phase || opens === 'voices')) n |= 256 << i; } return n; }
    /* st: how it stands just now, a number that its show gives (of) and knows to set up again (as): a mouth, a flower, which way it looks. */
    function sit(def, phase, pose, wear, st = 0) { Object.assign(sitter, {def, phase, s: undefined, bare: false, speech: undefined, gift: undefined, attack: {id: '', state: 'rest', t: 0, p: 0, index: 0}, ship: 90, x: 90, y: 135, t: POSES[pose][0], parts: def.phases[phase].parts.map((p, i) => ({id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, weak: !!p.weak, hp: p.hp || 0, alive: !(wear >> i & 1), open: !!(wear >> i & 256), hurt: 0, def: p}))}); SHOWS[def.id].as?.(sitter, st); return sitter; }
    function portrait(def, show, phase, pose, wear, st = 0) {
        const one = sit(def, phase, pose, wear, st); sheet.clearRect(0, 0, W, H); def.draw(sheet, one, one.t, false);
        const all = new Uint32Array(sheet.getImageData(0, 0, W, H).data.buffer); let l = W, r = 0, o = H, u = 0; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (all[i] >>> 24 > 127) { if (x < l) l = x; if (x > r) r = x; if (y < o) o = y; if (y > u) u = y; }
        const w = r - l + 1, h = u - o + 1, cut = new Uint32Array(w * h); for (let y = 0; y < h; y++) cut.set(all.subarray((o + y) * W + l, (o + y) * W + l + w), y * w);
        const art = picture(cut, w, h, 90 + show.pivot[0] - l, 135 + show.pivot[1] - o, show.sets); art.left = l; art.top = o; art.phase = phase; art.pose = pose; art.wear = wear; art.st = st; return art;
    }
    /* The whole figure S times as large: its draw() puts it together from its larger pieces and knows nothing of that. */
    function large(S, def, art, makeCanvas) {
        const paper = big[S] ||= (() => { const c = makeCanvas(W * S, H * S), ctx = c.getContext('2d', {willReadFrequently: true}); ctx.imageSmoothingEnabled = false; return {ctx, pen: {canvas: c, get fillStyle() { return ctx.fillStyle; }, set fillStyle(v) { ctx.fillStyle = v; }, fillRect(x, y, w, h) { ctx.fillRect(x * S, y * S, w * S, h * S); }, drawImage(from, x, y, w, h, X, Y, wide, high) { const k = from.res || 1; if (w === undefined) ctx.drawImage(from, x * S, y * S, from.width / k * S, from.height / k * S); else if (X === undefined) ctx.drawImage(from, x * S, y * S, w * S, h * S); else ctx.drawImage(from, x * k, y * k, w * k, h * k, X * S, Y * S, wide * S, high * S); }}}; })();
        const one = sit(def, art.phase, art.pose, art.wear, art.st); paper.ctx.clearRect(0, 0, W * S, H * S); def.draw(paper.pen, one, one.t, false); return paper.ctx;
    }
    /* From here on a little is done with each picture of the game, and it goes on where it stopped. */
    function* better(def, art, S, makeCanvas) {
        let ctx; while (!(ctx = def.fine(S, max(.2, budget.until - clock.now()), () => large(S, def, art, makeCanvas)))) yield;
        const x0 = S === 5 ? floor(art.px - CLOSE / 2) : 0, y0 = S === 5 ? floor(art.py - CLOSE / 2) : 0, w = (S === 5 ? CLOSE : art.w) * S, h = (S === 5 ? CLOSE : art.h) * S, px = new Uint32Array(ctx.getImageData((art.left + x0) * S, (art.top + y0) * S, w, h).data.buffer), to = new Uint8Array(w * h);
        for (let i = 0; i < to.length; i++) { to[i] = code(art, px[i]); if (!(i & 1023) && late()) yield; }
        yield* done(art, S, to, x0, y0);
    }
    function* done(art, S, to, x0, y0) { const bold = S === 3 ? bolder(to, art.w * 3, art.h * 3) : null; yield; tint(art); if (S === 3) { art.bold = bold; art.three = to; art.four = null; } else { art.ox = x0; art.oy = y0; art.five = to; } }
    function* painted(art, plan) {
        const S = 3, w = art.w * S, to = new Uint8Array(w * art.h * S); grain = S;
        for (let i = 0; i < to.length; i++) { const c = plan.f((i % w + .5) / S - art.w / 2, (floor(i / w) + .5) / S - art.h / 2); if (c) to[i] = code(art, pack(c)); if (!(i & 63) && late()) { grain = 1; yield; grain = S; } }
        grain = 1; yield* done(art, S, to, 0, 0);
    }
    /* What a boss needs is made beforehand, for as many milliseconds of each picture of the game as are given, while nothing of it is wanted yet: first plain, then finer, and last what comes nearest. */
    // Sample the actual choir rules. Prepare one layer per tick before its first use.
    // Missing props still use the ordinary wear cache, never an exponential set of variations.
    function voiceFrames(def) {
        const cards = [];
        for (const [phase, state] of def.phases.entries()) {
            const seen = new Set();
            for (let beat = 0; beat < 5; beat++) {
                const t = (beat + .5) * 1.7;
                let mask = 0;
                for (let i = 0; i < 5; i++) if (state.parts[i].open(t, null, null)) mask |= 256 << i;
                if (seen.has(mask) || !mask) continue;
                seen.add(mask);
                for (let pose = 0; pose < 2; pose++) cards.push({phase, pose, mask});
            }
        }
        return cards;
    }
    const wornKey = (phase, pose, wear, st) => ((st * 8 + phase) * 4 + pose) * 65536 + wear;
    function prepare(def, hard, makeCanvas, ms = .8) {
        const show = SHOWS[def.id]; if (!show || !def.phases) return; open(makeCanvas); const key = def.id + hard;
        if (ready?.key !== key) {
            const names = def.phases.flatMap((_, n) => [`${n}0`, `${n}1`, ...(show.landing && !n ? [`${n}2`] : [])]), extra = Object.keys(show.extra || {}), of = n => names.filter(k => +k[0] === n);
            ready = {key, def, show, voices: show.opens === 'voices' ? voiceFrames(def) : [], art: {}, worn: new Map(), made: names.concat(extra, show.warm || []), next: 0, work: null, list: [...of(0), ...extra.filter(k => k !== 'barrel' && !(+k[1] > 0)), ...of(1), ...extra.filter(k => k === 'barrel' || +k[1] > 0), ...names.filter(k => +k[0] > 1)].map(k => [k, 3]).concat((show.close || []).map(k => [k, 5]), (show.also || []).concat(show.warm || []).map(k => [k, 3]))};
        }
        if (ready.next < ready.made.length) { const art = need(ready.made[ready.next]); if (finish(art)) ready.next++; return; }
        if (ready.voices.length) {
            const card = ready.voices[0], {phase, pose, mask} = card, key = wornKey(phase, pose, mask, 0);
            if (ready.worn.has(key)) { ready.voices.shift(); return; }
            card.art ||= portrait(def, show, phase, pose, mask);
            if (finish(card.art)) {
                ready.worn.set(key, card.art);
                ready.list.push([card.art, 3]);
                ready.voices.shift();
            }
            return;
        }
        if (!ready.work) { const job = ready.list.shift(); if (!job) return; const art = typeof job[0] === 'string' ? need(job[0]) : job[0]; ready.work = art.plan ? painted(art, art.plan) : better(def, art, job[1], makeCanvas); }
        budget.until = clock.now() + ms; if (ready.work.next().done) ready.work = null;
    }
    const need = name => ready.art[name] ||= ready.show.extra?.[name] ? (plan => { const {w, h, px, py, f} = plan, colors = new Uint32Array(w * h); for (let i = 0; i < w * h; i++) { const c = f(i % w - w / 2 + .5, floor(i / w) - h / 2 + .5); if (c) colors[i] = pack(c); } return Object.assign(picture(colors, w, h, px, py), {plan}); })(ready.show.extra[name](need)) : portrait(ready.def, ready.show, +name[0], +name[1], 0, +name[3] || 0); // '10/2': phase, moment, stance
    /* The same figure with what it has lost. The first time it is made at once, and then made finer before anything else. */
    function figure(phase, pose, wear, st = 0) {
        const same = need(NAMES[phase][pose][st]); if (!wear) { if (same.stage < 2) while (!finish(same)); return same; } const key = wornKey(phase, pose, wear, st); let art = ready.worn.get(key);
        if (!art) { art = portrait(ready.def, ready.show, phase, pose, wear, st); while (!finish(art)); ready.worn.set(key, art); ready.list.unshift([art, 3]); } return art;
    }
    const NAMES = [0, 1, 2, 3, 4].map(n => [0, 1, 2].map(k => Array.from({length: 10}, (_, st) => st ? `${n}${k}/${st}` : `${n}${k}`)));
    /* old: as it stood when its phase ended, without what has been shot off. */
    const pic = (name, old) => { if (old && wasWear && +name[0] === wasPhase) return figure(wasPhase, +name[1], wasWear); const art = need(name); while (art.stage < 2) finish(art); return art; };
    /* While it attacks: as its rules have it (sways in shooter-bosses.js), so that it can be hit where it is seen. It grows and turns in steps too small to be
       seen, less than half a pixel at its edge, and between two steps the picture of the moment before is laid down again. */
    const step = {art: null, src: null, size: 0, tall: 0, spin: 0, dark: 0, x: 0, y: 0, whole: false}, dots = (ctx, x, y, rx, ry, n, turn, a, b) => { for (let i = 0; i < n; i++) { const e = i / n * TAU + turn; ctx.fillStyle = i & 1 ? a : b; ctx.fillRect(round(x + cos(e) * rx) - 1, round(y + sin(e) * ry) - 1, 2, 2); } };
    function pose(ctx, b, evens) {
        const o = b.pose, [hx, hy] = ready.show.pivot, x = b.x + hx, y = b.y + hy, art = figure(b.phase, b.t * 1.4 % 1 < .5 ? 0 : 1, ready.show.plain ? 0 : wearOf(b, ready.show.opens), ready.show.of?.(b) || 0);
        b.def.floor?.(ctx, b, false); const dim = b.def.dim ? round(b.def.dim(b) * 3) : 0;
        lit(art, put({x, y, size: o.wide, tall: o.tall / o.wide, spin: o.turn, dark: max(dim, evens > .5 ? 3 : 0)})); // Only the moving body goes into dusk. The attack layer keeps its colors.
        const size = round(o.wide * 64) / 64, tall = round(o.tall * 64) / 64, spin = round(o.turn * 96) / 96, X = round(x), Y = round(y), far = art.reach * max(size, tall) + 1, whole = X > far && X < W - far && Y > far && Y < H - far, src = art.three || art.four || art.one;
        if (step.art !== art || step.src !== src || step.size !== size || step.tall !== tall || step.spin !== spin || step.dark !== q.dark || !(whole && step.whole) && (step.x !== X || step.y !== Y)) {
            wipe(); lay(view, art, put({x: X, y: Y, size, tall: tall / size, spin, dark: q.dark})); show_(); step.art = art; step.src = src; step.size = size; step.tall = tall; step.spin = spin; step.dark = q.dark; step.x = X; step.y = Y; step.whole = whole;
        }
        ctx.drawImage(canvas, X - step.x, Y - step.y);
        for (const p of b.parts) if (p.alive && p.weak && p.hurt > .4) dots(ctx, b.x + p.x, b.y + p.y, p.w * .56, p.h * .56, 18, 0, '#ffffff', '#ffffff');
        if (b.attack.state === 'tell') {
            const book = b.def.id === 'b3', choir = b.def.id === 'b6', dy = book ? 26 : 14;
            const color = book ? (b.attack.id === 'flutter' ? '#ff7a4a' : '#5fa8f0') :
                choir ? (b.attack.id === 'breath' ? '#ff9ad0' : '#7dffd6') : '#ffe066';
            const angle = book || choir ? o.turn : 0;
            dots(ctx, x - sin(angle)*dy*o.wide, y + cos(angle)*dy*o.tall,
                (1 - b.attack.p) * 24 + 4, (1 - b.attack.p) * 24 + 4, 8, b.attack.p * 2, '#ffffff', color);
        }
    }
    const wipe = () => { if (rows.to > rows.from) view.fill(0, rows.from * W, rows.to * W); rows.from = H; rows.to = 0; step.art = null; };
    let shown0 = 0, shown1 = 0; // the rows that are on the canvas now: only they, and the new ones, are sent
    const show_ = () => { rows.from = max(0, rows.from); rows.to = min(H, rows.to); const a = min(rows.from, shown0), z = max(rows.to, shown1); if (z > a) own.putImageData(image, 0, 0, 0, a, W, z - a); shown0 = rows.from; shown1 = rows.to; };
    /* What is being shown now, 0 to 1, or -1. */
    const running = b => !b.on || b.dying > 0 || !SHOWS[b.def.id] || !b.def.turns ? -1 : b.entering > 0 ? 1 - b.entering : b.ease > 0 ? 1 - b.ease : -1;
    /* Draws the boss if it is on its way, and says so: then it is not drawn a second time. Under everything that flies. */
    function draw(ctx, g, calm, fade, makeCanvas, evens = 0) { // evens: how much flickers just now (arcade-calm.js); the boss goes into the dusk for it, instead of leaving a trail
        const b = g.boss, {def} = b; if (!b.on || !SHOWS[def.id] || !def.turns) return false; prepare(def, g.difficulty === 'abyss' ? '!' : '', makeCanvas, b.entering === 1 ? 9 : b.entering > 0 || b.ease > 0 || b.pose?.on ? .25 : .8); // little while it moves
        if (b.entering === 1) return true; // it has not set out yet: its pictures are made meanwhile
        const k = running(b), {show} = ready, sign = show.sign, going = k < 0 && !calm && !b.dying && sign && b.attack.id === sign.id && b.attack.state === 'tell';
        const posed = k < 0 && !going && !b.dying && !calm && (b.pose?.on || def.sways && b.pose && (evens > 0 || seen[0].light > .4)) /* back in shape: first the dusk fades */; if (k < 0) { wasWear = show.plain ? 0 : wearOf(b, false); wasPhase = b.phase; }
        if (k < 0 && !going && !posed || calm && b.entering > 0) { seen[0].light = 0; return false; }
        if (calm) { // it goes and comes in its place
            const old = k < .5, one = sit(def, old ? wasPhase : b.phase, 0, old ? wasWear : 0); one.x = b.x; one.y = b.y; sheet.clearRect(0, 0, W, H); def.draw(sheet, one, 1, true); fade(ctx, sheet.canvas, 0, 0, abs(1 - 2 * k)); return true;
        }
        leaving = !posed && !going && !(b.entering > 0) && b.pose?.on ? b.pose : null; begin(posed ? b.t : going ? b.attack.t : b.entering > 0 ? k * def.enter : k * def.turns);
        if (posed) { pose(ctx, b, evens); return true; }
        wipe(); if (going) sign.show(view, b.attack.p, b, pic); else if (b.entering > 0) show.come(view, k * def.enter, def.enter, b, pic, motion_); else show.over[min(b.phase, show.over.length) - 1](view, k * def.turns, def.turns, b, pic, motion_);
        show_(); ctx.drawImage(canvas, 0, 0); return true;
    }
    return {SHOWS, GROUND, REST, FAST, W, H, rows, finer, coarser, picture, finish, lay, move, begin, motion, prepare, draw, running};
});

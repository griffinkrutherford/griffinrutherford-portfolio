/*
 * How charging looks in Kaleidovoid. The rules are in shooter-charge.js. Everything is drawn in pixels here.
 * Around the ship: one bow of a ring for every level, light that gathers, and under it a small gauge for the ultimate that ends in a gem.
 * What is sent out keeps the colors of whoever sends it. Nothing here covers the picture in light: the large ones are drawn as shapes with holes.
 */
(function () {
    'use strict';
    const {sin, cos, abs, atan2, hypot, min, max, round, floor, PI} = Math, TAU = PI * 2;
    const INK = '#07040f', WHITE = '#ffffff';
    const INKS = {
        own: ['#ffffff', '#8ff4ff', '#36a8ff', '#2a48c8'], star: ['#ffffff', '#ffe884', '#ffb82a', '#9a4a1c'], crab: ['#ffe9c8', '#ff9a4a', '#e8482a', '#7a1c3a'],
        moth: ['#fff2d0', '#ffb45a', '#d0602c', '#5a2a6a'], lone: ['#ffffff', '#ffd25a', '#4df3ff', '#2a5cff']
    };

    function create(makeCanvas) {
        const kept = new Map();
        /* A picture from a rule: colour(u, v) for every pixel, counted from the middle. Everything gets a dark rim. */
        function paint(key, w, h, colour) {
            let c = kept.get(key); if (c) return c; c = makeCanvas(w, h); const ctx = c.getContext('2d'), at = new Array(w * h);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) at[y * w + x] = colour(x - (w - 1) / 2, y - (h - 1) / 2) || '';
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let ink = at[y * w + x]; if (!ink && (x && at[y * w + x - 1] || x < w - 1 && at[y * w + x + 1] || y && at[(y - 1) * w + x] || y < h - 1 && at[(y + 1) * w + x])) ink = INK; if (ink) { ctx.fillStyle = ink; ctx.fillRect(x, y, 1, 1); } }
            kept.set(key, c); return c;
        }
        const stamp = (ctx, c, x, y) => ctx.drawImage(c, round(x - c.width / 2), round(y - c.height / 2));
        const turned = (a, n) => ((floor(a / TAU * n + .5) % n) + n) % n;

        /* A starfish: five arms with a row of dots on each, and a lighter middle. n: which of eight turns, of a fifth. */
        function starfish(r, n) {
            const size = 2 * r + 5, [pale, sand, coral, dark] = INKS.star, turn = n / 8 * TAU / 5;
            return paint(`star${r},${n}`, size, size, (x, y) => {
                const d = hypot(x, y); if (d > r + 1) return ''; let a = (atan2(x, -y) + turn) % (TAU / 5); if (a > PI / 5) a -= TAU / 5; if (a < -PI / 5) a += TAU / 5;
                const u = d * cos(a), v = abs(d * sin(a)), wide = r * .36 * (1 - u / (r + 1)) + .9; if (v > wide + max(0, r * .34 - d) * .8) return '';
                if (d < r * .24) return pale; if (v < .7 && round(u) % 3 === 0) return pale; return v > wide - 1.1 ? dark : u > r * .62 ? sand : coral;
            });
        }
        /* One claw, mouth up. It is half of a pair: side -1 has its thumb on the right. open: 0 to 1 in four steps. */
        function claw(r, side, open, lie) {
            const o = round(open * 3), size = round(r * 2.5) + 4, [pale, amber, red, dark] = lie ? ['#e0b890', '#c8703c', '#b83c2a', '#6a1c34'] : INKS.crab; // the large ones duller, as they cross the whole picture
            return paint(`claw${r},${side},${o},${lie}`, size, size, (px, py) => {
                let x = px * side, y = py; if (lie) [x, y] = [py, px * side]; // lying: the mouth is turned to the middle
                x /= r; y /= r; const gape = .1 + o * .17, bent = .5 + y * .1;
                const palm = hypot(x / .66, (y - .5) / .56), big = hypot((x - .12 - gape * .5) / .56, (y + .18) / .86), bite = hypot((x + .2 - gape * .12) / (.3 + gape * .5), (y + .42) / (.72));
                const thumb = hypot((x + .46 + gape * .45) / .28, (y + .12) / .52), wrist = abs(x) < .2 && y > .8 && y < 1.2;
                const inBig = big < 1 && bite > 1, inThumb = thumb < 1 && y > -.6; if (!(palm < 1 || inBig || inThumb || wrist)) return '';
                if (wrist) return dark; if (abs(bite - 1.12) < .1 && y < .2 && floor((y + 2) * r) % 3 === 0 && inBig) return pale; // teeth
                const light = (x * .8 - y * .5) + (inThumb && !inBig ? .2 : 0), spot = hypot((x - .2) / .1, (y - .45) / .1) < 1 || hypot((x - .32) / .08, (y + .2) / .08) < 1;
                return spot ? pale : palm < 1 && y > .78 ? dark : light > .42 ? amber : light > -.35 ? red : bent > 0 && light < -.5 ? dark : red;
            });
        }
        /* The giant's claw, lying, mouth to the right (side 1: to the left): an arm of two joints, a round palm with warts, two bent fingers with teeth inside. */
        function pincer(side, open) {
            const o = round(open * 3), PALE = '#e8b87c', TONES = ['#d08048', '#c46e3c', '#ae5a34', '#92452c', '#6e303a', '#441132']; // so large a thing keeps clear of pure red, and its tones lie close together, or it would flicker as it slides in
            const bend = (x0, y0, x1, y1, x2, y2, turn) => Array.from({length: 25}, (_, i) => { const k = i / 24, q = 1 - k, px = q * q * x0 + 2 * q * k * x1 + k * k * x2 - x0, py = q * q * y0 + 2 * q * k * y1 + k * k * y2 - y0; return [x0 + px * cos(turn) - py * sin(turn), y0 + px * sin(turn) + py * cos(turn), 11.5 * (1 - k * k * .86)]; });
            const upper = bend(4, -13, 30, -34, 50, -3, -.1 - o * .13), lower = bend(4, 13, 28, 38, 52, 4, .02 + o * .1);
            return paint(`pincer${side},${o}`, 124, 96, (px, y) => {
                const x = -px * side - 4; let best = 9, bx = 0, by = 0, tip = 0, inner = 0;
                for (const [arc, way] of [[upper, 1], [lower, -1]]) for (let i = 0; i < arc.length; i++) { const [ax, ay, r] = arc[i], d = hypot(x - ax, y - ay) / r; if (d < best) { best = d; bx = (x - ax) / r; by = (y - ay) / r; tip = i / 24; inner = way * (y - ay) / r; } }
                const palm = hypot((x + 10) / 24, y / 24), finger = best < 1, arm = x < -28 && abs(y) < (x < -46 ? 11 : 13) && x > -60; if (palm >= 1 && !finger && !arm) return '';
                let u = bx, v = by; if (palm < 1 && (!finger || palm < .82)) { u = (x + 10) / 24; v = y / 24; } else if (!finger) { u = 0; v = y / 13; if (abs(x + 46) < 1.6 || abs(x + 31) < 1.3) return TONES[5]; }
                if (finger && palm > .86 && inner > .5 && tip > .12 && round(tip * 48) % 4 === 0) return PALE; // teeth
                if (palm < 1) { const wart = [[-18, -9, 2.6], [-8, -14, 2], [-3, 3, 3], [-19, 6, 2], [-10, 13, 2.4]].find(([wx, wy, r]) => hypot(x - wx, y - wy) < r); if (wart) return y < wart[1] ? PALE : TONES[0]; if (hypot(x - 4, y) < 5) return hypot(x - 4, y) < 3.4 ? TONES[4] : TONES[5]; }
                const light = 2.5 + v * 1.9 + abs(u) * .5 + (finger && palm >= .82 ? -tip * .9 : 0); return TONES[max(0, min(5, floor(light)))];
            });
        }
        function butterfly(n, inks) { // a small one, wings open to closed
            const wide = [5, 3.6, 1.8][n]; return paint(`fly${n}${inks[1]}`, 15, 13, (x, y) => { const u = abs(x); if (u < .8 && abs(y) < 4) return INKS.moth[3]; const top = hypot((u - wide * .62) / (wide * .62), (y + 1.8) / 2.9) < 1, low = hypot((u - wide * .46) / (wide * .5), (y - 2.4) / 2.2) < 1; return top ? u > wide * .85 ? inks[2] : hypot(u - wide * .7, y + 2) < 1.1 ? inks[0] : inks[1] : low ? inks[2] : ''; });
        }
        function grub(n) { return paint(`grub${n}`, 11, 11, (x, y) => { const d = hypot(x, y); if (n === 9) return d < 4.4 ? (abs(x) > 1 && abs(x) < 3 && y > -2 && y < .5) ? INK : y < -1.6 ? '#ff9a5a' : '#e8602c' : ''; return d < 3.9 ? y > 1.6 ? '#4a8a3a' : hypot(x + 1.2, y + 1.2) < 1 ? '#fff6c0' : n & 1 ? '#f4d84a' : '#8fd04a' : ''; }); }
        const cocoon = () => paint('cocoon', 13, 19, (x, y) => { const w = 4.6 * Math.sqrt(max(0, 1 - (y / 8.4) ** 2)); return abs(x) < w ? (round(y + abs(x) * .6) % 3 === 0 ? '#b08a5a' : x < -1 ? '#fff2d0' : '#e0c48a') : ''; });
        /* The great moth: seen from above, with rings on its wings that are rings and not eyes, scales in rows and holes between them. beat: how far they are folded. */
        function moth(n) {
            const fold = [1, 1, 1, .98][n], [pale, amber, rust, night] = ['#c89a70', '#a8622e', '#8a4a30', INKS.moth[3]]; // duller than the small ones, and close to each other: so much bright wing would flash with every beat
            return paint(`moth${n}`, 172, 104, (x, y) => {
                const u = abs(x) / fold; if (u < 4.6 && y > -26 && y < 30) return u < 1.2 ? pale : round(y) % 5 === 0 ? night : y < -12 ? amber : rust; // the body
                if (u < 24 && y < -22 && y > -46 && abs(u - 3 - (y + 24) ** 2 * .045) < 1.1 + (round(y) & 1) * 1.2) return pale; // feathered antennae
                const top = hypot((u - 40) / 43, (y + 14 + u * .18) / 27), low = hypot((u - 28) / 29, (y - 22 - u * .1) / 25), hem = 1 + .045 * sin(atan2(y, u) * 22); if (top > hem && low > hem || u < 5) return '';
                const upper = top < hem, d = upper ? top : low, cx = upper ? 48 : 32, cy = upper ? -24 : 26, ring = hypot(u - cx, (y - cy) * 1.1), vein = abs(sin(atan2(y - (upper ? 4 : 2), u - 2) * (upper ? 9 : 7)));
                if (d > hem - .07) return night; if (d > hem - .15) return pale; if (ring < 3.2) return night; if (ring < 5.4) return '#6af0d0'; if (ring < 7) return night; if (ring < 9) return pale;
                if (vein < .1 && u > 22) return d > .52 && d <= .74 ? rust : '#6c3838';
                return d > .74 ? rust : d > .52 ? amber : d > .3 ? rust : '#744032';
            });
        }

        const dot = (ctx, x, y, s, ink) => { ctx.fillStyle = ink; ctx.fillRect(round(x - s / 2), round(y - s / 2), s, s); };
        function thread(ctx, x0, y0, x1, y1, ink, gap = 1) { const n = max(1, round(hypot(x1 - x0, y1 - y0) / gap)); ctx.fillStyle = ink; for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), 1, 1); }

        const DRAW = {
            bolt(ctx, s) {
                const p = s.path, n = p.length / 2, [a, b, c, d] = INKS.own; for (const [grow, ink] of [[2.6, INK], [1.6, d], [.9, c], [.3, b]]) for (let i = 0; i < n; i++) { const k = i / n, r = max(1, round((s.r * .5 * k + .4) * 2 * (.5 + grow * .5))); dot(ctx, p[i * 2], p[i * 2 + 1], r + (ink === INK ? 1 : 0), ink); if (i + 1 < n) dot(ctx, (p[i * 2] + p[i * 2 + 2]) / 2, (p[i * 2 + 1] + p[i * 2 + 3]) / 2, r + (ink === INK ? 1 : 0), ink); }
                for (let i = floor(n / 3); i < n; i++) dot(ctx, p[i * 2], p[i * 2 + 1], i > n * .6 ? 3 : 1, a);
            },
            line(ctx, s) { const k = 1 - s.t / s.life; for (let y = 0; y < s.y0; y += 2) { const on = (y * 7 + s.n * 5) % 10 / 10 < k; if (on) { ctx.fillStyle = y % 4 ? INKS.own[2] : INKS.own[1]; ctx.fillRect(round(s.x), y, 1, 2); } } },
            beam(ctx, s, t) {
                if (s.thin) return ray(ctx, s, t);
                const r = round(s.r * s.grow), [a, b, c, d] = INKS.own, x = round(s.x), h = round(s.y); if (r < 1) return;
                ctx.fillStyle = INK; ctx.fillRect(x - r - 2, 0, r * 2 + 5, h); ctx.fillStyle = d; ctx.fillRect(x - r - 1, 0, r * 2 + 3, h); ctx.fillStyle = c; ctx.fillRect(x - r + 1, 0, r * 2 - 1, h);
                for (let y = h; y > -8; y -= 6) { const w = r * .55 * (1 + .2 * sin(y * .09 + t * 4)); ctx.fillStyle = b; ctx.fillRect(round(x - w), y, round(w * 2) + 1, 6); } // slow swells climb in it
                ctx.fillStyle = a; ctx.fillRect(x - max(0, floor(r / 4)), 0, max(1, floor(r / 4) * 2 + 1), h);
                for (let k = 0; k < 14; k++) { const u = (k * .37 + t * 1.6) % 1, side = k & 1 ? 1 : -1; dot(ctx, x + side * (r + 3 + (k * 3) % 5), h * (1 - u), k % 3 ? 1 : 2, k % 3 ? c : b); }
                for (let k = 0; k < 3; k++) { ctx.fillStyle = [c, b, a][k]; ctx.fillRect(x - r - 4 + k * 2, h - 2 + k, (r + 4 - k * 2) * 2 + 1, 2); }
            },
            spin(ctx, s) { for (let k = 3; k > 0; k--) if (s.path.length > k * 8) { const i = s.path.length - k * 8; for (let j = 0; j < 5; j++) { const a = s.t * 9 - k * .5 + j / 5 * TAU; dot(ctx, s.path[i] + cos(a) * s.r * .7, s.path[i + 1] + sin(a) * s.r * .7, k > 2 ? 1 : 2, INKS.star[k > 1 ? 3 : 2]); } } stamp(ctx, starfish(round(s.r), turned(s.t * 9, 40) % 8), s.x, s.y); },
            spark(ctx, s) { for (let k = 1; k < 4; k++) dot(ctx, s.x - cos(s.a) * k * 4, s.y - sin(s.a) * k * 4, 4 - k, INKS.star[k]); stamp(ctx, starfish(4, turned(s.t * 12, 40) % 8), s.x, s.y); },
            orbit(ctx, s) { for (let k = 5; k > 0; k--) { const a = s.a - k * .1, d = hypot(s.x - s.cx, s.y - s.cy); dot(ctx, s.cx + cos(a) * d, s.cy + sin(a) * d, max(1, 5 - k), INKS.star[k > 3 ? 3 : k > 1 ? 2 : 1]); } stamp(ctx, starfish(5 + round((s.r - 5) * min(1, s.t / .4)), turned(s.t * 1.8 + s.n, 40) % 8), s.x, s.y); },
            claw(ctx, s) { stamp(ctx, claw(s.level > 2 ? 13 : 9, s.side, s.open ?? 1, s.level > 2), s.x, s.y); },
            scrap(ctx, s) { dot(ctx, s.x, s.y, 5, INK); dot(ctx, s.x, s.y, 3, INKS.crab[2]); dot(ctx, s.x, s.y, 1, INKS.crab[0]); dot(ctx, s.x - cos(s.a) * 5, s.y - sin(s.a) * 5, 2, INKS.crab[3]); },
            giant(ctx, s) { stamp(ctx, pincer(s.side, s.open ?? 1), s.x, s.y); },
            grub(ctx, s, t) {
                if (s.step) { thread(ctx, s.x, 0, s.x, s.y - 8, '#cfc8e6', 2); stamp(ctx, cocoon(), s.x + (s.t > .15 ? round(sin(s.t * 60)) : 0), s.y); return; }
                const p = s.path; for (let k = 4; k >= 0; k--) { const i = p.length - 2 - k * 12; if (i >= 0) stamp(ctx, grub(k ? k : 9), p[i], p[i + 1] + (k ? sin(t * 14 + k) * .8 : 0)); }
            },
            flit(ctx, s, t) { stamp(ctx, butterfly(s.sat ? 0 : s.t < 1.2 ? 2 : [0, 1, 2, 1][floor(t * 4 + s.n) & 3], s.sat ? s.n % 3 ? ['#e8b878', '#c07838', '#8a4428'] : ['#a8d8d0', '#3f9c98', '#2a5c9c'] : s.n % 3 ? ['#f4e0b8', '#dc9448', '#b05428'] : ['#d8f4ec', '#4cbcac', '#2a68ac']), s.x, s.y); if (s.t > s.wait && !s.sat) for (let k = 1; k < 4; k++) dot(ctx, s.x - cos(s.a) * (4 + k * 4), s.y - sin(s.a) * (4 + k * 4) + k, 1, INKS.moth[k > 2 ? 2 : 1]); },
            great(ctx, s, t) {
                const c = moth(min(3, floor((s.beat || 0) * 3.99))), k = s.grow; if (k < .04) return; for (let row = 0; row < 104; row += 2) { const half = min(86, round(112 * k - 26 * ((row - 44) / 60) ** 2)); if (half > 0) ctx.drawImage(c, 86 - half, row, half * 2, 2, round(s.x) - half, round(s.y) - 52 + row, half * 2, 2); } // it unfolds from the body outwards, so nothing crawls
                for (let i = 0; i < 26; i++) { const u = (i * .387 + t * .55) % 1; dot(ctx, s.x + ((i * 53) % 150 - 75) * k + 4 * sin(t * 3 + i), s.y + 10 + u * 120, i % 4 ? 1 : 2, INKS.moth[i % 3]); }
            },
            pin(ctx, s) { const [w, gold, ice, blue] = INKS.lone; ctx.fillStyle = INK; ctx.fillRect(round(s.x) - 2, round(s.y) - 9, 5, 22); for (let k = 0; k < 60; k += 2) if (s.y + 12 + k < s.y0) { ctx.fillStyle = k < 26 ? ice : blue; ctx.fillRect(round(s.x), round(s.y) + 12 + k, 1, k < 40 ? 2 : 1); } ctx.fillStyle = w; ctx.fillRect(round(s.x) - 1, round(s.y) - 6, 3, 17); ctx.fillRect(round(s.x), round(s.y) - 9, 1, 3); ctx.fillStyle = gold; ctx.fillRect(round(s.x) - 1, round(s.y) + 6, 3, 2); ctx.fillStyle = INK; ctx.fillRect(round(s.x), round(s.y) + 8, 1, 2); },
            thread(ctx, s) { const k = min(1, s.t / .22), wide = s.step ? max(0, 1 - (s.t - .22) / .2) * 3 : 7 * (1 - k); for (let y = 0; y < s.y0; y++) { ctx.fillStyle = y % 6 < 3 ? INKS.lone[1] : INKS.lone[0]; ctx.fillRect(round(s.x + wide * sin(y * .12)), y, 1, 1); } },
            sew(ctx, s) {
                const p = s.knots, tight = s.step === 2 ? max(0, 1 - (s.t - (s.life - .35)) / .35) : 1; if (tight <= 0) return;
                for (let i = 0; i + 3 < p.length; i += 2) thread(ctx, p[i], p[i + 1], p[i + 2], p[i + 3], s.step === 2 && tight < .5 ? INKS.lone[3] : INKS.lone[i % 4 ? 1 : 2]);
                if (s.step !== 2) { const i = p.length - 2; thread(ctx, p[i], p[i + 1], s.x, s.y, INKS.lone[1]); }
                for (let i = 2; i < p.length; i += 2) for (const [dx, dy] of [[-2, -2], [2, 2], [-2, 2], [2, -2], [-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]]) dot(ctx, p[i] + dx, p[i + 1] + dy, 1, WHITE); // a cross stitch
                if (s.step !== 2) for (let k = -7; k < 8; k++) dot(ctx, s.x + cos(s.a) * k, s.y + sin(s.a) * k, k > 4 ? 1 : 2, k < -4 ? INKS.lone[1] : WHITE);
            }
        };
        /* The plain ship beside a partner: a thin ray that lies under everything the partner sends out. */
        function ray(ctx, s, t) {
            const [a, b, c, d] = INKS.own, x = round(s.x), h = round(s.y), n = round(h * min(1, s.t / .25)), out = s.life - s.t < .35;
            for (let y = h - n; y < h; y++) { const swell = (y + round(t * 130)) % 34; if (out && (y * 7 + s.n * 5) % 10 / 10 > (s.life - s.t) / .35) continue; ctx.fillStyle = d; ctx.fillRect(x - 1, y, 3, 1); ctx.fillStyle = swell < 9 ? a : swell < 15 ? b : c; ctx.fillRect(x, y, 1, 1); }
            ctx.fillStyle = c; ctx.fillRect(x - 3, h - 1, 7, 1); ctx.fillStyle = b; ctx.fillRect(x - 1, h - 2, 3, 1);
        }
        const UNDER = new Set(['great', 'line', 'thread']), lies = s => UNDER.has(s.kind) || s.thin;

        return {
            INKS,
            /* Large and quiet ones go under the foes, the rest above them. */
            strikes(ctx, g, time, under) {
                for (let pass = 0; pass < (under ? 2 : 1); pass++) for (const s of g.charge.strikes) { // rays first, then what is large
                    if (!s.on || lies(s) !== !!under || under && !!s.thin !== !pass) continue;
                    if (s.kind === 'spin') { s.path.push(s.x, s.y); if (s.path.length > 40) s.path.splice(0, 2); } if (s.kind === 'orbit') { s.cx = g.ship.x; s.cy = g.ship.y; }
                    DRAW[s.kind](ctx, s, time);
                }
            },
            /* What gathers around the ship while the button is held, and the gauge under it. */
            gather(ctx, g, time, calm, kind) {
                const c = g.charge, {ship} = g; if (ship.dead > 0 || g.out || g.state === 'over') return;
                const inks = INKS[kind] || INKS.own, x = ship.x, y = ship.y, t = calm ? 0 : time, wide = (ship.ships - 1) * 5;
                if (c.held && c.t > .12) {
                    const four = c.level > 3, R = 15;
                    for (let k = 0; k < 10; k++) { const u = calm ? .3 : (k * .31 + time * (1.3 + c.level * .35)) % 1, a = k * 2.4 + t, r = (34 - 6 * (k % 3)) * (1 - u) + 5; dot(ctx, x + cos(a) * (r + wide), y + sin(a) * r, u > .6 ? 2 : 1, inks[u > .7 ? 0 : 1 + k % 2]); }
                    if (kind === 'lone' && c.level) for (let q = round(y) - 22; q > 0; q -= 5) dot(ctx, x, q, 1, q % 3 ? inks[2] : inks[1]); // the way the needle will take
                    /* Three bows: each is one level. They fill while time goes by; a finished one is thicker and has ends. */
                    const AT = window.ShooterCharge.AT; for (let n = 0; n < 3; n++) {
                        const from = n ? AT[n - 1] : 0, k = min(1, max(0, (c.t - from) / (AT[n] - from))), a0 = -PI / 2 + n * TAU / 3 + .16, span = TAU / 3 - .32, steps = 13, done = k >= 1;
                        for (let i = 0; i <= steps; i++) { const lit = i / steps <= k && k > 0, a = a0 + span * i / steps, r = R + (done ? n : 0), px = x + cos(a) * (r + wide), py = y + sin(a) * r; if (done) dot(ctx, px, py, 3, INK); if (lit || i % 3 === 0) dot(ctx, px, py, done ? 2 : 1, lit ? done ? inks[1] : inks[0] : '#6f6590'); }
                    }
                    if (four || c.full >= 1 && c.t > AT[2]) { const k = four ? 1 : (c.t - AT[2]) / (AT[3] - AT[2]), r = 25 - 4 * k; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4 + t * (four ? 2.4 : 1), px = x + cos(a) * (r + wide), py = y + sin(a) * r; dot(ctx, px, py, 6, INK); for (const [q, ink] of [[4, inks[1]], [2, inks[0]]]) dot(ctx, px, py, four ? q : q - 1, ink); } } // four gems come closer: the ultimate
                }
                /* The gauge: it doesn't hide what flies under the ship. */
                const gx = round(x) - 9, gy = min(265, round(y) + 14), n = round(c.full * 16), ripe = c.full >= 1; if (g.state === 'credits') return;
                ctx.fillStyle = INK; ctx.fillRect(gx - 1, gy - 1, 18, 4); ctx.fillStyle = '#3a3460'; ctx.fillRect(gx, gy, 16, 2); ctx.fillStyle = ripe ? inks[1] : inks[2]; ctx.fillRect(gx, gy, n, 2); ctx.fillStyle = inks[0]; ctx.fillRect(gx, gy, n, ripe ? 1 : 0);
                const px = gx + 19, py = gy + .5, big = ripe ? 3 : 2; for (let d = -big - 1; d <= big + 1; d++) { const w = big + 1 - abs(d); ctx.fillStyle = INK; ctx.fillRect(px - w, round(py) + d, w * 2 + 1, 1); } for (let d = -big; d <= big; d++) { const w = big - abs(d); ctx.fillStyle = ripe ? d < 0 ? inks[0] : inks[1] : '#6f6590'; if (w >= 0) ctx.fillRect(px - w, round(py) + d, w * 2 + 1, 1); }
            },
            portrait: {starfish, claw, pincer, moth, grub, butterfly, cocoon, stamp}
        };
    }
    window.ShooterChargeLook = {create, INKS};
})();

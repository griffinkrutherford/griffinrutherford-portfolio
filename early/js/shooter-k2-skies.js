/*
 * The skies of the three worlds of shooter-k2-stages.js, made with the tools of shooter-worlds.js and under the same limits.
 * live.view.game is the game that is played, or nothing: each sky has to do without it.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK2Skies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    return function skies({w, h, ramp, clamp, wave, BAYER, random}) {
        const {sin, cos, abs, floor, hypot, min, max} = Math;

        /* The Fever Kitchen. Sweating tiles, a shelf of preserves, and a loaf of bread in each oven, which is not finished and watches you. */
        function kitchen(seed) {
            const pal = new Uint32Array(256), next = random(seed), TH = 240, art = new Uint8Array(w * TH), sweat = Array.from({length: 26}, () => ({x: floor(next() * w), y: next() * TH, v: 5 + next() * 9, long: 4 + floor(next() * 9)}));
            ramp(pal, 0, 32, ['#070c14', '#10242e', '#1c4450', '#2e6a70', '#58988c']); ramp(pal, 32, 32, ['#14060a', '#341016', '#642420', '#94442c', '#c8804c']);
            ramp(pal, 64, 24, ['#08080e', '#1c1c2a', '#38384c', '#686878'], .07); ramp(pal, 88, 24, ['#140406', '#3c1008', '#74280c', '#a84c14'], .05); ramp(pal, 112, 16, ['#2c1408', '#7c4a1c', '#b8803c', '#f0c888'], .074);
            ramp(pal, 128, 8, ['#142410', '#4c7c2c'], .078); ramp(pal, 136, 8, ['#2a0c20', '#8c3458'], .078); ramp(pal, 144, 8, ['#2c1c08', '#a07428'], .078); ramp(pal, 152, 4, ['#1a0a08', '#e8d0a8'], .1);
            const OVENS = [{x: 48, y: 60}, {x: 132, y: 180}], R = 27;
            for (let y = 0; y < TH; y++) for (let x = 0; x < w; x++) {
                /* Tiles, one in a few with a flower that somebody has scrubbed almost away. */
                const u = x % 20, v = y % 20, n = (floor(x / 20) * 7 + floor(y / 20) * 13) % 11; let c = u < 1 || v < 1 ? 3 : 13 + (n % 4) + (u < 3 || v < 3 ? 4 : 0) - (u > 17 || v > 17 ? 4 : 0);
                if (n === 5) { const r = hypot(u - 10, v - 10), a = Math.atan2(v - 10, u - 10); if (r < 4.5 + 2.4 * cos(a * 5)) c = r < 2 ? 8 : 22; }
                for (const o of OVENS) {
                    const dx = x - o.x + .5, dy = y - o.y + .5, r = hypot(dx, dy); if (abs(dx) > 42 || abs(dy) > 46) continue;
                    c = 64 + clamp(floor(9 + (dx + dy) * -.06 + (abs(abs(dx) - 40) < 1 || abs(abs(dy) - 44) < 1 ? -6 : 0)), 1, 18);
                    if (dy < -33) { const k = (dx + 40) % 20 - 10; if (hypot(k, dy + 39) < 4) c = abs(k) < 1 && dy < -38 ? 86 : 70; }
                    if (abs(dy - 38) < 2.5 && abs(dx) < 30) c = dy < 37 ? 84 : 78;
                    if (r < R + 5) c = 64 + clamp(floor(14 - dy * .25), 5, 22); if (r >= R || dy > 32) continue;
                    c = 88 + clamp(floor(3 + (dy + R) * .33 + (1 - r / R) * 5), 0, 21);
                    /* The loaf: a tin with handles, and above it a split crust that has risen as far as it could. */
                    const wide = 19 - (dy < -6 ? (dy + 6) ** 2 * .11 : 0), top = -15 + dx * dx * .022 - 1.6 * abs(sin(dx * .33));
                    if (dy > 13 && dy < 28 && abs(dx) < 20 - (dy - 13) * .16) c = dy < 16 ? 82 : 66 + clamp(floor(8 - dx * .22 + (dy > 25 ? -4 : 0)), 1, 15);
                    else if (dy >= top && dy <= 13 && abs(dx) < wide) { c = 112 + clamp(floor(11 - r * .18 - (dx + dy) * .12), 2, 12); if (dy < 0 && abs((dx * .8 + dy + 40) % 11 - 5) < 1.1) c = 126; if (dy > top && dy < top + 1.6) c = 125; if (abs(dy - 7 + dx * dx * .05) < .9 && abs(dx) < 5) c = 88; }
                }
                /* The shelf goes where there is no oven. */
                for (const [sx, sy] of [[96, 78], [0, 198]]) {
                    const dx = x - sx, dy = y - sy; if (dx < 2 || dx > 82) continue; if (dy >= 0 && dy < 6) { c = dy < 1 ? 124 : 118 - dy; continue; } if (dy >= 0 || dy < -30) continue;
                    const jar = floor(dx / 17), k = dx - jar * 17 - 8, tall = 19 + jar * 7 % 9; if (abs(k) > 6 || -dy > tall || jar > 4) continue;
                    if (-dy > tall - 4) { c = abs(k) < 6 ? 122 : c; continue; } const bank = [128, 136, 144, 136, 128][jar]; c = bank + clamp(floor(3 + k * -.4 + ((dx * 5 + dy * 3) % 7 < 2 ? 2 : 0)), 0, 7); const e = hypot(k, dy + tall * .45); if (jar & 1 ? e < 3.6 : false) c = e < 1.6 ? 152 : 155;
                }
                art[y * w + x] = c;
            }
            return {pal, paint(ix, t, live) {
                const heat = live.view.game?.heat?.warm ?? live.open * .5, roll = floor(live.s * .55), base = TH * 4096, sway = live.move * (.8 + heat * 2.4), glow = live.move * floor(2 * wave(t * .23) + 1.5);
                for (let y = 0, i = 0; y < h; y++) {
                    const row = (y - roll + base) % TH * w, push = floor(sway * wave(y * .021 - t * .35) * (.4 + y / h)), fever = (y / h * .8 + heat * 1.25 - .55) * 16, by = (y & 3) << 2;
                    for (let x = 0; x < w; x++, i++) { const c = art[row + clamp(x + push, 0, w - 1)]; ix[i] = c < 32 ? c + (BAYER[by | x & 3] < fever ? 32 : 0) : c >= 88 && c < 112 ? clamp(c + glow, 88, 111) : c; }
                }
                for (const d of sweat) { const y = floor((d.y + live.s * .55 + t * d.v * (1 + heat)) % (h + 20)) - 10; for (let k = 0; k < d.long; k++) { const at = y - k; if (at < 0 || at >= h) continue; const i = at * w + d.x; if (ix[i] < 64) ix[i] = (ix[i] & 32) + (k ? 20 : 27); } }
                for (let k = -1; k < 2; k++) for (const o of OVENS) {
                    const cy = o.y + (roll % TH) + k * TH + 1; if (cy < -8 || cy > h + 8) continue; const blink = live.move && wave(t * .13 + o.x * .01) > .985, look = clamp((live.ship * w - o.x) * .03, -2, 2);
                    for (const side of [-1, 1]) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = o.x + side * 7 + dx, y = floor(cy) + dy; if (y < 0 || y >= h || dx * dx + dy * dy > 10 || blink && dy) continue; ix[y * w + x] = blink ? 114 : hypot(dx - look, dy - .6) < 1.5 ? 152 : 155; }
                }
            }};
        }

        /* The Paper Zodiac. Blue card in layers, a chart scratched into it, and four signs that nobody uses; one of them has its eyes open. */
        function chart(seed) {
            const pal = new Uint32Array(256), next = random(seed), TH = 360, art = new Uint8Array(w * TH);
            ramp(pal, 0, 32, ['#070a20', '#101a48', '#203470', '#40609c']); ramp(pal, 32, 24, ['#1c1434', '#48306c', '#7c5c98'], .075); ramp(pal, 56, 24, ['#2c1c18', '#7c5830', '#c8a05c'], .09); ramp(pal, 80, 16, ['#0a0c1c', '#1c2450', '#384c88'], .05); ramp(pal, 96, 8, ['#50426c', '#f0d8a0'], .115); ramp(pal, 104, 24, ['#0c2c34', '#24686c', '#5ca898'], .078); ramp(pal, 128, 24, ['#30101c', '#7c2c44', '#c4607c'], .078); ramp(pal, 152, 24, ['#2c200c', '#7c5c20', '#c8a04c'], .078);
            /* Closed outlines, and the stars that hold them. Teapot, left shoe, goose with an umbrella, snail with a key in its back. */
            const SIGNS = [
                {x: 14, y: 26, eye: [35, 24], pts: [[4, 18], [0, 8], [10, 12], [20, 10], [30, 4], [34, 0], [38, 4], [50, 10], [60, 10], [66, 18], [62, 30], [52, 32], [48, 40], [22, 40], [14, 30]]},
                {x: 100, y: 114, eye: [52, 31], pts: [[4, 0], [24, 0], [27, 18], [44, 28], [62, 30], [66, 40], [62, 46], [24, 46], [20, 42], [18, 52], [6, 52], [2, 28]]},
                {x: 12, y: 204, eye: [17, 13], pts: [[2, 16], [12, 9], [20, 8], [26, 14], [25, 34], [38, 36], [40, 14], [30, 14], [42, 2], [54, 14], [43, 14], [44, 36], [60, 32], [56, 50], [42, 58], [42, 66], [32, 66], [30, 58], [18, 48], [18, 20]]},
                {x: 98, y: 292, eye: [9, 13], pts: [[2, 10], [8, 6], [6, 0], [12, 6], [16, 18], [20, 30], [24, 14], [38, 6], [44, 8], [48, 0], [58, 2], [54, 12], [60, 24], [58, 40], [68, 46], [8, 46], [4, 24]]}
            ];
            const inside = (pts, x, y) => { let yes = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) yes = !yes; } return yes; };
            const near = (pts, x, y) => { let best = 99; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j], u = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); best = min(best, hypot(x - a - (c - a) * u, y - b - (d - b) * u)); } return best; };
            for (let y = 0; y < TH; y++) for (let x = 0; x < w; x++) {
                /* The chart: rings round a pole at the edge, spokes, and grain in the card. */
                const cy = (y + 180) % TH - 180, r = hypot(x - 90, cy), a = Math.atan2(cy, x - 90) * 12 / Math.PI, far = hypot(x - 90, y - 180), b = Math.atan2(y - 180, x - 90) * 12 / Math.PI;
                let c = 13 + ((x * 7 + y * 13) % 17 < 2 ? 2 : 0) + floor(3 * (.5 + .5 * sin(x * .03 + y * .0349)));
                const one = r < far ? r : far, turn = r < far ? a : b; if (one % 44 < 1 || one > 22 && abs(turn - Math.round(turn)) * one * .26 < .5) c += 8; if (one % 44 > 40 && (turn * 8 & 1)) c += 6;
                for (const s of SIGNS) {
                    const u = x - s.x, v = y - s.y; if (u < -8 || v < -8 || u > 80 || v > 80) continue; const d = near(s.pts, u, v), into = inside(s.pts, u, v), shade = inside(s.pts, u - 3, v - 4);
                    const card = [32, 104, 128, 152][SIGNS.indexOf(s)]; if (into) c = d < 1.4 ? card + 22 : card + 7 + clamp(floor((u + v) * -.09 + 10), 0, 11) + ((u * 5 + v * 3) % 23 < 2 ? 2 : 0); else if (shade) c = max(1, c - 7);
                    if (into && d > 2.6 && d < 3.8 && (u + v) % 6 < 3) c = 70; // the line to cut along
                    if (s === SIGNS[2] && into && v < 15 && u > 29) c = 58 + clamp(floor((u - 30) * .3 + (u % 6 < 1 ? 4 : 0)), 0, 11);
                }
                art[y * w + x] = c;
            }
            for (const s of SIGNS) { for (const [px, py] of s.pts) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (abs(dx) + abs(dy) < 3) { const X = s.x + px + dx, Y = s.y + py + dy; if (X >= 0 && X < w && Y >= 0 && Y < TH) art[Y * w + X] = dx || dy ? 72 : 100; } }
            /* Clouds of dark card on both sides, on strings. */
            const EDGE = 300, bank = side => Int16Array.from({length: EDGE}, (_, y) => { let best = 0; for (let k = 0; k < 6; k++) { const cy = k * 50 + side * 25 + 12, r = 17 + (k * 7 + side * 3) % 9, d = abs((y - cy + EDGE + EDGE / 2) % EDGE - EDGE / 2); if (d < r) best = max(best, Math.sqrt(r * r - d * d) - 5); } return best; }), left = bank(0), right = bank(1);
            const dots = Array.from({length: 34}, () => ({x: floor(next() * w), y: next() * TH, p: next()}));
            return {pal, paint(ix, t, live) {
                const roll = floor(live.s * .5), fast = floor(live.s * .95), base = TH * 4096;
                for (let y = 0, i = 0; y < h; y++) {
                    const row = (y - roll + base) % TH * w, e = (y - fast + EDGE * 4096) % EDGE, sway = Math.round(live.move * 2 * wave(t * .07 + y * .002)), l = left[e] + sway, r = w - right[e] + sway;
                    for (let x = 0; x < w; x++, i++) ix[i] = x < l ? x > l - 2 ? 93 : 82 + ((x + y) % 9 < 1 ? 2 : 0) : x >= r ? x < r + 2 ? 93 : 82 + ((x - y & 1023) % 9 < 1 ? 2 : 0) : x < l + 3 || x >= r - 2 ? max(1, art[row + x] - (art[row + x] < 32 ? 6 : 4)) : art[row + x];
                }
                for (const d of dots) { const y = floor((d.y + roll) % TH), lit = live.move * wave(t * .12 + d.p) > .4; if (y >= 1 && y < h - 1) { const i = y * w + d.x; if (ix[i] < 32) { ix[i] = lit ? 101 : 98; if (lit && d.x > 0 && d.x < w - 1) ix[i - 1] = ix[i + 1] = ix[i - w] = ix[i + w] = 97; } } }
                /* Paper eyes. They follow the ship, each a little late. */
                SIGNS.forEach((s, n) => { for (let k = 0; k < 2; k++) {
                    const cy = s.y + s.eye[1] + roll % TH - k * TH, cx = s.x + s.eye[0], shut = live.move && wave(t * .09 + n * .3) > .97; if (cy < -4 || cy > h + 4) continue;
                    const lx = clamp((live.ship * w - cx) * .02, -1.4, 1.4); for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const X = cx + dx, Y = cy + dy, d = dx * dx + dy * dy; if (Y < 0 || Y >= h || X < 0 || X >= w || d > 27 || shut && dy) continue; ix[Y * w + X] = shut || d > 18 ? 1 : hypot(dx - lx, dy - 1) < 1.9 ? 1 : 103; }
                } });
            }};
        }

        /* Opposites Fair. Iron filings lie along the lines of the field, a big wheel turns on the pole, and all of it goes the other way when you do. */
        function fair(seed) {
            const pal = new Uint32Array(256), next = random(seed), TH = 312, HX = 90, HY = 116, R = 70, base = new Uint8Array(w * h), line = new Uint8Array(w * h), tents = new Uint8Array(w * TH);
            ramp(pal, 0, 32, ['#0c0818', '#241238', '#3c2454', '#5c4070']); ramp(pal, 32, 16, ['#3c2818', '#c89048', '#f8e0a0'], .11); ramp(pal, 48, 16, ['#2c0c1c', '#902c44', '#e06c70'], .08); ramp(pal, 64, 16, ['#0c1434', '#2c5494', '#74a8e0'], .08); ramp(pal, 80, 16, ['#181020', '#6c5c70', '#e8dcd0'], .11); ramp(pal, 96, 16, ['#180c14', '#6c2438', '#b04858'], .07); ramp(pal, 112, 16, ['#1c1828', '#605870', '#b0a4b0'], .066);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const i = y * w + x, dx = x - HX + .5, dy = y - HY + .5, r = hypot(dx, dy); base[i] = 5 + floor(y / h * 8 + (BAYER[(y & 3) << 2 | x & 3] / 16)) + ((x * 11 + y * 7) % 29 < 1 ? 2 : 0);
                /* A line of the field is where this number stays the same. */
                const s = abs(dx) / r, f = Math.log(s * s / r + 1e-9) * 3.1, u = f - floor(f); line[i] = u < .2 && r > 9 ? 1 + ((floor((dy < 0 ? -1 : 1) * Math.acos(clamp(s, 0, 1)) * 26 + (dx < 0 ? 40 : 0) + floor(f) * 5 + 640)) & 31) : 0;
            }
            for (const [left, top, wide, red] of [[-14, 30, 58, 1], [138, 108, 60, 0], [-20, 190, 56, 0], [142, 262, 54, 1]]) for (let v = 0; v < 74; v++) for (let u = 0; u < wide; u++) {
                const x = left + u, y = (top + v) % TH; if (x < 0 || x >= w) continue; const k = u / wide * 2 - 1, roof = v < 34, half = roof ? .12 + v / 34 * .88 : .86; if (abs(k) > half) continue;
                const stripe = floor((k / half + 1) * 3.5) & 1, bank = stripe ? 112 : red ? 96 : 64, shade = 10 - abs(k + .3) * 5 + (roof ? 0 : -2); let c = bank + clamp(floor(shade), 1, 14);
                if (v > 31 && v < 38) c = (u + 40) % 8 < 4 ? bank + 13 : bank + 9; if (v > 39 && abs(k) < .4 - max(0, 48 - v) * .02) c = 1 + (v > 70 ? 2 : 0); if (v < 3) c = 40; tents[y * w + x] = c;
            }
            return {pal, paint(ix, t, live) {
                const g = live.view.game, own = g && g.magnet && g.rules.poles, spin = live.move * (own ? g.magnet.spin : t), push = floor(spin * 9) + 32000, roll = floor(live.s * .45);
                for (let i = 0; i < ix.length; i++) { const n = line[i]; ix[i] = n ? base[i] + ((n - 1 + push & 7) < 5 ? 9 : 3) : base[i]; }
                const dot = (x, y, c) => { x = floor(x); y = floor(y); if (x >= 0 && x < w && y >= 0 && y < h) ix[y * w + x] = c; }, turn = spin * .16;
                for (const rr of [R, R - 5]) for (let k = 0; k < 440; k++) { const a = k / 440 * Math.PI * 2; dot(HX + cos(a) * rr, HY + sin(a) * rr, 84); }
                for (let k = 0; k < 12; k++) { const a = turn + k / 12 * Math.PI * 2, c = cos(a), s = sin(a); for (let r = 9; r < R; r++) dot(HX + c * r, HY + s * r, 83); for (let r = 0; r < 3; r++) { const b = a + (r + 1) / 4 * Math.PI / 6; dot(HX + cos(b) * R, HY + sin(b) * R, 41 + (r & 1) * 3); } }
                for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y < 82) dot(HX + x, HY + y, x * x + y * y > 60 ? 88 : (x * c0(turn) + y * s0(turn) > 0 ? 54 : 70));
                /* Twelve cabins. The people in them sit with their backs to the view. */
                for (let k = 0; k < 12; k++) {
                    const a = turn + k / 12 * Math.PI * 2, cx = floor(HX + cos(a) * R), cy = floor(HY + sin(a) * R) + 6, bank = k & 1 ? 64 : 48; for (let y = -6; y <= 7; y++) for (let x = -7; x <= 7; x++) { if (abs(x) === 7 && (y < -4 || y > 5)) continue; dot(cx + x, cy + y, y < -3 ? bank + 12 : y > 2 ? bank + 8 - (abs(x) >> 1) : abs(x) > 5 ? bank + 6 : 1); }
                    const look = clamp((live.ship * w - cx) * .02, -1, 1), shut = live.move && wave(t * .11 + k * .37) > .96; for (const e of [-2, 2]) { dot(cx + e, cy - 1, shut ? 84 : 95); dot(cx + e + (look > .3 ? 1 : look < -.3 ? -1 : 0), cy, shut ? 84 : 92); }
                }
                for (let y = 0; y < h; y++) { const row = ((y - roll) % TH + TH) % TH * w; for (let x = 0; x < w; x++) { const c = tents[row + x]; if (c) ix[y * w + x] = c; } }
                /* Strings of bulbs from tent to tent. Every third one is lit, and which one it is wanders with the wheel. */
                for (let k = 0; k < 4; k++) { const y0 = (k * 78 + 60 + roll) % TH - 20; for (let x = 22; x < 158; x++) { const y = y0 + 16 * sin((x - 22) / 136 * Math.PI) + (k & 1 ? 1 : -1) * (x - 90) * .12; dot(x, y, 34); if (x % 9 === 4) { const lit = (floor(x / 9) + floor(spin * .8) + 3000) % 3 === 0; for (let v = 1; v < 4; v++) for (let u = -1; u < 2; u++) if (v < 3 || !u) dot(x + u, y + v, lit ? 46 : 36); } } }
            }};
            function c0(a) { return cos(a); } function s0(a) { return sin(a); }
        }

        return {k2a: kitchen, k2b: chart, k2c: fair};
    };
});

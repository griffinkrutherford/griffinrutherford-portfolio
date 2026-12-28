/*
 * The skies of worlds 10 to 12, made with the tools of shooter-worlds.js and under the same limits as all others.
 * live.view also says how fast the world goes (haste) and where the line between the two ships is (mid).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDeepSkies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    return function skies({w, h, SIZE, ramp, clamp, wave, BAYER, random}) {
        const TAU = Math.PI * 2, {sin, cos, abs, floor, hypot, min, max, atan2} = Math;

        /* 10. The other guests. They sit in rows under paper garlands, they all wear hats, and all of them have turned round. */
        function party(seed) {
            const pal = new Uint32Array(256), next = random(seed), TW = 60, TH = 72, guest = new Uint8Array(TW * TH), flags = new Uint8Array(w * 64), nod = new Int8Array(8);
            ramp(pal, 0, 16, ['#120a1c', '#2a1230', '#43203a']); ramp(pal, 16, 16, ['#0c0a1a', '#1e1a44', '#38306a']); ramp(pal, 32, 16, ['#1a0c1c', '#6a3048', '#b87a78'], 0.078);
            ramp(pal, 48, 16, ['#241808', '#6a4418', '#a87830'], 0.08); ramp(pal, 64, 16, ['#06201e', '#14504a', '#2a8478'], 0.08); ramp(pal, 80, 16, ['#2a0a1a', '#6a2040', '#a84460'], 0.08); ramp(pal, 96, 8, ['#3a3048', '#c8b898'], 0.09);
            for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
                const dx = x - 30 + 0.5, head = hypot(dx / 11, (y - 36) / 13), body = y > 46 ? hypot(dx / 25, (y - 76) / 30) : 2, cone = y > 6 && y < 27 && abs(dx - (y - 27) * 0.12) < (y - 5) * 0.42; let c = 0;
                if (body < 1) c = 18 + floor((1 - body) * 6 + (dx + 25) / 12); if (head < 1) c = 34 + floor((1 - head) * 5 + (dx + 11) / 7);
                if (cone) c = ((y + floor(dx * 0.5)) % 8 < 4 ? 50 : 82) + floor((dx + 9) / 3); if (hypot(dx - 2.6 * -1, y - 5) < 3.4) c = 70;
                if (head < 1 && y > 32 && y < 37 && abs(abs(dx) - 5) < 2.2) c = abs(abs(dx) - 5) < 1 && y > 32 && y < 36 ? 101 : 33; if (head < 1 && abs(y - 42 + dx * dx * 0.09) < 1 && abs(dx) < 7) c = 32;
                guest[y * TW + x] = c;
            }
            /* One garland: a sagging string with paper flags. */
            for (let x = 0; x < w; x++) { const sag = floor(8 + 15 * sin(((x + 45) % 90) / 90 * Math.PI)), n = floor(x / 15), u = x % 15 - 7; for (let y = 0; y < 64; y++) { const d = y - sag, long = 15 - abs(u) * 2.1; flags[y * w + x] = d === 0 ? 40 : d > 0 && d < long && abs(u) < 6 ? [52, 68, 84][n % 3] + clamp(floor(5 - d / 3 + u / 3), 0, 9) : 0; } }
            const lean = Array.from({length: 24}, () => floor(next() * 3) - 1);
            return {pal, paint(ix, t, live) {
                for (let k = 0; k < 8; k++) nod[k] = floor(1.6 * wave(t * 0.11 + k * 0.29) + live.beat * (k & 1 ? 1.6 : 0) + 0.5);
                const near = live.s * 0.5, drift = floor(6 * wave(t * 0.03) + clamp((0.5 - live.ship) * 10, -5, 5)), glow = floor(live.open * 3), rows = 1 << 20, line = floor(live.s * 0.92), sway = 3 * live.move;
                for (let y = 0, i = 0; y < h; y++) {
                    const row = floor(y - near) + rows, n = floor(row / 54), v = row - n * 54, shift = (n & 1) * 30 + drift + lean[n % 24], g = (floor(y - line) + rows) % 128, by = (y & 3) << 2, hang = g < 64 ? floor(sway * wave(t * 0.19 + g * 0.004)) : 0;
                    for (let x = 0; x < w; x++, i++) {
                        const dots = BAYER[by | x & 3]; if (g < 64) { const f = flags[g * w + clamp(x + hang, 0, w - 1)]; if (f) { ix[i] = f; continue; } }
                        const u = (x + shift + 120) % 60, seat = floor((x + shift + 120) / 60) + n * 3 & 7; let c = 0;
                        const vy = v + 18 + nod[seat]; if (vy < TH) c = guest[vy * TW + u]; if (!c) { const up = v - 36 + nod[seat + 3 & 7]; if (up >= 0) c = guest[up * TW + (u + 30) % 60]; }
                        ix[i] = c ? c + (c < 96 && dots < glow * 2 ? 1 : 0) : clamp(5 + ((x + 10 >> 4) & 1) * 3 + (dots >> 3) + (glow >> 1), 0, 15);
                    }
                }
            }};
        }

        /* 11. Strips of film. In each frame the same room, and in it somebody who has come a little nearer. It is sharp only while nobody moves. */
        function studio(seed) {
            const pal = new Uint32Array(256), next = random(seed), FW = 60, FH = 68, ALL = 6, film = new Uint8Array(FW * FH * ALL), smear = new Int8Array(h), grain = new Uint8Array(1024);
            ramp(pal, 0, 32, ['#05080e', '#0e1a28', '#1c3448', '#34566c', '#6a8a94', '#a8b4a8'], 0.076); ramp(pal, 32, 32, ['#0a0706', '#1c120c', '#3a2618', '#604428', '#947048', '#c0a078'], 0.076); ramp(pal, 64, 8, ['#030406', '#0a0c12']);
            for (let i = 0; i < 1024; i++) grain[i] = floor(next() * 3);
            for (let f = 0; f < ALL; f++) for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
                const at = (f * FH + y) * FW + x, ex = x - 30 + 0.5; let c;
                if (x < 5 || x > FW - 6) c = (y % 8) > 1 && (y % 8) < 6 && (x === 2 || x === 3 || x === FW - 4 || x === FW - 3) ? 20 : 64;
                else if (y < 3 || y > FH - 4) c = 64;
                else {
                    const floorY = 46, wall = 10 + 5 * cos(ex * 0.07) - y * 0.05, size = 0.42 + f * 0.2, fx = (ex - (f & 1 ? 5 : -6) * (1 - f / 5)) / size, fy = (y - (58 + f * 5)) / size;
                    c = y > floorY ? 9 + (y - floorY) * 0.35 + ((x + (y - floorY) * (ex > 0 ? 1 : -1)) % 9 === 0 ? -3 : 0) : wall + (abs(ex + 13) < 8 && y > 9 && y < 30 ? (abs(ex + 13) < 1 || abs(y - 19) < 1 ? -3 : 7) : 0);
                    const head = hypot(fx / 6.4, (fy + 38) / 8), body = fy > -31 ? abs(fx) < 11 - max(0, -24 - fy) * 1.1 : false;
                    if (body) c = 4 + (fx + 11) * 0.12; if (head < 1) c = 17 + (1 - head) * 5 + fx * 0.25; if (head < 1 && abs(abs(fx) - 2.6) < 1.1 && abs(fy + 39) < 1.3) c = 1;
                }
                film[at] = clamp(floor(c), 0, 71);
            }
            let sharp = 1;
            return {pal, paint(ix, t, live) {
                const go = live.view.haste === undefined ? 0.5 : live.view.haste; sharp = live.move ? go : 0.1; const blur = clamp((sharp - 0.12) * 1.1, 0, 1), roll = floor(t * 7) & 7, base = 1 << 20;
                for (let y = 0; y < h; y++) smear[y] = floor(blur * 5 * wave(y * 0.013 + live.s * 0.02));
                for (let x = 0; x < w; x++) {
                    const strip = floor(x / FW), u = x - strip * FW, down = strip & 1 ? -1 : 1, shift = floor(live.s * (0.62 + strip * 0.11) * down) + strip * 37 + floor(3 * wave(t * 0.05 + strip * 0.3)), tint = strip === 1 ? 32 : 0;
                    for (let y = 0, i = x; y < h; y++, i += w) {
                        const row = y - shift + base, frame = floor(row / FH), v = row - frame * FH, pick = (down > 0 ? 5 - frame % ALL : frame % ALL), at = (pick * FH + v) * FW, uu = u > 5 && u < FW - 6 ? clamp(u + smear[y], 6, FW - 7) : u;
                        let c = film[at + uu]; if (blur > 0.25 && u > 5 && u < FW - 6 && c < 64) c = c + film[at + clamp(uu + floor(blur * 8), 6, FW - 7)] >> 1;
                        ix[i] = c > 63 ? c : clamp(c + (grain[(y * 37 + x * 11 + roll * 131) & 1023] >> 1) + (BAYER[(y & 3) << 2 | x & 3] >> 3) + floor(live.open * 2), 0, 31) + tint;
                    }
                }
            }};
        }

        /* 12. A real kaleidoscope: one splinter of a picture, turned and mirrored twelve times. The picture has eyes in it. */
        const PAD = 48;
        function kaleido(seed) {
            const pal = new Uint32Array(256), next = random(seed), W = w + PAD * 2, H = h + PAD * 2, ux = new Uint8Array(W * H), uy = new Uint8Array(W * H), art = new Uint8Array(65536), edge = new Uint8Array(W * H);
            const banks = [['#04140e', '#0c4a38', '#2c9070'], ['#16060e', '#5a1444', '#a83c80'], ['#060a1e', '#1a2c78', '#4464b8'], ['#180c04', '#6a3c10', '#b07c34'], ['#0e0820', '#381c70', '#6c4cb0']];
            banks.forEach((b, k) => { ramp(pal, k * 16, 8, b.map(c => '#' + [1, 3, 5].map(i => floor(parseInt(c.slice(i, i + 2), 16) * 0.55).toString(16).padStart(2, '0')).join('')), 0.05); ramp(pal, k * 16 + 8, 8, b, 0.076); }); ramp(pal, 80, 8, ['#0a0814', '#c8c0b0'], 0.09);
            /* Splinters of glass: the nearest of many points gives the colour, the way to the second one the bevel. */
            const points = Array.from({length: 46}, () => ({x: next() * 256, y: next() * 256, c: floor(next() * 5), eye: next() < 0.2}));
            for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
                let a = 1e9, b = 1e9, best = null, bx = 0, by = 0; for (const p of points) { let dx = abs(x - p.x), dy = abs(y - p.y), sx = x - p.x; if (dx > 128) { dx = 256 - dx; sx = -sx; } if (dy > 128) dy = 256 - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; best = p; bx = dx; by = dy; } else if (d < b) b = d; }
                const rim = Math.sqrt(b) - Math.sqrt(a); let c = best.c * 16 + clamp(floor(rim * 0.55), 0, 6) + (rim < 1.6 ? -best.c * 16 : 0);
                if (best.eye && bx < 12) { const lid = (1 - (bx / 12) ** 2) * 6.5, r = hypot(bx, by); if (by < lid) c = r < 2 ? 80 : r < 4.6 ? ((best.c + 1) % 5) * 16 + 6 : 85; else if (by < lid + 1.2) c = 80; }
                art[y << 8 | x] = c;
            }
            const N = 6, WEDGE = TAU / N / 2;
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = x - W / 2 + 0.5, dy = y - H * 0.42, r = hypot(dx, dy); let a = (atan2(dy, dx) + TAU + TAU / 4) % (WEDGE * 2); const other = a > WEDGE; if (other) a = WEDGE * 2 - a; ux[y * W + x] = floor(r * cos(a)) & 255; uy[y * W + x] = floor(r * sin(a)) & 255; edge[y * W + x] = other ? 0 : 8; }
            return {pal, paint(ix, t, live) {
                const mid = live.view.mid === undefined || !live.move ? 90 : live.view.mid, ox = clamp(floor(PAD - (mid - 90)), 0, PAD * 2), oy = floor(PAD + 16 * wave(t * 0.029)), ax = floor(live.s * 0.55 + 20 * wave(t * 0.037)) & 255, ay = floor(60 * wave(t * 0.021) + live.s * 0.12) + 256 & 255, near = live.open > 0.62 ? 1 : 0, beat = live.beat > 0.75 ? 1 : 0;
                for (let y = 0, i = 0; y < h; y++) { let m = (y + oy) * W + ox; for (let x = 0; x < w; x++, i++, m++) { const c = art[(uy[m] + ay & 255) << 8 | ux[m] + ax & 255]; ix[i] = c >= 80 ? c : c + (edge[m] && (c & 7) > 1 - near ? 8 : 0) + ((c & 7) === 5 ? beat : 0); } }
            }};
        }

        return [
            [party, {name: 'Many Happy Returns', line: 'They have been waiting. Nobody remembers for whom.', bpm: 118, veil: 'rgba(14, 6, 24, .26)', palette: {primary: '#8a3a5c', secondary: '#1f6a62', hues: ['#9ffff0', '#ffd257'], bullet: '#ff6a7c', dark: '#120a1c'}}],
            [studio, {name: 'Long Exposure', line: 'Hold it. Hold it. Hold it.', bpm: 84, veil: 'rgba(6, 8, 14, .36)', palette: {primary: '#2c4c64', secondary: '#6a4a28', hues: ['#b8ecff', '#ffe08a'], bullet: '#ff8a4a', dark: '#05080e'}}],
            [kaleido, {name: 'Both of You', line: 'One of you has done this before.', bpm: 108, veil: 'rgba(6, 6, 20, .42)', palette: {primary: '#1c6a58', secondary: '#7a2468', hues: ['#a8ffe0', '#ffb8e0'], bullet: '#ffb040', dark: '#060a18'}}]
        ];
    };
});

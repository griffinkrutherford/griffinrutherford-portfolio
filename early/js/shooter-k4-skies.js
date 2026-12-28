/*
 * The skies of the four worlds of shooter-k4-stages.js, made with the tools of shooter-worlds.js and under the same limits as all others.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK4Skies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    return function skies({w, h, ramp, clamp, wave, BAYER, random}) {
        const {sin, abs, floor, hypot, min, max, sqrt} = Math;

        /* a. Trees where the pillars were, and between them windows that still have light behind them. Everyone in the glass is singing. */
        function nave(seed) {
            const pal = new Uint32Array(256), next = random(seed), TW = 60, TH = 132, glass = new Uint8Array(TW * TH * 3), moss = new Int8Array(TW * TH), trunk = new Uint8Array(24 * 128), mouth = [];
            ramp(pal, 0, 16, ['#040b09', '#0a1a14', '#143022']); ramp(pal, 16, 16, ['#0a0a0a', '#241c16', '#4c3a28', '#6c5638'], .07); ramp(pal, 32, 16, ['#0a1a0c', '#1c4420', '#3a702e', '#66943c'], .08);
            ramp(pal, 48, 16, ['#1c0a18', '#6a2040', '#b04a5c'], .08); ramp(pal, 64, 16, ['#201006', '#7a4a14', '#c08a38'], .1); ramp(pal, 80, 16, ['#06161c', '#164a58', '#3c8488'], .08); ramp(pal, 96, 16, ['#1c1410', '#7a6850', '#c0a888'], .09); ramp(pal, 112, 8, ['#020504', '#050c0a']);
            const seeds = Array.from({length: 40}, () => [next() * TW, next() * TH, floor(next() * 3)]);
            for (let k = 0; k < 3; k++) for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
                const dx = x - 30 + .5, ax = abs(dx), top = 14 + (ax < 19 ? 26 - sqrt(max(0, 26 * 26 - ax * ax * 1.75)) : 99), inside = ax < 18 && y > top && y < 112, at = (k * TH + y) * TW + x; let c = 0;
                if (inside) {
                    let a = 1e9, b = 1e9, hue = 0; for (const [sx, sy, n] of seeds) { const d = hypot(sx - x, (sy - y + k * 41) % TH); if (d < a) { b = a; a = d; hue = n; } else if (d < b) b = d; }
                    c = b - a < 1.1 ? 113 : [48, 64, 80][(hue + k) % 3] + clamp(floor(5 + (1 - ax / 18) * 5 + (y % 5 === 0 ? 1 : 0)), 0, 15);
                    /* Somebody in a long robe, with a halo, hands together. */
                    const head = hypot(dx / 6, (y - 48) / 7.5), halo = hypot(dx, y - 47), robe = y > 55 && y < 108 && ax < 5 + (y - 55) * .2;
                    if (halo < 13) c = halo > 11 ? 113 : 64 + clamp(floor(13 - halo * .3), 0, 15);
                    if (robe) c = ax < .8 || abs(ax - 4 - (y - 55) * .1) < .6 ? 113 : [80, 48, 80][k] + clamp(floor(9 - ax * .5 - (y - 55) * .06), 0, 15);
                    if (y > 62 && y < 74 && ax < (y - 60) * .32) c = 104 - floor(ax);
                    if (head < 1) { c = 98 + floor((1 - head) * 6 + (dx + 6) * .3); if (abs(ax - 2.5) < 1.1 && y === 46) c = 113; }
                    if (ax > 16.6 || y > 110) c = 18;
                } else if (ax < 21 && y > top - 4 && y < 116) c = 22 + floor((21 - ax) * .4);
                else c = 3 + floor(((x * 7 + (floor(y / 11) & 1) * 13) % 26 < 1 || y % 11 === 0) ? -2 : 2 + sin(x * .3 + y * .1));
                glass[at] = c;
            }
            for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const p = x / TW * 6.2832, q = y / TH * 6.2832; const hang = sin(3 * p + 1) * 5 + sin(7 * p) * 3 + sin(13 * p + 2) * 2, d = (y + hang * 3) % 66; moss[y * TW + x] = floor(clamp(13 - d * .42 + hang - max(0, 9 - d) * 1.6, -20, 17) + 1.5 * sin(5 * p + 6 * q)); }
            for (let y = 0; y < 128; y++) for (let x = 0; x < 24; x++) { const q = y / 128 * 6.2832, bend = 2.4 * sin(q) + sin(3 * q), dx = x - 12 + .5 - bend, half = 7.5 + 1.4 * sin(2 * q + 1); if (abs(dx) > half) continue; const bark = sin(dx * 1.5 + 1.4 * sin(q * 5)) > .55 ? -3 : 0; trunk[y * 24 + x] = 21 + floor((1 - abs(dx + 2) / half) * 7) + bark; }
            return {pal, paint(ix, t, live) {
                const near = live.s * .9, far = live.s * .5, base = 1 << 20, sing = .5 + .5 * live.beat, sunX = 30 * wave(t * .013), drift = floor(4 * wave(t * .03) + clamp((.5 - live.ship) * 8, -4, 4));
                for (let y = 0, i = 0; y < h; y++) {
                    const row = floor(y - far) + base, bark = (floor(y - near) + base) & 127, by = (y & 3) << 2;
                    for (let x = 0; x < w; x++, i++) {
                        const px = x + 11 - (drift >> 1) + 60, side = px % 60, trunkHere = side < 24 ? trunk[bark * 24 + side] : 0, dots = BAYER[by | x & 3];
                        const green = moss[((floor(y - near) + base) % TH) * TW + (px % TW)];
                        if (trunkHere) { ix[i] = green > 5 ? clamp(33 + (green >> 1) + (dots >> 3) + (trunkHere - 19 >> 1), 32, 47) : trunkHere; continue; }
                        const lx = x + drift + 29 + 60, bay = floor(lx / 60), u = lx - bay * 60, v0 = row + bay * 47, n = floor(v0 / TH), v = v0 - n * TH, k = (n + bay) % 3; let c = glass[(k * TH + v) * TW + u];
                        /* They breathe in together, and out on the beat. */
                        const mx = u - 29.5, my = v - 51, open = 1 + 2.2 * sing; if (hypot(mx / 1.9, my / open) < 1) c = 113;
                        const far2 = moss[v * TW + (u + 17) % TW];
                        if (c < 48 || c > 119 ? far2 > 6 : far2 > 11) c = clamp(31 + (far2 >> 1) - 2 + (dots >> 3), 32, 43);
                        else if (c >= 48 && c < 112) { const beam = 1.5 * wave((x + y * .6 + sunX) * .011 + t * .02) + live.open * 1.5 + (dots - 8) * .06; const lo = c & 0xf0, d = clamp((c & 15) + floor(beam), 0, 15); c = lo | d; }
                        else if (c < 16) { const beam = wave((x + y * .55 + sunX) * .009); if (beam > .55 && dots < 7) c = min(15, c + 3); }
                        ix[i] = c;
                    }
                }
            }};
        }

        /* b. Platform above platform, tiled, all of them full. Every clock shows another time, and everyone looks at theirs. */
        function station(seed) {
            const pal = new Uint32Array(256), next = random(seed), TH = 96, TW = 90, wall = new Uint8Array(TW * TH * 2), folk = new Uint8Array(TW * 30 * 2), hands = [];
            ramp(pal, 0, 16, ['#070a18', '#131c3a', '#24386a']); ramp(pal, 16, 16, ['#0a0c14', '#28303c', '#5c6470'], .07); ramp(pal, 32, 16, ['#1c1004', '#7a4c14', '#d09a3c'], .078); ramp(pal, 48, 16, ['#1a060c', '#6a1c28', '#b04040'], .07);
            ramp(pal, 64, 16, ['#04060e', '#0c1224', '#1a2440']); ramp(pal, 80, 16, ['#102020', '#285c58', '#54988c'], .08); ramp(pal, 96, 8, ['#6a6450', '#c8bc94'], .079);
            for (let k = 0; k < 2; k++) for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
                const dx = x - 45 + .5, ax = abs(dx), arch = ax < 38 && y > 40 - sqrt(max(0, 38 * 38 - dx * dx)) * .82 && y < 82; let c;
                if (y >= 82) c = y < 85 ? 40 + ((x >> 2) & 1) * 3 : y < 88 ? 24 : 66 + ((x + y) % 7 === 0 ? 2 : 0);
                else if (arch) { const deep = hypot(dx / 38, (y - 60) / 50); c = 2 + (1 - deep) * 9; if (y > 34 && y < 38 && ax < 36) c = 4; const tile = (x % 6 === 0 || y % 6 === 0); if (tile) c -= 1.4; if (abs(ax - 25) < 8 && y > 44 && y < 68) { const px = (dx > 0 ? dx - 25 : dx + 25), face = hypot(px / 5, (y - 54) / 6); c = abs(px) > 7 || y < 46 || y > 66 ? 26 : (k ^ (dx > 0) ? 52 : 84) + (y - 46) * .1; if (face < 1) c = 37 - face * 3; if (abs(abs(px) - 2) < .8 && abs(y - 53) < 1.2) c = 64; if (abs(y - 57) < .8 && abs(px) < 3) c = 64; if (y > 61 && y < 65 && abs(px) < 6) c = (x % 3) ? 98 : c; } }
                else { const brick = (x + ((y >> 2) & 1) * 4) % 8 === 0 || y % 4 === 0; c = brick ? 17 : 20 + ((x * 7 + (y >> 2) * 13) % 5) * .5; }
                wall[(k * TH + y) * TW + x] = max(0, floor(c));
            }
            /* The crowd: hats, umbrellas, one face for all of them. */
            for (let k = 0; k < 2; k++) for (let n = 0; n < 7; n++) { const cx = 6 + n * 13 + floor(next() * 4), tall = 4 + floor(next() * 6), hat = floor(next() * 3); for (let y = 0; y < 30; y++) for (let x = -6; x < 7; x++) {
                const at = (k * 30 + y) * TW + (cx + x + TW) % TW, v = y - tall, head = hypot(x / 3.4, (v - 6) / 4); let c = 0; if (v > 9 && abs(x) < 4 + min(2, (v - 9) * .5)) c = 67 + (x + 5 >> 2); if (head < 1) c = 99; if (head < 1 && abs(x) === 1 && v === 6) c = 64; if (hat === 0 && v > -1 && v < 4 && abs(x) < (v === 3 ? 5 : 3)) c = 65; if (hat === 1 && v < 3 && v > -3 && abs(x) < 6 - abs(v)) c = 50 + (v & 1); if (hat === 2 && v > 0 && v < 4 && abs(x) < 4) c = 86; if (c) folk[at] = c;
            } }
            for (let i = 0; i < 24; i++) hands.push([next(), next() * 3 + 1, next() < .3 ? -1 : 1]);
            return {pal, paint(ix, t, live) {
                const base = 1 << 20, run = live.s * .8, tick = floor(t * 1), bob = live.beat > .5 ? 1 : 0;
                for (let y = 0; y < h; y++) {
                    const row = floor(y - run) + base, n = floor(row / TH), v = row - n * TH, k = n & 1, slide = floor((k ? -1 : 1) * 6 * wave(t * .02 + n * .3) + clamp((.5 - live.ship) * 8, -4, 4)) + (k ? 45 : 0) + 180;
                    for (let x = 0, i = y * w; x < w; x++, i++) {
                        const u = (x + slide) % TW, cell = floor((x + slide) / TW); let c = wall[(k * TH + v) * TW + u];
                        const cx = u - 44.5, cy = v - 24, r = hypot(cx, cy);
                        if (r < 10) { const [from, speed, way] = hands[(n * 5 + cell * 7) % 24]; if (r > 8.6) c = 34; else { const a = 6.2832 * (from + way * tick * speed / 60), b = a / 12 * 7 + from * 9, da = abs(cx * -Math.cos(a) - cy * sin(a)), db = abs(cx * -Math.cos(b) - cy * sin(b)); c = 99 - floor(r / 4); if (cx * sin(a) - cy * Math.cos(a) > -1 && da < .7 && r < 7.6 || cx * sin(b) - cy * Math.cos(b) > -1 && db < .9 && r < 5) c = 64; } }
                        const lift = v - 54 + ((u >> 4) + n & 1 ? bob : 0); if (lift >= 0 && lift < 30 && v < 84) { const f = folk[(k * 30 + lift) * TW + (u + 7) % TW]; if (f) c = f; }
                        if (c < 16 && BAYER[(y & 3) << 2 | x & 3] < 5 + live.open * 6 && v > 60) c++;
                        ix[i] = c;
                    }
                }
            }};
        }

        /* c. One house and its garden, over and over, at a quarter to nine. In every lit window the same person waves the same hand. */
        function street(seed) {
            const pal = new Uint32Array(256), next = random(seed), TW = 60, TH = 90, house = new Uint8Array(TW * TH), tint = [];
            ramp(pal, 0, 16, ['#140c20', '#2c1c40', '#4c3464'], .06); ramp(pal, 16, 16, ['#1a1018', '#643c4c', '#b07478'], .075); ramp(pal, 32, 16, ['#0c1c1c', '#285048', '#5c9478'], .075); ramp(pal, 48, 16, ['#1c1830', '#584c80', '#9484b4'], .075); ramp(pal, 64, 16, ['#2c1c10', '#a47440', '#e8c078'], .078); ramp(pal, 80, 16, ['#0a1a14', '#1c4030', '#3c7048'], .06); ramp(pal, 96, 16, ['#201820', '#6c6078', '#b0a4b8'], .072);
            for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
                const dx = x - 30 + .5, ax = abs(dx); let c = 3 + (y > 40 ? 0 : (40 - y) * .08); const roof = y >= 12 && y < 34 && ax < 8 + (y - 12) * .82, wall = y >= 34 && y < 64 && ax < 23;
                if (wall) c = 24 + (y % 5 === 0 ? -2 : 0) - (ax > 20 ? 2 : 0) - (y - 34) * .04; if (roof) c = 4 + 7 + ((y >> 2) + (x + ((y >> 2) & 1) * 3) / 6 & 1) * 1.5 + (dx < 0 ? 1.5 : 0) - (y % 4 === 0 ? 3 : 0); if (dx > 9 && dx < 16 && y > 5 && y < 24 && !roof) c = 20;
                if (wall && ax < 5 && y > 45) c = ax > 4 || y < 47 ? 105 : 50 + (y % 8 < 1 ? -2 : 3) + (dx > 2 && dx < 3.6 && y > 54 && y < 56 ? 8 : 0); if (wall && abs(ax - 14) < 6 && y > 39 && y < 53) c = abs(ax - 14) > 5 || y < 41 || y > 51 ? 106 : dx < 0 ? 74 : 2; if (wall && ax > 13.4 && ax < 14.6 && y > 40 && y < 52 && dx > 0) c = 104;
                if (y >= 64) { c = 86 + ((x * 5 + y * 3) % 7 < 2 ? 1.5 : 0) - (y - 64) * .08; if (ax < 4 + (y - 64) * .16) c = 100 + (y % 6 < 1 ? -2 : 0); if (y > 76 && y < 88 && ax > 7 && (x % 6 < 4 && (y > 78 || x % 6 === 1 || x % 6 === 2) || y === 80 || y === 85)) c = 107 - (x % 6 === 3 ? 3 : 0); }
                if (y > 56 && y < 67 && ax > 23) { const r = hypot(((x + 30) % 60 - 30), (y - 66) * .9); if (r < 9) c = 90 - r * .4; }
                house[y * TW + x] = floor(c);
            }
            for (let i = 0; i < 16; i++) tint.push(floor(next() * 3)); const odd = floor(next() * 9);
            return {pal, paint(ix, t, live) {
                const base = 1 << 20, run = live.s * .7, drift = floor(4 * wave(t * .025) + clamp((.5 - live.ship) * 8, -4, 4)), wag = floor(t * 2.2) & 1;
                for (let y = 0; y < h; y++) {
                    const row = floor(y - run) + base, n = floor(row / TH), v0 = row - n * TH, by = (y & 3) << 2;
                    for (let x = 0, i = y * w; x < w; x++, i++) {
                        const lx = x + drift + 120 + (n & 1) * 30, cell = floor(lx / TW), u = lx - cell * TW, which = (n * 5 + cell * 3) & 15, wrong = (n * 3 + cell) % 9 === odd, v = wrong ? TH - 1 - v0 : v0; let c = house[v * TW + u];
                        if (c >= 16 && c < 32) c = [16, 32, 48][tint[which]] + (c - 16); /* the walls are pink, mint or lilac */
                        /* Somebody waves. */
                        if (u > 10 && u < 21 && v > 41 && v < 52) { const px = u - 15, py = v - 47; if (hypot(px, py + 1) < 2.3 || py > 1 && abs(px) < 3.4 || (wag ? px === 4 && py > -5 && py < 2 || px === 5 && py < -3 && py > -6 : px === 4 && py > -5 && py < 2 || px === 3 && py < -3 && py > -6)) c = 1; }
                        if (c > 63 && c < 80) c = clamp(c + floor(live.open * 2 + (BAYER[by | x & 3] >> 3)), 64, 78); else if (c < 16 && BAYER[by | x & 3] < 4) c++;
                        ix[i] = c;
                    }
                }
            }};
        }

        /* d. Shelves, shoes, jars, and the underside of the stairs. Where the lamp shines they are only things. Where it does not, they look back. */
        function cupboard(seed) {
            const pal = new Uint32Array(256), next = random(seed), TW = 180, TH = 144, room = new Uint8Array(TW * TH), eyes = new Uint8Array(TW * TH), blink = [];
            const both = (at, n, colours, most) => { ramp(pal, at, n, colours, most); ramp(pal, at + 128, n, colours.map((c, i) => ['#05050c', '#0a0b18', '#10142a', '#171d38'][min(3, i)]), .012); };
            both(0, 16, ['#1c0f08', '#4a2c16', '#8a5a2c'], .07); both(16, 16, ['#160a08', '#5c3018', '#b87838'], .078); both(32, 16, ['#200c10', '#6c2830', '#b85c50'], .07); both(48, 16, ['#0c1420', '#2c4c64', '#6c9ca0'], .075); both(64, 16, ['#10180c', '#3c5828', '#86a050'], .075); both(80, 16, ['#1c1814', '#8c7c60', '#d8c89c'], .079); both(96, 8, ['#080406', '#120a08']); ramp(pal, 112, 8, ['#c8a040', '#ffe08c'], .079); ramp(pal, 240, 8, ['#a89438', '#e8d47c'], .079);
            const put = (x, y, c) => { x = floor(x); y = floor(y); if (x >= 0 && x < TW && y >= 0 && y < TH) room[y * TW + x] = floor(c); }, area = (cx, by, wide, tall, fn) => { for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) { const c = fn(x - wide / 2 + .5, y, x); if (c >= 0) put(cx - wide / 2 + x, by - tall + y, c); } };
            for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const plank = x % 20, grain = sin(y * .12 + (x / 20 | 0) * 2 + sin(x * .9) * .8); room[y * TW + x] = plank === 0 ? 96 : clamp(floor(5 + grain * 1.2 + (plank < 3 ? 1.5 : 0) + (x / 20 | 0) % 3), 0, 15); }
            const look = (x, y, gap = 3) => { blink.push(0); const n = blink.length; for (const s of [-1, 1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const px = floor(x + s * gap + i - .5), py = floor(y + j); if (px >= 0 && px < TW && py >= 0 && py < TH) eyes[py * TW + px] = n; } };
            const things = [
                (x, y) => { area(x, y, 18, 24, (dx, v) => v < 4 ? abs(dx) < 7 ? 36 + v : -1 : v < 6 ? abs(dx) < 6 ? 88 : -1 : abs(dx) < 9 - (v < 8 ? 2 : 0) ? v > 14 ? 70 + (dx + 9) * .3 : 54 + (dx + 9) * .4 : -1); look(x, y - 9, 3); }, // a jar
                (x, y) => { area(x, y, 24, 26, (dx, v) => dx < 1 && dx > -9 && v < 20 || v >= 17 && dx > -9 && dx < 10 - max(0, 19 - v) * 2 ? v > 23 ? 98 : 36 + (dx + 9) * .3 + (v < 3 ? 4 : 0) : -1); look(x - 4, y - 14, 2); }, // a boot
                (x, y) => { area(x, y, 32, 20, (dx, v) => v < 5 ? 24 + (v < 1 ? 4 : 0) : abs(dx) < 15 ? abs(dx) < 4 ? 86 : 21 + (dx + 15) * .12 : -1); look(x, y - 10, 6); }, // a box
                (x, y) => { area(x, y, 22, 28, (dx, v) => v < 12 ? abs(dx) < v * .9 ? 38 + (dx + 9) * .2 : -1 : abs(dx) < 10 ? abs(abs(dx) - 5) < 2 && v > 15 && v < 20 ? 98 : abs(dx) < 2 && v > 20 ? 40 : 84 + (dx + 10) * .1 : -1); look(x, y - 12, 5); }, // a dolls' house
                (x, y) => { area(x, y, 14, 30, (dx, v) => hypot(dx, (v - 10) * .7) < 6.6 ? 66 + (dx + 7) * .4 : v > 16 && abs(dx) < 1.2 ? 26 : v > 26 && abs(dx) < 5 ? 26 : -1); look(x, y - 20, 2); } // a plant that needs no light
            ];
            for (let s = 0; s < 2; s++) { const shelf = 64 + s * 72; for (let x = 0; x < TW; x++) for (let j = 0; j < 6; j++) room[(shelf + j) % TH * TW + x] = j === 5 ? 96 : j < 1 ? 29 : 23 - (x % 45 === 0 ? 5 : 0); for (let i = 0, x = 16; x < 170; i++) { things[floor(next() * 5)](x, shelf); x += 30 + floor(next() * 10); } }
            for (let i = 0; i < blink.length; i++) blink[i] = [next(), .1 + next() * .1];
            /* What falls through the light throws a shadow. */
            const shaded = (lamp, dx, dy) => { for (let k = 0; k < lamp.shades; k++) { const o = lamp.shade[k], to = dx * o.x + dy * o.y; if (to > o.far + 6 && abs(dx * o.y - dy * o.x) < 11 * to / o.far) return true; } return false; };
            return {pal, paint(ix, t, live) {
                const lamp = live.view.lamp, a = lamp ? lamp.a : .5 * wave(t * .2), lx = lamp ? lamp.x : 90 + 64 * sin(a), ly = lamp ? lamp.y : -50 + 64 * Math.cos(a), half = Math.tan(lamp ? lamp.wide : .42), s = sin(a), c = Math.cos(a), base = 1 << 20, run = floor(live.s * .8);
                for (let y = 0; y < h; y++) {
                    const row = (y - run + base * TH) % TH, by = (y & 3) << 2, dy = y - ly, tread = floor((y - run * .25 + base) / 34), step = (y - floor(run * .25) + base * 34) % 34;
                    for (let x = 0, i = y * w; x < w; x++, i++) {
                        const dx = x - lx, along = dx * s + dy * c, off = abs(dx * c - dy * s), edge = along * half - off, dots = BAYER[by | x & 3], bright = along > 0 ? edge + (dots - 7.5) * .5 : along * along + off * off < 324 ? 4 : -9; let k = room[row * TW + x];
                        /* The stairs come down in the corner, above everything. */
                        const under = x - 126 - ((tread * 5) % 12) - step * .2; if (under > 0) k = step < 3 ? 30 : step < 5 ? 96 : under < 3 ? 27 : 20 + ((x + tread) % 11 === 0 ? -2 : 0);
                        if (bright > 0 && !(lamp && lamp.shades && shaded(lamp, dx, dy))) { const low = k & 0xf0, d = (k & 15) + floor(min(3, edge * .12) - along * .008 + (dots >> 3)); ix[i] = k < 96 ? low | clamp(d, 0, 15) : k; continue; }
                        const e = under > 0 ? 0 : eyes[row * TW + x]; if (e) { const [from, speed] = blink[e - 1], shut = wave(t * speed + from) > .93; ix[i] = shut || edge > -14 ? k + 128 : 241 + (e % 3) * 2; } else ix[i] = k + 128;
                    }
                }
            }};
        }
        return {k4a: nave, k4b: station, k4c: street, k4d: cupboard};
    };
});

/*
 * Floors that run away into depth, each under one boss only. Every row (or every pixel, by a table made once) is a line of a picture
 * that lies flat somewhere else: a sea, a piece of knitting on a drum, a hall of frames. They are drawn like the other rooms
 * (shooter-boss-places.js): a palette, open(x, y, k), paint(ix, t, p, calm), and show the same signs before a place takes part.
 * They move by shape: how light a spot is changes little and slowly. With less motion the clock stands still, and so does the floor.
 *   GEOMETRY  boss -> how its floor lies and how it moves; tests/shooter-boss-own.test.cjs lets no two be alike
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k5-tiles.js')); else root.ShooterBossFloors = make(root.ShooterK5Tiles);
})(typeof self !== 'undefined' ? self : this, function (tiles) {
    'use strict';
    const W = 180, H = 270, SIZE = W * H, {floor, abs, sin, cos, min, max, asin, atan2, sqrt, log2, PI} = Math, TAU = PI * 2;
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
    const GEOMETRY = {
        k5a: {lies: 'a map of tiles up to a drawn horizon, one half of it from the wrong shelf', moves: 'the two halves run at different speeds and change sides'},
        b1: {lies: 'open water up to a horizon', moves: 'the horizon rolls like a deck, waves come nearer'},
        bk1b: {lies: 'one piece of knitting over a drum', moves: 'the drum rolls toward you, row after row'},
        b11: {lies: 'frames inside frames around one far point', moves: 'you fly into the picture and never arrive'}
    };

    const ART = {
        /* The garden of Carry the One, from low above it. The wrong half runs faster. In the end the whole board is right. */
        k5a({ramp, wave, BAYER}) {
            const pal = new Uint32Array(256), {right, wrong} = tiles.boards(), {WIDE, HIGH, INKS} = tiles, TOP = 78, NEAR = 26, n = INKS.length * 4, FOG = [1, .62, .34];
            INKS.forEach((ink, b) => FOG.forEach((k, f) => ramp(pal, f * n + b * 4, 4, ink, (b < 6 ? .052 : .066) * k))); ramp(pal, 150, 16, ['#04050e', '#0c1030', '#1c2050'], .024); ramp(pal, 170, 16, ['#103040', '#2c8c98', '#70e0d8'], .09); ramp(pal, 190, 16, ['#301030', '#8c3878', '#f088c8'], .09); ramp(pal, 210, 8, ['#5c4818', '#ffe090'], .105);
            const deep = new Float32Array(H), fog = new Uint8Array(H), PEAKS = [6, 20, 11, 30, 16, 38, 12, 26, 9, 33, 14, 22, 8], ridge = x => { const k = (x + 6) / 16, i = floor(k), a = PEAKS[i % 13], b = PEAKS[(i + 1) % 13]; return a + (b - a) * (k - i); };
            for (let y = TOP; y < H; y++) { deep[y] = 15000 / (y - TOP + NEAR); fog[y] = y - TOP < 14 ? 2 : y - TOP < 46 ? 1 : 0; }
            const back = new Uint8Array(W * TOP); for (let y = 0; y < TOP; y++) for (let x = 0; x < W; x++) { const up = TOP - y, r = ridge(x), k = (x + 6) % 16, i = floor((x + 6) / 16); back[y * W + x] = abs(up - r) < 1 || up < r && (k === 0 || abs(up - r * (1 - k / 16)) < .8) ? (i % 5 === 2 ? 190 : 170) + 5 + (up > r - 1.2 ? 6 : 0) : up < r ? 150 : (x * 37 + y * 101) % 1201 < 3 ? 160 : 150 + clamp(floor(9 - y / 11 + BAYER[(y & 3) << 2 | x & 3] / 16), 0, 15); }
            return {pal,
                open: (x, y, k) => ((x >> 3) * 11 + (y >> 3) * 7 + (x >> 3) * (y >> 3) * 5) % 61 < smooth(k) * 62, // it is loaded, tiles here and tiles there
                paint(ix, t, p) {
                    const s = p.seam, x0 = s?.on ? s.x0 : 96, x1 = s?.on ? s.x1 : W, go = t * 34, fast = t * 55, bad = p.mood * 5, good = p.down * 14, sway = 26 * wave(t * .03);
                    ix.set(back); for (let x = 0; x < W; x++) ix[(TOP - 1) * W + x] = 180;
                    for (let y = TOP; y < H; y++) {
                        const z = deep[y], u0 = 96 + sway + 960, scale = z / 91, f = fog[y] * n, slow = floor(z - go + 40000 * HIGH) % HIGH, quick = floor(z - fast + 40000 * HIGH) % HIGH, row = y * W;
                        for (let x = 0; x < W; x++) {
                            const u = floor((x - 90) * scale + u0) % WIDE, far = f && f < 2 * n && BAYER[(y & 3) << 2 | x & 3] > (y - TOP - 12) * .5 ? 2 * n : f; let odd = x >= x0 && x < x1; const v = odd ? quick : slow;
                            if (odd ? good && ((u >> 4) * 5 + (v >> 4) * 3) % 13 < good : bad && !good && ((u >> 4) * 7 + (v >> 4) * 11) % 31 < bad) odd = !odd; // a few tiles are on the other side
                            ix[row + x] = (odd ? wrong : right)[v * WIDE + u] + far;
                        }
                    }
                    if (!p.act) return; /* one column of tiles at the wall lights up from the bottom, and goes out as it lets go */
                    const many = p.act === 'tell' ? floor(smooth(p.p) * 7) : 7 - floor(p.p * 7), left = floor(90 + p.side * 68) - 8; for (let j = 0; j < many; j++) for (let v = 0; v < 7; v++) for (let u = 0; u < 16; u++) { const x = left + u, y = floor(p.y) + 24 - j * 8 + v; if (y < H && u % 8 < 7) ix[y * W + x] = 211 + (v < 1 || u % 8 < 1 ? 5 : (u >> 3) + j & 1 ? 2 : 1); }
                }};
        },

        /* Mother Tide's own sea, seen from a small boat. At the end it lies still, and the moon can lie in it. */
        b1({ramp, wave, noise, random, BAYER}) {
            const pal = new Uint32Array(256), soft = noise(311, 6, 3), rough = noise(47, 9, 3), next = random(77), TOP = 86, NEAR = 30, LAST = H - TOP + 80;
            ramp(pal, 0, 64, ['#040a22', '#07204c', '#0b3f6e', '#176884', '#4cb4b0'], .062); ramp(pal, 64, 32, ['#080a1e', '#161640', '#332c5c', '#604a74'], .052);
            ramp(pal, 96, 16, ['#14486c', '#3c9c9c'], .064); ramp(pal, 112, 32, ['#241c50', '#583464', '#8c5468', '#b8805c'], .063);
            /* For every row below the horizon: how far away it is, how wide a pixel is there, and how much of the waves can still be seen. */
            const deep = new Float32Array(LAST), wide = new Float32Array(LAST), seen = new Float32Array(LAST), base = new Float32Array(LAST), slant = new Float32Array(W), edge = new Float32Array(H);
            for (let v = 0; v < LAST; v++) { deep[v] = 32000 / (v + NEAR); wide[v] = 190 / (v + NEAR); seen[v] = smooth((v - 10) / 62); base[v] = 25 - 14 * smooth(v / 34) + 5 * smooth((v - 40) / 150); }
            /* One wave from its foot to the next: a steep lit front, a crest, a long dark back. */
            const WAVE = Float32Array.from({length: 64}, (_, i) => { const k = i / 64; return k < .16 ? 15 * smooth(k / .16) : k < .24 ? 15 : 15 - 21 * smooth((k - .24) / .5) + 6 * smooth((k - .74) / .26); });
            const stars = Array.from({length: 26}, () => [floor(next() * W), floor(next() * 74), next() < .3 ? 1 : 0]);
            return {pal,
                open: (x, y, k) => y > H + 8 - smooth(k) * (H + 18) + 6 * wave(x / 64),
                paint(ix, t, p, calm, m) { // m.roll: how far the whole horizon has rolled over (shooter-mode7.js)
                    const c1 = cos(m.roll), s1 = sin(m.roll), down = smooth(p.down * 1.3), wild = 1 + p.mood * .35, still = 1 - down, roll = 13 * wild * still * wave(t * .071), heave = 4 * still * wave(t * .11), go = t * 27 + m.rush, lean = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 1.6 - .6) : 0, foam = 13.2 - min(2, p.mood) * 1.4, drift = floor(t * 3);
                    for (let x = 0; x < W; x++) slant[x] = floor(heave + roll * (x - 90) / 90) + (x - 90) * s1;
                    for (let y = 0, i = 0; y < H; y++) {
                        const row = (y & 3) << 2, far = (y - TOP) * c1, aside = (y - TOP) * s1;
                        for (let x = 0; x < W; x++, i++) {
                            const v = floor(far - slant[x]), X = (x - 90) * c1 + aside, dots = BAYER[row | x & 3];
                            if (v < 0) { const c = soft[(y * 3 & 255) << 8 | x + drift & 255] - 128; ix[i] = 64 + clamp(floor(6 + (c > 0 ? c * .1 : 0) + 200 / (24 - v * 2) + dots / 9), 0, 31); continue; }
                            const z = deep[v], u = X * wide[v], s = seen[v], n = soft[(z * .5 + go * .5 & 255) << 8 | u + 128 & 255] - 128, k = z + go + n * .22 + u * .1, h = WAVE[k & 63] * still, r = rough[(z * 1.3 + go * 1.3 & 255) << 8 | u * 1.6 & 255] - 128;
                            const c = base[v] + s * (h * wild + n * .05 + r * .045);
                            if (h > foam && r > 4 && s > .3) { ix[i] = 96 + clamp(floor(3 + s * 6 + dots / 5), 0, 15); continue; }
                            const path = abs(X + n * .12) - 9 - v * .14; // where the moon lies on the water, in pieces
                            if (path < 0 && h + r * .06 > 2 + path * .2) { ix[i] = 112 + clamp(floor(8 + h * .7 - path * .25 + dots / 7 - v * .03), 0, 29); continue; }
                            ix[i] = clamp(floor(c + dots / 9), 0, 63);
                        }
                    }
                    for (const [x, y, big] of stars) if (y < TOP + slant[x] - 8) { ix[y * W + x] = big ? 95 : 88; if (big && x < W - 1) ix[y * W + x + 1] = 90; }
                    if (lean > 0) for (let y = 26; y < 196; y++) { // a wave as high as a house stands up at one side
                        const w = lean * 47 * sin((y - 26) / 170 * PI) ** .7 + 2 * wave(y / 23 + t * .5), left = p.side < 0; edge[y] = w;
                        for (let q = 0; q < w; q++) { const x = left ? q : W - 1 - q, d = w - q, i = y * W + x, dots = BAYER[(y & 3) << 2 | x & 3], c = soft[(y + go & 255) << 8 | q * 3 & 255] - 128; ix[i] = d < 4 ? 96 + clamp(floor(9 + (d < 2 ? 4 : 0) + dots / 8), 0, 15) : clamp(floor(14 + 60 / (d + 3) + max(0, 14 - abs(c)) * .9 + dots / 8), 0, 63); }
                    }
                    if (down) for (let y = -44; y < 45; y++) for (let x = -52; x < 53; x++) { const e = sqrt(x * x + y * y * 1.45) + 2 * wave(y / 11 + t * .2), i = (184 + y) * W + 90 + x; if (e < 50 * down && BAYER[(y & 3) << 2 | x & 3] < down * 17) ix[i] = 112 + clamp(floor(25 - e * .2 - (abs(x + 18) + abs(y + 9) < 13 || abs(x - 17) + abs(y - 11) < 17 ? 5 : 0) - ((y + floor(t * 3) & 7) < 2 ? 4 : 0)), 0, 31); }
                }};
        },

        /* What the sweater was made of, still on the machine: one piece without an end. Its middle is nearer than its ends. */
        bk1b({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), fluff = noise(27, 9, 2), CY = 152, R = 168, ROWS = 32, chart = new Uint8Array(65536), WOOLS = [['#120c20', '#2e2450', '#54408a', '#7c68b0'], ['#20090e', '#5a1f34', '#8c3c50', '#b4646c'], ['#20130a', '#5c3c18', '#947038', '#c0a060'], ['#17161c', '#403c4c', '#706878', '#a49ca4']];
            WOOLS.forEach((c, n) => ramp(pal, n * 16, 16, c, [.055, .058, .066, .07][n])); ramp(pal, 64, 16, ['#080506', '#1a100e', '#2c1c14', '#40291a'], .03); ramp(pal, 96, 16, ['#3c4048', '#90949c', '#dcdcd8'], .1);
            const TINT = ['#2c1c08', '#705020', '#a88040']; ramp(pal, 112, 16, TINT, .09);
            /* The pattern, 32 stitches by 32 rows: ribs, diamonds, a cable, small birds, and a stripe between them. */
            const BIRD = ['...##...', '.######.', '##.##.##', '...##...', '..####..'], yarn = (cx, cy) => cy < 2 ? 3 : cy > 2 && cy < 12 ? abs(cx % 8 - 3.5) + abs(cy - 7) < 2 ? 2 : abs(abs(cx % 8 - 3.5) + abs(cy - 7) - 4) < 1 ? 1 : 0 : cy === 13 || cy === 23 ? 2 : cy > 24 && cy < 30 ? BIRD[cy - 25][cx % 8] === '#' ? 3 : 1 : cy > 29 ? 1 : 0;
            for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
                const cx = x >> 3, cy = y >> 3, u = x & 7, leg = u < 4 ? u : 7 - u, q = (y + leg + 8) & 7; let c = [9, 11, 11, 10, 8, 6, 4, 3][q] - (u === 0 || u === 7 ? 2 : u === 3 || u === 4 ? 1 : 0); // two legs of yarn that meet below
                if (cy > 13 && cy < 23) { const s = ((x / 64) % 1) * 2 - 1, a = .5 * sin((y - 112) / 72 * TAU), near = min(abs(s - a), abs(s + a)); c += near < .28 ? 4 - floor(near * 12) : near < .4 ? -3 : -1; } // a cable stands out
                else if (cy < 2) c += cx & 1 ? 2 : -3;
                chart[y << 8 | x] = yarn(cx, cy) << 4 | clamp(c, 0, 15);
            }
            const down_ = new Float32Array(H), across = new Float32Array(H), light = new Float32Array(H), half = new Float32Array(H);
            for (let y = 0; y < H; y++) { const a = asin(clamp((y - CY) / R, -.995, .995)), away = max(0, (CY - y) / CY); down_[y] = a * R * 1.12; across[y] = 1 + .95 * away ** 1.7 + .12 * max(0, (y - CY) / 118) ** 2; light[y] = 5 * cos(a * 1.15 + .15) - 4.4; half[y] = 92 / across[y]; }
            const ball = (ix, cx, cy, r, turn) => { for (let y = max(0, floor(cy - r)); y < min(H, cy + r); y++) for (let x = max(0, floor(cx - r)); x < min(W, cx + r); x++) { const u = (x - cx) / r, v = (y - cy) / r, e = u * u + v * v + (fluff[(y * 5 & 255) << 8 | x * 5 & 255] - 128) / 2600; if (e > 1) continue; const lap = floor((atan2(v, u) + turn) / TAU * 3 + 6) % 3, along = (lap === 0 ? u * .9 + v * .5 : lap === 1 ? v - u * .4 : u - v * .7) * r / 4.5 + turn * 2, strand = abs(along - floor(along) - .5); ix[y * W + x] = 112 + clamp(floor(11 - 5 * (u + v) - e * 4 - (strand > .3 ? 6 : 0)), 0, 15); } };
            return {pal,
                open: (x, y, k) => k >= 1 || abs(x - 90 - 6 * wave(y / 70)) < max(y < k * 420 ? 1.5 : 0, smooth(k) * 210 - y * .4), // the thread pulls you in
                paint(ix, t, p) {
                    const needles = clamp(p.mood), loose = clamp(p.mood - 1), gone = smooth(p.down * 1.1) * 300, roll = t * 13;
                    for (let y = 0, i = 0; y < H; y++) {
                        const lid = y < gone, sway = 5 * wave(y / 190 - t * .06), v = down_[y] - roll + 4096, row = (floor(v) & 255) << 8, cy = floor(v) >> 3 & ROWS - 1, s = across[y], l = light[y], side = half[y], b = (y & 3) << 2;
                        for (let x = 0; x < W; x++, i++) {
                            const off = x - 90 - sway, d = abs(off); if (d > side || lid) { // beside it, and where it has come undone, there is the machine
                                ix[i] = 64 + clamp(floor((lid ? 3 : 5) + ((x + 3) % 22 < 3 ? 3 : 0) + (fluff[y << 8 & 65280 | x] >> 6) + BAYER[b | x & 3] / 12 - (d > side && d < side + 5 ? 4 : 0)), 0, 15); if (lid && abs(off - 26 * wave(y / 27 + t * .1)) < 1.1) ix[i] = 10; continue;
                            }
                            const u = floor(off * s) + 1024, c = chart[row | u & 255], dots = BAYER[b | x & 3] / 16; let k = (c & 15) + l + dots - (side - d < 7 ? (7 - side + d) * .7 : 0);
                            if (loose && ((u >> 3) * 11 & 31) < loose * 5) k = (floor(v) & 7) < 2 ? 8 + l : 1; // a ladder runs down it
                            ix[i] = c & 48 | clamp(floor(k), 0, 15);
                        }
                    }
                    if (needles) for (let s = -1; s < 2; s += 2) for (let q = 0; q < 150 * needles; q++) { const a = 1.12 + .05 * wave(t * .35 + s * .2), x = 90 + s * (96 - cos(a) * q * 1.05), y = -14 + sin(a) * q * .95, wide = q > 150 * needles - 9 ? (150 * needles - q) / 3 : 3; for (let j = -wide; j <= wide; j++) { const X = floor(x + j), Y = floor(y); if (X >= 0 && X < W && Y >= 0 && Y < H) ix[Y * W + X] = 96 + clamp(floor(8 - j * s * 2 - (gone > Y ? 5 : 0)), 0, 15); } }
                    if (p.act) { const near = p.act === 'tell' ? smooth(p.p * 1.2) : 1 - smooth(p.p * 2.5 - 1.5), x = 90 + p.side * (112 - near * 46), size = 23 - (p.act === 'on' ? p.p * 6 : 0); for (let q = 0; q < 60; q++) { const X = floor(x + p.side * (size - 4 + q)), Y = floor(p.y + 14 + 3 * wave(q / 24)); if (X >= 0 && X < W) ix[Y * W + X] = 122; } ball(ix, x, p.y, size, -p.side * near * 4 - (p.act === 'on' ? p.side * p.p * 3 : 0)); }
                }};
        },

        /* The Portraitist's hall. In every frame hangs the same hall, a little turned, and in that one another. In the end you are in all of them. */
        b11({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), wall = noise(107, 7, 3), TW = 240, TH = 340, CX = 120, CY = 170, SCREENS = [32, 90, 148];
            ramp(pal, 0, 32, ['#0c0708', '#2a1416', '#4c2424', '#6e3c34'], .04); ramp(pal, 32, 32, ['#120c0c', '#44302c', '#745448', '#a08474'], .068); ramp(pal, 64, 32, ['#140c06', '#402812', '#745220', '#a88440'], .068); ramp(pal, 96, 32, ['#101012', '#38383c', '#686868', '#a09c94'], .07);
            /* 18 x 20 pictures: a chair, a window, a road, and somebody who looks like you. */
            const PICTURES = ['..................|..................|......#...........|......#...........|......#...........|......#...........|......#...........|......#...........|......########....|......########....|......#......#....|......#......#....|......#......#....|......#......#....|......#......#....|..................|++++++++++++++++++|++++++++++++++++++|++++++++++++++++++|++++++++++++++++++',
                '..................|..................|...############...|...#++++#++++#...|...#++++#++++#...|...#+.++#++++#...|...#++++#++++#...|...#++++#++++#...|...############...|...#++++#++++#...|...#++++#++++#...|...#++++#++.+#...|...#++++#++++#...|...############...|..................|..................|++++++++++++++++++|++++++++++++++++++|++++++++++++++++++|++++++++++++++++++',
                '..................|............##....|...........####...|...........####...|............##....|..................|..#...............|.###..............|.###......++......|#####.....++......|++++++++++++++++++|+++++++####+++++++|+++++++####+++++++|++++++######++++++|++++++######++++++|+++++########+++++|+++++########+++++|++++##########++++|+++############+++|++##############++',
                '..................|........##........|........##........|.......####.......|.......####.......|.......#..#.......|......##..##......|..#...##..##...#..|..#..########..#..|..#..########..#..|..############....|.###############..|################..|####..######..####|###....####....###|.......####.......|........++........|........++........|.........+........|..................'].map(p => p.split('|').map(q => [...q].map(c => ' .+#'.indexOf(c))));
            /* Once for every pixel around the far point: how deep it lies (256 to a frame), where along its side, and which side, darker toward the middle. */
            const depth = new Uint16Array(TW * TH), along = new Uint8Array(TW * TH), shade = new Uint8Array(TW * TH), FRAME = log2(1.95);
            for (let y = 0, i = 0; y < TH; y++) for (let x = 0; x < TW; x++, i++) {
                const X = x - CX + .5, Y = y - CY + .5, turn = .085 * (log2(max(abs(X) / .74, abs(Y)) + 2) - 6.4), c = cos(turn), s = sin(turn), u = (X * c + Y * s) / .74, v = Y * c - X * s, d = max(abs(u), abs(v)), flat = abs(u) > abs(v);
                depth[i] = floor(log2(d + 1.2) / FRAME * 256) + 4096; along[i] = clamp(floor((flat ? v / d : u / d) * 127 + 128), 0, 255); shade[i] = min(3, floor(max(0, d - 5) / 9)) << 2 | (flat ? u < 0 ? 1 : 2 : v < 0 ? 0 : 3);
            }
            /* Going outward: the dark behind the glass, the gilt frame, then the wall it hangs on, and that wall's own two small pictures. */
            const hall = you => { const tex = new Uint8Array(512 << 8); for (let q = 0; q < 512; q++) for (let a = 0; a < 256; a++) {
                const f = q & 255, n = wall[(q * 2 & 255) << 8 | a] >> 5, off = abs(a - 128); let c;
                if (f < 14) c = 2 + (f >> 2); else if (f < 70) { const m = f - 14; c = 64 + clamp((m < 6 ? 9 : m < 14 ? 21 : m < 30 ? 13 + (((a + (m >> 1)) % 20) < 10 ? 4 : 0) : m < 40 ? 22 : m < 50 ? 14 : 6) + (n >> 1), 0, 31); if (off > 122) c = 64 + 7; } // the mitre
                else if (f < 82) c = 3; else { const m = f - 82, brick = m % 29 < 2 || (a + (floor(m / 29) & 1) * 16) % 32 < 1; c = clamp(11 + n - (brick ? 4 : 0) + (m > 160 ? 3 : 0), 0, 31);
                    const which = q >> 8, mid = which ? 84 : 172, w = abs(a - mid); if (w < 27 && m > 38 && m < 132) { const e = min(27 - w, m - 38, 131 - m); c = 32 + (e < 4 ? 17 : 11); if (e >= 6) { const art = PICTURES[you ? 3 : which ? 1 : 0], gx = floor((a - mid + 21) / 42 * 18), gy = 19 - floor((m - 44) / 82 * 20), what = art[clamp(gy, 0, 19)][clamp(gx, 0, 17)]; c = 32 + [0, 14, 9, 4][what]; } } }
                tex[q << 8 | a] = c; } return tex; };
            const HALLS = [hall(false), hall(true)], lit = new Uint8Array(16 << 7); // how light a side is, at four distances from the middle
            for (let s = 0; s < 16; s++) for (let c = 0; c < 128; c++) lit[s << 7 | c] = c & 96 | clamp(floor((c & 31) * (.45 + .19 * (s >> 2)) + [-3, 0, 1, 2][s & 3]), 0, 31);
            return {pal,
                open: (x, y, k) => { const u = x - 90, v = y - 135; return sqrt(u * u + v * v) * (1 + .09 * abs(cos(atan2(v, u) * 3 + 1.2 * (1 - k)))) < smooth(k) * 184; }, // the shutter
                paint(ix, t, p) {
                    const light = smooth(p.down * 1.1), alive = p.mood * .5, tex = HALLS[p.mood > .5 ? 1 : 0], go = 65536 - floor(t * 62) % 512, ox = floor(CX - 90 - (9 + 5 * alive) * wave(t * .05)), oy = floor(CY - 116 - 7 * wave(t * .037 + .2));
                    for (let y = 0, i = 0; y < H; y++) { let j = (y + oy) * TW + ox; for (let x = 0; x < W; x++, i++, j++) ix[i] = lit[shade[j] << 7 | tex[(depth[j] + go & 511) << 8 | along[j]]]; }
                    if (light) for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (BAYER[(y & 3) << 2 | x & 3] / 16 < light) ix[i] = 96 + clamp(floor((ix[i] & 31) * .6 + 3), 0, 22);
                    if (!p.act) return;
                    /* One print comes out of the depth on its line, white, and turns into a picture; then what is still wet drops off. */
                    const near = p.act === 'tell' ? smooth(p.p * 2.4) : 1, leave = p.act === 'on' ? smooth(p.p * 3 - 2) : 0, z = near * (1 - leave * .75), cx = 90 + (SCREENS[p.turn % 3] - 90) * near, top = 116 + (110 - 116) * near, shown = p.act === 'tell' ? smooth(p.p * 2 - .8) : 1, art = PICTURES[p.mood > .5 ? 3 : p.turn % 3], wide = floor(21 * z), tall = floor(48 * z); if (wide < 2) return;
                    for (let y = 0; y < tall; y++) for (let x = -wide; x < wide; x++) {
                        const X = floor(cx + x), Y = floor(top + y); if (X < 0 || X >= W || Y >= H) continue; const u = floor(x / z), v = floor(y / z), e = min(u + 21, 20 - u, v, 47 - v), dots = BAYER[(Y & 3) << 2 | X & 3]; let c = 22 + (dots > 10 ? 1 : 0) - (e < 1 ? 8 : 0);
                        if (e >= 3) { const what = art[clamp(floor((v - 4) / 2), 0, 19)][clamp(floor((u + 18) / 2), 0, 17)]; if (v > 3 && v < 44 && dots / 16 < shown) c = [0, 17, 12, 5][what]; } ix[Y * W + X] = 32 + c;
                    }
                }};
        }
    };
    return {GEOMETRY, ART};
});

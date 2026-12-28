/*
 * Sideways: its creatures, bedroom things that hold on to the wrong wall, and its sky, a street at night whose houses lie on
 * their side until the picture is turned. Somebody has lain down behind the roofs to watch. Drawn by hand for this site.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK3.add('k3c', make());
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        cat: {L: '#ffd0a0', B: '#e08848', D: '#94482c', K: '#200c0c', W: '#ffffff', A: '#c8f060', C: '#ff90a0', E: '#ffffff'},
        cushion: {L: '#ffffff', B: '#d0dcf4', D: '#7c8cb8', K: '#141c34', W: '#ffffff', A: '#90b0f0', C: '#ff90a0', E: '#ffffff'},
        lamp: {L: '#ffd8a0', B: '#b07848', D: '#6c4030', K: '#1c0c10', W: '#ffffff', A: '#ffd864', C: '#fff4c8', E: '#ffffff'},
        umbrella: {L: '#f0a0e0', B: '#a848a0', D: '#602868', K: '#1c0820', W: '#ffffff', A: '#ffc860', C: '#ffffff', E: '#ffffff'},
        alarm: {L: '#b8fff0', B: '#40b8a8', D: '#207070', K: '#08201c', W: '#fffaf0', A: '#ffc860', C: '#ff6858', E: '#ffffff'},
        slippers: {L: '#ffc0c8', B: '#d85c74', D: '#84304c', K: '#280a18', W: '#ffffff', A: '#ffe8d8', C: '#ffe090', E: '#ffffff'},
        sock: {L: '#ffffff', B: '#8cd0f0', D: '#3c78a8', K: '#0c1c30', W: '#ffffff', A: '#ffc860', C: '#ff6858', E: '#ffffff'},
        wardrobe: {L: '#e0a870', B: '#a86c40', D: '#643c28', K: '#1c0c08', W: '#ffffff', A: '#ffe090', C: '#ffc860', E: '#ffffff'}
    };
    const SPRITES = {
        cat: [[
            'L.......', 'LL......', 'LBL....L', 'LCBLLLLL', 'LBBBBBBB', 'LBBBBDBB', 'LBAABBBB', 'LBAKBBBB',
            'LBAABBBB', 'DBBBBBBC', '.DBBWBWK', '..DBBBBB', '..LBBBBB', '..LBDBBB', '..LBDBBB', '..DDDDDD'
        ], {6: 'LBBBBBBB', 7: 'LBKKBBBB', 8: 'LBBBBBBB'}],
        cushion: [[
            '........', 'L.......', 'LL.LLLLL', 'BL.LBBBB', 'BBLLBBBB', 'ABBLBBBB', '.ABLBKKB', '..ALBBBB',
            '...LBBBB', '...LBBBK', '...LBBBB', '..LLBBBB', '..LDDDDD', '..D.....', '........', '........'
        ], {1: '........', 2: '...LLLLL', 3: 'L..LBBBB', 4: 'BLLLBBBB', 5: 'BBBLBBBB', 6: 'AABLBKKB'}, {1: '........', 2: '...LLLLL', 3: '...LBBBB', 4: '...LBBBB', 5: '...LBBBB', 6: '.LLLBKKB', 7: 'LBBLBBBB', 8: 'BBALBBBB', 9: 'A..LBBBK'}],
        lamp: [[
            '....AAAA', '...AAAAA', '..AAAAAA', '..ACAAAA', '.AACAAAA', '.AACAAAA', 'AACAAAAA', 'DDDDDDDD',
            '...CWWCC', '...CWKCC', '...CCCCC', '....CCKK', '......BB', '......BB', '....LBBB', '...LBBBB'
        ], {8: '...CCCCC', 9: '...CKKCC', 11: '....CKKK'}],
        umbrella: [[
            '.......A', '......LL', '....LLLB', '..LLBBLB', '.LBBBBLB', 'LBBBBLBB', 'LBBWWWWB', 'DBWWKKWW',
            'BBBWWWWB', 'D.DBBD.D', '...D...A', '.......A', '.......A', '.......A', '....A..A', '.....AA.'
        ], {5: 'LBBBBLBB', 6: 'LBBBBBBB', 7: 'DBWWKKWW', 8: 'BBBBBBBB'}],
        alarm: [[
            '..AA....', '.AAAA..A', '.AAAA.AA', '..AAALLL', '...LLBBB', '..LBWWWW', '.LBWWWWK', '.LBWKKWK',
            '.LBWWKKK', '.LBWWWWW', '.LBWCWWW', '.LBWWCCC', '..LBWWWW', '...DBBBB', '..DD.DDD', '.DD.....'
        ], {0: '.AA.....', 1: 'AAAA...A', 2: 'AAAA..AA', 3: '.AA.ALLL', 7: '.LBWWKWK', 8: '.LBWWWKK', 10: '.LBWWCCC', 11: '.LBWCKKK'}],
        slippers: [[
            '..LLLL..', '.LAAAAL.', '.LAKKAL.', '.LAAAAL.', '.LBBBBL.', 'LBBBBBBL', 'LBWWBWWB', 'LBWKBKWB',
            'LBBBBBBB', 'LBBCCBBB', 'LBCBBCBB', 'LBBBBBBD', 'DBBBBBBD', '.DBBBBD.', '..DDDD..', '........'
        ], {0: '........', 1: '..LLLL..', 2: '.LAKKAL.', 14: '.DBBBBD.', 15: '..DDDD..'}],
        sock: [['.LLL', '.CCC', '.LBB', '.LBB', 'LWBB', 'LKBB', 'DBBB', '.DDD'], {0: '....', 1: '.LLL', 2: '.CCC', 6: 'LBBB', 7: 'DDDD'}],
        wardrobe: [[
            'LLLLLLLLLL', 'LBBBBBBBBB', 'DDDDDDDDDD', '.LBBBBBBBD', '.LBDDDDDBD', '.LBDBBBDBD', '.LBDBBBDBD', '.LBDBBBDBD', '.LBDDDDDBD',
            '.LBBBBBBAD', '.LBBBBBBAD', '.LBDDDDDBK', '.LBDBBBDBK', '.LBDBBBDKW', '.LBDDDDDBK', '.LBBBBBBBD', 'DDDDDDDDDD', '.DD.......'
        ]]
    };
    const CAST = {grunt: 'cat', wing: 'cushion', heavy: 'lamp', captor: 'umbrella', courier: 'alarm', splitter: 'slippers', mote: 'sock', dancer: 'cat party', drifter: 'cushion dusk', rock: 'wardrobe'};
    const FPS = {cat: 2, cushion: 6, lamp: 2, umbrella: 2, alarm: 9, slippers: 4, sock: 5};

    /* The street stands on the right side of the picture: up is to the left, until somebody turns it. */
    function sky({w, h, ramp, clamp, wave, BAYER, random}, seed) {
        const {abs, floor, hypot, sin, cos, round, PI} = Math, pal = new Uint32Array(256), next = random(seed), L = 384, UP = 96, WIDE = 384, street = new Uint8Array(L * WIDE), stars = [];
        ramp(pal, 0, 24, ['#0c0a24', '#1a1644', '#342458', '#5c3460'], 0.05); ramp(pal, 24, 16, ['#120c1c', '#2c1c34', '#4c3048']); ramp(pal, 40, 16, ['#1c1018', '#4c2430', '#7c4040']); ramp(pal, 56, 16, ['#0c1420', '#1c344c', '#345c74']);
        ramp(pal, 72, 8, ['#8c6424', '#e0b048'], 0.105); ramp(pal, 80, 16, ['#0c0c14', '#1c1c2c', '#343448']); ramp(pal, 96, 24, ['#3c3050', '#74607c', '#b098a0', '#d8c4b0'], 0.074); ramp(pal, 120, 8, ['#100818', '#241430']); ramp(pal, 128, 16, ['#2c3458', '#5c6c98', '#90a4c4'], 0.074);
        /* u: how far down the street (its down), 0 at the left edge of the untouched picture; v: along it. */
        const houses = []; for (let v = 0; v < L;) { const wide = [46, 58, 52, 40, 64, 48, 76][houses.length] || L - v; houses.push({v, wide: Math.min(wide, L - v), tall: 48 + floor(next() * 34), bank: [24, 40, 56][houses.length % 3], roof: next()}); v += wide; }
        for (const s of houses) s.lit = Array.from({length: 40}, () => next() < .3);
        for (let i = 0; i < 90; i++) stars.push([floor(next() * L), floor(next() * 150)]);
        const GROUND = 168;
        for (let v = 0; v < L; v++) for (let q = 0; q < WIDE; q++) {
            const u = q - UP; let c = clamp(floor((u + 70) * .1), 0, 22);
            if (u > GROUND + 14) c = 82 + (u > GROUND + 40 && u < GROUND + 44 && v % 40 < 22 ? 10 : floor(clamp((u - GROUND - 14) / 24, 0, 4))); else if (u > GROUND) c = u < GROUND + 3 ? 92 : 87 + (v % 16 < 1 ? -3 : 0);
            else { const s = houses.find(o => v >= o.v && v < o.v + o.wide), x = v - s.v, mid = abs(x - s.wide / 2), top = GROUND - s.tall, roof = s.roof < .6 ? top - (s.wide / 2 - mid) * .7 : top - 5;
                if (u > top && x > 0 && x < s.wide - 1) { c = s.bank + 5 + floor((u - top) / 14) + (x < 3 ? 3 : 0) + (floor(u) % 5 === 0 ? -1 : 0); const a = (x - 6) % 14, b = (u - top - 8) % 20, k = floor((x - 6) / 14) + floor((u - top - 8) / 20) * 5; if (x > 6 && x < s.wide - 8 && u > top + 8 && u < GROUND - 14 && a < 8 && b < 11) c = a === 0 || b === 0 || a === 4 ? s.bank + 1 : s.lit[k % 40] ? 74 + floor(b / 3) : 58; if (u > GROUND - 15 && abs(mid) < 5) c = mid > 3.6 ? s.bank + 10 : s.bank + 2; }
                else if (u > roof && x > 0 && x < s.wide - 1) c = s.bank + (floor(u) % 4 === 0 ? 1 : 3); else if (u > top - 24 && s.roof > .3 && abs(x - s.wide * .25) < 4 && u <= top) c = s.bank + 2; }
            const lx = v % 96 - 48; if (u > GROUND - 46 && u < GROUND + 3 && abs(lx) < 1) c = 81; if (abs(u - GROUND + 46) < 3 && abs(lx - 3) < 4) c = 78;
            street[v * WIDE + q] = c;
        }
        for (const [v, u] of stars) if (street[v * WIDE + u + UP - 60] < 20) street[v * WIDE + u + UP - 60] = 130 + (v & 7);
        /* The face: awake when its right side is up. It lies on a cushion of cloud. */
        const FACE = 88, face = [new Uint8Array(FACE * FACE), new Uint8Array(FACE * FACE)];
        for (let open = 0; open < 2; open++) for (let y = 0; y < FACE; y++) for (let x = 0; x < FACE; x++) {
            const dx = x - 44 + .5, dy = y - 40 + .5, r = hypot(dx, dy), ax = abs(dx); let c = 0;
            if (r < 34) { c = 101 + floor((1 - r / 34) * 11 + (dx + dy) * -.08) + (hypot(dx - 14, dy + 18) < 5 || hypot(dx + 20, dy - 4) < 4 ? -4 : 0); if (open) { const e = hypot((ax - 12) / 7, (dy + 5) / 5.4); if (e < 1) c = hypot(dx - (dx > 0 ? 12 : -12), dy + 3) < 3 ? 120 : 118; else if (e < 1.25) c = 100; } else if (ax > 5 && ax < 19 && abs(dy + 3 - (1 - ((ax - 12) / 7) ** 2) * 3) < 1) c = 121; if (abs(dx) < 2.4 && dy > 2 && dy < 9) c = 102; if (abs(dy - 17 + dx * dx * (open ? .014 : .004)) < 1.2 && ax < (open ? 11 : 6)) c = 121; if (hypot((ax - 22) / 5, (dy - 8) / 3) < 1) c = 110; }
            const cloud = Math.min(hypot((dx + 22) / 20, (dy - 34) / 11), hypot((dx - 4) / 22, (dy - 37) / 12), hypot((dx - 28) / 15, (dy - 33) / 9)); if (cloud < 1) c = 129 + floor((1 - cloud) * 7) + (dy < 32 ? 3 : 0); face[open][y * FACE + x] = c;
        }
        return {pal, paint(ix, t, live) {
            const k = live.view.k3, turn = k && k.turn !== undefined ? (live.move ? k.turn : k.q) : 0, a = round(turn * 4) / 4 * PI / 2, ca = round(cos(a) * 1024) / 1024, sa = round(sin(a) * 1024) / 1024, along = floor(live.s * .6), awake = k && k.q === 1 && !(k.p < .5) ? 1 : 0, glow = floor(live.open * 2), breath = live.move ? round(1.4 * wave(t * .11)) : 0, look = live.move ? round((live.ship - .5) * 5) : 0;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                /* The untouched picture's point that has come to lie here. */
                const dx = x - 89.5, dy = y - 134.5, u = floor(90 + dx * ca + dy * sa), v = floor(135 + dy * ca - dx * sa), q = clamp(u + UP, 0, WIDE - 1), at = ((v - along) % L + L) % L; let c = street[at * WIDE + q];
                /* The face hangs still: its up is to the left as well. */
                const fy = u + 14 + breath, fx = 135 + 44 - v; if (fx >= 0 && fx < FACE && fy >= 0 && fy < FACE && (c < 23 || c > 127)) { let f = face[awake][fy * FACE + fx]; if (awake && f === 118 && face[1][fy * FACE + clamp(fx - look, 0, FACE - 1)] === 120) f = 120; else if (awake && f === 120 && face[1][fy * FACE + clamp(fx - look, 0, FACE - 1)] !== 120) f = 118; if (f) c = f; }
                ix[i] = c < 23 ? c + (BAYER[(y & 3) << 2 | x & 3] < 6 + glow ? 1 : 0) : c;
            }
        }};
    }
    return {'side-art': true, PALETTES, SPRITES, CAST, FPS, sky};
});

/*
 * Wet Paint: its creatures, which come out of a studio, and its sky, a picture to paint by numbers. The picture has no color
 * of its own: it is colored where paint has been, so whoever fights here finishes it. Drawn by hand for this site.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK3.add('k3b', make());
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        tube: {L: '#e8ecf4', B: '#a8b0c4', D: '#5c6480', K: '#10121c', W: '#ffffff', A: '#f05c48', C: '#ffd050', E: '#ffffff'},
        paintbrush: {L: '#ffe4a8', B: '#d89c50', D: '#80502c', K: '#1c1010', W: '#ffffff', A: '#58b8f0', C: '#2c6cc8', E: '#d8dce8'},
        rinsejar: {L: '#e8f8ff', B: '#a0c8d8', D: '#487088', K: '#0c1824', W: '#ffffff', A: '#58a890', C: '#f0a050', E: '#a8d8d0'},
        palette: {L: '#ffdca8', B: '#d8a468', D: '#8c5c38', K: '#1c100c', W: '#ffffff', A: '#f05c48', C: '#48a8e8', E: '#68c870'},
        eraser: {L: '#ffc8d8', B: '#f088a8', D: '#983c64', K: '#280c1c', W: '#ffffff', A: '#4c78c0', C: '#fff0a0', E: '#ffffff'},
        eggs: {L: '#fffaf0', B: '#e0d0b8', D: '#988468', K: '#20180e', W: '#ffffff', A: '#ffd050', C: '#f09048', E: '#ffffff'},
        yolk: {L: '#fff0a0', B: '#ffc440', D: '#c07820', K: '#2c1808', W: '#ffffff', A: '#fffaf0', C: '#f09048', E: '#ffffff'},
        portrait: {L: '#ffe49c', B: '#d09c40', D: '#7c5424', K: '#1c1208', W: '#ffffff', A: '#e8c8a0', C: '#94543c', E: '#38586c'}
    };
    const SPRITES = {
        tube: [[
            'LLLLLLLL', 'DLDLDLDL', '.LLLLLLL', '.LWWWWWW', '.LAAAAAA', '.LAWWAAA', '.LAWKAAA', '.LAAAAAA',
            '.LWWWWKK', '..LWWWWW', '..BBBBBB', '...DDDDD', '.....BBB', '.....DBD', '......AA', '.......A'
        ], {8: '.LWWWKKK', 14: '.....AAA', 15: '......AA'}, {5: '.LAAAAAA', 14: '......AA', 15: '......AA'}],
        paintbrush: [[
            '......LB', '......LB', '......LB', '......LB', 'AA...LBB', 'CAA..LBB', '.CAA.LWW', '..CAALWK',
            '...CCLBB', '.....DDD', '....EEEE', '....DEEE', '....AACC', '....ACCC', '.....CCC', '......CC'
        ], {4: '.....LBB', 5: '.....LBB', 6: 'AAA..LWW', 7: 'CCAAALWK', 8: '..CCCLBB'}, {4: '.....LBB', 5: '.....LBB', 6: '.....LWW', 7: '..AAALWK', 8: '.CAACLBB', 9: 'CAC..DDD'}],
        rinsejar: [[
            'A..C....', 'AA.CC..B', '.A..C..B', '.D..D..D', 'LLLLLLLL', 'LDDDDDDD', 'LWEEEEEE', 'LWAAAAAA',
            'LEWWAAAA', 'LEWKAAAA', 'LEAAAAAA', 'LEAAKKKK', 'LEAAAKKK', 'LEAAAAAA', 'DLLLLLLL', '.DDDDDDD'
        ], {0: '...C....', 1: 'A..CC..B', 2: 'AA..C..B', 6: 'LWAAEEEE', 11: 'LEAAAAAA', 12: 'LEAAKKKK'}],
        palette: [[
            '....LLLL', '..LLBBBB', '.LBBAABB', 'LBBBAABB', 'LBBBBBBB', 'LBCCBWWW', 'LBCCBWKK', 'LBBBBWKK',
            'LBBBBWWW', 'LBEEBBBB', 'LBEEBBBB', '.DBBBBKK', '.DBBBKKK', '..DBBBKK', '...DDBBB', '.....DDD'
        ], {5: 'LBCCBBBB', 6: 'LBCCBWWW', 7: 'LBBBBKKK', 8: 'LBBBBBBB', 11: '.DBBBBBB', 12: '.DBBBBKK'}],
        eraser: [[
            '........', '........', '.LLLLLLL', 'LBBBBBBB', 'LBBBBBBB', 'LBWWBBBB', 'LBWKBBBB', 'LBBBBBCC',
            'LBBBBBBB', 'AAAAAAAA', 'AEAEAEAE', 'AAAAAAAA', 'DAAAAAAA', '.DDDDDDD', '..D.D..D', '...D..D.'
        ], {1: '.LLLLLLL', 2: 'LBBBBBBB', 5: 'LBBBBBBB', 6: 'LBKKBBBB', 14: '.D..D.D.', 15: '..D....D'}],
        eggs: [[
            '................', '........LLLL....', '......LLLLLLL...', '.....LLLDLLLLL..',
            '....LLLLLLLLLB..', '...LDLKLLKLLBB..', '..LKLKKKKKKLKB..', '..KKKAAAAKKKBK..',
            '.CCAAAWKAAAKLB..', 'CCCCAAKKAAALLBB.', '.CCAAAAAALKLLBB.', '..KLKAALKLLLDBB.',
            '..LLLLKLLLLLBBD.', '...LLDLLLLBBBD..', '....BBBBBBBDD...', '......DDDD......'
        ], {0: '.........LLLL...', 1: '.......LLLLLLL..', 2: '.....LLLLDLLLLL.', 3: '....LLLLLLLLLLB.', 4: '...LDLKLLKLLLBB.', 5: '...KLKKKKKKLKB..', 6: '..KKAAAAAAKKBK..', 7: '..KAAAAAAAAKKB..', 8: '.CCAAAKKAAAKLB..', 9: 'CC..AAKKAAALLBB.', 10: '.CC.AAAAALKLLBB.'}],
        yolk: [['A.AA', 'AALL', '.ALW', 'ALBB', 'ABBB', 'AADB', '.AAA', '.A..'], {0: '.A.A', 1: '.ALL', 2: 'AALW', 5: '.ADB', 6: 'AAAA', 7: '...A'}],
        portrait: [[ // a sitter in a wig and a ruff, eyes shut: it has been a long sitting
            'LLLLLLLLLL', 'LBBBBBBBBB', 'LBDDDDDDDD', 'LBDEEEEECC', 'LBDEEECCCC', 'LBDEECCCCC', 'LBDEECCAAA', 'LBDEECKKAA', 'LBDEECAAAA',
            'LBDEECAKKA', 'LBDEECAAAC', 'LBDEEWCCCA', 'LBDEWWWAAK', 'LBDWWKWWWW', 'LBDDDDDDDD', 'LBBBBBBBBB', 'DDDDDDDDDD', 'DDDDDDDDDD'
        ]]
    };
    const CAST = {grunt: 'tube', wing: 'paintbrush', heavy: 'rinsejar', captor: 'palette', courier: 'eraser', splitter: 'eggs', mote: 'yolk', dancer: 'tube party', drifter: 'paintbrush dusk', rock: 'portrait'};
    const FPS = {tube: 3, paintbrush: 8, rinsejar: 2, palette: 2, eraser: 3, eggs: 2, yolk: 4};

    /* Two pictures. Each point belongs to a field: its number, and so its color, 1 to 9. */
    const DIGITS = [0, 0x2c97, 0x73e7, 0x73cf, 0x5bc9, 0x79cf, 0x79ef, 0x7292, 0x7bef, 0x7bcf]; // 3 x 5 bits, first bit left above
    function sky({w, h, ramp, clamp, wave, BAYER, random}, seed) {
        const {abs, floor, hypot, sin} = Math, pal = new Uint32Array(256), next = random(seed), fields = [new Uint8Array(w * h), new Uint8Array(w * h)], marks = [new Uint8Array(w * h), new Uint8Array(w * h)], shade = [new Uint8Array(w * h), new Uint8Array(w * h)], rag = new Int8Array(4096);
        ramp(pal, 0, 8, ['#12131c', '#181a26', '#1e2130']); ramp(pal, 8, 8, ['#2c3248', '#4c5678'], 0.07);
        [['#14284c', '#2c5890', '#4c84b8'], ['#5c3414', '#a06824', '#c89838'], ['#143424', '#286848', '#4c9468'], ['#0c3438', '#187078', '#38a0a0'], ['#481420', '#983038', '#c85850'], ['#2c1840', '#5c3880', '#8c60b0'], ['#40301c', '#7c5c3c', '#a88460'], ['#583c30', '#a87858', '#d0a880'], ['#101018', '#242434', '#3c3c50']].forEach((list, i) => ramp(pal, 16 + i * 8, 8, list, 0.072));
        for (let i = 0; i < 4096; i++) rag[i] = floor(next() * 7) - 3;
        /* Outside: hills, a lake, a red house, and a painter at an easel, who paints a small ship. */
        const outside = (x, y) => {
            const dx = x - 118, dy = y - 176; // the painter
            if (hypot(dx / 7, (y - 158) / 8) < 1 && y > 154) return 8; if (abs(dx) < 15 && abs(y - 153) < 2 || abs(dx) < 7 && y > 144 && y < 153) return 2; if (y > 164 && y < 214 && abs(dx) < 9 + (y - 164) * .14) return 5; if (y >= 214 && y < 232 && (abs(dx - 5) < 3 || abs(dx + 5) < 3)) return 9; if (dy > -6 && dy < 1 && dx < -6 && dx > -26) return 5;
            const ex = x - 72; if (abs(ex) < 21 && y > 140 && y < 192) { if (abs(ex) > 19 || y < 142 || y > 190) return 7; const s = y - 156; return s > 0 && s < 18 && abs(ex) < s * .45 && s < 18 - abs(ex) * .1 ? 4 : 8; } if (y >= 192 && y < 236 && abs(abs(ex) - 4 - (y - 192) * .32) < 2) return 7;
            if (hypot(x - 38, y - 44) < 17) return 2; for (const [cx, cy, r] of [[120, 38, 13], [136, 32, 16], [152, 40, 12], [70, 76, 9], [84, 72, 12]]) if (hypot(x - cx, (y - cy) * 1.5) < r) return 8;
            const far = 112 + 11 * sin(x * .045 + 1), near = 142 + 9 * sin(x * .032 + 3), shore = 196 + 5 * sin(x * .06);
            if (x > 18 && x < 46 && y > 118 && y < 142) return x > 28 && x < 35 && y > 130 ? 9 : 5; if (y > 104 && y <= 118 && abs(x - 32) < (y - 104) * 1.3) return 6;
            if (y < far) return y < 62 + 6 * sin(x * .07) ? 1 : 4; if (y < near) return 6; if (y < shore) return x < 100 + 20 * sin(y * .1) ? 4 : 3; return y > 236 + 6 * sin(x * .1) ? 7 : 3;
        };
        /* Inside: a portrait. Somebody important, who has been waiting for their eyes. */
        const portrait = (x, y) => {
            const ax = abs(x - 90), dx = x - 90; if (x < 9 || x > 170 || y < 12 || y > 257) return 2; if (x < 14 || x > 165 || y < 17 || y > 252) return 7;
            if (hypot((ax - 17) / 9, (y - 112) / 5) < 1) return hypot(ax - 17, y - 112) < 4 ? 9 : 8; if (ax < 26 && abs(y - 151 - ax * ax * .012) < 2.5) return 5; if (abs(dx - 2) < 5 && y > 114 && y < 135) return 7;
            const face = hypot(dx / 37, (y - 118) / 50); if (y < 82 + ax * .1 && y > 62 && ax < 62 - (y - 62) * .3) return 6; if (y > 32 && y <= 62 && ax < 34 - (62 - y) * .12) return y > 54 ? 5 : 6; if (face < 1) return y > 100 && y < 104 && ax > 7 && ax < 27 ? 9 : 8;
            if (y < 168 && y > 80 && ax < 47 + 4 * sin(y * .3)) return 2; if (y > 160 && y < 186 && ax < 34 - (y - 160) * .4 + 4 * sin(ax * .8)) return 1; if (y > 164 && ax < 46 + (y - 164) * .55) { if (hypot((x - 116) / 13, (y - 214) / 13) < 1) return hypot(x - 116, y - 214) < 5 ? 5 : 2; return ax < 3 ? 2 : 9; }
            return x < 48 + 6 * sin(y * .05) || x > 140 + 6 * sin(y * .05 + 1) ? 5 : (floor(x / 18) + floor(y / 24)) & 1 ? 3 : 4;
        };
        [outside, portrait].forEach((field, p) => {
            const f = fields[p], m = marks[p]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { f[y * w + x] = field(x, y); shade[p][y * w + x] = clamp(floor(3.4 + 1.6 * sin(x * .21 + sin(y * .13) * 2 + f[y * w + x]) + 1.4 * sin(y * .55 + x * .08) + next() * 1.4), 0, 7); }
            for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) if (f[y * w + x] !== f[y * w + x + 1] || f[y * w + x] !== f[(y + 1) * w + x]) m[y * w + x] = 14;
            /* The numbers, where there is room for one. */
            const put = []; for (let y = 8; y < h - 8; y += 3) for (let x = 8; x < w - 8; x += 3) { const n = f[y * w + x]; let room = true; for (let b = -4; b <= 4 && room; b++) for (let a = -3; a <= 3; a++) if (f[(y + b) * w + x + a] !== n) { room = false; break; } if (!room || put.some(q => abs(q[0] - x) < 26 && abs(q[1] - y) < 22 && (q[2] === n || hypot(q[0] - x, q[1] - y) < 11))) continue; put.push([x, y, n]); for (let i = 0; i < 15; i++) if (DIGITS[n] >> 14 - i & 1) m[(y - 2 + floor(i / 3)) * w + x - 1 + i % 3] = 12; }
        });
        return {pal, paint(ix, t, live) {
            const k = live.view.k3, p = k && k.picture ? 1 : 0, f = fields[p], m = marks[p], s = shade[p], done = k && k.done, look = p ? clamp(floor((live.ship - .5) * 9), -4, 4) : 0, wide = floor(live.open * 2);
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                const j = rag[(y >> 1 & 63) << 6 | x & 63], c = done ? done[clamp(floor((y + j) / 6), 0, 44) * 30 + clamp(floor((x + rag[(x >> 1 & 63) << 6 | y & 63]) / 6), 0, 29)] : 0;
                if (!c) { ix[i] = m[i] || 2 + (BAYER[(y & 3) << 2 | x & 3] + wide * 4 >> 3) + ((x * 7 ^ y * 13) % 11 === 0 ? 2 : 0); continue; }
                let n = f[i]; if (p && y > 105 && y < 119 && (n === 9 || n === 8)) { const ax = abs(x - 90) - 17; if (hypot(ax / 9, (y - 112) / 5) < 1) n = hypot(x - look - (x < 90 ? 73 : 107), y - 112) < 4 ? 9 : 8; }
                ix[i] = 16 + (n - 1) * 8 + clamp(s[i] - (m[i] > 13 ? 2 : 0), 0, 7);
            }
        }};
    }
    return {'paint-art': true, PALETTES, SPRITES, CAST, FPS, sky};
});

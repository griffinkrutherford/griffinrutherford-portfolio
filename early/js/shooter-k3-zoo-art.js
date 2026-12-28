/*
 * The Zoo, Closed: its creatures and its sky, drawn by hand for this site. The visitors are animals on a day out; what is kept
 * in the cages behind them are living rooms. Same notation as shooter-enemies.js: rows are the left half of a picture.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK3.add('k3a', make());
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        sunpenguin: {L: '#fff6e4', B: '#4c78b8', D: '#2c4478', K: '#0a1220', W: '#ffffff', A: '#ffd45c', C: '#ff8a4a', E: '#ffffff'},
        tourist: {L: '#ffb0a0', B: '#e8503c', D: '#8c2438', K: '#200a14', W: '#ffffff', A: '#58c8a0', C: '#ffd45c', E: '#7088a0'},
        hippo: {L: '#d8c0e8', B: '#9c80b8', D: '#5c4880', K: '#180e28', W: '#ffffff', A: '#ff7060', C: '#ffd45c', E: '#ffffff'},
        gentleman: {L: '#d0e0e4', B: '#88a4b0', D: '#4c6474', K: '#0c1620', W: '#fffaf0', A: '#405070', C: '#ff8aa0', E: '#ffffff'},
        cornet: {L: '#ffffff', B: '#e8a858', D: '#a86830', K: '#28140a', W: '#ffffff', A: '#90e8d0', C: '#ff5c60', E: '#ffd0dc'},
        lookouts: {L: '#ffe0a8', B: '#d0985c', D: '#8a5838', K: '#24140c', W: '#ffffff', A: '#ffd45c', C: '#58c8a0', E: '#fff0d0'},
        lookout: {L: '#ffe0a8', B: '#d0985c', D: '#8a5838', K: '#24140c', W: '#ffffff', A: '#ffd45c', C: '#58c8a0', E: '#fff0d0'},
        bin: {L: '#90b8a0', B: '#4c8068', D: '#2c5048', K: '#08140f', W: '#ffffff', A: '#ffe8a0', C: '#ff8a4a', E: '#fffaf0'}
    };
    const SPRITES = {
        sunpenguin: [[
            '......AA', '.....AAA', '.....CCC', '.AAAAAAA', '...BBBBB', '..BBLLLB', '..BLWKLL', '..BLLLCC',
            '..BBLLLC', '.BBLLLLL', 'BBBLLLLL', 'B.BLLLLL', '..BLLLLL', '..DBLLLL', '...DDDDD', '...CC...'
        ], {9: '..BLLLLL', 10: '.BBLLLLL', 11: 'BBBLLLLL', 12: 'B.BLLLLL', 15: '..CC....'}],
        tourist: [[
            '......BB', '....LBBB', '....LWWB', '....LWKB', 'L...BBCC', 'BL..BBCC', 'BBLLBBBC', 'ABBBDKKK',
            'AABDKEEE', '.AADKEWW', '..ADKEEE', '...CDKKK', '....CDBB', '.....DDB', '......AC', '......AC'
        ], {4: '....BBCC', 5: '....BBCC', 6: '..LLBBBC', 7: '.BBBDKKK', 8: 'BBBDKEEE', 9: 'BAADKEEE', 10: 'AAADKEEE', 11: 'A.CDDKKK'},
        {4: '....BBCC', 5: '....BBCC', 6: '...LBBBC', 7: '..BBDKKK', 8: '..BDKEEE', 9: '.BBDKEWW', 10: '.BADKEEE', 11: 'BAADDKKK', 12: 'BA..CDBB', 13: 'A....DDB'}],
        hippo: [[
            '..LL....', '.LBBL..L', '.LBCBLLL', '..LBBBBB', '.LBBBBBB', '.LWWBBBB', '.LWKBBBB', '.LBBBBBB',
            'LLLLLLLL', 'LBBBBBBB', 'LBKKBBBB', 'LBBBBBBB', 'DBBWWBBB', '.DDDDDDD', '...AA.AC', '...AAAAC'
        ], {5: '.LBBBBBB', 6: '.LKKBBBB', 11: 'LBKKKKKK', 12: 'DBWWKKKK'}],
        gentleman: [[
            '.....AAA', '.....AAA', '.....CCC', '...AAAAA', 'LLL.LBBB', 'LBBLBBBB', 'LBCBLWWB', 'LBCBLWKB',
            'LBCBBBBB', 'LBBBDBLL', '.DBBDWBL', '..DD.WDD', '......BL', '......DD', '......BL', '......DL'
        ], {4: '.LL.LBBB', 5: '.LBLBBBB', 6: '.LCBLWWB', 7: '.LCBLWKB', 8: '.LCBBBBB', 9: '.LBBDBLL', 10: '..BBDWBL', 11: '...D.WDD', 14: '.....BLL', 15: '.....DDL'}],
        cornet: [[
            '..........B.....', '.........BD.....', '........DBB.....', '.......BBDB.....',
            '.......DBBDB....', '......BBDBBD....', '.....BDBBDBBD...', '....DBBDBBDBD...',
            '...LLLEEEEEDDE..', '..LLKKKEKKKEEE..', '..LEEWKEEWKEEAA.', '.LEEEEEEEEEEEAA.',
            '.AAEECCCCEEEEEA.', 'AAAAECEEECEEEEEA', 'AAAEEEAAAEEAAEEE', '.AA...AA...AA...'
        ], {0: '................', 1: '.........B......', 2: '........BD......', 3: '.......DBB......', 4: '......BBDB......', 5: '......DBBDB.....', 10: '..LEKWEEKWEEEAA.', 15: 'AA...AAA..AA....'}],
        lookouts: [[
            '...LLL..', '..LBBBL.', '.LKKBKKL', '.LKWBWKL', '.LBBKBBL', '..LBBBL.', '...LBL..', '..LBBBL.',
            '.LBEEEBL', '.LBEEEBB', '.DBEEEBB', '.DBEEEBD', '..DBBBD.', '..DB.BD.', '..DD.DD.', '.DDD.DDD'
        ], {0: '........', 1: '...LLL..', 2: '..LBBBL.', 3: '.LKKBKKL', 4: '.LKWBWKL', 5: '.LBBKBBL', 6: '..LBBBL.'}],
        lookout: [['.LLL', 'LBBB', 'LKKB', 'LKWB', 'LBBB', '.LBK', '..LB', '..DD'], {0: '....', 1: '.LLL', 2: 'LBBB', 3: 'LKKB', 4: 'LKWB', 5: 'LBBK', 6: '.DBB'}],
        bin: [[
            '....DDDDDD', '..LLLLLLLL', '.LBBBBBBBB', '.LKKKKKKKK', '.LKWKKKKKK', '.DDDDDDDDD', '..LBBBBBBB', '..LBAAAAAA', '..LBAEEEEE',
            '..LBAEKEEE', '..LBAEEEKK', '..LBAAAAAA', '..LBBBBBBB', '..LBDBBDBB', '..LBDBBDBB', '..LBDBBDBB', '..DBBBBBBB', '..DDDDDDDD'
        ]]
    };
    const CAST = {grunt: 'sunpenguin', wing: 'tourist', heavy: 'hippo', captor: 'gentleman', courier: 'cornet', splitter: 'lookouts', mote: 'lookout', dancer: 'sunpenguin party', drifter: 'tourist dusk', rock: 'bin'};
    const FPS = {sunpenguin: 4, tourist: 7, hippo: 2, gentleman: 3, cornet: 2, lookouts: 2, lookout: 3};

    /* Rows of cages along a path, seen at night. In each one a room, and in the room somebody with their back to us. */
    function sky({w, h, ramp, clamp, wave, BAYER, random}, seed) {
        const {abs, floor, hypot, max} = Math, pal = new Uint32Array(256), next = random(seed), TW = 91, TH = 96, ALL = 4, rooms = new Uint8Array(TW * TH * ALL), grass = new Uint8Array(1024);
        ramp(pal, 0, 16, ['#04100c', '#0a2018', '#143828', '#1e5038']); // the path and the grass
        ramp(pal, 16, 32, ['#0a0806', '#241810', '#4a3018', '#745022', '#966e30'], 0.066); // lamplight
        ramp(pal, 48, 16, ['#081018', '#142838', '#285468', '#4890a0'], 0.066); // the television
        ramp(pal, 64, 8, ['#020605', '#07120f', '#12241e']); ramp(pal, 72, 8, ['#1c3830', '#4c7868'], 0.068); // iron
        ramp(pal, 80, 16, ['#1c0c10', '#4c2028', '#803840', '#a85c50'], 0.068); ramp(pal, 96, 8, ['#604838', '#d8b890'], 0.112);
        for (let i = 0; i < 1024; i++) grass[i] = floor(next() * 5);
        for (let r = 0; r < ALL; r++) for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
            const at = (r * TH + y) * TW + x, u = x - 45 + .5, ground = 58; let c = 0;
            const inside = x > 6 && x < 83 && y > 8 && y < 76;
            if (inside) {
                const lamp = [20, 66, 24, 62][r], glow = clamp(1 - hypot((x - lamp) / 52, (y - 30) / 46), 0, 1);
                c = y < ground ? 17 + glow * 19 + ((x + r * 5) % 10 < 2 ? 3 : 0) : 18 + glow * 13 + ((y - ground) % 5 === 0 ? -2 : 0) + ((x + (y - ground) * (u > 0 ? 1 : -1)) % 13 === 0 ? -2 : 0);
                if (y === ground) c = 17;
                /* A picture on the wall: of a cage. */
                const px = abs(x - (r & 1 ? 26 : 62)), py = abs(y - 26); if (px < 8 && py < 7) c = px > 6 || py > 5 ? 22 : x % 3 === 0 ? 18 : 32;
                /* The lamp. */
                if (abs(x - lamp) < 1 && y > 30 && y < 66) c = 19; if (y > 21 && y < 32 && abs(x - lamp) < 3 + (y - 21) * .55) c = 45; if (y > 64 && y < 67 && abs(x - lamp) < 6) c = 19;
                if (r === 0 || r === 3) { // an armchair from behind, a head over it, and what the head is looking at
                    const cx = r ? 34 : 54, d = abs(x - cx); if (d < 11 && y > 34 && y < 47) c = 49 + (d > 9 || y < 36 ? 0 : 7);
                    const head = hypot((x - cx) / 5.4, (y - 46) / 6.4), back = max(d / 15, abs(y - 61) / 13); if (d < 9 && y > 50 && y < 60) c = 83; if (head < 1) c = y < 48 ? 18 + (head > .7 ? 3 : 0) : 97;
                    if (back < 1 && !(d > 11 && y < 53)) c = 84 + (1 - back) * 9 + (d < 1 ? -2 : 0);
                }
                if (r === 1) { // a table for one, laid for two
                    if (y > 50 && y < 54 && abs(x - 42) < 24) c = 92; if (y >= 54 && y < 70 && (abs(x - 22) < 2 || abs(x - 62) < 2)) c = 82; const head = hypot((x - 40) / 5.4, (y - 38) / 6.4); if (abs(x - 40) < 9 - max(0, 46 - y) && y > 42 && y < 68) c = 52 + (x - 31) * .2; if (head < 1) c = y < 40 ? 19 : 97;
                    if (y > 46 && y < 51 && (abs(x - 24) < 3 || abs(x - 57) < 3)) c = 100;
                }
                if (r === 2) { // in the bath, with the hat still on
                    const d = abs(x - 52); if (y > 50 && y < 70 && d < 24 - max(0, y - 62)) c = 98 - (y > 60 ? 1 : 0); if (y > 50 && y < 53 && d < 25) c = 101; const head = hypot((x - 58) / 5.4, (y - 43) / 6.4); if (head < 1) c = 97; if (y > 35 && y < 39 && abs(x - 58) < 9 || y > 29 && y < 37 && abs(x - 58) < 5) c = 86;
                }
            }
            /* Iron in front of it, a roof, and a sign that says what it is. */
            if (x > 4 && x < 85 && y > 5 && y < 79) { if ((x - 5) % 11 < 2) c = (x - 5) % 11 ? 66 : 74; if (y < 10 || y > 74) c = y === 6 || y === 75 ? 75 : 67; }
            if (y < 7 && y > 0 && abs(u) < 34 + y) c = y === 1 ? 74 : 66;
            if (y > 79 && y < 88 && abs(u) < 17) c = y === 80 || y === 87 || abs(u) > 16 ? 21 : (y === 83 || y === 85) && abs(u) < 12 && x % 7 ? 19 : 30;
            rooms[at] = c;
        }
        const order = Array.from({length: 24}, () => floor(next() * ALL));
        return {pal, paint(ix, t, live) {
            const near = floor(live.s * .55), base = 1 << 20, side = floor(5 * wave(t * .021) + clamp((.5 - live.ship) * 8, -4, 4)), flick = live.move ? floor(1.6 * wave(t * .31) * wave(t * .173) + .5) : 0, open = floor(live.open * 3);
            for (let y = 0, i = 0; y < h; y++) {
                const row = y - near + base, n = floor(row / TH), v = row - n * TH, by = (y & 3) << 2, shift = (n & 1) * 45 + side + 182;
                for (let x = 0; x < w; x++, i++) {
                    const xx = x + shift, k = floor(xx / TW), u = xx - k * TW, room = order[(n * 5 + k * 7) % 24]; let c = rooms[(room * TH + v) * TW + u];
                    if (!c) c = 3 + grass[(row & 31) << 5 | xx & 31] + (v > 88 || v < 1 ? 2 : 0) + (BAYER[by | x & 3] >> 3);
                    else if (c > 15 && c < 48) c = clamp(c + (BAYER[by | x & 3] < open * 3 ? 1 : 0), 16, 47); else if (c > 47 && c < 64) c = clamp(c + flick, 48, 63);
                    ix[i] = c;
                }
            }
        }};
    }
    return {'zoo-art': true, PALETTES, SPRITES, CAST, FPS, sky};
});

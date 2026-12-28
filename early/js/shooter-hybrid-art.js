/*
 * The ships of your own fleet in Kaleidovoid. Each is built like the ship you fly, of the same pale glass with the same long blue canopy and a
 * burning engine, and carries the character of the one you freed: the arms of the starfish, the claws of the crab, the pages of the book.
 * One made of two carries both. Nobody here has eyes: the canopy is always long and narrow, never a disc.
 * Pure data and small functions, drawn on the board of shooter-fleet-art.js with the same poses (see there). Letters: 1 to 4 and 5 to 8 are
 * the two colors of the ship, W L S D V the glass of your fleet from light to dark, C c n the canopy, Y O what burns.
 * Those that are not here yet keep their picture in shooter-fleet-art.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-fleet-art.js')); else root.ShooterHybridArt = make(root.ShooterFleetArt);
})(typeof self !== 'undefined' ? self : this, function (Fleet) {
    'use strict';

    const {R, ALWAYS} = Fleet, {abs, hypot, atan2, floor, round, sin, cos, min, max, PI} = Math, TAU = PI * 2;
    const GLASS = {...ALWAYS, L: '#dfe9ff', S: '#9db4e8', D: '#4a5a9a', V: '#b48cff'};
    const ink = (one, two = one) => { const p = {...GLASS}; one.split(' ').forEach((c, i) => { p[i + 1] = '#' + c; }); two.split(' ').forEach((c, i) => { p[i + 5] = '#' + c; }); return p; };
    const wave = f => [0, 1, 0, -1][f], beat = f => [0, 1, 2, 1][f];
    /* A piece on the right and its mirror image, turned round 0, 0: `rule` is asked about the unturned place. */
    const turned = (b, x0, y0, angle, rule) => { const c = cos(angle), s = sin(angle); b.where((x, y) => { const dx = abs(x) - x0, dy = y - y0; return rule(dx * c + dy * s, dy * c - dx * s); }); };

    const SHIPS = {
        /* A needle of glass in five arms: two carry the guns, two the engines. */
        star: {ink: ink('ffe0ea ff8ab0 e04a80 8a1c50'), draw(b, {f, fire}) {
            const up = f === 1 ? -1 : 0, wide = f === 3 ? 1 : 0;
            b.pair('.....1|...112|.11221|12322.|2233..|33....', 2, -5 + up); if (fire) b.pair('W|Y', 7, -7 + up);
            b.pair('12...|1232.|.2322|..232|..233|...23', 1 + wide, 0); b.flame(5 + wide, 6, f);
            b.half('..W|..W|..W|.LC|.LC|LcC|LcC|Lcn|Scn|SSn|2SV|22S|.2S|.33|..3', -12); if (fire) b.put(0, -13, 'Y');
        }},
        /* Two great pincers on short arms, and a carapace between them. The legs are its fins. */
        crab: {ink: ink('ffd8a8 ff8a4a d04028 701828'), draw(b, {f, fire, work}) {
            const shut = fire || work || f === 2, low = f & 1;
            b.pair(shut ? '.1.1.|12.12|12.22|.1222|.1223|..23.|.23..|223..' : '1...1|12..2|12..2|122.2|.1222|..23.|.23..|223..', 4, -11 + low);
            b.pair('3...|.33.|...3', 6, 1 + (f === 1)); b.pair('4..|.4.|..4', 5, 4 - (f === 3));
            b.half('...11LS|.1122LS|112222S|1222332|1233333|.233443|..344.3|...4..4', -3);
            b.half('.W|.W|.C|LC|LC|Lc|Lc|Sc|Sn|.n', -11); b.pair('1', 3, -1); b.pair('W', 5, -1); b.flame(3, 5, f, 0); if (fire) b.pair('Y|W', 6, -13 + low);
        }},
        /* An open book is its wing. The pages turn in the wind, and the ribbon flies behind. */
        book: {ink: ink('ffc0b0 f0584a a82840 5a1430', 'fffdf0 e8d0a0 b08850 ffffff'), draw(b, {f, fire, work}) {
            const up = work ? -1 : 0, r = wave(f), leaf = [0, 3, 5, 7][f];
            b.pair('1.......|221.....|55221...|5555221.|55555522|77755552|55577752|55555573|77755553|55577753|33355573|..333333|.....333', 2, -5 + up);
            if (leaf) b.pair(['55|.57|.57|.57|.57|.57|.7', '.5|55|57|57|57|57|7', '5|5|5|5|5|5|7'][f - 1], leaf, [-4, -4, -2][f - 1] + up);
            b.half('..W|..W|.LC|.LC|.Lc|LLc|LSc|LSn|SSS|SSS|SVS|DSS|DDS|.DD', -12); b.flame(3, 7, f);
            b.at('2|2|2', 0, 3); b.at('3|2', r, 6); b.at('1', r - (f === 2), 8); if (fire) b.pair('W|Y', 9, -3);
        }},
        /* Four sails of colored glass, the lower two drawn out into tails. */
        moth: {ink: ink('fff0c0 ffa84a d8602c 6a2c18', 'd8fff6 5af0d8 2a8a90 ffffff'), draw(b, {f, fire, work}) {
            const n = work ? 0 : beat(f);
            b.pair(['.....111|...11221|..126621|.1266721|12667221|2677221.|2222233.|.33333..', '....111|..11221|.126621|1266721|2677221|222223.|.3333..', '...11|.1221|12621|26721|2722.|2223.|.33..'][n], 2, -8 + n);
            b.pair(['1222..|126221|.27622|..2723|...223|....23|....2.|....3.', '1222.|12622|.2762|..223|...23|...2.|...3.', '122.|1262|.272|..23|..2.|..3.'][n], 1, 1);
            b.half('...W|...W|...W|..LC|..LC|..LC|..Lc|.LSc|.LSn|..SS|..SV|..DS|..DD|...D|...D', -12); b.flame(0, 3, f); if (fire) { b.put(0, -13, 'Y'); b.pair('W', 9 - n, -9 + n); }
        }},
        /* It hangs from its yoke, and the great bell is what it burns through. */
        bell: {ink: ink('fff4c0 f0c860 b88a30 6a4a18', 'c8e8ff 8ab0f0 4a64b0 2a3a78'), draw(b, {f, fire, work}) {
            const go = work ? 3 : wave(f);
            b.half('4', 7); b.at('S|S|L', go, 6); b.flame(go, 9, f, 1);
            b.pair('1|1|2|2|2|2|3', 9, -4); b.pair('L|W', 9, -6);
            b.half('.........W|.........W|........LC|........LC|.......LcC|.......Lcc|......1Lcn|.....12Lcn|.....12Scn|....1W2SSn|....1W23SV|....1W23SV|....11223SD|...112223SD|...1122233D|..11222333D|.112222333D|1122223333D|2333333444D|.4444444444', -13);
            if (fire) b.pair('Y', 9, -7); if (work) { b.pair('Y', 10, 7); b.pair('W', 9, 8); }
        }},
        /* A hoop round the engine, open in front and behind. Its light runs round and round. */
        ring: {ink: ink('ffe0f4 ff9ad4 c05a9c 6a2458', 'ffffff fff0a0 ffd93d e89020'), draw(b, {f, fire, work}) {
            const spin = f * PI / 6;
            b.where((x, y) => { const r = hypot(x, y - 3); if (r > 9.6 || r < 6.9 || abs(x) < 6) return ''; const t = -x * .6 - y + 3, band = ((atan2(y - 3, x) + spin + TAU) % (TAU / 3)) < .5; return band ? work ? '6' : 'W' : t > 5 ? '1' : t > -2 ? '2' : t > -7 ? '3' : '4'; });
            b.pair('LLL...|SSLLLL|DDSSSS|..DDDD', 2, 1);
            b.half('...W|...W|...W|..LC|..LC|..LC|..Lc|.LLc|.LSc|.LSc|.LSn|LLSn|LSSS|LSVS|SSVS|SDDS|.DDD|..5D', -13); b.flame(0, 5, work ? 2 : f, 1); b.pair('O', 1, 4);
            if (fire || work) b.pair('W', 9, -6); if (fire) b.put(0, -14, 'Y');
        }},

        /* Four arms with a claw at each end turn round the hull. */
        'star+crab': {ink: ink('ffe3ee ff7fae d23a7c 7a1c52', 'fff0b8 ffb84a e0702a 8a3418'), draw(b, {f, fire}) {
            const turn = f * PI / 8 + .1;
            b.where((x, y) => {
                y -= 1; const r = hypot(x, y); if (r < 2 || r > 11.6) return '';
                const k = (atan2(y, x) - turn + r * .13 + TAU * 2) % (PI / 2) / (r < 5 ? 1 : r > 7.6 ? .9 : .7); if (k > 1) return '';
                if (r > 8.4 && k > .36 && k < .62) return ''; // the two halves of the claw
                return r > 10.6 && fire ? 'W' : String((k < .2 ? 1 : k < .55 ? 2 : k < .8 ? 3 : 4) + (r > 7 ? 4 : 0));
            });
            b.half('..W|..W|..W|.LC|.LC|.LC|.Lc|LLc|LSc|LSc|LSc|LSn|LSn|SSS|SVS|SDS|.DS|.DD|..D', -14); b.flame(0, 5, f); if (fire) b.put(0, -15, 'Y');
        }},
        /* Its covers are the wings, and towers of paper spring up from the fold. */
        'star+book': {ink: ink('fffdf0 f2ddb0 c89a68 7a4a3a', 'ffb0a0 ea4862 9a2048 5a1236'), draw(b, {f, fire, work}) {
            const go = fire || work, up = go ? -2 : f === 1 ? -1 : 0, late = go ? -3 : f === 2 ? -1 : 0;
            b.pair('6.|67|1.|12|12|12|n2|12|12|12|12', 5, -10 + up); b.pair('6.|67|1.|12|n2|12|12|12', 10, -5 + late);
            b.pair('55........|1155......|111155....|2211115555|2222111111|3322222111|6633332222|.666663333|...6666666|......6666|........77', 2, -1);
            b.half('..W|..W|..W|.LC|.LC|.LC|.Lc|.Lc|.Lc|.Sc|.Sn|.Sn|LSn|LSS|SSS|SVS|SDS|SDS|.DD|.DD|..D', -14); b.flame(4, 6, f); b.flame(0, 7, f, 1); if (fire) b.pair('W', 5, -13);
        }},
        /* Wings like the points of a star, and three tails that burn. */
        'star+moth': {ink: ink('ffffff c4d4ff 6a86e0 2c3a8a', 'ffe9a0 ff7fc0 c0308a 5a1458'), draw(b, {f, fire, work}) {
            const n = beat(f), go = work ? 1 : 0;
            b.pair(['........5|......556|....55666|..5562266|55622366.|6622366..|66666....|.777.....', '.......5|.....556|...55666|.5562266|5622366.|662366..|6666....|.77.....', '......5|....556|..55666|5562266|622366.|66366..|666....|.7.....'][n], 2, -5 + (n >> 1));
            b.pair('66...|6766.|.6276|..676|...66|...67', 1, 2); 
            const spark = fire || work ? '..W..|.YWY.|WWWWW|.YWY.|..W..' : f & 1 ? '..Y..|..W..|YWWWY|..W..|..Y..' : '.O.O.|OYWYO|.WWW.|OYWYO|.O.O.';
            b.pair(spark, 5 + go, 7); b.at(spark, -2, 8 + go);
            b.half('...W|...W|...W|..LC|..LC|..LC|..Lc|.LLc|.LSc|.LSn|.SSn|..SS|..SV|..DS|..DD|...D|...5|...6|...6', -14);
        }},
        /* A crescent of brass. The chimes hang from it, and it burns through a bell. */
        'star+bell': {ink: ink('fff3b0 f0c04a b87820 6a3c14', 'ffffff b8ecf0 5aa8c0 2a5478'), draw(b, {f, fire, work}) {
            const go = work ? 2 : wave(f), chime = (x, long, k) => { for (let y = 0; y < long; y++) { const s = round(go * k * y / long); b.pair(y === long - 1 ? '77' : '56', x + s, y - 1); } if (work) b.pair('WW', x + round(go * k), long); };
            chime(9, 11, 1); chime(6, 8, .8); chime(3, 6, .5);
            b.half('1..........|12.........|122........|.122.......|.1222......|.12222....1|..1222211122|..1122222222|...222222222|....33322222|......333333', -9);
            b.pair('.1|12|2.', 9, -11); if (fire) b.pair('W|Y', 10, -13);
            b.half('....W|....W|...LC|...LC|...LC|..LLC|..LSc|..LSc|..LSc|..SSn|..SSn|..SVS|..SDS|...DD|...1|..12|..12|.122|1223|2344'.replace('...1|..12|..12|.122|1223|2344', '..112|..122|.1123|.1223|11223|34444'), -13); b.flame(0, 7, f, 1);
        }},
        /* Its hull is a magnet, and what it draws in first is a star. */
        'star+ring': {ink: ink('ffb0b8 f0405a a81c48 5a1036', 'fffbd0 ffd93d e89020 8a4a14'), draw(b, {f, fire, work}) {
            b.half('.WWW........|.WLS........|.LLS........|1223........|1223........|1223........|1223........|12223.......|12223.......|.12223......|.122223...33|..1222223333|...122222233|....33222222|......333333', -11);
            const y = -10 + (fire ? -2 : wave(f)), star = ['.....5.....|.....5.....|....556....|66555566667|.665556677.|...55667...|...66.77...|..67...77..', '....5......|....55.....|...5566..66|555556667..|.6655667...|...55667...|...67.77...|...7....7..'][f & 1];
            b.at(star, -5, y - 2); if (work) { b.pair('Y..|.W.|..Y', 7, -14); }
            b.half('..W|.LC|.LC|LLC|LSc|LSc|LSc|LSn|SSn|SSS|SVS|SDS|.DD|..D', -4); b.pair('56.|.567|..67|...7', 4, 4); b.flame(5, 4, f); b.flame(0, 10, f);
        }},
        /* It carries a gate on each arm and swings them shut. */
        'crab+book': {ink: ink('d8f0e0 7cc0a8 3c7c78 1c3c4c', 'fff6b0 ffc23a e07820 7a3418'), draw(b, {f, fire, work, rest}) {
            const shut = work ? -2 : rest ? 0 : f === 1 ? -1 : 0, lamp = fire ? 'W' : f === 3 ? '6' : '5';
            b.pair('.....|..333|.3222|33222|.3333', 3, -1); b.pair('22222|33333', 3, 4);
            b.pair(`1.1.1|11111|1${lamp}${lamp}${lamp}2|1${lamp}W${lamp}2|1${lamp}${lamp}${lamp}2|11122|62226|12223|12223|66666|12223|12223|12223|66666|12223|12223|62226|22233|.333.`, 7 + shut, -10); b.flame(9 + shut, 9, f);
            b.half('...W|...W|...W|..LC|..LC|..LC|.LLC|.LSc|.LSc|LLSc|LSSn|LSSn|LSSS|SSVS|SDVS|SDDS|.SDD|..DD', -13); b.pair('5|6|7', 2, -2); b.flame(2, 5, f);
        }},
        /* Four long wings, a tail in joints, and pincers beside the nose. */
        'crab+moth': {ink: ink('d8ffb0 6ae06a 1f9a6a 0f4a4c', 'ffffff a8e8ff 5a9ae8 3a4aa8'), draw(b, {f, fire, work}) {
            const n = beat(f);
            turned(b, 1, -3, -.5 + n * .13, (x, y) => x < 0 || x > 11 || abs(y) > (x > 9 ? 1.1 : 1.9) ? '' : y < -1 ? '5' : x > 8.6 ? '3' : floor(x) % 3 === 2 ? '7' : y > 1 ? '7' : '6');
            turned(b, 1, 0, .5 - n * .13, (x, y) => x < 0 || x > 10 || abs(y) > (x > 8 ? 1.1 : 1.9) ? '' : y < -1 ? '5' : x > 7.6 ? '3' : floor(x) % 3 === 2 ? '7' : y > 1 ? '8' : '6');
            b.pair(fire || work ? '.1.|12.|22.|22.|.3.' : '.11|..12|.122|.22.|.3..', 2, -13); if (fire) b.pair('Y', 2, -14);
            b.half('..W|..W|.LC|.LC|.LC|.Lc|LLc|LSc|LSn|LSn|SSS|.SV|.DS', -11); b.half('12|23|.3|12|23|.3|12|23|.4', 2); b.flame(0, 10, f);
        }},
        /* Two scallops stand open beside the nose. They snap shut, and a brass bell answers. */
        'crab+bell': {ink: ink('ffe0c0 ff8a5a c8402a 6a1828', 'ffe9a0 e8b040 a86a20 5a3010'), draw(b, {f, fire, work}) {
            const open = work || fire ? .5 : .78 + wave(f) * .09, RIBS = 4, WIDE = 1;
            b.where((x, y) => {
                const dx = abs(x) - 1, dy = 5 - y, r = hypot(dx, dy), w = atan2(dx, dy) - open + WIDE / 2; if (w < 0 || w > WIDE) return '';
                const part = w / WIDE * RIBS % 1, rib = floor(w / WIDE * RIBS), far = [13.6, 14.4, 13.4, 11.6][rib] - (abs(part - .5) > .36 ? 1.2 : 0); if (r > far) return '';
                return r > far - 1.2 ? '1' : r > 4 && part > .7 ? '4' : r < 6 ? '3' : part < .3 && r > 8 ? '1' : rib > 2 ? '3' : '2';
            });
            b.half('...W|...W|...W|..LC|..LC|..LC|..LC|.LLc|.LSc|.LSc|.LSn|.SSn|.SVS|.SDS|..DD|..DD', -14); b.half('....5|...56|..556|..566|.5566|.5667|55667|56677|68888', 2); b.flame(0, 11, f, 1); if (work || fire) { b.pair('Y', 3, -14); b.pair('W', 5, -13); b.pair('Y', 10, -10); }
        }}
    };
    return {SHIPS, GLASS};
});

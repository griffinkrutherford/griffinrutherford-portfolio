/*
 * The ships that fly at your side in Kaleidovoid, drawn pixel by pixel. Pure data and small functions; shooter-squad-look.js cuts and
 * places them. A ship is a function that puts its parts on a board for one pose:
 *   f      0 to 3, the beat of its cruise      fire   it is firing      work   its own trait is at work      rest   that has to recharge
 *   sand   how much of the power-up's time is left, 1 to 0
 * A board has its middle at 0, 0. half(): rows of the left half up to and with the middle column. pair(): a piece on the right side and
 * its mirror image. at(): one piece. where(): a rule for every pixel. Afterwards a dark line goes round everything.
 * Every fleet ship has a heart of the same cool light (C, c, n) and an engine (Y, O): so friend and foe never look alike.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterFleetArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const R = 15, SIZE = R * 2 + 1, {abs, hypot, atan2, floor, round, sin, cos, min, max, PI} = Math, TAU = PI * 2;
    const ALWAYS = {W: '#ffffff', C: '#c8fbff', c: '#5ff2ff', n: '#1f8fc4', Y: '#fff2a0', O: '#ff9a3d', K: '#07040f'};
    const ink = (one, two) => { const p = {...ALWAYS}; one.split(' ').forEach((c, i) => { p[i + 1] = '#' + c; }); two.split(' ').forEach((c, i) => { p[i + 5] = '#' + c; }); return p; };

    function board() {
        const cells = new Array(SIZE * SIZE).fill('');
        const put = (x, y, c) => { x = round(x) + R; y = round(y) + R; if (x >= 0 && y >= 0 && x < SIZE && y < SIZE && c && c !== '.') cells[y * SIZE + x] = c === '_' ? '' : c; };
        const at = (rows, x, y) => rows.split('|').forEach((row, j) => [...row].forEach((c, i) => put(x + i, y + j, c)));
        return {
            cells, put, at,
            get: (x, y) => cells[(y + R) * SIZE + x + R] || '',
            half: (rows, y) => rows.split('|').forEach((row, j) => [...row].forEach((c, i) => { const x = row.length - 1 - i; put(-x, y + j, c); put(x, y + j, c); })),
            pair: (rows, x, y) => rows.split('|').forEach((row, j) => [...row].forEach((c, i) => { put(x + i, y + j, c); put(-x - i, y + j, c); })),
            where: rule => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) put(x, y, rule(x, y)); },
            flame: (x, y, f, wide) => { const long = [2, 3, 2, 1][f]; for (const s of x ? [-x, x] : [0]) { put(s, y, 'Y'); if (wide) { put(s - 1, y, 'O'); put(s + 1, y, 'O'); } for (let k = 1; k <= long; k++) put(s, y + k, k < 2 && wide ? 'Y' : 'O'); } }
        };
    }
    const HEART = '.ccc.|cCWCc|cCCcc|ccccn|.cnn.', PEARL = '.cc|cWc|.cn';

    const SHIPS = {
        /* Four curved blades turn round a pilot's eye; each has a muzzle at its tip. */
        'star+crab': {ink: ink('ffe3ee ff7fae d23a7c 7a1c52', 'fff0b8 ffb84a e0702a 8a3418'), draw(b, {f, fire}) {
            const turn = f * PI / 8;
            b.where((x, y) => {
                const r = hypot(x, y); if (r < 3 || r > 10.3) return '';
                let a = (atan2(y, x) - turn + r * .13 + TAU * 2) % (PI / 2); const which = floor(((atan2(y, x) - turn + r * .13 + TAU * 2) % PI) / (PI / 2)), wide = r < 5 ? 1.25 : 1.12 - (r - 5) * .085;
                if (a > wide) return '';
                const k = a / wide, tone = k < .2 ? 0 : k < .5 ? 1 : k < .8 ? 2 : 3;
                return r > 9.2 && k < .45 ? fire ? 'W' : 'Y' : String(tone + 1 + which * 4);
            });
            b.where((x, y) => { const r = hypot(x, y); return r < 1.2 ? 'n' : r < 2.4 ? 'c' : r < 3.7 ? 'W' : r < 4.4 ? 'K' : ''; }); b.put(-1, -1, 'W');
        }},
        /* A paper castle stands up out of an open book; it springs higher to fire. */
        'star+book': {ink: ink('fffdf0 f2ddb0 c89a68 7a4a3a', 'ffb0a0 ea4862 9a2048 5a1236'), draw(b, {f, fire, work}) {
            const up = fire || work ? -2 : f === 1 ? -1 : 0;
            b.half('........6|.......66|........4|......1.1|......112|......12C|......12c|......122|......123|......123|......123|......123', -11 + up);
            b.pair('1.1|112|123|1n3|123|123', 4, -4 + floor(up / 2));
            b.half('11........|.2211.....|1222211...|61222221..|.612222221|.661122223|...6611223|.....66112|.......667', 0); b.flame(0, 9, f);
            b.pair('6|7|8', 9, 2);
        }},
        /* A needle with three fuses that burn. */
        'star+moth': {ink: ink('ffffff c4d4ff 6a86e0 2c3a8a', 'ffe9a0 ff7fc0 c0308a 5a1458'), draw(b, {f, fire}) {
            b.half('...1|...1|...2|..12|..12|..1C|..cC|..cn|..12|.666|.123|.677|.123|1123|1234', -12);
            b.pair('6|66|677|.67|..7', 3, -1);
            const reach = [0, 1, 0, -1][f]; b.pair('.4|4.|4.|.4|..4', 3, 3); b.half('4|4|4|4', 3);
            const star = fire ? '..W..|.WYW.|WYWYW|.WYW.|..W..' : f > 1 ? '..Y..|..W..|YWWWY|..W..|..Y..' : 'O...O|.YWY.|.WWW.|.YWY.|O...O';
            b.pair(star, 5 + reach, 6); b.at(star, -2, 7);
        }},
        /* A brass canopy; the tubes under it swing and ring. */
        'star+bell': {ink: ink('fff3b0 f0c04a b87820 6a3c14', 'ffffff b8ecf0 5aa8c0 2a5478'), draw(b, {f, fire, work}) {
            const sway = [0, 1, 0, -1][f];
            const tube = (x, long, k) => { const go = round(sway * k); b.at(Array.from({length: long}, (_, i) => i === long - 1 ? '78' : i ? '56' : '44').join('|'), x + go, 0); if (work || fire) b.at('WW', x + go, long); };
            tube(-9, 8, 1); tube(8, 8, 1); tube(-6, 11, .6); tube(5, 11, .6);
            b.half('.4|cc|Cc|WC|CC|cn|.4|.4', 0); b.flame(0, 8, f);
            b.half('.........W|.........1|........12|........12|......1122|....112223|..11222333|.112223334|1222233344|4444444444', -10);
            b.pair('1', 3, -3);
        }},
        /* A horseshoe magnet with a star caught between its ends. */
        'star+ring': {ink: ink('ffb0b8 f0405a a81c48 5a1036', 'fffbd0 ffd93d e89020 8a4a14'), draw(b, {f, fire, work}) {
            b.half('.WWW......|.W78......|1222......|1223......|1223......|1223......|1223......|1223......|12223.....|.122223333|.112222233|..11222223|...1122233|.....33344', -7);
            const y = -4 + [0, -1, 0, 1][f] - (fire ? 2 : 0);
            b.at('.....5.....|.....6.....|....566....|55556666666|.566cCc667.|..5cCWCc7..|..56cCc67..|..566.677..|.56.....77.', -5, y - 5);
            if (work) { b.pair('W', 7, -10); b.pair('Y', 8, -11); b.pair('Y', 6, -11); }
            b.flame(5, 6, f);
        }},
        /* A gatehouse: two lantern towers, and the portcullis between them. */
        'crab+book': {ink: ink('d8f0e0 7cc0a8 3c7c78 1c3c4c', 'fff6b0 ffc23a e07820 7a3418'), draw(b, {f, fire, work, rest}) {
            const down = work ? 2 : rest ? -4 : 0;
            for (let k = -3; k <= 3; k += 2) for (let y = -3; y < 7 + down; y++) b.put(k, y, y === 6 + down ? 'W' : '5');
            for (let y = -2; y < 6 + down; y += 3) for (let x = -3; x <= 3; x++) b.put(x, y, x & 1 ? 'W' : '6');
            b.half('1.1.|1111|2223|3344', -7); b.at(PEARL.replace(/\./g, '2'), -1, -6);
            const lamp = fire ? '1.1.1|11112|1WWW3|1WWW3|1WWW3|12223' : f === 3 ? '1.1.1|11112|16663|16563|16663|12223' : '1.1.1|11112|15553|15W53|16563|12223';
            b.pair('..1..|.112.|11222|33344', 4, -13); b.pair(lamp.split('|').slice(1).join('|'), 4, -9); b.pair('12223', 4, -4); b.pair('12233.|12323.|12233.|13233.|12234.|12323.|12233.|112334|122344|333444', 4, -3); b.pair('6|7', 9, 2); b.flame(6, 8, f, 1);
        }},
        /* A long body on four wings of glass. */
        'crab+moth': {ink: ink('d8ffb0 6ae06a 1f9a6a 0f4a4c', 'ffffff a8e8ff 5a9ae8 3a4aa8'), draw(b, {f, fire}) {
            const lift = [0, 1, 2, 1][f];
            b.pair('..........|.....55555.|..55566667.|5566656677.|67776667...', 1, -6 + lift); b.pair('5667777..|.55566667.|...5566667|.....77777', 1, 0 - (lift >> 1));
            b.half('cc.|cCn|Ccn|112|112|122|123|223|.12|.13|.12|.13|.12|.13|.12|.13|.23|..3', -9); b.pair('W', 1, -9);
            if (fire) b.pair('W|Y', 2, -11); else b.pair('3|3', 2, -11);
            b.flame(0, 9, f);
        }},
        /* Two shells on one cord. They snap. */
        'crab+bell': {ink: ink('ffe0c0 ff8a5a c8402a 6a1828', 'ffe9a0 e8b040 a86a20 5a3010'), draw(b, {f, fire, work}) {
            const open = work || fire ? 0 : [2, 3, 2, 1][f];
            const shell = '..1122...|.1222223.|122122233|122123223|212212233|212213233|.21223233|.22123234|..2123234|..2212334|...222334|...222344|....3344.';
            b.pair(shell, 0 + open, -9 + (open >> 1));
            if (open) { b.half('.c|cC|CW|cC|.n', -5); } else { b.pair('Y', 2, -11); b.pair('Y', 4, -12); b.pair('Y', 0, -11); }
            b.half('..555|.5667|56678|56678|.6778|..788', 3); b.pair('6|7|7|67|.7', 4, 6); b.flame(0, 9, f);
        }},
        /* A striped canopy that turns, with a hoop on each side. */
        'crab+ring': {ink: ink('ffffff ffd0e4 ff6aa8 a02a70', 'fff0a0 ffc040 d07a20 6a3414'), draw(b, {f, fire, work}) {
            const out = work || fire ? 2 : 0;
            if (!work) b.pair('.566.|6...7|6...7|6...7|.677.', 6 + out, -1);
            for (let y = 0; y < 7; y++) { b.pair(y & 1 ? '6' : '5', 4, y); }
            b.half('.C|cC|cW|cC|cc|.n|.n', 0);
            for (let y = -9; y <= 0; y++) { const w = y === 0 ? 9 : min(9, floor((y + 10) * 1.05)); for (let x = -w; x <= w; x++) { const k = floor((x / (w + .6) * 4 + 8 + f * .5)) & 1, edge = x > w * .55; if (y === 0 && abs(x + f) % 3 === 1) continue; b.put(x, y, k ? edge ? '4' : '3' : edge ? '2' : '1'); } }
            b.half('.5|56|.6', -12); b.half('5566666|6677777|.888888', 7); b.flame(3, 10, f);
        }},
        /* Folded from one sheet, with one red seal. */
        'book+moth': {ink: ink('ffffff dfe6ff a4b0e0 5a62a8', 'ff9a9a f0344a a01440 500a28'), draw(b, {f, fire, work}) {
            const up = fire || work ? -3 : [0, 1, 2, 1][f];
            b.pair('.........1|........11|.......113|......1133|.....11333|....113332|...1133322|..11333222|.113332224|.133322244|1333222444|33222444..|2224444...', 1, -8 + up);
            b.half('....1|....1|...12|...12|...13|...13|...13|..113|..123|.1123|.1133|11223|11233|.1233|.1234|..234|..334|...34|...34|....4', -12);
            b.pair('4|4|3|3', 1, -11); b.half('.cC|cCW|.cn', -3); b.half('.55|566|567|.77', 2); b.flame(3, 6, f);
        
        }},
        /* A drum with pins that turns past a comb; the key behind winds it. */
        'book+bell': {ink: ink('fff0b0 f0b83a a8701c 5a3410', 'f0d8ff b07ae8 6a3cb0 32185c'), draw(b, {f, fire, work}) {
            b.half('1.1.1.1.1.|2.2.2.2.2.|2222222222|3333333333', fire ? -9 : -8);
            for (let y = -4; y <= 3; y++) for (let x = -8; x <= 8; x++) { const pin = ((x + 40) * 5 + (y + f * 2 + 8) * 3) % 13 === 0; b.put(x, y, pin ? work ? 'W' : '1' : y < -2 ? '5' : y < 1 ? '6' : y < 3 ? '7' : '8'); }
            b.pair('11|22|22|23|23|33|34|44', 8, -4); b.at(HEART, -2, -3);
            b.half('.334|..34|..23|..23', 4); const w = [4, 3, 1, 3][f];
            b.half(w === 4 ? '.112..|1..12.|1...22|2..23.|.233..' : w === 3 ? '.112.|1..12|1..22|2..23|.233.' : '.1|12|12|23|.3', 7); b.flame(6, 4, f);
        }},
        /* A ledger tied with a ribbon. Its gun is the quill. */
        'book+ring': {ink: ink('b8d8ff 4a78e0 2a3c9c 161c50', 'ffe0f0 ff6ab0 b82a7a 5a1048'), draw(b, {f, fire, work}) {
            b.at('.1111111111111|11222222222222|12222225522223|12222225622223|12222225622223|12222225622223|55555555566666|66666666677777|12222225622223|12222225622223|12222226722223|12222226722223|1222222672223W|33333333333WW2|WWWWWWWWWWW222|33333333333334', -9, -7);
            const bow = f & 1; b.at(bow ? '55...66|5.5.6.6|56WC677|5.6c7.7|.6.n.7.' : '.5...6.|5.5.6.6|56WC677|56.c.77|6..n..7', -5, -3); b.at(PEARL, -3, -2);
            const y = fire ? -13 : work ? -9 : -11 + (f === 2); b.at('......W|.....1W|....1W1|...WW1.|...W11.|..W1W..|..W1...|.WW1...|.W1....|.3.....|.3.....|3......|3......', 4, y);
            if (fire) b.at('Y|W', 10, y - 1); b.flame(4, 9, f);
        }},
        /* A lantern. The moth inside is the pilot. */
        'moth+bell': {ink: ink('8a9ad8 4a58a8 2a3070 14163c', 'fffbd0 ffe05a f0a030 a85a1c'), draw(b, {f, fire}) {
            b.half('.111|12..|2...|2...|23..|.233', -15); b.half('....11|..1122|112223|333444', -9);
            for (let y = -5; y <= 5; y++) for (let x = -4; x <= 4; x++) { const r = hypot(x, y - .5); b.put(x, y, r < (fire ? 6 : 3.4) ? '5' : r < 5 ? '6' : '7'); }
            b.half(f & 1 ? '..n4|.cn4|.cCn|..cn|..n4' : 'n..4|cn.4|cCcn|.ccn|n.n4', -2); b.pair('n', 1, -3); b.pair('2|2|2|2|2|2|2|2|2|2|3', 5, -5);
            b.pair(fire ? '....1|...12|..123|.1223|11233|12233|2233.|233..|33...' : '..1|.12|123|123|223|223|233|33.|3..', 6, -5);
            b.half('..112223|.1122333|11222333|33334444', 6); b.pair('3|4', 7, 10); b.flame(3, 10, f);
        }},
        /* The tail is a fan. It opens to fire. */
        'moth+ring': {ink: ink('b0fff0 2ad8c0 1478a8 143a78', 'fff0a0 ffc23a 8a3ce0 3c1478'), draw(b, {f, fire, work}) {
            const open = fire || work, all = open ? [1.95, 1.3, .65, 0] : [[1, .5, 0], [1.08, .54, 0], [1.16, .58, 0], [1.08, .54, 0]][f];
            for (const a of all) for (const s of a ? [-1, 1] : [1]) {
                const ux = sin(a * s), uy = cos(a), long = a > 1.9 ? 9 : 10;
                for (let k = 2; k < long; k += .5) { b.put(ux * k, uy * k, '2'); if (k > 4) b.put(ux * k + uy * s, uy * k - ux * s * s, '3'); }
                b.at('.12.|1563|2673|.33.', round(ux * long) - 2 + (a && s > 0), round(uy * long) - 1);
            }
            b.half('..1|..1|.1C|.cC|.cn|..2|.12|122|122|123|223|233|.33', -11); b.put(0, -14, '5'); b.pair('5', 2, -13); b.pair('2', 1, -12); b.half('6', -13); b.half('6', -12);
            if (open) b.half('Y', -15); b.pair('3|3', 3, -2);
        
        }},
        /* The sand is the time that is left of your power-up. */
        'bell+ring': {ink: ink('fff0b0 f0b84a b07028 5c3418', 'ffffff c8dcff 6a86c8 34407c'), draw(b, {f, fire, rest, sand = .5}) {
            b.half('...11111|.1122223|12222333|33344444', -11); b.half('11222333|.2233334|...33444', 8);
            const wide = y => { const k = abs(y - .5); return k < 1 ? 1 : min(5, floor(k * .95 + .7)); }, top = -1 - round(sand * 6), low = 7 - round((1 - sand) * 6);
            for (let y = -7; y <= 7; y++) { const w = wide(y); for (let x = -w; x <= w; x++) { const full = y < 0 ? y >= top : y > low; b.put(x, y, abs(x) === w ? x < 0 ? '5' : '6' : full ? (x + y + f) % 3 ? '2' : '1' : '8'); } }
            if (sand > 0) for (let y = 0; y <= low; y++) b.put(0, y, (y + f) & 1 ? '1' : '2');
            b.pair('1|2|2|2|2|2|2|2|2|2|2|2|2|2|3', 7, -7); b.pair('5', 3, -6); b.half('..C|.cC|.cn', -13); if (fire) b.half('W', -14); b.flame(5, 11, f);
        
        }},
        /* Two four-pointed stars on one bridge: four guns. */
        'star+star': {ink: ink('fff0f6 ff8ab8 d83a80 7a1450', 'ffffff ffe06a f09a2a 8a4414'), draw(b, {f, fire}) {
            const far = f === 1 || f === 2 ? 1 : 0;
            b.half('...56666|...67777|.....888', 1);
            b.pair('....1....|....1....|....1....|....12...|...112...|...1W2...|.11WW2233|111WW2333|.1122233.|...223...|...223...|....3....|....3....|....3....', 2, -8 - far);
            b.half('..5|.56|.cc|cCW|cCC|ccn|.67|.67|..7', -4); b.pair('6|7', 11, -2 - far); if (fire) { b.pair('W|Y', 6, -11 - far); b.pair('W|Y', 10, -4 - far); } b.flame(3, 4, f); b.flame(0, 5, f);
        
        }},
        /* Four claws on a broad deck. */
        'crab+crab': {ink: ink('ffd8b0 ff7a4a c8302c 6a102c', 'ffffff c8d0e8 7a84b0 3a4070'), draw(b, {f, fire}) {
            const bite = fire ? 1 : f === 1 ? 1 : 0;
            b.pair(bite ? '.11..|1122.|122..|1222.|.223.|..23.' : '11.1.|12.22|12.2.|1222.|.223.|..23.', 2, -12); b.pair(bite ? '..112.|22222.|.33333|..334.' : '..11.2|222..3|.22333|..334.', 6, -4 + (f === 3)); b.pair(bite ? '222.|.2222|.333.' : '222.2|.22.3|.3333', 6, 2 - (f === 3));
            b.half('....11122|..1112222|.11222223|112222233|122233333|12.333333|.3.344444|....33444', -6); b.at(HEART, -2, -5); b.pair('5|6|7', 4, -6); b.pair('5', 5, -1); b.pair('4|3|4', 5, 3); b.pair('7|8', 3, 2); b.flame(3, 4, f, 1);
        }},
        /* Two tomes as twin hulls, locked together with a clasp. */
        'book+book': {ink: ink('d8b8ff 8a4ae0 52249c 280e5a', 'fff0b0 ffc84a c07a20 6a3a14'), draw(b, {f, fire, work, rest}) {
            const gap = fire || work ? 4 : 3;
            b.half('55555|66666|77777', -4); b.half('66666|77777', 4);
            b.pair('.1111111|1W222223|1W222223|15522553|15222253|1W225223|1W256223|1W566723|1W567723|1W267223|1W227223|15222253|15522553|1W222223|WWWWWWW3|W4W4W4W3|.3333333', gap, -9);
            b.pair('6|6|7|6|.7'.replace(/\./g, ''), 5 + gap, 8); b.at(rest ? '.777.|77677|76667|77677|.777.' : HEART, -2, -3); if (fire) b.pair('YY|WW', 3 + gap, -12); b.flame(2 + gap, 8, f);
        
        }},
        /* Two pairs of royal wings, under a crown. */
        'moth+moth': {ink: ink('fff0a0 ffa03a e0502a 6a1438', 'ffffff 8ac8ff 4a5ae0 24206a'), draw(b, {f, fire}) {
            const fold = [0, 1, 2, 1][f];
            const top = '...444444.|.443322224|4332266124|4322656614|4321266114|.421111144|..4411444.|....444...', low = '.4444....|43222444.|432661224|.42656124|.4326614.|..43224..|...444...|...4.....';
            const squeeze = (rows, n) => rows.split('|').map(r => { let s = r; for (let k = 0; k < n; k++) s = s.slice(0, 3 + k * 2) + s.slice(4 + k * 2); return s; }).join('|');
            b.pair(squeeze(low, fold), 1, 1); b.pair(squeeze(top, fold), 1, -8);
            b.half('5.5|656|677', -12); b.half('.C|cC|cC|cn|34|33|34|33|34|33|.4', -9); if (fire) b.pair('W|Y', 5, -10); b.flame(0, 3, f);
        }},
        /* Two great bells swing against each other under one yoke. */
        'bell+bell': {ink: ink('fff6c0 ffcf4a c88424 6e4014', 'c8f0ff 5a9ad8 2c5498 142850'), draw(b, {f, fire, work}) {
            const go = [0, 1, 0, -1][f], ring = fire || work;
            b.pair('...12...|..1123..|..1W23..|..1W23..|.11W233.|.11W233.|.112233.|11122333|33344444', 2 + max(0, go), -5); b.pair(ring ? 'WY|YY' : '56|67', 5 + max(0, go) - go * 2, 4);
            b.half('..........5|......55556|...55566667|.5556667777|56678887888|78.........', -11); b.pair('7|7', 6, -6); b.at(HEART, -2, -9);
            b.half('5|6|6|6|6|7|7|7|7|8', -4); if (ring) { b.pair('Y', 12, -1); b.pair('W', 13, 1); b.pair('Y', 12, 3); } b.flame(0, 6, f, 1);
        
        }},
        /* Two rings turn through each other round the heart. */
        'ring+ring': {ink: ink('ffe0ff ff8ae0 b048c8 4c1c78', 'e0fff0 5af0c0 1c98a0 14485c'), draw(b, {f, fire, work}) {
            const thin = [.42, .62, .82, .62][f];
            const hoop = (rx, ry, base, front) => b.where((x, y) => { const k = hypot(x / rx, y / ry), inner = hypot(x / (rx - 2.4), y / max(.6, ry - 2.4)); if (k > 1 || inner < 1) return ''; if (front !== undefined && (rx > ry ? y > 0 : x > 0) !== front) return ''; const lit = (-x / rx - y / ry); return String(base + (lit > .8 ? 0 : lit > -.1 ? 1 : lit > -.9 ? 2 : 3)); });
            hoop(10.6, 10.6 * thin, 1, false); hoop(10.6 * (1.24 - thin), 10.6, 5); hoop(10.6, 10.6 * thin, 1, true);
            b.where((x, y) => { const r = hypot(x, y); return r < 1.5 ? 'W' : r < 2.7 ? 'C' : r < 3.6 ? 'c' : ''; }); if (fire || work) b.half('W|Y', -13); b.flame(0, 11, f);
        }}
    };

    /* The six captured fighters, with a crew: open eyes, a cool line round them, an engine. */
    const CREW = {
        star: {ink: ink('ffe0ea ff8ab0 e04a80 8a1c50', 'ffffff ffffff ffffff ffffff'), draw(b, {f, fire}) { b.half('......1|......1|.....12|.....12|1111122|.112222|..12222|..12223|..12233|.112.33|.12...3|.2.....', -7); b.at('WW..WW|WK..KW', -3, -2); b.half('.c|cC', 1); if (fire) b.half('W', -8); b.flame(0, 4, f); }},
        crab: {ink: ink('ffd8a8 ff8a4a d04028 701828', 'ffffff ffffff ffffff ffffff'), draw(b, {f, fire}) { b.pair(fire || f === 1 ? '.1.|112|12.|.22' : '1.1|1.2|122|.22', 4, -7); b.half('...1222|.112222|1122222|1222223|.223333|..33.34', -2); b.at('W.....W|K.....K|2.....2', -3, -5); b.pair('2|3', 6, 3); b.half('cC|.c', 0); b.flame(2, 4, f); }},
        book: {ink: ink('ffc0b0 f0584a a82840 5a1430', 'fffdf0 e8d0a0 b08850 ffffff'), draw(b, {f, fire, work}) { b.half('.11111|122222|122222|122222|122222|122222|123333|155555|166666|.33333', -6 - (work ? 1 : 0)); b.at('WWW.WWW|WKW.WKW|WWW.WWW', -3, -4); b.half('.c|cC', 0); b.pair(f & 1 ? '1..|12.|.23' : '...|112|.23', 6, -2); if (fire) b.half('W', -8); b.flame(3, 4, f); }},
        moth: {ink: ink('fff0c0 ffa84a d8602c 6a2c18', 'ffffff 5af0d8 2a8a90 ffffff'), draw(b, {f, fire}) { const n = [0, 1, 2, 1][f]; b.pair(['..111.|.12221|.25521|.26522|.22223|..333.|......|.1223.|.2233.|..33..', '..11.|.1221|.2552|.2652|.2223|..33.|.....|.123.|.223.|..3..', '..1.|.121|.252|.262|.223|..3.|....|.13.|.23.|..3.'][n], 1, -6); b.half('4|4|C|c|n|4|4|4|4', -4); b.pair('4|4', 1, -7); b.pair('1', 2, -8); b.pair('W|K', 1, -4); if (fire) b.half('W', -7); b.flame(0, 5, f); }},
        bell: {ink: ink('fff4c0 f0c860 b88a30 6a4a18', 'ffffff ffffff ffffff ffffff'), draw(b, {f, fire, work}) { b.half('....11|....1.|....12|...112|...122|..1122|..1222|..1222|.11223|1112233|3334444', -8); b.at('WW.WW|KW.WK', -2, -2); b.half('.c|cC|.n', 3 + (work ? 1 : 0)); if (fire) b.half('W', -9); b.flame(4, 3, f); }},
        ring: {ink: ink('ffe0f4 ff9ad4 c05a9c 6a2458', 'ffffff ffffff ffffff ffffff'), draw(b, {f, fire, work}) { b.where((x, y) => { const r = hypot(x, y), t = -x - y; return r < 7.3 && r > 4.3 ? t > 5 ? '1' : t > -4 ? '2' : '3' : ''; }); b.half('.WW|WWW|WWK|WWW|.WW', -2); b.half('c', 0); if (fire || work) b.pair('W', 6, -6); b.flame(4, 6, f); }}
    };
    return {SHIPS, CREW, board, R, SIZE, ALWAYS};
});

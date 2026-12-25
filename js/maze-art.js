/*
 * Pixel art for the other worlds, made for this site: bosses, fruit, power-ups, and what walls and floors are made of.
 * One character is one pixel, like in pacman-art.js. Bosses are left halves, mirrored when they are drawn.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* Left halves, 11 x 22. second: the colors each of them wears on the highest difficulty, and nowhere else. */
    const BOSSES = [{ // The Landlord: a safe that wears a hat and keeps what it is given
        rows: [
            '....KKKKKKK', '....KSKKKKK', '....KSKKKKK', '....KSKKKKK', '....RRRRRRR', '..KKKKKKKKK', '..kkkkkkkkk', '.kLLLLLLLLL', 'kLBBBBBBBBB', 'kLBkkkkkkkk', 'kLBkGGGGGGG',
            'kLBkGWWWGGG', 'kLBkGWPWGGg', 'kLBkGWWWGgk', 'kLBkGGGGGgR', 'kLBkGKKGGGg', 'kLBkKKKKKKG', 'kLBkGKKKKKK', 'kLBkkkkkkkk', '.kBBBBBBBBB', '..kkkkkkkkk', '..kDDDk....'
        ], colours: {K: '#1f1626', S: '#6a5878', R: '#ffc53d', k: '#2a1020', L: '#ff9db5', B: '#c2395f', D: '#7d2340', G: '#b9c3d6', g: '#7a86a0', W: '#ffffff', P: '#24135c'},
        second: {K: '#2a1d3c', S: '#8a78a8', R: '#ff8a5c', k: '#0c2420', L: '#c4f0ac', B: '#2f8f5c', D: '#1d5a44', G: '#f2cc68', g: '#b98a34', W: '#ffffff', P: '#123c34'}
    }, { // Avalanche
        rows: [
            '......WWWWW', '....WWWWWWW', '...WWWWLWWW', '..WWWLWWWWW', '..WWWWWWWWW', '.WWKKKWWWWW', '.WWWKKKKWWW', '.WWWWWKKKWW', 'WWWWWPPWWWW', 'WWLWWPPWWWW', 'WWWWWWWWWWW',
            'WWWWWWWWOOO', 'WWWWWWWWWOO', 'WLWWKWWWWWO', '.WWWWKKKKKK', '.WWWWKWKWKW', '.LWWWWKKKKK', '..LWWWWWWWW', '..LLWWWLWWW', '...LLWWWWWW', '....LLLLWWW', '......LLLLL'
        ], colours: {W: '#f4faff', L: '#a9cdf0', K: '#2a3a66', P: '#1c2550', O: '#ff9d3d'},
        second: {W: '#a88cf8', L: '#7048cc', K: '#2a1256', P: '#1e0c42', O: '#ffe05a'}
    }, { // The Mothership
        rows: [
            '....F......', '...F.F.....', '.......F...', 'DD......F..', 'DLDD.....FB', 'DLLLDD...BB', 'DLYYLLD.BBB', 'DLYKYLLDBEE', 'DLYYLLLDBEE', '.DLLLLLDBEE', '.DLLLLDDBBB',
            '..DLLLDDBSB', '...DDDDBSSS', '..DLLLDDBBB', '.DLLYLLDBSS', '.DLYKYLDBSS', '.DLLYLLDBBB', '..DLLLD.BSS', '...DDD..BBB', '.........BS', '.........BB', '..........B'
        ], colours: {F: '#f4e07a', D: '#5c4a86', L: '#a48bd6', Y: '#f4e07a', K: '#241a3d', B: '#6d5637', S: '#b5936a', E: '#ff5a4a'},
        second: {F: '#ffd0dc', D: '#a83c70', L: '#ff9cbc', Y: '#fff2a4', K: '#3c1634', B: '#8c6a28', S: '#f8dc84', E: '#ff5a4a'}
    }, { // The Foreman
        rows: [
            '......YYYYY', '....YYYHHYY', '...YYYYHHYY', '...YYYYYYYY', '.YYYYYYYYYY', '.OOOOOOOOOO', '...LBBBBBBB', '...LKKKKBBB', '...LKRRKBBB', '...LKRRKBBB', '...LBBBBBBK',
            '...LBKKKKKK', 'LL.LKKBKKBK', 'LBLLBBBBBBB', 'LBBLBYYYYYY', '.BBLBYKYKYK', '...LBYYYYYY', '...DBBBBBBB', '..KKKKKKKKK', '.KSKSSKSSKS', '.KSKSSKSSKS', '..KKKKKKKKK'
        ], colours: {Y: '#ffd23f', H: '#fff3a6', O: '#d99a10', L: '#c9d3df', B: '#8493a6', D: '#4d5a6b', K: '#1d222b', R: '#ff4a2e', S: '#5b6675'},
        second: {Y: '#b4ec50', H: '#f0ffc4', O: '#6c9c2c', L: '#bcd0ff', B: '#5c7ccc', D: '#304684', K: '#171c34', R: '#ff8a3c', S: '#566a9c'}
    }, { // Sol
        rows: [
            '..........O', '..O.......O', '...O......Y', '...YO..YYYY', '....YYYYYYY', '....YYHHHHH', '...YYHHHHHH', '...YHHHHHHH', '..YYHKKKHHH', '..YHHHKKKHH', 'OOYHHWWPHHH',
            '..YHHWPPHHH', '..YHHHHHHHH', '..YYHHHHHHH', '...YHHKHHHH', '...YYHKKKKK', '....YYHHKKK', '....YYYYYYY', '...YO..YYYY', '...O......Y', '..O.......O', '..........O'
        ], colours: {O: '#ff7a1a', Y: '#ffb01f', H: '#ffe06a', K: '#7a2d08', W: '#ffffff', P: '#2b1230'},
        second: {O: '#3c7cf0', Y: '#78c0ff', H: '#dcf6ff', K: '#24408c', W: '#ffffff', P: '#141c48'}
    }, { // Luna, the moon: a whole picture, not a half
        whole: true,
        rows: [
            '........BBBBBB........', '.....BBBBLLLBBB.......', '....BBLLLLLBB.........', '...BLLLLLLB...........', '..BLLLLLLB............', '..BLLCLLB.......W.....', '.BLLLLLLB.............', '.BLLLLLB......W.W.....',
            'BBLLKKLB..............', 'BLLLLKKKB.............', 'BLLLLWWPB.............', 'BLLLLWPPB.............', 'BLLLLLLLB.............', 'BBLCLLLLLB............', '.BLLLLLKLB............', '.BLLLLLKKKB...........',
            '..BLLLLLLLBB......B...', '..BLLLCLLLLBBB..BBB...', '...BLLLLLLLLLBBBBB....', '....BBLLLLLLLLLBB.....', '......BBBLLLBBBB......', '........BBBBBB........'
        ], colours: {B: '#7f8cff', L: '#dfe4ff', C: '#aab4f5', W: '#ffffff', P: '#1c1650', K: '#3a3a8a'},
        second: {B: '#e07c30', L: '#ffd88c', C: '#f4b058', W: '#ffffff', P: '#401808', K: '#94441c'}
    }, { // Old Father Tick
        rows: [
            '..........G', '.......GGGG', '....GGGDDDD', '...GDDDDDDD', '...GDDWWWWW', '...GDWWWWKW', '...GWWKWWWW', '...GWWWWWWK', '...GWKKWWWK', '...GWWWWWWK', '...GDWWKWWW',
            '...GDDWWWWW', '...GDDDDDDD', '..GGGGGGGGG', '...DLKKKKKK', '...DLKKKKKG', '...DLKKKKKG', '...DLKKKKGG', '...DLKKKGGG', '...DLKKKKGG', '..GGGGGGGGG', '..GG.....GG'
        ], colours: {G: '#f0b84a', D: '#6b2f1c', L: '#a3532f', W: '#fff4d9', K: '#24110d'},
        second: {G: '#d8e4f0', D: '#24508c', L: '#5890d0', W: '#fbfdff', K: '#0e1a34'}
    }];

    const FRUIT = {
        bulb: ['....HHHH....', '...HWWYYY...', '..HWWYYYYY..', '..HWYYYYYY..', '..HYYOOYYY..', '..YYOYYOYY..', '...YOYYOY...', '...YYOOYY...', '....SSSS....', '....KKKK....', '....SSSS....', '.....KK.....']
    };
    const ITEMS = {
        shield: ['..CC....CC..', '.CWWCCCCTTC.', '.CWCCCCCCTC.', '.CWCCWWCCTC.', '.CWCCWWCCTC.', '.CCWWWWWWTC.', '.CCWWWWWWTC.', '.CCCCWWCCTC.', '..CCCWWCTC..', '..CCCCCCTC..', '...CCCTTC...', '.....CC.....'],
        magnet: ['............', '..RRRRRR....', '.RRWRRRRR...', 'RRW...RRRR..', 'RRR....RRR..', 'RRR....RRR..', 'RRR....RRR..', 'RRR....RRR..', 'WWW....WWW..', 'EEE....EEE..', '............', '............'],
        freeze: ['.....WW.....', '..W..WW..W..', '..WW.CC.WW..', '...WWCCWW...', '.....CC.....', 'WWCCCWWCCCWW', 'WWCCCWWCCCWW', '.....CC.....', '...WWCCWW...', '..WW.CC.WW..', '..W..WW..W..', '.....WW.....'],
        double: ['............', '.GGGGGGGGGG.', 'GWWWWWWWWWWG', 'GWJWJWJJJWWG', 'GWJWJWWWJWWG', 'GWWJWWWJWWWG', 'GWJWJWJWWWWG', 'GWJWJWJJJWWG', 'GWWWWWWWWWWG', '.GGGGGGGGGG.', '............', '............']
    };
    /* Things on the floor of a boss stage. */
    const MARKS = {
        icicle: ['WWWWWWWWWW', 'CWWCWWCWWC', '.CWC.WC.WC', '.CW..W..W.', '..W..W..C.', '..C..C....', '..........'],
        iceout: ['..........', '..........', '..........', '..........', '.C.....W..', 'WC.CW.CWC.', 'CWCWWCWWWC'],
        lampoff: ['..KKKKKK..', '.KSSSSSSK.', '.KSKKKKSK.', '.KSKKKKSK.', '.KSKKKKSK.', '.KSSSSSSK.', '..KKKKKK..', '...KSSK...', '..KKKKKK..'],
        lampon: ['..OOOOOO..', '.OHHHHHHO.', '.OHWWWWHO.', '.OHWWWWHO.', '.OHWWWWHO.', '.OHHHHHHO.', '..OOOOOO..', '...KSSK...', '..KKKKKK..'],
        lever: ['.RR.......', 'RRRR......', '.RRK......', '...SK.....', '....SK....', '.....SK...', '..KKKKKK..', '.KSSSSSSK.', '.KKKKKKKK.'],
        leverdown: ['..........', '..........', '..........', '......SK..', '.....SKRR.', '....SKRRRR', '..KKKKKRR.', '.KSSSSSSK.', '.KKKKKKKK.']
    };
    const PALETTE = {
        W: '#ffffff', P: '#ff8ac2', Q: '#c94f8a', C: '#8fe6ff', T: '#3aa6d8', N: '#c99a5b', H: '#fff3a6', Y: '#ffd93d', O: '#e8961e', S: '#9aa3b5', K: '#3a3346',
        A: '#d9964f', G: '#58c46c', J: '#1f7a3a', R: '#ff5566', E: '#d5dbe8'
    };

    /*
     * What each world's walls are made of. at(x, y) gets a pixel inside a wall and returns light, body, speck or dark;
     * the outline is drawn by the caller. cap colours the top edge.
     */
    const brick = (x, y, w, h) => y % h === 0 || (x + ((y / h) | 0) % 2 * (w >> 1)) % w === 0;
    const noise = (x, y) => ((x * 73 + y * 151 + ((x * y) % 11) * 37) % 97) / 97;
    const WALLS = {
        street: {at: (x, y) => brick(x, y, 8, 4) ? 'dark' : noise(x, y) > 0.94 ? 'speck' : 'body'},
        ice: {cap: '#ffffff', at: (x, y) => (x + y * 2) % 13 < 2 ? 'light' : (x * 2 + y) % 17 === 0 ? 'speck' : 'body'},
        cellar: {at: (x, y) => brick(x + (y >> 3) * 3, y, 10, 5) ? 'dark' : noise(x, y) > 0.86 ? 'speck' : 'body'},
        factory: {at: (x, y) => x % 10 === 4 && y % 10 === 4 ? 'light' : x % 20 === 0 || y % 20 === 0 ? 'dark' : (x + y) % 20 < 3 ? 'speck' : 'body'},
        moon: {at: (x, y) => { const cx = x % 14 - 6, cy = (y + (((x / 14) | 0) % 2) * 6) % 12 - 5, r = cx * cx + cy * cy; return r < 5 ? 'dark' : r < 10 && cy > 0 ? 'speck' : 'body'; }},
        clock: {at: (x, y) => (x + (Math.abs(y % 12 - 6) >> 1)) % 6 === 0 ? 'dark' : y % 12 === 0 ? 'speck' : 'body'},
        glitch: {at: (x, y) => noise(x >> 1, y >> 1) > 0.8 ? 'light' : noise(y, x >> 2) > 0.7 ? 'dark' : 'body'}
    };
    /* 5 x 7 letters for the noise on the last level; none of it means anything. Almost none. */
    const GLYPHS = ['.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', '#####|#....|####.|....#|....#|#...#|.###.', '..##.|.#...|#....|####.|#...#|#...#|.###.', '.###.|#...#|....#|...#.|..#..|.#...|#####',
        '#...#|##.##|#.#.#|#...#|#...#|#...#|#...#', '#####|#....|#....|####.|#....|#....|#####', '.###.|#...#|#....|#.###|#...#|#...#|.###.', '#.#.#|.#.#.|#.#.#|.#.#.|#.#.#|.#.#.|#.#.#', '#####|.....|#####|.....|#####|.....|#####', '..#..|.###.|#####|.###.|..#..|.....|#...#'].map(rows => rows.split('|'));

    return {BOSSES, FRUIT, ITEMS, MARKS, PALETTE, WALLS, GLYPHS, noise};
});

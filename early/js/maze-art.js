/*
 * Pixel art for the other worlds, made for this site: bosses, fruit, power-ups, and what walls and floors are made of.
 * One character is one pixel, like in pacman-art.js. Bosses are left halves, mirrored when they are drawn.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* Left halves, 11 x 22. second: the colors each of them wears on the highest difficulty, and nowhere else. */
    const BOSSES = [{ // The Landlord: he wears the house he rents out, with a fur collar and the keys
        whole: true,
        rows: [
            '....kkk...............', '....kRk.....kkk.......', '....kRkkkkkkrrrkk.....', '...kkrrrrrrrrrrrrkk...', 'kkkrrrrrrrrrrrrrrrrkkk', 'kkkkkkkkkkkkkkkkkkkkkk',
            '..kBBBBBBBBBBBBBBBBk..', '..kBkkkkBBBBBBkkkkBk..', '..kBkGGkBBbbBBkGGkBk..', '..kBkYkkBBbbBBkYkkBk..', '..kBkkkkBBBBBBkkkkBk..', '.kkkBBkkkkkkkkkkBBkkk.',
            'kFfFkkkYYkYYkYYkkkFfFk', 'kFFFFfFkkkkkkkkFfFFFFk', 'kfFFfFFFfFYYFfFFFfFFfk', '.kkFFfFkkkYYkkkFfFFkk.', 'kCcCCCCCckYYkcCCCCCcCk', 'kCcCYkCCckYYkcCCYkCcCk',
            'kFFkCCCCckkkkcCCCCkyyk', 'kkkkCCCCccccccCCCCkyky', '..kkkkkkkkkkkkkkkkkkyy', '..kDDDDk....kDDDDk.kyk'
        ], colours: {k: '#1f1020', R: '#8a4a3a', r: '#5a4a86', B: '#e07a5a', b: '#a84a3c', G: '#7a3a4a', Y: '#ffd97a', F: '#fff0dc', f: '#cdb39a', C: '#8c2f56', c: '#5c1d3c', y: '#ffc53d', D: '#40263a'},
        second: {k: '#1f1020', R: '#3c5a7c', r: '#2f7a66', B: '#9cb4e8', b: '#5c70b0', G: '#34406c', Y: '#ffb0c8', F: '#ffe0a8', f: '#c89048', C: '#2f7a4c', c: '#1c4c34', y: '#ff8a5c', D: '#1c2c3c'}
    }, { // Avalanche: it has picked up half the mountain on its way, and a goat who does not mind
        whole: true,
        rows: [
            '........gg...g........', '........kwkkkwk.......', '.......kwwwwwwwk......', '.......kwkwwwwwkk.n...', '......kwwwwwwwwk..nn..', '....WWWkwkkkwkWWW.nn..',
            '...WWWWWWWWWWWWWWnn...', '..WkkkkkWWWWWWWWnnWW..', '.WkrrrrrkWWWWWWnnWWWW.', '.krrrrrrrkWWWnnnWWWWL.', 'WkkkkkkkkkWWnnkWWWWWLL', 'WWkNYYNNkWWnnWWnWWWWWL',
            'WWkNYYNNkWWWWWkWWkWWWL', 'WWkNNNkNkWWWWWWWWWWWWL', 'WWWWWWWWWWWWWGWWWWWWLL', '.WWWkoooooWWGGGWWWWWL.', '.LWWWWkoooWWGgGWWWWLL.', '..LWWWWWWWWGGGGGWWWL..',
            '...LLWWWWWWGgGGGWLL...', '....LLLWWWGGGGGGGL....', '......LLLLWWNNLL......', '.........LLLLL........'
        ], colours: {W: '#f4faff', L: '#a9cdf0', k: '#2a3a66', w: '#d9c3a4', g: '#8a6a4a', n: '#e0574a', r: '#c8483c', N: '#8a5a34', Y: '#ffd95a', G: '#2f7a56', o: '#ff9d3d'},
        second: {W: '#a88cf8', L: '#7048cc', k: '#2a1256', w: '#fff4dc', g: '#e8b04c', n: '#6ae0c0', r: '#3c9cc8', N: '#5c3478', Y: '#ffe05a', G: '#c83c8c', o: '#ffe05a'}
    }, { // The Mothership
        rows: [
            '....F......', '...F.F.....', '.......F...', 'DD......F..', 'DLDD.....FB', 'DLLLDD...BB', 'DLYYLLD.BBB', 'DLYKYLLDBEE', 'DLYYLLLDBEE', '.DLLLLLDBEE', '.DLLLLDDBBB',
            '..DLLLDDBSB', '...DDDDBSSS', '..DLLLDDBBB', '.DLLYLLDBSS', '.DLYKYLDBSS', '.DLLYLLDBBB', '..DLLLD.BSS', '...DDD..BBB', '.........BS', '.........BB', '..........B'
        ], colours: {F: '#f4e07a', D: '#5c4a86', L: '#a48bd6', Y: '#f4e07a', K: '#241a3d', B: '#6d5637', S: '#b5936a', E: '#ff5a4a'},
        second: {F: '#ffd0dc', D: '#a83c70', L: '#ff9cbc', Y: '#fff2a4', K: '#3c1634', B: '#8c6a28', S: '#f8dc84', E: '#ff5a4a'}
    }, { // The Foreman: a crane that is its own foreman. The lunch box is the counterweight, the plans are the apron
        whole: true,
        rows: [
            '..kk..................', '..kYk.................', '.kYkYkkkkkkkkkkkkkkkk.', 'kYYYYYYYYYYYYYYYYYYYYk', 'kYkOkYkOkYkOkYkOkYkkkk', 'kkkkkkkkkkkkkkkkkk.k..',
            'kRk.kYkYk......kkk.k..', 'kRk.kkYkk.....kSwSkk..', 'kSk.kYkYk......kkkkSk.', 'kkkkkkkkkkkk......kSSk', '..kOOOOOOOOOk....kSwSk', '.kYYYHYYYYYYYk....kkk.',
            'kkkkkkkkkkkkkkk.......', '.kYsssYYYsssYk........', '.kYsksYYYsksYk........', '.kYYYkkkkkYYYk........', '.kBBkkkkkkkBBk........', '.kBwBBBBBBBwBk........',
            '.kBwwwwBwBwBBk........', '.kkkkkkkkkkkkkk.......', '.kKSKSKSKSKSKSk.......', '..kkkkkkkkkkkk........'
        ], colours: {k: '#1d222b', Y: '#ffd23f', O: '#d99a10', H: '#fff3a6', R: '#d8483c', S: '#8493a6', w: '#f4f8ff', s: '#fff8e0', B: '#3a6cc0', K: '#4d5a6b'},
        second: {k: '#171c34', Y: '#b4ec50', O: '#6c9c2c', H: '#f0ffc4', R: '#a05cd0', S: '#bcd0ff', w: '#fff4dc', s: '#fffbe8', B: '#c0503c', K: '#566a9c'}
    }, { // Sol: a porter who has carried two lanterns through the night, and would like to sit down
        whole: true,
        rows: [
            '.......kkkkkkk........', '......knnnnnnnkk......', '......knNNNNnnnnk.....', '.....kkkkkkkkkkkk.....', 'kkkkkkkPkkPkkPkkkkkkkk', 'kNNNNNkPPPPPPPkNNNNNNk',
            'kkkkkkkPPooPPPkkkkkkkk', '..k...kkmmmmmkk....k..', '.kkk.kUUkmmmkUUkkkkkkk', 'kOOOkkUUUkkkUUUkkOOOOk', 'kYYYkkUuUUUUUuUkkYYYYk', 'kYHYkkUuUyyUUuUkkYHHYk',
            'kYWYk.kuUUUUUuk.kHWWHk', 'kYWYk.kuUyyUUuk.kHWWHk', 'kYWYk.kuUUUUUuk.kHWWHk', 'kYHYk.kuukkkuuk.kYHHYk', 'kOOOk.kkBBkBBkk.kYYYYk', '.kkk...kBBkBBk..kOOOOk',
            '.......kBBkBBk..kkkkkk', '......kkkkkkkkk.......', '......kDDDkDDDDk......', '......kkkkkkkkkk......'
        ], colours: {k: '#2b1230', n: '#5c78c8', N: '#8a5a34', P: '#f0b48a', o: '#c86a4a', m: '#f4f0e8', U: '#4a5cae', u: '#303c7c', y: '#ffd95a', O: '#ff7a1a', Y: '#ffb01f', H: '#ffe06a', W: '#ffffff', B: '#7a5a86', D: '#4a2a3c'},
        second: {k: '#141c48', n: '#d86a8c', N: '#5c6c8c', P: '#e8b090', o: '#b85c4c', m: '#ffe8b8', U: '#b04468', u: '#782c50', y: '#c8f0ff', O: '#3c7cf0', Y: '#78c0ff', H: '#dcf6ff', W: '#ffffff', B: '#4c7c6c', D: '#24443c'}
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

/*
 * The board of Carry the One, for its sky, its rooms and the floor under its boss: a garden seen from above, put together from small tiles
 * as arcade boards did it, and the same garden read from the wrong shelf. Wherever the first has grass, the second has always the same letter;
 * a pond is digits all over. It is wrong, but it is in order, and that is what makes it look like a machine and not like noise.
 *   right, wrong   W x HIGH bytes each: palette * 4 + shade (0 dark to 3 light); both repeat from top to bottom
 *   GLYPHS         sixteen numbers and letters, 8 bytes each
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK5Tiles = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {floor} = Math, WIDE = 192, HIGH = 384;
    const GLYPHS = ['3c666e7666663c00', '1838181818187e00', '3c66060c30607e00', '3c66061c06663c00', '0c1c3c6c7e0c0c00', '7e607c0606663c00', '3c66607c66663c00', '7e660c1818181800', '3c66663c66663c00', '3c66663e06663c00', '183c667e66666600', '7c66667c66667c00', '3c66606060663c00', '786c6666666c7800', '7e60607860607e00', '7e60607860606000'].map(s => s.match(/../g).map(b => parseInt(b, 16)));

    /* The garden, 12 big tiles wide and 24 high. . grass  , flowers  T tree  = path  ~ water  o lily  R roof  M front of a house  H hedge  # bridge  F field */
    const MAP = [
        'TT.==..,TTTT', 'T,.==.~~~~TT', '...==~~~o~~T', 'RR.==~~~~~~.', 'MM,==.~~~~..', '======##====', '======##====', 'HHH..~~~,.HH',
        'FFH.,~~o.,RR', 'FFH..~~~..MM', 'FF=======,==', 'HHH..~~.====', 'TT,.~~~.==T.', 'T..~~~T.==TT', '..~~o~T.==,T', 'RR~~~~..==..',
        'MM.~~.,.==HH', '====##====HF', '====##====HF', '.,.~~..T==HF', 'TT~~~.TT==HH', 'T~~o~.,T==.,', 'T.~~.RRR==.T', 'T..==MMM==TT'
    ];
    const at = (x, y) => MAP[(y % 24 + 24) % 24][(x % 12 + 12) % 12];
    /* 16 x 16, a shade for each pixel; a point is the ground below. */
    const BIG = {
        T: ['.....222233.....', '...2222223332...', '..222112233332..', '.22211122233322.', '.22111122222332.', '2211112222112222', '2211122221111222', '2222222211112222', '2221122222112221', '2211112222222211', '1221112221122211', '.12222221111221.', '..122222211221..', '...1112222111...', '.....100001.....', '......0110......'],
        ',': ['................', '...3............', '..323.......3...', '...3.......323..', '...1........3...', '............1...', '.......3........', '......323.......', '.......3...3....', '.......1..323...', '..3........3....', '.323.......1....', '..3...3.........', '..1..323........', '......3.........', '......1.........'],
        H: ['1222122212221222', '2333233323332333', '2323232323232323', '2232223222322232', '2222222222222222', '1221122112211221', '2122212221222122', '1111111111111111', '1222122212221222', '2333233323332333', '2323232323232323', '2232223222322232', '2222222222222222', '1221122112211221', '1111111111111111', '0000000000000000'],
        R: ['3333333333333333', '2222222122222221', '2222222122222221', '1111111111111111', '2221222222212222', '2221222222212222', '1111111111111111', '2222222122222221', '2222222122222221', '1111111111111111', '2221222222212222', '2221222222212222', '1111111111111111', '2222222122222221', '1111111111111111', '0000000000000000'],
        M: ['0000000000000000', '2222222222222222', '3333333333333333', '3300003333333333', '3022203331111133', '3022203331222133', '3000003331222133', '3022203331222133', '3022203331223133', '3300003331222133', '3333333331222133', '3333333331222133', '2222222221222122', '1111111111111111', '0000000000000000', '................'],
        F: ['1111111111111111', '..3...3...3...3.', '.323.323.323.323', '..2...2...2...2.', '1111111111111111', '1111111111111111', '..3...3...3...3.', '.323.323.323.323', '..2...2...2...2.', '1111111111111111', '1111111111111111', '..3...3...3...3.', '.323.323.323.323', '..2...2...2...2.', '1111111111111111', '1111111111111111'],
        o: ['................', '................', '....33..........', '...3223.........', '..322223........', '..32222.........', '...3223.........', '....33....3.....', '.........323....', '..........3.....', '.........33.....', '........3223....', '........3222....', '.........33.....', '................', '................']
    };
    const BANK = {'.': 0, ',': 5, T: 1, '=': 2, '~': 3, o: 1, R: 4, M: 2, H: 1, '#': 4, F: 1}; // five palettes and the flowers
    function ground(x, y, wet) {
        const X = floor(x / 16), Y = floor(y / 16), u = x & 15, v = y & 15, what = at(X, Y);
        if (wet || what === '~' || what === 'o') {
            /* Water with a shore of two pixels wherever something else begins. */
            const dry = (dx, dy) => !'~o#'.includes(at(X + dx, Y + dy)), l = dry(-1, 0) && u < 3, r = dry(1, 0) && u > 12, t = dry(0, -1) && v < 4, b = dry(0, 1) && v > 13;
            if (l || r || t || b) return (l && u === 2 || r && u === 13 || t && v === 3 || b && v === 14) ? 12 + 3 : 8 + (t ? 1 : 2);
            return 12 + ((v === 6 && u > 2 && u < 8) || (v === 12 && u > 8 && u < 14) ? 2 : 1);
        }
        if (what === '=') { const edge = (at(X - 1, Y) !== '=' && at(X - 1, Y) !== '#' && u < 1) || (at(X + 1, Y) !== '=' && at(X + 1, Y) !== '#' && u > 14) || (at(X, Y - 1) !== '=' && at(X, Y - 1) !== 'M' && v < 1) || (at(X, Y + 1) !== '=' && v > 14); return 8 + (edge ? 0 : (u * 5 + v * 3) % 29 === 0 ? 1 : (u + v * 7) % 41 === 0 ? 3 : 2); }
        if (what === '#') return 16 + (v % 4 === 3 ? 0 : (u === 0 && at(X - 1, Y) !== '#') || (u === 15 && at(X + 1, Y) !== '#') ? 3 : 2);
        return (u === 3 && v === 4) || (u === 4 && v === 3) || (u === 11 && v === 12) || (u === 12 && v === 11) ? 2 : 1;
    }
    function garden(x, y) {
        const what = at(floor(x / 16), floor(y / 16)), art = BIG[what], c = art ? art[y & 15][x & 15] : '.';
        if (c === '.') return ground(x, y, what === 'o'); if (what === 'F' && c === '1') return 8 + 1; return BANK[what] * 4 + +c;
    }

    /* What is found on the wrong shelf: 8 x 8, all of it from other places of this game. */
    const PIECES = {
        eye: ['.111111.', '13333331', '13300331', '13300331', '13333331', '13333331', '.111111.', '........'], pin: ['...33...', '...33...', '.222222.', '.211112.', '.211112.', '.222222.', '...33...', '...33...'],
        brick: ['22222220', '22222220', '22222220', '00000000', '22202222', '22202222', '22202222', '00000000'], coin: ['..3333..', '.322223.', '32133123', '32133123', '32133123', '32133123', '.322223.', '..3333..'],
        shot: ['...11...', '..1221..', '.123321.', '12333321', '12333321', '.123321.', '..1221..', '...11...'], check: ['33330000', '33330000', '33330000', '33330000', '00003333', '00003333', '00003333', '00003333'],
        ship: ['...33...', '...33...', '..3223..', '..3223..', '.322223.', '32211223', '32.11.23', '3......3'], wave: ['........', '.33.....', '3..3...3', '....3.3.', '.....3..', '.22.....', '2..2...2', '....2.2.'],
        trace: ['...2....', '...2....', '...2.333', '...2.3.3', '...2.333', '...2..2.', '...2222.', '........'], heart: ['.33..33.', '32233223', '32222223', '32222223', '.322223.', '..3223..', '...33...', '........']
    };
    /* Which tile has slipped in for which, by quarters of the big one, and the palette of the block: one for 16 x 16, as the hardware had it. */
    const SHELF = {'.': ['0', '.', '.', '0'], ',': ['heart', '3', 'A', 'heart'], T: ['eye', 'eye', 'pin', 'pin'], '=': ['trace', 'trace', 'trace', 'trace'], '~': ['1', '0', '0', '1'], o: ['shot', '7', 'E', 'shot'], R: ['check', 'check', 'check', 'check'], M: ['F', 'F', '0', '0'], H: ['brick', 'brick', 'brick', 'brick'], '#': ['ship', 'ship', 'coin', 'coin'], F: ['coin', '5', 'coin', '5']};
    const HUE = {'.': 6, ',': 9, T: 8, '=': 7, '~': 10, o: 9, R: 11, M: 7, H: 11, '#': 8, F: 7};
    function shelf(x, y) {
        const col = floor(x / 8), slip = col % 7 === 3 ? 8 : 0, Y = y - slip, X = floor(x / 16), R = floor((Y + HIGH) / 16), what = at(X, R), quarter = (x >> 3 & 1) + ((Y + HIGH) >> 3 & 1) * 2, name = SHELF[what][quarter], n = (X * 7 + R * 5) % 13;
        let hue = HUE[what]; if (n === 4) hue = 6 + (hue + 1) % 6; // now and then a block with somebody else's colors
        const u = x & 7, v = (Y + HIGH) & 7; if (name === '.') return hue * 4 + (u === 3 && v === 3 ? 1 : 0);
        if (name.length === 1) { const g = GLYPHS[parseInt(name, 16)], on = g[v] >> (7 - u) & 1; return hue * 4 + (on ? what === '.' ? 1 : 2 + (v < 3 ? 1 : 0) : 0); }
        const c = PIECES[name][v][u]; return hue * 4 + (c === '.' ? 0 : +c);
    }
    let made = null;
    /* Both are drawn once, when somebody first needs them. */
    function boards() {
        if (made) return made; const right = new Uint8Array(WIDE * HIGH), wrong = new Uint8Array(WIDE * HIGH);
        for (let y = 0, i = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++, i++) { right[i] = garden(x, y); wrong[i] = shelf(x, y); }
        return made = {right, wrong};
    }
    /* Six palettes for the garden, six for the shelf, four shades each. */
    const INKS = [['#07130c', '#0f2a1a', '#1d4426', '#2c5c30'], ['#06140e', '#11382a', '#23603a', '#4c8c48'], ['#1c1210', '#3a2820', '#5e4632', '#806648'], ['#08132c', '#12305c', '#24588c', '#5c9cb8'], ['#20090e', '#561c24', '#8c3630', '#bc6440'], ['#0c1c10', '#1d4426', '#a84c74', '#d8a464'],
        ['#02040c', '#0c2434', '#107080', '#2cc8c0'], ['#080208', '#401040', '#902070', '#f04ca0'], ['#080402', '#402008', '#a85410', '#f8a020'], ['#04020c', '#201858', '#4838b0', '#8c84f8'], ['#020806', '#0c3820', '#148c44', '#50e070'], ['#080606', '#2c2c38', '#686880', '#c8c8d8']];
    return {WIDE, HIGH, GLYPHS, PIECES, INKS, boards};
});

/*
 * The people and things of the street that collects, made for this site: one character is one pixel, 10 to a tile.
 * Everybody stands on the bottom row of their picture. Poses are built from a body and a pair of feet.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeCast = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* Lays rows over a picture; a space keeps what is there. */
    const over = (rows, x, y, patch) => rows.map((row, j) => patch[j - y] === undefined ? row : [...row].map((c, i) => { const p = patch[j - y][i - x]; return p === undefined || p === ' ' ? c : p; }).join(''));
    /* Pushes the upper rows sideways, for things that lean or wobble. */
    const lean = (rows, by) => rows.map((row, j) => { const n = by[j] || 0; return n > 0 ? '.'.repeat(n) + row.slice(0, -n) : n < 0 ? row.slice(-n) + '.'.repeat(-n) : row; });

    /* ---------- Clasp ---------- */

    const LEATHER = {
        k: '#2b0f1e', R: '#ea5545', L: '#ff9678', D: '#ad3040', d: '#7a1f35', G: '#f2b63c', g: '#fff0a8', o: '#a5681f',
        C: '#f8e8cc', c: '#cfae88', b: '#8a5238', s: '#ffd9b8', i: '#40101f', e: '#2b0f1e', w: '#ffffff', P: '#4f86c6', p: '#8fc0ee'
    };
    const SHUT = [
        '.....kk.kk....',
        '....kgGkgGk...',
        '.kkkkGokGokkk.',
        'kgggGGGGGGGGok',
        'kooooooooooook'
    ], AJAR = [
        '..kkkkkkkkkk..',
        '.kgGGGGGgGGok.',
        '.kokiiiikGkok.',
        'kgggGGgGGGGGok',
        'koooookooooook'
    ], WIDE = [
        '..kkkkkgGkkk..',
        '.kgGGGGGoGGok.',
        '.kGkiiiiiikok.',
        '.kokigiigikok.',
        'kgggGGgGGGGGok',
        'koooookooooook'
    ];
    const LEATHERS = {
        side: [
            '.kLRDRRDRRDRk.',
            'kLLRRRReRReRDk',
            'kLLRRRReRReRDk',
            'kLRRRRRRRRRRDk',
            'kLsRsRsRsRsRDk',
            'kRRRRRRRRRDDdk',
            '.kDDDDDDDDDDk.',
            '..kkkkkkkkkk..'
        ],
        front: [
            '.kLRDRRDRRDRk.',
            'kLLReRRRReRRDk',
            'kLLReRRRReRRDk',
            'kLRRRRRRRRRRDk',
            'kLsRsRsRsRsRDk',
            'kRRRRRRRRRDDdk',
            '.kDDDDDDDDDDk.',
            '..kkkkkkkkkk..'
        ],
        back: [
            '.kLRDRRDRRDRk.',
            'kLLRssssssRRDk',
            'kLRRsPPPPsRRDk',
            'kLRRsPPppsRRDk',
            'kLRRssssssRRDk',
            'kRRRRRRRRRDDdk',
            '.kDDDDDDDDDDk.',
            '..kkkkkkkkkk..'
        ]
    };
    const BOOTS = {
        side: [['..kCck..kCCk..', '..kCCck.kCCCk.', '..kbbbk.kbbbk.'], ['...kCckkCCk...', '..kCCk.kCCCk..', '..kbbk.kbbbk..'], ['.kCCk....kCCk.', 'kbCk.....kCCCk', '.kk......kbbbk']],
        front: [['..kCCk..kCCk..', '..kCCk..kCCk..', '..kbbk..kbbk..'], ['..kCCk..kCCk..', '..kCCk..kbbk..', '..kbbk........'], ['..kCCk..kCCk..', '..kbbk..kCCk..', '........kbbk..']],
        back: [['..kCCk..kCCk..', '..kcck..kcck..', '..kbbk..kbbk..'], ['..kCCk..kCCk..', '..kcck..kbbk..', '..kbbk........'], ['..kCCk..kCCk..', '..kbbk..kcck..', '........kbbk..']]
    };
    const purse = (top, view, boots) => [...top, ...LEATHERS[view], ...BOOTS[view][boots]];
    /* Four pictures of a walk: the clasp snaps shut on every other step. */
    const walk = view => [purse(SHUT, view, 0), purse(AJAR, view, 1), purse(WIDE, view, 2), purse(AJAR, view, 1)];
    const thread = (rows, n) => rows.map((row, j) => { const at = j - rows.length + 7; return ({1: '.L', 2: n % 2 ? 'L.' : '.L', 3: n % 2 ? '.L' : 'L.'}[at] || '..') + row + '..'; }); // the loose end that trails behind
    const CLASP = {side: walk('side').map(thread), front: walk('front'), back: walk('back')};
    CLASP.idle = [purse(SHUT, 'front', 0), over(purse(SHUT, 'front', 0), 3, 6, ['RRRRRRRR', 'eeRRRRee'])];
    CLASP.scared = [0, 1].map(n => over(over(purse(n ? AJAR : SHUT, 'front', n), 3, 6, ['wwRRRRww', 'weRRRRew', '   kk   ']), 11, 5, ['p', 'pP'])); // eyes wide, a drop of sweat, and the clasp held shut
    CLASP.win = [over(over(purse(WIDE, 'front', 0), 3, 7, ['RkRRRRkR', 'kRkRRkRk']), 6, 9, ['kk'])];
    CLASP.lose = [
        over(purse(SHUT, 'front', 0), 3, 6, ['RRRRRRRR', 'eeRRRRee']),
        ['..............', '..............', '..kkkkkkgkkk..', '.kgGGGGGoGGok.', '.kGkiiiiiikok.', '.kokiiiiiikok.', 'kgggGgGGGGGGok', 'koooookooooook', 'kLRDRRDRRDRRDk', 'kLReeRRReeRRDk', 'kLsRsRsRsRsRDk', '.kDDDDDDDDDDk.', 'kCCkkkkkkkkCCk', 'kbbbk....kbbbk'],
        [...Array(7).fill('..............'), '.........kk...', '.kkkkkkkkgGkk.', 'kgGGGgGGGoGGok', 'kLReeRRReeRRDk', 'kDDDDDDDDDDDdk', '.kkkkkkkkkkkk.', 'kbCk......kCbk']
    ];

    /* ---------- The neighbours ---------- */

    const IRON = {k: '#1d1528', L: '#a3b0cf', B: '#67718f', D: '#434a66', Y: '#ffec94', O: '#ffa02e', E: '#e24a1e', q: '#cfc3cf', x: '#8f8296'};
    const STOVE = [
        '..kkkkk.........',
        '..kLBDk.........',
        '...kBk..kkkk....',
        '.kkkBkkkkLDkkkk.',
        'kLLLLLLLLLLLBBDk',
        'kkkkkkkkkkkkkkkk',
        '.kLBkkkkkkkkkDk.',
        '.kLBkEOOYOOEkDk.',
        '.kLBkOkYYYkOkDk.',
        '.kLBkOYYYYYOkDk.',
        '.kLBkkkkkkkkkDk.',
        '.kLBkEOYOYOEkDk.',
        '.kLBBkkkkkkkBDk.',
        '.kBBBBBBBBBDDDk.',
        '..kkkkkkkkkkkk..'
    ];
    const PAWS = [['..kLBk...kLBk...', '..kBBBk..kBBBk..', '..kkkkk..kkkkk..'], ['...kLBk.kLBk....', '..kBBBk.kBBBk...', '..kkkkk.kkkkk...']];
    const stove = body => PAWS.map(paws => [...body, ...paws]);
    const CINDER = {
        side: stove(STOVE),
        front: stove(over(STOVE, 3, 6, ['kkkkkkkkk', 'kEOYYYOEk', 'kOkYYYkOk', 'kOYYYYYOk', 'kkkkkkkkk', 'kEOYOYOEk'])),
        back: stove(over(STOVE, 4, 6, ['BBBBBBBBB', 'BkkkkkkkB', 'BDDDDDDDB', 'BkkkkkkkB', 'BDDDDDDDB', 'BBBBBBBBB', 'BBBBBBBBB']))
    };

    const PETAL = {k: '#22102e', v: '#e0c2ff', V: '#ab6df2', U: '#6f3bb8', Y: '#ffd35c', y: '#fff0a6', S: '#6cc45e', s: '#2f8050', T: '#dd7a4c', t: '#f7ad80', q: '#96452c'};
    const BLOOM = [
        '....kkkk.kkkk...',
        '...kvvVkkVVVUk..',
        '.kkkvVkyyykVUkkk',
        'kvVVkyYYYYYkVVVk',
        'kvVVkYkYYkYkVVUk',
        'kVVUkYYYYYYkVUUk',
        '.kkkkkYkkYkkkkk.',
        '..kvVVkYYkVVUk..',
        '..kVVUkkkkVUUk..',
        '...kkk.kSk.kk...',
        'kkk....kSk...kkk',
        'kSSkk..kSk.kkSSk',
        '.kkSSkkkSkkSSkk.'
    ];
    const POT = ['..kkkkkkkkkkkk..', '..kttTTTTTTTqk..', '..kkTTTTTTTqkk..', '...ktTTTTTTqk...', '....kkkkkkkk....'];
    const ROOTS = [['...kqk....kqk...', '..kqqk...kqqk...'], ['....kqk.kqk.....', '....kqqkkqqk....']];
    /* It leans into the way it goes, and further on every other step. */
    const flower = (bloom, by) => [ROOTS[0], ROOTS[1]].map((roots, n) => [...lean(bloom.map(row => `..${row}..`), [3, 3, 3, 3, 3, 2, 2, 2, 2, 1, 1].map(k => Math.round(k * by[n] / 3))), ...[...POT, ...roots].map(row => `..${row}..`)]);
    const VIOLET = {
        side: flower(BLOOM, [1, 2]),
        front: flower(BLOOM, [-1, 1]),
        back: flower(over(BLOOM, 4, 2, ['kkSSSSkk', 'kSSssSSk', 'kSSSsSSk', 'kkSSSSkk', ' kkSSkk ', ' VkSskV ']), [-1, 1])
    };

    const TIN = {k: '#12222c', M: '#69d9be', m: '#d2fff2', N: '#2c9184', W: '#ffffff', w: '#c9dbe2', E: '#e2414d', i: '#143038', y: '#fff3a6'};
    const LID_SHUT = ['................', '................', '................', '.kkkkkkkkkkkkkk.', 'kmmmmmmmmmmmmMNk', 'kMMMMMMMMMMMNNNk', 'kkkkkkkkkkkkkkkk'];
    const LID_OPEN = ['..........kkkk..', '......kkkkmmmMk.', '..kkkkmmmmMMMNk.', '.kmmmmMMMMNNkkk.', 'kMMMNNNNkkkkiik.', 'kNkkkkkiiyiiyik.', 'kkkkkkkkkkkkkkk.'];
    const LABEL = ['.kmMWWWWWWWWMNk.', '.kmMWEEWWEEWMNk.', '.kmMWWEEEEWWMNk.', '.kmMWWEEEEWWMNk.', '.kmMWEEWWEEWMNk.', '.kmMWWWWWWWWMNk.', '.kMMMMMMMMMNNNk.', '.kkkkkkkkkkkkkk.'];
    const PEGS = [['...kNk....kNk...', '...kNNk...kNNk..', '...kkkk...kkkk..'], ['....kNk..kNk....', '...kNNk..kNNk...', '...kkkk..kkkk...']];
    const tin = label => [[...LID_SHUT, ...label, ...PEGS[0]], [...LID_OPEN, ...label, ...PEGS[1]]];
    const SWIRL = ['EEWWEEWW', 'EWWEEWWE', 'WWEEWWEE', 'WEEWWEEW', 'EEWWEEWW', 'EWWEEWWE'];
    const MINTY = {side: tin(over(LABEL, 4, 0, SWIRL)), front: tin(over(LABEL, 4, 0, SWIRL)), back: tin(over(LABEL, 4, 0, ['MMMMMMMM', 'MNNNNNNM', 'MMMMMMMM', 'MNNNNMMM', 'MMMMMMMM', 'MMMMMMMM']))};

    const PUDDING = {k: '#2e1420', c: '#fffbe0', C: '#f9e4ae', e: '#dba765', A: '#8f4522', a: '#d18a45', W: '#ffffff', w: '#a9b4d6', x: '#6f7aa8', b: '#a9b4d6'};
    const FLAN = [ // three moulded steps, sauce in a pool on top, and somebody's spoon left in it
        '............kk..',
        '...........kWwk.',
        '...........kWxk.',
        '....kkkkkkkkwk..',
        '...kaaAAAAAwkk..',
        '...kAAAcAAACAk..',
        '..kkcAcCCAeeekk.',
        '.kccCCCCCCCCCeek',
        '.kcCkCkCCkCkCeek',
        'kkcCCkCCCCkCCeek',
        'kccCeeCCeeCCeeek'
    ];
    const PLATE = ['kkkkkkkkkkkkkkkk', 'kWWWWWWWWWWWwwwk', '.kkwwwwwwwwxxkk.', '...kkkkkkkkkk...'];
    const TOES = [['...kwk....kwk...', '...kwwk...kwwk..', '...kkkk...kkkk..'], ['....kwk..kwk....', '...kwwk..kwwk...', '...kkkk..kkkk...']];
    const flan = body => TOES.map((toes, n) => [...lean(body, n ? [0, 0, 0, 0, 0, 0] : [-1, -1, -1, -1, -1, -1]), ...PLATE, ...toes]);
    const CUSTARD = {side: flan(FLAN), front: flan(over(FLAN, 3, 8, ['kCkCCkCk', 'CkCCCCkC'])), back: flan(over(FLAN, 3, 8, ['CCCCCCCCC', 'CCCCCCCCC']))};

    const NEIGHBOURS = [{name: 'Cinder', art: CINDER, colours: IRON}, {name: 'Violet', art: VIOLET, colours: PETAL}, {name: 'Minty', art: MINTY, colours: TIN}, {name: 'Custard', art: CUSTARD, colours: PUDDING}];

    /*
     * Gold foil round anybody: the outline stays, the inside becomes creases that follow no body. torn is how many tenths
     * of the wrapping have come off, from the edges inwards; what is underneath shows its own colours.
     */
    const FOIL = {k: '#3a1d10', 1: '#fffbe2', 2: '#ffdf73', 3: '#e0a02c', 4: '#9c5a18'};
    const FOLDS = [[2, 1, 2], [8, 0, 1], [14, 3, 3], [5, 5, 3], [11, 6, 2], [1, 8, 1], [7, 9, 2], [14, 10, 4], [3, 13, 3], [10, 13, 1], [6, 17, 4], [13, 17, 3], [1, 18, 2]];
    /* The shade of the crease that a pixel lies in; where two creases meet there is a bright ridge. */
    function crease(x, y) {
        const near = FOLDS.map(([fx, fy, shade]) => [Math.abs(x - fx) + Math.abs(y - fy) * 1.2 + Math.abs(x - fx + y - fy) * 0.4, shade]).sort((a, b) => a[0] - b[0]);
        return near[1][0] - near[0][0] < 0.8 ? near[0][1] === 1 ? 3 : 1 : near[0][1];
    }
    function wrap(rows, colours, left = 0) {
        const torn = Math.round(left * Math.min(1, rows.length / 15)); // small ones keep a piece of foil to the very end
        const W = rows[0].length, inside = (x, y) => rows[y] && rows[y][x] && rows[y][x] !== '.';
        const palette = {...Object.fromEntries(Object.entries(colours).map(([key, c]) => [`_${key}`, c])), ...FOIL}, out = [];
        rows.forEach((row, y) => {
            const line = [];
            for (let x = 0; x < W; x++) {
                if (!inside(x, y)) { line.push('.'); continue; }
                const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
                const off = torn && y > rows.length - 1 - torn - (x * 7 % 4) || torn > 3 && y < torn - 3 + (x * 5 % 3);
                line.push(off ? `_${row[x]}` : edge ? 'k' : String(crease(x, y)));
            }
            out.push(line);
        });
        return {rows: out, colours: palette};
    }
    const EMPTY_FOIL = [['....kk....', '..kk21k...', '.k122k3kk.', 'k13k22134k', '.k3421k4k.', '..kk43kk..', '....kk....'], ['.kk.......', 'k12kkk....', 'k3212k4kk.', '.k43k2213k', '..kk3412k.', '....kk4k..', '......k...'], ['..........', '.kkk..kkk.', 'k122kk213k', 'k34123324k', '.kk43k4kk.', '...kk.k...', '..........']];

    /* ---------- What lies in the street ---------- */

    const METAL = {
        k: '#2a1420', S: '#e6d3c0', s: '#fff8ea', x: '#96765f', z: '#bfa48f', Y: '#c26e42', U: '#ef9a62', u: '#ffd0a6', y: '#9a4d2c', B: '#7fc4c0', b: '#d3f7f0', n: '#2e6d70',
        G: '#f5bd3f', g: '#fff3b0', o: '#a8641c'
    };
    const COINS = [['.sS.', 'sSSx', '.xx.'], ['.uU.', 'uUUy', '.yy.']]; // silver and copper, as they fly
    /* Loose change as it lies about: flat, leaning on its edge, one on another. Twice in silver, and in copper. */
    const FLAT = ['.kkkk.', 'ksSSSk', 'kSxxSk', 'kxSSxk', '.kkkk.'], LEANING = ['.kk..', 'ksSk.', 'ksxSk', 'kSxSk', '.kSxk', '..kk.'], PAIR = ['..kkkk.', '.kUUUyk', '.kUyyyk', 'kkkkyk.', 'ksSSkk.', 'kSxxSk.', '.kkkk..'];
    const copper = rows => rows.map(row => row.replace(/[sSx]/g, key => ({s: 'u', S: 'U', x: 'y'})[key]));
    const CHANGE = [FLAT, copper(FLAT), LEANING, copper(LEANING), PAIR, FLAT, copper(FLAT)];
    /* An eight-sided brass token with a keyhole stamped through it, seen a little from above. A glint crosses it now and then. */
    const BRASS = [
        '...kkkkk...',
        '..kgggGGk..',
        '.kgGGGGGok.',
        'kgGGkkkGGok',
        'kgGGkkkGGok',
        'kgGGGkGGGok',
        'kGGGkkkGGok',
        '.kGGGGGGok.',
        '.kyGGGGoyk.',
        '..kyyyyyk..',
        '...kkkkk...'
    ];
    const TOKEN = [BRASS, ...[4, 8, 12].map(n => BRASS.map((row, y) => [...row].map((c, x) => 'Ggo'.includes(c) && (x + y === n || x + y === n + 1) ? 's' : c).join('')))];

    const FOUND = {
        k: '#24122a', G: '#f2b63c', g: '#fff0a8', o: '#a5681f', W: '#ffffff', w: '#d9cfe6', x: '#8b83a8', R: '#e2555c', r: '#ffa49a', B: '#4f8fd6', b: '#b5e0ff', n: '#2b4f98',
        P: '#f3e2bd', p: '#c9a878', V: '#9b6be0', M: '#5fc9a8', m: '#c2ffe6', N: '#2b8676'
    };
    const TREATS = {
        key: ['............', '..kkkk......', '.kgGGok.....', 'kgokkGok....', 'kGk..kGkkkkk', 'kGk..kGGGGGk', 'kGokkGokkoGk', '.koGGok.kGGk', '..kkkk..kGok', '.........kk.', '............', '............'],
        stamp: ['k.kk.kk.kk.k', 'kWWWWWWWWWWk', '.WbbbbbbbbW.', 'kWbbbbRRbbWk', 'kWbbbbRRbbWk', '.WbMbbbbbbW.', 'kWMMMbbMbbWk', 'kWMMMMMMMMWk', '.WNNNNNNNNW.', 'kWWWWWWWWWWk', 'k.kk.kk.kk.k', '............'],
        ticket: ['............', '............', 'kkkkkkkkkkk.', 'kPPPPkPPPPwk', 'kPRRPPPRRPk.', '.kRRPkPRRPPk', '.kRRPPPPPPk.', 'kPRRPkPRRRPk', 'kppppppppPk.', 'kkkkkkkkkkk.', '............', '............'],
        marble: ['............', '...kkkkk....', '..kbbBBBk...', '.kbWWBRRBk..', 'kbWWBRRBBBk.', 'kbBBRRBBGBk.', 'kBBRRBBGGnk.', 'kBRRBBGGBnk.', '.kRBBGGBnk..', '..kBBBnnk...', '...kkkkk....', '............'],
        button: ['............', '...kkkkkk...', '..kmmMMMMk..', '.kmMNNNNMMk.', 'kmMNkMMkMMNk', 'kmMNMMMMmMNk', 'kMMNMMMMmMNk', 'kMMNkMMkmMNk', '.kMMmmmmMNk.', '..kMMNNNNk..', '...kkkkkk...', '............'],
        spoon: ['.........kk.', '........kWwk', '.......kWwk.', '......kWwk..', '.....kWwk...', '..kkkkwk....', '.kWwwwk.....', 'kWwxxwk.....', 'kwxxwwk.....', 'kwwwwxk.....', '.kwxxk......', '..kkk.......']
    };

    /* A spare purse for every life left. */
    const LIFE = ['...kk.kk...', '.kkgGkgGkk.', 'kgGGGGGGGok', 'kkoooooookk', '.kLRRRRRDk.', 'kLRReRReRDk', 'kLsRsRsRsDk', '.kDDDDDDdk.', '..kkkkkkk..'];

    return {over, lean, LEATHER, CLASP, NEIGHBOURS, FOIL, wrap, EMPTY_FOIL, METAL, COINS, CHANGE, TOKEN, FOUND, TREATS, LIFE};
});

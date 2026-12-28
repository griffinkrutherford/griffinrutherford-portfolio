/*
 * Pixel art for worlds 7 to 9, made for this site. One character is one pixel, like in maze-art.js.
 * What these worlds are built of is made in maze-dream-skin.js, because it moves.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeDreamArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* The One Who Stayed: a suitcase that was packed for one night, years ago. It has slippers now, a lamp, and moss. Its eyes are drawn apart, because they move. */
    const STAYED = {
        rows: [
            '..........kkkkk...........', '.........kbbbbbk....kk....', '.gg......kbkkkbk...kmmk...', 'gGGgkkkkkkbkkkbkkkkmMMmkk.', 'kgGGgCCCCCCCCCCCCCCkwwkCCk',
            'kCgGgCRRRCCCCCCCCCCkwwkCCk', 'kcCgCCRYRccccccccccccccCck', 'kkkkkkkkkkkkkkkkkkkkkkkkkk', '.kiiiiiiiiiiiiiiiiiiiiiik.', '.kiiiiiiiiiiiiiiiiiiiiiik.',
            '.kiiiiiiiiiioiiiiiiiiiiik.', '.kiiiiiiiiioooiiiiiiiiiik.', '.kiiiiiiiioooooiiiiiiiiik.', '.kiiiiiiiiiyyyiiiiiiiiiik.', '.kiiiiiiiioooooiiiiiiiiik.',
            'kkkkkkkkkkkkkkkkkkkkkkkkkk', 'kCCCCbbCCCCCCCCCCCCbbCCCCk', 'kCWWWbybCCBBBBCCCCCbybgCCk', 'kCWrWbbCCCBYYBCCCrCbbgGgCk', 'kCWWWCCCCCBBBBCCrrrCCgGGgk',
            'kCCCCCCCCCCCCCCCCrCCCCgGGg', 'kccccccccccccccccccccccggk', 'kkkkkkkkkkkkkkkkkkkkkkkkkk', '..kPPpPk..........kPPpPk..', '.kPPPPPk..........kPPPPPk.',
            '.kkkkkkk..........kkkkkkk.'
        ], colours: {k: '#2c1a1c', C: '#4f9c94', c: '#2c625e', b: '#1e4644', y: '#ffd95a', g: '#a4c85c', G: '#5c8a3c', m: '#e8604c', M: '#ffd0b8', w: '#fff0dc', R: '#d8483c', Y: '#ffe08a', i: '#4a2430', o: '#f0a04c', W: '#fff6e0', r: '#d8483c', B: '#e0a040', P: '#e88ca4', p: '#ffe0e8'},
        second: {k: '#181428', C: '#cc7092', c: '#863e60', b: '#5c2844', y: '#ffb0c8', g: '#f0c060', G: '#b07830', m: '#8c60c8', M: '#e8d8ff', w: '#fff0dc', R: '#3c9c8c', Y: '#ffe08a', i: '#241c40', o: '#6cc4e0', W: '#fff6e0', r: '#d8483c', B: '#5c78c8', P: '#7cc48c', p: '#e0ffe4'}
    };
    /* Wide Awake: a bed, and somebody in it who has been trying for years. From wide open to asleep; what looks about is drawn apart. */
    const EYES = [
        ['.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.'],
        ['.kNkpppppppppppppppppkNk.', '.kNkpPPPPPpppppPPPPPpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.'],
        ['.kNkpppppppppppppppppkNk.', '.kNkpppppppppppppppppkNk.', '.kNkpPPPPPpppppPPPPPpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.', '.kNkpWWWWWpppppWWWWWpkNk.'],
        ['.kNkpppppppppppppppppkNk.', '.kNkpppppppppppppppppkNk.', '.kNkpppppppppppppppppkNk.', '.kNkpppppppppppppppppkNk.', '.kNkpkkkkkpppppkkkkkpkNk.', '.kNkpPPPPPpppppPPPPPpkNk.']
    ];
    const HEAD = [
        '........h...hh..h........', '.......hhh.hhhhhh.h......', '..kkkkkhhhhhhhhhhhkkkkk..', '.kNNNNkhhhhhhhhhhhkNNNNk.', '.kNkkkkhhhhhhhhhhhkkkkNk.',
        '.kNkpppppppppppppppppkNk.'
    ], QUILT = [
        '.kNkpbbbbbppqppbbbbbpkNk.', '.kNkSSpppppppppppppSSkNk.', 'kkkkkppkkkkkkkkkkkppkkkkk', 'kwwwkppkwwwwwwwwwkppkwwwk', 'kWWWWkkWWWWWWWWWWWkkWWWWk',
        'kDDDDDDDDDDDDDDDDDDDDDDDk', 'kDYDdDDYDdDDYDdDDYDdDDYDk', 'kDDdddDDdddDDdddDDdddDDDk', 'kDDDdDYDDdDYDDdDYDDdDYDDk', 'kdDDDDDdDDDDdDDDDdDDDDdDk',
        'kkkkkkkkkkkkkkkkkkkkkkkkk', '.kNNk...............kNNk.', '.kkkk...............kkkk.'
    ];
    const AWAKE = {
        rows: EYES.map(rows => [...HEAD, ...rows, ...QUILT]),
        colours: {k: '#2a1c44', h: '#8a4a3a', N: '#a8683c', S: '#e8e4ff', W: '#ffffff', p: '#f4c0a0', P: '#b8705c', q: '#e0967c', b: '#b88aa8', w: '#e8f0ff', D: '#6a58b0', d: '#8f7fd8', Y: '#ffd95a'},
        second: {k: '#2a1c44', h: '#d8a040', N: '#4c7c8c', S: '#fff0d0', W: '#ffffff', p: '#e0a890', P: '#a06050', q: '#cc8470', b: '#a8708c', w: '#e8f0ff', D: '#d0705c', d: '#f09c80', Y: '#fff0b0'}
    };

    const FRUIT = {
        milk: ['............', '..CCCCCCCC..', '..CWWWWWWC..', '..CWWWWWWCMM', '..CWWWWWWC.M', '..CWWMWWWC.M', '..CWWWMMWC.M', '..CWWWMMWCMM', '..CWWMWWWC..', '..CWWWWWWC..', '...CCCCCC...', '............'],
        teacup: ['....S..S....', '...S..S.....', '....S..S....', '............', '.WWWWWWWWW..', '.WTTTTTTTWWW', '.WWWWWWWWW.W', '.WWRWRWRWW.W', '.WWWRWRWWWWW', '..WWWWWWW...', 'BBBBBBBBBBB.', '.BBBBBBBBB..'],
        fork: ['..CC....CC..', '..CW....WC..', '..CW....WC..', '..CW....WC..', '..CW....WC..', '..CWW..WWC..', '...CWWWWC...', '....CWWC....', '.....WC.....', '.....WC.....', '.....WC.....', '.....CC.....']
    };
    /* Things that stand on the floor. */
    const MARKS = {
        crown: ['.HYYYYO.', 'HHYYYYYO', 'HYYYYYYO', 'HYYYYYYO', 'YYYYYYOO', 'YYYOOYYO', '.YY..YO.', '.YO..YO.'],
        door: ['FFFFFFFFFFFF', 'FNNNNNNNNNNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBKBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGG.BBNF', 'FF.......BFF'],
        knocker: ['H..H..H', '.H.H.H.', '.......', 'HH...HH', '.......', '.H.H.H.', 'H..H..H']
    };
    const PALETTE = {
        W: '#ffffff', S: '#b9b0d0', H: '#fff3a6', Y: '#ffd93d', O: '#d08a14', C: '#9fd0ee', M: '#ffc9b8', T: '#a85a2a', R: '#ff6f8f', B: '#7a3a1c', K: '#ffd76a',
        F: '#f3e4c4', N: '#1a1020', G: '#ffe9a8'
    };
    return {STAYED, AWAKE, FRUIT, MARKS, PALETTE, WORLDS: ['flesh', 'house', 'hum', 'hollow']};
});

/*
 * Pixel art for worlds 7 to 9, made for this site. One character is one pixel, like in maze-art.js.
 * What these worlds are built of is made in maze-dream-skin.js, because it moves.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeDreamArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* The One Who Stayed: your shape, left in the house for years. A left half, mirrored; its eyes are drawn apart, because they move. */
    const STAYED = {
        rows: [
            '.......kkk...', '......kgGGk..', '......kGGok..', '.kkkkkkkGokkk', 'kgggGGGGGGGGG', 'kGGGGGGGGGGGG', 'koooooooooooo', '.kLLRRDRRRDRR', '.kLRRRDRRRDRR', 'kLLRRRRRRRRRR', 'kLRRRRRRRRRRR', 'kLRRRRRRRRRRR', 'kLRRRRRRRRRRR',
            'kLRRRRRRRRRRR', 'kLRkRRRRRRRRR', 'kLkskRRRRRRRR', 'kRRksskkRRRRR', 'kRRRkksskkkkk', 'kRRRRRkkssskk', 'kRRRRRRRkkkss', 'kDRRRRRRRRRkk', '.kDDDDDDDDDDD', '..kkkkkkkkkkk', '...kCCCk.....', '...kbbbk.....'
        ], colours: {k: '#2c2a1c', R: '#b3a56e', L: '#ded4a0', D: '#7c7148', G: '#8f9a86', g: '#c6d2bc', o: '#59634f', s: '#fff8dc', C: '#8d8468', b: '#4c4632'},
        second: {k: '#241a30', R: '#a86a86', L: '#e8b4bc', D: '#6c3c5c', G: '#7c9cb4', g: '#c0dcec', o: '#44607c', s: '#fff4e4', C: '#84607c', b: '#44304c'}
    };

    const FRUIT = {
        milk: ['............', '..CCCCCCCC..', '..CWWWWWWC..', '..CWWWWWWCMM', '..CWWWWWWC.M', '..CWWMWWWC.M', '..CWWWMMWC.M', '..CWWWMMWCMM', '..CWWMWWWC..', '..CWWWWWWC..', '...CCCCCC...', '............'],
        teacup: ['....S..S....', '...S..S.....', '....S..S....', '............', '.WWWWWWWWW..', '.WTTTTTTTWWW', '.WWWWWWWWW.W', '.WWRWRWRWW.W', '.WWWRWRWWWWW', '..WWWWWWW...', 'BBBBBBBBBBB.', '.BBBBBBBBB..'],
        fork: ['..CC....CC..', '..CW....WC..', '..CW....WC..', '..CW....WC..', '..CW....WC..', '..CWW..WWC..', '...CWWWWC...', '....CWWC....', '.....WC.....', '.....WC.....', '.....WC.....', '.....CC.....']
    };
    /* Things that stand on the floor. */
    const MARKS = {
        tooth: ['WWW', 'WWS', 'W.S'],
        crown: ['.HYYYYO.', 'HHYYYYYO', 'HYYYYYYO', 'HYYYYYYO', 'YYYYYYOO', 'YYYOOYYO', '.YY..YO.', '.YO..YO.'],
        door: ['FFFFFFFFFFFF', 'FNNNNNNNNNNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBKBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGGBBBNF', 'FNGGGGG.BBNF', 'FF.......BFF'],
        knocker: ['H..H..H', '.H.H.H.', '.......', 'HH...HH', '.......', '.H.H.H.', 'H..H..H']
    };
    const PALETTE = {
        W: '#ffffff', S: '#b9b0d0', H: '#fff3a6', Y: '#ffd93d', O: '#d08a14', C: '#9fd0ee', M: '#ffc9b8', T: '#a85a2a', R: '#ff6f8f', B: '#7a3a1c', K: '#ffd76a',
        F: '#f3e4c4', N: '#1a1020', G: '#ffe9a8'
    };
    return {STAYED, FRUIT, MARKS, PALETTE, WORLDS: ['flesh', 'house', 'hum', 'hollow']};
});

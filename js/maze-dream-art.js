/*
 * Pixel art for worlds 7 to 9, drawn by hand for this site. One character is one pixel, like in maze-art.js.
 * What these worlds are built of is made in maze-dream-skin.js, because it moves.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeDreamArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* Heads only; they share their feet with the first four. LOOKS says which look each one is. */
    const LOOKS = [11, 12, 13, 14, 15, 16, 21];
    const HEADS = [[ // Number Nine: wool, and a dark little face
        '....WWW.WWW...',
        '..WWWLWWWWLWW.',
        '.WWWWWWWWWWWW.',
        'WWLWWWWWWWWLWW',
        'WWWBBBBBBBBWWW',
        'WWBBBBBBBBBBWW',
        'LWBBBBBBBBBBWL',
        'WWBBBBBBBBBBWW',
        'WWWBBBBBBBBWWW',
        '.WWWLWWWWWLWW.',
        '..WWWWLWWWWWW.'
    ], [ // Downstairs: everything it has points up
        'LL..........BB',
        '.LL..L..B..BB.',
        '.LLL.LLBB.BBB.',
        '..LLLLBBBBBB..',
        '...LLBBBBBB...',
        '...LBBBBBBB...',
        '...LBBBBBBB...',
        '..LLBBBBBBBB..',
        '..LBBBBBBBBD..',
        '..LBBBBBBBBD..',
        '..BBBBBBBBDD..'
    ], [ // Molly: a back tooth
        '..WWWL..LBBB..',
        '.WWWWBBBBBBBB.',
        'WWWBBBBBBBBBBD',
        'WWBBBBBBBBBBBD',
        'LBBBBBBBBBBBBD',
        'LBBBBBBBBBBBBD',
        'LBBBBBBBBBBBDD',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBDD.',
        '..BBBBBBBBDD..'
    ], [ // Auntie: she comes with the frame
        '......DD......',
        'WWWWWWWWWWWWWW',
        'WLLLDDDDDDLLLW',
        'WLDDDDDDDDDDLW',
        'WLDBBBBBBBBDLW',
        'WLBBBBBBBBBBLW',
        'WLBBBBBBBBBBLW',
        'WLBBBBBBBBBBLW',
        'WLDBBBDDBBBDLW',
        'WLLDBBBBBBDLLW',
        'WWWWWWWWWWWWWW'
    ], [ // Knock Knock: a door on feet
        '..DDDDDDDDDD..',
        '..DLLLLLLLLD..',
        '..DLBBBBBBLD..',
        '..DLBBBBBBLD..',
        '..DBBBBBBBBD..',
        '..DBBBBBBBBD..',
        '..DBBBBBBBBD..',
        '..DLBBBBBBLD..',
        '..DLLLLLLWWD..',
        '..DLBBBBBWWD..',
        '..DLBBBBBBLD..'
    ], [ // Almost You: nearly round
        '....LLBBBB....',
        '..LLLBBBBBBB..',
        '.LLBBBBBBBBBB.',
        '.LBBBBBBBBBBB.',
        'LLBBBBBBBBBBBB',
        'LBBBBBBBBBBBBB',
        'LBBBBBBBBBBBBD',
        'LBBBBBBBBBBBBD',
        'LBDDDDDDDDDDBD',
        '.BBDWDWDWDDBD.',
        '.BBBDDDDDDBDD.'
    ], [ // Choir: three heads, one note
        '..LL......BB..',
        '.LLLB.LB.BBBB.',
        '.LLBBLLBBBBBB.',
        '.LBBBLBBBBBBB.',
        '.LBBBBBBBBBBB.',
        '.LBBBBBBBBBBB.',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBBD.',
        '.LBBBDDDDBBBD.',
        '.BBBBDDDDBBBD.',
        '.BBBBBDDBBBDD.'
    ]];
    const BODIES = [
        {L: '#cfd0ea', B: '#4b4664', D: '#2c2840', W: '#ffffff'}, {L: '#ffd0a8', B: '#f08a5d', D: '#a94f38', W: '#ffffff'},
        {L: '#fff6dc', B: '#eadfb8', D: '#a8986a', W: '#ffffff'}, {L: '#7a4a20', B: '#f0c8a0', D: '#6a6478', W: '#e6b44c'},
        {L: '#e2885a', B: '#b5532e', D: '#6e2c18', W: '#ffd76a'}, {L: '#f2efb8', B: '#cfc873', D: '#6f6a2c', W: '#fffbe0'},
        {L: '#e8fbff', B: '#9adbe8', D: '#2c5a78', W: '#ffffff'}
    ];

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
    return {LOOKS, HEADS, BODIES, FRUIT, MARKS, PALETTE, WORLDS: ['flesh', 'house', 'hum', 'hollow']};
});

/*
 * The creatures of Carry the One, made for this site: what lives on a circuit board and has nothing against being there.
 * Same notation as shooter-enemies.js: one character is one pixel, rows are the left half, later frames list only the rows that change.
 * A row of 16 is whole already: whoever looks to one side has no mirror image.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK5Enemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        chiplet: {L: '#b8fff0', B: '#30c8b0', D: '#187880', K: '#08182c', W: '#ffffff', A: '#ffd257', C: '#ff8cb0', E: '#ffffff'},
        floppymoth: {L: '#ffd0f0', B: '#f060b8', D: '#982c88', K: '#240c30', W: '#ffffff', A: '#ffe9a8', C: '#fff6e0', E: '#c8d4e8'},
        cartsnail: {L: '#d8d0ff', B: '#8878e8', D: '#4c3ca4', K: '#140c34', W: '#ffffff', A: '#ff8058', C: '#fff0c0', E: '#a8f070'},
        joyfellow: {L: '#ffe8a0', B: '#f0a838', D: '#a85c20', K: '#28100c', W: '#ffffff', A: '#58e0f0', C: '#ff4c6c', E: '#c0c8dc'},
        firstbug: {L: '#ffc0a8', B: '#ff5c50', D: '#b02848', K: '#200c20', W: '#ffffff', A: '#fff0c8', C: '#ff8cb0', E: '#ffe8d0'},
        twobit: {L: '#d0f4ff', B: '#58b8ff', D: '#2c60c0', K: '#0c1038', W: '#fff4c0', A: '#d07018', C: '#ffc030', E: '#e8f0ff'},
        bitling: {L: '#ffffff', B: '#a8f070', D: '#409848', K: '#0c2414', W: '#ffffff', A: '#ffd257', C: '#ff8cb0', E: '#ffffff'},
        romblock: {L: '#90a0c8', B: '#4c5c90', D: '#283460', K: '#0a0e24', W: '#c8d4f0', A: '#d8a840', C: '#8c6420', E: '#687cb8'}
    };

    const SPRITES = {
        /* A chip on tiptoe. It has been soldered once and did not care for it. */
        chiplet: [[
            '........', '..LLLLLL', '.LBBBBDK', 'ALBBBBBB', 'ALBBKKBB', '.LBKWKKB', 'ALBKKKKB', 'ALBKKKKB',
            '.LBCKKBB', 'ALBBBBKB', 'ALBBBBBK', '.DBBBBBB', '..DDDDDD', '...A..A.', '...A..A.', '..AA.AA.'
        ], {0: '..LLLLLL', 1: '.LBBBBDK', 2: 'ALBBBBBB', 3: 'ALBBKKBB', 4: '.LBKWKKB', 5: 'ALBKKKKB', 6: 'ALBKKKKB', 7: '.LBCKKBB', 8: 'ALBBBBKB', 9: 'ALBBBBBK', 10: '.DBBBBBB', 11: '..DDDDDD', 12: '...A..A.', 13: '..A..A..', 14: '.AA.AA..', 15: '........'}],
        /* A moth whose body is a disk, and whose good side is the label. */
        floppymoth: [[
            '........', 'AA......', 'ALAALLLL', 'ALLABEEE', 'ALLABEKE', '.ALABEKE', '.AALBBBB', '..ALCCCC',
            '..LLCKWC', '.LLBCKKC', '.LABCKKC', 'LAABACCK', 'LA.BCCCC', '...DCCCC', '...DDDDD', '........'
        ], {1: '........', 2: '...ALLLL', 3: 'AA.ABEEE', 4: 'ALAABEKE', 5: 'ALLABEKE', 6: '.ALLBBBB', 7: '.LALCCCC', 10: '..LBCKKC', 11: '..LBACCK', 12: '...BCCCC'}, {1: '........', 2: '....LLLL', 3: '...ABEEE', 4: '..AABEKE', 5: '.AALBEKE', 6: 'AALLBBBB', 7: 'ALLLCCCC', 8: 'AALBCKWC', 9: '...BCKKC', 10: '...BCKKC', 11: '...BACCK', 12: '...BCCCC'}],
        /* A snail that carries its whole game with it. */
        cartsnail: [[
            '......LLLLLLLLLL', '......LBBBBBBBBD', '......LDBDBDBDBD', '......LDBDBDBDBD', '.KK...LBBBBBBBBD', 'KWK.KKLBCCCCCCBD', 'KKK.WKLBCAACCCBD', '.E.KKKLBCAACACBD',
            '.E..E.LBCCCAAABD', '.EEEE.LBCCCCACBD', 'EEEEEELBBBBBBBBD', 'ECEEEEDDDDDDDDDD', 'EEEEEEEEEEEEEEE.', '.KKEEEEEEEEEEEEE', '..EEEEEEEEEEEEEE', '...W.W.W.W.W.W..'
        ], {4: '......LBBBBBBBBD', 5: 'KKK.KKLBCCCCCCBD', 6: 'KWK.WKLBCAACCCBD', 7: 'KKKKKKLBCAACACBD', 15: '..W.W.W.W.W.W...'}],
        /* The stick leans toward wherever it means to go. The two buttons are its cheeks. */
        joyfellow: [[
            '.....CCC', '....CCCC', '....CWCC', '....CCCC', '.....CCC', '......KE', '......KE', '...LLLLL',
            '..LBBBBB', '.LBBKKBB', '.LBKWKKB', '.LBKKKKB', 'LBBBKKBK', 'LAABBBBB', 'DDDDDDDD', '.KK...K.'
        ], {0: '...CCCCCC.......', 1: '..CCWCCCCC......', 2: '..CWCCCCCC......', 3: '..CCCCCCCC......', 4: '...CCCCCC.......', 5: '.....KEEK.......', 6: '......KEEK......'}, {}, {0: '.......CCCCCC...', 1: '......CCWCCCCC..', 2: '......CWCCCCCC..', 3: '......CCCCCCCC..', 4: '.......CCCCCC...', 5: '.......KEEK.....', 6: '......KEEK......'}],
        /* The first bug that was ever found in a machine was a moth. This is the second. */
        firstbug: [[
            '..C.....', '...K....', '....KEEE', '...EEEEE', '..EEKKEE', '..EKWKEE', '..EKKKEE', '..ECKKEK',
            '..LLLLLD', '.LBBBBBD', 'KLBKKBBD', '.LBKKBBD', 'KDBBBBBD', '.DBBBKKD', 'K.DDBKKD', '...DDDDD'
        ], {0: '...C....', 10: '.LBKKBBD', 11: 'KLBKKBBD', 12: '.DBBBBBD', 13: 'KDBBBKKD', 14: '..DDBKKD', 15: 'K..DDDDD'}],
        /* Nought and One. They come apart if somebody insists. */
        twobit: [[
            '................', '..LLLL...WWWWW..', '.LBBBBB.WCCCCCC.', 'LBBBBBBDWCCCCCCA', 'LBKKBKKDWCKKCKKA', 'LBWKBWKDWCWKCWKA', 'LBKKBKKDWCKKCKKA', 'LBBBBBBEECCCCCCA',
            'LBBKKBBDWCCKKCCA', 'LBBBBBBDWCCCCCCA', 'DBBBBBBDWCCCCCCA', '.DDDDDD..AAAAAA.', '..D..D....A..A..', '..D..D....A..A..', '.DD.DD...AA.AA..', '................'
        ], {0: '..LLLL..........', 1: '.LBBBBB..WWWWW..', 2: 'LBBBBBBDWCCCCCC.', 3: 'LBKKBKKDWCCCCCCA', 4: 'LBWKBWKDWCKKCKKA', 5: 'LBKKBKKDWCWKCWKA', 6: 'LBBBBBBDWCKKCKKA', 7: 'LBBKKBBEECCCCCCA', 8: 'LBBBBBBDWCCKKCCA', 9: 'DBBBBBBDWCCCCCCA', 10: '.DDDDDD.WCCCCCCA', 11: '..K..K...AAAAAA.', 12: '..D..D....A..A..'}],
        bitling: [['..LL', '.LBB', 'LBKK', 'LBWK', 'LBKK', 'DBBB', '.DDD', '..D.'], {0: '....', 1: '.LLL', 7: '.D..'}],
        /* Read only. */
        romblock: [[
            '.LLLLLLLLL', 'LBBBBBBBBB', 'LBWBBBBBBB', 'LBBBBBBBBB', 'LBBEEEEEEE', 'LBBEBBBBBB', 'LBBEBWWWBW', 'LBBEBWBWBW', 'LBBEBWWWBW', 'LBBEBBBBBB',
            'LBBEEEEEEE', 'LBBBBBBBBB', 'LBBBBBBBBB', 'DBBBBBBBBB', 'DDDDDDDDDD', '.DAADAADAA', '..AA.AA.AA', '..CC.CC.CC'
        ]]
    };
    const CAST = {k5a: {grunt: 'chiplet', wing: 'floppymoth', heavy: 'cartsnail', captor: 'joyfellow', courier: 'firstbug', splitter: 'twobit', mote: 'bitling', dancer: 'chiplet party', drifter: 'floppymoth dusk', rock: 'romblock'}};
    const FPS = {chiplet: 3, floppymoth: 7, cartsnail: 2, joyfellow: 3, firstbug: 4, twobit: 3, bitling: 4};
    /* What the world itself throws: a parcel that travels in installments, and two that change places on the way down. */
    const SHAPES = {
        parcel: ['.KKKKKKK.', 'KRRRWRRRK', 'KRRRWRRRK', 'KWWWWWWWK', 'KRRRWRRRK', 'KRRRWRRRK', '.KKKKKKK.'], parcelwaits: ['.GGGGGGG.', 'G...G...G', 'G...G...G', 'GGGGGGGGG', 'G...G...G', 'G...G...G', '.GGGGGGG.'],
        swapped: ['KKKKK....', 'KRRRK....', 'KRWRKKKKK', 'KRRRWWRRK', 'KKKKWWRRK', '...KRRRRK', '...KKKKKK']
    };
    return {PALETTES, SPRITES, CAST, FPS, SHAPES};
});

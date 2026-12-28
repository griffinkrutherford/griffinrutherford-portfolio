/*
 * The creatures of the worlds after the end, made for this site. Same notation as shooter-enemies.js, which joins
 * them to the others: one character is one pixel, rows are the left half, later frames list only the rows that change.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-deep-enemies.js'), require('./shooter-tv-enemies.js')); else root.ShooterDreamEnemies = make(root.ShooterDeepEnemies, root.ShooterTvEnemies);
})(typeof self !== 'undefined' ? self : this, function (deep, tv) {
    'use strict';

    const PALETTES = {
        chair: {L: '#ffe2a8', B: '#d09048', D: '#8a4a2a', K: '#24100e', W: '#ffffff', A: '#ff7a5c', C: '#8fe0c0', E: '#ffffff'},
        lampmoth: {L: '#ffd9e0', B: '#e8788c', D: '#9a3858', K: '#2a0c1c', W: '#ffffff', A: '#ffd257', C: '#8fe0c0', E: '#fffbd0'},
        dresser: {L: '#c8f0d8', B: '#5fae90', D: '#2f6658', K: '#0a201e', W: '#ffffff', A: '#ffd257', C: '#ff7a8c', E: '#ffffff'},
        chandelier: {L: '#fff6d0', B: '#e8c060', D: '#94682a', K: '#2a1a0c', W: '#ffffff', A: '#9fe8ff', C: '#b8a890', E: '#fffbd0'},
        doors: {L: '#c0d8ff', B: '#6f8fe0', D: '#3a4c9a', K: '#0e1230', W: '#ffffff', A: '#ffd257', C: '#ff7a8c', E: '#fff6b0'},
        teacup: {L: '#ffffff', B: '#e6eaf6', D: '#93a0c8', K: '#1c2040', W: '#ffffff', A: '#d86a5a', C: '#a8b8d8', E: '#ffffff'},
        spoon: {L: '#ffffff', B: '#cfd8ee', D: '#7f8cb8', K: '#1c2040', W: '#ffffff', A: '#d86a5a', C: '#a8b8d8', E: '#ffffff'},
        armchair: {L: '#b07ac0', B: '#7a4a94', D: '#482a62', K: '#160a22', W: '#ffffff', A: '#d0a850', C: '#c08048', E: '#ffffff'},
        molar: {L: '#fffbe8', B: '#f0e2b8', D: '#b09468', K: '#200a18', W: '#ffffff', A: '#e0405c', C: '#ff9fb0', E: '#ffffff'},
        lipmoth: {L: '#ffc0c4', B: '#ff6078', D: '#a8284c', K: '#2a0818', W: '#fff6dc', A: '#ffd257', C: '#ff9fb0', E: '#ffffff'},
        gumjaw: {L: '#ffb8d0', B: '#d8588c', D: '#7a2858', K: '#1c0616', W: '#fff6dc', A: '#ff7a6a', C: '#ffb09a', E: '#ffffff'},
        uvula: {L: '#ffd8c0', B: '#ff9068', D: '#b04838', K: '#2c0c14', W: '#ffffff', A: '#ffc0a0', C: '#5fd8c8', E: '#ffffff'},
        lozenge: {L: '#d8fff0', B: '#5fe0c0', D: '#28907c', K: '#08281f', W: '#ffffff', A: '#ffffff', C: '#ff6078', E: '#ffffff'},
        wisdom: {L: '#ffffff', B: '#dfe6c0', D: '#8f9860', K: '#1a1c10', W: '#ffffff', A: '#4a3428', C: '#ff9fb0', E: '#ffffff'},
        mouthful: {L: '#ffb8c4', B: '#ff6078', D: '#a8284c', K: '#1c0616', W: '#ffffff', A: '#ff6078', C: '#8ff0ff', E: '#ffffff'},
        gumstone: {L: '#c86088', B: '#8a3462', D: '#54183f', K: '#180512', W: '#f0e2b8', A: '#5fc8b8', C: '#c8b080', E: '#ffffff'},
    };

    const SPRITES = {
        /* ---------- 8. Room Tone: the furniture, when nobody is in ---------- */
        chair: [[
            '..LL....', '..LBLLLL', '..LBBBBB', '..LBWWBB', '..LBWKBB', '..LBBBBB', '..LBDDDD', '..LB.D.D',
            '..LB.D.D', '.LLLLLLL', '.LBBBBBB', '.DDDDDDD', '..DB....', '..DB....', '..DB....', '..DD....'
        ], {4: '..LBKWBB', 13: '.DB.....', 14: '.DB.....', 15: 'DD......'},
        {3: '..LBBBBB', 4: '..LBKKBB', 12: '...DB...', 13: '...DB...', 14: '....DB..', 15: '....DD..'}],
        lampmoth: [[
            '......LL', '.....LBB', '....LBBB', 'LL..LBAB', 'LBL.LBAB', 'LBBLBBAB', '.DBBBBBB', '..DLLLLL',
            '...AAAAA', '...A.A.A', '.....EEE', '.....EKE', '.....EEE', '......EE', '........', '........'
        ], {3: '....LBAB', 4: '....LBAB', 5: 'LLLLBBAB', 6: 'DBBBBBBB', 7: '.DDLLLLL', 9: '....A.A.'},
        {3: '....LBAB', 4: '....LBAB', 5: '....BBAB', 6: '...LBBBB', 7: '..LLLLLL', 8: '.LBAAAAA', 9: 'LBDA.A.A', 10: 'DD...EEE'}],
        dresser: [[
            'LLLLLLLL', 'LBBBBBBB', 'DDDDDDDD', '.LBBBBBB', '.LBWWBBB', '.LBWKBBB', '.DDDDDDD', '.LBBBBBB',
            '.LBBBBAA', '.DDDDDDD', '.LBBBBBB', '.LBBBBAA', '.DDDDDDD', '.DBBBBBB', '.DD.....', '.DD.....'
        ], {4: '.LBWKBBB', 5: '.LBWWBBB', 7: 'LLLLLLLL', 8: 'LKWKWKWK', 9: 'LKKKKCCC', 10: 'LBBBBBAA', 11: 'DDDDDDDD'}],
        chandelier: [[
            '.......C', '.......C', '......CC', '......LB', '.E....LB', '.E...LBB', '.L.E.LBB', '.B.E.BBB',
            'DBDL.BWK', '.DBB.BWW', '..DBBBBB', '...DDBBB', '.A...DDB', '...A...D', '.A.....A', '.......A'
        ], {4: '......LB', 5: '.E.E.LBB', 6: '.L...LBB', 12: '...A.DDB', 13: '.A.....D', 14: '...A....', 15: '.......A'},
        {8: 'DBDL.BWW', 9: '.DBB.BWK', 13: '.A.A...D', 14: '........', 15: '........'}],
        doors: [[
            '..LLLLLL', '..LBBBBB', '..LBDDDB', '..LBDBDB', '..LBDBDB', '..LBDDDB', '..LBBBBB', '..LBBBAB',
            '..LBBBBB', '..LBDDDB', '..LBDBDB', '..LBDBDB', '..LBDDDB', '..LBBBBB', '..DDDDDD', '.CCCCCCC'
        ], {1: '..LBBBBE', 2: '..LBDDBE', 3: '..LBDBBE', 4: '..LBDBBE', 5: '..LBDDBE', 6: '..LBBBBE', 7: '..LBBABE', 8: '..LBBBBE', 9: '..LBDDBE', 10: '..LBDBBE', 11: '..LBDBBE', 12: '..LBDDBE', 13: '..LBBBBE'},
        {1: '..LBBEEE', 2: '..LDBEEE', 3: '..LDBEEE', 4: '..LDBEEE', 5: '..LDBEKK', 6: '..LBBEKK', 7: '..LABEKK', 8: '..LBBEEK', 9: '..LDBEKK', 10: '..LDBKKK', 11: '..LDBKKK', 12: '..LDBKKK', 13: '..LBBKKK'}],
        teacup: [[
            '....C...', '.....C..', '....C...', '........', '.LLLLLLL', '.LAAAAAA', '.LBBBBBB', 'LLBWWBBB',
            'L.BKWBBB', 'L.BBBBBB', '.LDBBBAA', '...DBBBB', '....DDBB', 'LLLLLLLL', '.DBBBBBB', '...DDDDD'
        ].map(row => row.replace('BWW', 'BWK').replace('BKW', 'BKK')), {0: '.....C..', 1: '....C...', 2: '.....C..', 12: 'LLLLDDBB', 13: '.DBBLLLL', 14: '...DDBBB', 15: '......DD'}],
        spoon: [['..LL', '.LBB', '.BWK', '.DBB', '..DB', '...B', '...B', '...L'], {2: '.BKW'}],
        armchair: [[
            '...LLLLLLL', '..LBBBBBBB', '..LBABBBAB', '..LBBBBBBB', '..LBBABBBA', '.LLBBBBBBB', 'LBBLBABBAB', 'LBBLBBBBBB', 'LBBDDDDDDD', 'LBBLLLLLLL', 'LBBLBBBBBB', 'LBBLBBBBBB', 'LBBDDDDDDD', 'LBBBBBBBBB', 'DBBBBABBBA', 'DDDDDDDDDD', '.CC.......', '.CC.......'
        ]],

        /* ---------- 9. The Swallow: teeth, lips, and what has been said ---------- */
        molar: [[
            '...LL..L', '..LBBLLB', '.LBBBBBB', '.LBBWWWW', '.LBWWWAA', '.LBWWAAK', '.LBWWAAK', '.LBWWWAA',
            '.LBBWWWW', '.DBBBBBB', '..DBBDBB', '..LBD.DB', '..LBD..D', '..LBD...', '..DB....', '...D....'
        ], {4: '.LBBBBBB', 5: '.LBWWAAK', 6: '.LBWWWAA', 7: '.LBBWWWW', 8: '.LBBBBBB', 11: '.LBD..DB', 12: '.LBD...D', 13: '.DB.....', 14: '..D.....', 15: '........'},
        {11: '..LBD.DB', 12: '...LBD.D', 13: '...LBD..', 14: '...DB...', 15: '....D...'}],
        lipmoth: [[
            '........', '.LL.....', 'LBBLL...', 'LBBBBL..', 'DBBBBBLL', '.WWDBBBB', '.W.WWWBB', '.....WKB',
            '.....WKB', '.W.WWWBB', '.WWDBBBB', 'DBBBBBDD', 'DBBBDD..', '.DDD....', '........', '........'
        ].map((row, i) => i > 5 && i < 10 ? row.replace('..', '.D').replace(/\.(?=W)/, 'K') : row), {1: '........', 2: '........', 3: '.LLL....', 4: 'LBBBLLLL', 5: 'DBBBBBBB', 6: '.WWWDDBB', 7: '.KWKWWKB', 8: '.WKWKWKB', 9: 'DBBBWWBB', 10: '.DDBBBBB', 11: '...DDDDD', 12: '........', 13: '........'},
        {0: '..LL....', 1: '.LBBL...', 2: '.BBBBL..', 3: '.DBBBBL.', 4: '..DBBBBL', 5: '.W.WDBBB', 10: '.W.WDBBB', 11: '..DBBBBD', 12: '.DBBBBD.', 13: '.BBBBD..', 14: '.DBBD...', 15: '..DD....'}],
        gumjaw: [[
            '..LLLLLL', '.LBBBBBB', 'LBBBBBBB', 'LBWWDWWD', 'LDWWKWWK', 'DKKWKKWK', 'DKKKKKAA', 'DKKKKAAC',
            'DKKKAACC', 'DKWKKAAC', 'LDWWKWWK', 'LBWWDWWD', 'LBBBBBBB', '.LBBBBBB', '..DDDDDD', '........'
        ], {0: '........', 1: '..LLLLLL', 2: '.LBBBBBB', 3: 'LBBBBBBB', 4: 'LBWWDWWD', 5: 'LDWWKWWK', 6: 'DKWWKWWK', 7: 'DWKKWKKW', 8: 'DWWKWWKW', 9: 'LWWDWWDW', 10: 'LBBBBBBB', 11: '.LBBBBBB', 12: '..DDDDDD', 13: '........', 14: '........'}],
        uvula: [[
            '......DB', '......LB', '......LB', '.....LBB', '....LBBB', '...LBBBB', '..LBBWWW', '..LBWWCK',
            '..LBWWCK', '..DBBWWW', '..DBBBBB', '...DBBBB', '.A..DDBB', '.A...A.D', 'A...A..A', '....A..A'
        ], {7: '..LBWWCC', 8: '..LBWWCK', 12: 'A...DDBB', 13: 'A...A..D', 14: '.A..A..A', 15: '.A...A..'},
        {12: '..A.DDBB', 13: '..A..A.D', 14: '.A..A...', 15: '.A..A..A'}],
        lozenge: [[
            '........', '........', 'L.......', 'LL...LLL', 'LBL.LBBB', '.LBLBCCB', '..LBBBCC', '..LBWBBC',
            '..LBBBBC', '..LBBBCC', '.LBDBCCB', 'LBD.DBBB', 'LD...DDD', 'D.......', '........', '........'
        ], {2: '........', 3: 'LL...LLL', 5: '.LBLBBCC', 6: '..LBWBBC', 7: '..LBBCBB', 8: '..LBBCCB', 9: '..LBBBCC', 10: '.LBDBBBC', 12: 'DD...DDD', 13: '........'}],
        wisdom: [[
            '..LL....', '.LBBL...', 'LBBBBL..', 'LBBBBBLL', 'LBWWBBBB', 'LBWKBBAA', 'LBBBBBAD', 'DBBBBBAD',
            '.DBBBBAA', '.LBDBBBB', '.LBD.DBD', '.LBD..D.', '.DB.....', '..D.....', '........', '........'
        ], {0: '........', 1: '..LLL...', 4: 'LBBBBBBB', 5: 'LBKKBBAA', 9: 'LBDDBBBB', 10: 'LBD..DBD', 11: 'LBD..DD.', 12: 'DB......', 13: '.D......'}],
        mouthful: [['...C', '..CW', '..CW', '.LWK', '.LWW', 'LBBB', 'LWKW', '.LBB'], {5: 'LBBB', 6: 'LKWK', 7: 'LBBB'}],
        gumstone: [[
            '...LLL..LL', '..LBBBLLBB', '.LBBBBBBBB', '.LBWWBBBWW', 'LBBWWBBBWW', 'LBBDWDBBDW', 'LBBBBBBBBB', 'LBBBAABBBB', 'DBBAKKABBB', 'DBBBAABBBB', '.DBBBBBWWB', '.LBWWBBWWB', 'LBBWWBBDWD', 'LBBDWDBBBB', 'DBBBBBBBBB', '.DBBBBBBBD', '..DDBBBDD.', '....DDD...'
        ]]
    };


    /* Who does which job, world by world from the eighth on; see CAST in shooter-art.js. */
    const CAST = [
        {grunt: 'chair', wing: 'lampmoth', heavy: 'dresser', captor: 'chandelier', courier: 'doors', splitter: 'teacup', mote: 'spoon', dancer: 'chair party', drifter: 'lampmoth dusk', rock: 'armchair'},
        {grunt: 'molar', wing: 'lipmoth', heavy: 'gumjaw', captor: 'uvula', courier: 'lozenge', splitter: 'wisdom', mote: 'mouthful', dancer: 'molar party', drifter: 'lipmoth dusk', rock: 'gumstone'},
        ...deep.CAST,
        tv.CAST
    ];
    const FPS = {chair: 7, lampmoth: 8, dresser: 2, chandelier: 3, doors: 2, teacup: 3, molar: 3, lipmoth: 9, gumjaw: 3, uvula: 3, lozenge: 2, wisdom: 2, mouthful: 6};

    /* ---------- The bonus levels: a dancer for each, and one balloon that holds fighters, in its colours ---------- */
    Object.assign(PALETTES, {
        lantern: {L: '#ffd0b0', B: '#ff5a48', D: '#b02438', K: '#2c0818', W: '#ffffff', A: '#ffd84a', C: '#ff9ad8', E: '#fff2a0'},
        sweet: {L: '#ffe0f0', B: '#ff70b0', D: '#c02878', K: '#380828', W: '#ffffff', A: '#8affd8', C: '#ffe27a', E: '#ffffff'},
        scallop: {L: '#fff0c0', B: '#ffb050', D: '#e0583c', K: '#40101c', W: '#ffffff', A: '#7af0e8', C: '#ff8ac8', E: '#ffffff'},
        panebird: {L: '#d0fcff', B: '#48c8f0', D: '#7a50e0', K: '#0c0c30', W: '#ffffff', A: '#ffc040', C: '#ff5a98', E: '#d8ff80'},
        rocket: {L: '#ffffff', B: '#a0e8ff', D: '#4a70d8', K: '#0a1040', W: '#ffffff', A: '#ff5a70', C: '#ffe27a', E: '#ffe27a'},
        balloon: {L: '#ffe8c0', B: '#ffa040', D: '#c84a30', K: '#30101c', W: '#ffffff', A: '#ff5a80', C: '#ffe9a0', E: '#ffffff'}
    });
    Object.assign(SPRITES, {
        lantern: [['.......AA.......', '......A..A......', '.....DDDDDD.....', '....LBBBBBBD....', '...DDDDDDDDDD...', '..LBBEEAEEEBBD..', '..LBEEEAAEEEBD..', '..DDDDAAWADDDD..', '..LBEEAWWAEEBD..', '..LBEAAWWAAEBD..', '..DDDDAWWADDDD..', '...LBEEAAEEBD...', '....DDDDDDDD....', '.....DAAAAD.....', '......C.CC......', '......C..C......'], {5: '..LBBEEEAEEBBD..', 6: '..LBEEEAAEEEBD..', 7: '..DDDDAWAADDDD..', 14: '......CC.C......'}, {5: '..LBBEEEEEEBBD..', 6: '..LBEEEAEEEEBD..', 7: '..DDDDDAAADDDD..', 15: '.....C..C.......'}], // folded paper, and a flame that will not keep still: it needs no face
        sweet: [['........', '........', 'L.......', 'LB..LLLL', 'LABLBBBB', 'LBABWWBB', '.LBAWKBB', '.DABBBBC', '.DBABBCC', 'LBABBCCB', 'LABDCCBB', 'LB..DDDD', 'D.......', '........'], {2: '........', 3: 'LB..LLLL', 5: 'LBABWKBB', 6: '.LBAWWBB', 7: '.DABBCCB', 8: '.DBACCBB', 9: 'LBACBBBC', 10: 'LABDBBCC', 12: '........'}],
        scallop: [['......LL', '...LLLBB', '..LBBDBB', '.LBBDBBB', '.LBDBBDB', 'LBBDBBDB', 'LBDBBBDB', 'LBDBWWDB', 'LBDBWKDB', '.LBBWWBB', '..DBBBBA', '...DBBAA', '....DDBB', '.....LBB', '....LBBB', '....DDDD'], {0: '........', 1: '....LLLL', 7: 'LBDBWKDB', 8: 'LBDBWWDB', 10: '..DBBBAA', 11: '...DBBBA', 13: '....LBBB', 14: '...LBBBB', 15: '...DDDDD'}],
        panebird: [['.LL.....', 'LBBL..A.', 'LBCBL..A', 'LBCCBL.A', 'LBCCBBKA', '.LBCBBKB', '.LBBBBKW', '..LLLLKK', '..LDDDKB', '.LDEEDKB', '.LDEEDKB', '.LDDDK.B', '..LLL..B', '.......B'], {0: '........', 1: '..LL..A.', 2: '.LBBL..A', 3: '.LBCBL.A', 4: '.LBCCBKA', 5: '..LBCBKB', 6: '..LBBBKW', 8: '...LDDKB', 9: '..LDEDKB', 10: '..LDEDKB', 11: '..LDDK.B', 12: '...LL..B'}, {0: '........', 1: '......A.', 2: '...LL..A', 3: '..LBBL.A', 4: '..LBCBKA', 5: '...LBBKB', 6: '...LLBKW', 7: '....LLKK', 8: '....LDKB', 9: '...LEDKB', 10: '...LEDKB', 11: '...LDK.B', 12: '....L..B'}],
        rocket: [['.......A', '......LA', '......AA', '.....LAA', '.....LBB', '....LBWW', '....LBWK', '....LBBB', '...LAAAA', '..LBBBBB', '..LBBBBB', '.ADDBBBB', '.AD.DDDD', '.A...CCE', '......CE', '.......C'], {13: '.A....CC', 14: '......CC', 15: '......C.'}],
        balloon: [['.....LLL', '...LLBAA', '..LBBBAA', '.LBABBBA', '.LBABDDD', 'LBBABDWW', 'LBBABDWK', '.LBABBWW', '.DBBABAA', '..DBABAA', '...DDBAA', '....DDDD', '...C....', '....C...', '.....CCC', '.....DDD'], {4: '.LBABBBA', 5: 'LBBABDDD', 6: 'LBBABDWK', 12: '....C...'}] // in gores, with a sleepy eye; the basket hangs well below on two cords
    });
    const BONUS = [{dancer: 'lantern', captor: 'balloon'}, {dancer: 'sweet', captor: 'balloon sugar'}, {dancer: 'scallop', captor: 'balloon reef'}, {dancer: 'panebird', captor: 'balloon glass'}, {dancer: 'rocket', captor: 'balloon night'}];
    Object.assign(FPS, {lantern: 4, sweet: 4, scallop: 3, panebird: 8, rocket: 7, balloon: 2});

    return {PALETTES: {...PALETTES, ...deep.PALETTES, ...tv.PALETTES}, SPRITES: {...SPRITES, ...deep.SPRITES, ...tv.SPRITES}, CAST, BONUS, FPS: {...FPS, ...deep.FPS, ...tv.FPS}};
});

/*
 * The creatures of the worlds after the end, drawn by hand for this site. Same notation as shooter-enemies.js, which joins
 * them to the others: one character is one pixel, rows are the left half, later frames list only the rows that change.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDreamEnemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        chair: {L: '#ffe2a8', B: '#d09048', D: '#8a4a2a', K: '#24100e', W: '#ffffff', A: '#ff7a5c', C: '#8fe0c0', E: '#ffffff'},
        lampmoth: {L: '#ffd9e0', B: '#e8788c', D: '#9a3858', K: '#2a0c1c', W: '#ffffff', A: '#ffd257', C: '#8fe0c0', E: '#fffbd0'},
        dresser: {L: '#c8f0d8', B: '#5fae90', D: '#2f6658', K: '#0a201e', W: '#ffffff', A: '#ffd257', C: '#ff7a8c', E: '#ffffff'},
        chandelier: {L: '#fff6d0', B: '#e8c060', D: '#94682a', K: '#2a1a0c', W: '#ffffff', A: '#9fe8ff', C: '#b8a890', E: '#fffbd0'},
        doors: {L: '#c0d8ff', B: '#6f8fe0', D: '#3a4c9a', K: '#0e1230', W: '#ffffff', A: '#ffd257', C: '#ff7a8c', E: '#fff6b0'},
        teacup: {L: '#ffffff', B: '#e6eaf6', D: '#93a0c8', K: '#1c2040', W: '#ffffff', A: '#d86a5a', C: '#a8b8d8', E: '#ffffff'},
        spoon: {L: '#ffffff', B: '#cfd8ee', D: '#7f8cb8', K: '#1c2040', W: '#ffffff', A: '#d86a5a', C: '#a8b8d8', E: '#ffffff'},
        armchair: {L: '#b07ac0', B: '#7a4a94', D: '#482a62', K: '#160a22', W: '#ffffff', A: '#d0a850', C: '#c08048', E: '#ffffff'}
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
        ]]
    };

    /* Who does which job, world by world from the eighth on; see CAST in shooter-art.js. */
    const CAST = [
        {grunt: 'chair', wing: 'lampmoth', heavy: 'dresser', captor: 'chandelier', courier: 'doors', splitter: 'teacup', mote: 'spoon', dancer: 'chair party', drifter: 'lampmoth dusk', rock: 'armchair'}
    ];
    const FPS = {chair: 7, lampmoth: 8, dresser: 2, chandelier: 3, doors: 2, teacup: 3};

    return {PALETTES, SPRITES, CAST, FPS};
});

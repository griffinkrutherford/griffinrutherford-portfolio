/*
 * The creatures of worlds 10 to 12, made for this site. Same notation as shooter-enemies.js, which joins them to
 * the others: one character is one pixel, rows are the left half, later frames list only the rows that change.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDeepEnemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        partyhat: {L: '#fff0b0', B: '#f0a848', D: '#a85a30', K: '#2a1020', W: '#ffffff', A: '#58d0c0', C: '#ff7898', E: '#fff6e0'},
        blower: {L: '#c8fff0', B: '#48c8b0', D: '#1f7a78', K: '#082428', W: '#ffffff', A: '#ffd257', C: '#ff7898', E: '#ffffff'},
        slice: {L: '#fffaf0', B: '#ffc8d0', D: '#c87088', K: '#341020', W: '#ffffff', A: '#c08850', C: '#ff5c7c', E: '#ffe880'},
        pinata: {L: '#ffd0f0', B: '#e070c0', D: '#8a3a88', K: '#280c30', W: '#ffffff', A: '#ffd257', C: '#58d0c0', E: '#ffffff'},
        parcel: {L: '#d0e8ff', B: '#78a8e8', D: '#40589c', K: '#101838', W: '#ffffff', A: '#ffd257', C: '#ff7898', E: '#ffffff'},
        cracker: {L: '#ffe0b8', B: '#f08058', D: '#983c40', K: '#2c0c18', W: '#ffffff', A: '#ffd257', C: '#58d0c0', E: '#ffffff'},
        candle: {L: '#ffffff', B: '#ffc8d0', D: '#b06c90', K: '#2a1020', W: '#ffffff', A: '#ffb040', C: '#fff0a0', E: '#ffffff'},
        gifts: {L: '#b8a0e0', B: '#7a5cb0', D: '#48347c', K: '#140c28', W: '#ffffff', A: '#e0b850', C: '#c06888', E: '#ffffff'},
        plate: {L: '#ffe8c0', B: '#c89860', D: '#7c5038', K: '#1c1014', W: '#ffffff', A: '#d8b060', C: '#90d8f0', E: '#ffffff'},
        bulbmoth: {L: '#ffffff', B: '#c0dcec', D: '#6888a8', K: '#101c2c', W: '#ffffff', A: '#ffe8a0', C: '#d8b060', E: '#ffffff'},
        frame: {L: '#ffe8a0', B: '#d0a048', D: '#806028', K: '#20140c', W: '#ffffff', A: '#c8b8a8', C: '#485c70', E: '#1c2838'},
        spotlight: {L: '#d8e4f0', B: '#8ca4bc', D: '#4c607c', K: '#0c1420', W: '#ffffff', A: '#ffe8a0', C: '#fffbe0', E: '#ffffff'},
        roll: {L: '#fff0c0', B: '#f0b848', D: '#a06c28', K: '#241408', W: '#ffffff', A: '#405468', C: '#a0c0d0', E: '#ffffff'},
        negative: {L: '#ffd8a8', B: '#d08850', D: '#7c4430', K: '#1c0c0c', W: '#ffffff', A: '#fff0d8', C: '#402018', E: '#ffffff'},
        blur: {L: '#ffffff', B: '#c8dcec', D: '#7890ac', K: '#1c2838', W: '#ffffff', A: '#ffffff', C: '#a0c0d0', E: '#ffffff'},
        trunk: {L: '#a08878', B: '#6c5850', D: '#443838', K: '#141014', W: '#ffffff', A: '#c8a058', C: '#8ca4bc', E: '#ffffff'},
        shard: {L: '#e0fff0', B: '#50e0a0', D: '#1c8c6c', K: '#062820', W: '#ffffff', A: '#ff70b0', C: '#70b0ff', E: '#ffffff'},
        twofly: {L: '#ffd8f0', B: '#ff70b0', D: '#a02c78', K: '#2c0824', W: '#ffffff', A: '#50e0a0', C: '#ffd060', E: '#ffffff'},
        halfmask: {L: '#d8e4ff', B: '#7090f0', D: '#3c48a8', K: '#0c1038', W: '#ffffff', A: '#ff70b0', C: '#ffd060', E: '#ffffff'},
        prong: {L: '#fff0c0', B: '#ffc050', D: '#a8682c', K: '#2c1408', W: '#ffffff', A: '#50e0a0', C: '#b080ff', E: '#ffffff'},
        bauble: {L: '#f0e0ff', B: '#b080ff', D: '#6040b0', K: '#180c38', W: '#ffffff', A: '#ffd060', C: '#50e0a0', E: '#ffffff'},
        pair: {L: '#ffe8d8', B: '#ff9070', D: '#a84050', K: '#2c0c1c', W: '#ffffff', A: '#70b0ff', C: '#ffd060', E: '#ffffff'},
        chip: {L: '#ffffff', B: '#70e0ff', D: '#3080c0', K: '#082038', W: '#ffffff', A: '#ff70b0', C: '#ffd060', E: '#ffffff'},
        geode: {L: '#9088b8', B: '#5c5488', D: '#383460', K: '#0c0a20', W: '#ffffff', A: '#b080ff', C: '#70e0ff', E: '#ffffff'}
    };

    const SPRITES = {
        /* ---------- 10. Many Happy Returns: what is left on the table ---------- */
        partyhat: [[
            '......CC', '.....CCC', '......CC', '......LL', '......LB', '.....LCC', '.....LBB', '....LAAB',
            '....LBBB', '...LCCBB', '...LBBCC', '..LBWWBB', '..LAWKBB', '.LBBBBBB', '.DDDDDDD', '..DD.DD.'
        ], {0: '........', 1: '......CC', 2: '.....CCC', 11: '..LBKWBB', 12: '..LAWWBB', 15: '.DD...DD'}],
        blower: [[
            '......AA', '.....LBB', '....LBBB', 'LL..LBWK', 'LBL.LBWK', 'LBBLLBBB', '.DBBBBBB', '..DDBBCC',
            '......CC', '......AA', '......CC', '......AA', '.....CCC', '.....CKC', '.....CCC', '........'
        ].map(r => r), {3: '....LBWK', 4: '..LLLBWK', 5: '.LBBBBBB', 6: 'LBBBBBBB', 7: 'DBBDDBCC', 8: 'DD....CC', 9: '......KC', 10: '......CC', 11: '........', 12: '........', 13: '........', 14: '........'},
        {3: '....LBWK', 4: '....LBWK', 5: '....LBBB', 6: '..LLBBBB', 7: '.LBBDBCC', 8: 'LBBD..AA', 9: 'LBD...CC', 10: 'DD....KC', 11: '......CC', 12: '........', 13: '........', 14: '........'}],
        slice: [[
            '......EE', '......EE', '.....LAA', '....LLAA', '..LLLLLL', '.LLLLLLL', 'LLCLLLCL', 'LBBBLBBB',
            'BBBBBBBB', 'BWWWBBBB', 'BWKWBBBB', 'DDDDDDDD', 'CCCCCCCC', 'BBBBBBKK', 'BBBBBBBB', 'DDDDDDDD'
        ], {0: '........', 1: '......EE', 9: 'BBBBBBBB', 10: 'BWKWBBBB', 13: 'BBBBKKKK', 14: 'BBBBBKKK'}],
        pinata: [[
            '..A.....', '..LL...L', '..LBL.LB', '..LBBLBB', '..LBBBBB', '..DWWBBB', '..DWKBBB', '..LBBBBB',
            '...DBBCC', '...LBCCC', '..AAAAAA', '.LBBBBBB', '.CCCCCCC', '.DBBBBBB', '..A..A..', '.A..A..A'
        ], {5: '..DBBBBB', 6: '..DWKBBB', 14: '.A..A..A', 15: '..A..A..'}, {10: '..CCCCCC', 12: '.AAAAAAA', 14: '..A.A...', 15: '..A..A.A'}],
        parcel: [[
            '........', '...CCC..', '..CC.CCC', '...CCCCC', '........', 'L...LLAA', 'LL.LBBAA', 'LBLLBBAA',
            'LBBLWWBA', '.DBLWKBA', '..DLBBAA', '...LBBAA', '...LBBAA', '...DDDAA', '........', '........'
        ].map((r, i) => i === 4 ? '.....CCC' : r), {5: '....LLAA', 6: '...LBBAA', 7: 'LL.LBBAA', 8: 'LBLLWWBA', 9: 'LBBLWKBA', 10: 'DBBLBBAA', 11: '.DDLBBAA'}],
        cracker: [[
            '........', '........', 'L.......', 'LL....LL', 'BLL.LLBB', 'ABLLBBBB', 'BABLBWWB', 'ABALBWKB',
            'BABLBBBB', 'ABALBBCC', 'BABLBBBB', 'ABLLBBBB', 'BDD.DDBB', 'DD....DD', 'D.......', '........'
        ], {2: '........', 3: 'L.....LL', 4: 'LL..LLBB', 6: 'BABLBBBB', 7: 'ABALBWKB', 9: 'ABALBBKK', 12: 'DD..DDBB', 13: 'D.....DD', 14: '........'}],
        candle: [['...A', '..AC', '..AC', '...A', '..LB', '..WK', '..CC', '..DB'], {0: '....', 1: '...A', 2: '..AC', 6: '..DB', 7: '..CC'}],
        gifts: [[
            '...AAA..AA', '..AA.AA.AA', '...AAAAAAA', '.LLLLLLAAA', '.LBBBBBAAA', '.LBWWBBAAA', '.LBWWBBAAA', '.LBDWBBAAA', '.DDDDDDAAA',
            'CCCCCCCCCC', 'CBBBBCBBBB', 'LBBBBCBBBB', 'LBBBBCBBBB', 'LBWWBCBWWB', 'LBDWBCBDWB', 'LBBBBCBBBB', 'DBBBBCBBBB', 'DDDDDDDDDD'
        ]],

        /* ---------- 11. Long Exposure: the studio, and everyone who has sat there ---------- */
        plate: [[
            '........', '....AAAA', '....ADDD', '.LLLLLLL', 'LBBBBBBB', 'LBAABKKK', 'LBBBKKCC', 'LBBKKCCC',
            'LBBKCCWK', 'LBBKCCKK', 'LBBKKCCC', 'LBBBKKCC', 'LBBBBKKK', 'DDDDDDDD', '..DB....', '..DD....'
        ], {7: 'LBBKKCCC', 8: 'LBBKCCCC', 9: 'LBBKCWKC', 14: '.DB.....', 15: '.DD.....'}, {6: 'LBBBKKKK', 7: 'LBBKKKKK', 8: 'LBBKKKCC', 9: 'LBBKKKCC', 10: 'LBBKKKKK', 11: 'LBBBKKKK'}],
        bulbmoth: [[
            '......LL', '....LLAA', '...LAAAA', '...LAWWA', 'LL.LAWKA', 'LBLLAAAA', 'LBBLAAAA', 'DBBBLAAA',
            '.DBB.CCC', '..DD.CDD', '.....CCC', '.....CDD', '......CC', '........', '........', '........'
        ], {4: '...LAWKA', 5: 'LLLLAAAA', 6: 'BBBLAAAA', 7: 'DBBBLAAA', 8: '.DDD.CCC', 9: '.....CDD'},
        {4: '...LAWKA', 5: '...LAAAA', 6: '.LLLAAAA', 7: 'LBBBLAAA', 8: 'LBBB.CCC', 9: 'LBD..CDD', 10: 'DD...CCC'}],
        frame: [[
            'LLLLLLLL', 'LBABABAB', 'LBDDDDDD', 'LADEEEEE', 'LBDEEECC', 'LADEECAA', 'LBDEECWK', 'LADEECAA',
            'LBDEECAA', 'LADEEECA', 'LBDEECCC', 'LADECCCC', 'LBDCCCCC', 'LADDDDDD', 'LBABABAB', 'DDDDDDDD'
        ], {5: 'LADEECCC', 6: 'LBDEECAA', 7: 'LADEECWK', 8: 'LBDEECAA', 9: 'LADEECKK'}, {4: 'LBDEEEEE', 5: 'LADEEEEE', 6: 'LBDEEEEE', 7: 'LADEEEEE', 8: 'LBDEEEEE', 9: 'LADEEEEE', 10: 'LBDEEEEE', 11: 'LADEEEEE', 12: 'LBDEEEEE'}],
        spotlight: [[
            '.....LLL', '....LBBB', '..LLLBBB', '.LBBBBBB', 'LBBBBBBB', 'LBAAAAAA', 'LAACCCCC', 'DACCCWWC',
            '.ACCCWKC', '.DACCCCC', '..DAACCC', '....DDDD', '......DB', '......DB', '....DDBB', '..DDB..B'
        ], {7: 'DACCCCCC', 8: '.ACCCWKC', 14: '.....DBB', 15: '...DDB.B'}, {5: 'LBAAAAAA', 6: 'LAAACCCC', 7: 'DAACCWKC', 8: '.AACCCCC', 9: '.DAACCCC', 14: '....DDBB', 15: '...DB..B'}],
        roll: [[
            '........', '......KK', '....LLLL', '..LLBBBB', '.LBBBBBB', '.LBWWBBB', 'LBBWKBBB', 'LBBBBBBB',
            'LAAAAAAA', 'LACACACA', 'LAAAAAAA', '.DBBBBBB', '.DBBBBBB', '..DDBBBB', '....DDDD', '......KK'
        ], {5: '.LBKWBBB', 6: 'LBBWWBBB', 9: 'LCACACAC'}],
        negative: [[
            '.LLLLLLL', '.LCLCLCL', '.LLLLLLL', '.BCCCCCC', '.BCCAAAA', '.BCAAKKA', '.BCAAKAA', '.BCCAAAA',
            '.BCCCAAC', '.BBBBBBB', '.BCCAAAA', '.BCAAKKA', '.BCCAAKA', '.DDDDDDD', '.DCDCDCD', '.DDDDDDD'
        ], {0: 'LLLLLLL.', 1: 'LCLCLCLL', 5: '.BCAAKAA', 6: '.BCAAKKA', 11: '.BCAAKAA', 12: '.BCCAKKA', 14: 'DCDCDCDD', 15: 'DDDDDDD.'}],
        blur: [['...L', '..LB', 'L.KB', '.LLB', 'D.BK', '.DBB', 'D..D', '..D.'], {1: '.L.B', 2: '..LK', 3: 'L.LB', 4: '.DBB', 5: 'D.BK', 6: '..DD', 7: '.D..'}],
        trunk: [[
            '.....AAAAA', '....AA...A', '.LLLLLLLLL', 'LBBBBBBBBB', 'LBADDBBBBB', 'LBBBBBBBAA', 'DDDDDDDDAK', 'CCCCCCCCAK', 'LBBBBBBBAA',
            'LBWWBBBBBB', 'LBWWBBWWBB', 'LBDWBBWWBB', 'LBBBBBDWBB', 'LBBBBBBBBB', 'LBADDBBBBB', 'DBBBBBBBBB', 'DDDDDDDDDD', '.CC.......'
        ]],

        /* ---------- 12. Both of You: cut glass, and faces that are the same on both sides ---------- */
        shard: [[
            '.......L', '......LL', '......LB', '.....LLB', '.....LBB', '....LLBB', 'L...LBWK', 'LL.LLBWK',
            'BLLLBBBB', 'DBBBBBBA', '.DBBBBAA', '..DDBBAA', '....DBBA', '.....DBB', '......DB', '.......D'
        ], {6: '....LBWK', 7: 'L..LLBWK', 8: 'LLLLBBBB', 9: 'BBBBBBBA', 10: 'DDBBBBAA'}],
        twofly: [[
            '.....C..', '......C.', 'LLL...CB', 'LBBLL.LB', 'LBAABLWK', 'DBAABBWK', '.DBBBBBB', '..DBBBBB',
            '...LBBCB', '..LBAACB', '..LBABDB', '...DBD.B', '....D..D', '........', '........', '........'
        ], {2: '......CB', 3: 'LLLLL.LB', 4: 'LBAABLWK', 6: 'DBBBBBBB', 7: '.DDBBBBB'},
        {2: '...LL.CB', 3: '..LBBLLB', 4: '..LBABWK', 5: '..DAABWK', 6: '...DBBBB', 7: '...DBBBB', 8: '....BACB', 9: '....BACB', 10: '....DBDB', 11: '.....D.B', 12: '.......D'}],
        halfmask: [[
            '..C...CL', '..CL.CLB', '..LLLLBB', '.LBBBBBB', 'LBBBBBBB', 'LBKKKKBB', 'LKWWWWKB', 'LKWWKKKB',
            'LBKKKKBB', 'LBAABBBB', 'LBAABBBK', '.LBBBBBB', '.DBBBKKK', '..DBBBKK', '...DDBBB', '.....DDD'
        ], {5: 'LBBBBBBB', 6: 'LBKKKKBB', 7: 'LKWWKKKB', 12: '.DBBBBBB', 13: '..DBKKKK'}, {5: 'LKKKKKKB', 6: 'LKWWWWKB', 7: 'LKWKKWKB', 8: 'LBKKKKBB', 12: '.DBKKKKK', 13: '..DBKKKK'}],
        prong: [[
            '......LL', '....LLBB', '...LBBBB', '...LBWWK', '...LBWWK', '...DBBBB', '....DBCC', 'L....DBB',
            'LL...LBB', 'LBL.LBBA', '.LBLBBAA', '.LBBBBBA', '..DBBDDB', '...DD..D', '...A....', '..A.....'
        ], {4: '...LBWKK', 7: '.....DBB', 8: '.L...LBB', 9: '.LL.LBBA', 10: '.LBLBBAA', 14: '..A.....', 15: '...A....'}, {3: '...LBBBB', 14: '...A...A', 15: '..A.....'}],
        bauble: [[
            '.......AA.......', '......A..A......', '.......AA.......', '......LLDD......',
            '.....LLWBDD.....', '....LLWBDBDD....', '...LLKKKDCCCD...', '..LLKWWKDBCCCD..',
            '.LLBBKKWDCCKCCD.', 'LLBBBLLBDCCCCBDD', 'LBBBLKKKKKKBBBDD', '.DBBBBBWDWBBBDD.',
            '..DDBBWBDBWBDD..', '....DWBBDBBD....', '......DBDD......', '........D.......'
        ], {6: '...LLWBBDCCCD...', 7: '..LLKKKKDBCCCD..', 8: '.LLBBLLBDCWKKCD.', 10: 'LBBBLLKKKKBBBBDD'}],
        pair: [[
            '........', '.LLLLL..', 'LBBBBBL.', 'LBWWBBBL', 'LBWKBBBB', 'LBBBBBBK', 'LBBCCBBK', 'DBBBBBBK',
            '.DBBBBAA', '.LBBBBAA', 'LBBBBBBK', 'LBWKBBBK', 'LBWWBBBB', 'DBBBBBD.', '.DDDDD..', '........'
        ], {0: '.LLLLL..', 1: 'LBBBBBL.', 2: 'LBWWBBBL', 3: 'LBWKBBBB', 4: 'LBBBBBBB', 13: 'LBBBBBB.', 14: 'DBBBBBD.', 15: '.DDDDD..'}],
        chip: [['...L', '..LL', '.LBB', 'LBWK', 'DBBB', '.DBA', '..DB', '...D'], {1: '..LB', 3: '.LWK', 4: 'LBBB', 5: 'DBBA', 6: '.DDB'}],
        geode: [[
            '....LLLL..', '..LLBBBBLL', '.LBBBBBBBB', '.LBWWBBBBB', 'LBBWWBAAAA', 'LBBDWBACCC', 'LBBBBACCWW', 'LBBBBACWCC', 'LBBBBACCAA',
            'DBBBBACWCC', 'DBBBBACCWW', 'DBWWBBACCC', 'DBWWBBAAAA', '.DDWBBBBWW', '.DBBBBBBWW', '..DBBBBBDW', '..DDBBBBBB', '....DDDDDD'
        ]]
    };

    const CAST = [
        {grunt: 'partyhat', wing: 'blower', heavy: 'slice', captor: 'pinata', courier: 'parcel', splitter: 'cracker', mote: 'candle', dancer: 'partyhat party', drifter: 'blower dusk', rock: 'gifts'},
        {grunt: 'plate', wing: 'bulbmoth', heavy: 'frame', captor: 'spotlight', courier: 'roll', splitter: 'negative', mote: 'blur', dancer: 'plate party', drifter: 'bulbmoth dusk', rock: 'trunk'},
        {grunt: 'shard', wing: 'twofly', heavy: 'halfmask', captor: 'prong', courier: 'bauble', splitter: 'pair', mote: 'chip', dancer: 'shard party', drifter: 'twofly dusk', rock: 'geode'}
    ];
    const FPS = {partyhat: 5, blower: 7, slice: 2, pinata: 4, parcel: 6, cracker: 4, candle: 8, plate: 2, bulbmoth: 9, frame: 1, spotlight: 2, roll: 6, negative: 3, blur: 9, shard: 4, twofly: 8, halfmask: 2, prong: 3, bauble: 3, pair: 3, chip: 6};

    return {PALETTES, SPRITES, CAST, FPS};
});

/*
 * The creatures of the four worlds of shooter-k4-stages.js, made for this site. Same notation as shooter-enemies.js, which joins
 * them to the others: one character is one pixel, rows are the left half, later frames list only the rows that change.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK4Enemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        chapel: {L: '#e8dcc0', B: '#6aa04a', D: '#8c7c68', K: '#10200f', W: '#ffffff', A: '#ffd86a', C: '#5c4a44', E: '#ffb43c'},
        hymnal: {L: '#fff6d8', B: '#a8482e', D: '#c8a878', K: '#2a1a18', W: '#fffbee', A: '#ffd86a', C: '#e05a7a', E: '#ffffff'},
        fontfrog: {L: '#c8f088', B: '#74b83c', D: '#3e7a34', K: '#0f2010', W: '#ffffff', A: '#8c8a94', C: '#ff9aa8', E: '#d8d4dc'},
        choircap: {L: '#ffc0b0', B: '#e0483c', D: '#8c2436', K: '#2a0c18', W: '#fff4e0', A: '#ffe8c8', C: '#ff8a9a', E: '#c8a888'},
        waxworm: {L: '#ffffff', B: '#f4e6c0', D: '#b89a70', K: '#2c1c14', W: '#ffffff', A: '#ffffff', C: '#ffa83c', E: '#ffffff'},
        ivytwo: {L: '#d0ffb0', B: '#4cc070', D: '#1f7a58', K: '#06241a', W: '#ffffff', A: '#e8c878', C: '#ff8ab0', E: '#ffffff'},
        spore: {L: '#ffffff', B: '#ffd0e8', D: '#c070a0', K: '#30102c', W: '#ffffff', A: '#c8f088', C: '#ffffff', E: '#ffffff'},
        gargoyle: {L: '#a8a8a0', B: '#74766e', D: '#4a4e4a', K: '#101412', W: '#e8e4d0', A: '#5c9a40', C: '#8cc858', E: '#ffb43c'}
    };

    Object.assign(PALETTES, {
        brolly: {L: '#8ab4e8', B: '#3c5ca8', D: '#22346c', K: '#0a0e24', W: '#ffffff', A: '#f0c8a0', C: '#e8a83c', E: '#b8c4d8'},
        flycase: {L: '#d8a070', B: '#9c5c38', D: '#5c3028', K: '#1c0c10', W: '#ffffff', A: '#ffd86a', C: '#c8d8f0', E: '#ffffff'},
        ticketbox: {L: '#ff9a80', B: '#d0443c', D: '#7c2030', K: '#200814', W: '#ffffff', A: '#ffe8b0', C: '#70e0c0', E: '#282c4c'},
        signalman: {L: '#b4bccc', B: '#7480a0', D: '#4c5674', K: '#0c1020', W: '#ffffff', A: '#ff5060', C: '#58e08c', E: '#ffd86a'},
        inspector: {L: '#e0e8f4', B: '#94a4c0', D: '#586888', K: '#10142c', W: '#ffffff', A: '#ffb04c', C: '#c878b0', E: '#2c4c9c'},
        bigcase: {L: '#a8f0d0', B: '#3cb090', D: '#1c6864', K: '#062024', W: '#ffffff', A: '#ffd86a', C: '#ff8aa0', E: '#ffffff'},
        sock: {L: '#ffffff', B: '#f0d0e0', D: '#a87c98', K: '#281828', W: '#ffffff', A: '#ff6a78', C: '#58a8e8', E: '#ffffff'},
        sleeper: {L: '#ffffff', B: '#ffd0a8', D: '#c08468', K: '#2c1420', W: '#ffffff', A: '#6a8cf0', C: '#ffe27a', E: '#ff9ab0'},
        trolley: {L: '#c8a078', B: '#8c6048', D: '#543438', K: '#140c18', W: '#ffffff', A: '#d8a848', C: '#58789c', E: '#b04858'},
        topiary: {L: '#c8f0a0', B: '#78c068', D: '#3c8058', K: '#10281c', W: '#ffffff', A: '#c87850', C: '#ff9ab8', E: '#8c4c3c'},
        raisedhat: {L: '#a898c8', B: '#64507c', D: '#40305c', K: '#180c28', W: '#ffffff', A: '#ffd8c0', C: '#ff8aa8', E: '#e0a088'},
        gnome: {L: '#ff9a90', B: '#e04c50', D: '#98284c', K: '#28081c', W: '#ffffff', A: '#ffd0a8', C: '#7ab0f0', E: '#e8ecf8'},
        lampdog: {L: '#fff4c8', B: '#f0c878', D: '#b07c48', K: '#2c1810', W: '#ffffff', A: '#c89878', C: '#8c5c50', E: '#ffffff'},
        postbox: {L: '#a8d8ff', B: '#5890d8', D: '#34589c', K: '#0c1838', W: '#ffffff', A: '#ff6a70', C: '#fff4d8', E: '#a87850'},
        teacup: {L: '#ffffff', B: '#e8e0f4', D: '#a898c0', K: '#281c38', W: '#ffffff', A: '#c88048', C: '#ff90b0', E: '#70c8b0'},
        sugar: {L: '#ffffff', B: '#f0ecff', D: '#b0a4d0', K: '#281c38', W: '#ffffff', A: '#ff90b0', C: '#ffffff', E: '#ffffff'},
        glove: {L: '#ffffff', B: '#fff0e0', D: '#d0a8b8', K: '#301838', W: '#ffffff', A: '#ff8aa8', C: '#8cd8b8', E: '#58a890'},
        dustbin: {L: '#c0c8d0', B: '#8890a0', D: '#586074', K: '#14141f', W: '#ffffff', A: '#78c068', C: '#ff9ab8', E: '#404860'},
        boots: {L: '#ffd860', B: '#e8a02c', D: '#a0602c', K: '#241008', W: '#ffffff', A: '#c04838', C: '#ffffff', E: '#5c3c28'},
        glovemoth: {L: '#ffe0d8', B: '#e08c94', D: '#9c4c6c', K: '#280c20', W: '#ffffff', A: '#ffd878', C: '#c8d8ff', E: '#ffffff'},
        jar: {L: '#e0fff8', B: '#80c8c0', D: '#3c7c88', K: '#081c24', W: '#ffffff', A: '#e8b058', C: '#ff8a70', E: '#c05848'},
        hanger: {L: '#ffe8c0', B: '#d0a068', D: '#8c5c40', K: '#241410', W: '#ffffff', A: '#b0b8d0', C: '#7c5ca8', E: '#4c3474'},
        duster: {L: '#fff4d0', B: '#f0c870', D: '#b88040', K: '#2c1810', W: '#ffffff', A: '#d85c50', C: '#ffffff', E: '#7c3c34'},
        mittens: {L: '#c8f0ff', B: '#68a8e0', D: '#3860a8', K: '#0c1834', W: '#ffffff', A: '#ffffff', C: '#ff90a0', E: '#ffffff'},
        fluffball: {L: '#e8e0f0', B: '#a89cc0', D: '#6c6088', K: '#1c1428', W: '#ffffff', A: '#ffffff', C: '#ffffff', E: '#ffffff'},
        oldbox: {L: '#e8c090', B: '#b88858', D: '#785038', K: '#1c100c', W: '#ffffff', A: '#e8dcc0', C: '#604030', E: '#ffd060'}
    });

    const SPRITES = {
        /* ---------- a. Moss Cathedral: the congregation ---------- */
        chapel: [[
            '.......A', '......AA', 'WW.....A', 'WK....LB', '.L...LBB', '.L..LBBB', '.L.LBBBB', '.LLBBBBB',
            '..LLLLLL', '..LLLCCC', '..LDCCEE', '..LLCEEE', '..LDCEEK', '.LLLCEEK', 'LLLLLLLL', 'DDDDDDDD'
        ], {2: '.......A', 3: 'WW....LB', 4: 'WK...LBB', 15: '.DDDDDDD'}],
        hymnal: [[
            '......A.', '.......A', 'LL.....A', 'LWLL...K', 'LWWWLL.B', 'LWKWWWLB', 'LWKWKWWB', 'LKKWKWWB',
            'LKKKKWWB', 'DWWKKWWB', 'DDWWWWWB', '.BDDWWWB', '..BBDDDB', '....BBBB', '.......C', '.......C'
        ], {2: '.......A', 3: '..LLL..K', 4: '.LWWWL.B', 5: '.LWKWWLB', 6: '.LWKWWWB', 7: '.LKKKWWB', 8: '.LKKKWWB', 9: '..DWWWWB', 10: '..DWWWWB', 11: '...DWWWB', 12: '...BDDDB', 13: '....BBBB', 14: '.......C', 15: '......C.'}],
        fontfrog: [[
            '..LLL...', '.LWWWL..', '.LWKKL.L', '.LWKKLLL', '.BLLLBBB', 'DBBBBBBB', 'DBKBBBBB', 'DBBKKKKK',
            'EEEEEEEE', 'AEEEEEEE', '.AAEAAEA', '..AAAAAA', '....AEEE', '....AAEE', '..AEEEEE', '.AAAAAAA'
        ], {0: '........', 1: '..LLL...', 2: '.LLLLL.L', 3: '.LKKKLLL', 7: 'DBBKCCCC'}],
        choircap: [[
            '..........LLL...', '.......LLLBBBL..', '.....LLBWWBBBBD.', '...LLBBBWWBBWBD.',
            '..LBBWBBBBBBBBD.', '.LBBBBBBWWBBDDD.', '.BBBBDDDDDDEEE..', '.DDDEAEAEAEKKE..',
            '..EAEAKKAAAEE...', '...AKKAAAAAE....', '...AAAAKKKKE....', '..WWAAKCCCKE....',
            '.WWWWAKCCCKEWW..', '.WEWWWAKKKEWWEW.', '.W..WWWEEWWW..W.', '....WEWWWEWW....'
        ], {10: '...AAAAAKKAE....', 11: '..WWAAAKCCKE....', 12: '.WWWWAAKKKEEWW..', 13: 'WW.WWWAAAEEWW.WW', 14: 'W...WWWEEWWW...W'}],
        waxworm: [[
            '.......C', '......CC', '......CA', '.......K', '.....LLL', '....LWWB', '....LWKB', '....DBBB',
            '...LBBKB', '.KLLBBBB', '...DDDDD', '...LBBBB', '.KLLBBBB', '...DDDDD', '....LBBB', '.....DDD'
        ], {0: '........', 1: '.......C', 9: '..LLBBBB', 10: '.K.DDDDD', 12: '..LLBBBB', 13: '.K.DDDDD'}],
        ivytwo: [[
            '........', '..LL....', '.LBBL..L', 'LBBBBLLB', 'LBWWBBAB', 'LBWKBBAB', 'LBBBBBAB', 'DBBBBBAK',
            'DBBCCBAK', '.DBBBBAK', '.DBBBBA.', '..DBBA..', '..DBBA..', '...DA...', '...D....', '........'
        ], {0: '..LL....', 1: '.LBBL...', 2: 'LBBBBL.L', 3: 'LBBBBBLB', 12: '...DA...', 13: '...D....', 14: '........'}],
        spore: [['..LL', '.LBB', 'LBWK', 'LBBB', '.DDD', '...A', '..A.', '...A'], {5: '...A', 6: '...A', 7: '..A.'}],
        gargoyle: [[
            '..AA...AAA', '.ACCAAACCC', 'ACCCACCCCA', 'AACAAACAAL', 'LAALLLALLL', 'LBBBBBBBBB', 'LBKKKBBBBB', 'LBKWEKBBBB', 'LBBKKKBBLB',
            'LBBBBBBLBB', 'DBBBBBBLBB', 'DBBBBBBDDD', 'DBKKKKKKKK', 'DBKWKWKWKW', 'DBBKKKKKKK', '.DBBBBBBBB', '.DDDBBBDBB', '...DDDDDDD'
        ]]
    };

    Object.assign(SPRITES, {
        /* ---------- b. Rush Hour: everybody who has been waiting ---------- */
        brolly: [[
            '.......K', '....LLLL', '..LLBBLB', '.LBBBBLB', 'LBBBBBLB', 'LBBBBDBB', 'DD.DD.DD', '.....KKC',
            '....KKKC', '....KKKK', '...AAAAA', '...AKAAA', '...AAAKK', '..EEEEWW', '..EEEEEA', '..EEEEEE'
        ], {0: '........', 1: '.......K', 2: '....LLLL', 3: '..LLBBLB', 4: 'LLBBBBLB', 5: 'LBBBBDBB', 11: '...AAAAA', 12: '...AKAAK'}],
        flycase: [[
            'CC......', 'CWCC....', '.CWWC...', '.CWWWC..', '..CWWC.K', '..CWWCKK', '...LLLLL', '..LBBBBB',
            '..LBWWBB', '..LBWKBA', '..LBBBBA', '..DDDDDD', '..LBBBKK', '..LBBKWK', '..DBBBKK', '..DDDDDD'
        ], {0: '........', 1: '........', 2: '........', 3: '........', 4: '.......K', 5: 'C.....KK', 6: 'WCCLLLLL', 7: 'CWWLBBBB', 8: '.CWWWWBB', 9: '.CWWWKBA', 10: '..CCBBBA'}],
        ticketbox: [[
            '..LLLLLL', '.LBBBBBB', 'LBBAAAAA', 'LBBAKAKA', 'LBBAAAAA', 'LBBBBBBB', 'LBEEEBBB', 'LBEWEBBB',
            'LBEEEBBB', 'LBBBBBBB', 'LBKKKKKK', 'LBKAAAAA', 'DBBBAWAA', 'DBCBAAAA', 'DBBBAWAA', 'DDDDDDDD'
        ], {7: 'LBEEWBBB', 11: 'LBKKKKKK', 12: 'DBBBAAAA', 13: 'DBCBAWAA', 14: 'DBBBBBBB'}],
        signalman: [[
            '....DDDD', '...DLLLL', '...LBBBB', '...LBKKK', '...LBKAA', '...LBKAW', '...LBKKK', '.DDLBBBB',
            'DLBLBKKK', 'DB.LBKCC', 'KK.LBKKK', 'EE.DBBBB', 'EE..DDDD', 'KK....BB', '......BB', '....DDDD'
        ], {4: '...LBKKA', 5: '...LBKKK', 8: 'DLBLBKCC', 9: 'DB.LBKCW', 10: 'DB.LBKCC', 11: 'KK.DBBBB', 12: 'EE..DDDD', 13: 'EE....BB', 14: 'KK....BB'}],
        inspector: [[
            '....EEEE', '...EEEEE', '...EEEEC', '..KKKKKK', '...LBBBB', '..LWWWBB', '..LWKWBB', '..LWWWBA',
            '...LBBAA', '...CCBBA', '..LCCCCC', '.LBBCCCC', 'LBBBBLLL', 'DBBBBLLL', '.DDDBBBB', '...AA...'
        ], {11: 'LBBBCCCC', 12: 'BBBBBLLL', 13: '.DDBBLLL', 14: '...DBBBB', 15: '....AA..'}, {5: '..LBBBBB', 6: '..LKKKBB', 7: '..LBBBBA'}],
        bigcase: [[
            '........', '....KKKK', '....K...', '.LLLLLL.', 'LBBBBBB.', 'LABBBBB.', 'LBBWWBBK', 'LBBWKBBK',
            'LBBBBBBK', 'LBBBBBBA', 'DBCCCBBA', 'DBCCCBBK', 'DABBBBB.', 'DBBBBBB.', '.DDDDDD.', '........'
        ], {3: '.LLLLL..', 4: 'LBBBBB..', 5: 'LABBBB..', 6: 'LBBWWB.K', 7: 'LBBWKB.K', 8: 'LBBBBB.K', 9: 'LBBBBB.A', 10: 'DBCCCB.A', 11: 'DBCCCB.K', 12: 'DABBBB..', 13: 'DBBBBB..', 14: '.DDDDD..'}],
        sock: [['.AAA', '.WWW', '.CCC', '.WKW', '.WWW', 'LBCC', 'LBBB', '.DDD'], {5: '.LCC', 6: 'LBBB', 7: '.DDD'}],
        sleeper: [[
            'CC..............', 'CCC.AAA.........', '.CAAAAAAA.......', '..AAALLAAAA.....',
            '..ALLAAAAAAL....', '...AAAAAALLLL...', '...AAALLLLBBD...', '...LLLLBKKBBBD..',
            '...DBKKBBBBDBD..', '...DBBBBBBBBD...', '....DBBBKKEBD...', '.....DBBKEBD.AA.',
            '...LLLDDBBDLAAAL', '..AAALLLLLLAAALL', '.AAAA.AAAAAAAA..', '.AAA...LLAAA....'
        ], {0: '................', 1: 'CC..AAA.........', 2: 'CCAAAAAAA.......', 10: '....DBBKKKKBD...', 11: '.....DBKEEKD.AA.', 15: '..AAA..AALLA....'}],
        trolley: [[
            '....KKKKKK', '...KEEEEEE', '...EEEAEEE', '...DDDDDDD', '.LLLLLLLLL', '.LBBABBBBB', '.LBBABKKKB', '.DBBABBBBB', '.DDDDDDDDD',
            'CCCCCCLLLL', 'CWWCCCLBBB', 'CKWCCCLBAB', 'CCCCCCLBAB', 'CCKKCCDBBB', 'KKKKKKKKKK', 'AAAAAAAAAA', '.KWK......', '.KKK......'
        ]]
    });

    Object.assign(SPRITES, {
        /* ---------- c. Small Talk: the neighbors ---------- */
        topiary: [[
            '...LLL..........', '..LBWKB.........', 'AALBKKB.......L.', '.ALBBBD.....LLB.',
            '...LBBD....LBBD.', '...LBB....LBBBL.', '...LBBD..LBBDBB.', '..LBBBLLLBBBBDD.',
            '..LBBDBBBBDBBB..', '..LBBBBDBBBBDD..', '...DBBBBBBDBD...', '....DDBDBBDD....',
            '......DEED......', '....AAAAAAAA....', '....EAAAAAAE....', '.....EEEEEE.....'
        ], {0: '................', 1: '...LLL..........', 2: '..LBKKB......L..', 3: 'AALBKKB.....LBL.', 4: '...LBBD....LBBD.'}],
        raisedhat: [[
            '................', '.....LLLLL......', '....LBBBBBD.AA..', '....LBBBBBDAAE..',
            '....CCCCCCCAE...', '.LLLLBBBBDDDE...', '...DDDDDDDEDD...', '...EKKKAAKDD....',
            '...AWKAAAAK.....', '.AAAAAAACAA.....', 'AAAAEAAAAE......', '.EKKKKAAAE......',
            '.KK.EAAAE.......', '...LWWEE.LL.....', '..LBBWLLBBBD....', '.LBBBBWBBBBBD...'
        ], {0: '.....LLLLL.AA...', 1: '....LBBBBBDAAE..', 2: '....LBBBBBDAE...', 3: '....CCCCCCCEE...', 4: '.LLLLBBBBDDDD...', 5: '...DDDDDDD.DD...', 6: '....EKKKK.DD....', 7: '...EKKAAKKD.....', 8: '...AKKAAAAK.....'}],
        gnome: [[
            '.......L', '......LB', '......LB', '.....LBB', '.....LBB', '....LBBB', '...LBBBB', '...DDDDD',
            '...AKAAA', '..AAKAAA', '..EEEAAL', '.EEEEEEE', '.EEEEKKE', '.CCEEEEE', '.CCCEEEE', '..DDD.CC'
        ], {0: '........', 1: '.......L', 2: '......LB', 8: '...AAAAA', 9: '..AKKAAA'}],
        lampdog: [[
            '.....KKK', '....LLLL', '....LBBB', '...LLBBB', '...LBBBB', '..LLBBBB', '..LBBBBB', '.LLBBBBB',
            '.DDDDDDD', '....AAAA', '....AKAA', '....AAKK', '.....AAK', '...AAAAA', '...AACCC', '...CC.CC'
        ], {9: '...EEEEE', 13: '..AAAAAA', 14: '..AACCCC', 15: '..CC..CC'}],
        postbox: [[
            '........', '...LLLLL', '..LLBBBB', '.LLBBBBB', '.LBWWBBB', 'ALBWKBBB', 'ALBBBBBB', 'ALBKKKKK',
            '.LBCCCCC', '.LBCAACC', '.DBCCCCC', '.DDDDDDD', '......EE', '......EE', '......EE', '.....EEE'
        ], {5: '.LBWKBBB', 6: '.LBBBBBB', 7: 'ALBKKKKK', 8: 'ALBKKKKK', 9: 'ALBCCCCC'}],
        teacup: [[
            '....E...', '...E...E', '....E...', '.LLLLLLL', 'LAAAAAAA', 'LLAAAAAA', 'LBLLLLLL', 'LBWWBBBK',
            'LBWKBBBK', 'LBBBCCBK', 'DBBBBCBK', '.DBBBBBK', '..DDBBDK', 'LLLDDDLL', '.DDDDDDD', '........'
        ], {0: '...E...E', 1: '....E...', 2: '...E...E'}],
        sugar: [['....', '.LLL', 'LLLL', 'LBBB', 'LBWK', 'DBBB', 'DBAA', '.DDD'], {0: '.LLL', 1: 'LLLL', 2: 'LBBB', 3: 'LBWK', 4: 'DBBB', 5: 'DBAA', 6: '.DDD', 7: '....'}],
        glove: [[
            '.LL.LL..', '.LB.LB.L', '.LB.LB.L', '.LBBLBBL', '.LBBBBBB', '.LBBBBBB', '.LBKKBBB', '.DBWKBBB',
            '.DBBBBAA', '..DBBBKK', '..DBBBBB', '...DDDDD', '...CCCCC', '...CEEEE', '...CCCCC', '....EEEE'
        ], {0: '........', 1: '.LL.LL..', 2: '.LB.LB.L'}],
        dustbin: [[
            '......KKKK', '...LLLLLLL', '..LBBBBBBB', '.DDDDDDDDD', '.EEEEEEEEE', '..LBDBBDBB', '..LBDBBDBB', '..LWWBBDBB', '..LWKBBDBB',
            '..LBDBBDBB', '..LBDKKKKK', '..LBDKCCCC', '..LBDBBDBB', '..LBDBBDBB', '..DBDBBDBB', '..DBDBBDBB', '..DDDDDDDD', '...EEEEEEE'
        ]]
    });

    Object.assign(SPRITES, {
        /* ---------- d. The Lamp Under the Stairs: what was put away ---------- */
        boots: [[
            '........', '.LLLLL..', '.LEEEL..', '.LBBBB..', '.LBBBB..', '.LWWBB..', '.LWKBB..', '.LBBBB..',
            '.LBBBB..', '.LBBBD..', 'LLBBBD..', 'LBBBBBD.', 'LBKKBBD.', 'DBBBBBD.', 'AAAAAAA.', 'AA.AAAA.'
        ], {0: '.LLLLL..', 1: '.LEEEL..', 2: '.LBBBB..', 4: '.LWWBB..', 5: '.LWKBB..', 6: '.LBBBB..', 13: 'AAAAAAA.', 14: 'AA.AAAA.', 15: '........'}],
        glovemoth: [[
            '........', 'LL..L...', 'LBL.BL..', 'LBB.BB..', '.LBLBBL.', '.LBBBBB.', 'LLBBBBBK', '.BBWWBBK',
            '.DBWKBBA', '..DBBBBA', '...DBBAA', '....CCCA', '....CCCK', '.....D.A', '.......A', '........'
        ], {1: '........', 2: '........', 3: '........', 4: '..LL.L..', 5: '.LBBLBB.', 6: '.LBBBBBK', 7: 'LLBWWBBK', 8: '.BBWKBBA', 9: 'LLBBBBBA', 10: '.DDDBBAA'}],
        jar: [[
            '...EEEEE', '...EAAAA', '...DEEEE', '..LLLLLL', '.LWLBBBB', '.LWBBBBB', '.LBWWWBB', '.LBWKWBB',
            '.LBWWWBB', '.LBBBBBB', '.LBBBCCC', '.LAAAACC', '.DAAAAAA', '.DAAAAAA', '..DDDDDD', '........'
        ], {6: '.LBBBBBB', 7: '.LBWWWBB', 8: '.LBWKWBB', 9: '.LBWWWBB', 10: '.LAAACCC', 0: '..EEEEEE'}],
        hanger: [[
            '.....AAA', '....AA.A', '.......A', '.......A', '......AA', '....LLBB', '..LLBBDD', 'LLBBCCCC',
            'BDCCCCCC', '.CCWWCCC', '.CCWKCCE', '.CCCCCCE', '.ECCCKKK', '.ECCKKWK', '.EECCKKK', '..EEEE.E'
        ], {12: '.ECCCCCE', 13: '.ECCKKKK', 14: '.EECCCCC', 15: '.EE.EEE.'}],
        duster: [[
            '......CC', '.....CLL', '..LL.LBB', '.LBBLLBB', '.LBBBBBB', 'LLBBBBBB', 'LBBWWBBB', 'LBBWKBBK',
            '.LBBBBKK', 'LLBBBBBB', 'DBBBBBBB', '.DDBDBBB', '....D.DD', '......AA', '......AA', '......EE'
        ], {0: '........', 1: '......CC', 2: '.LLL.LLL', 3: 'LBBBLLBB', 5: '.LBBBBBB', 9: '.LBBBBBB', 10: 'LDBBBBBB', 11: 'D.DBDBBB'}],
        mittens: [[
            '........', '..LLL..A', '.LBBBLA.', 'LBBBBBK.', 'LBWWBBL.', 'LBWKBBBL', 'LBBBBLBB', 'LBBBBKBB',
            'LBCCBBDD', 'DBBBBB..', 'DBBBBB..', '.DDDDD..', '.WWWWW..', '.AWAWA..', '.WWWWW..', '........'
        ], {0: '..LLL..A', 1: '.LBBBLA.', 2: 'LBBBBBK.', 3: 'LBWWBBL.', 4: 'LBWKBBBL', 5: 'LBBBBLBB', 6: 'LBBBBKBB', 7: 'LBCCBBDD', 8: 'DBBBBB..', 13: '.WWWWW..', 14: '........', 12: '.AWAWA..', 11: '.WWWWW..', 10: '.DDDDD..'}],
        fluffball: [['.L.L', 'LBLB', '.BBB', 'LBWK', 'BBBB', '.DBB', 'D.DB', '...D'], {0: 'L.L.', 1: '.LBB', 2: 'LBBB', 6: '.D.D'}],
        oldbox: [[
            '...LLLLLLL', '..LBBBBBBB', '.LBBBBBBAA', '.DDDDDDDAA', 'LLLLLLLLAA', 'LBBBBBBBAA', 'LBBBBBBBAA', 'LBKKKKBBAA', 'LBKEKKBBBB',
            'LBKKKKBBBB', 'LBBBBBBBBB', 'LBCCBCCBBB', 'LBBBBBBBAA', 'LBBBBBBBAA', 'DBBBBBBBAA', 'DBBBBBBBAA', 'DDDDDDDDAA', 'KKKKKKKKKK'
        ]]
    });

    const CAST = {
        k4d: {grunt: 'boots', wing: 'glovemoth', heavy: 'jar', captor: 'hanger', courier: 'duster', splitter: 'mittens', mote: 'fluffball', dancer: 'glovemoth party', drifter: 'boots dusk', rock: 'oldbox'},
        k4c: {grunt: 'topiary', wing: 'raisedhat', heavy: 'gnome', captor: 'lampdog', courier: 'postbox', splitter: 'teacup', mote: 'sugar', dancer: 'glove', drifter: 'raisedhat dusk', rock: 'dustbin'},
        k4b: {grunt: 'brolly', wing: 'flycase', heavy: 'ticketbox', captor: 'signalman', courier: 'inspector', splitter: 'bigcase', mote: 'sock', dancer: 'sleeper', drifter: 'brolly dusk', rock: 'trolley'},
        k4a: {grunt: 'chapel', wing: 'hymnal', heavy: 'fontfrog', captor: 'choircap', courier: 'waxworm', splitter: 'ivytwo', mote: 'spore', dancer: 'hymnal party', drifter: 'chapel dusk', rock: 'gargoyle'}
    };
    const FPS = {chapel: 2, hymnal: 7, fontfrog: 1.5, choircap: 3, waxworm: 5, ivytwo: 4, spore: 6, brolly: 4, flycase: 8, ticketbox: 2, signalman: 2, inspector: 5, bigcase: 5, sock: 5, sleeper: 1.4, topiary: 2, raisedhat: 3, gnome: 1.5, lampdog: 5, postbox: 2, teacup: 5, sugar: 4, glove: 4, boots: 5, glovemoth: 9, jar: 1.5, hanger: 2, duster: 6, mittens: 5, fluffball: 6};

    return {PALETTES, SPRITES, CAST, FPS};
});

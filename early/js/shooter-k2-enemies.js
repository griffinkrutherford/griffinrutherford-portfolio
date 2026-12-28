/*
 * The creatures of the three worlds of shooter-k2-stages.js, made for this site, with the shapes of their own bullets.
 * Same notation as shooter-enemies.js: one character is one pixel, rows are the left half, later frames list only the rows that change.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK2Enemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        rawegg: {L: '#ffffff', B: '#f4dcc0', D: '#b88870', K: '#2c1014', W: '#ffffff', A: '#ffc030', C: '#d85028', E: '#ffffff'},
        whiskwing: {L: '#e8f8ff', B: '#a8c4d4', D: '#5c7890', K: '#101c28', W: '#ffffff', A: '#ffe09a', C: '#ff8a5c', E: '#ffffff'},
        sulkpot: {L: '#ffc8a0', B: '#e8603c', D: '#98302c', K: '#280c10', W: '#ffffff', A: '#ffd257', C: '#ffe8c8', E: '#ffffff'},
        cloche: {L: '#ffffff', B: '#b8d0dc', D: '#6c8498', K: '#181420', W: '#ffffff', A: '#ff7c8c', C: '#c84060', E: '#ffe066'},
        shaker: {L: '#ffffff', B: '#d8ecf0', D: '#7c9cac', K: '#14202c', W: '#ffffff', A: '#58c8c0', C: '#ff7c5c', E: '#ffffff'},
        weepingonion: {L: '#fff0e0', B: '#e8a8c8', D: '#a85890', K: '#2c1028', W: '#ffffff', A: '#90d060', C: '#90e8ff', E: '#ffffff'},
        loosepea: {L: '#e8ffb0', B: '#98d850', D: '#4c8c38', K: '#102410', W: '#ffffff', A: '#ffd257', C: '#d85028', E: '#ffffff'},
        dishes: {L: '#a8bcc8', B: '#64809a', D: '#3c5068', K: '#101824', W: '#ffffff', A: '#c86c3c', C: '#8c4c34', E: '#ffffff'},

        paperram: {L: '#ffffff', B: '#f0e0c0', D: '#b8987c', K: '#1a1430', W: '#ffffff', A: '#d85c50', C: '#8c3448', E: '#ffd257'},
        foldedgull: {L: '#ffffff', B: '#b8d8f0', D: '#6c90c4', K: '#141838', W: '#ffffff', A: '#ffd257', C: '#d85c50', E: '#ffffff'},
        cardbull: {L: '#ffc8b0', B: '#d8644c', D: '#8c3044', K: '#200c20', W: '#ffffff', A: '#ffd257', C: '#fff0d0', E: '#ffffff'},
        uneasyscales: {L: '#fff0b0', B: '#e0b04c', D: '#98682c', K: '#201430', W: '#ffffff', A: '#d85c50', C: '#8fe4ff', E: '#ffffff'},
        archerless: {L: '#d8ffd8', B: '#7cc48c', D: '#3c7c64', K: '#0c2028', W: '#ffffff', A: '#ffd257', C: '#d85c50', E: '#ffffff'},
        joinedfish: {L: '#ffe0f0', B: '#e890b8', D: '#a04c8c', K: '#28102c', W: '#ffffff', A: '#fff0a0', C: '#8fe4ff', E: '#ffffff'},
        confetti: {L: '#fff8d0', B: '#ffd257', D: '#c07c30', K: '#30180c', W: '#ffffff', A: '#d85c50', C: '#ffffff', E: '#ffffff'},
        gluepot: {L: '#c0c8dc', B: '#7c88b0', D: '#485078', K: '#101430', W: '#e8e0d0', A: '#d85c50', C: '#8c3448', E: '#ffffff'},

        balloondog: {L: '#ffe0e8', B: '#ff7c98', D: '#b83c6c', K: '#30102c', W: '#ffffff', A: '#ffd257', C: '#7ce0f0', E: '#ffffff'},
        ticketbird: {L: '#fff8d8', B: '#f0c860', D: '#a87434', K: '#2c1810', W: '#ffffff', A: '#e8485c', C: '#7c5024', E: '#ffffff'},
        bumpercar: {L: '#c0f0ff', B: '#48a4e0', D: '#2c5498', K: '#0c1430', W: '#ffffff', A: '#ffd257', C: '#ff6c5c', E: '#ffffff'},
        clawmachine: {L: '#ffc8e8', B: '#c858a8', D: '#702c74', K: '#1c0c28', W: '#ffffff', A: '#ffd257', C: '#80e8d8', E: '#ffffff'},
        candyfloss: {L: '#ffffff', B: '#ffc0e0', D: '#d078b8', K: '#301030', W: '#ffffff', A: '#f0dcb0', C: '#a87848', E: '#ffffff'},
        twocups: {L: '#e8fff0', B: '#88e0b8', D: '#3c9080', K: '#0c2828', W: '#ffffff', A: '#ff8c7c', C: '#ffd257', E: '#ffffff'},
        popcorn: {L: '#ffffff', B: '#fff0b8', D: '#d8a050', K: '#3c2010', W: '#ffffff', A: '#ff6c5c', C: '#ffffff', E: '#ffffff'},
        prizebox: {L: '#f0c088', B: '#b07848', D: '#704428', K: '#201010', W: '#ffffff', A: '#ff7c98', C: '#ffd257', E: '#ffffff'}
    };

    const SPRITES = {
        /* ---------- The Fever Kitchen: what is not cooked yet ---------- */
        rawegg: [[
            '......LL', '....LLBB', '...LBBBB', '..LBBBBB', '..LBDBBD', '.LBKKDBK', '.KKKAAKK', '.KAAAAAA',
            '.KAWKAAA', '.LKAAACC', '.LBKDKAA', '.LBBBDKD', '.LBBBBBB', '..DBBBBB', '...DDBBB', '.....DDD'
        ], {0: '....LLBB', 1: '...LBBBB', 2: '..LBBBBB', 3: '..LBDBBD', 4: '.LBKKDBK', 5: '.KKKAAKK', 6: '.KAAAAAA', 9: '.LKAAAAA'}],
        whiskwing: [[
            '.......B', '......LB', '......LB', '......DD', 'LL...LBB', 'LALL.LWK', 'DLAALLWK', '.DLLLBBB',
            '..DD.DCC', '....L..L', '...L..L.', '...L..L.', '...D..D.', '....D..D', '.....DDD', '........'
        ], {4: '.....LBB', 5: '.....LWK', 6: '..LLLLWK', 7: '.LAALBBB', 8: 'LLADDDCC', 9: 'DD..L..L'}, {3: 'LLL...DD', 4: 'LAALLLBB', 5: '.DLLLLWK', 6: '..DDDLWK', 7: '.....BBB', 8: '.....DCC'}],
        sulkpot: [[
            '......AA', '.....DAA', '....LLLL', '..LLBBBB', '.DDDDDDD', '.KKWWKKK', '.KKWKKKK', 'LLLLLLLL',
            'LBLBBBBB', 'D.LBBCCB', 'LBLBCAAC', '.DBBBCCB', '.DBBBBBB', '..DBBBBB', '..DDDDDD', '...A..A.'
        ], {15: '..A..A..'}, {0: '.....DAA', 1: '....LLLL', 2: '..LLBBBB', 3: '.DDDDDDD', 4: '.KKKKKKK', 5: '.KKWWWKK', 6: '.KKWWKKK', 15: '...A..A.'}],
        cloche: [[
            '......LL', '......BB', '....LLLL', '..LLWBBB', '.LBWBBBB', '.LWBBBBB', 'LBWBBBBB', 'LBBBBBBB',
            'LBBBBBBD', 'LLLLLLLL', 'DDDDDDDD', '.KKEEKKK', '.KKEKKKK', '..KKKKKK', '...AAAAA', '.....CCC'
        ], {11: '.KKKKKKK', 12: '.KKEEKKK', 14: '....AAAA', 15: '......CC'}, {14: '..AAAAAA', 15: '....CCCC'}],
        shaker: [[
            '........', '.....LLL', '....LKLK', '....LLLL', '....DDDD', 'L..LBBBB', 'LL.LWWBB', '.LLLWKBB',
            '..DLBBBB', '...LBCCC', '...LBBBB', '...LAAAA', '...LAAAA', '...DAAAA', '....DDDD', '....D..D'
        ], {5: '...LBBBB', 6: '..LLWWBB', 7: '.LLLWKBB', 8: 'LLDLBBBB', 15: '...D..D.'}],
        weepingonion: [[
            '......A.', '.....A.A', '......AA', '......LL', '....LLBL', '..LLBDBL', '.LBBDBBL', 'LBWWBBDL',
            'LBWKBBDL', 'LBCBBBDL', 'LBCDBBBL', 'DBBDBBBL', '.DBBDBBL', '..DDBBBD', '....DDDD', '.....A.A'
        ], {0: '.....A..', 7: 'LBBBBBDL', 8: 'LBWWBBDL', 9: 'LBBBBBDL', 10: 'LBCDBBBL', 11: 'DBCDBBBL', 15: '....A.A.'}],
        loosepea: [['....', '..LL', '.LBB', 'LBWK', 'LBBB', 'DBBB', '.DBC', '..DD'], {0: '..LL', 1: '.LBB', 2: 'LBWK', 3: 'LBBB', 4: 'DBBB', 5: '.DBC', 6: '..DD', 7: '....'}],
        dishes: [[
            '......LLLL', '...LLLCCCC', '..LBBBCACC', '..DDDDDDDD', '.LLLLLLLLL', '.LBBBBBBBB', '.LBWWBBBBB', '.LBWWBBBWW', '.LBDWBBBWW',
            '.LBBBBBBDW', '.DBBBBBBBB', '.DDDDDDDDD', 'LLLLLLLLLL', 'LBBBBBBBBB', 'LAABAABAAB', 'LBBBBBBBBB', 'DBBBBBBBBB', 'DDDDDDDDDD'
        ]],

        /* ---------- The Paper Zodiac: signs, more or less ---------- */
        paperram: [[
            '..AAAA..', '.ACCCCA.', 'ACLLLCCA', 'ACLKLCAL', 'ACLLCALL', '.ACCALLB', '..AALBBB', '...LLKKB',
            '...LBWKB', '...LBBBB', '....BBBD', '....LBDK', '.....BBK', '.....DBB', '......DD', '........'
        ], {0: '........', 1: '..AAAA..', 2: '.ACCCCA.', 3: 'ACLLLCAL', 4: 'ACLKCALL', 5: 'ACCCALLB', 6: '.AAALBBB', 15: '......DD', 14: '.....DBB', 13: '.....BBB'}],
        foldedgull: [[
            '........', 'L.......', 'LL......', 'LBL....L', 'LBBL..LB', '.LBBLLBB', '.DLBBWKB', '..DLBKKB',
            '..DDLBBB', '...DDLBA', '....DDAA', '.....DBA', '.....DBB', '......DB', '......D.', '........'
        ], {1: '........', 2: '........', 3: '.......L', 4: 'LLLL..LB', 5: 'LBBBLLBB', 6: 'DLBBBWKB', 7: '.DLLBKKB', 9: 'LLDDDLBA', 10: '.LLDDDAA'}],
        cardbull: [[
            'AA......', 'AAA.....', '.AAAA...', '..DAALLL', 'LL.LLBBB', '.LLLBBBB', '..DLKKBB', '...LKWBB',
            '...LBBBB', '...LBBBB', '..LBCCCC', '..LCCKCC', '..LCCCCC', '..DBCKKK', '...DBCCA', '....DDDA'
        ], {4: '...LLBBB', 5: 'LLLLBBBB', 6: '.DDLWKBB', 7: '...LKKBB', 13: '..DBCCCC', 14: '...DBCAA', 15: '....DDAA'}],
        uneasyscales: [[
            '.......L', '......LB', '.LLLLLBB', 'LBBBBBBB', 'D.D..DBB', 'D..D..LB', 'D..D.LWW', 'D...DLWK',
            'AAAAALWK', 'LCCCADBW', '.DCCD.LB', '..DD..LB', '......LB', '.....LBB', '....LBBB', '....DDDD'
        ], {2: '....LLBB', 3: 'LLLLBBBB', 4: 'LBBBBDBB', 5: 'D..D..LB', 6: 'D..D.LKW', 7: 'D..D.LKW', 8: 'D...DLWW', 9: 'AAAAADBB', 10: 'LCCCA.LB', 11: '.DCCD.LB', 12: '..DD..LB'}],
        archerless: [[
            '.......A', '......AA', '.....A.A', 'LL.....A', 'LBL....A', '.LBL...D', '..LBL..D', '..LKBL.D',
            '..LBWKBD', '..LBKKBD', '..LBBBBD', '.LBL.DBD', 'LBL...DD', 'BL....CD', '......CC', '......C.'
        ], {3: '.......A', 4: 'LL.....A', 5: 'LBL....D', 6: '.LBLLLLD', 11: '.LBBDDBD', 12: '.LBL...D', 13: 'LBL...CD', 14: 'BL....CC', 15: '......C.'}],
        joinedfish: [[
            '.....LLL', '...LLBBB', '..LBBBBB', '.LBWWBBC', '.LBWKBCB', '.LBBBBBC', '..DBBBCB', '...DBBBD',
            'A...DDDL', 'AA.A..LB', '.AAA.LBB', '.AA.LBBB', 'A.A.DBWK', '....DBBB', '.....DDB', '.......D'
        ], {4: '.LBKWBCB', 8: '....DDDL', 9: 'AA...LBB', 10: '.AAALBBB', 11: '.AA.LBBB', 12: 'AA..DBKW', 14: '.....DBB', 15: '......DD'}],
        confetti: [['..LL', '..LB', '.LBB', 'LBWK', 'DBKK', '.DBB', '..DB', '..DD'], {0: '....', 1: '..LL', 2: 'LLBB', 3: 'LBWK', 4: 'DBKK', 5: 'DDBB', 6: '..DD', 7: '....'}],
        gluepot: [[
            '......AAAA', '.....ACCCC', '.....AAAAA', '....KKKKKK', '...WWWWWWW', '..LWWWWWWB', '..LBWWBBWB', '..LBBWBBWB', '..LBBWBBBB',
            '..LBBBBBBB', '.LBAAAAAAA', '.LBACCKCCK', '.LBAAAAAAA', '.LBBBBBBBB', '.DBBBBBBBB', '.DDBBBBBBB', '..DDDDDDDD', '...KKKKKKK'
        ]],

        /* ---------- Opposites Fair: what one can win there, and what one cannot ---------- */
        balloondog: [[
            '..LL....', '.LWBB...', '.LBBB...', '.BBBBK..', '..BBBLLL', '...KLWBB', '...LBBBB', '...BWKBB',
            '...BKKBB', '...DBBBK', '....DBBK', '..LLKDDD', '.LWBBKLB', '.LBBBKBB', '.DBBD.DD', '..DD....'
        ], {0: '........', 1: '..LL....', 2: '.LWBB...', 3: '.LBBBK..', 12: '.LWBBKLB', 13: '.DBBDKBB', 14: '..DD..DD', 15: '........'}],
        ticketbird: [[
            '........', '.....LLL', 'L...LBBB', 'LL..LBBB', 'LBL.DBBB', '.LBLLWWK', '.LBBBWKK', '..LBBBBB',
            '..DLBBAA', '...DLBAA', '....DCDC', '....LBBB', '....LBAB', '....LBBB', '....D.D.', '........'
        ], {2: '....LBBB', 3: '....LBBB', 4: '....DBBB', 5: '...LLWWK', 6: '.LLBBWKK', 7: 'LBBBBBBB', 8: 'LBDLBBAA', 9: 'LD..LBAA'}],
        bumpercar: [[
            '.......A', '......AA', '.......C', '.......C', '....LLLL', '...LWWWW', '..LWWWWW', '..LBBBBB',
            '.LBBBBBB', 'KLBAABBB', 'KBBAABBB', 'KBBBBWWW', 'KDBBWKWK', 'KKDDBWWW', '.KKKKKKK', '...KK...'
        ], {0: '........', 1: '......AA', 9: 'KLBWWBBB', 10: 'KBBWWBBB'}, {0: '......A.', 1: '.......A'}],
        clawmachine: [[
            '..AAAAAA', '.LLLLLLL', '.LCCCCCC', '.LCCCCCW', '.LCCCCWW', '.LCWCCWC', '.LCCCCCC', '.LCKKCCC',
            '.LCKWCCC', '.LCCCCCC', '.LBBBBBB', '.LBAABBB', '.LBAABKK', '.DBBBBKK', '.DDDDDDD', '..KK....'
        ], {0: '..CACACA', 3: '.LCCCCCC', 4: '.LCCCCCW', 5: '.LCCCCWW', 6: '.LCWCCWC', 8: '.LCKKCCC'}],
        candyfloss: [[
            '....LLLL........', '...LLBBBLL......', '..LBBDDBBBLLL...', '..LBDLLLDBBBBL..',
            '.LBDLBBBLDBDDBL.', '.LBBBDDBBBDLLDB.', 'LBDDDLLLDBBBBBD.', 'LBLLLBBBLDDBBBD.',
            'BKKKBBKKKBDLL...', 'BWKBBBWKBBBL....', '.BBBBBBBBDLL.L..', '.DDBKKKBBBBBL...',
            '...DDBBBDDDD....', '......AACD......', '.......AAC......', '........AC......'
        ], {0: '.....LLLL.......', 1: '....LLBBBLL.....', 9: 'BKWBBBKWBBBL....', 11: '.DDBBKKBBBBBL...', 14: '......AAC.......', 15: '......AC........'}],
        twocups: [[
            '...A....', '....A...', '.LLLLLL.', '.DDDDDD.', '.LBBBBBK', '.LWWBBBL', '.LWKBBBL', '.LBBBBBK',
            '.DBCCBB.', '..DBBB..', '...DDD..', 'LLLLLLLL', 'DBBBBBBB', '..DDDDDD', '......LB', '....DDDD'
        ], {0: '....A...', 1: '...A....', 6: '.LKWBBBL'}],
        popcorn: [['..LL', '.LBB', 'LBBL', 'BWKB', 'BKKB', '.BBB', '.DDB', '..DD'], {0: '.LL.', 1: 'LBBL', 2: 'LBBB', 5: 'DBBB', 6: '.DBB', 7: '..D.'}],
        prizebox: [[
            '..LLLLLLLL', '.LBBBBBBBB', '.DDDDDDDDD', '.LBKKKKKKK', '.LBKKAAKKK', '.LBKAAAAAA', '.LBKAAWWAA', '.LBKAAWKAA', '.LBKKAAAAK',
            '.LBKAAAAAL', '.LBAAKAALL', '.LBAAKAALL', '.LBKKKAAAA', '.LBBBBBBBB', '.DDDDDDDDD', '.LCCCCCCCC', '.DBBBBBBBB', '..KKKKKKKK'
        ]]
    };
    const CAST = {
        k2c: {grunt: 'balloondog', wing: 'ticketbird', heavy: 'bumpercar', captor: 'clawmachine', courier: 'candyfloss', splitter: 'twocups', mote: 'popcorn', dancer: 'balloondog party', drifter: 'ticketbird dusk', rock: 'prizebox'},
        k2b: {grunt: 'paperram', wing: 'foldedgull', heavy: 'cardbull', captor: 'uneasyscales', courier: 'archerless', splitter: 'joinedfish', mote: 'confetti', dancer: 'paperram party', drifter: 'foldedgull dusk', rock: 'gluepot'},
        k2a: {grunt: 'rawegg', wing: 'whiskwing', heavy: 'sulkpot', captor: 'cloche', courier: 'shaker', splitter: 'weepingonion', mote: 'loosepea', dancer: 'rawegg party', drifter: 'whiskwing dusk', rock: 'dishes'}
    };
    const FPS = {rawegg: 4, whiskwing: 9, sulkpot: 4, cloche: 3, shaker: 6, weepingonion: 2, loosepea: 5, paperram: 3, foldedgull: 6, cardbull: 3, uneasyscales: 2, archerless: 5, joinedfish: 4, confetti: 6, balloondog: 4, ticketbird: 8, bumpercar: 6, clawmachine: 2, candyfloss: 6, twocups: 5, popcorn: 6};

    /* Bullets of their own, by the rule of shooter-attacks-look.js: a white heart if it hurts, none if it does not. */
    const SHAPES = {
        dough: ['..KKKKK..', '.KRRRRRK.', 'KRWWWWWRK', 'KRWWWWRRK', 'KRRWWRRRK', '.KRRRRRK.', '..KKKKK..'],
        doughier: ['...KKKKKKK...', '.KKRRRRRRRKK.', 'KRRWWWWWWRRRK', 'KRWWWWWWWWRRK', 'KRWWRWWRWWRRK', 'KRWWWWWWWWRRK', 'KRRWWWWWWRRRK', 'KRRRRRRRRRRRK', '.KKRRRRRRRKK.', '...KKKKKKK...'],
        doughiest: ['.....KKKKKKK.....', '...KKRRRRRRRKK...', '..KRRWWWWWWRRRK..', '.KRWWWWWWWWWWRRK.', 'KRWWWKWWWWKWWWRRK', 'KRWWWKWWWWKWWWRRK', 'KRWWWWWWWWWWWWRRK', 'KRWWWWWKKWWWWWRRK', 'KRWWWWWKKWWWWWRRK', 'KRRWWWWWWWWWWRRRK', 'KRRRWWWWWWWRRRRRK', '.KRRRRRRRRRRRRRK.', '..KKRRRRRRRRRKK..', '....KKKKKKKKK....'],
        bun: ['..GGGGG..', '.G.....G.', 'G.G.G.G.G', 'G.......G', '.GGGGGGG.'],
        oil: ['...K...', '..KRK..', '..KRK..', '.KRWRK.', 'KRWWWRK', 'KRWWWRK', '.KRRRK.', '..KKK..'],
        puddle: ['...KKKKKKK...', '.KKRRRRRRRKK.', 'KRRWWRWWWWRRK', 'KRWWWWWRWWWRK', '.KKRRRRRRRKK.', '...KKKKKKK...'],
        toast: ['.KKK.KKK.', 'KRRRKRRRK', 'KRWWWWWRK', '.KWWWWWK.', '.KWRWRWK.', '.KWWWWWK.', '.KWRRRWK.', '.KWWWWWK.', '.KKKKKKK.'],
        servedpea: ['.GG.', 'G..G', 'G..G', '.GG.'],
        glider: ['K.......K', 'KK.....KK', 'KRK.K.KRK', 'KWRKRKRWK', '.KWRRRWK.', '.KWWRWWK.', '..KWRWK..', '..KWWWK..', '...KWK...', '....K....'], gliderup: ['....K....', '...KWK...', '..KWWWK..', '..KWRWK..', '.KWWRWWK.', '.KWRRRWK.', 'KWRKRKRWK', 'KRK.K.KRK', 'KK.....KK', 'K.......K'],
        gliderright: ['KKKK......', '.KRWKK....', '..KRWWKK..', '...KRRWWKK', '..KRRRRWWK', '...KRRWWKK', '..KRWWKK..', '.KRWKK....', 'KKKK......'], gliderleft: ['......KKKK', '....KKWRK.', '..KKWWRK..', 'KKWWRRK...', 'KWWRRRRK..', 'KKWWRRK...', '..KKWWRK..', '....KKWRK.', '......KKKK'],
        phase: ['..KKK..', '.KRRRK.', 'KRWWWRK', 'KRWWWRK', 'KRWWWRK', '.KRRRK.', '..KKK..'],
        phase0: ['....G.G.G....', '..G.......G..', '.............', '.G.........G.', '.............', 'G...........G', '.............', 'G...........G', '.............', '.G.........G.', '.............', '..G.......G..', '....G.G.G....'],
        phase1: ['....GGGGG....', '..GG.....GG..', '.G.........G.', '.G.........GG', 'G..........GG', 'G..........GG', 'G..........GG', 'G..........GG', 'G..........GG', '.G.........GG', '.G.........G.', '..GG.....GG..', '....GGGGG....'],
        phase2: ['....GGGGG....', '..GG...GGGG..', '.G......GGGG.', '.G.......GGG.', 'G........GGGG', 'G........GGGG', 'G........GGGG', 'G........GGGG', 'G........GGGG', '.G.......GGG.', '.G......GGGG.', '..GG...GGGG..', '....GGGGG....'],
        phase3: ['....KKKKK....', '..KKRRRRRKK..', '.KRRWWWWWRRK.', '.KRWWWWWWWRK.', 'KRWWKWWWKWWRK', 'KRWWKWWWKWWRK', 'KRWWWWWWWWWRK', 'KRWWWWWWWWWRK', 'KRWWKKKKKWWRK', '.KRWWWWWWWRK.', '.KRRWWWWWRRK.', '..KKRRRRRKK..', '....KKKKK....'],
        snips: ['...KKKKK...', '..KRRKRRK..', '..KRKKKRK..', '..KRRKRRK..', '...KKWKK...', '...KWWWK...', '...KWKWK...', '...KWKWK...', '....KKK....'], snipsopen: ['.KKK...KKK.', 'KRRRK.KRRRK', 'KRKRK.KRKRK', 'KRRRKKKRRRK', '.KKKWWWKKK.', '...KWWWK...', '..KWWKWWK..', '.KWWK.KWWK.', '.KKK...KKK.'],
        scrap: ['.KKKKK..', 'KWWWWRK.', 'KWRRWWRK', '.KWWRRWK', '.KRWWWWK', '..KKKKK.'],
        /* R is a plus, M a minus; one is a cross and the other a bar, for eyes that do not see the difference in color. */
        pos: ['...KKK...', '...KRK...', '...KRK...', 'KKKRWRKKK', 'KRRWWWRRK', 'KKKRWRKKK', '...KRK...', '...KRK...', '...KKK...'], neg: ['.........', '.KKKKKKK.', 'KMMMMMMMK', 'KMWWWWWMK', 'KMMMMMMMK', '.KKKKKKK.'],
        waltz: ['...KKK...', '..KRRRK..', '..KRWRK..', '.KRRWRRK.', 'KRWWWWWRK', '.KRRWRRK.', '..KRWRK..', '..KRRRK..', '...KKK...'], waltzneg: ['..KKKKKKK..', '.KMMMMMMMK.', 'KMMMMMMMMMK', 'KMWWWWWWWMK', 'KMWWWWWWWMK', 'KMMMMMMMMMK', '.KMMMMMMMK.', '..KKKKKKK..'],
        wheel: ['....KKKKK....', '..KKRRKMMKK..', '.KRR..K..MMK.', '.KR...K...MK.', 'KR..K.K.K..MK', 'KR...KWK...MK', 'KKKKKWWWKKKKK', 'KM...KWK...RK', 'KM..K.K.K..RK', '.KM...K...RK.', '.KMM..K..RRK.', '..KKMMKRRKK..', '....KKKKK....'],
        lode: ['.KKKK...KKKK.', 'KWWWWK.KWWWWK', 'KWWWWK.KWWWWK', 'KRRRRK.KMMMMK', 'KRRRRK.KMMMMK', 'KRRRRK.KMMMMK', 'KRRRRKKKMMMMK', 'KRWWRRKMMWWMK', 'KRWKRRKMMKWMK', '.KRRRRKMMMMK.', '..KRRRKMMMK..', '...KKKKKKK...']
    };
    return {PALETTES, SPRITES, CAST, FPS, SHAPES};
});

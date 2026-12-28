/*
 * The creatures of pack K1, made for this site. Same notation as shooter-enemies.js: one character is one pixel,
 * rows are the left half, later frames list only the rows that change. CAST goes by the id of the world.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK1Enemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        goggles: {L: '#c8f8ff', B: '#48b8e0', D: '#1c5c94', K: '#06142c', W: '#ffffff', A: '#ff8a4a', C: '#ffd257', E: '#ffffff'},
        waterwing: {L: '#ffe0a0', B: '#ff9a3c', D: '#b04c28', K: '#2c1008', W: '#ffffff', A: '#fff4d8', C: '#48c8e0', E: '#ffffff'},
        bathcap: {L: '#ffd8ec', B: '#ff80b4', D: '#a83878', K: '#2c0c24', W: '#ffffff', A: '#ffe0c0', C: '#d8a080', E: '#ffffa0'},
        whistle: {L: '#eef6ff', B: '#a4b8d4', D: '#5a6c94', K: '#121830', W: '#ffffff', A: '#ff5a4a', C: '#ffd257', E: '#ffd257'},
        bathduck: {L: '#fff8b0', B: '#ffd23c', D: '#c0802c', K: '#2c1c08', W: '#ffffff', A: '#ff8038', C: '#48c8e0', E: '#ffffff'},
        plaster: {L: '#ffe8d0', B: '#f0b890', D: '#a86c58', K: '#2c1410', W: '#ffffff', A: '#fff8f0', C: '#c04860', E: '#ffffff'},
        earplug: {L: '#fff0a0', B: '#e8c040', D: '#90682c', K: '#241808', W: '#ffffff', A: '#ff8a4a', C: '#48b8e0', E: '#ffffff'},
        legs: {L: '#fff2d8', B: '#38b0c8', D: '#1c5878', K: '#0c1428', W: '#ffffff', A: '#ff5c70', C: '#ffc83c', E: '#ffffff'},
        sockpuppet: {L: '#e4bc98', B: '#c48c6c', D: '#905848', K: '#281018', W: '#ffffff', A: '#e84c50', C: '#30a090', E: '#ffd257', glow: .2},
        mitten: {L: '#f08478', B: '#d44450', D: '#981c40', K: '#280818', W: '#ffffff', A: '#fff4e0', C: '#ffd257', E: '#ffffff', glow: .2},
        teacosy: {L: '#a8f0dc', B: '#38a898', D: '#1c5c70', K: '#081c28', W: '#ffffff', A: '#fff4e0', C: '#e84c50', E: '#ffd257', glow: 0.2},
        crochet: {L: '#f0f4ff', B: '#a0b0d8', D: '#505c98', K: '#0c1030', W: '#ffffff', A: '#e84c50', C: '#ffb0a0', E: '#ffd257', glow: .2},
        bobbin: {L: '#ffe8b8', B: '#d09858', D: '#805030', K: '#241008', W: '#ffffff', A: '#e84c50', C: '#ffb0a0', E: '#ffffff', glow: .2},
        pompom: {L: '#f4d890', B: '#e0b04c', D: '#b07838', K: '#281808', W: '#ffffff', A: '#e84c50', C: '#fff4e0', E: '#ffffff', glow: .2},
        lint: {L: '#f4f0ff', B: '#b8b0d0', D: '#686088', K: '#141024', W: '#ffffff', A: '#e84c50', C: '#ffd257', E: '#ffffff', glow: .2},
        jumper: {L: '#c8d4ff', B: '#6880e0', D: '#384090', K: '#0c0c28', W: '#ffffff', A: '#fff4e0', C: '#e84c50', E: '#ffd257', glow: .2},
        scarf: {L: '#983050', B: '#882444', D: '#742040', K: '#240814', W: '#ffffff', A: '#e0a890', C: '#ffe9b8', E: '#ffd257', glow: .16},
        paperboat: {L: '#ffffff', B: '#dce4f4', D: '#8c98c0', K: '#10142c', W: '#ffffff', A: '#e85858', C: '#48a8e0', E: '#ffd257'},
        crane: {L: '#fff4d0', B: '#ffc85c', D: '#c87c38', K: '#281408', W: '#ffffff', A: '#e85858', C: '#fff4e0', E: '#ffffff'},
        cloud: {L: '#f0f8ff', B: '#a8bcdc', D: '#5c70a4', K: '#10142c', W: '#ffffff', A: '#c89868', C: '#48a8e0', E: '#ffd257'},
        umbrella: {L: '#ff9c8c', B: '#d83c54', D: '#7c1c48', K: '#200818', W: '#ffffff', A: '#fff4e0', C: '#48a8e0', E: '#c89868'},
        envelope: {L: '#fffbe8', B: '#e8d8b0', D: '#a88c64', K: '#241808', W: '#ffffff', A: '#e85858', C: '#48a8e0', E: '#ffffff'},
        fortune: {L: '#d0f8d8', B: '#58c088', D: '#2c7068', K: '#08201c', W: '#ffffff', A: '#ffd257', C: '#e85858', E: '#ffffff'},
        droplet: {L: '#d8f4ff', B: '#58b8f0', D: '#2c60a8', K: '#081430', W: '#ffffff', A: '#ffffff', C: '#ffd257', E: '#ffffff'},
        paperdoll: {L: '#ffffff', B: '#f0dcc8', D: '#a08078', K: '#20101c', W: '#ffffff', A: '#e85858', C: '#48a8e0', E: '#ffd257'},
        crumple: {L: '#ffffff', B: '#d0d0d8', D: '#80809c', K: '#14142c', W: '#ffffff', A: '#e85858', C: '#48a8e0', E: '#ffd257'},
        basket: {L: '#ffd8a0', B: '#c88848', D: '#7c4428', K: '#201008', W: '#ffffff', A: '#e84c50', C: '#38a898', E: '#fff4e0'},
        locker: {L: '#a8d8d0', B: '#58988c', D: '#2c5c5c', K: '#0a1c20', W: '#ffffff', A: '#ffd257', C: '#ff8a4a', E: '#ffffff'}
    };

    const SPRITES = {
        /* ---------- The Deep End: what people leave at the pool ---------- */
        goggles: [[
            '........', '..AAAAAA', '.AA...AA', 'AA......', 'A.KKKK..', '.KLLLLK.', 'KLWWWLBK', 'LLWKKWBB',
            'LBWKKWBB', 'KBWWWBBK', '.KBBBBK.', '..KKKK..', '...D..CC', '..DB.CC.', '.DB..C..', '........'
        ], {7: 'LLWWKKBB', 8: 'LBWWKKBB', 12: '..DB..CC', 13: '..DB..CC', 14: '...D...C'}],
        waterwing: [[
            '........', '.LLL....', 'LAAAL...', 'LABBBL..', 'LABBBBLL', '.LBBBBBB', '..DBBWWB', '...DBWKB',
            '....DBBB', '....DBCC', '.....DBB', '.....DD.', '......D.', '........', '........', '........'
        ], {1: '........', 2: '........', 3: '.LLL....', 4: 'LAAAALLL', 5: 'LABBBBBB', 6: 'LBBBBWWB', 7: '.DDDBWKB'},
        {1: '........', 2: '........', 3: '......L.', 4: '....LLBB', 5: '..LLBBBB', 6: '.LABBWWB', 7: 'LABBBWKB', 8: 'LABBDBBB', 9: 'LBBD.BCC', 10: '.DD..DBB'}],
        bathcap: [[
            '......LLLLL.....', '....LLBBEBBB....', '...LBEBBBBBBB...', '...LBBBBEBBBBD..',
            '..LBBEBBBBBEBD..', '..LDDBBBBBBBBD..', '..AAADDBBEBBBD..', '..KKAAADDBBBD...',
            'EAAAAAACDDDD....', 'EEAAACAACAC.....', '.AAAAAACAAC..AA.', '..KKKAAAAC..AAC.',
            '...CAAAACAAAAC..', '....CCCAAAAAC...', '......CAAACC....', '.....BBBDCC.....'
        ], {7: '..AKKAADDBBBD...', 10: '.AAAAAACAAC.....', 11: '.KKAAAAAAC......', 12: '..KCAAAACAAAA...', 13: '....CCCAAAACAAA.', 14: '......CAAACCCAAC'}, {7: '..AAAAADDBBBD...', 10: '.AAAAAACAAC.....', 11: '..AKKAAAAC......', 12: '...KKAAACAAAAAAA', 13: '....CCCAAAACCCC.'}],
        whistle: [[
            '...........CC...', '..........C..C..', '..........C..C..', '..........DCCD..',
            'LLLLLLLLLLLBBD..', 'LBBBBKKKKBBBBBD.', 'LBBBBKAAKLLBBBD.', 'DDDDDKAKLLLLBBBD',
            '....DBKLLKKKKBBD', '....DBLLKWWWWKBD', '....DBLLKWWKKKBD', '....DBBLBWWKKBBD',
            '....DBBBBBBBBBBD', '.....DBBBBBBBBD.', '......DDBBBBDD..', '........DDDD....'
        ], {0: '............CC..', 1: '...........C..C.', 2: '..........C..C..', 5: 'LBBBBKKKKBBBBBD.', 6: 'LBBBBKKAKLLBBBD.', 7: 'DDDDDKKKLLLLBBBD', 9: '....DBLLKKWWWKBD', 10: '....DBLLKKKWWKBD', 11: '....DBBLBKKWWBBD'}],
        bathduck: [[
            '........', '....LLLL', '...LBBBB', '..LBBBBB', '..LBWWBB', '..LBKWBB', '..DBBAAA', '...DAAAA',
            'L..DDAAA', 'LL.LBBBB', 'LBLBBBBB', 'LBBBBBBB', 'DBBBBBBB', '.DBBBBBB', '..DDDDDD', '.CC..CC.'
        ], {8: '...DDAAA', 9: 'L..LBBBB', 10: 'LLLBBBBB', 15: 'CC..CC..'}],
        plaster: [[
            '........', '........', '.LL.....', 'LBBLL...', 'LBDBBLL.', 'LBBBAAAA', '.LBDAAWW', '.LBBAAWK',
            '..LBAAAA', '..LDAACC', '...BAAAA', '..LBBBBB', '.LBDBBD.', '.DBBBD..', '..DDD...', '........'
        ], {2: '........', 3: '.LLLL...', 4: 'LBBDBLL.', 6: 'LBBDAAWW', 7: '.LBBAAKW', 9: '..LDAACK', 12: '..LBDBB.', 13: '..DBBD..', 14: '...DD...'}],
        earplug: [['..LL', '.LBB', '.LWK', '.LBB', '..AA', '.CCC', '.DBB', '..DD'], {0: '....', 1: '..LL', 2: '.LBB', 3: '.LWK', 4: '..BB', 5: '..AA'}],
        /* Somebody under water, on their head: striped stockings, flippers, a swimming ring. Both legs always go the same way. */
        legs: [[
            '..CC........CC..', '.CCCC......CCCC.', '.CCCCC....CCCCC.', '...CCCCCCCCCC...',
            '.....CCDCCC.....', '.....LLDLLL.....', '.....BBDBBB.....', '.....LLDLLL.....',
            '.....BBDBBB.....', '.....LLDLLL.....', '.....BBDBBB.....', '.....LLDLLL.....',
            '....BBBDBBBB....', '..AAAAAAAAAAAA..', '..AWWAAWWAAWWA..', '...AAAAAAAAAA...'
        ], {0: 'C........CC.....', 1: 'CC......CCCC....', 2: 'CCC....CCCCC....', 3: 'CCCCCCCCCC......', 4: '..CCDCCC........', 5: '...LLDLLL.......', 6: '...BBDBBB.......', 7: '...LLDLLL.......', 8: '....BBDBBB......', 9: '....LLDLLL......', 10: '....BBDBBB......'}, {0: '.....CC........C', 1: '....CCCC......CC', 2: '....CCCCC....CCC', 3: '......CCCCCCCCCC', 4: '........CCDCCC..', 5: '.......LLDLLL...', 6: '.......BBDBBB...', 7: '.......LLDLLL...', 8: '......BBDBBB....', 9: '......LLDLLL....', 10: '......BBDBBB....'}],
        locker: [[
            'LLLLLLLLLL', 'LBBBBBBBBB', 'LBDDDDDBBD', 'LBBBBBBBBB', 'LBDDDDDBBD', 'LBBBBBBBBD', 'LBBWWBBAAD', 'LBBWWBBAAD', 'LBBDWBBBBD',
            'LBBBBBBCBD', 'LBBBBBBBBD', 'LBKKKKKBBD', 'LBBBBBBBBD', 'LBBBBBBBBD', 'LBBBBBBBBD', 'LBBBBBBBBD', 'DDDDDDDDDD', '.KK.......'
        ]],

        /* ---------- Loose Ends: things made for people who did not come ---------- */
        sockpuppet: [[
            '...EEEE.', '..E.EE..', '...LLLLL', '..LBBBBB', '.LBBWWBB', '.LBBWKBB', '.LBBWWBB', '.LBBBBBB',
            'LBBBBBBB', 'LKAAAAAA', 'LKKAAAAA', '.LBKKKKK', '..DBBBBB', '...CCCCC', '...DBBBB', '...CCCCC'
        ], {9: 'LBKKKKKK', 10: '.LBBBBBB', 11: '.DBBBBBB', 5: '.LBBKWBB'}],
        mitten: [[
            '........', '.LL.....', 'LBBL....', 'LBBBL...', 'LBBBBL..', '.LBAABLL', '.LBBAABB', '..LBBWWB',
            '..DBBWKB', 'LL.DBBBB', 'LBLDBBCC', '.LBBBBCC', '..DBBBBB', '....AAAA', '....LALA', '.....AAA'
        ], {1: '........', 2: '........', 3: 'LL......', 4: 'LBBLL...', 5: 'LBBABLLL', 6: '.LBBAABB'},
        {1: '........', 2: '........', 3: '........', 4: '......LL', 5: '...LLLBB', 6: '.LLBAABB', 7: 'LBBBBWWB', 8: 'LBBBBWKB', 9: 'LBBDBBBB', 10: '.DD.BBCC', 11: '...DBBCC'}],
        teacosy: [[
            '.......CC.......', '......CLCC......', '.......CC.......', '.....LLBBBD.....',
            '....LBABABBD....', '...LBBBBBBBBD...', 'WW.LABABABABD...', 'AWWLBBBBBBBBDAA.',
            '.AWKKKKKBBABDD.A', '..AKWWKKKBBBBD.A', '..AKKWWWKKABBD.A', '...LKKKKKBBBBDAA',
            '...LBABABABBDAA.', '...DBBBBBBBBD...', '....DDDDDDDD....', '....AA....AA....'
        ], {0: '........CC......', 1: '.......CLCC.....', 2: '.......CC.......', 9: '..AKKWWWKBBBBD.A', 10: '..AKKKKWKKABBD.A', 15: '...AA......AA...'}, {8: '.AWLBBBBBBABDD.A', 9: '..AKKKKKKBBBBD.A', 10: '..ALBABABBABBD.A', 11: '...LBBBBBBBBBDAA'}],
        crochet: [[
            '.....LLL', '....LBBB', '...LBKKK', '...LBK.K', '...LBBK.', '....LBBK', '.....LBB', '..CCCLBB',
            '.CAACAAA', 'CAWWWACC', 'CAWKWAAA', 'CAWWWACC', '.CAACAAA', '..DAACCC', '...DDAAA', '......LB'
        ], {8: '.CACACAC', 9: 'CAWWWAAA', 10: 'CAWWKACC', 11: 'CAWWWAAA', 12: '.CACACCC', 14: '...DDACC'}],
        bobbin: [[
            '.LLLLLLL', 'LBBBBBBB', 'DDDDDDDD', '..CAAAAA', '..ACCCCC', '..AWWAAA', '..CWKCCC', '..AWWAAA',
            '..CACCCC', '..AAAKKK', '..CCCCCC', '..AAAAAA', 'LLLLLLLL', 'DBBBBBBB', '.DDDDDDD', '..CC..CC'
        ], {3: '..ACCCCC', 4: '..CAAAAA', 5: '..CWWCCC', 6: '..AKWAAA', 7: '..CWWCCC', 15: '.CC..CC.'}],
        pompom: [[
            '...L..L.', '.L.BL.BL', '..LBBLBB', 'LBBBBBBB', '.BLBBBBB', 'LBBWWWBB', '.LBWKWBB', 'BBBWWWBB',
            '.LBBBBBB', 'LBBBBKKK', '.BLBBBKK', 'DBBBBBBB', '..DBBDBB', '.D.BD.BD', '...D..D.', '........'
        ], {0: '........', 1: '..L.L.L.', 2: '.LBLBBLB', 3: '.BBBBBBB', 6: 'LBBWKWBB', 9: '.BBBBBKK', 13: '..DBDDBD', 14: '........'}],
        lint: [['.L.L', '..LB', 'LLBB', '.LWK', 'LBBB', '..BB', '.D.D', '....'], {0: '..L.', 1: '.LBB', 5: '.DBB', 6: '..D.'}],
        jumper: [[
            'LL......', 'LBL.....', '.LBL..EE', '.DBBLEKK', '..DBBEKK', '...DBBEE', '....BBBB', '....BAAB',
            '....ABBA', '....BCCB', '....CBBC', '....BBBB', '....BAAB', '....ABBA', '....DDDD', '....E.E.'
        ], {0: '........', 1: '........', 2: '......EE', 3: '...LLEKK', 4: 'LLLBBEKK', 5: 'LBBBBBEE', 6: 'DDD.BBBB'}, {0: '........', 1: '........', 2: '......EE', 3: '....LEKK', 4: '...LBEKK', 5: '..LBBBEE', 6: '.LBDBBBB', 7: '.LBDBAAB', 8: 'LBD.ABBA', 9: 'LL..BCCB'}],
        scarf: [[
            '........', '........', '.LLLLLLL', 'LBBBBBBB', 'LABBAABB', 'LAABAAAB', 'LBWWWBBA', 'LBWKWBBB',
            'LBWWWBBB', 'LABBAABB', 'LACBACAB', 'LBBABBKK', 'DBBBBBBB', '.DDDDDDD', '........', '........'
        ], {2: '........', 3: '.LLLLLLL', 7: 'LBKWWBBB', 13: 'DBBBBBBB', 14: '.DDDDDDD'}],
        basket: [[
            '...LLLLLLL', '..LB......', '.LB..AAA..', '.LB.ALAAAC', 'LB.AALAACL', 'LB.ALAACLC', 'LLLLLLLLLL', 'BDBDBDBDBD', 'LBLBLBLBLB',
            'BDWWBDBDBD', 'LBKWLBLBLB', 'BDWWBDBDBD', 'LBLBLBLBKK', 'BDBDBDBDBK', '.BLBLBLBLB', '.BDBDBDBDB', '..DDDDDDDD', '...KK.....'
        ]],

        /* ---------- Paper Weather: cut out along the dotted line ---------- */
        paperboat: [[
            '.......L', '......LL', '......LB', '.....LBB', '.....LBB', '....LBBB', '....LBBB', 'L..LBBBB',
            'LL.LBWWB', 'LBLLBWKB', 'LBBDDDDD', '.LBBBBBB', '.DBBAAAA', '..DBBAAA', '..CDDDDD', '.C..CC..'
        ], {15: 'C..CC..C', 9: 'LBLLBKWB', 14: '.CCDDDDD'}],
        crane: [[
            'L.......', 'LL......', 'LBL.....', 'LBBL...L', '.LBBL..L', '.DLBBLLB', '..DLBBBB', '...DBWWB',
            '....BWKB', '....DBBB', '.....DAA', '.....DBB', '......DB', '......DB', '.......D', '........'
        ], {0: '........', 1: '........', 2: '........', 3: 'LLL....L', 4: 'LBBLL..L', 5: '.DLBBLLB', 6: '..DDLBBB'},
        {0: '........', 1: '........', 2: '........', 3: '.......L', 4: '.......L', 5: '....LLLB', 6: '..LLBBBB', 7: 'LLBBBWWB', 8: 'LBBDBWKB', 9: 'LBD.DBBB', 10: 'LD...DAA'}],
        cloud: [[
            '.......LLL......', '....LLLWWLLL....', '...LWWLLBBLLLL..', '...LBDLBBDLBBLL.',
            '..KKDBBLLLDBBBLL', '..BKKBBLWWLDBBBL', '.LBBBLBBBLBBDBBD', 'LLBBKKKBBBLBDLBD',
            'LLBBBWKBDBBBDBBD', '.BBLLLLBDDBBBLD.', 'KKLWWWLLBDBBDDL.', 'CKLWLLLBBDBDLBBD',
            'KKBLLBBBDDLBBBD.', '..DBBBBDDLBBDD..', '...DDDDD.DDD....', '................'
        ], {9: 'C.LLLWLBDDBBBLD.', 10: 'CKLWWWWLBDBBDDL.', 11: 'CKLWWLLLBDBDLBBD', 12: 'C.BLLLBBDDLBBBD.'}, {7: 'LLBBBBBBBBLBDLBD', 8: 'LLBKKKKBDBBBDBBD', 10: 'KBLWWWLLBDBBDDL.', 11: 'KBLWLLLBBDBDLBBD'}],
        umbrella: [[
            '.......E', '.....LLL', '...LLBBA', '..LBBBAA', '.LBBBBAA', '.LBWWBAA', 'LBBWKBAA', 'LBBWWBAA',
            'LBBBBBAA', 'DDKDDDKD', '.K..K..E', '.......E', '.......E', '....E..E', '....E..E', '.....EE.'
        ], {6: 'LBBKWBAA', 9: 'DDDKDDKD', 10: 'K..K...E'}],
        envelope: [[
            '........', '........', 'LLLLLLLL', 'LBLLLLLL', 'LDBLLLLL', 'LBDBLLLL', 'LBBDBLLL', 'LWWBDBLA',
            'LWKBBDAA', 'LWWBBBDA', 'LBBBBBBD', 'LBBBBBKK', 'LBBBBBBB', 'DDDDDDDD', '..C..C..', '........'
        ], {1: '......LL', 2: '...LLBBB', 3: 'LLLBBBBB', 4: 'LDDDBBBB', 5: 'LBBDDDBB', 6: 'LBBBBDDD', 7: 'LWWBBBBA', 9: 'LWWBBBBA', 10: 'LBBBBBBB', 14: '.C..C...'}],
        fortune: [[
            '........', '...L....', '..LBL..L', '.LBBBLLA', 'LBBBBBAA', 'LBWWBAAC', 'LBWKBAAC', '.LBBBBAA',
            '..DBBBBA', '..DBBBKK', '.LBBBBKK', 'LBBBBBBK', 'DBBBBBBD', '.DBBBDDK', '..DBD...', '...D....'
        ], {1: '........', 2: '....LL.L', 3: '...LBBLA', 4: '..LBBBAA', 5: '..LWWBAC', 6: '..LWKBAC', 7: '..LBBBAA', 9: '..DBBBBK', 10: '..LBBBBK', 11: '..LBBBBB', 12: '..DBBBBB', 13: '...DBBBD', 14: '....DDD.', 15: '........'}],
        droplet: [['...L', '..LB', '..LB', '.LBB', 'LBWK', 'LBBB', 'DBBB', '.DDD'], {0: '....', 1: '...L', 2: '..LB', 4: 'LBKW'}],
        paperdoll: [[
            '........', '.....LLL', '.....LBB', '.....LKB', '.....LBB', '......AA', 'L....LBB', 'LLLLLBBB',
            'DBBBBBAA', '.....LBB', '.....AAA', '....LBBB', '....AAAA', '...LBBBB', '....DB..', '....LB..'
        ], {5: '......AA', 6: '.....LBB', 7: '..LLLBBB', 8: 'LLBBBBAA', 9: 'DB...LBB', 14: '...DB...', 15: '..LB....'}, {4: 'L....LBB', 5: 'LL....AA', 6: '.LL..LBB', 7: '..LLLBBB', 8: '...DBBAA', 14: '....DB..', 15: '...LB...'}],
        crumple: [[
            '...LLLLL..', '..LBBDBBLL', '.LBBDBBBBD', 'LBDBBLBBDB', 'LBBDLLBDBB', 'LBBBDBBBLB', 'LDBBWWWDBB', 'LBDBWKWBBD', 'LBBLWWWBDB',
            'DBBBDBBBBB', 'LBDBBBDBKK', 'LBBDBDBBKK', 'DBLBBBBDBB', 'DBBBLDBBBB', '.DBDBBBLBD', '.DDBBDBBBB', '..DDBBDDBB', '....DDDDDD'
        ]]
    };

    const CAST = {
        k1a: {grunt: 'goggles', wing: 'waterwing', heavy: 'bathcap', captor: 'whistle', courier: 'bathduck', splitter: 'plaster', mote: 'earplug', dancer: 'legs', drifter: 'waterwing dusk', rock: 'locker'},
        k1b: {grunt: 'sockpuppet', wing: 'mitten', heavy: 'teacosy', captor: 'crochet', courier: 'bobbin', splitter: 'pompom', mote: 'lint', dancer: 'jumper', drifter: 'scarf', rock: 'basket'},
        k1c: {grunt: 'paperboat', wing: 'crane', heavy: 'cloud', captor: 'umbrella', courier: 'envelope', splitter: 'fortune', mote: 'droplet', dancer: 'paperdoll', drifter: 'crane dusk', rock: 'crumple'}
    };
    const FPS = {goggles: 3, waterwing: 7, bathcap: 2, whistle: 2, bathduck: 3, plaster: 3, earplug: 5, legs: 5, sockpuppet: 3, mitten: 7, teacosy: 2, crochet: 2, bobbin: 5, pompom: 4, lint: 5, jumper: 6, scarf: 2, paperboat: 3, crane: 7, cloud: 3, umbrella: 2, envelope: 4, fortune: 5, droplet: 5, paperdoll: 5};

    return {PALETTES, SPRITES, CAST, FPS};
});

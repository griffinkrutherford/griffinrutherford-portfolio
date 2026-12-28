/*
 * Who lives in the TV world: small things from a television studio, made for this site. Same notation as shooter-enemies.js, which
 * joins them to the others: one character is one pixel, a row of 8 is the left half and is mirrored, a row of 16 is whole.
 * Later frames list only the rows that change.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterTvEnemies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const PALETTES = {
        tvkid: {L: '#ffc078', B: '#e8803c', D: '#9c4430', K: '#241020', W: '#ffffff', A: '#ffe07a', C: '#ff8aa0', E: '#c8fff0'},
        zapper: {L: '#a8b8ff', B: '#5c68d8', D: '#34388c', K: '#10102c', W: '#ffffff', A: '#ff5c70', C: '#ffd84a', E: '#d8f0ff'},
        camera: {L: '#a8f0d8', B: '#40b09c', D: '#1c6470', K: '#081c24', W: '#ffffff', A: '#ffc04a', C: '#ff8aa0', E: '#a8dcff'},
        floodlight: {L: '#ffa0b4', B: '#e04870', D: '#8c2454', K: '#280818', W: '#ffffff', A: '#ffc04a', C: '#ffc8d0', E: '#fff0a0'},
        prize: {L: '#c8f088', B: '#78c848', D: '#38803c', K: '#0c2414', W: '#ffffff', A: '#ff9a90', C: '#ff6ab0', E: '#ffffff'},
        slate: {L: '#b8b0d8', B: '#6c6498', D: '#403868', K: '#14102c', W: '#ffffff', A: '#a8a0d0', C: '#ff90a8', E: '#ffffff'},
        bulb: {L: '#fff6c0', B: '#ffd850', D: '#d08828', K: '#301808', W: '#ffffff', A: '#a8b0c8', C: '#ff90a8', E: '#ffffff'},
        ballerina: {L: '#fff0a0', B: '#ffc83c', D: '#d07c28', K: '#301410', W: '#ffd8f0', A: '#ff6a8c', C: '#ff90d0', E: '#ffffff'},
        kernel: {L: '#ffffff', B: '#fff0c0', D: '#e0a850', K: '#301c10', W: '#ffffff', A: '#ffd068', C: '#ff9a90', E: '#ffffff'},
        dial: {L: '#e0c8a0', B: '#a07c5c', D: '#604434', K: '#1c1014', W: '#fff4dc', A: '#ffc04a', C: '#7c5c48', E: '#ff6a50'}
    };

    const SPRITES = {
        /* A small set with rabbit ears. What is on: it is glad that you are watching. */
        tvkid: [[
            '..A........A....', '...D......D.....', '....D....D......', '.....D..D.......', '.LLLLLLLLLLLLLL.', 'LBBBBBBBBBBBBBBD', 'LBKKKKKKKKKBBBBD', 'LKEEEEEEEEEKAABD',
            'LKEEKEEEKEEKAABD', 'LKEEKEEEKEEKBBBD', 'LKCEEKEKEECKAABD', 'LKEEEEKEEEEKAABD', 'LBKKKKKKKKKBBBBD', 'DBBBBBBBBBBBBBBD', '.DDDDDDDDDDDDDD.', '..DD........DD..'
        ], {0: '.A..........A...', 1: '..DD......DD....', 8: 'LKEEEEEEEEEKAABD', 9: 'LKEKKEEEKKEKBBBD', 15: '...DD......DD...'}],
        /* A remote control. It flies wherever there is something better on. */
        zapper: [[
            '......LL', '.....LBB', 'EE...LBB', 'EWE..LWW', '.EWE.LWK', '.EWWELBB', '..EWELBK', '...EELBB',
            '.....LAB', '.....LBB', '.....LCB', '.....LBB', '.....LBC', '.....DBB', '......DD', '......D.'
        ], {2: '.....LBB', 3: '.....LWW', 4: 'EEEE.LWK', 5: 'EWWWELBB', 6: '.EEEELBK', 7: '.....LBB', 8: '.....LAB', 15: '.....D..'},
        {2: '.....LBB', 3: '.....LWW', 4: '.....LWK', 5: '...EELBB', 6: '..EWELBK', 7: '.EWE.LBB', 8: '.EE..LAB'}],
        /* A studio camera on wheels: two reels on top, and a large round lens to look with. */
        camera: [[
            '..DDDD..', '.DBBBBD.', 'DBBKKBBD', 'DBBKKBBD', '.DBBBBD.', '..DDDDLL', '.LLLLLBB', '.LBBBKKK',
            '.LBBKEEE', '.LBKEEKK', '.LBKEEKW', '.LCKEEKK', '.DBBKEEE', '.DDDDKKK', '..AA.DDD', '.AKKA...'
        ], {2: 'DBKBBKBD', 3: 'DBKBBKBD', 9: '.LBKEEEE', 10: '.LBKKKKK', 11: '.LCKEEEE', 14: '...AADDD', 15: '..AKKA..'}],
        /* A stage light with its two doors open. What it shines on is on. */
        floodlight: [[
            '......DD', '.....D..', '.....DDD', '...LLLLL', 'L..LBBBB', 'BL.LBWWB', 'DBLLBWKB', 'DBBLBBBB',
            'DBBLCBBK', 'DBBDBBBB', 'DBBDDDDD', 'DBDAAAAA', 'DD..EEEE', '....EEEE', '...EEEEE', '...EEE.E'
        ], {4: '...LBBBB', 5: 'LL.LBBBB', 6: 'DBLLBKKB', 12: 'DD..EEEE', 13: '...EEEEE', 14: '...EEEEE', 15: '..EEE.EE'}],
        /* The main prize. Nobody has said yet what is in it, not even to the box. */
        prize: [[
            '..CC....', '.CWCC.CC', '..CCCCCW', '....CCCC', 'LLLLLLCC', 'LBBBBBCW', 'DDDDDDCC', '.LBBBBCC',
            '.LBWWBCC', '.LBWKBCC', '.LBBBBCC', '.LABBKCC', '.DBBBBKK', '.DDDDDCC', '...DD...', '..DD....'
        ], {0: '........', 1: '..CC..CC', 2: '.CWCCCCW', 3: '...CCCCC', 9: '.LBKKBCC', 14: '...DD...', 15: '...DD...'}],
        /* A clapperboard that cannot keep its mouth shut. */
        slate: [[
            '..........WWKK..', '......WWKKWWKK..', '..WWKKWWKKK.....', '..KWWKKK........', '..KK............', '..WWKKWWKKWWKK..', '..KWWKKWWKKWWK..', '..LBBBBBBBBBBD..',
            '..LBWWBBBBWWBD..', '..LBWKBBBBWKBD..', '..LCBBBKKBBBCD..', '..LBBBBBBBBBBD..', '..LAAAAAABAAAD..', '..DBBBBBBBBBBD..', '..DDDDDDDDDDDD..', '....DD....DD....'
        ], {0: '................', 1: '................', 2: '................', 3: '..WWKKWWKKWWKK..', 4: '..KWWKKWWKKWWK..', 9: '..LBKKBBBBKKBD..', 15: '...DD......DD...'}],
        /* From the letters over the stage. */
        bulb: [['..LL', '.LBB', 'LBWB', 'LBKB', 'LCBB', '.DBK', '..AA', '..AA'], {2: 'LEWE', 3: 'LEKE', 4: 'LCEE'}],
        /* The star of the evening, in a tutu. */
        ballerina: [[
            '.......L', '......LB', '......LB', 'LLLLLLBB', '.LBBBBBB', '..LBBKBB', '...LBKBB', '...LABBK',
            '..CCCCCC', 'CWCCWCCW', '.CCWCCWC', '...CCCCC', '.....LB.', '.....LB.', '......A.', '......A.'
        ], {2: 'L.....LB', 3: '.LLLLLBB', 4: '..LBBBBB', 8: '...CCCCC', 9: '.CWCCWCC', 10: 'CCCWCCWC', 11: '..CCCCCC', 12: '....LB..', 13: '...LB...', 14: '..A.....', 15: '........'},
        {3: 'LLLLLLBB', 12: '......LB', 13: '......LB', 14: '.......A', 15: '.......A'}],
        /* Popped a moment ago, and still falling. */
        kernel: [[
            '........', '....LLL.', '...LBBBL', '.LLBBBBB', 'LBBBBLBB', 'LBBBBBBB', 'LBBBKBBB', '.LBBKBBB',
            '..LCBBBK', '.LBBBBBB', 'LBBABBBB', 'LBAABBBB', '.DBBBDAA', '..DDD.DA', '......DD', '........'
        ], {1: '.....LLL', 2: '..LLLBBB', 3: '.LBBBBBB', 6: 'LBBBBBBB', 7: '.LBKKBBB', 13: '..DDDDDA'}]
    };
    /* The channel dial, in the way: a knurled rim, a dark face with dots around it, and a bar to turn it by. */
    SPRITES.dial = [Array.from({length: 18}, (_, y) => Array.from({length: 10}, (_, x) => {
        const u = x - 9.5, v = y - 8.5, r = Math.hypot(u, v), a = Math.atan2(v, u);
        if (r > 9.3) return '.'; if (r > 7.6) return v < -3 ? 'L' : v > 4 ? 'D' : 'B'; if (Math.abs(u) < 1.7 && Math.abs(v) < 6.6) return v < -4.4 ? 'E' : v > 4.6 ? 'D' : Math.abs(u) < 1 ? 'W' : 'L';
        return r > 5.2 && r < 6.6 && Math.abs(Math.round(a / Math.PI * 5) - a / Math.PI * 5) < .13 ? 'A' : 'K';
    }).join(''))];

    const CAST = {grunt: 'tvkid', wing: 'zapper', heavy: 'camera', captor: 'floodlight', courier: 'prize', splitter: 'slate', mote: 'bulb', dancer: 'ballerina', drifter: 'kernel', rock: 'dial'};
    const FPS = {tvkid: 2, zapper: 9, camera: 2.4, floodlight: 2, prize: 3, slate: 3, bulb: 4, ballerina: 4, kernel: 3};
    return {PALETTES, SPRITES, CAST, FPS};
});

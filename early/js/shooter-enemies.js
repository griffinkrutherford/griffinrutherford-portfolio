/*
 * The seven enemy families of the homepage shooter, made for this site: one character is one pixel.
 * Rows are the left half and are mirrored, unless a sprite is marked `whole`. Later frames list only the rows that change.
 * Everything here is original; nothing is copied from an arcade game.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-dream-enemies.js'), [require('./shooter-k1-enemies.js'), require('./shooter-k2-enemies.js'), require('./shooter-k4-enemies.js'), require('./shooter-k5-enemies.js')]); else root.ShooterEnemies = make(root.ShooterDreamEnemies, []);
})(typeof self !== 'undefined' ? self : this, function (after, packs) {
    'use strict';

    /* L light, B body, D shade, K ink, W white, A and C accents, E glow. */
    const PALETTES = {
        moonjelly: {L: '#fff6c9', B: '#ffd9a0', D: '#e08a7a', K: '#3b1f4a', W: '#ffffff', A: '#ff9fb2', C: '#8ff5ea', E: '#ffffff'},
        starlet: {L: '#ffd0dc', B: '#ff7f9e', D: '#c2416f', K: '#45122f', W: '#ffffff', A: '#ffd27a', C: '#fff0b8', E: '#ffffff'},
        bubblet: {L: '#e6fffb', B: '#7ff0df', D: '#2fa8a6', K: '#08303c', W: '#ffffff', A: '#ffd27a', C: '#ff8fa8', E: '#ffffff'},
        skate: {L: '#dcd0ff', B: '#a98bff', D: '#6a4cc9', K: '#22124d', W: '#ffffff', A: '#ffe07a', C: '#7ff0df', E: '#ffffff'},

        tinfish: {L: '#ffe9a8', B: '#ffb63d', D: '#b8681c', K: '#3a1a10', W: '#ffffff', A: '#ff5f57', C: '#7fe6ff', E: '#ffffff'},
        windkey: {L: '#fff3c4', B: '#e9c25a', D: '#94702a', K: '#33240c', W: '#ffffff', A: '#ff7a5c', C: '#8fe9ff', E: '#ffffff'},
        drumcrab: {L: '#ffc2b0', B: '#ff6b52', D: '#a8302f', K: '#3a0f18', W: '#fff6e0', A: '#ffd257', C: '#5fd8ff', E: '#ffffff'},
        jackbox: {L: '#c4fbff', B: '#4cc9f0', D: '#1f77b0', K: '#0c2444', W: '#ffffff', A: '#ff6b52', C: '#ffd257', E: '#ffffff'},

        tome: {L: '#ffb3a0', B: '#d9574f', D: '#8c2a3c', K: '#2b0d1e', W: '#fff7e2', A: '#ffd98a', C: '#e7d3b0', E: '#ffffff'},
        paperbird: {L: '#ffffff', B: '#f4e8cf', D: '#b9a07c', K: '#3a2a35', W: '#ffffff', A: '#ff8a6b', C: '#d9c6a2', E: '#ffffff'},
        inkblot: {L: '#b9c4ff', B: '#6474f2', D: '#3a3fae', K: '#14123f', W: '#ffffff', A: '#ffd98a', C: '#8fa0ff', E: '#ffffff'},
        bookmark: {L: '#d6ffb8', B: '#8fdc6a', D: '#3f8f4f', K: '#12331f', W: '#ffffff', A: '#ffd98a', C: '#ff8a6b', E: '#ffffff'},

        regardflower: {L: '#ffd1f3', B: '#ff7fd1', D: '#b03a95', K: '#2d0a35', W: '#ffffff', A: '#c8ff6b', C: '#6fe08a', E: '#fff9c4'},
        stalkeye: {L: '#e8ffb0', B: '#a9e84f', D: '#4f9a35', K: '#14300f', W: '#ffffff', A: '#ff7fd1', C: '#ffd257', E: '#fff9c4'},
        petalmoth: {L: '#ffe0b8', B: '#ffa04f', D: '#c4552d', K: '#3a1408', W: '#ffffff', A: '#ff7fd1', C: '#c8ff6b', E: '#fff9c4'},
        seedpod: {L: '#e3d1ff', B: '#b38cff', D: '#6b46b8', K: '#211045', W: '#ffffff', A: '#c8ff6b', C: '#ff7fd1', E: '#fff9c4'},

        bellringer: {L: '#fff0c2', B: '#e3b85c', D: '#8f6428', K: '#2c1a14', W: '#ffffff', A: '#ff6f7d', C: '#7fd8ff', E: '#ffffff'},
        pilgrim: {L: '#c9dcff', B: '#7f9cf0', D: '#43539f', K: '#10132e', W: '#ffffff', A: '#ffd27a', C: '#ff6f7d', E: '#fff6c9'},
        taper: {L: '#fffbe6', B: '#f0dfc0', D: '#a88f86', K: '#2c1a24', W: '#ffffff', A: '#ffb347', C: '#ff6f4f', E: '#fff6a8'},
        rosepane: {L: '#ffc2cf', B: '#f0567a', D: '#8a2358', K: '#1c0c28', W: '#ffffff', A: '#ffd27a', C: '#5fd4e8', E: '#ffffff'},

        seamhand: {L: '#f3e4ff', B: '#c9a6f5', D: '#7a55b8', K: '#1d0f38', W: '#ffffff', A: '#7dffd6', C: '#ff8fc7', E: '#eafff8'},
        seamrib: {L: '#ffffff', B: '#dcd3ee', D: '#8b7bb0', K: '#1d0f38', W: '#ffffff', A: '#7dffd6', C: '#ff8fc7', E: '#eafff8'},
        choirmouth: {L: '#ffd6ea', B: '#f08fc0', D: '#97427f', K: '#1d0f38', W: '#ffffff', A: '#7dffd6', C: '#c9a6f5', E: '#eafff8'},
        seamnode: {L: '#d9fff3', B: '#7dffd6', D: '#2f9d92', K: '#0b2a33', W: '#ffffff', A: '#ff8fc7', C: '#c9a6f5', E: '#ffffff'},

        starpair: {L: '#ffffff', B: '#4a3fb8', D: '#a9b4ff', K: '#070512', W: '#ffffff', A: '#ffe7a3', C: '#9fb0ff', E: '#ffffff'},
        nobody: {L: '#ffffff', B: '#4a3f9c', D: '#b9c4ff', K: '#070512', W: '#ffffff', A: '#ffe7a3', C: '#0b0718', E: '#ffffff'},
        foldling: {L: '#ffffff', B: '#ffb3e6', D: '#8f86ff', K: '#0b0718', W: '#ffffff', A: '#ffe7a3', C: '#7fffe0', E: '#ffffff'},

        /* The bigger ones that catch ships, the ones that split, what they split into, and what gets in the way. */
        elderjelly: {L: '#ffe3f0', B: '#ff9fc8', D: '#b8508f', K: '#3b123f', W: '#ffffff', A: '#ffe07a', C: '#8ff5ea', E: '#fff6c9'},
        clam: {L: '#ffe2c4', B: '#ffab86', D: '#b85f5a', K: '#40182c', W: '#ffffff', A: '#7ff0df', C: '#ffd9ee', E: '#ffffff'},
        pearl: {L: '#ffffff', B: '#ffd9ee', D: '#b98ab8', K: '#3b1f4a', W: '#ffffff', A: '#7ff0df', C: '#ffffff', E: '#ffffff'},
        coral: {L: '#ff9f9a', B: '#d8566f', D: '#8a2d5a', K: '#2f0f2e', W: '#ffe0d0', A: '#ffd27a', C: '#5fc8c0', E: '#ffffff'},
        winder: {L: '#d8fff0', B: '#5fd0b0', D: '#2a7f78', K: '#0c2a30', W: '#ffffff', A: '#ff7a5c', C: '#ffd257', E: '#fff6c9'},
        nesting: {L: '#ffc2d0', B: '#f0526f', D: '#94264c', K: '#350d20', W: '#ffeedd', A: '#ffd257', C: '#5fd8ff', E: '#ffffff'},
        chick: {L: '#fff6c0', B: '#ffd257', D: '#c07a22', K: '#3a1a10', W: '#ffffff', A: '#ff6b52', C: '#5fd8ff', E: '#ffffff'},
        crate: {L: '#e0a56a', B: '#a8683a', D: '#6a3a26', K: '#26120e', W: '#ffe9c0', A: '#d8a83a', C: '#4aa8c8', E: '#ffffff'},
        readinglamp: {L: '#b8ffd8', B: '#3fb886', D: '#1f6a58', K: '#0c2a26', W: '#ffffff', A: '#ffd98a', C: '#c98a3a', E: '#fff6c0'},
        diptych: {L: '#ffd0a8', B: '#e07f4a', D: '#8f4226', K: '#2f140f', W: '#fff7e2', A: '#6474f2', C: '#b9a07c', E: '#ffffff'},
        scrap: {L: '#ffffff', B: '#fff0d0', D: '#b9a07c', K: '#3a2a35', W: '#ffffff', A: '#6474f2', C: '#d9574f', E: '#ffffff'},
        bookpile: {L: '#e08a6a', B: '#a8485a', D: '#5a2440', K: '#1f0c1c', W: '#f0e0c0', A: '#4a68c8', C: '#3a8f74', E: '#ffffff'},
        pitcher: {L: '#f0ffb0', B: '#a8d84a', D: '#4f8a35', K: '#14300f', W: '#ffffff', A: '#ff7fd1', C: '#c23a9a', E: '#fff9c4'},
        twinbud: {L: '#ffe0f6', B: '#e88fe0', D: '#8f3f9a', K: '#2d0a35', W: '#ffffff', A: '#a9e84f', C: '#ffd257', E: '#ffffff'},
        sprite: {L: '#ffffff', B: '#f4e6ff', D: '#a878c8', K: '#2d0a35', W: '#ffffff', A: '#a9e84f', C: '#ff7fd1', E: '#ffffff'},
        bramble: {L: '#9fc86a', B: '#5a8a3f', D: '#2f5230', K: '#0f2014', W: '#e8ffb0', A: '#d850a8', C: '#ffd257', E: '#ffffff'},
        censer: {L: '#fff0c2', B: '#d8a04a', D: '#80531f', K: '#2c1a14', W: '#ffffff', A: '#ff6f4f', C: '#7f9cf0', E: '#fff6a8'},
        stepcube: {L: '#d8e4ff', B: '#8098f0', D: '#3f4aa0', K: '#10132e', W: '#ffffff', A: '#ffd27a', C: '#f0567a', E: '#ffffff'},
        halfstep: {L: '#ffe0c0', B: '#f09a6a', D: '#a04a4a', K: '#2c1024', W: '#ffffff', A: '#ffd27a', C: '#5fd4e8', E: '#ffffff'},
        capital: {L: '#a8b0e0', B: '#6a72b8', D: '#3a3f7a', K: '#10122c', W: '#e0e6ff', A: '#d8a04a', C: '#f0567a', E: '#ffffff'},
        spool: {L: '#ffffff', B: '#d9cdf0', D: '#8068b0', K: '#1d0f38', W: '#ffffff', A: '#ff6fb8', C: '#7dffd6', E: '#eafff8'},
        knot: {L: '#ffd6ea', B: '#ff8fc7', D: '#a8407f', K: '#1d0f38', W: '#ffffff', A: '#7dffd6', C: '#c9a6f5', E: '#ffffff'},
        bead: {L: '#eafff8', B: '#7dffd6', D: '#2f9d92', K: '#0b2a33', W: '#ffffff', A: '#ff8fc7', C: '#ffffff', E: '#ffffff'},
        button: {L: '#b8a0e0', B: '#7a5ab0', D: '#48307a', K: '#160a2c', W: '#e8dcff', A: '#ff8fc7', C: '#7dffd6', E: '#ffffff'},
        eclipse: {L: '#ffffff', B: '#8f86ff', D: '#4a3fb8', K: '#05030e', W: '#ffffff', A: '#ffe7a3', C: '#c4ccff', E: '#fff6d8'},
        twostars: {L: '#ffffff', B: '#4a2a72', D: '#ffb3e6', K: '#0b0718', W: '#ffffff', A: '#ffe7a3', C: '#ff9ad0', E: '#ffffff'},
        onestar: {L: '#ffffff', B: '#ffe7a3', D: '#b48cff', K: '#0b0718', W: '#ffffff', A: '#ffffff', C: '#ff9ad0', E: '#ffffff'},
        skypiece: {L: '#8f86ff', B: '#4a4290', D: '#2a2460', K: '#05030e', W: '#ffffff', A: '#ffe7a3', C: '#7fffe0', E: '#ffffff'}
    };

    const SPRITES = {
        /* ---------- 1. Moonpool ---------- */
        moonjelly: [[
            '.....LLL', '...LLBBB', '..LBBBBB', '.LBBBWWB', '.LBBWWBB', 'LBBBBBBB', 'LBBKKBBB', 'LBBKWBBB',
            'DBBBBBBA', 'DDABABAA', '.DDDDDDD', '..C.C.C.', '..C.C..C', '.C..C.C.', '.C.C..C.', '...C....'
        ], {11: '.C..C..C', 12: '.C..C.C.', 13: '..C.C.C.', 14: '..C..C..', 15: '......C.'},
        {0: '........', 1: '....LLLL', 2: '..LLBBBB', 11: '..C..C.C', 12: '...C.C..', 13: '..C..C.C', 14: '.C..C..C', 15: '.C......'}],
        starlet: [[
            '.......L', '.......L', '......LB', '......LB', '.....LBB', 'LLLLLBBB', '.LBBBBBB', '..DBKKBB',
            '...BKWBB', '...LBBBA', '..LBBBBB', '..LBBBBD', '.LBBBDD.', '.LBBD...', '.DDD....', '........'
        ], {0: '........', 1: '.......L', 4: 'L....LBB', 5: 'LLLLBBBB', 12: '..LBBDD.', 13: '..LBD...', 14: '..DD....'},
        {5: '..LLLBBB', 6: 'LLBBBBBB', 7: '.DDBKKBB', 13: 'LBBD....', 14: 'DDD.....'}],
        bubblet: [[
            '.....LLL', '...LL...', '..L.WW..', '.L.WW...', '.L.W..AA', 'L....AAA', 'L...AAKA', 'L...AAKA',
            'L...AAAA', 'D....ACC', 'D....AAA', '.D..A..A', '.D......', '..DD....', '....DDDD', '........'
        ], {9: 'D....AAC', 10: 'D...AAAA', 11: '.D.....A'},
        {0: '........', 1: '....LLLL', 2: '..LLWW..', 13: '..D.....', 14: '...DDDDD', 11: '.D...A..'}],
        skate: [[
            '..A.....', '..A...LL', '...A.LBB', '....LBBB', '...LBKKB', '..LBBKWB', '.LBBBBBB', 'LBBBCBBB',
            'LBBCBBCB', 'DBBBBCBB', '.DBBBBBB', '..DDBBBB', '....DDBB', '......DB', '.......A', '.......A'
        ], {6: '..LBBBBB', 7: '.LBBCBBB', 8: 'LBBCBBCB', 9: 'LBBBBCBB', 10: 'DBBBBBBB', 11: '.DDDBBBB'},
        {6: 'LLBBBBBB', 7: 'LBBBCBBB', 8: 'DBBCBBCB', 9: '.DBBBCBB', 10: '..DBBBBB', 11: '...DDBBB', 14: '........'}],

        /* ---------- 2. Wind-Up Pier ---------- */
        tinfish: [[
            '......DD', '.....DAA', '......AA', '.....LBB', '....LBBB', '.A.LBBDB', 'AA.LBDBB', 'AAALBBDB',
            'AA.LBDBB', '.A.LBBBB', '...LKKBB', '...BKWBB', '...DBBBB', '....DBKK', '.....DDD', '........'
        ], {0: '.....DD.', 1: '.....AAD', 5: '...LBBDB', 6: '.AALBDBB', 7: '.AALBBDB', 8: '.AALBDBB', 9: '...LBBBB', 13: '....DBBB'},
        {0: '.......D', 1: '......DA', 5: 'A..LBBDB', 6: 'AAALBDBB', 8: 'AAALBDBB', 9: 'A..LBBBB', 13: '....DKKK'}],
        windkey: [[
            '...LLL..', '..LBBBL.', '.LB..BBL', '.LB...BB', '.LB..BBB', '..DBBBDD', '...DDD.L', '......LB',
            '......LB', '......KB', '......LB', '......LB', '....DBBB', '....D.BB', '....DDBB', '.......D'
        ], {0: '....LL..', 1: '...LBBL.', 2: '...B.BBL', 3: '...B..BB', 4: '...B.BBB', 5: '...DBBDD', 6: '....DD.L', 12: '......BB', 13: '.....DBB', 14: '.....DBB'},
        {0: '......LL', 1: '......LB', 2: '......LB', 3: '......LB', 4: '......LB', 5: '......DB', 6: '.......B', 12: '......BB', 13: '......BB', 14: '......BB'},
        {0: '....LL..', 1: '...LBBL.', 2: '...B.BBL', 3: '...B..BB', 4: '...B.BBB', 5: '...DBBDD', 6: '....DD.L', 12: '....DBBB', 13: '....D.BB', 14: '......BB'}],
        drumcrab: [[
            '.L...LL.', 'LB..LKW.', 'LB.LLKK.', 'LBB.DD..', '.BB.WWWW', '..BWWWWW', '...BWWWW', '..LABBAB',
            '.BLBABBA', 'B.LBBAAB', '..LBABBA', '..DABBAB', '.B.WWWWW', 'B...DDDD', '..B..B..', '.B..B...'
        ], {0: '.....LL.', 1: '.L..LKW.', 2: 'LB.LLKK.', 3: 'LB..DD..', 13: '.B..DDDD', 14: '.B..B...', 15: '..B..B..'},
        {0: 'L....LL.', 1: 'LB..LKW.', 5: '..BWWDWW', 6: '...BWWDW', 8: 'BBLBABBA', 9: '..LBBAAB', 14: 'B...B...', 15: '.B...B..'}],
        jackbox: [[
            '......CC', '.....AAC', '....AAAA', '....WWWW', '...CWKWW', '....WWWA', '....WWCC', '.....WWW',
            '......DB', '.....DB.', '......DB', 'LLLLLLLL', 'LBBCCBBB', 'LBBBCCBB', 'LBCCBBCC', 'DDDDDDDD'
        ], {0: '........', 1: '......CC', 2: '.....AAC', 3: '....AAAA', 4: '....WWWW', 5: '...CWKWW', 6: '....WWWA', 7: '....WWCC', 8: '.....WWW', 9: '......DB', 10: '.....DB.'},
        {0: '........', 1: '........', 2: '......CC', 3: '.....AAC', 4: '....AAAA', 5: '....WWWW', 6: '...CWKWW', 7: '....WWWA', 8: '....WWCC', 9: '.....WWW', 10: '......DB'}],

        /* ---------- 3. The Unbound Library: a closed book opens, and then it has wings ---------- */
        tome: [[
            '........', '........', '....LLLL', '...LBBBB', '...LBAAA', '...LBABB', '...LBABK', '...LBABK',
            '...LBABB', '...LBAAA', '...LBBBB', '...DBBBB', '...DWWWW', '...DCCCC', '....DDDD', '........'
        ], {2: '.LL..LLL', 3: 'LBBLLWWB', 4: 'LBWWWWWB', 5: 'LBWCCCWB', 6: 'LBWWKKWB', 7: 'LBWWKKWB', 8: 'LBWCCCWB', 9: 'LBWWWWWB', 10: 'LBWCCWWB', 11: 'DBBWWWWB', 12: '.DDBBWWB', 13: '....DDBB', 14: '......DD'},
        {2: 'L.......', 3: 'LBL.....', 4: 'LBBLL.LL', 5: '.LWWBLWB', 6: '.BWWWKKB', 7: '..WCWKKB', 8: '..DWWWWB', 9: '...DWCWB', 10: '....DWWB', 11: '.....DBB', 12: '......DB', 13: '......A.', 14: '........'}],
        paperbird: [[
            '........', 'L.......', 'LL......', 'LBL....L', '.BBL..LB', '.DBBLLBB', '..DBBBBB', '...DBKBB',
            '....DBBB', '.....DBB', '.....DBA', '......DA', '......LB', '.....LBC', '....LB.D', '........'
        ], {1: '........', 2: '........', 3: '.......L', 4: '......LB', 5: 'LLLLLLBB', 6: 'DBBBBBBB', 7: '.DDDBKBB'},
        {1: '........', 2: '........', 3: '.......L', 4: '......LB', 5: '....LLBB', 6: '..LBBBBB', 7: '.LBBBKBB', 8: 'LBBDDBBB', 9: 'LBD..DBB', 10: 'DD...DBA'}],
        inkblot: [[
            '......L.', '..L...LB', '.LB..LBB', '..D.LBBB', '...LBBBB', '..LBBWWB', '.LBBWWWW', '.LBBWKKW',
            'LBBBWKKW', '.DBBBWWB', '..BBBBBB', '..DBBBKK', '...DBBBB', '.B..DBB.', '.D...B..', '.....D..'
        ], {0: '........', 1: '......LL', 2: '..L.LLBB', 11: '..DBBBBB', 12: '...DBBKK', 13: '..B.DBB.', 14: '......B.', 15: '..D...D.'},
        {0: '.......L', 1: '.L....LB', 2: '.BL.LLBB', 13: 'B...DB..', 14: '....B...', 15: '....D..D'}],
        bookmark: [[
            '...LBBBD', '...LBBBD', '...LKBKD', '...LKBKD', '...LBBBD', '....LBAD', '.....LBB', '......LB',
            '.....LBB', '....LBBD', '...LBBD.', '...LBD..', '...LBBD.', '....LBBD', '....LB.B', '....D..D'
        ].map(r => r + '........'), {6: '....LBBD........', 7: '.....LBBD.......', 8: '......LBBD......', 9: '......LBBD......', 10: '.....LBBD.......', 11: '....LBBD........', 12: '...LBBD.........', 13: '...LBBBD........', 14: '...LB.BD........', 15: '...D...D........'},
        {5: '...LBABD........', 6: '..LBBD..........', 7: '..LBD...........', 8: '..LBBD..........', 9: '...LBBD.........', 10: '....LBBD........', 11: '.....LBBD.......', 12: '.....LBBD.......', 13: '....LBBBD.......', 14: '....LB.BD.......', 15: '....D...D.......'}],

        /* ---------- 4. Garden of Regard: first shut, then open, then looking ---------- */
        regardflower: [[
            '......LL', '..LL.LBB', '.LBBLBBB', '.LBBBBBD', '..BBBDDD', '.LLBDBBB', 'LBBBBBBB', 'LBBDKKBB',
            'LBBDBBKK', '.DDBDBBB', '..LBBDDD', '.LBBBBBD', '.DBBDBBB', '..DD.DBB', '......DC', '.......C'
        ], {5: '.LLBDWWW', 6: 'LBBBWWWA', 7: 'LBBDWWAK', 8: 'LBBDWWAK', 9: '.DDBDWWW'},
        {4: '..BBBDWW', 5: '.LLBWWWW', 6: 'LBBDWWAA', 7: 'LBBWWAKK', 8: 'LBBWWAKK', 9: '.DDDWWAA', 10: '..LBBWWW'}],
        stalkeye: [[
            '.....LLL', '...LLWWW', '..LWWWWW', '..LWWAAA', '.LWWAAKK', '.LWWAKKK', '..BWWAAK', '..DBWWWW',
            '...DDBBB', '......LB', '.CC...LB', 'LBBC.LB.', '.DBBCLB.', '...DBBL.', '.....LB.', '......DB'
        ], {1: '...LLBBB', 2: '..LBBBBB', 3: '..LDDDDD', 4: '.LWWAAKK', 9: '......LB', 10: '......LB', 11: '.CCC.LB.', 12: 'LBBBCLB.'},
        {1: '...LLBBB', 2: '..LBBBBB', 3: '..LBBBBB', 4: '.LBBBBBB', 5: '.LDDDDDD', 6: '..BBBBBB', 7: '..DBBBBB'}],
        petalmoth: [[
            '..C.....', '...C....', '....C..L', 'LLL..C.L', 'LBBLL.KB', 'LBAABBKB', 'LBAWABBB', '.BAKABBB',
            '.DBABBBB', '..DBBBLB', '...DDBDB', '..LBBBDB', '..LBABDB', '..DBBD.B', '...DD..D', '........'
        ], {3: '.....C.L', 4: '.LLLL.KB', 5: '.LBABBKB', 6: '.LAWABBB', 7: '..AKABBB', 8: '..BABBBB', 9: '..DBBBLB', 11: '...BBBDB', 12: '...BABDB', 13: '...DBD.B'},
        {3: '.....C.L', 4: '...LL.KB', 5: '...LBBKB', 6: '...BABBB', 7: '...AKBBB', 8: '...BABBB', 9: '...DBBLB', 10: '....DBDB', 11: '....BBDB', 12: '....BADB', 13: '....DD.B', 14: '.......D'}],
        seedpod: [[
            '.......A', '......AA', '.....A.A', '......LL', '....LLBB', '...LBBBB', '..LBBABB', '..LBAEAB',
            '..LBBABB', '..BBBBBA', '..DBBBAE', '..DBABBA', '...DBBBB', '....DDBB', '......DD', '........'
        ], {0: '........', 1: '.....AAA', 2: '....A..A', 7: '..LBAAAB', 10: '..DBBBAA'},
        {0: '......A.', 1: '......AA', 2: '......A.', 7: '..LBAKAB', 10: '..DBBBAK'}],

        /* ---------- 5. Cathedral of Wrong Stairs ---------- */
        bellringer: [[
            '......LL', '......L.', '......LL', '.....LBB', '....LBBB', '....LBBB', '...LBBBB', '...LKKBB',
            '...LKWBB', '..LBBBBB', '..LBAAAA', '.LBBBBBB', 'LBBBBBBB', 'DDDDDDDD', '......CC', '......CC'
        ], {14: '.....CC.', 15: '.....CC.'}, {14: '.......C', 15: '......CC', 12: 'LLBBBBBB'}],
        pilgrim: [[
            '.......L', '......LB', '.....LBB', '....LBBB', '....LBKK', '...LBKKK', '...LBKAK', '...LBKKK',
            '..LBBBKK', '..LBBBBB', '..LBDBBB', '.LBBDBBC', '.LBBDBCC', '.LBDBBBC', 'LBBDBBBB', 'DDD.DDD.'
        ], {6: '...LBKKA', 14: '.LBDBBBB', 15: '.DD.DD.D'}, {6: '...LBAKK', 13: 'LBBDBBBC', 15: 'DD.DDD.D'}],
        taper: [[
            '.......E', '......EE', '......AE', '.....AEE', '.....AAE', '......CA', '.......K', '....LLWW',
            '....LWBB', '....LBBB', '....BKKB', '....BKWB', '...LBBBB', '...DBBBB', '..LDDBBB', '..DDDDDD'
        ], {0: '........', 1: '.......E', 2: '......EE', 3: '......AE', 4: '.....AEE'},
        {0: '......E.', 1: '.....EE.', 2: '.....AEE', 3: '.....AEE'}],
        rosepane: [[
            '.....KKK', '...KKLLB', '..KAAKBB', '.KAAAKBB', '.KAAKCKB', 'KLKKCCKK', 'KBBKCKWW', 'KBBBKWWA',
            'KBBBKWWA', 'KBBKCKWW', 'KDKKCCKK', '.KAAKCKB', '.KAAAKBB', '..KAAKBD', '...KKDDB', '.....KKK'
        ], {1: '...KKAAA', 2: '..KBBKAA', 3: '.KBBBKAA', 4: '.KBBKCKA', 5: 'KAKKCCKK', 6: 'KAAKCKWW', 7: 'KAAAKWWC', 8: 'KAAAKWWC', 9: 'KAAKCKWW', 10: 'KAKKCCKK', 11: '.KBBKCKA', 12: '.KBBBKAA', 13: '..KBBKAA', 14: '...KKAAA'},
        {4: '.KAAKLKB', 5: 'KLKKLLKK', 6: 'KBBKLKAA', 7: 'KBBBKAAW', 8: 'KBBBKAAW', 9: 'KBBKLKAA', 10: 'KDKKLLKK', 11: '.KAAKLKB'}],

        /* ---------- 6. The Seam: pieces that are only whole together ---------- */
        seamhand: [[
            '...L..L.', '..LB.LBL', '..LB.LBB', 'L.LB.LBB', 'LBLBLLBB', 'LBBBBBBB', '.LBBBBBB', '.LBBWWWB',
            '..BWAAAW', '..BWAKAW', '..DBWWWB', '...DBBBB', '....DBBB', '.....DBB', '......DB', '.......A'
        ], {0: '........', 1: '..L..LL.', 2: '..LB.LBL', 3: '..LB.LBB', 4: 'LLLBLLBB', 9: '..BWAAAW', 15: '......A.'},
        {8: '..BBWWWB', 9: '..BDDDDD', 10: '..DBBBBB', 7: '.LBBBBBB', 15: '......AA'}],
        seamrib: [[
            '....LLLL', '..LLBBBB', '.LBBDDDD', 'LBBD....', 'LBD....A', 'LBD...AE', 'LBD....A', 'LBBD....',
            '.LBBLLLL', '..LBBBBB', '.LBDDDDD', 'LBD....A', 'LBD...AE', '.BBD...A', '..DDD...', '........'
        ], {4: 'LBD.....', 5: 'LBD....A', 6: 'LBD.....', 11: 'LBD.....', 12: 'LBD....A', 13: '.BBD....'},
        {3: '.LBD....', 4: '.LD....A', 5: '.LD...AE', 6: '.LD....A', 7: '.LBD....', 11: '.LD....A', 12: '.LD...AE', 13: '..BD...A'}],
        choirmouth: [[
            '........', '.....LLL', '...LLBBB', '..LBBBBB', '.LBBBDDD', '.LBBDKKK', 'LBBDKAAA', 'LBBKAEEE',
            'LBBKAEEE', 'LBBDKAAA', '.BBBDKKK', '.DBBBDDD', '..DBBBBB', '...DDBBB', '.....DDD', '........'
        ], {4: '.LBBDKKK', 5: '.LBDKAAA', 6: 'LBBKAEEE', 7: 'LBBKEEEW', 8: 'LBBKEEEW', 9: 'LBBKAEEE', 10: '.BBDKAAA', 11: '.DBBDKKK'},
        {4: '.LBBBBBB', 5: '.LBBBBBB', 6: 'LBBBDDDD', 7: 'LBBDKAEE', 8: 'LBBDKAEE', 9: 'LBBBDDDD', 10: '.BBBBBBB', 11: '.DBBBBBB'}],
        seamnode: [[
            '.......A', '.......A', '......LL', '....LLBB', '...LBBBB', '...LBWWB', '..LBWEEW', 'AALBWEKK',
            'AALBWEKK', '..LBWEEW', '...BBWWB', '...DBBBB', '....DDBB', '......DD', '.......A', '.......A'
        ], {0: '........', 7: '.ALBWEKK', 8: '.ALBWEKK', 15: '........'}, {5: '...LBBBB', 6: '..LBBWWW', 7: 'AALBWEKK', 8: 'AALBBWWW', 9: '..LBBBBB', 10: '...BBBBB'}],

        /* ---------- 7. What Was Behind It ---------- */
        starpair: [[ // a small eye with a star in it: opening, half shut, shut
            '........', '..D...D.', '...D..D.', '.....DDD', '...DDBBB', '..DBBBBB', '.DBBBBBA', 'DBBBBAAW',
            'DBBBBAAW', '.DBBBBBA', '..DBBBBB', '...DDBBB', '.....DDD', '........', '........', '........'
        ], {1: '........', 2: '..D...D.', 3: '...D..D.', 4: '.....DDD', 5: '..DDDBBB', 11: '....DDDD', 12: '........'},
        {1: '........', 2: '........', 3: '........', 4: '..D...D.', 5: '...D..D.', 6: '.....DDD', 7: '.DDDDBBB', 8: 'DBBBBBBB', 9: '.DDBBBBB', 10: '...DDDDD', 11: '........', 12: '........'}],
        nobody: [[
            '.....DDD', '....DBBB', '...DBBBB', '...DBWBB', '...DBBBB', '....DBBB', '..DDDBBB', '.DBBBBBB',
            'DBBBBBBB', 'DBDDBBBB', 'DBDDBBBB', '.D.DBBBB', '...DBBBB', '...DBBDD', '...DBD..', '...DD...'
        ], {3: '...DBBBB', 9: '.DDDBBBB', 10: '...DBBBB', 14: '....DBD.', 15: '....DD..', 7: 'DDBBBBBB'},
        {0: '........', 1: '.....DDD', 2: '....DBBB', 3: '...DBWBB', 14: '..DBD...', 15: '..DD....'}],
        foldling: [[
            'L......L', 'LB....LB', 'LCB..LBC', '.LCBLBCB', '..LCBCBD', '...LCBDD', '..LBCWWD', '.LBCBWKW',
            '.LBCBWKW', '..DBCWWD', '...DCBDD', '..DCBCBL', '.DCBDBCB', 'DCB..DBC', 'DB....DB', 'D......D'
        ], {0: '........', 1: '.L.....L', 2: '.LB...LB', 3: '..LB.LBC', 12: '..DB.DBC', 13: '.DB...DB', 14: '.D.....D', 15: '........'},
        {0: '........', 1: '........', 2: '...L...L', 3: '...LBLBC', 6: 'LLBBCWWD', 7: 'LCCCBWKW', 8: 'LCCCBWKW', 9: 'DDBBCWWD', 12: '...DBDBC', 13: '...D...D', 14: '........', 15: '........'}],

        /* ---------- Captors, 18 wide: each one is hollow underneath, where the snare comes out ---------- */
        elderjelly: [[
            '......LLL', '....LLBBB', '..LLBBBBB', '.LBBBWWBB', '.LBBWWBBB', 'LBBBBBBBB', 'LBBWWKBBB', 'LBBWKKBBA', 'LBBBBBBBB', 'DBBBBAABB',
            'DDABAEEEE', '.DAD.EEEE', '.C.D..EEE', 'C..C.....', 'C..C.....', '.C..C....'
        ], {0: '.........', 1: '.....LLLL', 2: '..LLLBBBB', 12: 'C..D..EEE', 13: '.C..C....', 14: '.C.C.....', 15: 'C..C.....'}],
        winder: [[
            '...LLL...', '..LBBBL..', '..B...BL.', '..B...BLL', '..DBBBDBB', '...DDD.LB', '....LLLBB', '..LLBBBBB', '.LBBBBBBB', '.LBWWKBBB',
            'LBBWKKBBA', 'LBBBBBBBB', 'DAAAAAAAA', 'DBDEEEEEE', 'DD.DEEEEE', '.D...EEE.'
        ], {0: '....LL...', 1: '...LBBL..', 2: '...B..BL.', 3: '...B..BLL', 4: '...DBBDBB', 5: '....DD.LB', 15: 'D....EEE.'}],
        readinglamp: [[
            '.......CC', '......C..', '......C..', '.......C.', '........C', '.....LLLL', '...LLBBBB', '..LBBBBBB', '.LBBWWKBB', '.LBBWKKBB',
            'LBBBBBBBB', 'DBBBBBBBB', 'DDDDDDDDD', '..AEEEEEE', '...AEEEEE', '....AAEEE'
        ], {0: '.........', 1: '.......CC', 2: '......C..', 3: '......C..', 4: '.......CC', 14: '..A.EEEEE'}],
        pitcher: [[
            '..AA.....', '.ACCAA...', '.ACCCCAAA', '..AACCCCC', '.LLLAAAAA', 'LBBBBBBBB', 'LBBWWKBBB', 'LBBWKKBBA', 'LBBBBBBBB', '.LBABBBAB',
            '.DBBBABBB', '..DBBBBBB', '...DKKKKK', '...DEEEEE', '....DEEEE', '..C...EEE'
        ], {0: '.AAA.....', 1: '.ACCAA...', 9: '.LBBBABBB', 10: '.DBABBBAB', 15: '.C....EEE'}],
        censer: [[
            '...C.....', '...C.....', '....C...L', '....C..LB', '....CLLBB', '...LLBBBB', '..LBBBBBB', '.LBKKBKKB', '.LBAABAAB', 'LBBBBBBBB',
            'LBBWWKBBB', 'DBBWKKBBB', '.DBBBBBBB', '..DDDDDDD', '...AEEEEE', '....A.EEE'
        ], {8: '.LBAKBAKB', 0: '....C....', 1: '....C....', 15: '...A..EEE'}],
        spool: [[
            '........W', '.......WK', '.......WK', 'LLLLLLLLW', 'LBBBBBBBB', 'DDDDDDDDD', '.AAAAAAAA', '.AWWKAAAA', '.AWKKAAAA', '.AAAAAAAA',
            '.DAAAAAAA', 'LLLLLLLLL', 'LBBBBBBBB', 'DDDDDDDDD', '...CEEEEE', '....CEEEE'
        ], {6: '.AADAADAA', 9: '.ADAADAAD', 10: '.DADAADAA', 15: '...C.EEEE'}],
        eclipse: [[
            '.......LL', '....LLLBB', '..LLBBDDD', '.LBBDDKKK', '.LBDKKKKK', 'LBBDKKKKK', 'LBDKKAKKK', 'LBDKAWAKK', 'LBDKKAKKK', 'LBBDKKKKK',
            '.LBDKKKKK', '.LBBDDKKK', '..LLBBDDD', '....LEEEE', '.....EEEE', '......EEE'
        ], {6: 'LBDKKKKKK', 7: 'LBDKAAAKK', 8: 'LBDKKKKKK', 15: '.....E.EE'}],

        /* ---------- Splitters, 14 wide, and motes, 8 wide ---------- */
        clam: [[
            '.......', '...LL.L', '.LLBLLB', 'LBBLBBL', 'LBLBBLB', 'LBLBBLB', 'DBBLBBL', '.DDDDDD', '..CKWKC', '.LLLLLL', 'LBBLBBL', '.DBBLBB', '..DDDDD', '.......'
        ], {0: '...LL.L', 1: '.LLBLLB', 2: 'LBBLBBL', 3: 'LBLBBLB', 4: 'LBLBBLB', 5: 'DBBLBBL', 6: '.DDDDDD', 7: '.CKWKCC', 8: '..CKKCC'}],
        nesting: [[
            '...LLLL', '..LBBBB', '..LWWWW', '..BWKWW', '..BWWWA', '..DBWWW', '..DDBBB', '.LAAAAA', 'LBBBBAB', 'LBBBAWA', 'LBBBBAB', 'DBBBBBB', '.DDDDDD', '..DDDDD'
        ], {5: '..DBWWW', 6: '...KKKK', 7: '..DDBBB', 8: '.LAAAAA', 9: 'LBBBAWA'}],
        diptych: [[
            'LLLLL..', 'LBBBBLL', 'LBWWWWL', 'LBWCCWL', 'LBWWWWL', 'LBWKKWL', 'LBWKKWL', 'LBWWWWL', 'LBWCCWL', 'LBWWWWL', 'LBWAAWL', 'DBWWWWL', 'DDDBBDL', '...DDDD'
        ], {5: 'LBWWKWL', 6: 'LBWWKWL', 0: '.......', 1: 'LLLLLLL'}],
        twinbud: [[
            '...LL..', '.LLBBL.', 'LBBBBBL', 'LBWWWBB', 'LWWKKWB', 'LWWKKWB', 'LBWWWBB', 'DBBBBBD', '.DDBBD.', '...AA..', '....AA.', '.AA..AA', 'AAAA..A', '......A'
        ], {3: 'LBBBBBB', 4: 'LWWWWWB', 5: 'LWKKWWB', 6: 'LBWWWBB'}],
        stepcube: [[
            '......L', '....LLL', '..LLLLL', 'LLLLLLL', 'BBLLLLL', 'BWWBLLL', 'BWKWBLL', 'BWKWBBB', 'BBBBBBD', 'BBBBBDD', '.BBBBDD', '...BBDD', '.....DD', '......D'
        ], {5: 'BBBBLLL', 6: 'BWWWBLL', 7: 'BWKWBBB'}],
        knot: [[
            '.......', '..LLL..', '.LBBBL.', 'LBD.LBL', 'LBD..LB', 'LBBL..L', '.DBBLLB', '..DBWWB', '..LBWKB', '.LBBDBB', 'LBD..DB', 'LBBLLBD', '.DBBBD.', '..DDD..'
        ], {0: '..LLL..', 1: '.LBBBL.', 2: 'LBD..L.', 13: '.......', 12: '..DDD..'}],
        twostars: [[
            '..DDD..', '.DBBBD.', 'DBBWBBD', 'DBBWBBD', 'DWWWWWD', 'DBBWBBD', 'DBBWBBD', 'DBBBBBA', 'DBBBBBA', '.DBBBBD', '.DBBBD.', '..DBBD.', '..DBD..', '...D...'
        ], {2: 'DBBBBBD', 3: 'DBBWBBD', 4: 'DBWWWBD', 6: 'DBBBBBD', 11: '...DBD.', 12: '...DD..', 13: '.......'}],
        pearl: [['..LL', '.LBB', 'LBWB', 'LBKB', 'DBBB', '.DBB', '..DD', '....'], {3: 'LBBB'}],
        chick: [['...L', '..LB', '.LBB', '.BKB', 'LBBA', '.DBB', '..DD', '..A.'], {7: '.A..', 4: '.BBA'}],
        scrap: [['....', 'L...', 'LL.L', '.BLB', '.DKB', '..BB', '..DB', '...D'], {1: '....', 2: '...L', 3: 'LLLB', 4: 'DDKB'}],
        sprite: [['..AA', '..LL', '.LBB', 'LBWK', 'LBWK', '.DBB', '..DD', '....'], {3: 'LBWW', 4: 'LBKK'}],
        halfstep: [['...L', '.LLL', 'BLLL', 'BWBL', 'BKBB', 'BBBD', '.BBD', '...D'], {4: 'BBBB', 3: 'BKBL'}],
        bead: [['....', '..LL', '.LBB', 'LBWW', 'ABKB', '.DBB', '..DD', '....'], {4: '.BKB', 3: 'LBBB'}],
        onestar: [['...L', '...L', '..LB', 'LLBW', '..DB', '...D', '...D', '....'], {0: '....', 3: '.LBW', 6: '....'}],

        /* ---------- What gets in the way, 20 wide and 18 high ---------- */
        coral: [[
            '....LL..LL', '.LL.LB..LB', 'LBB.LB.LBB', 'LBBLBB.LBB', '.BBBBD.BBB', '.DBBBDLBBB', '..DBBBBBBD', 'LL.DBBBBBD', 'LBL.DBBBBB', 'LBBLLBBWKB', '.DBBBBBKKB', '..DDBBBBBB', '....DBBBBB', '...LBBBBBB', '..LBBBDBBB', '..DBBDDDBB', '...DDD..DD', '..........'
        ]],
        crate: [[
            'LLLLLLLLLL', 'LBBBBBBBBB', 'LBDDDDDDDD', 'LBDLLBBBBB', 'LBDBLLBBBB', 'LBDBBLLBBB', 'LBDBBBLLBB', 'LBDBBBBLLA', 'LBDBBBBBAW', 'LBDBBBBBAW', 'LBDBBBBLLA', 'LBDBBBLLBB', 'LBDBBLLBBB', 'LBDBLLBBBB', 'LBDDDDDDDD', 'LBBBBBBBBB', 'DDDDDDDDDD', '..........'
        ]],
        bookpile: [[
            '...LLLLLLL', '..LBBBBBBB', '..LBWBBBBB', '..DDDDDDDD', '.AAAAAAAAA', 'ALAAAWWAAA', 'AAAAAAAAAA', 'DDDDDDDDDD', '..WWWWWWWW', '..DWWWWWWW', '.LLLLLLLLL', '.LBBBBBBBW', '.LBBBBBBBW', '.DDDDDDDDD', 'CCCCCCCCCC', 'CLCCCCWCCC', 'CCCCCCCCCC', 'KKKKKKKKKK'
        ]],
        bramble: [[
            '....L....L', '...LB...LB', 'L..LBL.LBB', '.LLBBBLBBB', '..LBBBBBBD', '.LBBBDDBBB', 'LBBBDKKDBB', 'DBBBDKKDBB', '.DBBBDDBBA', 'L.DBBBBBAA', '.LLBBBBBBA', 'LBBBBDBBBB', '.DBBDKDBBB', '..DBBDBBBD', '.LLDBBBBDD', 'L...DDBBB.', '......DDD.', '..........'
        ]],
        capital: [[
            'LLLLLLLLLL', 'LBBBBBBBBB', 'DDDDDDDDDD', '.LLLBBBBBB', 'LBDDBLLBBB', 'LBLDBLDLBB', 'LBBBBLDDBA', '.DDDDDBBAA', '..LBDBLBDB', '..LBDBLBDB', '..LBDBLBDB', '..LBDBLBDB', '..LBDBLBDB', '..LBDBLBDB', '..LBDBLBDB', '.LLLLLLLLL', '.DDDDDDDDD', '..........'
        ]],
        button: [[
            '......LLLL', '...LLLBBBB', '..LBBBBBBB', '.LBBDDDDDD', '.LBDBBBBBB', 'LBDBBBBBBB', 'LBDBBKKABB', 'LBDBBKKAAB', 'LBDBBAABAA', 'LBDBBAABAA', 'LBDBBKKAAB', 'LBDBBKKABB', 'LBDBBBBBBB', '.LBDBBBBBB', '.DBBDDDDDD', '..DBBBBBBB', '...DDDBBBB', '......DDDD'
        ]],
        skypiece: [[
            'LL......LL', 'LBLL..LLBB', 'LBBBLLBBBB', '.LBBBBBBBB', '.LBBBWBBBB', '..LBWWWBBB', '..LBBWBBBD', '.LBBBBBBDD', 'LBBBBBBBDA', 'LBBDBBBDAW', '.DBDDBBBDA', '..DBBBBBBD', '..DBBWBBBB', '.LBBBBBBBB', 'LBBBDDBBBB', 'DBBD..DBBB', 'DDD....DDB', '.........D'
        ]]
    };
    Object.assign(PALETTES, after.PALETTES); Object.assign(SPRITES, after.SPRITES);
    const WHOLE = {bookmark: true};
    const join = pack => { Object.assign(PALETTES, pack.PALETTES); Object.assign(SPRITES, pack.SPRITES); }; packs.forEach(join);

    /* The full rows of one frame. A row of 16 is whole already: somebody who looks to one side has no mirror image. */
    function rows(kind, frame) {
        const frames = SPRITES[kind], at = frame % frames.length;
        const half = at ? frames[0].map((row, y) => frames[at][y] || row) : frames[0];
        return WHOLE[kind] ? half.map(row => ('....' + row).slice(0, 16)) : half.map(row => row.length === 16 ? row : row + [...row].reverse().join(''));
    }

    return {after, packs, join, SIZE: 16, PALETTES, SPRITES, WHOLE, KINDS: Object.keys(SPRITES), frames: kind => SPRITES[kind].length, rows};
});

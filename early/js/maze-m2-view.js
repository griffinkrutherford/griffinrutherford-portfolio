/*
 * Pack m2, what is seen and heard of it: After Hours, The Greenhouse, and Upstairs, Downstairs (js/maze-m2-rules.js has the rules).
 * Everybody is made for this site, one character for one pixel. Fades are dithered, every picture is made once.
 */
(function (root, make) {
    const made = make();
    if (typeof module === 'object' && module.exports) module.exports = made; else (root.MazePackViews = root.MazePackViews || {}).m2 = made.view;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const TILE = 10, canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

    /* ========== Who lives there ==========
     * Everybody has a side, a front and a back, two steps each. The exhibits have three poses more, for when they are looked at.
     * Bosses are 24 pixels wide or more and stand on the bottom row. The keys are the looks that the rules name. */
    const CAST = (() => {
        /* Lays rows over a picture; a space keeps what is there. */
        const over = (rows, x, y, patch) => rows.map((row, j) => patch[j - y] === undefined ? row : [...row].map((c, i) => { const p = patch[j - y][i - x]; return p === undefined || p === ' ' ? c : p; }).join(''));
        const wide = rows => rows.map(row => row + [...row].reverse().join(''));
        const LEGS = [['...kfk....kfk...', '...kfFk...kfFk..', '...kkkk...kkkk..'], ['....kfk..kfk....', '...kfFk..kfFk...', '...kkkk..kkkk...']];
        const on = (body, legs = LEGS) => legs.map(feet => [...body, ...feet]);
        const views = (side, front, back, legs) => ({side: on(side, legs), front: on(front, legs), back: on(back, legs)});

        /* ---------- After Hours ---------- */

        /* Sir Somebody: marble. His eyes are blank while he is looked at. */
        const HEAD = [
            '.....kkkkkk.....',
            '...kkWWWWWWkk...',
            '..kWWWWWWWWwxk..',
            '..kWwWWWWwWwxk..',
            '..kWkkkWWkkkxk..',
            '..kWWeWWWWeWxk..',
            '..kWWeWwWWeWxk..',
            '..kWWWWwwWWwxk..',
            '..kWWkkkkkkwxk..',
            '...kwWWkkWwxk...',
            '....kkWWWxkk....',
            '..kkWWkkkkwxkk..',
            '.kWWWWWWWWwwxxk.',
            '.kkkkkkkkkkkkkk.',
            '..kPpGGGGGGpqk..',
            '..kkkkkkkkkkkk..'
        ];
        const side = over(HEAD, 3, 4, ['WWkkkWWkkk', 'WWWeWWWWeW', 'WWWeWWwWeW']);
        const bust = {
            name: 'Sir Somebody', art: {
                ...views(side, HEAD, over(HEAD, 3, 4, ['WWWWwWWWwx', 'WwWWWWwWwx', 'WWWwWWWWwx', 'WWWWWwWWwx', 'WWwWWWWWwx', 'kwWWWWWwxk'])),
                still: [over(HEAD, 3, 5, ['WwwWWWwwWW', 'WwwWwWwwWW']), over(over(HEAD, 3, 5, ['WwwWWWwwWW', 'WwwWwWwwWW']), 4, 8, ['WWkkkkWW', 'wkWWWWkw']), over(HEAD, 2, 4, ['kkkkWWkkkWxk', 'kWkkkWWkkkxk', 'kWwwWWWwwWxk'])].map(body => on(body)[0])
            },
            colours: {k: '#262231', W: '#f3f0ea', w: '#cfcad3', x: '#9d97ab', e: '#262231', P: '#7a4a44', p: '#93605a', q: '#54302f', G: '#e8bd55', f: '#54302f', F: '#93605a'}, tone: {L: '#ffffff', B: '#cfcad3'}
        };

        /* Please Do Not: a vase with somebody running round it, for ever. */
        const URN = [
            '....kkkkkkkk....',
            '...kOOOOOOoqk...',
            '....kkkkkkkk....',
            '.kkk.kOOoqk.kkk.',
            'kOokkkOOoqkkkoqk',
            'kOk.kOOOOoqk.kqk',
            'kok.kBBBBBBk.kqk',
            '.kkkOOOOOOoqkkk.',
            '..kOOeOOOOeoqk..',
            '..kOOeOOOOeoqk..',
            '..kOOOOkkOOoqk..',
            '..kBOBBOBBOBBk..',
            '..kOOOOOOOooqk..',
            '...kOOOOOooqk...',
            '....kBBBBBBk....',
            '.....kkkkkk.....'
        ];
        const RUNNER = ['OOOBBOOOoq', 'OBBBOBOooq', 'OOOBBBOooq', 'OOBOOBOooq'];
        const vase = {
            name: 'Please Do Not', art: {
                ...views(over(URN, 4, 8, ['OOeOOOOe', 'OOeOOOOe', 'OOOOkkOO']), URN, over(URN, 3, 7, ['OOOOOOoqk', ...RUNNER])),
                still: [over(URN, 3, 8, RUNNER), over(URN, 3, 8, ['OOBBOOOOoq', 'BOBBBBOooq', 'OBBBOOOooq', 'OBOOBOOooq']), over(over(URN, 3, 8, RUNNER), 5, 11, ['OOkOOO', 'OkOkOk', 'OOOOkO'])].map(body => on(body)[0])
            },
            colours: {k: '#2a1520', O: '#e88a4a', o: '#c96a34', q: '#94442a', B: '#3a2030', e: '#fff3d6', f: '#94442a', F: '#c96a34'}, tone: {L: '#ffc48a', B: '#e88a4a'}
        };

        /* Some Assembly: a small long-dead lizard with a paper label on its tail. */
        const FOSSIL = [
            '........kkkkkk..',
            '.......kWWWWWWk.',
            '.......kWekWWWWk',
            '.......kWWWWWWWk',
            '.......kWWkWkWk.',
            '.kk....kWkkkkk..',
            'kPPk..kWWWWWk...',
            'kPrk.kWkkkkk....',
            '.kkk.kWkWkkk....',
            '..kWkkWkWkWWk...',
            '..kwWWWkWkkkWk..',
            '...kkwWWwk..kk..',
            '....kkWkkwk.....'
        ], SHINS = [['...kWk...kWk....', '..kWk.....kWk...', '..kWWk....kWWk..', '..kkkk....kkkk..'], ['....kWk.kWk.....', '....kWk.kWk.....', '....kWWkkWWk....', '....kkkkkkkk....']];
        const SKULL = wide(['...kkkkk', '..kWWWWW', '..kWWWWW', '..kWkkWW', '..kWekWW', '..kWWWWk', '...kWkWk', '...kkkkk', '.....kWW', '..kkkkWW', '.kWWWkWW', '.kwkkkWW', '..k.kWkW']);
        const RIBS = wide(['...kkkkk', '..kWWWWW', '..kWWWWW', '..kWWwWW', '..kWWWww', '..kWWWWW', '...kkWWW', '.....kkW', '..kkkkkW', '.kWWWWkW', '.kkkkkkW', '..kWWWkW', '..kkkkkW']);
        const bones = {
            name: 'Some Assembly', art: {
                ...views(FOSSIL, SKULL, RIBS, SHINS),
                still: [over(FOSSIL, 7, 4, ['kWWWWWWk', 'kkkkkkk.']), over(FOSSIL, 7, 5, ['kkkkk..', 'WWkWkWk']), over(over(FOSSIL, 8, 1, ['kkkkkk.', 'WWWWWWk', 'WekWWWWk']), 7, 1, ['k'])].map(body => on(body, SHINS)[0])
            },
            colours: {k: '#231d2b', W: '#f1e6c8', w: '#c4b48c', e: '#ff6a4a', P: '#fff8e6', r: '#c23a4a'}, tone: {L: '#fffbe8', B: '#f1e6c8'}
        };

        /* Nobody Inside: armor with a red plume. In the visor there are two lights, or nothing. */
        const PLATE = [
            '.....kRRk.......',
            '....kRRRrkk.....',
            '....kkRRRrk.....',
            '...kSSkkRrkk....',
            '..kSSSSssssxk...',
            '..kSSsssssxxk...',
            '..kkkkkkkkkkk...',
            '..kiieiieiiik...',
            '..kkkkkkkkkkk...',
            '..kSksksksksk...',
            '...kSsssssxk....',
            '.kkkkkkkkkkkkk..',
            'kSSkSSsGsxxkssk.',
            'kSskSSsGsxxksxk.',
            'kkkkkkkkkkkkkkk.',
            '..kSSsk.kssxk...'
        ].map(row => row.padEnd(16, '.'));
        const GREAVES = [['..kSsk...kSxk...', '..kSssk..kSsxk..', '..kkkkk..kkkkk..'], ['...kSsk.kSxk....', '...kSsskkSsxk...', '...kkkkkkkkkk...']];
        const armor = {
            name: 'Nobody Inside', art: {
                ...views(over(PLATE, 2, 7, ['kiiieiiieiik']), PLATE, over(PLATE, 2, 6, ['kSSssssxxxk', 'kSsssssxxxk', 'kSSssssxxxk', 'kSsssssxxxk']), GREAVES),
                still: [over(PLATE, 2, 7, ['kiiiiiiiiik']), over(over(PLATE, 2, 7, ['kiiiiiiiiik']), 12, 8, ['.kk', 'kSs', 'kss', 'kk ']), over(over(PLATE, 2, 6, ['kSSssssxxxk', 'kkkkkkkkkkk', 'kiiiiiiiiik']), 0, 12, ['kSSk', 'kSsk'])].map(body => on(body, GREAVES)[0])
            },
            colours: {k: '#1c1b2b', S: '#e4ecf5', s: '#aab8cc', x: '#6d7a95', i: '#0c0a14', e: '#ffd35c', R: '#e2455a', r: '#9c2440', G: '#e8bd55'}, tone: {L: '#e4ecf5', B: '#aab8cc'}
        };

        /* Camera Three: it has three legs, and one eye that opens when it is looked at. */
        const BOX = [
            '..kk............',
            '.krRk...........',
            '..kkkkkkkkkkk...',
            '.kCCCCCCCCCcdk..',
            '.kCcccccccccdkkk',
            '.kCckkkkccccdkgk',
            '.kCkgWggkcccdkGk',
            '.kCkgeegkccGdkGk',
            '.kCkgeegkcccdkgk',
            '.kCckkkkccccdkkk',
            '.kddddddddddddk.',
            '..kkkkkkkkkkkk..',
            '......kddk......',
            '......kkkk......'
        ], TRIPOD = [['....kfk.kfk.....', '...kfk.kfk.kfk..', '..kfk..kfk..kfk.', '..kkk..kkk..kkk.'], ['.....kfkkfk.....', '....kfkkfkkfk...', '....kfkkfkkfk...', '....kkkkkkkkk...']];
        const LENS = [
            '...........kk...',
            '..........krRk..',
            '..kkkkkkkkkkkk..',
            '.kCCCCCCCCCCcdk.',
            '.kCckkkkkkkkcdk.',
            '.kCkGgWgggGGkdk.',
            '.kCkgWgeegggkdk.',
            '.kCkggeeeeggkdk.',
            '.kCkggeeeeggkdk.',
            '.kCkgggeegggkdk.',
            '.kddkkkkkkkkddk.',
            '..kkkkkkkkkkkk..',
            '......kddk......',
            '......kkkk......'
        ];
        const camera = {
            name: 'Camera Three', art: {
                ...views(over(BOX, 8, 5, ['cccc']), LENS, over(LENS, 3, 4, ['cccccccccc', 'cddddddddc', 'cdiiiiiidc', 'cdiiiiiidc', 'cddddddddc', 'cccccccccc']), TRIPOD),
                still: [over(LENS, 3, 5, ['kddddddddk', 'kddddddddk', 'kkkkkkkkkk', 'kddddddddk', 'kddddddddk']), over(LENS, 3, 5, ['kddddddddk', 'kddddddddk', 'kkkkkkkkkk', 'kddddddddk', 'kddddddddk']), over(LENS, 3, 5, ['kddddddddk', 'kddddddddk', 'kkkkkkkkkk', 'kddddddddk', 'kddddddddk'])].map(body => on(body, TRIPOD)[0])
            },
            colours: {k: '#1a1a26', C: '#8f98a8', c: '#5f6879', d: '#3d4454', G: '#3f7f9c', g: '#8fd3e0', W: '#ffffff', e: '#14202e', r: '#ff9a8a', R: '#e2352f', i: '#22303f', f: '#8f98a8', F: '#8f98a8'}, tone: {L: '#8fd3e0', B: '#5f6879'}
        };

        /* ---------- The Greenhouse ---------- */

        /* Hug: a cactus in a pot, arms wide open. */
        const SPINES = [
            '......kkkk......',
            '.....kGpPgk.....',
            '.....kGGggk.....',
            '.kk..kGWGgk..kk.',
            'kGGk.kGGggk.kGgk',
            'kWgk.kkGGkk.kGWk',
            'kGgk.kkGGkk.kGgk',
            'kGgkkkGGGgkkkGgk',
            'kGGGGkGkkgkGGGgk',
            '.kWggkGGggkGgWk.',
            '..kkkkGWGgkkkk..',
            '.....kGGggk.....',
            '...kkkkkkkkkk...',
            '...kTtttttTTk...',
            '....kTTTTTqk....',
            '....kkkkkkkk....'
        ];
        const HUG = over(SPINES, 5, 5, ['kGkGkk', 'kGGGgk', 'kGkkgk', 'kGGGgk']);
        const FACE = over(SPINES, 5, 5, ['kkGGkk', 'kGGGgk', 'kGkkgk', 'kGGGgk']), NAPE = over(SPINES, 5, 5, ['kGGggk', 'kWGgWk', 'kGGggk', 'kGGWgk']);
        const cactus = {
            name: 'Hug', art: views(HUG, FACE, NAPE), colours: {k: '#14251c', G: '#6cc46a', g: '#35884c', W: '#fff6c8', P: '#ff7fa8', p: '#ffc2d6', T: '#cf6f42', t: '#f0a070', q: '#8a4028', f: '#8a4028', F: '#cf6f42'}, tone: {L: '#c4f0a0', B: '#6cc46a'}
        };

        /* Snips: garden shears on the tips of their handles. The blades are the mouth. */
        const CLOSED = wide(['.......k', '......kS', '......kS', '.....kSS', '.....kSS', '.....kSs', '....kSSs', '....kSSs', '....kkkk', '...kkYeY', '...kRkkk', '..kRRk.k', '..kRrk..', '..kRrk..']);
        const OPEN = wide(['..kk....', '..kSk...', '..kSSk..', '...kSSk.', '...kSSk.', '....kSSk', '....kSSk', '.....kSs', '....kkkk', '...kkYeY', '...kRkkk', '.kkRRk..', '.kRrk...', '.kRrk...']);
        const GRIPS = [['..kRrk....kRrk..', '..kRRrk...kRRrk.', '..kkkkk...kkkkk.'], ['..kRrk....kRrk..', '.kRRrk...kRRrk..', '.kkkkk...kkkkk..']];
        const cut = eyes => [[...over(CLOSED, 4, 9, [eyes]), ...GRIPS[0]], [...over(OPEN, 4, 9, [eyes]), ...GRIPS[1]]];
        const shears = {
            name: 'Snips', art: {side: cut('kYYeYYek'), front: cut('kYeYYeYk'), back: cut('kYYyyYYk')},
            colours: {k: '#1d1a26', S: '#e3eaf0', s: '#9aa8b8', Y: '#f0c24b', y: '#b07f1f', e: '#1d1a26', R: '#e2503f', r: '#9c2a34'}, tone: {L: '#ffffff', B: '#e2503f'}
        };

        /* Mr. Under: a mole with a flat cap and a very good coat. */
        const MOLE = wide(['....kkkk', '..kkCCcC', '.kCCcCCc', '.kkkkkkk', '..kMMMMM', '..kMkkMM', '..kMMMMp', '...kMMpP', '..kkMMMP', 'kkkMkkkk', 'kPPkJjJJ', 'kPkkJJjW', '.kk.kJJW', '....kkkk']);
        const PROFILE = ['....kkkkkk......', '...kCcCCcCk.....', '..kCCcCCcCCkkk..', '..kkkkkkkkkkkkk.', '..kMMMMMkkMMkk..', '..kMMMMMMMMMMPPk', '..kMMMMMMMMppPPk', '...kMMMMMMMkkkk.', '...kkMMMMkkk....', '..kJkkkkkJkPPk..', '..kJjJJjJJkPPPk.', '..kJJjJJjJkkkk..', '...kJJjJJjk.....', '...kkkkkkkk.....'];
        const mole = {
            name: 'Mr. Under', art: views(PROFILE, MOLE, over(MOLE, 3, 5, ['MMMMMMMMMM', 'MMMMMMMMMM', 'MMMMMMMMMM', 'kMMMMMMMMk', 'kkkkkkkkkk', 'kJjJJJJjJk', 'kJJjJJjJJk', '.kJJkkJJk.'])),
            colours: {k: '#1a1520', C: '#b08a5a', c: '#7d5f3c', M: '#6a5a78', P: '#ff9a9a', p: '#d8a0a8', J: '#3f7a5c', j: '#5c9c74', W: '#fff6e0', f: '#3a2f46', F: '#5a4c68'}, tone: {L: '#ff9a9a', B: '#6a5a78'}
        };

        /* Drip: a watering can. It is always a little sorry. */
        const CAN = [
            '................',
            '...kkkkkkk......',
            '..kBkkkkkBk..kkk',
            '..kBk...kBk.kRrk',
            '.kkkkkkkkkkkkRrk',
            '.kLBBBBBBBbkkbkk',
            '.kkkkkkkkkkkBbk.',
            '.kLBBBBBBBbkbk..',
            '.kLBkBBBkBbkbk..',
            '.kLBkBBBkBbbk...',
            '.kLBBBBBBBbk....',
            '.kLBBkkkBBbk....',
            '.kLBkBBBkBbk....',
            '.kBBBBBBBbbk....',
            '..kkkkkkkkk.....'
        ];
        const FEET = [['..kbk..kbk......', '..kBbk.kBbk.....', '..kkkk.kkkk.....'], ['...kbkkbk.......', '...kBbkBbk......', '...kkkkkkk......']];
        const ROSE = [
            '................',
            '....kkkkkkkk....',
            '...kBkkkkkkBk...',
            '...kBkkkkkkBk...',
            '..kkkRRRRRrkkk..',
            '..kLkRrRrRrkbk..',
            '..kkkkkkkkkkkk..',
            '..kLBBBBBBBBbk..',
            '..kLBkBBBBkBbk..',
            '..kLBkBBBBkBbk..',
            '..kLBBBBBBBBbk..',
            '..kLBBBkkBBBbk..',
            '..kLBBkBBkBBbk..',
            '..kBBBBBBBBbbk..',
            '...kkkkkkkkkk...'
        ];
        const SPLAY = [['...kbk....kbk...', '...kBbk...kBbk..', '...kkkk...kkkk..'], ['....kbk..kbk....', '....kBbk.kBbk...', '....kkkk.kkkk...']];
        const can = {
            name: 'Drip', art: {side: on(CAN, FEET), front: on(ROSE, SPLAY), back: on(over(ROSE, 3, 4, ['LBBBBBBBBb', 'LBBBBBBBBb', 'kkkkkkkkkk', 'LBBBBBBBBb', 'LBBkkkkBBb', 'LBBkBBkBBb', 'LBBkkkkBBb', 'LBBBBBBBBb', 'LBBBBBBBBb']), SPLAY)},
            colours: {k: '#14222e', L: '#b8ecf0', B: '#54b0bf', b: '#2c7488', R: '#f0c24b', r: '#a87820'}, tone: {L: '#b8ecf0', B: '#54b0bf'}
        };

        /* ---------- Upstairs, Downstairs ---------- */

        /* Miss Rise: a stairlift with its seat belt on. */
        const SEAT = [
            '..kkkkkkk.......',
            '.kVvVVvVVk......',
            '.kVVvVVvVk......',
            '.kVeVVeVVk......',
            '.kVeVVeVvk......',
            '.kVVVVVVVk......',
            '.kVvVkkVVk..kk..',
            '.kVVkVVkVkkkRrk.',
            '.kVvVVVVVkSSkkk.',
            '.kVVVVVVVkkkk...',
            '.kkkkkkkkkkkkk..',
            '.kVVVVYYVVVVVvk.',
            '.kVvVVYYVvVVvvk.',
            '..kkkkkkkkkkkk..',
            '......kSsk......'
        ], RAIL = [['....kkSSsskk....', '...kSsssssssk...', '...kkkkkkkkkk...'], ['....kkSsSskk....', '...kssSssSssk...', '...kkkkkkkkkk...']];
        const CHAIR = wide(['...kkkkk', '..kVvVVV', '..kVVVvV', '..kVVeVV', '..kVVeVV', '..kVVVVV', 'kkkVvVVk', 'kSkVVVVV', 'kskYYYYY', 'kSkVVVVY', 'kskkkkkk', 'kSkVVVvV', 'kkkVvVVV', '..kkkkkk', '......kS']);
        const lift = {
            name: 'Miss Rise', art: {side: on(SEAT, RAIL), front: on(CHAIR, RAIL), back: on(over(CHAIR, 3, 3, ['VVVvVVVVVV', 'VvVVVVVvVV', 'VVVkkkkVVV', 'VVkVVVVkVV', 'VVVVVVVVVV', 'VvVVVVVVvV', 'VVVVVVVVVV']), RAIL)},
            colours: {k: '#23162c', V: '#c25a86', v: '#e58aac', e: '#23162c', Y: '#f0c24b', S: '#d5dce6', s: '#8b95a8', R: '#f05a4a', r: '#a83040'}, tone: {L: '#e58aac', B: '#c25a86'}
        };

        /* Gone With It: a parasol. It has not touched the floor for years. */
        const SHADE = ['.......kk.......', '......kYYk......', '....kkCCCCkk....', '..kkPCCCCCCpkk..', '.kPPPCCCCCCpppk.', 'kPPPPCCCCCCppppk', 'kPPPPCCCCCCppppk', 'kkPPkkCCCCkkppkk', '.kkk..kkkk..kkk.'];
        const STICK = [['......kewk......', '......kwek......', '.......kk.......', '.......kwk......', '.......kwk......', '.......kwk......', '....kk.kwk......', '....kwkkwk......', '.....kwwk.......', '......kk........'], ['......kewk......', '......kwek......', '.......kk.......', '......kwk.......', '......kwk.......', '......kwk.......', '...kk.kwk.......', '...kwkkwk.......', '....kwwk........', '.....kk.........']];
        const drift = eyes => [[...over(SHADE, 5, 5, eyes), ...STICK[0].slice(2)], [...over(SHADE, 5, 5, eyes), ...STICK[1].slice(2)]].map(rows => [...rows, '................', '................']);
        const parasol = {
            name: 'Gone With It', art: {side: drift(['CCkCCk', 'CCkCCk']), front: drift(['CkCCkC', 'CkCCkC']), back: drift(['CCCCCC', 'CCCCCC'])},
            colours: {k: '#2a1630', P: '#ff9a7a', p: '#d9606a', C: '#fff0d6', Y: '#f0c24b', w: '#b98a5a', e: '#2a1630'}, tone: {L: '#fff0d6', B: '#ff9a7a'}
        };

        /* Overflow: a bath on lion's feet, with somebody's duck. */
        const TUB = [
            '................',
            '.........kkk....',
            '..kk....kYYYkk..',
            '.kWWkkkkkYkYOOk.',
            'kWWsWWkWWkYYkk..',
            'kWsWWWWsWWkYYkk.',
            'kkkkkkkkkkkkkkkk',
            'kEEEEEEEEEEEEEnk',
            'kkkkkkkkkkkkkkkk',
            '.kEEkEEEEkEEEnk.',
            '.kEEkEEEEkEEEnk.',
            '.kEEEEkkEEEEnnk.',
            '..kEEEEEEEEnnk..',
            '...kkkkkkkkkk...'
        ], CLAWS = [['..kGGk....kGGk..', '..kGggk...kGggk.', '..kkkkk...kkkkk.'], ['...kGGk..kGGk...', '...kGggk.kGggk..', '...kkkkk.kkkkk..']];
        const tub = {
            name: 'Overflow', art: {side: on(over(TUB, 4, 9, ['EkEEEEkE', 'EkEEEEkE']), CLAWS), front: on(TUB, CLAWS), back: on(over(TUB, 3, 9, ['EEEEEEEE', 'EEEGGEEE', 'EEEGGEEE']), CLAWS)},
            colours: {k: '#1c2036', W: '#ffffff', s: '#c4e4f4', E: '#f4efe6', n: '#b8b0bc', Y: '#ffd84a', O: '#f07a2c', G: '#e0b04a', g: '#a0742a'}, tone: {L: '#ffffff', B: '#c4e4f4'}
        };

        /* Was Here First: a hatstand with three hats, and a coat that nobody has fetched. */
        const STAND = [
            '.....kkkkk......',
            '....kHHHHhk.....',
            '....kRRRRrk.....',
            '..kkHHHHHHhkk...',
            '..kkkkkkkkkkk...',
            '.kk..kWWk...kkk.',
            'kNNk.kwwk..kBBbk',
            'kNnkkkwwkkkkkkkk',
            '.kkwwwwwwwwwwk..',
            '..kkCCkCCkcckk..',
            '..kCCeCCCeCcck..',
            '..kCCCCCCCCcck..',
            '..kCCkCkkCkcck..',
            '..kCckCCCckcck..',
            '...kkkkkkkkkk...',
            '......kwwk......'
        ], CLAWED = [['.....kkwwkk.....', '...kkwwkkwwkk...', '...kkkk..kkkk...'], ['.....kkwwkk.....', '....kwwkkwwk....', '....kkk..kkk....']];
        const hatstand = {
            name: 'Was Here First', art: {side: on(over(STAND, 2, 10, ['kCCCeCCCeck']), CLAWED), front: on(STAND, CLAWED), back: on(over(STAND, 2, 9, ['kkCCCCCCCckk', 'kCCCCCCCCcck', 'kCCCcCCCCcck', 'kCCCcCCCCcck', 'kCCCcCCCCcck']), CLAWED)},
            colours: {k: '#1f1620', H: '#5a5f7c', h: '#3d4058', R: '#e2503f', r: '#9c2a34', N: '#e8c98a', n: '#b08a4a', B: '#6cb08a', b: '#3f7a5c', w: '#a86a3c', W: '#d9a06a', C: '#d0a458', c: '#9a7230', e: '#fff6d8'}, tone: {L: '#e8c98a', B: '#a86a3c'}
        };

        const NEIGHBOURS = {bust, vase, bones, armor, camera, cactus, shears, mole, can, lift, parasol, tub, hatstand};

        /* ---------- Bosses: left halves, or whole pictures ---------- */

        const FOUNDER = [
            '.......kkkkk', '.....kkBBBBB', '....kBBBBBBB', '...kBBhBBBBB', '..kkBBBBBBBB', '..kVkBBBBBBB', '..kVkkkkkBBB', '..kVkwwwwkBB', '..kVkwwwwkBB', '..kVVkkkkBBB', '..kVVBBBBkbB', '...kVVkkkkkk', '..kVVVVVVVVV',
            '..kkVVVkkkkV', '....kkkBkkkk', '..kkkkkbBBBB', '.kBBhBBkkkkk', 'kBBhBBBBGkMM', 'kBhkBBBBBBkM', 'kBhkBBVBGBBk', 'kBhkBBVBBBBB', 'kkkkkkkkkkkk', '.kMMMMMMMMMM', '.kMmkkkkkkkk', '.kMmkGGGGGGG', '.kMmkkkkkkkk', '.kmmmmmmmmmm', '.kkkkkkkkkkk'
        ];
        const PIGEON = ['.kkkk......', 'kPPPPkk....', 'kkePPppk...', '.kPPPPppkkk', '..kppppPPpk', '...kkkkkkk.', '....ko.ok..'];
        const plinthed = (eyes, bird) => { // two rows of air above for the pigeon, who does not mind
            const rows = [...Array(4).fill('.'.repeat(24)), ...over(wide(FOUNDER), 6, 7, eyes)];
            return bird ? over(rows, 9, 0, PIGEON.map(row => row.replace(/\./g, ' '))) : rows;
        };
        const founder = {
            colours: {k: '#1c1a22', B: '#b9803f', b: '#7d4f28', h: '#e8b86a', V: '#5fa890', w: '#8a5c30', e: '#ffe98a', M: '#efe9e2', m: '#b7aebb', G: '#f2c650', P: '#aab2cc', p: '#7a83a4', o: '#e8705a'},
            second: {k: '#1c1a2a', B: '#7f8fb0', b: '#4c5878', h: '#d4e0f4', V: '#d87a94', w: '#5c6888', e: '#a4ffd8', M: '#efe0c8', m: '#b8a080', G: '#f2c650', P: '#f0e6da', p: '#b0a090', o: '#e8705a'},
            awake: plinthed(['eeeek  keeee ', 'ekkek  kekke '].map(row => row.slice(0, 12)), true), watched: plinthed(['wwww    wwww', 'wwww    wwww'], true)
        };

        const PRIZE = [
            '.........kkk', '.......kkGgG', '......kGgkGg', '.....kkk..kG', '..........kG', '....kkkkkkkk', '..kkOokOOokO', '.kOOokOOOokO', 'kOOokOOOOokO', 'kOOokkkkOokO', 'kOokkYYYkokO', 'kOokYYekYkkO', 'kOokYeekYokO', 'kOokkYYYkokO',
            'kOOokkkkOokO', 'kOOokOOOOOkO', '.kOOkOkOkOkO', '.kOOokkkkkkk', '..kOokWkWkWk', '..kkOokkkkkk', '....kkkOOokO', '..kGkkkkkkkk', '.kGgk.kGgk..', 'kGgk..kGgk..', 'kkk...kkkk..'
        ];
        const ROSETTE = ['..kkkkkk..', '.kUWUWUWk.', 'kWUkkkkUWk', 'kUkWWRWkUk', 'kWkWRRWkWk', 'kUkWWRWkUk', 'kWkWWRWkWk', 'kUWkkkkWUk', '.kUWUWUUk.', '..kUkkUk..', '.kUUkkUUk.', '.kUk..kUk.'];
        const prize = {
            colours: {k: '#2a1420', G: '#7cc858', g: '#3f8a44', O: '#ff9a3a', o: '#d0601f', Y: '#fff0a0', e: '#2a1420', W: '#ffffff', U: '#3f7fe0', R: '#e2455a'},
            second: {k: '#1c1a38', G: '#e07ab0', g: '#98407c', O: '#cfe0e8', o: '#7f9cb4', Y: '#ffd35c', e: '#1c1a38', W: '#ffffff', U: '#d8743c', R: '#3f7fe0'},
            awake: over(wide(PRIZE), 15, 13, ROSETTE.map(row => row.replace(/\./g, ' '))).map(row => row)
        };

        const LEG = ['...kPQPPQPk.', '...kPQPPQPk.', '...kPQPPQPk.', '...kPQPPQPk.', '...kPQPPQPk.', '...kPQPPQPk.', '...kPQPPQPk.', '..kkPQPPQPkk', '..kPPQPPQPPk', '..kkkkkkkkkk', '...kSSSSSsk.', '..kkkkkkkkk.', '.kWWWWWWWWWk', '.kwWWwWWwWWk', 'kTTTTTTTTTtk', 'kTTTkkkTTTtk', 'kTTkSSSkTTtk', 'kTTTSSSTTTtk', 'kTETTTTTETtk', 'kTTTTTTTTttk', 'kkkkkkkkkkkk', '.kuuuuuuuuk.', '..kkkkkkkk..'];
        const pad = '.'.repeat(12);
        const feet = {
            colours: {k: '#241626', P: '#8fb4e8', Q: '#5a78c0', S: '#f0b898', s: '#c88470', W: '#fff6ea', w: '#d8c4c0', T: '#c84a5a', t: '#8c2c44', E: '#ffe9a8', u: '#6a4030'},
            second: {k: '#241626', P: '#f4d880', Q: '#c08a3c', S: '#f0b898', s: '#c88470', W: '#fff6ea', w: '#d8c4c0', T: '#3f9a6c', t: '#1f5c44', E: '#ffd8e8', u: '#4a3a5c'},
            awake: [pad, pad, ...LEG].map((row, y) => row + ([...LEG, pad, pad][y])), stride: [...LEG, pad, pad].map((row, y) => row + ([pad, pad, ...LEG][y]))
        };

        const NIGHTCAP = [
            '............kkkkkk......', '..........kkPPQPPQkk....', '........kkPPQPPQPPQPk...', '.......kPPQPPQPPQkkPQk..', '......kPPQPPQPPQPPkkPk..', '.....kPPQPPQPPQPPQPkkkk.', '....kPPQPPQPPQPPQPPQkWWk', '...kkkkkkkkkkkkkkkkkkWWk', '..kWWWwWWWwWWWwWWWwWWkk.', '..kkkkkkkkkkkkkkkkkkkkk.', '...kSSSSSSSSSSSSSSSsk...', '..kkSkkkkSSSSSkkkkSskk..', '.kSkSSSSSSSSSSSSSSSskSk.', '.kSkSkkkkkSSSkkkkkSskSk.',
            '.ksSSSSSSSSSSSSSSSSsssk.', '..kkSrrSSSksSkSSrrSskk..', '...kSrrSSSkkkkSSrrSsk...', '...kSShHhHhHhHhHhSSsk...', '...ksHhHhHhHhHhHhHssk...', '....ksSSkkkkkkkSSssk....', '....kssSkiiiiikSsssk....', '.....kssSkkkkkSsssk.....', '......kksssssssskk......', 'kkkkkkkkkkkkkkkkkkkkkkkk', 'kBbBBBBbBBBkBBBbBBBBbBBk', 'kkkkkkkkkkkkkkkkkkkkkkkk'
        ];
        const head = {
            colours: {k: '#241626', P: '#8fb4e8', Q: '#5a78c0', W: '#fff6ea', w: '#d8c4c0', S: '#f0b898', s: '#c88470', r: '#e88a80', H: '#c8b8b0', h: '#9a8a8c', i: '#5c2034', B: '#a06a42', b: '#7c4c30', e: '#241626'},
            second: {k: '#241626', P: '#f4d880', Q: '#c08a3c', W: '#fff6ea', w: '#d8c4c0', S: '#f0b898', s: '#c88470', r: '#e88a80', H: '#c8b8b0', h: '#9a8a8c', i: '#5c2034', B: '#5f7fa0', b: '#3c5474', e: '#241626'},
            awake: over(NIGHTCAP, 4, 11, ['kkkkkSSSkkkkkSk ', 'SkWWkSSSkWWkSSs ', 'SkWekSSSkWekSSs ']).map(row => row), asleep: NIGHTCAP
        };
        const BOSSES = {founder, prize, feet, head};
        return {over, wide, NEIGHBOURS, BOSSES};
    })();

    /* ========== What it is built of ==========
     * Materials, floors and front doors for maze-street.js, and the few things that stand on a floor. */
    const createScenery = street => {
        const {hash, MATERIALS, FLOORS, HOMES} = street;
        /* A little picture at a place in a repeating pattern: rows of characters, and what each one is. */
        const at = (rows, colours, x, y) => { const c = rows[y]?.[x]; return c && c !== '.' ? colours[c] : null; };

        /* ---------- After Hours: glass cases on dark wood ---------- */

        const SHOWN = [
            ['.W...W.', 'WRW.WRW', 'WWWkWWW', '.WRkRW.', '..WkW..'], // a butterfly
            ['..GGG..', '.GkGkG.', '.GGGGG.', '..GkG..', '...G...'], // a mask
            ['...B...', '..BbB..', '.BbbbB.', '..BbB..', '...B...'], // a stone
            ['.WW....', 'WWWWWWW', '.....WW', 'WWWWWWW', '.WW....'], // a bone
            ['.CCCCC.', '.CcCcC.', '.CCCCC.', '.CcccC.', '..CCC..'], // a tablet
            ['.......', '.......', '..kkk..', '.......', '.......'] // the outline of something that has gone for a walk
        ], INKS = {W: '#f1e6d4', R: '#d9745a', k: '#1f2a33', G: '#e2b557', B: '#5fb3b8', b: '#b9ecec', C: '#b08a68', c: '#6f523e'};
        const VELVET = [['#5b9189', '#689f96'], ['#a8586c', '#b8687b'], ['#a07c42', '#b08b4e']];
        MATERIALS.museum = {
            rise: 5,
            front(p, j) {
                const k = p.x % 14;
                if (j === 4) return '#e0bf8a';
                if (j === 0) return '#2c1a1e';
                if (!p.left || !p.right) return '#5a372f';
                return k > 4 && k < 9 && j > 1 && j < 4 ? j === 3 ? '#ffe29a' : '#c08f45' : k === 0 ? '#5a372f' : j === 3 ? '#93604a' : '#7c4d3d';
            },
            top(p) {
                if (!p.up || !p.left) return '#d3b482';
                if (!p.down || !p.right) return '#8a6840';
                const cell = Math.floor(p.x / 20) + Math.floor(p.y / 20) * 7, pair = VELVET[Math.floor(hash(cell, 3) * 3) % 3];
                if (p.up < 2 || p.left < 2) return '#2b3f45'; // the shadow of the frame, inside the glass
                if (p.x % 20 === 0 && p.up + p.down > 7) return '#d8bd8c';
                const deep = p.up + p.down > 8, shown = deep || p.left + p.right > 8 ? at(SHOWN[Math.floor(hash(cell, 8) * SHOWN.length) % SHOWN.length], INKS, p.x % 20 - 7, deep ? p.y % 10 - 3 : 9) : null;
                if (shown) return shown;
                const shine = (p.x + p.y) % 37;
                return shine < 2 || shine === 4 ? '#8fc4c4' : hash(p.x, p.y) > 0.9 ? pair[1] : pair[0];
            }
        };
        FLOORS.museum = {base: '#503a44', line: '#432f3a', spot: '#5c444c'};
        HOMES.museum = {roof: ['#fff6e2', '#d9c9ae', '#c8b698', '#978469'], front: ['#efe3cc', '#b8a688', '#fff6e2'], door: ['#d98a5a', '#7a3b2e', '#4c211f'], step: '#fff6e2', mat: ['#8a2f42', '#64202f', '#f0c67a']};

        /* ---------- The Greenhouse: brick beds, full to the rim ---------- */

        const PLANTS = [
            ['..R..', '.RrR.', '..R..', '..l..', '.ll..'], ['.....', '.Y.Y.', '.lYl.', '..l..', '.....'], ['..l..', '.lLl.', 'lLlLl', '.lLl.', '..l..'],
            ['.VV..', 'VvvV.', '.VV..', '..l..', '..ll.'], ['.....', '.TT..', 'TtTT.', '.TT..', '..l..'], ['l...l', '.l.l.', 'l.l.l', '.l.l.', '..l..']
        ], PETALS = {R: '#ff8fa6', r: '#fff0b0', l: '#3d6f45', L: '#5c9350', Y: '#ffd95c', V: '#c295ff', v: '#f3e0ff', T: '#f0593c', t: '#ffc0a0'};
        MATERIALS.greenhouse = {
            rise: 4,
            front: (p, j) => j === 3 ? '#e0a184' : !p.left || !p.right ? '#7d4038' : j === 0 ? '#5c2c2c' : (p.x + (j > 1 ? 4 : 0)) % 8 === 0 ? '#7d4038' : hash(p.x >> 3, p.y + j) > 0.7 ? '#c07256' : '#ab5f49',
            top(p) {
                if (!p.up || !p.left) return '#f0b898';
                if (!p.down || !p.right) return '#9a5444';
                const cx = Math.floor((p.x + (Math.floor(p.y / 6) % 2) * 3) / 6), cy = Math.floor(p.y / 6), n = hash(cx, cy);
                const plant = p.up + p.down > 6 || p.left + p.right > 6 ? at(PLANTS[n > 0.62 ? Math.floor(n * 97) % PLANTS.length : (cx + cy) % 3 ? 2 : 5], PETALS, (p.x + (cy % 2) * 3) % 6, p.y % 6) : null;
                return plant || (hash(p.x, p.y) > 0.85 ? '#6b4a3a' : (p.x + p.y) % 5 === 0 ? '#2c4a30' : '#3a2a2a');
            }
        };
        FLOORS.greenhouse = {base: '#22342f', line: '#1b2b28', spot: '#2a403a'};
        HOMES.greenhouse = {roof: ['#eafff2', '#a9d8c4', '#8cc4b2', '#5d9a8c'], front: ['#c8ecdc', '#7fb3a4', '#eafff2'], door: ['#a5dc6c', '#3f7a45', '#24512f'], step: '#f0d8c0', mat: ['#c06a4a', '#8f4836', '#ffd9a8']};
        /* What grows behind you: four pictures from the first leaves to a clipped block, and one that has wilted. */
        const LEAF = {k: '#12291c', g: '#3f8f45', G: '#66bd55', L: '#b2ea78', d: '#2b6a3a', w: '#ffffff', y: '#b8a24a', Y: '#dccb70', b: '#7a6a35'};
        const HEDGE = [
            ['..........', '..........', '..........', '..........', '..........', '...L......', '...GL..L..', '....G.LG..', '.L..gLg...', '..Gg.g....'],
            ['..........', '..........', '..kkk.kk..', '.kGLGkGLk.', '.kgGGLGgk.', 'kLGgGgGGLk', 'kGgGGGgGgk', '.kGgdGGdk.', '.kdgGdgdk.', '..kkkkkk..'],
            ['.kkkkkkkk.', 'kLLGLLLGLk', 'kLGGLGGLGk', 'kGLGwGLGGk', 'kGGgGGGgGk', 'kLGGGgGGLk', 'kGgGLGGgGk', 'kgGgGgGGgk', 'kdgddgdgdk', '.kkkkkkkk.'],
            ['.kkkkkkkk.', 'kYyYYyYYyk', 'kyYyyYyyYk', 'kyybYyybyk', 'kbyyybyyyk', '.kybyyybk.', '.kbyybybk.', '..kbybbk..', '..kkkkkk..', '..........']
        ];

        /* ---------- Upstairs, Downstairs: papered walls with their ceilings off ---------- */

        /* Rooms seen from above, where a block is thick enough for one. */
        const ROOMS = {
            stairs: [
                ['..TTTTT..', '.TtWWWtT.', 'TtWCCWttT', 'TtWCCWttT', 'TtWWWtttT', '.TtttttT.', '..TTTTT..'], // tea for one
                ['RRRRRRRRR', 'RYrrYrrYR', 'RrYrrrYrR', 'RrrYYYrrR', 'RrYrrrYrR', 'RYrrYrrYR', 'RRRRRRRRR'], // a rug
                ['KKKKKKKKK', 'KKKKKKKKK', 'KkkkkkkkK', 'WkWkWWkWW', 'WWWWWWWWW', '..ttttt..', '..tTTTt..'], // a piano
                ['.BBBBBBB.', 'BbbbBbbbB', 'BbbbBbbbB', 'BbbbBbbbB', 'BBBBBBBBB', '.t.....t.', '.........'] // an armchair for two
            ],
            attic: [
                ['.TTTTTTT.', '.TWWWWWT.', '.TWwwwWT.', '.TbbbbbT.', '.TbBbBbT.', '.TbbbbbT.', '.TTTTTTT.'], // a bed, made
                ['.ttttttt.', 'tTTTTTTTt', 'tTYTTTYTt', 'ttttttttt', 'tTTYYTTTt', 'tTTTTTTTt', '.ttttttt.'], // a trunk
                ['YYYYYYYYY', 'YyyyYyyyY', 'YyWWWWWyY', 'YYWTTTWYY', 'YyWWWWWyY', 'YyyyYyyyY', 'YYYYYYYYY'], // a square lampshade that somebody left on
                ['RRRRRRRRR', 'RWRWRWRWR', 'RRRRRRRRR', 'RrrrrrrrR', 'RRRRRRRRR', 'RWRWRWRWR', 'RRRRRRRRR'] // a runner
            ]
        }, WOODS = {T: '#b87a52', t: '#7c4c3a', W: '#fff0dc', w: '#cfc4cc', C: '#8a4a34', R: '#a8465a', r: '#7c3048', Y: '#f0c25a', y: '#ffe9a0', K: '#2a2230', k: '#4a3f56', B: '#4f8a80', b: '#74b3a4'};
        const papered = (light, paper, print, dark, board, carpet, weave) => ({
            rise: 5,
            front: (p, j) => j === 0 ? dark : j === 1 ? board : j === 4 ? light : !p.left || !p.right ? dark : p.x % 6 === 2 ? print : p.x % 6 === 5 && j === 3 ? print : paper,
            top(p) {
                if (!p.up || !p.left) return light;
                if (!p.down || !p.right) return dark;
                if (p.up < 2 || p.left < 2 || p.down < 2 || p.right < 2) return board;
                return (p.x >> 1) % 4 === (p.y >> 1) % 4 ? weave : carpet;
            }
        });
        MATERIALS.stairs = papered('#ffe0b4', '#c97f6c', '#f0b78e', '#6f3f48', '#dba27e', '#9c5f56', '#ab6c60');
        MATERIALS.attic = papered('#f6dcf0', '#a5709c', '#d3a3c6', '#57345a', '#c795b8', '#85557f', '#94628c');
        FLOORS.stairs = {base: '#2b1c22', line: '#21151b', spot: '#35232a'};
        FLOORS.attic = {base: '#2a1f2e', line: '#211824', spot: '#352839'};
        HOMES.stairs = {roof: ['#ffe9c4', '#c98a5a', '#b57748', '#834f34'], front: ['#e8c8a0', '#a87c5c', '#ffe0b4'], door: ['#8fd0c0', '#3c7a78', '#234c52'], step: '#ffe9c4', mat: ['#7a5a9c', '#573f74', '#f0c8e0']};

        /* Puts furniture into every block that is at least two tiles wide and two deep. */
        function furnish(put, solid, tw, th, name) {
            const taken = [], set = ROOMS[name];
            for (let y = 0; y < th - 1; y++) for (let x = 0; x < tw - 1; x++) {
                if (!(solid(x, y) && solid(x + 1, y) && solid(x, y + 1) && solid(x + 1, y + 1)) || taken.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3 || Math.max(Math.abs(a - x), Math.abs(b - y)) < 2)) continue;
                taken.push([x, y]);
                const rows = set[Math.floor(hash(x + 3, y + 5) * set.length) % set.length], px = x * 10 + 6, py = y * 10 + 3;
                rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; if (rows[j + 1]?.[i] === undefined || rows[j + 1][i] === '.') put(px + i, py + j + 1, 1, 1, '#2f2238'); put(px + i, py + j, 1, 1, WOODS[c]); }));
            }
        }

        /* Boards for a floor of a house: long planks, a nail here and there. */
        function planks(put, W, H, name) {
            const {base, line, spot} = FLOORS[name];
            put(0, 0, W, H, base);
            for (let y = 0, row = 0; y < H; y += 5, row++) {
                put(0, y, W, 1, line);
                for (let x = (row * 23) % 41; x < W; x += 41) { put(x, y, 1, 5, line); put(x + 2, y + 2, 1, 1, spot); if (hash(x, y) > 0.6) put(x + 6, y + 3, 14, 1, spot); }
            }
        }
        /* Parquet, laid herringbone. */
        function parquet(put, W, H, name) {
            const {base, line, spot} = FLOORS[name];
            put(0, 0, W, H, base);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const a = (x + y) % 12, b = (x - y + 1200) % 12, left = Math.floor(x / 6) % 2 === 0;
                if (left ? a % 6 === 0 : b % 6 === 0) put(x, y, 1, 1, line); else if (left && a % 6 === 3 && hash(Math.floor((x + y) / 6), x / 6 | 0) > 0.75) put(x, y, 1, 1, spot);
            }
        }

        const THINGS = {
            plinth: {rows: ['..kkkkkkkk..', '.kWWWWWWWWk.', 'kWWWWWWWWWmk', 'kWWmmmmmmmmk', 'kmmmmmmmmmmk', 'kkkkkkkkkkkk', '.kGGGGGGGGk.', '.kkkkkkkkkk.'], colours: {k: '#2a2230', W: '#f3ead8', m: '#b7a894', G: '#e2b557'}},
            rope: {rows: ['.k......k.', 'kGk....kGk', 'kgkRkkRkgk', 'kgkkRRkkgk', 'kgk.kk.kgk', 'kGGk..kGGk', 'kkkk..kkkk'], colours: {k: '#2a1420', G: '#ffe29a', g: '#c08f45', R: '#d9455a'}},
            down: {rows: ['kkkkkkkkkkkk', 'kWWWWWWWWWWk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', 'kkVVVVVVVVkk', 'kkvvvvvvvvkk', 'kkkkkkkkkkkk', 'kkkUUUUUUkkk', 'kkkuuuuuukkk', 'kkkkkkkkkkkk', 'kkkknnnnkkkk', '.kkkkkkkkkk.'], colours: {k: '#160d16', W: '#ffe6bc', w: '#b57f58', V: '#b98a70', v: '#7c5448', U: '#6c4a4c', u: '#4a3038', n: '#33202a'}},
            up: {rows: ['...kkkkkk...', '...kLLLLk...', '...kllllk...', '..kkkkkkkk..', '..kWWWWWWk..', '..kwwwwwwk..', '.kkkkkkkkkk.', '.kVVVVVVVVk.', '.kvvvvvvvvk.', 'kkkkkkkkkkkk', 'kVVVVVVVVVVk', 'kkkkkkkkkkkk'], colours: {k: '#22141c', L: '#fff8e0', l: '#ffd98c', W: '#ffe6bc', w: '#d09a6c', V: '#d9a57c', v: '#9a6a4c'}},
            hole: {rows: ['.kkk.kkkkk..', 'kbkkkkkkkbk.', 'kkddddddkkbk', '.kdnnnnnndkk', 'kkdnnnnnndk.', 'kdnnnnnnndkk', 'kbknnnnnndbk', '.kdnnnnnkkk.', 'kkddnnnddk..', 'kbkkddddkbk.', '.kbk.kkkkbk.', '..kk....kk..'], colours: {k: '#120c18', b: '#d9a578', d: '#5a4258', n: '#05030a'}}
        };
        return {HEDGE, LEAF, THINGS, planks, parquet, furnish};
    };

    /* ========== What is thrown, swung and spilled ========== */

    const INK = '#2b0f1e';
    const THROWN = {
        shard: [['....k....', '...kOk...', '..kOOok..', '.kOOooqk.', 'kBBBBBqk.', 'kOOooqk..', '.kkOqk...', '...kk....'], {k: INK, O: '#e98a52', o: '#b85a34', q: '#7a3423', B: '#2a1f38'}],
        bone: [['.kk...kk.', 'kWWk.kWWk', 'kWWWkWWwk', '.kWWWWwk.', '..kWWwk..', '.kWWWWwk.', 'kWWwkWWwk', 'kWwk.kwwk', '.kk...kk.'], {k: INK, W: '#fff6e0', w: '#cdbfa8'}],
        cannonball: [['..kkkkk..', '.kiSiiik.', 'kiSsiiiik', 'kSsiiiiik', 'kiiiiiiik', 'kiiiiiixk', 'kiiiiixxk', '.kiixxxk.', '..kkkkk..'], {k: INK, i: '#5c5f78', S: '#e9eefc', s: '#aeb6d4', x: '#3a3a52'}],
        turnip: [['..gk.kg..', '...kgk...', '.kkgGgkk.', 'kVVVVVVvk', 'kVVWVVVvk', 'kWWWWWWwk', '.kWWWWwk.', '..kkwkk..', '....k....'], {k: INK, g: '#3f7a3a', G: '#a5dc6c', V: '#c274d0', v: '#8a4a9c', W: '#fff6ea', w: '#d9c9dc'}],
        seedbomb: [['...kLk...', '..kLgk...', '.kkkkkkk.', 'kBBbBBBdk', 'kBbBBbBdk', 'kBBBbBBdk', 'kBbBBBddk', '.kBBdddk.', '..kkkkk..'], {k: INK, L: '#b2ea78', g: '#3f8f45', B: '#a56a3c', b: '#ffd98c', d: '#6a3f28'}],
        draught: [['..kkkk...', '.kWWWWk..', 'kWwkkWWk.', 'kWk..kWk.', 'kWWkkWWk.', '.kWWWWwkk', '..kkkkWWk', '.....kwwk', '......kk.'], {k: INK, W: '#ffffff', w: '#b5c8f0'}],
        hatbox: [['.kkkkkkk.', 'kRRrRRrRk', 'kkkkkkkkk', 'kWRWRWRwk', 'kWRWRWRwk', 'kWRWRWRwk', 'kWRWRWRwk', '.kkkkkkk.'], {k: INK, R: '#e2555c', r: '#ffc0b0', W: '#fff0dc', w: '#cbb39c'}],
        heel: [['kkkkkk...', 'kSSSSsk..', 'kSSSSSsk.', 'kSSSSSSsk', 'kSrrSSSsk', 'kSrrrSSsk', 'kSSrrSssk', '.kSSSssk.', '..kkkkk..'], {k: INK, S: '#f0b898', s: '#c88470', r: '#ffd8c4'}],
        slipper: [['.kkkkk...', 'kTWWWTk..', 'kTWWWWTk.', 'kTkkkkTk.', 'kTTTTTTTk', 'kTTyTTTtk', 'kTTTTTttk', '.kTTTttk.', '..kkkkk..'], {k: INK, T: '#c84a5a', t: '#8c2c44', W: '#fff6ea', y: '#ffe9a8'}],
        plaster: [['..kkkkk..', '.kWWWWwk.', 'kWWWkWWwk', 'kWWkWWWwk', 'kWWkkWwwk', 'kWWWWkwwk', '.kWWWwwk.', '..kkkkk..'], {k: INK, W: '#f4efe6', w: '#bdb4c4'}],
        pillow: [['k.kkkkk.k', 'kkPPPPPkk', '.kPWPPPk.', 'kPWPPPPpk', 'kPPPPPPpk', 'kPPPPPPpk', '.kPPPppk.', 'kkpppppkk', 'k.kkkkk.k'], {k: INK, P: '#dcefff', W: '#ffffff', p: '#8fb4e8'}]
    };
    /* Two frames of a dangerous tile, from rows of ten. */
    const TILES = {
        laser: [['..........', '..........', 'kkkkkkkkkk', 'RRRRRRRRRR', 'WWWWWWWWWW', 'RRRRRRRRRR', 'kkkkkkkkkk', '..........', '..........', '..........'], {k: INK, R: '#ff7a4a', W: '#fff0c4'}],
        yawn: [['..kkkk....', '.kWWWWk...', 'kWbkkbWk..', 'kWk..kWk..', 'kWbkkWWkkk', '.kWWWWkWWW', '..kkkkWWbb', 'kkkkWWWbkk', 'WWWWWbbk..', 'bbbbkkk...'], {k: INK, W: '#ffffff', b: '#9fb8e8'}],
        belt: [['..........', 'kkkkkkkkkk', 'PPwPPPPwPP', 'PPwPPPPwPP', 'ppwppppwpp', 'kkkkkkkkkk', '...kGGGk..', '...kGkGk..', '...kGGGk..', '...kkkkk..'], {k: INK, P: '#d77ac0', p: '#a04c94', w: '#fff0fa', G: '#ffd977'}]
    };
    function addAttacks(kit, attacks) {
        for (const [name, [rows, colours]] of Object.entries(THROWN)) attacks.addThing(name, rows, colours);
        for (const [name, [rows, colours]] of Object.entries(TILES)) attacks.addLook(name, [kit.sprite(rows, colours), kit.sprite([...rows.slice(1), rows[0]], colours)]);
        const {flame, spikes, swirl} = attacks;
        for (const [name, frames] of Object.entries({
            shard: spikes('#7a3423', '#e98a52', '#ffd0a8'), halberd: spikes('#5a6484', '#c4cee8', '#ffffff'), flash: flame('#c9a24a', '#fff0a8', '#ffffff'),
            spine: spikes('#2b6a3a', '#7cc858', '#fff6c4'), cut: spikes('#8a3040', '#ff9a8a', '#ffffff'), vine: spikes('#2b6a3a', '#66bd55', '#d6f5a8'), seedbomb: spikes('#6a3f28', '#a56a3c', '#ffd98c'),
            draught: swirl('#6a7fb5', '#b5c8f0', '#ffffff'), heel: spikes('#8a4a3a', '#f0b898', '#fff0e0'), plaster: spikes('#8b83a8', '#e9e4f5', '#ffffff'), pillow: swirl('#5a78c0', '#dcefff', '#ffffff')
        })) attacks.addLook(name, frames);
        attacks.addPuddle('mud', ['#3a2418', '#8a5a34', '#c9905a']); attacks.addPuddle('suds', ['#4a7fb0', '#c4e4f4', '#ffffff']);
    }

    /* ========== After Hours: what is drawn ========== */

    function createMuseum(tools) {
        const {kit, skin, scenery, picture, things, stood, BOSSES} = tools, {figures, still} = kit;
        const base = kit.shape('m2base', 14, 4, c => { for (const [colour, x, y, w, h] of [['#1c1a22', 0, 0, 14, 4], ['#f3ead8', 1, 1, 12, 1], ['#b7a894', 1, 2, 12, 1]]) { c.fillStyle = colour; c.fillRect(x, y, w, h); } });
        const poses = new Map(['bust', 'vase', 'bones', 'armor', 'camera'].map(key => [key, CAST.NEIGHBOURS[key].art.still.map(rows => stood(rows, CAST.NEIGHBOURS[key].colours))]));
        const mark = kit.shape('m2mark', 5, 9, c => { for (const [colour, x, y, w, h] of [['#1c1a22', 0, 0, 5, 9], ['#ffd977', 1, 1, 3, 4], ['#ffd977', 1, 6, 3, 2]]) { c.fillStyle = colour; c.fillRect(x, y, w, h); } });

        /* The dark, with a hole where the torch points: one picture for each direction, twice as wide as the reach. */
        const SPAN = 200, MID = SPAN / 2, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        const DX = [0, -1, 0, 1], DY = [-1, 0, 1, 0];
        const holes = [0, 1, 2, 3].map(d => picture(SPAN, SPAN, put => {
            for (let j = 0; j < SPAN; j++) for (let i = 0; i < SPAN; i++) {
                const a = (i + 0.5 - MID) / TILE, b = (j + 0.5 - MID) / TILE, ahead = a * DX[d] + b * DY[d], aside = Math.abs(a * DY[d] + b * DX[d]);
                const side = 1 - Math.max(0, aside - 0.25 - ahead * 0.72) / 0.4, far = ahead < 0 ? 0 : (9.4 - ahead) / 1.6, lit = Math.hypot(a, b) < 1.1 ? 1 : Math.min(side, far);
                if (lit * 16 > BAYER[(i % 4) + (j % 4) * 4] + 0.5) put(i, j, 1, 1, '#000');
            }
        }));
        const rings = new Map(), ring = (r, odd) => { // odd: the light moves, its pattern stays where it is
            const key = r * 2 + odd;
            if (!rings.has(key)) {
                const size = r * 2 + 2; rings.set(key, picture(size, size, put => { for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const far = Math.hypot(i + 0.5 - size / 2, j + 0.5 - size / 2); if (far > r) continue; if (far > r - 1.6) put(i, j, 1, 1, '#fffbe2'); else if ((i + j) % 2 === odd) put(i, j, 1, 1, '#ffeeb0'); } }));
            }
            return rings.get(key);
        };

        const glow = (r, g, b) => 0.2126 * (r / 255) ** 2.2 + 0.7152 * (g / 255) ** 2.2 + 0.0722 * (b / 255) ** 2.2;
        /* The same rooms with the lights off. Only the windows of the porter's lodge are still lit. */
        function unlit(floor, stage, maze, own) {
            const c = canvasOf(floor.width, floor.height), x = c.getContext('2d');
            x.drawImage(floor, 0, 0); if (!own) x.drawImage(kit.picture(kit.street.paint(maze, 'museum', {tint: stage.theme.primary, doors: true})), 0, 0);
            const image = x.getImageData(0, 0, c.width, c.height), {data} = image;
            for (let i = 0; i < data.length; i += 4) {
                if (data[i] > 250 && data[i + 2] < 200 && data[i + 1] > 200 && data[i + 1] < 246) continue;
                const [r, g, b] = data.subarray(i, i + 3), was = glow(r, g, b);
                for (let much = 0.36; much < 1; much += 0.05) { // broad surfaces change little, so that a quick turn of the torch is no flicker
                    data[i] = r * much + 8; data[i + 1] = g * (much + 0.02) + 8; data[i + 2] = b * (much + 0.1) + 14;
                    if (was > 0.3 || was - glow(data[i], data[i + 1], data[i + 2]) < 0.085) break;
                }
            }
            x.putImageData(image, 0, 0);
            return c;
        }
        /* A place on the walls for the painting: three tiles by two, all wall, not under anybody's feet. */
        function hanging(maze) {
            const {W, H, rows} = maze, wall = (x, y) => rows[y]?.[x] === '#' && !(Math.abs(x - maze.door % W) < 3 && Math.abs(y - ((maze.door / W) | 0)) < 4);
            let best = null, least = 1e9;
            for (let y = 1; y < H - 2; y++) for (let x = 0; x < W - 2; x++) {
                if (![0, 1, 2].every(i => wall(x + i, y) && wall(x + i, y + 1))) continue;
                const far = Math.abs(x + 1 - W / 2) + Math.abs(y - H / 2);
                if (far < least) { least = far; best = {x: x * TILE + 1, y: y * TILE - 2}; }
            }
            return best;
        }
        const FRAME = picture(28, 20, put => { put(0, 0, 28, 20, '#1c1a22'); put(1, 1, 26, 18, '#e2b557'); put(1, 1, 26, 1, '#fff0b8'); put(1, 1, 1, 18, '#fff0b8'); put(2, 18, 25, 1, '#8a5a24'); put(26, 2, 1, 17, '#8a5a24'); put(3, 3, 22, 14, '#1c1a22'); });
        const behind = picture(7, 13, put => { // somebody
            for (const [x, y, w] of [[2, 0, 3], [1, 1, 5], [1, 2, 5], [1, 3, 5], [2, 4, 3], [1, 5, 5], [0, 6, 7], [0, 7, 7], [0, 8, 7], [0, 9, 7], [1, 10, 5], [1, 11, 5], [1, 12, 5]]) put(x, y, w, 1, '#0c0a16');
            put(2, 2, 1, 1, '#fffbe2'); put(4, 2, 1, 1, '#fffbe2');
        });

        /* own: the finished picture of a boss's place, walls and all. */
        return (stage, maze, colours, own) => {
            const W = maze.W * TILE, H = maze.H * TILE, floor = own || tools.board(W, H, put => scenery.parquet(put, W, H, 'museum')), frame = own ? null : hanging(maze), asleep = unlit(floor, stage, maze, own);
            const night = canvasOf(W, H), n = night.getContext('2d'), spare = canvasOf(22, 14), s = spare.getContext('2d'), varnish = kit.veil('#8a5a24', 0.19);
            let lost = 0, aim = 0, turned = -1;
            return {
                back(c) { c.drawImage(floor, 0, 0); },
                over(c, game, time) {
                    const at = game.position(game.pac), x = Math.round((at.x + 0.5) * TILE - MID), y = Math.round((at.y + 0.5) * TILE - MID), {d} = game.pac;
                    if (!own || time < turned || d !== aim && time - turned > 0.5) { if (d !== aim) turned = time; aim = d; } // in the boss's place a light that swings to and fro would flicker
                    n.globalCompositeOperation = 'source-over'; n.drawImage(asleep, 0, 0);
                    n.globalCompositeOperation = 'destination-out'; n.drawImage(holes[aim], x, y);
                    c.drawImage(night, 0, 0);
                    for (const m of game.marks) if (m.plinth) {
                        const x = m.t % maze.W * TILE - 1, y = ((m.t / maze.W) | 0) * TILE + 2; c.drawImage(things.plinth, x, y); if (m.on) c.drawImage(things.rope, x + 1, y - 2);
                    }
                    if (game.spot) lamp(c, game.spot);
                },
                ghost(c, place, g, game, at, time) {
                    if (g.scared || g.state === 'eyes' || !maze.floor[g.t]) return false;
                    const {key} = g.kind, waits = g.state === 'hunt' && (key === 'camera' ? !g.awake : g.watching);
                    if (key === 'founder') {
                        if (g.stun > 0 || g.daze > 0 || !g.watching) return false;
                        place(BOSSES.founder().watched, at); return true;
                    }
                    if (waits) { place(base, at, 0, 5); place(poses.get(key)[key === 'camera' ? 0 : g.pose || 0], at, 0, -1); return true; }
                    if (game.alarm > 0) place(mark, at, 0, -15);
                    return false;
                },
                front(c, game, pac, time) {
                    if (game.alarm > 0) { // nobody pretends any more: a rope of light round the room, that burns down
                        const left = Math.ceil(game.alarm / 2.6 * W / 4) * 4;
                        for (let x = 0; x < left; x += 8) { c.fillStyle = '#1c1a22'; c.fillRect(x, 0, 6, 4); c.fillRect(x, H - 4, 6, 4); c.fillStyle = '#ffd977'; c.fillRect(x + 1, 1, 4, 2); c.fillRect(x + 1, H - 3, 4, 2); }
                    }
                    if (frame) painting(c, game, pac, time);
                }
            };
            function lamp(c, spot) {
                const grow = Math.min(1, spot.age / spot.tell), going = Math.min(1, (spot.end - spot.age) / 0.4), r = Math.max(2, Math.round(spot.r * TILE * Math.min(grow, going))), half = r + 1, x = Math.round((spot.x + 0.5) * TILE - half), y = Math.round((spot.y + 0.5) * TILE - half);
                c.drawImage(ring(r, (x + y) & 1), x, y);
            }
            /* The painting shows the place where you are, at this moment. You, and somebody one step behind you. */
            function painting(c, game, pac, time) {
                if (game.state !== 'play' && game.state !== 'ready') { if (!lost) return; } else lost = 1;
                const x = Math.max(0, Math.min(W - 22, Math.round((pac.x + 0.5) * TILE) - 11)), y = Math.max(0, Math.min(H - 14, Math.round((pac.y + 0.5) * TILE) - 8)), {d} = game.pac;
                s.fillStyle = '#1c1a22'; s.fillRect(0, 0, 22, 14);
                if (Math.abs(x - frame.x) > 24 || Math.abs(y - frame.y) > 18) s.drawImage(c.canvas, x, y, 22, 14, 0, 0, 22, 14); // a painting of a painting stays dark
                s.fillStyle = varnish; s.fillRect(0, 0, 22, 14);
                s.drawImage(behind, Math.round((pac.x + 0.5) * TILE) - x + (DX[d] ? -DX[d] * 9 : 8) - 3, Math.round((pac.y + 0.5) * TILE) - y - 7 - DY[d] * 3);
                c.drawImage(FRAME, frame.x, frame.y); c.drawImage(spare, frame.x + 3, frame.y + 3);
            }
        };
    }


    /* ========== The Greenhouse: what is drawn ========== */

    function createGreenhouse(tools) {
        const {kit, scenery, picture, things} = tools, {figures, street, still} = kit, {HEDGE, LEAF} = scenery;
        const hedges = HEDGE.map(rows => kit.sprite(rows, LEAF)), LIFE = 4.2, WILT = 0.8;
        /* Whoever was potted, clipped out of a hedge: the same outline in four greens. */
        const shorn = new Map(), topiary = look => {
            if (!shorn.has(look)) {
                const {art, colours} = CAST.NEIGHBOURS[look], bright = Object.fromEntries(Object.entries(colours).map(([key, c]) => { const v = parseInt(c.slice(1, 3), 16) * 0.35 + parseInt(c.slice(3, 5), 16) * 0.5 + parseInt(c.slice(5, 7), 16) * 0.15; return [key, v < 60 ? LEAF.k : v < 110 ? LEAF.d : v < 170 ? LEAF.g : v < 215 ? LEAF.G : LEAF.L]; }));
                const body = kit.sprite(art.front[0].slice(0, 15), bright);
                shorn.set(look, picture(16, 20, (put, x) => { x.drawImage(body, 0, 0); put(3, 14, 10, 6, INK); put(4, 15, 8, 4, '#c07256'); put(4, 15, 8, 1, '#f0b898'); }));
            }
            return shorn.get(look);
        };
        const mound = picture(14, 8, put => { for (const [x, y, w] of [[5, 0, 4], [3, 1, 8], [1, 3, 12], [0, 5, 14]]) put(x, y, w, 8 - y, INK); for (const [x, y, w, h, c] of [[5, 1, 3, 2, '#c9905a'], [3, 3, 8, 2, '#a56a3c'], [2, 5, 10, 2, '#8a5a34'], [4, 4, 2, 1, '#ffd98c'], [9, 5, 1, 1, '#ffd98c']]) put(x, y, w, h, c); });
        const crown = [['...L.', '..LG.', '..g..'], ['.L.L.', 'LGgGL', '..g..', '..g..'], ['.W.W.', 'WWYWW', '.WYW.', 'WWgWW', '..g..', '..gG.']].map(rows => kit.sprite(rows, {...LEAF, W: '#ffffff', Y: '#ffd84a'}));
        const wings = [['W...W', 'WWkWW', '.WkW.', 'WW.WW'], ['.W.W.', '.WkW.', '..k..', '.W.W.']].map(rows => kit.sprite(rows, {W: '#ffd2f0', k: INK}));

        return (stage, maze) => {
            const W = maze.W * TILE, H = maze.H * TILE;
            const floor = tools.board(W, H, put => {
                street.floor(put, W, H, 'greenhouse');
                for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const band = (x + y * 0.6) % 92; if (band < 30 && band % 15 > 1.6 && (x + y) % 2 === 0 && (y >> 1) % 2 === 0) put(x, y, 1, 1, '#35524a'); } // the sun, through panes
            });
            const taken = new Map();
            /* The wall nearest to where it happened, which nobody has been put on yet. */
            function shelf(one) {
                if (one.x !== undefined) return one;
                let least = 1e9; const x0 = one.t % maze.W, y0 = (one.t / maze.W) | 0;
                for (let y = 1; y < maze.H - 1; y++) for (let x = 1; x < maze.W - 1; x++) {
                    const far = (x - x0) ** 2 + (y - y0) ** 2 + (taken.has(y * maze.W + x) ? 400 : 0);
                    if (maze.rows[y][x] === '#' && maze.rows[y - 1][x] === '#' && far < least) { least = far; one.x = x; one.y = y; }
                }
                if (one.x === undefined) { one.x = x0; one.y = 0; }
                taken.set(one.y * maze.W + one.x, one); return one;
            }
            return {
                back(c) { c.drawImage(floor, 0, 0); },
                over(c, game) {
                    for (let t = 0; t < maze.N; t++) {
                        const left = game.hedge[t], soon = game.sprouts[t]; if (left <= 0 && soon <= 0) continue;
                        c.drawImage(hedges[left <= 0 ? 0 : left < WILT ? 3 : left > LIFE - 0.2 ? 1 : 2], t % maze.W * TILE, ((t / maze.W) | 0) * TILE - (left > 0 ? 1 : 0));
                    }
                    for (const one of game.topiary) { const {x, y, look} = shelf(one); c.drawImage(topiary(look), x * TILE - 3, y * TILE - 13); }
                },
                ghost(c, place, g, game, at, time) {
                    if (!g.hop || g.scared || g.state !== 'hunt') return false;
                    const k = 1 - g.hold / g.hop.seconds, to = {x: g.hop.to % maze.W, y: (g.hop.to / maze.W) | 0}, body = figures.of(g.kind.look).walk[2][0], up = still.matches ? 0 : Math.floor(time * 6) % 2;
                    if (k < 0.45) { const x = Math.round((at.x + 0.5) * TILE), y = Math.round((at.y + 1) * TILE); c.save(); c.beginPath(); c.rect(x - 10, y - 30, 20, 30); c.clip(); place(body, at, 0, Math.round(k / 0.45 * 18)); c.restore(); place(mound, at, 0, 2); }
                    if (k > 0.2) place(mound, to, 0, 2 - up);
                    return true;
                },
                front(c, game, pac, time, place) {
                    if (!still.matches) { const x = (time * 0.7) % (maze.W + 4) - 2, y = maze.H * (0.5 + 0.35 * Math.sin(time * 0.31)) + Math.sin(time * 2.3) * 0.8; place(wings[Math.floor(time * 6) % 2], {x, y}); }
                    if (game.state === 'play' && game.idle > 2.5) { const grown = crown[game.idle > 6 ? 2 : game.idle > 4 ? 1 : 0]; place(grown, pac, 1, -7 - (grown.height >> 1)); } // you as well
                }
            };
        };
    }

    /* ========== Upstairs, Downstairs: what is drawn ==========
     * Both floors are one tall picture, the upper one above; the window shows one of them, and the boards go by when you change floors. */

    function createStairs(tools) {
        const {kit, skin, scenery, picture, things, BOSSES} = tools, {figures, street, still} = kit, SLIDE = 0.3, FELL = 0.45;
        /* Somebody on the other floor: the soles of two shoes, one of them down. */
        const SOLE = ['.kkkk.', 'kSSSSk', 'kSSSSk', 'kSSSSk', '.kSSk.', '.kkkk.', '.kHHk.', '.kHHk.', '.kkkk.'], soles = [1, 2].map(size => [0, 1].map(step => picture(14 * size, 12 * size, put => [0, 1].forEach(foot => SOLE.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') put((foot * 8 + i) * size, (j + (foot === step ? 0 : 3)) * size, size, size, c === 'k' ? '#170f18' : foot === step ? c === 'S' ? '#e0a45c' : '#b0733c' : c === 'S' ? '#94683f' : '#74502f'); }))))));
        const puff = [6, 9, 12].map(r => picture(r * 2, 8, put => { for (let k = 0; k < 9; k++) { const x = Math.round(r + Math.cos(k * 0.7) * (r - 2)), y = Math.round(4 + Math.sin(k * 0.7) * 3); put(x - 1, y - 1, 2, 2, k % 2 ? '#d8c4b0' : '#fff0dc'); } }));
        const tap = picture(13, 6, put => { for (const [x, y] of [[0, 3], [2, 1], [5, 0], [7, 0], [10, 1], [12, 3], [4, 4], [6, 3], [8, 4]]) put(x, y, 1, 2, '#fff0dc'); });

        function storey(maze, up, own) {
            const {W, deck} = maze, from = up ? 0 : deck, rows = maze.rows.slice(from, from + deck), solid = (x, y) => rows[y]?.[x] === '#', name = own ? own.names[up ? 1 : 0] : up ? 'attic' : 'stairs', lives = ((maze.door / W) | 0) >= from && ((maze.door / W) | 0) < from + deck;
            const one = {W, H: deck, rows, door: maze.door - from * W, exit: maze.exit - from * W, portal: maze.portal.slice(from * W, (from + deck) * W), id: (x, y) => y * W + x};
            const floor = tools.board(W * TILE, deck * TILE, put => scenery.planks(put, W * TILE, deck * TILE, name)), c = floor.getContext('2d');
            const board = lives ? street.paint(one, name, {}) : street.createBoard(W * TILE, deck * TILE);
            if (!lives) street.walls(board.put, solid, W, deck, name);
            (own ? own.furnish : scenery.furnish)(board.put, lives ? (x, y) => solid(x, y) && !(Math.abs(x - one.door % W) < 3 && Math.abs(y - ((one.door / W) | 0)) < 4) : solid, W, deck, name);
            c.drawImage(kit.picture(board), 0, 0);
            rows.forEach((row, y) => [...row].forEach((sign, x) => { if ('ABCD'.includes(sign)) c.drawImage(things[up ? 'down' : 'up'], x * TILE - 1, y * TILE - 2); else if (sign === 'h') c.drawImage(things.hole, x * TILE - 1, y * TILE - 1); }));
            return floor;
        }

        /* own: what the two floors of a boss's place are made of, and what stands on their walls. */
        return (stage, maze, colours, own) => {
            const upper = storey(maze, true, own), lower = storey(maze, false, own), tall = maze.deck * TILE;
            let on = -1, since = -9, dust = [];
            const beam = picture(maze.W * TILE, 7, put => { put(0, 0, maze.W * TILE, 7, '#120c18'); put(0, 1, maze.W * TILE, 2, '#8a5a44'); put(0, 3, maze.W * TILE, 1, '#5a3c34'); for (let x = 6; x < maze.W * TILE; x += 20) put(x, 4, 8, 2, '#5a3c34'); });
            const shown = (game, time) => {
                if (on !== game.storey) { since = on < 0 || still.matches || game.state === 'ready' ? -9 : time; on = game.storey; }
                return on ? 0 : -tall;
            };
            return {
                ownWalls: true, slide: shown,
                back(c) { c.drawImage(upper, 0, 0); c.drawImage(lower, 0, tall); },
                runner(c, place, game, at, time) {
                    if (game.state !== 'play' || !(game.fell > 0)) return false;
                    place(kit.shape('m2shadow', 10, 3, x => { x.fillStyle = '#120c18'; x.fillRect(1, 0, 8, 3); x.fillRect(0, 1, 10, 1); }), at, 0, 5);
                    place(figures.clasp.scared[0], at, 0, still.matches ? 0 : -Math.round((game.fell / FELL) ** 2 * 26));
                    return true;
                },
                ghost(c, place, g, game, at, time) {
                    if (!g.boss || g.scared) return false;
                    if (g.stun > 0 || g.daze > 0) { if (g.kind.key !== 'head') return false; place(BOSSES.head().asleep, at); kit.word(place, at, 13, -16 - (still.matches ? 0 : Math.floor(time * 2) % 3)); return true; }
                    place(g.kind.key === 'feet' && !still.matches && Math.floor(time * 3) % 2 ? BOSSES.feet().stride : BOSSES[g.kind.key]().awake, at);
                    return true;
                },
                front(c, game, pac, time, place) {
                    if (game.state === 'play') for (const g of game.ghosts) { // whoever is on the other floor: only the soles of their shoes
                        if (g.level === game.storey || g.state !== 'hunt') continue;
                        const at = game.position(g);
                        place(soles[g.boss ? 1 : 0][still.matches ? 0 : Math.floor(time * 5) % 2], {x: at.x, y: at.y + (game.storey ? -maze.deck : maze.deck)});
                    }
                    dust = dust.filter(d => time - d.time < 0.45);
                    if (!still.matches) for (const d of dust) { d.time = Math.min(d.time, time); place(puff[Math.min(2, Math.floor((time - d.time) / 0.15))], {x: d.t % maze.W, y: (d.t / maze.W) | 0}, 0, 4); }
                    const passed = (time - since) / SLIDE;
                    if (passed >= 0 && passed < 1) { // the boards between the floors go by; what is behind them is still the other one
                        const top = on ? 0 : tall, line = Math.round(tall * (on ? passed : 1 - passed)), from = on ? line : 0, much = on ? tall - line : line;
                        if (much > 0) c.drawImage(on ? lower : upper, 0, from, maze.W * TILE, much, 0, top + from, maze.W * TILE, much);
                        c.drawImage(beam, 0, top + line - 3);
                    }
                    if (game.knocks > 0 && game.idle < 5) for (let k = 0; k < game.knocks; k++) place(tap, pac, (k - 1) * 14, -17 - (k === 1 ? 4 : 0));
                },
                hear(event, game) { if (['fall', 'thud', 'bowled'].includes(event.type)) dust.push({t: event.t, time: Infinity}); }
            };
        };
    }

    /* ========== The mini bosses (minis in the rules) ========== */

    function addMinis(kit, minis) {
        const DX = [0, -1, 0, 1], DY = [-1, 0, 1, 0], corner = (maze, t) => [(t % maze.W) * TILE, ((t / maze.W) | 0) * TILE];
        const PAINT = {
            k: '#1c1a22', w: '#fff6e0', W: '#d3c4a8', m: '#a9aec2', M: '#5d617a', s: '#dcefe8', S: '#7fb0a4', y: '#f0c257', Y: '#a5702c', r: '#cf4f3f', R: '#8a2d33', b: '#7f9fd0', B: '#48608f',
            g: '#5f9a4c', G: '#33603a', l: '#a9d873', n: '#dba868', N: '#99673a', p: '#f0a6b4', P: '#bd6480', o: '#ee8c3c', a: '#8fd0ec', d: '#b9ab90'
        };
        const FEET = [['..kMk..kMk..', '..kkkk.kkkk.'], ['...kMkkMk...', '...kkkkkkk..']], HANDLE = ['.....kNk.....', '.....kNk.....'];
        const UNCLE = ['..kkkkkkkk..', '.kwwwwwwwwk.', '.kWWwwwWWWk.', '.kwkkkkkkwk.', '.kwkykkykwk.', '.kwkkkkkkwk.', '.kWWWwwwWWk.', 'kwwwwwwwwwwk', 'kWWkwwwwkWWk', '.kwwWWWWwwk.', '.kWwwwwwWWk.', '.kwwwwwwwwk.', '..kkkkkkkk..'];
        const PAJAMAS = ['kbbwbbwbbwbk', 'kbbkbbwbkwbk', '.kbwbbwbbwk.', '.kbwbbwbbwk.', '.kbwbbwbbwk.', '..kkkkkkkk..'], SHINS = [['..kbk..kbk..', '..kkkk.kkkk.'], ['...kbkkbk...', '...kkkkkkk..']];
        const mower = bag => [bag.map((row, j) => row + ['...........', '...........', '.......kk..', '......kMk..', 'kkkkkkkkkk.', 'rrrrrrrrrrk', 'rrwwrwwrrrk', 'rrwkrwkrryk', 'rRRRRRRRRRk', 'kkkkkkkkkkk'][j]), ['..kkk......kkk..', '.kMmMk....kMmMk.', '..kkk......kkk..'], ['..kkk......kkk..', '.kmMmk....kmMmk.', '..kkk......kkk..']];
        minis.add({
            colours: PAINT,
            second: {guide: {y: '#8fb8f0', Y: '#48608f', m: '#f0c878', w: '#ffffff'}, uncle: {w: '#e0f0d8', W: '#9cb890', y: '#ff9c78', b: '#d88ca8', B: '#8c4868'}, duster: {p: '#9cd8c4', P: '#4f9484', B: '#8c3c5c', o: '#6a9cd8'}, mower: {r: '#5f84d0', R: '#34488c', g: '#c88c44', l: '#f4d078'},
                scarecrow: {N: '#48608f', n: '#e0c090', r: '#5f9a4c', B: '#6c4490', R: '#ee8c3c'}, hose: {g: '#d87c50', G: '#943c2c', l: '#ffc08c', y: '#8fb8f0', Y: '#48608f'}},
            art: {
                guide: [['....kkkkkkk.....', '..kkmmmmmmmkk...', '.kmmkkkkkkkmmk..', '.kmk.......kmk..', 'kmmk.......kmmk.', 'kyyyk.....kyyyyk', 'kyYyyk...kyYYYyk', 'kyYYyk...kyYwkyk', 'kyYYyk...kyYkkyk', 'kyYyyk...kyYYYyk', 'kyyyk.....kyyyyk', '.kkk.......kkkk.', '...k.........k..'], ['..kk........kk..', '.kk........kk...', '.kkkk......kkkk.'], ['...kk......kk...', '....kk....kk....', '....kkkk..kkkk..']],
                uncle: [UNCLE, ...FEET], uncle1: [[...UNCLE.slice(0, 9), ...PAJAMAS.slice(2)], ...SHINS], uncle2: [[...UNCLE.slice(0, 7), ...PAJAMAS], ...SHINS],
                duster: [['...........kkkkk...', '...........kwwwwk..', '............kpwkkk.', '............kppkook', '............kppkkk.', '............kppk...', '...kkk.kk...kppk...', '.kkpPpkppkk.kppk...', 'kpPppPppPppkkppk...', 'kppPpppPppppkppk...', 'kPppPkkkkkkkkppk...', '.kpPkBBBBBBBBkpk...', '..kkkBwwwwwwBBk....', '....kBwwwwwwBk.....', '.....kkkkkkkk......'], ['.....kok..kok......', '....kok....kok.....', '....kkkk...kkkk....'], ['......kokkok.......', '......kokkok.......', '......kkkkkkkk.....']],
                mower0: mower(['.....', '.....', '.....', '.....', '.kkkk', 'klglk', 'kglgk', '.kkkk', '....k', '....k']),
                mower1: mower(['.....', '.....', '.kkk.', 'klglk', 'kglgk', 'klglk', 'kglgk', 'klglk', '.kkkk', '....k']),
                mower2: mower(['.kkk.', 'klglk', 'kglgl', 'klglg', 'kglgk', 'klglk', 'kglgk', 'klglk', 'kglgk', '.kkkk']),
                scarecrow: [['.....kkkk.....', '....kNNNNk....', '....kRRRRk....', '.kkkkkkkkkkkk.', 'kNNNNNNNNNNNNk', '.kkknnnnnnkkk.', '...knkknkkk...', '...knnnnnnk...', '...knkNkNnk...', 'y.yykkkkkkyy.y', 'yykrrBrrBrrkyy', 'yykrrBrrBrrkyy', 'y.kBBBBBBBBk.y', '..krrBrrBrrk..', '..kkkkkkkkkk..'], ['.....kNNk.....', '.....kkkk.....'], ['......kNNk....', '......kkkk....']],
                hose: [['.........kkkkkk...', '........kgglggGkkk', '........kgwkggkyYk', '........kgkkggkyYk', '........kgggGGkkkk', '.........kkkgGk...', '..........kglk....', '..........kggk....', '...kkkkkkkgggkkk..', '..kglgglgggglggGk.', '.kgkkkkkkkkkkkkgGk', '.kGgglgglgglggGGk.', '..kkkkkkkkkkkkkkk.', '.kglgglgglggllggGk', '.kGGGGGGGGGGGGGGGk'], ['..kkkkkkkkkkkkkkk.'], ['.kkkkkkkkkkkkkkkkk']]
            },
            ground: {
                guide(c, game) { for (const m of game.marks) c.drawImage(m.on ? BITS.pressed : m.shut ? BITS.told : BITS.dial, ...corner(game.maze, m.t)); },
                /* The end of the bandage, a few steps behind him. */
                uncle(c, game) {
                    const {maze, den: {tail}} = game; for (let k = tail.length - 2; k > 0; k--) c.drawImage(tail[k] - tail[k - 1] === maze.W || tail[k - 1] - tail[k] === maze.W ? BITS.down : BITS.across, ...corner(maze, tail[k]));
                    if (tail.length > 7) c.drawImage(BITS.end, ...corner(maze, tail[0]));
                },
                duster(c, game) { for (const t of game.den.dust) c.drawImage(BITS.dust, ...corner(game.maze, t)); },
                scarecrow(c, game, time) {
                    const {maze, den} = game; for (const m of game.marks) c.drawImage(m.on ? BITS.eaten : BITS.crow, ...corner(maze, m.t));
                    for (const bird of den.birds) { const [x, y] = corner(maze, bird.t); c.drawImage(bird.far % 4 < 2 ? BITS.up : BITS.flap, Math.round(x + DX[bird.d] * bird.p * TILE), Math.round(y + DY[bird.d] * bird.p * TILE) - 3); }
                },
                /* First drops where the water will go, then the water. */
                hose(c, game) {
                    const {maze, den} = game;
                    if (den.wind > 0) for (let t = maze.whole[game.ghosts[0].t * 4 + den.d], k = 0; t >= 0 && k < 9; t = maze.whole[t * 4 + den.d], k++) c.drawImage(BITS.drops, ...corner(maze, t));
                    if (den.wet > 0) for (const t of den.jet) c.drawImage(den.d % 2 ? BITS.water : BITS.falls, ...corner(maze, t));
                }
            },
            as: {dialed: 'key', recites: 'knock', stutters: 'crash', unwound: 'landed', dust: 'hop', dusted: 'brick', sneeze: 'crash', 'burst-bag': 'crash', caw: 'hop', plucked: 'landed', sprayed: 'tide-in', backwash: 'crash'}
        });
        const turned = rows => rows.map((_, i) => rows.map(row => row[i]).join('')), WATER = ['..........', '..........', '.kk..kkk..', 'kaakkaaakk', 'aawaaaawaa', 'awaaaawaaa', 'kaakkaaakk', '.kk..kkk..', '..........', '..........'], CLOTH = ['..........', '..........', '..........', 'kkkkkkkkkk', 'wwwWwwwwWw', 'wwWwwwwWww', 'kkkkkkkkkk', '..........', '..........', '..........'];
        const BITS = Object.fromEntries(Object.entries({
            dial: ['..kkkkkk..', '.kyyyyyyk.', 'kyykkkkyyk', 'kykwwwwkyk', 'kykwkkwkyk', 'kykwwkwkyk', 'kykwwkwkyk', 'kyykkkkyyk', '.kYYYYYYk.', '..kkkkkk..'],
            pressed: ['..........', '..kkkkkk..', '.krrrrrrk.', '.krwwwwrk.', '.krwkkwrk.', '.krwwkwrk.', '.krwwwwrk.', '.kRRRRRRk.', '..kkkkkk..', '..........'],
            told: ['..kkkkkk..', '.kMMMMMMk.', 'kMMkkkkMMk', 'kMkmkkmkMk', 'kMkkmmkkMk', 'kMkkmmkkMk', 'kMkmkkmkMk', 'kMMkkkkMMk', '.kMMMMMMk.', '..kkkkkk..'],
            across: CLOTH, down: turned(CLOTH), end: ['..........', '..kkkkk...', '.kwwwwwk..', 'kwwkkkwwk.', 'kWk.kwwwk.', '.k..kwWkk.', '...kwwk...', '...kWk....', '....k.....', '..........'],
            dust: ['..........', '..........', '...kkk....', '..kdddkk..', '.kddwdddk.', 'kdwdddwddk', 'kddddwdddk', '.kddddddk.', '..kkkkkk..', '..........'],
            crow: ['..........', '...kkk....', '..kkwkk...', '..kkkkoo..', '.kkkkk....', 'kkBBkkk...', 'kBBBkkk...', '.kkkkk....', '..o.o.....', '..yyyyyy..'], eaten: ['..........', '..........', '..........', '..........', '..........', '..........', '..y....y..', '....y.....', '.y....y...', '...y...y..'],
            up: ['k........k', 'kk......kk', '.kBk..kBk.', '.kBBkkBBk.', '..kkkkkk..', '...kwkw...', '...kkkk...', '....oo....', '..........', '..........'], flap: ['..........', '..........', '...kkkk...', '..kkkkkk..', '.kBkwkwBk.', 'kBBkkkkBBk', 'kkk.oo.kkk', 'k........k', '..........', '..........'],
            drops: ['..........', '..........', '..........', '....kk....', '...kaak...', '...kwak...', '....kk....', '..........', '..........', '..........'], water: WATER, falls: turned(WATER)
        }).map(([name, rows]) => [name, kit.sprite(rows, PAINT)]));
    }

    /* ========== The pack ========== */

    function view(kit, skin, sound) {
        const {figures, street} = kit, scenery = createScenery(street), {NEIGHBOURS, BOSSES} = CAST;
        for (const [key, one] of Object.entries(NEIGHBOURS)) figures.add(key, one);
        const stood = figures.standing, bosses = {};
        for (const [key, boss] of Object.entries(BOSSES)) {
            skin.addBoss(key, {rows: boss.awake, colours: boss.colours, second: boss.second, whole: true});
            bosses[key] = skin.outfit(colours => Object.fromEntries(Object.entries(boss).filter(([, rows]) => Array.isArray(rows)).map(([name, rows]) => [name, kit.sprite(rows, colours)])), boss.colours, boss.second);
        }
        addAttacks(kit, skin.attacks);
        addMinis(kit, skin.minis);
        const picture = (w, h, draw) => { const c = canvasOf(w, h), x = c.getContext('2d'); draw((a, b, i, j, colour) => { x.fillStyle = colour; x.fillRect(a, b, i, j); }, x); return c; };
        const tools = {
            kit, skin, scenery, picture, stood, BOSSES: bosses,
            things: Object.fromEntries(Object.entries(scenery.THINGS).map(([name, {rows, colours}]) => [name, kit.sprite(rows, colours)])),
            board: (w, h, draw) => { const board = street.createBoard(w, h); draw(board.put); return kit.picture(board); }
        };
        listen(sound);
        return {looks: {museum: createMuseum(tools), greenhouse: createGreenhouse(tools), stairs: createStairs(tools)}};
    }

    /* Recordings that are there already, each world with a treatment of its own (SOUNDS-NEEDED.md asks for new ones). */
    function listen(sound) {
        Object.assign(sound.recorded, {
            still: ['key', 0.3, 0.55, 0.1], whirr: ['belts', 0.25, 1.7, 0.1], alarm: ['ring', 0.8, 0.8], 'lamp-on': ['lamp', 0.8, 0.7], plinth: ['knock', 0.9, 0.7],
            hedge: ['hop', 0.12, 1.7, 0.2], snip: ['key', 0.7, 1.5, 0.08], dig: ['squeeze', 0.5, 0.8], plant: ['brick', 0.35, 1.3], potted: ['cork', 0.9, 0.8],
            upstairs: ['portal', 0.5, 1.15], downstairs: ['portal', 0.5, 0.85], fall: ['gulp', 0.6, 0.7], thud: ['crash', 0.35, 1.3], knocking: ['knock', 0.8], gift: ['award', 0.8]
        });
        Object.assign(sound.coins, {museum: ['bite-metal', 0.3, 0.8], greenhouse: ['bite-soft', 0.35, 1.3], stairs: ['bite-metal', 0.26, 1.1]});
    }

    return {CAST, createScenery, view};
});

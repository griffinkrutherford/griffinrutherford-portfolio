/*
 * Every sprite of the homepage shooter, as rows of characters: the ship, what it can pick up, and ten roles for each of
 * the worlds. The enemies are drawn in shooter-enemies.js and shooter-dream-enemies.js; here they get a dark outline and their job.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-enemies.js'), require('./shooter-k3.js')); else root.ShooterArt = make(root.ShooterEnemies, root.ShooterK3);
})(typeof self !== 'undefined' ? self : this, function (enemies, k3) {
    'use strict';

    /* Role by role: which creature does the job in each world. A second word names a colouring from TINTS. */
    const CAST = [
        {grunt: 'starlet', wing: 'moonjelly', heavy: 'skate', captor: 'elderjelly', courier: 'bubblet', splitter: 'clam', mote: 'pearl', dancer: 'starlet party', drifter: 'moonjelly dusk', rock: 'coral'},
        {grunt: 'tinfish', wing: 'windkey', heavy: 'drumcrab', captor: 'winder', courier: 'jackbox', splitter: 'nesting', mote: 'chick', dancer: 'tinfish party', drifter: 'windkey dusk', rock: 'crate'},
        {grunt: 'tome', wing: 'paperbird', heavy: 'inkblot', captor: 'readinglamp', courier: 'bookmark', splitter: 'diptych', mote: 'scrap', dancer: 'paperbird party', drifter: 'tome dusk', rock: 'bookpile'},
        {grunt: 'regardflower', wing: 'petalmoth', heavy: 'stalkeye', captor: 'pitcher', courier: 'seedpod', splitter: 'twinbud', mote: 'sprite', dancer: 'petalmoth party', drifter: 'seedpod dusk', rock: 'bramble'},
        {grunt: 'taper', wing: 'bellringer', heavy: 'rosepane', captor: 'censer', courier: 'pilgrim', splitter: 'stepcube', mote: 'halfstep', dancer: 'bellringer party', drifter: 'pilgrim dusk', rock: 'capital'},
        {grunt: 'seamnode', wing: 'seamhand', heavy: 'choirmouth', captor: 'spool', courier: 'seamrib', splitter: 'knot', mote: 'bead', dancer: 'seamnode party', drifter: 'choirmouth dusk', rock: 'button'},
        {grunt: 'starpair', wing: 'foldling', heavy: 'nobody', captor: 'eclipse', courier: 'bubblet void', splitter: 'twostars', mote: 'onestar', dancer: 'moonjelly void', drifter: 'paperbird void', rock: 'skypiece'},
        ...enemies.after.CAST
    ];
    const TINTS = {
        party: {L: '#fffbd0', B: '#ffe066', D: '#e88a3a', A: '#ff7fb0', C: '#7fffe0'},
        dusk: {L: '#e6d6ff', B: '#b592f5', D: '#6a48b0', A: '#ffb36b', C: '#7fe6ff'},
        sugar: {L: '#fff0fa', B: '#ff8ac8', D: '#b83c94', A: '#8affd8', C: '#fff0b0'}, reef: {L: '#e0fff4', B: '#40d8b8', D: '#1c8088', A: '#ffb050', C: '#ffe0c0'},
        glass: {L: '#ffe0f4', B: '#c070ff', D: '#6a34c0', A: '#ffd040', C: '#c0f8ff'}, night: {L: '#fff4c0', B: '#ffc83c', D: '#c86a28', A: '#ff5a90', C: '#d8e8ff'},
        void: {L: '#ffffff', B: '#8f86ff', D: '#4a3fb8', K: '#0b0718', A: '#ffe7a3', C: '#c4ccff'}
    };
    const FPS = {windkey: 7, tinfish: 6, tome: 3, paperbird: 6, regardflower: 2, stalkeye: 2, petalmoth: 8, moonjelly: 3, starlet: 3, seamhand: 3, choirmouth: 3, rosepane: 2, starpair: 2, nobody: 2, clam: 2, nesting: 2, ...enemies.after.FPS};

    /* Adds one dark pixel all the way round. */
    function outlined(rows) {
        const wide = rows[0].length, at = (x, y) => rows[y] && rows[y][x] && rows[y][x] !== '.';
        return Array.from({length: rows.length + 2}, (_, y) => Array.from({length: wide + 2}, (_, x) =>
            at(x - 1, y - 1) ? rows[y - 1][x - 1] : at(x - 2, y - 1) || at(x, y - 1) || at(x - 1, y - 2) || at(x - 1, y) ? 'K' : '.').join(''));
    }
    /* On the two-colour stages the engine repaints 1, 2 and 3, so those are the light, middle and dark of the body. */
    const BODY = {L: '1', B: '2', D: '3'};
    function creature(entry) {
        const [kind, tint] = entry.split(' '), colours = {...enemies.PALETTES[kind], ...(tint ? TINTS[tint] : {})}, palette = {};
        for (const [key, colour] of Object.entries(colours)) palette[BODY[key] || key] = colour;
        const frames = Array.from({length: enemies.frames(kind)}, (_, i) => outlined(enemies.rows(kind, i)).map(row => row.replace(/[LBD]/g, key => BODY[key])));
        /* Three drawings make a swing: there and back again. */
        return {frames: frames.length === 3 ? [frames[0], frames[1], frames[2], frames[1]] : frames, palette, fps: FPS[kind] || 4};
    }

    const both = rows => rows.map(row => row + [...row].reverse().join(''));
    const P = {W: '#ffffff', L: '#dfe9ff', S: '#9db4e8', D: '#4a5a9a', K: '#07040f', A: '#ff5fa2', C: '#5ff2ff', O: '#ff9a3d', Y: '#ffe066', G: '#7dffb0', V: '#b48cff'};
    /* The ship: a splinter of coloured glass with folded wings. */
    const SHIP = ['......W', '......W', '.....LC', '.....LC', '....LLC', '....LSC', '...ALSS', '...ALSS', 'A..LLSV', 'L.ALSSV', 'LLALSDV', 'LLLSSDS', 'LLSSDDS', 'LSSDD.O', 'LSD...O', 'SD....Y'];
    /* Leaning folds one wing away and shows more of the other. */
    const lean = SHIP.map(row => '.' + row.slice(0, 1) + row.slice(2) + [...row].reverse().join(''));
    const flip = rows => rows.map(row => [...row].reverse().join(''));
    const make = (halves, fps = 4) => ({frames: halves.map(both), palette: P, fps});
    const SPRITES = {
        ship: {frames: [both(SHIP), lean, flip(lean)], palette: P, fps: 1},
        stolen: {frames: [both(SHIP)], palette: {...P, L: '#ffc2d6', S: '#e0608f', D: '#7a2456', C: '#ffe066', V: '#ff9a3d', A: '#b48cff'}, fps: 1},
        echo: {frames: [both(SHIP).map(row => row.replace(/[LSDA]/g, (key, x) => 'LA'.includes(key) ? 'C' : (x & 1) ? 'D' : '.'))], palette: {...P, D: '#2f8fae'}, fps: 1},
        life: {frames: [both(['...W', '...C', '..LC', '..LS', 'A.LV', 'LLSV', 'LSDS', 'S..O'])], palette: P, fps: 1},
        capsule: make([['..LLL', '.LYYY', 'LYWWY', 'LYWYY', 'YYYYG', 'OYYGG', 'OYYYG', 'OOYYY', '.OOYY', '..OOO'], ['..LLL', '.LGGG', 'LGWWG', 'LGWGG', 'GGGGY', 'OGGYY', 'OGGGY', 'OOGGG', '.OOGG', '..OOO']], 3),
        'item-halo': make([['...CC', '.CCWW', '.CW..', 'CW..L', 'CW.LL', 'CW.LL', 'CW..L', '.CW..', '.CCWW', '...CC'], ['...WW', '.WWCC', '.WC..', 'WC..L', 'WC.LL', 'WC.LL', 'WC..L', '.WC..', '.WWCC', '...WW']], 3),
        'item-prism': make([['....W', '....W', '...WL', '...WL', '..WLA', '..WAO', '.WAOY', '.WOYG', 'WYGCV', 'WWWWW']]),
        'item-slow': make([['VVVVV', '.VLLL', '.VWYY', '..VYY', '...VY', '...VY', '..VL.', '.VLLY', '.VYYY', 'VVVVV'], ['VVVVV', '.VLLL', '.VLLL', '..VYY', '...VY', '...VY', '..VLY', '.VYYY', '.VYYY', 'VVVVV']], 2),
        'item-echo': {frames: [['..W..G....', '..W..G....', '.WLW.G.G..', '.WLWG...G.', 'WLLLWG..G.', 'WLLLWG..G.', 'WLSLWG..GG', 'WS.SWGG.GG', 'W...WG...G', '..........']], palette: P, fps: 1},
        'item-lantern': make([['..KYY', '...YK', '..YYY', '.YOOO', 'YOYYY', 'YOYWW', 'YOYWW', 'YOYYY', '.YOOO', '..YYY'], ['..KYY', '...YK', '..YYY', '.YOOO', 'YOOYY', 'YOOYW', 'YOOYW', 'YOOYY', '.YOOO', '..YYY']], 3),
        'item-comet': {frames: [['.......WWW', '......WWWW', '.....CWWWW', '..C.CCWWWW', '...CCCCWW.', '.SC.SCC...', '..S.CS....', 'V..S......', '.V..S.....', 'V.V.......']], palette: P, fps: 1},
        'item-bloom': make([['...AA', '..AWA', '..AAA', '.AAAA', 'AAWAY', 'AWAYY', 'AAAAY', '.AAAA', '..AWA', '...AA'], ['....A', '...AW', '.A.AA', 'AWAAA', 'AAAAY', '.AAYY', 'AAAAY', 'AWAAA', '.A.AA', '...AA']], 2),
        'item-tide': {frames: [['...WWW....', '.WWCCCW...', 'WCC...CW..', 'C.....CW..', '....WCC...', '..WWCCC...', '.WCCCCCCC.', 'WCCGGGGCCC', 'CCGGGGGGGG', '.GGGGGGGG.']], palette: P, fps: 1}
    };
    /* What a boss has said: a soft tile, and the letter is put on it while the game runs. */
    SPRITES.word = {frames: [['..LLLLL', '.LBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', 'LBBBBBB', '.DBBBBB', '..DDDDD']].map(half => outlined(both(half))), palette: {L: '#ff9fb8', B: '#a82850', D: '#5a1236', K: '#07040f'}, fps: 1};
    CAST.forEach((roles, i) => { for (const [role, entry] of Object.entries(roles)) SPRITES[`w${i + 1}-${role}`] = creature(entry); });
    enemies.after.BONUS.forEach((roles, i) => { for (const [role, entry] of Object.entries(roles)) SPRITES[`f${i + 1}-${role}`] = creature(entry); });
    /* Creatures that come later, world by world. */
    function join(pack) { Object.assign(FPS, pack.FPS); for (const [world, roles] of Object.entries(pack.CAST)) for (const [role, entry] of Object.entries(roles)) SPRITES[`${world}-${role}`] = creature(entry); }
    enemies.packs.forEach(join);

    k3.join((part, id) => { Object.assign(enemies.PALETTES, part.PALETTES); Object.assign(enemies.SPRITES, part.SPRITES); for (const [role, entry] of Object.entries(part.CAST)) SPRITES[`${id}-${role}`] = {...creature(entry), fps: part.FPS[entry.split(' ')[0]] || 4}; });

    return {SPRITES, CAST, creature, join};
});

/* Sprites for the shooter. STUB by PF3: plain shapes so the rules can run. PF4 replaces this file. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* Builds a mirrored sprite from left halves. */
    const both = rows => rows.map(r => r + [...r].reverse().join(''));
    const P = {1: '#d9f3ff', 2: '#58a6e8', 3: '#234a86', K: '#07040f', W: '#ffffff', R: '#ff5c7a', Y: '#ffd93d', G: '#7dffb0', V: '#b48cff', S: '#c9d3ea', D: '#6d7896', B: '#4df3ff', O: '#ff9a3d'};
    const make = (frames, fps = 4, extra) => ({frames: frames.map(both), palette: {...P, ...extra}, fps});
    const SPRITES = {
        ship: {frames: [
            both(['......W', '......W', '.....SW', '.....SB', '.....SB', '....SSB', '....SSS', '...SSSW', 'R..SDSW', 'R.SSDSS', 'SSSDDSS', 'SSDD.SS', 'SD...DS', 'D....OO', '.....YO', '......Y'])
        ], palette: P, fps: 1},
        stolen: make([['......W', '......W', '.....RW', '.....RV', '.....RV', '....RRV', '....RRR', '...RRRW', 'V..RVRW', 'V.RRVRR', 'RRRVVRR', 'RRVV.RR', 'RV...VR', 'V....VV']]),
        echo: make([['......B', '......B', '.....B.', '.....B.', '....B..', '....B..', '...B...', '..B....', '.B..BBB', 'BBBB...']]),
        capsule: make([['..YYY', '.YWWY', 'YWYYY', 'YWYOO', 'YWYOO', 'YYYOO', 'YYYYO', 'YOYYY', '.YOOY', '..YYY']]),
        'item-halo': make([['..BBB', '.B...', 'B....', 'B...W', 'B..WW', 'B..WW', 'B...W', 'B....', '.B...', '..BBB']]),
        'item-prism': make([['....W', '....W', '...WR', '...WR', '..WYY', '..WYY', '.WGGG', '.WGGG', 'WWWWW', '.....']]),
        'item-slow': make([['.VVVV', '..V..', '..VWW', '...VW', '....V', '....V', '...V.', '..V.W', '..VWW', '.VVVV']]),
        'item-echo': make([['....G', '....G', '...G.', '..G.W', '.G..W', 'G..WG', '..WG.', '.WG..', 'WGGGG', '.....']]),
        life: make([['...W', '...S', '..SB', '..SS', '.SSS', 'SSDS', 'SD.S', 'S..O']]),
        grunt: make([
            ['.......', 'K.....K', 'KK..K11', '.K.K122', '..K1222', '.K12W22', '.K12W22', '.K12222', '..K2222', '.K3K233', 'K3K.K33', 'K3K..KK', 'KK.....', '.......'],
            ['.......', '.......', '.K..K11', '.K.K122', '..K1222', '.K12W22', '.K12W22', '.K12222', '..K2222', '..K3233', '..K3K33', '..K3KKK', '..KK...', '.......']]),
        wing: make([
            ['KK.....', 'K1K....', 'K12K.K1', 'K122K12', '.K12122', '.K22W22', '..K2W22', '..K2222', '...K222', '...K332', '....K33', '....K3K', '.....K.', '.......'],
            ['.......', '.......', '..K..K1', '.K1KK12', 'K122122', 'K122W22', 'K23KW22', 'K3K2222', 'KK.K222', '...K332', '....K33', '....K3K', '.....K.', '.......']]),
        heavy: make([
            ['...KKKKK', '..K11111', '.K122222', 'K1222222', 'K12WW222', 'K12WR222', 'K1222222', 'K2222222', 'K2233333', '.K23K3K3', '..KK3K3K', '..K3K.K3', '.K3K...K', '.KK.....', '........', '........']]),
        captor: make([
            ['....KKKKK', '..KK11111', '.K1122222', 'K12222222', 'K1222WWWW', 'K122WWRRW', 'K122WWRKK', 'K1222WWWW', 'K22222222', 'K3K333333', 'K3K3K3K33', 'K3K3K3K3K', 'KK.KK.K3K', '......K3K', '.......K.', '.........']]),
        courier: make([
            ['......KK', '.KK..K11', 'K11KK122', 'K1221222', '.K22YYYY', '..K2YWWY', '..K2YWYY', '..K2YYYY', '..K22YYY', '.K322222', 'K33K3333', 'K3K.K333', 'KK...K3K', '......K.', '........', '........']]),
        splitter: make([
            ['..KKKK.', '.K1111K', 'K12222K', 'K12W22K', 'K12W22K', 'K12222K', 'K22222K', 'K22222K', 'K23333K', 'K33333K', '.K3333K', '..KKKK.', '.......', '.......']]),
        mote: make([['.KKK', 'K112', 'K12W', 'K122', 'K223', 'K233', '.KKK', '....']]),
        dancer: make([
            ['.......', '...KK..', '..K11K.', '.K1221K', 'K122212', '.K22W22', '..K2W22', '.K22222', 'K222332', '.K233K3', '..K33K.', '...KK..', '.......', '.......']]),
        drifter: make([
            ['......K', '.....K1', '....K12', '...K122', '..K1222', '.K122WW', 'K1222WR', '.K222WW', '..K2222', '...K333', '....K33', '.....K3', '......K', '.......']]),
        rock: make([['....KKKKK.', '..KKDDDDSK', '.KDDSSSDDD', 'KDSSSDDDDD', 'KDSSDDDDSS', 'KDSDDDDSSD', 'KDDDDSSDDD', 'KDDDSSDDDD', 'KDDDSDDKKD', 'KDDDDDKKKD', 'KKDDDDKKDD', '.KDDKDDDDD', '.KDDKKDDDD', '..KDDKKDDD', '..KKDDDDDK', '....KKDDKK', '......KKK.', '..........']])
    };
    return {SPRITES};
});

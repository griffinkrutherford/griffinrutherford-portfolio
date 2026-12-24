/*
 * Luna from Lune Synth in the size of the games, drawn by hand after her pictures in the app: orange poodle, round helmet, white suit.
 * One character is one pixel. All her small pictures are here, for both games; whoever gives a game a new look only changes this file.
 *   HELMET  the pick-up        ROCKET  Kaleidovoid, seen from the front     WAVE  the same, saying goodbye (two frames)
 *   TROT    aMAZEment, to the right (two frames)     UP, DOWN   away and toward us (two frames each)     SIT  waving (two frames)
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.LunaSprites = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const INKS = {K: '#07040f', O: '#f09038', L: '#ffbe70', D: '#b4561c', W: '#ffffff', S: '#dfe4f4', s: '#8f98bc', c: '#9fdcff', b: '#2b4a7c', R: '#ff5a7a', F: '#ffd93d', f: '#ff8a3a'};

    const HELMET = [
        '.....KKKKKK.....',
        '...KKccccccKK...',
        '..KccWWbbbbbcK..',
        '.KcWWbbbbbbbbcK.',
        '.KcWbbbbbbbbbcK.',
        'KcWbbbbbbbbbbbcK',
        'KcbbbbbbbbbbbbcK',
        'KcbbbbbbbbbbbbcK',
        'KcbbbbbbbbbKKKcK',
        'KcbbbbbbbbKLOOKK',
        '.KcbbbbbbbKOOODK',
        '.KKcbbbbbKLOOODK',
        '.KSKKcccccKOOOOK',
        '.KSSSSSSSSKODODK',
        '..KKssssssKKDDK.',
        '....KKKKKK..KK..'
    ];

    const HEAD = [
        '......KKKKKK......',
        '....KKccccccKK....',
        '...KcWWLLLLbbcK...',
        '..KcWbLLOOOObbcK..',
        '..KcbLOOOOOOObcK..',
        '.KcLOOKOOOOKOODcK.',
        '.KcOODKOLLOKDOOcK.',
        '.KcOODOLKKLODOOcK.',
        '.KcDODOLLLLODODcK.',
        '..KcDbOORROObDcK..'
    ];
    const ROCKET = [
        [...HEAD,
            '..KKcccccccccKKK..',
            '.KRKSSSSSSSSSSKRK.',
            'KRRKSSsRRRRsSSKRRK',
            'KRRKKSSsssssSKKRRK',
            '.KK.KKSSSSSSKK.KK.',
            '......KFFFFK......',
            '......KfFFfK......',
            '.......KffK.......'],
        [...HEAD,
            '..KKcccccccccKKK..',
            '.KRKSSSSSSSSSSKRK.',
            'KRRKSSsRRRRsSSKRRK',
            'KRRKKSSsssssSKKRRK',
            '.KK.KKSSSSSSKK.KK.',
            '.......KFFK.......',
            '.......KffK.......',
            '........KK........']
    ];
    const HAPPY = [...HEAD.slice(0, 5),
        '.KcLOOOOOOOOOODcK.',
        '.KcOOKKOLLOKKOOcK.',
        '.KcOODOLKKLODOOcK.',
        '.KcDODOKRRKODODcK.',
        '..KcDbOOKKOObDcK..'];
    const WAVE = [0, 1].map(up => [
        ...HAPPY.slice(0, 4), ...(up ? ['..KcbLOOOOOOObKKK.', '.KcLOOOOOOOOOKLOLK', '.KcOOKKOLLOKKKOOOK', '.KcOODOLKKLODKOOOK', '.KcDODOKRRKODKKKK.', '..KcDbOOKKOObDKSK.']
            : ['..KcbLOOOOOOObcK..', ...HAPPY.slice(5, 7), '.KcOODOLKKLODOKKK.', '.KcDODOKRRKODKLOLK', '..KcDbOOKKOObKOOOK']),
        ...(up ? ['..KKccccccccccKSK.', '.KRKSSSSSSSSSSSSK.'] : ['..KKccccccccccKKK.', '.KRKSSSSSSSSSSSSK.']),
        ...ROCKET[0].slice(12)
    ]);

    /* On four legs, to the right. */
    const SIDE = [
        '.........KKKKK..',
        '.......KKcccccK.',
        '......KcWLLLbbcK',
        '......KWLLOOObcK',
        '......KcLOOKOObK',
        '.KK...KODOOOLLKK',
        'KLOK..KODDOOOOcK',
        'KOOK..KODcbRbcK.',
        '.KDKKKKKccccKK..',
        '..KSSSSSSSSsK...',
        '..KSSSSSSSSSK...',
        '..KSsSSSSSsSK...'
    ];
    const TROT = [[...SIDE, '..KOKKSKKKSOK...', '.KOK.KOK.KOKOK..', '.KK..KK...KKKK..'], [...SIDE, '..KSOKKKKSKOK...', '...KOOK.KOOK....', '....KK...KK.....']];
    const DOWN = [0, 1].map(k => [
        '....KKKKKK....', '..KKccccccKK..', '.KcWLLLLLbcK..'.slice(0, 13) + '.', '.KcLOOOOOOcK..', 'KcLOKOOOKOOcK.', 'KcODOLKLODOcK.', 'KcODLLLLLDOcK.', 'KcDDOLRLODDcK.', '.KKcccccccKK..', '..KSSSSSSSK...', '..KSsSSSsSK...',
        ...(k ? ['..KOOKSSSK....', '..KKKKKOOK....', '......KKKK....'] : ['...KSSSKOOK...', '...KOOKKKKK...', '...KKKK.......'])
    ].map(row => row.padEnd(14, '.')));
    const UP = [0, 1].map(k => [
        '....KKKKKK....', '..KKccccccKK..', '.KcLLLLLLOcK..', '.KcLOOOOOOcK..', 'KcLOOOOOOOOcK.', 'KcODOOOOODOcK.', 'KcODOOOOODOcK.', 'KcDDOOOOODDcK.', '.KKcccccccKK..', '..KSSKLKSSK...', '..KSKLOOKSK...',
        ...(k ? ['..KOOKOKSK....', '..KKKKKOOK....', '......KKKK....'] : ['...KSKOKOOK...', '...KOOKKKKK...', '...KKKK.......'])
    ]);
    const SIT = [0, 1].map(up => [
        '....KKKKKK......', '..KKccccccKK....', '.KcWLLLLLbcK....', '.KcLOOOOOOcK....', 'KcLOOOOOOOOcK...', ...(up ? ['KcOKKOLOKKOcKKK.', 'KcODOLKLODOcKLOK', 'KcDDLRRRLDDcKOOK', '.KKccKKKccKKSKK.', '..KSSSSSSSSSSK..'] : ['KcOKKOLOKKOcK...', 'KcODOLKLODOcK...', 'KcDDLRRRLDDcKKK.', '.KKccKKKccKKKLOK', '..KSSSSSSSSSSOOK']),
        '..KSSsSSsSSKKKK.', '..KSSsSSsSSK....', '..KOOKKKOOK.....', '..KKKK.KKKK.....'
    ]);
    return {INKS, HELMET, ROCKET, WAVE, TROT, DOWN, UP, SIT};
});

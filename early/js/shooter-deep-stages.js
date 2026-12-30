/*
 * Worlds 10 to 12, between The Swallow and Before Color. Pure data, joined to the journey by shooter-dream-stages.js.
 * What the rules tether, still and double do is in shooter-deep-rules.js. `sway` moves the line between the two ships.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDeepStages = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    const RULES = {
        tether: ['You have a balloon', 'It is tied to you. It stops shots until it is out of air, and it knocks over whatever you swing it into.', 'Swing the balloon.'],
        still: ['It moves when you do', 'Hold still and everything nearly stops. Firing wakes it half way.', 'Hold still to slow it.'],
        double: ['There are two of you', 'The other one goes the other way. Both shoot, but it is only a reflection: nothing can hit it. On the line between you, you are one.', 'Only yours can be hit.']
    };

    const STAGES = [
        /* World 10: a birthday that has been going on for years. Somebody has tied a balloon to the ship. */
        {id: '10-1', world: 'w10', kind: 'formation', name: 'You Came', intensity: .4, rules: {tether: true}, dives: 1.3, fire: 1.4, next: '10-2',
            grid: ['..kcck..', '.hwwwwh.', 'gggssggg', '.gg..gg.'], entries: [e(['conga', '~conga']), e('swoop'), e('~swoop'), e(['orbit', '~orbit'])]},
        {id: '10-2', world: 'w10', kind: 'scroll', name: 'Pass the Parcel', intensity: .6, rules: {tether: true}, fire: 1.35, speed: 66, next: '10-3',
            waves: [w(0, 'drifter', 'weave', 7, .34), w(3, 'wing', 'conga', 7, .26), w(6, 'rock', null, 4, .6, {xs: [50, 130, 90, 60]}), w(8, 'splitter', '~weave', 6, .44), w(11, 'heavy', 'cross', 3, .9), w(14, 'courier', 'slide', 2, .8), w(15.5, 'wing', '~conga', 8, .24), w(18.5, 'rock', null, 5, .5, {xs: [30, 150, 70, 110, 90]}), w(20.5, 'heavy', '~slide', 3, .8), w(23.5, 'drifter', 'plunge', 7, .3), w(25, 'splitter', '~plunge', 6, .36)]},
        {id: '10-3', world: 'w10', kind: 'dance', name: 'Musical Chairs', intensity: .6, rules: {tether: true}, next: '10-B',
            waves: [w(0, 'dancer', 'conga', 4, .3), w(0, 'dancer', '~conga', 4, .3), w(6.4, 'dancer', 'halo', 8, .26), w(12.6, 'dancer', 'rose', 8, .28), w(18.6, 'dancer', 'eight', 4, .3), w(18.6, 'dancer', '~eight', 4, .3), w(25, 'dancer', 'conga', 8, .24)]},
        {id: '10-B', world: 'w10', kind: 'boss', boss: 'b10', name: 'Boss', intensity: .9, rules: {tether: true}, next: '11-1'},

        /* World 11: a studio where every sitting takes for ever. Nothing moves unless the ship does. */
        {id: '11-1', world: 'w11', kind: 'formation', name: 'Chin Up', intensity: .35, rules: {still: true}, dives: 1.7, fire: 2, next: '11-2',
            grid: ['...kk...', 'h.wccw.h', 'gwggggwg', '.gs..sg.', '..g..g..'], entries: [e(['side', '~side'], 8, .55), e(['dive', '~dive'], 8, .24), e('snake'), e('~snake')]},
        {id: '11-2', world: 'w11', kind: 'scroll', name: 'One Every Year', intensity: .6, rules: {still: true}, fire: 1.4, speed: 74, next: '11-3',
            waves: [w(0, 'wing', 'linger', 7, .3), w(3, 'wing', '~linger', 7, .3), w(6, 'drifter', 'cross', 7, .28), w(8, 'heavy', 'linger', 3, .9), w(11, 'rock', null, 6, .36, {xs: [40, 140, 90, 60, 120, 20]}), w(13.5, 'splitter', 'weave', 6, .4), w(16, 'courier', '~slide', 2, .8), w(17.5, 'heavy', '~linger', 3, .8), w(20.5, 'wing', 'plunge', 8, .2), w(22, 'wing', '~plunge', 8, .2), w(24.5, 'drifter', 'linger', 7, .46)]},
        {id: '11-3', world: 'w11', kind: 'dance', name: 'Say When', intensity: .55, rules: {still: true}, next: '11-B',
            waves: [w(0, 'dancer', 'linger', 4, .28), w(0, 'dancer', '~linger', 4, .28), w(5.6, 'dancer', 'spiral', 8, .24), w(11.6, 'dancer', 'petals', 8, .24), w(17.4, 'dancer', 'drop', 4, .24), w(17.4, 'dancer', '~drop', 4, .24), w(22.6, 'dancer', 'rose', 8, .22)]},
        {id: '11-B', world: 'w11', kind: 'boss', boss: 'b11', name: 'Boss', intensity: .9, rules: {still: true}, next: '12-1'},

        /* World 12: inside the kaleidoscope. There is one ship on each side of the glass. */
        {id: '12-1', world: 'w12', kind: 'formation', name: 'Hello, You', intensity: .45, rules: {double: {}}, dives: .9, fire: .8, squads: 3, next: '12-2',
            grid: ['.k.cc.k.', 'ww.hh.ww', 'gsg..gsg', 'gg.gg.gg'], entries: [e(['coil', '~coil'], 8, .3), e(['hook', '~hook'], 8, .24), e(['swoop', '~swoop']), e(['fold', '~fold'])]},
        {id: '12-2', world: 'w12', kind: 'scroll', name: 'The Line Moves', intensity: .65, rules: {double: {sway: 26}}, fire: .8, speed: 82, next: '12-3',
            waves: [w(0, 'wing', 'fold', 5, .34), w(0, 'wing', '~fold', 5, .34), w(4, 'drifter', 'weave', 6, .36), w(7, 'heavy', 'fold', 2, 1), w(7, 'heavy', '~fold', 2, 1), w(10.5, 'rock', null, 4, .7, {xs: [90, 40, 140, 90]}), w(13.5, 'splitter', 'cross', 5, .5), w(16, 'courier', 'fold', 2, .8), w(18, 'wing', '~hook', 7, .28), w(20.5, 'heavy', '~weave', 3, .9), w(23.5, 'drifter', 'fold', 5, .3), w(23.5, 'drifter', '~fold', 5, .3)]},
        {id: '12-3', world: 'w12', kind: 'dance', name: 'Pas de Deux', intensity: .6, rules: {double: {}}, next: '12-B',
            waves: [w(0, 'dancer', 'fold', 5, .3), w(0, 'dancer', '~fold', 5, .3), w(6.4, 'dancer', 'eight', 5, .3), w(6.4, 'dancer', '~eight', 5, .3), w(13, 'dancer', 'petals', 5, .3), w(13, 'dancer', '~petals', 5, .3), w(19.4, 'dancer', 'halo', 5, .3), w(19.4, 'dancer', '~halo', 5, .3)]},
        {id: '12-B', world: 'w12', kind: 'boss', boss: 'b12', name: 'Boss', intensity: .95, rules: {double: {}}, next: '12-F'} // the last of them all follows it (shooter-x2.js)
    ];

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps)), {sin, cos, PI} = Math;
    const PATHS = {
        /* A line of guests with their hands on each other's shoulders, once round the table. */
        conga: [[-14, 58], ...curve(0, 1, 40, k => [90 - 64 * cos(k * PI * 2.5), 84 + 30 * sin(k * PI * 2.5) + 9 * sin(k * PI * 20)]), [90, 60], [194, 44]],
        /* From pose to pose: long stays, joined by quick little steps. */
        linger: [[-14, 46], ...[0, 1, 2, 3].flatMap(n => curve(0, 1, 10, k => [32 + n * 39 + 8 * sin(k * PI * 2), 50 + (n % 2) * 44 + 8 * cos(k * PI * 2)])), [194, 70]],
        /* Down one side of the glass, to the line, and out again. */
        fold: [[26, -14], [20, 40], [44, 78], [82, 92], [80, 58], [40, 52], [22, 96], [50, 136], [82, 120], [70, 170], [30, 220], [20, 290]]
    };

    return {STAGES, RULES, PATHS};
});

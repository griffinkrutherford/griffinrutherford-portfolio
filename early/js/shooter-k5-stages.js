/*
 * One more world: Carry the One, a cheerful arcade board that ran out of numbers. Pure data, joined to the journey by shooter-dream-stages.js.
 * What its rule does is in shooter-k5-rules.js. The ids never show; shooter-order.js gives the numbers.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK5Stages = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    /* `seam`: which part of the picture is wrong: right, left, a band that travels, or whatever the boss makes of it. */
    const RULES = {
        seam: ['Half the picture is wrong', 'On the wrong side everybody moves in steps. Your shots load as something better there.', 'Shoot from the wrong side. Those shots hit harder.']
    };

    const STAGES = [
        {id: 'k5a-1', world: 'k5a', kind: 'formation', name: 'Half Loaded', intensity: .45, rules: {seam: 'right'}, dives: 1.2, fire: 1.2, next: 'k5a-2',
            grid: ['.hk..kh.', 'ww.cc.ww', 'gg.ss.gg', '.gg..gg.'], entries: [e(['bus', '~bus'], 8, .3), e('rows', 8, .42), e('~rows', 8, .42), e(['side', '~side'])]},
        {id: 'k5a-2', world: 'k5a', kind: 'scroll', name: 'One Row Too Low', intensity: .6, rules: {seam: 'left'}, fire: 1, speed: 58, next: 'k5a-3',
            waves: [w(0, 'wing', 'bus', 7, .42), w(3, 'drifter', '~bus', 7, .42), w(6, 'splitter', 'weave', 5, .5), w(8.5, 'heavy', 'cross', 3, .9), w(11, 'wing', 'rows', 7, .42), w(13.5, 'rock', null, 3, .9, {xs: [130, 50, 90]}), w(15, 'courier', 'slide', 2, .8), w(16.5, 'splitter', '~weave', 6, .45), w(19.5, 'drifter', '~rows', 8, .42), w(23, 'heavy', '~cross', 3, .9), w(25.5, 'wing', 'arch', 7, .42), w(28.5, 'drifter', '~arch', 7, .42)]},
        {id: 'k5a-3', world: 'k5a', kind: 'dance', name: 'Rolls Over', intensity: .55, rules: {seam: 'band'}, next: 'k5a-B',
            waves: [w(0, 'dancer', 'rows', 8, .42), w(6.5, 'dancer', 'square', 4, .42), w(6.5, 'dancer', '~square', 4, .42), w(13, 'dancer', '~bus', 8, .42), w(19.5, 'dancer', 'petals', 8, .42), w(26, 'dancer', 'square', 8, .42)]},
        {id: 'k5a-B', world: 'k5a', kind: 'boss', boss: 'k5a', name: 'Boss', intensity: .9, rules: {seam: 'boss'}, next: null}
    ];

    const PATHS = {
        /* As a wire is laid: straight, and round a corner, and straight. */
        bus: [[30, -14], [30, 44], [32, 48], [88, 48], [92, 52], [92, 92], [96, 96], [148, 96], [152, 92], [152, 24], [152, -14]],
        /* As a screen is drawn: a line, and back, and the next line. */
        rows: [[-14, 32], [150, 32], [158, 38], [158, 54], [150, 60], [30, 60], [22, 66], [22, 82], [30, 88], [150, 88], [166, 88], [194, 88]],
        /* Four corners, and once more a size smaller. */
        square: [[-14, 30], [134, 30], [142, 38], [142, 110], [134, 118], [46, 118], [38, 110], [38, 64], [46, 56], [106, 56], [114, 64], [114, 86], [106, 94], [72, 94], [64, 86], [64, -16]]
    };

    const WORLDS = [
        {id: 'k5a', name: 'Carry the One', line: 'The counter goes up to 255. You are 256.', bpm: 122, veil: 'rgba(4, 4, 14, .3)', palette: {primary: '#187868', secondary: '#a03080', hues: ['#7ce8ff', '#ffc848'], bullet: '#ff7a3c', dark: '#04060e'}}
    ];
    const BOSSES = {k5a: 'The Remainder'};
    const LINES = {'k5a-1': 'Well done, everyone. All 255 of you.', 'k5a-2': 'You sat one row lower last time.', 'k5a-3': 'I counted to the end. It was nought.', 'k5a-B': 'It is gone. I carried the one.'};
    const CARGO = {'k5a-1': 'crab'};
    const OWN = {k5a: {late: true, often: .36, grunt: 'parcel', wing: 'swapped', heavy: 'parcel', captor: 'thread', courier: 'bubble', splitter: 'swapped', drifter: 'skip'}};
    const KINDS = ['parcel', 'swapped'];
    return {STAGES, RULES, PATHS, WORLDS, BOSSES, LINES, CARGO, OWN, KINDS};
});

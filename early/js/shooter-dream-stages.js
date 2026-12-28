/*
 * After the end: more worlds. Pure data, joined to the journey by shooter-stages.js.
 * What the new rules do is in shooter-dream-rules.js. Worlds 10 to 12 are in shooter-deep-stages.js.
 *
 * New in a stage's rules
 *   room      the wall that looks is down. `walls` lists which wall looks next (0 ceiling, 1 right, 2 floor, 3 left);
 *             without a list the waves say it themselves with `wall`; `held` leaves it to the boss
 *   swallow   shots that hit nothing are swallowed, and so many of them come back as one creature
 *   time      {first, every, lasts}: everything but the player runs backwards for a while
 *   throat    the walls of the picture are soft, and move in and out
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-deep-stages.js'), require('./shooter-k4-stages.js'), require('./shooter-k1-stages.js'), require('./shooter-k2-stages.js'), require('./shooter-k5-stages.js'), require('./shooter-k3.js')); else root.ShooterDreamStages = make(root.ShooterDeepStages, root.ShooterK4Stages, root.ShooterK1Stages, root.ShooterK2Stages, root.ShooterK5Stages, root.ShooterK3);
})(typeof self !== 'undefined' ? self : this, function (deep, k4, k1, k2, k5, k3) {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    const RULES = {
        room: ['Whichever wall looks', 'The wall with its eye open is down. Everything falls toward it, your shots too.', 'The wall that looks is down.'],
        swallow: ['It eats what you miss', 'Shots that hit nothing are swallowed. When the teeth at the top are full, they come back alive.', 'What you miss comes back.'],
        throat: ['The walls push', 'They do not bite. A shot that touches them is swallowed.', 'The walls push.'],
        time: ['Rewind', 'When the picture says REWIND, everything goes back the way it came, and what flew past comes up again from below. Only you go on.', 'The tape runs back.']
    };

    const STAGES = [
        /* World 8: a house at night. The walls take turns being the floor. */
        {id: '8-1', world: 'w8', kind: 'formation', name: 'Nobody Upstairs', intensity: .3, rules: {room: {first: 6, every: 7.5, walls: [3, 0, 1, 2]}}, dives: .9, fire: .8, next: '8-2',
            grid: ['..kcck..', '.wwhhww.', 'wggggggw', 'gggssggg'], entries: [e('swoop', 8, .24, 1.6), e('~swoop', 8, .24, 1.6), e(['dive', '~dive'], 8, .24, 1.6), e(['snake', '~snake'], 8, .24)]},
        {id: '8-2', world: 'w8', kind: 'scroll', name: 'The Long Hall', intensity: .55, rules: {room: {}}, fire: .9, speed: 64, next: '8-3',
            waves: [w(0, 'drifter', 'weave', 6, .34, {wall: 0}), w(1.2, 'wing', '~hook', 6, .26), w(5, 'wing', 'weave', 7, .28, {wall: 1}), w(6.4, 'drifter', 'cross', 6, .3), w(9.4, 'rock', null, 3, .6, {xs: [60, 110, 80]}), w(12, 'splitter', '~weave', 5, .44, {wall: 3}), w(13.6, 'wing', '~cross', 7, .24), w(16, 'heavy', 'cross', 2, 1), w(19.5, 'courier', 'slide', 2, .8, {wall: 0}), w(20.4, 'heavy', '~slide', 3, .8), w(23, 'rock', null, 4, .5, {xs: [30, 150, 70, 110], wall: 2}), w(24, 'drifter', 'plunge', 7, .3), w(25.6, 'drifter', '~plunge', 7, .3)]},
        {id: '8-3', world: 'w8', kind: 'dance', name: 'Table for Forty', intensity: .5, rules: {room: {}}, next: '8-B',
            waves: [w(0, 'dancer', 'halo', 8, .26, {wall: 0}), w(5.6, 'dancer', 'halo', 8, .26, {wall: 1}), w(11.2, 'dancer', 'eight', 4, .3, {wall: 2}), w(11.2, 'dancer', '~eight', 4, .3), w(17, 'dancer', 'rose', 8, .26, {wall: 3}), w(23, 'dancer', 'drop', 4, .3, {wall: 0}), w(23, 'dancer', '~drop', 4, .3)]},
        {id: '8-B', world: 'w8', kind: 'boss', boss: 'b8', name: 'Boss', intensity: .9, rules: {room: {held: true}}, next: '9-1'},

        /* World 9: inside something that is made of eyes, letters and teeth. Holding fire is a weapon here. */
        {id: '9-1', world: 'w9', kind: 'formation', name: 'First Bite', intensity: .4, rules: {swallow: true}, dives: 1, fire: .9, next: '9-2',
            grid: ['..k..k..', 'w.hwwh.w', '.gg..gg.', 'g.gccg.g', '.ss..ss.'], entries: [e('coil', 8, .24, 1.6), e('~coil', 8, .24, 1.6), e(['side', '~side'], 8, .24, 1.6), e(['fall', '~fall'], 6, .24)]},
        {id: '9-2', world: 'w9', kind: 'scroll', name: 'Going Down', intensity: .65, rules: {swallow: true, throat: true}, fire: 1, speed: 78, next: '9-3',
            waves: [w(0, 'drifter', 'gulp', 6, .4), w(3, 'wing', '~gulp', 7, .3), w(6.5, 'splitter', 'weave', 5, .5), w(9.5, 'rock', null, 3, .7, {xs: [90, 60, 120]}), w(12, 'heavy', 'gulp', 3, .9), w(15.5, 'wing', 'weave', 7, .26), w(17.4, 'wing', '~weave', 7, .26), w(20.5, 'courier', 'gulp', 2, .8), w(22.5, 'heavy', '~gulp', 3, .9), w(26, 'drifter', 'gulp', 5, .34), w(26.2, 'drifter', '~gulp', 5, .34)]},
        {id: '9-3', world: 'w9', kind: 'dance', name: 'Chew', intensity: .6, rules: {swallow: true}, next: '9-B',
            waves: [w(0, 'dancer', 'bite', 4, .3), w(0, 'dancer', '~bite', 4, .3), w(5.8, 'dancer', 'spiral', 8, .3), w(12.6, 'dancer', 'bite', 4, .3), w(12.6, 'dancer', '~bite', 4, .3), w(18.6, 'dancer', 'petals', 8, .28), w(24.6, 'dancer', 'eight', 4, .3), w(24.6, 'dancer', '~eight', 4, .3)]},
        {id: '9-B', world: 'w9', kind: 'boss', boss: 'b9', name: 'Boss', intensity: .95, next: '10-1'},
        ...k1.STAGES,
        ...k2.STAGES,
        ...k3.STAGES,
        ...deep.STAGES,
        ...k4.STAGES,
        ...k5.STAGES,

        /* The TV world: the show for the smallest, somebody who cannot decide on a channel, the big Saturday show, and its host. Now and then the tape runs back. */
        {id: '13-1', world: 'w13', kind: 'formation', name: 'Up With the Sun', intensity: .35, rules: {time: {first: 6.5, every: 9.5, lasts: 3}}, dives: 1.1, fire: 1, next: '13-2',
            grid: ['...kk...', '.hw..wh.', 'gg.gg.gg', 'g.g..g.g', '..s..s..'], entries: [e('spiral', 8, .24), e('~spiral', 8, .24), e(['hook', '~hook'], 8, .22), e(['coil', '~coil'], 8, .24)]},
        {id: '13-2', world: 'w13', kind: 'scroll', name: 'What Else Is On', intensity: .6, rules: {time: {first: 7, every: 11, lasts: 3.4}}, fire: 1.05, speed: 60, next: '13-3',
            waves: [w(0, 'wing', 'arrive', 7, .3), w(3, 'wing', '~arrive', 7, .3), w(6, 'drifter', 'weave', 6, .4), w(9, 'rock', null, 4, .5, {xs: [40, 140, 90, 60]}), w(11.5, 'heavy', 'arrive', 3, 1), w(14.5, 'splitter', '~weave', 5, .5), w(17.5, 'courier', 'slide', 2, .8), w(19.5, 'wing', 'arrive', 8, .24), w(19.6, 'wing', '~arrive', 8, .24), w(23.5, 'heavy', '~arrive', 3, .9), w(26, 'drifter', 'arrive', 8, .3)]},
        {id: '13-3', world: 'w13', kind: 'dance', name: 'Saturday Night', intensity: .6, rules: {time: {first: 4, every: 8.4, lasts: 2.6}}, next: '13-F',
            waves: [w(0, 'dancer', 'petals', 8, .28), w(6, 'dancer', 'arrive', 4, .3), w(6, 'dancer', '~arrive', 4, .3), w(12, 'dancer', 'rose', 8, .28), w(18, 'dancer', 'halo', 8, .26), w(24, 'dancer', 'spiral', 4, .3), w(24, 'dancer', '~spiral', 4, .3)]},
        {id: '13-F', world: 'w13', kind: 'boss', boss: 'static', name: 'Boss', intensity: 1, next: 'k1b-1'}
    ];

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps)), {sin, cos, PI} = Math;
    const PATHS = {
        /* Down, a change of mind, and down again. */
        arrive: [[40, -14], [44, 40], [70, 92], [112, 104], [138, 78], [118, 46], [82, 58], [70, 104], [96, 160], [128, 214], [134, 290]],
        gulp: curve(-14, 290, 34, y => [90 + 30 * sin(y / 27), y]),
        /* Two rows of dancers that close like a jaw, four times. */
        bite: [[-14, 40], ...curve(0, 1, 48, k => [20 + 140 * k, 104 - 62 * Math.abs(cos(k * PI * 4)) ** .7]), [194, 40]]
    };

    return {STAGES, RULES: {...RULES, ...deep.RULES, ...k4.RULES, ...k1.RULES, ...k2.RULES, ...k5.RULES, ...k3.RULES}, PATHS: {...PATHS, ...deep.PATHS, ...k4.PATHS, ...k1.PATHS, ...k2.PATHS, ...k5.PATHS, ...k3.PATHS}};
});

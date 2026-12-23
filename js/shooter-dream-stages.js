/*
 * After the end: more worlds. Pure data, joined to the journey by shooter-stages.js.
 * What the new rules do is in shooter-dream-rules.js.
 *
 * New in a stage's rules
 *   room      the wall that looks is down. `walls` lists which wall looks next (0 ceiling, 1 right, 2 floor, 3 left);
 *             without a list the waves say it themselves with `wall`; `held` leaves it to the boss
 *   swallow   shots that hit nothing are swallowed, and so many of them come back as one creature
 *   throat    the walls of the picture are soft, and move in and out
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDreamStages = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    const RULES = {
        room: ['Whichever wall looks', 'The wall with its eye open is down. Everything falls toward it, your shots too.', 'The wall that looks is down.'],
        swallow: ['It eats what you miss', 'Shots that hit nothing are swallowed. When the teeth at the top are full, they come back alive.', 'What you miss comes back.'],
        throat: ['The walls push', 'They do not bite. A shot that touches them is swallowed.', 'The walls push.']
    };

    const STAGES = [
        /* World 8: a house at night. The walls take turns being the floor. */
        {id: '8-1', world: 'w8', kind: 'formation', name: 'Nobody Upstairs', intensity: .3, rules: {room: {first: 6, every: 7.5, walls: [3, 0, 1, 2]}}, dives: .9, fire: .8, next: '8-2',
            grid: ['..kcck..', '.wwhhww.', 'wggggggw', 'gggssggg'], entries: [e('swoop'), e('~swoop'), e(['dive', '~dive']), e(['snake', '~snake'])]},
        {id: '8-2', world: 'w8', kind: 'scroll', name: 'The Long Hall', intensity: .55, rules: {room: {}}, fire: .9, speed: 64, next: '8-3',
            waves: [w(0, 'drifter', 'weave', 6, .34, {wall: 0}), w(1.2, 'wing', '~hook', 6, .26), w(5, 'wing', 'weave', 7, .28, {wall: 1}), w(6.4, 'drifter', 'cross', 6, .3), w(9.4, 'rock', null, 3, .6, {xs: [60, 110, 80]}), w(12, 'splitter', '~weave', 5, .44, {wall: 3}), w(13.6, 'wing', '~cross', 7, .24), w(16, 'heavy', 'cross', 2, 1), w(19.5, 'courier', 'slide', 2, .8, {wall: 0}), w(20.4, 'heavy', '~slide', 3, .8), w(23, 'rock', null, 4, .5, {xs: [30, 150, 70, 110], wall: 2}), w(24, 'drifter', 'plunge', 7, .3), w(25.6, 'drifter', '~plunge', 7, .3)]},
        {id: '8-3', world: 'w8', kind: 'dance', name: 'Table for Forty', intensity: .5, rules: {room: {}}, next: '8-B',
            waves: [w(0, 'dancer', 'halo', 8, .26, {wall: 0}), w(5.6, 'dancer', 'halo', 8, .26, {wall: 1}), w(11.2, 'dancer', 'eight', 4, .3, {wall: 2}), w(11.2, 'dancer', '~eight', 4, .3), w(17, 'dancer', 'rose', 8, .26, {wall: 3}), w(23, 'dancer', 'drop', 4, .3, {wall: 0}), w(23, 'dancer', '~drop', 4, .3)]},
        {id: '8-B', world: 'w8', kind: 'boss', boss: 'b8', name: 'Boss', intensity: .9, rules: {room: {held: true}}, next: '9-1'},

        /* World 9: inside something that is made of eyes, letters and teeth. Holding fire is a weapon here. */
        {id: '9-1', world: 'w9', kind: 'formation', name: 'First Bite', intensity: .4, rules: {swallow: true}, dives: 1, fire: .9, next: '9-2',
            grid: ['..k..k..', 'w.hwwh.w', '.gg..gg.', 'g.gccg.g', '.ss..ss.'], entries: [e('coil'), e('~coil'), e(['side', '~side']), e(['fall', '~fall'], 6)]},
        {id: '9-2', world: 'w9', kind: 'scroll', name: 'Going Down', intensity: .65, rules: {swallow: true, throat: true}, fire: 1, speed: 78, next: '9-3',
            waves: [w(0, 'drifter', 'gulp', 6, .4), w(3, 'wing', '~gulp', 7, .3), w(6.5, 'splitter', 'weave', 5, .5), w(9.5, 'rock', null, 3, .7, {xs: [90, 60, 120]}), w(12, 'heavy', 'gulp', 3, .9), w(15.5, 'wing', 'weave', 7, .26), w(17.4, 'wing', '~weave', 7, .26), w(20.5, 'courier', 'gulp', 2, .8), w(22.5, 'heavy', '~gulp', 3, .9), w(26, 'drifter', 'gulp', 5, .34), w(26.2, 'drifter', '~gulp', 5, .34)]},
        {id: '9-3', world: 'w9', kind: 'dance', name: 'Chew', intensity: .6, rules: {swallow: true}, next: '9-B',
            waves: [w(0, 'dancer', 'bite', 4, .3), w(0, 'dancer', '~bite', 4, .3), w(5.8, 'dancer', 'spiral', 8, .3), w(12.6, 'dancer', 'bite', 4, .3), w(12.6, 'dancer', '~bite', 4, .3), w(18.6, 'dancer', 'petals', 8, .28), w(24.6, 'dancer', 'eight', 4, .3), w(24.6, 'dancer', '~eight', 4, .3)]},
        {id: '9-B', world: 'w9', kind: 'boss', boss: 'b9', name: 'Boss', intensity: .95, next: null}
    ];

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps)), {sin, cos, PI} = Math;
    const PATHS = {
        gulp: curve(-14, 290, 34, y => [90 + 30 * sin(y / 27), y]),
        /* Two rows of dancers that close like a jaw, four times. */
        bite: [[-14, 40], ...curve(0, 1, 48, k => [20 + 140 * k, 104 - 62 * Math.abs(cos(k * PI * 4)) ** .7]), [194, 40]]
    };

    return {STAGES, RULES, PATHS};
});

/*
 * Three more worlds: The Fever Kitchen, The Paper Zodiac, Opposites Fair. Pure data, joined to the journey by shooter-dream-stages.js.
 * What their rules do is in shooter-k2-rules.js. The ids never show; shooter-order.js gives the numbers.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK2Stages = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    /* `hold`: a ship that fires by itself needs a way to stop here (shooter.js). */
    const RULES = {
        heat: ['Your gun runs hot', 'Hot shots hit three times as hard. When the kettle whistles, stop. Steam cools you.', 'Hot shots are strong. Stop at the whistle.'],
        soup: ['The floor is soup', 'It rises. Everyone you beat lets some out, hot shots most of all.', 'Beat them to keep the soup down.'],
        chart: ['They stay as stars', 'Fly from star to star, and back to the first. What you have drawn comes alive.', 'Join stars. The drawing comes alive.'],
        dots: ['Join the dots', 'No shooting here. Fly to the stars in order, and mind the paper.', 'Fly to the stars in order.'],
        poles: ['Plus and minus', 'Your own sign turns bullets away, the other one draws them in. Change close by, and they fly back. Press Shift, or the color button.', 'Change color to throw them back.'],
        prizes: ['No guns inside', 'Yours is kept at the door. Let them come, then change color.', 'Let them come, then change color.']
    };

    const STAGES = [
        /* A kitchen with a temperature. */
        {id: 'k2a-1', world: 'k2a', kind: 'formation', name: 'Mise en Place', intensity: .4, rules: {heat: true}, dives: 1.2, fire: 1.2, next: 'k2a-2',
            grid: ['.h.kk.h.', 'w.wccw.w', 'gsg..gsg', '.gg..gg.'], entries: [e(['simmer', '~simmer'], 8, .2, 1.5), e('stir', 8, .2, 1.5), e('~stir', 8, .2, 1.5), e(['side', '~side'], 8, .2)]},
        {id: 'k2a-2', world: 'k2a', kind: 'scroll', name: 'The Soup Rises', intensity: .6, rules: {heat: true, soup: true}, fire: .9, speed: 54, next: 'k2a-3',
            waves: [w(0, 'wing', 'stir', 7, .3), w(3, 'drifter', '~stir', 7, .3), w(5.5, 'splitter', 'weave', 5, .5), w(8, 'heavy', 'cross', 3, .9), w(10.5, 'wing', 'simmer', 7, .26), w(12.5, 'rock', null, 3, .9, {xs: [50, 130, 90]}), w(14, 'courier', 'slide', 2, .8), w(15.5, 'splitter', '~weave', 6, .4), w(18, 'drifter', '~simmer', 8, .26), w(20.5, 'heavy', '~cross', 3, .9), w(23, 'wing', 'arch', 8, .22), w(24.6, 'wing', '~arch', 8, .22)]},
        {id: 'k2a-3', world: 'k2a', kind: 'dance', name: 'Hot Plates', intensity: .55, rules: {heat: true}, next: 'k2a-B',
            waves: [w(0, 'dancer', 'stir', 8, .26), w(6, 'dancer', 'simmer', 4, .3), w(6, 'dancer', '~simmer', 4, .3), w(12, 'dancer', 'petals', 8, .26), w(18, 'dancer', '~stir', 8, .26), w(24, 'dancer', 'eight', 4, .3), w(24, 'dancer', '~eight', 4, .3)]},
        {id: 'k2a-B', world: 'k2a', kind: 'boss', boss: 'k2a', name: 'Boss', intensity: .9, rules: {heat: true}, next: 'k2b-1'},

        /* A chart of the night, cut out of paper and pinned up again. */
        {id: 'k2b-1', world: 'k2b', kind: 'formation', name: 'Cut Here', intensity: .45, rules: {chart: true}, dives: 1.2, fire: 1.2, next: 'k2b-2',
            grid: ['..hkkh..', '.w.cc.w.', 'ggs..sgg', '.gg..gg.'], entries: [e(['crease', '~crease'], 8, .24), e('zigzag', 8, .5), e('~zigzag', 8, .5), e(['side', '~side'])]},
        {id: 'k2b-2', world: 'k2b', kind: 'scroll', name: 'Dot to Dot', intensity: .3, rules: {dots: true}, speed: 40, next: 'k2b-3', waves: []},
        {id: 'k2b-3', world: 'k2b', kind: 'scroll', name: 'Along the Dotted Line', intensity: .65, rules: {chart: true}, fire: 1.15, speed: 62, next: 'k2b-B',
            waves: [w(0, 'wing', 'zigzag', 7, .42), w(2.6, 'splitter', 'weave', 5, .45), w(5, 'drifter', '~zigzag', 7, .42), w(7.5, 'heavy', 'cross', 3, .9), w(9.5, 'wing', 'crease', 6, .3), w(9.5, 'wing', '~crease', 6, .3), w(12.5, 'rock', null, 3, .9, {xs: [40, 140, 90]}), w(14, 'courier', 'slide', 2, .8), w(15.5, 'splitter', '~weave', 6, .4), w(18, 'heavy', '~cross', 3, .9), w(20.5, 'drifter', 'zigzag', 7, .42), w(23, 'wing', 'arch', 7, .42), w(26.4, 'wing', '~arch', 7, .42)]},
        {id: 'k2b-B', world: 'k2b', kind: 'boss', boss: 'k2b', name: 'Boss', intensity: .85, rules: {chart: true}, next: 'k2c-1'},

        /* A fair in iron filings. */
        {id: 'k2c-1', world: 'k2c', kind: 'formation', name: 'Admit Two', intensity: .45, rules: {poles: true}, dives: 1.2, fire: 1.5, next: 'k2c-2',
            grid: ['h.kcck.h', '.ww..ww.', 'g.gssg.g', 'gg....gg'], entries: [e(['ferris', '~ferris']), e('coaster', 8, .3), e('~coaster', 8, .3), e(['side', '~side'])]},
        {id: 'k2c-2', world: 'k2c', kind: 'scroll', name: 'Bumper Cars', intensity: .6, rules: {poles: true}, fire: 1.4, speed: 64, next: 'k2c-3',
            waves: [w(0, 'drifter', 'coaster', 7, .3), w(2.6, 'heavy', 'bumps', 3, .8), w(5, 'splitter', '~weave', 5, .45), w(7.5, 'wing', 'ferris', 7, .28), w(10, 'heavy', '~bumps', 4, .7), w(12.5, 'rock', null, 3, .9, {xs: [90, 34, 146]}), w(14, 'courier', 'slide', 2, .8), w(15.5, 'drifter', '~coaster', 8, .26), w(18, 'heavy', 'bumps', 3, .7), w(18.6, 'splitter', '~cross', 4, .6), w(21, 'wing', '~wheel', 8, .24), w(24, 'drifter', 'arch', 8, .22)]},
        {id: 'k2c-3', world: 'k2c', kind: 'scroll', name: 'No Prizes', intensity: .5, rules: {poles: true, prizes: true}, fire: 2.4, speed: 50, next: 'k2c-B',
            waves: [w(0, 'grunt', 'bumps', 4, .7), w(4, 'wing', 'coaster', 5, .5), w(8, 'heavy', '~bumps', 3, .9), w(12, 'splitter', 'weave', 4, .7), w(16, 'grunt', '~bumps', 5, .6), w(20, 'heavy', 'cross', 3, .9), w(24, 'wing', '~coaster', 6, .45), w(28, 'grunt', 'bumps', 6, .5)]},
        {id: 'k2c-B', world: 'k2c', kind: 'boss', boss: 'k2c', name: 'Boss', intensity: .9, rules: {poles: true}, next: null}
    ];

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps)), {sin, cos, PI} = Math;
    const PATHS = {
        /* Twice round the pot with a wooden spoon, slower towards the middle. */
        stir: [[-14, 90], ...curve(0, 1, 44, k => [90 - (74 - 34 * k) * cos(k * PI * 4), 92 - (44 - 20 * k) * sin(k * PI * 4)]), [84, 60], [92, -16]],
        /* Along the folds of a paper strip, and along its edge. */
        zigzag: [[-14, 40], [30, 92], [62, 44], [96, 104], [128, 50], [156, 116], [196, 78]],
        crease: [[40, -14], [40, 70], [44, 78], [120, 78], [126, 84], [126, 122], [120, 128], [30, 128], [22, 122], [-14, 60]],
        /* Once round the big wheel, a ride with two hills, and somebody who only ever turns when they hit the wall. */
        ferris: [[-14, 60], ...curve(0, 1, 30, k => [90 - 62 * cos(k * PI * 2), 82 + 46 * sin(k * PI * 2)]), [60, 30], [96, -16]],
        wheel: [[-14, 60], [14, 84], ...curve(PI, PI * 5.5, 64, a => [90 + 60 * cos(a), 100 + 52 * sin(a)]), [90, 20], [90, -16]],
        coaster: curve(0, 1, 50, k => [-14 + 208 * k, 78 + 44 * sin(k * PI * 5) * (1 - k * .5)]),
        bumps: [[90, -14], [40, 40], [12, 64], [60, 84], [168, 50], [120, 96], [12, 112], [70, 128], [168, 92], [194, 60]],
        /* Bubbles in a pan: up and down in small arcs, along the shelf. */
        simmer: curve(0, 1, 60, k => [-14 + 208 * k, 104 - 50 * Math.abs(sin(k * PI * 4)) - 18 * k])
    };

    /* What nobody has to know before the world begins is in the other files. */
    const WORLDS = [
        {id: 'k2a', name: 'The Fever Kitchen', line: 'It has been on since Tuesday.', bpm: 104, veil: 'rgba(20, 8, 14, .3)', palette: {primary: '#b04a28', secondary: '#2c6a72', hues: ['#c8f4ff', '#ffc85a'], bullet: '#ff6a3c', dark: '#140a10'}},
        {id: 'k2b', name: 'The Paper Zodiac', line: 'Somebody cut out the night and kept the pieces.', bpm: 92, veil: 'rgba(8, 9, 28, .3)', palette: {primary: '#2c3c94', secondary: '#c49a4c', hues: ['#fff2c4', '#8fe4ff'], bullet: '#ff6478', dark: '#0a0c1c'}},
        {id: 'k2c', name: 'Opposites Fair', line: 'Every way in is the way out.', bpm: 118, veil: 'rgba(14, 8, 24, .3)', palette: {primary: '#9c3454', secondary: '#3464a8', hues: ['#ffb4a0', '#94d4ff'], bullet: '#ff5c60', dark: '#120a1a'}}
    ];
    const BOSSES = {k2a: 'Grandmother’s Good Pot', k2b: 'The Thirteenth Sign', k2c: 'The Main Attraction'};
    const LINES = {
        'k2a-1': 'Lovely. I counted eleven of you.', 'k2a-2': 'There was enough for everyone twice.', 'k2a-3': 'You ate that so nicely. Did you?', 'k2a-B': 'It is gone. I put it on again.',
        'k2b-1': 'Twelve signs. I cut out thirteen.', 'k2b-2': 'The last one looked just like you.', 'k2b-3': 'Which side is the front of you?', 'k2b-B': 'I will glue you back. I always do.',
        'k2c-1': 'Goodbye. Have you just arrived?', 'k2c-2': 'We went twice. You were too small.', 'k2c-3': 'You won the goldfish. It won you.', 'k2c-B': 'They made up. I miss the shouting.'
    };
    /* Who holds a fighter, as in shooter-squad.js. */
    const CARGO = {'k2a-1': 'crab', 'k2b-1': 'star', 'k2c-1': 'bell'};
    /* Who throws what, as in shooter-attacks.js. */
    const OWN = {
        k2a: {late: true, often: .4, grunt: 'oil', wing: 'shy', heavy: 'dough', captor: 'dough', courier: 'bubble', splitter: 'toast', drifter: 'oil'},
        k2b: {late: true, often: .4, grunt: 'glider', wing: 'snips', heavy: 'phase', captor: 'phase', courier: 'glider', splitter: 'glider', drifter: 'snips'},
        k2c: {late: true, often: .4, grunt: 'waltz', wing: 'waltz', heavy: 'lode', captor: 'wheel', courier: 'wheel', splitter: 'waltz', drifter: 'waltz'}
    };
    const KINDS = ['oil', 'dough', 'toast', 'glider', 'snips', 'phase', 'waltz', 'wheel', 'lode'];
    return {STAGES, RULES, PATHS, WORLDS, BOSSES, LINES, CARGO, OWN, KINDS};
});

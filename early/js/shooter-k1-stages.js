/*
 * The worlds of pack K1. Pure data, joined to the journey by shooter-dream-stages.js. What the rules do is in shooter-k1-rules.js.
 * The ids never show: the number a player sees comes from the place in the list.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK1Stages = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    const RULES = {
        water: ['You are under water', 'Shots slow down and drift up. A bubble keeps what flies into it, and bursts with all of it on whoever it meets. Shove it.', 'Fill the bubbles. Shove them.'],
        yarn: ['It all hangs on one thread', 'In the middle they hold out. Shoot the one with the loose end, then keep flying: you are pulling.', 'Shoot the loose end, then fly.'],
        fold: ['The page folds in front of you', 'Two dotted creases follow you. When it shuts, what lies between them is pressed flat, and what is above comes out below.', 'Get them between the creases.']
    };

    const STAGES = [
        /* The Deep End: a municipal pool at night. */
        {id: 'k1a-1', world: 'k1a', kind: 'formation', name: 'No Diving', intensity: .35, rules: {water: {}}, dives: 1.2, fire: 1.2, next: 'k1a-2',
            grid: ['..kcck..', '.hwwwwh.', 'gg.ss.gg', '.gg..gg.'], entries: [e(['lengths', '~lengths']), e('swoop'), e('~swoop'), e(['side', '~side'])]},
        {id: 'k1a-2', world: 'k1a', kind: 'scroll', name: 'Somebody Pulled the Plug', intensity: .6, rules: {water: {drain: true}}, fire: 1.25, speed: 58, next: 'k1a-3',
            waves: [w(0, 'drifter', 'lengths', 7, .36), w(3.4, 'wing', '~lengths', 7, .3), w(6.5, 'splitter', 'weave', 5, .5), w(9, 'rock', null, 4, .6, {xs: [40, 130, 80, 150]}), w(11.5, 'heavy', 'cross', 3, .9), w(14.5, 'courier', 'slide', 2, .8), w(16, 'wing', 'plunge', 7, .28), w(18.5, 'heavy', '~lengths', 3, 1), w(22, 'drifter', '~weave', 7, .32), w(25, 'splitter', 'lengths', 5, .46), w(27, 'wing', '~plunge', 7, .26)]},
        {id: 'k1a-3', world: 'k1a', kind: 'dance', name: 'Synchronized', intensity: .5, rules: {water: {every: .85}}, next: 'k1a-B',
            waves: [w(0, 'dancer', 'lengths', 4, .4), w(0, 'dancer', '~lengths', 4, .4), w(7, 'dancer', 'halo', 8, .28), w(13.4, 'dancer', 'eight', 4, .34), w(13.4, 'dancer', '~eight', 4, .34), w(20, 'dancer', 'petals', 8, .28)]},
        {id: 'k1a-B', world: 'k1a', kind: 'boss', boss: 'bk1a', name: 'Boss', intensity: .85, rules: {water: {every: 1}}, next: 'k1b-1'},

        /* Loose Ends: a knitted sky, and somebody is still knitting. */
        {id: 'k1b-1', world: 'k1b', kind: 'formation', name: 'Cast On', intensity: .35, rules: {yarn: {per: 7}}, dives: 1.1, fire: 1.05, squads: 2, next: 'k1b-2',
            grid: ['..khhk..', 'wwwccwww', 'gggssggg'], entries: [e('garter', 7, .38), e('~garter', 7, .38), e(['swoop', '~swoop'], 8, .48)]},
        {id: 'k1b-2', world: 'k1b', kind: 'scroll', name: 'One Long Scarf', intensity: .6, rules: {yarn: {per: 11, pull: 15, tough: 5}}, fire: .42, speed: 58, next: 'k1b-3',
            waves: [w(0, 'drifter', 'purl', 44, .17), w(12, 'rock', null, 3, 1.4, {xs: [30, 150, 90]}), w(15, 'wing', 'garter', 7, .22), w(18.5, 'splitter', '~garter', 7, .24), w(21, 'drifter', '~purl', 44, .17)]},
        {id: 'k1b-3', world: 'k1b', kind: 'dance', name: 'Nobody\'s Sweaters', intensity: .5, rules: {yarn: {per: 8, pull: 11, tough: 2}}, next: 'k1b-B',
            waves: [w(0, 'dancer', 'garter', 8, .2), w(6.6, 'dancer', 'eight', 8, .26), w(13.2, 'dancer', '~garter', 8, .2), w(19.8, 'dancer', 'halo', 8, .26)]},
        {id: 'k1b-B', world: 'k1b', kind: 'boss', boss: 'bk1b', name: 'Boss', intensity: .85, rules: {}, next: 'k1c-1'},

        /* Paper Weather: the weather map of a country that looks like somebody asleep. */
        {id: 'k1c-1', world: 'k1c', kind: 'formation', name: 'Scattered Showers', intensity: .35, rules: {fold: {first: 5}}, dives: 1.4, fire: 1.2, next: 'k1c-2',
            grid: ['.kc..ck.', 'hwwwwwwh', 'gg.ss.gg', '.gg..gg.'], entries: [e(['fold', '~fold']), e('gust'), e('~gust'), e(['side', '~side'])]},
        {id: 'k1c-2', world: 'k1c', kind: 'scroll', name: 'Front Moving In', intensity: .6, rules: {fold: {first: 6, every: 7}}, fire: 1.25, speed: 60, next: 'k1c-3',
            waves: [w(0, 'wing', 'gust', 7, .28), w(3, 'grunt', '~weave', 7, .3), w(6, 'drifter', '~gust', 7, .28), w(9, 'heavy', 'cross', 4, .8), w(12.5, 'splitter', 'gust', 6, .4), w(15.5, 'rock', null, 4, .6, {xs: [30, 150, 70, 110]}), w(18, 'courier', 'slide', 2, .8), w(20, 'grunt', 'gust', 8, .26), w(23, 'heavy', '~cross', 4, .8), w(26.5, 'drifter', 'plunge', 7, .26), w(26.5, 'wing', '~plunge', 7, .26)]},
        {id: 'k1c-3', world: 'k1c', kind: 'dance', name: 'Pressed Flowers', intensity: .5, rules: {fold: {first: 3.4, every: 3.2, lasts: 1.1, tall: 60}}, next: 'k1c-B',
            waves: [w(0, 'dancer', 'garland', 8, .24), w(6.6, 'dancer', '~garland', 8, .24), w(13.2, 'dancer', 'eight', 8, .26), w(19.8, 'dancer', 'garland', 4, .34), w(19.8, 'dancer', '~garland', 4, .34)]},
        {id: 'k1c-B', world: 'k1c', kind: 'boss', boss: 'bk1c', name: 'Boss', intensity: .85, rules: {fold: {first: 6, every: 6, lasts: 1.3}}, next: '10-1'}
    ];

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps)), {sin, cos, PI} = Math;
    const PATHS = {
        /* Up and down the lanes, with a turn at each end. */
        lengths: [[-14, 44], ...curve(0, 1, 12, k => [10 + 150 * k, 44 + 3 * sin(k * 20)]), [170, 58], [162, 74], ...curve(1, 0, 12, k => [14 + 146 * k, 80 + 3 * sin(k * 20)]), [10, 96], [20, 112], ...curve(0, 1, 12, k => [24 + 140 * k, 118 + 3 * sin(k * 20)]), [194, 116]],
        /* Rows, one below the other, joined at the ends by a loop: what a needle does. */
        purl: [[-14, 30], ...[0, 1, 2, 3, 4].flatMap(r => curve(0, 1, 14, k => { const x = r % 2 ? 1 - k : k; return [16 + 148 * x, 30 + r * 21 + 21 * Math.max(0, k - .9) * 5 + 4 * sin(k * 30)]; })), [178, 150], [196, 164]],
        garter: [[60, -14], ...curve(0, 1, 40, k => [90 - 74 * cos(k * PI * 4) * (1 - k * .2), 14 + 122 * k + 9 * sin(k * PI * 8)]), [70, 120], [30, 96], [-14, 88]],
        /* An arrow of wind on a map: a long bow, a curl, and away. */
        gust: [[-14, 60], ...curve(0, 1, 16, k => [4 + 130 * k, 60 + 46 * sin(k * PI)]), ...curve(.05, 1, 19, k => [134 + 26 * sin(k * PI * 2), 60 + 26 * (1 - cos(k * PI * 2))]), [150, 44], [194, 30]],
        /* Folded paper has corners. */
        garland: [[-14, 60], ...Array.from({length: 9}, (_, i) => [12 + i * 19.5, i & 1 ? 138 : 74]), [150, 40], [90, 34], [30, 40], [-14, 60]]
    };

    /* What the voice says after each stage (shooter-voice.js). */
    const LINES = {
        'k1a-1': 'Do not run. I was told not to run.', 'k1a-2': 'Somebody let the water', 'k1a-3': 'You held it so long. Hold', 'k1a-B': 'Everyone is out. I counted the legs.',
        'k1b-1': 'You have something on your sleeve.', 'k1b-2': 'It was warm. It was one of us.', 'k1b-3': 'I had an arm for each of these.', 'k1b-B': 'I will just start again. Hold still.',
        'k1c-1': 'Tomorrow: you, with sunny spells.', 'k1c-2': 'I folded it so we would be closer.', 'k1c-3': 'They keep better when they are flat.', 'k1c-B': 'Was that the sun? I only ever hear it.'
    };
    /* Who hangs from the first captor (shooter-squad.js). */
    const CARGO = {'k1a-1': 'crab', 'k1b-1': 'moth', 'k1c-1': 'book'};

    const WORLDS = [
        {id: 'k1a', seed: 31, name: 'The Deep End', line: 'Please shower first. Please come up again.', bpm: 84, veil: 'rgba(2, 10, 22, .3)', palette: {primary: '#14607c', secondary: '#a04a3c', hues: ['#a8fbff', '#ffd08a'], bullet: '#ff6a5a', dark: '#03101c'}},
        {id: 'k1b', seed: 47, name: 'Loose Ends', line: 'Somebody is still knitting. They have not looked up.', bpm: 98, veil: 'rgba(10, 6, 26, .48)', palette: {primary: '#28306c', secondary: '#8c2438', hues: ['#ffe9b8', '#9fe8d8'], bullet: '#ff5a78', dark: '#0a0820'}},
        {id: 'k1c', seed: 59, name: 'Paper Weather', line: 'Mild in the west. In the east, you.', bpm: 90, veil: 'rgba(6, 8, 22, .24)', palette: {primary: '#1c4470', secondary: '#7c4c30', hues: ['#fff0b0', '#a8e0ff'], bullet: '#ff6c58', dark: '#060a18'}}
    ];
    const BOSSES = {bk1a: 'The Lifeguard', bk1b: 'Somebody\'s Sweater', bk1c: 'The Weather House'};

    return {STAGES, RULES, PATHS, LINES, CARGO, WORLDS, BOSSES};
});

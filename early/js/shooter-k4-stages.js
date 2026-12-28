/*
 * Four worlds of the middle of the journey: Moss Cathedral, Rush Hour, Small Talk, The Lamp Under the Stairs. Pure data: stages, rules in
 * words, paths, and what has to be known about a world before its files are there. Those come with js/shooter-packs.js, shortly before they are needed.
 * What the rules do is in shooter-k4-rules.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK4Stages = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    const RULES = {
        bloom: ['What you leave alone grows', 'Some of their shots take root in the air. A bud still hurts. Brush past an open flower, and a bee flies out and stings the nearest of them.', 'Brush past the flowers.'],
        trains: ['Mind the trains', 'The front of a train hits hard, the roof stops every shot. Fly onto the roof from above or below, and it carries you: nothing can reach you, and you fire twice as fast.', 'Ride on the roofs.'],
        talk: ['They would like to talk', 'A speech bubble stops your shots. Under it hang the answers: shoot the polite one, and the speaker goes home happy, with everybody who was listening. A rude answer, or none, is not taken well.', 'Shoot the polite answer.'],
        lamp: ['One lamp, and it swings', 'Only what stands in its light can be hit, and that is true for you as well. Shoot the bulb to push it. Do not stay in the dark for long: something else lives there.', 'Hit only what is lit.'],
        hush: ['No shooting in here', 'Only the bees may sting. Gather flowers, before they go to seed.', 'Only the bees may sting.']
    };

    const STAGES = [
        /* a. A cathedral that has gone to forest. Shots take root, and the flowers are full of bees. */
        {id: 'k4a-1', world: 'k4a', kind: 'formation', name: 'Early Service', intensity: .35, rules: {bloom: true}, dives: 1.1, fire: 1.7,
            grid: ['..k..k..', '.hwccwh.', 'gg.ww.gg', '.gsggsg.'], entries: [e(['aisle', '~aisle']), e(['coil', '~coil']), e(['side', '~side']), e(['fall', '~fall'], 6)]},
        {id: 'k4a-2', world: 'k4a', kind: 'scroll', name: 'The Long Grass', intensity: .55, rules: {bloom: {rain: .62}, hush: true}, fire: 1.5, speed: 48,
            waves: [w(1.5, 'drifter', 'nave', 5, .6), w(6, 'wing', '~nave', 6, .5), w(10, 'heavy', 'cross', 2, 1.4), w(12.5, 'splitter', 'nave', 4, .7), w(16, 'courier', 'nave', 2, 1), w(18, 'wing', 'weave', 6, .44), w(21.5, 'heavy', '~cross', 2, 1.4), w(24, 'drifter', '~nave', 6, .5), w(27, 'splitter', '~weave', 4, .6)]},
        {id: 'k4a-3', world: 'k4a', kind: 'dance', name: 'Procession', intensity: .5, rules: {bloom: true},
            waves: [w(0, 'dancer', 'aisle', 4, .34), w(0, 'dancer', '~aisle', 4, .34), w(6.2, 'dancer', 'halo', 8, .26), w(12.4, 'dancer', 'petals', 8, .26), w(18.6, 'dancer', 'aisle', 4, .3), w(18.6, 'dancer', '~aisle', 4, .3), w(24.8, 'dancer', 'rose', 8, .26)]},
        {id: 'k4a-B', world: 'k4a', kind: 'boss', boss: 'verger', name: 'Boss', intensity: .85, rules: {bloom: true}},
        /* b. A station at night. Trains cross the field; whoever rides is safe, and on time. */
        {id: 'k4b-1', world: 'k4b', kind: 'formation', name: 'Mind the Gap', intensity: .4, rules: {trains: {every: 3.6, speed: 74}}, dives: 1.2, fire: 1.5,
            grid: ['.hk..kh.', 'wwccccww', '.gg..gg.', 'sggggggs'], entries: [e(['side'], 8, .4), e(['~platform'], 8, .5), e(['fall'], 6, .4), e(['~side'], 8, .4)]},
        {id: 'k4b-2', world: 'k4b', kind: 'scroll', name: 'Against the Flow', intensity: .6, rules: {trains: {every: 2.3, speed: 104, want: 74}}, fire: 1.4, speed: 60,
            waves: [w(1.5, 'wing', 'platform', 6, .4), w(5.6, 'drifter', '~platform', 6, .4), w(8.5, 'heavy', 'cross', 2, 1.4), w(11, 'splitter', 'weave', 4, .6), w(14, 'courier', '~weave', 2, 1), w(16, 'drifter', 'platform', 5, .4), w(16.8, 'wing', '~platform', 5, .4), w(20.5, 'heavy', '~cross', 3, 1.1), w(24, 'splitter', 'nave', 4, .5), w(27, 'wing', 'weave', 8, .34)]},
        {id: 'k4b-3', world: 'k4b', kind: 'dance', name: 'Sleeping Car', intensity: .5, rules: {trains: {every: 7, speed: 66, lanes: [2, 1], sleeper: true, pace: 80}},
            waves: [w(0, 'dancer', 'car2', 6, .42), w(5, 'dancer', '~car1', 6, .42), w(10, 'dancer', 'car3', 5, .42), w(12, 'dancer', '~car1', 5, .42), w(17, 'dancer', '~car2', 7, .4), w(22.4, 'dancer', 'car1', 5, .42), w(24.4, 'dancer', '~car3', 5, .42)]},
        {id: 'k4b-B', world: 'k4b', kind: 'boss', boss: 'stationmaster', name: 'Boss', intensity: .85, rules: {trains: {every: 3.7, speed: 72, lanes: [1, 2], want: 100}}},
        /* c. One street, one house, many times. Somebody says something, and expects an answer. */
        {id: 'k4c-1', world: 'k4c', kind: 'formation', name: 'Over the Fence', intensity: .35, rules: {talk: {marks: true}}, dives: 1.3, fire: 1.8,
            grid: ['.k.hh.k.', 'gcwwwwcg', 'g.gssg.g', '.gggggg.'], entries: [e(['coil', '~coil'], 8, .55), e(['side', '~side'], 8, .42), e(['platform', '~platform'], 8, .42), e(['fall', '~fall'], 6, .42)]},
        {id: 'k4c-2', world: 'k4c', kind: 'scroll', name: 'How Is Your Mother', intensity: .5, rules: {talk: {alone: true}}, fire: 1.6, speed: 14,
            waves: [w(6, 'drifter', 'nave', 3, .9), w(13, 'wing', '~platform', 4, .6), w(20, 'splitter', '~nave', 2, .9), w(27, 'drifter', 'platform', 4, .6)]},
        {id: 'k4c-3', world: 'k4c', kind: 'dance', name: 'Everyone Waves', intensity: .5, rules: {talk: {}},
            waves: [w(0, 'dancer', 'wave', 8, .3), w(6.4, 'dancer', '~wave', 8, .3), w(12.8, 'dancer', 'halo', 8, .26), w(19.2, 'dancer', 'wave', 5, .34), w(19.2, 'dancer', '~wave', 5, .34)]},
        {id: 'k4c-B', world: 'k4c', kind: 'boss', boss: 'neighbor', name: 'Boss', intensity: .8, rules: {talk: {}}},
        /* d. The cupboard under the stairs. It goes back further than the house does. */
        {id: 'k4d-1', world: 'k4d', kind: 'formation', name: 'Who Is There', intensity: .4, rules: {lamp: {}}, dives: 1.2, fire: 1.4,
            grid: ['..hkkh..', '.wwccww.', '.gsggsg.', '..gggg..'], entries: [e(['fall', '~fall'], 8, .4), e(['creep', '~creep'], 8, .4), e(['coil', '~coil'], 8, .4), e(['side', '~side'], 6, .3)]},
        {id: 'k4d-2', world: 'k4d', kind: 'scroll', name: 'Looking for the Fuse', intensity: .6, rules: {lamp: {boxes: true, wide: .54}}, fire: 1.3, speed: 52,
            waves: [w(1, 'rock', '', 9, 3.4, {xs: [50, 124, 86, 150, 34, 104]}), w(2, 'drifter', 'nave', 5, .5), w(6.5, 'wing', '~creep', 6, .4), w(10.5, 'heavy', 'cross', 2, 1.4), w(13.5, 'splitter', '~nave', 4, .6), w(17, 'courier', 'creep', 2, 1), w(19.5, 'drifter', '~weave', 6, .44), w(23.5, 'heavy', '~cross', 2, 1.4), w(27, 'wing', 'weave', 7, .36)]},
        {id: 'k4d-3', world: 'k4d', kind: 'dance', name: 'Hide and Seek', intensity: .5, rules: {lamp: {wide: .7, pace: 82}},
            waves: [w(0, 'dancer', 'halo', 8, .42), w(7.4, 'dancer', 'coil', 8, .5), w(14.6, 'dancer', 'petals', 8, .42), w(22, 'dancer', '~creep', 8, .5), w(29.6, 'dancer', 'rose', 8, .42)]},
        {id: 'k4d-B', world: 'k4d', kind: 'boss', boss: 'coats', name: 'Boss', intensity: .85, rules: {lamp: {wide: .46}}}
    ];
    STAGES.forEach((stage, i) => { stage.next = STAGES[i + 1]?.id || '13-1'; });

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps)), {sin, cos, PI} = Math;
    const PATHS = {
        /* Down the side, along the altar rail, and back up the middle, two and two. */
        aisle: [[24, -14], [22, 60], [26, 118], [52, 136], [76, 116], [80, 70], [78, 40], [56, 30], [40, 60], [44, 110], [24, 170], [-14, 190]],
        /* In at the side, along the platform, and down the stairs. */
        platform: [[-14, 60], [40, 52], [100, 54], [150, 62], [158, 88], [130, 104], [70, 100], [30, 108], [24, 140], [60, 160], [120, 156], [196, 170]],
        /* From behind a coat, across to the next one, and to the next. */
        creep: [[-14, 44], [26, 48], [50, 78], [40, 104], [66, 116], [92, 92], [84, 60], [112, 44], [140, 64], [132, 100], [156, 118], [196, 108]],
        /* Up and down over the hedges, and a turn in the middle. */
        wave: curve(-14, 194, 40, x => [x, 66 + 22 * sin(x / 15)]),
        car1: [[-16, 58], [196, 58]], car2: [[-16, 88], [196, 88]], car3: [[-16, 118], [196, 118]],
        nave: curve(-14, 200, 26, y => [44 + 18 * sin(y / 22), y])
    };

    const WORLDS = [
        {id: 'k4a', seed: 41, name: 'Moss Cathedral', line: 'Nobody has swept here since the singing.', bpm: 84, veil: 'rgba(6, 14, 12, .28)', palette: {primary: '#2f6a3a', secondary: '#8a5a24', hues: ['#fff2a8', '#a8f0ff'], bullet: '#ff7a5c', dark: '#06120c'}},
        {id: 'k4b', seed: 42, name: 'Rush Hour', line: 'The 4:44 is running four years late.', bpm: 132, veil: 'rgba(10, 12, 28, .42)', palette: {primary: '#24407c', secondary: '#c8862c', hues: ['#ffe9a0', '#a0e4ff'], bullet: '#ff6a78', dark: '#080c1c'}},
        {id: 'k4c', seed: 43, name: 'Small Talk', line: 'Lovely weather we are having. We are having it again.', bpm: 110, veil: 'rgba(24, 14, 32, .28)', palette: {primary: '#7a4a8c', secondary: '#4a9080', hues: ['#c8ffd8', '#ffe0a8'], bullet: '#ff8aa8', dark: '#140c1e'}},
        {id: 'k4d', seed: 44, name: 'The Lamp Under the Stairs', line: 'You left it on for something.', bpm: 72, veil: 'rgba(8, 6, 14, .28)', palette: {primary: '#6a4a24', secondary: '#1c2448', hues: ['#ffe9a8', '#b8d8ff'], bullet: '#ff7a5a', dark: '#07060f'}}
    ];
    /* The names stand on the map before the bosses are there. */
    const BOSSES = {verger: 'The Verger', stationmaster: 'The Stationmaster', neighbor: 'The House Next Door', coats: 'The Coats'};

    return {STAGES, RULES, PATHS, WORLDS, BOSSES};
});

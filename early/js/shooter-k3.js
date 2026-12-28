/*
 * Three more worlds of Kaleidovoid: The Zoo, Closed (k3a), Wet Paint (k3b) and Sideways (k3c). This file is small and comes with
 * the game: the stages and the words. The rest (rules, boss, creatures, sky) stands in two files a
 * world, which shooter-packs.js fetches while the world before is played.
 *
 *   join(fn)            fn(part, id) for every world that is there, now and later: how the other files take in its creatures, sky and boss
 *   play(g, tools)      the rules of these worlds, called by shooter-core.js at the places named below
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) {
        const k3 = module.exports = make();
        k3.add('k3a', require('./shooter-k3-zoo-art.js')); k3.add('k3a', require('./shooter-k3-zoo.js'));
        k3.add('k3b', require('./shooter-k3-paint-art.js')); k3.add('k3b', require('./shooter-k3-paint.js'));
        k3.add('k3c', require('./shooter-k3-side-art.js')); k3.add('k3c', require('./shooter-k3-side.js'));
    } else root.ShooterK3 = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});

    const RULES = {
        cage: ['You are on show', 'The bars stop shots, theirs and yours. Fly against the side to roll the cage. Eat what they throw.', 'The bars stop shots.'],
        door: ['The door is open', 'You may leave. Outside there are more treats, and no roof.', 'The door is open.'],
        paint: ['Wet paint', 'Shots leave paint. Paint stops shots. Yours scrape it off, theirs make it thicker.', 'Paint stops shots.'],
        turn: ['Lie down', 'The picture turns. Your keys stay true. What is loose slides down.', 'The picture turns.'],
        tip: ['Pick a side', 'Stay in a lit corner, and the picture turns. What is loose slides down.', 'Corners turn the picture.']
    };

    const STAGES = [
        /* The Zoo, Closed. The ship is in the cage, and the animals have come to look. */
        {id: 'k3a-1', world: 'k3a', kind: 'formation', name: 'Do Not Tap', intensity: .35, rules: {cage: {w: 112, narrow: 16, roll: 9, treats: 2.4}}, dives: 1.1, fire: 1.5, next: 'k3a-2',
            grid: ['..k..k..', '.whcchw.', 'gwggggwg', '.gs..sg.'], entries: [e(['queue', '~queue'], 10, .2), e('swoop'), e('~swoop'), e(['side', '~side'])]},
        {id: 'k3a-2', world: 'k3a', kind: 'scroll', name: 'The Door Is Open', intensity: .55, rules: {door: {w: 62, roam: 50, treats: 2}}, fire: 2, speed: 58, next: 'k3a-3',
            waves: [w(0, 'drifter', 'weave', 6, .36), w(2.6, 'wing', 'cross', 6, .28), w(5.4, 'rock', null, 3, .7, {xs: [50, 130, 90]}), w(8, 'wing', '~cross', 7, .26), w(10.4, 'heavy', 'queue', 3, .9), w(13.6, 'splitter', '~weave', 5, .44), w(16.4, 'courier', 'slide', 2, .8), w(17.6, 'wing', 'hook', 7, .26), w(20, 'rock', null, 4, .5, {xs: [30, 150, 70, 110]}), w(22, 'heavy', '~queue', 3, .8), w(24.6, 'drifter', 'plunge', 5, .5), w(26, 'splitter', '~plunge', 3, .6)]},
        {id: 'k3a-3', world: 'k3a', kind: 'dance', name: 'The Two O\'Clock Show', intensity: .5, rules: {cage: {w: 104, narrow: 14, roll: 20, treats: 3}}, next: 'k3a-B',
            waves: [w(0, 'dancer', 'queue', 8, .3), w(6.6, 'dancer', 'halo', 8, .28), w(13, 'dancer', 'eight', 4, .32), w(13, 'dancer', '~eight', 4, .32), w(19.6, 'dancer', 'petals', 8, .28), w(26, 'dancer', '~queue', 8, .3)]},
        {id: 'k3a-B', world: 'k3a', kind: 'boss', boss: 'k3a', name: 'Boss', intensity: .9, rules: {cage: {w: 104, narrow: 8, roll: 5, treats: 5}}, next: 'k3b-1'},

        /* Wet Paint. Everything that is shot leaves a stain, and every stain is a wall. */
        {id: 'k3b-1', world: 'k3b', kind: 'formation', name: 'Do Not Lean', intensity: .4, rules: {paint: {}}, dives: 1.15, fire: 1.4, next: 'k3b-2',
            grid: ['...kk...', '.hw..wh.', 'gggccggg', 'ws.gg.sw'], entries: [e('stroke', 8, .24, 1.6), e('~stroke', 8, .24, 1.4), e(['dab', '~dab'], 10, .34, 1), e(['side', '~side'], 8, .24)]},
        {id: 'k3b-2', world: 'k3b', kind: 'scroll', name: 'Second Coat', intensity: .6, rules: {paint: {coat: 21}}, fire: 3.6, speed: 40, next: 'k3b-3',
            waves: [w(.4, 'wing', 'cross', 6, .32), w(3.2, 'drifter', 'stroke', 7, .34), w(6.4, 'heavy', 'dab', 3, .9), w(9.4, 'wing', '~hook', 7, .3), w(12, 'splitter', 'weave', 5, .44), w(14.6, 'courier', 'slide', 2, .8), w(15.8, 'rock', null, 3, .8, {xs: [40, 140, 90]}), w(18.4, 'heavy', '~hook', 2, 1.2), w(21, 'drifter', '~stroke', 5, .55), w(24.6, 'wing', 'plunge', 4, .5), w(25.6, 'splitter', 'weave', 4, .5)]},
        {id: 'k3b-3', world: 'k3b', kind: 'dance', name: 'Color by Numbers', intensity: .55, rules: {paint: {trail: 1, picture: 1}}, next: 'k3b-B',
            waves: [w(0, 'dancer', 'stroke', 8, .3), w(6.6, 'dancer', 'halo', 8, .28), w(13, 'dancer', 'dab', 4, .32), w(13, 'dancer', '~dab', 4, .32), w(19.6, 'dancer', 'petals', 8, .28), w(26, 'dancer', '~stroke', 8, .3)]},
        {id: 'k3b-B', world: 'k3b', kind: 'boss', boss: 'k3b', name: 'Boss', intensity: .9, rules: {paint: {picture: 1}}, next: 'k3c-1'},

        /* Sideways. The picture lies down, and the fight goes on. */
        {id: 'k3c-1', world: 'k3c', kind: 'formation', name: 'Lie Down', intensity: .4, rules: {turn: {first: 9, every: 13, way: [1, -1]}}, dives: 1.1, fire: 1.4, next: 'k3c-2',
            grid: ['..kwwk..', '.wh..hw.', 'gggccggg', '.gs..sg.'], entries: [e('topple', 8, .4), e('~topple', 8, .4), e(['swoop', '~swoop'], 8, .5), e(['side', '~side'], 8, .4)]},
        {id: 'k3c-2', world: 'k3c', kind: 'scroll', name: 'All the Way Round', intensity: .6, rules: {turn: {first: 5.5, every: 7.5, way: [1]}}, fire: 2, speed: 54, next: 'k3c-3',
            waves: [w(0, 'drifter', 'weave', 6, .36), w(2, 'rock', null, 2, .9, {xs: [40, 130]}), w(3, 'wing', 'topple', 6, .3), w(7.4, 'rock', null, 4, .8, {xs: [30, 120, 70, 150]}), w(8.6, 'wing', '~cross', 7, .28), w(11, 'heavy', 'topple', 3, .9), w(14.6, 'splitter', 'weave', 5, .44), w(15.4, 'rock', null, 3, .8, {xs: [140, 50, 100]}), w(18, 'courier', 'slide', 2, .8), w(19, 'wing', '~topple', 7, .28), w(22.2, 'rock', null, 4, .7, {xs: [60, 140, 20, 100]}), w(23.4, 'heavy', '~topple', 3, .8), w(26, 'drifter', 'plunge', 7, .3), w(28.4, 'splitter', '~weave', 5, .4)]},
        {id: 'k3c-3', world: 'k3c', kind: 'dance', name: 'Pick a Side', intensity: .5, rules: {tip: true}, next: 'k3c-B',
            waves: [w(0, 'dancer', 'topple', 8, .3), w(6.6, 'dancer', 'halo', 8, .28), w(13, 'dancer', 'eight', 4, .32), w(13, 'dancer', '~eight', 4, .32), w(19.6, 'dancer', 'petals', 8, .28), w(26, 'dancer', '~topple', 8, .3)]},
        {id: 'k3c-B', world: 'k3c', kind: 'boss', boss: 'k3c', name: 'Boss', intensity: .9, rules: {tip: true}, next: '10-1'}
    ];

    const PATHS = {
        /* Visitors shuffle between ropes. */
        queue: [[-14, 30], [40, 30], [150, 30], [166, 42], [150, 56], [90, 56], [30, 56], [14, 69], [30, 82], [90, 82], [150, 82], [194, 82]],
        /* A brush: broad strokes from side to side, and a dab. */
        stroke: [[-14, 44], [60, 36], [150, 44], [168, 60], [130, 74], [60, 68], [22, 82], [40, 102], [110, 104], [194, 92]],
        dab: [[40, -14], [44, 50], [70, 96], [104, 84], [96, 48], [64, 60], [60, 110], [104, 136], [194, 120]],
        /* A thing that tips over: slowly at first. */
        topple: [[-14, 36], [40, 34], [84, 40], [116, 62], [122, 92], [104, 116], [76, 112], [64, 88], [84, 66], [140, 58], [194, 70]]
    };

    /* What shooter-worlds.js needs to know of a world before its sky is there. */
    const WORLDS = [
        {id: 'k3a', name: 'The Zoo, Closed', line: 'The gates are shut. You are still on show.', bpm: 84, seed: 61, veil: 'rgba(4, 12, 12, .34)', palette: {primary: '#1f6a52', secondary: '#9a6a1c', hues: ['#b8ffe0', '#ffd98a'], bullet: '#ff6a4a', dark: '#06100e'}},
        {id: 'k3b', name: 'Wet Paint', line: 'Please do not touch. Please do not lean. Please do not.', bpm: 110, seed: 62, veil: 'rgba(14, 14, 22, .1)', palette: {primary: '#34507c', secondary: '#8c4434', hues: ['#d8f4ff', '#ffe08a'], bullet: '#ff6a5a', dark: '#10111a'}},
        {id: 'k3c', name: 'Sideways', line: 'Somebody has lain down to watch.', bpm: 100, seed: 63, veil: 'rgba(8, 6, 24, .14)', palette: {primary: '#4c3a78', secondary: '#7c4048', hues: ['#c8f0ff', '#ffe080'], bullet: '#ff7a5c', dark: '#0c0a20'}}
    ];
    /* The bosses' names are asked for by the map, long before they come. */
    const BOSSES = {
        k3a: {id: 'k3a', name: 'The Night Keeper', line: 'It only wants to see whether you are all right.'},
        k3b: {id: 'k3b', name: 'The Restorer', line: 'This was finished before you came.'},
        k3c: {id: 'k3c', name: 'Good Posture', line: 'It has never dropped anything. Not once.'}
    };
    /* Said after a stage, in the voice of shooter-voice.js. */
    const LINES = {
        'k3a-1': 'They came to see me. You. They came', 'k3a-2': 'You could have gone. I did not go.', 'k3a-3': 'Do it again. Did I clap?', 'k3a-B': 'It is gone. Who has the key?',
        'k3b-1': 'I had a color. It was the one that', 'k3b-2': 'Under this one is me. Under that,', 'k3b-3': 'Stay inside the lines. Am I inside?', 'k3b-B': 'Nobody touched me. I am still wet.',
        'k3c-1': 'I lay down for a minute. That was in', 'k3c-2': 'Which way is up? No. You first.', 'k3c-3': 'If I lean, you lean. Who started?', 'k3c-B': 'Pick them up. They are all me.'
    };
    /* Who throws which strange bullet (shooter-attacks.js), and how things break (shooter-effects.js). */
    const OWN = {
        k3a: {late: true, often: .32, grunt: 'seed', wing: 'gaze', heavy: 'moon', captor: 'bubble', courier: 'shy', splitter: 'twins', drifter: 'waiter'},
        k3b: {late: true, often: .32, grunt: 'rain', wing: 'ribbon', heavy: 'moon', captor: 'gaze', courier: 'letter', splitter: 'twins', drifter: 'skip'},
        k3c: {late: true, often: .32, grunt: 'waiter', wing: 'shy', heavy: 'moon', captor: 'gaze', courier: 'letter', splitter: 'twins', drifter: 'mimic'}
    };
    const STYLES = {
        k3a: {kind: 1, ring: 0, drag: 2.2, fall: 70, inks: ['#fffaf0', '#ffd98a', '#b8ffe0', '#ff8a6a']},
        k3b: {kind: 0, ring: 0, drag: 3, fall: 120, inks: ['#ff9c80', '#7cb4f4', '#ffdc78', '#80d0a0']},
        k3c: {kind: 0, ring: 0, drag: 2, fall: 60, inks: ['#ffffff', '#ffe080', '#c8b0ff', '#ff9a84']}
    };
    /* Events of these worlds: a recording that fits, its loudness and speed, and a tone in case it is missing. */
    const SOUNDS = {
        bars: ['key', .4, 1.5, .1, .07, {tone: [1500, 900, .07]}], rattle: ['gate', .5, 1.2, .1, .3, {tone: [420, 260, .16]}], snack: ['bite-soft', .6, .9, .1, .05, {tone: [300, 520, .08]}], trick: ['award', .8, 1.1, 0, .5, {tone: [500, 1500, .4]}],
        reach: ['doubt', .8, .8, 0, .5, {tone: [90, 170, .7]}], caught: ['cork', .9, .8, 0, .5, {tone: [700, 160, .3]}],
        scrape: ['bite-soft', .3, 1.7, .1, .06, {tone: [700, 500, .04]}], splat: ['bite-soft', .35, .7, .1, .06, {tone: [260, 140, .07]}], wipe: ['bite-soft', .45, 1.2, .1, .14, {tone: [500, 760, .1]}],
        stain: ['doubt', .7, 1.4, 0, .5, {tone: [420, 300, .4]}], turn: ['cork', .8, 1.1, 0, .5, {tone: [300, 900, .3]}],
        tilt: ['doubt', .6, 1.7, 0, .4, {tone: [300, 420, .3]}], turnover: ['gate', .8, .7, 0, .6, {tone: [220, 90, .7]}], sway: ['key', .6, 1.9, 0, .4, {tone: [1300, 1700, .3]}], smash: ['cork', 1, .6, 0, .8, {tone: [1800, 200, .5]}]
    };

    /* ---------- What is there ---------- */

    const parts = {}, takers = [];
    function add(id, piece) { // the second of its two files makes a world whole
        const part = parts[id] || (parts[id] = {id}); Object.assign(part, piece); if (there(id)) for (const take of takers) take(part, id);
    }
    const there = id => !!parts[id]?.sky && !!parts[id].boss;
    const join = take => { takers.push(take); for (const id of Object.keys(parts)) if (there(id)) take(parts[id], id); };

    /* ---------- The rules at work ---------- */

    /* begin: a stage starts. step: after the ship has moved. shot, bullet: true if it is stopped. creature: after one has moved.
       heard: everything that is emitted. A world's own rules offer the ones they need. */
    function play(g, tools) {
        const made = {}; let now = null; g.k3 = null;
        return {
            begin() { const part = parts[g.world.id]; now = part && there(part.id) ? made[part.id] || (made[part.id] = part.rules(g, tools)) : null; g.k3 = now && now.state; now?.begin(); },
            step(dt) { now?.step?.(dt); }, shot(s, dt) { return !!now?.shot && now.shot(s, dt); }, bullet(b, dt) { return !!now?.bullet && now.bullet(b, dt); }, creature(e, dt) { now?.creature?.(e, dt); }, heard(type, x, y, role) { now?.heard?.(type, x, y, role); }
        };
    }
    /* What a world draws over the sky (under), over the ship (over). */
    const under = (ctx, g, time, calm, tools) => parts[g.world.id]?.look?.under?.(ctx, g, time, calm, tools), over = (ctx, g, time, calm, tools) => parts[g.world.id]?.look?.over?.(ctx, g, time, calm, tools);

    /* For shooter.js: a pen for a turned picture (the plain one, if it is not turned), and the hands that go with it. */
    const pen = (ctx, g, calm) => { const k = g.k3; return k && k.on && (k.q || k.p < 1) && parts[g.world.id].pen ? parts[g.world.id].pen.use(ctx, k, calm) : ctx; }, hands = (g, input) => { input.hand = null; parts[g.world.id]?.hands?.(g, input); };

    return {pen, hands, STAGES, RULES, PATHS, WORLDS, BOSSES, LINES, OWN, STYLES, SOUNDS, add, join, play, under, over, parts};
});

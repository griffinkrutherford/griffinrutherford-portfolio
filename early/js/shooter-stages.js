/*
 * The journey of the shooter: 30 stages in 7 worlds, the flight paths and the rules that bend in each world.
 * In which order they are flown, and the numbers the player sees, come from shooter-order.js. What comes after the end is in shooter-dream-stages.js. Pure data. js/shooter-core.js plays it. The screen is 180 x 270; angles and curves use canvas directions.
 *
 * Stage kinds
 *   formation  enemies fly in along `entries`, settle into `grid` and dive from there; when few are left, a second
 *              squadron fills the empty places (`squads` changes how many come)
 *   scroll     `waves` pass through the screen while the world rushes by
 *   dance      a challenge stage: `waves` dance, nobody shoots, a perfect run pays a bonus
 *   boss       one of ShooterBosses
 *   bonus      captors in pairs, and dancers; see shooter-bonus.js, which also says where they come
 * Grid letters: g grunt, w wing, h heavy, k captor, c courier, s splitter, . empty
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-dream-stages.js'), require('./shooter-bonus.js'), require('./shooter-order.js'), [require('./shooter-w1-long.js'), require('./shooter-w4-long.js'), require('./shooter-w7-long.js'), require('./shooter-late-a.js'), require('./shooter-late-b.js'), require('./shooter-late-c.js'), require('./shooter-late-d.js')], require('./shooter-x2.js')); else root.ShooterStages = make(root.ShooterDreamStages, root.ShooterBonus, root.ShooterOrder, [root.ShooterW1Long, root.ShooterW4Long, root.ShooterW7Long, root.ShooterLateA, root.ShooterLateB, root.ShooterLateC, root.ShooterLateD], root.ShooterX2);
})(typeof self !== 'undefined' ? self : this, function (after, bonus, order, long, x2) {
    'use strict';

    const curve = (from, to, steps, fn) => Array.from({length: steps + 1}, (_, i) => fn(from + (to - from) * i / steps));
    const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

    /* Points of smooth curves. A name with "~" in front, as in "~swoop", is the mirror image. */
    const PATHS = {
        // Ways into the formation.
        swoop: [[62, -14], [58, 30], [40, 80], [24, 124], [34, 160], [66, 166], [84, 140], [76, 108], [60, 90]],
        side: [[-14, 214], [22, 206], [70, 184], [104, 150], [104, 112], [78, 96], [54, 112], [56, 142], [84, 150], [104, 124], [96, 90]],
        dive: [[90, -14], [92, 40], [112, 90], [146, 126], [150, 160], [124, 176], [98, 156], [92, 118], [88, 86]],
        snake: [[-14, 60], [30, 52], [66, 82], [44, 116], [28, 142], [60, 160], [100, 140], [112, 104], [90, 80]],
        fall: [[30, -14], [28, 60], [32, 130], [58, 168], [92, 150], [88, 104], [70, 76]],
        orbit: [[-14, 120], ...curve(-Math.PI, Math.PI * 1.45, 26, a => [90 + 54 * cos(a), 118 + 44 * sin(a)])],
        coil: [[90, -14], [90, 40], ...curve(-Math.PI / 2, Math.PI * 3.2, 34, a => [90 + (56 - a * 4) * cos(a), 112 + (44 - a * 3) * sin(a)])],
        // Through the screen in scroll stages.
        weave: curve(-14, 290, 30, y => [60 + 34 * sin(y / 34), y]),
        slide: [[-14, 40], [40, 56], [96, 84], [140, 122], [128, 168], [80, 190], [30, 176], [-16, 150]],
        plunge: [[34, -14], [38, 40], [52, 96], [90, 134], [130, 118], [146, 70], [126, 34], [92, 30], [60, 60], [44, 130], [40, 200], [38, 290]],
        cross: [[-14, 24], [50, 50], [130, 104], [196, 150]],
        hook: [[150, -14], [152, 70], [140, 134], [104, 152], [72, 126], [70, 84], [40, 60], [-16, 52]],
        arch: curve(Math.PI, TAU, 20, a => [90 + 106 * cos(a), 150 + 110 * sin(a)]),
        rain: [[24, -14], [24, 90], [30, 180], [24, 290]],
        // Dances.
        rose: [[90, -14], [90, 20], ...curve(0, TAU, 72, a => [90 + 72 * sin(3 * a) * cos(a), 104 - 72 * sin(3 * a) * sin(a) * .9]), [90, 60], [90, -16]],
        eight: [[-14, 104], [10, 104], ...curve(Math.PI, Math.PI * 5, 60, a => [90 + 70 * cos(a), 104 + 46 * sin(2 * a)]), [10, 104], [-16, 104]],
        spiral: [[90, -14], ...curve(-Math.PI / 2, Math.PI * 5.5, 70, a => { const r = 76 - (a + 1.6) * 3.6; return [90 + r * cos(a), 112 + r * sin(a)]; }), [90, 190], [190, 200]],
        petals: [[-14, 30], [16, 40], ...curve(0, TAU, 80, a => [90 + 46 * cos(a + Math.PI) + 26 * cos(5 * a), 108 + 46 * sin(a + Math.PI) + 26 * sin(5 * a)]), [16, 70], [-16, 60]],
        ribbon: curve(-14, 194, 40, x => [x, 92 + 54 * sin(x / 16)]),
        hem: curve(-14, 194, 40, x => [x, 132 + 13 * sin(x / 16)]), // below a formation, from one side to the other
        halo: [[90, -14], [90, 40], ...curve(-Math.PI / 2, Math.PI * 3.5, 54, a => [90 + 62 * cos(a), 104 + 62 * sin(a)]), [90, 30], [90, -16]],
        knot: [[-14, 170], [20, 150], ...curve(Math.PI, Math.PI * 5, 70, a => [90 + 64 * cos(a) , 104 + 58 * sin(a * 1.5 + .5)]), [30, 60], [-16, 30]],
        drop: [[60, -14], ...curve(0, 1, 40, k => [60 + 40 * sin(k * TAU * 2), 10 + 170 * sin(k * Math.PI)]), [60, -16]]
    };

    /* What each rule says before it starts. Shown once per game, and again whenever the stage is tried anew.
       Title, sentence, and a few words for stages that start with many rules at once. */
    const RULES = {
        wells: ['Bent space', 'Every shot curves near a well. Yours too.', 'Shots bend near wells.'],
        dark: ['Lights out', 'You see what is near you. Shots always glow.', 'Lights are out.']
    };

    const e = (path, n = 8, gap = .14, wait = .6) => ({path, n, gap, wait});
    const w = (at, role, path, n, gap = .34, more) => ({at, role, path, n, gap, ...more});
    const dance = (paths, more) => paths.flatMap((path, i) => {
        const pair = Array.isArray(path), at = i * 5.4;
        return pair ? path.map(p => w(at, 'dancer', p, 4, .3, more)) : [w(at, 'dancer', path, 8, .26, more)];
    });

    const STAGES = [
        /* World 1: plain rules, bright and calm. */
        {id: '1-1', world: 'w1', kind: 'formation', name: 'First Light', intensity: .2, dives: .7, fire: .6, next: {low: '1-2', high: '1-2+'},
            grid: ['...kc...', '.wwwwww.', 'gggggggg', 'cggggggc'], entries: [e('swoop'), e('~swoop'), e(['side', '~side'], 10)]},
        {id: '1-2', world: 'w1', kind: 'formation', name: 'Soft Current', intensity: .35, dives: .9, fire: .7, next: '1-3',
            grid: ['..k..k..', '.wwhhww.', 'wggggggw', 'gggggggg'], entries: [e(['dive', '~dive']), e('side'), e('~side'), e(['swoop', '~swoop'])]},
        {id: '1-2+', world: 'w1', kind: 'scroll', name: 'Updraft', intensity: .5, fire: .4, speed: 70, next: '1-3',
            waves: [w(0, 'drifter', 'weave', 6), w(2.5, 'drifter', '~weave', 6), w(5, 'rock', null, 3, .7, {xs: [40, 140, 90]}), w(7, 'wing', 'cross', 6, .24), w(8.5, 'wing', '~cross', 6, .24), w(11, 'courier', 'slide', 2, .8), w(12, 'rock', null, 4, .6, {xs: [30, 70, 110, 150]}), w(14.5, 'drifter', 'plunge', 6), w(17, 'heavy', '~slide', 3, .8), w(19, 'wing', 'hook', 7, .24), w(21, 'wing', '~hook', 7, .24), w(24, 'drifter', 'weave', 6, .3), w(24.2, 'drifter', '~weave', 6, .3)]},
        {id: '1-3', world: 'w1', kind: 'dance', name: 'Paper Lanterns', intensity: .4, next: '1-B', waves: dance(['halo', ['weave', '~weave'], 'eight', ['drop', '~drop'], 'rose'])},
        {id: '1-B', world: 'w1', kind: 'boss', boss: 'b1', name: 'Boss', intensity: 1, next: '2-1'},

        /* World 2: everything in it keeps time. march: foes hop and fire with the music; nobody has to play along, so it has no words. */
        {id: '2-1', world: 'w2', kind: 'formation', name: 'Sprung', intensity: .2, rules: {march: true}, dives: .9, fire: .8, next: {low: '2-2', high: '2-2+'},
            grid: ['..chhc..', '.wwwwww.', 'wggggggw', 'gggkkggg'], entries: [e('snake'), e('~snake'), e(['swoop', '~swoop'], 6, .2), e('orbit')]},
        {id: '2-2', world: 'w2', kind: 'formation', name: 'Offbeat', intensity: .45, rules: {march: true}, dives: 1, fire: .9, next: '2-B',
            grid: ['...kk...', 'wwhwwhww', '.gsggsg.', 'gggggggg'], entries: [e(['side', '~side'], 8, .45), e(['fall', '~fall']), e('dive', 7), e('~dive', 7)]},
        {id: '2-2+', world: 'w2', kind: 'formation', name: 'Overwound', intensity: .7, rules: {march: true}, dives: 1.4, fire: 1.2, next: '2-B',
            grid: ['.khcchk.', 'hwwwwwwh', 'wsggggsw', 'gggggggg'], entries: [e(['orbit', '~orbit'], 8, .13, .5), e(['snake', '~snake'], 8, .13, .5), e(['fall', '~fall'], 8, .13, .5), e(['swoop', '~swoop'], 6, .13)]},
        {id: '2-B', world: 'w2', kind: 'boss', boss: 'b2', name: 'Boss', intensity: 1, rules: {march: true}, next: '3-1'},

        /* World 3: red ink and blue ink. inks: who wears which; it is only how they look. */
        {id: '3-1', world: 'w3', kind: 'formation', name: 'Red Ink, Blue Ink', intensity: .25, inks: 'rows', rules: {march: true}, dives: .9, fire: .8, next: '3-2',
            grid: ['...hh...', '.wkwwkw.', 'wggggggw', 'gggccggg'], entries: [e('swoop', 8, .24), e('~swoop', 8, .24), e('dive', 6), e('~dive', 6)]},
        {id: '3-2', world: 'w3', kind: 'dance', name: 'Partners', inks: 'halves', intensity: .4, next: '3-3', waves: dance([['petals', '~petals'], 'ribbon', ['eight', '~eight'], 'spiral', ['knot', '~knot']])},
        {id: '3-3', world: 'w3', kind: 'scroll', name: 'Falling Shelves', intensity: .6, rules: {march: true}, fire: 1, speed: 80, next: '3-B',
            waves: [w(0, 'drifter', 'weave', 7, .3, {hue: 0}), w(3, 'drifter', '~weave', 7, .3, {hue: 1}), w(6, 'rock', null, 4, .5, {xs: [150, 110, 70, 30]}), w(8, 'wing', 'cross', 7, .22, {hue: 0}), w(9.6, 'wing', '~cross', 7, .22, {hue: 1}), w(12, 'heavy', 'slide', 3, .7, {hue: 1}), w(14, 'courier', '~slide', 2, .7), w(15, 'splitter', 'plunge', 5, .45, {hue: 0}), w(18, 'splitter', '~plunge', 5, .45, {hue: 1}), w(21, 'rock', null, 3, .4, {xs: [50, 90, 130]}), w(22.5, 'wing', 'hook', 8, .22, {hue: 1}), w(24.5, 'wing', '~hook', 8, .22, {hue: 0}), w(27, 'drifter', 'arch', 8, .26, {hue: 0})]},
        {id: '3-B', world: 'w3', kind: 'boss', boss: 'b3', name: 'Boss', intensity: 1, rules: {march: true}, next: '4-1'},

        /* World 4: wells. */
        {id: '4-1', world: 'w4', kind: 'formation', name: 'Slight Lean', intensity: .3, rules: {march: true, wells: [{x: 90, y: 158, pull: 900, sway: 40, rate: .5}]}, dives: 1, fire: .9, next: {low: '4-2', high: '4-2+'},
            grid: ['..chhc..', 'wwkwwkww', '.gggggg.', 'gsggggsg'], entries: [e(['orbit', '~orbit'], 8, .2), e('coil', 8, .2), e(['side', '~side'], 8, .2), e(['swoop', '~swoop'], 6)]},
        {id: '4-2', world: 'w4', kind: 'formation', name: 'Two Admirers', intensity: .5, rules: {march: true, wells: [{x: 45, y: 150, pull: 850, sway: 8, rate: .7}, {x: 135, y: 150, pull: 850, sway: 8, rate: .7}]}, dives: 1.1, fire: .9, next: '4-B',
            grid: ['.h.kk.h.', 'wwwwwwww', 'sggggggs', '.gggggg.'], entries: [e('coil', 8, .24, 1.6), e('~coil', 8, .24, 1.6), e(['fall', '~fall'], 7, .24, 1.6), e(['dive', '~dive'], 7, .34)]},
        {id: '4-2+', world: 'w4', kind: 'scroll', name: 'Lensed', intensity: .75, rules: {march: true, wells: [{x: 90, y: 120, pull: 1500, sway: 60, rate: .6}]}, fire: 1.2, speed: 95, next: '4-B',
            waves: [w(0, 'wing', 'arch', 7, .42), w(2, 'wing', '~arch', 7, .42), w(5, 'splitter', 'weave', 5, .55), w(7.5, 'splitter', '~weave', 5, .55), w(10, 'heavy', 'cross', 3, .7), w(11, 'heavy', '~cross', 3, .7), w(14, 'courier', 'slide', 3, .6), w(15, 'drifter', 'plunge', 8, .3), w(18, 'drifter', '~plunge', 8, .3), w(21, 'rock', null, 5, .3, {xs: [30, 60, 90, 120, 150]}), w(24, 'wing', 'hook', 8, .2), w(25.5, 'wing', '~hook', 8, .2)]},
        {id: '4-B', world: 'w4', kind: 'boss', boss: 'b4', name: 'Boss', intensity: 1, rules: {march: true}, next: '5-1'},

        /* World 5: tiles. The floor of the formation turns: what slides out on one side comes in on the other, and ten columns of 18 pixels fill the width exactly, so the pattern never ends. For ships and shots the edges are walls and ends, as everywhere. */
        {id: '5-1', world: 'w5', kind: 'formation', name: 'Repeat Pattern', intensity: .35, rules: {march: true}, tile: 11, dives: 1, fire: .9, next: {low: '5-2', high: '5-2+'},
            grid: ['h.c.h.c.h.', '.w.w.w.w.w', 'g.g.g.g.g.', '.g.g.g.g.g', 'k.g.g.k.g.'], entries: [e('snake', 8), e('~snake', 8), e(['orbit', '~orbit'], 9)]},
        {id: '5-2', world: 'w5', kind: 'formation', name: 'Every Way Up', intensity: .55, inks: 'columns', rules: {march: true}, tile: -14, dives: 1.1, fire: 1, next: '5-3',
            grid: ['ww.kww.kww', 'gg..gg..gg', '.hs..hs..h', '..gg..gg..'], entries: [e(['side', '~side'], 8), e('coil', 8), e(['fall', '~fall'], 8)]},
        {id: '5-2+', world: 'w5', kind: 'formation', name: 'Wall to Wall', intensity: .8, rules: {march: true}, tile: 20, dives: 1.4, fire: 1.3, next: '5-3',
            grid: ['k.h.ck.h.c', 'wwwwwwwwww', '.s.g.s.g.s', 'gggggggggg'], entries: [e(['swoop', '~swoop'], 8, .2, .9), e(['orbit', '~orbit'], 8, .17, 1.2), e(['dive', '~dive'], 8, .17, .6), e('coil', 8, .2)]},
        {id: '5-3', world: 'w5', kind: 'dance', name: 'Tessellation', intensity: .6, next: '5-B', waves: dance([['ribbon', '~ribbon'], 'petals', ['rose', '~rose'], ['knot', '~knot'], 'spiral'])},
        {id: '5-B', world: 'w5', kind: 'boss', boss: 'b5', name: 'Boss', intensity: 1, rules: {march: true}, next: '6-1'},

        /* World 6: mirrors. Only one thing turns left and right round here: the shard of its boss. */
        {id: '6-1', world: 'w6', kind: 'formation', name: 'Your Other Left', intensity: .4, rules: {march: true}, dives: 1, fire: .9, next: {low: '6-2', high: '6-2+'},
            grid: ['.chkkhc.', 'wwwwwwww', 'sggggggs', 'gggggggg'], entries: [e(['coil', '~coil'], 8, .34), e('orbit', 8, .24), e('~orbit', 8, .24), e(['snake', '~snake'])]},
        {id: '6-2', world: 'w6', kind: 'formation', name: 'It Looks Back', intensity: .6, rules: {march: true, dark: true}, dives: 1.1, fire: .9, next: '6-B',
            grid: ['h.hkkh.h', '.wwwwww.', 'ssggggss', '.gggggg.'], entries: [e(['fall', '~fall']), e('coil', 7), e(['side', '~side'], 7), e('~coil')]},
        {id: '6-2+', world: 'w6', kind: 'scroll', name: 'Through the Tear', intensity: .85, rules: {march: true}, fire: 1, speed: 110, next: '6-B',
            waves: [w(0, 'splitter', 'weave', 6, .4), w(0.2, 'splitter', '~weave', 6, .4), w(5, 'wing', 'plunge', 8, .22), w(7, 'heavy', 'slide', 4, .6), w(10, 'rock', null, 5, .5, {xs: [30, 150, 60, 120, 90]}), w(13, 'wing', 'arch', 8, .2), w(14.5, 'wing', '~arch', 8, .2), w(17, 'courier', 'cross', 2, .6), w(18, 'heavy', '~plunge', 4, .7), w(21, 'drifter', 'hook', 9, .24), w(22.5, 'drifter', '~hook', 9, .24), w(26, 'splitter', 'arch', 7, .3)]},
        {id: '6-B', world: 'w6', kind: 'boss', boss: 'b6', name: 'Boss', intensity: 1, rules: {march: true}, next: '7-1'},

        /* World 7: everything at once. */
        {id: '7-1', world: 'w7', kind: 'formation', name: 'The Shape of the Hole', intensity: .6, inks: 'rings', rules: {march: true, dark: true, wells: [{x: 90, y: 150, pull: 1000, sway: 50, rate: .4}]}, dives: 1.1, fire: 1, next: '7-2',
            grid: ['.hkhhkh.', 'wwwwwwww', 'wsggggsw', '.gsggsg.'], entries: [e(['coil', '~coil'], 8, .32), e(['orbit', '~orbit'], 8, .32), e(['snake', '~snake'], 7), e('dive', 7)]},
        {id: '7-2', world: 'w7', kind: 'dance', name: 'Dance for Nobody', intensity: .75, inks: 'halves', next: '7-B', waves: dance(['spiral', ['knot', '~knot'], ['petals', '~petals'], 'rose', ['spiral', '~spiral']])},
        {id: '7-B', world: 'w7', kind: 'boss', boss: 'b7', name: 'Boss', intensity: .9, rules: {march: true}, next: '7-F'},
        {id: '7-F', world: 'w7', kind: 'boss', boss: 'final', name: 'Boss', intensity: 1, final: true, rules: {march: true}, next: null, onward: '8-1'}
    ];

    /* ASIDE: places beside the road. No number and no order; each says itself how it is reached (shooter-x2.js). `as`: only another name for a stage of the road. */
    const PARTS = Object.assign({}, ...long.map(own => own.parts({e, w, dance}))), whole = stage => PARTS[stage.id] ? {...stage, parts: PARTS[stage.id]} : stage;
    return {ASIDE: [x2.STAGE, ...x2.LATER], STAGES: bonus.join(order.arrange([...STAGES, ...after.STAGES, x2.FINAL])).map(whole), PATHS: {...PATHS, ...after.PATHS, ...bonus.PATHS}, RULES: {...RULES, ...after.RULES}};
});

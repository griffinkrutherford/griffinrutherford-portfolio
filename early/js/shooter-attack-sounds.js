/*
 * What the enemies of Kaleidovoid sound like when they attack. Recipes for js/arcade-synth.js; js/shooter-ears.js decides when they are heard.
 * Every attack has two parts: a warning, always the same, that lasts exactly as long as the visible one and says WHAT is coming, and the attack itself.
 *   FAMILIES    what it does: a laser whines and then buzzes, a curtain rustles like beads, a ring is a bell that opens. The same gesture in every world
 *   MATERIALS   who does it: brass, paper, porcelain, breath. Every world and boss has one
 *   ATTACKS     both for each attack of each boss: 'family', or 'family half tones' when one boss has two of a family
 * A new boss needs one line in ATTACKS; an attack may also carry `sound: 'family'` itself. Without either it rustles, and a beam still sounds like a laser.
 * The ship is bright and short. All this is lower, rougher and longer, but has enough above 400 Hz for the loudspeaker of a phone.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-pews.js').fit); else root.ShooterAttackSounds = make(root.ShooterPews.fit);
})(typeof self !== 'undefined' ? self : this, function (fit) {
    'use strict';
    const HITS = 4;

    /* voice(f, t, d, g, more): a note of this material. air: the band its noises are in, and grain: how fine its ticks are. */
    const v = (w, f, t, d, g, more) => ({w, f, t, d, g, a: 0.006, k: 4, ...more}), times = (f, k) => Array.isArray(f) ? [f[0] * k, f[1] * k, f[2] ?? 1] : f * k;
    const MATERIALS = {
        water: {air: [350, 1100], grain: [500, 1500, 0.014], voice: (f, t, d, g, m) => [v('sine', f, t, d, g, {vib: [6, 0.5], ...m}), v('tri', times(f, 2), t, d, g * 0.35, {am: [9, 0.6], ...m})]},
        brass: {air: [700, 1900], grain: [900, 2300, 0.02], voice: (f, t, d, g, m) => [v('saw', f, t, d, g * 0.7, {lp: [2300, 900], q: 1.6, ...m}), v('sine', times(f, 1), t, d, g * 0.5, {fm: [3.02, 1.1, 2], vib: [23, 0.5], ...m})]},
        paper: {air: [900, 2600], grain: [700, 2800, 0.004], voice: (f, t, d, g, m) => [v('pulse', f, t, d, g * 0.5, {duty: 0.12, lp: 2400, ...m}), v('noise', 440, t, d, g * 0.8, {bp: [1500, 1000], q: 1.2, am: [31, 0.8], ...m})]},
        leaf: {air: [500, 1700], grain: [600, 1900, 0.008], voice: (f, t, d, g, m) => [v('tri', f, t, d, g * 0.8, {vib: [5, 0.7], ...m}), v('noise', 440, t, d, g * 0.9, {bp: times(f, 2.5), q: 5, ...m})]},
        stone: {air: [220, 700], grain: [260, 900, 0.018], voice: (f, t, d, g, m) => [v('tri', f, t, d, g * 0.8, m), v('sine', times(f, 1.5), t, d, g * 0.4, m), v('sine', times(f, 3), t, d, g * 0.35, m), v('noise', 440, t, min(d, 0.12), g * 0.6, {lp: 420})]},
        choir: {air: [500, 1300], grain: [400, 1000, 0.03], voice: (f, t, d, g, m) => [1, 1.008, 0.993].flatMap(k => [v('saw', times(f, k), t, d, g * 0.6, {bp: 720, q: 4, a: 0.02, ...m}), v('saw', times(f, k), t, d, g * 0.3, {bp: 1180, q: 6, a: 0.02, ...m})])},
        metal: {air: [500, 2400], grain: [1000, 3000, 0.01], voice: (f, t, d, g, m) => [v('sine', f, t, d, g, {fm: [1.41, 2.2, 1.4], ...m}), v('saw', times(f, 0.5), t, d, g * 0.4, {lp: 1300, ...m})]},
        canvas: {air: [160, 800], grain: [240, 900, 0.012], voice: (f, t, d, g, m) => [v('tri', f, t, d, g * 0.8, {drive: 1.4, ...m}), v('noise', 440, t, d, g * 0.7, {bp: [600, 300], q: 1.1, ...m}), v('sine', times(f, 1.06), t, d, g * 0.4, m)]},
        china: {air: [900, 2400], grain: [1300, 3400, 0.022], voice: (f, t, d, g, m) => [v('sine', f, t, d, g * 0.6, m), v('sine', times(f, 2.32), t, d * 0.8, g * 0.5, {k: 6, ...m}), v('sine', times(f, 4.25), t, d * 0.5, g * 0.3, {k: 7, ...m})]},
        throat: {air: [180, 640], grain: [160, 520, 0.03], voice: (f, t, d, g, m) => [v('saw', times(f, 0.5), t, d, g, {bp: [520, 820], q: 3, am: [27, 0.7], ...m}), v('saw', times(f, 0.503), t, d, g * 0.6, {lp: 500, ...m})]},
        static: {air: [1000, 3000], grain: [700, 4200, 0.002], voice: (f, t, d, g, m) => [v('pulse', f, t, d, g * 0.4, {duty: 0.5, lp: 1900, am: [58, 0.6], ...m}), v('noise', 440, t, d, g * 0.8, {bp: 1700, q: 0.9, am: [47, 0.9], ...m})]},
        /* The warm hum of a valve set with a tune in it: round, without a buzz or a wobble. Uncle Static's. */
        set: {air: [500, 1500], grain: [600, 1500, 0.03], voice: (f, t, d, g, m) => [v('tri', f, t, d, g, {a: 0.02, lp: 2200, ...m}), v('sine', times(f, 2), t, d, g * 0.4, {a: 0.025, ...m}), v('sine', times(f, 0.5), t, d, g * 0.3, {a: 0.02, ...m})]},
        void: {air: [300, 900], grain: [1100, 2900, 0.03], voice: (f, t, d, g, m) => [v('saw', times(f, 0.5), t, d, g * 0.7, {bp: [420, 610], q: 5, vib: [2.4, 0.6], ...m}), v('noise', 440, t, d, g * 1.1, {bp: [500, 760], q: 2.2, ...m}), v('sine', times(f, 3.1), t, d * 0.7, g * 0.22, {k: 5, ...m})]},
        rubber: {air: [300, 1000], grain: [300, 1100, 0.012], voice: (f, t, d, g, m) => [v('sine', Array.isArray(f) ? f : [f * 0.75, f, 0.4], t, d, g, {vib: [13, 1.2], ...m}), v('pulse', times(f, 1), t, d, g * 0.3, {duty: 0.3, bp: [600, 1300], q: 5, ...m})]},
        wool: {air: [200, 620], grain: [300, 800, 0.01], voice: (f, t, d, g, m) => [v('tri', f, t, d, g, {lp: 1000, a: 0.015, ...m}), v('noise', 440, t, d, g * 0.6, {bp: 480, q: 1, am: [19, 0.9], ...m})]},
        pot: {air: [400, 1500], grain: [380, 1300, 0.02], voice: (f, t, d, g, m) => [v('sine', f, t, d, g * 0.8, {fm: [2.76, 1.3, 3], ...m}), v('tri', times(f, 1.52), t, d, g * 0.4, m)]}
    };
    const {min, max} = Math;

    /* n(half tones) in the key of the music, an octave below the ship; m: the material; T: how long the visible warning is. */
    const swell = (l, more) => l.map(x => ({...x, rev: true, ...more})), breath = (band, t, d, g, more) => ({w: 'noise', bp: band, q: 1.3, t, d, g, a: d * 0.6, k: 0, r: d * 0.2, ...more});
    const FAMILIES = {
        /* A thin whine that rises, a breath of silence, and then a deep buzz that fades. */
        laser: {
            warn: (n, m, T) => { const d = T - min(0.1, T * 0.14); return [{w: 'sine', f: [n(12), n(31), 1.5], d, a: d * 0.5, k: 0, r: 0.012, g: 0.7, vib: [8, 0.25]}, {w: 'pulse', duty: 0.1, f: [n(12) * 1.005, n(31) * 1.005, 1.5], d, a: d * 0.7, k: 0, r: 0.012, g: 0.25, am: [7, 0.8, 26]}, ...m.voice([n(0), n(19), 1.5], 0, d, 0.55, {a: d * 0.6, k: 0, r: 0.012})]; },
            beam: (n, m, T) => { const d = T + 0.28, more = {k: 0, r: 0.3, a: 0.012}; return [{w: 'saw', f: n(-12), d, g: 1.3, bp: [1300, 760], q: 0.9, drive: 1, ...more}, {w: 'saw', f: n(-12) * 1.013, d, g: 0.6, lp: 1500, ...more}, {w: 'pulse', duty: 0.3, f: n(0) * 0.995, d, g: 0.4, bp: [1300, 800], q: 1.6, am: [31, 0.85], ...more}, ...m.voice(n(0), 0, d, 0.6, more), {w: 'noise', bp: [2200, 500], q: 0.8, d: 0.16, k: 4, g: 1}]; },
            /* What such a boss throws besides its beams: a splinter of the same buzz. */
            hit: (n, m, i) => [{w: 'saw', f: [n([12, 7, 14, 5][i]), n(-12), 0.35], d: 0.16, a: 0.003, k: 2.5, g: 1, bp: [2400, 700], q: 1.4, drive: 1}, {w: 'pulse', duty: 0.3, f: n(-12), t: 0.02, d: 0.16, k: 2, g: 0.6, bp: [1300, 700], q: 1.6, am: [31, 0.85]}, ...m.voice(n(0), 0, 0.14, 0.45)]
        },
        /* Beads on strings: more and more of them, then they fall. */
        curtain: {
            warn: (n, m, T) => [{w: 'grain', f: [m.grain[0], m.grain[1]], grain: [14, 130], tick: m.grain[2], d: T, a: T * 0.3, k: 0, r: 0.05, g: 1.4}, ...swell(m.voice(n(7), 0, T, 0.22), {k: 3})],
            hit: (n, m, i) => [{w: 'grain', f: [m.grain[0], m.grain[1]], grain: [260, 60], tick: m.grain[2], d: 0.17, k: 3, g: 1.2}, ...m.voice(n([0, 7, 5, 2][i]), 0, 0.12, 0.45)]
        },
        /* A bell, first turned round, then struck: it opens outward. */
        ring: {
            warn: (n, m, T) => [...swell([{f: n(0), d: T, k: 5, g: 0.6}, {f: n(12) * 1.19, d: T, k: 6, g: 0.4}, {f: n(24) * 1.06, d: T, k: 7, g: 0.25}]), ...swell(m.voice(n(0), 0, T, 0.8))],
            hit: (n, m, i) => { const f = n([0, 5, -5, 7][i]); return [{f: [f, f * 1.03], d: 0.55, k: 5, g: 0.7}, {f: [f * 2.38, f * 2.9, 0.6], d: 0.42, k: 5, g: 0.4, am: [9, 0.4, 21]}, {f: [f * 4.1, f * 5.6, 0.6], d: 0.26, k: 5, g: 0.18}, ...m.voice(f, 0, 0.3, 0.45)]; }
        },
        /* Nervous ticking that speeds up; then two quick knocks at you. */
        aimed: {
            warn: (n, m, T) => { const all = []; for (let t = 0, gap = 0.17, i = 0; t < T - 0.05; t += gap, gap = max(0.045, gap * 0.82), i++) all.push({w: 'tri', f: [n(i & 1 ? 17 : 12) * 1.4, n(i & 1 ? 17 : 12), 0.4], t, d: 0.035, k: 4, g: 0.8}, {w: 'noise', bp: m.air[1], q: 2, t, d: 0.02, g: 0.7}); return [...all, ...swell(m.voice(n(5), 0, T, 0.2))]; },
            hit: (n, m, i) => [...m.voice([n([12, 7, 14, 12][i]), n([5, 0, 7, 0][i]), 0.6], 0, 0.11, 0.9), ...m.voice([n([7, 5, 12, 7][i]), n([0, -5, 5, -5][i]), 0.6], 0.055, 0.15, 0.8)]
        },
        /* Something is wound up and turns: a whirr that comes round faster. */
        spiral: {
            warn: (n, m, T) => [...m.voice([n(-5), n(7)], 0, T, 0.8, {a: T * 0.4, k: 0, r: 0.05, am: [4, 0.95, 17]}), {w: 'noise', bp: m.air, q: 2, d: T, a: T * 0.4, k: 0, r: 0.05, g: 0.8, am: [4, 0.95, 17]}],
            hit: (n, m, i) => [...m.voice([n([0, 2, 5, 7][i]), n([5, 7, 12, 12][i])], 0, 0.15, 0.9, {a: 0.03, k: 3}), {w: 'noise', bp: m.air, q: 2.5, d: 0.13, a: 0.04, k: 3, g: 0.5}]
        },
        /* It falls, whistling, and lands: a soft "whump" with weight. */
        bomb: {
            warn: (n, m, T) => [{f: [n(29), n(7), 1.3], d: T, a: 0.06, k: 0, r: 0.04, g: 0.6, vib: [6, 0.3]}, ...m.voice([n(17), n(-5), 1.3], 0, T, 0.35, {a: 0.08, k: 0, r: 0.04})],
            hit: (n, m, i) => [{w: 'tri', f: [n(7), n(-17), 0.45], d: 0.36, k: 4, g: 1.3, drive: 0.8}, {w: 'noise', lp: [1500, 180], d: 0.3, k: 4, g: 1.2}, ...m.voice(n([-12, -5, -7, -12][i]), 0.02, 0.32, 0.5)]
        },
        /* Air is drawn in, and let out past you. */
        dash: {
            warn: (n, m, T) => [breath([m.air[0], m.air[1] * 1.3], 0, T * 0.92, 1.2), ...m.voice([n(-5), n(5), 2], 0, T * 0.92, 0.25, {a: T * 0.7, k: 0, r: 0.04})],
            hit: (n, m, i) => [{w: 'noise', bp: [m.air[1] * 1.5, m.air[0] * 0.8], q: 1.1, d: 0.34, a: 0.05, k: 2.6, g: 1.5}, ...m.voice([n(12), n([0, -5, 2, -7][i])], 0, 0.26, 0.35)]
        },
        /* Somebody is called: chatter turned round, and its answer the right way. */
        summon: {
            warn: (n, m, T) => swell([0, 5, 2, 7, 0, 7, 5].flatMap((s, i, all) => m.voice([n(s + 5), n(s)], i * T / all.length, T / all.length * 0.9, 0.8, {k: 4})).concat({w: 'noise', bp: m.air, q: 2, d: T, k: 0, a: 0.05, g: 0.2, am: [13, 0.9]})),
            hit: (n, m, i) => [0, 7, 5].flatMap((s, j) => m.voice([n(s), n(s + [5, 2, 7, 4][i])], j * 0.06, 0.07, 0.8))
        },
        /* Someone takes a breath and has two notes to say. */
        voice: {
            warn: (n, m, T) => [breath([420, 900], 0, T * 0.4, 0.5), ...m.voice([n(0), n(2)], T * 0.32, T * 0.3, 0.8, {a: 0.05, k: 1.5}), ...m.voice([n(5), n(0)], T * 0.62, T * 0.38, 0.9, {a: 0.05, k: 2}), ...FORMANT(n(-12), T * 0.3, T * 0.68, 0.5)],
            hit: (n, m, i) => [...m.voice(n([0, 5, 2, 7][i]), 0, 0.2, 0.7, {a: 0.02, k: 3}), ...FORMANT(n([-12, -7, -10, -5][i]), 0, 0.24, 0.8)]
        },
        /* Counted in like a band: three beats, and then every row is one. */
        row: {
            warn: (n, m, T) => [0, 1, 2].flatMap(i => [...m.voice(n(i === 2 ? 12 : 5), i * T / 3, T / 3 * 0.7, 0.9), {w: 'tri', f: [n(12), n(0), 0.4], t: i * T / 3, d: 0.09, k: 4, g: 0.8}]),
            hit: (n, m, i) => [{w: 'tri', f: [n(5), n(-12), 0.4], d: 0.14, k: 4, g: 1.1}, {w: 'noise', bp: m.air, q: 1, d: 0.06, k: 4, g: 0.8}, ...m.voice(n([0, 7, 0, 5][i]), 0, 0.2, 0.6)]
        },
        /* The opposite of danger: warm, golden, open. For what the ship should fly into. */
        collide: {
            warn: (n, m, T) => [0, 7, 12, 14, 19].flatMap((s, i) => [{f: n(12 + s), t: i * T / 7, d: T * 0.6, k: 4, g: 0.6}, {w: 'tri', f: n(s), t: i * T / 7, d: T * 0.55, a: 0.02, k: 3, g: 0.4}]),
            hit: (n, m, i) => [0, 7, 12, 19].flatMap((s, j) => [{f: n(12 + s + [0, 2, 0, 5][i]), t: j * 0.03, d: 0.4, k: 4, g: 0.6}, {w: 'tri', f: n(s), t: j * 0.03, d: 0.3, k: 3, g: 0.35}])
        }
    };
    /* Half a word, through a mouth that shuts. */
    function FORMANT(f, t, d, g) { return [[560, 380, 6], [1050, 780, 8]].map(([from, to, q], i) => ({w: 'saw', f: [f * 1.04, f], t, d, g: g * (i ? 0.5 : 1), a: 0.03, k: 2, bp: [from, to], q})); }

    /* The ordinary small shots of a world share one quiet sound. A captor's pull and a diver have their two parts too. */
    const COMMON = {
        small: (n, m, i) => [...m.voice([n([5, 7, 2, 0][i]), n([0, 0, -5, -5][i]), 0.6], 0, 0.08, 0.8, {k: 5}), {w: 'noise', bp: m.air, q: 1.5, d: 0.04, k: 5, g: 0.5}],
        rock: (n, m) => [{w: 'noise', bp: [700, 240], q: 1.4, d: 0.5, a: 0.12, k: 2, g: 1, am: [15, 0.7]}, ...m.voice([n(5), n(-7)], 0, 0.45, 0.3, {a: 0.1})],
        pull: (n, m, T) => [...m.voice([n(0), n(7)], 0, T, 0.6, {a: 0.08, k: 0, r: 0.25, am: [9, 0.9]}), {w: 'saw', f: [n(-12), n(-5)], d: T, bp: [700, 1100], q: 2, a: 0.1, k: 0, r: 0.25, g: 0.6, vib: [9, 1]}],
        call: (n, m, T) => [{f: [n(5), n(17), 1], d: T, a: T * 0.5, k: 0, r: 0.03, g: 0.7, vib: [14, 1.2]}, ...m.voice([n(0), n(12), 1], 0, T, 0.4, {a: T * 0.6, k: 0, r: 0.03})]
    };

    const WORLDS = {
        w1: 'water', w2: 'brass', w3: 'paper', w4: 'leaf', w5: 'stone', w6: 'choir', w7: 'metal', w8: 'china', w9: 'throat', w10: 'rubber',
        w11: 'paper', w12: 'china', w13: 'void', k1a: 'water', k1b: 'wool', k1c: 'leaf', k2a: 'pot', k2b: 'paper', k2c: 'metal', k5a: 'metal', k3a: 'china', k3b: 'canvas', k3c: 'china', k4a: 'leaf', k4b: 'brass', k4c: 'wool', k4d: 'wool'
    };
    /* boss: [material, {attack: family}]. The second half waits for bosses and mini bosses that are painted but not in the game yet. */
    const ATTACKS = {
        b1: ['water', {rings: 'ring', drip: 'curtain', swell: 'spiral', moonshine: 'laser', foam: 'curtain 5', bubbles: 'ring 5', undertow: 'dash', 'ebb and flow': 'curtain -5', 'moon pull': 'summon', 'little jellies': 'bomb'}],
        b2: ['brass', {march: 'row', cymbals: 'ring', roll: 'aimed', wheel: 'spiral', 'confetti rain': 'curtain', juggling: 'bomb', trapeze: 'dash'}],
        b3: ['paper', {lines: 'row', flutter: 'curtain', notes: 'aimed', chapter: 'spiral', spelling: 'voice', binding: 'summon', drawers: 'row 5'}],
        b4: ['leaf', {petals: 'curtain', gaze: 'aimed', pollen: 'bomb', unfold: 'spiral', sowing: 'curtain 5', regard: 'ring', bramble: 'spiral -5'}],
        b5: ['stone', {tiles: 'row', corners: 'spiral', plumb: 'bomb', stairs: 'curtain', pillars: 'laser', 'one line': 'dash', reflection: 'summon', scaffold: 'row 5'}],
        b6: ['choir', {canon: 'voice', chord: 'row', descant: 'laser', breath: 'dash', strings: 'spiral', echo: 'voice 5', amen: 'ring'}],
        b7: ['metal', {volley: 'row', spread: 'curtain', memory: 'aimed', halo: 'ring', pass: 'laser', copy: 'summon', ambush: 'dash', 'both of us': 'row 5'}],
        final: ['canvas', {lash: 'spiral', blink: 'ring', pool: 'ring 5', pierside: 'row', margin: 'curtain', regard: 'aimed', steps: 'curtain 5', verse: 'voice', stare: 'laser', tears: 'curtain -5', everything: 'spiral 5', moons: 'bomb', seen: 'aimed 5'}],
        b8: ['china', {forks: 'aimed', crumbs: 'curtain', plates: 'spiral', moths: 'summon', 'best china': 'bomb', 'laying the table': 'row'}],
        b9: ['throat', {say: 'voice', spit: 'aimed', chew: 'row', stammer: 'summon', hiccup: 'bomb'}],
        last: ['void', {spiral: 'spiral', tears: 'curtain', arms: 'aimed', peer: 'bomb', howl: 'voice', snow: 'curtain 7', cards: 'aimed 5', encore: 'summon', applause: 'curtain 5', jingle: 'aimed 7', 'door prize': 'bomb 5', rerun: 'spiral 5', ghosting: 'summon 5', 'wrong cards': 'aimed -5', laugh: 'ring', 'stand by': 'row', shed: 'curtain -5', 'loose tape': 'spiral 7', hum: 'ring 5', signal: 'curtain 2', 'are you still': 'voice 5', 'small moons': 'bomb 7', 'crumbs for you': 'curtain 12'}],
        b10: ['rubber', {candles: 'aimed', balloons: 'bomb', confetti: 'curtain', streamers: 'spiral', horns: 'voice', 'a slice each': 'row'}],
        b11: ['paper', {glances: 'aimed', 'nobody move': 'dash', dust: 'curtain', retouched: 'summon', 'shutter speed': 'row', enlarged: 'bomb', 'long exposure': 'spiral'}],
        b12: ['china', {winks: 'aimed', likewise: 'summon', seam: 'laser', petals: 'ring', 'one of us': 'dash', folded: 'row'}],
        bk1a: ['water', {whistle: 'aimed', 'small fry': 'summon', bomb: 'bomb', 'one each': 'curtain', lanes: 'row', 'on your marks': 'row 7'}],
        bk1b: ['wool', {sleeves: 'aimed', wool: 'summon', lint: 'curtain', mending: 'spiral', purl: 'row', unravelled: 'curtain 5', 'knit one': 'ring', 'cable stitch': 'dash', 'dropped stitches': 'row 5'}],
        bk1c: ['leaf', {sun: 'ring', airmail: 'dash', shower: 'curtain', 'cut-outs': 'summon', change: 'aimed', 'four winds': 'curtain 5'}],
        k2a: ['pot', {ladle: 'aimed', spitting: 'bomb', noodles: 'spiral', simmer: 'row', dumplings: 'summon', 'boiling over': 'curtain'}],
        k2b: ['paper', {strips: 'curtain', folding: 'summon', snipping: 'aimed', waning: 'ring', flutter: 'curtain 5', 'let down': 'row'}],
        k5a: ['metal', {pinch: 'aimed', 'small change': 'curtain', 'rolls over': 'ring', 'carry the one': 'row', 'cut and paste': 'summon', traces: 'spiral'}],
        k2c: ['metal', {quarrel: 'aimed', dancing: 'spiral', bunting: 'row', wheels: 'spiral 5', crossing: 'curtain', loadstones: 'dash', 'second ring': 'ring'}],
        verger: ['leaf', {censer: 'dash', psalm: 'voice', strew: 'curtain', roots: 'bomb', prune: 'aimed'}], stationmaster: ['brass', {whistle: 'ring', luggage: 'summon', 'minute hand': 'spiral', returns: 'dash', 'not in service': 'curtain'}],
        neighbor: ['wool', {gossip: 'voice', post: 'aimed', sprinkler: 'spiral', drapes: 'curtain', hedge: 'row'}], coats: ['wool', {buttons: 'curtain', moths: 'summon', scarf: 'dash', reach: 'laser', hangers: 'spiral', 'the whole rail': 'row'}],
        k3a: ['china', {rounds: 'aimed', 'one each': 'curtain', torch: 'spiral', keys: 'ring', 'tickets please': 'dash', 'lights out': 'row'}], k3b: ['canvas', {swabs: 'aimed', 'it runs': 'curtain', stroke: 'dash', dots: 'row', 'a fine line': 'spiral', craquelure: 'ring'}],
        k3c: ['china', {spoons: 'aimed', sugar: 'curtain', saucers: 'spiral', 'a small bow': 'ring', 'the good china': 'bomb', 'to your health': 'row'}],
        /* Behind the last stage. Everybody there keeps the sound of whoever is copied (guest() in shooter-x2-glitch.js). */
        static: ['static', {dealing: 'aimed 5', applause: 'curtain 5', jingle: 'aimed 7', 'the weather': 'curtain', 'the kitchen': 'bomb', 'the wheel': 'spiral', 'the test card': 'row', 'the rerun': 'summon', laughter: 'ring', 'rain in the kitchen': 'curtain -5', 'cards on the card': 'row 5'}],
        x2: ['china', {garland: 'ring', lace: 'curtain', light: 'row', fingers: 'dash', eyes: 'aimed', echo: 'summon', shards: 'ring 7', mirrors: 'dash 5', tube: 'voice', one: 'bomb', rise: 'curtain 5', doors: 'spiral', rose: 'spiral 7', hush: 'ring -5', turn: 'collide'}],
        xt: ['china', {lanterns: 'ring', candy: 'spiral', coral: 'curtain 5', panes: 'aimed', rockets: 'bomb'}],
        xg: ['static', {glitch: 'summon'}], x3: ['void', {void: 'voice'}],
        xs: ['china', {smile: 'row', yawn: 'ring', glare: 'aimed', tears: 'curtain', leak: 'curtain -7'}],
        urchin: ['water', {shed: 'ring'}]
    };
    ATTACKS.xl = ['static', {...ATTACKS.last[1], 'blank cards': 'aimed 5', 'the empty hall': 'curtain 9', 'the wrong weather': 'bomb', 'he leaves again': 'dash'}]; // the same host, heard through a set that is badly tuned
    /* The small bosses attack while they move; what they do is named in their signs. */
    Object.assign(ATTACKS, {
        bell: ['water', {push: 'ring'}], eel: ['water', {spray: 'spiral'}], lanterns: ['paper', {flash: 'curtain', retort: 'aimed'}], clam: ['water', {fan: 'curtain', pearl: 'bomb'}],
        jack: ['brass', {spring: 'bomb'}], metronome: ['brass', {swing: 'row'}], wheel: ['brass', {darts: 'aimed', pop: 'ring'}], stilts: ['brass', {step: 'aimed'}],
        pen: ['paper', {line: 'aimed'}], partners: ['paper', {whirl: 'row'}], stamp: ['paper', {press: 'dash', drip: 'curtain'}], worm: ['paper', {burst: 'spiral', spit: 'aimed'}],
        can: ['pot', {water: 'curtain'}], snail: ['leaf', {spit: 'row', house: 'ring'}], trio: ['leaf', {mouth: 'aimed'}], crow: ['leaf', {straw: 'curtain', swoop: 'dash'}],
        candles: ['stone', {drip: 'curtain'}], lift: ['stone', {throw: 'bomb'}], slinky: ['metal', {land: 'row'}], organ: ['choir', {pipe: 'voice'}], gargoyle: ['stone', {gravel: 'curtain', spit: 'dash'}],
        scissors: ['metal', {snip: 'aimed'}], cushion: ['wool', {pins: 'ring'}], zipper: ['metal', {teeth: 'curtain', tear: 'bomb'}], spool: ['wool', {thread: 'spiral'}],
        spot: ['metal', {light: 'aimed', heat: 'ring'}], bags: ['canvas', {sand: 'bomb'}], puppet: ['canvas', {limb: 'aimed'}],
        cuckoo: ['brass', {hands: 'spiral', call: 'summon'}], umbrella: ['canvas', {rain: 'curtain', stab: 'dash'}], cloche: ['china', {knock: 'bomb'}], dolls: ['china', {shell: 'ring', stare: 'summon'}],
        teeth: ['china', {chatter: 'row', drool: 'curtain'}], pill: ['throat', {grains: 'aimed', snap: 'ring'}], gum: ['rubber', {bang: 'bomb', gasp: 'aimed'}], tail: ['throat', {turn: 'dash', burst: 'ring'}],
        pelican: ['water', {order: 'bomb'}], giraffe: ['china', {sip: 'curtain', lumps: 'aimed'}], meerkats: ['canvas', {peek: 'summon'}],
        flamingo: ['rubber', {puff: 'aimed', leak: 'spiral'}], bucket: ['metal', {fling: 'aimed', rattle: 'ring'}], heron: ['paper', {mark: 'row', again: 'summon'}],
        whisk: ['metal', {stir: 'spiral', froth: 'bomb'}], lobster: ['china', {stroke: 'row', splash: 'aimed'}], dishes: ['china', {slide: 'dash', wobble: 'curtain'}],
        easel: ['paper', {dab: 'aimed', run: 'curtain'}], tube: ['rubber', {squirt: 'voice', drop: 'bomb'}], fruit: ['pot', {land: 'ring', pips: 'aimed'}],
        mittens: ['wool', {clap: 'bomb', stitches: 'row'}], sheep: ['wool', {baa: 'voice', shake: 'ring'}], cat: ['wool', {bat: 'dash'}],
        chameleon: ['brass', {blow: 'voice', bits: 'curtain'}], cake: ['pot', {candle: 'aimed', slice: 'row'}], chair: ['metal', {unfold: 'bomb', scoot: 'dash'}],
        seesaw: ['canvas', {thump: 'bomb', squeak: 'aimed'}], bumpers: ['metal', {bump: 'collide', horn: 'voice'}], ducks: ['metal', {quack: 'aimed', row: 'row'}],
        turnstile: ['metal', {coins: 'spiral', change: 'bomb'}], runner: ['paper', {spill: 'dash', steam: 'aimed'}], hammock: ['canvas', {snore: 'voice', turn: 'row'}],
        cloudlet: ['water', {shower: 'curtain', puddle: 'bomb'}], rooster: ['brass', {point: 'aimed', winds: 'ring'}], press: ['leaf', {squeeze: 'dash', petals: 'curtain'}],
        twins: ['paper', {mirror: 'ring', whisper: 'voice'}], whale: ['water', {spout: 'spiral', slap: 'dash'}], rocker: ['stone', {nod: 'row', heel: 'curtain'}],
        poodle: ['leaf', {burst: 'ring', clippings: 'curtain'}], phone: ['brass', {dial: 'spiral', ring: 'summon'}], mailbox: ['paper', {letters: 'aimed', catalog: 'bomb'}],
        level: ['water', {slip: 'dash', pop: 'aimed'}], hourglass: ['stone', {sand: 'curtain', turnover: 'dash'}], sofa: ['canvas', {left: 'row', right: 'dash', pivot: 'aimed'}],
        coins: ['brass', {jackpot: 'curtain', lick: 'aimed'}], offbyone: ['canvas', {bellow: 'voice', prongs: 'curtain'}], wireframe: ['metal', {vertices: 'row', charge: 'dash'}],
        skep: ['leaf', {hum: 'voice', sting: 'aimed'}], goat: ['leaf', {chew: 'row', butt: 'bomb'}], tortoise: ['choir', {toll: 'ring', again: 'summon', sigh: 'aimed'}],
        mop: ['water', {swish: 'row', splash: 'ring'}], lights: ['china', {short: 'summon', flicker: 'curtain'}], ironing: ['metal', {steam: 'voice', press: 'row'}],
        strip: ['paper', {flash: 'summon'}], slides: ['metal', {slide: 'summon', click: 'curtain'}], screen: ['canvas', {toss: 'bomb', swap: 'row'}],
        taps: ['metal', {stamp: 'bomb', roll: 'row'}], tandem: ['brass', {bell: 'aimed', spokes: 'spiral'}], royal: ['choir', {decree: 'row', amend: 'dash'}],
        clapper: ['stone', {clap: 'bomb', retake: 'summon'}], gramophone: ['brass', {song: 'spiral', skip: 'row'}], hats: ['canvas', {toss: 'dash', back: 'aimed'}]
    });

    /* Uncle Static's own attacks, at his desk and behind the glass. Most of his hits are recordings (HOST in js/shooter-music.js), these are his warnings. */
    const HOSTED = new Set([...Object.keys(ATTACKS.static[1]), 'blank cards', 'the empty hall', 'the wrong weather', 'he leaves again', 'rerun', 'laugh', 'wrong cards', 'shed', 'hum', 'signal']);
    /* Attacks that any boss may borrow (shooter-layers.js), low, so that they stand apart from its own. The last three run together with another attack. */
    const SHARED = {stairway: 'row -7', river: 'curtain -7', lattice: 'spiral -7', marks: 'aimed -5', rain: 'curtain 12', cross: 'summon -7'};

    const LAYERS = ['marks', 'rain', 'cross'];

    /* What Void does in the last phase (shooter-x2-void-acts.js): the game knows it as one attack, so each act says itself when it is announced.
       [material, family, half tones, seconds]: the seconds of the longest warning on any difficulty; a shorter one is heard from further in, and ends the same. */
    const VOID = {
        spray: ['throat', 'aimed', -3, 2.4], laser: ['void', 'laser', 0, 2.7], bounce: ['stone', 'dash', -5, 2.1], wave: ['leaf', 'curtain', -7, 2.4], fire: ['pot', 'bomb', 0, 2.1], glass: ['china', 'ring', 7, 3],
        faces: ['choir', 'summon', 0, 2.45], glitch: ['static', 'row', 0, 2.1], drain: ['water', 'spiral', -5, 2.1], gates: ['metal', 'ring', -5, 2.65], lamp: ['brass', 'collide', -5, 2.1], scrawl: ['paper', 'voice', 5, 2.55]
    };

    /* The same for those who look after the Shell (shooter-x2-shell.js), and for the glove with its tape. */
    const SHELL = {door: ['stone', 'bomb', 0, 1.6], ladder: ['leaf', 'row', -5, 1.6], moth: ['paper', 'dash', 5, 1.6], umbrella: ['canvas', 'spiral', 0, 1.6], choir: ['choir', 'voice', 0, 1.6], tape: ['wool', 'summon', 5, 4.6]}, ESSENCE = {
        dart: ['wool', 'dash', 5, 1.6], stare: ['brass', 'laser', 5, 2.1], away: ['paper', 'aimed', 5, 1.3], wide: ['choir', 'ring', -5, 1.3], blink: ['wool', 'bomb', -5, .7],
        fall: ['void', 'spiral', -7, 2.3], heave: ['stone', 'collide', -7, 1.3], ring: ['choir', 'ring', -7, 2.7], grab: ['void', 'collide', -5, 1.6], shut: ['choir', 'voice', -5, 2.1]
    }, CALLED = {x3: {...VOID, ...ESSENCE}, xs: SHELL};

    /* {material, family, step} for an attack. `known` says whether somebody chose it. */
    function find(boss, id, world, own) {
        if (CALLED[boss]?.[id]) { const [material, family, step] = CALLED[boss][id]; return {material, family, step, known: true}; }
        const [material = WORLDS[world] || 'canvas', list = {}] = ATTACKS[boss] || [], [family, step = 0] = (own || list[id] || SHARED[id] || 'curtain').split(' ');
        return {material: (boss === 'xl' || boss === 'static') && HOSTED.has(id) ? 'set' : material, family: FAMILIES[family] ? family : 'curtain', step: +step, known: !!(own || list[id] || SHARED[id]), ...(LATE[boss] && {most: LATE[boss]})};
    }
    /* They sit on the fifth of the key below the ship's home note: it fits, and it wants to go somewhere. A step also moves the noises. */
    const notes = (home, step = 0) => s => home / 2 * 2 ** (fit(s + step + 7) / 12);
    const of = (name, step = 0) => { const m = MATERIALS[name] || MATERIALS.canvas, k = 2 ** (step / 12); return step ? {...m, air: [m.air[0] * k, m.air[1] * k], grain: [m.grain[0] * k, m.grain[1] * k, m.grain[2]]} : m; };
    /* A laser throws small shots too: they knock. */
    /* Where a whole channel changes first, the call waits until the marks are there: it still ends when it hurts. */
    const LATE = {static: 1.2};
    const warn = ({material, family, step, most = Infinity}, {home, length}) => { const wait = Math.max(0, length - most), all = FAMILIES[family].warn(notes(home, step), of(material, step), length - wait); return wait ? all.map(l => ({...l, t: (l.t || 0) + wait})) : all; };
    /* The rough middle that every enemy has: it is what a phone can still play of the low ones. */
    const grit = (n, m, d) => { const at = max(760, min(1500, (m.air[0] * m.air[1]) ** 0.5)); return {w: 'pulse', duty: 0.2, f: n(-5), d, a: 0.004, k: 4, g: 1.1, bp: [at * 1.3, at * 0.8], q: 1.2, am: [33, 0.5]}; };
    const hit = ({material, family, step}, {home, v = 0}) => { const n = notes(home, step), m = of(material, step), layers = (FAMILIES[family].hit || FAMILIES.aimed.hit)(n, m, v % HITS); return family === 'collide' ? layers : [...layers, grit(n, m, layers.reduce((end, l) => max(end, (l.t || 0) + l.d), 0) * 0.8)]; };
    const beam = (material, {home, length}) => FAMILIES.laser.beam(notes(home), of(material), length), whine = (material, {home, length}) => FAMILIES.laser.warn(notes(home, 5), of(material), length);
    const common = (what, material, {home, v = 0, length = 0}) => { const n = notes(home), m = of(material), layers = COMMON[what](n, m, length || v % HITS); return what === 'small' ? [...layers, grit(n, m, 0.07)] : layers; };

    return {HITS, FAMILIES, MATERIALS, COMMON, WORLDS, ATTACKS, VOID, ESSENCE, SHELL, CALLED, SHARED, LAYERS, HOSTED, find, warn, hit, beam, whine, common};
});

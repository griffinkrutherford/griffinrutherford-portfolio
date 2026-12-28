/*
 * What every shot of the player in Kaleidovoid sounds like. Only recipes: js/arcade-synth.js makes the sounds, js/shooter-ears.js plays them.
 * One rule: a power-up has a gesture that can be told with closed eyes, and a mixture is both of its parents at once plus one small sign of its own.
 * The ships at the side have short voices of their own; two of them fused are both voices together. More power is more body, never more volume.
 *
 *   pew(id, {home, v, soft, spec})   layers for a shot. id: 'plain', a power-up, 'a+b', or something new, which is then read off its `spec`
 *   wing(id, {home, v, act})         the voice of a fighter at the side; act: when it uses its trait
 *   shell({home, v})                 its answer from something made of porcelain
 *   piece(look, {home, v})           petals, seeds, panes: what flies without being fired
 * home is the home note of the music in hertz. Notes are only ever the home note, its second, fourth and fifth: they fit major and minor.
 * There are VARIANTS of each, on different notes; soft ones are shorter and rounder, for the second shot and all that follow.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterPews = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const VARIANTS = 5, STEPS = [0, 7, 2, -5, 5];
    const move = (layers, t, g = 1) => layers.map(l => ({...l, t: (l.t || 0) + t, g: (l.g ?? 1) * g}));
    const pluck = (f, t, d = 0.1, g = 1, w = 'tri') => ({w, f: [f * 1.06, f, 0.3], t, d, g, k: 6});
    const ping = (f, t, d, g = 1) => [{f, t, d, g, k: 6}, {f: f * 2.76, t, d: d * 0.6, g: g * 0.35, k: 7}, {f: f * 5.4, t, d: d * 0.35, g: g * 0.16, k: 7}];

    /* n(half tones): the note that far from this shot's own. v: which variant. */
    const POWERS = {
        /* A short bright "pew". */
        plain: n => [{w: 'pulse', duty: 0.25, f: [n(12) * 3.4, n(12), 0.55], d: 0.085, k: 4, g: 0.8}, {f: [n(24), n(12), 0.6], d: 0.1, g: 0.5}],
        /* Three notes strummed. */
        prism: n => [0, 7, 12].flatMap((s, i) => [pluck(n(12 + s), i * 0.026, 0.085, 0.9 - i * 0.1), {w: 'pulse', duty: 0.12, f: [n(12 + s) * 1.6, n(12 + s), 0.4], t: i * 0.026, d: 0.05, g: 0.35}]),
        /* A pew inside a round glow. */
        halo: n => [{w: 'tri', f: [n(24), n(12), 0.5], d: 0.09, g: 0.7}, {f: n(12), d: 0.2, a: 0.025, k: 3, g: 0.6, am: [22, 0.5]}, {f: n(19), d: 0.2, a: 0.04, k: 3, g: 0.35}],
        /* The pew, and the pew again from further away. */
        echo: n => [0, 0.075, 0.15].flatMap((t, i) => [{w: 'pulse', duty: 0.4, f: [n(12) * 2.4, n(12), 0.5], t, d: 0.06, k: 4, g: [0.9, 0.5, 0.26][i], lp: [6500 - i * 2300, 3000 - i * 800]}]),
        /* A pew that melts downward. */
        slow: n => [{w: 'tri', f: [n(24), n(7), 1.6], d: 0.2, a: 0.008, k: 2.5, vib: [9, 0.35]}, {f: [n(31), n(12), 1.4], d: 0.17, a: 0.01, k: 3, g: 0.3}],
        /* A chirp that bends upward, as if it had seen somebody. */
        lantern: n => [{f: [n(12), n(31), 1.3], d: 0.12, a: 0.03, k: 1.4, vib: [30, 0.5]}, {w: 'tri', f: [n(24), n(43), 1.3], d: 0.1, a: 0.01, k: 2.5, g: 0.28}],
        /* A glassy hum that swells. */
        comet: n => [{f: n(24), d: 0.17, a: 0.07, k: 1.6, g: 0.7, fm: [2.01, 0.35, 0]}, {f: n(24) * 1.012, d: 0.17, a: 0.08, k: 1.6, g: 0.5}, {w: 'noise', bp: [n(36), n(43)], q: 9, d: 0.16, a: 0.06, k: 2, g: 0.5}],
        /* A bud pops, and one petal drops out. */
        bloom: n => [{f: [n(0), n(26), 0.5], d: 0.045, k: 1.5, g: 1}, {w: 'noise', bp: [1600, 900], q: 1.4, d: 0.03, g: 0.9}, pluck(n(24), 0.05, 0.09, 0.45, 'sine'), pluck(n(19), 0.085, 0.08, 0.28, 'sine')],
        /* A drop into water: "bloop". */
        tide: n => [{f: [n(12), n(5), 1], d: 0.03, g: 0.6}, {f: [n(7), n(31), 2], t: 0.022, d: 0.085, a: 0.03, k: 1, g: 1}, {w: 'noise', lp: [1800, 500], d: 0.05, g: 0.25}]
    };
    /* The one small sign that only this mixture has. */
    const SIGNS = {
        'prism+halo': n => ping(n(31), 0.05, 0.22, 0.6), 'prism+echo': n => [36, 31, 24, 31, 36].map((s, i) => pluck(n(s), 0.03 + i * 0.024, 0.06, 0.4, 'sine')),
        'prism+slow': n => [0, 7, 12].map(s => ({w: 'saw', f: n(s), d: 0.26, a: 0.11, k: 2, g: 0.3, lp: [900, 3200]})), 'prism+lantern': n => [24, 31, 26].map((s, i) => ({f: [n(s), n(s + 4 - i * 4), 1], t: i * 0.045, d: 0.09, a: 0.01, vib: [17 + i * 5, 0.8], g: 0.4})),
        'prism+comet': n => [12, 19, 24, 31, 36].map(s => ({f: n(s), d: 0.2, a: 0.03, k: 2, g: 0.3})), 'prism+bloom': n => [24, 26, 31, 36].map((s, i) => pluck(n(s), 0.05 + i * 0.018, 0.09, 0.35)),
        'prism+tide': n => [{w: 'noise', bp: [700, 2600], q: 2.5, d: 0.16, a: 0.05, k: 2, g: 0.8, am: [16, 0.9]}], 'halo+echo': n => [19, 24, 19].map((s, i) => ({w: 'tri', f: n(s), t: 0.05 * i, d: 0.07, a: 0.008, g: 0.45, lp: 2600})),
        'halo+slow': n => [{f: n(0), d: 0.3, a: 0.09, k: 2, g: 0.6}, {f: n(0) * 1.006, d: 0.3, a: 0.09, k: 2, g: 0.6}], 'halo+lantern': n => [{w: 'grain', f: [1500, 3200], grain: [90, 40], tick: 0.006, d: 0.14, k: 2, g: 0.7}],
        'halo+comet': n => [{w: 'noise', bp: [600, 3400], q: 1.6, d: 0.17, a: 0.02, k: 2.4, g: 0.8, am: [34, 0.7]}], 'halo+bloom': n => [{w: 'noise', hp: [3200, 5200], d: 0.19, a: 0.05, k: 2, g: 0.4}],
        'halo+tide': n => [{f: [n(-5), n(-12)], d: 0.2, a: 0.02, k: 2.5, g: 0.7}, {w: 'noise', lp: [500, 1400], d: 0.18, a: 0.07, k: 2, g: 0.6}], 'echo+slow': n => [{w: 'tri', f: [n(24), n(12), 1], d: 0.24, a: 0.004, k: 5, g: 0.5, rev: true}],
        'echo+lantern': n => [{f: [n(12), n(17), 1], d: 0.24, a: 0.06, k: 1.6, g: 0.6, vib: [7, 1.1]}], 'echo+comet': n => [{w: 'pulse', duty: 0.25, f: [n(12), n(12) * 3], t: 0.05, d: 0.15, k: 4, g: 0.45, rev: true}],
        'echo+bloom': n => [24, 26, 31, 33].map((s, i) => pluck(n(s - (i > 1 ? 9 : 0)), 0.06 + i * 0.045, 0.07, 0.4, 'sine')), 'echo+tide': n => [{f: [n(5), n(0)], d: 0.26, a: 0.08, k: 1.8, g: 0.6, am: [11, 0.9]}],
        'slow+lantern': n => [36, 43, 38, 45].map((s, i) => ({f: n(s) / 2, t: 0.02 + i * 0.05, d: 0.045, a: 0.006, g: 0.4})), 'slow+comet': n => [{f: [n(0) * 1.6, n(-12), 0.5], d: 0.34, a: 0.004, k: 3.4, g: 1.5}, {w: 'noise', bp: [2400, 700], q: 1.1, d: 0.3, a: 0.02, k: 3, g: 0.6}, ...ping(n(24), 0.02, 0.2, 0.35)],
        'slow+bloom': n => [...ping(n(31), 0.03, 0.2, 0.5), ...ping(n(36), 0.075, 0.16, 0.35)], 'slow+tide': n => [{w: 'tri', f: [n(7), n(-5), 2], d: 0.28, a: 0.03, k: 1.8, g: 0.5, lp: [2200, 500]}],
        'lantern+comet': n => [{w: 'saw', f: [n(24), n(43), 0.7], d: 0.1, a: 0.003, k: 3, g: 0.45, hp: 1500}, {w: 'noise', hp: [5000, 7500], d: 0.07, k: 3, g: 0.35}], 'lantern+bloom': n => [{w: 'tri', f: n(12), d: 0.18, a: 0.02, k: 2, g: 0.5, am: [38, 0.95]}],
        'lantern+tide': n => [{f: [n(24), n(12), 1.2], d: 0.19, a: 0.03, k: 2, g: 0.4}, {f: [n(0), n(12), 1.2], d: 0.19, a: 0.03, k: 2, g: 0.5}], 'comet+bloom': n => [{w: 'noise', bp: [2800, 600], q: 1.4, d: 0.2, k: 2.6, g: 0.7}, pluck(n(31), 0.07, 0.06, 0.3), pluck(n(26), 0.12, 0.06, 0.25)],
        'comet+tide': n => [{w: 'noise', bp: [450, 1900], q: 0.8, d: 0.34, a: 0.12, k: 2.2, g: 1.6}, {f: [n(-12), n(-5)], d: 0.28, a: 0.06, k: 2.4, g: 0.8}], 'bloom+tide': n => [31, 26, 24].map((s, i) => ({f: [n(s) * 0.7, n(s), 0.6], t: 0.05 + i * 0.05, d: 0.06, a: 0.006, g: 0.4}))
    };
    /* Something that is on no list yet says by its spec what it does (see shooter-powers.js), and that has a sound. */
    const TRAITS = [
        [s => s.shots?.length > 2, POWERS.prism], [s => s.home > 0, POWERS.lantern], [s => s.big > 0, SIGNS['slow+comet']], [s => s.pass > 0 && !s.big, POWERS.comet], [s => s.burst, POWERS.bloom],
        [s => s.still > 0 || s.look === 'frost' || s.look === 'ice', n => ping(n(31), 0, 0.24)],
        [s => s.bounce, n => [...POWERS.plain(n), pluck(n(19), 0.09, 0.04, 0.6), pluck(n(24), 0.15, 0.04, 0.5)]],
        [s => s.zap || s.look === 'bolt', () => [{w: 'grain', f: [900, 5200], grain: [900, 120], tick: 0.003, d: 0.08, k: 3}, {w: 'noise', hp: [2600, 1200], d: 0.03, g: 1}]]
    ];

    /* How much of each it takes to be as loud as the others, measured: then no parent hides the other. */
    const EVEN = {
        plain: 0.82, prism: 1.04, halo: 1.24, echo: 0.86, slow: 0.66, lantern: 0.88, comet: 1.22, bloom: 1.01, tide: 1.12,
        'prism+halo': 0.98, 'prism+echo': 1.5, 'prism+slow': 2.48, 'prism+lantern': 2.04, 'prism+comet': 0.88, 'prism+bloom': 1.82, 'prism+tide': 11.22, 'halo+echo': 3.24, 'halo+slow': 0.8, 'halo+lantern': 2.4, 'halo+comet': 7.33, 'halo+bloom': 1.86, 'halo+tide': 1.06, 'echo+slow': 1.64, 'echo+lantern': 1.23, 'echo+comet': 1.32, 'echo+bloom': 2.04, 'echo+tide': 2.16, 'slow+lantern': 3.35, 'slow+comet': 0.36, 'slow+bloom': 1.02, 'slow+tide': 1.41, 'lantern+comet': 1.68, 'lantern+bloom': 2.75, 'lantern+tide': 1.14, 'comet+bloom': 2.11, 'comet+tide': 0.97, 'bloom+tide': 2.99
    }, EVEN_WINGS = {own: 0.87, star: 1.14, crab: 1.55, book: 4.47, moth: 1.4, bell: 0.8, ring: 0.72};

    function gesture(id, spec) {
        if (POWERS[id]) return POWERS[id];
        const [a, b] = id.split('+'), sign = SIGNS[id];
        if (sign) return n => [...move(POWERS[a](n), 0, EVEN[a]), ...move(POWERS[b](n), 0.012, EVEN[b]), ...move(sign(n), 0, EVEN[id] * 1.1)];
        const own = spec ? TRAITS.filter(([has]) => has(spec)).map(([, make]) => make) : []; let turn = 0; for (const letter of id) turn = (turn * 5 + letter.charCodeAt(0)) % 7;
        return own.length ? n => own.slice(0, 3).flatMap((make, i) => move(make(s => n(s + (i ? 0 : [0, 2, 5, 7, -5, -7, 12][turn]))), i * 0.015, 0.9)) : POWERS.plain;
    }
    /* Every note is brought to the nearest one that fits: half tones above the home note, to the half tones it becomes. */
    const FITS = [0, 0, 2, 2, 5, 5, 5, 7, 7, 7, 12, 12], fit = s => { const n = Math.round(s), octave = Math.floor(n / 12); return FITS[n - octave * 12] + octave * 12; };
    const notes = (home, v) => s => home * 2 ** (fit(s + STEPS[v % VARIANTS]) / 12);
    /* Every variant is a little longer or shorter than the others, as if somebody played it. */
    const touch = (layers, v, soft) => { const long = (soft ? 0.7 : 1) * [1, 0.92, 1.07, 0.96, 1.03][v % VARIANTS]; return layers.map(l => ({...l, t: (l.t || 0) * (soft ? 0.85 : 1), d: l.d * long, ...(soft && !l.lp && !l.bp && !l.hp && {lp: [6000, 2600]})})); };
    const pew = (id, {home, v = 0, soft = false, spec = null}) => touch(gesture(id, spec)(notes(home, v)), v, soft);

    /* ---------- The ships at the side ---------- */

    const WINGS = {
        own: n => [{w: 'pulse', duty: 0.25, f: [n(19) * 2, n(19), 0.5], d: 0.05, k: 5}],
        star: n => [pluck(n(24), 0, 0.05), pluck(n(31), 0.03, 0.06, 0.8)],
        crab: n => [{f: [n(12) * 1.5, n(12), 0.3], d: 0.028, k: 5}, {w: 'noise', bp: 2300, q: 3, d: 0.02, g: 0.9}, {f: [n(5) * 1.5, n(5), 0.3], t: 0.045, d: 0.03, k: 5, g: 0.8}],
        book: () => [{w: 'noise', bp: [1100, 3800], q: 1.1, d: 0.07, a: 0.03, k: 2.5}, {w: 'noise', lp: 700, t: 0.055, d: 0.03, g: 0.9}],
        moth: n => [{w: 'tri', f: [n(12), n(17)], d: 0.12, a: 0.015, k: 2, am: [42, 0.95]}],
        bell: n => ping(n(19), 0, 0.2),
        ring: n => [{f: n(5), d: 0.13, a: 0.012, k: 3, fm: [1.5, 0.9, 2]}, {f: [n(17), n(12)], d: 0.12, a: 0.03, k: 3, g: 0.4}]
    };
    /* The second one comes a breath later; with a bell later still, or the bell would hide in the other's first moment. */
    function wing(id, {home, v = 0, act = false}) {
        const [a, b] = id.split('+'), n = notes(home, v), one = WINGS[a] || WINGS.own;
        let layers = b ? [...move(one(n), 0, EVEN_WINGS[a]), ...move(WINGS[b](a === b ? s => n(s + 7) : n), a === b ? 0.05 : id.includes('bell') ? 0.06 : 0.03, EVEN_WINGS[b])] : one(n);
        if (act) layers = [...layers.map(l => ({...l, d: l.d * 1.7})), ...move(one(s => n(s + 7)), 0.08, 0.8), {f: [n(12), n(19), 1.5], t: 0.02, d: 0.16, a: 0.02, k: 2.5, g: 0.35}];
        return touch(layers, v, false);
    }
    /* Three ships together: the same loudness, only rounder. */
    const body = ({home, v = 0}) => { const n = notes(home, v); return [{w: 'tri', f: [n(7), n(0), 0.5], d: 0.09, k: 4}, {f: [n(0), n(-12), 0.6], d: 0.11, k: 4, g: 0.8}]; };
    const beat = ({home, v = 0}) => { const n = notes(home, v); return ping(n(24), 0, 0.12, 0.8); };

    /* A shot that rings off porcelain: v is the shot's own, so it answers on the same note. */
    const shell = ({home, v = 0}) => { const f = notes(home, v)(12); return [{f, d: 0.26, k: 6}, {f: f * 2.32, d: 0.2, k: 7, g: 0.55}, {f: f * 4.25, d: 0.1, k: 7, g: 0.3}, {w: 'noise', hp: 3500, d: 0.012, g: 0.5}]; };

    /* ---------- What flies without being fired ---------- */

    const PIECES = {
        petal: n => [pluck(n(24), 0, 0.05, 1, 'sine'), pluck(n(31), 0.03, 0.05, 0.7, 'sine')], leaf: n => [24, 19, 26].map((s, i) => pluck(n(s), i * 0.028, 0.05, 0.8)), seed: n => [{w: 'noise', hp: [3000, 4800], d: 0.09, a: 0.03, k: 3, g: 0.6}, pluck(n(31), 0.02, 0.05, 0.5, 'sine')],
        frost: n => ping(n(31), 0, 0.16), moth: n => [{w: 'tri', f: [n(12), n(24)], d: 0.12, a: 0.02, k: 2, am: [36, 0.9]}], gem: n => [24, 31, 36].map((s, i) => pluck(n(s), i * 0.022, 0.06, 0.8, 'sine')), pane: n => [...ping(n(24), 0, 0.12), {w: 'grain', f: [2200, 5200], grain: [160, 40], tick: 0.005, d: 0.06, g: 0.5}], glow: n => [{f: [n(12), n(24), 1], d: 0.16, a: 0.03, k: 2, am: [13, 0.8]}], firefly: n => [pluck(n(36), 0, 0.05, 1, 'sine'), pluck(n(43), 0.04, 0.05, 0.7, 'sine')]
    };
    const piece = (look, {home, v = 0}) => touch((PIECES[look] || PIECES.petal)(notes(home, v)), v, false);

    return {VARIANTS, fit, POWERS, SIGNS, WINGS, PIECES, pew, wing, body, beat, shell, piece};
});

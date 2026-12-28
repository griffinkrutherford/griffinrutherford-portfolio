/*
 * How hard Kaleidovoid is, in one table. Four numbers in a row are Calm, Drift, Fever, Abyss.
 * shooter-core.js reads it as `g.tune`; what the attacks named here do is in shooter-layers.js.
 * OLD is the game as it was until December 24, 2026, kept so that both can be flown side by side.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBalance = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const all = v => [v, v, v, v], NEVER = 9;
    const OLD = {
        /* What the ship does to a boss, per second. Up to `free` all of it counts; of what comes on top the more is lost the more there is:
           twice the shots do 2 ** keep times the damage. 1: nothing is lost. */
        free: all(1), keep: all(1),
        fits: {}, // the same for a boss whose strength comes from shooter-boss-length.js: that table is made for a ship whose gains don't fall
        bosses: {}, // times its own health, by boss. A boss that isn't named here is left as it was built: no falling gains, no answers
        /* Power-ups: one after so many kills, one every so many seconds of a boss fight, so many in a flight. */
        kills: all(12), bossItems: all(15), hanging: all(2),
        /* How long they last, for how many seconds after a mixture nothing falls and nothing mixes, and how much of its time a catch gives back. */
        lasts: all(1), pause: all(0), refill: all(1),
        /* Seconds until a halo fades (0: it stays until it is hit), seconds of safety after it broke, how much longer covers and panes rest. */
        halo: all(0), after: all(1.4), covers: all(1),
        /* Answers to a strong ship. `might` is what it carries: 0 for a bare one, 1 for two fused fighters and a mixture.
           rush: so much of the rest between two attacks is gone at full might. layer: from this might on a second attack runs with the first.
           thick: so much closer its shots follow each other at full might. foes: so much more often formations dive and shoot at full might.
           last: every so many-th foe that such a ship shoots down fires once more (0: none).
           tough: this share of the foes that fall at one hit takes two at full might. */
        rush: all(0), layer: all(NEVER), thick: all(0), foes: all(0), last: all(0), tough: all(0),
        worlds: {}, // how much harder formations go at every ship in a world, so that no late world is easier than an earlier one
        /* own: so many attacks that no other difficulty has are put into each phase, and which. rest: seconds between attacks are multiplied by this. */
        own: all(0), rest: all(1), ownBy: {}
    };
    const NEW = {
        ...OLD,
        free: all(1.5), keep: [.3, .2, .2, .2],
        bosses: {
            b1: [0.49, 0.78, 0.71, 0.55], b2: [0.57, 0.83, 0.71, 0.59], b3: [0.7, 0.98, 0.9, 0.77], b4: [0.67, 1.04, 0.89, 0.73], b5: [0.78, 1.16, 1.02, 0.86], b6: [0.83, 1.17, 1.04, 0.92], b7: [0.69, 1.08, 0.97, 0.8], final: [0.48, 0.72, 0.65, 0.58],
            b8: [1.69, 2.43, 1.93, 1.63], b9: [1.5, 2.4, 2, 1.7],
            x2: [.41, .34, .32, .22], xt: [.41, .34, .32, .22], xl: [.51, .45, .44, .45], xg: [.39, .35, .35, .35], xs: [.66, .49, .4, .43], x3: [.44, .41, .37, .28]
        },
        fits: {b1: [.92, .63, .69, .61], b2: [.8, .56, .6, .6], b3: [.93, .56, .62, .61], b4: [.91, .55, .62, .6], b5: [1.05, .62, .66, .68], b6: [.95, .58, .65, .67], b7: [.95, .6, .68, .69], b8: [1.2, .8, .82, .86], b9: [1.2, 1, 1.4, 1.4]},
        kills: [12, 12, 18, 26], bossItems: [15, 15, 24, 32], hanging: [2, 2, 2, 1],
        lasts: [1, 1, .85, .7], pause: [0, 0, 8, 14], refill: [1, 1, .6, .4],
        halo: [0, 0, 14, 10], after: [1.4, 1.4, 1.2, 1], covers: [1, 1, 1.4, 2],
        rush: [0, .2, .5, .7], layer: [NEVER, .7, .35, .25], thick: [0, 0, .6, 1.2], foes: [0, .3, 1.2, 3], last: [0, 0, 5, 2], tough: [0, 0, .25, .6],
        worlds: {w4: [1, 1, 1.1, 1.2], w5: [1, 1, 1.1, 1.2], w6: [1, 1.1, 1.1, 1], w7: [1, 1.1, 1.2, 1.3], w8: [1, 1.2, 1.5, 1.8], w9: [1, 1.2, 1.4, 1.6], w13: [1, 1.2, 1.4, 1.6]},
        own: [0, 0, 0, 2], rest: [1, 1, .8, .5],
        ownBy: {b1: ['river', 'stairway'], b2: ['lattice', 'stairway'], b3: ['stairway', 'river', 'lattice'], b4: ['river', 'lattice', 'stairway'], b5: ['lattice', 'river', 'stairway'], b6: ['stairway', 'lattice', 'river'], b7: ['lattice', 'river', 'stairway'], final: ['river', 'stairway', 'lattice', 'river']}
    };
    /* Behind the last stage: strong ships gain less there too, but nobody adds attacks to them, for each keeps its own time. */
    const ALONE = ['x2', 'xt', 'xl', 'xg', 'xs', 'x3'];
    const TABLES = {old: OLD, new: NEW};

    /* One column of a table. */
    function pick(name, level) {
        const table = TABLES[name] || NEW, tune = {name: TABLES[name] ? name : 'new', ownBy: table.ownBy, alone: ALONE};
        for (const [key, row] of Object.entries(table)) if (Array.isArray(row)) tune[key] = row[level];
        tune.lifeOf = id => table.bosses[id]?.[level] ?? 1; tune.fitOf = id => table.fits[id]?.[level] ?? 1; tune.knows = id => id in table.bosses; tune.worldOf = id => table.worlds[id]?.[level] ?? 1;
        return tune;
    }
    /* What of a hit counts when the ship already does `rate` damage a second. */
    const worth = (tune, rate) => rate <= tune.free ? 1 : Math.pow(rate / tune.free, tune.keep - 1);
    /* What the ship carries, 0 to 1. */
    const mightOf = g => Math.min(1, (g.base || 0) + (g.ship.ships - 1) * .15 + g.wings.reduce((sum, kind, i) => sum + (i < g.ship.ships - 1 && kind.includes('+') ? .15 : 0), 0) + (g.power.b ? .4 : g.power.a ? .12 : 0));

    return {TABLES, NEVER, pick, worth, mightOf};
});

/*
 * The ship that flies alone. It has one needle and nothing else: the next one leaves only when the last one has hit something or has left the picture.
 * So the way to the target is its rate of fire, and a miss costs the whole way to the edge. Pure logic; the picture is in shooter-lone-look.js.
 * createGame({hull: 'lone'}) flies it. Nobody joins it, nothing is fused: whoever it frees waves and flies home (shooter-squad.js).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-powers.js')); else root.ShooterLone = make(root.ShooterPowers);
})(typeof self !== 'undefined' ? self : this, function (Powers) {
    'use strict';

    const ID = 'lone', NAME = 'Kal', LINE = 'One needle at a time. The next leaves when the last has hit or is gone.', {POWERS, MIXTURES} = Powers;
    /* lance: this shot is a needle. blow: what it does to a foe (an ordinary shot does 1). blast: whoever is this near to where it hits is struck by its ring, half as hard, and `links` times whoever falls to a ring sends out the next one after `linger` seconds. bury: so long the ship takes to load again after it has wounded something that did not break. pierce: armor doesn't stop it either. */
    const NEEDLE = {lance: true, inks: ['#ffffff', '#4df3ff', '#2a5cff'], many: 1, cool: .2, speed: 2.2, pass: 99, blow: 12, blast: 72, links: 5, linger: .07, bury: .2};
    const MIGHT = .6; // what the answers to a strong ship (shooter-balance.js) make of it before it carries anything

    /* What each power-up does for a single shot. `line` is what the player is told. */
    const scatter = (n, speed, piece) => ({n, speed, piece: Powers.spec({life: .4, force: .3, ...piece})});
    const DOES = {
        prism: {line: 'Where the needle hits, five splinters fly on.', burst: scatter(5, 190, {look: 'chip', inks: ['#ffffff', '#5ff2ff', '#ff5fa2'], life: .55, pass: 1})},
        halo: {line: 'Takes one hit for you.'},
        echo: {line: 'You fly there again, a moment later, with a needle of its own.', many: 2, echo: POWERS.echo.echo},
        slow: {line: 'Enemy shots move at half speed.', slow: .5},
        lantern: {line: 'The needle bends toward the nearest foe.', home: 3.2, wait: .04},
        comet: {line: 'Armor doesn’t stop the needle any more.', pierce: true},
        bloom: {line: 'Where the needle hits, petals open. Enemy shots melt on them.', burst: scatter(8, 120, {look: 'petal', inks: ['#ffffff', '#ff8fd0', '#c03a8a'], life: .5, erase: true})},
        tide: {line: 'Draws items in. A near miss lets the next needle go at once.', pull: 85, near: 4, pay: 8, reload: true}
    };
    /* A mixture is both of its halves with a needle twice as wide, and what circles or shields the ship in it stays. */
    const KEEPS = ['ring', 'aura', 'stop', 'charge', 'pulse', 'turn', 'echo'], WIDER = 'The needle is twice as wide.';
    const kit = {PLAIN: Powers.spec(NEEDLE), POWERS: {}, MIXTURES: {}};
    const make = (from, more) => Powers.spec({...NEEDLE, name: from.name, seconds: from.seconds, ...more, inks: from.inks});
    for (const [id, does] of Object.entries(DOES)) kit.POWERS[id] = make(POWERS[id], does);
    for (const [id, mix] of Object.entries(MIXTURES)) {
        const [a, b] = id.split('+').map(kind => DOES[kind]), more = {...a, ...b, big: 3, line: `${a.line} ${b.line} ${WIDER}`};
        if (a.burst && b.burst) more.burst = a.burst.n > b.burst.n ? a.burst : b.burst;
        for (const key of KEEPS) if (mix[key]) more[key] = mix[key];
        kit.MIXTURES[id] = make(mix, more);
    }

    /* What one needle takes from a boss, where an ordinary shot takes 1. Nothing of it is lost to falling gains, for it can't fire faster than it flies. */
    const SMALL = 4, FORCE = [2.4, 2, 2, 2], FIT = {b1: 1.08, b2: [0.89, 1.12, 1.4, 1.4], b3: [1.2, 1.24, 1.48, 1.48], b4: [1.26, 1.14, 0.98, 1.26], b5: [1.31, 1.14, 1.17, 1.7], b6: [1.19, 1.23, 1.23, 1.23], b7: [0.92, 0.86, 1.25, 1.38], final: [1, 0.91, 0.91, 0.91], b8: [1.21, 1.21, 0.87, 0.87], k3a: 5, bk1a: 5, k2a: 5, k3b: 5, bk1b: 5, b10: 5, k2c: 5, stationmaster: 5, bk1c: [2.2, 5, 5, 5], k2b: [2.2, 5, 4.84, 5], neighbor: [5, 3.66, 4.39, 4.93], k3c: [5, 3.57, 5, 3.57], verger: 5, coats: 5, b11: 5, b12: [2.2, 3.7, 2.9, 3.24], x2: [1.5, 0.99, 0.99, 1.09], xl: [1.56, 1.4, 1.24, 1.24], x3: [1.05, 0.85, 0.7, 0.55], xg: 0.87, xs: 2.6, last: 2}, ECHO = .4, CRUMB = .15, LEAST = 34, MORE = {k2a: 42, verger: 53, stationmaster: 48}, COUNTS = 4; // FIT: measured for each boss, for calm to abyss (tests/shooter-measure.cjs); 5 is as much as LEAST allows. SMALL: a mini boss, which is open only now and then, falls to so many. LEAST: no boss of a stage falls to fewer hits, whatever its strength; MORE: those that wear down by other things as well
    function force(g) {
        const {boss} = g, level = g.mode.level, id = boss.on && boss.def.id, most = boss.on ? boss.whole / (MORE[id]?.[level] ?? MORE[id] ?? LEAST) : Infinity;
        if (boss.on && boss.def.mini) return Math.max(FORCE[level], boss.whole / SMALL);
        return Math.min(most, FORCE[level] * (FIT[id]?.[level] ?? FIT[id] ?? 1));
    }

    return {ID, NAME, LINE, MIGHT, NEEDLE, DOES, kit, force, FORCE, FIT, ECHO, CRUMB, LEAST, COUNTS};
});

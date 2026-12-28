/*
 * How long the bosses of Kaleidovoid last: one table for all. On Drift the usual pilot in an ordinary ship should need 60 to 100 seconds,
 * for a mini boss 20 to 40; the bare ship never needs much more than 100 on Fever and 120 on Abyss (`boss` in the difficulties of
 * shooter-core.js). Harder means closer patterns, not more patience. `hp` is the strength of each stage of a boss. Where the old stages would only repeat themselves there is one
 * more, with an attack that belongs to the boss's place; it opens with that attack and has the parts of the stage before it.
 * fit() runs while the bosses are put together, before anything reads their stages.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-boss-own.js')); else root.ShooterBossLength = make(root.ShooterBossOwn);
})(typeof self !== 'undefined' ? self : this, function (own) {
    'use strict';
    const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor} = Math;
    const attack = (id, length, step, tell = .9) => ({id, tell, length, rest: 1, step});
    const FREE = .25; // some bosses hold the clock of their attack at .2 while they are open: no beat may fall there, or it falls again and again
    /* Every so many seconds, sooner on harder games: what(n, api). x is a place on the page, not beside the boss. */
    const beats = (id, wait, times, what) => attack(id, FREE + wait * times + .1, (t, dt, api) => { const gap = wait * (1.15 - api.level * .12); if (api.every(t, dt, gap, FREE)) what(floor((t - FREE) / gap + .5), api, (x, y, a, v, more) => api.shoot(x - api.boss.x, y, a, v, more)); });

    const NEW = {
        /* The tide goes out along both walls and leans in, first from one side, then from the other. */
        b1: beats('undertow', .42, 10, (n, api, put) => { const side = n >> 1 & 1 ? 1 : -1; put(90 + side * (82 - n % 2 * 14), 12, DOWN + side * .16, 58, {turn: side * .2}); put(90 - side * (82 - n % 2 * 14), 12, DOWN, 50); }),
        /* A trapeze under the roof. Something falls out of its pockets at every swing. */
        b2: beats('trapeze', .2, 21, (n, api, put) => put(90 + 74 * sin(n * .3), 4 + 14 * cos(n * .3) ** 2, DOWN + .2 * cos(n * .3), 62)),
        /* The drawers of the catalogue open one after the other. */
        b3: beats('drawers', .5, 9, (n, api, put) => { const x = 24 + n * 5 % 7 * 22; for (let i = 0; i < 3; i++) put(x + (i - 1) * 9, 14 - i % 2 * 7, DOWN, 60); }),
        /* Two shoots grow round each other. */
        b4: beats('bramble', .2, 22, (n, api) => { for (const side of [-1, 1]) api.shoot(side * 16, 14, DOWN + side * (.95 * sin(n * .22)), 54); }),
        /* Struts, all from the left, then all from the right. */
        b5: beats('scaffold', .62, 7, (n, api, put) => { const side = n & 1 ? 1 : -1; for (let i = 0; i < 4; i++) put(90 + side * (86 - i * 34), 8, DOWN + side * .5, 56); }),
        /* One long last chord that opens from the middle. Where the breath is, nobody sings. */
        b6: beats('amen', .55, 8, (n, api) => { const breath = n * 3 % 7; for (let i = 0; i < 9; i++) if (abs(i - 1 - breath) > 1) api.shoot((i - 4) * 9, 20, DOWN - (i - 4) * .22, 54); }),
        /* It flies your course, and it flies it the other way round too. */
        b7: beats('both of us', .3, 14, (n, api, put) => { const x = api.ship, off = n % 3 * 10 - 10; put(x + off, 18, DOWN, 66); put(180 - x - off, 18, DOWN, 66); }),
        /* Somebody lays the table, always for two. */
        b8: beats('laying the table', .9, 5, (n, api) => { const side = n & 1 ? 1 : -1; for (let i = 0; i < 10; i++) api.shoot(side * 30 + 9 * cos(i / 10 * TAU), 12 + 9 * sin(i / 10 * TAU), DOWN - side * .16 + (i - 4.5) * .17, 52); }),
        /* A slice for everybody: narrow, and never where the last one was. */
        b10: beats('a slice each', .6, 7, (n, api) => { const at = (n * 3 % 7 - 3) * .27; for (let i = 0; i < 5; i++) api.shoot(0, 18, DOWN + at + (i - 2) * .075, 54 + abs(i - 2) * 5); }),
        /* A sheet of paper, folded. What drips on one half is on the other as well. */
        b12: beats('folded', .28, 15, (n, api, put) => { const x = 14 + n * 19 % 62; put(x, 16, DOWN - .1, 58); put(180 - x, 16, DOWN + .1, 58); }),
        /* The lights go out, cage by cage; the next lamp is still on. */
        k3a: beats('lights out', .95, 5, (n, api, put) => { const lit = (n * 2 + 1) % 5; for (let i = 0; i < 10; i++) if (i >> 1 !== lit) put(9 + i * 18, 10 + (i & 1) * 6, DOWN, 54); }),
        /* Starting blocks: four lanes jump, and the free ones change. */
        bk1a: beats('on your marks', .8, 6, (n, api, put) => { for (let i = 0; i < 8; i++) if ((i + n * 3) % 8 > 3) for (let k = 0; k < 2; k++) put(13 + i * 22, 8 - k * 10, DOWN, 62); }),
        /* The lid lifts, and it runs down over the rim on both sides. */
        k2a: beats('boiling over', .26, 16, (n, api) => { const side = n & 1 ? 1 : -1; api.shoot(side * 30, 2, DOWN - side * (1.05 - n % 5 * .2), 40, {accel: 26}); }),
        /* A crack runs through the varnish: it starts at once and arrives late. */
        k3b: beats('craquelure', .75, 6, (n, api) => { const a = Math.max(.75, Math.min(2.4, api.aim(0, 18))) + (n % 3 - 1) * .4; for (let i = 0; i < 5; i++) api.shoot((i & 1 ? 5 : -5), 18, a + (i & 1 ? .05 : -.05), 74 - i * 8); }),
        /* One thread is pulled, and the row above it, and the row above that. */
        bk1b: beats('unravelled', .16, 26, (n, api, put) => { const row = floor(n / 9), k = n % 9; put(row & 1 ? 162 - k * 18 : 18 + k * 18, 14, DOWN + (row & 1 ? -.12 : .12), 56); }),
        /* The wind turns. */
        bk1c: beats('four winds', .24, 17, (n, api, put) => { const side = floor(n / 6) & 1 ? 1 : -1; put(90 + side * (70 - n * 37 % 100), 10, DOWN + side * .34, 60, {wobble: .5}); }),
        /* Paper moons on a string, let down in a bow. */
        k2b: beats('let down', 1, 5, (n, api, put) => { const gap = 1 + n * 3 % 7; for (let i = 0; i < 11; i++) if (abs(i - gap) > 1) put(5 + i * 17, 4 + 16 * sin(i / 10 * Math.PI), DOWN, 52); }),
        /* A hedge is cut, first on this side, then on that, and never straight. */
        neighbor: beats('hedge', .3, 14, (n, api, put) => { const side = floor(n / 4) & 1 ? 1 : -1, k = n % 4; put(90 + side * (80 - k * 21), 10, DOWN, 60); put(90 + side * (71 - k * 21), 4, DOWN, 60); }),
        /* Two cups meet, and it goes over both rims. */
        k3c: beats('to your health', .85, 5, (n, api) => { for (const side of [-1, 1]) for (let i = 0; i < 5; i++) api.shoot(side * 22, 12, DOWN - side * ((i - 1.4) * .3 + (n & 1 ? .14 : 0)), 54); }),
        /* The rail is pushed: a row of buttons slides off its end, and the one behind it. */
        coats: beats('the whole rail', .7, 6, (n, api, put) => { const side = n & 1 ? 1 : -1; for (let i = 0; i < 6; i++) put(90 + side * (80 - i * 17), 6 + i * 3, DOWN, 50 + i * 3); }),
        /* A second ring in the tent, and in it they pass each other. */
        k2c: beats('second ring', .7, 6, (n, api) => { const side = n & 1 ? 1 : -1; for (let i = 0; i < 9; i++) if (abs(i - 1 - n * 3 % 7) > 1) api.shoot(side * 32, 30, DOWN - side * .2 + (i - 4) * .24, 52, {hue: side < 0 ? 0 : 1}); }),
        /* On the other track a train goes through without stopping. Those are its windows. */
        stationmaster: beats('not in service', .17, 25, (n, api, put) => { const side = floor(n / 6) & 1 ? 1 : -1; if (n % 6 < 5) put(90 + side * 84, 8, DOWN + side * .62, 64); })
    };
    /* Strength per stage. A number more than the boss has stages: the new one. */
    const TABLE = {
        b1: [62, 73, 67], b2: [73, 80, 70], b3: [59, 62, 59, 65], b4: [54, 59, 59, 75], b5: [39, 52, 49, 65], b6: [52, 59, 59, 85], b7: [48, 50, 52, 52], b8: [70, 80, 155], b10: [73, 86, 125], b12: [65, 75, 78],
        k3a: [42, 49, 55], bk1a: [66, 76, 45], k2a: [70, 82, 70], k3b: [52, 60, 82], bk1b: [48, 56, 62], bk1c: [62, 73, 85], k2b: [65, 78, 48], k2c: [52, 62, 35], k5a: [124, 136, 130], neighbor: [75, 90, 82], k3c: [52, 60, 72], coats: [60, 72, 45], stationmaster: [52, 58, 26], b9: [58, 72], b11: [31, 36], verger: [48, 58]
    };

    function fit(BOSSES) {
        for (const [id, strength] of Object.entries(TABLE)) {
            const boss = BOSSES[id]; if (!boss?.phases || boss.fitted) continue;
            boss.fitted = true; const {phases} = boss, last = phases[phases.length - 1];
            if (strength.length > phases.length) { const [first, ...rest] = last.attacks, half = rest.length >> 1; phases.push({...last, opens: true, attacks: [NEW[id], ...rest.slice(0, half), NEW[id], ...rest.slice(half), first]}); }
            strength.forEach((hp, n) => { phases[n].hp = hp; });
        }
        return own.extend(BOSSES); // which attacks each stage has, for those with attacks that nobody else has
    }
    return {TABLE, NEW, fit};
});

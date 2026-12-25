/*
 * Attacks that any boss of Kaleidovoid can use beside those it was born with. Pure logic, played by shooter-core.js; when, how often and
 * for whom is in shooter-balance.js.
 *   OWN     whole attacks for Abyss. Each leaves a place to stand, and that place moves.
 *   LAYERS  thin ones that run together with another attack, when the ship is strong.
 * `from` says where the shots will come from: light gathers there first (at MARK, clear of the health bar, for those from the top edge), as it does before every attack (WARN seconds for a layer).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterLayers = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, abs, floor, PI} = Math, DOWN = PI / 2, W = 180, TOP = 8, MARK = 21, WARN = .9, BIG = {size: 2};
    const send = (api, x, y, angle, speed, opts) => api.shoot(x - api.boss.x, y - api.boss.y, angle, speed, opts);
    const count = (t, period) => floor(t / period + .5);
    const aimed = (api, x, y, speed) => send(api, x, y, api.aim(x - api.boss.x, y - api.boss.y), speed, BIG);

    /* `over`: the one layer that may run on top of it. */
    const OWN = {
        /* Rows from edge to edge with one wide step missing; the step moves on from row to row, and someone aims in between. */
        stairway: {id: 'stairway', tell: 1, length: 6.2, rest: .6, over: 'marks', from: [[20, MARK], [55, MARK], [90, MARK], [125, MARK], [160, MARK]], step(t, dt, api) {
            const row = 1.1;
            if (api.every(t, dt, row)) { const gap = 90 + 50 * sin(count(t, row) * .72 + api.boss.phase * 2); for (let x = 6; x < W; x += 12) if (abs(x - gap) > 26) send(api, x, TOP, DOWN, 52); }
            if (api.every(t, dt, row * 2, .55)) aimed(api, api.boss.x, api.boss.y + 14, 64);
        }},
        /* Two walls with a river between them that winds, and stones that come down the river. */
        river: {id: 'river', tell: 1, length: 6, rest: .6, over: 'marks', from: [[42, MARK], [66, MARK], [114, MARK], [138, MARK]], step(t, dt, api) {
            if (api.every(t, dt, .26)) { const mid = 90 + 46 * sin(t * .95 + api.boss.phase * 2); for (const away of [27, 48]) { if (mid - away > 4) send(api, mid - away, TOP, DOWN, 66); if (mid + away < W - 4) send(api, mid + away, TOP, DOWN, 66); } }
            if (api.every(t, dt, 1.8, .8)) aimed(api, api.boss.x, api.boss.y + 14, 62);
        }},
        /* Slanting threads from both sides. Where they cross, the holes between them slide. */
        lattice: {id: 'lattice', tell: 1, length: 6, rest: .6, over: 'marks', from: [[14, MARK], [60, MARK], [120, MARK], [166, MARK]], step(t, dt, api) {
            if (api.every(t, dt, .62)) { const shift = count(t, .62) * 9 % 44; for (let x = -34 + shift; x < W; x += 44) send(api, x, TOP, DOWN - .3, 56); for (let x = W + 34 - shift; x > 0; x -= 44) send(api, x, TOP, DOWN + .3, 56); }
            if (api.every(t, dt, 2, 1.2)) aimed(api, api.boss.x, api.boss.y + 14, 66);
        }}
    };
    /* `quick`: 1, or a little more for a very strong ship. */
    const LAYERS = {
        marks: {id: 'marks', from: [[24, 26], [156, 26]], step(t, dt, api, quick) { const gap = 1.25 / quick; if (api.every(t, dt, gap)) aimed(api, count(t, gap) & 1 ? 156 : 24, 26, 62); }},
        rain: {id: 'rain', from: [[30, MARK], [90, MARK], [150, MARK]], step(t, dt, api, quick) { const gap = .4 / quick; if (api.every(t, dt, gap)) send(api, 10 + count(t, gap) * 67 % 160, TOP, DOWN, 50); }},
        cross: {id: 'cross', from: [[8, 20], [172, 20]], step(t, dt, api, quick) { const gap = .5 / quick; if (api.every(t, dt, gap)) { const lean = .3 + .32 * abs(sin(count(t, gap) * .8)); send(api, 8, 20, DOWN - lean, 58); send(api, 172, 20, DOWN + lean, 58); } }}
    };
    const TURNS = ['rain', 'marks', 'cross'];

    return {OWN, LAYERS, TURNS, WARN};
});

/*
 * Two more attacks for every boss of Kaleidovoid, made of the strange bullets of shooter-attacks.js.
 * `from` are the places on the boss where something swells before it is thrown, `shows` is its shape (shooter-attacks-look.js).
 * extend() puts them between a boss's own attacks; `not` names the phases that keep their order.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k1-attacks.js')); else root.ShooterBossAttacks = make(root.ShooterK1Attacks);
})(typeof self !== 'undefined' ? self : this, function (k1) {
    'use strict';

    const DOWN = Math.PI / 2, {abs, sin, floor} = Math;
    const attack = (id, shows, from, length, step, more) => ({id, shows, from, tell: .9, length, rest: 1, step, ...more});
    /* Thrown from the places of `from` in turn, every so many seconds; easier games wait longer. */
    const turns = (id, shows, from, gap, angle, more) => { const own = attack(id, shows, from, gap * 4.2, (t, dt, api) => {
        const wait = gap * (1.2 - api.level * .1); if (!api.every(t, dt, wait)) return;
        const n = floor(t / wait + .5), [x, y] = from[n % from.length]; api.launch(shows, x, y, angle ? angle(n, api, x, y) : undefined, more);
    }); return own; };
    const at = (api, x, y, most = .6) => Math.max(DOWN - most, Math.min(DOWN + most, api.aim(x, y)));

    const MORE = {
        b1: [turns('foam', 'shy', [[-28, 22], [28, 22], [-10, 24], [10, 24]], .55, n => DOWN + .5 * sin(n * 2.1)), turns('bubbles', 'bubble', [[-24, 20], [24, 20]], 1.25, (n, api, x, y) => at(api, x, y))],
        b2: [turns('confetti rain', 'rain', [[-30, 22], [30, 22], [0, 24]], .8), turns('juggling', 'skip', [[-34, 14], [34, 14]], .62, (n, api, x) => DOWN + (x < 0 ? .85 : -.85) + .16 * sin(n * 1.9))],
        b3: [turns('spelling', 'letter', [[-26, 22], [26, 22]], 1.35, (n, api, x, y) => at(api, x, y)), attack('binding', 'thread', [[-46, 20], [46, 20]], 4.6, (t, dt, api) => { if (api.every(t, dt, 1.3)) { const left = floor(t / 1.3 + .5) & 1; api.launch('thread', left ? -52 : 52, 20, DOWN, {to: api.boss.x + (left ? 4 : -4), low: 12}); } })],
        b4: [turns('sowing', 'seed', [[-26, 16], [26, 16], [0, 20]], 1.05, (n, api, x) => DOWN - x * .016), attack('regard', 'gaze', [[0, 0]], 4.4, (t, dt, api) => { if (api.every(t, dt, 9)) api.launch('gaze', 0, 8); if (t > .8 && api.every(t, dt, .9)) for (let i = -1; i <= 1; i += 2) api.shoot(i * 30, 14, DOWN - i * .14, 58); })],
        b5: [attack('one line', 'ribbon', [[-34, 20], [34, 20]], 5.4, (t, dt, api) => { if (api.every(t, dt, 2.6)) { const left = floor(t / 2.6 + .5) & 1; api.launch('ribbon', left ? -34 : 34, 20, DOWN + (left ? .2 : -.2)); } }), turns('reflection', 'twins', [[-34, 20], [34, 20], [-18, 24], [18, 24]], .65, (n, api, x, y) => at(api, x, y, .7))],
        b6: [attack('strings', 'thread', [[-40, 18], [40, 18]], 4.8, (t, dt, api) => { if (api.every(t, dt, 1.35)) { const k = floor(t / 1.35 + .5) % 3 - 1; api.launch('thread', k * 44 - 24, 22, DOWN, {to: api.boss.x + k * 44 + 24}); } }), turns('echo', 'mimic', [[-52, 14], [0, 22], [52, 14], [-26, 20], [26, 20]], .6)],
        b7: [turns('copy', 'mimic', [[-30, 16], [30, 16], [0, 22]], .62), turns('ambush', 'waiter', [[-24, 14], [24, 14], [0, 20]], .6, n => DOWN + .75 * sin(n * 2.4))],
        final: [turns('moons', 'moon', [[-46, 22], [46, 22]], 1.9, (n, api, x) => DOWN - x * .007, null), attack('seen', 'gaze', [[0, 10]], 4.6, (t, dt, api) => { if (api.every(t, dt, 9)) api.launch('gaze', 0, 14); if (t > 1 && api.every(t, dt, 1)) api.launch('twins', floor(t) & 1 ? 40 : -40, 20, DOWN + .3); })],
        b8: [turns('moths', 'waiter', [[-26, 8], [26, 8]], .7, (n, api) => DOWN + .8 * sin(n * 2.2)), turns('best china', 'moon', [[-22, 12], [22, 12]], 1.7, (n, api) => DOWN + .35 * sin(n * 1.8 + 1))],
        b9: [turns('stammer', 'letter', [[0, 22]], 1.5, (n, api, x, y) => at(api, x, y)), turns('hiccup', 'bubble', [[-14, 20], [14, 20]], 1.35, (n, api, x) => DOWN - x * .02)],
        b10: [turns('balloons', 'bubble', [[-32, 18], [32, 18]], 1.2, (n, api, x) => DOWN - x * .01), attack('streamers', 'ribbon', [[-32, 16], [32, 16]], 5, (t, dt, api) => { if (api.every(t, dt, 2.5)) { const left = floor(t / 2.5 + .5) & 1; api.launch('ribbon', left ? -32 : 32, 18, DOWN + (left ? .25 : -.25)); } })],
        b11: [turns('nobody move', 'waiter', [[-30, 14], [30, 14], [0, 20]], .7, n => DOWN + .7 * sin(n * 2.1)), turns('retouched', 'twins', [[-28, 18], [28, 18], [-12, 22], [12, 22]], .65, (n, api, x, y) => at(api, x, y))],
        b12: [turns('likewise', 'mimic', [[-36, 16], [36, 16]], .8), attack('one of us', 'twins', [[-30, 20], [30, 20]], 4, (t, dt, api) => { if (api.every(t, dt, .72 - api.level * .04)) { const n = floor(t / .6), x = 18 + n * 13 % 30; api.launch('twins', x, 20, DOWN + .3 * sin(n * 1.7), {mid: api.boss.x}); } })],
        last: {
            body: [turns('encore', 'skip', [[-52, 14], [52, 14]], .62, (n, api, x) => DOWN + (x < 0 ? .8 : -.8) + .15 * sin(n * 1.7)), turns('door prize', 'bubble', [[-30, 20], [30, 20]], 1.3, (n, api, x, y) => at(api, x, y))],
            slip: [turns('stand by', 'waiter', [[-40, 14], [40, 14], [0, 20]], .65, n => DOWN + .75 * sin(n * 2.3)), turns('ghosting', 'twins', [[-36, 20], [36, 20]], .55, (n, api, x, y) => at(api, x, y, .7))],
            apart: [attack('loose tape', 'ribbon', [[-40, 14], [40, 14]], 5.2, (t, dt, api) => { if (api.every(t, dt, 2.6)) { const left = floor(t / 2.6 + .5) & 1; api.launch('ribbon', left ? -40 : 40, 16, DOWN + (left ? .2 : -.2)); } }), turns('are you still', 'mimic', [[-36, 16], [36, 16], [0, 20]], .65)],
            feed: [turns('crumbs for you', 'seed', [[-30, 20], [30, 20]], 1.15, (n, api, x) => DOWN - x * .012), turns('small moons', 'moon', [[-34, 16], [34, 16]], 1.9, (n, api, x) => DOWN - x * .008)]
        }
    };
    Object.assign(MORE, k1.MORE);
    const NOT = {final: 1};
    function extend(BOSSES) {
        for (const [id, more] of Object.entries(MORE)) BOSSES[id]?.phases.forEach((phase, n) => {
            const own = Array.isArray(more) ? more : more[phase.kind]; if (!own || NOT[id] === n) return;
            phase.attacks = [phase.attacks[0], own[n & 1], ...phase.attacks.slice(1), own[n & 1 ^ 1]];
        });
        return BOSSES;
    }
    return {MORE, extend};
});

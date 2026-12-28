/*
 * The second half of the kaleidoscope. What was in the tube is gone, and one flies on through the tube itself: five lengths of it, each made of
 * something else, and each throws what its walls are made of. Rules only; the picture is in shooter-x2-tunnels-look.js.
 *   lanterns  hang in rings that come nearer, and one place in each ring is empty
 *   candy     two sticks of it, wound; they wind the other way after a while
 *   coral     opens at both sides, shows where, and lets bubbles go
 *   panes     what is aimed at the ship is there eight times, and mirrored
 *   rockets   a small ring says where the next one bursts
 * It belongs to the shape before it: the same name, the same bar, which goes on where it was. Every length has its time (X2.band), so nobody misses one.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-x2.js')); else root.ShooterX2Tunnels = make(root.ShooterX2);
})(typeof self !== 'undefined' ? self : this, function (X2) {
    'use strict';
    const {sin, cos, abs, min, max, floor, hypot, atan2, PI} = Math, TAU = PI * 2, X = 90, Y = 96, REST = .22; // REST: how much of the bar is left for it
    const WALLS = ['f1', 'f2', 'f3', 'f4', 'f5'], LEAST = [10.5, 11, 11.5, 12], MOST = [13, 13.5, 14, 14.5], WARN = 1.15, by = (api, ...four) => four[api.level];
    const out = (api, a, r, speed, more) => api.shoot(cos(a) * r, sin(a) * r, a, speed, more);
    const mark = (s, x, y, side) => { const o = {x, y, side, t: 0}; s.marks.push(o); return o; };
    /* What was marked goes off when its time has come. */
    function due(s, dt, then) { for (const o of s.marks) { o.t += dt; if (o.t >= WARN) then(o); } s.marks = s.marks.filter(o => o.t < WARN); }
    const act = (id, step) => ({id, tell: 1.1, length: 60, rest: .6, step});

    const ACTS = [
        act('lanterns', (t, dt, api) => {
            const every = by(api, 1.7, 1.45, 1.25, 1.1); if (!(t <= dt * 1.01 || api.every(t, dt, every))) return; const s = api.boss.wake, n = by(api, 11, 13, 15, 17), k = s.turn++, gap = floor(api.random() * n);
            for (let i = 0; i < n; i++) if (i !== gap && i !== (gap + 1) % n) out(api, (i + (k & 1) / 2) / n * TAU, 14, 26, {accel: 12, size: 2});
        }),
        act('candy', (t, dt, api) => {
            const pace = by(api, .3, .25, .21, .185); if (!api.every(t, dt, pace)) return; const s = api.boss.wake, side = floor(t / 4.2) & 1 ? -1 : 1, into = t % 4.2; if (into > 3.5) return; // a pause, and then the other way
            s.wind += side * .24; for (let i = 0; i < 3; i++) out(api, s.wind + i / 3 * TAU, 12, 46, {turn: side * .16});
        }),
        act('coral', (t, dt, api) => {
            const s = api.boss.wake, {ship} = api.g;
            if (api.every(t, dt, by(api, .62, .5, .42, .36))) { const side = s.turn++ & 1 ? 1 : -1, y = 74 + api.random() * 146, x = side < 0 ? 7 : 173; if (abs(x - ship.x) > 46 || abs(y - ship.y) > 26) mark(s, x, y, side); }
            due(s, dt, o => { for (const w of api.level > 1 ? [-.24, .24] : [0]) api.shoot(o.x - X, o.y - Y, (o.side < 0 ? 0 : PI) + (api.random() - .35) * .5 * -o.side + w, 38, {wobble: .5, size: 2}); });
        }),
        act('panes', (t, dt, api) => {
            const s = api.boss.wake, every = by(api, 1.7, 1.45, 1.25, 1.1), k = floor(t / every), into = t - k * every; if (into < dt) { s.look = api.aim(0, 0); if (k & 1) for (let i = 0; i < 16; i++) out(api, s.look + (i + .5) / 16 * TAU, 18, 34); }
            for (let i = 0; i < 2; i++) if (into >= i * .2 && into - dt < i * .2) for (let q = 0; q < 8; q++) for (const w of [-1, 1]) out(api, s.look + q / 8 * TAU + w * (.06 + i * .1), 18, 62);
        }),
        act('rockets', (t, dt, api) => {
            const s = api.boss.wake, {ship} = api.g;
            if (api.every(t, dt, by(api, 1.35, 1.1, .92, .8))) for (let i = 0; i < 9; i++) { const x = 28 + api.random() * 124, y = 62 + api.random() * 110; if (hypot(x - ship.x, y - ship.y) < 74 || s.marks.some(o => hypot(o.x - x, o.y - y) < 34)) continue; mark(s, x, y, 0); break; }
            due(s, dt, o => { const n = by(api, 9, 11, 12, 14), a = api.random() * TAU; api.emit('pop', o.x, o.y); for (let i = 0; i < n; i++) api.shoot(o.x - X + cos(a + i / n * TAU) * 4, o.y - Y + sin(a + i / n * TAU) * 4, a + i / n * TAU, i & 1 ? 36 : 46); });
        })
    ];

    function boss(look) {
        const heart = {id: 'heart', x: 0, y: 0, w: 40, h: 40, weak: true}, {length} = ACTS;
        return {
            id: 'xt', name: 'Kaleidovoid', line: 'Further in.', w: 40, h: 40, enter: 2.2, trick: true, slow: true, whole: true, fills: () => true, cue: () => 'x2b',
            move(t, phase, at) { at.x = X; at.y = Y; }, phases: ACTS.map(a => ({hp: 60, parts: [heart], attacks: [a]})),
            start(api) { const {boss: b, g} = api, s = b.wake ||= {age: 0, turn: 0, wind: 0, look: PI / 2, end: 0}; s.marks = []; s.t = 0; s.since = s.age; g.outcome = ''; g.safety = false; if (!b.phase) g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0}; },
            steer(api, phase, at, dt) { const b = api.boss, s = b.wake; s.age += dt; if (b.entering > 0 || b.ease > 0 || b.dying) return; if (X2.band(b, s.t += dt, LEAST[api.level], MOST[api.level]) <= 0) { s.marks.length = 0; api.endPhase(); } },
            shot(api, shot) {
                const b = api.boss, s = b.wake; if (b.entering > 0 || b.ease > 0 || hypot(shot.x - X, shot.y - Y) > 22) return false;
                b.hurt = 1; b.hp = max(b.hp - api.counts(shot.weight || 1), b.maxHp * (1 - s.t / LEAST[api.level])); api.gain(10 * api.g.multiplier); api.emit('hit', shot.x, shot.y, 1, 'boss'); if (b.hp <= 0) { s.marks.length = 0; api.endPhase(); } return true;
            },
            dies: () => 3.2, die(api, dt) { const s = api.boss.wake; s.age += dt; s.end += dt; api.g.ship.safe = 2; for (const q of api.g.bullets) q.on = false; },
            targets(g, consider) { if (g.boss.entering <= 0) consider(X, Y, 0, 80, -1); }, stuck: () => 0,
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); }, prepare: () => look?.prepare(), shard(ctx, q, b) { look?.shard(ctx, q, b); }, bar: (ctx, b, color, t, calm) => look ? (look.bar(ctx, (length - 1 - b.phase + max(0, b.hp / b.maxHp)) / length * REST, b, t), true) : false
        };
    }
    return {boss, ACTS, WALLS, LEAST, MOST, WARN, REST, X, Y};
});

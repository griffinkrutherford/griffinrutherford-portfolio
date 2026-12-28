/*
 * The rules of worlds 10 to 12, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 *   tether   a heavy balloon on a string above the ship. It swings, knocks things over, and stops shots until it is out of air
 *   still    everything but the ship moves only as much as the ship does: nearly not at all, half when it fires, fully when it flies
 *   double   a second ship that goes the other way. g.mid is the line between the two; on that line they are one
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDeepRules = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, min, max, abs, hypot} = Math, clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    const STRING = 46, LIFT = 430, REST = .06, FIRING = .5, FULL = 1.12, LIMP = .3, ONE = 7; // ONE: this near the line the two ships are one

    return function create(g, {W, emit, knock, sizes}) {
        const {ship} = g, balloon = {x: 90, y: 180, vx: 0, vy: 0, air: 1, limp: false, hit: 0, bonk: 0, r: 13};
        let clock = 0, lastX = 90, lastY = 0;
        Object.assign(g, {balloon, haste: 1, mid: 90, twinX: 90, one: false});

        function begin() {
            clock = 0; g.haste = 1; g.mid = 90; g.one = false; g.twinX = 180 - ship.x; lastX = ship.x; lastY = ship.y;
            Object.assign(balloon, {x: ship.x, y: ship.y - 10 - STRING, vx: 0, vy: 0, air: 1, limp: false, hit: 0, bonk: 0, r: 13});
        }
        const twinOf = x => clamp(2 * g.mid - x, 9, W - 9);

        /* ---------- The balloon ---------- */

        function swing(dt) {
            const b = balloon, ax = ship.x, ay = ship.y - 10;
            b.hit = max(0, b.hit - dt * 3); b.bonk = max(0, b.bonk - dt);
            b.air = min(1, b.air + dt * (b.limp ? .28 : .1)); if (b.limp && b.air > .8) { b.limp = false; emit('puff', b.x, b.y, 1); }
            b.r += ((b.limp ? 5 : 7 + 6 * b.air) - b.r) * min(1, dt * 8);
            b.vy -= LIFT * dt; b.vx -= b.vx * .55 * dt; b.vy -= b.vy * .55 * dt;
            b.x += b.vx * dt; b.y += b.vy * dt;
            const dx = b.x - ax, dy = b.y - ay, d = hypot(dx, dy) || 1;
            if (d > STRING) { // the string is tight: it keeps only what goes round
                const nx = dx / d, ny = dy / d, sx = (ax - lastX) / dt, sy = (ay - lastY) / dt, out = (b.vx - sx) * nx + (b.vy - sy) * ny;
                b.x = ax + nx * STRING; b.y = ay + ny * STRING; if (out > 0) { b.vx -= out * nx; b.vy -= out * ny; }
            }
            const fast = hypot(b.vx, b.vy); if (fast > 320) { b.vx *= 320 / fast; b.vy *= 320 / fast; }
            if (b.x < b.r) { b.x = b.r; b.vx = abs(b.vx) * .8; } else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -abs(b.vx) * .8; }
            lastX = ax; lastY = ay;
        }
        function bounce(x, y, push) {
            const b = balloon, dx = b.x - x, dy = b.y - y, d = hypot(dx, dy) || 1;
            b.vx = b.vx * .3 + dx / d * push; b.vy = b.vy * .3 + dy / d * push; b.hit = 1;
        }
        /* Everything it touches: creatures are knocked over, a boss is asked what it thinks of that. */
        function touch(api) {
            const b = balloon; if (b.limp || ship.dead > 0) return;
            for (const e of g.enemies) {
                if (!e.state || e.role === 'word') continue;
                const size = sizes[e.role]; if (abs(e.x - b.x) > size.w + b.r - 2 || abs(e.y - b.y) > size.h + b.r - 2 || e.hurt > 0) continue;
                bounce(e.x, e.y, e.role === 'rock' ? 130 : 70); emit('bonk', e.x, e.y, 0, e.role); knock(e, 2);
            }
            const {boss} = g; if (!boss.on || boss.dying || boss.entering || boss.ease > 0 || !boss.def.bonk || b.bonk > 0) return;
            for (const p of boss.parts) {
                const dx = max(0, abs(b.x - boss.x - p.x) - p.w / 2), dy = max(0, abs(b.y - boss.y - p.y) - p.h / 2);
                if (!p.alive || hypot(dx, dy) > b.r) continue;
                b.bonk = .55; bounce(boss.x + p.x, boss.y + p.y, 150); emit('bonk', b.x, b.y, 1, 'boss'); boss.def.bonk(api, p); return;
            }
        }
        /* A shot that meets it is gone, and so is some of its air. */
        function stops(s) {
            const b = balloon; if (b.limp || ship.dead > 0 || hypot(s.x - b.x, s.y - b.y) > b.r + s.size) return false;
            b.air -= .15; b.hit = 1; b.vy += 24; if (b.air < LIMP) { b.limp = true; b.air = 0; emit('puff', b.x, b.y, 0); } else emit('bonk', s.x, s.y, 2, 'shot');
            return true;
        }

        /* ---------- Stillness and the second ship ---------- */

        function tempo(dt) {
            const go = min(1, hypot(ship.x - lastX, ship.y - lastY) / dt / 110), awake = g.state !== 'play' || ship.dead > 0 || g.boss.on && (g.boss.dying > 0 || g.boss.entering > 0 || g.boss.ease > 0) ? 1 : 0;
            lastX = ship.x; lastY = ship.y;
            g.haste += (max(awake, REST + (FULL - REST) * go, ship.cool > -.15 ? FIRING : 0) - g.haste) * min(1, dt * 11);
        }
        function pair(dt) {
            const sway = g.rules.double.sway; clock += dt; if (sway) g.mid = 90 + sway * sin(clock * .5) * min(1, clock / 4);
            const near = abs(ship.x - g.mid) < ONE; if (near !== g.one) { g.one = near; if (g.state === 'play') emit('meet', g.mid, ship.y, near ? 1 : 0); }
            g.twinX = near ? ship.x : twinOf(ship.x);
        }
        return {
            begin, stops, touch, twinOf,
            /* After the ship has moved, in the ship's own time. */
            step(dt) { if (g.rules.tether) swing(dt); if (g.rules.still) tempo(dt); if (g.rules.double) pair(dt); }
        };
    };
});

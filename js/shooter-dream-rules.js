/*
 * The rules that bend after the end, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 *   room     the wall that looks is down: formations fall across the room, shots lean, dances turn with it
 *   swallow  shots that hit nothing are counted, and come back as creatures (in a dance: as more dancers)
 *   throat   soft walls that move; they push the ship and swallow shots
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDreamRules = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, min, max, abs, floor, hypot, PI} = Math, DOWN = PI / 2;
    const clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    /* Ceiling, right, floor, left: where things are pulled, in pixels a second each second. Shots of the player lean harder, they are faster. */
    const PULL = [{x: 0, y: -7}, {x: 20, y: 0}, {x: 0, y: 34}, {x: -20, y: 0}], LEAN = 2.6, WARN = 2, TEETH = [12, 10, 9, 8];

    return function create(g, {W, H, SHIP_Y, PITCH, ROW, TOP, random, emit, bring}) {
        const ship = g.ship, slot = {x: 0, y: 0};
        let clock = 0, eaten = -1;
        Object.assign(g, {wall: 0, wallFrom: 0, wallNext: 0, wallWarn: 0, fall: 1, pullX: 0, pullY: 0, flowX: 0, flowY: 0, eyes: new Float32Array(4), belly: 0, teeth: TEETH[g.mode.level], returned: 0, wallL: 0, wallR: W, throat});

        function begin() {
            clock = 0;
            g.wall = g.wallFrom = g.wallNext = 0; g.wallWarn = 0; g.fall = 1; g.pullX = g.pullY = g.flowX = g.flowY = 0; g.eyes.fill(0); g.belly = g.returned = 0; eaten = -1; g.wallL = 0; g.wallR = W;
        }

        /* ---------- The room ---------- */

        function turnRoom(wall) {
            g.wallWarn = 0; g.wallNext = wall;
            if (wall === g.wall) return;
            g.wallFrom = g.wall; g.wall = wall; g.fall = 0;
            emit('wall', 90, 100, wall, 'turn');
        }
        function warn(wall, left) {
            if (wall === g.wall) return;
            if (!g.wallWarn) emit('wall', 90, 100, wall, 'warn');
            g.wallNext = wall; g.wallWarn = clamp(1 - left / WARN, .01, 1);
        }
        function room(dt) {
            const rule = g.rules.room, {waves} = g.stage;
            clock += dt;
            if (g.fall < 1) g.fall = min(1, g.fall + dt / 1.5);
            if (rule.walls) {
                const at = (clock - rule.first) / rule.every, n = floor(at), next = rule.walls[max(0, n + 1) % rule.walls.length];
                if (n >= 0 && rule.walls[n % rule.walls.length] !== g.wall) turnRoom(rule.walls[n % rule.walls.length]);
                else { const left = rule.first + (n + 1) * rule.every - clock; if (left < WARN) warn(next, left); }
            } else if (waves) for (let i = 0; i < waves.length; i++) {
                if (waves[i].wall === undefined) continue;
                const left = waves[i].at - g.stageTime;
                if (left <= 0) { if (left > -dt * 1.5) turnRoom(waves[i].wall); } else { if (left < WARN) warn(waves[i].wall, left); break; }
            }
            const soft = min(1, dt * 2.2), to = PULL[g.wall], k = g.mode.speed * g.mode.speed;
            g.pullX += (to.x * k - g.pullX) * soft; g.pullY += (to.y * k - g.pullY) * soft;
            /* The paper drifts toward the floor, and the eye there opens. */
            g.flowX += PULL[g.wall].x * dt * .7; g.flowY += PULL[g.wall].y * dt * (g.wall ? .4 : 2);
            for (let i = 0; i < 4; i++) g.eyes[i] += ((i === g.wall ? 1 : i === g.wallNext ? g.wallWarn * .55 : 0) - g.eyes[i]) * min(1, dt * 5);
        }
        /* Where a place in the formation is while `wall` is its floor. */
        function against(e, wall) {
            const grid = g.grid, sway = sin(grid.t * .7), breath = 1 + .08 * sin(grid.t * 1.5) * grid.joined, u = (e.col - (grid.cols - 1) / 2) * breath;
            if (wall === 0) { slot.x = 90 + u * PITCH + 7 * sway; slot.y = TOP + e.row * ROW; }
            else if (wall === 2) { slot.x = 90 - u * PITCH - 7 * sway; slot.y = 188 - e.row * 15; }
            else { const side = wall === 1 ? 1 : -1; slot.x = 90 + side * (76 - e.row * 15); slot.y = 100 + side * u * 16 + 5 * sway; }
        }
        /* Everything lets go of the old wall, drops, and rattles once where it lands. */
        function place(e) {
            const late = clamp(g.fall * 1.45 - ((e.col * 5 + e.row * 3) % 8) * .056, 0, 1);
            if (late >= 1) { against(e, g.wall); return slot; }
            const drop = late < .78 ? late * late / .6084 : 1 - .07 * sin((late - .78) / .22 * PI);
            against(e, g.wallFrom); const x = slot.x, y = slot.y;
            against(e, g.wall); slot.x = x + (slot.x - x) * drop; slot.y = y + (slot.y - y) * drop;
            return slot;
        }
        /* A flight path, seen from the wall it was drawn on. Turns e.x, e.y in place. */
        function turnPath(e) {
            const x = e.x - 90, y = e.y - 104;
            if (e.wall === 1) { e.x = 90 - y; e.y = 104 + x; } else if (e.wall === 3) { e.x = 90 + y; e.y = 104 - x; } else if (e.wall === 2) { e.x = 90 - x; e.y = 104 - y; }
        }
        /* The angle that lands on the ship although the room leans. */
        function aim(x, y, speed) {
            const dx = ship.x - x, dy = SHIP_Y - y, t = hypot(dx, dy) / (speed * g.mode.speed);
            return Math.atan2(dy - .5 * g.pullY * t * t, dx - .5 * g.pullX * t * t);
        }

        /* ---------- The swallow ---------- */

        /* One volley counts once, however many ships fired it. */
        function swallow(s) {
            if (s.volley === eaten) return;
            eaten = s.volley; g.belly++;
            emit('swallow', clamp(s.x, 4, W - 4), max(4, s.y), g.belly);
            if (g.belly < g.teeth) return;
            g.belly = 0; g.returned++;
            bring(clamp(s.x, 16, W - 16));
        }
        /* How far the soft walls reach in at height y. A gulp goes down them every few seconds. */
        function throat(y) {
            const s = g.scroll, gulp = (g.time * 105) % 760 - 60, d = (y - gulp) / 40, squeeze = 24 * Math.exp(-d * d);
            g.wallL = 8 + 11 * (1 + sin((y - s) / 47)) + squeeze; g.wallR = W - 8 - 11 * (1 + sin((y - s) / 58 + 2)) - squeeze;
        }

        return {
            begin, swallow, throat, place, turnPath, aim, turnRoom, warn,
            idle(dt) { if (g.rules.room && !g.rules.room.held) g.eyes[0] = min(1, g.eyes[0] + dt * .6); },
            step(dt) { if (g.rules.room) room(dt); },
            pullShot(s, dt) { s.vx += g.pullX * LEAN * dt; },
            pullBullet(b, dt) { b.vx += g.pullX * dt; b.vy += g.pullY * dt; }
        };
    };
});

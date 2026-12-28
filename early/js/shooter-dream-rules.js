/*
 * The rules that bend after the end, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 *   room     the wall that looks is down: formations fall across the room, shots lean, dances turn with it
 *   swallow  shots that hit nothing are counted, and come back as creatures (in a dance: as more dancers)
 *   throat   soft walls that move; they push the ship and swallow shots
 *   time     now and then everything but the player runs backwards: enemies retrace their way, shots return to who fired them
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDreamRules = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, min, max, abs, floor, hypot, PI} = Math, DOWN = PI / 2;
    const clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    /* Ceiling, right, floor, left: where things are pulled, in pixels a second each second. Shots of the player lean harder, they are faster. */
    const PULL = [{x: 0, y: -7}, {x: 20, y: 0}, {x: 0, y: 34}, {x: -20, y: 0}], LEAN = 2.6, WARN = 2, TEETH = [12, 10, 9, 8], JOIN = 3, SNARE = 6; // the last two are states of shooter-core.js

    return function create(g, {W, H, SHIP_Y, PITCH, ROW, TOP, random, emit, bring}) {
        const ship = g.ship, slot = {x: 0, y: 0};
        let clock = 0, eatenAt = 0;
        const eaten = new Int32Array(12).fill(-1);
        /* Where every enemy has been: the last four seconds, 30 times a second. */
        const N = g.enemies.length, KEEP = 128, PER = 7, RATE = 30, past = new Float32Array(N * KEEP * PER), head = new Uint8Array(N), known = new Uint8Array(N);
        let since = 0, gone = 0;
        Object.assign(g, {wall: 0, wallFrom: 0, wallNext: 0, wallWarn: 0, fall: 1, pullX: 0, pullY: 0, flowX: 0, flowY: 0, eyes: new Float32Array(4), belly: 0, teeth: TEETH[g.mode.level], returned: 0, wallL: 0, wallR: W, throat, reversed: false, timeWarn: 0, timeLeft: 0, flow: 0, pace: 1});

        function begin() {
            clock = 0;
            g.wall = g.wallFrom = g.wallNext = 0; g.wallWarn = 0; g.fall = 1; g.pullX = g.pullY = g.flowX = g.flowY = 0; g.eyes.fill(0); g.belly = g.returned = 0; eaten.fill(-1); g.wallL = 0; g.wallR = W;
            g.reversed = false; g.timeWarn = 0; g.timeLeft = 0; g.pace = 1; since = gone = 0; known.fill(0);
        }

        /* ---------- The room ---------- */

        const FALL = 2.2; // seconds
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
            if (g.fall < 1) g.fall = min(1, g.fall + dt / FALL);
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
        function middle(wall, row) { slot.x = wall & 1 ? 90 + (wall === 1 ? 1 : -1) * (76 - row * 15) : 90; slot.y = wall === 0 ? TOP + row * ROW : wall === 2 ? 188 - row * 15 : 100; }
        /* Everything lets go of the old wall, drops, and rattles once where it lands. */
        function place(e) {
            const late = clamp(g.fall * 1.15 - ((e.col * 5 + e.row * 3) % 8) * .02, 0, 1);
            if (late >= 1) { against(e, g.wall); return slot; }
            const drop = late < .78 ? late * late / .6084 : 1 - .07 * sin((late - .78) / .22 * PI);
            /* The crowd swings round as one body, the way the room does. Straight across, it would be pressed together, and so many bright creatures over each other flicker. */
            const mid = (g.grid.rows - 1) / 2, quarter = ((g.wall - g.wallFrom + 6) % 4 - 2) * PI / 2;
            middle(g.wallFrom, mid); const ax = slot.x, ay = slot.y; middle(g.wall, mid); const bx = slot.x, by = slot.y;
            against(e, g.wallFrom); let dx = slot.x - ax, dy = slot.y - ay, c = cos(quarter * drop), s = sin(quarter * drop); const x = dx * c - dy * s, y = dx * s + dy * c;
            against(e, g.wall); dx = slot.x - bx; dy = slot.y - by; c = cos(quarter * (drop - 1)); s = sin(quarter * (drop - 1));
            slot.x = ax + (bx - ax) * drop + x + (dx * c - dy * s - x) * drop; slot.y = ay + (by - ay) * drop + y + (dx * s + dy * c - y) * drop;
            return slot;
        }
        /* A flight path, seen from the wall it was drawn on. Turns e.x, e.y in place. */
        function turnPath(e) {
            const x = e.x - 90, y = e.y - 104;
            if (e.wall === 1) { e.x = 90 - y; e.y = 104 + x; } else if (e.wall === 3) { e.x = 90 + y; e.y = 104 - x; } else if (e.wall === 2) { e.x = 90 - x; e.y = 104 - y; }
        }
        /* The angle that lands on the ship although the room leans. */
        function aim(x, y, speed) {
            const dx = ship.x - x, dy = ship.y - y, t = hypot(dx, dy) / (speed * g.mode.speed);
            return Math.atan2(dy - .5 * g.pullY * t * t, dx - .5 * g.pullX * t * t);
        }

        /* ---------- The swallow ---------- */

        /* One volley counts once, however many ships fired it. */
        function swallow(s) {
            if (eaten.includes(s.volley)) return;
            eaten[eatenAt = (eatenAt + 1) % eaten.length] = s.volley; g.belly++;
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

        /* ---------- Time ---------- */

        const at = (i, back) => (i * KEEP + (head[i] - 1 - back + KEEP * 2) % KEEP) * PER;
        function remember(dt) {
            since += dt * RATE;
            if (since < 1) return;
            since -= 1;
            for (let i = 0; i < N; i++) {
                const e = g.enemies[i];
                if (!e.state) { known[i] = 0; continue; }
                const p = (i * KEEP + head[i]) * PER;
                past[p] = e.state; past[p + 1] = e.x; past[p + 2] = e.y; past[p + 3] = e.a; past[p + 4] = e.t; past[p + 5] = e.d; past[p + 6] = e.fire;
                head[i] = (head[i] + 1) % KEEP; if (known[i] < KEEP) known[i]++;
            }
        }
        const lasting = e => e.carry || e.state === SNARE; // a captor at work does not let go
        /* One step back along its own way. Someone who had not been there yet waits where they came in. */
        function retrace(e, dt) {
            const i = e.n, x = e.x, y = e.y;
            if (!known[i]) { e.vx = e.vy = 0; return; }
            const back = min(gone, known[i] - 1), n = floor(back), k = back - n, a = at(i, n), b = at(i, min(n + 1, known[i] - 1));
            const far = hypot(past[b + 1] - past[a + 1], past[b + 2] - past[a + 2]) > 40 ? 0 : k; // no gliding across a jump
            e.x = past[a + 1] + (past[b + 1] - past[a + 1]) * far; e.y = past[a + 2] + (past[b + 2] - past[a + 2]) * far;
            e.vx = (e.x - x) / dt; e.vy = (e.y - y) / dt; if (abs(e.vx) + abs(e.vy) > 900) e.vx = e.vy = 0;
            if (e.hurt > 0) e.hurt -= dt;
        }
        function resume() {
            for (const e of g.enemies) {
                if (!e.state || lasting(e) || !known[e.n]) continue;
                const n = min(floor(gone), known[e.n] - 1), p = at(e.n, n);
                e.state = past[p] === SNARE ? JOIN : past[p]; e.a = past[p + 3]; e.t = past[p + 4]; e.d = past[p + 5]; e.fire = past[p + 6];
                head[e.n] = (head[e.n] - n + KEEP) % KEEP; known[e.n] -= n;
            }
            gone = 0;
        }
        function time(dt) {
            const rule = g.rules.time, t = (clock += dt) - rule.first, part = t < 0 ? t : t % rule.every, on = t >= 0 && part < rule.lasts, left = t < 0 ? -t : rule.every - part;
            if (on !== g.reversed) { g.reversed = on; emit('time', 90, 130, on ? 1 : 0, on ? 'back' : 'on'); if (!on) resume(); }
            const near = !on && left < WARN;
            if (near && !g.timeWarn) emit('time', 90, 130, 2, 'warn');
            g.timeWarn = near ? max(.01, 1 - left / WARN) : 0; g.timeLeft = on ? rule.lasts - part : left;
            if (on) { gone += dt * RATE; g.grid.t -= dt; g.stageTime -= dt; g.scroll -= 2 * g.scrollSpeed * dt; } else remember(dt);
        }

        return {
            born(e) { known[e.n] = 0; }, lasting, retrace,
            flow(dt) { g.pace += ((g.reversed ? -1 : 1) - g.pace) * min(1, dt * 5); g.flow += dt * g.pace; },
            begin, swallow, throat, place, turnPath, aim, turnRoom, warn,
            idle(dt) { if (g.rules.room && !g.rules.room.held) g.eyes[0] = min(1, g.eyes[0] + dt * .6); },
            step(dt) { if (g.rules.room) room(dt); if (g.rules.time) time(dt); },
            pullShot(s, dt) { s.vx += g.pullX * LEAN * dt; },
            pullBullet(b, dt) { b.vx += g.pullX * dt; b.vy += g.pullY * dt; }
        };
    };
});

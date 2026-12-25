/*
 * The pilot that plays the shooter by itself: on the homepage, in the start screen, and in the tests that prove
 * every stage can be beaten. It sees only what is on the screen and obeys the same ship speed as a player.
 * It looks one second ahead, drops every course that meets a bullet, and picks the best target among the rest.
 * It keeps to the lower line, and flies forward for an item that hangs there or when no course along the line is clear.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-core.js')); else root.ShooterPilot = make(root.ShooterCore);
})(typeof self !== 'undefined' ? self : this, function (core) {
    'use strict';
    const {W, SHIP_Y, SHIP_SPEED, SHOT_SPEED, WING, ROLES, STATES} = core;
    const {OFF, SLOT, SNARE} = STATES;
    const COURSES = 25, LOOK = .07, STEPS = 15, CLEAR = 260, ESCAPES = [-40, 40, -80];

    /* `every`: steps between two looks at the screen. `misses`: how often it looks and does not take in what it sees.
       `sway`: how far, in pixels, its hand strays from where it wants to be. */
    function create({every = 5, misses = 0, sway = 0, seed = 1, fuses = true} = {}) {
        let dice = seed >>> 0;
        const chance = () => { dice = (dice * 1664525 + 1013904223) >>> 0; return dice / 4294967296; };
        const input = {move: 0, climb: 0, drag: 0, lift: 0, fire: true, tap: false, shift: false, fuse: false};
        const cost = new Float32Array(COURSES), level = new Float64Array(STEPS);
        let hold = false, astray = 0, errand = null, wait = 0, goal = 90, goalY = SHIP_Y, wishY = SHIP_Y, shiftWait = 0, sure = false; // sure: a shot from here will hit something

        const gap = (g, a, b) => { let d = Math.abs(a - b); if (g.rules.wrap && d > W / 2) d = W - d; return d; };

        /* Where will the ship be t seconds from now on its way to x? */
        const onWay = (from, to, t, speed) => { const go = speed * t, d = to - from; return Math.abs(d) <= go ? to : from + Math.sign(d) * go; };

        function think(g) {
            const {ship} = g, low = ship.ships > 1 ? 9 + WING : 9, span = (g.out ? g.outside.w : W) - 9 - (ship.ships > 2 ? WING : 0) - low;
            let target = 90, worth = -1e9, hue = -1;
            const wants = g.lives > 2 && ship.ships < 3; // a ship in reserve is worth more at one's side
            const consider = (x, y, vx, value, itsHue) => {
                const t = (ship.y - y) / SHOT_SPEED;
                let lead = x + Math.max(-90, Math.min(90, vx)) * t;
                if (g.pullX) lead -= 1.3 * g.pullX * t * t;
                if (g.rules.wrap) lead = (lead + W) % W;
                const v = value - gap(g, lead, ship.x) * .55 - (itsHue >= 0 && itsHue !== ship.hue ? 16 : 0);
                if (v > worth) { worth = v; target = lead; hue = itsHue; }
            };
            for (const e of g.enemies) {
                if (e.state === OFF || e.y > ship.y - 26 || e.y < 0) continue;
                consider(e.x, e.y, e.vx, (e.state === SLOT ? 40 : e.y > 60 ? 60 : 30) + (e.carry || e.cargo ? 60 : 0) + (e.role === 'captor' && wants && !e.carry && !e.cargo ? -70 : 0) + (e.role === 'rock' ? -45 : 0) + (e.role === 'courier' ? 20 : 0), e.hue);
            }
            if (g.boss.on && g.boss.def.targets) g.boss.def.targets(g, consider);
            else if (g.boss.on && !g.boss.entering) for (const p of g.boss.parts) if (p.alive && g.boss.def.lure) { const worth = g.boss.def.lure(g.boss, p); if (worth) consider(g.boss.x + p.x, g.boss.y + p.y, 0, worth, -1); } else if (p.alive && !p.solid) consider(g.boss.x + p.x, g.boss.y + p.y, 0, (p.weak ? 80 : 60) - (p.open ? 0 : 50), p.hue);
            const at = target, sureOf = worth; let wish = g.boss.on && !g.boss.entering && g.boss.def.wish?.(g) || SHIP_Y;
            for (const item of g.items) if (item.on && item.y > 90) { const v = 85 - gap(g, item.x, ship.x) * .3; if (v > worth) { worth = v; target = item.x; wish = item.high ? Math.min(SHIP_Y, Math.max(g.roof, item.y)) : SHIP_Y; } }
            errand = g.boss.on && g.boss.def.goal?.(g) || null; if (errand) { worth = errand.worth; target = errand.x; wish = Math.min(SHIP_Y, Math.max(g.roof, errand.y)); } // what this fight wants of a pilot
            if (hue >= 0 && hue !== ship.hue && shiftWait <= 0) { input.shift = true; shiftWait = .25; }

            wishY = wish;
            const near = Math.abs(at - ship.x);
            sure = sureOf > -1e8 && (near < 7 || ship.ships > 1 && Math.abs(near - WING) < 6 && (ship.ships > 2 || at < ship.x));
            /* What each course costs on the way to height `to`. */
            let toY = wish, speed = SHIP_SPEED;
            const danger = (x0, y0, vx, vy, rx, ry, weight, ax = 0, ay = 0) => {
                let n = 0;
                for (let k = 0; k < STEPS; k++) { // when is it at the ship's height?
                    const t = k * LOOK;
                    if (Math.abs(y0 + (vy + ay * t / 2) * t - onWay(ship.y, toY, t, speed)) <= 6 + ry + Math.abs(vy) * LOOK * .5) level[n++] = t;
                }
                for (let c = 0; n && c < COURSES; c++) {
                    const to = low + span * c / (COURSES - 1);
                    for (let k = 0; k < n; k++) {
                        const t = level[k], d = gap(g, onWay(ship.x, to, t, speed), x0 + (vx + ax * t / 2) * t), room = 5 + rx;
                        if (d < room) { cost[c] += weight * (1.3 - t) * (1.4 - d / room * .7); break; }
                        if (d < room + 5) cost[c] += 6 * (1.2 - t);
                    }
                }
            };
            hold = false;
            const slow = Math.max(.4, g.lull) * (g.reversed ? -.72 : 1);
            const weigh = to => {
                toY = to; speed = Math.abs(to - ship.y) > 3 ? SHIP_SPEED * .75 : SHIP_SPEED;
                for (let c = 0; c < COURSES; c++) {
                    const x = low + span * c / (COURSES - 1);
                    cost[c] = gap(g, x, target) * .5 + Math.abs(x - 90) * .04;
                }
                if (wants && ship.taken <= 0) for (const e of g.enemies) if (e.state === SNARE && !e.carry) { if (gap(g, e.x, ship.x) < 26) hold = true; if (e.y > 100) for (let c = 0; c < COURSES; c++) cost[c] += gap(g, low + span * c / (COURSES - 1), e.x) * 1.5 - 40; }
                for (const b of g.bullets) if (b.on && b.y > 90 && !b.safe) danger(b.x, b.y, b.vx * slow, b.vy * slow, b.size, b.size, 900, g.pullX, g.pullY);
                for (const e of g.enemies) {
                    if (e.state === OFF || e.dancer) continue;
                    if (e.y > 120 && e.state !== SLOT) danger(e.x, e.y, e.vx, g.reversed ? e.vy : Math.max(e.vy, 20), ROLES[e.role].w, ROLES[e.role].h, 900);
                    if (e.state === SNARE && !e.carry && g.lives <= 2) danger(e.x, ship.y, 0, 0, 12, 4, 500);
                }
                /* A wave leaves one quiet place; the first to arrive counts most. */
                if (g.boss.on && g.boss.last) for (const w of g.boss.last.waves) if (w.on && w.y < toY) { const t = (toY - w.y) / w.speed; for (let c = 0; c < COURSES; c++) { const off = Math.abs(low + span * c / (COURSES - 1) - w.gap) - w.wide / 2 + 6; if (off > 0) cost[c] += (600 + off * 9) / (.3 + t); } }
                for (const b of g.beams) if (b.on) danger(b.x, toY, 0, 0, b.width / 2 + 3, 4, 1200);
                if (g.boss.on && !g.boss.dying) g.boss.def.dangers?.(g, danger);
                let best = 0;
                for (let c = 1; c < COURSES; c++) if (cost[c] < cost[best]) best = c;
                return best;
            };
            let best = weigh(wish), least = cost[best]; goalY = wish;
            if (least > CLEAR && !g.out) for (const by of ESCAPES) {
                const to = Math.max(g.roof, Math.min(SHIP_Y, ship.y + by));
                if (Math.abs(to - ship.y) < 8) continue;
                const other = weigh(to), price = cost[other] + (SHIP_Y - to) * .5;
                if (price < least * .7) { least = price; best = other; goalY = to; }
            }
            goal = low + span * best / (COURSES - 1);
        }

        return {
            input, goal: () => goal, height: () => wishY, errand: () => errand,
            /* Fills and returns the input for the next step. */
            fly(g) {
                input.shift = false; input.tap = false; input.fuse = !!g.fusable && fuses;
                if (shiftWait > 0) shiftWait -= core.STEP;
                if (--wait <= 0) { wait = every; if (!misses || chance() >= misses) think(g); }
                if (sway) astray += (chance() * 2 - 1) * sway * .22 - astray * .017; // wanders, and comes back within half a second
                const d = goal + astray - g.ship.x;
                const up = g.ship.y - goalY;
                input.climb = Math.abs(up) < 1.2 ? 0 : Math.max(-1, Math.min(1, up / 2));
                input.move = Math.abs(d) < 1.2 ? 0 : Math.max(-1, Math.min(1, d / 2)) * (g.mirrored ? -1 : 1);
                // Taps on the beat like a careful player; holds the trigger otherwise.
                const part = g.beat % 1;
                // Where a wasted shot comes back, it only fires at what it will hit.
                const quiet = hold || (g.rules.swallow || g.boss.on && g.boss.def.picky) && !sure;
                input.fire = !quiet;
                input.tap = !quiet && !!g.rules.beat && part < .06;
                if (g.boss.on && g.boss.def.hand) g.boss.def.hand(g, input);
                return input;
            }
        };
    }
    return {create};
});

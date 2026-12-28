/*
 * The rules of the worlds of pack K1, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 *   water    shots slow down and drift up. Bubbles rise from below, keep what flies into them, and burst with all of it on
 *            the first thing they touch. {drain: true}: the surface sinks and rises; g.waterline is its height, above it is air
 *   yarn     everybody hangs on a thread, up to so many (per) on each. In the middle of it they hold out (tough). The one at the
 *            loose end does not, and then the end is in your hand: every few pixels you fly (pull) unravel the next one
 *   fold     the page folds just ahead of the ship: what lies between the two creases is pressed flat, and while it is folded
 *            what comes down to the upper crease comes out of the lower one, and the other way round. {first, every, lasts, tall}
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-powers.js')); else root.ShooterK1Rules = make(root.ShooterPowers);
})(typeof self !== 'undefined' ? self : this, function (Powers) {
    'use strict';

    const {sin, cos, min, max, abs, hypot, PI} = Math, TAU = PI * 2;
    const DRIFT = 40, RISE = 54, DRAG = 2.7, HOLD = 8, FULL_AGAIN = -40; // how fast a spent shot rises, and a bubble, which overtakes it, how the water brakes it, what fits into a bubble, a surface out of sight
    const RELEASED = Powers.spec({look: 'drop', inks: ['#ffffff', '#8ff0ff', '#2a8ac0'], life: .8, pass: 1});

    return function create(g, {W, H, OFF, BACK, PATH, SLOT, SHOT_SPEED, random, emit, knock, sizes, piece}) {
        const {ship} = g, bubbles = g.bubbles = Array.from({length: 9}, () => ({on: false, x: 0, y: 0, vx: 0, vy: 0, r: 9, n: 0, t: 0, seed: 0, hit: 0}));
        /* A thread: places in the pool of enemies in the order they came, -1 for who is gone. */
        const threads = Array.from({length: 10}, () => ({on: false, who: new Int16Array(16), n: 0, age: 0, open: false})), hangs = new Int8Array(g.enemies.length);
        const yarn = g.yarn = {threads, held: -1, pull: 0, idle: 0, slack: 0, scarf: 0, end: -1}, SCARF = 24, SLIP = 2.6;
        /* top and bottom: the two creases. shut: how far it is folded, 0 to 1. warn: 0 to 1 while the creases follow the ship. */
        const page = g.page = {top: 100, bottom: 146, shut: 0, warn: 0, folded: false, t: 0}, WARN = 2, SET = .45, CREASE = .3, REST = 1.35, AHEAD = 44;
        let clock = 0, next = 0, vent = 0, now = -1, px = 90, py = 246;
        g.waterline = FULL_AGAIN;

        function begin() { clock = 0; next = .3; vent = 2; g.waterline = FULL_AGAIN; for (const b of bubbles) b.on = false; for (const t of threads) t.on = false; hangs.fill(-1); yarn.held = yarn.end = now = -1; yarn.pull = yarn.slack = 0; if (!g.rules.yarn) yarn.scarf = 0; page.shut = page.warn = 0; page.folded = false; page.t = g.rules.fold ? g.rules.fold.first ?? 5 : 0; }

        /* ---------- Water ---------- */

        function rise(x, y = H + 12) {
            for (const b of bubbles) if (!b.on) { b.on = true; b.x = x; b.y = y; b.vx = 0; b.vy = -RISE; b.r = 8; b.n = 0; b.t = 0; b.seed = random() * TAU; b.hit = 0; return b; }
            return null;
        }
        /* Everything it has kept flies off in all directions, and two splashes with it. */
        function burst(b) {
            b.on = false; emit('pop', b.x, b.y, b.n); if (!b.n) return;
            const n = 2 + b.n; for (let i = 0; i < n; i++) piece(b.x, b.y, -PI / 2 + i / n * TAU, 190, RELEASED);
        }
        function keep(b, x, y) { b.n++; b.hit = 1; emit('carry', x, y, b.n); }
        const surface = t => t < 4 ? FULL_AGAIN : FULL_AGAIN + 246 * (.5 - .5 * cos((t - 4) * .42));

        function water(dt, api) {
            const {drain, every = 1.35} = g.rules.water; clock += dt; if (drain) g.waterline = surface(clock);
            if ((next -= dt) <= 0) { next = every * (.8 + random() * .4); vent = (vent + 1 + Math.floor(random() * 3)) % 5; rise(22 + vent * 34 + (random() - .5) * 16); }
            const near = ship.dead <= 0 && ship.taken <= 0;
            for (const b of bubbles) {
                if (!b.on) continue;
                b.t += dt; b.hit = max(0, b.hit - dt * 4); b.r += (8 + min(HOLD, b.n) * .6 - b.r) * min(1, dt * 9);
                if (near) { // the ship shoves it
                    const dx = b.x - ship.x, dy = b.y - ship.y, d = hypot(dx, dy) || 1;
                    if (d < b.r + 9) { const k = (b.r + 9 - d) * 60 * dt; b.vx += dx / d * k * 9; b.vy += dy / d * k * 9; b.x += dx / d * k * .25; b.y += dy / d * k * .25; }
                }
                b.vx -= b.vx * 1.1 * dt; b.vy += (-RISE - b.vy) * 1.6 * dt; const fast = hypot(b.vx, b.vy); if (fast > 150) { b.vx *= 150 / fast; b.vy *= 150 / fast; }
                b.x += (b.vx + 7 * sin(b.t * 2.3 + b.seed)) * dt; b.y += b.vy * dt;
                if (b.x < b.r) { b.x = b.r; b.vx = abs(b.vx); } else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -abs(b.vx); }
                if (b.y < g.waterline) { burst(b); continue; }
                if (b.y < -14 || b.y > H + 30) { b.on = false; continue; }
                if (g.state === 'play') meet(b, api);
            }
        }
        function meet(b, api) {
            for (const e of g.enemies) {
                if (!e.state || e.role === 'word' || e.y < 4) continue;
                const size = sizes[e.role]; if (abs(e.x - b.x) > size.w + b.r - 2 || abs(e.y - b.y) > size.h + b.r - 2) continue;
                burst(b); knock(e, b.n > 3 ? 3 : 1); return;
            }
            const {boss} = g; if (!boss.on || boss.dying > 0 || boss.entering > 0) return;
            for (const p of boss.parts) {
                if (!p.alive || abs(b.x - boss.x - p.x) > p.w / 2 + b.r - 3 || abs(b.y - boss.y - p.y) > p.h / 2 + b.r - 3) continue;
                if (boss.def.bubble?.(api, b)) b.on = false; else burst(b); return;
            }
        }
        const inside = (x, y, size) => { for (const b of bubbles) if (b.on && b.n < HOLD && b.y > 6 && hypot(b.x - x, b.y - y) < b.r + size) return b; return null; };

        /* ---------- Yarn ---------- */

        const hung = e => e.role !== 'rock' && e.role !== 'mote' && e.role !== 'word';
        /* Whoever has just come in is knotted to the one before. A pause, or a full thread, is a knot. */
        function cast(e, {per = 8, tough = 4}) {
            let t = threads[now];
            if (!t || !t.on || t.open || t.n >= per || t.age > 1.1) { now = threads.findIndex(o => !o.on); t = threads[now]; if (!t) return; t.on = true; t.open = false; t.n = 0; }
            t.who[t.n++] = e.n; t.age = 0; hangs[e.n] = now; e.hp = max(e.hp, tough);
        }
        const last = t => { for (let i = t.n - 1; i >= 0; i--) if (t.who[i] >= 0) return t.who[i]; return -1; };
        function slip() { if (yarn.held < 0) return; yarn.held = -1; yarn.pull = 0; emit('leave', ship.x, ship.y); }
        function knit() { if (yarn.scarf < SCARF && ++yarn.scarf === SCARF) { yarn.scarf = 0; ship.halo = true; emit('perfect', ship.x, ship.y); } }

        function unravel(dt) {
            const {yarn: rule} = g.rules, near = ship.dead <= 0 && ship.taken <= 0; if (!near) { slip(); yarn.scarf = 0; }
            const flown = min(4, hypot(ship.x - px, ship.y - py)); px = ship.x; py = ship.y;
            for (const t of threads) t.age += dt;
            for (const e of g.enemies) { if (e.state === OFF) continue; if (hangs[e.n] === -1 && hung(e)) cast(e, rule); }
            for (let k = 0; k < threads.length; k++) {
                const t = threads[k]; if (!t.on) continue;
                for (let i = 0; i < t.n; i++) {
                    const n = t.who[i]; if (n < 0 || g.enemies[n].state !== OFF && g.enemies[n].state !== BACK) continue;
                    const e = g.enemies[n], end = n === last(t); t.who[i] = -1; hangs[n] = -1;
                    /* Its end is loose: it jumps into the hand of whoever shot it. */
                    if (end && near && e.hp <= 0 && last(t) >= 0) { t.open = true; if (yarn.held !== k) { yarn.held = k; yarn.pull = 0; emit('meet', e.x, e.y, 1); } yarn.slack = 0; }
                }
                const tail = last(t); if (tail < 0) { if (t.age > 1.1 || t.open || t.n >= (rule.per || 8)) { t.on = false; if (yarn.held === k) { yarn.held = -1; yarn.pull = 0; emit('repay', ship.x, ship.y - 20); } } continue; }
                if (t.age > .5 || t.open || t.n >= (rule.per || 8)) g.enemies[tail].hp = min(1, g.enemies[tail].hp);
            }
            if (yarn.held < 0) return;
            yarn.pull += flown; yarn.slack = flown > .15 ? 0 : yarn.slack + dt; if (yarn.slack > SLIP) { slip(); return; }
            const far = rule.pull || 20; if (yarn.pull < far) return;
            const e = g.enemies[last(threads[yarn.held])]; if (e.y < 2) { yarn.pull = far; return; }
            yarn.pull -= far; emit('ravel', e.x, e.y, yarn.scarf); knit(); knock(e, 99);
        }

        /* ---------- Paper ---------- */

        const between = y => y > page.top && y < page.bottom;
        /* What would come to lie inside the fold goes on beyond it. */
        const across = (o, down) => { if (page.folded && between(o.y)) o.y = down ? page.bottom + .5 : page.top - .5; };
        function press(api) {
            emit('crease', 90, page.bottom, 1);
            for (const b of g.bullets) if (b.on && between(b.y)) b.on = false;
            for (const s of g.shots) if (s.on && between(s.y)) s.on = false;
            for (const e of g.enemies) if (e.state !== OFF && e.state !== BACK && e.role !== 'word' && between(e.y)) knock(e, 2);
            if (g.boss.on && !g.boss.dying && !g.boss.entering) g.boss.def.pressed?.(api, page);
        }
        function fold(dt, api) {
            const {every = 8.5, lasts = 3, tall = 46} = g.rules.fold, near = ship.dead <= 0; if (g.state !== 'play') {
                page.warn = 0; if (page.folded) { page.t -= dt; if (page.t < lasts - REST) { page.folded = false; page.t = every; } } // won while it folds: it comes to rest first, or the picture would slide there and back within a second
                page.shut = page.folded ? min(1, page.shut + dt / CREASE) : max(0, page.shut - dt / CREASE);
                return;
            }
            page.t -= dt;
            if (!page.folded) {
                page.shut = max(0, page.shut - dt / CREASE); page.warn = page.t < WARN ? 1 - max(0, page.t) / WARN : 0;
                if (page.t > SET && near) { const want = ship.y - AHEAD; page.bottom += max(-190 * dt, min(190 * dt, want - page.bottom)); page.top = page.bottom - tall; }
                if (page.t <= 0) { page.folded = true; page.warn = 0; page.t = lasts; press(api); }
                return;
            }
            page.shut = min(1, page.shut + dt / CREASE);
            if (ship.y < page.bottom + 9) ship.y = page.bottom + 9;
            for (const e of g.enemies) if (e.state !== OFF && e.state !== PATH && e.state !== SLOT) across(e, e.vy >= 0);
            for (const i of g.items) if (i.on) across(i, true);
            if (page.t <= 0) { page.folded = false; page.t = every; emit('crease', 90, page.bottom, 0); }
        }

        return {
            begin, rise,
            step(dt, api) { if (g.rules.water) water(dt, api); if (g.rules.yarn) unravel(dt); if (g.rules.fold) fold(dt, api); },
            /* One of the player's shots, before it moves. True when a bubble has taken it. */
            shot(s, dt) {
                if (g.rules.fold) across(s, s.vy > 0);
                if (!g.rules.water || s.p === RELEASED && s.life < .2) return false;
                const b = inside(s.x, s.y, 1); if (b) { keep(b, s.x, s.y); s.on = false; return true; }
                if (s.p.smart) return false; // what steers by itself also swims by itself
                const speed = hypot(s.vx, s.vy) || 1;
                if (s.y < g.waterline) { const k = min(SHOT_SPEED, speed + 700 * dt) / speed; s.vx *= k; s.vy *= k; return false; }
                if (speed > DRIFT + 2) { const k = max(DRIFT / speed, 1 - DRAG * dt); s.vx *= k; s.vy *= k; }
                else { s.vx -= s.vx * 2 * dt; s.vy += (-DRIFT - s.vy) * 2 * dt; s.loose = true; } // spent: it no longer counts as in the air
                s.life -= dt * .5; return false;
            },
            /* One of theirs. True when a bubble has taken it: from now on it is yours. */
            bullet(b) { if (g.rules.fold) across(b, b.vy >= 0); if (!g.rules.water || b.safe || b.size > 3 || b.y < g.waterline) return false; const by = inside(b.x, b.y, b.size); if (!by) return false; keep(by, b.x, b.y); return true; }
        };
    };
});

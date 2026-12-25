/*
 * Full Turn: the one thing Kaleidovoid does that nobody can fly round. Rules only; the pictures are in shooter-x2-collide-look.js.
 * It comes once in each stretch of its first movement, three times in all. Everything else fades, its name says COLLIDE, and gold pieces
 * drift in and begin to glow. Later it draws a closed ring round itself, and the ring opens over the whole field: no gap, no edge it
 * does not reach, and nothing the ship has gets it past. Whoever has touched a gold piece wears it as a shell, and the ring breaks on that.
 *   s.full   t: its clock, which runs in seconds on every difficulty. pieces: gold ones and, from the third time on, pink ones that cut.
 * The difficulty changes how many pieces there are, how fast they sway and how many are pink; never how long anything is shown before.
 * The first time there is a single large piece beside the ship and a slow ring, and nobody loses the last ship. Twice missed, they come by themselves.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Collide = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, min, max, floor, hypot, PI} = Math, W = 180, X = 90, Y = 104, ORB = 2;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, ease = v => (v = clamp(v)) * v * (3 - 2 * v);
    /* Seconds on its clock. GLOW: the light begins. HOLD: a piece can be touched. CUTS: a pink one can hurt. SIGN: the first one sees of the ring. LINES: from the pieces to the ship. WALL: it opens. */
    const AT = {GLOW: .3, HOLD: 1, SIGN: 1.8, CUTS: 2.4, LINES: 3, WALL: 3.5};
    const GOLD = [5, 4, 3, 3], PINK = [0, 1, 2, 3], SWAY = [.5, .8, 1.1, 1.4], SECOND = [4, 3, 3, 3]; // by difficulty
    const RING = {from: 40, half: 4, slow: 46, speed: 62, out: 240}, REACH = 8, LARGE = 11, CUT = 5, BLOW = .07, STRETCHES = 3, LET_GO = 1.2; // out: beyond every corner
    const ATTACK = {id: 'turn', sound: 'collide', suite: 'glass', tell: .05, length: 60, rest: 2.4, step() {}}; // the rest after it is the time to recover

    const piece = () => ({on: false, gold: true, x: 90, y: 0, x0: 90, y0: 0, k: 0, push: 0, r: REACH, gone: 0});
    const fresh = () => ({on: false, t: 0, n: 0, missed: 0, first: false, help: false, shell: false, met: '', metAt: 0, metX: 90, metY: 246, r: 0, pieces: Array.from({length: 6}, piece)});
    /* 0 to 1: how strongly the gold ones glow. */
    const glow = t => ease((t - AT.GLOW) / (AT.LINES - AT.GLOW));
    /* Is it its turn? Once in each stretch, after something else; in the third, which is short, at once, like one that was skipped. */
    const due = s => s.ran !== ATTACK.id && s.solved < STRETCHES && s.full.n <= s.solved && (s.drawnIn > 0 || s.solved > 1 || s.full.n < s.solved);
    /* How far the ring has opened. */
    const radius = q => RING.from + (q.first ? RING.slow : RING.speed) * max(0, q.t - AT.WALL);
    /* Where the pieces hang: evenly across the field, and no two pink ones side by side, so that a gold one is never far. */
    function lay(api, q) {
        const {ship} = api.g, level = api.level, many = q.first ? 1 : q.n === 2 ? SECOND[level] : GOLD[level], pink = q.n < 3 ? 0 : PINK[level], all = many + pink, start = floor(api.random() * (pink > 1 ? 2 : 3)) + (pink === 1 ? 1 : 0);
        q.pieces.forEach((o, i) => {
            Object.assign(o, piece(), {on: i < all, k: i}); if (!o.on) return;
            if (q.first) { o.r = LARGE; o.k = ship.x < 90 ? 1 : -1; o.x0 = clamp(ship.x + o.k * 38, 20, 160); o.y0 = 200; }
            else { o.x0 = all > 1 ? 22 + i * 136 / (all - 1) : 90; o.y0 = i & 1 ? 210 : 186; for (let p = 0; p < pink; p++) if (i === start + p * 2) o.gold = false; }
            o.x = o.x0 + (90 - o.x0) * .3; o.y = 40;
        });
    }
    function begin(api, s, say) {
        const q = s.full; Object.assign(q, {on: true, t: 0, n: q.n + 1, shell: false, met: '', r: 0}); q.first = q.n === 1; q.help = q.missed > 1; lay(api, q); say(api, s, 'c');
        for (const b of api.g.bullets) b.safe = true; // what still flies is only light now
    }
    function end(api, s, say) { const q = s.full; q.on = q.shell = false; for (const o of q.pieces) o.on = false; say(api, s, ''); }
    /* A piece sways about its place; the first one stays beside the ship, and after two misses they come to it. */
    function drift(api, q, o, dt) {
        const {ship} = api.g, come = ease((q.t - AT.GLOW) / 1.7), sway = SWAY[api.level];
        if (o.gone) { o.gone += dt; if (o.gone > .6) o.on = false; return; }
        if (q.first && q.t > 1.5) { if (abs(o.x0 - ship.x) < 26 || abs(o.x0 - ship.x) > 44) { if (ship.x + o.k * 38 < 16 || ship.x + o.k * 38 > 164) o.k = -o.k; const to = ship.x + o.k * 38; o.x0 += clamp(to - o.x0, -34 * dt, 34 * dt); } o.y0 += clamp(clamp(ship.y - 16, 166, 224) - o.y0, -26 * dt, 26 * dt); }
        if (q.help && o.gold && q.t > AT.HOLD) { const dx = ship.x - o.x0, dy = ship.y - o.y0, d = hypot(dx, dy) || 1, go = min(d, 44 * dt); o.x0 += dx / d * go; o.y0 += dy / d * go; }
        o.push = max(0, o.push - o.push * dt * 1.6);
        o.x = 90 + (o.x0 - 90) * (.7 + .3 * come) + 5 * sin(q.t * sway + o.k * 2) * come; o.y = 40 + (o.y0 - 40 + 3 * cos(q.t * sway * 1.3 + o.k) - o.push) * come;
    }
    /* Every step of the fight, also while there is no ship. */
    function run(api, s, dt, say, limits) {
        const q = s.full, {g, boss: b} = api, {ship} = g, a = b.attack; if (a.id !== ATTACK.id || a.state === 'rest') { if (q.on) end(api, s, say); return; }
        if (!q.on) begin(api, s, say); q.t += dt; a.t = min(a.t, 1); const {t} = q;
        if (t >= AT.GLOW && t - dt < AT.GLOW) api.emit('gold', X, Y);
        if (t < 1) for (const shot of g.bullets) if (shot.on && (t > .5 || api.random() < dt * 5)) shot.on = false;
        if (ship.dead > 0 && !q.met) { q.met = 'lost'; q.metAt = t; } // whoever has just lost a ship is left alone
        for (const o of q.pieces) {
            if (!o.on) continue; drift(api, q, o, dt); if (o.gone || q.met || ship.dead > 0) continue;
            if (o.gold && t > AT.HOLD && api.touches(o.x, o.y, 0, 0, o.r)) { q.shell = true; q.missed = 0; for (const p of q.pieces) if (p.on) p.gone = dt; o.on = false; api.emit('collide', o.x, o.y, api.gain(500), 'shell'); break; }
            if (!o.gold && t > AT.CUTS && api.touches(o.x, o.y, 0, 0, CUT)) { o.gone = dt; api.struck(); }
        }
        if (t < AT.WALL) return; const was = q.r; q.r = radius(q); if (!was) api.emit('turn', X, Y);
        if (!q.met && q.r + RING.half >= hypot(ship.x - X, ship.y - Y) - ORB) {
            q.metAt = t; q.metX = ship.x; q.metY = ship.y;
            if (q.shell) { q.met = 'broken'; q.shell = false; ship.safe = max(ship.safe, .8); b.hp -= b.maxHp * BLOW; b.hurt = 1; hold(s, b, limits); api.emit('shatter', ship.x, ship.y, api.gain(3000)); }
            else { q.met = 'hit'; q.missed++; ship.safe = 0; api.struck(); for (const o of q.pieces) if (o.on && !o.gone) o.gone = dt; } // being invulnerable does not help either
        }
        if (q.met && t > q.metAt + .3) say(api, s, ''); // it asks for nothing any more
        if (q.met === 'broken' ? t > q.metAt + LET_GO : q.r > RING.out) a.t = ATTACK.length; // the core lets it rest
    }
    /* Its next pattern waits until the turn is over. */
    const hold = (s, b, limits) => { b.hp = max(b.hp, b.maxHp * limits[s.solved] + 1); };
    /* A shot that meets a gold piece only pushes it a little; it always sinks back. */
    function shot(api, s, one) {
        const q = s.full; if (!q.on) return false;
        for (const o of q.pieces) if (o.on && o.gold && !o.gone && hypot(one.x - o.x, one.y - o.y) < o.r) { o.push = min(16, o.push + 1.5); api.emit('deflect', one.x, one.y); return true; }
        return false;
    }
    /* How the pilot plays it: to the nearest gold piece, as soon as it can be seen to glow. */
    function goal(g, s) {
        const q = s.full, {ship} = g; if (!q.on || q.shell || q.met || q.t < AT.HOLD) return null; let best = null, near = 1e9;
        for (const o of q.pieces) if (o.on && o.gold && !o.gone) { const d = hypot(o.x - ship.x, o.y - ship.y); if (d < near) { near = d; best = o; } }
        return best && {worth: 900, x: best.x, y: best.y};
    }
    function dangers(s, danger) { const q = s.full; if (q.on && !q.shell && !q.met) for (const o of q.pieces) if (o.on && !o.gold && !o.gone) danger(o.x, o.y, 0, 0, CUT, CUT, 900); }
    /* The first time it only shows what it does. */
    const mercy = s => s.full.on && s.full.first;
    return {ATTACK, AT, RING, GOLD, SECOND, PINK, REACH, LARGE, CUT, LET_GO, STRETCHES, X, Y, fresh, due, run, shot, goal, dangers, mercy, hold, glow, radius};
});

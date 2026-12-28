/*
 * What the ship can pick up in Kaleidovoid, and what two of them become together. Pure logic, played by shooter-core.js.
 * One power-up works alone. A second, different one mixes with it into one of 28 effects of their own; a third takes the place of
 * the older half; the same one again winds the clock back up. shooter-power-look.js draws all of it.
 *
 * Every power-up and mixture is one entry made of the same few pieces (BASE lists them with their plain values):
 *   shots    what one press sends out: [across, along, angle, side] for each shot; `lone`: only from the middle ship
 *   cool, many, speed, life   seconds between presses, how many presses may be in the air, how fast and how long they fly
 *   home, wait, own           turns toward the nearest foe (radians a second), after a while, each toward one of its own
 *   pass, back, big, erase    goes through so many foes, comes back from the top, is wide, takes the enemy's shots with it
 *   burst, shed, seed         sends out others where it hits, on its way, or at its end
 *   sweep, curl, accel, hang  swings from side to side, bends away, starts slowly, waits in the air
 *   force    what it takes from a boss
 *   echo     other ships: `trail` (where you were), `mirror`, `orbit`, `hunt`, `drift`
 *   ring     things that circle the ship: `pane`, `comet`
 *   slow, aura, stop          how fast enemy shots move: everywhere, close to the ship, for a moment after a near miss
 *   pull, near, pay, charge   draws items in, widens the near miss, multiplies its points, and so many of them bring back the halo
 *   pulse, turn               sends out petals by itself; sends the nearest enemy shot home
 * Things that fly without being fired are `loose`: a boss that must not be shot does not notice them.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterPowers = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, atan2, hypot, min, max, floor, PI} = Math, TAU = PI * 2, UP = -PI / 2;
    const KINDS = ['prism', 'halo', 'echo', 'slow', 'lantern', 'comet', 'bloom', 'tide'], MIX_SECONDS = 14;
    const row = (n, gap, angle = 0, bow = 0) => Array.from({length: n}, (_, i) => { const k = i - (n - 1) / 2; return [k * gap, bow * k * k, k * angle, Math.sign(k)]; });
    const ONE = [[0, 0, 0, 0]], FAN = row(3, 0, .19), PAIR = side => [[-3, 0, -side, -1], [3, 0, side, 1]];
    const BASE = {
        name: '', line: '', seconds: MIX_SECONDS, inks: ['#ffffff', '#5ff2ff', '#2f6fd0'], look: '', tail: 0,
        shots: ONE, lone: false, cool: .165, many: 3, speed: 1, life: 2.2, home: 0, wait: 0, own: false, pass: 0, back: false, big: 0, erase: false,
        burst: null, shed: null, seed: null, sweep: 0, curl: 0, accel: 0, hang: 0, force: 1, still: 0, inward: false,
        echo: null, ring: null, slow: 1, aura: 0, stop: 0, pull: 0, near: 0, pay: 1, charge: 0, pulse: null, turn: 0, smart: false,
        lance: false, blow: 1, blast: 0, links: 0, linger: 0, bury: 0, pierce: false, reload: false // for the ship with one needle (shooter-lone.js)
    };
    const SPENT = 1e6, SMART = ['home', 'back', 'erase', 'shed', 'curl', 'accel', 'hang', 'still', 'inward'];
    const spec = more => { const s = {...BASE, ...more}; s.smart = SMART.some(key => s[key]); return Object.freeze(s); };
    const PLAIN = spec({});

    /* Petals and other small pieces: n of them, all round. */
    const PINK = ['#ffffff', '#ff8fd0', '#c03a8a'], scatter = (n, speed, piece) => ({n, speed, piece: spec({look: 'petal', inks: PINK, life: .42, force: .3, ...piece})});
    const PETALS = scatter(5, 130);

    const POWERS = {
        prism: {name: 'Prism', line: 'Three shots at once, spread wide.', seconds: 11, shots: FAN, many: 9},
        halo: {name: 'Halo', line: 'Takes one hit for you.', seconds: 14},
        echo: {name: 'Echo', line: 'You fly there again, a moment later, and fire too.', seconds: 13, echo: {kind: 'trail', n: 1}},
        slow: {name: 'Slow light', line: 'Enemy shots move at half speed.', seconds: 8, slow: .5},
        lantern: {name: 'Lantern', line: 'Your shots bend toward the nearest foe.', seconds: 12, look: 'wisp', tail: 4, inks: ['#fffbe0', '#ffc24a', '#d0641c'], home: 5.5, speed: .92},
        comet: {name: 'Comet', line: 'Your shots go through everything.', seconds: 12, look: 'comet', tail: 9, inks: ['#ffffff', '#8fd8ff', '#3a62e0'], pass: 99, force: 1.5},
        bloom: {name: 'Bloom', line: 'Every hit bursts into petals.', seconds: 12, look: 'bud', inks: PINK, burst: PETALS},
        tide: {name: 'Tide', line: 'Draws items in. Near misses pay eight times as much.', seconds: 15, look: 'drop', inks: ['#ffffff', '#5fe8d0', '#1c8a94'], pull: 85, near: 4, pay: 8}
    };
    const MIXTURES = {
        'prism+halo': {name: 'Stained Glass', line: 'Six panes circle you. Each stops a shot and flies off as one.', shots: FAN, many: 9, look: 'pane', inks: ['#ffffff', '#ffd257', '#e0407c'], ring: {kind: 'pane', n: 6, r: 21, rate: 1.1, rest: 3}},
        'prism+echo': {name: 'Kaleidoscope', line: 'Your mirror image fires with you, and everything folds outward.', shots: FAN, many: 9, look: 'gem', inks: ['#ffffff', '#ff6ad5', '#7a3cff'], curl: 1.1, echo: {kind: 'mirror', n: 1}},
        'prism+slow': {name: 'Afterglow', line: 'A fan of light that hangs in the air, then lets go.', shots: row(5, 3, .2), many: 9, look: 'glow', tail: 5, inks: ['#fff2c0', '#ff9a5a', '#a8449a'], speed: .22, accel: 620, life: 2.4, slow: .7},
        'prism+lantern': {name: 'Will-o’-the-Wisps', line: 'Three lights wander off, and each finds somebody of its own.', shots: row(3, 4, .8), many: 7, look: 'wisp', tail: 6, inks: ['#f4ffe0', '#a8ff6a', '#2f9a5a'], home: 8, wait: .16, own: true, speed: .8},
        'prism+comet': {name: 'Spectrum', line: 'Five straight rays, side by side, through everything.', shots: row(5, 8), many: 4, look: 'ray', tail: 12, inks: ['#ffffff', '#ff5f7a', '#ffc24a', '#6af0a0', '#5fb8ff', '#b48cff'], pass: 99, force: .7, lone: true},
        'prism+bloom': {name: 'Rose Window', line: 'Every hit opens a turning rose of eight.', shots: FAN, many: 6, look: 'bud', inks: ['#fff0e0', '#ff5a6a', '#8a1c5a'], burst: scatter(8, 115, {look: 'leaf', inks: ['#ffe9d0', '#ff5a6a', '#8a1c5a'], curl: 4, life: .5})},
        'prism+tide': {name: 'Sea Fan', line: 'Two streams swing apart and cross, like weed in a current.', shots: PAIR(0), cool: .1, many: 14, look: 'drop', inks: ['#ffffff', '#6af0e0', '#2a7ad0'], sweep: .85, pull: 85, force: .7},
        'halo+echo': {name: 'Carousel', line: 'Two echoes circle you. They fire, and they stand in the way.', many: 5, look: 'gem', inks: ['#ffffff', '#7dffb0', '#1c8a7a'], echo: {kind: 'orbit', n: 2, r: 25, rate: 2.4}, ring: {kind: 'echo', n: 2, r: 25, rate: 2.4, rest: .7}},
        'halo+slow': {name: 'Still Water', line: 'Close to you, enemy shots almost stop.', look: 'drop', inks: ['#ffffff', '#b8d8ff', '#5a6ad0'], aura: .2},
        'halo+lantern': {name: 'Moth Lamp', line: 'The nearest enemy shot forgets you and flies home.', look: 'wisp', tail: 4, inks: ['#fff8d0', '#ffd85a', '#b87a2a'], home: 3, turn: .4},
        'halo+comet': {name: 'Corona', line: 'Two comets race round you and burn what they touch.', look: 'comet', tail: 9, inks: ['#fffbe0', '#ffb03a', '#e04a2a'], pass: 99, force: 1.3, ring: {kind: 'comet', n: 2, r: 27, rate: 5, rest: 0}},
        'halo+bloom': {name: 'Dandelion', line: 'You let go of a ring of seeds, again and again. Shots do not get past them.', look: 'bud', inks: ['#ffffff', '#fff27a', '#8aa84a'], pulse: {every: .85, ...scatter(12, 105, {look: 'seed', inks: ['#ffffff', '#fff27a', '#8aa84a'], life: .5, erase: true})}},
        'halo+tide': {name: 'Moat', line: 'Six near misses, and the halo is back.', look: 'drop', inks: ['#ffffff', '#5fe8ff', '#2a5ad0'], pull: 85, near: 6, pay: 4, charge: 6},
        'echo+slow': {name: 'Déjà Vu', line: 'You were here, and here, and here. All of you fire.', many: 4, look: 'gem', inks: ['#f4f0ff', '#a08aff', '#4a3cb8'], echo: {kind: 'trail', n: 3}, slow: .8},
        'echo+lantern': {name: 'Sleepwalker', line: 'Your echo gets up and hunts by itself.', many: 5, look: 'wisp', tail: 3, inks: ['#fff4d0', '#ff9ad0', '#8a3ca8'], home: 2.5, echo: {kind: 'hunt', n: 1}},
        'echo+comet': {name: 'Return Ticket', line: 'Your shots go through, turn round at the top and come back.', many: 5, look: 'comet', tail: 7, inks: ['#ffffff', '#6affc8', '#1c8a5a'], pass: 99, back: true, life: 3, force: 1.6},
        'echo+bloom': {name: 'Perennial', line: 'Petals that bloom, and bloom again.', look: 'bud', inks: ['#ffffff', '#ffb0e0', '#a83ac0'], burst: scatter(5, 95, {inks: ['#ffffff', '#ff8fd0', '#a83ac0'], life: .36, seed: scatter(4, 105, {look: 'seed', inks: ['#ffffff', '#c89aff', '#6a3ac0'], life: .32})})},
        'echo+tide': {name: 'Undertow', line: 'Two echoes drift out and back. What they touch is yours.', many: 5, look: 'drop', inks: ['#e8fff8', '#4ad8c0', '#1c5a94'], echo: {kind: 'drift', n: 2}, pull: 60},
        'slow+lantern': {name: 'Firefly Jar', line: 'Your shots wait in the air as lights, then all go at once.', cool: .14, many: 9, look: 'firefly', tail: 5, inks: ['#fffde0', '#d8ff5a', '#6a9a1c'], hang: .75, home: 10, wait: .75, speed: 1.35, life: 3, slow: .8},
        'slow+comet': {name: 'Glacier', line: 'One slow, wide thing. Nothing stops it, and it keeps what it meets.', cool: .5, many: 4, look: 'ice', inks: ['#ffffff', '#a8e8ff', '#4a7ad8'], big: 9, erase: true, pass: 99, speed: .42, life: 4, force: 4.5, lone: true},
        'slow+bloom': {name: 'Frozen Garden', line: 'Flowers of ice stay where something broke. Shots melt on them.', look: 'bud', inks: ['#ffffff', '#b8f0ff', '#6a8ae0'], burst: scatter(4, 72, {look: 'frost', inks: ['#ffffff', '#b8f0ff', '#6a8ae0'], life: 2, still: 4, big: 2, erase: true, pass: 1})},
        'slow+tide': {name: 'Slack Water', line: 'Every near miss holds the tide: for a moment nothing moves.', look: 'drop', inks: ['#ffffff', '#c8c4ff', '#6a5ad0'], near: 5, pay: 4, stop: .7, pull: 60, slow: .85},
        'lantern+comet': {name: 'Needle and Thread', line: 'One needle, sewn through one foe after the other.', many: 4, look: 'needle', tail: 26, inks: ['#ffffff', '#ff7a9a', '#c8d0ff'], pass: 5, home: 11, life: 2.6, force: 1.4},
        'lantern+bloom': {name: 'Night Garden', line: 'The petals open their eyes and look for somebody.', look: 'bud', inks: ['#ffffff', '#c89aff', '#5a2aa8'], burst: scatter(4, 120, {look: 'moth', inks: ['#ffffff', '#c89aff', '#5a2aa8'], home: 7, wait: .14, own: true, life: 1})},
        'lantern+tide': {name: 'Moon Pull', line: 'Shots leave sideways and close in from both sides.', shots: PAIR(1.35), many: 5, look: 'moon', tail: 4, inks: ['#fffff0', '#d8e0ff', '#6a78c8'], home: 4.6, wait: .1, speed: .95, pull: 85, force: .8},
        'comet+bloom': {name: 'Meteor Garden', line: 'Goes through everything and sows petals on the way.', look: 'comet', tail: 8, inks: ['#fff4e0', '#ff8a4a', '#c02a6a'], pass: 99, shed: {every: .1, ...scatter(2, 90, {inks: ['#fff4e0', '#ffa06a', '#c02a6a'], life: .3})}},
        'comet+tide': {name: 'Breaker', line: 'A wave from side to side. It washes their shots away.', shots: row(9, 9, .02, .5), cool: .62, many: 3, look: 'crest', inks: ['#ffffff', '#6ae0ff', '#1c5ac8'], pass: 99, erase: true, speed: .62, life: 3, force: .7, lone: true, pull: 60},
        'bloom+tide': {name: 'Spring Tide', line: 'The petals come home to you, with points, and shots melt on them.', look: 'bud', inks: ['#ffffff', '#8affb0', '#2a9a6a'], burst: scatter(4, 150, {look: 'leaf', inks: ['#ffffff', '#8affb0', '#2a9a6a'], life: 1.8, inward: true, erase: true, pass: 99}), pull: 60}
    };
    const table = KINDS.map((a, i) => KINDS.map((b, j) => i === j ? '' : i < j ? `${a}+${b}` : `${b}+${a}`));
    const mixOf = (a, b) => table[KINDS.indexOf(a)][KINDS.indexOf(b)], ORDER = Object.keys(MIXTURES);
    for (const list of [POWERS, MIXTURES]) for (const key of Object.keys(list)) list[key] = spec(list[key]);

    function create(g, {W, H, WING, SHOT_SPEED, SHIP_Y, OFF, BACK, emit, gain, hurt, back = () => {}}) {
        const {ship, boss} = g, power = g.power = {a: '', b: '', shield: 0, t: 0, full: 1, id: '', spec: g.kit?.PLAIN || PLAIN, charge: 0};
        const echoes = g.echoes = Array.from({length: 3}, () => ({on: false, x: 0, y: 0}));
        const guards = g.guards = Array.from({length: 6}, () => ({on: false, x: 0, y: 0, rest: 0}));
        const DELAY = 84, trailX = new Float32Array(DELAY * 3).fill(90), trailY = new Float32Array(DELAY * 3).fill(SHIP_Y);
        let at = 0, clock = 0, pulse = 0, turning = 0, hold = 0, pause = 0, shield = 0;
        const {tune} = g, kit = g.kit || {PLAIN, POWERS, MIXTURES}; // a ship may make something else of what it catches
        g.lull = 1; // how fast enemy shots move

        const now = () => g.out || ship.dead > 0 ? kit.PLAIN : power.spec; // over the page the ship has only itself
        const across = d => g.rules.wrap && abs(d) > W / 2 ? d - Math.sign(d) * W : d;

        function clear() { power.a = power.b = power.id = ''; power.t = 0; power.spec = kit.PLAIN; hold = 0; for (const e of echoes) e.on = false; for (const o of guards) o.on = false; }
        function settle(again) { // what the slots now hold; `again`: a mixture has taken the place of another
            power.id = power.b ? mixOf(power.a, power.b) : power.a;
            power.spec = power.b ? kit.MIXTURES[power.id] : kit.POWERS[power.a]; const left = power.t; power.full = power.spec.seconds * tune.lasts * (g.stretch || 1); power.t = again ? min(power.full, max(left, power.full * tune.refill)) : power.full; power.charge = 0; pulse = .2; turning = .2;
            const {echo, ring} = power.spec;
            echoes.forEach((e, i) => { const on = !!echo && i < echo.n; if (on && !e.on) { e.x = ship.x; e.y = ship.y; } e.on = on; });
            guards.forEach((o, i) => { o.on = !!ring && i < ring.n; o.rest = 0; });
        }
        function take(kind) {
            if (kind === 'halo') { ship.halo = true; shield = tune.halo; }
            if (kind === power.a || kind === power.b) { power.t = min(power.full, max(power.t, 0) + power.full * tune.refill); return; }
            const again = !!power.b;
            if (again) power.a = power.b;
            if (power.a && pause <= 0) power.b = kind; else power.a = kind;
            settle(again);
            if (power.b) emit('mix', ship.x, ship.y, ORDER.indexOf(power.id), power.id);
        }

        /* ---------- Ships and things beside the ship ---------- */

        function follow(dt, x0, y0) {
            trailX[at] = x0; trailY[at] = y0; at = (at + 1) % trailX.length;
            const {echo, ring} = now(); clock += dt;
            if (echo) for (let i = 0; i < echo.n; i++) {
                const e = echoes[i], a = clock * echo.rate + i / echo.n * TAU;
                if (echo.kind === 'trail') { const k = (at - DELAY * (i + 1) + trailX.length) % trailX.length; e.x = trailX[k]; e.y = trailY[k]; }
                else if (echo.kind === 'mirror') { e.x = (g.out ? g.outside.w : W) - ship.x; e.y = ship.y; }
                else if (echo.kind === 'orbit') { e.x = ship.x + cos(a) * wide(echo.r); e.y = ship.y + sin(a) * echo.r * .8; }
                else if (echo.kind === 'drift') { e.x = ship.x + (i ? 1 : -1) * (20 + 34 * (.5 - .5 * cos(clock * 1.7)) + (ship.ships - 1) * WING / 2); e.y = ship.y + 4 - 10 * sin(clock * 1.7); }
                else { const foe = nearest(e.x, e.y - 30, 0, -1), to = foe ? foe.x : ship.x + 24; e.x += max(-95 * dt, min(95 * dt, across(to - e.x))); e.y += (max(g.roof, ship.y - 26) - e.y) * min(1, dt * 4); }
                if (g.rules.wrap) e.x = (e.x + W) % W; else e.x = max(6, min(W - 6, e.x));
            }
            if (ring) for (let i = 0; i < ring.n; i++) {
                const o = guards[i], a = clock * ring.rate + i / ring.n * TAU; o.x = ship.x + cos(a) * wide(ring.r); o.y = ship.y + sin(a) * ring.r * (ring.kind === 'pane' ? 1 : .8);
                if (o.rest > 0) o.rest -= dt;
                if (ring.kind === 'comet') for (const e of g.enemies) if (e.state !== OFF && e.state !== BACK && e.hurt <= 0 && abs(e.y - o.y) < 11 && abs(across(e.x - o.x)) < 11) hurt(e, 1, o.x, o.y);
            }
        }
        const wide = r => r + (ship.ships - 1) * WING / 2;

        function tick(dt) {
            if (pause > 0) pause -= dt;
            if (power.t > 0 && (power.t -= dt) <= 0) { if (power.b) pause = tune.pause; clear(); emit('ebb', ship.x, ship.y); }
            if (tune.halo) { if (!ship.halo) shield = 0; else if (shield <= 0) shield = tune.halo; else if ((shield -= dt) <= 0) ship.halo = false; power.shield = ship.halo ? shield : 0; } // shield: seconds the halo still has, where it fades
            const p = now();
            if (hold > 0) hold -= dt;
            g.lull = hold > 0 ? .1 : p.slow;
            if (p.pulse && (pulse -= dt) <= 0) { pulse = p.pulse.every; scatterFrom(p.pulse, ship.x, ship.y, clock, -1, -1); }
            if (p.turn && (turning -= dt) <= 0) {
                let near = null, far = 70 * 70;
                for (const b of g.bullets) if (b.on) { const d = across(b.x - ship.x) ** 2 + (b.y - ship.y) ** 2; if (d < far) { far = d; near = b; } }
                if (near) { turning = p.turn; near.on = false; emit('deflect', near.x, near.y); const s = piece(near.x, near.y, atan2(-near.vy, -near.vx), 190, SENT); if (s) s.side = 1; }
            }
        }
        const SENT = spec({look: 'moth', inks: ['#ffffff', '#ffd85a', '#b87a2a'], home: 6, life: 1.4, tail: 3});

        /* ---------- Shots ---------- */

        const free = () => { for (const s of g.shots) if (!s.on) return s; return null; };
        function put(s, x, y, angle, speed, p, hue, volley) {
            s.on = true; s.x = x; s.y = y; s.vx = cos(angle) * speed; s.vy = sin(angle) * speed; s.hue = hue; s.life = 0; s.volley = volley; s.p = p; s.left = p.pass; s.last = -1; s.side = 0; s.foe = null; s.think = 0; s.turned = false; s.loose = false; s.weight = 1; s.hot = 0;
            return s;
        }
        function piece(x, y, angle, speed, p, hue = -1, volley = -1) { const s = free(); if (s) { put(s, x, y, angle, speed, p, hue, volley).loose = true; if (g.kit) s.weight = g.crumb; } return s; }
        function scatterFrom(what, x, y, turn, hue, volley) { for (let i = 0; i < what.n; i++) { const s = piece(x, y, turn + i / what.n * TAU, what.speed, what.piece, hue, volley); if (!s) return; s.side = i & 1 ? 1 : -1; } }
        function volleyFrom(x, y, volley, first, weight = 1) {
            const p = now();
            if (p.lone && !first) return;
            for (let i = 0; i < p.shots.length; i++) {
                const [dx, dy, angle, side] = p.shots[i], s = free(); if (!s) return;
                const a = UP + angle + (p.sweep ? (side || 1) * p.sweep * sin(g.time * 3.2) : 0);
                put(s, x + dx, y - 9 + dy, a, SHOT_SPEED * p.speed, p, -1, volley); s.side = side; s.ink = i; s.weight = weight;
            }
        }
        /* One more shot like the ship's own. What only the middle ship can send out is not repeated. */
        function launch(x, y, angle, side, volley) { const p = now(), s = free(); if (s) { put(s, x, y, angle, SHOT_SPEED * (p.lone ? 1 : p.speed), p.lone ? PLAIN : p, -1, volley); s.side = side; s.weight = .4; s.loose = true; } }
        /* The foe a shot should turn to. `own` spreads them out: every third foe looks closer than it is. */
        function nearest(x, y, side, last) {
            let best = null, least = 1e9;
            for (const e of g.enemies) {
                if (e.state === OFF || e.state === BACK || e.y < 2 || e.n === last || e.role === 'rock') continue;
                let d = across(e.x - x) ** 2 + (e.y - y) ** 2;
                if (side !== 0 && (e.n + side + 3) % 3) d *= 3;
                if (d < least) { least = d; best = e; }
            }
            return best;
        }
        function part(s) { // a boss that must not be shot is only found by what the player fired
            if (!boss.on || boss.dying > 0 || boss.entering > 0 || s.loose && boss.def.restraint && (boss.def.restraint === true || boss.def.restraint(boss))) return null;
            let best = null, most = 0;
            for (const p of boss.parts) { if (!p.alive || p.solid) continue; const worth = boss.def.lure ? boss.def.lure(boss, p) : (p.weak ? 3 : 2) + (p.open ? 2 : 0); if (worth > most) { most = worth; best = p; } }
            return best;
        }
        /* Moves the mind of a shot, not the shot. True: it is gone. */
        function guide(s, dt) {
            const {p} = s;
            let speed = hypot(s.vx, s.vy) || 1, a = atan2(s.vy, s.vx);
            if (p.hang) { const free = s.life >= p.hang; speed = s.life < .16 ? SHOT_SPEED * p.speed * .5 : free ? SHOT_SPEED * p.speed : 10; }
            if (p.accel) speed = min(SHOT_SPEED * 1.7, speed + p.accel * dt);
            if (p.still) speed = max(4, speed * (1 - p.still * dt));
            if (p.curl) a += p.curl * dt * s.side * (s.life < 1.1 ? 1 : 0);
            if (p.back && !s.turned && s.y < 12) { s.turned = true; s.last = -1; a = -a; }
            if (p.home && s.life > p.wait) {
                if ((s.think -= dt) <= 0 || s.foe && s.foe.state === OFF) { s.think = .12; s.foe = nearest(s.x, s.y, p.own ? s.side : 0, s.last); s.part = !s.foe; if (s.part) s.foe = part(s); }
                if (s.foe) {
                    const tx = s.part ? boss.x + s.foe.x : s.foe.x, ty = s.part ? boss.y + s.foe.y : s.foe.y;
                    let d = (atan2(ty - s.y, across(tx - s.x)) - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU;
                    a += max(-p.home * dt, min(p.home * dt, d));
                }
            }
            if (p.inward && s.life > .16) {
                const dx = across(ship.x - s.x), dy = ship.y - s.y; a = atan2(dy, dx);
                if (hypot(dx, dy) < 9) { s.on = false; gain(50 * g.multiplier); emit('bulletNear', s.x, s.y); return true; }
            }
            s.vx = cos(a) * speed; s.vy = sin(a) * speed;
            if (p.shed && floor(s.life / p.shed.every) !== floor((s.life + dt) / p.shed.every)) scatterFrom(p.shed, s.x, s.y, 0, s.hue, s.volley);
            if (p.erase) { const r = p.big + 6; for (const b of g.bullets) if (b.on && abs(b.y - s.y) < r && abs(b.x - s.x) < r) { b.on = false; emit('deflect', b.x, b.y); if (!p.big && !p.inward && s.loose) { s.on = false; return true; } } }
            return false;
        }
        /* The ring of a needle: whoever is close by is struck too, and those who fall to it send out rings of their own, a moment later and only so often. */
        const rings = g.kit ? Array.from({length: 40}, () => ({on: false, x: 0, y: 0, t: 0, turn: 0, hue: -1, p: null})) : [];
        function ring(x, y, turn, hue, p) { const r = rings.find(r => !r.on); if (r) Object.assign(r, {on: true, x, y, t: turn ? p.linger : 0, turn, hue, p}); }
        function ringing(dt) {
            for (const r of rings) {
                if (!r.on || (r.t -= dt) > 0) continue;
                r.on = false; const {blast, blow, links} = r.p; emit('ring', r.x, r.y, r.turn);
                for (const e of g.enemies) {
                    if (e.state === OFF || e.state === BACK || e.hue >= 0 && r.hue >= 0 && e.hue !== r.hue || g.rules.lamp && !g.lit(e.x, e.y) || hypot(across(e.x - r.x), e.y - r.y) > blast) continue;
                    const {x, y} = e; if (e.role === 'word') { back(e); continue; } hurt(e, blow / 2, x, y); if (e.state === OFF && r.turn < links) ring(x, y, r.turn + 1, r.hue, r.p);
                }
            }
        }
        /* A shot has hit. True: it flies on. */
        function landed(s, foe, off = false) { // off: it only bounced
            const {p} = s;
            if (p.blast) ring(s.x, s.y, 0, s.hue, p);
            if (p.burst) scatterFrom(p.burst, s.x, s.y, g.time * 5, s.hue, s.volley);
            if (p.seed) scatterFrom(p.seed, s.x, s.y, g.time * 7, s.hue, s.volley);
            if (p.bury && !off && (!foe || foe.state !== OFF)) ship.cool = max(ship.cool, p.bury);
            if (!foe || s.left <= 0) return false;
            if (p.lance && !p.pierce && (foe.state !== OFF || foe.role === 'heavy' || foe.role === 'rock')) return false; // it goes through what it destroys, and armor stops it
            s.left--; s.last = foe.n; s.think = 0; s.foe = null;
            return true;
        }
        function faded(s) { if (s.p.seed) scatterFrom(s.p.seed, s.x, s.y, g.time * 7, s.hue, s.volley); }

        /* ---------- Enemy shots and items ---------- */

        /* How fast this one moves; 0 means something beside the ship has stopped it for good. */
        function pace(b) {
            const p = now();
            if (p.ring && abs(b.y - ship.y) < 42) for (let i = 0; i < p.ring.n; i++) {
                const o = guards[i]; if (o.rest > 0 || abs(b.y - o.y) > 7 || abs(across(b.x - o.x)) > 7) continue;
                o.rest = p.ring.rest * tune.covers; b.on = false; emit('deflect', b.x, b.y);
                if (p.ring.kind === 'pane') piece(o.x, o.y, atan2(o.y - ship.y, o.x - ship.x), 210, p === kit.PLAIN ? kit.PLAIN : SHARD);
                return 0;
            }
            if (p.aura && across(b.x - ship.x) ** 2 + (b.y - ship.y) ** 2 < AURA * AURA) return p.aura;
            return g.lull;
        }
        const SHARD = spec({look: 'pane', inks: ['#ffffff', '#ffd257', '#e0407c'], life: 1.2, home: 5}), AURA = 46;
        function grazed() {
            const p = now();
            if (p.stop) hold = p.stop;
            if (p.reload) for (const s of g.shots) if (s.on && s.p.lance && s.last < 0) s.last = SPENT;
            if (p.charge && !ship.halo && ++power.charge >= p.charge) { power.charge = 0; ship.halo = true; emit('combo', ship.x, ship.y - 12, 3); }
        }
        function draw(item, dt) { // toward the ship
            const pull = max(now().pull, g.reach || 0); if (!pull) return;
            const dx = across(ship.x - item.x), dy = ship.y - item.y, d = hypot(dx, dy);
            if (d < pull && d > 1) { item.x += dx / d * 130 * dt; item.y += dy / d * 130 * dt; }
        }
        function reaches(item) { const p = now(); if (p.echo?.kind === 'drift') for (const e of echoes) if (e.on && abs(e.x - item.x) < 12 && abs(e.y - item.y) < 14) return true; return false; }

        return {freeze(seconds) { hold = max(hold, seconds); }, ringing, resting: () => pause > 0, launch, piece, scatterFrom, now, take, clear, follow, tick, volleyFrom, guide, landed, faded, pace, grazed, draw, reaches};
    }
    return {create, spec, KINDS, POWERS, MIXTURES, ORDER, PLAIN, MIX_SECONDS, mixOf};
});

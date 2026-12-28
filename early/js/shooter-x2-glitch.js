/*
 * Between the glass and Void: everybody who was fought before, one after the other, each for a few seconds with one attack.
 * Rules only; the pictures are in shooter-x2-glitch-look.js. Nobody here is rebuilt: a stand-in is handed to the boss's own rules.
 * An attack is played ahead of time (LEAD seconds) into a list, and the list is what is shown as a warning and what is thrown.
 * So the first shots are thrown exactly as they were drawn, and one boss can be given what another one throws.
 * Three acts: one after the other; then those who were here stay at the sides and join in, each lit up before it throws; then all of them
 * come to pieces, and eight pieces go round between the ship and whoever is here. That circle is what the next shape is made of.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-x2.js')); else root.ShooterX2Glitch = make(root.ShooterX2);
})(typeof self !== 'undefined' ? self : this, function (X2) {
    'use strict';
    const {max, floor, atan2} = Math, LEAD = [1.4, 1.1, .9, .7], SHOW = [4.4, 3.9, 3.6, 3.4], RATE = [.9, 1, 1.1, 1.2], WORN = [1.3, 1, .9, .75], REST = .7, OUT = .35, TOP = 27; // SHOW: how long each stays. REST: nothing new just before a change. OUT: how long the old shots need to go. RATE: how fast their attacks run. WORN: how much of it is there
    /* Whose turn it can be: the world, the attack, and how many of its first seconds are only waiting. */
    const CAST = {
        b1: ['w1', 'swell'], b2: ['w2', 'wheel'], b3: ['w3', 'chapter'], b4: ['w4', 'pollen', .6], b5: ['w5', 'stairs'], b6: ['w6', 'canon', .2], b7: ['w7', 'volley'], b8: ['w8', 'crumbs', .8], b9: ['w9', 'spit', .4],
        k3a: ['k3a', 'torch', .5], bk1a: ['k1a', 'whistle', .8], k2a: ['k2a', 'noodles'], k3b: ['k3b', 'stroke', .5], bk1b: ['k1b', 'sleeves', .5], b10: ['w10', 'confetti', .5], k2c: ['k2c', 'crossing', .5], stationmaster: ['k4b', 'minute hand'],
        bk1c: ['k1c', 'shower', 1], k2b: ['k2b', 'snipping', .5], k5a: ['k5a', 'small change', .5], neighbor: ['k4c', 'sprinkler', .5], k3c: ['k3c', 'saucers', .5], verger: ['k4a', 'censer', .5], coats: ['k4d', 'buttons', .5], b11: ['w11', 'glances', .5], b12: ['w12', 'petals', 1]
    };
    /* What is wrong with whoever comes: nothing, the colors, its shots, or half of it. */
    const WRONG = ['', 'ink', 'shots', '', 'half', 'ink', 'shots', 'half'];

    const LEAST = [112, 122, 126, 130], MOST = [136, 144, 148, 152], BREATH = 2.6; // how long all of it takes, by difficulty; and how long nothing new comes between two acts
    const SEATS = [[13, 62], [167, 78], [13, 112], [167, 130], [13, 162], [167, 182]], CALLS = [3.4, 2.8, 2.3, 1.9], CALL = 1.1, FAN = [1, 1, 2, 3]; // the crowd: where they stand, how often one throws, how long it is lit before
    const PIECES = 8, ROUND = {x: 90, y: 122, r: 5, warn: 1.8};
    /* A boss of its own for its own rules. What it writes into the game stays in its copy. */
    function stand(api, id, phase) {
        const def = api.bosses[id], b = {on: true, gentle: true, def, phase, t: 6 + api.random() * 10, x: 90, y: 60, w: def.w, lift: 0, entering: 0, dying: 0, ease: 0, hurt: 0, hp: 1, maxHp: 1, fresh: phase, last: null, wake: null, ship: 90, attack: {id: '', state: 'fire', t: 0, p: 0, index: 0},
            parts: def.phases[phase].parts.map(p => ({id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, weak: !!p.weak, hp: p.hp || 0, solid: !p.weak && !p.hp, alive: true, open: true, hue: -1, hurt: 0, def: p}))}, at = {x: 90, y: 60};
        for (let t = 0; t < 30; t += .5) { def.move(t, phase, at); b.lift = max(b.lift, TOP + 6 - (at.y - def.h / 2)); }
        def.start?.(Object.create(api, {boss: {value: b}, g: {value: Object.create(api.g)}}), def.phases[phase]); return b;
    }
    const PACE = .6; // they sway more slowly here than at home: so many figures in a row, and their fine lines would flicker
    const spot = (b, t, at) => { b.def.move(t * PACE, b.phase, at); at.y += b.lift; return at; };
    const phaseOf = (def, attack) => def.phases.findIndex(p => p.attacks.some(a => a.id === attack));
    function turn(api, s, n) {
        const id = s.order[n % s.order.length], wrong = WRONG[n % WRONG.length], other = s.order[(n + 7) % s.order.length], by = wrong === 'shots' ? other : id, [, attack, skip = 0] = CAST[by], def = api.bosses[by], phase = phaseOf(def, attack);
        const body = stand(api, id, wrong === 'shots' ? 0 : phase), thrower = by === id ? body : stand(api, by, phase), from = body.t; body.attack.id = attack;
        return {n, id, by, wrong, world: CAST[id][0], body, half: wrong === 'half' ? stand(api, other, 0) : null, other, thrower, from, attack: def.phases[phase].attacks.find(a => a.id === attack), skip, ahead: 0, shots: [], name: api.bosses[id].name};
    }
    const fresh = seed => ({age: 0, t: -1.6, seed, order: [], n: 0, now: null, next: null, old: 0, end: 0, lead: 1, act: 0, actT: 0, all: 0, seats: [], calls: 0, ring: 0, turn: 0});

    /* Plays the attack of a turn dt further than it was and writes down what it throws, where and when. */
    function ahead(api, s, q, dt) {
        const b = q.thrower, at = {x: 0, y: 0}; q.ahead += dt; spot(q.body, q.from + q.ahead, at); b.x = at.x; b.y = at.y; b.ship = api.g.ship.x; b.attack.t = q.ahead;
        const a = q.sheet ||= Object.create(api, {
            boss: {value: b}, g: {value: Object.create(api.g)}, time: {get: () => q.from + q.ahead},
            aim: {value: (dx, dy) => atan2(api.g.ship.y - b.y - dy, api.g.ship.x - b.x - dx)},
            shoot: {value(dx, dy, a, speed, more) { q.shots.push({due: q.ahead, x: b.x + dx, y: max(TOP + 4, b.y + dy), a, speed, more: {...more, hue: undefined, from: q.attack.id}, first: q.ahead < .5}); }}
        });
        q.attack.step(q.ahead * RATE[api.level] + q.skip, dt * RATE[api.level], a);
    }
    function step(api, s, dt) {
        const {g} = api, lead = LEAD[api.level], show = SHOW[api.level]; s.lead = lead; s.age += dt; s.t += dt; if (s.old > 0) { s.old -= dt; if (s.old <= 0) for (const q of g.bullets) if (q.safe && q.kind !== 'piece') q.on = false; }
        if (s.now) acts(api, s, dt); if (s.act && s.actT < BREATH && s.now) { s.t = Math.min(s.t, show - lead - .05); return; } // a breath: whoever is here stands still
        if (s.now) { const q = s.now, left = show - s.t; q.body.t = q.from + s.t; if (q.half) q.half.t += dt; q.body.ship = g.ship.x; if (q.ahead < show - REST) ahead(api, s, q, dt); throwAll(api, q, s.t, dt); if (left <= lead) announce(api, s, dt); if (left <= 0) change(api, s); }
        else { if (s.t >= -lead) announce(api, s, dt); if (s.t >= 0) change(api, s); }
    }
    /* Which act it is follows from what is left of it. */
    function acts(api, s, dt) {
        const b = api.boss, {g} = api, l = api.level, left = X2.band(b, s.all += dt, LEAST[l], MOST[l]), act = left > 2 / 3 ? 0 : left > 1 / 3 ? 1 : 2; s.actT += dt;
        if (act > s.act) { s.act = act; s.actT = 0; s.calls = 0; for (const q of g.bullets) if (q.on) q.safe = true; s.old = max(s.old, OUT); if (s.now) s.now.shots.length = 0; api.emit('change', 90, 60, 100 + act); }
        if (s.act > 0) crowd(api, s, dt); if (s.act > 1) pieces(api, s, dt);
    }
    /* Those who were here. One of them at a time throws a little at where the ship is when it lights up. */
    function crowd(api, s, dt) {
        const {g} = api, {ship} = g; while (s.seats.length < SEATS.length) { const n = s.seats.length; s.seats.push({x: SEATS[n][0], y: SEATS[n][1], id: s.order[((s.n - 2 - n) % s.order.length + s.order.length) % s.order.length], lit: 0, a: 0, in: 0}); }
        for (const q of s.seats) { q.in = Math.min(1, q.in + dt * .8); if (!q.lit) continue; q.lit += dt; if (q.lit > CALL) { const n = s.act > 1 ? 1 : FAN[api.level]; for (let i = 0; i < n; i++) api.shoot(q.x - api.boss.x, q.y - api.boss.y, q.a + (i - (n - 1) / 2) * .3, 46, {from: 'crowd'}); q.lit = 0; } }
        if (s.actT < BREATH || (s.calls += dt) < CALLS[api.level] * (s.act > 1 ? 1.7 : 1)) return; s.calls = 0; const far = s.seats.filter(q => !q.lit && Math.hypot(q.x - ship.x, q.y - ship.y) > 62); if (!far.length || ship.dead > 0) return;
        const q = far[floor(api.random() * far.length)]; q.lit = dt; q.a = atan2(ship.y - q.y, ship.x - q.x);
    }
    /* A circle of pieces, slowly out and in and round. It is drawn hollow before it counts. */
    const radius = t => 70 + 34 * Math.sin((t - ROUND.warn) * .62 - 1.2);
    function pieces(api, s, dt) {
        const {g} = api, t = s.ring += dt; s.turn += dt * .34; const r = radius(t), out = radius(t + dt) - r;
        for (let i = 0; i < PIECES; i++) {
            const a = s.turn + i / PIECES * Math.PI * 2, x = ROUND.x + Math.cos(a) * r, y = ROUND.y + Math.sin(a) * r; let b = g.bullets.find(q => q.on && q.kind === 'piece' && q.n === i);
            if (!b) { if (y < TOP + 8) continue; api.shoot(x - api.boss.x, y - api.boss.y, 0, 1, {from: 'pieces'}); b = g.bullets.find(q => q.on && q.from === 'pieces' && q.kind !== 'piece'); if (!b) continue; b.kind = 'piece'; b.n = i; b.size = ROUND.r; }
            b.safe = t < ROUND.warn; b.x = x; b.y = y; b.t = 1; b.a = a; b.vx = out / dt * Math.cos(a) - Math.sin(a) * r * .34; b.vy = out / dt * Math.sin(a) + Math.cos(a) * r * .34;
        }
    }
    function announce(api, s, dt) { if (!s.next) { s.next = turn(api, s, s.n++); } ahead(api, s, s.next, dt); }
    function throwAll(api, q, t) { while (q.shots.length && q.shots[0].due <= t) { const o = q.shots.shift(); api.shoot(o.x - api.boss.x, o.y - api.boss.y, o.a, o.speed, o.more); } }
    function change(api, s) { for (const q of api.g.bullets) if (q.on && q.kind !== 'piece') q.safe = true; s.old = OUT; s.now = s.next; s.next = null; s.t = 0; api.emit('change', 90, 60, s.n); }

    function boss(look) {
        const all = {id: 'all', x: 0, y: 0, w: 90, h: 60, weak: true};
        return {
            id: 'xg', name: 'Everybody', line: 'It remembers all of them.', w: 90, h: 60, enter: 1.6, trick: true, slow: true, whole: true, fills: () => true, cue: () => 'x2g',
            move(t, phase, out) { out.x = 90; out.y = 70; }, phases: [{hp: 420, parts: [all], attacks: [{id: 'glitch', tell: 1, length: 1e6, rest: 1, step() {}}]}],
            start(api) {
                const {g} = api, s = api.boss.wake = fresh(api.random()), list = Object.keys(CAST).filter(id => api.bosses[id]?.phases); while (list.length) s.order.push(...list.splice(floor(api.random() * list.length), 1));
                g.outcome = ''; g.safety = false; g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0}; api.boss.hp = api.boss.maxHp *= WORN[api.level];
            },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.wake, p = b.parts[0]; if (b.entering > 0) { s.age += dt; return; } step(api, s, dt); const q = s.now; if (!q) return;
                spot(q.body, q.body.t, out); q.body.x = out.x; q.body.y = out.y; if (q.half) { q.half.x = out.x; q.half.y = out.y; } q.body.hurt = b.hurt; p.w = q.body.def.w * .7; p.h = q.body.def.h * .8;
            },
            /* For the sounds (shooter-ears.js): who is here, who is drawn already, and how long before. */
            guests: Object.entries(CAST).map(([boss, [, attack]]) => ({boss, attack})), lead: g => LEAD[g.level],
            guest(b) { const s = b.wake, as = q => q && {n: q.n, boss: q.by, attack: q.attack.id}; return s ? {now: as(s.now), next: as(s.next), lead: s.lead} : null; },
            hit(api) { return api.boss.wake.now ? '' : 'pass'; }, stuck: () => 0,
            dies: () => 2.2, die(api, dt) { const s = api.boss.wake; s.end += dt / 2.2; s.age += dt; for (const q of api.g.bullets) q.on = false; },
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); }, prepare(b) { look?.prepare(b, true); }, shard(ctx, q, b) { look?.shard(ctx, q, b); }, title: (b, t, calm) => look?.title(b, t, calm)
        };
    }
    return {CAST, PACE, LEAD, SHOW, OUT, TOP, LEAST, MOST, SEATS, CALL, PIECES, ROUND, radius, boss};
});

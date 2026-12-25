/*
 * Between the glass and Void: everybody who was fought before, one after the other, each for a few seconds with one attack.
 * Rules only; the pictures are in shooter-x2-glitch-look.js. Nobody here is rebuilt: a stand-in is handed to the boss's own rules.
 * An attack is played ahead of time (LEAD seconds) into a list, and the list is what is shown as a warning and what is thrown.
 * So the first shots are thrown exactly as they were drawn, and one boss can be given what another one throws.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Glitch = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {max, floor, atan2} = Math, LEAD = [1.4, 1.1, .9, .7], SHOW = [4.4, 3.9, 3.6, 3.4], RATE = [.9, 1, 1.1, 1.2], WORN = [1.3, 1, .9, .75], REST = .7, OUT = .35, TOP = 27; // SHOW: how long each stays. REST: nothing new just before a change. OUT: how long the old shots need to go. RATE: how fast their attacks run. WORN: how much of it is there
    /* Whose turn it can be: the world, the attack, and how many of its first seconds are only waiting. */
    const CAST = {
        b1: ['w1', 'swell'], b2: ['w2', 'wheel'], b3: ['w3', 'chapter'], b4: ['w4', 'pollen', .6], b5: ['w5', 'stairs'], b6: ['w6', 'canon', .2], b7: ['w7', 'volley'], b8: ['w8', 'crumbs', .8], b9: ['w9', 'spit', .4]
    };
    /* What is wrong with whoever comes: nothing, the colors, its shots, or half of it. */
    const WRONG = ['', 'ink', 'shots', '', 'half', 'ink', 'shots', 'half'];

    /* A boss of its own for its own rules. What it writes into the game stays in its copy. */
    function stand(api, id, phase) {
        const def = api.bosses[id], b = {on: true, gentle: true, def, phase, t: 6 + api.random() * 10, x: 90, y: 60, w: def.w, lift: 0, entering: 0, dying: 0, ease: 0, hurt: 0, hp: 1, maxHp: 1, fresh: phase, last: null, wake: null, ship: 90, attack: {id: '', state: 'fire', t: 0, p: 0, index: 0},
            parts: def.phases[phase].parts.map(p => ({id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, weak: !!p.weak, hp: p.hp || 0, solid: !p.weak && !p.hp, alive: true, open: true, hue: -1, hurt: 0, def: p}))}, at = {x: 90, y: 60};
        for (let t = 0; t < 30; t += .5) { def.move(t, phase, at); b.lift = max(b.lift, TOP + 6 - (at.y - def.h / 2)); }
        def.start?.(Object.create(api, {boss: {value: b}, g: {value: Object.create(api.g)}}), def.phases[phase]); return b;
    }
    const spot = (b, t, at) => { b.def.move(t, b.phase, at); at.y += b.lift; return at; };
    const phaseOf = (def, attack) => def.phases.findIndex(p => p.attacks.some(a => a.id === attack));
    function turn(api, s, n) {
        const id = s.order[n % s.order.length], wrong = WRONG[n % WRONG.length], other = s.order[(n + 7) % s.order.length], by = wrong === 'shots' ? other : id, [, attack, skip = 0] = CAST[by], def = api.bosses[by], phase = phaseOf(def, attack);
        const body = stand(api, id, wrong === 'shots' ? 0 : phase), thrower = by === id ? body : stand(api, by, phase), from = body.t; body.attack.id = attack;
        return {n, id, by, wrong, world: CAST[id][0], body, half: wrong === 'half' ? stand(api, other, 0) : null, other, thrower, from, attack: def.phases[phase].attacks.find(a => a.id === attack), skip, ahead: 0, shots: [], name: api.bosses[id].name};
    }
    const fresh = seed => ({age: 0, t: -1.6, seed, order: [], n: 0, now: null, next: null, old: 0, end: 0, lead: 1});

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
        const {g} = api, lead = LEAD[api.level], show = SHOW[api.level]; s.lead = lead; s.age += dt; s.t += dt; if (s.old > 0) { s.old -= dt; if (s.old <= 0) for (const q of g.bullets) if (q.safe) q.on = false; }
        if (s.now) { const q = s.now, left = show - s.t; q.body.t = q.from + s.t; if (q.half) q.half.t += dt; q.body.ship = g.ship.x; if (q.ahead < show - REST) ahead(api, s, q, dt); throwAll(api, q, s.t, dt); if (left <= lead) announce(api, s, dt); if (left <= 0) change(api, s); }
        else { if (s.t >= -lead) announce(api, s, dt); if (s.t >= 0) change(api, s); }
    }
    function announce(api, s, dt) { if (!s.next) { s.next = turn(api, s, s.n++); } ahead(api, s, s.next, dt); }
    function throwAll(api, q, t) { while (q.shots.length && q.shots[0].due <= t) { const o = q.shots.shift(); api.shoot(o.x - api.boss.x, o.y - api.boss.y, o.a, o.speed, o.more); } }
    function change(api, s) { for (const q of api.g.bullets) if (q.on) q.safe = true; s.old = OUT; s.now = s.next; s.next = null; s.t = 0; api.emit('change', 90, 60, s.n); }

    function boss(look) {
        const all = {id: 'all', x: 0, y: 0, w: 90, h: 60, weak: true};
        return {
            id: 'xg', name: 'Everybody', line: 'It remembers all of them.', w: 90, h: 60, enter: 1.6, trick: true, slow: true, whole: true, fills: () => true, cue: () => 'x2g',
            move(t, phase, out) { out.x = 90; out.y = 70; }, phases: [{hp: 420, parts: [all], attacks: [{id: 'glitch', tell: 1, length: 1e6, rest: 1, step() {}}]}],
            start(api) {
                const {g} = api, s = api.boss.wake = fresh(api.random()), list = Object.keys(CAST).filter(id => api.bosses[id]); while (list.length) s.order.push(...list.splice(floor(api.random() * list.length), 1));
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
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); }, shard(ctx, q, b) { look?.shard(ctx, q, b); }, title: (b, t, calm) => look?.title(b, t, calm)
        };
    }
    return {CAST, LEAD, SHOW, OUT, TOP, boss};
});

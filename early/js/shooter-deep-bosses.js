/*
 * The bosses of worlds 10 to 12. As in shooter-dream-bosses.js each has one weakness, and it is the rule of its own world.
 * One more hook here:  bonk(api, part)  the balloon has hit it.   wish(g)  how far forward the pilot should fly, or 0.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-pixels.js')); else root.ShooterDeepBosses = make(root.ShooterPixels);
})(typeof self !== 'undefined' ? self : this, function (pixels) {
    'use strict';

    function bosses({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, DARK}) {
        const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, abs, floor, round, hypot, max, min, PI} = Math, BOSSES = {};
        const BIG = {size: 2}, FALL = {accel: 24}, SWAY = {wobble: .9}, CURL = {turn: .22}, CURL2 = {turn: -.22};
        const look = (boss, x, reach = 60) => clamp(((boss.ship || 90) - x) / reach, -1, 1);
        const rest = b => { b.attack.t = min(b.attack.t, .2); };

        /* ---------- 10. The Guest of Honor: a present nobody has dared to open ---------- */
        {
            const LAYERS = [3, 3, 4, 4], OPEN = 6, PAPER = ['#fff2c8', '#f0bc58', '#c87840', '#7c4030', '#40202c'], STRIPE = ['#d8fff4', '#58c8b8', '#28807c', '#164850', '#0c2430'], BOW = ['#ffd8e0', '#ff7898', '#c03c68', '#701c48'], CAKE = ['#fffaf0', '#ffe4d8', '#f0b4bc', '#b87094', '#6c3c68'];
            /* Where the paper gives, one place for every blow. */
            const TEARS = [[-22, 4, 13, 10], [20, -8, 12, 9], [-6, 19, 14, 8], [24, 17, 11, 9]];
            const box = torn => paint(90, 66, (x, y) => {
                const ax = abs(x), lid = y < -18, wide = lid ? 44 : 40; if (ax > wide || lid && ax > 44 - max(0, -28 - y)) return null;
                if (!lid) for (let i = 0; i < torn; i++) { const [cx, cy, rx, ry] = TEARS[i], a = Math.atan2(y - cy, x - cx), r = hypot((x - cx) / rx, (y - cy) / ry) + .16 * sin(a * 9 + i); if (r < .82) return '#1c0a20'; if (r < 1) return '#fffaf0'; }
                if (y > -18 && y < -15) return PAPER[4];
                if (ax < 5) return tone(BOW, .2 + ax / 9 + (y + 33) / 160, x + 90, y + 90);
                const dot = hypot(((x + 80 + (floor((y + 80) / 11) & 1) * 7) % 14) - 7, (y + 80) % 11 - 5.5);
                return tone(floor((x + 80) / 11) & 1 ? STRIPE : PAPER, .2 + (x + 44) / 150 + (y + 33) / 130 - (lid ? .16 : 0) - (dot < 1.6 ? .2 : 0), x + 90, y + 90);
            });
            const boxes = once(() => [0, 1, 2, 3, 4].map(box)), bow = once(() => paint(46, 22, (x, y) => {
                const ax = abs(x); if (hypot(x / 5, y / 6) < 1) return tone(BOW, .1 + (y + 6) / 18, x + 90, y + 90);
                const loop = hypot((ax - 12) / 10, (y + 2) / 8), hole = hypot((ax - 13) / 5, (y + 2) / 3.4); if (loop < 1) return hole < 1 ? BOW[3] : tone(BOW, .15 + (y + 10) / 26 + ax / 80, x + 90, y + 90);
                return y > 3 && abs(ax - 8 - (y - 3) * .9) < 3 ? BOW[2] : null;
            }));
            /* Inside sits a cake, and the cake has been smiling the whole time. */
            /* The sides of the box, when it is open. */
            const flap = once(() => [PAPER, STRIPE].map(list => paint(8, 42, x => x > -1 && x < 3 ? list[2] : list[1])));
            const guest = once(() => paint(74, 56, (x, y) => {
                const ax = abs(x), top = -20 + 3 * abs(sin(x * .22)); if (ax > 35 - max(0, y - 20) * .7 || y < top - 4 || y > 26) return null;
                if (y < top + 4) return tone(['#ffd8e0', '#ff90ac', '#d05c88'], (y - top + 4) / 9, x + 90, y + 90);
                const m = y - 9 + x * x * .006, gum = 9 * Math.sqrt(max(0, 1 - (x / 26) ** 2));
                if (ax < 26 && abs(m) < gum) return abs(m) > gum - 1.6 ? '#a83c60' : m < 0 && (round(x + 40) % 8) > 1 && m > -gum + 1 && m < -gum * .1 ? ((round(x + 40) >> 3) & 1 ? '#fff0a0' : '#ffd0e0') : '#2a0818';
                return tone(CAKE, .12 + ax / 70 + (y + 20) / 110 + (round(y) % 15 === 0 ? .25 : 0), x + 90, y + 90);
            }));
            const candles = {id: 'candles', tell: .8, length: 3.8, rest: .8, step(t, dt, api) {
                if (api.every(t, dt, .95 - api.level * .08)) { const n = 2 + (api.level > 1), a = api.aim(0, 20); for (let i = -n; i <= n; i++) api.shoot(0, 20, a + i * .29, 64); }
            }};
            const confetti = {id: 'confetti', tell: .7, length: 4.2, rest: .8, step(t, dt, api) {
                if (api.every(t, dt, .3 - api.level * .035)) { const k = floor(t / .3) * 3 % 7; api.shoot(-36 + k * 12, 24, DOWN, 40, k & 1 ? FALL : SWAY); }
            }};
            const horns = {id: 'horns', tell: .9, length: 4, rest: .9, step(t, dt, api) {
                /* Two paper horns blow in turn, each across the other's side. */
                if (api.every(t, dt, .42 - api.level * .04)) { const side = floor(t / .84) & 1 ? 1 : -1; api.shoot(side * 42, 6, DOWN + side * (.75 - .5 * (t % .84)), 62, side > 0 ? CURL2 : CURL); }
            }};
            const parts = [{id: 'guest', x: 0, y: 2, w: 62, h: 46, weak: true}, {id: 'paper', x: 0, y: 0, w: 84, h: 62}];
            BOSSES.b10 = {
                id: 'b10', name: 'The Guest of Honor', line: 'Everyone is waiting for it to be opened.', w: 90, h: 80, enter: 3, trick: true,
                hints: ['Shots only dent the paper. Something heavier might tear it.', 'You have brought a balloon. Fly up close, so that it can reach.', 'Fly forward and swing the balloon into the present until it bursts open. Then shoot.'],
                move(t, phase, out) { out.x = 90 + (phase ? 34 : 24) * sin(t * .5); out.y = 65 + 6 * sin(t * .9); },
                phases: [{hp: 56, parts, attacks: [candles, confetti]}, {hp: 66, parts, attacks: [horns, candles, confetti]}],
                start(api) { const b = api.boss; if (!b.phase) b.gift = {left: 0, open: 0, stuck: 0, shake: 0, dent: 0}; b.gift.level = api.level; b.gift.left = LAYERS[api.level]; b.gift.open = 0; b.gift.stuck = 0; },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.gift; s.shake = max(0, s.shake - dt * 2); if (b.entering) return;
                    if (s.open > 0) {
                        rest(b); s.open -= dt;
                        /* It does not like to be looked at from close by. */
                        if (api.g.ship.y < 200 && api.every(s.open, -dt, 1.3)) for (const side of [-1, 1]) api.shoot(side * 30, 20, api.aim(side * 30, 20), 52);
                        if (s.open <= 0) { s.left = LAYERS[api.level]; api.emit('fold', b.x, b.y, 0); }
                    } else s.stuck += dt;
                    b.parts[0].alive = s.open > 0; b.parts[1].alive = s.open <= 0;
                },
                hit: (api, part) => part.id === 'paper' ? 'deflect' : '',
                bonk(api, part) {
                    const b = api.boss, s = b.gift; s.shake = 1; s.stuck = 0; if (part.id === 'guest') { b.hurt = 1; b.hp -= 2; if (b.hp <= 0) api.endPhase(); return; }
                    s.left--; api.emit('tear', b.x, b.y + 10, api.gain(300));
                    if (s.left > 0) { const a = api.aim(0, 26); for (const side of [-1, 1]) api.shoot(side * 34, 20, a + side * .12, 58); return; } // it minds: something falls out at each corner
                    s.open = OPEN + (api.level ? 0 : 1.5); b.hurt = 1; b.hp -= 8; api.clear(); api.emit('bossPart', b.x, b.y, api.gain(1000), 'paper'); if (b.hp <= 0) api.endPhase();
                },
                stuck: b => b.gift.stuck, lure: (b, p) => p.id === 'guest' ? 90 : 70, wish: g => g.boss.gift.open > 0 || g.balloon.limp ? 0 : g.roof,
                draw(ctx, boss, t, calm) {
                    const s = boss.gift, {dying} = boss, jolt = calm ? 0 : round(sin(t * 6) * 3 * s.shake), x = boss.x + jolt, y = boss.y, open = s.open > 0 || dying > 0, hop = calm || open ? 0 : abs(sin(t * 2.2)) * 2;
                    const gone = max(0, (dying - .35) / .65); if (gone) { waver(ctx, guest(), x, y + 4, gone * 22, t, gone); return; } // first the candles go out, one after the other
                    if (open) {
                        ctx.fillStyle = DARK; ctx.fillRect(round(x) - 43, round(y) - 20, 86, 54); ctx.fillStyle = '#3c1c34'; ctx.fillRect(round(x) - 41, round(y) - 18, 82, 50); ctx.fillStyle = '#1c0a20'; ctx.fillRect(round(x) - 37, round(y) - 14, 74, 46);
                        const up = dying ? 1 : smooth(min(1, (OPEN - s.open) * 3 + .2, s.open * 2)); put(ctx, guest(), x, y + 6 - up * 2 + (calm ? 0 : sin(t * 5)));
                        for (const side of [-1, 1]) eye(ctx, x + side * 14, y - 3, 8, 7, dying ? max(0, 1 - dying * 3) : boss.hurt > .5 ? .35 : 1, look(boss, x), .6, '#ffffff', '#58a8b8', DARK, CAKE[3]);
                        for (let i = -2; i <= 2; i++) { const cx = round(x + i * 12), cy = round(y - 27 - abs(i % 2) * 2); ctx.fillStyle = DARK; ctx.fillRect(cx - 2, cy - 1, 5, 12); ctx.fillStyle = i & 1 ? '#58d0c0' : '#ffffff'; ctx.fillRect(cx - 1, cy, 3, 10); if (dying > (i + 3) * .06) continue; ctx.fillStyle = '#ffb040'; ctx.fillRect(cx - 1, cy - 5 + (calm ? 0 : floor(t * 7 + i) & 1), 3, 4); }
                        for (const side of [-1, 1]) pixels.turned(ctx, flap()[side < 0 ? 0 : 1], x + side * (48 + up * 6), y + 4, side * (.2 + up * .3));
                        return;
                    }
                    const n = clamp(LAYERS[boss.gift.level || 0] - s.left, 0, 4); put(ctx, boxes()[n], x, y - hop); put(ctx, bow(), x, y - 38 - hop);
                    /* Somebody looks out through every tear. */
                    for (let i = 0; i < n; i++) { const [cx, cy, rx, ry] = TEARS[i]; eye(ctx, x + cx, y + cy - hop, round(rx * .6), round(ry * .55), calm ? 1 : clamp(5 * abs(sin(t * .7 + i * 2))), look(boss, x + cx), .5, '#fff6e0', '#58a8b8', DARK, '#7c4030'); }
                    if (telling(boss)) gather(ctx, x, y + 26, boss.attack.p, t, '#ffd257', 24);
                }
            };
        }

        /* ---------- 11. The Portraitist: a camera, and what stands under its cloth; drawn in shooter-boss-looks-2.js ---------- */
        {
            const WORK = 4.6, COUNT = 1.8, LOOK = 1.5, OPEN = 6.5;
            const glances = {id: 'glances', tell: .7, length: 3.6, rest: .7, step(t, dt, api) {
                if (api.every(t, dt, .62 - api.level * .06)) { const a = api.aim(0, 4); for (let i = -1; i <= 1; i++) api.shoot(0, 4, a + i * (.2 + .16 * (floor(t / .6) % 3)), 74); }
            }};
            const dust = {id: 'dust', tell: .8, length: 4, rest: .7, step(t, dt, api) {
                if (api.every(t, dt, .9 - api.level * .07)) { const n = 7 + api.level, gap = floor(api.random() * 7) - 3; for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 0, DOWN + i * 1.3 / n, 58, i % 3 ? undefined : BIG); }
            }};
            const parts = [{id: 'face', x: 0, y: -34, w: 34, h: 30, weak: true}, {id: 'lens', x: 0, y: 6, w: 72, h: 48}];
            BOSSES.b11 = {
                id: 'b11', name: 'The Portraitist', line: 'It has never had anyone sit still.', w: 92, h: 100, enter: 3, trick: true, restraint: true,
                hints: ['Three lamps light up, and it takes your picture. It likes a picture of something moving.', 'A picture with nobody in it would make it look for you itself.', 'When the third lamp lights, do not fly and do not fire until the shutter closes. Then shoot the face.'],
                move(t, phase, out) { out.x = 90 + (phase ? 36 : 26) * sin(t * .45); out.y = 72 + 4 * sin(t * .8); },
                phases: [{hp: 42, parts, attacks: [glances, dust]}, {hp: 48, parts, attacks: [glances, dust]}],
                start(api) { const b = api.boss; if (!b.phase) b.photo = {mode: 'work', t: 0, clock: api.g.time, moved: 0, x: 90, y: 246, volley: 0, stuck: 0, caught: 0, iris: 0, shown: 0}; Object.assign(b.photo, {mode: 'work', t: 0, stuck: 0}); },
                /* The lamps, the shutter and the face keep real time: the world all but stops while the ship holds still. */
                steer(api, phase, out, dt) {
                    const {boss: b, g} = api, s = b.photo, real = g.time - s.clock, {ship} = g; s.clock = g.time; s.shown = max(0, s.shown - real);
                    const wide = s.mode === 'look' ? 1 : s.mode === 'count' ? .35 : .55; s.iris += clamp(wide - s.iris, -real * 5, real * 5);
                    if (api.last()) for (const e of g.enemies) if (e.state && e.role === 'mote') e.state = 0; // its blurs never take the last ship: there is time for every hint
                    b.parts[0].alive = s.mode === 'open'; b.parts[1].alive = true; if (b.entering || b.ease > 0) { s.t = 0; return; }
                    s.t += s.mode === 'work' ? max(dt, real * .45) : real; if (s.mode !== 'open') s.stuck += real; if (s.mode === 'count' || s.mode === 'look') rest(b); // it works on while its face is out
                    let fired = false; for (const shot of g.shots) if (shot.on && shot.volley > s.volley) { s.volley = shot.volley; fired = true; }
                    if (s.mode === 'work' && s.t > WORK && (b.attack.state === 'rest' || s.t > WORK + 1.2)) { s.mode = 'count'; s.t = 0; api.emit('lamp', b.x, b.y, 0); }
                    else if (s.mode === 'count') { if (floor(s.t / .6) > floor((s.t - real) / .6) && s.t < COUNT) api.emit('lamp', b.x, b.y, floor(s.t / .6)); if (s.t >= COUNT) { s.mode = 'look'; s.t = 0; s.moved = 0; api.emit('shutter', b.x, b.y, 0); } }
                    else if (s.mode === 'look') {
                        if (s.t > .22) { s.moved += hypot(ship.x - s.x, ship.y - s.y) + (fired ? 9 : 0); if (ship.dead > 0) s.moved += 99; }
                        if (s.t >= LOOK) {
                            s.caught = s.moved > 8 ? 1 : 0; s.shown = 2.4; api.emit('shutter', b.x, b.y, 1);
                            if (s.caught) { s.mode = 'work'; s.t = 0; if (!api.last()) for (let i = 0; i <= 1 + (api.level > 1); i++) api.spawn('mote', (i - .5) * 34, 8); }
                            else { s.mode = 'open'; s.t = 0; s.stuck = 0; b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y - 30, api.gain(1500), 'picture'); }
                        }
                    } else if (s.mode === 'open' && s.t > OPEN + (api.level ? 0 : 1.5)) { s.mode = 'work'; s.t = 0; }
                    s.x = ship.x; s.y = ship.y;
                },
                hit(api, part) { if (part.id === 'lens') { return api.boss.photo.mode === 'open' ? 'pass' : 'deflect'; } return ''; },
                stuck: b => b.photo.stuck, lure: (b, p) => p.id === 'face' ? 90 : b.photo.mode === 'open' ? 0 : 50,
                hand(g, input) { const s = g.boss.photo; if (s.mode === 'look' || s.mode === 'count' && s.t > COUNT - .3) { input.move = input.climb = 0; input.fire = input.tap = false; } }
            };
        }

        /* ---------- 12. The Other Half: two foxes, one on each side of the glass; drawn in shooter-boss-looks-2.js ---------- */
        {
            const winks = {id: 'winks', tell: .8, length: 3.8, rest: .8, step(t, dt, api) {
                /* Each half looks at its own one. */
                if (api.every(t, dt, .8 - api.level * .06)) for (const side of [-1, 1]) api.shoot(side * 24, -4, api.aim(side * 24, -4) + side * .2 * (floor(t / .8) % 3 - 1), 62);
            }};
            const seam = {id: 'seam', tell: .7, length: 3.6, rest: .8, step(t, dt, api) {
                if (api.every(t, dt, 9)) api.beam(0, 16, 1, 1); if (t > 2 && api.every(t, dt, .7)) for (const side of [-1, 1]) api.shoot(side * 30, 10, DOWN + side * .16, 56);
            }};
            const petals = {id: 'petals', tell: .8, length: 4.2, rest: .9, step(t, dt, api) {
                if (api.every(t, dt, 1.25 - api.level * .08)) { const n = 4 + (api.level > 1), turn = floor(t / 1.2) & 1; for (let i = 0; i < n; i++) for (const side of [-1, 1]) api.shoot(side * 8, 12, DOWN + side * (.2 + (i + turn * .5) * .36), 54, side > 0 ? CURL : CURL2); }
            }};
            const parts = [{id: 'heart', x: 0, y: 0, w: 22, h: 26, weak: true}, {id: 'one', x: -28, y: 0, w: 46, h: 76}, {id: 'other', x: 28, y: 0, w: 46, h: 76}];
            BOSSES.b12 = {
                id: 'b12', name: 'The Other Half', line: 'It has always thought that you were the reflection.', w: 106, h: 82, enter: 3, trick: true,
                hints: ['Each half keeps an eye on one of you.', 'It would not know where to look if there were only one of you.', 'Fly to the line in the middle, where your two ships are one. The halves come apart. Shoot between them.'],
                move(t, phase, out) { out.x = 90; out.y = 65 + 4 * sin(t * 1.1); },
                phases: [{hp: 50, parts, attacks: [winks, seam, petals]}, {hp: 58, parts, attacks: [petals, seam, winks]}],
                start(api) { const b = api.boss; if (!b.phase) b.halves = {apart: 0, met: 0, stuck: 0, was: false}; b.halves.stuck = 0; b.halves.apart = 0; },
                steer(api, phase, out, dt) {
                    const {boss: b, g} = api, s = b.halves; if (b.phase && !b.ease) g.mid += clamp(90 + 34 * sin(b.t * .42) - g.mid, -dt * 22, dt * 22); out.x = g.mid; // later the line itself goes for a walk
                    if (b.entering || b.ease > 0) return; const one = g.one && g.ship.dead <= 0; s.met = one ? s.met + dt : 0; s.stuck += dt;
                    s.apart = clamp(s.apart + (s.met > .25 ? dt * 2.4 : -dt * 1.6)); const open = s.apart > .55; if (open !== s.was) { s.was = open; api.emit('part', b.x, b.y, open ? 1 : 0); }
                    b.parts[0].alive = open; b.parts[1].x = -28 - s.apart * 14; b.parts[2].x = 28 + s.apart * 14;
                },
                hit(api, part) { if (part.id !== 'heart') return 'deflect'; api.boss.halves.stuck = 0; return ''; },
                stuck: b => b.halves.stuck,
                targets(g, consider) { if (!g.boss.entering) consider(g.mid, g.boss.y, 0, 90, -1); },
            };
        }
        return BOSSES;
    }
    return {bosses};
});

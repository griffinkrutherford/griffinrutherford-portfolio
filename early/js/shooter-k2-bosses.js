/*
 * The bosses of the three worlds of shooter-k2-stages.js. As in shooter-deep-bosses.js each has one weakness, and it is the rule
 * of its own world.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-pixels.js')); else root.ShooterK2Bosses = make(root.ShooterPixels);
})(typeof self !== 'undefined' ? self : this, function (pixels) {
    'use strict';

    function bosses({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, limb, lump, DARK, WHITE}) {
        const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor, round, hypot, max, min, PI} = Math, BOSSES = {};
        const BIG = {size: 2}, FALL = {accel: 24}, SWAY = {wobble: 1};
        const look = (boss, x, reach = 60) => clamp(((boss.ship || 90) - x) / reach, -1, 1), rest = b => { b.attack.t = min(b.attack.t, .2); };
        const at = (api, x, y, most = .6) => clamp(api.aim(x, y), DOWN - most, DOWN + most);
        /* One of this world's own attacks, thrown from each place in turn. */
        const turns = (id, shows, from, gap, angle) => ({id, shows, from, tell: .9, length: gap * 4.2, rest: 1, step(t, dt, api) {
            const wait = gap * (1.2 - api.level * .1); if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5), [x, y] = from[n % from.length]; api.launch(shows, x, y, angle ? angle(n, api, x, y) : undefined);
        }});

        /* ---------- Grandmother's Good Pot: a pressure cooker, and what is in the stock ---------- */
        {
            const PER_HIT = [.13, .105, .09, .08], OPEN = 6, BLUE = ['#e4f8ec', '#94d0d0', '#4890b0', '#2c5c8c', '#1c3860', '#122040'], HOT = ['#f0b068', '#e08c54', '#cc6450', '#a84460', '#5c2c58'], WOOD = ['#ffc8a0', '#e87858', '#b04050', '#682848'], HIDE = ['#fbdce0', '#dca4bc', '#a87098', '#74487c', '#482e5c', '#2c1c40'], CLOTH = ['#fffdf0', '#fbeccc', '#dcc0a8', '#a08490'], BRASS = ['#fff4b8', '#f8c858', '#b87838', '#64403c'], FOAM = ['#ffffff', '#e4f4f8', '#b4d0e0', '#7898b8'];
            /* Grandmother keeps her good pot for guests, and one of them is having a bath in it. It likes the water hot, sings under the lid,
               and does not like to be looked at. heat 0..2: how far the warmth has come up. worn 0..2: whole, corked, taped. */
            const lean = (x, y) => [x * .994 + y * .11, y * .994 - x * .11];
            const pot = once(() => [0, 1, 2].map(worn => [0, 1, 2].map(heat => once(() => paint(108, 66, (x, y) => {
                const [u, v] = lean(x, y - 1), half = v < -18 ? 42 + .8 * sin(u * .9) : 39 - (max(0, v + 2) / 29) ** 3 * 13 + (v + 18) * .03;
                for (const side of [-1, 1]) { const ring = hypot((u - side * 44) / 7, (v + 6) / (side < 0 ? 8 : 6.4)); if (side * u > 38.5 && ring < 1 && ring > .52) return tone(WOOD, .2 + (v + 14) / 26, x + 90, y + 90); }
                if (v > 25 && v < 31 && [-24, 2, 21].some((f, i) => abs(u - f) < 4.6 - (v - 25) * .3 - (i & 1))) return tone(WOOD, .5 + (v - 25) / 14, x + 90, y + 90); // three wooden feet
                if (abs(u) > half || v < -25 || v > 27) return null; if (v < -19) return v < -23.4 ? CLOTH[0] : tone(WOOD, .2 + (v + 24) / 12 + (u + 42) / 200, x + 90, y + 90);
                /* One tulip, painted by somebody who was not sure where the middle was. */
                const tx = u + 22, ty = v - 1; if (ty < 4 && ty > -9 && abs(tx) < 6.4 - max(0, ty - 1) * 1.6 && ty > -9 + abs((tx + 20) % 4.4 - 2.2) * 2.4) return tone(WOOD, .1 + (tx + 6) / 20, x + 90, y + 90); if (abs(tx - sin(ty * .2) * 1.2) < .9 && ty >= 4 && ty < 17) return '#a8dc98'; if (hypot((tx - 4 - (ty - 11) * .2) / 2.2, (ty - 10) / 5) < 1 || hypot((tx + 4 + (ty - 13) * .3) / 1.8, (ty - 13) / 4) < 1) return '#78b880';
                if (worn && hypot(u - 31, v - 15) < 3.4) return tone(['#f8d8a0', '#c89058', '#80543c'], .1 + hypot(u - 30, v - 14) / 5, x + 90, y + 90); // a cork in a hole
                if (worn > 1 && v > 6 && v < 25) { const c = u + 4 - 3 * sin(v * .6); for (const k of [10, 18]) if (abs(u + 4 - (v - k) * .5) < 6 && abs(v - k + u * .2) < 2.2) return abs(u + 4) < 1.6 ? '#ffd8b8' : '#ffb890'; if (abs(c) < .8) return BLUE[5]; }
                const warm = clamp((v + (heat > 1 ? 16 : 4)) / 34) * heat * .5 + (lump(x + 40, y + 40, 7) - .5) * .12 * heat, chip = lump(x + 130, y + 90, 2) > .83 && lump(x + 9, y + 9, 9) > .35; if (warm > .42) return tone(HOT, 1.32 - warm, x + 90, y + 90); // enamel with white specks, more on one side
                return chip ? BLUE[u < 10 ? 1 : 2] : tone(BLUE, .3 + (u + 40) / 150 + (v + 20) / 150 + (u < -32 ? -.14 : 0) + (abs(u + 33 - v * .1) < 1.6 && v < 8 ? -.24 : 0), x + 90, y + 90);
            })))));
            const lid = once(() => [0, 1].map(bent => paint(100, 36, (x, y) => {
                const [u, v] = lean(x, y), top = 8 - 16 * Math.sqrt(max(0, 1 - ((u + 4) / 46) ** 2)) + (bent ? 6 * Math.exp(-(((u - 20) / 8) ** 2)) : 0), knob = hypot((u + 5) / 5.4, (v + 13) / 4.2); if (knob < 1) return tone(WOOD, .1 + (u + v + 22) / 24, x + 90, y + 90);
                if (abs(u + 1) > 45 || v < top || v > 12) return null; if (v > 8) return v < 9.4 ? CLOTH[0] : tone(WOOD, .3 + (u + 46) / 200, x + 90, y + 90); if (hypot(u - 24, v - 1) < 2.2) return BLUE[5]; // where the steam comes out
                if (bent && abs(u - 20) < 6 && abs(v - top - 5) < 1.6) return '#ffb890'; return lump(x + 130, y + 190, 2) > .84 ? BLUE[1] : tone(BLUE, .16 + (u + 40) / 140 + (v - top) / 60, x + 90, y + 90);
            })));
            /* Who is in there: a hippopotamus, from the side, with a towel round its head and a slice of carrot on the towel. mood 0 watching, 1 laughing. */
            const muzzle = limb([[14, 6, 14], [3, 5, 12], [-10, 8, 10.4], [-20, 9, 11.6], [-25, 9, 10.6]]);
            const stock = once(() => [0, 1].map(mood => paint(78, 60, (x, y) => {
                const [tu, tv] = [x - 13 + (y + 8) * .3, y + 14]; if (hypot(tu / 19, tv / 12) < 1 && y < 0 + (x - 13) * .1) { if (hypot(x - 20, y + 17) < 4) return hypot(x - 20, y + 17) < 1.4 ? '#ffd080' : '#f08840'; const wrap = sin(tu * .35 + tv * .5 + 1); return tone(CLOTH, .25 + (tu + 14) / 60 + (wrap > .82 ? .4 : 0) + (tv + 8) / 60, x + 90, y + 90); } if (hypot((x - 31) / 5, (y + 15 - (x - 31) * .4) / 7) < 1) return tone(CLOTH, .5 + (y + 20) / 30, x + 90, y + 90); // the end of the towel
                if (hypot((x - 27) / 4, (y + 1) / 5) < 1) return hypot((x - 27) / 2, (y + 1) / 3) < 1 ? '#f0a0b0' : HIDE[2]; const c = muzzle(x, y); if (!c || y > 25) return hypot((x - 16) / 19, (y - 30) / 24) < 1 && y < 28 ? tone(HIDE, .4 + (x + 6) / 70, x + 90, y + 90) : null;
                if (hypot((x + 26 - (y + 1) * .6) / 1.5, (y + 1) / 2.6) < 1 || hypot((x + 17) / 1.2, y / 2) < 1) return HIDE[4]; // nostrils
                const smile = y - 15 + (x + 12) ** 2 * .012 - (x > 0 ? 1 : 0); if (mood && smile > -1 && smile < 5 - (x + 10) ** 2 * .03 && x < 4) return smile > 2.4 ? '#f08098' : HIDE[5]; if (!mood && abs(smile) < .7 && x > -32 && x < 5) return HIDE[4]; if (!mood && x > -24 && x < -20 && smile > 0 && smile < 3) return CLOTH[0]; // one tooth
                if (hypot((x - 7) / 4.6, (y - 9) / 3) < 1) return '#f0a0b0'; return tone(HIDE, .4 + c.nx * .1 + c.ny * .28 + (lump(x + 90, y + 90, 5) - .5) * .22, x + 90, y + 90);
            })));
            const foot = once(() => [0, 1].map(k => paint(30, 34, (x, y) => { const leg = y > -4 && y < 16 && abs(x + 5 + (y - 4) * .55) < 7, sole = hypot((x - 1) / 9.6, (y + 4) / 8.4) < 1; for (let i = 0; i < 4; i++) { const tx = -6.4 + i * 4.6, ty = -11.5 - [0, 1.8, 2, .4][i] - (k && i > 1 ? 1.4 : 0); if (hypot(x - tx, y - ty) < 2.7) return y < ty - .4 ? '#fbeccc' : HIDE[1]; } if (sole) return hypot((x - 1) / 5, (y + 3) / 4.4) < 1 ? '#f0b0bc' : tone(HIDE, .2 + (x + y + 12) / 60, x + 90, y + 90); return leg ? tone(HIDE, .4 + (x + 12) / 40, x + 90, y + 90) : null; })));
            const dial = once(() => [0, 1, 2].map(worn => paint(28, 28, (x, y) => {
                const r = hypot(x, y); if (r > 13.6) return null; if (r > 11) return tone(BRASS, .1 + (x + y + 20) / 44, x + 90, y + 90); const an = Math.atan2(x, -y); if (worn && abs(x + 5 - y * .4) < 3.4 && abs(y - 6) < 1.4) return '#ffb890';
                if (r > 7.4 && r < 10 && abs(an) < 2.2) return an > 1.35 ? '#f05858' : an > .5 ? '#f8b850' : '#78c0b0'; return tone(CLOTH, .05 + (x + y + 14) / 80, x + 90, y + 90);
            })));
            const spoon = once(() => paint(16, 40, (x, y) => y < 9 ? abs(x + sin(y * .1)) < 1.6 ? WOOD[x < 0 ? 0 : 1] : null : hypot(x / 7.4, (y - 11) / 7) < 1 ? y < 11 ? FOAM[y < 9 ? 0 : 1] : tone(WOOD, .1 + (x + 7) / 22 + (y - 11) / 14, x + 90, y + 90) : null));
            /* A short thick arm over the rim, holding the ladle: it is also good for scrubbing one's back. */
            const arm = (ctx, x0, y0, x1, y1, x2, y2) => { for (const [grow, ink, off] of [[2, DARK, 0], [0, HIDE[2], 0], [-4, HIDE[1], -1]]) { ctx.fillStyle = ink; for (let i = 0; i <= 22; i++) { const k = i / 22, j = 1 - k, w = round(11 - 2 * k) + grow; const ax = round(j * j * x0 + 2 * j * k * x1 + k * k * x2 - w / 2 + off), ay = round(j * j * y0 + 2 * j * k * y1 + k * k * y2 - w / 2 + off), c = w > 5 ? 2 : 1; ctx.fillRect(ax + c, ay, w - c * 2, w); ctx.fillRect(ax, ay + c, w, w - c * 2); } } };
            const bubble = (ctx, x, y, r) => { x = round(x); y = round(y); ctx.fillStyle = FOAM[2]; ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); ctx.fillStyle = FOAM[1]; if (r > 1) ctx.fillRect(x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 3); ctx.fillStyle = FOAM[0]; ctx.fillRect(x - r + 1, y - r + 1, max(1, r - 1), max(1, r - 1)); };
            const ladle = {id: 'ladle', tell: .8, length: 3.8, rest: .8, step(t, dt, api) {
                /* It pours while it swings. */
                if (api.every(t, dt, .2 - api.level * .015)) { const k = sin(t * 1.9); api.shoot(k * 44, 24, DOWN - k * .25, 44, FALL); }
                if (api.every(t, dt, 1.2)) api.shoot(0, 34, api.aim(0, 34), 64);
            }};
            const noodles = {id: 'noodles', tell: .8, length: 3.6, rest: .8, step(t, dt, api) {
                /* Each strand changes lanes with every shot: in one lane the same place would blink five times a second. */
                if (api.every(t, dt, .2)) for (const side of [-1, 1]) api.shoot(side * (Math.round(t * 5) & 1 ? 34 : 20), 20, DOWN + side * .42 * sin(t * 1.5), 60, SWAY);
            }};
            const simmer = {id: 'simmer', tell: .8, length: 4.2, rest: .8, step(t, dt, api) {
                /* Bubbles along the whole rim, but for one place that moves over. */
                if (api.every(t, dt, .95 - api.level * .06)) { const n = floor(t / .9), gap = 2 + abs((n * 2 + 1) % 8 - 4); for (let i = 0; i < 9; i++) if (abs(i - gap) > 1) api.shoot(-88 + i * 22 - (api.boss.x - 90), -4 + (i & 1) * 9, DOWN, 50, BIG); }
            }};
            const parts = [{id: 'stock', x: 0, y: -26, w: 52, h: 34, weak: true}, {id: 'pot', x: 0, y: 8, w: 84, h: 54}];
            BOSSES.k2a = {
                id: 'k2a', name: 'Grandmother’s Good Pot', line: 'Never lift the lid while it is thinking.', w: 104, h: 90, enter: 3, trick: true,
                hints: ['The needle on the pot moves when it is hit by something hot. Cold shots cool it down.', 'Keep firing until your own shots glow. Those push the needle toward the red.', 'Hit the pot with hot shots until the needle is in the red and the lid flies off. Shoot what looks out.'],
                move(t, phase, out) { out.x = 90 + (phase ? 32 : 22) * sin(t * .48); out.y = 75 + 4 * sin(t * .8); },
                phases: [{hp: 54, parts, attacks: [ladle, turns('spitting', 'oil', [[-34, -14], [34, -14]], .85), noodles]}, {hp: 64, parts, attacks: [simmer, turns('dumplings', 'dough', [[-30, 14], [30, 14], [0, 24]], 1.05, (n, api, x, y) => at(api, x, y)), ladle, turns('spitting', 'oil', [[-34, -14], [34, -14]], .7), noodles]}],
                start(api) { const b = api.boss; if (!b.phase) b.pot = {p: 0, open: 0, stuck: 0, jump: 0, up: 0, needle: 0}; Object.assign(b.pot, {p: 0, open: 0, stuck: 0}); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.pot; s.jump = max(0, s.jump - dt * 4); s.needle += (s.p - s.needle) * min(1, dt * 9); s.up = clamp(s.up + (s.open > 0 ? dt * .9 : b.ease > 0 ? -dt * .4 : -dt * .7)); // slowly: the lid, the towel and the dark below pass the same place one after the other, and must not flash by
                    if (b.entering) return;
                    if (s.open > 0) { rest(b); s.open -= dt; s.p = max(0, s.open / OPEN); if (api.every(s.open, -dt, 1.5 - api.level * .1)) for (const side of [-1, 1]) api.shoot(side * 34, -16, api.aim(side * 34, -16) + side * .1, 50); if (s.open <= 0) { s.p = 0; api.emit('fold', b.x, b.y - 20, 0); } } else { s.stuck += dt; s.p = max(0, s.p - dt * .012); }
                    b.parts[0].alive = s.open > 0;
                },
                hit(api, part, shot) {
                    const b = api.boss, s = b.pot; if (part.id === 'stock') return ''; if (s.open > 0) return 'pass'; if (s.up > 0) return 'deflect'; // not before the lid is down again
                    if (!(shot.hot > 1)) { s.p = max(0, s.p - .012); return 'deflect'; }
                    s.p += PER_HIT[api.level] * min(1, shot.weight / 2); s.jump = 1; s.stuck = max(0, s.stuck - 2); api.emit('pressure', shot.x, shot.y, s.p); if (s.p < 1) return 'hit';
                    s.open = OPEN + (api.level ? 0 : 1.5); s.stuck = 0; b.hurt = 1; api.clear(); api.g.own.puff(b.x, .1, s.open - .6); api.emit('lid', b.x, b.y - 30); api.emit('bossPart', b.x, b.y - 26, api.gain(1500), 'lid'); return 'hit';
                },
                stuck: b => b.pot.stuck, lure: (b, p) => p.id === 'stock' ? 90 : b.pot.open > 0 ? 0 : 70,
                draw(ctx, boss, t, calm) {
                    const s = boss.pot, {x, dying, attack: act} = boss, y = boss.y, worn = min(2, boss.phase), heat = s.p > .66 ? 2 : s.p > .3 ? 1 : 0, up = smooth(min(1, s.up + dying * 3)), slow = calm ? 0 : t, busy = act.state === 'fire' && !dying, swing = busy && act.id === 'ladle' ? sin(act.t * 1.9) : null;
                    const gone = max(0, (dying - .45) / .55); if (gone) { waver(ctx, stock()[1], x - 4, y - 33, 0, t, gone); waver(ctx, pot()[2][0](), x, y + 9, 0, t, gone); for (let i = 0; i < 16; i++) bubble(ctx, x - 44 + i * 6 + 5 * sin(i * 2 + gone * 6), y - 10 - (i * 7 % 23) - gone * (40 + i * 5 % 30), 2 + i % 3); return; } // the plug is out: nothing left but bubbles
                    /* The gas is on: small flames, never all the same. */
                    for (let i = 0; i < 7; i++) { const fx = round(x - 25 + i * 8 + (i * 5 % 3)), high = 3 + (i * 3 % 4) + round(s.p * 5) + (calm ? 0 : round(1.5 * sin(t * 8 + i * 2.3))); ctx.fillStyle = DARK; ctx.fillRect(fx - 3, round(y) + 43 - high, 6, high + 1); ctx.fillStyle = heat ? BRASS[1] : '#60b0e8'; ctx.fillRect(fx - 2, round(y) + 43 - high, 4, high); ctx.fillStyle = heat ? HOT[2] : '#3468b8'; ctx.fillRect(fx - 2, round(y) + 41, 4, 2); ctx.fillStyle = '#fffbe0'; ctx.fillRect(fx - 1, round(y) + 41 - floor(high / 2), 1, 2); }
                    put(ctx, foot()[calm ? 0 : floor(t * 1.7) % 4 === 0 ? 1 : 0], x + 47 + (calm ? 0 : round(sin(t * .9))), y - 25);
                    const hx = swing === null ? x - 52 + 2 * sin(slow * .8) : x + swing * 44, hy = swing === null ? y - 2 + 2 * sin(slow * 1.6) : y + 3 + abs(swing) * 6, ladle = () => { put(ctx, spoon(), hx, hy + 16); arm(ctx, x - 29, y - 21, swing === null ? x - 58 : x - 54 + swing * 20, y - 26, hx, hy + 1); };
                    if (up > .05) {
                        ladle();
                        ctx.fillStyle = DARK; ctx.fillRect(round(x) - 40, round(y) - 22, 80, 14); const rise = round(y - 2 - up * 31 + (calm ? 0 : sin(t * 2.1))), laugh = boss.hurt > .5 || dying > 0; put(ctx, stock()[laugh ? 1 : 0], x - 4, rise);
                        const ex = round(x) - 3, ey = rise + 1; ctx.fillStyle = HIDE[5]; if (laugh || !calm && t % 4.3 < .2) { for (let k = -4; k <= 4; k++) ctx.fillRect(ex + k, ey - round(3 - k * k * .18), 1, 2); } else { ctx.fillRect(ex - 5, ey - 4, 10, 7); ctx.fillStyle = WHITE; ctx.fillRect(ex - 4, ey - 1, 8, 3); ctx.fillStyle = HIDE[5]; ctx.fillRect(ex - 1 + round(look(boss, x) * 2.4), ey - 1, 3, 3); ctx.fillStyle = HIDE[2]; ctx.fillRect(ex - 5, ey - 4, 10, 2); } // it is not amused, but it is comfortable
                        for (let i = 0; i < 9; i++) bubble(ctx, x - 37 + i * 9.4, y - 17 - (i * 5 % 4) + (calm ? 0 : sin(t * 1.4 + i)), 2 + (i * 4 % 3 === 0 ? 2 : 0));
                    } else {
                        ctx.fillStyle = DARK; ctx.fillRect(round(x) - 40, round(y) - 29, 80, 12); // it is dark under the lid, and somebody is singing
                        const foam = floor(s.p * 9) + 2; for (let i = 0; i < foam; i++) bubble(ctx, x - 36 + (i * 37 % 74), y - 22 - (i % 3) + (calm ? 0 : sin(t * 2 + i)), 2 + (i % 3 && s.p > .3 ? 1 : 0) + (s.p > .7 ? 1 : 0));
                    }
                    put(ctx, pot()[worn][heat](), x, y + 9);
                    if (worn && !dying) { ctx.fillStyle = FOAM[1]; for (let k = 0; k < 9; k++) if (calm || (k + floor(t * 9)) % 4) ctx.fillRect(round(x + 34 + k * 1.6), round(y + 24 + k * k * .22), 2, 2); } // the cork does not quite fit
                    if (up <= .05) ladle();
                    if (up > .05) pixels.turned(ctx, lid()[worn ? 1 : 0], x + up * (calm ? 30 : 60) + dying * 220, y - 34 - up * (calm ? 10 : 4), up * (calm ? .6 : 1.5)); else put(ctx, lid()[worn ? 1 : 0], x, y - 33 - round((calm ? 0 : abs(sin(t * 3))) * s.p * 3) - round(s.jump));
                    if (up <= .05 && !dying) for (let i = 0; i < 3 + heat * 2; i++) { const k = (slow * (.5 + s.p) + i * .29) % 1; ctx.fillStyle = k < .5 ? '#f0f4f8' : '#a0a0b8'; ctx.fillRect(round(x + 24 + sin(k * 5 + i) * 4 + k * 6), round(y - 38 - k * (14 + s.p * 12)), k < .5 ? 3 : 2, 2); }
                    const gx = round(x + 11), gy = round(y + 11); put(ctx, dial()[worn], gx, gy); const a = -2.1 + 4.2 * clamp(s.needle) + (calm ? 0 : .05 * sin(t * 20)); for (let k = -2; k < 10; k++) { ctx.fillStyle = k < 0 ? BRASS[3] : DARK; ctx.fillRect(round(gx + sin(a) * k) - 1, round(gy - cos(a) * k) - 1, 2, 2); }
                    if (telling(boss)) gather(ctx, x, y + 32, boss.attack.p, t, '#ffd257', 24);
                }
            };
        }

        /* ---------- The Thirteenth Sign: the animal that was left off the chart, made of what the others had left over; drawn in shooter-boss-looks-2.js ---------- */
        {
            const HELD = [0, 0, 0, 5, 6.2, 8];
            const strips = {id: 'strips', tell: .8, length: 3.8, rest: .9, step(t, dt, api) {
                /* Paper chains, let down on both sides of a gap that wanders. */
                if (api.every(t, dt, .3)) { const c = 90 + 46 * sin(t * .8) - api.boss.x; for (let i = 1; i < 4; i++) for (const side of [-1, 1]) api.shoot(c + side * (18 + i * 17), 16, DOWN, 62); }
                if (api.every(t, dt, 1.3)) api.shoot(0, 30, api.aim(0, 30), 62);
            }};
            const snipping = {id: 'snipping', tell: .8, length: 3.8, rest: .9, step(t, dt, api) { if (api.every(t, dt, .62 - api.level * .05)) { const n = floor(t / .6); for (let i = -2; i <= 2; i++) api.shoot((n & 1 ? 1 : -1) * 34, 6, DOWN + i * .3 + .12 * sin(t * 2), 66); } }};
            const flutter = {id: 'flutter', tell: .8, length: 4, rest: .8, step(t, dt, api) { if (api.every(t, dt, .22)) { const n = floor(t / .22); api.shoot(-60 + (n * 47) % 120, 0, DOWN + .3 * sin(n), 46, SWAY); } }};
            const parts = [{id: 'plate', x: 0, y: 0, w: 52, h: 50, weak: true}];
            BOSSES.k2b = {
                id: 'k2b', name: 'The Thirteenth Sign', line: 'It was left off the chart, and it can count.', w: 118, h: 96, enter: 3, trick: true, fades: .6, // its pieces fall past each other, and in the light that flickered
                dim: b => { const s = b.sign; return s && !(s.open > 0) && s.flat > 1e-7 ? .62 * Math.max(0, Math.min(1, s.stuck * 9, (1.15 - s.stuck) * 3)) : 0; }, // and it hurries back to its way in the dark
                hints: ['Your shots slip between the paper. It loses a star now and then.', 'Fly from star to star. What comes alive runs straight at it.', 'Fly to three stars and back to the first. The animal pins it flat; then shoot it.'],
                move(t, phase, out) { out.x = 90 + (phase ? 30 : 24) * sin(t * .53); out.y = 71 + 7 * sin(t * 1.1); },
                phases: [{hp: 50, parts, attacks: [strips, turns('folding', 'glider', [[-32, 12], [32, 12]], .8), snipping]}, {hp: 60, parts, attacks: [turns('waning', 'phase', [[-34, 6], [34, 6], [0, 26]], .85, (n, api, x, y) => at(api, x, y, .5)), flutter, turns('folding', 'glider', [[-32, 12], [32, 12]], .65), strips, snipping]}],
                start(api) { const b = api.boss; if (!b.phase || !b.sign) b.sign = {open: 0, stuck: 0, shed: 0, flat: 0, rustle: 0}; Object.assign(b.sign, {open: 0, shed: .4}); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.sign; s.flat += ((s.open > 0 ? 1 : 0) - s.flat) * min(1, dt * 12); if (b.entering) return;
                    if (s.open > 0) { s.open -= dt; rest(b); if (s.open <= 0) { api.emit('fold', b.x, b.y, 0); s.shed = .5; } out.x = b.x; out.y = b.y; b.held = true; }
                    else { s.stuck += dt; if ((s.shed -= dt) < 0) { let n = 0; for (const k of api.g.chart.stars) if (k.on) n++; s.shed = 1.35; if (n < 6) api.g.own.drop(b.x + (n % 2 ? -1 : 1) * (14 + n * 7), b.y + 20); } }
                    s.rustle = max(0, s.rustle - dt * 3);
                },
                pinned(g, beast, emit, gain) { const s = g.boss.sign; if (g.boss.entering || g.boss.dying) return; s.open = HELD[beast.n] + (g.level ? 0 : 1.5); s.stuck = 0; g.boss.hurt = 1; for (const b of g.bullets) b.on = false; emit('pin', g.boss.x, g.boss.y); emit('bossPart', g.boss.x, g.boss.y, gain(1200), 'pin'); },
                hit(api, part, shot) { const s = api.boss.sign; if (s.open > 0) return ''; if (!s.rustle) { s.rustle = 1; api.emit('rustle', shot.x, shot.y); } return 'pass'; },
                stuck: b => b.sign.stuck, lure: b => b.sign.open > 0 ? 90 : 20
            };
        }

        /* ---------- The Main Attraction: two heads on one horseshoe, who have not been able to stand each other since they were hung up ---------- */
        {
            const PER_HIT = [.17, .13, .115, .105], HOLD = 6.2, RED = ['#ffd0b8', '#f8705c', '#c43848', '#701c3c', '#2c0c20'], BLUE = ['#d8f0ff', '#70b0f8', '#3c6cc8', '#243c80', '#0c1434'], IRON = ['#ffffff', '#c8d0e0', '#8088a8', '#484c70', '#1c1c34'];
            /* The horseshoe, red on one side and blue on the other, with bulbs along it. */
            const shoe = once(() => paint(104, 62, (x, y) => {
                const r = hypot(x, y - 12), ax = abs(x), into = y < 12 ? r > 27 && r < 46 : ax > 27 && ax < 46; if (!into || y > 30) return null; const list = x < 0 ? RED : BLUE, k = y < 12 ? (r - 27) / 19 : (ax - 27) / 19;
                if (y > 22) return tone(IRON, .1 + k * .6, x + 90, y + 90); const a = Math.atan2(y - 12, x) * 11 / PI, off = hypot((a - round(a)) * 9, (k - .5) * 19); if (y < 14 && off < 2.6) return off < 1.4 ? '#fff4c0' : '#e8a83c';
                return tone(list, .12 + abs(k - .35) * .9 + (y + 30) / 160, x + 90, y + 90);
            }));
            /* He laughs at everything. She has heard it. */
            const plus = once(() => paint(44, 46, (x, y) => {
                const r = hypot(x / 18, y / 20), hat = y < -13 && abs(x + 2) < 9 + (y > -16 ? 6 : 0) && y > -23; if (hat) return y > -16 && y < -14 ? RED[4] : tone(RED, .25 + (x + 10) / 30, x + 90, y + 90); if (r > 1) return null;
                if (y > 4 && abs(x) < 13 - (y - 4) * .5 && y < 15 - x * x * .02) return y < 7 ? '#fff8e8' : y > 11 ? '#f0788c' : RED[4]; if (hypot(x / 4, (y - 1) / 3.4) < 1) return RED[2]; if (abs(y - 4 + abs(abs(x) - 6) * .3) < 1.6 && abs(x) < 13) return '#542038'; if (hypot((abs(x) - 13) / 4, (y - 5) / 3) < 1) return '#ff9c90';
                return tone(['#fff0e0', '#ffc8a8', '#e8907c', '#a85060', '#54203c'], .05 + r * r * .4 + (x + y + 30) / 160, x + 90, y + 90);
            }));
            const minus = once(() => paint(44, 46, (x, y) => {
                const r = hypot(x / 18, y / 20), bun = hypot(x / 8, (y + 19) / 5), hair = y < -9 + x * x * .02; if (r > 1 && bun > 1) return null; if (bun < 1 || hair) return tone(BLUE, .2 + min(1, bun) * .3 + (x + 18) / 70, x + 90, y + 90);
                if (abs(y - 12 - x * x * .035) < 1.3 && abs(x) < 9) return BLUE[4]; if (abs(x) < 2 && y > -1 && y < 7) return '#8ca0c8'; if (hypot((x - 9) / 1.6, (y - 8) / 1.6) < 1) return BLUE[3];
                return tone(['#f8f8ff', '#ccd8f4', '#94a8d8', '#586ca4', '#24305c'], .05 + r * r * .4 + (y - x + 30) / 160, x + 90, y + 90);
            }));
            const quarrel = {id: 'quarrel', tell: .8, length: 4, rest: .8, step(t, dt, api) {
                /* They take turns, and each only ever says one thing. */
                if (api.every(t, dt, .3 - api.level * .02)) { const n = floor(t / .3), side = n % 4 < 2 ? -1 : 1; for (const a of [-.22, .22]) api.shoot(side * 32, 34, at(api, side * 32, 34) + a, 66, {hue: side < 0 ? 0 : 1}); }
            }};
            const bunting = {id: 'bunting', tell: .8, length: 4.2, rest: .8, step(t, dt, api) {
                /* A row with a gap that wanders; the poles change along it. */
                if (api.every(t, dt, 1.05 - api.level * .06)) { const n = floor(t + .5), gap = 2 + (n * 3 + 1) % 5; for (let i = 0; i < 9; i++) if (i !== gap && i !== gap + 1) api.shoot(-82 + i * 20.5 - (api.boss.x - 90), 4 + abs(i - 4) * -3, DOWN, 54, {hue: (i + n) & 1}); }
            }};
            const crossing = {id: 'crossing', tell: .8, length: 4, rest: .8, step(t, dt, api) { if (api.every(t, dt, .24)) for (const side of [-1, 1]) api.shoot(side * 32, 34, DOWN - side * (.35 + .4 * sin(t * 1.3)), 58, {hue: side < 0 ? 0 : 1}); }};
            const parts = [{id: 'both', x: 0, y: 26, w: 60, h: 42, weak: true}, {id: 'plus', x: -33, y: 24, w: 38, h: 40}, {id: 'minus', x: 33, y: 24, w: 38, h: 40}, {id: 'iron', x: 0, y: -22, w: 88, h: 34}];
            BOSSES.k2c = {
                id: 'k2c', name: 'The Main Attraction', line: 'They have not spoken since the opening.', w: 112, h: 92, enter: 3, trick: true,
                hints: ['Your own shots only ring on them. What they throw at each other does not.', 'Let their bullets come close, then change color. What you throw back pushes the two together.', 'Wait until bullets of the other color cling to you, then change color. When the heads clap together, shoot.'],
                move(t, phase, out) { out.x = 90 + (phase ? 26 : 18) * sin(t * .5); out.y = 62 + 5 * sin(t * .9); },
                phases: [{hp: 52, parts, attacks: [quarrel, turns('dancing', 'waltz', [[-33, 36], [33, 36]], .95), bunting]}, {hp: 62, parts, attacks: [turns('wheels', 'wheel', [[-33, 36], [33, 36]], 1.3), crossing, turns('loadstones', 'lode', [[0, 20], [-33, 36], [33, 36]], 1.15, (n, api, x, y) => at(api, x, y, .5)), quarrel, turns('dancing', 'waltz', [[-33, 36], [33, 36]], .8), bunting]}],
                start(api) { const b = api.boss; if (!b.pair) b.pair = {p: 0, near: 0, open: 0, stuck: 0, shy: 0}; Object.assign(b.pair, {p: 0, open: 0, stuck: 0}); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.pair, [both, left, right] = b.parts; s.near += ((s.open > 0 ? 1.45 : s.p) - s.near) * min(1, dt * (s.open > 0 ? 14 : 5)); s.shy = max(0, s.shy - dt * 3); if (b.entering) return;
                    if (s.open > 0) { s.open -= dt; rest(b); out.x = b.x; out.y = b.y; b.held = true; if (s.open <= 0) { s.p = 0; api.emit('partners', b.x, b.y + 20); for (const side of [-1, 1]) for (let i = 0; i < 4; i++) api.shoot(side * 24, 30, DOWN - side * i * .3, 56, {hue: side < 0 ? 0 : 1}); } } else { s.stuck += dt; s.p = max(0, s.p - dt * .008); }
                    both.alive = s.open > 0; left.alive = right.alive = s.open <= 0;
                },
                hit(api, part, shot) {
                    const b = api.boss, s = b.pair; if (part.id === 'both') return ''; if (s.open > 0) return part.id === 'iron' ? 'deflect' : 'pass'; if (!(shot.hot > 1)) { s.shy = 1; return 'deflect'; }
                    s.p += PER_HIT[api.level] * (shot.hot > 3 ? 2 : 1); s.stuck = max(0, s.stuck - 4); api.emit('clang', shot.x, shot.y); if (s.p < 1) return 'hit';
                    s.open = HOLD + (api.level ? 0 : 1.5); s.p = 1; s.stuck = 0; b.hurt = 1; api.clear(); api.emit('dazed', b.x, b.y + 26); api.emit('bossPart', b.x, b.y + 26, api.gain(1500), 'pair'); return 'hit';
                },
                stuck: b => b.pair.stuck, lure: (b, p) => p.id === 'both' ? 90 : b.pair.open > 0 ? 0 : 36,
                draw(ctx, boss, t, calm) {
                    const s = boss.pair, {x, dying} = boss, y = boss.y, away = 33 - 14 * min(1.45, s.near), dizzy = s.open > 0;
                    if (dying) { waver(ctx, shoe(), x, y - 14 - dying * 20, dying * 18, t, dying); waver(ctx, plus(), x - 20 - dying * 30, y + 26 + dying * 30, dying * 12, t + 1, dying); waver(ctx, minus(), x + 20 + dying * 30, y + 26 + dying * 30, dying * 12, t + 2, dying); return; }
                    put(ctx, shoe(), x, y - 14);
                    for (const side of [-1, 1]) { // the springs they hang on
                        const hx = x + side * away, hy = y + 24 + (calm ? 0 : sin(t * 2.6 + side) * 2 * (dizzy ? 0 : 1)); for (let k = 0; k <= 6; k++) { const f = k / 6, sx = round(x + side * (37 + (away - 37) * f)) + (k & 1 ? 3 : -3), sy = round(y + 12 + (hy - y - 26) * f); ctx.fillStyle = DARK; ctx.fillRect(sx - 4, sy - 1, 8, 3); ctx.fillStyle = '#c8d0e0'; ctx.fillRect(sx - 3, sy, 6, 1); }
                        const shiver = calm ? 0 : round(sin(t * 40) * s.shy); put(ctx, side < 0 ? plus() : minus(), hx + shiver, hy);
                        /* They look away from one another, until they cannot. */
                        const turned = dizzy ? -side * .9 : side * .8; for (const e of [-1, 1]) { const ex = hx + e * 7 + shiver, ey = hy - 5; if (dizzy) { ctx.fillStyle = WHITE; ctx.fillRect(round(ex) - 3, round(ey) - 3, 7, 7); ctx.fillStyle = DARK; const n = calm ? 0 : floor(t * 6) % 4; ctx.fillRect(round(ex) - 2 + (n === 1 || n === 2 ? 3 : 0), round(ey) - 2 + (n > 1 ? 3 : 0), 2, 2); ctx.fillRect(round(ex), round(ey), 1, 1); } else eye(ctx, ex, ey, 4, side < 0 ? 5 : 3.4, 1, turned, .2, '#fffaf0', side < 0 ? '#a83c48' : '#3c64b0', DARK, side < 0 ? '#e8907c' : '#94a8d8'); }
                    }
                    if (dizzy && !calm) for (let i = 0; i < 5; i++) { const a = t * 2.4 + i / 5 * TAU; ctx.fillStyle = i & 1 ? '#ff8c84' : '#84b8ff'; ctx.fillRect(round(x + cos(a) * 34) - 1, round(y + 2 + sin(a) * 6) - 1, 3, 3); }
                    if (telling(boss)) gather(ctx, x, y + 46, boss.attack.p, t, '#ffd257', 24);
                }
            };
        }
        return BOSSES;
    }
    return {bosses};
});

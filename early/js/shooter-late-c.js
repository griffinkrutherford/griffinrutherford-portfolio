/*
 * The sections and the small bosses of the last six of the later worlds: the houses, the garden of bells, the chores, the dressing room,
 * the ballroom and the second showing. Built like shooter-late-a.js, with its tools.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-late-a.js'), require('./shooter-brush.js')); else root.ShooterLateC = make(root.ShooterLong, root.ShooterLateA, root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (Long, late, brush) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, sqrt, PI, atan2} = Math, TAU = PI * 2, DOWN = PI / 2, {E, B, P, L, S, R, O, cut, both} = brush;

    const NAMES = {level: 'On the Level', hourglass: 'Any Minute Now', sofa: 'Moving Day', skep: 'Hum Along', goat: 'Groundskeeping', tortoise: 'Mobile Home', mop: 'Bucket List', lights: 'Since December', ironing: 'Still Creased', strip: 'Four Poses', slides: 'Slide Night', screen: 'Almost Ready', taps: 'Two Left Feet', tandem: 'Two Directions', royal: 'The Royal We', clapper: 'Take Two', gramophone: 'Broken Record', hats: 'Hat Check'};

    const parts = tools => { const {row, enter, steps} = late.words(tools); return {
        /* Model Homes. */
        'k3c-1': [OWN, {full: 95, hell: ['curtain'], dives: 1.1, fire: 0.8, grid: ['h..kk..h', 'wwwccwww', 'gg.ss.gg'], entries: enter('fall topple')},
            {mini: 'level', rules: {}},
            {full: 95, hell: ['fan'], speed: 54, fire: 0.63, waves: row('0 drifter topple 7 .3, 4 wing cross 7 .26, 8 splitter ~topple 5 .42, 11.5 heavy slide 2 .9, 14 drifter weave 7 .3, 17.5 wing ~cross 7 .26, 21 rock 4 .5 130-50-110-70, 23.5 drifter ~topple 7 .3, 27 heavy ~cross 2 .9, 29.5 wing slide 8 .24')},
            {save: true, full: 95, hell: ['ring'], dives: 1.2, fire: 0.5, grid: ['..khhk..', 'wwwccwww', 'sg.gg.gs', '.gg..gg.'], entries: enter('topple side coil')}],
        'k3c-2': [OWN, {mini: 'hourglass', rules: {}},
            {speed: 58, fire: 0.7, waves: row('0 drifter topple 7 .3, 3.5 wing slide 8 .24, 7 splitter ~topple 5 .4, 10 heavy cross 2 .9, 12.5 wing ~slide 8 .24, 15 drifter ~topple 7 .3')}],
        'k3c-3': [OWN, {mini: 'sofa', rules: {}}, steps('topple rose eight+')],
        /* The Garden of Bells. */
        'k4a-1': [{fire: 1.35}, {full: 90, hell: ['ring'], dives: 1.1, fire: 0.5, grid: ['..hkkh..', 'wwwccwww', 'gs.gg.sg'], entries: enter('aisle swoop')},
            {mini: 'skep', rules: {}},
            {full: 90, hell: ['ring'], speed: 50, fire: 0.7, waves: row('0 wing nave 6 .34, 5 drifter weave 7 .3, 9 heavy cross 2 .9, 11.5 splitter ~nave 5 .42, 15.5 drifter ~weave 7 .3, 18.5 wing slide 7 .28')},
            {save: true, full: 90, hell: ['fan', 'flower'], dives: 1.2, fire: 0.5, grid: ['.k.hh.k.', 'wwwccwww', 'g.gwwg.g', 'sg....gs'], entries: enter('aisle side orbit')}],
        'k4a-2': [OWN, {mini: 'goat', rules: {}},
            {full: 90, hell: ['fan'], dives: 1.1, fire: 0.5, rules: {bloom: true}, grid: ['h..kk..h', '.wwccww.', 'gg.gg.gg', '.s.gg.s.'], entries: enter('fall aisle coil')}],
        'k4a-3': [OWN, {mini: 'tortoise', rules: {}}, steps('aisle halo+ ~aisle'), steps('petals rose aisle')],
        /* Chores. */
        'k4d-1': [OWN, {mini: 'mop', rules: {}},
            {full: 90, hell: ['fan'], speed: 50, fire: 0.54, waves: row('0 drifter creep 6 .36, 5 wing cross 7 .28, 9 heavy weave 2 1, 12 splitter ~creep 5 .44, 16 drifter ~cross 7 .3')},
            {save: true, full: 90, hell: ['ring'], dives: 1.2, fire: 0.63, grid: ['k..hh..k', 'wwwccwww', '.gsggsg.', 'g..gg..g'], entries: enter('creep side swoop')}],
        'k4d-2': [OWN, {mini: 'lights', rules: {}},
            {full: 90, hell: ['ring'], dives: 1.2, fire: 0.5, rules: {lamp: {}}, grid: ['.hk..kh.', 'wwgccgww'], entries: enter('coil creep fall')}],
        'k4d-3': [OWN, {mini: 'ironing', rules: {}}, steps('petals ~creep halo', 7.4, .42), steps('rose coil', 7.4, .42)],
        /* The Dressing Room. */
        '11-1': [OWN, {mini: 'strip', rules: {}},
            {hell: ['fan'], speed: 70, fire: 0.8, waves: row('0 wing linger 8 .24, 4 drifter weave 8 .28, 8 splitter ~linger 6 .38, 12 heavy cross 3 .7, 15 wing ~slide 8 .22, 18 drifter plunge 8 .28')},
            {save: true, hell: ['ring', 'curtain'], dives: 1.6, fire: 0.9, grid: ['k.h..h.k', 'wwwccwww', 'gsggggsg', '.g.gg.g.'], entries: enter('dive snake side')}],
        '11-2': [OWN, {mini: 'slides', rules: {}},
            {hell: ['flower'], dives: 1.6, fire: 0.9, grid: ['..hkkh..', 'wwwwwwww', 'gg.cc.gg', 'gs.gg.sg'], entries: enter('snake orbit dive')}],
        '11-3': [OWN, {mini: 'screen', rules: {}}, steps('linger petals+ spiral'), steps('drop+ ~linger rose')],
        /* The Kaleidoscope Ball. */
        '12-1': [OWN, {hell: ['fan'], dives: 1, fire: 0.7, grid: ['..hkkh..', 'wwwccwww', 'gg.ss.gg'], entries: enter('hook fold')},
            {mini: 'taps', rules: {}},
            {hell: ['fan'], speed: 76, fire: 0.7, waves: row('0 drifter fold 7 .28, 3.5 wing hook 7 .24, 7 splitter ~fold 5 .4, 10.5 heavy cross 2 .8, 13 wing ~hook 7 .24, 16.5 drifter weave 7 .28, 20 heavy ~slide 2 .8, 22.5 wing fold 8 .22, 26 splitter ~weave 5 .4')},
            {save: true, hell: ['ring'], dives: 1.1, fire: 0.7, grid: ['.kc..ck.', 'wwhwwhww', 'gg.gg.gg', '.sg..gs.'], entries: enter('fold coil hook')}],
        '12-2': [OWN, {mini: 'tandem', rules: {}},
            {hell: ['fan'], dives: 1, fire: 0.6, grid: ['.k.cc.k.', 'ww.ww.ww', 'gg.ss.gg'], entries: enter('hook fold', 7, .3)},
            {hell: ['flower'], dives: 1.1, fire: 0.7, grid: ['h.kcck.h', 'wwwwwwww', 'gsg..gsg', '.g.gg.g.'], entries: enter('swoop fold coil')}],
        '12-3': [OWN, {mini: 'royal', rules: {}}, steps('fold+ rose+ halo+'), steps('petals+ ~fold+ eight+')],
        /* The TV world. */
        '13-1': [OWN, {mini: 'clapper', rules: {}},
            {hell: ['fan'], speed: 62, fire: 0.8, waves: row('0 wing arrive 8 .24, 4 drifter weave 7 .3, 8 splitter ~arrive 5 .42, 11.5 heavy cross 3 .7, 14.5 wing ~weave 8 .24, 18 rock 4 .5 50-130-70-110')},
            {save: true, hell: ['ring', 'flower'], dives: 1.3, fire: 0.8, grid: ['.k.hh.k.', 'wwwccwww', 'gg.ss.gg', '..gggg..'], entries: enter('spiral hook coil')}],
        '13-2': [OWN, {mini: 'gramophone', rules: {}},
            {hell: ['ring'], dives: 1.3, fire: 0.8, grid: ['h..kk..h', 'wwgccgww', 'g.gssg.g', '.gg..gg.'], entries: enter('hook spiral side')}],
        '13-3': [OWN, {mini: 'hats', rules: {}}, steps('arrive rose spiral+'), steps('halo ~arrive petals')],
    }; };

    function bosses(tools) {
        const {once, own, put, clamp, smooth, DARK, WHITE} = tools, {CREAM, RED, BLUE, TEAL, GREEN, GOLD, PINK, VIOLET, STEEL, BROWN, INK} = late.RAMPS;
        const {made, pic, boss, fan, ring, past, peep, spark, line, cord, turned, sized, settled, until, within, BIG} = late.kit(tools, NAMES);
        const third = b => b.hp < b.maxHp * .34 ? 2 : b.hp < b.maxHp * .67 ? 1 : 0;

        /* ---------- Model Homes ---------- */

        /* It has never been level itself. The bubble is always at the top, and the top is always somewhere else. */
        own('level');
        const TIP = 3.2, slope = t => .5 * sin(t * TAU / TIP), bubble = t => -26 * clamp(slope(t) * 2.4, -1, 1);
        const ruler = once(() => pic(136, 32, [B(0, 0, 128, 24, 3), GOLD, {tex: (x, y) => abs(y + 9) < .8 ? .25 : 0}], [B(0, 0, 72, 13, 6), GREEN, {v: .1, tex: x => abs(abs(x) - 11) < .8 ? INK[2] : 0}], [E(-51, 0, 7, 7), INK], [E(51, 0, 7, 7), INK], [E(-51, 0, 4, 4), GREEN], [E(51, 0, 4, 4), GREEN], [B(-51, 0, 1, 8), INK], [B(51, 0, 8, 1), INK]));
        boss('level', 56, [{id: 'bubble', x: 0, y: 0, w: 24, h: 22, weak: true}], [...GOLD, ...GREEN, ...INK], {
            w: 132, h: 76, gift: 'halo', signs: {slip: b => { const s = floor(b.t / (TIP / 2)) & 1 ? -1 : 1; return [until(b.t, TIP / 2, TIP / 4), s * 54, 30]; }, pop: b => [until(b.t, TIP, .1), 0, 12]}, move(t, phase, out) { out.x = 90 + 18 * sin(t * .5); out.y = 68 + 5 * sin(t * 1.1); },
            steer(api, phase, out, dt) { const b = api.boss, a = slope(b.t), s = floor(b.t / (TIP / 2)) & 1 ? -1 : 1, u = bubble(b.t); b.parts[0].x = u * cos(a); b.parts[0].y = u * sin(a); if (settled(b)) return; if (past(b.t, dt, TIP / 2, TIP / 4)) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(s * (54 - i * 4), 28 - i * 2, DOWN + s * (.25 - i * .13), 50 + i * 4, {accel: 8}); if (past(b.t, dt, TIP, .1)) fan(api, 0, 10, DOWN, 4 + api.level, .3, 46, {wobble: .5}); },
            draw(ctx, b, t) { const {x, y} = b, a = slope(b.t), u = bubble(b.t), c = cos(round(a / TAU * 16) / 16 * TAU), s = sin(round(a / TAU * 16) / 16 * TAU); turned(ctx, ruler(), x, y, a < 0 ? a + TAU : a); const px = round(x + u * c), py = round(y + u * s); ctx.fillStyle = GREEN[4]; ctx.fillRect(px - 7, py - 3, 14, 7); ctx.fillRect(px - 5, py - 5, 10, 11); ctx.fillStyle = GREEN[0]; ctx.fillRect(px - 6, py - 2, 12, 5); ctx.fillRect(px - 4, py - 4, 8, 9); ctx.fillStyle = WHITE; ctx.fillRect(px - 4, py - 3, 3, 2); spark(ctx, b, px, py + 3, 8); }
        });

        /* It turns over a new leaf every few seconds. It is always the same leaf. */
        own('hourglass');
        const TURNOVER = 5, spin = t => { const k = t % TURNOVER; return k > 3.8 ? smooth((k - 3.8) / 1) * PI : 0; };
        const glass = once(() => [0, 1, 2].map(n => pic(70, 104, [B(-26, 0, 4, 84, 1), BROWN], [B(26, 0, 4, 84, 1), BROWN], [L([0, -26, 17], [0, -4, 3], [0, 4, 3], [0, 26, 17]), BLUE, {v: .1, tex: (x, y) => { const lo = 38 - n * 9; if (y > lo - (14 - abs(x)) * .5 && y > 6) return GOLD[1]; if (y < -8 && y > -34 + n * 9 + (14 - abs(x)) * .2) return GOLD[1]; if (abs(x) < 1 && y > -9) return GOLD[1]; return x < -7 && x > -11 ? .2 : -.06; }}], [B(0, -44, 62, 8, 3), BROWN], [B(0, 44, 62, 8, 3), BROWN], [B(0, -44, 40, 2), GOLD], [B(0, 44, 40, 2), GOLD])));
        boss('hourglass', 82, [{id: 'glass', x: 0, y: 0, w: 40, h: 74, weak: true, open: t => t % TURNOVER < 3.8}], [...BROWN, ...GOLD, ...BLUE], {
            w: 72, h: 106, bored: 20, gift: 'slow', signs: {sand: b => [within(b.t, TURNOVER, .8, 2.8), 0, 50], turnover: b => [until(b.t, TURNOVER, 4.8), -40, 0, 40, 0]}, move(t, phase, out) { out.x = 90 + 42 * sin(t * .45); out.y = 72; },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % TURNOVER; if (settled(b)) return; if (k > .8 && k < 3 && api.every(k - .8, dt, .22 - api.level * .02)) { b.sand = (b.sand || 0) + 1; for (let i = 0; i < 1 + (api.level > 1); i++) api.shoot(0, 48, DOWN + .75 * sin(b.sand * 2.4 + i), 40 + (b.sand % 4) * 7, {accel: 10}); } if (past(b.t, dt, TURNOVER, 4.8)) for (const s of [-1, 1]) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(s * 40, 0, DOWN - s * (i * .2 - .1), 60 - i * 2); },
            draw(ctx, b, t) { const {x, y} = b, k = min(3.8, b.t % TURNOVER) / 3.8, n = clamp(floor(k * 3), 0, 2), a = spin(b.t); if (a) turned(ctx, glass()[2], x, y, a); else put(ctx, glass()[n], x, y); if (!a) { peep(ctx, x - 6, y - 25, 0, .3, 2); peep(ctx, x + 6, y - 25, 0, .3, 2); } spark(ctx, b, x, y + 18, 12); }
        });

        /* One of them says left. The other one says left too, but from the other side. */
        own('sofa');
        const PIVOT = 3.6, high = t => 11 * sin(t * TAU / PIVOT);
        const sofa = once(() => [-1, 0, 1].map(k => { const f = (x, y) => y + x * k * .16; return pic(120, 70, [P(-34, f(-34, -22), 34, f(34, -22), 38, f(38, 6), -38, f(-38, 6)), PINK, {tex: (x, y) => hypot((x + 70) % 17 - 8, y - x * k * .16 + 10) < 1.3 ? -.4 : 0}], [P(-32, f(-32, 0), -1, f(-1, 0), -1, f(-1, 10), -32, f(-32, 10)), PINK, {v: .12}], [P(1, f(1, 0), 32, f(32, 0), 32, f(32, 10), 1, f(1, 10)), PINK, {v: .12}], [P(-40, f(-40, 9), 40, f(40, 9), 39, f(39, 18), -39, f(-39, 18)), PINK, {v: -.08}], [L([-39, f(-39, -6), 6], [-39, f(-39, 13), 6]), PINK, {v: .05}], [L([39, f(39, -6), 6], [39, f(39, 13), 6]), PINK, {v: .05}], [B(-32, f(-32, 21), 4, 6), BROWN], [B(32, f(32, 21), 4, 6), BROWN], [P(10, f(10, -9), 24, f(24, -12), 27, f(27, 0), 12, f(12, 2)), GOLD]); }));
        const mover = once(() => [1, -1].map(s => pic(40, 66, [B(-5, 23, 7, 16, 2), INK], [B(5, 23, 7, 16, 2), INK], [B(s * -4, 31, 11, 4, 1), BROWN], [B(s * 7, 31, 11, 4, 1), BROWN], [P(-10, -8, 10, -8, 12, 17, -12, 17), s > 0 ? BLUE : GREEN, {tex: x => abs(abs(x) - 5) < 1 ? -.24 : 0}], [E(s * 1, -17, 8, 8), CREAM, {v: -.04}], [P(-9, -18, -8, -26, 8, -26, 9, -18), s > 0 ? RED : GOLD], [B(s * 9, -19, 10, 2.4, 1), s > 0 ? RED : GOLD], [E(s * 8, -14, 2.4, 2), CREAM], [L([s * 2, -4, 3], [s * 14, 4, 2.6]), s > 0 ? BLUE : GREEN])));
        boss('sofa', 59, [{id: 'sofa', x: 0, y: -4, w: 72, h: 34, weak: true}], [...PINK, ...BLUE, ...GREEN, ...BROWN], {
            w: 148, h: 80, bored: 20, gift: 'prism', signs: {left: b => [until(b.t, PIVOT, PIVOT * .25), 46, 34], right: b => [until(b.t, PIVOT, PIVOT * .75), -46, 34], pivot: (b, level) => level ? [until(b.t, PIVOT, PIVOT * .5), 0, 18] : null}, move(t, phase, out) { out.x = 90 + 14 * sin(t * .9); out.y = 66 + 3 * abs(sin(t * 3)); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; for (const [k, s] of [[.25, 1], [.75, -1]]) if (past(b.t, dt, PIVOT, PIVOT * k)) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(s * (46 - i * 7), 32 - i, DOWN + s * .1, 44 + i * 6); if (api.level && past(b.t, dt, PIVOT, PIVOT * .5)) fan(api, 0, 18, api.aim(0, 18), 2 + api.level, .3, 62); },
            draw(ctx, b, t) { const {x, y} = b, h = high(b.t), k = h / 11, step = round(sin(t * 8)); put(ctx, mover()[0], x - 53, y + 8 - h * .5 + step); put(ctx, mover()[1], x + 53, y + 8 + h * .5 - step); put(ctx, sofa()[clamp(round(k), -1, 1) + 1], x, y - 4); peep(ctx, x - 49, y - 9 - h * .5 + step, .6, 0, 2); peep(ctx, x + 49, y - 9 + h * .5 - step, -.6, 0, 2); spark(ctx, b, x, y + 4, 14); }
        });

        /* ---------- The Garden of Bells ---------- */

        /* It hums because it is happy. The bees are why it is happy. */
        own('skep');
        const HUM = 4.4;
        const skep = once(() => pic(64, 74, [L([-3, -32, 2], [0, -35, 3], [3, -32, 2]), STEEL], [L([0, -22, 9], [0, -10, 19], [0, 6, 23], [0, 12, 23]), GOLD, {tex: (x, y) => { const u = (y + x * x * .008 + 80) % 7; return u < 1.2 ? -.3 : 0; }}], [E(0, 15, 8, 8), INK], [B(0, 24, 20, 3, 1), BROWN], [E(-14, 27, 5, 4), PINK], [E(15, 27, 4, 4), VIOLET], [E(-9, 30, 4, 3), GREEN], [E(9, 30, 5, 3), GREEN], [E(0, 31, 5, 4), RED]));
        const beeAt = (t, i) => { const a = t * 1.5 + i * TAU / 6; return [cos(a) * 42, 4 + sin(a) * 17 + 3 * sin(t * 5 + i), sin(a)]; };
        const bee = (ctx, x, y, t) => { x = round(x); y = round(y); ctx.fillStyle = DARK; ctx.fillRect(x - 5, y - 3, 10, 7); ctx.fillStyle = GOLD[1]; ctx.fillRect(x - 4, y - 2, 8, 5); ctx.fillStyle = INK[3]; ctx.fillRect(x - 2, y - 2, 2, 5); ctx.fillRect(x + 2, y - 2, 1, 5); ctx.fillStyle = STEEL[0]; if (sin(t * 11) > 0) ctx.fillRect(x - 2, y - 6, 4, 3); else ctx.fillRect(x - 4, y - 5, 8, 2); };
        boss('skep', 98, [{id: 'skep', x: 0, y: 4, w: 44, h: 46, weak: true}], [...GOLD, ...PINK, ...GREEN], {
            w: 96, h: 76, gift: 'bloom', signs: {hum: b => [within(b.t, HUM, .8, 2.8), 0, 16], sting: b => { const [x, y] = beeAt(b.t, 0); return [until(b.t, HUM, 3.7), x, y]; }}, move(t, phase, out) { const a = .36 * sin(t * .8); out.x = 90 + 92 * sin(a); out.y = -24 + 96 * cos(a); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % HUM; if (settled(b)) return; if (k > .8 && k < 3 && api.every(k - .8, dt, .4 - api.level * .04)) { b.hum = (b.hum || 0) + 1; fan(api, 0, 18, DOWN + .5 * sin(b.hum * 1.1), 2 + api.level, .5, 44, {wobble: .5}); } if (past(b.t, dt, HUM, 3.7)) for (let i = 0; i < 6; i++) { const [x, y] = beeAt(b.t, i), a = api.aim(x, y); fan(api, x, y, a, api.level > 1 ? 2 : 1, .4, 62 + (i & 1) * 12); } },
            draw(ctx, b, t) { const {x, y} = b; for (const s of [-1, 1]) for (let i = 1; i < 18; i++) { const k = i / 18, px = x + s * 3 + (90 + s * 10 - x) * k, py = y - 34 + (-8 - y + 34) * k; if (py < 0) break; ctx.fillStyle = i & 1 ? GOLD[2] : GOLD[3]; ctx.fillRect(round(px), round(py), 2, 3); } for (let i = 0; i < 6; i++) { const [bx, by, z] = beeAt(b.t, i); if (z < 0) bee(ctx, x + bx, y + by, t + i); } put(ctx, skep(), x, y); for (let i = 0; i < 6; i++) { const [bx, by, z] = beeAt(b.t, i); if (z >= 0) bee(ctx, x + bx, y + by, t + i); } spark(ctx, b, x, y - 4, 12); }
        });

        /* The grass has never been shorter. Neither have the hedges, the roses or the garden chair. */
        own('goat');
        const BUTT = 4.2, charge = t => { const k = t % BUTT; return k > 2.4 && k < 3.1 ? sin((k - 2.4) / .7 * PI) : 0; };
        const goat = once(() => [0, 1].map(o => { const q = o ? 9 : 0; return pic(108, 86, [L([-12, 14, 2.6], [-14, 34, 2.2]), CREAM, {v: -.1}], [L([18, 14, 2.6], [22, 34, 2.2]), CREAM, {v: -.1}], [L([28, -4, 2], [35, -13, 2.6]), CREAM], [L([-14, 6, 12], [20, 5, 13]), CREAM, {tex: (x, y) => y > 12 && round(x) % 5 < 2 ? -.2 : hypot(x - 14, y - 1) < 8 ? BROWN[1] : 0}], [L([-6, 16, 2.8], [-7, 36, 2.2]), CREAM], [L([25, 14, 2.8], [28, 36, 2.2]), CREAM], [L([-20, 0, 7], [-27, -14 + q, 6]), CREAM], [L([-27, -19 + q, 6.6], [-40, -11 + q, 4.4]), CREAM, {v: .06}], [P(-40, -7 + q, -33, -7 + q, -36, 4 + q), CREAM], [L([-21, -17 + q, 2.4], [-13, -12 + q, 2]), CREAM], [L([-25, -26 + q, 2.4], [-18, -33 + q, 2], [-10, -31 + q, 1.2]), STEEL], [E(-29, -25 + q, 14, 3.4, .1), GOLD, {tex: x => (x + 60) % 4 < 1 ? -.2 : 0}], [P(-37, -27 + q, -34, -36 + q, -24, -35 + q, -21, -26 + q), GOLD, {tex: (x, y) => y > -30 + q ? RED[1] : 0}], [L([-43, -8 + q, .8], [-51, -10 + q, .8]), GREEN], [E(-52, -11 + q, 3, 3), PINK]); }));
        boss('goat', 98, [{id: 'body', x: 4, y: 6, w: 52, h: 32, weak: true}], [...CREAM, ...GOLD, ...BROWN, ...GREEN], {
            w: 108, h: 86, gift: 'echo', signs: {chew: b => [within(b.t, BUTT, .7, 1.7), -44, -2], butt: b => [until(b.t, BUTT, 2.75), -44, 8]}, move(t, phase, out) { out.x = 98 + 34 * sin(t * .5) - 20 * charge(t); out.y = 68 + 14 * charge(t); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % BUTT; if (settled(b)) return; if (k > .7 && k < 1.8 && api.every(k - .7, dt, .36 - api.level * .04)) { b.chew = (b.chew || 0) + 1; fan(api, -42, 0, DOWN - .5 + (b.chew % 4) * .28, 2 + api.level, .24, 50); } if (past(b.t, dt, BUTT, 2.75)) { for (let i = 0; i < 9 + api.level * 3; i++) api.shoot(-42, 10, .15 + i / (8 + api.level * 3) * (PI - .3), 60 - (i % 2) * 12); } },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % BUTT, low = k > 1.9 && k < 3.1 ? 1 : 0; put(ctx, goat()[low], x, y); peep(ctx, x - 30, y - 18 + low * 9, -.5, low ? .5 : 0, 2); if (!low) { ctx.fillStyle = DARK; ctx.fillRect(round(x) - 42, round(y) - 9 + (sin(t * 9) > 0 ? 1 : 0), 6, 1); } spark(ctx, b, x + 8, y + 10, 14); }
        });

        /* The congregation has asked it to hurry. It has taken that under advisement. */
        own('tortoise');
        const TOLL = 3.4, tucks = t => { const k = t % (TOLL * 2); return k > 4.4 && k < 6; };
        const tortoise = once(() => pic(112, 88, [E(-27, 30, 9, 7), GREEN], [E(27, 30, 9, 7), GREEN], [P(36, 22, 48, 28, 36, 28), GREEN], [L([0, 14, 22], [0, 15, 23]), GREEN, {v: -.1, tex: () => null}], [cut(E(0, 24, 40, 28), B(0, 46, 90, 34)), TEAL, {tex: (x, y) => { const u = (x + 100 + (floor((y + 40) / 10) & 1) * 9) % 18, v = (y + 40) % 10; return u < 1.4 || v < 1.4 ? -.28 : 0; }}], [B(0, 28, 82, 5, 2), GOLD], [B(0, -14, 26, 28), CREAM, {tex: (x, y) => abs(x) < 4 && y > -10 && y < 2 ? (abs(x) < .8 || abs(y + 4) < .8 ? 0 : BLUE[1]) : (y + 60) % 6 < 1 ? -.1 : 0}], [P(-17, -26, 0, -44, 17, -26), RED, {tex: (x, y) => (y + 60) % 5 < 1 ? -.24 : 0}], [B(-20, -9, 12, 18), CREAM, {v: -.05}], [P(-28, -17, -20, -25, -12, -17), RED]));
        const head = once(() => pic(34, 26, [L([13, 6, 5], [4, 0, 5]), GREEN], [E(-3, -3, 9, 7.4), GREEN, {v: .05}], [L([-11, 0, .8], [-5, 1, .8]), INK]));
        const bell = once(() => pic(16, 16, [P(-3, -5, 3, -5, 6, 4, -6, 4), GOLD], [E(0, 5, 2, 2), GOLD]));
        boss('tortoise', 105, [{id: 'chapel', x: -2, y: -18, w: 38, h: 40, weak: true}], [...TEAL, ...GREEN, ...CREAM, ...RED, ...GOLD], {
            w: 112, h: 90, gift: 'slow', signs: {toll: b => [until(b.t, TOLL, 1.2), 0, -30], again: (b, level) => level ? [until(b.t, TOLL, 1.9), 0, -30] : null, sigh: b => [until(b.t, TOLL * 2, 4.3), -44, 16]}, move(t, phase, out) { out.x = 90 + 30 * sin(t * .3); out.y = 70 + (t % 1.6 < .8 ? 1 : 0); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; for (const [at, on] of [[1.2, 1], [1.9, api.level]]) if (on && past(b.t, dt, TOLL, at)) { const n = 14 + api.level * 3; for (let i = 0; i < n; i++) if ((i + floor(b.t)) % 7 !== 3) api.shoot(0, -28, (i + (at > 1.5 ? .5 : 0)) / n * TAU, at > 1.5 ? 44 : 56); } if (past(b.t, dt, TOLL * 2, 4.3)) fan(api, -44, 16, api.aim(-44, 16), 5 + api.level * 2, .18, 66); },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % TOLL, sw = k > .8 && k < 2.6 ? round(3 * sin(k * 10)) : 0, tuck = tucks(b.t) ? 12 : 0, step = round(1.5 * sin(t * 2)); put(ctx, head(), x - 44 + tuck + step, y + 14); peep(ctx, x - 48 + tuck + step, y + 9, -.5, tuck ? 1 : .4, 2); put(ctx, tortoise(), x, y); ctx.fillStyle = DARK; ctx.fillRect(round(x) - 7, round(y) - 40, 14, 14); ctx.fillStyle = INK[3]; ctx.fillRect(round(x) - 6, round(y) - 39, 12, 12); put(ctx, bell(), x + sw, y - 32); spark(ctx, b, x, y - 12, 12); }
        });

        /* ---------- Chores ---------- */

        /* They met on a Saturday, over a spill. They have been dancing ever since. */
        own('mop');
        const WALTZ = 4, bow = t => { const k = t % WALTZ; return k > 2.4 && k < 3.4 ? sin((k - 2.4) * PI) : 0; };
        const mop = once(() => [0, 1].map(k => pic(60, 104, [L([-6, -46, 1.8], [4, 10, 1.8]), BROWN], [E(-6, -47, 3, 3), RED], [B(4, 10, 14, 6, 2), BLUE], ...[-14, -8, -2, 4, 10, 16, 21].map((x, i) => [L([4 + (x - 4) * .4, 14, 3], [x + (k ? 2 : -2), 28 - abs(i - 3), 3.6], [x + (k ? -3 : 3), 38 - abs(i - 3) * 1.6, 3]), CREAM, {v: i & 1 ? .1 : 0, tex: (px, y) => round(y) % 4 === 0 ? -.16 : 0}]))));
        const tub = once(() => pic(60, 54, [cut(E(0, -13, 24, 22), E(0, -13, 21.6, 19.6)), STEEL, {tex: (x, y) => y > -10 ? null : 0}], [P(-22, -10, 22, -10, 16, 22, -16, 22), BLUE, {tex: (x, y) => y > 8 && y < 11 ? .3 : 0}], [E(0, -10, 22, 5), STEEL, {v: .14}], [E(-8, -13, 6, 5), CREAM, {v: .16}], [E(4, -14, 7, 5), CREAM, {v: .16}], [E(13, -11, 4, 4), CREAM, {v: .16}]));
        boss('mop', 91, [{id: 'mop', x: -26, y: 14, w: 40, h: 36, weak: true}, {id: 'bucket', x: 28, y: 18, w: 40, h: 32, weak: true}], [...CREAM, ...BLUE, ...BROWN, ...STEEL], {
            w: 116, h: 104, gift: 'prism', signs: {swish: b => [until(b.t, WALTZ, 1), -26, 38], splash: b => [until(b.t, WALTZ, 2.9), 28, 4]}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .8); out.y = 66 + 6 * sin(t * 1.6); },
            steer(api, phase, out, dt) { const b = api.boss, turn = cos(b.t * TAU / WALTZ / 2); b.parts[0].x = -28 * turn; b.parts[1].x = 28 * turn; if (settled(b)) return; for (const at of [1, 1.45]) if ((at < 1.2 || api.level) && past(b.t, dt, WALTZ, at)) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(b.parts[0].x + (i - 3) * 5, 38, DOWN + (at < 1.2 ? 1 : -1) * (.6 - i * .18), 46 + i * 3); if (past(b.t, dt, WALTZ, 2.9)) ring(api, b.parts[1].x, 4, 10 + api.level * 4, 52, b.t); },
            draw(ctx, b, t) { const {x, y} = b, [m, q] = b.parts, sway = floor(t * 2) & 1; const one = () => put(ctx, mop()[sway], x + m.x, y + 4 + round(bow(b.t) * 4)), two = () => { put(ctx, tub(), x + q.x, y + 20 - round(4 * abs(sin(t * 3)))); peep(ctx, x + q.x - 6, y + 24 - round(4 * abs(sin(t * 3))), clamp((m.x - q.x) / 40, -1, 1), 0, 2); peep(ctx, x + q.x + 6, y + 24 - round(4 * abs(sin(t * 3))), clamp((m.x - q.x) / 40, -1, 1), 0, 2); }; if (sin(b.t * TAU / WALTZ / 2) > 0) { one(); two(); } else { two(); one(); } spark(ctx, b, x + m.x, y + 24, 8); spark(ctx, b, x + q.x, y + 32, 8); }
        });

        /* One of the bulbs is loose. When you find it, all of them will go out. */
        own('lights');
        const BLINK = 3, BULBS = [[-34, -12], [-18, -22], [2, -17], [22, -24], [36, -6], [20, 4], [28, 22], [6, 14], [-10, 2], [-30, 10], [-20, 26], [4, 32]], bad = b => [1, 6, 10, 3, 8, 4, 11, 0][floor(b.t / BLINK) % 8];
        const tangle = once(() => pic(100, 80, ...[[[-46, -20], [-34, -14], [-18, -26], [2, -14], [22, -28], [38, -10], [20, 2], [30, 20], [6, 10], [-12, 6], [-32, 6], [-22, 24], [4, 30], [24, 32]], [[-30, 16], [-8, -8], [14, 12], [36, 4], [10, -24], [-26, -2], [-6, 28], [30, 28], [44, 34]]].map(p => [L(...p.map(([x, y]) => [x, y, 1.7])), GREEN, {v: -.12, tex: (x, y) => (x + y + 200) % 4 < 1.6 ? -.2 : 0}]), [B(-46, -22, 6, 8, 1), INK, {v: .2}]));
        const bulb = once(() => [GOLD, RED, BLUE, PINK, INK].map((c, n) => pic(16, 20, [B(0, -5, 5, 5), GREEN], [P(-4, -2, 4, -2, 4, 2, 0, 8, -4, 2), c, {v: n === 4 ? .1 : .12}])));
        boss('lights', 24, BULBS.map(([x, y], i) => ({id: `bulb${i}`, x, y, w: 15, h: 17, weak: true, open: (t, a, b) => bad(b) === i})), [...GOLD, ...RED, ...BLUE, ...GREEN], {
            w: 100, h: 82, gift: 'halo', signs: {short: b => { const [x, y] = BULBS[b.t % BLINK > 1.6 ? bad({t: b.t + BLINK}) : bad(b)]; return [until(b.t, BLINK, 1.6), x, y]; }, flicker: (b, level) => level ? [until(b.t, BLINK, 2.5), -34, -12, 36, -6] : null}, move(t, phase, out) { out.x = 90 + 38 * sin(t * .5); out.y = 66 + 6 * sin(t * 1.2); },
            steer(api, phase, out, dt) { const b = api.boss, [x, y] = BULBS[bad(b)]; if (settled(b)) return; if (past(b.t, dt, BLINK, 1.6)) { ring(api, x, y, 10 + api.level * 4, 52, b.t); fan(api, x, y, api.aim(x, y), 1 + api.level, .2, 70); } if (api.level && past(b.t, dt, BLINK, 2.5)) for (const i of [0, 4, 11]) fan(api, BULBS[i][0], BULBS[i][1], DOWN, api.level, .4, 42); },
            draw(ctx, b, t) { const {x, y} = b, d = bad(b); cord(ctx, x - 46, y - 24, x - 60, -6, 1, GREEN[2]); put(ctx, tangle(), x, y); BULBS.forEach(([px, py], i) => { put(ctx, bulb()[i === d ? 4 : i % 4], x + px, y + py + 3); if (i === d) { const bx = round(x + px), by = round(y + py + 2); ctx.fillStyle = WHITE; const f = floor(t * 4) & 1; for (const s of [-1, 1]) { ctx.fillRect(bx + s * (8 + f) - (s < 0 ? 1 : 0), by - 5, 2, 2); ctx.fillRect(bx + s * (8 + f) - (s < 0 ? 1 : 0), by + 5, 2, 2); } } }); spark(ctx, b, x + BULBS[d][0], y + BULBS[d][1] + 3, 6); }
        });

        /* There is one crease left. It has been the same crease for eleven years. */
        own('ironing');
        const PASS = 3.4, ironX = t => 40 * sin(t * TAU / PASS), hiss = t => t % PASS;
        const plankI = once(() => pic(136, 82, [L([-20, 2, 2], [20, 38, 2]), STEEL], [L([20, 2, 2], [-20, 38, 2]), STEEL, {v: .08}], [B(-21, 39, 12, 3, 1), INK], [B(21, 39, 12, 3, 1), INK], [P(-62, -4, -44, -10, 56, -10, 58, 2, -44, 2), TEAL, {tex: (x, y) => (hypot((x + 90) % 14 - 7, (y + 40) % 12 - 5) < 2.4) ? '#fff8c8' : 0}], [B(2, 3, 104, 3, 1), STEEL], [P(30, 0, 58, 0, 54, 26, 48, 20, 42, 28, 34, 22), CREAM, {v: .1, tex: (x) => (x + 60) % 7 < 1 ? -.14 : 0}]));
        const iron = once(() => [1, -1].map(s => pic(48, 40, [P(s * -20, 12, s * -8, 0, s * 17, -2, s * 18, 12), RED], [B(0, 14, 38, 4, 1), STEEL, {v: .1}], [L([s * -8, -2, 3], [s * -6, -12, 3], [s * 13, -12, 3], [s * 14, -2, 3]), INK, {v: .08}], [E(s * 6, 5, 4, 4), CREAM], [E(s * 6, 5, 1.6, 1.6), INK])));
        boss('ironing', 26, [{id: 'iron', x: 0, y: -18, w: 38, h: 30, weak: true}], [...RED, ...TEAL, ...STEEL, ...CREAM], {
            w: 136, h: 94, gift: 'slow', signs: {steam: b => { const s = b.t % PASS < PASS / 2 ? 1 : -1; return [until(b.t, PASS / 2, PASS / 4), s * 58, 0]; }, press: (b, level) => level ? [until(b.t, PASS, PASS * .47), 0, 12] : null}, move(t, phase, out) { out.x = 90 + 12 * sin(t * .5); out.y = 72 + 2 * sin(t * 1.9); },
            steer(api, phase, out, dt) { const b = api.boss, s = b.t % PASS < PASS / 2 ? 1 : -1; b.parts[0].x = ironX(b.t); if (settled(b)) return; if (past(b.t, dt, PASS / 2, PASS / 4)) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(s * 58, 0, DOWN + s * (.15 + -i * .2) + s * .2, 40 + i * 5, {wobble: i & 1 ? .4 : 0}); if (api.level && past(b.t, dt, PASS, PASS * .47)) for (let i = -2; i <= 2; i++) if (i || api.level > 1) api.shoot(i * 18, 10, DOWN, 54 + abs(i) * 4); },
            draw(ctx, b, t) { const {x, y} = b, ix = ironX(b.t), dir = cos(b.t * TAU / PASS) > 0 ? 1 : 0; put(ctx, plankI(), x, y + 6); for (let i = 0; i < 26; i++) { const k = i / 25; ctx.fillStyle = INK[1]; ctx.fillRect(round(x + ix + (66 - ix) * k), round(y - 30 - 16 * sin(k * PI) + k * 34), 2, 2); } put(ctx, iron()[dir], x + ix, y - 18); const k = b.t % (PASS / 2) - PASS / 4; if (k > 0 && k < .6) for (let i = 0; i < 5; i++) { ctx.fillStyle = STEEL[i & 1]; const s = b.t % PASS < PASS / 2 ? 1 : -1; ctx.fillRect(round(x + ix + s * (22 + i * 4 * k * 2)), round(y - 8 - i * 3 * k * 2 - i), 4, 3); } spark(ctx, b, x + ix, y - 8, 12); }
        });

        /* ---------- The Dressing Room ---------- */

        /* Four pictures for a dollar. It has not liked any of them so far. */
        own('strip');
        const SNAP = 2.4, pose = b => floor(b.t / SNAP) % 4, slot = i => -39 + i * 26;
        const photo = once(() => pic(52, 118, [B(0, 0, 44, 110, 1), CREAM, {v: .16}], ...[TEAL, PINK, GOLD, VIOLET].flatMap((c, i) => { const y = slot(i); return [[B(0, y, 36, 22), c, {flat: true, v: -.12, tex: (x) => (x + 60) % 6 < 1 ? -.1 : 0}]]; }),
            ...[0, 1, 2, 3].flatMap(i => { const y = slot(i), x = [0, -7, 6, 0][i]; const body = both(L([x, y + 1, 6.4], [x, y + 13, 9]), B(0, y, 36, 22)); return [[body, i === 1 ? BLUE : i === 3 ? GREEN : BROWN, {tex: (px, py) => py > y + 6 ? RED[1] : 0}], ...(i === 0 ? [[P(-8, y - 3, -4, y - 11, 5, y - 11, 8, y - 3), INK]] : i === 1 ? [[B(-7, y, 12, 4, 1), INK]] : i === 2 ? [[E(2, y - 6, 3, 3), BROWN], [E(11, y - 6, 3, 3), BROWN], [L([12, y + 4, 2], [15, y - 2, 2]), BROWN]] : [[E(0, y + 4, 9, 3), GOLD, {tex: (px, py) => null}], [L([-6, y + 5, 1], [0, y + 7, 1.2], [6, y + 5, 1]), CREAM]])]; })));
        boss('strip', 26, [0, 1, 2, 3].map(i => ({id: `pose${i}`, x: 0, y: slot(i), w: 40, h: 23, weak: true, open: (t, a, b) => pose(b) === i})), [...CREAM, ...TEAL, ...PINK, ...GOLD, ...VIOLET], {
            w: 54, h: 118, gift: 'echo', signs: {flash: b => { const i = b.t % SNAP > 1.3 ? (pose(b) + 1) % 4 : pose(b); return [until(b.t, SNAP, 1.3), 0, slot(i) + 4]; }}, move(t, phase, out) { out.x = 90 + 46 * sin(t * .55); out.y = 74 + 3 * sin(t * 1.4); },
            steer(api, phase, out, dt) {
                const b = api.boss, i = pose(b), y = slot(i) + 4; if (settled(b) || !past(b.t, dt, SNAP, 1.3)) return; const n = 5 + api.level * 2;
                if (i === 0) fan(api, 0, y, api.aim(0, y), n, .2, 66); else if (i === 1) for (let k = 0; k < n + 3; k++) api.shoot((k - (n + 2) / 2) * 11, y, DOWN, 50 + (k & 1) * 10); else if (i === 2) ring(api, 0, y, n + 7, 50, b.t); else for (const s of [-1, 1]) for (let k = 0; k < n - 1; k++) api.shoot(s * 22, y, DOWN - s * (.7 - k * .2), 56 - k * 3, {turn: s * .15});
            },
            draw(ctx, b, t) { const {x, y} = b, i = pose(b), sy = round(y + slot(i)), k = b.t % SNAP; put(ctx, photo(), x, y); for (let j = 0; j < 4; j++) { const [dx, sq] = [[0, 0], [-7, 1], [6, 0], [0, .4]][j]; if (j !== 1) for (const e of [-3, 3]) { ctx.fillStyle = DARK; ctx.fillRect(round(x + dx + e) - 1, round(y + slot(j)) - 1, 2, sq > .3 ? 1 : 3); } } ctx.fillStyle = GOLD[1]; for (const [dx, dy, w, h] of [[-20, -13, 40, 2], [-20, 11, 40, 2], [-20, -13, 2, 26], [18, -13, 2, 26]]) ctx.fillRect(round(x) + dx, sy + dy, w, h); if (k < .12 && b.t > 1) { ctx.fillStyle = CREAM[1]; ctx.fillRect(round(x) - 17, sy - 10, 34, 2); } spark(ctx, b, x, sy + 7, 14); }
        });

        /* Two hundred and twelve pictures of the same lake. Please hold your questions until the end. */
        own('slides');
        const NEXT = 3.4, SHOWN = [['.###.', '#...#', '#.#.#', '#...#', '.###.'], ['..#..', '.###.', '#####', '..#..', '..#..'], ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], ['.#.#.', '#####', '#####', '.###.', '..#..']];
        const projector = once(() => pic(108, 74, [B(-20, 24, 6, 8), INK], [B(28, 24, 6, 8), INK], [B(4, 10, 72, 24, 4), STEEL, {tex: (x, y) => x > 14 && x < 34 && (y + 40) % 4 < 1.4 ? INK[2] : 0}], [B(-37, 9, 14, 14, 2), INK, {v: .1}], [E(-46, 9, 5, 9), BLUE, {v: .1}], [E(4, -10, 34, 12), INK, {v: .06}], [E(4, -14, 34, 11), INK, {v: .2}], [E(4, -14, 9, 3), STEEL], [E(-14, 10, 5, 5), RED], [E(-14, 10, 2, 2), CREAM]));
        boss('slides', 64, [{id: 'lens', x: -40, y: 9, w: 28, h: 26, weak: true, open: t => t % NEXT > .5}, {id: 'body', x: 10, y: 6, w: 58, h: 34}], [...STEEL, ...INK, ...BLUE, ...RED], {
            w: 108, h: 76, gift: 'prism', signs: {slide: b => [until(b.t, NEXT, 1.4), -48, 12], click: (b, level) => level ? [until(b.t, NEXT, 2.5), 4, 24] : null}, move(t, phase, out) { out.x = 104 + 34 * sin(t * .5); out.y = 62 + 2 * sin(t * 1.3); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (past(b.t, dt, NEXT, 1.4)) { const g = SHOWN[floor(b.t / NEXT) % 4], a = api.aim(-46, 12), wide = 11 + api.level; g.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { const u = (i - 2) * wide, v = (j - 2) * wide; api.shoot(-46 + u * .35, 14 + v * .3, a + u * .0065 * -1, 52 + v * .55); } })); } if (api.level && past(b.t, dt, NEXT, 2.5)) fan(api, 4, 24, DOWN, 1 + api.level * 2, .4, 46); },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % NEXT, a = b.t * .5; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + a, sx = round(x + 4 + cos(q) * 28), sy = round(y - 17 + sin(q) * 8); if (sin(q) < .1) { ctx.fillStyle = DARK; ctx.fillRect(sx - 3, sy - 9, 7, 10); ctx.fillStyle = CREAM[0]; ctx.fillRect(sx - 2, sy - 8, 5, 8); ctx.fillStyle = [TEAL, PINK, GOLD, VIOLET][i % 4][1]; ctx.fillRect(sx - 1, sy - 6, 3, 4); } } put(ctx, projector(), x, y); if (!settled(b) && k > .6 && k < 1.5) { ctx.fillStyle = GOLD[0]; ctx.fillRect(round(x) - 49, round(y) + 5, 3, 9); } spark(ctx, b, x - 42, y + 9, 8); }
        });

        /* It will be out in five minutes. It said so at a quarter to six. */
        own('screen');
        const DRESS = 3.6, THINGS = ['dress', 'scarf', 'coat', 'hatbox'];
        const folding = once(() => pic(128, 96, ...[-1, 0, 1].map((i) => { const x = i * 38, k = i ? 3 : -3; return [P(x - 18, -34 + (i > 0 ? -k : k), x + 18, -34 + (i < 0 ? -k : i ? k : k), x + 18, 38 + (i < 0 ? -k : k), x - 18, 38 + (i > 0 ? -k : k)), i ? TEAL : VIOLET, {tex: (px, y) => { const u = px - x, v = y - 2; if (abs(u) > 14 || abs(v) > 31) return GOLD[2]; const q = hypot((u + 40) % 14 - 5, (v + 60) % 16 - 7); return q < 2.6 ? GOLD[1] : q < 4.4 && abs(u) % 2 < 1 ? PINK[1] : 0; }}]; }), [B(-38, 43, 5, 6), GOLD], [B(0, 40, 5, 6), GOLD], [B(38, 43, 5, 6), GOLD]));
        const dress = once(() => [pic(44, 48, [P(-9, -21, -4, -18, 4, -18, 9, -21, 7, -4, 18, 20, -18, 20, -7, -4), RED, {tex: (x, y) => hypot((x + 40) % 9 - 4, (y + 40) % 9 - 4) < 1.4 ? '#fff8c8' : 0}], [B(0, -4, 15, 3), GOLD]), pic(24, 50, [P(-6, -22, 6, -22, 7, 14, -5, 16), GOLD, {tex: (x, y) => (y + 60) % 9 < 4 ? PINK[2] : 0}], [B(1, 18, 11, 5), CREAM, {tex: x => round(x + 40) % 2 ? null : 0}]), pic(48, 50, [P(-10, -21, 10, -21, 22, 4, 15, 8, 12, 0, 13, 21, -13, 21, -12, 0, -15, 8, -22, 4), BLUE, {tex: (x) => abs(x) < .8 ? -.4 : 0}], [E(4, 2, 1.4), GOLD], [E(4, 9, 1.4), GOLD]), pic(40, 34, [B(0, 4, 30, 18, 3), PINK, {tex: x => (x + 60) % 8 < 3 ? '#fff0f4' : 0}], [B(0, -6, 34, 6, 2), PINK], [P(-9, -14, 0, -9, 9, -14, 8, -7, -8, -7), GOLD])]);
        boss('screen', 45, [{id: 'things', x: 0, y: -34, w: 40, h: 34, weak: true, open: t => t % DRESS > .4 && t % DRESS < 3.1}], [...VIOLET, ...TEAL, ...GOLD, ...PINK, ...RED], {
            w: 128, h: 104, gift: 'bloom', signs: {toss: b => { const s = (floor(b.t / DRESS) % 3 - 1) * 38; return [until(b.t, DRESS, 1.6), s, -34]; }, swap: b => [until(b.t, DRESS, 2.8), -38, 44, 38, 44]}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .45); out.y = 76; },
            steer(api, phase, out, dt) { const b = api.boss, n = floor(b.t / DRESS), x = (n % 3 - 1) * 38; b.parts[0].x = x; if (settled(b)) return; if (past(b.t, dt, DRESS, 1.6)) for (let i = 0; i < 7 + api.level * 3; i++) api.shoot(x, -34, .1 + i / (6 + api.level * 3) * (PI - .2), 58 + (i % 3) * 7, {accel: 6}); if (past(b.t, dt, DRESS, 2.8)) for (const s of [-1, 1]) fan(api, s * 38, 44, DOWN, 2 + api.level, .34, 48); },
            draw(ctx, b, t) { const {x, y} = b, n = floor(b.t / DRESS), k = b.t % DRESS, up = smooth(min(k / .4, (DRESS - k) / .4)), px = x + (n % 3 - 1) * 38; put(ctx, dress()[n % 4], px + round(2 * sin(t * 6) * up), y - 20 - round(20 * up)); put(ctx, folding(), x, y + 4); if (!settled(b)) for (const s of [-1, 1]) { ctx.fillStyle = DARK; ctx.fillRect(round(px + s * 13) - 4, round(y - 35), 8, 6); ctx.fillStyle = BROWN[1]; ctx.fillRect(round(px + s * 13) - 3, round(y - 34), 6, 5); } spark(ctx, b, px, y - 40, 14); }
        });

        /* ---------- The Kaleidoscope Ball ---------- */

        /* It has been told about the laces. It has been told more than once. */
        own('taps');
        const STEP = 1.5, foot = (t, i) => { const k = (t + i * STEP) % (STEP * 2); return k < STEP * .7 ? sin(k / (STEP * .7) * PI) : 0; };
        const tap = once(() => [1, -1].map(s => pic(56, 56, [P(s * 17, -16, s * 6, -18, s * 3, -2, s * -16, 4, s * -23, 10, s * -22, 15, s * 18, 15), INK, {v: .16, tex: (x, y) => y < 3 && x * s > 1 && x * s < 8 && (y + 40) % 5 < 2 ? RED[1] : x * s < -12 ? CREAM[1] : 0}], [B(s * -13, 17, 18, 4, 1), STEEL, {v: .14}], [B(s * 12, 18, 11, 6, 1), INK], [B(s * 12, 21, 11, 2), STEEL, {v: .14}], [E(s * 11, -17, 8, 3), RED])));
        boss('taps', 98, [{id: 'left', x: -34, y: 0, w: 42, h: 36, weak: true}, {id: 'right', x: 34, y: 0, w: 42, h: 36, weak: true}], [...INK, ...CREAM, ...RED, ...STEEL], {
            w: 124, h: 72, gift: 'echo', signs: {stamp: b => { const i = floor(b.t / STEP) & 1; return [until(b.t, STEP, STEP * .7), (b.t % STEP > STEP * .7 ? i : 1 - i) ? -34 : 34, 24]; }, roll: b => [until(b.t, STEP * 4, STEP * 4 - .3), 0, 24]}, move(t, phase, out) { out.x = 90 + 24 * sin(t * .6); out.y = 72 + 5 * sin(t * .9); },
            steer(api, phase, out, dt) { const b = api.boss; b.parts.forEach((p, i) => { p.y = -26 * foot(b.t, i); }); if (settled(b)) return; if (past(b.t, dt, STEP, STEP * .7)) { const x = floor(b.t / STEP) & 1 ? 34 : -34, n = 6 + api.level * 2; for (let i = 0; i < n; i++) api.shoot(x, 22, .25 + (i + .5) / n * (PI - .5), 58); } if (past(b.t, dt, STEP * 4, STEP * 4 - .3)) for (let i = 0; i < 4 + api.level * 2; i++) api.shoot((i % 2 ? 1 : -1) * 8, 24, DOWN + (i % 2 ? -.1 : .1), 76 - i * 7); },
            draw(ctx, b, t) { const {x, y} = b, [p, q] = b.parts, ax = x - 26, ay = y + p.y - 14, bx = x + 26, by = y + q.y - 14; for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= 28; i++) { const k = i / 28; ctx.fillStyle = pass ? RED[i % 3 ? 1 : 0] : DARK; const e = pass ? 0 : 1; ctx.fillRect(round(ax + (bx - ax) * k) - e, round(ay + (by - ay) * k + 14 * sin(k * PI) + 3 * sin(k * 12)) - e, 2 + e * 2, 2 + e * 2); } put(ctx, tap()[0], x + p.x, y + p.y); put(ctx, tap()[1], x + q.x, y + q.y); spark(ctx, b, x + p.x, y + p.y + 8, 10); spark(ctx, b, x + q.x, y + q.y + 8, 10); }
        });

        /* Both of them are pedaling. That is not the disagreement. */
        own('tandem');
        const TUG = 4.4;
        const frame = once(() => pic(136, 66, [L([-42, 14, 1.8], [-22, -10, 1.8], [22, -10, 1.8], [42, 14, 1.8]), RED], [L([-22, -10, 1.8], [-10, 16, 1.8], [10, 16, 1.8], [22, -10, 1.8]), RED], [L([0, -10, 1.8], [10, 16, 1.8]), RED], [L([0, -10, 1.8], [-10, 16, 1.8]), RED], [L([-24, -10, 1.6], [-24, -18, 1.6]), STEEL], [L([24, -10, 1.6], [24, -18, 1.6]), STEEL], [B(-24, -19, 13, 4, 2), INK], [B(24, -19, 13, 4, 2), INK], [L([-42, 14, 1.8], [-46, -16, 1.6], [-54, -20, 1.6]), STEEL], [L([42, 14, 1.8], [46, -16, 1.6], [54, -20, 1.6]), STEEL], [E(-10, 16, 5, 5), GOLD], [E(10, 16, 5, 5), GOLD]));
        const wheel = once(() => [0, 1, 2, 3].map(f => pic(40, 40, [E(0, 0, 17, 17), INK, {v: .1, tex: (x, y) => { const r = hypot(x, y); if (r > 14) return 0; if (r < 3) return GOLD[1]; const a = (atan2(y, x) + TAU + f * PI / 16) % (PI / 4); return a * r < 1.3 ? STEEL[3] : null; }}])));
        const rider = once(() => [[1, GREEN, GOLD], [-1, VIOLET, TEAL]].map(([s, c, hat]) => pic(56, 58, [L([s * 6, 10, 6], [s * -4, -6, 6]), c, {tex: (x, y) => (y + 60) % 6 < 2 ? .22 : 0}], [E(s * -7, -17, 8, 8), CREAM], [L([s * -4, -7, 2.4], [s * -16, 2, 2.2], [s * -23, -2, 2]), c], [P(s * -15, -20, s * -13, -28, s * 0, -28, s * 1, -20), hat], [B(s * -9, -20, 20, 3, 1), hat], [E(s * -15, -15, 2, 2), PINK]))); // each leans to their own end
        boss('tandem', 78, [{id: 'left', x: -22, y: -20, w: 28, h: 40, weak: true}, {id: 'right', x: 22, y: -20, w: 28, h: 40, weak: true}], [...RED, ...GREEN, ...VIOLET, ...INK], {
            floats: true, w: 136, h: 96, gift: 'prism', signs: {bell: b => { const s = floor(b.t / (TUG / 2)) & 1 ? 1 : -1; return [until(b.t, TUG / 2, 1.1), (b.t % (TUG / 2) > 1.1 ? -s : s) * 54, -8]; }, spokes: b => [until(b.t, TUG, 4), -42, 32, 42, 32]}, move(t, phase, out) { out.x = 90 + 16 * sin(t * TAU / TUG); out.y = 66 + round(sin(t * 2)); },
            steer(api, phase, out, dt) { const b = api.boss, s = floor(b.t / (TUG / 2)) & 1 ? 1 : -1; if (settled(b)) return; if (past(b.t, dt, TUG / 2, 1.1) || api.level > 1 && past(b.t, dt, TUG / 2, 1.5)) fan(api, s * 54, -6, api.aim(s * 54, -6), 4 + api.level, .22, 64); if (past(b.t, dt, TUG, 4)) for (const q of [-1, 1]) ring(api, q * 42, 30, 7 + api.level * 3, 46, b.t * q); },
            draw(ctx, b, t) { const {x, y} = b, f = floor(t * 4) & 3; put(ctx, wheel()[f], x - 42, y + 24); put(ctx, wheel()[3 - f], x + 42, y + 24); put(ctx, frame(), x, y + 10); for (const s of [-1, 1]) for (const q of [0, PI]) { const a = t * 3.5 * s + q, fx = x + s * 10 + cos(a) * 7, fy = y + 26 + sin(a) * 6; cord(ctx, x + s * 22, y - 2, x + s * 22 - s * 4 + cos(a) * 3, y + 12 + sin(a) * 2, 3, INK[1]); cord(ctx, x + s * 22 - s * 4 + cos(a) * 3, y + 12 + sin(a) * 2, fx, fy, 2, INK[1]); ctx.fillStyle = BROWN[2]; ctx.fillRect(round(fx) - 4, round(fy) - 1, 8, 3); } put(ctx, rider()[0], x - 26, y - 18); put(ctx, rider()[1], x + 26, y - 18); peep(ctx, x - 35, y - 35, -.7, 0, 2); peep(ctx, x + 35, y - 35, .7, 0, 2); spark(ctx, b, x - 22, y - 14, 8); spark(ctx, b, x + 22, y - 14, 8); }
        });

        /* Both ends agree that the other one is upside down. */
        own('royal');
        const FLIP = 4, flips = t => { const k = t % FLIP; return k > 3.2 ? (k - 3.2) / .8 : 0; }, right = b => floor(b.t / FLIP) & 1;
        const playing = once(() => [0, 1].map(sw => { const half = (s, c, hat) => [[P(-16, 0, 16, 0, 13, s * -15, 6, s * -18, -6, s * -18, -13, s * -15), c, {tex: (x, y) => abs(x) < 3 ? GOLD[1] : (x + y * s + 90) % 7 < 1.6 ? .24 : 0}], [E(0, s * -24, 7, 8), CREAM], [P(-9, s * -28, -10, s * -39, -4, s * -33, 0, s * -41, 4, s * -33, 10, s * -39, 9, s * -28), hat], [L([-6, s * -20, 1.4], [0, s * -17, 1.6], [6, s * -20, 1.4]), s > 0 ? BROWN : INK]]; return pic(76, 112, [B(0, 0, 66, 102, 5), CREAM, {v: .16, tex: (x, y) => { const u = x * (y > 0 ? -1 : 1), v = -abs(y); const h = abs(u + 26) + abs(v + 42) < 4.4 || abs(u - 26) + abs(v + 42) < 0; return h ? (y > 0) !== !!sw ? INK[2] : RED[1] : abs(abs(x) - 21) < .7 && abs(y) < 44 || abs(abs(y) - 43.5) < .7 && abs(x) < 21 ? BLUE[1] : 0; }}], ...half(sw ? -1 : 1, RED, GOLD), ...half(sw ? 1 : -1, INK, STEEL), [P(-18, sw ? -4 : 4, 18, sw ? 4 : -4, 18, sw ? 7 : -1, -18, sw ? -1 : 7), GOLD]); }));
        boss('royal', 76, [{id: 'top', x: 0, y: -24, w: 44, h: 40, weak: true, open: t => !flips(t)}, {id: 'under', x: 0, y: 24, w: 44, h: 40, weak: true, open: t => !flips(t)}], [...CREAM, ...RED, ...INK, ...GOLD], {
            floats: true, w: 78, h: 112, gift: 'halo', signs: {decree: b => [until(b.t, FLIP, 1), 0, 48], amend: b => [until(b.t, FLIP, 2.2), -34, -30, 34, -30]}, move(t, phase, out) { out.x = 90 + 42 * sin(t * .5); out.y = 74 + 3 * sin(t * 1.5); },
            steer(api, phase, out, dt) { const b = api.boss, r = right(b); if (settled(b)) return; if (past(b.t, dt, FLIP, 1)) { const w = 5 + api.level; for (let i = -w; i <= w; i++) if (r ? abs(i) <= w : (i + w) % 2 === 0 || api.level > 1) api.shoot(i * 4, 46, DOWN + i * .13, r ? 58 - abs(i) * 4 : 40 + abs(i) * 4); } if (past(b.t, dt, FLIP, 2.2)) for (const s of [-1, 1]) for (let i = 0; i < 4 + api.level; i++) api.shoot(s * 34, -30, DOWN - s * (i * .22 - .3), 56 + (r ? i : -i) * 4); },
            draw(ctx, b, t) { const {x, y} = b, f = flips(b.t), r = right(b), a = playing()[(f > .5 ? 1 - r : r)], w = f ? max(.12, abs(cos(f * PI))) : 1, aw = round(a.width * w); ctx.drawImage(sized(a, aw, a.height), round(x - aw / 2), round(y - a.height / 2)); if (w > .9) for (const s of [-1, 1]) for (const e of [-3, 2]) { ctx.fillStyle = DARK; ctx.fillRect(round(x) + e, round(y + s * 25), 2, 2); } spark(ctx, b, x, y - 12, 12); spark(ctx, b, x, y + 12, 12); }
        });

        /* ---------- The TV world ---------- */

/* Three pieces from the studio: the board they clap, the machine for the music, the stand from the costume department. */
        const CHALK = ['#fffaf0', '#f0d8b0', '#c89468', '#7c4c48', '#2c1828'], BOARD = ['#a8bcec', '#6478c0', '#42509c', '#2a3068', '#14163c'], BRASS = ['#fff4c0', '#f8c858', '#c88830', '#7c4c2c', '#30181c'], CHEST = ['#f0b080', '#b86440', '#843c38', '#54243c', '#240f24'],
            POLE = ['#f0d0a0', '#b88450', '#805038', '#50303c', '#201424'], FELT = ['#ff9cb0', '#e04c70', '#a42c60', '#641c50', '#280c2c'], SATIN = ['#a0f0e0', '#40b8b0', '#247c8c', '#1c4c68', '#0c1c34'];

        /* Where they stand on the floor of the room: smaller the higher they hang. */
        const shade = (ctx, x, y, half) => { ctx.fillStyle = '#0c0612'; for (let j = -4; j <= 4; j++) { const w = round(half * sqrt(1 - (j / 5) ** 2)); for (let i = -w + (j & 1); i < w; i += 2) ctx.fillRect(round(x) + i, round(y) + j, 1, 1); } };
        /* That was lovely, everybody. Once more, from the end. */
        own('clapper');
        const TAKE = 4.4, jaw = t => { const k = t % TAKE; return k < 1 ? .62 : k < 1.14 ? .62 * (1 - (k - 1) / .14) : k > 3.4 ? .62 * smooth((k - 3.4) / .8) : 0; };
        /* It has been dropped: corners knocked off, a split in the lower edge, chalk that never quite came off. The stick has a bend of its own. */
        const slate = once(() => pic(100, 76,
            [R(5, -41, -16, -10, -18, 26, -17, 44, -14, 46.5, 10, 45.5, 31, 38, 35, 12, 34.4, -16, 35.6, -39, 34, -44, 28, -43, 4), CHALK, {v: -.42}],
            [cut(cut(R(6, -43, -16.5, -43, -16.5, -14, -18, 18, -17, 42, -17.6, 43.4, -14, 42.6, 8, 43.6, 28, 39, 32.6, 20, 31.8, -8, 33, -36, 32.4, -42.6, 30, -43.6, 10), E(42, -16, 3.4, 2.6)), R(3, 6, 34, 8, 28, 9, 27, 10.4, 34)), BOARD, {tex: (x, y) => {
                const sag = .9 * sin(x * .06 + 1), smear = sin(x * .11 + y * .23) + sin(x * .05 - y * .31 + 2); if (abs(y + 3 - sag) < .7 && x > -40 && x < 40 || abs(y - 13 + sag) < .7 && x > -39 && x < 41 || abs(x + 12 + (y - 22) * .05) < .7 && y > 13 && y < 30 || abs(x - 17 - (y - 22) * .06) < .7 && y > 13 && y < 31) return (x * 5 + y * 3 + 400 | 0) % 11 ? CHALK[1] : BOARD[0];
                return smear > 1.45 && x > -38 ? .15 : smear < -1.6 ? -.1 : 0; }}],
            [cut(R(5, -43, -27, -43, -27, -20, -28, 14, -27, 42, -27.6, 43.6, -23, 42, -17.4, 10, -17, -22, -17.8, -43, -17, -44, -22), E(19, -28.4, 3, 1.7)), CHALK, {tex: (x, y) => (x + y * 1.1 + 1.6 * sin(y * .5) + 200) % 18 < 8.6 ? CHALK[4] : 0}],
            [E(-38, -23, 4.4, 4.2), CHALK], [E(-38.4, -23.4, 1.5), CHALK, {v: -.5}], [E(36, 27, 1.7), CHALK, {v: -.1}], [E(-37, 27, 1.7), CHALK, {v: -.1}]));
        const stick = once(() => pic(100, 20, [cut(R(5, -43, -4, -43, -4, -16, -5.4, 14, -5, 40, -3, 43.4, 1, 40, 5, 12, 4, -18, 3.6, -43, 5, -44, 0), E(-6, -6, 2.6, 1.8)), CHALK, {tex: (x, y) => (x - y * 1.1 + 1.6 * sin(y * .5) + 200) % 18 < 8.6 ? CHALK[4] : 0}]));
        boss('clapper', 118, [{id: 'slate', x: 0, y: 8, w: 76, h: 44, weak: true}], [...CHALK, ...BOARD], {
            w: 98, h: 90, gift: 'slow', signs: {clap: b => [until(b.t, TAKE, 1.14), 40, -26], retake: b => [until(b.t, TAKE, 2.8), 0, 34]}, move(t, phase, out) { out.x = 90 + 34 * sin(t * .5); out.y = 72 + 3 * sin(t * 1.3); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (past(b.t, dt, TAKE, 1.14)) { const n = 10 + api.level; for (let i = 0; i < n; i++) api.shoot(cos(i / n * TAU) * 30, sin(i / n * TAU) * 16 - 4, i / n * TAU, 62, {accel: -7}); } if (past(b.t, dt, TAKE, 2.8)) for (let i = 0; i < 5 + api.level; i++) api.shoot((i - (4 + api.level) / 2) * 11, 34, DOWN - (i - (4 + api.level) / 2) * .025, 30, {accel: 22}); },
            draw(ctx, b, t) { const {x} = b, k = b.t % TAKE - 1.14, y = b.y + (k > 0 && k < .3 ? round(4 * sin(k / .3 * PI)) : b.t % TAKE > .5 && b.t % TAKE < 1 ? -2 : 0), a = jaw(b.t), c = cos(-a), s = sin(-a), take = floor(b.t / TAKE) + 1; shade(ctx, x, 168, 40); if (a > .1) turned(ctx, stick(), x - 38 + c * 40, y - 30 + s * 40, TAU - a); else put(ctx, stick(), x, y - 32); put(ctx, slate(), x, y); ctx.fillStyle = CHALK[0]; for (let i = 0; i < min(8, take); i++) ctx.fillRect(round(x) - 36 + i * 5 - (i > 3 ? 0 : 0), round(y) + 18, 2, 10); for (let i = 0; i < 9; i++) ctx.fillRect(round(x) - 34 + i * 7, round(y) - 7 + (i * 5 % 3), 4, 2), ctx.fillRect(round(x) - 34 + i * 7, round(y) + 5 + (i * 7 % 3), 5 - i % 3, 2); peep(ctx, x + 27, y + 24, clamp(((b.ship || 90) - x) / 60, -1, 1), 0, 3); spark(ctx, b, x, y + 8, 16); }
        });

        /* It knows one song, up to a certain point. */
        own('gramophone');
        const GROOVE = 4.8, skips = t => t % GROOVE > 3.4;
        /* The horn is blown up along a bent line; its lip has eight petals, and one of them was sat on. wide: how full of sound it is. */
        const WAY = [[31, 27, 2.6], [35, 14, 2.6], [35.6, 0, 3], [30, -13, 4], [19, -21, 6], [6, -23, 10], [-6, -21, 15.4], [-15, -18, 22]], tilt = -.3, MX = -24, MY = -15;
        const lip = (x, y, wide) => { const c = cos(tilt), q = sin(tilt), u = ((x - MX) * c + (y - MY) * q) / (13.6 * wide), v = ((y - MY) * c - (x - MX) * q) / (27.4 * wide), a = atan2(v, u), lobe = abs(sin(a * 4 + .3)), dent = max(0, 1 - abs(a + 1.95) * 3); return {u, v, a, r: hypot(u, v) / (.93 + .1 * lobe ** .7 - .09 * dent)}; };
        const flower = wide => { const fn = (x, y) => { const o = lip(x, y, wide); return {d: (o.r - 1) * 13, nx: o.u, ny: o.v}; }; fn.box = [-46, -48, 4, 18]; return fn; };
        const inner = wide => (x, y) => { const o = lip(x, y, wide), rib = abs(sin(o.a * 4 + .3 + (1 - o.r) * .7)); if (o.r > .9) return (o.a > 1.9 || o.a < -.9 && o.a > -3) ? .34 : .06; if (o.r > .84) return -.3; const deep = hypot(o.u - .42, o.v + .06); return deep < .3 ? CHEST[4] : (deep < .42 ? -.34 : -.16 + deep * .22) + (rib < .16 && o.r > .3 ? -.17 : rib > .93 && o.r > .45 && o.v > .1 ? .15 : 0); };
        const seams = (x, y) => { const back = hypot(x - 24, y + 12), a = atan2(y + 14, x - 27); return x < 17 && back > 14 ? abs((a * 5.2 + 40 + back * .012) % 1 - .5) < .055 + .5 / back ? -.24 : 0 : 0; };
        const horn = once(() => [.95, 1, 1.05].map((wide, n) => pic(112, 106,
            [R(5, -27, 48, -27, 48, -23, 44, 8, 45, 38, 44, 43, 48, 43, 48, 40, 52, 8, 52.6, -24, 52), CHEST, {v: -.04}], [cut(R(6, -23, 29, -23, 29, 6, 28, 38, 29.4, 39.6, 32, 38.4, 40, 39, 46, 8, 46.6, -22, 46, -23.4, 38), E(39, 28.6, 2.6, 2)), CHEST, {tex: (x, y) => { const o = max(abs(x - 8) - 21, (abs(y - 37.4) - 4.6 + .6 * sin(x * .4)) * 2.2); return abs(o) < 1 ? BRASS[1] : hypot((x - 8) / 9, (y - 37.4) / 3) < 1 ? (hypot((x - 8) / 5, (y - 37.4) / 1.6) < 1 ? -.1 : BRASS[2]) : .12 * sin(y * 1.9 + 2 * sin(x * .13)); }}],
            [S(5, [37, 40, 1.7], [44, 39, 1.7], [48, 42, 1.7], [47, 48, 1.7], [50, 50.4, 2.3]), BRASS], [S(6, ...WAY.map(([x, y, r], k) => [x - (k > 5 ? (wide - 1) * 30 : 0), y, r * (k > 4 ? 1 + (wide - 1) * .8 : 1)])), BRASS, {v: -.03, tex: seams}], [E(31, 27, 5.4, 3), BRASS, {v: -.08}], [flower(wide), CHEST, {tex: (x, y) => { const v = inner(wide)(x, y), o = lip(x, y, wide); return o.r > .84 ? BRASS[o.r <= .9 ? 3 : v > .2 ? 0 : n > 1 && o.v < 0 ? 0 : 1] : v; }}])));
        const disc = once(() => [0, 1, 2, 3].map(f => pic(70, 20, [E(0, 0, 32, 7), CHEST, {v: -.2, tex: (x, y) => { const r = hypot(x, y * 4.4); if (r < 9) return BRASS[1]; const a = (atan2(y * 4.4, x) + TAU + f * PI / 4) % PI; return a < .3 ? .3 : r % 6 < 1.2 ? .12 : 0; }}])));
        boss('gramophone', 73, [{id: 'horn', x: -26, y: -12, w: 40, h: 46, weak: true}, {id: 'box', x: 8, y: 36, w: 60, h: 22}], [...BRASS, ...CHEST], {
            w: 108, h: 104, gift: 'echo', signs: {song: b => [within(b.t, GROOVE, .8, 3.2), -32, -10], skip: b => [until(b.t, GROOVE, 3.9), -32, -10]}, move(t, phase, out) { out.x = 98 + 32 * sin(t * .45); out.y = 70 + (skips(t) ? round(sin(t * 11)) : 0); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % GROOVE; if (settled(b)) return; if (k > .8 && k < 3.4 && api.every(k - .8, dt, .2 - api.level * .02)) { const j = floor((k - .8) / .2) % 5; for (let i = 0; i < 1 + api.level; i++) api.shoot(-32, -8, k * .9 + j * .5 + i * TAU / (1 + api.level), 48); } for (const at of [3.9, 4.15, 4.4]) if ((at < 4 || api.level && at < 4.3 || api.level > 1) && past(b.t, dt, GROOVE, at)) fan(api, -32, -8, DOWN - .15, 6 + api.level, .22, 60); },
            draw(ctx, b, t) { const {x, y} = b, f = skips(b.t) ? floor(t * 4) & 1 : floor(t * 6) & 3; shade(ctx, x + 6, 150, 34); put(ctx, disc()[f], x + 8, y + 27); const k = b.t % GROOVE; put(ctx, horn()[settled(b) || k < .5 ? 1 : k < .8 ? 0 : skips(b.t) ? (k * 4 | 0) % 2 ? 0 : 2 : 1 + round(sin(b.t * 6.3))], x, y); for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; if (b.t % GROOVE < 3.4 && !settled(b)) { const nx = round(x - 42 - k * 18), ny = round(y - 20 - k * 16 + 3 * sin(k * 9 + i)); ctx.fillStyle = BRASS[1]; ctx.fillRect(nx, ny, 3, 3); ctx.fillRect(nx + 2, ny - 6, 1, 7); } } spark(ctx, b, x - 28, y - 12, 12); }
        });

        /* It gives every hat back. It has not once given back the right one. */
        own('hats');
        const TOSS = 3.8, HATS = [[-24, -34], [24, -34], [-34, -12], [34, -12]], away = (b, i) => { const k = b.t % TOSS - .9 - i * .22; return k > 0 && k < 2 ? sin(k / 2 * PI) : 0; };
        /* Bent over steam, all of it: no arm is straight and no two are alike. lift: how far each side has its arms up, -1 (about to throw) to 1. */
        const stand = once(() => [[0, 0], [-1, 0], [1, -1], [0, 1], [0, -1]].map(([l, r]) => {
            const arm = (s, y, far, up, k) => S(6, [s, y, 2.3], [s * far * .36, y + 5 - k, 2.2], [s * far * .74, y + 3.4 - k * 3, 2], [s * far, y - 6 - k * 5, 1.8], [s * (far - 1.6), y - 6 - up - k * 5, 1.6], [s * (far - 6), y - 5 - up - k * 5, 1.5], [s * (far - 5.4), y - 2 - up - k * 5, 1.7]);
            const leg = s => S(6, [s, 26, 2.8], [s * 9, 33, 2.7], [s * 15, 43, 2.4], [s * 21, 50.4, 2.3], [s * 27, 50.6, 2], [s * 27.6, 47, 1.9]);
            return pic(96, 118, [S(5, [2, 30, 2], [7, 38, 2], [8, 50, 2.2]), POLE, {v: -.2}], [O(0, 31, 11.6, 2.6), POLE, {v: -.08}], [leg(-1), POLE], [leg(1), POLE, {v: -.08}],
                [S(6, [.6, -47, 2.6], [-.8, -30, 3], [.8, -10, 3.4], [-.4, 12, 3.3], [.4, 30, 3.8], [0, 38, 2.6]), POLE, {v: .06, tex: (x, y) => abs(y + 24) < .8 || abs(y - 3) < .8 || abs(y - 21) < .8 ? -.3 : hypot(x - 1, y - 13) < 1.3 ? -.3 : 0}], [arm(-1, -20, 25, 5, l), POLE], [arm(1, -21, 24, 6, r), POLE, {v: -.05}], [arm(-1, 4, 35, 6, l), POLE], [arm(1, 3, 34, 5, r), POLE, {v: -.05}], [E(.4, -48, 4.6, 4), POLE, {v: .06}], [E(.2, -53, 2.4, 2.6), POLE, {v: .1}]);
        }));
        const hatty = once(() => [
            pic(38, 30, [R(6, -17, 5, -8, 7, 6, 7, 16.6, 3.6, 17, 6.4, 8, 10.4, -6, 10.6, -16, 8), FELT], [R(6, -9.6, 7, -10.4, -4, -11.6, -11, -4, -12.4, 1, -10.8, 7, -12.6, 11.4, -10, 9.6, -2, 9.4, 7), FELT, {tex: (x, y) => { const q = y - .06 * x * x * .3; return q > 1.6 && q < 5.4 ? x > 4 && x < 7.4 ? SATIN[1] : FELT[0] : hypot((x - 3) / 6, (y + 9.4) / 1.6) < 1 ? -.24 : 0; }}]),
            pic(38, 24, [R(6, -16, 4, -8, 6.4, 6, 6.6, 16, 3, 16.6, 6, 7, 9.6, -7, 9.4, -16.4, 7), SATIN], [R(6, -10, 6.4, -9.8, -2, -5, -8.6, 2, -9.6, 8.4, -5, 9.8, 2, 9.4, 6.6), SATIN, {tex: (x, y) => y > 2.4 - .02 * x * x && y < 6 ? -.4 : hypot((x + 4) / 2.6, (y + 5) / 1.4) < 1 ? .2 : 0}]),
            pic(40, 26, [R(6, -18, 3, -8, 6.6, 5, 7, 17, 5, 18.4, 7.4, 8, 10.6, -6, 10, -17, 7), BRASS, {v: -.12}], [R(6, -9.4, 7, -10, 0, -8.6, -7.6, -4.6, -9, -.6, -5.6, 4, -9.6, 8.6, -7, 9.4, 1, 9.2, 7), BRASS, {v: -.12, tex: (x, y) => y > 1.8 && y < 5.4 ? BRASS[3] : abs(x + .4 - y * .1) < .8 && y < 0 ? -.2 : 0}], [S(5, [8, 3, 1.4], [11.6, -3, 1.7], [11, -9, .9]), FELT]),
            pic(38, 24, [R(6, -15, 6, -14, -1, -8, -7.4, 1, -8.6, 9, -6, 14.6, 0, 15.6, 6, 4, 7.6), CHEST, {v: .12, tex: (x, y) => abs((x + y * .3 + 60) % 7 - 3) < .55 || abs((y - x * .06 + 60) % 6 - 3) < .5 ? -.14 : 0}], [R(6, -17.6, 7.4, -14, 4.4, -5, 5, 1, 7.4, -5, 9.8, -15, 9.8), CHEST, {v: -.04}], [E(.4, -8.4, 1.8, 1.4), CHEST]) ]);
        boss('hats', 91, [{id: 'stand', x: 0, y: 6, w: 30, h: 70, weak: true}], [...POLE, ...FELT, ...SATIN, ...BRASS, ...CHEST], {
            w: 94, h: 116, gift: 'bloom', signs: {toss: b => { const i = clamp(floor((b.t % TOSS - .5) / .22), 0, 3); return [within(b.t, TOSS, .9, 1.7), ...HATS[i]]; }, back: b => [until(b.t, TOSS, 3.1), 0, 26]}, move(t, phase, out) { out.x = 90 + 34 * sin(t * .5); out.y = 84 + round(sin(t * 3)); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; HATS.forEach(([x, y], i) => { if (past(b.t, dt, TOSS, .9 + i * .22)) { const s = x < 0 ? -1 : 1; for (let j = 0; j < 2 + api.level; j++) api.shoot(x, y, DOWN - s * (.55 - j * .28), 58 - j * 5, {turn: s * .24}); } }); if (past(b.t, dt, TOSS, 3.1)) fan(api, 0, 26, api.aim(0, 26), 5 + api.level * 2, .24, 62); },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % TOSS, pose = settled(b) ? 0 : k > .5 && k < .95 ? 1 : k < 1.16 && k > .9 ? 3 : k < 1.4 && k > .9 ? 4 : k < 1.8 && k > .9 ? 2 : 0; shade(ctx, x, 138, 30); put(ctx, stand()[pose], x, y); HATS.forEach(([hx, hy], i) => { const a = away(b, i), s = hx < 0 ? -1 : 1; put(ctx, hatty()[i], x + hx + s * a * 14, y + hy - 7 - a * 12 + round(sin(t * 3 + i) * .6)); }); peep(ctx, x - 5, y - 2, clamp(((b.ship || 90) - x) / 60, -1, 1), 0, 3); peep(ctx, x + 5, y - 2, clamp(((b.ship || 90) - x) / 60, -1, 1), 0, 3); spark(ctx, b, x, y + 12, 8); }
        });
        return made;
    }
    return {parts, bosses, NAMES};
});

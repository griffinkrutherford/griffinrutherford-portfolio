/*
 * The sections and the small bosses of six more of the later worlds: the birthday, the fair of opposites, the station, the paper weather,
 * the paper stars and the neighbors. Built like shooter-late-a.js, with its tools.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-late-a.js'), require('./shooter-brush.js')); else root.ShooterLateB = make(root.ShooterLong, root.ShooterLateA, root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (Long, late, brush) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, PI, atan2} = Math, TAU = PI * 2, DOWN = PI / 2, {E, B, P, L, O, cut, both} = brush;

    const NAMES = {chameleon: 'Blowout', cake: 'Corner Piece', chair: 'Seat\'s Taken', seesaw: 'Weight Limit', bumpers: 'No Fault', ducks: 'Sitting Ducks', turnstile: 'Exact Fare', runner: 'Running Late', hammock: 'Upper Berth', cloudlet: 'Partly Cloudy', rooster: 'North-ish', press: 'Under Pressure', twins: 'Twins, I Hear', whale: 'Big Dipper', rocker: 'In Retrograde', poodle: 'Just a Trim', phone: 'On Hold', mailbox: 'Junk Mail'};

    const parts = tools => { const {row, enter, steps} = late.words(tools); return {
        /* Many Happy Returns. */
        '10-1': [OWN, {hell: ['flower'], dives: 1.3, fire: 0.8, grid: ['.k.hh.k.', 'wwcwwcww', 'ggggsggg'], entries: enter('swoop conga')},
            {mini: 'chameleon', rules: {}},
            {hell: ['fan'], speed: 64, fire: 0.8, waves: row('0 wing conga 8 .24, 4 drifter weave 7 .3, 7.5 heavy cross 2 .9, 10 wing ~conga 8 .24, 13.5 splitter slide 5 .42, 16.5 drifter ~weave 7 .3')},
            {save: true, hell: ['ring', 'curtain'], dives: 1.4, fire: 0.8, grid: ['h.k..k.h', 'wwwccwww', 'gg.ss.gg', '.gg..gg.'], entries: enter('conga coil side')}],
        '10-2': [OWN, {mini: 'cake', rules: {}},
            {hell: ['flower'], dives: 1.4, fire: 0.8, grid: ['.khhhhk.', 'wwwccwww', 'gsg..gsg', '.g.gg.g.'], entries: enter('orbit conga fall')},
            {save: true, hell: ['ring'], speed: 68, fire: 0.8, waves: row('0 drifter conga 8 .26, 4 splitter weave 5 .4, 7 wing ~conga 8 .22, 10.5 heavy slide 3 .7, 13 drifter ~plunge 8 .26')}],
        '10-3': [OWN, {mini: 'chair', rules: {}}, steps('conga eight+ rose'), steps('petals+ ~conga halo')],
        /* Opposites Fair. */
        'k2c-1': [OWN, {full: 66, hell: ['curtain'], dives: 1.2, fire: 0.8, grid: ['.h.kk.h.', 'wwwccwww', 'gs.gg.sg'], entries: enter('coaster side')},
            {mini: 'seesaw', rules: {}},
            {full: 66, hell: ['fan'], speed: 60, fire: 0.5, waves: row('0 drifter coaster 7 .3, 4 wing bumps 7 .26, 8 heavy cross 2 .9, 10.5 splitter weave 5 .42, 14 wing ~bumps 7 .26, 17.5 drifter ~coaster 7 .3, 21 heavy ~slide 2 .9, 23.5 wing coaster 8 .24, 27 drifter ~weave 7 .3')},
            {save: true, full: 66, hell: ['ring'], dives: 1.3, fire: 0.53, grid: ['k.hkkh.k', '.wwccww.', 'ggg..ggg', '..s..s..'], entries: enter('ferris swoop side')}],
        'k2c-2': [OWN, {mini: 'bumpers', rules: {}},
            {full: 66, hell: ['curtain'], dives: 1.3, fire: 0.8, grid: ['.kh..hk.', 'wwgccgww', 'g.g..g.g', 'ss....ss'], entries: enter('coaster ferris orbit')},
            {save: true, full: 66, hell: ['fan'], speed: 66, fire: 0.5, waves: row('0 wing bumps 8 .24, 3.5 drifter coaster 7 .3, 7.5 heavy cross 3 .7, 10 wing ~coaster 8 .24, 14 splitter ~bumps 5 .4')}],
        'k2c-3': [OWN, {mini: 'ducks', rules: {}},
            {full: 66, hell: ['ring', 'fan'], dives: 1.3, fire: 0.5, rules: {poles: true}, grid: ['h..kk..h', 'wwwccwww', '.gggggg.', 's..gg..s'], entries: enter('side ferris coaster')}],
        /* Rush Hour. */
        'k4b-1': [OWN, {full: 90, hell: ['ring'], dives: 1.1, fire: 0.8, grid: ['k..hh..k', 'wwwccwww', 'gg.ss.gg'], entries: enter('fall platform')},
            {mini: 'turnstile', rules: {}},
            {full: 90, hell: ['fan'], speed: 56, fire: 0.8, waves: row('0 wing platform 6 .34, 5 drifter weave 7 .3, 9 splitter ~platform 5 .42, 13 heavy cross 2 .9, 16 wing nave 6 .34')},
            {save: true, full: 90, hell: ['ring'], dives: 1.2, fire: 0.8, grid: ['.h.kk.h.', 'wwwccwww', 'sg.gg.gs', 'gg....gg'], entries: enter('platform side coil')}],
        'k4b-2': [OWN, {mini: 'runner', rules: {}},
            {full: 90, hell: ['flower'], dives: 1.2, fire: 0.43, rules: {trains: {every: 3.6, speed: 74}}, grid: ['k.h..h.k', 'wwwccwww', '.gsggsg.', 'g..gg..g'], entries: enter('fall platform swoop')},
            {save: true, full: 90, hell: ['curtain'], speed: 62, fire: 0.74, waves: row('0 drifter nave 6 .34, 4.5 wing weave 8 .24, 8 splitter platform 5 .42, 12 heavy cross 2 .9, 14.5 wing ~weave 8 .24, 18 drifter ~nave 6 .34')}],
        'k4b-3': [OWN, {mini: 'hammock', rules: {}}, steps('halo ~car2 petals', 6.8, .3), steps('eight ~car1 rose', 6.8, .3)],
        /* Paper Weather. */
        'k1c-1': [OWN, {full: 74, hell: ['fan'], dives: 1.2, fire: 0.68, grid: ['.hk..kh.', 'wwwccwww', 'ggs..sgg'], entries: enter('gust swoop')},
            {mini: 'cloudlet', rules: {}},
            {full: 74, hell: ['fan'], speed: 56, fire: 0.54, waves: row('0 wing gust 8 .24, 4 drifter plunge 7 .3, 7.5 heavy slide 2 .9, 10 wing ~gust 8 .24, 14 splitter cross 5 .42, 17 drifter ~plunge 7 .3, 20.5 rock 4 .5 40-140-90-60, 23 wing cross 8 .24, 26 splitter ~gust 5 .42')},
            {save: true, full: 74, hell: ['ring', 'curtain'], dives: 1.3, fire: 0.59, grid: ['c.k..k.c', 'hwwwwwwh', '.gg..gg.', 'gg.ss.gg'], entries: enter('fold gust orbit')}],
        'k1c-2': [OWN, {mini: 'rooster', rules: {}},
            {full: 74, hell: ['ring'], dives: 1.3, fire: 0.5, rules: {fold: {first: 5}}, grid: ['.kh..hk.', 'wwwccwww', 'gsg..gsg', '..gggg..'], entries: enter('gust side fold')},
            {save: true, full: 74, hell: ['fan'], speed: 62, fire: 0.5, waves: row('0 wing gust 8 .24, 3.5 drifter slide 7 .3, 7 splitter ~gust 5 .42, 10.5 heavy cross 2 .9, 13 wing ~plunge 8 .24')}],
        'k1c-3': [OWN, {mini: 'press', rules: {}}, steps('garland petals+ ~garland'), steps('rose garland+ halo')],
        /* The Paper Zodiac. */
        'k2b-1': [OWN, {mini: 'twins', rules: {}},
            {full: 66, hell: ['curtain'], speed: 58, fire: 0.8, waves: row('0 wing zigzag 7 .26, 4 drifter crease 7 .3, 8 splitter ~zigzag 5 .42, 11.5 heavy cross 2 .9, 14 drifter ~crease 7 .3, 17.5 wing arch 7 .42, 22 heavy ~cross 2 .9, 25 drifter zigzag 6 .42, 29 wing ~arch 6 .42')},
            {save: true, full: 66, hell: ['ring', 'fan'], dives: 1.3, fire: 0.66, grid: ['k..hh..k', 'wwcwwcww', 'gg.ss.gg', '.gg..gg.'], entries: enter('crease swoop zigzag')}],
        'k2b-2': [OWN, {mini: 'whale', rules: {}},
            {full: 66, hell: ['fan'], speed: 56, fire: 0.59, rules: {chart: true}, waves: row('0 drifter weave 7 .3, 3.5 wing zigzag 7 .26, 7.5 heavy cross 2 .9, 10 splitter ~crease 5 .42, 13.5 wing ~zigzag 7 .26, 17 rock 4 .5 40-140-70-110, 19 drifter ~weave 7 .3')},
            {save: true, full: 66, hell: ['ring'], dives: 1.2, fire: 0.5, rules: {chart: true}, grid: ['..hkkh..', 'wwcwwcww', 'gg.ss.gg'], entries: enter('zigzag orbit')}],
        'k2b-3': [OWN, {mini: 'rocker', rules: {}},
            {full: 50, hell: ['flower'], dives: 1.3, fire: 0.5, grid: ['.h.kk.h.', 'wwwccwww', 'gsggggsg', 'g..gg..g'], entries: enter('side crease orbit')},
            {save: true, full: 66, hell: ['ring'], speed: 64, fire: 0.5, waves: row('0 drifter zigzag 7 .3, 4 wing crease 7 .26, 8 heavy slide 2 .9, 10.5 splitter ~zigzag 5 .5, 14 wing ~crease 6 .5, 19 drifter cross 6 .5')}],
        /* Small Talk. */
        'k4c-1': [OWN, {full: 90, hell: ['curtain'], dives: 1.1, fire: 0.8, grid: ['.k.hh.k.', 'wwgccgww', 's.gggg.s'], entries: enter('side platform')},
            {mini: 'poodle', rules: {}},
            {full: 90, hell: ['fan'], speed: 44, fire: 0.61, waves: row('0 wing platform 6 .4, 5 drifter weave 6 .34, 10 splitter ~platform 4 .5, 14.5 heavy cross 2 .9, 18 wing slide 6 .32, 21.5 drifter ~platform 6 .34, 26 splitter ~weave 5 .42')},
            {save: true, full: 90, hell: ['ring'], dives: 1.2, fire: 0.58, grid: ['h.k..k.h', '.wwccww.', 'gg.gg.gg', '.gs..sg.'], entries: enter('platform swoop fall')}],
        'k4c-2': [OWN, {mini: 'phone', rules: {}},
            {full: 90, hell: ['curtain'], dives: 1.2, fire: 0.8, rules: {talk: {marks: true}}, grid: ['.kh..hk.', 'wwwccwww', 'ggs..sgg'], entries: enter('side platform coil')},
            {save: true, full: 90, hell: ['fan'], speed: 40, fire: 0.8, waves: row('0 drifter platform 6 .4, 5 wing weave 7 .3, 9 splitter ~platform 4 .5, 13 heavy cross 2 .9')}],
        'k4c-3': [OWN, {mini: 'mailbox', rules: {}}, steps('wave petals+ ~wave'), steps('rose wave halo')],
    }; };

    function bosses(tools) {
        const {once, own, put, clamp, smooth, DARK, WHITE} = tools, {CREAM, RED, BLUE, TEAL, GREEN, GOLD, PINK, VIOLET, STEEL, BROWN, INK} = late.RAMPS;
        const {made, pic, boss, fan, ring, past, peep, spark, line, cord, turned, sized, settled, until, within, BIG} = late.kit(tools, NAMES);

        /* ---------- Many Happy Returns ---------- */

        /* It has swallowed the party blower, and now it cannot say anything without it. */
        own('chameleon');
        const BLOW = 4, long = t => { const k = t % BLOW; return k < 1.4 ? 0 : k < 2 ? smooth((k - 1.4) / .6) : k < 2.7 ? 1 : k < 3 ? 1 - smooth((k - 2.7) / .3) : 0; };
        const chameleon = once(() => pic(112, 76, [L([-52, 22, 3], [0, 25, 4], [52, 20, 3]), BROWN], [L([30, 6, 7], [42, 6, 6], [48, -4, 5], [42, -13, 4], [34, -10, 3.4], [36, -3, 2.6]), GREEN, {tex: (x, y) => (x + y + 90) % 9 < 2.4 ? -.26 : 0}],
            [L([-18, 4, 13], [4, -3, 15], [28, 5, 10]), GREEN, {tex: (x, y) => y < -12 && round(x) % 4 < 2 ? .2 : hypot((x + 90) % 13 - 6, y - 2) < 2.4 ? '#ffd46c' : y > 9 ? .22 : 0}], [L([-10, 12, 4], [-15, 21, 3.4], [-20, 22, 2.4]), GREEN], [L([18, 12, 4], [23, 21, 3.4], [17, 23, 2.4]), GREEN],
            [P(-14, -14, -24, -20, -42, -2, -36, 9, -16, 13), GREEN, {v: .06}], [L([-40, 5, 1], [-26, 8, 1]), GREEN, {v: -.5, flat: true}], [E(-27, -5, 7, 7), GREEN, {v: .16}], [P(-21, -37, -30, -15, -12, -16), PINK, {tex: (x, y) => (y + x * .5 + 90) % 7 < 3 ? BLUE[1] : 0}], [E(-21, -38, 3, 3), GOLD]));
        boss('chameleon', 98, [{id: 'body', x: 0, y: 4, w: 60, h: 34, weak: true}], [...GREEN, ...PINK, ...GOLD], {
            w: 112, h: 80, gift: 'echo', signs: {blow: b => [until(b.t, BLOW, 2), -48 + 34 * (b.s ? b.s.way : 0), 58], bits: b => [until(b.t, BLOW, 3.4), 0, 24]}, start(api) { api.boss.s = {way: 0}; }, move(t, phase, out) { out.x = 100 + 32 * sin(t * .5); out.y = 60 + 2 * sin(t * 2); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (past(b.t, dt, BLOW, 1.3)) b.s.way = clamp((api.ship - b.x + 40) / 70, -.6, 1); if (past(b.t, dt, BLOW, 2)) { const x = -48 + 34 * b.s.way; ring(api, x, 58, 10 + api.level * 3, 50, b.t); if (api.level > 1) ring(api, x, 58, 10, 36, b.t + .3); } if (past(b.t, dt, BLOW, 3.4) || api.level && past(b.t, dt, BLOW, 3.7)) fan(api, 0, 24, DOWN, 5 + api.level, .3, 44, {wobble: .5}); },
            draw(ctx, b, t) { const {x, y} = b, k = long(b.t), way = b.s ? b.s.way : 0, x0 = x - 40, y0 = y + 5; put(ctx, chameleon(), x, y); if (k > .04) { const n = round(k * 26); for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= n; i++) { const u = i / 26, px = x0 - 4 + (way * 34 - 4) * u, py = y0 + 53 * u; ctx.fillStyle = pass ? i % 6 < 3 ? PINK[1] : BLUE[1] : DARK; ctx.fillRect(round(px) - 4 + pass, round(py) - 1 + pass, 9 - pass * 2, 5 - pass * 2); } const u = n / 26; ctx.fillStyle = GOLD[0]; ctx.fillRect(round(x0 + (way * 34 - 4) * u) - 5, round(y0 + 53 * u), 3, 3); } else { for (const [r, c] of [[6, DARK], [5, PINK[1]], [3, BLUE[1]], [1, PINK[1]]]) { ctx.fillStyle = c; ctx.fillRect(round(x0) - 5 - r + 1, round(y0) - r + 1, r * 2 - 2, r * 2); ctx.fillRect(round(x0) - 5 - r, round(y0) - r + 2, r * 2, r * 2 - 2); } } peep(ctx, x - 28, y - 5, sin(t * 1.3), .2, 3); spark(ctx, b, x + 4, y + 2, 12); }
        });

        /* On wheels, because everybody wants to have it at their end of the table. */
        own('cake');
        const cake = once(() => [0, 1, 2].map(n => { const ice = (c, w, y) => ({v: .1, tex: (x, yy) => yy < y + 3 + 2.6 * sin(x * .55) ? .28 : (x + 60) % 9 < 2 && yy > y + 8 ? '#fff8c8' : 0}); return pic(104, 84, [E(-24, 35, 6, 6), INK], [E(24, 35, 6, 6), INK], [B(0, 29, 92, 5, 2), STEEL], [L([44, 28, 1.6], [50, 12, 1.6]), STEEL],
            [B(0, 17, 76, 20, 3), PINK, ice(0, 0, 8)], ...(n < 2 ? [[B(-2, 0, 52, 17, 3), CREAM, {v: .06, tex: (x, y) => y < -4 + 2.4 * sin(x * .6) ? TEAL[1] : abs(y - 5) < 1 && round(x) % 4 < 2 ? RED[1] : 0}]] : [[P(-14, 7, 8, 7, 14, -8, -8, -4), CREAM, {tex: (x, y) => abs(y) < 1.5 ? RED[1] : 0}]]), ...(n < 1 ? [[B(0, -16, 30, 16, 3), VIOLET, {v: .1, tex: (x, y) => y < -19 + 2 * sin(x * .8) ? .3 : 0}]] : []), ...(n < 2 ? [] : [[E(-26, 5, 3, 3), RED], [E(28, 6, 3, 3), RED]])); }));
        const WICKS = [[-31, 2], [31, 2], [-21, -14], [19, -14], [-8, -30], [8, -30]], LIT = 3.8;
        boss('cake', 104, [{id: 'cake', x: 0, y: 12, w: 72, h: 38, weak: true}], [...PINK, ...CREAM, ...VIOLET, ...TEAL], {
            floats: true, w: 104, h: 92, gift: 'bloom', signs: {candle: b => { const i = floor(b.t % LIT / .4) % 6; return [within(b.t, LIT, .6, 2.7), ...WICKS[i % 2]]; }, slice: b => [until(b.t, LIT, 3.4), 0, 30]}, move(t, phase, out) { out.x = 90 + 40 * sin(t * .7) ; out.y = 68; },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % LIT; if (settled(b)) return; if (k > .6 && k < 2.8 && api.every(k - .6, dt, .4 - api.level * .045)) { b.wick = ((b.wick || 0) + 1) % 2; const [x, y] = WICKS[b.wick]; fan(api, x, y, DOWN - (b.wick ? .9 : -.9) * (1 - (k - .6) / 1.4), 1 + min(2, api.level), .3, 56); } if (past(b.t, dt, LIT, 3.4)) for (let r = 0; r < 4 + api.level; r++) for (let i = 0; i <= r; i++) api.shoot((i - r / 2) * 18, 30, DOWN + (i - r / 2) * .05, 68 - r * 7); }, // every row stands in the gaps of the one before, and wide enough that they do not flicker as they pass
            draw(ctx, b, t) { const {x, y} = b, n = b.hp < b.maxHp * .34 ? 2 : b.hp < b.maxHp * .67 ? 1 : 0, count = [6, 4, 2][n]; put(ctx, cake()[n], x, y); for (let i = 0; i < count; i++) { const [cx, cy] = WICKS[i], px = round(x + cx), py = round(y + cy); ctx.fillStyle = DARK; ctx.fillRect(px - 2, py - 4, 5, 9); ctx.fillStyle = i & 1 ? TEAL[0] : GOLD[0]; ctx.fillRect(px - 1, py - 3, 3, 8); ctx.fillStyle = GOLD[2]; ctx.fillRect(px - 1, py - 8 - (floor(t * 3 + i) & 1), 3, 4); ctx.fillStyle = GOLD[0]; ctx.fillRect(px, py - 6, 1, 2); } spark(ctx, b, x, y + 18, 16); }
        });

        /* A folding chair with a jacket on it. The jacket is all it needs. */
        own('chair');
        const SIT = 4, folds = t => { const k = t % SIT; return k > 2.3 && k < 3.5; };
        const chair = once(() => [pic(72, 92, [L([-15, -38, 2], [16, 42, 2]), STEEL], [L([15, -38, 2], [-17, 42, 2]), STEEL, {v: .1}], [B(0, 24, 26, 3, 1), STEEL], [P(-23, 2, 18, 2, 24, 9, -19, 9), BROWN], [B(0, -33, 34, 13, 3), BROWN], [P(-20, -36, -4, -39, 0, -34, 4, -39, 20, -36, 25, -8, 17, -4, 16, 6, -16, 6, -17, -4, -25, -8), BLUE, {tex: (x, y) => abs(x) < .7 && y > -26 ? -.4 : abs(x) < 6 - (y + 36) * .5 ? CREAM[1] : (x + 90) % 8 < 1 ? .14 : 0}], [P(-2, -34, 2, -34, 3, -18, 0, -14, -3, -18), RED], [B(-11, -20, 7, 2), CREAM], [B(-10, -23, 3, 4), GOLD]),
            pic(40, 100, [L([-3, -44, 2], [-3, 46, 2]), STEEL], [L([4, -44, 2], [4, 46, 2]), STEEL], [B(0, -34, 14, 18, 3), BROWN], [B(0, 6, 12, 26, 2), BROWN], [P(-8, -40, 9, -40, 13, 0, 3, 10, -11, 2), BLUE, {tex: (x) => (x + 90) % 5 < 1 ? .14 : 0}], [P(-1, -36, 3, -36, 4, -12, 0, -8, -3, -12), RED])]);
        boss('chair', 52, [{id: 'seat', x: 0, y: -8, w: 44, h: 52, weak: true, open: t => !folds(t)}], [...BLUE, ...STEEL, ...BROWN, ...RED], {
            w: 60, h: 98, gift: 'slow', signs: {unfold: b => [until(b.t, SIT, 3.6), 0, 34], scoot: b => [within(b.t, SIT, 2.4, 3.3), 0, 40]}, move(t, phase, out) { const n = floor(t / SIT), k = t % SIT, at = i => [40, 132, 74, 116, 48, 140][i % 6]; out.x = at(n) + (at(n + 1) - at(n)) * smooth((k - 2.3) / 1.2); out.y = 72 - 14 * sin(clamp((k - 2.3) / 1.2) * PI); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % SIT; if (settled(b)) return; if (k > 2.4 && k < 3.4 && api.every(k - 2.4, dt, .2 - api.level * .02)) for (const s of api.level > 1 ? [-1, 1] : [0]) api.shoot(s * 6, 40, DOWN + s * .3, 44); if (past(b.t, dt, SIT, 3.6)) { fan(api, 0, 34, api.aim(0, 34), 5 + api.level * 2, .22, 66); if (api.level) fan(api, 0, 34, api.aim(0, 34), 4 + api.level * 2, .22, 50); } },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % SIT; if (folds(b.t)) turned(ctx, chair()[1], x, y, round(sin((k - 2.3) / 1.2 * PI) * 3) * TAU / 16); else put(ctx, chair()[0], x, y + (k > 3.5 && k < 3.62 ? 3 : 0)); spark(ctx, b, x + 8, y - 6, 10); }
        });

        /* ---------- Opposites Fair ---------- */

        /* The mouse is the heavy one. It would rather not talk about it. */
        own('seesaw');
        const ROCK = 2.6, tilt = t => { const n = floor(t / ROCK) & 1 ? 1 : -1, k = t % ROCK; return n * (k < .5 ? -1 + 2 * smooth(k / .5) : 1); };
        const ele = once(() => pic(56, 52, [L([17, 4, 1.4], [24, 12, 1.2]), BLUE], [B(-8, 17, 9, 12, 2), BLUE], [B(9, 17, 9, 12, 2), BLUE], [E(2, 3, 18, 14), BLUE, {v: .06}], [L([-16, -4, 9], [-20, 6, 4], [-25, 12, 3], [-24, 3, 2.6], [-27, -3, 2.4]), BLUE], [E(-9, -5, 8, 10), BLUE, {v: .14}], [P(-24, 7, -31, 10, -23, 11), CREAM], [P(-24, -16, -8, -19, -11, -10, -23, -9), RED], [B(-15, -17, 16, 3, 1), GOLD]));
        const mouse = once(() => pic(36, 40, [L([-10, 10, 1.2], [-17, 4, 1], [-16, -4, 1]), PINK], [E(0, 6, 10, 10), STEEL], [E(4, -6, 8, 7), STEEL, {v: .06}], [E(-3, -13, 5, 5), PINK], [E(9, -13, 5, 5), PINK], [E(12, -5, 2, 2), PINK], [B(0, 9, 19, 5, 1), RED, {tex: x => (x + 40) % 4 < 1.4 ? .3 : 0}], [E(-4, 16, 5, 2.6), PINK], [E(6, 16, 5, 2.6), PINK]));
        const plank = once(() => [0, 1, 2, 3, 4].map(i => pic(136, 52, [P(-62, -3 + (i - 2) * 10, 62, -3 - (i - 2) * 10, 62, 3 - (i - 2) * 10, -62, 3 + (i - 2) * 10), RED, {tex: x => (x + 90) % 20 < 10 ? '#f6e2c0' : 0}])));
        boss('seesaw', 52, [{id: 'left', x: -50, y: 0, w: 36, h: 36, weak: true, open: t => tilt(t) < -.6}, {id: 'right', x: 50, y: 0, w: 30, h: 34, weak: true, open: t => tilt(t) > .6}], [...BLUE, ...STEEL, ...RED, ...CREAM], {
            w: 142, h: 84, gift: 'halo', signs: {thump: b => { const s = floor(b.t / ROCK) & 1 ? 1 : -1; return [until(b.t, ROCK, .5), (b.t % ROCK > .5 ? -s : s) * 50, 40]; }, squeak: (b, level) => level ? [until(b.t, ROCK, 1.7), (floor(b.t / ROCK) & 1 ? 1 : -1) * 50, 30] : null}, move(t, phase, out) { out.x = 90 + 16 * sin(t * .5); out.y = 72; },
            steer(api, phase, out, dt) { const b = api.boss, a = tilt(b.t), s = floor(b.t / ROCK) & 1 ? 1 : -1; b.parts[0].y = -8 - a * 18; b.parts[1].y = -8 + a * 18; if (settled(b)) return; if (past(b.t, dt, ROCK, .5)) { const n = 8 + api.level * 3; for (let i = 0; i < n; i++) api.shoot(s * 50, 38, .2 + (i + .5) / n * (PI - .4), 56 + (i & 1) * (s > 0 ? 14 : 4)); } if (api.level && past(b.t, dt, ROCK, 1.7)) fan(api, s * 50, 30, api.aim(s * 50, 30), api.level + 1, .3, 68); },
            draw(ctx, b, t) { const {x, y} = b, a = tilt(b.t), i = clamp(round(2 - a * 2), 0, 4), px = round(x), py = round(y); for (let k = 0; k < 24; k++) { ctx.fillStyle = DARK; ctx.fillRect(px - 5 - (k >> 1), py + 14 + k, 11 + (k >> 1) * 2, 1); ctx.fillStyle = k % 8 < 4 ? GOLD[1] : GOLD[2]; ctx.fillRect(px - 4 - (k >> 1), py + 14 + k, 9 + (k >> 1) * 2, 1); } put(ctx, plank()[i], x, y + 13); put(ctx, ele(), x - 48, y - 10 - a * 18); put(ctx, mouse(), x + 50, y - 6 + a * 18); peep(ctx, x - 66, y - 15 - a * 18, 0, a > .5 ? 0 : .4, 2); peep(ctx, x + 57, y - 12 + a * 18, 0, a < 0 ? 0 : .5, 2); const o = a < 0 ? b.parts[0] : b.parts[1]; spark(ctx, b, x + o.x, y + o.y + 8, 10); }
        });

        /* Both of them were looking the other way. That is what they will say. */
        own('bumpers');
        const CRASH = 3.8, gapOf = t => { const k = t % CRASH; return k < 1.5 ? 48 + 3 * sin(k * 5) : k < 2.1 ? 48 - 24 * ((k - 1.5) / .6) ** 2 : 24 + 24 * smooth((k - 2.1) / .9); };
        const bumper = once(() => [[1, RED, GREEN], [-1, BLUE, CREAM]].map(([s, c, fur]) => pic(64, 76, [L([s * -18, 6, 1.4], [s * -20, -34, 1.2]), STEEL], [L([s * -6, 0, 6], [s * -5, -10, 5.6]), fur], [E(s * -3, -16, 8, 7), fur], ...(s > 0 ? [[E(-1, -22, 3.4, 3.4), fur], [E(6, -21, 3.4, 3.4), fur]] : [[L([-2, -21, 2], [0, -31, 1.8]), fur], [L([6, -21, 2], [9, -30, 1.8]), fur]]), [L([s * -4, -5, 2.4], [s * 8, -3, 2]), fur], [L([s * 9, 4, 1.4], [s * 12, -4, 1.4], [s * 7, -7, 1.4]), INK],
            [P(s * -25, 0, s * -14, -4, s * -12, 6, s * 14, 5, s * 25, 12, s * 24, 22, s * -26, 22), c, {tex: (x, y) => abs(y - 13) < 1 ? .3 : hypot(x + s * 6, y - 14) < 4.6 ? CREAM[0] : 0}], [B(0, 23, 60, 8, 4), INK, {v: .12}], [E(s * 24, 13, 2.6, 2.6), GOLD])));
        boss('bumpers', 121, [{id: 'left', x: -48, y: 0, w: 44, h: 46, weak: true, open: t => t % CRASH > 2.1 || t % CRASH < 1.2}, {id: 'right', x: 48, y: 0, w: 44, h: 46, weak: true, open: t => t % CRASH > 2.1 || t % CRASH < 1.2}], [...RED, ...BLUE, ...GREEN, ...INK], {
            w: 158, h: 80, gift: 'prism', signs: {bump: b => [until(b.t, CRASH, 2.1), 0, 14], horn: b => [until(b.t, CRASH, 3.1), -48, 24, 48, 24]}, move(t, phase, out) { out.x = 90 + 8 * sin(t * .7); out.y = 66 + 12 * sin(t * .5); },
            steer(api, phase, out, dt) { const b = api.boss, g = gapOf(b.t); b.parts[0].x = -g; b.parts[1].x = g; if (settled(b)) return; if (past(b.t, dt, CRASH, 2.1)) { ring(api, 0, 12, 14 + api.level * 2, 58, b.t * .7); } if (past(b.t, dt, CRASH, 3.1) || api.level && past(b.t, dt, CRASH, 3.4)) for (const s of [-1, 1]) fan(api, s * g, 24, DOWN - s * .2, 3 + (api.level >> 1), .3, 52); },
            draw(ctx, b, t) { const {x, y} = b, g = gapOf(b.t), k = b.t % CRASH, jolt = k > 2.1 && k < 2.5 ? round(3 * sin(k * 11)) : 0; for (const s of [-1, 1]) { const px = round(x + s * g - s * 20); for (let i = 0; i < y - 40; i += 6) { ctx.fillStyle = STEEL[3]; ctx.fillRect(px, i, 1, 4); } put(ctx, bumper()[s < 0 ? 0 : 1], x + s * g, y + (s < 0 ? jolt : -jolt)); peep(ctx, x + s * g + s * 5 - (s > 0 ? 0 : -8), y - 16 + (s < 0 ? jolt : -jolt), k > 2.1 && k < 3 ? s * -.2 : s * .9, k > 2.05 && k < 2.6 ? 1 : 0, 2); } spark(ctx, b, x - g, y + 12, 8); spark(ctx, b, x + g, y + 12, 8); }
        });

        /* Three tin ducks in a row. They have had enough of the whole business and are quacking back. */
        own('ducks');
        const RIDE = 22, duckAt = (t, i) => ((t * RIDE + i * 62) % 186) - 93;
        const duck = once(() => [pic(46, 46, [P(-18, 2, -22, -7, -8, -1), GOLD], [P(-16, -2, 8, -3, 15, 6, 8, 15, -10, 15, -18, 6), GOLD], [L([8, 2, 5], [10, -8, 4]), GOLD], [E(10, -11, 7.6, 7), GOLD, {v: .05}], [P(16, -13, 23, -10, 16, -7), RED], [E(-2, 5, 8, 5, -.2), GREEN], [E(-2, 5, 3, 2, -.2), CREAM], [B(0, 19, 5, 8), STEEL], [B(8, -3, 10, 2.6, 1, -.2), CREAM]), pic(46, 20, [B(0, 3, 34, 5, 2), GOLD], [B(0, 7, 5, 6), STEEL], [E(14, 2, 5, 3), GOLD])]);
        const rail = once(() => pic(180, 26, [B(0, 0, 178, 12), RED, {tex: (x, y) => (x + 90) % 24 < 12 ? '#f6e2c0' : 0}], [B(0, -7, 180, 4, 1), GOLD], ...[-75, -45, -15, 15, 45, 75].map(x => [E(x, 6, 13, 7), RED, {tex: () => ((x + 75) / 30) & 1 ? '#f6e2c0' : 0}])));
        boss('ducks', 55, [0, 1, 2].map(i => ({id: `duck${i}`, x: 0, y: -8, w: 32, h: 32, weak: true, open: (t, a, b) => !b.s || b.s.down[i] < t})), [...GOLD, ...RED, ...GREEN], {
            w: 176, h: 66, gift: 'bloom', signs: {quack: b => { const i = b.s ? b.s.n % 3 : 0; return [until(b.t, 1.5, .9), clamp(duckAt(b.t + .4, i), -72, 72) + 14, -8]; }, row: b => [until(b.t, 6, 5.2), -60, 14, 0, 14, 60, 14]}, start(api) { api.boss.s = {down: [0, 0, 0], hits: [0, 0, 0], n: 0}; }, move(t, phase, out) { out.x = 90; out.y = 68 + 8 * sin(t * .8); },
            steer(api, phase, out, dt) { const b = api.boss, s = b.s; b.parts.forEach((p, i) => { p.x = duckAt(b.t, i); }); if (settled(b)) return; if (past(b.t, dt, 1.5, .9)) { const i = s.n++ % 3, p = b.parts[i], x = clamp(p.x, -72, 72) + 14; if (s.down[i] < b.t) fan(api, x, -6, api.aim(x, -6), 3 + api.level, .24, 62); else fan(api, x, 0, DOWN, 2, .8, 44); } if (past(b.t, dt, 6, 5.2)) { const gap = 1 + floor(api.random() * 7); for (let i = 0; i < 10; i++) if (i !== gap && i !== gap + 1) api.shoot(-81 + i * 18, 14, DOWN, 46 + api.level * 3); } },
            hit(api, p) { const s = api.boss.s, i = +p.id.slice(4); if (++s.hits[i] >= 4) { s.hits[i] = 0; s.down[i] = api.boss.t + 1.3; } return ''; },
            draw(ctx, b, t) { const {x, y} = b, s = b.s; for (let i = 0; i < 3; i++) { const p = b.parts[i], dx = duckAt(b.t, i), flat = s && s.down[i] > b.t; put(ctx, duck()[flat ? 1 : 0], x + dx, y + (flat ? 4 : -9 + round(sin(t * 5 + i * 2)))); if (!flat) { peep(ctx, x + dx + 11, y - 20 + round(sin(t * 5 + i * 2)), .3, 0, 2); if (p && p.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x + dx) - 6, round(y) - 4, 10, 3); } } } put(ctx, rail(), x, y + 16); }
        });

        /* ---------- Rush Hour ---------- */

        /* It takes exact change only, and it has all the time in the world. */
        own('turnstile');
        const TURN = .85, blocked = t => { const a = ((t * TURN - DOWN) % (TAU / 3) + TAU / 3) % (TAU / 3); return min(a, TAU / 3 - a) < .36; }, COINS = 4.4;
        const post = once(() => pic(76, 96, [B(0, 24, 40, 44, 4), STEEL, {tex: (x, y) => abs(x) < 13 && abs(y - 31) < 7 ? abs(x) < 11 && abs(y - 31) < 5 ? '#1e2046' : .2 : 0}], [B(0, 45, 54, 6, 2), INK], [P(-26, -26, 26, -26, 21, 6, -21, 6), BLUE, {tex: (x, y) => y < -21 ? .24 : 0}], [B(0, -31, 60, 9, 4), GOLD], [E(-20, -34, 5, 5), RED], [E(20, -34, 5, 5), GREEN], [B(0, -36, 12, 2.4, 1), INK], [E(0, -6, 11, 11), STEEL, {v: .1}]));
        boss('turnstile', 52, [{id: 'hub', x: 0, y: -6, w: 26, h: 26, weak: true, open: t => !blocked(t)}], [...STEEL, ...BLUE, ...GOLD, ...RED], {
            w: 88, h: 92, gift: 'echo', signs: {coins: b => [within(b.t, COINS, .8, 3.2), 0, -6], change: b => [until(b.t, COINS, 4), 0, 32]}, move(t, phase, out) { out.x = 90 + 36 * sin(t * .5); out.y = 72; },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % COINS; if (settled(b)) return; if (k > .8 && k < 3.3 && api.every(k - .8, dt, .34 - api.level * .04)) for (let i = 0; i < 3; i++) { const a = b.t * TURN + i * TAU / 3; api.shoot(cos(a) * 34, -6 + sin(a) * 34, a + .5, 48); } if (past(b.t, dt, COINS, 4)) { api.shoot(0, 32, api.aim(0, 32), 60, BIG); fan(api, 0, 32, api.aim(0, 32), 4 + api.level * 2, .3, 48); } },
            draw(ctx, b, t) { const {x, y} = b; put(ctx, post(), x, y); for (let i = 0; i < 3; i++) { const a = b.t * TURN + i * TAU / 3; cord(ctx, x + cos(a) * 9, y - 6 + sin(a) * 9, x + cos(a) * 34, y - 6 + sin(a) * 34, 4, STEEL[1]); ctx.fillStyle = RED[1]; ctx.fillRect(round(x + cos(a) * 34) - 3, round(y - 6 + sin(a) * 34) - 3, 6, 6); } const ok = !blocked(b.t); ctx.fillStyle = DARK; ctx.fillRect(round(x) - 5, round(y) - 11, 10, 10); ctx.fillStyle = ok ? GOLD[1] : INK[1]; ctx.fillRect(round(x) - 4, round(y) - 10, 8, 8); spark(ctx, b, x, y - 6, 8); }
        });

        /* A large coffee with a meeting at nine. It is ten past. */
        own('runner');
        const DASH = 2.5, runs = t => t % DASH < 1.5, stops = [46, 128, 70, 142, 38, 108];
        const paper = once(() => pic(60, 66, [P(-17, -18, 17, -18, 12, 24, -12, 24), CREAM, {v: .06, tex: (x, y) => y > -6 && y < 13 ? BROWN[(round(x) + 40) % 5 < 1 ? 3 : 2] : 0}], [B(0, -20, 40, 5, 2), INK, {v: .1}], [B(0, -24, 32, 5, 2), INK, {v: .16}], [B(6, -27, 6, 2, 1), INK], [P(-3, -7, 3, -7, 4, -2, -4, -2), RED], [B(0, -9, 20, 2.4, 1), CREAM, {v: .2}]));
        boss('runner', 42, [{id: 'cup', x: 0, y: -4, w: 36, h: 46, weak: true}], [...CREAM, ...BROWN, ...RED, ...INK], {
            w: 66, h: 88, gift: 'halo', signs: {spill: b => [until(b.t, DASH, 1.5), (stops[(floor(b.t / DASH) + 1) % 6] > stops[floor(b.t / DASH) % 6] ? 1 : -1) * 16, -22], steam: (b, level) => level ? [until(b.t, DASH, 2.2), 0, -20] : null}, move(t, phase, out) { const n = floor(t / DASH), k = min(1, t % DASH / 1.5); out.x = stops[n % 6] + (stops[(n + 1) % 6] - stops[n % 6]) * k; out.y = 72 + (k < 1 ? 3 * abs(sin(t * 6)) : 0); },
            steer(api, phase, out, dt) { const b = api.boss, n = floor(b.t / DASH), s = stops[(n + 1) % 6] > stops[n % 6] ? 1 : -1; if (settled(b)) return; if (past(b.t, dt, DASH, 1.5)) for (let r = 0; r < 2 + (api.level > 1); r++) for (let i = 0; i < 4 + api.level; i++) api.shoot(s * 16, -18, DOWN - s * (.1 + i * .24 + r * .12), 74 - r * 14 - i * 2); if (api.level && past(b.t, dt, DASH, 2.2)) fan(api, 0, -18, api.aim(0, -18), 1 + api.level, .4, 50); },
            draw(ctx, b, t) { const {x, y} = b, go = runs(b.t), n = floor(b.t / DASH), s = stops[(n + 1) % 6] > stops[n % 6] ? 1 : -1, sway = go ? -s * 4 : s * round(4 * max(0, 1 - (b.t % DASH - 1.5) * 2)); for (const q of [-1, 1]) { const a = go ? t * 11 + (q > 0 ? PI : 0) : q * .9, fx = x + q * 5 + (go ? 9 * sin(a) : q * 2), fy = y + 38 - (go ? max(0, 6 * cos(a)) : 0); cord(ctx, x + q * 6, y + 21, (x + q * 6 + fx) / 2 + s * 3, y + 30, 3, INK[1]); cord(ctx, (x + q * 6 + fx) / 2 + s * 3, y + 30, fx, fy, 3, INK[1]); ctx.fillStyle = DARK; ctx.fillRect(round(fx) - 4, round(fy) - 1, 9, 5); ctx.fillStyle = BROWN[2]; ctx.fillRect(round(fx) - 3 + (s > 0 ? 1 : 0), round(fy), 7, 3); }
                put(ctx, paper(), x + sway * .3, y - 4); for (let i = 0; i < 9; i++) { ctx.fillStyle = RED[i % 3 ? 1 : 2]; ctx.fillRect(round(x - s * i * (go ? 2.4 : .3)) - 2, round(y - 7 + i * (go ? .8 : 2.2) + (go ? 2 * sin(t * 11 - i) : 0)), 4, 3); } for (let i = 0; i < 4; i++) { const k = (t * .8 + i / 4) % 1; ctx.fillStyle = k < .5 ? CREAM[0] : STEEL[1]; ctx.fillRect(round(x + 6 - s * k * (go ? 18 : 3) + 2 * sin(k * 7 + i)), round(y - 32 - k * 14), 2, 2); } peep(ctx, x - 6 + s * 2, y + 4, s * .8, 0, 3); peep(ctx, x + 6 + s * 2, y + 4, s * .8, 0, 3); spark(ctx, b, x, y + 12, 12); }
        });

        /* Reserved. It has been reserved since the winter before last. */
        own('hammock');
        const SNORE = 4.4;
        const bear = once(() => pic(140, 76, [P(-66, -28, -48, -4, -20, 10, 18, 11, 48, -4, 66, -28, 58, 0, 30, 24, -26, 24, -56, 2), GREEN, {tex: (x, y) => (x + y * 2 + 200) % 9 < 1 || (x - y * 2 + 300) % 9 < 1 ? -.24 : 0}], [E(4, 0, 32, 15), BROWN], [E(6, -4, 20, 9), CREAM, {v: -.04}], [L([28, -4, 6], [45, -14, 6]), BROWN], [E(47, -17, 6, 7), BROWN], [E(47, -18, 3, 4), PINK], [L([24, 2, 6], [41, -4, 6]), BROWN], [E(44, -6, 6, 7), BROWN], [E(45, -7, 3, 4), PINK], [E(-34, -10, 14, 12), BROWN, {v: .05}], [E(-27, -5, 7, 5), CREAM], [E(-23, -7, 2.6, 2), INK], [E(-38, -1, 4, 4), BROWN], [P(-46, -12, -40, -26, -60, -30, -30, -23), VIOLET], [B(-38, -18, 22, 4, 2, -.3), CREAM], [E(-59, -30, 3, 3), CREAM], [L([-2, -8, 4], [12, -10, 4]), BROWN]));
        const quilt = once(() => pic(140, 40, [P(-56, -8, -26, 4, 26, 4, 56, -8, 34, 14, -26, 14), GREEN, {v: .06, tex: (x, y) => (x + y * 2 + 200) % 9 < 1 || (x - y * 2 + 300) % 9 < 1 ? -.24 : 0}]));
        boss('hammock', 105, [{id: 'bear', x: 0, y: 6, w: 66, h: 32, weak: true}], [...BROWN, ...GREEN, ...VIOLET, ...CREAM], {
            w: 140, h: 76, gift: 'slow', signs: {snore: b => [within(b.t, SNORE, 1, 2.5), -26, 2], turn: b => [until(b.t, SNORE, 3.7), -30, 26, 30, 26]}, move(t, phase, out) { out.x = 90 + 20 * sin(t * 1.1); out.y = 60 + 5 * cos(t * 2.2); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % SNORE; if (settled(b)) return; if (k > 1 && k < 2.7 && api.every(k - 1, dt, .52 - api.level * .06)) { b.z = (b.z || 0) + 1; fan(api, -24, 2, DOWN - .1 + .3 * sin(b.z * 1.9), 3 + api.level, .36, 44 + (b.z % 3) * 7, {wobble: .5}); } if (past(b.t, dt, SNORE, 3.7)) for (let i = -4; i <= 4; i++) { if (abs(i) === 2 && api.level < 3) continue; api.shoot(i * 13, 24 - abs(i) * 2, DOWN + i * .04, 38 + abs(i) * 5, {accel: 8}); } },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % SNORE, roll = k > 3.6 && k < 4.1 ? round(3 * sin(k * 11)) : 0; for (const s of [-1, 1]) cord(ctx, x + s * 64, y - 26, 90 + s * 92, y - 48, 1, CREAM[2]); put(ctx, bear(), x + roll, y); put(ctx, quilt(), x, y + 13); ctx.fillStyle = DARK; ctx.fillRect(round(x) - 34 + roll, round(y) - 11, 6, 1); if (!settled(b)) for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1, zx = round(x - 20 + q * 14 + i * 3), zy = round(y - 16 - q * 18), n = 3 + i; ctx.fillStyle = CREAM[0]; ctx.fillRect(zx, zy, n, 1); ctx.fillRect(zx, zy + n, n + 1, 1); for (let j = 1; j < n; j++) ctx.fillRect(zx + n - j, zy + j, 1, 1); } spark(ctx, b, x + 2, y + 16, 14); }
        });

        /* ---------- Paper Weather ---------- */

        /* A cloud that is good at its job and has bought boots for it. */
        own('cloudlet');
        const RAINS = 4.6, wet = t => t % RAINS > .8 && t % RAINS < 3;
        const cloudlet = once(() => pic(104, 62, [E(22, -14, 15, 15), GOLD, {tex: (x, y) => { const a = atan2(y + 14, x - 22); return hypot(x - 22, y + 14) > 10 && sin(a * 9) > .2 ? null : 0; }}], [E(-28, 6, 17, 13), STEEL, {v: .1, soft: true}], [E(-10, -4, 18, 18), STEEL, {v: .16, soft: true}], [E(12, 0, 18, 16), STEEL, {v: .14, soft: true}], [E(31, 8, 14, 11), STEEL, {v: .1, soft: true}], [B(0, 13, 72, 12, 6), STEEL, {soft: true, v: -.12}],
            [L([-18, 5, .8], [-14, 7, 1], [-10, 5, .8]), INK], [L([4, 5, .8], [8, 7, 1], [12, 5, .8]), INK], [L([-6, 12, .8], [-3, 11, .8], [0, 12, .8]), INK], [E(-21, 11, 3, 2), PINK, {soft: true}], [E(15, 11, 3, 2), PINK, {soft: true}]));
        const boot = once(() => pic(22, 26, [P(-6, -10, 3, -10, 3, 2, 9, 5, 9, 10, -6, 10), GOLD], [B(-1.5, -9, 11, 3, 1), RED], [B(1.5, 10, 16, 2.4), INK]));
        boss('cloudlet', 91, [{id: 'cloud', x: 0, y: 0, w: 66, h: 34, weak: true}], [...STEEL, ...GOLD, ...PINK], {
            w: 104, h: 90, gift: 'bloom', signs: {shower: b => [within(b.t, RAINS, .8, 2.9), -24, 20, 0, 20, 24, 20], puddle: b => [until(b.t, RAINS, 3.8), 0, 46]}, move(t, phase, out) { const k = t % RAINS; out.x = 90 + 46 * sin(t * .5); out.y = 58 + (k > 3 && k < 3.8 ? -14 * sin((k - 3) / .8 * PI) : 2 * sin(t * 2)); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % RAINS; if (settled(b)) return; if (wet(b.t) && api.every(k - .8, dt, .2 - api.level * .02)) { b.drop = (b.drop || 0) + 1; const x = (b.drop * 37 % 91) - 45; api.shoot(x, 20, DOWN + x * .004, 58, {accel: 10}); if (api.level > 1) api.shoot(-x * .8, 20, DOWN - x * .004, 46); } if (past(b.t, dt, RAINS, 3.8)) { const n = 10 + api.level * 3; for (let i = 0; i < n; i++) api.shoot(0, 44, .1 + i / (n - 1) * (PI - .2), 50 + (i % 3) * 8); } },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % RAINS, up = k > 3 && k < 3.8; for (const s of [-1, 1]) { const step = up ? -3 : 2 * sin(t * 4 + s * 1.6), bx = x + s * 13, by = y + 34 + step; cord(ctx, bx - 1, y + 16, bx - 1, by - 8, 3, STEEL[2]); put(ctx, boot(), bx, by); } put(ctx, cloudlet(), x, y); for (let i = 0; i < 3; i++) { ctx.fillStyle = BLUE[1]; if (wet(b.t)) ctx.fillRect(round(x - 24 + i * 22), round(y + 21 + (t * 30 + i * 4) % 8), 2, 4); } spark(ctx, b, x + 4, y - 4, 14); }
        });

        /* It points where the wind goes, or the other way round. Nobody has had the heart to ask. */
        own('rooster');
        const VANE = 3, aimed = t => t % VANE > .9;
        const cock = once(() => pic(84, 74, [P(16, 6, 24, -12, 34, -22, 40, -14, 36, -2, 41, 4, 26, 14), TEAL, {tex: (x, y) => hypot(x - 14, y - 12) % 7 < 1.6 ? -.3 : 0}], [P(-20, -6, -8, 0, 20, -2, 26, 10, 14, 22, -6, 22, -18, 10), RED, {tex: (x, y) => x > -4 && x < 14 && y > 4 && y < 15 && (x + y + 60) % 5 < 1.6 ? GOLD[1] : 0}], [L([-14, 4, 7], [-19, -12, 5], [-20, -19, 5]), CREAM, {tex: (x, y) => (y + 60 + abs(x + 18)) % 6 < 1.3 ? -.2 : 0}], [P(-25, -23, -24, -33, -20, -27, -17, -34, -14, -26, -10, -29, -13, -20), RED], [P(-25, -20, -34, -16, -24, -14), GOLD], [E(-25, -10, 2.6, 4), RED], [B(4, 26, 4, 10), GOLD]));
        const arrow = once(() => pic(110, 22, [B(-4, 0, 86, 4), GOLD], [P(36, -9, 53, 0, 36, 9), GOLD], [P(-46, -8, -36, 0, -46, 8, -53, 8, -47, 0, -53, -8), GOLD]));
        boss('rooster', 81, [{id: 'cock', x: 0, y: -12, w: 46, h: 40, weak: true}], [...RED, ...TEAL, ...GOLD, ...CREAM], {
            w: 100, h: 96, gift: 'prism', signs: {point: b => { const a = b.s ? b.s.a : DOWN; return [within(b.t, VANE, 1.5, 2), cos(a) * 46, 18 + sin(a) * 46]; }, winds: (b, level) => level ? [until(b.t, VANE, 2.6), 0, 18] : null}, start(api) { api.boss.s = {a: 0}; }, move(t, phase, out) { out.x = 90 + 40 * sin(t * .5); out.y = 64 + 4 * sin(t * 1.3); },
            steer(api, phase, out, dt) { const b = api.boss, s = b.s, k = b.t % VANE; if (k < .9) { let d = (api.aim(0, 18) - s.a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; s.a += clamp(d, -5 * dt, 5 * dt); } if (settled(b)) return; if (k > 1.5 && k < 2.1 && api.every(k - 1.5, dt, .14)) for (let i = 0; i < 1 + api.level; i++) api.shoot(cos(s.a) * 46, 18 + sin(s.a) * 46, s.a + (i - api.level / 2) * .3, 78); if (api.level && past(b.t, dt, VANE, 2.6)) ring(api, 0, 18, 6 + api.level * 3, 44, b.t); },
            draw(ctx, b, t) { const {x, y} = b, a = b.s ? b.s.a : 0; turned(ctx, arrow(), x, y + 18, a); cord(ctx, x + 4, y + 12, x + 4, y + 44, 3, GOLD[2]); for (const [q, px, py] of [['N', -9, 40], ['S', 17, 40]]) { const n = {N: ['1001', '1101', '1011', '1001', '1001'], S: ['0111', '1000', '0110', '0001', '1110']}[q]; ctx.fillStyle = DARK; ctx.fillRect(round(x + px) - 5, round(y + py) - 4, 8, 9); ctx.fillStyle = CREAM[0]; n.forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') ctx.fillRect(round(x + px) - 3 + i, round(y + py) - 2 + j, 1, 1); })); } put(ctx, cock(), x, y - 16); peep(ctx, x - 20, y - 36, -.6, aimed(b.t) ? .3 : 0, 2); spark(ctx, b, x + 2, y - 8, 12); }
        });

        /* Flowers go in, a quiet afternoon comes out. It has done it all its life and never once been thanked. */
        own('press');
        const PRESS = 4, gape = t => { const k = t % PRESS; return k < 2.1 ? 24 : k < 2.4 ? 24 - 20 * smooth((k - 2.1) / .3) : k < 3.2 ? 4 : 4 + 20 * smooth((k - 3.2) / .8); };
        const board = once(() => [pic(98, 16, [B(0, 0, 92, 11, 2), BROWN, {tex: (x, y) => abs(sin(x * .12 + y * .9)) < .12 ? -.2 : 0}], [B(0, 5, 88, 2), CREAM]), pic(98, 16, [B(0, 0, 92, 11, 2), BROWN, {tex: (x, y) => abs(sin(x * .12 - y * .9)) < .12 ? -.2 : 0}], [B(0, -5, 88, 2), CREAM])]);
        const nut = once(() => pic(22, 14, [E(-6, -1, 4, 3.4), GOLD], [E(6, -1, 4, 3.4), GOLD], [B(0, 1, 7, 7, 1), GOLD]));
        const bloom = once(() => [PINK, VIOLET, GOLD, RED].map((c, n) => pic(26, 32, [L([0, 4, 1], [n & 1 ? 2 : -2, 14, 1]), GREEN], [P(0, 11, 8, 6, 5, 12), GREEN], ...Array.from({length: 5 + (n & 1)}, (_, i) => { const a = i / (5 + (n & 1)) * TAU + n; return [E(cos(a) * 5, -4 + sin(a) * 5, 4.2, 4.2), c, {v: .08}]; }), [E(0, -4, 3, 3), n === 2 ? BROWN : GOLD, {v: .1}])));
        boss('press', 84, [{id: 'flowers', x: 0, y: 0, w: 76, h: 40, weak: true, open: t => gape(t) > 14}], [...BROWN, ...PINK, ...VIOLET, ...GOLD], {
            w: 100, h: 84, gift: 'slow', signs: {squeeze: b => [until(b.t, PRESS, 2.4), -46, 0, 46, 0], petals: b => [within(b.t, PRESS, .5, 1.6), 0, 30]}, move(t, phase, out) { out.x = 90 + 34 * sin(t * .5); out.y = 66 + 6 * sin(t * .9); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % PRESS; if (settled(b)) return; if (past(b.t, dt, PRESS, 2.4)) for (const s of [-1, 1]) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(s * 46, (i % 3 - 1) * 5, DOWN - s * (.15 + i * 1.3 / (6 + api.level * 2)), 66 - (i % 3) * 8); if (k > .5 && k < 1.8 && api.every(k - .5, dt, .44 - api.level * .05)) { b.petal = (b.petal || 0) + 1; fan(api, (b.petal % 3 - 1) * 24, 30, DOWN, 1 + api.level, .5, 40, {wobble: .5}); } },
            draw(ctx, b, t) { const {x, y} = b, g = gape(b.t); for (const s of [-1, 1]) cord(ctx, x + s * 39, y - g - 12, x + s * 39, y + g + 12, 3, STEEL[1]); const h = clamp(g / 24, .2, 1); [-28, -9, 10, 28].forEach((dx, i) => { const a = bloom()[i], fh = round(a.height * h); ctx.drawImage(sized(a, a.width, fh), round(x + dx - 13), round(y - fh / 2 + (i & 1 ? 3 : -3) * h)); }); put(ctx, board()[0], x, y - g - 4); put(ctx, board()[1], x, y + g + 4); for (const s of [-1, 1]) put(ctx, nut(), x + s * 39, y - g - 13); spark(ctx, b, x, y, 16); }
        });

        /* ---------- The Paper Zodiac ---------- */

        /* Cut from one sheet, folded once. One got the color and the other one got the idea. */
        own('twins');
        const SWAP = 3, colored = b => floor(b.t / SWAP) & 1;
        const doll = once(() => [0, 1].map(k => pic(62, 96, [L([-14, -4, 4], [-26, -14, 3.6]), k ? CREAM : VIOLET], [L([14, -4, 4], [26, -14, 3.6]), k ? CREAM : VIOLET], [B(-6, 34, 7, 20, 2), k ? CREAM : BLUE], [B(6, 34, 7, 20, 2), k ? CREAM : BLUE], [P(-9, -10, 9, -10, 20, 26, 8, 23, 0, 27, -8, 23, -20, 26), k ? CREAM : VIOLET, {tex: (x, y) => k ? (abs(x) < .6 && round(y) % 4 < 2 ? -.3 : 0) : (hypot((x + 63) % 9 - 4, (y + 63) % 9 - 4) < 1.6 ? '#fff8c8' : y > 20 ? .2 : 0)}], [E(0, -21, 11, 11), CREAM, {v: k ? 0 : .06}], [P(-13, -20, -12, -35, -4, -30, 0, -38, 4, -30, 12, -35, 13, -20, 6, -27, -6, -27), k ? CREAM : GOLD], [E(-6, -16, 2.4, 1.6), k ? CREAM : PINK, {soft: true}], [E(6, -16, 2.4, 1.6), k ? CREAM : PINK, {soft: true}])));
        boss('twins', 90, [{id: 'left', x: -29, y: 4, w: 38, h: 66, weak: true, open: (t, a, b) => !colored(b)}, {id: 'right', x: 29, y: 4, w: 38, h: 66, weak: true, open: (t, a, b) => !!colored(b)}], [...VIOLET, ...CREAM, ...GOLD, ...BLUE], {
            w: 116, h: 96, gift: 'echo', signs: {mirror: b => [until(b.t, SWAP, 1), -29, 30, 29, 30], whisper: b => [until(b.t, SWAP, 2.2), 0, -10]}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .5); out.y = 68 + 4 * sin(t * 1.2); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (past(b.t, dt, SWAP, 1) || api.level > 1 && past(b.t, dt, SWAP, 1.4)) for (const s of [-1, 1]) for (let i = 0; i < 4 + api.level; i++) api.shoot(s * 29, 30, DOWN - s * (-.5 + i * .3), 54, {turn: s * .22}); if (past(b.t, dt, SWAP, 2.2)) fan(api, 0, -8, api.aim(0, -8), 2 + api.level, .22, 66); },
            draw(ctx, b, t) { const {x, y} = b, c = colored(b), hop = i => round(2 * abs(sin(t * 2.4 + i * DOWN))), k = b.t % SWAP, w = clamp(abs(k < 1.5 ? k : SWAP - k) / .16, .2, 1); for (const i of [0, 1]) { const a = doll()[i === c ? 0 : 1], aw = round(a.width * w), px = x + (i ? 29 : -29); ctx.drawImage(sized(a, aw, a.height), round(px - aw / 2), round(y - a.height / 2 - hop(i))); if (w > .9) { ctx.fillStyle = i === c ? DARK : CREAM[2]; for (const e of [-4, 3]) ctx.fillRect(round(px) + e, round(y) - 22 - hop(i), 2, 2); ctx.fillRect(round(px) - 2, round(y) - 16 - hop(i), 4, 1); } } spark(ctx, b, x + (c ? 29 : -29), y + 10, 10); }
        });

        /* The stars are pins. If you take them out, it is only a very large piece of paper. */
        own('whale');
        const DIPS = 4.8;
        const whale = once(() => pic(128, 84, [P(42, 4, 50, -12, 47, -27, 55, -20, 62, -30, 62, -16, 55, -4, 46, 14), BLUE], [P(-52, 0, -44, -14, -24, -21, 4, -19, 30, -9, 48, 0, 46, 13, 24, 22, -10, 26, -38, 22, -50, 12), BLUE, {tex: (x, y) => y > 7 - (x + 50) * .02 && x < 26 ? (y + 60 + x * .06) % 4 < 1 ? '#eedabb' : '#f6e2c0' /* a strong stripe this fine flickers as the whale dips */ : (x * .6 + y + 90) % 14 < .8 ? .16 : 0}], [P(-6, 14, 12, 12, 6, 32, -8, 30), BLUE, {v: .08}], [L([-50, 8, .8], [-36, 9, .8], [-28, 5, .8]), INK]));
        const DIPPER = [[-32, -9], [-16, -12], [0, -8], [13, -3], [14, 8], [31, 10], [34, 0]];
        boss('whale', 112, [{id: 'body', x: -2, y: 4, w: 86, h: 38, weak: true}], [...BLUE, ...CREAM, ...GOLD], {
            w: 128, h: 84, gift: 'halo', signs: {spout: b => [within(b.t, DIPS, 1, 2.6), -16, -26], slap: b => [until(b.t, DIPS, 3.9), 44, 22]}, move(t, phase, out) { out.x = 92 + 26 * sin(t * .45); out.y = 72 - 16 * sin(t * TAU / DIPS - .4); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % DIPS; if (settled(b)) return; if (k > 1 && k < 2.8 && api.every(k - 1, dt, .26 - api.level * .025)) { b.jet = (b.jet || 0) + 1; const s = b.jet & 1 ? 1 : -1; api.shoot(-16 + s * 8, -24, DOWN - s * (.3 + (b.jet * 7 % 10) * .11), 42, {accel: 18}); if (api.level > 1) api.shoot(-16 - s * 8, -24, DOWN + s * (.5 + (b.jet * 3 % 10) * .1), 36, {accel: 14}); } if (past(b.t, dt, DIPS, 3.9)) for (let i = 0; i < 7 + api.level * 2; i++) api.shoot(44, 20, DOWN + .75 - i * .22, 72 - i * 4); },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % DIPS; for (const dx of [-36, 24]) for (let i = 0; i < y - 14; i += 5) { ctx.fillStyle = CREAM[3]; ctx.fillRect(round(x + dx), i, 1, 3); } if (k > .8 && k < 2.9) for (let i = 0; i < 14; i++) { const q = i / 13, s = i & 1 ? 1 : -1; ctx.fillStyle = i % 3 ? BLUE[0] : BLUE[1]; ctx.fillRect(round(x - 16 + s * q * q * 13), round(y - 18 - 20 * sin(min(1, q * 1.2) * PI * .6) + 2 * sin(t * 9 + i)), 3, 3); } put(ctx, whale(), x, y + round(sin(t * 2))); let last = null; for (const [px, py] of DIPPER) { if (last) for (let i = 1; i < 5; i++) { ctx.fillStyle = GOLD[1]; ctx.fillRect(round(x + last[0] + (px - last[0]) * i / 5), round(y + last[1] + (py - last[1]) * i / 5), 1, 1); } last = [px, py]; } for (const [px, py] of DIPPER) { ctx.fillStyle = GOLD[0]; ctx.fillRect(round(x + px) - 1, round(y + py), 3, 1); ctx.fillRect(round(x + px), round(y + py) - 1, 1, 3); } peep(ctx, x - 40, y + 1, -.5, k > 3.6 ? 1 : .3, 3); spark(ctx, b, x - 4, y + 16, 14); }
        });

        /* It only ever goes backwards. The stars say that this is quite normal. */
        own('rocker');
        const SWAY = 2.3, rocks = t => .34 * sin(t * TAU / SWAY);
        const rocker = once(() => pic(108, 96, [P(27, -2, 36, -10, 46, 2, 44, 18, 37, 10, 33, 12), GOLD, {tex: (x, y) => (x + y * .4 + 90) % 4 < 1 ? -.3 : 0}], [L([16, 14, 4], [24, 32, 3]), PINK], [L([-14, 14, 4], [-24, 31, 3]), PINK], [L([-18, 4, 11], [16, 5, 12], [24, 4, 9]), PINK, {tex: (x, y) => hypot((x + 90) % 15 - 7, (y + 90) % 13 - 6) < 2.6 ? '#fff0f4' : 0}], [L([-20, 0, 8], [-29, -20, 7]), PINK], [L([-29, -24, 7], [-44, -15, 5.4]), PINK, {v: .05}], [P(-29, -30, -28, -39, -22, -30), PINK], [P(-24, -32, -13, -26, -11, -10, -8, -2, -18, -6, -22, -18), GOLD, {tex: (x, y) => (y + 60) % 5 < 1 ? -.3 : 0}], [P(-14, -8, 14, -8, 17, 4, 6, 8, -10, 7, -16, 2), BLUE, {tex: (x, y) => y > 3 ? GOLD[1] : 0}], [L([-14, -13, 2], [0, -9, 2.6], [15, -13, 2]), BLUE], [L([-40, -19, .8], [-24, -20, .8], [-14, -8, .8]), RED], [cut(E(0, -20, 60, 62), E(0, -24, 60, 60)), BROWN, {tex: (x, y) => y < 22 ? null : 0}]));
        boss('rocker', 45, [{id: 'horse', x: 0, y: 2, w: 60, h: 40, weak: true}], [...PINK, ...GOLD, ...BLUE, ...BROWN], {
            w: 108, h: 96, gift: 'bloom', signs: {nod: b => [until(b.t, SWAY, SWAY * .75), -44, 14], heel: b => [until(b.t, SWAY, SWAY * .25), 34, 34]}, move(t, phase, out) { out.x = 90 + 44 * sin(t * .55 + .3 * sin(t * TAU / SWAY)); out.y = 66 + 3 * abs(sin(t * TAU / SWAY)); },
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (past(b.t, dt, SWAY, SWAY * .75)) fan(api, -44, 12, DOWN + .35, 5 + api.level, .3, 60); if (past(b.t, dt, SWAY, SWAY * .25)) for (let i = 0; i < 4 + api.level; i++) api.shoot(34 - i * 11, 36, DOWN - .15 + i * .04, 40 + i * 6); },
            draw(ctx, b, t) { const {x, y} = b, a = rocks(b.t); turned(ctx, rocker(), x, y, a < 0 ? a + TAU : a); const c = cos(round(a / TAU * 16) / 16 * TAU), s = sin(round(a / TAU * 16) / 16 * TAU), px = -33 * c + 25 * s, py = -25 * c - 33 * s; peep(ctx, x + px, y + py, .8, .2, 2); spark(ctx, b, x + 4, y + 10, 12); }
        });

        /* ---------- Small Talk ---------- */

        /* It was one snip, on a Sunday, in spring. Then it had to be even. */
        own('poodle');
        const GROW = 2.7, POMS = [[-25, -26, 13], [18, -12, 12], [33, -30, 9]], puffs = b => floor(b.t / GROW) * 2 % 3;
        const leafy = (r, seed) => pic(r * 2 + 8, r * 2 + 8, [E(0, 0, r + 1), GREEN, {tex: (x, y) => { const a = atan2(y, x), d = hypot(x, y); if (d > r - 1.2 + 1.4 * sin(a * 9 + seed)) return null; return sin(x * 1.3 + seed) * sin(y * 1.5 + x * .4) > .45 ? -.24 : 0; }}]);
        const poms = once(() => POMS.map(([, , r], i) => [0, 3, 6, 9].map(g => leafy(r + g, i * 2))));
        const poodle = once(() => pic(104, 100, [P(-22, 32, 22, 32, 17, 48, -17, 48), RED], [B(0, 32, 50, 6, 2), RED, {v: .1}], [L([-13, 6, 3], [-14, 31, 2.6]), GREEN], [L([10, 6, 3], [12, 31, 2.6]), GREEN], [E(-14, 23, 7, 6), GREEN], [E(12, 23, 7, 6), GREEN], [L([-16, 2, 8], [10, 1, 8]), GREEN, {tex: (x, y) => sin(x * 1.3) * sin(y * 1.5 + x * .4) > .5 ? -.24 : 0}], [L([-18, -4, 5], [-24, -18, 5]), GREEN], [L([-30, -20, 5], [-44, -16, 3.6]), GREEN], [E(-47, -18, 2.4, 2.4), INK], [L([18, -2, 2.4], [32, -20, 2]), GREEN], [B(-20, -9, 12, 3, 1, .3), RED]));
        boss('poodle', 64, POMS.map(([x, y, r], i) => ({id: `pom${i}`, x, y, w: r * 2 + 4, h: r * 2 + 8, weak: true, open: (t, a, b) => puffs(b) === i})), [...GREEN, ...RED], {
            w: 104, h: 104, gift: 'prism', signs: {burst: b => { const i = b.t % GROW > 1.9 ? floor(b.t / GROW + 1) * 2 % 3 : puffs(b); return [until(b.t, GROW, 1.9), POMS[i][0], POMS[i][1]]; }, clippings: (b, level) => level ? [until(b.t, GROW, .7), 0, 20] : null}, move(t, phase, out) { out.x = 94 + 34 * sin(t * .5); out.y = 72; },
            steer(api, phase, out, dt) { const b = api.boss, [x, y] = POMS[puffs(b)]; if (settled(b)) return; if (past(b.t, dt, GROW, 1.9)) { ring(api, x, y, 11 + api.level * 4, 50, b.t); if (api.level > 1) ring(api, x, y, 8, 34, b.t * 2); } if (api.level && past(b.t, dt, GROW, .7)) fan(api, 0, 20, DOWN, 3 + api.level, .36, 42, {wobble: .5}); },
            draw(ctx, b, t) { const {x, y} = b, now = puffs(b), k = b.t % GROW; put(ctx, poodle(), x, y); POMS.forEach(([px, py], i) => { const g = i === now ? k < 1.9 ? clamp(floor(k / 1.9 * 4), 0, 3) : 0 : 0; put(ctx, poms()[i][g], x + px, y + py + round(sin(t * 2 + i))); if (i === now && k < 1.9 && k > 1.3) { ctx.fillStyle = GOLD[1]; for (let q = 0; q < 6; q++) { const a = q / 6 * TAU + b.t; ctx.fillRect(round(x + px + cos(a) * (POMS[i][2] + 8)) - 1, round(y + py + sin(a) * (POMS[i][2] + 8)) - 1, 2, 2); } } }); peep(ctx, x - 34, y - 21, -.7, .2, 2); spark(ctx, b, x + POMS[now][0], y + POMS[now][1] + 4, 8); }
        });

        /* All our lines are busy. Your call is important to it. */
        own('phone');
        const CALL = 4.6, NUMBERS = [7, 5, 9, 6, 8], number = b => NUMBERS[floor(b.t / CALL) % 5];
        const phone = once(() => pic(84, 70, [B(-23, 29, 10, 5, 2), INK], [B(23, 29, 10, 5, 2), INK], [P(-18, -18, 18, -18, 26, 2, 34, 27, -34, 27, -26, 2), RED], [B(-14, -20, 5, 8, 2), RED], [B(14, -20, 5, 8, 2), RED], [E(0, 7, 19, 18), CREAM, {v: .08}], [E(0, 7, 7, 7), RED]));
        const receiver = once(() => pic(92, 30, [L([-32, 2, 5], [-20, -5, 4.6], [20, -5, 4.6], [32, 2, 5]), RED, {v: .06}], [E(-34, 6, 9, 6), RED], [E(34, 6, 9, 6), RED]));
        boss('phone', 125, [{id: 'dial', x: 0, y: 10, w: 42, h: 38, weak: true}], [...RED, ...CREAM], {
            w: 92, h: 82, gift: 'echo', signs: {dial: b => [within(b.t, CALL, .8, .8 + number(b) * .2), 0, 7], ring: b => [until(b.t, CALL, 3.6), -34, -20, 34, -20]}, move(t, phase, out) { out.x = 90 + 38 * sin(t * .5); out.y = 72 + 3 * sin(t * 1.4); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % CALL, n = number(b); if (settled(b)) return; if (k > .8 && k < .8 + n * .2 && api.every(k - .8, dt, .2)) for (let i = 0; i < 2 + api.level; i++) api.shoot(0, 7, k * 1.9 + i / (2 + api.level) * TAU, 52); for (const at of [3.6, 3.95]) if ((at < 3.7 || api.level) && past(b.t, dt, CALL, at)) for (const s of [-1, 1]) fan(api, s * 34, -18, DOWN - s * .25, 4 + api.level, .3, 58); },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % CALL, rings = k > 3.1 && k < 4.2, hop = rings ? round(abs(sin(k * 11)) * 5) : 0, jig = rings ? round(sin(k * 11)) : 0, turn = k < .8 + number(b) * .2 && k > .8 ? (k - .8) * 3 : 0; put(ctx, phone(), x + jig, y + 4); for (let i = 0; i < 9; i++) { const a = -2 + i * .55 + turn; ctx.fillStyle = INK[3]; ctx.fillRect(round(x + jig + cos(a) * 13) - 2, round(y + 11 + sin(a) * 12.5) - 2, 4, 4); } peep(ctx, x - 3 + jig, y + 10, 0, rings ? 0 : .5, 2); peep(ctx, x + 3 + jig, y + 10, 0, rings ? 0 : .5, 2); for (let i = 0; i < 18; i++) { ctx.fillStyle = i & 1 ? RED[2] : RED[1]; ctx.fillRect(round(x + 34 + 5 * sin(i * 1.4) + i * .3), round(y - 18 + i * 2.6 - hop * (1 - i / 18)), 3, 2); } put(ctx, receiver(), x - (rings ? 0 : 0), y - 21 - hop); spark(ctx, b, x, y + 22, 12); }
        });

        /* To the current resident. To the current resident. To the current resident. */
        own('mailbox');
        const POST = 4.2, agape = t => t % POST > .9 && t % POST < 3.3;
        const mailbox = once(() => [0, 1].map(o => pic(92, 100, [B(2, 32, 8, 34), BROWN], [B(2, 46, 26, 6, 2), GREEN], [E(-8, 44, 5, 5), PINK], [E(13, 45, 4, 4), GOLD], [L([18, -16, 14], [18, 0, 14]), TEAL, {v: -.12}], [P(-14, -30, 18, -30, 18, 14, -14, 14), TEAL, {v: .02, tex: (x, y) => (x + 90) % 12 < 1 ? -.14 : 0}], [cut(L([-16, -16, 14.4], [-16, 0, 14.4]), B(0, 60, 1, 1)), o ? INK : TEAL, {v: o ? -.2 : .08}],
            ...(o ? [[B(-18, -10, 17, 11, 0, .2), CREAM, {tex: (x, y) => abs(abs(x + 18) * .6 - (y + 14)) < .8 ? -.3 : 0}], [B(-14, -2, 18, 11, 0, -.16), PINK], [B(-18, 5, 18, 9, 0, .1), GOLD], [P(-32, 14, -2, 14, -6, 25, -36, 25), TEAL, {v: .1}]] : [[E(-16, -18, 3, 2.4), GOLD], [B(-17, -4, 18, 3, 1), TEAL, {v: -.3}]]))));
        boss('mailbox', 45, [{id: 'mouth', x: -16, y: -6, w: 34, h: 36, weak: true, open: t => agape(t)}, {id: 'box', x: 18, y: -6, w: 30, h: 40}], [...TEAL, ...CREAM, ...PINK, ...GOLD], {
            w: 92, h: 104, gift: 'slow', signs: {letters: b => [within(b.t, POST, 1.1, 2.6), -18, 2], catalog: b => [until(b.t, POST, 3.1), -18, 6]}, move(t, phase, out) { out.x = 98 + 36 * sin(t * .5); out.y = 68 + 2 * sin(t * 2); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % POST; if (settled(b)) return; if (k > 1.1 && k < 2.7 && api.every(k - 1.1, dt, .4 - api.level * .04)) { b.mail = (b.mail || 0) + 1; fan(api, -18, 2, api.aim(-18, 2) + .25 * sin(b.mail * 2.2), 2 + api.level, .28, 60); } if (past(b.t, dt, POST, 3.1)) { for (const a of api.level > 1 ? [-.5, 0, .5] : [0]) api.shoot(-18, 6, DOWN + a, 42, BIG); fan(api, -18, 6, DOWN, 4 + api.level * 2, .4, 50); } },
            draw(ctx, b, t) { const {x, y} = b, o = agape(b.t), k = b.t % POST, up = o || k > .4 && k < .9 ? 1 : 0; put(ctx, mailbox()[o ? 1 : 0], x + (k > .6 && k < .9 ? round(sin(k * 11)) : 0), y); const fx = round(x + 26), fy = round(y - 8); ctx.fillStyle = DARK; if (up) { ctx.fillRect(fx - 2, fy - 28, 5, 30); ctx.fillRect(fx, fy - 29, 15, 12); ctx.fillStyle = RED[1]; ctx.fillRect(fx - 1, fy - 27, 3, 28); ctx.fillRect(fx + 1, fy - 28, 13, 10); } else { ctx.fillRect(fx - 24, fy - 2, 26, 5); ctx.fillRect(fx - 26, fy - 2, 12, 14); ctx.fillStyle = RED[1]; ctx.fillRect(fx - 23, fy - 1, 24, 3); ctx.fillRect(fx - 25, fy - 1, 10, 12); } spark(ctx, b, x - 16, y + 8, 12); }
        });
        return made;
    }
    return {parts, bosses, NAMES};
});

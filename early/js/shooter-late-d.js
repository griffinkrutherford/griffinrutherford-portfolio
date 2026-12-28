/*
 * The sections and the small bosses of Carry the One. Built like shooter-late-a.js, with the pictures of shooter-brush.js.
 * All three are seen from the side: somebody who lives on small change, somebody whose parts are one place too far on, and somebody who was never colored in.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-late-a.js'), require('./shooter-brush.js')); else root.ShooterLateD = make(root.ShooterLong, root.ShooterLateA, root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (Long, late, brush) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, PI} = Math, TAU = PI * 2, DOWN = PI / 2, {E, B, P, L, V, U: R, M} = brush;

    const NAMES = {coins: 'Coin Return', offbyone: 'Off by One', wireframe: 'Wire Frame'};

    const parts = tools => { const {row, enter, steps} = late.words(tools); return {
        'k5a-1': [OWN, {mini: 'coins', rules: {}},
            {full: 82, hell: ['fan'], speed: 60, fire: .6, waves: row('0 wing bus 6 .42, 3.5 drifter ~bus 6 .42, 7 rock 3 .7 130-50-90, 9 splitter rows 5 .5, 12.5 heavy slide 2 .9, 15 courier ~slide 2 .8, 17 wing ~rows 6 .42')},
            {save: true, full: 82, hell: ['ring'], dives: 1.1, fire: .58, grid: ['.kh..hk.', 'wwwccwww', 'g.gggg.g', '.ss..ss.'], entries: enter('bus rows swoop')}],
        'k5a-2': [OWN, {mini: 'offbyone', rules: {}},
            {full: 95, hell: ['fan'], speed: 62, fire: .7, waves: row('0 drifter rows 6 .42, 3.5 wing ~rows 6 .42, 7 heavy cross 2 .9, 9 splitter ~bus 5 .5, 12.5 rock 3 .7 40-140-90, 14.5 wing bus 6 .42')}],
        'k5a-3': [OWN, {mini: 'wireframe', rules: {}}, steps('rows ~bus square+', 6.8, .42), steps('square rose', 6.8, .42)]
    }; };

    function bosses(tools) {
        const {once, clamp, smooth, own, DARK, WHITE} = tools, {made, pic, boss, fan, ring, past, peep, spark, settled, until, within, put} = late.kit(tools, NAMES), hand = brush.byHand(tools), {CREAM, RED, BLUE, TEAL, GOLD, PINK, VIOLET, STEEL, BROWN, INK} = late.RAMPS;

        /* It eats ants, says the sign. It was brought up on nickels. Behind it goes in, in front it comes out. */
        own('coins');
        const MEAL = 4.6, FUR = ['#fff0d8', '#e8b890', '#b87870', '#744868', '#2c1838'], tongue = t => { const k = t % MEAL; return k > 2.7 && k < 4.1 ? sin((k - 2.7) / 1.4 * PI) : 0; };
        const hairs = (x, y) => (round(x * 1.4 + y * 2.2) % 7 + 7) % 7 < 1 ? -.16 : (round(x * 1.4 + y * 2.2) % 7 + 7) % 7 < 2 ? .1 : 0;
        /* Four steps, and a fifth with the nose down. The tail comes along late. */
        const eater = once(() => [0, 1, 2, 3, 4].map(q => {
            const low = q > 3 ? 1 : 0, k = low ? 0 : sin(q * PI / 2), wag = low ? -2 : 2.4 * sin(q * PI / 2 - 1), lift = low ? 0 : max(0, cos(q * PI / 2)) * 2.4, back = low * 1.5;
            const strand = (x, y, r, bend) => V([30, 0, 6], [44, y * .42 + bend, r], [(44 + x) / 2 + 3, y * .8 + bend + wag * .5, r * .8], [x, y + wag, .6]);
            const tuft = (x, y, long, up) => V([x - 3, y + 3, 2.6], [x + long * .5, y - up * .6, 1.7], [x + long, y - up * .5, .5]);
            const leg = (x, far, step, up) => M(1.4, V([x, 4 + back, 9 - far], [x + (x > 0 ? 4 : -2) + step * .3, 15, 7 - far], [x + (x > 0 ? -1 : 0) + step * .7, 25 - up * .5, 4.8 - far * .4], [x - 3 + step, 32 - up, 4.4]), E(x - 5 + step, 34 - up, 6, 2.9));
            const claws = (x, step, up) => [0, 1, 2].map(i => [V([x - 9 + step + i * 3, 33 - up, 1.3], [x - 12 + step + i * 3, 35.4 - up, 1], [x - 10.5 + step + i * 3, 37 - up, .5]), CREAM, {v: -.1}]);
            return hand(138, 84,
                [M(2, strand(52, 26, 6, 2), strand(61, 18, 6.6, 1), strand(66, 7, 7, 0), strand(67, -5, 7, -1), strand(64, -17, 6.4, -2), strand(55, -26, 5.4, -4)), FUR, {v: -.08, tex: (x, y) => { const a = Math.atan2(y - wag * .5, x - 22); return hypot(x - 22, y) > 18 && sin(a * 17 + sin(x * .22) * 1.2) > .72 ? -.2 : sin(a * 17 + 2 + sin(x * .22) * 1.2) > .86 ? .12 : 0; }}],
                [leg(20, 1.6, k * 3, 0), FUR, {v: -.27}], [leg(-6, 1.6, -k * 3, 0), FUR, {v: -.27}],
                ...[[-16, -14, 9, 5], [-8, -18, 11, 6], [0, -19, 9, 4], [7, -19, 13, 6], [17, -17, 10, 3], [24, -14, 13, 4]].map(([x, y, l, u]) => [tuft(x, y + back, l, u), FUR, {v: -.1}]), ...[[-4, 12, 7], [5, 14, 10], [13, 12, 8]].map(([x, y, l]) => [V([x - 3, y - 3, 3], [x + l * .4, y + 3, 1.8], [x + l, y + 5, .5]), FUR, {v: -.2, soft: true}]),
                [M(2.2, V([33, 0 + back, 9.5], [19, -3 + back, 14.6], [2, -4 + back, 15.6], [-13, -5 + low * 3, 12.4], [-25, -5 + low * 5, 8.8], [-37, 0 + low * 6, 6.2], [-49, 8 + low * 5, 4.3], [-61, 16 + low * 4, 2.7]), leg(28, 0, -k * 3.4, lift), leg(-13, 0, k * 3.4, 2.4 - lift)), FUR, {tex: (x, y) => { const s = x > -26 ? 1 : .5, wave = sin(x * .5 + y * 1.1 + 2 * sin(y * .21 + x * .06)); return wave > .86 ? -.2 * s : wave < -.93 ? .12 * s : 0; }}],
                [R(-29, -10 + low * 4, -17, -13 + low * 2, -6, 1, 4, 13, -1, 17, -11, 9, -20, 1), INK, {v: .02, soft: true}], [V([-24, -11 + low * 4, 1.3], [-11, -5 + low, 1.5], [4, 12, 1.1]), CREAM, {soft: true}],
                ...claws(28, -k * 3.4, lift), ...claws(-13, k * 3.4, 2.4 - lift),
                [E(-61.4, 16 + low * 4, 2.7, 2.4), INK, {fine: true}], [V([-59, 18.6 + low * 4, .6], [-51, 13.4 + low * 5, .6], [-44, 9 + low * 5, .5]), FUR, {v: -.42, flat: true, soft: true}],
                [R(-23, -12 + low * 4, -27, -18 + low * 4, -23, -22 + low * 3, -18, -18 + low * 3, -18, -12 + low * 3), FUR, {v: .08}], [E(-22.4, -16 + low * 3.4, 1.8, 3, .2), PINK, {soft: true}],
                /* The works: a brass plate, worn at the corners, with a slot, a button, and a small window with what is still in there. */
                [R(-2, -11 + back, 13, -12.4 + back, 30, -11 + back, 31.4, 0 + back, 30, 11 + back, 14, 12 + back, -2, 11 + back, -3, 0 + back), GOLD, {tex: (x, y) => abs(abs(x - 14) - 13) < 1 && abs(abs(y - back) - 8) < 1 ? -.5 : (x * 3 + y * 7 & 63) === 5 ? .2 : 0}], [B(6, -3 + back, 4, 13, 1), INK, {v: -.3}], [B(18, -4 + back, 14, 8, 1), INK, {v: -.2, tex: (x, y) => y > -4 + back + sin(x) ? (x + 90) % 4 < 1 ? '#d08c30' : '#ffd460' : 0}], [B(18, 5.4 + back, 12, 4, 1), RED, {v: .1}]);
        }));
        const flap = once(() => pic(18, 10, [B(0, 0, 14, 6, 2), GOLD, {v: .1}], [B(0, 0, 9, 2), INK]));
        boss('coins', 86, [{id: 'works', x: 14, y: 0, w: 38, h: 28, weak: true}, {id: 'nose', x: -34, y: 2, w: 40, h: 22, weak: true}], [...FUR, ...GOLD, ...CREAM], {
            w: 128, h: 78, gift: 'prism', signs: {jackpot: b => b.t < 2 ? null : [until(b.t, MEAL, 1), 14, 20], lick: b => [until(b.t, MEAL, 3.4), -62, 18]}, move(t, phase, out) { out.x = 92 + 24 * sin(t * .5); out.y = 72 + 3 * sin(t * 1.2); },
            /* What it was given comes back, in stacks; then it tries whether the ship is a coin. */
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (b.t > 2) for (let n = 0; n < 3; n++) if (past(b.t, dt, MEAL, 1 + n * .34)) for (let i = 0; i < 4 + api.level; i++) api.shoot(14 + (i - (3 + api.level) / 2) * 9, 18, DOWN - (i - (3 + api.level) / 2) * (.1 + n * .12), 40 + n * 5, {accel: 20}); if (past(b.t, dt, MEAL, 2.7 + .7)) fan(api, -62, 34, api.aim(-62, 34), 3 + api.level, .19, 62); },
            draw(ctx, b, t) { const {x, y} = b, k = tongue(b.t), down = k > 0 || (b.t % MEAL > 2.4 && b.t % MEAL < 4.2), a = eater()[down ? 4 : floor(t * 3.2) & 3], out = round(k * 22); if (out > 1) { ctx.fillStyle = DARK; ctx.fillRect(round(x) - 64, round(y) + 20, 5, out + 2); ctx.fillStyle = PINK[1]; ctx.fillRect(round(x) - 63, round(y) + 20, 3, out + 1); ctx.fillStyle = PINK[0]; ctx.fillRect(round(x) - 63, round(y) + 20, 1, out); } put(ctx, a, x, y); const m = b.t % MEAL, open = m > .7 && m < 2 ? 2 : 0; put(ctx, flap(), x + 14, y + 13 + open); peep(ctx, x - 31, y - 6 + (down ? 5 : 0), clamp(((b.ship || 90) - x) / 60, -1, 1), sin(t * .9) > .985 ? 1 : 0, 3); spark(ctx, b, x + 14, y - 2, 10); }
        });

        /* A moose. Antlers, tail and bell are all there, each of them one place too far on. */
        own('offbyone');
        const SHIFT = 4, COAT = ['#eef0a8', '#acb850', '#688040', '#3a5040', '#181c2c'], HORN = ['#fff4d0', '#f0cc90', '#c08c60', '#74504c', '#2c2030'];
        const AT = [[-31, -16], [41, -8], [-27, 1]]; // the three places: on the head, behind, under the neck
        const turn = b => 1 + (floor(b.t / SHIFT) & 1), swap = b => { const k = b.t % SHIFT; return k < .5 ? smooth(k / .5) : 1; }, horns = b => (0 + turn(b)) % 3; // which place has the antlers
        const moose = once(() => [0, 1, 2, 3, 4].map(q => {
            const call = q > 3 ? 1 : 0, k = call ? 0 : sin(q * PI / 2), lift = call ? 0 : max(0, cos(q * PI / 2)) * 2.6, up = call * 5;
            const leg = (x, far, step, high) => M(1.2, V([x, 4, 9 - far], [x + (x > 0 ? 4 : -1) + step * .2, 14, 6.4 - far], [x + (x > 0 ? 1 : -2) + step * .7, 24 - high * .6, 3.6 - far * .3], [x + 1 + step, 34 - high, 2.7]), E(x - .5 + step, 36 - high, 3.8, 2.4)), hoof = (x, step, high) => [R(x - 5 + step, 37 - high, x + 3.4 + step, 36.6 - high, x + 4 + step, 41 - high, x - 6.4 + step, 41 - high), INK, {v: .06, soft: true}];
            const lock = (x, y, a, long) => V([x, y, 3.4], [x + a * .4, y + long * .55, 2.2], [x + a, y + long, .5]);
            return hand(122, 92,
                [leg(24, 2, k * 3, 0), COAT, {v: -.27}], hoof(24, k * 3, 0), [leg(-3, 2, -k * 3, 0), COAT, {v: -.27}], hoof(-3, -k * 3, 0),
                ...[[-28, -5, 1, 9], [-23, -1, 3, 12], [-17, 4, 2, 11], [-10, 7, 4, 9]].map(n => [lock(...n), COAT, {v: -.16}]),
                [M(2.2, V([35, 0, 10.4], [21, -1, 13.4], [5, -6, 15.4], [-9, -9, 12.6], [-21, -12 - up * .4, 9], [-31, -13 - up * .8, 7.4], [-41, -7 - up * 1.4, 6.6], [-49, 1 - up * 2, 7.6]), leg(30, 0, -k * 3.4, lift), leg(-11, 0, k * 3.4, 2.6 - lift)), COAT, {tex: (x, y) => { const wave = sin(x * .42 - y * .9 + 2 * sin(x * .13 + y * .17)); return x > -30 && wave > .9 ? -.2 : x > -30 && wave < -.94 ? .13 : 0; }}],
                hoof(30, -k * 3.4, lift), hoof(-11, k * 3.4, 2.6 - lift), ...[[-2, -21, 6, 4], [4, -22, 8, 3], [11, -19, 7, 3]].map(([x, y, l, u]) => [V([x - 2, y + 3, 2.6], [x + l * .5, y - u * .5, 1.6], [x + l, y - u * .3, .5]), COAT, {v: .02}]),
                [R(3, -20, 14, -19, 25, -14, 27.4, -3, 27, 8, 20, 11, 12, 9.4, 4, 11.4, 1, 1, 1.6, -11), RED, {tex: (x, y) => { const v = y + 1.6 * sin(x * .3); return abs(v - 6) < 1 || (round(x) + round(v) + 90) % 8 < 1 || (round(x) - round(v) + 90) % 8 < 1 ? .22 : 0; }}], ...[4, 8, 13, 18, 23].map((x, i) => [V([x, 10, 1], [x - .6 + (i & 1), 13 + i % 3, .7]), CREAM, {v: -.1}]),
                ...(call ? [[V([-41, 0 - up * 1.4, 3.6], [-48, 9 - up * 2, 3.4]), COAT, {v: -.06}], [V([-43, -1 - up * 1.4, 1.6], [-49, 5 - up * 2, 1.8]), INK, {soft: true, v: -.2}]] : []),
                [M(1.6, E(-51.6, 2 - up * 2, 6.2, 5.4), E(-48, 5.6 - up * 2, 5, 3)), CREAM, {v: -.05}], [E(-55, -.6 - up * 2, 1.4, 1.9, .4), INK, {soft: true, fine: true}], ...(call ? [] : [[V([-55, 6.4, .6], [-50, 7.6, .7], [-45, 5.4, .6]), INK, {flat: true, soft: true}]]),
                [R(-26, -17 - up * .7, -20, -23 - up * .5, -12, -24 - up * .4, -14, -19 - up * .4, -20, -15 - up * .5), COAT, {v: .08}], [V([-22, -18.6 - up * .5, 1.2], [-15, -21.4 - up * .4, .8]), PINK, {soft: true}]);
        }));
        /* Each part once for each place. The antlers stand up on the head, lie back behind, and hang down in front. */
        const palm = (sx, sy) => [[M(1.2, ...[[31, -7, 23, -8, 17], [34, -16, 25, -13, 18], [31, -26, 23, -18, 17], [22, -30, 18, -21, 15], [12, -27, 12, -18, 13]].map(([a, b, c, d, e]) => V([e * sx, -11 * sy, 3], [c * sx, d * sy, 2.7], [a * sx, b * sy, .7])), V([0, 0, 2.7], [6 * sx, -2 * sy, 2.6], [12 * sx, -8 * sy, 3.4]), R(8 * sx, -6 * sy, 15 * sx, -4 * sy, 23 * sx, -7 * sy, 25 * sx, -14 * sy, 19 * sx, -20 * sy, 12 * sx, -19 * sy, 9 * sx, -13 * sy)), HORN, {v: .04, tex: (x, y) => sin(Math.atan2(y + 2 * sy, x) * 15) > .84 && hypot(x, y) > 9 ? -.16 : 0}]];
        const antlers = once(() => [hand(76, 68, ...palm(1, 1), ...palm(-1, 1)), hand(76, 68, ...palm(1, 1), ...palm(1, -1)), hand(76, 68, ...palm(1, -1), ...palm(-1, -1))]);
        const tail = once(() => [[0, -1], [1, .5], [0, 1]].map(([u, v]) => hand(34, 36, [M(1.4, V([0, 0, 2.6], [u * 5 + 1, v * 6, 3], [u * 8 - 1, v * 11, 1.6]), ...[-3, 0, 3].map(q => V([u * 6, v * 8, 2.4], [u * 9 + q * .6, v * 12, 1.8], [u * 11 + q, v * 15.4 - abs(q) * v * .5, .5]))), CREAM, {v: -.04}], [V([0, 0, 2.9], [u * 4 + 1, v * 5, 2.7]), COAT, {v: .1, soft: true}])));
        const bell = once(() => [[0, -1], [1, .6], [0, 1]].map(([u, v]) => hand(38, 38, [V([0, 0, 1.4], [u * 3, v * 4, 1.4], [u * 7, v * 6 - 2, 1.2]), RED], [E(u * 9, v * 9 + 6.8, 2.1), INK], [R(u * 9 - 2, v * 9 - 6, u * 9 + 2, v * 9 - 6, u * 9 + 4.4, v * 9 - 1, u * 9 + 6.8, v * 9 + 5.6, u * 9, v * 9 + 7, u * 9 - 6.8, v * 9 + 5.6, u * 9 - 4.4, v * 9 - 1), GOLD, {tex: (x, y) => abs(y - v * 9 - 3) < .8 ? -.3 : 0}])));
        boss('offbyone', 66, [{id: 'saddle', x: 13, y: -3, w: 32, h: 30, weak: true}, ...[[-32, -33, 50, 28], [56, -7, 24, 44], [-27, 15, 50, 28]].map(([x, y, w, h], i) => ({id: `place${i}`, x, y, w, h, weak: true, open: (t, a, b) => horns(b) === i}))], [...COAT, ...HORN, ...CREAM, ...RED, ...GOLD], {
            w: 122, h: 92, gift: 'echo', signs: {bellow: b => b.t < 2 ? null : [until(b.t, SHIFT, 1.3), -56, 2], prongs: b => [until(b.t, SHIFT, 2.6), AT[horns(b)][0], AT[horns(b)][1]]}, move(t, phase, out) { out.x = 88 + 24 * sin(t * .55); out.y = 76 + round(2 * sin(t * 2.2)); },
            /* It calls three times; then the points come off the antlers, wherever those are just now. */
            steer(api, phase, out, dt) { const b = api.boss; if (settled(b)) return; if (b.t > 2) for (const at of [1.3, 1.6, 1.9]) if (past(b.t, dt, SHIFT, at)) fan(api, -56, 4, api.aim(-56, 4), at < 1.5 ? 3 : 2 + (api.level > 1), .3, 56 + at * 5); if (past(b.t, dt, SHIFT, 2.6)) { const h = horns(b), [x, y] = AT[h]; for (const s of [-1, 1]) for (let i = 0; i < 3 + api.level; i++) api.shoot(x + s * 16, y + (h === 2 ? 12 : 0), DOWN - s * (.2 + i * .26), 44 + i * 5, {turn: s * .12}); } },
            draw(ctx, b, t) {
                const {x, y} = b, call = b.t % SHIFT > 1.1 && b.t % SHIFT < 2.1, a = moose()[call ? 4 : floor(t * 3.4) & 3], n = turn(b), k = swap(b), all = [antlers(), tail(), bell()];
                /* A part leaves its place in blocks of four and arrives in the next one the same way. */
                const part = (i, place, share) => { const p = all[i][place], X = round(x + AT[place][0] - p.width / 2), Y = round(y + AT[place][1] - (call && place !== 1 ? 4 : 0) - p.height / 2); if (share >= 1) { ctx.drawImage(p, X, Y); return; } for (let v = 0; v < p.height; v += 4) for (let u = 0; u < p.width; u += 4) if (((u >> 2) * 7 + (v >> 2) * 11 + (u >> 2) * (v >> 2)) % 16 < share * 16) { const w = min(4, p.width - u), h = min(4, p.height - v); ctx.drawImage(p, u, v, w, h, X + u, Y + v, w, h); } };
                const each = place => { for (let i = 0; i < 3; i++) { if ((i + n) % 3 === place) part(i, place, k); else if (k < 1 && (i + 3 - n) % 3 === place && b.t > SHIFT) part(i, place, 1 - k); } };
                each(1); put(ctx, a, x, y); each(0); each(2);
                peep(ctx, x - 36, y - 12 - (call ? 6 : 0), clamp(((b.ship || 90) - x) / 60, -1, 1), sin(t * 1.1) > .985 ? 1 : 0, 3); spark(ctx, b, x + 13, y - 3, 10);
            }
        });

        /* A rhinoceros, 62 lines. There was no room for the skin. */
        own('wireframe');
        const CHARGE = 5.2, NEON = ['#9cfff0', '#30d8d0', '#1880a0', '#104870', '#6cfff0'], NIGHT = ['#5870d0', '#3848a0', '#243078', '#161c50', '#6cfff0'], HOT = ['#ffd0f0', '#ff70c8', '#c03890', '#681c60', '#ffb0e8'];
        const rush = t => { const k = t % CHARGE; return k < 2.6 ? 0 : k < 3.1 ? -smooth((k - 2.6) / .5) * .25 : k < 3.8 ? -.25 + 1.25 * smooth((k - 3.1) / .7) : 1 - smooth((k - 3.8) / 1.3); };
        /* Flat faces, each with one shade; the line where they meet is the brightest thing on it. */
        const L1 = .42, L2 = .17, L3 = -.08, L4 = -.33; // the four shades between which there is no seam
        const wired = (...faces) => { const edges = (n, ink) => { const c = []; for (let i = 0; i < n.length; i += 2) c.push([n[i], n[i + 1], .5]); c.push(c[0]); return [L(...c), [ink, ink], {flat: true, soft: true}]; }; return faces.flatMap(([colors, v, ...n]) => [[P(...n), colors, {v, flat: true, soft: true}], edges(n, colors[4])]); };
        const rhino = once(() => [0, 1].map(k => { const f = k * 4, g = k * 3; return pic(128, 82, ...wired(
            [NIGHT, L4, -20, 8, -6, 8, -8 + g, 37, -18 + g, 37], [NIGHT, L4, 36, 8, 48, 8, 46 + g, 37, 36 + g, 37], [NIGHT, L4, 53, -14, 61, -3, 59, 10, 54, 2],
            [NIGHT, L2, 54, -16, 32, -30, 26, -2, 54, 0], [NIGHT, L4, 54, 0, 26, -2, 30, 20, 50, 18], [NIGHT, L1, 32, -30, 2, -26, 4, 0, 26, -2], [NIGHT, L3, 4, 0, 26, -2, 30, 20, 2, 22], [NIGHT, L2, 2, -26, -22, -32, -26, -6, 4, 0], [NIGHT, L4, -26, -6, 4, 0, 2, 22, -20, 16],
            [NIGHT, L3, 24, 10, 36, 4, 36 - f, 38, 30 - f, 38], [NIGHT, L2, 36, 4, 47, 12, 44 - f, 38, 36 - f, 38], [NIGHT, L3, -23, 8, -12, 4, -12 - f, 38, -18 - f, 38], [NIGHT, L2, -12, 4, -1, 14, -4 - f, 38, -12 - f, 38],
            [NIGHT, L1, -22, -32, -38, -20, -40, 2, -26, -6], [NIGHT, L3, -26, -6, -40, 2, -34, 16, -20, 16], [NIGHT, L2, -38, -20, -50, -8, -56, 6, -40, 2], [NIGHT, L4, -40, 2, -56, 6, -54, 16, -34, 16],
            [HOT, L2, -56, 6, -50, -6, -62, -27], [HOT, L3, -50, -6, -45, -14, -62, -27], [HOT, L2, -46, -12, -40, -18, -46, -29], [NEON, L2, -24, -30, -16, -31, -17, -40], [NEON, L3, -24, -30, -17, -40, -27, -38])); }));
        boss('wireframe', 104, [{id: 'body', x: 14, y: -2, w: 70, h: 42, weak: true}, {id: 'head', x: -40, y: -2, w: 30, h: 34, weak: true}], [...NEON, ...NIGHT, ...HOT], {
            w: 124, h: 80, gift: 'comet', signs: {vertices: b => [within(b.t, CHARGE, .9, 2.3), 10, 26], charge: b => [until(b.t, CHARGE, 3.75), -56, 10]}, move(t, phase, out) { out.x = 106 + 12 * sin(t * .6) * (1 - abs(rush(t))) - 40 * rush(t); out.y = 72 + 14 * max(0, rush(t)); },
            /* It lets go of its corners two by two. Then it runs at the edge of the picture, and lines come out of the edge. */
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % CHARGE; if (settled(b)) return; if (k > .9 && k < 2.4 && api.every(k - .9, dt, .5 - api.level * .06)) { const n = floor((k - .9) / (.5 - api.level * .06) + .5); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) api.shoot(12 + s * (14 + n * 7), 22, DOWN - s * (.1 + i * .4), 52 - i * 6); } if (past(b.t, dt, CHARGE, 3.75)) { const n = 6 + api.level * 2; for (let i = 0; i < n; i++) api.shoot(-58, 6, DOWN + .5 - i / (n - 1) * 1.75, 48 + (i & 1) * 14); } },
            draw(ctx, b, t) { const {x, y} = b, r = rush(b.t), k = b.t % CHARGE, run = k > 3.1 && k < 3.8, a = rhino()[run ? floor(t * 8) & 1 : floor(t * 1.8) & 1]; if (run) for (let i = 0; i < 5; i++) { ctx.fillStyle = NEON[i & 1 ? 1 : 2]; ctx.fillRect(round(x + 62), round(y - 20 + i * 10), 8 + i * 5 % 12, 1); } put(ctx, a, x, y + (r < 0 ? 1 : 0)); const ex = round(x - 42), ey = round(y - 5); ctx.fillStyle = DARK; ctx.fillRect(ex - 3, ey - 2, 7, 5); ctx.fillStyle = '#fff4a0'; const shut = sin(t * .8) > .985; if (!shut) { const l = round(clamp(((b.ship || 90) - x) / 60, -1, 1)); ctx.fillRect(ex - 2, ey - 1, 5, 3); ctx.fillStyle = DARK; ctx.fillRect(ex + l, ey - 1, 2, 3); } spark(ctx, b, x + 12, y - 4, 10); }
        });
        return made;
    }
    return {parts, bosses, NAMES};
});

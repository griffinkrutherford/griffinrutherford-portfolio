/*
 * The Remainder, who lives at the end of Carry the One (shooter-k5-stages.js): what was left over when the board ran out of numbers.
 * A hermit crab, seen from the side. Its house is loaded from the wrong shelf, out of what other bosses left lying about: an enamel pot, a card
 * drawer, a station clock, a hat, a magnet, a pair of scissors. Whatever is hit often enough falls back into the grid.
 * Its own attacks are in shooter-boss-own.js, their signs in shooter-boss-own-look.js, the floor in shooter-boss-floors.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-brush.js')); else root.ShooterK5Bosses = make(root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (brush) {
    'use strict';
    const {E, B, P, L, O, V, U: R, M, cut} = brush, {sin, cos, abs, floor, round, hypot, max, min, atan2, PI} = Math, TAU = PI * 2, DOWN = PI / 2;

    function bosses(tools) {
        const {once, put, clamp, smooth, DARK, WHITE} = tools, pic = brush.byHand(tools), BOSSES = {};
        const SHELL = {pot: ['#e8f8ff', '#8cc8f0', '#4080c0', '#284c88', '#101c44'], rim: ['#ffe0a8', '#f09058', '#b04838', '#5c2030', '#280c20'], wood: ['#ffe0b0', '#d89858', '#985838', '#583028', '#241420'], brass: ['#fffad0', '#ffd460', '#d08c30', '#7c4c28', '#301820'], card: ['#ffffff', '#f4ecd8', '#c8b8a8', '#847484', '#302440'], felt: ['#c8a8ff', '#7c58d0', '#4c3498', '#2c1c60', '#100a2c'], iron: ['#ffb8c8', '#f04870', '#b02058', '#681444', '#280828'], steel: ['#ffffff', '#d0dcf0', '#8c9cc0', '#4c5884', '#181c3c'], crab: ['#fff0c0', '#ffb868', '#f07c40', '#b04038', '#401430'], belly: ['#fff8e0', '#ffdca0', '#f0a868', '#b06850', '#401c30']};
        /* The colors a block has when it was given somebody else's. */
        const ODD = {pot: ['#f0ffd0', '#90f070', '#30b060', '#186048', '#08242c'], rim: ['#ffd0ff', '#f060d0', '#a030a0', '#581868', '#200830'], wood: ['#d0fff8', '#50e0d8', '#208ca0', '#184c70', '#081c38'], brass: ['#ffd0e8', '#ff70b0', '#c03888', '#681c60', '#280830'], card: ['#ffff90', '#ffd020', '#c08810', '#685020', '#282018'], felt: ['#ffe0a0', '#ffa030', '#c05818', '#682818', '#280c18'], iron: ['#d0f0ff', '#50b0ff', '#2468d0', '#183888', '#081440'], steel: ['#d8ffb0', '#88e050', '#389848', '#1c5440', '#081c24'], crab: ['#ffd0f8', '#f070d8', '#a83cb0', '#582078', '#200c3c'], belly: ['#ffd0f8', '#f070d8', '#a83cb0', '#582078', '#200c3c']};
        /* A picture out of tiles: a few in the colors of another, a few from one place too far to the right. Each wrong one has its corners marked. */
        function tiled(w, h, make, share = .2) {
            const good = pic(w, h, ...make(SHELL)), odd = pic(w, h, ...make(ODD)), ctx = good.getContext('2d'), n = 8;
            for (let j = 0; j * n < good.height; j++) for (let i = 0; i * n < good.width; i++) {
                const k = (Math.imul(i * 73 + j * 151 + w * 7, 2654435761) >>> 16) % 100 / 100; if (k > share) continue; const x = i * n, y = j * n, shift = k < share * .3 ? n : 0;
                ctx.globalCompositeOperation = 'source-atop'; ctx.drawImage(odd, min(x + shift, good.width - n), y, n, n, x, y, n, n); ctx.fillStyle = '#e8fcff'; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x, y, 1, 2); ctx.fillRect(x + 6, y + 7, 2, 1); ctx.fillRect(x + 7, y + 6, 1, 2); ctx.globalCompositeOperation = 'source-over';
            }
            return good;
        }

        const pot = once(() => tiled(84, 60, C => [
            [O(33, -8, 9, 4), C.rim], [R(-36, -23, -12, -23, 12, -23, 35, -23, 36.6, -8, 34, 8, 26, 22, 13, 28, -2, 29, -17, 28, -30, 21, -37, 6, -38, -9), C.pot, {tex: (x, y) => (x * 7 + y * 13 & 63) === 5 ? .3 : x < -29 ? -.12 : abs(x + 27 - y * .05) < 2 && y > -16 && y < 12 ? .3 : 0}],
            [B(-1, -23, 78, 7, 3), C.rim], [R(0, 13, -6, 8, -8.6, 0, -7.4, -8.6, -3, -4.4, 0, -11, 3.4, -4.6, 7.6, -8, 8.6, 1, 5.4, 9), C.rim, {v: .06}], [V([0, 12, 1.2], [1.6, 18, 1.2], [.6, 25, 1.2]), C.pot, {v: .3, soft: true}], [E(-5, 18, 5, 2, .5), C.pot, {v: .3, soft: true}], [E(7, 17, 5, 2, -.5), C.pot, {v: .3, soft: true}]
        ]));
        const mouth = once(() => pic(26, 36, [E(0, 0, 12, 17), ['#584880', '#382c60', '#201840', '#100c28', '#080618'], {v: -.3}], [cut(E(0, 0, 12, 17), E(1.4, 0, 9.4, 14)), SHELL.steel, {v: -.1}]));
        const drawer = once(() => tiled(42, 34, C => [
            [B(2, 0, 36, 32, 2), C.wood, {tex: (x, y) => abs(sin(y * .9 + sin(x * .2) * 1.4)) > .94 ? -.12 : 0}], [B(2, -8, 30, 11, 1), C.wood, {v: .14}], [B(2, 7, 30, 11, 1), C.wood, {v: .1}], [B(2, -8, 12, 5, 1), C.card], [B(2, 7, 12, 5, 1), C.card], [E(2, -3, 2.4, 1.6), C.brass], [E(2, 12, 2.4, 1.6), C.brass], [B(-10, -17, 9, 5), C.card, {v: .1}], [B(-3, -18, 9, 5), C.card, {v: -.04}]
        ], .16));
        const clock = once(() => [0, 1, 2, 3].map(q => tiled(36, 36, C => [
            [E(0, 0, 16.4), C.brass], [E(0, 0, 12.6), C.card, {flat: true, tex: (x, y) => { const a = (atan2(y, x) / TAU * 12 + 24) % 1, r = hypot(x, y); return r > 9.6 && r < 11.8 && (a < .12 || a > .88) ? DARK : 0; }}], [L([0, 0, .9], [8.4 * cos(q * PI / 2 - DOWN), 8.4 * sin(q * PI / 2 - DOWN), .7]), C.felt, {v: -.4, flat: true}], [L([0, 0, 1.1], [-4.6, -3.4, 1]), C.felt, {v: -.4, flat: true}], [E(0, 0, 1.8), C.iron]
        ], .13)));
        const hat = once(() => tiled(48, 40, C => [
            [R(-13, 12, -14.6, 2, -13.6, -8, -16.6, -15, -6, -17.6, 6, -16.4, 16, -14, 14.6, -4, 12.4, 3, 13, 12, 0, 14), C.felt, {tex: x => abs(x + 8) < 1.4 ? .24 : 0}], [E(0, -16, 15, 2.6), C.felt, {v: .18}], [P(-14, 11, -14.8, 3, 14, 3, 13, 11), C.iron], [B(5, 7, 7, 7, 1), C.brass], [B(5, 7, 3, 3), C.felt, {v: -.3}], [V([-20, 11.6, 2.6], [-9, 14, 4], [4, 13.6, 4.2], [15, 13, 3.4], [21, 9.6, 2]), C.felt, {v: .1}]
        ], .16));
        /* One claw is a magnet, the other a pair of scissors: open 0 to 2. */
        const magnet = once(() => tiled(50, 44, C => [[cut(V([-14, -12, 7], [-3, -13, 7.2], [7, -8, 7.4], [10.4, 0, 7.6], [7, 9, 7.4], [-3, 13, 7.2], [-14, 12, 7]), B(-30, 0, 22, 80)), C.iron, {tex: (x, y) => abs(hypot(x + 3, y) - 15) < .9 && x > -10 ? .22 : 0}], [B(-15, -12.4, 8, 14.6, 1), C.steel], [B(-15, 12.4, 8, 14.6, 1), C.steel]], .14));
        const blades = once(() => [0, 1, 2].map(k => { const a = .1 + k * .24, c = cos(a), s = sin(a), arm = (q, len) => [-len * c, len * s * q]; return tiled(66, 52, C => [-1, 1].flatMap(q => { const [bx, by] = arm(q, 30), [hx, hy] = arm(q, -17); return [[O(hx, hy, 7, 4), C.iron], [L(arm(q, -11).concat(2.6), [0, 0, 2.8]), C.iron], [P(1, -3.6 * q, bx, by, -1, 3.6 * q), C.steel, {v: q * .08}]]; }).concat([[E(0, 0, 2.6), C.brass]]), .1); }));

        /* What lives in it. look: where it looks. */
        /* Three of them: at rest, drawn back before it does something, and stretched forward when it does. */
        const head = once(() => [0, 1, 2].map(q => { const f = q === 1 ? 3 : q === 2 ? -3 : 0, h = q === 1 ? 1.6 : q === 2 ? -1 : 0; return tiled(64, 50, C => [
            [V([-15 + f, 14, 2.4], [-19 + f, 19, 1.8], [-16 + f, 23.4, .8]), C.belly, {v: -.1}], [V([-10 + f, 17, 2.4], [-13 + f, 21.4, 1.7], [-9 + f, 24, .8]), C.belly, {v: -.1}],
            [M(2, V([27, 7, 9.6], [15, 5 - h, 12.4 + h], [3 + f * .4, 4 - h, 13 + h], [-9 + f, 6, 10.6], [-18 + f, 9, 7]), E(-8 + f, 12, 9, 6.6), E(-2 + f * .4, -5 - h, 8, 5), V([14, -4 - h, 4], [20, -7 - h, 2.6], [25, -5, 1])), C.crab, {tex: (x, y) => { const a = abs(x - 9 - (y - 5) ** 2 * .028), b = abs(x - 19 - (y - 5) ** 2 * .022); return a < .8 || b < .8 ? -.24 : a < 2 && x > 9 || b < 2 && x > 19 ? .12 : 0; }}],
            [V([22, 16, 3], [10, 18, 4], [-2 + f * .4, 18.4, 3]), C.belly, {soft: true, v: -.04}], [V([-19 + f, 12, .7], [-14 + f, 15.6, .8], [-7 + f, 15.4, .8], [-3 + f, 12.6, .6]), C.crab, {v: -.5, flat: true, soft: true}],
            ...[[2, 9, 3.2, 2.1], [-20 + f, 8, 2.2, 1.5], [-3, -6 - h, 1.6, 1.2], [2.6, -7 - h, 1.2, 1], [6, -3 - h, 1.3, 1.1]].map(([x, y, a, b]) => [E(x, y, a, b, -.2), C.iron, {v: .16, soft: true}])
        ], .1); }));
        /* It is shy about this part. */
        const tail = once(() => [0, 1, 2].map(q => { const w = (q - 1) * 2; return pic(62, 46, [M(1.6, V([-22, 3, 10], [-10, 2, 11.6], [2, 3, 10.6], [12, 0, 8.4], [19, -7 + w * .5, 6.2], [18 + w * .4, -14 + w, 4], [12 + w, -16 + w, 2]), E(-12, 8, 9, 6)), SHELL.belly, {tex: (x, y) => { const a = Math.sin((x + y * .3 - .02 * y * y) * .92); return a > .9 ? -.22 : a > .62 ? .1 : 0; }}], ...[[-9, 5, 2.6, 1.8], [1, 9, 1.8, 1.2], [7, -3, 1.6, 1.3]].map(([x, y, a, b]) => [E(x, y, a, b), SHELL.iron, {v: .2, soft: true}])); }));
        /* Two dark beads, as crabs have them, with a rim of brass round the longer one: it is always examining something. */
        const bead = once(() => [pic(12, 14, [E(0, 0, 3, 3.6), SHELL.iron, {v: -.3}]), pic(16, 16, [E(0, 0, 5.4), SHELL.brass], [E(0, 0, 3.6), SHELL.iron, {v: -.3}])]);
        const leg = once(() => [0, 1, 2].map(k => { const q = (k - 1) * 4; return pic(36, 42, [M(1.2, V([5, -16, 5.4], [-1 + q * .1, -12, 4.8], [-8 + q * .3, -7 - abs(q) * .4, 4.4], [-10 + q * .7, 1, 3.2]), V([-10 + q * .7, 1, 3.4], [-10 + q, 7, 3])), SHELL.crab, {tex: (x, y) => abs(y + 6 + x * .4) < .7 ? -.16 : 0}], [V([-10 + q, 6, 3], [-9 + q * 1.2, 12, 2.2], [-6 + q * 1.4, 18, .6]), SHELL.belly, {v: -.1}], ...[-3, 3].map(y => [V([-6 + q * .5, y, .8], [-3 + q * .5, y + 1.4, .4]), SHELL.crab, {v: -.2, soft: true}])); }));
        /* And what is left of it in the end, with a number that is its own. */
        const small = once(() => [0, 1].map(k => pic(46, 38, ...[-9, -2, 5].map((x, i) => [V([x + 3, 5, 2.4], [x - 1, 9, 2], [x - 2 + (i + k & 1 ? 1.6 : -.6), 15, .7]), SHELL.crab]), [M(1.4, V([14, 4, 5.4], [6, 1.6, 7], [-4, 2, 6.4], [-9, 4, 4]), V([-9, 4, 2.6], [-14, 1 - k * 2, 2.6], [-17, -2 - k * 3, 2.6])), SHELL.crab], [M(1, V([-16, -1 - k * 4, 2.2], [-22, -2 - k * 4, 2.4], [-24, -6 - k * 4, .6]), V([-16, -1 - k * 4, 2.2], [-17, -7 - k * 4, 2], [-20, -10 - k * 4, .6])), SHELL.crab, {v: .1}], [V([14, 7, 3], [17.6, 1, 3.4], [15, -4, 2.8], [10, -4.6, 1.6]), SHELL.belly], [V([-5, -3, 1.2], [-7, -6, 1.2], [-9, -8, 1.2]), SHELL.crab], [V([1, -4, 1.2], [.4, -8, 1.2], [1, -12, 1.2]), SHELL.crab], [E(-9, -9, 2.3, 2.6), SHELL.iron, {v: -.3}], [E(1, -13, 3.3), SHELL.brass], [E(1, -13, 2.1), SHELL.iron, {v: -.3}], [E(-5, 5, 2, 1.3), SHELL.iron, {soft: true, v: .16}])));
        /* A joint between two places: an arm of a crab is short and has an elbow. */
        const arm = (ctx, x0, y0, x1, y1, x2, y2) => { for (const [grow, ink, off] of [[2, DARK, 0], [0, SHELL.crab[3], 0], [-2, SHELL.crab[2], -1], [-6, SHELL.crab[1], -2]]) { ctx.fillStyle = ink; for (let i = 0; i <= 30; i++) { const k = i / 30, j = 1 - k, w = 9 + grow + (k < .25 ? 2 : 0), c = w > 6 ? 2 : w > 3 ? 1 : 0, X = round(j * j * x0 + 2 * j * k * x1 + k * k * x2 - w / 2 + off), Y = round(j * j * y0 + 2 * j * k * y1 + k * k * y2 - w / 2 + off); ctx.fillRect(X + c, Y, w - c * 2, w); ctx.fillRect(X, Y + c, w, w - c * 2); } } };

        /* What falls off goes out tile by tile, from the bottom up; a few go down a little way in steps. More of them would flicker. at: seconds since. */
        function falls(ctx, art, x, y, at, calm) {
            const n = 8, left = round(x - art.width / 2), top = round(y - art.height / 2);
            for (let j = 0; j * n < art.height; j++) for (let i = 0; i * n < art.width; i++) { const wait = (art.height / n - j) * .07 + (i * 5 % 7) * .05, t = max(0, at - wait), drop = floor((calm ? 0 : t * t * 90) / n) * n; if (t > 0 && (calm || (i * 5 + j * 3) % 11 || drop > 56)) continue; const w = min(n, art.width - i * n), h = min(n, art.height - j * n); if (top + j * n + drop < 280) ctx.drawImage(art, i * n, j * n, w, h, left + i * n, top + j * n + drop, w, h); }
        }
        /* The other way round: it is loaded, a tile at a time, from the top left as a page is read. k 0 to 1. */
        function loads(ctx, art, x, y, k) {
            if (k >= 1) return put(ctx, art, x, y); const n = 8, cols = Math.ceil(art.width / n), rows = Math.ceil(art.height / n), many = floor(k * cols * rows), left = round(x - art.width / 2), top = round(y - art.height / 2);
            for (let q = 0; q < many; q++) { const i = q % cols, j = floor(q / cols), w = min(n, art.width - i * n), h = min(n, art.height - j * n); ctx.drawImage(art, i * n, j * n, w, h, left + i * n, top + j * n, w, h); }
        }

        /* Where everything is, from the middle of the boss, and when it comes: seconds into its entrance. */
        const PIECES = {pot: [20, 2, .5], drawer: [47, 20, 1.1], clock: [42, -36, 1.5], hat: [8, -41, 1.9], magnet: [-49, 35, .9], blades: [-47, -20, 1.3]};
        const ENTER = 3, GRID = 8;
        const gone = (b, id) => b.shed && b.shed[id] > 0;
        const parts = [{id: 'head', x: -24, y: 10, w: 34, h: 32, weak: true}, {id: 'hat', x: 8, y: -40, w: 34, h: 32, weak: true, hp: 1e9}, {id: 'clock', x: 42, y: -36, w: 30, h: 30, weak: true, hp: 1e9}, {id: 'pot', x: 18, y: 2, w: 68, h: 46, weak: true, hp: 1e9}];
        /* What falls when: at the end of a stage, and halfway through it. */
        const SHED = [['hat', 'drawer'], ['clock'], ['pot']];
        const pinch = {id: 'pinch', shows: 'swapped', from: [[-40, -20], [-46, 34]], tell: .8, length: 3.4, rest: .9, step(t, dt, api) { const wait = .8 * (1.15 - api.level * .1); if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5), at = n & 1 ? [-40, -20] : [-46, 34], a = clamp(api.aim(at[0], at[1]), DOWN - .8, DOWN + .8), wide = 2 + (api.level > 1); if (n % 3 === 2) { api.launch('swapped', at[0], at[1], DOWN); return; } for (let i = -wide; i <= wide; i++) if (i) api.shoot(at[0], at[1], a + i * .17, 58 - abs(i) * 3); }};
        const change = {id: 'small change', shows: 'parcel', from: [[2, 24], [38, 24]], tell: .8, length: 3.8, rest: .9, step(t, dt, api) { const wait = .3 * (1.15 - api.level * .08); if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5); if (n % 4 === 3) { api.launch('parcel', 20 + (n % 3 - 1) * 14, 24, DOWN + ((n * 3 % 7) - 3) * .13); return; } api.shoot(20 + (n % 5 - 2) * 9, 24, DOWN + ((n * 3 % 7) - 3) * .13, 46, {accel: 12}); }};
        const over = {id: 'rolls over', tell: .9, length: 4, rest: 1, step(t, dt, api) { const wait = .85 * (1.12 - api.level * .08); if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5), many = 10 + api.level * 2, gap = n * 4 % many; for (let i = 0; i < many; i++) if (i !== gap && i !== (gap + 1) % many) api.shoot(-24, 14, i / many * TAU + n * .2, 48); }};

        BOSSES.k5a = {
            id: 'k5a', name: 'The Remainder', line: 'What was left over is standing in the way.', w: 128, h: 98, enter: ENTER,
            hints: ['Your shots load as something better on the wrong side of the seam. Those hit harder.', 'Stand where the picture is wrong and shoot from there. Hit the crab, or what it wears.', 'Every shot counts. Shots from the wrong half count for more. What it carries falls off on the way.'],
            /* One sway for all three stages: a jump in it would drag the whole pattern across the picture, and that flickers. */
            move(t, phase, out) { out.x = 92 + 25 * sin(t * .42); out.y = 74 + 3 * sin(t * .9); },
            phases: [{hp: 124, parts, attacks: [pinch, change]}, {hp: 136, parts, attacks: [change, pinch]}, {hp: 130, parts, attacks: [over, change, pinch]}],
            start(api) { const b = api.boss; if (!b.phase || !b.shed) b.shed = {hat: 0, clock: 0, drawer: 0, blades: 0, magnet: 0, pot: 0}; for (let n = 0; n < b.phase; n++) for (const id of SHED[n]) b.shed[id] ||= .01; },
            steer(api, phase, out, dt) {
                const b = api.boss, left = b.hp / b.maxHp; if (b.entering) return; const [first] = SHED[b.phase] || [];
                if (first && left < .5 && !b.shed[first]) { b.shed[first] = .01; api.emit('bossPart', b.x + PIECES[first][0], b.y + PIECES[first][1], api.gain(600), 'lid'); }
                for (const id in b.shed) if (b.shed[id]) b.shed[id] += dt;
                b.parts[1].alive = !b.shed.hat; b.parts[2].alive = !b.shed.clock; b.parts[3].alive = !b.shed.pot;
            },
            draw(ctx, boss, t, calm) {
                const {x, y, dying, attack: act} = boss, shed = boss.shed || {}, came = boss.entering ? ENTER - boss.entering : 9, still = calm ? 0 : t, busy = !dying && act.state === 'fire', step = floor(still * 2.6), off = dying > 0;
                const has = (id, art, dx = 0, dy = 0) => { const [px, py, when] = PIECES[id]; if (off) { falls(ctx, art, x + px, y + py, (shed[id] || 0) + dying * 3, calm); return; } if (shed[id]) { if (shed[id] < 3) falls(ctx, art, x + px, y + py, shed[id], calm); return; } loads(ctx, art, x + px + dx, y + py + dy, (came - when) / .9); };
                if (off) { // the house is gone, and somebody waves
                    has('drawer', drawer()); has('pot', pot()); has('clock', clock()[0]); has('hat', hat()); has('magnet', magnet()); has('blades', blades()[1]);
                    const k = smooth(dying * 1.2 - .1), sy = y + 20; put(ctx, small()[floor(still * 3) & 1], x - 14, sy); ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 24, round(sy) - 11, 1, 1); ctx.fillRect(round(x) - 14, round(sy) - 14, 1, 1);
                    if (k > .3) { const nx = round(x) - 2, ny = round(sy) - 9; ctx.fillStyle = WHITE; ctx.fillRect(nx + 3, ny, 3, 11); ctx.fillRect(nx + 1, ny + 2, 2, 2); ctx.fillRect(nx, ny + 11, 9, 2); }
                    return;
                }
                const bob = round(sin(still * 1.7)), legs = leg(), pinches = busy && act.id === 'pinch', cuts = busy && act.id === 'cut and paste', grabs = busy && act.id === 'carry the one';
                has('drawer', drawer(), 0, bob);
                for (let i = 2; i >= 0; i--) put(ctx, legs[(step + i) % 3], x - 2 + i * 15, y + 33 + (i === 1 ? 1 : 0));
                has('clock', clock()[calm ? 0 : floor(t * (act.id === 'traces' ? 1.5 : .5)) & 3], 0, bob);
                if (came > .5) { if (shed.pot) put(ctx, tail()[calm ? 1 : [0, 1, 2, 1][floor(t * 3 - .8) & 3]], x + 14, y + 8 + bob); else put(ctx, mouth(), x - 10, y + 6 + bob); }
                has('hat', hat(), 0, bob); has('pot', pot(), 0, bob);
                /* The scissors behind the head, the magnet before it. */
                const sx = x - 47 + (pinches ? 3 * sin(act.t * 7) : 0), syy = y - 20 + 2 * sin(still * 1.3); if (!shed.blades) { if (came > 1.3) arm(ctx, x - 20, y + 8, x - 14, y - 16, sx + 19, syy + 2); has('blades', blades()[calm ? 1 : cuts ? floor(act.t * 4) & 1 ? 0 : 2 : pinches ? floor(act.t * 3) % 3 : 1], sx - x + 47, syy - y + 20); }
                for (const s of [0, 1]) for (let i = 0; i < 22; i++) { ctx.fillStyle = i % 6 < 3 ? SHELL.crab[2] : SHELL.belly[1]; ctx.fillRect(round(x - 42 - i * 1.1 - s * 2), round(y + 8 + bob - s * 3 - 9 * sin(i / 22 * PI * .8) + (calm ? 0 : 2 * sin(t * 1.4 + i * .16 + s) * i / 22)), 2, 2); }
                put(ctx, head()[act.state === 'tell' ? 1 : busy ? 2 : 0], x - 24, y + 8 + bob);
                /* The eyes take turns: one goes up to look at the ship while the other looks something over. Up close they are small, and never level. */
                const look = clamp(((boss.ship || 90) - x) / 50, -1, 1), up = calm ? 1 : .5 + .5 * clamp(2.4 * sin(t * .8), -1, 1), wide = act.state === 'tell' ? 1 : 0;
                for (const [ex, ey, sw] of [[-24, -3 - 2 * (1 - up), 0], [-45 - 3 * up, 3 - 5 * up, 1]]) { const far = round(look * (sw ? 3 : 2)), lx = round(x + ex + far), ly = round(y + ey - wide * 2), rx = x + (sw ? -31 : -25), ry = y + 9 + bob, many = 18; for (const edge of [3, 1]) for (let q = 0; q <= many; q++) { const k = q / many, w = round(rx + (lx - rx) * k), h = round(ry + (ly - ry) * k + (sw ? 3 * sin(k * PI) : 0)); ctx.fillStyle = edge > 1 ? DARK : SHELL.crab[q % 5 ? 1 : 2]; ctx.fillRect(w - (edge >> 1) - 1, h - (edge >> 1) - 1, edge + 2, edge + 2); } put(ctx, bead()[sw], lx, ly); if (!calm && (t + sw * 1.7) % 4.6 < .14) { ctx.fillStyle = SHELL.crab[2]; ctx.fillRect(lx - 2, ly - 2, 5, 5); } else { ctx.fillStyle = WHITE; ctx.fillRect(lx - 1 + round(look), ly - 2, 2, 1); ctx.fillRect(lx - 1 + round(look), ly - 1, 1, 1); } }
                const mx = x - 49, my = y + 35 + (grabs ? -4 * abs(sin(act.t * 3)) : 2 * sin(still * 1.1 + 2)); if (!shed.magnet) { if (came > .9) arm(ctx, x - 18, y + 18, x - 16, y + 34, mx + 15, my + 1); has('magnet', magnet(), 0, my - y - 35); }
                if (boss.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 36, round(y) + 2, 8, 2); ctx.fillRect(round(x) - 33, round(y) - 1, 2, 8); }
            }
        };
        return BOSSES;
    }
    return {bosses};
});

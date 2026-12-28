/*
 * The sections and the mini bosses of worlds 4 to 6: the garden, the cathedral and the seam. Built like shooter-w1-long.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-w1-long.js'), require('./shooter-brush.js')); else root.ShooterW4Long = make(root.ShooterLong, root.ShooterW1Long, root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (Long, first, brush) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, PI} = Math, TAU = PI * 2, DOWN = PI / 2;

    const NAMES = {can: 'Daily Duty', snail: 'No Rush', trio: 'Full House', crow: 'Day Shift', candles: 'Low Light', lift: 'Wrong Floor', slinky: 'Going Down', organ: 'Sunday Best', gargoyle: 'Old Drain', scissors: 'Cut Short', cushion: 'Sore Point', zipper: 'Halfway', spool: 'Loose End'};

    const parts = ({e, w, dance}) => ({
        /* World 4: masses that bend every course. */
        '4-1': [{hell: ['flower']},
            {hell: ['fan'], dives: 1.1, fire: .5, grid: ['ww.cc.ww', '.gghhgg.', 'g.gggg.g', '..s..s..'], entries: [e(['fall', '~fall'], 10), e(['side', '~side'], 8), e('snake', 8)]},
            {mini: 'can', rules: {}},
            {hell: ['wall'], speed: 55, fire: .5, waves: [w(0, 'drifter', 'weave', 7, .3), w(1, 'drifter', '~weave', 7, .3), w(5, 'wing', 'hook', 8, .22), w(6.5, 'heavy', 'slide', 3, .7), w(9, 'wing', '~hook', 8, .22), w(11, 'courier', '~cross', 1), w(12, 'splitter', 'arch', 6, .4)]},
            {hell: ['flower', 'ring'], dives: 1.4, fire: .6, grid: ['h.kwwk.h', 'wwggggww', 'gg.ss.gg'], entries: [e(['orbit', '~orbit'], 8), e(['swoop', '~swoop'], 8), e('coil', 6)]}],
        '4-2': [{hell: ['ring']},
            {hell: ['curtain'], speed: 65, fire: .5, waves: [w(0, 'wing', 'arch', 8, .22), w(1, 'wing', '~arch', 8, .22), w(5, 'splitter', 'plunge', 5, .45), w(6, 'splitter', '~plunge', 5, .45), w(9, 'heavy', 'cross', 3, .7), w(11, 'rock', null, 5, .4, {xs: [30, 60, 90, 120, 150]}), w(13, 'courier', 'slide', 1)]},
            {mini: 'snail'},
            {hell: ['spiral', 'fan'], dives: 1.4, fire: .6, grid: ['k.hccw.k', 'wwwwwwww', '.ggssgg.', 'g..gg..g'], entries: [e(['dive', '~dive'], 8), e(['coil', '~coil'], 8, .18), e(['side', '~side'], 8)]},
            {save: true, hell: ['stream'], speed: 85, fire: .6, waves: [w(0, 'rock', null, 7, .35, {xs: [90, 60, 120, 30, 150, 75, 105]}), w(4, 'drifter', 'weave', 8, .26), w(5, 'drifter', '~weave', 8, .26), w(9.5, 'heavy', '~slide', 3, .7), w(11.5, 'wing', 'hook', 8, .2), w(12.5, 'wing', '~hook', 8, .2), w(16, 'courier', 'cross', 1), w(17, 'splitter', '~arch', 6, .35)]},
            {hell: ['flower', 'stream'], dives: 1.6, fire: .7, grid: ['hh.kk.hh', 'w.wwww.w', 'gsggggsg'], entries: [e(['snake', '~snake'], 8), e(['orbit', '~orbit'], 8), e('fall', 6)]},
            {hell: ['wall', 'ring'], dives: 1.7, fire: .7, grid: ['.k.cc.k.', 'whwggwhw', 'g.gssg.g', '.gg..gg.'], entries: [e(['swoop', '~swoop'], 10, .14), e(['fall', '~fall'], 8, .16), e(['dive', '~dive'], 8)]}],
        '4-2+': [{hell: ['wall']},
            {hell: ['ring', 'fan'], dives: 1.5, fire: .6, grid: ['w.hkkh.w', 'wwggggww', 's.g..g.s', '.gg..gg.'], entries: [e(['swoop', '~swoop'], 10, .12), e(['fall', '~fall'], 8, .12), e(['dive', '~dive'], 6)]},
            {mini: 'trio'},
            {hell: ['curtain', 'spiral'], speed: 100, fire: .6, waves: [w(0, 'rock', null, 6, .35, {xs: [20, 160, 50, 130, 80, 100]}), w(2, 'wing', 'cross', 7, .42), w(3, 'wing', '~cross', 7, .42), w(6.5, 'heavy', 'weave', 3, .8), w(7, 'heavy', '~weave', 3, .8), w(11, 'splitter', 'slide', 6, .42), w(13, 'courier', '~slide', 2, .5), w(14, 'drifter', 'plunge', 7, .42)]},
            {save: true, hell: ['wall', 'flower'], speed: 120, fire: .7, waves: [w(0, 'drifter', 'arch', 7, .42), w(1, 'drifter', '~arch', 7, .42), w(4.5, 'wing', 'hook', 7, .42), w(5.5, 'wing', '~hook', 7, .42), w(9, 'heavy', 'cross', 3, .6), w(9.6, 'heavy', '~cross', 3, .6), w(13, 'splitter', 'weave', 6, .42), w(15, 'wing', 'plunge', 7, .42)]}],
        '4-B': [
            {hell: ['flower', 'fan'], dives: 1.4, fire: .6, rules: {march: true, wells: [{x: 60, y: 150, pull: 800, sway: 30, rate: .5}]}, grid: ['.k.hh.k.', 'wwwccwww', 'gg.ss.gg', '.gg..gg.'], entries: [e(['side', '~side'], 10), e(['coil', '~coil'], 8, .18), e('snake', 6)]},
            {hell: ['wall'], speed: 75, fire: .6, waves: [w(0, 'wing', 'plunge', 8, .22), w(1.5, 'wing', '~plunge', 8, .22), w(5, 'drifter', 'weave', 8, .26), w(6, 'drifter', '~weave', 8, .26), w(10, 'heavy', 'slide', 3, .7), w(11, 'splitter', '~cross', 6, .35)]},
            {mini: 'crow'},
            {hell: ['spiral', 'ring'], dives: 1.6, fire: .7, rules: {march: true, wells: [{x: 120, y: 150, pull: 800, sway: 30, rate: .5}]}, grid: ['h.kwwk.h', 'wgwggwgw', '.gsggsg.'], entries: [e(['orbit', '~orbit'], 8), e(['dive', '~dive'], 8), e(['swoop', '~swoop'], 6)]},
            {hell: ['flower', 'stream']}],

        /* World 5: out at one side, in at the other. */
        '5-1': [{hell: ['fan']},
            {hell: ['ring'], dives: 1.2, fire: .5, grid: ['w.w.cc.w.w', 'gg.gggg.gg', '.h.s..s.h.'], entries: [e(['side', '~side'], 10), e(['orbit', '~orbit'], 8), e('fall', 6)]},
            {mini: 'candles'},
            {hell: ['curtain'], speed: 60, fire: .5, waves: [w(0, 'wing', 'slide', 8, .24), w(1.5, 'wing', '~slide', 8, .24), w(5, 'drifter', 'cross', 7, .3), w(6, 'drifter', '~cross', 7, .3), w(9, 'heavy', 'arch', 3, .7), w(11, 'courier', 'weave', 1), w(12, 'splitter', '~slide', 6, .4)]},
            {hell: ['spiral', 'fan'], dives: 1.5, fire: .6, grid: ['k.h.ww.h.k', 'wwwwwwwwww', 'g.gg..gg.g'], entries: [e(['snake', '~snake'], 10), e(['fall', '~fall'], 8), e(['dive', '~dive'], 6)]}],
        '5-2': [{hell: ['curtain']},
            {hell: ['stream', 'ring'], dives: 1.3, fire: .6, grid: ['wwh.cc.hww', '.gg.gg.gg.', 'g..gssg..g'], entries: [e(['swoop', '~swoop'], 10), e(['coil', '~coil'], 8, .18), e('side', 6)]},
            {mini: 'lift'},
            {hell: ['wall'], speed: 75, fire: .6, waves: [w(0, 'wing', 'arch', 8, .22, {hue: 0}), w(1.5, 'wing', '~arch', 8, .22, {hue: 1}), w(5, 'splitter', 'weave', 5, .45, {hue: 1}), w(6, 'splitter', '~weave', 5, .45, {hue: 0}), w(9.5, 'rock', null, 5, .4, {xs: [20, 55, 90, 125, 160]}), w(12, 'heavy', 'cross', 3, .7, {hue: 0}), w(13, 'courier', '~slide', 1)]},
            {save: true, hell: ['flower', 'fan'], dives: 1.7, fire: .7, grid: ['kk.hwwh.kk', 'wwggwwggww', 'g.gggggg.g'], entries: [e(['orbit', '~orbit'], 10), e(['dive', '~dive'], 8), e(['snake', '~snake'], 6)]}],
        '5-2+': [{hell: ['ring', 'fan']},
            {hell: ['curtain', 'spiral'], speed: 95, fire: .6, waves: [w(0, 'wing', 'cross', 9, .2), w(1, 'wing', '~cross', 9, .2), w(4.5, 'heavy', 'slide', 3, .6), w(5.2, 'heavy', '~slide', 3, .6), w(9, 'splitter', 'hook', 6, .35), w(10, 'splitter', '~hook', 6, .35), w(13.5, 'courier', 'weave', 2, .5), w(14, 'rock', null, 6, .35, {xs: [160, 130, 100, 70, 40, 90]})]},
            {mini: 'slinky'},
            {hell: ['flower', 'stream'], dives: 1.7, fire: .7, grid: ['h.kwccwk.h', 'wwwwwwwwww', '.ggsggsgg.'], entries: [e(['fall', '~fall'], 10, .12), e(['side', '~side'], 8, .12), e(['coil', '~coil'], 8, .18)]},
            {save: true, hell: ['wall', 'ring'], dives: 1.9, fire: .8, grid: ['k.hk..kh.k', 'wwwggggwww', 'sggsggsggs'], entries: [e(['swoop', '~swoop'], 10, .12), e(['orbit', '~orbit'], 8, .12), e(['dive', '~dive'], 8, .12)]}],
        '5-3': [OWN, {mini: 'organ'}, {kind: 'dance', waves: dance([['weave', '~weave'], ['petals', '~petals'], 'halo', ['eight', '~eight'], ['spiral', '~spiral']])}, {kind: 'dance', waves: dance([['drop', '~drop'], 'rose', ['knot', '~knot'], ['ribbon', '~ribbon'], ['halo', '~halo']])}],
        '5-B': [
            {hell: ['ring', 'stream'], dives: 1.5, fire: .6, grid: ['.hk.cc.kh.', 'wwwwwwwwww', 'gg.gssg.gg'], entries: [e(['side', '~side'], 10), e(['snake', '~snake'], 10), e('orbit', 6)]},
            {hell: ['curtain'], speed: 85, fire: .6, waves: [w(0, 'wing', 'slide', 9, .2), w(1, 'wing', '~slide', 9, .2), w(5, 'heavy', 'cross', 3, .6), w(7, 'drifter', 'plunge', 9, .22), w(9, 'drifter', '~plunge', 9, .22), w(12, 'splitter', 'arch', 6, .35)]},
            {mini: 'gargoyle'},
            {hell: ['spiral', 'fan'], dives: 1.7, fire: .7, grid: ['kh.wwww.hk', 'wwggwwggww', '.sggggggs.'], entries: [e(['dive', '~dive'], 10), e(['coil', '~coil'], 8, .18), e(['fall', '~fall'], 6)]},
            {hell: ['ring', 'flower']}],

        /* World 6: left is right for a while. */
        '6-1': [{hell: ['fan']},
            {hell: ['flower'], dives: 1.3, fire: .5, grid: ['h.wccw.h', 'wwggggww', 'g.ssss.g', '.gg..gg.'], entries: [e(['coil', '~coil'], 10, .18), e(['side', '~side'], 8), e('snake', 6)]},
            {mini: 'scissors'},
            {hell: ['wall'], speed: 65, fire: .6, waves: [w(0, 'drifter', 'arch', 8, .26), w(1.5, 'drifter', '~arch', 8, .26), w(5, 'wing', 'hook', 9, .2), w(7, 'wing', '~hook', 9, .2), w(10, 'heavy', 'weave', 3, .8), w(12, 'courier', '~cross', 1), w(13, 'splitter', 'plunge', 6, .4)]},
            {hell: ['spiral', 'ring'], dives: 1.6, fire: .7, grid: ['kk.hh.kk', 'wwwwwwww', 'sg.gg.gs'], entries: [e(['orbit', '~orbit'], 10), e(['swoop', '~swoop'], 8), e(['fall', '~fall'], 6)]}],
        '6-2': [{hell: ['curtain']},
            {hell: ['ring'], dives: 1.4, fire: .6, grid: ['.w.hh.w.', 'wgwccwgw', 'g.g..g.g', 'ss.gg.ss'], entries: [e(['fall', '~fall'], 10), e(['dive', '~dive'], 8), e(['orbit', '~orbit'], 6)]},
            {mini: 'cushion'},
            {hell: ['wall', 'fan'], speed: 80, fire: .6, waves: [w(0, 'wing', 'plunge', 9, .2), w(1.5, 'wing', '~plunge', 9, .2), w(5, 'splitter', 'cross', 6, .4), w(7, 'heavy', '~slide', 3, .7), w(9, 'rock', null, 5, .4, {xs: [40, 140, 65, 115, 90]}), w(12, 'drifter', 'weave', 8, .26), w(13, 'drifter', '~weave', 8, .26)]},
            {save: true, hell: ['flower', 'stream'], dives: 1.8, fire: .7, grid: ['k.hwwh.k', 'wwwwwwww', 'gsggggsg', 'g.g..g.g'], entries: [e(['side', '~side'], 10), e(['coil', '~coil'], 8, .18), e(['snake', '~snake'], 8)]}],
        '6-2+': [{hell: ['wall']},
            {hell: ['spiral', 'fan'], dives: 1.7, fire: .7, grid: ['hk.ww.kh', 'wgwccwgw', '.gsggsg.', 'g..gg..g'], entries: [e(['swoop', '~swoop'], 10, .12), e(['snake', '~snake'], 8, .12), e(['side', '~side'], 8, .12)]},
            {mini: 'zipper'},
            {hell: ['curtain', 'ring'], speed: 115, fire: .7, waves: [w(0, 'wing', 'arch', 9, .18), w(1, 'wing', '~arch', 9, .18), w(4.5, 'heavy', 'cross', 3, .5), w(5, 'heavy', '~cross', 3, .5), w(8.5, 'splitter', 'weave', 6, .35), w(9.5, 'splitter', '~weave', 6, .35), w(13, 'rock', null, 7, .3, {xs: [20, 160, 45, 135, 70, 110, 90]}), w(15, 'courier', 'slide', 2, .5)]},
            {save: true, hell: ['wall', 'flower'], speed: 130, fire: .8, waves: [w(0, 'drifter', 'cross', 9, .2), w(1, 'drifter', '~cross', 9, .2), w(4.5, 'wing', 'hook', 10, .16), w(5.5, 'wing', '~hook', 10, .16), w(9, 'heavy', 'slide', 4, .5), w(12, 'splitter', 'plunge', 7, .3), w(13, 'splitter', '~plunge', 7, .3), w(16, 'wing', 'weave', 10, .16)]}],
        '6-B': [
            {hell: ['flower', 'ring'], dives: 1.6, fire: .7, grid: ['.hkwwkh.', 'wwwccwww', 'ggssssgg', 'g..gg..g'], entries: [e('orbit', 5, .24, .6), e('~orbit', 5, .24, .9), e(['fall', '~fall'], 8), e(['dive', '~dive'], 8)]},
            {hell: ['curtain'], speed: 90, fire: .7, waves: [w(0, 'wing', 'hook', 9, .2), w(1, 'wing', '~hook', 9, .2), w(5, 'splitter', 'slide', 6, .35), w(6, 'splitter', '~slide', 6, .35), w(10, 'heavy', 'arch', 3, .6), w(11, 'drifter', 'plunge', 9, .22)]},
            {mini: 'spool'},
            {hell: ['spiral', 'stream'], dives: 1.9, fire: .8, grid: ['kh.kk.hk', 'wwwwwwww', 'sggggggs'], entries: [e(['coil', '~coil'], 10, .22, 1.6), e(['side', '~side'], 8, .2), e(['swoop', '~swoop'], 8)]},
            {hell: ['ring', 'fan', 'flower']}]
    });

    function bosses({paint, once, put, eye, tone, clamp, smooth, DARK, WHITE, WARN}) {
        const LEAF = ['#f0ffc0', '#b8e060', '#5ca83c', '#2c6c3c', '#183c34'], PETAL = ['#fff0fa', '#ffb4e0', '#f060b4', '#a42c80', '#541c54'], TIN = ['#e8fff4', '#94d8c0', '#4c9c94', '#285c70', '#182c4c'], EARTH = ['#ffe8b8', '#e0ac68', '#a86c40', '#683c34', '#38202c'];
        const STONE = ['#f0f0ff', '#b8bcd8', '#7c80a8', '#4c4c78', '#28284c'], WAX = ['#fffbe8', '#f4e0b4', '#d0a878', '#94685c', '#543c4c'], GOLD = ['#fff6c0', '#ffd45c', '#e09830', '#985020', '#502820'], NIGHT = ['#c8d8ff', '#7c94f0', '#4458b8', '#283478', '#141a44'];
        const STEEL = ['#ffffff', '#c8d4e8', '#8494b8', '#4c5880', '#262c50'], PLUM = ['#ffe0f4', '#f490c8', '#b84898', '#6c2870', '#381444'], MINT = ['#e8fff8', '#98f0d8', '#48b0a8', '#206878', '#123448'], WOOD = ['#ffe4c0', '#dca070', '#a0644c', '#643844', '#361e34'];
        const B = {}, {cord, settled, scatter, mini, until, within, due} = first.kit({paint, tone, DARK}, NAMES, B);
        const turned = (x, y, a) => [x * cos(a) + y * sin(a), y * cos(a) - x * sin(a)], stick = (x, y, x0, y0, x1, y1) => { const u = x1 - x0, v = y1 - y0, k = clamp(((x - x0) * u + (y - y0) * v) / (u * u + v * v)); return hypot(x - x0 - u * k, y - y0 - v * k); };

        /* ---------- World 4: the garden ---------- */

        /* It waters the beds, first on one side and then on the other. Only the rose it pours from gives way, and the one dry place is right under it. */
        const ROUND = 3.4, side = t => floor(t / ROUND) & 1 ? -1 : 1, tilt = t => { const k = t % ROUND; return k < .8 ? 0 : k < 1.2 ? smooth((k - .8) / .4) : k < 2.9 ? 1 : 1 - smooth((k - 2.9) / .5); };
        const cans = once(() => [0, .3, .62].map(a => [1, -1].map(s => paint(92, 74, (x, y) => {
            [x, y] = turned(x * s, y, a); const v = round(x + 90), q = round(y + 90); if (hypot(x - 35, (y + 12) * .9) < 7 && x > 30) return x > 36 ? tone(GOLD, .5 + ((x + y) % 3 > 1.6 ? .4 : 0), v, q) : tone(GOLD, .25, v, q);
            if (stick(x, y, 13, 8, 33, -11) < 3) return tone(TIN, .2 + (y + 12) / 34, v, q); const h = hypot(x + 16, y + 6); if (h > 10 && h < 13.5 && x < -10) return tone(TIN, .3 + (y + 18) / 40, v, q);
            if (abs(x) < 16 - max(0, -y) * .16 && y > -13 && y < 15) return y < -10 || abs(y - 8) < 1.2 ? tone(GOLD, .3 + (x + 16) / 60, v, q) : tone(TIN, .06 + ((x + 16) / 32) ** 1.4 * .8, v, q); return null;
        }))));
        mini('can', 34, [{id: 'rose', x: 34, y: 14, w: 20, h: 18, weak: true, open: t => tilt(t) > .6}, {id: 'tin', x: 0, y: 0, w: 34, h: 28, solid: true}], {
            w: 84, h: 60, gift: 'bloom', signs: {water: b => [within(b.t, ROUND, 1.25, 2.85), side(b.t) * 34, 20]}, move(t, phase, out) { out.x = 90 + 34 * sin(t * .5); out.y = 56 + 5 * sin(t * 1.3); },
            steer(api) {
                const b = api.boss, t = b.t, s = side(t), k = t % ROUND, p = b.parts[0]; p.x = s * (36 - tilt(t) * 2); p.y = -12 + tilt(t) * 26; if (settled(b) || k < 1.25 || k > 2.85) return;
                if (api.every(t, 1 / 120, .15 - api.level * .012)) { const a = .2 + .34 * abs(sin(t * 3.1)); for (let i = -1; i < 2; i += 2) for (let j = 0; j <= min(2, api.level); j++) api.shoot(p.x + i * 5, p.y + 6, DOWN - i * (a + j * .42), 58 - j * 5); }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...TIN, ...GOLD], 34, calm); return; } const s = side(b.t), q = tilt(b.t); put(ctx, cans()[q < .25 ? 0 : q < .75 ? 1 : 2][s > 0 ? 0 : 1], b.x, b.y);
                if (q > .1 && q < .9 && b.t % ROUND < 1.3) { const p = b.parts[0]; ctx.fillStyle = WARN; for (let i = -1; i <= 1; i++) ctx.fillRect(round(b.x + p.x) + i * 4, round(b.y + p.y) + 9, 2, 2); } if (b.hurt > .4) { const p = b.parts[0]; ctx.fillStyle = '#fff0a0'; ctx.fillRect(round(b.x + p.x) - 3, round(b.y + p.y) - 2, 6, 4); }
            }
        });

        /* It takes its time. Hurt it, and it goes into its house, which turns and throws what is on it; then it comes out facing the other way. */
        const houses = once(() => [0, 1, 2, 3].map(n => paint(46, 44, (x, y, i, j) => { const d = hypot(x, y * 1.05); if (d > 21) return null; const a = Math.atan2(y, x) + n * PI / 2, v = ((d + a * 3.2 / TAU * 2) % 6.4 + 6.4) % 6.4; return v < 1.3 ? EARTH[4] : tone(d % 13 > 6 ? EARTH : PETAL, .1 + d / 50 + (x + y) / 90 + .14, i, j); })));
        const foot = once(() => [1, -1].map(s => paint(76, 22, (x, y, i, j) => { x *= s; const top = x > 20 ? -9 + (x - 20) * .1 : -3 + abs(x + 4) * .08; return x < -34 + (y + 9) * -.5 || x > 34 - (y - 2) ** 2 * .05 || y < top || y > 9 ? null : y > 6 ? tone(LEAF, .7, i, j) : tone(LEAF, .1 + (y + 9) / 28, i, j); })));
        mini('snail', 26, [{id: 'head', x: 27, y: 4, w: 22, h: 24, weak: true, open: (t, a, b) => !!b.s && b.s.hide <= 0}, {id: 'house', x: -4, y: -8, w: 38, h: 36, solid: true}], {
            w: 80, h: 60, gift: 'slow', signs: {spit: (b, level) => b.s.hide > 0 ? null : [due(b.t, 1.05 - level * .1), b.parts[0].x, 6], house: b => b.s.hide > 0 ? [max(0, b.s.hide - 1.26), -b.s.go * 4, -8] : null}, move(t, phase, out) { out.x = 90; out.y = 62; }, start(api) { api.boss.s = {x: 90, go: 1, hide: 0, sore: 0, turn: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0]; if (!settled(b)) {
                    if (s.hide > 0) { s.hide -= dt; s.turn += dt * 5; if (s.hide < 1.3 && api.every(s.hide, dt, .42)) { const many = 9 + api.level * 3; for (let i = 0; i < many; i++) { const a = i / many * TAU + s.turn; api.shoot(cos(a) * 14 - s.go * 4, sin(a) * 14 - 8, a, 46); } } if (s.hide <= 0) { s.go = s.x > 90 ? -1 : 1; s.sore = 0; } }
                    else { s.x += s.go * (17 + api.level * 3) * dt; if (s.x > 140) s.go = -1; if (s.x < 40) s.go = 1; if (api.every(b.t, dt, 1.05 - api.level * .1)) { const to = api.aim(p.x, 6); for (let i = -3; i <= 3; i++) api.shoot(p.x, 6, to + i * .3, 50 - abs(i) * 2); } }
                }
                out.x = s.x; p.x = s.go * 27; b.parts[1].x = -s.go * 4;
            },
            hit(api, p) { const s = api.boss.s; if (p.id === 'head' && s.hide > 0) return 'pass'; if (p.id === 'head' && ++s.sore > 7) { s.hide = 1.7; s.turn = 0; } return ''; },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...EARTH, ...LEAF], 38, calm); return; } const {x, y, s} = b, f = s.go > 0 ? 0 : 1; if (s.hide <= 0) {
                    put(ctx, foot()[f], x, y + 12); for (let e = 0; e < 2; e++) { const hx = x + s.go * (26 + e * 7), wave = calm ? 0 : sin(t * 2 + e) * 2; cord(ctx, hx, y + 6, hx + s.go * 3 + wave, y - 11 - e * 2, 1, LEAF[1]); ctx.fillStyle = DARK; ctx.fillRect(round(hx + s.go * 3 + wave) - 2, round(y) - 15 - e * 2, 5, 5); ctx.fillStyle = b.hurt > .4 ? '#ffd0e8' : WHITE; ctx.fillRect(round(hx + s.go * 3 + wave) - 1, round(y) - 14 - e * 2, 3, 3); }
                } put(ctx, houses()[s.hide > 0 && !calm ? floor(s.turn * 1.3) & 3 : 0], x - s.go * 4, y - 6 + (s.hide > 0 ? 6 : 0));
            }
        });

        /* Three on one stem. They take turns with their mouths open, and one with its mouth shut is not hungry. */
        const AT = [[-48, 2], [0, 16], [48, 2]], traps = once(() => [0, 1, 2].map(o => paint(44, 40, (x, y, i, j) => {
            const gape = o * 7, up = y < 0 ? -1 : 1, v = y - up * gape * .5, r = hypot(x / 19, v / (o ? 9 : 11)); if (abs(y) < gape * .5) return abs(x) < 15 - o ? abs(x) < 6 && abs(y) < gape * .32 ? PETAL[1] : tone(PETAL, .72 + abs(y) / 60, i, j) : null;
            if (r > 1) return null; if (abs(v) < 2 && floor((x + 60) / 4) & 1) return LEAF[0]; return tone(LEAF, .16 + r * .4 + (y + 16) / 70, i, j);
        })));
        const awake = (b, i) => { let alive = 0; for (const p of b.parts) alive += p.alive; let n = floor(b.t / 1.9) % max(1, alive); for (let k = 0; k < 3; k++) if (b.parts[k].alive && n-- === 0) return k === i ? b.t % 1.9 : 0; return 0; };
        mini('trio', 21, [0, 1, 2].map(i => ({id: `mouth${i}`, x: AT[i][0], y: AT[i][1], w: 32, h: 26, weak: true, hp: 7, open: (t, a, b) => awake(b, i) > .5})), {
            w: 150, h: 70, gift: 'lantern', aid: {awake, AT}, signs: {mouth: b => { const i = [0, 1, 2].find(n => awake(b, n) > 0), k = i === undefined ? 9 : awake(b, i); return k > 1.7 ? null : [max(0, .6 - k), b.parts[i].x, b.parts[i].y + 8]; }}, move(t, phase, out) { out.x = 90 + 8 * sin(t * .5); out.y = 56; },
            steer(api, phase, out, dt) {
                const b = api.boss; for (let i = 0; i < 3; i++) { const p = b.parts[i]; p.x = AT[i][0] + 7 * sin(b.t * .9 + i * 2); p.y = AT[i][1] + 6 * sin(b.t * 1.2 + i); if (settled(b) || !p.alive) continue; const k = awake(b, i);
                    if (k > .6 && k < 1.7 && api.every(k, dt, .27 - api.level * .02 + (api.level > 2 ? .15 : 0))) /* the widest fans come less often, or the mouth flickers */ { const n = 2 + api.level, a = DOWN + .3 * sin(k * 5); for (let j = -n; j <= n; j++) api.shoot(p.x, p.y + 8, a + j * .4, 52); } }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...LEAF, ...PETAL], 40, calm); return; } const {x, y} = b; for (let i = 0; i < 3; i++) { const p = b.parts[i], hx = x + p.x, hy = y + p.y; if (!p.alive) { cord(ctx, 90, -4, x + AT[i][0] * .4, y - 26, 2, EARTH[3]); continue; } cord(ctx, 90, -4, (90 + hx) / 2 + AT[i][0] * .2, y - 34, 3, LEAF[2]); cord(ctx, (90 + hx) / 2 + AT[i][0] * .2, y - 34, hx, hy - 8, 3, LEAF[2]);
                    const k = awake(b, i), shake = k > 0 && k < .5 && !calm ? floor(t * 18) & 1 : 0; put(ctx, traps()[k > .5 ? 2 : k > .25 ? 1 : 0], hx + shake, hy); if (p.hurt > .4) { ctx.fillStyle = '#ffd0e8'; ctx.fillRect(round(hx) - 6, round(hy) - 1, 12, 3); } }
            }
        });

        /* A coat, and two crows who go to work in it: one in each sleeve. Where the head should be they have put the nest. While one of them is
           out, the straw underneath shows. In the pocket: lunch. */
        const {E, B: Box, P, L} = brush, plaid = (x, y) => (floor((x + 90) / 6) + floor((y + 90) / 6) & 1 ? -.14 : 0) + ((x + 90) % 6 < 1 || (y + 90) % 6 < 1 ? .12 : 0);
        const MAN = once(() => brush.pictures({paint, tone})(96, 78, [L([0, -16, 1.8], [0, 37, 1.8]), WOOD], [L([-42, -7, 1.6], [42, -7, 1.6]), WOOD],
            [P(-14, -12, -36, -13, -39, 5, -33, 3, -29, 7, -25, 2, -13, 6), NIGHT, {tex: plaid}], [P(14, -12, 36, -13, 39, 5, 33, 3, 29, 7, 25, 2, 13, 6), NIGHT, {tex: plaid}],
            [P(-13, -14, 13, -14, 15, 8, 21, 29, 15, 33, 9, 29, 3, 33, -3, 29, -9, 33, -15, 29, -21, 30, -15, 8), NIGHT, {tex: (x, y) => abs(x - 1) < .8 && y > -4 ? -.4 : plaid(x, y)}],
            [P(-11, -15, 0, -3, -7, 1, -15, -11), NIGHT, {v: .2}], [P(11, -15, 0, -3, 7, 1, 15, -11), NIGHT, {v: .12}], [E(-4, 5, 1.7, 1.7), GOLD, {v: .2}], [E(-4, 11, 1.7, 1.7), GOLD, {v: .2}],
            [Box(13, 13, 11, 8, 1, .1), PETAL], [L([10, 8, .8], [12, 6, .8], [16, 8, .8]), PETAL], [Box(12, 19, 14, 9, 1, .1), NIGHT, {v: .12}],
            [E(-9, -23, 4.6, 6, -.2), MINT, {tex: (x, y) => floor(x * 1.7 + 90) * 7 % 5 === floor(y + 90) % 5 ? -.24 : 0}], [E(1, -25, 4.8, 6.4), MINT, {tex: (x, y) => floor(x * 1.7 + 90) * 7 % 5 === floor(y + 90) % 5 ? -.24 : 0}], [E(10, -22, 4.4, 5.6, .24), MINT, {tex: (x, y) => floor(x * 1.7 + 90) * 7 % 5 === floor(y + 90) % 5 ? -.24 : 0}],
            [Box(1, -31, 9, 7, 1, .12), WOOD, {tex: (x, y) => y > -30.5 && y < -28.4 ? PETAL[2] : 0}], [E(1, -27.4, 10, 1.8, .12), WOOD],
            [P(-19, -20, 19, -20, 13, -11, -13, -11), EARTH, {tex: (x, y) => { const a = (x * 1.2 + y * 2.6 + 90) % 5, c = (x * 1.1 - y * 2.2 + 120) % 6; return a < 1 ? -.32 : c < 1 ? .22 : 0; }}], [L([-22, -21, .7], [-10, -17, .8]), EARTH], [L([23, -22, .7], [9, -17, .8]), EARTH], [L([-6, -9, .7], [7, -14, .8]), EARTH, {v: .2}]));
        const wings = once(() => [-6, 0, 5].map(up => paint(28, 22, (x, y, i, j) => { const body = hypot(x / 5, y / 6) < 1, beak = y > 4 && y < 9 && abs(x) < 9 - y, wing = abs(x) > 3 && abs(x) < 13 && abs(y + (abs(x) - 3) * up / 9) < 3.4 - (abs(x) - 3) * .16; return beak ? GOLD[1] : body ? abs(abs(x) - 2) < 1 && y > 1 && y < 3 ? WHITE : tone(NIGHT, .7, i, j) : wing ? tone(NIGHT, .55 + abs(x) / 50, i, j) : null; })));
        const FLIGHT = 2.3;
        mini('crow', 48, [{id: 'straw', x: 0, y: 20, w: 24, h: 26, weak: true, open: (t, a, b) => !!b.s && b.s.birds.some(c => c.u >= 0)}, {id: 'coat', x: 0, y: -6, w: 70, h: 24, solid: true}], {
            w: 86, h: 70, gift: 'comet', signs: {straw: (b, level) => [due(b.t, 1.25 - level * .1), 0, 22], swoop: b => { const c = b.s.birds.find(one => one.tell > 0); return c ? [c.tell, c.side * 31, -8] : null; }}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .45); out.y = 58; }, start(api) { api.boss.s = {wait: 1, next: 0, birds: [-1, 1].map(s => ({side: s, u: -1, tell: 0, x: 90, y: -40, vx: 0, vy: 0, x0: 0, to: 90}))}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (!settled(b)) {
                    if ((s.wait -= dt) <= 0) { const c = s.birds[s.next]; s.next = 1 - s.next; s.wait = 1.9 - api.level * .2; if (c.u < 0) c.tell = .7; }
                    if (api.every(b.t, dt, 1.25 - api.level * .1)) { const n = 3 + api.level; for (let i = -n; i <= n; i++) api.shoot(i * 3, 22, DOWN + (i + (floor(b.t) & 1) * .5) * 1.25 / n, 46); }
                }
                for (const c of s.birds) {
                    const px = b.x + c.side * 31, py = b.y - 8, x = c.x, y = c.y; if (c.tell > 0 && !settled(b) && (c.tell -= dt) <= 0) { c.u = 0; c.x0 = px; c.to = clamp(api.ship, 16, 164) * 2 - px; }
                    if (c.u >= 0 && (c.u += dt / (FLIGHT - api.level * .15)) >= 1) c.u = -1; const u = max(0, c.u), v = 1 - u; c.x = v * v * (c.u < 0 ? px : c.x0) + 2 * u * v * c.to + u * u * px; c.y = (v * v + u * u) * py + 2 * u * v * 438; c.vx = (c.x - x) / dt; c.vy = (c.y - y) / dt;
                    if (c.u >= 0 && !settled(b) && api.touches(c.x, c.y, 7, 5)) api.struck();
                }
            },
            dangers(g, danger) { if (g.boss.s) for (const c of g.boss.s.birds) if (c.u >= 0) danger(c.x, c.y, c.vx, c.vy, 8, 7, 800); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...EARTH, ...NIGHT], 42, calm); return; } const {x, y, s} = b; cord(ctx, x, -4, x, y - 28, 3, WOOD[2]); put(ctx, MAN(), x, y);
                if (b.parts[0].open) for (let i = -4; i <= 4; i++) { ctx.fillStyle = b.hurt > .4 ? WHITE : EARTH[abs(i) & 1]; ctx.fillRect(round(x) + i * 2, round(y) + 13 + abs(i), 1, 15 - abs(i) * 2); } for (const c of s.birds) put(ctx, wings()[c.u >= 0 ? calm ? 1 : floor(t * 7) % 3 : c.tell > 0 && !calm ? floor(t * 10) & 1 : 2], c.x, c.y);
            }
        });

        /* ---------- World 5: the cathedral ---------- */

        /* Six flames. Put them out, all of them, before the first one burns again; whoever still burns drips. */
        const ARMS = [-50, -30, -10, 10, 30, 50], lift = i => 10 - abs(i - 2.5) * 5, chandelier = once(() => paint(124, 40, (x, y, i, j) => { const d = 13 - x * x * .0052; if (abs(y - d) < 2.4 && abs(x) < 54) return tone(GOLD, .2 + (y - d + 3) / 9, i, j); if (abs(x) < 3 && y < 14) return tone(GOLD, .3 + (x + 3) / 14, i, j); return hypot(x, y - 15) < 5 ? tone(GOLD, .1 + hypot(x + 1, y - 13) / 9, i, j) : null; }));
        mini('candles', 30, ARMS.map((x, i) => ({id: `flame${i}`, x, y: -lift(i) - 2, w: 15, h: 26, weak: true, open: (t, a, b) => !!b.s && b.s.out[i] <= 0})), {
            w: 128, h: 60, gift: 'lantern', signs: {drip: (b, level) => [due(b.t, .34 - level * .025), ...[1, 4].map(n => (b.s.turn + n) % 6).filter(i => b.s.out[i] <= 0).flatMap(i => [ARMS[i], 2])]}, move(t, phase, out) { out.x = 90 + 24 * sin(t * .42); out.y = 60 + 3 * sin(t * 1.1); }, start(api) { api.boss.s = {out: ARMS.map(() => 0), hp: ARMS.map(() => 1.6), turn: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (settled(b)) return; for (let i = 0; i < 6; i++) if (s.out[i] > 0 && (s.out[i] -= dt) <= 0) s.hp[i] = 1.6;
                if (!api.every(b.t, dt, .34 - api.level * .025)) return; s.turn = (s.turn + 1) % 6; for (let k = 0; k < 2; k++) { const i = (s.turn + k * 3) % 6; if (s.out[i] <= 0) for (let j = 0; j <= min(2, api.level); j++) api.shoot(ARMS[i], 2, DOWN + (j ? j === 1 ? .42 : -.42 : 0), 52 + (i & 1) * 6); }
            },
            hit(api, p, shot) {
                const b = api.boss, s = b.s, i = +p.id.slice(5); if (s.out[i] > 0) return 'pass'; s.hp[i] -= shot.p.force * shot.weight; p.hurt = 1; api.emit('hit', shot.x, shot.y, 1, 'boss'); if (s.hp[i] > 0) return 'done';
                s.out[i] = 13; api.emit('bossPart', b.x + p.x, b.y + p.y, 0, p.id); if (s.out.every(v => v > 0)) { b.hurt = 1; b.hp -= b.maxHp * .5; s.out.fill(0); s.hp.fill(1.6); if (b.hp <= 0) api.endPhase(); } return 'done';
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...GOLD, ...WAX], 40, calm); return; } const {x, y, s} = b; cord(ctx, x, -4, x, y - 14, 2, GOLD[2]); put(ctx, chandelier(), x, y); for (let i = 0; i < 6; i++) { const cx = round(x + ARMS[i]), cy = round(y - lift(i)); ctx.fillStyle = DARK; ctx.fillRect(cx - 4, cy, 8, 16); ctx.fillStyle = WAX[1]; ctx.fillRect(cx - 3, cy + 1, 4, 14); ctx.fillStyle = WAX[2]; ctx.fillRect(cx + 1, cy + 1, 2, 14);
                    if (s.out[i] > 0) { ctx.fillStyle = s.out[i] < 1.2 ? WARN : STONE[3]; ctx.fillRect(cx - 1, cy - 3, 1, 3); if (s.out[i] < 1.2) ctx.fillRect(cx - 1, cy - 5, 2, 2); continue; } const sway = calm ? 0 : round(sin(t * 3 + i * 1.7)); ctx.fillStyle = GOLD[2]; ctx.fillRect(cx - 3, cy - 8, 6, 7); ctx.fillRect(cx - 2 + sway, cy - 12, 4, 5); ctx.fillStyle = b.parts[i].hurt > .4 ? WHITE : GOLD[0]; ctx.fillRect(cx - 1, cy - 7, 3, 6); }
            }
        });

        /* The doors open on another floor every time, and whoever rides in it has something to throw. The arrow shows where it goes next. */
        const STOPS = [[-44, -14], [0, -14], [44, -14], [-44, 34], [0, 34], [44, 34]], CAB = once(() => [0, 1].map(o => paint(38, 46, (x, y, i, j) => { if (abs(x) > 15 || abs(y) > 19) return tone(GOLD, .3 + (x + y + 40) / 110 + (abs(abs(x) - 17) < .6 ? .2 : 0), i, j); if (o) return tone(WAX, .1 + hypot(x, y - 6) / 40, i, j); return abs(x) < 1 ? DARK : abs(abs(x) - 8) < 4 && abs(y + 8) < 7 ? tone(NIGHT, .4 + (y + 15) / 40, i, j) : tone(WOOD, .3 + (x + 15) / 60 + (abs(y) > 16 ? .2 : 0), i, j); })));
        const MOVE = .75, STAY = 1.9;
        mini('lift', 36, [{id: 'inside', x: 0, y: 0, w: 28, h: 38, weak: true, open: (t, a, b) => !!b.s && b.s.k > MOVE + .3 && b.s.k < MOVE + STAY - .2}], {
            w: 130, h: 100, gift: 'echo', signs: {throw: (b, level) => { const every = .46 - level * .04, first = Math.ceil((MOVE + .45) / every) * every, [x, y] = STOPS[b.s.at]; return b.s.k > MOVE + 1.5 ? null : [max(0, first - b.s.k), x, y + 10]; }}, move(t, phase, out) { out.x = 90; out.y = 62; }, start(api) { api.boss.s = {k: MOVE, from: 1, at: 1, to: 3}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0]; if (!settled(b)) { const was = s.k; s.k += dt; if (s.k > MOVE + STAY) { s.k = 0; s.from = s.at; s.at = s.to; s.to = (s.at + 1 + floor(api.random() * 5)) % 6; } if (was <= MOVE && s.k > MOVE) api.emit('tick', b.x + STOPS[s.at][0], b.y + STOPS[s.at][1]); }
                const u = smooth(s.k / MOVE), [x0, y0] = STOPS[s.from], [x1, y1] = STOPS[s.at]; p.x = x0 + (x1 - x0) * u; p.y = y0 + (y1 - y0) * u; if (settled(b) || s.k < MOVE + .45 || s.k > MOVE + 1.5 || !api.every(s.k, dt, .46 - api.level * .04)) return;
                const n = 3 + api.level, a = api.aim(p.x, p.y); for (let i = -n; i <= n; i++) api.shoot(p.x, p.y + 10, a + i * .34, 54 - (abs(i) & 1) * 8);
            },
            draw(ctx, b, t, calm) {
                const {x, y, s} = b, p = b.parts[0], cx = x + p.x, cy = y + p.y; if (b.dying) { scatter(ctx, {x: cx, y: cy, dying: b.dying}, [...GOLD, ...WOOD], 40, calm); return; } for (let c = -44; c < 45; c += 44) { ctx.fillStyle = STONE[3]; ctx.fillRect(round(x + c) - 21, 0, 1, round(y + 58)); ctx.fillRect(round(x + c) + 20, 0, 1, round(y + 58)); }
                ctx.fillStyle = DARK; ctx.fillRect(round(cx), 0, 1, max(0, round(cy - 23))); const wide = clamp((s.k - MOVE) / .3) * clamp((MOVE + STAY - s.k) / .2); put(ctx, CAB()[wide > .1 ? 1 : 0], cx, cy);
                if (wide > .1) { const half = round(15 * (1 - wide)); ctx.fillStyle = WOOD[2]; ctx.fillRect(round(cx) - 15, round(cy) - 19, half, 38); ctx.fillRect(round(cx) + 15 - half, round(cy) - 19, half, 38); if (wide > .6) { const lean = calm ? 0 : round(sin(t * 5)); ctx.fillStyle = b.hurt > .4 ? PETAL[1] : STONE[4]; ctx.fillRect(round(cx) - 5, round(cy) + 1, 11, 18); ctx.fillRect(round(cx) - 3 + lean, round(cy) - 8, 7, 9); ctx.fillStyle = PETAL[2]; ctx.fillRect(round(cx) - 6 + lean, round(cy) - 9, 13, 2); ctx.fillRect(round(cx) - 3 + lean, round(cy) - 14, 7, 5); } }
                if (s.k > MOVE + 1) { const [nx, ny] = STOPS[s.to], ax = round(x + nx), ay = round(y + ny); ctx.fillStyle = WARN; ctx.fillRect(ax - 21, ay - 23, 6, 1); ctx.fillRect(ax - 21, ay - 23, 1, 6); ctx.fillRect(ax + 15, ay + 22, 6, 1); ctx.fillRect(ax + 20, ay + 17, 1, 6); ctx.fillRect(ax - 2, ay, 5, 1); ctx.fillRect(ax - 1, ay + 1, 3, 1); ctx.fillRect(ax, ay + 2, 1, 1); }
            }
        });

        /* It goes over its own head, end after end. Only the top of the arch is stretched thin enough. */
        const COILS = 13, REACH = 46, coil = once(() => [NIGHT, PETAL].map(list => paint(28, 9, (x, y, i, j) => { const r = hypot(x / 13, y / 4); return r > 1 || r < .55 ? null : tone(list, .1 + (y + 4) / 12 + (x + 13) / 60, i, j); })));
        mini('slinky', 26, [{id: 'top', x: 0, y: -34, w: 30, h: 24, weak: true}], {
            w: 120, h: 90, gift: 'tide', signs: {land: (b, level) => { const s = b.s, long = 1.05 - level * .08; return [max(0, s.wait) + (1 - s.k) * long, s.a + s.go * REACH * 2, 0]; }}, move(t, phase, out) { out.x = 90; out.y = 104; }, start(api) { api.boss.s = {k: 0, a: -30, b: -30 + REACH, go: 1, wait: .5}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0]; if (!settled(b)) {
                    if (s.wait > 0) s.wait -= dt; else if ((s.k += dt / (1.05 - api.level * .08)) >= 1) {
                        const land = s.a + s.go * REACH * 2, n = 7 + api.level * 2; s.k = 0; s.wait = .32; s.a = s.b; s.b = land; api.emit('tick', b.x + land, b.y); if (abs(s.b + s.go * REACH) > 74) { s.go = -s.go; [s.a, s.b] = [s.b, s.a]; }
                        for (let row = 0; row <= min(1, api.level); row++) for (let i = 0; i < n; i++) api.shoot(land, 0, (i + .5 + row * .5) / n * PI, 50 - row * 9);
                    }
                }
                const u = smooth(s.k); p.x = (s.b + s.a + s.go * REACH * 2 * u) / 2; p.y = -16 - 32 * sin(u * PI);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, {x: b.x, y: b.y - 20, dying: b.dying}, [...NIGHT, ...PETAL], 40, calm); return; } const {x, y, s} = b, u = smooth(s.k), end = s.a + s.go * REACH * 2 * u, high = b.parts[0].y - 6;
                for (let i = 0; i < COILS; i++) { const v = i / (COILS - 1); put(ctx, coil()[i % 3 === 1 ? 1 : 0], x + s.b + (end - s.b) * (.5 - .5 * cos(PI * v)), y + high * sin(PI * v) - (v > .5 ? 26 * sin(u * PI) * (v - .5) * 2 : 0)); } if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x + b.parts[0].x) - 6, round(y + b.parts[0].y) - 4, 12, 2); }
            }
        });

        /* A pipe that has just sounded is out of breath, and gives way. The next one glows before it does. */
        const BAR = 1.5, tall = i => 26 + (3 - abs(i - 3)) * 9, pipes = once(() => Array.from({length: 7}, (_, n) => paint(17, tall(n) + 10, (x, y, i, j) => { const h = tall(n) / 2 + 4; if (y > h - 9) return abs(x) < 8 - (y - h + 9) * .55 ? tone(GOLD, .25 + (x + 8) / 24, i, j) : null; if (abs(y - h + 16) < 3 && abs(x) < 4.5) return DARK; return abs(x) < 7 ? tone(STEEL, .04 + ((x + 7) / 14) ** 1.3 * .75 + (y + h < 3 ? .2 : 0), i, j) : null; })));
        /* Up and down through the pipes that are left; the last one has to stop for breath. */
        const sounding = b => { let alive = 0; for (const p of b.parts) alive += p.alive; const round = max(2, alive * 2 - 2), n = floor(b.t / BAR) % round; let at = n < alive ? n : round - n; if (alive < 2 && n) return -1; for (let i = 0; i < 7; i++) if (b.parts[i].alive && at-- === 0) return i; return -1; };
        mini('organ', 21, Array.from({length: 7}, (_, i) => ({id: `pipe${i}`, x: (i - 3) * 20, y: 0, w: 15, h: 26, weak: true, hp: 4, open: (t, a, b) => !!b.s && b.s.left[i] > 0})), {
            w: 146, h: 80, gift: 'prism', aid: {sounding, tall, BAR}, signs: {pipe: b => { const k = sounding(b); return k < 0 ? null : [max(0, .4 - b.t % BAR), b.parts[k].x, tall(k) / 2 + 2]; }}, move(t, phase, out) { out.x = 90 + 10 * sin(t * .5); out.y = 50; }, start(api) { api.boss.s = {left: Array(7).fill(0), was: -1, n: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (settled(b)) return; for (let i = 0; i < 7; i++) s.left[i] -= dt; const k = sounding(b), v = b.t % BAR, p = b.parts[k]; if (s.was !== k) { if (s.was >= 0) s.left[s.was] = 3.4; if (k >= 0) s.left[k] = 0; s.was = k; } if (k < 0 || v < .4 || !api.every(v, dt, .22 - api.level * .012)) return;
                s.n++; for (let j = -1; j < 2; j += 2) for (let q = 0; q <= min(2, api.level); q++) api.shoot(p.x, tall(k) / 2 + 2, DOWN + j * (.2 + q * .4 + (s.n & 1) * .18), 58 - q * 4);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...STEEL, ...GOLD], 44, calm); return; } const {x, y} = b, k = sounding(b), v = b.t % BAR; for (let i = 0; i < 7; i++) { const p = b.parts[i], px = x + p.x, py = y - 13 + tall(i) / 2; if (!p.alive) { ctx.fillStyle = WOOD[3]; ctx.fillRect(round(px) - 5, round(y) - 26, 10, 5); continue; } put(ctx, pipes()[i], px, py - 4); const on = k === i && b.entering <= 0; if (on || p.open) { ctx.fillStyle = p.hurt > .4 ? WHITE : on && v < .4 ? WARN : PETAL[1]; ctx.fillRect(round(px) - 3, round(py + tall(i) / 2) - 13, 7, 3); } }
                ctx.fillStyle = DARK; ctx.fillRect(round(x) - 72, round(y) - 34, 144, 9); ctx.fillStyle = WOOD[2]; ctx.fillRect(round(x) - 71, round(y) - 33, 142, 6); ctx.fillStyle = WOOD[1]; ctx.fillRect(round(x) - 71, round(y) - 33, 142, 1);
            }
        });

        /* As long as it sits it is stone. It has to open its mouth to spit, and gravel falls when it changes its ledge. */
        const LEDGE = 5.2, HOP = 1, brute = once(() => [STONE, MINT].map((list, o) => [1, -1].map(s => paint(66, 56, (x, y, i, j) => {
            x *= s; if (o && x > 14 && x < 25 && abs(y - 1) < 4.5) return abs(y - 1) > 3 && i & 1 ? WHITE : '#581c4c'; if (stick(x, y, -6, -2, -26, -20 - o * 3) < 5 + max(0, y + 16) * .22 && x < -4 && y < 6) return tone(list, .5 + (floor((x - y) / 5) & 1) * .14, i, j);
            if (hypot((x - 15) / 11, (y + 5) / 9.5) < 1) return hypot(x - 17, y + 8) < 2.2 ? o ? GOLD[0] : STONE[4] : tone(list, .16 + (y + 14) / 40, i, j); if (stick(x, y, 10, -12, 6, -21) < 2.6 - (-y - 12) * .12) return list[1]; if (hypot((x + 3) / 15, (y - 7) / 14) < 1) return tone(list, .24 + (y + 8) / 50 + (abs(sin(x * .5 + y * .2)) < .2 ? .16 : 0), i, j);
            return y > 14 && y < 24 && (abs(x - 8) < 5 || abs(x + 10) < 6) ? tone(list, .5 + (y > 21 ? .2 : 0), i, j) : null;
        }))));
        const faces = t => floor(t / LEDGE) & 1 ? -1 : 1, spits = t => { const k = t % LEDGE; return k > HOP + .7 && k < LEDGE - .3; };
        mini('gargoyle', 22, [{id: 'mouth', x: 19, y: 1, w: 30, h: 20, weak: true, open: spits}, {id: 'stone', x: 0, y: 6, w: 34, h: 34, solid: true}], {
            w: 66, h: 60, gift: 'halo', signs: {gravel: b => [within(b.t, LEDGE, 0, HOP), 0, 16], spit: b => [within(b.t, LEDGE, HOP + .8, LEDGE - .4), faces(b.t) * 23, 4]}, move(t, phase, out) { const k = min(1, t % LEDGE / HOP); out.x = 90 - faces(t) * 36 * (smooth(k) * 2 - 1); out.y = 62 - 26 * sin(k * PI); },
            steer(api, phase, out, dt) {
                const b = api.boss, k = b.t % LEDGE, s = faces(b.t), p = b.parts[0]; p.x = s * 19; if (settled(b)) return; if (k < HOP && api.every(k, dt, .2 - api.level * .02)) for (let i = -1; i < 2; i += 2) api.shoot(i * 8, 16, DOWN + i * .3, 40);
                if (k > HOP + .8 && k < LEDGE - .4 && k % .8 < .5 && api.every(k, dt, .15 - api.level * .01)) { const u = (k - HOP - .8) / (LEDGE - HOP - 1.2), a = DOWN - s * (1.1 - 1.9 * u); for (let i = 0; i <= min(2, api.level); i++) api.shoot(p.x + s * 4, 4, a + (i ? i === 1 ? .85 : -.85 : 0) + .1 * sin(k * 9), 64); }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, STONE, 44, calm); return; } const k = b.t % LEDGE, s = faces(b.t), live = k < HOP || spits(b.t), shake = !live && k > HOP + .35 && !calm ? floor(t * 20) & 1 : 0; if (k >= HOP) { ctx.fillStyle = DARK; ctx.fillRect(round(b.x) - 26, round(b.y) + 24, 52, 8); ctx.fillStyle = STONE[3]; ctx.fillRect(round(b.x) - 25, round(b.y) + 25, 50, 3); ctx.fillStyle = STONE[2]; ctx.fillRect(round(b.x) - 25, round(b.y) + 25, 50, 1); }
                put(ctx, brute()[live ? 1 : 0][s > 0 ? 0 : 1], b.x + shake, b.y); if (b.hurt > .4) { ctx.fillStyle = '#fff0a0'; ctx.fillRect(round(b.x + s * 17) - 3, round(b.y) - 9, 4, 3); }
            }
        });

        /* ---------- World 6: the seam ---------- */

        /* Open it shows the screw that holds it together. Then it cuts. */
        const SNIP = 3, apart = k => k < 1 ? smooth(k) : k < 1.75 ? 1 : k < 1.85 ? 1 - (k - 1.75) * 10 : 0;
        mini('scissors', 42, [{id: 'screw', x: 0, y: 0, w: 20, h: 22, weak: true, open: t => apart(t % SNIP) > .5}], {
            w: 60, h: 96, gift: 'slow', aid: {apart, SNIP}, signs: {snip: b => [until(b.t, SNIP, 1.85), 0, 38]}, move(t, phase, out) { out.x = 90; out.y = 62; }, start(api) { api.boss.s = {x: 90}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, k = b.t % SNIP; if (!settled(b) && k < 1.4) s.x += clamp(clamp(api.ship, 30, 150) - s.x, -44 * dt, 44 * dt); out.x = s.x; if (settled(b)) return;
                if (k >= 1.85 && k - dt < 1.85) { api.emit('tick', b.x, b.y + 40); const n = 6 + api.level * 2; for (let row = 0; row <= min(2, api.level); row++) for (let i = -1; i < 2; i += 2) for (let j = 0; j < n; j++) api.shoot(i * 6, 38, DOWN + i * (.2 + (j + row * .5) * 1.7 / n), 60 - row * 11); }
                if (k > 2 && k < 2.8 && api.level > 1 && api.every(k, dt, .3)) api.shoot(0, 38, api.aim(0, 38), 62);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...STEEL, ...PLUM], 40, calm); return; } const k = b.t % SNIP, a = .07 + apart(k) * .5, shake = k > 1.35 && k < 1.75 && !calm ? floor(t * 22) & 1 : 0, x = b.x + shake, y = b.y;
                for (let s = 1; s > -2; s -= 2) { const dx = sin(a) * s, dy = cos(a), hx = x - dx * 30 - s * 3, hy = y - dy * 28; for (let wide = 5; wide > 2; wide -= 2) for (let i = 0; i < 15; i++) { const u = i / 15 * TAU; ctx.fillStyle = wide > 3 ? DARK : PLUM[i > 7 ? 1 : 2]; ctx.fillRect(round(hx + cos(u) * 9) - (wide >> 1), round(hy + sin(u) * 11) - (wide >> 1), wide, wide); }
                    cord(ctx, x - dx * 18, y - dy * 17, x, y, 4, PLUM[2]); cord(ctx, x, y, x + dx * 26, y + dy * 26, 6, STEEL[s > 0 ? 1 : 2]); cord(ctx, x + dx * 26, y + dy * 26, x + dx * 42, y + dy * 42, 3, STEEL[s > 0 ? 1 : 2]); }
                ctx.fillStyle = DARK; ctx.fillRect(round(x) - 4, round(y) - 4, 9, 9); ctx.fillStyle = b.hurt > .4 ? WHITE : apart(k) > .5 ? GOLD[1] : STEEL[3]; ctx.fillRect(round(x) - 3, round(y) - 3, 7, 7); ctx.fillStyle = DARK; ctx.fillRect(round(x) - 2, round(y), 5, 1);
            }
        });

        /* Every pin that is thrown was one that protected it. Pins leave in steps of four, so the next one is never beside the last. */
        const PINS = 11, pinned = i => DOWN + (i - (PINS - 1) / 2) * .5, pillow = once(() => paint(58, 40, (x, y, i, j) => { const r = hypot(x / 28, y / 19); if (r > 1) return null; if (r < .16) return LEAF[2]; return abs(sin(Math.atan2(y * 1.4, x) * 3)) < .12 && r > .2 ? PLUM[3] : tone(PLUM, .3 + r * r * .34 + (x + y) / 110, i, j); }));
        mini('cushion', 50, [{id: 'cloth', x: 0, y: 0, w: 48, h: 34, weak: true, open: (t, a, b) => !!b.s && b.s.left < 4}], {
            w: 70, h: 60, gift: 'bloom', signs: {pins: b => { if (b.s.bare > 0) return null; const a = pinned((b.s.left - 1) * 4 % PINS); return [b.s.wait, cos(a) * 26, sin(a) * 18]; }}, move(t, phase, out) { out.x = 90 + 46 * sin(t * .5); out.y = 62 + 7 * sin(t * 1.3); }, start(api) { api.boss.s = {left: PINS, wait: .8, bare: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (settled(b)) return; if (s.bare > 0) { if ((s.bare -= dt) <= 0) { s.left = PINS; s.wait = .9; } return; } if ((s.wait -= dt) > 0) return; s.left--; s.wait = .24 - api.level * .02; if (!s.left) s.bare = 1.9;
                const a = pinned(s.left * 4 % PINS), x = cos(a) * 26, y = sin(a) * 18, to = a * .55 + api.aim(x, y) * .45, n = min(2, api.level); for (let j = -n; j <= n; j++) api.shoot(x, y, to + j * .3, 22, {accel: 34});
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...PLUM, ...STEEL], 40, calm); return; } const {x, y, s} = b, up = s.bare > 0 ? s.bare < .6 ? PINS : 0 : s.left; for (let n = 0; n < up; n++) { const a = pinned(n * 4 % PINS), next = n === up - 1 && s.bare <= 0, long = s.bare > 0 ? 24 : next ? 38 : 32; cord(ctx, x + cos(a) * 18, y + sin(a) * 12, x + cos(a) * long, y + sin(a) * long * .8, 1, STEEL[1]); ctx.fillStyle = next ? WARN : MINT[1]; ctx.fillRect(round(x + cos(a) * long) - 2, round(y + sin(a) * long * .8) - 2, 4, 4); }
                put(ctx, pillow(), x, y); if (b.hurt > .4) { ctx.fillStyle = '#ffd0f0'; ctx.fillRect(round(x) - 8, round(y) + 6, 16, 2); }
            }
        });

        /* It runs down, sticks, and is torn up again. Whatever it opens flies out to both sides. */
        const TRACK = 116, runs = s => s.k < 3.2 ? smooth(s.k / 3.2) : s.k < 4.1 ? 1 : 1 - smooth((s.k - 4.1) / .8), slider = once(() => paint(26, 38, (x, y, i, j) => { if (y < 4) return abs(x) < 12 - max(0, -y - 8) * .5 && y > -17 ? abs(x) < 3 && y < -2 ? DARK : tone(GOLD, .12 + (x + 12) / 38, i, j) : null; return abs(x) < 5 && y < 18 ? hypot(x, y - 12) < 2.4 ? null : tone(GOLD, .35 + (x + 5) / 30, i, j) : null; }));
        mini('zipper', 78, [{id: 'slider', x: 0, y: -58, w: 24, h: 30, weak: true}], {
            w: 60, h: 140, gift: 'echo', signs: {teeth: b => [b.s.k < 3.1 ? 0 : 5.1 - b.s.k, -8, -66, 8, -66], tear: b => b.s.k < 4.1 ? [4.1 - b.s.k, 0, TRACK - 58] : null}, move(t, phase, out) { out.x = 90 + 42 * sin(t * .38); out.y = 82; }, start(api) { api.boss.s = {k: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0]; if (settled(b)) return; const was = s.k; s.k = s.k + dt > 5.1 ? 0 : s.k + dt; p.y = runs(s) * TRACK - 58; if (s.k < 3.1 && api.every(s.k, dt, .3 - api.level * .025)) for (let i = -1; i < 2; i += 2) for (let j = 0; j <= min(2, api.level); j++) api.shoot(i * 8, p.y - 8, DOWN - i * (1.15 - j * .42), 50 - j * 5);
                if (was < 4.1 && s.k >= 4.1) { const n = 12 + api.level * 4; for (let i = 0; i < n; i++) api.shoot(0, p.y, (i + .5) / n * TAU, 52); }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...GOLD, ...PLUM], 44, calm); return; } const {x, y, s} = b, at = b.parts[0].y, stuck = s.k > 3.2 && s.k < 4.1 && !calm ? floor(t * 18) & 1 : 0; for (let j = -66; j <= 66; j += 4) { const open = j < at ? min(13, (at - j) * .3) : 0; if (open > 2) { ctx.fillStyle = '#07040f'; ctx.fillRect(round(x - open), round(y + j), round(open * 2), 4); } for (let i = -1; i < 2; i += 2) { const px = round(x + i * (open + 3)), py = round(y + j); ctx.fillStyle = PLUM[3]; ctx.fillRect(i > 0 ? px + 2 : px - 8, py, 7, 4); ctx.fillStyle = PLUM[2]; ctx.fillRect(i > 0 ? px + 8 : px - 9, py, 1, 4); ctx.fillStyle = STEEL[2]; ctx.fillRect(px - 2 - i * ((j + 68) / 4 & 1), py + 1, 4, 2); } }
                put(ctx, slider(), x + stuck, y + at); if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 8, round(y + at) - 8, 4, 3); }
            }
        });

        /* The needle sews the lower half shut, stitch by stitch, and every hit takes some of its thread. */
        const sewX = q => { const u = q % 2; return 6 + 168 * (u < 1 ? u : 2 - u); }, sewY = x => 200 + 34 * sin(x / 30 * PI);
        const reel = once(() => paint(58, 44, (x, y, i, j) => abs(y) > 16 && abs(y) < 21 && abs(x) < 26 ? tone(WOOD, .15 + (x + 26) / 80, i, j) : abs(y) <= 16 && abs(x) < 7 ? tone(WOOD, .5, i, j) : null));
        mini('spool', 52, [{id: 'thread', x: 0, y: 0, w: 46, h: 32, weak: true}], {
            w: 60, h: 50, gift: 'comet', signs: {thread: (b, level) => [due(b.t, .9 - level * .05), 0, 16]}, move(t, phase, out) { out.x = 90 + 30 * sin(t * .55); out.y = 54; }, start(api) { api.boss.s = {q: 0, turn: 0, nx: 6, ny: sewY(6), vx: 0, vy: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; b.parts[0].w = 24 + 22 * b.hp / b.maxHp; if (settled(b)) return; s.q += dt * (.17 + api.level * .02); s.turn += dt; const x = sewX(s.q), y = sewY(x); s.vx = (x - s.nx) / dt; s.vy = (y - s.ny) / dt; s.nx = x; s.ny = y; if (api.touches(x, y, 5, 5)) api.struck();
                if (api.every(b.t, dt, .9 - api.level * .05)) { const n = 4 + api.level, a = DOWN + .5 * sin(b.t * 1.1); for (let i = -n; i <= n; i++) api.shoot(i * 4, 16, a + i * 1.1 / n, 48); }
            },
            dangers(g, danger) { const s = g.boss.s; if (s) danger(s.nx, s.ny, s.vx, s.vy, 7, 7, 800); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...WOOD, ...MINT], 40, calm); return; } const {x, y, s} = b, half = round(10 + 12 * b.hp / b.maxHp); put(ctx, reel(), x, y); ctx.fillStyle = DARK; ctx.fillRect(round(x) - half - 1, round(y) - 16, half * 2 + 2, 32); for (let j = -15; j < 15; j++) { ctx.fillStyle = b.hurt > .4 && abs(j) < 3 ? WHITE : MINT[(j + 60 + floor(s.turn * (calm ? 0 : 3))) % 4 === 0 ? 3 : j & 1 ? 1 : 2]; ctx.fillRect(round(x) - half, round(y) + j, half * 2, 1); }
                if (b.entering > 0) return; for (let i = 1; i <= 34; i++) { const q = s.q - i * .03, px = sewX(max(0, q)); if (q < 0 || floor(q * 33) & 1) continue; ctx.fillStyle = MINT[i < 12 ? 1 : 2]; ctx.fillRect(round(px) - 1, round(sewY(px)) - 1, 3, 2); } for (let i = 1; i <= 5; i++) { const px = sewX(s.q + i * .035); ctx.fillStyle = WARN; ctx.fillRect(round(px), round(sewY(px)), 1, 1); }
                const v = hypot(s.vx, s.vy) || 1, ux = s.vx / v, uy = s.vy / v; cord(ctx, s.nx - ux * 11, s.ny - uy * 11, s.nx + ux * 5, s.ny + uy * 5, 2, STEEL[1]); ctx.fillStyle = WHITE; ctx.fillRect(round(s.nx + ux * 7), round(s.ny + uy * 7), 2, 2); ctx.fillStyle = DARK; ctx.fillRect(round(s.nx - ux * 9), round(s.ny - uy * 9), 2, 1);
            }
        });
        return B;
    }
    return {parts, bosses};
});

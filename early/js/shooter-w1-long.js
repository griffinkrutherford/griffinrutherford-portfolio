/*
 * The sections and the mini bosses of the first three worlds. The frame they stand in is shooter-long.js.
 * parts({e, w, dance}): the sections, with the words of shooter-stages.js. bosses(tools): the mini bosses, joined in shooter-bosses.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-brush.js')); else root.ShooterW1Long = make(root.ShooterLong, root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (Long, brush) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, PI} = Math, TAU = PI * 2, DOWN = PI / 2;

    const NAMES = {urchin: 'Prickles', bell: 'Night Light', eel: 'Long Story', lanterns: 'The Parade', clam: 'Shut-In', jack: 'Boxed Jack', metronome: 'The Tutor', wheel: 'Round Trip', stilts: 'Tall Order', pen: 'First Draft', partners: 'Plus One', stamp: 'Overdue', worm: 'Shelf Life'};

    const parts = ({e, w, dance}) => ({
        /* World 1. */
        '1-1': [{hell: ['fan']},
            {hell: ['ring'], dives: 1, fire: .5, grid: ['ww....ww', 'wgg..ggw', '.gghhgg.', '...cc...'], entries: [e(['side', '~side'], 10, .16), e(['fall', '~fall'], 8), e('dive', 6)]},
            {mini: 'urchin'},
            {hell: ['curtain'], speed: 40, fire: .3, waves: [w(0, 'drifter', 'weave', 6), w(1.5, 'drifter', '~weave', 6), w(5, 'wing', 'arch', 7, .24), w(7, 'courier', '~slide', 1), w(8, 'heavy', 'cross', 2, .9), w(10, 'wing', '~arch', 7, .24)]},
            {hell: ['ring', 'fan'], dives: 1.2, fire: .5, grid: ['..hkkh..', '.ww..ww.', 'gg.gg.gg', '.gggggg.'], entries: [e('orbit', 8), e('~orbit', 8), e(['swoop', '~swoop'], 8)]}],
        '1-2': [{hell: ['flower']},
            {hell: ['curtain'], speed: 50, fire: .3, waves: [w(0, 'wing', 'hook', 6, .28), w(1.6, 'wing', '~hook', 6, .28), w(5, 'drifter', 'plunge', 5, .5), w(7, 'rock', null, 3, .8, {xs: [60, 120, 90]}), w(9, 'heavy', '~slide', 2, 1), w(11, 'courier', 'slide', 1), w(12, 'drifter', '~plunge', 6, .4)]},
            {mini: 'bell'},
            {hell: ['spiral'], dives: 1.2, fire: .5, grid: ['.c....c.', 'whwggwhw', 'g.gggg.g', 'gg....gg'], entries: [e(['orbit', '~orbit'], 10), e(['dive', '~dive'], 8), e('snake', 6)]},
            {hell: ['flower', 'fan'], dives: 1.4, fire: .5, grid: ['k.hhhh.k', 'wwwwwwww', '.gg..gg.'], entries: [e('coil', 8, .16), e(['side', '~side'], 8), e(['fall', '~fall'], 6)]}],
        '1-2+': [{hell: ['wall']},
            {hell: ['stream', 'ring'], dives: 1.2, fire: .5, grid: ['w.w..w.w', '.g.hh.g.', 'g.gccg.g', '.g.gg.g.'], entries: [e(['dive', '~dive'], 8, .12), e(['side', '~side'], 8, .12), e('orbit', 6)]},
            {mini: 'eel', speed: 60},
            {hell: ['curtain', 'fan'], speed: 90, fire: .4, waves: [w(0, 'rock', null, 5, .5, {xs: [30, 90, 150, 60, 120]}), w(1, 'wing', 'arch', 6, .26), w(4, 'splitter', 'weave', 4, .6), w(6, 'splitter', '~weave', 4, .6), w(9, 'heavy', 'slide', 3, .8), w(10, 'wing', '~cross', 6, .22), w(13, 'courier', 'cross', 2, .5), w(14, 'drifter', 'plunge', 7, .3), w(16, 'rock', null, 6, .4, {xs: [150, 120, 90, 60, 30, 90]})]},
            {save: true, hell: ['wall', 'ring'], speed: 110, fire: .5, waves: [w(0, 'wing', 'hook', 8, .2), w(1, 'wing', '~hook', 8, .2), w(4, 'heavy', 'cross', 3, .6), w(4.5, 'heavy', '~cross', 3, .6), w(8, 'drifter', 'weave', 8, .26), w(9, 'drifter', '~weave', 8, .26), w(13, 'splitter', 'slide', 6, .4), w(16, 'wing', 'arch', 8, .18), w(17, 'wing', '~arch', 8, .18)]}],
        '1-3': [OWN, {mini: 'lanterns'}, {kind: 'dance', waves: dance([['petals', '~petals'], 'ribbon', 'spiral', ['eight', '~eight'], 'knot'])}, {kind: 'dance', waves: dance([['rose', '~rose'], ['ribbon', '~ribbon'], 'petals', ['drop', '~drop']])}],
        '1-B': [
            {hell: ['flower'], dives: 1.1, fire: .5, grid: ['..k..k..', 'wwwwwwww', '.gghhgg.', '..gccg..'], entries: [e(['swoop', '~swoop'], 10), e(['side', '~side'], 8, .42), e('coil', 6, .42)]},
            {hell: ['wall'], speed: 60, fire: .4, waves: [w(0, 'drifter', 'weave', 6), w(.6, 'drifter', '~weave', 6), w(5, 'wing', 'plunge', 6, .42), w(7, 'heavy', '~cross', 2, .8), w(9, 'splitter', 'arch', 5, .4), w(12, 'wing', '~plunge', 6, .42)]},
            {mini: 'clam'},
            {hell: ['spiral', 'fan'], dives: 1.4, fire: .5, grid: ['h..kk..h', 'ww.ww.ww', 'gggggggg'], entries: [e(['orbit', '~orbit'], 8), e(['fall', '~fall'], 8), e('snake', 6)]},
            {save: true, hell: ['curtain'], speed: 72, fire: .5, waves: [w(0, 'rock', null, 6, .5, {xs: [20, 160, 55, 125, 90, 35]}), w(4, 'wing', 'hook', 7, .24), w(5, 'wing', '~hook', 7, .24), w(9, 'heavy', 'slide', 2, .8), w(11, 'courier', '~cross', 1), w(13, 'rock', null, 6, .4, {xs: [150, 120, 90, 60, 30, 90]}), w(16.5, 'splitter', 'plunge', 5, .4), w(17.5, 'splitter', '~plunge', 5, .4)]},
            {hell: ['stream', 'ring'], dives: 1.5, fire: .6, grid: ['k.hcch.k', 'ww.gg.ww', '.gghhgg.', 'g.gwwg.g'], entries: [e(['dive', '~dive'], 8), e(['coil', '~coil'], 8, .2), e(['swoop', '~swoop'], 6)]},
            {hell: ['flower', 'ring']}],

        /* World 2: on the beat. */
        '2-1': [{hell: ['ring']},
            {hell: ['fan', 'stream'], dives: 1.1, fire: .5, grid: ['g.g..g.g', '.w.hh.w.', 'g.g..g.g', '.w.cc.w.', 'g.g..g.g'], entries: [e(['dive', '~dive'], 8, .25), e(['orbit', '~orbit'], 8, .25), e('snake', 6)]},
            {mini: 'jack'},
            {hell: ['curtain'], speed: 50, fire: .5, waves: [w(0, 'wing', 'arch', 8, .25), w(4, 'wing', '~arch', 8, .25), w(7, 'heavy', 'slide', 3, .5), w(9, 'drifter', 'weave', 8, .25), w(10, 'courier', '~cross', 1), w(12, 'drifter', '~weave', 8, .25)]},
            {hell: ['spiral', 'ring'], dives: 1.4, fire: .6, grid: ['..khhk..', 'w.wwww.w', 'gg.ss.gg', '.gggggg.'], entries: [e(['side', '~side'], 10, .125), e(['coil', '~coil'], 8, .2), e('fall', 6)]}],
        '2-2': [{hell: ['spiral']},
            {hell: ['wall'], speed: 60, fire: .5, waves: [w(0, 'splitter', 'cross', 5, .5), w(3, 'splitter', '~cross', 5, .5), w(6, 'wing', 'hook', 8, .25), w(7, 'wing', '~hook', 8, .25), w(10, 'rock', null, 4, .5, {xs: [40, 140, 40, 140]}), w(12, 'heavy', 'weave', 3, 1)]},
            {mini: 'metronome'},
            {hell: ['ring', 'stream'], dives: 1.3, fire: .6, grid: ['ww....ww', 'gwwggwwg', 'gg.hh.gg', '.s.cc.s.'], entries: [e(['snake', '~snake'], 10), e(['swoop', '~swoop'], 8), e('orbit', 6)]},
            {save: true, hell: ['curtain', 'fan'], dives: 1.6, fire: .6, grid: ['k.h..h.k', 'wwwwwwww', 'sgsggsgs'], entries: [e(['fall', '~fall'], 8, .125), e(['dive', '~dive'], 8, .125), e(['side', '~side'], 6, .125)]}],
        '2-2+': [{hell: ['fan', 'ring']},
            {hell: ['flower', 'stream'], dives: 1.5, fire: .7, grid: ['hh.ww.hh', 'w.wggw.w', 'sg.cc.gs', 'gg....gg'], entries: [e(['coil', '~coil'], 8, .2), e(['swoop', '~swoop'], 8, .125), e(['side', '~side'], 8, .125)]},
            {mini: 'wheel'},
            {hell: ['wall', 'curtain'], speed: 95, fire: .6, waves: [w(0, 'wing', 'plunge', 8, .25), w(1, 'wing', '~plunge', 8, .25), w(5, 'heavy', 'cross', 3, .5), w(5.5, 'heavy', '~cross', 3, .5), w(9, 'splitter', 'weave', 6, .5), w(12, 'courier', 'slide', 2, .5), w(13, 'rock', null, 6, .5, {xs: [30, 60, 90, 120, 150, 90]})]},
            {save: true, hell: ['spiral', 'fan', 'ring'], dives: 1.8, fire: .7, grid: ['h.khhk.h', 'wwwwwwww', 'swsggsws', 'g.g..g.g'], entries: [e(['orbit', '~orbit'], 8, .125), e(['fall', '~fall'], 8, .125), e(['dive', '~dive'], 8, .125), e(['snake', '~snake'], 6, .125)]}],
        '2-B': [
            {hell: ['ring', 'fan'], dives: 1.3, fire: .6, grid: ['..hkkh..', 'wwwwwwww', '.gsggsg.', 'gg....gg'], entries: [e(['side', '~side'], 10, .125), e(['snake', '~snake'], 8, .125), e('orbit', 8)]},
            {hell: ['curtain'], speed: 70, fire: .5, waves: [w(0, 'wing', 'arch', 8, .25), w(1, 'wing', '~arch', 8, .25), w(4, 'heavy', 'slide', 3, .5), w(7, 'drifter', 'plunge', 8, .25), w(9, 'drifter', '~plunge', 8, .25), w(12, 'splitter', 'cross', 6, .5)]},
            {mini: 'stilts'},
            {hell: ['spiral', 'stream'], dives: 1.6, fire: .7, grid: ['k.hwwh.k', 'wgwggwgw', '.gg..gg.'], entries: [e(['coil', '~coil'], 8, .2), e(['dive', '~dive'], 8, .125), e(['swoop', '~swoop'], 6, .125)]},
            {hell: ['ring', 'stream', 'spiral']}],

        /* World 3: red ink and blue ink. */
        '3-1': [{hell: ['curtain']},
            {hell: ['flower'], inks: 'halves', rules: {march: true}, dives: 1.1, fire: .5, grid: ['wwh..hww', '.gg..gg.', 'wggccggw', '.gg..gg.'], entries: [e(['side', '~side'], 10), e(['orbit', '~orbit'], 8), e(['fall', '~fall'], 8)]},
            {mini: 'pen'},
            {hell: ['wall'], rules: {march: true}, speed: 50, fire: .5, waves: [w(0, 'wing', 'arch', 7, .24, {hue: 0}), w(2.5, 'wing', '~arch', 7, .24, {hue: 1}), w(6, 'drifter', 'weave', 6, .34, {hue: 1}), w(6.2, 'drifter', '~weave', 6, .34, {hue: 0}), w(11, 'heavy', 'slide', 2, .8, {hue: 0}), w(13, 'splitter', '~plunge', 5, .4, {hue: 1})]},
            {save: true, hell: ['curtain', 'ring'], dives: 1.4, fire: .6, grid: ['k.hhhh.k', 'wwwwwwww', 'gggggggg'], entries: [e(['swoop', '~swoop'], 8), e('coil', 8), e(['snake', '~snake'], 8)]}],
        '3-2': [OWN, {mini: 'partners'}, {kind: 'dance', waves: dance([['rose', '~rose'], 'eight', ['ribbon', '~ribbon'], ['drop', '~drop'], 'halo'])}, {kind: 'dance', waves: dance([['spiral', '~spiral'], ['petals', '~petals'], ['weave', '~weave'], ['knot', '~knot'], ['eight', '~eight']])}],
        '3-3': [{hell: ['curtain']},
            {hell: ['spiral', 'fan'], dives: 1.3, fire: .6, inks: 'columns', rules: {march: true}, grid: ['hw.ww.wh', 'gg.gg.gg', 'gg.ss.gg', '..cggc..'], entries: [e(['dive', '~dive'], 8), e(['side', '~side'], 8), e(['orbit', '~orbit'], 8)]},
            {mini: 'stamp'},
            {hell: ['wall', 'fan'], speed: 95, fire: .6, waves: [w(0, 'rock', null, 5, .4, {xs: [30, 60, 90, 120, 150]}), w(2, 'wing', 'hook', 7, .22, {hue: 1}), w(3, 'wing', '~hook', 7, .22, {hue: 0}), w(6.5, 'splitter', 'weave', 5, .45, {hue: 0}), w(8, 'splitter', '~weave', 5, .45, {hue: 1}), w(12, 'heavy', 'cross', 3, .6, {hue: 0}), w(13, 'heavy', '~cross', 3, .6, {hue: 1}), w(17, 'wing', 'arch', 9, .2, {hue: 1})]},
            {save: true, hell: ['curtain', 'flower'], speed: 115, fire: .6, waves: [w(0, 'drifter', 'plunge', 8, .26, {hue: 0}), w(1, 'drifter', '~plunge', 8, .26, {hue: 1}), w(5, 'heavy', 'slide', 3, .7, {hue: 1}), w(6, 'courier', '~slide', 2, .6), w(8, 'wing', 'cross', 8, .2, {hue: 0}), w(9.5, 'wing', '~cross', 8, .2, {hue: 1}), w(12, 'rock', null, 7, .3, {xs: [150, 130, 110, 90, 70, 50, 30]}), w(15, 'splitter', 'hook', 6, .35, {hue: 0}), w(17, 'splitter', '~hook', 6, .35, {hue: 1})]}],
        '3-B': [
            {hell: ['flower', 'fan'], inks: 'rows', rules: {march: true}, dives: 1.3, fire: .6, grid: ['.kh..hk.', 'wwwwwwww', 'gggggggg', '..s..s..'], entries: [e(['snake', '~snake'], 10), e(['fall', '~fall'], 8), e(['swoop', '~swoop'], 8)]},
            {hell: ['curtain'], rules: {march: true}, speed: 70, fire: .6, waves: [w(0, 'wing', 'plunge', 7, .24, {hue: 1}), w(2, 'wing', '~plunge', 7, .24, {hue: 0}), w(5, 'heavy', 'weave', 2, 1.2, {hue: 0}), w(6, 'heavy', '~weave', 2, 1.2, {hue: 1}), w(10, 'splitter', 'arch', 6, .4, {hue: 1}), w(13, 'drifter', 'slide', 7, .3, {hue: 0})]},
            {mini: 'worm'},
            {hell: ['spiral', 'ring'], inks: 'rings', rules: {march: true}, dives: 1.6, fire: .7, grid: ['hhk..khh', 'wwwggwww', 'gg.ss.gg'], entries: [e(['orbit', '~orbit'], 8), e(['coil', '~coil'], 8, .2), e(['side', '~side'], 6)]},
            {hell: ['fan', 'flower', 'spiral']}]
    });

    /* What every mini boss is made with. `names` are theirs, `B` is where they are collected. */
    function kit({paint, tone, DARK}, names, B) {
        const ball = (r, list) => paint(r * 2, r * 2, (x, y) => { const d = hypot(x, y) / r; return d > 1 ? null : tone(list, .1 + d * d * .45 + (x + y) / r * .16 + .16, x + 90, y + 90); });
        const line = (ctx, x0, y0, x1, y1, size, ink) => { const n = max(1, Math.ceil(hypot(x1 - x0, y1 - y0) / size * 1.2)); ctx.fillStyle = ink; for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n - size / 2), round(y0 + (y1 - y0) * i / n - size / 2), size, size); };
        const cord = (ctx, x0, y0, x1, y1, size, ink) => { line(ctx, x0, y0, x1, y1, size + 2, DARK); line(ctx, x0, y0, x1, y1, size, ink); };
        const none = [{id: 'none', tell: .4, length: 2, rest: .2, step() {}}]; // it does everything in steer
        const settled = b => b.entering > 0 || b.dying > 0;
        /* It goes to pieces: `n` scraps of these colors fly apart. */
        const scatter = (ctx, b, list, n, calm) => { const k = calm ? .5 : b.dying; for (let i = 0; i < n; i++) { const a = i * 2.399, r = k * (26 + i * 9 % 44), s = 1 + floor((1 - k) * (2 + i % 3)); ctx.fillStyle = list[i % list.length]; ctx.fillRect(round(b.x + cos(a) * r), round(b.y + sin(a) * r + k * k * 40), s, s); } };
        const BIG = {size: 2};
        const mini = (id, hp, own, more) => { B[id] = {id, name: names[id], line: '', mini: true, gift: 'halo', enter: 1.6, w: 60, h: 60, ...more, phases: [{hp, parts: own, attacks: more.attacks || none}]}; };
        /* For signs, which say how long it is until the next attack: until a place in a cycle, 0 within a stretch of it, and until the next of an even row. */
        const until = (t, cycle, at) => ((at - t) % cycle + cycle) % cycle, within = (t, cycle, from, to) => { const k = t % cycle; return k >= from && k <= to ? 0 : until(t, cycle, from); }, due = (t, period) => period - t % period;
        return {ball, line, cord, none, settled, scatter, BIG, mini, until, within, due};
    }

    function bosses({paint, once, put, waver, eye, tone, clamp, smooth, telling, limb, lump, DARK, WHITE, WARN}) {
        const CREAM = ['#fffdf0', '#ffe9c4', '#f0bf90', '#b87a78', '#6c4474'], TEAL = ['#d8fff4', '#7fe0d4', '#3a9cb0', '#24608c', '#1c3464'], ROSE = ['#fff0f4', '#ffb8c8', '#e8708c', '#a03c70', '#581f54'];
        const BRASS = ['#fff6c8', '#ffd976', '#f0a63c', '#b8681c', '#74381a', '#43201a'], RED = ['#ffd0c0', '#ff8070', '#d83a4c', '#8c1c48', '#4c1038'], NAVY = ['#c8f0ff', '#6fb4f0', '#3464b8', '#1f3278', '#141644'];
        const PAPER = ['#fffdf2', '#f6e8cc', '#dcc49a', '#a8845c', '#6c4c44'], INK = [['#d0ecff', '#6fb4f8', '#2f5fc0', '#1c2f78', '#101a48'], ['#ffe0c8', '#ff9060', '#c83a34', '#701a34', '#3c1028']];
        const B = {}, {ball, line, cord, settled, scatter, BIG, mini, until, within, due} = kit({paint, tone, DARK}, NAMES, B);

        /* ---------- World 1: the sea and the light ---------- */

        /* Spines all round but for one gap, which comes past below. */
        const urchin = once(() => ball(15, ROSE)), GAP = .62, faces = b => { const a = ((b.t * 1.5 - DOWN) % TAU + TAU) % TAU; return a > PI ? a - TAU : a; };
        mini('urchin', 22, [{id: 'body', x: 0, y: 0, w: 30, h: 28, weak: true, open: (t, a, b) => abs(faces(b)) < GAP}], {
            w: 62, h: 62, gift: 'prism', move(t, phase, out) { out.x = 90 + 44 * sin(t * .55); out.y = 72 + 8 * sin(t * 1.1); },
            attacks: [{id: 'shed', tell: .8, length: 1.6, rest: 1.2, step(t, dt, api) { if (!api.every(t, dt, .55 - api.level * .06)) return; const n = 14 + api.level * 6, gap = api.time * 1.5; for (let i = 1; i < n; i++) api.shoot(0, 0, gap + i / n * TAU, 46); }}],
            draw(ctx, b, t, calm) {
                const {x, y} = b; if (b.dying) { scatter(ctx, b, ROSE, 40, calm); return; }
                const gap = b.t * 1.5, stand = telling(b) ? 1 + b.attack.p * .3 : 1;
                for (let i = 0; i < 26; i++) { const a = gap + GAP + (i + .5) / 26 * (TAU - GAP * 2), long = (24 + (i & 1) * 5) * stand; cord(ctx, x + cos(a) * 13, y + sin(a) * 13, x + cos(a) * long, y + sin(a) * long, 1, i & 1 ? ROSE[0] : telling(b) ? WARN : ROSE[1]); }
                put(ctx, urchin(), x, y); eye(ctx, x + cos(gap) * 6, y + sin(gap) * 6, 6, 5, abs(faces(b)) < GAP ? 1 : .5, cos(gap), sin(gap), b.hurt > .4 ? '#ffb0c8' : WHITE, TEAL[2], DARK, ROSE[2]);
            }
        });

        /* It sinks closed. Pushing itself up again it opens, and the light inside can be reached. */
        const PUSH = 3.2, up = t => { const k = t % PUSH; return k < 1.1 ? smooth(k / 1.1) : 1 - smooth((k - 1.1) / (PUSH - 1.1)); }, wide = t => t % PUSH < 1.9 ? 1 : 0;
        const bells = once(() => [0, 1].map(o => paint(o ? 60 : 44, o ? 30 : 42, (x, y) => { const h = o ? 15 : 21, rx = o ? 29 : 21, v = (y + h) / (h * 2), r = hypot(x / rx, (y - h) / (h * 2 - 1)); if (r > 1 || v > .93 + .07 * sin(x * .9)) return null; return tone(CREAM, .08 + r * r * .4 + (x / rx + 1) * .16 + (abs(sin(x * .28)) < .2 ? .16 : 0), x + 90, y + 90); })));
        const glow = once(() => ball(8, ['#ffffff', '#fff6b0', '#ffd060', '#e88850']));
        mini('bell', 38, [{id: 'light', x: 0, y: 12, w: 18, h: 16, weak: true, open: t => !!wide(t)}, {id: 'dome', x: 0, y: -12, w: 50, h: 22}], {
            w: 62, h: 70, gift: 'slow', aid: {wide}, signs: {push: b => [b.s.n !== floor(b.t / PUSH) && b.t % PUSH > .1 ? 0 : until(b.t, PUSH, .1), 0, 16]}, move(t, phase, out) { out.x = 90 + 50 * sin(t * .4); out.y = 118 - 52 * up(t); }, start(api) { api.boss.s = {n: -1}; },
            steer(api) { const b = api.boss, n = floor(b.t / PUSH), k = b.t % PUSH; if (settled(b) || k < .1 || b.s.n === n) return; b.s.n = n; const m = 6 + (api.level > 1); for (let row = 0; row <= min(api.level, 1); row++) for (let i = -m; i <= m; i++) if (abs(i) !== 2 + row) api.shoot(i * 4, 16, DOWN + i * 1.35 / m, 52 - abs(i) - row * 8, {accel: 5}); },
            draw(ctx, b, t, calm) {
                const {x, y} = b, o = wide(b.t); if (b.dying) { scatter(ctx, b, CREAM, 40, calm); return; }
                for (let i = -3; i <= 3; i++) for (let k = 0; k < 9; k++) { ctx.fillStyle = k & 1 ? CREAM[2] : TEAL[1]; ctx.fillRect(round(x + i * (o ? 8 : 5) + sin(k * .7 - (calm ? 0 : t * 4) + i) * k * .5), round(y + 10 + k * (o ? 3 : 4)), 2, 3); }
                if (o) put(ctx, glow(), x, y + 12); put(ctx, bells()[o], x, y - (o ? 8 : 4)); if (o && b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 3, round(y) + 9, 6, 6); }
                for (const e of [-1, 1]) eye(ctx, x + e * 9, y - 6, 4, 4, o ? 1 : .4, 0, .6, WHITE, TEAL[2], DARK, CREAM[2]);
            }
        });

        /* A long ribbon. Only its last bit gives way, and it gets quicker with every bit it loses. */
        const LINKS = 8, swim = (t, i) => { const k = t - i * .2; return [90 + 62 * sin(k * .9) + 8 * sin(k * 2.7), 78 + 42 * sin(k * 1.35 + .6)]; };
        const scales = list => paint(18, 18, (x, y) => { const r = hypot(x, y) / 8.5; if (r > 1) return null; const row = floor((y + 9) / 4), u = ((x + 9 + (row & 1) * 3) % 6) - 3, v = (y + 9) % 4; return v > 2.6 - abs(u) * .5 ? list[3] : tone(list, .08 + r * r * .4 + (x + y) / 60, x + 90, y + 90); });
        const bead = once(() => [ball(9, TEAL), scales(TEAL), scales(BRASS)]), last = b => { for (let i = LINKS - 1; i >= 0; i--) if (b.parts[i].alive) return i; return 0; };
        /* Its head from the side, looking where it swims: a long jaw, a crest, and glasses for the small print. */
        const snout = once(() => [1, -1].map(s => paint(34, 28, (x, y, i, j) => {
            x *= s; const top = x < 0 ? -8.5 + max(0, -x - 9) ** 2 * .2 : -8.5 + x * .36 + max(0, x - 12) ** 2 * .5, low = 8 - max(0, -x - 9) ** 2 * .2 - (x > 0 ? x * .2 : 0), mouth = 1.4 + (x - 3) * .06;
            const crest = x < 4 && x > -16 && y < -6 && y > -13 + abs(x + 6) * .5 && floor(x - y * .6 + 40) % 4; if (crest && y < top) return y < -10 ? ROSE[1] : ROSE[2];
            if (x < -15 || x > 16 || y < top || y > low) return null;
            const glass = hypot(x - 2, y + 3.2); if (glass < 5.4 && glass > 4.2) return CREAM[0]; if (abs(y + 3.6) < .7 && x < -3) return CREAM[1]; // glasses, and what holds them
            if (x > 1 && y > mouth && y < mouth + 2.6 - (x < 3 ? 1 : 0)) return x > 3 && (x + 40 | 0) % 3 === 0 && y < mouth + 1.4 ? WHITE : DARK; if (hypot(x - 13.5, y + 2.2) < 1) return DARK;
            if (x < -6 && x > -11 && y > 0 && y < 5 && (x + 40 | 0) % 2) return TEAL[3]; return y > mouth + 2.4 + (x < 1 ? (1 - x) * .22 : 0) ? CREAM[x > 8 ? 1 : 2] : tone(TEAL, .12 + (y + 9) / 24 + (x < -10 ? .12 : 0), i, j);
        })));
        const head = (ctx, b, bare) => { const p = b.parts[0], way = cos((b.s ? b.s.t : 0) * .9) + .35 * cos((b.s ? b.s.t : 0) * 2.7) < 0 ? 1 : 0, s = way ? -1 : 1; put(ctx, snout()[way], b.x + p.x + s * 2, b.y + p.y); if (bare) { ctx.fillStyle = p.hurt > .4 ? WHITE : WARN; ctx.fillRect(round(b.x + p.x) - s * 8 - 2, round(b.y + p.y) - 1, 4, 4); } eye(ctx, b.x + p.x + s * 3, b.y + p.y - 3, 3, 3, .8, s * .4, .6, WHITE, ROSE[2], DARK, TEAL[1]); };
        mini('eel', 12, Array.from({length: LINKS}, (_, i) => ({id: `link${i}`, x: 0, y: 0, w: 16, h: 14, weak: true, hp: 1.6, open: (t, a, b) => last(b) === i})), {
            w: 30, h: 100, gift: 'echo', aid: {last, head}, signs: {spray: b => { const p = b.parts[last(b)], q = b.parts[0]; return last(b) < 4 ? [b.s.drop, p.x, p.y, q.x, q.y] : [b.s.drop, p.x, p.y]; }}, move(t, phase, out) { out.x = 90; out.y = 78; }, start(api) { api.boss.s = {t: 0, drop: 1}; },
            steer(api, phase, out, dt) { const b = api.boss, s = b.s, end = last(b); s.t += dt * (1 + (LINKS - 1 - end) * .09); for (let i = 0; i < LINKS; i++) { const [x, y] = swim(s.t, i); b.parts[i].x = x - b.x; b.parts[i].y = y - b.y; } if (settled(b) || (s.drop -= dt) > 0) return; s.drop = .9 - api.level * .2; const p = b.parts[end], q = b.parts[0], n = 1 + api.level; for (let i = -n; i <= n; i++) api.shoot(p.x, p.y, DOWN + (i + .5) * .36, 46); if (end < 4) api.shoot(q.x, q.y, api.aim(q.x, q.y), 66, BIG); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, TEAL, 40, calm); return; } const end = last(b);
                for (let i = end; i >= 0; i--) { const p = b.parts[i], x = b.x + p.x, y = b.y + p.y; if (i) { const q = b.parts[i - 1]; cord(ctx, x, y, b.x + q.x, b.y + q.y, 5, TEAL[2]); } if (i) put(ctx, bead()[i === end ? 2 : 1], x, y); if (i === end && i) { ctx.fillStyle = p.hurt > .4 ? WHITE : WARN; ctx.fillRect(round(x) - 2, round(y) - 2, 4, 4); } }
                const p = b.parts[0], way = cos((b.s ? b.s.t : 0) * .9) + .35 * cos((b.s ? b.s.t : 0) * 2.7) < 0 ? 1 : 0, s = way ? -1 : 1; put(ctx, snout()[way], b.x + p.x + s * 2, b.y + p.y); if (!end) { ctx.fillStyle = p.hurt > .4 ? WHITE : WARN; ctx.fillRect(round(b.x + p.x) - s * 8 - 2, round(b.y + p.y) - 1, 4, 4); } eye(ctx, b.x + p.x + s * 3, b.y + p.y - 3, 3, 3, .8, s * .4, .6, WHITE, ROSE[2], DARK, TEAL[1]);
            }
        });

        {
        /* Three lanterns, one light. It goes out and they change places. One long paper creature carries them, and everybody who likes music rides along.
           It is a lantern itself: where the light hangs, its paper glows. */
        const ROUND = 5.2, SHOW = 1.3, MIX = 2.7, PLACE = [-52, 0, 52];
        const DUSK = [CREAM, ROSE, ['#e8f8d8', '#a8dcb0', '#5ca89c', '#34708c', '#243c70']], GLOW = ['#ffffff', '#fff2a0', '#ffc050', '#e07040', '#883848'], SLEEP = ['#a898d0', '#6c5e9c', '#564a88', '#403a70', '#2a2850'];
        const back = (x, f) => -30 + 7 * sin(x * .062 + 1 + f * PI / 2) + (x > 58 ? (x - 58) * .5 : 0) + (x < -40 ? (x + 40) * .1 : 0), thick = x => 9.5 - max(0, x - 20) * .11 - max(0, -x - 44) * .02;
        /* from: where the light hangs, or null. worn 0..2: how many of its bands have been mended. */
        const creature = (from, worn, f) => {
            const spine = limb(Array.from({length: 17}, (_, i) => { const x = -60 + i * 8.4; return [x, back(x, f), thick(x)]; })), hx = -60, hy = back(-60, f) - 4, skull = limb([[hx + 5, hy + 2, 10.5], [hx - 6, hy - 1, 9.6], [hx - 15, hy + 4, 6.6], [hx - 21, hy + 6, 5.6]]);
            const near = (x, y) => from === null ? 0 : clamp(1.15 - hypot(x - from, (y + 6) * 1.1) / 46);
            return paint(176, 92, (x, y) => {
                y -= 10; const g = near(x, y), h = skull(x, y), b = spine(x, y), lit = v => .16 + v * .62 + (from === null ? .1 : .16) - g * .5;
                if (h && x < hx + 7) { // a long, kind face, seen from the side
                    if (hypot(x - hx + 20, y - hy - 3.4) < 1.3) return ROSE[3]; const smile = y - hy - 9 + (x - hx + 14) ** 2 * .035; if (abs(smile) < .7 && x < hx - 5 && x > hx - 22) return ROSE[3]; if (hypot((x - hx + 4) / 3.6, (y - hy - 5) / 2) < 1) return ROSE[1];
                    return tone(CREAM, lit(.3 + h.ny * .3 + h.nx * .1), x + 90, y + 90);
                }
                /* Coral on its head, ribbons for a mane, and a fan at the far end. */
                for (const [cx, long, bend] of [[hx + 1, 15, .35], [hx - 6, 11, -.25]]) { const v = hy - 8 - y, u = x - cx - v * bend; if (v > 0 && v < long && (abs(u) < 1.5 || v > 5 && v < long - 1 && abs(u - (v - 5) * .8) < 1.1)) return tone(ROSE, lit(.35), x + 90, y + 90); }
                if (b) {
                    const band = floor(b.u * 21), at = b.u * 21 % 1, fold = abs(at - .5), id = (band * 7 + 3) % 5; if (worn && (band % 9 === 4 || worn > 1 && band % 7 === 2) && abs(b.v) < .62 && fold < .4) return (floor(x) + floor(y)) % 4 ? '#f0c8a0' : '#c89878'; // mended with whatever was there
                    if (fold > .43) return tone(DUSK[1], lit(.85), x + 90, y + 90); return tone(DUSK[id === 1 || id === 4 ? 1 : id === 2 ? 2 : 0], lit(.34 + b.ny * .3 + (.5 - at) * .16 + (lump(x + 90, y + 90, 4) - .5) * .16), x + 90, y + 90);
                }
                const fin = back(x, f) - thick(x) - y, wave = 5 + 3 * sin(x * .5 + f * PI / 2) + (x < -34 ? 4 : 0); if (x > -56 && x < 68 && fin > -1 && fin < wave && !(worn > 1 && x > 18 && x < 34)) return tone(DUSK[2], lit(.25 + fin / 16 + (floor(x + 90) % 5 === 0 ? .25 : 0)), x + 90, y + 90);
                const tx = x - 73, ty = y - back(73, f), tr = hypot(tx, ty), ta = Math.atan2(ty, tx); if (tx > -2 && tr < 14 + 3 * sin(ta * 5 + f) && abs(ta - .3) < 1.25) return tone(ROSE, lit(.2 + tr / 30 + (abs((ta * 4 + 9) % 1 - .5) < .14 ? .3 : 0)), x + 90, y + 90);
                return null;
            });
        };
        const creatures = once(() => [0, 1, 2].map(worn => [null, ...PLACE].map(from => [0, 1, 2, 3].map(f => once(() => creature(from, worn, f))))));
        /* The band: a crab with a drum, a snail with a horn, a small one with a flag. Two steps each. */
        const INKS = {k: DARK, r: '#e8708c', R: '#a03c70', y: '#ffd976', o: '#f0a63c', w: '#fffdf0', t: '#7fe0d4', T: '#3a9cb0', b: '#f0bf90'}, rider = rows => paint(rows[0].length, rows.length, (x, y, i, j) => INKS[rows[j][i]] || null);
        const band = once(() => [[['..k....k..', '..rr..rr..', '.rrrrrrrr.', 'r.rrrrrr.r', 'R.wwwwww.R', '..yoyoyo..', '..wwwwww..', '..R.RR.R..'], ['..........', '..k....k..', 'r.rr..rr.r', 'RrrrrrrrrR', '..wwwwww..', '..yoyoyo..', '..wwwwww..', '.R..RR..R.']], [['....yy....', '...y......', '.k.y..TT..', '.t.o.TttT.', '.tt.TtTTtT', '.ttTTtTtTT', '..ttTTttT.', '.tttttttt.'], ['...yyy....', '..y.......', '..ky..TT..', '..to.TttT.', '..t.TtTTtT', '.ttTTtTtTT', '..ttTTttT.', 'tttttttt..']], [['.krrr.', '.krrrr', '.k.r..', '.kbb..', '.bkbk.', '..bbb.', '..TT..', '..T.T.'], ['.k....', '.krrrr', '.krr..', '.kbb..', '.bkbk.', '..bbb.', '..TT..', '.T..T.']]].map(two => two.map(rider)));
        const lamp = (list, k, worn) => paint(28, 36, (x, y) => { const v = y + 1, w = [12, 10.6, 12.6][k] * Math.sqrt(max(0, 1 - (abs(v) / 14.4) ** 2.4)) + .8 * sin(v * 1.6 + k); if (abs(v) > 13 && abs(v) < 16 && abs(x) < 5) return BRASS[v < 0 ? 3 : 2]; if (abs(x) > w) return null; if (worn && abs(x - 4) < 3.6 && abs(v - 4 + x * .3) < 1.8) return '#c89878'; const rib = abs(v + x * x * .012 * (v < 0 ? -1 : 1)) % 4.6 < .9; return tone(list, .1 + hypot(x + 3, v + 4) / 24 + (rib ? .24 : 0) + (lump(x + 40, y + 40 + k * 9, 4) - .5) * .2, x + 90, y + 90); });
        const lamps = once(() => [0, 1].map(worn => [0, 1, 2].map(k => [lamp(SLEEP, k, worn), lamp(GLOW, k, worn)]))), still = s => s.k < SHOW || s.k > MIX;
        mini('lanterns', 54, [0, 1, 2].map(i => ({id: `lamp${i}`, x: PLACE[i], y: 0, w: 26, h: 30, weak: true, open: (t, a, b) => !!b.s && b.s.lit === i && still(b.s)})), {
            w: 140, h: 40, gift: 'slow', signs: {flash: b => [ROUND - b.s.k, b.parts[b.s.next].x, 14], retort: () => null}, move(t, phase, out) { out.x = 90 + 8 * sin(t * .7); out.y = 66 + 4 * sin(t * 1.3); }, start(api) { api.boss.s = {k: 0, lit: 1, next: 1, at: [0, 1, 2], from: [0, 1, 2], swap: 0, told: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (settled(b)) return; const was = s.k; s.k += dt; s.told -= dt;
                for (let n = 0; n < 2; n++) { const at = SHOW + n * (MIX - SHOW) / 2; if (was < at && s.k >= at) { s.from = [...s.at]; const p = floor(api.random() * 3), q = (p + 1 + floor(api.random() * 2)) % 3; [s.at[p], s.at[q]] = [s.at[q], s.at[p]]; s.swap = at; } }
                const go = s.swap ? smooth((s.k - s.swap) / ((MIX - SHOW) / 2 - .08)) : 1; for (let i = 0; i < 3; i++) { const a = PLACE[s.from[i]], z = PLACE[s.at[i]], p = b.parts[i]; p.x = a + (z - a) * go; p.y = a === z ? 0 : (a < z ? -16 : 16) * sin(go * PI); }
                if (was < ROUND - .7 && s.k >= ROUND - .7) s.next = floor(api.random() * 3); // who will be lit; the light gathers there
                if (s.k >= ROUND) { s.k = 0; s.swap = 0; s.from = [...s.at]; s.lit = s.next; const p = b.parts[s.lit], n = 3 + api.level * 2; for (let i = -n; i <= n; i++) api.shoot(p.x, 14, DOWN + i * 1.2 / n, 50); }
            },
            hit(api, p) { const s = api.boss.s; if (p.id === `lamp${s.lit}` || s.told > 0 || s.k < MIX) return ''; s.told = .9; api.boss.doing = 'retort'; for (let i = -1; i <= 1; i++) api.shoot(p.x, 14, api.aim(p.x, 14) + i * .4, 62); return 'deflect'; }, // the wrong one spits
            draw(ctx, b, t, calm) {
                if (b.s && b.s.k > MIX && b.parts[b.s.lit].hurt > .1) b.s.glow = t + .8; // found: it stays lit for a while, so that its light does not flicker with every shot
                const s = b.s, x0 = b.x, y0 = b.y, worn = b.dying || b.hp < b.maxHp * .34 ? 2 : b.hp < b.maxHp * .67 ? 1 : 0, lit = s && s.lit >= 0 && (s.k < SHOW || s.k > MIX && t < s.glow) && !b.dying ? s.lit : -1, at = lit < 0 ? 0 : 1 + s.at[lit], f = calm || b.dying > .3 ? 0 : floor(t * 2.6) & 3, on = i => i === lit, step = calm ? 0 : floor(t * 4) & 1, sad = b.dying > 0;
                const art = creatures()[worn][at][f](); if (b.dying > .3) waver(ctx, art, x0, y0 - 10, 0, t, (b.dying - .3) / .7); else put(ctx, art, x0, y0 - 10);
                const hx = x0 - 60, hy = y0 + back(-60, f) + 2, see = clamp(((b.ship || 90) - hx) / 80), nap = sad || !calm && t % 5.3 < .3;
                ctx.fillStyle = DARK; ctx.fillRect(round(hx) - 10, round(hy) - 3, 8, nap ? 2 : 5); if (!nap) { ctx.fillStyle = WHITE; ctx.fillRect(round(hx) - 9, round(hy) - 1, 6, 3); ctx.fillStyle = TEAL[4]; ctx.fillRect(round(hx - 9 + see * 3), round(hy) - 1, 3, 3); } ctx.fillStyle = ROSE[3]; ctx.fillRect(round(hx) - 11, round(hy) - 4, 9, 1); // sleepy lids
                for (const side of [0, 1]) { ctx.fillStyle = ROSE[2]; for (let k = 0; k < 22; k++) { const u = k / 21; ctx.fillRect(round(hx - 19 + side * 5 + u * (side ? 9 : -3) + (calm ? 0 : sin(t * 2 + u * 4 + side) * u * 3)), round(hy + 7 + k * .8 - u * u * 5), k > 18 ? 2 : 1, k > 18 ? 2 : 1); } } // whiskers
                /* The passengers. When it gets rough they hold on, and one of them waves something white. */
                [[-34, 0], [6, 1], [38, 2]].forEach(([rx, who], i) => { const jump = b.dying ? b.dying * 26 : 0, hop = calm ? 0 : (step + i) & 1; put(ctx, band()[who][worn > 1 && !sad ? 0 : hop], x0 + rx + jump * (i - 1), y0 + back(rx, f) - thick(rx) - 4 - (worn > 1 && !sad ? 0 : hop) - sin(min(1, b.dying * 1.4) * PI) * 14 + jump * jump * .05); });
                if (worn > 1) { ctx.fillStyle = CREAM[3]; const fx = round(x0 + 22), fy = round(y0 + back(22, f) - thick(22)); ctx.fillRect(fx, fy - 13, 1, 13); ctx.fillStyle = WHITE; for (let q = 0; q < 9; q++) ctx.fillRect(fx + 1 + q, fy - 13 + round(calm ? 0 : sin(t * 6 - q * .7)), 1, 5); }
                for (let i = 0; i < 3; i++) { // when all is over the lanterns go up by themselves
                    const p = b.parts[i], x = x0 + p.x + (sad ? sin(b.dying * 5 + i * 2) * 6 : 0), y = y0 + p.y - (sad ? b.dying * (40 + i * 13) : 0), rx = x0 + PLACE[s ? s.at[i] : i] * .94, ry = y0 + back(PLACE[s ? s.at[i] : i] * .94, f) + 7; if (!sad) { const bend = calm ? 0 : 2 * sin(t * 1.7 + i * 2.1); let px = rx, py = ry; for (let k = 1; k <= 6; k++) { const u = k / 6, qx = rx + (x - rx) * u + sin(u * PI) * bend, qy = ry + (y - 15 - ry) * u + sin(u * PI) * abs(x - rx) * .12; line(ctx, px, py, qx, qy, 1, on(i) ? GLOW[2] : SLEEP[1]); px = qx; py = qy; } }
                    put(ctx, lamps()[worn ? 1 : 0][i][on(i) || sad ? 1 : 0], x, y); ctx.fillStyle = on(i) ? GLOW[2] : ROSE[2]; for (let k = -1; k < 2; k++) for (let q = 0; q < 6 + (k ? 0 : 2); q++) ctx.fillRect(round(x + k * 2 + (calm ? 0 : sin(t * 2.4 + q * .4 + i) * q * .25)), round(y + 16 + q), 1, 1);
                    if (s && s.k > MIX && !sad) { ctx.fillStyle = on(i) ? GLOW[3] : '#fff8e0'; const cx = round(x), cy = round(y); ctx.fillRect(cx - 1, cy - 4, 2, 8); ctx.fillRect(cx - 4, cy - 1, 8, 2); ctx.fillRect(cx - 2, cy - 2, 4, 4); } // a star cut into the paper: now you may choose
                }
            }
        });
        }

        /* It spits its pearl out. Shoot the pearl back in. */
        const shell = once(() => [-1, 1].map(s => paint(72, 26, (x, y) => { const v = s < 0 ? (13 - y) / 26 : (y + 13) / 26, r = hypot(x / 35, v); return r > 1 - .05 * abs(sin(x * .42)) ? null : tone(s < 0 ? ['#f0fbff', '#b8dcf0', '#78a4d0', '#405c94'] : ['#c8b8ff', '#8c74e0', '#5840a8', '#302060'], .1 + r * .4 + (abs(sin(x * .28 * (1 + v * .3))) < .25 ? .25 : 0), x + 90, y + 90); })));
        const pearl = once(() => ball(9, ['#ffffff', '#f4f0ff', '#d0c8f0', '#9c90cc', '#6c5ca0']));
        mini('clam', 30, [{id: 'shell', x: 0, y: -8, w: 70, h: 24}], {
            w: 74, h: 60, gift: 'prism', signs: {fan: (b, level) => [due(b.t, 1.3 - level * .25), -26, 8, 26, 8], pearl: b => b.s.on ? null : [b.s.wait, 0, 12]}, move(t, phase, out) { out.x = 90 + 26 * sin(t * .5); out.y = 48 + 3 * sin(t * 1.4); }, start(api) { api.boss.s = {on: false, wait: .6, x: 0, y: 0, vx: 0, vy: 0, gape: 0, chew: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (settled(b)) return; s.chew = max(0, s.chew - dt);
                if (api.every(b.t, dt, 1.3 - api.level * .25)) { const n = 1 + api.level; for (const side of [-1, 1]) for (let i = 0; i < n; i++) api.shoot(side * 26, 8, DOWN + side * (i * .28 - .2), 50); }
                if (!s.on) { s.wait -= dt; s.gape = clamp(1 - s.wait * 2); if (s.wait <= 0) { s.on = true; api.emit('tick', b.x, b.y + 12); s.x = b.x; s.y = b.y + 12; s.vx = (api.ship - b.x) * .3; s.vy = 62 + api.level * 2; } return; }
                s.gape = 1; s.vy = min(74 + api.level * 2, s.vy + 26 * dt); s.vx = clamp(s.vx + (s.vy < 0 ? ((b.x - s.x) * 2 - s.vx) * 3 * dt : 0), -60, 60); /* on its way up it looks for the mouth */ s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < 10 || s.x > 170) { s.vx = -s.vx; s.x = clamp(s.x, 10, 170); }
                if (api.touches(s.x, s.y, 7, 7)) { api.struck(); s.on = false; s.wait = 1.4; } if (s.y > 282) { s.on = false; s.wait = .8; }
                if (s.vy >= 0 || s.y > b.y + 14) return; if (abs(s.x - b.x) > 24) { s.vy = 60; return; }
                s.on = false; s.wait = 1.5; s.chew = .8; b.hurt = 1; b.hp -= b.maxHp / [3, 4, 4, 5][api.level] + .01; api.emit('bossPart', b.x, b.y, 0, 'pearl'); if (b.hp <= 0) api.endPhase();
            },
            shot(api, s) { const o = api.boss.s; if (!o.on || abs(s.x - o.x) > 10 || abs(s.y - o.y) > 11) return undefined; o.vy = max(-120, o.vy - 34 * s.weight); o.vx += clamp((o.x - s.x) * 1.6 + (api.boss.x - o.x) * .12, -14, 14); api.emit('hit', s.x, s.y, 1, 'boss'); return true; },
            targets(g, consider) { const s = g.boss.s; if (s?.on) consider(s.x, s.y, s.vx, 80, -1); }, dangers(g, danger) { const s = g.boss.s; if (s?.on && s.vy > 0) danger(s.x, s.y, s.vx, s.vy, 7, 7, 700); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, CREAM, 44, calm); return; } const {x, y, s} = b, open = round((s.chew ? 0 : s.gape) * 9), [high, low] = shell();
                ctx.fillStyle = '#581f54'; ctx.fillRect(round(x) - 28, round(y) - open, 56, open * 2 + 6); put(ctx, high, x, y - 8 - open); put(ctx, low, x, y + 10 + open);
                for (const e of [-1, 1]) eye(ctx, x + e * 15, y - 13 - open, 6, 5, s.chew ? .2 : 1, clamp(((s.on ? s.x : b.ship) - x) / 50, -1, 1), .7, b.hurt > .4 ? '#ffb0c8' : WHITE, TEAL[2], DARK, CREAM[2]);
                if (s.on) { put(ctx, pearl(), s.x, s.y); ctx.fillStyle = WHITE; ctx.fillRect(round(s.x) - 4, round(s.y) - 5, 3, 2); } else if (!s.chew && s.wait < .6) put(ctx, pearl(), x, y + 2);
            }
        });

        /* ---------- World 2: the circus that keeps time ---------- */

        /* Out of the box on the beat, down at the ship, and in again. The box does not mind. */
        const LEAP = 2.5, reach = t => { const k = t % LEAP; return k < .9 ? 0 : k < 1.15 ? smooth((k - .9) / .25) : k < 1.9 ? 1 : k < 2.2 ? 1 - smooth((k - 1.9) / .3) : 0; };
        const box = once(() => paint(44, 34, (x, y) => { if (abs(x) > 19 || abs(y) > 14) return tone(BRASS, .2 + (x + y + 40) / 110, x + 90, y + 90); return floor((x + 40) / 8) + floor((y + 40) / 8) & 1 ? tone(RED, .35 + (x + 20) / 90, x + 90, y + 90) : tone(CREAM, .1 + (x + 20) / 90, x + 90, y + 90); }));
        const jester = once(() => paint(30, 30, (x, y) => { const r = hypot(x / 11, (y - 2) / 11); if (r < 1) return tone(CREAM, .05 + r * r * .3 + (x + 12) / 60, x + 90, y + 90); return abs(y + 9 - abs(x) * .3) < 5 && abs(x) < 14 ? tone(x < 0 ? RED : NAVY, .3, x, y) : null; }));
        mini('jack', 28, [{id: 'head', x: 0, y: 20, w: 24, h: 24, weak: true, open: t => reach(t) > .5}, {id: 'box', x: 0, y: -4, w: 44, h: 30}], {
            w: 50, h: 50, gift: 'prism', signs: {spring: b => [until(b.t, LEAP, 1.15), clamp(b.ship - b.x, -30, 30) * .7, 68]}, move(t, phase, out) { const n = floor(t / LEAP), k = smooth(t % LEAP / .8), at = i => 90 + 50 * sin(i * 2.3); out.x = at(n) + (at(n + 1) - at(n)) * k; out.y = 50 - 14 * sin(min(1, t % LEAP / .8) * PI); },
            steer(api, phase, out, dt) { const b = api.boss, s = reach(b.t), k = b.t % LEAP; b.parts[0].y = 6 + s * 62; b.parts[0].x = s * clamp(b.ship - b.x, -30, 30) * .7; if (settled(b) || k < 1.15 || k - dt >= 1.15) return; const n = 7 + api.level * 2; for (let ring = 0; ring <= api.level; ring += 2) for (let i = -n; i <= n; i++) if (i) api.shoot(b.parts[0].x, b.parts[0].y, DOWN + (i + ring * .25) * 2.1 / n, 52 - ring * 5); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, RED.concat(BRASS), 44, calm); return; } const {x, y} = b, p = b.parts[0], k = b.t % LEAP, ready = k > .6 && k < .9, shake = ready && !calm ? floor(t * 20) & 1 : 0, hx = x + p.x, hy = y + p.y;
                if (p.y > 12) { for (let i = 0; i < 9; i++) { const q = i / 9; ctx.fillStyle = DARK; ctx.fillRect(round(x + p.x * q) - 7, round(y + 10 + (p.y - 16) * q), 14, 4); ctx.fillStyle = i & 1 ? '#dfe9ff' : '#8c9cc4'; ctx.fillRect(round(x + p.x * q) - 6, round(y + 11 + (p.y - 16) * q), 12, 2); } put(ctx, jester(), hx, hy); for (const e of [-1, 1]) eye(ctx, hx + e * 4, hy, 3, 3, 1, 0, .8, b.hurt > .4 ? '#ffb0c8' : WHITE, RED[2], DARK, CREAM[1]); ctx.fillStyle = RED[2]; ctx.fillRect(round(hx) - 4, round(hy) + 7, 8, 2); }
                put(ctx, box(), x + shake, y - 4); ctx.fillStyle = ready ? WARN : BRASS[1]; ctx.fillRect(round(x) - 3 + shake, round(y) - 7, 6, 6);
            }
        });

        /* A weight on an arm. It ticks at both ends of its swing, and the more it is hurt the faster it swings. */
        const ARM = 92, weight = once(() => paint(26, 20, (x, y) => abs(x) > 12 - (y + 10) * .25 ? null : tone(BRASS, .12 + (x + 12) / 34 + (abs(y) > 7 ? .25 : 0), x + 90, y + 90))), stand = once(() => paint(64, 40, (x, y) => abs(x) > 18 + (y + 20) * .32 ? null : abs(x) > 14 + (y + 20) * .32 || abs(y) > 17 ? tone(BRASS, .3 + (x + 32) / 100, x + 90, y + 90) : tone(NAVY, .3 + (x + y + 40) / 120, x + 90, y + 90)));
        mini('metronome', 18, [{id: 'weight', x: 0, y: 70, w: 26, h: 20, weak: true}, {id: 'case', x: 0, y: -6, w: 48, h: 34}], {
            w: 64, h: 50, gift: 'slow', signs: {swing: b => { const f = b.s.a / PI + .5, n = floor(f) + 1; return [(n - f) / (.62 + .5 * (1 - b.hp / b.maxHp)), (n & 1 ? 1 : -1) * sin(.82) * ARM, 4 + cos(.82) * ARM]; }}, move(t, phase, out) { out.x = 90; out.y = 40; }, start(api) { api.boss.s = {a: 0}; },
            steer(api, phase, out, dt) { const b = api.boss, s = b.s, was = s.a; s.a += dt * PI * (.62 + .5 * (1 - b.hp / b.maxHp)); const a = .82 * sin(s.a), p = b.parts[0]; p.x = sin(a) * ARM; p.y = 4 + cos(a) * ARM; if (settled(b) || floor(s.a / PI + .5) === floor(was / PI + .5)) return; api.emit('tick', b.x + p.x, b.y + p.y); const n = 3 + api.level * 2; for (let row = 0; row <= api.level; row++) for (let i = -n; i <= n; i++) api.shoot(p.x, p.y, DOWN - Math.sign(p.x) * .35 + (i + row * .5) * 1.15 / n, 56 - row * 9); },
            draw(ctx, b, t, calm) { if (b.dying) { scatter(ctx, b, BRASS, 44, calm); return; } const {x, y} = b, p = b.parts[0]; put(ctx, stand(), x, y - 6); cord(ctx, x, y, x + p.x * 1.12, y + p.y * 1.12, 2, '#dfe9ff'); put(ctx, weight(), x + p.x, y + p.y); eye(ctx, x + p.x, y + p.y, 6, 5, 1, clamp(p.x / -40, -1, 1), .6, b.hurt > .4 ? '#ffb0c8' : WHITE, RED[2], DARK, BRASS[2]); ctx.fillStyle = BRASS[1]; for (let i = -3; i <= 3; i++) ctx.fillRect(round(x) + i * 5, round(y) - 18 + abs(i), 1, 4); }
        });

        /* A fairground wheel that has gone for a walk, with five guests on board. Each sits in whatever was at hand and holds a balloon;
           what is in a cabin comes out where it is knocked off. In the hub is the ticket window. */
        const SPOTS = 5, FUR = [['#e8e0f0', '#b0a4c4', '#746888', '#403858'], ['#fff4a0', '#f8cc48', '#d08830', '#805028'], ['#c8f0a0', '#80c068', '#40845c', '#204c44'], ['#ffd0a0', '#e89858', '#b05c3c', '#643040'], ['#ffd8d8', '#f4a4b0', '#c06c88', '#6c3858']];
        const cabin = once(() => FUR.map((fur, n) => paint(24, 26, (x, y) => {
            /* Who is in it, from the side: a mouse, a duckling, a frog, a cat, a piglet. */
            const u = x + [1, -1, 1, 0, 2][n], hy = -3.5, head = hypot(u / [4, 3.8, 4.6, 4.2, 4.4][n], (y - hy) / [3.8, 4, 3.4, 3.8, 3.8][n]) < 1;
            if (y < 1.5) {
                if (n === 0 && hypot(u - 3, y + 7.5) < 2.7) return hypot(u - 3, y + 7.5) < 1.5 ? '#f0a8b8' : fur[1]; if (n === 1 && x < -1 && x > -6.5 && abs(y + 3) < 1.4) return '#f07840'; if (n === 1 && abs(u - 1 + (y + 8) * .5) < .9 && y < -6 && y > -10) return fur[1];
                if (n === 2 && hypot(u + 1.5, y + 7) < 1.9) return hypot(u + 2, y + 7) < .9 ? DARK : fur[0]; if (n === 3 && (abs(u - 2) < 2 + (y + 6) * .7 || abs(u + 2.4) < 1.6 + (y + 6) * .6) && y < -5 && y > -9) return fur[2]; if (n === 4 && x < -4 && x > -7.6 && abs(y + 2.8) < 1.8) return fur[2]; if (n === 4 && u > .5 && u < 4 && y < -5.5 && y > -8.6 + (u - 1) * .6) return fur[2];
                if (head) return n !== 2 && abs(u + 1.5) < .8 && abs(y - hy + .5) < 1 ? DARK : n === 3 && floor(y + 30) % 3 === 0 && u > 1 ? fur[2] : tone(fur, .1 + (u + 4) / 14 + (y + 7) / 20, x + 90, y + 90);
            }
            /* What it sits in: a teacup, a bathtub, a bucket, a slipper, a basket. */
            const v = y - 5.5; if (n === 0) { if (hypot((x - 9) / 3, (v - .5) / 3.6) < 1 && hypot((x - 9) / 1.4, (v - .5) / 1.8) > 1 && x > 7) return CREAM[1]; const w = 8.6 - max(0, v) ** 2 * .13; return v < -4.5 || v > 5.5 || abs(x) > w ? null : v < -3 ? CREAM[0] : abs(v) < 1 ? RED[1] : tone(CREAM, .15 + (x + 8) / 22, x + 90, y + 90); }
            if (n === 1) { const w = 10 - max(0, v) ** 2 * .16; if (v > 3.4 && v < 6 && abs(abs(x) - 5) < 1.2) return BRASS[1]; return v < -4 || v > 4 || abs(x) > w ? null : v < -2.4 ? TEAL[0] : tone(TEAL, .2 + (x + 9) / 24 + v / 30, x + 90, y + 90); }
            if (n === 2) { const w = 8 - (v + 4) * .28; return v < -4.5 || v > 5 || abs(x) > w ? null : abs(v + 1) < .7 || abs(v - 3) < .7 ? NAVY[3] : tone(NAVY, .1 + (x + 8) / 22, x + 90, y + 90); }
            if (n === 3) { const top = x < 0 ? -1 + x * .12 : x < 3 ? -4 : -5; return v > 5 || v < top && !(x < -5 && hypot((x + 6) / 4.5, (v - 1) / 3.4) < 1) || abs(x) > 10 ? null : v > 3.4 ? BRASS[2] : x < -6 && v < 0 ? WHITE : tone(RED, .15 + (x + 10) / 26 + v / 40, x + 90, y + 90); }
            const w = 8.4 - max(0, v - 1) * .35; return v < -4.5 || v > 5 || abs(x) > w ? null : v < -3 ? BRASS[0] : (floor((x + 30) / 3) + floor((v + 30) / 2)) & 1 ? BRASS[1] : BRASS[2];
        })));
        const float = once(() => [RED, NAVY, BRASS, TEAL, RED].map(list => paint(13, 15, (x, y) => { const r = hypot(x / 4.6, (y + 1) / 5.4); return r < 1 ? x < -1 && y < -2 && r > .3 && r < .75 && x > -3.4 ? WHITE : tone(list, .08 + r * .3 + (x + y + 6) / 30, x + 90, y + 90) : abs(x) < 1.3 && y > 3.6 && y < 6.4 ? list[2] : null; })));
        const booth = once(() => [0, 1].map(open => paint(30, 32, (x, y) => {
            if (y > -14 && y < -5) return abs(x - 1) > 9 + (y + 14) * .5 + (y > -7 ? sin(x * 1.3) : 0) ? null : floor((x + 41) / 5) & 1 ? tone(RED, .2 + (x + 12) / 40, x, y) : tone(CREAM, .1 + (x + 12) / 40, x, y);
            if (abs(x) > 10 || y > 11 || y < -5) return null; if (y > 6) return y < 7.6 ? BRASS[0] : tone(BRASS, .3 + (x + 10) / 34, x + 90, y + 90); if (abs(x) > 7.6) return BRASS[x < 0 ? 1 : 2];
            return open ? tone(['#ffe49c', '#f0a850', '#b06444'], hypot(x + 2, y - 4) / 11, x + 90, y + 90) : floor(y + 30) % 3 === 0 ? NAVY[3] : tone(NAVY, .3 + (x + 8) / 30, x + 90, y + 90);
        })));
        const boot = once(() => paint(22, 14, (x, y) => y > 4 ? abs(x + 1) < 9.4 ? BRASS[3] : null : x > 0 && x < 7 && y < 0 || hypot((x + 2) / 8, (y - 4) / 5.4) < 1 || x > 0 && x < 7 ? tone(RED, .2 + (x + 9) / 28, x + 90, y + 90) : null));
        mini('wheel', 84, Array.from({length: SPOTS}, (_, i) => ({id: `balloon${i}`, x: 0, y: 0, w: 16, h: 16, weak: true, hp: 17})), {
            w: 80, h: 80, gift: 'echo', signs: {darts: (b, level) => { const left = due(b.t, 1.1 - level * .12); return [left, (floor(b.t + left + .004) & 1 ? 1 : -1) * 34, 0]; }, pop: () => null}, move(t, phase, out) { out.x = 90 + 34 * sin(t * .45); out.y = 72; }, start(api) { api.boss.s = {a: 0, turn: 1, left: SPOTS}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; let left = 0; s.a += dt * s.turn * (.8 + (SPOTS - s.left) * .08); /* never faster: bright guests passing one spot are a flicker */
                for (let i = 0; i < SPOTS; i++) { const p = b.parts[i], a = s.a + i / SPOTS * TAU; if (p.alive) left++; else if (!p.gone) { p.gone = true; b.doing = 'pop'; s.turn = -s.turn; const n = 12 + api.level * 5; for (let k = 0; k < n; k++) api.shoot(p.x, p.y, k / n * TAU, k & 1 ? 40 : 52); } p.x = cos(a) * 25; p.y = sin(a) * 25; }
                s.left = left; if (settled(b)) return; if (api.every(b.t, dt, 1.1 - api.level * .12)) { const x = (floor(b.t) & 1 ? 1 : -1) * 34, n = api.level; for (let i = -n; i <= n; i++) api.shoot(x, 0, api.aim(x, 0) + i * .22, 70); }
            },
            draw(ctx, b, t, calm) {
                const {x, y, s} = b, now = calm ? 0 : t, lost = SPOTS - s.left, down = b.dying ? smooth(min(1, b.dying * 1.6)) : 0, step = calm || down ? 0 : sin(t * 3.2), hub = y + down * 12, squash = 1 - down * .55;
                /* It goes on foot: the two halves of its frame are its legs. */
                for (const side of [-1, 1]) { const up = max(0, side * step) * 6, fx = x + side * (19 + down * 16) + side * step * 2, fy = y + 47 - up; cord(ctx, x + side * 3, hub, fx + 2, fy - 7, 4, side < 0 ? NAVY[1] : NAVY[2]); put(ctx, boot(), fx - 1, fy); }
                /* The rim was never quite round, and every guest that leaves bends it a little more. */
                const at = a => { const r = 34 + 1.6 * sin(a * 2 + 1) + lost * .8 * sin(a * 3 - s.a); return [x + cos(a) * r, hub + sin(a) * r * squash]; };
                for (let i = 0; i < SPOTS * 2; i++) { const [ex, ey] = at(s.a + i / (SPOTS * 2) * TAU); line(ctx, x, hub, ex, ey, 1, i & 1 ? BRASS[3] : BRASS[2]); }
                for (const [size, ink] of [[5, DARK], [3, 0]]) for (let i = 0; i < 72; i++) { const [ex, ey] = at(s.a + i / 72 * TAU); ctx.fillStyle = ink || (i % 12 < 6 ? RED[1] : CREAM[1]); ctx.fillRect(round(ex - size / 2), round(ey - size / 2), size, size); }
                /* Little lamps; those next to an empty place are out. */
                for (let i = 0; i < 10; i++) { const [ex, ey] = at(s.a + (i + .5) / 10 * TAU); ctx.fillStyle = b.parts[floor((i + 1) / 2) % SPOTS].alive && !b.dying ? BRASS[0] : BRASS[3]; ctx.fillRect(round(ex) - 1, round(ey) - 1, 2, 2); }
                const shy = b.hurt > .3 || b.dying > 0 || !calm && t % 4 > 3.5; put(ctx, booth()[shy ? 0 : 1], x, hub);
                if (!shy) { const long = 5 + (calm ? 0 : round(2 * sin(t * 1.7))); ctx.fillStyle = DARK; ctx.fillRect(round(x) - 5, round(hub) + 3, 7, long + 5); ctx.fillStyle = CREAM[0]; ctx.fillRect(round(x) - 4, round(hub) + 3, 5, long + 4); ctx.fillStyle = RED[1]; for (let i = 0; i < long + 2; i += 3) ctx.fillRect(round(x) - 3, round(hub) + 5 + i, 3, 1); } // a roll of tickets
                for (let i = 0; i < SPOTS; i++) {
                    const p = b.parts[i]; if (!p.alive) { const [ex, ey] = at(s.a + i / SPOTS * TAU); line(ctx, ex, ey, ex + 2 * sin(now * 3 + i), ey + 8, 1, CREAM[2]); if (!b.dying || i % 4) continue; }
                    /* In the end two of them come back for a last wave and float off with their balloons. All five at once would be a flicker. */
                    const cx = b.dying ? x + (i - 2) * (17 + b.dying * 12) + 4 * sin(now * 3 + i) : x + p.x, cy = b.dying ? y - 8 - b.dying * (44 + i * 4) : y + p.y, rock = p.hurt > .3 && !calm ? round(sin(t * 20)) : 0, bx = cx + 7 - 2.5 * sin(now * 1.4 + i * 2), by = cy - 14 + sin(now * 2 + i);
                    line(ctx, cx + 4, cy + 1, bx, by + 5, 1, CREAM[1]); put(ctx, float()[i], bx, by); put(ctx, cabin()[i], cx + rock, cy + 1);
                }
            }
        });

        /* A very small circus on very long legs. It walks over the ship; mind the feet, aim at the knees. A seal has pushed the curtain aside
           and orders from somebody far below. For the second leg there was only one roller skate left. */
        const {E, B: Box, P, L} = brush, pic = brush.pictures({paint, tone}), STRIDE = 1.15, FLOOR = 262, knee = once(() => ball(11, BRASS)), stripes = (x, y) => floor((x + 60) / 5) & 1 ? RED[x < 6 ? 1 : 2] : 0;
        const tent = once(() => pic(64, 64, [L([0, -18, 1], [0, -30, 1]), BRASS], [P(0, -31, 14, -28, 8, -26, 14, -23, 0, -24), NAVY, {v: .12}],
            [Box(0, 7, 42, 22), CREAM, {v: .08, tex: stripes}], [Box(0, 7, 18, 20), NAVY, {v: -.42, flat: true}], [Box(0, 18, 50, 5, 1), BRASS, {tex: x => (x + 60) % 8 < 1.4 ? -.3 : 0}],
            [P(0, -22, 7, -13, 15, -7, 27, -2, -27, -2, -15, -7, -7, -13), CREAM, {v: .06, tex: (x, y) => floor(x / (y + 24) * 3.4 + 40.5) & 1 ? RED[x < 4 ? 1 : 2] : 0}],
            ...[-24, -16, -8, 0, 8, 16, 24].map((x, i) => [E(x, -1, 4.2, 4.4), i & 1 ? CREAM : RED, {v: .05}])));
        const drapes = once(() => pic(30, 26, [P(-10, -10, -3, -10, -5, -2, -9, 3, -8, 10, -12, 10), RED, {tex: x => (x + 60) % 3 < 1 ? -.24 : .1}], [P(10, -10, 5, -10, 6, -3, 9, 3, 8, 10, 12, 10), RED, {tex: x => (x + 60) % 3 < 1 ? -.24 : .1}]));
        const seal = once(() => pic(34, 34, [L([0, 13, 6.4], [0, 3, 5.6], [-1, -4, 6]), NAVY], [E(-4, -1, 5, 3.4), NAVY, {v: .22}], [E(-8.4, -2, 1.7, 1.5), NAVY, {v: -.6}], [Box(9, 5, 9, 12, 1, .16), CREAM, {tex: (x, y) => floor(y + 40) % 3 === 0 && abs(x - 9) < 3 ? BRASS[3] : 0}], [L([3, 9, 2], [8, 9, 2.2]), NAVY]));
        mini('stilts', 72, [{id: 'left', x: -24, y: 70, w: 28, h: 22, weak: true, hp: 36}, {id: 'right', x: 24, y: 70, w: 28, h: 22, weak: true, hp: 36}, {id: 'coat', x: 0, y: 0, w: 30, h: 30}], {
            w: 60, h: 60, gift: 'halo', signs: {step: (b, level) => [(1 - b.s.k) * (STRIDE - level * .08 - (b.parts[0].alive && b.parts[1].alive ? 0 : .15)), 0, 18]}, move(t, phase, out) { out.x = 90; out.y = 46; }, start(api) { api.boss.s = {k: 0, foot: 0, x: 90, go: 1, bend: 0, hops: 0, legs: [{x: 60, from: 60, to: 60, up: 0}, {x: 120, from: 120, to: 120, up: 0}]}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, one = !b.parts[0].alive || !b.parts[1].alive; if (one) s.foot = b.parts[0].alive ? 0 : 1;
                if (!settled(b)) {
                    const was = s.k; s.k += dt / (STRIDE - api.level * .08 - (one ? .15 : 0));
                    if (!was || s.k >= 1) { // set it down, take up the other
                        if (was) { const f = s.legs[s.foot]; f.x = f.to; f.up = 0; api.emit('tick', f.x, FLOOR); const n = 4 + (api.level > 1); for (let row = 0; row <= api.level; row += 2) for (let i = -n; i <= n; i++) api.shoot(0, 18, DOWN + (i + .5 + row * .25) * 1.2 / n, 48 - row * 5); }
                        s.k = .001; if (!one && was) s.foot = 1 - s.foot; const f = s.legs[s.foot], other = s.legs[1 - s.foot]; if (s.x > 118) s.go = -1; if (s.x < 62) s.go = 1; f.from = f.x; f.to = one ? clamp(clamp(++s.hops % 3 ? api.ship : 90, f.x - 40, f.x + 40), 40, 140) : clamp(other.x + (s.foot ? 1 : -1) * (46 + 16 * api.random()) + s.go * 10, 14, 166);
                    }
                    const f = s.legs[s.foot]; f.x = f.from + (f.to - f.from) * smooth(clamp(s.k * 1.5 - .1)); f.up = 74 * sin(clamp(s.k) * PI);
                    for (let i = 0; i < 2; i++) if (b.parts[i].alive && api.touches(s.legs[i].x, FLOOR - s.legs[i].up - 24, 2, 24)) api.struck();
                }
                const [l, r] = s.legs, mid = one ? s.legs[s.foot].x : (l.x + r.x) / 2; s.x += (mid - s.x) * min(1, dt * 5); out.x = s.x; if (one) s.bend += (clamp((api.ship - mid) / 12, -1, 1) * 12 - s.bend) * min(1, dt * 4); /* the last knee bends toward the ship */ for (let i = 0; i < 2; i++) { const f = s.legs[i], p = b.parts[i]; p.x = (f.x + s.x) / 2 - b.x + (one ? s.bend : i ? 7 : -7); p.y = (b.y + 18 + FLOOR - f.up) / 2 - b.y - 22; }
            },
            dangers(g, danger) { const s = g.boss.s; if (s) for (let i = 0; i < 2; i++) if (g.boss.parts[i].alive) { const f = s.legs[i]; if (f.up < 60) danger(f.x, g.ship.y, 0, 0, 6, 20, 800); danger(f.to, g.ship.y, 0, 0, 7, 20, 800); } },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, RED.concat(BRASS), 50, calm); return; } const {x, y, s} = b, one = !b.parts[0].alive || !b.parts[1].alive;
                for (let i = 0; i < 2; i++) { const p = b.parts[i], f = s.legs[i]; if (!p.alive) continue; const kx = x + p.x, ky = y + p.y, end = FLOOR - f.up; cord(ctx, x + (i ? 8 : -8), y + 16, kx, ky, 4, i ? RED[1] : CREAM[1]); cord(ctx, kx, ky, f.x, end, 3, BRASS[2]); ctx.fillStyle = DARK; ctx.fillRect(round(f.x) - 7, round(end) - 5, 14, 9); ctx.fillStyle = i ? RED[1] : BRASS[1]; ctx.fillRect(round(f.x) - 3, round(end) - 4, 8, 3); ctx.fillRect(round(f.x) - 6, round(end) - 2, 12, 3); if (i) for (const w of [-5, 2]) { ctx.fillStyle = DARK; ctx.fillRect(round(f.x) + w - 1, round(end) + 1, 6, 5); ctx.fillStyle = CREAM[0]; ctx.fillRect(round(f.x) + w, round(end) + 1, 4, 3); } put(ctx, knee(), kx, ky); if (p.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(kx) - 3, round(ky) - 3, 6, 6); } }
                const f = s.legs[s.foot]; if (f.up > 4) { ctx.fillStyle = WARN; for (const k of [-8, -4, 3, 7]) ctx.fillRect(round(f.to) + k, FLOOR + 2, 2, 2); } // where it will come down
                const tx = x + (one && !calm ? round(2 * sin(t * 9)) : 0), lean = round(clamp((b.ship - x) / 26, -2, 2)), sy = y + 5 + (calm ? 0 : round(sin(t * 2.2))); put(ctx, tent(), tx, y); put(ctx, seal(), tx + lean, sy); put(ctx, drapes(), tx, y + 7); ctx.fillStyle = WHITE; ctx.fillRect(round(tx + lean) - 4, round(sy) - 7, 3, 3); ctx.fillRect(round(tx + lean) + 1, round(sy) - 7, 3, 3); ctx.fillStyle = DARK; ctx.fillRect(round(tx + lean) - 4, round(sy) - 6, 2, 2); ctx.fillRect(round(tx + lean) + 1, round(sy) - 6, 2, 2);
            }
        });

        /* ---------- World 3: ink and paper ---------- */

        /* It writes a line, lifts once, and the line comes down. For the next one it takes the other ink. */
        const WRITE = 3.4, nib = hue => paint(24, 46, (x, y) => { const v = y + 23; if (v < 24) return abs(x) > 6 ? null : tone(v < 4 || v > 19 ? BRASS : INK[hue], .15 + (x + 6) / 16, x + 90, y + 90); const half = 9 * (1 - (v - 24) / 22) ** .8; return abs(x) > half ? null : abs(x) < 1 && v > 30 ? DARK : tone(['#ffffff', '#dfe6f4', '#a4b0cc', '#66749c'], .1 + (x + 9) / 20, x + 90, y + 90); }), pens = once(() => [nib(0), nib(1)]);
        const row = t => floor(t / WRITE), across = t => { const k = t % WRITE / WRITE, u = k < .72 ? k / .72 : 1; return row(t) & 1 ? 1 - u : u; }, writes = t => t % WRITE < WRITE * .72;
        mini('pen', 12, [{id: 'nib', x: 0, y: 8, w: 18, h: 34, weak: true}], {
            w: 26, h: 50, gift: 'prism', signs: {line: b => [within(b.t, WRITE, 0, WRITE * .72), 0, 26]}, move(t, phase, out) { out.x = 22 + 136 * across(t); out.y = 62 + (writes(t) ? 9 * sin(t * 9) : -10 * sin((t % WRITE / WRITE - .72) / .28 * PI)); }, start(api) { api.boss.s = {gap: 90}; },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % WRITE; if (settled(b)) return; if (k < dt * 1.5) b.s.gap = 36 + api.random() * 108; if (writes(b.t) && api.every(b.t, dt, .1 - api.level * .012) && abs(b.x - b.s.gap) > 17 - api.level * 2) api.shoot(0, 26, DOWN, 3, {accel: 30 + api.level * 3, hue: row(b.t) & 1}); },
            draw(ctx, b, t, calm) { const hue = row(b.t) & 1; if (b.dying) { scatter(ctx, b, INK[0].concat(INK[1]), 44, calm); return; } put(ctx, pens()[hue], b.x, b.y); eye(ctx, b.x, b.y - 12, 5, 4, 1, clamp((b.ship - b.x) / 50, -1, 1), .7, b.hurt > .4 ? '#fff0a0' : WHITE, INK[hue][2], DARK, INK[hue][1]); if (writes(b.t)) { ctx.fillStyle = INK[hue][1]; ctx.fillRect(round(b.x) - 1, round(b.y) + 23, 2, 3); } }
        });

        /* A pair, in red and in blue. Whoever is left dances for both. */
        const dancer = hue => paint(30, 40, (x, y) => { // two guests at a masked ball: he in a top hat and tails, she with her hair up in a ball gown
            const ax = abs(x), h = hypot(x / 5, (y + 9) / 5.6);
            if (y > -12 && y < -7 && ax < 7 - abs(y + 9.5) * .8) return ax > 1 && ax < 4 && abs(y + 9.5) < 1.1 ? WHITE : hue ? '#ffd060' : '#18203c'; // the mask
            if (!hue && (y < -12 && y > -19.5 && ax < 5 || y <= -12 && y > -14 && ax < 8)) return y > -15.5 && y < -14 ? INK[0][1] : tone(['#5c6c9c', '#38446c', '#202848', '#101428'], .2 + (x + 5) / 14, x + 90, y + 90);
            if (hue && (hypot(x - 1, y + 17) < 3 || h < 1.18 && y < -11.5)) return tone(['#e09050', '#a85428', '#6c2c18', '#401810'], .2 + (x + 5) / 14, x + 90, y + 90);
            if (h < 1) return tone(PAPER, .1 + h * .3, x + 90, y + 90); if (y < -5) return null;
            if (hue) { const half = y < 3 ? 3.6 : 4 + (y - 3) * .72 + .7 * sin(x * 1.3), arm = abs(y + 2) < 1.2 && ax < 9; if (arm && ax > half) return PAPER[1]; return ax > half ? null : y > 14 ? INK[1][0] : tone(INK[1], .15 + (x + 12) / 34 + (y > 3 && abs(sin(x * .7)) < .3 ? .2 : 0), x + 90, y + 90); }
            if (y < 7) { if (abs(y + 2) < 1.4 && ax < 9 && ax > 5) return ax > 7.6 ? PAPER[1] : INK[0][2]; return ax > 5 ? null : ax < 1.6 - (y + 5) * .12 ? '#ffffff' : ax < 1.2 && y < -3 ? INK[1][1] : tone(INK[0], .3 + (x + 5) / 16, x + 90, y + 90); }
            const leg = abs(ax - 2.8) < 1.9; return y > 16 ? null : y > 14 ? leg ? '#101428' : null : leg ? tone(INK[0], .55 + (x + 5) / 30, x + 90, y + 90) : y < 13 && ax > 4 && ax < 8 - (y - 7) * .4 ? INK[0][2] : null;
        }), pair = once(() => [dancer(0), dancer(1)]);
        mini('partners', 26, [0, 1].map(i => ({id: `dancer${i}`, x: 0, y: 0, w: 22, h: 30, weak: true, hp: 13})), {
            w: 100, h: 90, gift: 'halo', signs: {whirl: b => [0, ...b.parts.filter(p => p.alive).flatMap(p => [p.x, p.y + 10])]}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .5); out.y = 82; }, start(api) { api.boss.s = {a: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, [p, q] = b.parts, solo = !p.alive || !q.alive; s.a += dt * (solo ? 2.1 : 1.35); const r = solo ? 40 : 26 + 14 * sin(s.a * .5);
                p.x = cos(s.a) * r; p.y = sin(s.a) * r * .6; q.x = -p.x; q.y = -p.y; if (settled(b)) return;
                if (api.every(b.t, dt, (solo ? .34 : .46) - api.level * .05)) for (let i = 0; i < 2; i++) if (b.parts[i].alive) { const d = b.parts[i], n = 2 + api.level + solo; for (let k = 0; k < n; k++) api.shoot(d.x, d.y + 10, (i ? -1 : 1) * s.a * .8 + k / n * TAU, 46, {hue: i}); }
            },
            draw(ctx, b, t, calm) { if (b.dying) { scatter(ctx, b, INK[0].concat(INK[1]), 44, calm); return; } const [p, q] = b.parts; if (p.alive && q.alive) cord(ctx, b.x + p.x, b.y + p.y - 2, b.x + q.x, b.y + q.y - 2, 1, PAPER[1]); for (let n = 0; n < 2; n++) { const i = p.y < q.y ? n : 1 - n, d = b.parts[i]; if (!d.alive) continue; put(ctx, pair()[i], b.x + d.x, b.y + d.y); ctx.fillStyle = d.hurt > .4 ? WARN : DARK; for (const e of [-1, 1]) ctx.fillRect(round(b.x + d.x + e * 2.5 + clamp((b.ship - b.x - d.x) / 60, -.5, .5)), round(b.y + d.y) - 10, 1, 1); } }
        });

        /* It hangs over the ship, comes down, and goes up dry. Only wet ink takes a shot. */
        const PRESS = 3.6, dry = t => t % PRESS > 1.9, wet = t => floor(t / PRESS) & 1, stamp = once(() => [0, 1, 2].map(n => paint(50, 48, (x, y) => { const v = y + 24; if (v < 12) return hypot(x / 9, (v - 7) / 7) < 1 ? tone(RED, .2 + (x + 9) / 30, x + 90, y + 90) : null; if (v < 28) return abs(x) < 5 + (v > 24 ? (v - 24) * 5 : 0) ? tone(BRASS, .25 + (x + 9) / 34, x + 90, y + 90) : null; if (v < 38) return abs(x) < 23 ? tone(BRASS, .3 + (x + 23) / 80, x + 90, y + 90) : null; return abs(x) < 22 ? n > 1 ? tone(PAPER, .75, x, y) : tone(INK[n], .3 + (v > 44 ? .3 : 0), x + 90, y + 90) : null; })));
        mini('stamp', 50, [{id: 'face', x: 0, y: 19, w: 44, h: 12, weak: true, open: t => !dry(t)}, {id: 'block', x: 0, y: 8, w: 46, h: 10}], {
            w: 52, h: 50, gift: 'halo', signs: {press: b => [until(b.t, PRESS, 1.9), 0, 20], drip: b => [within(b.t, PRESS, 2.7, 3.4), 0, 20]}, move(t, phase, out) { out.x = 90; out.y = 58; }, start(api) { api.boss.s = {x: 90, print: 0, px: 0, hue: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, k = b.t % PRESS; s.print = max(0, s.print - dt); if (!settled(b) && (k < 1.2 || k > 2.6)) s.x += clamp(clamp(api.ship, 26, 154) - s.x, -52 * dt, 52 * dt); out.x = s.x;
                const down = k < 1.65 ? 0 : k < 1.9 ? ((k - 1.65) / .25) ** 2 : k < 2.4 ? 1 : 1 - smooth((k - 2.4) / .8); out.y = 58 + down * 166 - (k > 1.2 && k < 1.65 ? 8 * sin((k - 1.2) / .45 * DOWN) : 0); if (b.entering <= 0) { b.x = out.x; b.y = out.y; } if (settled(b)) return;
                if (k >= 1.9 && k - dt < 1.9) { s.print = 1.6; s.px = b.x; s.hue = wet(b.t); api.emit('wall', b.x, 244); }
                if (k > 2.7 && k < 3.4 && api.every(b.t, dt, .24 - api.level * .02)) { const n = 4 + api.level; for (let i = -n; i <= n; i++) api.shoot(0, 20, DOWN + (i + (floor(b.t * 5) & 1) * .5) * 1.3 / n, 52, {hue: s.hue}); } // it drips on the way up
                if (down > .3 && api.touches(b.x, b.y + 14, 22, 12)) api.struck();
            },
            dangers(g, danger) { const b = g.boss, k = b.t % PRESS; if (k > .9 && k < 2.7) danger(b.x, g.ship.y, 0, 0, 25, 20, 900); },
            draw(ctx, b, t, calm) { if (b.dying) { scatter(ctx, b, BRASS.concat(RED), 44, calm); return; } const k = b.t % PRESS, s = b.s, sh = k > 1.2 && k < 1.65 && !calm ? floor(t * 20) & 1 : 0; if (s.print > 0) { ctx.fillStyle = INK[s.hue][2]; for (let i = -20; i <= 20; i += 2) for (let j = 0; j < 10; j += 2) if ((i * 7 + j * 5 + 200) % 11 < s.print * 7) ctx.fillRect(round(s.px) + i, 238 + j, 1, 1); } if (k > 1 && k < 1.9) { ctx.fillStyle = WARN; for (let i = -22; i <= 22; i += 6) ctx.fillRect(round(b.x) + i, 258, 3, 1); } put(ctx, stamp()[dry(b.t) ? 2 : wet(b.t)], b.x + sh, b.y); for (const e of [-1, 1]) eye(ctx, b.x + e * 9 + sh, b.y + 9, 4, 3, dry(b.t) ? .3 : 1, clamp((b.ship - b.x) / 30, -1, 1), .8, b.hurt > .4 ? '#fff0a0' : WHITE, NAVY[2], DARK, BRASS[2]); }
        });

        /* Into one book and out of another. The next one flutters first. */
        const HOLES = [[-58, -14], [0, -26], [58, -14], [-34, 24], [34, 24]], OUT = 2.5, UNDER = .9, JOINTS = 7, LEAF = ['#e8ffa0', '#a8d850', '#5c9838', '#2c5430'], worm = once(() => [
            paint(28, 30, (x, y) => { // a bookworm: feelers, a long green head, spectacles, and two jaws to turn pages with
                const ax = abs(x), lens = hypot(ax - 5, (y + 1) * 1.05), r = hypot(x / (y > 0 ? 8.6 - y * .22 : 9), y / 10); if (y < -7 && abs(ax - 3 - (-7 - y) * .8) < .9) return y < -12 ? '#f0a040' : LEAF[2]; if (lens < 5.4) return lens > 4.2 ? '#f0c040' : '#2c3850'; if (ax < 1.2 && abs(y + 2) < 1) return '#f0c040';
                if (y > 8 && y < 14 && abs(ax - 4 + (y - 9) * .5) < 1.3) return y > 12 ? '#fff8d8' : '#7c4a28'; return r > 1 ? null : tone(LEAF, .1 + r * r * .45 + (x + y) / 40, x + 90, y + 90);
            }),
            paint(18, 20, (x, y) => { const ax = abs(x), wide = 7 - (abs(y) > 4 ? 1.4 : 0); if (ax >= wide && ax < wide + 2 && abs(abs(y) - 2.5) < 1) return '#7c4a28'; if (ax > wide || abs(y) > 7) return null; return abs(y) > 5.6 ? LEAF[3] : ax < 1.6 && abs(y) < 3 ? '#e8ffa0' : tone(LEAF, .22 + ax / 14 + (x + y) / 50, x + 90, y + 90); })
        ]);
        const crawl = (s, k) => { const [ax, ay] = HOLES[s.from], [bx, by] = HOLES[s.to], u = k / (OUT * .72); return u < 0 || u > 1 ? null : [ax + (bx - ax) * u + 10 * sin(u * TAU), ay + (by - ay) * u + 34 * sin(u * PI)]; };
        mini('worm', 14, [{id: 'head', x: 0, y: 0, w: 18, h: 18, weak: true, open: (t, a, b) => !!b.s?.out}], {
            w: 140, h: 90, gift: 'prism', aid: {crawl, HOLES, JOINTS}, signs: {burst: b => b.s.k < 0 ? [-b.s.k, ...HOLES[b.s.from]] : null, spit: (b, level) => b.s.out ? [due(b.s.k, .6 - level * .08), b.parts[0].x, b.parts[0].y] : null}, move(t, phase, out) { out.x = 90; out.y = 66; }, start(api) { api.boss.s = {k: -UNDER, from: 1, to: 3, out: false}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; if (settled(b)) return; const was = s.k; s.k += dt; if (s.k > OUT) { s.k = -UNDER; s.from = (s.to + 1 + floor(api.random() * 4)) % 5; s.to = (s.from + 1 + floor(api.random() * 4)) % 5; }
                const at = crawl(s, s.k), p = b.parts[0]; s.out = !!at; p.alive = s.out; if (at) [p.x, p.y] = at; if (was < 0 && s.k >= 0) { const [x, y] = HOLES[s.from], n = 10 + api.level * 4; for (let row = 0; row <= min(2, api.level); row++) for (let i = 0; i < n; i++) { const go = (i + .5 + row * .5) / n * TAU; api.shoot(x + 12 * cos(go), y + 12 * sin(go), go, 46 - row * 7, {hue: row & 1}); } } // open from the start: a heap in one spot would flash if (s.out && api.every(s.k, dt, .6 - api.level * .08)) api.shoot(p.x, p.y, api.aim(p.x, p.y), 66, BIG);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, PAPER, 50, calm); return; } const {x, y, s} = b, grown = 1 - b.entering;
                HOLES.forEach(([hx, hy], i) => { // five open books; the one it comes out of next flutters
                    if (grown < .2 + i * .15) return; const next = i === s.from && s.k < 0, up = next && !calm ? floor(t * 6) & 1 : 0, X = round(x + hx), Y = round(y + hy);
                    ctx.fillStyle = next ? WARN : [RED[2], TEAL[3], NAVY[1], RED[3], TEAL[2]][i]; ctx.fillRect(X - 17, Y - 7, 34, 17);
                    for (const e of [-1, 1]) for (let j = 0; j < 14; j++) { const rise = j < 7 ? 2 : j < 12 ? 3 : 1; ctx.fillStyle = j > 11 ? PAPER[3] : j < 2 ? PAPER[4] : PAPER[2]; ctx.fillRect(X + (e > 0 ? j + 1 : -j - 2), Y - 7 - rise - (j > 5 ? up : 0), 1, 14); if (j > 2 && j < 12) { ctx.fillStyle = PAPER[3]; for (const v of [2, 5, 8]) if ((j + v + i) % 5) ctx.fillRect(X + (e > 0 ? j + 1 : -j - 2), Y - 8 + v - rise + 2, 1, 1); } }
                });
                for (let i = JOINTS; i >= 0; i--) { const at = crawl(s, s.k - i * .1); if (at) put(ctx, worm()[i ? 1 : 0], x + at[0], y + at[1]); } if (s.out) { const p = b.parts[0]; for (const e of [-1, 1]) eye(ctx, x + p.x + e * 5, y + p.y - 1, 3, 2, b.t % 3.4 < .12 ? .1 : .7, clamp((b.ship - x - p.x) / 40, -1, 1), .6, b.hurt > .4 ? '#fff0a0' : WHITE, INK[1][2], DARK, LEAF[2]); }
            }
        });
        return B;
    }
    return {parts, bosses, kit};
});

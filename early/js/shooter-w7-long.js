/*
 * The sections and the mini bosses of worlds 7 to 9: behind the scenery, the house at night and the swallower. Built like shooter-w1-long.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-w1-long.js'), require('./shooter-brush.js')); else root.ShooterW7Long = make(root.ShooterLong, root.ShooterW1Long, root.ShooterBrush);
})(typeof self !== 'undefined' ? self : this, function (Long, first, brush) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, PI, atan2} = Math, TAU = PI * 2, DOWN = PI / 2;

    const NAMES = {spot: 'Your Cue', bags: 'Dead Weight', puppet: 'No Strings', cuckoo: 'Quarter Past', umbrella: 'Rain Check', cloche: 'Table Service', dolls: 'Smaller Still', teeth: 'Chatterbox', pill: 'Twice Daily', gum: 'Pop Quiz', tail: 'Second Helping'};

    const parts = ({e, w, dance}) => ({
        /* World 7: everything at once, and nobody in front of it. */
        '7-1': [{hell: ['ring', 'fan']},
            {hell: ['spiral'], dives: 1.5, fire: .6, grid: ['h.kcck.h', 'wwggggww', 'gg.ss.gg', '.g.gg.g.'], entries: [e(['swoop', '~swoop'], 10), e(['coil', '~coil'], 8, .18), e(['fall', '~fall'], 8)]},
            {mini: 'spot', rules: {march: true}},
            {hell: ['curtain', 'fan'], speed: 95, fire: .7, rules: {march: true, dark: true}, waves: [w(0, 'wing', 'arch', 9, .2), w(1, 'wing', '~arch', 9, .2), w(5, 'heavy', 'cross', 3, .6), w(6.5, 'splitter', 'weave', 6, .35), w(8, 'splitter', '~weave', 6, .35), w(11, 'rock', null, 6, .35, {xs: [30, 150, 60, 120, 90, 45]}), w(13, 'courier', 'slide', 2, .6), w(14, 'drifter', 'plunge', 9, .22)]},
            {save: true, hell: ['flower', 'ring'], dives: 1.9, fire: .8, grid: ['kk.hh.kk', 'wwwwwwww', 'gsggggsg', 'g..gg..g'], entries: [e(['orbit', '~orbit'], 10), e(['dive', '~dive'], 8), e(['snake', '~snake'], 8)]}],
        '7-2': [OWN, {mini: 'bags', rules: {}}, {kind: 'dance', waves: dance([['ribbon', '~ribbon'], ['halo', '~halo'], ['rose', '~rose'], 'knot', ['eight', '~eight']])}, {kind: 'dance', waves: dance([['drop', '~drop'], ['petals', '~petals'], 'spiral', ['weave', '~weave'], ['rose', '~rose']])}],
        '7-B': [
            {hell: ['flower', 'stream'], dives: 1.7, fire: .7, grid: ['.kh.hk..', 'wwwccwww', 'ggssssgg', '.gg..gg.'], entries: [e(['side', '~side'], 10), e(['orbit', '~orbit'], 8), e(['fall', '~fall'], 8)]},
            {hell: ['wall', 'fan'], speed: 100, fire: .7, waves: [w(0, 'wing', 'hook', 9, .18), w(1, 'wing', '~hook', 9, .18), w(4.5, 'drifter', 'cross', 8, .24), w(5.5, 'drifter', '~cross', 8, .24), w(9, 'heavy', 'slide', 4, .5), w(11, 'splitter', 'arch', 6, .35), w(12, 'splitter', '~arch', 6, .35)]},
            {mini: 'puppet'},
            {hell: ['spiral', 'ring'], dives: 2, fire: .8, grid: ['kh.kk.hk', 'wwwwwwww', 'sggggggs', '.g.gg.g.'], entries: [e(['dive', '~dive'], 10), e(['coil', '~coil'], 8, .18), e(['swoop', '~swoop'], 8)]},
            {hell: ['flower', 'fan']}],

        /* World 8: the walls take turns being the floor. */
        '8-1': [{hell: ['fan']},
            {hell: ['ring'], dives: 1.2, fire: .6, grid: ['h.wccw.h', 'wwggggww', '.gssssg.', 'g..gg..g'], entries: [e(['side', '~side'], 8, .24, 1.6), e(['swoop', '~swoop'], 8, .24, 1.6), e(['fall', '~fall'], 8, .24)]},
            {mini: 'cuckoo', rules: {}},
            {hell: ['curtain'], speed: 60, fire: .6, rules: {room: {}}, waves: [w(0, 'drifter', 'weave', 7, .3, {wall: 1}), w(1.4, 'wing', '~cross', 7, .26), w(5.5, 'wing', 'hook', 8, .24, {wall: 0}), w(7, 'splitter', '~weave', 5, .44), w(10.5, 'heavy', 'cross', 3, .8, {wall: 3}), w(12.5, 'courier', 'slide', 1), w(13.5, 'drifter', '~plunge', 7, .3)]},
            {hell: ['flower'], dives: 1.5, fire: .7, grid: ['kk.hh.kk', 'w.wwww.w', 'gsggggsg'], entries: [e(['dive', '~dive'], 8, .24, 1.6), e(['snake', '~snake'], 8, .24, 1.6), e(['orbit', '~orbit'], 6, .24)]}],
        '8-2': [{hell: ['curtain']},
            {hell: ['ring', 'fan'], dives: 1.4, fire: .6, rules: {room: {first: 6, every: 8, walls: [1, 0, 3, 2]}}, grid: ['..hkkh..', 'wwwccwww', 'gg.gg.gg', '.ssggss.'], entries: [e(['coil', '~coil'], 8, .24, 1.6), e(['dive', '~dive'], 8, .24, 1.6), e(['side', '~side'], 8, .24)]},
            {mini: 'umbrella', rules: {}},
            {hell: ['wall'], speed: 75, fire: .7, waves: [w(0, 'wing', 'cross', 8, .24, {wall: 3}), w(1.4, 'drifter', '~weave', 7, .3), w(5.5, 'heavy', 'slide', 3, .8, {wall: 1}), w(7.5, 'splitter', 'weave', 6, .4), w(11, 'rock', null, 5, .45, {xs: [50, 130, 90, 30, 150], wall: 0}), w(13.5, 'wing', '~hook', 8, .22), w(16.5, 'courier', '~slide', 2, .7, {wall: 2}), w(17.5, 'drifter', 'plunge', 8, .26)]},
            {save: true, hell: ['curtain', 'flower'], speed: 85, fire: .8, waves: [w(0, 'drifter', 'cross', 8, .26, {wall: 0}), w(1.4, 'drifter', '~cross', 8, .26), w(5.5, 'splitter', '~weave', 6, .4, {wall: 3}), w(7.5, 'wing', 'hook', 9, .2), w(11, 'heavy', '~cross', 3, .7, {wall: 1}), w(13, 'wing', 'weave', 9, .2), w(16.5, 'heavy', 'slide', 3, .7, {wall: 0}), w(18, 'wing', '~plunge', 9, .2)]}],
        '8-3': [OWN, {mini: 'cloche', rules: {}},
            {kind: 'dance', waves: [w(0, 'dancer', 'rose', 8, .26, {wall: 2}), w(5.8, 'dancer', 'eight', 4, .3, {wall: 1}), w(5.8, 'dancer', '~eight', 4, .3), w(11.6, 'dancer', 'petals', 8, .28, {wall: 3}), w(17.6, 'dancer', 'halo', 8, .26, {wall: 0})]},
            {kind: 'dance', waves: [w(0, 'dancer', 'drop', 4, .3, {wall: 3}), w(0, 'dancer', '~drop', 4, .3), w(5.8, 'dancer', 'spiral', 8, .3, {wall: 0}), w(12.4, 'dancer', 'rose', 8, .26, {wall: 1}), w(18.2, 'dancer', 'eight', 4, .3, {wall: 2}), w(18.2, 'dancer', '~eight', 4, .3)]}],
        '8-B': [
            {hell: ['ring', 'curtain'], dives: 1.6, fire: .7, rules: {room: {first: 6, every: 7.5, walls: [0, 3, 1, 2]}}, grid: ['.kh..hk.', 'wwwccwww', 'gsggggsg', '.gg..gg.'], entries: [e(['swoop', '~swoop'], 8, .24, 1.6), e(['orbit', '~orbit'], 8, .24, 1.6), e(['fall', '~fall'], 8, .24)]},
            {hell: ['fan'], speed: 80, fire: .7, rules: {room: {}}, waves: [w(0, 'wing', 'hook', 8, .22, {wall: 1}), w(1.4, 'wing', '~hook', 8, .22), w(5.5, 'heavy', 'cross', 3, .7, {wall: 3}), w(7.5, 'splitter', 'weave', 6, .4), w(11, 'drifter', '~plunge', 8, .26, {wall: 0}), w(13, 'courier', 'slide', 1)]},
            {mini: 'dolls', rules: {}},
            {hell: ['spiral', 'flower'], dives: 1.8, fire: .8, rules: {room: {first: 6, every: 7.5, walls: [3, 1, 0, 2]}}, grid: ['hk.kk.kh', 'wwwwwwww', 'gg.ss.gg'], entries: [e(['dive', '~dive'], 8, .24, 1.6), e(['side', '~side'], 8, .24, 1.6), e(['coil', '~coil'], 6, .24)]},
            {save: true, hell: ['stream'], speed: 90, fire: .8, rules: {room: {}}, waves: [w(0, 'rock', null, 6, .4, {xs: [40, 140, 70, 110, 90, 60], wall: 2}), w(4, 'drifter', 'hook', 8, .24, {wall: 0}), w(5.2, 'drifter', '~hook', 8, .24), w(9.5, 'heavy', '~slide', 3, .7, {wall: 3}), w(11.5, 'wing', 'arch', 9, .2), w(15, 'splitter', 'cross', 6, .36, {wall: 1}), w(16.5, 'wing', '~weave', 9, .2), w(20, 'courier', '~slide', 2, .7)]},
            {hell: ['wall', 'ring'], dives: 1.9, fire: .8, rules: {room: {first: 6, every: 7.5, walls: [2, 0, 1, 3]}}, grid: ['k.hcch.k', 'whwwwwhw', 'g.ssss.g'], entries: [e(['orbit', '~orbit'], 8, .24, 1.6), e(['snake', '~snake'], 8, .24, 1.6), e(['fall', '~fall'], 6, .24)]},
            {hell: ['ring', 'fan']}],

        /* World 9: it eats what you miss. */
        '9-1': [{hell: ['fan']},
            {hell: ['flower'], dives: 1.4, fire: .7, grid: ['k.hcch.k', 'wwggggww', 'g.gssg.g', '.gg..gg.'], entries: [e(['fall', '~fall'], 8, .24, 1.6), e(['coil', '~coil'], 8, .24, 1.6), e(['swoop', '~swoop'], 8, .24)]},
            {mini: 'teeth', rules: {}},
            {hell: ['curtain'], speed: 75, fire: .7, waves: [w(0, 'drifter', 'gulp', 7, .34), w(3.5, 'wing', '~gulp', 8, .26), w(7, 'heavy', 'cross', 3, .7), w(9, 'splitter', '~gulp', 6, .4), w(12, 'courier', 'slide', 1), w(13, 'wing', 'gulp', 8, .24)]},
            {hell: ['spiral', 'ring'], dives: 1.8, fire: .8, grid: ['hk.ww.kh', 'wwwwwwww', 'gsggggsg', 'g..gg..g'], entries: [e(['side', '~side'], 8, .24, 1.6), e(['orbit', '~orbit'], 8, .24, 1.6), e(['dive', '~dive'], 8, .24)]}],
        '9-2': [{hell: ['curtain']},
            {hell: ['ring', 'stream'], dives: 1.5, fire: .7, rules: {swallow: true}, grid: ['.h.kk.h.', 'wwwccwww', 'ggssssgg', 'g.g..g.g'], entries: [e(['coil', '~coil'], 8, .24, 1.6), e(['fall', '~fall'], 8, .24, 1.6), e(['side', '~side'], 8, .24)]},
            {mini: 'pill', rules: {throat: true}},
            {hell: ['wall'], speed: 90, fire: .8, waves: [w(0, 'wing', 'gulp', 9, .22), w(3, 'drifter', '~gulp', 8, .28), w(6.5, 'rock', null, 5, .45, {xs: [70, 110, 90, 60, 120]}), w(9.5, 'heavy', '~gulp', 3, .8), w(12.5, 'splitter', 'gulp', 6, .4), w(16, 'wing', '~weave', 9, .2), w(18, 'courier', '~gulp', 2, .7)]},
            {save: true, hell: ['curtain', 'fan'], speed: 100, fire: .9, waves: [w(0, 'splitter', '~gulp', 6, .4), w(3, 'wing', 'weave', 9, .2), w(4, 'wing', '~weave', 9, .2), w(8, 'heavy', 'gulp', 3, .7), w(11, 'drifter', '~gulp', 9, .24), w(14, 'heavy', '~gulp', 3, .7), w(17, 'wing', 'gulp', 9, .2)]}],
        '9-3': [OWN, {mini: 'gum', rules: {}},
            {kind: 'dance', waves: [w(0, 'dancer', 'petals', 8, .28), w(6, 'dancer', 'bite', 4, .3), w(6, 'dancer', '~bite', 4, .3), w(12, 'dancer', 'rose', 8, .26), w(18, 'dancer', 'halo', 8, .26)]},
            {kind: 'dance', waves: [w(0, 'dancer', 'eight', 4, .3), w(0, 'dancer', '~eight', 4, .3), w(5.8, 'dancer', 'bite', 4, .3), w(5.8, 'dancer', '~bite', 4, .3), w(11.6, 'dancer', 'spiral', 8, .3), w(18.2, 'dancer', 'bite', 4, .3), w(18.2, 'dancer', '~bite', 4, .3)]}],
        '9-B': [
            {hell: ['flower', 'fan'], dives: 1.8, fire: .8, rules: {swallow: true}, grid: ['k.hkkh.k', 'wwwccwww', 'ggssssgg', '.gg..gg.'], entries: [e(['swoop', '~swoop'], 8, .24, 1.6), e(['dive', '~dive'], 8, .24, 1.6), e(['coil', '~coil'], 8, .24)]},
            {hell: ['curtain', 'ring'], speed: 95, fire: .8, rules: {swallow: true, throat: true}, waves: [w(0, 'wing', 'gulp', 9, .2), w(3, 'splitter', '~gulp', 6, .4), w(6, 'heavy', 'gulp', 3, .7), w(9, 'drifter', '~gulp', 9, .24), w(12, 'wing', 'weave', 9, .2), w(13, 'wing', '~weave', 9, .2)]},
            {mini: 'tail', rules: {}},
            {hell: ['spiral', 'stream'], dives: 2, fire: .9, rules: {swallow: true}, grid: ['kh.kk.hk', 'wwwwwwww', 'sggggggs', 'g..gg..g'], entries: [e(['orbit', '~orbit'], 8, .24, 1.6), e(['fall', '~fall'], 8, .24, 1.6), e(['side', '~side'], 8, .24)]},
            {hell: ['ring', 'flower']}]
    });

    function bosses({paint, once, put, eye, tone, clamp, smooth, DARK, WHITE, WARN}) {
        const IRON = ['#e8ecff', '#a0a8d0', '#606898', '#383c68', '#1e1e40'], LIGHT = ['#fffff0', '#fff0a0', '#ffd060', '#d08840', '#703c30'], SACK = ['#ffe8c0', '#d8b080', '#a07850', '#684838', '#382830'], VELVET = ['#ffc8e0', '#f06ca8', '#b03078', '#6c1c58', '#341034'];
        const WOOD = ['#ffe0b8', '#d89c68', '#985c44', '#5c3440', '#301c30'], TEAL = ['#e0fff8', '#80e8d8', '#38a4a8', '#205c78', '#142c4c'], SILVER = ['#ffffff', '#d0dcf0', '#8c9cc4', '#505c90', '#282c58'], GUM = ['#fff0fa', '#ffa8dc', '#f060b8', '#a83088', '#50185c'], BONE = ['#fffff0', '#f0ecc8', '#c8b890', '#807060', '#403844'], SCALE = ['#f0ffb0', '#a8e870', '#48b068', '#206858', '#123848'];
        const B = {}, {ball, cord, settled, scatter, mini, BIG, until, within: inside, due} = first.kit({paint, tone, DARK}, NAMES, B);
        const turned = (x, y, a) => [x * cos(a) + y * sin(a), y * cos(a) - x * sin(a)];

        /* ---------- World 7: behind the scenery ---------- */

        /* It follows the ship with its light. When it looks away, its hot back can be seen. */
        const ACT = 5, LOOKS = 24, looking = t => t % ACT < 2.9, lamps = once(() => Array.from({length: LOOKS}, (_, n) => paint(58, 58, (x0, y0, i, j) => {
            const [x, y] = turned(x0, y0, n / LOOKS * TAU), half = x > 6 ? 9 + (x - 6) * .55 : x < -10 ? 11 - (-x - 10) * .7 : 11; if (x > 20 || x < -21 || abs(y) > half) return null;
            if (x > 16) return tone(LIGHT, .1 + abs(y) / 30, i, j); if (x > 13.5 || abs(x - 5) < 1.2) return IRON[1]; if (x < -10) return abs(y) % 4 < 1.6 ? LIGHT[3] : IRON[3]; return tone(IRON, .3 + (y0 + 14) / 46, i, j);
        })));
        mini('spot', 20, [{id: 'back', x: 0, y: 18, w: 22, h: 20, weak: true, open: t => !looking(t)}], {
            w: 60, h: 60, gift: 'lantern', signs: {light: b => [inside(b.t, ACT, .8, 2.7), cos(b.s.a) * 20, sin(b.s.a) * 20], heat: (b, level) => level ? [inside(b.t, ACT, 3.5, ACT), 0, 0] : null}, move(t, phase, out) { out.x = 90 + 40 * sin(t * .46); out.y = 60 + 5 * sin(t * 1.1); }, start(api) { api.boss.s = {a: DOWN}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0], k = b.t % ACT, to = looking(b.t) ? api.aim(0, 0) : -DOWN + .35 * sin(b.t); let d = (to - s.a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; const most = (looking(b.t) && k > .7 ? .7 + api.level * .06 : 5) * dt; s.a += clamp(d, -most, most); p.x = -cos(s.a) * 16; p.y = -sin(s.a) * 16; if (settled(b)) return;
                if (k > .8 && k < 2.7 && api.every(k, dt, .19 - api.level * .015)) for (let i = -1; i < 2; i += 2) for (let j = 0; j <= min(2, api.level); j++) api.shoot(cos(s.a) * 20, sin(s.a) * 20, s.a + i * (.15 + j * .34), 74 - j * 7);
                if (k > 3.3 && api.level && api.every(k, dt, .5)) for (let i = -2; i < 3; i++) api.shoot(0, 0, DOWN + i * .5 + .25 * sin(b.t), 44);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...IRON, ...LIGHT], 40, calm); return; } const {x, y, s} = b; cord(ctx, x, -4, x, y - 24, 3, IRON[2]); if (looking(b.t)) for (let i = 2; i < 13; i++) for (let j = -1; j < 2; j += 2) { ctx.fillStyle = LIGHT[2]; ctx.fillRect(round(x + cos(s.a + j * .2) * i * 14), round(y + sin(s.a + j * .2) * i * 14), 1, 1); }
                put(ctx, lamps()[((round(s.a / TAU * LOOKS) % LOOKS) + LOOKS) % LOOKS], x, y); if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x + b.parts[0].x) - 3, round(y + b.parts[0].y) - 2, 6, 4); }
            }
        });

        /* Three bags on one rope: whatever goes up on one side comes down on the others. At the top a bag tears. */
        const TOP = -34, sack = once(() => paint(34, 42, (x, y, i, j) => { const wide = y < -12 ? 3 + max(0, -y - 15) * .8 : 5 + 10 * Math.sqrt(clamp((y + 13) / 12)) - max(0, y - 14) ** 2 * .3; return abs(x) > wide || y > 19 ? null : abs(y + 12) < 1.5 ? VELVET[2] : abs(x - 4) < 3 && abs(y - 6) < 3 ? tone(SACK, .75, i, j) : tone(SACK, .1 + (x + 15) / 50 + (y + 10) / 90, i, j); }));
        mini('bags', 30, [-50, 0, 50].map((x, i) => ({id: `bag${i}`, x, y: 0, w: 26, h: 34, weak: true})), {
            w: 136, h: 90, gift: 'bloom', signs: {sand: (b, level) => { let left = 9, at = null; b.parts.forEach((p, i) => { const d = due(b.t + i * .31, .95 - level * .1); if (p.alive && d < left) { left = d; at = p; } }); return at && [left, at.x, at.y + 18]; }}, move(t, phase, out) { out.x = 90 + 12 * sin(t * .4); out.y = 62; }, start(api) { api.boss.s = {y: [0, 14, -6], n: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; for (let i = 0; i < 3; i++) { const p = b.parts[i]; p.y += (s.y[i] - p.y) * min(1, dt * 9); if (settled(b) || !p.alive) continue; s.y[i] += clamp(6 - s.y[i], -1.5 * dt, 1.5 * dt); if (api.every(b.t + i * .31, dt, .95 - api.level * .1)) { const n = 1 + api.level + (s.y[i] > 22 ? 1 : 0); s.n++; for (let j = -n; j <= n; j++) api.shoot(p.x, p.y + 18, DOWN + (j + (s.n & 1) * .5) * .36, 50 + i * 4); } }
            },
            hit(api, p, shot) {
                const b = api.boss, s = b.s, i = +p.id.slice(3); p.hurt = b.hurt = 1; s.y[i] -= 2.7 * shot.p.force * shot.weight; api.emit('hit', shot.x, shot.y, 1, 'boss'); for (let k = 0; k < 3; k++) if (k !== i) s.y[k] = min(44, s.y[k] + .8);
                if (s.y[i] < TOP) { p.alive = false; api.emit('bossPart', b.x + p.x, b.y + p.y, 0, p.id); b.hp -= b.maxHp / 3 + .01; if (b.hp <= 0 || !b.parts.some(q => q.alive)) api.endPhase(); } return 'done';
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, SACK, 40, calm); return; } const x = b.x, y = b.y; ctx.fillStyle = DARK; ctx.fillRect(round(x) - 64, round(y) - 52, 128, 7); ctx.fillStyle = IRON[2]; ctx.fillRect(round(x) - 63, round(y) - 51, 126, 5); ctx.fillStyle = IRON[1]; ctx.fillRect(round(x) - 63, round(y) - 51, 126, 1);
                for (let i = 0; i < 3; i++) { const p = b.parts[i], px = x + p.x; if (!p.alive) { cord(ctx, px, y - 46, px, y - 36, 1, SACK[2]); continue; } cord(ctx, px, y - 46, px, y + p.y - 16, 1, SACK[1]); put(ctx, sack(), px, y + p.y); if (p.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(px) - 5, round(y + p.y) + 2, 4, 3); } }
            }
        });

        /* Cut what it hangs from, and limb after limb goes still. */
        const LIMBS = [[-36, -4], [-15, 34], [15, 34], [36, -4]], HOLD = [-40, -20, 20, 40], torso = once(() => paint(36, 62, (x, y, i, j) => {
            /* A carved head with flat planes, shavings for hair, one eye painted shut and one that looks up at its strings. */
            const v = y + 17, X = x - .8, cut = v < -5 ? 8.5 + (v + 12) * .2 : v < 2 ? 10 : 10 - (v - 2) * .55, CURL = [[-10, -7], [-11, -1], [-10, 5], [10, -7], [11, -1], [10, 5], [-6, -11], [0, -12], [6, -11]], jaw = v > 5.6 && abs(X) < 4.6;
            if (v > -12 && v < 13 && abs(X) < cut) {
                if (v < -8.5 - abs(X) * -.35 && v < -5) return j & 1 ? LIGHT[2] : LIGHT[1];
                if (v > 4.6 && v < 5.6 && abs(X) < 5.4 || v > 5 && abs(abs(X) - 5) < .6) return DARK; // the jaw is a drawer
                if (jaw) return v < 7 ? BONE[0] : v > 8 && v < 9.2 && abs(X) < 3 ? VELVET[2] : WOOD[1];
                if (X < 0 && v > -6 && v < -4.8 && X > -7.5 && X < -2 || X > 0 && v > -8 + X * .1 && v < -6.8 + X * .1 && X > 1.6 && X < 7.6) return WOOD[4]; // brows
                if (X < 0 && abs(X + 4.6) < 2.6 && abs(v + 1.6 - (X + 4.6) ** 2 * -.16) < .7) return DARK;
                if (hypot(X - 4.6, (v + 2.6) * 1.1) < 3) return X > 3.6 && X < 5.6 && v < -2.6 ? DARK : hypot(X - 4.6, (v + 2.6) * 1.1) > 2.5 ? WOOD[3] : WHITE;
                if (abs(X) < 1.2 + max(0, v + 1) * .45 && v > -4 && v < 3.6) return X < .3 ? WOOD[0] : WOOD[2]; // a wedge of a nose
                if (hypot(abs(X) - 7, v - 2.6) < 1.7) return VELVET[1]; return X < -5 ? WOOD[0] : X < 4 ? tone(WOOD, .22 + v / 90, i, j) : WOOD[2];
            }
            for (const [cx, cy] of CURL) { const r = hypot(x - cx, v - cy); if (r < 3.3) return r < 1 || r > 2 && r < 2.6 ? LIGHT[3] : LIGHT[1]; }
            if (y > -6 && y < -1) { const r = 14 - abs(y + 3.5) * 2; if (abs(x) < r) return floor((x + 40) / 2.5) & 1 ? BONE[2] : BONE[0]; } // a starched ruff
            if (y >= -1 && y < 16 && abs(x) < 9.5 - (y + 1) * .24) return abs(x) < 1 ? j % 4 < 2 ? LIGHT[1] : VELVET[3] : floor((abs(x) + y * .5) / 2.5) & 1 ? VELVET[2] : tone(VELVET, .3 + (x + 9) / 34, i, j);
            if (y >= 16 && y < 23) { const puff = 9.5 - abs(y - 18.5) * .9; return abs(x) < puff && abs(x) > .8 ? floor(abs(x) / 2) & 1 ? TEAL[1] : TEAL[2] : null; } return null;
        }));
        const limb = once(() => [-1, 1].map(s => paint(14, 13, (x, y, i, j) => { x *= s; if (y < -3.4) return abs(x + 1) < 3.4 ? BONE[y < -4.6 ? 0 : 2] : null; if (hypot((x + 1) / 4, (y - 1) / 4.6) < 1 && !(y > 2 && (x + 9 | 0) % 3 === 0)) return tone(WOOD, .1 + (y + 4) / 18, i, j); return hypot((x - 4) / 2, (y + 1) / 2.4) < 1 ? WOOD[1] : null; })).concat([-1, 1].map(s => paint(16, 10, (x, y, i, j) => { x *= s; const top = x < -1 ? -4 : -1 - (x > 5 ? (x - 5) * 1.5 : 0); if (x < -6 || x > 7 || y < top || y > 3.6) return null; return y > 2.4 ? WOOD[4] : hypot(x - 1, y) < 1.6 ? LIGHT[1] : tone(VELVET, .3 + (y + 4) / 12, i, j); }))));
        mini('puppet', 42, HOLD.map((x, i) => ({id: `string${i}`, x, y: -26, w: 15, h: 26, weak: true, hp: 10.5})).concat({id: 'torso', x: 0, y: 4, w: 16, h: 30, solid: true}), {
            w: 100, h: 90, gift: 'echo', aid: {LIMBS, HOLD}, signs: {limb: (b, level) => { for (let k = 1; k < 5; k++) { const i = b.s.n + k & 3; if (b.parts[i].alive) return [due(b.t, .42 - level * .035), ...b.s.at[i]]; } return null; }}, move(t, phase, out) { out.x = 90 + 30 * sin(t * .6); out.y = 66 + 5 * abs(sin(t * 2.2)); }, start(api) { api.boss.s = {at: LIMBS.map(l => [...l]), n: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, t = b.t; for (let i = 0; i < 4; i++) { const p = b.parts[i], live = p.alive, [hx, hy] = LIMBS[i], at = s.at[i]; p.x = HOLD[i] + 3 * sin(t * 1.7 + i); const tx = live ? hx + 5 * sin(t * 3 + i * 2) : hx * .45, ty = live ? hy - 12 * max(0, sin(t * 2.6 + i * PI / 2)) : hy < 0 ? 26 : 40; at[0] += (tx - at[0]) * min(1, dt * 8); at[1] += (ty - at[1]) * min(1, dt * 8); }
                if (settled(b) || !api.every(t, dt, .42 - api.level * .035)) return; s.n++; for (let k = 0; k < 4; k++) { const i = (s.n + k) & 3; if (!b.parts[i].alive) continue; const [x, y] = s.at[i], n = 1 + min(2, api.level), a = DOWN + .45 * sin(s.n * .8) - x * .006; for (let j = -n; j <= n; j++) api.shoot(x, y, a + j * .42, 54); break; }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...WOOD, ...VELVET], 44, calm); return; } const {x, y, s} = b; cord(ctx, x - 44, y - 42, x + 44, y - 42, 3, WOOD[2]); cord(ctx, x, -4, x, y - 42, 2, WOOD[3]); for (let i = 0; i < 4; i++) { const p = b.parts[i], [ax, ay] = s.at[i], sx = x + (abs(LIMBS[i][0]) > 20 ? 8 : 5) * Math.sign(LIMBS[i][0]), sy = y + (abs(LIMBS[i][0]) > 20 ? -4 : 13); cord(ctx, sx, sy, x + ax, y + ay, 2, WOOD[2]); }
                put(ctx, torso(), x, y); for (let i = 0; i < 4; i++) { const p = b.parts[i], [ax, ay] = s.at[i]; put(ctx, limb()[[0, 2, 3, 1][i]], x + ax, y + ay); const px = x + p.x; if (!p.alive) { ctx.fillStyle = SILVER[2]; ctx.fillRect(round(px), round(y) - 40, 1, 7); continue; } ctx.fillStyle = p.hurt > .4 ? WARN : SILVER[1]; const steps = 14; for (let k = 0; k <= steps; k++) { const u = k / steps; ctx.fillRect(round(x + HOLD[i] + (p.x - HOLD[i]) * sin(u * PI) * 1.4 + (ax - HOLD[i]) * u * u), round(y - 40 + (ay + 38) * u), 1, 3); } }
            }
        });

        /* ---------- World 8: the house at night ---------- */

        /* The hands go round and throw what they point at. When they meet at the top, somebody comes out to say so. */
        const HOURS = 4.8, called = t => t % HOURS > 3.1 && t % HOURS < 4.7, casing = once(() => paint(64, 70, (x, y, i, j) => { const roof = -30 + abs(x) * .62; if (y < roof || abs(x) > 28) return null; if (y < roof + 5) return tone(VELVET, .4 + (x + 28) / 90, i, j); if (abs(x) > 21 || y > 26) return abs(x) > 23 || y > 30 ? null : WOOD[1]; if (hypot(x, y + 3) < 14.5) return hypot(x, y + 3) > 12.5 ? LIGHT[2] : round(atan2(y + 3, x) / TAU * 12 * 5) % 5 === 0 && hypot(x, y + 3) > 9.5 ? WOOD[4] : BONE[1]; if (abs(x) < 9 && y > 14) return WOOD[4]; return tone(WOOD, .3 + (x + 21) / 90 + (j % 6 === 0 ? .2 : 0), i, j); }));
        const bird = once(() => paint(26, 22, (x, y, i, j) => { if (abs(x) < 4 - (y - 3) * .5 && y > 3) return LIGHT[2]; if (hypot(x / 9, (y + 1) / 8) > 1) return null; return abs(abs(x) - 4) < 1.6 && abs(y + 2) < 1.6 ? DARK : tone(TEAL, .15 + (y + 9) / 26, i, j); }));
        mini('cuckoo', 36, [{id: 'bird', x: 0, y: 32, w: 24, h: 22, weak: true, open: called}, {id: 'case', x: 0, y: -4, w: 42, h: 44, solid: true}], {
            w: 64, h: 84, gift: 'slow', signs: {hands: b => [inside(b.t, HOURS, 0, 3), 0, -16], call: b => [inside(b.t, HOURS, 3.3, 4.6), 0, 36]}, move(t, phase, out) { out.x = 90 + 34 * sin(t * .5); out.y = 62; },
            steer(api, phase, out, dt) {
                const b = api.boss, k = b.t % HOURS; b.parts[0].y = 20 + 14 * smooth((k - 2.9) / .25) * (1 - smooth((k - 4.6) / .2)); if (settled(b)) return; const a = k / 3 * TAU - DOWN;
                if (k < 3 && api.every(k, dt, .15 - api.level * .01)) for (let i = 0; i < 2 + min(1, api.level) + (api.level > 2 ? 1 : 0); i++) { const q = a + i * TAU / (2 + min(1, api.level) + (api.level > 2 ? 1 : 0)); api.shoot(cos(q) * 13, sin(q) * 13 - 3, q, 48); }
                if (k > 3.3 && k < 4.6 && api.every(k, dt, .55)) { const n = 3 + api.level; for (let i = 0; i < n; i++) for (let j = -1; j < 2; j += 2) api.shoot(0, 36, DOWN + j * (.24 + i * .28), 52); }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...WOOD, ...TEAL], 42, calm); return; } const {x, y} = b, k = b.t % HOURS, a = min(1, k / 3) * TAU - DOWN, out = b.parts[0].y; for (let i = -1; i < 2; i += 2) { const low = 34 + (calm ? 0 : 5 * sin(t * 2 + i)); cord(ctx, x + i * 16, y + 24, x + i * 16, y + low, 1, LIGHT[3]); ctx.fillStyle = DARK; ctx.fillRect(round(x) + i * 16 - 3, round(y + low), 6, 9); ctx.fillStyle = LIGHT[2]; ctx.fillRect(round(x) + i * 16 - 2, round(y + low) + 1, 4, 7); }
                put(ctx, casing(), x, y); cord(ctx, x, y - 3, x + cos(a) * 10, y - 3 + sin(a) * 10, 1, WOOD[4]); cord(ctx, x, y - 3, x + cos(a / 3 - PI / 3) * 6, y - 3 + sin(a / 3 - PI / 3) * 6, 2, WOOD[4]); if (k > 2.4 && k < 2.9) { ctx.fillStyle = WARN; ctx.fillRect(round(x) - 8, round(y) + 15, 16, 1); } if (out > 21) { put(ctx, bird(), x, y + out); if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 2, round(y + out) - 8, 4, 2); } }
            }
        });

        /* Open, it keeps everything off. It has to close to come down. */
        const SPELL = 6.4, FOLDS = 2.6, folded = t => { const k = t % SPELL; return k > FOLDS + .25 && k < SPELL - .35; }, stab = t => { const k = t % SPELL - FOLDS - .8; return k < 0 ? 0 : k < .55 ? smooth(k / .55) : k < 1 ? 1 : 1 - smooth((k - 1) / .8); };
        const shades = once(() => [0, 1, 2].map(n => paint(84, 40, (x, y, i, j) => { const r = hypot(x / 38, (y - 12) / 27); if (r > 1 || y > 12 - 4 * abs(sin(x / 38 * PI * 2.5 + .001))) return null; const rib = floor((x / 38 / max(.2, Math.sqrt(1 - ((y - 12) / 27) ** 2)) + 1) * 3 + n / 3 * 2); return tone(rib & 1 ? VELVET : TEAL, .2 + r * .3 + (x + 38) / 200, i, j); })));
        const furled = once(() => paint(22, 78, (x, y, i, j) => { const half = y < -20 ? 0 : y < 24 ? 3 + (24 - y) * .11 : max(0, 3 - (y - 24) * .3); if (y < -18) return y > -30 && abs(x) < 1.5 || hypot(x - 4, y + 30) < 5.5 && hypot(x - 4, y + 30) > 2.5 && y < -29 ? tone(WOOD, .35, i, j) : null; return abs(x) > half ? null : y > 26 ? SILVER[1] : tone(floor((x * 2 + y + 90) / 6) & 1 ? VELVET : TEAL, .25 + (x + 8) / 34, i, j); }));
        mini('umbrella', 42, [{id: 'cloth', x: 0, y: 0, w: 18, h: 60, weak: true, open: folded}], {
            w: 80, h: 80, gift: 'tide', signs: {rain: b => [inside(b.t, SPELL, 0, FOLDS - .1), -36, 8, 36, 8], stab: b => [until(b.t, SPELL, FOLDS + 1.35), 0, 30]}, move(t, phase, out) { out.x = 90; out.y = 60; }, start(api) { api.boss.s = {x: 90, v: 1, y: 60}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, k = b.t % SPELL, down = stab(b.t); if (!settled(b)) {
                    if (k < FOLDS) { s.x += s.v * 26 * dt; if (s.x > 134) s.v = -1; if (s.x < 46) s.v = 1; } else if (k < FOLDS + .7) s.x += clamp(clamp(api.ship, 14, 166) - s.x, -95 * dt, 95 * dt);
                    if (k < FOLDS - .1 && api.every(k, dt, .3 - api.level * .025)) for (let i = -1; i < 2; i += 2) for (let j = 0; j <= min(2, api.level); j++) api.shoot(i * 36, 8, DOWN - i * (.5 * sin(k * 2.4) + j * .4 - .3), 50 - j * 4);
                    const was = (b.t - dt) % SPELL - FOLDS - .8; if (was < .55 && was >= 0 && k - FOLDS - .8 >= .55) { api.emit('tick', b.x, b.y + 34); const n = 5 + api.level * 2; for (let i = 0; i < n; i++) for (let j = -1; j < 2; j += 2) api.shoot(j * 4, 20, -DOWN + j * (.3 + i / n * 1.5), 58); }
                    if (down > .3 && api.touches(b.x, b.y + 10, 5, 28)) api.struck();
                }
                out.x = s.x; out.y = 60 + 112 * down;
            },
            dangers(g, danger) { const b = g.boss, k = b.t % SPELL; if (b.s && k > FOLDS + .3 && k < SPELL - 2.2) danger(b.x, 205, 0, 0, 7, 34, 500); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...TEAL, ...VELVET], 42, calm); return; } const {x, y} = b, k = b.t % SPELL; if (folded(b.t)) { if (k < FOLDS + .8) { ctx.fillStyle = WARN; for (let i = 0; i < 9; i++) ctx.fillRect(round(x), round(y) + 50 + i * 17, 1, 5); } put(ctx, furled(), x + (k < FOLDS + .8 && !calm ? floor(t * 20) & 1 : 0), y); if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 2, round(y) + 4, 4, 5); } return; }
                cord(ctx, x, y - 6, x, y + 28, 2, WOOD[1]); cord(ctx, x, y + 28, x + 5, y + 31, 2, WOOD[1]); put(ctx, shades()[calm ? 0 : floor(t * 6) % 3], x, y - 8); ctx.fillStyle = SILVER[1]; ctx.fillRect(round(x) - 1, round(y) - 28, 2, 5);
            }
        });

        /* Three covers, one guest. It is shown first, then the covers change places. */
        const SEATS = [-46, 0, 46], SWAP = .8, cover = once(() => paint(44, 34, (x, y, i, j) => { if (hypot(x, y + 13) < 2.6) return LIGHT[2]; if (y > 10) return abs(x) < 20 && y < 14 ? tone(SILVER, .4 + (x + 20) / 80, i, j) : null; const r = hypot(x / 18, (y - 10) / 21); return r > 1 ? null : hypot(x + 7, y + 2) < 3 ? WHITE : tone(SILVER, .1 + r * .3 + (x + 18) / 80, i, j); })), plate = once(() => paint(48, 8, (x, y, i, j) => hypot(x / 23, y / 3) < 1 ? tone(BONE, .1 + (y + 3) / 14, i, j) : null));
        const guest = once(() => paint(26, 26, (x, y, i, j) => { const r = hypot(x, y) - 9 - 2 * sin(atan2(y, x) * 7); return r > 0 ? null : tone(GUM, .2 + hypot(x, y) / 30 + (y + 10) / 60, i, j); }));
        mini('cloche', 46, SEATS.map((x, i) => ({id: `cover${i}`, x, y: 0, w: 34, h: 30, weak: true, open: (t, a, b) => !!b.s && b.s.who === i && b.s.up > .5})), {
            w: 140, h: 60, gift: 'prism', signs: {knock: (b, level) => b.s.step === 'swap' ? null : [due(b.t, .8 - level * .07), b.parts[b.s.n % 3].x, 12]}, move(t, phase, out) { out.x = 90 + 8 * sin(t * .6); out.y = 58; }, start(api) { api.boss.s = {who: 1, step: 'show', k: 0, up: 0, left: 0, a: 0, b: 0, knocks: 0, at: [0, 1, 2], n: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, swaps = 2 + api.level; if (!settled(b)) {
                    s.k += dt; if (s.step === 'show' && s.k > 1.3) { s.step = 'swap'; s.k = 0; s.left = swaps; s.a = floor(api.random() * 3); s.b = (s.a + 1) % 3; } else if (s.step === 'swap' && s.k > SWAP) { [s.at[s.a], s.at[s.b]] = [s.at[s.b], s.at[s.a]]; s.k = 0; s.a = (s.a + 1 + floor(api.random() * 2)) % 3; s.b = (s.a + 1) % 3; if (--s.left <= 0) { s.step = 'wait'; s.knocks = 0; } }
                    else if (s.step === 'wait' && s.k > 5) { s.step = 'show'; s.k = 0; } else if (s.step === 'found' && s.k > 2.7) { s.step = 'show'; s.k = .5; }
                    if (s.step !== 'swap' && s.k > .4 && api.every(b.t, dt, .8 - api.level * .07)) { const i = s.n++ % 3, p = b.parts[i], n = 2 + api.level; for (let j = -n; j <= n; j++) api.shoot(p.x, 12, DOWN + (j + (s.n & 1) * .5) * .34, 48); }
                }
                s.up += ((s.step === 'show' || s.step === 'found' ? 1 : 0) - s.up) * min(1, dt * 12); for (let i = 0; i < 3; i++) { const p = b.parts[i]; p.x = SEATS[s.at[i]]; p.y = 0; } if (s.step === 'swap') { const u = smooth(s.k / SWAP), p = b.parts[s.a], q = b.parts[s.b], x0 = SEATS[s.at[s.a]], x1 = SEATS[s.at[s.b]]; p.x = x0 + (x1 - x0) * u; q.x = x1 + (x0 - x1) * u; p.y = 9 * sin(u * PI); q.y = -9 * sin(u * PI); }
            },
            hit(api, p, shot) { const s = api.boss.s, i = +p.id.slice(5); if (s.step === 'wait' && i === s.who && ++s.knocks >= 2) { s.step = 'found'; s.k = 0; api.emit('open', shot.x, shot.y); } return ''; },
            targets(g, consider) { const b = g.boss, p = b.s && b.parts[b.s.who]; if (p) consider(b.x + p.x, b.y, 0, 80, -1); },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...SILVER, ...GUM], 42, calm); return; } const {x, y, s} = b; for (let i = 0; i < 3; i++) { const p = b.parts[i], up = i === s.who ? s.up : 0, px = x + p.x, py = y + p.y; put(ctx, plate(), px, py + 14); if (up > .1) { put(ctx, guest(), px, py + 2); const k = b.hurt > .4 ? '#ffe0a0' : WHITE; eye(ctx, px - 4, py, 3, 3, 1, clamp((90 - px) / 60, -1, 1), .7, k, GUM[3], DARK, GUM[2]); eye(ctx, px + 4, py, 3, 3, 1, clamp((90 - px) / 60, -1, 1), .7, k, GUM[3], DARK, GUM[2]); } put(ctx, cover(), px, py - 24 * up); }
            }
        });

        /* There is always one more inside, smaller and quicker. */
        /* Four of a family, and each takes it worse than the one before: she looks down on you, she suspects you, she worries, she is furious. */
        const pear = (v, neck, tip) => v < neck ? .06 + tip * Math.sqrt(v / neck) * (1 - .25 * smooth((v / neck - .7) / .3)) : v < .72 ? tip * .8 + .06 + (.41 - tip * .8) * smooth((v - neck) / .22) : .47 - .15 * ((v - .72) / .28) ** 1.6;
        const DOLL = [
            {w: 46, h: 66, side: 0, top: 12, shape: (v, x) => pear(v, .42, .29) + (x > 0 && v > .4 && v < .46 ? .12 : 0), face: ['     ...     ', '  .........  ', ' .bbb...bbb. ', '.b...b.b...b.', '.............', '.kkkkk.kkkkk.', '..kkk.n.kkk..', '......n......', '.cc...n...cc.', '.ccc.nnn.ccc.', ' ........... ', ' ....rrr.... ', '  ..RRRRR..  ', '   ..rrr..   ', '     ...     ']},
            {w: 36, h: 52, side: 3, top: 11, shape: (v, x) => v < .17 ? (abs(abs(x) - 3 - (.17 - v) * 28) < 2.2 ? 1 : 0) : pear(v - .08, .36, .3), face: ['   .....   ', ' bbb...... ', '...bb.bbbb.', '...........', '.kkkk.kkkk.', '.wwkk.wwkk.', '.....n.....', '.....nn....', 'cc...nn..cc', ' ......... ', ' ...rrrrr. ', '  ..r....  ', '    ...    ']},
            {w: 28, h: 38, side: -2, top: 8, shape: (v, x) => pear(v, .42, .31) - (v < .14 && x > 0 ? .1 : 0) + (v < .2 && x < 0 ? .09 : 0), face: ['  .....  ', ' ..b.b.. ', '.bb...bb.', '.www.www.', '.wkw.wkw.', '.www.www.', '....n....', 'c...n...c', '..kkkkk..', ' k.....k ', '  .....  ']},
            {w: 20, h: 27, side: 0, top: 6, shape: (v, x) => v < .2 ? (abs(x) < 5 && (x + 20 | 0) % 3 !== 0 ? 1 : 0) : pear(v, .4, .34), face: [' ..... ', 'kk...kk', '.kk.kk.', '.wk.kw.', '...n...', 'ckkkkkc', '.kRRRk.', ' .kkk. ']}
        ];
        const SIZES = [1, .78, .58, .4], COATS = [VELVET, TEAL, LIGHT, SCALE], within = b => clamp(floor((1 - b.hp / b.maxHp) * 4), 0, 3), dolls = once(() => DOLL.map(({w, h, side, face, top, shape}, n) => paint(w, h, (x, y, i, j) => {
            const v = j / h, row = face[j - top], key = row && row[floor(x + row.length / 2)], half = shape(v, x) * w; if (abs(x) > half) return null;
            if (key && key !== ' ') return {k: DARK, b: WOOD[3], n: BONE[2], r: VELVET[2], R: VELVET[3], c: GUM[1], w: WHITE, '.': x > row.length * .24 ? BONE[1] : BONE[0]}[key];
            if (n === 3 && v < .3) return (i + j) % 3 ? WOOD[2] : WOOD[1]; // the smallest has lost its scarf
            if (v > .94) return WOOD[2]; if (abs(v - .6) < .5 / h) return DARK; // the seam
            const apron = v > .66 && hypot(x / w * 2.2, (v - .82) * 3.4) < .62; if (apron) return hypot(x / w * 2.2, (v - .81) * 3.6) < .2 ? LIGHT[1] : floor(atan2(v - .81, x / w) * 1.6 + 9) & 1 ? BONE[2] : BONE[1];
            if (v > .47 && v < .57 && abs(x - side) < w * .16) return abs(x - side) < 1 ? BONE[2] : BONE[0]; // hands, folded
            if (v < .47 && abs(half - abs(x)) < 2 && j % 4 < 2) return LIGHT[1]; return tone(COATS[n], .2 + (x + w / 2) / w * .62 + v * .16, i, j);
        })));
        mini('dolls', 34, [{id: 'doll', x: 0, y: 0, w: 38, h: 58, weak: true}], {
            w: 46, h: 66, gift: 'halo', signs: {shell: b => b.s.shed < .45 ? [.45 - b.s.shed, 0, 0] : null, stare: (b, level) => { const left = due(b.t, .95 - b.s.n * .14 - level * .06); return b.s.shed + left < .8 ? null : [left, 0, 10 * SIZES[b.s.n]]; }}, move(t, phase, out) { out.x = 90; out.y = 60; }, start(api) { api.boss.s = {n: 0, a: 0, shed: 9}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0], n = max(s.n, within(b)); p.w = 38 * SIZES[n] + 3; p.h = 58 * SIZES[n]; if (!settled(b)) { s.a += dt * (.55 + n * .32); const was = s.shed; s.shed += dt; if (n !== s.n) { s.n = n; s.shed = 0; api.emit('bossPart', b.x, b.y, 0, 'doll'); } if (was < .45 && s.shed >= .45) { const m = 10 + api.level * 3; for (let i = 0; i < m; i++) api.shoot(0, 0, (i + .5) / m * TAU, 46); }
                    if (s.shed > .8 && api.every(b.t, dt, .95 - n * .14 - api.level * .06)) { const m = 4 - n + api.level, to = api.aim(0, 0); for (let i = -m; i <= m; i++) if (i || n > 1) api.shoot(0, 10 * SIZES[n], to + i * .27, 50 + n * 7); } }
                out.x = 90 + (44 + n * 6) * sin(s.a); out.y = 62 + (4 + n * 5) * sin(s.a * 2.3);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...SCALE, ...LIGHT], 30, calm); return; } const {x, y, s} = b, n = s.n, art = dolls(); if (n && s.shed < .7) { const old = art[n - 1], half = old.height >> 1, k = s.shed / .7; ctx.drawImage(old, 0, 0, old.width, half, round(x - old.width / 2 - k * 36), round(y - half - k * 34 + k * k * 30), old.width, half); ctx.drawImage(old, 0, half, old.width, half, round(x - old.width / 2 + k * 36), round(y + k * k * 60), old.width, half); }
                put(ctx, art[n], x, y); if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 3, round(y + 14 * SIZES[n]), 6, 2); }
            }
        });

        /* ---------- World 9: the swallower ---------- */

        /* A typewriter that repeats everything. Wound up, it chatters; run down, its lid stands open and the ribbon hangs out like a tongue. */
        const WIND = 5.6, RUNS = 3.4, gape = t => { const k = t % WIND; return k < RUNS ? .32 : 1; } /* rows of keys that bounce any faster flicker */, {E, B: Box, P, L} = brush, pic = brush.pictures({paint, tone});
        const key = (x, y, down) => { for (let row = 0; row < 3; row++) for (let i = 0, n = 6 + (row & 1); i < n; i++) if (hypot((x - (i - (n - 1) / 2) * (6.6 + row * .8)) / 2.9, (y + 5 - row * 5 - ((i * 3 + row) % 4 === 1 && down ? 1 : 0)) / 2.4) < 1) return .3; return 0; };
        const keys = once(() => [0, 1].map(down => pic(72, 32, [P(-28, -11, 28, -11, 34, 9, 30, 14, -30, 14, -34, 9), GUM], [P(-24, -8, 24, -8, 29, 8, -29, 8), GUM, {v: -.34, flat: true, tex: (x, y) => key(x, y, down)}], [Box(0, 11, 26, 3, 1), BONE, {v: .05}])));
        const lid = once(() => pic(84, 44, [Box(3, -13, 34, 18), BONE, {v: .12, tex: (x, y) => floor(y + 60) % 4 === 0 && x > -10 && x < 16 - (floor(y / 4) & 1) * 7 && floor(x + 60) % 5 ? -.2 : 0}], [L([-30, -3, 3.6], [32, -3, 3.6]), IRON, {tex: x => (x + 60) % 4 < 1 ? -.14 : 0}], [E(-34, -3, 3, 5), TEAL], [E(36, -3, 3, 5), TEAL], [L([-32, -8, 1], [-38, -15, 1.2]), IRON],
            [P(-22, 0, 22, 0, 28, 15, -28, 15), GUM, {tex: (x, y) => abs(y - 11.5) < .7 ? .25 : 0}], [E(-12, 7, 5, 4.4), TEAL, {tex: (x, y) => hypot(x + 12, y - 7) < 1.6 ? BONE[1] : 0}], [E(12, 7, 5, 4.4), TEAL, {tex: (x, y) => hypot(x - 12, y - 7) < 1.6 ? BONE[1] : 0}]));
        mini('teeth', 22, [{id: 'tongue', x: 0, y: 0, w: 38, h: 24, weak: true, open: t => t % WIND > RUNS + .15}], {
            w: 70, h: 60, gift: 'comet', signs: {chatter: b => [inside(b.t, WIND, 0, RUNS), 0, 12], drool: b => [inside(b.t, WIND, RUNS + .5, WIND - .3), -22, 0, 22, 0]}, move(t, phase, out) { const k = t % WIND, n = floor(t / WIND), run = n * RUNS + min(k, RUNS); out.x = 90 + 46 * sin(run * .8); out.y = 62 - (k < RUNS ? 3 * sin(k * 1.85) : 0); },
            steer(api, phase, out, dt) {
                const b = api.boss, k = b.t % WIND; if (settled(b)) return; if (k < RUNS && api.every(k, dt, .419 - (api.level > 1 ? .1 : 0))) { const n = 3 + min(1, api.level), a = DOWN + .4 * sin(b.t * 1.4); for (let i = -n; i <= n; i++) api.shoot(i * 5, 12, a + i * 1.1 / n, 54); }
                if (k > RUNS + .5 && k < WIND - .3 && api.every(k, dt, .5 - api.level * .05)) for (let i = -1; i < 2; i += 2) for (let j = 0; j < 2 + min(1, api.level); j++) api.shoot(i * 22, 0, DOWN - i * (j * .4 - .2), 46);
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...GUM, ...BONE], 42, calm); return; } const {x, y} = b, k = b.t % WIND, wide = calm && k < RUNS ? 5 : gape(b.t) * 9, keyed = calm ? 0 : k < RUNS ? k * 5 : 0; cord(ctx, x + 25, y, x + 33, y, 2, LIGHT[3]); const half = 2 + abs(cos(keyed)) * 7; ctx.fillStyle = DARK; ctx.fillRect(round(x) + 32, round(y - half) - 1, 5, round(half * 2) + 2); ctx.fillStyle = LIGHT[1]; ctx.fillRect(round(x) + 33, round(y - half), 3, round(half * 2));
                const run = k < RUNS, slide = !run || calm ? 0 : round(((k * .6) % 1) * 12 - 6), top = round(y - wide) - 12, low = round(y + wide) + 12; ctx.fillStyle = DARK; ctx.fillRect(round(x) - 25, round(y - wide) - 1, 50, round(wide * 2) + 6); for (let i = -4; i <= 4; i++) { ctx.fillStyle = IRON[3]; ctx.fillRect(round(x) + i * 5, round(y - wide) + 1, 1, round(wide * (run ? 1 + (i * 7 & 3) * .3 : .7))); }
                put(ctx, keys()[run && !calm ? floor(k * 4) & 1 : 0], x, low); put(ctx, lid(), x + slide * .4, top);
                if (!run) for (let i = 0; i < 26; i++) { const w = calm ? 0 : sin(t * 3 + i * .3) * i * .12, px = round(x + w - 6), py = round(y) - 6 + i; ctx.fillStyle = DARK; ctx.fillRect(px - 1, py, 14, 2); ctx.fillStyle = b.hurt > .4 ? '#fff0c0' : i > 23 ? VELVET[3] : VELVET[1]; ctx.fillRect(px, py, 12, 1); if (i % 5 > 1 && i < 23 && b.hurt <= .4) { ctx.fillStyle = VELVET[3]; ctx.fillRect(px + 2, py, 2 + (i * 3 & 3), 1); ctx.fillRect(px + 8, py, 2, 1); } }
            }
        });

        /* Two halves that come together. What is in it can only be got at while they are apart. */
        const DOSE = 4.6, split = t => { const k = t % DOSE; return k < 1 ? smooth(k) : k < 2.9 ? 1 : k < 3.15 ? 1 - smooth((k - 2.9) * 4) : 0; }, halves = once(() => [VELVET, BONE].map((list, n) => paint(34, 34, (x, y, i, j) => { const s = n ? 1 : -1, v = x * s; if (v < -14 || (v > 0 ? hypot(v, y) : abs(y)) > 14) return null; return v < -11 ? list[3] : hypot(x + 4 * s, y + 7) < 2.4 ? WHITE : tone(list, .12 + (y + 14) / 38, i, j); })));
        const grain = once(() => ball(3, LIGHT));
        mini('pill', 42, [{id: 'grains', x: 0, y: 0, w: 26, h: 26, weak: true, open: t => split(t) > .5}, {id: 'red', x: -14, y: 0, w: 28, h: 28, solid: true}, {id: 'white', x: 14, y: 0, w: 28, h: 28, solid: true}], {
            w: 60, h: 40, gift: 'slow', aid: {split, DOSE}, signs: {grains: b => [inside(b.t, DOSE, 1, 2.8), -36, 6, 36, 6], snap: b => [until(b.t, DOSE, 3.15), 0, 0]}, move(t, phase, out) { out.x = 90 + 16 * sin(t * .5); out.y = 60 + 5 * sin(t * 1.2); },
            steer(api, phase, out, dt) {
                const b = api.boss, k = b.t % DOSE, far = 14 + 34 * split(b.t); b.parts[1].x = -far; b.parts[2].x = far; if (settled(b)) return; if (k > 1 && k < 2.8 && api.every(k, dt, .24 - api.level * .018)) for (let i = -1; i < 2; i += 2) for (let j = 0; j <= min(2, api.level); j++) api.shoot(i * (far - 12), 6, DOWN + i * (.5 * sin(k * 3.6) + .12 - j * .5), 54 - j * 5);
                if (k >= 3.15 && k - dt < 3.15) { api.emit('tick', b.x, b.y); const n = 14 + api.level * 4; for (let row = 0; row <= min(1, api.level); row++) for (let i = 0; i < n; i++) api.shoot(0, 0, (i + .5 + row * .5) / n * TAU, 58 - row * 12); }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...LIGHT, ...VELVET], 46, calm); return; } const {x, y} = b, open = split(b.t); if (open > .05) for (let i = 0; i < 14; i++) { const a = i * 2.4 + (calm ? 0 : t * .8), r = 3 + i % 5 * 2.6; put(ctx, grain(), x + cos(a) * r * (1 + open * .4), y + sin(a) * r); } const shake = b.t % DOSE > 2.6 && b.t % DOSE < 2.9 && !calm ? floor(t * 20) & 1 : 0; put(ctx, halves()[0], x + b.parts[1].x - shake, y); put(ctx, halves()[1], x + b.parts[2].x + shake, y); if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x) - 3, round(y) - 2, 6, 4); }
            }
        });

        /* The larger the bubble, the larger the bang. Prick it early, and it has nothing in front of its face. */
        const FULL = 3.4, chewer = once(() => paint(66, 66, (x, y, i, j) => {
            /* A wad that has been chewed for years: lumps, tooth marks, a cheek full, a thread hanging off it, and its own wrapper for a hat. */
            const HAT = y < -9 - x * .28 && y > -25 + abs(x + 8) * .5 && x > -24 && x < 11; if (HAT) return y > -12.5 - x * .28 ? SILVER[3] : floor(x * .5 + y * .33 + 40) % 4 === 0 ? SILVER[0] : floor(x * .33 - y * .5 + 60) % 5 === 0 ? SILVER[3] : x + y < -24 ? SILVER[1] : x > 0 ? TEAL[2] : SILVER[2];
            if (abs(x - 19 - sin(y * .3)) < 2.6 - (y - 12) * .11 && y > 12 && y < 30 || hypot((x - 19.4) / 2.6, (y - 28) / 3.4) < 1) return x < 19 ? GUM[1] : GUM[2]; // a thread that has been hanging there since
            const lump = min(hypot((x + 3) / 20, (y + 2) / 17), hypot((x - 13) / 13, (y - 5) / 13), hypot((x + 14) / 11, (y - 9) / 9), hypot((x - 4) / 11, (y + 13) / 8)); if (lump > 1) return null;
            for (const [cx, cy, r] of [[-17, -2, 4], [18, 12, 5]]) { const d = hypot(x - cx, (y - cy) * 1.2); if (abs(d - r) < .8 && (x + y * 2 + 90 | 0) % 3) return GUM[3]; } // teeth were here
            const lip = hypot(x / 7.5, (y - 9.5) / 5.5); if (lip < 1) return lip > .72 ? GUM[3] : y < 8 ? GUM[1] : GUM[2]; if (abs(y - 1 - (x - 14) ** 2 * .045) < .7 && x > 7 && x < 22) return GUM[3]; // the full cheek pushes the eye up
            if (abs(y + 11 - x * .1) < .8 && x > -14 && x < -2) return GUM[3]; if (hypot(x - 17, (y - 5) * 1.4) < 2.6) return WHITE;
            return tone(GUM, .14 + lump * lump * .3 + (y + 20) / 100 + (x + 20) / 190, i, j);
        })), bubbles = once(() => Array.from({length: 12}, (_, n) => { const r = 4 + n * 2; return paint(r * 2, r * 2, (x, y, i, j) => { const d = hypot(x, y); return d > r ? null : d > r - 1.6 ? TEAL[1] : hypot(x + r * .4, y + r * .4) < r * .2 ? WHITE : (i + j) % 3 === 0 || d > r - 3 ? TEAL[2] : null; }); }));
        mini('gum', 42, [{id: 'bubble', x: 0, y: 24, w: 12, h: 12, weak: false, hp: 0, solid: false}, {id: 'face', x: 0, y: 0, w: 36, h: 32, weak: true, open: (t, a, b) => !!b.s && b.s.bare > 0}], {
            w: 60, h: 80, gift: 'bloom', aid: {FULL}, signs: {bang: b => b.s.bare > 0 ? null : [FULL - b.s.k, 0, b.parts[0].y], gasp: (b, level) => b.s.bare > 0 ? [due(b.t, .85 - level * .08), 0, 8] : null}, move(t, phase, out) { out.x = 90 + 36 * sin(t * .55); out.y = 52 + 4 * sin(t * 1.4); }, start(api) { api.boss.s = {k: 0, pricks: 0, bare: 0}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0]; if (settled(b)) return; if (s.bare > 0) { if ((s.bare -= dt) <= 0) { s.k = 0; s.pricks = 0; } if (api.every(b.t, dt, .85 - api.level * .08)) { const n = 2 + api.level, to = api.aim(0, 8); for (let i = 0; i < n; i++) for (let j = -1; j < 2; j += 2) api.shoot(0, 8, to + j * (.2 + i * .3), 52); } p.alive = false; return; }
                p.alive = true; s.k += dt; const r = 4 + 22 * min(1, s.k / FULL); p.w = p.h = r * 2; p.y = 10 + r; if (s.k > FULL) { const n = 18 + api.level * 5; for (let row = 0; row <= min(2, api.level); row++) for (let i = 0; i < n; i++) api.shoot(0, p.y, (i + .5 * (row & 1)) / n * TAU, 60 - row * 10); s.bare = 1.3; api.emit('open', b.x, b.y + p.y); }
            },
            hit(api, p, shot) { if (p.id !== 'bubble') return ''; const b = api.boss, s = b.s; if (s.bare > 0) return 'pass'; api.emit('hit', shot.x, shot.y, 1, 'boss'); if (++s.pricks >= 5) { const n = 5 + floor(s.k * 3); for (let i = 0; i < n; i++) api.shoot(0, p.y, DOWN + (i - (n - 1) / 2) * .42, 48); s.bare = 2.4; api.emit('open', b.x, b.y + p.y); } return 'done'; },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, [...GUM, ...TEAL], 44, calm); return; } const {x, y, s} = b, bare = s.bare > 0, r = 4 + 22 * min(1, s.k / FULL); put(ctx, chewer(), x, y); for (let i = -1; i < 2; i += 2) { eye(ctx, x + i * 9 - 1, y - (i < 0 ? 4 : 6), i < 0 ? 6 : 4, i < 0 ? 5 : 4, bare ? 1 : i < 0 ? .6 : .4, bare ? (calm ? 0 : sin(t * 9)) : 0, bare ? 0 : .8, b.hurt > .4 ? '#fff0a0' : WHITE, TEAL[2], DARK, GUM[2]); }
                ctx.fillStyle = DARK; ctx.fillRect(round(x) - 3, round(y) + 7, 6, bare ? 6 : 4); ctx.fillRect(round(x) - 4, round(y) + 8, 8, bare ? 4 : 2); if (!bare && b.entering <= 0) { put(ctx, bubbles()[clamp(round((r - 4) / 2), 0, 11)], x, y + 10 + r); if (s.k > FULL - .7) { ctx.fillStyle = WARN; ctx.fillRect(round(x) - 2, round(y + 10 + r * 2) + 2, 4, 1); } }
            }
        });

        /* It is having itself for dinner. The less there is left, the quicker it goes round; then it all comes up again. */
        const MEAL = 5.8, LINKS = 20, bodyOf = k => k < 4.6 ? 36 - 19 * smooth(k / 4.6) : 17 + 19 * smooth((k - 4.7) / .9), scale = once(() => [5, 4].map(r => ball(r, SCALE)));
        mini('tail', 28, [{id: 'head', x: 0, y: 36, w: 20, h: 20, weak: true}], {
            w: 90, h: 84, gift: 'echo', signs: {turn: b => [inside(b.t, MEAL, 0, 4.4), b.parts[0].x, b.parts[0].y], burst: b => [until(b.t, MEAL, 4.7), 0, 0]}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .5); out.y = 62; }, start(api) { api.boss.s = {a: DOWN, r: 36}; },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s, p = b.parts[0], k = b.t % MEAL; if (!settled(b)) { s.r = bodyOf(k); s.a += dt * (k < 4.6 ? 42 / s.r : .4); } p.x = cos(s.a) * s.r; p.y = sin(s.a) * s.r; if (settled(b)) return;
                if (k < 4.4 && api.every(k, dt, .3 - api.level * .03)) for (let i = 0; i < 3 + min(2, api.level); i++) { const a = s.a - .8 - i * TAU / (3.8 + min(2, api.level)); api.shoot(cos(a) * s.r, sin(a) * s.r, a, 50); }
                if (k >= 4.7 && k - dt < 4.7) { const n = 12 + api.level * 4; for (let i = 0; i < n; i++) api.shoot(0, 0, (i + .5) / n * TAU, 56, i & 1 ? undefined : BIG); }
            },
            draw(ctx, b, t, calm) {
                if (b.dying) { scatter(ctx, b, SCALE, 46, calm); return; } const {x, y, s} = b, n = round(LINKS * s.r / 36); for (let i = n; i > 0; i--) { const a = s.a - i / (n + 1.2) * (TAU - .5) - .1; put(ctx, scale()[i > n - 4 ? 1 : 0], x + cos(a) * s.r, y + sin(a) * s.r); } const hx = x + cos(s.a) * s.r, hy = y + sin(s.a) * s.r, fx = -sin(s.a), fy = cos(s.a);
                ctx.fillStyle = DARK; ctx.fillRect(round(hx) - 8, round(hy) - 8, 16, 16); ctx.fillStyle = SCALE[1]; ctx.fillRect(round(hx) - 7, round(hy) - 7, 14, 14); ctx.fillStyle = SCALE[2]; ctx.fillRect(round(hx) - 7, round(hy) + 2, 14, 5); ctx.fillStyle = VELVET[2]; ctx.fillRect(round(hx + fx * 7) - 3, round(hy + fy * 7) - 3, 6, 6); eye(ctx, hx - fx * 2, hy - fy * 2, 4, 4, 1, fx, fy, b.hurt > .4 ? '#fff0a0' : WHITE, VELVET[2], DARK, SCALE[2]);
            }
        });
        return B;
    }
    return {parts, bosses};
});

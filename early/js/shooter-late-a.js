/*
 * The sections and the small bosses of the first five later worlds: the zoo, the pool, the kitchen, the gallery and the knitted sky.
 * Built like shooter-w1-long.js; the pictures are put together with shooter-brush.js. More of them: shooter-late-b.js and shooter-late-c.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-long.js'), require('./shooter-w1-long.js'), require('./shooter-brush.js'), require('./shooter-pixels.js')); else root.ShooterLateA = make(root.ShooterLong, root.ShooterW1Long, root.ShooterBrush, root.ShooterPixels);
})(typeof self !== 'undefined' ? self : this, function (Long, first, brush, pixels) {
    'use strict';
    const {OWN} = Long, {sin, cos, abs, floor, round, hypot, min, max, PI, atan2} = Math, TAU = PI * 2, DOWN = PI / 2, {E, B, P, L, O, cut, both} = brush;

    const NAMES = {pelican: 'Takeout', giraffe: 'High Tea', meerkats: 'One Adult', flamingo: 'Slow Leak', bucket: 'Lost and Found', heron: 'Perfect Ten', whisk: 'Well Beaten', lobster: 'Not Tonight', dishes: 'Your Turn', easel: 'In Progress', tube: 'Last Drop', fruit: 'Still Life', mittens: 'Hand in Glove', sheep: 'Wool Gathering', cat: 'Helping'};

    /* Everybody's colors, light to dark; the last one is the line where one piece lies on another. */
    const RAMPS = {
        CREAM: ['#fffaf0', '#f6e2c0', '#d8b088', '#9c6c64', '#4c3044'], RED: ['#ffc8b0', '#f07860', '#c04050', '#781c48', '#340e30'], BLUE: ['#d0f0ff', '#78b4f0', '#4070c0', '#283c80', '#121638'],
        TEAL: ['#d8fff0', '#78dcc4', '#349c9c', '#1c5c74', '#0e2440'], GREEN: ['#f0ffb8', '#a8dc70', '#509c58', '#245c50', '#0e2434'], GOLD: ['#fff8c8', '#ffd46c', '#e09038', '#905028', '#401c24'],
        PINK: ['#fff0f4', '#ffb8cc', '#e87898', '#9c3c70', '#421844'], VIOLET: ['#f0e4ff', '#b89cf0', '#7c5cc0', '#483080', '#1c1040'], STEEL: ['#f4faff', '#c4d0e4', '#8490b4', '#485080', '#1a1c3e'],
        BROWN: ['#ffe4c0', '#d8a070', '#98644c', '#5c3840', '#281828'], INK: ['#8c98cc', '#4c5890', '#303864', '#1e2046', '#0c0c24']
    };

    /* What some of them count for themselves; it starts at nothing in every fight. */
    /* Whoever is not shot at even once, for this many seconds, takes it that nobody is at home, and leaves by the nearer side (bored):
     * upward, one stripe after the other would pass the same spot, and that flickers. Wool, yarn and icing are the other way round (floats).
     * Where a thread holds the ship, somebody who is hardly ever hit does not wait forever either (leaves): the first look comes after that many seconds,
     * the next ones after half as many each, and whoever has lost less than what is fair in that time goes. */
    const BORED = 40;
    const COUNTS = ['turn', 'hand', 'drip', 'petal', 'jet', 'drop', 'z', 'mail', 'hum', 'chew', 'sand', 'wick', 'met', 'bored', 'looks', 'then'];
    function tired(b, leaves) {
        if (b.t < leaves * (1 + b.looks / 2)) return false;
        const was = b.looks++ ? b.then : b.maxHp, fair = b.looks > 1 ? .15 : .3; b.then = b.hp; return was - b.hp < b.maxHp * fair;
    }
    /* From Drift on, whatever they throw in one go comes a second time, a little later and slower. The holes in it stay where they were. */
    function twice(api, wait, slow, step) {
        const b = api.boss, {shoot, level} = api, now = [], again = b.again ||= [];
        while (again.length && again[0].at <= b.t) { const {shots} = again.shift(); if (!b.dying) for (const [x, y, a, speed, more] of shots) shoot(x, y, a, speed * slow, more); }
        if (!level) return step();
        api.shoot = (...shot) => { now.push(shot); return shoot(...shot); };
        try { step(); } finally { api.shoot = shoot; }
        if (now.length > 4) again.push({at: b.t + wait, shots: now});
    }

    /* What the small bosses of all the later worlds are made with. */
    function kit(tools, names) {
        const {put, DARK, WHITE} = tools, B0 = {}, base = first.kit(tools, names, B0), {settled, scatter} = base, pic = brush.pictures(tools);
        return {
            ...base, made: B0, pic, turned: pixels.turned, sized: pixels.sized, fade: pixels.fade,
            fan(api, x, y, a, n, step, speed, more) { for (let i = 0; i < n; i++) api.shoot(x, y, a + (i - (n - 1) / 2) * step, speed, more); },
            ring(api, x, y, n, speed, from = 0, more) { for (let i = 0; i < n; i++) api.shoot(x, y, from + (i + .5) / n * TAU, speed, more); },
            /* Has the clock t, which goes round in `cycle` seconds, just passed `at`? */
            past: (t, dt, cycle, at) => { const k = (t - at) % cycle; return t >= at && k >= 0 && k < dt; },
            /* A pair of open eyes would make them all alike: this is one, looking to `look` (-1 to 1); shut 0 to 1. */
            peep(ctx, x, y, look, shut = 0, r = 3) { x = round(x); y = round(y); ctx.fillStyle = DARK; ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); if (shut > .7) return; ctx.fillStyle = WHITE; const h = max(1, round((r * 2 - 2) * (1 - shut))); ctx.fillRect(x - r + 1, y + r - 1 - h, r * 2 - 2, h); ctx.fillStyle = DARK; ctx.fillRect(x - 1 + round(look * (r - 2)), y + r - 1 - h, 2, min(h, r)); },
            spark(ctx, b, x, y, w = 6) { if (b.hurt > .4) { ctx.fillStyle = WHITE; ctx.fillRect(round(x - w / 2), round(y - 1), w, 3); } },
            /* A boss of this kind: it goes to pieces in its colors when it is beaten, and is drawn by draw(ctx, b, t, calm) before. */
            boss(id, hp, parts, colors, {draw, start, steer, bored = BORED, leaves = 0, floats = false, ...more}) {
                const n = id.charCodeAt(0) + id.length * 5, wait = .28 + n % 5 * .05, slow = .74 + n % 4 * .04;
                base.mini(id, hp, parts, {dies: b => b.bored ? floats ? 4 : 2.4 : 1.4, ...more, start(api) { for (const key of COUNTS) api.boss[key] = 0; api.boss.again = []; start?.(api); }, steer(api, phase, out, dt) { const b = api.boss; twice(api, wait, slow, () => steer(api, phase, out, dt)); if (b.hurt > 0) b.met = 1; if (!settled(b) && (!b.met && b.t > bored || leaves && api.level < 2 && tired(b, leaves))) { b.bored = 1; b.dying = .001; } }, draw(ctx, b, t, calm) { if (b.dying && b.bored) draw(ctx, {...b, hurt: 0, ...(floats ? {y: b.y - (b.y + b.def.h / 2 + 8) * b.dying * b.dying} : {x: b.x + (b.x < 90 ? -b.x - b.def.w / 2 - 8 : 188 - b.x + b.def.w / 2) * b.dying * b.dying})}, b.t, true); else if (b.dying) { if (b.dying < .3) draw(ctx, {...b, hurt: 0}, b.t, true); scatter(ctx, b, colors, 46, calm); } else draw(ctx, b, calm ? 0 : t, calm); }});
            },
            settled, put
        };
    }

    /* Short words for what flies past. row: '0 wing weave 7 .3, 6 rock 4 .5 30-90-150'; enter: 'swoop snake', each from both sides;
       steps: 'rose eight+', a dance each, with a + for two half as big that mirror each other. */
    const APART = .42; // seconds between two in a line: closer, they flicker on every point they pass (a long chain is one body and may be close)
    const words = ({e, w}) => ({
        row: text => text.split(', ').map(line => { const [at, role, ...more] = line.split(' '); if (role === 'rock') return w(+at, role, null, +more[0], +more[1], {xs: more[2].split('-').map(Number)}); return w(+at, role, more[0], +more[1], +more[1] > 12 ? +more[2] : max(APART, +more[2])); }),
        enter: (text, n = 8, gap = .24) => text.split(' ').map(path => e([path, `~${path}`], n, gap, 1.4)),
        steps: (text, every = 6.4, gap = .28) => ({kind: 'dance', waves: text.split(' ').flatMap((step, i) => { const path = step.replace('+', ''), other = path[0] === '~' ? path.slice(1) : `~${path}`; return step.endsWith('+') ? [w(i * every, 'dancer', path, 4, gap), w(i * every, 'dancer', other, 4, gap)] : [w(i * every, 'dancer', path, 8, gap)]; })})
    });

    const parts = tools => { const {row, enter, steps} = words(tools); return {
        /* The Zoo, Closed. */
        'k3a-1': [OWN, {full: 95, hell: ['fan'], dives: 1.1, fire: 0.7, grid: ['.kh..hk.', 'wwwggwww', 'g.gccg.g'], entries: enter('side queue')},
            {mini: 'pelican', rules: {}},
            {full: 95, hell: ['fan'], speed: 58, fire: 0.7, waves: row('0 drifter queue 7 .3, 4 wing cross 7 .26, 7.5 rock 3 .6 50-130-90, 10 splitter ~queue 5 .42, 13.5 heavy slide 2 .9, 16 wing ~cross 8 .24')},
            {save: true, full: 95, hell: ['ring'], dives: 1.2, fire: 0.7, grid: ['.k.hh.k.', 'wwwccwww', '.gg..gg.', 'ss.gg.ss'], entries: enter('queue fall swoop')}],
        'k3a-2': [OWN, {mini: 'giraffe', rules: {}},
            {full: 95, hell: ['fan'], speed: 62, fire: 0.7, waves: row('0 wing queue 6 .42, 3 drifter plunge 5 .42, 6 heavy slide 2 .9, 8 wing ~queue 5 .42, 10 drifter ~plunge 5 .42')}],
        'k3a-3': [OWN, {mini: 'meerkats', rules: {}}, steps('queue eight+ rose')],
        /* The Deep End. */
        'k1a-1': [OWN, {full: 74, hell: ['fan'], dives: 1.1, fire: 0.7, grid: ['.h.kk.h.', 'wwwccwww', 'gg.ss.gg'], entries: enter('coil lengths')},
            {mini: 'flamingo', rules: {}},
            {full: 74, hell: ['ring'], speed: 54, fire: 0.51, waves: row('0 wing lengths 7 .28, 3.5 wing ~lengths 7 .28, 7 heavy weave 2 1, 10 drifter plunge 7 .3, 13.5 splitter cross 5 .42, 17 drifter ~plunge 7 .3, 20.5 heavy ~cross 2 .9, 23 wing lengths 7 .26, 26.5 drifter ~cross 7 .3')},
            {save: true, full: 74, hell: ['fan', 'curtain'], dives: 1.2, fire: 0.7, grid: ['..h..h..', 'kwwccwwk', 'gggssggg', '.g.gg.g.'], entries: enter('lengths swoop coil')}],
        'k1a-2': [OWN, {mini: 'bucket', rules: {}},
            {full: 62, hell: ['flower'], dives: 1.3, fire: 0.5, grid: ['k..hh..k', '.wwccww.', 'gwggggwg', 's.g..g.s'], entries: enter('fall lengths side')},
            {save: true, full: 62, hell: ['curtain'], speed: 58, fire: 0.5, waves: row('0 drifter lengths 7 .3, 4 wing cross 7 .26, 7.5 heavy weave 2 1, 10 wing ~lengths 7 .26, 13 splitter slide 5 .4')}],
        'k1a-3': [OWN, {mini: 'heron', rules: {}}, steps('lengths petals+ ~lengths'), steps('halo eight+ rose')],
        /* The Fever Kitchen. */
        'k2a-1': [OWN, {full: 66, hell: ['ring'], dives: 1.1, fire: 0.7, grid: ['k.hcch.k', 'wwggggww', '.g.ss.g.'], entries: enter('simmer swoop')},
            {mini: 'whisk', rules: {}},
            {full: 66, hell: ['curtain'], speed: 54, fire: 0.7, waves: row('0 drifter stir 7 .3, 4 wing simmer 7 .26, 8 heavy cross 2 .9, 10.5 drifter ~stir 7 .3, 14 splitter weave 5 .42, 17.5 wing ~simmer 7 .26, 21 rock 3 .6 60-120-90, 23.5 drifter simmer 7 .3, 27 splitter ~cross 5 .42')},
            {save: true, full: 66, hell: ['ring', 'fan'], dives: 1.2, fire: 0.7, grid: ['.hk..kh.', 'wwwccwww', 'gg.ss.gg', '.g.gg.g.'], entries: enter('stir side orbit')}],
        'k2a-2': [OWN, {mini: 'lobster', rules: {soup: true}},
            {full: 66, hell: ['ring'], dives: 1.2, fire: 0.5, grid: ['h..kk..h', 'wgwccwgw', '.gg..gg.', '..s..s..'], entries: enter('simmer fall stir')},
            {save: true, full: 66, hell: ['fan'], dives: 1.1, fire: 0.5, grid: ['..kccc..', 'ww.ss.ww', '.ggggg..'], entries: enter('stir arch', 7, .3)}],
        'k2a-3': [OWN, {mini: 'dishes', rules: {}}, steps('stir rose simmer+'), steps('~stir halo eight+')],
        /* Wet Paint. */
        'k3b-1': [OWN, {mini: 'easel', rules: {}},
            {full: 95, hell: ['fan'], speed: 46, fire: 0.8, waves: row('0 wing stroke 7 .28, 4 drifter dab 6 .36, 8 splitter ~stroke 5 .42, 11.5 heavy slide 2 .9, 14 wing ~dab 7 .28, 17 drifter weave 7 .3')},
            {save: true, full: 95, hell: ['flower'], dives: 1.1, fire: 0.7, grid: ['k..hh..k', 'wwgccgww', '.sg..gs.', 'gg.gg.gg'], entries: enter('stroke side swoop')}],
        'k3b-2': [OWN, {mini: 'tube', rules: {}},
            {full: 95, hell: ['ring'], speed: 84, fire: 0.7, rules: {paint: {}}, waves: row('0 wing dab 5 .42, 1.6 drifter ~stroke 4 .42, 3.2 wing ~dab 4 .42')}],
        'k3b-3': [OWN, {mini: 'fruit', rules: {}}, {rules: {paint: {trail: 1}}, ...steps('stroke petals+ dab')}],
        /* Loose Ends. */
        'k1b-1': [{full: 74, fire: 1, grid: ['..khhk..', 'wwwccwww'], entries: [tools.e('garter', 7, .38), tools.e('~garter', 7, .38)]}, {mini: 'mittens', rules: {}},
            {full: 74, hell: ['fan'], speed: 60, fire: 0.5, waves: row('0 wing garter 8 .22, 3.5 drifter purl 22 .16, 8.5 heavy slide 2 .9, 11 splitter ~garter 6 .34, 15 wing ~garter 8 .22, 18.5 drifter ~purl 22 .16, 24 heavy ~cross 2 .8, 26 wing cross 8 .22, 29 wing ~cross 8 .2')}],
        'k1b-2': [OWN, {mini: 'sheep', rules: {}},
            {save: true, speed: 58, fire: 0.5, waves: row('0 wing garter 7 .22, 3.5 drifter purl 22 .15, 8 wing ~garter 7 .22')}],
        'k1b-3': [OWN, {mini: 'cat', rules: {}}, steps('orbit rose+ garter')],
    }; };

    function bosses(tools) {
        const {once, own, put, clamp, smooth, DARK, WHITE} = tools, {CREAM, RED, BLUE, TEAL, GREEN, GOLD, PINK, VIOLET, STEEL, BROWN, INK} = RAMPS;
        const {made, pic, boss, fan, ring, past, peep, spark, line, cord, settled, turned, sized, until, within, due, BIG} = kit(tools, NAMES);

        /* ---------- The Zoo, Closed ---------- */

        /* It delivers. The order is in the bill, and when the bill opens, the order comes out. */
        own('pelican');
        const FEEDS = 4.4, fed = t => { const k = t % FEEDS; return k > 1.3 && k < 3.5; };
        const pelican = once(() => [0, 1].map(o => pic(100, 78,
            [L([4, 24, 2], [2, 33, 1.6]), GOLD], [L([16, 24, 2], [16, 33, 1.6]), GOLD], [P(-6, 35, 3, 31, 5, 35), GOLD], [P(8, 35, 17, 31, 19, 35), GOLD],
            [P(26, 4, 46, 2, 44, 8, 47, 12, 30, 18), INK], [E(14, 10, 24, 16, .2), CREAM], [L([-4, 10, 9], [-11, -4, 6], [-6, -18, 6], [-10, -24, 6]), CREAM, {v: .06}],
            [L([10, 5, 9], [24, 7, 8], [40, 10, 3]), STEEL, {tex: (x, y) => (x + y * .5 + 90) % 7 < 1.2 ? -.4 : 0}],
            ...(o ? [[P(-14, -20, -46, -12, -36, 10, -22, 14, -10, 0), PINK, {tex: (x, y) => abs((x + 60) % 8 - 4) < .6 ? -.18 : 0}], [P(-30, -4, -26, -24, -20, -22, -22, -2), TEAL], [P(-30, -24, -23, -30, -18, -22, -24, -20), TEAL]] : [[L([-14, -18, 5], [-30, -13, 5], [-46, -14, 1.6]), PINK]]),
            [L([-12, -24, 3.4], [-30, o ? -31 : -21, 2.6], [-48, o ? -30 : -17, 1.6]), GOLD],
            [E(-9, -27, 8, 7.4), CREAM, {v: .08}], [P(-18, -30, -16, -37, 0, -37, 1, -30), RED], [B(-19, -30.5, 10, 2.6, 1), RED], [B(-9, -33.5, 7, 3), CREAM])));
        const bag = once(() => pic(26, 26, [B(0, 3, 18, 18, 1), BROWN, {tex: (x, y) => abs(x) < 4 && abs(y - 4) < 1 || abs(x) < 2.6 && abs(y - 7) < 1 ? -.4 : 0}], [B(0, -6, 18, 3), CREAM]));
        boss('pelican', 38, [{id: 'bill', x: -28, y: 0, w: 32, h: 26, weak: true, open: t => fed(t)}, {id: 'body', x: 12, y: 8, w: 48, h: 34}], [...CREAM, ...GOLD, ...PINK], {
            w: 100, h: 78, enter: 1.3, gift: 'prism', signs: {order: b => [within(b.t, FEEDS, 1.5, 3.3), -30, -6]}, move(t, phase, out) { out.x = 98 + 40 * sin(t * .5); out.y = 62 + 5 * sin(t * 1.7); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % FEEDS; if (settled(b) || k < 1.5 || k > 3.3) return; if (api.every(k - 1.5, dt, .58 - api.level * .05)) { const n = 3 + api.level; b.turn = (b.turn || 0) + 1; fan(api, -30, -4, DOWN + .5 * sin(b.turn * 2.1), n, .34, 56, b.turn & 1 ? undefined : {accel: 6}); } },
            draw(ctx, b, t) { const {x, y} = b, o = fed(b.t) ? 1 : 0, flap = sin(t * 5); put(ctx, bag(), x + 16 + 2 * sin(t * 1.7), y + 44 + flap); put(ctx, pelican()[o], x, y + flap); peep(ctx, x - 10, y - 27 + flap, -.8, o ? 0 : .5); spark(ctx, b, x - 30, y); }
        });

        /* All that anybody ever sees of it comes in from above, with a cup. */
        own('giraffe');
        const SWING = 3.3, taps = b => until(b.t, SWING, SWING / 2);
        const giraffe = once(() => [1, -1].map(s => pic(64, 50,
            [L([s * 12, -16, 1.6], [s * 13, -22, 1.4], [s * 13, -23, 2.4]), BROWN], [L([s * 18, -14, 1.6], [s * 21, -20, 1.4], [s * 21, -21, 2.4]), BROWN], [P(s * 20, -12, s * 31, -17, s * 28, -7, s * 20, -6), GOLD],
            [L([s * 14, -8, 9], [s * -4, 2, 6.4], [s * -16, 7, 6.6]), GOLD, {tex: (x, y) => x * s > 2 && hypot((x * s - 8), y + 12) < 4 ? -.4 : x * s > 12 && y > -6 && hypot(x * s - 16, y + 3) < 3.4 ? -.4 : 0}],
            [L([s * -13, 9, 6], [s * -19, 10, 5]), CREAM], [E(s * -21, 6.6, 1.2, 1.2), BROWN], [L([s * -22, 13, .8], [s * -14, 14, .8]), BROWN],
            [B(s * -23, 21, 12, 1.6, .8), STEEL], [P(-23 * s - 4.5, 13, -23 * s + 4.5, 13, -23 * s + 3, 20, -23 * s - 3, 20), PINK], [O(s * -29, 16, 2.2, 1.4), PINK])));
        const patch = once(() => [0, 1].map(k => pic(20, 14, [B(0, 0, 17 - k, 14, 3), GOLD, {tex: (x, y) => hypot(x - 3, y - 1) < 4.2 || k && hypot(x + 6, y + 4) < 2.6 ? -.42 : 0}])));
        boss('giraffe', 81, [{id: 'head', x: 0, y: 0, w: 46, h: 28, weak: true}], [...GOLD, ...BROWN], {
            w: 60, h: 46, bored: 20, gift: 'halo', signs: {sip: b => [taps(b), b.s ? b.s.side * 22 : 0, 16], lumps: (b, level) => level ? [until(b.t, SWING, .1), 0, 14] : null}, start(api) { api.boss.s = {side: -1}; },
            move(t, phase, out) { const a = .62 * sin(t * PI / SWING); out.x = 90 + 108 * sin(a); out.y = -10 + 112 * cos(a); },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.s; s.side = cos(b.t * PI / SWING) >= 0 ? 1 : -1; if (settled(b)) return;
                if (past(b.t, dt, SWING, SWING / 2)) { const from = -s.side; for (let row = 0; row < 2; row++) fan(api, from * -22, 16, DOWN + from * .42, 4 + api.level - row, .26, 58 - row * 12); } // the tea goes on where the cup stops
                if (api.level && (past(b.t, dt, SWING, .1) || past(b.t, dt, SWING, .35))) fan(api, 0, 14, DOWN, 2 + min(1, api.level - 1), .9, 46);
            },
            draw(ctx, b, t) { const {x, y} = b, s = b.s ? b.s.side : 1, face = s > 0 ? 1 : 0, back = face ? -1 : 1; for (let i = 0; i < 11; i++) { const k = i / 10, nx = 90 + (x + back * 13 - 90) * k + sin(k * PI) * back * 9, ny = -8 + (y - 12 + 8) * k; put(ctx, patch()[i & 1], nx, ny); } put(ctx, giraffe()[face], x, y); peep(ctx, x + back * 7, y - 9, -back, t % 4 > 3.8 ? 1 : .3); spark(ctx, b, x, y); }
        });

        /* One ticket, three visitors. Only the one who looks out can be told off. */
        own('meerkats');
        const LOOKS = 2.5, OUT = [[0, -39], [-17, -6], [18, 20]], who = b => floor(b.t / LOOKS) * 2 % 3;
        const coat = once(() => pic(64, 100, [B(-9, 45, 12, 6, 2), BROWN], [B(10, 45, 12, 6, 2), BROWN], [P(-13, -28, 13, -28, 21, 0, 26, 43, -24, 43, -20, 0), VIOLET, {tex: (x, y) => abs(x - 2 - y * .05) < .8 ? -.4 : (x + y * .15 + 90) % 11 < 1 ? -.13 : 0}],
            [P(-13, -29, 0, -27, -3, -8, -10, -14), VIOLET, {v: .12}], [P(13, -29, 1, -27, 6, -8, 12, -14), VIOLET, {v: .12}], [L([-15, -20, 5], [-25, 0, 5], [-22, 16, 4.6]), VIOLET], [L([15, -20, 5], [26, -2, 5], [24, 12, 4.6]), VIOLET], [B(10, 24, 12, 3), VIOLET, {v: -.2}], [E(5, 0, 1.6), GOLD], [E(6, 12, 1.6), GOLD], [E(6, 36, 1.6), GOLD]));
        const kat = once(() => [0, 1].map(hat => pic(34, 34, [E(-7, -4, 3, 3), BROWN], [E(8, -4, 3, 3), BROWN], [P(-8, -8, 8, -8, 9, 2, 3, 12, -3, 12, -9, 2), CREAM], [E(-4, -1, 3.4, 4.4, .3), BROWN], [E(4, -1, 3.4, 4.4, -.3), BROWN], [E(0, 8, 2, 1.6), INK], ...(hat ? [[B(0, -9, 25, 3, 1.5), INK, {v: .1}], [P(-8, -10, -7, -16, 7, -16, 8, -10), INK, {v: .1}], [B(0, -11, 16, 2), RED], [L([-7, 10, .6], [-3, 9, 1.4], [0, 10, 1], [3, 9, 1.4], [7, 10, .6]), BROWN]] : []))));
        boss('meerkats', 35, OUT.map(([x, y], i) => ({id: `kat${i}`, x, y, w: 22, h: 22, weak: true, open: (t, a, b) => who(b) === i && t % LOOKS > .35 && t % LOOKS < 2.3})), [...VIOLET, ...BROWN, ...CREAM], {
            w: 64, h: 108, bored: 20, gift: 'echo', signs: {peek: b => { const k = b.t % LOOKS, next = k > 1.4 ? (who(b) + 2) % 3 : who(b); return [until(b.t, LOOKS, .8), ...OUT[next]]; }}, move(t, phase, out) { out.x = 90 + 46 * sin(t * .42); out.y = 78 + 2 * abs(sin(t * 3)); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % LOOKS, [x, y] = OUT[who(b)]; if (settled(b) || b.t < LOOKS || k < .8 || k > 1.9) return; if (api.every(k - .8, dt, .42 - api.level * .04)) fan(api, x, y + 6, api.aim(x, y + 6), 2 + api.level + (floor((k - .8) / .4) & 1), .3, 58); },
            draw(ctx, b, t) {
                const {x, y} = b, k = b.t % LOOKS, now = who(b), up = clamp(min(k / .35, (2.5 - k) / .2)); put(ctx, coat(), x + round(sin(t * 3)), y + 4);
                for (let i = 0; i < 3; i++) { const [px, py] = OUT[i], on = i === now ? up : 0; if (i) { ctx.fillStyle = DARK; ctx.fillRect(round(x + px) - 9, round(y + py) - 2, 18, 12); if (on < .3) { ctx.fillStyle = WHITE; for (const e of [-4, 3]) ctx.fillRect(round(x + px) + e, round(y + py) + 3, 2, 1); continue; } } put(ctx, kat()[i ? 0 : 1], x + px, y + py + (i ? round((1 - on) * 6) : round((1 - on) * 5))); if (on > .5) for (const e of [-4, 4]) { ctx.fillStyle = WHITE; ctx.fillRect(round(x + px + e) - 1, round(y + py) - 2, 2, 2); } }
                spark(ctx, b, x + OUT[now][0], y + OUT[now][1] + 8);
            }
        });

        /* ---------- The Deep End ---------- */

        /* A swimming ring with a neck. It has been mended once, and when it lets go, it goes everywhere. */
        own('flamingo');
        const LEAKS = 5.6, goes = t => { const k = t % LEAKS; return k > 3.4 && k < 5.1; };
        const float = once(() => pic(84, 74, [cut(E(6, 18, 34, 15), E(6, 14, 17, 5)), PINK, {tex: (x, y) => abs((atan2(y - 15, (x - 6) * .5) + 9) % .8 - .4) < .05 ? -.25 : 0}], [P(34, 10, 41, 1, 40, 16), PINK], [B(22, 24, 10, 8, 2, .2), CREAM, {tex: (x, y) => abs(abs(x - 22) - 4) < .6 && round(y) % 3 ? -.4 : 0}],
            [L([-20, 14, 7], [-26, -2, 6], [-18, -14, 5.6], [-14, -22, 5]), PINK], [E(-18, -26, 8.4, 7.4), PINK, {v: .06}], [L([-25, -26, 4], [-32, -24, 3.4], [-34, -19, 2.4]), CREAM], [L([-33, -21, 2.6], [-34, -16, 1.6]), INK], [B(-15, -33, 14, 4, 2, .2), BLUE, {tex: (x) => (x + 40) % 5 < 2 ? .3 : 0}], [E(40, 20, 3, 3), GOLD]));
        boss('flamingo', 71, [{id: 'valve', x: 12, y: 14, w: 60, h: 28, weak: true, open: t => !goes(t)}, {id: 'neck', x: -20, y: -16, w: 24, h: 34}], [...PINK, ...CREAM], {
            w: 84, h: 74, gift: 'bloom', signs: {puff: b => [within(b.t, LEAKS, .6, 2.6), -34, -14], leak: b => [within(b.t, LEAKS, 3.5, 5), 40, 20]}, move(t, phase, out) { const k = t % LEAKS, g = k > 3.4 && k < 5.1 ? smooth((k - 3.4) / 1.7) : k >= 5.1 ? 1 : 0; out.x = 90 + 34 * sin(t * .5) * (1 - sin(g * PI)) + 10 * sin(g * TAU); out.y = 68 + 6 * sin(t * 1.4) - 6 * (1 - cos(g * TAU)); /* one loop: it does not pass the same place twice in a hurry */ },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % LEAKS; if (settled(b)) return; if (goes(b.t)) { if (api.every(k, dt, .16)) for (let i = 0; i < 1 + (api.level > 1); i++) api.shoot(38, 20, b.t * 4.4 + i * PI, 46); } else if (k > .6 && k < 2.7 && api.every(k - .6, dt, .66 - api.level * .06)) fan(api, -34, -12, api.aim(-34, -12), 3 + api.level, .3, 54); },
            draw(ctx, b, t) { const {x, y} = b, g = goes(b.t), k = b.t % LEAKS; if (g) turned(ctx, float(), x, y, -TAU / 16); else { put(ctx, float(), x, y + round(sin(t * 1.4))); peep(ctx, x - 20, y - 26 + round(sin(t * 1.4)), -.6, .35); } if (g) { ctx.fillStyle = WHITE; for (let i = 0; i < 6; i++) ctx.fillRect(round(x + 40 + i * 4 + sin(t * 11 + i) * 2), round(y + 20 + sin(i * 2 + t * 20) * 4), 2, 2); } spark(ctx, b, x + 12, y + 20); }
        });

        /* The box for lost things has been moved into. It throws out what does not fit. */
        own('bucket');
        const TURNS = 5.4, hides = t => { const k = t % TURNS; return k > 3.7; };
        const LOST = ['#...###.###.###', '#...#.#.#....#.', '#...#.#.###..#.', '#...#.#...#..#.', '###.###.###..#.'];
        const pail = once(() => pic(70, 54, [O(0, -14, 26, 2), STEEL], [P(-20, -22, 20, -22, 28, 18, -28, 18), STEEL, {tex: (x, y) => y > -13 && y < -9 || y > 8 && y < 11 ? .24 : (x + 40) % 13 < 1 ? -.14 : 0}], [B(0, 18, 60, 5, 2), STEEL, {v: .1}], [B(0, -1, 36, 13, 1, -.06), CREAM, {tex: (x, y) => LOST[floor((y + 6 + x * .06) / 2)]?.[floor((x + 15) / 2)] === '#' ? RED[2] : 0}]));
        const claw = once(() => [-1, 1].map(s => pic(34, 30, [L([s * -13, 6, 3], [s * -4, 1, 3.4]), RED], [cut(E(s * 5, -1, 10, 8), P(s * 6, -4, s * 18, -7, s * 18, 1)), RED])));
        const face = once(() => pic(50, 24, [L([-20, 0, 2.4], [-23, 10, 1.4]), RED], [L([20, 0, 2.4], [23, 10, 1.4]), RED], [L([-14, 2, 2.4], [-15, 11, 1.4]), RED], [L([14, 2, 2.4], [15, 11, 1.4]), RED], [E(0, -2, 17, 9), RED], [L([-5, 3, 1.4], [-6, 8, 1]), CREAM], [L([0, 4, 1.4], [0, 9, 1]), CREAM], [L([5, 3, 1.4], [6, 8, 1]), CREAM]));
        boss('bucket', 56, [{id: 'face', x: 0, y: 24, w: 40, h: 20, weak: true, open: t => !hides(t)}, {id: 'pail', x: 0, y: -4, w: 54, h: 34}], [...STEEL, ...RED], {
            w: 88, h: 74, enter: 1.2, gift: 'halo', signs: {fling: b => [within(b.t, TURNS, 1.4, 3.5), floor(b.t / .7) & 1 ? 38 : -38, 16], rattle: b => [until(b.t, TURNS, 4.7), 0, 14]}, move(t, phase, out) { const k = t % TURNS; out.x = 90 + 44 * sin(floor(t / TURNS) * TURNS * .45 + min(k, 3.7) * .45); out.y = 66 + (k > 3.7 ? 2 * sin(k * 11) * (k < 4.7 ? 1 : 0) : 3 * abs(sin(t * 4))); },
            steer(api, phase, out, dt) {
                const b = api.boss, k = b.t % TURNS; if (settled(b)) return; if (k > 1.4 && k < 3.5 && api.every(k - 1.4, dt, .66 - api.level * .08)) { b.hand = -(b.hand || 1); const x = b.hand * 38; api.shoot(x, 14, api.aim(x, 14), 62, BIG); fan(api, x, 14, DOWN - b.hand * .3, 2 + api.level, .42, 48); }
                if (past(b.t, dt, TURNS, 4.7)) ring(api, 0, 16, 12 + api.level * 4, 50);
            },
            draw(ctx, b, t) {
                const {x, y} = b, hid = hides(b.t), hand = b.hand || 1; if (!hid) { put(ctx, face(), x, y + 25); for (const s of [-1, 1]) { cord(ctx, x + s * 5, y + 20, x + s * 9, y + 14, 1, RED[1]); const up = s === hand ? -4 : 2; put(ctx, claw()[s < 0 ? 0 : 1], x + s * 38, y + 14 + up + round(2 * sin(t * 4 + s))); } }
                put(ctx, pail(), x, y - 4 + (hid ? 10 : 0)); if (!hid) for (const s of [-1, 1]) peep(ctx, x + s * 11, y + 20, clamp(((b.ship || 90) - x) / 60, -1, 1), 0, 3); spark(ctx, b, x, y + 27);
            }
        });

        /* It gives marks, and as many shots. Nobody has ever had a ten; that would be ten. */
        own('heron');
        const MARK = 3, MARKS = [6, 3, 8, 5, 7, 4], marked = b => MARKS[floor(b.t / MARK) % MARKS.length], DIGIT = {3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111']};
        const heron = once(() => pic(72, 116, ...[-1, 1].map(s => [L([s * 13, 0, 1.6], [s * 22, 56, 1.8]), CREAM]), ...[8, 22, 36, 50].map(y => [B(0, y, 30 + y * .22, 2.6), CREAM]), [B(0, -2, 34, 4, 1), CREAM], [B(15, -16, 3, 26, 1), CREAM],
            [L([-6, -4, 1.2], [-14, -3, 1.2], [-15, 16, 1.2]), GOLD], [L([-1, -4, 1.2], [-9, -2, 1.2], [-9, 18, 1.2]), GOLD], [P(4, -20, 22, 0, 6, -4), INK], [E(2, -14, 11, 11, .5), STEEL], [L([-3, -20, 4.6], [-9, -30, 3.4], [-2, -39, 3.2], [-6, -47, 3.4]), STEEL, {v: .14}],
            [L([-6, -49, 5.4], [-8, -49, 5]), STEEL, {v: .2}], [P(-3, -54, 14, -50, -2, -48), INK], [P(-12, -52, -34, -44, -12, -46), GOLD], [O(-9, -49, 3.6, 1.4), INK], [B(-8, -56, 14, 3.4, 1, .1), RED], [L([4, -14, 4], [-10, -10, 3.4], [-20, -14, 3]), STEEL]));
        const card = once(() => pic(30, 34, [B(0, 0, 25, 28, 2), CREAM, {v: .16, tex: (x, y) => abs(abs(x) - 10.5) < .6 && abs(y) < 12 || abs(abs(y) - 11.5) < .6 && abs(x) < 11 ? RED[1] : 0}]));
        boss('heron', 84, [{id: 'card', x: -26, y: 6, w: 28, h: 30, weak: true, open: t => t % MARK > .3 && t % MARK < 2.6}, {id: 'chair', x: 4, y: 0, w: 28, h: 60}], [...STEEL, ...CREAM, ...RED], {
            w: 76, h: 118, gift: 'slow', signs: {mark: b => [until(b.t, MARK, 1.2), -26, 8], again: (b, level) => level ? [until(b.t, MARK, 2.2), -26, 8] : null}, move(t, phase, out) { out.x = 104 + 38 * sin(t * .45); out.y = 78; },
            steer(api, phase, out, dt) { const b = api.boss, n = marked(b); if (settled(b)) return; for (const [at, on] of [[1.2, 1], [1.5, api.level > 1], [2.2, api.level]]) if (on && past(b.t, dt, MARK, at)) fan(api, -26, 12, api.aim(-26, 12), at === 1.5 ? n - 1 : n, 1.9 / n, 60); },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % MARK, up = smooth(min(k / .3, (MARK - k) / .3)), n = marked(b), cy = round(y + 6 + (1 - up) * 26); put(ctx, heron(), x, y); peep(ctx, x - 9, y - 49, -.7, .3, 3); cord(ctx, x - 24, y - 12, x - 26, cy - 14, 1, BROWN[1]); put(ctx, card(), x - 26, cy); ctx.fillStyle = INK[3]; DIGIT[n].forEach((row, j) => [...row].forEach((c, i) => { if (c === '1') ctx.fillRect(round(x) - 32 + i * 4, cy - 9 + j * 4, 4, 4); })); spark(ctx, b, x - 26, cy - 12, 14); }
        });

        /* ---------- The Fever Kitchen ---------- */

        /* An egg beater on its way across the batter. Left and right it stirs against itself. */
        own('whisk');
        const BEAT = 4.6, beats = t => t % BEAT > .8 && t % BEAT < 3.6;
        const beater = once(() => pic(72, 64, [L([18, -14, 2], [31, -20, 2], [30, -29, 2]), STEEL], [E(29, -29, 5, 4), RED], [L([-2, -30, 3], [-4, -21, 3], [0, -14, 2]), STEEL], [L([-20, -29, 3.6], [-10, -31, 4], [8, -30, 3.6]), RED], [E(0, 0, 21, 19), STEEL, {tex: (x, y) => { const r = hypot(x / 21, y / 19), a = atan2(y, x); return r > .82 ? sin(a * 18) > 0 ? -.3 : .1 : r > .38 && r < .7 && abs(sin(a * 2.5)) > .45 ? '#1a1c3e' : r < .16 ? RED[1] : 0; }}], [B(0, 24, 46, 7, 3), STEEL], [B(-15, 29, 6, 7), STEEL], [B(15, 29, 6, 7), STEEL]));
        const whisk = once(() => [0, 1, 2, 3].map(f => pic(28, 44, ...[0, 1, 2].map(i => [cut(E(0, 2, 2 + abs(sin((f / 4 + i / 3) * PI)) * 10, 18), E(0, 2, .6 + abs(sin((f / 4 + i / 3) * PI)) * 10 - 1, 16.4)), i & 1 ? STEEL : CREAM, {flat: true}]), [B(0, -18, 5, 7), STEEL], [E(0, 16, 9, 4), CREAM, {v: .2}])));
        boss('whisk', 87, [{id: 'gear', x: 0, y: -8, w: 44, h: 38, weak: true}], [...STEEL, ...CREAM, ...RED], {
            w: 76, h: 104, gift: 'prism', signs: {stir: b => [within(b.t, BEAT, .8, 3.5), -15, 44, 15, 44], froth: b => [until(b.t, BEAT, 4.2), 0, 30]}, move(t, phase, out) { out.x = 90 + 44 * sin(t * .55); out.y = 76 + 4 * abs(sin(t * 2.2)); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % BEAT; if (settled(b)) return; if (beats(b.t) && api.every(k - .8, dt, .3 - api.level * .035)) for (const s of [-1, 1]) for (let i = 0; i < 1 + (api.level > 1); i++) api.shoot(s * 15, 42, s * (k * 2.4) + (s < 0 ? PI : 0) + i * PI, 46); if (past(b.t, dt, BEAT, 4.2)) fan(api, 0, 30, DOWN, 5 + api.level * 2, .24, 40, {accel: 14}); },
            draw(ctx, b, t) { const {x, y} = b, f = beats(b.t) ? floor(b.t * 8) & 3 : 0; put(ctx, whisk()[f], x - 15, y + 36); put(ctx, whisk()[3 - f], x + 15, y + 36); put(ctx, beater(), x, y - 8); spark(ctx, b, x, y - 8); }
        });

        /* It has heard what is for dinner and has taken the gravy boat. It leans out to row. */
        own('lobster');
        const STROKE = 2.6, side = b => floor(b.t / STROKE) & 1 ? 1 : -1;
        const gravy = once(() => pic(110, 46, [O(43, -8, 9, 4), BLUE], [P(-50, -16, -38, -10, 34, -10, 42, -14, 36, 6, 22, 14, -22, 14, -36, 4), CREAM, {v: .06, tex: (x, y) => y > -7 && y < -4 ? BLUE[1] : hypot(x + 6, y - 3) < 5 && hypot(x + 6, y - 3) > 3 || abs(x + 6) < .8 && abs(y - 3) < 7 ? BLUE[1] : 0}], [P(-14, 13, 14, 13, 20, 20, -20, 20), CREAM]));
        const lobster = once(() => [1, -1].map(s => pic(64, 66, [L([s * -6, -20, .8], [s * -18, -30, .8], [s * -28, -28, .8]), RED], [L([s * 4, -20, .8], [s * 12, -31, .8], [s * 24, -30, .8]), RED], [L([0, 26, 8], [s * 2, 10, 8.6], [s * 6, -6, 8]), RED, {tex: (x, y) => (y + 60) % 7 < 1.2 ? -.3 : 0}], [E(s * 8, -14, 9, 8), RED, {v: .05}],
            [L([s * 4, 2, 3], [s * -8, 6, 2.6], [s * -14, 2, 2.6]), RED], [cut(E(s * -19, -3, 9, 7), P(s * -20, -5, s * -30, -9, s * -30, 0)), RED], [B(s * -20, -2, 4, 14, 1), GOLD], [L([s * 12, 2, 3], [s * 20, 8, 2.6]), RED], [cut(E(s * 24, 4, 7, 8), P(s * 24, 6, s * 20, 14, s * 29, 14)), RED], [B(s * 24, 3, 14, 4, 1), GOLD])));
        const spoon = once(() => pic(16, 58, [B(0, -8, 3.4, 40, 1), BROWN], [E(0, 20, 6, 8), BROWN]));
        boss('lobster', 59, [{id: 'left', x: -40, y: 6, w: 28, h: 30, weak: true, open: (t, a, b) => side(b) < 0}, {id: 'right', x: 40, y: 6, w: 28, h: 30, weak: true, open: (t, a, b) => side(b) > 0}, {id: 'boat', x: 0, y: 26, w: 50, h: 22}], [...RED, ...CREAM, ...BLUE], {
            w: 110, h: 84, gift: 'echo', signs: {stroke: b => [until(b.t, STROKE, 1), side(b) * (b.t % STROKE > 1 ? -46 : 46), 34], splash: (b, level) => level ? [until(b.t, STROKE, 2), side(b) * 46, 34] : null}, move(t, phase, out) { out.x = 90 + 26 * sin(t * .6); out.y = 62 + 3 * sin(t * 2.4); },
            steer(api, phase, out, dt) { const b = api.boss, s = side(b); if (settled(b)) return; if (past(b.t, dt, STROKE, 1)) for (let i = 0; i < 6 + api.level * 2; i++) api.shoot(s * (46 - i * 4), 34 + abs(i - 3) * 1.5, DOWN - s * (.5 - i * .2), 60 - i * 3); if (api.level && past(b.t, dt, STROKE, 2)) fan(api, s * 46, 34, api.aim(s * 46, 34), 1 + api.level, .24, 70); },
            draw(ctx, b, t) { const {x, y} = b, s = side(b), k = b.t % STROKE, lean = smooth(min(k / .4, (STROKE - k) / .3)), lx = x + s * (12 + 26 * lean), row = sin(clamp((k - .5) / 1) * TAU); turned(ctx, spoon(), lx + s * 6, y + 14, s * (-.5 + row * .5)); put(ctx, lobster()[s > 0 ? 0 : 1], lx, y - 4 + round(lean * 5)); for (const e of [2, 11]) peep(ctx, lx + s * e, y - 20 + round(lean * 5), clamp(((b.ship || 90) - x) / 60, -1, 1), 0, 3); put(ctx, gravy(), x, y + 24); spark(ctx, b, x + s * 40, y + 6); }
        });

        /* Somebody has put one more on top. The one that is still dirty is the one to hit. */
        own('dishes');
        const PILE = 7, TOP = 2.8, dirty = b => [3, 1, 5, 2, 4, 0][floor(b.t / TOP) % 6], lean = (t, i) => 13 * sin(t * 1.1 - i * .34) * (i / PILE + .25);
        const plates = once(() => [CREAM, BLUE, TEAL, PINK].map((c, n) => pic(72, 16, [P(-29 + n * 2, -5, 29 - n * 2, -5, 15, 5, -15, 5), c, {v: .08, tex: (x, y) => y > -3 && y < -1 ? -.25 : 0}], [B(0, -5, 60 - n * 4, 3, 1), c, {v: .16}])));
        const sauce = once(() => pic(76, 18, [P(-31, -6, 31, -6, 16, 5, -16, 5), CREAM, {v: .06}], [B(0, -6, 64, 3, 1), CREAM, {v: .12}], [P(-22, -7, 18, -7, 15, -2, 9, 3, 4, -2, -4, 0, -8, 5, -13, -1), RED]));
        const cup = once(() => pic(34, 26, [O(11, 0, 5, 3), GREEN], [P(-11, -8, 11, -8, 7, 8, -7, 8), GREEN], [B(0, 9, 20, 3, 1), CREAM], [L([-4, -8, 1.2], [3, -13, 1]), STEEL]));
        boss('dishes', 24, Array.from({length: 6}, (_, i) => ({id: `plate${i}`, x: 0, y: 34 - i * 12, w: 62, h: 11, weak: true, open: (t, a, b) => dirty(b) === i})), [...CREAM, ...BLUE, ...TEAL, ...PINK], {
            w: 76, h: 100, gift: 'bloom', signs: {slide: b => { const i = dirty(b), s = floor(b.t / TOP) & 1 ? 1 : -1; return b.t % TOP > 1.2 ? [until(b.t, TOP, 1.2)] : [until(b.t, TOP, 1.2), s * 30 + lean(b.t, i), 34 - i * 12]; }, wobble: (b, level) => level ? [until(b.t, TOP, 2.2), 0, 44] : null}, move(t, phase, out) { out.x = 90 + 38 * sin(t * .4); out.y = 72; },
            steer(api, phase, out, dt) {
                const b = api.boss, i = dirty(b), s = floor(b.t / TOP) & 1 ? 1 : -1; for (const p of b.parts) p.x = lean(b.t, +p.id.slice(5)); if (settled(b)) return;
                if (past(b.t, dt, TOP, 1.2)) { const n = 5 + api.level * 2; for (let k = 0; k < n; k++) api.shoot(b.parts[i].x + s * 30, 34 - i * 12, DOWN - s * (k / n * 1.5 - .25), 52, {turn: s * .12}); } if (api.level && past(b.t, dt, TOP, 2.2)) fan(api, 0, 42, DOWN, 2 + api.level * 2, .34, 48);
            },
            draw(ctx, b, t) { const {x, y} = b, d = dirty(b); for (let i = 0; i < 6; i++) { const px = x + lean(b.t, i), py = y + 34 - i * 12; put(ctx, i === d ? sauce() : plates()[i * 3 % 4], px, py); } put(ctx, cup(), x + lean(b.t, 6) + 2, y - 50); spark(ctx, b, x + lean(b.t, d), y + 32 - d * 12, 12); }
        });

        /* ---------- Wet Paint ---------- */

        /* An easel that will not have anybody look yet. When it forgets itself, there is a pear on it. */
        own('easel');
        const SHOW = 5.2, shows = t => t % SHOW > 2.4;
        const easel = once(() => [0, 1, 2].map(f => pic(84, 100, [L([2, -30, 2], [8, 30 + (f === 1 ? -3 : 0), 1.8], [10, 42 + (f === 1 ? -3 : 0), 1.8]), BROWN, {v: -.12}], [L([-6, -40, 2.2], [-26 - f * 2, 44 - (f === 2 ? 3 : 0), 2]), BROWN], [L([6, -40, 2.2], [28 + f * 2, 44, 2]), BROWN], [B(0, -40, 12, 8, 1), BROWN], [B(0, 20, 60, 5, 1), BROWN])));
        const canvases = once(() => [pic(62, 50, [B(0, 0, 56, 44), CREAM, {v: -.18}], [B(0, 0, 4, 42), BROWN], [B(0, 0, 54, 4), BROWN], ...[[-27, 0, 4, 44], [27, 0, 4, 44], [0, -21, 58, 4], [0, 21, 58, 4]].map(([x, y, w, h]) => [B(x, y, w, h), BROWN, {v: .1}])),
            pic(62, 50, [B(0, 0, 56, 44), CREAM, {v: .1}], [B(0, 0, 50, 38), BLUE, {flat: true, v: -.05, tex: (x, y) => y > 8 ? GOLD[2 + (x + 40 + y & 1)] : (x * 2 + y * 3 + 200) % 17 < 3 ? .12 : 0}], [L([0, 7, 9.6], [1, -5, 6], [2, -11, 3.6]), GREEN], [L([2, -14, 1], [4, -18, 1]), BROWN], [P(4, -17, 13, -19, 9, -13), GREEN], [L([-9, 5, .8], [-4, 3, 2], [0, 4.4, 1], [4, 3, 2], [9, 5, .8]), BROWN], [O(4, -2, 3, 1.2), GOLD])]);
        const brush1 = once(() => pic(12, 34, [B(0, 5, 3, 22, 1), BROWN], [B(0, -6, 5, 5), STEEL], [P(-3, -8, 3, -8, 1, -16, -1, -16), RED]));
        boss('easel', 69, [{id: 'canvas', x: 0, y: -8, w: 56, h: 44, weak: true, open: t => shows(t)}], [...BROWN, ...CREAM, ...GREEN], {
            w: 84, h: 100, gift: 'halo', signs: {dab: b => [within(b.t, SHOW, .5, 2), 36, 4], run: b => [within(b.t, SHOW, 2.8, 4.8), -20, 16, 20, 16]}, move(t, phase, out) { out.x = 90 + 40 * sin(t * .5); out.y = 72 + 2 * abs(sin(t * 3)); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % SHOW; if (settled(b)) return; if (k > .5 && k < 2.1 && api.every(k - .5, dt, .5 - api.level * .05)) fan(api, 36, 4, api.aim(36, 4), 2 + api.level, .22, 68); if (k > 2.8 && k < 4.9 && api.every(k - 2.8, dt, .34 - api.level * .04)) { b.drip = (b.drip || 0) + 1; for (let i = 0; i < 2 + (api.level > 1); i++) api.shoot(-24 + (b.drip * 19 + i * 23) % 49, 16, DOWN + .12 * sin(b.drip), 34 + i * 5, {accel: 16}); } },
            draw(ctx, b, t) { const {x, y} = b, k = b.t % SHOW, w = min(1, abs(k - 2.4) / .22, (SHOW - k) / .1 + .2), c = canvases()[shows(b.t) ? 1 : 0], cw = max(4, round(c.width * w)); put(ctx, easel()[floor(t * 3) % 3], x, y); ctx.drawImage(sized(c, cw, c.height), round(x - cw / 2), round(y - 8 - c.height / 2)); if (!shows(b.t)) turned(ctx, brush1(), x + 36, y - 2, .4 + .6 * sin(b.t * 9)); spark(ctx, b, x, y - 24, 12); }
        });

        /* Rolled up from the end, to get the last bit out. The less there is, the shorter it is. */
        own('tube');
        const SQUEEZE = 4.2, spits = t => t % SQUEEZE > 2.3;
        const tube = once(() => [0, 1, 2].map(n => { const top = -44 + n * 15; return pic(56, 112, [P(-15, top + 8, 15, top + 8, 18, 22, 10, 34, -10, 34, -18, 22), STEEL, {tex: (x, y) => y > -6 && y < 16 ? VIOLET[x + y * .3 < -8 ? 0 : x < 6 ? 1 : 2] : y > 22 ? (y + 60) % 3 < 1 ? -.2 : 0 : (y + x * .4 + 90) % 9 < 1 ? -.15 : 0}], [B(0, 5, 22, 11, 1), CREAM, {tex: (x, y) => y > 6 ? VIOLET[2] : abs(x) < 8 && round(y) === 3 ? INK[2] : 0}], ...Array.from({length: n + 1}, (_, i) => [E(-1 + i, top + 8 - i * 3, 17 - i, 5.4), STEEL, {v: .08}]), [B(0, top + 6 - n * 3, 44, 2.6, 1), GOLD], [E(22, top + 6 - n * 3, 4, 5), GOLD], [B(0, 37, 12, 7), GOLD, {tex: x => round(x) % 3 ? 0 : -.25}], [B(0, 43, 7, 6), VIOLET]); }));
        boss('tube', 56, [{id: 'body', x: 0, y: 4, w: 36, h: 66, weak: true, open: t => !spits(t)}], [...STEEL, ...VIOLET, ...GOLD], {
            w: 56, h: 108, bored: 9, gift: 'prism', signs: {squirt: b => [within(b.t, SQUEEZE, 2.4, 3.9), 0, 48], drop: b => [until(b.t, SQUEEZE, 1.2), 0, 48]}, move(t, phase, out) { out.x = 90 + 48 * sin(t * .5); out.y = 74 + (spits(t) ? 3 * sin(t * 11) : 0); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % SQUEEZE; if (settled(b)) return; if (k > 2.4 && k < 4 && api.every(k - 2.4, dt, .12 - api.level * .012)) for (const s of api.level > 1 ? [-1, 1] : [floor(b.t / SQUEEZE) & 1 ? 1 : -1]) api.shoot(0, 48, DOWN + s * .95 * sin((k - 2.4) * 3.9), 74); if (past(b.t, dt, SQUEEZE, 1.2)) { api.shoot(0, 48, DOWN, 40, BIG); fan(api, 0, 48, DOWN, 4 + api.level * 2, .36, 46); } },
            draw(ctx, b, t) { const {x, y} = b, n = b.hp < b.maxHp * .34 ? 2 : b.hp < b.maxHp * .67 ? 1 : 0; put(ctx, tube()[n], x, y); if (!spits(b.t)) { ctx.fillStyle = VIOLET[1]; const d = b.t % SQUEEZE / 1.2; if (d < 1) ctx.fillRect(round(x) - 2, round(y) + 46, 4, 2 + round(d * 5)); } spark(ctx, b, x, y + 16, 14); }
        });

        /* Nobody told the fruit how long it takes. They take turns to stretch their legs. */
        own('fruit');
        const HOPS = 2.4, FRUIT = [[-34, 'pear'], [34, 'plum'], [0, 'pine']], hop = b => floor(b.t / HOPS) % 2, arc = k => sin(clamp((k - .3) / 1.6) * PI);
        const bowl = once(() => pic(96, 44, [P(-42, -14, 42, -14, 26, 6, 8, 10, -8, 10, -26, 6), BLUE, {tex: (x, y) => y > -11 && y < -8 ? .3 : hypot((x + 90) % 20 - 10, y + 1) < 4 && hypot((x + 90) % 20 - 10, y + 1) > 2 ? .34 : 0}], [B(0, -14, 88, 4, 2), BLUE, {v: .12}], [P(-6, 9, 6, 9, 18, 18, -18, 18), BLUE]));
        const pear = once(() => pic(32, 40, [L([0, 8, 11], [0, -5, 6], [1, -9, 4]), GREEN, {tex: (x, y) => x < -4 && y > 0 && (round(x * 3 + y * 5) % 7 === 0) ? -.3 : 0}], [L([1, -13, 1], [4, -18, 1]), BROWN], [L([-5, 12, .8], [0, 14, .8], [5, 12, .8]), GREEN, {v: -.5, flat: true}]));
        const plum = once(() => pic(32, 34, [E(0, 2, 12, 12), VIOLET, {tex: (x, y) => abs(x - 2 - (y - 2) ** 2 * .03) < .8 ? -.3 : 0}], [L([1, -9, 1], [-1, -15, 1]), BROWN], [P(0, -11, 11, -15, 8, -8), GREEN]));
        const pine = once(() => pic(52, 74, ...[[-13, -30, -.7], [13, -30, .7], [-7, -34, -.35], [7, -34, .35], [0, -36, 0]].map(([x, y, a]) => [P(x, y, 5 * cos(a), -14, -5 * cos(a), -14), GREEN]), [E(0, 8, 15, 23), GOLD, {tex: (x, y) => (x + y * .8 + 90) % 8 < 1.3 || (x - y * .8 + 90) % 8 < 1.3 ? -.26 : 0}]), 0);
        const legs = (ctx, x, y, t) => { for (const s of [-1, 1]) cord(ctx, x + s * 4, y, x + s * (5 + 2 * sin(t * 12 + s)), y + 8, 1, CREAM[1]); };
        boss('fruit', 10, [{id: 'pear', x: -46, y: -10, w: 26, h: 34, weak: true, open: (t, a, b) => hop(b) === 0 && arc(t % HOPS) > .25}, {id: 'plum', x: 46, y: -10, w: 26, h: 30, weak: true, open: (t, a, b) => hop(b) === 1 && arc(t % HOPS) > .25}, {id: 'bowl', x: 0, y: 24, w: 60, h: 26}], [...GOLD, ...GREEN, ...VIOLET, ...BLUE], {
            w: 100, h: 92, bored: 20, gift: 'slow', signs: {land: b => [until(b.t, HOPS, 1.9), (hop(b) ? 1 : -1) * (b.t % HOPS > 1.9 ? -44 : 44), 14], pips: (b, level) => level ? [until(b.t, HOPS, 1.1), (hop(b) ? 1 : -1) * (b.t % HOPS > 1.1 ? -52 : 52), -14] : null}, move(t, phase, out) { out.x = 90 + 22 * sin(t * .5); out.y = 72 + 2 * sin(t * 1.9); },
            steer(api, phase, out, dt) {
                const b = api.boss, h = hop(b), s = h ? 1 : -1, k = b.t % HOPS, a = arc(k); b.parts.forEach((p, i) => { if (i < 2) { const on = i === h ? a : 0; p.x = (i ? 1 : -1) * (24 + 28 * on); p.y = -4 - 14 * on + 20 * max(0, (k - 1.5) / .9) * (on > 0 ? 1 : 0); } }); if (settled(b)) return;
                if (past(b.t, dt, HOPS, 1.9)) { const n = 7 + api.level * 3; for (let i = 0; i < n; i++) api.shoot(s * 40, 14, .12 + (i + .5) / n * (PI - .24), 54); } if (api.level && past(b.t, dt, HOPS, 1.1)) fan(api, s * 52, -12, api.aim(s * 52, -12), api.level + 1, .26, 66);
            },
            draw(ctx, b, t) { const {x, y} = b, [p, q] = b.parts, h = hop(b), a = arc(b.t % HOPS); put(ctx, pine(), x + 1, y - 18 + round(sin(t * 2))); if (h === 0 && a > .1) legs(ctx, x + p.x, y + p.y + 17, t); if (h === 1 && a > .1) legs(ctx, x + q.x, y + q.y + 12, t); put(ctx, pear(), x + p.x, y + p.y); put(ctx, plum(), x + q.x, y + q.y); put(ctx, bowl(), x, y + 24); for (const [o, i] of [[p, 0], [q, 1]]) if (h === i && a > .2) { peep(ctx, x + o.x - 4, y + o.y, 0, 0, 2); peep(ctx, x + o.x + 5, y + o.y - 1, 0, 0, 2); } spark(ctx, b, x + b.parts[h].x, y + b.parts[h].y + 8); }
        });

        /* ---------- Loose Ends ---------- */

        /* On a string, so that they are not lost. They would rather clap. */
        own('mittens');
        const CLAP = 3.6, apart = t => { const k = t % CLAP; return k < 1.6 ? 40 + 3 * sin(k * 3.9) : k < 2 ? 40 + 12 * smooth((k - 1.6) / .4) : k < 2.3 ? 52 - 38 * smooth((k - 2) / .3) : 14 + 26 * smooth((k - 2.6) / 1); };
        const mitten = once(() => [-1, 1].map(s => pic(50, 62, [L([s * -12, 2, 5.4], [s * -19, -7, 5]), RED, {tex: (x, y) => (round(x) + round(y)) % 4 === 0 ? -.16 : 0}], [L([0, 8, 14], [0, -10, 13.4]), RED, {tex: (x, y) => { const u = abs(x), v = y + 3; if (abs(v) < 8 && u + abs(v) < 8 && u + abs(v) > 5 || u + abs(v) < 2) return CREAM[0]; return round(y) % 3 === 0 && round(x + 40) % 4 < 2 ? -.18 : 0; }}], [B(0, 23, 30, 11, 3), CREAM, {tex: x => round(x + 40) % 4 === 0 ? -.3 : 0}])));
        boss('mittens', 58, [{id: 'left', x: -40, y: 0, w: 32, h: 44, weak: true, open: t => apart(t) > 24}, {id: 'right', x: 40, y: 0, w: 32, h: 44, weak: true, open: t => apart(t) > 24}], [...RED, ...CREAM], {
            w: 130, h: 64, leaves: 23, gift: 'bloom', signs: {clap: b => [until(b.t, CLAP, 2.3), 0, 6], stitches: b => [within(b.t, CLAP, .5, 1.5), -40, 26, 40, 26]}, move(t, phase, out) { out.x = 90 + 24 * sin(t * .45); out.y = 72 + 6 * sin(t * .9); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % CLAP; b.parts[0].x = -(b.parts[1].x = apart(b.t)); if (settled(b)) return; if (past(b.t, dt, CLAP, 2.3)) { const n = 11 + api.level * 2; for (let r = 0; r < 1 + (api.level > 1); r++) for (let i = 0; i < n; i++) if (abs(i - (n >> 1) - (floor(b.t / CLAP) % 3 - 1) * 3) > 1) api.shoot(0, 6, .1 + (i + r * .5) / (n - 1) * (PI - .2), 62 - r * 14); } if (k > .5 && k < 1.6 && api.every(k - .5, dt, .4 - api.level * .04)) for (const s of [-1, 1]) api.shoot(s * 40, 26, DOWN - s * .22 * (floor(k * 3) % 3), 50); },
            draw(ctx, b, t) { const {x, y} = b, d = apart(b.t); for (let i = 0; i <= 26; i++) { const k = i / 26, px = x + (k * 2 - 1) * d, py = y + 30 + sin(k * PI) * (26 - d * .3); ctx.fillStyle = DARK; ctx.fillRect(round(px) - 1, round(py) - 1, 4, 4); } for (let i = 0; i <= 26; i++) { const k = i / 26; ctx.fillStyle = CREAM[1]; ctx.fillRect(round(x + (k * 2 - 1) * d), round(y + 30 + sin(k * PI) * (26 - d * .3)), 2, 2); } put(ctx, mitten()[1], x - d, y); put(ctx, mitten()[0], x + d, y); spark(ctx, b, x - d, y + 10); spark(ctx, b, x + d, y + 10); }
        });

        /* It is knitting itself a jumper out of itself. In the end there is more jumper than sheep. */
        own('sheep');
        const GRAZE = 4.8, shakes = t => t % GRAZE > 3.1 && t % GRAZE < 4.3;
        const sheep = once(() => [0, 1, 2].map(n => { const k = 1 - n * .16, puff = []; for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; puff.push([E(8 + cos(a) * 24 * k, -4 + sin(a) * 14 * k, 9 * k), CREAM, {soft: true, v: .06}]); } return pic(96, 74, ...[-8, 0, 16, 24].map((x, i) => [L([x, 10, 2.4], [x + (i & 1), 27, 2]), INK]), ...puff, [E(8, -4, 26 * k, 15 * k), CREAM, {soft: true, v: .1, tex: (x, y) => sin(x * .7 + sin(y * .6) * 2) > .82 ? -.3 : 0}], ...(n ? [[B(12, -2, 22 + n * 9, 30 - n * 2, 9), TEAL, {tex: (x, y) => (y + 60) % 8 < 3 ? GOLD[round(x + 60) & 1 ? 1 : 2] : round(x + y + 90) % 4 === 0 ? -.2 : 0}]] : []), [L([-22, -14, 7], [-30, -6, 6.6], [-34, 0, 5]), INK, {v: .08}], [P(-20, -18, -9, -20, -14, -11), INK, {v: .14}], [E(-21, -20, 8, 5), CREAM, {v: .1}], [L([14, -30, 1.2], [38, 2, 1.2]), GOLD], [L([40, -26, 1.2], [18, 6, 1.2]), GOLD], [E(14, -31, 2.4), RED], [E(40, -27, 2.4), RED]); }));
        boss('sheep', 78, [{id: 'wool', x: 8, y: -2, w: 58, h: 34, weak: true, open: t => !shakes(t)}], [...CREAM, ...TEAL, ...INK], {
            floats: true, w: 96, h: 74, enter: 1.1, leaves: 23, gift: 'halo', signs: {baa: b => [until(b.t, GRAZE, 1.4), -36, 4], shake: b => [within(b.t, GRAZE, 3.2, 4.3), 8, 4]}, move(t, phase, out) { out.x = 88 + 42 * sin(t * .42); out.y = 64 + 3 * abs(sin(t * 2)); },
            steer(api, phase, out, dt) { const b = api.boss, k = b.t % GRAZE; if (settled(b)) return; for (const at of [1.4, 1.9, 2.4]) if ((at < 2 || api.level > 1) && past(b.t, dt, GRAZE, at)) fan(api, -36, 4, api.aim(-36, 4), 3 + (api.level > 1), .3, 66); if (k > 3.2 && k < 4.3 && api.every(k - 3.2, dt, .36 - api.level * .04)) ring(api, 8, 0, 6, 52, k * 1.7, {wobble: .5}); },
            draw(ctx, b, t) { const {x, y} = b, n = b.hp < b.maxHp * .34 ? 2 : b.hp < b.maxHp * .67 ? 1 : 0, sh = shakes(b.t) ? round(2 * sin(b.t * 11)) : 0; put(ctx, sheep()[n], x + sh, y); peep(ctx, x - 26 + sh, y - 9, -.6, sh ? 1 : .2, 3); for (let i = 0; i < 12 + n * 7; i++) { ctx.fillStyle = i % 4 < 2 ? TEAL[1] : GOLD[1]; ctx.fillRect(round(x + 34 + sin(i * .5 + t * 2) * i * .16), round(y + 4 + i * 2), 6, 2); } spark(ctx, b, x + 8, y - 4, 12); }
        });

        /* It is helping with the wool. The wool will never be the same. */
        own('cat');
        const BAT = 1.7, ballAt = t => { const k = t / BAT; return [38 * sin(k * PI) , 34 + 8 * cos(k * TAU)]; };
        const cat = once(() => [0, 1].map(o => pic(116, 62, [L([44, -4, 4], [53, 6, 3.4], [50, 18, 3], [55, 25, 2.6]), GOLD, {tex: (x, y) => (y + 60) % 8 < 3 ? -.3 : 0}], [L([-14, -4, 13], [14, -2, 14], [34, -4, 11]), GOLD, {tex: (x, y) => y < 4 && (x + 90 + y * .4) % 11 < 3.4 ? -.28 : y > 5 ? .24 : 0}],
            [L([30, 4, 6], [24, 14, 4.6]), GOLD], [E(23, 16, 5, 4), CREAM], [L([o ? -4 : 2, 4, 5], [o ? -8 : 6, 20, 4]), GOLD], [E(o ? -8 : 6, 22, 5, 4.4), CREAM], [P(-46, -16, -42, -29, -34, -20), GOLD], [P(-28, -20, -20, -28, -18, -14), GOLD], [E(-32, -8, 16, 13), GOLD, {tex: (x, y) => y < -12 && abs((x + 32 + 90) % 5 - 2.5) < .8 ? -.32 : 0}], [E(-35, -1, 9, 6), CREAM], [P(-38, -5, -32, -5, -35, -2), PINK], [L([-39, 1, .6], [-35, 0, .6], [-31, 1, .6]), BROWN])));
        const shelf = once(() => pic(140, 12, [B(0, -1, 134, 7, 1), BROWN, {tex: (x, y) => (x * .3 + y * 2 + 90) % 6 < 1 ? -.14 : 0}]));
        const yarn = once(() => [15, 12, 9].map(r => pic(r * 2 + 4, r * 2 + 4, [E(0, 0, r), PINK, {tex: (x, y) => { const a = x * .8 + y * .5, c = x * .4 - y * .9; return (x > y * .3 ? a + 60 : c + 60) % 4 < 1.2 ? -.28 : 0; }}])));
        boss('cat', 38, [{id: 'ball', x: 0, y: 34, w: 28, h: 26, weak: true}], [...PINK, ...GOLD], {
            floats: true, w: 120, h: 96, leaves: 23, gift: 'prism', signs: {bat: b => { const [x, y] = ballAt(b.t + .5); return [until(b.t, BAT, BAT / 2), x, y]; }}, move(t, phase, out) { out.x = 90 + 14 * sin(t * .5); out.y = 62; },
            steer(api, phase, out, dt) { const b = api.boss, p = b.parts[0], [x, y] = ballAt(b.t); p.x = x; p.y = y; if (settled(b)) return; if (past(b.t, dt, BAT, BAT / 2)) { const s = x > 0 ? -1 : 1, n = 5 + api.level * 2; for (let i = 0; i < n; i++) api.shoot(x, y, DOWN - s * (.7 - i * 1.5 / n), 64 - i * 4, {turn: s * .2}); if (api.level > 1) fan(api, x, y, api.aim(x, y), api.level, .3, 58); } },
            draw(ctx, b, t) { const {x, y} = b, [bx, by] = ballAt(b.t), n = b.hp < b.maxHp * .34 ? 2 : b.hp < b.maxHp * .67 ? 1 : 0; for (let i = 0; i < 40; i++) { const k = i / 39; ctx.fillStyle = PINK[i & 1 ? 1 : 2]; ctx.fillRect(round(x + 60 + (bx - 60) * k + 9 * sin(k * 9 + t)), round(y - 2 + (by + 2) * k + 6 * sin(k * 7)), 2, 2); } put(ctx, shelf(), x, y + 6); put(ctx, cat()[bx < 0 ? 1 : 0], x, y - 10); for (const e of [-39, -27]) peep(ctx, x + e, y - 20, clamp((bx + 30) / 40, -1, 1), 0, 3); put(ctx, yarn()[n], x + bx, y + by); spark(ctx, b, x + bx, y + by); }
        });
        return made;
    }
    return {parts, bosses, kit, words, RAMPS, NAMES};
});

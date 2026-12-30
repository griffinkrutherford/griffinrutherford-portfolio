/*
 * The bosses of the four worlds of shooter-k4-stages.js. As in shooter-deep-bosses.js each has one weakness, and it is the rule of its own world.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-pixels.js')); else root.ShooterK4Bosses = make(root.ShooterPixels);
})(typeof self !== 'undefined' ? self : this, function (pixels) {
    'use strict';

    function bosses({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, limb, lump, DARK}) {
        const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor, round, hypot, max, min, atan2, PI} = Math, BOSSES = {};
        const look = (boss, x, reach = 60) => clamp(((boss.ship || 90) - x) / reach, -1, 1);
        const rest = b => { b.attack.t = min(b.attack.t, .2); };
        const attack = (id, tell, length, step, more) => ({id, tell, length, rest: .9, step, ...more});

        /* ---------- a. The Verger: he was asked to keep the moss out, and he let it in ---------- */
        {
            const CLUMPS = [4, 5, 6, 6], OPEN = 6.5, FACE = -15;
            const MOSS = ['#c8e878', '#7cb848', '#42803a', '#1f5034', '#0e2c26'], STONE = ['#f0e8d8', '#b8b0a8', '#7c7880', '#484858', '#20203a'], ROSE = ['#ffe0d8', '#ff8a90', '#d03c68', '#701c50'], AMBER = ['#fff8d0', '#ffcc58', '#e08030', '#7c3428'], TEAL = ['#e0fff8', '#6ad8d0', '#2888a0', '#1c3c68'], DIM = ['#5c4c6c', '#3c3454', '#241f3c', '#14122a'];
            const PLACE = [[-13, -8], [12, -10], [0, 11], [-14, 9], [14, 8], [0, -17]];
            const grain = (x, y) => sin(x * .9 + sin(y * .7) * 2) * .5 + sin(y * 1.3 - x * .5) * .5;
            /* A robe of moss over an old stone figure: folds, hanging ends, a hem that has rooted. */
            const robe = once(() => paint(104, 66, (x, y) => {
                const ax = abs(x), v = (y + 33) / 66, half = 15 + 33 * Math.pow(v, .6) + 2 * sin(y * .5), hem = 28 + 4 * sin(x * .55) + 2 * sin(x * 1.7); if (ax > half || y > hem) return null;
                const fold = sin(x * .34 + sin(y * .06) * 1.2), light = .34 + ax / 110 - x / 260 + v * .22 - fold * .16 + grain(x, y) * .1; if (ax < 5 && y > -16) return abs(ax - 4.4) < .7 ? AMBER[2] : tone(ROSE, .5 + v * .4 + grain(x, y) * .1, x + 90, y + 90);
                return tone(MOSS, light, x + 90, y + 90);
            }));
            /* The stone hood round the window. */
            const hood = once(() => paint(66, 66, (x, y) => {
                const top = y < 0 ? hypot(x / (31 - max(0, -y - 14) * .55), y / 33) : max(abs(x) / 31, y / 28), r = hypot(x, y - 1); if (top > 1 || r < 23) return null; if (r < 25) return STONE[4];
                const joint = abs(atan2(y, x) * 10 / PI % 1) < .1; return grain(x * .8, y * .8) > .45 && y < 4 ? tone(MOSS, .3 + grain(y, x) * .2, x + 90, y + 90) : joint ? STONE[3] : tone(STONE, .25 + (x + y + 50) / 130, x + 90, y + 90);
            }));
            /* Twelve petals of glass round one eye. */
            const rose = lit => paint(48, 48, (x, y) => {
                const r = hypot(x, y), a = (atan2(y, x) + TAU) / TAU * 12, u = a % 1, n = floor(a); if (r > 23.5) return null; if (r < 9) return lit ? '#fff8e0' : DIM[2];
                if (abs(r - 9.6) < .9 || abs(r - 17) < .7 || r < 17 && min(u, 1 - u) * r * .52 < .7 || r > 17 && abs((a * 2 % 1) - .5) * r * .26 > 2 - .1) return DARK;
                const set = lit ? r < 17 ? [ROSE, AMBER, TEAL][n % 3] : [AMBER, TEAL][floor(a * 2) & 1] : DIM; return tone(set, .12 + abs(u - .5) * .6 + (r - 9) / 40, x + 90, y + 90);
            });
            const roses = once(() => [rose(false), rose(true)]);
            const clumps = once(() => [0, 1, 2].map(k => paint(25, 23, (x, y) => {
                const a = atan2(y, x), r = hypot(x / 12, y / 10.5) + .1 * sin(a * 7 + k * 2) + .05 * sin(a * 13 + k); if (r > .95) return null;
                if (hypot(x - (k - 1) * 5, y + 3 - k * 2) < 1.8) return hypot(x - (k - 1) * 5, y + 3 - k * 2) < .8 ? '#ffd257' : '#fff0f6'; return tone(MOSS, .1 + r * .4 + (y + 11) / 60 + grain(x + k * 9, y) * .16, x + 90, y + 90);
            })));
            /* His hands are garden shears. He has not cut anything for years. */
            const arm = once(() => [0, 1].map(shut => paint(26, 40, (x, y) => {
                if (y < 2) { const c = 3 * sin(y * .12); return abs(x - c) < 7 - (y + 20) * .06 ? tone(MOSS, .35 + abs(x - c + 2) / 16 + grain(x, y) * .12, x + 90, y + 90) : null; }
                const spread = shut ? .06 : .34, d = abs(abs(x) - (y - 3) * spread - 1.4); if (y < 6 && hypot(x, y - 4) < 4) return hypot(x, y - 4) < 1.5 ? DARK : AMBER[1]; return d < 2.6 - (y - 3) * .11 ? d < 1 ? '#f4f8ff' : '#94a4bc' : null;
            })));
            const daisies = once(() => ['#fff2f6', '#ff9ac8', '#a8c8ff', '#ffe27a'].map(c => paint(11, 11, (x, y) => { const r = hypot(x, y), a = atan2(y, x); return r < 1.8 ? '#ffc83c' : r < 3.4 + 1.8 * abs(cos(a * 2.5)) ? c : null; })));

            const psalm = attack('psalm', .9, 4.4, (t, dt, api) => {
                const wait = 1.5 - api.level * .1; if (!api.every(t, dt, wait)) return; // a line, and in every line one word is missing
                const n = floor(t / wait + .5), hole = (n * 3 + api.boss.phase) % 6; for (let i = 0; i < 7; i++) if (i !== hole && i !== hole + 1) api.shoot(-60 + i * 20, 16, DOWN + (i - 3) * .05, 54);
            });
            const censer = attack('censer', .8, 4.6, (t, dt, api) => { if (api.every(t, dt, .3 - api.level * .03)) { const a = 1.15 * sin(t * 2); api.shoot(sin(a) * 44, 4 + cos(a) * 30, DOWN - a * .35, 50); } }, {swings: true});
            const prune = attack('prune', 1, 4.2, (t, dt, api) => { if (api.every(t, dt, 1.3 - api.level * .08)) for (const side of [-1, 1]) for (let i = 0; i < 3; i++) api.shoot(side * 44, 24, api.aim(side * 44, 24) + side * (i * .26 - .1), 58 + i * 5); });
            const strew = attack('strew', .9, 4, (t, dt, api) => { if (api.every(t, dt, 1.25 - api.level * .08)) { const n = floor(t / 1.2 + .5); api.launch('seed', n & 1 ? 30 : -30, 18, DOWN + (n & 1 ? -.2 : .2)); } }, {shows: 'seed', from: [[-30, 18], [30, 18]]});
            const roots = attack('roots', 1, 4.4, (t, dt, api) => { if (api.every(t, dt, 1.45)) { const left = floor(t / 1.45 + .5) & 1, from = left ? -40 : 40; api.launch('thread', from, 30, DOWN, {to: api.boss.x + from * -.1}); } }, {shows: 'thread', from: [[-40, 30], [40, 30]]});
            const parts = [{id: 'window', x: 0, y: FACE, w: 44, h: 42, weak: true}, {id: 'moss', x: 0, y: FACE, w: 46, h: 44}, {id: 'robe', x: 0, y: 24, w: 62, h: 34}];
            BOSSES.verger = {
                id: 'verger', name: 'The Verger', line: 'He was asked to keep the moss out.', w: 104, h: 92, enter: 3, trick: true,
                hints: ['Shots sink into the moss. Something small would like to eat it.', 'The bees eat moss. Brush past an open flower to wake one.', 'Let the shots grow into flowers, then fly through them. When the window is bare, shoot it.'],
                move(t, phase, out) { out.x = 90 + (phase ? 26 : 20) * sin(t * .46); out.y = 62 + 5 * sin(t * .8); },
                phases: [{hp: 48, parts, attacks: [censer, psalm, strew, roots]}, {hp: 58, parts, attacks: [prune, psalm, strew, censer, roots]}],
                start(api) { const b = api.boss; if (!b.phase) b.moss = {left: 0, open: 0, stuck: 0, wind: 0}; b.moss.left = CLUMPS[api.level]; b.moss.open = 0; b.moss.stuck = 0; b.moss.level = api.level; },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.moss; s.wind = max(0, s.wind - dt * 3); if (b.entering) return;
                    if (s.open > 0) { rest(b); s.open -= dt; if (s.open <= 0) { s.left = CLUMPS[api.level]; s.stuck = 0; api.emit('fold', b.x, b.y, 0); } }
                    else s.stuck += dt;
                    /* He does not like anybody up by the altar. */
                    if (api.g.ship.y < 205 && api.every(b.t, dt, 1.5 - api.level * .1)) for (const side of [-1, 1]) api.shoot(side * 44, 24, api.aim(side * 44, 24), 66);
                    b.parts[0].alive = s.open > 0; b.parts[1].alive = s.open <= 0;
                },
                hit(api, part, shot) {
                    if (part.id === 'window') return ''; const b = api.boss, s = b.moss; if (s.open > 0) return 'pass';
                    if (shot.p.look !== 'bee') return 'deflect';
                    s.left--; s.wind = 1; s.stuck = 0; b.hp = max(1, b.hp - 4); api.emit('munch', shot.x, shot.y, api.gain(200));
                    if (s.left <= 0) { s.open = OPEN + (api.level ? 0 : 1.5); b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y + FACE, api.gain(1000), 'moss'); } return 'eaten';
                },
                stuck: b => b.moss.stuck, lure: (b, p) => p.id === 'window' ? 130 : 0,
                draw(ctx, boss, t, calm) {
                    const s = boss.moss, {dying, attack: a} = boss, sway = calm ? 0 : sin(t * 1.4), x = boss.x + (calm ? 0 : round(sin(t * 24) * 2 * s.wind)), y = boss.y, face = y + FACE, open = s.open > 0 || dying > 0, fire = a.state === 'fire', busy = fire || a.state === 'tell';
                    const swing = busy && a.id === 'censer', cut = busy && a.id === 'prune', bite = cut && fire && floor(t * 3) & 1;
                    for (const side of [-1, 1]) { const art = arm()[cut && !bite ? 0 : 1]; pixels.turned(ctx, art, x + side * (41 + sway), y + 14 - (cut ? 5 : 0), side * -(cut ? .3 : .14)); }
                    put(ctx, robe(), x, y + 17); put(ctx, roses()[open ? 1 : 0], x, face + 1); put(ctx, hood(), x, face);
                    eye(ctx, x, face + 1, 8, 7, dying ? 1 - dying : open ? boss.hurt > .5 ? .4 : 1 : .3 + .1 * sway, look(boss, x), .6, '#fffbe8', '#3c9a68', DARK, open ? AMBER[2] : DIM[1]);
                    const all = CLUMPS[s.level || 0], shown = dying ? 0 : open ? 0 : s.left; for (let i = 0; i < shown; i++) { const k = all - 1 - i, [cx, cy] = PLACE[k % 6]; put(ctx, clumps()[k % 3], x + cx + (calm ? 0 : round(.7 * sin(t * 2 + k))), face + cy); }
                    if (open && !dying && s.open < 1.4) for (let i = 0; i < 6; i++) { const [cx, cy] = PLACE[i]; pixels.fade(ctx, clumps()[i % 3], round(x + cx * 1.3) - 13, round(face + cy * 1.3) - 12, 1 - s.open / 1.4); }
                    if (swing) { const an = fire ? 1.15 * sin(a.t * 2) : 0, bx = x + sin(an) * 44, by = y + 4 + cos(an) * 30; for (let k = 1; k < 9; k++) { ctx.fillStyle = k & 1 ? AMBER[1] : AMBER[2]; ctx.fillRect(round(x + (bx - x) * k / 9), round(y - 2 + (by - y + 2) * k / 9), 2, 2); } ctx.fillStyle = DARK; ctx.fillRect(round(bx) - 5, round(by) - 4, 10, 10); ctx.fillStyle = AMBER[1]; ctx.fillRect(round(bx) - 4, round(by) - 3, 8, 8); ctx.fillStyle = AMBER[3]; ctx.fillRect(round(bx) - 4, round(by) + 1, 8, 1); ctx.fillStyle = '#c8f088'; ctx.fillRect(round(bx) - 1, round(by) - 2, 2, 3); }
                    if (telling(boss)) gather(ctx, x, cut ? y + 30 : y + 24, a.p, t, '#c8f088', 24);
                    /* It does not fall over. It flowers. */
                    if (dying) for (let i = 0, n = floor(dying * 46); i < n; i++) { const an = i * 2.4, r = Math.sqrt(i / 46) * 52; put(ctx, daisies()[i % 4], x + cos(an) * r, y + 6 + sin(an) * r * .85); }
                }
            };
        }
        /* ---------- b. The Stationmaster: nobody comes through without a ticket ---------- */
        {
            const HOLES = [2, 3, 3, 4], OPEN = 7, FACE = -8;
            /* The last train is late, and the station has got up to look for it: boots on, roof pulled down like a nightcap, a lamp in one drainpipe
               and somebody's suitcase in the other. The clock is its one eye, and the awning over it keeps falling shut. */
            const WALL = ['#f8ecd0', '#f0dcb4', '#e0c09c', '#a87c74', '#644c64', '#342844'], TILE = ['#ffc49c', '#ec7858', '#b44458', '#743054', '#3c1c40'], TEAL = ['#c8f4dc', '#68c0ac', '#34848c', '#20546c', '#142c44'], LAMP = ['#fffbd0', '#ffd868', '#e89040', '#8c4c40'], BONE = ['#fffdf0', '#f4e8cc', '#d0b898', '#8c7c80'], RED = ['#ffb8a0', '#f0584c', '#b43048', '#682040'];
            const CAP = limb([[-46, -19, 6], [-28, -31, 11], [-4, -36, 14], [18, -36, 12.5], [36, -31, 8.5], [48, -22, 5.5], [54, -11, 3]]), WINDOWS = [[-32, 0, 5, 6], [33, 3, 5, 5]];
            const house = once(() => [0, 1, 2].map(hurt => once(() => paint(132, 100, (x, y) => {
                const r = hypot(x, y + 8), c = CAP(x, y); if (c) { // tiles, laid by several people
                    const row = floor(c.v * 3.2 + 8), at = c.u * 21 + (row & 1) * .5, id = lump(floor(at) * 3 + row * 11, row * 7, 1); if (r < 22) return null; if (hurt && id < [0, .24, .4][hurt] && c.v < .7) return WALL[4]; if (c.v > .74) return at % 1 < .5 ? TEAL[1] : TEAL[0]; // the hem
                    return at % 1 < .14 ? TILE[2] : tone(TILE, .36 + c.nx * .1 + c.ny * .24 + (id - .5) * .2 + (c.v * 3.2 + 8) % 1 * .08, x + 90, y + 90);
                }
                if (x > -31 && x < -22 && y > -52 && y < -34) return y < -48 ? TILE[1] : (y + 90) % 4 < 1 ? TILE[3] : x < -27 ? TILE[1] : TILE[2]; // a chimney
                const left = -39 - y * .08 + 1.3 * sin(y * .35), right = 38 + y * .16 + 1.1 * sin(y * .28 + 2); if (y > 16 && y < 21 && x > left - 5 && x < right + 5) return y < 17.5 ? WALL[0] : floor(x + 90) % 7 < 1 ? WALL[4] : WALL[3]; // the platform
                if (x < left || x > right || y < -24 || y > 17 || r < 21.5) return null;
                if (r < 24.6) return tone(TEAL, .3 + (x + y + 20) / 90, x + 90, y + 90); // its rim, painted
                for (const [wx, wy, w, h] of WINDOWS) { const ax = abs(x - wx), ay = abs(y - wy); if (ax < w && ay < h) return ax < .8 || abs(y - wy + 1) < .8 ? TEAL[2] : '#3c3058'; if (ax < w + 1.6 && ay < h + 1.6) return TEAL[1]; if (y > wy + h && y < wy + h + 5 && ax < w + 3) return y < wy + h + 3 ? ['#ff9ab0', '#7cc060', '#ffe070', '#58a060'][floor(x + 90 + floor(y) * 3) % 4] : TILE[2]; } // flower boxes
                if (hurt && (abs(x + 26 - (y - 12) * .8) < 1.7 && y > 8 && y < 16 || abs(x + 26 + (y - 12) * .8) < 1.7 && y > 8 && y < 16)) return '#ffb890'; if (hurt > 1 && abs(x - 29) < 5 && abs(y + 9) < 2.2) return abs(x - 29) < 1.6 ? '#ffd8b8' : '#ffb890'; // plasters
                const bare = lump(x + 90, y + 90, 8); if (bare < .3 - (y < 6 ? .06 : 0)) return (y + 90) % 4 < 1 || floor(x + 90 + (floor((y + 90) / 4) & 1) * 3) % 6 === 0 ? '#cc9480' : '#dca488'; // where the plaster has come off there are bricks
                return tone(WALL, .1 + (x + 40) / 190 + (y + 24) / 130 + (lump(x + 20, y + 200, 5) - .5) * .12 + (y < -14 ? .2 : 0), x + 90, y + 90);
            }))));
            /* The dial, painted by hand: no two numbers are alike. */
            const clock = once(() => [0, 1, 2].map(hurt => paint(44, 44, (x, y) => {
                const r = hypot(x, y); if (r > 21.6) return null; const an = (atan2(y, x) + TAU) / TAU * 12, n = round(an) % 12, u = abs(an - round(an)) * r * .52, long = [5, 2, 3, 4, 2, 3, 6, 2, 2, 5, 3, 2][n];
                if (hurt && abs(x - 12 + y * .2) < 4 && abs(y + 10) < 2.4) return abs(x - 12 + y * .2) < 1.4 ? '#ffd8b8' : '#ffb890'; if (r > 18.6 - long && r < 18.6 && u < (long > 4 ? 1.6 : .8)) return hurt > 1 && n % 4 === 1 ? BONE[2] : TEAL[n % 3 ? 3 : 2];
                return tone(BONE, .06 + r / 80 + (x + y * 1.4 + 30) / 170 + (lump(x + 50, y + 50, 5) - .5) * .16 + (y < -12 ? .22 : 0), x + 90, y + 90);
            })));
            /* An awning for an eyelid. k: how far it is down. */
            const lids = once(() => Array.from({length: 9}, (_, k) => paint(44, 46, (x, y) => { y += 1; const r = hypot(x, y); if (r > 21.8) return null; const low = -23 + k * 4.6 + x * x * .008, hem = low + 2.6 * abs(cos(x * .52)); if (y > hem) return null; if (hem - y < 1.1) return TEAL[4]; const stripe = floor((x + 60 + (y - low) * x * .012) / 5) & 1; return stripe ? tone(TEAL, .28 + (x + 22) / 90 - (low - y) / 120, x + 90, y + 90) : tone(WALL, .1 + (x + 22) / 110, x + 90, y + 90); }, null)));
            const bar = once(() => paint(106, 9, (x, y) => { const w = 4.3 - (52 - x) * .018; if (abs(y) > w) return null; const at = (x + 60 + y * .7 + 2 * sin(x * .3)) / 9.5; return x > 46 ? TEAL[2] : floor(at) & 1 ? tone(BONE, .5 + (y + 4) / 14, x + 90, y + 90) : tone(RED, .25 + (y + 4) / 14, x + 90, y + 90); }));
            const boot = once(() => [0, 1].map(k => paint(20, 14, (x, y) => k ? (y < -1 ? abs(x + 3) < 4 : x > -8 && x < 5 + (y > 1 ? 2 : 0) && y < 5) ? (floor(y + 20) % 4 < 2 ? RED[0] : BONE[1]) : null : y < 0 ? abs(x + 3) < 4.4 ? y < -5 ? LAMP[0] : LAMP[1] : null : x > -8 && hypot(max(0, x - 3) / 5, (y - 2) / 4) < 1 && y < 6 ? y > 4 ? LAMP[3] : tone(LAMP, .25 + (x + 8) / 34 + y / 16, x + 90, y + 90) : null)));
            const lamp = once(() => [0, 1].map(on => paint(14, 20, (x, y) => y < -6 ? abs(hypot(x, y + 5) - 3.4) < .8 ? TEAL[2] : null : abs(y + 5) < 1.2 || y > 7 && y < 9.5 ? abs(x) < 5.4 ? TEAL[2] : null : abs(x) < 4.6 && y < 8 ? abs(x) > 3.4 ? TEAL[3] : on ? tone(LAMP, hypot(x, y - 2) / 9, x + 90, y + 90) : LAMP[2] : null)));
            const bag = once(() => paint(24, 20, (x, y) => y < -5 ? abs(hypot(x, y + 5) - 3.8) < .8 ? TILE[3] : null : abs(x + .5 * sin(y)) > 11 ? null : hypot(x + 5, y - 1) < 2.8 ? TEAL[0] : abs(x - 4) < 3 && abs(y - 4 + x * .3) < 2 ? RED[1] : abs(abs(x) - 8) < 1 ? LAMP[1] : tone(['#e8a070', '#b46c50', '#784444', '#482c40'], .2 + (x + 11) / 50 + (y + 5) / 26, x + 90, y + 90)));
            const ticket = once(() => paint(44, 15, (x, y) => hypot(abs(x) - 22, y) < 3 ? null : abs(y) > 5.5 ? '#c89050' : tone(['#fff6d8', '#f0d8a0', '#d0a868'], .1 + (x + 22) / 70, x + 90, y + 90)));
            const line = (ctx, x0, y0, x1, y1, w, ink) => { const n = max(abs(x1 - x0), abs(y1 - y0), 1); ctx.fillStyle = ink; for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n - w / 2), round(y0 + (y1 - y0) * i / n - w / 2), w, w); };
            const pipe = (ctx, pts) => { for (const [w, ink, off] of [[7, DARK, 0], [5, TEAL[2], 0], [2, TEAL[1], -1]]) for (let i = 0; i + 1 < pts.length; i++) line(ctx, pts[i][0] + off, pts[i][1] + off, pts[i + 1][0] + off, pts[i + 1][1] + off, w, ink); };

            const whistle = attack('whistle', .9, 4.2, (t, dt, api) => { const wait = 1.35 - api.level * .08; if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5), hole = 2 + (n * 5 + api.boss.phase * 2) % 8; for (let i = 0; i < 13; i++) if (abs(i - hole) > 1) api.shoot(cos(PI * i / 12) * 26, FACE + 8 + sin(PI * i / 12) * 20, PI * i / 12, 54); });
            /* The big hand goes round, and rests at every quarter. */
            const hand = attack('minute hand', 1, 5.2, (t, dt, api) => { const s = api.boss.ticket, part = t % 1.3; s.hand = floor(t / 1.3) * .5 + clamp(part / .75) * .5; if (part < .75 && api.every(t, dt, .15 - api.level * .012)) { const a = .35 + 2.45 * abs((s.hand % 2) - 1); api.shoot(cos(a) * 20, FACE + sin(a) * 20, a, 62); } });
            const luggage = attack('luggage', .9, 4.4, (t, dt, api) => { if (api.every(t, dt, .95 - api.level * .06)) { const n = floor(t / .9 + .5), side = n & 1 ? 1 : -1; api.launch('skip', side * 44, 14, DOWN - side * .8 + .1 * sin(n)); } }, {shows: 'skip', from: [[-44, 14], [44, 14]]});
            const returns = attack('returns', .9, 4.2, (t, dt, api) => { if (api.every(t, dt, .8 - api.level * .05)) { const n = floor(t / .75 + .5); api.launch('twins', (n % 3 - 1) * 34, 20, api.aim((n % 3 - 1) * 34, 20)); } }, {shows: 'twins', from: [[-34, 20], [0, 20], [34, 20]]});
            const parts = [{id: 'clock', x: 0, y: FACE, w: 46, h: 46, weak: true}, {id: 'barrier', x: 0, y: 22, w: 100, h: 14}, {id: 'coat', x: 0, y: 8, w: 92, h: 30}];
            BOSSES.stationmaster = {
                id: 'stationmaster', name: 'The Stationmaster', line: 'Tickets, please. Tickets, please. Tickets.', w: 112, h: 92, enter: 3, trick: true,
                hints: ['The barrier stays shut. He is waiting to see a ticket.', 'A ride on a train punches a hole in your ticket.', 'Fly onto the roofs of trains and ride along. When the ticket is full, the barrier opens: shoot the clock.'],
                move(t, phase, out) { out.x = 90 + (phase ? 24 : 18) * sin(t * .5); out.y = 62 + 4 * sin(t * .9); },
                phases: [{hp: 52, parts, attacks: [whistle, luggage, hand]}, {hp: 62, parts, attacks: [hand, returns, whistle, luggage]}],
                start(api) { const b = api.boss; if (!b.phase) b.ticket = {holes: 0, open: 0, stuck: 0, seen: 0, hand: 0, lift: 0, pop: 0}; const s = b.ticket; s.holes = 0; s.need = HOLES[api.level]; s.open = 0; s.stuck = 0; s.seen = api.g.rides || 0; },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.ticket; s.pop = max(0, s.pop - dt * 2); if (b.entering) { s.seen = api.g.rides; return; }
                    if (api.g.rides > s.seen) {
                        s.seen = api.g.rides; s.stuck = 0;
                        if (s.open <= 0) { s.holes++; s.pop = 1; b.hp = max(1, b.hp - 4); api.emit('punch', b.x, b.y + 34); if (s.holes >= s.need) { s.open = OPEN + (api.level ? 0 : 1.5); b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y + 22, api.gain(1000), 'barrier'); } }
                    }
                    if (s.open > 0) { rest(b); s.open -= dt; if (s.open <= 0) { s.holes = 0; s.stuck = 0; api.emit('fold', b.x, b.y, 0); } } else s.stuck += dt;
                    if (s.open <= 0 && api.g.ship.y < 205 && !api.g.riding && api.every(b.t, dt, 1.7 - api.level * .1)) for (const side of [-1, 1]) api.shoot(side * 46, 16, api.aim(side * 46, 16), 64);
                    s.lift = clamp(s.lift + (s.open > 0 ? dt : -dt) * .8); /* slowly: a striped bar that sweeps the clock fast flickers */ b.parts[0].alive = s.open > 0; b.parts[1].alive = b.parts[2].alive = s.open <= 0;
                },
                hit: (api, part) => part.id === 'clock' ? '' : 'deflect',
                stuck: b => b.ticket.stuck, lure: (b, p) => p.id === 'clock' ? 190 : 0,
                draw(ctx, boss, t, calm) {
                    const s = boss.ticket, {dying, attack: a} = boss, x = boss.x, hurt = min(2, boss.phase), fire = a.state === 'fire', tell = telling(boss), blow = a.id === 'whistle' && (tell || fire && a.t % 1.3 < .4), sit = dying ? smooth(min(1, dying * 2.2)) * 9 : 0, y = boss.y, face = y + FACE + sit;
                    /* It cannot stand still. First one boot, then the other, and in between it stands and listens. */
                    const pace = calm ? 0 : t * .9 % 3, foot = pace < 1 ? 0 : pace < 2 ? 1 : 2, lift2 = foot < 2 ? sin(pace % 1 * PI) : 0;
                    for (const i of [0, 1]) { const up = i === foot ? lift2 : 0, hx = x + (i ? 20 : -21), fx = hx + (i ? 6 : -4) + up * (i ? 5 : -5) + (sit ? (i ? 16 : -16) * sit / 22 : 0), fy = y + 45 - up * 9, kx = (hx + fx) / 2 + (i ? 4 : -3) * (1 + up), ky = y + 31 - up * 4; line(ctx, hx, y + 18 + sit, kx, max(ky, y + 18 + sit), 7, DARK); line(ctx, kx, max(ky, y + 18 + sit), fx - 3, fy - 5, 7, DARK); line(ctx, hx, y + 18 + sit, kx, max(ky, y + 18 + sit), 5, TEAL[3]); line(ctx, kx, max(ky, y + 18 + sit), fx - 3, fy - 5, 5, TEAL[2]); put(ctx, boot()[i && hurt > 1 ? 1 : 0], fx, fy); } // one boot is lost in the end, and there is the sock
                    if (dying > .5) { const k = 1 - (dying - .5) * 2, h = house()[2](), l = lids()[8]; pixels.fade(ctx, h, round(x - h.width / 2), round(y + sit - h.height / 2), k); pixels.fade(ctx, l, round(x - l.width / 2), round(face - l.height / 2), k); return; }
                    /* The lamp goes up when something is coming. */
                    const sway = calm ? 0 : sin(t * 1.6) * 2.4, high = tell ? 1 : fire ? .6 : foot === 2 ? .8 : 0, lx = x - 57 + sway * .5, ly = y + 6 - high * 18 + sit; pipe(ctx, [[x - 38, y + 4 + sit], [x - 52, y + 8 - high * 10 + sit], [x - 57, ly - 9]]); put(ctx, lamp()[dying ? 0 : 1], lx, ly + 2);
                    put(ctx, house()[hurt](), x, y + sit);
                    pipe(ctx, [[x + 40, y + 4 + sit], [x + 53, y - 2 + sit], [x + 55, y + 6 + sit]]); put(ctx, bag(), x + 55 - sway * .5, y + 18 + sit - (tell && a.shows ? 4 : 0));
                    ctx.fillStyle = DARK; ctx.fillRect(round(x) + 51, round(y - 9 + sit), 8, 9); ctx.fillStyle = LAMP[dying ? 3 : tell ? 0 : 1]; ctx.fillRect(round(x) + 52, round(y - 8 + sit), 6, 7); ctx.fillStyle = LAMP[2]; ctx.fillRect(round(x) + 52, round(y - 3 + sit), 6, 2); // a bell at the end of its cap
                    WINDOWS.forEach(([wx, wy, w, h], i) => { if (dying || calm ? i : (floor(t * .5) + i) % 3 === 0 && !(tell && a.shows)) return; ctx.fillStyle = LAMP[1]; for (const [qx, qy] of [[-w + 1, -h + 1], [1, -h + 1], [-w + 1, 1], [1, 1]]) ctx.fillRect(round(x + wx + qx), round(y + wy + qy + sit), w - 2, h - 2); });
                    /* Steam from the chimney: it whistles for its train. */
                    for (let i = 0; i < (blow ? 9 : 3); i++) { const k = ((calm ? .3 : t * (blow ? 1.5 : .45)) + i * .37) % 1, big = blow ? 4 : 3; ctx.fillStyle = k < .4 ? '#ffffff' : k < .75 ? '#d0c8d8' : '#8c84a0'; ctx.fillRect(round(x - 27 + sin(k * 5 + i * 2) * (3 + k * 5)), round(y - 54 - k * (blow ? 20 : 13) + sit), max(1, round(big * (1.2 - k * .6))), max(1, round(big * (1 - k * .5)))); }
                    put(ctx, clock()[hurt], x, face);
                    const hx = round(x + look(boss, x) * 3), hy = round(face + 2), big = fire && a.id === 'minute hand' ? .35 + 2.45 * abs((s.hand % 2) - 1) : tell && a.id === 'minute hand' ? .35 + 2.45 : calm ? -1 : floor(t) * PI / 30 - PI / 2, small = big / 12 + 2, tick = (an, long, ink) => { line(ctx, hx, hy, hx + cos(an) * long, hy + sin(an) * long, 4, TEAL[4]); line(ctx, hx, hy, hx + cos(an) * long, hy + sin(an) * long, 1, ink); };
                    tick(small, 10, LAMP[1]); tick(big, 17, RED[1]);
                    for (let j = -5; j <= 5; j++) { const half = round(Math.sqrt(30 - j * j)); ctx.fillStyle = TEAL[4]; ctx.fillRect(hx - half, hy + j, half * 2, 1); } ctx.fillStyle = boss.hurt > .4 || s.open > 0 ? '#ffffff' : '#c8f4dc'; ctx.fillRect(hx - 3, hy - 3, 3, 3); ctx.fillRect(hx + 1, hy + 2, 2, 1); // the pupil has a light in it
                    /* Half asleep until your ticket is full. Then it is wide awake. */
                    const lift = smooth(s.lift), doze = calm ? 0 : t % 7 > 5.8 ? sin((t % 7 - 5.8) / 1.2 * PI) * 3 : 0; put(ctx, lids()[clamp(round(dying ? 8 : (1 - lift) * (4 + doze) + (tell ? -1.6 : 0)), 0, 8)], x, face);
                    if (hurt > 1 && !dying) { ctx.fillStyle = LAMP[2]; for (let k = 0; k < 16; k++) ctx.fillRect(round(x + 21 + k * .5 + sin(k * 1.3) * 3), round(face - 12 - k * .7 + (calm ? 0 : sin(t * 9 + k * .4))), 2, 1); } // and there goes a spring
                    if (dying) { for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1, zx = round(x + 26 + i * 4 + k * 12), zy = round(face - 24 - k * 26), z = 3 + i; ctx.fillStyle = '#ffffff'; ctx.fillRect(zx, zy, z, 1); ctx.fillRect(zx, zy + z, z, 1); for (let q = 1; q < z; q++) ctx.fillRect(zx + z - 1 - q, zy + q, 1, 1); } return; } // it can sleep, somebody else will wait up
                    ctx.fillStyle = DARK; ctx.fillRect(round(x) + 44, round(y) + 14, 8, 18); ctx.fillStyle = TEAL[2]; ctx.fillRect(round(x) + 45, round(y) + 15, 6, 16); ctx.fillStyle = TEAL[1]; ctx.fillRect(round(x) + 45, round(y) + 15, 2, 16); pixels.turned(ctx, bar(), x + 48 - 48 * cos(lift * 1.45), y + 24 - 48 * sin(lift * 1.45), lift * 1.45);
                    /* Your ticket hangs from the barrier, with a hole for every ride. */
                    if (s.open <= 0) { const ty = y + 38 + (calm ? 0 : round(s.pop * 4)); put(ctx, ticket(), x, ty); for (let i = 0; i < s.need; i++) { const hx = round(x + (i - (s.need - 1) / 2) * 9), hy = round(ty); ctx.fillStyle = '#6c3c28'; ctx.fillRect(hx - 3, hy - 3, 6, 6); ctx.fillStyle = i < s.holes ? '#58e08c' : '#f0d8a0'; ctx.fillRect(hx - 2, hy - 2, 4, 4); if (i < s.holes) { ctx.fillStyle = DARK; ctx.fillRect(hx - 1, hy - 1, 2, 2); } } }
                    if (tell && !a.shows) gather(ctx, x, a.id === 'whistle' ? face + 17 : face, a.p, t, '#ffd84a', 26);
                }
            };
        }
        /* ---------- c. The House Next Door: it has been looking over for years, and today it says hello ---------- */
        {
            const NEED = [1, 1, 2, 2], OPEN = 6.5;
            const HELLO = [['HELLO, NEIGHBOR!', 'HELLO!', 'OH NO'], ['LOVELY GARDEN!', 'YOURS TOO!', 'IT IS MINE'], ['DO COME IN!', 'HOW KIND', 'INTO WHAT?'], ['I SAW YOUR LIGHT.', 'GOOD!', 'WHEN?'], ['YOU ARE NEVER HOME!', 'I AM NOW', 'YOU CHECK?']];
            const BYE = [['WELL, GOODBYE THEN!', 'GOODBYE!', 'FINALLY'], ['OH, ONE MORE THING!', 'DO TELL', 'NO MORE'], ['GOODBYE AGAIN!', 'GOODBYE!', 'YOU STAYED'], ['WHERE WAS I?', 'RIGHT HERE', 'LEAVING'], ['SAME TIME TOMORROW?', 'GLADLY!', 'I MOVED']];
            const WALL = ['#ffe8e0', '#f8b8b0', '#d07c90', '#884c74', '#482850'], ROOF = ['#c8a8f0', '#8c64c0', '#5c3c90', '#38225c', '#1c1034'], DOOR = ['#c8fff0', '#58c8a8', '#28887c', '#184c54'], TRIM = ['#ffffff', '#fff4ec', '#d8c0d4', '#9478a0'], WARM = ['#fff8d8', '#ffe08c', '#f0a850', '#a05c40'], BUSH = ['#c8f0a0', '#78c068', '#38805c', '#1c4840'];
            const front = once(() => paint(112, 88, (x, y) => {
                const ax = abs(x); if (x > 24 && x < 36 && y < -24 && y > -43) return y < -39 ? ROOF[0] : (floor(y + 90) % 4 === 0 || floor(x + 90 + (floor((y + 90) / 4) & 1) * 3) % 6 === 0) ? WALL[4] : WALL[2];
                if (y < -8) { const slope = 10 + (y + 40) * 1.42; if (y > -40 && ax < slope && ax < 55) { const row = floor((y + 90) / 5), u = (x + 100 + (row & 1) * 4) % 8; return hypot(u - 4, (y + 90) % 5 - 0) > 5 ? ROOF[3] : tone(ROOF, .18 + (x + 50) / 190 + (row % 3) * .05 + ((y + 90) % 5) * .05, x + 90, y + 90); } if (y < -11 || ax > 46) return null; }
                if (y < -4 && ax < 47) return y < -7 ? ROOF[4] : WALL[3]; if (ax > 44) return null; if (y > 36) return ax < 43 ? tone(TRIM, .4 + (y - 36) / 14, x + 90, y + 90) : null; if (ax > 41) return tone(TRIM, .15 + (x > 0 ? .3 : 0), x + 90, y + 90);
                return floor(y + 90) % 6 === 0 ? WALL[2] : tone(WALL, .22 + (x + 44) / 210 + (y + 8) / 130, x + 90, y + 90);
            }));
            const frame = once(() => paint(30, 24, (x, y) => abs(x) > 12.5 || abs(y) > 9.5 ? tone(TRIM, .1 + (x + y + 27) / 80, x + 90, y + 90) : '#2c1c40'));
            const curtain = once(() => paint(13, 19, x => tone(['#ffd0dc', '#f07c98', '#b04470', '#6c2454'], .35 + .3 * sin(x * 1.3), x + 90, 90), null));
            const door = once(() => paint(31, 35, (x, y) => { const top = hypot(x / 15.5, (y + 6) / 12); if (y < -6 && top > 1) return null; if (abs(x) > 13.5 || y < -6 && top > .86) return TRIM[1]; const px = abs(abs(x) - 6.5), py = abs(abs(y - 4) - 7); return px < 4 && py < 4.4 ? tone(DOOR, .55 + (x + y) / 80, x + 90, y + 90) : tone(DOOR, .25 + (x + 14) / 60, x + 90, y + 90); }));
            /* Behind the door stands the same house. It is lit, and pleased to be found. */
            const inside = once(() => paint(29, 34, (x, y) => { const ax = abs(x); if (y < -6 && hypot(x / 14.5, (y + 6) / 11) > 1) return null; const roof = y > -10 && y < 1 && ax < 2 + (y + 10) * 1.1, wall = y >= 1 && y < 14 && ax < 9; if (roof) return tone(ROOF, .1 + (y + 10) / 22, x + 90, y + 90); if (wall) return abs(ax - 5) < 2 && y > 3 && y < 7 ? '#2c1c40' : ax < 2.4 && y > 8 ? DOOR[1] : tone(WALL, .1 + (y - 1) / 30, x + 90, y + 90); return tone(WARM, .1 + hypot(x, y) / 26, x + 90, y + 90); }));
            const bush = once(() => [0, 1].map(k => paint(26, 24, (x, y) => { const r = hypot(x / 12, y / 11) + .09 * sin(atan2(y, x) * 8 + k * 2); return r < .96 ? hypot(x - 3 + k * 7, y + 3) < 1.6 || hypot(x + 4, y - 3 + k * 5) < 1.6 ? '#ff9ab8' : tone(BUSH, .1 + r * .35 + (y + 11) / 50, x + 90, y + 90) : null; })));
            const arm = once(() => paint(9, 26, (x, y) => y < -6 ? abs(x) < (y < -10 ? 4.4 : 3.4) && !(y < -9 && abs(abs(x) - 1.5) < .6) ? TRIM[0] : null : abs(x) < 2 ? tone(TRIM, .4 + (x + 2) / 9, x + 90, y + 90) : null));

            const post = attack('post', .9, 4.4, (t, dt, api) => { if (api.every(t, dt, 1.25 - api.level * .08)) api.launch('letter', 0, 24, clamp(api.aim(0, 24), DOWN - .6, DOWN + .6)); }, {shows: 'letter', from: [[0, 24]]});
            const drapes = attack('drapes', .9, 4.2, (t, dt, api) => { if (api.every(t, dt, .9 - api.level * .06)) { const n = floor(t / .85 + .5); api.launch('bubble', n & 1 ? 27 : -27, 12, DOWN + (n & 1 ? -.25 : .25)); } }, {shows: 'bubble', from: [[-27, 12], [27, 12]]});
            const sprinkler = attack('sprinkler', .8, 4.6, (t, dt, api) => { if (api.every(t, dt, .3 - api.level * .03)) { const side = floor(t / 1.15) & 1 ? 1 : -1, u = t % 1.15 / 1.15; api.shoot(side * 46, 32, DOWN - side * (1.25 - u * 1.5), 58); } });
            const gossip = attack('gossip', .9, 4.4, (t, dt, api) => { const wait = 1.4 - api.level * .1; if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5), m = 3 + (api.level > 1); for (let i = 0; i < m * 2; i++) if (i !== (n * 2 + 1) % (m * 2)) api.shoot(0, 26, DOWN + (i - m + .5) * .34, 52); });
            const parts = [{id: 'hall', x: 0, y: 20, w: 28, h: 30, weak: true}, {id: 'house', x: 0, y: 10, w: 86, h: 56}];
            BOSSES.neighbor = {
                id: 'neighbor', name: 'The House Next Door', line: 'It has always been this close.', w: 118, h: 90, enter: 3, trick: true,
                hints: ['It only wants to be talked to. Nicely.', 'Two answers hang under what it says. One of them is polite.', 'Shoot the friendly answer, every time. It opens its door for good manners: shoot inside.'],
                move(t, phase, out) { out.x = 90 + (phase ? 22 : 16) * sin(t * .32); out.y = 71 + 2 * sin(t * .5); },
                phases: [{hp: 58, parts, attacks: [gossip, post, sprinkler]}, {hp: 70, parts, attacks: [sprinkler, drapes, gossip, post]}],
                start(api) { const b = api.boss; if (!b.phase) b.manners = {left: 0, open: 0, stuck: 0, pause: 0, n: 0, sulk: 0, glad: 0, wide: 0, done: 0, lid: 0}; const s = b.manners; s.left = NEED[api.level]; s.open = 0; s.stuck = 0; s.pause = .8; s.n = floor(api.random() * 5); api.g.talk.end(); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.manners, {talk} = api.g; s.sulk = max(0, s.sulk - dt); s.glad = max(0, s.glad - dt); s.wide = clamp(s.wide + (s.open > 0 ? dt : -dt) * 3); s.lid = clamp(s.lid + (s.sulk > 0 ? dt : -dt) * 1.6); if (b.entering || b.ease > 0) return; if (talk.on) { talk.px = b.x; talk.py = b.y + 28; }
                    if (s.open > 0) { rest(b); s.open -= dt; if (s.open <= 0) { s.left = NEED[api.level]; s.pause = .5; s.stuck = 0; api.emit('fold', b.x, b.y, 0); } }
                    else {
                        s.stuck += dt;
                        if (talk.outcome && talk.t > .55) { const good = talk.outcome > 0; talk.outcome = 0; if (good) { s.left--; s.stuck = 0; s.glad = 1.5; b.hp = max(1, b.hp - 5); if (s.left <= 0) { talk.end(); s.open = OPEN + (api.level ? 0 : 1.5); b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y + 20, api.gain(1000), 'door'); } } else s.sulk = 1.6; }
                        else if (!talk.on && s.open <= 0 && (s.pause -= dt) <= 0) { s.pause = 1; const lines = b.phase ? BYE : HELLO; talk.say(lines[s.n++ % 5], b.x, 121); }
                        if (api.g.ship.y < 205 && api.every(b.t, dt, 1.6 - api.level * .1)) for (const side of [-1, 1]) api.shoot(side * 46, 30, api.aim(side * 46, 30), 64);
                    }
                    b.parts[0].alive = s.open > 0; b.parts[1].alive = s.open <= 0;
                },
                hit: (api, part) => part.id === 'hall' ? '' : 'deflect',
                stuck: b => b.manners.stuck, lure: (b, p) => p.id === 'hall' ? 190 : 0,
                draw(ctx, boss, t, calm) {
                    // Let the brows and curtains show displeasure. Shaking the whole striped house flickers under a full volley.
                    const s = boss.manners, {dying, attack: a} = boss, x = boss.x, y = boss.y, open = s.open > 0, hop = calm ? 0 : round(abs(sin(t * 3)) * (open || s.glad > 0 ? 2 : 0));
                    for (const side of [-1, 1]) pixels.turned(ctx, arm(), x + side * 49, y + 2 - hop, side * (.35 + (calm ? 0 : .3 * sin(t * (open ? 9 : 4) + side))));
                    if (dying) waver(ctx, front(), x, y, dying * 16, t, dying * .7); else put(ctx, front(), x, y - hop);
                    for (const side of [-1, 1]) {
                        const wx = x + side * 27, wy = y + 10 - hop, lid = s.lid; put(ctx, frame(), wx, wy); eye(ctx, wx, wy, 9, 8, dying ? 1 - dying : 1 - lid * .5, look(boss, wx), .6, WARM[0], open ? '#f07c98' : '#58a8b8', DARK, '#2c1c40');
                        /* The curtains are its lids. */
                        const close = dying ? 6 : 1 + round(lid * 4); for (const end of [-1, 1]) ctx.drawImage(curtain(), 0, 0, 2 + close, 20, round(wx + (end < 0 ? -12 : 11 - close)), round(wy) - 10, 2 + close, 20);
                        ctx.fillStyle = DARK; ctx.fillRect(round(wx) - 14, round(wy) - 16 + (s.sulk > 0 ? 3 : 0), 28, 4); ctx.fillStyle = ROOF[1]; ctx.fillRect(round(wx) - 13, round(wy) - 15 + (s.sulk > 0 ? 3 : 0), 26, 2);
                    }
                    /* The door: a mouth that is always about to say something. */
                    const w = dying ? 1 : smooth(s.wide), dx = round(x), dy = round(y + 21 - hop), talkNow = !calm && !open && floor(t * 6) % 3 === 0 && s.sulk <= 0;
                    put(ctx, w > .1 || dying ? inside() : door(), dx, dy); if (w > .1 || dying) { const slim = max(5, round(30 * (1 - w * .82))); const leaf = door(); ctx.drawImage(pixels.sized(leaf, round(slim * leaf.width / 33), leaf.height), dx - 17 - round(w * 8), dy - 18); for (const side of [-1, 1]) { ctx.fillStyle = boss.hurt > .5 ? DARK : '#ffffff'; ctx.fillRect(dx + side * 5 - 1, dy + 4, 2, 2); } }
                    else { ctx.fillStyle = DARK; ctx.fillRect(dx - 7, dy + 1 - (talkNow ? 1 : 0), 14, talkNow ? 6 : 4); ctx.fillStyle = '#ffd257'; ctx.fillRect(dx - 6, dy + 2 - (talkNow ? 1 : 0), 12, 1); ctx.fillRect(dx + 9, dy + 5, 2, 2); }
                    for (const side of [-1, 1]) put(ctx, bush()[side < 0 ? 0 : 1], x + side * 40, y + 36 + (calm ? 0 : round(sin(t * 2 + side))));
                    /* The pickets stay where they are and the house slides along behind them: white posts that move with it would flicker. */
                    if (!dying) { const stand = round(x / 10) * 10, foot = round(y); ctx.fillStyle = DARK; ctx.fillRect(stand - 46, foot + 40, 92, 4); for (let i = -4; i <= 4; i++) if (i) { const at = stand + i * 10; ctx.fillStyle = DARK; ctx.fillRect(at - 4, foot + 33, 8, 13); ctx.fillStyle = '#ffffff'; ctx.fillRect(at - 3, foot + 35, 6, 10); ctx.fillRect(at - 1, foot + 34, 2, 1); ctx.fillStyle = TRIM[2]; ctx.fillRect(at + 1, foot + 35, 2, 10); } }
                    /* It smokes when it is happy. */
                    if (!calm && (open || s.glad > 0)) for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1, r = 2 + round(k * 3); ctx.fillStyle = i & 1 ? '#ffffff' : '#ffd0dc'; ctx.fillRect(round(x + 30 + sin(k * 6 + i) * 3) - r, round(y - 46 - k * 16) - r + 1, r * 2, r * 2 - 2); ctx.fillRect(round(x + 30 + sin(k * 6 + i) * 3) - r + 1, round(y - 46 - k * 16) - r, r * 2 - 2, r * 2); }
                    if (telling(boss) && !a.shows) gather(ctx, a.id === 'sprinkler' ? x - 46 : x, y + 30, a.p, t, '#c8ffd8', 22);
                }
            };
        }
        /* ---------- d. The Coats: they have hung there since before the house ---------- */
        {
            const HAND = [5, 7, 8, 10], FREE = 6.5, DAZZLE = 2.8; // hits a hand takes; seconds the light stays on it, after the hand and after a push
            const WOOL = ['#a89cc8', '#6c6098', '#443c6c', '#282444', '#121020'], RUST = ['#ffb088', '#cc6848', '#883c3c', '#4c2030', '#200c18'], OLIVE = ['#d0d090', '#8c9050', '#545c38', '#2c3428', '#101410'], LINING = ['#ff9a80', '#c04050', '#701c40', '#2c0c20'], BRASS = ['#fff4c0', '#f0c050', '#a87030', '#5c3820'], SKIN = ['#e8e0ff', '#a89cd0', '#6c609c', '#3c3464'];
            const cloth = (list, x, y, shift) => tone(list, .3 + .16 * sin(x * .5 + sin(y * .07 + shift) * 1.4) + (y + 40) / 190 + abs(x) / 130, x + 90, y + 90);
            /* Three coats on one rail. The one in the middle has its hood up. */
            const left = once(() => paint(40, 72, (x, y) => { const h = 9 + (y + 36) * .13 + (y > 28 ? sin(x * .8) * 1.5 : 0); if (y > 33 + sin(x * .7) * 2 || abs(x) > h) return null; if (y < -28 && abs(x) > 4 + (y + 36)) return null; return abs(x - 2) < .8 ? RUST[4] : abs(x - 5) < 1.4 && (y + 90) % 12 < 3 ? BRASS[1] : cloth(RUST, x, y, 1); }));
            const right = once(() => paint(40, 72, (x, y) => { const h = 9 + (y + 36) * .13; if (y > 32 + sin(x * .9 + 2) * 2 || abs(x) > h) return null; if (y < -28 && abs(x) > 4 + (y + 36)) return null; if (abs(abs(x) - 8) < 4.5 && y > 6 && y < 15) return y < 8 ? OLIVE[0] : OLIVE[1]; return abs(x + 1) < .8 ? OLIVE[4] : cloth(OLIVE, x, y, 3); }));
            const middle = once(() => paint(66, 88, (x, y) => {
                const ax = abs(x), hood = hypot(x / 21, (y + 22) / 21), body = y > -14 && ax < 17 + (y + 14) * .22 && y < 40 + sin(x * .5) * 3; if (hood < 1) { const hole = hypot(x / 14.5, (y + 19) / 15); return hole < 1 ? tone(LINING, .62 + hole * .3 - (y + 19) / 60, x + 90, y + 90) : hole < 1.16 ? LINING[1 + (y > -14 ? 1 : 0)] : cloth(WOOL, x, y, 0); } if (!body) return null;
                if (ax < 5 + max(0, y) * .1 && y > -6) return ax > 4 + max(0, y) * .1 ? LINING[1] : tone(LINING, .55 + (y + 6) / 90, x + 90, y + 90); return abs(ax - 11) < 2.2 && (y + 94) % 14 < 4 ? BRASS[(y + 94) % 14 < 2 ? 0 : 2] : cloth(WOOL, x, y, 0);
            }));
            /* Who lives in the hood: a glowworm. It is the reason the coat keeps out of other people's light. */
            const worm = once(() => [0, 1].map(lit => paint(30, 30, (x, y) => {
                if (hypot(x / 6.4, (y + 5) / 5.6) < 1) return tone(OLIVE, .02 + hypot(x + 2, y + 7) / 22, x + 90, y + 90); if (abs(x) < 5.4 && y > -1 && y < 2.4) return floor(x + 40) % 4 < 2 ? RUST[0] : RUST[1];
                const at = [[0, 4, 5], [4, 8, 4.6], [9, 6.4, 4.4]].findIndex(([cx, cy, r]) => hypot(x - cx, y - cy) < r); if (at >= 0 && at < 2) return tone(OLIVE, .1 + (y + 2) / 40 + at * .05, x + 90, y + 90);
                if (at === 2) return tone(BRASS, lit ? 0 : .16, x + 90, y + 90); for (const s of [-1, 1]) { if (abs(x - s * (2 - (y + 9) * .4)) < .7 && y < -8 && y > -13) return OLIVE[1]; if (hypot(x - s * 4, y + 13.4) < 1.5) return BRASS[lit ? 0 : 1]; } return null;
            })));
            const sleeve = once(() => paint(17, 44, (x, y) => abs(x - 1.5 * sin(y * .13)) < 5.4 + (y + 22) * .05 ? y > 18 ? LINING[1] : cloth(WOOL, x * 2, y, 2) : null));
            const rail = once(() => paint(118, 6, (x, y) => tone(['#ffdca0', '#b87c40', '#684028'], .2 + (y + 3) / 8, x + 90, y + 90)));
            /* What it was: a coat. It has slipped off its hanger and lies in a heap on the floor, collar open, with one empty sleeve in the air. */
            const hanger = once(() => paint(40, 22, (x, y) => { const ax = abs(x), arm = y - (ax * .36 - 1); if (y < -2) return abs(hypot(x - 1.5, y + 6) - 3) < .8 && !(x < 0 && y > -6) || abs(x) < .8 && y > -4 ? '#d8e0f0' : null; return ax < 18 && abs(arm) < 1.8 ? arm < -.4 ? '#ffdca0' : arm < .8 ? '#c88c48' : '#7c4c28' : abs(y - 6.5) < .8 && ax < 17 ? '#a87038' : null; }));
            const mitten = once(() => paint(18, 18, (x, y) => y < -4 ? abs(x + 1) < 4.6 && y > -8 ? (floor(x + 20) & 1 ? BRASS[0] : BRASS[1]) : null : hypot((x + 1) / 5.2, (y - 1) / 6) < 1 || hypot((x - 5) / 2.4, (y + .5) / 3) < 1 ? abs(y - 1) < 1.1 && x < 4 ? '#fff4d0' : tone(BRASS, .25 + (x + 6) / 30 + (y + 5) / 40, x + 90, y + 90) : null));
            const heap = once(() => paint(86, 38, (x, y) => {
                const ax = abs(x), top = 14 - 21 * Math.exp(-(((x + 6) / 19) ** 2)) - 9 * Math.exp(-(((x - 21) / 11) ** 2)) + 1.3 * sin(x * .55), edge = 15 + 1.6 * sin(x * .4 + 1); if (ax > 40 || y < top || y > edge) return null;
                const fold = sin(x * .34 + y * .22 + 2 * sin(x * .11)), open = x + 9 + (y + 2) * .8; if (y - top < 3.4 && x > -17 && x < 6) return LINING[y - top < 1.6 ? 0 : 1];
                if (abs(open) < 4.5 && y > -2) return abs(open) > 3.4 ? WOOL[4] : tone(LINING, .35 + (y + 4) / 40, x + 90, y + 90); if (abs(open - 9) < 1.8 && (y + 40) % 7 < 3 && y > 0) return BRASS[(y + 40) % 7 < 1.5 ? 0 : 1];
                return fold < -.86 ? WOOL[3] : tone(WOOL, .12 + (y - top) / 46 + (fold < -.5 ? .14 : 0) + ax / 130, x + 90, y + 90);
            }));

            const buttons = attack('buttons', .9, 4.4, (t, dt, api) => { const wait = .2 - api.level * .015; if (api.every(t, dt, wait)) { const n = floor(t / wait + .5) % 13; if (n < 9) api.shoot(-40 + n * 10, 16, DOWN + (floor(t / (wait * 13)) & 1 ? .25 : -.25), 60); } });
            const moths = attack('moths', .9, 4.4, (t, dt, api) => { if (api.every(t, dt, .85 - api.level * .08)) { const n = floor(t / .8 + .5); api.shoot(n & 1 ? 44 : -44, 6, DOWN + (n & 1 ? .8 : -.8), 60); const b = api.g.bullets.findLast(b => b.on && b.t === 0); if (b) { b.kind = 'moth'; b.u = 0; b.v = n; b.size = 2; } } });
            const scarf = attack('scarf', .9, 5, (t, dt, api) => { if (api.every(t, dt, 2.4 - api.level * .15)) { const side = floor(t / 2.3 + .5) & 1 ? 1 : -1; api.launch('ribbon', side * 42, 18, DOWN - side * .2); } }, {shows: 'ribbon', from: [[-42, 18], [42, 18]]});
            const hangers = attack('hangers', .9, 4.4, (t, dt, api) => { if (api.every(t, dt, .75 - api.level * .05)) { const n = floor(t / .7 + .5); api.launch('skip', (n % 3 - 1) * 40, 10, DOWN + (n % 3 - 1) * -.5 + (n & 1 ? .3 : -.3)); } }, {shows: 'skip', from: [[-40, 10], [0, 20], [40, 10]]});
            /* A sleeve comes down a lane, after the lane has been marked. */
            const reach = attack('reach', 1, 4.2, (t, dt, api) => { if (api.every(t, dt, 1.9 - api.level * .12)) api.beam(clamp(api.g.ship.x, 24, 156) - api.boss.x, 16, 1.05, .5); if (api.every(t, dt, .6)) api.shoot(floor(t / .6) & 1 ? 44 : -44, 20, api.aim(0, 20), 54); });
            const parts = [{id: 'hood', x: 0, y: -10, w: 42, h: 46, weak: true}, {id: 'coat', x: 0, y: 24, w: 46, h: 26, weak: true}], hand = {id: 'hand', x: 0, y: -30, w: 24, h: 22};
            BOSSES.coats = {
                id: 'coats', name: 'The Coats', line: 'Nobody remembers buying the middle one.', w: 118, h: 92, enter: 3, trick: true,
                hints: ['It keeps out of the light. Whatever is dark cannot be hit.', 'The bulb moves when you shoot it, away from the side you hit.', 'Push the lamp towards the coats and shoot them while they are lit. If a hand holds the lamp, shoot the hand.'],
                move(t, phase, out) { out.x = 90 + 14 * sin(t * .37); out.y = 66 + 4 * sin(t * .9); },
                phases: [{hp: 50, parts, attacks: [buttons, moths, scarf]}, {hp: 60, parts: [...parts, hand], attacks: [reach, moths, buttons, hangers]}],
                start(api) { const b = api.boss; if (!b.phase) b.coat = {lean: 0, stuck: 0, lit: false, hand: 0, free: 0, side: 1, hx: 0, hy: 0, sting: 0, dazzle: 0, wait: 0}; const s = b.coat; s.dazzle = 0; s.wait = 0; s.stuck = 0; s.hand = b.phase ? HAND[api.level] : 0; s.free = 0; s.side = api.random() < .5 ? -1 : 1; },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.coat, {lamp, lit} = api.g; s.sting = max(0, s.sting - dt * 5); s.lit = lit(b.x, b.y - 8); if (b.entering) { lamp.held = 0; return; }
                    /* It leans out of the light, but not as fast as a lamp can be pushed. */
                    const beam = lamp.x + sin(lamp.a) / max(.3, cos(lamp.a)) * (b.y - lamp.y), away = b.x < beam ? -1 : 1, toward = Math.asin(clamp((b.x - 90) / 116, -.9, .9)) || .001; if (s.dazzle <= 0 && s.free <= 0) s.lean = clamp(s.lean + away * dt * (14 + api.level * 3), -26, 26); out.x = clamp(out.x + s.lean, 48, 132);
                    s.stuck = s.lit && b.hurt > 0 ? 0 : s.stuck + dt;
                    if (b.phase) {
                        if (s.hand > 0) lamp.held = s.side * .8; else { lamp.held = toward; s.free -= dt; if (s.free <= 0) { s.hand = HAND[api.level]; s.side = b.x > 90 ? -1 : 1; api.emit('grasp', lamp.x, lamp.y); } }
                        s.hx = lamp.x; s.hy = max(16, lamp.y - 2); const p = b.parts[2]; p.alive = s.hand > 0; p.x = s.hx - b.x; p.y = s.hy - b.y;
                    } else if (s.dazzle > 0) { lamp.held = toward; if ((s.dazzle -= dt) <= 0) { s.wait = 1.6; lamp.held = 0; lamp.w = away * -1; } }
                    else { lamp.held = 0; s.wait -= dt; if (s.lit && s.wait <= 0 && lamp.pushed > 0) { s.dazzle = DAZZLE; api.emit('flick', b.x, b.y); } } // caught: it cannot get out of a light that somebody has pushed
                    if (api.g.ship.y < 205 && lit(api.g.ship.x, api.g.ship.y) && api.every(b.t, dt, 1.5 - api.level * .1)) for (const side of [-1, 1]) api.shoot(side * 40, 10, api.aim(side * 40, 10), 64);
                },
                /* The hand is always in the light: it holds it. */
                shot(api, shot) {
                    const b = api.boss, s = b.coat; if (!b.phase || s.hand <= 0 || b.entering || b.ease > 0 || shot.loose || abs(shot.x - s.hx) > 12 || abs(shot.y - s.hy) > 11) return undefined;
                    s.hand--; s.sting = 1; s.stuck = 0; api.emit('munch', shot.x, shot.y); if (s.hand <= 0) { s.free = FREE; api.emit('bossPart', s.hx, s.hy, api.gain(1000), 'hand'); } return true;
                },
                hit: (api, part) => part.id === 'hand' ? 'pass' : api.boss.coat.lit ? '' : 'pass',
                stuck: b => b.coat.stuck,
                targets(g, consider) {
                    const b = g.boss, s = b.coat, {lamp} = g; if (b.entering) return; if (b.phase && s.hand > 0) { consider(s.hx, s.hy, 0, 150, -1); return; }
                    if (s.lit) { consider(b.x, b.y, 0, 140, -1); return; } const right = b.x > lamp.x; if (lamp.w * (right ? 1 : -1) < 1.1) consider(lamp.x + (right ? -5 : 5), lamp.y, lamp.w * 60 * cos(lamp.a), 120, -1); else consider(b.x, b.y, 0, 90, -1);
                },
                draw(ctx, boss, t, calm) {
                    const s = boss.coat, {dying, attack: a} = boss, x = boss.x, y = boss.y, swing = calm ? 0 : sin(t * 1.3), fire = a.state === 'fire';
                    if (dying > .35) { /* Somebody has found the switch. */ put(ctx, rail(), x, y - 40); put(ctx, left(), x - 37, y); put(ctx, right(), x + 37, y); pixels.turned(ctx, hanger(), x, y - 31, calm ? 0 : .3 * sin(t * 5) * max(0, 1 - (dying - .35) * 1.4));
                        /* The sleeve is thrown over in a wide bow, and from the cuff a mitten on a string says goodbye. */
                        const wave = calm ? 0 : 2.4 * sin(t * 4.2), at = k => [round(x + 25 - 15 * cos(k * 2.5)), round(y + 45 - 17 * sin(k * 2.5) + k * wave)], [cx, cy] = at(1), sx = round(cx + 1 + wave);
                        for (let pass = 0; pass < 3; pass++) for (let n = 0; n <= 26; n++) { const [px, py] = at(n / 26), r = [7, 6, 2][pass]; ctx.fillStyle = [DARK, n % 6 < 1 ? WOOL[3] : WOOL[2], WOOL[1]][pass]; if (pass === 2) ctx.fillRect(px - 3, py - 4, 4, 2); else { ctx.fillRect(px - r, py - r + 2, r * 2, r * 2 - 4); ctx.fillRect(px - r + 2, py - r, r * 2 - 4, r * 2); } }
                        ctx.fillStyle = DARK; ctx.fillRect(cx - 8, cy + 3, 17, 6); ctx.fillStyle = LINING[1]; ctx.fillRect(cx - 7, cy + 4, 15, 4); ctx.fillStyle = LINING[0]; ctx.fillRect(cx - 7, cy + 4, 15, 1); ctx.fillStyle = BRASS[1]; ctx.fillRect(round((cx + sx) / 2), cy + 8, 1, 6);
                        put(ctx, mitten(), sx + 1, cy + 20); put(ctx, heap(), x - 4, y + 46); return; }
                    const shown = s.lit || dying > 0;
                    if (shown) {
                        put(ctx, rail(), x, y - 40); put(ctx, left(), x - 37 + swing, y); put(ctx, right(), x + 37 + swing, y); for (const side of [-1, 1]) pixels.turned(ctx, sleeve(), x + side * (25 + swing), y + 18, side * -(.35 + .12 * swing + (fire && a.id === 'reach' ? .5 : 0)));
                        if (dying) waver(ctx, middle(), x, y + 4, dying * 20, t, dying * 2); else put(ctx, middle(), x, y + 4);
                    }
                    /* The glowworm shows either way; in somebody else's light it squints. */
                    const l = look(boss, x), wx = x, wy = y - 13 + (calm ? 0 : round(sin(t * 1.9))); if (!shown) for (let r = 0; r < 3; r++) { ctx.fillStyle = [LINING[3], LINING[2], LINING[1]][r]; for (let j = -14 + r * 4; j <= 14 - r * 4; j++) { const w = floor(Math.sqrt(max(0, (14 - r * 4) ** 2 - j * j))); ctx.fillRect(round(x) - w, round(y) - 15 + j, w * 2, 1); } } put(ctx, worm()[calm || t % 2.4 < 1.9 ? 1 : 0], wx, wy);
                    for (const side of [-1, 1]) eye(ctx, wx + side * 3, wy - 6, 2, 2, boss.hurt > .5 ? .2 : shown ? .6 : 1, l, .4, '#ffffff', OLIVE[3], DARK, OLIVE[1]);
                    if (!shown) for (const [ex, ey, k] of [[-32, -20, 0], [-32, -8, 1], [-32, 4, 2], [32, -14, 3], [32, -2, 4], [-11, 12, 5], [11, 12, 0], [-11, 26, 2], [11, 26, 4]]) { ctx.fillStyle = DARK; ctx.fillRect(round(x + ex) - 2, round(y + ey) - 2, 5, 5); ctx.fillStyle = (t * .5 + k * .17) % 1 > .8 ? BRASS[0] : BRASS[1]; ctx.fillRect(round(x + ex) - 1, round(y + ey) - 1, 3, 3); } // the brass buttons catch what light there is
                    if (boss.phase && s.hand > 0 && !dying) { const shake = calm ? 0 : round(sin(t * 40) * s.sting), hx = s.hx + shake, hy = s.hy; for (let pass = 0; pass < 3; pass++) { ctx.fillStyle = [DARK, WOOL[2], WOOL[1]][pass]; const r = [6, 5, 1][pass]; for (let k = 0; k < 34; k++) { const f = k / 34, px = round(x + (hx - x) * f), py = round(y - 14 + (hy - 4 - y + 14) * f - sin(f * PI) * 10); if (pass === 2) ctx.fillRect(px - 2, py - 4, 4, 2); else { ctx.fillRect(px - r, py - r + 1, r * 2, r * 2 - 2); ctx.fillRect(px - r + 1, py - r, r * 2 - 2, r * 2); } } } ctx.fillStyle = DARK; ctx.fillRect(round(hx) - 8, round(hy) - 7, 16, 5); ctx.fillStyle = LINING[1]; ctx.fillRect(round(hx) - 7, round(hy) - 6, 14, 3); put(ctx, mitten(), hx, hy + 2); for (let i = 0; i < s.hand; i++) { ctx.fillStyle = DARK; ctx.fillRect(round(hx) - s.hand * 2 + i * 4, round(hy) + 11, 4, 4); ctx.fillStyle = '#ff9a80'; ctx.fillRect(round(hx) - s.hand * 2 + i * 4 + 1, round(hy) + 12, 2, 2); } }
                    if (telling(boss) && !a.shows) gather(ctx, x, y + 20, a.p, t, '#ffe08c', 26);
                }
            };
        }
        return BOSSES;
    }
    return {bosses};
});

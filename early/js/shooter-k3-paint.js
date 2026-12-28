/*
 * Wet Paint: the paint, and the Restorer who cannot bear it.
 *   paint   a grid of wet paint, 0 to 3 coats thick. Your shots leave it where they land and scrape it off where it is; theirs
 *           are swallowed and make it thicker. It runs down, dries and flakes off. The ship wipes it away and is slowed by it
 *   coat    how a stage starts: covered in paint that scrolls down and does not dry
 *   trail   dancers leave paint behind them
 * g.k3: coats, ink (its color), age, off (scrolled, 0 to 6), done (where the picture behind has been colored), wiping
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK3.add('k3b', make());
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, min, max, round, floor, hypot, PI} = Math, clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    const CELL = 6, COLS = 30, ROWS = 46, DRY = 9, WALL = 24; // row 0 is above the picture. WALL: up here everything sticks

    function rules(g, {H, STATES, emit, gain}) {
        const {ship} = g, n = COLS * ROWS, k = {on: false, coats: new Uint8Array(n), ink: new Uint8Array(n), age: new Float32Array(n), off: 0, done: new Uint8Array(COLS * 45), picture: 0, wiping: 0, wiped: 0, pour: 0, cols: COLS, rows: ROWS};
        let clock = 0, lastX = 90, lastY = 246, quiet = 0, tube = 0, deep = 0, strokes = 0;
        const at = (x, y) => { const c = floor(x / CELL), r = floor((y - k.off) / CELL) + 1; return c < 0 || c >= COLS || r < 0 || r >= ROWS ? -1 : r * COLS + c; };
        const color = (c, y) => { const r = floor(y / CELL); if (r >= 0 && r < 45) k.done[r * COLS + c] = 1; };
        function lay(x, y, coats, ink) { const i = at(x, y); if (i < 0) return; k.coats[i] = min(3, k.coats[i] + coats); k.ink[i] = ink; k.age[i] = 0; color(i % COLS, y); }
        /* A round blot, a little ragged. */
        function blot(x, y, r, coats) { tube = (tube + 1) % 5; const c = ceilOf(r); for (let b = -c; b <= c; b++) for (let a = -c; a <= c; a++) if (hypot(a, b) < r + .3 * sin(a * 5 + b * 3 + x)) lay(x + a * CELL, y + b * CELL, coats, tube); }
        const ceilOf = r => floor(r) + 1;
        /* Fresh rows of an old, thick wall: heaps with ways between them. */
        const grain = (a, b) => { const v = Math.imul(a * 374761393 + b * 668265263 ^ a << 7, 1274126177); return ((v ^ v >>> 15) >>> 0) % 1000 / 1000; };
        function lump(x, y) { const a = floor(x), b = floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (grain(a, b) * (1 - p) + grain(a + 1, b) * p) * (1 - q) + (grain(a, b + 1) * (1 - p) + grain(a + 1, b + 1) * p) * q; }
        function pourRow(r, seed) { const lane = 15 + 11 * sin(seed * .13) + 2 * sin(seed * .5); for (let c = 0; c < COLS; c++) { const v = abs(c - lane) < 1.6 ? 0 : lump(c / 5 + 40, seed / 4) * .7 + lump(c / 2.2, seed / 2.2 + 90) * .3, i = r * COLS + c; k.coats[i] = v > .62 ? 3 : v > .52 ? 2 : v > .45 ? 1 : 0; k.ink[i] = floor(lump(c / 9 + 7, seed / 8 + 20) * 6.99) % 5; k.age[i] = 0; } }
        /* Each blow to the Restorer colors a part of the portrait, the eyes among the first. */
        function finish() { const m = strokes++, c = m < 2 ? 12 + m * 6 : grain(m, 3) * COLS, r = m < 2 ? 18 : grain(m, 8) * 45; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (hypot(a, b) < 3.9) { const x = floor(c + a), y = floor(r + b); if (x >= 0 && x < COLS && y >= 0 && y < 45) k.done[y * COLS + x] = 1; } }
        function begin() {
            strokes = 0; const own = g.rules.paint; k.on = !!own; if (!own) return; k.coats.fill(0); k.age.fill(0); k.done.fill(0); k.off = 0; k.wiping = 0; k.wiped = 0; k.pour = own.coat || 0; k.picture = own.picture || 0; clock = quiet = 0; lastX = ship.x; lastY = ship.y; deep = 0;
            if (k.pour) for (let r = 0; r < 34; r++) pourRow(r, deep = 34 - r); deep = 34;
        }
        function scroll(dt) {
            k.off += k.pour * dt; if (k.off < CELL) return; k.off -= CELL; k.coats.copyWithin(COLS, 0, n - COLS); k.ink.copyWithin(COLS, 0, n - COLS); k.age.copyWithin(COLS, 0, n - COLS); if (g.stageTime < 25) pourRow(0, ++deep); else k.coats.fill(0, 0, COLS);
        }
        /* It dries in its own time, and thick paint runs. */
        function dry(dt) {
            const drip = floor(clock * 3) !== floor((clock - dt) * 3), turn = floor(clock * 3);
            for (let i = n - 1; i >= 0; i--) {
                if (!k.coats[i]) continue; k.age[i] += dt; if (k.age[i] > DRY && !k.pour) { k.coats[i]--; k.age[i] = DRY - 1.2; }
                if (drip && !k.pour && k.coats[i] > 1 && k.age[i] < 4 && (i * 7 + turn) % 13 === 0 && i + COLS < n && !k.coats[i + COLS]) { k.coats[i]--; k.coats[i + COLS] = 1; k.ink[i + COLS] = k.ink[i]; k.age[i + COLS] = k.age[i]; color(i % COLS, floor(i / COLS) * CELL + k.off); }
            }
        }
        function wipe(dt) {
            let did = 0; if (ship.dead <= 0 && ship.taken <= 0) for (let s = 0; s < ship.ships; s++) for (let a = -7; a <= 7; a += 7) for (let b = -7; b <= 5; b += 6) { const i = at(ship.x + (s - (ship.ships >> 1)) * 14 + a, ship.y + b); if (i >= 0 && k.coats[i]) { k.coats[i] = 0; did++; } }
            if (did) { k.wiped += did; gain(10 * did); if (k.wiping <= 0) emit('wipe', ship.x, ship.y - 6); k.wiping = .16; }
            if (k.wiping > 0) { k.wiping -= dt; if (ship.dead <= 0 && !ship.home) { ship.x -= (ship.x - lastX) * .42; ship.y -= (ship.y - lastY) * .42; } } lastX = ship.x; lastY = ship.y;
        }
        return {
            state: k, begin,
            step(dt) { if (!k.on) return; clock += dt; quiet -= dt; if (k.pour && g.state === 'play') scroll(dt); dry(dt); wipe(dt); },
            shot(s) {
                if (!k.on) return false;
                if (s.y < 12) { if (g.state === 'play') blot(clamp(s.x, 4, 176), 15, 1.3, 1); return true; } if (s.y < WALL) return false; // up here it only sticks
                const i = at(s.x, s.y); if (i < 0 || !k.coats[i]) return false;
                k.coats[i]--; if (!k.coats[i]) for (const j of [i - 1, i + 1]) if (k.coats[j] && floor(j / COLS) === floor(i / COLS) && abs(j % COLS * CELL + 3 - s.x) < 6) k.coats[j]--; // a clean hole is as wide as the shot
                color(i % COLS, s.y); if (quiet <= 0) { quiet = .06; emit('scrape', s.x, s.y); } return true;
            },
            bullet(b) { if (!k.on) return false; const i = at(b.x, b.y); if (i < 0 || !k.coats[i] || b.y < WALL) return false; k.coats[i] = min(3, k.coats[i] + 1); if (quiet <= 0) { quiet = .06; emit('splat', b.x, b.y); } return true; },
            creature(e) {
                if (!k.on || e.y < WALL || e.state === STATES.OFF) return; const own = g.rules.paint;
                /* Brushes and jars that dive leave a stripe; so do dancers. */
                if (own.trail && e.dancer || e.state === STATES.DIVE && (e.role === 'wing' || e.role === 'heavy')) { const i = at(e.x, e.y - 6); if (i >= 0 && !k.coats[i] && e.y < 214) { k.coats[i] = e.role === 'heavy' ? 2 : 1; k.ink[i] = e.n % 5; k.age[i] = own.trail ? DRY - 4.5 : 3; color(i % COLS, e.y - 6); if (e.role === 'heavy') lay(e.x + 6, e.y - 6, 1, e.n % 5); } }
            },
            heard(type, x, y, role) { if (!k.on) return; if (g.boss.on && type === 'hit') { finish(); return; } if (g.boss.on || y < WALL) return; if (type === 'kill') blot(x, y, role === 'heavy' || role === 'captor' ? 2 : 1.3, role === 'mote' ? 1 : 2); else if (type === 'hit') blot(x, y - 4, .7, 1); }
        };
    }

    /* ---------- The Restorer ---------- */

    function boss({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, DARK}) {
        const DOWN = PI / 2, SMOCK = ['#bcc6d6', '#acb6c8', '#9ca6ba', '#8a96ac', '#78849c', '#66728c', '#525e78', '#3c4660'] /* close steps: it slides, and coarse shading would flicker */, SKIN = ['#e4c4a4', '#d8b494', '#c8a084', '#b48c74', '#9c7464', '#805c54', '#643c40'], BRASS = ['#fff4b8', '#e8b450', '#986428'], INKS = ['#e8503c', '#3c78d0', '#f0b030', '#40a070', '#9058b8'], NEED = 26, SEE = .9, OPEN = 6.2;
        const body = once(() => [0, 1].map(back => paint(76, 58, (x, y) => {
            const ax = abs(x), top = -26 + (ax / 30) ** 2 * 11, wide = 27 + (y + 26) * .16; if (ax > wide || y < top || y > 27) return null;
            if (back) for (let i = 0; i < 15; i++) { const bx = sin(i * 2.7) * 24, by = -14 + (i * 11) % 36, r = 3 + i % 4; if (hypot(x - bx, y - by) < r || abs(x - bx) < 1.2 && y > by && y < by + r * 2.6) return INKS[i % 5]; } // it has never seen its own back
            if (back) { if (abs(y - 2) < 1.6 && ax < 13) return SMOCK[6]; if (ax < .8 && y > 4) return SMOCK[7]; } else { if (ax < 8 - (y + 26) * .3) return '#40506c'; if (ax < .8 && y > 0) return SMOCK[6]; if (x > 8 && x < 20 && y > -6 && y < 4) return y < -4 ? SMOCK[6] : SMOCK[0]; if (x > 10 && x < 18 && y > -13 && y <= -6 && floor(x) % 3) return ['#d89c50', '#80502c', '#d89c50'][floor(x / 3) % 3]; }
            return tone(SMOCK, .16 + ax / 62 + (y + 26) / 120 + .08 * sin(ax * .7), x + 90, y + 90);
        })));
        const head = once(() => [0, 1].map(back => paint(44, 46, (x, y) => {
            const ax = abs(x), r = hypot(x / 15, (y - 1) / 19); if (ax > 14 && ax < 18 && abs(y - 2) < 5) return SKIN[4]; if (r > 1) return !back && y < -8 && hypot(ax - 15, y + 8) < 6 ? '#c8ccd8' : null;
            if (abs(y + 9) < 1.8) return BRASS[1]; if (back) return y > 9 ? tone(['#e8ecf4', '#a8b0c0', '#606880'], (y - 9) / 10 + ax / 40, x + 90, y + 90) : hypot(x - 5, y + 2) < 3.6 ? INKS[1] : tone(SKIN, .1 + r * .5, x + 90, y + 90);
            if (abs(y - 14 + ax * .16) < .9 && ax < 6) return SKIN[6]; if (ax < 2.6 && y > -1 && y < 9) return tone(SKIN, .3 + x / 14, x + 90, y + 90); return tone(SKIN, .08 + r * .42 + y / 70, x + 90, y + 90);
        })));
        const loupe = once(() => paint(20, 20, (x, y) => { const r = hypot(x, y); return r < 8 ? r > 6 ? tone(BRASS, (x + y + 12) / 24, x + 90, y + 90) : '#e8f8ff' : null; }));
        /* The glass it holds between itself and everybody. One bright reflection only, and a dim grain: a row of them strobes when it slides. */
        const pane = once(() => paint(96, 30, (x, y) => { if (abs(x) > 46 || abs(y) > 13) return null; if (abs(x) > 44 || abs(y) > 11) return BRASS[abs(y) > 11 && y < 0 || x < -44 ? 0 : 1]; const g1 = x + y * 1.4 + 22; if (g1 > 0 && g1 < 5 || g1 > 8 && g1 < 10) return '#a8c8d4'; return (floor(x + 90) + floor(y + 90) * 2) % 4 === 0 ? '#34586c' : (floor(x + 90) + floor(y + 90) * 2) % 4 === 2 ? '#24405a' : null; }, '#0c1420'));
        const hand = once(() => paint(14, 14, (x, y) => hypot(x / 5, y / 5) < 1 ? '#b8e0e8' : null)), rag = once(() => paint(26, 20, (x, y) => hypot(x / 10, y / 7) < 1 + .1 * sin(Math.atan2(y, x) * 6) ? tone(['#fff8e8', '#e0d0b8', '#a89080'], (x + y + 14) / 30, x + 90, y + 90) : null));
        const dots = {id: 'dots', tell: .8, length: 3.6, rest: .8, step(t, dt, api) { // one dot beside the other, in rows
            if (api.every(t, dt, .8 - api.level * .06)) { const row = floor(t / .8), gap = clamp(floor((api.ship - api.boss.x) / 16) + 3 + (row % 3 - 1), 0, 5); for (let i = 0; i < 7; i++) if (i !== gap && i !== gap + 1) api.shoot(-48 + i * 16 + (row & 1) * 6, 18, DOWN, 56); }
        }};
        const stroke = {id: 'stroke', tell: .8, length: 3.4, rest: .7, step(t, dt, api) { // one long brush stroke from side to side
            if (api.every(t, dt, .15 - api.level * .012)) { const u = t % 1.7 / 1.7, way = floor(t / 1.7) & 1 ? -1 : 1; if (u < .74) api.shoot(way * (-44 + 118 * u), 14, DOWN + way * .24, 76); }
        }};
        const swabs = {id: 'swabs', tell: .7, length: 3.6, rest: .8, step(t, dt, api) { if (api.every(t, dt, .8 - api.level * .08)) { const a = api.aim(0, 16); for (const i of [-1, 0, 1]) api.shoot(i * 12, 16, a + i * .3, 66, i ? undefined : {size: 2}); } }};
        const drips = {id: 'it runs', shows: 'rain', from: [[-34, 16], [34, 16], [0, 18]], tell: .9, length: 3.4, rest: 1, step(t, dt, api) { if (api.every(t, dt, .85 - api.level * .05)) { const i = floor(t / .85) % 3 - 1; api.launch('rain', i * 34, 16, DOWN); } }};
        const line = {id: 'a fine line', shows: 'ribbon', from: [[-34, 16], [34, 16]], tell: .9, length: 5, rest: 1, step(t, dt, api) { if (api.every(t, dt, 2.5)) { const left = floor(t / 2.5 + .5) & 1; api.launch('ribbon', left ? -34 : 34, 18, DOWN + (left ? .22 : -.22)); } }};
        const parts = [{id: 'back', x: 0, y: -4, w: 46, h: 70, weak: true}, {id: 'glass', x: 0, y: 12, w: 92, h: 26}, {id: 'front', x: 0, y: -10, w: 40, h: 40}], rest = b => { b.attack.t = min(b.attack.t, .2); };
        return {
            w: 96, h: 90, enter: 3, trick: true,
            hints: ['Nothing gets through the glass. It looks very hard at everything that is clean.', 'It cannot bear a stain. The wall behind it is still clean.', 'Shoot past it, beside it, until there is a big stain at the top. It turns to wipe it. Then shoot its back.'],
            move(t, phase, out) { out.x = 90 + 16 * sin(t * (phase ? .62 : .46)); out.y = 68 + 3 * sin(t * .9); },
            phases: [{hp: 40, parts, attacks: [swabs, drips, stroke]}, {hp: 46, parts, attacks: [dots, line, swabs, stroke]}],
            start(api) { const b = api.boss; if (!b.phase) b.care = {mode: 'work', t: 0, stuck: 0, dx: 0, from: 0, spot: 90, stain: 0, open: 0}; Object.assign(b.care, {mode: 'work', t: 0, stuck: 0, open: 0}); },
            steer(api, phase, out, dt) {
                const {boss: b, g} = api, s = b.care, k = g.k3; b.parts[0].alive = s.mode === 'wipe'; b.parts[1].alive = b.parts[2].alive = s.mode !== 'wipe'; if (b.entering || b.ease > 0) return;
                s.t += dt; if (s.mode !== 'wipe') s.stuck += dt;
                if (s.mode === 'work') { // how much, and where? Only what is not right behind it bothers it
                    s.dx -= s.dx * min(1, dt * 3); let all = 0, mean = 0; for (let r = 1; r < 6; r++) for (let c = 0; c < COLS; c++) { const v = k.coats[r * COLS + c], x = c * CELL + 3; if (v && abs(x - b.x) > 30) { all += v; mean += v * x; } }
                    s.stain = all / NEED; if (all >= NEED && s.t > 2) { s.mode = 'see'; s.t = 0; const left = mean / all; s.spot = clamp(left, 34, 146); let side = 0; for (let r = 1; r < 6; r++) for (let c = 0; c < COLS; c++) if (k.coats[r * COLS + c]) side += c * CELL + 3 < b.x ? -k.coats[r * COLS + c] : k.coats[r * COLS + c]; if (abs(s.spot - b.x) < 30) s.spot = side < 0 ? 34 : 146; api.emit('stain', s.spot, 16); }
                } else if (s.mode === 'see') { rest(b); s.from = s.dx; if (s.t >= SEE) { s.mode = 'wipe'; s.t = 0; s.open = OPEN + (api.level ? 0 : 1.5); s.stuck = 0; api.clear(); api.emit('turn', b.x, b.y, api.gain(1500)); } }
                else {
                    rest(b); s.open -= dt; const go = smooth(min(1, s.t / .7)), to = s.spot - out.x; s.dx = s.from + (to - s.from) * go; s.stain = max(0, s.open / OPEN);
                    if (s.t > 1) { const c = floor((s.spot + 26 * sin(s.t * 5)) / CELL); for (let r = 1; r < 6; r++) for (const x of [c - 1, c, c + 1]) if (x >= 0 && x < COLS) k.coats[r * COLS + x] = 0; }
                    if (s.t > 1 && api.every(s.t, dt, 1.4 - api.level * .14)) for (const side of [-1, 1]) api.shoot(side * 26, 14, api.aim(side * 26, 14) + side * .12, 58); // it wrings out the rag
                    if (s.open <= 0) { for (let i = COLS; i < COLS * 6; i++) k.coats[i] = 0; s.mode = 'work'; s.t = 0; api.emit('fold', b.x, b.y, 0); }
                }
                out.x += s.dx;
            },
            hit: (api, part) => part.id === 'back' ? '' : 'deflect', stuck: b => b.care.stuck,
            /* The pilot shoots past it, on the side with more room, or at its back. */
            targets(g, consider) { const b = g.boss, s = b.care; if (b.entering || !s) return; if (s.mode === 'wipe') consider(b.x, b.y, 0, 95, -1); else { const right = b.x < 90; consider(right ? 162 : 18, 14, 0, 92, -1); } },
            /* In its own shadow while it hurries across to the stain: the bright smock would flicker on the way. */
            dim: b => { const s = b.care; return !s ? 0 : s.mode === 'see' ? .68 * clamp((s.t - SEE + .25) * 4, 0, 1) : s.mode === 'wipe' ? .68 * clamp((1.05 - s.t) * 4, 0, 1) : 0; },
            draw(ctx, boss, t, calm) {
                const s = boss.care, {dying} = boss, x = boss.x, y = boss.y, back = s && s.mode === 'wipe' || dying > 0 ? 1 : 0, nod = calm ? 0 : round(sin(t * 1.3)), rub = back && !calm ? round(sin((s ? s.t : t) * 5) * 24) : 0;
                if (dying) { waver(ctx, body()[1], x, y + 16, dying * 20, t, dying); waver(ctx, head()[1], x, y - 26, dying * 12, t + 1, dying); return; }
                put(ctx, body()[back], x, y + 16); put(ctx, head()[back], x, y - 24 + nod);
                if (back) { ctx.fillStyle = DARK; for (let i = 0; i <= 8; i++) { const f = i / 8, ax = round(x + 24 + (rub - 10) * f), ay = round(y + 2 - 46 * f); ctx.fillRect(ax - 4, ay - 4, 9, 9); } ctx.fillStyle = '#acb6c8'; for (let i = 0; i <= 8; i++) { const f = i / 8; ctx.fillRect(round(x + 24 + (rub - 10) * f) - 3, round(y + 2 - 46 * f) - 3, 7, 7); } put(ctx, rag(), x + 14 + rub, max(18, y - 48)); return; }
                const seen = s && s.mode === 'see', lx = seen ? (s.spot < x ? -1 : 1) : clamp(((boss.ship || 90) - x) / 60, -1, 1); eye(ctx, x - 6, y - 26 + nod, 4, 3, 1, lx, seen ? -1 : .4, '#ffffff', '#58788c', DARK, SKIN[4]);
                put(ctx, loupe(), x + 6, y - 26 + nod); ctx.fillStyle = '#3c6880'; const big = seen ? 7 : 5; ctx.fillRect(round(x + 6 + lx * 2) - (big >> 1), round(y - 26 + nod + (seen ? -2 : 0)) - (big >> 1), big, big); ctx.fillStyle = DARK; ctx.fillRect(round(x + 6 + lx * 2) - 1, round(y - 26 + nod + (seen ? -2 : 0)) - 1, 3, 3);
                const gy = y + 14 + (calm ? 0 : round(sin(t * 1.1) * 2)); put(ctx, pane(), x, gy); for (const side of [-1, 1]) put(ctx, hand(), x + side * 44, gy + 2);
                if (seen) { const j = calm ? 0 : round(sin(t * 18)); ctx.fillStyle = DARK; ctx.fillRect(round(x) + 20 + j, round(y) - 46, 6, 15); ctx.fillStyle = '#ffe090'; ctx.fillRect(round(x) + 21 + j, round(y) - 45, 4, 8); ctx.fillRect(round(x) + 21 + j, round(y) - 35, 4, 3); }
                if (telling(boss)) gather(ctx, x, y + 18, boss.attack.p, t, '#ffd45c', 24);
            }
        };
    }

    /* ---------- What it looks like ---------- */

    /* Five tubes: light, body, shade, edge. The body stays under a luminance of .1: a wall is shot away and filled up many times a second, and must not flicker (shooter-flash.browser.cjs). */
    const TUBES = [['#c06450', '#98302e', '#702030', '#2a0e1a'], ['#5080c0', '#285298', '#1c3868', '#0a1430'], ['#b08838', '#7c541c', '#5c3c18', '#281a0c'], ['#48906c', '#226040', '#1a4838', '#0a1e18'], ['#8c68b8', '#643c8c', '#402860', '#180e28']];
    const look = {
        under(ctx, g) {
            const k = g.k3; if (!k || !k.on) return; const {coats, ink, age} = k, off = floor(k.off) - 6;
            for (let r = 0; r < ROWS; r++) { const y = r * CELL + off; if (y > 270) break;
                for (let c = 0; c < COLS; c++) {
                    const i = r * COLS + c, v = coats[i]; if (!v) continue; const x = c * CELL, tube = TUBES[ink[i]], up = r > 0 && coats[i - COLS], down = r < ROWS - 1 && coats[i + COLS], left = c > 0 && coats[i - 1], right = c < COLS - 1 && coats[i + 1];
                    /* Three coats shine, one shows the ground through it. */
                    ctx.fillStyle = v > 1 ? tube[1] : tube[2]; ctx.fillRect(x + (left ? 0 : 1), y, 6 - (left ? 0 : 1) - (right ? 0 : 1), 6); if (!up) { ctx.fillStyle = v > 1 ? tube[0] : tube[1]; ctx.fillRect(x + 1, y, 4, 1); } if (!left) { ctx.fillStyle = tube[3]; ctx.fillRect(x, y + 1, 1, 4); } if (!right) { ctx.fillStyle = tube[3]; ctx.fillRect(x + 5, y + 1, 1, 4); }
                    if (!down) { ctx.fillStyle = tube[3]; ctx.fillRect(x + 1, y + 5, 4, 1); if (v > 1 && (i * 5) % 3 === 0) { ctx.fillStyle = tube[1]; ctx.fillRect(x + 2, y + 5, 2, 4 + i % 3); ctx.fillStyle = tube[3]; ctx.fillRect(x + 2, y + 9 + i % 3, 2, 1); } }
                    if (v > 2) { if (!up) { ctx.fillStyle = '#fff6e4'; ctx.fillRect(x + 1 + i % 3, y + 1, 2, 1); } else if ((c * 5 + r * 3 + (r * c >> 2)) % 7 < 2) { ctx.fillStyle = tube[0]; ctx.fillRect(x, y + 1 + c % 4, 5, 1); } else if ((c * 3 + r * 5) % 11 < 2) { ctx.fillStyle = tube[2]; ctx.fillRect(x + 1, y + 3, 5, 1); } } else if (v === 1) { ctx.fillStyle = tube[3]; ctx.fillRect(x + 1 + i % 4, y + 2 + i % 3, 1, 1); ctx.fillRect(x + 4 - i % 3, y + 4 - i % 2, 1, 1); }
                    if (age[i] > DRY - 1.2 && !k.pour) { ctx.fillStyle = tube[3]; ctx.fillRect(x + 1, y + 2 + i % 2, 3, 1); ctx.fillRect(x + 3, y + 3, 1, 2); } // it cracks before it goes
                } }
        },
        over(ctx, g, time, calm) {
            const s = g.boss.on && !g.boss.dying && !g.boss.entering && g.boss.care; if (!s) return; // how much the stain bothers it: a little palette knife that fills
            if (s.mode === 'work' && s.stain > 0) { const n = min(8, floor(s.stain * 8)), x = round(g.boss.x) - 24, y = round(g.boss.y) - 50; ctx.fillStyle = '#07040f'; ctx.fillRect(x - 1, y - 1, 49, 4); for (let i = 0; i < 8; i++) { ctx.fillStyle = i < n ? '#ff9c80' : '#3c4460'; ctx.fillRect(x + i * 6, y, 5, 2); } }
        }
    };
    return {paint: true, rules, boss, look};
});

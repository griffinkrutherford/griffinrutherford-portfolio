/*
 * Sideways: the picture turns by a quarter, and the fight goes on from there. The game itself is played as always, with its up
 * and its down; only what is seen and what the hands mean are turned (view, pen and hands, called by shooter.js).
 *   turn   {first, every, way}  the picture turns by itself, with two seconds of warning
 *   tip    it turns when the ship stays in one of the two lit corners
 * What is loose slides to where down really is: the crowd a little, items and furniture all the way.
 * g.k3: q (quarters turned, 0 to 3), from, way, p (how far the present turn is, 1 when done), turn (as one number, for the sky), warn, hold (how long in a corner), side
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK3.add('k3c', make());
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, min, max, round, floor, hypot, PI} = Math, clamp = (v, low, high) => v < low ? low : v > high ? high : v, W = 180, H = 270;
    /* Where x, y of the game is seen: x' = a x + c y + e, y' = b x + d y + f. The picture is taller than wide, so a quarter turn also stretches. */
    const VIEWS = [[1, 0, 0, 1, 0, 0], [0, 1.5, -2 / 3, 0, 180, 0], [-1, 0, 0, -1, 180, 270], [0, -1.5, 2 / 3, 0, 0, 270]];
    const DOWNX = [0, 1, 0, -1], DOWNY = [1, 0, -1, 0], LASTS = .9, WARN = 2, DWELL = .55;

    function rules(g, {STATES, WING, emit, knock}) {
        const {ship} = g, slid = new Float32Array(200), k = {on: false, q: 0, from: 0, way: 1, p: 1, turn: 0, warn: 0, hold: 0, side: 0, own: false, turned: 0, now: new Float32Array(6)};
        let at = 0, rest = 0, told = false;
        function go(way) { k.from = k.q; k.way = way; k.q = (k.q + way + 4) % 4; k.p = 0; k.turned++; emit('turnover', ship.x, ship.y, way); for (const b of g.bullets) if (b.on && !b.safe) b.on = false; } // whatever was in the air falls out of the picture
        function begin() { k.on = !!(g.rules.turn || g.rules.tip); if (!k.on) { k.q = 0; k.p = 1; return; } k.own = !!g.rules.tip; if (k.q) { k.from = k.q; k.way = k.q > 2 ? 1 : -1; k.q = k.q === 2 ? 1 : 0; k.p = 0; k.home = true; } k.warn = 0; k.hold = 0; k.side = 0; at = 0; rest = 1; told = false; slid.fill(0); }
        return {
            state: k, begin,
            step(dt) {
                if (!k.on) return; if (k.p < 1) k.p = min(1, k.p + dt / LASTS); else if (k.home) { k.home = false; if (k.q) { k.from = k.q; k.way = -1; k.q = 0; k.p = 0; } }
                const soft = k.p * k.p * (3 - 2 * k.p); k.turn = k.from + k.way * soft; if (k.p >= 1) k.turn = k.q;
                if (g.state !== 'play') { k.warn = k.hold = 0; return; } rest -= dt;
                const own = g.rules.turn;
                if (own) { const next = own.first + at * own.every, left = next - g.stageTime; k.side = own.way[at % own.way.length]; k.warn = left < WARN && left > 0 ? left : 0; if (k.warn && !told) { told = true; emit('tilt', 90, 200, k.side); } if (left <= 0) { at++; told = false; go(k.side); } }
                else {
                    const side = ship.x - (ship.ships > 1 ? WING : 0) < 15 ? -1 : ship.x + (ship.ships > 2 ? WING : 0) > 165 ? 1 : 0, busy = g.boss.on && (g.boss.entering > 0 || g.boss.dying > 0 || g.boss.ease > 0);
                    if (side && side === k.side && ship.y > 224 && ship.dead <= 0 && ship.taken <= 0 && k.p >= 1 && rest <= 0 && !busy) { if (!k.hold) emit('tilt', ship.x, ship.y, side); k.hold += dt; if (k.hold >= DWELL) { k.hold = 0; rest = 1.1; go(side); } } else k.hold = 0; k.side = side;
                }
                for (const item of g.items) if (item.on && !item.high) item.x = clamp(item.x + DOWNX[k.q] * 26 * dt, 12, W - 12);
            },
            bullet() { return k.on && k.p < .85; },
            creature(e, dt) {
                if (!k.on || e.state === STATES.OFF) return;
                if (e.role === 'rock') { // furniture falls down, wherever that is now
                    if (e.t <= dt * 1.5) { const lane = clamp(e.x, 0, 180); e.ox = lane; if (k.q === 1 || k.q === 3) { e.x = k.q === 1 ? -11 : W + 11; e.y = 74 + lane; } else if (k.q === 2) e.y = H + 11; }
                    const fast = 58; e.y -= e.vy * dt; e.x += DOWNX[k.q] * fast * dt; e.y += DOWNY[k.q] * fast * dt; e.vx = DOWNX[k.q] * fast; const vy = DOWNY[k.q] * fast; if (e.x < -14 || e.x > W + 14 || e.y < -16 || e.y > H + 14) { e.state = STATES.OFF; return; }
                    for (const o of g.enemies) if (o !== e && o.state !== STATES.OFF && o.role !== 'rock' && o.hurt <= 0 && abs(o.x - e.x) < 15 && abs(o.y - e.y) < 15) { emit('bonk', o.x, o.y, 0, o.role); knock(o, 2); } e.vy = vy; return;
                }
                /* The crowd keeps its place as well as it can. */
                const loose = e.state === STATES.PATH ? 40 : e.state === STATES.SLOT ? 20 : 0, to = DOWNX[k.q] * loose; if (!loose) { slid[e.n] = 0; return; } if (e.t <= dt * 1.5) slid[e.n] = 0;
                slid[e.n] += clamp(to - slid[e.n], -70 * dt, 70 * dt); e.x = clamp(e.x + slid[e.n], Math.min(e.x, 9), Math.max(e.x, 171));
                if (k.p < 1 && (e.state === STATES.SLOT || k.own && e.state === STATES.PATH)) { const wide = sin(k.p * PI) * (16 + e.n * 7 % 5 * 13); e.x = clamp(e.x + wide * cos(e.n * 2.4), 9, W - 9); e.y = clamp(e.y + wide * sin(e.n * 2.4), 12, 190); } // while the picture turns each takes its own way: one after another over the same spot, they would flicker
            }
        };
    }

    /* ---------- Seen from another side ---------- */

    /* Where the point is now, with the turn under way. */
    function place(k, x, y, out) {
        const a = VIEWS[k.p < 1 ? k.from : k.q], b = VIEWS[k.q], f = k.calm ? (k.p < .5 ? 0 : 1) : k.p < 1 ? k.p * k.p * (3 - 2 * k.p) : 1, m = i => a[i] + (b[i] - a[i]) * f;
        out.x = m(0) * x + m(2) * y + m(4); out.y = m(1) * x + m(3) * y + m(5); return out;
    }
    const facing = k => k.p < .5 ? k.from : k.q;
    /* A pen that draws at the place where things are seen. Pictures and squares are turned by whole quarters, so every pixel stays one. */
    function pen() {
        const spot = {x: 0, y: 0}; let to = null, k = null, quarter = 0;
        const lay = (x, y, w, h, wide = w, tall = h) => { // the middle goes to its new place; w x h is what is drawn there
            place(k, x + w / 2, y + h / 2, spot); const odd = quarter & 1, l = round(spot.x - (odd ? tall : wide) / 2), t = round(spot.y - (odd ? wide : tall) / 2);
            if (quarter === 0) to.setTransform(1, 0, 0, 1, l, t); else if (quarter === 1) to.setTransform(0, 1, -1, 0, l + tall, t); else if (quarter === 2) to.setTransform(-1, 0, 0, -1, l + wide, t + tall); else to.setTransform(0, -1, 1, 0, l, t + wide);
        };
        const it = {
            use(ctx, state, calm) { to = ctx; k = state; k.calm = calm; quarter = facing(k); return it; }, get flat() { return to; },
            get canvas() { return to.canvas; }, get fillStyle() { return to.fillStyle; }, set fillStyle(v) { to.fillStyle = v; }, get globalAlpha() { return to.globalAlpha; }, set globalAlpha(v) { to.globalAlpha = v; }, get globalCompositeOperation() { return to.globalCompositeOperation; }, set globalCompositeOperation(v) { to.globalCompositeOperation = v; },
            save() { to.save(); }, restore() { to.restore(); }, createPattern(a, b) { return to.createPattern(a, b); },
            drawImage(art, ...a) {
                const cut = a.length > 4, [x, y] = cut ? a.slice(4) : a, w = cut ? a[6] : a[2] ?? art.width, h = cut ? a[7] : a[3] ?? art.height; if (w >= 170 && h >= 170) { if (cut) to.drawImage(art, ...a); else to.drawImage(art, x, y, w, h); return; }
                lay(x, y, w, h); if (cut) to.drawImage(art, a[0], a[1], a[2], a[3], 0, 0, w, h); else to.drawImage(art, 0, 0, w, h); to.setTransform(1, 0, 0, 1, 0, 0);
            },
            fillRect(x, y, w, h) {
                if (w >= 170 && h >= 170) { to.fillRect(x, y, w, h); return; }
                if (k.p < 1 && !k.calm && max(w, h) > 24 && min(w, h) <= 24) { const cut = 4; if (h > w) for (let n = 0; n < h; n += cut) it.fillRect(x, y + n, w, min(cut, h - n)); else for (let n = 0; n < w; n += cut) it.fillRect(x + n, y, min(cut, w - n), h); return; } // a long beam turns piece by piece, or it would stand straight across the others
                const odd = quarter & 1, wide = odd && w > 24 ? round(w * 1.5) : w, tall = odd && h > 24 ? round(h * 2 / 3) : h; lay(x, y, w, h, wide, tall); to.fillRect(0, 0, wide, tall); to.setTransform(1, 0, 0, 1, 0, 0);
            },
            /* Something of many pieces: it is turned as one round its middle (or only moved, if it should stay upright) and drawn with the plain pen. */
            hold(x, y, upright) {
                x = round(x); y = round(y); place(k, x, y, spot); const l = round(spot.x), t = round(spot.y), q = upright ? 0 : quarter;
                if (q === 0) to.setTransform(1, 0, 0, 1, l - x, t - y); else if (q === 1) to.setTransform(0, 1, -1, 0, l + y, t - x); else if (q === 2) to.setTransform(-1, 0, 0, -1, l + x, t + y); else to.setTransform(0, -1, 1, 0, l - y, t + x); return to;
            },
            free() { to.setTransform(1, 0, 0, 1, 0, 0); }
        };
        return it;
    }
    /* The keys stay true: right is right on the screen, whatever the game calls it. */
    const meant = [0, 0];
    function hands(g, input) {
        const k = g.k3; if (!k || !k.on) return; const q = facing(k); if (!q) return; const {move, climb, drag, lift} = input; meant[0] = move; meant[1] = climb; input.hand = meant; // shooter.js puts them back after the step
        if (q === 1) { input.move = -climb; input.climb = move; input.drag = -lift / 1.5; input.lift = drag * 1.5; } else if (q === 2) { input.move = -move; input.climb = -climb; input.drag = -drag; input.lift = -lift; } else { input.move = climb; input.climb = -move; input.drag = lift / 1.5; input.lift = -drag * 1.5; }
    }

    /* ---------- Good Posture ---------- */

    function boss({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, limb, lump, DARK}) {
        const DOWN = PI / 2, TAIL = ['#8c90b8', '#484c78', '#262848', '#12142c'], SKIN = ['#ecd0b4', '#e0c0a4', '#d0ac92', '#bc9680', '#a47e6c', '#88645a', '#6c4448'], CHINA = ['#ffffff', '#dce8f8', '#98b0d0', '#506890'], DISH = ['#b8c8e0', '#a4b4d0', '#90a2c0', '#7c8eae', '#687a9c', '#54668a', '#405274'], SILVER = ['#c0cad8', '#aeb8c8', '#9ca6b8', '#8892a6', '#747e94', '#606a82', '#4a546c'] /* close steps: what sways must not flicker */, TOWER = 9, OPEN = 6.8, SWAY = 5;
        /* The butler is the dinner service itself: a teapot for a head, its spout held high, a sugar bowl for a belly, spoons for arms and one gravy boat to stand on.
           Blue flowers have been painted on it by hand. worn 0..2: whole, glued, taped. */
        const PORC = ['#c8d2de', '#b4c0d2', '#9eacc4', '#8694b2', '#6c7a9c', '#525e82'], GLAZE = ['#7888c0', '#586aa8', '#44548e', '#344072', '#262e58'], GOLD = ['#f0d080', '#d0a050', '#94683c'];
        const foot = limb([[4, 17, 4], [3, 24, 5]]), nose = limb([[-9, 5, 5.4], [-17, 2, 4], [-20, -7, 3], [-26, -13, 2.6]]), flower = (x, y, px, py) => { const r = hypot(x - px, y - py); return r < 1.2 ? GOLD[0] : r < 3 + sin(Math.atan2(y - py, x - px) * 5) ? GLAZE[1] : null; };
        const body = once(() => [0, 1, 2].map(worn => once(() => paint(78, 62, (x, y) => {
            const plate1 = hypot((x - 1) / 24, (y + 19) / 4.4); if (plate1 < 1) return plate1 > .84 ? GLAZE[1] : tone(PORC, .2 + (x + 24) / 90 + (y + 19) / 14, x + 90, y + 90); // a saucer for a collar
            const belly = hypot((x - 1) / 21, (y - 1) / 17); if (belly < 1 && y > -16 && y < 15) { if (abs(y + 7) < 1.2) return GOLD[1]; const f = flower(x, y, -9, 3) || flower(x, y, 11, 6); if (f) return f; if (worn && abs(x - 6 - 2 * sin(y * .9)) < .8 && y > -6) return GOLD[0]; return tone(PORC, .1 + (x + 20) / 58 + (y + 16) / 70, x + 90, y + 90); }
            if (foot(x, y)) return tone(PORC, .5 + x / 20, x + 90, y + 90); const top = 24 - (x < -8 ? (x + 8) * -.32 : 0) + (x > 8 ? (x - 8) * -.4 : 0), low = 29.5 - max(0, abs(x) - 12) * .3; // the gravy boat
            if (hypot((x - 19) / 5, (y - 23) / 4.6) < 1 && hypot((x - 19) / 2.6, (y - 23) / 2.2) > 1 && x > 13) return PORC[3]; return x > -23 && x < 16 && y > top && y < low ? y < top + 1.6 ? GLAZE[1] : tone(PORC, .2 + (x + 22) / 60 + (y - 22) / 30, x + 90, y + 90) : null;
        }))));
        /* It has never once looked down. shock: the lid flies up. */
        const face = once(() => [0, 1].map(shock => [0, 1, 2].map(worn => once(() => paint(64, 54, (x, y) => {
            const lid = y + (shock ? 7 : 0), spout = nose(x, y); if (hypot((x - 1) / 2.8, (lid + 21) / 2.8) < 1) return GOLD[lid < -21 ? 0 : 1]; if (lid > -19 && lid < -12 && hypot((x - 1) / 12, (lid + 12) / 7) < 1) return lid > -13.4 ? GLAZE[1] : tone(PORC, .1 + (x + 12) / 34 + (lid + 19) / 30, x + 90, y + 90); if (shock && y > -18 && y < -11 && abs(x - 1) < 10) return DARK;
            const w = 11 + 6.6 * sin(clamp((y + 13) / 31) * PI * .82), pot = y > -13 && y < 18 && abs(x - 1) < w;
            if (abs(x + 14 - (y - 11) * -.5) < 6 - abs(y - 11) * 1.4 || pot && abs(x + 3 - (y - 11) * .5) < 6 - abs(y - 11) * 1.4) return GLAZE[3]; // a moustache, painted on
            if (hypot((x - 19) / 8, (y - 2) / 10) < 1 && hypot((x - 19) / 4.6, (y - 2) / 6.4) > 1 && x > 14) return tone(PORC, .4 + (y + 8) / 40, x + 90, y + 90); // its ear
            if (spout && (!pot || x < -8)) return spout.u > 2.7 ? GOLD[1] : tone(PORC, .22 + spout.nx * .1 + spout.ny * .24, x + 90, y + 90); if (!pot) return null;
            if (shock ? hypot((x + 3) / 3, (y + 3) / 3.6) < 1 : abs(y + 3 - (x + 3) ** 2 * -.06) < .8 && abs(x + 3) < 4.4) return shock && hypot((x + 3.6) / 1.5, (y + 2.6) / 1.8) > 1 ? '#f0f4f8' : GLAZE[4]; if (abs(y + 9 - (shock ? -1.4 : 0) + (x + 3) * .16) < .9 && abs(x + 3) < 4.6) return GLAZE[3]; // one eye, closed for dignity
            const f = flower(x, y, 11, 9) || flower(x, y, 9, -6); if (f) return f; if (worn && abs(x - 7 + 2 * sin(y * .8) - y * .2) < .7 && y > -4) return GOLD[0]; if (worn > 1 && abs(x + 1) < 5 && abs(y + 10.5 + x * .1) < 1.7) return '#f0b490'; // glued with gold, and a plaster
            return tone(PORC, .08 + (x + 16) / 48 + (y + 13) / 80 + (lump(x + 90, y + 90, 6) - .5) * .12, x + 90, y + 90);
        })))));
        const plate = once(() => paint(48, 10, (x, y) => { const ax = abs(x), r = hypot(x / 21, y / 3); return r < 1 ? (y < -.6 && r < .72 ? DISH[5] : tone(DISH, .1 + ax / 40 + (y + 3) / 12, x + 90, y + 90)) : null; })), cup = once(() => paint(24, 14, (x, y) => { if (x > 7 && hypot(x - 8, y) < 3.6 && hypot(x - 8, y) > 1.6) return CHINA[2]; const wide = 8 - max(0, y) * .5; return abs(x) < wide && abs(y) < 5 ? abs(y + 1) < 1 ? '#5c78d8' : tone(CHINA, .1 + (x + 8) / 26, x + 90, y + 90) : null; }));
        const tray = once(() => paint(100, 16, (x, y) => { const ax = abs(x); if (ax > 47 || abs(y) > 6 - (ax > 42 ? ax - 42 : 0)) return null; if (abs(y) > 4.4) return SILVER[y < 0 ? 0 : 6]; if ((x + y * 2 + 200) % 38 < 5) return SILVER[0]; return tone(SILVER, .22 + (y + 6) / 22 + ax / 130, x + 90, y + 90); })), glove = once(() => [-1, 1].map(side => paint(22, 18, (x, y) => { const u = x * side; if (u > 4.5 && hypot(u - 6, y) < 4 && hypot(u - 6, y) > 1.8) return PORC[2]; const w = 4 + (y + 7) * .24; return abs(y) < 7 && abs(u) < w ? y > 4.6 ? GOLD[1] : abs(y) < 1 ? GLAZE[1] : tone(PORC, .1 + (x + 8) / 24, x + 90, y + 90) : null; })));
        const saucers = {id: 'saucers', tell: .8, length: 3.6, rest: .8, step(t, dt, api) { // dealt like cards, left and right in turn
            if (api.every(t, dt, .22 - api.level * .02)) { const n = floor(t / .22), side = floor(n / 5) & 1 ? 1 : -1; api.shoot(side * 40, 22, DOWN + side * (.62 - .27 * (n % 5)), 68, n % 5 === 2 ? {size: 2} : undefined); }
        }};
        const bows = {id: 'a small bow', tell: .9, length: 3.8, rest: .8, step(t, dt, api) { // a row that leaves the way he points
            if (api.every(t, dt, 1.25 - api.level * .1)) { const n = 6 + (api.level > 1), gap = floor(api.random() * (n * 2 - 1)) - n + 1; for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 24, DOWN + i * 1.25 / n, 56); }
        }};
        const spoons = {id: 'spoons', tell: .7, length: 3.4, rest: .7, step(t, dt, api) { if (api.every(t, dt, .7 - api.level * .06)) { const a = api.aim(0, 20); api.shoot(-10, 20, a - .1, 74); api.shoot(10, 20, a + .1, 74); if (api.level > 1) api.shoot(0, 20, a, 58, {size: 2}); } }};
        const china = {id: 'the good china', shows: 'moon', from: [[-40, 18], [40, 18]], tell: .9, length: 3.8, rest: 1, step(t, dt, api) { if (api.every(t, dt, 1.8)) { const side = floor(t / 1.8) & 1 ? 1 : -1; api.launch('moon', side * 40, 20, DOWN - side * .3); } }};
        const hops = {id: 'sugar', shows: 'skip', from: [[-34, 20], [34, 20]], tell: .9, length: 3.4, rest: 1, step(t, dt, api) { if (api.every(t, dt, .75 - api.level * .05)) { const n = floor(t / .75), side = n & 1 ? 1 : -1; api.launch('skip', side * 34, 20, DOWN - side * (.7 + .15 * sin(n * 2))); } }};
        const parts = [{id: 'face', x: 0, y: 8, w: 34, h: 40, weak: true}, {id: 'tray', x: 0, y: 30, w: 94, h: 14}, {id: 'body', x: 0, y: 12, w: 40, h: 40}], rest = b => { b.attack.t = min(b.attack.t, .2); };
        return {
            w: 100, h: 96, enter: 3, trick: true,
            hints: ['Its tray turns every shot. It has never dropped a plate, as long as the room stands still.', 'The two corners beside you are lit. Stay in one, and the picture turns.', 'Stay in a lit corner until the picture has turned twice, quickly. The tower falls. Then shoot the face.'],
            move(t, phase, out) { out.x = 90 + (phase ? 22 : 15) * sin(t * .5); out.y = 72 + 3 * sin(t * .8); },
            phases: [{hp: 40, parts, attacks: [spoons, hops, saucers]}, {hp: 46, parts, attacks: [bows, china, saucers, spoons]}],
            start(api) { const b = api.boss; if (!b.phase) b.poise = {mode: 'work', t: 0, stuck: 0, sway: 0, seen: 0, open: 0, way: 1}; Object.assign(b.poise, {mode: 'work', t: 0, stuck: 0, sway: 0, seen: api.g.k3 ? api.g.k3.turned : 0}); },
            steer(api, phase, out, dt) {
                const {boss: b, g} = api, s = b.poise, k = g.k3; b.parts[0].alive = s.mode === 'open'; b.parts[1].alive = b.parts[2].alive = s.mode !== 'open'; if (b.entering || b.ease > 0) { s.seen = k.turned; return; }
                s.t += dt; if (s.mode !== 'open') s.stuck += dt;
                if (s.mode === 'work') {
                    s.sway = max(0, s.sway - dt); if (k.turned === s.seen) return; s.seen = k.turned; s.way = k.way;
                    if (s.sway > 0) { s.mode = 'open'; s.t = 0; s.open = OPEN + (api.level ? 0 : 1.5); s.stuck = 0; s.sway = 0; b.hurt = 1; b.hp -= 4; api.clear(); api.emit('smash', b.x, b.y - 20, api.gain(1500)); } else { s.sway = SWAY + (s.stuck > 60 ? 3 : 0); api.emit('sway', b.x, b.y - 30, 0); }
                } else { rest(b); s.seen = k.turned; s.open -= dt; if (s.t > 1 && api.every(s.t, dt, 1.5 - api.level * .15)) for (const side of [-1, 1]) api.shoot(side * 22, 16, api.aim(side * 22, 16) + side * .14, 56); if (s.open <= 0) { s.mode = 'work'; s.t = 0; api.emit('fold', b.x, b.y, 0); } }
            },
            hit: (api, part) => part.id === 'face' ? '' : 'deflect', stuck: b => b.poise.stuck, lure: (b, p) => p.id === 'face' ? 95 : 55,
            /* A careful player: into the nearer corner, and there until the tower is down. */
            hand(g, input) { const s = g.boss.poise, k = g.k3; if (!s || g.boss.entering || s.mode === 'open' || s.t < 1.5) return; for (const b of g.bullets) if (b.on && !b.safe && abs(b.y - g.ship.y) < 34 && abs(b.x - g.ship.x) < 13 && g.ship.safe <= 0) return; input.move = g.ship.x < 90 ? -1 : 1; if (k.hold) input.climb = min(0, input.climb); },
            /* The lights go down on it while the room turns: bright china sweeping through the picture would flicker. */
            dim: b => b.k3p < 1 ? .72 * min(1, 2.4 * sin(PI * b.k3p)) : 0,
            draw(ctx, boss, t, calm) {
                const s = boss.poise, {dying} = boss, x = boss.x, y = boss.y, worn = min(2, (boss.phase || 0) + (boss.hp < boss.maxHp * .5 ? 1 : 0)), open = s && s.mode === 'open' || dying > 0, lean = s && s.sway > 0 && !calm ? sin(t * 2.8) * min(1, s.sway / 2) : 0;
                /* In the end it takes off its lid to everybody, and the cupboard may have it back. */
                if (dying) { const k = max(0, (dying - .5) / .5); if (k) { waver(ctx, body()[2](), x, y + 38, 0, t, k); waver(ctx, face()[1][2](), x, y + 4, 0, t + 1, k); } else { put(ctx, body()[2](), x, y + 38); put(ctx, face()[1][2](), x, y + 4); } return; }
                put(ctx, body()[worn](), x, y + 38); put(ctx, face()[open || s && s.sway > 0 ? 1 : 0][worn](), x + round(lean * 2), y + 4 + (calm || open ? 0 : round(sin(t * 1.1) * .7)));
                const fell = open && s ? max(0, s.t - .6) : 0 /* once the picture has come to rest */, q = boss.k3q || 0, dx = [0, 1, 0, -1][q], dy = [1, 0, -1, 0][q], back = open && s && s.open < .7 ? 1 - s.open / .7 : 0;
                for (let i = 0; i < TOWER; i++) { // plates, and a cup here and there; loose, they fall where down is
                    const art = i % 3 === 2 ? cup() : plate(), wide = round(lean * i * i * .15); let px = x + wide, py = y - 18 - i * 4.1 - (i > 2 ? 2 : 0) - (i > 5 ? 2 : 0);
                    if (open && !back) { const f = max(0, fell - i * .05), out = (i % 2 ? 1 : -1) * (22 + i * 8) * min(1, f * 3), drop = 170 * f * f; // apart, so that they do not pass one after the other over the same place: that would flicker
                        px += (dy ? out : 0) + dx * drop; py += (dx ? out : 0) + dy * drop; if (f > 1.6) continue; } else if (back) py -= (1 - back) * 40;
                    if (back && back * TOWER < i) continue; put(ctx, art, px, py);
                }
                if (open) { const off = min(1, fell * 2.4) * (1 - back); put(ctx, tray(), x + dx * off * 60, y + 30 + (dx ? 0 : off * 30)); if (off < 1) for (const side of [-1, 1]) put(ctx, glove()[side < 0 ? 0 : 1], x + side * 34, y + 32); else for (const side of [-1, 1]) put(ctx, glove()[side < 0 ? 0 : 1], x + side * 27, y + 16); }
                else { put(ctx, tray(), x, y + 30 + round(lean * 2)); for (const side of [-1, 1]) put(ctx, glove()[side < 0 ? 0 : 1], x + side * 34, y + 33 + round(lean * 2 * side)); }
                if (telling(boss)) gather(ctx, x, y + 28, boss.attack.p, t, '#ffd864', 24);
            }
        };
    }

    /* ---------- What it looks like ---------- */

    const ARROW = ['....KKKK....', '..KKCCCCKK..', '.KCCCCCCCCK.', '.KCCKKKKCCKK', 'KCCK....KCCK', 'KCCK..KKKCCK', 'KCCK.KCCCCCC', '.KK...KCCCCK', '.......KCCK.', '........KK..'];
    let arrows = null; const spot = {x: 0, y: 0};
    /* The same arrow twice as large in the game's own pixels: its steps are rounded off (each corner looks at its two neighbors). */
    const bigger = []; function large(way) {
        const n = way < 0 ? 1 : 0; if (bigger[n]) return bigger[n]; const c = bigger[n] = document.createElement('canvas'), x = c.getContext('2d'); c.width = 24; c.height = 20;
        const at = (i, j) => ARROW[j]?.[i] || '.';
        for (let j = 0; j < 10; j++) for (let i = 0; i < 12; i++) for (const [q, r] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const across = at(i + q * 2 - 1, j), along = at(i, j + r * 2 - 1), own = across === along && at(i - q * 2 + 1, j) !== along && at(i, j - r * 2 + 1) !== across ? across : at(i, j); if (own === '.') continue; x.fillStyle = own === 'K' ? '#0c0a20' : '#ffe080'; x.fillRect(n ? 23 - i * 2 - q : i * 2 + q, j * 2 + r, 1, 1); }
        return c;
    }
    function arrow(way, bright) { // round to the right, or to the left
        if (!arrows) arrows = [0, 1, 2, 3].map(n => { const c = document.createElement('canvas'); c.width = 12; c.height = 10; const x = c.getContext('2d'); ARROW.forEach((row, j) => [...row].forEach((q, i) => { if (q === '.') return; x.fillStyle = q === 'K' ? '#0c0a20' : n & 2 ? '#ffe080' : '#8c84c0'; x.fillRect(n & 1 ? 11 - i : i, j, 1, 1); })); return c; });
        return arrows[(way < 0 ? 1 : 0) + (bright ? 2 : 0)];
    }
    const look = {
        under(pen, g) { const b = g.boss, k = g.k3; if (b.on && k) { b.k3q = facing(k); b.k3p = k.p; } },
        over(pen, g, time, calm) {
            const k = g.k3; if (!k || !k.on || g.state !== 'play') return; const ctx = pen.flat || pen, lit = calm || floor(time * 3) & 1;
            if (k.own) for (const side of [-1, 1]) { // the lit corners, wherever they are seen now
                const here = k.side === side && k.hold > 0, x0 = side < 0 ? 4 : 176; place(k, x0 + (side < 0 ? 8 : -8), 262, spot); const x = clamp(round(spot.x), 9, 171), y = clamp(round(spot.y), 14, 262); window.ShooterPixels.veil(ctx, '#ffe080', here ? .5 : .18, x - 9, y - 8, 18, 16); ctx.drawImage(arrow(side, here || lit), x - 6, y - 6);
                if (here) { ctx.fillStyle = '#0c0a20'; ctx.fillRect(x - 9, y + 6, 18, 4); ctx.fillStyle = '#ffe080'; ctx.fillRect(x - 8, y + 7, round(16 * k.hold / DWELL), 2); }
            }
            if (k.warn > 0) { const n = Math.ceil(k.warn * 2); ctx.fillStyle = '#0c0a20'; ctx.fillRect(68, 6, 44, 25); ctx.fillStyle = '#ffe080'; ctx.fillRect(68, 6, 44, 1); ctx.fillRect(68, 30, 44, 1); ctx.drawImage(large(k.side), 78, 9); for (let i = 0; i < 4; i++) { ctx.fillStyle = i < n ? '#ffe080' : '#403868'; ctx.fillRect(71, 10 + i * 5, 3, 3); ctx.fillRect(106, 10 + i * 5, 3, 3); } }
        }
    };
    return {side: true, rules, boss, look, pen: pen(), hands, place};
});

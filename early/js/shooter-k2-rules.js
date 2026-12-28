/*
 * The rules of three more worlds, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 * OWN holds one maker for each world. What it returns are hooks; the core calls those that are there:
 *   begin, step(dt, input)      a stage begins; every step, after the ship has moved
 *   holds, fired(volley)        true: the ship cannot fire now; it has just fired
 *   shot(s, dt), bullet(b, dt)  a shot before it meets anything, a bullet after it has moved; true: it is gone
 *   killed(e), mute(e)          somebody was beaten; true: this one does not shoot now
 *   launch(kind, ...)           sends one of this world's own attacks on its way
 *   waits                       true: the stage is not over yet
 *   goal(g, worth, gap), hand(g, input, sure)   what the pilot flies to, and what it does with its hands
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK2Rules = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, atan2, hypot, min, max, floor, PI} = Math, TAU = PI * 2, DOWN = PI / 2, W = 180, H = 270, SHIP_Y = 246;
    const clamp = (v, low, high) => v < low ? low : v > high ? high : v, pool = (n, make) => Array.from({length: n}, make);

    /* ---------- The Fever Kitchen: firing heats the ship ---------- */

    const HOT = .62, PER_SHOT = .078, WHISTLE = 1.1, BURNT = 1.7, SETTING = 5, COLUMN = 13, BROTH = 300; // SETTING: so many plates ring the bell; BROTH: where the soup starts
    function kitchen(g, {emit, random, shoot, struck, gain, unlink}) {
        const {ship} = g, heat = g.heat = {v: 0, idle: 9, whistle: 0, out: 0, warm: 0, served: 0, bell: 0, steamed: 0, soup: 0, over: 0, burnt: 0};
        const steam = g.steam = pool(2, () => ({on: false, x: 90, t: 0, tell: 0, hold: 0})), plates = g.plates = pool(8, () => ({on: false, x: 0, y: 0, t: 0, what: 0}));
        let next = 0, vent = 0, struckHot = false, doughs = 0, rest = false;

        /* A burner lets go: first it bubbles, then a column of steam stands there for a while. */
        function puff(x, tell = 1, hold = 3) { const s = steam[vent = (vent + 1) % 2]; s.on = true; s.x = clamp(x, 20, W - 20); s.t = 0; s.tell = tell; s.hold = hold; emit('vent', s.x, 236); }
        const blows = s => s.on && s.t > s.tell;
        function plate(e) { for (const p of plates) if (!p.on) { p.on = true; p.x = e.x; p.y = e.y; p.t = 0; p.what = e.role === 'wing' || e.role === 'drifter' ? 1 : e.role === 'heavy' || e.role === 'captor' ? 2 : e.role === 'splitter' ? 3 : 0; return; } }
        function serve(p) {
            p.on = false; heat.served++; heat.v = max(0, heat.v - .22); emit('plate', p.x, p.y, gain(300 * g.multiplier));
            if (heat.served % SETTING) return;
            heat.bell = 1.6; heat.v = 0; heat.whistle = 0; emit('bell', ship.x, ship.y, gain(1000)); // everybody is served: what was in the air is only peas
            for (const b of g.bullets) if (b.on && !b.safe) { b.kind = 'servedpea'; b.safe = true; b.vx = b.vy = b.turn = b.accel = b.wobble = 0; b.t = 0; }
        }

        return {
            puff,
            begin() { Object.assign(heat, {v: 0, idle: 9, whistle: 0, out: 0, warm: 0, served: 0, bell: 0, steamed: 0, over: 0, burnt: 0, soup: g.rules.soup ? BROTH : 0}); for (const s of steam) s.on = false; for (const p of plates) p.on = false; next = 3.5; doughs = 0; rest = false; },
            step(dt) {
                struckHot = false; doughs = max(0, doughs - 1); heat.idle += dt; heat.out = max(0, heat.out - dt); heat.bell = max(0, heat.bell - dt); heat.burnt = max(0, heat.burnt - dt);
                let cooled = false;
                for (const s of steam) { if (!s.on) continue; s.t += dt; if (blows(s) && abs(ship.x - s.x) < COLUMN + (ship.ships - 1) * 5) cooled = true; if (s.t > s.tell + s.hold) s.on = false; }
                if (cooled) { if (!heat.steamed && heat.v > .2) emit('hiss', ship.x, ship.y); heat.steamed = .3; heat.v -= dt * .95; } else { heat.steamed = max(0, heat.steamed - dt); if (heat.idle > .26) heat.v -= dt * .36; }
                heat.v = clamp(heat.v, 0, 1); heat.warm += (heat.v - heat.warm) * min(1, dt * 3);
                if (heat.v >= .985 && ship.dead <= 0) {
                    if (!heat.whistle) emit('whistle', ship.x, ship.y);
                    if ((heat.whistle += dt) > WHISTLE) { heat.whistle = 0; heat.out = BURNT; heat.burnt = 1; heat.v = .4; emit('burn', ship.x, ship.y); if (g.level) struck(); else unlink(); }
                } else if (heat.v < .93) heat.whistle = 0;
                if (ship.dead > 0) { heat.v = 0; heat.whistle = 0; }
                if (g.state === 'play' && !g.boss.on && (next -= dt) < 0) { next = 4.2 + random() * 2; puff(26 + random() * 128); }
                for (const p of plates) { if (!p.on) continue; p.t += dt; p.y += dt * min(56, 20 + p.t * 60); p.x += sin(p.t * 3) * 9 * dt; if (p.y > H + 8 || heat.soup && p.y > heat.soup) p.on = false; else if (ship.dead <= 0 && abs(p.y - ship.y) < 13 && abs(p.x - ship.x) < 13 + (ship.ships - 1) * 7) serve(p); }
                if (!heat.soup) return;
                /* The soup comes up, and the ship floats on it. */
                heat.over = max(0, heat.over - dt); if (g.state === 'play') heat.soup -= dt * (heat.over ? -30 : heat.soup > 262 ? 16 : (6.9 + g.level * .6) * (g.boss.on ? -.7 : 1) /* a guest helps himself */); if (g.state === 'clear') heat.soup += dt * 40; heat.soup = min(BROTH, heat.soup);
                if (heat.soup < 178 && !heat.over) { heat.over = 1.4; emit('boilover', 90, heat.soup); struck(); }
                if (ship.dead <= 0) ship.y = min(ship.y, heat.soup - 11);
            },
            holds: () => heat.out > 0,
            fired(volley) {
                const hot = heat.v >= HOT; heat.idle = g.hull ? -.3 : 0; if (!heat.steamed) heat.v = min(1, heat.v + PER_SHOT * (hot ? .7 : g.hull ? 3 : 1)); // one heavy shot warms like three
                if (hot) for (const s of g.shots) if (s.on && s.volley === volley && !s.life) { s.hot = 3; s.weight *= 2; }
            },
            shot(s) {
                struckHot = s.hot > 1; if (!doughs) return false;
                for (const b of g.bullets) {
                    if (!b.on || !b.kind.startsWith('dough') || abs(b.x - s.x) > b.size + 3 || abs(b.y - s.y) > b.size + 4) continue;
                    if (struckHot) { b.kind = 'bun'; b.safe = true; b.vx *= .4; b.vy = 46; emit('baked', b.x, b.y, gain(150 * g.multiplier)); } else { b.v = min(b.v + .35, 9); emit('knead', s.x, s.y); }
                    return true;
                }
                return false;
            },
            bullet(b, dt) {
                if (heat.soup && b.y > heat.soup) { if (!b.safe) emit('plop', b.x, heat.soup); return true; }
                switch (b.kind) {
                    case 'dough': case 'doughier': case 'doughiest': // it rises, whatever one does, and faster if it is poked
                        doughs = 2; b.v += dt; b.size = min(8, 3 + b.v * 1.7); b.kind = b.size < 5 ? 'dough' : b.size < 7 ? 'doughier' : 'doughiest'; return false;
                    case 'oil':
                        b.vy = min(150, b.vy + 130 * dt); if (b.y < b.u) return false;
                        b.kind = 'puddle'; b.vx = b.vy = 0; b.y = b.u; b.size = 4; b.t = 0; b.near = true; emit('sizzle', b.x, b.y); return false;
                    case 'puddle': b.safe = b.t > 1.1; return b.t > 1.4;
                    case 'toast': b.vy = min(92, b.vy + 95 * dt); return false;
                    case 'servedpea': b.vy = min(120, b.vy + 160 * dt); return b.t > 1.5;
                }
                return false;
            },
            killed(e) { if (heat.soup) heat.soup += struckHot ? 3.6 : 1.8; if (struckHot && e.role !== 'rock') plate(e); },
            launch(kind, x, y, angle) {
                let b;
                if (kind === 'dough') { b = shoot(x, y, angle, 38, {size: 3}); if (b) b.kind = 'dough'; }
                else if (kind === 'oil') for (let i = -1; i <= 1; i += 2) { b = shoot(x + i * 3, y, -DOWN + i * .6, 52); if (!b) return; b.kind = 'oil'; b.size = 2; b.u = SHIP_Y - random() * 34; if (heat.soup) b.u = min(b.u, heat.soup - 8); b.vx = i * (12 + random() * 22); }
                else if (kind === 'toast') for (let i = -1; i <= 1; i += 2) { b = shoot(x + i * 9, y, -DOWN, 78, {size: 3}); if (!b) return; b.kind = 'toast'; b.vx = i * 5; }
            },
            goal(g, worth, gap) {
                let best = null;
                for (const p of plates) if (p.on && p.y > 110) { const v = 78 - gap(g, p.x, ship.x) * .5; if (v > worth) { worth = v; best = {worth: v, x: p.x, y: SHIP_Y}; } }
                if (heat.v > .55) for (const s of steam) if (s.on && s.t < s.tell + s.hold - .4) { const v = 60 + heat.v * 40 - gap(g, s.x, ship.x) * .45; if (v > worth) { worth = v; best = {worth: v, x: s.x, y: SHIP_Y}; } }
                return best;
            },
            hand(g, input) { // it fires until the kettle is about to whistle, and lets it cool until the shots would be ordinary
                if (heat.v > .93) rest = true; else if (heat.v < .56) rest = false; if (rest && !heat.steamed) input.fire = input.tap = false;
            }
        };
    }

    /* ---------- The Paper Zodiac: who is beaten stays as a star, and stars can be joined ---------- */

    const REACH = 11, LINGER = 11, OFF = 0; // seconds a star waits; enemies that are not there have the state 0
    /* The three pictures of the second stage, dot by dot. The last one is you. */
    const DOTS = [
        [[62, 236], [48, 204], [66, 172], [84, 200], [100, 172], [122, 204], [108, 236]],
        [[24, 206], [52, 180], [96, 172], [128, 196], [156, 176], [156, 228], [128, 212], [92, 234], [50, 230]],
        [[90, 164], [104, 196], [140, 222], [108, 218], [100, 240], [80, 240], [72, 218], [40, 222], [76, 196]]
    ];
    const BEASTS = [{kind: 'hare', r: 17, speed: 128}, {kind: 'fish', r: 22, speed: 108}, {kind: 'whale', r: 42, speed: 86}];
    function zodiac(g, {emit, random, shoot, hurt, gain, link}) {
        const {ship} = g, chart = g.chart = {stars: pool(9, () => ({on: false, x: 0, y: 0, to: 0, t: 0, n: -1})), path: new Int8Array(10), count: 0, dots: 0, picture: 0, rest: 0, made: 0, scrap: 0, beast: {on: false, kind: '', x: 0, y: 0, vx: 0, t: 0, r: 0, speed: 0, n: 0}, sky: pool(6, () => ({on: false, n: 0, x: 0, y: 0, pts: new Int16Array(20), kind: 0})), drawn: 0, cut: 0};
        const {stars, path, beast} = chart, seen = new Uint8Array(g.enemies.length); let was = 0, held = 0;

        function drop(x, y, to) { const s = stars.find(s => !s.on); if (!s) return; s.on = true; s.x = clamp(x, 16, W - 16); s.y = y; s.to = to || 168 + random() * 70; s.t = 0; s.n = -1; }
        function snip() { if (chart.count) { emit('snip', ship.x, ship.y); chart.cut = .5; } chart.count = 0; }
        /* The drawing stays in the sky, for as long as this world lasts. */
        function remember(kind) { const f = chart.sky[chart.drawn++ % chart.sky.length]; f.on = true; f.kind = kind; f.n = chart.count; for (let i = 0; i < f.n; i++) { f.pts[i * 2] = stars[path[i]].x; f.pts[i * 2 + 1] = stars[path[i]].y; } }
        function alive() {
            const {count} = chart, made = BEASTS[min(2, count - 3)]; let x = 0, y = 0; for (let i = 0; i < count; i++) { x += stars[path[i]].x / count; y += stars[path[i]].y / count; }
            remember(count - 3); for (let i = 0; i < count; i++) stars[path[i]].on = false; Object.assign(beast, {on: true, kind: made.kind, r: made.r, speed: made.speed, x, y, vx: 0, t: 0, n: count}); seen.fill(0); chart.count = 0; chart.made++; link(); emit('alive', x, y, gain(400 * count * g.multiplier), made.kind);
        }
        function picture() {
            for (const s of stars) s.on = false; const list = DOTS[chart.picture]; list.forEach(([x, y], i) => { const s = stars[i]; s.on = true; s.x = x; s.y = s.to = y; s.t = 0; s.n = i; }); chart.count = 0; chart.rest = 0;
        }
        function touch() {
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i]; if (!s.on || abs(s.x - ship.x) > REACH + (ship.ships - 1) * 6 || abs(s.y - ship.y) > REACH) continue;
                let at = -1; for (let k = 0; k < chart.count; k++) if (path[k] === i) at = k;
                if (g.rules.dots) { if (s.n !== chart.count) continue; path[chart.count++] = i; emit('star', s.x, s.y, chart.count); if (chart.count === DOTS[chart.picture].length) { remember(3 + chart.picture); chart.rest = 1.7; emit('alive', ship.x, ship.y, gain(2500), 'picture'); for (const b of g.bullets) if (b.on) b.safe = true; } continue; }
                if (at < 0) { path[chart.count++] = i; s.t = min(s.t, 1); emit('star', s.x, s.y, chart.count); if (chart.count === 5) alive(); return; }
                if (!at && chart.count > 2) { alive(); return; }
            }
        }
        function run(dt) {
            beast.t += dt; let to = beast.x, best = 1e9; if (g.boss.on) to = g.boss.x; else for (const e of g.enemies) if (e.state !== OFF && e.y < beast.y) { const d = abs(e.x - beast.x) + (beast.y - e.y) * .4; if (d < best) { best = d; to = e.x; } }
            const go = min(1, beast.t * 2); beast.vx += (clamp((to - beast.x) * 2.4, -110, 110) - beast.vx) * min(1, dt * 5); beast.x = clamp(beast.x + beast.vx * go * dt, 12, W - 12); beast.y -= beast.speed * go * dt * (beast.kind === 'hare' ? .5 + abs(sin(beast.t * 6)) * .9 : 1);
            for (let i = 0; i < g.enemies.length; i++) { const e = g.enemies[i]; if (e.state === OFF || seen[i] || abs(e.x - beast.x) > beast.r + 7 || abs(e.y - beast.y) > beast.r * .7 + 7) continue; seen[i] = 1; hurt(e, 12, e.x, e.y); }
            for (const b of g.bullets) if (b.on && !b.safe && abs(b.x - beast.x) < beast.r + 3 && abs(b.y - beast.y) < beast.r * .7 + 3) { b.on = false; gain(20); }
            if (g.boss.on && beast.y < g.boss.y + 24) { g.boss.def.pinned?.(g, beast, emit, gain); beast.on = false; } else if (beast.y < -40) beast.on = false;
        }

        return {
            drop,
            begin() { for (const s of stars) s.on = false; beast.on = false; chart.count = chart.picture = chart.rest = chart.cut = 0; chart.scrap = 1.5; was = 0; chart.dots = g.rules.dots ? DOTS.length : 0; if (g.rules.dots) picture(); if (g.stage.id.endsWith('-1')) { chart.drawn = 0; for (const f of chart.sky) f.on = false; } },
            step(dt) {
                chart.cut = max(0, chart.cut - dt); if (ship.safe > was + .5 || ship.dead > 0) if (ship.dead > 0 || g.state === 'play') { if (g.rules.dots) { if (chart.count && !chart.rest && held <= 0) { held = 2.5; chart.count = max(0, chart.count - 2); emit('snip', ship.x, ship.y); } } else snip(); } was = ship.safe; held -= dt;
                for (let i = 0; i < stars.length; i++) {
                    const s = stars[i]; if (!s.on) continue; s.t += dt; s.y += clamp(s.to - s.y, -70 * dt, 70 * dt); if (s.n >= 0 || s.t < LINGER) continue;
                    s.on = false; for (let k = 0; k < chart.count; k++) if (path[k] === i) { snip(); break; }
                }
                if (g.state !== 'play') return;
                if (chart.rest > 0) { if ((chart.rest -= dt) <= 0) { chart.picture++; if (chart.picture < DOTS.length) picture(); else for (const s of stars) s.on = false; } } else if (ship.dead <= 0) touch();
                if (beast.on) run(dt);
                if (g.rules.dots && chart.picture < DOTS.length && !chart.rest && (chart.scrap -= dt) < 0) { chart.scrap = (.4 - g.level * .05) * (1.2 - chart.picture * .14); const b = shoot(10 + random() * 160, -5, DOWN + (random() - .5) * .3, 50 + chart.picture * 7, {wobble: 1.2, size: 2}); if (b) b.kind = 'scrap'; }
            },
            holds: () => !!g.rules.dots,
            waits: () => !!g.rules.dots && chart.picture < DOTS.length,
            bullet(b, dt) {
                if (b.kind.startsWith('glider')) {
                    if (b.t > .7 && b.t < 1.5) { const a = b.n * TAU / .8 * dt, c = cos(a), s = sin(a), vx = b.vx; b.vx = vx * c - b.vy * s; b.vy = vx * s + b.vy * c; } else if (b.t >= 1.5 && !b.v) { b.v = 1; const a = clamp(atan2(ship.y - b.y, ship.x - b.x), DOWN - .55, DOWN + .55), v = min(110, hypot(b.vx, b.vy) * 1.35); b.vx = cos(a) * v; b.vy = sin(a) * v; }
                    b.kind = abs(b.vx) > abs(b.vy) ? b.vx > 0 ? 'gliderright' : 'gliderleft' : b.vy > 0 ? 'glider' : 'gliderup';
                } else if (b.kind.startsWith('phase')) { const n = b.t < .5 ? 0 : b.t < 1 ? 1 : b.t < 1.5 ? 2 : 3; b.kind = `phase${n}`; b.safe = n < 3; b.size = n < 3 ? 1 : 5; } else if (b.kind.startsWith('snips')) {
                    if (b.t < .95) return false; if (b.safe) { b.safe = false; b.vx = b.n * 92; emit('scissors', b.x, b.y); } b.kind = floor(b.t * 7) & 1 ? 'snips' : 'snipsopen';
                    for (let k = 1; k < chart.count; k++) { const p = stars[path[k - 1]], q = stars[path[k]]; if ((p.y - b.y) * (q.y - b.y) < 0 && abs(p.x + (q.x - p.x) * (b.y - p.y) / (q.y - p.y) - b.x) < 5) { snip(); break; } } return b.n > 0 ? b.x > W + 9 : b.x < -9;
                }
                return false;
            },
            killed(e) { if (e.role !== 'mote' && e.role !== 'rock' && !g.rules.dots) drop(e.x, e.y); },
            launch(kind, x, y, angle) {
                if (kind === 'glider') { const b = shoot(x, y, DOWN + (x < 90 ? .35 : -.35), 62, {size: 2}); if (b) { b.kind = 'glider'; b.n = x < 90 ? -1 : 1; } }
                else if (kind === 'phase') { const b = shoot(x, y, clamp(angle ?? atan2(ship.y - y, ship.x - x), DOWN - .5, DOWN + .5), 40); if (b) { b.kind = 'phase0'; b.safe = true; } }
                else if (kind === 'snips') { if (g.bullets.some(b => b.on && b.kind.startsWith('snips'))) return; const left = x < 90, b = shoot(left ? 8 : W - 8, 172 + random() * 44, 0, 1, {size: 4}); if (b) { b.kind = 'snipsopen'; b.safe = true; b.n = left ? 1 : -1; b.vx = b.vy = 0; } }
            },
            goal(g, worth, gap) {
                if (g.boss.on && g.boss.sign?.open > 0 || chart.rest > 0) return null; let best = null, least = 1e9, free = 0;
                for (let i = 0; i < stars.length; i++) {
                    const s = stars[i]; if (!s.on || s.y < g.roof - 6 && s.to < g.roof - 6) continue; let at = -1; for (let k = 0; k < chart.count; k++) if (path[k] === i) at = k;
                    if (g.rules.dots ? s.n !== chart.count : at > 0 || !at && chart.count < 3) continue; free++;
                    const d = hypot(s.x - ship.x, (s.to - ship.y) * 1.2) - (at === 0 ? 30 : 0); if (d < least) { least = d; best = s; }
                }
                if (!best || !g.rules.dots && !chart.count && free < 3) return null; const v = g.rules.dots ? 200 : 74 + chart.count * 14 - least * .15; return v > worth ? {worth: v, x: best.x, y: best.to} : null;
            }
        };
    }

    /* ---------- Opposites Fair: every bullet is a plus or a minus, and so are you ---------- */

    const FIELD = 60, GRAB = 48, PUSH = 520, PULL = 150; // how far one feels a pole, how close a bullet has to be to be thrown back, and how hard the two pull
    function fair(g, {emit, shoot, gain, throwShot}) {
        const {ship, boss} = g, state = g.magnet = {wait: 0, flash: 0, turn: 0, spin: 0, flung: 0, kept: 0}; let odd = 0, wish = 0;

        function mark(b) { if (!b.kind || b.kind === 'pos' || b.kind === 'neg') b.kind = b.hue ? 'neg' : 'pos'; }
        function toFoe(x, y) { let best = 1e9, a = -DOWN; if (boss.on) return atan2(boss.y + 14 - y, boss.x + (x < boss.x ? -28 : 28) - x); for (const e of g.enemies) if (e.state && e.y < y - 8) { const d = hypot(e.x - x, e.y - y); if (d < best) { best = d; a = atan2(e.y - y, e.x + (e.vx || 0) * d / 300 - x); } } return a; }
        /* You change, and what clung to you a moment ago wants to be somewhere else. */
        function flip() {
            ship.hue ^= 1; state.wait = .2; state.flash = .35; emit('flip', ship.x, ship.y, ship.hue, '', ship.hue); let n = 0;
            for (const b of g.bullets) {
                if (!b.on || b.safe || b.hue < 0) continue; const d = hypot(b.x - ship.x, b.y - ship.y);
                if (b.kind.startsWith('waltz')) { if (d < 74) part(b); continue; }
                if (b.hue !== ship.hue || d > GRAB) continue; const s = throwShot(b.x, min(b.y, ship.y - 9), toFoe(b.x, b.y), b.hue); if (!s) continue; s.hot = b.kind === 'lode' ? 6 : 2; b.on = false; n++;
            }
            if (n) { state.flung += n; emit('flung', ship.x, ship.y - 10, gain(40 * n * n * g.multiplier)); }
        }
        function part(b) { b.kind = b.hue ? 'neg' : 'pos'; b.vx = cos(b.a) * 62; b.vy = sin(b.a) * 40 + 30; emit('partners', b.x, b.y); }

        return {
            begin() { state.wait = state.flash = state.kept = 0; odd = 0; wish = 0; },
            step(dt, input) {
                state.wait -= dt; state.flash = max(0, state.flash - dt); state.turn += ((ship.hue ? -1 : 1) - state.turn) * min(1, dt * 4); state.spin += state.turn * dt; wish -= dt;
                if (input.shift && state.wait <= 0 && ship.dead <= 0) flip();
            },
            holds: () => !!g.rules.prizes,
            fired(volley) { for (const s of g.shots) if (s.on && s.volley === volley && !s.life) s.hue = ship.hue; },
            bullet(b, dt) {
                if (b.hue < 0) b.hue = odd ^= 1; if (!b.kind) mark(b); if (b.safe) return false;
                if (b.kind.startsWith('waltz')) { b.a += dt * 3.2; b.v += b.u * dt; const r = 5 + min(9, b.t * 14); b.x = b.n + cos(b.a) * r; b.y = b.v + sin(b.a) * r * .8; return b.y > H + 16; }
                if (b.kind === 'lode') for (const o of g.bullets) if (o !== b && o.on && !o.safe && (o.kind === 'pos' || o.kind === 'neg')) { const x = b.x - o.x, y = b.y - o.y, d = hypot(x, y); if (d < 46 && d > 9) { o.vx += x / d * 90 * dt; o.vy += y / d * 60 * dt; } }
                if (ship.dead > 0) return false; const x = b.x - ship.x, y = b.y - ship.y, d = hypot(x, y) || 1; if (d > FIELD) return false;
                const like = b.hue === ship.hue, f = (1 - d / FIELD) * (like ? PUSH : -PULL) * (b.kind === 'lode' ? .5 : 1) * dt; b.vx += x / d * f; b.vy += y / d * f; const v = hypot(b.vx, b.vy); if (v > 125) { b.vx *= 125 / v; b.vy *= 125 / v; } return false;
            },
            launch(kind, x, y, angle) {
                if (kind === 'waltz') for (let i = 0; i < 2; i++) { const b = shoot(x, y, DOWN, 1, {size: 2, hue: i}); if (!b) return; b.kind = i ? 'waltzneg' : 'waltz'; b.n = clamp(x, 18, W - 18); b.v = y; b.u = 46 * (.7 + g.level * .12); b.a = i * PI; b.vx = b.vy = 0; }
                else if (kind === 'wheel') for (let i = 0; i < 12; i++) { const b = shoot(x, y, (i + .5) / 12 * TAU, 54, {hue: i >> 1 & 1}); if (!b) return; mark(b); }
                else if (kind === 'lode') { let there = 0; for (const o of g.bullets) if (o.on && o.kind === 'lode') there++; if (there > 1) return; const b = shoot(x, y, clamp(angle ?? atan2(ship.y - y, ship.x - x), DOWN - .5, DOWN + .5), 40, {size: 5, hue: odd ^= 1}); if (b) b.kind = 'lode'; }
            },
            goal(g, worth, gap) { // without a gun it goes where the bullets are
                if (!g.rules.prizes) return null; let best = null, least = 1e9; for (const e of g.enemies) if (e.state && e.y > 10 && e.y < 150) { const d = gap(g, e.x, ship.x) - e.y * .3; if (d < least) { least = d; best = e; } } return best && 40 > worth ? {worth: 40, x: best.x, y: SHIP_Y} : null;
            },
            hand(g, input) { // as soon as more of them would rather be with it than not, and one of those is close
                if (state.wait > 0 || wish > 0 || ship.dead > 0) return; let here = 0, there = 0, ripe = 0; for (const b of g.bullets) { if (!b.on || b.safe || b.hue < 0) continue; const d = hypot(b.x - ship.x, b.y - ship.y); if (d > 58) continue; const v = 1.4 - d / 58; if (b.hue === ship.hue) there += v; else { here += v; if (d < 38) ripe = 1; } }
                if (ripe && here > there + .15) { input.shift = true; wish = .3; }
            }
        };
    }

    return {OWN: {k2a: kitchen, k2b: zodiac, k2c: fair}, DOTS, HOT, WHISTLE, COLUMN, clamp};
});

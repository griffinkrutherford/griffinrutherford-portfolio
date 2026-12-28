/*
 * The Zoo, Closed: the cage, the visitors who feed you, and the Night Keeper.
 *   cage   the ship lives in a cage on wheels. Its bars stop every shot, from inside and outside. Flying against a side rolls it
 *   door   the same cage with its door open and a closed roof: empty, and the only shelter there is
 * g.k3: x, w, top, foot (the cage), n (gaps between bars), pushed (how far the player has rolled it), treats, fed, clap, sign
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK3.add('k3a', make());
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, min, max, round, floor, hypot, PI} = Math, clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    const TOP = 186, FOOT = 257, POST = 3, FULL = 6, CLAP = 3.2, SIGN = 2.4;

    /* The middle of the gap that is nearest to x. */
    const gapAt = (k, x) => { const wide = k.w / k.n, left = k.x - k.w / 2; return left + (clamp(floor((x - left) / wide), 0, k.n - 1) + .5) * wide; };

    function rules(g, {W, STEP, WING, emit, gain, shoot, random, touches, STATES}) {
        const {ship} = g, treats = Array.from({length: 10}, () => ({on: false, x: 0, y: 0, vx: 0, vy: 0, look: 0, t: 0, down: 0}));
        const k = {x: 90, w: 112, top: TOP, foot: FOOT, n: 6, on: false, open: false, pushed: 0, kick: 0, shake: 0, treats, fed: 0, clap: 0, sign: 0, says: 'left', hold: 0};
        let clock = 0, wait = 0, lastX = 90, quiet = 0, knocked = 0;
        const say = what => { k.says = what; k.sign = SIGN; };
        const rail = side => k.x + side * k.w / 2;

        function begin() {
            const own = g.rules.cage || g.rules.door; k.on = !!own; if (!own) return;
            k.open = !!g.rules.door; k.w = own.w; k.n = max(3, round(own.w / 19)); k.x = 90; clock = 0; wait = own.treats * 1.4; k.pushed = k.kick = k.shake = k.clap = k.sign = k.hold = 0; k.says = 'left'; lastX = ship.x;
            for (const t of treats) t.on = false;
        }
        function roll(dt) {
            const own = g.rules.cage || g.rules.door, room = W / 2 - k.w / 2 - 4;
            clock += dt; k.shake = max(0, k.shake - dt * 3); k.kick -= k.kick * min(1, dt * 2.2);
            if (k.open) { k.x = 90 + own.roam * sin(clock * .42); return; }
            k.w = own.w - own.narrow * (.5 - .5 * cos(clock * .32));
            /* First what the player does, then what the cage does by itself. */
            const lean = ship.ships === 2 ? WING / 2 : 0, reach = k.w / 2 - 9 - (ship.ships - 1) / 2 * WING, flying = ship.dead <= 0 && ship.taken <= 0, went = ship.x - lastX, over = ship.x - lean - k.x; // two ships reach further to the left
            if (flying && abs(over) > reach && over * went > 0) {
                const by = clamp((abs(over) - reach) * .62, 0, 105 * dt) * (over > 0 ? 1 : -1), x = clamp(k.x + by, 90 - room, 90 + room);
                k.pushed += x - k.x; if (abs(x - k.x) > .1 && quiet <= 0) { quiet = .34; emit('bars', k.x + (over > 0 ? 1 : -1) * k.w / 2, k.foot, 1); } k.x = x;
            }
            if (!k.hold) k.x += (own.roll * sin(clock * .7) + (90 - k.x) * .22 + k.kick) * dt;
            k.x = clamp(k.x, 90 - room, 90 + room);
            if (flying) { ship.x = clamp(ship.x, k.x - reach + lean, k.x + reach + lean); if (!ship.home) ship.y = max(ship.y, k.top + 15); } g.roof = k.top + 15; lastX = ship.x;
        }
        /* Six treats, and it does a trick: they clap, and while they clap nobody throws anything that hurts. */
        function eat(t) {
            t.on = false; k.fed++; gain(60); emit('snack', t.x, t.y); say('eats');
            if (k.fed < FULL) return;
            k.fed = 0; k.clap = g.boss.on ? 1.6 : CLAP; emit('trick', ship.x, ship.y); say('trick');
            for (const b of g.bullets) if (b.on && !b.safe) { b.on = false; gain(20); emit('snack', b.x, b.y, 1); }
        }
        function toss() {
            const t = treats.find(one => !one.on); if (!t) return;
            let from = null, seen = 0; for (const e of g.enemies) if (e.state !== STATES.OFF && e.y > 8 && e.y < 150 && e.role !== 'rock' && random() * ++seen < 1) from = e;
            t.on = true; t.t = 0; t.down = 0; t.look = floor(random() * 4); t.x = from ? from.x : 30 + random() * 120; t.y = from ? from.y : -6; t.vy = 56;
            const to = k.open ? clamp(ship.x + (random() - .5) * 90, 14, W - 14) : k.x + (random() - .5) * (k.w - 30); t.vx = clamp((to - t.x) / (max(40, 210 - t.y) / t.vy), -60, 60);
        }
        function feed(dt) {
            if (g.state === 'play' && !(g.boss.on && (g.boss.entering > 0 || g.boss.dying > 0)) && (wait -= dt) <= 0) { wait = (g.rules.cage || g.rules.door).treats * (.8 + random() * .4); toss(); }
            for (const t of treats) {
                if (!t.on) continue; t.t += dt;
                if (t.down) { // it lies on the floor of the cage for a while
                    t.down += dt; t.x = clamp(t.x, rail(-1) + 6, rail(1) - 6); if (t.down > 3.4) t.on = false;
                } else {
                    t.x += t.vx * dt; t.y += t.vy * dt;
                    const within = abs(t.x - k.x) < k.w / 2 + 3;
                    if (within && k.open && t.y > k.top - 8 && t.y < k.top) { t.vy = 0; t.y = k.top - 7; t.vx = (t.x < k.x ? -1 : 1) * 44; } else if (!t.vy) t.vy = 56;
                    if (within && !k.open && abs(t.y - k.top) < 22 && t.y < k.top + 6) { const x = gapAt(k, t.x); t.x += clamp(x - t.x, -70 * dt, 70 * dt); t.vx *= 1 - dt * 6; }
                    if (within && !k.open && t.y > k.foot - 9) { t.down = .01; t.y = k.foot - 9; }
                    if (t.y > 280 || t.x < -8 || t.x > W + 8) t.on = false;
                }
                if (t.on && ship.dead <= 0 && touches(t.x, t.y, 7, 8)) eat(t);
            }
        }
        /* Does iron stand where this is? The bars above, the sides, and for the open cage the whole roof. */
        function iron(x, y, size) {
            const off = x - k.x, half = k.w / 2; if (abs(off) > half + POST + size) return false;
            if (abs(y - k.top) < 5 + size) { if (k.open) return true; const wide = k.w / k.n, at = off + half; return abs(at - round(at / wide) * wide) < POST + size * .7; }
            return !k.open && y > k.top && y < k.foot && abs(abs(off) - half) < 2 + size * .7;
        }
        const ring = (x, y) => { if (quiet <= 0) { quiet = .09; emit('bars', x, y); } };
        return {
            state: k, begin,
            step(dt) { if (!k.on) return; quiet -= dt; knocked -= dt; k.sign = max(0, k.sign - dt); k.clap = max(0, k.clap - dt); roll(dt); feed(dt); },
            shot(s) { if (!k.on || !iron(s.x, s.y, .5)) return false; ring(s.x, s.y); return true; },
            bullet(b) { if (!k.on) return false; if (k.clap > 0) { emit('snack', b.x, b.y, 1); return true; } if (!iron(b.x, b.y, b.size)) return false; ring(b.x, b.y); return true; },
            /* Nobody gets in. Whoever dives at the cage knocks on it, rolls it a little, pokes something through the bars and goes back. */
            creature(e, dt) {
                if (!k.on || e.state !== STATES.DIVE || abs(e.x - k.x) > k.w / 2 + 7 || e.y < k.top - 11 || e.y > k.foot) return;
                const side = e.x < k.x ? -1 : 1;
                if (e.y < k.top + 6 && knocked <= 0) { knocked = .5; k.shake = 1; k.kick = clamp(k.kick - side * 34, -60, 60); emit('rattle', e.x, k.top); if (!k.open && !(k.clap > 0) && ship.safe <= 0) shoot(gapAt(k, e.x), k.top + 7, Math.atan2(ship.y - k.top, ship.x - e.x), 62); }
                if (e.home) { e.state = STATES.JOIN; return; }
                e.y -= max(0, e.vy) * dt; e.x += side * 150 * dt;
            },
            heard(type) { if (!k.on) return; if (type === 'playerHit') say('quiet'); else if (type === 'capture') say('loan'); }
        };
    }

    /* ---------- The Night Keeper ---------- */

    function boss({paint, once, put, waver, gather, tone, clamp, smooth, telling, limb, lump, DARK}) {
        const DOWN = PI / 2, TAU = PI * 2, COAT = ['#f0c8d8', '#b87ca8', '#7c5088', '#503868', '#302448', '#1a142c'], GOLD = ['#fff8c8', '#f8cc5c', '#b8783c', '#6c4038', '#38242c'], WOOL = ['#ffeca8', '#f0b84c', '#c07c3c', '#7c4c38'], FLAME = ['#ffffff', '#fff4a8', '#ffc850', '#f08040'], MOSS = ['#c8e8a0', '#7cb87c', '#447c68'], PINK = ['#ffe0e0', '#ff9cac', '#d8607c', '#8c3858'];
        const WORK = 2.8, TELL = 1.15, OPEN = 7.5, NEED = 14, STAY = [2.9, 2.5, 2.3, 2.1], BIG = {size: 2};
        /* The Night Keeper is a small flame. It lives in a lamp, the lamp wears a coat, and in the pockets of the coat sleeps everybody who is home already.
           There is one more it is looking for, and that is you. Three drafts of the same wind. */
        const coat = once(() => [0, 1, 2].map(worn => [0, 1, 2].map(f => once(() => paint(124, 74, (x, y) => {
            const w = f * TAU / 3, left = -20 - (y + 30) * .47 + 5 * sin((y + 34) * .06) + (y > 6 ? 2 * sin(y * .2 + w) : 0), right = 15 + (y + 30) * .4 + 7 * smooth((y + 24) / 20) + (y > 6 ? 2.4 * sin(y * .17 - w) : 0), low = 27 + 3.4 * sin(x * .19 + w) + 2 * sin(x * .47) - (x > 20 ? (x - 20) * .18 : 0), top = -26 + (x < -4 ? (-4 - x) * .42 : (x + 4) * .62);
            if (x < left || x > right || y < top || y > low) return null; if (worn > 1 && x > 18 && x < 28 && y > low - 9 - abs(x - 23)) return null; // a corner has gone, somebody wanted it for a nest
            if (y < top + 7 && y < -8) return tone(COAT, .1 + (y - top) / 13 + (x + 20) / 90, x + 90, y + 90); // the collar, turned up
            const seam = x - 3 - (y + 26) * .1 - 2 * sin(y * .08); if (abs(seam) < .8) return COAT[5];
            for (const [i, by, r] of [[0, -11, 2.6], [1, 2, 2.3], [2, 14, 2.8]]) { const d = hypot(seam + 5, y - by); if (d < r) return worn && i === 1 ? (d < 1 ? COAT[1] : null) || COAT[4] : i === 2 ? tone(MOSS, d / r * .8, x + 90, y + 90) : tone(GOLD, d / r * .7, x + 90, y + 90); }
            /* Two pockets of two sizes, both full; and patches in whatever was left over. */
            const px = x + 29 - (y - 6) * -.2, py = y - 7; if (abs(px) < 12 && py > -9 && py < 11 - px * px * .02) return py < -5.5 ? COAT[1] : py < -4.4 ? COAT[5] : abs(abs(px) - 10.6) < .7 || py > 9 - px * px * .02 ? (floor(x + y + 90) & 1) ? WOOL[1] : COAT[4] : tone(COAT, .5 + py / 50, x + 90, y + 90);
            const qx = x - 30, qy = y - 3; if (abs(qx) < 9 && qy > -5 && qy < 10) return qy < -2.6 ? COAT[1] : qy < -1.6 ? COAT[5] : abs(abs(qx) - 8) < .7 || qy > 8.6 ? COAT[4] : tone(COAT, .56 + qy / 60, x + 90, y + 90);
            if (abs(x - 15 + (y - 17) * .2) < 6 && abs(y - 17) < 5) return abs(x - 15 + (y - 17) * .2) > 5 || abs(y - 17) > 4 ? (floor(x + y + 90) & 1) ? WOOL[0] : MOSS[2] : (floor(x + 90) + floor(y + 90) * 2) % 5 ? MOSS[1] : MOSS[0]; if (worn && abs(x + 9) < 5 && abs(y - 20 + x * .2) < 2) return abs(x + 9) < 1.5 ? '#ffd8b8' : '#ffb890';
            const fold = sin(x * .27 + 1.4 * sin(y * .05 + w * .3) + (x < 0 ? 1 : 0)); return tone(COAT, .46 + fold * .13 + (x + 40) / 260 + (y + 26) / 230 + (lump(x + 90, y + 90, 5) - .5) * .24 + (y > low - 2 ? -.2 : 0), x + 90, y + 90);
        })))));
        /* The lamp stands crooked in the collar. shut: iron shutters, and light in the cracks. */
        const lamp = once(() => [0, 1].map(open => [0, 1].map(worn => paint(56, 62, (x, y) => {
            const u = x * .985 + y * .17, v = y * .985 - x * .17; const chim = worn ? 4 * smooth((-19 - v) / 9) : 0; if (v < -26 && v > -30 && abs(u - 1 - chim) < 5.5) return tone(GOLD, .2 + (u + 5) / 14, x + 90, y + 90); if (v <= -18 && v > -27 && abs(u - 1 - chim) < 3) return GOLD[u < 0 ? 1 : 3];
            const roof = (v + 21) * 2.3 + 6; if (v > -21 && v < -11 && abs(u) < min(24, roof)) return v > -13 ? GOLD[3] : tone(GOLD, .22 + (u + 20) / 60 + (lump(x + 60, y + 60, 4) - .5) * .4, x + 90, y + 90); // a roof with a brim, dented in the rain
            const half = 18.4 - (v + 11) * .13; if (v > 18 && v < 25) return abs(u) < 11 + (v < 21 ? 5 : 0) ? tone(GOLD, .3 + (u + 14) / 40 + (v - 18) / 12, x + 90, y + 90) : null; if (abs(u) > half || v < -11 || v > 18) return null; if (abs(u) > half - 2.4) return u < 0 ? GOLD[1] : GOLD[3];
            if (open) return abs(u - 7) < .7 ? GOLD[3] : tone(['#d88048', '#a05048', '#683850', '#402848', '#281c38'], hypot(u, (v - 6) * .9) / 20 + (lump(x + 30, y + 30, 5) - .5) * .12, x + 90, y + 90);
            const slat = (v + 60 + u * .06) % 5; return slat < 1.3 ? FLAME[lump(x + 90, floor(v / 5) * 7 + 90, 6) > .42 ? 2 : 3] : tone(['#5c6c84', '#3c4864', '#282e48', '#181a30'], .2 + (u + 18) / 50 + (slat - 1.3) / 9, x + 90, y + 90);
        }))));
        /* It flickers in four steps and has two or three tongues. */
        const flame = once(() => [0, 1, 2, 3].map(f => paint(28, 36, (x, y) => {
            const k = clamp((y + 16) / 30), sway = [1, 3, 0, -2][f], mid = sway * (1 - k) * 2 + 1.6 * sin(y * .3 + f), w = 10.8 * sin(Math.pow(k, .8) * PI * .92) + .8, main = abs(x - mid) / w;
            const q = clamp((y + [6, 9, 7, 10][f]) / 20), side = q > 0 && q < 1 ? abs(x + 8.5 - 3 * q - sway * .5 * (1 - q)) / (.6 + 6 * q) : 9, r = clamp((y + [9, 6, 10, 7][f]) / 20), other = r > 0 && r < 1 ? abs(x - 9 + 3 * r - sway * .4 * (1 - r)) / (.6 + 5 * r) : 9, d = min(main, side, other);
            return d > 1 || y > 14 ? null : tone(FLAME, .16 + main * .5 + (1 - k) * .42 + (d === main ? 0 : .22), x + 90, y + 90);
        }, null)));
        const scarf = once(() => [0, 1].map(loose => paint(66, 40, (x, y) => { const band2 = hypot(x / 21, (y + 9) / 6.4), tail = loose ? hypot((x - 24 - (y + 4) * .1 - 2 * sin(y * .3)) / 4.4, 1) : 0, on = band2 < 1 || x > 7 && x < 16 + y * .1 && y > -8 && y < 11 + (loose ? 6 : 0); if (!on) return null; const at = band2 < 1 ? x * .3 : y * .32 + 2; return tone(WOOL, .16 + (floor(at + 40) & 1 ? .42 : 0) + (y + 14) / 90 + ((floor(x) + floor(y)) & 1 ? .06 : 0), x + 90, y + 90); })));
        /* A flamingo, asleep standing up in the left pocket. Later it opens one eye and says nothing. */
        const bird = once(() => [0, 1].map(up => { const neck = limb([[4, 22, 3], [1, 10, 2.6], [-6, 1, 2.4], [-5, -9, 2.4], [3, -13, 2.6], [8, -10, 3.6]]); return paint(32, 48, (x, y) => { const c = neck(x, y); if (!c) { const bx = x - 11, by = y + 8 - bx * .8; return bx > -1 && bx < 6 && abs(by) < 2.4 - bx * .3 ? bx > 2.4 ? DARK : PINK[0] : null; } if (hypot(x - 7.5, y + 11) < 1.6) return up ? hypot(x - 7.5, y + 11) < 1 ? DARK : '#ffffff' : abs(y + 11) < .8 ? PINK[3] : null || PINK[1]; return tone(PINK, .28 + c.nx * .2 + c.ny * .2 + (y > 12 ? .2 : 0), x + 90, y + 90); }); }));
        /* A bat hangs from the keys. It thinks it is morning. */
        const bat = once(() => [0, 1].map(k => paint(20, 24, (x, y) => { const ax = abs(x + (k && y > 0 ? .6 : 0)); if (y < -8) return abs(ax - 2) < .8 ? COAT[3] : null; const body = hypot(x / 5.4, (y + 1) / 7.6); if (body < 1) return x * .9 + sin(y * .5) * 2 > 1.4 ? COAT[2] : COAT[3]; if (hypot(x / 4, (y - 8) / 3.4) < 1) return y > 7 && y < 8.4 && ax > .8 && ax < 3 ? DARK : '#c09cc0'; return y > 8 && y < 12 && abs(ax - 3.4) < 1.3 ? '#c09cc0' : null; })));
        const moth = once(() => [0, 1].map(k => paint(13, 11, (x, y) => { // seen from a little to one side, so that no two spots make a pair of eyes
            if (abs(x - y * .35) < .9 && y > -3.4 && y < 4) return WOOL[3]; const u = x - y * .35, far = u < 0, reach = k ? far ? 5.6 : 3.4 : far ? 3 : 1.8, d = abs(u) / reach; if (d > 1 || y < -3.6 + d * (k ? -1.2 : 1.4) || y > 3.4 - d * (far ? 2.2 : 3)) return null;
            return d > .78 ? WOOL[1] : abs(y - .4 - d) < .6 ? '#c89878' : far ? '#f4e4d0' : '#d8b8b0';
        })));
        /* A mitten on a long sleeve. It never means any harm, it only wants to take you home. */
        const glove = once(() => [0, 1].map(wide => paint(26, 26, (x, y) => {
            if (y < -6) return abs(x) < 6.4 ? (floor(x + 90) % 3 ? WOOL[2] : WOOL[3]) : null; const thumb = hypot((x - (wide ? 9 : 7)) / 3.4, (y - (wide ? 0 : 2)) / 5) < 1, palm = hypot(x / 8.2, max(0, abs(y - 1) - 3) / 7) < 1 && y < 11; if (!thumb && !palm) return null; if (abs(y + 2 + abs((x + 40) % 4 - 2)) < 1) return MOSS[1]; if (wide && !thumb && y > 5 && abs(x - 1) < .7) return WOOL[3];
            return tone(WOOL, .16 + (x + 8) / 26 + (y + 6) / 40 + ((floor(x) + floor(y)) & 1 ? .08 : 0), x + 90, y + 90);
        })));
        const sleeve = once(() => paint(14, 14, (x, y) => max(abs(x), abs(y)) < 5 && abs(x) + abs(y) < 8 ? tone(COAT, .26 + (x + 5) / 20 + (y + 5) / 40, x + 90, y + 90) : null));
        const key = once(() => [0, 1, 2].map(k => paint(12, 24, (x, y) => { const low = [9, 5, 11][k], ring = k === 1 ? max(abs(x), abs(y + 6)) : hypot(x, y + 6); return y < -2 ? ring < 4 && ring > 1.7 ? GOLD[x < 0 ? 0 : 1] : null : abs(x) < 1.1 && y < low || x > 0 && x < 4 && (abs(y - low + 1.4) < 1 || k !== 1 && abs(y - low + 5) < 1) ? GOLD[y < 3 ? 1 : 2] : null; })));
        const torch = {id: 'torch', tell: .8, length: 3.4, rest: .7, step(t, dt, api) { // the beam of its torch goes from side to side
            if (api.every(t, dt, .3 - api.level * .03)) { const a = DOWN + .85 * sin(t * 1.9 + api.g.boss.phase); api.shoot(-40, 12, a, 72); if (api.level > 1) api.shoot(-40, 12, a + .22, 64); }
        }};
        const keys = {id: 'keys', tell: .8, length: 3.6, rest: .8, step(t, dt, api) { // a ring of keys, with one missing
            if (api.every(t, dt, 1.2 - api.level * .1)) { const n = 11 + api.level * 2, gap = floor(api.random() * n); for (let i = 0; i < n; i++) if (abs(i - gap) > 1) api.shoot(38, 16, .25 + i * (PI - .5) / (n - 1), 56, i & 1 ? BIG : undefined); }
        }};
        const rounds = {id: 'rounds', tell: .7, length: 3.8, rest: .8, step(t, dt, api) { // two by two, as on its rounds
            if (api.every(t, dt, .62 - api.level * .06)) { const a = api.aim(0, 24), wide = .16 + .1 * (floor(t / .62) % 3); for (const side of [-1, 1]) api.shoot(side * 20, 24, a + side * wide, 70); }
        }};
        /* What it hands out: a balloon for each child, and tickets that must be shown again. */
        const balloons = {id: 'one each', shows: 'bubble', from: [[-40, 12], [38, 16]], tell: .9, length: 3.2, rest: 1, step(t, dt, api) { if (api.every(t, dt, .8 - api.level * .05)) { const side = floor(t / .8) & 1 ? 1 : -1; api.launch('bubble', side * 39, 14, DOWN + side * .25); } }};
        const tickets = {id: 'tickets please', shows: 'shy', from: [[-20, 24], [20, 24]], tell: .9, length: 3.2, rest: 1, step(t, dt, api) { if (api.every(t, dt, .7 - api.level * .05)) { const side = floor(t / .7) & 1 ? 1 : -1; api.launch('shy', side * 20, 24, clamp(api.aim(side * 20, 24), DOWN - .6, DOWN + .6)); } }};
        const parts = [{id: 'head', x: 0, y: -16, w: 42, h: 46, weak: true}, {id: 'coat', x: 0, y: 24, w: 96, h: 34}, {id: 'cap', x: 0, y: -20, w: 50, h: 54}];
        const rest = b => { b.attack.t = min(b.attack.t, .2); };
        return {
            w: 108, h: 100, enter: 3, trick: true,
            hints: ['Your shots do nothing to its cap. Its hand wants to come in to you.', 'The cage has wheels, and the bars are narrow for an arm.', 'When its hand is inside, keep flying against the side of the cage. The bars catch it. Then shoot the head.'],
            move(t, phase, out) { out.x = 90 + (phase ? 26 : 18) * sin(t * .5); out.y = 72 + 4 * sin(t * .9); },
            phases: [{hp: 32, parts, attacks: [rounds, balloons, torch]}, {hp: 38, parts, attacks: [keys, tickets, rounds, torch]}],
            start(api) { const b = api.boss; if (!b.phase) b.keep = {mode: 'work', t: 0, stuck: 0, gap: 0, hx: 90, hy: 90, from: 0, open: 0, squeeze: 0, last: 1}; Object.assign(b.keep, {mode: 'work', t: 1, stuck: 0, open: 0}); if (api.g.k3) api.g.k3.hold = 0; },
            steer(api, phase, out, dt) {
                const {boss: b, g} = api, s = b.keep, k = g.k3, {ship} = g; s.squeeze = max(0, s.squeeze - dt);
                b.parts[0].alive = s.mode === 'open'; b.parts[2].alive = s.mode !== 'open'; if (b.entering || b.ease > 0) return;
                s.t += dt; if (s.mode !== 'open') s.stuck += dt;
                const wide = k.w / k.n, left = k.x - k.w / 2, homeX = b.x + 34 * s.last, homeY = b.y + 26, x = left + (s.gap + .5) * wide;
                if (s.mode === 'work') {
                    s.hx = homeX; s.hy = homeY; if (s.t < WORK || ship.dead > 0 || ship.taken > 0) return;
                    s.mode = 'tell'; s.t = 0; s.last = ship.x < b.x ? -1 : 1; s.gap = clamp(floor((ship.x - left) / wide), 0, k.n - 1); api.emit('reach', ship.x, k.top);
                } else if (s.mode === 'tell') { // it hangs over the gap it will come through
                    if (!phase) rest(b); const f = smooth(min(1, s.t / .6)); s.hx = homeX + (x - homeX) * f; s.hy = homeY + (k.top - 22 - homeY) * f; if (s.t >= TELL) { s.mode = 'in'; s.t = 0; s.from = k.pushed; s.at = k.x; s.room = k.x > 90 ? -1 : 1; }
                } else if (s.mode === 'in') {
                    if (!phase) rest(b); s.hx = x; const down = smooth(min(1, s.t / .4)); s.hy = k.top - 22 + 62 * down; const stay = STAY[api.level] + (s.stuck > 60 ? 1 : 0);
                    if (down > .4 && api.touches(s.hx, s.hy, 7, 9) && !(api.last() && s.stuck < 62)) api.struck();
                    if (s.t < .25) { s.from = k.pushed; s.at = k.x; }
                    if (abs(k.pushed - s.from) > NEED && abs(k.x - s.at) > NEED * .7) { s.mode = 'open'; s.t = 0; s.stuck = 0; s.open = OPEN + (api.level ? 0 : 1.5); s.squeeze = 1; k.shake = 1; k.hold = 1; b.hurt = 1; b.hp -= 5; api.clear(); api.emit('caught', s.hx, k.top, api.gain(1500)); api.emit('bossPart', b.x, b.y - 20, 0, 'cap'); }
                    else if (s.t > stay) { s.mode = 'back'; s.t = 0; }
                } else if (s.mode === 'back') { const f = smooth(min(1, s.t / .5)); s.hx = x + (homeX - x) * f; s.hy = k.top + 36 + (homeY - k.top - 36) * f; if (s.t >= .5) { s.mode = 'work'; s.t = 0; } }
                else { // held by the wrist
                    rest(b); s.hx = x; s.hy = k.top + 34; s.open -= dt; if (api.every(s.t, dt, 1.5 - api.level * .15) && s.t > 1) for (const side of [-1, 1]) api.shoot(side * 24, 20, api.aim(side * 24, 20) + side * .1, 58);
                    if (s.open <= 0) { k.hold = 0; s.mode = 'back'; s.t = 0; api.emit('fold', b.x, b.y, 0); }
                }
            },
            hit: (api, part) => part.id === 'head' ? '' : api.boss.keep.mode === 'open' ? 'pass' : 'deflect',
            stuck: b => b.keep.stuck, lure: (b, p) => p.id === 'head' ? 95 : 60,
            /* What a careful player would do: out from under the hand, then against the side that has more room. */
            hand(g, input) {
                const s = g.boss.keep, k = g.k3; if (!s || g.boss.entering || s.mode !== 'tell' && s.mode !== 'in') return;
                const side = s.room, hx = s.hx; if (s.mode === 'tell' || s.t < .3) input.move = abs(g.ship.x - hx) < 26 ? (g.ship.x < hx ? -1 : 1) : input.move; else input.move = side; // along the floor one passes under the hand
            },
            draw(ctx, boss, t, calm) {
                const s = boss.keep, {dying} = boss, x = boss.x, y = boss.y, open = s && s.mode === 'open' || dying > 0, worn = min(2, boss.phase || 0), wind = calm || dying ? 0 : floor(t * 2.2) % 3, nod = calm || dying ? 0 : round(1.4 * sin(t * .8) + sin(t * 1.9)), lean = clamp(((boss.ship || 90) - x) / 40, -2, 2), headX = x + lean + nod, tell = telling(boss), rest = dying ? smooth(min(1, dying * 2.4)) : 0;
                const fade = max(0, (dying - .5) * 2), show = (art, px, py) => fade ? waver(ctx, art, px, py, 0, t, fade) : put(ctx, art, px, py), body = coat()[worn][wind]();
                const pocket = calm || dying ? 0 : round(sin(t * 1.1)); show(bird()[worn || dying ? 1 : 0], x - 34, y + pocket);
                show(lamp()[open ? 1 : 0][worn > 1 ? 1 : 0], headX, y - 18 + rest * 5);
                if (open && !fade) { // the shutters are up, and there it is
                    const small = rest > .6, fx = round(headX + 1), fy = round(y - 16 + rest * 5), f = calm ? 0 : floor(t * 7) & 3; if (small) { ctx.fillStyle = FLAME[3]; ctx.fillRect(fx - 3, fy + 5, 6, 6); ctx.fillStyle = FLAME[1]; ctx.fillRect(fx - 2, fy + 3, 3, 7); } else { put(ctx, flame()[f], fx, fy); /* No face, only two folds in the fire that look like closed lids. Now and then it yawns. */
                        const yawn = calm || boss.hurt > .5 ? 0 : clamp(sin(t * .9) * 4 - 3), hit = boss.hurt > .5, ex = fx + round(lean); ctx.fillStyle = '#c05c34'; for (const [at, wide, low] of [[-7, 6, 0], [2, 5, 1]]) for (let k = 0; k < wide; k++) ctx.fillRect(ex + at + k, fy + low + (hit ? (k === 0 || k === wide - 1 ? 1 : 0) : k === 0 || k === wide - 1 ? 0 : 1), 1, 1); if (yawn > 0) { const h = 1 + round(yawn * 3); ctx.fillRect(ex - 1, fy + 6, 3, h); ctx.fillStyle = '#8c3838'; if (h > 2) ctx.fillRect(ex, fy + 7, 1, h - 2); } }
                }
                show(body, x, y + 24); show(scarf()[worn ? 1 : 0], x + 1, y + 10);
                /* The keys to everything, on one ring, and a bat that uses it for a bed. */
                if (!fade) { const kx = round(x + 39 + (calm ? 0 : 2 * sin(t * 1.3))), ky = round(y + 27); for (let i = 0; i < 26; i++) { const a2 = i / 26 * TAU; ctx.fillStyle = DARK; ctx.fillRect(round(kx + cos(a2) * 9) - 1, round(ky + sin(a2) * 9) - 1, 3, 3); } for (let i = 0; i < 40; i++) { const a2 = i / 40 * TAU; ctx.fillStyle = GOLD[a2 > 3 ? 1 : 2]; ctx.fillRect(round(kx + cos(a2) * 9), round(ky + sin(a2) * 9), 1, 1); }
                    for (let i = 0; i < 4 - worn; i++) put(ctx, key()[i % 3], kx - 9 + i * 5 + (calm ? 0 : round(sin(t * 2.2 + i * .9))), ky + 13 + (i * 5 % 4)); put(ctx, bat()[calm ? 0 : floor(t * .8) & 1], kx + 8, ky + 17); }
                /* Moths. They have always liked it. */
                for (let i = 0; i < (dying ? 7 : 4); i++) { const go = calm ? i * 1.7 : t * (.7 + i * .13) + i * 1.7, far = 24 + i * 4 + 6 * sin(go * 1.7) + dying * 46, mx = headX + cos(go) * far, my = y - 24 + sin(go * 1.3) * (13 + i * 2) - dying * 20; put(ctx, moth()[calm ? 1 : floor(t * 7 + i) & 1], mx, my); }
                if (worn > 1 && !fade) { ctx.fillStyle = GOLD[3]; ctx.fillRect(round(x) + 27, round(y) + 7, 1, 17); ctx.fillStyle = '#ffffff'; for (let q = 0; q < 10; q++) ctx.fillRect(round(x) + 28 + q, round(y) + 7 + (calm ? 0 : round(sin(t * 5 - q * .6))), 1, 6); } // somebody in there gives up
                if (tell) gather(ctx, x, y + 18, boss.attack.p, t, '#ffd45c', 24);
            },
            arm: {sleeve, glove}
        };
    }

    /* ---------- What it looks like ---------- */

    const K = '#06100e', FOOD = [['..KKKK..', '.KWWLWK.', 'KWLWWWLK', 'KWWWLWWK', 'KLWWWWWK', '.KWLWWK.', '..KKKK..', '........'], ['.....KK.', '..KKKGK.', '.KRRGRK.', 'KRWRRRRK', 'KRRRRRRK', 'KRRRRRDK', '.KRRRDK.', '..KKKK..'], ['..KKKK..', '.KYYYYK.', 'KYPPPPYK', 'KYPKKPYK', 'KYPKKPYK', 'KYPPPPYK', '.KYYYYK.', '..KKKK..'], ['KKKKKKKK', 'KRRWWRRK', 'KRRWWRRK', '.KRWWRK.', '.KRWWRK.', '..KRRK..', '..KRRK..', '...KK...']], INK = {K: '#10100c', W: '#fffdf0', L: '#ffe090', R: '#ff6a5c', G: '#7cd86c', D: '#a83048', Y: '#f0b058', P: '#ffb0d0'};
    let food = null; const NUMBERS = ['NONE LEFT', 'LAST OF ITS KIND'], SAYS = {eats: 'IT EATS', trick: 'IT DOES A TRICK', quiet: 'PLEASE BE QUIET', loan: 'ON LOAN'};
    function look() {
        const pixel = rows => { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); rows.forEach((row, j) => [...row].forEach((q, i) => { if (q !== '.') { x.fillStyle = INK[q]; x.fillRect(i, j, 1, 1); } })); return c; };
        const bar = (ctx, x, y, w, h, light, mid, dark) => { ctx.fillStyle = K; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = mid; ctx.fillRect(x, y, w, h); ctx.fillStyle = light; ctx.fillRect(x, y, w > h ? w : 1, w > h ? 1 : h); ctx.fillStyle = dark; ctx.fillRect(w > h ? x : x + w - 1, w > h ? y + h - 1 : y, w > h ? w : 1, w > h ? 1 : h); };
        return {
            /* Behind the ship: the floor of the cage and its thin bars at the back. */
            under(ctx, g) {
                const k = g.k3; if (!k || !k.on) return; const left = round(k.x - k.w / 2), wide = round(k.w);
                window.ShooterPixels.veil(ctx, '#04100c', .5, left, k.top, wide, k.foot - k.top);
                ctx.fillStyle = '#2c5448'; for (let i = 1; i < k.n; i++) ctx.fillRect(round(k.x - k.w / 2 + i * k.w / k.n), k.top, 1, k.foot - k.top);
            },
            over(ctx, g, time, calm, tools) {
                const k = g.k3; if (!k || !k.on) return; if (!food) food = FOOD.map(pixel);
                const iron = tools?.dusk ? ['#6c9484', '#3c6458', '#24483e'] : ['#e4fff0', '#78b09c', '#34645a']; // rolling to and fro in a crowd, white bars would flicker
                const jolt = calm ? 0 : round(sin(time * 40) * 1.5 * k.shake), x = k.x + jolt, left = round(x - k.w / 2), wide = round(k.w), {boss} = g, s = boss.on && !boss.dying && boss.keep, arm = boss.def?.arm;
                for (const t of k.treats) if (t.on && !(t.down > 2.4 && !calm && floor(t.down * 6) & 1)) ctx.drawImage(food[t.look], round(t.x) - 4, round(t.y) - 4 - (t.down ? 0 : calm ? 0 : round(abs(sin(t.t * 5)) * 2)));
                if (s && arm && s.mode !== 'work' && !boss.entering) { // the arm goes behind the bars it came through
                    const x0 = boss.x + 34 * s.last, y0 = boss.y + 26, caught = s.mode === 'open', pull = caught && !calm ? round(sin(time * 26) * 1.4) : 0;
                    for (let i = 0; i <= 14; i++) { const f = i / 14, bow = sin(f * PI) * 10 * s.last; ctx.drawImage(arm.sleeve(), round(x0 + (s.hx - x0) * f + bow) - 7, round(y0 + (s.hy - 13 - y0) * f + pull * f) - 7); }
                    const art = arm.glove()[caught || s.mode === 'tell' ? 1 : 0]; ctx.drawImage(art, round(s.hx - art.width / 2) + pull, round(s.hy - art.height / 2));
                    if (s.mode === 'tell') { ctx.fillStyle = '#ffd45c'; const near = floor((1 - min(1, s.t / 1.15)) * 8); for (const side of [-1, 1]) { ctx.fillRect(round(s.hx + side * (7 + near)) - 1, k.top - 9, 2, 5); ctx.fillRect(round(s.hx + side * (7 + near)) - 1, k.top - 2, 2, 2); } }
                }
                if (k.open) { bar(ctx, left - 3, k.top - 4, wide + 6, 8, '#ffe0a0', '#b07c3c', '#604020'); for (let i = 0; i < wide; i += 9) { ctx.fillStyle = '#604020'; ctx.fillRect(left + i, k.top - 3, 1, 6); } for (const side of [0, 1]) bar(ctx, left + side * wide - 2, k.top + 5, 3, k.foot - k.top - 5, '#b8e0cc', '#5c9080', '#2c5448'); }
                else { for (let i = 0; i <= k.n; i++) { const edge = i === 0 || i === k.n, px = round(x - k.w / 2 + i * k.w / k.n); bar(ctx, px - (edge ? 2 : 2), k.top - 4, 5, edge ? k.foot - k.top + 4 : 10, ...iron); } bar(ctx, left - 2, k.top - 7, wide + 5, 2, ...iron); }
                bar(ctx, left - 3, k.foot, wide + 7, 3, ...iron); for (const side of [0, 1]) { const wx = left + side * wide + (side ? -8 : 2); ctx.fillStyle = K; ctx.fillRect(wx - 1, k.foot + 3, 9, 8); ctx.fillStyle = '#78b09c'; ctx.fillRect(wx, k.foot + 4, 7, 6); ctx.fillStyle = K; ctx.fillRect(wx + 2 + (floor(abs(k.x) / 2) & 1), k.foot + 6, 2, 2); }
                /* The sign. It is always right. */
                const text = k.open ? 'BACK SOON' : g.ship.dead > 0 && g.state !== 'over' ? 'NOT ON SHOW TODAY' : k.sign > 0 && SAYS[k.says] || NUMBERS[g.lives] || `SHIP. ${g.lives} LEFT`, w = min(wide - 22, 104), fits = text.length * 6 + 2 <= w || k.open;
                const own = fits ? text : text.length > 15 ? 'NOT TODAY' : text, half = max(12, own.length * 3 + 2); ctx.fillStyle = K; ctx.fillRect(round(x) - half - 1, k.foot + 3, half * 2 + 2, 10); ctx.fillStyle = '#ffd98a'; ctx.fillRect(round(x) - half, k.foot + 4, half * 2, 8); window.ShooterLetters.write(ctx, own, round(x), k.foot + 8, '#241408', {edge: ''});
                if (!k.open || k.fed) for (let i = 0; i < FULL; i++) { const px = round(x) - 17 + i * 6; ctx.fillStyle = K; ctx.fillRect(px - 1, k.top - 14, 6, 6); ctx.fillStyle = i < k.fed ? '#ffe090' : '#3c5c50'; ctx.fillRect(px, k.top - 13, 4, 4); }
                if (k.clap > 0) for (let i = 0; i < 9; i++) { const px = 14 + i * 19, py = 160 + round(sin(i * 2.4) * 8) - (calm ? 0 : floor(time * 4 + i) % 2 * 2); ctx.drawImage(food[0], px, py); }
            }
        };
    }
    return {zoo: true, rules, boss, look: look()};
});

/*
 * Kaleidovoid. Rules only; the pictures are in shooter-x2-look.js and shooter-x2-glass.js, and all of it comes late.
 * It is the whole picture, and it is worn down by ordinary shooting, four times as far as it goes. Each time it answers with one
 * pattern in which touching and not touching change places. Its name says which (boss.wake.lit): 'a' avoid, 'c' collide, '' neither.
 *   1 piece   every slice throws the same, and one place in it is empty. Be what is missing
 *   2 twins   five of them hang in the mirrors. One moves the way you do
 *   3 halves  a splinter is half an O. Where two halves meet, they are whole
 *   4 before  the last seconds come again exactly, and in the glass somebody flies as you did
 * Three times before the third it asks for something else: a ring that only somebody with a piece of its gold gets through (shooter-x2-collide.js).
 * After the fourth it can be shot to nothing; what follows is in shooter-x2-after.js.
 * What is lost with each stays lost: two mirrors, the colors, the tube, the last mirror. Then its rules begin to fail:
 * the picture has no edges (boss.wake.wrap), things lie in the wrong order (.order), an end that is none (.end). They are off when it is.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(() => require('./shooter-x2-look.js'), () => require('./shooter-x2-attacks.js'), () => require('./shooter-x2-void-acts.js'), () => null, () => require('./shooter-x2-glitch.js'), () => null, () => require('./shooter-x2-after.js'), () => [require('./shooter-last.js'), require('./shooter-host.js'), require('./shooter-voice.js')], () => require('./shooter-x2-collide.js'), () => null, () => require('./shooter-x2-shell.js'), () => null, () => require('./shooter-x2-end.js'), () => null, () => require('./shooter-x2-tunnels.js'), () => null); else root.ShooterX2Bosses = make(() => root.ShooterX2Look, () => root.ShooterX2Attacks, () => root.ShooterX2VoidActs, () => root.ShooterX2VoidLook, () => root.ShooterX2Glitch, () => root.ShooterX2GlitchLook, () => root.ShooterX2After, () => [root.ShooterLast, root.ShooterHost, root.ShooterVoice], () => root.ShooterX2Collide, () => root.ShooterX2CollideLook, () => root.ShooterX2Shell, () => root.ShooterX2ShellLook, () => root.ShooterX2End, () => root.ShooterX2EndLook, () => root.ShooterX2Tunnels, () => root.ShooterX2TunnelsLook);
})(typeof self !== 'undefined' ? self : this, function (looks, does, soul, soulLook, all, allLook, after, somebody, full, fullLook, egg, eggLook, end, endLook, tube, tubeLook) {
    'use strict';
    const {sin, cos, abs, min, max, floor, round, hypot, atan2, PI} = Math, DOWN = PI / 2, TAU = PI * 2, W = 180, H = 270, X = 90, Y = 104, BIG = {size: 2};
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, ease = v => (v = clamp(v)) * v * (3 - 2 * v);
    const LIMITS = [.66, .33, 0, .45], PACE = [1.5, 1.15, .9, .68], MANY = [9, 13, 17, 23], PAIRS = [1, 1, 1, 2], WEAR = [.9, 1.05, 1.35, 1.8], STRIP = 27, TURN = .5, ROOM = .9; // STRIP: its name's place, where no shot flies. ROOM: how long the name stands before anything of its kind can arrive
    const REACH = 5, SOCKET = {x: 90, y: 214, r: 9, hold: 1.1}, ROW = 206, HALF = {far: 62, come: 2.1, hold: 1.5, y: 212}, BACK = 4.2;

    const thing = () => ({on: false, kind: '', x: 0, y: 0, x0: 0, y0: 0, vx: 0, vy: 0, t: 0, k: 0, side: 1, near: 0});
    function fresh(seed) {
        return {solved: 0, wall: 0, key: '', t: 0, age: 0, stuck: 0, broke: 0, lit: '', was: '', since: -9, seed, turn: 0, round: 0, step: '', stepT: 0, stepN: 0, held: 0, seam: 90,
            things: Array.from({length: 12}, thing), path: new Float32Array(1024), n: 0, dice: 0, ghost: {on: false, x: 0, y: 0, near: 0}, gone: 0, inside: 0, wrap: false, warn: 0, order: 0, end: 0, met: 0, calmT: 0, rest: 0, now: {}, full: full().fresh(), bag: [], bagOf: -1, drawnIn: 0, ran: '', did: '', drawn: -1, pick: 0};
    }
    const say = (api, s, lit) => { if (s.lit === lit) return; s.was = s.lit; s.lit = lit; s.since = s.age; api.emit('name', X, 16, lit === 'c' ? 1 : lit === 'a' ? 2 : 0); };
    /* A part of a pattern: what the name says in it, and how long ago it began. */
    function go(api, s, step, lit) { s.step = step; s.stepT = 0; s.stepN = 0; say(api, s, lit); }
    /* Whoever lets it pass gets its old name back, and its ordinary flowers, before it asks again. */
    const miss = (api, s) => { clearThings(s); go(api, s, 'pause', ''); };
    const free = s => s.things.find(o => !o.on);
    function put(s, kind, x, y, vx = 0, vy = 0, k = 0) { const o = free(s); if (!o) return null; Object.assign(o, {on: true, kind, x, y, x0: x, y0: y, vx, vy, t: 0, k, side: 1, near: 0}); return o; }
    const clearThings = s => { for (const o of s.things) o.on = false; s.ghost.on = false; };

    /* ---------- What it throws while it waits to be understood ---------- The rest is in shooter-x2-attacks.js. */
    const pace = api => PACE[api.level];
    /* One shot in one slice is a shot in all of them, there and mirrored. a: from the middle of a slice, 0 to 1. */
    function mirror(api, n, r, a, out, speed, more, turn = 0) {
        for (let k = 0; k < n; k++) for (let side = -1; side <= 1; side += 2) { const at = k / n * TAU + turn + side * a * PI / n; api.shoot(cos(at) * r, sin(at) * r, at + side * out, speed, more?.[side < 0 ? 0 : 1]); if (a === 0 || a === 1) break; }
    }
    const curl = v => [{turn: -v}, {turn: v}], CURL = curl(.13), TIGHT = curl(.2);
    const rose = {id: 'rose', tell: .5, length: 9, rest: .5, step(t, dt, api) {
        const s = api.boss.wake; if (!api.every(t, dt, .95 * pace(api))) return; const n = MANY[api.level], k = s.turn++; for (let i = 0; i < n * 2; i++) { const a = (i + (k & 1) / 2) / (n * 2) * TAU; api.shoot(cos(a) * 16, sin(a) * 16, a, 30, (k + i & 1 ? CURL : TIGHT)[k & 1]); }
    }};
    /* Afterwards there is little, and it is large. It comes out of nothing. */
    const hush = {id: 'hush', tell: 1, length: 9, rest: 1.6, step(t, dt, api) {
        const s = api.boss.wake; if (!api.every(t, dt, 1.9 * pace(api))) return; const n = MANY[api.level] + 6, k = s.turn++; for (let i = 0; i < n; i++) { const a = (i + k * .38) / n * TAU; if ((i + k * 3) % 7 > 1) api.shoot(cos(a) * 40, sin(a) * 40, a, 34, BIG); }
    }};

    /* ---------- The five patterns with a name ---------- */
    const met = (api, s, x, y) => { s.met++; s.broke = max(s.broke, .4); api.boss.hurt = 1; api.emit('collide', x, y, api.gain(500)); };
    const reach = (api, o, r = REACH) => api.g.ship.dead <= 0 && api.touches(o.x, o.y, 0, 0, r);
    const CUES = ['', 'x2a', 'x2c', 'x2a', 'x2d'], FIRST = ['', 'seek', 'closed', 'apart', 'now'], WALL = [null,
        /* Its flowers look for you in every slice at once. Then they all leave the same place free. */
        {key: 'piece', open(api, s) { go(api, s, 'seek', 'a'); }, step(api, s, dt) {
            const {ship} = api.g, t = s.stepT, socket = s.things.find(o => o.on);
            if (s.step === 'seek') {
                if (t > ROOM && t < 2.9 && api.every(t, dt, 1.05 * pace(api), ROOM)) { const a = api.aim(0, 0); for (let k = 0; k < 12; k++) for (let i = -1; i <= 1; i++) api.shoot(cos(a + k / 12 * TAU) * 16, sin(a + k / 12 * TAU) * 16, a + k / 12 * TAU + i * .07, 58); }
                if (t > 3.5) { go(api, s, 'gap', 'c'); s.held = 0; put(s, 'socket', clamp(ship.x + (ship.x < 90 ? 44 : -44), 34, 146), SOCKET.y); }
                return;
            }
            if (!socket) return; socket.x = socket.x0 + 7 * sin(t * .7); const dx = socket.x - X, dy = socket.y - Y, door = atan2(dy, dx);
            if (t > .3 && t < 8 && api.every(t, dt, .8 * pace(api), .3)) { const n = 40; for (let i = 0; i < n; i++) { const a = door + (i + .5) / n * TAU; if (abs((i + .5) - n / 2) < n / 2 - 1.9) api.shoot(cos(a) * 14, sin(a) * 14, a, 46); } }
            const there = ship.dead <= 0 && hypot(ship.x - socket.x, ship.y - socket.y) < SOCKET.r; socket.near += ((there ? 1 : 0) - socket.near) * min(1, dt * 5); s.held = there && t > ROOM + TURN ? s.held + dt : max(0, s.held - dt);
            if (s.held > SOCKET.hold) { met(api, s, socket.x, socket.y); socket.on = false; api.clear(); fall(api, s); }
            else if (t > 9) miss(api, s);
        }},
        /* Closed, they are thorns. Open, one of them is yours. */
        {key: 'twins', open(api, s) { for (let i = 0; i < 5; i++) put(s, 'twin', 30 + i * 30, ROW, 0, 0, i); go(api, s, 'closed', 'a'); }, step(api, s, dt) {
            const {ship} = api.g, t = s.stepT, open = s.step === 'open';
            if (!open && t < dt * 1.5) { s.seam = floor(api.random() * 5); s.held = 90; }
            if (open && t < dt * 1.5) s.held = ship.x;
            let i = 0; for (const o of s.things) {
                if (!o.on) continue; const mine = i === s.seam, home = 30 + i * 30, swing = open ? clamp((ship.x - s.held) * .4, -7, 7) * (mine ? 1 : -1) : 0; i++;
                const wx = home + swing, wy = (open ? ROW : ROW - 44) + (open ? 0 : 8 * sin(t * 1.6 + i)); o.x += (wx - o.x) * min(1, dt * (open ? 7 : 3)); o.y += (wy - o.y) * min(1, dt * 2.4); o.k = open ? min(1, o.k + dt * 2) : max(0, o.k - dt * 2); o.near = mine ? 1 : 0;
                if (!reach(api, o, open ? REACH : 6)) continue;
                if (!open) { if (o.k < .3) api.struck(); continue; } if (t < ROOM + TURN) continue;
                if (mine) { met(api, s, o.x, o.y); fall(api, s); return; }
                else { for (let q = 0; q < 6; q++) { const a = -DOWN + (q - 2.5) * .42; api.shoot(o.x - X + cos(a) * 12, o.y - Y + sin(a) * 12, a, 40); } api.emit('wrong', o.x, o.y); }
                miss(api, s); return;
            }
            if (!open) { if (t > ROOM && t < 2.5 && api.every(t, dt, .6 * pace(api), ROOM)) for (const o of s.things) if (o.on) api.shoot(o.x - X, o.y + 6 - Y, DOWN + .5 * sin(t * 2 + o.x), 44); if (t > 3.4) go(api, s, 'open', 'c'); }
            else { if (t < 5 && api.every(t, dt, 2.2 * pace(api), 1)) { const n = 20, k = s.stepN++; for (let q = 0; q < n; q++) api.shoot(0, 0, (q + (k & 1) / 2) / n * TAU, 34); } if (t > 6.5) miss(api, s); }
        }},
        /* Two at a time from both sides to one place. The line between them is drawn before they close. */
        {key: 'halves', open(api, s) { s.round = 0; s.seam = 90; go(api, s, 'apart', 'a'); }, step(api, s, dt) {
            const t = s.stepT, [l, r] = s.things, far = (o, d) => { o.x = s.seam + o.side * d; o.y = HALF.y + (o.side > 0 ? 1 : -1) * 0; };
            if (s.step === 'apart') {
                if (t < dt * 1.5) { clearThings(s); s.seam = [50, 130, 90, 60, 120][(s.round * 2 + s.stepN + floor(api.random() * 2)) % 5]; put(s, 'half', 0, 0).side = -1; put(s, 'half', 0, 0).side = 1; }
                const d = HALF.far - 8 * sin(t * 2.2); far(l, d); far(r, d); if (t > .4 && t < 2.1 && api.every(t, dt, .7 * pace(api), .4)) mirror(api, 6, 16, .5, .25, 46, null, s.turn++ * .2);
                if (t > 2.7) go(api, s, 'close', 'c');
            } else {
                const k = ease((t - .5) / HALF.come), whole = t > .5 + HALF.come && t < .5 + HALF.come + HALF.hold, out = ease((t - .5 - HALF.come - HALF.hold) / 1.2), d = HALF.far * (1 - k) + (HALF.far + 40) * out; far(l, d); far(r, d); l.near = r.near = whole ? 1 : 0;
                if (whole && t > ROOM + TURN && reach(api, {x: s.seam, y: HALF.y}, REACH + 1)) { met(api, s, s.seam, HALF.y); clearThings(s); if (++s.round >= PAIRS[api.level]) { api.clear(); fall(api, s); } else go(api, s, 'apart', 'a'); return; }
                if (t > .3 && t < 3 && api.every(t, dt, 1.5 * pace(api), .3)) { const n = 18; for (let i = 0; i < n; i++) api.shoot(0, 0, (i + .5 * (s.stepN & 1)) / n * TAU, 34); s.stepN++; }
                if (out >= 1) miss(api, s);
            }
            if (s.step === 'close' && l.near) return; for (const o of [l, r]) if (o.on && reach(api, o, 3)) api.struck();
        }},
        /* What is thrown depends only on the second, so that it can come again. */
        {key: 'before', open(api, s) { go(api, s, 'now', 'a'); }, step(api, s, dt) {
            const {ship} = api.g, t = s.stepT, again = s.step === 'again', at = floor(t * 60);
            if (t < dt * 1.5) { api.clear(); if (!again) { s.dice = floor(api.random() * 1000); s.n = 0; } if (again) api.emit('again', X, Y); }
            if (!again) { if (at < 512) { while (s.n <= at) { s.path[s.n * 2] = ship.x; s.path[s.n * 2 + 1] = ship.y; s.n++; } } }
            else { const g = s.ghost, i = min(at, s.n - 1) * 2; g.on = true; g.x = W - s.path[i]; g.y = s.path[i + 1]; const d = hypot(g.x - ship.x, g.y - ship.y); g.near += ((d < 34 ? 1 : 0) - g.near) * min(1, dt * 5);
                if (t > ROOM + TURN && ship.dead <= 0 && d < 8) { met(api, s, g.x, g.y); g.on = false; fall(api, s); return; } }
            const q = t - .3, spin = s.dice * .37; if (q > 0 && t < BACK && api.every(q, dt, .5 * pace(api))) { const k = floor(q / (.5 * pace(api))), n = 5 + api.level; for (let i = 0; i < n; i++) api.shoot(cos(i / n * TAU + spin + k * .5) * 42, sin(i / n * TAU + spin + k * .5) * 42, i / n * TAU + spin + k * .5, 52, BIG); }
            if (t > BACK + .8) { if (again) miss(api, s); else go(api, s, 'again', 'c'); }
        }}
    ];

    function open(api, s) {
        const b = api.boss; s.wall = s.solved + 1; s.t = s.stuck = 0; s.key = WALL[s.wall].key; b.hp = max(.5, b.maxHp * LIMITS[s.solved]); b.attack.state = 'rest'; b.attack.t = 0; s.order = s.end = 0; clearThings(s); s.rest = 1.6; api.emit('wallUp', X, Y, s.wall);
    }
    function fall(api, s) {
        const {g, boss: b} = api, n = s.wall; clearThings(s); s.solved = n; s.wall = 0; s.key = ''; s.step = ''; s.broke = 1; s.ran = ''; s.stuck = 0; s.calmT = 0; say(api, s, ''); b.hurt = 1; api.clear(); g.ship.safe = max(g.ship.safe, 1.8); b.attack.state = 'rest'; b.attack.t = -1.6;
        api.emit('wallDown', X, Y, api.gain(5000 * n), String(n)); g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0, wall: n}; if (n === 3) api.endPhase();
    }
    /* What does not hold any more once the tube is gone. Each is seen a while before it counts, and not while a pattern asks for something. */
    function failing(api, s, dt) {
        const {g, boss: b} = api, late = s.calmT, calm = !s.wall && b.ease <= 0;
        if (s.solved >= 3) { const on = calm && late > 5 && (s.solved === 3 || late < 26); s.warn = clamp(s.warn + (on ? dt : -dt) / 1.6); const wrap = s.warn >= 1 || s.wrap && s.warn > .5; if (wrap !== s.wrap) { s.wrap = wrap; g.rules = wrap ? {...g.stage.rules, wrap: true} : g.stage.rules || {}; if (!wrap) g.ship.x = clamp(g.ship.x, 9, 171); api.emit('edges', X, 135, wrap ? 1 : 0); } }
        if (s.solved === 4) { s.order = calm && late > 9 && late < 17 ? clamp(s.order + dt) : clamp(s.order - dt); s.end = calm && late > 21 && late < 26 ? s.end + dt : 0; if (s.end && s.end <= dt * 1.5) api.emit('noend', X, Y); }
    }

    /* Which attack is next is drawn while the last one rests. The rules count on by one, except at the start of a movement. */
    function choose(api, s, dt) {
        const bag = does(), b = api.boss, a = b.attack, n = does().LIST.length; if (a.state === 'tell') { if (!s.told) { s.told = true; bag.begin(api, s); } bag.hurry(api, s, dt); } if (a.state !== 'rest') { s.drawn = -1; return; } s.told = false;
        if (s.drawn !== s.solved) { s.drawn = s.solved; s.pick = does().next(s, api.random); } a.index = b.fresh === b.phase ? (s.pick + n - 1) % n : s.pick;
    }

    function bosses(brushes) {
        const attacks = does(), turn = full(), look = looks()?.create(brushes, {X, Y, collide: fullLook()?.create(brushes, turn), ACTS: attacks.ALL, LOOKS: attacks.LOOKS, marks: b => b.game ? attacks.marks(b.game) : [], SOCKET, HALF, TURN, STRIP, LIMITS, REST: tube().REST, peep: () => voids?.body?.peep}), heart = {id: 'heart', x: 0, y: 0, w: 60, h: 40, weak: true};
        const steer = (g, x, y, worth = 260) => ({worth, x, y});
        const voids = soulLook()?.create(brushes, soul()), shell = eggLook()?.create(brushes, egg(), voids), everybody = allLook()?.create(brushes, all(), {prepare: () => look.prepare() && voids.prepare() !== false && shell.prepare(), trace: soulLook().trace, get body() { return voids.body; }}), tubes = tubeLook()?.create(brushes, tube(), {snow: () => stage.snow(), peep: () => voids.body?.peep}); const [last, hosts, voice] = somebody();
        brushes.own('xl'); const stage = hosts.host({...brushes, peep: () => voids?.body?.peep}); brushes.own('');
        return {xl: last.boss({id: 'xl', host: stage, back: voice.BACK}), xt: tube().boss(tubes), x3: end().after(egg().after(soul().boss(voids), shell), endLook()?.create(brushes, end())), xs: egg().boss(shell), xg: all().boss(everybody), x2: {
            id: 'x2', gold: true, tells: attacks.tells, calls: attacks.calls, name: 'Kaleidovoid', line: 'You have looked at it all this time.', w: 60, h: 40, enter: 5, trick: true, slow: true, whole: true,
            hints: {
                piece: ['Every slice of it is the same. One place in it is empty.', 'All its rings leave the same place free.', 'Fly into the empty place and stay there for a moment.'],
                twins: ['Four of them are only mirrors.', 'Move, and watch which one goes the way you go.', 'When they are open, touch the one that moves with you.'],
                halves: ['A splinter is half of something.', 'Wait where the two halves will meet.', 'Fly into the ring while its two halves are joined.'],
                before: ['This has happened before. A moment ago.', 'Somebody flies as you flew, on the other side of the glass.', 'When it all comes again, fly into the other ship.']
            },
            resume: n => n >= 3 ? 1 : 0, cue: b => { const s = b.wake; return b.dying || !s ? 'x2' : s.wall && s.step ? CUES[s.wall] : s.solved > 2 ? 'x2b' : 'x2'; }, fills: () => true,
            move(t, phase, out) { out.x = X; out.y = Y; },
            phases: [{hp: 700, parts: [heart], attacks: attacks.LIST}, {hp: 560, parts: [heart], attacks: attacks.LIST}],
            start(api) {
                const {boss: b, g} = api, from = typeof api.half === 'number' ? api.half : 0; if (!b.wake) b.wake = Object.assign(fresh(api.random()), {solved: from}); const s = b.wake;
                s.wall = 0; s.key = ''; s.t = s.stuck = s.calmT = s.gone = s.inside = s.warn = s.order = s.end = 0; s.wrap = false; g.rules = g.stage.rules || {}; g.safety = false; g.outcome = ''; s.lit = ''; clearThings(s); if (s.solved && s.solved !== 3) b.hp = b.maxHp * LIMITS[s.solved - 1];
            },
            roof: (b, high) => b.dying ? 60 : high,
            dies: () => after().AT.end,
            die(api, dt) { const s = api.boss.wake, {g} = api; if (!s.gone) { clearThings(s); s.wrap = false; s.warn = s.order = s.end = 0; g.rules = g.stage.rules || {}; g.ship.x = clamp(g.ship.x, 9, 171); } after().step(api, s, {X, Y, say}, dt); },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.wake; s.age += dt; s.broke = max(0, s.broke - dt * .7); attacks.mind(api, dt); choose(api, s, dt); b.game = api.g; if (b.entering <= 0) turn.run(api, s, dt, say, LIMITS);
                for (const q of api.g.bullets) if (q.on && q.y < STRIP) q.on = false; // that is where its name stands
                if (b.entering > 0) return; if (b.ease <= 0 && !s.wall) s.calmT += dt; failing(api, s, dt); if (!s.wall || b.ease > 0) return;
                b.attack.state = 'rest'; b.attack.t = 0; s.t += dt; if (s.rest > 0) { s.rest -= dt; if (s.rest <= 0) WALL[s.wall].open(api, s); return; } s.stuck += dt; s.stepT += dt; if (s.step !== 'pause') WALL[s.wall].step(api, s, dt); else if (s.stepT < 11) (phase ? hush : rose).step(s.stepT, dt, api); else if (s.stepT > 12.5) { if (s.wall === 2) WALL[2].open(api, s); else go(api, s, FIRST[s.wall], 'a'); }
            },
            shot(api, shot) {
                const b = api.boss, s = b.wake; if (b.entering > 0 || b.ease > 0) return false; if (turn.shot(api, s, shot)) return true; if (shot.y > Y + 60) return false;
                const d = hypot(shot.x - X, shot.y - Y); if (d > 26) return false; if (b.attack.id === 'echo' && b.attack.state === 'fire') attacks.ALL.echo.shot(api, shot);
                if (s.wall) { api.emit('deflect', shot.x, shot.y); return true; }
                b.hurt = 1; b.hp -= api.counts((shot.weight || 1) * WEAR[api.level]); api.gain(10 * api.g.multiplier); api.emit('hit', shot.x, shot.y, 1, 'boss');
                if (s.full.on || s.solved < turn.STRETCHES && s.full.n <= s.solved) turn.hold(s, b, LIMITS); /* the wall waits for the ring of its stretch */ else if (s.solved === 4 ? b.hp <= 0 : b.hp <= b.maxHp * LIMITS[s.solved] + .5) { if (s.solved === 4) api.endPhase(); else open(api, s); }
                return true;
            },
            /* Nobody loses the last ship to a thing they have not been told. The last hint comes after a minute. */
            mercy: b => !!b.wake && (!!b.wake.wall && b.wake.stuck < 66 || turn.mercy(b.wake)),
            stuck: b => b.wake.stuck, hintsAt: () => [20, 40, 60],
            /* How the pilot plays it: the same hands, a moment after it could have seen it. It has not found the way on. */
            hand(g, input) { input.exact = false; },
            goal(g) {
                const s = g.boss.wake, {ship} = g; if (!s || g.boss.entering > 0 || g.boss.dying) return null; if (s.full.on) return turn.goal(g, s); if (!s.wall) return attacks.goal(g); if (s.stepT < .4) return null;
                if (s.step === 'gap') { const o = s.things.find(q => q.on); return o && steer(g, o.x, o.y); }
                if (s.step === 'open') { if (s.stepT < 1.6) return steer(g, s.held + 16 * sin(s.stepT * 4), 236); const o = s.things.filter(q => q.on)[s.seam]; return o && (abs(ship.x - o.x) > 6 && ship.y < o.y + 14 ? steer(g, o.x, 238) : steer(g, o.x, o.y)); }
                if (s.wall === 3) return steer(g, s.seam, s.things[0].near ? HALF.y : HALF.y + 18);
                if (s.step === 'again' && s.stepT > 1) { const i = min(s.n - 1, floor((s.stepT + .3) * 60)) * 2; return steer(g, W - s.path[i], s.path[i + 1]); }
                return null;
            },
            dangers(g, danger) { const s = g.boss.wake; if (!s) return; attacks.dangers(g, danger); turn.dangers(s, danger); for (const o of s.things) if (o.on && (o.kind === 'twin' && (s.step === 'closed' || !o.near) || o.kind === 'half' && !o.near)) danger(o.x, o.y, 0, 0, 4, 5, 900); },
            targets(g, consider) { const b = g.boss, s = b.wake; if (b.entering > 0 || !s) return; if (!s.wall) consider(X, Y, 0, 80, -1); },
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); tubes?.prepare(); }, // the walls of its second half, a little in every picture
            over(ctx, b, t, calm) { look?.over(ctx, b, t, calm); },
            under(ctx, q) { look?.under(ctx, q); }, shard(ctx, q, b) { look?.shard(ctx, q, b); }, // its shots have a shape of their own
            orb: (ctx, b, x, y) => !!look?.orb(ctx, b, x, y), // gold while it wears a shell
            bar: (ctx, b, color, t, calm) => look ? (look.bar(ctx, b, t, calm), true) : false
        }};
    }
    return {bosses};
});

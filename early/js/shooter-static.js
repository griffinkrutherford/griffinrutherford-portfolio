/*
 * Uncle Static himself: the boss of the TV world, in the middle of the journey. A proper host in a proper set, and a proper fight: it is
 * shot at and dodged, and nothing is asked of the page, the score, the sound or the Pause button. (What stands behind the glass and looks
 * like him is shooter-host.js.) Everything he does is a programme:
 *   evening    he deals cards, somebody claps, the plugs play a tune
 *   channels   he turns the dial, and with every channel the whole picture changes: the weather, the kitchen, the wheel, the test card
 *   late       the late show: your last few seconds again, laughter, and two channels in one picture
 * Then he goes home (leave): a look at the clock, his hat, his own plug, and out of the picture. The set stays on, with a warm chair in it.
 * True of him, and only of him: the hat hangs on the left ear of the set and he takes it with his left hand; he looks at the clock BEFORE
 * he changes the programme; he says good evening once the clapping is over.
 * boss.show is his state. Pure logic; the picture is shooter-static-look.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterStatic = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, max, min, floor, hypot, atan2, PI} = Math, TAU = PI * 2, DOWN = PI / 2, W = 180, H = 270, GROWS = .4, TAPE = 256, RATE = 30;
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => (v = clamp(v)) * v * (3 - 2 * v);
    /* The pictures that can be on: the studio, four channels, the studio late at night. */
    const ON = {studio: 0, weather: 1, kitchen: 2, wheel: 3, card: 4, night: 5}, CHANNELS = ['weather', 'kitchen', 'wheel', 'card'];

    /* ---------- Shots that only he has ---------- */
    const KINDS = {
        dealt: 'leaves a hand sideways and swings down, as over a table',
        clap: 'two hands that meet and part while they fall',
        sung: 'goes down a stair: along, down, along, down',
        shower: 'falls, and bends away from a high and toward a low',
        plate: 'slides along the table and tips over its edge where a place is laid',
        wedge: 'runs straight out from the hub, in the parts of the wheel that are dark',
        slab: 'sinks with its whole column, holds in the middle of the picture, sinks on'
    };
    const CLAP = 1.15, WIDE = 9, STEP = .3, REACH = 74, EDGE = 128, HOLD = 150, HELD = .45, COLUMN = W / 7, SHORT = .62, VOLLEY = 9;
    const apart = t => 3.5 + WIDE * (.5 + .5 * cos(t / CLAP * TAU)), out = b => b.y > H + 8 || b.x < -16 || b.x > W + 16 || b.y < -30 || b.t > 14;
    function minds({g}) {
        const go = (b, dt) => { b.x += b.vx * dt; b.y += b.vy * dt; return out(b) ? 1 : 2; };
        return {
            /* v: where it wants to go; a: where it goes. */
            dealt(b, dt) { const left = b.v - b.a, turn = 1.9 * dt; b.a += clamp(left, -turn, turn); b.vx = cos(b.a) * b.speed; b.vy = sin(b.a) * b.speed; return go(b, dt); },
            /* u: the middle of the pair; n: which hand; v: when it began. */
            clap(b, dt) { const t = g.time - b.v, x = b.u + b.n * apart(t); b.vx = (x - b.x) / max(dt, .001); b.vy = b.speed; b.x = x; b.y += b.vy * dt; return out(b) ? 1 : 2; },
            sung(b, dt) { const k = floor(b.t / STEP), down = k & 1, side = k >> 1 & 1 ? -b.n : b.n; b.vx = down ? 0 : side * b.speed * .9; b.vy = down ? b.speed * 1.25 : b.speed * .35; if (b.x < 7 && b.vx < 0 || b.x > W - 7 && b.vx > 0) b.vx = 0; return go(b, dt); },
            shower(b, dt) {
                const s = g.boss.show; let pull = 0; if (s && s.high.on > 0) for (const c of [s.high, s.low]) { const dx = c.x - b.x, dy = c.y - b.y, d = hypot(dx, dy * .8); if (d < REACH) pull += (c === s.low ? 1 : -1) * (dx < 0 ? -1 : 1) * (1 - d / REACH) * c.on; }
                b.vx = clamp(b.vx + pull * 190 * dt, -b.speed, b.speed) * (1 - .5 * dt); b.vy = b.speed; return go(b, dt);
            },
            /* u: where it tips; n: the way along the table. */
            plate(b, dt) {
                if (b.v) { b.speed = min(b.speed + 95 * dt, 104 * b.v); b.vx = 0; b.vy = b.speed; return go(b, dt); }
                b.vx = b.n * b.speed; b.vy = 0; b.x += b.vx * dt; if ((b.u - b.x) * b.n > 0) return out(b) ? 1 : 2;
                b.x = b.u; b.v = b.speed / 128; b.speed = 14; b.vx = 0; b.vy = b.speed; return 2;
            },
            wedge(b, dt) { return go(b, dt); },
            /* u: how long it has held. */
            slab(b, dt) { if (b.y >= HOLD - b.n * 13 && b.u < HELD) { b.u += dt; b.vx = b.vy = 0; return 2; } b.vx = 0; b.vy = b.speed; return go(b, dt); }
        };
    }

    /* ---------- The programmes ---------- */
    const put = (api, kind, x, y, angle, speed, size) => { const b = api.shoot(x - api.boss.x, y - api.boss.y, angle, speed); if (b) { b.kind = kind; b.size = size || 1; b.a = angle; b.u = b.v = b.n = 0; } return b; };
    const nth = (t, gap) => floor(t / gap + .5), slower = api => 1.16 - api.level * .08, HAND = 60;
    const show = api => api.boss.show;

    /* shows, from: what comes, and out of which hand. The room draws the sign itself (shooter-static-look.js), so nothing swells there. */
    const HANDS = [[-HAND, 22], [HAND, 22]], signed = () => {};
    const deal = {id: 'dealing', shows: 'dealt', from: HANDS, warn: signed, tell: .9, length: 4.4, rest: 1,
        settle(api, p) { p.side = api.ship < 90 ? -1 : 1; },
        step(t, dt, api) {
            /* One hand deals a whole fan, card by card, then the other. */
            const p = api.boss.plan, turn = 1.42 * slower(api), n = floor(t / turn), k = t - n * turn, many = 5 + (api.level > 1), pace = .1; if (k > many * pace || !api.every(k, dt, pace, .02)) return;
            const i = nth(k, pace), side = n & 1 ? -p.side : p.side, x = api.boss.x + side * HAND, y = api.boss.y + 22, b = put(api, 'dealt', x, y, side > 0 ? PI - .1 : .1, 74); if (b) b.v = DOWN + side * (.62 - i * .3);
        }};
    const applause = {id: 'applause', tell: 1, length: 4.6, rest: 1.1,
        settle(api, p) { p.at[0] = clamp(api.ship, 34, 146); p.sent = 0; },
        step(t, dt, api) {
            const p = api.boss.plan, wait = 1.35 * slower(api); if (!(t <= dt * 1.01 || api.every(t, dt, wait))) return; const n = nth(t, wait), door = n % 3;
            for (let i = 0; i < 5; i++) if (i !== (floor(p.at[0] / 36) + door * 2) % 5) for (const s of [-1, 1]) { const b = put(api, 'clap', 18 + i * 36 + s * 12, 14, DOWN, 57); if (b) { b.u = 18 + i * 36; b.n = s; b.v = api.g.time; } }
        }};
    const jingle = {id: 'jingle', shows: 'sung', from: HANDS, warn: signed, tell: .8, length: 4.4, rest: .9,
        step(t, dt, api) {
            const wait = .36 * slower(api); if (!api.every(t, dt, wait)) return; const n = nth(t, wait);
            for (const s of [-1, 1]) { if ((n + (s > 0 ? 1 : 0)) % 4 === 3) continue; const b = put(api, 'sung', api.boss.x + s * (HAND - n % 3 * 14), api.boss.y + 24, DOWN, 62); if (b) b.n = n & 2 ? s : -s; }
        }};

    /* A high and a low lie on the map. Rain falls everywhere; under the high it stays dry. In the middle of the report they change places. */
    const weather = {id: 'the weather', on: ON.weather, says: 'AND NOW THE WEATHER', over: 'marks', tell: 1.6, length: 7, rest: 1.2,
        settle(api, p) { const s = show(api); p.side = api.random() < .5 ? -1 : 1; p.turns = 3.6; s.high.x = 90 - p.side * 44; s.low.x = 90 + p.side * 44; s.high.y = 208; s.low.y = 200; },
        step(t, dt, api) { rain(t, dt, api, .105, api.boss.plan.turns, 7); }};
    function rain(t, dt, api, gap, turns, length, each) {
        const p = api.boss.plan, s = show(api), k = smooth((t - turns + .7) / 1.4), h = -44 * p.side, wait = gap * slower(api); s.high.x = 90 + h * (1 - 2 * k); s.low.x = 90 - h * (1 - 2 * k); s.high.on = s.low.on = min(1, t * 2, max(0, (length + 1 - t) * 2));
        if (t < length - 1 && api.every(t, dt, wait)) { const n = nth(t, wait), b = put(api, 'shower', 4 + n * 67 % 173, 10, DOWN, 72); if (b) each?.(b, n); }
    }
    /* Places are laid along the edge of the table. A plate goes over it at every place, one after another. */
    const kitchen = {id: 'the kitchen', on: ON.kitchen, says: 'IN THE KITCHEN TODAY', over: 'marks', tell: 1.6, length: 6.6, rest: 1.2,
        settle(api, p) { lay(api, p); }, step(t, dt, api) { serve(t, dt, api, 3, 2); }};
    const PLACES = [16, 45, 74, 106, 135, 164];
    function lay(api, p) { p.side = api.random() < .5 ? -1 : 1; for (let i = 0; i < 3; i++) p.at[i] = (floor(clamp(api.ship / 30, 0, 5)) + 2 + i * (2 + floor(api.random() * 2)) + 4) % 6; } // the place that stays free
    function serve(t, dt, api, rounds, wait) {
        const p = api.boss.plan, n = floor(t / wait), k = t - n * wait, pace = .15 * slower(api); if (n >= rounds || !(api.every(k, dt, pace) || k <= dt * 1.01)) return; const i = nth(k, pace); if (i > 5) return;
        const side = n & 1 ? -p.side : p.side, place = side > 0 ? 5 - i : i; if (place === p.at[n]) return; const b = put(api, 'plate', side > 0 ? -10 : W + 10, EDGE - 6, side > 0 ? 0 : PI, 128, 2); if (b) { b.u = PLACES[place]; b.n = side; }
    }
    /* The hub is behind him. What is lit stays free, and it goes round. */
    const PARTS = 21, HUB = 72, lit = part => ((part % 3) + 3) % 3 === 0, turned = (s, t) => s.wheel + .2 * s.way * t;
    const wheel = {id: 'the wheel', on: ON.wheel, says: 'ROUND SHE GOES', over: 'marks', tell: 1.6, length: 6.4, rest: 1.2,
        settle(api) { const s = show(api); s.way = api.random() < .5 ? -1 : 1; },
        step(t, dt, api) {
            const s = show(api), wait = .52 * slower(api); s.wheel += .2 * s.way * dt; if (!api.every(t, dt, wait)) return; const each = TAU / PARTS;
            for (let i = 0; i < PARTS; i++) { if (lit(i)) continue; for (const q of [.28, .74]) { const a = s.wheel + (i + q) * each; if (sin(a) < .5) continue; put(api, 'wedge', 90 + cos(a) * 36, HUB + sin(a) * 36, a, 76); } }
        }};
    /* Seven columns. Those that will come down are marked before, and two beside each other always stay up. */
    const card = {id: 'the test card', on: ON.card, says: 'PLEASE STAND BY', over: 'marks', tell: 1.6, length: 6.8, rest: 1.2,
        settle(api, p) { bars(api, p); }, step(t, dt, api) { fall(t, dt, api, 4, 1.55); }};
    function bars(api, p) { let free = clamp(floor(api.ship / COLUMN), 0, 5); for (let i = 0; i < 4; i++) { free = clamp(free + (api.random() < .5 ? -2 : 2), 0, 5); if (i && free === p.free[i - 1]) free = free > 2 ? free - 2 : free + 2; p.free[i] = free; } }
    const down = (p, wave, column) => column !== p.free[wave] && column !== p.free[wave] + 1 && (column * 3 + wave) % 5 !== 0;
    function fall(t, dt, api, waves, wait) {
        const p = api.boss.plan, n = floor(t / wait); if (n >= waves || t - n * wait > dt * 1.01) return;
        for (let c = 0; c < 7; c++) if (down(p, n, c)) for (let r = 0; r < 4; r++) for (const s of [-1, 1]) { const b = put(api, 'slab', (c + .5) * COLUMN + s * 6.4, 12 - r * 13, DOWN, 96, 2); if (b) { b.n = r; b.order = c; } }
    }

    /* The last few seconds again, from above: a ship upside down that flies as the player flew, and fires when the player fired. */
    const rerun = {id: 'the rerun', says: 'YOU WERE SO GOOD IN THIS', tell: 1.2, length: 5, rest: 1,
        step(t, dt, api) {
            const s = show(api); if (t <= dt * 1.5) { s.from = s.at - floor(5 * RATE) + TAPE * 2; s.waited = 0; } const i = (s.from + floor(t * RATE)) % TAPE; s.ghost = 1; s.ghostX = s.tapeX[i]; s.ghostY = 34 + (246 - s.tapeY[i]) * .25; s.waited += dt;
            if (s.waited > .3 - api.level * .03 && s.tapeF[i] || s.waited > .7) { s.waited = 0; for (const q of [-1, 1]) api.shoot(s.ghostX + q * 4 - api.boss.x, s.ghostY + 9 - api.boss.y, DOWN + q * .035, 88); }
        }};
    const HA = ['#.#.###', '#.#.#.#', '###.###', '#.#.#.#', '#.#.#.#'];
    const laughter = {id: 'laughter', tell: .9, length: 4.6, rest: 1,
        step(t, dt, api) { const wait = 1.5 * slower(api); if (!api.every(t, dt, wait, .1)) return; const s = show(api), n = nth(t - .1, wait), x = clamp(n & 1 ? 180 - s.saidAt : api.ship + (api.random() - .5) * 40, 36, 144); s.saidAt = x; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) if (HA[r][c] === '#') api.shoot(x + (c - 3) * 8.5 - api.boss.x, 14 + r * 7 - api.boss.y, DOWN, 54); }};
    /* Two channels in one picture: rain over the kitchen, cards in front of the test card. */
    const both = [
        {id: 'rain in the kitchen', on: ON.weather, with: ON.kitchen, says: 'TWO FOR ONE', over: 'marks', tell: 1.6, length: 7, rest: 1.2, settle(api, p) { weather.settle(api, p); const {side} = p; lay(api, p); p.side = side; p.turns = 9; }, step(t, dt, api) { rain(t, dt, api, .2, 9, 7); serve(t - .6, dt, api, 2, 3); }},
        {id: 'cards on the card', on: ON.card, with: ON.studio, says: 'BOTH ARE GOOD', over: 'marks', tell: 1.6, length: 6.6, rest: 1.2, settle(api, p) { bars(api, p); p.side = api.ship < 90 ? -1 : 1; }, step(t, dt, api) { fall(t, dt, api, 2, 3.2); const k = t - 1.6 - (t > 3.2 ? 3.2 : 0); if (k > 0 && k < 1) deal.step(k, dt, api); }}
    ];

    const face = {id: 'face', x: -9, y: -4, w: 62, h: 46, weak: true}, box = {id: 'set', x: 0, y: -14, w: 116, h: 54}, parts = [face, box];
    const PHASES = [
        {kind: 'evening', hp: 74, parts, opens: true, owes: [applause.id, deal.id, jingle.id], attacks: [applause, deal, jingle]},
        {kind: 'channels', hp: 150, parts, opens: true, owes: CHANNELS.map((_, i) => [weather, kitchen, wheel, card][i].id), attacks: [weather, kitchen, wheel, card]},
        {kind: 'late', hp: 120, parts, opens: true, owes: [rerun.id, both[0].id, both[1].id], attacks: [rerun, both[0], laughter, both[1]]}
    ];

    /* ---------- How he goes home ---------- */
    /* Seconds since the last hit: a look at the clock, the hat, one line and a bow, the plug, across the stage. Then the set is alone. */
    const GOES = {clock: 1.1, hat: 2.7, bow: 4.6, plug: 7, walk: 8.2, gone: 14.2, end: 17};
    function leave(api, dt) {
        const {boss: b} = api, s = b.show; if (!s.left) { api.gather(); s.word = ''; s.high.on = s.low.on = 0; tune(api, s, ON.studio); }
        const was = s.left; s.left += dt; s.wordT += dt; run(s, dt); b.dying = min(b.dying, .99, s.left / GOES.end + 1e-4); b.x += (90 - b.x) * min(1, dt * 2); b.y += (87 - b.y) * min(1, dt * 2);
        const past = at => was < at && s.left >= at;
        if (past(GOES.clock)) api.emit('looks', b.x, b.y); if (past(GOES.hat)) api.emit('hat', b.x, b.y); if (past(GOES.plug)) api.emit('unplugged', b.x + HAND, b.y + 40);
        if (past(GOES.bow)) { s.word = 'THANK YOU. GOOD NIGHT.'; s.wordT = 0; api.emit('murmur', 90, 60, 1); }
        if (s.left >= GOES.end) b.dying = 1;
    }

    function tune(api, s, on, beside = -1) { if (s.on === on && s.beside === beside) return; s.was = s.on; s.wasBeside = s.beside; s.on = on; s.beside = beside; s.turn = 0; api.emit('channel', api.boss.x, api.boss.y, on); }
    function run(s, dt) { s.turn = min(1, s.turn + dt / 1.1); s.ghost = max(0, s.ghost - dt * 2); }
    const fresh = () => ({kind: '', word: '', wordT: 9, on: ON.studio, was: ON.studio, beside: -1, wasBeside: -1, turn: 1, next: -1, high: {x: 46, y: 208, on: 0}, low: {x: 134, y: 200, on: 0}, wheel: 0, way: 1, now: '', seen: new Set(), greeted: false,
        wince: 0, took: 0, had: 0, worn: false, tapeX: new Float32Array(TAPE).fill(90), tapeY: new Float32Array(TAPE).fill(246), tapeF: new Uint8Array(TAPE), at: 0, tick: 0, fired: 0, volley: -1, from: 0, waited: 0, ghost: 0, ghostX: 90, ghostY: 34, saidAt: 90, left: 0});

    function boss(look) {
        return {
            id: 'static', name: 'Uncle Static', line: 'Good evening. Sit anywhere.', w: 124, h: 90, enter: 3.4, fills: () => true, leaves: true, phases: PHASES,
            move(t, phase, o) { const wide = phase === 1 ? 10 : 20; o.x = 90 + wide * sin(t * .45); o.y = 87 + 3 * sin(t * .9); },
            start(api, phase) {
                const {boss: b} = api; if (!b.show || b.phase === 0) b.show = fresh(); const s = b.show; s.kind = phase.kind; s.seen.clear(); s.now = ''; s.high.on = s.low.on = 0; b.plan.free ||= [0, 0, 0, 0];
                if (phase.kind === 'late') tune(api, s, ON.night); if (phase.kind !== 'evening') { s.word = phase.kind === 'late' ? 'THE LATE SHOW' : 'WHAT ELSE IS ON'; s.wordT = 0; }
            },
            steer(api, phase, o, dt) {
                const {g, boss: b} = api, s = b.show, a = b.attack, list = b.attacks, now = list[a.index]; s.wordT += dt; run(s, dt); if (!b.plan.free) b.plan.free = [0, 0, 0, 0];
                for (const shot of g.shots) if (shot.on && shot.volley > s.volley) { s.volley = shot.volley; s.fired = 1; }
                if ((s.tick += dt * RATE) >= 1) { s.tick -= 1; s.tapeX[s.at] = g.ship.x; s.tapeY[s.at] = g.ship.y; s.tapeF[s.at] = s.fired; s.fired = 0; s.at = (s.at + 1) % TAPE; }
                if (a.state === 'fire') s.now = a.id; else if (s.now) { s.seen.add(s.now); if (s.now === applause.id && !s.greeted) { s.greeted = true; s.word = 'GOOD EVENING'; s.wordT = 0; api.emit('murmur', 90, 60, 0); } s.now = ''; }
                /* Nobody misses a programme: a very strong ship brings his strength down only as far as the part of it that is still to come, and what one volley of the strongest takes stays on top. */
                let due = 0; for (const id of phase.owes) if (!s.seen.has(id)) due++; const least = due && VOLLEY + b.maxHp * (due * .1 - (s.now ? .06 * a.p : 0)); if (b.hp < least) { b.hp = least; if (s.now && a.t > now.length * SHORT) a.t = max(a.t, now.length); } // and he is brief with somebody like that
                /* He makes a face whenever he has taken a fair part of what he can take, and is tired in the second half of the late show. */
                if (b.hp < s.had) s.took += (s.had - b.hp) / b.maxHp; s.had = b.hp; s.wince = max(0, s.wince - dt); if (s.took > .17) { s.took = 0; s.wince = .55; } s.worn = phase.kind === 'late' && b.hp < b.maxHp * .5;
                s.next = a.state === 'rest' && b.ease <= 0 && b.entering <= 0 ? list[b.fresh === b.phase ? (a.index + 1) % list.length : a.index].on ?? -1 : a.state === 'tell' ? now.on ?? -1 : -1;
                if (a.state === 'tell' && a.id !== s.told) { s.told = a.id; if (now.on !== undefined) tune(api, s, now.on, now.with ?? -1); else tune(api, s, phase.kind === 'late' ? ON.night : ON.studio); if (now.says) { s.word = now.says; s.wordT = 0; api.emit('murmur', 90, 60, a.index); } }
                if (a.state === 'rest') s.told = ''; if (a.state !== 'fire') s.high.on = s.low.on = max(0, s.high.on - dt * 2);
            },
            /* His own tune, and none any more once he has pulled his plug. */
            cue: b => b.show?.left > GOES.plug ? 'off' : 'host',
            dies: () => 1e6, die: leave,
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); }, top(ctx, b) { look?.top(ctx, b); }, over(ctx, b, t, calm) { look?.over(ctx, b, t, calm); }
        };
    }
    return {ON, CHANNELS, KINDS, GROWS, GOES, HAND, EDGE, PLACES, PARTS, HUB, COLUMN, HOLD, REACH, CLAP, PHASES, minds, boss, lit, down, apart, /* for whoever only looks like him (shooter-host.js) */ parts: {fresh, tune, run, put, nth, slower, rain, HANDS, weather}};
});

/*
 * What looks like Uncle Static behind the glass and is not. (He himself is shooter-static.js.) It is the last boss, in a shape it has seen
 * through the set; the first half of that shape is beaten the normal way. Told apart by `kind`:
 *   body    nearly him. His hat hangs on the wrong ear, there is no shadow under him and no glint on his glass, the lamp of another channel is lit;
 *           he says good evening before anybody has clapped, his cards are blank, and he looks at the clock when the programme has changed already.
 *   slip    the picture is upside down. The face sits where a hand was and moves house; it shows the player's own shots again, and him leaving.
 *   apart   barely a shape. The set has come undone into the picture. Its eyes and its mustache can still be shot, for the last time.
 * Some of what it throws is not there either: only the line of a thing, with nothing in it (b.safe). That never hurts.
 * One eye is not his. It sits where the upper knob of the dial should be, and in every shape after that somewhere else.
 * Then shooter-last.js goes on, and none of this works any more. State is boss.last, shared with that file; boss.show is what his picture is drawn from.
 * The tape: where the ship was and when it fired, 30 times a second for the last eight seconds.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-letters.js'), require('./shooter-last-look.js'), require('./shooter-pixels.js'), require('./shooter-static.js'), () => require('./shooter-static-look.js'), require('./shooter-x2.js')); else root.ShooterHost = make(root.ShooterLetters, root.ShooterLastLook, root.ShooterPixels, root.ShooterStatic, () => root.ShooterStaticLook, root.ShooterX2);
})(typeof self !== 'undefined' ? self : this, function (letters, look, pixels, him, himLook, X2) {
    'use strict';

    const {sin, cos, min, max, abs, floor, round, hypot, PI} = Math, DOWN = PI / 2, W = 180, H = 270, TAPE = 256, RATE = 30, STAY = 5.4, WARN = 1.1;
    const NAME = 'UNCLE STATIC', WRONG = ['UNCLE STATIC', 'CLUNE STATIC', 'UNCLE ATTICS', 'CLUNE ATTICS', 'UNCLE I CAST'];
    const WORDS = {
        body: ['GOOD EVENING', 'WELCOME BACK', 'DO NOT GO AWAY', 'WE HAVE A GUEST', 'APPLAUSE'],
        slip: ['GOOD EVERNING', 'WELCOME BACKWARD', 'YOU SHOT THIS', 'WE ARE A GUEST', 'SHOWN BEFORE'],
        apart: ['THAT IS FINE', 'IT DID NOT NEED THAT', 'TAKE THE OTHER ONE', 'IT DOES NOT MIND', 'YOU ARE VERY GOOD', 'NEARLY']
    };
    /* Where the face may sit once things are in the wrong places: a hand, the other hand, the feet, the hat. */
    const HOUSES = [{x: -50, y: 2}, {x: 50, y: -6}, {x: 4, y: 46}, {x: -48, y: -30}];
    const LEAST = [42, 43, 44, 45], MOST = [50, 52, 54, 56]; // how long each of the three holds, by difficulty (X2.band)
    const PIECES = 7; // two eyes, a mustache, two plugs, the dial, the doily
    const adrift = (i, t, out) => { out.x = 66 * sin(t * (.27 + i * .023) + i * 2.4); out.y = -14 + 44 * sin(t * (.21 + i * .017) + i * 1.7); return out; };

    function host(brushes) {
        const {paint, ink, once, put, tone, clamp, telling, gather} = brushes;
        const spot = {x: 0, y: 0};

        /* ---------- What it throws ---------- */
        const LATE = {accel: 46}, {ON, HAND} = him, {put: throwOne, nth, slower, rain, HANDS, weather, tune, run} = him.parts, signed = () => {};
        const hand = (api, side) => api.boss.parts.some(p => p.id === (side < 0 ? 'left' : 'right') && p.alive), hollow = b => { if (b) b.safe = true; return b; };
        /* Fans of blank cards. Every second one is only the line of a card, and where he has no hand any more all of them are. */
        const cards = {id: 'blank cards', like: 'dealing', shows: 'dealt', from: HANDS, warn: signed, tell: .9, length: 4.4, rest: 1, settle(api, p) { p.side = api.ship < 90 ? -1 : 1; }, step(t, dt, api) {
            const p = api.boss.plan, turn = 1.42 * slower(api), n = floor(t / turn), k = t - n * turn, many = 8 + (api.level > 1 ? 1 : 0), pace = .09; if (k > many * pace || !api.every(k, dt, pace, .02)) return;
            const i = nth(k, pace), side = n & 1 ? -p.side : p.side, b = throwOne(api, 'dealt', api.boss.x + side * HAND, api.boss.y + 22, side > 0 ? PI - .1 : .1, 74); if (!b) return; b.v = DOWN + side * (.68 - i * .19); b.n = 1; if (i & 1 || !hand(api, side)) hollow(b);
        }};
        /* Applause in a hall where nobody sits: all five rows clap, and two of them are not there. */
        const applause = {id: 'the empty hall', like: 'applause', tell: 1, length: 4.6, rest: 1.1, settle(api, p) { p.at[0] = clamp(api.ship, 34, 146); }, step(t, dt, api) {
            const p = api.boss.plan, wait = 1.35 * slower(api); if (!(t <= dt * 1.01 || api.every(t, dt, wait))) return; const n = nth(t, wait), free = (floor(p.at[0] / 36) + n % 3 * 2) % 5;
            for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const b = throwOne(api, 'clap', 18 + i * 36 + q * 12, 14, DOWN, 57); if (b) { b.u = 18 + i * 36; b.n = q; b.v = api.g.time; if (i === free || i === (free + 3) % 5) hollow(b); } }
        }};
        /* It rains in the kitchen and in the test card, and nobody has said so. */
        const report = {id: 'the wrong weather', like: 'the weather', on: ON.kitchen, with: ON.card, over: 'marks', tell: 1.6, length: 7, rest: 1.2, settle: weather.settle, step(t, dt, api) { rain(t, dt, api, .09, api.boss.plan.turns, 7, (b, n) => { if (n % 3 === 1) hollow(b); }); }};
        /* The last few seconds again, from above: a ship upside down that flies as the player flew, and fires when the player fired. */
        const rerun = {id: 'rerun', tell: 1, length: 4.6, rest: .8, step(t, dt, api) {
            const s = api.boss.last; if (t <= dt * 1.5) { s.from = s.at - floor(4.6 * RATE) + TAPE * 2; s.shown = 0; }
            const i = (s.from + floor(t * RATE)) % TAPE; s.ghost = 1; s.ghostX = s.tapeX[i]; s.ghostY = 26 + (246 - s.tapeY[i]) * .3;
            s.shown += dt;
            if (s.shown > .3 - api.level * .03 && s.tapeF[i] || s.shown > .8) { s.shown = 0; api.shoot(s.ghostX - api.boss.x, s.ghostY + 9 - api.boss.y, DOWN, 92); }
        }};
        const HA = ['#.#.###', '###.#.#', '#.#.###', '#.#.#.#']; // four close rows: more of them, faster or wider apart, flicker where they pass
        const laugh = {id: 'laugh', tell: .9, length: 4.2, rest: 1, step(t, dt, api) {
            /* Laughter from nobody, said in shots. */
            if (!api.every(t, dt, 1.9 - api.level * .14)) return;
            const s = api.boss.last, x = clamp(api.ship + (api.random() - .5) * 60, 42, 138) - api.boss.x; s.laughs++;
            for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) if (HA[r][c] === '#') api.shoot(x + (c - 3) * 8, 8 + r * 5 - 24, DOWN, 40);
        }};
        /* He goes home again, twice at once and in two directions. What falls out of one of them is there, what falls out of the other is not. */
        const LEAVES = {from: 214, wide: 248, y: 148, long: 6.2};
        const strolls = (s, t) => LEAVES.from - LEAVES.wide * t / LEAVES.long;
        const leaving = {id: 'he leaves again', tell: 1, length: LEAVES.long, rest: 1, step(t, dt, api) {
            const s = api.boss.last, wait = .62 * slower(api); s.leaves = t; if (!api.every(t, dt, wait)) return; const x = strolls(s, t);
            for (const real of [true, false]) { const from = real ? x : W - x; if (from < 6 || from > W - 6) continue; for (let i = -1; i <= 1; i++) { const b = api.shoot(from - api.boss.x, LEAVES.y + 34 - api.boss.y, DOWN + i * .42, 46); if (b && !real) hollow(b).kind = 'husk'; } }
        }};
        const wrongCards = {id: 'wrong cards', tell: .8, length: 4, rest: .9, step(t, dt, api) {
            if (!api.every(t, dt, 1.05 - api.level * .08)) return;
            const s = api.boss.last, at = HOUSES[s.house], a = api.aim(-at.x, -at.y); for (let i = -2; i <= 2; i++) if (i) api.shoot(-at.x, -at.y, a + i * .24, 40, LATE); // from where the hand should be
        }};
        const shed = {id: 'shed', tell: .8, length: 5, rest: .7, step(t, dt, api) {
            if (api.every(t, dt, .46 - api.level * .045)) { const p = adrift(floor(t / .46) * 3 % PIECES, api.boss.last.drift, spot); api.shoot(p.x, p.y, api.aim(p.x, p.y), 54); }
        }};
        const hum = {id: 'hum', tell: .9, length: 4.6, rest: .9, step(t, dt, api) {
            if (!api.every(t, dt, 1.5 - api.level * .1)) return;
            const p = adrift(2, api.boss.last.drift, spot), n = 12 + api.level * 2, gap = floor(api.random() * n); for (let i = 0; i < n; i++) if (i !== gap && i !== (gap + 1) % n) api.shoot(p.x, p.y, i / n * PI * 2, 48, {turn: .1});
        }};
        const signal = {id: 'signal', tell: .8, length: 4.4, rest: .8, step(t, dt, api) {
            /* A line that looks for the picture. */
            if (api.every(t, dt, .3 - api.level * .03)) { const x = 74 * sin(t * 1.35); api.shoot(x, -74, DOWN, 62); if (api.level > 0 && floor(t / .3) % 2) api.shoot(-x, -74, DOWN, 50); }
        }};

        const face = {id: 'face', x: -9, y: -4, w: 62, h: 46, weak: true}, glove = (id, x) => ({id, x, y: 20, w: 24, h: 26, hp: 14}), box = {id: 'box', x: 0, y: -14, w: 116, h: 54};
        const PHASES = [
            {kind: 'body', hp: 96, parts: [face, glove('left', -HAND), glove('right', HAND), box], attacks: [applause, cards, report]},
            {kind: 'slip', hp: 104, parts: [{id: 'face', x: -50, y: 2, w: 58, h: 42, weak: true}, {id: 'box', x: 0, y: 0, w: 96, h: 54}], attacks: [rerun, leaving, wrongCards, laugh]},
            {kind: 'apart', hp: 104, parts: [{id: 'eye', x: 0, y: 0, w: 26, h: 20, weak: true}, {id: 'other eye', x: 0, y: 0, w: 26, h: 20, weak: true}, {id: 'smile', x: 0, y: 0, w: 46, h: 18, weak: true}], attacks: [shed, hum, signal]}
        ];
        const KINDS = PHASES.map(p => p.kind), mine = kind => KINDS.includes(kind);

        function fresh() { return {tapeX: new Float32Array(TAPE).fill(90), tapeY: new Float32Array(TAPE).fill(246), tapeF: new Uint8Array(TAPE), at: 0, tick: 0, fired: 0, seen: -1, from: 0, shown: 0, ghost: 0, ghostX: 90, ghostY: 26, house: 0, next: 0, stay: STAY, laughs: 0, drift: 0, jump: 9, leaves: 0, holds: 0, greeted: false}; }
        const CHANNELS = [ON.weather, ON.wheel, ON.card, ON.kitchen]; let eyeAt = null;
        function steer(api, s, dt) {
            const {g, boss: b} = api; if (b.entering <= 0 && b.ease <= 0 && b.hp > 0 && X2.band(b, s.holds += dt, LEAST[api.level], MOST[api.level]) <= 0) { api.endPhase(); return; }
            for (const shot of g.shots) if (shot.on && shot.volley > s.seen) { s.seen = shot.volley; s.fired = 1; }
            if ((s.tick += dt * RATE) >= 1) { s.tick -= 1; s.tapeX[s.at] = g.ship.x; s.tapeY[s.at] = g.ship.y; s.tapeF[s.at] = s.fired; s.fired = 0; s.at = (s.at + 1) % TAPE; }
            s.ghost = max(0, s.ghost - dt * 2); s.jump += dt;
            /* His pictures, by his rules (shooter-static.js), but the wrong ones. */
            const h = b.show, a = b.attack, now = b.attacks[a.index]; b.plan.free ||= [0, 0, 0, 0]; run(h, s.kind === 'slip' ? dt * .6 : dt); h.wordT = s.wordT; if (a.state !== 'fire') { h.high.on = h.low.on = max(0, h.high.on - dt * 2); s.leaves = 0; }
            if (s.kind === 'body') { if (a.state === 'tell' && h.told !== a.id) { h.told = a.id; tune(api, h, now.on ?? ON.studio, now.with ?? -1); } if (a.state === 'rest') h.told = ''; }
            if (s.kind === 'body' && !s.greeted && b.entering <= 0) { s.greeted = true; s.word = WORDS.body[0]; s.nth = 1; s.wordT = 0; api.emit('murmur', 90, 60, 0); } // and nobody has clapped yet
            if (s.wordT > 5.2 && b.entering <= 0) { s.word = WORDS[s.kind][s.nth++ % WORDS[s.kind].length]; s.wordT = 0; api.emit('murmur', 90, 60, s.nth); }
            if (s.kind === 'slip') {
                if (!((a.id === 'laugh' || a.id === 'he leaves again') && a.state !== 'rest' && s.stay >= WARN && s.stay < WARN + .2)) s.stay -= b.ease <= 0 ? dt : 0; // nobody moves house while it laughs or he walks: letters, coat, face and picture at once flickered
                if (b.ease <= 0 && s.stay <= 0) { s.house = s.next; s.stay = STAY - api.level * .4; s.jump = 0; tune(api, h, CHANNELS[s.house], s.house & 1 ? -1 : CHANNELS[(s.house + 1) % 4]); }
                if (s.stay < WARN && s.next === s.house) s.next = (s.house + 1 + floor(api.random() * 3)) % 4;
                b.parts[0].x = HOUSES[s.house].x; b.parts[0].y = HOUSES[s.house].y;
            }
            if (s.kind === 'apart') { s.drift += dt; for (let i = 0; i < 3; i++) { adrift(i, s.drift, spot); b.parts[i].x = spot.x; b.parts[i].y = spot.y; } }
        }
        function move(t, kind, out) {
            if (kind === 'body') { out.x = 90 + 20 * sin(t * .45); out.y = 87 + 3 * sin(t * .9); }
            else if (kind === 'slip') { out.x = 90 + 18 * sin(t * .5) + 2 * sin(t * 1.7); out.y = 84 + 3 * sin(t * .8); }
            else { out.x = 90; out.y = 98; }
        }

        /* ---------- What it looks like ---------- The set, the man in it and the pictures that are on are drawn by shooter-static-look.js, like his; here is what is left of them in the end. */
        const GLOW = '#28465a', WHITE = '#ffffff', INK = '#14101c', BRASS = ['#fff0b0', '#e0b050', '#a06c28', '#5c3a18'], CLAY = ['#d8b48c', '#8c5a3c', '#5a3226', '#341c1c'], LACE = ['#fffdf0', '#d8d4c4', '#a09c9c'];
        const TUBE = ['#fbfff2', '#d6eadc', '#9cbcb8', '#5e8290', '#33495e', '#182234'], grain = (x, y) => ((x * 73 ^ y * 151 ^ x * y * 7) >>> 0) % 97 / 97;
        const lace = (x, y) => { const ax = abs(x), low = y + 4.5 - 2.4 * abs(cos(x * .39)); if (ax > 21 || y < -5 || low > 1.6) return null; return low > .2 ? LACE[1] : round(y) === -2 && (round(ax) & 3) < 2 || round(y) === -4 && (round(ax) & 3) === 0 ? '#6c5448' : LACE[y < -4 ? 0 : (round(ax) + round(y)) % 5 ? 0 : 1]; };
        /* The face: a tired old man, sent a line at a time. The lines bend over him as over a hill, and he is only there where they bend.
           Heights, nothing where there is none; the mustache is a picture of its own, made of snow, and always a little late. */
        const bump = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
        const looks = (x, y) => {
            const ax = abs(x), w = y < -4 ? 15 * Math.sqrt(max(0, 1 - ((y + 4) / 15) ** 2)) : 15 + 1.6 * sin((y + 4) / 7) - max(0, y - 8) ** 1.6 * .5; if (y > 18 || w < 1) return null;
            if (ax >= w) { const ear = hypot((ax - 17) / 3.6, (y - 1) / 6.4); return ear < 1 ? 5 * (1 - ear) + 1 : null; }
            return 12 * (1 - (ax / w) ** 2.6) ** .6 + 3 * bump(ax, y, 7, -7.4, 5.4, 1.8) - 4 * bump(ax, y, 7, -2.6, 4, 2.4) + 2.6 * bump(ax, y, 10.6, 4, 3, 3) - 1.6 * bump(ax, y, 7.6, 1.4, 3, 1) + 5 * bump(x, y, 0, 2.6, 2.8, 4.2) - (y > 3 && y < 14 ? 1.6 * Math.exp(-(((ax - 6 - (y - 3) * .5) / 1.1) ** 2)) : 0);
        };
        const lit = (x, y) => { const z = looks(x, y); if (z === null) return null; const g = (a, b) => looks(a, b) ?? z - 3, gx = (g(x + 1, y) - g(x - 1, y)) / 2, gy = (g(x, y + 1) - g(x, y - 1)) / 2; return clamp((1 - (.7 * gx + .45 * gy + .55) / hypot(gx, gy, 1)) * .8); };
        const brow = (x, y) => { const ax = abs(x); return ax > 2.6 && ax < 13.4 && abs(y + 7.4 - ax * .16) < 1.7 - abs(ax - 7) * .1; }, tuft = (x, y) => { const ax = abs(x); return ax > 12.6 && ax < 19 && y > -8 && y < -1.5 + (ax - 13) * .4; };
        const shown = (x, y) => tuft(x, y) ? .12 + .3 * grain(round(x) + 40, round(y) + 40) : brow(x, y) ? .06 : lit(x, y);
        /* Two wings of snow. Puffed up when he speaks, with something dark under them. */
        const whisker = (x, y, wide) => {
            const u = abs(x) / 13; if (u > 1) return null; const top = -3.4 + u * u * 5 - (wide ? 1.4 : 0), low = 1.6 + u * 3.4 - (abs(x) < 1 ? 1.6 : 0) - (wide ? 1 : 0); if (wide && abs(x) < 6 && y >= low && y < low + 3.4 - abs(x) * .3) return TUBE[5];
            if (y < top || y > low) return null; if (y > low - .9) return TUBE[3]; return TUBE[[0, 0, 1, 1, 2, 0, 3][floor(grain(round(x) + 60, round(y) + 60) * 7)]];
        };
        /* And what is left of it at the end: three strips torn out of the picture, larger than they were. */
        const torn = (x, y, half) => abs(x) > half - (round(y * 3.7 + 60) * 7 % 4) * .8, SCALE = 1.9;
        const strips = once(() => ({
            eyes: [-1, 1].map(side => paint(30, 22, (x, y) => torn(x, y, 14) || abs(y) > 9.4 ? null : round(y + 90) & 1 ? tone(TUBE, (shown(side * 7.4 + x / SCALE, -3.6 + y / SCALE) ?? .9) * .85, round(x) + 90, round(y) + 90) : tone(TUBE, .35 + .65 * (shown(side * 7.4 + x / SCALE, -3.6 + y / SCALE) ?? .9), round(x) + 90, round(y) + 90))),
            smiles: [0, 1].map(wide => paint(48, 22, (x, y) => torn(x, y, 23) || abs(y) > 9.4 ? null : whisker(x / 1.7, y / 1.7, wide) || TUBE[round(y + 90) & 1 ? 4 : 5]))
        }));
        /* His hands: old plugs of brown clay with two brass pins, held by a knob that was a cuff once. */
        const mitt = once(() => paint(24, 26, (x, y) => {
            const ax = abs(x); if (y < -5) return abs(ax - 4.6) < 1.7 && y > -13 ? y > -12 && abs(ax - 4.6) < .8 && y < -8 ? BRASS[0] : BRASS[1] : null;
            if (y < 5) return ax < 9.6 - max(0, -3 - y) * 1.2 - max(0, y - 2) * .8 ? hypot(x, y) < 1.7 ? BRASS[y < 0 ? 1 : 3] : tone(CLAY, .12 + (x + y + 14) / 30, x + 90, y + 90) : null;
            if (y < 11) return ax < 11 ? round(x + 30) % 3 === 0 ? BRASS[3] : tone(BRASS, .1 + (x + 11) / 26, x + 90, y + 90) : null; return ax < 4 ? INK : null;
        }));
        /* The dial that finds the station; its needle rests between two of them. */
        const tie = once(() => paint(28, 15, (x, y) => { const q = hypot(x / 13.6, (y - 6.5) / 13.4); if (q > 1 || y > 6.8) return null; if (q > .86 || y > 5.6) return tone(BRASS, .2 + (x + 14) / 34, x + 90, y + 90); const a = Math.atan2(6.5 - y, x); if (abs(x - (6.5 - y) * .5) < .7) return '#c8503c'; return q > .62 && q < .8 && abs(sin(a * 7)) > .8 ? CLAY[2] : '#f4e6c0'; }));
        const hair = once(() => paint(46, 14, (x, y) => lace(x, y)));
        /* Its rows are the ship's, from the other side. */
        const SHIP = ['......W', '......W', '.....LC', '.....LC', '....LLC', '....LSC', '...ALSS', '...ALSS', 'A..LLSV', 'L.ALSSV', 'LLALSDV', 'LLLSSDS', 'LLSSDDS', 'LSSDD.O', 'LSD...O', 'SD....Y'], TINT = {W: '#ffffff', L: '#c8dcd8', C: '#a0c4c4', S: '#7ca0a8', D: '#4a6c7c', A: '#c8a0b0', V: '#7c90a8', O: '#c8b0a0', Y: '#c8b0a0'};
        const ghost = once(() => paint(14, 16, (x, y, px, py) => TINT[SHIP[15 - py][px < 7 ? px : 13 - px]] || null, null));

        /* An eye with lids. half: how wide to one side, tall: how high. */
        function glance(ctx, x, y, half, tall, lx, shut, flip, white) {
            x = round(x); y = round(y); if (shut) { ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(x - half, y, half * 2 + 1, 1); return; }
            for (let j = -tall - 1; j <= tall; j++) { const w = round(half * Math.sqrt(max(0, 1 - (j / (tall + 1)) ** 2))) + 1, q = y + j * flip; ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(x - w, q, w * 2 + 1, 1); if (j > -tall - 1 && w > 1) { ctx.fillStyle = ink(white); ctx.fillRect(x - w + 1, q, w * 2 - 1, 1); } }
            const iris = max(1, round(tall * .8)), ix = x + round(lx * (half - iris)); for (let j = -iris; j <= iris; j++) { const w = round(Math.sqrt(iris * iris - j * j + .4)); ctx.fillStyle = ink(tall > 2 ? TUBE[3] : TUBE[5]); ctx.fillRect(ix - w, y + j, w * 2 + 1, 1); }
            if (tall > 2) { ctx.fillStyle = ink(TUBE[5]); ctx.fillRect(ix - 1, y - 1, 3, 3); ctx.fillStyle = WHITE; ctx.fillRect(ix - 2, y - 2, 2, 2); }
        }
        function turned(ctx, art, x, y, flip) { if (flip > 0) { put(ctx, art, x, y); return; } ctx.save(); ctx.translate(0, round(y) * 2); ctx.scale(1, -1); put(ctx, art, x, y); ctx.restore(); }

        /* Six pictures of a station that has gone. Its grays lie so near one another that no step between them is a flash; the bars stand still. */
        const SNOW = ['#0c0f16', '#141922', '#1c222d', '#252d39', '#2e3845', '#38434f', '#434e5a'];
        const snow = once(() => Array.from({length: 6}, (_, n) => { const c = document.createElement('canvas'); c.width = 180; c.height = 270; const ctx = c.getContext('2d'); let seed = 77 + n * 991; const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
            for (let y = 0; y < 270; y += 2) { const bar = .5 + .5 * sin(y * .07) * sin(y * .023 + 1); for (let x = 0; x < 180;) { const wide = 1 + floor(next() * 4); ctx.fillStyle = SNOW[clamp(floor(next() * 4 + bar * 2.6), 0, 6)]; ctx.fillRect(x, y, wide, 2); x += wide; } } return c; }));
        /* The eye that is not his. body: his upper knob; slip: in the set, behind the hand; apart: what the dial has become. Its picture comes from whoever lies in the tank at the end (peep). */
        const EYE = 25; let lens = null, lensImage, lensPx;
        eyeAt = (b, ctx, x, y, r) => {
            const peep = brushes.peep?.(); if (!peep) return; if (!lens) { lens = document.createElement('canvas'); lens.width = lens.height = EYE; lensImage = lens.getContext('2d').createImageData(EYE, EYE); lensPx = new Uint32Array(lensImage.data.buffer); }
            peep(lensPx, EYE, {t: b.t, r, x, y, ship: {x: b.ship ?? 90, y: 220}, light: .85, lids: r > 4}); lens.getContext('2d').putImageData(lensImage, 0, 0); ctx.drawImage(lens, round(x) - (EYE >> 1), round(y) - (EYE >> 1));
        };
        /* Where the picture tears, its colors lie under it: once round the iris, all of them equally bright. */
        const TEAR = {every: 5.6, long: .8, tall: 5}, RIMS = ['#e08080', '#d68a58', '#c09a40', '#9ca848', '#6cb468', '#48b69a', '#4cb0c4', '#74a2e0', '#9c94e4', '#bc88dc', '#d47ec0', '#de7ea2'];
        function tear(ctx, t, calm) {
            const n = floor(t / TEAR.every), k = t - n * TEAR.every; if (k > TEAR.long) return; const y = 58 + (n * 71 % 5) * 34, go = calm ? 0 : floor(t * 4), half = 90 * min(1, k * 4, (TEAR.long - k) * 4);
            for (let j = 0; j < TEAR.tall; j++) { const slant = j * 2; for (let i = -1; i < 16; i++) { const x0 = max(90 - half, i * 12 + slant), x1 = min(90 + half, i * 12 + 12 + slant); if (x1 <= x0) continue; ctx.fillStyle = ink(RIMS[((i + go) % 12 + 12) % 12]); ctx.fillRect(round(x0), y + j, round(x1) - round(x0), 1); } }
        }
        /* The same set with the lamps of the studio down: shots that cross its bright rim flickered. */
        const dusks = new Map(), dusk = art => { let c = dusks.get(art); if (!c) { c = document.createElement('canvas'); c.width = art.width; c.height = art.height; const from = art.getContext('2d').getImageData(0, 0, art.width, art.height), {data} = from; for (let i = 0; i < data.length; i++) if (i % 4 !== 3) data[i] *= .66; c.getContext('2d').putImageData(from, 0, 0); dusks.set(art, c); } return c; };
        let turning = null, made = null; const his = () => made ||= himLook().create(brushes);
        const DRAW = {
            body(ctx, boss, s, t, calm) { his().draw(ctx, boss, t, calm); tear(ctx, t, calm); },
            slip(ctx, boss, s, t, calm) {
                const {pieces: q} = his(), {x, y} = boss, at = HOUSES[s.house], jolt = calm ? 0 : max(0, 1 - s.jump * 1.6), dx = round((s.house & 1 ? -9 : 9) * jolt * jolt); // it slides into place once: shaken there and back, its edges flickered
                const over = round(H * (1 - clamp(boss.ease))); if (over >= H) q.ground(ctx, boss.show, t, calm, true);
                else { // the studio turns over from above, a row at a time: all at once it flickered
                    if (!turning) { turning = document.createElement('canvas'); turning.width = W; turning.height = H; }
                    q.ground(ctx, boss.show, t, calm, false); if (over > 0) { q.ground(turning.getContext('2d'), boss.show, t, calm, true); ctx.drawImage(turning, 0, 0, W, over, 0, 0, W, over); }
                }
                tear(ctx, t, calm);
                /* The set is upside down, and there is a hand in it. The other hand stands where the hat was. */
                q.arm(ctx, x - at.x * .4, y - at.y * .4, x - at.x, y - at.y + 4); q.arm(ctx, x + at.x * .4, y + at.y * .4, x + at.x, y + at.y);
                ctx.save(); ctx.translate(round(x) * 2, round(y) * 2); ctx.scale(-1, -1); put(ctx, dusk(q.set()), x + dx, y); ctx.restore();
                const beckon = calm ? 0 : 3 * sin(t * 2.6); eyeAt(boss, ctx, x + 24, y + 2, 5); put(ctx, q.mitt(), x + 2 + dx, y + 6 + beckon); turned(ctx, q.mitt(), x - at.x, y - at.y + (calm ? 0 : 2 * sin(t * 2)), -1);
                const fx = x + at.x + dx, fy = y + at.y; if (boss.ease < .6) frameOf(ctx, fx, fy); if (boss.ease < .25) q.face(ctx, fx, fy, t, boss, boss.show, calm, -1); // the glass first, then he: with the set turning over at the same moment it flickered
                /* The next house: a frame of dots that closes on its place. */
                if (s.stay < WARN && s.next !== s.house && boss.ease <= 0) { const n = HOUSES[s.next], k = 1 - s.stay / WARN, half = 32 + (1 - k) * 12, tall = 23 + (1 - k) * 12; ctx.fillStyle = ink('#ffe066'); for (let a = -4; a <= 4; a++) for (const side of [-1, 1]) { ctx.fillRect(round(x + n.x + a / 4 * half) - 1, round(y + n.y + side * tall), 2, 2); ctx.fillRect(round(x + n.x + side * half), round(y + n.y + a / 4 * tall) - 1, 2, 2); } }
                if (s.leaves > 0) { const from = strolls(s, s.leaves); q.stroll(ctx, from, LEAVES.y, t, calm, -1, 1); q.stroll(ctx, W - from, LEAVES.y, t, calm, 1, .45); }
                if (s.ghost > 0) { const g = ghost(); pixels.fade(ctx, g, s.ghostX - g.width / 2, s.ghostY - g.height / 2, min(1, s.ghost) * .75); }
            },
            apart(ctx, boss, s, t, calm) {
                /* The set is off the air: snow takes the wood and the glow back, and what is left floats in it. */
                if (boss.ease > 0) his().pieces.ground(ctx, boss.show, t, calm, true); const k = 1 - boss.ease; if (k > 0) pixels.fade(ctx, snow()[floor(t * (calm ? 2 : 10)) % 6], 0, 0, k * 1.2);
                const {x, y} = boss, drift = calm ? s.drift : s.drift, at = i => { adrift(i, drift, spot); spot.x += x; spot.y += y; if (boss.ease > 0) { const e = boss.ease * boss.ease; spot.x += (x + (i - 3) * 9 - spot.x) * e; spot.y += (y - spot.y) * e; } return spot; };
                /* Threads of the old shape, from each piece to the next. */
                ctx.fillStyle = ink('#6c6480'); let px = 0, py = 0; for (let i = 0; i < PIECES; i++) { const p = at(i); if (i) for (let j = 1; j < 14; j++) { const f = j / 14; ctx.fillRect(round(px + (p.x - px) * f), round(py + (p.y - py) * f + (calm ? 0 : 3 * sin(t + j + i))), 1, 1); } px = p.x; py = p.y; }
                for (let i = 3; i < 5; i++) { const p = at(i), lean = (calm ? 0 : t * .3) + i; pixels.turned(ctx, mitt(), p.x, p.y, lean); }
                { const p = at(5); put(ctx, tie(), p.x, p.y); eyeAt(boss, ctx, p.x, p.y + 1, 5); } { const p = at(6); turned(ctx, hair(), p.x, p.y, -1); }
                const hurt = i => boss.parts[i] && boss.parts[i].hurt > .4;
                for (let i = 0; i < 2; i++) { const p = at(i); put(ctx, strips().eyes[i], p.x, p.y); glance(ctx, p.x, p.y, 9, telling(boss) ? 5 : 4, clamp(((boss.ship || 90) - p.x) / 60, -1, 1), false, 1, hurt(i) ? '#ffd0dc' : TUBE[0]); }
                { const p = at(2); put(ctx, strips().smiles[telling(boss) || s.wordT < 1.4 ? 1 : 0], p.x + (hurt(2) && !calm ? 1 : 0), p.y); }
            }
        };
        /* The glass round the face: bent lines, as an old tube has them. */
        function frameOf(ctx, x, y) { for (let j = -26; j <= 26; j++) { const w = round(36 * Math.sqrt(max(0, 1 - (abs(j) / 27) ** 5))); ctx.fillStyle = INK; ctx.fillRect(round(x) - w, round(y) + j, w * 2, 1); if (abs(j) < 25) { ctx.fillStyle = ink(j & 1 ? GLOW : '#1c3448'); ctx.fillRect(round(x) - w + 2, round(y) + j, w * 2 - 4, 1); } } }
        function draw(ctx, boss, t, calm) { const s = boss.last; DRAW[s.kind](ctx, boss, s, t, calm); if (telling(boss) && s.kind !== 'apart') gather(ctx, boss.x, boss.y + 22, boss.attack.p, t, '#a8f0e8', 26); look.speak(ctx, s, t, calm || s.kind === 'body', s.kind === 'apart' ? 176 : 156, s.kind === 'body' ? '#fff6d8' : '#cfe4dc'); }

        /* The same line and the same dark strip as with the shapes before and after it: it is one fight. Under it the name, for as long as it holds. */
        const STRIP = 27, ALL = 7;
        function bar(ctx, boss, t, calm) {
            const s = boss.last, left = clamp(boss.hp / boss.maxHp), part = (ALL - 1 - boss.phase + left) / ALL, time = calm ? 1 : t; ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, W, STRIP); ctx.fillStyle = '#231d3a'; ctx.fillRect(0, STRIP, W, 1); ctx.fillStyle = '#3c3854'; ctx.fillRect(18, 4, 144, 2); ctx.fillStyle = '#ff5c8c'; ctx.fillRect(18, 4, round(144 * part), 2);
            if (!mine(s.kind)) return; const name = s.kind === 'slip' ? WRONG[(1 + floor(t / 2.6)) % WRONG.length] : NAME;
            if (s.kind !== 'apart') { letters.write(ctx, name, 90, 17, '#fff6d8', {size: 2, edge: '#05030a', ...(s.kind === 'slip' && !calm && {dy: i => sin(time * 1.3 + i * 1.1)})}); return; }
            /* Its name has let go of itself. */
            for (let i = 0; i < NAME.length; i++) if (NAME[i] !== ' ') { const fall = min(1, s.drift / 14), a = i * 1.9 + time * .12; ctx.drawImage(letters.letter(NAME[i], '#a89cb8'), round(90 + (i - 5.5) * (6 + 9 * fall) + 7 * sin(a) * fall) - 3, round(16 + fall * (80 + 60 * sin(a * 1.3))) - 3); }
        }
        /* In what is left when he has fallen apart it is far away, always at the same side, also where the picture is dark. */
        const far = (ctx, boss, t, calm) => { const s = boss.last; if (s && !s.off && !boss.dying && s.key !== 'score') eyeAt(boss, ctx, 128 + (calm ? 0 : 6 * sin(t * .3)), 70 + (calm ? 0 : 4 * cos(t * .23)), 7); };
        const top = (ctx, boss) => { if (boss.last.kind === 'body') his().top(ctx, boss); };
        const open = b => { b.show = Object.assign(him.parts.fresh(), {copy: true, kind: 'evening', eye: (...at) => eyeAt?.(b, ...at)}); };
        return {PHASES, KINDS, LEAST, MOST, snow, mine, fresh, open, steer, move, draw, far, top, bar, HOUSES, adrift};
    }
    return {host, NAME, WORDS};
});

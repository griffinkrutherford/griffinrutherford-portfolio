/*
 * The first half of the last boss, beaten the normal way: Uncle Static, who presents the programme. Told apart by `kind`:
 *   body    a proper host in a proper set: a face made of the lines of an old picture, two plugs on cords, a dial, a name under the bar.
 *   slip    the same, wrong. The face sits where a plug was and moves house; it shows the player's own shots again.
 *   apart   barely a shape. The set has come undone into the picture. Its eyes and its mustache can still be shot, for the last time.
 * Then shooter-last.js goes on, and none of this works any more. State is boss.last, shared with that file.
 * The tape: where the ship was and when it fired, 30 times a second for the last eight seconds.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-letters.js'), require('./shooter-last-look.js'), require('./shooter-pixels.js')); else root.ShooterHost = make(root.ShooterLetters, root.ShooterLastLook, root.ShooterPixels);
})(typeof self !== 'undefined' ? self : this, function (letters, look, pixels) {
    'use strict';

    const {sin, cos, min, max, abs, floor, round, hypot, PI} = Math, DOWN = PI / 2, W = 180, H = 270, TAPE = 256, RATE = 30, STAY = 5.4, WARN = 1.1;
    const NAME = 'UNCLE STATIC', WRONG = ['UNCLE STATIC', 'CLUNE STATIC', 'UNCLE ATTICS', 'CLUNE ATTICS', 'UNCLE I CAST'];
    const WORDS = {
        body: ['GOOD EVENING', 'WELCOME BACK', 'DO NOT GO AWAY', 'WE HAVE A GUEST', 'APPLAUSE'],
        slip: ['GOOD EVERNING', 'WELCOME BACKWARD', 'YOU SHOT THIS', 'WE ARE A GUEST', 'SHOWN BEFORE'],
        apart: ['THAT IS FINE', 'IT DID NOT NEED THAT', 'TAKE THE OTHER ONE', 'IT DOES NOT MIND', 'YOU ARE VERY GOOD', 'NEARLY']
    };
    /* Where the face may sit once things are in the wrong places: a hand, the other hand, the feet, the hat. */
    const HOUSES = [{x: -50, y: 2}, {x: 50, y: -6}, {x: 4, y: 40}, {x: -48, y: -36}];
    const PIECES = 7; // two eyes, a mustache, two plugs, the dial, the doily
    const adrift = (i, t, out) => { out.x = 66 * sin(t * (.27 + i * .023) + i * 2.4); out.y = -14 + 44 * sin(t * (.21 + i * .017) + i * 1.7); return out; };

    function host({paint, ink, once, put, waver, eye, tone, clamp, telling, gather}) {
        const spot = {x: 0, y: 0};

        /* ---------- What it throws ---------- */
        const CURL = {wobble: .7}, LATE = {accel: 46}, BIG = {size: 2};
        const hand = (api, side) => api.boss.parts.some(p => p.id === (side < 0 ? 'left' : 'right') && p.alive);
        const cards = {id: 'cards', tell: .8, length: 4, rest: .9, step(t, dt, api) {
            /* One hand, then the other, deals five. */
            if (!api.every(t, dt, 1 - api.level * .08)) return;
            const side = floor(t) & 1 ? 1 : -1, x = hand(api, side) ? side * 52 : side * 16, a = api.aim(x, 10), n = 2 + (api.level > 1);
            for (let i = -n; i <= n; i++) api.shoot(x, 10, a + i * .3, 66);
        }};
        const jingle = {id: 'jingle', tell: .7, length: 3.8, rest: .8, step(t, dt, api) {
            if (api.every(t, dt, .34 - api.level * .035)) for (const side of [-1, 1]) if (hand(api, side)) api.shoot(side * 52, 12, DOWN - side * (.1 + .42 * sin(t * 1.9) ** 2), 58, CURL); else if (floor(t * 3) % 3 === 0) api.shoot(0, 20, api.aim(0, 20), 60, BIG);
        }};
        const applause = {id: 'applause', tell: .8, length: 3.8, rest: .9, step(t, dt, api) {
            if (api.every(t, dt, 1.2 - api.level * .08)) { const gap = floor(api.random() * 7); for (let i = 0; i < 9; i++) if (i !== gap && i !== gap + 1) api.shoot((i - 4) * 20 - (api.boss.x - 90), 26, DOWN, 54); }
        }};
        /* The last few seconds again, from above: a ship upside down that flies as the player flew, and fires when the player fired. */
        const rerun = {id: 'rerun', tell: 1, length: 4.6, rest: .8, step(t, dt, api) {
            const s = api.boss.last; if (t <= dt * 1.5) { s.from = s.at - floor(4.6 * RATE) + TAPE * 2; s.shown = 0; }
            const i = (s.from + floor(t * RATE)) % TAPE; s.ghost = 1; s.ghostX = s.tapeX[i]; s.ghostY = 26 + (246 - s.tapeY[i]) * .3;
            s.shown += dt;
            if (s.shown > .3 - api.level * .03 && s.tapeF[i] || s.shown > .8) { s.shown = 0; api.shoot(s.ghostX - api.boss.x, s.ghostY + 9 - api.boss.y, DOWN, 92); }
        }};
        const HA = ['#.#.###', '###.#.#', '#.#.###', '#.#.#.#']; // four close rows: more of them, or wider apart, flicker where they pass
        const laugh = {id: 'laugh', tell: .9, length: 4.2, rest: 1, step(t, dt, api) {
            /* Laughter from nobody, said in shots. */
            if (!api.every(t, dt, 1.9 - api.level * .14)) return;
            const s = api.boss.last, x = clamp(api.ship + (api.random() - .5) * 60, 42, 138) - api.boss.x; s.laughs++;
            for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) if (HA[r][c] === '#') api.shoot(x + (c - 3) * 8.5, 8 + r * 6 - 24, DOWN, 50);
        }};
        const wrongCards = {...cards, id: 'wrong cards', step(t, dt, api) {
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

        const face = {id: 'face', x: 0, y: -4, w: 56, h: 38, weak: true}, glove = (id, x) => ({id, x, y: 10, w: 22, h: 24, hp: 14}), box = {id: 'box', x: 0, y: -12, w: 82, h: 38};
        const PHASES = [
            {kind: 'body', hp: 96, parts: [face, glove('left', -52), glove('right', 52), box], attacks: [cards, applause, jingle]},
            {kind: 'slip', hp: 104, parts: [{id: 'face', x: -50, y: 2, w: 46, h: 34, weak: true}, {id: 'box', x: 0, y: 0, w: 58, h: 44}], attacks: [rerun, wrongCards, laugh]},
            {kind: 'apart', hp: 104, parts: [{id: 'eye', x: 0, y: 0, w: 26, h: 20, weak: true}, {id: 'other eye', x: 0, y: 0, w: 26, h: 20, weak: true}, {id: 'smile', x: 0, y: 0, w: 46, h: 18, weak: true}], attacks: [shed, hum, signal]}
        ];
        const KINDS = PHASES.map(p => p.kind), mine = kind => KINDS.includes(kind);

        function fresh() { return {tapeX: new Float32Array(TAPE).fill(90), tapeY: new Float32Array(TAPE).fill(246), tapeF: new Uint8Array(TAPE), at: 0, tick: 0, fired: 0, seen: -1, from: 0, shown: 0, ghost: 0, ghostX: 90, ghostY: 26, house: 0, next: 0, stay: STAY, laughs: 0, drift: 0, jump: 9}; }
        function steer(api, s, dt) {
            const {g, boss: b} = api;
            for (const shot of g.shots) if (shot.on && shot.volley > s.seen) { s.seen = shot.volley; s.fired = 1; }
            if ((s.tick += dt * RATE) >= 1) { s.tick -= 1; s.tapeX[s.at] = g.ship.x; s.tapeY[s.at] = g.ship.y; s.tapeF[s.at] = s.fired; s.fired = 0; s.at = (s.at + 1) % TAPE; }
            s.ghost = max(0, s.ghost - dt * 2); s.jump += dt;
            if (s.wordT > 5.2 && b.entering <= 0) { s.word = WORDS[s.kind][s.nth++ % WORDS[s.kind].length]; s.wordT = 0; api.emit('murmur', 90, 60, s.nth); }
            if (s.kind === 'slip') {
                if (b.ease <= 0 && (s.stay -= dt) <= 0) { s.house = s.next; s.stay = STAY - api.level * .4; s.jump = 0; api.emit('channel', b.x + HOUSES[s.house].x, b.y + HOUSES[s.house].y, s.house); }
                if (s.stay < WARN && s.next === s.house) s.next = (s.house + 1 + floor(api.random() * 3)) % 4;
                b.parts[0].x = HOUSES[s.house].x; b.parts[0].y = HOUSES[s.house].y;
            }
            if (s.kind === 'apart') { s.drift += dt; for (let i = 0; i < 3; i++) { adrift(i, s.drift, spot); b.parts[i].x = spot.x; b.parts[i].y = spot.y; } }
        }
        function move(t, kind, out) {
            if (kind === 'body') { out.x = 90 + 24 * sin(t * .5); out.y = 78 + 4 * sin(t); }
            else if (kind === 'slip') { out.x = 90 + 18 * sin(t * .5) + 5 * sin(t * 1.7); out.y = 84 + 7 * sin(t * .8); }
            else { out.x = 90; out.y = 98; }
        }

        /* ---------- What it looks like: a set from a long time ago, and the piece of a person inside it ---------- */
        const WOOD = ['#e8b070', '#b87840', '#824a28', '#54301c', '#2a1610'], GLOW = ['#c8e4dc', '#86b4b4', '#4a7480', '#28465a', '#142438'], WHITE = '#ffffff', INK = '#14101c', BRASS = ['#fff0b0', '#e0b050', '#a06c28', '#5c3a18'], CLAY = ['#d8b48c', '#8c5a3c', '#5a3226', '#341c1c'], LACE = ['#fffdf0', '#d8d4c4', '#a09c9c'];
        const TUBE = ['#fbfff2', '#d6eadc', '#9cbcb8', '#5e8290', '#33495e', '#182234'], grain = (x, y) => ((x * 73 ^ y * 151 ^ x * y * 7) >>> 0) % 97 / 97;
        /* The set: a cupboard with round shoulders on casters, a round tube, a cloth over the speaker, and somebody's doily on top. */
        const CX = -9, CY = -5, RX = 27, RY = 20.5;
        const lace = (x, y) => { const ax = abs(x), low = y + 4.5 - 2.4 * abs(cos(x * .39)); if (ax > 21 || y < -5 || low > 1.6) return null; return low > .2 ? LACE[1] : round(y) === -2 && (round(ax) & 3) < 2 || round(y) === -4 && (round(ax) & 3) === 0 ? '#6c5448' : LACE[y < -4 ? 0 : (round(ax) + round(y)) % 5 ? 0 : 1]; };
        const set = once(() => paint(84, 68, (x, y) => {
            y += 1; const ax = abs(x); if (y > 25) { const leg = abs(ax - 31); if (y < 28) return leg < 5 ? WOOD[3] : null; return hypot(leg, y - 30) < 3 ? hypot(leg, y - 30) < 1.2 ? BRASS[0] : BRASS[2] : null; }
            const round_ = y < -20 ? Math.sqrt(max(0, 1 - ((y + 20) / 11) ** 2)) : 1; if (ax > 30 + 11 * round_ || y < -30) return null;
            const doily = lace(x, y + 25); if (doily) return doily;
            const q = hypot((x - CX) / RX, (y - CY) / RY); if (q < 1) return round(y + 90) & 1 ? GLOW[4] : q > .9 ? GLOW[4] : '#1c3448'; if (q < 1.1) return tone(BRASS, .1 + (x - CX + y - CY + 40) / 90, x + 90, y + 90); if (q < 1.16) return WOOD[4];
            if (y > 17 && y < 24 && ax < 36) return y < 18 || y > 23 || ax > 35 ? WOOD[4] : (round(x) + round(y)) % 3 ? CLAY[1] : CLAY[0]; // the cloth
            for (const [ky, turn] of [[-12, .6], [1, 2.2]]) { const d = hypot(x - 31, y - ky); if (d < 5.4) return d > 4.4 ? WOOD[4] : abs((x - 31) * sin(turn) - (y - ky) * cos(turn)) < .8 && (x - 31) * cos(turn) + (y - ky) * sin(turn) > -1 ? INK : tone(BRASS, .15 + (x - 31 + y - ky + 5) / 13, x + 90, y + 90); }
            if (x > 26 && x < 37 && y > 9 && y < 13) return round(x) & 1 ? WOOD[4] : BRASS[1];
            return tone(WOOD, .2 + (y + 28) / 84 + .13 * sin(x * .5 + 2.2 * sin(y * .13)) + (ax > 38 ? .22 : 0), x + 90, y + 90);
        }));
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
        /* Which line of the picture goes through x, y? Those in front hide those behind. */
        const STEP = 2, lined = (x, y, size = 1) => { for (let k = 24; k > -24; k--) { const from = k * STEP / size, z = looks(x, from); if (z === null) continue; const at = (from - (z - 4) * .22) * size; if (abs(y - at) < .55) return shown(x, from); if (y > at) return null; } return undefined; };
        const face_ = (x, y, size = 1) => { const v = lined(x / size, y, size), inside = shown(x / size, y / size); if (inside === null) return v === null || v === undefined ? null : tone(TUBE, v, 0, 0); return v === null || v === undefined ? tone(TUBE, min(1, inside * .8 + .42), round(x) + 90, round(y) + 90) : tone(TUBE, v * .8, round(x) + 90, round(y) + 90); };
        const head = once(() => paint(46, 40, (x, y) => hypot(x / 23, y / 19.6) > 1 ? null : face_(x, y), null));
        /* Two wings of snow. Puffed up when he speaks, with something dark under them. */
        const whisker = (x, y, wide) => {
            const u = abs(x) / 13; if (u > 1) return null; const top = -3.4 + u * u * 5 - (wide ? 1.4 : 0), low = 1.6 + u * 3.4 - (abs(x) < 1 ? 1.6 : 0) - (wide ? 1 : 0); if (wide && abs(x) < 6 && y >= low && y < low + 3.4 - abs(x) * .3) return TUBE[5];
            if (y < top || y > low) return null; if (y > low - .9) return TUBE[3]; return TUBE[[0, 0, 1, 1, 2, 0, 3][floor(grain(round(x) + 60, round(y) + 60) * 7)]];
        };
        const smile = once(() => [0, 1].map(wide => paint(28, 14, (x, y) => whisker(x, y, wide), TUBE[4])));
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

        /* Rabbit ears: one is bent, and both have a ball of kitchen foil on the end. */
        const foil = once(() => paint(11, 10, (x, y) => hypot(x / 5.2, y / 4.7) + .22 * sin(x * 2.1 + y * 1.3) > 1.02 ? null : ['#ffffff', '#c4ccdc', '#8c94b0', '#5c6484'][floor(clamp(.18 + (x + y) / 16 + grain(round(x) + 20, round(y) + 20) * .5) * 3.99)]));
        function rods(ctx, x, y, t, calm, up = -1) {
            for (const side of [-1, 1]) {
                const sway = calm ? 0 : 1.6 * sin(t * 2.1 + side), at = k => side < 0 ? [-2 - k * 1.15 + sway * k / 18, k * .9] : [2 + (k < 10 ? k * .7 : 7 + (k - 10) * 1.7) + sway * k / 18, k < 10 ? k * 1.25 : 12.5 + (k - 10) * .2];
                for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = ink(pass ? '#b8bccc' : INK); for (let k = 0; k < 18; k++) { const [u, v] = at(k), px = round(x + u), py = round(y + up * v); pass ? ctx.fillRect(px, py, 1, 2) : ctx.fillRect(px - 1, py - 1, 3, 4); } } const [u, v] = at(18); put(ctx, foil(), x + u, y + up * v);
            }
        }
        /* The face, put together from its pieces. flip: 1 as it should be, -1 the other way up. */
        function person(ctx, x, y, t, boss, flip, wide, calm) {
            const lx = clamp(((boss.ship || 90) - x) / 60, -1, 1), blink = (t * .23) % 1 > .96, open = telling(boss) || wide ? 1 : 0, art = head(), half = art.width / 2; x = round(x); y = round(y);
            for (let n = 0; n * 3 < art.height; n++) {
                const from = n * 3, tall = min(3, art.height - from), dx = slipped(n, t, calm), top = flip > 0 ? y - art.height / 2 + from : y + art.height / 2 - from - tall;
                if (flip > 0) ctx.drawImage(art, 0, from, art.width, tall, x - half + dx, top, art.width, tall); else { ctx.save(); ctx.translate(0, top * 2 + tall); ctx.scale(1, -1); ctx.drawImage(art, 0, from, art.width, tall, x - half + dx, top, art.width, tall); ctx.restore(); }
            }
            const eyes = slipped(5, t, calm); for (const side of [-1, 1]) glance(ctx, x + side * 7 + eyes, y - 3 * flip, 3, 1, lx, blink || boss.hurt > .5, flip, TUBE[0]);
            turned(ctx, smile()[open], x + (calm ? 0 : round(1.6 * sin((t - .35) * 1.4) + .4)), y + 10 * flip, flip); // a third of a second late, and next to where the mouth is
        }
        /* How far each band of three lines has slid: the edges of the picture never hold, and one tear wanders through the middle. */
        function slipped(n, t, calm) { if (calm) return 0; const roam = floor((t * .22 % 1) * 26) - 6; return n < 2 || n > 10 ? round(2.2 * sin(t * 1.3 + n * 1.9)) : n === roam ? 3 : n === roam + 1 ? -2 : 0; }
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
        const DRAW = {
            body(ctx, boss, s, t, calm) {
                const {x, y} = boss, nod = calm ? 0 : sin(t * 1.4), hit = id => { const p = boss.parts.find(q => q.id === id); return p && p.alive; };
                rods(ctx, x - 4, y - 29, t, calm); put(ctx, set(), x, y); person(ctx, x - 6, y - 4 + round(nod * .8), t, boss, 1, s.wordT < 1.2, calm); shine(ctx, x - 6, y - 4);
                put(ctx, tie(), x, y + 28);
                for (const side of [-1, 1]) if (hit(side < 0 ? 'left' : 'right')) { const wave = calm ? 0 : 3 * sin(t * 3 + side), lift = telling(boss) ? -4 * boss.attack.p : 0; arm(ctx, x + side * 40, y + 12, x + side * 52, y + 14 + wave + lift); mirror(ctx, mitt(), x + side * 52, y + 10 + wave + lift, side); }
            },
            slip(ctx, boss, s, t, calm) {
                const {x, y} = boss, at = HOUSES[s.house], tear = calm ? 0 : max(0, 1 - s.jump * 2.2), i = floor(s.jump * 9), dx = tear ? round(sin(i * 2.4) * 9 * tear) : 0;
                /* The set is upside down, and there is a hand in it. The other hand stands where the hat was. */
                ctx.save(); ctx.translate(round(x) * 2, round(y) * 2); ctx.scale(-1, -1); put(ctx, set(), x + dx, y); ctx.restore(); rods(ctx, x + 6, y + 29, t, calm, 1);
                shine(ctx, x + 6, y + 4); const beckon = calm ? 0 : 3 * sin(t * 2.6); put(ctx, mitt(), x + 6 + dx, y + 4 + beckon); turned(ctx, tie(), x + 32, y - 30, -1);
                arm(ctx, x - at.x * .4, y - at.y * .4, x - at.x, y - at.y + 4); turned(ctx, mitt(), x - at.x, y - at.y + (calm ? 0 : 2 * sin(t * 2)), -1);
                arm(ctx, x + at.x * .4, y + at.y * .4, x + at.x, y + at.y);
                const fx = x + at.x + dx, fy = y + at.y; ctx.fillStyle = INK; ctx.fillRect(round(fx) - 25, round(fy) - 18, 50, 36); ctx.fillStyle = ink(GLOW[3]); ctx.fillRect(round(fx) - 24, round(fy) - 17, 48, 34); person(ctx, fx, fy, t, boss, -1, s.wordT < 1.2, calm);
                /* The next house: a frame of dots that closes on its place. */
                if (s.stay < WARN && s.next !== s.house && boss.ease <= 0) { const n = HOUSES[s.next], k = 1 - s.stay / WARN, half = 24 + (1 - k) * 14, tall = 17 + (1 - k) * 14; ctx.fillStyle = ink('#ffe066'); for (let a = -4; a <= 4; a++) for (const side of [-1, 1]) { ctx.fillRect(round(x + n.x + a / 4 * half) - 1, round(y + n.y + side * tall), 2, 2); ctx.fillRect(round(x + n.x + side * half), round(y + n.y + a / 4 * tall) - 1, 2, 2); } }
                if (s.ghost > 0) { const g = ghost(); pixels.fade(ctx, g, s.ghostX - g.width / 2, s.ghostY - g.height / 2, min(1, s.ghost) * .75); }
            },
            apart(ctx, boss, s, t, calm) {
                /* The set is off the air: snow takes the wood and the glow back, and what is left floats in it. */
                const k = 1 - boss.ease; if (k > 0) pixels.fade(ctx, snow()[floor(t * (calm ? 2 : 10)) % 6], 0, 0, k * 1.2);
                const {x, y} = boss, drift = calm ? s.drift : s.drift, at = i => { adrift(i, drift, spot); spot.x += x; spot.y += y; if (boss.ease > 0) { const e = boss.ease * boss.ease; spot.x += (x + (i - 3) * 9 - spot.x) * e; spot.y += (y - spot.y) * e; } return spot; };
                /* Threads of the old shape, from each piece to the next. */
                ctx.fillStyle = ink('#6c6480'); let px = 0, py = 0; for (let i = 0; i < PIECES; i++) { const p = at(i); if (i) for (let j = 1; j < 14; j++) { const f = j / 14; ctx.fillRect(round(px + (p.x - px) * f), round(py + (p.y - py) * f + (calm ? 0 : 3 * sin(t + j + i))), 1, 1); } px = p.x; py = p.y; }
                for (let i = 3; i < 5; i++) { const p = at(i), lean = (calm ? 0 : t * .3) + i; pixels.turned(ctx, mitt(), p.x, p.y, lean); }
                { const p = at(5); put(ctx, tie(), p.x, p.y); } { const p = at(6); turned(ctx, hair(), p.x, p.y, -1); }
                const hurt = i => boss.parts[i] && boss.parts[i].hurt > .4;
                for (let i = 0; i < 2; i++) { const p = at(i); put(ctx, strips().eyes[i], p.x, p.y); glance(ctx, p.x, p.y, 9, telling(boss) ? 5 : 4, clamp(((boss.ship || 90) - p.x) / 60, -1, 1), false, 1, hurt(i) ? '#ffd0dc' : TUBE[0]); }
                { const p = at(2); put(ctx, strips().smiles[telling(boss) || s.wordT < 1.4 ? 1 : 0], p.x + (hurt(2) && !calm ? 1 : 0), p.y); }
            }
        };
        function mirror(ctx, art, x, y, side) { if (side > 0) { put(ctx, art, x, y); return; } ctx.save(); ctx.translate(round(x) * 2, 0); ctx.scale(-1, 1); put(ctx, art, x, y); ctx.restore(); }
        function arm(ctx, x0, y0, x1, y1) { const n = max(4, round(hypot(x1 - x0, y1 - y0) / 3)); for (let pass = 0; pass < 2; pass++) for (let k = 0; k <= n; k++) { const f = k / n, px = round(x0 + (x1 - x0) * f), py = round(y0 + (y1 - y0) * f + 4 * sin(f * PI)); ctx.fillStyle = ink(pass ? (k & 1 ? '#8a7aa8' : '#5c4c7c') : INK); pass ? ctx.fillRect(px - 2, py - 2, 4, 4) : ctx.fillRect(px - 3, py - 3, 6, 6); } }
        /* A glint in the corner of the glass. It keeps still: a bar of light that rolls over the face would flicker. */
        function shine(ctx, x, y) { ctx.fillStyle = ink(GLOW[1]); for (let k = 0; k < 7; k++) ctx.fillRect(round(x) - 26, round(y) - 8 - k, 1 + (k > 3 ? k - 3 : 0), 1); ctx.fillStyle = ink(GLOW[0]); ctx.fillRect(round(x) - 25, round(y) - 15, 6, 1); }

        function draw(ctx, boss, t, calm) { const s = boss.last; DRAW[s.kind](ctx, boss, s, t, calm); if (telling(boss) && s.kind !== 'apart') gather(ctx, boss.x, boss.y + 22, boss.attack.p, t, '#a8f0e8', 26); look.speak(ctx, s, t, calm || s.kind === 'body', s.kind === 'apart' ? 176 : 156, s.kind === 'body' ? '#fff6d8' : '#cfe4dc'); }

        /* The bar and the name. Both are proud of themselves at first. The name makes room for that of a power-up (aside). */
        function bar(ctx, boss, colour, t, calm) {
            const s = boss.last, n = KINDS.indexOf(s.kind), left = max(0, boss.hp / boss.maxHp), wide = 52, slip = s.kind === 'slip' ? 1 : 0, loose = s.kind === 'apart' ? 1 : 0, time = calm ? 1 : t;
            for (let i = 0; i < 3; i++) {
                const full = i > n ? 1 : i < n ? 0 : left, x0 = 10 + i * 54, dx = loose ? 12 * sin(time * .4 + i * 2) : 0, dy = loose ? 6 + 5 * sin(time * .33 + i * 1.7) : 0;
                for (let pass = 0; pass < 2; pass++) for (let k = 0; k < wide; k += 2) {
                    const on = slip ? k >= wide * (1 - full) : k < wide * full, y = 5 + round(dy + (slip ? 3 * sin(k * .09 + i + time * .9) + i * 1.5 : loose ? 2.5 * sin(k * .2 + time) : 0)), x = round(x0 + k + dx);
                    if (!pass) { ctx.fillStyle = ink('#07040f'); ctx.fillRect(x - 1, y - 1, 4, 5); continue; }
                    ctx.fillStyle = ink(on ? colour : '#4a4266'); ctx.fillRect(x, y, 2, 3); if (on) { ctx.fillStyle = WHITE; ctx.fillRect(x, y, 2, 1); }
                }
            }
            const name = slip ? WRONG[(1 + floor(t / 2.6)) % WRONG.length] : NAME;
            if (!loose) { letters.write(ctx, name, boss.aside ? 132 : 90, 17 + (slip ? 3 : 0), '#fff6d8', slip && !calm ? {dy: i => 2 * sin(time * 1.3 + i * 1.1), dx: i => i === floor(t) % name.length ? 2 : 0} : undefined); return; }
            /* Its name has let go of itself. */
            for (let i = 0; i < NAME.length; i++) if (NAME[i] !== ' ') { const fall = min(1, s.drift / 14), a = i * 1.9 + time * .12; ctx.drawImage(letters.letter(NAME[i], '#a89cb8'), round(90 + (i - 5.5) * (6 + 9 * fall) + 7 * sin(a) * fall) - 3, round(26 + fall * (70 + 60 * sin(a * 1.3))) - 3); }
        }
        return {PHASES, KINDS, mine, fresh, steer, move, draw, bar, HOUSES, adrift};
    }
    return {host, NAME, WORDS};
});

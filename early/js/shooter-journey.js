/*
 * The wormhole of Kaleidovoid. As the flight from one world to the next its walls are the old world's, break up like the picture in a
 * kaleidoscope and grow together as the new one's, while the thing that flies ahead falls into slices and closes again as another. What is
 * said on the way stands in shooter-journeys.js, what the walls are made of in shooter-walls.js. script() is the clock and needs no screen;
 * view().draw shows one picture of it. view().ride is the same tunnel without an end, for a bonus level, and a flight can begin inside of it.
 * Nothing in the walls is brighter than the skies are, nothing turns fast, and it is dark and quiet in the middle and around whoever speaks.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-walls.js'), require('./shooter-journeys.js')); else root.ShooterJourney = make(root.ShooterWalls, root.ShooterJourneys);
})(typeof self !== 'undefined' ? self : this, function (Walls, Journeys) {
    'use strict';
    const {min, max, round, floor, sin, cos, hypot, atan2, abs, sqrt, PI} = Math, TAU = PI * 2, W = 180, H = 270;
    const IN = 2.4, OUT = 2.2, QUICK = 2, HOLD = .8; // seconds in and out; how much faster the picture may run after somebody who taps; seconds of holding
    const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };

    /* When each letter comes: at the speaker's speed, with a breath at a comma and a stop at the end of a sentence. */
    function letters(text, speed) {
        const at = []; let t = .1;
        for (let i = 0; i < text.length; i++) { at.push(t); t += 1 / speed + (text[i] === ',' ? .16 : '.?!'.includes(text[i]) && i < text.length - 1 ? .32 : 0); }
        return at;
    }
    /* The end of the sentence a letter is close to, for the voice: ?, !, ... or nothing. */
    function ending(text, i) { const m = /^[^.?!]{0,5}(\.{3}|[?!])/.exec(text.slice(i)); return m ? m[1] : ''; }

    /* t runs with the words, at with the picture; a tap ends a line, and the picture hurries a little until it is level again.
       inside: the ride (see view().ride) this flight begins in, so that there is no second hole. */
    function script(entry, {calm = false, x = 90, y = 246, crew = [], inside = null} = {}) {
        const ends = [], times = [], voices = Journeys.cast(entry, crew); let sum = IN;
        entry.lines.forEach(({text}, i) => { times.push(letters(text, voices[i].speed)); ends.push(sum += times[i].at(-1) + max(1.6, 1 + text.length / 45)); }); // so long it stays once it is written
        const spoken = /[a-z0-9]/i, start = () => { s.letters = 0; s.clock = 0; s.count = 0; };
        const s = {
            entry, calm, x, y, voices, inside: inside && {...inside}, t: 0, at: 0, line: -1, letters: 0, clock: 0, count: 0, held: 0, done: false, total: sum + OUT,
            syllable: null, // {voice, ending, last} in the step in which one is due
            get k() { return clamp((s.at - IN) / (sum - IN)); }, get into() { return clamp(s.at / IN); }, get out() { return clamp((s.at - sum) / OUT); },
            /* How far the walls have come. Once it goes back for a while, as if the flight were taken back. */
            get way() { const {k} = s; return entry.trick !== 'back' ? k : k < .4 ? k * 1.45 : k < .6 ? .58 - (k - .4) * 1.6 : .26 + (k - .6) * 1.85; },
            /* How far it has been thrown out into nowhere. */
            get lost() { return entry.trick !== 'spat' ? 0 : ease((s.k - .3) / .1) * (1 - ease((s.k - .62) / .1)); },
            get passed() { return s.k >= (entry.trick === 'back' ? .76 : .5); },
            step(dt, holding = false) {
                s.syllable = null; if (s.done) return;
                s.t = min(s.total, s.t + dt); const behind = s.t - s.at; s.at = min(s.t, s.at + dt * (behind > .02 ? QUICK : 1));
                s.held = holding ? s.held + dt : 0;
                const line = s.t < IN || s.t >= sum ? -1 : ends.findIndex(end => s.t < end); if (line !== s.line) { s.line = line; start(); }
                if (line >= 0) {
                    const {text} = entry.lines[line], at = times[line]; s.clock += dt; if (s.calm) s.letters = text.length;
                    while (s.letters < text.length && at[s.letters] <= s.clock) { const i = s.letters++; if (spoken.test(text[i]) && s.count++ % 3 === 0) s.syllable = {voice: voices[line], ending: ending(text, i), last: (text.slice(i + 1).match(/[a-z0-9]/gi) || []).length < 3}; }
                }
                if (s.at >= s.total || s.held >= HOLD) s.done = true;
            },
            /* First the whole line, then the next one. */
            tap() { if (s.line < 0) return; const {length} = entry.lines[s.line].text; if (s.letters < length) s.letters = length; else s.t = ends[s.line]; },
            skip() { s.done = true; }
        };
        return s;
    }

    /* ---------- The picture ---------- */

    const PAD = 24, MW = W + PAD * 2, MH = H + PAD * 2, CY = 96, TURN = 768, SPEED = 32, LINE = 178;
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    /* Kinds of tunnel, each by three things: how far from the middle a place counts (r), which strip of the wall is there (a, 1 all round), and how deep it lies.
       Every one of them is a kaleidoscope: a few mirrors round the middle, and what one sees lies between two of them. Keep it so in a new one. */
    const tube = r => 9000 / max(4, r), bright = r => (r - 13) / 62, around = (x, y) => atan2(y, x) / TAU + 1;
    /* The angle to the nearest of n walls, from 0 in the middle of it to PI / n in the mirror. */
    const from = (x, y, n, tilt) => { const part = TAU / n, a = ((atan2(y, x) - tilt) % part + part * 1.5) % part; return abs(a - part / 2); };
    /* A corridor of n flat walls; star: they are folded inward instead and meet in points. */
    const flat = (n, tilt, star = 0) => ({r: (x, y) => { const a = from(x, y, n, tilt); return hypot(x, y) * (star ? cos(PI / n - a) ** star : cos(a) * 1.1); }, a: (x, y) => Math.tan(from(x, y, n, tilt)) / TAU, deep: tube, light: bright});
    const KINDS = {
        tube: {r: hypot, a: around, deep: tube, light: bright, shaped: true},
        hall: flat(4, 0), canyon: flat(3, PI / 2), rip: flat(5, -PI / 2, 2.4), // a room of four walls, a gorge of three, and a tear with five points
        screw: {r: hypot, a: (x, y) => from(x, y, 6, 0) / TAU + tube(hypot(x, y) + 9) / 620, deep: tube, light: bright}, // it winds to both sides at once
        glass: {r: hypot, a: (x, y) => around(x, y) * 2, deep: r => 330 - r * 1.75, light: r => (r - 6) / 44, shaped: true}
    };
    /* How far the wall is away in each direction; 1 is round. More than 1 lies closer to the middle. */
    const near = (a, n) => cos(((a + PI / n) % (TAU / n) + TAU / n) % (TAU / n) - PI / n);
    const SHAPES = {
        round: () => 1, square: a => max(abs(cos(a)), abs(sin(a))) * 1.12, eight: a => near(a, 8) * 1.06, six: a => near(a, 6) * 1.08, five: a => near(a - PI / 2, 5) * 1.12,
        gear: a => 1 + .05 * clamp(sin(a * 12) * 3, -1, 1), petals: a => 1.06 - .16 * abs(sin(a * 2.5)), slit: a => hypot(cos(a) * 1.25, sin(a) * .84), waves: a => 1 + .05 * sin(a * 6), arch: a => sin(a) < 0 ? 1 : max(abs(cos(a)), abs(sin(a))) * 1.1, molars: a => max(abs(cos(a)), abs(sin(a))) * 1.1 + .045 * clamp(sin(a * 12) * 5, -1, 1)
    };
    /* Two triangles fill a square of 64: which one, and how far its edge is. The next square is the mirror image. */
    const HALF = new Uint8Array(16384), EDGE = new Uint8Array(16384), CHANCE = Uint8Array.from({length: 256}, (_, i) => (i * 97 + (i * i * 31 >> 2) + 40) % 200 + 28);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = x < 64 ? x : 127 - x, v = y < 64 ? y : 127 - y, low = u + v < 64; HALF[y << 7 | x] = low ? 1 : 0; EDGE[y << 7 | x] = low ? min(u, v, (64 - u - v) * .7) : min(63 - u, 63 - v, (u + v - 63) * .7); }
    /* A soft shade for whoever has to be seen on the walls, in sixteenths of a tone. */
    function shade(rx, ry, strong) { const w = rx * 2 + 1, dark = new Uint8Array(w * (ry * 2 + 1)); for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) dark[(y + ry) * w + x + rx] = strong * ease((1 - hypot(x / rx, y / ry)) * 1.9); return {rx, ry, w, dark}; }

    /* pens: {canvas(w, h), sky(ctx, world, time), sprite(name) or null, fade(ctx, picture, x, y, k), beyond() when the walls are drawn and nobody flies in them yet} */
    function view(pens) {
        const fold = new Uint8Array(TURN * 2), form = new Uint16Array(TURN), quiet = new Uint8Array(W * H), forShip = shade(50, 30, 72), forBeing = shade(17, 17, 80), forPrize = shade(13, 13, 72);
        const lane = Uint8Array.from({length: W * H}, (_, i) => { const x = i % W - 90, y = floor(i / W) - CY; return 46 * max(ease((86 - hypot(x, y)) / 26), y > 0 ? ease((66 - abs(x)) / 24) : 0); }); // a bonus level is played here: a ring round the middle and the strip below it
        for (let a = 0; a < TURN * 2; a++) fold[a] = a >> 7 & 1 ? 127 - (a & 127) : a & 127;
        const sheet = pens.canvas(W, H), sheetCtx = sheet.getContext('2d'), image = sheetCtx.createImageData(W, H), pixels = new Uint32Array(image.data.buffer);
        const blend = (a, b, k) => { let c = 0xff000000; for (const at of [0, 8, 16]) c |= round((a >> at & 255) * (1 - k) + (b >> at & 255) * k) << at; return c >>> 0; };
        const ROLES = ['grunt', 'mote', 'wing', 'dancer', 'splitter']; let entry = null, old, next, kind = '', map = null, beings = [], marks = [];

        /* ---- Made beforehand, a piece at a time ---- */
        const maps = new Map(), cut = new Map(); let digging = null, dug = '';
        function* mapOf(id) {
            if (maps.has(id)) return;
            const how = KINDS[id], made = {far: new Uint16Array(MW * MH), way: new Uint16Array(MW * MH), depth: new Uint16Array(1024), light: new Uint8Array(1024)};
            for (let y = 0; y < MH; y++) { for (let x = 0; x < MW; x++) { const dx = x - MW / 2 + .5, dy = y - PAD - CY + .5, i = y * MW + x; made.far[i] = min(900, how.r(dx, dy) * 2); made.way[i] = ((floor(how.a(dx, dy) * TURN) % TURN) + TURN) % TURN; } if (y % 16 === 15) yield; }
            for (let r = 0; r < 1024; r++) { made.depth[r] = clamp(how.deep(r / 2), 20, 1600); made.light[r] = clamp(how.light(r / 2)) * 7 * 16; }
            maps.set(id, made); if (maps.size > 2) maps.delete(maps.keys().next().value);
        }
        /* The thing that flies ahead, in every size, cut into eight slices. */
        function* slices(id) {
            if (cut.has(id)) return; const set = [];
            for (let n = 0; n < 10; n++) {
                const r = 5 + n * 2, side = r * 2 + 13 | 1, half = side >> 1, whole = pens.canvas(side, side), ctx = whole.getContext('2d'); Walls.mark(id, pens, ctx, half, r); yield;
                const from = ctx.getImageData(0, 0, side, side).data, parts = Array.from({length: 8}, () => ctx.createImageData(side, side));
                for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const i = (y * side + x) * 4; if (!from[i + 3]) continue; const to = parts[floor((atan2(y - half + .01, x - half + .02) / TAU + 1) * 8) & 7].data; for (let j = 0; j < 4; j++) to[i + j] = from[i + j]; }
                set.push({side, whole, cuts: parts.map(part => { const c = pens.canvas(side, side); c.getContext('2d').putImageData(part, 0, 0); return c; })}); yield;
            }
            cut.set(id, set);
        }
        /* What: needs() of a flight, or {id: 'f1', kind: 'tube', walls: ['f1']} for a ride. */
        function* dig({kind, walls, marks = [], sprites = []}) { yield* mapOf(kind); for (const id of walls) yield* Walls.build(id, pens); for (const id of marks) yield* slices(id); for (const id of sprites) for (const role of ROLES) { pens.sprite(`${id}-${role}`); yield; } }
        /* Called once a frame before it is needed; stops after some milliseconds. True when everything is there. */
        function ready(what, room = 3.5, now = () => performance.now()) {
            if (dug !== what.id) { dug = what.id; digging = dig(what); }
            const end = now() + room; while (digging && now() < end) if (digging.next().done) digging = null;
            return !digging;
        }
        /* What a flight needs; one that begins inside a ride keeps its walls and its kind of tunnel. */
        const needs = ({id, from, to, kind}, inside) => ({id: inside ? `${inside.wall}+${id}` : id, kind: inside ? inside.kind : kind, walls: [inside ? inside.wall : from, to], marks: Walls.BOTH[id] ? [from, id, to] : [from, to], sprites: [from, to]});
        function begin({entry: now, inside}) {
            const what = needs(now, inside); ready(what, Infinity); entry = now; kind = what.kind; map = maps.get(kind); old = Walls.get(inside ? inside.wall : entry.from, pens); next = Walls.get(entry.to, pens);
            marks = what.marks.map(id => cut.get(id)); for (const id of cut.keys()) if (!what.marks.includes(id)) cut.delete(id);
            const crew = from => ROLES.map(role => pens.sprite(`${from}-${role}`)).filter(Boolean), [a, b] = [crew(entry.from), crew(entry.to)];
            beings = a.length && b.length ? [[-2.55, 74, .1], [-.5, 80, .5], [2.95, 66, .8], [-1.05, 88, .3]].map(([way, r, late], i) => ({way, r, late, a: a[i % a.length], b: b[i % b.length], x: 0, y: -99})) : [];
        }

        /* ---- One picture ---- */
        function drawMark(ctx, s, k, x, y) {
            const close = ease((k - .1) / .28) * (1 - .55 * ease((k - .8) / .2)), size = round(close * 9); if (k < .1 || k > .985) return;
            const three = marks.length > 2, change = clamp(three ? (k - .34) / .38 : (k - .42) / .26), part = three ? change < .5 ? clamp(change * 2.4) : clamp(change * 2.4 - 1.4) : change; // with a rest in the middle, where the thing of both worlds is whole
            const set = marks[three ? change < .5 ? part < .5 ? 0 : 1 : part < .5 ? 1 : 2 : change < .5 ? 0 : 1][size], wide = 15 * sin(part * PI) ** 1.5 + 9 * s.lost, side = set.side >> 1;
            if (wide < 1) { ctx.drawImage(set.whole, x - side, y - side); return; }
            for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU + (part - .5) * .8; ctx.drawImage(set.cuts[i], round(x - side + cos(a) * wide), round(y - side + sin(a) * wide)); }
        }
        function hush({rx, ry, w, dark}, x, y, k = 1) {
            x = round(x); y = round(y); if (k <= 0) return;
            for (let j = max(-ry, -y), end = min(ry, H - 1 - y); j <= end; j++) for (let i = max(-rx, -x), stop = min(rx, W - 1 - x); i <= stop; i++) { const at = (y + j) * W + x + i, v = dark[(j + ry) * w + i + rx] * k; if (v > quiet[at]) quiet[at] = v; }
        }
        /* The walls. change: how far they have become the next ones. Where the picture is open (from mouth on, and up to hole) one sees what lies behind it. */
        function drawWalls({change, turn, go, first, long, mouth, hole, ox, oy, swell = 0}) {
            const k = ease((change - .3) / .4), a = SHAPES[old.shape], b = SHAPES[next.shape], A = old.shades, B = next.shades, edge = k < .5 ? old.edge : next.edge, gap = k < .5 ? old.dark : next.dark, {far, way, depth, light} = map, {shaped} = KINDS[kind];
            turn = ((floor(turn) % TURN) + TURN) % TURN;
            for (let i = 0; i < TURN; i++) { const at = i / TURN * TAU; form[i] = (shaped ? a(at) * (1 - k) + b(at) * k : 1) * (1 - swell) * 256; }
            for (let y = 0, i = 0; y < H; y++) {
                let m = (y + PAD - oy) * MW + PAD - ox; const row = (y & 3) << 2;
                for (let x = 0; x < W; x++, i++, m++) {
                    const w = way[m], r = far[m] * form[w] >> 8;
                    if (r >= mouth || r < hole) { pixels[i] = r < mouth + 3 && r >= mouth || r < hole && r >= hole - 3 ? edge : 0; continue; }
                    const deep = depth[r], z = deep + go, u = fold[w + turn], lit = light[r] - quiet[i], tone = (lit > 0 ? lit : 0) + BAYER[row | x & 3] >> 4, book = (deep > 210 ? 16 : deep > 125 ? 8 : 0) + (tone > 7 ? 7 : tone), p = z - first;
                    if (p <= 0) { pixels[i] = A[book][(z & 127) << 7 | u]; continue; }
                    if (p >= long) { pixels[i] = B[book][(z & 127) << 7 | u]; continue; }
                    const cell = (z & 127) << 7 | u, chance = CHANCE[(z >> 6) * 26 + (u >> 6) * 7 + HALF[cell] * 3 & 255], part = p / long, open = 4 * part * (1 - part), away = EDGE[cell], crack = open * 5;
                    if (away < crack) { pixels[i] = gap; continue; }
                    if (away < crack + 1.2 && tone > 3) { pixels[i] = edge; continue; }
                    const slip = open * (chance & 31) | 0; pixels[i] = (part * 256 > chance ? B : A)[book][(z + slip & 127) << 7 | (u + slip & 127)];
                }
            }
            sheetCtx.putImageData(image, 0, 0);
        }
        function placeBeings(s, time, cx, cy) {
            const here = ease((s.at - IN * .55) / 1.6) * (1 - s.out);
            beings.forEach((o, i) => { const a = o.way + .13 * sin(time * .5 + i * 2), r = o.r * (1.5 - .5 * here); o.x = cx + cos(a) * r * .86; o.y = cy + sin(a) * r * .8 + 3 * sin(time * .9 + i); if (here > .5) hush(forBeing, o.x, o.y, here * 2 - 1); });
            return here;
        }
        function drawBeings(ctx, s, time, here) {
            if (here > .02) beings.forEach((o, i) => {
                const line = s.line >= 0 && entry.lines[s.line], speaks = line && line.who === (s.way < .5 ? 'old' : 'new') && !i, hop = speaks && s.letters < line.text.length ? -abs(round(2 * sin(time * 9))) : 0;
                const turn = clamp((s.way - .4 - o.late * .16) / .12), art = turn < .5 ? o.a : o.b, picture = art[floor(time * 4 + i) % art.length];
                pens.fade(ctx, picture, o.x - picture.width / 2, o.y - picture.height / 2 + hop, turn <= 0 || turn >= 1 ? here : abs(turn - .5) * 2);
            });
        }
        /* In a few flights somebody looks through the wall: an eye of the wall's own colors, darker than anything that matters. It opens, follows the
           ship, blinks once and closes. Its iris goes round 24 colors of the same brightness. */
        const IRIS = Array.from({length: 24}, (_, i) => { const c = [0, 8, 4].map(n => { const k = (n + i / 2) % 12; return .5 - .5 * max(-1, min(k - 3, 9 - k, 1)); }), much = .06 / (c[0] ** 2.2 * .2126 + c[1] ** 2.2 * .7152 + c[2] ** 2.2 * .0722); return `rgb(${c.map(v => round(min(.62, v * much ** (1 / 2.2)) * 255)).join()})`; });
        function drawEye(ctx, s, cx, cy, calm) {
            const t = calm ? 1.5 : (s.way - .16) * 16; if (!entry.eye || t <= 0 || t >= 5 || calm && s.way > .4) return;
            const open = min(ease(t / .7), ease((5 - t) / .7), t > 2.4 && t < 2.9 ? abs(t - 2.65) * 4 : 1), high = round(open * 3), x = round(cx + entry.eye * (50 + t * 2)), y = round(cy + 58 + t * 2.4), lid = blend(old.dark, old.mean, .5), paint = (v, x, y, w = 1) => { ctx.fillStyle = typeof v === 'string' ? v : `rgb(${v & 255},${v >> 8 & 255},${v >> 16 & 255})`; ctx.fillRect(x, y, w, 1); };
            for (let j = -4; j <= 4; j++) { const w = round(8 * sqrt(1 - (j / 4.6) ** 2)); paint(lid, x - w, y + j, w * 2 + 1); } if (!high) { paint(old.dark, x - 5, y, 11); return; }
            const to = clamp((90 - x) / 30, -1, 1) * 2; for (let j = -high; j <= high; j++) { const w = round(6 * sqrt(1 - (j / (high + .6)) ** 2)); paint(blend(old.dark, old.mean, .16), x - w, y + j, w * 2 + 1); for (let i = -w; i <= w; i++) { const d = hypot(i - to, j - .4); if (d < 2.7) paint(d < 1.2 ? '#05030b' : IRIS[floor(s.at * 2) % 24], x + i, y + j); } }
        }
        /* Outside of everything: dark, some dust that hardly moves, and splinters. */
        function drawNowhere(ctx, time) {
            ctx.fillStyle = '#05030b'; ctx.fillRect(0, 0, W, H);
            for (let i = 0; i < 70; i++) { const x = (i * 71.3 + time * (1 + i % 3)) % W, y = (i * 113.7 + 9 * sin(time * .2 + i) + H) % H; ctx.fillStyle = i % 5 ? '#241d3e' : '#5c5480'; ctx.fillRect(floor(x), floor(y), 1, 1); }
            for (let i = 0; i < 14; i++) { const x = floor((i * 47 + time * (2 + i % 4)) % (W + 20) - 10), y = floor((i * 83) % 200 + 8 * sin(time * .3 + i * 2)), n = 2 + i % 4; ctx.fillStyle = i & 1 ? '#3c3468' : '#2a2448'; for (let j = 0; j < n; j++) ctx.fillRect(i & 2 ? x + j : x, y + j, i & 2 ? n - j : j + 1, 1); }
        }
        /* Three pictures that stand still: before, between and after. */
        const STILLS = [.08, .55, .97];
        function draw(ctx, s, time) {
            if (s.entry !== entry) begin(s);
            const {calm, inside} = s, still = s.k < .34 ? 0 : s.k < .67 ? 1 : 2, now = calm ? {way: STILLS[still], lost: still === 1 && entry.trick === 'spat' ? 1 : 0, at: IN + 2, into: 1, out: 0, line: s.line, letters: 999} : s; if (calm) time = 7;
            const span = SPEED * (s.total - IN - OUT), long = max(96, span * .62 - 170), base = inside ? floor(inside.go) + SPEED * IN : 512, go = floor(base + (now.into < 1 ? SPEED * (now.at - IN) : span * now.way + SPEED * OUT * now.out)), first = floor(base) + floor(span * .2 + 230);
            const settle = inside && !calm ? 1 - ease(s.at / 2) : 0, sway = inside ? 1 - settle : now.into, ox = round(calm ? 0 : 9 * sin(s.at * .42) * sway * (1 - now.out) + settle * (inside ? inside.bendX || 0 : 0)), oy = round(calm ? 0 : 6 * sin(s.at * .31 + 1) * sway * (1 - now.out) + settle * (inside ? inside.bendY || 0 : 0)), cx = W / 2 + ox, cy = CY + oy;
            const mouth = now.into >= 1 || inside ? 1e4 : ease(now.into) ** 1.4 * 440, glimpse = ease((now.way - .74) / .26) * 22, hole = now.lost > 0 ? now.lost ** 1.5 * 440 : now.out > 0 ? 22 + ease(now.out) ** 1.6 * 440 : glimpse;
            if (mouth < 1e4) pens.sky(ctx, entry.from, time); else if (now.lost > 0) drawNowhere(ctx, time); else if (hole > 1) pens.sky(ctx, entry.to, time);
            quiet.fill(0); if (settle) for (let i = 0; i < quiet.length; i++) quiet[i] = lane[i] * settle;
            const here = placeBeings(now, time, cx, cy), at = ship(s, 246); hush(forShip, at.x, at.y, inside ? 1 - now.out : now.into * (1 - now.out));
            drawWalls({change: now.way, turn: inside ? inside.turn + 3 * s.at : time * 3, go, first, long, mouth, hole, ox, oy, swell: settle * (inside ? inside.swell || 0 : 0)}); ctx.drawImage(sheet, 0, 0); pens.beyond?.();
            if (now.into >= 1 && !now.out) drawEye(ctx, now, cx, cy, calm);
            if (now.into >= 1 && !now.out) drawMark(ctx, now, now.way, cx, cy);
            drawBeings(ctx, now, time, here);
        }
        /* The tunnel without an end. r: {wall, kind, go, turn, bendX, bendY, swell, open, calm}. The one who calls moves these by himself: go is the way
           flown, in pixels of the wall (32 a second is the pace of the flights); turn in 768ths; the bends up to 20; swell -.08 to .08; open 0 to 1 while
           the hole opens over what is already on ctx. spots: [{x, y, big}], whoever has to be seen; big for a ship. */
        function ride(ctx, r, spots = []) {
            entry = null; const what = {id: r.wall, kind: r.kind, walls: [r.wall], marks: []}; if (dug !== what.id || digging || !maps.has(r.kind)) { dug = ''; ready(what, Infinity); }
            kind = r.kind; map = maps.get(kind); old = next = Walls.get(r.wall, pens); const {open = 1, calm = false} = r;
            quiet.set(lane); if (calm) for (let i = 0; i < quiet.length; i++) quiet[i] += 26; for (const {x, y, big} of spots) hush(big ? forShip : forPrize, x, y);
            drawWalls({change: 0, turn: r.turn || 0, go: floor(r.go), first: 1e9, long: 1, mouth: open < 1 ? ease(open) ** 1.4 * 440 : 1e4, hole: 0, ox: round(clamp(r.bendX || 0, -PAD, PAD)), oy: round(clamp(r.bendY || 0, -PAD, PAD)), swell: r.swell || 0}); if (ctx) ctx.drawImage(sheet, 0, 0);
        }
        /* Where the ship is: pulled in, swaying a little, and back to its line. */
        function ship(s, line) { const come = s.calm ? 1 : ease(s.into), go = s.calm ? 0 : ease(s.out), sway = s.calm ? 0 : 7 * sin(s.at * .7) * (1 - go); return {x: s.x + (90 + sway - s.x) * come, y: s.y + (LINE - s.y) * come + (line - LINE) * go}; }
        return {draw, ride, ship, ready, needs, pixels};
    }
    /* The way through a tunnel without an end, for view().ride: it bends, turns, breathes and hurries with the music. Runs as long as somebody
       steps it, and is what script() wants as `inside` when a flight goes on from here. */
    function course(wall) {
        const r = {wall, kind: Walls.LIST[wall].kind, go: 512, turn: 0, bendX: 0, bendY: 0, swell: 0, open: 1, calm: false, step(dt, beat, calm = false) {
            r.calm = calm; const bar = beat / 4 * TAU; if (calm) { r.go += 14 * dt; r.bendX = r.bendY = r.swell = 0; return r; }
            r.go += dt * (58 + 26 * sin(bar / 8)); r.turn += dt * 14 * sin(bar / 16); r.bendX = 7 * sin(bar / 6) + 2 * sin(bar / 2.5); r.bendY = 6 * sin(bar / 5 + 1); r.swell = .03 * sin(bar / 2); return r;
        }};
        return r;
    }
    /* The same as a sky for a bonus level, with what the game asks of one. `course` is what the flight after it needs. */
    function place(wall) {
        const way = course(wall), what = {id: wall, kind: way.kind, walls: [wall]}, ship = {x: 90, y: 246, big: true}; let tunnel = null, last = 0;
        return {
            course: way, prepare(canvas) { tunnel ||= view({canvas, sprite: () => null}); }, ripple() {}, ready: canvas => { tunnel ||= view({canvas, sprite: () => null}); return tunnel.ready(what); },
            draw(ctx, time, intensity, {beat = time * 2, calm = false, ship: x = 90, shipY = 246, open = 1} = {}) { way.step(clamp(time - last, 0, .1), beat, calm); last = time; way.open = open; ship.x = x; ship.y = shipY; tunnel.ride(ctx, way, [ship]); },
            paint(out, time, intensity, sight) { this.draw(null, time, intensity, sight); out.set(tunnel.pixels); }
        };
    }
    /* The picture beside a line of the void: an O with nothing in it. */
    let empty = null;
    function nobody(canvas) {
        if (empty) return empty; empty = canvas(22, 22); const ctx = empty.getContext('2d');
        for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const d = hypot(x - 10.5, y - 10.5); if (d < 11) { ctx.fillStyle = d > 9.6 ? '#2a2348' : d > 8 ? x + y < 16 ? '#8f86c4' : '#5c5480' : d > 7 ? '#17112c' : '#030207'; ctx.fillRect(x, y, 1, 1); } }
        return empty;
    }
    return {script, view, course, place, nobody, letters, IN, OUT, HOLD, SHAPES, KINDS};
});

/*
 * What makes a stage of Kaleidovoid long: it is a row of sections, flown without a stop. A section is a stage in small, with the same
 * words (grid and entries, or waves, or the boss at the end), and `mini`, a boss from the same BOSSES with `mini: true` and a `gift`.
 * After a mini boss, before the boss, and where a section says `save`, there is a checkpoint.
 *     '1-1': [{hell: ['fan']}, {hell: ['ring'], grid, entries}, {mini: 'urchin'}, {waves}]
 * A section without grid, waves or mini is what the stage already had (OWN), with these words changed. `hell` names the patterns that are
 * played in it, by turns: fan, ring, spiral, curtain, stream, flower, wall.
 * Here are also the one curve that makes the game harder, and the watch that keeps a way through open.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-squad.js')); else root.ShooterLong = make(root.ShooterSquad);
})(typeof self !== 'undefined' ? self : this, function (Squad) {
    'use strict';
    const OWN = 'own', LULL = 1.1, DULL = 16; // in seconds: a breath between two sections; and the longest without something shiny

    /* By how much a level grows from the first world to the last, and once more from the start of a stage to its end: calm, drift, fever, abyss.
       First they work together (team: how often two act as one) and warn later, then come number and speed. Health stays as it is. */
    const GROWS = {
        team: {start: [0, .1, .2, .3], worlds: [.15, .4, .6, .7], stage: [.05, .12, .16, .2]},
        warn: {start: [1, 1, 1, 1], worlds: [0, -.1, -.18, -.25], stage: [0, -.04, -.06, -.08]},
        fire: {start: [1, 1, 1, 1], worlds: [.1, .3, .45, .6], stage: [.05, .15, .2, .25]},
        dives: {start: [1, 1, 1, 1], worlds: [.1, .3, .45, .6], stage: [.05, .12, .18, .22]},
        speed: {start: [1, 1, 1, 1], worlds: [.02, .07, .11, .15], stage: [0, .02, .03, .04]}
    };
    /* depth: 0 in the first world, 1 in the last; within: 0 in the first section, 1 in the last. */
    const at = (name, level, depth, within) => { const g = GROWS[name]; return g.start[level] + g.worlds[level] * depth + g.stage[level] * within; };
    /* Writes the numbers for this place into `mode`, which starts as a copy of the difficulty `base`. */
    function harden(mode, base, depth, within) {
        const k = base.level;
        mode.team = at('team', k, depth, within); mode.warn = at('warn', k, depth, within);
        for (const name of ['fire', 'dives', 'speed']) mode[name] = base[name] * at(name, k, depth, within);
        mode.divers = base.divers + (k && depth > .4 ? 1 : 0) + (k > 1 && depth > .75 ? 1 : 0);
    }

    const made = new Map();
    const kindOf = part => part.kind || (part.mini ? 'mini' : part.grid ? 'formation' : 'scroll');
    function sections(stage) {
        if (made.has(stage)) return made.get(stage);
        const {parts = [OWN], ...own} = stage, bare = {...own, grid: undefined, entries: undefined, waves: undefined, squads: undefined, boss: undefined}, last = Math.max(1, parts.length - 1);
        const list = parts.map((part, n) => {
            const made = part === OWN || !part.grid && !part.waves && !part.mini ? {...own, ...(part === OWN ? null : part)} : {...bare, ...part, kind: kindOf(part)};
            if (part.mini) made.boss = part.mini;
            made.at = n; made.whole = stage; made.within = n / last; if (part.intensity === undefined && made.kind !== 'boss') made.intensity = Math.min(1, stage.intensity * (stage.kind === 'boss' ? .4 : 1) + .3 * n / last);
            return made;
        });
        list.forEach((part, n) => { part.save = n > 0 && !!(part.save || part.kind === 'boss' || list[n - 1].kind === 'mini'); });
        made.set(stage, list); return list;
    }

    /* ---------- Patterns: slow and many ---------- */

    const {sin, cos, abs, min, max, round, floor, sqrt, hypot, PI} = Math, TAU = PI * 2, DOWN = PI / 2;
    const MANY = [.6, 1.05, 1.7, 2.3], AT_ONCE = [1, 2, 2, 2], EVERY = [6, 4.2, 2.8, 2.2], DOOR = [54, 44, 36, 30], TELL = .6, FULL = 460, PATTERN = {from: 'pattern'}; // so that a boss's are drawn smaller (shooter-bullets.js)
    const ROUND_AGAIN = .5; // where shots leave on one side and come back on the other, half as many fill the sky just as much
    /* However dense: between two neighbors there is always room for twice the orb by the time they reach the ship. */
    /* p: x, y where it comes from; n: which wave; side: 1 or -1; seed: 0 to 1; k: how dense. `top`: it comes from above, from nobody. */
    const PATTERNS = {
        fan: {length: 1.7, every: .42, wave(p, put, aim) { const n = min(6, max(2, round(4 * p.k))), to = p.n ? p.a : p.a = aim(p.x, p.y) * .4 + DOWN * .6, r = p.foe?.def ? 0 : 11 /* a boss hides where they start */; for (let i = -n; i <= n; i++) { const a = to + (i + (p.n & 1) * .5) * 1.5 / n / 2; put(p.x + cos(a) * r, p.y + sin(a) * r, a, 50); } }},
        ring: {length: 2.1, every: .8, wave(p, put) { const n = min(p.foe?.def?.id === 'b5' ? 44 : 26, round(17 * p.k)); for (let i = 0; i < n; i++) { const a = (i + (p.n & 1) * .5 + p.seed) / n * TAU; put(p.x + cos(a) * 11, p.y + sin(a) * 11, a, 42); } }}, // open from the start: a heap of shots in one spot would flash
        spiral: {length: 3, every: .11, wave(p, put) { const n = p.k > 1.8 ? 5 : p.k > 1.3 ? 4 : p.k > .8 ? 3 : 2; for (let i = 0; i < n; i++) put(p.x, p.y, p.side * p.n * .23 + (i / n + p.seed) * TAU, 44); }},
        flower: {length: 1.7, every: .8, wave(p, put) { const n = p.foe?.def?.id === 'b5' ? round(20 * min(1.7, p.k)) : min(p.level > 2 ? 18 : 24, round(20 * p.k)); for (let leaf = 0; leaf <= p.level - 2 || !leaf; leaf++) for (let i = 0; i < n; i++) { const a = (i / n + p.seed) * TAU; put(p.x + cos(a) * 11, p.y + sin(a) * 11, a, 42 + 11 * cos(a * 5 + (p.n + leaf) * PI) - leaf * 10); } }},
        stream: {length: 1.9, every: .15, wave(p, put, aim) { const a = aim(p.x, p.y), n = p.k > 1.8 ? 2 : p.k > 1 ? 1 : 0; for (let i = -n; i <= n; i++) put(p.x, p.y, a + i * .5, 68); }},
        curtain: {top: true, length: 3.4, every: 1.05, wave(p, put) { if (!p.n) p.a = 30 + 120 * p.seed; else p.a = 30 + abs((p.a - 30 + p.side * 30 + 240) % 240 - 120); const gap = 13 - p.level; for (let x = 5 + (p.n & 1) * gap / 2; x < 178; x += gap) if (abs(x - p.a) > DOOR[p.level] / 2) put(x, -4, DOWN, 44); }},
        wall: {top: true, length: 5.2, every: .19, wave(p, put) { const t = p.n * .19, mid = 90 + 38 * sin(t * .8 * p.side + p.seed * TAU), half = DOOR[p.level] / 2 + 5 + 9 * sin(t * 1.5); for (const s of [-1, 1]) { put(mid + s * half, -4, DOWN, 50); if (p.n % 3 === 0) for (let x = half + 15; x < 150; x += 26 - p.level * 3) put(mid + s * x, -4, DOWN, 50); } }}
    };

    function patterns(g, {W, random, shoot, aim, emit, OFF, SLOT}) {
        const {ship} = g, playing = Array.from({length: 4}, () => ({on: false, kind: '', foe: null, x: 0, y: 0, a: 0, n: 0, t: 0, side: 1, seed: 0, k: 1, level: 0}));
        let wait = 0, turn = 0, restX = 0, restY = 0, rested = 0;
        const put = (x, y, angle, speed) => { if (x > -6 && x < W + 6) shoot(x, y, angle, speed, PATTERN); };
        /* Whoever is best placed to start one: the bigger the better. */
        function starter() {
            if (g.boss.on) return g.boss.dying || g.boss.entering > 0 || g.boss.attack.state === 'fire' ? null : g.boss; // between its own attacks
            let best = null, worth = 0;
            for (const e of g.enemies) { if (e.state === OFF || e.dancer || e.y < 14 || e.y > 130 || e.role === 'rock' || e.role === 'mote') continue; const v = (e.role === 'heavy' ? 3 : e.role === 'captor' ? 2 : 1) * (e.state === SLOT ? 1 : .6) * (.5 + random()); if (v > worth) { worth = v; best = e; } }
            return best;
        }
        return {
            begin() { for (const p of playing) p.on = false; g.boss.sign = 0; wait = g.stage.grid ? 5.5 : 2.6; /* while rows of foes fly in, the sky is full enough */ turn = 0; rested = 0; },
            step(dt) {
                const {boss} = g; // Nobody waits a boss out: whoever stays in one place gets a shot of their own, again and again.
                if (boss.on && !boss.dying && boss.entering <= 0 && !boss.last && !boss.def.restraint && !g.rules.still && !g.stage.fine) { // behind the glass standing still is sometimes the way
                    if (hypot(ship.x - restX, ship.y - restY) > 9) { restX = ship.x; restY = ship.y; rested = 0; }
                    else if ((rested += dt) > 5) { rested = 2.5; shoot(boss.x, boss.y + 10, aim(boss.x, boss.y + 10), 70); emit('brew', boss.x, boss.y + 10, 0, 'pattern'); }
                }
                const {hell, within = 0, full = FULL /* so many shots in the air are enough: the worlds with a rule of their own need room for it */} = g.stage, level = g.mode.level; if (!hell) return;
                let busy = 0, flying = 0; for (const p of playing) if (p.on) busy++; for (const b of g.bullets) if (b.on) flying++;
                if ((wait -= dt) <= 0 && busy < (g.boss.on ? max(1, AT_ONCE[level] - 1) : AT_ONCE[level]) && ship.dead <= 0 && flying < full) {
                    const kind = hell[turn % hell.length], way = PATTERNS[kind], foe = way.top ? null : starter();
                    if (way.top ? !playing.some(p => p.on && PATTERNS[p.kind].top) : foe) { // one curtain at a time
                        const p = playing.find(q => !q.on); p.on = true; p.kind = kind; p.foe = foe; p.n = 0; p.t = -TELL * g.mode.warn; p.side = random() < .5 ? -1 : 1; p.seed = random(); p.k = MANY[level] * (1 + .3 * g.depth + .15 * within) * (g.boss.on ? .7 : 1) * (g.rules.wrap ? ROUND_AGAIN : 1); p.level = level; turn++; wait = EVERY[level] * (g.boss.on ? 1.7 : 1) * (1 - .2 * g.depth - .12 * within); emit('brew', foe ? foe.x : 90, foe ? foe.y : 4, 0, 'pattern'); }
                }
                for (const p of playing) {
                    if (!p.on) continue; const way = PATTERNS[p.kind], e = p.foe; p.t += dt;
                    // Shot down, whoever plays it takes it along; on the hard levels it goes on where it was.
                    if (e) { if (e === g.boss ? !e.on || e.dying : e.state === OFF || e.y > 150) { if (p.n < 1 || level < 2) { p.on = false; continue; } p.foe = null; } else { p.x = e.x; p.y = e.y; } e.sign = p.t < 0 ? 1 + p.t / (TELL * g.mode.warn) : 0; }
                    while (p.t >= p.n * way.every && p.t >= 0) { if (p.t > way.length) { p.on = false; break; } if (full === FULL || !p.n || flying < full) { way.wave(p, put, aim); if (full < FULL) { flying = 0; for (const b of g.bullets) if (b.on) flying++; } } p.n++; }
                }
            }
        };
    }

    /* ---------- The way through ---------- */

    /* Every shot that has just been fired is looked at together with all that fly already: along the line where the ship is now, is there
       still a course for the orb, at less than half its speed? If the new ones would close the last one, those in its way are not fired. */
    const COLS = 36, WIDE = 5, ROWS = 64, TICK = .1, KEEP = 34, ORB = Squad.ORB, ROOM = 2.5; // KEEP: nothing starts nearer to the orb than this
    function watch(g, W) {
        const shut = new Uint8Array(COLS * ROWS), open = new Uint8Array(COLS * ROWS), {ship} = g;
        /* When does it cross the line, and where? */
        function mark(b) {
            const a = hypot(b.vx, b.vy) || 1, ay = b.accel * b.vy / a, dy = ship.y - b.y, reach = b.size + ORB + ROOM; if (b.vy < 4 && ay < 4) return;
            const when = d => { if (abs(ay) < 1) return d / b.vy; const q = b.vy * b.vy + 2 * ay * d; return q < 0 ? 1e9 : (sqrt(q) - b.vy) / ay; };
            const from = max(0, floor(when(dy - reach) / TICK)), to = min(ROWS - 1, Math.ceil(when(dy + reach) / TICK));
            for (let r = from; r <= to; r++) { const t = r * TICK, far = b.vx * t * (1 + b.accel * t / 2 / a), x = b.x + (b.turn ? far + b.vy * t * -b.turn * t / 2 : far); for (let c = max(0, Math.ceil((x - reach) / WIDE - .5)); c <= min(COLS - 1, floor((x + reach) / WIDE - .5)); c++) shut[r * COLS + c] = 1; }
        }
        function passes(fresh) {
            shut.fill(0); for (const b of g.bullets) if (b.on && !b.safe && (fresh || !b.fresh)) mark(b);
            open.fill(0); const c0 = max(0, min(COLS - 1, floor(ship.x / WIDE))); for (let c = max(0, c0 - 1); c <= min(COLS - 1, c0 + 1); c++) open[c] = 1;
            for (let r = 1; r < ROWS; r++) { let any = 0; for (let c = 2; c < COLS - 2; c++) { const i = r * COLS + c, j = i - COLS; if (!shut[i] && (open[j] || open[j - 1] || open[j + 1])) open[i] = any = 1; } if (!any) return false; }
            return true;
        }
        return () => {
            let fresh = 0; for (const b of g.bullets) if (b.fresh && !b.on) b.fresh = false; else if (b.fresh && !b.safe) { if (!b.kind && hypot(b.x - ship.x, b.y - ship.y) < KEEP) b.on = false; else fresh++; }
            if (!fresh || ship.dead > 0 || passes(true) || !passes(false)) return seen();
            let c = 0, dropped = 0; for (let k = 2; k < COLS - 2; k++) if (open[(ROWS - 1) * COLS + k] && (!open[(ROWS - 1) * COLS + c] || abs(k - ship.x / WIDE) < abs(c - ship.x / WIDE))) c = k;
            shut.fill(0); for (let r = ROWS - 1; r >= 0; r--) { shut[r * COLS + c] = 2; if (r) { const j = (r - 1) * COLS + c; if (!open[j]) c += open[j - 1] ? -1 : 1; } } // 2: the course that has to stay
            for (const b of g.bullets) if (b.on && b.fresh && !b.kind && crosses(b)) { b.on = false; dropped++; }
            return seen(dropped);
        };
        function seen(dropped = 0) { for (const b of g.bullets) b.fresh = false; return dropped; }
        function crosses(b) {
            const a = hypot(b.vx, b.vy) || 1, reach = b.size + ORB + ROOM + WIDE / 2;
            for (let r = 0; r < ROWS; r++) { const t = r * TICK, k = 1 + b.accel * t / 2 / a, y = b.y + b.vy * t * k; if (abs(y - ship.y) > reach + abs(b.vy) * TICK / 2) continue; const x = b.x + b.vx * t * k - b.vy * t * b.turn * t / 2; for (let c = max(0, floor((x - reach) / WIDE)); c <= min(COLS - 1, floor((x + reach) / WIDE)); c++) if (shut[r * COLS + c] === 2) return true; }
            return false;
        }
    }
    return {OWN, LULL, DULL, PATTERNS, sections, harden, patterns, watch};
});

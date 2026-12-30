/*
 * Rules of the shooter: flight paths, formations, dives, capture and rescue, bosses, items and scoring.
 * Pure logic: no DOM, no timers, no globals. The same seed and the same input always give the same game.
 * Everything that moves lives in fixed pools, so a step makes no garbage.
 * Stages come from shooter-stages.js, worlds and bosses from shooter-worlds.js and shooter-bosses.js. The rules of the
 * worlds after the end are in shooter-dream-rules.js and shooter-deep-rules.js, the power-ups and their mixtures in shooter-powers.js,
 * the stranger bullets in shooter-attacks.js, the fighters beside the ship in shooter-squad.js, Luna in shooter-luna.js,
 * how hard it is in shooter-balance.js, the way behind the last boss in shooter-x2.js.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-dream-rules.js'), require('./shooter-deep-rules.js'), require('./shooter-powers.js'), require('./shooter-attacks.js'), require('./shooter-squad.js'), require('./shooter-bonus.js'), require('./shooter-k4-rules.js'), require('./shooter-k1-rules.js'), require('./shooter-k2-rules.js'), require('./shooter-k5-rules.js'), require('./shooter-k3.js'), require('./shooter-long.js'), require('./shooter-luna.js'), require('./shooter-boss-places.js'), require('./shooter-balance.js'), require('./shooter-layers.js'), require('./shooter-lone.js'), require('./shooter-charge.js')); else root.ShooterCore = make(root.ShooterDreamRules, root.ShooterDeepRules, root.ShooterPowers, root.ShooterAttacks, root.ShooterSquad, root.ShooterBonus, root.ShooterK4Rules, root.ShooterK1Rules, root.ShooterK2Rules, root.ShooterK5Rules, root.ShooterK3, root.ShooterLong, root.ShooterLuna, root.ShooterBossPlaces, root.ShooterBalance, root.ShooterLayers, root.ShooterLone, root.ShooterCharge);
})(typeof self !== 'undefined' ? self : this, function (makeDream, makeDeep, Powers, Attacks, Squad, Bonus, K4, makeK1, K2, K5, K3, Long, Luna, Places, Balance, Layers, Lone, Charge) {
    'use strict';

    const W = 180, H = 270, STEP = 1 / 120, LEFT = 9, RIGHT = 171;
    const SHIP_Y = 246, HIGH = 156; // the line where every stage starts, and as far forward as the ship can fly
    const SHIP_SPEED = 120, SHOT_SPEED = 270, VOLLEYS = 3, WING = 14; // WING: distance between ships flying side by side
    const PITCH = 18, ROW = 16, TOP = 34, PI = Math.PI, DOWN = PI / 2;
    const CAPSULES = 2; // this many open the high road

    const DIFFICULTIES = {
        calm: {name: 'Calm', line: 'Five ships and slow shots. Time to look around.', lives: 5, speed: .7, fire: .6, dives: .75, divers: 2, hp: .8, boss: .8, score: .5, level: 0},
        drift: {name: 'Drift', line: 'The journey as it was meant.', lives: 3, speed: 1, fire: 1.3, dives: 1.35, divers: 4, hp: 1.15, boss: 1.15, score: 1, level: 1},
        fever: {name: 'Fever', line: 'Faster shots, more dives, half as many points again.', lives: 3, speed: 1.12, fire: 1.8, dives: 1.6, divers: 4, hp: 1.4, boss: 1.15, score: 1.5, level: 2},
        abyss: {name: 'Abyss', line: 'Two ships. Everything wants you gone. Double points.', lives: 2, speed: 1.25, fire: 2.4, dives: 2.1, divers: 5, hp: 1.7, boss: 1.2, score: 2, level: 3}
    };

    /* hp; points in formation (double while diving); half width and height of the body; seconds between shots in flight */
    const ROLES = {
        grunt: {hp: 1, points: 50, w: 6, h: 6, reload: 1.1}, wing: {hp: 1, points: 80, w: 6, h: 6, reload: .8}, heavy: {hp: 3, points: 200, w: 7, h: 7, reload: .7},
        captor: {hp: 2, points: 300, w: 8, h: 7, reload: 1}, courier: {hp: 1, points: 150, w: 7, h: 6, reload: 9}, splitter: {hp: 1, points: 80, w: 6, h: 6, reload: 1.2},
        mote: {hp: 1, points: 40, w: 4, h: 4, reload: 9}, dancer: {hp: 1, points: 100, w: 7, h: 7, reload: 1e9}, drifter: {hp: 1, points: 70, w: 6, h: 6, reload: 1.5},
        rock: {hp: 4, points: 60, w: 9, h: 8, reload: 1e9}, word: {hp: 1, points: 60, w: 7, h: 7, reload: 1e9} // a letter that a boss has said
    };
    const LETTERS = {g: 'grunt', w: 'wing', h: 'heavy', k: 'captor', c: 'courier', s: 'splitter'};
    /* So many seconds into a flight an item hangs high up; how often others fall is in shooter-balance.js.
       Where holding fire is the point, only those that do not shoot (GENTLE). */
    const ITEMS = Powers.KINDS, HANGING = [6, 19], GENTLE = ['halo', 'slow', 'tide'], HANG_Y = 172;
    const OFF = 0, WAIT = 1, PATH = 2, JOIN = 3, SLOT = 4, DIVE = 5, SNARE = 6, FALL = 7, BACK = 8; // BACK: a letter on its way home
    const PATIENCE = 50; // after so many seconds whoever dives out of a formation does not come back
    const SETTLE = 3.6, NONE = Object.freeze({}), NO_HANDS = Object.freeze({move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false, fuse: false}), HINTS_AT = [20, 40, 60]; // seconds without progress on a boss with a trick

    /* ---------- Flight paths: smooth curves cut into 2-pixel steps ---------- */

    const GRAIN = 2;
    function samplePath(points, mirror) {
        const xs = [], ys = [], at = i => points[Math.max(0, Math.min(points.length - 1, i))];
        let px = points[0][0], py = points[0][1], spare = 0;
        xs.push(px); ys.push(py);
        for (let i = 0; i + 1 < points.length; i++) {
            const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], cuts = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1])));
            for (let k = 1; k <= cuts; k++) {
                const t = k / cuts, spot = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
                const x = spot(0), y = spot(1);
                let left = Math.hypot(x - px, y - py);
                const ux = (x - px) / (left || 1), uy = (y - py) / (left || 1);
                while (spare + left >= GRAIN) { const go = GRAIN - spare; px += ux * go; py += uy * go; left -= go; spare = 0; xs.push(px); ys.push(py); }
                spare += left; px = x; py = y;
            }
        }
        // The way across the flight, for those who fly beside it. Taken over a longer stretch, so that nobody jerks in a bend.
        const last = xs.length - 1, sx = new Float32Array(xs.length), sy = new Float32Array(xs.length);
        for (let i = 0; i <= last; i++) {
            const a = Math.max(0, i - 6), b = Math.min(last, i + 6), dx = xs[b] - xs[a], dy = ys[b] - ys[a], d = Math.hypot(dx, dy) || 1;
            sx[i] = -dy / d * (mirror ? -1 : 1); sy[i] = dx / d;
        }
        return {x: Float32Array.from(xs, v => mirror ? W - v : v), y: Float32Array.from(ys), sx, sy, length: last * GRAIN};
    }
    function compilePaths(source) {
        const paths = {};
        for (const [name, points] of Object.entries(source)) { paths[name] = samplePath(points, false); paths['~' + name] = samplePath(points, true); }
        return paths;
    }

    const clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    const wrapX = x => x < 0 ? x + W : x >= W ? x - W : x;
    /* A group flies side by side, not nose to tail: one behind the other, eight pale foes light and darken every point of
       their path seven times a second. n: which one it is on its path. */
    const LANES = [0, 16, -16], laneOf = n => LANES[n % LANES.length];
    const FEW = 120, MANY = 600; // shots of the other side at once: in a short stage, and in a long one or where it is `fine`
    const turnTo = (from, to, most) => { let d = (to - from) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return from + clamp(d, -most, most); };

    function createGame({data, difficulty = 'drift', seed = 1, start = null, practice = false, half = false, part = 0, wings = [], capsules = 0, halo = false, loop = 0, captives = true, balance = 'new', journeys = false, rush = null, hull = '', calm = false}) {
        const {STAGES, WORLDS, BOSSES, ASIDE = [], PLACES = [], BEHIND = {}, BONUS = WORLDS} = data, paths = data.compiled || (data.compiled = compilePaths(data.PATHS));
        const base = DIFFICULTIES[difficulty], mode = {...base}, tune = Balance.pick(balance, mode.level), byId = data.byId || (data.byId = Object.fromEntries([...STAGES, ...ASIDE].map(s => [s.id, s])));
        let state = seed >>> 0;
        const random = () => { state = (state + 0x6D2B79F5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        const pool = (n, make) => Array.from({length: n}, make);

        const g = {
            calm, // whoever asked for less motion: bosses keep their shape and size
            W, H, mode, tune, might: 0, difficulty, practice, paths, random,
            time: 0, beat: 0, bpm: 120, scroll: 0, scrollSpeed: 14,
            state: 'ready', timer: 0, stage: null, whole: null, sections: [], world: null, // stage: the section that is on; whole: the stage it belongs to
            stageTime: 0, stagesCleared: 0, masks: 0, follows: false, loop, highRoad: false,
            score: 0, lives: mode.lives, nextLife: 60000, capsules, entry: null, // entry: what the ship had when this stage began, for whoever continues
            chain: 0, chainTime: 0, bestChain: 0, multiplier: 1,
            kills: 0, danced: 0, dancers: 0, bonus: 0, mirrored: false, mirrorLeft: 0, left: 0, hint: 0,
            checkpoint: null, unhurt: true, tuned: -9, waiting: false, closed: false, level: mode.level, // tuned: when somebody came through the glass; waiting: the next place is still being fetched; closed: it could not be
            out: false, outside: {w: 79, tall: 110, line: 14, glass: 0}, safety: false, outcome: '', rules: NONE, newRules: [],
            roof: HIGH,
            firedAt: -9, ship: {x: 90, y: SHIP_Y, home: false, tilt: 0, climb: 0, ships: 1, hue: 0, safe: 0, dead: 0, taken: 0, takenX: 0, takenY: 0, halo: false, cool: 0},
            enemies: pool(80, () => ({state: OFF, role: 'grunt', x: 0, y: 0, vx: 0, vy: 0, a: 0, t: 0, d: 0, path: null, lane: 0, ox: 0, oy: 0, speed: 0, hp: 1, hue: -1, col: 0, row: 0, fire: 0, hurt: 0, turn: 1, carry: false, cargo: '', snare: 0, home: false, dancer: false, n: 0, wall: 0, glyph: '', brew: 0, what: ''})),
            // loose: nobody fired it, it came from a power-up. p, its behaviour, and the rest: shooter-powers.js.
            shots: pool(128, () => ({on: false, x: 0, y: 0, vx: 0, vy: 0, hue: -1, life: 0, volley: 0, loose: false, p: Powers.PLAIN, left: 0, last: -1, side: 0, ink: 0, foe: null, part: false, think: 0, turned: false, weight: 1, hot: 0})), // hot: it hurts so many times as much
            // kind, n, u, v, safe, mate, from, order: for shots that still mean to do something (shooter-attacks.js, shooter-x2-attacks.js); fresh: the watch has not seen it yet; long: half the length of the line that hits
            bullets: pool(MANY, () => ({on: false, kind: '', safe: false, mate: null, n: 0, u: 0, v: 0, from: '', order: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, speed: 0, accel: 0, turn: 0, wobble: 0, size: 1, hue: -1, t: 0, held: 0, near: false, fresh: false, long: 0})),
            items: pool(8, () => ({on: false, kind: '', x: 0, y: 0, t: 0, high: false})),
            beams: pool(6, () => ({on: false, x: 0, dx: 0, y: 0, width: 0, t: 0, tell: 0, hold: 0})),
            wells: pool(6, () => ({on: false, x: 0, y: 0, x0: 0, pull: 0, sway: 0, rate: 0, t: 0, left: 0})),
            boss: {on: false, def: null, x: 90, y: -60, phase: 0, hp: 0, maxHp: 1, parts: [], attack: {id: '', state: 'rest', t: 0, p: 0, index: 0}, hurt: 0, entering: 0, dying: 0, t: 0, ease: 0, join: 0, offX: 0, offY: 0, held: false, loose: false, fresh: -1, ship: 90, lift: 0, last: null, wake: null, off: false, sign: 0, attacks: [], layer: null, turns: 0, tuned: false, warn: null, warned: 0, signs: null, doing: '', called: '', calls: 0, lead: 0, plan: Attacks.plan(), clock: 0},
            events: pool(64, () => ({type: '', x: 0, y: 0, role: '', hue: -1, value: 0})), eventCount: 0,
            grid: {cols: 8, rows: 0, joined: 0, offset: 0, t: 0}
        };
        const lone = hull === Lone.ID; g.hull = lone ? hull : ''; // which ship is flown: the player's own, or the one that flies alone (shooter-lone.js)
        if (lone) { g.kit = Lone.kit; g.crumb = Lone.CRUMB; g.base = Lone.MIGHT; tune.free = Infinity; }
        const ship = g.ship, boss = g.boss, out = {x: 0, y: 0};
        const launched = new Int16Array(64), shown = new Set();
        let volley = 0, lastKind = '', nextItem = 0, orders = 0, formationOrder = [], entries = [], entryTimer = 0, entryAt = 0, diveTimer = 0, slotFire = 0, bag = [], capacity = 0, squad = 0, hunt = false, litAt = -1, force = 0, sinceItem = 0, itemAt = 7, cargo = '';
        let shone = 0, owed = false, treat = 0, parade = 0, marchers = 0, marchIn = 0, march = ''; // shone: when something shiny came last


        function emit(type, x = 0, y = 0, value = 0, role = '', hue = -1) {
            if (g.eventCount >= g.events.length) return;
            const e = g.events[g.eventCount++];
            e.type = type; e.x = x; e.y = y; e.value = value; e.role = role; e.hue = hue;
            k3.heard(type, x, y, role); charge.heard(type);
        }
        const dream = makeDream(g, {W, H, SHIP_Y, PITCH, ROW, TOP, random, emit, bring});
        const deep = makeDeep(g, {W, emit, knock, sizes: ROLES}); g.twinOf = deep.twinOf;
        const k3 = K3.play(g, {W, H, SHIP_Y, WING, STEP, emit, gain, link, knock, shoot, random, sizes: ROLES, STATES: {OFF, PATH, JOIN, SLOT, DIVE, SNARE, FALL, BACK}, struck: () => struck(), touches: (x, y, rx, ry, r) => touches(x, y, rx, ry, r)}); // three worlds with files of their own
        const powers = Powers.create(g, {W, H, WING, SHOT_SPEED, SHIP_Y, OFF, BACK, emit, gain, hurt, back});
        const attacks = Attacks.create(g, {W, SHIP_Y, STEP, random, shoot, aim: (x, y) => aim(x, y), nearX: x => nearX(x), emit, gain, link}); g.level = mode.level;
        const places = Places.create(g);
        const k1 = makeK1(g, {W, H, OFF, BACK, PATH, SLOT, SHOT_SPEED, random, emit, knock, sizes: ROLES, piece: powers.piece});
        const flank = Squad.create(g, {W, WING, SHOT_SPEED, LEFT, RIGHT, powers, emit, gain, link, drop(x, y) { if (!g.out && boss.last?.kind !== 'power') dropItem(x, y); }});
        const fair = Bonus.create(g, {ship, emit, flank, spawn, follow, OFF, OWN: Squad.OWN});
        const k4 = K4.create(g, {W, H, SHIP_Y, OFF, emit, gain, link, unlink, shoot, spawn, kill, hurt, powers, struck, sizes: ROLES});
        const hell = Long.patterns(g, {W, random, shoot, aim: (x, y) => aim(x, y), emit, OFF, SLOT}), watch = Long.watch(g, W); // what is played, and the way through it
        /* Hold and let go: what the ship and everybody beside it send out then (shooter-charge.js). */
        const charge = Charge.create(g, {W, H, WING, OFF, BACK, emit, hurt, back, hitBoss, restrained: () => restrained(), freeze: powers.freeze, foeIn: () => g.enemies.some(e => e.state !== OFF && e.state !== BACK), worthOf: () => Lone.force(g), wing: i => i < 0 ? ship.x : ship.x + ((i < ship.ships >> 1 ? i : i + 1) - (ship.ships >> 1)) * WING});
        let hooks = NONE; const owns = {}; // what the world of this stage brings along itself (OWN in shooter-k2-rules.js); `hooks` has only the hooks it needs
        const luna = Luna.create(g, {seed, first: STAGES[0].id, powers, emit, gain, catches});
        const free = list => { for (let i = 0; i < list.length; i++) if (!list[i].on) return list[i]; return null; };

        /* ---------- Scoring ---------- */

        function gain(points) {
            const won = Math.round(points * mode.score / 10) * 10;
            g.score += won;
            if (g.score >= g.nextLife) { g.nextLife += 200000; g.lives++; emit('extraLife', ship.x, ship.y); }
            return won;
        }
        function link() {
            g.chain++; g.chainTime = 2.6 + g.patience; flank.linked();
            if (g.chain > g.bestChain) g.bestChain = g.chain;
            const now = 1 + Math.min(7, Math.floor(g.chain / 8));
            if (now > g.multiplier) emit('combo', ship.x, ship.y - 12, now);
            g.multiplier = now;
        }
        function unlink() { g.chain = 0; g.multiplier = 1; }

        /* ---------- Stages ---------- */

        /* `part`: the section to start with. `half`: a boss with a checkpoint starts there. */
        function begin(id, half = false, part = 0) {
            g.whole = byId[id]; g.sections = Long.sections(g.whole); if (half) part = g.sections.length - 1;
            const stage = g.sections[part], air = stage.sky || stage.world, world = WORLDS.find(w => w.id === air) || PLACES.find(w => w.id === air) || BONUS.find(w => w.id === air) || WORLDS[0], rules = stage.rules || NONE;
            if (g.world !== world) g.beat = 0;
            g.stage = stage; g.world = world; g.bpm = world.bpm;
            g.newRules = Object.keys(rules).filter(r => rules[r] && r !== 'march' && !shown.has(r)); g.newRules.forEach(r => shown.add(r));
            g.state = 'ready'; g.timer = 2.4 + Math.min(3.4, g.newRules.length * 1.8); g.danced = 0; g.dancers = 0; g.bonus = 0;
            for (const list of [g.shots, g.bullets, g.items, g.beams, g.wells]) for (const thing of list) thing.on = false;
            for (const e of g.enemies) e.state = OFF;
            held = repay = turnOf = 0; force = 0; shone = g.time; marchers = 0; owed = false; luna.begin(stage); boss.on = false; charge.clear(); flank.clear(); flank.settle(); cargo = captives && Squad.CARGO[id] || ''; g.roof = HIGH; ship.home = true; unturn();
            g.unhurt = !part; g.checkpoint = null; g.masks = 0; g.follows = false; /* follows: this stage goes on with the fight of the one before */ for (const s of g.sections) if (s.kind === 'dance') for (const w of s.waves) g.dancers += w.n;
            g.rules = null; open(stage, rules, half);
            g.entry = {start: id, hull: g.hull, loop: g.loop, capsules: g.capsules, halo: ship.halo, wings: g.wings.slice(0, ship.ships - 1).map(kind => kind || Squad.OWN)};
            emit('stage', 90, 120, 0, stage.id);
        }
        /* One section. What its rules have set up stays as it is while the rules stay. */
        function open(stage, rules, half) {
            const same = g.rules === rules && g.stage.kind !== 'mini';
            g.stage = stage; g.rules = rules; g.stageTime = 0; g.scrollSpeed = stage.speed || (stage.kind === 'boss' ? 26 : 16); nextItem = 0;
            g.depth = stage.fine ? 0 : Math.max(0, WORLDS.indexOf(g.world)) / Math.max(1, WORLDS.length - 1); /* behind the glass every difficulty is as it is */ Long.harden(mode, base, g.depth, stage.within); hell.begin();
            entries = []; formationOrder = []; g.left = 0; squad = 0; hunt = false; launched.fill(0);
            if (!same) settle(rules);
            if (stage.kind === 'formation') lineUp(stage);
            fair.begin(stage);
            itemAt = 7; if (stage.boss) arrive(BOSSES[stage.boss] || BEHIND[stage.boss], half);
        }
        function settle(rules) {
            for (const w of g.wells) w.on = false;
            (rules.wells || []).forEach((w, i) => { const well = g.wells[i]; well.on = true; well.x = well.x0 = w.x; well.y = w.y; well.pull = w.pull; well.sway = w.sway || 0; well.rate = w.rate || 0; well.t = 0; well.left = Infinity; });
            dream.begin(); deep.begin(); attacks.begin(); places.begin(); k1.begin(); k4.begin(); k3.begin(); const maker = K2.OWN[g.world.id] || K5.OWN[g.world.id]; hooks = g.own = maker ? owns[g.world.id] ||= maker(g, {emit, random, shoot, spawn, startDive, hurt, struck, gain, link, unlink, aim, launch: attacks.launch, throwShot: (x, y, angle, hue) => powers.piece(x, y, angle, SHOT_SPEED * .85, Powers.PLAIN, hue, volley)}) : NONE; hooks.begin?.(); g.hint = 0; g.out = g.safety = false; g.outcome = ''; // out: the ship has left the picture; outside: the room it has there
        }
        /* On to the next section, in flight. */
        function turn() {
            const next = g.sections[g.stage.at + 1];
            if (next.save) { g.checkpoint = {id: g.whole.id, part: next.at, score: g.score, danced: g.danced}; emit('save', ship.x, ship.y, next.at); }
            open(next, next.rules || NONE, false); g.stageTime = -Long.LULL; entryTimer = Long.LULL; emit('section', 90, 120, next.at, next.kind);
        }

        const hueFor = (rule, col, row, cols) => rule === 'rows' ? row % 2 : rule === 'columns' ? (col >> 1) % 2 : rule === 'halves' ? (col < cols / 2 ? 0 : 1) : rule === 'rings' ? (Math.abs(col - (cols - 1) / 2) + row >> 1) % 2 : -1;

        /* Fills the empty places of the formation. The second squadron mirrors the first one's flight. */
        function lineUp(stage) {
            const grid = g.grid, cells = [];
            grid.cols = stage.grid[0].length; grid.rows = stage.grid.length;
            if (!squad) { grid.joined = 0; grid.offset = 0; grid.t = 0; }
            entries = []; launched.fill(0);
            stage.grid.forEach((row, y) => [...row].forEach((letter, x) => {
                if (letter === '.') return;
                const role = LETTERS[letter];
                for (const e of g.enemies) if (e.state !== OFF && e.home && e.col === x && e.row === y) return;
                if (squad && role === 'courier') return;
                cells.push({role, col: x, row: y, hue: role === 'captor' || role === 'courier' ? -1 : hueFor(stage.inks, x, y, grid.cols)});
            }));
            // The first group takes the middle of the upper rows, as the leaders arrive first.
            const middle = (grid.cols - 1) / 2;
            formationOrder = cells.sort((a, b) => a.row + Math.abs(a.col - middle) * .45 - b.row - Math.abs(b.col - middle) * .45);
            let taken = 0;
            const wanted = stage.entries.reduce((sum, e) => sum + e.n, 0);
            stage.entries.forEach((entry, i) => {
                const last = i === stage.entries.length - 1, n = last ? cells.length - taken : Math.round(entry.n * cells.length / wanted);
                entries.push({names: [].concat(entry.path).map(n => squad % 2 ? n[0] === '~' ? n.slice(1) : '~' + n : n), gap: entry.gap, wait: entry.wait, from: taken, to: taken += n});
            });
            entryAt = 0; entryTimer = 0; diveTimer = .5; slotFire = 2; g.left += cells.length; capacity = cells.length;
        }

        function spawn(role, hue) {
            for (let i = 0; i < g.enemies.length; i++) {
                const e = g.enemies[i];
                if (e.state !== OFF) continue;
                const r = ROLES[role];
                e.role = role; e.size = 1; e.hp = r.hp > 1 ? Math.max(1, Math.round(r.hp * (role === 'rock' ? 1 : mode.hp))) : tune.tough && role !== 'mote' && r.reload < 1e8 && random() < tune.tough * g.might ? 2 : 1; e.hue = hue; e.hurt = 0; e.t = 0; e.d = 0; e.ox = e.oy = 0; e.carry = false; e.cargo = ''; if (role === 'captor') { e.cargo = cargo; cargo = ''; } e.snare = 0; e.home = false; e.vx = e.vy = 0; e.a = DOWN;
                e.dancer = role === 'dancer'; e.fire = r.reload * (.6 + random()); e.n = i; e.wall = 0; e.brew = e.sign = 0; e.what = ''; dream.born(e);
                return e;
            }
            return null;
        }

        /* What was swallowed comes back: as one more dancer, or as a creature that hunts. */
        function bring(x) {
            const dance = g.stage.kind === 'dance', e = spawn(dance ? 'dancer' : 'mote', -1);
            if (!e) return;
            emit('hatch', x, 6);
            if (dance) { g.dancers++; follow(e, x < 90 ? 'drop' : '~drop', 118); return; }
            e.state = DIVE; e.x = x; e.y = -6; e.t = 1; e.a = DOWN; e.speed = 74 * (.8 + .2 * mode.speed); e.turn = 1;
        }
        function follow(e, name, speed, lane = 0) { e.state = PATH; e.path = paths[name]; e.speed = speed; e.lane = lane; e.d = 0; e.x = e.path.x[0] + e.path.sx[0] * lane; e.y = e.path.y[0] + e.path.sy[0] * lane; if (g.fair.on) e.size = Bonus.sizeAt(e.x, e.y); if (e.wall) dream.turnPath(e); }

        const crowd = () => { let n = 0; for (const e of g.enemies) if (e.state !== OFF && e.what !== 'parade') n++; return n; };
        const waiting = () => { let n = 0; for (const e of g.enemies) if (e.state === SLOT) n++; return n; };
        /* No more than nine of a formation on their way in at once: a sky full of flying bodies crosses itself and flickers. Whoever is next waits. */
        const thronged = () => { let n = 0; for (const e of g.enemies) if (e.state === PATH) n++; return n >= 9; };
        function launchFormation(dt) {
            if (entryAt >= entries.length || thronged()) return;
            entryTimer -= dt;
            while (entryTimer <= 0 && entryAt < entries.length) {
                const entry = entries[entryAt], n = launched[entryAt];
                if (entry.from + n >= entry.to) { entryAt++; entryTimer += entry.wait; continue; }
                const cell = formationOrder[entry.from + n], e = spawn(cell.role, cell.hue);
                launched[entryAt]++;
                if (e) { e.home = true; e.col = cell.col; e.row = cell.row; follow(e, entry.names[n % entry.names.length], 165, laneOf(Math.floor(n / entry.names.length) + n % entry.names.length)); }
                entryTimer += entry.names.length > 1 && n % entry.names.length === 0 ? 0 : Math.max(.2, entry.gap * [1, 1, 1.35, 1.75][mode.level]) * (waiting() > 9 ? 1.7 : 1); // two rows that cross flicker if the sky is too full; so whoever comes through a formation that nobody shoots at keeps more distance still
            }
        }

        function launchWaves() {
            const {waves, rules, kind} = g.stage;
            for (let i = 0; i < waves.length; i++) {
                const w = waves[i];
                while (launched[i] < w.n && g.stageTime >= w.at + launched[i] * w.gap) {
                    const n = launched[i]++, dance = kind === 'dance' || kind === 'bonus';
                    const hue = w.hue ?? (g.stage.inks && dance ? (w.path[0] === '~' ? 1 : g.stage.waves[i + 1]?.at === w.at || g.stage.waves[i - 1]?.at === w.at ? 0 : n % 2) : -1);
                    const e = spawn(w.role, w.role === 'courier' ? -1 : hue);
                    if (!e) continue;
                    if (w.role === 'rock') { e.state = FALL; e.x = w.xs[n % w.xs.length]; e.y = -12; e.vy = g.stage.speed * .75; }
                    else { if (rules?.room) e.wall = dance || g.wall !== 2 ? g.wall : 0; follow(e, w.fan ? w.fan[n % w.fan.length] : w.path, dance ? (rules?.trains || rules?.lamp)?.pace || 118 : w.role === 'heavy' ? 62 : 88, dance || w.fan ? 0 : laneOf(n + (w.path[0] === '~' ? 1 : 0))); }
                }
            }
        }
        const allOut = () => { let n = 0; for (let i = 0; i < entries.length; i++) n += launched[i]; return n >= capacity; };
        const wavesDone = () => { for (let i = 0; i < g.stage.waves.length; i++) if (launched[i] < g.stage.waves[i].n) return false; return true; };

        /* ---------- Enemies ---------- */

        const round = () => !!(g.rules.wrap || g.stage.tile); // the formation goes round and round
        function slotX(col) {
            const grid = g.grid;
            if (g.stage.tile) return (((col * PITCH + 9 + grid.offset) % W) + W) % W;
            const breath = 1 + .11 * Math.sin(grid.t * 1.5) * grid.joined, sway = 7 * Math.sin(grid.t * .7);
            return 90 + (col - (grid.cols - 1) / 2) * PITCH * breath + sway;
        }
        const slotY = row => TOP + row * ROW + (g.rules.march ? Math.max(0, 1 - (g.beat % 1) * 3) * 2 : 0);

        function shoot(x, y, angle, speed, opts = NONE) {
            let b = null; for (let i = 0, n = g.stage.fine || g.sections.length > 1 ? MANY : FEW; i < n; i++) if (!g.bullets[i].on) { b = g.bullets[i]; break; }
            if (!b) return null;
            b.kind = ''; b.safe = false; b.mate = null; b.n = b.u = b.v = 0; b.from = opts.from || (boss.on ? boss.attack.id : ''); b.order = ++orders; b.on = true; b.x = x; b.y = y; b.a = angle; b.speed = speed * mode.speed * (1 + g.loop * .06); b.accel = opts.accel || 0; b.turn = opts.turn || 0; b.wobble = opts.wobble || 0; b.size = opts.size || 1; b.hue = opts.hue ?? -1; b.t = 0; b.held = 0; b.near = false; b.fresh = true; b.long = opts.long || 0;
            b.vx = Math.cos(angle) * b.speed; b.vy = Math.sin(angle) * b.speed;
            return b;
        }
        /* Of two ships everyone means the nearer one. */
        const nearX = () => ship.x; // whoever aims, aims at the ship itself, never at its reflection
        const aim = (x, y) => Math.atan2(ship.y - y, nearX(x) - x);
        /* Whether a shot from here would join a crowd, now or a little later: many bright bullets in one place flicker on every point they pass,
           and nobody can read them. A foe holds its fire then, and another one that has room sends the shot a little later; bosses keep their own patterns. */
        const CROWD = 14, NEAR_X = 36, NEAR_Y = 27, LATER = [0, .5, 1], REPAY = .1;
        let held = 0, repay = 0, turnOf = 0; // shots held back, the time to the next try, and whose turn it is
        function crowded(x, y, angle, speed) {
            const vx = Math.cos(angle) * speed * mode.speed, vy = Math.sin(angle) * speed * mode.speed;
            for (const t of LATER) {
                let n = 0;
                for (const b of g.bullets) if (b.on && Math.abs(b.x + b.vx * t - x - vx * t) <= NEAR_X && Math.abs(b.y + b.vy * t - y - vy * t) <= NEAR_Y && ++n >= CROWD) return true;
                for (const e of g.enemies) if ((e.state === PATH || e.state === DIVE) && Math.abs(e.x - x - vx * t) <= NEAR_X && Math.abs(e.y - y - vy * t) <= NEAR_Y && ++n >= CROWD) return true; // foes in flight flicker too
            }
            return false;
        }
        function enemyShot(e) {
            if (e.y > 185 || e.y > ship.y - 40 || e.y < 6 || ship.dead > 0) return -1; // never from point-blank
            if (hooks.mute?.(e)) return -1;
            if (attacks.count('') > 72 || attacks.wants(e)) return -1; // the air is full enough
            if (g.rules.room) {
                if (g.wall === 2 && e.state === SLOT) { shoot(e.x, e.y - 5, -DOWN + (random() - .5) * 1.1, 96); return 1; } // up, and down again
                const to = clamp(dream.aim(e.x, e.y, 80), DOWN - .95, DOWN + .95);
                if (crowded(e.x, e.y + 5, to, 80)) return 0;
                shoot(e.x, e.y + 5, to, 80);
                return 1;
            }
            const wide = .55 + .5 * height(), a = clamp(aim(e.x, e.y), DOWN - wide, DOWN + wide); // close by they turn further, or the upper corners would be out of reach
            if (crowded(e.x, e.y + 5, a, 82)) return 0;
            shoot(e.x, e.y + 5, a, 82);
            if (e.role === 'heavy' && mode.level > 0) { shoot(e.x, e.y + 5, a - .28, 78); shoot(e.x, e.y + 5, a + .28, 78); return 3; }
            return 1;
        }
        const foeFires = e => { if (enemyShot(e) === 0) held += e.role === 'heavy' && mode.level > 0 && !g.rules.room ? 3 : 1; };
        /* What was held back comes from whoever has room, one foe at a time, and in worlds with a beat on the half beat. */
        function payBack(dt) {
            repay -= dt;
            if (held <= 0 || repay > 0 || g.reversed || g.rules.march && !halfBeat) return;
            repay = REPAY;
            for (let i = 0; i < g.enemies.length; i++) {
                const e = g.enemies[(turnOf + i) % g.enemies.length];
                if (e.dancer || e.carry || ROLES[e.role].reload > 5 || !(e.state === SLOT || e.state === DIVE || e.state === PATH && (!e.home || mode.level > 1))) continue;
                const sent = enemyShot(e); if (sent > 0) { held = Math.max(0, held - sent); turnOf = (turnOf + i + 1) % g.enemies.length; return; }
            }
        }
        const press = () => tune.worldOf(g.world.id) * (1 + tune.foes * g.might); // how hard a formation goes at this ship
        let halfBeat = false; // true on the step that crosses a half beat
        function reload(e, dt, rate) {
            e.fire -= dt * rate * mode.fire * (g.stage.fire || 1) * (1 + (press() - 1) * .5);
            if (e.fire <= 0 && (!g.rules.march || halfBeat)) { e.fire = ROLES[e.role].reload * (.8 + random() * .5); foeFires(e); }
        }

        function startDive(e) {
            e.state = DIVE; e.t = 0; e.a = -DOWN; e.turn = e.x < 90 ? 1 : -1; e.speed = (e.role === 'wing' ? 118 : e.role === 'heavy' ? 92 : 104) * (.85 + .15 * mode.speed);
            e.fire = .5 + random() * .4;
        }
        const snaring = () => { for (const e of g.enemies) if (e.state !== OFF && (e.state === SNARE || e.carry)) return true; return false; };

        function command(dt) {
            const grid = g.grid;
            grid.t += dt; if (g.stage.tile) grid.offset += g.stage.tile * dt;
            const all = entryAt >= entries.length;
            if (all && g.left <= 7 && squad + 1 < (g.stage.squads || 2)) { squad++; lineUp(g.stage); emit('squad', 90, 40, squad); return; }
            if (all && grid.joined < 1) grid.joined = Math.min(1, grid.joined + dt * .5);
            if (!all && entryAt < entries.length - 1) return;
            if (ship.dead > 0 || ship.taken > 0) return;
            let waiting = 0, away = 0;
            for (const e of g.enemies) { if (e.state === SLOT) waiting++; else if (e.state === DIVE || e.state === SNARE) away++; }
            const few = g.left <= 6 ? 1.8 : g.left <= 12 ? 1.3 : 1;
            diveTimer -= dt * mode.dives * (g.stage.dives || 1) * few * press();
            if (diveTimer <= 0 && waiting && !(g.k3?.p < 1 || g.k3?.warn > 0 && g.k3.warn < 1.2) && away < mode.divers + (few > 1 ? 1 : 0)) {
                diveTimer = 1.5 + random() * .9;
                let pick = Math.floor(random() * waiting), chosen = null;
                for (const e of g.enemies) if (e.state === SLOT && pick-- === 0) { chosen = e; break; }
                // A captor goes hunting when there is a ship in reserve to take.
                if (g.lives > 1 && g.grid.t < PATIENCE * (squad + 1) && !snaring() && ship.safe <= 0 && (hunt = !hunt)) for (const e of g.enemies) if (e.state === SLOT && e.role === 'captor' && !e.cargo) { chosen = e; e.snare = .001; break; }
                if (chosen.snare > 0) { chosen.state = SNARE; chosen.t = 0; chosen.ox = clamp(ship.x + (random() - .5) * 30, 20, 160); emit('beam', chosen.x, chosen.y, 0, 'captor'); }
                else {
                    startDive(chosen);
                    if (random() < mode.team) { // its opposite number comes from the other side
                        let other = null; for (const e of g.enemies) if (e.state === SLOT && e.role !== 'captor' && Math.abs(180 - e.x - chosen.x) < 24 && e !== chosen) { other = e; break; }
                        if (other) { startDive(other); other.turn = -chosen.turn; }
                    }
                    if (chosen.role === 'heavy') { // two escorts follow their leader
                        let escorts = 2;
                        for (const e of g.enemies) if (escorts && e.state === SLOT && Math.abs(e.x - chosen.x) < 30 && (e.role === 'wing' || e.role === 'grunt')) { startDive(e); e.turn = chosen.turn; escorts--; }
                    }
                }
            }
            slotFire -= dt * mode.fire * (g.stage.fire || 1) * press();
            if (slotFire <= 0 && waiting && (!g.rules.march || halfBeat)) {
                slotFire = 1.9 + random();
                let pick = Math.floor(random() * waiting);
                for (const e of g.enemies) if (e.state === SLOT && pick-- === 0) { foeFires(e); if (random() < mode.team) for (const o of g.enemies) if (o !== e && o.state === SLOT && Math.abs(o.x - e.x) > 40) { foeFires(o); break; } break; }
            }
        }

        function moveEnemy(e, dt) {
            if (g.reversed && !dream.lasting(e)) { dream.retrace(e, dt); return; }
            const x0 = e.x, y0 = e.y;
            e.t += dt;
            if (e.hurt > 0) e.hurt -= dt;
            if (e.brew > 0) attacks.brewing(e, dt);
            if (e.state === PATH) {
                e.d += e.speed * dt * (.4 + .6 * e.size); // slow while it is far away
                const p = e.path;
                if (e.d >= p.length) {
                    if (e.home) e.state = JOIN;
                    else if (e.cargo && fair.again(e)) return;
                    else { e.state = OFF; if (!e.dancer) unlinkOne(); return; }
                } else {
                    const at = e.d / GRAIN, i = Math.floor(at), k = at - i, near = Math.max(0, 1 - e.d / 110);
                    e.x = p.x[i] + (p.x[Math.min(p.x.length - 1, i + 1)] - p.x[i]) * k + p.sx[i] * e.lane + e.ox * near;
                    e.y = p.y[i] + (p.y[Math.min(p.y.length - 1, i + 1)] - p.y[i]) * k + p.sy[i] * e.lane + e.oy * near;
                    if (g.fair.on) e.size = Bonus.sizeAt(e.x, e.y);
                    if (e.wall) dream.turnPath(e);
                    if (!e.dancer && !e.home) reload(e, dt, 1);
                    else if (e.home && mode.level > 1) reload(e, dt, .35);
                }
            } else if (e.state === JOIN) {
                const spot = g.rules.room ? dream.place(e) : null, tx = spot ? spot.x : slotX(e.col), ty = spot ? spot.y : slotY(e.row);
                let dx = tx - e.x; const dy = ty - e.y;
                if (round() && Math.abs(dx) > W / 2) dx -= Math.sign(dx) * W;
                const d = Math.hypot(dx, dy), go = 150 * dt;
                if (d <= go + 1) { e.state = SLOT; e.x = tx; e.y = ty; }
                else { e.x += dx / d * go; e.y += dy / d * go; }
            } else if (e.state === SLOT) {
                if (g.rules.room) { const spot = dream.place(e); e.x = spot.x; e.y = spot.y; } else { e.x = slotX(e.col); e.y = slotY(e.row); }
            }
            else if (e.state === DIVE) {
                if (e.t < .75) e.a += e.turn * dt * 4.6;
                else {
                    const tx = nearX(e.x) + Math.sin(e.t * 2.4 + e.n) * (e.role === 'wing' ? 34 : 16);
                    const wanted = e.y > Math.min(186, ship.y - 34) ? DOWN : Math.atan2(ship.y + 14 - e.y, tx - e.x);
                    e.a = turnTo(e.a, wanted, dt * (e.role === 'wing' ? 2.6 : 1.9));
                }
                e.x += Math.cos(e.a) * e.speed * dt; e.y += Math.sin(e.a) * e.speed * dt;
                if (!g.rules.wrap) e.x = clamp(e.x, 6, W - 6);
                reload(e, dt, 1);
                if (e.y > H + 12) {
                    if (e.home && g.grid.t > PATIENCE * (squad + 1) && !e.carry) { e.state = OFF; g.left--; return; }
                    if (e.home) { e.state = JOIN; e.y = -12; e.x = slotX(e.col); } else { e.state = OFF; return; }
                }
            } else if (e.state === SNARE) {
                const ty = 142;
                if (e.y < ty && !e.carry && e.snare < .01) { const dx = e.ox - e.x, dy = ty - e.y, d = Math.hypot(dx, dy), go = 95 * dt; if (d <= go) { e.y = ty; e.snare = .01; } else { e.x += dx / d * go; e.y += dy / d * go; } }
                else if (e.snare < 3.4 && !e.carry) {
                    e.snare += dt;
                    const reach = clamp((e.snare - .5) / .6, 0, 1) * clamp((3.4 - e.snare) / .3, 0, 1);
                    if (reach >= 1 && Math.abs(ship.x - e.x) < 13 && ship.safe <= 0 && ship.dead <= 0 && ship.taken <= 0 && g.lives > 1) {
                        // One ship goes; the reserve fills its place. Winning it back adds it alongside.
                        g.lives--; ship.taken = 1.3; ship.takenX = ship.x; ship.takenY = ship.y; e.carry = true; unlink();
                        emit('capture', ship.x, ship.y);
                    }
                } else if (ship.taken <= 0) e.state = JOIN;
            } else if (e.state === FALL) {
                e.y += e.vy * dt;
                if (e.role === 'word') e.x = e.ox + 5 * Math.sin(e.t * 1.7 + e.n);
                if (e.y > H + 14) { e.state = OFF; return; }
            } else if (e.state === BACK) {
                const dx = boss.x - e.x, dy = boss.y + 6 - e.y, d = Math.hypot(dx, dy), go = 210 * dt;
                if (!boss.on || boss.dying > 0) { e.state = OFF; return; }
                if (d <= go + 4) { if (boss.def.turns && (boss.entering > 0 || boss.ease > 0)) return; /* it waits until the boss is back */ e.state = OFF; boss.def.fed?.(api, e); return; }
                e.x += dx / d * go; e.y += dy / d * go;
            }
            if (round() && e.state !== PATH) e.x = wrapX(e.x);
            e.vx = (e.x - x0) / dt; e.vy = (e.y - y0) / dt;
            if (Math.abs(e.vx) > 900) e.vx = 0;
        }
        function unlinkOne() { /* an enemy that gets away costs nothing but the chain's rhythm */ }

        /* Is holding fire the point? In one fight only from some phase on. */
        const restrained = () => boss.on && (typeof boss.def.restraint === 'function' ? boss.def.restraint(boss) : !!boss.def.restraint);
        function put(kind, x, y, high = false) {
            const item = free(g.items);
            if (item) { item.on = true; item.kind = kind; item.x = clamp(x, 12, W - 12); item.y = y; item.t = 0; item.high = high; shone = g.time; }
        }
        /* Every kind once before any comes again, and never the same twice in a row. */
        function nextKind() {
            if (luna.due()) return 'luna';
            if (restrained()) { const list = GENTLE.filter(k => k !== lastKind); return lastKind = list[Math.floor(random() * list.length)]; }
            if (!bag.length || bag.length === 1 && bag[0] === lastKind) { bag = ITEMS.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
            if (bag[bag.length - 1] === lastKind) bag.unshift(bag.pop());
            return lastKind = bag.pop() || nextKind();
        }
        const dropItem = (x, y) => put(nextKind(), x, y), dropCapsule = (x, y) => put('capsule', x, y);
        /* Never long without something shiny: a parade that hurts nobody and pays if all of it is caught, a power-up far forward, a courier. */
        function dangle(dt) {
            if (marchers && (marchIn -= dt) <= 0) { const e = spawn('dancer', -1); marchers--; const full = crowd() > 4; marchIn = full ? .45 : .24; if (e) { e.what = 'parade'; follow(e, march, 104, full ? laneOf(marchers) : 0); } }
            if (g.time - shone < Long.DULL || g.stage.kind === 'dance' || g.stage.kind === 'bonus' || g.stage.boss || ship.dead > 0) return;
            shone = g.time;
            switch (treat++ % 3) {
                case 0: { const names = ['ribbon', 'petals', 'spiral', 'eight', 'rose', 'knot']; march = random() < .5 ? '~' : ''; const name = names[Math.floor(random() * names.length)]; march += crowd() > 4 ? 'hem' : name; /* round and round in front of a full sky, it would flicker, so it goes along below */ marchers = parade = 6; marchIn = 0; emit('parade', 90, 20); break; }
                case 1: put(nextKind(), 30 + random() * 120, -10, true); break;
                default: { const e = spawn('courier', -1); if (e) follow(e, random() < .5 ? 'cross' : '~cross', 88); }
            }
        }
        /* Items that nobody has to be shot for. */
        function offer() {
            const {kind} = g.stage;
            if (powers.resting()) return;
            if (kind === 'scroll' && nextItem < tune.hanging && g.stageTime >= HANGING[nextItem]) { nextItem++; put(nextKind(), 30 + random() * 120, -10, true); }
            if (!g.stage.boss || !boss.on || boss.dying > 0 || boss.t < itemAt) return;
            itemAt = Math.max(boss.t, itemAt) + tune.bossItems;
            if (!g.out && boss.last?.kind !== 'power') dropItem(24 + random() * 132, -8);
        }

        /* How far forward the ship is, 0 to 1. Everything it hits from up there is worth more. */
        const height = () => clamp((SHIP_Y - ship.y) / (SHIP_Y - HIGH), 0, 1);

        function kill(e, how = 'kill') {
            const r = ROLES[e.role], flying = e.state === DIVE || e.state === SNARE;
            link(); hooks.killed?.(e);
            const won = gain(r.points * (flying ? 2 : 1) * g.multiplier * (1 + height()));
            emit(how, e.x, e.y, won, e.role, e.hue);
            if (e.home) g.left--;
            if (e.dancer) { g.danced++; if (e.what === 'parade' && --parade === 0) { gain(3000); emit('paraded', e.x, e.y, 3000); put(nextKind(), e.x, e.y); } }
            e.state = OFF;
            if (e.carry || e.cargo) flank.free(e.cargo || Squad.OWN, e.x, e.y - 12);
            if (e.role === 'rock') attacks.remains(e, null);
            if (e.role === 'courier') dropCapsule(e.x, e.y);
            else if (!e.dancer && e.role !== 'rock') {
                g.kills++;
                if (tune.last && g.might >= tune.layer && g.stage.kind !== 'boss' && g.kills % tune.last === 0) foeFires(e); // its last shot
                if ((++sinceItem >= tune.kills || owed) && !powers.resting()) { owed = g.time - shone < 1.6; if (!owed) { sinceItem = 0; dropItem(e.x, e.y); } } // one shiny thing after the other
            }
            if (e.role === 'splitter') for (let side = -1; side <= 1; side += 2) {
                const m = spawn('mote', e.hue);
                if (!m) break;
                m.state = DIVE; m.x = e.x + side * 5; m.y = e.y; m.t = 1; m.a = DOWN + side * .9; m.speed = 80; m.turn = side;
                if (side > 0) attacks.remains(e, m);
            }
        }

        /* The balloon hits as hard as two shots, and a shell is no help. */
        function knock(e, damage) { e.hp -= damage; e.hurt = .3; if (e.hp <= 0) kill(e); else g.chainTime = Math.max(g.chainTime, 1.4); }

        /* ---------- Bosses ---------- */

        const api = {
            shoot(dx, dy, angle, speed, opts) { return shoot(boss.x + dx, boss.y + dy, angle, speed, opts); },
            launch(kind, dx, dy, angle, more) { attacks.launch(kind, boss.x + dx, boss.y + dy, angle, more); },
            aim(dx, dy) { return aim(boss.x + dx, boss.y + dy); },
            every(t, dt, period, offset = 0) { const now = t - offset; return now >= 0 && Math.floor(now / period) !== Math.floor((now - dt) / period); },
            random,
            spawn(role, dx, dy, name) {
                const e = spawn(role, -1);
                if (!e) return;
                const x = boss.x + dx, y = boss.y + dy;
                if (paths[name]) { follow(e, name, 88); e.ox = x - e.x; e.oy = y - e.y; } else { startDive(e); e.t = .75; e.a = DOWN; }
                e.x = x; e.y = y;
            },
            /* One letter, said at x, y. It sinks; shot, it goes back where it came from. */
            say(glyph, x, y, speed) {
                const e = spawn('word', -1);
                if (e) { e.state = FALL; e.glyph = glyph; e.x = e.ox = x; e.y = y; e.vy = speed * mode.speed; }
            },
            beam(dx, width, tell, hold) { const b = free(g.beams); if (!b) return; b.on = true; b.dx = dx; b.x = boss.x + dx; b.y = boss.y; b.width = width; b.tell = tell; b.hold = hold; b.t = 0; },
            well(x, y, pull, seconds) { const w = free(g.wells); if (!w) return; w.on = true; w.x = w.x0 = x; w.y = y; w.pull = pull; w.sway = 0; w.rate = 0; w.t = 0; w.left = seconds; },
            get ship() { return ship.x; }, get beat() { return g.beat; }, get level() { return mode.level; }, get time() { return boss.t; },
            /* For bosses that break the rules: the game itself, the player's hands, and the tools to change things. */
            g, boss, mode, dream, emit, gain, knock() { force += 1 / SPAN; return Balance.worth(tune, force); }, /* what is left of a hit that a boss counts itself */ counts(damage) { force += damage / SPAN; return boss.tuned ? damage * Balance.worth(tune, force) : damage; }, worlds: WORLDS, bosses: BOSSES, half: false, struck: () => struck(), touches: (x, y, rx, ry, r) => touches(x, y, rx, ry, r), gathers: (x, y, r) => gathers(x, y, r), last: () => g.lives <= 1 && !ship.halo, endPhase: () => endPhase(), hands: null,
            clear() { for (const b of g.bullets) b.on = false; for (const b of g.beams) b.on = false; },
            /* A shot that nobody has aimed yet: where it goes is up to who asked for it. */
            raw(x, y) { return shoot(x, y, 0, 0); },
            /* What still floats about is given to the player without a word. */
            gather() { for (const item of g.items) if (item.on) { item.on = false; if (item.kind === 'capsule') g.capsules++; else if (item.kind === 'luna') luna.join(); else powers.take(item.kind); } }
        };
        function arrive(def, half) {
            // Every boss hangs clear of the health bar at the top, whatever its course.
            let top = Infinity;
            for (let n = 0; n < def.phases.length; n++) for (let t = 0; t < 60; t += .25) { def.move(t, n, out); top = Math.min(top, out.y - def.h / 2); }
            boss.lift = Math.max(0, 13 - top);
            boss.on = true; boss.def = def; boss.signs = def.signs ? Object.keys(def.signs).map(() => Infinity) : null; boss.doing = boss.called = ''; boss.calls = 0; boss.lead = SIGN * mode.warn; boss.t = 0; boss.entering = 1; boss.dying = 0; boss.hurt = 0; boss.x = 90; boss.y = -def.h;
            boss.fresh = -1; boss.turns = 0; boss.tuned = tune.knows(def.id); boss.own = tune.alone.includes(def.id); boss.last = boss.wake = boss.show = null; boss.off = false; boss.whole = def.phases.reduce((sum, p) => sum + p.hp, 0) * toughness(def); api.half = half; setPhase(half && (def.resume ? def.resume(half) : def.checkpoint) || 0);
        }
        /* A fight never begins the way the last one did. */
        let opened = '';
        function opening(list) { let k = Math.floor(random() * list.length); if (list[k].id === opened) k = (k + 1) % list.length; opened = list[k].id; return k; }
        const toughness = def => (def.mini || def.fitted ? mode.boss : mode.hp) * (def.fitted ? tune.fitOf(def.id) : tune.lifeOf(def.id));
        function setPhase(n) {
            const phase = boss.def.phases[n], tough = toughness(boss.def); // a boss gets harder by what it throws, hardly by how long it lasts
            if (n && n === boss.def.checkpoint) g.checkpoint = {id: g.whole.id, part: g.stage.at, half: true, score: g.score, danced: 0};
            boss.phase = n; boss.maxHp = boss.hp = Math.round(phase.hp * tough * (1 + g.loop * .1)); boss.ease = n ? 1 : 0; boss.join = SETTLE; boss.offX = boss.offY = 0; boss.held = boss.loose = false;
            boss.parts = phase.parts.map(p => ({id: p.id, x: p.x, y: p.y, w: p.w, h: p.h, weak: !!p.weak, hp: p.hp ? Math.max(1, Math.round(p.hp * tough)) : 0, solid: !p.weak && !p.hp, alive: true, open: true, hue: -1, hurt: 0, def: p}));
            const names = tune.ownBy[boss.def.id] || [];
            boss.attacks = phase.attacks.slice(); // its own, and on Abyss others put in between
            for (let i = 0; i < Math.min(tune.own, names.length); i++) boss.attacks.splice(Math.min(boss.attacks.length, 1 + i * 2), 0, Layers.OWN[names[(n + i) % names.length]]);
            boss.layer = boss.warn = null;
            const a = boss.attack; a.index = phase.opens || g.stage.fine ? 0 : opening(boss.attacks); a.state = 'rest'; a.t = 0; a.p = 0; a.id = boss.attacks[a.index].id;
            boss.def.start?.(api, phase);
        }
        /* Small bosses attack while they move. Each says how long it is until its next attack and from where: light gathers there, and the ears call it out. */
        const SIGN = .6; // seconds of warning
        function foretell(early) {
            const {signs, def} = boss; let from = null, p = 0, i = 0;
            for (const id in def.signs) {
                const sign = def.signs[id](boss, mode.level), was = signs[i], left = sign ? Math.max(sign[0], early) : Infinity; signs[i++] = left;
                if (left <= boss.lead && (was > boss.lead || left > was + .02)) { boss.called = id; boss.calls++; }
                if (!early && (left <= 0 && was > 0 || was < .1 && left > was + .02)) boss.doing = id;
                if (left > 0 && left <= boss.lead) { from = from || []; for (let k = 1; k < sign.length; k += 2) from.push([boss.x + sign[k], boss.y + sign[k + 1]]); p = Math.max(p, 1 - left / boss.lead); }
            }
            boss.warn = from; boss.warned = p;
        }
        function runBoss(dt) {
            boss.ship = ship.x;
            const def = boss.def, phase = def.phases[boss.phase], a = boss.attack;
            if (boss.hurt > 0) boss.hurt = Math.max(0, boss.hurt - dt * 6);
            if (boss.dying > 0) {
                boss.dying = Math.min(1, boss.dying + dt / (boss.def.dies?.(boss) || (boss.def.mini ? 1.4 : 2.4)));
                if (boss.def.die) boss.def.die(api, dt); else boss.y += dt * 5;
                if (boss.dying >= 1) { boss.on = false; finishStage(); }
                return;
            }
            if (g.state !== 'play') return;
            boss.t += dt;
            def.move(boss.t, boss.phase, out); out.y += boss.lift;
            def.steer?.(api, phase, out, dt);
            const stuck = def.stuck ? def.stuck(boss) : 0; g.hint = (def.hintsAt ? def.hintsAt(boss) : HINTS_AT).reduce((n, at) => n + (stuck >= at), 0); // how many hints are due
            if (boss.dying > 0 || boss.phase !== def.phases.indexOf(phase)) return;
            if (boss.signs) foretell(boss.entering > 0 ? boss.entering * (def.enter || 2.5) : 0);
            if (boss.entering > 0) {
                boss.entering = Math.max(0, boss.entering - dt / (def.enter || 2.5));
                const k = 1 - boss.entering, soft = k * k * (3 - 2 * k);
                boss.x = 90 + (out.x - 90) * soft; boss.y = -def.h / 2 - 10 + (out.y + def.h / 2 + 10) * soft;
                return;
            }
            // After a phase change the new course is joined gently: what it is away from it melts within SETTLE seconds. A figure that hurried across would flicker, light and dark by turns, at every point it passes.
            if (boss.ease > 0) { if (boss.ease === 1) { boss.offX = boss.x - out.x; boss.offY = boss.y - out.y; boss.join = 0; } boss.ease = Math.max(0, boss.ease - dt / (def.turns || 1.4)); }
            if (boss.held) { boss.held = false; boss.offX = boss.offY = 0; boss.join = 0; boss.loose = true; } // pinned where it is (steer says so)
            else if (boss.loose) { boss.loose = false; boss.offX = boss.x - out.x; boss.offY = boss.y - out.y; boss.join = 0; } // and from there it drifts back
            if (boss.join < SETTLE) boss.join += dt;
            const near = Math.min(1, boss.join / SETTLE), away = 1 - near * near * (3 - 2 * near); boss.x = out.x + (away && boss.offX * away); boss.y = out.y + (away && boss.offY * away);
            for (const p of boss.parts) {
                p.open = p.def.open ? !!p.def.open(boss.t, a, boss) : true;
                if (p.hurt > 0) p.hurt = Math.max(0, p.hurt - dt * 6);
            }
            if (boss.ease > 0) return;
            const {attacks} = boss, attack = attacks[a.index], length = a.state === 'tell' ? attack.tell * (boss.def.mini ? mode.warn : 1) /* the boss of a stage announces in full; small ones follow the curve */ : a.state === 'fire' ? attack.length : attack.rest * (boss.tuned && !boss.own ? tune.rest * (1 - tune.rush * g.might) : 1);
            if (boss.def.varied && a.t < boss.clock && a.state !== 'rest') { Attacks.leave(boss, attacks.length); boss.clock = a.t; return; } // it was held while the boss lay open: go on with the next one, not with the same again
            a.t += dt; a.p = Math.min(1, a.t / length); boss.clock = a.t;
            if (a.state === 'fire' && ship.dead <= 0) {
                attack.step(a.t, dt, boss.def.attackFrame && boss.def.sways[attack.id] ? boss.def.attackFrame(api) : api);
                if (boss.layer && a.t > Layers.WARN) boss.layer.step(a.t - Layers.WARN, dt, api, 1 + tune.thick * g.might);
            }
            if (!boss.signs) boss.warn = a.state === 'tell' && attack.from ? attack.from : a.state === 'fire' && boss.layer && a.t < Layers.WARN ? boss.layer.from : null; // where light gathers besides
            if (!boss.signs) boss.warned = a.state === 'tell' ? a.p : a.t / Layers.WARN;
            if (a.t >= length) {
                a.t = 0; a.p = 0; boss.clock = 0;
                if (a.state === 'rest') { if (boss.fresh === boss.phase) a.index = (a.index + 1) % attacks.length; boss.fresh = boss.phase; a.state = 'tell'; a.id = attacks[a.index].id; attacks[a.index].settle?.(api, boss.plan); if (attacks[a.index].shows) emit('brew', boss.x, boss.y, Attacks.KINDS.indexOf(attacks[a.index].shows), 'boss'); }
                else if (a.state === 'tell') { a.state = 'fire'; boss.layer = g.might >= tune.layer && boss.tuned && !boss.own ? Layers.LAYERS[attack.over || Layers.TURNS[boss.turns++ % Layers.TURNS.length]] : null; }
                else { a.state = 'rest'; boss.layer = null; }
            }
        }
        const SPAN = 2; // seconds over which the damage is counted together
        /* Returns true when the shot is used up. */
        function hitBoss(s) {
            if (boss.def.turns && (boss.entering > 0 || boss.ease > 0)) return false; // it is on its way through depth, and not here (shooter-mode7.js)
            const settled = boss.def.shot?.(api, s); if (settled !== undefined) return settled;
            for (const p of boss.parts) {
                if (!p.alive || p.def.away?.(boss.attack) || Math.abs(s.x - boss.x - p.x) > p.w / 2 + 1 || Math.abs(s.y - boss.y - p.y) > p.h / 2 + 2) continue;
                const own = boss.entering > 0 || boss.ease > 0 ? '' : boss.def.hit?.(api, p, s);
                if (own === 'pass') continue;
                if (lone && (own === 'hit' || own === 'taken')) for (let n = 1; n < Lone.COUNTS && boss.def.hit(api, p, s) === own; n++); // where a boss counts shots, a needle counts for several
                if (own) { if (own === 'deflect') emit('deflect', s.x, s.y); return true; }
                const safe = boss.entering > 0 || boss.ease > 0 || p.solid || !p.open;
                let damage = s.p.force * s.weight; // the ships at its side do less to a boss, and the more hits it, the less each does
                if (safe || !damage) { emit('deflect', s.x, s.y); return true; }
                if (!s.clean) { force += damage / SPAN; if (boss.tuned) damage *= Balance.worth(tune, force); } // what was charged is measured already
                if (g.time - litAt > .52) { litAt = g.time; p.hurt = boss.hurt = 1; } // it lights up less than twice a second, whatever hits it
                g.chainTime = Math.max(g.chainTime, 2);
                if (!s.loose) gain(10 * g.multiplier * (1 + height()));
                emit('hit', s.x, s.y, damage, 'boss', s.hue);
                if (p.hp) {
                    p.hp -= damage;
                    if (p.hp <= 0) { p.alive = false; link(); emit('bossPart', boss.x + p.x, boss.y + p.y, gain(1000 * g.multiplier), p.id); }
                    if (!p.weak) return true;
                }
                boss.hp -= damage;
                if (boss.hp <= 0 || p.weak && !p.alive && !boss.parts.some(q => q.weak && q.alive)) endPhase(); // nothing left to shoot at
                return true;
            }
            return false;
        }
        function endPhase() {
            for (const b of g.bullets) b.on = false;
            for (const b of g.beams) b.on = false;
            for (const w of g.wells) if (w.left !== Infinity) w.on = false;
            if (boss.phase + 1 < boss.def.phases.length) { setPhase(boss.phase + 1); if (!boss.def.hush) emit('bossPhase', boss.x, boss.y, boss.phase); return; }
            boss.hp = 0; boss.dying = .001; boss.warn = null; const {gift, mini} = boss.def;
            for (const e of g.enemies) if (e.state !== OFF) { e.state = OFF; emit('kill', e.x, e.y, 0, e.role, e.hue); }
            if (mini) { emit('miniDown', boss.x, boss.y, gain(1500)); if (gift) put(gift === lastKind ? nextKind() : lastKind = gift, boss.x, boss.y); return; }
            const won = gain((3000 + 1000 * Math.max(0, WORLDS.indexOf(g.world)) + (g.stage.final ? 20000 : 0)) * (boss.t < 60 && !boss.def.whole ? 2 : 1));
            if (g.stage.mask) { g.masks += won; emit('maskOff', boss.x, boss.y, won); return; } // only a shape it wore: nobody is beaten yet, and what it was worth is told with the last one
            emit(boss.def.leaves ? 'bossBows' : 'bossDown', boss.x, boss.y, won + g.masks, boss.def.hush ? 'calm' : ''); g.masks = 0;
        }

        /* ---------- The player ---------- */

        function fire() {
            if (hooks.holds?.() || charge.busy()) return; // light gathers, or it fires
            let live = 0, seen = -1;
            for (const s of g.shots) if (s.on && !s.loose && s.volley !== seen && !(lone && s.last >= 0)) { seen = s.volley; live++; }
            const {many, cool, echo} = powers.now();
            if (lone && live >= many) return;
            if (live >= many * ship.ships + (echo ? 5 * echo.n : 0)) return;
            volley++;
            if (lone) { const e = live && echo ? g.echoes[0] : ship; powers.volleyFrom(e.x, e.y, volley, true, Lone.force(g) * (e === ship ? 1 : Lone.ECHO)); }
            else for (let i = 0; i < ship.ships; i++) powers.volleyFrom(ship.x + (i - (ship.ships >> 1)) * WING, ship.y, volley, i === ship.ships >> 1, i === ship.ships >> 1 ? 1 : .6);
            for (let i = 0; i < ship.ships; i++) if (i !== ship.ships >> 1) flank.fire(flank.wingAt(i), ship.x + (i - (ship.ships >> 1)) * WING, ship.y, volley);
            if (echo && !lone) for (const e of g.echoes) if (e.on) powers.volleyFrom(e.x, e.y, volley, true);
            luna.fire();
            if (g.rules.double && !g.one) for (let i = 0; i < ship.ships; i++) powers.volleyFrom(g.twinX + (i - (ship.ships >> 1)) * WING, ship.y, volley, i === ship.ships >> 1, lone ? Lone.force(g) / 2 : 1);
            ship.cool = cool; hooks.fired?.(volley); g.firedAt = g.time;
            emit('shot', ship.x, ship.y - 8, 0, g.hull, ship.hue);
        }
        let sweptX = 0, sweptY = 0; // how far a finger threw the ship in this step, 0 when no faster than it always could
        function movePlayer(input, dt) {
            sweptX = sweptY = 0;
            if (ship.safe > 0) ship.safe -= dt;
            if (ship.cool > -1) ship.cool -= dt;
            if (ship.taken > 0) { ship.taken -= dt; ship.takenY = Math.max(156, ship.takenY - dt * 80); if (ship.taken <= 0) { ship.safe = 2.2; } }
            if (ship.dead > 0) {
                ship.dead -= dt;
                if (ship.dead > 0) return;
                if (g.lives <= 0) { g.state = 'over'; emit('over'); return; }
                ship.x = g.out ? g.outside.w / 2 : 90; ship.y = SHIP_Y; ship.safe = 2.6;
            }
            const flip = g.mirrored ? -1 : 1, x0 = ship.x, y0 = ship.y;
            // Slanting is no faster than straight, for keys, sticks and fingers alike.
            const exact = g.stage.fine && input.exact ? .45 : 1; // slow and exact, where the gaps are narrow
            const mx = input.move || 0, my = input.climb || 0, dx = input.drag || 0, dy = input.lift || 0, most = input.reach || SHIP_SPEED * 2.4 * dt;
            const keys = SHIP_SPEED * exact * dt / Math.max(1, Math.hypot(mx, my)), finger = Math.min(1, most / (Math.hypot(dx, dy) || 1)) * exact;
            const go = (mx * keys + dx * finger) * flip;
            let rise = my * keys + dy * finger;
            if (ship.home && (g.state !== 'ready' || ship.y >= SHIP_Y)) ship.home = false; // each stage starts from the same line
            if (ship.home) rise = -SHIP_SPEED * 1.5 * dt;
            g.roof += clamp(roofNow() - g.roof, -SHIP_SPEED * dt, SHIP_SPEED * dt);
            ship.y = clamp(ship.y - rise, g.out ? Math.min(SHIP_Y, 320 - g.outside.tall + g.outside.line) : g.roof, SHIP_Y); // outside it keeps under the number
            let low = LEFT, high = g.out ? g.outside.w - LEFT : RIGHT;
            if (g.rules.throat) { dream.throat(ship.y); low = Math.max(low, g.wallL + 8); high = Math.min(high, g.wallR - 8); }
            ship.x = g.rules.wrap ? wrapX(ship.x + go) : clamp(ship.x + go, low + (ship.ships > 1 ? WING : 0), high - (ship.ships > 2 ? WING : 0));
            if (Math.hypot(ship.x - x0, ship.y - y0) > SHIP_SPEED * 2.4 * dt + 1e-6) { sweptX = g.rules.wrap ? go : ship.x - x0; sweptY = ship.y - y0; }
            const lean = go / dt / SHIP_SPEED;
            ship.tilt += (clamp(lean, -1, 1) - ship.tilt) * Math.min(1, dt * 14); ship.climb += (clamp((y0 - ship.y) / (dt * SHIP_SPEED), -1, 1) - ship.climb) * Math.min(1, dt * 14);
            powers.follow(dt, x0, y0); flank.tick(dt); luna.tick(dt);
            if (input.fuse) flank.fuse();
            if ((g.state === 'play' || g.state === 'credits') && !g.safety && !k4.quiet() && ship.taken <= 0 && ((input.tap && ship.cool < .07) || (input.fire && ship.cool <= 0))) fire();
        }
        /* In the house the formation hangs from the side walls or stands on the floor, and leaves less room above the ship. */
        const ROOFS = [HIGH, 186, 216, 186];
        const roofNow = () => boss.on && boss.def.roof ? boss.def.roof(boss, HIGH) : g.rules.room?.walls ? Math.max(ROOFS[g.wall], g.wallWarn ? ROOFS[g.wallNext] : 0) : HIGH;
        /* A splinter of a mirror costs no ship. It turns left and right round, for a while; a moment of safety at both ends, since nobody can unlearn a course in an instant. */
        const TURNED = {lasts: 3, calm: .6};
        const unturn = () => { g.mirrored = false; g.mirrorLeft = 0; };
        function turnRound() {
            if (g.mirrored || k4.sheltered() || ship.safe > 0 || ship.dead > 0 || ship.taken > 0 || g.state !== 'play' || boss.dying > 0) return;
            g.mirrored = true; g.mirrorLeft = TURNED.lasts; ship.safe = TURNED.calm; emit('mirror', ship.x, ship.y, 1, 'on');
        }
        function struck() {
            if (k4.sheltered() || ship.safe > 0 || ship.dead > 0 || ship.taken > 0 || g.state !== 'play' || boss.dying > 0 || g.fair.on) return;
            unlink(); g.unhurt = false;
            if (g.lives <= 1 && !ship.halo && boss.on && boss.def.mercy?.(boss)) { ship.safe = 1.6; emit('spared', ship.x, ship.y); return; }
            if (ship.halo) { ship.halo = false; ship.safe = tune.after; emit('playerHit', ship.x, ship.y, 0, 'halo'); return; }
            g.lives--; ship.dead = 1.7; powers.clear(); unturn();
            emit('playerHit', ship.x, ship.y, g.lives, 'ship');
        }
        const apart = (a, b) => { const d = Math.abs(a - b); return g.rules.wrap && d > W / 2 ? Math.abs(W - d) : d; };
        /* Does a box round x,y (half its size: rx, ry) come within reach of the ships first to last of the row (0: the one that is flown), now or on the way a finger threw them? */
        function meets(x, y, rx, ry, reach, first, last) {
            const n = Math.ceil(Math.hypot(sweptX, sweptY));
            for (let k = 0; k <= n; k++) for (let i = first; i <= last; i++) {
                const back = n && k / n, dx = Math.max(0, apart(x, ship.x - sweptX * back + i * WING) - rx), dy = Math.max(0, Math.abs(y - ship.y + sweptY * back) - ry);
                if (dx * dx + dy * dy < reach * reach) return true;
            }
            return false;
        }
        /* Only the orb can be hit: by a box or, with r, by a ball. The whole row reaches for items. */
        const touches = (x, y, rx, ry, r = 0) => meets(x, y, rx, ry, Squad.ORB + r, 0, 0); // a reflection (g.twinX) shoots too, but nothing can touch it
        /* A long shot hits with a line, not with a ball. */
        function along(b, r) { const l = Math.hypot(b.vx, b.vy) || 1, c = b.vx / l, s = b.vy / l, dx = ship.x - b.x, dy = ship.y - b.y, k = Math.max(-b.long, Math.min(b.long, dx * c + dy * s)); return touches(b.x + c * k, b.y + s * k, 0, 0, r); }
        function catches(x, y, rx, ry) { return meets(x, y, rx, ry + 1.4, 2.6, -(ship.ships >> 1), ship.ships - 1 - (ship.ships >> 1)); }

        /* A ball that does good counts for the whole row, just as items do. */
        const gathers = (x, y, r) => meets(x, y, 0, 0, Squad.ORB + r, -(ship.ships >> 1), ship.ships - 1 - (ship.ships >> 1));

        /* ---------- Shots, bullets, items ---------- */

        const HELD = 34, HOLDS = 1.5; // how near a well, and for how many seconds
        /* Wells turn a shot without changing its speed, so bending is never a surprise acceleration. */
        function bend(o, dt) {
            for (const w of g.wells) {
                if (!w.on) continue;
                const dx = w.x - o.x, dy = w.y - o.y, d2 = dx * dx + dy * dy;
                if (d2 > 4900) continue;
                const speed = Math.hypot(o.vx, o.vy), k = w.pull * dt * speed / (90 * (d2 + 260)) * 8;
                const vx = o.vx + dx * k, vy = o.vy + dy * k, now = Math.hypot(vx, vy) || 1;
                o.vx = vx / now * speed; o.vy = vy / now * speed;
            }
        }
        /* A slow shot that has gone round a well for a while falls in: otherwise all that flies by would heap up there, and a heap flickers. */
        function swallowed(b, dt) {
            for (const w of g.wells) if (w.on && w.pull > 0 && Math.hypot(w.x - b.x, w.y - b.y) < HELD) return (b.held += Math.max(0, dt)) > HOLDS;
            b.held = 0; return false;
        }
        function moveShots(dt) {
            for (const s of g.shots) {
                if (!s.on) continue;
                if (k1.shot(s, dt)) continue;
                if (s.p.smart && powers.guide(s, dt)) continue;
                bend(s, dt);
                if (g.rules.room) dream.pullShot(s, dt);
                s.x += s.vx * dt; s.y += s.vy * dt; s.life += dt;
                if (g.rules.wrap) s.x = wrapX(s.x);
                if (g.rules.swallow) {
                    let gone = s.y < -6;
                    if (g.rules.throat) { dream.throat(s.y); gone = gone || s.x < g.wallL || s.x > g.wallR; }
                    if (gone) { s.on = false; if (g.state === 'play' && !s.loose) dream.swallow(s); continue; }
                }
                if (k3.shot(s, dt)) { s.on = false; continue; }
                if (s.y < -6 || s.y > H || s.x < -4 || s.x > W + 4 || s.life > s.p.life) { s.on = false; if (s.life > s.p.life) powers.faded(s); continue; }
                if (k4.stops(s, dt)) { s.on = false; continue; }
                if (hooks.shot?.(s, dt)) { s.on = false; continue; }
                if (attacks.pops(s)) { if (!s.p.pass) s.on = false; continue; }
                const strength = boss.hp;
                if (boss.on && boss.dying <= 0 && !(s.loose && restrained()) && hitBoss(s)) { s.on = false; if (!restrained()) powers.landed(s, null, boss.hp === strength); continue; }
                for (const e of g.enemies) {
                    if (e.state === OFF || e.state === BACK || e.size < Bonus.REACH || g.rules.lamp && !g.lit(e.x, e.y)) continue;
                    const r = ROLES[e.role], {big} = s.p;
                    if (Math.abs(e.y - s.y) > r.h + 3 + big) continue;
                    let dx = Math.abs(e.x - s.x);
                    if (round() && dx > W / 2) dx = W - dx; // half of it shows on the other side
                    if (dx > r.w + 1 + big || s.last === e.n && s.p.pass) continue;
                    s.on = false;
                    if (e.role === 'word') { back(e); if (s.p.lance) powers.landed(s, e); break; }
                    const damage = s.hot || s.p.blow;
                    if (!damage) { emit('deflect', s.x, s.y, 0, e.role, e.hue); break; }
                    hurt(e, damage, s.x, s.y);
                    if (powers.landed(s, e) || s.hot > 1 && e.state === OFF) s.on = true;
                    break;
                }
            }
        }
        function back(e) { e.state = BACK; link(); emit('back', e.x, e.y, gain(100 * g.multiplier), 'word'); } // a letter goes back to who has said it
        function hurt(e, damage, x, y) {
            e.hp -= damage; e.hurt = .12;
            if (e.hp <= 0) kill(e); else { g.chainTime = Math.max(g.chainTime, 1.4); emit('hit', x, y, damage, e.role, e.hue); }
        }
        function moveBullets(time) {
            const wells = g.rules.wells || boss.on, floor = g.rules.time ? H + 260 : H + 6; // where time turns back, what has passed is not gone
            if (g.reversed) time *= -.72;
            const {near, pay} = powers.now();
            for (const b of g.bullets) {
                if (!b.on) continue;
                const dt = time * powers.pace(b);
                if (!b.on || !b.safe && flank.stops(b)) continue; // something beside the ship took it
                b.t += dt; if (k1.bullet(b) || !b.safe && k3.bullet(b, dt)) { b.on = false; continue; }
                const own = dt > 0 ? k4.bullet(b, dt) : 0; if (own) { if (own === 1) b.on = false; else if (own === 2) passing(b, near, pay); continue; }
                if (b.kind && dt > 0) { const did = attacks.mind(b, dt); if (did === 1) b.on = false; if (did || !b.on) { if (b.on) passing(b, near, pay); continue; } }
                if (b.accel || b.turn || b.wobble) {
                    const now = Math.atan2(b.vy, b.vx) + b.turn * dt + b.wobble * Math.cos(b.t * 6) * dt;
                    b.speed = clamp(b.speed + b.accel * dt, 20, 170);
                    b.vx = Math.cos(now) * b.speed; b.vy = Math.sin(now) * b.speed;
                }
                if (wells) { bend(b, dt); if (swallowed(b, dt)) { b.on = false; continue; } }
                if (g.rules.room) dream.pullBullet(b, dt);
                b.x += b.vx * dt; b.y += b.vy * dt;
                if (hooks.bullet && dt > 0 && hooks.bullet(b, dt)) { b.on = false; continue; }
                if (g.rules.tether && !b.safe && deep.stops(b)) { b.on = false; continue; }
                if (g.rules.wrap && b.x >= -1 && b.x <= W + 1) b.x = wrapX(b.x);
                if (b.t < 0 || b.y > floor || b.y < -30 || b.x < -12 || b.x > W + 12 || b.t > 9) { b.on = false; continue; }
                passing(b, near, pay);
            }
        }
        function passing(b, near, pay) {
            if (b.safe || k4.hidden() || Math.abs(b.y - ship.y) > 16 + near + Math.abs(sweptY) || ship.dead > 0) return;
            flank.pass(b.x, b.y, b.size, b.size);
            if (b.long ? along(b, b.size) : touches(b.x, b.y, 0, 0, b.size)) { if (b.kind === 'shard') { if (ship.safe <= 0 && ship.taken <= 0) { b.on = false; turnRound(); } return; } if (ship.safe <= 0 && ship.taken <= 0) b.on = false; struck(); }
            else if (!b.near && ship.safe <= 0 && touches(b.x, b.y, 0, 0, b.size + 5 + near)) { b.near = true; powers.grazed(); flank.grazed(); attacks.brushed(b); gain(10 * pay * g.multiplier * (1 + height())); emit('bulletNear', b.x, b.y); }
        }
        function moveItems(dt) {
            for (const item of g.items) {
                if (!item.on) continue;
                item.t += dt;
                if (!item.high) item.y += dt * 46;
                else if (item.t < 9) { item.y += (HANG_Y - item.y) * Math.min(1, dt * 1.6); item.x += 14 * Math.cos(item.t * 1.4) * dt; } else item.y -= dt * 60; // it hangs there, and leaves again
                powers.draw(item, dt);
                if (item.y > H + 8 || item.y < -20) { item.on = false; continue; }
                if (g.out || ship.dead > 0 || !(catches(item.x, item.y, 9, 8) || powers.reaches(item))) continue;
                item.on = false;
                if (item.kind === 'capsule') { g.capsules++; emit('capsule', item.x, item.y, gain(300), 'capsule'); continue; }
                if (item.kind === 'luna') { luna.join(); continue; }
                emit('item', item.x, item.y, gain(500), item.kind);
                powers.take(item.kind); flank.caught(item.x, item.y);
            }
        }

        /* ---------- One step ---------- */

        const FOLLOWS = .5; // seconds between two shapes of the last boss
        function finishStage() {
            if (g.stage.at + 1 < g.sections.length) { turn(); return; }
            const {kind} = g.stage;
            g.follows = !!g.stage.mask && !!g.stage.then && (!g.stage.found || g.outcome === 'in');
            if (g.follows) { g.state = 'clear'; g.timer = 0; for (const list of [g.bullets, g.beams]) for (const thing of list) thing.on = false; return; } // the next shape is behind it already
            g.state = 'clear'; g.timer = g.outcome === 'in' ? 0 : kind === 'dance' || kind === 'bonus' ? 3 : 2.6; g.stagesCleared++; // long enough to read a line
            for (const b of g.bullets) b.on = false;
            for (const b of g.beams) b.on = false;
            unturn();
            if (kind === 'dance' || kind === 'bonus') {
                const perfect = g.danced === g.dancers;
                g.bonus = gain(perfect ? 10000 : g.danced * 100);
                emit(perfect ? 'perfect' : 'clear', 90, 120, g.bonus);
            } else {
                if (g.rules.swallow && !g.returned) g.bonus = gain(5000); // nothing came back
                emit('clear', 90, 120, g.bonus);
            }
        }
        /* The boss rush: one fight after another, each from where its boss is met. A power-up falls while the next name is read, and every third
           win brings back a lost ship. The rest is the ship as it is. */
        function fight(half) {
            const id = g.rush.form || g.rush.list[g.rush.at]; begin(id, half, Long.sections(byId[id]).length - 1); g.timer += 1;
            if (!g.stage.fine) put(nextKind(), 90, 96);
        }
        /* Between two worlds there is a flight that somebody else draws (js/shooter-journey.js), for whoever asks for it with `journeys`. g.pass()
           changes the tune half way, g.arrive() starts the stage. A bonus level belongs to the world before it. Not in practice and not in the boss rush. */
        const trip = (id, from = g.whole.home || g.whole.world) => { const to = byId[id].world; return journeys && !practice && !g.rush && byId[id].kind !== 'bonus' && to !== from && [from, to].every(w => WORLDS.some(own => own.id === w)) ? {from, to, next: id} : null; };
        g.trip = () => { const id = g.stage.next || g.stage.onward; return typeof id === 'string' ? trip(id) : null; };
        function leave(id) {
            const way = trip(id); if (!way) { begin(id); return; }
            g.state = 'journey'; g.journey = way; g.rules = NONE; boss.on = false; ship.safe = 0; retune(way.from);
        }
        function retune(id) { const world = WORLDS.find(w => w.id === id); if (g.world !== world) g.beat = 0; g.world = world; g.bpm = world.bpm; }
        g.pass = () => { if (g.state === 'journey') retune(g.journey.to); };
        g.arrive = () => { if (g.state === 'journey') { g.pass(); begin(g.journey.next); } };
        function advance() {
            const {next} = g.stage;
            if (g.rush && !(g.stage.then && (!g.stage.found || g.outcome === 'in'))) { // a boss that goes on in another stage is still the same one
                g.rush.form = ''; if (++g.rush.at >= g.rush.list.length) { g.state = 'done'; return; }
                if (g.rush.at % 3 === 0 && g.lives < mode.lives) { g.lives++; emit('extraLife', ship.x, ship.y); }
                fight(false); return;
            }
            if (g.stage.then && (!g.stage.found || g.outcome === 'in')) { // one fight in several stages, in practice too
                const tuned = g.outcome === 'in', {masks} = g; begin(g.stage.then); g.masks = masks; g.follows = true; g.timer = FOLLOWS; if (g.rush) g.rush.form = g.stage.id; g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0}; if (tuned) { g.tuned = g.time; emit('tuned', 90, 135); } return;
            }
            if (practice) { g.state = 'done'; return; }
            if (!next || g.closed) { g.state = 'ending'; emit('ending'); return; }
            if (typeof next === 'string') { leave(next); return; }
            g.highRoad = g.capsules >= CAPSULES;
            if (g.highRoad) g.capsules -= CAPSULES;
            begin(g.highRoad ? next.high : next.low);
        }

        /* Music never changes its speed to keep up with the game, so the game keeps time with the music. `pulse` is the beat that is heard. Whole beats that
           were lost while the page stood still are made up at once, which nothing shows; the rest is caught up with, an eighth faster or slower at most.
           The game is never taken back: a music that is whole beats behind is met on its nearest beat. */
        function listen(pulse, before, own) {
            const lost = pulse - g.beat, whole = Math.abs(lost) > .75 ? Math.round(lost) : 0, most = own * g.bpm / 60 / 8, made = Math.max(0, whole);
            g.beat += made + Math.max(-most, Math.min(most, (lost - whole) * .05)); return before + made;
        }
        g.step = input => {
            if (g.state === 'over' || g.state === 'ending' || g.state === 'done') return;
            if (g.state === 'journey') { g.time += STEP; g.beat += STEP * g.bpm / 60; g.scroll += STEP * 16; return; }
            if (g.rush && !(g.waiting && g.state === 'clear')) g.rush.time += STEP; // a file that is still on its way costs nobody a second
            const own = STEP, dt = own * (g.rules.still ? g.haste : 1); let before = g.beat; // the ship and its shots keep their own time
            if (boss.on && boss.off) input = NO_HANDS; // the set is off: nothing that is pressed does anything
            api.hands = input;
            g.time += own; g.beat += own * g.bpm / 60; if (input.pulse != null) before = listen(input.pulse, before, own); g.scroll += g.scrollSpeed * dt; dream.flow(dt);
            halfBeat = Math.floor(g.beat * 2) !== Math.floor(before * 2);
            if (g.state === 'credits') { movePlayer(input, own); moveShots(own); return; }
            if (g.state === 'ready') { g.timer -= own; movePlayer(input, own); deep.step(own); k1.step(own, api); g.own.step?.(own, input); k3.step(own); moveItems(dt); dream.idle(dt); if (g.timer <= 0) g.state = 'play'; return; }
            for (const w of g.wells) if (w.on) { w.t += dt; w.left -= dt; w.x = w.x0 + w.sway * Math.sin(w.t * w.rate); if (w.left <= 0) w.on = false; }
            movePlayer(input, own); deep.step(own); k1.step(own, api); g.own.step?.(own, input); k3.step(own);
            if (g.state === 'over') return;
            if (g.state === 'clear') {
                g.timer -= own;
                charge.step(input, own); moveShots(own); moveItems(dt); flank.drift(dt);
                let falling = false;
                for (const item of g.items) if (item.on) falling = true;
                if (g.timer <= 0 && !g.waiting && !falling && !flank.adrift() && ship.dead <= 0 && ship.taken <= 0) advance();
                return;
            }
            g.stageTime += dt; force *= 1 - dt / SPAN; g.might += (Balance.mightOf(g) - g.might) * Math.min(1, dt / 2);
            if (g.chainTime > 0 && (g.chainTime -= dt) <= 0) unlink();
            if (g.mirrored && (g.mirrorLeft -= dt) <= 0) { unturn(); emit('mirror', ship.x, ship.y, 0, 'off'); ship.safe = Math.max(ship.safe, TURNED.calm); }
            dream.step(dt); k4.step(dt); powers.tick(dt); offer(); dangle(dt);
            if (!g.reversed) { // while time runs back nobody arrives and nobody decides anything
                if (g.stage.kind === 'formation') { launchFormation(dt); command(dt); }
                else if (g.stage.waves) launchWaves();
            }
            for (const e of g.enemies) {
                if (e.state === OFF) continue;
                moveEnemy(e, dt); k3.creature(e, dt);
                if (g.fair.on && e.state === PATH && !e.cargo && e.size === 1 && ship.dead <= 0 && catches(e.x, e.y, 7, 7)) kill(e, 'caught'); // caught by hand
                if (e.state === OFF || e.state === BACK || e.dancer || ship.dead > 0) continue;
                const r = ROLES[e.role];
                if (Math.abs(e.y - ship.y) < 20 + Math.abs(sweptY)) flank.pass(e.x, e.y, r.w - 2, r.h - 2);
                if (Math.abs(e.y - ship.y) < 20 + Math.abs(sweptY) && !(e.home && (e.state === PATH || e.state === JOIN)) && touches(e.x, e.y, r.w - 2, r.h - 2) && ship.safe <= 0 && ship.taken <= 0) { if (e.role !== 'rock') kill(e); struck(); }
            }
            payBack(dt);
            charge.step(input, own); if (g.state !== 'play') return;
            moveShots(own); if (lone) powers.ringing(own); if (g.rules.tether) deep.touch(api);
            if (boss.on) { runBoss(dt); places.step(dt, api); }
            if (g.state !== 'play') return;
            for (const b of g.beams) {
                if (!b.on) continue;
                b.t += dt; b.x = boss.x + b.dx; b.y = boss.y;
                if (b.t > b.tell + b.hold || !boss.on) { b.on = false; continue; }
                if (b.t > b.tell && ship.y > b.y) flank.pass(b.x, ship.y, b.width / 2, 1);
                if (b.t > b.tell && ship.y > b.y && touches(b.x, ship.y, b.width / 2, 0)) struck();
            }
            attacks.step(); if (!g.reversed) hell.step(dt); watch(); moveBullets(dt);
            moveItems(dt); flank.drift(dt);
            if (g.fair.on) { fair.tick(dt, () => wavesDone() && !g.enemies.some(e => e.state !== OFF)); if (g.fair.done) finishStage(); return; }
            if (g.stage.boss) return;
            let alive = false;
            for (const e of g.enemies) if (e.state !== OFF) { alive = true; break; }
            const launchedAll = g.stage.kind === 'formation' ? squad + 1 >= (g.stage.squads || 2) && (entryAt >= entries.length || allOut()) : wavesDone() && !k4.busy();
            if (!alive && launchedAll && !g.own.waits?.() && !flank.adrift() && ship.dead <= 0) finishStage();
        };
        /* Lost past a checkpoint: it goes on from there with new ships, and with the score of that moment. */
        g.retry = () => {
            const from = g.checkpoint; if (g.state !== 'over' || !from) return;
            g.score = from.score; g.lives = mode.lives; ship.dead = 0; ship.ships = 1; ship.halo = false; ship.x = 90; ship.y = SHIP_Y; wings.fill(''); unlink();
            begin(from.id, from.wall || !!from.half, from.part || 0); g.danced = from.danced || 0; g.checkpoint ||= from; ship.safe = 2.6; // whoever is lost again before the next mark goes on from the same one
        };
        /* After the ending: the same journey again, a little faster, with everything you earned. */
        g.again = () => { if (g.state !== 'ending') return; g.loop++; g.lives++; g.world = null; begin(STAGES[0].id); };
        /* Past the ending: the credits, with the ship still in the player's hands, and the worlds behind them. */
        g.credits = () => { if (g.state === 'ending' && g.stage.onward) { g.state = 'credits'; ship.safe = 1e9; for (const s of g.shots) s.on = false; } };
        g.onward = () => { const {onward} = g.stage; if ((g.state === 'ending' || g.state === 'credits') && onward) { ship.safe = 0; leave(onward); } };
        g.drain = () => { g.eventCount = 0; };
        g.begin = begin; g.take = powers.take; g.launch = attacks.launch; g.resting = powers.resting; g.walls = dream.throat;
        wings.forEach(kind => flank.join(kind)); ship.halo = halo;
        /* `start` may also be a mark another game left behind, as g.checkpoint is: {id, part, half}. Whoever is lost again goes on from the same mark, with no points. */
        g.rush = rush ? {list: [...rush.list], at: rush.at || 0, time: rush.time || 0, form: rush.form || ''} : null; // form: which stage of a boss in several stages it has come to
        if (g.rush) fight(half);
        else if (start?.id) { begin(start.id, !!start.half, start.part || 0); if (start.part) g.checkpoint = {id: start.id, part: start.part, half: !!start.half, score: 0, danced: 0}; }
        else begin(start || STAGES[0].id, half, part);
        return g;
    }

    return {W, H, STEP, SHIP_Y, HIGH, SHIP_SPEED, SHOT_SPEED, WING, PITCH, CAPSULES, HINTS_AT, DIFFICULTIES, ROLES, ITEMS, STATES: {OFF, WAIT, PATH, JOIN, SLOT, DIVE, SNARE, FALL, BACK}, samplePath, compilePaths, createGame};
});

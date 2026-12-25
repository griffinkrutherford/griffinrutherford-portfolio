/*
 * Looks for a flight through a stage without a single hit, at the speed the ship really has. It sees where everything is now and how it
 * moves, never what comes next; what is younger than a fifth of a second it has not noticed yet. A flight it finds is one that exists.
 * Usage: node tests/shooter-way.cjs [stages, as an expression] [difficulties] [how many seeds, or a list: 1,5,9] [bare|usual|best|full]   TRIES=300 looks longer for a way round each hit
 */
const {core, data} = require('./shooter-sim.cjs'), pilots = require('../js/shooter-pilot.js');
const {W, SHIP_Y, HIGH, SHIP_SPEED, STATES, ROLES} = core, {OFF, SLOT} = STATES;
const CELL = 4, COLS = 42, X0 = 8, TOP = 60, LINES = Math.floor((SHIP_Y - TOP) / CELL) + 1, TICK = .1, DEEP = 36, SEES = .2, COPIES = 42, ORB = 2, SHUT = 3, LAYER = COLS * LINES;

/* The free way between the soft walls at height y, `ahead` seconds from now. */
function walls(g, ahead, y) {
    const {time, scroll, wallL, wallR} = g; g.time += ahead; g.scroll += g.scrollSpeed * ahead; g.walls(y); const free = [g.wallL + 8, g.wallR - 8]; Object.assign(g, {time, scroll, wallL, wallR}); return free;
}
/* lean, rise: how far from the usual place it likes to be. */
function finder({margin = 2.4, every = 8, lean = 0, rise = 0} = {}) {
    const usual = pilots.create({fuses: true}), hot = new Uint8Array(LAYER * DEEP), cost = new Float32Array(LAYER * DEEP), from = new Int16Array(LAYER * DEEP);
    const been = new Float32Array(COPIES + 1).fill(90); let step = 0; // where the ship was, for as long as a mimic remembers it
    const went = r => { const ago = n => been[(step - Math.max(0, COPIES - n) + been.length * 2) % been.length]; return (ago((r + 1) * 12) - ago(r * 12)) / TICK; };
    let wait = 0, goX = 90, goY = SHIP_Y;
    const heat = (r, x, y, rx, ry, how = 2) => { const c0 = Math.max(0, Math.ceil((x - rx - X0) / CELL)), c1 = Math.min(COLS - 1, Math.floor((x + rx - X0) / CELL)), l0 = Math.max(0, Math.ceil((SHIP_Y - y - ry) / CELL)), l1 = Math.min(LINES - 1, Math.floor((SHIP_Y - y + ry) / CELL)); for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++) { const i = r * LAYER + l * COLS + c; if (hot[i] < how) hot[i] = how; } };
    function plan(g, wish) {
        const {ship, boss} = g, upper = Math.min(LINES, Math.floor((SHIP_Y - g.roof) / CELL) + 1); hot.fill(0);
        for (const b of g.bullets) {
            if (!b.on || b.safe || b.t < SEES) continue; let vx = b.vx, vy = b.vy, x = b.x, y = b.y, v = b.speed; const reach = b.size + ORB + .5; // 2: it would hit, 1: it would be close
            for (let r = 0; r < DEEP; r++) {
                if (g.rules.wrap) x = (x + W) % W; if (y > g.roof - 10) for (let how = 1; how <= 2; how++) { const wide = reach + (how === 1 ? margin : 0); heat(r, x + vx * TICK / 2, y + vy * TICK / 2, wide + Math.abs(vx) * TICK / 2, wide + Math.abs(vy) * TICK / 2, how); }
                if (b.accel || b.turn || b.wobble) { const a = Math.atan2(vy, vx) + b.turn * TICK + b.wobble * Math.cos((b.t + r * TICK) * 6) * TICK; v = Math.max(20, Math.min(170, v + b.accel * TICK)); vx = Math.cos(a) * v; vy = Math.sin(a) * v; }
                if (b.kind === 'mimic') vx = b.u + .8 * went(r); // it copies, a moment later, what the ship has done
                x += vx * TICK; y += vy * TICK;
            }
        }
        for (const e of g.enemies) if (e.state !== OFF && !e.dancer && e.state !== SLOT && e.y > 70) for (let r = 0; r < DEEP; r++) heat(r, e.x + e.vx * r * TICK, e.y + e.vy * r * TICK, ROLES[e.role].w + ORB + margin + 2 + r * .25, ROLES[e.role].h + ORB + margin + 2 + r * .25);
        for (const b of g.beams) if (b.on) for (let r = 0; r < DEEP; r++) if (b.t + r * TICK > b.tell - .1 && b.t + r * TICK < b.tell + b.hold + .1) heat(r, b.x, 200, b.width / 2 + ORB + margin + 2, 200);
        if (boss.on && !boss.dying) boss.def.dangers?.(g, (x, y, vx, vy, rx, ry) => { for (let r = 0; r < DEEP; r++) heat(r, x + vx * r * TICK, y + vy * r * TICK, rx + ORB + margin, ry + ORB + margin); });
        if (g.rails) for (const t of g.rails) if (t.on) for (let r = 0; r < DEEP; r++) if (r * TICK >= t.tell) heat(r, t.x + t.dir * (t.speed * (r * TICK - t.tell) - 3), t.y, 9 + margin, 9 + margin);
        /* Soft walls push the ship; nobody can plan to be behind one. Where they will be follows from their own rule, asked ahead of time. */
        if (g.rules.throat) for (let r = 1; r < DEEP; r++) for (let l = 0; l < upper; l++) { const [low, high] = walls(g, r * TICK, SHIP_Y - l * CELL); for (let c = 0; c < COLS; c++) { const x = X0 + c * CELL; if (x < low || x > high) hot[r * LAYER + l * COLS + c] = SHUT; } }
        const c0 = Math.max(0, Math.min(COLS - 1, Math.round((ship.x - X0) / CELL))), l0 = Math.max(0, Math.min(LINES - 1, Math.round((SHIP_Y - ship.y) / CELL)));
        cost.fill(1e9); cost[l0 * COLS + c0] = 0;
        for (let r = 1; r < DEEP; r++) for (let l = Math.max(0, l0 - 2 * r), l1 = Math.min(upper - 1, l0 + 2 * r); l <= l1; l++) for (let c = Math.max(0, c0 - 3 * r), c1 = Math.min(COLS - 1, c0 + 3 * r); c <= c1; c++) {
            const i = r * LAYER + l * COLS + c; let best = 1e9, at = 0;
            for (let dl = -2; dl <= 2; dl++) for (let dc = -3; dc <= 3; dc++) { if (Math.abs(dc) + Math.abs(dl) > 3) continue; const ll = l + dl, cc = c + dc; if (ll < 0 || cc < 0 || ll >= upper || cc >= COLS || hot[i] === SHUT) continue; const v = cost[(r - 1) * LAYER + ll * COLS + cc] + (dc || dl ? .05 : 0); if (v < best) { best = v; at = ll * COLS + cc; } }
            if (best >= 1e9) continue; cost[i] = best + (hot[i] === 2 ? 900 * (1.2 - r / DEEP) : hot[i] * 5) + Math.abs(c * CELL + X0 - wish.x) * wish.pull + Math.abs(SHIP_Y - l * CELL - wish.y) * .02 * (wish.must ? 3 : 1); from[i] = at;
        }
        let best = 0; for (let i = 1; i < LAYER; i++) if (cost[(DEEP - 1) * LAYER + i] < cost[(DEEP - 1) * LAYER + best]) best = i;
        let i = best; for (let r = DEEP - 1; r > 1; r--) i = from[r * LAYER + i];
        goX = X0 + i % COLS * CELL; goY = SHIP_Y - Math.floor(i / COLS) * CELL;
    }
    return {fly(g) {
        step = (step + 1) % been.length; been[step] = g.ship.x;
        const input = usual.fly(g), up = usual.height() < SHIP_Y; if (g.riding) { wait = 0; return input; } // aboard nothing can hit it, and the usual pilot knows where to stand
        if (--wait <= 0) {
            wait = every; const told = {move: 0, climb: 0}, errand = usual.errand(); if (g.boss.on) g.boss.def.hand?.(g, told); // some bosses say where to go: into a corner
            plan(g, errand ? {x: errand.x, y: errand.y, pull: .06, must: true} : told.move ? {x: 90 + told.move * 81, y: SHIP_Y - 8, pull: .05} : {x: Math.max(12, Math.min(W - 12, usual.goal() + lean)), y: up ? usual.height() : Math.min(SHIP_Y, Math.max(g.roof, SHIP_Y - 16 - rise)), pull: up ? .02 : .004});
        }
        const dx = goX - g.ship.x, dy = g.ship.y - goY; input.move = Math.abs(dx) < .8 ? 0 : Math.max(-1, Math.min(1, dx / 2)) * (g.mirrored ? -1 : 1); input.climb = Math.abs(dy) < .8 ? 0 : Math.max(-1, Math.min(1, dy / 2)); return input;
    }};
}
/* What was it? Whatever is nearest, also a shot that is gone since. */
function blame(g) { let best = 14, what = 'beam'; for (const b of g.bullets) { const d = Math.hypot(b.x - g.ship.x, b.y - g.ship.y) - b.size; if (b.t && d < best) { best = d; what = `${b.kind || 'shot'}${b.t.toFixed(1)}`; } } for (const e of g.enemies) { const d = Math.hypot(e.x - g.ship.x, e.y - g.ship.y) - ROLES[e.role].w; if (e.t + e.d > 0 && d < best) { best = d; what = e.role; } } return what; }
/* bare: one ship and nothing that falls. best: two fighters at its side from the start. */
const BUILDS = {bare: {captives: false}, usual: {}, best: {wings: ['star', 'crab']}, full: {wings: ['star+star', 'star+crab']}};
/*
 * One flight. Where it is hit, it goes back a few seconds (the same input gives the same game) and tries that part again another way,
 * then from further back. Five seconds past that place the usual pilot takes over again. `first` is how often it was hit at the first try, `hits` what no try could avoid.
 */
const BACK = [4, 4, 7, 4, 7, 11, 5, 9, 14, 6, 11, 18], WAYS = [{}, {lean: -46}, {lean: 46}, {margin: 1.2}, {lean: -20, margin: 1.6}, {lean: 20, rise: 40}, {margin: 3.4}, {lean: 60, rise: 30}, {lean: -60, rise: 30}, {margin: .8, every: 4}, {lean: 30, margin: 3}, {lean: -30, rise: 50}];
function flight(id, difficulty, seed, build = 'bare', {tries = +process.env.TRIES || 48, one = false, limit = 700, balance} = {}) {
    const open = () => { const g = core.createGame({data, difficulty, seed, start: id, practice: true, ...(balance && {balance}), ...BUILDS[build]}); return g; };
    const log = [], at = [], given = []; let g = open(), pilot = finder(), first = 0, hits = 0, most = 0, tried = 0, worst = 0, spans = [], from = 0;
    const fly = input => {
        if (build === 'bare') for (const item of g.items) item.on = false;
        const was = g.stage; g.lives = 9; g.step(input); let hit = false;
        for (let i = 0; i < g.eventCount; i++) if (g.events[i].type === 'playerHit') hit = true;
        g.drain(); if (g.stage !== was) { spans.push(Math.round(g.time - from)); from = g.time; } return hit;
    };
    const going = () => g.time < limit && g.state !== 'done' && g.state !== 'over' && (!one || g.stage.id === id);
    while (going()) {
        const {move, climb, fire, tap, shift, fuse, heard, power} = pilot.fly(g), input = {move, climb, drag: 0, lift: 0, fire, tap, shift, fuse, heard, power}, part = g.stage; log.push(input);
        if (!fly(input)) { if (tried && log.length > worst + 600) { tried = 0; pilot = finder(); } let n = 0; for (const b of g.bullets) if (b.on) n++; if (n > most) most = n; continue; }
        const now = log.length; if (now > worst + 60) { tried = 0; first++; worst = now; at.push(`${part.id}:${part.boss || part.kind}@${g.stageTime.toFixed(0)}=${blame(g)}`); }
        if (tried >= tries) { hits++; given.push(`${at.at(-1)}(${g.ship.x.toFixed(0)},${g.ship.y.toFixed(0)})`); tried = 0; worst = now; continue; }
        log.length = Math.max(0, now - Math.round(BACK[(tried + 5 * Math.floor(tried / WAYS.length)) % BACK.length] / core.STEP)); g = open(); spans = []; from = 0; for (const input of log) fly(input); pilot = finder(WAYS[tried++ % WAYS.length]);
    }
    spans.push(Math.round(g.time - from)); return {done: g.state === 'done' || one && g.stage.id !== id, hits, first, at: given, firsts: at, time: g.time, most, spans, log};
}
module.exports = {finder, flight, BUILDS};
if (require.main === module) {
    const [stages = '.', difficulties = 'calm,drift,fever,abyss', seeds = '3', build = 'bare'] = process.argv.slice(2), SEEDS = seeds.includes(',') ? seeds.split(',').map(Number) : null;
    for (const s of [...data.STAGES, ...data.ASIDE]) if (new RegExp(stages).test(s.id)) for (const d of difficulties.split(',')) {
        const all = Array.from({length: SEEDS ? SEEDS.length : +seeds}, (_, i) => flight(s.id, d, SEEDS ? SEEDS[i] : i + 1, build, {one: !!s.aside}));
        console.log(s.id.padEnd(5), d.padEnd(6), build, 'done', all.filter(r => r.done).length, 'time', all.map(r => Math.round(r.time)).join('/'), 'hits', all.map(r => r.hits).join('/'), 'first', all.map(r => r.first).join('/'), 'most', Math.max(...all.map(r => r.most)), 'parts', all[0].spans.join('+'), all.flatMap(r => r.at).slice(0, 8).join(' '));
    }
}

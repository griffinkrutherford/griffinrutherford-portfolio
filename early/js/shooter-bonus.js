/*
 * The bonus levels of Kaleidovoid: one after every second world. Pure data and pure rules; the tunnels are in shooter-tunnels.js.
 * They are flown inside a wormhole. Everything comes out of the depth in the middle and grows as it nears the wall; what is still
 * deep down cannot be hit yet. Nobody shoots there and nothing can be lost: dancers can be shot or simply caught. They dance, and between them captors come in pairs that hold two different fighters.
 * Shoot both down and the two are at your side; fused, the new one flies ahead, so that there is room for the next pair.
 * At the end everybody who is yours comes back in a row, and two of them go with you. Hit everything, and a double waits there too.
 * Over all five levels every fusion of two different fighters is made once.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBonus = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, hypot, PI, min} = Math, TAU = PI * 2;
    /* A train of dancers, two trains that mirror each other, and a ring that opens all at once. */
    const w = (at, path, n = 8, gap = .28) => ({at, role: 'dancer', path, n, gap});
    const both = (at, path) => [w(at, path, 4, .32), w(at, '~' + path, 4, .32)];
    const RING = [0, 1, 2, 3, 4, 5, 6, 7], ring = (at, path) => ({at, role: 'dancer', path: path + 0, fan: RING.map(i => path + i), n: 8, gap: 0});

    /* after: the stage it follows. pairs: who hangs from each pair of captors. double: what a perfect round adds. */
    const LEVELS = [
        {id: 'bonus1', world: 'f1', after: '2-B', name: 'Paper Lantern Festival', pairs: ['star+crab', 'star+book', 'crab+book'], double: 'star+star',
            waves: [ring(.8, 'ring'), ...both(8, 'swirl'), w(15, 'ripple'), ...both(22.5, 'spring')]},
        {id: 'bonus2', world: 'f2', after: '4-B', name: 'Candy Aurora', pairs: ['star+moth', 'crab+moth', 'book+moth'], double: 'moth+moth',
            waves: [...both(.8, 'spring'), ring(7.4, 'breath'), ...both(14.6, 'loop'), w(21.6, 'star')]},
        {id: 'bonus3', world: 'f3', after: '6-B', name: 'Coral Carnival', pairs: ['star+bell', 'crab+ring', 'bell+ring'], double: 'crab+crab',
            waves: [w(.8, 'swirl'), ring(8.4, 'bloom'), ...both(15.6, 'ripple'), ring(23, 'ring')]},
        {id: 'bonus4', world: 'f4', after: '8-B', name: 'Stained-Glass Garden', pairs: ['star+ring', 'book+bell', 'moth+ring'], double: 'ring+ring',
            waves: [ring(.8, 'bloom'), ...both(8, 'star'), ring(15.6, 'breath'), ...both(22.6, 'swirl')]},
        {id: 'bonus5', world: 'f5', after: '10-B', name: 'Fireworks Harbor', pairs: ['crab+bell', 'book+ring', 'moth+bell'], double: 'bell+bell',
            waves: [ring(.8, 'breath'), ring(7.6, 'ring'), ...both(14.8, 'star'), ring(22.2, 'bloom')]}
    ];
    /* The middle of the tunnel, and how big things are there: full size from NEAR on, a quarter in the depth. */
    const MIDDLE = {x: 90, y: 96}, NEAR = 50, REACH = .5, sizeAt = (x, y) => min(1, .25 + .75 * hypot(x - MIDDLE.x, y - MIDDLE.y) / NEAR);
    /* Out of the depth, `turns` round the tunnel, and past the eye, or back into the depth. far: how far from the middle, for each part of the way. */
    function round(start, turns, far, back = false) {
        const points = [], steps = 28 + turns * 32 | 0, put = (r, a) => points.push([MIDDLE.x + r * cos(a), MIDDLE.y + r * sin(a)]), end = start + turns * TAU;
        for (let i = 0; i < 12; i++) put(far(0, start) * i / 12, start - (1 - i / 12) * 1.2);
        for (let i = 0; i <= steps; i++) { const k = i / steps, a = start + turns * TAU * k; put(far(k, a), a); }
        for (let i = 1; i <= 12; i++) put(back ? far(1, end) * (1 - i / 12) : far(1, end) + (200 - far(1, end)) * i / 12, end + i / 12 * (back ? 1.2 : .5));
        return points;
    }
    /* These lie beside the paths of all other stages, so no name may be one of theirs. */
    const DOWN = PI / 2, star = n => (k, a) => 46 + 11 * cos(n * a);
    const PATHS = {
        swirl: round(DOWN, 1.9, () => 55), spring: round(0, 2.2, k => 14 + 62 * k), ripple: round(PI, 1.7, star(8)), star: round(0, 1.7, star(5)), loop: round(DOWN, 1.9, (k, a) => 42 - 15 * cos(2 * a)),
        /* The captors keep opposite each other. */
        escort: round(PI, 1.25, () => 52, true), partner: round(0, 1.25, () => 52, true)
    };
    for (const i of RING) {
        const a = i / 8 * TAU;
        PATHS[`ring${i}`] = round(a, 1, () => 54); PATHS[`bloom${i}`] = round(a, 1, k => 44 + 13 * cos(k * TAU * 3)); PATHS[`breath${i}`] = round(a, .6, k => 40 + 17 * cos(k * TAU * 2));
    }

    /* The places themselves; `tune` is one of the tunes that are there. The game gives each its tunnel. */
    const PLACES = [
        {name: 'Paper Lantern Festival', line: 'Every lantern is a wish. Some of them wished for you.', bpm: 112, tune: 'w1', palette: {primary: '#c02a58', secondary: '#c0681c', hues: ['#ffe27a', '#ff9ad8'], bullet: '#ff6a5a', dark: '#12083a'}},
        {name: 'Candy Aurora', line: 'The northern lights, if they were sticky.', bpm: 116, tune: 'w3', palette: {primary: '#c0287c', secondary: '#1478b0', hues: ['#aaffd8', '#ffb0dc'], bullet: '#ff5a90', dark: '#1a0a40'}},
        {name: 'Coral Carnival', line: 'You must be at least one bubble tall to ride.', bpm: 126, tune: 'w5', palette: {primary: '#0c7a94', secondary: '#c03a50', hues: ['#ffd27a', '#ff9ae0'], bullet: '#ff6a4a', dark: '#04203a'}},
        {name: 'Stained-Glass Garden', line: 'Please water the windows.', bpm: 120, tune: 'w2', palette: {primary: '#6a2cb8', secondary: '#1c8a48', hues: ['#9ff4ff', '#ffc46a'], bullet: '#ff5a8a', dark: '#0c0820'}},
        {name: 'Fireworks Harbor', line: 'The last one is always for the people going home.', bpm: 108, tune: 'w4', palette: {primary: '#2a3ab0', secondary: '#b03080', hues: ['#a0f4ff', '#ffe08a'], bullet: '#ff6a8a', dark: '#060a38'}}
    ].map(({tune, ...facts}, i) => ({id: `f${i + 1}`, ...facts, music: tune, bossMusic: tune, looks: {dancer: `f${i + 1}-dancer`, captor: `f${i + 1}-captor`}}));

    /* The journey with the bonus levels in it. The stages themselves stay as they are. */
    function join(stages) {
        const list = stages.map(s => ({...s}));
        for (const level of LEVELS) {
            const at = list.findIndex(s => s.id === level.after), before = list[at];
            list.splice(at + 1, 0, {...level, kind: 'bonus', home: before.world, intensity: .7, next: before.next}); before.next = level.id;
        }
        return list;
    }

    const PASSES = 3, SPEED = 68, FUSES_IN = 7, SHOWN = 1.5, TIME = 12, ROW = 182, ROOM = 28;

    /* fair: what a bonus level knows. sign: the pair in the picture. row: who waits to be chosen at the end. */
    function create(g, {ship, spawn, follow, emit, flank, OFF, OWN}) {
        const pair = [null, null], passes = [0, 0];
        const fair = g.fair = {on: false, at: -1, sign: '', t: 0, row: [], choosing: false, time: 0, left: 0, done: false, perfect: false};
        let ahead = [], wait = 0, alone = true;
        const send = (kind, mine = false) => ahead.push({kind, mine, x: MIDDLE.x, y: MIDDLE.y, tx: 90, armed: false, gone: false});

        function begin(stage) {
            Object.assign(fair, {on: stage.kind === 'bonus', at: -1, sign: '', t: 0, choosing: false, time: 0, left: 0, done: false, perfect: false}); fair.row.length = 0; ahead = []; wait = 1.2; pair.fill(null);
            if (!fair.on) return;
            alone = false; g.dancers = stage.pairs.length * 2; for (const wave of stage.waves) g.dancers += wave.n;
        }
        function empty() { g.wings.fill(''); ship.ships = 1; flank.settle(); }
        function bring() {
            fair.at++; fair.sign = g.stage.pairs[fair.at]; fair.t = 0;
            fair.sign.split('+').forEach((kind, i) => {
                const e = pair[i] = spawn('captor', -1); if (!e) return;
                e.hp = 2; e.cargo = kind; e.dancer = true; passes[i] = 1; follow(e, i ? 'partner' : 'escort', SPEED);
            });
        }
        /* A captor at the end of its way comes round again. */
        function again(e) {
            const i = pair.indexOf(e); if (!fair.on || i < 0 || passes[i] >= PASSES) return false;
            passes[i]++; follow(e, i ? 'partner' : 'escort', SPEED); return true;
        }
        function tick(dt, danced) {
            fair.t += dt;
            if (!alone) { // those who came with you fly ahead, so that both places are free; they wait at the end
                alone = true; if (ship.ships > 1) { for (let i = 0; i < ship.ships - 1; i++) send(g.wings[i] || OWN, true); emit('ahead', ship.x, ship.y); empty(); }
            }
            if (fair.choosing) { choose(dt); return; }
            if (fair.at >= 0 && fair.sign) {
                for (let i = 0; i < 2; i++) if (pair[i] && (pair[i].state === OFF || pair[i].cargo === '')) pair[i] = null;
                if (pair[0] || pair[1] || flank.adrift()) { wait = 0; return; }
                wait += dt;
                if (g.fusable) { fair.left = FUSES_IN - wait; if (wait > FUSES_IN) flank.fuse(); return; }
                if (g.time - g.bornAt < SHOWN || wait < .6) return;
                for (let i = 0; i < ship.ships - 1; i++) send(g.wings[i] || OWN);
                if (ship.ships > 1) emit('ahead', ship.x, ship.y);
                empty(); fair.sign = ''; wait = .7; return;
            }
            if ((wait -= dt) > 0) return;
            if (fair.at + 1 < g.stage.pairs.length) { bring(); return; }
            if (!danced()) return;
            fair.perfect = g.danced >= g.dancers; if (fair.perfect) send(g.stage.double);
            fair.row = ahead; fair.choosing = true; fair.time = TIME; fair.row.forEach((d, i) => { d.tx = 90 + (i - (fair.row.length - 1) / 2) * ROOM; });
            if (fair.row.length > 2) emit('choose', 90, ROW);
        }
        function take(d) { d.gone = true; if (g.hull) { flank.free(d.kind, d.x, d.y); return; } if (d.kind === OWN) emit('rescue', d.x, d.y, 0, '', ship.ships + 1); else emit('captured', d.x, d.y, d.mine ? 0 : 1, d.kind); flank.join(d.kind); } // value 0: nothing new
        function choose(dt) {
            const {row} = fair, all = row.length <= 2; let here = true;
            for (const d of row) { if (d.gone) continue; const k = min(1, dt * 2.6); d.x += (d.tx - d.x) * k; d.y += (ROW - d.y) * k; if (d.y < ROW - 3) here = false; }
            if (here) fair.time -= dt;
            const places = min(2, row.length), taken = () => row.reduce((n, d) => n + d.gone, 0);
            for (const d of row) {
                if (d.gone || taken() >= places || ship.dead > 0) continue;
                const on = abs(d.x - ship.x) < 9 && abs(d.y - ship.y) < 11;
                if (!on) d.armed = here; else if (d.armed || fair.time < TIME - 1.2) take(d);
            }
            // Nobody is left behind by accident: those who came with you first, then the newest.
            if (all && here || fair.time <= 0) for (const d of all ? row : [...row.filter(d => d.mine), ...row.filter(d => !d.mine).reverse()]) if (!d.gone && taken() < places) take(d);
            if (taken() < places) return;
            for (const d of row) if (!d.gone && d.kind === OWN) g.lives++; // your own ships go back to the reserve
            fair.done = true; fair.choosing = false;
        }
        return {begin, again, tick};
    }
    return {LEVELS, PLACES, PATHS, MIDDLE, REACH, sizeAt, join, create, ROW};
});

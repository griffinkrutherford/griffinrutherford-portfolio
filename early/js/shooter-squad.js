/*
 * The fighters at the ship's side in Kaleidovoid. Pure logic, played by shooter-core.js; shooter-squad-look.js draws them.
 * One rule for all of them: shoot a captor down, and what it carries flies beside you, up to two. That may be your own ship, which it
 * snared, or a fighter from its world. Only the orb in the middle ship can be hit: everything passes through its hull, its wings and the others.
 * They stay for the whole journey. Two fighters can be fused into one: another kind of fighter, on one wing, and the other is free.
 *
 * Every fighter fires what the ship fires, power-ups and mixtures included, and has one trait more. A trait is made of these pieces:
 *   extra, spin   more shots of the same sort: [across, along, angle, side], and how fast they turn round
 *   dart          every so many seconds of firing, slow shots that find somebody: angles, and `more` for the shot itself
 *   plate         held before your ship: stops one enemy shot at each place, then rests; `then`: what becomes of it (shot, dart, link, gift)
 *   chain, link   the chain waits longer; near misses count as links of it
 *   ring          so many links of the chain send out a ring of stars
 *   reach, scatter, stretch   draws items in from so far; a caught item bursts into so many; power-ups last so much longer
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-powers.js'), require('./shooter-k1-stages.js'), require('./shooter-k2-stages.js'), require('./shooter-k5-stages.js')); else root.ShooterSquad = make(root.ShooterPowers, root.ShooterK1Stages, root.ShooterK2Stages, root.ShooterK5Stages);
})(typeof self !== 'undefined' ? self : this, function (Powers, k1, k2, k5) {
    'use strict';

    const {max, min, abs, hypot, PI} = Math, UP = -PI / 2, OWN = 'own', WAITS = 9, WAVES = 1.1, ORB = 2; // ORB: the radius of the light in the ship's middle, the one place where anything can be hit
    const DART = {look: 'moth', tail: 4, inks: ['#ffffff', '#ffb45a', '#c0501c'], home: 4.5, wait: .12, life: 2.6};
    const FRONT = [[0, -11]], BOTH = [[-7, -10], [7, -10]];
    const FAMILIES = {
        star: {name: 'Starfish', look: 'w1-grunt', line: 'Fires two shots instead of one.', extra: [[5, 0, .05, 1]]},
        crab: {name: 'Crab', look: 'w2-heavy', line: 'Also fires to both sides.', extra: [[-6, 6, -1.35, -1], [6, 6, 1.35, 1]]},
        book: {name: 'Book', look: 'w3-grunt', line: 'Its cover stops a shot, then needs four seconds.', plate: {at: FRONT, rest: 4}},
        moth: {name: 'Butterfly', look: 'w4-wing', line: 'Lets go of a slow dart that finds somebody.', dart: {every: 1.3, at: [0]}},
        bell: {name: 'Bell', look: 'w5-wing', line: 'Your chain waits three seconds longer.', chain: 3},
        ring: {name: 'Ring', look: 'w6-heavy', line: 'Draws items in from far away.', reach: 95}
    };
    const FUSED = {
        'star+crab': {name: 'Pinwheel', line: 'Four more shots that turn round and round.', extra: [[0, 0, .3, 1], [0, 0, 1.87, 1], [0, 0, 3.44, 1], [0, 0, 5.01, 1]], spin: 2.2},
        'star+book': {name: 'Pop-Up Book', line: 'Two covers. What they stop goes back up.', plate: {at: BOTH, rest: 3, then: 'shot'}},
        'star+moth': {name: 'Sparkler', line: 'Three darts at a time, spread wide.', dart: {every: 1.4, at: [-.7, 0, .7]}},
        'star+bell': {name: 'Chime', line: 'Every sixth link of the chain sends out a ring of stars.', chain: 1, ring: {every: 6, n: 10}},
        'star+ring': {name: 'Lucky Star', line: 'Draws items in. Each one you catch bursts into stars.', reach: 95, scatter: 16},
        'crab+book': {name: 'Gatekeeper', line: 'A gate on each side stops shots again and again.', plate: {at: [[-12, -4], [12, -4], [0, -12]], rest: 3}},
        'crab+moth': {name: 'Dragonfly', line: 'Darts leave to both sides and close in.', dart: {every: 1, at: [-1.5, 1.5], more: {speed: .8, home: 6}}},
        'crab+bell': {name: 'Castanets', line: 'Near misses are links of the chain.', chain: 1, link: true},
        'crab+ring': {name: 'Merry-Go-Round', line: 'Two hoops swing out to the sides and come home.', dart: {every: .9, at: [-1.45, 1.45], more: {look: 'glow', tail: 3, inks: ['#ffffff', '#ff9ac8', '#a83a7a'], home: 0, curl: 3.4, pass: 99, life: 1.6, speed: .55}}, reach: 60},
        'book+moth': {name: 'Paper Crane', line: 'A shot it stops unfolds into a dart.', plate: {at: BOTH, rest: 2.5, then: 'dart'}},
        'book+bell': {name: 'Music Box', line: 'Every shot it stops is a link of the chain.', plate: {at: BOTH, rest: 2.2, then: 'link'}, chain: 1},
        'book+ring': {name: 'Guest Book', line: 'Ten stopped shots make a power-up.', plate: {at: BOTH, rest: 2.2, then: 'gift'}, reach: 60},
        'moth+bell': {name: 'Night Bell', line: 'Its dart goes from one foe to the next.', dart: {every: 1.5, at: [0], more: {pass: 4, home: 8, life: 3.4, look: 'firefly', inks: ['#fffde0', '#ffe05a', '#a8741c']}}, chain: 1},
        'moth+ring': {name: 'Peacock', line: 'Its dart opens into feathers where it lands.', dart: {every: 1.5, at: [0], more: {look: 'bud', inks: ['#ffffff', '#6af0d0', '#2a5ad0'], burst: {n: 8, speed: 120, piece: {look: 'leaf', inks: ['#ffffff', '#6af0d0', '#2a5ad0'], life: .5, force: .3}}}}},
        'bell+ring': {name: 'Hourglass', line: 'Power-ups and mixtures last half as long again.', stretch: 1.5, chain: 1},
        'star+star': {name: 'Double Starfish', line: 'Fires four shots.', extra: [[5, 0, .05, 1], [-7, 2, -.16, -1], [11, 2, .2, 1]]},
        'crab+crab': {name: 'Double Crab', line: 'Fires to both sides, twice.', extra: [[-6, 6, -1.35, -1], [6, 6, 1.35, 1], [-6, 6, -.8, -1], [6, 6, .8, 1]]},
        'book+book': {name: 'Double Book', line: 'Two covers, ready again in two seconds.', plate: {at: BOTH, rest: 2}},
        'moth+moth': {name: 'Double Butterfly', line: 'Two darts, more often.', dart: {every: .9, at: [-.4, .4]}},
        'bell+bell': {name: 'Double Bell', line: 'Your chain waits six seconds longer.', chain: 6},
        'ring+ring': {name: 'Double Ring', line: 'Draws items in from anywhere.', reach: 400}
    };
    const KINDS = Object.keys(FAMILIES), ORDER = Object.keys(FUSED), FIGHTERS = {[OWN]: {name: 'Your ship', line: 'Fires as you do.'}};
    for (const [id, f] of [...Object.entries(FAMILIES), ...Object.entries(FUSED)]) FIGHTERS[id] = Object.freeze({...f, ...(f.dart && {dart: {...f.dart, spec: made({...DART, ...f.dart.more})}})});
    function made({burst, ...more}) { return Powers.spec({...more, ...(burst && {burst: {...burst, piece: Powers.spec(burst.piece)}})}); }
    const fusion = (a, b) => FAMILIES[a] && FAMILIES[b] ? KINDS.indexOf(a) <= KINDS.indexOf(b) ? `${a}+${b}` : `${b}+${a}` : '';
    /* Who hangs from the first captor of a stage: something new in each of the first six worlds, then old friends. */
    const CARGO = {...k1.CARGO, ...k2.CARGO, ...k5.CARGO, '1-1': 'star', '1-2': 'star', '2-1': 'crab', '2-2': 'crab', '2-2+': 'star', '3-1': 'book', '4-1': 'moth', '4-2': 'crab', '5-1': 'bell', '5-2': 'book', '5-2+': 'moth', '6-1': 'ring', '6-2': 'bell', '7-1': 'moth', '8-1': 'ring', '9-1': 'crab', '10-1': 'moth', '11-1': 'bell', '12-1': 'book', '13-1': 'star', 'k3a-1': 'moth', 'k3b-1': 'book', 'k3c-1': 'ring', 'k4a-1': 'crab', 'k4b-1': 'bell', 'k4c-1': 'moth', 'k4d-1': 'star'};
    /* What a player who comes this far usually has: for a run that starts in the middle. */
    const USUAL = [[], ['star'], ['star', 'crab'], ['star+crab', 'book'], ['star+crab', 'book+moth'], ['star+crab', 'book+moth'], ['moth+bell', 'book+ring']];
    const usual = world => USUAL[min(USUAL.length, +world.slice(1) || USUAL.length) - 1];
    /* Who continues gets back what they had when the stage began, or the usual set for that world if it is stronger. A fused ship counts for its two parts, your own for a little less than a captured one. */
    const strength = wings => wings.reduce((sum, kind) => sum + (kind === OWN ? .9 : kind.split('+').length), 0);
    const stronger = (had, world) => { const set = usual(world); return strength(had) >= strength(set) ? had : set; };

    const STAR = Powers.spec({look: 'gem', inks: ['#ffffff', '#ffd25a', '#c0601c'], life: .55, force: .3, pass: 1}), BACK_UP = Powers.spec({look: 'pane', inks: ['#ffffff', '#ff8a6a', '#a02a3a'], life: 1.4});

    function create(g, {W, WING, SHOT_SPEED, LEFT, RIGHT, powers, emit, gain, link, drop}) {
        const {ship} = g, wings = g.wings = ['', ''], clocks = [0, 0], plates = g.plates = Array.from({length: 6}, () => ({on: false, x: 0, y: 0, rest: 0, wing: 0}));
        const strays = g.strays = Array.from({length: 3}, () => ({on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, shown: 0, kind: OWN, waits: false})) /* shown: so long in the picture */;
        let stopped = 0;
        const acts = g.acts = [-9, -9], passed = g.passed = [-9, -9]; g.bornAt = -9; g.bornOf = ['', '']; // for the picture: when each one last used its trait, when something last went through it, when two became one, and which two
        g.reach = 0; g.fusable = '';

        const fighter = i => FIGHTERS[i < ship.ships - 1 ? wings[i] || OWN : OWN], at = i => i < ship.ships >> 1 ? i : i + 1; // the place of a wing in the row
        const across = i => (at(i) - (ship.ships >> 1)) * WING, wingX = i => ship.x + across(i);
        /* The place in the row whose ship this is: a wing, or -1 for the one that is flown. */
        const wingAt = place => place === ship.ships >> 1 ? -1 : place < ship.ships >> 1 ? place : place - 1;
        function settle() {
            g.reach = 0; g.stretch = 1; g.patience = 0; let n = 0, high = 0;
            for (const o of plates) o.on = false;
            for (let i = 0; i < ship.ships - 1; i++) {
                const f = fighter(i); g.reach = max(g.reach, f.reach || 0); g.stretch = max(g.stretch, f.stretch || 1); g.patience += f.chain || 0;
                for (const [dx, dy] of f.plate?.at || []) { const o = plates[n++]; o.on = true; o.dx = dx; o.dy = dy - high; o.wing = i; }
                if (f.plate) high = 6; // a second one holds its covers above the first one's
            }
            g.fusable = ship.ships === 3 ? fusion(wings[0], wings[1]) : '';
        }

        function join(kind) {
            if (g.hull) return false; // it flies alone
            const n = ship.ships - 1;
            if (n < 2) {
                wings[n] = kind; ship.ships++;
                if (!g.rules?.wrap && !g.out) ship.x = max(LEFT + WING, min(RIGHT - (ship.ships > 2 ? WING : 0), ship.x));
            } else if (kind === OWN) g.lives++;
            else if (wings.includes(OWN) || wings.includes('')) { wings[wings[0] === OWN || !wings[0] ? 0 : 1] = kind; g.lives++; } // your own ship goes back to the reserve
            else return false;
            settle();
            return true;
        }
        function fuse() {
            const id = g.fusable; if (!id || ship.dead > 0) return;
            g.bornOf = [wings[0], wings[1]]; wings[0] = id; wings[1] = ''; ship.ships = 2; g.bornAt = g.time; acts.fill(-9); ship.safe = max(ship.safe, .8); settle();
            emit('fuse', ship.x, ship.y, ORDER.indexOf(id), id);
        }
        const stray = () => strays.find(s => !s.on) || strays[0];
        /* A captor has fallen: what it held comes to you by itself. */
        function free(kind, x, y) { Object.assign(stray(), {on: true, kind, x, y, vx: 0, vy: 0, t: 0, shown: 0, waits: false}); }
        /* With the ship that flies alone nobody stays: it is thanked with a wave, and off they go. */
        function homeward(s, dt) {
            if (!s.waits) { s.waits = true; s.t = 0; if (s.kind === OWN) { g.lives++; emit('rescue', s.x, s.y, gain(1000), 'home', 1); } else emit('captured', s.x, s.y, gain(1000), s.kind); }
            if (s.t > WAVES) { s.y -= (40 + (s.t - WAVES) * 220) * dt; if (s.y < -18) s.on = false; }
        }
        function drift(dt) {
            for (const s of strays) {
                if (!s.on) continue;
                s.t += dt; if (s.y > 14) s.shown += dt;
                if (ship.dead > 0) continue;
                const place = s.waits ? ship.x > W - 40 ? -2 : 2 : ship.ships > 1 ? 1 : -1, tx = ship.x + place * WING, d = hypot(tx - s.x, ship.y - s.y), go = 110 * dt;
                if (d > go && !(g.hull && s.waits)) { s.x += (tx - s.x) / d * go; s.y += (ship.y - s.y) / d * go; if (!s.waits) continue; }
                if (g.hull) { homeward(s, dt); continue; }
                if (join(s.kind)) {
                    s.on = false;
                    if (s.kind === OWN) emit('rescue', ship.x, ship.y, gain(1000), '', ship.ships);
                    else emit('captured', ship.x, ship.y, gain(1000), s.kind);
                } else if (!s.waits) { s.waits = true; s.t = 0; }
                if (s.on && s.waits && (!g.fusable || s.t > WAITS || g.state === 'clear')) { s.on = false; ship.halo = true; emit('rescue', ship.x, ship.y, gain(3000), 'thanks', ship.ships); } // no place for it: it leaves you its shield
            }
        }

        /* Something dangerous at x,y: whoever it goes through at your side shimmers. */
        function pass(x, y, rx, ry) { if (abs(y - ship.y) < 6 + ry) for (let i = 0; i < ship.ships - 1; i++) if (abs(x - wingX(i)) < 6 + rx) passed[i] = g.time; }

        /* What wing i sends out besides the shots every ship fires. */
        function fire(i, x, y, volley) {
            const {extra, spin, dart} = fighter(i);
            if (extra) for (const [dx, dy, angle, side] of extra) powers.launch(x + dx, y - 9 + dy, UP + angle + (spin ? g.time * spin : 0), side, volley);
            if (dart && g.time - clocks[i] >= dart.every) { clocks[i] = acts[i] = g.time; for (const a of dart.at) { const s = powers.piece(x, y - 8, UP + a, SHOT_SPEED * .6 * dart.spec.speed, dart.spec); if (s) { s.side = a < 0 ? 1 : -1; s.weight = .7; } } }
        }
        function tick(dt) { for (const o of plates) if (o.on) { o.x = ship.x + o.dx; o.y = ship.y + o.dy; if (o.rest > 0) o.rest -= dt; } }
        /* Has a plate stopped this shot? */
        function stops(b) {
            if (abs(b.y - ship.y) > 24 || ship.dead > 0 || ship.taken > 0) return false;
            for (const o of plates) {
                if (!o.on || o.rest > 0 || abs(b.y - o.y) > 5 || abs(b.x - o.x) > 7) continue;
                const {plate} = fighter(o.wing); if (!plate) { o.on = false; continue; } // whoever held it is gone
                const {rest, then} = plate; o.rest = rest * g.tune.covers; acts[o.wing] = g.time; b.on = false; emit('deflect', b.x, b.y);
                if (then === 'shot') powers.piece(o.x, o.y, UP, SHOT_SPEED, BACK_UP);
                if (then === 'dart') powers.piece(o.x, o.y, UP, SHOT_SPEED * .6, CRANE);
                if (then === 'link') link();
                if (then === 'gift' && ++stopped % 10 === 0) drop(o.x, max(40, o.y - 90));
                return true;
            }
            return false;
        }
        function linked() { for (let i = 0; i < ship.ships - 1; i++) { const {ring} = fighter(i); if (ring && g.chain % ring.every === 0) { acts[i] = g.time; powers.scatterFrom({n: ring.n, speed: 150, piece: STAR}, wingX(i), ship.y - 6, g.time, -1, -1); } } }
        function grazed() { for (let i = 0; i < ship.ships - 1; i++) if (fighter(i).link) { acts[i] = g.time; link(); return; } }
        function caught(x, y) { for (let i = 0; i < ship.ships - 1; i++) { const {scatter} = fighter(i); if (fighter(i).reach) acts[i] = g.time; if (scatter) powers.scatterFrom({n: scatter, speed: 170, piece: STAR}, x, y - 8, g.time, -1, -1); } }
        settle();
        return {join, fuse, free, pass, drift, fire, tick, stops, linked, grazed, caught, settle, wingAt, adrift: () => strays.some(s => s.on), clear() { for (const s of strays) s.on = false; }};
    }
    const CRANE = Powers.spec({...DART, look: 'leaf', inks: ['#ffffff', '#ffe0b0', '#b0603a']});
    return {create, KINDS, ORDER, FAMILIES, FUSED, FIGHTERS, CARGO, OWN, ORB, fusion, usual, stronger};
});

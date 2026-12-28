/*
 * The stranger bullets of Kaleidovoid, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 * A plain shot has no `kind`. These have one, and with it a shape (shooter-attacks-look.js), a motion and an answer:
 *   shy      a slow fluffy thing. Brush past it and it turns harmless
 *   skip     a flat stone. It bounces off the sides of the picture, twice
 *   rain     falls in a zigzag and turns on every beat
 *   seed     slows down, cracks, and opens into a flower of petals
 *   moon     large and slow, with splinters going round it
 *   gaze     an empty ring that follows you. Where it can rest on you it hardens, and for a moment it is stone
 *   waiter   stops in the air and stays there until you have moved a little; then it comes
 *   mimic    does, a moment later, what you did
 *   twins    two that mirror each other. The hollow one, without a glow, is not there
 *   letter   a letter that comes apart into its strokes
 *   bubble   carries three others. Shoot it early, and they are nothing; left alone it opens by itself
 *   thread   a tight line between two pins. The way is round it
 *   ribbon   draws a line behind itself and tries to close it; the line fades
 * Everything harmful is an ordinary bullet of the pool, so halos, power-ups, near misses and the pilot need no exceptions;
 * `safe` marks what cannot hurt. OWN says who throws what, world by world. Before a foe throws one it swells for a moment (BREW).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k1-attacks.js'), require('./shooter-k2-stages.js'), require('./shooter-k5-stages.js'), require('./shooter-k3.js'), require('./shooter-boss-own.js'), require('./shooter-static.js')); else root.ShooterAttacks = make(root.ShooterK1Attacks, root.ShooterK2Stages, root.ShooterK5Stages, root.ShooterK3, root.ShooterBossOwn, root.ShooterStatic);
})(typeof self !== 'undefined' ? self : this, function (k1, k2, k5, k3, bossOwn, host) {
    'use strict';

    const {sin, cos, abs, atan2, hypot, min, max, floor, ceil, PI} = Math, TAU = PI * 2, DOWN = PI / 2;
    const KINDS = ['shy', 'skip', 'rain', 'seed', 'moon', 'gaze', 'waiter', 'mimic', 'twins', 'letter', 'bubble', 'thread', 'ribbon'];
    const BREW = .55, LAG = 42, AT_ONCE = {gaze: 1, ribbon: 1, thread: 3, moon: 2, bubble: 2, letter: 9, waiter: 6, seed: 3, mimic: 5, twins: 5, rain: 9}, FULL = 50; // LAG: steps a mimic is behind; FULL: with so many in the air foes throw plain shots
    KINDS.push(...k1.KINDS, ...k2.KINDS, ...k5.KINDS); Object.assign(AT_ONCE, k1.AT_ONCE);
    const COUNTED = {thread: 'pin', letter: 'stroke', twins: 'twin'};
    /* Each world: how often a shot is one of these, and what each family throws; `late`: broken rocks and splitters leave something too. The first world stays gentle. */
    const OWN = {
        w1: {often: .2, grunt: 'shy', wing: 'shy', heavy: 'shy', courier: 'bubble'},
        w2: {often: .3, grunt: 'rain', wing: 'skip', heavy: 'moon', captor: 'rain', courier: 'bubble', splitter: 'shy'},
        w3: {often: .3, grunt: 'letter', wing: 'skip', heavy: 'moon', captor: 'letter', courier: 'bubble', splitter: 'twins', drifter: 'seed'},
        w4: {late: true, often: .32, grunt: 'seed', wing: 'shy', heavy: 'seed', captor: 'gaze', courier: 'bubble', splitter: 'twins', drifter: 'seed'},
        w5: {late: true, often: .32, grunt: 'twins', wing: 'rain', heavy: 'moon', captor: 'thread', courier: 'seed', splitter: 'waiter', drifter: 'ribbon'},
        w6: {late: true, often: .34, grunt: 'twins', wing: 'mimic', heavy: 'thread', captor: 'gaze', courier: 'bubble', splitter: 'waiter', drifter: 'thread'},
        w7: {late: true, often: .36, grunt: 'waiter', wing: 'mimic', heavy: 'moon', captor: 'gaze', courier: 'ribbon', splitter: 'seed', drifter: 'letter'},
        w8: {late: true, often: .3, grunt: 'waiter', wing: 'shy', heavy: 'moon', captor: 'gaze', courier: 'seed', splitter: 'waiter', drifter: 'gaze'},
        w9: {late: true, often: .34, grunt: 'letter', wing: 'waiter', heavy: 'bubble', captor: 'gaze', courier: 'seed', splitter: 'bubble', drifter: 'letter'},
        ...k1.OWN, ...k2.OWN, ...k5.OWN,
        w10: {late: true, often: .36, grunt: 'bubble', wing: 'ribbon', heavy: 'moon', captor: 'thread', courier: 'seed', splitter: 'twins', drifter: 'bubble'},
        w11: {late: true, often: .36, grunt: 'waiter', wing: 'twins', heavy: 'moon', captor: 'gaze', courier: 'letter', splitter: 'waiter', drifter: 'gaze'},
        w12: {late: true, often: .34, grunt: 'mimic', wing: 'twins', heavy: 'seed', captor: 'mimic', courier: 'letter', splitter: 'twins', drifter: 'waiter'},
        k4a: {late: true, often: .26, grunt: 'shy', wing: 'rain', heavy: 'seed', captor: 'thread', courier: 'bubble', splitter: 'seed', drifter: 'shy'},
        k4b: {late: true, often: .3, grunt: 'skip', wing: 'letter', heavy: 'twins', captor: 'ribbon', courier: 'waiter', splitter: 'skip', drifter: 'rain'},
        k4c: {late: true, often: .22, grunt: 'shy', wing: 'twins', heavy: 'letter', captor: 'mimic', courier: 'bubble', splitter: 'moon', drifter: 'shy'},
        k4d: {late: true, often: .24, grunt: 'waiter', wing: 'shy', heavy: 'seed', captor: 'thread', courier: 'moon', splitter: 'skip', drifter: 'waiter'},
        w13: {late: true, often: .4, grunt: 'mimic', wing: 'rain', heavy: 'moon', captor: 'ribbon', courier: 'gaze', splitter: 'waiter', drifter: 'thread'}
    };
    Object.assign(OWN, k3.OWN);
    /* Strokes as [x, y, x, y], small enough to be read as one letter. */
    const LETTERS = [[[-7, 8, 0, -8], [0, -8, 7, 8], [-4, 2, 4, 2]], [[-6, -8, -6, 8], [-6, -8, 6, -8], [-6, 0, 4, 0], [-6, 8, 6, 8]], [[-6, -8, -6, 8], [6, -8, -5, 0], [-5, 0, 6, 8]], [[-7, -8, 7, 8], [7, -8, -7, 8]], [[-6, -8, 6, -8], [0, -8, 0, 8]]];

    function create(g, {W, SHIP_Y, STEP, random, shoot, aim, nearX, emit, gain, link}) {
        const {ship} = g, past = new Float32Array(LAG);
        let at = 0, lastX = 90, moved = 0, group = 0, bubbles = 0;

        const count = kind => { const as = COUNTED[kind] || kind; let n = 0; for (const b of g.bullets) if (b.on && (!kind || b.kind === as)) n++; return n; };
        const far = (x, y, d) => hypot(nearX(x) - x, ship.y - y) > d;
        const line = (x0, y0, x1, y1, step, fn) => { const n = max(1, ceil(hypot(x1 - x0, y1 - y0) / step)); for (let i = 0; i <= n; i++) fn(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, i, n); };
        function one(kind, x, y, angle, speed, size = 1) { const b = shoot(x, y, angle, speed); if (b) { b.kind = kind; b.size = size; } return b; }
        const heading = (b, angle, speed) => { b.a = angle; b.vx = cos(angle) * speed; b.vy = sin(angle) * speed; };

        /* Sends one attack on its way. Speeds are those of drift; shoot() knows the difficulty. */
        function launch(kind, x, y, angle = aim(x, y), more = null) {
            let b;
            switch (kind) {
                case 'shy': one('shy', x, y, angle, 50, 3); break;
                case 'skip': b = one('skip', x, y, angle, 84, 2); if (b) b.n = 2; break;
                case 'rain': for (let i = -1; i <= 1; i++) { b = one('rain', x + i * 15, y, DOWN + .6, 62); if (b) { b.v = 1; b.u = floor(g.beat); } } break;
                case 'seed': b = one('seed', x, y, angle, 62, 2); if (b) b.v = 5 + g.level; break;
                case 'moon': {
                    b = one('moon', x, y, angle, 36, 5); if (!b) break; b.n = ++group;
                    for (let i = 0, n = 2 + (g.level > 1); i < n; i++) { const s = one('splinter', x, y, angle, 60); if (s) { s.mate = b; s.n = group; s.u = i / n * TAU; } }
                    break;
                }
                case 'gaze': b = one('gaze', x, y, angle, 40, 7); if (b) { b.safe = true; b.near = true; } break;
                case 'waiter': b = one('waiter', x, y, angle, 92, 2); break;
                case 'mimic': b = one('mimic', x, y, angle, 50, 2); if (b) b.u = b.vx; break;
                case 'twins': { // about the thrower, or about a line of the picture
                    const mid = more?.mid ?? x, side = random() < .5 ? 1 : -1;
                    b = one('twin', mid + side * abs(x - mid || 4), y, DOWN - side * abs(angle - DOWN), 66, 2);
                    b = one('false', mid - side * abs(x - mid || 4), y, DOWN + side * abs(angle - DOWN), 66, 2); if (b) { b.safe = true; b.near = true; }
                    break;
                }
                case 'letter': {
                    const strokes = LETTERS[floor(random() * LETTERS.length)]; group++;
                    strokes.forEach((s, i) => line(s[0], s[1], s[2], s[3], 7, (dx, dy, k, n) => {
                        const p = one('stroke', x + dx, y + dy, angle, 48); if (!p) return;
                        p.n = group * 8 + i; p.near = k > 0; p.u = 1.25; p.v = angle + (i - (strokes.length - 1) / 2) * .55;
                    }));
                    break;
                }
                case 'bubble': b = one('bubble', x, y, angle, 34, 8); if (b) b.wobble = .7; break;
                case 'thread': { // to: where the other pin is
                    const wide = max(-64, min(64, (more?.to ?? (x < 90 ? x + 44 : x - 44)) - x)), low = more?.low ?? 0; group++;
                    line(0, 0, wide, low, 5.5, (dx, dy, k, n) => { const p = one(k === 0 || k === n ? 'pin' : 'bead', x + dx, y + dy, DOWN, 50); if (p) { p.n = group; p.near = k > 0; } });
                    break;
                }
                case 'ribbon': b = one('ribbon', x, y, angle, 100, 2); if (b) { b.v = x < 90 ? -1 : 1; b.n = ++group; } break;
                default: if (k1.make[kind]) k1.make[kind]({one, shoot, g, random}, x, y, angle, more); else g.own.launch?.(kind, x, y, angle, more); // one that only this world knows
            }
        }

        /* Moves the mind of a bullet, before it moves itself. 1: it is gone (and only then is its place in the pool free); 2: it has been put where it belongs. */
        const MINDS = {
            skip(b) { if (b.n > 0 && (b.x < 5 && b.vx < 0 || b.x > W - 5 && b.vx > 0)) { b.n--; b.vx = -b.vx; b.a = atan2(b.vy, b.vx); emit('skip', b.x, b.y); } return 0; },
            rain(b) { const now = floor(g.beat); if (now !== b.u) { b.u = now; b.v = -b.v; heading(b, DOWN + b.v * .6, b.speed); } return 0; },
            seed(b, dt) {
                const k = max(.25, 1 - b.t * .62); heading(b, b.a, b.speed * k);
                if (b.t < 1.3) return 0;
                if (!far(b.x, b.y, 52)) return 1; // too close: it withers
                emit('open', b.x, b.y); for (let i = 0; i < b.v; i++) { const p = one('petal', b.x, b.y, b.a + (i + .5) / b.v * TAU, 52); if (p) p.turn = .35; }
                return 1;
            },
            splinter(b, dt) {
                const m = b.mate;
                if (!m.on || m.kind !== 'moon' || m.n !== b.n) { b.kind = 'petal'; b.mate = null; return 0; }
                b.u += 2.3 * dt; const c = cos(b.u) * 14, s = sin(b.u) * 14; b.x = m.x + c; b.y = m.y + s; b.vx = m.vx - s * 2.3; b.vy = m.vy + c * 2.3; return 2;
            },
            gaze(b, dt) {
                if (b.v > 0) { b.v += dt; b.safe = b.v < .55 || b.v > 1.5; return b.v > 1.7 ? 1 : 2; }
                const dx = nearX(b.x) - b.x, dy = ship.y - b.y, d = hypot(dx, dy) || 1, go = min(78, d * 3) / d; b.vx = dx * go; b.vy = dy * go;
                if (d < 13) b.u += dt; if (b.u > .5 || b.t > 4) { b.v = .001; b.vx = b.vy = 0; emit('gaze', b.x, b.y); }
                return 0;
            },
            waiter(b, dt) {
                if (b.v > 0) { b.v += dt; if (b.v < .4) return 2; if (!far(b.x, b.y, 46)) return 1; b.kind = 'gone'; heading(b, aim(b.x, b.y), b.speed * .95); return 0; }
                if (b.t < .55 && b.y < 178) { heading(b, b.a, b.speed * (1 - b.t * 1.5)); b.u = moved; return 0; }
                b.vx = b.vy = 0; if (moved - b.u > 60 || b.t > 5) { b.v = .001; emit('leave', b.x, b.y); } return 2;
            },
            mimic(b) { const v = b.u + past[at] * .8; b.vx = b.x < 8 && v < 0 || b.x > W - 8 && v > 0 ? 0 : v; return 0; },
            stroke(b) { if (b.t > b.u) { b.u = 99; if (b.y < SHIP_Y - 60) { heading(b, b.v, b.speed * 1.2); if (!b.near) emit('break', b.x, b.y); } } return 0; },
            bubble(b) {
                bubbles = 2; if (b.t < 3 && b.y < 158) return 0;
                if (!far(b.x, b.y, 56)) return 1;
                emit('pop', b.x, b.y); const a = aim(b.x, b.y); for (let i = -1; i <= 1; i++) shoot(b.x, b.y, a + i * .42, 62); return 1;
            },
            ribbon(b, dt) {
                if (b.t > .5) { b.turn = b.v * 2.3; } if (b.t > 2.9) return 1;
                if (floor(b.t / .066) !== floor((b.t - dt) / .066)) { const p = one('trail', b.x, b.y, b.a, 1); if (p) { p.vx = p.vy = 0; p.n = b.n; p.near = true; } }
                return 0;
            },
            trail(b) { b.safe = b.t > 1.2; return b.t > 1.5 ? 1 : 2; }
        };
        Object.assign(MINDS, k1.minds({g, one, far, heading, aim, emit}), bossOwn.minds({g}), host.minds({g})); // and those that only one boss has
        function mind(b, dt) { const own = MINDS[b.kind]; return own ? own(b, dt) : 0; }

        /* ---------- Who throws what ---------- */

        /* Asked before every shot of a foe: does it throw something of its own instead? It has to swell first. */
        function wants(e) {
            const own = OWN[g.world.id], kind = own[e.role]; if (!kind || e.brew > 0 || random() > own.often * (g.level ? 1 : .7) * (g.stage.kind === 'formation' ? 1.7 : 1) || count(kind) >= (AT_ONCE[kind] || 12) || count('') > (kind === 'ribbon' || kind === 'thread' ? 26 : FULL)) return false;
            if (g.stageTime < 3) return false;
            brew(e, kind); return true;
        }
        function brew(e, kind) { e.brew = BREW; e.what = kind; emit('brew', e.x, e.y, KINDS.indexOf(kind), e.role); }
        /* The foe lets go. `partner` is the other end of a thread. */
        function brewing(e, dt) {
            if ((e.brew -= dt) > 0) return; e.brew = 0;
            if (e.y > 178 || e.y > ship.y - 52 || e.y < 6 || ship.dead > 0 || g.state !== 'play') return;
            let to; if (e.what === 'thread') for (const o of g.enemies) { const d = abs(o.x - e.x); if (o !== e && o.state && o.y < 180 && abs(o.y - e.y) < 14 && d > 26 && d < 66) { to = {to: o.x, low: o.y - e.y}; break; } }
            const a = aim(e.x, e.y); launch(e.what, e.x, e.y + 5, max(DOWN - .75, min(DOWN + .75, a)), to);
        }
        /* What is left of a splitter, and of a rock. */
        function remains(e, half) { if (!OWN[g.world.id].late) return; if (half) { if (random() < .5) brew(half, 'waiter'); } else for (let i = -1; i <= 1; i += 2) launch('shy', e.x + i * 5, e.y, DOWN + i * .5); }

        return {
            launch, mind, wants, brewing, remains, count,
            begin() { at = 0; past.fill(0); lastX = ship.x; moved = 0; bubbles = 0; for (const e of g.enemies) e.brew = 0; for (const b of g.bullets) { b.kind = ''; b.safe = false; b.mate = null; } },
            /* Before the bullets move: what the ship has just done. */
            step() { const v = (ship.x - lastX) / STEP; past[at] = abs(v) > 400 ? 0 : v; at = (at + 1) % LAG; moved += abs(ship.x - lastX); lastX = ship.x; if (bubbles > 0) bubbles--; },
            /* A near miss: a shy one gives up. */
            brushed(b) { if (b.kind !== 'shy') return; b.safe = true; emit('brushed', b.x, b.y, gain(50 * g.multiplier)); },
            /* Has the ship's shot met a bubble? What it carried is nothing then. */
            pops(s) {
                if (!bubbles) return false;
                for (const b of g.bullets) if (b.on && b.kind === 'bubble' && abs(b.x - s.x) < 10 && abs(b.y - s.y) < 11) { b.on = false; link(); emit('pop', b.x, b.y, gain(150 * g.multiplier)); return true; }
                return false;
            }
        };
    }
    return {create, KINDS, OWN, BREW, LETTERS, plan: bossOwn.plan, leave: bossOwn.leave};
});

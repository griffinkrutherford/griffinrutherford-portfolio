/*
 * Charging in Kaleidovoid: hold the button, let go, and the ship and everybody beside it send out what they are. Pure logic, played by
 * shooter-core.js; shooter-charge-look.js draws it.
 *
 * Four levels. The first three need only time; the fourth, the ultimate, also a full meter (`full`), which fills while somebody is there,
 * faster while something is hit, and with every near miss. While light gathers the usual fire rests: that is the price.
 * What is sent out is a `strike`. It isn't a shot: rules about shots do not see it, and it never counts as one.
 * Each kind of ship has its own (KINDS): level II adds something, III moves in another way, IV is a small event of two to three seconds.
 *   own    a bolt of light; it leaves a standing line; it comes back from the top in two; a beam as long as the picture
 *   star   a spinning starfish; it comes apart into five; it flies a loop and comes home; five of them circle outward
 *   crab   two pincers that meet; and once more, higher, throwing what they caught; along the edges and across; a giant pair
 *   moth   a caterpillar that eats its way; it spins itself in and opens; a swarm that finds everybody; one great moth
 *   lone   a needle through armor and all; it draws a thread tight; it sews from one to the next; one stitch through everybody
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterCharge = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, abs, atan2, hypot, min, max, PI} = Math, TAU = PI * 2, UP = -PI / 2;
    const AT = [.5, 1.2, 2.2, 3.2], REST = .12, NAMES = ['', 'I', 'II', 'III', 'IV']; // REST: a press shorter than this doesn't stop the usual fire
    /* What a boss loses to all that is sent out at once: about what the usual fire would have done in that time and a little more. An ultimate is worth some seconds on top. */
    const WORTH = [0, .42, 1.45, 3.3, 10.8], RAW = 2.6, BLOW = [0, 3, 4, 6, 12];
    /* On the higher difficulties there is less time to fire, so a charge would shorten a boss by more than a fifth: per difficulty, and for the lone ship per boss as well. Found by measuring. */
    const LESS = [1, 1, .93, .85], LONE = {b1: [1, 1, 1, .93], b2: [1, 1, 1, .84], b5: [1, 1, .8, .78], b7: [1, 1, .86, .73]};
    const FILL = {idle: .010, busy: .018, near: .02, boss: 1.5, least: .5}; // least: so far it fills with nothing hit
    const KINDS = ['own', 'star', 'crab', 'moth', 'lone'], LASTS = {star: 2.7, crab: 4.9, moth: 3}; // seconds until the next partner's ultimate may follow
    /* Who has no charge of its own yet sends out what its first half would. */
    const kindOf = id => KINDS.includes(id) ? id : id ? id.split('+').find(k => KINDS.includes(k)) || 'own' : 'own';
    const smooth = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);

    function create(g, {W, H, WING, OFF, BACK, emit, hurt, back, hitBoss, restrained, wing, freeze, foeIn, worthOf}) {
        const {ship, boss} = g, strikes = Array.from({length: 72}, () => ({on: false, seen: [], path: []}));
        const c = g.charge = {t: 0, held: false, level: 0, full: 0, rose: -9, sent: -9, sentLevel: 0, was: 0, strikes, busy: false};
        let hitAt = -9, nearAt = -9, serial = 0; const turns = []; // ultimates of further partners, one after the other

        /* ---------- Hitting ---------- */

        function strike(kind, more) {
            const s = strikes.find(s => !s.on); if (!s) return null;
            const {seen, path} = s; seen.length = path.length = 0;
            return Object.assign(s, {on: true, kind, level: 1, x: 0, y: 0, x0: 0, y0: 0, vx: 0, vy: 0, a: UP, t: 0, life: 2, r: 5, side: 1, n: serial++, share: 0, bite: 0, rest: 0, count: 0, foe: null, step: 0, blow: 3, wing: -1, grow: 1, thin: false}, more, {seen, path});
        }
        const alive = e => e.state !== OFF && e.state !== BACK && e.y > -4 && !(g.rules.lamp && !g.lit(e.x, e.y));
        /* `inside(x, y, r)`: does the strike cover something this large there? again: seconds until the same foe can be hit once more. */
        function touch(s, inside, again = 9) {
            for (const e of g.enemies) {
                if (!alive(e) || !inside(e.x, e.y, 6)) continue;
                const at = s.seen.findIndex(o => o.n === e.n); if (at >= 0 && s.t - s.seen[at].t < again) continue;
                if (at >= 0) s.seen[at].t = s.t; else s.seen.push({n: e.n, t: s.t});
                if (e.role === 'word') back(e); else hurt(e, s.blow, e.x, e.y); s.count++;
            }
            if (!boss.on || boss.dying > 0 || boss.entering > 0 || s.share <= 0 || s.rest > s.t || restrained()) return;
            let best = null; for (const p of boss.parts) if (p.alive && !p.solid && inside(boss.x + p.x, boss.y + p.y, min(p.w, p.h) / 2 + 1) && (!best || p.open && !best.open || p.weak && !best.weak)) best = p;
            if (!best) { // what only answers to a touch (a sleeping eye, a latch) feels this one too; it costs the strike nothing
                const shut = boss.def.hit && boss.parts.find(p => p.alive && p.solid && inside(boss.x + p.x, boss.y + p.y, min(p.w, p.h) / 2 + 1)); if (!shut) return;
                s.rest = s.t + .25; hitBoss({x: boss.x + shut.x, y: boss.y + shut.y, p: {force: 1, big: 2}, weight: 1, hue: -1, loose: true, clean: true, charged: true, level: s.level}); return;
            }
            const much = min(s.share, s.bite || s.share); s.share -= much; s.rest = s.t + .1; s.count++;
            hitBoss({x: boss.x + best.x, y: boss.y + best.y, p: {force: much * (boss.tuned ? 1 : RAW), big: 2}, weight: 1, hue: -1, loose: true, clean: true, charged: true, level: s.level});
        }
        function wipe(inside) { let n = 0; for (const b of g.bullets) if (b.on && !b.safe && inside(b.x, b.y, b.size)) { b.on = false; if (n++ < 2) emit('deflect', b.x, b.y); } return n; }
        const round = (s, r = s.r) => (x, y, q) => hypot(x - s.x, y - s.y) < r + q;
        const near = (s, skip = s.seen) => { let best = null, least = 1e9; for (const e of g.enemies) if (alive(e) && e.role !== 'rock' && e.y > 2 && !skip.some(o => o.n === e.n)) { const d = hypot(e.x - s.x, e.y - s.y) * (1 + (e.n * 7 + s.n * 3) % 5 * .12); if (d < least) { least = d; best = e; } } return best; };
        const part = (n = 0) => { if (!boss.on || boss.dying > 0 || boss.entering > 0) return null; const p = boss.parts.find(p => p.alive && !p.solid && p.open) || boss.parts.find(p => p.alive && !p.solid) || boss.def.hit && (shut => shut[n % shut.length])(boss.parts.filter(p => p.alive && p.solid)); return p ? {x: boss.x + p.x, y: boss.y + p.y, r: min(p.w, p.h) / 2} : null; };
        const goal = s => { const e = s.foe && alive(s.foe) ? s.foe : s.foe = near(s); return e || part(); };
        function turn(s, to, most) { let d = (atan2(to.y - s.y, to.x - s.x) - s.a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; s.a += max(-most, min(most, d)); }
        const go = (s, speed, dt) => { s.x += cos(s.a) * speed * dt; s.y += sin(s.a) * speed * dt; };
        const trail = (s, most) => { s.path.push(s.x, s.y); if (s.path.length > most * 2) s.path.splice(0, 2); };
        const along = (path, r) => (x, y, q) => { for (let i = 0; i < path.length; i += 2) if (hypot(x - path[i], y - path[i + 1]) < r + q) return true; return false; };
        const gone = s => s.y < -12 || s.x < -14 || s.x > W + 14 || s.y > H + 14;

        /* ---------- What each of them does ---------- */

        const DOES = {
            /* The plain ship. */
            bolt(s, dt) {
                go(s, 470, dt); trail(s, s.level > 1 ? 20 : 14);
                touch(s, along(s.path, s.r));
                if (s.level === 3) {
                    if (s.y < 5 && !s.step) { s.on = false; for (const side of [-1, 1]) strike('bolt', {x: s.x, y: 6, a: PI / 2 - side * .62, level: 3, step: 1, r: 5, blow: s.blow, share: s.share / 2, life: 1.9, wing: s.wing}); return; }
                    if (s.step && (s.x < 5 || s.x > W - 5)) { s.a = PI - s.a; s.x = max(5, min(W - 5, s.x)); s.seen.length = 0; }
                }
                if (s.y < -70 || s.y > H + 70 || s.step && s.t > s.life) s.on = false;
            },
            line(s) { const {y0} = s, inside = (x, y, q) => abs(x - s.x) < 2 + q && y < y0; touch(s, inside, .3); wipe((x, y, q) => abs(x - s.x) < 1 + q && y < y0 - 8); },
            beam(s, dt) {
                s.x += (wing(s.wing) - s.x) * (s.thin ? 1 : min(1, dt * 2.5)); /* wide light follows softly */ s.y = ship.y - 10; s.grow = smooth(s.t / .3) * smooth((s.life - s.t) / .35); const r = s.r * s.grow, inside = (x, y, q) => abs(x - s.x) < r + q && y < s.y + 2;
                if (ship.dead > 0) { s.on = false; return; }
                if (s.grow > .3) { touch(s, inside, .2); wipe(inside); }
            },
            /* The starfish. */
            spin(s, dt) {
                if (s.level < 3) { s.y -= (s.level > 1 && s.t > .55 ? 90 : 170) * dt; if (s.level > 1 && (s.t > .95 || s.y < 40)) apart(s); }
                else { const u = s.t / s.life; s.x = s.x0 + (ship.x - s.x0) * u * u + s.side * 46 * sin(u * TAU); s.y = s.y0 + (ship.y - 8 - s.y0) * u * u - 196 * sin(u * PI); wipe(round(s, s.r - 1)); if (u > .5 && !s.step) { s.step = 1; s.seen.length = 0; } if (u >= 1) { apart(s, true); return; } }
                if (s.on) touch(s, round(s), .5);
            },
            spark(s, dt) { go(s, 165, dt); touch(s, round(s)); },
            orbit(s, dt) { const u = s.t / s.life, far = 18 + 118 * sin(u * PI) ** 1.3; s.a += dt * (2.2 - .9 * sin(u * PI)); /* five in a ring: faster, and they flicker */ s.x = ship.x + cos(s.a) * far; s.y = ship.y + sin(s.a) * far; touch(s, round(s), .35); wipe(round(s, s.r - 2)); },
            /* The crab. */
            claw(s, dt) {
                if (s.level < 3) {
                    const {x0, y0} = s, k = min(1, s.t / .42), e = smooth(k); s.x = x0 + s.side * (36 * sin(k * PI) + 5 * (1 - e) + 4); s.y = y0 - s.rise * e; s.open = 1 - smooth((k - .7) / .3);
                    if (k >= 1 && !s.step) { s.step = 1; s.shut = s.t; if (s.side > 0) snap(s, x0, s.y, 20); if (s.level > 1 && s.turn < 1) Object.assign(s, {t: 0, step: 0, y0: s.y, turn: s.turn + 1, seen: s.seen}); }
                    if (s.step && s.t > s.shut + .22) s.on = false;
                } else { // along the edge to where they are, then across
                    const up = min(1, s.t / .6), across = smooth((s.t - .85) / .45); s.y = s.y0 + (s.goalY - s.y0) * smooth(up); s.x = (s.side < 0 ? 10 : W - 10) + (90 - s.side * -4 - (s.side < 0 ? 10 : W - 10)) * across; s.open = 1 - smooth((s.t - 1.18) / .12); s.a = 1; /* they wait for the light to pass */
                    if (s.t > 1.3 && !s.step) { s.step = 1; if (s.side > 0) snap(s, 90, s.y, 26); } if (s.t > 1.52) s.on = false; if (across > 0) wipe(round(s, s.r));
                }
                if (s.on) touch(s, round(s), .4);
            },
            scrap(s, dt) { go(s, 210, dt); touch(s, round(s)); },
            giant(s) { // three bites, each somewhere else
                const each = s.life / 3, n = min(2, s.t / each | 0), k = (s.t - n * each) / each, y = s.ys[n]; if (n !== s.step) { s.step = n; s.done = 0; s.seen.length = 0; }
                const shut = smooth((k - .1) / .3) * smooth((1 - k) / .3), mouth = (x, y, q) => hypot(x - s.x + s.side * 24, y - s.y) < 34 + q; s.open = 1 - smooth((k - .42) / .12); s.y = y; s.x = 90 + s.side * (62 + 80 * (1 - shut)); /* the tips meet in the middle; crossing each other they would flicker. Out of sight between two bites: then it changes its height */ s.a = 1;
                if (k > .3 && k < .75) { touch(s, mouth, .5); wipe(mouth); } if (k > .54 && !s.done) { s.done = 1; if (s.side > 0) snap(s, 90, s.y, 30); }
            },
            /* The butterfly. */
            grub(s, dt) {
                if (!s.step) { s.y -= 120 * dt; s.x = s.x0 + 5 * sin(s.t * 9); trail(s, 34); touch(s, along(s.path, 4)); wipe(round(s, 6)); if (s.level > 1 && (s.y < 62 || s.t > 1.15)) { s.step = 1; s.t = 0; s.life = .5; emit('cocoon', s.x, s.y); } }
                else if (s.t > .42) { s.on = false; flutter(s, 6, s.x, s.y, s.share); }
            },
            flit(s, dt) {
                if (s.t < s.wait) { s.a += dt * 4.5; s.x = wing(s.wing) + cos(s.a) * 22 * min(1, s.t * 4); s.y = ship.y - 4 + sin(s.a) * 18 * min(1, s.t * 4); wipe(round(s, 5)); return; }
                const to = goal(s), sits = to && to.r && !to.role; // on a boss each has a place of its own, and stays there: a cloud of them going round in front of it would flicker
                if (sits) { if (s.step < 9) { s.step = 9; s.rise = atan2(s.y - to.y, s.x - to.x) + (s.n % 9 - 4) * .4; } /* on the side it comes from */ const x = to.x + cos(s.rise) * min(26, to.r + 4), y = to.y + sin(s.rise) * min(20, to.r + 4), d = hypot(x - s.x, y - s.y); if (d < 8) { s.x += (x - s.x) * min(1, dt * 9); s.y += (y - s.y) * min(1, dt * 9); s.sat = true; } else { s.sat = d < 110; /* it glides in */ turn(s, {x, y}, 14 * dt); go(s, min(150, 60 + d * 3), dt); } }
                else { s.sat = false; if (to) turn(s, to, 9 * dt); go(s, 150 + 20 * sin(s.t * 11), dt); } const had = s.count; touch(s, round(s, 4), .4); if (s.count > had) { s.foe = null; if (s.count > s.visits) s.on = false; else s.a += s.side * 1.2; }
            },
            great(s) { // each beat of its wings is felt under all of them
                s.grow = smooth(s.t / .4) * smooth((s.life - s.t) / .4); s.x = 90; s.y = 108; s.beat = .5 - .5 * cos(max(0, s.t - .3) * TAU / .95);
                const inside = (x, y, q) => abs(x - s.x) < 82 * s.grow + q && abs(y - s.y + abs(x - s.x) * .18) < 46 * s.grow + q, n = Math.floor((s.t - .3) / .95);
                if (n >= 0 && n > s.step - 1 && s.t < s.life - .3) { s.step = n + 1; s.seen.length = 0; s.rest = 0; emit('strike', s.x, s.y, 2, 'moth'); wipe(inside); touch(s, inside); }
            },
            /* The ship that flies alone. */
            pin(s, dt) {
                for (let i = 0; i < 2; i++) { s.y -= 420 * dt; touch(s, (x, y, q) => abs(x - s.x) < 1 + q && abs(y - s.y) < 6 + q); }
                if (s.y < -10) { if (s.level > 1 && s.count) strike('thread', {x: s.x, y0: s.y0, level: 2, life: .42, blow: s.blow}); s.on = false; }
            },
            thread(s) { if (s.t > .22 && !s.step) { s.step = 1; const inside = (x, y, q) => abs(x - s.x) < 22 + q && y < s.y0; touch(s, inside); emit('strike', s.x, 90, 2, 'lone'); } },
            sew(s, dt) {
                if (s.step === 2) { if (s.t > s.life) s.on = false; return; }
                const all = s.level > 3, speed = all ? 520 : 645, late = all ? 2.3 : 2.6; let way = speed * dt; if (all) { freeze(.12); for (const o of s.pins) if (alive(o.e) && o.e.n === o.n) { s.knots[o.at] = o.e.x; s.knots[o.at + 1] = o.e.y; } } // those who are on the thread take it along
                for (let i = 0; i < 3 && way > 0; i++) {
                    let to = s.foe && alive(s.foe) && !s.seen.some(o => o.n === s.foe.n) ? s.foe : s.foe = near(s); const spot = !to && s.pass < s.most ? part(s.pass) : null; if (!to && spot) to = {x: spot.x + (s.pass & 1 ? .6 : -.6) * spot.r, y: spot.y + (s.pass & 1 ? -.5 : .5) * spot.r, spot: true};
                    if (!to || s.knots.length > s.most * 2) { s.a += (UP - s.a) * .2; go(s, speed, dt); if (s.y < -6 || s.t > late) return tie(s); return; }
                    const d = hypot(to.x - s.x, to.y - s.y), at = s.knots.length; s.a = atan2(to.y - s.y, to.x - s.x); if (d > way) { s.x += cos(s.a) * way; s.y += sin(s.a) * way; if (s.t > late) tie(s); return; } way -= d;
                    s.x = to.x; s.y = to.y; s.knots.push(s.x, s.y); s.pass++; if (!all || to.spot) touch(s, round(s, 3), .2); else { s.pins.push({e: to, n: to.n, at}); emit('hit', s.x, s.y, 0, to.role, -1); } if (to.spot) s.rest = 0; else if (!s.seen.some(o => o.n === to.n)) s.seen.push({n: to.n, t: s.t}); s.foe = null;
                }
            }
        };
        function tie(s) { s.step = 2; s.life = s.t + .35; if (s.level > 3) { for (let i = 0; i < s.knots.length; i += 2) { const x = s.knots[i], y = s.knots[i + 1]; for (const e of g.enemies) if (alive(e) && hypot(e.x - x, e.y - y) < 26) if (e.role === 'word') back(e); else hurt(e, s.blow, e.x, e.y); } emit('strike', 90, 110, 4, 'lone'); } }
        function apart(s, home) { s.on = false; emit('strike', s.x, s.y, 1, 'star'); for (let i = 0; i < 5; i++) strike('spark', {x: s.x, y: s.y, a: UP + (home ? (i - 2) * .32 : i / 5 * TAU), r: 3, life: home ? 1.3 : .75, blow: 2, share: s.share / 3, wing: s.wing}); }
        function snap(s, x, y, r) { const inside = (a, b, q) => abs(b - y) < 15 + q && abs(a - x) < r + q; touch(Object.assign(s, {rest: 0}), inside, .15); const n = wipe(inside); emit('strike', x, y, 1, 'crab'); if (s.level > 1) for (let i = 0; i < 4 + min(4, n); i++) strike('scrap', {x, y: y - 4, a: UP + (i - 1.5 - min(4, n) / 2) * .3, r: 3, life: .8, blow: 2, share: s.share / 8, wing: s.wing}); }
        function flutter(s, n, x, y, share, wait = 0) { emit('strike', x, y, 1, 'moth'); for (let i = 0; i < n; i++) strike('flit', {x, y, a: i / n * TAU + .3, r: 4, life: 3.2, blow: 2, visits: wait ? 2 : 1, wait, side: i & 1 ? 1 : -1, share: share / n * 1.2, bite: share / n, wing: s.wing, step: i % 3}); }

        const SENDS = {
            own(x, y, l, more) {
                if (l > 3) { const alone = !!g.hull || ship.ships < 2; strike('beam', {...more, x, y, r: alone ? 6 : 1.5, thin: !alone, life: 2.4, /* beside a partner a ray: the picture is the partner's */ bite: more.share / 20}); return; }
                strike('bolt', {...more, x, y, r: 3 + l}); if (l > 1) strike('line', {...more, x, y, y0: y, life: .8, share: 0});
            },
            star(x, y, l, more) {
                if (l > 3) for (let i = 0; i < 5; i++) strike('orbit', {...more, x, y, a: UP + i / 5 * TAU, r: 15, life: 2.9, share: more.share / 5, bite: more.share / 20});
                else strike('spin', {...more, x, y, x0: x, y0: y, r: [0, 8, 9, 11][l], life: l > 2 ? 1.7 : 1.6, side: x < 90 ? 1 : -1, bite: more.share / 2});
            },
            crab(x, y, l, more) {
                const rows = g.enemies.filter(alive).map(e => e.y).sort((a, b) => b - a), low = part()?.y ?? rows[rows.length >> 1] ?? 80;
                for (const side of [-1, 1]) if (l > 3) strike('giant', {...more, side, x: 90 + side * 116, y: low, ys: [low, max(40, low - 34), min(150, low + 22)], r: 28, life: 5.1, share: more.share / 2, bite: more.share / 12});
                else strike('claw', {...more, side, x: x + side * 8, y, x0: x, y0: y, rise: l > 1 ? 78 : 92, turn: 0, open: 1, goalY: max(24, min(170, low)), r: l > 2 ? 11 : 8, share: more.share / 2, bite: more.share / 5});
            },
            moth(x, y, l, more) {
                if (l > 3) strike('great', {...more, x: 90, y: 108, life: 3.2, bite: more.share / 3});
                else if (l > 2) flutter(more, 9, x, y, more.share, .55); else strike('grub', {...more, x, y, x0: x, life: 2.4, bite: more.share / 2});
            },
            lone(x, y, l, more) {
                if (l > 2) strike('sew', {...more, x, y, y0: y, most: l > 3 ? 26 : 7, pass: 0, knots: [x, y], pins: [], life: 4, r: 3, bite: more.share / (l > 3 ? 8 : 4)}); else strike('pin', {...more, x, y, y0: y, life: 2, bite: more.share});
            }
        };

        /* ---------- One step ---------- */

        const levelAt = t => t >= AT[3] && c.full >= 1 ? 4 : t >= AT[2] ? 3 : t >= AT[1] ? 2 : t >= AT[0] ? 1 : 0;
        const ready = () => g.state === 'play' && !g.out && !g.safety && ship.dead <= 0 && ship.taken <= 0;
        function send(level) {
            if (level > 3) c.full = 0;
            c.sent = g.time; c.sentLevel = level; emit('unleash', ship.x, ship.y - 8, level, g.hull || 'own');
            const crew = [[-1, g.hull || 'own']]; for (let i = 0; i < ship.ships - 1; i++) crew.push([i, g.wings[i] || 'own']);
            const all = g.hull ? worthOf() * [0, 1.2, 2.5, 3.9, 8.6][level] * (LONE[boss.on && boss.def.id]?.[g.mode.level] ?? 1) : WORTH[level] * LESS[g.mode.level]; // the lone ship: so many of its needles
            const share = all * (g.hull ? 1 : 1 + .15 * g.might) / crew.length; let wait = 0;
            for (const [i, id] of crew) {
                const kind = kindOf(id), go = () => SENDS[kind](wing(i), ship.y - 10, level, {level, blow: BLOW[level], share, bite: 0, wing: i});
                if (level > 3 && wait > 0) turns.push({in: wait, go}); else go(); // two at once would hide each other, and flicker
                if (level > 3 && LASTS[kind]) wait += LASTS[kind];
            }
        }
        return {
            /* True while the usual fire rests. */
            busy: () => c.busy || !!g.hull && strikes.some(s => s.on && (s.kind === 'pin' || s.kind === 'sew' && s.step < 2)), levelAt, kindOf, // the lone ship has one needle, and that one is out
            step(input, dt) {
                const here = ready(), there = here && (foeIn() || boss.on && !boss.entering && !boss.dying);
                if (there && c.full < 1) { const hits = g.time - hitAt < 1.2, add = (FILL.idle + (hits ? FILL.busy : 0)) * (boss.on ? FILL.boss : 1) * dt, was = c.full; if (hits || c.full < FILL.least) c.full = min(1, c.full + add); if (was < 1 && c.full >= 1) emit('brim', ship.x, ship.y); }
                const show = !g.hull && (turns.length > 0 || strikes.some(s => s.on && s.level > 3)), held = !!input.charge && here && !show; // while the strongest charge is out nothing else gathers: the usual fire goes on, and the pictures don't pile up
                if (held) { c.t += dt; const l = levelAt(c.t); if (l > c.level) { c.level = l; c.rose = g.time; emit('charge', ship.x, ship.y, l); } }
                else { if (c.held && c.level && here) send(c.level); if (ship.dead <= 0 || !input.charge) { c.t = 0; c.level = 0; } }
                c.held = held; c.busy = held && c.t > REST;
                for (const n of turns) n.in -= dt; while (turns.length && turns[0].in <= 0) { const n = turns.shift(); if (ship.dead <= 0 && ship.taken <= 0) n.go(); }
                for (const s of strikes) if (s.on) { s.t += dt; DOES[s.kind](s, dt); if (s.on && (s.t > s.life && s.kind !== 'sew' || gone(s) && s.kind !== 'bolt' && s.kind !== 'sew' && s.kind !== 'pin' && s.kind !== 'giant')) s.on = false; }
            },
            heard(type) {
                if (type === 'hit' || type === 'kill') hitAt = g.time;
                else if (type === 'bulletNear' && g.time - nearAt > .3) { nearAt = g.time; const was = c.full; c.full = min(1, c.full + FILL.near); if (was < 1 && c.full >= 1) emit('brim', ship.x, ship.y); }
                else if (type === 'playerHit' && c.level) { c.level--; c.t = c.level ? AT[c.level - 1] : 0; }
            },
            clear() { turns.length = 0; for (const s of strikes) s.on = false; c.t = 0; c.level = 0; c.held = c.busy = false; }
        };
    }
    return {create, AT, NAMES, WORTH, BLOW, KINDS, FILL, kindOf};
});

/*
 * The rules of the four worlds of shooter-k4-stages.js, played by shooter-core.js. Pure logic, no allocation while a stage runs.
 *   bloom   half of the plain shots take root in the air: bud (hurts), flower (does not), and in the end four slow seeds.
 *           A ship that brushes past a flower lets a bee out of it. `rain`: so many seconds between seeds that fall from the vault
 *   hush    the ship cannot fire
 *   trains  night trains cross in fixed lanes. {every, speed, lanes}: seconds between two, how fast, which lanes. The front hits hard, friend and
 *           foe; the roof stops every shot from outside. A ship that comes onto the roof from above or below is carried, safe, and fires twice as fast
 *   talk    foes speak. The bubble stops shots, and under it hang answers: a few hits choose one. The polite one charms the speaker and everybody
 *           in the shade of the bubble, a rude one or none at all brings a salvo. {marks: every answer has a face, alone: one neighbor, a whole talk}
 *   lamp    one lamp swings on a cord. Only what stands in its light can be hit, the ship as well. A shot at the bulb pushes it. Whoever stays in
 *           the dark too long is taken hold of. {wide: half the angle of the light}
 * The core asks:  bullet(b, dt)  0 nothing special, 1 it is gone, 2 it has been moved, 3 the same, and it cannot hurt
 *                 stops(s, dt)   does something stop this shot of the ship?    sheltered()  can nothing reach the ship?
 *                 hidden()       do shots go through the ship?
 *                 busy()         is there still somebody, though no foe is left?
 *                 quiet()        may the ship not fire just now?
 * g.wishes are places worth flying to, for the pilot.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-powers.js')); else root.ShooterK4Rules = make(root.ShooterPowers);
})(typeof self !== 'undefined' ? self : this, function (Powers) {
    'use strict';

    const {sin, cos, abs, min, max, PI} = Math, DOWN = PI / 2;
    const LANES = [128, 172, 212], ROOF = 9, LONG = 118, NOSE = 9, SIGNAL = 1.7, RIDE = .9; // where trains run; half their width; length; the part that hits; seconds of warning; seconds that count as a ride
    const BUD = .9, RIPE = 5.2, SEEDS = 6.4, BED = 12; // seconds: until it opens, until it shakes, until it goes to seed; BED: so many at once
    const HOOK = -50, CORD = 64, WIDE = .42, PULL = 1.75, SWING = .62, GRIP = .9; // where the cord is tied, its length, half the light, how fast it swings and how far, seconds between the grasp and the grip
    const CHOOSE = 4, PATIENCE = 7.5, ANSWER = 9; // hits that choose an answer; seconds until it is said again; half the height of an answer
    /* What they say, a polite answer, and the others. */
    const LINES = [
        ['LOVELY EVENING!', 'VERY!', 'WHY?'], ['HOW IS YOUR MOTHER?', 'SHE IS WELL', 'WHOSE?'], ['HAVE WE MET?', 'OH, OFTEN', 'NO.'], ['LOVELY WEATHER!', 'IT IS!', 'INDOORS?'], ['YOU LOOK WELL!', 'SO DO YOU', 'I DO NOT'], ['BUSY, BUSY!', 'ALWAYS!', 'WITH WHAT?'],
        ['IS THAT A NEW HAT?', 'THANK YOU', 'IT IS HAIR'], ['WE MUST HAVE TEA!', 'HOW KIND', 'MUST WE?'], ['MIND THE LAWN!', 'OF COURSE', 'IT MOVED'], ['LOVELY EVENING!', 'STILL IS!', 'YOU SAID SO'], ['CAREFUL, IT IS LATE!', 'GOOD NIGHT', 'IT IS NOON'], ['SAY HELLO TO THEM!', 'I WILL', 'TO WHOM?']
    ];
    const ALONE = [
        ['LOVELY EVENING!', 'VERY!', 'WHY?', 'NO.'], ['HOW IS YOUR MOTHER?', 'WELL!', 'WHOSE?', 'GREEN'], ['WE HAVE MET, YOU KNOW.', 'OH YES!', 'NEVER', 'WHEN?'], ['LOVELY EVENING!', 'STILL!', 'AGAIN?', 'STOP'], ['YOU HAVE MY EYES.', 'THANKS!', 'SINCE?', 'EW.'], ['STAY FOR SUPPER?', 'HOW KIND', 'NO.', 'HELP']
    ];
    const BEE = Powers.spec({look: 'bee', inks: ['#ffffff', '#ffd23c', '#4a3410'], home: 9, life: 3.2, force: 1, speed: .7});

    function create(g, {W, OFF, emit, gain, link, shoot, kill, hurt, struck, powers}) {
        const {ship, random} = g, wishes = g.wishes = Array.from({length: 4}, () => ({on: false, x: 0, y: 0, worth: 0}));
        /* x is the front; a train that has not left yet only makes its signals blink. */
        const rails = g.rails = LANES.map(y => ({on: false, y, x: 0, dir: 1, speed: 80, tell: 0, len: LONG, ridden: 0, paid: false, look: 0}));
        const answer = () => ({on: false, text: '', polite: false, x: 0, y: 0, half: 0, got: 0});
        const talk = g.talk = {on: false, t: 0, state: '', text: '', x: 90, y: 0, half: 0, from: null, px: 90, py: 0, left: PATIENCE, marks: false, outcome: 0, answers: [answer(), answer(), answer()], mute: x => talk.on && talk.state === 'ask' && talk.answers.some(a => a.on && !a.polite && abs(a.x - x) < a.half + 4), say, end() { talk.on = false; }};
        const neighbor = g.neighbor = {on: false, x: 90, y: 46, n: 0, of: ALONE.length, mood: 0, near: 0};
        const lamp = g.lamp = {a: 0, w: 0, x: 90, y: 14, held: 0, wide: WIDE, lit: 0, pushed: 0, shades: 0, shade: Array.from({length: 4}, () => ({x: 0, y: 0, far: 1}))}, dread = g.dread = {t: 0, most: 4, x: 0, y: 0, grip: 0};
        let nextWord = 0, lineAt = 0;
        let rain = 0, strew = 0, due = 0, turn = 0;

        /* ---------- Moss Cathedral ---------- */

        const rooted = () => { let n = 0; for (const b of g.bullets) if (b.on && (b.kind === 'bud' || b.kind === 'flower')) n++; return n; }; const fluff = () => { let n = 0; for (const b of g.bullets) if (b.on && b.kind === 'fluff') n++; return n; };
        function sow(x, y, angle, speed, kind) { const b = shoot(x, y, angle, speed); if (b) { b.kind = kind; b.n = 1; b.u = 160 + random() * 64; } return b; }
        function plant(b) { b.kind = 'bud'; b.t = 0; b.vx = b.vy = 0; b.size = 2; b.x = max(9, min(W - 9, b.x)); b.v = random() * 3 | 0; }
        function harvest(b) {
            b.on = false; g.harvest++; link(); emit('harvest', b.x, b.y, gain(80 * g.multiplier), 'flower');
            powers.piece(b.x, b.y - 4, -DOWN + (random() - .5), 190, BEE);
        }
        function grow(b, dt) {
            switch (b.kind) {
                case '':
                    if (!b.n) { b.n = random() < .5 && rooted() < BED ? 1 : 2; b.u = 160 + random() * 64; }
                    if (b.n === 1 && b.y >= b.u) { plant(b); return 2; }
                    return 0;
                case 'sprout': // strewn, and harmless from the start
                    if (b.y >= b.u) { plant(b); b.t = BUD * .5; return 3; }
                    return 0;
                case 'bud':
                    if (b.t < BUD) return b.safe ? 3 : 2;
                    b.kind = 'flower'; b.safe = b.near = true; emit('bloom', b.x, b.y); return 3;
                case 'flower':
                    if (ship.dead <= 0 && ship.taken <= 0 && abs(b.y - ship.y) < 15 && abs(b.x - ship.x) < 14 + (ship.ships - 1) * 7) { harvest(b); return 1; }
                    if (b.t < SEEDS) return 3;
                    emit('open', b.x, b.y); if (g.stage.kind === 'dance' || fluff() > 56) return 1; // whoever does not shoot lets everything go to seed at once: the air is full at some point
                    for (let i = 0; i < 4; i++) { const f = sow(b.x, b.y, DOWN + (i - 1.5) * .8, 34, 'fluff'); if (f) { f.wobble = 1.6; f.size = 2; } }
                    return 1;
            }
            return 0;
        }
        function garden(dt) {
            const every = g.rules.bloom.rain; if (every && (rain -= dt) <= 0) { rain = every; sow(12 + random() * (W - 24), -6, DOWN, 58, ''); }
            if (g.stage.kind === 'dance' && (strew -= dt) <= 0) {
                strew = .5; let pick = random() * 8 | 0;
                for (const e of g.enemies) if (e.state !== OFF && e.y > 20 && e.y < 130 && pick-- <= 0) { if (rooted() < BED) { const b = sow(e.x, e.y + 6, DOWN, 70, 'sprout'); if (b) { b.safe = b.near = true; b.u = 176 + random() * 60; } } break; }
            }
            let n = 0; for (const b of g.bullets) if (n < 4 && b.on && b.kind === 'flower' && b.y >= g.roof - 12) { const wish = wishes[n++]; wish.on = true; wish.x = b.x; wish.y = b.y; wish.worth = g.rules.hush ? 150 : g.stage.kind === 'boss' ? 120 : 62; }
        }

        /* ---------- Rush Hour ---------- */

        const onRoof = (r, x, y, more = 0) => r.on && !r.tell && abs(y - r.y) < ROOF + more && (r.x - x) * r.dir > 0 && (r.x - x) * r.dir < r.len;
        function depart(lane, dir, speed) {
            const r = rails[lane]; if (r.on) return false;
            r.on = true; r.dir = dir; r.speed = speed; r.tell = SIGNAL; r.x = dir > 0 ? -4 : W + 4; r.ridden = 0; r.paid = false; r.look = random() * 4 | 0; emit('signal', dir > 0 ? 6 : W - 6, r.y); return true;
        }
        function traffic(dt) {
            const plan = g.rules.trains, lanes = plan.lanes || [0, 1, 2];
            if ((due -= dt) <= 0 && !(g.boss.on && (g.boss.entering > 0 || g.boss.dying > 0))) { due = plan.every * (.85 + random() * .3); const lane = lanes[turn++ % lanes.length]; depart(lane, (turn * 7 + lane) % 3 ? 1 : -1, plan.speed); }
            g.riding = false;
            for (const r of rails) if (r.on) {
                if (r.tell > 0) { r.tell = max(0, r.tell - dt); if (!r.tell) emit('train', 90, r.y); continue; }
                r.x += r.dir * r.speed * dt; if ((r.x - (r.dir > 0 ? W : 0)) * r.dir > r.len + 12) { r.on = false; continue; }
                for (const e of g.enemies) if (e.state !== OFF && !e.dancer && abs(e.y - r.y) < ROOF + 5 && abs(e.x - r.x) < NOSE + 4) { emit('punctual', e.x, e.y, 0, 'foe'); hurt(e, 3, e.x, e.y); }
                if (ship.dead > 0 || ship.taken > 0 || abs(ship.y - r.y) > ROOF + 3) { r.ridden = 0; continue; }
                const back = (r.x - ship.x) * r.dir;
                if (r.ridden || back > NOSE + 3 && back < r.len - 2 && abs(ship.y - r.y) < ROOF) {
                    if (back < 4 || back > r.len) { r.ridden = 0; continue; }
                    if (!r.ridden) emit('aboard', ship.x, ship.y);
                    r.ridden += dt; g.riding = true; ship.x = max(9, min(W - 9, ship.x + r.dir * r.speed * dt)); ship.cool -= dt;
                    if (r.ridden > RIDE && !r.paid) { r.paid = true; g.rides++; link(); emit('punctual', ship.x, ship.y - 14, gain(300 * g.multiplier), 'ship'); }
                } else if (back > -4 && back <= NOSE + 3) { g.riding = false; struck(); }
            }
            /* For the pilot: wait beside the lane, step on when the roof is there, stay in the middle of it. */
            let n = 0; const worth = plan.want || 66;
            for (const r of rails) if (r.on && r.y > 150 && n < 4 && !r.paid) {
                const w = wishes[n], middle = r.x - r.dir * r.len * .5, back = (r.x - ship.x) * r.dir; if (r.tell > .9) continue;
                if (r.ridden || onRoof(r, ship.x, r.y) && back > 26 && back < r.len - 34) { w.on = true; w.x = r.ridden ? max(14, min(W - 14, middle)) : ship.x; w.y = r.y; w.worth = worth + 90; n++; }
                else if (back < 26 && (r.dir > 0 ? r.x < 120 : r.x > 60)) { w.on = true; w.x = r.dir > 0 ? 70 : 110; w.y = r.y > 190 ? 234 : 192; w.worth = worth; n++; }
            }
        }

        /* ---------- Small Talk ---------- */

        /* line: what is said, the polite answer, the others. y is the middle of the bubble. */
        function say(line, x, y, from = null) {
            const half = line[0].length * 3 + 6, n = line.length - 1; talk.on = true; talk.t = 0; talk.state = 'ask'; talk.text = line[0]; talk.half = half; talk.x = max(half + 3, min(W - half - 3, x)); talk.y = y; talk.px = x; talk.py = y - 14; talk.from = from; talk.left = PATIENCE + (g.level ? 0 : 3); talk.outcome = 0; talk.marks = !!g.rules.talk.marks || !g.level;
            /* The answers side by side, in any order, as wide as their words. */
            let wide = 0; for (let i = 0; i < n; i++) wide += line[i + 1].length * 6 + 10; const gap = min(14, (W - 8 - wide) / max(1, n - 1)), shift = random() * n | 0; let at = 90 - (wide + gap * (n - 1)) / 2;
            for (let i = 0; i < 3; i++) { const a = talk.answers[i], k = (i + shift) % n; a.on = i < n; if (!a.on) continue; a.text = line[k + 1]; a.polite = !k; a.half = a.text.length * 3 + 5; a.x = at + a.half; a.y = y + 19; a.got = 0; at += a.half * 2 + gap; }
            emit('say', talk.x, talk.y);
        }
        const MARKS = ['comma', 'bang', 'query'];
        function salvo(x, y, n, wide) { for (let i = 0; i < n; i++) { const b = sow(x, y, Math.atan2(ship.y - y, ship.x - x) + (n > 1 ? (i / (n - 1) - .5) * wide : 0), 62, MARKS[(i + (random() * 3 | 0)) % 3]); if (b) { b.u = 0; b.v = i & 1 ? 1 : -1; } } emit('open', x, y); }
        function reply(a) {
            talk.state = a && a.polite ? 'pleased' : 'cross'; talk.t = 0; talk.outcome = a ? a.polite ? 1 : -1 : -2; for (const o of talk.answers) o.on = o === a;
            if (talk.outcome > 0) {
                for (const b of g.bullets) if (b.on && !b.safe) { b.on = false; emit('deflect', b.x, b.y); } emit('polite', talk.x, talk.y, gain(500 * g.multiplier)); link();
                if (!talk.from) return;
                /* Everybody in the shade of the bubble was listening. */
                let n = 0; for (const e of g.enemies) if (e.state !== OFF && e.role !== 'rock' && e.role !== 'mote' && (e === talk.from || n < 5 && e.y < talk.y && e.y > 10 && abs(e.x - talk.x) < talk.half)) { n++; kill(e); }
                return;
            }
            emit('rude', talk.x, talk.y); if (g.stage.kind !== 'dance') salvo(talk.px, talk.y + 8, a ? 5 + g.level : 3 + (g.level >> 1), a ? 1.5 : .8);
        }
        function conversation(dt) {
            if (talk.on) {
                talk.t += dt; if (talk.from && talk.from.state === OFF && talk.state === 'ask') { talk.on = false; return; }
                if (talk.state === 'ask') { if (talk.from) { talk.px = talk.from.x; talk.py = talk.from.y; } if (talk.t > talk.left) reply(null); }
                else if (talk.t > (talk.state === 'pleased' ? .9 : 1.3)) talk.on = false;
            } else if (!g.rules.talk.alone && !g.boss.on && (nextWord -= dt) <= 0) {
                let from = null, best = 0; for (const e of g.enemies) if (e.state !== OFF && !e.carry && !e.cargo && e.role !== 'rock' && e.role !== 'mote' && e.y > 22 && e.y < 104 && e.x > 14 && e.x < W - 14) { const v = random() + (e.state === 4 ? 1 : 0); if (v > best) { best = v; from = e; } }
                if (from) { nextWord = g.stage.kind === 'dance' ? 1.6 : 3; const many = LINES.length; lineAt = (lineAt + 1 + (random() * 3 | 0)) % many; say(LINES[lineAt], from.x, g.stage.kind === 'dance' ? 128 : 122, from); }
            }
            if (g.rules.talk.alone) gossip(dt);
            if (talk.on && talk.state === 'ask' && talk.t > .3) for (const a of talk.answers) if (a.on && a.polite) { const w = wishes[0]; w.on = true; w.x = a.x; w.y = 246; w.worth = 170; }
        }
        /* One neighbor, who comes a little nearer with every answer. */
        function gossip(dt) {
            const o = neighbor; if (!o.on) return; o.x = 90 + 16 * sin(g.stageTime * .5); o.near += (o.n / o.of - o.near) * min(1, dt * 2); o.y = 40 + 14 * o.near; o.mood = max(0, o.mood - dt);
            if (talk.outcome && talk.t > .8) { if (talk.outcome > 0) { o.n++; o.mood = 1; if (o.n >= o.of) { o.on = false; talk.on = false; talk.outcome = 0; for (const e of g.enemies) if (e.state !== OFF) kill(e); emit('bossPart', o.x, o.y, gain(5000), 'neighbor'); return; } } talk.outcome = 0; nextWord = 1.5; talk.on = false; }
            if (!talk.on && g.stageTime > 1 && (nextWord -= dt) <= 0) say(ALONE[o.n], o.x, 120);
            if (g.stageTime > 3 && (strew -= dt) <= 0) { strew = 1.5 - g.level * .16; const b = sow(o.x + (random() < .5 ? -26 : 26), o.y + 14, DOWN + (random() - .5) * 1.3, 52, MARKS[random() * 3 | 0]); if (b) { b.u = 0; b.v = random() < .5 ? -1 : 1; } }
        }
        /* A comma waits a moment, an exclamation mark holds its breath and drops, a question mark comes round. */
        function punctuate(b, dt) {
            if (b.kind === 'comma') { if (b.t > .7 && b.t < 1.35) return 2; }
            else if (b.kind === 'bang') { if (b.t < .55) return 2; if (!b.u) { b.u = 1; const v = Math.hypot(b.vx, b.vy) || 1, to = 112 * (.8 + g.level * .1); b.vx *= to / v; b.vy *= to / v; b.speed = to; } }
            else if (b.kind === 'query') b.turn = b.t > .35 && b.t < 1.5 ? 1.5 * b.v : 0;
            else if (!b.kind && !b.n) { b.n = 1; if (random() < .45) { b.kind = MARKS[random() * 3 | 0]; b.u = 0; b.v = random() < .5 ? -1 : 1; } }
            return 0;
        }

        /* ---------- The Lamp Under the Stairs ---------- */

        const hang = () => { lamp.x = 90 + CORD * sin(lamp.a); lamp.y = HOOK + CORD * cos(lamp.a); };
        /* Is x,y in the light? What falls through the picture throws a shadow. */
        const lit = g.lit = (x, y) => {
            const dx = x - lamp.x, dy = y - lamp.y, s = sin(lamp.a), c = cos(lamp.a), along = dx * s + dy * c, off = abs(dx * c - dy * s); if (along * along + off * off < 324) return true;
            if (along <= 0 || off > along * Math.tan(lamp.wide)) return false;
            for (let k = 0; k < lamp.shades; k++) { const o = lamp.shade[k], to = dx * o.x + dy * o.y; if (to > o.far + 6 && abs(dx * o.y - dy * o.x) < 11 * to / o.far) return false; }
            return true;
        };
        const DARK_FOR = [6, 4.6, 4, 3.4];
        function swing(dt) {
            if (g.boss.on && g.boss.dying > 0) { lamp.wide = min(1.5, lamp.wide + dt * .7); lamp.held = .001; } // somebody has found the switch
            if (lamp.held) { lamp.w = 0; lamp.a += (lamp.held - lamp.a) * min(1, dt * 3); }
            else {
                /* A pendulum that never quite comes to rest: it takes energy up to its usual swing, and loses what is more. */
                const wide = Math.hypot(lamp.a, lamp.w / PULL); lamp.w += (-PULL * PULL * lamp.a + lamp.w * (wide < SWING ? .5 : -.35)) * dt; lamp.a = max(-1.05, min(1.05, lamp.a + lamp.w * dt)); if (abs(lamp.a) >= 1.05) lamp.w *= .5;
            }
            hang(); if (lamp.lit > 0) lamp.lit -= dt; if (lamp.pushed > 0) lamp.pushed -= dt;
            lamp.shades = 0; if (g.rules.lamp.boxes) for (const e of g.enemies) if (e.state !== OFF && e.role === 'rock' && e.y > lamp.y + 12 && lamp.shades < 4) { const o = lamp.shade[lamp.shades++]; o.x = e.x - lamp.x; o.y = e.y - lamp.y; o.far = Math.hypot(o.x, o.y); o.x /= o.far; o.y /= o.far; }
            const here = ship.dead > 0 || ship.taken > 0 || g.stage.kind === 'dance' || lit(ship.x, ship.y); dread.most = DARK_FOR[g.level];
            if (dread.grip > 0) {
                if (here || Math.hypot(ship.x - dread.x, ship.y - dread.y) > 22) { dread.grip = 0; dread.t *= .45; emit('letgo', dread.x, dread.y); }
                else if ((dread.grip -= dt) <= 0) { dread.grip = 0; dread.t = 0; grabbed = true; struck(); grabbed = false; }
            } else if (here) dread.t = max(0, dread.t - dt * 1.6);
            else if ((dread.t += dt) >= dread.most) { dread.grip = GRIP; dread.x = ship.x; dread.y = ship.y; emit('grasp', ship.x, ship.y); }
            if (dread.t > dread.most * .55) { const w = wishes[0]; w.on = true; w.y = 246; w.x = max(12, min(W - 12, lamp.x + Math.tan(max(-1.1, min(1.1, lamp.a + lamp.w * .4))) * (246 - lamp.y))); w.worth = 150; }
        }
        let grabbed = false;
        /* First to the lamp, like every moth, and then to whoever stands in its light. */
        function flutter(b, dt) {
            const to = b.t < 1.5 ? Math.atan2(lamp.y + 16 - b.y, lamp.x - b.x) : 0; if (b.t > 2.1) return 0; if (b.t > 1.5) { if (!b.u) { b.u = 1; const a = Math.atan2(ship.y - b.y, ship.x - b.x); b.vx = cos(a) * 70; b.vy = sin(a) * 70; b.speed = 70; } b.x += b.vx * dt * .3; b.y += b.vy * dt * .3; return 2; }
            b.vx += (cos(to) * 74 - b.vx) * dt * 3; b.vy += (sin(to) * 74 - b.vy) * dt * 3; b.x += (b.vx + 40 * sin(b.t * 9 + b.v)) * dt; b.y += b.vy * dt; return 2;
        }

        return {
            begin() { lamp.a = -.5; lamp.w = 0; lamp.held = 0; lamp.lit = 0; lamp.pushed = 0; lamp.shades = 0; lamp.wide = g.rules.lamp?.wide || WIDE; hang(); dread.t = dread.grip = 0; talk.on = false; talk.outcome = 0; nextWord = 1.5; if (g.rules.talk) lineAt = random() * LINES.length | 0; neighbor.on = !!g.rules.talk?.alone; neighbor.n = 0; neighbor.near = 0; neighbor.mood = 0; rain = .4; strew = 0; due = .8; turn = 0; g.rides = 0; g.riding = false; for (const r of rails) r.on = false; g.harvest = 0; for (const w of wishes) w.on = false; },
            step(dt) { for (const w of wishes) w.on = false; if (g.rules.bloom) garden(dt); if (g.rules.trains) traffic(dt); if (g.rules.talk) conversation(dt); if (g.rules.lamp) swing(dt); },
            hidden: () => !!g.rules.lamp && !lit(ship.x, ship.y),
            busy: () => neighbor.on,
            depart,
            bullet(b, dt) {
                if (g.rules.bloom) return grow(b, dt);
                if (g.rules.talk) return punctuate(b, dt);
                if (b.kind === 'moth') return flutter(b, dt);
                if (g.rules.trains && !b.safe && !b.kind) for (const r of rails) if (onRoof(r, b.x, b.y)) { emit('roof', b.x, b.y); return 1; }
                return 0;
            },
            stops(s, dt) {
                if (g.rules.lamp) { if (s.loose || abs(s.x - lamp.x) > 8 || abs(s.y - lamp.y) > 9) return false; const side = s.x - lamp.x; if (!lamp.held) lamp.w = max(-2.4, min(2.4, lamp.w + (abs(side) < 2 ? Math.sign(lamp.w) || 1 : side < 0 ? 1 : -1) * .75)); lamp.lit = .3; lamp.pushed = 3; emit('clink', s.x, s.y); return true; }
                if (g.rules.talk) {
                    if (talk.on) {
                        if (talk.state === 'ask' && talk.t > .3) for (const a of talk.answers) if (a.on && abs(s.x - a.x) < a.half && abs(s.y - a.y) < 8) { if (!s.loose) { a.got++; emit('choose', s.x, s.y, a.got, a.polite ? 'polite' : ''); if (a.got >= CHOOSE) reply(a); } return !s.loose; }
                        if (abs(s.x - talk.x) < talk.half && abs(s.y - talk.y) < 9) { emit('deflect', s.x, s.y); return true; }
                    }
                    if (neighbor.on && abs(s.x - neighbor.x) < 24 && abs(s.y - neighbor.y) < 24) { emit('deflect', s.x, s.y); return true; }
                }
                if (g.rules.trains) for (const r of rails) if (onRoof(r, s.x, s.y) && s.y - s.vy * dt >= r.y + ROOF) { emit('roof', s.x, s.y); return true; }
                return false;
            },
            sheltered: () => g.riding || !grabbed && !!g.rules.lamp && !lit(ship.x, ship.y),
            quiet: () => !!g.rules.hush
        };
    }
    return {create, BEE, BUD, RIPE, SEEDS, HOOK, CORD, WIDE, GRIP, CHOOSE, LINES, ALONE, LANES, ROOF, LONG, SIGNAL};
});

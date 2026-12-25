/*
 * The last boss: Somebody Left It On. Shots do not hurt it; it likes them. This file holds its rules (pure logic, played by
 * shooter-core.js), shooter-last-look.js its picture, and shooter.js lends it the page: the score panel, the Sound button
 * and the Pause button. Four phases, told apart by `kind` (behind the glass Uncle Static comes before them, see boss()):
 *   feed    every shot feeds it. Hold fire and it starves.
 *   frame   the picture closes. Fly out past its edge, over the page, and shoot the score it hides behind.
 *   voice   it lives in the sound. Change the Sound button and it is out in the open. The player's setting is put back after.
 *   power   it is the picture. The Pause button has become a power switch.
 * Its whole state is boss.last. The stored score is never touched: only the number that is shown goes down, and what was
 * knocked loose is paid back twice.
 * Input it reads besides the usual: `heard` (is the sound on) and `power` (the switch was pressed).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-last-look.js')); else root.ShooterLast = make(root.ShooterLastLook);
})(typeof self !== 'undefined' ? self : this, function (look) {
    'use strict';

    const {sin, cos, min, max, abs, floor, PI} = Math, DOWN = PI / 2, W = 180, SHIP_Y = 248;
    const clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    const HURRY = [6, 16, 28], SOON = [12, 25, 40], SLOWLY = [30, 60, 90];
    /* How long nobody may have shot it before it starts to starve, on each difficulty, and how long that takes then. */
    const PATIENCE = [5.5, 7, 7.5, 8];
    const FULL = 1.3, STARVE = 9, SLOT = 11, OPEN = 205, SHUT = 17, FOLD = 1.5, WAIT = 11;
    /* What it says, gently. Letters the pixel font knows. */
    const WORDS = {
        start: ['OH IT IS YOU', 'IT IS SO GLAD'], near: ['DO YOU LIVE HERE', 'YOU CAME ALL THIS WAY', 'SUCH A NICE SKY', 'IT KNOWS YOUR NAME', 'STAY A WHILE'],
        thin: ['IT FEELS STRANGE', 'WHERE IS EVERYBODY', 'IT IS SO THIN NOW', 'DO NOT LOOK'],
        closing: ['STAY IN THE PICTURE', 'THERE IS NO OUTSIDE', 'COME CLOSER', 'IT WILL HOLD YOU'], lost: ['WHERE DID YOU GO', 'COME BACK IN', 'THAT IS NOT A PLACE', 'NOT THE NUMBERS'],
        loud: ['CAN YOU HEAR IT', 'LISTEN', 'IT IS IN THE SOUND', 'DO NOT TURN IT DOWN'], shut: ['YOU TURNED IT DOWN', 'IT IS IN THE QUIET', 'LET IT OUT', 'IT IS SO QUIET HERE'],
        bare: ['(HOWLING)', '(SOFTER)', '(NO SOUND)', '(MUSIC STOPS)', '(IT SAYS YOUR NAME)'], picture: ['YOU CANNOT SHOOT A PICTURE', 'IT WAS ALWAYS ON', 'DO NOT TOUCH THAT', 'WHERE WOULD IT GO', 'WHO IS WATCHING WHO'], dot: ['OH', 'IT IS DARK', 'ARE YOU THERE', 'IT ONLY WANTED', 'COMPANY']
    };
    const HINTS = {
        feed: ['It does not seem to mind you at all.', 'Everything you give it, it keeps.', 'Stop shooting for a while. Hold your fire, only dodge, and it will starve.'],
        frame: ['The picture is closing, but light comes in at its edges.', 'There is room beside the picture.', 'Fly to the left or right edge and keep pushing. You will come out of the screen.'],
        score: ['Something is looking out from behind your score.', 'The number is not real. Your score is safe.', 'Shoot the eye that hides among the digits. Follow it when it moves.'],
        voice: ['It is not in the picture. It is in the sound.', 'There is a button for that.', 'Press the Sound button (or M) once, then shoot it while it is bare.'],
        quiet: ['It is not in the picture. It is in the silence.', 'It cannot stand to be heard.', 'Turn the sound on (the Sound button, or M), then shoot it while it is bare.'], // for whoever came with the sound off
        shut: ['It is worn out, and it is loose.', 'Put it back where it came from.', 'Press the Sound button (or M) once more.'],
        power: ['Nobody can shoot a picture.', 'Every set has a switch. One of the buttons has changed.', 'Press Power, where Pause used to be (or P, or Start).']
    };

    /* host: the first half of the fight behind the glass, from shooter-host.js, beaten the normal way; then a checkpoint, then the
       four phases. back: what else is said in them (shooter-voice.js). Without both it is the boss of the last stage. */
    function boss({id = 'last', host = null, back = null} = {}) {
        const usual = b => !!b.last && !!host?.mine(b.last.kind), words = back ? {...WORDS} : WORDS;
        /* What a trick costs whoever has not seen through it yet: anything but the last ship. There is always time for the last hint. */
        const cost = api => { const {ship} = api.g; if (api.last()) ship.safe = max(ship.safe, 1.6); else api.struck(); };
        for (const [list, more] of Object.entries(back || {})) words[list] = more.flatMap((line, i) => [line, ...WORDS[list].slice(i, i === more.length - 1 ? undefined : i + 1)]); // every second time
        const say = (s, list, api) => { s.word = words[list][s.nth++ % words[list].length]; s.wordT = 0; api?.emit('murmur', 90, 60, s.nth); };
        const slots = g => max(4, min(9, floor((g.outside.w - 6) / SLOT)));
        const slotX = (g, i) => g.outside.w / 2 + (i - (slots(g) - 1) / 2) * SLOT, lineY = g => SHIP_Y + 12 - g.outside.tall + g.outside.line;
        const exposed = (s, hands) => (hands.heard !== false) !== s.home;

        /* ---------- What it throws ---------- */
        const spiral = {id: 'spiral', tell: 1, length: 4.6, rest: .8, step(t, dt, api) {
            if (api.every(t, dt, .3 - api.level * .035)) { const a = t * 1.7; for (let k = 0; k < 3; k++) api.shoot(cos(a + k * 2.094) * 16, sin(a + k * 2.094) * 16, a + k * 2.094, 44, {turn: .12}); }
        }};
        const tears = {id: 'tears', tell: .9, length: 4, rest: .9, step(t, dt, api) {
            if (api.every(t, dt, .5 - api.level * .06)) for (const side of [-1, 1]) api.shoot(side * 24, -12, DOWN - side * (.16 + .3 * sin(t * 1.3)), 50, {wobble: .5, size: 2});
            if (api.every(t, dt, 1.6)) api.shoot(0, 0, api.aim(0, 0), 52); // nobody waits in peace right under it
        }};
        const arms = {id: 'arms', tell: .9, length: 3.8, rest: .9, step(t, dt, api) {
            if (api.every(t, dt, 1.15 - api.level * .1)) { const a = api.aim(0, 0), n = 2 + api.level; for (let i = -n; i <= n; i++) if (abs(i) !== 1) api.shoot(0, 0, a + i * .27, 60); }
        }};
        const peer = {id: 'peer', tell: .9, length: 5, rest: .6, step(t, dt, api) {
            const {g} = api, s = api.boss.last;
            if (g.out) { if (api.every(t, dt, 1.15 - api.level * .14)) drop(api, slotX(g, floor(api.random() * slots(g)))); }
            else if (s.iris > 60 && api.every(t, dt, 1.05 - api.level * .1)) { const a = api.aim(0, 0); api.shoot(0, 0, a - .2, 58); api.shoot(0, 0, a + .2, 58); }
        }};
        const howl = {id: 'howl', tell: 1, length: 6, rest: .7, step(t, dt, api) {
            const s = api.boss.last;
            if (exposed(s, api.hands) || s.done) { // nothing comes out but what the captions say
                if (api.every(t, dt, 1.5 - api.level * .12)) { const gap = floor(api.random() * 5), n = 7; for (let i = 0; i < n; i++) if (i !== gap && i !== gap + 1) api.shoot((i - 3) * 22, 18, DOWN, 46); if (floor(t / 1.5) % 2 === 0) say(s, 'bare', api); }
                return;
            }
            if (api.every(t, dt, 1.45 - api.level * .1)) {
                const w = s.waves.find(v => !v.on); if (!w) return;
                s.gap = clamp(s.gap + (api.random() - .5) * 130, 34, 146); w.on = true; w.y = 70; w.gap = s.gap; w.wide = 58 - api.level * 4; w.speed = 62 * api.mode.speed; w.pitch = 3 + floor(api.random() * 5); w.t = 0;
                api.emit('note', w.gap, w.y, w.pitch);
            }
        }};
        const snow = {id: 'snow', tell: .9, length: 5, rest: .8, step(t, dt, api) {
            if (api.every(t, dt, .34 - api.level * .03)) api.shoot((api.random() - .5) * 160, -90, DOWN + (api.random() - .5) * .5, 48 + api.random() * 16, api.random() < .3 ? {size: 2} : undefined);
        }};
        function drop(api, x) { api.shoot(x - api.boss.x, lineY(api.g) + 6 - api.boss.y, DOWN + (api.random() - .5) * .3, 34 + min(26, api.g.outside.tall * .16)); }

        /* ---------- Each phase, step by step ---------- */
        const STEPS = {
            feed(api, s, dt) {
                /* Nothing happens until nobody has shot it for a good while. Before that it only leans closer, slows down and grows uneasy. */
                const {boss: b, g} = api, wait = PATIENCE[api.level], was = s.lull; if (g.ship.dead <= 0) s.quiet += dt;
                s.lull = clamp((s.quiet - 1) / (wait - 1), 0, 1); s.lag += dt * .6 * s.lull; if (floor(s.lull * 6) !== floor(was * 6)) api.emit('lull', b.x, b.y, s.lull);
                if (s.quiet > wait) s.hunger -= dt / STARVE; else s.stuck += dt;
                if (s.wordT > 5) say(s, s.quiet > wait + 1.5 ? 'thin' : 'near', api);
                b.hp = clamp(s.hunger, .001, 1) * b.maxHp;
                if (s.hunger <= 0) { api.emit('starve', b.x, b.y); api.endPhase(); }
            },
            frame(api, s, dt) {
                const {g, boss: b, hands} = api, {ship} = g;
                if (g.out) {
                    s.key = 'score'; s.stuck += dt; s.iris = max(0, s.iris - dt * 260);
                    if ((s.hop -= dt) <= 0) { s.hop = 2.5 - api.level * .2; const n = slots(g); s.at = (s.at + 1 + floor(api.random() * (n - 1))) % n; }
                    if (s.wordT > 3.4) say(s, 'lost', api);
                    return;
                }
                s.key = 'frame'; s.stuck += dt; s.door = min(1, s.door + dt * .5);
                s.ix += clamp(ship.x - s.ix, -70 * dt, 70 * dt); s.iy += clamp(ship.y - s.iy, -70 * dt, 70 * dt);
                if (s.reopen) { s.iris = min(OPEN, s.iris + dt * 160); if (s.iris >= OPEN) s.reopen = false; }
                else { s.iris = max(SHUT, s.iris - dt * (11 + api.level * 1.5 + s.iris * .05)); if (s.iris <= SHUT) { s.reopen = true; cost(api); api.emit('squeeze', ship.x, ship.y); } }
                if (s.wordT > 3.6) say(s, 'closing', api);
                const push = (hands.move || 0) + clamp((hands.drag || 0) * 3, -1, 1), edge = ship.x < (ship.ships > 1 ? 25 : 11) ? -1 : ship.x > W - (ship.ships > 2 ? 25 : 11) ? 1 : 0;
                s.push = edge && push * edge > .2 && s.door > .4 && ship.dead <= 0 ? s.push + max(dt, abs(hands.drag || 0) / 288) : max(0, s.push - dt * .5);
                if (s.push > .12) { api.clear(); g.out = true; ship.x = edge < 0 ? g.outside.w - 12 : 12; ship.safe = max(ship.safe, 1.2); s.stuck = 0; s.hop = 1.6; s.at = slots(g) >> 1; s.wordT = 9; api.emit('exit', ship.x, ship.y, edge); }
            },
            voice(api, s, dt) {
                const {g, boss: b, hands} = api, {ship} = g, bare = exposed(s, hands);
                s.key = s.done ? 'shut' : s.home ? 'voice' : 'quiet';
                if (bare !== s.bare) { s.bare = bare; s.stuck = bare ? 0 : s.stuck; for (const w of s.waves) w.on = false; api.clear(); b.attack.state = 'rest'; b.attack.t = 0; api.emit('hush', b.x, b.y, bare ? 1 : 0); s.wordT = 9; }
                s.show += ((bare ? 1 : 0) - s.show) * min(1, dt * 4);
                if (!bare) { s.stuck += dt; if (s.wordT > 3.2) say(s, s.home ? 'loud' : 'shut', api); }
                for (const w of s.waves) {
                    if (!w.on) continue;
                    const above = w.y < s.shipY; w.y += w.speed * dt; w.t += dt;
                    if (above !== w.y < ship.y && blocked(g, w)) if (host) cost(api); else api.struck(); // it reached the ship, or the ship flew into it
                    if (w.y > 280) w.on = false;
                }
                s.shipY = ship.y;
                /* If the sound was off to begin with, it has to be shut in again. It tires of waiting. */
                if (s.done) { s.done += dt; s.stuck += dt * 3; if (!bare || s.done > 22) api.endPhase(); }
            },
            power(api, s, dt) {
                const {g, boss: b, hands} = api, {ship} = g;
                s.key = 'power';
                if (!s.off) { s.stuck += dt; if (s.wordT > 3.2) say(s, 'picture', api); if (hands.power) { s.off = dt; g.safety = true; api.clear(); s.word = ''; api.emit('power', 90, 135); } return; }
                b.attack.state = 'rest'; b.attack.t = 0; s.stuck = 0; b.hp = b.maxHp * max(.001, 1 - s.off / FOLD);
                if (!hands.fire && !hands.tap) g.safety = false; // a finger already on the trigger is not a decision
                if ((s.off += dt) < FOLD) return;
                if (!s.dotT) { api.emit('dot', 90, 110); s.wordT = 9; s.nth = 0; }
                s.dotT += dt; if (s.wordT > 2.1 && s.dotT < WAIT - 1.5) say(s, 'dot', api);
                const near = clamp((s.dotT - WAIT + 2.6) / 2.4, 0, 1), k = near * near * (3 - 2 * near), x = 90 + 36 * sin(s.dotT * .62), y = 112 + 8 * sin(s.dotT * 1.3);
                s.dotX = x + (ship.x - x) * k; s.dotY = y + (ship.y - 17 - y) * k;
                if (s.dotT > WAIT) finish(api, 'kept');
            }
        };
        function blocked(g, w) { const {ship} = g; return abs(ship.x - w.gap) > w.wide / 2 - 2; }
        function finish(api, outcome) { api.g.outcome = outcome; api.g.safety = false; api.boss.x = api.boss.last.dotX; api.boss.y = api.boss.last.dotY; api.boss.last.end = outcome; api.emit(outcome === 'out' ? 'dotOut' : 'dotKept', api.boss.x, api.boss.y); api.endPhase(); }

        const heart = {id: 'heart', x: 0, y: 0, w: 120, h: 96, weak: true};
        return {
            id, name: host ? 'Uncle Static' : 'Somebody Left It On', line: host ? 'He has kept your seat.' : 'It is so glad you came.', w: 120, h: 96, enter: 4, trick: true, whole: true, hints: HINTS,
            /* The half that is like any other boss needs no holding back, and leaves the sky in place until the set comes apart. */
            ...(host ? {restraint: b => !usual(b), fills: b => !usual(b) || b.last.kind === 'apart' && b.ease <= 0, checkpoint: host.PHASES.length} : {restraint: true}),
            cue: b => b.last.off ? 'off' : b.last.kind === 'body' ? 'host' : b.last.kind === 'slip' ? 'hostwrong' : 'last',
            move(t, phase, out) { const {kind} = this.phases[phase]; if (host?.mine(kind)) { host.move(t, kind, out); return; } out.x = 90 + 5 * sin(t * .4); out.y = 100 + 4 * sin(t * .53); },
            phases: [
                ...(host ? host.PHASES : []),
                {kind: 'feed', hp: 100, parts: [heart], attacks: [spiral, tears, arms]},
                {kind: 'frame', hp: 11, parts: [heart], attacks: [peer]},
                {kind: 'voice', hp: 46, parts: [heart], attacks: [howl]},
                {kind: 'power', hp: 10, parts: [heart], attacks: [snow, arms]}
            ],
            start(api, phase) {
                const {boss: b, g} = api, hands = api.hands || {};
                if (!b.last || b.phase === 0) b.last = {hunger: 1, quiet: 0, lull: 0, lag: 0, word: '', wordT: 9, nth: 0, stuck: 0, key: '', eaten: -1, pulse: 0,
                    iris: OPEN, ix: 90, iy: SHIP_Y, reopen: false, door: 0, push: 0, at: 3, hop: 0, loose: 0, hitT: 0,
                    home: true, bare: false, show: 0, shipY: g.ship.y, done: 0, gap: 90, waves: Array.from({length: 8}, () => ({on: false, y: 0, gap: 90, wide: 50, speed: 0, pitch: 4, t: 0})),
                    off: 0, dotT: 0, dotX: 90, dotY: 110, end: '', ...host?.fresh()};
                const s = b.last; s.kind = phase.kind; s.key = phase.kind; s.stuck = 0; s.wordT = 9;
                g.out = false; g.safety = false; g.outcome = '';
                if (phase.kind === 'feed') say(s, 'start', api);
                if (host?.mine(phase.kind)) { s.wordT = 3; s.house = s.next = 0; }
                if (phase.kind === 'voice') { s.home = hands.heard !== false; s.shipY = g.ship.y; }
            },
            steer(api, phase, out, dt) {
                const {boss: b} = api, s = b.last; s.wordT += dt; s.low = api.g.out ? 190 : api.g.hint > 0 ? 72 : 0; // where its words go when something else is at the top
                s.pulse = max(0, s.pulse - dt * 3); s.hitT = max(0, s.hitT - dt * 4);
                if (host?.mine(phase.kind)) { host.steer(api, s, dt); return; }
                if (b.entering > 0 || b.ease > 0) return;
                STEPS[phase.kind](api, s, dt);
            },
            /* Every shot asks here first. True: it is used up. Nothing: it is a shot like any other. */
            shot(api, shot) {
                const {g, boss: b} = api, s = b.last; if (host?.mine(s.kind)) return undefined;
                if (b.entering > 0 || b.ease > 0) return false;
                if (g.out) {
                    if (shot.y > lineY(g) + 6) return false;
                    const i = Math.round((shot.x - slotX(g, 0)) / SLOT);
                    if (i < 0 || i >= slots(g)) return shot.y < lineY(g) - 8;
                    s.loose += 500; s.hitT = 1; const eye = i === s.at;
                    api.emit('scoreHit', slotX(g, i), lineY(g), eye ? 1 : 0); drop(api, slotX(g, i));
                    if (eye) { s.stuck = 0; b.hurt = 1; b.hp -= 1; s.hop = min(s.hop, .5); if (b.hp <= 0) { g.out = false; g.ship.x = 90; g.ship.safe = max(g.ship.safe, 2.4); api.emit('repay', 90, 200, api.gain(s.loose * 2)); s.loose = 0; api.endPhase(); } }
                    return true;
                }
                if (s.off) { if (s.dotT && abs(shot.x - s.dotX) < 6 && abs(shot.y - s.dotY) < 8) { finish(api, 'out'); return true; } return false; }
                if (s.kind === 'power' || s.kind === 'frame' || s.kind === 'voice' && !s.bare) return false; // straight through
                return shot.y < b.y + (s.kind === 'voice' ? 20 : 10 + 30 * s.hunger) && abs(shot.x - b.x) < (s.kind === 'voice' ? 24 : 26 + 40 * s.hunger) && this.eat(api, shot, s);
            },
            eat(api, shot, s) {
                const b = api.boss; s.pulse = 1;
                if (s.kind === 'feed') {
                    s.quiet = min(s.quiet, shot.life); // the wait counts from when it was fired, not from when it arrives
                    if (shot.volley !== s.eaten) { s.eaten = shot.volley; s.hunger = min(FULL, s.hunger + .007 * Math.max(1, (shot.p?.cool || 0) / .165)); api.emit('feed', shot.x, shot.y, s.hunger * .7); }
                    return true;
                }
                if (s.done) return true;
                b.hurt = 1; b.hp -= 1; api.gain(10 * api.g.multiplier); api.emit('hit', shot.x, shot.y, 1, 'boss');
                if (b.hp <= 0) { if (s.home) api.endPhase(); else { b.hp = .5; s.done = .01; s.stuck = 0; } }
                return true;
            },
            stuck: b => b.last.stuck,
            /* Seconds until each hint. Finding out is the fun, so they come slowly; the picture never takes the last ship, so they always come in time. */
            hintsAt: b => b.last.key === 'frame' ? HURRY : b.last.key === 'feed' ? SLOWLY : SOON,
            /* The number the page may show instead of the score. The score itself never changes. */
            shown: g => max(0, g.score - g.boss.last.loose),
            /* How the pilot plays it: the same tricks, a moment after it could have seen them. */
            hand(g, input) {
                const s = g.boss.last, b = g.boss; input.power = false;
                if (!s || host?.mine(s.kind)) return;
                if (input.heard === undefined) input.heard = true;
                if (b.entering > 0 || b.ease > 0 || b.dying) { input.fire = input.tap = false; return; }
                if (s.kind === 'feed') input.fire = input.tap = false;
                if (s.kind === 'frame' && !g.out && s.door >= 1) input.move = -1;
                if (s.kind === 'voice') input.heard = s.done ? s.home : s.stuck > 2 || s.bare ? !s.home : s.home;
                if (s.kind === 'power') { input.power = s.stuck > 2.5; if (s.off && s.dotT < 1) input.fire = input.tap = false; }
            },
            targets(g, consider) {
                const s = g.boss.last, b = g.boss;
                if (host?.mine(s.kind)) { if (!b.entering) for (const p of b.parts) if (p.alive && !p.solid) consider(b.x + p.x, b.y + p.y, 0, p.weak ? 80 : 60, -1); return; }
                if (g.out) consider(slotX(g, s.at), lineY(g), 0, 90, -1); else if (s.dotT) consider(s.dotX, s.dotY, 0, 90, -1); else if (s.kind === 'voice' && s.bare) consider(g.boss.x, g.boss.y, 0, 80, -1);
            },
            draw(ctx, b, t, calm) { if (usual(b) && !b.dying) host.draw(ctx, b, t, calm); else look.draw(ctx, b, t, calm); },
            /* Three bars with a name to begin with, and four more behind them. */
            bar: (ctx, b, colour, t, calm) => usual(b) && (host.bar(ctx, b, colour, t, calm), true), slotX, slots, lineY, blocked
        };
    }
    return {boss, WORDS, HINTS, wear: on => look.wear(on)};
});

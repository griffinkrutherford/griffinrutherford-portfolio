/*
 * The bosses of the worlds after the end. Each has one weakness, and it is the rule of its own world.
 * shooter-bosses.js hands over its brushes and joins these to the others.
 *
 * Besides the usual parts and attacks these use three hooks of the engine:
 *   start(api, phase)              a phase begins
 *   steer(api, phase, out, dt)     every step: may change where the boss goes, open and shut its parts
 *   fed(api, letter)               a letter it has said was shot, and has come back
 *   hit(api, part, shot)           a shot arrives; returns 'deflect' or 'taken' to deal with it here
 * `hints` are shown one by one while the player makes no progress (HINTS_AT in shooter-core.js). The last one says what to do.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDreamBosses = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function bosses({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, own, ink, DARK, WHITE, WARN}) {
        const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor, round, hypot, max, min, PI} = Math, BOSSES = {};
        const BIG = {size: 2}, CURL = {turn: .3}, CURL2 = {turn: -.3};

        /* ---------- 8. The Good Room: all the furniture nobody was allowed to touch ---------- */
        {
            own('b8');
            /* Where it stands on each wall, and how it is turned so that its feet are there. */
            const STAND = [{x: 90, y: 57}, {x: 135, y: 104}, null, {x: 45, y: 104}], TURN = [PI, -PI / 2, 0, PI / 2];
            const LIDS = [{id: 'ceiling', wall: 0, x: 90, y: 18, w: 34, h: 18}, {id: 'right', wall: 1, x: 170, y: 104, w: 20, h: 34}, {id: 'left', wall: 3, x: 10, y: 104, w: 20, h: 34}];
            const WOOD = ['#ffe2a8', '#e0a058', '#a86634', '#6c3a28', '#3a1c1e'], CLOTH = ['#ffc0c8', '#d8607c', '#96345c', '#54183c'], GLASS = ['#ffffff', '#d8f4ff', '#8cc8e0', '#4878a8', '#283c70'];
            const body = open => paint(92, 80, (x, y) => {
                const ax = abs(x), at = (a, b) => [a + 90, b + 90];
                if (y > 24) { /* six legs, no two from the same table */
                    for (const [lx, bend] of [[36, 5], [22, -4], [9, 3]]) { const mid = lx + bend * sin((y - 24) / 15 * PI); if (abs(ax - mid) < 2.6 - (y - 24) * .06) return tone(WOOD, .3 + (y - 24) / 26, ...at(x, y)); }
                    return y < 28 && ax < 42 ? WOOD[3] : null;
                }
                if (ax > 28) { /* the arms and wings of two good chairs */
                    const arm = hypot((ax - 36) / 9, (y - 6) / 19), roll = hypot(ax - 38, y + 12);
                    if (roll < 7) return roll < 2.4 ? CLOTH[0] : tone(CLOTH, .2 + roll / 9, ...at(x, y));
                    if (arm < 1) return tone(CLOTH, .25 + arm * .5 + ((round(ax) + round(y)) % 6 === 0 ? .3 : 0), ...at(x, y));
                    return null;
                }
                const crown = -31 - 6 * sqrtArch(x / 28);
                if (y < crown) return null;
                if (y < crown + 3) return WOOD[0];
                if (y < -24) return hypot(ax - 9, y + 28) < 2.4 ? '#ffd257' : tone(WOOD, .4 + ax / 60, ...at(x, y));
                const door = ax < 24 && y > -21 && y < 20;
                if (!door) return tone(WOOD, .25 + ax / 50 + (y + 24) / 120 + (round(y) % 7 === 0 ? .12 : 0), ...at(x, y));
                if (open) return ax > 20 ? WOOD[1] : ax > 18 ? WOOD[4] : hypot(x / 18, (y + 1) / 20) < 1 ? '#1a0820' : '#30102c';
                const pane = ax > 2.5 && ax < 21 && y > -18 && y < 17;
                return !pane ? (ax < 1 ? WOOD[4] : WOOD[1]) : tone(GLASS, .55 + (x * .6 + y) / 70 + (abs((x - y) % 17) < 2 ? -.4 : 0), ...at(x, y));
            });
            function sqrtArch(u) { return Math.sqrt(max(0, 1 - u * u)); }
            const ROOM = 200, upright = once(() => { const c = document.createElement('canvas'); c.width = c.height = ROOM; return c; });
            const art = once(() => [body(false), body(true)]), shade = once(() => paint(26, 18, (x, y) => abs(x) < 6 + (y + 9) * .4 ? tone(['#fff6d0', '#ffd070', '#d88838', '#8a4a28'], .15 + (y + 9) / 24 + abs(x) / 40, x + 40, y + 40) : null));

            const forks = {id: 'forks', tell: .8, length: 3.8, rest: .9, step(t, dt, api) {
                /* Three at a time, laid as for dinner. */
                if (api.every(t, dt, .95 - api.level * .09)) { const a = api.dream.aim(api.boss.x, api.boss.y + 14, 74), n = api.level > 1 ? 2 : 1; for (let i = -n; i <= n; i++) api.shoot(0, 14, a + i * .3, 74); }
            }};
            const plates = {id: 'plates', tell: .8, length: 4, rest: .9, step(t, dt, api) {
                if (api.every(t, dt, .42 - api.level * .045)) { const k = floor(t / .4) & 1; api.shoot(k ? 26 : -26, 8, api.dream.aim(api.boss.x, api.boss.y, 60) + .55 * sin(t * 2.3), 60, k ? CURL : CURL2); }
            }};
            const crumbs = {id: 'crumbs', tell: .7, length: 3.6, rest: .8, step(t, dt, api) {
                if (api.every(t, dt, 1.05 - api.level * .08)) { const n = 5 + api.level, gap = floor(api.random() * 5) - 2; for (let i = -n; i <= n; i++) if (abs(i - gap) > 1) api.shoot(0, 10, DOWN + i * 1.2 / n, 56, i & 1 ? undefined : BIG); }
            }};
            const inside = {id: 'inside', x: 0, y: 0, w: 42, h: 42, weak: true}, front = {id: 'front', x: 0, y: 0, w: 74, h: 58};
            const parts = [inside, front, ...LIDS.map(l => ({id: l.id, x: 0, y: 0, w: l.w, h: l.h, open: () => true}))];
            const NEED = [3, 4, 5, 5], OPEN = 5, CRASH = 15;

            BOSSES.b8 = {
                id: 'b8', name: 'The Good Room', line: 'Nobody was ever allowed to sit in it.', w: 92, h: 80, enter: 3.2, trick: true,
                hints: ['It keeps its doors shut, but it is top-heavy. Look at the walls.', 'The eyes in the walls are only asleep. A few shots would wake one.', 'Shoot a sleeping eye until it looks. The Good Room falls there and breaks open.'],
                move(t, phase, out) { out.x = 90 + 3 * sin(t * .9); out.y = 57 + 2 * sin(t * 1.3); },
                phases: [
                    {hp: 54, parts, attacks: [forks, crumbs]},
                    {hp: 62, parts, attacks: [plates, forks, crumbs]}
                ],
                start(api, phase) {
                    const b = api.boss;
                    if (!b.phase) b.room = {wall: 0, from: 0, fall: 1, open: 0, wake: [0, 0, 0, 0], stuck: 0, spin: 0};
                    b.room.open = 0;
                },
                steer(api, phase, out, dt) {
                    const {boss: b, g} = api, r = b.room, to = STAND[r.wall], from = STAND[r.from];
                    for (const l of LIDS) { const p = b.parts.find(q => q.id === l.id); p.x = l.x - b.x; p.y = l.y - b.y; p.alive = l.wall !== r.wall; }
                    for (let i = 0; i < 4; i++) { if (i !== r.wall && r.wake[i] > 0 && r.wake[i] < 9) r.wake[i] = max(0, r.wake[i] - dt * .15); }
                    if (b.entering > 0) return;
                    r.landed = r.fall < 1 ? 0 : (r.landed ?? 1) + dt;
                    if (r.fall < 1) {
                        r.fall = min(1, r.fall + dt / .95);
                        const k = r.fall * r.fall; out.x = from.x + (to.x - from.x) * k; out.y = from.y + (to.y - from.y) * k;
                        b.x = out.x; b.y = out.y;
                        if (r.fall >= 1) {
                            r.open = OPEN + (api.mode.level ? 0 : 1.5); r.stuck = 0; b.hurt = 1; b.attack.state = 'rest'; b.attack.t = 0;
                            api.emit('crash', b.x, b.y, api.gain(500)); api.clear();
                            b.hp -= CRASH; if (b.hp <= 0) { api.endPhase(); return; }
                        }
                    } else { out.x += to.x - 90; out.y += to.y - 57; }
                    if (r.open > 0) { r.open -= dt; b.attack.t = min(b.attack.t, .2); } else if (r.fall >= 1) r.stuck += dt;
                    b.parts[0].alive = r.open > 0; b.parts[1].alive = r.open <= 0;
                    for (let i = 0; i < 4; i++) g.eyes[i] = i === r.wall ? 1 : r.wake[i] / NEED[api.mode.level];
                },
                hit(api, part) {
                    const b = api.boss, r = b.room, lid = LIDS.find(l => l.id === part.id);
                    if (part.id === 'front') return 'deflect';
                    if (!lid) return '';
                    if (r.fall < 1) return 'deflect';
                    part.hurt = 1; r.stuck = min(r.stuck, 40);
                    api.emit('hit', b.x + part.x, b.y + part.y, 1, 'boss');
                    if ((r.wake[lid.wall] += api.knock()) > NEED[api.mode.level] - .7) { r.wake.fill(0); r.from = r.wall; r.wall = lid.wall; r.fall = 0; r.open = 0; api.dream.turnRoom(lid.wall); }
                    return 'taken';
                },
                /* Its glass would flicker as it turns over in the air, so it falls in shadow. */
                dim: boss => boss.room.fall < 1 ? .78 * min(1, boss.room.fall * 7) : max(0, .78 - (boss.room.landed || 0) * 2.6),
                stuck: boss => boss.room.stuck,
                /* What is worth shooting at, for the pilot. */
                lure: (boss, part) => part.id === 'inside' ? 90 : part.id === 'front' || boss.room.fall < 1 ? 0 : 60 + boss.room.wake[LIDS.find(l => l.id === part.id).wall] * 12,
                draw(ctx, boss, t, calm) {
                    const {x, y, dying} = boss, r = boss.room || {wall: 0, from: 0, fall: 1, open: 0, wake: [0, 0, 0, 0]}, wide = r.open > 0 || dying > 0;
                    /* The eyes in the walls: shut, but a lid that has been knocked on does not close all the way again. */
                    if (dying < .5) for (const l of LIDS) {
                        const shut = l.wall === r.wall ? 1 : r.wake[l.wall] / 4 * .7 + (calm ? 0 : .07 + .07 * sin(t * 5 + l.wall * 2) * (sin(t * .9 + l.wall) > .3 ? 1 : 0));
                        const flat = l.wall === 0, ex = l.wall === 0 ? 90 : l.wall === 1 ? 180 : 0, ey = l.wall === 0 ? 0 : 104;
                        wallEye(ctx, ex, ey, l.wall, boss.entering > 0 ? 0 : shut, boss, flat);
                    }
                    if (dying > .92) return;
                    const spin = r.fall < 1 ? r.fall * r.fall : 1, a0 = TURN[r.from], turn = ((TURN[r.wall] - a0 + PI * 5) % TAU) - PI, picture = art()[wide ? 1 : 0];
                    /* The room is put together upright, then turned as one picture in sixteenths of a turn, pixel for pixel. */
                    const page = upright(), to = page.getContext('2d'), angle = round((a0 + turn * spin) / TAU * 16) / 16 * TAU, c = round(cos(angle) * 1e6) / 1e6, s = round(sin(angle) * 1e6) / 1e6;
                    to.setTransform(1, 0, 0, 1, 0, 0); to.clearRect(0, 0, ROOM, ROOM); to.translate(ROOM / 2, ROOM / 2);
                    if (dying > 0) waver(to, picture, 0, 0, dying * 20, t, dying);
                    else {
                        const step = calm ? 0 : floor(t * 5) & 1; put(to, picture, 0, step && r.fall >= 1 && !wide ? 1 : 0);
                        /* A standard lamp for a head, and it nods. */
                        put(to, shade(), -24 + (calm ? 0 : sin(t * 1.7) * 2), -36); put(to, shade(), 24 + (calm ? 0 : sin(t * 1.7 + 1) * 2), -36);
                    }
                    if (!dying || dying < .4) {
                        /* Behind the glass somebody has been sitting very still. Open, one sees it was looking. */
                        const look = clamp(((boss.ship || 90) - x) / 50, -1, 1) * (r.wall === 0 ? -1 : 0), up = r.wall === 0 ? -.8 : .2;
                        if (wide) eye(to, 0, 0, 16, 14, clamp(1 - dying * 2.5), look, up, boss.hurt > .4 ? '#ffc0c8' : '#fff6e0', '#e0503c', '#14060a', '#96345c');
                        else { const nervous = max(...r.wake) > 0 ? sin(t * 16) * .7 : look; eye(to, -11, -3, 6, 5, telling(boss) ? 1 : .55, nervous, up, '#fff6e0', '#2f7a68', '#14060a', '#4878a8'); eye(to, 11, -3, 6, 5, telling(boss) ? 1 : .55, nervous, up, '#fff6e0', '#2f7a68', '#14060a', '#4878a8'); }
                    }
                    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.transform(c, s, -s, c, round(x), round(y)); ctx.drawImage(page, -ROOM / 2, -ROOM / 2); ctx.restore();
                    if (telling(boss)) gather(ctx, x, y + 14, boss.attack.p, t, '#a8ffd8', 26);
                }
            };
            /* Half an eye that sticks out of a wall. */
            function wallEye(ctx, ex, ey, wall, open, boss, flat) {
                const far = 21, looking = wall === (boss.room ? boss.room.wall : 0);
                for (let a = -far; a <= far; a++) {
                    const u = a / far, lid = round((1 - u * u) * 19), lit = round(lid * clamp(open));
                    if (lid < 1) continue;
                    const dot = (from, long, colour) => { if (long <= 0) return; ctx.fillStyle = ink(colour); if (flat) ctx.fillRect(ex + a, from, 1, long); else ctx.fillRect(wall === 1 ? ex - from - long : from, ey + a, long, 1); };
                    dot(0, lid + 2, DARK); dot(0, lid, abs(a) % 5 === 2 ? '#d8909c' : '#f0b4b0'); dot(max(0, lid - 2), 2, WHITE);
                    if (lit > 1) { dot(0, lit, '#fff6e0'); const s = Math.sqrt(max(0, 60 - a * a)); if (s > 1) dot(0, min(lit, round(s + 3)), looking ? '#ff8a3c' : '#c05a34'); if (abs(a) < 4) dot(1, min(lit - 1, 6), DARK); }
                    else if (abs(a) % 6 === 0) dot(lid, 4, '#f0b4b0');
                }
            }
        }

        /* ---------- 9. The Last Word: a mouth. What it says can be sent back to it ---------- */
        {
            own('b9');
            const LIP = ['#e8dcf4', '#b494c4', '#7e5a96', '#523468', '#2a143c'], TOOTH = ['#fffbe8', '#efe0b0', '#c0a470', '#745a48'], WORDS = [['STAY', 'MORE', 'CLOSER', 'OPEN'], ['LISTEN', 'SWALLOW', 'AGAIN', 'HUNGRY']], HURT = 6, FRAMES = 6;
            const inner = open => 2 + open * 27, art = once(() => Array.from({length: FRAMES}, (_, n) => {
                const open = n / (FRAMES - 1), gapY = inner(open), high = 17 + open * 23;
                return paint(122, 88, (x, y) => {
                    const u = x / 59, w = 1 - u * u; if (w <= 0) return null;
                    const bow = y < 0 ? 5 * Math.exp(-((abs(x) - 13) ** 2) / 90) - 4 * Math.exp(-x * x / 40) : 0, out = high * Math.sqrt(w) * (.55 + .45 * w) + bow + 3, iu = x / 49, iw = 1 - iu * iu, inn = iw > 0 ? gapY * Math.sqrt(iw) : -1, ay = abs(y);
                    if (ay > out) return null;
                    if (ay > inn || inn < 1.5) { /* lips: creased, and wet along the middle */
                        const v = inn > 0 ? (ay - inn) / max(1, out - inn) : ay / out;
                        if (inn < 1.5 && ay < 1.2) return LIP[4];
                        const crease = sin(x * .55 + sin(y * .3) * 1.2) * .1, shine = y > 0 && abs(v - .42) < .13 && abs(x + 14) < 13 || y < 0 && abs(v - .5) < .1 && abs(x - 16) < 8;
                        return shine ? LIP[0] : tone(LIP, .28 + v * .44 + crease + (y > 0 ? .02 : .12), x + 90, y + 90);
                    }
                    const slot = floor((x + 70) / 10), c = (slot + .5) * 10 - 70, long = min(gapY * .52, (y < 0 ? 11 : 9) + (slot * 5 % 4)) * (abs(c) < 40 ? 1 : .6), top = gapY * Math.sqrt(max(0, 1 - (c / 49) ** 2)), d = top - ay, half = 4.4 - max(0, d - long + 3) * .7;
                    if (gapY > 5 && d < long && abs(x - c) < half) return tone(TOOTH, d / long * .5 + abs(x - c) / 9, x + 90, y + 90);
                    return d < long + 2 ? '#3a0c24' : '#14040f';
                });
            }));
            /* It talks: one letter every so often, side by side, so that a word can be read as it falls. */
            const say = {id: 'say', tell: 1, length: 5.4, rest: .7, step(t, dt, api) {
                const s = api.boss.speech, gap = .46;
                if (t <= dt * 1.5) {
                    const list = WORDS[min(1, api.boss.phase)], word = list[s.next++ % list.length];
                    s.text = word + word[word.length - 1].repeat(s.longer); s.longer = 0; s.said = 0; s.back = 0;
                }
                if (s.said < s.text.length && t >= s.said * gap) {
                    const n = s.text.length, step = min(24, 148 / max(1, n - 1));
                    api.say(s.text[s.said], 90 + (s.said - (n - 1) / 2) * step, api.boss.y + 12, 30 + api.level * 3);
                    s.open = 1; s.said++; api.emit('say', api.boss.x, api.boss.y, s.said);
                }
            }};
            const spit = {id: 'spit', tell: .8, length: 2.6, rest: .8, step(t, dt, api) {
                if (api.every(t, dt, .62 - api.level * .05)) { const n = 1 + (api.level > 1), a = api.aim(0, 14); for (let i = -n; i <= n; i++) api.shoot(0, 14, a + i * .34, 66, i ? undefined : BIG); api.boss.speech.open = .7; }
            }};
            const chew = {id: 'chew', tell: .9, length: 3.4, rest: .8, step(t, dt, api) {
                /* A row of teeth with one missing. */
                if (api.every(t, dt, 1.35 - api.level * .1)) { const gap = 1 + floor(api.random() * 6); for (let i = 0; i < 8; i++) if (i !== gap && i !== gap + 1) api.shoot((i - 3.5) * 20 - (api.boss.x - 90), 16, DOWN, 58); api.boss.speech.open = 1; }
            }};
            const mouth = {id: 'mouth', x: 0, y: 2, w: 100, h: 34, weak: true};
            BOSSES.b9 = {
                id: 'b9', name: 'The Last Word', line: 'It always gets it.', w: 122, h: 78, enter: 3, trick: true, restraint: true, picky: true,
                hints: ['It eats your shots, and its next word only gets longer.', 'Its words are made of letters. Letters can be sent back.', 'Hold fire at the mouth. Shoot the falling letters, and it chokes on them.'],
                move(t, phase, out) { out.x = 90 + (phase ? 16 : 9) * sin(t * .55); out.y = 58 + 3 * sin(t * 1.1); },
                phases: [{hp: 58, parts: [mouth], attacks: [say, spit]}, {hp: 72, parts: [mouth], attacks: [say, chew, say, spit]}],
                start(api, phase) { const b = api.boss; if (!b.phase) b.speech = {text: '', said: 0, back: 0, longer: 0, next: 0, open: 0, jaw: .34, choke: 0, stuck: 0, eaten: 0}; b.speech.stuck = 0; },
                steer(api, phase, out, dt) {
                    const s = api.boss.speech; s.open = max(0, s.open - dt * 2.6); s.jaw += clamp(max(s.open, s.choke * .7, telling(api.boss) ? api.boss.attack.p * .35 : 0, .34) - s.jaw, -dt * .28, dt * .9); if (s.choke > 0) s.choke = max(0, s.choke - dt * 1.4); if (!api.boss.entering) s.stuck += dt;
                },
                hit(api, part, shot) {
                    const s = api.boss.speech; s.open = max(s.open, .5);
                    if (shot.volley !== s.eaten) { s.eaten = shot.volley; s.longer = min(3, s.longer + 1); api.emit('swallow', shot.x, shot.y, 0); }
                    return 'taken';
                },
                fed(api, letter) {
                    const b = api.boss, s = b.speech; s.open = 1; s.choke = 1; s.stuck = 0; b.hurt = 1; b.hp -= HURT; s.back++;
                    api.emit('choke', letter.x, letter.y, api.gain(200), 'boss');
                    if (s.text && s.back === s.text.length) { b.hp -= HURT * 2; api.emit('bossPart', b.x, b.y, api.gain(2000), 'word'); } // the whole word, taken back
                    if (b.hp <= 0) api.endPhase();
                },
                stuck: boss => boss.speech.stuck, lure: () => 0,
                draw(ctx, boss, t, calm) {
                    const s = boss.speech || {jaw: .34, choke: 0}, {dying} = boss;
                    const open = dying ? clamp(.6 + dying) * (1 - dying) : clamp(s.jaw + (calm ? 0 : .04 * sin(t * 2))), n = round(open * (FRAMES - 1)), picture = art()[n];
                    const x = boss.x, y = boss.y + (s.choke > 0 && !calm ? round(sin(t * 5) * s.choke) : 0), look = clamp(((boss.ship || 90) - x) / 60, -1, 1);
                    if (dying) { waver(ctx, picture, x, y, dying * 26, t, dying); return; }
                    put(ctx, picture, x, y);
                    /* Down there is somebody who would rather not hear it. */
                    if (n > 2) eye(ctx, x, y + 1, 11, round(inner(open) * .36), clamp(1.1 - s.choke), look, .5, '#fff2d0', '#3cbcae', '#0c0410', '#523468');
                    for (const [ex, ey, r] of [[-46, -25, 6], [47, -24, 5], [-30, 31, 4], [33, 32, 5], [0, -34, 5]]) eye(ctx, x + ex * (1 - open * .06), y + ey * (.75 + open * .3), r, r - 1, s.choke > .3 ? 0 : (calm ? 1 : clamp(4 * abs(sin(t * .8 + ex)))), look, .6, '#fff2d0', '#3cbcae', '#0c0410', '#7e5a96');
                    if (telling(boss)) gather(ctx, x, y, boss.attack.p, t, '#8ff0ff', 30);
                }
            };
        }

        return BOSSES;
    }
    return {bosses};
});

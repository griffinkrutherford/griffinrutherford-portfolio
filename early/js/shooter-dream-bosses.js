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

    function bosses({clamp, telling, own}) {
        const DOWN = Math.PI / 2, {sin, abs, floor, max, min} = Math, BOSSES = {};
        const BIG = {size: 2}, CURL = {turn: .3}, CURL2 = {turn: -.3};

        /* ---------- 8. The Good Room: the settee nobody was allowed to sit on; drawn in shooter-boss-looks-2.js ---------- */
        {
            own('b8');
            /* Where it stands on each wall. */
            const STAND = [{x: 90, y: 63}, {x: 135, y: 104}, null, {x: 45, y: 104}];
            const LIDS = [{id: 'ceiling', wall: 0, x: 90, y: 27, w: 34, h: 18}, {id: 'right', wall: 1, x: 170, y: 104, w: 20, h: 34}, {id: 'left', wall: 3, x: 10, y: 104, w: 20, h: 34}];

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
                hints: ['The cord keeps everybody off, but it is top-heavy. Look at the walls.', 'The eyes in the walls are only asleep. A few shots would wake one.', 'Shoot a sleeping eye until it looks. The Good Room falls there and breaks open.'],
                move(t, phase, out) { out.x = 90 + 3 * sin(t * .9); out.y = 63 + 2 * sin(t * 1.3); },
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
                    } else { out.x += to.x - 90; out.y += to.y - 63; }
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
            };
        }

        /* ---------- 9. The Last Word: what it says can be sent back to it. Its picture is in shooter-boss-looks.js ---------- */
        {
            own('b9');
            const WORDS = [['STAY', 'MORE', 'CLOSER', 'OPEN'], ['LISTEN', 'SWALLOW', 'AGAIN', 'HUNGRY']], HURT = 6;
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
                hints: ['It eats your shots, and its next word only gets longer.', 'Its words are made of letters. Letters can be sent back.', 'Hold fire at the bellows. Shoot the falling letters, and it chokes on them.'],
                move(t, phase, out) { out.x = 90 + (phase ? 16 : 9) * sin(t * .55); out.y = 58 + 3 * sin(t * 1.1); },
                phases: [{hp: 58, parts: [mouth], attacks: [say, spit]}, {hp: 72, parts: [mouth], attacks: [say, chew, say, spit]}],
                start(api, phase) { const b = api.boss; if (!b.phase) b.speech = {text: '', said: 0, back: 0, longer: 0, next: 0, open: 0, jaw: .34, choke: 0, stuck: 0, eaten: 0}; b.speech.stuck = 0; },
                steer(api, phase, out, dt) {
                    const s = api.boss.speech; s.open = max(0, s.open - dt * 2.6); s.jaw += clamp(max(s.open, s.choke * .7, telling(api.boss) ? api.boss.attack.p * .35 : 0, .34) - s.jaw, -dt * .28, dt * .45); /* unhurried: the bellows is all fine folds, and they flicker when it is pulled open quickly */ if (s.choke > 0) s.choke = max(0, s.choke - dt * 1.4); if (!api.boss.entering) s.stuck += dt;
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
                stuck: boss => boss.speech.stuck, lure: () => 0
            };
        }

        return BOSSES;
    }
    return {bosses};
});

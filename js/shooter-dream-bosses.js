/*
 * The bosses of the worlds after the end. Each has one weakness, and it is the rule of its own world.
 * shooter-bosses.js hands over its brushes and joins these to the others.
 *
 * Besides the usual parts and attacks these use three hooks of the engine:
 *   start(api, phase)              a phase begins
 *   steer(api, phase, out, dt)     every step: may change where the boss goes, open and shut its parts
 *   hit(api, part, shot)           a shot arrives; returns 'deflect' or 'taken' to deal with it here
 * `hints` are shown one by one while the player makes no progress (HINTS_AT in shooter-core.js). The last one says what to do.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterDreamBosses = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function bosses({paint, once, put, waver, eye, gather, tone, clamp, smooth, telling, DARK, WHITE, WARN}) {
        const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, cos, abs, floor, round, hypot, max, min, PI} = Math, BOSSES = {};
        const BIG = {size: 2}, CURL = {turn: .3}, CURL2 = {turn: -.3};

        /* ---------- 8. The Good Room: all the furniture nobody was allowed to touch ---------- */
        {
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
                    if (++r.wake[lid.wall] > NEED[api.mode.level] - .7) { r.wake.fill(0); r.from = r.wall; r.wall = lid.wall; r.fall = 0; r.open = 0; api.dream.turnRoom(lid.wall); }
                    return 'taken';
                },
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
                    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(round(x), round(y)); ctx.rotate(a0 + turn * spin);
                    if (dying > 0) waver(ctx, picture, 0, 0, dying * 20, t, dying);
                    else {
                        const step = calm ? 0 : floor(t * 5) & 1; put(ctx, picture, 0, step && r.fall >= 1 && !wide ? 1 : 0);
                        /* A standard lamp for a head, and it nods. */
                        put(ctx, shade(), -24 + (calm ? 0 : sin(t * 1.7) * 2), -36); put(ctx, shade(), 24 + (calm ? 0 : sin(t * 1.7 + 1) * 2), -36);
                    }
                    if (!dying || dying < .4) {
                        /* Behind the glass somebody has been sitting very still. Open, one sees it was looking. */
                        const look = clamp(((boss.ship || 90) - x) / 50, -1, 1) * (r.wall === 0 ? -1 : 0), up = r.wall === 0 ? -.8 : .2;
                        if (wide) eye(ctx, 0, 0, 16, 14, clamp(1 - dying * 2.5), look, up, boss.hurt > .4 ? '#ffc0c8' : '#fff6e0', '#e0503c', '#14060a', '#96345c');
                        else { const nervous = max(...r.wake) > 0 ? sin(t * 16) * .7 : look; eye(ctx, -11, -3, 6, 5, telling(boss) ? 1 : .55, nervous, up, '#fff6e0', '#2f7a68', '#14060a', '#4878a8'); eye(ctx, 11, -3, 6, 5, telling(boss) ? 1 : .55, nervous, up, '#fff6e0', '#2f7a68', '#14060a', '#4878a8'); }
                    }
                    ctx.restore();
                    if (telling(boss)) gather(ctx, x, y + 14, boss.attack.p, t, '#a8ffd8', 26);
                }
            };
            /* Half an eye that sticks out of a wall. */
            function wallEye(ctx, ex, ey, wall, open, boss, flat) {
                const far = 21, looking = wall === (boss.room ? boss.room.wall : 0);
                for (let a = -far; a <= far; a++) {
                    const u = a / far, lid = round((1 - u * u) * 19), lit = round(lid * clamp(open));
                    if (lid < 1) continue;
                    const dot = (from, long, colour) => { if (long <= 0) return; ctx.fillStyle = colour; if (flat) ctx.fillRect(ex + a, from, 1, long); else ctx.fillRect(wall === 1 ? ex - from - long : from, ey + a, long, 1); };
                    dot(0, lid + 2, DARK); dot(0, lid, abs(a) % 5 === 2 ? '#d8909c' : '#f0b4b0'); dot(max(0, lid - 2), 2, WHITE);
                    if (lit > 1) { dot(0, lit, '#fff6e0'); const s = Math.sqrt(max(0, 60 - a * a)); if (s > 1) dot(0, min(lit, round(s + 3)), looking ? '#ff8a3c' : '#c05a34'); if (abs(a) < 4) dot(1, min(lit - 1, 6), DARK); }
                    else if (abs(a) % 6 === 0) dot(lid, 4, '#f0b4b0');
                }
            }
        }

        return BOSSES;
    }
    return {bosses};
});

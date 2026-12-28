/*
 * The bosses of pack K1. As in shooter-deep-bosses.js each has one weakness, and it is the rule of its own world.
 * Two more hooks here:  bubble(api, b)  a bubble has reached it; true if it keeps the bubble.   pressed(api, page)  the page folds.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK1Bosses = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function bosses({clamp, smooth}) {
        const DOWN = Math.PI / 2, TAU = Math.PI * 2, {sin, abs, floor, round, hypot, max, min} = Math, BOSSES = {};
        const BIG = {size: 2}, CURL = {turn: .24}, CURL2 = {turn: -.24}, FALL = {accel: 26};
        const rest = b => { b.attack.t = min(b.attack.t, .2); };

        /* ---------- The Lifeguard: a pelican that holds its breath; drawn in shooter-boss-looks-2.js ---------- */
        {
            const NEED = [3, 5, 6, 6], OPEN = 7, RISE = 22;
            const whistle = {id: 'whistle', tell: .8, length: 3.8, rest: .8, step(t, dt, api) {
                /* Three blasts, each a bow that leans the other way. */
                if (!api.every(t, dt, 1.2 - api.level * .08)) return; const side = floor(t / 1.1) & 1 ? 1 : -1, n = 3 + (api.level > 1), a = api.aim(0, 26); for (let i = -n; i <= n; i++) if (i !== side) api.shoot(0, 26, a + i * .27, 60, side > 0 ? CURL : CURL2);
            }};
            const lanes = {id: 'lanes', tell: .8, length: 4.6, rest: .9, step(t, dt, api) {
                /* Lanes one, three and five, and then two, four and six. */
                if (!api.every(t, dt, .34)) return; const odd = floor(t / 1.7) & 1, part = t % 1.7; if (part > 1.02 + api.level * .1) return; for (let i = 0; i < 3; i++) api.shoot(15 + (i * 2 + odd) * 30 - api.boss.x, 4, DOWN, 72);
            }};
            const bomb = {id: 'bomb', tell: .7, length: 3.8, rest: .8, step(t, dt, api) {
                /* Somebody jumps, and it splashes. */
                if (api.every(t, dt, 1.25 - api.level * .1)) { const a = api.aim(0, 20); api.shoot(0, 20, a, 88, BIG); for (let i = 1; i < 3 + (api.level > 1); i++) for (const s of [-1, 1]) api.shoot(s * i * 5, 16, a + s * i * .34, 58, FALL); }
            }};
            const parts = [{id: 'face', x: 0, y: -4, w: 54, h: 44, weak: true}, {id: 'body', x: 0, y: 4, w: 78, h: 60}];
            BOSSES.bk1a = {
                id: 'bk1a', name: 'The Lifeguard', line: 'It has never lost anyone. They are all still here.', w: 94, h: 80, enter: 3, trick: true,
                hints: ['Water does not hurt it. It has been down here for years.', 'It holds on to every bubble. Too many of them, and it will not stay down.', 'Let bubbles rise into it, or shove them there. When it hangs in the air and gasps, fly up close and shoot.'],
                move(t, phase, out) { out.x = 90 + (phase ? 40 : 28) * sin(t * .45); out.y = 98 + 5 * sin(t * .9); },
                phases: [{hp: 52, parts, attacks: [whistle, bomb]}, {hp: 60, parts, attacks: [lanes, whistle, bomb]}],
                start(api) { const b = api.boss; if (!b.phase) b.guard = {air: 0, need: 0, up: 0, open: 0, stuck: 0, got: 0}; Object.assign(b.guard, {air: 0, need: NEED[api.level], open: 0, stuck: 0}); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.guard; b.shipY = api.g.ship.y; s.got = max(0, s.got - dt * 3); s.up += clamp((s.open > 0 ? 1 : s.air / s.need * .3) - s.up, -dt * .45, dt * .45); out.y -= RISE * smooth(s.up);
                    b.parts[0].alive = s.open > 0; if (b.entering || b.ease > 0) return;
                    if (s.open > 0) { rest(b); s.open -= dt; if (s.open <= 0) { s.air = 0; api.emit('puff', b.x, b.y, 1); for (let i = -4; i <= 4; i++) if (i) api.shoot(0, 26, DOWN + i * .3, 54); } } else s.stuck += dt;
                },
                hit: (api, part) => part.id === 'body' ? api.boss.guard.open > 0 ? 'pass' : 'deflect' : '',
                bubble(api, bubble) {
                    const b = api.boss, s = b.guard; if (s.open > 0 || b.ease > 0) return false;
                    s.air += bubble.n > 3 ? 2 : 1; s.got = 1; s.stuck = 0; api.emit('bonk', bubble.x, bubble.y, 1, 'boss'); api.gain(300);
                    if (s.air >= s.need) { s.open = OPEN + (api.level ? 0 : 1.5); b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y, api.gain(1500), 'air'); }
                    return true;
                },
                stuck: b => b.guard.stuck, lure: (b, p) => p.id === 'face' ? 90 : b.guard.open > 0 ? 0 : 60, wish: g => g.boss.guard.open > 0 ? g.roof : 0
            };
        }

        /* ---------- Somebody's Sweater: knitted for someone with more arms. What lives in it is small, cold, and pulls it together again; drawn in shooter-boss-looks-2.js ---------- */
        {
            const ROWS = 14, TALL = 56, WAY = [190, 230, 270, 300], OPEN = 6.5, ENDS = [-24, 0, 24], SPOTS = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
            const sleeves = {id: 'sleeves', tell: .8, length: 4, rest: .8, step(t, dt, api) {
                /* Four cuffs, and each of them shakes something out in turn. */
                const wait = .5 - api.level * .04; if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5) % 4, side = n & 1 ? 1 : -1, low = n > 1, x = side * (low ? 50 : 46), y = low ? 22 : -4; for (let i = -1; i <= 1; i++) api.shoot(x, y, max(.5, min(2.64, api.aim(x, y))) + i * .3, 64);
            }};
            const purl = {id: 'purl', tell: .7, length: 4.4, rest: .8, step(t, dt, api) {
                /* A row is let down with three stitches dropped, and the place wanders. */
                if (!api.every(t, dt, 1.15 - api.level * .06)) return; const gap = 2 + floor((sin(floor(t / 1.05) * 2.3 + api.boss.phase) + 1) * 2.9); for (let i = 0; i < 11; i++) if (abs(i - gap) > 1) api.shoot(10 + i * 16 - api.boss.x, 22, DOWN, 58);
            }};
            const lint = {id: 'lint', tell: .7, length: 3.6, rest: .7, step(t, dt, api) { if (api.every(t, dt, .2)) api.shoot(26 * sin(t * 3.1), 20, DOWN + .75 * sin(t * 2.2), 56, {wobble: 1.4}); }};
            const parts = [{id: 'moth', x: 0, y: 2, w: 40, h: 26, weak: true}, ...ENDS.map((x, i) => ({id: `end${i}`, x, y: 40, w: 15, h: 18})), {id: 'wool', x: 0, y: 4, w: 72, h: 54}];
            const place = s => SPOTS[s.round % 3][s.round >> 1 & 1 ? 2 : 0]; // where the real end hangs this time
            BOSSES.bk1b = {
                id: 'bk1b', name: 'Somebody\'s Sweater', line: 'It was made for someone with more arms.', w: 120, h: 84, enter: 3, trick: true,
                hints: ['Wool does not mind being shot. But something moves in the collar.', 'Three threads hang from the hem. Two are tied off. One is frayed, and it twitches.', 'Shoot the frayed end and keep flying: you pull it apart, row by row. Then shoot what lives inside.'],
                move(t, phase, out) { out.x = 90 + (phase ? 26 : 20) * sin(t * .5); out.y = 72 + 4 * sin(t * 1.1); },
                phases: [{hp: 46, parts, attacks: [sleeves, lint]}, {hp: 54, parts, attacks: [purl, sleeves, lint]}],
                start(api) { const b = api.boss; if (!b.phase) b.guard = {held: false, pull: 0, open: 0, stuck: 0, round: 0, slack: 0, px: 0, py: 0, way: 1, now: '', seen: new Set()}; Object.assign(b.guard, {held: false, pull: 0, open: 0, stuck: 0, way: WAY[api.level]}); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.guard, {ship} = api.g, flown = min(4, hypot(ship.x - s.px, ship.y - s.py)); s.px = b.shipX = ship.x; s.py = b.shipY = ship.y; b.parts[0].alive = s.open > 0; for (let i = 0; i < 3; i++) b.parts[i + 1].alive = !s.held && s.open <= 0;
                    if (b.entering || b.ease > 0) return;
                    const a = b.attack, fresh = a.state !== 'rest' && !s.seen.has(a.id) || phase.owes && !s.seen.has(phase.owes); if (a.state === 'fire') s.now = a.id; else if (s.now) { if (a.state === 'rest' && s.open <= 0) s.seen.add(s.now); s.now = ''; } // what it can do is shown once before anybody may cut it short
                    if (s.open > 0) { rest(b); s.open -= dt; s.pull = min(1, s.open / 1.2); if (s.open <= 0) { s.pull = 0; s.round++; api.emit('repay', b.x, b.y); } return; }
                    s.stuck += dt;
                    if (!s.held) { s.pull = max(0, s.pull - dt * .3); return; } // it knits
                    if (ship.dead > 0 || ship.taken > 0) { s.held = false; return; }
                    const rows = floor(s.pull * ROWS); s.pull += flown / s.way; if (fresh && s.pull >= .99) { s.pull = .99; s.stuck = 0; return; } s.slack = flown > .15 ? 0 : s.slack + dt; s.stuck = 0; if (s.slack > 2.6) { s.held = false; api.emit('leave', ship.x, ship.y); return; }
                    if (floor(s.pull * ROWS) > rows) api.emit('ravel', b.x + 30 * sin(rows * 2), b.y + TALL / 2 - rows * 3, rows);
                    if (s.pull >= 1) { s.pull = 1; s.held = false; s.open = OPEN + (api.level ? 0 : 1.5); b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y, api.gain(1500), 'wool'); }
                },
                hit(api, part) {
                    const s = api.boss.guard; if (part.id === 'moth') return ''; if (s.open > 0) return 'pass'; if (part.id === 'wool') return 'deflect';
                    if (+part.id[3] === place(s)) { s.held = true; s.slack = 0; s.stuck = 0; api.emit('meet', api.boss.x + part.x, api.boss.y + part.y, 1); } return 'deflect';
                },
                stuck: b => b.guard.stuck, lure: (b, p) => p.id === 'moth' ? 90 : p.id === `end${place(b.guard)}` ? 80 : 0,
                targets(g, consider) { const b = g.boss, s = b.guard; if (b.entering) return; if (s.held) consider(floor(g.time / .8) & 1 ? 40 : 140, 60, 0, 120, -1); else for (const p of b.parts) if (p.alive) { const worth = this.lure(b, p); if (worth) consider(b.x + p.x, b.y + p.y, 0, worth, -1); } }
            };
        }

        /* ---------- The Weather House: one of them comes out for the sun, one for the rain; drawn in shooter-boss-looks-2.js ---------- */
        {
            const NEED = 6.5;
            const sun = {id: 'sun', tell: .8, length: 4, rest: .9, step(t, dt, api) {
                /* Rays: a wheel with a piece out of it, and the piece goes round. */
                const wait = 1.05 - api.level * .06; if (!api.every(t, dt, wait)) return; const n = floor(t / wait + .5), gap = DOWN + .55 * sin(n * 1.9); for (let i = 0; i < 18; i++) { const a = DOWN + (i - 8.5) * .19; if (abs(a - gap) > .3) api.shoot(-22, 14, a, 60); }
            }};
            const shower = {id: 'shower', tell: .8, length: 4.6, rest: .9, step(t, dt, api) {
                /* It rains everywhere but under one umbrella, and that goes for a walk. */
                if (!api.every(t, dt, .17)) return; const n = floor(t / .17 + .5), x = 10 + (n * 67 + 13) % 161, dry = 90 + 58 * sin(t * .8 + api.boss.phase * 2); if (abs(x - dry) > 24) api.shoot(x - api.boss.x, -6, DOWN + .06, 88);
            }};
            const change = {id: 'change', tell: .7, length: 3.6, rest: .7, step(t, dt, api) { if (api.every(t, dt, .5 - api.level * .03)) { const side = floor(t / .5) & 1 ? 1 : -1, a = api.aim(side * 20, 16); for (const d of [-.34, 0, .34]) api.shoot(side * 20, 16, a + d, 68); } }};
            const parts = [{id: 'pair', x: 0, y: 6, w: 44, h: 30, weak: true}, {id: 'house', x: 0, y: 2, w: 82, h: 62}], RAINY = new Set(['shower', 'airmail']);
            BOSSES.bk1c = {
                id: 'bk1c', name: 'The Weather House', line: 'One of them is always out. They have never met.', w: 108, h: 78, enter: 3, trick: true,
                hints: ['It is only paper. But whoever you shoot at is behind the door by then.', 'The page folds just ahead of you, high or low. It has never folded where the house stands.', 'Fly right up. The house must lie between the two dotted lines when the page folds. Then shoot them both.'],
                move(t, phase, out) { out.x = 90 + (phase ? 34 : 24) * sin(t * .5); out.y = 88 + 4 * sin(t * .8); },
                phases: [{hp: 48, parts, attacks: [sun, shower]}, {hp: 56, parts, attacks: [change, shower, sun]}],
                start(api) { const b = api.boss; if (!b.phase) b.guard = {open: 0, stuck: 0, who: 0, near: false}; Object.assign(b.guard, {open: 0, stuck: 0}); },
                steer(api, phase, out, dt) {
                    const b = api.boss, s = b.guard; b.parts[0].alive = s.open > 0; if (b.entering || b.ease > 0) return;
                    s.who += clamp((RAINY.has(b.attack.id) ? 1 : 0) - s.who, -dt * 2.4, dt * 2.4); s.near = api.g.page.warn > 0 && b.y > api.g.page.top && b.y < api.g.page.bottom;
                    if (s.open > 0) { rest(b); s.open -= dt; if (floor(s.open) !== floor(s.open + dt)) api.shoot(0, 18, api.aim(0, 18), 64); if (!api.g.page.folded) api.g.page.t = max(api.g.page.t, 2.6); if (s.open <= 0) api.emit('part', b.x, b.y, 0); } else s.stuck += dt;
                },
                hit: (api, part) => part.id === 'house' ? api.boss.guard.open > 0 ? 'pass' : 'deflect' : '',
                pressed(api, page) { const b = api.boss, s = b.guard; if (s.open > 0 || b.ease > 0 || b.y < page.top || b.y > page.bottom) return; s.open = NEED + api.g.rules.fold.lasts + (api.level ? 0 : 1.5); s.stuck = 0; b.hurt = 1; api.clear(); api.emit('bossPart', b.x, b.y, api.gain(1500), 'paper'); },
                stuck: b => b.guard.stuck, lure: (b, p) => p.id === 'pair' ? 90 : b.guard.open > 0 ? 0 : 60, wish: g => g.boss.guard.open > 0 ? 0 : g.roof
            };
        }
        return BOSSES;
    }
    return {bosses};
});

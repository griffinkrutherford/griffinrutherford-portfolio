/*
 * What only one boss can do. The strange bullets of shooter-attacks.js are thrown by many; those here belong to one boss each,
 * and so do their shapes and warnings (shooter-boss-own-look.js) and the floor of its room (shooter-boss-floors.js).
 *   KINDS   kind -> {boss, moves}: how it moves, in a few words. tests/shooter-boss-own.test.cjs lets no two be alike
 *   ORDER   the attacks of every stage of a boss, by name: its old ones and its own. How long the stages last is not decided here
 *   an attack: {id, tell, length, rest, settle(api, plan), step(t, dt, api)}. settle() says where everything will be when the sign begins;
 *   whatever the sign shows is what comes. boss.plan holds it, for the step and for the picture of the sign.
 * A new shot is hollow and harmless while it grows (GROWS seconds). Pure logic, nothing is allocated while a fight runs.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBossOwn = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, max, min, floor, exp, atan2, hypot, PI} = Math, TAU = PI * 2, DOWN = PI / 2, W = 180, H = 270, GROWS = .4;
    const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

    const KINDS = {
        foamcurl: {boss: 'b1', moves: 'runs in, is drawn back up, runs in farther, all in one tide'},
        moondrop: {boss: 'b1', moves: 'falls straight until a moon at the side pulls it over'},
        jelly: {boss: 'b1', moves: 'glides in pushes and turns at every push'},
        loop: {boss: 'bk1b', moves: 'falls, makes one whole loop, falls on, and loops again'},
        cable: {boss: 'bk1b', moves: 'plaits round its partner on a rope that swings'},
        dropped: {boss: 'bk1b', moves: 'hangs on a needle until its turn, then slips off faster and faster'},
        blade: {boss: 'b11', moves: 'stands still and jumps, together with all others, while a shutter is open'},
        corner: {boss: 'b11', moves: 'is part of a frame that grows as it comes nearer'},
        streak: {boss: 'b11', moves: 'is left behind hollow by a light, then all of it develops and spreads'},
        onebit: {boss: 'k5a', moves: 'drops a whole row at every tick, together with the rest of its number'},
        pasted: {boss: 'k5a', moves: 'falls in a block that is cut out and stuck in again beside itself'},
        solder: {boss: 'k5a', moves: 'runs along a wire with square corners'}
    };

    /* How far the tide has come `s` seconds after it turned, for a speed of one: two steps in, one step back. */
    const TIDE = 2.6, IN = .6, SURGE = 1.1, tide = s => IN + SURGE * cos(s / TIDE * TAU);
    /* The shutter: shut, then open. Counted from the start of the attack. `mean` is what a shot covers on average. */
    const SHUT = .44, CYCLE = .8, HASTE = CYCLE / (CYCLE - SHUT), opened = s => s % CYCLE >= SHUT;
    /* The rope: where its middle is at height y. It is held at the top and swings below; both strands go round it. */
    const PLAIT = 11, LAY = .062, rope = (x, y, s) => x + 23 * clamp((y - 60) / 186, 0, 1.1) * sin(s * 1.05);
    const LOOPS = [98, 176], RADIUS = 11, HANGS = 108, ROW = 12;

    /* The Remainder counts in eight columns. A number may come if two neighbors in it, and in the four after it, are nought in the same place. */
    const BITS = 8, BIT = 22, TICK = .32, STEP_DOWN = 16, bitX = i => 90 + (i - 3.5) * BIT, ROOMY = Array.from({length: 250}, (_, n) => n).filter(n => { let all = 0, least = 9; for (let k = 0; k < 6; k++) { all |= n + k; let ones = 0; for (let i = 0; i < 8; i++) ones += n + k >> i & 1; least = Math.min(least, ones); } if (least < 3) return false; for (let i = 1; i < 6; i++) if (!(all >> i & 3)) return true; return false; });
    const PASTE = 40, CUT = 1.15, SPACE = 11, WIRES = 46, BEND = [112, 176], JOG = 22; // how far a block moves over, and how often; the wires lie so far apart, turn at these heights, and by so much
    /* Where wire r is at height y: down, over, down, back. */
    const wire = (p, r) => p.shift + (r - (p.many - 1) / 2) * WIRES;

    const out = b => b.y > H + 6 || b.x < -14 || b.x > W + 14 || b.y < -30 || b.t > 14;
    /* Moves the mind of a shot: 0 it flies on by itself, 1 it is gone, 2 it has been moved. b.u, b.v, b.n are its memory. */
    function minds({g}) {
        const go = (b, dt) => { b.x += b.vx * dt; b.y += b.vy * dt; return out(b) ? 1 : 2; }, grown = b => { b.safe = b.t < GROWS; };
        return {
            foamcurl(b, dt) { grown(b); b.vx = 0; b.vy = b.speed * tide(g.time - b.u); return go(b, dt); },
            moondrop(b, dt) { if (b.y > 84) b.vx = clamp(b.vx + b.n * b.speed * .5 * dt, -b.speed * 1.5, b.speed * 1.5); return go(b, dt); },
            jelly(b, dt) {
                const every = .95, push = floor(b.t / every); if (push !== b.n) { b.n = push; b.v = -b.v; }
                const now = .34 + 1.5 * exp(-3.1 * (b.t - push * every)), a = DOWN + b.v, wall = b.x < 7 && b.v > 0 || b.x > W - 7 && b.v < 0;
                b.vx = wall ? 0 : cos(a) * b.speed * .82; b.vy = sin(a) * b.speed * .82; b.x += b.vx * now / .82 * dt; b.y += b.vy * now / .82 * dt; return out(b) ? 1 : 2; // vx, vy: a whole push on average
            },
            /* u: how much of the loop is left; n: how many it has made; v: which way round. */
            loop(b, dt) {
                if (b.u <= 0 && b.n < LOOPS.length && b.y >= LOOPS[b.n]) { b.n++; b.u = TAU; }
                if (b.u > 0) { const step = min(b.u, b.speed / RADIUS * dt); b.u -= step; b.a += b.v * step; if (b.u <= 0) b.a = DOWN; } else b.a = DOWN;
                b.vx = cos(b.a) * b.speed; b.vy = sin(b.a) * b.speed; return go(b, dt);
            },
            /* u: the middle of its rope; n: which strand; v: when the rope began to swing. */
            cable(b, dt) {
                const y = b.y + b.speed * dt, mid = rope(b.u, y, g.time - b.v), x = mid + PLAIT * sin(y * LAY + b.n * PI); grown(b);
                b.vx = clamp((mid - rope(b.u, b.y, g.time - b.v - dt)) / max(dt, .001), -90, 90); b.vy = b.speed; b.x = x; b.y = y; return out(b) ? 1 : 2;
            },
            /* u: when it slips. */
            dropped(b, dt) { grown(b); if (b.t < b.u) { b.vx = b.vy = 0; return 2; } b.speed = min(b.speed + 120 * dt, 128); b.vx = 0; b.vy = b.speed; return go(b, dt); },
            /* vx, vy say what it covers on average, for whoever looks ahead; it stands or jumps. u: when the shutter began. */
            blade(b, dt) { if (!opened(g.time - b.u)) return 2; b.x += b.vx * HASTE * dt; b.y += b.vy * HASTE * dt; return out(b) ? 1 : 2; },
            corner(b, dt) { grown(b); return go(b, dt); },
            /* u: when the count began. Everything drops at the same tick, whatever number it belongs to. */
            onebit(b, dt) { grown(b); b.vx = 0; b.vy = STEP_DOWN / TICK * b.v; const now = floor((g.time - b.u) * b.v / TICK); if (now === b.n) return 2; b.n = now; b.y += STEP_DOWN; return out(b) ? 1 : 2; },
            /* u: when it is cut out next; n: which way it goes; v: until then it is hollow. */
            pasted(b, dt) { b.safe = b.t < b.v; if (b.t >= b.u) { b.x += b.n * PASTE; b.n = -b.n; b.v = b.t + GROWS; b.u += CUT; b.safe = true; } b.vx = 0; b.vy = b.safe ? 0 : b.speed; return go(b, dt); }, // hollow it stands still: outlines that fall would flicker
            /* n: the stretch it is on, from 0; u: where its wire begins; v: to which side that turns first. */
            solder(b, dt) {
                let far = b.speed * dt; grown(b); while (far > 0) { const over = b.n & 1, goal = over ? b.u + (b.n === 1 ? b.v * JOG : 0) : b.n < 4 ? BEND[b.n >> 1] : 1e4, left = abs(goal - (over ? b.x : b.y)), step = min(far, left); if (over) b.x += Math.sign(goal - b.x) * step; else b.y += step; far -= step; if (step === left) b.n++; }
                const side = b.n === 1 ? b.v : b.n === 3 ? -b.v : 0; b.vx = side * b.speed; b.vy = side ? 0 : b.speed; b.a = side ? side > 0 ? 0 : PI : DOWN; return out(b) ? 1 : 2;
            },
            /* n 1: the light itself. Else it is hollow until u, and then leaves from the light behind the boss. */
            streak(b, dt) {
                if (b.n) return go(b, dt);
                b.safe = b.t < b.u; if (b.safe) { b.vx = b.vy = 0; return 2; }
                if (!b.vy) { const a = atan2(b.y + 74, b.x - 90); b.a = a; b.vx = cos(a) * b.speed; b.vy = sin(a) * b.speed; } return go(b, dt);
            }
        };
    }

    /* ---------- The attacks ---------- */
    const put = (api, kind, x, y, angle, speed, size) => { const b = api.shoot(x - api.boss.x, y - api.boss.y, angle, speed); if (b) { b.kind = kind; b.size = size || 1; b.a = angle; } return b; };
    const nth = (t, gap) => floor(t / gap + .5), slower = api => 1.18 - api.level * .09;
    const near = (from, to, most) => from + clamp(to - from, -most, most);

    const SHORE = 84, FOAM = 13, DOOR = 29, JELLIES = [0, -26, 22, -12, 32, 10, -32], KNIT = 30, STITCHES = 11, SIDE = 7, HOLE = 2;
    const OWN = {
        b1: {
            /* Rows of foam across the whole beach, a door in each. They come and go together, as the sea does. */
            ebb: {id: 'ebb and flow', over: 'marks', tell: 1.2, length: TIDE * 2 + .4, rest: 1.6,
                settle(api, p) { p.pace = api.mode.speed; p.many = api.level > 1 ? 3 : 2; p.wait = TIDE; p.at[0] = clamp(api.ship + (api.random() < .5 ? -26 : 26), 34, 146); for (let i = 1; i < p.many; i++) p.at[i] = clamp(p.at[i - 1] + (p.at[i - 1] < 90 ? 1 : -1) * (16 + 20 * api.random()), 34, 146); },
                step(t, dt, api) {
                    const p = api.boss.plan; if (t <= dt * 1.01) { p.from = api.g.time; p.sent = 0; }
                    if (p.sent >= p.many || t < p.sent * p.wait) return; const door = p.at[p.sent++];
                    for (let i = 0; i <= FOAM; i++) { const x = 5 + i * 170 / FOAM; if (abs(x - door) < DOOR) continue; const b = put(api, 'foamcurl', x, SHORE + 3 * sin(i * 1.3), DOWN, 62); if (b) b.u = p.from; }
                }},
            /* A curtain, and a moon that rises beside it. Under the other wall it is dry, until the moon is there. */
            pull: {id: 'moon pull', tell: 1.1, length: 5.4, rest: 1.1,
                settle(api, p) { p.side = api.ship < 90 ? -1 : 1; p.turns = 2.7; },
                step(t, dt, api) {
                    const p = api.boss.plan, wait = .2 * slower(api); if (api.every(t, dt, wait)) { const n = nth(t, wait), b = put(api, 'moondrop', 6 + n * 71 % 169, 12, DOWN, 60); if (b) b.n = t < p.turns ? p.side : -p.side; }
                    if (api.level && api.every(t, dt, 1.5, .7)) api.shoot(0, 16, api.aim(0, 16), 54);
                }},
            jellies: {id: 'little jellies', tell: .9, length: 4.2, rest: 1.1,
                settle(api, p) { p.side = api.random() < .5 ? -1 : 1; },
                step(t, dt, api) { const wait = .58 * slower(api); if (!api.every(t, dt, wait)) return; const n = nth(t, wait), b = put(api, 'jelly', clamp(api.boss.x + JELLIES[n % 7] * api.boss.plan.side, 8, 172), api.boss.y + 26, DOWN, 62, 2); if (b) { b.v = (n & 1 ? .75 : -.75) * api.boss.plan.side; b.n = 0; } }}
        },
        bk1b: {
            /* Row in row. Every stitch goes once round before the next one can hold on to it. */
            knit: {id: 'knit one', over: 'marks', tell: 1.1, length: 5, rest: 1.2,
                settle(api, p) { p.shift = 8 + 14 * api.random(); p.side = api.random() < .5 ? -1 : 1; },
                step(t, dt, api) {
                    const p = api.boss.plan, wait = 1.3 * slower(api); if (!api.every(t, dt, wait)) return; const n = nth(t, wait);
                    for (let x = p.shift + (n & 1) * KNIT / 2 - KNIT / 2; x < W - 3; x += KNIT) if (x > 3) { const b = put(api, 'loop', x, 18, DOWN, 60); if (b) { b.v = n & 1 ? -p.side : p.side; b.n = 0; b.u = 0; } }
                }},
            /* One rope, on harder games two. It hangs from above and swings; there is room on both sides of it. */
            rope: {id: 'cable stitch', over: 'marks', tell: 1.1, length: 4.8, rest: 1.3,
                settle(api, p) { p.many = api.level > 1 ? 2 : 1; p.at[0] = p.many > 1 ? 46 : clamp(api.ship, 50, 130); p.at[1] = 134; },
                step(t, dt, api) {
                    const p = api.boss.plan, wait = .15; if (t <= dt * 1.01) p.from = api.g.time; if (!api.every(t, dt, wait)) return;
                    for (let r = 0; r < p.many; r++) for (let s = 0; s < 2; s++) { const y = 20, b = put(api, 'cable', rope(p.at[r], y, api.g.time - p.from) + PLAIT * sin(y * LAY + s * PI), y, DOWN, 66); if (b) { b.u = p.at[r]; b.n = s; b.v = p.from; } }
                }},
            /* Cast on, and slipped off again one after the other; the second needle the other way round. */
            slips: {id: 'dropped stitches', over: 'marks', tell: 1, length: 4.7, rest: 1.2,
                settle(api, p) { p.side = api.random() < .5 ? -1 : 1; p.wait = 2.3; },
                step(t, dt, api) {
                    const p = api.boss.plan; if (!(t <= dt * 1.01 || api.every(t, dt, p.wait) && t < p.wait * 1.5)) return; const back = t > 1 ? -p.side : p.side, pace = .15 * slower(api);
                    for (let i = 0; i < STITCHES; i++) { const x = 10 + i * 16, turn = back > 0 ? i : STITCHES - 1 - i; if (hypot(x - api.ship, HANGS - api.g.ship.y) < 26) continue; const b = put(api, 'dropped', x, HANGS, DOWN, 16); if (b) b.u = .75 + turn * pace; }
                }}
        },
        b11: {
            /* Everything in the air is a photograph, and between two photographs it has moved. */
            shutter: {id: 'shutter speed', over: 'marks', tell: 1.1, length: CYCLE * 6, rest: 1.2,
                settle(api, p) { p.side = api.random() < .5 ? -1 : 1; },
                step(t, dt, api) {
                    const p = api.boss.plan; if (t <= dt * 1.01) p.from = api.g.time; if (!api.every(t, dt, CYCLE, SHUT)) return;
                    const n = nth(t - SHUT, CYCLE), wide = 2 + (api.level > 1), lean = clamp(api.aim(0, 6), DOWN - .75, DOWN + .75) + (n % 3 - 1) * .15 * p.side;
                    for (let i = -wide; i <= wide; i++) { const b = put(api, 'blade', api.boss.x, api.boss.y + 6, lean + i * .3, 58); if (b) b.u = p.from; }
                }},
            /* A frame starts as small as a stamp and is as wide as a door when it is here. Its lower edge has a gap, and the upper one has it too. */
            enlarger: {id: 'enlarged', over: 'marks', tell: 1.2, length: 5.2, rest: 1.3,
                settle(api, p) { p.many = 3; p.wait = 1.9; let x = api.ship; for (let i = 0; i < p.many; i++) { x = near(x, 90 + (i & 1 ? -1 : 1) * 56 * api.random(), 32); p.at[i] = clamp(x, 46, 134); p.gap[i] = 1 + floor(api.random() * (SIDE - HOLE)); } },
                step(t, dt, api) {
                    const p = api.boss.plan; if (t <= dt * 1.01) p.sent = 0; if (p.sent >= p.many || t < p.sent * p.wait) return; const n = p.sent++;
                    const small = 7, large = 47, far = 262 - 96, time = far / 54, grow = (large - small) / time, over = (p.at[n] - 90) / time;
                    for (let e = 0; e < 4; e++) for (let i = 0; i < SIDE; i++) { // along each edge, up to the next corner
                        const k = i / SIDE * 2 - 1, x = e === 0 ? k : e === 1 ? 1 : e === 2 ? -k : -1, y = e === 0 ? -1 : e === 1 ? k : e === 2 ? 1 : -k, along = e === 0 ? i : e === 2 ? SIDE - i : -1;
                        if (along >= p.gap[n] && along < p.gap[n] + HOLE) continue;
                        const vx = over + x * grow, vy = 54 + y * grow, b = put(api, 'corner', 90 + x * small, 96 + y * small, atan2(vy, vx), hypot(vx, vy)); if (b) { b.n = n; b.u = e; b.v = i; }
                    }
                }},
            /* A light is carried past the open shutter. Where it blinked nothing is on the plate. */
            exposure: {id: 'long exposure', tell: 1, length: 5.2, rest: 1.2,
                settle(api, p) { p.side = api.random() < .5 ? -1 : 1; p.wait = 2.6; for (let i = 0; i < 2; i++) { p.at[i] = clamp(near(i ? p.at[0] : api.ship, 40 + 100 * api.random(), 60), 36, 144); } },
                step(t, dt, api) {
                    const p = api.boss.plan, pass = t < p.wait ? 0 : 1, s = t - pass * p.wait, side = pass ? -p.side : p.side, many = 14, step = 1.15 / many, n = floor(s / step); if (n >= many || n === floor((s - dt) / step) && s > dt * 1.01) return;
                    const x = side > 0 ? 8 + n * 164 / (many - 1) : 172 - n * 164 / (many - 1), y = arc(x); if (n === 0) { const b = put(api, 'streak', x, y, side > 0 ? 0 : PI, 164 / 1.15 / api.mode.speed, 2); if (b) { b.n = 1; b.y -= 4; } }
                    /* Seen from the light behind the camera, where would the gap reach the ship's line? */
                    if (abs(land(x, y) - p.at[pass]) < 27) return; const b = put(api, 'streak', x, y, DOWN, 62); if (b) { b.n = 0; b.vx = b.vy = 0; b.u = 1.6 - n * step; }
                }}
        }
    };
    Object.assign(OWN, {k5a: {
        /* Five numbers in a row, each one more than the last, in eight columns: a shot for every one, room for every nought. */
        carry: {id: 'carry the one', over: 'marks', tell: 1.2, length: 5.4, rest: 1.4,
            settle(api, p) { p.gap[0] = ROOMY[floor(api.random() * ROOMY.length)]; p.many = 4 + (api.level > 0); p.wait = 1.04 * slower(api); },
            step(t, dt, api) {
                const p = api.boss.plan; if (t <= dt * 1.01) { p.from = api.g.time; p.sent = 0; } if (p.sent >= p.many || t < p.sent * p.wait) return; const n = p.gap[0] + p.sent++;
                for (let i = 0; i < BITS; i++) if (n >> 7 - i & 1) { const b = put(api, 'onebit', bitX(i), 24, DOWN, 50, 2); if (b) { b.u = p.from; b.v = api.mode.speed; b.n = floor((api.g.time - p.from) * b.v / TICK); } }
            }},
        /* A block of six. Three rows would flicker as they pass. Before it is stuck in again it is hollow for a moment, where it is going to be. */
        paste: {id: 'cut and paste', over: 'marks', tell: 1, length: 5, rest: 1.3,
            settle(api, p) { p.side = api.random() < .5 ? -1 : 1; p.many = 3 + (api.level > 1); p.wait = 1.2 * slower(api); for (let i = 0; i < 3; i++) p.at[i] = clamp(i ? 180 - p.at[i - 1] + 20 * (api.random() - .5) : api.ship, 36, 144); },
            step(t, dt, api) {
                const p = api.boss.plan; if (t <= dt * 1.01) p.sent = 0; if (p.sent >= p.many || t < p.sent * p.wait) return; const x = p.at[p.sent++ % 3], way = x < 90 ? 1 : -1;
                for (let j = 0; j < 2; j++) for (let i = -1; i <= 1; i++) { const b = put(api, 'pasted', x + i * SPACE, 26 + j * 10, DOWN, 66); if (b) { b.u = CUT; b.n = way; b.v = GROWS; } }
            }},
        /* First the wires are laid, then something runs through them. Between two wires there is room for a ship. */
        traces: {id: 'traces', over: 'marks', tell: 1.2, length: 4.8, rest: 1.6,
            settle(api, p) { p.many = 4; p.side = api.random() < .5 ? -1 : 1; p.shift = 90 + (api.ship < 90 ? -1 : 1) * (4 + 10 * api.random()); },
            step(t, dt, api) {
                const p = api.boss.plan, wait = .46 * slower(api); if (!api.every(t, dt, wait)) return; const n = nth(t, wait);
                for (let r = 0; r < p.many; r++) if ((n + r) % 3) { const x = wire(p, r); if (x < 6 || x > W - 6) continue; const b = put(api, 'solder', x, 20, DOWN, 72); if (b) { b.u = x; b.v = p.side; b.n = 0; } }
            }}
    }});
    const arc = x => 34 + 16 * cos((x - 90) / 90 * 1.3), land = (x, y) => 90 + (x - 90) * (246 + 74) / (y + 74);

    /* Which attacks a stage has, in turn. The first of the last stage stays the one that opens it. */
    const ORDER = {
        b1: [['rings', 'little jellies', 'foam', 'ebb and flow', 'drip', 'bubbles'], ['swell', 'moon pull', 'bubbles', 'ebb and flow', 'moonshine', 'little jellies', 'rings'], ['undertow', 'little jellies', 'moonshine', 'moon pull', 'foam', 'ebb and flow', 'swell']],
        bk1b: [['knit one', 'sleeves', 'cable stitch', 'wool', 'lint'], ['dropped stitches', 'sleeves', 'knit one', 'purl', 'cable stitch', 'mending'], ['unravelled', 'cable stitch', 'lint', 'dropped stitches', 'wool', 'knit one', 'purl']],
        k5a: [['carry the one', 'small change', 'traces', 'pinch'], ['cut and paste', 'pinch', 'carry the one', 'small change', 'traces'], ['rolls over', 'traces', 'cut and paste', 'pinch', 'carry the one', 'small change']],
        b11: [['glances', 'shutter speed', 'dust', 'long exposure', 'nobody move'], ['enlarged', 'glances', 'long exposure', 'retouched', 'shutter speed', 'dust']]
    };
    /* What a stage must have shown before the boss lets itself be opened, however strong the ship is. Such a stage begins with the first of its attacks. */
    const OWES = {bk1b: ['knit one', 'dropped stitches', 'cable stitch']};
    function extend(BOSSES) {
        for (const [id, stages] of Object.entries(ORDER)) {
            const boss = BOSSES[id]; if (!boss?.phases || boss.varied) continue; boss.varied = true;
            const all = {}; for (const phase of boss.phases) for (const a of phase.attacks) all[a.id] = a; for (const a of Object.values(OWN[id])) all[a.id] = a;
            stages.forEach((names, n) => { boss.phases[n].attacks = names.map(name => { if (!all[name]) throw new Error(`${id} has no attack ${name}`); return all[name]; }); if (OWES[id]) { boss.phases[n].owes = OWES[id][n]; boss.phases[n].opens = true; } });
        }
        return BOSSES;
    }
    /* An attack that was cut off by an opening is over; one that had only been announced comes again. */
    const leave = (boss, many) => { const a = boss.attack; if (a.state === 'tell') a.index = (a.index + many - 1) % many; a.state = 'rest'; a.p = 0; boss.layer = null; };
    const plan = () => ({at: [90, 90, 90], gap: [0, 0, 0], many: 0, sent: 0, side: 1, wait: 0, turns: 0, from: 0, shift: 0, pace: 1});
    return {BITS, bitX, PASTE, CUT, SPACE, BEND, JOG, wire, KINDS, OWN, ORDER, GROWS, TIDE, PLAIT, LAY, LOOPS, RADIUS, HANGS, KNIT, STITCHES, SIDE, HOLE, SHORE, DOOR, SHUT, CYCLE, rope, arc, opened, minds, extend, plan, leave};
});

/*
 * What happens when something in the shooter breaks. Each world has its own way: water rings, springs, loose pages,
 * petals, folded paper, threads, and stars that fall inwards. A hit on the beat opens into a small kaleidoscope.
 * All pieces live in fixed lists; nothing is allocated while the game runs.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k3.js')); else root.ShooterEffects = make(root.ShooterK3);
})(typeof self !== 'undefined' ? self : this, function (k3) {
    'use strict';

    const DOT = 0, PAGE = 1, PETAL = 2, SQUARE = 3, THREAD = 4, STAR = 5, COG = 6, TAU = Math.PI * 2;
    const STYLES = {
        w1: {kind: DOT, ring: 1, drag: 2.6, fall: 26, inks: ['#5fd8cf', '#8ff5ea', '#ff9fc8', '#ffe07a']},
        w2: {kind: COG, ring: 0, drag: 1.4, fall: 90, inks: ['#d8a850', '#ffb63d', '#ff5f57', '#7fe6ff']},
        w3: {kind: PAGE, ring: 0, drag: 3.2, fall: -22, inks: ['#d8c8a0', '#b8a888', '#8fd0ff', '#ff8a5a']},
        w4: {kind: PETAL, ring: 0, drag: 3, fall: 24, inks: ['#c890f0', '#9a70e0', '#c8ff6b', '#ffc05a']},
        w5: {kind: SQUARE, ring: 0, drag: 1.8, fall: 0, inks: ['#6f8be8', '#93aaff', '#ffb35a', '#58b8d8']},
        w6: {kind: THREAD, ring: 1, drag: 2.2, fall: 0, inks: ['#4fcfae', '#7dffd6', '#ff9ad0', '#c9a6f5']},
        w7: {kind: STAR, ring: 1, drag: 0.6, fall: 0, inks: ['#6f86e8', '#8fa0f0', '#e8c878', '#4f6fd0']},
        w8: {kind: SQUARE, ring: 1, drag: 1, fall: 70, inks: ['#6fc8b8', '#8fd8c8', '#ffc46a', '#5f98a8']},
        w9: {kind: SQUARE, ring: 1, drag: 2.6, fall: 120, inks: ['#d8b070', '#a86848', '#8ff0ff', '#885038']},
        k1a: {kind: DOT, ring: 0, drag: 3.4, fall: -46, inks: ['#8ff0ff', '#8ff0ff', '#ffd257', '#ff8a4a']},
        k1b: {kind: THREAD, ring: 0, drag: 3, fall: 30, inks: ['#d8b8a8', '#b84c58', '#b88840', '#4c8c84']},
        k1c: {kind: PAGE, ring: 1, drag: 2.6, fall: 26, inks: ['#f4ecd8', '#f4ecd8', '#ffd257', '#8cc8f0']},
        w10: {kind: PAGE, ring: 0, drag: 2.4, fall: 60, inks: ['#ffd257', '#ffd257', '#58d0c0', '#ff7898']},
        w11: {kind: DOT, ring: 1, drag: 4, fall: 0, inks: ['#ffe8a0', '#ffe8a0', '#90d8f0', '#d8b060']},
        w12: {kind: STAR, ring: 1, drag: 2, fall: 0, inks: ['#50e0a0', '#50e0a0', '#ff70b0', '#ffc050']},
        k2a: {kind: DOT, ring: 1, drag: 2.2, fall: 130, inks: ['#ffc030', '#ffc030', '#ff7c4c', '#a8e060']},
        k2b: {kind: PAGE, ring: 5, drag: 2.6, fall: 26, inks: ['#f0e0c0', '#f0e0c0', '#ffd257', '#8fb8ff']},
        k5a: {kind: SQUARE, ring: 5, drag: 2.6, fall: 90, inks: ['#7ce8ff', '#7ce8ff', '#ffc848', '#ff6cc0']},
        k2c: {kind: 3, ring: 5, drag: 2.4, fall: 60, inks: ['#ff8c84', '#ff8c84', '#84b8ff', '#ffd257']},
        k4a: {kind: PETAL, ring: 0, drag: 2.6, fall: 30, inks: ['#fff6c8', '#ffb43c', '#ff7a9a', '#9ae06a']},
        k4d: {kind: DOT, ring: 0, drag: 3, fall: 24, inks: ['#fff2c0', '#ffc860', '#a89cc0', '#ffffff']},
        k4c: {kind: PETAL, ring: 1, drag: 3, fall: 40, inks: ['#c8ffd8', '#c8ffd8', '#ffb8d0', '#d0b8ff']},
        k4b: {kind: PAGE, ring: 1, drag: 2, fall: 60, inks: ['#ffd86a', '#ffd86a', '#ff8a78', '#8ab4e8']},
        w13: {kind: STAR, ring: 1, drag: 2, fall: 40, inks: ['#ffd84a', '#ff8aa0', '#8ff0e0', '#a8b8ff']}
    };
    Object.assign(STYLES, k3.STYLES);
    const SHIP = {kind: SQUARE, ring: 2, drag: 1.2, fall: 10, inks: ['#3f7cff', '#5ff2ff', '#38b6e0', '#4a6ae8']}, GIFT = {kind: STAR, ring: 1, drag: 2.4, fall: -30, inks: ['#ffb83d', '#3fd0ff', '#ffe066', '#5ff2ff']}; // no white squares: a small bullet has a white core
    /* Points of a circle, so a ring costs a fixed number of small squares. */
    const COS = Float32Array.from({length: 48}, (_, i) => Math.cos(i / 48 * TAU)), SIN = Float32Array.from({length: 48}, (_, i) => Math.sin(i / 48 * TAU));

    function create() {
        const MAX = 260, f = () => new Float32Array(MAX), x = f(), y = f(), vx = f(), vy = f(), age = f(), life = f(), phase = f(), drag = f(), fall = f(), kind = new Uint8Array(MAX), ink = new Array(MAX).fill('#ffffff');
        const RINGS = 10, rx = new Float32Array(RINGS), ry = new Float32Array(RINGS), rage = new Float32Array(RINGS).fill(9), rmax = new Float32Array(RINGS), rink = new Array(RINGS).fill('#ffffff');
        /* Bursts that are still to come while a boss falls apart. */
        const LATER = 12, lx = new Float32Array(LATER), ly = new Float32Array(LATER), lt = new Float32Array(LATER);
        let next = 0, ringAt = 0, seed = 1, calm = false, style = STYLES.w1, puff = 0, sparks = 9, dust = Infinity, fallen = 0;
        const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;

        function ring(cx, cy, most, colour) { rx[ringAt] = cx; ry[ringAt] = cy; rage[ringAt] = 0; rmax[ringAt] = most; rink[ringAt] = colour; ringAt = (ringAt + 1) % RINGS; }
        function piece(px, py, angle, speed, s, colour, long) {
            const i = next; next = (next + 1) % MAX;
            x[i] = px; y[i] = py; vx[i] = Math.cos(angle) * speed; vy[i] = Math.sin(angle) * speed; age[i] = 0; life[i] = long; phase[i] = chance() * TAU; drag[i] = s.drag; fall[i] = s.fall; kind[i] = s.kind; ink[i] = colour;
        }
        /* Dozens of shots can land in one picture. Together they get no more sparks than a steady stream, a third of it at a boss and the least while it changes phase, or the heap of them flickers. */
        const spark = () => sparks >= 3 && !!(sparks -= 3);
        /* In a bonus level a dozen can fall in one picture. Their bursts share the pieces, or the heap of them flickers. */
        const share = want => { const n = Math.max(1, Math.min(want, Math.floor(dust))); dust = Math.max(0, dust - n); return n; };
        /* On the beat every piece has five twins around the middle; off the beat they scatter. */
        function burst(px, py, count, speed, s, even) {
            const n = calm ? Math.ceil(count / 3) : count, turn = chance() * TAU;
            for (let i = 0; i < n; i++) {
                const a = even ? turn + (i % 6) / 6 * TAU + (i < 6 ? 0 : 0.26) : turn + (i + chance() * 0.7) / n * TAU, v = speed * (even ? 1 - Math.floor(i / 6) * 0.34 : 0.35 + chance() * 0.75);
                piece(px, py, a, v, s, s.inks[even ? Math.floor(i / 6) % 4 : i % 4], 0.4 + chance() * 0.35);
            }
            if (s.ring) ring(px, py, 10 + count * 0.8, s.inks[1]);
        }
        return {
            event(e, game) {
                style = STYLES[game && game.world && game.world.id] || style;
                const big = e.role === 'heavy' || e.role === 'captor' || e.role === 'rock';
                switch (e.type) {
                    case 'kill': if (++fallen > 4) { for (let i = 0; i < 3; i++) piece(e.x, e.y, chance() * TAU, 60, style, style.inks[i], 0.4); break; } /* a whole row at once: the first few burst, the rest only crumble, or the heap flickers */ burst(e.x, e.y, share(e.role === 'mote' ? 6 : big ? 18 : 12), big ? 88 : 70, style, false); break;
                    case 'hit': if (spark()) burst(e.x, e.y, 3, 46, style, false); break;
                    case 'deflect': if (!spark()) break; piece(e.x, e.y, -1.1 + chance() * -0.9, 60, SHIP, '#5ff2ff', 0.2); piece(e.x, e.y, -1.1 + chance() * -0.9, 60, SHIP, '#9db4e8', 0.2); break;
                    case 'bulletNear': piece(e.x, e.y, chance() * TAU, 40, SHIP, '#5ff2ff', 0.16); break;
                    case 'playerHit': burst(e.x, e.y, 26, 96, SHIP, false); break;
                    case 'unleash': ring(e.x, e.y, 12 + e.value * 7, '#4df3ff'); burst(e.x, e.y, 3 + e.value * 3, 60 + e.value * 15, SHIP, false); break;
                    case 'strike': ring(e.x, e.y, 16 + e.value * 8, {star: '#ffc24a', crab: '#ff9a4a', moth: '#ffb45a', lone: '#ffd25a'}[e.role] || '#8ff4ff'); break;
                    case 'ring': ring(e.x, e.y, e.value ? 30 : 38, e.value ? '#2a8cff' : '#4df3ff'); if (!e.value) burst(e.x, e.y, 4, 70, SHIP, false); break; // where a needle has hit, and those it has set off
                    case 'capture': ring(e.x, e.y, 34, '#b48cff'); burst(e.x, e.y, 8, 40, SHIP, true); break;
                    case 'rescue': case 'extraLife': burst(e.x, e.y, 18, 80, GIFT, true); break;
                    case 'caught': ring(e.x, e.y, 14, '#ffd93d'); burst(e.x, e.y, 5, 44, GIFT, true); break;
                    case 'capsule': case 'item': burst(e.x, e.y, 6, 52, GIFT, true); break;
                    case 'shatter': burst(e.x, e.y, 24, 100, GIFT, true); break;
                    case 'perfect': for (let i = 0; i < 5; i++) burst(34 + i * 28, 100 + (i & 1) * 26, 12, 74, GIFT, true); break;
                    case 'mix': ring(e.x, e.y, 30, '#ffd93d'); ring(e.x, e.y, 20, '#ff6ad5'); burst(e.x, e.y, 12, 90, GIFT, true); break;
                    case 'luna': case 'lunaBye': ring(e.x, e.y, 26, '#ffbe70'); burst(e.x, e.y, 10, 70, GIFT, true); break;
                    case 'lunaCatch': piece(e.x, e.y, -1.57, 50, SHIP, '#fff2b8', 0.25); break;
                    case 'moonbeam': ring(e.x, e.y, 22, '#fff2b8'); break;
                    case 'combo': ring(e.x, e.y + 12, 16, '#ffe066'); break;
                    case 'bossPart': burst(e.x, e.y, 24, 100, style, true); break;
                    case 'feed': ring(e.x, e.y, 14, style.inks[1]); break;
                    case 'open': case 'break': burst(e.x, e.y, 5, 44, style, false); break;
                    case 'pop': burst(e.x, e.y, e.value ? 9 : 5, 60, style, false); ring(e.x, e.y, 15, '#dff6ff'); break;
                    case 'brushed': burst(e.x, e.y, 6, 30, GIFT, false); break;
                    case 'skip': case 'leave': case 'gaze': ring(e.x, e.y, e.type === 'gaze' ? 16 : 8, style.inks[1]); break;
                    case 'bonk': ring(e.x, e.y, e.value === 2 ? 9 : 18, style.inks[1]); break;
                    case 'clink': burst(e.x, e.y, 4, 40, style, false); break;
                    case 'polite': burst(e.x, e.y, 12, 60, style, true); break;
                    case 'choose': if (e.value > 1) burst(e.x, e.y, 2, 24, style, false); break;
                    case 'punctual': burst(e.x, e.y, e.role === 'foe' ? 8 : 6, 70, style, true); break;
                    case 'harvest': burst(e.x, e.y, 7, 48, style, true); break;
                    case 'puff': if (!e.value) burst(e.x, e.y, 10, 70, style, false); else ring(e.x, e.y, 20, style.inks[3]); break;
                    case 'carry': ring(e.x, e.y, 6, '#dff6ff'); break;
                    case 'meet': ring(e.x, e.y, e.value ? 26 : 14, style.inks[0]); break;
                    case 'tear': burst(e.x, e.y, 16, 110, style, false); break;
                    case 'shutter': ring(e.x, e.y, e.value ? 40 : 24, style.inks[2]); break;
                    case 'part': ring(e.x, e.y, 36, style.inks[e.value ? 3 : 2]); break;
                    case 'bars': piece(e.x, e.y, -1.6 + chance() * 1.6, 50, style, '#fff6d8', 0.2); break;
                    case 'snack': burst(e.x, e.y, 6, 50, style, false); break;
                    case 'scrape': case 'splat': case 'wipe': burst(e.x, e.y, 4, 46, style, false); break;
                    case 'stain': case 'turn': ring(e.x, e.y, 26, style.inks[2]); break;
                    case 'smash': ring(e.x, e.y, 40, style.inks[0]); burst(e.x, e.y, 12, 120, style, true); break;
                    case 'sway': case 'tilt': burst(e.x, e.y, 5, 40, style, false); break;
                    case 'trick': ring(e.x, e.y, 60, style.inks[1]); burst(e.x, e.y, 24, 110, style, true); break;
                    case 'caught': ring(e.x, e.y, 26, style.inks[1]); burst(e.x, e.y, 12, 80, style, false); break;
                    case 'channel': ring(e.x, e.y, 30, style.inks[2]); break;
                    case 'squeeze': ring(e.x, e.y, 34, style.inks[0]); break;
                    case 'collide': ring(e.x, e.y, 34, '#ffcf4a'); burst(e.x, e.y, 16, 60, GIFT, true); break;
                    case 'wallUp': ring(e.x, e.y, 40, '#8c84a8'); break;
                    case 'wallDown': ring(e.x, e.y, 60, '#ffe066'); burst(e.x, e.y, 18, 90, GIFT, true); break;
                    case 'spared': ring(e.x, e.y, 16, '#5ff2ff'); break;
                    case 'tear': burst(e.x, e.y, 16, 110, style, false); break;
                    case 'channel': ring(e.x, e.y, 30, style.inks[2]); break;
                    case 'dotOut': ring(e.x, e.y, 50, style.inks[2]); break;
                    case 'swallow': burst(e.x, e.y, 4, 26, style, false); break;
                    case 'hatch': ring(e.x, e.y, 20, style.inks[1]); burst(e.x, e.y, 10, 60, style, false); break;
                    case 'back': ring(e.x, e.y, 12, style.inks[2]); break;
                    case 'choke': burst(e.x, e.y, 8, 90, style, false); break;
                    case 'crash': ring(e.x, e.y, 60, style.inks[1]); burst(e.x, e.y, 26, 130, style, false); break;
                    case 'save': ring(e.x, e.y, 26, GIFT.inks[0]); break;
                    case 'tick': ring(e.x, e.y, 14, style.inks[1]); break;
                    case 'paraded': burst(e.x, e.y, 26, 90, GIFT, true); ring(e.x, e.y, 46, style.inks[0]); break;
                    case 'miniDown': ring(e.x, e.y, 70, style.inks[0]); burst(e.x, e.y, 26, 120, style, true); break;
                    case 'bossPhase': ring(e.x, e.y, 70, style.inks[1]); ring(e.x, e.y, 46, style.inks[2]); burst(e.x, e.y, 10, 120, style, true); break;
                    case 'bossDown': if (e.role === 'calm') break; // nothing bursts
                        for (let i = 0; i < LATER; i++) { lx[i] = e.x + (chance() - 0.5) * 84; ly[i] = e.y + (chance() - 0.5) * 56; lt[i] = 0.05 + i * 0.19; }
                        ring(e.x, e.y, 120, style.inks[0]); burst(e.x, e.y, 30, 140, style, true); break;
                }
            },
            step(dt, game, still) {
                calm = !!still; fallen = Math.max(0, fallen - dt * 6); sparks = Math.min(9, sparks + dt * (!game?.boss?.on ? 45 : game.boss.ease > 0 ? 6 : 15)); dust = game?.stage?.kind === 'bonus' ? Math.min(18, dust + dt * 45) : Infinity;
                for (let i = 0; i < MAX; i++) {
                    if (life[i] <= 0) continue;
                    age[i] += dt; if (age[i] >= life[i]) { life[i] = 0; continue; }
                    const slow = Math.max(0, 1 - drag[i] * dt); vx[i] *= slow; vy[i] = vy[i] * slow + fall[i] * dt;
                    if (kind[i] === PAGE || kind[i] === PETAL) x[i] += Math.sin(phase[i] + age[i] * 9) * 22 * dt;
                    /* In the last world everything that breaks turns round and falls back in. */
                    if (kind[i] === STAR && drag[i] < 1) { const pull = age[i] / life[i] > 0.4 ? -7 * dt : 0; vx[i] += vx[i] * pull; vy[i] += vy[i] * pull; }
                    x[i] += vx[i] * dt; y[i] += vy[i] * dt;
                }
                for (let i = 0; i < RINGS; i++) if (rage[i] < 1) rage[i] += dt * 1.9;
                for (let i = 0; i < LATER; i++) if (lt[i] > 0) { lt[i] -= dt; if (lt[i] <= 0) burst(lx[i], ly[i], 16, 84, style, (i & 1) === 0); }
                const ship = game && game.ship;
                if (ship && !calm && game.state === 'play' && !(ship.dead > 0) && !(ship.taken > 0) && (puff -= dt) < 0) { puff = 0.045; piece(ship.x + (chance() - 0.5) * 3, ship.y + 9, Math.PI / 2 + (chance() - 0.5) * 0.5, 46, SHIP, SHIP.inks[1 + Math.floor(chance() * 3)], 0.22); }
            },
            /* Near the ship everything is as faint as `quiet` says. */
            draw(ctx, ship, quiet = 1, fleet = .35, held = 1) {
                const most = (ship?.ships > 1 ? fleet : 1) * held; // the sparks of a whole fleet's kills flashed too
                const faint = (px, py, room) => { ctx.globalAlpha = Math.min(most, quiet < 1 && Math.abs(px - ship.x) < room && Math.abs(py - ship.y) < room ? quiet : 1); };
                for (let i = 0; i < RINGS; i++) {
                    if (rage[i] >= 1) continue;
                    const r = rmax[i] * (1 - (1 - rage[i]) * (1 - rage[i])), skip = rage[i] > 0.6 ? 2 : 1; ctx.fillStyle = rink[i]; faint(rx[i], ry[i], 40);
                    for (let k = 0; k < 48; k += skip) ctx.fillRect(Math.round(rx[i] + COS[k] * r), Math.round(ry[i] + SIN[k] * r), 1, 1);
                }
                for (let i = 0; i < MAX; i++) {
                    if (life[i] <= 0) continue;
                    const k = age[i] / life[i], px = Math.round(x[i]), py = Math.round(y[i]), flip = Math.sin(phase[i] + age[i] * 14); ctx.fillStyle = ink[i]; faint(px, py, 34);
                    switch (kind[i]) {
                        case PAGE: if (flip > 0.3) ctx.fillRect(px - 1, py - 1, 3, 4); else if (flip > -0.3) ctx.fillRect(px, py - 1, 1, 4); else ctx.fillRect(px - 2, py, 4, 2); break;
                        case PETAL: if (k > 0.75) ctx.fillRect(px, py, 1, 1); else if (flip > 0) { ctx.fillRect(px - 1, py, 3, 1); ctx.fillRect(px, py - 1, 2, 3); } else { ctx.fillRect(px - 1, py - 1, 2, 2); ctx.fillRect(px, py, 2, 2); } break;
                        case SQUARE: { const s = k > 0.6 ? 1 : 3; if (flip > 0 || s === 1) ctx.fillRect(px - (s >> 1), py - (s >> 1), s, s); else { ctx.fillRect(px - 1, py, 3, 1); ctx.fillRect(px, py - 1, 1, 3); } break; }
                        case THREAD: for (let j = 0; j < 5; j++) ctx.fillRect(Math.round(x[i] - vx[i] * j * 0.022 + Math.sin(phase[i] + j) * 1.2), Math.round(y[i] - vy[i] * j * 0.022), 1, 1); break;
                        case STAR: { const s = k < 0.5 ? 2 : k < 0.8 ? 1 : 0; ctx.fillRect(px - s, py, s * 2 + 1, 1); ctx.fillRect(px, py - s, 1, s * 2 + 1); break; }
                        case COG: if (k > 0.7) ctx.fillRect(px, py, 1, 1); else if (flip > 0) { ctx.fillRect(px - 1, py - 1, 3, 3); ctx.fillStyle = '#3a1a10'; ctx.fillRect(px, py, 1, 1); } else { ctx.fillRect(px - 2, py, 5, 1); ctx.fillRect(px, py - 2, 1, 5); } break;
                        default: { const s = k < 0.45 ? 2 : 1; ctx.fillRect(px, py, s, s); }
                    }
                }
                ctx.globalAlpha = 1;
            },
            clear() { life.fill(0); rage.fill(9); lt.fill(0); }
        };
    }
    return {create, STYLES};
});

/*
 * One small thing in the scenery of each world, made of what that world is made of. It belongs to the background:
 * it is drawn over the sky and under everything that flies, nothing can touch it, and it only looks at the game.
 *   create() gives {draw(ctx, g, time, calm), at}
 * All pictures are painted once, when they are first needed. Nothing in here changes the game or takes from its chance.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterScenery = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {abs, min, max, hypot, sin, cos, atan2, floor, round, PI} = Math, TAU = PI * 2, SIZE = 34, MID = 17;
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v;

    /* ---------- Colors ---------- */
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => clamp(round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const even = (c, to) => { for (let i = 0; i < 90; i++) { const y = light(c); if (abs(y - to) < to * .03) break; c = c.map(v => y > to ? v * .97 : v + (255 - v) * .02); } return c; };
    /* Once round in 24 steps, all equally light. */
    const CAP = .108, calmed = s => { const c = rgb(s); return light(c) > CAP ? hex(even(c, CAP * .97)) : s; }; // nothing here is lighter than the lightest things in a sky
    const HUES = 24, wheel = Array.from({length: HUES}, (_, i) => { const h = i / HUES * 6, f = v => 255 * (1 - .7 * clamp(2 - abs((h - v + 9) % 6 - 3))); return [f(3), f(5), f(1)]; });
    const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

    /* ---------- The things ---------- */
    /* ink: four tones of the world, dark to light. body(x, y): a tone (0 to 3, parts of one are rounded) or null. rx, ry: the glass in its middle. between: heights where nothing of the sky runs over it. level and grey, set below: how light its colors are, and how much of the world lies over them. */
    const ring = (r, a, b) => r > a && r < b, relief = (x, y, r) => 1.4 - (x + y) / r * .9;
    const THINGS = {
        /* A moon that lies on the water, and the water moves it. */
        w1: {ink: ['#1c1246', '#4a2560', '#7c4262', '#a0624e'], rx: 6.5, ry: 4, body: (x, y) => { const u = x - (y > 3 ? (floor(y) & 2 ? 1.6 : -1.6) * (y - 3) / 6 : 0), r = hypot(u, y); return r > 11 || y > 4 && floor(y) % 3 === 0 && abs(u) > 3 ? null : clamp(relief(u, y, 11) + (hypot(u + 5, y + 6) < 2 || hypot(u - 6, y - 5) < 1.6 ? -1 : 0), 0, 3); }},
        /* A wheel that has come off the works. */
        w2: {ink: ['#1c0a26', '#461c38', '#743c2c', '#a0682e'], rx: 5, ry: 4.4, body: (x, y) => { const r = hypot(x, y), a = (atan2(y, x) / TAU + 1) * 9 % 1; if (r > (a < .55 ? 12.5 : 10)) return null; const spoke = (atan2(y, x) / TAU + 1.05) * 5 % 1; return r > 7.4 ? clamp(relief(x, y, 11) + (r > 9.4 ? .5 : 0), 0, 3) : r > 6 ? spoke < .3 ? 1 : 0 : 1.6; }},
        /* A book that is shut, with a plate let into its cover. */
        w3: {ink: ['#14081a', '#3e1628', '#6a3420', '#9a7438'], rx: 5.4, ry: 4, body: (x, y) => { if (abs(x) > 9 || abs(y) > 12) return null; if (x > 7.4) return abs(y) > 11 ? 0 : floor(y) & 1 ? 2.6 : 2; const e = min(x + 9, 7.4 - x, 12 - abs(y)); return e < 1 ? .4 : x < -6.4 ? 1.7 : abs(x) + abs(y) > 16 && e > 1 ? 3 : ring(hypot(x / 6.8, y / 5.6), .84, 1.04) ? 3 : e > 2 && e < 3 ? 2 : 1; }},
        /* A sunflower among the others. It is the only one here that is not theirs. */
        w4: {ink: ['#1a1410', '#5a3a1c', '#8c6424', '#b8943c'], rx: 5, ry: 4.4, body: (x, y) => { const r = hypot(x, y), a = (atan2(y, x) / TAU + 1) * 11 % 1, q = abs(a - .5) * 2; if (r < 7) return r > 6 ? .6 : (floor(x) + floor(y)) & 1 ? 0 : 1; if (r < 12.6 - q * q * 5) return q > .7 ? 1.6 : clamp(3.2 - (r - 7) / 9 - (x + y) / 40, 2, 3); return y > 0 && abs(x - 1 - y * .08) < 1 || hypot((x - 6.4 - (y - 13) * -.8) / 4.6, (y - 13.4) / 1.9) < 1 ? 1 : null; }},
        /* A round window, high up in the wall. */
        w5: {ink: ['#0c0e2e', '#2a2e6c', '#4a54a0', '#7078b4'], rx: 5.4, ry: 4.4, body: (x, y) => { const lobe = min(hypot(x - 5, y), hypot(x + 5, y), hypot(x, y - 5), hypot(x, y + 5)); return lobe > 8 ? null : lobe > 6 ? clamp(relief(x, y, 12) + .5, 0, 3) : lobe > 5 ? 0 : 1; }},
        /* A button, sewn on by somebody. */
        w6: {ink: ['#12082c', '#3a2060', '#64408c', '#8c6cac'], rx: 5.4, ry: 4, body: (x, y) => { const r = hypot(x, y), across = abs(abs(x) - abs(y)); if (r > 10) return r < 15 && across < 1 && x * y < 0 ? 2.4 : null; return r > 8.6 ? clamp(relief(x, y, 9) + .7, 0, 3) : r > 7.4 ? .3 : clamp(relief(x, y, 12) - .1, 0, 3); }},
        /* A far world with a ring. */
        w7: {ink: ['#0a0620', '#2a2060', '#4c4094', '#8078b8'], rx: 5.4, ry: 4, body: (x, y) => { const r = hypot(x, y), v = y + x * .34, k = hypot(x / 15, v / 4.4); if (ring(k, .82, 1.02) && (v > 0 || r > 8.4)) return x < 0 ? 3 : 2; return r > 8.6 ? null : clamp(relief(x, y, 9) - (abs(v) < 1 ? .3 : 0), 0, 3); }},
        /* A miniature in a gilt frame. */
        w8: {ink: ['#161012', '#4a3a1e', '#7c622c', '#a48c48'], rx: 5.2, ry: 4.2, body: (x, y) => { const r = hypot(x / 9, y / 11.4); if (r > 1) return y < 0 && abs(abs(x) - (y + 16) * .7) < .7 && y > -16 ? 1 : null; return r > .92 ? 1 : r > .76 ? clamp(relief(x, y, 11) + .9 + (floor((atan2(y, x) / TAU + 1) * 20) & 1 ? .4 : 0), 0, 3) : r > .7 ? 0 : .7; }},
        /* A bubble on its way down. */
        w9: {ink: ['#081c24', '#144c50', '#2c7c78', '#6cb4a4'], rx: 5.6, ry: 4.4, body: (x, y) => { const r = hypot(x, y); return r > 11 ? null : r > 9.8 ? x + y < 0 ? 3 : 2 : r > 8.6 && x + y < -6 ? 3 : hypot(x - 5, y - 6) < 1.3 ? 3 : r > 8.4 ? 1 : (floor(x) + floor(y)) & 1 ? .4 : 0; }},
        /* A padlock somebody forgot to turn. */
        k3a: {ink: ['#0c1410', '#30382c', '#6a5830', '#a4894c'], rx: 5.4, ry: 4.2, body: (x, y) => { const r = hypot(x, y + 7); if (y < -6) return r > 4.4 && r < 7.2 && !(x > 0 && y > -8.4) ? clamp(1.8 - x / 6, 0, 3) : null; if (abs(x) > 9.4 || y > 10 || abs(x) > 8 && (y < -5 || y > 8.6)) return null; const e = min(9.4 - abs(x), y + 6, 10 - y); return e < 1.2 ? (x + y < 0 ? 3 : .8) : hypot(abs(x) - 6.6, abs(y - 2) - 5.4) < .9 ? 3 : 1.7; }},
        /* Swimming goggles that went to the bottom without anybody. */
        k1a: {ink: ['#06202c', '#1c4450', '#74503a', '#b4785c'], rx: 5, ry: 4, body: (x, y) => { const box = (u, v, a, b) => (abs(u / a) ** 3 + abs(v / b) ** 3) ** (1 / 3), r = box(x, y, 7.4, 6.4), q = box(x + 11.4, y, 5.4, 6), loop = hypot((x + 4) / 12, (y + 2) / 12); if (r < 1) return r > .82 ? (x + y < 1 ? 3 : 2) : .8; if (q < 1) return q > .72 ? (x + y < -10 ? 3 : 2) : abs(x + y + 11) < 1.2 ? 1.8 : .8; return y < -3 && loop > .84 && loop < 1.02 ? floor(x) & 1 ? 2 : 1.6 : null; }},
        /* An egg in a pan that was left on. */
        k2a: {ink: ['#100c14', '#3a3844', '#6a6672', '#a8a090'], rx: 4.6, ry: 3.8, body: (x, y) => { const r = hypot(x, y), a = atan2(y, x), along = (x - y) * .707, off = abs(x + y) * .707; if (r > 9.8) return along > 9 && along < 21 && off < 2.7 ? along > 17 && along < 19 && off < 1 ? null : off < 1.2 ? 2.4 : 1.2 : null; return r > 8.4 ? (x + y < 0 ? 2.4 : 1.2) : r < 6.6 + sin(a * 3 + 1) * .9 + sin(a * 2) * .6 ? clamp(3 - (x + y) / 14, 2, 3) : .3; }},
        /* A palette that nobody has filled in yet. */
        k3b: {ink: ['#14161f', '#262a3c', '#464e6c', '#747ea0'], rx: 5, ry: 4, body: (x, y) => { const d = min(1 - hypot(x / 15, y / 11.4), hypot((x - 13) / 6, (y - 9) / 5.4) - 1); if (d < 0) return null; const hole = hypot(x + 10, y - 2.6); if (hole < 2) return null; if (d < .13 || hole < 3) return 3; const spot = min(hypot(x + 7, y + 5.4), hypot(x + 1, y + 7.4), hypot(x - 6, y + 6), hypot(x + 4, y - 7)); return spot < 2.2 ? spot > 1.1 ? 2.2 : 0 : .8; }},
        /* What a set shows when there is nothing on. The only color that is there. */
        w13: {ink: ['#0c0c12', '#32323e', '#5c5c6a', '#8c8c9a'], rx: 6.4, ry: 5, body: (x, y) => { const r = hypot(x, y); if (r > 12.5) return (abs(x) < .8 || abs(y) < .8) && r < 16 ? 2 : null; return r > 11 ? 3 : r > 8.6 ? (floor((atan2(y, x) / TAU + 1) * 16) & 1 ? 2.2 : .6) : r > 7.6 ? 2.6 : .4; }},
        /* A patch, knitted in by hand. */
        k1b: {ink: ['#120e30', '#3c2048', '#74304c', '#b08c60'], rx: 5, ry: 4, body: (x, y) => { const d = abs(x) / 13 + abs(y) / 15.6; if (d > 1) return null; const row = floor(y + abs((x + 40) % 4 - 2)), stitch = (row % 3 + 3) % 3 === 0 ? -.8 : 0; return (d > .86 ? 3 : d > .72 ? 1 : 2.2) + stitch; }},
        /* A present without a name on it. */
        w10: {ink: ['#200c22', '#5c2444', '#8c3c50', '#b08c4c'], rx: 5, ry: 4, body: (x, y) => { const loop = min(hypot((x + 4.4) / 4.4, (y + 12.4 + x * .2) / 2.8), hypot((x - 5) / 5, (y + 11.6 - x * .2) / 2.8)); if (y < -9) return loop < 1 ? loop < .5 ? .6 : 3 : null; const lid = y + 6 + x * .1; if (abs(x) > (lid < 0 ? 12 : 10.4) || y > 12 || lid < -4) return loop < 1 ? 3 : null; if (abs(x + (lid < 0 ? .6 : 0)) < 2.2) return 3; return lid < 0 ? 2 : lid < 1.2 ? 0 : abs(y - 1) < 1.8 ? 2.8 : (floor(x + y) % 4 + 4) % 4 === 0 ? 2 : 1; }},
        /* A ticket for a ride that has left. */
        k2c: {ink: ['#1c0c22', '#5a2440', '#94445c', '#b8906c'], rx: 5, ry: 4, body: (x, y) => { const u = x * .966 + y * .259, v = y * .966 - x * .259; if (abs(u) > 14 || abs(v) > 7.6 || hypot(abs(u) - 14, v) < 3) return null; if (abs(u - 8.8) < .6) return floor(v) & 1 ? 0 : 2; const e = min(14 - abs(u), 7.6 - abs(v)); return e < 1 ? 1 : e > 1.8 && e < 2.8 && u < 8 ? 1.4 : 2.7; }},
        /* A signal beside the line. */
        k4b: {between: [147, 98], ink: ['#080a18', '#242c4c', '#4c5470', '#9c7c48'], rx: 5, ry: 4, body: (x, y) => { if (y > 14) return abs(x) < 1.6 ? 2 : null; const top = y < -2 ? hypot(x, y + 2) : y > 7 ? hypot(x, y - 7) : abs(x); if (top > 8) return null; if (top > 6.8) return x + y * .3 < 2 ? 3 : 1.6; const r = hypot(x, y - 9.4); return r < 3.6 ? r > 2.4 ? y < 9 ? 3 : 2 : hypot(x + .8, y - 8.6) < .9 ? 2 : 0 : y < -4 && hypot(x, y) > 5.6 && hypot(x, y) < 7 ? 2.2 : 1; }},
        /* The middle of a storm, where it is quiet. */
        k1c: {ink: ['#081430', '#1c3c64', '#446c90', '#98a0a0'], rx: 5, ry: 4, body: (x, y) => { const r = hypot(x, y), a = atan2(y, x); if (r < 7) return r > 6 ? 3 : 1; const turn = ((a - r * .2) / PI % 1 + 1) % 1, wide = (17 - r) / 11 * .62; return r < 16.6 && turn < wide ? turn < wide * .3 ? 3 : turn > wide * .8 ? 1 : 2 : null; }},
        /* A star, cut out and pinned up. */
        k2b: {ink: ['#0e1230', '#343c74', '#6a508c', '#b09050'], rx: 5, ry: 4, body: (x, y) => { const r = hypot(x, y), a = (atan2(y, x) / TAU + 2.27) * 5 % 1, q = abs(a - .5) * 2, edge = 8.2 / (cos((1 - q) * PI / 5) * .52 + .5 * (1 - q) + q * .02 + .0001), d = min(17, max(8.4, edge)) - r; const reach = 7.6 + 8.8 * q * q, e = reach - r; if (e < 0) return null; return q > .8 && r > 13 ? 3 : e < 1 ? .6 : e < 2.3 && floor((a + r * .11) * 9) & 1 ? 3 : 2; }},
        /* A tile that has come up out of the map, six small squares wide, with a corner of it missing. */
        k5a: {ink: ['#0e1626', '#2c4460', '#4c6c84', '#9c98a0'], rx: 5, ry: 4, body: (x, y) => { const u = floor((x + 12) / 4), v = floor((y + 12) / 4), rim = u === 0 || v === 0 || u === 5 || v === 5; if (u < 0 || v < 0 || u > 5 || v > 5 || (u === 0 || u === 5) && (v === 0 || v === 5) || u === 5 && v === 1) return null; const p = (x + 40) % 4, q = (y + 40) % 4; return rim ? p < 1 || q < 1 ? 3 : (u + v) & 1 ? 1.4 : 2 : (u + v) & 1 ? 2.4 : 2; }},
        /* A house for birds. Somebody is in. */
        k4c: {ink: ['#180e28', '#4a305c', '#7c5480', '#a894a4'], rx: 5, ry: 4, body: (x, y) => { const roof = (y + 15) * 1.02; if (y < -4) { if (y < -15 || abs(x) > roof) return null; return abs(x) > roof - 1.6 ? 3 : (floor(y) & 1) === 0 ? 1.4 : abs(x) > roof - 5 ? 2 : 1.8; } if (y > 11) return abs(x + .5) < 1.6 ? 1 : null; if (hypot(x - 2, y - 7) < 1.5 || y > 6.4 && y < 8 && x > 2 && x < 11) return 3; if (abs(x) > 8.6) return null; return y < -2.6 ? .4 : y > 9.6 ? 1 : (floor(x) + 60) % 4 === 0 ? 1.4 : 2.2; }},
        /* A balloon. It goes up, which is to the left. */
        k3c: {ink: ['#120e28', '#4a2c50', '#7c4450', '#a88c60'], rx: 5, ry: 4, body: (x, y) => { if (x > 13.4) return abs(y) < 2.6 && x < 16 ? floor(y) & 1 ? 1 : 2 : null; const half = x < 2 ? (abs(x + 4) < 12 ? 11 * (1 - ((x + 4) / 12) ** 2) ** .5 : 0) : 9.5 - (x - 2) * .82; if (x > 9.4) return abs(abs(y) - half * .8) < .6 ? 1.6 : null; if (abs(y) > half) return null; const gore = floor((y / half + 1) * 2.5); return (gore & 1 ? 1.4 : 2.9) - (y > half * .7 ? .6 : 0); }},
        /* A snail, in no hurry. */
        k4a: {ink: ['#0a1a10', '#38402a', '#6c5834', '#a09060'], rx: 5, ry: 4, body: (x, y) => { const r = hypot(x - .4, y), a = atan2(y, x), head = hypot((x + 12.6) / 3.4, (y - 3) / 2.8); if (r < 9.6) return r > 8.6 ? .6 : ((r - a * 10 / TAU * .5) % 5 + 5) % 5 < 1.2 ? .8 : clamp(2.6 - (x + y) / 12, 1, 3); if (head < 1) return 2.6; if (hypot(x + 14.8, y + 3.4) < 1.2 || hypot(x + 10.6, y + 4) < 1.2) return 3; if (y > -3 && y < 1 && (abs(x + 14.4) < .8 || abs(x + 10.8) < .8)) return 2; if (y > 4 && y < 10 && x > -15 + (y - 4) * .3 && x < -7) return 2.4; return y > 7.4 && y < 11.6 && x > -13 && x < 16 - (11.6 - y) * 2 ? y > 10.4 ? 1 : 2.2 : null; }},
        /* The bulb from under the stairs. It is not lit. */
        k4d: {ink: ['#0c0a10', '#38302c', '#6c583c', '#b09860'], rx: 5, ry: 4, body: (x, y) => { if (y > 15.6) return abs(x) < 2 ? 1 : null; if (y > 10.4) return abs(x) < 4.4 - (y > 14 ? 1 : 0) ? floor(y - x * .2) & 1 ? 3 : 1 : null; const half = y < 3 ? (abs(y + 2) < 10.6 ? (112.4 - (y + 2) ** 2) ** .5 : 0) : 9.4 - (y - 3) * .72; if (abs(x) > half) return null; const e = half - abs(x); return e < 1.2 || y < -11.4 ? 2.6 : hypot(x + 5, y + 7) < 1.8 ? 3 : y > 3 && abs(abs(x) - 1.8 - (10 - y) * .16) < .6 ? 2 : .7; }},
        /* A camera that has been left open. */
        w11: {ink: ['#080e14', '#26343c', '#4c5c60', '#988468'], rx: 5.2, ry: 4.4, body: (x, y) => { if (y < -7) return x > -4 && x < 5 && y > -11 ? y < -10 ? 2.6 : 1.4 : x > -12 && x < -8 && y > -9 ? 3 : null; if (abs(x) > 14 || y > 9 || abs(x) > 13 && (y < -6 || y > 8)) return null; const r = hypot(x, y); return r < 7.8 ? r > 6.4 ? 3 : .2 : r < 8.8 ? 0 : x > 9 && x < 12.6 && y < -3 && y > -6 ? 3 : y < -4.4 ? 2.4 : y > 7.6 ? .6 : (floor(x) + floor(y)) & 1 ? 1 : 1.5; }},
        /* One piece of the glass. It is on this side only. */
        w12: {ink: ['#04060c', '#1c4c48', '#2c7c6c', '#8c78b4'], rx: 5, ry: 4, body: (x, y) => { const cut = [[-.94, -.34, 10], [-.2, -.98, 12], [.72, -.69, 11], [.97, .24, 12.4], [.3, .95, 13], [-.66, .75, 10.6]]; let far = -99, side = 0; cut.forEach(([a, b, c], i) => { const d = a * x + b * y - c; if (d > far) { far = d; side = i; } }); return far > 0 ? null : far > -1.3 ? 0 : far > -2.3 && side < 3 ? 3 : [2.4, 3, 2, 1, .8, 1.6][side]; }}
    };
    /* The later the world, the easier it is to find, and the more of its own colors it has. */
    const IDS = Object.keys(THINGS), LOOKS_BACK = 'w12'; // the last one no longer looks away
    IDS.forEach((id, i) => { const k = i / (IDS.length - 1); THINGS[id].level = .058 + .03 * k; THINGS[id].grey = .5 - .38 * k; });
    const SPOTS = [[21, 146], [158, 122], [26, 98], [153, 172]], LIDS = 4, WAYS = 2; // where it can be; how many steps its lids have, and how many pixels it can look to each side

    const kept = new Map();
    function canvas(fn) {
        const c = document.createElement('canvas'); c.width = c.height = SIZE; const ctx = c.getContext('2d');
        for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) { const ink = fn(x - MID + .5, y - MID + .5); if (ink) { ctx.fillStyle = ink; ctx.fillRect(x, y, 1, 1); } }
        return c;
    }
    /* The thing with its glass: lid 0 open to LIDS shut; lx, ly where it looks. */
    function picture(id, lid, lx, ly) {
        const key = `${id} ${lid} ${lx} ${ly}`; if (kept.has(key)) return kept.get(key);
        const {body, rx, ry, level, grey} = THINGS[id], ink = THINGS[id].ink.map(calmed), tones = ink.map(rgb), mean = blend(tones[2], tones[3], .4), iris = wheel.map(c => hex(even(blend(c, mean, grey), level))), rim = wheel.map(c => hex(even(blend(c, mean, grey), level * .55))), white = hex(even(blend(tones[3], [200, 196, 214], .35), level * .74)), hole = hex(tones[0].map(v => v * .4));
        const tone = v => ink[clamp(round(v), 0, 3)], open = ry * (1 - lid / LIDS), size = ry * .96;
        const art = canvas((x, y) => {
            const u = x / rx, arch = u * u < 1 ? (1 - u * u) ** .6 : 0, up = abs(y);
            if (arch && up < arch * ry + 1 && up >= arch * open) return lid === LIDS ? abs(y - 1.4 * (1 - u * u) - .2) < .5 && abs(u) < .9 ? tone(0) : tone(y < 0 ? 1.7 : 1.3) : up > arch * ry ? hole : tone(y < 0 ? 1.9 : 1.2); // its lids are of the same stuff
            if (!arch || up >= arch * open) { const v = body(x, y); return v === null ? null : tone(v); }
            const p = x - lx * .9, q = y - ly * .8, r = hypot(p, q); if (r < size * .4) return hole; if (r > size) return white;
            const part = floor((atan2(q, p) / TAU + 1) * 8), out = r > size * .74; return (out ? rim : iris)[(part * 3 + (out ? 5 : 0)) % HUES];
        });
        kept.set(key, art); return art;
    }

    function create() {
        const own = {stage: null, spot: 0, found: 0, since: 0, near: 0, warm: 0, shut: false, lid: 0, x: 0, y: 0, show: 0, last: 0, many: false, turn: 0}, at = {on: false, id: '', x: 0, y: 0, lid: 0, lx: 0, ly: 0};
        return {at, draw(ctx, g, time, calm) {
            const id = g.world.id, thing = THINGS[id], bold = id === LOOKS_BACK, dt = clamp(time - own.last, 0, .1); own.last = time; at.on = false;
            if (own.stage !== g.stage) { if (own.shut) own.found++; own.stage = g.stage; own.since = own.near = own.warm = own.show = 0; own.shut = false; own.lid = 0; own.spot = (own.found + IDS.indexOf(id) + 1) % SPOTS.length; }
            if (!thing || g.stage.kind === 'boss' || g.boss.on || g.rules.dark) return; // in a fight it could be taken for something to hit
            own.since += dt; const [sx, high] = SPOTS[own.spot], sy = thing.between?.[own.spot % 2] ?? high, k = own.spot * 1.7, x = sx + (calm ? 0 : 4 * sin(time * .11 + k)), y = sy + (calm ? 0 : (thing.between ? 2 : 7) * sin(time * .07 + k)), {ship} = g;
            own.show = calm ? 1 : min(1, own.show + dt * .7);
            /* It follows the ship, slowly. Whoever stays close to it or keeps shooting through it has seen it: then it was only a thing. */
            const dx = ship.x - x, dy = ship.y - y, far = hypot(dx, dy) || 1, ease = min(1, dt * 1.4); own.x += (dx / far * WAYS - own.x) * ease; own.y += (dy / far * WAYS * .6 - own.y) * ease;
            if (!own.shut && !bold && own.since > 3) {
                own.near = far < 46 ? own.near + dt : 0; let through = false; for (const s of g.shots) if (s.on && abs(s.x - x) < 8 && abs(s.y - y) < 8) { through = true; break; }
                own.warm = max(0, own.warm + (through ? dt : -dt * .12)); if (own.near > 1 || own.warm > .3) own.shut = true;
            }
            if (own.turn++ % 15 === 0) { let n = 0; for (const b of g.bullets) if (b.on) n++; own.many = n > (own.many ? 40 : 60); }
            const wink = !calm && !bold && (time + k * 3) % 11 < .3, want = own.shut || own.many && !bold || wink ? LIDS : 0; own.lid = calm ? want : own.lid + clamp(want - own.lid, -dt * 14, dt * (wink ? 26 : 9));
            const lid = round(own.lid), lx = calm ? 0 : round(own.x), ly = calm ? 0 : round(own.y), X = round(x), Y = round(y);
            Object.assign(at, {on: true, id, x: X, y: Y, lid, lx, ly}); const before = ctx.globalAlpha; ctx.globalAlpha = floor(own.show * 4) / 4; ctx.drawImage(picture(id, lid, lx, ly), X - MID, Y - MID); ctx.globalAlpha = before;
        }};
    }
    return {create, picture, THINGS, SPOTS, LIDS, SIZE, light, rgb};
});

/*
 * Where the bosses of Kaleidovoid live. A fight leaves the stage for a place of the boss's own, which has a part in it.
 * The upper half are rules without a picture: when a place opens, how far it has changed, and what it does. It shows what it
 * is about to do, then waits until the boss rests, so that the two never act at once. The lower half paints; the tools for that
 * are those of shooter-worlds.js, under the same limits as every sky.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(() => require('./shooter-worlds.js').tools, [require('./shooter-mini-places.js'), require('./shooter-mini-places-more.js'), require('./shooter-mini-places-late-a.js'), require('./shooter-mini-places-late-b.js'), require('./shooter-mini-places-late-c.js'), require('./shooter-mini-places-late-d.js')], require('./shooter-boss-floors.js'), require('./shooter-hand-places-late.js'), () => require('./shooter-mode7.js')); else root.ShooterBossPlaces = make(() => root.ShooterWorlds.tools, [root.ShooterMiniPlaces, root.ShooterMiniPlacesMore, root.ShooterMiniPlacesLateA, root.ShooterMiniPlacesLateB, root.ShooterMiniPlacesLateC, root.ShooterMiniPlacesLateD], root.ShooterBossFloors, root.ShooterHandPlacesLate, () => root.ShooterMode7);
})(typeof self !== 'undefined' ? self : this, function (toolsOf, small, floors, hand, mode7Of) {
    'use strict';

    const W = 180, H = 270, SIZE = W * H, SHIP_Y = 246, DOWN = Math.PI / 2, OPENS = .62, GAP = 21; // GAP: half of what the pencil leaves out; OPENS: the share of a boss's way in that the place needs to open
    const {floor, abs, sin, cos, min, max, atan2, sqrt} = Math, PI = Math.PI, TAU = PI * 2, hypot = (x, y) => sqrt(x * x + y * y); // Math.hypot is several times slower
    const clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v, smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };

    /* ---------- What the places do ----------
       every, tell, lasts: seconds; shots: how many on each difficulty; aim() settles where it will happen when the sign begins;
       shot(n, p, out, many) says where the n-th one starts and which way it goes; false leaves it out. out.hue: plus or minus;
       out.from: another attack whose look it takes.
       after: attacks it does not fire right behind, because it would close the holes they leave. Nothing is aimed again after the sign. */
    const PLACES = {
        /* The wall of water on one side leans in and sheds drops from its edge, from the top down. */
        b1: {after: ['ebb and flow'], every: 6.5, tell: 1.6, lasts: 1.5, speed: 50, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = p.side < 0 ? 48 : 132; out.y = 52 + n * 17; out.a = DOWN - p.side * -.75; }},
        /* A light settles on the sawdust where the ship was, and the audience throws what it has at that spot. */
        b2: {every: 7, tell: 1.7, lasts: 1.6, speed: 62, shots: [3, 4, 6, 7], shot: (n, p, out) => { out.x = n & 1 ? 174 : 6; out.y = 96 + (n >> 1) * 16; out.a = atan2(p.y - out.y, p.x - out.x); }},
        /* A drawer comes out of the wall and deals its cards across the room. */
        b3: {every: 6.5, tell: 1.5, lasts: 1.7, speed: 58, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = p.side < 0 ? 30 : 150; out.y = p.y; out.a = DOWN + p.side * (.95 - n * .16); }},
        /* A bulb at the side swells, splits, and its seeds come out in a fan. */
        b4: {every: 7, tell: 1.6, lasts: .9, speed: 46, shots: [3, 5, 6, 7], shot: (n, p, out, many) => { out.x = p.side < 0 ? 20 : 160; out.y = p.y; out.a = DOWN + p.side * (.15 + n / many * 1.25); }},
        /* A pencil draws a line across the plan and lifts where the ship was. What hangs on the line falls; under the gap nothing does. Not right behind the tiles: it would fall into the one place they leave open. */
        b5: {after: ['tiles'], every: 7.5, tell: 1.8, lasts: .5, speed: 52, shots: [4, 5, 6, 7], shot: (n, p, out, many) => { out.x = 12 + n * 156 / (many - 1); out.y = p.y; out.a = DOWN; return abs(out.x - p.x) > GAP; }},
        /* One of the empty robes fills with air and sings. */
        b6: {every: 6.5, tell: 1.7, lasts: 1.8, speed: 44, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = p.side < 0 ? 24 : 156; out.y = p.y + 14; out.a = DOWN + p.side * (.6 + .35 * sin(n * 2.4)); }},
        /* The big needle swings to one side, and the vents of that side blow. */
        b7: {every: 6.5, tell: 1.6, lasts: 1.4, speed: 60, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = p.side < 0 ? 8 : 172; out.y = 98 + n % 3 * 14; out.a = DOWN + p.side * (1.25 - n * .17); }},
        /* The hem of a dust sheet lifts, and the forks run out from under it. */
        b8: {every: 7, tell: 1.6, lasts: 1.6, speed: 50, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = p.side < 0 ? 34 : 146; out.y = p.y; out.a = DOWN + p.side * (.9 - n * .22); }},
        /* A few of the hanging letters shake, their threads give, and they fall side by side. */
        b9: {every: 7, tell: 1.7, lasts: 1, speed: 44, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { const off = n - (many - 1) / 2; out.x = 90 + off * 27 + p.side * 5; out.y = p.y + n * 7 % 3 * 8; out.a = DOWN - off * .05; }},
        /* One screen turns to snow, and the keys under it come off their hooks, side by side. */
        k3a: {every: 7, tell: 1.6, lasts: .8, speed: 50, shots: [3, 4, 5, 5], shot: (n, p, out, many) => { out.x = SCREENS[p.turn % 3] + (n - (many - 1) / 2) * 15; out.y = p.y; out.a = DOWN; }},
        /* The grate turns by one notch, and drops come through the slots that now face the ship. */
        bk1a: {every: 7, tell: 1.6, lasts: 1.2, speed: 46, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { const a = (n - (many - 1) / 2) * .36 + p.side * .18; out.x = 90 - sin(a) * 34; out.y = 96 + cos(a) * 34; out.a = DOWN + a; }},
        /* One bar of the oven warms up slowly; then what is baked onto it lets go, all along. */
        k2a: {every: 7, tell: 1.7, lasts: 1, speed: 48, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { out.x = 24 + (n + .5) * 132 / many + p.side * 7; out.y = p.y; out.a = DOWN; }},
        /* A wet spot comes through the cloth, and drips. */
        k3b: {every: 7, tell: 1.7, lasts: 1.5, speed: 46, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = 90 + p.side * 46 + (n % 3 - 1) * 9; out.y = p.y; out.a = DOWN + p.side * (n % 3) * .22; }},
        /* A ball of wool rolls up to the edge, and tufts fly off as it unwinds. */
        bk1b: {after: ['dropped stitches', 'knit one'], every: 7, tell: 1.6, lasts: 1.3, speed: 48, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = 90 + p.side * 60; out.y = p.y; out.a = DOWN + p.side * (1.1 - n * .24); }},
        /* One foot taps, and then it stamps, and the crumbs jump. */
        b10: {every: 6.5, tell: 1.6, lasts: .5, speed: 50, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { const off = n - (many - 1) / 2; out.x = 90 + p.side * 44 + off * 6; out.y = p.y; out.a = DOWN - off * .27; }},
        /* The filings of one pole stand up, and let go. The left ones are plus, the right ones minus, as their color says. */
        k2c: {every: 7, tell: 1.6, lasts: 1.4, speed: 46, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { out.x = 90 + p.side * 52; out.y = p.y; out.a = DOWN + p.side * (n / (many - 1) - .5) * 1.5; out.hue = p.side < 0 ? 0 : 1; }},
        /* One wheel of the works stands still; when it goes on, its teeth throw sparks. */
        stationmaster: {every: 6.5, tell: 1.6, lasts: 1, speed: 52, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = 90 + p.side * 62; out.y = p.y; out.a = DOWN + p.side * (1.2 - n * .2); }},
        /* One of the two doors opens a hand wide, and its weather comes in, in a row. */
        bk1c: {every: 6.5, tell: 1.6, lasts: 1.6, speed: 48, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = 90 + p.side * 72; out.y = p.y - 16 + n % 3 * 16; out.a = DOWN + p.side * (.85 - n * .12); if (p.side < 0) out.from = 'sun'; }},
        /* Scissors open at the edge of the table. They close, and the snips fly. */
        k2b: {every: 7, tell: 1.7, lasts: .7, speed: 50, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { out.x = 90 + p.side * 56; out.y = p.y; out.a = DOWN + p.side * (.9 - (n - (many - 1) / 2) * .28); }},
        /* One column of the memory lights up from the bottom, and lets go tile by tile. */
        k5a: {after: ['carry the one', 'traces'], every: 7, tell: 1.6, lasts: 1.3, speed: 48, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = 90 + p.side * 68; out.y = p.y + 24 - n * 8; out.a = DOWN + p.side * (.25 + n * .17); }},
        /* A mail slot opens, somebody looks out, and then the post comes from inside. */
        neighbor: {every: 7, tell: 1.7, lasts: 1.6, speed: 48, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = SLOTS[p.side < 0 ? 0 : 1]; out.y = p.y; out.a = DOWN + p.side * (1.15 - n * .2); }},
        /* A cup slides out of its row, tips, and the sugar falls. */
        k3c: {every: 7, tell: 1.6, lasts: 1.2, speed: 48, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { out.x = 90 + p.side * 54; out.y = p.y; out.a = DOWN + p.side * (n / (many - 1) * 1.1 - .2); }},
        /* A rope is drawn down, the bell swings, and what has grown on its rim drops off. */
        verger: {after: ['psalm', 'roots'], every: 7, tell: 1.7, lasts: .9, speed: 46, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { const a = (n - (many - 1) / 2) * .38 + p.side * .16; out.x = 90 - sin(a) * 33; out.y = 128 + cos(a) * 33; out.a = DOWN + a; }},
        /* An empty sleeve fills, and the buttons roll out of it. */
        coats: {every: 7, tell: 1.7, lasts: 1.4, speed: 46, shots: [3, 4, 5, 6], shot: (n, p, out) => { out.x = 90 + p.side * 54; out.y = p.y; out.a = DOWN + p.side * (.95 - n * .2); }},
        /* A white print on the line turns into a picture. Then what is still wet drops off. */
        b11: {after: ['enlarged', 'long exposure'], every: 7, tell: 1.8, lasts: 1.4, speed: 46, shots: [3, 4, 5, 6], shot: (n, p, out, many) => { const off = (n * 2 % many) - (many - 1) / 2; out.x = SCREENS[p.turn % 3] + off * 5; out.y = p.y; out.a = DOWN - off * .13; }},
        /* The same flake comes off on both sides, and both fall. */
        b12: {every: 7, tell: 1.6, lasts: .8, speed: 46, shots: [4, 4, 6, 6], shot: (n, p, out) => { const side = n & 1 ? 1 : -1; out.x = 90 + side * (56 - (n >> 1) * 8); out.y = p.y; out.a = DOWN + side * ((n >> 1) * .3 - .15); }}
    };
    const HIGH = {b3: [66, 104], b4: [96, 128], b5: [122, 122], b6: [92, 112], b8: [148, 148], b9: [112, 112], k3a: [150, 150], k2a: [116, 116], k3b: [104, 122], bk1b: [100, 124], b10: [150, 150], k2c: [112, 134], stationmaster: [98, 150], bk1c: [128, 128], k2b: [104, 140], neighbor: [147, 147], k5a: [120, 136], k3c: [112, 142], coats: [150, 150], b11: [158, 158], b12: [128, 128]}, SCREENS = [32, 90, 148], SLOTS = [21, 166]; // where a thing of the wall comes out, by turns

    const MINIS = new Set(small.flatMap(rooms => rooms.IDS)), QUIET = {every: 0}; let rooms = null; // the rooms of the small bosses
    const FROM = {from: 'place', hue: -1}; // so that its shots are dressed as the boss's own (shooter-bullets.js)

    /* g.place is all a painter gets to see. mood runs from 0 to 2: half of the boss's strength gone, three quarters gone. */
    function create(g) {
        const boss = g.boss, p = g.place = {id: '', k: 0, mood: 0, down: 0, act: '', t: 0, p: 0, turn: 0, side: 1, x: 90, y: SHIP_Y, shot: 0, many: 0, beat: 0, ship: 90, spin: 0, lamp: null, come: 0, over: 0, phase: 0, doing: '', state: '', since: 0}, out = {x: 0, y: 0, a: 0, hue: -1, from: ''};
        const left = () => { const {phases} = boss.def; let rest = boss.hp / boss.maxHp * phases[boss.phase].hp, all = 0; for (let n = 0; n < phases.length; n++) { all += phases[n].hp; if (n > boss.phase) rest += phases[n].hp; } return rest / all; };
        return {
            begin() { p.id = p.act = ''; p.k = p.mood = p.down = p.t = p.p = p.turn = 0; },
            step(dt, api) {
                const small = MINIS.has(boss.def.id), rule = PLACES[boss.def.id] || (small ? QUIET : null); if (!rule) return;
                p.id = boss.def.id; out.hue = -1; out.from = 'place'; p.beat = g.beat; p.ship = g.ship.x; p.spin = g.k3?.turn || 0; p.lamp = g.rules.lamp ? g.lamp : null; // the turned picture, and the lamp of the stage
                p.come = boss.entering; p.over = boss.ease; p.phase = boss.phase; p.doing = boss.attack.id; p.state = boss.attack.state; p.since = boss.attack.t; // for what the ground answers (shooter-mode7.js)
                if (boss.dying > 0) { p.down = boss.dying; p.act = ''; if (small && (p.k = 1 - boss.dying) < .02) p.id = ''; return; } // a small boss's room closes again: the stage goes on
                if (boss.entering > 0) { p.k = clamp((1 - boss.entering) / (boss.def.opens || OPENS)); p.t = rule.every - 3; return; } // the first time comes soon
                p.k = 1; if (p.down) p.down = 0; const share = left(), want = share <= .25 ? 2 : share <= .5 ? 1 : 0;
                p.mood += clamp(want - p.mood, -dt * .7, dt * .7); // about a second and a half from one state to the next
                if (g.ship.dead > 0 || boss.ease > 0) { if (p.act) { p.act = ''; p.p = 0; p.t = rule.every - 2; } return; } // broken off, it begins again after two seconds
                if (small) return; // it only looks
                p.t += dt;
                if (!p.act) {
                    if (p.t < rule.every) return;
                    p.act = 'tell'; p.t = 0; p.turn++; p.side = p.turn & 1 ? 1 : -1; p.x = clamp(g.ship.x, 24, 156); p.y = HIGH[p.id] ? HIGH[p.id][p.turn >> 1 & 1] : g.ship.y; p.shot = 0; p.many = rule.shots[api.level];
                }
                if (p.act === 'tell') { const tell = rule.tell * api.mode.warn; p.p = min(1, p.t / tell); if (p.t < tell || boss.attack.state === 'fire' || boss.attack.state === 'rest' && rule.after?.includes(boss.attack.id)) return; p.act = 'on'; p.t = 0; }
                p.p = min(1, p.t / rule.lasts); const {many} = p;
                while (p.shot < many && p.t >= p.shot * rule.lasts / many) { if (rule.shot(p.shot++, p, out, many) !== false) { FROM.hue = out.hue; FROM.from = out.from; api.shoot(out.x - boss.x, out.y - boss.y, out.a, rule.speed, FROM); } }
                if (p.t >= rule.lasts) { p.act = ''; p.t = p.p = 0; }
            }
        };
    }

    /* ---------- How they look ----------
       Each gives a palette, open(x, y, k): has the place reached this spot of the old sky yet, and paint(ix, t, p). */
    const LETTERS = {Y: '55222', O: '75557', U: '55557', A: '75755', E: '74647', H: '55755', I: '72227', L: '44447', N: '75555', R: '76655', S: '74717', T: '72222'};
    const ART = {
        /* The ring under the big top, from above. Under the sawdust is the spring that all of it runs on, and the audience is wound up too. */
        b2({ramp, wave, BAYER, random}) {
            const pal = new Uint32Array(256), CY = 118, BW = 840, BH = 960, BX = 420, BY = 520, far = new Float32Array(BW * BH) /* two for each pixel: it is tipped, and what is near must not grow into blocks */, angle = new Uint8Array(BW * BH), exact = new Float32Array(BW * BH), next = random(12), look = Uint8Array.from({length: 256}, () => next() * 4);
            ramp(pal, 0, 32, ['#2a1420', '#5a3028', '#8a5430', '#b88444'], .07); ramp(pal, 32, 32, ['#0e0c28', '#161538', '#202648', '#2c3858'], .04); // sawdust; the spring
            ramp(pal, 64, 16, ['#140820', '#341238', '#5c2450'], .066); ramp(pal, 80, 16, ['#080618', '#16163c', '#2c3468'], .05); // curb; stands
            ['#74304c', '#2c4c80', '#7c5830', '#3c6860'].forEach((c, n) => ramp(pal, 96 + n * 8, 8, ['#0c0818', c], .06)); ramp(pal, 128, 32, ['#5a3028', '#a06c38', '#f0c878'], .1); // heads; where the light falls
            ['#c0587c', '#5080c8', '#c89050', '#60a898'].forEach((c, n) => ramp(pal, 160 + n * 8, 8, ['#241430', c], .1)); ramp(pal, 192, 16, ['#241c44', '#4c5488', '#8890b8'], .08); // heads and stands in the light
            for (let y = 0, i = 0; y < BH; y++) for (let x = 0; x < BW; x++, i++) { const dx = (x - BX + .5) / 2, dy = (y - BY) / 2; far[i] = hypot(dx, dy); exact[i] = atan2(dy, dx) / TAU + .5; angle[i] = floor(atan2(dy, dx) / TAU * 256) & 255; }
            return {pal,
                open: (x, y, k) => { const i = ((y - CY) * 2 + BY) * BW + (x - 90) * 2 + BX; return far[i] < smooth(k) * 190 - 9 * abs(wave(angle[i] / 32)); }, // the cloth is drawn up in scallops
                paint(ix, t, p, calm, m) { // the ring tips away and turns under him (m)
                    const under = m.rush / 360 * 256, deep = m.lean / 270, slow = floor(t * 3), notch = floor(p.beat / 2), part = clamp((p.beat / 2 - notch) * 5), turn = floor((notch + smooth(part)) * 8 + under), round = under / 256, bare = p.mood * 38, stand = clamp(p.mood), dark = p.down * 1.5, R = 74;
                    const on = p.act !== '' && !p.down, ring = on ? p.act === 'tell' ? 34 - 15 * smooth(p.p) : 19 : 0, sx = p.down ? 90 : p.x, sy = p.down ? CY : p.y, last = p.down ? 26 : ring;
                    for (let y = 0, i = 0; y < H; y++) { const near = 1 + (y - CY) * deep, row = clamp(floor((y - CY) / near * 2 + BY), 0, BH - 1) * BW + BX, turned = near > 1.02 || near < .98; for (let x = 0; x < W; x++, i++) {
                        const j = row + floor((x - 89.5) / near * 2), r = turned ? far[j] : floor(far[j]), a = angle[j], dots = BAYER[(y & 3) << 2 | x & 3]; let c;
                        if (r < R) {
                            const hole = r + 3 * wave(a / 64 + r / 90) < bare;
                            if (hole) { const coil = r * 2 + (a + slow & 255) / 4 & 63; c = 32 + (coil < 34 ? 8 + (coil < 17 ? coil : 34 - coil) : 2); if (r < 9) c = r < 5 ? 34 : 56; }
                            else { const track = (r * 5 + (a + turn & 255) * 3 & 127); c = 15 + (track < 9 ? -6 : track < 14 ? 5 : 0) + (dots >> 2) - (r > R - 6 ? 6 : 0) + (r < bare + 3 && bare ? -8 : 0); }
                        } else if (r < R + 9) { const star = (a + turn) * 24 >> 8 & 1; c = 64 + (r < R + 1 || r >= R + 8 ? 2 : star ? 12 : 6); }
                        else { // rows of seats, and somebody in every one
                            const row = floor((r - R - 9) / 13), inRow = (r - R - 9) % 13, seats = 30 + row * 5, at = (exact[j] + round) % 1 * seats + (row & 1) * .5, seat = floor(at), u = (at - seat - .5) * (R + 15 + row * 13) * TAU / seats, who = look[seat * 7 + row * 31 & 255], up = stand * 1.6 + ((seat + notch) % 5 ? 0 : 1), v = inRow - 6 + up * .5;
                            const head = u * u + v * v, size = 13 + up * 5; c = head < size ? 96 + who * 8 + (head < size * .3 ? 6 : 3) : inRow > 10 ? 90 : 82 + (dots >> 3);
                            if (stand && v < 0 && v > -3 && abs(abs(u) - 2) < .9) c = 156; // eyes, all turned to the ring
                            if (dark && r > 250 - dark * 190) c = 80;
                        }
                        if (last) { const d = hypot(x - sx, y - sy); if (d < last) c = d > last - 2 ? 158 : c < 32 ? 132 + (c >> 1) + (dots >> 3) : c < 64 ? 130 + (c - 32 >> 1) : c < 80 ? 146 : c < 96 ? 112 + c + (dots >> 3) : c < 128 ? c + 64 : c; else if (dark && r < R + 9 && dots < dark * 17) c = c < 32 ? 1 : c < 64 ? 33 : 65; }
                        ix[i] = c;
                    } }
                }};
        },
        /* The catalog of the library: one wall of drawers, without an end. Every label says the same in the end. */
        b3({ramp, wave, BAYER, random}) {
            const pal = new Uint32Array(256), next = random(5), DW = 36, DH = 27, face = new Uint8Array(DW * DH), kind = Uint8Array.from({length: 256}, () => next() * 256);
            for (let k = 0; k < 4; k++) ramp(pal, k * 16, 16, [['#14080c', '#3c1a1c', '#6c3428', '#a86440'], ['#120810', '#381a28', '#64303a', '#a05c50'], ['#140a08', '#40240e', '#704420', '#a87840'], ['#0c0612', '#241430', '#443050', '#6c587c']][k], .066);
            ramp(pal, 64, 16, ['#2c2430', '#8c7c68', '#d8c8a0'], .09); ramp(pal, 80, 16, ['#1c1008', '#8a5c1c', '#f0c060'], .1); ramp(pal, 96, 16, ['#050308', '#120a14', '#241420'], .02); ramp(pal, 112, 16, ['#403848', '#a89c90', '#e8dcc0'], .108); // labels; brass; inside; cards
            for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { // 1..: wood by light, 64..: label, 80..: brass
                const e = min(x, y, DW - 1 - x, DH - 1 - y); let c = e === 0 ? 0 : e === 1 ? y < 3 || x < 2 ? 12 : 3 : 7 + ((x * 3 + floor(3 * sin(y * .9)) & 15) === 0 ? -2 : 0) + (y < 9 ? 1 : 0);
                if (x > 7 && x < 28 && y > 4 && y < 14) c = x === 8 || x === 27 || y === 5 || y === 13 ? 86 : 72;
                const hx = abs(x - 17.5), hy = y - 17; if (hx < 5 && hy >= 0 && hy < 5) c = hy > 2 && hx < 3 ? 4 : 92 - hy * 2 - floor(hx); face[y * DW + x] = c;
            }
            const word = (x, y) => { const n = floor(x / 4), row = n < 3 && x >= 0 && y >= 0 && y < 5 ? LETTERS['YOU'[n]][y] : 0; return x % 4 < 3 && (row >> 2 - x % 4 & 1); };
            /* A drawer that has come out of the wall, seen from the front: open at the top, cards standing in it. */
            const drawer = (ix, x0, y0, out, wide, light) => { for (let y = -12; y < DH + 6; y++) { const Y = y0 + y; if (Y < 0 || Y >= H) continue; for (let x = 0; x < wide; x++) { const X = x0 + x; if (X < 0 || X >= W) continue; let c;
                if (y < 0) { if (y < -out * 12 || x < 2 || x > wide - 3) continue; c = (x + y & 3) && x % 7 ? 112 + (x % 7 > 3 ? 7 : 5) + light : 97; } else if (y >= DH) { if (x < 3) continue; c = 97; } else { c = face[y * DW + floor(x * DW / wide)]; if (c < 16) c = min(15, c + 2); else if (c >= 80 && c < 96) c = min(95, c + light); if (c === 72 && word(x - floor(wide / 2) + 6, y - 7)) c = 65; }
                ix[Y * W + X] = c; } } };
            return {pal,
                open: (x, y, k) => k * 1.25 > (kind[floor(x / DW) + floor(y / DH) * 11 & 255] / 255 * .45 + hypot(x - 90, y - 120) / 165 * .55) + .02 + .16 * abs((y % DH) / DH - .5), // the shelves turn over, one drawer at a time
                paint(ix, t, p) {
                    const go = floor(t * 6), shut = p.down * 1.5, word2 = p.mood * 128, ajar = clamp(p.mood - 1);
                    for (let y = 0, i = 0; y < H; y++) {
                        const v = y - go + 270000, r = floor(v / DH), fy = v % DH, deep = 1 - abs(y - 120) / 340;
                        for (let x = 0; x < W; x++, i++) {
                            const col = floor(x / DW), fx = x % DW, own = kind[r * 5 + col & 255], dots = BAYER[(y & 3) << 2 | x & 3]; let c = face[fy * DW + fx];
                            const pull = ajar && !p.down && own % 3 === 0 ? floor(ajar * 6) : 0; // some never close again
                            if (pull && fy < pull && fx > 1 && fx < DW - 2) { ix[i] = fx % 6 < 4 ? 116 : 97; continue; }
                            if (c < 16) { c = max(0, floor(c * deep + dots / 20 - abs(x - 90) / 45)); if (shut && (H - y) / H < shut) c = c >> 1; c += (own & 3) * 16; }
                            else if (c === 72) { const said = own < word2 || p.mood > 1.6, ink = said ? word(fx - 12, fy - 7) : (fy === 8 && fx > 10 && fx < 14 + (own & 7)) || (fy === 11 && fx > 10 && fx < 18 + (own >> 4 & 7)); c = ink ? 65 : 70 + (dots >> 3); if (shut && (H - y) / H < shut) c -= 5; }
                            else if (shut && (H - y) / H < shut) c = 82;
                            ix[i] = c;
                        }
                    }
                    if (p.act) { const out = p.act === 'tell' ? smooth(p.p * 1.3) : 1 - smooth(p.p * 3 - 2), wide = 44, x0 = p.side < 0 ? floor(-46 + out * 40) : floor(182 - out * 40), rattle = p.act === 'tell' && p.p > .6 ? floor(t * 8) & 1 : 0; drawer(ix, x0, p.y - 14 + rattle, out, wide, 3); }
                    if (p.down) { const out = smooth(p.down * 2 - .6); if (out) drawer(ix, 90 - 28, 112, out, 56, 3); } // one stays open, and it is empty of everything but you
                }};
        },
        /* Under the garden: earth, roots, and the bulbs that the eyes grow from. In the end the sky falls in from above. */
        b4({ramp, wave, noise, random, BAYER}) {
            const pal = new Uint32Array(256), earth = noise(91, 5, 4), fine = noise(17, 12, 2), next = random(41), roots = Array.from({length: 24}, (_, i) => ({a: (i + next() * .4) / 24 * Math.PI * 2, p: next(), q: next(), wide: 1 + (i * 7 % 3)})), MID = 300, far = new Uint16Array(SIZE), about = new Uint16Array(SIZE); // a round garden: how far each point is from its middle, below the picture, and which way
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { far[i] = floor(hypot(x - 89.5, MID - y)); about[i] = floor((atan2(x - 89.5, MID - y) / Math.PI / 2 + 1) * 2048) & 2047; }
            ramp(pal, 0, 32, ['#0e080e', '#22141c', '#3a2226', '#5a382c'], .05); ramp(pal, 32, 16, ['#160e14', '#4c4038', '#8c7c64'], .07); ramp(pal, 48, 16, ['#200c1c', '#6a2448', '#b85a70'], .075);
            ramp(pal, 64, 8, ['#4a4048', '#c8c0b0'], .1); ramp(pal, 72, 8, ['#123010', '#58a030'], .09); ramp(pal, 80, 16, ['#122010', '#24441c', '#48702c', '#88a850'], .1);
            const bulb = (ix, cx, cy, r, look, split) => { // an onion with a sprout; look: how far its eye is open; split: how far it has burst
                for (let y = floor(-r * 1.7); y <= r * 1.1; y++) { const Y = floor(cy + y); if (Y < 0 || Y >= H) continue; for (let x = floor(-r - 2); x <= r + 2; x++) {
                    const X = floor(cx + x); if (X < 0 || X >= W) continue; const v = y / r, half = v < -1 ? 2 : r * sqrt(max(0, 1 - v * v)) * (v < -.3 ? 1 + (v + .3) * .5 : 1), u = abs(x) / half; if (u > 1) continue;
                    if (v < -.95) { ix[Y * W + X] = 76 + (x < 0 ? 2 : 0); continue; }
                    if (split && abs(x + 2 * wave(y / 11)) < split * r * .5 * (1 - v * v)) { ix[Y * W + X] = 94; continue; }
                    if (look) { const e = (x / r / .72) ** 2, lid = look * .5 * (1 - e); if (e < 1 && abs(v - .1) < lid) { const d = hypot(x / r, v - .16); ix[Y * W + X] = d < .13 ? 48 : d < .3 ? 77 : 69; continue; } }
                    ix[Y * W + X] = u > .9 ? 48 : 48 + clamp(floor(11 - u * 5 - v * 3 - (floor(x * 6 / half + 9) & 1 ? 2 : 0)), 1, 15);
                } }
            };
            return {pal,
                open: (x, y, k) => min(y, H - 1 - y) < smooth(k) * 152 - 9 * abs(wave(x / 23)) - 5 * abs(wave(x / 9)) + (k >= 1 ? 20 : 0), // the ground closes over you like a lid
                paint(ix, t, p, calm, m) { // m.turn: how far it has turned under both
                    const go = floor(t * 8), under = floor(m.turn / Math.PI / 2 * 2048) & 2047, reach = min(1, p.mood), awake = clamp(p.mood - 1) * (1 - clamp(p.down * 3)), swell = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 2 - 1) : 0;
                    for (let y = 0, i = 0; y < H; y++) { const row = (y & 3) << 2; for (let x = 0; x < W; x++, i++) {
                        const v = go + far[i] & 255, u = about[i] - under & 2047, n = earth[v << 8 | u & 255], layer = 255 - v + (n >> 2) + floor(5 * wave(u / 128)) & 63, stone = fine[v << 8 | u + 60 & 255]; ix[i] = clamp(floor(7 + (n >> 4) + (layer < 3 ? 6 : layer < 30 ? 2 : -2) + (stone > 214 ? 7 : stone > 206 ? -4 : 0) + BAYER[row | x & 3] / 9), 0, 31);
                    } }
                    for (const o of roots) { // roots go down to the middle of it, and each throws out hairs
                        const a = o.a + m.turn, c = Math.cos(a), s = sin(a); if (c < .4) continue; let last = -1;
                        for (let r = MID; r > 20; r--) { const v = go + r, off = 13 * wave(v / 256 + o.p) + 4 * wave(v / 64 + o.q), y = floor(MID - r * c + off * s); if (y === last || y < 0 || y >= H) continue; last = y; const x = floor(90 + r * s + off * c), hair = v & 31;
                            for (let j = -o.wide; j <= o.wide + 1; j++) if (x + j >= 0 && x + j < W) ix[y * W + x + j] = j > o.wide ? 1 : 42 - (j + o.wide) * 3;
                            if (hair < 9) { const X = x + (v & 32 ? 1 : -1) * (o.wide + 9 - hair); if (X >= 0 && X < W) ix[y * W + X] = 37; } }
                    }
                    if (reach && !p.down) for (let n = 0; n < 7; n++) { const side = n & 1, long = reach * (22 + n * 7 % 17), y0 = 62 + n * 29; for (let q = 0; q < long; q++) { const X = side ? W - 1 - q : q, thick = 3 - q / long * 3, Y = floor(y0 + 5 * wave(q / 40 + n * .3 + t * .05) + q * .3); for (let j = 0; j <= thick + 1; j++) if (Y + j < H) ix[(Y + j) * W + X] = j > thick ? 1 : 43 - j * 3; } }
                    for (let n = 0; n < 6; n++) bulb(ix, n & 1 ? 170 : 10, (n * 71 + go) % 426 - 50, 15 + n % 3 * 2, awake, 0);
                    if (p.act) bulb(ix, p.side < 0 ? 16 : 164, p.y, 11 + swell * 13, 0, p.act === 'on' ? min(1, p.p * 4) * swell : max(0, p.p - .6));
                    if (p.down) { const r = smooth(p.down) * 96; for (let y = 0; y < min(H, r * 1.2 + 30); y++) for (let x = 0; x < W; x++) { const e = hypot((x - 90) * .8, y + 6) + 7 * wave(x / 40 + y / 70) + 3 * wave(x / 13); if (e < r) ix[y * W + x] = e > r - 3 ? 33 : 80 + clamp(floor(15 - e / r * 14 + 2 * wave(x / 30 + y / 45) + BAYER[(y & 3) << 2 | x & 3] / 10), 0, 15); }
                        for (let n = 0; n < 40; n++) { const x = (n * 67 + 13) % W, y = floor((n * 41 % 90) + p.down * (120 + n * 7 % 80)); if (y < H - 2) ix[y * W + x] = ix[(y + 1) * W + x] = 22; } } // it rains soil
                }};
        },
        /* The Architect's own table. The plan of the cathedral is on it, and somebody is still changing it. */
        b5({ramp, noise, random, BAYER}) {
            const LONG = 540, pal = new Uint32Array(256), plan = new Uint8Array(W * LONG), grain = noise(63, 5, 3), next = random(29);
            ramp(pal, 0, 16, ['#0a1638', '#122a5c', '#1c4078'], .05); ramp(pal, 16, 8, ['#2c4c84', '#6484b8'], .085); ramp(pal, 24, 8, ['#6a3c20', '#d89048'], .1); ramp(pal, 32, 16, ['#1a0e10', '#3c2420', '#5c3c2c'], .045); ramp(pal, 48, 8, ['#4a3810', '#e0b040'], .11);
            const put = (x, y, c) => { x = floor(x); if (x >= 0 && x < W) plan[(floor(y) + LONG * 2) % LONG * W + x] = c; }, line = (x0, y0, x1, y1, c) => { const n = max(abs(x1 - x0), abs(y1 - y0), 1); for (let q = 0; q <= n; q++) put(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n, c); };
            for (let n = 0; n < 11; n++) { // rooms that do not fit together: walls, a door with its swing, a few steps, a measure
                const x = 8 + next() * 90, y = n * 49 + next() * 14, w = 34 + next() * 46, h = 24 + next() * 34, door = w * (.2 + next() * .4);
                for (const e of [0, 2]) { line(x + e, y + e, x + w - e, y + e, 5); line(x + e, y + e, x + e, y + h - e, 5); line(x + w - e, y + e, x + w - e, y + h - e, 5); line(x + e, y + h - e, x + door, y + h - e, 5); line(x + door + 13, y + h - e, x + w - e, y + h - e, 5); }
                for (let q = 0; q < 24; q++) put(x + door + 13 * cos(q / 24 * DOWN), y + h + 13 * sin(q / 24 * DOWN), 3); line(x + door, y + h, x + door, y + h + 13, 4);
                if (n % 3 === 0) for (let q = 0; q < 4; q++) line(x + w - 14, y + 6 + q * 4, x + w - 5, y + 6 + q * 4, 3); if (n % 3 === 1) for (let q = 0; q < TAU; q += .08) put(x + w / 2 + 8 * cos(q), y + h / 2 + 8 * sin(q), 3);
                line(x, y - 6, x + w, y - 6, 2); line(x, y - 8, x, y - 4, 3); line(x + w, y - 8, x + w, y - 4, 3);
            }
            /* The same plan, large enough to look along it: on every side it goes on with another part of itself. In the distance stands what it is a plan of. */
            const FIELD = 1024, WAYS = 816, FAR = 74, PIVOT = 200, field = new Uint8Array(FIELD * FIELD), built = new Uint8Array(WAYS * FAR);
            { const half = FIELD / 2, lines = new Uint8Array(half * half); for (let y = 0, i = 0; y < half; y++) for (let x = 0; x < half; x++, i++) lines[i] = plan[(y + floor(x / W) * 197) % LONG * W + x % W];
                const twice = mode7Of().finer(lines, half, half); for (let y = 0, i = 0; y < FIELD; y++) for (let x = 0; x < FIELD; x++, i++) { const u = (x >> 1) % W, v = ((y >> 1) + floor((x >> 1) / W) * 197) % LONG, c = twice[i], n = grain[(y & 255) << 8 | x & 255]; field[i] = c ? 15 + c + (n > 150 ? 1 : 0) : 5 + (n >> 5) - (v % 180 === 0 || u === 90 ? 3 : 0); } }
            const spot = (x, y, c) => { y = floor(FAR - 1 - y); if (y >= 0 && y < FAR) built[y * WAYS + (floor(x) % WAYS + WAYS) % WAYS] = c; }, stroke = (x0, y0, x1, y1, c = 18) => { const n = max(abs(x1 - x0), abs(y1 - y0), 1); for (let q = 0; q <= n; q++) spot(x0 + (x1 - x0) * q / n, y0 + (y1 - y0) * q / n, c); };
            const arch = (x, w, y, h, c) => { stroke(x, y, x, y + h, c); stroke(x + w, y, x + w, y + h, c); for (let q = 0; q <= w; q++) spot(x + q, y + h + w * .9 * sqrt(max(0, 1 - ((q < w / 2 ? w - q : q) / w) ** 2)) , c); };
            for (let n = 0, x = 6; x < WAYS - 60; n++) { // a nave, towers of different heights, some not finished
                const w = 22 + floor(next() * 26), h = 16 + floor(next() * 20), tall = h + 10 + floor(next() * 26), open = n % 3 === 1; stroke(x, 0, x, h); stroke(x + w, 0, x + w, h); stroke(x, h, x + w / 2, h + 9); stroke(x + w / 2, h + 9, x + w, h);
                for (let q = 0; q < w - 9; q += 9) arch(x + 3 + q, 5, 0, 6 + q % 4, 17); for (let a = 0; a < TAU; a += .2) spot(x + w / 2 + 4 * cos(a), h - 3 + 4 * sin(a), 19);
                const X = x + w + 2; stroke(X, 0, X, tall); stroke(X + 11, 0, X + 11, tall - (open ? 7 : 0)); arch(X + 3, 5, tall - 16, 6, 17); if (!open) { stroke(X, tall, X + 5.5, tall + 15, 19); stroke(X + 5.5, tall + 15, X + 11, tall, 19); stroke(X, tall, X + 11, tall); } else for (let q = 4; q < tall; q += 7) { stroke(X + 11, q, X + 17, q, 17); stroke(X + 17, q - 4, X + 17, q + 3, 17); }
                x = X + 18 + floor(next() * 22);
            }
            /* The hand of the one who corrects: rings round what is wrong, later strokes through all of it. */
            const rings = Array.from({length: 5}, (_, n) => ({x: 30 + next() * 120, y: 40 + n * 46, r: 13 + next() * 9})), strokes = [[14, 50, 160, 214], [168, 44, 22, 226], [10, 150, 172, 118]];
            let tipped = null; // the marks lie on the paper, wherever that lies
            const mark = (ix, x, y, c) => { if (tipped) { const u = x - 90, v = y - PIVOT, a = u * tipped[0] + v * tipped[1], b = v * tipped[0] - u * tipped[1], k = 1 / (tipped[5] - b * tipped[2]); if (k < .1 || k > 9) return; const X = a * k, Y = b * k; x = 90 + X * tipped[3] - Y * tipped[4]; y = PIVOT + X * tipped[4] + Y * tipped[3]; } x = floor(x); y = floor(y); if (x >= 0 && x < W - 1 && y >= 0 && y < H) { ix[y * W + x] = c; ix[y * W + x + 1] = c - 1; } };
            return {pal,
                open: (x, y, k) => x + y * .7 < k * 372 - 2 && (k > .97 || (x * 7 + y * 3) % 23 > 1 || x + y * .7 < k * 372 - 30), // the stairs go flat along a slant
                paint(ix, t, p, calm, m) { // m.lean: how far the plan has tipped away, m.turn: how far it has turned about the ship
                    const c1 = cos(m.turn), s1 = sin(m.turn), slope = m.lean / 130, go = floor(t * 5), roll = p.down ? floor(H - smooth(p.down * 1.15) * 236) : H + 20, wrong = clamp(p.mood), off = clamp(p.mood - 1);
                    const cb = cos(m.roll), sb = sin(m.roll), high = 1 + m.high * .45, U0 = 90.5 + FIELD * 32, V0 = PIVOT + .5 - go + FIELD * 32, along = floor(m.turn * 130) + WAYS * 4, end = PIVOT - .93 / slope; // m.roll: it banks with the ship; m.high: from how far up it is seen
                    for (let y = 0, i = 0; y < H; y++) { const row = (y & 3) << 2; for (let x = 0; x < W; x++, i++) {
                        if (y >= roll + 9) { ix[i] = 34 + (grain[(y * 3 & 255) << 8 | x >> 3] >> 5) + (grain[(x & 255) << 8 | y >> 2] >> 6) + (y < roll + 16 ? -2 : 0); continue; } // the table under it
                        if (y >= roll - 9) { const e = (y - roll) / 9; ix[i] = clamp(floor(15 - 11 * abs(e + .35)), 0, 15); continue; }
                        const aside = (x - 90) * cb + (y - PIVOT) * sb, ahead = (y - PIVOT) * cb - (x - 90) * sb, near = 1 + ahead * slope;
                        if (near < .07) { const skyline = FAR - 1 - floor(end - PIVOT - ahead); ix[i] = skyline >= 0 && skyline < FAR && built[skyline * WAYS + (floor(aside + 90) + along) % WAYS] || clamp(floor(1.6 + skyline / 30 + BAYER[row | x & 3] / 16), 1, 5); continue; }
                        const step = high / near, a = aside * step, b = ahead * step, fog = near < .62 ? (.62 - near) * 13 : 0, U = (U0 + a * c1 - b * s1) * 2, V = (V0 + a * s1 + b * c1) * 2;
                        const c = field[(V & FIELD - 1) * FIELD + (U & FIELD - 1)]; ix[i] = c > 15 ? fog > 3.4 ? 5 : c - (fog > 1.6 ? 1 : 0) : clamp(floor(c + (BAYER[row | x & 3] >> 3) - fog), 2, 15);
                    } }
                    if (p.down) return; tipped = m.lean || m.turn || m.roll ? [c1, s1, slope, cb, sb, high] : null;
                    rings.forEach((o, n) => { const f = clamp(wrong * 5 - n), end = f * TAU * 1.15; for (let q = 0; q < end; q += .05) mark(ix, o.x + o.r * 1.4 * cos(q) + q, o.y + o.r * sin(q), 28); });
                    strokes.forEach(([x0, y0, x1, y1], n) => { const f = clamp(off * 3 - n) * 170; for (let q = 0; q < f; q++) mark(ix, x0 + (x1 - x0) * q / 170, y0 + (y1 - y0) * q / 170 + 4 * sin(q / 9), 29); });
                    if (p.act) { // the pencil, and the line it leaves
                        const f = p.act === 'tell' ? smooth(p.p * 1.15) : 1, tip = p.side > 0 ? f * W : W - f * W, gone = p.act === 'on' ? p.p : 0;
                        for (let x = 0; x < W; x++) if ((p.side > 0 ? x < tip : x > tip) && abs(x - p.x) > GAP - 6) for (let j = 0; j < 2; j++) if (BAYER[(j & 3) << 2 | x & 3] >= gone * 16) ix[(p.y + j) * W + x] = 23;
                        if (!gone) for (let s = -1; s < 2; s += 2) for (let j = -4; j < 6; j++) { const x = floor(p.x + s * (GAP - 6)); if ((p.side > 0 ? x < tip : x > tip) && x >= 0 && x < W) ix[(p.y + j) * W + x] = 30; } // both ends of the gap
                        if (p.act === 'tell') for (let q = 0; q < 34; q++) for (let j = -3; j < 4; j++) { const wide = q < 8 ? q * .4 : 3, x = floor(tip + q * .75 + j * .7), y = floor(p.y - q * .75 + j * .7); if (abs(j) > wide || x < 0 || x >= W) continue; ix[y * W + x] = q < 3 ? 33 : q < 8 ? 54 : j < -1 ? 55 : j > 1 ? 50 : 53; }
                    }
                }};
        },
        /* The back of the sky: the lining with its knots, and the loft where the robes hang when nobody is in them. */
        b6({ramp, wave, noise, random, BAYER}) {
            const pal = new Uint32Array(256), cloth = noise(23, 7, 3), next = random(66), knots = Array.from({length: 13}, (_, i) => ({x: 10 + next() * 160, y: i * 26 + next() * 10, long: 7 + next() * 12}));
            ramp(pal, 0, 32, ['#0a0618', '#180e30', '#2a1a48', '#3e2a60'], .04); ramp(pal, 32, 32, ['#0c0818', '#2c2250', '#54468a', '#8878b8'], .078); ramp(pal, 64, 16, ['#0c3434', '#2a8878', '#8ce0c4'], .1); ramp(pal, 80, 16, ['#241c34', '#4c3044', '#84544c', '#b08458'], .056); ramp(pal, 96, 8, ['#48305c', '#a07ab0'], .07);
            const robe = (ix, cx, top, tall, full, sing, dim, t) => { for (let v = 0; v < tall; v++) { const y = floor(top + v); if (y < 0 || y >= H) continue;
                const f = v / tall, half = v < 13 ? 7.5 * sqrt(max(0, 1 - ((v - 9) / 9.5) ** 2)) + full * 2 : (6 + 9 * sqrt((v - 13) / tall)) * (1 + full * .55), bend = 3 * wave(t * .06 + cx / 50 + f * .3) * f;
                for (let x = floor(-half); x <= half; x++) { const X = floor(cx + bend + x); if (X < 0 || X >= W) continue; const u = x / half, hood = (x / (4.2 + full)) ** 2 + ((v - 10) / 5) ** 2;
                    if (hood < 1) { ix[y * W + X] = sing && hood < .55 * sing ? 70 + floor(sing * 7) : 32; continue; }
                    if (v > tall - 5 && (floor(cx + x) * 5 & 7) < v - tall + 5) continue; // frayed
                    ix[y * W + X] = abs(u) > .9 ? 33 : 32 + clamp(floor(18 - dim - 7 * u + 5 * wave(x / 9 + f * .5) * f - f * 5), 1, 31); } } };
            return {pal,
                open: (x, y, k) => { const mid = 90 + 14 * wave(y / 260), d = abs(x - mid); return d < smooth(k) * 118 - 3 * abs(wave(y / 15)); }, // through the seam, and it is inside out
                paint(ix, t, p) {
                    const go = floor(t * 4), low = clamp(p.mood) * 26, torn = clamp(p.mood - 1) * 9, dawn = smooth(p.down * 1.2) * 100;
                    for (let y = 0, i = 0; y < H; y++) { const v = y - go & 255, row = (y & 3) << 2, mid = 90 + 14 * wave(y / 260); for (let x = 0; x < W; x++, i++) {
                        const n = cloth[v << 8 | x], fold = wave(x / 62 + n / 700 + y / 900), dots = BAYER[row | x & 3], d = abs(x - mid);
                        if (d < dawn) { ix[i] = d > dawn - 2 ? 98 : 80 + clamp(floor(13 + 2 - hypot(x - mid, (y - 110) * .7) * .11 + dots / 9), 0, 15); continue; } // it is morning there
                        if (torn) { const at = (x + 3 * wave(y / 90) + 45) % 45, half = torn * wave(clamp((((y - go * 1 + (x / 45 | 0) * 77) % 200 + 200) % 200) / 200) / 2); if (abs(at - 22) < half) { ix[i] = abs(at - 22) > half - 1.2 ? 97 : 65 + (n >> 6) + (dots >> 3); continue; } }
                        ix[i] = clamp(floor(12 + 8 * fold + (n >> 5) - 4 + dots / 9 - ((x + (n >> 6)) % 45 === 0 ? 6 : 0)), 0, 31);
                    } }
                    if (dawn > 60) return;
                    for (const o of knots) { const y0 = floor((o.y + go) % 338 - 30); for (let q = 0; q < o.long; q++) { const x = floor(o.x + 2 * wave(q / 14 + o.y)), y = y0 + q; if (y >= 0 && y < H) ix[y * W + x] = 100 - floor(q / 5); } for (let j = -1; j < 2; j++) for (let q = -1; q < 2; q++) if (y0 + j >= 0 && y0 + j < H) ix[(y0 + j) * W + floor(o.x) + q] = 101 - j; }
                    for (let n = 0; n < 6; n++) { const side = n % 3, back = n < 3, x = [28, 92, 152][side] + (back ? 14 : -4), y = floor((n * 58 + go) % 348 - 76); if (y > -2 && y < H) for (let j = 0; j < 2; j++) if (y + 1 + j < H && y + 1 + j >= 0) for (let q = -9; q < 10; q++) ix[(y + 1 + j) * W + clamp(x + q, 0, W - 1)] = 96; robe(ix, x, y, (back ? 44 : 56) + low, 0, 0, back ? 11 : 6, t + n * 5); }
                    if (p.act) { const full = p.act === 'tell' ? smooth(p.p) : 1 - smooth(p.p * 3 - 2); robe(ix, p.side < 0 ? 24 : 156, p.y - 4, 64, full, p.act === 'on' ? full : max(0, full * 1.6 - .8), 0, t); }
                }};
        },
        /* Inside a ship just like yours, only that everything in it is much too large, and that nobody is flying it. */
        b7({ramp, noise, random, BAYER}) {
            const pal = new Uint32Array(256), room = new Uint8Array(SIZE), lamps = [], rust = noise(8, 8, 3), next = random(70);
            ramp(pal, 0, 8, ['#04020c', '#0c0a24', '#1c1c48'], .02); ramp(pal, 8, 8, ['#30386c', '#a0b0e0'], .1); ramp(pal, 16, 32, ['#0a0818', '#1c1834', '#322c54', '#544c80'], .06); ramp(pal, 48, 16, ['#08121c', '#143c4c', '#5cb0b0'], .085); ramp(pal, 64, 8, ['#2c2010', '#c89040'], .1); ramp(pal, 72, 8, ['#102c1c', '#50a868'], .09); ramp(pal, 80, 8, ['#241c3c', '#7058a8'], .08);
            /* room: 0 outside; metal 16.., dial faces 48.. */
            const metal = (x, y, v) => { room[y * W + x] = 16 + clamp(floor(v + (rust[y << 8 & 65280 | x] >> 6)), 0, 31); };
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const u = abs(x - 89.5), sill = 150 + u * u / 420, beam = abs(u - 34 - y * .2), wall = u - (74 + y * .06);
                if (y > sill) metal(x, y, y < sill + 3 ? 21 : y < sill + 10 ? 9 : 13 - (y - sill) * .03 - ((y - 170) % 44 === 0 ? 6 : 0) - (x === 54 || x === 125 ? 6 : 0)); else if (wall > 0) metal(x, y, wall < 2 ? 20 : 11 - wall * .2); else if (beam < 4) metal(x, y, 18 - beam * 3 + (x < 90 ? 0 : -3)); else if (y < 5) metal(x, y, 12);
            }
            const dial = (cx, cy, r) => { for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) { const d = hypot(x, y); if (d > r + 3 || cy + y >= H) continue; const a = atan2(y, x), tick = d > r - 4 && d < r - 1 && abs(((a / TAU * 16 % 1) + 1) % 1 - .5) > .38 && a < .4 || d > r - 4 && d < r - 1 && a > 2.7; room[(cy + y) * W + cx + x] = d > r ? 16 + clamp(floor(18 - (x + y) * .5), 4, 28) : tick ? 60 : 50 + (y > 0 ? 1 : 0); } };
            dial(90, 200, 25); dial(30, 188, 14); dial(150, 188, 14); dial(30, 230, 14); dial(150, 230, 14);
            for (let s = 0; s < 2; s++) for (let v = 0; v < 3; v++) for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) room[(94 + v * 14 + y) * W + (s ? W - 1 - x : x)] = y === 0 || y === 7 || x === 10 ? 40 : 17; // vents
            for (let n = 0; n < 12; n++) lamps.push({x: 57 + n % 6 * 13 + (n > 5 ? 0 : 1), y: n > 5 ? 240 : 164, bank: [64, 72, 80][floor(next() * 3)], at: (n * 5 % 12) / 12});
            const stars = Array.from({length: 46}, () => ({x: next() * W, y: next() * 170, v: 2 + next() * 6})), cracks = [];
            for (let n = 0; n < 9; n++) { let x = 58, y = 66, a = n * TAU / 9 + next() * .4; const run = []; for (let q = 0; q < 30 + next() * 50; q++) { if (q % 9 === 8) a += next() - .5; x += cos(a); y += sin(a); run.push(floor(x), floor(y)); } cracks.push(run); }
            const needle = (ix, cx, cy, r, a, c) => { for (let q = -3; q < r; q++) { const x = floor(cx + cos(a) * q + .5), y = floor(cy + sin(a) * q + .5); if (y < H) { ix[y * W + x] = c; ix[y * W + x + 1] = c - 1; } } };
            return {pal,
                open: (x, y, k) => { const s = smooth(k); return max(abs(x - 90) / 90, abs(y - 118) / 152) < s * 1.03 && (s > .96 || abs(abs(x - 90) - abs(y - 118) * .6) > 3 * (1 - s)); }, // in through the windshield
                paint(ix, t, p, calm, m) { // m.roll: how far it banks, m.rush: how far it has flown, m.high: from how high
                    ix.set(room); const seen = clamp(p.mood - 1) * (1 - clamp(p.down * 2)), dark = p.down * 1.25;
                    for (let i = 0; i < 175 * W; i++) if (!room[i]) ix[i] = 1 + (BAYER[(i / W & 3) << 2 | i % W & 3] + rust[i & 65535] / 24 > 15 ? 1 : 0);
                    const bc = Math.cos(m.roll), bs = sin(m.roll), over = 46 + 26 * m.high; // the horizon, and under it a dark country with a lamp here and there, row by row
                    for (const o of stars) { const u = o.x - 90, v = (o.y + t * o.v) % 172 - 84, x = floor(90 + u * bc - v * bs), y = floor(84 + u * bs + v * bc), i = y * W + x; if (x >= 0 && x < W && y >= 0 && y < 172 && !room[i]) ix[i] = o.v > 5 ? 14 : 11; }
                    for (let y = 40, i = y * W; y < 190; y++) for (let x = 0; x < W; x++, i++) { if (room[i]) continue; const u = x - 89.5, d = (y - 84) * bc - u * bs; if (d < 0) continue; if (d < 1.5) { ix[i] = 10; continue; } const z = over * 34 / (d + 5), X = (u * bc + (y - 84) * bs) * z / 60, Z = z + m.rush * 2, n = rust[(floor(Z) & 255) << 8 | floor(X) & 255], field = (floor(X / 22) * 7 + floor(Z / 30) * 5 & 7); ix[i] = 2 + (n >> 6) + (field < 3 ? 1 : 0) + (z < 170 && field === 5 && (floor(X) % 22 + 22) % 22 < 2 && (floor(Z) % 30 + 30) % 30 < 3 ? 7 : 0); }
                    if (seen) for (let y = 34; y < 150; y++) for (let x = 48; x < 132; x++) { // in the glass: the seat, the belts, and nobody
                        const i = y * W + x, u = abs(x - 89.5), v = y - 34, head = max(u - 9, abs(v - 13) - 5, 0) + (v > 22 && abs(u - 7) > 1.5 ? 9 : 0) - 5, back = v > 32 && u < 20 + v * .13; if (room[i] || BAYER[(y & 3) << 2 | x & 3] >= seen * 16) continue;
                        if (head < 0 && v < 32) ix[i] = head > -1.5 || v > 22 ? 82 : 81; else if (back) ix[i] = abs(u - 10 - v * .02) < 2 ? 84 : u > 18 + v * .13 ? 82 : 81; }
                    if (p.mood) for (const run of cracks) { const n = floor(clamp(p.mood) * run.length / 2) * 2; for (let q = 0; q < n; q += 2) { const i = run[q + 1] * W + run[q]; if (run[q] >= 0 && run[q] < W && run[q + 1] >= 0 && run[q + 1] < H && !room[i]) ix[i] = 12; } }
                    const swing = p.act === 'tell' ? smooth(p.p * 1.5) : p.act ? 1 - smooth(p.p * 2 - 1) : 0; needle(ix, 90, 200, 21, -DOWN + p.side * swing * 1.35 + .05 * sin(t * 2), 71);
                    [[30, 188], [150, 188], [30, 230], [150, 230]].forEach(([x, y], n) => needle(ix, x, y, 11, -DOWN + sin(t * .3 + n * 2) * .8 - p.down * 1.5, 61));
                    for (const o of lamps) for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) ix[(o.y + y) * W + o.x + x] = o.bank + (dark > o.at ? 0 : y === 0 ? 7 : 5);
                    if (swing) for (let v = 0; v < 3; v++) for (let y = 1; y < 7; y++) for (let x = 0; x < 10; x++) ix[(94 + v * 14 + y) * W + (p.side > 0 ? W - 1 - x : x)] = 64 + floor(swing * 6) - (y === 1 || y === 6 ? 2 : 0); // warm air behind the vents
                    if (dark > 1) for (let i = 0; i < SIZE; i++) if (ix[i] >= 16 && ix[i] < 48) ix[i] = 16 + (ix[i] - 16 >> 1);
                }};
        },
        /* Behind the teeth: the larder of every word it has ever swallowed. They hang from threads, and the old ones lie below. */
        b9({ramp, wave, noise, random, BAYER}) {
            const pal = new Uint32Array(256), wet = noise(9, 6, 3), next = random(99), ALL = 'AEHILNORSTUY', pick = () => ALL[floor(next() * ALL.length)];
            ramp(pal, 0, 32, ['#0c0414', '#241030', '#40204c', '#643866'], .042); ramp(pal, 32, 16, ['#2c2420', '#7c6c54', '#c8b890'], .085); ramp(pal, 48, 16, ['#0c2830', '#2c6c70', '#90ccb8'], .09); ramp(pal, 64, 16, ['#1c1428', '#443450', '#6c5870'], .05); ramp(pal, 80, 16, ['#4c2c30', '#98644c', '#e0b880'], .1);
            const hung = Array.from({length: 9}, (_, n) => ({x: 12 + n * 19.5, y: 50 + next() * 46, ch: pick(), p: next()})), heap = Array.from({length: 84}, (_, n) => ({x: next() * 176 - 6, y: (n / 84) * 62, ch: pick(), big: 2 + floor(next() * 2), tone: floor(next() * 5)})), word = Array.from({length: 6}, pick), spot = {x: 0, y: 0, a: 0};
            const letter = (ix, ch, cx, top, big, base, eaten) => { const rows = LETTERS[ch]; for (let y = -1; y <= 5 * big; y++) for (let x = -1; x <= 3 * big; x++) { const X = floor(cx - 1.5 * big + x), Y = floor(top + y); if (X < 0 || X >= W || Y < 0 || Y >= H) continue;
                const on = (u, v) => u >= 0 && v >= 0 && u < 3 * big && v < 5 * big && +rows[floor(v / big)] >> 2 - floor(u / big) & 1; if (on(x, y)) { if (eaten && (wet[(y * 11 & 255) << 8 | x * 13 + floor(cx) & 255]) < eaten * 150) continue; ix[Y * W + X] = base + (on(x - 1, y - 1) ? 0 : 3) - (y >> 2); } else if (on(x - 1, y) || on(x, y - 1) || on(x + 1, y) || on(x, y + 1)) ix[Y * W + X] = 0; } };
            const teeth = (ix, open) => { for (let x = 0; x < W; x++) { const u = (x + 6) % 24 - 12, n = floor((x + 6) / 24), long = 27 - abs(n - 3.7) * 2.4 - open * 30, tip = long - (abs(u) > 8 ? (abs(u) - 8) ** 2 * .5 : 0); for (let y = 0; y < tip; y++) ix[y * W + x] = abs(u) > 10.6 ? 1 : 33 + clamp(floor(4 + y * .2 - abs(u + 3) * .3), 0, 11); } }; // from behind, so they are dark
            return {pal,
                open: (x, y, k) => { const e = max(abs(x - 90) / 90, abs(y - 135) / 135); return e > 1.04 - smooth(k) * 1.1 - .035 * abs(wave((abs(x - 90) / 90 > abs(y - 135) / 135 ? y : x) / 22)); }, // the mouth closes behind you
                paint(ix, t, p, calm, m) { // m.rush: how far down it has swallowed, m.roll: how the throat leans
                    const lies = Math.tan(m.roll);
                    const eaten = clamp(p.mood) * (1 - p.down), gulp = clamp(p.mood - 1), light = smooth(p.down * 1.2), rise = gulp * 16, sour = H - (58 * eaten + 46 * gulp) * (1 - light);
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        const n = wet[(y + floor(t * 2) & 255) << 8 | x], u = abs(x - 90), dots = BAYER[(y & 3) << 2 | x & 3], bow = y + 4400 + (x - 90) * lies - m.rush + u * u * .006 + gulp * 5 * wave(y / 90 - t * .22), rib = abs(bow % 44 - 22); // the walls go round, rib by rib
                        ix[i] = clamp(floor(17 - y * .035 + u * .05 + (rib < 5 ? 5 - rib : 0) + (n >> 5) - 6 + (n > 200 ? 5 : 0) + dots / 9), 0, 31);
                        if (y > sour + 2 * wave(x / 50 + t * .1)) ix[i] = 48 + clamp(floor(3 + (n > 170 ? 2 : 0) + (y < sour + 3 ? 5 : 0) + dots / 9), 0, 15); // what dissolves them
                        if (light) { const d = hypot(u * .8, y + 10) / (190 * light); if (d < 1 && dots < (1 - d) * 22) ix[i] = 80 + clamp(floor(15 - d * 13), 0, 15); }
                    }
                    for (const [n, o] of hung.entries()) { const x = o.x + 2.5 * wave(t * .13 + o.p), drop = p.down * 190 * (.6 + o.p * .5), top = o.y + drop; if (!p.down) for (let y = 20; y < top; y++) ix[y * W + floor(90 + (x - 90) * (.7 + .3 * y / top))] = 66; if (top < 230) letter(ix, o.ch, x, top, 2, 72 - (n & 1) * 2, eaten); }
                    if (p.act === 'tell') for (let n = 0; n < p.many; n++) { PLACES.b9.shot(n, p, spot, p.many); const x = spot.x + (p.p > .6 ? floor(t * 7) + n & 1 : 0), top = 26 + (spot.y - 34) * smooth(p.p); for (let y = 20; y < top; y++) ix[y * W + floor(x)] = 60; letter(ix, word[n], x, top, 2, 58, 0); }
                    for (const o of heap) letter(ix, o.ch, o.x, 206 + o.y - rise + 4 * wave(o.x / 90), o.big, 70 + o.tone - (light ? 0 : 1), eaten * .7);
                    teeth(ix, light);
                }};
        },
        /* The keeper's hut. Everything is locked, and every screen is watching the same visitor. */
        k3a({ramp, noise, BAYER}) {
            const pal = new Uint32Array(256), wood = noise(14, 5, 3), SW = 44, SH = 32;
            ramp(pal, 0, 16, ['#0a1012', '#16262a', '#243c3c'], .035); ramp(pal, 16, 16, ['#101010', '#2c2c2c', '#545450'], .06); ramp(pal, 32, 16, ['#04140e', '#0e3c2c', '#2c8060', '#7cd0a0'], .1); ramp(pal, 48, 16, ['#1c1208', '#4c3414', '#c09038'], .09); ramp(pal, 64, 16, ['#140c0a', '#2c1c14', '#4c3020'], .035); ramp(pal, 80, 8, ['#10201c', '#60887c'], .07);
            const set = (ix, x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) ix[floor(y) * W + floor(x)] = c; };
            const screen = (ix, n, t, p) => { const col = n % 3, row = n / 3 | 0, x0 = SCREENS[col] - 22, y0 = 30 + row * 41 - 24, off = clamp(p.down * 1.9 - (n * 4 % 9) / 9), sees = n % 3 === 1 || p.mood * 6 > n, snow = p.act && !row && col === p.turn % 3 ? (p.act === 'tell' ? smooth(p.p * 1.4) : 1 - smooth(p.p * 2 - 1)) : 0, gate = n === 7;
                for (let y = -3; y < SH + 3; y++) for (let x = -3; x < SW + 3; x++) { const edge = x < 0 || y < 0 || x >= SW || y >= SH; if (edge) { set(ix, x0 + x, y0 + y, x < 0 || y < 0 ? 26 : 19); continue; }
                    const dots = BAYER[(y & 3) << 2 | x & 3]; let c = 36 + (y > 22 ? 2 : 0) + (y === 22 || abs(x - 22) - (22 - y) * .4 === 16 ? 3 : 0) + (dots >> 3) + (y & 1 ? 0 : -1); // an empty path at night
                    if (sees) { const cx = clamp(22 + (p.ship - 90) * .16, 9, 34); if (abs(x - cx) < 9 && y > 7 && y < 27 && (abs(x - cx) > 7.4 || y === 8 || y === 26 || (floor(x - cx + 90) % 4 === 0 && y < 12))) c = 42; const sy = y - 16, sx = abs(x - cx); if (sy >= 0 && sy < 7 && sx < 1 + sy * .55) c = 46; } // you
                    if (snow && dots < snow * 16) c = 34 + (wood[(y * 37 + floor(t * 5) * 53 & 255) << 8 | x * 41 + y * 17 & 255] >> 5);
                    if (off) { c = off > .5 ? 32 : abs(y - 16) < 16 * (1 - off * 2) ? c : 32; if (gate) c = p.down < .5 ? c : 36 + (y > 22 ? 2 : 0) + (x === 12 || x === 32 || (x > 32 && x < 40 && (x & 1) && y > 8 && y < 24) || (x > 4 && x < 12 && (x & 1) && y > 8 && y < 24) ? 8 : x > 12 && x < 32 && y > 6 ? 4 : 0); }
                    if ((x < 2 || x > SW - 3) && (y < 2 || y > SH - 3)) c = 17; set(ix, x0 + x, y0 + y, c); } };
            const key = (ix, x, y, n) => { for (let j = 0; j < 11; j++) for (let q = -2; q < 3; q++) { const ring = j < 5 && abs(hypot(q, j - 2) - 1.9) < .7, stem = j > 4 && q === 0, bit = j > 7 && q > 0 && q < 2 + (n + j) % 2 && j !== 9; if (ring || stem || bit) set(ix, x + q, y + j, 60 - (n * 5 % 7) - (q > 0 ? 3 : 0)); } };
            return {pal,
                open: (x, y, k) => y > H - smooth(k) * (H + 24) + (x / 18 & 1) * 12 + (x % 18 < 2 ? 8 : 0), // the cage is lifted out of the row
                paint(ix, t, p) {
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const dots = BAYER[(y & 3) << 2 | x & 3], n = wood[(y & 255) << 8 | x];
                        ix[i] = y < 134 ? clamp(floor(5 + (n >> 6) + dots / 9 - (x % 60 === 0 ? 3 : 0)), 0, 15) : y < 176 ? 64 + clamp(floor(7 + (wood[(y * 5 & 255) << 8 | x >> 2] >> 5) + dots / 12 - (y === 134 || y === 175 ? 6 : 0)), 0, 15) : y < 181 ? 16 + (y === 176 ? 9 : 5) : clamp(floor(4 + (((x / 22 | 0) + ((y - 181) / 22 | 0)) & 1) * 2 + (n >> 6) + dots / 9 - (y - 181) / 40), 0, 15); }
                    for (let n = 0; n < 9; n++) if (n < 6) screen(ix, n, t, p); else { const x0 = SCREENS[n - 6]; if (n === 7) screen(ix, 7, t, p); else for (let q = -14; q < 15; q++) for (let j = 0; j < 20; j++) set(ix, x0 + q, 92 + j, 80 + (abs(q) > 13 || j === 0 || j === 19 ? 1 : j % 4 === 2 && q > -11 && q < 11 - (j * 5 & 7) ? 1 : 5)); } // two lists of rules between them
                    for (let n = 0; n < 16; n++) { const x = 11 + n * 10.6, col = SCREENS[p.turn % 3], falls = p.act === 'on' && abs(x - col) < 34, shakes = p.act === 'tell' && p.p > .5 && abs(x - col) < 34; for (let j = 0; j < 3; j++) set(ix, x, 142 + j, 28); if (!falls && (n * 7 % 16) / 16 >= clamp(p.mood - 1) && !p.down) key(ix, x + (shakes ? floor(t * 6 + n) & 1 : 0), 144, n); }
                }};
        },
        /* The drain, from below. Far up is the light of the pool, and the grate is all there is between. */
        bk1a({ramp, wave, noise, random, BAYER}) {
            const pal = new Uint32Array(256), CY = 96, far = new Float32Array(SIZE), angle = new Float32Array(SIZE), tile = new Uint8Array(SIZE), net = noise(33, 8, 2), next = random(300), tint = Uint8Array.from({length: 512}, () => next() * 5);
            ramp(pal, 0, 32, ['#020a10', '#062028', '#0e3c44', '#1c6068'], .055); ramp(pal, 32, 16, ['#0c3c4c', '#3c94a0', '#b0ecdc'], .1); ramp(pal, 48, 16, ['#0c0e10', '#30383a', '#707870'], .07); ramp(pal, 64, 16, ['#3c1420', '#98384c'], .06); ramp(pal, 80, 16, ['#141c40', '#405cA0'], .06); ramp(pal, 96, 32, ['#100e0c', '#2c2824', '#54504a', '#7c766c'], .06);
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const dx = x - 89.5, dy = y - CY, r = hypot(dx, dy), a = atan2(dy, dx) / TAU + .5, depth = 15 * Math.log(max(r, 1) / 38), ring = floor(depth / 3.1), at = a * 26 + (ring & 1) * .5; far[i] = r; angle[i] = a; tile[i] = r < 38 ? 0 : 1 + tint[(floor(at) % 26 + ring * 26 + 512) & 511] + (abs(at % 1 - .5) > .5 - .9 / (r * TAU / 26) || depth / 3.1 % 1 < .1 ? 16 : 0); }
            const towels = Array.from({length: 7}, (_, n) => ({a: n / 7 + next() * .05, wide: .022 + next() * .02, long: 30 + next() * 34, bank: n & 1 ? 64 : 80}));
            return {pal,
                open: (x, y, k) => { const i = y * W + x, seg = (angle[i] * 6 + k * .6) % 1 - .5; return far[i] * cos(seg * TAU / 6) < smooth(k) * 216; }, // the floor opens like a shutter
                paint(ix, t, p) {
                    const turn = (p.turn - (p.act === 'tell' ? 1 - smooth(p.p * 1.6) : 0)) / 24, small = 1 - .3 * clamp(p.mood), caught = clamp(p.mood - 1), dry = smooth(p.down * 1.3), l = floor(t * 5);
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        const r = far[i], a = angle[i], dots = BAYER[(y & 3) << 2 | x & 3], waterY = (y + l & 255) << 8;
                        if (r < 38) { // the grate, and the light behind it
                            const s = (a + turn) * 12, slot = abs(s - floor(s) - .5) < .3 && r > 8 && r < 32 || r < 4; if (dry > .5 || slot) { const g = 15 - (dry > .5 ? r * .1 : r / small * .36) + 2 * wave(a * 3 + t * .1); ix[i] = 32 + clamp(floor(g + dots / 9 - 1), 0, 15); } else ix[i] = 48 + clamp(floor(9 - (r > 35 ? 5 : 0) + (r > 32 && r < 34 ? 4 : 0) + 3 * wave(a + .1) + dots / 9), 0, 15); continue; }
                        const c = tile[i], joint = c > 15, lum = 25 - Math.log(r / 38) * 9 + (joint ? -7 : c) - 4; let water = abs(net[waterY | x] - net[(y - l & 255) << 8 | x + 90 & 255]); water = water < 9 ? 7 - water * .7 : 0;
                        ix[i] = dots < dry * 17 ? 96 + clamp(floor(lum), 0, 31) : clamp(floor(lum * small + water + dots / 9), 0, 31);
                    }
                    if (caught && !p.down) { for (const o of towels) for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const r = far[i], v = r - 36; if (v < 0 || v > o.long * caught) continue; let d = angle[i] - o.a - .012 * wave(v / 40 + t * .12 + o.a); d -= Math.round(d); if (abs(d) < o.wide * 38 / r + .008) ix[i] = o.bank + clamp(floor(10 - abs(d) * 160 + (floor(v / 7) % 3 === 0 ? 4 : 0) - v * .08), 1, 15); }
                        for (let n = 0; n < 9; n++) for (let q = 0; q < 62 * caught; q++) { const a = n / 9 * TAU + .5 + .5 * wave(q / 60 + n * .3 + t * .06), x = floor(90 + cos(a) * (34 + q)), y = floor(CY + sin(a) * (34 + q)); if (x >= 0 && x < W && y >= 0 && y < H) ix[y * W + x] = 1; } } // hair
                }};
        },
        /* Under the table: a forest of legs in good shoes. Later there are only the shoes. */
        b10({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), grain = noise(19, 5, 3), LEGS = [[16, 178, 0], [62, 160, 1], [118, 164, 2], [164, 180, 3], [38, 206, 2], [142, 210, 1], [90, 190, 0]];
            ramp(pal, 0, 32, ['#0e0a14', '#241a26', '#3e2e38', '#5c4648'], .042); [['#101428', '#2c3860'], ['#2c1420', '#784058'], ['#141c1c', '#3c5450'], ['#28180c', '#6c4828']].forEach((c, n) => ramp(pal, 32 + n * 8, 8, c, .055)); ramp(pal, 64, 16, ['#0c080c', '#38202c', '#8c5468'], .055); ramp(pal, 80, 16, ['#34283c', '#786880', '#c8b8c0'], .085); ramp(pal, 96, 16, ['#5c3820', '#b07838', '#f0c878'], .1);
            const foot = (ix, x0, base, ink, side, lift, bare, dim) => { const put = (x, y, c) => { x = floor(x); y = floor(y); if (x >= 0 && x < W && y >= 0 && y < H) ix[y * W + x] = c; };
                if (!bare || bare < 1) for (let y = 12; y < base - 8; y++) for (let x = -7; x <= 7; x++) { if (bare && BAYER[(y & 3) << 2 | x & 3] < bare * 17) continue; put(x0 + x + 1.5 * wave(y / 160 + x0), y, 32 + ink * 8 + clamp(floor(5 - abs(x + 2) * .55 - (abs(x) === 7 ? 1 : 0) + (abs(x) < 1 ? 1 : 0)), 0, 7)); }
                for (let y = -9; y <= 4; y++) for (let x = -8; x <= 17; x++) { const u = x / 17, top = x < 6 ? -8 : -8 + (x - 5) * .75, up = lift * max(0, x) * .55; if (y < top || y > 4 || (x > 14 && y < 0)) continue; const inside = bare && x < 5 && y < -5; put(x0 + side * x, base + y - up, inside ? 1 : y > 2 ? 65 : 66 + clamp(floor(8 - u * 2 - (y + 8) * .35 + (abs(x - 9) < 2 && y < -1 ? 5 : 0)), 0, 13)); if (y === 4 && lift) put(x0 + side * x, base + 5, 1); } };
            return {pal,
                open: (x, y, k) => { const e = max(abs(x - 90) / 90, abs(y - 135) / 135), along = abs(x - 90) / 90 > abs(y - 135) / 135 ? y : x; return e > 1.08 - smooth(k) * 1.16 - .05 * abs(sin(along / 14 * Math.PI)); }, // the cloth drops all round, lace first
                paint(ix, t, p, calm, m) { // m.rush: how far along under the table, m.roll: how the floor sways
                    const lies = Math.tan(m.roll), more = clamp(p.mood), bare = clamp(p.mood - 1), up = smooth(p.down * 1.2), tap = p.act === 'tell' ? abs(sin(p.p * p.p * 13)) : p.act && p.p < .2 ? 0 : 0;
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const n = grain[(y & 255) << 8 | x], dots = BAYER[(y & 3) << 2 | x & 3];
                        if (y < 146) { const glow = up * max(0, 1 - y / 150); ix[i] = glow > dots / 17 ? 97 + clamp(floor(glow * 11 + (n >> 6) - 2), 0, 14) : clamp(floor(3 + (n >> 6) + y * .02 + dots / 9), 0, 31); }
                        else { const d = max(.02, (y - 140 + (x - 90) * lies) / 130), near = .45 + d, u = (x - 90) / near + 900, board = floor(u / 34), joint = u % 34 < 1.4 || ((74 / near + m.rush + board * 37) % 90 + 90) % 90 < 1.6 / near; ix[i] = clamp(floor(11 + d * 5 + (board * 7 % 3) + (grain[(floor(u * 2) & 255) << 8 | y >> 1] >> 6) - (joint ? 7 : 0) + dots / 9 + up * 4), 0, 31); } }
                    if (up < .75) LEGS.forEach(([x, base, ink], n) => { if (n > 3 && more * 3 < n - 3.5) return; foot(ix, x, base, ink, x < 90 ? 1 : -1, 0, n % 3 === 2 && !bare ? 0 : bare, 0); });
                    if (p.act) foot(ix, 90 + p.side * 60, p.y - 4, 3, -p.side, tap, bare, 0);
                    const hem = 24 - up * 40; for (let y = 0; y < hem + 8; y++) for (let x = 0; x < W; x++) { const low = hem + 5 * abs(sin(x / 15 * Math.PI)) + 3 * wave(x / 70); if (y > low) continue; const hole = y > low - 9 && hypot(x % 15 - 7.5, y - low + 5) < 2.2; if (!hole) ix[y * W + x] = 80 + clamp(floor(7 + 3 * wave(x / 24 + y / 160) - (y < 4 ? 3 : 0) + (y > low - 1.5 ? 4 : 0)), 0, 15); }
                }};
        },
        /* The station clock from behind. The hall shines through its face, and all the wheels are here. */
        stationmaster({ramp, wave, noise, random, BAYER}) {
            const pal = new Uint32Array(256), dust = noise(64, 6, 3), CX = 90, CY = 124, WHEELS = [[14, 98, 31, 14, 1], [166, 98, 31, 14, -1], [10, 150, 24, 11, -1], [170, 150, 24, 11, 1], [38, 236, 40, 18, 1], [128, 252, 46, 20, -1], [60, 22, 22, 10, -1], [150, 34, 28, 12, 1]], next = random(444), crowd = Array.from({length: 9}, (_, n) => [34 + n * 14 + next() * 6, 158 + next() * 14, 5 + next() * 2]);
            ramp(pal, 0, 32, ['#0a0c10', '#181a20', '#2a2a30', '#3c3a3c'], .04); ramp(pal, 32, 32, ['#1c1410', '#4c3418', '#80602c', '#b89048'], .085); ramp(pal, 64, 32, ['#14100c', '#34261a', '#5c462c', '#8c7044'], .07); ramp(pal, 96, 16, ['#401c0c', '#a05420', '#f0b060'], .11);
            /* All that stands still is worked out once: the face with the people behind it, and for each wheel its pixels with their angles. */
            const face = new Uint8Array(SIZE), who = new Uint8Array(SIZE); // 128 and up: behind the glass
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                const u = x - CX, v = y - CY, q = hypot(u, v), dots = BAYER[(y & 3) << 2 | x & 3] / 9, n = dust[(y & 255) << 8 | x];
                if (q > 74) { face[i] = clamp(floor(5 + (n >> 5) + dots - (q < 77 ? 4 : 0) + (q > 77 && q < 82 ? 9 : 0)), 0, 31); continue; }
                const hour = (atan2(v, u) / TAU * 12 + 12) % 1; let c = 20 - q * .11 - v * .05 + (n >> 6) + dots; if (q > 59 && q < 70 && abs(hour - .5) > .5 - 1.6 / q) c -= 12; else if (q > 66 && q < 70) c -= 4;
                face[i] = 128 + clamp(floor(c), 0, 31); crowd.forEach(([hx, hy, hr], k) => { const w = abs(x - hx); if (v < 66 && (hypot(w, y - hy) < hr || y > hy + hr - 1 && w < hr + 3 - max(0, hy + hr + 3 - y) * .8)) who[i] = k + 1; });
            }
            const wheels = WHEELS.map(([x0, y0, r, teeth, way]) => { const at = [], turns = [], inks = []; for (let y = max(0, floor(y0 - r - 1)); y < min(H, y0 + r + 1); y++) for (let x = max(0, floor(x0 - r - 1)); x < min(W, x0 + r + 1); x++) { const u = x - x0, v = y - y0, q = hypot(u, v); if (q > r) continue;
                at.push(y * W + x, q > r - 3.5 ? 1 : q > r * .3 && q < r * .74 ? 2 : 0); turns.push(atan2(v, u)); inks.push(q < 2.2 ? -99 : 13 - (u + v) / r * 5 + (q > r - 5 ? 3 : 0) - (q > r - 1.2 || abs(q - r * .76) < 1 ? 7 : 0) + (dust[(y & 255) << 8 | x] >> 6)); }
                return {at, turns, inks, teeth, way}; });
            const wheel = (ix, {at, turns, inks, teeth, way}, turn, lift) => { for (let k = 0; k < turns.length; k++) { const part = at[k * 2 + 1], a = turns[k] - turn * way; if (part === 1 ? cos(a * teeth) < 0 : part && abs(sin(a * 2.5)) > .3) continue; ix[at[k * 2]] = 64 + clamp(floor(inks[k] + lift), 0, 31); } };
            return {pal,
                open: (x, y, k) => hypot(x - CX, y - CY) < smooth(k) * 190, // in through the face
                paint(ix, t, p) {
                    const back = clamp(p.mood), gone = clamp(p.mood - 1), stop = p.down > .15, tick = stop ? 0 : floor(p.beat) + smooth((p.beat % 1) * 4), warm = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - p.p : 0, late = smooth(p.down * 1.3);
                    const dim = floor(late * 11), left = crowd.map(([hx]) => !gone || (floor(hx) * 7 & 15) >= gone * 17);
                    for (let i = 0; i < SIZE; i++) { const c = face[i]; ix[i] = c < 128 ? c : 32 + max(0, (who[i] && left[who[i] - 1] ? min(c - 128, 8) : c - 128) - dim); }
                    const minute = stop ? -TAU * 44 / 60 : (back ? 1 : -1) * tick * TAU / 60 + 1, hour = stop ? -TAU * 4.73 / 12 : minute / 12 + 2; // mirrored, like everything here
                    for (const [a, long, wide] of [[minute, 60, 1.6], [hour, 38, 2.6]]) for (let q = -12; q < long; q += .5) for (let j = -wide; j <= wide; j += .7) { const X = floor(CX + sin(a) * q + cos(a) * j), Y = floor(CY - cos(a) * q + sin(a) * j); ix[Y * W + X] = 65 + (j < 0 ? 2 : 0); }
                    WHEELS.forEach((w, n) => { const hot = warm && n < 4 && (n & 1) === (p.side > 0 ? 1 : 0) && w[1] === p.y; wheel(ix, wheels[n], hot && p.act === 'tell' ? .3 : tick * TAU / w[3] * .5, hot ? warm * 13 : -late * 3); });
                }};
        },
        /* The hall of the house next door. The paper on its walls shows your street, and there is always one more door. */
        neighbor({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), wear = noise(91, 6, 3), VY = 118;
            ramp(pal, 0, 32, ['#140c14', '#38222c', '#5c3840', '#7c5454'], .058); ramp(pal, 32, 32, ['#0a1216', '#1c3438', '#305458', '#487478'], .06); ramp(pal, 64, 32, ['#160a10', '#401824', '#642c34', '#844848'], .05); ramp(pal, 96, 16, ['#2c1c08', '#806020', '#d0a848'], .11); ramp(pal, 112, 16, ['#0c0810', '#8c7c6c', '#d8c8b0'], .1);
            return {pal,
                open: (x, y, k) => abs(x - 90) + max(0, VY - y) * .2 < smooth(k) * 124, // the front door is held open for you
                paint(ix, t, p) {
                    const far = .3 - .13 * clamp(p.mood / 2), shut = smooth(p.down * 1.1), here = p.act === 'tell' ? smooth(p.p * 1.4) : p.act ? 1 - smooth(p.p * 3 - 2) : 0, many = 2 + floor(p.mood + .5), blink = wave(t * .21) > .97 ? .2 : 1, look = clamp((p.ship - 90) / 60, -1, 1) * 1.6;
                    for (let y = 0, i = 0; y < H; y++) {
                        const v = y - VY, dv = v > 0 ? v / (H - VY) : -v / VY;
                        for (let x = 0; x < W; x++, i++) {
                            const u = x - 90, side = u < 0 ? -1 : 1, du = abs(u) / 90, d = max(du, dv, far), z = 1 / d, dots = BAYER[(y & 3) << 2 | x & 3] / 9, n = wear[(y & 255) << 8 | x] >> 6, dim = (z - 1) * 2.6;
                            if (d === far) { // the wall at the end, with the same front door, small
                                const a = abs(u) / far / 90, b = v / far / (v > 0 ? H - VY : VY), door = a < .34 && b > -.5, frame = a < .42 && b > -.62;
                                ix[i] = door ? 32 + clamp(floor(12 + n - shut * 5 - (abs(a - .24) < .03 ? 4 : 0) + dots), 0, 31) : frame ? 112 + clamp(floor(4 + dots), 0, 15) : clamp(floor(9 + n + dots - shut * 4), 0, 31); continue;
                            }
                            if (d === dv) {
                                const a = abs(u) / 90 / d; if (v < 0) { ix[i] = clamp(floor(11 - dim + n + dots - (a > .94 ? 5 : 0)), 0, 31); continue; } // ceiling
                                ix[i] = a < .55 ? 64 + clamp(floor(16 - dim + n + dots - (a > .5 ? 5 : a > .42 && a < .45 ? 4 : 0) - shut * 4), 0, 31) : clamp(floor(8 - dim + n + dots - (floor(z * 9) & 3 ? 0 : 1)), 0, 31); continue; // the long carpet
                            }
                            const h = v / d / (v > 0 ? H - VY : VY), row = z * 1.45 + (side < 0 ? 0 : .18) - 1.62, which = floor(row), w = row - which; // h: -1 the ceiling, 1 the floor; doors in even steps of depth
                            if (which >= 0 && which < many && w < .56 && h > -.42) { // a door, ajar at first; at the end all of them close
                                const edge = min(w, .56 - w), gap = .13 * (1 - shut) * (which & 1 ? 1 : .5), own = which === 0 && side === p.side, slot = abs(h - .24) < .04 + .04 * (own ? here : 0) && abs(w - .28) < .15;
                                if (h < -.36 || edge < .035) { ix[i] = 112 + clamp(floor(5 - dim + dots), 0, 15); continue; }
                                if (w < .035 + gap) { ix[i] = 96 + clamp(floor(5 + dots - dim), 0, 15); continue; }
                                if (slot) { const open = own ? here : 0, at = x - SLOTS[side < 0 ? 0 : 1], ex = abs(abs(at) - 4), lid = abs(y - p.y); ix[i] = open < .15 ? 96 + clamp(floor(6 - dim + dots), 0, 15) : ex < 2.8 && lid < 3.4 * blink * open ? abs(abs(at - look) - 4) < 1.3 && lid < 1.7 ? 112 : 126 : 32; continue; }
                                ix[i] = 32 + clamp(floor(17 - dim + n + dots - (edge < .07 || abs(h + .04) < .03 || abs(h - .5) < .03 ? 5 : 0) - (abs(w - .46) < .025 && abs(h - .36) < .04 ? 9 : 0)), 0, 31); continue;
                            }
                            /* The street on the wallpaper: one house, over and over. */
                            const q = z * 7, cu = q - floor(q) - .5, cv = h * 4.5 - floor(h * 4.5) - .5, roof = cv < 0 && abs(cu) < .12 + (cv + .4) * .85 && cv > -.4, wall = cv >= 0 && cv < .36 && abs(cu) < .33, pane = wall && abs(abs(cu) - .16) < .07 && cv > .06 && cv < .2;
                            ix[i] = h > .42 && h < .47 || h > .93 ? clamp(floor(18 - dim), 0, 31) : clamp(floor((h > .47 ? 8 : 11) - dim + n + dots + (h < .42 ? pane ? 6 : roof ? 4 : wall ? 2 : 0 : 0)), 0, 31);
                        }
                    }
                }};
        },
        /* The bell tower, from below: the walls go up, the ropes come down, and the moss has found the way. */
        verger({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), stone = noise(97, 8, 3), moss = noise(98, 5, 4), CY = 128;
            ramp(pal, 0, 32, ['#0a0c16', '#1c2234', '#323a50', '#50586c'], .05); ramp(pal, 32, 32, ['#0a120c', '#1a3018', '#2e4c22', '#4a6c30'], .056); ramp(pal, 64, 32, ['#140c08', '#3c2814', '#6c4c20', '#a07c38'], .07); ramp(pal, 96, 16, ['#100c10', '#4c3c30', '#84705c'], .07); ramp(pal, 112, 16, ['#301020', '#803858', '#c07890'], .08);
            const walls = new Uint8Array(SIZE), deep = new Float32Array(SIZE), KNOTS = []; for (let n = 0; n < 26; n++) { const a = n * 2.4, q = 48 + n * 4.6; KNOTS.push([90 + cos(a) * q * .8, CY + sin(a) * q]); }
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                const u = x - 90, v = y - CY, d = max(abs(u) / 90, abs(v) / 150), up = 1 / max(d, .16), level = up * 3.1, course = level - floor(level), along = (abs(u) / 90 > abs(v) / 150 ? v / 150 : u / 90) / d, joint = (along * 4 + (floor(level) & 1) * .5 + 9) % 1; deep[i] = d;
                walls[i] = clamp(floor(17 - up * 2 + (stone[(y & 255) << 8 | x] >> 5) - (course < .07 || joint < .04 ? 4 : 0) - (abs(abs(along) - 1) < .03 ? 4 : 0)), 0, 31);
            }
            return {pal,
                open: (x, y, k) => abs(x - 90) * 1.1 + max(0, y - CY) * .4 + max(0, CY - y) * .3 < smooth(k) * 170, // the nave stretches upward
                paint(ix, t, p) {
                    const pull = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 1.5) : 0, swing = p.act ? p.side * 6 * pull * (p.act === 'tell' ? 1 : wave(p.t * .8 + .25)) : 1.5 * wave(t * .09), grown = .62 + .3 * clamp(p.mood) + .5 * p.down, flower = clamp(p.mood - 1), bloom = smooth(p.down * 1.3), bx = 90 + swing;
                    for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        const m = moss[(y & 255) << 8 | x], dots = BAYER[(y & 3) << 2 | x & 3] / 9, green = m / 255 + deep[i] * .5 - 1.52 + grown;
                        ix[i] = green > 0 ? 32 + clamp(floor(6 + min(6, green * 40) + (m >> 4 & 3) + dots), 0, 31) : clamp(floor(walls[i] + dots), 0, 31);
                    }
                    if (bloom > 0) for (const [fx, fy] of KNOTS) for (let y = max(0, floor(fy - 7)); y < min(H, fy + 7); y++) for (let x = max(0, floor(fx - 7)); x < min(W, fx + 7); x++) { const u = x - fx, v = y - fy, q = hypot(u, v); if (q < bloom * (4.4 + 1.8 * cos(atan2(v, u) * 5))) ix[y * W + x] = 112 + clamp(floor(q < 1.6 ? 13 : 8 - q * .5), 0, 15); }
                    /* Four ropes, to the four who are not here any more. */
                    for (const [side, y1] of [[-1, 262], [1, 262], [-1, 30], [1, 30]]) { const drawn = p.act && side === p.side && y1 > 200 ? pull : 0, x1 = 90 + side * 84; for (let n = 0; n <= 150; n++) { const f = n / 150, sag = 9 * (1 - drawn) * sin(f * PI), x = floor(bx + side * 20 + (x1 - bx - side * 20) * f + side * -sag * .3), y = floor(CY + (y1 - CY) * f + sag); if (y >= 0 && y < H) for (let w = 0; w < 2; w++) ix[y * W + clamp(x + w, 0, W - 1)] = 96 + clamp(floor((n % 7 < 4 ? 8 : 5) + drawn * 4 - w * 3), 0, 15); } }
                    /* The bell: lip, hollow, clapper; later it has petals. */
                    for (let y = CY - 52; y < CY + 53; y++) for (let x = 36; x < 146; x++) {
                        const u = x - bx, v = y - CY, q = hypot(u, v), dots = BAYER[(y & 3) << 2 | x & 3] / 9; if (q > 52) continue; const wave5 = cos(atan2(v, u) * 7 + .2), leaf = 34 + flower * (9 + 5 * bloom) * max(0, .35 + wave5);
                        if (q > 34) { if (q < leaf) ix[y * W + x] = 112 + clamp(floor(8 - (q - 34) * .3 - (q > leaf - 1.3 ? 4 : 0) - (abs(wave5 - 1) < .02 ? 2 : 0) + dots), 0, 15); continue; }
                        const cx = u + swing * 1.4, cy = v - 1, knock = hypot(cx, cy), light = -(u + v) / 34;
                        ix[y * W + x] = 64 + clamp(floor(knock < 7 ? 17 - (cx + cy) * .7 - (knock > 5.8 ? 7 : 0) : q > 28 ? 16 + light * 4 - (q > 33 || q < 29 ? 7 : 0) + dots : 2 + (q / 28) ** 2 * 8 - light * 2 - (abs(q - 21) < .6 || abs(q - 14) < .6 ? 2 : 0) + dots), 0, 31);
                    }
                }};
        },
        /* Between the coats. The rail goes on, and so do they. Only the lamp of the stage shows any color. */
        coats({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), weave = noise(101, 7, 3), LINES = [[62, 250, 0], [47, 222, 1], [35, 200, 2], [25, 184, 0], [17, 174, 1]], inner = new Float32Array(10); // two of each: left, right
            ramp(pal, 0, 32, ['#0a080c', '#38201c', '#643c2c', '#8c6044'], .056); ramp(pal, 32, 32, ['#080a0c', '#24301c', '#404c28', '#646c40'], .056); ramp(pal, 64, 32, ['#080810', '#241c38', '#403458', '#605080'], .05); ramp(pal, 96, 16, ['#0c0810', '#48182c', '#74303c'], .05); ramp(pal, 112, 16, ['#08060c', '#806024', '#d8b058'], .11); ramp(pal, 128, 32, ['#040408', '#0c0c18', '#16162a', '#22223c'], .018);
            return {pal,
                open: (x, y, k) => abs(x - 90) > (1 - smooth(k)) * 92 + 3 * (y % 30 < 15 ? 1 : -1) * (1 - k), // they close behind you
                paint(ix, t, p) {
                    const near = 1 - .2 * clamp(p.mood) - .8 * smooth(p.down * 1.1), who = clamp(p.mood) - clamp(p.mood - 1), door = clamp(p.mood - 1), fill = p.act === 'tell' ? smooth(p.p) : p.act ? 1 - smooth(p.p * 2 - 1) : 0, {lamp} = p, lx = lamp ? sin(lamp.a) : 0, ly = lamp ? cos(lamp.a) : 1, wide = lamp ? cos(lamp.wide) : 0;
                    for (let y = 0, i = 0; y < H; y++) {
                        for (let k = 0; k < 10; k++) { const n = k >> 1, [edge, hem] = LINES[n], side = k & 1 ? 1 : -1; inner[k] = y > hem || y < 22 + n * 7 ? 999 : edge * near + 1.6 * wave(t * .06 + n * .21 + side * .1) + 2.4 * sin(y * .045 + k + side) + max(0, 38 + n * 7 - y) * .7; }
                        const arm = (y - 62) / 92, elbow = 9 * sin(clamp(arm) * PI) - 12 * arm, half = arm > .9 ? 6.4 : 7.6 - 2.4 * arm;
                        for (let x = 0; x < W; x++, i++) {
                            const u = x - 90, side = u < 0 ? -1 : 1, dots = BAYER[(y & 3) << 2 | x & 3] / 9, n = weave[(y & 255) << 8 | x] >> 5; let c = -1, tone = 0;
                            for (let k = 0; k < 5; k++) { // from the nearest pair of coats to the farthest
                                const e = abs(u) - inner[k * 2 + (side > 0 ? 1 : 0)]; if (e < 0) continue; const [, hem, cloth] = LINES[k];
                                tone = (cloth + (side > 0 ? 1 : 0)) % 3 * 32; c = 15 - k * 2 + n - (e < 1.4 ? 7 : e < 7 ? 0 : 3 + 2.4 * sin(e * .34 + y * .012)) - (hem - y < 2 ? 5 : 0); if (e > 1.4 && e < 6) { tone = 96; c = 7 - k + (n >> 1); } // the lining shows along the edge
                                break;
                            }
                            if (c < 0) { // the way on: floor boards, dark, somebody, a door
                                tone = 64; c = y > 168 ? 3 + (y - 168) * .07 + (n >> 1) - (abs(u / (y - 150) * 9 % 1) < .08 ? 2 : 0) : 2 + (n >> 1);
                                if (door > 0 && abs(u) < 11 && y > 128 && y < 171) { c = 6 * door + (n >> 2) - (abs(u) > 9.5 || y < 130 ? 3 : 0); tone = 0; if (y > 168) { tone = 112; c = 13 * door; } } else if (door > 0 && y > 170 && y < 196 && abs(u) < 11 + (y - 170) * .5) { tone = 112; c = (7 - (y - 170) * .24) * door; }
                                if (who > .05 && (hypot(u, (y - 139) * .9) < 5 || abs(u) < 9 - max(0, 152 - y) * .7 && y > 145 && y < 184 || abs(u) < 9 && abs(y - 135) < 1)) { tone = 128; c = 1; }
                            }
                            if (fill > .02 && arm > 0 && arm < 1) { // the sleeve is empty until there is an arm in it
                                const m = u - p.side * (66 + elbow * fill), e = abs(m) - half * (.35 + .65 * fill); if (e < 1) { tone = arm > .9 ? 96 : p.side > 0 ? 64 : 32; c = e > 0 ? 1 : arm > .975 ? 0 : (arm > .9 ? 9 : 20) - m * p.side * .7 + n * .5 - (abs(arm - .9) < .012 ? 6 : 0) - (abs(arm - .5) < .012 || abs(arm - .56) < .01 ? 4 : 0); }
                            }
                            if (y > 25 && y < 31) { tone = 112; c = 5 - abs(y - 27) * 1.4 + (x % 13 < 2 ? 2 : 0); }
                            const vx = x - (lamp ? lamp.x : 90), vy = y - (lamp ? lamp.y : 0), q = hypot(vx, vy), light = q < 12 ? 1 : (vx * lx + vy * ly) / q - wide;
                            ix[i] = light > dots * .012 ? tone + clamp(floor(c + dots), 0, tone > 95 && tone < 128 ? 15 : 31) : 128 + clamp(floor((tone === 112 && y > 160 ? 10 : 0) + c * .8 + dots), 0, 31);
                        }
                    }
                }};
        },
        /* The back of the mirror. The silver comes off, and through the holes you can see who is on the other side. */
        b12({ramp, wave, noise, BAYER}) {
            const pal = new Uint32Array(256), film = noise(111, 6, 4), grain = noise(112, 4, 3), SHIP = '....#....|....#....|...###...|...###...|..#####..|#.#####.#|#.#####.#|#########|##.###.##|#..###..#'.split('|');
            ramp(pal, 0, 32, ['#14161c', '#343a44', '#565e68', '#7c848c'], .062); ramp(pal, 32, 16, ['#1c0e08', '#54301c', '#8c5834'], .06); ramp(pal, 48, 32, ['#0c0818', '#1c1440', '#30245c', '#4c3c7c'], .032); ramp(pal, 80, 16, ['#1c1408', '#6c5420', '#b09444'], .075); ramp(pal, 96, 32, ['#100a08', '#30201a', '#50382c', '#6c5040'], .045);
            const high = new Uint8Array(SIZE), room = new Uint8Array(SIZE);
            for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                const u = abs(x - 89.5); high[i] = film[(y & 255) << 8 | floor(u) + 20]; // both halves the same
                const n = grain[(y & 255) << 8 | x] >> 6, pane = max(abs(u - 52) - 19, abs(y - 92) - 34); let c = 48 + clamp(floor(12 + n - abs(y - 120) * .03), 0, 31);
                if (pane < 0) c = abs(u - 52) < 1 || abs(y - 92) < 1 ? 50 : 80 + clamp(floor(9 - (y - 60) * .08), 0, 15); else if (pane < 3) c = 52; else if (y > 196) c = 48 + clamp(floor(18 + n - (y - 196) * .1 - ((x + y) % 24 < 1 || (x - y + 480) % 24 < 1 ? 4 : 0)), 0, 31);
                room[i] = c;
            }
            return {pal,
                open: (x, y, k) => abs(y - 135) < smooth(k) * 150 * (1 + (x - 90) / 300 * (1 - k)) + (k >= 1 ? 40 : 0), // the glass turns on its hinge
                paint(ix, t, p) {
                    const gone = 76 + 34 * clamp(p.mood) + 26 * clamp(p.mood - 1), empty = p.mood > 1.4, wide = max(.02, cos(smooth(p.down * 1.1) * PI / 2)), here = p.act === 'tell' ? smooth(p.p) : p.act ? 1 : 0, fell = p.act === 'on' ? smooth(p.p * 1.6) : 0, breath = 2.5 * wave(t * .07), sx = floor(180 - p.ship);
                    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
                        const u0 = x - 89.5, dots = BAYER[(y & 3) << 2 | x & 3] / 9; if (abs(u0) > 90 * wide) { ix[i] = 48 + clamp(floor(3 + (grain[(y & 255) << 8 | x] >> 6) - (abs(u0) - 90 * wide < 2 ? 3 : 0) + dots), 0, 31); continue; }
                        const at = y * W + clamp(floor(89.5 + u0 / wide), 0, W - 1), u = abs(u0 / wide), q = hypot((u - 48) / 1.2, y - p.y), flake = here && q < 15 + (grain[(y & 255) << 8 | floor(u)] >> 5), h = high[at] - (flake ? 90 * fell : 0), rim = h - gone - breath, frame = min(90 - u, y, H - 1 - y);
                        if (frame < 7) { ix[i] = 96 + clamp(floor(13 + (grain[(y & 255) << 8 | x] >> 6) - (frame < 1 || frame > 5.5 ? 5 : 0) + dots), 0, 31); continue; }
                        if (rim < 0) { // through it: a room like this one, and you, or not
                            const a = x - sx + 9 >> 1, b = y - 212 >> 1; ix[i] = !empty && wide > .9 && SHIP[b]?.[a] === '#' ? 26 : wide > .9 && rim > -5 ? 48 : room[at]; continue;
                        }
                        const lift = flake && !fell ? here * 5 : 0; if (rim < 7) { ix[i] = 32 + clamp(floor(9 - rim * .7 + dots + lift), 0, 15); continue; } // copper under the silver
                        ix[i] = clamp(floor(9 + (h >> 4 & 7) * .9 + (grain[(y & 255) << 8 | x] >> 6) + lift - (flake && here > .3 && abs(q - 16) < 2 ? 6 : 0) - (abs(x - 89.5) < 1 ? 6 : 0) + dots), 0, 31);
                    }
                }};
        }
    };

    const kindOf = (a, b) => (a * 73 + b * 151 + (a * b * 37)) % 256; // the same few canes every time
    Object.assign(ART, floors.ART, hand.ART); // those that run away into depth, and those painted as one picture
    const made = {}; let ix = null, image = null, own = null;
    const jobs = {}, whole = job => { let r = job.next(); while (!r.done) r = job.next(); return r.value; }; // a picture painted by hand stops for breath: see ahead()
    const start = id => jobs[id] ||= ART[id] ? ART[id](toolsOf()) : (rooms ||= Object.assign({}, ...small.map(more => more.rooms(toolsOf()))))[id]();
    const art = id => { if (!made[id]) { const job = start(id); made[id] = typeof job.next === 'function' ? whole(job) : job; delete jobs[id]; } return made[id]; };
    /* Paints the place of a boss who is still to come, for at most ms milliseconds a call. Whoever forgets it loses nothing: what is missing is painted when it opens. */
    function ahead(id, ms = 2) {
        if (made[id] || !hand.ART[id]) return true; const job = start(id), end = performance.now() + ms;
        do { const r = job.next(); if (r.done) { made[id] = r.value; delete jobs[id]; return true; } } while (performance.now() < end); return false;
    }
    /* Fills `pixels` with the place; what it has not reached yet stays clear. */
    function paint(pixels, p, time, calm) {
        const a = art(p.id); if (!ix) ix = new Uint8Array(SIZE); a.paint(ix, calm ? 7 : time, p, calm, mode7Of().motion(p, time, calm));
        if (p.k >= 1) for (let i = 0; i < SIZE; i++) pixels[i] = a.pal[ix[i]];
        else for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) pixels[i] = a.open(x, y, p.k) ? a.pal[ix[i]] : 0;
    }
    function draw(ctx, p, time, calm, makeCanvas) {
        if (!own) { own = makeCanvas(W, H); const to = own.getContext('2d'); image = to.createImageData(W, H); image.view = new Uint32Array(image.data.buffer); image.to = to; }
        paint(image.view, p, time, calm); image.to.putImageData(image, 0, 0); ctx.drawImage(own, 0, 0);
    }
    return {PLACES, create, paint, draw, ahead};
});

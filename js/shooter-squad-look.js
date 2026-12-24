/*
 * The player's fleet, cut and placed: the ship in the form its power-up gives it, and the fighters at its side with their covers.
 * The drawings are in shooter-hull-art.js and shooter-fleet-art.js. What happens to every ship alike is done here, in whole pixels:
 * leaning, coming into being, fading, changing form. A pose is cut once and kept.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-fleet-art.js'), require('./shooter-hull-art.js'), require('./shooter-powers.js'), require('./shooter-squad.js')); else root.ShooterSquadLook = make(root.ShooterFleetArt, root.ShooterHullArt, root.ShooterPowers, root.ShooterSquad);
})(typeof self !== 'undefined' ? self : this, function (Fleet, Hull, Powers, Squad) {
    'use strict';

    const {R, SIZE, SHIPS, CREW} = Fleet, {CORE, PLAIN, FORMS, ENGINES} = Hull, {round, floor, abs, cos, sin, min, max} = Math;
    const DARK = '#07040f', OURS = '#5ff2ff', FUSED = '#ffd93d', OWN = 'own', CHANGE = .3, BIRTH = .5, LOOSENS = 2.4, PASSING = .35;
    const GLASS = {W: '#ffffff', L: '#dfe9ff', S: '#9db4e8', D: '#4a5a9a', K: DARK, A: '#ff5fa2', C: '#5ff2ff', O: '#ff9a3d', Y: '#ffe066', G: '#7dffb0', V: '#b48cff'}, STOLEN = {...GLASS, L: '#ffc2d6', S: '#e0608f', D: '#7a2456', C: '#ffe066', V: '#ff9a3d', A: '#b48cff'};
    const at = (cells, w, x, y) => x >= 0 && y >= 0 && x < w && y < cells.length / w ? cells[y * w + x] : '';
    /* One line all the way round. */
    const lined = (cells, w, colour) => cells.map((c, i) => { const x = i % w, y = i / w | 0; return c || (at(cells, w, x - 1, y) || at(cells, w, x + 1, y) || at(cells, w, x, y - 1) || at(cells, w, x, y + 1) ? colour : ''); });
    /* A turn on the long axis: the wing that goes down loses a column, and the other one shows more of itself. */
    const leaned = (cells, w, middle, way) => cells.map((_, i) => {
        const y = i / w | 0, d = (i % w - middle) * way, far = floor(abs(d)); if (far < 3) return cells[i];
        const from = d > 0 ? d + (far > 4 ? 1 : 0) : d, drop = (d > 0 ? 1 : -1) * (far > 8 ? 3 : far > 5 ? 2 : 1); return at(cells, w, middle + from * way, y - drop);
    });
    /* A quarter turn, for what tumbles. */
    const turned = (cells, w, n) => { let c = cells; for (let k = 0; k < n; k++) { const from = c; c = from.map((_, i) => from[(w - 1 - i % w) * w + (i / w | 0)]); } return c; };
    const HOLES = [0, .25, .5, .75], ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const sparse = (cells, w, k) => k ? cells.map((c, i) => ORDER[(i % w & 3) + ((i / w | 0) & 3) * 4] / 16 < HOLES[k] ? '' : c) : cells;

    /* A fighter in one pose: {f, fire, work, rest, sand, lean, birth, turn, fade}. */
    function fighter(id, pose = {}) {
        const art = SHIPS[id] || CREW[id], b = Fleet.board(); art.draw(b, {f: 0, ...pose, sand: pose.sand === undefined ? .5 : pose.sand / 6});
        let cells = b.cells, dim = pose.turn !== undefined;
        if (pose.birth === 0) cells = cells.map((c, i) => { const x = i % SIZE - R, y = (i / SIZE | 0) - R; return 'Ccn'.includes(c) && c || (abs(x) + abs(y) === 8 && (!x || !y || abs(x) === 4) ? 'W' : ''); });
        const ink = {...art.ink, ...(dim && {C: '#4a7a94', c: '#2c5670', n: '#1c3a50', Y: '', O: ''}), ...(pose.rest && {C: '#c8fbff', c: '#3a94b0', n: '#1f5a7c'})};
        cells = cells.map(c => c ? ink[c] : '');
        if (pose.birth === 1) cells = sparse(cells.map(c => c && '#fff2c0'), SIZE, 2);
        if (pose.lean) cells = leaned(cells, SIZE, R, pose.lean);
        cells = lined(cells, SIZE, pose.birth === 2 ? FUSED : CREW[id] ? OURS : DARK);
        return sparse(pose.turn ? turned(cells, SIZE, pose.turn) : cells, SIZE, pose.fade);
    }
    /* The player's ship in the form of a power-up or mixture; its middle is between two columns. {thrust, fire, lean, loose, fade, hue}. */
    const WIDE = 32, TALL = 32, TOP = 8;
    /* With a fighter beside it the ship folds its wings: every second column goes, never the outermost. */
    const folded = rows => rows.map(row => { const out = [...row]; let from = 0; while (row.length - from > 5 && rows.every(r => r[from] === '.')) from++; return out.filter((_, i) => i >= from && (row.length <= 5 || i === from || (i - from) % 2 === 0 || row.length - i <= 1)).join(''); });
    function hull(id, pose = {}) {
        const [top, wings, engine] = FORMS[id] || PLAIN, inks = (Powers.MIXTURES[id] || Powers.POWERS[id])?.inks || ['#ffffff', OURS, '#2f6fd0'];
        let cells = new Array(WIDE * TALL).fill('');
        const ink = c => c > '0' && c < '4' ? inks[c - 1] : c === 'g' ? pose.fire ? '#ffffff' : inks[1] : (pose.stolen ? STOLEN : GLASS)[c];
        const lay = (rows, y0, off) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; const k = row.length - i + off, y = y0 + j; if (y < 0 || y >= TALL || k > 16) return; cells[y * WIDE + 16 - k] = cells[y * WIDE + 15 + k] = ink(c); }));
        lay(pose.tucked ? folded(wings.split('|')) : wings.split('|'), TOP + top, 3 + (pose.loose ? 1 : 0)); lay(CORE, TOP, 0);
        if (!pose.stolen || pose.thrust !== undefined) lay(ENGINES[engine][pose.thrust ?? 1].split('|'), TOP + 13, 0);
        if (pose.fire) { cells[(TOP - 1) * WIDE + 15] = cells[(TOP - 1) * WIDE + 16] = '#fff2a0'; }
        if (pose.hue) cells = cells.map(c => { if (!c) return c; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), light = (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255; return light > .8 ? '#ffffff' : light > .42 ? pose.hue : light > .06 ? shade(pose.hue, .5) : c; });
        if (pose.lean) cells = leaned(cells, WIDE, 15.5, pose.lean);
        return sparse(lined(cells, WIDE, DARK), WIDE, pose.fade);
    }
    const shade = (hex, k) => '#' + [1, 3, 5].map(i => round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

    /* The covers, each like the ship it belongs to: whole, and what is left while it comes back. */
    const COVERS = {
        book: ['5555555555555|6777777777776|6666666666666', '6|7|6'], 'star+book': ['..111111111..|1122222222211|33.........33', '1|2|3'], 'crab+book': ['5.5.5.5.5.5.5|6666666666666|W.W.W.W.W.W.W', '5|6|W'],
        'book+moth': ['......1......|..111122222..|1112222333333', '.|1|3'], 'book+bell': ['1111111111111|2.2.2.2.2.2.2|3.3...3...3.3', '1|2|3'], 'book+ring': ['1111115111111|2222256522222|3333336333333', '1|2|3'], 'book+book': ['5111111111115|6222266622226|7333333333337', '5|6|7']
    };
    /* The orb: every pixel that its circle touches is bright, so that what is seen is what can be hit: a ball with darker corners, lit from the top left. Then a dark ring and one pixel of
       light. The rest of the light (LIGHT) lies under the ships, so that no hull is dyed. Nothing else in the game has this green. */
    const ORB = [], RIM = [], LIGHT = [], GREEN = '#00ff66', SHADE = '#007a3c', FAR = 17;
    for (let y = -FAR; y < FAR; y++) for (let x = -FAR; x < FAR; x++) {
        const far = Math.hypot(x < 0 ? x + 1 : x, y < 0 ? y + 1 : y), out = Math.hypot(x + .5, y + .5);
        if (far < Squad.ORB) ORB.push([x, y, x === -1 && y === -1 ? '#ffffff' : out > 2 ? SHADE : GREEN]); else if (out < Squad.ORB + 1.2) ORB.push([x, y, DARK]); else if (out < Squad.ORB + 2.2) RIM.push([x, y, .6]);
        if (out < FAR - .5) LIGHT.push([x, y, .62 * (1 - out / FAR)]);
    }
    function create(makeCanvas) {
        const kept = new Map();
        function cut(key, w, cells) {
            const c = makeCanvas(w, cells.length / w), ctx = c.getContext('2d');
            cells.forEach((colour, i) => { if (colour) { ctx.fillStyle = colour; ctx.fillRect(i % w, i / w | 0, 1, 1); } });
            kept.set(key, c); return c;
        }
        // Every pose has a number, so that no text is made while the game runs.
        const numbers = new Map(), numberOf = id => { let n = numbers.get(id); if (n === undefined) numbers.set(id, n = numbers.size); return n; };
        function side(id, f, fire, work, rest, sand, lean, birth, turn, fade) {
            const key = ((((((((numberOf(id) * 4 + f) * 2 + fire) * 2 + work) * 2 + rest) * 7 + sand) * 3 + lean + 1) * 4 + birth) * 5 + turn) * 4 + fade;
            return kept.get(key) || cut(key, SIZE, fighter(id, {f, fire: !!fire, work: !!work, rest: !!rest, sand, lean, ...(birth < 3 && {birth}), ...(turn < 4 && {turn}), fade}));
        }
        function own(id, thrust, fire, lean, loose, fade, hue, tucked = 0) {
            const key = -1 - (((((((numberOf(id) * 3 + thrust) * 2 + fire) * 3 + lean + 1) * 2 + loose) * 2 + tucked) * 4 + fade) * 40 + (hue ? 1 + numberOf(hue) % 39 : 0));
            return kept.get(key) || cut(key, WIDE, hull(id, {thrust, fire: !!fire, lean, loose, fade, hue, tucked}));
        }
        const dots = (ctx, x, y, r, n, turn, colour) => { ctx.fillStyle = colour; for (let k = 0; k < n; k++) ctx.fillRect(round(x + cos(k / n * 6.2832 + turn) * r), round(y + sin(k / n * 6.2832 + turn) * r), 1, 1); };
        const lights = [], orbs = [];
        /* `light` pixels in green, the brighter the higher the level, then `solid` ones. */
        function shining(level, light, solid) {
            const c = makeCanvas(FAR * 2, FAR * 2), ctx = c.getContext('2d');
            ctx.fillStyle = GREEN; for (const [x, y, a] of light) { ctx.globalAlpha = a * (.55 + level * .15); ctx.fillRect(x + FAR, y + FAR, 1, 1); }
            ctx.globalAlpha = 1; for (const [x, y, ink] of solid) { ctx.fillStyle = ink; ctx.fillRect(x + FAR, y + FAR, 1, 1); }
            return c;
        }
        const pulse = (time, calm) => calm ? 2 : round(1.5 + 1.5 * sin(time * 3)); // two seconds from bright to bright
        const covers = new Map();
        function cover(id, whole) {
            const key = whole ? id : `${id}-`; let c = covers.get(key); if (c) return c;
            const rows = (COVERS[id] || COVERS.book)[whole ? 0 : 1].split('|'), inks = (SHIPS[id] || CREW[id]).ink, w = 15, cells = new Array(w * 5).fill('');
            rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; cells[(y + 1) * w + 1 + x] = inks[ch]; if (!whole) cells[(y + 1) * w + 13 - x] = inks[ch]; }));
            c = makeCanvas(w, 5); const ctx = c.getContext('2d'); lined(cells, w, DARK).forEach((colour, i) => { if (colour) { ctx.fillStyle = colour; ctx.fillRect(i % w, i / w | 0, 1, 1); } }); covers.set(key, c); return c;
        }
        let form = '', was = '', changed = -9;
        return {
            picture: (id, frame = 0) => id === OWN ? own('', 1, 0, 0, 0, 0, '') : side(id, frame, 0, 0, 0, 3, 0, 3, 4, 0),
            plain: own, hull, fighter,
            /* The player's ship now. */
            lead(g, time, calm, hue) {
                const s = g.ship, id = g.out ? '' : g.power.id;
                if (id !== form) { was = form; form = id; changed = time; }
                const part = calm ? 1 : max(0, time - changed) / CHANGE, going = part < .5, ends = id && g.power.t < LOOSENS;
                const veil = part < 1 ? going ? 1 + (part > .25 ? 1 : 0) : part < .75 ? 2 : 1 : s.safe > 0 || s.taken > 0 ? 1 : ends && !calm ? g.power.t < .8 ? 2 : floor(g.power.t * 3) & 1 : 0;
                const push = s.climb > .3 ? 2 : s.climb < -.3 ? 0 : 1;
                return own(going ? was : id, push, g.time - g.firedAt < .07 ? 1 : 0, s.tilt < -.4 ? -1 : s.tilt > .4 ? 1 : 0, ends || part < 1 ? 1 : 0, veil, hue, s.ships > 1 ? 1 : 0);
            },
            /* The fighter at place i of g.wings. */
            beside(g, i, time, calm) {
                const s = g.ship, id = g.wings[i], act = g.time - g.acts[i], age = g.time - g.bornAt, f = calm ? 0 : floor(time * 8 + i * 2) & 3;
                let rest = 0; for (const o of g.plates) if (o.on && o.wing === i) { rest = 1; if (o.rest <= 0) { rest = 0; break; } }
                const birth = i === 0 && age < BIRTH ? floor(age / BIRTH * 3) : 3, sand = g.power.t > 0 ? min(6, Math.ceil(g.power.t / g.power.full * 6)) : 0;
                return side(id, f, g.time - g.firedAt < .09 ? 1 : 0, act < .28 ? 1 : 0, rest, id === 'bell+ring' ? sand : 3, s.tilt < -.4 ? -1 : s.tilt > .4 ? 1 : 0, birth, 4, g.time - g.passed[i] < PASSING ? 2 : 0); // it shimmers while something goes through it
            },
            /* First the light, then all the ships, and the orb after everything else. */
            light(ctx, x, y, time, calm) { const k = pulse(time, calm); ctx.drawImage(lights[k] ||= shining(k, LIGHT, []), round(x) - FAR, round(y) - FAR); },
            orb(ctx, x, y, time, calm) { const k = pulse(time, calm); ctx.drawImage(orbs[k] ||= shining(k, RIM, ORB), round(x) - FAR, round(y) - FAR); },
            /* How far a fighter's picture stands outside its place in the row, which is narrower than its wings. */
            aside: id => SHIPS[id] ? 5 : 2,
            covers(ctx, g) {
                if (g.ship.dead > 0) return;
                for (const o of g.plates) if (o.on) { const id = g.wings[o.wing]; if (id && id !== OWN) ctx.drawImage(cover(id, o.rest <= 0), round(o.x) - 7, round(o.y) - 2); }
            },
            /* A fighter on its way to the ship, or waiting for a place. The ring closes as its time runs out. */
            strays(ctx, g, time, calm) {
                for (const s of g.strays) if (s.on) {
                    const c = s.kind === OWN ? own('', 1, 0, 0, 0, 0, '') : side(s.kind, calm ? 0 : floor(time * 8) & 3, 0, 0, 0, 3, 0, 3, 4, 0);
                    ctx.drawImage(c, round(s.x - c.width / 2), round(s.y - c.height / 2));
                    if (s.waits) dots(ctx, s.x, s.y, 13 + 9 * (1 - min(1, s.t / 9)), 16, calm ? 0 : time * 1.5, FUSED);
                }
            },
            /* Above a captor: what it holds, on a line. */
            held(ctx, e, time, calm) {
                const y = round(e.y) - 17, x = round(e.x + (calm ? 0 : 1.5 * sin(time * 3 + e.n))), c = side(e.cargo, calm ? 0 : floor(time * 4) & 3, 0, 0, 0, 3, 0, 3, 4, 0);
                ctx.fillStyle = OURS; for (let k = 0; k < 4; k++) ctx.fillRect(x, y + 6 + k * 2, 1, 1);
                ctx.drawImage(c, x - (c.width >> 1), y - (c.height >> 1)); dots(ctx, x, y, 12, 12, calm ? 0 : time, '#ffffff');
            }
        };
    }
    return {create, fighter, hull, ORB, RIM, LIGHT, GREEN, WIDE, TALL};
});

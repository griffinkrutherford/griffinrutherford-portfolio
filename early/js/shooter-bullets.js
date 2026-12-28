/*
 * What the shots of the bosses look like. A shape says how a shot behaves, the same in the whole game, so MEANS has the only ones there are:
 *   own   what only one boss can do (shooter-boss-own.js); its picture is drawn by lookOf(kind), set with own()
 *   round straight on   long straight and fast   crescent flies a curve   ring opens outward   star changes its speed   plate flutters   big slow, or splits
 * shape(name, means, rows): a picture in letters, pointing right: # the light core, + its color, - its shade, a space nothing. The dark rim is added.
 * big: [shape, color], for shots with a larger ball; whatever the attack, they are drawn as large as they hit.
 *   Instead of rows also {size, frames, ink(x, y, frame) -> 0 nothing, 1 shade, 2 color, 3 core, 4 a dark line}; x and y count from the middle, x is ahead.
 *   fine: true asks ink at 16 points of every pixel, also between whole numbers; so a shape keeps its form in all 16 directions.
 * family(boss, {colors, attacks: {id: [shape, color, color]}, place: [shape, color]}): what a boss throws. A color is a number in colors; two of them make a run from one to the other.
 *   signs: true, where a shot is plus or minus (b.hue): each name has two shapes, name+ and name-, and the color is that of the sign.
 * The core notes in b.from which attack a shot is from ('place' for what the place throws, 'pattern' for what comes between the attacks). Long ones have b.long, half the length of the line that hits.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBullets = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, max, min, round, floor, ceil, hypot, atan2, PI} = Math, TAU = PI * 2, STEPS = 16, RUN = 12, RIM = '#0a0514', OPENS = 46;
    const MEANS = {round: false, long: true, crescent: true, ring: false, star: true, plate: true, big: false, own: false}; // does it turn with its flight?
    const shapes = new Map(), families = new Map();

    function shape(name, means, look) {
        if (!(means in MEANS)) throw new Error(`${name}: no shape means ${means}`); if (shapes.has(name)) throw new Error(`${name} is there already`);
        if (Array.isArray(look)) { const rows = look, w = max(...rows.map(r => r.length)), h = rows.length; look = {size: ceil(hypot(w, h)) | 1, ink: (x, y) => ' -+#'.indexOf(rows[floor(y + h / 2)]?.[floor(x + w / 2)] ?? ' ')}; }
        shapes.set(name, {means, frames: 1, turns: MEANS[means], ...look, made: new Map(), cuts: []}); return name;
    }
    /* The patterns between the attacks (shooter-long.js) are slow and many: hundreds of shots of full size would flicker. So they get the boss's shape small. */
    const little = (name, {means, size, ink}) => { const k = size / 6; shape(name, means, {size: 7, fine: true, ink: (x, y) => hypot(x, y) < 1.2 ? 3 : hypot(x, y) < 1.9 ? 2 : min(2, ink(x * k, y * k, 0))}); };
    function family(boss, {colors, attacks, place = null, big = null, signs = false}) {
        for (const [id, [name, ...inks]] of [...Object.entries(attacks), ...(place ? [['place', place]] : []), ...(big ? [['big', big]] : [])]) if (!shapes.has(signs ? `${name}+` : name) || !inks.length || inks.some(i => !colors[i])) throw new Error(`${boss}, ${id}: ${name} ${inks}`);
        const [from, ink] = place || Object.values(attacks)[0], small = `${boss} small`; for (const sign of signs ? ['+', '-'] : ['']) little(small + sign, shapes.get(from + sign));
        families.set(boss, {colors, attacks, place, big, signs, pattern: [small, (ink + 1) % colors.length]});
    }
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), hex = c => `#${c.map(v => round(v).toString(16).padStart(2, '0')).join('')}`, mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
    const runs = new Map();
    /* A color of a run through a list of them; k from 0 to 1, in a dozen steps. */
    function tint(list, k) { const key = list.join(); let run = runs.get(key); if (!run) runs.set(key, run = Array.from({length: RUN + 1}, (_, i) => { const at = i / RUN * (list.length - 1), n = min(list.length - 1, floor(at)); return n + 1 < list.length ? mix(list[n], list[n + 1], at - n) : list[n]; })); return run[max(0, min(RUN, round(k * RUN)))]; }

    /* Which ink each pixel of a turned shape has. Kept, because all colors share it. */
    function cut(s, turn, frame) {
        const side = s.size + 4 | 1, m = (side - 1) / 2, c = cos(turn / STEPS * TAU), q = sin(turn / STEPS * TAU), map = new Uint8Array(side * side), at = (x, y) => max(0, s.ink(x * c + y * q, y * c - x * q, frame));
        for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
            if (!s.fine) { map[y * side + x] = at(x - m, y - m); continue; }
            const votes = [0, 0, 0, 0, 0]; for (let j = 0; j < 16; j++) votes[at(x - m + (j & 3) / 4 - .375, y - m + (j >> 2) / 4 - .375)]++;
            if (votes[0] < 9) { votes[0] = 0; votes[4] *= 1.5; map[y * side + x] = votes.indexOf(max(...votes)); }
        }
        return {side, map};
    }
    /* One picture of a shape: turned first, then rimmed, so that the rim is whole in every direction. */
    function picture(s, color, turn, frame) {
        const {side, map} = s.cuts[frame * STEPS + turn] ||= cut(s, turn, frame), canvas = document.createElement('canvas'); canvas.width = canvas.height = side; const ctx = canvas.getContext('2d');
        const at = (x, y) => x < 0 || y < 0 || x >= side || y >= side ? 0 : map[y * side + x], inks = [RIM, mix(color, '#180828', .42), color, mix(color, '#ffffff', s.core || .8), mix(color, RIM, .72)];
        for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const v = at(x, y); if (!v && (s.bare || !at(x - 1, y) && !at(x + 1, y) && !at(x, y - 1) && !at(x, y + 1))) continue; ctx.fillStyle = inks[v]; ctx.fillRect(x, y, 1, 1); }
        return canvas;
    }
    function draw(ctx, name, color, x, y, angle = 0, frame = 0) {
        const s = shapes.get(name), turn = s.turns ? (round(angle / TAU * STEPS) % STEPS + STEPS) % STEPS : 0; frame = s.frames > 1 ? (floor(frame) % s.frames + s.frames) % s.frames : 0;
        let set = s.made.get(color); if (!set) s.made.set(color, set = []); const art = set[frame * STEPS + turn] ||= picture(s, color, turn, frame); ctx.drawImage(art, round(x) - (art.width >> 1), round(y) - (art.height >> 1));
    }
    /* How a shot of a boss is dressed, or nothing if that boss has no family. */
    function dress(boss, from) { const f = families.get(boss); return f ? f.attacks[from] || (from === 'place' || from === 'pattern') && f[from] || null : null; }
    /* Shots that move in a way of their own bring their own drawing: draws(ctx, b, color). */
    const looks = new Map(), own = (kind, draws) => looks.set(kind, draws);
    const signed = b => b.kind === 'pos' || b.kind === 'neg' || looks.has(b.kind);
    /* The one color of a shot with a shape from elsewhere (shooter-attacks-look.js). */
    const color = (boss, from) => { const d = dress(boss, from); return d && !families.get(boss).signs ? families.get(boss).colors[d[1]] : null; };
    /* Where a boss fires, dozens of shots a second cross the same few pixels, and that flickers. So a shot leaves from behind the boss as a bud,
     * just as large as it hits, and opens on the way. What the place throws is announced and does not pile up. bud() is called before the boss is drawn, shot() after it. */
    const BUDS = [1, 2].map(r => shape(`bud${r}`, 'round', {size: r * 2 + 1, ink: (x, y) => x * x + y * y > r * r + .5 ? 0 : 2})), young = b => b.from !== 'place' && b.t * hypot(b.vx, b.vy) < OPENS;
    const inkOf = (f, d, b) => f.signs ? f.colors[max(0, b.hue)] : d.length > 2 ? tint(d.slice(1).map(i => f.colors[i]), (sin(b.order * .52) + 1) / 2) : f.colors[d[1]];
    function bud(ctx, boss, b) { if (looks.has(b.kind)) return; const d = dress(boss, b.from), f = families.get(boss); if (d && young(b)) draw(ctx, BUDS[b.size > 1 ? 1 : 0], inkOf(f, b.size > 1 && f.big || d, b), b.x, b.y); }
    /* Draws a shot that has a family; says whether it did. index: the place in a pattern, for the run of colors. */
    function shot(ctx, boss, b, wrap, W = 180) {
        let d = dress(boss, b.from); if (!d) return false; const f = families.get(boss), look = looks.get(b.kind); if (look) { look(ctx, b, inkOf(f, d, b)); return true; } if (young(b)) return true; if (b.size > 1 && f.big) d = f.big; else if (f.place && shapes.get(d[0])?.means === 'own') d = [f.place[0], d[1]]; /* a common shot fired during an attack whose shots bring their own drawing: that one is too large for it, and has a hollow picture for harmless ones */ const name = f.signs ? d[0] + (b.hue > 0 ? '-' : '+') : d[0], color = inkOf(f, d, b), a = b.vx || b.vy ? atan2(b.vy, b.vx) : b.a, s = shapes.get(name);
        const angle = s.means === 'star' ? a + b.t * 5 : s.means === 'plate' ? a + .5 * sin(b.t * 6 + b.order) : a; draw(ctx, name, color, b.x, b.y, angle, b.t * 10); if (wrap && (b.x < 10 || b.x > W - 10)) draw(ctx, name, color, b.x + (b.x < 10 ? W : -W), b.y, angle, b.t * 10); return true;
    }
    return {MEANS, STEPS, shapes, families, shape, family, tint, draw, dress, color, signed, bud, shot, own};
});

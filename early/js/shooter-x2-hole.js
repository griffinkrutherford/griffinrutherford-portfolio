/*
 * The black hole that Void's eye becomes, worked out pixel by pixel. A drawing only; what it does is in shooter-x2-end.js.
 * Its ring is the iris: the same tiles in the same 24 colors, lying in one plane round the hole. Light does not run straight here: for every point of the picture the way of its
 * ray round the mass has been followed once (trace), so the far side of the ring stands over the hole and a thin one under it. Tip the plane (lift) and it is the iris seen from the front.
 *   const hole = ShooterX2Hole.create(180, 270);
 *   hole.place(bytes, s)        the floor and the ceiling, drawn toward it, and the light of the ring on them
 *   hole.body(bytes, s)         the ring and the black
 *   hole.arc(bytes, s, o, open)   a ring that falls in {r, turn}; open(angle) says where the way through is
 *   ShooterX2Hole.cut(kind, angle, long, dim, rim)   something of one of the worlds, pulled `long` times as long along that angle: {w, h, data}, or null
 *   hole.streak(bytes, s, o)    dust on its way in {a, d, long, hue}
 * s: {x, y, r (half the width of the black), lift (0 to 1.57: how far one looks down on the ring), roll, t, turn, pull (0 to 1), shift, sway, light (0 to 1), wide (how far the ring reaches), sweep, calm, top}
 * Bytes are plain RGBA, lengths are whole pixels of the picture.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Hole = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {PI, abs, atan2, ceil, cos, exp, floor, hypot, log, max, min, round, sin, sqrt} = Math, TAU = PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = v => (v = clamp(v)) * v * (3 - 2 * v);
    const hash = (a, b = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const DITHER = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], v => (v + .5) / 16 - .5);
    const word = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    const glow = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const even = (c, to) => { for (let i = 0; i < 200; i++) { const y = glow(c); if (abs(y - to) < to * .03) break; c = y > to ? c.map(v => v * .97) : c.map(v => v + (255 - v) * .03); } return c.map(round); };
    /* The 24 colors of the iris (js/shooter-x2-void.js), each in seven lights. In shadow they lean toward blue, in light toward straw, as paint does. */
    const HUES = 24, wheel = i => { const h = i / HUES * 6, f = v => 255 * (1 - (i < 2 || i > 21 ? .46 : .64) * clamp(1 - abs((h - v + 9) % 6 - 3) + 1)); return [f(3), f(5), f(1)]; };
    const LIGHTS = [.004, .016, .04, .08, .14, .24, .44], STEPS = LIGHTS.length, lean = (c, k) => { const to = k < 3 ? [30, 34, 120] : [255, 236, 180], q = [.42, .3, .14, 0, .08, .2, .42][k]; return c.map((v, i) => v + (to[i] - v) * q); };
    const INKS = Uint32Array.from(Array.from({length: HUES}, (_, i) => LIGHTS.map((l, k) => word(even(lean(wheel(i), k), l)))).flat());
    const NIGHT = Uint32Array.from('030208 060712 0b0e1f 111a30 1a2742 243656 30466a'.split(' '), c => word(rgb('#' + c))), BLACK = word([1, 0, 2]), EDGE = word([5, 3, 10]);

    /* ---------- The way of light ---------- Lengths in units of the mass, in which the black looks 2.598 wide to each side. BEND[b][angle]: 1 / how far away the ray is there. */
    const SHADOW = 2.598, NB = 220, NA = 256, FAR = 11, bend = new Float32Array(NB * NA), DA = TAU * .98 / NA;
    for (let i = 0; i < NB; i++) { const b = (i + .5) / NB * FAR; let u = 0, v = 1 / b, dead = false; for (let k = 0; k < NA; k++) { bend[i * NA + k] = dead ? 9 : u; for (let q = 0; q < 4 && !dead; q++) { const h = DA / 4, a = -u + 1.5 * u * u, um = u + v * h / 2, vm = v + a * h / 2; u += vm * h; v += (-um + 1.5 * um * um) * h; if (u > 1 || u < -.2) dead = true; } } }
    const RES = 34, REACH = 3.9, HALF = ceil(RES * REACH), SIDE = HALF * 2 + 1; // the map of the ring: RES points for the half width of the black
    const IN = 2.3, RINGS = 4.6, TILES = 24; // where the ring begins; how closely its rows lie; tiles in each

    /* Pieces of the worlds, drawn by hand, thirteen wide at the most. Letters are colors, a dot is nothing. */
    const COLORS = {k: '#0a0814', w: '#f0e8d0', c: '#c8b898', e: '#80708c', d: '#40385c', r: '#c85048', R: '#782c44', o: '#d88838', O: '#8c4c30', y: '#e8c858', g: '#6cac58', G: '#305c4c', b: '#5c9cd0', B: '#2c4c8c', v: '#9c74c8', V: '#543c84', t: '#58b8a8', T: '#246468', p: '#dc88a4', P: '#8c4470'};
    const ART = {
        moon: '....kkkkk....|..kkwwwwckk..|.kwwwccwwwdk.|.kwwcckkkkdk.|kwwwwk...kk..|kwcwwk.......|kwccwk.......|kwwwwk....k..|kcwwwck..kck.|.kcwwwckkcdk.|.kdcwcwwcdk..|..kkdccddkk..|....kkkkk....',
        key: '..kkk...kkk..|.kyyok.kyyok.|kyokookykkook|kykkkoyokkkOk|koyoOkookkoOk|.kooOkOooOOk.|..kkkyokkkk..|....kyOk.....|....kyOk.....|....kyOkk....|....kyoyOk...|....kyOkk....|....kyoyOk...|....koOkk....|.....kk......',
        book: '.kkkk...kkkk.|kwwwckkkwwwck|kwcccwkwcccwk|kwwwwckcwwwwk|kwccwckcwccck|kwwwwckcwwwwk|kcccccdcccccd|kRRRRRkRRRRRk|.kkkkkrkkkkk.|.....krk.....|......k......',
        flower: '....kkkk.....|..kkppPkkk...|.kppkpPkppk..|.kpppkkpppPk.|..kPkwwkkPkk.|.kkkwkkwkpppk|kpppwkkwkppPk|kpPPkwwkkkkk.|.kkkpkkppk...|...kpPkpppk..|...kPPkPPk...|....kkgkk....|.....kGk.....|...kkkgk.....|..kggkGk.....|...kkGgk.....',
        stairs: '.........kkkk|.........kwcd|.......kkkbBd|.......kwcbBd|.....kkkbBBBd|.....kwcbBBdk|...kkkbBBBdk.|...kwcbBBdk..|.kkkbBBBdk...|.kwcbBBdk....|kkbBBBdk.....|kbBBddk......|kkkkkk.......',
        button: '...kkkkk.....|.kktttttkk...|.ktTTTTTtk...|kttTkTkTttk..|ktTTTTTTTtk..|kttTkTkTttk..|kTttTTTttTk..|.kTttttTTk.w.|.kkTTTTTkkwk.|...kkkkk.kw..|........kwk..|.....wwwwk...',
        lamp: '...kkkkk.....|..kyywyok....|..kywwyyok...|.kyywwyyok...|.kywwyyyook..|kyywwyyyook..|kOOOOOOOOOk..|.kkkkekkkk...|....kek......|....kek......|....kek......|...kkedk.....|..keeeddk....|..kkkkkkk....',
        cup: '..k.k........|...w.w.......|..w.w........|kkkkkkkkk....|kbwwwwwbkkk..|kwbbbbbwk.wk.|kwwwwwwck.ck.|kwbwbwbckkk..|kwwwwwcck....|.kwwwcck.....|kkkcckkkk....|kbwwwwcBk....|.kkkkkkk.....',
        ring: '...kkkkkk....|..krrwwrrk...|.krrwwwrrRk..|krrkkkkkrwwk.|kwwk...kkwwk.|kwwk....kwck.|kwck....kcck.|kccrkk.kkrRk.|.krrrkkkrRk..|..kRRcccRk...|...kkkkkk....',
        brush: '..........kkk|.........kvpk|........kvpVk|.......kkvVk.|......kwekk..|.....kwedk...|....koedk....|...kookk.....|..koOk.......|.koOk........|koOk.........|kOk..........|kk...........',
        yarn: '...kkkkk.....|..krppprk....|.krprrrppk...|kprpprrrpRk..|krprrpprrRk..|kprrrrrpRRk..|krrpppRRrRk..|.kRrrrRRRk...|..kRRRRRk.p..|...kkkkk.p...|......ppp....',
        balloon: '..kkkkk......|.kyywyok.....|kywwyyook....|kywyyyook....|kyyyyyook....|kyyyyoook....|.kyyyook.....|..kyook......|...kkk.......|...koe.......|.....e.......|....e........|....e........|.....e.......',
        clock: '...kkkkkkk...|..kOooooOOk..|.kowwwkwwOk..|koww.wkwwcOk.|kowwwwkwwwOk.|kokwwwkkkkOk.|kowwwwwwwcOk.|kowwwwwwccOk.|.kowwkwccOk..|..kOOOOOOk...|...kkkkkkk...|..kOk...kOk..|..kk.....kk..',
        umbrella: '.....kk......|...kkttkk....|..kttwttTk...|.kttwtttTTk..|.kttwtttTTTk.|kttwttttTTTk.|kTkTTkTTkTTk.|.k.kk.ek.kk..|......ek.....|......ek.....|......ek.....|...ekkek.....|...keeek.....|....kkk......',
        window: 'kkkkkkkkkkk..|kOooooooooOk.|kokyykyyykOk.|kokywkywykOk.|kokyykyyokOk.|kokkkkkkkkOk.|kokyykyyykOk.|kokywkyyokOk.|kokyokyookOk.|kOooooooooOk.|kkOOOOOOOOOkk|kwccccccccccd|kkkkkkkkkkkkk',
        toadstool: '...kkkkk.....|.kkrrrrrkk...|.krwwrrwrRk..|krrwwrrrrRk..|krrrrrwwrRRk.|kRrwrrwwRRRk.|.kkkkwckkkkk..|....kwck.....|....kwck.....|...kwwcck....|...kcccdk....|....kkkk.....',
        set: '..k.....k....|...k...k.....|....k.k......|kkkkkkkkkkkk.|kOooooooooOk.|kokkkkkkkoOk.|kokbtbbtkeOk.|kokttwbbkoOk.|kokbbttbkeOk.|kokbtbbbkoOk.|kokkkkkkkOOk.|kOOOOOOOOOOk.|.kkkkkkkkkk..|..kk....kk...'
    };
    /* The floor in its light: the same colors, but cold and far down. */
    const COOL = INKS.map(c => { const l = ((c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11) / 128, m = (k, v) => round((c >> k & 255) * .42 + v * l * .58); return (255 << 24 | m(16, 214) << 16 | m(8, 112) << 8 | m(0, 92)) >>> 0; });
    /* Joints for tiles in motion: black under a dim tile, under a bright one its own color, darker by less than a flash (.1 of the light there is). */
    const JOINT = INKS.map((c, i) => { const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, back = v => round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)), all = [c & 255, c >> 8 & 255, c >> 16 & 255].map(lin), l = .2126 * all[0] + .7152 * all[1] + .0722 * all[2], k = (l - .082) / l; return i % STEPS < 4 ? EDGE : word(all.map(v => back(v * k))); });
    const LUCK = Float32Array.from({length: 1024}, (_, i) => hash(i, 77));
    const PIECES = Object.fromEntries(Object.entries(ART).map(([name, text]) => { const rows = text.split('|'), w = max(...rows.map(r => r.length)), h = rows.length, bright = new Uint32Array(w * h), dim = new Uint32Array(w * h); rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '.') return; const v = rgb(COLORS[c]); bright[y * w + x] = word(v); dim[y * w + x] = word([v[0] * .4, v[1] * .42, v[2] * .54].map(round)); })); return [name, {w, h, bright, dim}]; }));

    const HOT = word([232, 72, 124]), CORE = word([255, 176, 200]);
    function cut(kind, angle, long, dim, rim) {
        const art = PIECES[kind], c = cos(angle), q = sin(angle), u = 1 / long, v = sqrt(long), m0 = c * c * u + q * q * v, m1 = c * q * (u - v), m3 = q * q * u + c * c * v, R = ceil(8 * long) + 2, side = R * 2 + 1, data = new Uint32Array(side * side), inks = dim ? art.dim : art.bright, w = art.w >> 1, h = art.h >> 1, at = (x, y) => { const i = round(m0 * x + m1 * y) + w, j = round(m1 * x + m3 * y) + h; return i >= 0 && j >= 0 && i < art.w && j < art.h ? inks[j * art.w + i] : 0; };
        for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const v = at(x, y); if (v) data[(y + R) * side + x + R] = v; else if (rim && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) data[(y + R) * side + x + R] = HOT; else if (rim) for (const [i, j] of NEXT) if (at(x + i, y + j)) { data[(y + R) * side + x + R] = EDGE; break; } }
        return {w: side, h: side, data: new Uint8ClampedArray(data.buffer)};
    }
    const NEXT = [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]];

    function create(W, H) {
        let out = null, from = null; const see = b => { if (from !== b.buffer) { from = b.buffer; out = new Uint32Array(b.buffer, b.byteOffset, W * H); } };
        /* How far it is to every point of the picture and in which of 24 directions, whole pixels in, one table for all places. */
        const TW = W * 2, TH = H * 2, dist = new Uint16Array(TW * TH), hues = new Uint8Array(TW * TH); for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const dx = x - W, dy = y - H; dist[y * TW + x] = round(hypot(dx, dy)); hues[y * TW + x] = floor((atan2(dy, dx) / TAU + 1) * HUES) % HUES; }
        const FARTHEST = ceil(hypot(TW, TH) / 2) + 2, gx = new Float32Array(FARTHEST), gy = new Float32Array(FARTHEST), lit = new Float32Array(FARTHEST);
        /* One tile of the floor pattern is 32 points wide, eight different ones each way: its light, 0 to 63. */
        const T = 256, tiles = new Uint8Array(T * T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const i = x >> 5, j = y >> 5, e = min(x & 31, 31 - (x & 31)) / 32, f = min(y & 31, 31 - (y & 31)) / 32, kind = hash(i, j); let l = e < .05 || f < .05 ? 0 : e + f < .27 ? .5 : kind < .36 ? 2.7 : kind < .7 ? 2.4 : 2.1; if (l > 1 && (e < .11 && (x & 31) < 16 || f < .11 && (y & 31) < 16)) l = 3.8; if (1 - e - f < .24) l = max(.4, l - 1.5); if (l > 1 && hash(x >> 1, y >> 1) < .05) l -= .8; tiles[y * T + x] = round(l * 12); }

        /* Each point of the map: how far out in the ring its light began, and where round it. A second time round the mass if the first missed it. */
        const rowAt = new Float32Array(SIDE * SIDE), around = new Float32Array(SIDE * SIDE), side = new Float32Array(SIDE * SIDE); let mapped = -9, reaches = 0;
        const ringAt = (b, angle) => { const i = b / FAR * NB - .5, k = angle / DA; if (i < 0 || i >= NB - 1 || k >= NA - 1) return 9; const i0 = floor(i), k0 = floor(k), p = i - i0, q = k - k0, n = i0 * NA + k0; if (bend[n] >= 9 || bend[n + 1] >= 9 || bend[n + NA] >= 9 || bend[n + NA + 1] >= 9) return 9; return (bend[n] * (1 - q) + bend[n + 1] * q) * (1 - p) + (bend[n + NA] * (1 - q) + bend[n + NA + 1] * q) * p; };
        function trace(lift, wide) {
            if (abs(lift - mapped) < .012 && abs(wide - reaches) < .06) return; mapped = lift; reaches = wide; const se = sin(lift), ce = cos(lift); rowAt.fill(-1);
            for (let y = -HALF; y <= HALF; y++) for (let x = 0; x <= HALF; x++) {
                const b = hypot(x, y) / RES * SHADOW; if (b < .3 || b >= FAR) continue; const ca = x / RES * SHADOW / b, sa = -y / RES * SHADOW / b; let psi = atan2(se, -sa * ce); if (psi < 0) psi += PI; // where its ray goes through the plane for the first time
                for (let k = 0; k < 2; k++, psi += PI) { const u = ringAt(b, psi); if (u >= 9) break; if (u <= 0) continue; const r = 1 / u; if (r < IN || r > wide) continue; const X = r * sin(psi) * ca, D = r * (cos(psi) * ce - sin(psi) * sa * se), a = atan2(D, X), n = (y + HALF) * SIDE + HALF, z = log(r / IN) * RINGS, w = 1.7 * cos(a) * ce; rowAt[n + x] = rowAt[n - x] = z; around[n + x] = a / TAU * TILES; around[n - x] = (PI - a) / TAU * TILES; side[n + x] = -w; side[n - x] = w; break; }
            }
        }

        /* The dark, two planes of large tiles. What is seen at a place has come from farther out: so the tiles are drawn long toward the hole, and turned on the way. */
        let steady = false, odd = 0; const rowK = new Float32Array(H * 4), rowV = new Float32Array(H * 4), rowN = new Float32Array(H * 4), rowS = new Float32Array(H * 4);
        function place(b, s) {
            see(b); const {x, y, r, pull = 1, light = 1, calm = false, horizon = 118, shift = 0, sway = 0} = s, cx = round(x), cy = round(y), L = 18 + r * .62, A = L * .93 * pull, S = (calm ? .2 : .55) * pull;
            for (let d = 0; d < FARTHEST; d++) { const o = max(0, d - r), q = exp(-o / L), z = (d + A * q) / max(1, d), a = S * exp(-o / (L * .8)); gx[d] = z * cos(a); gy[d] = z * sin(a); lit[d] = light * (3.1 * exp(-o / (12 + r * .5)) + 1.1 * exp(-o / 70)); }
            const wideness = clamp(pull); for (let i = 0; i < H * 4; i++) { const q = i - H * 1.5 - horizon, d = abs(q) + 5, z = 74 / d; const m = sway ? round(sway * sin(q * .07 + (s.t || 0) * 1.3)) : 0; rowS[i] = m - 90; rowK[i] = z / (46 - 12 * wideness) * 32; rowV[i] = (z * (1.5 + .5 * wideness) + (q < 0 ? .35 : 0) + shift + 40) * 32; rowN[i] = clamp(.12 + d / 95); }
            const top = s.top || 0, half = (H * 1.5) | 0, moves = s.half && steady; steady = !!s.half; odd ^= 1;
            for (let Y = moves && (top & 1) !== odd ? top + 1 : top; Y < H; Y += moves ? 2 : 1) {
                let i = (Y - cy + H) * TW + W - cx, n = Y * W; const dy = Y - cy;
                for (let X = 0; X < W; X++, i++, n++) {
                    const d = dist[i]; if (d < r) { out[n] = BLACK; continue; } const dx = X - cx, u = cx + dx * gx[d] - dy * gy[d], v = cy + dx * gy[d] + dy * gx[d], row = (v + half) | 0; if (row < 0 || row >= rowK.length) { out[n] = NIGHT[0]; continue; }
                    const j = rowV[row], w = (u + rowS[row]) * rowK[row] + 8192 - ((j >> 5) & 1) * 16, l = tiles[((j | 0) & 255) << 8 | w & 255] / 12, dot = DITHER[(Y & 3) << 2 | X & 3], near = rowN[row], g = lit[d]; // its light falls only on what faces it
                    const k = l * (.12 + near) + dot * .7 + .5; if (l > 3.6 || g > .6 && l > .7) { const c = (l > 3.6 ? 1.1 : -.35) + l * g * .42 + dot * .5; if (c > 1) { out[n] = COOL[hues[i] * STEPS + (c > 5 ? 5 : c | 0) - 1]; continue; } } out[n] = NIGHT[k < 0 ? 0 : k > 6 ? 6 : k | 0];
                }
            }
        }

        /* `rush`: how fast it moves, 0 to 1. Then the joints between bright tiles are not black: passing over the same place again and again, they would flicker. */
        /* The ring over the dark, then the thin circle of light that has gone round it again and again. */
        function body(b, s) {
            see(b); const {r, lift = .24, roll = 0, turn = 0, light = 1, wide = 7, rush = 0} = s, cx = round(s.x), cy = round(s.y), top = s.top || 0; trace(lift, wide); const k = RES / r, c = cos(roll) * k, q = sin(roll) * k, R = ceil(REACH * r), y0 = max(top, cy - R), y1 = min(H - 1, cy + R), x0 = max(0, cx - R), x1 = min(W - 1, cx + R), rows = ceil(log(wide / IN) * RINGS), spins = new Float32Array(rows + 1); for (let n = 0; n <= rows; n++) spins[n] = (turn * exp(-n / RINGS * 1.1) + n * 1.7) / TAU * TILES + 1024 * TILES;
            const quick = rush > .1, drift = turn * 1.2 | 0, soft = .35 + .65 * light, less = (light - 1) * .4;
            for (let Y = y0; Y <= y1; Y++) {
                const dy = Y - cy; for (let X = x0; X <= x1; X++) {
                    const dx = X - cx, u = (dx * c + dy * q + HALF + .5) | 0, v = (dy * c - dx * q + HALF + .5) | 0; if (u < 0 || v < 0 || u >= SIDE || v >= SIDE) continue; const at = v * SIDE + u, z = rowAt[at]; if (z < 0) continue;
                    const n = Y * W + X, j = z | 0, part = z - j, a = around[at] + spins[j], i = a | 0, id = i % TILES, m = j * TILES + id, late = j - rows + 4; if (late > 0 && LUCK[m] < late * .21) continue; // its last rows are coming apart
                    const across = abs(a - i - .5) * 2, whole = 4.7 + side[at] - j * .62, fine = j < 3 ? .5 : .9; let l; // one side of it comes toward us and is brighter; the nearer the hole, the hotter
                    if (part < .14 || across > .88) l = 0; else { const star = across + abs(part - .57) * 2; l = (whole + (LUCK[m + 7] - .5) * .9 + (star < .5 ? fine : star < .78 ? -fine : 0) + (part > .8 ? .8 : 0)) * soft + less; } const joint = l === 0; if (quick) l = joint || whole > 3.4 ? whole * soft + less : min(l, 3.1); const f = l + .4 + DITHER[(Y & 3) << 2 | X & 3] * .5;
                    out[n] = l <= 0 || joint && !quick ? EDGE : (joint ? JOINT : INKS)[((i - spins[j] + j * 1.6 + drift + 4096 * HUES) % HUES | 0) * STEPS + (f < 0 ? 0 : f > 6 ? 6 : f | 0)];
                }
            }
            const edge = r + 1; for (let Y = max(top, cy - r - 4 | 0); Y <= min(H - 1, cy + r + 4); Y++) for (let X = max(0, cx - r - 4 | 0); X <= min(W - 1, cx + r + 4); X++) { const dx = X - cx, dy = Y - cy, d = hypot(dx, dy); if (d < edge - 1.2 || d > edge + 1.1) continue; const n = Y * W + X, front = dx * -sin(roll) + dy * cos(roll); if (front > 0 && lift < 1 && rowAt[(round(dy * c - dx * q) + HALF) * SIDE + round(dx * c + dy * q) + HALF] >= 0) continue; const a = (atan2(dy, dx) / TAU + 1) * HUES + turn * 2, up = -(dx * cos(roll) + dy * sin(roll)) / d; out[n] = INKS[(a | 0) % HUES * STEPS + clamp(round((5 + 1.4 * up - (d < edge - .3 ? 1.6 : 0)) * light), 0, 6)]; }
        }

        /* A ring on its way in: a hard bright line, and to both sides of it chips of the iris. */
        function arc(b, s, o, open) {
            see(b); const top = s.top || 0, step = .8 / o.r; for (let a = 0; a < TAU; a += step) { if (open(a)) continue; const c = cos(a), q = sin(a), h = (floor(a / TAU * HUES) + (s.turn | 0)) % HUES, chip = (a * o.r / 7 + 40) % 1 < .16 ? -1 : 0; for (let k = -4; k <= 4; k++) { const X = (s.x + c * (o.r + k) + .5) | 0, Y = (s.y + q * (o.r + k) + .5) | 0; if (X < 0 || Y < top || X >= W || Y >= H) continue; const e = abs(k); out[Y * W + X] = e === 4 ? EDGE : e > 1 ? INKS[h * STEPS + 3 + chip + (k < 0 ? 1 : 0)] : e ? HOT : CORE; } }
        }
        /* Dust: a line one pixel wide on its curve inward, whole pixels only. */
        function streak(b, s, o) {
            see(b); const n = ceil(o.long), top = s.top || 0; let px = -9, py = -9; for (let i = 0; i < n; i++) { const d = o.d + i, a = o.a + (s.calm ? .3 : 1.05) * exp(-max(0, d - s.r) / 46), X = round(s.x + cos(a) * d), Y = round(s.y + sin(a) * d); if (X === px && Y === py || X < 0 || Y < top || X >= W || Y >= H || d < s.r + 2) continue; px = X; py = Y; out[Y * W + X] = INKS[o.hue * STEPS + (i < n * .3 ? o.lit : i < n * .7 ? o.lit - 1 : o.lit - 2)]; }
        }
        return {W, H, place, body, arc, streak, trace};
    }
    return {create, cut, PIECES: Object.keys(ART), INKS, STEPS, HUES, hash, ease, clamp};
});

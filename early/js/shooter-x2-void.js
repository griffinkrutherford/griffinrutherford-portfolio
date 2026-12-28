/*
 * The body of Void, painted pixel by pixel: a soft ball that buds and swallows itself, one eye, and a skin of faces.
 * A few sculpted faces are cut once (height, eyes, mouth). A map of all directions says which face lies where on the ball. Where a
 * mouth opens, the next face looks out of it, and out of the mouth of that one the next. Every eye on it follows the ship.
 * idle(t, wild) gives most of what paint(ctx, t, s) wants: x, y, r; long, lean (stretched how far, toward where); buds [{x, y, r}]; turn, tilt; ship; look {x, y} (where
 * the eye sits on the ball, -1 to 1), hide {x, y, w, h} (what the eye will cover), voice (how far the mouths open), fire, waver;
 * skin (one of SKINS) and change (0 to 1, how far it has grown over the one before); second {skin, x, y, k}, which holds the side x, y; guests;
 * wild (0 to 1: how broken it is). gaze(t, s) paints the eye alone, to be laid over everything: also rest (over .5: it wanders through all colors), out (0 to 1: its colors go out, from the rim inward).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Void = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, ceil, floor, round, hypot, sqrt, min, max, PI} = Math, TAU = PI * 2, W = 180, H = 270, FW = 60, FH = 90;
    const N = 72, KINDS = 5, ALL = 11, MAP = 320, FACES = 250, DEEP = 4, COLD = 255; // N: a sculpted face is N x N. MAP: the map of all directions
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, mix = (a, b, k) => a + (b - a) * k, smooth = v => (v = clamp(v)) * v * (3 - 2 * v);
    const hash = (a, b = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const DITHER = Float32Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], v => (v + .5) / 16 - .5);
    /* Eight steps each. Pink and mint are missing: they belong to the shots and to the orb. */
    const INKS = [
        ['#0b0714', '#1c1230', '#37254f', '#5a4170', '#7c6690', '#a490b4', '#c8bcd4', '#eae4ee'], // most of it: something that never saw light
        ['#0a0a10', '#1a1e28', '#343c48', '#565f6c', '#7c8894', '#a4b0ba', '#c8d2d8', '#ecf2f4'],
        ['#04081a', '#0a1436', '#14265a', '#22407e', '#3c62a4', '#6488c4', '#9cb4de', '#dce6f6'],
        ['#040a14', '#0a1c2c', '#123448', '#1f5262', '#38757c', '#629a96', '#98beb0', '#d2e2cc'],
        ['#0a0618', '#1a1038', '#301f60', '#4c3888', '#6e58ac', '#957fc8', '#beace0', '#e6dcf4'],
        ['#010103', '#04030a', '#080612', '#0e0a1c', '#151028', '#1e1836', '#2a2246', '#3a3058'], // where there is no face
        ['#04070e', '#0c1626', '#1a2c46', '#2c4868', '#46688c', '#6a8eae', '#98b8cc', '#d4e6ee'], // mirror tiles
        ['#0c0812', '#1e1430', '#382650', '#563e74', '#785c98', '#9c80b8', '#c2a8d6', '#e8daf0'], // stretched
        ['#0a0a0e', '#14181e', '#0a0a0e', '#0a0a0e', '#98a8b4', '#aebcc6', '#c4d0d8', '#dce6ea'], // ink and paper
        ['#04100f', '#0a2a2c', '#145052', '#24787a', '#46a09a', '#7cc4b4', '#b4e0cc', '#e8fbee'], ['#0c0618', '#221240', '#40266c', '#643e98', '#8a62bc', '#b08cd6', '#d2b8ea', '#f2e6fb'], ['#0c0a02', '#2a220a', '#544610', '#80701c', '#ac9a2c', '#d0c04c', '#e8dc84', '#faf6cc'], // glass
        ['#08080c', '#121218', '#1c1c24', '#262730', '#31323c', '#3c3e49', '#474a56', '#525562'], // snow: no two steps of it are a flash apart
        ['#0a0c12', '#1e2630', '#384654', '#566a78', '#768e9c', '#9ab2bc', '#bed2d6', '#e4f0f0'] // shell, a cold stone
    ];
    const TILE = 6, HIDE = 7, PAPER = 8, GLASS = 9, SNOW = 12, SHELL = 13;
    /* Bands of fire. All are about equally bright, so that a band that passes does not flash. */
    /* The same body on the highest difficulty: old jade that has lain in the celadon egg, veined with ocher, moss and garnet. Tone for tone as light as above, so nothing flickers that did not before. */
    const JADE = [
        ['#020b07', '#091b14', '#173327', '#2a5342', '#537663', '#839e8a', '#b1c6b2', '#daebd6'],
        ['#0e0a05', '#221e15', '#413b2d', '#675d49', '#908671', '#b6ae9a', '#d7d0bc', '#f7f1dd'],
        ['#14040c', '#270f19', '#411e2e', '#653248', '#825668', '#a07e8a', '#caabb4', '#fbdee6'],
        ['#100901', '#241904', '#3f2e0b', '#604816', '#816939', '#a28e5e', '#c8b47f', '#f0dca0'],
        ['#050a02', '#121a07', '#242f12', '#3b4c20', '#5b6c40', '#839067', '#adba8e', '#dae6b6'],
        ['#000101', '#010503', '#010905', '#031009', '#06170f', '#0c2017', '#152c21', '#1f3c2d'],
        ['#0c0601', '#1e1404', '#38290e', '#58431b', '#78623c', '#9b8863', '#c3b28b', '#f2e2b6'],
        ['#020c09', '#0c1c18', '#1a332d', '#2d5047', '#4c6f66', '#749288', '#9db8ae', '#cae5d9'],
        INKS[8],
        ['#1b0902', '#3b1e0a', '#6c3c1b', '#a05c2c', '#c3845d', '#dcad8e', '#f4d0b1', '#fff6e1'], ['#03081b', '#0f1b34', '#21345b', '#365187', '#5f74a5', '#8b9bbe', '#b5c3dc', '#dfebfe'], ['#010c0e', '#06272b', '#154e56', '#267b85', '#60a4ac', '#95c7cb', '#b8e2e4', '#d6fbfb'],
        ['#060906', '#0f1410', '#181e19', '#222923', '#2c352d', '#384139', '#444d44', '#4f584f'],
        ['#110b06', '#2d241c', '#514235', '#796352', '#9a8777', '#baac9e', '#d8ccc1', '#f6ece0']
    ];
    const FLAMES = ['#b8603e', '#c0701c', '#a08a18', '#5c9a34', '#2c9484', '#3c84c4', '#7a6cd0', '#a85cb8'];
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), word = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, dark = (c, k) => c.map(v => round(v * k));
    /* The colors of the eye: once round in 24 steps, all of them equally bright, so that they can travel without a flash. What would be pure red is coral. */
    const HUES = 24, glow_ = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const even = (c, to = .27) => { for (let i = 0; i < 60; i++) { const y = glow_(c); if (abs(y - to) < .008) break; c = y > to ? c.map(v => v * .965) : c.map(v => mix(v, 255, .04)); } return c.map(round); };
    const wheel = i => { const h = i / HUES * 6, f = v => 255 * (1 - (i < 2 || i > 21 ? .46 : .64) * clamp(1 - abs((h - v + 9) % 6 - 3) + 1)); return even([f(3), f(5), f(1)]); };
    /* Its patterns: how many mirrors, how the pieces lie, how many rings, how fast they travel outward, and which colors (steps of the wheel; none: all of them). */
    const EYES = {
        rest: {n: 8, cut: 'star', rings: 3.2, go: .35, hues: null}, crowd: {n: 8, cut: 'star', rings: 3.4, go: .5, hues: [1, 11, 17, 3, 20]}, holes: {n: 2, cut: 'slit', rings: 3, go: .8, hues: [24, 25, 26]}, press: {n: 5, cut: 'petal', rings: 3, go: .45, hues: [20, 13, 4, 18]},
        wood: {n: 1, cut: 'ring', rings: 4.4, go: .7, hues: [27, 28]}, tiles: {n: 12, cut: 'star', rings: 5, go: 1.1, hues: null}, glass: {n: 6, cut: 'facet', rings: 3, go: .4, hues: [13, 17, 12, 18, 14, 16]}, nest: {n: 3, cut: 'spiral', rings: 4, go: .7, hues: [7, 4, 10, 5]}, snow: {n: 7, cut: 'torn', rings: 3.6, go: .5, hues: [12, 20, 7]},
        whirl: {n: 5, cut: 'spiral', rings: 5, go: .8, hues: [14, 16, 18, 12]}, lock: {n: 4, cut: 'ring', rings: 5, go: .3, hues: [9, 15, 10, 14]}, windows: {n: 9, cut: 'petal', rings: 3.4, go: .3, hues: [4, 5, 13, 3]}, page: {n: 11, cut: 'torn', rings: 4, go: .4, hues: [13, 26, 14]}
    };

    /* ---------- The faces ---------- x to the right, y down, -1 to 1 */
    /* None of them is a mask with a long oval mouth under drooping eyes. flaps: the jaw is split and opens in so many parts; more: further
     * mouths (x, y, how wide, how tall); teeth: a broad jagged mouth; slip: one half of the face has slid along a cut, as in a kaleidoscope;
     * two: how large the left eye is beside the right one, off: how much higher it lies; jaw: how broad it gets below; notch: how deep the chin is split. */
    const LOOKS = [ // eyes: how far apart, how high, how wide and tall, how much they rise outward (below 0); mouth: how wide, how tall, how it bends, how high
        {ex: .4, ey: -.36, ew: .28, eh: .22, hang: -.2, two: .55, off: .08, mw: .74, mh: .62, my: .3, flaps: 3, soft: .22, jaw: .08, notch: .5}, {ex: .36, ey: -.42, ew: .22, eh: .17, hang: -.1, two: 1.35, off: -.06, mw: .4, mh: .22, my: .06, more: [[-.34, .5, .29, .22], [.3, .56, .34, .26]], jaw: .1},
        {ex: .42, ey: -.4, ew: .26, eh: .15, hang: -.35, two: .7, off: .04, mw: .78, mh: .48, bend: .2, my: .34, teeth: 5, jaw: .12}, {ex: .38, ey: -.4, ew: .28, eh: .22, hang: 0, two: .6, off: 0, mw: .62, mh: .42, my: .3, slip: .34, lean: .5, jaw: .06}, {ex: .44, ey: -.42, ew: .2, eh: .16, hang: -.25, two: 1.5, off: .06, mw: .78, mh: .64, my: .3, flaps: 4, soft: .22, jaw: .12, notch: .4},
        {ex: .42, ey: -.46, ew: .3, eh: .22, hang: -.2, two: .5, off: .06, mw: .44, mh: .24, my: .04, more: [[0, .58, .6, .28]], jaw: .12}, {ex: .4, ey: -.44, ew: .3, eh: .2, hang: -.3, two: .6, off: 0, mw: .74, mh: .46, my: .34, slip: .34, lean: .4, teeth: 3, jaw: .08}, // behind the tiles
        {ex: .4, ey: -.42, ew: .3, eh: .2, hang: -.2, two: .55, off: .08, mw: .78, mh: .66, my: .28, flaps: 3, soft: .22, jaw: .08, notch: .5}, {ex: .38, ey: -.44, ew: .22, eh: .18, hang: -.15, two: 1.4, off: -.04, mw: .42, mh: .24, my: .02, more: [[-.36, .48, .3, .26], [.32, .54, .36, .28]], jaw: .12}, // pressed
        {ex: .4, ey: -.5, ew: .001, eh: .001, hang: 0, mw: .86, mh: .62, my: .3, flaps: 4, soft: .13, jaw: .12, notch: .5}, // it has only the one eye
        {ex: .44, ey: -.46, ew: .32, eh: .24, hang: -.25, two: .55, off: .04, mw: .7, mh: .7, my: .34, flaps: 4, soft: .24, jaw: .1, notch: .5}]; // the one that is in its own mouth
    const bump = (x, y, w, h) => Math.exp(-(x * x / (w * w) + y * y / (h * h)));
    const oval = (x, y, l) => hypot(x / (.84 + l.jaw * max(0, y) - .16 * max(0, y) ** 6), y / (y > 0 ? .95 : .9)) + (l.notch ? l.notch * bump(x, y - 1, .11, .22) : 0);
    const mouthOf = (x, y, l) => {
        const u = x / l.mw, v = (y - l.my + (l.bend || 0) * x * x * 2) / l.mh; let m = hypot(u, v);
        if (l.flaps) { const soft = l.soft || .3; m /= 1 - soft - soft * sin(l.flaps * Math.atan2(v, u) + (l.flaps === 4 ? PI / 2 : 0)); }
        if (l.teeth) m += .34 * abs((u * l.teeth / 2 + 9) % 1 * 2 - 1) * min(1, m); if (l.more) for (const o of l.more) m = min(m, hypot((x - o[0]) / o[2], (y - o[1]) / o[3])); return m;
    };
    const eyeOf = (x, y, l) => { const left = x < 0, k = left ? l.two || 1 : 1, u = (abs(x) - l.ex) / (l.ew * k); return [u, (y - l.ey + (left ? l.off || 0 : 0) - l.hang * (abs(x) - l.ex)) / (l.eh * k)]; };
    const slid = (x, y, l) => { if (!l.slip) return [x, y]; const c = Math.cos(l.lean), s = sin(l.lean), k = (x * c + y * s > .02 ? 1 : -1) * l.slip / 2; return [x - s * k, y + c * k]; };
    function height(X, Y, l) {
        const [x, y] = slid(X, Y, l), r = oval(x, y, l), [u, v] = eyeOf(x, y, l), m = mouthOf(x, y, l); let h = .62 * sqrt(max(0, 1 - r * r));
        h += .2 * bump(x, y - .08, .1, .24) + .1 * bump(x, y - .2, .15, .08); // nose
        h += .11 * bump(abs(x) - l.ex, y - l.ey + .24 - l.hang * (abs(x) - l.ex), .24, .08) + .1 * bump(abs(x) - .42, y - .2, .2, .17); // brow and cheek
        h -= .26 * bump(u * .8, v * .55, 1, 1); h += .1 * Math.exp(-((hypot(u, v) - 1.15) ** 2) * 26); // the socket and the lids round it
        h += .1 * Math.exp(-((m - .78) ** 2) * 30) - .1 * Math.exp(-(m ** 2) * 7); h -= .07 * bump(abs(x) - .4 - .2 * (y - .3), y - .36, .035, .2); // lips, and the line beside them
        return h + .1 * bump(x, y - .86, .2, .12) + .012 * sin(y * 46 + x * x * 20) * (y < -.42 ? 1 : 0);
    }

    function create(makeCanvas, worn = () => false) {
        /* The inks and the 24 colors of its eye. They are there long before the rest of it. */
        let kept = null; const paints = () => { if (!kept) { const iris = new Uint32Array(29 * 4); for (let i = 0; i < 29; i++) { const c = i < HUES ? wheel(i) : i < 27 ? even(rgb(['#fff4d8', '#f0c050', '#e8dcc0'][i - 24]), .56) : i < 28 ? rgb('#e0d4b4') : rgb('#16120e'); [.4, .62, .86, 1].forEach((k, n) => { iris[i * 4 + n] = word(dark(c, k)); }); } kept = {iris, coats: [INKS, JADE].map(set => ({inks: Uint32Array.from(set.flat(), c => word(rgb(c))), deep: Uint32Array.from(set.flat(), c => word(dark(rgb(c), .55)))}))}; } return kept; };
        const coat = () => paints().coats[worn() ? 1 : 0]; // its inks, light and deep, in one set of colors or the other
        let sheet = null, image, out, flames, glow, blaze, tables = null, fire, warm, heats, burnt = 0, last = -9, odd = 0; const embers = Array.from({length: 22}, () => ({t: 0, x: 0, y: 0, vx: 0, vy: 0}));
        function cut() {
            const size = ALL * N * N, shade = new Uint8Array(size), mouth = new Uint8Array(size), lid = new Uint8Array(size), eyeX = new Int8Array(size), eyeY = new Int8Array(size);
            LOOKS.forEach((l, k) => {
                for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
                    const X = (i + .5) / N * 2 - 1, Y = (j + .5) / N * 2 - 1, [x, y] = slid(X, Y, l), at = (k * N + j) * N + i, e = .02, r = oval(x, y, l); if (r >= 1) { shade[at] = 0; mouth[at] = lid[at] = 255; continue; }
                    const nx = (height(X - e, Y, l) - height(X + e, Y, l)) / e / 2, ny = (height(X, Y - e, l) - height(X, Y + e, l)) / e / 2, q = 1 / sqrt(nx * nx + ny * ny + 1), lit = (nx * -.45 + ny * -.62 + .64) * q;
                    const [u, v] = eyeOf(x, y, l); shade[at] = round(clamp(.1 + lit * .95 - max(0, r - .86) * 3.2, .02, 1) * 254) + 1; mouth[at] = min(255, round(mouthOf(x, y, l) * 160));
                    lid[at] = abs(u) < 1 ? min(255, round(abs(v) / sqrt(1 - u * u) * 160)) : 255; eyeX[at] = round(clamp(u, -1, 1) * 100) * (x < 0 ? -1 : 1); eyeY[at] = round(clamp(v, -1, 1) * 100);
                }
            });
            /* Large faces first; smaller ones wherever there is still room between them. */
            const faces = []; for (let n = 0; n < 9000 && faces.length < FACES; n++) {
                const z = hash(n, 1) * 2 - 1, a = hash(n, 2) * TAU, q = sqrt(1 - z * z), p = [q * cos(a), q * sin(a), z], size = n < 500 ? .56 : n < 1500 ? .42 : n < 4000 ? .3 : .21;
                if (faces.some(f => Math.acos(clamp(f.p[0] * p[0] + f.p[1] * p[1] + f.p[2] * p[2], -1, 1)) < (f.size === size ? size * 1.36 : f.size * .5 + size * .72))) continue; // each may lie half under a larger one
                /* Up is up, more or less; none of them stands quite straight. */
                const lean = (hash(n, 3) - .5) * 1.5, up = [0, 1, 0], d = up[0] * p[0] + up[1] * p[1] + up[2] * p[2]; let b = up.map((v, i) => v - p[i] * d), l = hypot(...b) || 1; b = b.map(v => v / l); const c = [b[1] * p[2] - b[2] * p[1], b[2] * p[0] - b[0] * p[2], b[0] * p[1] - b[1] * p[0]], C = cos(lean), S = sin(lean);
                faces.push({p, size, down: b.map((v, i) => v * C + c[i] * S), side: c.map((v, i) => v * C - b[i] * S), look: floor(hash(n, 4) * KINDS), ink: [0, 0, 0, 1, 2, 3, 4, 0][floor(hash(n, 5) * 8)], phase: hash(n, 6) * TAU, pace: .5 + hash(n, 7) * .9});
            }
            const who = new Uint8Array(MAP * MAP).fill(COLD), px = new Uint8Array(MAP * MAP), py = new Uint8Array(MAP * MAP);
            for (let j = 0; j < MAP; j++) for (let i = 0; i < MAP; i++) {
                let a = (i + .5) / MAP * 2 - 1, b = (j + .5) / MAP * 2 - 1; const c = 1 - abs(a) - abs(b); if (c < 0) { const q = (1 - abs(b)) * (a < 0 ? -1 : 1); b = (1 - abs(a)) * (b < 0 ? -1 : 1); a = q; } const l = hypot(a, b, c), x = a / l, y = b / l, z = c / l, at = j * MAP + i;
                for (let f = 0; f < faces.length; f++) { const {p, size, down, side, look} = faces[f], d = x * p[0] + y * p[1] + z * p[2]; if (d < .5) continue; const u = (x * side[0] + y * side[1] + z * side[2]) / size, v = (x * down[0] + y * down[1] + z * down[2]) / size; if (abs(u) >= 1 || abs(v) >= 1) continue; const I = floor((u + 1) / 2 * N), J = floor((v + 1) / 2 * N); if (!shade[(look * N + J) * N + I]) continue; who[at] = f; px[at] = I; py[at] = J; break; }
            }
            const grow = new Uint8Array(MAP * MAP); for (let i = 0; i < grow.length; i++) { const f = who[i]; grow[i] = f === COLD ? 250 : min(250, mouthOf((px[i] + .5) / N * 2 - 1, (py[i] + .5) / N * 2 - 1, LOOKS[faces[f].look]) * 34 + hash(f, 11) * 90); } // a change begins in the mouths, not in all at once
            const {coats, iris} = paints(), hot = new Uint32Array(8 * 8);
            FLAMES.forEach((c, k) => { for (let i = 0; i < 8; i++) hot[k * 8 + i] = word(i < 5 ? dark(rgb(c), .14 + i * .2) : rgb(c).map(v => round(mix(v, 236, (i - 4) * .16)))); });
            tables = {grow, shade, mouth, lid, eyeX, eyeY, faces, who, px, py, coats, hot, iris, wide: new Float32Array(FACES), lids: new Float32Array(FACES), turnC: new Float32Array(FACES), turnS: new Float32Array(FACES), small: new Float32Array(FACES), kinds: new Uint8Array(FACES), rowX: new Float32Array(H), colY: new Float32Array(W)};
            sheet = makeCanvas(W, H); image = sheet.getContext('2d').createImageData(W, H); out = new Uint32Array(image.data.buffer); flames = makeCanvas(W, H); glow = flames.getContext('2d').createImageData(W, H); blaze = new Uint32Array(glow.data.buffer); fire = new Uint8Array(FW * FH); warm = new Float32Array(FW * FH); heats = new Float32Array(FH);
        }

        /* Fire climbs, cools and leans, thirty times a second, in cells of three pixels. What falls off it glows a while. */
        function burn(t, calm, cool, coals) {
            for (const o of coals) { const R = o.r / 3 - 1, X = o.x / 3, Y = o.y / 3; for (let y = max(0, ceil(Y - R)); y < min(FH, Y + R); y++) { const w = sqrt(max(0, R * R - (y - Y) ** 2)); for (let x = max(1, ceil(X - w)); x < min(FW - 1, X + w); x++) fire[y * FW + x] = max(fire[y * FW + x], o.heat); } } // where it burns on
            const now = floor(t * (calm ? 6 : 30)); if (now === burnt) return; burnt = now;
            for (let y = 0; y < FH; y++) fire[y * FW] = fire[y * FW + FW - 1] = 0; // nothing cools the outermost cells
            for (let y = 0; y < FH - 2; y++) for (let x = 1; x < FW - 1; x++) { const i = y * FW + x, h = hash(x + now * 13, y), from = i + FW + (h < .3 ? -1 : h > .7 ? 1 : 0), v = max(fire[from], (fire[i + FW * 2] + fire[from]) >> 1); fire[i] = v > 9 ? max(0, v - (h * 34 | 0) - cool) : 0; }
        }
        function drop(ctx, s, gone) {
            for (let i = 0; i < embers.length; i++) {
                const e = embers[i]; e.t -= gone; if (e.t <= 0) { if (s.fire < .5 || s.calm) continue; const a = hash(i, burnt) * TAU; e.t = .7 + hash(burnt, i) * 1.4; e.x = s.x + cos(a) * s.r * .95; e.y = s.y + sin(a) * s.r * .95; e.vx = cos(a) * 16; e.vy = -14 - 20 * hash(i, burnt + 5); }
                e.vy += 62 * gone; e.x += e.vx * gone; e.y += e.vy * gone; ctx.fillStyle = FLAMES[(i + floor(e.t * 3)) & 7]; const z = e.t > .6 ? 2 : 1; ctx.fillRect(round(e.x), round(e.y), z, z);
            }
        }
        /* Every face has a time of its own: it opens its mouth, leans over, sinks in, and what comes up again is another one. */
        function stir(go, voice, calm) {
            const {faces, wide, lids, turnC, turnS, small, kinds} = tables;
            for (let f = 0; f < faces.length; f++) {
                const q = faces[f], open = .5 + .5 * sin(go * q.pace * 1.7 + q.phase) * cos(go * .31 + q.phase * 3); wide[f] = max(0, open * 1.25 - .28) * voice * 176; lids[f] = sin(go * q.pace + q.phase * 7) > .95 ? 0 : (.5 + .5 * open) * 150;
                const time = go / (7 + q.pace * 5) + q.phase, n = floor(time), k = time - n, sunk = calm ? 0 : smooth((k - .72) / .1) * (1 - smooth((k - .86) / .12)), lean = calm ? 0 : .3 * sin(go * .37 * q.pace + q.phase * 5) * smooth(sin(go * .23 + q.phase * 2) * 2);
                const z = 1 + sunk * .5; small[f] = sunk; turnC[f] = cos(lean) * z; turnS[f] = sin(lean) * z; kinds[f] = (q.look + n + (k > .8 ? 1 : 0)) % KINDS;
            }
        }

        /* ---------- What it wears ---------- One for each thing it does. Each says how bright a point is, and leaves the rest in P. */
        const shells = Array.from({length: 11}, (_, i) => { const y = 1 - (i + .5) / 11 * 2, q = sqrt(1 - y * y), a = i * 2.4; return {x: cos(a) * q, y, z: sin(a) * q, size: .32 + .24 * hash(i, 31), slant: (hash(i, 32) - .5) * 1.1, ux: 0, uy: 0, uz: 0, vx: 0, vy: 0, vz: 0}; });
        /* The hollow faces: each one has its forehead toward the eye, some more, some less. */
        function gather(ex, ey, ez) {
            for (const o of shells) { const d = ex * o.x + ey * o.y + ez * o.z; let x = d * o.x - ex, y = d * o.y - ey, z = d * o.z - ez; const l = hypot(x, y, z) || 1, c = cos(o.slant), q = sin(o.slant); x /= l; y /= l; z /= l; const a = y * o.z - z * o.y, b = z * o.x - x * o.z, e = x * o.y - y * o.x; o.vx = x * c + a * q; o.vy = y * c + b * q; o.vz = z * c + e * q; o.ux = a * c - x * q; o.uy = b * c - y * q; o.uz = e * c - z * q; }
        }
        const P = {u: 0, v: 0, z: 0, X: 0, Y: 0, Z: 0, cell: 0, x: 0, y: 0, round: 0, ink: 0, below: 0, hole: false}, is = {go: 0, shipX: 0, shipY: 0, voice: 0, load: 0, flatX: 0, flatY: 0, side: 1, tick: 0, dim: 1, slit: 0};
        const point = (kind, x, y) => x <= -1 || y <= -1 || x >= 1 || y >= 1 ? -1 : (kind * N + ((y + 1) / 2 * N | 0)) * N + ((x + 1) / 2 * N | 0), lit = (light, p) => light * (.42 + .72 * p.round);
        /* An eye of a face; it looks at the ship. Gives its light, or -1 where there is none. */
        function glance(c, far, p) {
            const {lid, eyeX, eyeY} = tables; if (lid[c] >= far) return -1; const gx = clamp((is.shipX - p.x) / 70, -1, 1) * 42, gy = clamp((is.shipY - p.y) / 90, -1, 1) * 34, ox = eyeX[c] - gx, oy = (eyeY[c] - gy) * .8;
            if (ox * ox + oy * oy < 1600) { p.ink = 5; return 0; } p.ink = 1; return .8 - lid[c] / 700;
        }
        /* Upright faces in rows, for the skins in which one face must be seen as one. Leaves which one it is in T. */
        const T = {id: 0, x: 0, y: 0};
        function row(p, wide) {
            const y = p.Y / wide + 8.5, j = floor(y), q = sqrt(max(.04, 1 - ((j - 8) * wide) ** 2)), x = Math.atan2(p.X, p.Z) * q / wide + 8 + (j & 1) * .5, i = floor(x); T.id = i * 7 + j * 31; T.x = (x - i) * 2 - 1; T.y = (y - j) * 2 - 1; return T;
        }
        const SKIN = {
            /* Flesh, one beside the other, each with the next one in its mouth. */
            crowd(p) {
                const {who, px, py, shade, mouth, lid, faces, wide, lids, turnC, turnS, small, kinds} = tables, mid = N / 2; let id = who[p.cell]; if (id === COLD) return .2 + .5 * p.round;
                const di = px[p.cell] - mid, dj = py[p.cell] - mid, sunk = small[id]; let I = di * turnC[id] - dj * turnS[id] + mid | 0, J = di * turnS[id] + dj * turnC[id] + mid | 0, kind = kinds[id], light = -1; p.ink = faces[id].ink;
                if (I < 0 || J < 0 || I >= N || J >= N || !shade[(kind * N + J) * N + I]) return .16 + .3 * p.round + .07 * sin(sqrt(di * di + dj * dj) * .9);
                for (; p.below < DEEP; p.below++) {
                    const c = (kind * N + J) * N + I, far = wide[id];
                    if (mouth[c] < far) {
                        const l = LOOKS[kind], o = far / 160, fx = ((I + .5) / N * 2 - 1) / (l.mw * o), fy = ((J + .5) / N * 2 - 1 - (l.my || .48)) / (l.mh * o); if (p.below === DEEP - 1 || far < 34 || mouth[c] > far * .8) { light = .02; break; }
                        id = (id * 7 + 31) % faces.length; kind = kinds[id]; p.ink = faces[id].ink; I = clamp((fx * .92 + 1) / 2 * N | 0, 0, N - 1); J = clamp((fy * .92 + 1) / 2 * N | 0, 0, N - 1); if (!shade[(kind * N + J) * N + I]) { light = 0; break; } continue;
                    }
                    light = glance(c, lids[id], p); if (light < 0) { light = shade[c] / 255; if (lid[c] < lids[id] + 22) light *= .5; } break;
                }
                return lit(light, p) * (1 - sunk * .5) - p.below * .1;
            },
            /* Mirrors, cold and square, in rows round the ball, with dark joints between them. In one of three somebody screams behind the glass. */
            tiles(p) {
                const {shade, mouth, lid} = tables, lat = (Math.asin(clamp(p.Y, -1, 1)) / PI + .5) * 11, row = floor(lat), many = max(3, round(20 * sin((row + .5) / 11 * PI))), lon = (Math.atan2(p.X, p.Z) / TAU + .5) * many, i = floor(lon), x = (lon - i) * 2 - 1, y = (lat - row) * 2 - 1, h = hash(i + 3, row * 7); p.ink = TILE;
                if (max(abs(x), abs(y)) > .8) return .04; const edge = x < -.52 || y < -.52 ? .16 : x > .56 || y > .56 ? -.12 : 0, flat = .34 + .34 * h + edge;
                if (h < .67 || edge) return lit(flat, p); const c = point(5 + (i & 1), x * 1.7, y * 1.7); return lit(c < 0 || !shade[c] ? flat : mouth[c] < 60 + 100 * is.voice || lid[c] < 130 ? .04 : .3 + shade[c] / 255 * .6, p);
            },
            /* One face with one eye. In its mouth a face, in whose mouth a face. One falls through them without end. */
            nest(p) {
                const {shade, mouth} = tables, big = 9, x = p.u * 1.02, y = p.v * 1.02, c = point(big, x, y), far = 40 + 118 * is.voice; p.ink = 0; if (c < 0 || !shade[c]) return .12 + .2 * p.round; if (mouth[c] >= far) return lit(shade[c] / 255 * .84 + .09 * sin(mouth[c] * .13 + 3 * p.u), p);
                const l = LOOKS[big], o = far / 160, one = LOOKS[10], m = one.mw, rest = one.my / (1 - m), fall = is.go * .42, n = floor(fall), k = m ** (fall - n); let fx = x / (l.mw * o) * k, fy = rest + ((y - l.my) / (l.mh * o) - rest) * k;
                for (p.below = 1; p.below < 6; p.below++) {
                    const i = point(10, fx, fy); if (i < 0 || !shade[i]) return .02; p.ink = [2, 3, 4, 1, 0][(n + p.below) % 5];
                    if (mouth[i] < 158) { fx /= m; fy = (fy - one.my) / m; continue; } const g = glance(i, 135, p); return g < 0 ? shade[i] / 255 * .92 - p.below * .03 : g;
                }
                return .02;
            },
            /* Cut in wood. There is nothing but the lines, and the lines are the scream, out of a mouth torn in three. */
            wood(p) {
                const {shade} = tables, mx = -.3 * is.side, x = p.u - mx, y = p.v - .34, d = sqrt(x * x / .62 + y * y / .5) / (.86 - .22 * sin(3 * Math.atan2(y, x) + 1.1 * is.side)), c = point(7, p.u - mx * .4, p.v * .98), dark = c < 0 || !shade[c] ? .5 : 1 - shade[c] / 255; p.ink = PAPER; if (d < .3 + .22 * is.voice) return d < .24 + .22 * is.voice ? 0 : 1.1;
                const ring = d * 6.5 + .3 * sin(Math.atan2(y, x) * 5 + d * 3) - is.go * .4; return ring - floor(ring) < .2 + .5 * dark ? .06 : .62 + .4 * p.round;
            },
            /* A skin with somebody behind it, who presses against it, and against the wall it hits. */
            press(p) {
                const {shade, mouth} = tables, f = row(p, .74), c = point(7 + (f.id & 1), f.x * .98, f.y * .98), h = hash(f.id, 3), push = (.3 + .7 * sin(is.go * (.6 + h) + h * 9) ** 2) * (1 - clamp((p.u * is.flatX + p.v * is.flatY) * 1.4)) * (.45 + .55 * is.voice); p.ink = HIDE;
                const deep = c >= 0 && shade[c] ? shade[c] / 255 - .52 : -.2, i = point(7 + (f.id & 1), f.x * .98 + .16, f.y * .98 + .16), relief = c >= 0 && mouth[c] < 50 + 90 * is.voice ? -.75 : deep * .8 + (c >= 0 && i >= 0 && shade[c] && shade[i] ? (shade[c] - shade[i]) / 255 * .9 : 0); return (.2 + .36 * p.round) + relief * push * (1.9 - is.dim * .7) + (relief * push > .3 ? .18 : 0); // where it is stretched the most it shines
            },
            /* A shell with openings. Through them one sees what is behind it. */
            holes(p) {
                p.ink = SHELL; const {voice, load} = is; let light = .7;
                for (const o of shells) {
                    if (p.X * o.x + p.Y * o.y + p.Z * o.z < .72) continue; const x = (p.X * o.ux + p.Y * o.uy + p.Z * o.uz) / o.size, y = (p.X * o.vx + p.Y * o.vy + p.Z * o.vz) / o.size; if (x * x + y * y > 2.4) continue;
                    const side = abs(x) - .4, tall = .3 + .22 * voice + .42 * load, d = min(sqrt((side / .23) ** 2 + ((y + .38 - side * .35) / (.17 + .08 * voice)) ** 2), sqrt((x / (.24 - .07 * load)) ** 2 + ((y - .16 - tall) / tall) ** 2));
                    if (d < 1) { p.hole = true; return d > .82 ? 1 : 0; } if (d < 1.5) light = d < 1.14 ? .32 : min(1, .92 + .1 * (x + y < 0 ? 1 : -1)); else light = min(light, .72 - .16 * max(0, 1 - abs(x * x + y * y - 1.7) * 3)); // lit edge, and a fold round the whole face
                }
                return lit(light, p);
            },
            /* Broken, and every piece shows a piece of it. */
            glass(p) {
                const {shade, mouth, lid} = tables, r = sqrt(p.u * p.u + p.v * p.v), w = TAU / 6; let a = Math.atan2(p.v, p.u) + is.go * .06 + 9 * TAU; a = abs(a % w - w / 2); const x = r * cos(a), y = r * sin(a), i = x * 2.7 + y * 1.7, j = y * 3.5 - x * 1.1 + .4, I = floor(i), J = floor(j), h = hash(I, J), up = i - I + j - J > 1, seam = min(i - I, j - J, abs(i - I + j - J - 1) * .7); p.ink = GLASS + floor(hash(I + (up ? 40 : 0), J) * 3); if (seam < .05 || a > w / 2 - .02) return .9;
                const c = point(8, (y + .07 * (h - .5)) / .5, (.52 - x + .12 * (hash(J, I) - .5)) / .5), flat = .3 + .4 * hash(I * 3 + (up ? 1 : 0), J); return lit(c < 0 || !shade[c] ? flat : mouth[c] < 60 + 100 * is.voice || lid[c] < 140 ? .02 : flat * .4 + shade[c] / 255 * .75, p) + .1 * p.z;
            },
            /* A picture without a station. Hold it still and nobody is there. */
            snow(p) {
                const {shade, mouth, lid} = tables, c = point(7, p.u * 1.05 + .12 * sin(is.go * 1.3), p.v * 1.05), k = is.tick, there = c >= 0 && shade[c] > 0, open = there && (mouth[c] < 60 + 100 * is.voice || lid[c] < 150); p.ink = SNOW;
                return hash(p.x >> (open ? 1 : 0), open ? p.y + k * 3 : there ? p.y - k : p.y) * .95 - (open ? .16 : 0) + (there ? .06 : 0);
            },
            /* All its faces run round and down into the middle, smaller and smaller. */
            whirl(p) {
                const {shade, mouth, lid} = tables, r = sqrt(p.u * p.u + p.v * p.v) + .02, l = Math.log(r) * 1.27, a = (Math.atan2(p.v, p.u) / TAU + 2) * 8 + l * 1.5 + is.go * .1, d = l + is.go * .24 + 40 + (floor(a) & 1) * .5, i = floor(a) % 8, j = floor(d), kind = 7 + ((i * 3 + j) & 1);
                p.ink = [3, 2, 4][(i + j) % 3]; const c = point(kind, (a - floor(a)) * 2.1 - 1.05, (d - j) * -2.1 + 1.05); if (c < 0 || !shade[c]) return .05 + .1 * p.round; return lit(mouth[c] < 50 + 90 * is.voice || lid[c] < 130 ? .04 : .12 + shade[c] / 255 * .8, p) * (.45 + .55 * min(1, r * 1.6));
            },
            /* Rings in rings, each turning its own way, each with one opening. They never stand right. */
            lock(p) {
                const r = sqrt(p.u * p.u + p.v * p.v) * 6.4, k = floor(r), f = r - k, a = (Math.atan2(p.v, p.u) / TAU + 3 + is.go * (k & 1 ? -.05 : .04) * (1 + hash(k, 4)) + hash(k, 5)) % 1, wide = .5 / (k + 2); p.ink = k & 1 ? 1 : 13;
                if (f < .16) return .03; if (a < wide) return p.hole = false, .02 + .12 * p.round; if (a < wide + .02 || a > .98) return .85; const tick = a * (k + 2) * 6 % 1 < .14 && f > .6; return lit(tick ? .1 : .34 + .22 * hash(k, 9) + (f < .34 ? .24 : f > .86 ? -.16 : 0), p);
            },
            /* A house at night. In some of its windows there is light, and in the light somebody stands and looks out. */
            windows(p) {
                const {shade, mouth, lid} = tables, y = Math.asin(clamp(p.Y, -1, 1)) * 3.1 + 9, j = floor(y), many = max(3, round(19 * sqrt(max(.03, 1 - ((j - 8.5) / 3.1 / 1.57) ** 2)))), x = (Math.atan2(p.X, p.Z) / TAU + .5) * many, i = floor(x), u = (x - i) * 2 - 1, v = (y - j) * 2 - 1, h = hash(i, j), on = smooth(sin(is.go * (.25 + .3 * h) + h * 40) * 2.4 + .1);
                p.ink = 4; if (abs(u) > .66 || v < -.76 || v > .7) return (abs(u) < .84 && v > .7 && v < .88 ? .42 : .13 + .12 * p.round) + .03 * ((p.x + p.y) & 1); if (abs(u) > .56 || v < -.66 || v > .6) return .04;
                const c = point(7 + (floor(h * 9) & 1), u * 1.5 + .3 * (h - .5), v * 1.35 - .25); if (c >= 0 && shade[c]) { if (on < .3 || mouth[c] < 40 + 80 * is.voice || lid[c] < 125) return on > .3 ? .02 : .07; p.ink = 11; return on * (.08 + shade[c] / 255 * .3); } p.ink = on > .3 ? 11 : 2; return .1 + on * .52;
            },
            /* A page written full. What it says does not matter: line by line it is crossed out. */
            page(p) {
                const y = p.v * 5.4 / (.55 + .45 * p.z) + 20.5, j = floor(y), v = y - j, x = p.u * 3.4 / (.55 + .45 * p.z) + 6 + hash(j, 1) * 3, word = floor(x), w = x - word, far = (is.go * .1 + hash(j, 2)) % 1, through = clamp(min(far * 3, (1 - far) * 6)) * 14; p.ink = PAPER;
                if (hash(j, 6) < .6 && x < through && abs(v - .52 - .05 * sin(x * 5 + j)) < .09) return .02; if (w > .1 && w < .86 && v > .14 && v < .9) { const n = floor(x * 9), i = x * 9 - n, h = hash(n, j), top = h > .75 ? .16 : .36, foot = h < .2 ? .88 : .7; if (v > top && v < foot && (i < .3 || abs(v - (h * 7 % 1 > .5 ? top + .06 : foot - .06)) < .06)) return .1; } return .56 + .3 * p.round;
            }
        };
        /* One point of the iris: which color and how bright, as a place in the table. The pieces turn slowly, the colors travel from the pupil outward. */
        function eye(name, ring, angle, top, dot, wild) {
            const e = EYES[name], sector = ((angle + is.go * .16) / TAU * e.n % e.n + e.n) % e.n, i = floor(sector), q = sector - i, an = abs(q - .5) * 2, loose = wild > .3 && hash(i + e.n, floor(is.go * 1.4 + i * .37)) < wild * .4; let to = ring * e.rings - (e.cut === 'facet' ? turned * e.go % 1 - 1 : 0);
            if (e.cut === 'star') to += an * 1.6; else if (e.cut === 'petal') to += 1.5 * sqrt(1 - an * an); else if (e.cut === 'slit') to += 2.4 * abs(sin(angle)) ** 3; else if (e.cut === 'facet') { const k = floor(to), up = an + to - k; to = k * 2 + (up > 1 ? 1 : 0) + (abs(up - 1) < .13 || an < .07 ? .05 : .6); } else if (e.cut === 'spiral') to += q; else if (e.cut === 'torn') to += an * 1.4 + (hash(floor(ring * 9 + is.go * 2), i) - .5) * 1.2;
            to += 60 + (loose ? 1.5 : 0) - (e.cut === 'facet' ? floor(turned * e.go + ring) : turned * e.go); const n = floor(to), part = to - n, hue = e.hues ? e.hues[(n + (loose ? 1 : 0)) % e.hues.length] : (n * 5 + floor(is.go * 2 + dot * .8)) % HUES;
            return hue * 4 + clamp(floor((1.12 - ring * .3 - (part < .14 ? .6 : 0)) * (.35 + .65 * top) * 4 + dot * .8), 0, 3);
        }
        let now = 'crowd', before = 'crowd', change = 1, turned = 0, atX = 0, atY = 0, slidAt = -9; const NONE = [];

        function paint(ctx, t, s) {
            if (!tables) cut(); const {hot, iris, rowX, colY, grow} = tables, {inks, deep} = coat(), calm = !!s.calm, go = calm ? t * .25 : t;
            const {r} = s, ix = round(s.x) - 90, iy = round(s.y) - 135, cx = s.x - ix, cy = s.y - iy, shipX = s.ship.x - ix, shipY = s.ship.y - iy; // it is painted where it is at home, and laid where it is now
            const long = s.long || 1, lean = s.lean || 0, LC = cos(lean), LS = sin(lean), thin = 1 / sqrt(long), buds = s.buds || [], voice = s.voice ?? .6, waver = (s.waver ?? 1) * (calm ? .4 : 1), burning = s.fire || 0;
            stir(go, voice, calm); if (s.skin && s.skin !== now) { before = now; now = s.skin; } change = s.change ?? 1; const guests = s.guests || NONE, second = s.second || null;
            Object.assign(is, {go, shipX, shipY, voice, load: s.load || 0, flatX: s.flat?.x || 0, flatY: s.flat?.y || 0, side: s.side || 1, tick: floor(t * (calm ? 4 : 15)), dim: 1 - (s.dim || 0), slit: now === 'holes' ? (s.load || 0) * change : 0});
            /* Everything it is swims, slowly in the middle and more at the rim. */
            for (let y = 0; y < H; y++) rowX[y] = waver * (2.2 * sin((y + iy) * .085 + go * 1.9) + 1.3 * sin((y + iy) * .19 - go * 2.7)); for (let x = 0; x < W; x++) colY[x] = waver * (2 * sin((x + ix) * .08 - go * 1.6) + 1.2 * sin((x + ix) * .21 + go * 2.3)); // counted on the picture, like the grain below: counted on the sheet both would jump whenever it moves on by a pixel
            const gone = clamp(t - last, 0, .1), dim = 1 - (s.dim || 0) * .5, slid = (ix !== atX || iy !== atY) && t - slidAt > .1, whole = t <= last || t - last > .1 || slid; last = t; atX = ix; atY = iy; if (whole) slidAt = t; turned += gone * (calm ? .25 : 1 + (s.wild || 0)); // dim: it goes dark before it moves fast, for a bright skin that rushes past would flash
            const A = cos(s.turn || 0), B = sin(s.turn || 0), C = cos(s.tilt || 0), D = sin(s.tilt || 0), lx = s.look?.x || 0, ly = s.look?.y || 0, lz = sqrt(max(.05, 1 - lx * lx - ly * ly)), hide = s.hide;
            const reach = ceil(buds.reduce((m, b) => max(m, sqrt(b.x * b.x + b.y * b.y) + b.r * 1.3), r) * max(long, thin, 1.1) + 8), x0 = max(0, floor(cx - reach)), x1 = min(W, floor(cx + reach)), y0 = max(0, floor(cy - reach)), y1 = min(H, floor(cy + reach));
            const ablaze = burning > .02; if (ablaze) burn(t, calm, s.cool || 3, s.coals || NONE); else if (burnt) { fire.fill(0); warm.fill(0); burnt = 0; }
            if (now === 'holes' || before === 'holes' && change < 1 || second?.skin === 'holes' || guests.some(o => o.skin === 'holes')) { const back = lz * A - lx * B; gather(lx * A + lz * B, ly * C - back * D, back * C + ly * D); }
            /* Every second row now, the others next time: that halves the work, and nobody sees a sixtieth of a second. All of them when the sheet has moved on. */
            odd ^= 1; for (let y = whole ? 0 : odd; y < H; y += whole ? 1 : 2) { out.fill(0, y * W, y * W + W); if (y < y0 || y >= y1) continue; for (let x = x0; x < x1; x++) {
                const ax = x + .5 - cx + rowX[y], ay = y + .5 - cy + colY[x], p = (ax * LC + ay * LS) / long, q = (ay * LC - ax * LS) / thin, bx = p * LC - q * LS, by = q * LC + p * LS; let w = r * r / (bx * bx + by * by + .01), f = w, all = w * w, main = all, bud = false, u = bx / r * all, v = by / r * all;
                for (let n = 0; n < buds.length; n++) { const b = buds[n], ex = bx - b.x, ey = by - b.y; w = b.r * b.r / (ex * ex + ey * ey + .01) * .8; f += w; w *= w; if (w > main) bud = true; u += ex / b.r * w; v += ey / b.r * w; } if (f < 1) continue;
                const at = y * W + x, l = sqrt(u * u + v * v) || 1;
                /* Its rim is always lit, so that one sees how large it is and where. */
                if (f < 2 && (f - 1) * r < l * 2.6) { const an = floor((Math.atan2(by, bx) / TAU + 1) * 8 + go * .5 + rowX[y] * .1) & 7; out[at] = hot[an * 8 + 6]; continue; }
                const d2 = 1 / f, k = sqrt(d2) / l; u *= k; v *= k; const z = sqrt(1 - d2), dot = DITHER[(y + iy & 3) << 2 | x + ix & 3], round_ = clamp(.5 - .42 * u - .5 * v) * .5 + z * .5; // the light comes from the upper left
                if (hide) { const ex = (x + .5 - cx - hide.x) / hide.w, ey = (y + .5 - cy - hide.y) / hide.h; if (ex * ex + ey * ey < .6) { out[at] = 0xff100814; continue; } } // the eye will lie here
                /* The skin: which face is here, and what of it. */
                const X = u * A + z * B, Z0 = z * A - u * B, Y = v * C - Z0 * D, Z = Z0 * C + v * D, m = abs(X) + abs(Y) + abs(Z); let a = X / m, b = Y / m; if (Z < 0) { const o = (1 - abs(b)) * (a < 0 ? -1 : 1); b = (1 - abs(a)) * (b < 0 ? -1 : 1); a = o; }
                const cell = min(MAP - 1, (b + 1) / 2 * MAP | 0) * MAP + min(MAP - 1, (a + 1) / 2 * MAP | 0), edge = (grow[cell] / 250 - .5) * .3;
                P.u = u; P.v = v; P.z = z; P.X = X; P.Y = Y; P.Z = Z; P.cell = cell; P.x = x; P.y = y; P.round = round_; P.ink = 5; P.below = 0; P.hole = false;
                /* Which skin: the one that leads, the one before it as long as that is not overgrown, a second leader on its own side, and guests. */
                let wears = now, line = 1; if (change < 1) { line = change * 262 - 8 - grow[cell]; if (line < 0) wears = before; line = abs(line) / 150; }
                if (second) { const d = u * second.x + v * second.y + edge - .1 - 1.4 * (1 - second.k); if (d > 0) wears = second.skin; line = min(line, abs(d)); }
                for (let n = 0; n < guests.length; n++) { const o = guests[n], d = 1 - u * o.x - v * o.y - z * o.z + edge * min(1, o.size * 4) - o.size; if (d < 0) wears = o.skin; if (o.size > .01) line = min(line, abs(d) * 1.6); }
                if (line < .034) { out[at] = inks[1]; continue; }
                let light = SKIN[wears](P); if (wears === 'wood' && now === wears && change < .9 && light < .2) { P.below = 0; light = SKIN[before](P); } // first the light lines come, and the old skin stays between them
                const {ink, below} = P; if (P.hole) { out[at] = light > 0 ? inks[5 * 8 + 2] : 0; continue; }
                light = (light - max(0, d2 - .8) * 1.9) * dim; // it is round: the rim is dark
                if (ablaze && wears === 'tiles') { const i = ((y + iy) / 3 | 0) * FW + ((x + ix) / 3 | 0); if (y + iy >= 0 && y + iy < H && x + ix >= 0 && x + ix < W) fire[i] = max(fire[i], burning * (170 + 80 * light) | 0); if (burning > .5 || dot + .5 < burning * 2) { const band = floor(a * 3 + y * .045 - go * 1.4 + 80) % 8; out[at] = hot[band * 8 + clamp(floor(3 - (1 - dim) * 4.4 + light / dim * (2.4 + dim) + dot), 0, 6)]; continue; } }
                out[at] = (below ? deep : inks)[ink * 8 + clamp(floor(light * 7.7 + dot), 0, 7)];
            } }
            /* Flames that sweep over a place stay below what counts as a flash. */
            if (ablaze) {
                const near = min(1, gone * 9); for (let j = 0, i = 0; j < FH; j++) { let most = 0; for (let x = 0; x < FW; x++, i++) { const v = warm[i] += (fire[i] - warm[i]) * near; if (v > most) most = v; } heats[j] = most; } const top = dim < .75 ? 3 : 6;
                for (let y = whole ? 0 : odd; y < H; y += whole ? 1 : 2) { const fy = max(0, (y - 1) / 3), j = min(FH - 2, fy | 0), ky = fy - j; if (heats[j] < 22 && heats[j + 1] < 22) { blaze.fill(0, y * W, y * W + W); continue; } for (let x = 0; x < W; x++) {
                    const fx = max(0, (x - 1) / 3), i = j * FW + min(FW - 2, fx | 0), kx = fx - (fx | 0), v = (warm[i] * (1 - kx) + warm[i + 1] * kx) * (1 - ky) + (warm[i + FW] * (1 - kx) + warm[i + FW + 1] * kx) * ky, at = y * W + x, heat = v + DITHER[(y & 3) << 2 | x & 3] * 44; if (v < 22 || heat < 36) { blaze[at] = 0; continue; }
                    blaze[at] = hot[(floor(y * .045 + heat * .012 + rowX[x] * .2 - go * 1.4 + 80) % 8) * 8 + min(top, heat / 36 | 0)];
                } }
                flames.getContext('2d').putImageData(glow, 0, 0); ctx.drawImage(flames, 0, 0);
            }
            sheet.getContext('2d').putImageData(image, 0, 0); ctx.drawImage(sheet, ix, iy); if (ablaze) drop(ctx, s, gone);
        }
        /* Each skin once in the dark, while the game still loads: what has never run stutters the first time. Call it until it says true. */
        let tried = 0; const stage = makeCanvas(W, H).getContext('2d');
        /* The eye. It is no part of the skin: nothing that happens to the ball bends it or covers it, and it never shuts. Where: x, y, w (half its width); aim: an angle, or it looks at the ship.
           Round it lie a dark line, a light lid and another dark line, so that it is seen on every skin. */
        let lens = null, lensImage, lensOut; const LW = 72, LH = 56;
        function gaze(t, s) {
            if (!lens) { lens = makeCanvas(LW, LH); lensImage = lens.getContext('2d').createImageData(LW, LH); lensOut = new Uint32Array(lensImage.data.buffer); }
            const {iris} = tables, {inks} = coat(), {w} = s, calm = !!s.calm, go = is.go, wild = calm ? 0 : s.wild || 0, dim = 1 - (s.dim || 0) * .5, white = (dim * 2 - 1 + (2 - dim * 2) * .42) * .8, lamp = 1.01 - (s.out || 0) * 1.02, second = s.second || null, open = TALL * (1 + (calm ? 0 : .04 * sin(t * 2.2)));
            const to = s.aim ?? Math.atan2(s.ship.y - s.y, s.ship.x - s.x), px = .2 * cos(to), py = .1 * sin(to);
            for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
                const at = y * LW + x, dx = x + .5 - LW / 2, dy = y + .5 - LH / 2, dot = DITHER[(y & 3) << 2 | x & 3], inside = k => { const g = 1 - (dx / (w + k * 1.4)) ** 2; return g > 0 && abs(dy) < (open * w + k) * g ** .8; };
                if (!inside(0)) { lensOut[at] = inside(1) ? 0xff08040c : inside(2.6) ? inks[clamp(floor((5.6 - dy / w) * dim + dot), 0, 7)] : inside(3.6) ? 0xff08040c : 0; continue; }
                const eu = dx / w, ev = dy / w, h = open * (1 - eu * eu) ** .8, rim = 1 - abs(ev) / h, top = ev < 0 ? clamp(rim * 3.2) : clamp(rim * 5), iu = eu - px, iv = ev - py, er = sqrt(iu * iu + iv * iv), an = Math.atan2(iv, iu);
                const pupil = is.slit ? sqrt((iu * (1 + 2.4 * is.slit)) ** 2 + (iv * (1 - .35 * is.slit)) ** 2) : er;
                if (pupil < .2 + .02 * sin(go * 2.1)) lensOut[at] = pupil > .17 ? inks[13] : er < .11 && er > .07 ? inks[14] : 0xff020103; // in the middle of it there is an O
                else if (er < .52) {
                    const ring = (er - .2) / .32, half = second ? iu * second.x + iv * second.y - 1.2 * (1 - second.k) : -1, name = half > 0 ? second.skin : change < 1 && ring > change * 1.1 ? before : now;
                    lensOut[at] = ring > lamp || er > .49 || second && abs(half) < .02 ? 0xff100814 : iris[eye((s.rest || 0) > .5 ? 'rest' : name, ring, an, top, dot, wild)];
                } else { const vein = abs(sin(an * 9 + 2.4 * sin(er * 9 + an * 3))) < .1 * (er - .4) * 3 ? .3 : 0; lensOut[at] = inks[8 + clamp(floor((.98 - er * .36 - vein) * (.25 + .75 * top) * white * 7.6 + dot), 0, 7)]; }
                const gx = iu + .17, gy = iv + .2; if (gx * gx + gy * gy < .004 || (gx + .1) ** 2 + (gy + .1) ** 2 < .0012) lensOut[at] = inks[15];
            }
            lens.getContext('2d').putImageData(lensImage, 0, 0); return {canvas: lens, x: round(s.x) - LW / 2, y: round(s.y) - LH / 2};
        }
        /* The same eye, small, for the forms in which it hides: into size x size pixels, r is the radius of its iris. ship and x, y say where it looks; light (0 to 1) how much of it can be seen;
           lids: as an almond of its own; without them only the ball, for whoever looks through a hole. */
        function peep(px, size, {t, r, x, y, ship, light = 1, lids = false}) {
            const {iris} = paints(), {inks} = coat(), was = [is.go, turned], mid = size / 2, to = Math.atan2(ship.y - y, ship.x - x), ox = round(cos(to) * r * .3), oy = round(sin(to) * r * .24), w = r * 1.75, h = r * 1.15, dim = v => (255 << 24 | (v >> 16 & 255) * light << 16 | (v >> 8 & 255) * light << 8 | (v & 255) * light) >>> 0; is.go = t; turned = t * .5;
            for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
                const at = j * size + i, dx = i + .5 - mid, dy = j + .5 - mid, dot = DITHER[(j & 3) << 2 | i & 3], g = 1 - (dx / w) ** 2, open = g > 0 ? h * g ** .8 : -1; px[at] = 0; if (lids ? abs(dy) > open + 1.2 : dx * dx + dy * dy > r * r * 2.6) continue; if (lids && abs(dy) > open) { px[at] = dim(inks[4]); continue; }
                const ux = dx - ox, uy = dy - oy, er = sqrt(ux * ux + uy * uy) / r; px[at] = dim(er < .3 ? er < .12 && r > 4 ? inks[13] : 0xff020103 : er < 1 ? iris[eye('rest', (er - .3) / .7, Math.atan2(uy, ux), 1, dot, 0)] : er < 1.14 ? 0xff100814 : inks[8 + clamp(floor(4.4 - er + dot), 0, 7)]);
            }
            [is.go, turned] = was;
        }
        function prepare() {
            const skin = SKINS[tried % SKINS.length], t = tried * 3; for (let i = 0; i < 10; i++) paint(stage, t + i / 60, {...idle(t, 1), x: 90, y: 112, r: 46, ship: {x: 90, y: 236}, skin, change: i / 9, guests: guests(t, skin, 1, i & 1), second: i > 6 ? {skin: 'crowd', x: 1, y: 0, k: 1} : null, fire: i > 4 ? 1 : 0});
            return ++tried >= SKINS.length * 3;
        }
        /* One that has come off and flies by itself: k says which color, open (0 to 3) how far it screams. A pink rim, like all that hurts. */
        const loose = [];
        function face(k, open) {
            if (!tables) cut(); const at = (k % 5) * 4 + open + (worn() ? 20 : 0); if (loose[at]) return loose[at]; const {shade, mouth, lid, eyeX, eyeY} = tables, size = 23, c = loose[at] = makeCanvas(size, size), ctx = c.getContext('2d'), inks = (worn() ? JADE : INKS)[[2, 3, 4, 9, 0][k % 5]]; // none is white, and its eyes are awake: no mask
            for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
                const fx = (x - 11) / 9.5, fy = (y - 11) / 9.5, i = point(10, fx, fy), d = hypot(fx, fy); if (i < 0 || !shade[i]) { if (d < 1.12) { ctx.fillStyle = d < 1.02 ? '#ff5c8c' : '#05030a'; ctx.fillRect(x, y, 1, 1); } continue; }
                ctx.fillStyle = mouth[i] < 70 + open * 30 ? '#05030a' : lid[i] < 165 ? hypot(eyeX[i], eyeY[i]) < 52 ? '#05030a' : '#d8f4f0' : inks[clamp(floor(shade[i] / 255 * 5.4 + 2.4), 0, 7)]; ctx.fillRect(x, y, 1, 1);
            }
            return c;
        }
        return {paint, gaze, peep, cut, prepare, face};
    }
    /* Where the eye lies on a ball of size r, as near to the wish as it can and still be whole inside the part that hurts whoever touches it. So nothing it hides can matter. */
    const TALL = .74, EDGE = 4;
    function seat(r, size, look) {
        const w = max(4, size * r), a = w + EDGE * 1.4, b = w * TALL * 1.04 + EDGE; let k = 1;
        for (; k > 0; k -= .05) { const x = abs(look.x) * r * k, y = abs(look.y) * r * k; if (hypot(x + a, y) < r * .9 && hypot(x, y + b) < r * .9 && hypot(x + a * .7, y + b * .6) < r * .9) break; }
        return {x: look.x * r * max(0, k), y: look.y * r * max(0, k), w, a, b};
    }
    /* How it is when nobody asks anything of it. wild: 0 to 1. Its eye wanders, its buds let go and come back. */
    function idle(t, wild = 0, calm = false) {
        const beat = 2.3 - wild * .9, n = floor(t / beat), k = t / beat - n, spot = i => ({x: .6 * sin(i * 2.4 + 1), y: .08 + .42 * sin(i * 3.7)}), move = smooth(k * beat / .22), a = spot(n), b = spot(n + 1);
        const look = calm ? {x: .1, y: 0} : {x: mix(a.x, b.x, move), y: mix(a.y, b.y, move)};
        const buds = [0, 1, 2, 3].map(i => { const long = 8.5 + i * 1.7, at = t / long + i * .37, m = floor(at), q = at - m, off = calm ? 0 : smooth((q - .35) / .2) * (1 - smooth((q - .72) / .2)) * (hash(m, i) < .5 + wild * .4 ? 1 : .35), away = hash(m, i + 20) * TAU + t * .12, reach = 22 + 9 * sin(t * .4 + i * 2) + off * 40; return {x: cos(away) * reach, y: sin(away) * reach * .9, r: 11 + 3 * sin(t * .5 + i) + (1 - off) * 3}; });
        return {look, buds, turn: .3 + t * .1, tilt: .35 * sin(t * .28), voice: .5 + .45 * sin(t * .9) ** 2 + wild * .15, waver: .6 + wild * .2, long: 1 + (calm ? 0 : .05 * sin(t * 2.7) + .03 * sin(t * 4.3) * wild)};
    }
    const SKINS = ['crowd', 'holes', 'press', 'wood', 'tiles', 'glass', 'nest', 'snow', 'whirl', 'lock', 'windows', 'page'];
    /* Other skins that come up out of single mouths. While something is going on they are small, and the leader keeps most of it; at rest (0 to 1) they wander into one another. wild: how often. */
    function guests(t, lead, wild = 0, rest = 0) {
        return [0, 1, 2].map(i => {
            const long = mix(3.4, 2.2, wild) * (1 + i * .23), at = t / long + i * .41, n = floor(at), k = at - n, late = hash(n, i) * .25, comes = hash(n, i + 5) < .45 + wild * .5, a = hash(n, i + 9) * TAU, q = .35 + .4 * hash(n, i + 13), other = SKINS.filter(v => v !== lead), busy = i < 2 && comes ? [.13, .07][i] : 0;
            return {skin: other[floor(hash(n, i + 17) * other.length)], x: q * cos(a), y: q * sin(a), z: sqrt(1 - q * q), size: mix(busy, .3 + .12 * i, rest) * smooth((k - late) / .28) * (1 - smooth((k - .76) / .24))};
        });
    }
    return {create, idle, guests, seat, SKINS};
});

/*
 * The picture of the Shell in its fight (rules: shooter-x2-shell.js). The parts are painted by js/shooter-shell-look.js, -mask.js and -cast.js.
 * Painting the mask takes longer than a picture may. So every face it can make is painted once, a few rows at a time, while the ship is still
 * under way or the tank is still shut: FACES. After that a face is only laid, with its cracks, and in two halves once it is broken.
 * draw, over, top, eye, bar: as with the other fights behind the glass. prepare() paints a little and says whether all is done.
 * back(ctx, t, calm): those who looked after it, in the picture at the very end.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2ShellLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, min, max, floor, round, hypot, PI} = Math, W = 180, H = 270, STRIP = 27, K = '#05030a', PINK = '#ff5c8c', PALE = '#f0e4be', DARK = '#020106';
    const FW = 116, FH = 140, STEPS = 6, REST = 6, HOLD = 4, SWAY = .3, PACE = 10, BUDGET = 2.2; // a face is FW x FH; so many steps lead to a mood; BUDGET: milliseconds a picture may spend on painting
    const ORDER = ['charming', 'bored', 'offended', 'pleading'], ART = {x: 90, y: 121}; // where the parts of the shell are cut: the middle of the mask in the pictures it was drawn for
    const there = (n, of) => { const k = n % (of * 2 - 2); return k < of ? k : of * 2 - 2 - k; }; // there and back again

    function create(brushes, R, voids) {
        const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
        const M = window.ShooterShellMask, Pixels = window.ShooterPixels, {clamp, ease, X, Y, SITES} = R, lerp = (a, b, k) => a + (b - a) * k;
        /* The second mask has quieter faces, and boredom is a quiet one on both. In a fight they are the warning, so these go a little beyond what was drawn. */
        const kits = []; let kit = null, shown = null, seenBody = null;
        const put = (ctx, c, x, y) => ctx.drawImage(c, round(x), round(y)), mid = (ctx, c, x, y) => ctx.drawImage(c, round(x - c.width / 2), round(y - c.height / 2));

        /* ---------- Faces ---------- */
        function open(kiln) {
            const n = kiln ? 1 : 0; if (kits[n]) return kits[n]; boards();
            const look = window.ShooterShellLook.create(canvas, {kiln}), {moods} = look, rest = M.mix(M.mix(moods.charming, moods.bored, .75), M.mix(moods.offended, moods.pleading, .5), .36), brush = M.create(), faces = new Map(), todo = [];
            const list = [['asleep']]; for (let i = 0; i < REST; i++) list.push(['rest', 0, i]); for (const name of ORDER) { for (let i = 1; i < STEPS; i++) list.push([name, i, 0]); for (let i = 0; i < HOLD; i++) list.push([name, STEPS, i]); }
            const spec = ([name, step, turn]) => name === 'asleep' ? {w: W, h: H, s: {x: 90, y: 129, size: 33, mood: moods.asleep, t: .9, wild: 1.2, light: 1.02, kiln}} : {w: FW, h: FH, s: {x: FW / 2, y: FH / 2, size: 50, mood: name === 'rest' ? rest : M.mix(rest, moods[name], ease(step / STEPS) * (kiln || name === 'bored' ? 1.4 : 1)), t: .6 + turn * SWAY, wild: 1, through: true, kiln}};
            const made = (key, b) => { b.edge(key[0] === 'asleep' ? M.WORDS.bottle[0] : undefined); faces.set(key.join(), b.px); };
            todo.push(...list.map(key => ({key})));
            const parts = look.parts; for (const broken of [false, true]) todo.splice(broken ? 9 : 1, 0, {run: () => parts.hall(broken)});
            const own = {look, parts, cast: look.cast, todo, faces, brush, spec, made, job: null, list, kiln,
                /* This face, now; if it is not there yet, it is painted at once. */
                face(name, step, turn) { const key = [name, step, turn], id = key.join(); let px = faces.get(id); if (!px) { const {w, h, s} = spec(key), b = M.board(w, h, canvas); look.mask.paint(b, s); made(key, b); px = b.px; } return px; }
            };
            own.asleep = () => { let px = faces.get('asleep'); if (!px) { const {w, h, s} = spec(['asleep']), b = M.board(w, h, canvas); look.mask.paint(b, s); made(['asleep'], b); px = b.px; } return px; };
            todo.push({run: () => breaks(own)}, {run: () => pieces(own)});
            return kits[n] = own;
        }
        /* Paints for a few milliseconds. True: there is nothing left to do. */
        function work(own, budget = BUDGET) {
            const until = performance.now() + budget;
            do {
                if (!own.job) { const next = own.todo.shift(); if (!next) return true; if (next.run) { next.run(); return false; } if (own.faces.has(next.key.join())) continue; const {w, h, s} = own.spec(next.key), b = M.board(w, h, canvas); own.job = {key: next.key, b, rows: own.brush.painting(b, s, PACE)}; }
                if (own.job.rows.next().done) { if (!own.faces.has(own.job.key.join())) own.made(own.job.key, own.job.b); own.job = null; }
            } while (performance.now() < until);
            return false;
        }

        /* ---------- What breaks ---------- All in the coordinates of ART, once for each mask */
        const CRACKS = [[92, 176, -1.9, 34, 3], [58, 160, -.9, 30, 14], [122, 158, -2.2, 34, 5], [104, 84, .7, 30, 21], [74, 70, 1.9, 32, 8], [126, 110, 2.6, 30, 31], [84, 140, -.4, 34, 44]];
        function breaks(own) {
            if (own.cuts) return own.cuts; const {parts} = own, whole = own.face('charming', STEPS, 0), b = M.board(W, H, canvas), ox = ART.x - FW / 2, oy = ART.y - FH / 2, solid = new Uint8Array(FW * FH);
            /* The outline without the holes in it: from the first to the last pixel of each row. */
            for (let y = 0; y < FH; y++) { let l = -1, r = -1; for (let x = 0; x < FW; x++) if (whole[y * FW + x]) { if (l < 0) l = x; r = x; } if (l >= 0) for (let x = l; x <= r; x++) { solid[y * FW + x] = 1; b.px[(y + oy) * W + x + ox] = whole[y * FW + x] || M.BLACK; } }
            const lines = CRACKS.map(([x, y, a, l, seed]) => { const was = b.px.slice(), list = []; parts.crack(b, x, y, a, l, seed); for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const at = (j + oy) * W + i + ox; if (b.px[at] !== was[at]) list.push(j * FW + i, b.px[at]); } b.px.set(was); return list; });
            /* Two halves: where each pixel of them comes from. -1 nothing, -2 the white of a fresh edge, -3 to -5 how thick the shell is. */
            const chip = (x, y) => hypot(x - 116, (y - 72) * 1.2) + 5 * (M.hash(floor(x / 4), floor(y / 4)) - .5) < 8, side = new Int8Array(FW * FH).fill(-1); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (solid[y * FW + x] && !chip(x + ox, y + oy)) side[y * FW + x] = x + ox < parts.seam(y + oy) ? 0 : 1;
            const halves = [0, 1].map(n => { const from = new Int32Array(FW * FH).fill(-1), mine = (x, y) => x >= 0 && y >= 0 && x < FW && y < FH && side[y * FW + x] === n; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const i = y * FW + x; if (mine(x, y)) { const edge = !mine(x - 1, y) && x && solid[i - 1] || !mine(x, y - 1) && y && solid[i - FW]; from[i] = edge && M.hash(x >> 1, y >> 1) > .22 ? -2 : i; continue; } for (let k = 1; k <= 3; k++) if (mine(x - k, y - round(k * .7))) { from[i] = -2 - k; break; } } return {from, b: M.board(FW, FH, canvas)}; });
            return own.cuts = {lines, halves, solid};
        }
        const THICK = [0, 0, M.WORDS.bone[7], M.WORDS.bone[5], M.WORDS.bone[3], M.WORDS.bone[2]];
        /* While the pieces move they are in shadow: fine bright patterns that slide along would flicker. SHADE: how much light is left. */
        const SHADE = [.8, .62, .48, .38], shade = (v, k) => v && (255 << 24 | (v >> 16 & 255) * k << 16 | (v >> 8 & 255) * k << 8 | (v & 255) * k) >>> 0;
        /* The pieces it opens into. They keep smiling. to: where a piece comes to rest, turn: how far round; the others fall. */
        const LAND = {0: [-46, -10, -.7], 2: [50, 8, .8], 3: [-34, 34, -.5], 7: [-38, 84, -1.1], 9: [42, 44, .82]}, BEHIND = [0, 2];
        function pieces(own) {
            if (own.pieces) return own.pieces; const px = own.face('charming', STEPS, 0), {solid} = breaks(own), ox = ART.x - FW / 2, oy = ART.y - FH / 2, id = new Int8Array(FW * FH).fill(-1), box = [];
            for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (solid[y * FW + x]) { const n = id[y * FW + x] = own.parts.near(x + ox, y + oy), o = box[n] ||= {l: 999, t: 999, r: 0, b: 0}; o.l = min(o.l, x); o.r = max(o.r, x); o.t = min(o.t, y); o.b = max(o.b, y); }
            return own.pieces = box.map((o, n) => {
                const w = o.r - o.l + 7, h = o.b - o.t + 7, b = M.board(w, h, canvas), mine = (x, y) => x >= 0 && y >= 0 && x < FW && y < FH && id[y * FW + x] === n;
                for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x + o.l - 2, v = y + o.t - 2; if (mine(u, v)) { b.px[y * w + x] = (!mine(u - 1, v) || !mine(u, v - 1)) && M.hash(u >> 1, v >> 1) > .3 ? THICK[2] : px[v * FW + u] || M.BLACK; continue; } for (let k = 1; k < 4; k++) if (mine(u - k, v - round(k * .7))) { b.px[y * w + x] = THICK[2 + k]; break; } }
                if (BEHIND.includes(n)) for (let i = 0; i < b.px.length; i++) if (b.px[i]) { const v = b.px[i], k = .62; b.px[i] = shade(v, k); }
                b.edge(); const shades = [b.show()]; for (const k of SHADE) { const d = M.board(w, h, canvas); for (let i = 0; i < b.px.length; i++) { const v = b.px[i]; if (v) d.px[i] = shade(v, k); } shades.push(d.show()); } const x = o.l - 2 + w / 2 - FW / 2, y = o.t - 2 + h / 2 - FH / 2; return {n, shades, x, y, side: x + ART.x < own.parts.seam(y + ART.y) ? 0 : 1};
            });
        }

        /* ---------- The mask ---------- */
        let plate, hole, eyeBoard, laid = ''; const boards = () => { if (!plate) [plate, hole, eyeBoard] = [[FW, FH], [29, 29], [29, 29]].map(([w, h]) => M.board(w, h, canvas)); };
        /* Which face it makes now. */
        function mood(s, t, calm) {
            const turn = floor(t * 4), [name, k] = s.end ? s.end.t < .45 && s.mood !== 'charming' ? [s.mood, s.warp * (1 - s.end.t / .45)] : ['charming', s.mood === 'charming' && s.end.t < .45 ? 1 : (s.end.t - .45) / .45] : [s.mood, s.warp], step = name ? floor(clamp(k) * STEPS + .001) : 0;
            return !step ? ['rest', 0, calm ? 0 : there(turn, REST)] : [name, step, step < STEPS || calm ? 0 : there(turn, HOLD)];
        }
        /* How far the halves are apart, 0 to 1. */
        const gap = (b, s) => b.phase < 2 ? 0 : s.end ? 1 : clamp((s.age - s.since) / 1.2) * (.3 + .7 * (1 - b.hp / b.maxHp)), slide = (n, k) => n ? [2 * min(1, k * 4) + 6 * k, -5 * k] : [-1 * min(1, k * 4) - 5 * k, 5 * k];
        function mask(ctx, b, s, t, calm) {
            const own = kit, face = mood(s, t, calm), many = b.phase === 2 || s.end ? CRACKS.length : floor((1 - b.hp / b.maxHp) * (CRACKS.length - .01)), id = `${own.kiln}${face}|${many}|${b.phase}`, bob = calm ? 0 : 2 * sin(t * .9), x = X - FW / 2, y = Y - FH / 2 + bob, {lines, halves} = breaks(own);
            if (id !== laid) {
                laid = id; plate.px.set(own.face(...face)); for (let n = 0; n < many; n++) { const list = lines[n]; for (let i = 0; i < list.length; i += 2) if (plate.px[list[i]]) plate.px[list[i]] = list[i + 1]; }
                if (b.phase < 2) plate.show(); else for (const h of halves) { const {px} = h.b, {from} = h; for (let i = 0; i < px.length; i++) { const f = from[i]; px[i] = f >= 0 ? plate.px[f] : f === -1 ? 0 : THICK[-f]; } h.b.edge(); h.b.show(); }
            }
            put(ctx, own.parts.once('dark inside', W, H, q => { for (let j = 50; j < 190; j++) for (let i = 36; i < 146; i++) { const v = (j - ART.y) / 62, r = abs(i - 90) / 46; if (abs(v) < 1 && r < M.wide(v)) q.put(i, j, 'ink', .1 + .1 * M.hash(i >> 2, j >> 2), 1); } }), 0, Y - ART.y + bob);
            if (b.phase < 2) { put(ctx, plate.canvas, x, y); const hurt = 1 - b.hp / b.maxHp, px = round(x), py = round(y), ex = round(X - 19) - 14, ey = round(Y - 11 + bob) - 14; lurk(ctx, t, calm, ex, ey, 6 + 2 * hurt, .55 + .4 * hurt, (i, j) => { const u = ex + i - px, v = ey + j - py; return u >= 0 && u <= 60 && v >= 0 && v < FH && night(plate.px[v * FW + u]); }); return; }
            const k = gap(b, s), shiver = calm || s.end ? 0 : round(sin(t * 2.1) * .7); halves.forEach((h, n) => { const [u, v] = slide(n, k); put(ctx, h.b.canvas, x + u + (n ? shiver : -shiver), y + v); });
            if (!s.end || s.end.t < .9) peek(own, s, t, calm, x + slide(0, k)[0] - shiver, y + slide(0, k)[1], halves[0].b);
            mended(ctx, own, b, s, k, bob);
        }
        /* Somebody's eye behind the hole. Only what the hole leaves of it is shown, and that lies over everything else. */
        let looked = '', holed = '', sunk = 0, slit = false;
        function peek(own, s, t, calm, x, y, half) {
            /* A lid that comes down leaves only a black slit: the eye goes to where that is, and looks through it. */
            if (holed !== laid) { holed = laid; const mx = round(FW / 2 - 19), my = round(FH / 2 - 8), count = fits => { let all = 0, sum = 0; for (let v = my - 9; v <= my + 9; v++) for (let u = mx - 9; u <= mx + 9; u++) if (fits(half.px[v * FW + u])) { all++; sum += v - my; } return [all, all && round(sum / all)]; }; slit = count(v => !v)[0] < 60; sunk = slit ? count(v => night(v, SLIT))[1] : 0; }
            const now = floor(t * (calm ? 4 : 12)), px = round(X - 19 + (calm ? 0 : 2.5 * sin(t * .8))) - 14, py = round(Y - 8 + sunk + (calm ? 0 : 1.5 * sin(t * .57))) - 14, dx = px - round(x), dy = py - round(y), id = `${now} ${dx} ${dy} ${laid}`;
            if (id !== looked) { looked = id; paintEye(now / 12, 9, 1, px + 14, py + 14); hole.px.set(eyeBoard.px); for (let j = 0; j < 29; j++) for (let i = 0; i < 29; i++) { const u = i + dx, v = j + dy; if (u < 0 || v < 0 || u >= FW || v >= FH || (slit ? !night(half.px[v * FW + u], SLIT) : half.px[v * FW + u]) || u > 60) hole.px[j * 29 + i] = 0; } hole.show(); }
            shown = {canvas: hole.canvas, x: px, y: py};
        }
        /* It is Void's eye, as pixels: reading them back out of a canvas would stop the graphics card. */
        const EYE = 29, seer = {x: 90, y: 220}; function paintEye(t, r, light, x, y, lids = false) { voids.body.peep(eyeBoard.px, EYE, {t, r, x, y, ship: seer, light, lids}); }
        /* Before the shell breaks the eye is behind the same hole already: a glimmer between two lids in the tank, more of it with every crack. It only shows where the mask is black. */
        function lurk(ctx, t, calm, x, y, r, light, black) { paintEye(calm ? t * .3 : t, r, light, x + 14, y + 14, !black); if (black) for (let j = 0; j < EYE; j++) for (let i = 0; i < EYE; i++) if (eyeBoard.px[j * EYE + i] && !black(i, j)) eyeBoard.px[j * EYE + i] = 0; eyeBoard.show(); ctx.drawImage(eyeBoard.canvas, x, y); }
        const night = (v, most = 40) => !v || (v & 255) * .21 + (v >> 8 & 255) * .72 + (v >> 16 & 255) * .07 < most, SLIT = 12;
        /* Two stitches and a strip of tape hold it at first; they give way one after the other. Then what the glove has put on. */
        function mended(ctx, own, b, s, k, bob) {
            const {string, clip, tape, once} = own.parts, left = s.end ? 0 : b.hp / b.maxHp, step = round(k * 6), at = Y - ART.y + bob, [lx, ly] = slide(0, step / 6), [rx, ry] = slide(1, step / 6);
            for (const [i, y, until] of [[0, 78, .55], [1, 126, .28]]) if (left > until) put(ctx, once(`stitch${i}${step}`, W, H, q => { const x = own.parts.seam(y), p = [x - 3 + lx, y + ly], r = [x + 5 + rx, y - 3 + ry]; string(q, [[p[0] + 4, p[1]], [r[0] - 4, r[1]]], .5); clip(q, ...p, 1); clip(q, ...r, -1); }), 0, at);
            if (left > .75) put(ctx, once('strip', W, H, q => tape(q, 53, 80, 97, 63, 10)), 0, at);
            s.sites.forEach((o, i) => { const n = o.taped ? 6 : ceil6(o.k); if (n && !s.end) put(ctx, once(`tape${i}${n}`, W, H, q => { const d = SITES[i][2], u = SITES[i][0] - 24 * d, v = SITES[i][1] + 9; tape(q, ...(d > 0 ? [u, v, u + 48 * n / 6, v - 20 * n / 6] : [u - 48 * n / 6, v - 20 * n / 6, u, v]), 10); }), 0, Y - ART.y + bob + 6); });
        }
        const ceil6 = k => Math.ceil(clamp(k) * 6);

        /* ---------- The tank ---------- */
        const FLAP = [0, 1, 2, 1], DIVE = 1; // on its way through it holds its wings still, as wide as what hurts: fluttering over a row of shots flickered
        function tank(ctx, b, s, t, calm) {
            const {parts, cast} = kit, {T} = parts, now = floor(t * (calm ? 6 : 12)) / 12, awake = s.awake;
            put(ctx, parts.hall(false), 0, 0); put(ctx, parts.inside(now, kit.asleep()), T.l, T.top + 1); put(ctx, parts.latchOver(), 113, 153); lurk(ctx, t, calm, 77 - 14, 124 - 14, 3.6, .62, null); parts.alive(ctx, t, 1); tubes(ctx, s, t, calm); // one eye of the sleeper is not asleep
            const away = 150 * ease(awake / 1.6); if (away >= 150) return; // they look after it like nurses, until it is woken
            const sway = calm ? 0 : 1; parts.shadow(ctx, 158 + away, 256, 20); parts.shadow(ctx, 20 - away, 256, 18); parts.shadow(ctx, 58 - away, 266, 54);
            put(ctx, cast.umbrella(1), -away, 31 + sway * sin(t)); put(ctx, cast.moth(calm ? 0 : FLAP[floor(t * 5) & 3]), 104 + away, 78 + 2 * sway * sin(t * 2)); put(ctx, cast.ladder(58, 10, 0), 132 + away, 198); put(ctx, cast.door(calm ? 0 : floor(t * 1.5) & 1), 3 - away, 213); put(ctx, cast.choir(3), 26 - away, 240);
        }
        /* A sleeve of glass in each pipe, with light on its way to the tank. That is what can be cut. */
        function tubes(ctx, s, t, calm) {
            for (const q of s.tubes) {
                const x = round(q.x) + (q.hurt > .05 && !calm ? 1 : 0), y = q.y, way = q.x < 90 ? 1 : -1;
                ctx.fillStyle = K; ctx.fillRect(x - 11, y - 7, 22, 14);
                if (q.cut) { ctx.fillStyle = '#08241a'; ctx.fillRect(x - 10, y - 5, 5, 10); ctx.fillRect(x + 5, y - 5, 5, 10); ctx.fillStyle = '#62a87c'; ctx.fillRect(x - 10, y + 2, 4, 2); ctx.fillRect(x + 6, y + 2, 4, 2); const n = calm ? 0 : floor(t * 9) % 9; ctx.fillRect(x - 7 * way, y + 4 + n, 2, 3); continue; }
                ctx.fillStyle = '#b98438'; ctx.fillRect(x - 10, y - 6, 3, 12); ctx.fillRect(x + 7, y - 6, 3, 12); ctx.fillStyle = '#f2d484'; ctx.fillRect(x - 10, y - 6, 1, 11); ctx.fillRect(x + 7, y - 6, 1, 11);
                ctx.fillStyle = '#0f3c2a'; ctx.fillRect(x - 7, y - 5, 14, 10); ctx.fillStyle = '#36805a'; ctx.fillRect(x - 7, y - 3, 14, 6);
                for (let i = 0; i < 3; i++) { const u = ((calm ? i * 5 : floor(t * 12 + i * 5)) % 14 + 14) % 14; ctx.fillStyle = '#dcf4cc'; ctx.fillRect(way > 0 ? x - 7 + u : x + 6 - u, y - 1, 2, 2); }
                ctx.fillStyle = '#9ccfa0'; ctx.fillRect(x - 7, y - 5, 14, 1); if (q.hp < q.full * .67) { ctx.fillStyle = K; ctx.fillRect(x - 2, y - 5, 1, 4); ctx.fillRect(x - 1, y - 2, 1, 3); } if (q.hp < q.full * .34) { ctx.fillStyle = K; ctx.fillRect(x + 3, y - 4, 1, 5); ctx.fillRect(x + 2, y, 1, 4); }
            }
        }
        /* The glass has given way: the water sinks, splinters fall, and what hung in it comes nearer. */
        function sinking(ctx, s, t, calm) {
            const {parts} = kit, {T} = parts, k = s.drain, low = round(lerp(T.top, H, ease(k))); put(ctx, parts.hall(true), 0, 0);
            if (k < 1) { ctx.drawImage(parts.hall(false), 0, low, W, H - low, 0, low, W, H - low); if (low < T.low - 2) { const c = parts.inside(floor(t * 12) / 12, null), from = low - T.top; ctx.drawImage(c, 0, from, c.width, c.height - from, T.l, low + 1, c.width, c.height - from); ctx.fillStyle = '#9ccfa0'; ctx.fillRect(T.l, low, T.r - T.l, 1); } }
            parts.alive(ctx, calm ? t * .4 : t, .56);
            if (k > 0 && k < 1) for (let i = 0; i < 18; i++) { const u = M.hash(i, 3), y = T.top + 118 * M.hash(i, 4) + 190 * k * k + 14 * k, x = T.l + 88 * u + (u - .5) * 60 * k, z = 2 + floor(3 * M.hash(i, 5)); ctx.fillStyle = K; ctx.fillRect(round(x) - 1, round(y) - 1, z + 2, z + 3); ctx.fillStyle = i & 1 ? '#62a87c' : '#36805a'; ctx.fillRect(round(x), round(y), z, z + 1); }
        }

        /* ---------- Those who look after it ---------- */
        /* Lights close in on the place where shots will come out, as everywhere in this game. */
        function lights(ctx, x, y, p, calm) { const far = round(3 + (1 - p) * 8); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + (calm ? .785 : p * 2), u = round(x + cos(a) * far), v = round(y + sin(a) * far); ctx.fillStyle = K; ctx.fillRect(u - 2, v - 2, 4, 4); ctx.fillStyle = '#ffe066'; ctx.fillRect(u - 1, v - 1, 2, 2); } }
        const MUZZLES = {door: () => [[0, 12]], ladder: o => [[0, 22], [-o.side * 17, 22], [-o.side * 34, 22]], umbrella: () => [[-16, -8], [16, -8]], choir: () => [[-23, 6], [-4, 6], [15, 6]], moth: () => []};
        function helper(ctx, o, t, calm) {
            const {cast} = kit, gone = o.state === 'gone' && o.at > 0, tell = o.state === 'tell', p = tell ? o.at / o.wait : 0, act = o.state === 'act', shake = calm ? 0 : (o.hurt > .05 ? 1 : 0) + (tell ? round(sin(o.t * 18) * p) : 0), sway = calm ? 0 : 1, x = o.x + shake, y = o.y, back = gone;
            if (o.way && !gone) { const from = act ? clamp(o.at / o.lasts) : 0; for (let k = from + .02; k < 1; k += .035) { const [u, v] = R.along(o.way, k); if (tell && k > p * 1.8) break; if (v < STRIP + 4) continue; ctx.fillStyle = K; ctx.fillRect(round(u) - 2, round(v) - 2, 4, 4); ctx.fillStyle = PINK; ctx.fillRect(round(u) - 1, round(v) - 1, 2, 2); } }
            const lit = o.state === 'come' ? cast.shaded : draw => draw(); // whoever joins them steps out of the shadow: bright things coming in over a row of shots flickered
            if (o.kind === 'door') mid(ctx, lit(() => cast.door(o.state === 'come' && !calm ? floor(o.t * 5) & 1 : 0, back)), x, y + sway * sin(o.t * 1.6));
            else if (o.kind === 'ladder') mid(ctx, lit(() => cast.ladder(58, (tell || act ? -14 : -4) * o.side, calm ? 0 : floor(o.t * (tell ? 9 : 3)) % 6)), x, y);
            else if (o.kind === 'moth') mid(ctx, lit(() => cast.moth(calm ? 0 : act || gone ? DIVE : FLAP[floor(o.t * 6) & 3], back || act)), x, y + (act ? 0 : 3 * sway * sin(o.t * 2.2)));
            else if (o.kind === 'umbrella') mid(ctx, lit(() => cast.umbrella(1, back)), x, y + 2 * sway * sin(o.t * 1.4));
            else if (o.kind === 'choir') mid(ctx, lit(() => cast.choir(gone ? 3 : act ? min(2, o.n) : tell ? calm ? 1 : floor(o.t * 7) % 3 : 3)), x, y);
            else mid(ctx, lit(() => cast.palm()), x, y + sway * sin(o.t * 9) * (o.state === 'tape' ? 1 : 0));
            if (tell) for (const [u, v] of MUZZLES[o.kind](o)) lights(ctx, o.x + u, o.y + v, p, calm);
        }

        /* ---------- The end ---------- */
        /* It opens like an egg: the pieces part, and somebody is in there who has not been seen yet. */
        function opening(ctx, b, s, t, calm) {
            const e = s.end.t, k = ease((e - .9) / 2.2), list = pieces(kit), far = gap(b, s), body = voids.body, V = window.ShooterX2Void;
            const dark = round(SHADE.length * min(ease(e / .8), 1 - .5 * ease((e - 3) / 1))), lay = q => { const c = q.shades[dark], to = LAND[q.n], [u, v] = slide(q.side, far), x = X + q.x, y = Y + q.y; if (to) { const swing = calm ? 0 : k * 1.5 * sin(t * .7 + q.n); Pixels.turned(ctx, c, x + lerp(u, to[0], k), y + lerp(v, to[1], k) + swing, to[2] * k * (kit.kiln && q.n === 9 ? .12 : 1)); return; } const f = max(0, e - .9 - .06 * q.n), py = y + v + 110 * f * f; if (py < H + 40) Pixels.turned(ctx, c, x + u + q.x * f * .5, py, calm ? 0 : f * (q.x < 0 ? -.8 : .8)); };
            for (const q of list) if (BEHIND.includes(q.n)) lay(q);
            const g = V.idle(s.age, 0, calm), r = 42, by = lerp(Y, 104, k), seat = V.seat(r, .54, {x: 0, y: 0}), ship = {x: b.ship ?? 90, y: 220}, ex = X + seat.x, ey = by + seat.y;
            body.paint(ctx, s.age * .5, {...g, x: X, y: by, r, ship, look: {x: seat.x / r, y: seat.y / r}, hide: {x: ex - X, y: ey - by, w: seat.w, h: seat.w * .7}, buds: [], skin: 'crowd', change: 1, guests: [], calm, dim: 1 - k * .6});
            for (const q of list) if (!BEHIND.includes(q.n)) lay(q);
            /* Its eye opens when there is room for it, and shuts again before the picture ends. */
            const lid = min(ease((e - 1.7) / .9), 1 - ease((e - R.OPENS + .75) / .5)); if (lid > .04) { const eye = body.gaze(s.age, {x: ex, y: ey, w: seat.w, ship, rest: 1, calm}); shown = {...eye, lid}; }
        }

        /* ---------- One picture ---------- */
        function draw(ctx, b, t, calm) {
            const s = b.wake; shown = null; if (!s) return; seer.x = b.ship ?? 90; kit = open(s.kiln); work(kit); const age = calm ? s.age * .5 : s.age;
            if (!b.phase) { tank(ctx, b, s, age, calm); return; }
            sinking(ctx, s, age, calm); const near = ease(s.drain);
            if (s.drain < 1) { const px = kit.face('rest', 0, 0), dark = round(4 * min(1, near * 5, (1 - near) * 5)), id = `near${dark}${s.kiln}`; if (laid !== id) { laid = id; const k = dark ? SHADE[dark - 1] : 1; for (let i = 0; i < px.length; i++) plate.px[i] = shade(px[i], k); plate.show(); } const z = lerp(.66, 1, near), w = round(FW * z), h = round(FH * z); ctx.drawImage(window.ShooterPixels.sized(plate.canvas, w, h, laid), round(X - w / 2), round(lerp(129, Y, near) - h / 2)); lurk(ctx, age, calm, round(lerp(77, X - 19, near)) - 14, round(lerp(124, Y - 11, near)) - 14, lerp(3.6, 5, near), .62, null); }
            else if (s.end && s.end.t >= .9) opening(ctx, b, s, age, calm); else mask(ctx, b, s, age, calm);
            for (const o of s.crew) if (o.kind !== 'glove') helper(ctx, o, t, calm); for (const o of s.crew) if (o.kind === 'glove') helper(ctx, o, t, calm);
        }
        function over(ctx, b, t, calm) {
            const s = b.wake; if (!s) return; if (s.end) { Pixels.veil(ctx, DARK, ease((s.end.t - R.OPENS + 1.7) / 1.2), 0, STRIP + 1, W, H - STRIP - 1); return; }
            if (s.wordT > 0 && s.word) window.ShooterLetters.write(ctx, s.word, b.phase ? 90 : 22, b.phase ? 36 : 190, PALE);
        }
        function top(ctx) { if (!shown) return; const {canvas: c, x, y, lid = 1} = shown; if (lid >= 1) { ctx.drawImage(c, x, y); return; } const h = max(1, round(c.height * lid)), from = (c.height - h) >> 1; ctx.drawImage(c, 0, from, c.width, h, x, y + from, c.width, h); }
        function bar(ctx, b, t, calm) {
            const part = clamp(b.hp / b.maxHp), all = !b.phase ? 1 : b.phase === 1 ? .5 + part / 2 : part / 2; ctx.fillStyle = K; ctx.fillRect(0, 0, W, STRIP); ctx.fillStyle = '#231d3a'; ctx.fillRect(0, STRIP, W, 1); ctx.fillStyle = '#3c3854'; ctx.fillRect(18, 4, 144, 2); ctx.fillStyle = PINK; ctx.fillRect(18, 4, round(144 * all), 2); ctx.fillStyle = K; ctx.fillRect(89, 4, 1, 2);
            window.ShooterLetters.write(ctx, 'THE SHELL', 90, 17, '#e8ecff', {size: 2, edge: K});
        }
        /* The very end of all: they are back, and stay in the picture until it is turned off. */
        function back(ctx, t, calm) {
            const {cast} = kit || open(false), far = 90 * (1 - ease(t / 1.1)), step = calm || t > 1.1 ? 0 : 1, wave = calm ? 0 : sin(t * 3);
            put(ctx, cast.door(step * (floor(t * 5) & 1)), 6 - far, 208); put(ctx, cast.choir(calm ? 3 : floor(t * 3) % 3), 34 - far, 238); put(ctx, cast.ladder(58, 10, step * (floor(t * 5) % 6)), 130 + far, 188); put(ctx, cast.moth(calm ? 0 : FLAP[floor(t * 6) & 3]), 122 + far, 52 + 2 * wave); put(ctx, cast.umbrella(1), 10 - far, 44 + wave);
        }
        /* Which mask it will be is only known when the fight begins, so both are made ready. */
        const prepare = () => work(open(false), 6) && work(open(true), 6);
        return {draw, over, top, eye: () => shown, bar, back, prepare};
    }
    return {create};
});

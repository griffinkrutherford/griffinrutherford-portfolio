/*
 * How the last two forms of Void are shown: the eye by itself (js/shooter-gaze.js) and the black hole it becomes (js/shooter-x2-hole.js). Rules: shooter-x2-end.js.
 * One floor lies under both, so that nothing is cut between them. What is announced has dashes round it, as in Void's own fight. In the calmer picture the floor stands still, nothing is torn, doubled or drawn long.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2EndLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, min, max, floor, round, hypot, atan2, exp, PI} = Math, TAU = PI * 2, W = 180, H = 270, K = '#05030a', PINK = '#ff5c8c', PALE = '#ffc4d8', BONE = '#e8dec4', MINT = [120, 220, 184], TOP = 28;
    const GLYPH = {L: '10 10 10 10 10 10 11', o: '000 000 111 101 101 101 111', v: '000 000 101 101 101 101 010', e: '000 000 111 101 111 100 111', l: '1 1 1 1 1 1 1', y: '000 000 101 101 101 111 001 111', '.': '0 0 0 0 0 0 1', S: '111 100 100 111 001 001 111', t: '010 010 111 010 010 010 011', a: '000 000 111 001 111 101 111', s: '000 000 111 100 111 001 111', u: '000 000 101 101 101 101 111', r: '000 000 111 100 100 100 100', ' ': '00'};

    function create(brushes, F) {
        const Gaze = window.ShooterGaze, Hole = window.ShooterX2Hole, {trace} = window.ShooterX2VoidLook, acts = window.ShooterX2VoidActs, {clamp, ease, hash} = Hole, mix = (a, b, k) => a + (b - a) * k, canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
        let art = null, shown = false, fight = null, seen = 0, S = null, crumbs = null, frame = 0;
        const sheet = () => { const c = canvas(W, H), ctx = c.getContext('2d'), image = ctx.createImageData(W, H); return {canvas: c, ctx, image, bytes: image.data, words: new Uint32Array(image.data.buffer), put() { ctx.putImageData(image, 0, 0); }}; };
        const make = () => ({gaze: Gaze.create(W, H), hole: Hole.create(W, H), ground: sheet(), eye: sheet(), pieces: new Map()});
        const fresh = () => ({lx: 0, ly: 0, vx: 0, vy: 0, spin: .3, sv: 0, rush: 0, rv: 0, tear: 0, seed: 1, phase: 0, run: 0, hue: 0, shift: 0, drift: 0, pup: .25, hits: 0, past: [], dust: null, junk: null, glow: 0, fed: 0});
        const dots = (ctx, x, y, w = 1, h = w) => { if (y >= TOP) ctx.fillRect(round(x), round(y), w, h); };

        /* ---------- The eye ---------- What its body does comes from the rules; these are its nerves. */
        const jerk = (u, rate, salt, long) => { const n = floor(u * rate), h = hash(n, salt), from = (n + h * .7) / rate; return h > .35 && u > from && u < from + long * (.5 + hash(n, salt + 1)) ? n + 1 : 0; };
        function look(b, s, dt, calm, {small = 1, live = 1, glow = 0, bare = 0, open = 1} = {}) {
            const p = s.body || F.still(s.x, s.y), t = s.age, ship = {x: b.ship ?? 90, y: 225}, worn = s.wild || 0, d = (calm ? .15 : 1) * (.7 + .5 * worn) * live, mood = calm ? .4 : 1, act = s.eye?.act, plan = act?.plan, hit = s.struckAt;
            if (hit && hit.count !== S.hits && s.eye) { S.hits = hit.count; S.vx += hit.c * 300; S.vy += hit.s * 210; S.sv = (S.hits % 2 ? 1 : -1) * (calm ? .3 : 1.5 + 1.2 * worn); S.rv = calm ? .1 : 1.2 + worn; S.tear = calm ? 0 : .34 + .3 * worn; S.seed = S.hits * 3 + 1; }
            S.tear *= exp(-dt / (.13 + .25 * worn)); S.sv *= exp(-dt * 1.6); S.rv *= exp(-dt * 1.4); const big = s.floor || 0, a = s.eyeAt ?? atan2(ship.y - p.y, ship.x - p.x), far = s.aside ? 17 : 11;
            const wx = far * cos(a) * live * small, wy = 8 * sin(a) * live * small; for (let q = dt; q > 0; q -= .017) { const e = min(q, .017); S.vx += ((wx - S.lx) * 560 - S.vx * 17) * e; S.vy += ((wy - S.ly) * 560 - S.vy * 17) * e; S.lx = clamp(S.lx + S.vx * e, -19, 19); S.ly = clamp(S.ly + S.vy * e, -12, 12); }
            S.spin += dt * (S.sv + .12 * mood); S.rush += dt * (S.rv + .35 * mood) * (1 - .5 * big); S.phase += dt * 6 * mood; S.hue += dt * (calm ? .4 : 1.1); const race = plan ? 1 : 0; S.run += dt * (race ? 5 : s.aside ? -3.4 : 1.1 + 2 * worn) * (calm ? .5 : 1); S.pup += ((s.aim ? .17 : race ? .2 : .26) - S.pup) * min(1, dt * 12); S.glow += (glow - S.glow) * min(1, dt * .8);
            const jn = jerk(t, 5.3, 1, .07), jy = jerk(t, 4.1, 3, .05), fl = jerk(t, 2.3, 5, .3), un = jerk(t, 1.7, 9, .22), sh = jerk(t, 2.9, 13, .06), jit = d > .12, skins = Gaze.SKINS, n = floor(t / 1.9), skin = v => bare ? 'none' : skins[(v * 2 + 10 + floor(hash(v, 2) * 2)) % 5], w = big > 0 ? p.w * (330 / p.w) ** big : p.w * small, h = big > 0 ? p.h * (300 / p.h) ** big : p.h * small, leg = plan?.legs.find(l => l.t1 > act.t - F.WARN[b.game?.level ?? 1] - .3);
            return art.gaze.rest({...p, x: mix(p.x, 90, big), y: mix(p.y, 112, big), w, h, t, top: TOP, look: [S.lx + (jn && jit ? round((hash(jn, 20) - .5) * 6 * min(1, d)) : 0), S.ly + (jy && jit ? round((hash(jy, 21) - .5) * 5 * min(1, d)) : 0)], iris: mix(19 * small, 92, big), pupil: S.pup + .05 * big, tiltX: -S.lx / 19 * .62 * (1 - big), tiltY: mix(-S.ly / 12 * .5, 1.02, big), floor: big, shear: clamp(S.sv * .13, -.5, .5) * (1 - big), spin: S.spin, rush: S.rush, hue: S.hue,
                wave: (calm ? 0 : 1.1 + .5 * worn) * live, phase: S.phase, tear: S.tear, seed: S.seed, shiver: sh && jit && !calm ? sh : 0, open: open * (1 - .96 * (s.lid || 0)), side: hash(fl, 30) < .5 ? -1 : 1, flutter: fl && jit ? 7 * min(1, d) * abs(sin(t * 9)) : 0, under: un && jit ? 5 * min(1, d) * abs(sin(t * 8)) : 0, skin: skin(n), before: skin(n - 1), change: ease((t - n * 1.9) / .6), glow: S.glow, /* it flies in shadow, with fewer threads: rim, iris, folds and rim again pass within half a second */ dim: (1.3 + .3 * clamp((s.twice || 0) * 2 - 1)) * clamp(hypot(p.x - (S.px ?? p.x), p.y - (S.py ?? p.y)) / 5),
                threads: big > .12 ? null : {many: (.35 + .5 * worn) * (1 - .6 * clamp(hypot(p.x - (S.px ?? p.x), p.y - (S.py ?? p.y)) / 5)), run: S.run, sway: (calm ? .6 : 1.5) * live, torn: .3 * worn * live, settle: 1 - live, toward: leg ? {x: leg.c, y: leg.s, k: 1} : null, one: s.aim ? {color: 2, k: clamp(s.aim.sure + .4), x: cos(s.aim.a) * 90, y: sin(s.aim.a) * 90} : null, ripple: s.touched && t - s.touched.age < .7 && live > .5 ? {x: s.touched.x - p.x, y: s.touched.y - p.y, age: t - s.touched.age} : null, twice: s.twice > .3 && !calm && !away(s)}});
        }
        /* The way through a ring that has not come yet: two lines of dashes. */
        function gates(ctx, s, calm) {for (const o of s.areas) if (o.kind === 'gate') for (const side of [-1, 1]) { const line = []; for (let d = s.hole ? s.hole.r + 8 : max(44, o.r); d < (s.hole ? o.r : 200); d += 8) { const a = acts.laneAt(o, d) + side * acts.laneWide(o, d) / d; line.push([o.x + cos(a) * d, o.y + sin(a) * d]); } if (line.length > 1) trace(ctx, line, .7, false, s.hole || o.order || calm ? 0 : s.age, !!o.order); }} // round the hole the dashes stand still: they lie close to the ship, and running they would flicker
        /* On its way: then its threads are single and the mint ring is gone, or they would flicker. Before it leaves the ring has shown which one is real, and the false one stays the darker. */
        const away = s => { const o = s.eye?.act; return !!o?.plan && o.t > o.length - o.plan.end - .1 && o.t < o.length - .4; };
        const paintEye = pose => { art.eye.words.fill(0); art.gaze.eye(art.eye.bytes, pose); art.eye.put(); shown = true; };
        /* What Void wore falls off in crumbs. It is taken from its last picture. */
        function shed(ctx, b, s, t, calm, one) {
            const d = one.drawn, r = s.r + 14, list = []; if (!d) return []; for (let y = -r; y < r; y += 4) for (let x = -r; x < r; x += 5) { const X = round(s.x + x), Y = round(s.y + y); if (X < 0 || Y < TOP || X > W - 5 || Y > H - 4 || hypot(x, y) > r) continue; list.push({x: X, y: Y, late: .1 + .8 * hash(X, Y) + .35 * (1 - clamp((Y - 30) / 130))}); } return list;
        }
        function drawCrumbs(ctx, s) { if (!crumbs) return; const t = s.since; if (t > 2.6) { crumbs = null; return; } for (const c of crumbs.list) { const o = max(0, t - c.late), y = c.y + round(o * o * 340); if (y < H && o < 1) ctx.drawImage(crumbs.canvas, c.x, c.y, 5, 4, c.x, y, 5, 4); } }

        function ground(s, h, calm, light) { const g = art.ground; art.hole.place(g.bytes, {x: h.x, y: h.y, r: h.r, pull: h.pull, light, calm, t: S.phase / 6, shift: S.shift, sway: calm ? 0 : 1.6 * (1 - clamp(h.pull * 2)) + S.drift, top: TOP, half: true}); if (!S.opaque) { S.opaque = true; } return g; }
        const FLATLY = {x: 90, y: 118, r: 0, pull: 0};
        function drawEye(ctx, b, s, dt, calm) {
            S.shift += dt * (calm ? 0 : .16); S.drift += (((s.aside ? 9 : 0) + S.tear * 7) * (calm ? 0 : 1) - S.drift) * min(1, dt * 9);
            const small = s.fresh ? clamp(1 - b.entering * 1.6 + .02, .05, 1) : .66 + .34 * ease((s.since - .7) / 1.2), pose = look(b, s, dt, calm, {small, open: s.fresh ? ease(1 - b.entering * 1.5) : 1}), g = pose.floor > .98 ? art.ground : ground(s, FLATLY, calm, 0), legs = s.areas.filter(o => o.kind === 'leg');
            for (const o of [...legs].reverse()) { const near = o.order < 1, c = near ? [214, 150, 178] : o.order < 2 ? [132, 92, 124] : [92, 66, 94], l = o.leg; if (l.n) art.gaze.outline(g.bytes, art.gaze.rest({...o.pose, top: TOP}), c, near ? 4 : 6, near && !calm ? floor(s.age * 14) : 0); const d = hypot(l.x1 - l.x0, l.y1 - l.y0), from = near ? hypot(pose.x - l.x0, pose.y - l.y0) : 0, ink = 255 << 24 | c[2] << 16 | c[1] << 8 | c[0]; if (l.n || near) for (let i = 0; i < d; i += 6) if (i > from) for (let k = 0; k < 2; k++) { const X = round(l.x0 + l.c * i) + k, Y = round(l.y0 + l.s * i); if (X >= 0 && X < W && Y > TOP && Y < H) g.words[Y * W + X] = ink; } }
            if (!calm && !pose.floor) for (const [n, k] of [[3, 3]]) { const q = S.past[S.past.length - 1 - n]; if (q && !q.floor && hypot(q.x - pose.x, q.y - pose.y) > 5) art.gaze.echo(g.bytes, q, k, 0); } // close behind it, so that it and the rim pass as one; its rows stay where they are: rows that run would blink several times a second
            S.past.push(pose); if (S.past.length > 14) S.past.shift(); S.px = pose.x; S.py = pose.y;
            // Out of focus: the false eye is half as bright, because two bright ones in flight would flicker.
            const wide = pose.floor > .02; if (wide) { art.gaze.eye(g.bytes, pose); shown = false; } for (const o of s.areas) if (o.kind === 'arc') art.hole.arc(g.bytes, {x: o.x, y: o.y, top: TOP, turn: 0}, o, a => acts.gap(o, o.x + cos(a) * o.r, o.y + sin(a) * o.r) >= 0);
            g.put(); ctx.drawImage(g.canvas, 0, 0); if (!wide) { paintEye(pose); if (s.twice > .05 && !calm) { const x = round(17 * s.twice * max(-1, min(1, sin(s.age * .9) * 3))) /* it glides to the other side: a jump would flicker */, y = round(5 * s.twice); const {words: d} = art.eye, real = d.slice(); for (let i = 0; i < d.length; i++) if (d[i]) d[i] = (d[i] >>> 1 & 0x7f7f7f | 0xff000000) >>> 0; art.eye.put(); ctx.drawImage(art.eye.canvas, x, y); d.set(real);
                /* Seen double it is a little paler: its gray skin crosses the same place twice in a second. Veins and iris keep their color. */
                const {bytes: e} = art.eye, k = 1 - .24 * s.twice; for (let i = 0; i < e.length; i += 4) if (e[i + 3] && max(e[i], e[i + 1], e[i + 2]) - min(e[i], e[i + 1], e[i + 2]) < 26) { e[i] *= k; e[i + 1] *= k; e[i + 2] *= k; }
                if (!away(s)) art.gaze.outline(art.eye.bytes, pose, MINT, 0); art.eye.put(); } ctx.drawImage(art.eye.canvas, 0, 0); } drawCrumbs(ctx, s);
            gates(ctx, s, calm);
            for (const o of s.areas) if (o.kind === 'beam' && !s.aim) beam(ctx, {...s, aim: {x: o.x, y: o.y, a: o.a, sure: o.at > 0 ? 1 : 2, at: o.at, from: 28, w: o.w}}, calm); if (s.aim) beam(ctx, s, calm);
        }
        function beam(ctx, s, calm) {
            const o = s.aim, c = cos(o.a), q = sin(o.a), hot = o.sure === 2, side = abs(q) > abs(c); for (let i = o.from || 14; i < 300; i++) { const x = o.x + c * i, y = o.y + q * i; if (y > H || x < -8 || x > W + 8) break; if (y < TOP) continue;
                if (hot) { ctx.fillStyle = '#7c6414'; const w = o.w || 5; if (side) dots(ctx, x - w, y, w * 2 + 1, 1); else dots(ctx, x, y - w, 1, w * 2 + 1); ctx.fillStyle = '#c8a42c'; if (side) dots(ctx, x - 3, y, 7, 1); else dots(ctx, x, y - 3, 1, 7); ctx.fillStyle = '#fff0aa'; if (side) dots(ctx, x - 1, y, 3, 1); else dots(ctx, x, y - 1, 1, 3); }
                else if (!o.sure) { if ((i - floor(calm ? 0 : s.age * 24) + 960) % 9 < 3) { ctx.fillStyle = '#9a8430'; dots(ctx, x, y); } } else for (const w of [-(o.w || 5), o.w || 5]) if ((i + 960) % 8 < (o.at < .25 ? 8 : 5)) { ctx.fillStyle = '#e0c050'; if (side) dots(ctx, x + w, y); else dots(ctx, x, y + w); } }
        }

        /* ---------- The hole ---------- */
        const LONGS = [1, 1.4, 2, 2.9, 4.1]; function piece(kind, angle, near, dim, rim) {
            const l = min(4, round(near * 4)), a = l ? ((round(angle / PI * 12) % 12) + 12) % 12 : 0, key = kind * 1000 + a * 10 + l + (dim ? 200 : 0) + (rim ? 400 : 0); let c = art.pieces.get(key); if (!c) { const v = Hole.cut(Hole.PIECES[kind % Hole.PIECES.length], a / 12 * PI, LONGS[l], dim, rim); c = canvas(v.w, v.h); const x = c.getContext('2d'), image = x.createImageData(v.w, v.h); image.data.set(v.data); x.putImageData(image, 0, 0); art.pieces.set(key, c); } return c;
        }
        const put = (ctx, c, x, y) => ctx.drawImage(c, round(x) - (c.width >> 1), round(y) - (c.height >> 1));
        function sky(ctx, s, h, dt, calm, power) { // what of the worlds is on its way in, far behind; none of it can be touched
            S.junk ||= Array.from({length: 22}, (_, i) => ({kind: i % 17, a: i * 2.4, d: 60 + hash(i, 4) * 150})); for (const o of S.junk) { const near = clamp((h.r * 2.6 - o.d) / (h.r * 1.6)); o.d -= dt * power * (calm ? .5 : 1) * (9 + 1500 / max(30, o.d) * .5 + 40 * near); o.a += dt * power * (calm ? .1 : 1) * 14 / max(24, o.d); if (o.d < h.r + 1) { o.d = 150 + 60 * hash(floor(s.age * 60), o.kind); o.a = hash(floor(s.age * 60), o.kind + 40) * TAU; o.kind = (o.kind + 5) % 17; } const x = h.x + cos(o.a) * o.d, y = h.y + sin(o.a) * o.d; if (x > -16 && x < W + 16 && y > TOP - 8 && y < H + 16 && power > .05) put(ctx, piece(o.kind, o.a, calm ? 0 : near, true, false), x, y); }
        }
        function dust(g, s, h, dt, calm, power) {
            S.dust ||= Array.from({length: calm ? 26 : 64}, (_, i) => ({a: hash(i, 1) * TAU, d: 50 + hash(i, 2) * 140, hue: i * 5 % 24, v: .7 + .6 * hash(i, 3)})); for (const o of S.dust) { o.d -= dt * power * o.v * (calm ? .5 : 1) * (18 + 2600 / max(26, o.d)); o.a += dt * power * 20 / max(20, o.d); if (o.d < h.r + 3) { o.d = 110 + 90 * hash(o.hue, floor(s.age * 60)); o.a = hash(floor(s.age * 60), o.hue) * TAU; } if (power > .05) art.hole.streak(g.bytes, {x: h.x, y: h.y, r: h.r, top: TOP, calm}, {a: o.a, d: o.d, long: 2 + (calm ? 6 : 26) * exp(-(o.d - h.r) / 34), hue: o.hue, lit: 3 + (o.v > 1 ? 1 : 0)}); }
        }
        function drawHole(ctx, b, s, dt, calm) {
            const h = s.hole, k = h.step === 'fall' ? h.t / F.STEPS.fall : 1, light = .6 * (h.step === 'shut' ? (.82 + .3 * S.fed) * (1 - .5 * ease(h.t / F.STEPS.shut)) : .82 + .3 * (S.fed += (h.feed - S.fed) * min(1, dt * 1.2))) /* .6: its rim passes the same place again and again while a fleet dodges below it */, power = h.pull; // every shot that falls in feeds it, but its light follows slowly
             S.shift += dt * (calm ? 0 : .16 * (1 - power)); S.drift *= exp(-dt * 9);
            { const v = S.at && dt > 0 ? (hypot(h.x - S.at.x, h.y - S.at.y) + 1.4 * abs(h.r - S.at.r)) / dt : 0; const to = clamp((v - 9) / 14), is = S.rushed || 0; S.rushed = is + (to - is) * min(1, dt * (to > is ? 9 : .8)); /* smooth at once, joints again only when it really rests: with every hop they would flash */ S.at = {x: h.x, y: h.y, r: h.r}; }
            const g = ground(s, h, calm, h.step === 'fall' ? ease((k - .3) / .5) : light), body = h.r > 4.5 && (h.step !== 'fall' || k > .3), pose = {x: h.x, y: h.y, r: h.r, lift: h.lift, roll: h.roll, turn: calm ? h.turn * .4 : h.turn, light, wide: 7, rush: h.step === 'hunt' || h.step === 'grab' || h.step === 'shut' ? 1 : S.rushed < .03 ? 0 : S.rushed, top: TOP}; if (power > .05) { g.put(); ctx.drawImage(g.canvas, 0, 0); }
            dust(g, s, h, dt, calm, power); if (body) art.hole.body(g.bytes, pose); for (const o of s.areas) if (o.kind === 'arc') art.hole.arc(g.bytes, {x: o.x, y: o.y, top: TOP, turn: calm ? 0 : h.turn}, o, a => acts.gap(o, o.x + cos(a) * o.r, o.y + sin(a) * o.r) >= 0);
            g.put(); ctx.drawImage(g.canvas, 0, 0); sky(ctx, s, h, dt, calm, power); shown = false;
            if (h.step === 'still' || h.step === 'fall' && k <= .3) { const q = h.step === 'still' ? 0 : ease(k / .3), eye = look(b, {...s, eye: null, body: F.still(h.x, h.y)}, h.step === 'still' ? 0 : dt, calm, {live: h.step === 'still' ? .1 : .4, glow: .3}); eye.w = mix(eye.w, 19, q); eye.h = mix(eye.h, 20, q); eye.pupil = mix(eye.pupil, .34, q); eye.look = eye.look.map(v => v * (1 - q)); eye.rush += q * 3; if (eye.threads && q > .5) eye.threads = null; paintEye(eye); ctx.drawImage(art.eye.canvas, 0, 0); }
            if (h.step === 'shut' && h.r <= 4.5 || h.step === 'calm' && h.t < 1.1) { ctx.fillStyle = '#8f88b0'; dots(ctx, h.x - 2, h.y, 5, 1); dots(ctx, h.x, h.y - 2, 1, 5); ctx.fillStyle = '#f4f0ff'; dots(ctx, h.x - 1, h.y - 1, 3); }
            if (h.step === 'calm' && h.t > .8) { const q = ease((h.t - .8) / 1.6); paintEye(calmEye(b, s, dt, calm, q)); ctx.drawImage(art.eye.canvas, 0, 0); words(ctx, h.t); }
            gates(ctx, s, calm); for (const o of s.areas) if (o.way) {
                const p = clamp(1 - o.at / 1), near = o.at < .25, rim = Array.from({length: 33}, (_, i) => [o.x + cos(i / 32 * TAU) * o.r, o.y + sin(i / 32 * TAU) * o.r]), last = o.pts[o.pts.length - 1];
                ctx.fillStyle = K; for (let a = 0; a < TAU; a += .9 / o.r) dots(ctx, o.x + cos(a) * o.r - 2, o.y + sin(a) * o.r - 2, 6); // a dark band under the pale line: the ring it lies on has every color
                for (let i = 0; i < o.pts.length; i++) { const [x, y] = o.pts[i]; if (hypot(x - s.hole.x, y - s.hole.y) > s.hole.r && hypot(x - last[0], y - last[1]) > o.r) dots(ctx, x - 2, y - 2, 5); }
                trace(ctx, o.pts, p, false, calm ? 0 : s.age, true); trace(ctx, rim, p, near, calm ? 0 : s.age);
            }
        }
        const calmEye = (b, s, dt, calm, q) => look(b, {...s, eye: null, wild: 0, twice: 0, lid: 0, body: F.still(s.hole?.x ?? s.x, s.hole?.y ?? s.y, 30, 22)}, dt, calm, {small: .78 * max(.12, q), live: .12, glow: .9, bare: 1, open: q});
        function words(ctx, t) { ctx.fillStyle = K; for (const shade of [1, 0]) { ctx.fillStyle = shade ? K : BONE; const say = (text, y, at) => { let w = -2; for (const c of text) w += GLYPH[c].split(' ')[0].length * 2 + 2; let x = round((W - w) / 2); [...text].forEach((c, n) => { const rows = GLYPH[c].split(' '); if (t > at + n * .08) rows.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') ctx.fillRect(x + i * 2 - shade, y + j * 2 - shade, 2 + shade * 2, 2 + shade * 2); })); x += rows[0].length * 2 + 2; }); }; say('Lovely.', 158, 2.6); say('Stay as you are.', 180, 3.4); } }

        /* ---------- The end ---------- as it always was, only that nothing is left of it but the eye. The first color comes out of the place where it was. */
        function drawEnd(ctx, b, t, s, dt, calm, one) {
            one.draw(ctx, b, t, calm); const e = s.end; if (!e || e.step === 'home' || e.step === 'off' || e.step === 'nothing') { shown = false; return; }
            if (e.step === 'doubt') { const r = calm ? (e.k > .6 ? 400 : 0) : 260 * ease((e.k - .25) / .75) ** 1.4, g = ground(s, {...FLATLY}, calm, 0); art.hole.streak && g.put(); if (r < 300) for (let y = TOP; y < H; y += 2) { const q = r * r - (y - s.y) ** 2, w = q > 0 ? round(Math.sqrt(q) / 2) * 2 : 0, a = clamp(round(s.x) - w, 0, W), z = clamp(round(s.x) + w, 0, W); if (a > 0) ctx.drawImage(g.canvas, 0, y, a, 2, 0, y, a, 2); if (z < W) ctx.drawImage(g.canvas, z, y, W - z, 2, z, y, W - z, 2); } }
            const small = e.step === 'fold' ? max(.12, 1 - ease(e.k * 1.6 - .3)) : 1, pose = calmEye(b, s, dt, calm, small); pose.open = 1; paintEye(pose);
            if (s.out > 0) { const {words: d, bytes} = art.eye, R = 40 * (1 - s.out); for (let i = 0; i < d.length; i++) if (d[i]) { const x = i % W, y = (i - x) / W; if (hypot(x - s.x, y - s.y) < R) continue; const v = bytes[i * 4] * .3 + bytes[i * 4 + 1] * .59 + bytes[i * 4 + 2] * .11 | 0; d[i] = (255 << 24 | min(255, v + 8) << 16 | v << 8 | v) >>> 0; } art.eye.put(); } ctx.drawImage(art.eye.canvas, 0, 0);
        }

        const flat = new Map(); function ball(real) { let c = flat.get(real); if (!c) { c = canvas(13, 13); const x = c.getContext('2d'); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = hypot(i, j), ink = d < 1.3 ? '#ffffff' : d <= 2.9 ? PINK : d <= 4.3 ? K : real && d > 5 && d < 6.2 ? '#468c78' : ''; if (ink) { x.fillStyle = ink; x.fillRect(i + 6, j + 6, 1, 1); } } flat.set(real, c); } return c; }
        return {
            draw(ctx, b, t, calm, one) {
                art ||= make(); const s = b.wake; if (!s) return; if (fight !== s || S && s.age < seen) { fight = s; seen = s.age; S = fresh(); art.ground.words.fill(0xff080302); crumbs = null; } const dt = clamp(s.age - seen, 0, .1); seen = s.age; frame++;
                if (b.dying) { drawEnd(ctx, b, t, s, dt, calm, one); return; }
                if (b.phase === 1 && !s.fresh && s.since < .2 && !crumbs) { one.draw(ctx, b, t, calm); const c = canvas(W, H); c.getContext('2d').drawImage(ctx.canvas, 0, 0); crumbs = {canvas: c, list: shed(ctx, b, s, t, calm, {drawn: true})}; }
                if (b.phase === 1) drawEye(ctx, b, s, dt, calm); else { crumbs = null; drawHole(ctx, b, s, dt, calm); }
                for (const o of s.lines) { const c = cos(o.a), q = sin(o.a), run = calm ? 0 : floor(s.age * 4) % 6; for (const shade of [1, 0]) { ctx.fillStyle = shade ? K : o.at < .25 ? PALE : '#c88aac'; for (let k = o.rim ? 9 : 10; k < o.l + 6; k += 6) for (let n = -2; n <= 2; n++) dots(ctx, o.x + c * (k + run * (o.rim ? 1 : .5) - abs(n)) - q * n - shade, o.y + q * (k + run * (o.rim ? 1 : .5) - abs(n)) + c * n - shade, 1 + shade * 2); } }
                if (s.hit) trace(ctx, Array.from({length: 17}, (_, i) => [s.hit.x + cos(i / 16 * TAU) * 8, s.hit.y + sin(i / 16 * TAU) * 8]), 1, true, 0);
            },
            /* Dark comes from above and from below, never all of it. What flies is drawn after this, so it stays to be seen. */
            over(ctx, b, t, calm) { const s = b.wake; if (!s || !(s.lid > .01)) return; const y = s.y, up = round((y - TOP + 40) * s.lid), low = round((H - y - 34) * s.lid); ctx.fillStyle = 'rgba(3,2,7,.8)'; for (const [a, z] of [[TOP, min(TOP + up, round(y - 2))], [max(H - low, round(y + 3)), H]]) if (z > a) { ctx.fillRect(0, a, W, z - a); } ctx.fillStyle = '#4a4468'; for (let x = 0; x < W; x += 3) { const c = round(5 * sin(x / W * PI)); dots(ctx, x, min(TOP + up, y - 2) - 5 + c, 2, 1); dots(ctx, x, max(H - low, y + 3) + 5 - c, 2, 1); } },
            top(ctx, b) { if (shown && !b.off && !b.dying) ctx.drawImage(art.eye.canvas, 0, 0); else if (shown && b.dying && !b.off) ctx.drawImage(art.eye.canvas, 0, 0); },
            eye: () => shown ? {canvas: art.eye.canvas, x: 0, y: 0} : null,
            shard(ctx, q, b) {
                if (!art) return; if (q.hue === F.PIECE) { put(ctx, piece(q.u | 0, q.a, q.v || 0, false, true), q.x, q.y); return; } const s = b.wake, two = s?.twice > .05; if (two) { const side = (q.order | 0) & 1 ? 1 : -1; put(ctx, ball(false), q.x + side * 13 * s.twice, q.y + 4 * s.twice); } put(ctx, ball(s?.twice > .4), q.x, q.y);
            }
        };
    }
    return {create};
});

/*
 * What happens when Kaleidovoid has been beaten. In the last stage of the journey the middle takes the ship along sooner or later; where the way has to be found (`found`) it closes.
 * The glass falls, morning comes up behind it, and what was in the tube goes round a
 * place in the middle that nothing fills. Left alone it closes, and the pattern is whole.
 * step(api, s, {X, Y, say}) are the rules (s.gone: seconds since; s.gap: how open the middle is, 0 to 1; s.shy: it was shot at; s.inside: somebody is on the way through).
 * create(canvas, F) gives the picture: draw(ctx, b, calm, pane, bar), where pane() is the last picture of the glass.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2After = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, atan2, min, max, PI} = Math, TAU = PI * 2, W = 180, H = 270, K = '#05030a', GOLD = '#ffcf4a', PINK = '#ff5c8c';
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, smooth = v => (v = clamp(v)) * v * (3 - 2 * v), hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
    const AT = {open: 2, sign: 4, shut: 14, end: 18, fall: 4.7}, R = 26, NEAR = 58; // R: how wide it stands open. fall: the last two seconds of it are dark but for the ship

    function step(api, s, {X, Y, say}, dt) {
        const {g, boss: b} = api, {ship} = g; if (!s.gone) { api.gather(); s.hole = 1; s.gap = s.shy = s.inside = 0; } s.age += dt; s.gone += dt;
        b.dying = min(b.dying, .99, s.gone / AT.end + 1e-4); // the fight is over when this is, however long somebody took on the way in
        if (!s.inside && s.gone >= AT.shut && g.stage.then && !g.stage.found) { if (ship.dead <= 0) { s.inside = dt; say(api, s, 'c'); api.emit('taken', X, Y); } else s.gone = AT.shut; } // on the road nobody stays behind
        if (s.inside) {
            s.inside += dt; ship.home = false; ship.x += (X - ship.x) * min(1, dt * 3); ship.y += (Y - ship.y) * min(1, dt * 3); s.gap = 1;
            for (const q of g.shots) q.on = false; if (s.inside > AT.fall) { g.outcome = 'in'; b.dying = 1; } return;
        }
        const far = hypot(ship.x - X, ship.y - Y); if (far < NEAR && s.gone > AT.open && api.hands?.fire) s.shy = max(s.shy, .4); const here = ship.dead <= 0 && s.shy <= 0; // a finger on the trigger is no visit, not even between two shots
        if (here && far < NEAR && s.gone > AT.shut - .1 && s.gone < AT.shut) s.gone = AT.shut - .1; // it waits for whoever is nearly there
        s.shy = max(0, s.shy - dt); s.hole = min(1, s.hole + (s.shy ? 0 : dt * .6)); s.gap = s.hole * smooth((s.gone - AT.open) / 1.2) * (1 - smooth((s.gone - AT.shut) / 1.2));
        if (s.gone > AT.open && s.gone < AT.shut) for (const q of g.shots) if (q.on && hypot(q.x - X, q.y - Y) < R * s.gap + 3) { q.on = false; s.shy = .7; s.hole = max(.3, s.hole - .07); api.emit('deflect', q.x, q.y); }
        say(api, s, s.gone < AT.sign || s.gone > AT.shut ? '' : s.shy ? 'a' : 'c');
        if (here && s.gone > AT.open + 1 && s.gone < AT.shut) {
            if (far < NEAR) { const pull = (NEAR - far) * .3 * dt / max(1, far); ship.x += (X - ship.x) * pull; ship.y += (Y - ship.y) * pull; }
            if (far < R * .6 * s.hole) { s.inside = dt; say(api, s, 'c'); api.emit('taken', X, Y); }
        }
        if (s.gone >= AT.end) b.dying = 1;
    }

    /* What was in the tube: cut stones, eight times each, in rings. How far out, how many to a side, how large, which way they turn, and their color. */
    const RINGS = [{r: 41, n: 1, z: 7, go: .1, ink: 0}, {r: 55, n: 2, z: 5, go: -.07, ink: 1}, {r: 70, n: 1, z: 9, go: .06, ink: 2}, {r: 85, n: 2, z: 6, go: -.05, ink: 3}, {r: 102, n: 2, z: 8, go: .04, ink: 4}, {r: 120, n: 3, z: 6, go: -.035, ink: 5}, {r: 138, n: 3, z: 8, go: .03, ink: 0}];
    const INKS = [['#5a1a2c', '#b8405c', '#f08c94', '#ffe0d8'], ['#6a3c0c', '#c88424', '#f6c85c', '#fff4c8'], ['#2c1a66', '#6a48c4', '#a88cf0', '#e8dcff'], ['#0c3c4a', '#1c7c8c', '#5cb8b8', '#d0f0e8'], ['#5a2408', '#c0581c', '#f0944c', '#ffe4c0'], ['#1a2c6c', '#3c5cc0', '#7c9cec', '#dce8ff'], ['#16161e', '#34343e', '#5c5c68', '#9898a4']], GRAY = 6;
    const SKY = ['#070618', '#0c0a26', '#141034', '#201644', '#321c50', '#4a2456', '#683054', '#8a4250', '#ac5a4c', '#cc7a50', '#e6a064'];
    const WORDS = [[2.6, 8, 'THE GLASS', 'IS DOWN'], [8.6, 13.8, 'EVERY COLOR', 'GOES HOME'], [15.2, 18, 'GOOD MORNING', '']];

    function create(canvas, {X, Y}) {
        let sky = null, night = null, pieces = null, of = null, layer = null, lines = null, from = null, cutUp = 0, stones = new Map();
        function dawn(gray) {
            const c = canvas(W, H), ctx = c.getContext('2d'), ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const v = clamp((y + 10 * sin(x * .025 + 1)) / H) ** 1.7 * 10, n = min(10, floor(v + ORDER[(y & 3) << 2 | x & 3] / 16)), star = hash(x, y) > .9965 && y < 190; let ink = gray ? ['#08080a', '#0c0c10', '#121216'][n >> 2 > 2 ? 2 : n >> 2] : star ? '#c8c4ec' : SKY[n];
                ctx.fillStyle = ink; ctx.fillRect(x, y, 1, 1);
            }
            return c;
        }
        /* A stone lies the way its ring runs: a kite with four faces, lit from above. */
        function stone(ink, size, turn) {
            const key = ink * 1024 + size * 32 + turn; let c = stones.get(key); if (c) return c; const d = size * 2 + 5, m = d >> 1, a = turn / 32 * TAU, A = cos(a), B = sin(a); c = canvas(d, d); const ctx = c.getContext('2d'), row = INKS[ink];
            const inside = (x, y, k) => { const u = x * A + y * B, v = y * A - x * B; return abs(v) / (size * .56 + k) + (u > 0 ? u / (size + k) : -u / (size * .6 + k)) < 1; };
            for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) {
                if (!inside(x, y, 0)) { if (inside(x, y, 1.3)) { ctx.fillStyle = K; ctx.fillRect(x + m, y + m, 1, 1); } continue; }
                const u = x * A + y * B, v = y * A - x * B, nx = (u > 0 ? .5 : -.8) * A - (v > 0 ? .8 : -.8) * B, ny = (u > 0 ? .5 : -.8) * B + (v > 0 ? .8 : -.8) * A, light = -nx * .4 - ny * .7;
                ctx.fillStyle = row[abs(v) < .6 && u > -size * .3 && u < size * .5 ? 3 : light > .45 ? 3 : light > 0 ? 2 : light > -.5 ? 1 : 0]; ctx.fillRect(x + m, y + m, 1, 1);
            }
            stones.set(key, c); return c;
        }
        /* The glass breaks along lines round the middle: whose pixel is whose is known long before. */
        function plan() {
            const seeds = [[X, Y]]; for (const [n, r] of [[7, 38], [11, 82], [13, 132], [11, 178]]) for (let i = 0; i < n; i++) { const a = (i + .7 * hash(i, n)) / n * TAU, q = r * (.85 + .3 * hash(n, i)); seeds.push([X + cos(a) * q, Y + sin(a) * q]); }
            const whose = new Uint8Array(W * H), box = seeds.map(() => [W, H, 0, 0]);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let near = 1e9, at = 0; for (let i = 0; i < seeds.length; i++) { const dx = seeds[i][0] - x, dy = seeds[i][1] - y, d = dx * dx + dy * dy; if (d < near) { near = d; at = i; } } whose[y * W + x] = at; const b = box[at]; b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = max(b[2], x); b[3] = max(b[3], y); }
            lines = {seeds, whose, box};
        }
        /* Each piece is cut out of the last picture once, four in a frame and from the middle out: so the crack runs. */
        function smash() {
            const {seeds, whose, box} = lines; if (!from) from = layer.getContext('2d').getImageData(0, 0, W, H).data;
            for (let k = 0; k < 4 && cutUp < seeds.length; k++) {
                const n = cutUp++, [sx, sy] = seeds[n];
                const [x0, y0, x1, y1] = box[n]; if (x1 < x0) continue; const w = x1 - x0 + 1, h = y1 - y0 + 1, c = canvas(w, h), ctx = c.getContext('2d'), image = ctx.createImageData(w, h), to = image.data;
                for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (whose[i] !== n) continue; const o = ((y - y0) * w + x - x0) * 4, lit = x && whose[i - 1] !== n || y && whose[i - W] !== n, dark = x < W - 1 && whose[i + 1] !== n || y < H - 1 && whose[i + W] !== n; for (let k = 0; k < 3; k++) to[o + k] = lit ? min(255, from[i * 4 + k] * .6 + 90) : dark ? from[i * 4 + k] * .35 : from[i * 4 + k]; to[o + 3] = 255; }
                ctx.putImageData(image, 0, 0); const a = atan2(sy - Y, sx - X), d = hypot(sx - X, sy - Y);
                pieces.push({c, x: x0, y: y0, w, h, late: .5 + d * .004 + hash(n, 3) * .35, vx: cos(a) * (16 + 20 * hash(n, 4)), vy: -18 * hash(n, 5) + sin(a) * 14, turn: 2 + 3 * hash(n, 6)});
            }
        }
        function draw(ctx, b, calm, pane) {
            const s = b.wake, t = s.gone, lost = smooth(s.inside / 1.6), clock = calm ? t * .4 : t; while (!ready()); if (of !== s) { of = s; layer = pane(); from = null; pieces = []; cutUp = 0; } if (!calm) smash();
            ctx.drawImage(sky, 0, 0); if (lost) window.ShooterPixels.fade(ctx, night, 0, 0, lost);
            const shut = smooth((t - AT.shut - .3) / 1.6), said = !s.inside && WORDS.find(o => t > o[0] - .3 && t < o[1]);
            for (const o of RINGS) for (let i = 0; i < 8 * o.n; i++) {
                const side = i & 1 ? -1 : 1, come = smooth((t - .9 - o.r * .009) / 1.3); if (come <= 0) continue;
                const a = i / (8 * o.n) * TAU + side * .06 + o.go * clock, r = (o.r - shut * 27) * (1.5 - .5 * come) + (calm ? 0 : 1.5 * sin(t * 1.3 + o.r)) + s.inside * (calm ? 30 : 60 + o.r * .5) * lost, x = X + cos(a) * r, y = Y + sin(a) * r; if (r < 6 || x < -12 || x > W + 12 || y < 28 || y > 216 && !s.inside || said && abs(y - 198) < 22 && abs(x - X) < 80) continue; // not where the ship flies or something is written
                const pic = stone(s.inside * 90 > o.r ? GRAY : o.ink, max(2, round(o.z * come)), (round((a + PI) / TAU * 32) % 32 + 32) % 32); ctx.drawImage(pic, round(x - pic.width / 2), round(y - pic.height / 2));
            }
            middle(ctx, s, t, calm, shut);
            if (calm) { if (t < 2.4) window.ShooterPixels.fade(ctx, layer, 0, 0, 1 - (t - .5) / 1.8); return; } // there it only thins out
            if (t < .4) ctx.drawImage(layer, 0, 0);
            for (const o of pieces) {
                const q = t - o.late; if (q > 3) continue; if (q < 0) { ctx.drawImage(o.c, o.x, o.y); continue; }
                const x = o.x + o.vx * q, y = o.y + o.vy * q + 95 * q * q, w = max(1, round(o.w * max(.12, abs(cos(q * o.turn))))); if (y < H) ctx.drawImage(o.c, 0, 0, o.w, o.h, round(x + (o.w - w) / 2), round(y), w, o.h);
            }
        }
        /* The place in the middle. Open: a round dark with a gold ring that may be touched. Shot at: small, with teeth. Closed: a flower. */
        function middle(ctx, s, t, calm, shut) {
            const r = s.inside ? R + 215 * smooth((s.inside - .9) / 1.9) : R * s.gap, X0 = round(X), Y0 = round(Y), {ceil} = Math;
            if (r > .5) {
                ctx.fillStyle = '#020104'; for (let y = -ceil(r); y <= r; y++) { const h = r * r - y * y; if (h > 0) { const w = round(Math.sqrt(h)); ctx.fillRect(X0 - w, Y0 + y, w * 2, 1); } }
                if (!s.inside || s.inside < 1.6) for (let i = 0; i < 12; i++) { const n = floor((calm ? 1 : t * 5) + i * .4), a = hash(i, n) * TAU, q = hash(n, i) * r * .8; ctx.fillStyle = hash(n, i + 3) > .6 ? '#5a5a66' : '#2a2a32'; ctx.fillRect(round(X + cos(a) * q), round(Y + sin(a) * q), 1, 1); } // something in there is on
                const n = 24, toothed = s.shy > 0 && !s.inside, edge = r + (toothed ? 3 : 5); if (r < 150) for (let i = 0; i < n; i++) { const a = i / n * TAU + (calm ? 0 : t * .2); if (toothed) { ctx.fillStyle = PINK; for (let k = 0; k < 4; k++) ctx.fillRect(round(X + cos(a) * (edge - k * 1.4)) - (k < 2 ? 1 : 0), round(Y + sin(a) * (edge - k * 1.4)) - (k < 2 ? 1 : 0), k < 2 ? 2 : 1, k < 2 ? 2 : 1); } else { ctx.fillStyle = s.inside ? '#fff6d8' : GOLD; ctx.fillRect(round(X + cos(a) * edge) - 1, round(Y + sin(a) * edge) - 1, 2, 2); } }
            }
            if (shut > 0) for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU + .04 * t, pic = stone(i & 1 ? 1 : 0, max(2, round(8 * shut)), (round((a + PI) / TAU * 32) % 32 + 32) % 32), q = 30 - 20 * shut; ctx.drawImage(pic, round(X + cos(a) * q - pic.width / 2), round(Y + sin(a) * q - pic.height / 2)); }
        }
        /* One piece of the work at a time, while the fight begins. True: all done. */
        function ready() { if (!sky) sky = dawn(false); else if (!night) night = dawn(true); else if (!lines) plan(); return !!lines; }
        /* The first words of the ending, below all that. */
        function words(ctx, s) {
            if (s.inside) return; const {write} = window.ShooterLetters; for (const [from, to, one, two] of WORDS) if (s.gone > from && s.gone < to) { const n = floor((s.gone - from) * 16), skip = (i, more) => i + more >= n; write(ctx, one, X, 190, '#fff6d8', {size: 2, skip: i => skip(i, 0)}); if (two) write(ctx, two, X, 206, '#fff6d8', {size: 2, skip: i => skip(i, one.length)}); }
        }
        return {ready, draw, words};
    }
    return {AT, R, step, create};
});

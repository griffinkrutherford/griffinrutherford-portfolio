/*
 * The pictures for shooter-x2-bosses.js: which piece of glass is looked through when, what has to be met and what cuts, and its name.
 * A splinter is solid, sharp and lopsided; what may be touched is round, whole and has a hole in it. That holds without color too.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Look = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, abs, floor, round, hypot, atan2, min, max, sqrt, PI} = Math, TAU = PI * 2, W = 180, H = 270, K = '#05030a', GOLD = '#ffcf4a', PINK = '#ff5c8c', PALE = '#e8ecff', DIM = '#5a5f86';
    const NAME = 'KALEIDO VOID', HINT = 'COLLIDEAVOID', BETWEEN = 'EVKAOLCD'; // the eighth place is shut while it is only a name
    /* What it looks like after each loss: ever fewer mirrors. */
    const REST = [{suite: 'petals', n: 8}, {suite: 'hands', n: 6, crack: .35}, {suite: 'all', n: 5, crack: .7, drain: .75}, {suite: 'dark', n: 4, many: 7, big: 1.15, hollow: 1, drain: 1}, {suite: 'lids', n: 3, many: 6, big: 1.4, hollow: 1, drain: 1}];
    const ASKS = [null, {suite: 'glass', n: 8}, {suite: 'glass', n: 6, crack: .35}, {suite: 'petals', n: 5, crack: .7, drain: .55}, {suite: 'lids', n: 4, many: 6, big: 1.5, hollow: 1, drain: 1}];
    const ODD = ['slice', 'full', 'mirror', 'step', 'over', 'eye', 'late', 'still'], ODD_AT = [[], [], [9, 19], [3, 16, 27], [4, 18, 29]]; // things that are wrong for a moment, each at most once

    function create({clamp, smooth, worn}, F) {
        const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
        const cut = (size, ink) => { const c = canvas(size, size), ctx = c.getContext('2d'), m = (size - 1) / 2; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const v = ink(x - m, y - m); if (v) { ctx.fillStyle = v; ctx.fillRect(x, y, 1, 1); } } return c; };
        const put = (ctx, c, x, y) => ctx.drawImage(c, round(x - c.width / 2), round(y - c.height / 2));
        let art = null, fight = null, from = null, to = null, since = 0, last = 0, shown = 0, kept = null, after = null, asked = 0; const suited = {}; // it keeps what an attack has shown until the next one shows something else

        function make() {
            const glass = window.ShooterX2Glass.create(canvas), squad = window.ShooterSquadLook.create(canvas);
            const splinter = (a, z, ink) => { const solid = (x, y) => { const u = (x * cos(a) + y * sin(a)) / z, v = (y * cos(a) - x * sin(a)) / z; return u > -4.6 && u < 6 && (v > 0 ? v < 1.9 - max(0, u) * .32 : -v < 2.9 - max(0, u + 1) * .42) && !(u < -2.4 && v < -1); }; return cut(z > 1 ? 25 : 19, (x, y) => { if (solid(x, y)) return hypot(x, y) < 1.5 * z ? '#ffffff' : ink; for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (hypot(b, c) < 2.3 && solid(x + c, y + b)) return K; return null; }); };
            const ring = k => cut(23, (x, y) => { const r = hypot(x, y), a = atan2(y, x), R = 5 + k * .9 + .9 * cos(a * 4), i = 2.7 + k * .5; if (r < i) return r > i - 1.1 ? K : null; if (r < R) return r < i + 1.1 ? '#ffffff' : abs(cos(a * 4)) > .8 ? '#fff2b0' : GOLD; return r < R + 1.6 ? K : null; });
            const thorn = cut(23, (x, y) => { const at = d => hypot(x, y) < 4 + 4.6 * max(0, cos((atan2(y, x) + .3) * 5)) ** 6 + d; return at(0) ? hypot(x, y) < 2 ? '#ffffff' : PINK : at(1.6) ? K : null; });
            const half = side => cut(23, (x, y) => { const r = hypot(x, y), a = atan2(y, x), R = 8.4 + .9 * cos(a * 4) + 1.8 * max(0, sin(a * 9 + 1)), inside = (q, i) => side * x > .6 + .9 * sin(y * 2.2) && q > i && q < R; return inside(r, 3.2) ? r < 4.6 ? '#ffffff' : PINK : side * x > -1.2 && r > 1.8 && r < R + 1.6 ? K : null; });
            const body = squad.plain('', 1, 0, 0, 0, 0, ''), {width: w, height: h} = body, d = body.getContext('2d').getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 100;
            const outline = (rim, fill) => { const c = canvas(w + 4, h + 4), ctx = c.getContext('2d'); for (let y = -2; y < h + 2; y++) for (let x = -2; x < w + 2; x++) { const solid = on(x, y), edge = !solid && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)); if (solid && fill || edge) { ctx.fillStyle = edge ? rim : fill; ctx.fillRect(x + 2, y + 2, 1, 1); } } return c; };
            const seed = cut(7, (x, y) => { const r = hypot(x, y); return r < 1.2 ? '#ffffff' : r < 2.1 ? PINK : r < 3.2 ? K : null; });
            /* The huge one is a burr of glass: eleven spikes of three lengths round a white-hot middle, each with a lit and a shaded side. Solid and sharp, like everything that hurts. */
            const spike = (x, y, z) => { const a = ((atan2(y, x) / TAU + 1.02) % 1) * 11, i = floor(a), off = (a - i - .5) * 2, long = (z + 2) * (1 - [0, .16, .07][i % 3]); return {off, edge: long * (1 - .48 * abs(off) ** 1.1) - hypot(x, y)}; };
            const huge = Array.from({length: 26}, (_, z) => cut(z * 2 + 9, (x, y) => { const d = hypot(x, y), {off, edge} = spike(x, y, z); if (edge < -1.2) return null; if (edge < 0) return K; if (d < z * .2) return '#ffffff'; if (d < z * .32) return '#ffe4f4'; return edge < 1.6 ? '#ff9ac8' : abs(off) < .1 ? '#f0e0ff' : off < 0 ? '#b487ff' : '#6a3cc0'; }));
            const watcher = (open, iris) => cut(25, (x, y) => { const h = 6.4 * open * sqrt(max(0, 1 - (x / 11) ** 2)); if (abs(y) < h) return hypot(x, y) < 2 ? '#000000' : hypot(x, y) < 4 ? iris : '#e6dab8'; return abs(y) < h + 1.8 && abs(x) < 11.6 ? '#8c5424' : null; });
            return {huge, watchers: window.ShooterX2Shots.RUN.iris.map(iris => [0, .35, .7, 1].map(open => watcher(open, iris))), glass, seed, rings: [0, 1, 2, 3].map(ring), thorn, halves: [half(-1), half(1)], gap: outline(GOLD, '#000002'), was: outline('#fff2b0', '#3c4468'), small: Array.from({length: 16}, (_, k) => splinter(k / 16 * TAU, 1, PINK)), large: Array.from({length: 16}, (_, k) => splinter(k / 16 * TAU, 1.4, PINK))};
        }
        const wrong = s => { const list = ODD_AT[s.solved] || [], at = s.wall || s.gone ? -1 : list.findIndex(v => s.calmT > v && s.calmT < v + .9); if (at < 0) return ''; let n = at; for (let i = 0; i < s.solved; i++) n += ODD_AT[i].length; return ODD[(n * 3 + floor(s.seed * 8)) % 8]; };

        function scene(b, t, calm) {
            const s = b.wake, ship = {x: 90, y: 236}; if (!s) return {ship, ...REST[0], cap: .2};
            if (fight !== s) { fight = s; from = null; to = null; }
            // While a wall goes up the picture stays as it is and changes once, to what the wall asks: two changes of the whole picture so close together flicker.
            const now = !s.wall && b.entering <= 0 && b.attack.state !== 'rest' && F.ACTS[b.attack.id], want = s.wall ? s.rest <= 0 ? ASKS[s.wall] : to || REST[min(4, s.solved)] : now ? suited[s.solved + b.attack.id] ||= {...REST[min(4, s.solved)], suite: now.suite} : to && !s.wall && from && s.solved === shown ? to : REST[min(4, s.solved)]; shown = s.solved;
            if (t < last) since -= last - t; last = t; // its clock starts again with each movement
            if (want !== to) { from = to; to = want; since = t; }
            const k = calm ? 1 : clamp((t - since) / 1.2), act = !s.wall && b.attack.state !== 'rest' ? F.ACTS[b.attack.id] : null, odd = calm ? '' : wrong(s), asked = s.step === 'gap' || s.step === 'open' || s.step === 'close' || s.step === 'again';
            const more = {fall: calm ? .008 : .045 - .006 * s.solved, spin: calm ? 0 : .03 * t, sink: calm ? 1 : 10, rear: .85, cap: .2, gaze: asked || act?.gaze ? 1 : max(0, sin(t * .45)) ** 6, grip: s.wall ? 0 : act === F.ACTS.fingers ? .5 + .5 * sin(t * 2) : max(0, sin(t * .5)) ** 4, maw: act?.maw ? act.maw * smooth(sin(t * 1.1) * .5 + .5) : s.solved === 2 && !s.wall ? .8 * max(0, sin(t * .33)) ** 8 : 0, lit: t};
            const make = v => ({...more, ...v, ship}), out = make(from && k < 1 ? from : to); if (from && k < 1) { out.next = make(to); out.open = 240 * k ** 1.6; }
            if (s.solved === 2 && (!s.wall || s.rest > 0 || k < 1)) { // what has gone dark stays so until the next picture grows over it
                const gone = clamp((F.LIMITS[1] - b.hp / b.maxHp) / F.LIMITS[1] + .15) * 7; out.wrong = []; for (let i = 0; i < gone; i++) out.wrong.push({slice: (i * 3 + 1) % 10, hollow: 1}); }
            if (odd === 'slice') out.wrong = [{slice: 2, late: .01, light: 1.1, as: {suite: 'petals', many: 13, hollow: 0, drain: 0}}];
            if (odd === 'late' && !out.next) out.wrong = [0, 2, 4].map(slice => ({slice, late: .8}));
            if (odd === 'eye') { out.gaze = 1; out.maw = .6; }
            return out;
        }

        /* When the mirrors have gone dark the piece one looks through is still there: a brass ring with teeth, and a star of cold glass in it that turns slowly. So one sees who is meant, and where. */
        function lens(ctx, s, t, calm) {
            const cold = worn(), [LIT, SHADY, HIGH, MID, LOW] = cold ? ['#98a6b6', '#47596e', '#bdcad6', '#6e8095', '#354250'] : ['#d09c2c', '#7a4e0c', '#ecc452', '#a87418', '#5c3a0c'];
            const lenses = (art.lens ||= [])[cold ? 1 : 0] ||= Array.from({length: 12}, (_, f) => cut(59, (x, y) => {
                const r = hypot(x, y), a = atan2(y, x), w = TAU / 8, turn = a + f / 12 * w, i = floor((turn + TAU) / w) & 7, off = abs(((turn + TAU) % w) / w - .5) * 2, star = 19 - 9 * (1 - off), up = .5 - .5 * sin(a + .8);
                if (r > 28.5) return null; if (r > 24.5) return cos(a * 14) > .1 ? r > 27.3 ? K : up > .6 ? LIT : SHADY : null; if (r > 23.3) return K; if (r > 20.4) return up > .75 ? HIGH : up > .35 ? MID : LOW; if (r > 19.2) return K;
                if (r < 5) return '#010103'; if (r < 6.4) return '#8fb4e8'; if (r > star) return i & 1 ? '#10152e' : '#1a2448'; return ((turn + TAU) % w) / w > .5 ? i & 1 ? '#4a6ea8' : '#7a5cc0' : i & 1 ? '#2f4a7c' : '#4c3888';
            }));
            put(ctx, lenses[calm ? 0 : floor(t * 3) % 12], F.X, F.Y);
        }
        /* What will happen where, in the same dashes as everything that follows later; and the eyes that look. */
        function signs(ctx, b, s, t) {
            if (s.wall || b.attack.state === 'rest') return; const {trace} = window.ShooterX2VoidLook;
            if (b.attack.id === 'eyes') { const up = b.attack.state === 'tell' ? b.attack.p : 1; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, on = s.now.marks?.some(q => q.eye === i); put(ctx, art.watchers[i][min(3, round(up * (on ? 3 : 1.4)))], F.X + cos(a) * 58, F.Y + sin(a) * 44); } }
            F.collide?.under(ctx, b, s.full, t, art.thorn, trace); for (const o of F.marks(b, s)) trace(ctx, o.pts, clamp(o.p), o.now, t, o.soft);
        }
        function things(ctx, s, t, calm) {
            const beat = calm ? 1 : 1 + round(.5 + .5 * sin(t * 4));
            for (const o of s.things) {
                if (!o.on) continue;
                if (o.kind === 'socket') { put(ctx, art.gap, o.x, o.y); const n = 16, lit = s.held / F.SOCKET.hold; for (let i = 0; i < n; i++) { const a = i / n * TAU - PI / 2, r = 16 + (calm ? 0 : sin(t * 3)); ctx.fillStyle = i / n < lit ? '#ffffff' : GOLD; ctx.fillRect(round(o.x + cos(a) * r) - 1, round(o.y + sin(a) * r) - 1, 2, 2); } }
                if (o.kind === 'twin') put(ctx, o.k < .5 ? art.thorn : art.rings[min(3, round((o.k - .5) * 4) + beat - 1)], o.x, o.y);
                if (o.kind === 'half' && !o.near) put(ctx, art.halves[o.side > 0 ? 1 : 0], o.x, o.y);
            }
            if (s.wall === 3 && s.things[0].on) { // where they will meet, before they do
                const [l, r] = s.things; if (l.near) put(ctx, art.rings[1 + beat], s.seam, F.HALF.y); else { ctx.fillStyle = s.step === 'close' ? GOLD : DIM; for (let x = round(l.x) + 13; x < r.x - 12; x += 4) ctx.fillRect(x, F.HALF.y, 2, 1); ctx.fillRect(s.seam - 1, F.HALF.y - 1, 3, 3); }
            }
            if (s.ghost.on) { put(ctx, art.was, s.ghost.x, s.ghost.y); if (s.ghost.near > .4) put(ctx, art.rings[2], s.ghost.x, s.ghost.y); }
        }
        /* One piece in all the glass that no mirror repeats: an eye, in one of the slices, on its slow way round. */
        let eyelet = null; function alone(ctx, s, b, t, calm) {
            const peep = F.peep?.(), S = 25; if (!peep) return; if (!eyelet) { const c = canvas(S, S), image = c.getContext('2d').createImageData(S, S); eyelet = {c, image, px: new Uint32Array(image.data.buffer)}; }
            const a = (calm ? 0 : s.age * .06) + s.seed * TAU, x = round(F.X + cos(a) * 62), y = round(F.Y + 8 + sin(a) * 56); peep(eyelet.px, S, {t: calm ? t * .3 : t, r: 6, x, y, ship: {x: b.ship ?? 90, y: 226}, light: .8, lids: true}); eyelet.c.getContext('2d').putImageData(eyelet.image, 0, 0); ctx.drawImage(eyelet.c, x - 12, y - 12);
        }
        /* A piece of it at a time, while the shape before it is fought. True: all done. */
        function prepare() { if (!art) { art = make(); return false; } after ||= window.ShooterX2After.create(canvas, F); return after.ready(); }
        function draw(ctx, b, t, calm) {
            art ||= make(); after ||= window.ShooterX2After.create(canvas, F); if (b.wake && abs(b.t - asked) > .5) { asked = b.t; after.ready(); } // its clock may start again
            window.ShooterX2Glass.wear(worn());
            if (b.wake?.gone) { after.draw(ctx, b, calm, () => kept || art.glass.paint(t + 20, scene(b, t, calm))); return; }
            const s = b.wake, again = s && s.wall === 4 && s.rest <= 0, odd = s && !calm ? wrong(s) : '', now = again ? 500 + s.stepT : odd === 'still' ? floor(t * 2) / 2 : calm ? t * .2 : t;
            const pic = kept = art.glass.paint(now + 20, scene(b, t, calm));
            if (odd === 'mirror') { ctx.save(); ctx.translate(0, H); ctx.scale(1, -1); ctx.drawImage(pic, 0, 0); ctx.restore(); } else ctx.drawImage(pic, 0, 0);
            if (odd === 'step') for (let y = 40; y < H; y += 46) { const by = round((hash(y, floor(s.seed * 99)) - .5) * 24); ctx.drawImage(pic, 0, y, W, 20, by, y, W, 20); }
            if (!s) return; alone(ctx, s, b, t, calm); if (s.solved > 2 && (!s.wall || s.rest > 0)) lens(ctx, s, t, calm); signs(ctx, b, s, t); things(ctx, s, t, calm);
        }
        /* What should be behind the ship and is not, the loose edges, and an end that nobody has to believe. */
        function over(ctx, b, t, calm) {
            const s = b.wake; if (!s) return; F.collide?.over(ctx, b, s.full, b.game?.ship, t, calm); if (s.gone) { after.words(ctx, s); bar(ctx, b, t, calm); return; }
            if (s.order > .05 || !calm && wrong(s) === 'over') { ctx.fillStyle = '#06040e'; const x = round(b.x), k = s.order || 1; for (let i = 0; i < 7; i++) { const at = round((i * 31 + t * 9) % 210 - 14); for (let y = 186; y < H; y++) { const w = round((8 + 5 * sin(y * .09 + i)) * k); ctx.fillRect(at + round(4 * sin(y * .05 + i * 2)) - (w >> 1), y, w, 1); } } }
            if (s.warn > 0) { ctx.fillStyle = '#8fb4e8'; for (let y = F.STRIP; y < H; y += 3) if (hash(y, calm ? 1 : floor(t * 2)) < s.warn * .8) { const o = calm ? 0 : max(0, round(2 * sin(y * .2 + t * 3))); ctx.fillRect(1 + o, y, 1, 2); ctx.fillRect(W - 2 - o, y, 1, 2); } }
            if (s.end > 0) { const text = 'ALL SHIPS LOST'; [...text].forEach((c, i) => { if (c !== ' ') window.ShooterLetters.write(ctx, c, 12 + i * 12, 138 + round(max(0, s.end - 1.6 - hash(i, 3)) ** 2 * 60 * (calm ? .2 : 1)), i < s.end * 14 ? PALE : DIM, {size: 2}); }); }
        }
        function shard(ctx, q, b) {
            if (q.hue === F.LOOKS.HUGE) { put(ctx, art.huge[max(0, min(25, round(q.size)))], q.x, q.y); return; } if (q.hue > 0 && window.ShooterX2Shots.draw(ctx, q, F.LOOKS, b.t)) return;
            const pic = q.t < .3 ? art.seed : (q.size > 1 ? art.large : art.small)[(round(atan2(q.vy, q.vx) / TAU * 16) % 16 + 16) % 16]; put(ctx, pic, q.x, q.y); if (b.wake?.wrap) { if (q.x < 12) put(ctx, pic, q.x + W, q.y); else if (q.x > W - 12) put(ctx, pic, q.x - W, q.y); }
        }

        /* Its strength, and under it its name, on a dark strip where nothing flies. */
        function bar(ctx, b, t, calm) {
            const s = b.wake, odd = s && !calm ? wrong(s) : '', own = odd === 'full' ? 1 : b.phase ? b.hp / b.maxHp * .4 : .4 + b.hp / b.maxHp * .6, rest = b.game?.stage.then === 'xt' ? F.REST : 0, part = rest + (1 - rest) * own, lit = s?.lit || '', was = s?.was || '';
            ctx.fillStyle = K; ctx.fillRect(0, 0, W, F.STRIP); ctx.fillStyle = '#231d3a'; ctx.fillRect(0, F.STRIP, W, 1); ctx.fillStyle = '#3c3854'; ctx.fillRect(18, 4, 144, 2); ctx.fillStyle = PINK; ctx.fillRect(18, 4, round(144 * clamp(part)), 2);
            let k = s && s.since >= 0 ? clamp((s.age - s.since) / F.TURN) : 1; if (calm) k = k < .5 ? 0 : 1;
            const hint = !!lit, had = !!was, gap = round(6 * (hint ? had ? 1 : smooth((k - .1) / .6) : had ? 1 - smooth((k - .3) / .6) : 0)), torn = s && s.solved > 2 && !hint && !s.gone;
            for (let i = 0; i < 12; i++) {
                const now = (hint ? HINT : NAME)[odd === 'mirror' && !hint ? 11 - i : i], old = (had ? HINT : NAME)[i], start = (i * 5 % 12) / 12 * .62, q = clamp((k - start) / .38), turns = now !== old && k < 1, ch = q >= 1 || !turns ? now : q < .34 ? old : q < .67 ? BETWEEN[i * 3 % 8] : now, tall = turns && q > 0 && q < 1 ? abs(cos(q * 3 * PI)) : 1;
                if (ch === ' ' || torn && hash(i, calm ? 2 : floor(t * 1.6)) < .2 || b.entering > 0 && i / 12 > (1 - b.entering) * 1.5) continue;
                const mine = lit === (i < 7 ? 'c' : 'a'), ink = hint && k > .5 ? mine ? i < 7 ? s.full.on && s.full.help && sin(t * PI) > 0 ? '#fff2b0' : GOLD : PINK : DIM : PALE, x = 24 + i * 11 + (i < 7 ? 6 - gap : gap - 6), g = window.ShooterLetters.letter(ch, ink, 2, K), h = max(2, round(g.height * tall));
                if (s?.inside) { // they go after the ship, the lit ones last
                    const p = clamp((s.inside - .5 - (i < 7 ? .5 + i * .09 : (i - 7) * .09)) / .9), e = p * p; if (p >= 1) continue; const lit_ = i < 7 && s.inside < .5 ? window.ShooterLetters.letter(ch, '#fff6d8', 2, GOLD) : g, w = max(1, round(g.width * (1 - e * .8)) ), tall_ = max(1, round(g.height * (1 - e * .8)));
                    ctx.drawImage(window.ShooterPixels.sized(lit_, w, tall_), round(x + (F.X - 6 - x) * e + 14 * sin(p * PI) * (i & 1 ? 1 : -1)), round(9 + (F.Y - 15) * e)); continue;
                }
                ctx.drawImage(window.ShooterPixels.sized(g, g.width, h), x, 9 + round((g.height - h) / 2)); if (hint && k > .5 && mine) { ctx.fillStyle = ink; ctx.fillRect(x - 1, 23, 12, 2); }
            }
        }
        const under = (ctx, q) => window.ShooterX2Shots.under(ctx, q, F.LOOKS); // before all of them
        return {draw, prepare, over, under, shard, bar, orb: (ctx, b, x, y) => F.collide?.orb(ctx, b.wake?.full, x, y)};
    }
    return {create};
});

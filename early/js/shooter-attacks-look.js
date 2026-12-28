/*
 * The shapes of the stranger bullets (shooter-attacks.js), and how a foe swells before it throws one.
 * The rule for the eye: what can hurt has a white heart, the bullet color of its world and a dark line round it.
 * A boss with a family of its own (shooter-bullets.js) has them in its colors: own(from) says which, or nothing.
 * What cannot hurt has no heart. Every kind is told by its outline alone. Pixels are cut once per color.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k1-attacks.js'), [require('./shooter-k2-enemies.js'), require('./shooter-k5-enemies.js')]); else root.ShooterAttacksLook = make(root.ShooterK1Attacks, []);
})(typeof self !== 'undefined' ? self : this, function (k1, packs) {
    'use strict';

    const {round, sin, cos, floor, abs, max, min} = Math, TAU = Math.PI * 2, H = 270;
    const SHAPES = {
        shy: ['R...R...R', '.R.KRK.R.', '..RRRRR..', '.KRWWWRK.', 'RRRWWWRRR', '.KRWWWRK.', '..RRRRR..', '.R.KRK.R.', 'R...R...R'],
        spent: ['..G..', '.....', 'G...G', '.....', '..G..'],
        skip: ['..KKKKKK..', '.KRRRRRRK.', 'KRWWWWWRRK', 'KRRRRRRRRK', '.KKRRRRKK.', '...KKKK...'], skipped: ['..KKK..', '.KRRRK.', 'KRWWRRK', 'KRWWRRK', 'KRWRRRK', '.KRRRK.', '..KKK..'],
        rain: ['KKK.....', 'KRRK....', 'KRWRK...', '.KRWRK..', '..KRWRK.', '...KRWRK', '....KRRK', '.....KKK'],
        seed: ['...K...', '..KRK..', '.KRRRK.', '.KRWRK.', 'KRRWRRK', 'KRWWWRK', 'KRWWWRK', '.KRRRK.', '..KKK..'], cracked: ['..K.K..', '.KR.RK.', 'KRR.RRK', 'KRW.WRK', 'KR.W.RK', 'KRW.WRK', 'KRR.RRK', '.KR.RK.', '..K.K..'],
        petal: ['.KKK.', 'KRRRK', 'KRWWK', '.KWRK', '..KK.'],
        moon: ['....KKKKK....', '..KKRRRRRKK..', '.KRRWWWWRRRK.', '.KRWWWWWWRRK.', 'KRWWRRWWWWRRK', 'KRWWRRWWWWRRK', 'KRWWWWWWRWRRK', 'KRWWWWWWWWRRK', 'KRRWWRWWWRRRK', '.KRRWWWWRRRK.', '.KRRRRRRRRRK.', '..KKRRRRRKK..', '....KKKKK....'], splinter: ['..K..', '.KWK.', 'KWWRK', '.KRK.', '..K..'],
        stone: ['....KKKKKKK....', '..KKRRRRRRRKK..', '.KRRRRRRRRRRRK.', '.KRRWWWWWWWRRK.', 'KRRWWKKKKKWWRRK', 'KRWWKRRRRRKWWRK', 'KRWKRRWWWRRKWRK', 'KRWKRRWWWRRKWRK', 'KRWKRRWWWRRKWRK', 'KRWWKRRRRRKWWRK', 'KRRWWKKKKKWWRRK', '.KRRWWWWWWWRRK.', '.KRRRRRRRRRRRK.', '..KKRRRRRRRKK..', '....KKKKKKK....'],
        waiter: ['KKKKKKK', 'KRRRRRK', '.KRWRK.', '..KWK..', '.KRWRK.', 'KRWWWRK', 'KKKKKKK'], leaving: ['KK...KK', 'KRKKKRK', 'KRRWRRK', '.KWWWK.', 'KRRWRRK', 'KRKKKRK', 'KK...KK'],
        mimic: ['KK.....KK', 'KRK...KRK', 'KRRKKKRRK', 'KRRWWWRRK', '.KRWWWRK.', '..KRWRK..', '...KRK...', '....K....'],
        twin: ['...K...', '..KRK..', '.KRWRK.', 'KRWWWRK', '.KRWRK.', '..KRK..', '...K...'], false: ['...G...', '..G.G..', '.G...G.', 'G.....G', '.G...G.', '..G.G..', '...G...'],
        bubble: ['......KKKKK......', '....KKLLLLLKK....', '...KLL.....LLK...', '..KL.........LK..', '.KL..LL.......LK.', '.KL.L.........LK.', 'KL..L..........LK', 'KL.............LK', 'KL.............LK', 'KL.............LK', 'KL.............LK', '.KL...........LK.', '.KL.........L.LK.', '..KL......LL.LK..', '...KLL.....LLK...', '....KKLLLLLKK....', '......KKKKK......'],
        pin: ['..KKK..', '.KRRRK.', 'KRWRWRK', 'KRRWRRK', 'KRWRWRK', '.KRRRK.', '..KKK..'], bead: ['.K.', 'KWK', '.K.'],
        ribbon: ['...KKK...', '..KRWRK..', '.KRWWWRK.', 'KRWWWWWRK', '.KRWWWRK.', '..KRWRK..', '...KKK...'],
        letter: ['...KKK...', '..KWWWK..', '..KWRWK..', '.KWK.KWK.', '.KWWWWWK.', 'KWRKKKRWK', 'KWK...KWK', 'KKK...KKK'], small: ['.K.', 'KWK', 'KRK', '.K.']
    };
    Object.assign(SHAPES, k1.SHAPES);
    const ICON = {thread: 'pin', twins: 'twin', gaze: 'stone', letter: 'letter'}, SMOKE = '#a9a4c4';

    let added = 0; // packs whose shapes came later
    const join = pack => { if (pack.SHAPES) { Object.assign(SHAPES, pack.SHAPES); added++; } }; packs.forEach(join);

    function create(makeCanvas) {
        const inked = new Map(); let art = null, rim = '', whose = false;
        function dress(colour, family = false) { // once per world and per color of a boss
            if (colour === rim && family === whose) return; rim = colour; whose = family; const key = `${colour}${added}${family}`; art = inked.get(key); if (art) return; art = {}; inked.set(key, art);
            for (const [name, rows] of Object.entries(SHAPES)) {
                const w = max(...rows.map(r => r.length)), c = art[name] = makeCanvas(w, rows.length), x = c.getContext('2d');
                rows.forEach((row, j) => { for (let i = 0; i < w; i++) { const k = row[i]; if (!k || k === '.') continue; x.fillStyle = k === 'K' ? '#07040f' : k === 'W' ? '#ffffff' : k === 'G' ? SMOKE : k === 'L' && !family ? '#dff6ff' : k === 'M' ? '#5a9cff' : colour; x.fillRect(i, j, 1, 1); } });
            }
            const flip = art.rain, back = art.niar = makeCanvas(flip.width, flip.height), x = back.getContext('2d'); x.translate(flip.width, 0); x.scale(-1, 1); x.drawImage(flip, 0, 0);
        }
        const put = (ctx, name, x, y) => { const a = art[name]; ctx.drawImage(a, round(x - a.width / 2), round(y - a.height / 2)); };
        /* A solid line of small squares, dark round it. */
        function join(ctx, x0, y0, x1, y1, thick) { // a thin one in the color of its family is all color
            const n = max(1, floor(max(abs(x1 - x0), abs(y1 - y0)) / 2));
            ctx.fillStyle = '#07040f'; for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n) - thick, round(y0 + (y1 - y0) * i / n) - thick, thick * 2 + 1, thick * 2 + 1);
            ctx.fillStyle = thick > 2 || whose ? rim : '#ffffff'; const t = thick - 1; for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n) - t, round(y0 + (y1 - y0) * i / n) - t, t * 2 + 1, t * 2 + 1);
            if (thick > 2 || whose && thick > 1) { ctx.fillStyle = '#ffffff'; for (let i = 0; i <= n; i++) ctx.fillRect(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), 1, 1); }
        }
        const LAST = {n: -1, x: 0, y: 0};
        /* Lines first, so that heads and pins lie on them. */
        function lines(ctx, g, inkFor) {
            LAST.n = -1;
            for (const b of g.bullets) {
                if (!b.on || b.kind !== 'stroke' && b.kind !== 'pin' && b.kind !== 'bead' && b.kind !== 'trail') continue;
                inkFor(b); const near = b.n === LAST.n && abs(b.x - LAST.x) + abs(b.y - LAST.y) < 14; // the pool does not always keep neighbors together
                if (!b.safe) join(ctx, near ? LAST.x : b.x, near ? LAST.y : b.y, b.x, b.y, b.kind === 'stroke' ? 2 : b.kind === 'trail' ? 3 : 1);
                LAST.n = b.n; LAST.x = b.x; LAST.y = b.y;
            }
        }
        function gaze(ctx, b, calm) {
            if (b.v > .55 && b.v < 1.5) { put(ctx, 'stone', b.x, b.y); return; }
            const closing = b.v > 0 && b.v <= .55, r = closing ? 17 - 9 * b.v / .55 : b.v ? 9 : 11, n = closing ? 16 : 8, turn = calm ? 0 : b.t * 1.4;
            for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? closing ? '#ffffff' : SMOKE : '#07040f'; const s = pass ? 2 : 4; for (let i = 0; i < n; i++) { const a = turn + i / n * TAU; ctx.fillRect(round(b.x + cos(a) * r - s / 2), round(b.y + sin(a) * r - s / 2), s, s); } }
        }
        /* Every bullet with a kind. Returns nothing; plain ones are drawn by shooter.js. */
        function draw(ctx, g, colour, time, calm, own, sign) {
            const inkFor = b => { const c = b.from ? own(b.from) : null; dress(c || colour, !!c); };
            lines(ctx, g, inkFor);
            for (const b of g.bullets) {
                if (!b.on || !b.kind) continue;
                const {x, y} = b; if (y < -12 || y > H + 12) continue;
                if (sign(b)) continue; inkFor(b);
                switch (b.kind) {
                    case 'shy': put(ctx, b.safe ? 'spent' : 'shy', x, y); break;
                    case 'skip': put(ctx, !calm && floor(b.t * 7) & 1 ? 'skipped' : 'skip', x, y); break;
                    case 'rain': put(ctx, b.vx > 0 ? 'rain' : 'niar', x, y); break;
                    case 'seed': put(ctx, b.t > .85 ? 'cracked' : 'seed', x + (calm || b.t < .85 ? 0 : floor(b.t * 24) & 1), y); break;
                    case 'gaze': gaze(ctx, b, calm); break;
                    case 'waiter': put(ctx, b.v > 0 ? 'leaving' : 'waiter', x + (calm || !b.v ? 0 : floor(b.v * 30) % 3 - 1), y); break;
                    case 'gone': put(ctx, 'leaving', x, y); break;
                    case 'twin': { put(ctx, 'twin', x, y); ctx.fillStyle = rim; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + (calm ? 0 : b.t * 2); ctx.fillRect(round(x + cos(a) * 7), round(y + sin(a) * 7), 1, 1); } break; }
                    case 'bubble': { put(ctx, 'bubble', x, y); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + (calm ? .5 : b.t * 1.5); put(ctx, 'splinter', x + cos(a) * 3.6, y + sin(a) * 3.6); } break; }
                    case 'stroke': case 'bead': case 'trail': if (b.safe) { ctx.fillStyle = SMOKE; ctx.fillRect(round(x), round(y), 1, 1); } break;
                    default: { const kind = k1.frame(b); if (art[kind]) put(ctx, kind, x, y); } // the rest is drawn by its own world
                }
            }
        }
        /* Before it is thrown: the shape itself, small light closing in on it from four sides. */
        function swell(ctx, kind, x, y, p) {
            const name = ICON[kind] || kind, r = round(18 - 9 * p); if (p > .35) put(ctx, name, x, y); else put(ctx, 'bead', x, y);
            for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? '#ffe066' : '#07040f'; const s = pass ? 2 : 4; for (let i = 0; i < 4; i++) { const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1; ctx.fillRect(round(x + sx * r - s / 2), round(y + sy * r - s / 2), s, s); } }
        }
        function tells(ctx, g, colour, brew, own) {
            dress(colour);
            for (const e of g.enemies) if (e.state && e.brew > 0) swell(ctx, e.what, e.x, e.y + 5, 1 - e.brew / brew);
            for (const e of g.enemies) if (e.state && e.sign > 0) swell(ctx, 'bead', e.x, e.y + 5, e.sign); // a pattern of shooter-long.js
            const {boss} = g; if (!boss.on || boss.dying > 0) return;
            if (boss.sign > 0) swell(ctx, 'bead', boss.x, boss.y + 10, boss.sign);
            const now = (boss.attacks || boss.def.phases[boss.phase].attacks)[boss.attack.index]; if (now?.warn && now.id === boss.attack.id && boss.attack.state !== 'rest') { now.warn(ctx, boss, g); return; } // a sign of its own, also for what follows later in the same attack
            if (boss.attack.state !== 'tell') return; if (!now?.shows || now.id !== boss.attack.id) return;
            const c = own(now.id); if (c) dress(c, true); for (const [x, y] of now.from) swell(ctx, now.shows, boss.x + x, boss.y + y, min(1, boss.attack.p * 1.1));
        }
        return {draw, tells};
    }
    return {create, join, SHAPES};
});

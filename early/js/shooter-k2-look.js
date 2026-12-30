/*
 * What the rules of the three worlds of shooter-k2-stages.js look like on the screen. Everything is made for this site,
 * baked once, and set on whole pixels. under: behind the creatures; over: on the ship; top: on the shots.
 */
(function () {
    'use strict';
    const K = '#07040f', {round, floor, sin, abs, min, max} = Math, W = 180, H = 270;
    const INK = {K, W: '#ffffff', P: '#e4f0f8', Q: '#94aabc', Y: '#ffc030', O: '#e87830', R: '#c84438', G: '#88c850', B: '#a86038', C: '#f4dcb0', S: '#7ce8f8', T: '#e8fcff'};
    const DRAWN = {
        /* Dinner: a fried egg, a skewer, a pie, soup with one onion ring. The plate is the same. */
        plate0: ['....WWWWWW....', '..WWWYYYWWWW..', '.WWWYWYYYWWWW.', '.WWWYYYYOWWWW.', 'KQWWWYYOWWWWQK', 'KPQWWWWWWWWQPK', '.KPPQQQQQQPPK.', '..KKPPPPPPKK..', '....KKKKKK....'],
        plate1: ['............Q.', '..RR.GG.OO.Q..', '.RRRRGGGOOOQ..', '.RRRQGGQOOQ...', 'KQRQQGQQOQQPQK', 'KPQQQQQQQQQQPK', '.KPPQQQQQQPPK.', '..KKPPPPPPKK..', '....KKKKKK....'],
        plate2: ['....T..T......', '.....T..T.....', '...CCCCCCCC...', '..CBCCBCCBCC..', 'KQBCCBCCBCCBQK', 'KPQBBBBBBBBQPK', '.KPPQQQQQQPPK.', '..KKPPPPPPKK..', '....KKKKKK....'],
        plate3: ['.....T..T.....', '....T..T......', '..QPPPPPPPPQ..', '.KPOYYOOYYOPK.', '.KPPYOYYOYPPK.', '..KPPPPPPPPK..', '...KPPPPPPK...', '....KQQQQK....', '.....KKKK.....'],
        flame: ['..Y..', '.YWY.', '.YWY.', 'YWWWY', 'YWWWY', 'OYWYO', 'OYYYO', '.OYO.', '.R.R.', '..R..'],
        puff0: ['..TT..', '.TSST.', 'TS..ST', 'T....T', '.T..T.', '..TT..'], puff1: ['.TT.', 'T..T', 'T..T', '.TT.'], burner: ['.KKKKKKKKKKKKKKKKKKKKKK.', 'KQQKQQKQQKQQQQKQQKQQKQQK', '.KKKKKKKKKKKKKKKKKKKKKK.'],
        /* Paper stars: waiting, joined, and the one to go back to. */
        star: ['....K....', '...KYK...', 'KKKKYKKKK', 'KYYYWYYYK', '.KYWWWYK.', '..KYWYK..', '.KYYKYYK.', '.KYK.KYK.', '..K...K..'], joined: ['....K....', '...KSK...', 'KKKKSKKKK', 'KSSSWSSSK', '.KSWWWSK.', '..KSWSK..', '.KSSKSSK.', '.KSK.KSK.', '..K...K..'],
        hare: ['...KK.....KK...', '..KWWK...KWWK..', '..KWRK...KRWK..', '..KWRK...KRWK..', '..KWWRK.KRWWK..', '...KWWKKKWWK...', '...KWWWWWWWK...', '..KWWWWWWWWWK..', '..KWKWWWWWKWK..', '..KWWWWRWWWWK..', '...KWWKKKWWK...', '..KCWWWWWWWCK..', '.KCWWWWWWWWWCK.', '.KWWCWWWWWCWWK.', 'KWWKCWWWWWCKWWK', 'KWK.KCWWWCK.KWK', '.K..KWWKWWK..K.', '....KWWKWWK....', '...KWWK.KWWK...', '...KKK...KKK...'],
        fish: ['..........K..........', '........KKSKK........', '.......KSSSSSK.......', '......KSWWSWWSK......', '.....KSWKWSWKWSK.....', '.....KSWWWSWWWSK.....', '.....KSSWSSSWSSK.....', '.....KSSSSRSSSSK.....', '....KTSSSSSSSSSTK....', '..KKTTKSTSTSTSKTTKK..', '.KTTTKSSTSTSTSSKTTTK.', 'KTTTK.KSSTSTSSK.KTTTK', 'KKKK..KSTSTSTSK..KKKK', '......KSSTSTSSK......', '.......KSTSTSK.......', '........KSSSK........', '.......KKSSSKK.......', '......KTTKSKTTK......', '.....KTTTK.KTTTK.....', '.....KKKK...KKKK.....']
    };
    let art = null;
    function baked() {
        if (art) return art; art = {};
        for (const [name, rows] of Object.entries(DRAWN)) { const c = art[name] = document.createElement('canvas'); c.width = max(...rows.map(r => r.length)); c.height = rows.length; const x = c.getContext('2d'); rows.forEach((row, j) => [...row].forEach((k, i) => { if (k !== '.') { x.fillStyle = INK[k]; x.fillRect(i, j, 1, 1); } })); }
        return art;
    }
    const put = (ctx, name, x, y) => { const a = baked()[name]; ctx.drawImage(a, round(x - a.width / 2), round(y - a.height / 2)); };
    const box = (ctx, ink, x, y, w, h) => { ctx.fillStyle = ink; ctx.fillRect(round(x), round(y), w, h); };

    /* ---------- The Fever Kitchen ---------- */

    const COLUMN = 13, HOT = .62, LETTERS = [['#.#', '###', '#.#'], ['###', '#.#', '###'], ['##.', '.#.', '.##'], ['###', '.#.', '.#.'], ['#.#', '.#.', '#.#']];
    function steam(ctx, g, time, calm) {
        for (const s of g.steam) {
            if (!s.on) continue; const floorAt = min(264, g.heat.soup ? g.heat.soup - 2 : 264); if (!g.heat.soup) put(ctx, 'burner', s.x, 265);
            if (s.t < s.tell) { for (let i = 0; i < 4; i++) { const k = (s.t * 1.6 + i * .27) % 1; put(ctx, 'puff1', s.x - 9 + i * 6, floorAt - 3 - k * 13); } continue; }
            const left = s.t - s.tell, high = min(1, left * 3) * min(1, (s.hold - left) * 3) * 118;
            for (let side = -1; side <= 1; side += 2) for (let y = 0; y < high; y += 5) box(ctx, '#b8f4ff', s.x + side * (COLUMN + sin(y * .09 + (calm ? 0 : time * 5) + side)) - 1, floorAt - y, 2, 3); // its edge is where it stops helping
            for (let i = 0; i < 9; i++) { const k = ((calm ? 0 : time * .75) + i * .111) % 1; if (k * 118 < high) put(ctx, i & 1 ? 'puff0' : 'puff1', s.x + sin(i * 2.4 + k * 5) * 8, floorAt - k * 118); }
        }
    }
    function soup(ctx, g, time, calm) {
        const top = g.heat.soup; if (!top || top > H) return; const t = calm ? 0 : time, near = top < 205;
        for (let x = 0; x < W; x += 2) { const y = round(top + 1.6 * sin(x * .07 + t * 2) + sin(x * .19 - t * 1.4)); box(ctx, K, x, y - 2, 2, 2); box(ctx, near ? '#ffe0a0' : '#f0b058', x, y, 2, 2); box(ctx, '#b8602c', x, y + 2, 2, 5); box(ctx, '#764124', x, y + 7, 2, H - y); }
        for (let i = 0; i < 16; i++) { // alphabet soup; it does not say anything, it only looks as if
            const y = top + 13 + (i * 37 % 80), x = (i * 53 + t * (4 + i % 3 * 3)) % (W + 10) - 5; if (y > H) continue; const rows = LETTERS[i % 5];
            for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) if (rows[j][k] === '#') box(ctx, '#d49450', x + k * 2, y + j * 2 + sin(t + i) * 1.5, 2, 2);
        }
        for (let i = 0; i < 5; i++) { const k = (t * .5 + i * .2) % 1, x = (i * 71 + 19) % W; if (k > .5) { const r = k > .8 ? 3 : 2; box(ctx, K, x - r - 1, top - r - 1, r * 2 + 2, r + 2); box(ctx, '#f0b058', x - r, top - r, r * 2, r + 1); } }
    }
    function gauge(ctx, g, time, calm) {
        const {ship, heat} = g; if (ship.dead > 0 || g.state !== 'play') return; const x = round(ship.x) - 16, y = min(263, round(ship.y) + 14), long = round(heat.v * 30), hot = heat.v >= HOT, mark = round(HOT * 30);
        box(ctx, K, x - 1, y - 1, 34, 6); box(ctx, '#38404c', x + 1, y + 1, 30, 2);
        if (heat.out) { for (let i = 0; i < 30; i += 4) box(ctx, '#94a0ac', x + 1 + i, y + 1 + (i >> 2 & 1), 2, 1); }
        else { box(ctx, '#7ce8f8', x + 1, y + 1, min(long, mark), 2); if (hot) box(ctx, '#ffc030', x + 1 + mark, y + 1, long - mark, 2); }
        box(ctx, '#ffffff', x + 1 + mark, y - 1, 1, 6); // from here on the shots are hot
        if (heat.whistle) for (let i = 0; i < 6; i++) { const k = ((calm ? 0 : time * 2.4) + i / 6) % 1; put(ctx, 'puff1', ship.x + (i & 1 ? 1 : -1) * (9 + k * 14), ship.y - 4 - k * 9); }
        if (heat.out) for (let i = 0; i < 3; i++) { const k = ((calm ? .3 : time * .8) + i / 3) % 1; box(ctx, '#5c6470', ship.x - 3 + i * 3, ship.y - 9 - k * 16, 3, 3); }
    }
    function plates(ctx, g) { for (const p of g.plates) if (p.on) put(ctx, `plate${p.what}`, p.x, p.y); }
    function bell(ctx, g, calm) { // somebody rang: a ring of little marks runs outward from the ship
        const k = 1 - g.heat.bell / 1.6; if (!g.heat.bell || calm && k > .5) return; const r = calm ? 26 : 12 + k * 74;
        for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; box(ctx, i & 1 ? '#fff0c0' : '#ffc030', g.ship.x + Math.cos(a) * r - 1, g.ship.y + sin(a) * r - 1, 2, 2); }
    }

    /* ---------- The Paper Zodiac ---------- */

    const DIGITS = ['.#.##..#..#.###', '##...#.#.#..###', '##...#.#...###.', '#.##.####..#..#', '####..##...###.', '.###..####.####', '###..#.#.#..#..', '####.#####.####', '####.####..###.'];
    /* A line of stitches from one star to the next. */
    function thread(ctx, x0, y0, x1, y1, ink, gap, run) {
        const long = Math.hypot(x1 - x0, y1 - y0), n = floor(long / gap); for (let pass = 0; pass < 2; pass++) for (let i = 0; i <= n; i++) { const k = ((i + run % 1) * gap) / (long || 1); if (k > 1) continue; const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; if (pass) box(ctx, ink, x - 1, y - 1, 2, 2); else box(ctx, K, x - 2, y - 2, 4, 4); }
    }
    let whale = null;
    function paperWhale() { // too big to be written down row by row
        if (whale) return whale; const c = whale = document.createElement('canvas'); c.width = 84; c.height = 56; const x = c.getContext('2d'), body = (u, v) => ((u - 42) / 40) ** 2 + ((v - 30) / 19) ** 2 < 1 || v > 38 && abs(abs(u - 42) - 12) < (v - 38) * .9 && v < 52 && abs(u - 42) > 3 || abs(u - 42) < 4 && v > 4 && v < 14;
        for (let v = 0; v < 56; v++) for (let u = 0; u < 84; u++) { let edge = false; const into = body(u, v); if (!into) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (body(u + a, v + b)) edge = true; if (!edge) continue; } const fold = (u + v) % 14; x.fillStyle = edge ? K : v > 34 ? (u % 5 < 1 ? '#6a6c88' : '#72748e') /* faint: it sails across the whole picture */ : fold < 1 ? '#3c5e9c' : v < 20 ? '#4e74b4' : '#4468a8'; x.fillRect(u, v, 1, 1); }
        for (const side of [-1, 1]) { x.fillStyle = '#ffffff'; x.fillRect(42 + side * 22 - 3, 24, 6, 6); x.fillStyle = K; x.fillRect(42 + side * 22 - 1, 25, 3, 4); } x.fillStyle = K; x.fillRect(36, 34, 12, 2); return c;
    }
    function memory(ctx, g, time, calm) { // every animal that was drawn stays up there, small, and looks
        const {sky} = g.chart; for (let k = 0; k < sky.length; k++) {
            const f = sky[k]; if (!f.on) continue; const cx = 24 + k % 3 * 58 + (k > 2 ? 14 : 0), cy = 34 + floor(k / 3) * 62; let mx = 0, my = 0; for (let i = 0; i < f.n; i++) { mx += f.pts[i * 2] / f.n; my += f.pts[i * 2 + 1] / f.n; }
            for (let i = 0; i < f.n; i++) { const j = (i + 1) % f.n, x0 = cx + (f.pts[i * 2] - mx) * .4, y0 = cy + (f.pts[i * 2 + 1] - my) * .4, x1 = cx + (f.pts[j * 2] - mx) * .4, y1 = cy + (f.pts[j * 2 + 1] - my) * .4, n = floor(Math.hypot(x1 - x0, y1 - y0) / 4); for (let s = 1; s < n; s++) box(ctx, '#5870a8', x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n, 1, 1); box(ctx, '#c8a868', x0 - 1, y0 - 1, 2, 2); }
            const to = g.boss.on ? g.boss : g.ship, lx = max(-1, min(1, (to.x - cx) / 30)), ly = max(-1, min(1, (to.y - cy) / 30)), shut = !calm && sin(time * .7 + k * 2) > .97; for (const side of [-1, 1]) { box(ctx, '#b8c4d8', cx + side * 4 - 2, cy - 1 + (shut ? 1 : 0), 3, shut ? 1 : 3); if (!shut) box(ctx, K, cx + side * 4 - 1 + round(lx), cy + round(ly), 1, 1); }
        }
    }
    function zodiac(ctx, g, time, calm) {
        const {stars, path, count, beast, rest} = g.chart, run = calm ? 0 : -time * 2, dots = !!g.rules.dots;
        for (const b of g.bullets) if (b.on && b.kind.startsWith('snips')) { const lit = b.safe && !calm && floor(b.t * 5) & 1; for (let x = 4; x < W; x += 7) if (b.n > 0 ? x > b.x + 6 : x < b.x - 6) box(ctx, lit ? '#ffffff' : '#ff9aa8', x, b.y, 4, 1); }
        for (let i = 1; i < count; i++) thread(ctx, stars[path[i - 1]].x, stars[path[i - 1]].y, stars[path[i]].x, stars[path[i]].y, '#8fe4ff', 6, run);
        if (rest > 0 && count) thread(ctx, stars[path[count - 1]].x, stars[path[count - 1]].y, stars[path[0]].x, stars[path[0]].y, '#8fe4ff', 6, run);
        else if (count && g.ship.dead <= 0) { const s = stars[path[count - 1]]; thread(ctx, s.x, s.y, g.ship.x, g.ship.y - 6, '#6888b0', 9, run); }
        for (let i = 0; i < stars.length; i++) {
            const s = stars[i]; if (!s.on) continue; let at = -1; for (let k = 0; k < count; k++) if (path[k] === i) at = k; if (!dots && s.t > 8.5 && floor(s.t * 5) & 1 && !calm) { box(ctx, '#ffc030', s.x - 1, s.y - 1, 3, 3); continue; }
            put(ctx, at < 0 ? 'star' : 'joined', s.x, s.y); const next = dots ? s.n === count : !at && count > 2;
            if (next) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + (calm ? 0 : time), r = 9 + (calm ? 0 : sin(time * 4)); box(ctx, '#ffffff', s.x + Math.cos(a) * r - 1, s.y + sin(a) * r - 1, 2, 2); }
            if (dots && at < 0) { const d = DIGITS[s.n]; box(ctx, K, s.x - 2, s.y - 13, 5, 7); for (let k = 0; k < 15; k++) if (d[k] === '#') box(ctx, '#ffffff', s.x - 1 + k % 3, s.y - 12 + floor(k / 3), 1, 1); }
        }
        if (!beast.on) return; const hop = beast.kind === 'hare' && !calm ? -abs(sin(beast.t * 6)) * 7 : 0;
        if (beast.kind === 'whale') { const c = paperWhale(); ctx.drawImage(c, round(beast.x - 42), round(beast.y - 28)); } else put(ctx, beast.kind, beast.x, beast.y + hop);
    }

    /* ---------- Opposites Fair ---------- */

    const POLES = ['#ff7c6c', '#6cb0ff'];
    function poles(ctx, g, time, calm) {
        const {ship} = g, pull = g.magnet; if (ship.dead > 0 || g.state === 'over') return; const x = round(ship.x), y = round(ship.y), ink = POLES[ship.hue], out = pull.flash ? 1 - pull.flash / .35 : 0, r = 21 + (calm ? 0 : out * 26);
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + (calm ? 0 : pull.spin * .8); if (ship.hue && i & 1) continue; box(ctx, ink, x + Math.cos(a) * r - 1, y + sin(a) * r - 1, 2, 2); } // sixteen dots for plus, eight for minus
        const at = min(262, y + 15); box(ctx, K, x - 5, at - 1, 11, 7); if (!ship.hue) box(ctx, '#ffffff', x, at, 1, 5); box(ctx, '#ffffff', x - 2, at + 2, 5, 1); for (const side of [-1, 1]) box(ctx, ink, x + side * 4, at, 1, 5);
    }
    function threads(ctx, g) { // what it draws in is on a short line of filings
        const {ship} = g; if (ship.dead > 0) return; for (const b of g.bullets) { if (!b.on || b.safe || b.hue < 0 || b.hue === ship.hue) continue; const dx = b.x - ship.x, dy = b.y - ship.y, d = Math.hypot(dx, dy); if (d > 48) continue; for (let k = 14; k < d - 6; k += 4) box(ctx, '#d8d0e8', ship.x + dx * k / d, ship.y + dy * k / d, 1, 1); }
    }

    window.ShooterK2Look = {
        under(ctx, g, time, calm) { if (g.chart && (g.rules.chart || g.rules.dots)) memory(ctx, g, time, calm); if (g.rules.heat) { soup(ctx, g, time, calm); steam(ctx, g, time, calm); } },
        over(ctx, g, time, calm) { if (g.rules.heat) { plates(ctx, g); gauge(ctx, g, time, calm); bell(ctx, g, calm); } if (g.rules.chart || g.rules.dots) zodiac(ctx, g, time, calm); if (g.rules.poles) { threads(ctx, g); poles(ctx, g, time, calm); } },
        /* Not in front of a boss: there the shots themselves pass under it as well (shooter-power-look.js). */
        top(ctx, g) { if (g.rules.heat) for (const s of g.shots) if (s.on && s.hot > 1 && !(g.boss.on && Math.hypot(s.x - g.boss.x, s.y - g.boss.y) < 60)) put(ctx, 'flame', s.x, s.y); }
    };
})();

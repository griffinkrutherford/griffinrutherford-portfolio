/*
 * What aMAZEment's menus look like (js/arcade-menu.js lays the real buttons over them). The whole menu is one street: every choice is a door,
 * the purse walks to it, the levels are a paper map, a pause is a look into the purse, and the end is an empty pocket.
 *
 * Wide windows get a picture of 288 by 180, upright ones 180 pixels across and as tall as the window: then the street is one tall house.
 * Still parts are painted once and kept; people, coins and signs are drawn over them.
 *
 *   ArcadeMenu.create({look: MazeMenu.create({figures}), info: () => ({...}), frame: () => MazeMenu.frame(element)})
 *     info: {home: a stage, streetOf(stage) gives its {bricks, roofs, ground, sky, far, weather, cast}, difficulty, difficulties: [{id, name, note}],
 *            worlds: [{name, roof, stops: [{id, name, boss, open, cleared, cast, facts}]}], more: is anything still locked, chosen, choose(id), stage: the one just played,
 *            frame: the game's canvas, demo(on): lets the machine play and says where its purse is, best, rows, place, score, touch, code, won, lost}
 */
window.MazeMenu = (() => {
    'use strict';
    const {canvas, createPen, dither, hash, ranks, viewOf, drawView, fold, rows, among} = window.ArcadeMenu, street = window.MazeStreet;
    const INK = '#1b0a10', LIT = '#ffc94d', GLOW = '#ffe9a8', CREAM = '#f3e2c8', GOLD = '#f2b63c', BRASS = '#a8701c', WINE = '#5a2a30', RUST = '#a8604c', STONE = '#c9a08c';
    const DOWN = 2, CENTER = {align: 'center'}, SHADED = {align: 'center', edge: INK};
    const COIN_STREET = [['#a8503f', '#7c3436', '#c46a50'], ['#7d4a78', '#5a3260', '#96608e'], ['#b56a44', '#874a36', '#cf8658'], ['#5f4a86', '#44345f', '#7a62a4']];
    const ROOFS = [['#5a4a8c', '#3c3066', '#7f6cb4'], ['#8a3f4a', '#5e2838', '#b05a5c'], ['#4a5a80', '#323e5c', '#6a7ca4'], ['#a35a3a', '#6f3a30', '#c87a50']], DOORS = ['#2f8f86', '#3a4a80', '#7a2f4a', '#2f6a4a', '#a8702c'];
    const count = n => n.toLocaleString('en-US'), index = (m, act) => m.items.findIndex(item => item.act === act), upright = m => m.H > m.W;

    /* The picture's size for a window, and where it lies: whole device pixels, never larger than fits. */
    function frame(el) {
        const {width, height} = el.getBoundingClientRect(), ratio = window.devicePixelRatio || 1, tall = height > width, W = tall ? 180 : 288, least = tall ? 300 : 180;
        const pixel = Math.max(1, Math.floor(Math.min(width / W, height / least) * ratio + .001)) / ratio, H = tall ? Math.min(430, Math.floor(height / pixel)) : 180 * pixel < 200 ? Math.max(180, Math.min(240, Math.floor(height / pixel))) : 180, /* a small glass is used to its edge, so that its buttons suit a finger */ whole = v => Math.round(v * ratio) / ratio;
        const x = whole((width - W * pixel) / 2), y = whole((height - H * pixel) / 2);
        for (const [name, v] of [['--pixel', pixel], ['--menu-x', x], ['--menu-y', y], ['--menu-w', W * pixel], ['--menu-h', H * pixel]]) el.parentElement.style.setProperty(name, `${v}px`); // for what the page itself lays over the picture
        // The tube's lines lie on the menu's pixels.
        el.style.setProperty('--pixel', `${pixel}px`); window.Arcade?.tube.lay(el, pixel); for (const [name, far] of [['--line-left', x], ['--line-top', y]]) el.style.setProperty(name, `${far % pixel}px`);
        // Sound and Close lie on the picture's upper right corner; headings keep out of there. In a machine they are on its panel instead.
        const dialog = el.closest('dialog'), tools = dialog?.hasAttribute('data-menu') && !dialog.dataset.view && el.closest('.maze-panel')?.querySelector('.maze-hud');
        const from = el.getBoundingClientRect(), taken = tools && tools.offsetWidth ? tools.getBoundingClientRect() : null;
        const close = dialog?.querySelector('[data-act="close"]')?.getBoundingClientRect(), high = from.top + y, middle = close?.height ? Math.round((close.top + close.height / 2 - high) / pixel) : -1;
        return {el, pixel, W, H, x, y, line: middle > 0 && middle < 40 && close.bottom > high ? middle : null, head: taken ? [Math.max(0, Math.ceil((from.left + x + W * pixel - taken.left) / pixel)), Math.ceil(tools.offsetHeight / pixel)] : [0, 0]};
    }

    /* A still picture as large as the window, painted once: paint(pen, area) with the area {x, y, w, h} in the picture's own pixels. */
    const kept = new Map();
    function still(pen, m, key, paint) {
        const {left, top, right, bottom} = m.out, w = left + m.W + right, h = top + m.H + bottom, name = `${m.name} ${key} ${left} ${top} ${w} ${h}`;
        if (!kept.has(name)) {
            if (kept.size > 12) kept.clear();
            const c = canvas(w, h), ctx = c.getContext('2d'); ctx.translate(left, top); paint(createPen(ctx), {x: -left, y: -top, w, h}); kept.set(name, c);
        }
        pen.put(kept.get(name), -left, -top);
    }

    /* ---------- Bricks ---------- */

    function brick(pen, x, y, w, h, [wall, joint, light]) {
        pen.box(x, y, w, h, wall);
        for (let j = 0; j < h; j++) if (j % 4 === 3) pen.box(x, y + j, w, 1, joint); else for (let i = ((j >> 2) % 2) * 4 + 3; i < w; i += 8) pen.box(x + i, y + j, 1, 1, joint);
        for (let j = 0; j < h - 1; j += 4) for (let i = 0; i < w; i += 8) if (hash(i + x, j + y) > .72) pen.box(x + i + ((j >> 2) % 2) * 4, y + j, Math.max(0, Math.min(3, w - i - 4)), 2, light);
    }
    function roof(pen, x, y, w, h, [tile, joint, light]) {
        for (let j = 0; j < h; j++) {
            const cut = Math.max(0, Math.floor((h - j) * .7)); pen.box(x + cut, y + j, w - cut * 2, 1, j % 4 === 3 ? joint : j % 4 ? tile : light);
            if (j % 4 && j % 4 < 3) for (let i = ((j >> 2) % 2) * 3; i < w - cut * 2; i += 6) pen.box(x + cut + i, y + j, 1, 1, joint);
        }
        pen.box(x - 2, y + h, w + 4, 2, INK);
    }
    const chimney = (pen, x, y, h, bricks) => { pen.box(x - 1, y - 1, 7, h + 1, INK); pen.box(x, y, 5, h, bricks[1]); };
    function glazing(pen, x, y, w, h, lit = true) {
        pen.box(x - 1, y - 1, w + 2, h + 2, INK); pen.box(x, y, w, h, lit ? LIT : '#3b2a4c'); if (lit) pen.box(x, y, w, 2, GLOW);
        pen.box(x - 2, y + h + 1, w + 4, 2, '#d9ab8c');
    }
    const bars = (pen, x, y, w, h) => { pen.box(x + (w >> 1), y, 1, h, INK); pen.box(x, y + (h >> 1), w, 1, INK); };
    function door(pen, x, foot, w, h, colour, open) {
        const y = foot - h;
        pen.box(x - 3, y - 3, w + 6, h + 3, '#d9ab8c'); pen.box(x - 1, y - 1, w + 2, h + 1, INK); pen.box(x, y, w, h, open ? LIT : colour);
        if (open) { pen.box(x + 2, y + 2, w - 4, h - 2, GLOW); pen.box(x, y, 3, h, colour); pen.box(x + 3, y, 1, h, INK); }
        else { pen.box(x + 2, y + 3, w - 4, (h >> 1) - 4, INK); pen.box(x + 3, y + 4, w - 6, (h >> 1) - 6, LIT); pen.box(x + w - 4, y + (h >> 1) + 3, 2, 2, GOLD); }
        pen.box(x - 5, foot, w + 10, 3, '#8d7f94'); pen.box(x - 5, foot, w + 10, 1, '#c9bccb');
    }
    function sign(pen, text, x, y, on) {
        const w = text.length * 8 + 9, left = Math.round(x - w / 2);
        pen.box(left - 1, y - 1, w + 2, 15, INK); pen.box(left, y, w, 13, on ? GOLD : '#6d3a3a'); pen.box(left, y, w, 1, on ? GLOW : '#a35c50'); pen.box(left, y + 12, w, 1, on ? BRASS : '#431f28');
        pen.text(text, left + 5, y + 3, on ? INK : CREAM);
    }
    function dusk(pen, area, foot, sky) {
        const stops = [0, .5, 1].map((k, i) => [area.y + (foot - area.y) * k, sky[i]]);
        for (let y = area.y; y < foot; y++) {
            const i = y < stops[1][0] ? 0 : 1, [y0, a] = stops[i], [y1, b] = stops[i + 1], share = Math.floor((y - y0) / (y1 - y0) * 6) / 6 + (y - y0) / (y1 - y0) % (1 / 6);
            pen.box(area.x, y, area.w, 1, a); pen.veil(area.x, y, area.w, 1, b, share);
        }
        for (let i = 0; i < area.w * (foot - area.y) / 2600; i++) pen.box(area.x + hash(i, 5) * area.w, area.y + hash(5, i) * (foot - area.y) * .32, 1, 1, '#ffe3c8');
    }
    function skyline(pen, area, y, [far, lamp]) {
        for (let x = area.x - 6, k = 0; x < area.x + area.w; k++) { const w = 12 + Math.floor(hash(k, 1) * 18), h = 10 + Math.floor(hash(k, 2) * 22); pen.box(x, y - h, w, h, far); pen.box(x + 3, y - h - 4, 3, 4, far); if (hash(k, 3) > .4) pen.box(x + 5, y - h + 5, 2, 3, lamp); x += w + 1; }
    }
    function ground(pen, area, y, {base, line, spot}) {
        const {x, w} = area, foot = area.y + area.h;
        pen.box(x, y, w, 3, STONE); pen.box(x, y + 3, w, 4, '#8a6570'); for (let i = 0; i < w; i += 16) pen.box(x + i, y + 3, 1, 4, '#5e4454');
        pen.box(x, y + 7, w, foot - y - 7, base);
        for (let j = y + 9, row = 0; j < foot; j += 5, row++) for (let i = -(row % 2) * 5; i < w; i += 10) if (hash(i, j) > .3) pen.box(x + i + 1, j, 7, 3, hash(j, i) > .5 ? spot : line);
    }
    function dashes(pen, x, y, w, h, colour) { pen.line(x, y, x + w, y, colour, 4, 3); pen.line(x, y + h, x + w, y + h, colour, 4, 3); pen.line(x, y, x, y + h, colour, 4, 3); pen.line(x + w, y, x + w, y + h, colour, 4, 3); }
    function planks(pen, area, wood = ['#3b2430', '#2b1824', '#4a2f3a']) {
        pen.box(area.x, area.y, area.w, area.h, wood[0]);
        for (let j = 0; j < area.h; j += 12) { pen.box(area.x, area.y + j, area.w, 1, wood[1]); for (let i = 0; i < area.w; i += 9) if (hash(i, j) > .6) pen.box(area.x + i, area.y + j + 5, 9, 1, wood[2]); }
    }

    function create({figures}) {
        const {clasp} = figures, someone = kind => figures.of(kind) || figures.of(0); // until the pictures of a pack are here, somebody from Coin Street stands in
        const feet = new Map();
        /* Stands on its feet: the lowest pixel of the picture is on the line. */
        function stand(pen, picture, x, foot) {
            if (!feet.has(picture)) {
                const c = canvas(picture.width, picture.height), g = c.getContext('2d'); g.drawImage(picture, 0, 0); const {data} = g.getImageData(0, 0, c.width, c.height);
                let low = data.length - 1; while (low > 0 && !data[low]) low -= 4; feet.set(picture, Math.floor(low / 4 / c.width) + 1);
            }
            pen.put(picture, x - picture.width / 2, foot - feet.get(picture));
        }
        const step = (m, moving) => moving && !m.still ? Math.floor(m.t * 8) % 2 : 0;
        const goal = m => { const box = m.items[m.at]?.box; return box ? {x: box[0] + box[2] / 2, y: box[1] + box[3] / 2} : m.cursor; };
        const facing = m => { const far = goal(m).x - m.cursor.x; return Math.abs(far) < 2 ? DOWN : far > 0 ? 1 : 3; };
        const purse = (pen, m, x, foot) => { const way = facing(m); stand(pen, clasp.walk[way === DOWN ? 2 : way === 1 ? window.PacmanCore.RIGHT : window.PacmanCore.LEFT][step(m, way !== DOWN)], x, foot); };
        const coin = (pen, x, y, i = 0) => pen.center(figures.coins[i % figures.coins.length], x, y);
        const face = (pen, kind, x, y, w, h) => { const {ctx} = pen; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); stand(pen, someone(kind).walk[2][0], x + w / 2, y + h + 4); ctx.restore(); };
        const blink = m => m.still || m.t % 1.2 < .8; // slower than one flash a second

        /* The weather of a street: a few loose pixels, never in front of a sign. */
        function weather(pen, m, kind) {
            if (!kind) return;
            const {left, top, right} = m.out, w = left + m.W + right, h = top + m.H, up = kind.name === 'smoke', t = m.still ? 0 : m.t;
            for (let i = 0; i < 26; i++) {
                const speed = kind.name === 'stars' ? 0 : 7 + hash(i, 8) * 9, y = (hash(i, 6) * h + (up ? -1 : 1) * t * speed) % h, x = (hash(6, i) * w + Math.sin(t * .8 + i) * 5 + w) % w;
                pen.box(x - left, (y + h) % h - top, kind.name === 'feathers' ? 3 : 1, 1, kind.colors[i % kind.colors.length]);
            }
        }

        /* ---------- Pieces every screen uses ---------- */

        const place = (m, spots) => m.items.map(item => spots[item.act] || null);
        const backBox = m => { const h = Math.max(m.tap, 18); return [2, m.line === null ? 2 : Math.max(-m.out.top, m.line - (h >> 1)), Math.max(m.tap, Math.min(52, m.W - m.head[0] - 3)), h]; }; // on one line with Close, where that lies over the picture
        /* A heading in the top row, centred where there is room: it stays between Back and the two buttons, and goes below them where it cannot. */
        const heading = (m, wide, y, left = Math.max(m.tap, 52) + 4) => { const [tools, tall] = m.head, right = m.W - tools - 3; if (!tools || y > tall) return [m.W / 2 - wide / 2, y]; return right - left < wide ? [m.W / 2 - wide / 2, tall + 3] : [Math.min(right - wide, Math.max(left, m.W / 2 - wide / 2)), y]; };
        function back(pen, m) { const [x, y,, h] = backBox(m), ink = ['title', 'end', 'back', ...(m.name === 'rush' || m.name === 'half' ? ['map'] : m.name === 'scores' ? ['rush'] : [])].includes(m.items[m.at]?.act) ? LIT : CREAM; pen.arrow(x + 3, y + (h >> 1), 'left', ink, 4); pen.text('Back', x + 11, y + (h >> 1) - 4, ink, {edge: INK}); }
        /* Leather tags: a few large ones, one below the other, then small ones in rows of `cols`. A last row that is not full stands in the middle. */
        function tags(m, large, small, {x, y, w, foot, cols: most}) {
            const has = act => m.items.find(item => item.act === act && item.el.offsetParent), first = large.map(has).filter(Boolean), rest = small.map(has).filter(Boolean), cols = most === 4 && rest.length === 9 ? 3 : most, low = Math.max(m.tap, 20), rows = Math.ceil(rest.length / cols);
            if (first.length > 1 && !upright(m) && !rest.length && first.length * Math.max(m.tap, 22) > foot - y) { const h = Math.max(m.tap, 22), half = (m.W - 16) >> 1; return Object.fromEntries(first.map((item, i) => [item.act, [6 + i % 2 * (half + 4), y + (i >> 1) * h, half, h]])); } // a low glass: two and two
            const tall = first.length && Math.max(m.tap, 22, Math.min(34, Math.floor((foot - y - rows * low) / first.length))), cell = Math.floor((w + 4) / cols), under = y + first.length * tall;
            return Object.fromEntries([...first.map((item, i) => [item.act, [x, y + i * tall, w, tall]]), ...rest.map((item, i) => [item.act, [x + (i % cols) * cell + (i >= rest.length - rest.length % cols ? (cols - rest.length % cols) * cell >> 1 : 0), under + Math.floor(i / cols) * low, cell - 4, low]])]);
        }
        const SHORT = {'Calmer picture on': 'Calm on', 'Calmer picture off': 'Calm off', 'Main menu': 'Menu', 'Restart level': 'Restart', 'Page colors': 'Colors', 'Colors kept': 'Kept', 'In the cabinet': 'Cabinet', 'From next level': 'Next lvl', 'Full screen': 'Full'};
        function tag(pen, m, item, large = false, most = 2) {
            const [x, top, w, h] = item.box, tall = large ? Math.min(28, h - 2) : 16, y = top + ((h - tall) >> 1), on = item === m.items[m.at], full = item.el.textContent.trim(), text = large || full.length * 8 <= w - 6 ? full : SHORT[full] || full, size = large && text.length * 16 <= w - 4 ? most : 1;
            pen.box(x - 1, y - 1, w + 2, tall + 2, INK); pen.box(x, y, w, tall, on ? GOLD : '#c9583c'); pen.box(x, y, w, 1, on ? GLOW : '#f08a72'); pen.box(x, y + tall - 1, w, 1, on ? BRASS : '#7c2b28');
            if (!on) pen.line(x + 3, y + tall - 3, x + w - 4, y + tall - 3, '#ffe2c0', 2, 2);
            pen.text(text, x + w / 2, y + ((tall - size * 8) >> 1), on ? INK : CREAM, {align: 'center', size});
        }
        const stitched = (pen, m) => still(pen, m, 'leather', (p, area) => {
            p.box(area.x, area.y, area.w, area.h, '#4a1822');
            for (let j = 0; j < area.h; j++) for (let k = 0; k < area.w; k++) { const x = area.x + k, y = area.y + j, u = ((x + y) % 22 + 22) % 22, v = ((x - y) % 22 + 22) % 22; if (!u || !v) p.box(x, y, 1, 1, '#34101a'); else if (u === 1 || v === 1) p.box(x, y, 1, 1, '#6a2a34'); }
        });

        /* ---------- The first screen: the street ---------- */

        const DOORWAY = ['play', 'modes', 'map', 'scores', 'more'], NAMES = {play: 'Play', modes: 'Skill', map: 'Map', scores: 'Scores', more: 'More'};
        /* The two ways to play stand on boards by the road; an upright street moves up for them. */
        const base = m => m.H - (upright(m) && m.items.some(viewOf) ? Math.max(24, m.tap) : 0);
        /* Upright on a small glass every floor needs the height of a finger: then the house takes all of it, and the sign to the next street hangs between the arrows. */
        const tight = m => upright(m) && base(m) - 46 - 112 < 5 * m.tap && m.H < 430;
        /* Where every house or floor is; the same numbers place the buttons. */
        function plan(m) {
            const {W} = m, H = base(m), foot = H - (upright(m) ? tight(m) ? 14 : 46 : Math.max(30, m.tap + 2)); // upright the street has room for a line of its own above the way to the next street
            if (!upright(m)) return {foot, homes: DOORWAY.map((act, i) => ({act, x: 2 + i * 57, y: [70, 84, 76, 88, 80][i], w: 54, foot}))};
            const top = tight(m) ? Math.min(92, foot - 5 * m.tap) : Math.max(96, Math.min(112, Math.round(H * .26)), m.head[1] + 74), low = tight(m) ? Math.floor((foot - top) / 5) : Math.min(Math.floor((foot - top) * .27), Math.max(m.tap, foot - top - 4 * m.tap)), floor = (foot - top - low) / 4;
            return {foot, top, homes: DOORWAY.map((act, i) => { const y = i ? Math.round(top + (4 - i) * floor) : foot - low; return {act, x: 12, y, w: 156, foot: i ? Math.round(top + (5 - i) * floor) : foot}; })};
        }
        const entrance = (home, i, tall) => tall ? {x: i ? i % 2 ? home.x + 22 : home.x + home.w - 40 : home.x + home.w / 2 - 13, w: i ? 16 : 26, h: Math.min(i ? 28 : 46, home.foot - home.y - (i ? 6 : 26))} : {x: home.x + home.w / 2 - (i ? 7 : 10), w: i ? 14 : 20, h: i ? 28 : 36};
        const board = (home, i, tall) => ({x: tall && i ? i % 2 ? home.x + 100 : home.x + 62 : home.x + home.w / 2, y: home.y + (tall ? 5 : 9)});
        /* Two windows for every home, and who looks out of the first one. */
        const windows = (home, i, tall) => {
            if (!tall) return i ? [[home.x + 5, home.y + 30, 11, 12], [home.x + home.w - 16, home.y + 30, 11, 12]] : [[home.x + 4, home.y + 34, 9, 14], [home.x + home.w - 13, home.y + 34, 9, 14]];
            const y = home.y + (i ? 22 : 26), h = Math.max(6, Math.min(i ? 12 : 18, home.foot - y - 8)), w = i ? 14 : 18; return i ? [[home.x + (i % 2 ? 74 : 24), y, w, h], [home.x + (i % 2 ? 114 : 64), y, w, h]] : [[home.x + 16, y, w, h], [home.x + home.w - 34, y, w, h]];
        };
        const arrowY = m => upright(m) ? plan(m).top - 24 : Math.max(34, m.head[1] + 14);
        const moveBox = m => { if (tight(m)) return [m.tap + 1, arrowY(m) - (m.tap >> 1), m.W - 2 * m.tap - 2, m.tap]; const size = Math.max(m.tap, 22); return [m.W - 100, base(m) - size, 100, size]; };
        const title = {
            place(m) {
                const {homes} = plan(m), small = Math.max(m.tap, 20);
                const low = Math.max(m.tap, 22), views = upright(m) ? {cabinet: [0, m.H - low, 96, low], standard: [96, m.H - low, 84, low]} : {cabinet: [0, m.H - low, 73, low], standard: [73, m.H - low, 69, low]};
                return m.items.map(({el, act}) => {
                    if (el.dataset.viewChoice) return views[el.dataset.viewChoice];
                    if (el.dataset.step) return [el.dataset.step === '-1' ? 0 : m.W - small, arrowY(m) - (small >> 1), small, small];
                    if (act === 'street') return moveBox(m);
                    const home = homes.find(h => h.act === act); return home ? [home.x, home.y, home.w, home.foot - home.y] : null;
                });
            },
            draw(pen, m) {
                if (waiting(pen, m)) return;
                const tall = upright(m), {foot, top, homes} = plan(m), here = m.info.streetOf(m.info.home), at = m.items[m.at]?.act, bricks = i => here.bricks[i % here.bricks.length];
                still(pen, m, m.info.home.id, (p, area) => {
                    dusk(p, area, foot, here.sky); skyline(p, area, foot, here.far); ground(p, area, foot, here.ground);
                    if (tall) { const {x, w} = homes[0]; chimney(p, x + 110, top - 38, 24, bricks(0)); roof(p, x - 4, top - 24, w + 8, 24, here.roofs[0]); }
                    homes.forEach((home, i) => {
                        const {x, y, w} = home; p.box(x - 1, y, w + 2, home.foot - y, INK); brick(p, x, y, w, home.foot - y, bricks(i));
                        if (!tall) { chimney(p, x + 39, y - 21, 10, bricks(i)); roof(p, x - 2, y - 16, w + 4, 16, here.roofs[i % here.roofs.length]); }
                        else if (i) { p.box(x, home.foot - 3, w, 3, STONE); p.box(x, home.foot - 1, w, 1, INK); }
                    });
                });
                weather(pen, m, here.weather);
                const [across, down] = heading(m, street.WORD.W, tall ? Math.max(top - 86, m.head[1] + 3) : 3, 2), name = {x: Math.round(across), y: Math.round(down)};
                street.wordmark((x, y, w, h, colour) => pen.box(x, y, w, h, colour), name.x, name.y); window.__uiSeen?.text(pen.ctx, 'aMAZEment', name.x, name.y, street.WORD.W, street.WORD.H);
                homes.forEach((home, i) => {
                    const on = home.act === at || !at && !i, {x, w, h} = entrance(home, i, tall), to = board(home, i, tall), floor = home.foot - (tall && i ? 3 : 0);
                    windows(home, i, tall).forEach(([a, b, c, d], k) => { const lit = !k || on || (i + k) % 3 > 0; glazing(pen, a, b, c, d, lit); if (!k) face(pen, here.cast[i % here.cast.length], a, b, c, d); else bars(pen, a, b, c, d); });
                    door(pen, x, floor, w, h, DOORS[i], on); sign(pen, NAMES[home.act], to.x, to.y, on);
                });
                // The purse walks to the door it points at: along the street, or up the stairs.
                const inside = homes[Math.max(0, DOORWAY.indexOf(at))], way = entrance(inside, homes.indexOf(inside), tall);
                if (tall) purse(pen, m, way.x + way.w + 11, inside.foot - (homes.indexOf(inside) ? 3 : 0)); else purse(pen, m, Math.max(9, Math.min(m.W - 9, at ? m.cursor.x : 29)), foot + 3);
                for (const {el, act, box} of m.items) {
                    const on = el === document.activeElement;
                    if (el.dataset.step && box) pen.arrow(el.dataset.step === '-1' ? 3 : m.W - 4, arrowY(m), el.dataset.step === '-1' ? 'left' : 'right', on ? LIT : CREAM, 6);
                    if (act === 'street' && box) { const x = box[0] + box[2] / 2, y = tight(m) ? arrowY(m) : base(m) - 17; pen.box(x - 1, y + 8, 3, 9, INK); sign(pen, 'Home street', x, y - 4, on); } // to the next street
                    if (el.dataset.viewChoice && box) {
                        const [x,, w] = box, now = el.getAttribute('aria-pressed') === 'true', y = m.H - 22; pen.box(x + 1, y, w - 2, 21, INK); pen.box(x + 2, y + 1, w - 4, 19, on ? GOLD : now ? '#6d3a3a' : '#3a2230'); if (now) { pen.box(x + 2, y + 1, w - 4, 1, on ? GLOW : LIT); pen.box(x + 2, y + 19, w - 4, 1, on ? BRASS : LIT); }
                        drawView(pen, m.items.find(item => item.el === el), x + (tall ? 8 : 4), y + 1, on ? INK : now ? CREAM : '#b79a94', !tall);
                    }
                }
                if (blink(m) && !tall && m.items.some(viewOf)) (m.info.touch ? ['Tap to', 'play'] : ['Press', 'start']).forEach((line, i) => pen.text(line, 165, m.H - 21 + i * 10, LIT, SHADED));
                else if (blink(m)) pen.text(m.info.touch ? 'Tap to play' : 'Press start', tall ? m.W / 2 : m.W / 2 - 12, base(m) - (tall ? tight(m) ? 11 : 36 : 14), LIT, SHADED);
            }
        };
        /* Nobody there: the game plays by itself, then hangs out its table, then waits again. */
        function waiting(pen, m) {
            const at = m.still ? -1 : (m.quiet - 15) % 42; m.attract = m.quiet > 15 && at < 26; const middle = m.info.demo(m.attract && at < 16); if (!m.attract) return false;
            if (at < 16) { const {frame: game} = m.info; stitched(pen, m); pen.box((m.W - game.width) / 2 - 2, (m.H - game.height) / 2 - 2, game.width + 4, game.height + 4, INK); pen.put(game, game.width <= m.W ? (m.W - game.width) / 2 : -Math.max(0, Math.min(game.width - m.W, middle - m.W / 2)), (m.H - game.height) / 2); } // a phone looks after the purse
            else receipt(pen, m);
            if (blink(m)) pen.text(m.info.touch ? 'Tap to play' : 'Press start', m.W / 2, m.H - 12, LIT, SHADED);
            return true;
        }

        /* ---------- Difficulty: a door with four bells ---------- */

        function bells(m) {
            const tall = upright(m), rows = m.info.difficulties.length, half = Math.round(m.H * .5), row = Math.max(m.tap, tall ? Math.min(30, Math.floor((m.H - half - 60) / rows)) : 28), y = tall ? Math.min(half, m.H - row * rows - 44) : 24;
            return {tall, x: tall ? 10 : 138, w: tall ? 160 : 144, y, row, foot: tall ? y - 26 : 150, below: y + row * rows + 16};
        }
        const modes = {
            place(m) { const {x, w, y, row} = bells(m); let i = 0; return m.items.map(({act}) => act === 'mode' ? [x, y + 5 + row * i++, w, row] : act === 'title' ? backBox(m) : null); },
            draw(pen, m) {
                const {tall, x, w, y, row, foot, below} = bells(m), list = m.info.difficulties, at = m.items[m.at]?.act === 'mode' ? m.items[m.at].value : m.info.difficulty, now = list.find(d => d.id === at) || list[0], here = m.info.streetOf(m.info.home);
                const dw = tall ? 90 : 84, dh = Math.min(foot - 34, 134), dx = tall ? (m.W - dw) / 2 : 30, gx = dx + 10, gy = foot - dh + 11, gw = dw - 20, gh = Math.min(58, Math.floor(dh * .44));
                still(pen, m, m.info.home.id, (p, area) => {
                    brick(p, area.x, area.y, area.w, area.h, here.bricks[0]); ground(p, area, foot, here.ground);
                    p.box(dx - 9, foot - dh - 9, dw + 18, dh + 9, INK); p.box(dx - 7, foot - dh - 7, dw + 14, dh + 7, '#d9ab8c'); p.box(dx - 7, foot - dh - 7, dw + 14, 2, '#fbe9cf'); p.box(dx, foot - dh, dw, dh, DOORS[0]); p.box(dx, foot - dh, dw, 2, '#69d9be');
                    p.box(gx - 2, gy - 2, gw + 4, gh + 4, INK); p.box(gx, gy, gw, gh, LIT); p.box(gx, gy, gw, 6, GLOW); p.box(gx + 12, gy + gh + 4, gw - 24, 4, GOLD); p.box(gx, gy + gh + 12, gw, Math.max(4, foot - gy - gh - 22), '#287f78'); p.box(dx + dw - 8, gy + gh + 14, 5, 8, GOLD);
                    p.box(dx - 14, foot, dw + 28, 6, '#c9bccb'); p.box(dx - 14, foot + 5, dw + 28, 1, INK);
                    p.box(x - 2, y - 2, w + 4, row * list.length + 14, INK); p.box(x, y, w, row * list.length + 10, '#d99a34'); p.box(x, y, w, 2, GLOW); p.box(x, y + row * list.length + 8, w, 2, '#8a5a1c');
                });
                // The harder it gets, the more neighbors wait behind the glass.
                const {ctx} = pen, many = list.indexOf(now) + 1; ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
                for (let i = 0; i < many; i++) stand(pen, someone(here.cast[i % here.cast.length]).walk[2][m.still ? 0 : Math.floor(m.t * 3 + i * .5) % 2], gx + gw * (i + 1) / (many + 1), gy + gh + (i % 2 ? 2 : -3)); ctx.restore(); pen.box(gx + (gw >> 1) - 1, gy, 2, gh, INK);
                for (const item of m.items) {
                    if (item.act !== 'mode') continue;
                    const on = item.value === now.id, [, top,, h] = item.box, mid = top + (h >> 1), bx = x + w - 15;
                    pen.box(x + 6, mid - 9, w - 36, 18, INK); pen.box(x + 7, mid - 8, w - 38, 16, on ? CREAM : '#8a5a2c'); pen.text(list.find(d => d.id === item.value).name, x + 12, mid - 4, on ? INK : '#f3d9a8');
                    pen.disc(bx, mid, 8, INK); pen.disc(bx, mid, 7, BRASS); pen.disc(bx, mid, 5, on ? '#ff7a5c' : '#7a5a3a'); pen.disc(bx, mid, 2, on ? '#fff6dc' : CREAM);
                }
                purse(pen, m, dx + dw + 4, foot + 4); now.note.split(/(?<=\.) /).forEach((line, i) => pen.text(line, m.W / 2, (tall ? below : foot + 9) + i * 11, LIT, SHADED)); back(pen, m);
            }
        };

        /* The same four bells in one row, right over Start: wherever a difficulty is chosen and the screen stays. */
        const FREE = [38, 52, 38, 52], bellBox = (m, i, y, low) => { const k = upright(m) ? 1 : 1.6, ROW = upright(m) && m.tap > 38 ? [44, 48, 44, 44] : FREE, left = ROW.slice(0, i).reduce((a, b) => a + b, 0); return [Math.round(left * k), y, Math.round(ROW[i] * k), low]; };
        function bellRow(pen, m) {
            for (const item of m.items) {
                if (item.act !== 'mode' || !item.box) continue;
                const [x, y, w, h] = item.box, {name} = m.info.difficulties.find(d => d.id === item.value), now = item.value === m.info.difficulty, on = item === m.items[m.at], ink = now ? INK : on ? LIT : CREAM;
                const rows = name.length * 8 > w - 4 ? [name.slice(0, 4), name.slice(4)] : [name], tall = Math.min(h, rows.length > 1 ? 20 : 16), top = y + ((h - tall) >> 1);
                pen.box(x + 1, top, w - 2, tall, on ? CREAM : INK); pen.box(x + 2, top + 1, w - 4, tall - 2, now ? GOLD : '#5c342a');
                rows.forEach((text, i) => pen.text(text, x + (w >> 1), top + ((tall - rows.length * 9) >> 1) + i * 9, ink, CENTER));
            }
        }

        /* ---------- Levels: a paper map, folded where nobody has been ---------- */

        const shownParts = m => sheet(m).n; // parts of the map in sight at once: four, or three side by side, or as many as leave each level a finger's width
        const parts = m => [...m.info.worlds, ...(m.info.more ? [null] : [])];
        const worldAt = (m, id) => m.info.worlds.findIndex(w => w.stops.some(s => s.id === id));
        const CARD = 40;
        function sheet(m) {
            // Luna's card is pinned beside the map, or below it.
            const tall = upright(m), y = Math.max(m.tap, 18) + 5, x = 8, w = m.W - (tall ? 16 : 90), foot = m.H - (tall ? Math.max(m.tap, 18) * 3 + 20 + CARD : Math.max(m.tap, 20) * 2 + 5), h = foot - y - 3, size = Math.max(m.tap, 20), apart = [[.38, .18], [.32, .22], [.06, .4]].every(([a, b]) => a * w / 3 > size - 1 || b * h > size - 1);
            const row = !tall && !apart, n = tall ? Math.max(2, Math.min(4, Math.floor(h / size + .1))) : row ? w / 2 * .33 > size - 1 ? 2 : 1 : 3; // a low map shows two parts, or one, their levels nearly in a row
            return {n, row, tight: size > 40, flat: h * .62 < size * 1.1, tall, x, y, w, h, foot, part: i => tall ? [x, Math.round(y + h * i / n), w, Math.round(h / n)] : [Math.round(x + w * i / n), y, Math.round(w / n), h]};
        }
        const spots = ([x, y, w, h], {tall, row, flat, tight}, n) => Array.from({length: n}, (_, i) => { const [a, b] = n === 1 ? [.5, .55] : (tall ? tight ? [[.085, .62], [.36, .74], [.634, .6]] : [[.18, .62], [.46, .74], [.72, .6]] : row ? flat ? [[.17, .5], [.5, .5], [.83, .5]] : [[.17, .36], [.5, .62], [.83, .36]] : [[.3, .42], [.68, .6], [.36, .82]])[i]; return [Math.round(x + w * a), Math.round(y + h * b)]; });
        const map = {
            enter(m) { m.page = Math.max(0, Math.min(worldAt(m, m.info.chosen) - (shownParts(m) > 1 ? 1 : 0), parts(m).length - shownParts(m))); },
            follow(m) {
                const item = m.items[m.at], at = item?.act === 'stop' ? worldAt(m, item.value) : -1; if (at < 0) return false;
                if (item.value !== m.info.chosen) m.info.choose(item.value);
                const n = shownParts(m), page = Math.max(0, Math.min(at < m.page ? at : at >= m.page + n ? at - n + 1 : m.page, parts(m).length - n)); if (page === m.page) return false;
                m.page = page; return true;
            },
            place(m) {
                const s = sheet(m), size = Math.max(m.tap, 20), low = Math.max(m.tap, 18), bells = s.foot + (s.tall ? 12 : 3), y = bells + (s.tall ? low + 1 : Math.max(m.tap, 20)), last = m.page + shownParts(m), side = s.x + s.w; let i = 0;
                return m.items.map(item => {
                    const {el, act, value} = item;
                    if (act === 'stop') {
                        const at = worldAt(m, value); if (at < 0) return null;
                        const {stops} = m.info.worlds[at];
                        // The parts before and after the ones in sight are one step past the edge of the paper.
                        if (at < m.page || at >= last) item.far = true;
                        if (item.far) return at === m.page - 1 && value === stops.at(-1).id ? s.tall ? [m.W - m.tap, s.y, m.tap, m.tap] : [m.tap > 30 ? s.x + 8 - m.tap : 0, s.y + s.h / 2 - size / 2, m.tap > 30 ? m.tap : Math.min(m.tap, s.x + 8), size] : at === last && value === stops[0].id ? s.tall ? [m.W - (size > 40 ? size : Math.min(m.tap, 30)), s.y + s.h - m.tap, size > 40 ? size : Math.min(m.tap, 30), m.tap] : [side - 4, s.y + s.h / 2 - size / 2, m.tap > 30 ? m.tap : Math.min(m.tap, 22), size] : null;
                        const [x, top] = spots(s.part(at - m.page), s, stops.length)[stops.findIndex(stop => stop.id === value)]; return [x - (size >> 1), top - (size >> 1), size, size];
                    }
                    if (el.tagName === 'INPUT') return s.tall ? [52, y + low, 78, low] : [178, y, 74, low];
                    if (el.type === 'submit') return s.tall ? [134, y + low, 44, low] : [253, y, m.tap > 30 ? Math.max(35, m.tap) : 35, low];
                    return act === 'title' ? backBox(m) : act === 'mode' ? bellBox(m, i++, bells, low) : act === 'from' ? [0, y, 48, low] : act === 'rush' ? [48, y, 80, low] : act === 'hang' ? [128, y, 48, low] : null;
                });
            },
            /* Left and right go from level to level, on into the next world; on the tall map up and down go from world to world. */
            step(m, from, way) {
                const {act, value} = m.items[from]; if (act !== 'stop') return rows(m, from, way, 'from');
                const find = id => m.items.findIndex(item => item.act === 'stop' && item.value === id && !item.el.disabled), levels = m.items.filter(item => item.act === 'stop' && !item.el.disabled), at = levels.findIndex(item => item.value === value), by = way === 'left' || way === 'up' ? -1 : 1;
                if (way === 'left' || way === 'right') return m.items.indexOf(levels[at + by]);
                if (!upright(m) || worldAt(m, value) < 0) return -1;
                const world = worldAt(m, value), next = m.info.worlds[world + by]; return next ? find(next.stops[Math.min(next.stops.length - 1, m.info.worlds[world].stops.findIndex(stop => stop.id === value))].id) : -1;
            },
            draw(pen, m) {
                const s = sheet(m), SHOWN = shownParts(m), all = parts(m), seen = all.slice(m.page, m.page + SHOWN), chosen = m.info.worlds.flatMap(w => w.stops).find(stop => stop.id === m.info.chosen);
                still(pen, m, `${m.page} ${all.length}`, (p, area) => {
                    planks(p, area); p.box(s.x - 1, s.y + 2, s.w + 4, s.h + 2, INK); p.box(s.x, s.y, s.w, s.h, '#ead7ae');
                    for (let i = 0; i < SHOWN; i++) {
                        const [x, y, w, h] = s.part(i), world = seen[i]; if (i % 2) p.veil(x, y, w, h, '#d3bb8c', .4); if (i) p.box(x, y, s.tall ? w : 1, s.tall ? 1 : h, '#b89a68');
                        if (!world) {
                            p.box(x + 1, y + 1, w - 1, h - 1, '#b99a66'); for (let k = 0; k < (s.tall ? w : h); k++) p.box(s.tall ? x + k : x + (k % 9 < 4 ? 0 : 1), s.tall ? y + (k % 9 < 4 ? 0 : 1) : y + k, s.tall ? 1 : 3, s.tall ? 3 : 1, '#8f7044');
                            if (world === null) p.text('?', x + w / 2 + 2, y + h / 2 - 12, WINE, {align: 'center', size: 3});
                            continue;
                        }
                        const words = world.name.split(' '); if (s.tall) p.text(world.name, x + 6, y + 6, WINE); else (words.length > 3 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : words).forEach((word, k) => p.text(word, x + w / 2, y + 6 + k * 10, WINE, CENTER));
                        const lanes = spots([x, y, w, h], s, world.stops.length);
                        for (let b = 0; b < 16; b++) { const bx = x + 5 + hash(m.page + i, b) * (w - 20), by = y + (s.tall ? 18 : 40) + hash(b, m.page + i + 7) * (h - (s.tall ? 30 : 52)); if (lanes.some(([a, c]) => Math.abs(a - bx - 5) < 17 && Math.abs(c - by - 4) < 15)) continue; p.box(bx, by, 11, 8, '#8a6a4c'); p.box(bx + 1, by + 1, 9, 3, world.roof); p.box(bx + 1, by + 4, 9, 3, '#f7e9c6'); p.box(bx + 4, by + 5, 2, 2, '#8a6a4c'); }
                        lanes.forEach(([a, b], k) => { if (k) p.line(lanes[k - 1][0], lanes[k - 1][1], a, b, '#b0303c', 4, 3); });
                    }
                });
                seen.forEach((world, i) => world && spots(s.part(i), s, world.stops.length).forEach(([x, y], k) => {
                    const stop = world.stops[k], on = stop.id === m.info.chosen, r = on ? 9 : 8;
                    pen.disc(x, y, r, on ? INK : '#4a1420'); pen.disc(x, y, r - 1, !stop.open ? '#b99a66' : stop.cleared ? GOLD : stop.boss ? '#c0303c' : '#fff3da'); pen.text(stop.boss ? '!' : String(k + 1), x + 1, y - 4, stop.boss && !stop.cleared && stop.open ? CREAM : '#4a1420', CENTER);
                    if (on) { const high = y - 24 < s.part(i)[1] + (s.tall ? 14 : 28); purse(pen, m, high ? s.tall ? x - 17 : x + 18 : x, high ? y + 8 : y - 8); } // beside the stop where the name is right above it
                }));
                // A wide map keeps the part nobody knows in sight, folded over at the edge.
                if (!s.tall && all.at(-1) === null && m.page + SHOWN < all.length) { const x = s.x + s.w; pen.box(x, s.y + 3, 14, s.h + 2, INK); pen.box(x, s.y + 3, 12, s.h - 3, '#b99a66'); pen.box(x, s.y + 3, 1, s.h - 3, '#8f7044'); pen.text('?', x + 3, s.y + s.h / 2 - 18, WINE); }
                if (m.page) pen.arrow(s.tall ? m.W - 5 : 2, s.tall ? s.y + 6 : s.y + s.h / 2, s.tall ? 'up' : 'left', LIT, 5); if (m.page + SHOWN < all.length) pen.arrow(s.tall ? m.W - 5 : s.x + s.w + 5, s.tall ? s.y + s.h - 8 : s.y + s.h / 2, s.tall ? 'down' : 'right', LIT, 5);
                // Its people stand below it; its name takes turns with what the player has done there.
                const lit = seen.findIndex(world => world?.stops.includes(chosen)); if (lit >= 0 && s.part(lit)[3] > 64) { const [x, y, w, h] = s.part(lit); const beside = Math.round(x + w * .36) + 19, n = s.tall ? 4 : Math.max(1, Math.floor((x + w - beside) / 15)); /* next to the last stop, not in front of it */ chosen.cast.slice(0, n).forEach((kind, i) => stand(pen, someone(kind).walk[2][m.still ? 0 : Math.floor(m.t * 3 + i * .5) % 2], s.tall ? x + w - 12 - i * 15 : beside + i * 15, y + h - 2)); }
                const lines = chosen ? [`${chosen.no || chosen.id} ${chosen.name}`, ...chosen.facts] : [];
                if (chosen) {
                    const line = lines[m.still ? 0 : Math.floor(m.quiet / 2.5) % lines.length], left = Math.max(m.tap, 52) + 6, room = m.W - m.head[0] - 3 - left;
                    if (s.tall) pen.text(line, m.W / 2, s.foot + 2, LIT, SHADED);
                    else fold(line, room).slice(0, 2).forEach((row, i, rows) => pen.text(row, left, rows.length > 1 ? 3 + i * 10 : 8, LIT, {edge: INK})); // two lines where the buttons leave no room for one
                }
                for (const item of m.items) {
                    const {el, act, box} = item; if (!box) continue;
                    const on = el === document.activeElement, y = box[1] + (box[3] >> 1) - 4, ink = on ? LIT : CREAM;
                    if (act === 'from') pen.text('Start', box[0] + 4, y, ink, {edge: INK});
                    else if (act === 'rush') { pen.box(box[0], y - 4, 78, 16, on ? CREAM : INK); pen.box(box[0] + 1, y - 3, 76, 14, '#7a2f38'); pen.text('Boss rush', box[0] + 39, y, el.getAttribute('aria-disabled') === 'true' ? '#b09aa2' : ink, CENTER); }
                    else if (act === 'hang') { const lives = el.getAttribute('aria-pressed') === 'true'; pen.text('Home', box[0] + 12, y, ink, {edge: INK}); pen.box(box[0], y - 1, 9, 9, INK); pen.box(box[0] + 1, y, 7, 7, '#6d3a3a'); if (lives) pen.box(box[0] + 2, y + 1, 5, 5, LIT); }
                    else if (el.type === 'submit') pen.text('Open', box[0] + 2, y, ink, {edge: INK});
                    else if (el.tagName === 'INPUT') { pen.box(box[0] - 2, y - 4, box[2] + 2, 17, INK); pen.box(box[0] - 1, y - 3, box[2], 15, on ? '#fff6dc' : CREAM); const typed = el.value.toUpperCase().slice(-8); if (typed) [...typed].forEach((letter, k) => pen.text(letter, box[0] + 3 + k * 9, y, '#1f5a54')); else pen.text('Code', box[0] + 3, y, '#7a9a90'); if (on && blink(m)) pen.box(box[0] + 3 + Math.min(7, typed.length) * 9, y + 9, 7, 1, '#1f5a54'); }
                }
                bellRow(pen, m);
                const news = m.words('.arcade-code [role="status"]'); if (news) { pen.box(-m.out.left, m.H / 2 - 18, m.out.left + m.W + m.out.right, 40, INK); pen.lines(news, m.W / 2, m.H / 2 - 10, m.W - 12, LIT, CENTER); }
                back(pen, m);
            }
        };

        /* ---------- The boss rush: a landing with a door for every boss that is open ---------- */

        const rush = {
            rows(m) { const tall = upright(m), low = Math.max(m.tap, 20), y = m.H - low - (tall ? 24 : 4), bells = y - low - 2; return {tall, low, y, bells, foot: bells - 32}; },
            step: (m, from, way) => rows(m, from, way, 'rushStart'),
            place(m) { const {tall, low, y, bells} = rush.rows(m); let i = 0; return m.items.map(({act}) => act === 'map' ? backBox(m) : act === 'mode' ? bellBox(m, i++, bells, low) : act === 'rushStart' ? [tall ? 6 : 50, y, 80, low] : act === 'rushScores' ? [tall ? 94 : 158, y, 80, low] : null); },
            draw(pen, m) {
                const {tall, foot} = rush.rows(m), {fights} = m.info, here = m.info.streetOf(m.info.home), top = Math.max(m.tap, 18) + (tall ? 26 : 8), high = foot - top, n = fights.length, cols = tall ? n > 12 ? 6 : n > 6 ? 5 : 3 : n > 16 ? 12 : n > 8 ? 9 : 6, rows = Math.max(1, Math.ceil(n / cols)), dh = Math.min(tall ? 60 : 56, Math.floor(high / rows) - 8), dw = Math.max(9, Math.min(26, Math.round(dh * .6), Math.floor((m.W - 16) / cols) - 6));
                still(pen, m, `${m.info.home.id} ${n}`, (p, area) => {
                    brick(p, area.x, area.y, area.w, area.h, here.bricks[0]); ground(p, area, foot, here.ground);
                    fights.forEach((stage, i) => {
                        const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), x = Math.round(m.W / 2 + (i % cols - (inRow - 1) / 2) * (m.W - 16) / Math.min(cols, Math.max(n, 3)) - dw / 2), floor = foot - (rows - 1 - row) * Math.floor(high / rows), {roofs} = m.info.streetOf(stage);
                        if (row < rows - 1) p.box(8, floor, m.W - 16, 3, '#d9ab8c');
                        p.box(x - 3, floor - dh - 3, dw + 6, dh + 3, INK); p.box(x - 2, floor - dh - 2, dw + 4, dh + 2, '#d9ab8c'); p.box(x, floor - dh, dw, dh, roofs[0]); p.box(x, floor - dh, dw, 1, roofs[2]);
                        p.box(x + 2, floor - dh + 3, dw - 4, Math.round(dh * .36), INK); p.box(x + 3, floor - dh + 4, dw - 6, Math.round(dh * .36) - 2, LIT); p.box(x + dw - 4, floor - Math.round(dh * .42), 2, 3, GOLD);
                    });
                });
                const words = 'Boss rush'; if (tall) pen.text(words, m.W / 2, Math.max(m.tap, 18) + 8, LIT, {...SHADED, size: 2}); else pen.text(words, m.W / 2, 8, LIT, SHADED);
                purse(pen, m, tall ? 16 : 20, foot + 4);
                pen.text(m.words('.maze-rush-count').split(',')[0], m.W / 2, foot + 7, CREAM, SHADED); pen.text(m.words('.maze-rush-record'), m.W / 2, foot + 19, LIT, SHADED);
                bellRow(pen, m); for (const item of m.items) if (item.box && ['rushStart', 'rushScores'].includes(item.act)) sign(pen, item.act === 'rushStart' ? 'Start' : 'Scores', item.box[0] + item.box[2] / 2, item.box[1] + (item.box[3] >> 1) - 7, item === m.items[m.at]);
                back(pen, m);
            }
        };

        /* ---------- A long level: from where it was left, or from the start ---------- */

        const half = {
            rows(m) { const low = Math.max(m.tap, 24), y = Math.round(m.H * .5); return {low, y}; },
            place(m) { const {low, y} = half.rows(m), w = Math.min(150, m.W - 12), x = (m.W - w) / 2; return m.items.map(({act}) => act === 'map' ? backBox(m) : act === 'goHalf' ? [x, y, w, low] : act === 'fromStart' ? [x, y + low + 4, w, low] : null); },
            draw(pen, m) {
                const {y} = half.rows(m), stage = m.info.worlds.flatMap(w => w.stops).find(stop => stop.id === m.info.chosen), rows = fold(m.words('.maze-half'), Math.min(m.W - 16, 230)), top = y - 14 - rows.length * 11;
                still(pen, m, 'half', (p, area) => { planks(p, area); p.box(-m.out.left, top - 40, m.out.left + m.W + m.out.right, y - top + 34, INK); p.box(-m.out.left, top - 38, m.out.left + m.W + m.out.right, y - top + 30, '#ead7ae'); });
                purse(pen, m, stage?.cast.length ? m.W / 2 - 26 : m.W / 2, top - 10); stage?.cast.slice(0, 2).forEach((kind, i) => stand(pen, someone(kind).walk[2][m.still ? 0 : Math.floor(m.t * 3 + i * .5) % 2], m.W / 2 + 6 + i * 18, top - 10));
                rows.forEach((row, i) => pen.text(row, m.W / 2, top + i * 11, WINE, CENTER));
                for (const item of m.items) if (item.box && ['goHalf', 'fromStart'].includes(item.act)) sign(pen, item.el.textContent, item.box[0] + item.box[2] / 2, item.box[1] + (item.box[3] >> 1) - 7, item === m.items[m.at]);
                back(pen, m);
            }
        };

        /* ---------- High scores: a long receipt ---------- */

        const HOUSE = ['Cinder', 'Violet', 'Minty', 'Custard', 'Echo', 'Brix', 'Peep', 'Twofer', 'Bolt', 'Doze'];
        function receipt(pen, m) {
            const tall = upright(m), w = 160, x = tall ? 10 : Math.max(m.tap, 52) + 6, top = tall ? Math.max(m.tap, 18) + 6 : 0, h = tall ? Math.min(286, m.H - top - 40) : 164, row = Math.min(21, Math.floor((h - (tall ? 48 : 40)) / 10));
            still(pen, m, 'counter', (p, area) => { planks(p, area, ['#6b3f30', '#4a2822', '#5c342a']); p.box(x + 3, top, w, h + 3, '#3a1c1c'); p.box(x, top, w, h, '#f7edd4'); for (let i = 0; i < w; i++) p.box(x + i, top + h, 1, Math.abs(i % 8 - 4), '#f7edd4'); });
            pen.text(m.info.table || 'The best ten', x + w / 2, top + 7, WINE, CENTER); pen.line(x + 6, top + 19, x + w - 6, top + 19, WINE, 3, 2);
            ranks(m.info.rows, HOUSE).forEach((line, i) => {
                const y = top + 25 + i * row, now = line.place && line.place === m.info.place; if (now) pen.box(x + 3, y - 2, w - 6, 12, GOLD);
                pen.text(String(i + 1), x + 17, y, RUST, {align: 'right'}); pen.text(line.name, x + 20, y, line.place ? '#2a1018' : '#8a6a5c'); pen.text(count(line.score), x + 124, y, line.place ? '#2a1018' : '#8a6a5c', {align: 'right'}); if (line.level) pen.text(line.level, x + w - 3, y, now ? WINE : RUST, {align: 'right'});
            });
            if (h > 160) pen.text('No refunds', x + w / 2, top + h - 11, RUST, CENTER);
        }
        const scores = {
            place(m) {
                const h = Math.max(m.tap, 24), [first, second] = upright(m) ? [[96, m.H - h - 4, 80, h], [4, m.H - h - 4, 80, h]] : [[m.W - 54, 130, 54, h], [m.W - 54, 130 - h - 4, 54, h]];
                return place(m, {title: backBox(m), rush: backBox(m), end: backBox(m), play: first, rushStart: first, continue: first, clear: second, no: first, yes: second});
            },
            draw(pen, m) {
                receipt(pen, m); back(pen, m);
                for (const item of m.items) { const name = {play: 'Play', rushStart: 'Start', continue: 'Go on', clear: 'Clear', yes: 'Yes', no: 'No'}[item.act]; if (name) sign(pen, name, item.box[0] + item.box[2] / 2, item.box[1] + (item.box[3] >> 1) - 7, item === m.items[m.at]); }
                const ask = m.words('.maze-ask'); if (ask) { const y = Math.round(m.H * .4); pen.box(-m.out.left, y - 8, m.out.left + m.W + m.out.right, 48, INK); pen.lines(ask, m.W / 2, y, m.W - 16, LIT, CENTER); }
            }
        };

        /* ---------- Pause: the street seen from inside the purse ---------- */

        const PAUSED = ['restart', 'map', 'title', 'scores', 'keep', 'view', 'volume', 'sound', 'calm', 'pad'];
        const arch = m => upright(m) ? {wide: 150, tall: Math.min(72, Math.round(m.H * .17))} : {wide: 116, tall: m.tap > 26 ? 18 : 40}; // a small glass keeps its height for the buttons
        function purseMouth(pen, m, picture) {
            const {wide, tall} = arch(m), mid = m.W / 2, half = (j, r, w) => w / 2 * Math.sqrt(Math.max(0, 1 - (j / r) ** 2)), {ctx} = pen, {top} = m.out;
            for (const [grow, colour] of [[10, INK], [8, BRASS], [6, GOLD]]) { pen.box(mid - wide / 2 - grow, -top, wide + grow * 2, top, colour); for (let j = 0; j < tall + grow; j++) { const k = half(j, tall + grow, wide + grow * 2); pen.box(mid - k, j, k * 2, 1, colour); } }
            ctx.save(); ctx.beginPath(); ctx.rect(Math.round(mid - wide / 2), -top, wide, top); for (let j = 0; j < tall; j++) { const k = Math.round(half(j, tall, wide)); ctx.rect(mid - k, j, k * 2, 1); } ctx.clip(); pen.box(mid - wide / 2, -top, wide, top + tall, INK); pen.put(picture, mid - picture.width / 2, tall - picture.height * .55); ctx.restore();
            for (const side of [-1, 1]) { pen.disc(mid + side * 11, tall + 11, 7, INK); pen.disc(mid + side * 11, tall + 11, 6, GOLD); pen.disc(mid + side * 11 - 2, tall + 9, 2, GLOW); }
        }
        const heap = (pen, m) => { const {left, right, bottom} = m.out, w = left + m.W + right; for (let i = 0; i < w * .8; i++) { const x = hash(i, 3) * w - left, far = Math.abs(x - m.W / 2) / (m.W / 2); coin(pen, x, m.H + bottom - hash(i, 9) * (8 + Math.min(1.4, far) * (upright(m) ? 60 : 34)), i); } };
        const freeze = m => { const {frame: game} = m.info, c = canvas(game.width, game.height); c.getContext('2d').drawImage(game, 0, 0); m.frozen = c; };
        const paused = {
            enter: freeze,
            place: m => place(m, tags(m, ['resume'], PAUSED, {...(upright(m) ? {x: 6, w: 168, cols: 2} : {x: 3, w: 282, cols: 4}), y: arch(m).tall + (m.tap > 26 ? 18 : 22), foot: m.H - (m.tap > 26 ? 4 : 26)})),
            draw(pen, m) {
                stitched(pen, m); heap(pen, m); purseMouth(pen, m, m.frozen);
                if (upright(m)) { const {left, right, top} = m.out, strap = Math.ceil(m.tap * 1.25); pen.box(-left, -top, left + m.W + right, strap, INK); pen.box(-left, strap - top, left + m.W + right, 2, BRASS); } // the strap: Sound and Close lie on it, not on the maze
                for (const item of m.items) if (item.box) tag(pen, m, item, item.act === 'resume');
                if (m.tap > 26) return; // on a small glass the display above it says the same
                const facts = m.info.rush ? ['Boss rush', m.info.rush.clock] : [m.info.stage ? `Level ${m.info.stage.no || m.info.stage.id}` : '', m.info.best ? `Best ${count(m.info.best)}` : ''].filter(Boolean), rows = facts.join('  ').length * 8 > m.W ? facts : [facts.join('  ')], y = m.H - 22, top = y - (rows.length - 1) * 11; pen.box(-m.out.left, top - 3, m.out.left + m.W + m.out.right, y - top + (m.info.code ? 25 : 14), INK); rows.forEach((row, i) => pen.text(row, m.W / 2, top + i * 11, CREAM, CENTER)); if (m.info.code) pen.text(m.info.code, m.W / 2, y + 11, LIT, CENTER);
            }
        };

        /* ---------- The end of a run: the lost street, and nothing left in the pocket ---------- */

        const OVER = ['sign', 'next', 'new', 'map'], LOST = ['continue', 'sign'], SMALL = ['title', 'scores', 'keep'];
        const over = {
            place(m) {
                const beside = !!m.words('.luna-card'); // her card takes the left side, so a lost run's line about the score folds once more
                const at = upright(m) ? {x: 6, w: 168, cols: 3, y: Math.max(Math.round(m.H * .3), m.info.lost ? 148 : 0), foot: Math.round(m.H * .74)} : {x: beside ? 82 : 61, w: 166, cols: 3, y: (m.info.code ? 68 : 58) + (m.info.lost ? beside ? 22 : 10 : 0), foot: m.info.lost ? beside ? 170 : 160 : 150};
                if (!m.info.lost) return place(m, tags(m, OVER, SMALL, at));
                // Continue stands alone; New game and Levels share the row below.
                const low = Math.max(m.tap, 20), one = !upright(m) && at.y + low * (m.items.some(i => i.act === 'sign') ? 4 : 3) > m.H, big = one ? Object.fromEntries(LOST.map((act, i) => [act, m.items.some(item => item.act === 'sign') ? [at.x + i * at.w / 2, at.y, at.w / 2 - 2, low] : [at.x, at.y, at.w, low]])) : tags(m, LOST, [], {...at, foot: at.foot - low * 2}), y = Math.max(...Object.values(big).map(box => box[1] + box[3])), half = at.w / 2 - 2;
                return place(m, {...big, new: [at.x, y, half, low], map: [at.x + half + 4, y, half, low], ...tags(m, [], SMALL, {...at, y: y + low})});
            },
            draw(pen, m) {
                const tall = upright(m), here = m.info.streetOf(m.info.stage || m.info.home), foot = tall ? Math.round(m.H * .82) : 154, lost = !m.info.won, t = m.still ? 2 : m.t, hx = m.W - (tall ? 52 : 60);
                still(pen, m, `${(m.info.stage || m.info.home).id} ${lost}`, (p, area) => {
                    dusk(p, area, foot, lost ? here.sky.map(c => street.mix(c, '#0d0820', .62)) : here.sky); skyline(p, area, foot, here.far.map(c => street.mix(c, '#0d0820', .3))); ground(p, area, foot, here.ground);
                    brick(p, hx, foot - 44, 50, 44, here.bricks[0]); roof(p, hx - 3, foot - 60, 56, 16, here.roofs[0]); glazing(p, hx + 6, foot - 30, 11, 13); bars(p, hx + 6, foot - 30, 11, 13); door(p, hx + 28, foot, 14, 28, DOORS[0], true);
                });
                weather(pen, m, here.weather);
                here.cast.slice(0, 4).forEach((kind, i) => stand(pen, someone(kind).walk[lost ? window.PacmanCore.RIGHT : 2][m.still ? 0 : Math.floor(t * 4 + i) % 2], hx - 14 - i * 16 + (lost ? Math.min(8, t * 6) : 0), foot + (tall ? 3 : 18))); // they take it home; where the window is low, along the road
                const px = 22; stand(pen, lost ? clasp.lose[Math.min(clasp.lose.length - 1, Math.floor(t * 5))] : clasp.walk[2][0], px, foot + 20); if (lost) for (let i = 0; i < 7; i++) if (t > i * .12) coin(pen, px + 14 + i * 9, foot + 17 - Math.abs(Math.sin(i * 1.1)) * (8 - i) * 1.3, i);
                // The title stays clear of Close and the sound. On a low screen those are as high as a finger needs, and only a small title fits beside them.
                const words = lost ? tall ? ['Pockets', 'empty'] : ['Pockets empty'] : [m.words('.maze-overlay-title')]; let y = tall ? Math.max(34, m.tap + 8) : 14;
                for (const line of words) { const size = line.length * 16 > m.W || !tall && m.tap > 14 ? 1 : 2, wide = line.length * 8 * size, [left, down] = heading(m, wide, y, 3); pen.text(line, left + wide / 2, down, lost ? '#ff7a5c' : LIT, {...SHADED, size}); y = down + 9 * size + (tall ? 2 : 0); }
                const share = m.still ? 1 : Math.min(1, m.t / 1.1); pen.text(count(Math.round(m.info.score * share)), m.W / 2, y + (tall ? 2 : 1), LIT, {...SHADED, size: tall ? 2 : 1}); y += tall ? 24 : 11;
                const {rush: race} = m.info; pen.text(race ? `Time ${race.clock}` : `Reached ${m.info.stage?.no || m.info.stage?.id || ''}`, m.W / 2, y + 2, CREAM, SHADED); if (race?.record) pen.text(race.record, m.W / 2, y += 12, LIT, SHADED); if (m.info.code) pen.text(m.info.code, m.W / 2, y += 12, LIT, SHADED); if (m.info.lost) { const beside = !tall && m.words('.luna-card'); pen.lines('Your score starts again at zero.', beside ? 165 : m.W / 2, y + 14, beside ? 166 : m.W - 20, CREAM, SHADED); } // between Luna's card and the neighbors
                for (const item of m.items) if (item.box) tag(pen, m, item, (m.info.lost ? LOST : OVER).includes(item.act));
            }
        };
        /* The initials, stitched into the leather one cross at a time. */
        const letters = m => upright(m) ? {z: 5, w: 40, gap: 54, y: Math.round(m.H * .36)} : {z: 8, w: 64, gap: 84, y: 54};
        const initials = {
            place(m) {
                const size = Math.max(m.tap, 20), {gap, y, w} = letters(m);
                return m.items.map(({el}) => { const slot = el.closest('.arcade-slot'); if (!slot) return el.classList.contains('arcade-save') ? [m.W / 2 - 84, m.H - Math.max(m.tap, 22) - 10, 80, Math.max(m.tap, 22)] : [m.W / 2 + 4, m.H - Math.max(m.tap, 22) - 10, 80, Math.max(m.tap, 22)]; return [Math.round(m.W / 2 + ([...slot.parentElement.children].indexOf(slot) - 1) * gap - size / 2), el.classList.contains('is-down') ? y + w + 2 : y - size - 4, size, size]; });
            },
            draw(pen, m) {
                const {z, w, gap, y} = letters(m), slots = [...m.items[0].el.closest('.arcade-slots').children], on = slots.findIndex(s => s.classList.contains('is-active')), save = m.items.find(item => item.el.classList.contains('arcade-save')), saving = save.el === document.activeElement;
                still(pen, m, 'hide', (p, area) => { p.box(area.x, area.y, area.w, area.h, '#c9583c'); for (let i = 0; i < area.w * area.h / 30; i++) p.box(area.x + hash(i, 1) * area.w, area.y + hash(1, i) * area.h, 2, 1, i % 3 ? '#a8442f' : '#dc7050'); dashes(p, 5, 5, m.W - 11, m.H - 11, '#ffe2c0'); });
                const thread = {align: 'center', edge: '#7c2b28'}; const [left, down] = heading(m, 104, upright(m) ? y - 74 : 13, 3); pen.text('Add your name', left + 52, down, CREAM, thread); pen.text(count(m.info.score), m.W / 2, upright(m) ? Math.max(y - 60, down + 12) : Math.max(24, down + 11), LIT, {...thread, edge: '#4a1420'});
                slots.forEach((slot, i) => {
                    const x = Math.round(m.W / 2 + (i - 1) * gap - w / 2), live = i === on && !saving, ink = live ? '#b0303c' : '#3a4a80';
                    pen.box(x - 5, y - 4, w + 9, w + 9, '#7c2b28'); pen.box(x - 4, y - 3, w + 7, w + 7, live ? '#f7edd4' : '#e6cfa8'); dashes(pen, x - 3, y - 2, w + 4, w + 4, live ? '#b0303c' : '#b89a68');
                    pen.dots(slot.querySelector('.arcade-letter').textContent, (gx, gy) => { for (let n = 0; n < z - 1; n++) { pen.box(x + gx * z + n, y + gy * z + n, 1, 1, ink); pen.box(x + gx * z + z - 2 - n, y + gy * z + n, 1, 1, ink); } });
                    if (live) { pen.arrow(x + w / 2, y - 14, 'up', CREAM, 6); pen.arrow(x + w / 2, y + w + 14, 'down', CREAM, 6); }
                });
                const hint = m.words('.arcade-hint'); if (/other/i.test(hint)) pen.lines(hint, m.W / 2, y + w + 26, m.W - 20, CREAM, thread);
                const [sx, sy, sw, sh] = save.box; sign(pen, 'Save', sx + sw / 2, sy + (sh >> 1) - 7, saving); sign(pen, 'Skip', sx + sw * 1.5 + 8, sy + (sh >> 1) - 7, m.items[m.at]?.act === 'skip'); purse(pen, m, sx - 10, sy + sh - 4);
            }
        };

        /* ---------- More: the junk drawer ---------- */

        const extras = m => m.items.filter(item => item.el.offsetParent).map(item => item.act).filter(act => act && act !== 'title');
        const more = {
            place: m => place(m, {...tags(m, extras(m), [], {x: Math.round(m.W / 2) - 70, w: 140, cols: 1, y: upright(m) ? Math.round(m.H * .36) : 62, foot: m.H - 20}), title: backBox(m)}),
            draw(pen, m) {
                stitched(pen, m); const y = upright(m) ? Math.round(m.H * .3) : 50, found = ['key', 'spoon', 'stamp', 'marble', 'teacup', 'ticket'].map(name => figures.treats[name]).filter(Boolean), wide = Math.min(m.W - 20, 180), left = (m.W - wide) / 2;
                pen.box(left, y, wide, 4, '#c98a58'); pen.box(left, y + 4, wide, 2, INK); found.forEach((thing, i) => stand(pen, thing, left + wide * (i + 1) / (found.length + 2), y)); purse(pen, m, left + wide * (found.length + 1) / (found.length + 2), y);
                for (const item of m.items) if (item.box && item.act !== 'title') tag(pen, m, item, true, 1);
                back(pen, m);
            }
        };

        /* ---------- Sound: two alleys with ten coins in each, and a lamp at the corner ---------- */

        const ALLEYS = ['music', 'effects'], ROOM = 15; // from the end of a slider's box to the end of its alley
        const alleys = m => {
            const tall = upright(m), [, up, , deep] = backBox(m), low = up + deep, most = Math.floor((m.H - low - 4) / 2), corner = tall ? Math.max(m.finger, 24) : 0, road = Math.min(most - corner, Math.max(m.finger, tall ? 40 : 46)), h = corner + road, head = low < 30 ? 24 : 0;
            const gap = Math.max(2, Math.min(tall ? 22 : 12, Math.floor((m.H - low - head - 14 - h * 2) / 2))), x = tall ? 6 : Math.max(90, m.finger + 6);
            return {tall, corner, road, h, x, low, w: m.W - x - 6, head: low + head - 18, top: i => low + head + (tall ? 8 + Math.max(0, Math.min(48, (m.H - low - head - 30 - h * 2 - gap) >> 1)) : 4) + i * (h + gap)};
        };
        const volume = {
            enter(m) { m.feet = {}; },
            place(m) {
                const {tall, corner, road, x, w, top} = alleys(m);
                return m.items.map(({act, value, el}) => { const y = top(ALLEYS.indexOf(value)); if (act === 'slider') { el.dataset.room = ROOM / w; return [x, y + corner, w, road]; } return act === 'switch' ? tall ? [6, y, 96, corner] : [4, y, x - 6, road] : ['back', 'title'].includes(act) ? backBox(m) : null; });
            },
            step: (m, from, way) => way === 'up' || way === 'down' ? among(m, from, way) : from,
            draw(pen, m) {
                const {ArcadeVolume: set} = window, {tall, corner, road, h, x, w, low, head, top} = alleys(m), chosen = m.items[m.at];
                stitched(pen, m); if (tall ? top(0) - 34 >= low - 2 : backBox(m)[3] < 30) pen.text('Sound', m.W / 2, tall ? Math.max(head, top(0) - 34) : head, CREAM, {...SHADED, size: 2});
                ALLEYS.forEach((kind, i) => {
                    const y = top(i), on = set.on(kind), at = set.at(kind), here = chosen?.value === kind, heard = on && !m.info.muted(), pressed = here && chosen.act === 'switch';
                    // The corner: a lamp that burns while this one is on, and what is to be heard here.
                    const lx = 10, mid = y + (tall ? corner : road) / 2, foot = Math.round(mid + 11), name = set.KINDS[kind];
                    pen.box(lx + 3, foot - 12, 2, 12, INK); pen.box(lx, foot - 1, 8, 2, INK); if (on) for (let j = -9; j <= 9; j++) { const k = Math.floor(Math.sqrt(90 - j * j)); pen.veil(lx + 4 - k, foot - 17 + j, k * 2, 1, LIT, j * j > 40 ? .12 : .25); }
                    pen.box(lx, foot - 22, 8, 10, INK); pen.box(lx + 1, foot - 21, 6, 8, on ? LIT : '#3b2a4c'); if (on) pen.box(lx + 2, foot - 19, 3, 5, GLOW); pen.box(lx + 1, foot - 24, 6, 2, INK);
                    const tx = lx + 13, tw = name.length * 8 + 5, ty = Math.round(mid) - 7; pen.box(tx - 1, ty - 1, tw + 2, 17, INK); pen.box(tx, ty, tw, 15, pressed ? GOLD : '#c9583c'); pen.box(tx, ty, tw, 1, pressed ? GLOW : '#f08a72'); pen.box(tx, ty + 14, tw, 1, pressed ? BRASS : '#7c2b28'); pen.text(name, tx + 3, ty + 4, pressed ? INK : CREAM);
                    // The alley between two walls.
                    const road_y = y + corner + (tall ? 6 : 16), deep = 24, left = x + ROOM, wide = w - ROOM * 2, walk = road_y + 12;
                    const edge = here && chosen.act === 'slider' ? GOLD : INK; pen.box(x - 1, road_y - 6, w + 2, deep + 12, edge); brick(pen, x, road_y - 5, w, 5, ['#8a4a5c', '#5f2c40', '#b06a78']); brick(pen, x, road_y + deep, w, 5, ['#8a4a5c', '#5f2c40', '#b06a78']);
                    pen.box(x, road_y, w, deep, '#1c1430'); for (let k = 0; k < w; k += 6) pen.box(x + k + (k / 6 % 2) * 2, road_y + 3 + (hash(k, i) * (deep - 6) | 0), 2, 1, '#2f2348');
                    // What has been walked past shines; what is still to come lies in the dark.
                    for (let n = 1; n <= set.STEPS; n++) { const cx = Math.round(left + wide * n / set.STEPS); if (heard && n < at) coin(pen, cx, walk + (m.still ? 0 : Math.round(Math.sin(m.t * 5 - n * .7) * 1.2)), n); else if (n > at || !heard && n !== at) { pen.box(cx - 1, walk - 1, 3, 3, '#4a3a68'); pen.box(cx, walk, 1, 1, '#6d5a90'); } }
                    const goal = left + wide * at / set.STEPS, last = m.feet[kind], now = m.still || last === undefined ? goal : last + (goal - last) * .3, far = goal - now; m.feet[kind] = Math.abs(far) < .3 ? goal : now;
                    stand(pen, clasp.walk[Math.abs(far) < 1 ? 2 : far > 0 ? window.PacmanCore.RIGHT : window.PacmanCore.LEFT][Math.abs(far) < 1 ? 0 : Math.floor(m.t * 10) % 2], Math.round(m.feet[kind]), walk + 9);
                    pen.text(on ? `On ${at}` : at ? `Off ${at}` : 'Off', x + w - 2, tall ? y + (corner >> 1) - 4 : road_y - 16, on ? LIT : CREAM, {align: 'right', edge: INK});
                });
                const y = top(1) + h + 4; if (m.info.muted()) pen.text('All sound is muted', m.W / 2, Math.min(y, m.H - 10), LIT, SHADED);
                back(pen, m);
            }
        };

        /* ---------- Awards: a pawnbroker's cabinet ---------- */

        const cabinet = m => {
            const tall = upright(m), cols = tall ? 4 : 7, [, by,, bh] = backBox(m), w = m.tap > 43 && cols * m.tap <= m.W + 2 * m.out.left ? m.tap : tall ? 43 : 39, rows = tall ? 4 : 2, y = tall ? Math.max(m.tap, 20) + 22 : m.tap > 24 ? by + Math.max(bh, m.finger) + 2 : 27, foot = m.H - (tall ? 78 : 55), h = Math.min(tall ? 72 : 49, Math.floor((foot - y) / rows)), left = (m.W - cols * w) >> 1;
            return {rows, w, h, left, y, under: y + rows * h, spot: i => { const row = Math.floor(i / cols), many = Math.min(cols, 14 - row * cols); return [left + (((cols - many) * w) >> 1) + i % cols * w, y + row * h, w, h]; }};
        };
        /* What stands there for each of them: small things of this street, twice as large as in it, around (x, y). */
        const big = (pen, picture, x, y) => { pen.ctx.imageSmoothingEnabled = false; pen.ctx.drawImage(picture, Math.round(x) - picture.width, Math.round(y) - picture.height, picture.width * 2, picture.height * 2); };
        /* Somebody with their feet on the shelf; their pictures are padded below (js/maze-figures.js). */
        const onShelf = (pen, picture, x, foot, size = 2) => { const tall = Math.min(picture.height, (picture.height + 10) >> 1); pen.ctx.imageSmoothingEnabled = false; pen.ctx.drawImage(picture, Math.round(x - picture.width * size / 2), Math.round(foot) - tall * size, picture.width * size, picture.height * size); };
        const PRIZES = {
            first(pen, x, y) { big(pen, figures.treats.ticket, x, y); },
            four(pen, x, y) { for (const [dx, dy] of [[-7, -8], [7, -8], [-7, 6], [7, 6]]) big(pen, figures.leaf[0], x + dx, y + dy); },
            chain(pen, x, y) { for (let i = 0; i < 5; i++) big(pen, figures.coins[i % figures.coins.length], x - 14 + i * 7, y + Math.round(Math.sin(i * 1.4) * 6)); },
            calm(pen, x, y, foot) { onShelf(pen, figures.of(0).walk[2][0], x, foot); },
            boss(pen, x, y) { big(pen, figures.treats.stamp, x, y); },
            bosses(pen, x, y) { for (let i = 0; i < 6; i++) big(pen, figures.token[0], x - 7 + i % 3 * 7, y - 6 + (i > 2 ? 10 : 0)); },
            fruit(pen, x, y) { big(pen, figures.treats.button, x + 5, y + 4); big(pen, figures.treats.spoon, x - 5, y - 3); },
            eater(pen, x, y, foot) { onShelf(pen, clasp.win[0], x, foot); },
            end(pen, x, y) { big(pen, figures.treats.key, x, y); },
            byte(pen, x, y) { pen.text('256', x, y - 4, LIT, SHADED); pen.box(x - 13, y + 7, 26, 2, LIT); },
            cork(pen, x, y) { big(pen, figures.treats.marble, x, y); },
            past(pen, x, y, foot) { onShelf(pen, clasp.idle[0], x, foot - 3); pen.veil(x - 17, foot - 35, 34, 35, '#5a2140', .6); onShelf(pen, clasp.idle[0], x, foot, 1); },
            help(pen, x, y, foot) { [1, 3, 2].forEach((look, i) => onShelf(pen, figures.of(look).walk[2][0], x + [-8, 8, 0][i], foot - [13, 13, 0][i], 1)); },
            home(pen, x, y) { pen.disc(x, y, 12, INK); pen.disc(x, y, 11, '#8b83a8'); pen.disc(x - 1, y - 1, 10, '#d9cfe6'); pen.disc(x - 2, y - 2, 6, '#fff3d8'); }
        };
        const awards = {
            enter(m) { m.prize = ''; },
            follow(m) { const {act, value} = m.items[m.at]; if (act === 'award') m.prize = value; return false; },
            place(m) { const {spot} = cabinet(m); let i = 0; return m.items.map(item => item.act === 'award' ? spot(i++) : item.act === 'title' ? backBox(m) : null); },
            step: (m, from, way) => way === 'up' && m.items[from].act === 'award' && m.items[from].box[1] === cabinet(m).y ? index(m, 'title') : -1,
            draw(pen, m) {
                const all = m.items.filter(item => item.act === 'award'), done = item => item.el.closest('li').classList.contains('is-done'), {h, y, under, left} = cabinet(m), mid = m.W / 2;
                stitched(pen, m);
                still(pen, m, `cabinet ${all.map(item => +done(item)).join('')}`, p => {
                    p.box(left - 5, y - 6, m.W - left * 2 + 10, under - y + 12, INK); p.box(left - 4, y - 5, m.W - left * 2 + 8, under - y + 10, '#7c4a32'); p.box(left - 4, y - 5, m.W - left * 2 + 8, 1, '#c98a58');
                    for (const item of all) {
                        const [x, top, w] = item.box, lit = done(item); p.box(x + 1, top + 1, w - 2, h - 5, INK); p.box(x + 2, top + 2, w - 4, h - 7, lit ? '#5a2140' : '#2a1220');
                        if (lit) for (let j = 0; j < h - 11; j++) { const half = 4 + Math.round(j * .32); p.box(x + (w >> 1) - half, top + 4 + j, half * 2, 1, '#6b2c4c'); }
                        p.box(x + (w >> 1) - 3, top + 1, 6, 2, lit ? GLOW : WINE); p.box(x, top + h - 4, w, 3, '#c98a58'); p.box(x, top + h - 1, w, 1, '#4a2a24');
                        // An empty place: only where the dust did not settle.
                        const foot = top + h - 5; if (!lit) for (let i = 0; i < w - 6; i++) if (Math.abs(i - (w - 6) / 2) > 7 && hash(i, x + top) > .35) p.box(x + 3 + i, foot, 1, 1, RUST);
                    }
                });
                for (const item of all) {
                    const [x, top, w] = item.box, on = item === m.items[m.at]; if (done(item)) { pen.ctx.save(); pen.ctx.beginPath(); pen.ctx.rect(x + 2, top + 2, w - 4, h - 6); pen.ctx.clip(); PRIZES[item.value](pen, x + (w >> 1), top + h - 22, top + h - 4); pen.ctx.restore(); }
                    if (on) { pen.box(x, top, w, 2, LIT); pen.box(x, top + h - 4, w, 2, LIT); pen.box(x, top, 2, h - 2, LIT); pen.box(x + w - 2, top, 2, h - 2, LIT); }
                }
                const words = m.words('h3'), wide = words.length * 8, [hx, hy] = heading(m, wide, upright(m) ? y - 18 : 9, upright(m) ? 3 : Math.max(m.tap, 52) - 6); pen.text(words, upright(m) ? hx + wide / 2 : Math.min(hx + wide / 2, mid - 7), hy, CREAM, SHADED);
                const chosen = all.find(item => item.value === m.prize), at = under + 9;
                if (chosen) {
                    const li = chosen.el.closest('li'), rows = fold(li.querySelector('p').textContent, m.W - 8), size = chosen.text.length * 16 <= m.W - 8 && (upright(m) || rows.length < 2) ? 2 : 1;
                    pen.text(chosen.text, mid, at, LIT, {...SHADED, size}); rows.forEach((row, i) => pen.text(row, mid, at + size * 8 + 5 + i * 11, CREAM, {...SHADED, mixed: true})); pen.text(li.querySelector('.visually-hidden').textContent, mid, at + size * 8 + 7 + rows.length * 11, done(chosen) ? '#8ff0a2' : STONE, SHADED);
                }
                back(pen, m);
            }
        };

        /* From one screen to the next: a door swings shut over the old picture and opens on the new one. */
        function pass(pen, before, share) {
            const {width, height} = before, {ctx} = pen, half = Math.round(width / 2 * (1 - share)); if (half <= 0) return;
            ctx.drawImage(before, 0, 0, half, height, 0, 0, half, height); ctx.drawImage(before, width - half, 0, half, height, width - half, 0, half, height); pen.box(half, 0, 2, height, INK); pen.box(width - half - 2, 0, 2, height, INK);
        }
        return {face: window.ArcadeMenu.FACES.maze, title, modes, map, half, rush, scores, paused, over, initials, more, volume, awards, pass};
    }

    /* Who looks out of the windows: the neighbors of the level, never a boss. */
    const residents = stage => { const all = stage.cast.filter(kind => !kind.partner && !kind.boss).map(kind => kind.look); return all.length ? all : [0, 1, 2, 3]; };
    /* The look of a street: what its world says of itself (stage.home), the rest from the colors of its own walls (skin.palette). */
    function streetOf(stage, colors) {
        const hex = color => color[0] === '#' ? color : `#${color.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('')}`, palette = {body: hex(colors.body), light: hex(colors.light), dark: hex(colors.dark)};
        const own = stage.home || {}, {mix, FLOORS} = street, first = stage.world === 0, wall = palette.body, tones = [0, .16, -.12, .08].map((k, i) => { const base = k < 0 ? mix(wall, '#1b0a10', -k) : mix(wall, i === 1 ? palette.light : CREAM, k); return [base, mix(base, '#1b0a10', .34), mix(base, '#fff0dc', .24)]; });
        const sky = own.sky || (first ? ['#2a1a44', '#8a4060', '#f0a060'] : ['#140e28', mix(palette.dark, '#4a3a6a', .5), mix(palette.light, '#2a1a44', .35)]);
        return {bricks: first ? COIN_STREET : tones, roofs: first ? ROOFS : [palette.dark, palette.light, mix(palette.dark, wall, .5)].map(c => [mix(c, '#2a1a30', .3), mix(c, '#1b0a10', .6), mix(c, '#fff0dc', .15)]), sky, far: [mix(sky[1], '#1b1030', .55), mix(sky[2], '#ffc94d', .4)], ground: FLOORS[own.ground] || FLOORS[stage.art] || FLOORS.street, weather: own.weather || null, cast: residents(stage)};
    }

    /* The card between levels: an enamel street sign on two chains, in the pixels of the maze it hangs in front of. Its words stay on the page
       under the picture, and the picture follows them. Before a new world (is-scene) there is a scene behind the words, so they have no plate. */
    function plate(card, maze) {
        const host = document.createElement('div'), sheet = canvas(1, 1), ctx = sheet.getContext('2d'), pen = createPen(ctx), motion = matchMedia('(prefers-reduced-motion: reduce)'), CHAIN = 9;
        host.className = 'maze-plate'; host.setAttribute('aria-hidden', 'true'); sheet.style.cssText = 'position: absolute; left: 0; top: 0; image-rendering: pixelated;'; host.attachShadow({mode: 'closed'}).append(sheet);
        let hung = ''; // the level whose sign already hangs
        function draw() {
            if (card.hidden) { hung = ''; return; }
            const box = maze.getBoundingClientRect(), around = card.parentElement.getBoundingClientRect(), one = box.width / maze.width; if (!one || !around.width) return;
            const ratio = window.devicePixelRatio || 1, scene = card.classList.contains('is-scene'), top = scene ? 0 : CHAIN;
            const [name, hint, code] = [...card.querySelectorAll('p')].map(p => p.hidden ? '' : p.textContent.trim());
            // It ends above the sign that says when to go, and starts below the score: it hangs higher, then its name is smaller, then its pixels.
            const ready = card.parentElement.querySelector('.maze-ready')?.getBoundingClientRect(), foot = !scene && ready?.height ? ready.top - 4 : Infinity;
            const full = card.closest('.maze-dialog[data-full]'), line = full && !full.dataset.view && full.offsetHeight > full.offsetWidth && full.querySelector('.maze-hud')?.getBoundingClientRect(), ceiling = line && line.height ? line.bottom + 4 : around.top;
            let k = Math.max(1, Math.ceil(9 / (one * 8))), pixel, most, heads, texts, codes; // letters at least 9 pixels high where there is room
            const tall = size => top + 8 + heads.length * 9 * size + 4 + texts.length * 11 + (codes.length ? 3 + codes.length * 11 : 0) + 6;
            for (;; k--) { pixel = one * k; most = Math.min(272, Math.floor((around.width - 20) / pixel) - 24); heads = fold(name, most); texts = fold(hint, most); codes = code ? fold(code, most) : []; if (k <= 1 || tall(1) * pixel <= foot - ceiling) break; }
            const size = name.length * 16 <= most && ceiling + tall(2) * pixel <= foot ? 2 : 1, widest = Math.max(...heads.map(row => row.length * 8 * size), ...[...texts, ...codes].map(row => row.length * 8));
            const w = widest + 24, h = tall(size), mid = w >> 1;
            sheet.width = w; sheet.height = h; window.__uiSeen?.begin(sheet); card.toggleAttribute('data-plate', true);
            Object.assign(card.style, {width: `${w * pixel}px`, height: `${h * pixel}px`}); Object.assign(sheet.style, {width: `${w * pixel}px`, height: `${h * pixel}px`});
            if (!scene) {
                const rim = getComputedStyle(card).getPropertyValue('--ink-primary').trim() || GOLD;
                for (const x of [14, w - 17]) for (let y = 0; y < top; y += 3) { pen.box(x, y, 3, 3, INK); pen.box(x + 1, y, 1, 2, BRASS); }
                for (const [d, colour] of [[0, INK], [1, rim], [2, INK], [3, '#1d1636']]) { pen.box(d + 1, top + d, w - d * 2 - 2, h - top - d * 2, colour); pen.box(d, top + d + 1, w - d * 2, h - top - d * 2 - 2, colour); }
                pen.box(5, top + 4, w - 10, 1, '#3a2f5c'); for (const x of [6, w - 8]) for (const y of [top + 6, h - 8]) { pen.box(x, y, 2, 2, STONE); pen.box(x, y, 1, 1, CREAM); }
            }
            let y = top + 8; for (const row of heads) { pen.text(row, mid, y, LIT, {...SHADED, size}); y += 9 * size; }
            y += 4; for (const row of texts) { pen.text(row, mid, y, CREAM, {...SHADED, mixed: true}); y += 11; } if (codes.length) y += 3; for (const row of codes) { pen.text(row, mid, y, '#8ff0a2', SHADED); y += 11; }
            // It hangs on the maze's own pixels.
            const at = card.getBoundingClientRect(), whole = (v, from) => Math.round((from + Math.round((v - from) / pixel) * pixel) * ratio) / ratio - v; sheet.style.left = `${whole(at.left, box.left)}px`; sheet.style.top = `${whole(at.top, box.top) - Math.ceil(Math.max(0, at.bottom - foot) / pixel) * pixel}px`;
            if (!scene && hung !== name && !motion.matches) sheet.animate([{transform: `translateY(${-16 * pixel}px)`}, {transform: 'none'}], {duration: 260, easing: 'steps(16, end)'});
            hung = scene ? '' : name;
        }
        card.prepend(host);
        new MutationObserver(draw).observe(card, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class']});
        window.Arcade?.watchSize(draw, maze, card.parentElement); draw();
    }

    return {create, frame, plate, streetOf, COIN_STREET};
})();

/*
 * Draws the cabinets' printed art from the games' own pixels and saves it as PNG for Blender.
 * Serve the site, then: SITE_URL=http://127.0.0.1:8000/ node tools/arcade-cabinets/textures.cjs <folder>
 */
const {chromium} = require('playwright');
const fs = require('node:fs'), path = require('node:path');
const out = process.argv[2], root = process.env.SITE_URL || 'http://127.0.0.1:8000/';
if (!out) throw new Error('Say which folder the pictures go in.');

/* Runs in the page. Returns {name: data URL}. */
async function paint() {
    /* Each machine is lettered in its game's own face (tools/arcade-fonts). */
    let face = 'Arcade Signpost';
    for (const name of ['Arcade Signpost', 'Arcade Facet']) if (!(await document.fonts.load(`40px '${name}'`)).length) throw new Error(`${name} is not on the page`);
    /* Grain and speckle fall the same way every time, so that a new picture differs only where the drawing does. */
    let seed = 24; Math.random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    const TAU = Math.PI * 2, made = {};
    const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return g; };
    const save = (name, g) => { made[name] = g.canvas.toDataURL('image/png'); };
    const pixels = (g, rows, colours, x, y, size) => rows.forEach((row, j) => [...row].forEach((key, i) => { if (key !== '.') { g.fillStyle = typeof colours === 'string' ? colours : colours[key] || '#fff'; g.fillRect(x + i * size, y + j * size, size + .6, size + .6); } }));
    /* A printed character: a thick outline, a shadow, then its own pixels. */
    function sticker(g, rows, colours, x, y, size, edge, dark = '#070a26') {
        const n = size * .8;
        pixels(g, rows, dark, x + n * 1.4, y + n * 1.6, size);
        for (let a = 0; a < 16; a++) pixels(g, rows, edge, x + Math.cos(a / 16 * TAU) * n, y + Math.sin(a / 16 * TAU) * n, size);
        pixels(g, rows, colours, x, y, size);
    }
    const text = (g, words, x, y, size, colour, align = 'center') => { g.font = `${size}px '${face}'`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = colour; g.fillText(words, x, y); };
    const line = (g, points, width, colour, join = 'round') => { g.lineWidth = width; g.strokeStyle = colour; g.lineJoin = join; g.miterLimit = 3; g.lineCap = join === 'round' ? 'round' : 'square'; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

    /* ---------- aMAZEment: a street house that is also a purse ---------- */

    const speckle = (g, amount, alpha) => { for (let i = 0; i < amount; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${alpha})`; g.fillRect(Math.random() * g.canvas.width, Math.random() * g.canvas.height, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
    /* The change on the panels stays as it was first printed, whatever the game's own looks like now. */
    const METAL = {
    k: '#2a1420', S: '#e6d3c0', s: '#fff8ea', x: '#96765f', z: '#bfa48f', Y: '#c26e42', U: '#ef9a62', u: '#ffd0a6', y: '#9a4d2c', B: '#7fc4c0', b: '#d3f7f0', n: '#2e6d70',
    G: '#f5bd3f', g: '#fff3b0', o: '#a8641c'
    };
    const COINS = [['.sss.', 'sSzSs', 'xSSSx', '.xxx.'], ['.uuu.', 'uUYUu', 'yUUUy', '.yyy.'], ['.bbb.', 'bnBBb', 'BBBnn', '.nnn.']]; // silver, copper, and now and then a button
    const {CLASP, LEATHER, NEIGHBOURS} = window.MazeCast, {home, wordmark, WORD, hash} = window.MazeStreet;
    const PLUM = '#3a1d4a', DEEP = '#22102e', CREAM = '#fbe9cf', TERRA = '#c2573a', BRASS = '#f2b63c', INK = '#1f1128';
    const putter = (g, x, y, size) => (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * size, y + b * size, w * size, h * size); };
    const wide = rows => rows[0].length, turnedRound = rows => rows.map(row => [...row].reverse().join(''));
    const figure = (g, rows, colours, x, y, size, edge = CREAM) => sticker(g, rows, colours, x - wide(rows) * size / 2, y - rows.length * size, size, edge, 'rgba(20,8,28,.75)'); // stands on (x, y)
    /* A seam: cream thread in leather, each stitch lying in its own small dent. */
    function seam(g, points, size = 5, step = 26) {
        for (const [dx, dy, colour] of [[2, 3, 'rgba(0,0,0,.45)'], [0, 0, CREAM]]) { g.save(); g.translate(dx, dy); g.setLineDash([step * .6, step * .4]); g.lineCap = 'round'; g.lineWidth = size; g.strokeStyle = colour; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); }
    }
    const seamed = (g, x, y, w, h, r, size, step) => { const p = []; for (let i = 0; i <= 160; i++) { const t = i / 160; p.push(t); } const path = new Path2D(); path.roundRect(x, y, w, h, r); for (const [d, colour] of [[3, 'rgba(0,0,0,.45)'], [0, CREAM]]) { g.save(); g.translate(d * .7, d); g.setLineDash([step * .6, step * .4]); g.lineCap = 'round'; g.lineWidth = size; g.strokeStyle = colour; g.stroke(path); g.restore(); } };
    function leather(g, colour, light, dark) {
        const {width: w, height: h} = g.canvas; g.fillStyle = colour; g.fillRect(0, 0, w, h);
        for (let i = 0; i < w * h / 260; i++) { const x = Math.random() * w, y = Math.random() * h, r = 3 + Math.random() * 6; g.globalAlpha = .10; g.fillStyle = i % 2 ? light : dark; g.beginPath(); g.ellipse(x, y, r, r * .7, Math.random() * 3, 0, TAU); g.fill(); }
        g.globalAlpha = 1;
    }
    function bricks(g, x, y, w, h, bw, bh, colours, mortar) {
        g.fillStyle = mortar; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) {
            const a = x + i * bw + (j % 2) * bw / 2, b = y + j * bh, n = hash(i, j * 3), m = bh * .09;
            g.fillStyle = colours[Math.floor(n * colours.length)]; g.fillRect(a + m, b + m, bw - 2 * m, bh - 2 * m);
            g.fillStyle = 'rgba(255,220,190,.16)'; g.fillRect(a + m, b + m, bw - 2 * m, bh * .12); g.fillStyle = 'rgba(20,4,20,.22)'; g.fillRect(a + m, b + bh - m - bh * .12, bw - 2 * m, bh * .12);
        }
        g.restore();
    }
    const RED = ['#b5523a', '#a94a36', '#c26044', '#9c4334', '#b95a48'];

    // The side, seen with the front of the machine on the left; the other side is its mirror image, so there the name is painted backwards.
    for (const mirrored of [false, true]) {
        const w = 1040, h = 2336, g = make(w, h), P = 8, p = putter(g, 0, 0, P), cols = w / P, rows = h / P;
        // Dusk in flat bands with a dithered edge, as the game would paint it.
        const bands = ['#241038', '#2d1444', '#3a1a50', '#4b2159', '#642a5e', '#853a5c', '#a94e55', '#cf6b4c', '#ee9450'];
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const t = y / rows * 12.2, b = Math.min(8, Math.floor(t)), f = t - Math.floor(t); p(x, y, 1, 1, bands[Math.min(8, b + (b < 8 && f > .72 && (x + y) % 2 ? 1 : b < 8 && f > .9 ? 1 : 0))]); }
        for (let i = 0; i < 46; i++) { const x = Math.floor(hash(i, 1) * cols), y = Math.floor(hash(i, 2) * 108); p(x, y, 1, 1, i % 5 ? '#d9b8e8' : CREAM); if (i % 9 === 0) { p(x - 1, y, 3, 1, CREAM); p(x, y - 1, 1, 3, CREAM); } }
        // The town behind: gables with somebody at home.
        const town = (base, colour, light, scale, seed) => { for (let i = -1, x = -4; x < cols; i++) { const n = hash(i, seed), wd = Math.floor((12 + n * 10) * scale), hh = Math.floor((16 + hash(i, seed + 1) * 22) * scale), roof = Math.floor(wd / 2);
            for (let k = 0; k < roof; k++) p(x + k, base - hh - k, wd - k * 2, 1, colour); p(x, base - hh, wd, hh + 40, colour); p(x + Math.floor(wd * .7), base - hh - roof, 3, roof, colour);
            for (let a = 3; a < wd - 3; a += 6) for (let b = 4; b < hh; b += 8) if (hash(a + i * 7, b + seed) > .42) { p(x + a, base - hh + b, 3, 4, light); p(x + a, base - hh + b + 2, 3, 1, colour); } x += wd + 1; } };
        town(178, '#4a2358', '#ffb35c', 1.1, 3); town(190, '#341745', '#ffd977', 1.35, 8);
        // The street comes down the hill in one long bend, and the thread runs along it.
        const bend = t => [cols * (.52 + .30 * Math.sin(t * 5.2 + .5) * (1 - t * .35)), 176 + t * 128, 8 + t * 34];
        for (let y = 176; y < rows; y++) p(0, y, cols, 1, y < 178 ? '#2a1238' : '#2f1640');
        for (let i = 0; i <= 900; i++) { const [x, y, r] = bend(i / 900); p(Math.round(x - r) - 1, Math.round(y), Math.round(2 * r) + 2, 1, INK); }
        for (let i = 0; i <= 900; i++) { const [x, y, r] = bend(i / 900), yy = Math.round(y); for (let k = -Math.round(r); k < r; k++) { const c = hash(Math.floor((k + (Math.floor(yy / 3) % 2) * 3) / 6), Math.floor(yy / 3)); p(Math.round(x) + k, yy, 1, 1, yy % 3 === 2 || (k + 600 + (Math.floor(yy / 3) % 2) * 3) % 6 === 5 ? '#4a2c5c' : c > .7 ? '#8b6796' : c < .25 ? '#694a7a' : '#7a5888'); } }
        figure(g, NEIGHBOURS[1].art.front[0], NEIGHBOURS[1].colours, 812, 1690, 17); figure(g, NEIGHBOURS[3].art.front[0], NEIGHBOURS[3].colours, 320, 1840, 18);
        figure(g, NEIGHBOURS[2].art.front[1], NEIGHBOURS[2].colours, 800, 2085, 21); figure(g, NEIGHBOURS[0].art.front[0], NEIGHBOURS[0].colours, 358, 2310, 23);
        for (const [i, [x, y]] of [[540, 1640], [560, 1790], [580, 1930], [600, 2150], [690, 2250]].entries()) figure(g, COINS[i % 3], METAL, x, y, 11, INK);
        // The hero, in front of everything, on the run with its clasp open.
        figure(g, turnedRound(CLASP.side[2]), LEATHER, 700, 1330, 29, CREAM);
        for (const [i, [x, y]] of [[330, 1210], [190, 1260], [80, 1230]].entries()) figure(g, COINS[i % 3], METAL, x, y, 15, INK);
        // The gable, with the name under a lit round window.
        g.save(); g.translate(677, 215); for (const [r, c] of [[104, INK], [92, BRASS], [76, INK], [68, '#ffd977']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); } g.fillStyle = '#fff2bd'; g.fillRect(-36, -36, 72, 72); g.fillStyle = INK; g.fillRect(-6, -68, 12, 136); g.fillRect(-68, -6, 136, 12); g.restore();
        g.save(); if (mirrored) { g.translate(w, 0); g.scale(-1, 1); } wordmark(putter(g, mirrored ? w - 1012 : 356, 392, 4), 0, 0); g.restore();
        speckle(g, 9000, .04); save(mirrored ? 'maze-side-left' : 'maze-side', g);
    }
    {   // The name in lamplight, with the two ends of the street.
        const g = make(1720, 312), p = putter(g, 0, 0, 6), cols = 287, rows = 52;
        const bands = ['#5a2558', '#7a3158', '#a34552', '#cc6547', '#ef9550'];
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const t = y / rows * 5, b = Math.min(4, Math.floor(t)), f = t - b; p(x, y, 1, 1, bands[Math.min(4, b + (f > .6 && (x + y) % 2 ? 1 : 0))]); }
        for (let i = 0, x = -3; x < cols; i++) { const n = 12 + Math.floor(hash(i, 5) * 9), h = 10 + Math.floor(hash(i, 6) * 13); for (let k = 0; k < n / 2; k++) p(x + k, 48 - h - k, n - 2 * k, 1, '#4b1f4d'); p(x, 48 - h, n, 60, '#4b1f4d'); for (let a = 3; a < n - 3; a += 5) p(x + a, 51 - h, 2, 3, '#ffc66a'); x += n; }
        const calm = g.createLinearGradient(0, 0, 1720, 0); for (const [at, a] of [[0, 0], [.14, .4], [.86, .4], [1, 0]]) calm.addColorStop(at, `rgba(50,14,52,${a})`); g.fillStyle = calm; g.fillRect(0, 0, 1720, 312);
        wordmark(putter(g, 368, 18, 6), 0, 0);
        figure(g, turnedRound(CLASP.side[2]), LEATHER, 210, 288, 9); figure(g, NEIGHBOURS[1].art.front[0], NEIGHBOURS[1].colours, 1510, 288, 9);
        save('maze-marquee', g);
    }
    { const g = make(1640, 978); bricks(g, 0, 0, 1640, 978, 90, 38, ['#5b2c4c', '#512745', '#673257', '#4a2340'], '#2a1230'); save('maze-bezel', g); }
    {   // Where the hands go: terracotta leather with a brass-coloured path from the door to the coins. The top edge is next to the glass.
        const g = make(1640, 868); leather(g, '#b04a34', '#e07a58', '#6a2424'); seamed(g, 38, 38, 1564, 792, 60, 9, 40);
        for (const [x, r] of [[820, 214], [321, 118], [1358, 132]]) { const y = x === 820 ? 434 : x === 321 ? 365 : 390; g.fillStyle = '#6a2430'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.save(); g.setLineDash([22, 15]); g.lineCap = 'round'; g.lineWidth = 7; g.strokeStyle = CREAM; g.beginPath(); g.arc(x, y, r - 16, 0, TAU); g.stroke(); g.restore(); }
        text(g, 'COLLECT EVERY COIN', 370, 150, 27, CREAM); text(g, 'MIND THE NEIGHBORS', 1270, 150, 27, CREAM); text(g, 'START', 321, 545, 46, CREAM); text(g, 'DOORBELL', 1358, 585, 46, CREAM); text(g, 'WALK', 820, 716, 46, CREAM);
        for (const [i, [x, y]] of [[590, 640], [520, 700], [1050, 640], [1120, 700]].entries()) figure(g, COINS[i % 3], METAL, x, y, 8, '#4a1a24');
        speckle(g, 5000, .05); save('maze-deck', g);
    }
    { const g = make(1300, 1300); leather(g, '#54276a', '#8a50a0', '#26102f'); seamed(g, 44, 44, 1212, 1212, 90, 9, 40); speckle(g, 5000, .04); save('maze-front', g); }
    { const g = make(1300, 234); bricks(g, 0, 0, 1300, 234, 104, 39, RED, '#5a2a30'); save('maze-plinth', g); }
    { const g = make(256, 512); for (let y = 0; y < 512; y += 4) { g.fillStyle = `rgb(${150 + Math.sin(y * .09) * 10},${66 + Math.sin(y * .05) * 8},50)`; g.fillRect(0, y, 256, 4); } speckle(g, 2600, .12); save('maze-tile', g); }
    {   // The front door: teal boards, a lit fan above, and the plate that asks for a coin.
        const g = make(780, 1504); g.fillStyle = '#1f7a74'; g.fillRect(0, 0, 780, 1504); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#247f79' : '#2b8c84'; g.fillRect(i * 130, 0, 126, 1504); }
        for (const y of [648, 1076]) { g.lineWidth = 14; g.strokeStyle = '#155450'; g.strokeRect(90, y, 600, 324); g.lineWidth = 5; g.strokeStyle = '#7fd6c4'; g.strokeRect(102, y + 12, 576, 300); } speckle(g, 5000, .06); save('maze-door', g);
    }
    { const g = make(768, 384); const glow = g.createRadialGradient(384, 384, 30, 384, 384, 400); glow.addColorStop(0, '#fff2bd'); glow.addColorStop(.6, '#ffd977'); glow.addColorStop(1, '#ee9450'); g.fillStyle = glow; g.fillRect(0, 0, 768, 384); save('maze-fan', g); }
    { const g = make(700, 220); g.fillStyle = '#e2ad45'; g.fillRect(0, 0, 700, 220); g.lineWidth = 8; g.strokeStyle = '#5a3210'; g.strokeRect(18, 18, 664, 184); text(g, 'ONE COIN', 350, 82, 72, '#4a260c'); text(g, 'PLEASE KNOCK', 350, 156, 36, '#4a260c'); save('maze-coin', g); }
    {   // A window with curtains, and somebody who has just looked away from it.
        const g = make(480, 480), p = putter(g, 0, 0, 20); p(0, 0, 24, 24, '#ffd977'); p(5, 6, 14, 18, '#fff2bd'); for (let y = 0; y < 24; y++) { const w = 7 - Math.floor(Math.abs(y - 14) / 5); p(0, y, w, 1, y % 4 ? '#e2694f' : '#c9503f'); p(24 - w, y, w, 1, y % 4 ? '#e2694f' : '#c9503f'); }
        p(9, 15, 6, 9, '#3a1d4a'); p(8, 17, 8, 7, '#3a1d4a'); save('maze-window', g);
    }
    {   // The back of the house: bricks, washing on the line, and a notice.
        const g = make(1240, 2706); bricks(g, 0, 0, 1240, 2706, 124, 50, ['#7d3b46', '#733543', '#88424a', '#6a303e'], '#3a1a30');
        line(g, [[40, 1330], [620, 1376], [1200, 1330]], 7, CREAM);
        const peg = (x, y) => { g.fillStyle = BRASS; g.fillRect(x - 6, y - 16, 12, 34); };
        const cloth = (x, y, rows, colours, size) => { pixels(g, rows, 'rgba(20,8,28,.5)', x + 12, y + 14, size); pixels(g, rows, colours, x, y, size); peg(x + size * 2, y); peg(x + size * (rows[0].length - 2), y); };
        const C = {k: INK, a: '#69d9be', b: '#2c9184', c: CREAM, d: '#cfae88', v: '#ab6df2', w: '#e0c2ff', r: '#ea5545', s: '#ff9678'};
        cloth(110, 1344, ['kkkkkkkkkkkkkk', 'kaaaakkkkaaaak', 'kaacaaaaaacaak', 'kkkaacaacaakkk', '..kaaaaaaaak..', '..kaacaacaak..', '..kaaaaaaaak..', '..kacaaaacak..', '..kaaaaaaaak..', '..kbbbbbbbbk..', '..kkkkkkkkkk..'], C, 18);
        cloth(440, 1364, ['kkkkkkk', 'kccckk.', 'krrrk..', 'kccck..', 'krrrk..', 'kccckkk', 'krrrrrk', 'kcccrrk', '.kkkkk.'], C, 17); cloth(590, 1368, ['kkkkkkk', 'kccckk.', 'kvvvk..', 'kccck..', 'kvvvk..', 'kccckkk', 'kvvvvvk', 'kcccvvk', '.kkkkk.'], C, 17); // a pair, nearly
        cloth(790, 1354, ['kkkkkkkkkkkkkkkkkk', 'kccwccwccwccwccwck', 'kcwccwccwccwccwcck', 'kwccwccwccwccwccwk', 'kccwccwccwccwccwck', 'kcwccwccwccwccwcck', 'kwccwccwccwccwccwk', 'kddddddddddddddddk', 'kkkkkkkkkkkkkkkkkk'], C, 18);
        save('maze-back', g);
    }
    {   // The back door, with a flap for something small.
        const g = make(760, 1484); g.fillStyle = '#5b3a78'; g.fillRect(0, 0, 760, 1484); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#644184' : '#553570'; g.fillRect(i * 152, 0, 147, 1484); }
        g.fillStyle = CREAM; g.fillRect(90, 110, 580, 330); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(106, 126, 548, 298);
        text(g, 'THE FRONT DOOR', 380, 200, 32, INK); text(g, 'IS AT THE FRONT.', 380, 256, 32, INK); text(g, 'We checked.', 380, 345, 32, '#a94a36'); g.fillStyle = INK; g.fillRect(220, 1040, 320, 320); g.fillStyle = '#7a53a0'; g.fillRect(238, 1058, 284, 284); g.fillStyle = CREAM; for (const x of [330, 414]) g.fillRect(x, 1290, 18, 18);
        speckle(g, 5000, .05); save('maze-backdoor', g);
    }
    { const g = make(900, 420); g.fillStyle = '#d9a94a'; g.fillRect(0, 0, 900, 420); g.lineWidth = 8; g.strokeStyle = '#4a260c'; g.strokeRect(40, 40, 820, 340); text(g, 'aMAZEment', 450, 112, 62, '#4a260c'); text(g, 'HOUSE NUMBER ONE', 450, 192, 34, '#4a260c'); text(g, 'WARM IN WINTER', 450, 254, 34, '#4a260c'); text(g, 'THE ATTIC IS EMPTY', 450, 316, 34, '#4a260c'); save('maze-serial', g); }

    /* ---------- Kaleidovoid ---------- */
    face = 'Arcade Facet';

    const {WORLDS, W, H} = window.ShooterWorlds, {SPRITES} = window.ShooterArt, SHIP = SPRITES.ship;
    const sight = {W, H, scroll: 40, beat: 3, calm: true, final: false, stageKind: '', bossPhase: 0, ship: 90, dark: false, eyes: null, flowX: 0, flowY: 0, leanX: 0, held: false, flow: 0};
    /* Only the first three worlds: a machine must not give away what comes later.
     * The games keep their skies dark so that shots stand out; ink on a cabinet may be as loud as it likes. */
    function sky(index, time, gain) {
        const g = make(W, H); WORLDS[index].prepare((w, h) => make(w, h).canvas); WORLDS[index].draw(g, time, .5, sight);
        const image = g.getImageData(0, 0, W, H), d = image.data;
        for (let i = 0; i < d.length; i += 4) { const m = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, (m + (d[i + k] - m) * 1.55) * gain); }
        g.putImageData(image, 0, 0); return g.canvas;
    }
    /* Turns a sky into a kaleidoscope: one slice, mirrored all the way round. */
    function kaleidoscope(g, picture, cx, cy, radius, slices, turn = 0, zoom = 1) {
        const step = TAU / slices;
        for (let i = 0; i < slices; i++) {
            g.save(); g.translate(cx, cy); g.rotate(i * step + turn); if (i % 2) { g.rotate(step); g.scale(1, -1); }
            g.beginPath(); g.moveTo(0, 0); g.lineTo(radius * 1.2, -4); g.lineTo(Math.cos(step) * radius * 1.2, Math.sin(step) * radius * 1.2 + 4); g.closePath(); g.clip();
            g.imageSmoothingEnabled = true; const k = radius / H * 1.5 * zoom; g.rotate(-Math.PI / 2 + step / 2); g.drawImage(picture, -W * k / 2, -20 * k, W * k, H * k); g.restore();
        }
    }
    /* The sign of the machine: a kaleidoscope's end, a wound-up cog around petals of cut glass. */
    function petals(g, r, hues, layers = 5) {
        for (let k = layers; k; k--) {
            const n = 12, q = r * k / layers, inner = q * .62;
            for (let i = 0; i < n; i++) {
                const a = (i + k % 2 / 2) / n * TAU, h = Math.PI / n;
                for (const [side, shade] of [[-1, 0], [1, .28]]) {
                    const cut = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a + side * h) * inner, Math.sin(a + side * h) * inner); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); g.closePath(); };
                    cut(); g.fillStyle = hues[(k + i % 2) % hues.length]; g.fill(); if (shade) { cut(); g.fillStyle = `rgba(20,4,60,${shade})`; g.fill(); }
                    g.lineWidth = Math.max(1, r * .012); g.strokeStyle = '#0b0420'; cut(); g.stroke();
                }
            }
        }
        g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = r * (i % 2 ? .06 : .17); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill();
    }
    function lens(g, x, y, r, hues) {
        g.save(); g.translate(x, y);
        const cog = (big, small) => { g.beginPath(); for (let i = 0; i < 16; i++) for (const [d, q] of [[-.34, small], [-.2, big], [.2, big], [.34, small]]) { const a = (i + d) / 16 * TAU; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
        g.lineJoin = 'round'; cog(r * 1.36, r * 1.17); g.lineWidth = r * .12; g.strokeStyle = '#0b0420'; g.stroke(); g.fillStyle = '#ffb03a'; g.fill();
        g.lineWidth = r * .05; g.strokeStyle = '#fff0b8'; g.beginPath(); g.arc(0, 0, r * 1.09, 0, TAU); g.stroke();
        g.fillStyle = '#2a1280'; g.beginPath(); g.arc(0, 0, r * 1.02, 0, TAU); g.fill(); petals(g, r * .98, hues); g.restore();
    }
    const HUES = ['#5ff2ff', '#ff5fa2', '#6c1aff', '#ffb03a', '#1fb7a0'];
    const shipAt = (g, x, y, size, angle = 0) => { g.save(); g.translate(x, y); g.rotate(angle); sticker(g, SHIP.frames[0], SHIP.palette, -8 * size, -8 * size, size, '#0b0420', 'rgba(5,2,12,.5)'); g.restore(); };
    /* Stained glass in rings round a point: every pane about as large as the next, near the middle or far out. */
    function panes(g, cx, cy, start, deep, count, wide, inks, lead) {
        const edge = (r, a, k) => r * (1 + .035 * Math.cos(a * 12 + k * 1.3));
        for (let k = count - 1; k >= 0; k--) {
            const r0 = start + deep * k, r1 = r0 + deep, n = Math.max(3, Math.round(TAU * (r0 + deep / 2) / wide / 4)) * 4, pair = inks[k % inks.length];
            for (let i = 0; i < n; i++) {
                const path = new Path2D(), a0 = (i + k * .5) / n * TAU, a1 = (i + 1 + k * .5) / n * TAU, twist = .5 * TAU / n;
                for (let t = 0; t <= 10; t++) { const a = a0 + (a1 - a0) * t / 10, q = edge(r1, a + twist, k + 1); path.lineTo(cx + Math.cos(a + twist) * q, cy + Math.sin(a + twist) * q); }
                for (let t = 10; t >= 0; t--) { const a = a0 + (a1 - a0) * t / 10, q = edge(r0, a, k); path.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
                path.closePath(); g.fillStyle = pair[i % 2]; g.fill(path); g.lineWidth = lead; g.lineJoin = 'round'; g.strokeStyle = '#0b0420'; g.stroke(path);
            }
        }
    }
    const INKS = [['#ff3d9a', '#4a16c9'], ['#1f7bff', '#2a0f78'], ['#b426e0', '#17b3c4'], ['#ff3d9a', '#33118f']];
    {   // 1000 x 2300 is the panel's own shape, so a circle here is a circle there. The wavy front edge only cuts the art.
        const g = make(1000, 2300), cx = 726, cy = 700; g.fillStyle = '#2a0f78'; g.fillRect(0, 0, 1000, 2300);
        panes(g, cx, cy, 200, 290, 7, 250, INKS, 11);
        const cast = (name, x, y, size) => { const {frames, palette} = SPRITES[name], rows = frames[0]; sticker(g, rows, palette, x - rows[0].length * size / 2, y - rows.length * size / 2, size, '#f4eeff', 'rgba(5,2,12,.55)'); };
        lens(g, cx, cy, 180, HUES);
        cast('w1-wing', 610, 1600, 25); cast('w2-grunt', 340, 1960, 15); cast('w3-wing', 800, 2010, 17);
        shipAt(g, 300, 1235, 14, .55); shipAt(g, 850, 1180, 11, -.35); shipAt(g, 760, 240, 10, .2); save('kaleidovoid-side', g);
    }
    {   // The game's own lettering, dot by dot, over a dimmed kaleidoscope: the A is the ship, one O the kaleidoscope, the other the void.
        const g = make(1800, 342), DOT = 9, {W, H, draw} = window.ArcadeLettering, top = Math.round(171 - 21.5 * DOT), left = (1800 - W * DOT) / 2 + DOT; g.fillStyle = '#0b0420'; g.fillRect(0, 0, 1800, 342);
        kaleidoscope(g, sky(1, 9, 2.8), 900, 171, 1000, 16, 0, .8); g.fillStyle = 'rgba(9,2,30,.62)'; g.fillRect(0, 0, 1800, 342);
        const shade = g.createLinearGradient(0, 0, 0, 342); shade.addColorStop(0, 'rgba(9,2,30,0)'); shade.addColorStop(.3, 'rgba(9,2,30,.55)'); shade.addColorStop(.7, 'rgba(9,2,30,.55)'); shade.addColorStop(1, 'rgba(9,2,30,0)'); g.fillStyle = shade; g.fillRect(0, 0, 1800, 342);
        const put = putter(g, left, top, DOT); draw((x, y, w, h, colour) => { if (y < H - 5) put(x, y, w, h, colour); }); save('kaleidovoid-marquee', g); // without the row of stars, for which the sign is too low
    }
    {   // The glass ball on top.
        const g = make(512, 512); g.fillStyle = '#1b0a4a'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); petals(g, 250, HUES, 6); g.setTransform(1, 0, 0, 1, 0, 0); save('kaleidovoid-lens', g);
    }
    { const g = make(440, 3480); panes(g, 220, 1740, 60, 230, 8, 230, INKS, 9); save('kaleidovoid-mirror', g); }
    {
        const g = make(1400, 932); g.fillStyle = '#0b0420'; g.fillRect(0, 0, 1400, 932); panes(g, 700, 430, 90, 210, 5, 210, INKS, 8); g.fillStyle = 'rgba(8,2,26,.42)'; g.fillRect(0, 0, 1400, 932);
        for (const [x, y, r, colour] of [[399, 406, 190, HUES[3]], [860, 433, 130, HUES[0]], [1131, 361, 130, HUES[1]]]) { g.fillStyle = '#0b0420'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineWidth = 12; g.strokeStyle = colour; g.stroke(); }
        for (const [word, x, y] of [['FIRE', 860, 624], ['COLOR', 1131, 552], ['STEER', 399, 658]]) { g.lineWidth = 14; g.lineJoin = 'round'; g.strokeStyle = '#0b0420'; text(g, word, x, y, 50, '#fff'); g.strokeText(word, x, y); g.fillText(word, x, y); }
        save('kaleidovoid-deck', g);
    }
    { const g = make(1100, 1900); g.fillStyle = '#12062e'; g.fillRect(0, 0, 1100, 1900); kaleidoscope(g, sky(1, 3, 2.8), 550, 560, 1500, 12, .26); lens(g, 550, 560, 210, HUES); save('kaleidovoid-front', g); }
    {   // The back: one ink on a dark board, the same rose as on the side, and a few words nobody was meant to read.
        const g = make(1240, 3644), rose = make(1240, 3644); g.fillStyle = '#1a0a44'; g.fillRect(0, 0, 1240, 3644);
        panes(rose, 620, 1455, 385, 300, 8, 260, INKS, 11); g.globalAlpha = .55; g.drawImage(rose.canvas, 0, 0); g.globalAlpha = 1;
        for (const [r, wide] of [[560, 10], [520, 4], [330, 6]]) { g.strokeStyle = '#6fe6ff'; g.lineWidth = wide; g.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, q = r * (1 + .05 * Math.cos(a * 12)); g.lineTo(620 + Math.cos(a) * q, 1455 + Math.sin(a) * q); } g.closePath(); g.stroke(); }
        g.fillStyle = 'rgba(16,6,44,.9)'; g.beginPath(); g.arc(620, 1455, 385, 0, TAU); g.fill(); text(g, 'THIS SIDE', 620, 1315, 72, '#ffffff'); text(g, 'IS ALSO', 620, 1415, 72, '#ffffff'); text(g, 'THE FRONT', 620, 1515, 72, '#ffb03a');
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; shipAt(g, 620 + Math.cos(a) * 465, 1455 + Math.sin(a) * 465, i ? 5 : 6, a + Math.PI / 2); }
        text(g, 'Let the warm air out.', 620, 1610, 24, '#d9c8ff'); text(g, 'Nothing else.', 620, 1655, 24, '#d9c8ff'); speckle(g, 16000, .05); save('kaleidovoid-back', g);
    }
    {
        const g = make(1020, 1260); g.fillStyle = '#0f0530'; g.fillRect(0, 0, 1020, 1260); g.lineWidth = 12; g.strokeStyle = HUES[1]; g.beginPath(); g.roundRect(40, 40, 940, 1180, 50); g.stroke();
        lens(g, 510, 450, 150, HUES); text(g, 'SERVICE DOOR', 510, 800, 64, '#ffffff'); text(g, 'Knock first.', 510, 910, 42, HUES[0]); text(g, 'If it knocks back,', 510, 985, 42, HUES[0]); text(g, 'wait.', 510, 1060, 42, HUES[0]); speckle(g, 5000, .05); save('kaleidovoid-door', g);
    }
    {
        const g = make(900, 420); g.fillStyle = '#c9c4d6'; g.fillRect(0, 0, 900, 420); g.lineWidth = 8; g.strokeStyle = '#1a1030'; g.strokeRect(40, 40, 820, 340);
        text(g, 'KALEIDOVOID', 450, 112, 62, '#1a1030'); text(g, 'MODEL ONE OF ONE', 450, 192, 34, '#1a1030'); text(g, 'SERIAL NUMBER: YOURS', 450, 254, 34, '#1a1030'); text(g, 'HANDLE LIKE A MARBLE', 450, 316, 34, '#1a1030'); save('kaleidovoid-serial', g);
    }
    return made;
}

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        page.on('pageerror', error => { throw error; });
        /* The page brings every file of both games in their order; the shooter's come when its card is up. */
        await page.addInitScript(() => { localStorage.arcadeGame = 'shooter'; localStorage.shooterMuted = localStorage.mazeMuted = 'true'; });
        await page.goto(new URL('index.html', root).href, {waitUntil: 'domcontentloaded'});
        await page.locator('.maze-card').scrollIntoViewIfNeeded();
        await page.waitForFunction(() => window.ShooterGame && window.ShooterWorlds && window.ShooterArt && window.MazeCast && window.MazeStreet && window.ArcadeLettering, null, {timeout: 60000});
        fs.mkdirSync(out, {recursive: true});
        for (const [name, url] of Object.entries(await page.evaluate(paint))) fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
        console.log(`Saved to ${out}`);
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

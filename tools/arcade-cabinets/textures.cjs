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
    await document.fonts.load("40px 'Portfolio Pixel Display'");
    const FONT = "'Portfolio Pixel Display'", TAU = Math.PI * 2, made = {};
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
    const text = (g, words, x, y, size, colour, align = 'center') => { g.font = `${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = colour; g.fillText(words, x, y); };
    const line = (g, points, width, colour, join = 'round') => { g.lineWidth = width; g.strokeStyle = colour; g.lineJoin = join; g.miterLimit = 3; g.lineCap = join === 'round' ? 'round' : 'square'; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

    /* ---------- Maze ---------- */

    const {PAC, GHOSTS, BODIES, EYES, EYE_COLOURS, PALETTE} = window.PacmanArt, YELLOW = '#ffd23a', BLUE = '#2f4dff', NIGHT = '#0b1145';
    function ghost(g, i, x, y, size, look = 3, extra = false, edge = YELLOW) {
        sticker(g, GHOSTS[i][0], {W: BODIES[i].L, ...BODIES[i]}, x, y, size, edge);
        const eyes = EYES[look], left = Math.round((14 - eyes[0].length) / 2) + (look === 1 ? -1 : 1);
        pixels(g, eyes, EYE_COLOURS, x + left * size, y + 4 * size, size);
        if (extra) pixels(g, eyes.map(row => row.slice(0, 4)), EYE_COLOURS, x + (left + 3) * size, y + 0.2 * size, size); // one more than the others
    }
    /* Rounded walls the way old cabinets drew them: a bright line with a dark middle. */
    const walls = (g, paths, wide, colour, inside) => { paths.forEach(p => line(g, p, wide, colour)); paths.forEach(p => line(g, p, wide * .56, inside)); };
    const speckle = (g, amount, alpha) => { for (let i = 0; i < amount; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${alpha})`; g.fillRect(Math.random() * g.canvas.width, Math.random() * g.canvas.height, 1 + Math.random() * 2, 1 + Math.random() * 2); } };

    /* The name: MAZE is made of maze walls, with a small a before it and a small ment behind, so it says two things. It is 1560 wide and 200 high. */
    const CAPS = [
        [[[0, 184], [0, 0], [80, 98], [160, 0], [160, 184]]], [[[238, 184], [238, 60], [308, 0], [378, 60], [378, 184]], [[238, 118], [378, 118]]],
        [[[455, 0], [596, 0], [455, 184], [596, 184]]], [[[812, 0], [674, 0], [674, 184], [812, 184]], [[674, 92], [776, 92]]]].flat().map(p => p.map(([x, y]) => [x + 152, y]));
    const SMALL = [
        [[0, 64], [80, 64], [80, 184], [0, 184], [0, 124], [80, 124]],
        ...[[[0, 184], [0, 64], [120, 64], [120, 184]], [[60, 64], [60, 184]], [[262, 184], [182, 184], [182, 64], [262, 64], [262, 124], [182, 124]], [[324, 184], [324, 64], [404, 64], [404, 184]], [[492, 18], [492, 184], [540, 184]], [[460, 64], [540, 64]]].map(p => p.map(([x, y]) => [x + 1022, y]))];
    function name(g, x, y, scale, plain = false) {
        g.save(); g.translate(x, y); g.scale(scale, scale);
        const passes = plain ? [[0, 0, 40, 30, '#f2e9d2']] : [[12, 13, 74, 52, '#060a34'], [0, 0, 74, 52, '#e2432f'], [0, 0, 56, 0, YELLOW], [0, 0, 0, 34, '#fff6cf']];
        for (const [dx, dy, big, small, colour] of passes) for (const [paths, wide] of [[CAPS, big], [SMALL, small]]) if (wide) paths.forEach(p => line(g, p.map(([a, b]) => [a + dx, b + dy]), wide, colour, 'miter'));
        if (!plain) CAPS.forEach(p => { g.setLineDash([.1, 26]); line(g, p, 10, '#7a3b00'); g.setLineDash([]); });
        g.restore();
    }
    // The side, seen with the front of the cabinet on the left. The other side is its mirror image, so there the name is painted backwards.
    for (const mirrored of [false, true]) {
        const g = make(1000, 2025), S = 100;
        g.fillStyle = NIGHT; g.fillRect(0, 0, 1000, 2025);
        const grid = list => list.map(p => p.map(([x, y]) => [x * S, y * S]));
        walls(g, grid([
            [[-1, 1.3], [2.2, 1.3], [2.2, 3]], [[4, -1], [4, 1.4], [6.2, 1.4]], [[8, -1], [8, 3], [6, 3], [6, 4.6]], [[11, 4.6], [8, 4.6]], [[-1, 4.8], [2, 4.8], [2, 6.6]], [[4, 3], [4, 6.6]],
            [[6, 6.4], [8.2, 6.4], [8.2, 8.4]], [[11, 10.2], [8.2, 10.2]], [[-1, 8.4], [1.8, 8.4]], [[4, 8.4], [6.2, 8.4], [6.2, 10.4]], [[-1, 12], [1.8, 12], [1.8, 10.2]], [[3.8, 10.4], [3.8, 13.8], [6, 13.8]],
            [[8, 12], [8, 15.6], [11, 15.6]], [[-1, 15.6], [1.8, 15.6], [1.8, 13.8]], [[3.8, 15.8], [6, 15.8], [6, 21]], [[1.8, 17.6], [1.8, 21]], [[3.9, 17.8], [3.9, 21]], [[8, 17.6], [8, 21]]
        ]), 46, BLUE, '#101a6e');
        // Three warm stripes sweep up from the kick plate.
        const sweep = (offset, colour) => { g.strokeStyle = colour; g.lineWidth = 74; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-60, 1900 - offset); g.bezierCurveTo(620, 1880 - offset, 420, 900 - offset, 1080, 720 - offset); g.stroke(); };
        sweep(-112, '#070a2c'); sweep(-90, '#e2432f'); sweep(0, '#ff8a1f'); sweep(90, YELLOW);
        for (const [x, y] of [[40, 1395], [140, 1395], [240, 1395]]) { g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(x, y - 260, 21, 0, TAU); g.fill(); }
        const runner = PAC[2].map(row => [...row].reverse().join(''));
        sticker(g, runner, PALETTE, 250, 880, 39, '#fff6cf');
        ghost(g, 0, 560, 330, 25, 1); ghost(g, 2, 130, 240, 22, 1, true); ghost(g, 1, 560, 1330, 24, 1); ghost(g, 3, 180, 1560, 21, 1);
        g.save(); g.translate(500, 735); if (mirrored) g.scale(-1, 1); g.rotate(-.10); name(g, -446, -52, .572); g.restore();
        speckle(g, 9000, .05); save(mirrored ? 'maze-side-left' : 'maze-side', g);
    }
    {   // The name, built like the walls of a maze, with the light of a tube that has slipped.
        const g = make(1720, 400), w = 1720, h = 400;
        const back = g.createLinearGradient(0, 0, 0, h); back.addColorStop(0, '#1426a8'); back.addColorStop(.5, '#2b45ff'); back.addColorStop(1, '#101c86');
        g.fillStyle = back; g.fillRect(0, 0, w, h);
        g.save(); g.translate(w * .56, h * .5); g.rotate(-.035); const tube = g.createLinearGradient(0, -170, 0, 170); // the lamp behind it, not quite level
        tube.addColorStop(0, 'rgba(150,175,255,0)'); tube.addColorStop(.5, 'rgba(165,190,255,.62)'); tube.addColorStop(1, 'rgba(150,175,255,0)'); g.fillStyle = tube; g.fillRect(-w, -170, w * 2, 340); g.restore();
        for (const [x, y] of [[40, 60], [40, 340], [1680, 60], [1680, 340]]) { g.fillStyle = '#ffb7a0'; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fill(); }
        line(g, [[90, 28], [1630, 28]], 9, '#7f96ff'); line(g, [[90, 372], [1630, 372]], 9, '#7f96ff');
        name(g, 112, 138, .96);
        ghost(g, 0, 104, 48, 7, 3, false, '#fff6cf');
        sticker(g, PAC[1], PALETTE, 1130, 58, 7, '#fff6cf'); for (const x of [1262, 1310, 1358]) { g.fillStyle = '#ffe9a0'; g.fillRect(x, 94, 13, 13); }
        ghost(g, 1, 1408, 48, 7, 1, false, '#fff6cf');
        save('maze-marquee', g);
    }
    {   // Around the glass.
        const g = make(1640, 1080); g.fillStyle = '#070a26'; g.fillRect(0, 0, 1640, 1080);
        for (const r of [20, 38]) { g.lineWidth = 7; g.strokeStyle = BLUE; g.beginPath(); g.roundRect(r, r, 1640 - 2 * r, 1080 - 2 * r, 40 - r / 2); g.stroke(); }
        save('maze-bezel', g);
    }
    {   // Where the hands go. The top edge is next to the glass.
        const g = make(1640, 900); g.fillStyle = '#0a0e34'; g.fillRect(0, 0, 1640, 900);
        for (const [i, colour] of ['#e2432f', '#ff8a1f', YELLOW].entries()) { g.strokeStyle = colour; g.lineWidth = 40; g.beginPath(); g.moveTo(-20, 600 + i * 46); g.bezierCurveTo(500, 600 + i * 46, 480, 820 + i * 30, 1660, 720 + i * 46); g.stroke(); }
        g.lineWidth = 10; g.strokeStyle = BLUE; g.beginPath(); g.roundRect(28, 28, 1584, 844, 40); g.stroke();
        g.fillStyle = '#0a0e34'; g.beginPath(); g.arc(820, 450, 245, 0, TAU); g.fill(); g.lineWidth = 12; g.strokeStyle = YELLOW; g.stroke();
        for (let i = 0; i < 4; i++) { g.save(); g.translate(820, 450); g.rotate(i * Math.PI / 2); g.fillStyle = YELLOW; g.beginPath(); g.moveTo(0, -222); g.lineTo(44, -168); g.lineTo(-44, -168); g.fill(); g.restore(); }
        text(g, 'EAT EVERY DOT', 330, 110, 32, YELLOW); text(g, 'MIND THE GHOSTS', 1290, 110, 32, YELLOW); text(g, 'START', 300, 500, 44, '#fff');
        save('maze-deck', g);
    }
    {   // Below the hands: one big wave of the same stripes, a little of the maze.
        const g = make(1300, 1700); g.fillStyle = NIGHT; g.fillRect(0, 0, 1300, 1700);
        walls(g, [[[-50, 200], [260, 200], [260, 520]], [[1350, 200], [1040, 200], [1040, 520]], [[-50, 760], [150, 760], [150, 1250]], [[1350, 760], [1150, 760], [1150, 1250]]], 52, BLUE, '#101a6e');
        for (const [i, colour] of ['#e2432f', '#ff8a1f', YELLOW].entries()) { g.fillStyle = colour; g.fillRect(0, 1400 + i * 84, 1300, 70); }
        speckle(g, 7000, .05); save('maze-front', g);
    }
    {   // The plate over the coin slots. Somebody has scratched one more letter into it.
        const g = make(1200, 260), scratch = (points, wide) => { line(g, points.map(([x, y]) => [x + 3, y + 3]), wide, 'rgba(0,0,0,.5)'); line(g, points, wide, 'rgba(226,214,190,.75)'); };
        g.fillStyle = '#0d1450'; g.fillRect(0, 0, 1200, 260); g.lineWidth = 8; g.strokeStyle = YELLOW; g.strokeRect(14, 14, 1172, 232);
        name(g, 80, 72, .667, true);
        scratch([[938, 236], [952, 208], [966, 236]], 4); scratch([[966, 24], [944, 22], [936, 40], [948, 52], [964, 44], [967, 26], [968, 54]], 4);
        save('maze-plate', g);
    }
    { const g = make(512, 256); g.fillStyle = '#ff5a22'; g.fillRect(0, 0, 512, 256); text(g, '1 COIN', 256, 134, 74, '#fff4d8'); save('maze-coin', g); }

    /* ---------- Kaleidovoid ---------- */

    const {WORLDS, W, H} = window.ShooterWorlds, {SPRITES} = window.ShooterArt, SHIP = SPRITES.ship;
    const sight = {W, H, scroll: 40, beat: 3, calm: true, final: false, stageKind: '', bossPhase: 0, ship: 90, dark: false, eyes: null, flowX: 0, flowY: 0, leanX: 0, held: false, flow: 0};
    /* The games keep their skies dark so that shots stand out; ink on a cabinet may be as loud as it likes. */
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
    function eye(g, x, y, r, hues) {
        g.save(); g.translate(x, y);
        const lid = () => { g.beginPath(); g.moveTo(-r * 1.75, 0); g.quadraticCurveTo(0, -r * 1.75, r * 1.75, 0); g.quadraticCurveTo(0, r * 1.75, -r * 1.75, 0); g.closePath(); };
        lid(); g.fillStyle = '#f4eeff'; g.fill(); g.save(); lid(); g.clip();
        for (let k = 6; k; k--) { g.fillStyle = hues[k % hues.length]; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = r * (.3 + k * .105) * (1 + .09 * Math.cos(a * 12 + k)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }
        g.fillStyle = '#05020c'; g.beginPath(); g.arc(0, 0, r * .36, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-r * .2, -r * .24, r * .12, 0, TAU); g.fill(); g.restore();
        lid(); g.lineWidth = r * .16; g.strokeStyle = '#0b0420'; g.stroke(); g.lineWidth = r * .05; g.strokeStyle = hues[0]; g.stroke(); g.restore();
    }
    const HUES = ['#5ff2ff', '#ff5fa2', '#6c1aff', '#ffb03a', '#1fb7a0'];
    const shipAt = (g, x, y, size, angle = 0) => { g.save(); g.translate(x, y); g.rotate(angle); sticker(g, SHIP.frames[0], SHIP.palette, -8 * size, -8 * size, size, '#0b0420', 'rgba(5,2,12,.5)'); g.restore(); };
    {
        const g = make(1000, 2300); g.fillStyle = '#12062e'; g.fillRect(0, 0, 1000, 2300);
        kaleidoscope(g, sky(3, 6, 3.4), 520, 930, 1500, 12, .26); kaleidoscope(g, sky(4, 9, 3.3), 520, 930, 640, 12, 0); kaleidoscope(g, sky(0, 5, 3.6), 520, 930, 360, 12, .26, 1.4);
        for (const [r, colour, wide] of [[640, '#0b0420', 26], [640, HUES[1], 8], [360, '#0b0420', 22], [360, HUES[0], 7]]) {
            g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, q = r * (1 + .05 * Math.cos(a * 12)); g.lineTo(520 + Math.cos(a) * q, 930 + Math.sin(a) * q); } g.closePath(); g.stroke();
        }
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; shipAt(g, 520 + Math.cos(a) * 500, 930 + Math.sin(a) * 500, i ? 8 : 9, a + Math.PI / 2); }
        eye(g, 520, 930, 190, HUES); save('kaleidovoid-side', g);
    }
    {   // The O looks back.
        const g = make(1800, 440); g.fillStyle = '#0b0420'; g.fillRect(0, 0, 1800, 440);
        kaleidoscope(g, sky(4, 9, 3.1), 900, 220, 1000, 16, 0, .8);
        const shade = g.createLinearGradient(0, 0, 0, 440); shade.addColorStop(0, 'rgba(20,4,60,.1)'); shade.addColorStop(.5, 'rgba(9,2,30,.78)'); shade.addColorStop(1, 'rgba(60,4,60,.1)'); g.fillStyle = shade; g.fillRect(0, 0, 1800, 440);
        g.font = `150px ${FONT}`; const word = 'KALEIDOVOID', wide = g.measureText(word).width, size = 150 * 1500 / wide, each = 1500 / word.length;
        [...word].forEach((letter, i) => {
            const x = 150 + each * (i + .5); if (i === 6) return;
            const y = 226 + Math.sin(i * .9) * 9;
            for (const [dx, dy, colour] of [[0, 14, '#05020c'], [-9, 0, HUES[1]], [9, 0, HUES[0]], [0, 0, '#ffffff']]) text(g, letter, x + dx, y + dy, size, colour);
        });
        eye(g, 150 + each * 6.5, 218, 44, HUES);
        shipAt(g, 78, 214, 6.6, .5); shipAt(g, 1722, 214, 6.6, -.5); save('kaleidovoid-marquee', g);
    }
    {   // The glass eye on top: only what shows between the lids.
        const g = make(512, 512); g.fillStyle = '#efe6ff'; g.fillRect(0, 0, 512, 512);
        for (let k = 0; k < 60; k++) { const a = k / 60 * TAU + Math.sin(k * 7) * .1; line(g, [[256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256], [256 + Math.cos(a + .06) * 205, 256 + Math.sin(a + .06) * 205]], 2.5, '#d78ad0'); }
        for (let k = 7; k; k--) { g.fillStyle = HUES[k % HUES.length]; g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU, q = (64 + k * 15) * (1 + .07 * Math.cos(a * 12 + k)); g.lineTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q); } g.fill(); }
        g.fillStyle = '#05020c'; g.beginPath(); g.arc(256, 256, 62, 0, TAU); g.fill(); save('kaleidovoid-eye', g);
    }
    { const g = make(512, 1536); for (let i = 0; i < 4; i++) kaleidoscope(g, sky([4, 0, 3, 2][i], 7 + i, 3.6), 256, 192 + i * 384, 300, 6, i * .5, 1.2); save('kaleidovoid-mirror', g); }
    {
        const g = make(1400, 900); g.fillStyle = '#0b0420'; g.fillRect(0, 0, 1400, 900); kaleidoscope(g, sky(5, 4, 3), 700, 450, 1000, 16, .1); g.fillStyle = 'rgba(8,2,26,.5)'; g.fillRect(0, 0, 1400, 900);
        for (const [x, y, r, colour] of [[400, 450, 190, HUES[3]], [860, 480, 130, HUES[0]], [1130, 400, 130, HUES[1]]]) { g.fillStyle = '#0b0420'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.lineWidth = 12; g.strokeStyle = colour; g.stroke(); }
        text(g, 'FIRE', 860, 672, 50, '#fff'); text(g, 'COLOR', 1130, 592, 50, '#fff'); text(g, 'STEER', 400, 700, 50, '#fff'); save('kaleidovoid-deck', g);
    }
    { const g = make(1100, 1900); g.fillStyle = '#12062e'; g.fillRect(0, 0, 1100, 1900); kaleidoscope(g, sky(4, 3, 3), 550, 560, 1500, 12, .26); eye(g, 550, 560, 210, HUES); save('kaleidovoid-front', g); }
    return made;
}

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        page.on('pageerror', error => { throw error; });
        await page.goto(root, {waitUntil: 'domcontentloaded'});
        for (const name of ['enemies', 'art', 'dream-skies', 'worlds']) {
            if (name === 'enemies') await page.addScriptTag({url: `${root}js/shooter-dream-enemies.js`});
            await page.addScriptTag({url: `${root}js/shooter-${name}.js`});
        }
        fs.mkdirSync(out, {recursive: true});
        for (const [name, url] of Object.entries(await page.evaluate(paint))) fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(url.split(',')[1], 'base64'));
        console.log(`Saved to ${out}`);
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

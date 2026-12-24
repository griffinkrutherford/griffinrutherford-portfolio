/*
 * Pictures of the Shell before anything of it can be played: the real game runs (its ship, its shots, its orb, its order of drawing), and
 * only the boss is swapped for js/shooter-shell-look.js.
 * GAME=<folder of a checkout that has the finale and tests/shooter-draw.cjs> node tests/shell-pictures.cjs <out folder> [asleep|whole|cracked|open|loop|moods|cast|flash ...]
 */
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const GAME = process.env.GAME || path.join(os.homedir(), 'Documents/github-repos/portfolio-w-k3'), D = require(path.join(GAME, 'tests/shooter-draw.cjs')), M = require('../js/shooter-shell-mask.js'), Look = require('../js/shooter-shell-look.js');
const canvas = (w, h) => new D.Canvas(w, h), look = Look.create(canvas), [out, ...asked] = process.argv.slice(2), names = asked.length ? asked : ['asleep', 'whole', 'cracked', 'open', 'moods', 'cast', 'loop', 'flash'];
const window = D.load(), body = window.ShooterX2Void.create(canvas), L = window.ShooterLetters, lerp = M.lerp;
function paintBody(t, V = window.ShooterX2Void, b = body) { return (ctx, x, y, r) => { const q = V.idle(t, 0, false), seat = V.seat(r, .54, {x: 0, y: 0}), ship = {x: 90, y: 236}, X = x + seat.x, Y = y + seat.y; const s = {...q, x, y, r, ship, look: {x: seat.x / r, y: seat.y / r}, hide: {x: X - x, y: Y - y, w: seat.w, h: seat.w * .7}, buds: [], skin: 'crowd', change: 1, guests: []}; for (let i = 0; i < 3; i++) b.paint(ctx, t + i / 60, s); const eye = b.gaze(t, {x: X, y: Y, w: seat.w, ship, rest: 1}); ctx.drawImage(eye.canvas, eye.x, eye.y); }; }
const HP = {asleep: 1, whole: .82, cracked: .4, open: 0};
function frame(name, t, ships = {}, {scenes = look, bodyAt = paintBody, line = "PLEASE. IT ISN'T READY."} = {}) {
    const g = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty: 'drift', seed: 5, start: 'x3', practice: true}), c = canvas(180, 270), view = window.ShooterGame.createView(c), old = g.stage; let n = 0;
    while (n++ < 4000 && !(g.boss.on && g.boss.entering <= 0 && g.state === 'play')) { g.lives = 9; g.step({x: 0, y: 0, fire: false}); g.drain(); }
    g.boss.def = {...g.boss.def, still: undefined, fills: () => true, top: null, shard: null,
        draw: ctx => scenes.scene(ctx, name, t, {body: bodyAt(t)}),
        over: ctx => { if (name !== 'asleep') return; const from = ctx.getImageData(ships.x - 12, 222, 25, 26), d = from.data; for (let y = 0; y < 26; y++) for (let x = 0; x < 25; x++) { const i = (y * 25 + x) * 4, l = d[i] + d[i + 1] + d[i + 2]; if (l > 90 && y > 4) { ctx.fillStyle = l > 640 ? '#dcf4cc' : l > 430 ? '#9ccfa0' : l > 260 ? '#62a87c' : '#1c5a3c'; ctx.fillRect(ships.x - 12 + x, 164 + y, 1, 1); } } },
        bar: ctx => { ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, 180, 27); ctx.fillStyle = '#231d3a'; ctx.fillRect(0, 27, 180, 1); ctx.fillStyle = '#3c3854'; ctx.fillRect(18, 4, 144, 2); ctx.fillStyle = '#ff5c8c'; ctx.fillRect(18, 4, Math.round(144 * HP[name]), 2); L.write(ctx, 'THE SHELL', 90, 17, '#e8ecff', {size: 2, edge: '#05030a'}); if (name === 'asleep') L.write(ctx, 'SHH.', 20, 190, '#f0e4be'); if (name === 'cracked') L.write(ctx, line, 90, 36, '#f0e4be'); return true; }};
    for (const b of g.bullets) b.on = false; for (const s of g.shots) s.on = false; g.ship.x = ships.x ?? 90; g.ship.y = 236; g.ship.safe = 0;
    if (ships.shots) { const live = g.shots.filter(s => !s.on).slice(0, ships.shots.length); g.ship.reload = 0; live.forEach((s, i) => Object.assign(s, {on: true, x: ships.x, y: ships.shots[i], hue: 0, beat: false, p: s.p || {}})); }
    if (ships.bullets) ships.bullets.forEach(([x, y], i) => Object.assign(g.bullets[i], {on: true, kind: '', x, y, vx: 0, vy: 40, size: 1, t: 1}));
    for (let i = 0; i < 4; i++) view.draw(g, t); return c;
}
const POSES = {asleep: [3.4, {x: 90}], whole: [2.2, {x: 112, shots: [212, 196], bullets: [[34, 150], [52, 178], [66, 206], [150, 214], [163, 232]]}], cracked: [2.6, {x: 44, shots: [214, 194], bullets: [[110, 226], [122, 240], [150, 236]]}], open: [2, {x: 90}]};
/* The warping mask: eight seconds, four moods, held and melted. */
const ORDER = ['charming', 'bored', 'offended', 'pleading'], LOOP = 12;
function mood(t, MOODS = M.MOODS) { const at = t / LOOP * 4, i = Math.floor(at) % 4, k = M.smooth((at - Math.floor(at) - .4) / .6); return M.mix(MOODS[ORDER[i]], MOODS[ORDER[(i + 1) % 4]], k); }
const save = (name, c, scale = 1) => { let to = c; if (scale > 1) { to = canvas(c.width * scale, c.height * scale); to.ctx.drawImage(c, 0, 0, to.width, to.height); } fs.writeFileSync(path.join(out, name), D.png(to)); };
module.exports = {frame, mood, POSES, ORDER, LOOP, GAME, D, M, Look, canvas, look, window, paintBody};
if (require.main === module) {
    fs.mkdirSync(out, {recursive: true});
    for (const name of names) {
        if (POSES[name]) { const c = frame(name, ...POSES[name]); save(`${name}-1x.png`, c); save(`${name}-4x.png`, c, 4); }
        if (name === 'cracked') save('cracked-notyet-4x.png', frame(name, ...POSES[name], {line: 'PLEASE. NOT YET.'}), 4);
        if (name === 'moods') { const c = canvas(4 * 116, 140); c.ctx.fillStyle = '#0a0918'; c.ctx.fillRect(0, 0, 999, 999); ORDER.forEach((n, i) => { const b = M.board(116, 140, canvas); look.mask.paint(b, {x: 58, y: 70, size: 50, t: 2 + i, mood: M.MOODS[n]}); c.ctx.drawImage(b.edge().show(), i * 116, 0); }); save('moods-3x.png', c, 3); }
        if (name === 'cast') { const all = [look.cast.door(0), look.cast.ladder(58, 12), look.cast.moth(0), look.cast.umbrella(1), look.cast.choir(2)], c = canvas(all.reduce((n, a) => n + a.width + 8, 8), 74); c.ctx.fillStyle = '#12101f'; c.ctx.fillRect(0, 0, 999, 99); let x = 8; for (const a of all) { c.ctx.drawImage(a, x, 70 - a.height); x += a.width + 8; } save('cast-4x.png', c, 4); }
        if (name === 'loop') { const dir = path.join(out, 'frames'); fs.mkdirSync(dir, {recursive: true}); const n = LOOP * 20; for (let i = 0; i < n; i++) { const t = i / 20, c = canvas(180, 270); /* seamless: what sways goes there and back */ look.whole(c.ctx, 2.4 * (1 - Math.cos(t / LOOP * Math.PI * 2)), {mood: mood(t), alone: true}); fs.writeFileSync(path.join(dir, `${String(i).padStart(3, '0')}.png`), D.png(c)); } }
        if (name === 'flash') { const text = fs.readFileSync(path.join(GAME, 'tests/shooter-flash.browser.cjs'), 'utf8'), from = text.indexOf('function meterSource(){'); new Function('window', `(${text.slice(from, text.indexOf('\n}\n', from) + 2).replace(/window\.checkMeter=[\s\S]*$/, '}')})()`)(window);
            { const meter = window.createMeter(180, 270, 10, 15, 4, 3, 60), c = canvas(180, 270); let most = 0; for (let i = 0; i < 120; i++) { c.data.fill(i % 10 < 5 ? 255 : 0); most = Math.max(most, meter.add(c.data)[0].flashes); } if (most < 4) throw new Error('the meter does not see a flash'); console.log(`the meter works: black and white six times a second gives ${most}`); }
            for (const kind of ['asleep', 'whole', 'moods', 'cracked', 'open']) { const meter = window.createMeter(180, 270, 10, 15, 4, 3, 60), c = canvas(180, 270); let most = 0, red = 0, slow = []; for (let i = 0; i < 60 * (kind === 'moods' ? LOOP : 5); i++) { const t = i / 60, was = performance.now(); if (kind === 'moods') look.whole(c.ctx, t, {mood: mood(t)}); else look.scene(c.ctx, kind, t, {body: () => {}}); slow.push(performance.now() - was); const [a, r] = meter.add(c.data); most = Math.max(most, a.flashes); red = Math.max(red, r.flashes); } console.log(`${kind}: at most ${most} flashes a second, red ${red}; median ${slow.sort((a, b) => a - b)[slow.length >> 1].toFixed(1)} ms a picture in node`); } }
    }
}

/*
 * Two proposals beside what there is; neither replaces anything. node tests/shell-variants.cjs <out folder> [mask|void|loop|flash ...]
 * mask: the Shell with the celadon mask (kiln). void: Void's body, its faces and its eye as they are, but in cold glass and night: the
 * game's own file is read, a handful of its lines are exchanged in memory, and the file itself stays as it is.
 */
const fs = require('node:fs'), path = require('node:path'), P = require('./shell-pictures.cjs'), {D, M, Look, canvas, GAME, POSES, ORDER, LOOP} = P, [out, ...asked] = process.argv.slice(2), names = asked.length ? asked : ['mask', 'void', 'loop', 'flash'];
const save = (name, c, scale = 1) => { let to = c; if (scale > 1) { to = canvas(c.width * scale, c.height * scale); to.ctx.drawImage(c, 0, 0, to.width, to.height); } fs.writeFileSync(path.join(out, name), D.png(to)); };
const kiln = Look.create(canvas, {kiln: true});
/* The colours that skin had, as ink, night, moonlit glass and frost; the rest of the table is left alone. */
const NIGHT = [['#05070f', '#0d1428', '#1a2746', '#2e4268', '#4c668c', '#7590ae', '#a8bfd0', '#e2eef0'], ['#070a12', '#141c2c', '#28364a', '#46586a', '#6c8290', '#9ab0b6', '#c6d8d8', '#f0f8f2'], ['#030b14', '#08202e', '#0f3a4a', '#1a5a68', '#35808a', '#64a8aa', '#a0d0ca', '#e0f4ea'], ['#060918', '#101a3a', '#1c2f60', '#304c88', '#4e70ac', '#7a9aca', '#aec4e2', '#e6eefa'], ['#040d10', '#0a2424', '#143e3c', '#265e58', '#44847a', '#74aea0', '#acd4c4', '#e6f8ec']];
function nightBody() {
    let text = fs.readFileSync(path.join(GAME, 'js/shooter-x2-void.js'), 'utf8'); const swap = (a, b) => { if (text.split(a).length !== 2) throw new Error(`not found once: ${a.slice(0, 60)}`); text = text.replace(a, () => b); };
    const from = text.indexOf('const INKS = [') + 14; let at = from; for (const row of NIGHT) { const a = text.indexOf('[', at), b = text.indexOf(']', a) + 1, now = `[${row.map(c => `'${c}'`).join(', ')}]`; text = text.slice(0, a) + now + text.slice(b); at = a + now.length; }
    /* Between the faces: no rings, but the sky, with a star here and there. */
    swap('return .16 + .3 * p.round + .07 * sin(sqrt(di * di + dj * dj) * .9);', '{ p.ink = 5; const s = hash(p.cell, 71); return s > .985 ? 1 : .3 + .5 * p.round; }');
    /* The faces are cut from glass: flat pieces, mirrored six times round, each a little lighter or darker, and light in the cut edges. The faces come first. */
    swap('return lit(light, p) * (1 - sunk * .5) - p.below * .1;', `{ const r = sqrt(p.u * p.u + p.v * p.v), w = TAU / 6; let a = Math.atan2(p.v, p.u) + is.go * .06 + 9 * TAU; a = abs(a % w - w / 2); const x = r * cos(a), y = r * sin(a), i = x * 1.7 + y * 1.1, j = y * 2.1 - x * .7 + .4, I = floor(i), J = floor(j), up = i - I + j - J > 1, seam = min(i - I, j - J, abs(i - I + j - J - 1) * .7), h = hash(I + (up ? 40 : 0), J); return lit(light, p) * (1 - sunk * .5) * (.68 + .42 * h) - p.below * .1 + (light > .1 && seam < .025 ? .16 : 0); }`);
    /* One rim round the eye, and that nearly round. */
    swap('const TALL = .74, EDGE = 4;', 'const TALL = .86, EDGE = 4;'); swap('abs(dy) < (open * w + k) * g ** .8; };', 'abs(dy) < (open * w + k) * g ** .52; };'); swap('h = open * (1 - eu * eu) ** .8, rim', 'h = open * (1 - eu * eu) ** .52, rim');
    swap("lensOut[at] = inside(1) ? 0xff08040c : inside(2.6) ? inks[clamp(floor((5.6 - dy / w) * dim + dot), 0, 7)] : inside(3.6) ? 0xff08040c : 0; continue;", 'lensOut[at] = inside(2.2) ? 0xff140a06 : 0; continue;');
    const root = {}; new Function('self', 'module', text)(root, undefined); const V = root.ShooterX2Void, body = V.create(canvas); return {V, body};
}
const night = names.some(n => n === 'void' || n === 'flash') && nightBody(), nightAt = t => P.paintBody(t, night.V, night.body);
fs.mkdirSync(out, {recursive: true});
for (const name of names) {
    if (name === 'mask') { for (const n of ['asleep', 'whole', 'cracked', 'open']) { const c = P.frame(n, ...POSES[n], {scenes: kiln}); save(`b-mask-${n}-4x.png`, c, 4); save(`b-mask-${n}-1x.png`, c); } const c = canvas(4 * 116, 140); c.ctx.fillStyle = '#0a0918'; c.ctx.fillRect(0, 0, 999, 999); ORDER.forEach((n, i) => { const b = M.board(116, 140, canvas); kiln.mask.paint(b, {x: 58, y: 70, size: 50, t: 2 + i, mood: M.KILN[n]}); c.ctx.drawImage(b.edge().show(), i * 116, 0); }); save('b-moods-3x.png', c, 3); }
    if (name === 'void') { const c = P.frame('open', ...POSES.open, {bodyAt: nightAt}); save('b-void-open-4x.png', c, 4); save('b-void-open-1x.png', c); for (const [tag, at] of [['a', P.paintBody], ['b', nightAt]]) { const s = canvas(3 * 124, 124); s.ctx.fillStyle = '#0a0918'; s.ctx.fillRect(0, 0, 999, 999); [2, 7, 13].forEach((t, i) => { const c = canvas(180, 270); at(t)(c.ctx, 90, 112, 48); s.ctx.drawImage(c, 28, 50, 124, 124, i * 124, 0, 124, 124); }); save(`${tag}-void-body-3x.png`, s, 3); } }
    if (name === 'loop') { const dir = path.join(out, 'frames'); fs.mkdirSync(dir, {recursive: true}); for (let i = 0; i < LOOP * 20; i++) { const t = i / 20, c = canvas(180, 270); kiln.whole(c.ctx, 2.4 * (1 - Math.cos(t / LOOP * Math.PI * 2)), {mood: P.mood(t, M.KILN), alone: true}); fs.writeFileSync(path.join(dir, `${String(i).padStart(3, '0')}.png`), D.png(c)); } }
    if (name === 'flash') { const text = fs.readFileSync(path.join(GAME, 'tests/shooter-flash.browser.cjs'), 'utf8'), from = text.indexOf('function meterSource(){'), w = P.window; new Function('window', `(${text.slice(from, text.indexOf('\n}\n', from) + 2).replace(/window\.checkMeter=[\s\S]*$/, '}')})()`)(w);
        for (const kind of ['kiln, all moods', 'open, body now', 'open, night body']) { const meter = w.createMeter(180, 270, 10, 15, 4, 3, 60), c = canvas(180, 270), n = 60 * (kind[0] === 'k' ? LOOP : 5); let most = 0, red = 0; for (let i = 0; i < n; i++) { const t = i / 60; if (kind[0] === 'k') kiln.whole(c.ctx, t, {mood: P.mood(t, M.KILN)}); else P.look.scene(c.ctx, 'open', t, {body: (kind === 'open, body now' ? P.paintBody : nightAt)(t)}); const [a, r] = meter.add(c.data); most = Math.max(most, a.flashes); red = Math.max(red, r.flashes); } console.log(`${kind}: at most ${most} flashes a second, red ${red}, over ${n / 60} s`); } }
}

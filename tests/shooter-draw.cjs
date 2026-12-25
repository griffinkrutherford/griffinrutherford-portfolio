/*
 * Pictures of the game without a browser: the game's own drawing (js/shooter.js) on a small canvas that only knows whole pixels.
 * node tests/shooter-draw.cjs film '^k4a' measures flashing in the stages whose ids match.
 * Usage: node tests/shooter-draw.cjs out.png stage:moment ... (1-1/2 is the third section of 1-1; a moment is a number of seconds or a condition on g; SCALE=2, LEVEL=fever, SEED=5, CALM=1)
 */
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const inks = new Map();
function ink(s) { let c = inks.get(s); if (c) return c; const m = /^rgba?\(([^)]+)\)/.exec(s); if (m) { const v = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); c = [v[0], v[1], v[2], v[3] ?? 1]; } else if (/^#[0-9a-f]{6}$/i.test(s)) c = [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)).concat(1); else if (/^#[0-9a-f]{3}$/i.test(s)) c = [1, 2, 3].map(i => parseInt(s[i] + s[i], 16)).concat(1); else c = [255, 0, 255, 1]; inks.set(s, c); return c; }
/* Knows any turn of a picture and the ways of laying one picture on another that the game uses; everything is cut to whole pixels. */
class Ctx {
    constructor(canvas) { this.canvas = canvas; this.fillStyle = '#000000'; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.m = [1, 0, 0, 1, 0, 0]; this.stack = []; this.met = null; }
    save() { this.stack.push([this.m.slice(), this.globalAlpha, this.fillStyle, this.globalCompositeOperation]); } restore() { const s = this.stack.pop(); if (s) [this.m, this.globalAlpha, this.fillStyle, this.globalCompositeOperation] = s; }
    setTransform(...m) { this.m = m.length > 1 ? m : [1, 0, 0, 1, 0, 0]; }
    transform(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
    translate(x, y) { this.transform(1, 0, 0, 1, x, y); } scale(x, y) { this.transform(x, 0, 0, y, 0, 0); } rotate(a) { const near = v => Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v, c = near(Math.cos(a)), s = near(Math.sin(a)); this.transform(c, s, -s, c, 0, 0); }
    dot(x, y, r, g, b, a) {
        const {width: w, height: h, data: d} = this.canvas; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4, way = this.globalCompositeOperation;
        if (way === 'source-over') { if (a <= 0) return; const u = d[i + 3] / 255 * (1 - a), n = a + u; d[i] = (r * a + d[i] * u) / n; d[i + 1] = (g * a + d[i + 1] * u) / n; d[i + 2] = (b * a + d[i + 2] * u) / n; d[i + 3] = n * 255; return; }
        if (way === 'source-atop') { d[i] += (r - d[i]) * a; d[i + 1] += (g - d[i + 1]) * a; d[i + 2] += (b - d[i + 2]) * a; return; }
        if (way === 'destination-out') { d[i + 3] *= 1 - a; return; }
        if (way !== 'source-in' && way !== 'copy') throw new Error(`shooter-draw does not know ${way}`);
        this.met[y * w + x] = 1; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = way === 'copy' ? a * 255 : d[i + 3] * a;
    }
    /* These two also empty every pixel they do not cover. */
    laid(draw) { const way = this.globalCompositeOperation; if (way !== 'source-in' && way !== 'copy') { draw(); return; } this.met = new Uint8Array(this.canvas.width * this.canvas.height); draw(); for (let i = 0; i < this.met.length; i++) if (!this.met[i]) this.canvas.data[i * 4 + 3] = 0; }
    /* Goes through the pixels of a turned rectangle and says where each lies in it. */
    turned(x, y, w, h, each) { const [a, b, c, d, e, f] = this.m, k = a * d - b * c, X = [], Y = []; for (const [u, v] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { X.push(a * u + c * v + e); Y.push(b * u + d * v + f); }
        for (let j = Math.max(0, Math.floor(Math.min(...Y))); j < Math.min(this.canvas.height, Math.ceil(Math.max(...Y))); j++) for (let i = Math.max(0, Math.floor(Math.min(...X))); i < Math.min(this.canvas.width, Math.ceil(Math.max(...X))); i++) { const p = i + .5 - e, q = j + .5 - f, u = (d * p - c * q) / k, v = (a * q - b * p) / k; if (u >= x && v >= y && u < x + w && v < y + h) each(i, j, u, v); } }
    area(x, y, w, h) { const m = this.m, a = x * m[0] + m[4], b = (x + w) * m[0] + m[4], c = y * m[3] + m[5], e = (y + h) * m[3] + m[5]; return [Math.min(a, b), Math.min(c, e), Math.abs(b - a), Math.abs(e - c)].map(Math.round); }
    createPattern(tile) { return {tile}; }
    fillRect(x, y, w, h) { this.laid(() => this.fill(x, y, w, h)); }
    fill(x, y, w, h) { const {tile} = this.fillStyle; if (tile) { const [X, Y, ww, hh] = this.area(x, y, w, h), d = tile.data; for (let j = Y; j < Y + hh; j++) for (let i = X; i < X + ww; i++) { const k = ((j % tile.height + tile.height) % tile.height * tile.width + (i % tile.width + tile.width) % tile.width) * 4; this.dot(i, j, d[k], d[k + 1], d[k + 2], d[k + 3] / 255 * this.globalAlpha); } return; }
        const [r, g, b, a] = ink(this.fillStyle); if (this.m[1] || this.m[2]) { this.turned(x, y, w, h, (i, j) => this.dot(i, j, r, g, b, a * this.globalAlpha)); return; } const [X, Y, ww, hh] = this.area(x, y, w, h); for (let j = Math.max(0, Y); j < Math.min(this.canvas.height, Y + hh); j++) for (let i = Math.max(0, X); i < Math.min(this.canvas.width, X + ww); i++) this.dot(i, j, r, g, b, a * this.globalAlpha); }
    clearRect(x, y, w, h) { const {width, data} = this.canvas; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) data[(j * width + i) * 4 + 3] = 0; }
    drawImage(from, ...n) { this.laid(() => this.picture(from, ...n)); }
    picture(from, ...n) { let [sx, sy, sw, sh, dx, dy, dw, dh] = n.length > 4 ? n : [0, 0, from.width, from.height, n[0], n[1], n[2] ?? from.width, n[3] ?? from.height]; if (this.m[1] || this.m[2]) { const d = from.data; this.turned(dx, dy, dw, dh, (i, j, p, q) => { const u = Math.floor(sx + (p - dx) * sw / dw), v = Math.floor(sy + (q - dy) * sh / dh); if (u < 0 || v < 0 || u >= from.width || v >= from.height) return; const k = (v * from.width + u) * 4; this.dot(i, j, d[k], d[k + 1], d[k + 2], d[k + 3] / 255 * this.globalAlpha); }); return; } const flipX = this.m[0] < 0, flipY = this.m[3] < 0, [X, Y, ww, hh] = this.area(dx, dy, dw, dh), d = from.data;
        for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) { const u = Math.floor(sx + ((flipX ? ww - 1 - i : i) + .5) * sw / ww), v = Math.floor(sy + ((flipY ? hh - 1 - j : j) + .5) * sh / hh); if (u < 0 || v < 0 || u >= from.width || v >= from.height) continue; const k = (v * from.width + u) * 4; this.dot(X + i, Y + j, d[k], d[k + 1], d[k + 2], d[k + 3] / 255 * this.globalAlpha); } }
    createImageData(w, h) { return {width: w, height: h, data: new Uint8ClampedArray(w * h * 4)}; } getImageData(x, y, w, h) { const o = this.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let k = 0; k < 4; k++) o.data[(j * w + i) * 4 + k] = this.canvas.data[((y + j) * this.canvas.width + x + i) * 4 + k]; return o; }
    putImageData(o, x, y) { const c = this.canvas; for (let j = 0; j < o.height; j++) for (let i = 0; i < o.width; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= c.width || Y >= c.height) continue; for (let k = 0; k < 4; k++) c.data[(Y * c.width + X) * 4 + k] = o.data[(j * o.width + i) * 4 + k]; } }
}
class Canvas { constructor(w = 180, h = 270) { this.w = w; this.h = h; this.style = {}; this.data = new Uint8ClampedArray(w * h * 4); this.ctx = new Ctx(this); } get width() { return this.w; } set width(v) { this.w = v; this.data = new Uint8ClampedArray(this.w * this.h * 4); } get height() { return this.h; } set height(v) { this.h = v; this.data = new Uint8ClampedArray(this.w * this.h * 4); } getContext() { return this.ctx; } }
function png(c) { const table = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }), crc = b => { let x = ~0; for (const v of b) x = table[(x ^ v) & 255] ^ x >>> 8; return ~x >>> 0; }, chunk = (t, d) => { const o = Buffer.alloc(d.length + 12); o.writeUInt32BE(d.length); o.write(t, 4); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, d.length + 8)), d.length + 8); return o; }, raw = Buffer.alloc((c.width * 4 + 1) * c.height); for (let y = 0; y < c.height; y++) Buffer.from(c.data.buffer, y * c.width * 4, c.width * 4).copy(raw, y * (c.width * 4 + 1) + 1); const head = Buffer.alloc(13); head.writeUInt32BE(c.width); head.writeUInt32BE(c.height, 4); head[8] = 8; head[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
/* The game's files in the order of js/arcade.js, then the pack, in a window with nothing in it. */
function load(calm = false) {
    const js = path.join(__dirname, '../js'), list = eval(/const shooter = (\[[^\]]+\])/.exec(fs.readFileSync(path.join(js, 'arcade.js'), 'utf8'))[1]);
    const nothing = () => {}, window = {document: {createElement: () => new Canvas(), addEventListener: nothing, querySelector: () => null, getElementById: () => null, documentElement: {}, body: {}}, matchMedia: () => ({matches: calm, addEventListener: nothing}), addEventListener: nothing, performance, console, Math, setTimeout, clearTimeout, requestAnimationFrame: nothing, cancelAnimationFrame: nothing, localStorage: {getItem: () => null, setItem: nothing}, navigator: {}, ImageData: class { constructor(a, b, c) { if (a.length) Object.assign(this, {data: a, width: b, height: c ?? a.length / 4 / b}); else Object.assign(this, {width: a, height: b, data: new Uint8ClampedArray(a * b * 4)}); } }, ArcadeCodes: {create: () => ({isOpen: () => true}), moveSaved: nothing}, ArcadeScores: {create: () => ({best: () => 0})}, ArcadeWarning: {motion: () => ({matches: calm, addEventListener: nothing}), before: nothing, button: nothing}, Arcade: {tube: {glow: nothing}}}; // the glow of the tube is laid over the canvas by css, so it is not in these pictures
    window.window = window.self = window; const names = Object.keys(window).filter(n => n !== 'Math' && n !== 'console'), run = file => new Function(...names, fs.readFileSync(path.join(js, file), 'utf8')).call(window, ...names.map(n => window[n]));
    window.document.currentScript = {src: 'shooter-packs.js'}; run('luna-sprites.js'); run('pacman-art.js'); run('arcade-glow.js'); run('arcade-menu.js'); for (const name of list) run(`shooter-${name}.js`);
    const packs = window.ShooterPacks; // the files that come later are read at once here
    if (packs) { for (const parts of Object.values(packs.FILES)) for (const part of parts) run(`shooter-${part}.js`); window.ShooterBosses.join(window.ShooterX2Bosses); packs.ready = () => true; }
    run('shooter.js'); window.ShooterGame.data = {...window.ShooterStages, ...window.ShooterWorlds, ...window.ShooterBosses}; return window;
}
function pose(window, id, at, {seed = 5, difficulty = 'fever'} = {}) {
    const [start, part = 0] = id.split('/'), g = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty, seed, start, part: +part, practice: true}), pilot = window.ShooterPilot.create(), canvas = new Canvas(), view = window.ShooterGame.createView(canvas), until = Number.isFinite(+at) ? () => g.stageTime >= +at : new Function('g', `return ${at}`); let time = 0;
    while (time < 200 && g.state !== 'done' && !(g.state === 'play' && until(g))) { g.lives = 9; g.step(pilot.fly(g)); g.step(pilot.fly(g)); time += 1 / 60; for (let i = 0; i < g.eventCount; i++) view.show(g.events[i], g); g.drain(); view.step(1 / 60, g); }
    for (let i = 0; i < 120; i++) view.draw(g, time); return {canvas, g};
}
/* Brings the meter of tests/shooter-flash.browser.cjs into the window. */
function meters(window) {
    if (!window.createMeter) { const text = fs.readFileSync(path.join(__dirname, 'shooter-flash.browser.cjs'), 'utf8'), from = text.indexOf('function meterSource(){'); new Function('window', `(${text.slice(from, text.indexOf('\n}\n', from) + 2).replace(/window\.checkMeter=[\s\S]*$/, '}')})()`)(window); }
    return window.createMeter;
}
/* The meter of tests/shooter-flash.browser.cjs over one whole stage, 60 pictures a second; as there, a ship is lost on the way and the banner is painted. */
function film(window, id, {seed = 9, difficulty = 'fever'} = {}) {
    meters(window);
    const g = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty, seed, start: id, practice: true}), pilot = window.ShooterPilot.create(), canvas = new Canvas(), view = window.ShooterGame.createView(canvas), meter = window.createMeter(180, 270, 10, 15, 4, 3, 60), most = {id, flashes: 0, area: 0, red: 0, at: 0}; let time = 0, hit = false;
    while (time < 900 && g.state !== 'done') {
        g.lives = Math.max(g.lives, 4); if (!hit && g.state === 'play' && g.stageTime > 8 && !g.boss.dying && g.ship.dead <= 0) { hit = true; g.ship.ships = 1; g.ship.halo = false; g.ship.safe = 0; Object.assign(g.bullets[0], {on: true, kind: '', safe: false, x: g.ship.x, y: g.ship.y, vx: 0, vy: 1, size: 2, t: 0, near: false}); }
        g.step(pilot.fly(g)); g.step(pilot.fly(g)); time += 1 / 60; for (let i = 0; i < g.eventCount; i++) view.show(g.events[i], g); g.drain(); view.step(1 / 60, g); view.draw(g, time);
        if (g.state === 'ready' || g.state === 'clear') { canvas.ctx.fillStyle = 'rgba(7,4,15,.86)'; canvas.ctx.fillRect(0, 108, 180, g.state === 'ready' ? 70 : 32); }
        const [a, red] = meter.add(canvas.data); if (a.flashes > most.flashes) { most.flashes = a.flashes; most.area = a.area; most.at = g.stageTime; most.when = g.boss.on ? g.boss.dying ? `dying ${g.boss.dying.toFixed(1)}` : `${g.boss.attack.id} ${g.boss.attack.state}` : ''; } most.red = Math.max(most.red, red.flashes);
    }
    return {...most, state: g.state, time};
}
module.exports = {load, pose, film, meters, png, Canvas};
if (require.main === module) {
    if (process.argv[2] === 'film') { const window = load(!!process.env.CALM); let bad = 0; for (const s of [...window.ShooterGame.data.STAGES, ...window.ShooterGame.data.ASIDE]) if (new RegExp(process.argv[3] || '.').test(s.id)) { const r = film(window, s.id); if (r.flashes > 3 || r.red > 3 || r.state !== 'done') bad++; console.log(`${r.id}: ${r.flashes} flashes a second (${Math.round(r.area * 100)}% at ${r.at.toFixed(1)} s ${r.when || ''}), red ${r.red}, ${r.state} after ${Math.round(r.time)} s`); } process.exit(bad ? 1 : 0); }
    const [out, ...shots] = process.argv.slice(2), scale = +process.env.SCALE || 2, window = load(!!process.env.CALM), across = Math.min(4, shots.length), sheet = new Canvas(across * (180 * scale + 8) - 8, Math.ceil(shots.length / across) * (270 * scale + 8) - 8);
    shots.forEach((shot, n) => { const cut = shot.indexOf(':'), {canvas, g} = pose(window, shot.slice(0, cut), shot.slice(cut + 1), {seed: +process.env.SEED || 5, difficulty: process.env.LEVEL || 'fever'}); sheet.ctx.drawImage(canvas, n % across * (180 * scale + 8), Math.floor(n / across) * (270 * scale + 8), 180 * scale, 270 * scale); console.log(shot, g.stageTime.toFixed(1), g.state); });
    fs.writeFileSync(out, png(sheet));
}

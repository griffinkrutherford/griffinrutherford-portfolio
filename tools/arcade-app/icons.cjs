/*
 * Draws the icons of the two arcade apps from the art of the games, every dot a square of whole pixels:
 *   node tools/arcade-app/icons.cjs     writes kaleidovoid/icons/ and amazement/icons/
 */
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const ROOT = path.join(__dirname, '..', '..'), lettering = require(path.join(ROOT, 'js/arcade-lettering.js')), cast = require(path.join(ROOT, 'js/maze-cast.js'));
const rgb = hex => { const h = hex.length === 4 ? [...hex.slice(1)].map(v => v + v).join('') : hex.slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };

function png(size, at) {
    const raw = Buffer.alloc((size * 3 + 1) * size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) raw.set(at(x, y), y * (size * 3 + 1) + 1 + x * 3);
    const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(zlib.crc32(body), body.length + 4); return out; };
    const head = Buffer.alloc(13); head.writeUInt32BE(size); head.writeUInt32BE(size, 4); head.set([8, 2, 0, 0, 0], 8);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, {level: 9})), chunk('IEND', Buffer.alloc(0))]);
}
/* A part of a drawing as {w, h, at(x, y): colour or ''}. */
function cut(draw, x0, y0, w, h) {
    const dots = Array.from({length: h}, () => Array(w).fill(''));
    draw((x, y, wide, high, colour) => { for (let j = y; j < y + high; j++) for (let i = x; i < x + wide; i++) if (dots[j - y0]?.[i - x0] !== undefined) dots[j - y0][i - x0] = colour; });
    return {w, h, at: (x, y) => dots[y]?.[x] || ''};
}
const NIGHT = '#0b0420', GLASS = ['#5ff2ff', '#ff5fa2', '#ffd93d', '#9a5cff', '#1fd0a8', '#ff8a4d'];
const first = cut((...all) => lettering.draw(...all), 21, 9, 19, 29), rows = cast.CLASP.idle[0];
const purse = {w: rows[0].length, h: rows.length, at: (x, y) => cast.LEATHER[rows[y]?.[x]] || ''};
/* The sky: facets of the kaleidoscope, dark, around the middle. The street: lamplight on bricks. Both on the dots of the picture. */
const sky = (x, y) => { const r = Math.hypot(x + .5, y + .5), turn = Math.abs(((Math.atan2(x + .5, -y - .5) / (Math.PI / 6) % 2) + 3) % 2 - 1), edge = r / 15 - turn * .4, ring = Math.floor(edge * 3); return Math.abs(edge * 3 - Math.round(edge * 3)) < .09 ? NIGHT : ['#24106a', '#3a1a9a', '#1a0b4a', '#4a1470', '#160a3c'][((ring % 5) + 5) % 5]; };
const wall = (x, y) => { const row = Math.floor(y / 4), seam = ((y % 4) + 4) % 4 === 3 || (((x + (row & 1 ? 4 : 0)) % 8) + 8) % 8 === 7; return seam ? '#241026' : (row * 7 + Math.floor((x + (row & 1 ? 4 : 0)) / 8) * 3) % 5 === 0 ? '#5c2c48' : '#4a2340'; };

const ICONS = {kaleidovoid: {art: first, ground: sky, dots: {'icon-192': 5, 'icon-512': 14, 'maskable-192': 4, 'maskable-512': 11, 'apple-180': 5}}, amazement: {art: purse, ground: wall, dots: {'icon-192': 10, 'icon-512': 28, 'maskable-192': 8, 'maskable-512': 22, 'apple-180': 9}}};
for (const [app, {art, ground, dots}] of Object.entries(ICONS)) {
    fs.mkdirSync(path.join(ROOT, app, 'icons'), {recursive: true});
    for (const [name, dot] of Object.entries(dots)) {
        const size = Number(name.split('-')[1]), left = Math.floor((size - art.w * dot) / 2), top = Math.floor((size - art.h * dot) / 2), dark = app === 'kaleidovoid' ? NIGHT : '#170c20';
        const at = (px, py) => {
            const x = Math.floor((px - left) / dot), y = Math.floor((py - top) / dot), own = art.at(x, y); if (own) return rgb(own);
            for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (art.at(x + i, y + j)) return rgb(dark); // a dark edge, so that it stands out
            return rgb(ground(x - (art.w >> 1), y - (art.h >> 1)));
        };
        fs.writeFileSync(path.join(ROOT, app, 'icons', `${name}.png`), png(size, at));
    }
}
console.log('icons drawn');

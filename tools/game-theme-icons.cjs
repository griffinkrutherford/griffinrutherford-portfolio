/* Writes the small pictures of the two game themes (picker icons, the icons of the resume) from the games' own sprites. Usage: node tools/game-theme-icons.cjs */
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..');
const {Canvas, png} = require('../tests/shooter-draw.cjs'), {SPRITES} = require('../js/shooter-art.js'), cast = require('../js/maze-cast.js');
const picture = (file, rows, inks, size, big = 1) => {
    const c = new Canvas(size, size), w = rows[0].length * big, h = rows.length * big, x0 = Math.floor((size - w) / 2), y0 = Math.floor((size - h) / 2);
    rows.forEach((row, y) => [...row].forEach((key, x) => { if (inks[key]) { c.ctx.fillStyle = inks[key]; c.ctx.fillRect(x0 + x * big, y0 + y * big, big, big); } }));
    fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true}); fs.writeFileSync(path.join(root, file), png(c));
};
const ship = SPRITES.ship; picture('images/theme-icons/kaleidovoid.png', ship.frames[0], ship.palette, 34, 2);
picture('images/theme-icons/amazement.png', cast.CLASP.front[0], cast.LEATHER, 34, 2);
const KV = {computer: 'item-prism', mail: 'item-echo', application: 'item-lantern', network: 'item-halo', people: 'item-bloom', documents: 'item-comet'};
for (const [key, name] of Object.entries(KV)) picture(`images/game-themes/kaleidovoid/${key}.png`, SPRITES[name].frames[0], SPRITES[name].palette, 24, 2);
const AM = {computer: 'key', mail: 'stamp', application: 'ticket', network: 'button', people: 'marble', documents: 'spoon'};
for (const [key, name] of Object.entries(AM)) picture(`images/game-themes/amazement/${key}.png`, cast.TREATS[name], cast.FOUND, 24, 2);

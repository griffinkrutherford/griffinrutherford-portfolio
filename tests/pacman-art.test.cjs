const test = require('node:test');
const assert = require('node:assert/strict');
const art = require('../js/pacman-art.js');
const core = require('../js/pacman-core.js');
const cast = require('../js/maze-cast.js');
const fs = require('node:fs');

const check = (name, rows, size, colours) => {
    assert.ok(rows.every(row => row.length === size), `${name} has even rows`);
    for (const key of new Set(rows.join(''))) assert.ok(key === '.' || /^#[0-9a-f]{6}$/.test(colours[key]), `${name} uses a known colour for ${key}`);
};

test('every small picture is a clean grid with known colours', () => {
    check('the award', art.FRUIT.star, 12, art.PALETTE);
    assert.equal(art.DIGITS.length, 10);
    art.DIGITS.forEach((rows, i) => assert.ok(rows.length === 5 && rows.every(row => /^[#.]{3}$/.test(row)), `digit ${i}`));
    assert.ok(art.ARROW.length === 8 && art.ARROW.every(row => /^[#.]{8}$/.test(row)), 'the arrow');
});

test('nothing of the old hero and his chasers is left, and every lost thing has a picture', () => {
    assert.deepEqual(Object.keys(art).sort(), ['ARROW', 'DIGITS', 'FRUIT', 'PALETTE', 'TILE']);
    const source = fs.readFileSync(require.resolve('../js/pacman.js'), 'utf8');
    for (const {name} of core.FRUIT) { const thing = new RegExp(`\\b${name}: figures\\.treats\\.(\\w+)`).exec(source); assert.ok(thing && cast.TREATS[thing[1]], name); }
    for (const [name, rows] of Object.entries(cast.TREATS)) check(name, rows, rows[0].length, cast.FOUND);
});

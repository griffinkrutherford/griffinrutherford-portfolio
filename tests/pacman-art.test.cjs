const test = require('node:test');
const assert = require('node:assert/strict');
const art = require('../js/pacman-art.js');
const core = require('../js/pacman-core.js');

const check = (name, rows, size, colours) => {
    assert.ok(rows.every(row => row.length === size), `${name} has even rows`);
    for (const key of new Set(rows.join(''))) assert.ok(key === '.' || /^#[0-9a-f]{6}$/.test(colours[key]), `${name} uses a known colour for ${key}`);
};

test('every sprite is a clean grid with known colours', () => {
    art.PAC.forEach((rows, i) => check(`mouth ${i}`, rows, 12, art.PALETTE));
    art.DEATH.forEach((rows, i) => check(`death ${i}`, rows, 12, art.PALETTE));
    art.GHOSTS.forEach((frames, i) => frames.forEach(rows => { check(`ghost ${i}`, rows, 14, {W: '#ffffff', ...art.BODIES[i]}); assert.equal(rows.length, 14); }));
    art.EYES.forEach((rows, i) => check(`eyes ${i}`, rows, 10, art.EYE_COLOURS));
    for (const look of [art.SCARED, art.ENDING]) check('frightened face', art.SCARED_FACE, 10, look);
    art.DIGITS.forEach((rows, i) => assert.ok(rows.length === 5 && rows.every(row => /^[#.]{3}$/.test(row)), `digit ${i}`));
});

test('four ghosts differ in outline, and each walks in two frames', () => {
    const outline = rows => rows.join('|').replace(/[^.|]/g, '#');
    assert.equal(new Set(art.GHOSTS.map(frames => outline(frames[0]))).size, 4);
    for (const [one, two] of art.GHOSTS) assert.notEqual(outline(one), outline(two));
    assert.equal(new Set(art.EYES.map(String)).size, 4);
});

test('every fruit in the rules has a picture', () => {
    for (const fruit of core.FRUIT) { const name = fruit.name || fruit[0] || fruit; assert.ok(art.FRUIT[name], String(name)); check(name, art.FRUIT[name], 12, art.PALETTE); }
});

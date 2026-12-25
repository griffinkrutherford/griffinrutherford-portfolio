/* The green light round power-ups: it reads by shape and movement alone, whatever colors somebody sees, and it never flickers. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {ink, level, radius, create, RIM, GLOW, DARK, PULSE} = require('../js/arcade-glow.js');
const linear = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, rgb = hex => [1, 3, 5].map(i => linear(parseInt(hex.slice(i, i + 2), 16)));
/* Viénot, Brettel and Mollon's matrices for red-blind and green-blind eyes, and the usual one for blue-blind eyes, in linear light. */
const EYES = {all: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], protan: [[.1124, .8876, 0], [.1124, .8876, 0], [.004, -.004, 1]], deutan: [[.2928, .7072, 0], [.2928, .7072, 0], [-.0223, .0223, 1]], tritan: [[1, .1446, -.1446], [0, .8596, .1404], [0, .8596, .1404]]};
const light = (hex, eye) => { const c = rgb(hex), [r, g, b] = EYES[eye].map(row => Math.max(0, row.reduce((s, k, i) => s + k * c[i], 0))); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b, eye) => { const [x, y] = [light(a, eye), light(b, eye)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

test('two rings with dark between them, for every eye', () => {
    for (const eye of Object.keys(EYES)) { assert(contrast(RIM, DARK, eye) > 7, `ring, ${eye}`); assert(contrast(GLOW, DARK, eye) > 4.5, `light, ${eye}`); }
    for (let r = 6; r < 15; r++) for (let a = 0; a < 48; a++) {
        const at = d => ink(Math.cos(a / 48 * 6.2832) * d, Math.sin(a / 48 * 6.2832) * d, r, 6, 2, 0);
        assert.equal(at(r - 1), DARK); assert.equal(at(r), RIM); assert.equal(at(r + 1), DARK); assert([RIM, DARK].includes(at(r + 2)));
    }
    const outer = Array.from({length: 480}, (_, a) => ink(Math.cos(a / 480 * 6.2832) * 11, Math.sin(a / 480 * 6.2832) * 11, 9, 6, 2, 0)), share = outer.filter(c => c === RIM).length / 480;
    assert(share > .4 && share < .7, 'the second ring is made of dashes');
});

test('it swells and fades once in two seconds, and stands still with Reduce Motion', () => {
    const run = Array.from({length: 1200}, (_, i) => level(i / 60, false)), rises = run.filter((v, i) => i && v === 3 && run[i - 1] < 3).length;
    assert.equal(PULSE, 2); assert(rises >= 9 && rises <= 11, `${rises} in twenty seconds`); assert(run.every((v, i) => !i || Math.abs(v - run[i - 1]) <= 1));
    assert.equal(new Set(Array.from({length: 99}, (_, i) => level(i / 7, true))).size, 1);
});

test('each light is painted once for each way its dots can lie', () => {
    let painted = 0, placed = 0; const glow = create((width, height) => { painted++; return {width, height, getContext: () => ({fillRect() {}})}; });
    for (let i = 0; i < 6000; i++) glow.around({drawImage() { placed++; }}, {width: 12, height: 10}, 50 + i % 7, 50 + i % 5, i / 60, false);
    assert.equal(placed, 12000, 'the light and the rings'); assert(painted <= 6 + 4 * 16, `${painted}`); assert.equal(radius({width: 12, height: 10}), 7);
});

test('its dots lie still on the screen while it moves over them', () => {
    const dots = X => { const on = new Set(); for (let x = -20; x <= 20; x++) for (let y = -20; y <= 20; y++) if (Math.hypot(x, y) >= 10.5 && ink(x, y, 8, 9, 3, 0, X & 3, 2)) on.add(`${x + X},${y}`); return on; }, a = dots(50), b = dots(51), both = [...a].filter(k => b.has(k)).length;
    assert(both / a.size > .7, `${both} of ${a.size}`);
});

test('both pages load it before the games', () => {
    for (const page of ['index.html', 'legacy/index.html']) { const text = fs.readFileSync(path.join(__dirname, '..', page), 'utf8'); assert(text.indexOf('js/arcade-glow.js') > 0 && text.indexOf('js/arcade-glow.js') < text.indexOf('js/pacman.js'), page); }
});

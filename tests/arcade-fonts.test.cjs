/* The games' own letters (tools/arcade-fonts): every character the games can show is drawn in every face, and no two can be taken for each other. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), read = file => fs.readFileSync(path.join(root, file), 'utf8');

const HIGH = {'facet-text': 10}, LIKE = {'facet-text': 'facet'}; // rows of a letter where they are not 8; whose signs a face borrows
function face(name) {
    const high = HIGH[name] || 8;
    const lines = read(`tools/arcade-fonts/${name}.txt`).split('\n').filter(line => line && !line.startsWith(';;')), letters = new Map();
    for (let at = 0; at < lines.length; at += high + 1) lines[at].split(/\s+/).filter(Boolean).forEach((letter, i) => {
        const rows = lines.slice(at + 1, at + 1 + high).map(line => line.split(/\s+/)[i]);
        assert(!letters.has(letter), `${name}: ${letter} is drawn once`); assert(rows.length === high && rows.every(row => /^[.#]{8}$/.test(row)), `${name}: ${letter} is 8 x ${high} dots`);
        letters.set(letter, rows);
    });
    return letters;
}
const apart = (a, b) => a.reduce((sum, row, y) => sum + [...row].filter((dot, x) => dot !== b[y][x]).length, 0);

/* What the build makes from other letters: spaces, hyphens, minus, and small letters with accents. */
const MADE = new Set([...' \u00a0\u00ad\u2212\n']);
const shown = new Set(Array.from({length: 95}, (_, i) => String.fromCharCode(32 + i)));
for (const file of fs.readdirSync(path.join(root, 'js')).filter(name => /^(arcade|maze|shooter|pacman).*\.js$/.test(name)))
    for (const letter of read(`js/${file}`).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/\\u(20[0-9a-f]{2}|00[a-f][0-9a-f]|22[0-9a-f]{2}|21[0-9a-f]{2})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))) if (letter > '~') shown.add(letter);

for (const name of ['facet', 'signpost', 'facet-text']) {
    const letters = face(name), lent = LIKE[name] ? face(LIKE[name]) : new Map();
    if (lent.size) for (const letter of shown) if (/[!-~]/.test(letter)) assert(letters.has(letter), `${name} draws ${letter} itself`);
    for (const letter of shown) assert(letters.has(letter) || lent.has(letter) || MADE.has(letter) || /[áéíóúàèìòùâêîôûäëïöüãñõ]/.test(letter), `${name} has no ${letter} (U+${letter.codePointAt(0).toString(16)}), which a game shows`);
    for (const pair of ['0O', '0Q', '0D', '1I', '1l', 'Il', '5S', '8B', '2Z', '6G', '8S', 'UV', 'CG', 'DO', 'MN', 'Ll', 'LI', 'L1', 'J1', 'JI', 'Jl', 'HN', 'HW', 'MW', '08', '38', '69', 'vu', 'ao', 'ce', '3B', "'`", '.,', ':;'])
        assert(apart(letters.get(pair[0]), letters.get(pair[1])) >= (/[A-Za-z0-9]/.test(pair[0]) ? 4 : 1), `${name}: ${pair[0]} and ${pair[1]} look alike`);
    const seen = new Map();
    for (const [letter, rows] of letters) { const key = rows.join('|'); assert(!seen.has(key) || letter === '·' , `${name}: ${letter} is drawn exactly like ${seen.get(key)}`); seen.set(key, letter); }
    /* Neighbours never touch: the eighth column stays empty but for dashes and dots that are meant to join. */
    for (const [letter, rows] of letters) if (!'—…'.includes(letter)) assert(rows.every(row => row[7] === '.'), `${name}: ${letter} touches the next letter`);
    const bytes = fs.statSync(path.join(root, `fonts/arcade/${name}.woff2`)).size, inside = fs.readFileSync(path.join(root, `fonts/arcade/${name}.woff2`)).toString('base64');
    assert(bytes < 5000, `${name}.woff2 stays small`); assert(read('css/arcade-fonts.css').includes(inside), `css/arcade-fonts.css carries ${name}.woff2 as it is`);
}
console.log(`PASS: ${shown.size} characters shown, all drawn in every face.`);

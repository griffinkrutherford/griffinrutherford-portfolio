const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {LINES, ABOUT, pick, address} = require('../js/arcade-luna.js');

const MOODS = {map: ['thinking', 'curious', 'attentive'], lost: ['encourage', 'curious'], boss: ['celebrate', 'delighted'], ending: ['celebrate', 'delighted', 'laughing']};
const all = game => Object.values(LINES[game]).flat();

for (const game of ['amazement', 'kaleidovoid']) {
    test(`${game}: enough lines, each once, in a mood that fits`, () => {
        const words = all(game).map(line => line[1]);
        assert(words.length >= 12); assert.equal(new Set(words).size, words.length);
        for (const [place, lines] of Object.entries(LINES[game])) for (const [mood, text] of lines) {
            assert(MOODS[place].includes(mood), `${place}: ${mood}`); assert(text.length <= 64, `too long: ${text}`);
            assert(fs.existsSync(path.join(__dirname, `../images/arcade/luna-${mood}.png`)), mood);
        }
    });
    test(`${game}: never the same line twice in a row, and every line gets its turn`, () => {
        for (const [place, lines] of Object.entries(LINES[game])) {
            const seen = new Set(); let last = null;
            for (let i = 0; i < 400; i++) { const line = pick(game, place); assert.notEqual(line, last); last = line; seen.add(line); }
            assert.equal(seen.size, lines.length, place);
        }
    });
    test(`${game}: she only mentions the question mark while there is one`, () => {
        for (let i = 0; i < 200; i++) { const line = pick(game, 'map', {mystery: false}); assert.doesNotMatch(line[1], /question mark|wherever that is/); }
    });
    test(`${game}: the link says where the visitor came from`, () => {
        for (const place of ['map', 'lost', 'boss', 'ending', 'title']) assert.equal(address(game, place), `https://lunesynth.com/?utm_source=griffinrutherford.com&utm_medium=game&utm_campaign=${game}&utm_content=${place}`);
    });
}

test('true words only, and after a loss she does not sell', () => {
    const everything = [...all('amazement'), ...all('kaleidovoid')].map(line => line[1]);
    for (const text of [...everything, ...ABOUT]) {
        assert.doesNotMatch(text, /\bA\.?I\b|artificial|free\b|price|\$|%|discount|offer|\bsale\b|download|available|\d|\u2014|\p{Extended_Pictographic}/iu, text);
        assert.doesNotMatch(text.replaceAll('Lune Synth', ''), /\bLune\b/, text);
    }
    for (const text of everything) assert.doesNotMatch(text, /Lune Synth|app\b|visit/i, text);
    assert(ABOUT.every(text => text.includes('Lune Synth')));
});

test('the portraits are four frames of 114 by 114', () => {
    for (const file of fs.readdirSync(path.join(__dirname, '../images/arcade')).filter(name => /^luna-.*\.png$/.test(name))) {
        const png = fs.readFileSync(path.join(__dirname, '../images/arcade', file));
        assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [456, 114], file); assert(png.length < 12000, file);
    }
});

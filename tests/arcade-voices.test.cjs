const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const list = require('../js/arcade-sound-list.js'), voices = require('../js/arcade-voices.js');
test('each game has a small sheet of short syllables, at least four of each material', () => {
    for (const [game, {seconds, families}] of Object.entries(list.voices)) {
        assert.ok(fs.statSync(path.join(__dirname, `../audio/arcade/fx/voices-${game}.mp3`)).size < 200000, game);
        for (const [name, hits] of Object.entries(families)) { assert.ok(hits.length >= 4, name); for (const [from, length] of hits) assert.ok(length >= 0.039 && length <= 0.091 && from + length < seconds, name); }
    }
});
test('nobody says the same syllable twice in a row, and nobody strays from their pitch', () => {
    voices.load('none');
    for (const {families} of Object.values(list.voices)) for (const material of Object.keys(families)) { let before = -1; for (let i = 0; i < 300; i++) { const one = voices.choose({material, pitch: 4, range: 6}); assert.notEqual(one.n, before); before = one.n; const tone = Math.log2(one.rate) * 12; assert.ok(tone >= 1 - 1e-9 && tone <= 7 + 1e-9); assert.ok(one.length / one.rate <= 0.1 + 1e-9); } }
});
test('a question goes up at its end, two materials take turns, an unknown one is silent', () => {
    const half = () => 0.5, tone = more => Math.log2(voices.choose({material: 'wet', pitch: 0}, more, half).rate) * 12;
    assert.ok(tone({ending: '?', last: true}) > tone({ending: '?'}) + 4); assert.ok(tone({ending: '...', last: true}) < tone({}));
    const both = [0, 1, 2, 3].map(() => voices.choose({material: ['wet', 'claws'], pitch: 0}).family); assert.ok(both[0] !== both[1] && both[0] === both[2] && both[1] === both[3]);
    assert.equal(voices.choose({material: 'nobody', pitch: 0}), null); assert.equal(voices.syllable({material: 'wet', pitch: 0}), false);
});

test('every speaker has a voice made of recorded syllables, and a line ends with its last syllable', () => {
    const {SPEAKERS} = require('../js/shooter-music.js'), maze = fs.readFileSync(path.join(__dirname, '../js/maze-recordings.js'), 'utf8');
    for (const name of ['Uncle Static', 'Somebody Left It On']) assert.ok(SPEAKERS[name], name);
    for (const voice of Object.values(SPEAKERS)) assert.ok(voices.choose(voice), voice.material);
    const families = Object.values(list.voices).flatMap(sheet => Object.keys(sheet.families));
    for (const [, names] of maze.matchAll(/one\((\[[^\]]*\]|'[a-z]+')/g)) for (const [, name] of names.matchAll(/'([a-z]+)'/g)) assert.ok(families.includes(name), name);
    /* Everybody who can answer the telephone at the end, by the looks the rules give them. */
    const called = new Set([...maze.slice(maze.indexOf('const CALLED')).split('\n')[0].matchAll(/(\d+): one/g)].map(m => +m[1]));
    const rules = fs.readFileSync(path.join(__dirname, '../js/maze-finale.js'), 'utf8'), who = [...rules.matchAll(/\{who: \[(\d+)/g)].map(m => +m[1]);
    assert.ok(who.length >= 6); for (const look of who) assert.ok(called.has(look), `nobody speaks for ${look}`);
    const due = voices.timing('Where are you? I kept it.', 1); assert.ok(due.length > 3 && due.at(-1).last && due.every(s => s.at >= 0 && s.at < 1));
    due.slice(1).forEach((s, i) => assert.ok(s.at - due[i].at >= 0.069));
});

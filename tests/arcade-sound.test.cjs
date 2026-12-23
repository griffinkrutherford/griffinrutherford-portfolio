/* Checks the recorded sound of both games: every world and event has a file or a fallback, and every file is there and small. Run: node --test tests/arcade-sound.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const list = require('../js/arcade-sound-list.js'), {LOOPS, RECORDED, CUES, soon} = require('../js/shooter-music.js'), {WORLDS} = require('../js/shooter-worlds.js'), {STAGES} = require('../js/maze-levels.js');
const root = path.join(__dirname, '..'), read = file => fs.readFileSync(path.join(root, file), 'utf8'), file = name => path.join(root, 'audio/arcade', `${name}.mp3`);

/* The maze's module only needs a page; give it as much of one as it looks at. */
function maze() {
    const source = read('js/maze-recordings.js'), pick = name => new Function(`return ${source.match(new RegExp(`const ${name} = (\\{[^;]*\\});`))[1]}`)();
    return {bites: pick('BITES'), recorded: pick('RECORDED')};
}
const synth = () => new Set([...(read('js/pacman.js') + read('js/maze-dream-sound.js')).matchAll(/type === '([a-z-]+)'/g)].map(m => m[1]));

test('every file on the list is there, and none is left over', () => {
    for (const name of Object.keys(list.music)) assert.ok(fs.existsSync(file(name)), name);
    for (const name of Object.keys(list.effects)) assert.ok(fs.existsSync(file(`fx/${name}`)), name);
    const have = fs.readdirSync(path.join(root, 'audio/arcade'), {recursive: true}).filter(f => String(f).endsWith('.mp3')).map(f => String(f).replace(/\\/g, '/').replace('.mp3', '')).sort();
    assert.deepEqual(have, [...Object.keys(list.music), ...Object.keys(list.effects).map(n => `fx/${n}`)].sort());
});

test('the files stay light', () => {
    const size = names => names.reduce((sum, name) => sum + fs.statSync(file(name)).size, 0), used = names => size([...new Set(names)].map(n => `fx/${n}`)), {bites, recorded} = maze();
    assert.ok(size(Object.keys(list.music)) < 5e6, `music ${size(Object.keys(list.music))}`);
    assert.ok(used(Object.values(RECORDED).map(r => r[0])) < 1.5e6); assert.ok(used([...Object.values(bites), ...Object.values(recorded)].map(r => r[0])) < 1.5e6);
});

test('loops are whole beats long, at the tempo of their world', () => {
    for (const [name, m] of Object.entries(list.music)) assert.ok(Math.abs(m.seconds - m.beats * 60 / m.bpm) < 0.0001, name);
    for (const world of WORLDS) assert.equal(list.music[LOOPS[world.music].file].bpm, world.bpm, world.id);
});

test('every cue of the shooter has a loop, and the written tune behind it', () => {
    for (const cue of Object.keys(CUES)) if (cue !== 'off') { assert.ok(list.music[LOOPS[cue]?.file], cue); for (const next of soon(cue)) assert.ok(list.music[next], `${cue} asks for ${next}`); }
    assert.equal(LOOPS.off, undefined, 'when it is off there is nothing to hear');
    for (const cue of Object.keys(LOOPS)) assert.ok(CUES[cue], `${cue} can still be played without its file`);
});

test('every event of the shooter has a recording or a sound of its own, and every recording a fallback', () => {
    const music = read('js/shooter-music.js'), own = new Set([...music.slice(music.indexOf('const SOUNDS = {')).matchAll(/(?:^|[\s,])([a-zA-Z]+)\([a-z, ]*\) \{/gm)].map(m => m[1]));
    for (const [type, [name, , , , , more]] of Object.entries(RECORDED)) { assert.ok(list.effects[name], `${type}: ${name}`); assert.ok(own.has(type) || more?.tone, `${type} has no fallback`); }
    const silent = new Set(['squad', 'ending', 'lull']), said = fs.readdirSync(path.join(root, 'js')).filter(f => /^shooter-/.test(f)).flatMap(f => [...read(`js/${f}`).matchAll(/emit\('([a-zA-Z]+)'/g)].map(m => m[1]));
    assert.ok(said.length > 40); for (const type of said) assert.ok(RECORDED[type] || own.has(type) || silent.has(type), type);
});

test('every world and event of the maze has a recording, or the sound it always had', () => {
    const {bites, recorded} = maze(), before = synth();
    for (const stage of STAGES) if (stage.art !== 'glitch') assert.ok(list.music[stage.art === 'hollow' ? 'maze/last' : `maze/${stage.art}`], stage.id);
    for (const name of ['maze/boss', 'maze/last', 'maze/theme']) assert.ok(list.music[name], name);
    for (const [type, [name, , , , more]] of Object.entries(recorded)) { assert.ok(list.effects[name], `${type}: ${name}`); assert.ok(before.has(type) || more?.tone, `${type} has no fallback`); }
    for (const [art, [name]] of Object.entries(bites)) assert.ok(list.effects[name], art);
});

test('sounds heard all the time are short and start at once', () => {
    for (const name of ['shot', 'hit', 'bite-ice', 'bite-metal', 'bite-soft', 'bite-hum']) { const {hits} = list.effects[name]; assert.ok(hits.length >= 3, `${name} varies`); for (const [, length] of hits) assert.ok(length <= 0.2, `${name} ${length}`); }
    for (const [name, {seconds, hits}] of Object.entries(list.effects)) for (const [from, length] of hits) assert.ok(from + length <= seconds + 0.001, name);
});

test('nothing on the page needs the key', () => {
    for (const f of ['index.html', ...fs.readdirSync(path.join(root, 'js')).map(f => `js/${f}`)]) assert.doesNotMatch(read(f), /elevenlabs\.io|xi-api-key|ELEVENLABS_API_KEY/i, f);
});

test('nothing in the maze sounds like the famous one', () => {
    const {bites, recorded} = maze();
    assert.equal(recorded.death, undefined); assert.doesNotMatch(read('js/pacman.js') + read('js/maze-recordings.js'), /bite \^= 1/, 'no two tones in turn');
    for (const [name, rate] of Object.values(bites).map(b => [b[0], b[2]])) assert.ok(name && rate > 0);
});

/* Checks the recorded sound of both games: every world and event has a file or a fallback, and every file is there and small. Run: node --test tests/arcade-sound.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const list = require('../js/arcade-sound-list.js'), {LOOPS, RECORDED, CUES, soon} = require('../js/shooter-music.js'), {WORLDS} = require('../js/shooter-worlds.js'), {STAGES} = require('../js/maze-levels.js');
const root = path.join(__dirname, '..'), read = file => fs.readFileSync(path.join(root, file), 'utf8'), file = name => path.join(root, 'audio/arcade', `${name}.mp3`);

/* The maze's module only needs a page; give it as much of one as it looks at. */
function maze() {
    const source = read('js/maze-recordings.js'), pick = name => new Function(`return ${source.match(new RegExp(`const ${name} = (\\{[^;]*\\});`))[1]}`)();
    return {bites: pick('BITES'), recorded: pick('RECORDED')};
}
/* Which file the maze plays for a world, a boss or a screen, as the module itself decides it. */
function musicOf() {
    const source = read('js/maze-recordings.js'), rule = source.match(/file = (last \? [^;]*);/)[1];
    return (name, {boss = false, last = false}) => new Function('name', 'boss', 'last', `return ${rule}`)(name, boss, last);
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

/* Music is recorded or it is quiet: whatever a game can show must have a recording of its own. */
test('Kaleidovoid: every world, boss, ending and screen has a recording', () => {
    const has = (cue, what) => { assert.ok(CUES[cue], `${what}: no key for the cue ${cue}`); assert.ok(list.music[LOOPS[cue]?.file], `${what}: no recording for the cue ${cue}`); };
    for (const world of WORLDS) { has(world.music, `the world ${world.name}`); has(world.bossMusic, `the boss of ${world.name}`); }
    for (const world of WORLDS) if (LOOPS[`${world.music}back`] || CUES[`${world.music}back`]) has(`${world.music}back`, `${world.name} when time turns`);
    const asked = [...read('js/shooter.js').matchAll(/sound\.cue\(([^;]*)\);/g)].flatMap(m => [...m[1].matchAll(/'([a-z0-9]+)'/g)].map(n => n[1])).filter(cue => cue !== 'off');
    for (const cue of ['title', 'ending', 'last', 'final']) assert.ok(asked.includes(cue), `the game asks for ${cue}`);
    for (const cue of [...asked.filter(cue => cue in CUES), ...Object.keys(CUES)]) has(cue, 'the game');
    for (const cue of Object.keys(CUES)) for (const next of soon(cue)) assert.ok(list.music[next], `${cue} asks for ${next}`);
    assert.equal(LOOPS.off, undefined, 'when it is off there is nothing to hear');
});

test('aMAZEment: every world, boss, ending and screen has a recording', () => {
    const files = musicOf();
    for (const stage of STAGES) { const file = files(stage.art, {boss: !!stage.boss, last: !!stage.finale || stage.art === 'hollow'}); assert.ok(list.music[file], `${stage.id} ${stage.name}: no recording ${file}`); }
    for (const name of ['theme']) assert.ok(list.music[files(name, {})], name);
});

test('no game plays a written tune', () => {
    const music = read('js/shooter-music.js');
    for (const cue of Object.values(CUES)) for (const part of ['lead', 'arp', 'bass', 'chords', 'kick']) assert.equal(cue[part], undefined);
    assert.doesNotMatch(music.slice(music.indexOf('sync(beat')).split('sound(type')[0], /tone\(|sweep\(|noise\(/, 'following the music makes no sound of its own');
    assert.doesNotMatch(read('js/pacman.js') + read('js/maze-dream-sound.js'), /run\(tune/); assert.deepEqual([...read('js/maze-dream-sound.js').matchAll(/^ {8}(\w+): \{tones/gm)].map(m => m[1]), ['hollow'], 'only the last boss hums');
});

test('every event of the shooter has a recording or a sound of its own, and every recording a fallback', () => {
    const music = read('js/shooter-music.js'), own = new Set([...music.slice(music.indexOf('const SOUNDS = {')).matchAll(/(?:^|[\s,])([a-zA-Z]+)\([a-z, ]*\) \{/gm)].map(m => m[1]));
    for (const [type, [name, , , , , more]] of Object.entries(RECORDED)) { assert.ok(list.effects[name], `${type}: ${name}`); assert.ok(own.has(type) || more?.tone, `${type} has no fallback`); }
    const silent = new Set(['squad', 'ending']), said = fs.readdirSync(path.join(root, 'js')).filter(f => /^shooter-/.test(f)).flatMap(f => [...read(`js/${f}`).matchAll(/emit\('([a-zA-Z]+)'/g)].map(m => m[1]));
    assert.ok(said.length > 40); for (const type of said) assert.ok(RECORDED[type] || own.has(type) || silent.has(type), type);
});

test('every event of the maze has a recording, or the sound it always had', () => {
    const {bites, recorded} = maze(), before = synth();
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

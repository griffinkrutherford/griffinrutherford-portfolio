/* Checks the recorded sound of both games: every world and event has a file or a fallback, and every file is there and small. Run: node --test tests/arcade-sound.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const list = require('../js/arcade-sound-list.js'), {loopOf, RECORDED, CUES, soon} = require('../js/shooter-music.js'), {music} = require('../js/arcade-samples.js'), treatments = require('../js/arcade-treatments.js'), {WORLDS} = require('../js/shooter-worlds.js'), {STAGES} = require('../js/maze-levels.js'), takes = require('../js/arcade-takes.js');
const root = path.join(__dirname, '..'), read = file => fs.readFileSync(path.join(root, file), 'utf8'), file = name => path.join(root, 'audio/arcade', `${name}.mp3`);

/* The maze's module only needs a page; give it as much of one as it looks at. */
function maze() {
    const source = read('js/maze-recordings.js'), pick = name => new Function('window', `return ${source.match(new RegExp(`const ${name} = (\\{[^;]*\\});`))[1]}`)({ArcadeTakes: takes});
    return {bites: pick('BITES'), recorded: Object.assign(pick('RECORDED'), takes.maze)};
}
/* Which recording the maze plays for a world, a boss or a screen: asked of the module itself. */
function musicOf(more = {}) {
    const window = {ArcadeSamples: {music: name => music(name) || more[name] || null}}, sound = {wake() {}, play() {}, ambient() {}, mood() {}, context: null};
    new Function('window', read('js/maze-recordings.js'))(window); window.addMazeRecordings(sound); return sound.fileOf;
}
const synth = () => new Set([...(read('js/pacman.js') + read('js/maze-dream-sound.js')).matchAll(/type === '([a-z-]+)'/g)].map(m => m[1]));

test('every file on the list is there, and none is left over', () => {
    for (const name of Object.keys(list.music)) assert.ok(fs.existsSync(file(name)), name);
    for (const name of Object.keys(list.effects)) assert.ok(fs.existsSync(file(`fx/${name}`)), name);
    const have = fs.readdirSync(path.join(root, 'audio/arcade'), {recursive: true}).filter(f => String(f).endsWith('.mp3')).map(f => String(f).replace(/\\/g, '/').replace('.mp3', '')).sort();
    assert.deepEqual(have, [...Object.keys(list.music), ...Object.keys(list.effects).map(n => `fx/${n}`), ...Object.keys(list.voices).map(n => `fx/voices-${n}`)].sort());
});

test('the files stay light', () => {
    const size = names => names.reduce((sum, name) => sum + fs.statSync(file(name)).size, 0), used = names => size([...new Set(names)].map(n => `fx/${n}`)), {bites, recorded} = maze();
    const short = Object.keys(list.music).filter(name => !list.music[name].long);
    assert.ok(size(short) < 5e6, `music ${size(short)}`);
    /* The whole pieces are much longer than the loops, so each has its own limit; one is fetched only when its place is near. */
    for (const name of Object.keys(list.music).filter(name => list.music[name].long)) assert.ok(size([name]) < 1.6e6, `${name} ${size([name])}`);
    const start = {shooter: used(takes.files('shooter', RECORDED, ['w1', 'w2'])), maze: used([...takes.files('maze', recorded, ['classic', 'ice']), bites[''][0], bites.ice[0]])};
    assert.ok(start.shooter < 1.5e6, `shooter ${start.shooter}`); assert.ok(start.maze < 1.5e6, `maze ${start.maze}`);
    for (const [game, all] of [['shooter', RECORDED], ['maze', recorded]]) for (const world of Object.keys(takes.packs[game])) { const more = used(takes.files(game, all, [world])) - used(takes.files(game, all, [])); assert.ok(more < 2.5e5, `${world} ${more}`); }
});

test('loops are whole beats long, at the tempo of their world', () => {
    for (const [name, m] of Object.entries(list.music)) assert.ok(Math.abs(m.seconds - m.beats * 60 / m.bpm) < 0.0001, name);
    for (const world of WORLDS) {
        const {file} = loopOf(world.music), rate = world.bpm / music(file).bpm;
        if (list.music[file]) assert.equal(rate, 1, world.id); else assert.ok(rate >= 0.6 && rate <= 1.6, `${world.id}: ${file} would play at ${rate.toFixed(2)} times its speed`);
    }
});

/* Music is recorded or it is quiet: whatever a game can show must have a recording of its own. */
test('Kaleidovoid: every world, boss, ending and screen has a recording', () => {
    const has = (cue, what) => { assert.ok(loopOf(cue) && music(loopOf(cue).file), `${what}: no recording for the cue ${cue}`); };
    for (const world of WORLDS) { has(world.music, `the world ${world.name}`); has(world.bossMusic, `the boss of ${world.name}`); }
    for (const world of WORLDS) if (CUES[`${world.music}back`]) has(`${world.music}back`, `${world.name} when time turns`);
    const asked = [...read('js/shooter.js').matchAll(/sound\.cue\(([^;]*)\);/g)].flatMap(m => [...m[1].matchAll(/'([a-z0-9]+)'/g)].map(n => n[1])).filter(cue => cue !== 'off');
    for (const cue of ['title', 'ending', 'last', 'final']) assert.ok(asked.includes(cue), `the game asks for ${cue}`);
    for (const cue of [...asked.filter(cue => cue in CUES), ...Object.keys(CUES)]) has(cue, 'the game');
    for (const cue of Object.keys(CUES)) { assert.equal(soon(cue)[0], loopOf(cue).file, `${cue}: its own recording must be fetched first, or it is never heard`); for (const next of soon(cue)) assert.ok(music(next), `${cue} asks for ${next}`); }
    assert.equal(loopOf('off'), null, 'when it is off there is nothing to hear');
});

test('aMAZEment: every world, boss, ending and screen has a recording', () => {
    const files = musicOf();
    for (const stage of STAGES) { const file = files(stage.art, {boss: !!stage.boss, last: !!stage.finale || stage.art === 'hollow'}); assert.ok(music(file), `${stage.id} ${stage.name}: no recording ${file}`); }
    assert.ok(music(files('theme')));
});

test('a treatment names a recording that is there, and only what can be done to it', () => {
    const ranges = {speed: [0.5, 1.6], low: [200, 8000], high: [100, 4000], echo: [0, 0.7], delay: [0.05, 1.5], loud: [0.5, 2]};
    for (const [name, {file, ...rest}] of Object.entries(treatments)) {
        assert.match(name, /^(maze|void)\/[a-z0-9-]+$/); assert.ok(!list.music[name], `${name} has a recording of its own: take the treatment out`);
        assert.ok(list.music[file], `${name}: ${file} is not a recording`); assert.doesNotMatch(file, /last$/, `${name}: the last boss's music is only the last boss's`); assert.ok(Object.keys(rest).length, `${name}: as it is, it is ${file} once more`);
        for (const [key, value] of Object.entries(rest)) if (key === 'back' || key === 'drums') assert.equal(value, true); else { assert.ok(ranges[key], `${name}: ${key}`); assert.ok(value >= ranges[key][0] && value <= ranges[key][1], `${name}: ${key} ${value}`); }
    }
    const same = Object.values(treatments).map(t => JSON.stringify(t)); assert.equal(new Set(same).size, same.length, 'no two worlds sound the same');
    assert.equal(music('void/nobody'), null); assert.equal(musicOf({'maze/tide-boss': {}})('tide', {boss: true}), 'maze/tide-boss'); assert.equal(musicOf()('tide', {boss: true}), 'maze/boss');
});

test('no game plays a written tune', () => {
    const music = read('js/shooter-music.js');
    for (const cue of Object.values(CUES)) for (const part of ['lead', 'arp', 'bass', 'chords', 'kick']) assert.equal(cue[part], undefined);
    assert.doesNotMatch(music.slice(music.indexOf('sync(beat')).split('sound(type')[0], /tone\(|sweep\(|noise\(/, 'following the music makes no sound of its own');
    assert.doesNotMatch(read('js/pacman.js') + read('js/maze-dream-sound.js'), /run\(tune/); assert.deepEqual([...read('js/maze-dream-sound.js').matchAll(/^ {8}(\w+): \{tones/gm)].map(m => m[1]), ['hollow'], 'only the last boss hums');
});

test('every event of the shooter has a recording or a sound of its own, and every recording a fallback', () => {
    const music = read('js/shooter-music.js'), own = new Set([...music.slice(music.indexOf('const SOUNDS = {')).matchAll(/(?:^|[\s,])([a-zA-Z]+)\([a-z, ]*\) \{/gm)].map(m => m[1]));
    for (const [type, [name, , , , , more]] of Object.entries(RECORDED)) { assert.ok(name); for (const f of takes.filesOf(RECORDED[type])) assert.ok(list.effects[f], `${type}: ${f}`); assert.ok(own.has(type) || more?.tone, `${type} has no fallback`); }
    const silent = new Set(['squad', 'ending', 'lull']), said = fs.readdirSync(path.join(root, 'js')).filter(f => /^shooter-/.test(f)).flatMap(f => [...read(`js/${f}`).matchAll(/emit\('([a-zA-Z]+)'/g)].map(m => m[1]));
    assert.ok(said.length > 40); for (const type of said) assert.ok(RECORDED[type] || own.has(type) || silent.has(type), type);
});

test('every event of the maze has a recording, or the sound it always had', () => {
    const {bites, recorded} = maze(), before = synth();
    for (const [type, [name, , , , , more]] of Object.entries(recorded)) { assert.ok(name); for (const f of takes.filesOf(recorded[type])) assert.ok(list.effects[f], `${type}: ${f}`); assert.ok(before.has(type) || more?.tone, `${type} has no fallback`); }
    for (const [art, [name]] of Object.entries(bites)) assert.ok(list.effects[name], art);
});

test('sounds heard all the time are short and start at once', () => {
    for (const name of ['shot', 'hit', 'purse-coin', 'coin-ice', 'coin-washer', 'coin-glass', 'coin-cog', 'coin-tooth', 'coin-far']) { const {hits} = list.effects[name]; assert.ok(hits.length >= 3, `${name} varies`); for (const [, length] of hits) assert.ok(length <= 0.2, `${name} ${length}`); }
    for (const [name, {seconds, hits}] of Object.entries(list.effects)) for (const [from, length] of hits) assert.ok(from + length <= seconds + 0.001, name);
});

test('nothing on the page needs the key', () => {
    for (const f of ['index.html', ...fs.readdirSync(path.join(root, 'js')).map(f => `js/${f}`)]) assert.doesNotMatch(read(f), /elevenlabs\.io|xi-api-key|ELEVENLABS_API_KEY/i, f);
});

test('nothing in the maze sounds like the famous one', () => {
    const {bites, recorded} = maze();
    const fits = {death: 'spilled', ghost: 'snap-shut', fruit: 'found', power: 'foil', 'boss-hit': 'big-snap'}; for (const type in fits) assert.equal(recorded[type][0], fits[type], `${type}: purse, coins and foil`);
    for (const [file] of [...Object.values(bites), ...Object.values(recorded)]) assert.doesNotMatch(file, /^(bite|boss-bite|ghost|fruit)/, `${file} is a bite`);
    assert.doesNotMatch(read('js/pacman.js') + read('js/maze-recordings.js'), /bite \^= 1/, 'no two tones in turn');
    for (const [name, rate] of Object.values(bites).map(b => [b[0], b[2]])) assert.ok(name && (rate === undefined || rate > 0));
});

test('the shooter runs at the speed of its music on every screen', () => {
    const text = read('js/shooter.js'), from = text.indexOf('    function createLoop(tick)'), body = text.slice(from, text.indexOf('\n    }\n', from) + 7);
    for (const hertz of [48, 55, 59.6, 60, 65, 75, 90, 120, 144, 165, 240]) {
        let steps = 0, next = null, now = 0;
        const loop = new Function('STEP', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', `${body}\nreturn createLoop;`)(1 / 120, run => { next = run; return 1; }, () => {}, {now: () => now})(n => { steps += n; });
        loop.start(); for (let i = 0; i < hertz * 60; i++) { now += 1000 / hertz; next(now); }
        assert.ok(Math.abs(steps / 7200 - 1) < 0.0125, `${hertz} Hz: ${(steps / 72).toFixed(1)} %`);
    }
});

test('nothing is fetched long before its place', () => {
    const longs = Object.keys(list.music).filter(name => list.music[name].long);
    for (const name of ['title', 'w2', 'b2', 'x2', 'x2a']) assert.ok(!soon(name).includes('void/third'), `${name} fetches the third phase`);
    assert.ok(soon('x2b').includes('void/third') && soon('x3')[0] === 'void/third');
    for (const name of ['w3', 'b3', 'last', 'ending']) assert.ok(!soon(name).some(file => longs.includes(file)), `${name} fetches a long piece`);
    const maze_recorded = maze().recorded, files = musicOf(); assert.equal(files('street', {boss: true}), 'maze/street-boss'); assert.equal(files('ice', {boss: true}), 'maze/boss');
    /* A world's effects come with that world, and none of another's. */
    for (const [game, all] of [['shooter', RECORDED], ['maze', maze_recorded]]) {
        const own = world => takes.packs[game][world].flatMap(type => all[type] ? takes.filesOf(all[type]) : []), common = new Set(takes.files(game, all, []));
        for (const world of Object.keys(takes.packs[game])) for (const file of own(world)) if (!common.has(file)) assert.ok(Object.keys(takes.packs[game]).some(w => takes.files(game, all, [w]).includes(file)), file);
        assert.ok(takes.files(game, all, []).length < takes.files(game, all, Object.keys(takes.packs[game])).length, `${game}: everything is fetched at once`);
    }
});

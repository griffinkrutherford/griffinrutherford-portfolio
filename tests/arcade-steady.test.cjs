/* The music never changes its pitch while it plays: the game keeps time with the music. Plays the real game with the real music code on a clock of its own,
   and writes down every speed a piece is given. Run: node --test tests/arcade-steady.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict');
const {core, data} = require('./shooter-sim.cjs'), pilots = require('../js/shooter-pilot.js'), {STEP} = core, RATE = 1000;

/* An audio context that sounds nowhere but knows when it is, and what is done to each piece. */
function desk({latency = 0} = {}) {
    const context = {currentTime: 0, sampleRate: RATE, state: 'running', outputLatency: latency, loops: []};
    const param = (value = 1) => { const p = {told: []}; let now = value; Object.defineProperty(p, 'value', {get: () => now, set(v) { now = v; p.told.push([context.currentTime, v]); }}); for (const name of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime']) p[name] = v => { assert.ok(Number.isFinite(v), `${name} ${v}`); now = v; p.told.push([context.currentTime, v]); return p; }; p.cancelScheduledValues = () => p; return p; };
    const node = (...params) => { const n = {connect: to => to, disconnect() {}, start() {}, stop() {}, setPeriodicWave() {}}; for (const p of params) n[p] = param(); return n; };
    for (const [name, ...params] of [['Gain', 'gain'], ['DynamicsCompressor', 'threshold', 'ratio', 'attack', 'release', 'knee'], ['Delay', 'delayTime'], ['Convolver'], ['BiquadFilter', 'frequency', 'Q'], ['Oscillator', 'frequency'], ['StereoPanner', 'pan']]) context[`create${name}`] = () => node(...params);
    context.createPeriodicWave = () => ({}); context.createBuffer = (channels, length, sampleRate) => sheet(length / sampleRate, sampleRate, channels);
    context.createBufferSource = () => { const n = node('playbackRate'); n.start = () => { if (n.loop) { n.began = context.currentTime; n.first = n.playbackRate.value; n.playbackRate.told.length = 0; context.loops.push(n); } }; n.stop = at => { n.ends = at; }; return n; };
    return context;
}
function sheet(duration, sampleRate = RATE, numberOfChannels = 1) { const x = new Float32Array(Math.max(1, Math.ceil(duration * sampleRate))); x[1] = 1; return {duration, sampleRate, numberOfChannels, length: x.length, getChannelData: () => x, copyToChannel() {}}; }
/* Files that are there at once. */
global.window = global.window || {}; window.OfflineAudioContext = function () { this.decodeAudioData = (d, done) => done(sheet(150)); };
global.fetch = async () => ({ok: true, arrayBuffer: async () => new ArrayBuffer(8)});
const Samples = require('../js/arcade-samples.js'), Music = require('../js/shooter-music.js');
const cents = (a, b) => 1200 * Math.abs(Math.log2(a / b)), settle = async () => { for (let i = 0; i < 40; i++) await new Promise(setImmediate); };

const FRAMES = {even: () => 1 / 60, '30 a second': () => 1 / 30, uneven: (() => { let s = 4242; return () => 0.016 + 0.034 * ((s = s * 48271 % 2147483647) / 2147483647); })(), 'with stops of the page': (() => { let n = 0; return () => ++n % 90 ? 1 / 60 : 0.35; })()};
async function play(stage, {seconds = 60, frame = FRAMES.even, latency = 0, turns = [], rest = null, each = null} = {}) {
    const context = desk({latency}), music = Music.create(context, {}, Samples), game = core.createGame({data, difficulty: 'drift', seed: 5, start: stage, practice: true}), pilot = pilots.create({fuses: false}), waits = [...turns]; let spare = 0;
    const cueOf = () => { const world = data.WORLDS.find(w => w.id === game.stage.world); return game.stage.kind === 'boss' ? game.stage.final ? 'final' : world.bossMusic : world.music; };
    music.cue(cueOf()); await settle();
    while (context.currentTime < seconds) {
        const passed = frame(), t = context.currentTime += passed; spare += Math.min(0.1, passed); let steps = 0; while (spare >= STEP - 1e-6) { spare -= STEP; steps++; }
        if (waits.length && t >= waits[0][0]) game.begin(waits.shift()[1], true);
        if (rest && t > rest[0] && t < rest[1]) { music.sync(game.beat, game.bpm, false); continue; }
        const pulse = music.pulse; for (let i = 0; i < steps; i++) { const input = pilot.fly(game); input.pulse = pulse === null ? null : pulse - (steps - 1 - i) * STEP * game.bpm / 60; game.lives = 99; game.step(input); }
        if (['done', 'over'].includes(game.state)) game.begin(game.stage.id); game.drain(); const before = music.samples.music.playing?.name; music.cue(cueOf()); if (!music.samples.music.ready(Music.loopOf(cueOf()).file)) await settle(); music.sync(game.beat, game.bpm, true); each?.(t, game, music, context, before);
    }
    return {context, music, game};
}

for (const [name, frame] of Object.entries(FRAMES)) test(`60 seconds with frames that are ${name}: every piece keeps its pitch, through a pause and a boss`, async () => {
    let far = 0, since = 0, last = '', looks = 0; const heard = new Set();
    const {context} = await play('2-1', {frame, turns: [[24, '2-B'], [50, '3-1']], rest: [40, 42], each(t, game, music) {
        const now = music.samples.music.playing; heard.add(now?.name); if (now?.name !== last) { last = now?.name; since = t; }
        const pulse = music.pulse; if (t - since > 4 && pulse !== null && t > 46 | t < 40) { looks++; far = Math.max(far, Math.abs(pulse - game.beat) * 60 / game.bpm); }
    }});
    assert.ok(['void/w2', 'void/boss', 'void/w3'].every(n => heard.has(n)), [...heard].join()); assert.ok(looks > 100);
    assert.ok(context.loops.length >= 4 && context.loops.length <= 5, `${context.loops.length} starts: one for each scene and one after the pause`);
    for (const loop of context.loops) for (const [at, rate] of loop.playbackRate.told) assert.ok(cents(rate, loop.first) < 0.01, `${cents(rate, loop.first).toFixed(1)} cents at ${at.toFixed(1)} s`);
    if (name !== 'with stops of the page') assert.ok(far < 0.045, `the game is ${(far * 1000).toFixed(0)} ms from the music it keeps time with`);
});

test('after a stop of the page the game finds the beat of the music again', async () => {
    let n = 0, worst = 0; await play('2-1', {seconds: 30, frame: () => ++n === 600 ? 1.7 : 1 / 60, each(t, game, music) { if (t > 18) worst = Math.max(worst, Math.abs(music.pulse - game.beat) * 0.5); }});
    assert.ok(worst < 0.02, `${worst}`);
});

test('a shot counts as on the beat when the beat is heard, also through slow headphones', () => {
    for (const early of [0, 0.3]) {
        const game = core.createGame({data, difficulty: 'drift', seed: 5, start: '2-1', practice: true}); game.timer = 0;
        const still = {move: 0, climb: 0, drag: 0, lift: 0, fire: false, tap: false, shift: false}; while (game.state !== 'play') game.step(still);
        const shoot = pulse => { game.ship.cool = 0; for (const s of game.shots) s.on = false; game.step({...still, tap: true, fire: true, pulse}); return game.shots.some(s => s.on && s.beat); };
        const base = Math.ceil(game.beat) + 4; assert.ok(shoot(base + 0.02), 'on what is heard'); assert.ok(shoot(base + 0.97), 'a little before'); assert.ok(!shoot(base + 0.4 + early), 'between two beats');
    }
});

test('the beat that is heard is later than the one that is sent out, by what the headphones need', async () => {
    let gap = 0; await play('2-1', {seconds: 20, latency: 0.2, each(t, game, music) { const p = music.samples.music.playing; if (t > 12) gap = p.place - (music.pulse * 0.5) % 16; }});
    assert.ok(Math.abs(gap - 0.2) < 0.005, `${gap}`);
});

test('only what can be seen pulls at the tape of the last one, and it comes back to speed', async () => {
    const context = desk(), music = Music.create(context, {}, Samples), rates = []; music.cue('last'); await settle();
    const run = seconds => { rates.length = 0; for (let i = 0; i < seconds * 60; i++) { context.currentTime += 1 / 60; music.sync(0, 80, true); rates.push(music.samples.music.playing.rate); } };
    run(60); assert.equal(Math.max(...rates), Math.min(...rates), 'steady while nothing happens');
    for (let i = 0; i < 60; i++) music.sound('feed', i / 60); run(5); assert.equal(Math.min(...rates), 1, 'feeding it only muffles it');
    for (const [type, value] of [['starve'], ['bossPhase', 1], ['hush', 1]]) { music.sound(type, value); run(5); assert.ok(Math.min(...rates) < 0.7, `${type} drags it down: ${Math.min(...rates)}`); assert.ok(cents(rates.at(-1), 1) < 3, `${type}: back to speed`); }
});

test('the maze: a world and a boss have one speed each, level 256 skips, the last one is dragged only by what happens', async () => {
    const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), context = desk(), ticks = [], box = {window: {ArcadeSamples: Samples, MazeLevels: require('../js/maze-levels.js'), ArcadeTakes: require('../js/arcade-takes.js')}, setInterval: run => ticks.push(run), clearInterval() { ticks.length = 0; }, Math, Object, Set};
    const sound = {context, exit: {}, art: 'flesh', live: true, wake() {}, play() {}, ambient() {}, mood() {}, hush() {}, note() {}};
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/maze-recordings.js'), 'utf8'), box); box.window.addMazeRecordings(sound);
    const run = seconds => { for (let i = 0; i < seconds * 20; i++) { context.currentTime += 0.05; ticks.forEach(t => t()); } }, told = () => context.loops.at(-1).playbackRate.told;
    for (const [name, how] of [['flesh'], ['flesh', {boss: true}], ['house', {boss: true}], ['ice'], ['theme']]) { sound.ambient(name, how); await settle(); run(20); assert.equal(told().length, 0, name); }
    sound.ambient('glitch'); await settle(); run(10); assert.ok(told().length > 3, 'level 256 skips');
    sound.ambient('hollow', {last: true}); await settle(); run(30); assert.equal(told().length, 0, 'steady'); sound.play('doubt'); run(5); assert.ok(Math.min(...told().map(t => t[1])) < 0.7); assert.ok(cents(told().at(-1)[1], 1) < 3);
});

/* Without music that can be followed the game has to run by itself, and exactly as fast. */
async function alone(spoil, seconds = 40) {
    const context = desk(), music = Music.create(context, {}, Samples), game = core.createGame({data, difficulty: 'drift', seed: 5, start: '2-1', practice: true}), pilot = pilots.create({fuses: false}); let real = 0, before = 0, least = 1; const now = performance.now;
    try {
        performance.now = () => real * 1000; music.cue('w2'); await settle();
        for (let f = 0; f < seconds * 60; f++) {
            real += 1 / 60; const {playing = true, ticks = true} = spoil(real, context) || {}; if (ticks) context.currentTime += 1 / 60;
            const pulse = playing ? music.pulse : null; for (let i = 0; i < 2; i++) { const input = pilot.fly(game); input.pulse = pulse === null ? null : pulse - (1 - i) * STEP * game.bpm / 60; game.lives = 99; before = game.beat; game.step(input); if (!['done', 'over'].includes(game.state)) least = Math.min(least, game.beat - before); }
            if (['done', 'over'].includes(game.state)) game.begin(game.stage.id); game.drain(); music.sync(game.beat, game.bpm, playing);
        }
    } finally { performance.now = now; }
    return {game, music, least, off: game.time / real - 1, beats: game.beat / (real * game.bpm / 60) - 1};
}
for (const [name, spoil] of Object.entries({
    'is muted': () => ({playing: false}), 'is muted now and then': t => ({playing: t % 7 < 4}), 'stands still': t => ({ticks: t < 5}), 'stands still for a while': t => ({ticks: t < 5 || t > 12}),
    'is asleep': (t, context) => { context.state = t > 5 ? 'suspended' : 'running'; return {ticks: t < 5}; }
})) test(`sound that ${name} neither slows the game nor takes its beat back`, async () => {
    const {least, off, beats} = await alone(spoil); assert.ok(least > 0, `a step of ${least} beats`); assert.ok(Math.abs(off) < 0.001, `${off}`); assert.ok(Math.abs(beats) < 0.01, `${beats}`);
});

test('a recording that cannot be had leaves the game its own time', async () => {
    const fetched = global.fetch; let there = false; global.fetch = async url => { if (!there && /w2/.test(url)) throw new Error('not there'); return fetched(url); };
    try { const {least, beats, music} = await alone(() => ({})); assert.equal(music.pulse, null, 'what fills in is not followed'); assert.ok(least > 0); assert.ok(Math.abs(beats) < 0.001, `${beats}`); } finally { global.fetch = fetched; }
});

test('a piece that filled in for another and is then wanted itself plays on, and the game learns where it is', async () => {
    const fetched = global.fetch, context = desk(), {bossMusic, bpm} = data.WORLDS.find(w => w.id === 'w2'); global.fetch = async url => { if (/boss/.test(url)) throw new Error('not there'); return fetched(url); };
    try {
        const music = Music.create(context, {}, Samples); music.samples.music.want(['void/w2']); await settle(); music.cue(bossMusic); await settle(); let beat = 7.3; const go = n => { while (n--) { context.currentTime += 1 / 60; beat += bpm / 3600; music.sync(beat, bpm, true); } };
        go(100); const first = music.samples.music.playing.name; assert.equal(music.pulse, null, 'a guest is not followed');
        if (first === 'void/w2') { music.cue('w2'); go(2); assert.equal(context.loops.length, 1, 'nothing starts again'); const {place} = music.samples.music.playing, off = (place * bpm / 60 - music.pulse) % 4; assert.ok(Math.min(Math.abs(off), 4 - Math.abs(off)) < 0.01, `${off}`); assert.ok(Math.abs(music.pulse - beat) <= 2.1); } else assert.fail(first);
    } finally { global.fetch = fetched; }
});

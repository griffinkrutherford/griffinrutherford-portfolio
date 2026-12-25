/* A game of Kaleidovoid with ears but without a loudspeaker: an audio context that only counts. Used by shooter-sounds.test.cjs. Usage: node tests/shooter-sounds.cjs [difficulty] prints every stage. */
const {core, data} = require('./shooter-sim.cjs'), pilots = require('../js/shooter-pilot.js'), Ears = require('../js/shooter-ears.js');

function silent() {
    const context = {currentTime: 0, sampleRate: 44100, nodes: 0, started: [], worst: 0};
    const param = () => ({value: 1, setValueAtTime(v) { if (!Number.isFinite(v)) throw new Error('a number out of this world'); }, linearRampToValueAtTime(v) { if (!Number.isFinite(v)) throw new Error('a number out of this world'); }, setTargetAtTime(v) { if (!Number.isFinite(v)) throw new Error('a number out of this world'); }, cancelScheduledValues() {}});
    const node = more => { context.nodes++; const n = {connect: to => to, disconnect() { context.nodes--; }, ...more}; return n; };
    context.createGain = () => node({gain: param()}); context.createStereoPanner = () => node({pan: param()});
    context.createDynamicsCompressor = () => node({threshold: param(), ratio: param(), attack: param(), release: param(), knee: param()});
    context.createBuffer = (n, length, rate) => ({length, duration: length / rate, copyToChannel(d) { this.data = d; }});
    context.createBufferSource = () => node({playbackRate: param(), start(at, from = 0) { context.started.push({at, from, rate: this.playbackRate.value, buffer: this.buffer}); }, stop() {}});
    return context;
}
/* Plays a stage and writes down every sound: when, which, for whom. */
function listen(id, difficulty, {seed = 5, limit = 90, wings = [], kinds = [], every = 9, key = () => 62, each = null, fps = 60} = {}) {
    const context = silent(), ears = Ears.create(context, {}, {key: () => key(context.currentTime)}), game = core.createGame({data, difficulty, seed, start: id, practice: true, wings}), pilot = pilots.create({fuses: true}), log = [];
    const {play} = ears; let next = 1, n = 0; game.lives = 99;
    for (ears.hear(null); !ears.idle;) ears.work(50);
    while (context.currentTime < limit && game.state !== 'done' && game.state !== 'over') {
        context.currentTime += 1 / fps; for (let i = 0; i < core.STEP ** -1 / fps - 0.01; i++) game.step(pilot.fly(game));
        if (kinds.length && context.currentTime > next) { next += every; game.take(kinds[n++ % kinds.length]); }
        const events = []; for (let i = 0; i < game.eventCount; i++) { const e = game.events[i]; events.push(e.type); ears.takes(e.type); }
        const before = context.started.length; ears.hear(game); each?.(game, ears, context, events, context.started.length - before); game.drain();
    }
    return {context, ears, game, log};
}
module.exports = {silent, listen, core, data, Ears};
if (require.main === module) for (const difficulty of [process.argv[2] || 'abyss']) for (const stage of data.STAGES) {
    let most = 0, recent = []; const {ears, context} = listen(stage.id, difficulty, {wings: ['star+crab', 'moth+bell'], kinds: ['prism', 'bloom', 'comet', 'tide', 'lantern', 'echo'], each(g, e, c, ev, started) { recent = recent.filter(x => x > c.currentTime - 1); for (let i = 0; i < started + ev.length; i++) recent.push(c.currentTime); most = Math.max(most, recent.length); }});
    console.log(stage.id.padEnd(6), stage.kind.padEnd(9), `${ears.stats.played} played, ${ears.stats.dropped} dropped, ${ears.stats.missed} missed, at once ${ears.stats.most}, in a second ${most}`, [...ears.stats.late].join(' ').slice(0, 160));
}

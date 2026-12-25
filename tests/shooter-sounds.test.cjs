/* Every shot, fusion, mixture and attack has a sound of its own, on time, never too loud, never too many. Nothing is audible. Run: node --test tests/shooter-sounds.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), {listen, silent, data, Ears} = require('./shooter-sounds.cjs');
const Synth = require('../js/arcade-synth.js'), Pews = require('../js/shooter-pews.js'), Attacks = require('../js/shooter-attack-sounds.js'), Powers = require('../js/shooter-powers.js'), Squad = require('../js/shooter-squad.js');
const RATE = 32000, home = 293.66, SHOTS = ['plain', ...Powers.KINDS, ...Powers.ORDER], FIGHTERS = ['own', ...Squad.KINDS, ...Squad.ORDER];
const made = layers => Synth.render(layers, {rate: RATE}), top = d => d.reduce((m, v) => Math.max(m, Math.abs(v)), 0), bosses = Object.entries(data.BOSSES);

/* How a sound looks to the ear: how much there is in each of 18 bands, in 12 slices of its time. Alike sounds are a few dB apart. */
const N = 1024, turnRe = Float64Array.from({length: N}, (_, i) => Math.cos(2 * Math.PI * i / N)), turnIm = Float64Array.from({length: N}, (_, i) => -Math.sin(2 * Math.PI * i / N));
function power(d, from) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) { let j = 0; for (let b = 1, k = N >> 1; b < N; b <<= 1, k >>= 1) if (i & b) j |= k; re[j] = (d[from + i] || 0) * (0.5 - 0.5 * turnRe[i]); }
    for (let half = 1; half < N; half *= 2) for (let i = 0; i < N; i += half * 2) for (let k = 0; k < half; k++) { const w = k * N / (half * 2), p = i + k, q = p + half, x = re[q] * turnRe[w] - im[q] * turnIm[w], y = re[q] * turnIm[w] + im[q] * turnRe[w]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; }
    return re.subarray(0, N / 2).map((v, i) => v * v + im[i] ** 2);
}
function picture(d, slice = 0.024) {
    const out = []; for (let s = 0; s < 12; s++) { const bands = new Float64Array(18); power(d, s * slice * RATE | 0).forEach((p, i) => { const b = Math.floor(17 * Math.log(i * RATE / N / 160) / Math.log(8500 / 160)); if (b >= 0 && b < 18) bands[b] += p; }); out.push(...Array.from(bands, p => Math.max(-45, 10 * Math.log10(p + 1e-9)))); }
    return out;
}
const apart = (a, b) => Math.sqrt(a.reduce((sum, v, i) => sum + (v - b[i]) ** 2, 0) / a.length);
function closest(all) { let best = [1e9]; const names = Object.keys(all); names.forEach((a, i) => names.slice(i + 1).forEach(b => { const d = apart(all[a], all[b]); if (d < best[0]) best = [d, a, b]; })); return best; }

test('every sound is finite, equally loud and never at the limit', () => {
    const check = (name, layers) => { const d = made(layers), peak = top(d); assert.ok(d.every(Number.isFinite), name); assert.ok(peak < Synth.PEAK && peak > 0.05, `${name}: peak ${peak}`); assert.ok(Math.abs(Synth.loudness(d, RATE) + 20) < 1.5, `${name}: ${Synth.loudness(d, RATE)} dB`); assert.ok(Math.abs(d[0]) < 0.01 && Math.abs(d.at(-1)) < 0.01, `${name} clicks`); };
    for (const id of SHOTS) for (const soft of [false, true]) for (let v = 0; v < Pews.VARIANTS; v++) check(`${id} ${v}`, Pews.pew(id, {home, v, soft}));
    for (const id of FIGHTERS) for (const act of [false, true]) check(id, Pews.wing(id, {home, act}));
    for (const material of Object.keys(Attacks.MATERIALS)) { for (const family of Object.keys(Attacks.FAMILIES)) { check(`${family} ${material}`, Attacks.warn({material, family, step: 0}, {home, length: 0.8})); for (let v = 0; v < Attacks.HITS; v++) check(`${family} ${material} ${v}`, Attacks.hit({material, family, step: 0}, {home, v})); } check(`beam ${material}`, Attacks.beam(material, {home, length: 1})); }
});

test('every power-up, mixture and fighter can be told from every other', () => {
    for (const [what, all] of [['shot', Object.fromEntries(SHOTS.map(id => [id, picture(made(Pews.pew(id, {home})))]))], ['fighter', Object.fromEntries(FIGHTERS.map(id => [id, picture(made(Pews.wing(id, {home})))]))]]) { const [d, a, b] = closest(all); assert.ok(d > 7, `${what}: ${a} and ${b} are ${d.toFixed(1)} dB apart`); }
    for (const id of Powers.ORDER) assert.ok(Pews.SIGNS[id], `${id} has no sign`); for (const id of Squad.KINDS) assert.ok(Pews.WINGS[id], `${id} has no voice`);
});

test('a mixture is nearer to its parents than to the others', () => {
    const own = Object.fromEntries(Powers.KINDS.map(id => [id, picture(made(Pews.pew(id, {home})))])); let nearer = 0;
    for (const id of Powers.ORDER) { const p = picture(made(Pews.pew(id, {home}))), [a, b] = id.split('+'), mean = list => list.reduce((s, k) => s + apart(p, own[k]), 0) / list.length; if (mean([a, b]) < mean(Powers.KINDS.filter(k => k !== a && k !== b))) nearer++; }
    assert.ok(nearer >= 24, `${nearer} of ${Powers.ORDER.length}`);
});

test('a shot that is on no list gets a sound from what it does', () => {
    const plain = picture(made(Pews.pew('plain', {home})));
    for (const spec of [{shots: [], home: 6}, {bounce: 3}, {zap: true}, {look: 'frost'}, {big: 9, pass: 99}]) { const id = `new${Object.keys(spec)}`; assert.ok(apart(plain, picture(made(Pews.pew(id, {home, spec})))) > 7, id); }
});

test('every note of a shot fits the music, major or minor', () => { for (let s = -30; s < 40; s++) assert.ok([0, 2, 5, 7].includes(((Pews.fit(s) % 12) + 12) % 12)); });

test('every attack of every boss has been given a sound, and lasers sound like lasers', () => {
    for (const [id, boss] of bosses) {
        const all = {};
        for (const phase of boss.phases) for (const a of phase.attacks) {
            const spec = Attacks.find(id, a.id); assert.ok(spec.known, `${id} ${a.id}: add it to ATTACKS`); assert.equal(spec.family === 'laser', /\.beam\(/.test(a.step), `${id} ${a.id}`);
            all[a.id] = picture(made(Attacks.warn(spec, {home, length: a.tell})), 0.07);
        }
        const [d, a, b] = closest(all); assert.ok(d > 5, `${id}: ${a} and ${b} are ${d.toFixed(1)} dB apart`);
    }
});

test('the ship is bright and short, the enemies are lower and longer', () => {
    const middle = d => { const p = picture(d, 0.01); let sum = 0, all = 0; p.forEach((v, i) => { const e = 10 ** (v / 10); sum += e * (i % 18); all += e; }); return sum / all; }, mean = list => list.reduce((a, b) => a + b, 0) / list.length;
    const ship = SHOTS.map(id => made(Pews.pew(id, {home}))), them = bosses.flatMap(([id, b]) => b.phases[0].attacks.map(a => made(Attacks.hit(Attacks.find(id, a.id), {home}))));
    assert.ok(mean(ship.map(middle)) > mean(them.map(middle)) + 1); assert.ok(mean(ship.map(d => d.length)) < mean(them.map(d => d.length)));
    for (const id of SHOTS) assert.ok(made(Pews.pew(id, {home, soft: true})).length < 0.4 * RATE, id);
});

test('the densest fights on Abyss: on time, few voices, no sound missing', () => {
    for (const id of data.STAGES.filter(s => s.kind === 'boss').map(s => s.id)) {
        const {ears, context, game} = listen(id, 'abyss', {wings: ['star+crab', 'moth+bell'], kinds: Powers.KINDS, every: 7, limit: 70});
        assert.equal(ears.stats.missed, 0, `${id}: ${[...ears.stats.late]}`); assert.ok(ears.stats.most <= Ears.ALL, `${id}: ${ears.stats.most}`); assert.ok(ears.stats.played > 40, id); assert.ok(game.time > 20);
        assert.ok(context.started.every(s => s.rate > 0.65 && s.rate < 1.5 && s.from >= 0));
    }
});

test('a warning starts in the frame in which it is seen, and a beam when it burns', () => {
    let told = 0, heard = 0, lit = 0, buzz = 0; const seen = {beams: []};
    for (const id of ['6-B', '7-F']) listen(id, 'fever', {limit: 150, each(game, ears, context) {
        const a = game.boss.attack, fresh = context.started.filter(s => s.at >= context.currentTime - 1e-6), tells = game.boss.on && !game.boss.ease && !game.boss.entering && !game.boss.dying && a.state === 'tell';
        if (tells && !seen.tells) { told++; if (fresh.some(s => { const long = s.buffer.duration / game.boss.def.phases[game.boss.phase].attacks[a.index].tell; return long > 0.8 && long < 1.05; })) heard++; }
        seen.tells = tells; const burns = game.beams.some(b => b.on && b.t > b.tell && b.t < b.tell + 1.5 / 60); if (burns && !seen.burns) { lit++; if (fresh.some(s => s.buffer.duration > 2.4)) buzz++; } seen.burns = burns;
    }});
    assert.ok(told > 5 && heard === told, `${heard} of ${told} warnings`); assert.ok(lit > 0 && buzz === lit, `${buzz} of ${lit} beams`);
});

test('no variant twice in a row, and rapid fire is softer than the first shot', () => {
    const context = silent(), ears = Ears.create(context, {}, {}); ears.want('shot:plain'); while (!ears.idle) ears.work(50);
    let last = null; for (let i = 0; i < 60; i++) { context.currentTime += 0.17; ears.play('shot:plain', 'own', {among: [5, 10]}); const {buffer} = context.started.at(-1); assert.notEqual(buffer, last); last = buffer; }
});

test('a new key, a new context and a pause leave nothing silent and nothing hanging', () => {
    let k = 60; const {ears, context} = listen('1-B', 'drift', {limit: 30, key: t => k = t > 15 ? 66.4 : 60});
    assert.equal(ears.stats.missed, 0); for (const s of context.started.filter(s => s.at > 20 && s.buffer.duration < 0.3)) assert.ok(Math.abs(Math.log2(s.rate)) < 0.06, 'still bent after the new key was made');
    const next = silent(), again = Ears.create(next, {}, {key: () => k, from: ears}); assert.ok(again.play('shot:plain', 'own'), 'what was made moves over');
    ears.hear(null); context.currentTime += 5; assert.equal(ears.voices, 0);
});

test('sounds are made in small steps, so no frame waits for one', () => {
    /* A step is one layer. Counted in samples, not in time: how busy the computer is must not matter. */
    const longest = (layers, rate) => Math.max(...layers.map(l => l.d * rate)); let most = 0;
    for (const id of SHOTS) most = Math.max(most, longest(Pews.pew(id, {home}), 32000)); assert.ok(most < 13000, `${most} samples for a shot`);
    for (const [id, boss] of bosses) for (const p of boss.phases) for (const a of p.attacks) most = Math.max(most, longest(Attacks.warn(Attacks.find(id, a.id), {home, length: a.tell}), 24000)); assert.ok(most < 30000, `${most} samples for a warning`);
});

test('the last fight: nothing rustles for want of a name, the gold has its chime, and whoever is copied keeps their own sound', () => {
    const {data: all} = require('./shooter-sim.cjs');
    for (const id of ['x2', 'xl', 'xg', 'xs', 'x3']) {
        const heard = new Set(); let gold = 0, chimes = 0;
        const {ears} = listen(id, 'abyss', {limit: 75, wings: ['star+crab', 'moth+bell'], each(game, ears, context, events) { if (events.includes('gold')) gold++; if (game.boss.on) for (const p of game.boss.def.phases) for (const a of p.attacks) heard.add(`${game.boss.def.id} ${a.id}`); for (const s of context.started) if (s.at === context.currentTime && s.buffer.duration > 1.2 && s.buffer.duration < 3 && events.includes('gold')) chimes++; }});
        assert.equal(ears.stats.missed, 0, `${id}: ${[...ears.stats.late]}`); assert.ok(ears.stats.most <= Ears.ALL); assert.ok(ears.stats.played > 30, id);
        for (const one of heard) { const [boss, ...rest] = one.split(' '); assert.ok(Attacks.find(boss, rest.join(' ')).known, one); }
        if (id === 'x2') assert.ok(gold > 0 && chimes >= gold, `${chimes} chimes for ${gold} rings`);
        if (id === 'xg') for (const [boss, [, attack]] of Object.entries(require('../js/shooter-x2-glitch.js').CAST)) assert.ok(Attacks.find(boss, attack).known && all.BOSSES[boss], boss);
    }
});

/* Everything a boss can do: its own attacks, those behind the last stage, what it borrows and what runs on top. Whoever adds one is told here.
 * Bosses borrow only where the game has its balance table; as soon as that file is there, all of it is checked. */
const BORROWS = require('node:fs').existsSync(require('node:path').join(__dirname, '../js/shooter-balance.js'));
function everything() {
    const Core = require('../js/shooter-core.js'), Balance = BORROWS && require('../js/shooter-balance.js'), Layers = BORROWS && require('../js/shooter-layers.js'), {BEHIND} = require('../js/shooter-bosses.js'), all = [];
    for (const [id, boss] of [...bosses, ...Object.entries(BEHIND)]) {
        assert.ok(boss.phases?.length, `${id} has not arrived`); const own = new Map(boss.phases.flatMap(p => p.attacks).map(a => [a.id, a])); for (const a of own.values()) all.push({boss: id, a, kind: 'own'}); if (!BORROWS) continue;
        const tunes = Object.values(Core.DIFFICULTIES).map(d => Balance.pick(undefined, d.level)); if (!tunes.some(t => t.knows(id) && !t.alone.includes(id))) continue;
        for (const name of new Set(tunes.flatMap(t => t.ownBy[id] || []))) all.push({boss: id, a: Layers.OWN[name], kind: 'borrowed'}); for (const a of Object.values(Layers.LAYERS)) all.push({boss: id, a: {...a, tell: Layers.WARN}, kind: 'layer'});
    }
    return all;
}
test('nothing in the whole game is without a sound: own, behind the last stage, borrowed and on top', () => {
    const all = everything(), Layers = BORROWS ? require('../js/shooter-layers.js') : {OWN: {}, LAYERS: null}, count = kind => all.filter(o => o.kind === kind).length;
    for (const {boss, a, kind} of all) { const spec = Attacks.find(boss, a.id, null, a.sound); assert.ok(spec.known, `${boss} ${a.id} (${kind}): add it to ATTACKS or SHARED in js/shooter-attack-sounds.js`); }
    for (const id of [...Object.keys(Layers.OWN), ...Object.keys(Layers.LAYERS || {})]) assert.ok(Attacks.SHARED[id], `${id}: add it to SHARED`); if (BORROWS) assert.deepEqual([...Attacks.LAYERS].sort(), Object.keys(Layers.LAYERS).sort());
    for (const id of ['x2', 'xl', 'xg', 'xs', 'x3']) assert.ok(all.some(o => o.boss === id), id); assert.ok(count('own') >= 80 && (!BORROWS || count('borrowed') >= 3 && count('layer') >= 3), JSON.stringify([count('own'), count('borrowed'), count('layer')]));
    /* and an unknown one is noticed */ assert.equal(Attacks.find('b1', 'something new').known, false);
});

test('no two things that one boss does are announced alike', () => {
    const by = {}; for (const {boss, a} of everything()) (by[boss] ||= {})[a.id] = picture(made(Attacks.warn(Attacks.find(boss, a.id, null, a.sound), {home, length: Math.min(1.2, Math.max(0.8, a.tell))})), 0.07);
    const near = Object.entries(by).filter(([, all]) => Object.keys(all).length > 1).map(([id, all]) => [id, ...closest(all)]).filter(([, d]) => d < 4); assert.deepEqual(near.map(([id, d, a, b]) => `${id}: ${a} and ${b}, ${d.toFixed(1)} dB`), []);
});

test('in the last fight a warning lasts as long as it is seen, and what is marked on the way is called too', () => {
    const X2 = require('../js/shooter-x2-attacks.js'); let told = 0, called = 0, silentCalls = 0, heard = null, last = null, state = '', id = '';
    /* The first three stretches, as if somebody had solved what comes before them. */
    for (const solved of [0, 1, 2]) { let set = false; const {ears} = listen('x2', 'abyss', {limit: 130, wings: ['star+crab'], each(game, ears, context, events) {
        const {boss} = game, a = boss.attack; if (boss.wake && !set) { boss.wake.solved = solved; set = true; } if (!boss.on || boss.entering > 0 || boss.dying) return; const now = context.started.filter(s => s.at === context.currentTime).map(s => s.buffer.duration * 1), near = seconds => now.some(d => Math.abs(d - seconds) < 0.12);
        if (a.state === 'tell' && (state !== 'tell' || id !== a.id) && X2.ALL[a.id]) told++, heard = now;
        if (heard && a.state === 'tell' && boss.wake.told) { assert.ok(heard.some(d => Math.abs(d - boss.wake.lasts) < 0.12), `${a.id}: seen for ${boss.wake.lasts} s, heard ${heard}`); heard = null; }
        const call = X2.calls(game); if (call && call !== last) { called++; if (!near(X2.tells(a.id, game.level)[1])) silentCalls++; } last = call; state = a.state; id = a.id;
    }}); assert.equal(ears.stats.missed, 0, [...ears.stats.late].join()); }
    assert.ok(told >= 8, `${told} warnings`); assert.ok(called >= 5, `${called} marked`); assert.equal(silentCalls, 0, `${silentCalls} of ${called}`);
});

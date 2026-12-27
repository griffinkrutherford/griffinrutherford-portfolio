/* How loud music and effects are, without a page: what is kept, what comes back, how even the steps are, and what the shooter's desk makes of it.
   Run: node --test tests/arcade-volume.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), {create, loudness, paced, KEY} = require('../js/arcade-volume.js');
const shelf = (first = {}) => { const kept = new Map(Object.entries(first)); return {kept, getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v))}; };
const made = (box = shelf(), clock = {t: 0}) => ({box, clock, volume: create(() => box, null, () => clock.t)});

test('nothing chosen yet: exactly as loud as it was made', () => { const {volume} = made(); for (const kind of ['music', 'effects']) { assert.equal(volume.gain(kind), 1); assert.equal(volume.text(kind), '10 of 10'); } });
test('every step is heard as the same step', () => {
    // What is heard grows with the power of the sound to the 0.3, or with its height to the 0.6.
    const heard = Array.from({length: 11}, (_, n) => loudness(n) ** .6); for (let n = 1; n <= 10; n++) assert.ok(Math.abs(heard[n] - heard[n - 1] - .1) < 1e-9, `step ${n}`);
    assert.equal(loudness(0), 0); assert.equal(loudness(10), 1);
});
test('a pull down to nothing and on again: back where it stood, not where it passed', () => {
    const {volume, clock} = made(); volume.set('music', 7); clock.t = 5000; for (let n = 6; n >= 0; n--) { clock.t += 60; volume.set('music', n); }
    assert.equal(volume.on('music'), false); assert.equal(volume.gain('music'), 0); assert.equal(volume.text('music'), 'Off'); volume.turn('music'); assert.equal(volume.at('music'), 7); assert.equal(volume.gain('music'), loudness(7));
    volume.turn('music'); assert.equal(volume.at('music'), 7, 'the slider stays where it is'); assert.equal(volume.gain('music'), 0); volume.set('music', 6); assert.ok(volume.on('music'), 'moved, it is on again'); assert.equal(volume.gain('effects'), 1, 'the other one is left alone');
});
test('kept for the next visit and for the other game; the mute of old is not touched', () => {
    const {volume, box} = made(shelf({mazeMuted: 'true'})); volume.set('music', 3); volume.turn('effects'); const next = made(box).volume;
    assert.equal(next.at('music'), 3); assert.equal(next.on('effects'), false); next.turn('effects'); assert.equal(next.at('effects'), 10); assert.equal(box.kept.get('mazeMuted'), 'true');
});
test('anything may be written there, and nothing may be', () => {
    for (const wrong of ['', 'null', '7', '[]', '{"music":4}', '{"music":{"at":99,"on":"x","last":-1}}', '{"music":{"at":2.5}}', '{oh']) { const {volume} = made(shelf({[KEY]: wrong})); assert.equal(volume.gain('music'), 1, wrong); }
    const none = () => { throw new Error('blocked'); }, volume = create(none, null, () => 0); volume.set('music', 4); volume.turn('effects'); assert.equal(volume.at('music'), 4); assert.equal(volume.gain('effects'), 0);
    const zero = made(shelf({[KEY]: '{"music":{"at":0,"on":true,"last":6}}'})).volume; assert.equal(zero.on('music'), false); zero.turn('music'); assert.equal(zero.at('music'), 6);
});
test('whoever listens is told, once for each change', () => { const {volume} = made(), told = [], end = volume.watch(kind => told.push(kind)); volume.set('music', 10); volume.set('music', 9); volume.turn('effects', false); volume.turn('effects', false); end(); volume.set('music', 1); assert.deepEqual(told, ['music', 'effects']); });
test('another tab of the page changes this one too', () => { const box = shelf(), page = {}; page.addEventListener = (type, run) => { page[type] = run; }; const volume = create(() => box, page, () => 0); create(() => box, null, () => 0).set('music', 2); assert.equal(volume.at('music'), 10); page.storage({key: KEY}); assert.equal(volume.at('music'), 2); });
test('an example is heard at once, seldom, and once more at the end', async () => { let runs = 0; const play = paced(() => runs++, 40); for (let i = 0; i < 9; i++) play(); assert.equal(runs, 1); await new Promise(r => setTimeout(r, 90)); assert.equal(runs, 2); });

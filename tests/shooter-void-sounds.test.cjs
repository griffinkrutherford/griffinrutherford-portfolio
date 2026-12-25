/* Void does many things under one attack: each has its own warning and attack, heard for as long as the warning is seen. Run: node --test tests/shooter-void-sounds.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict'), {listen} = require('./shooter-sounds.cjs');
const Synth = require('../js/arcade-synth.js'), Attacks = require('../js/shooter-attack-sounds.js'), {ACTS, KEYS, WARN} = require('../js/shooter-x2-void-acts.js');

test('every act of Void has a sound of its own', () => {
    assert.deepEqual(Object.keys(Attacks.VOID).sort(), [...KEYS].sort());
    const seen = new Set();
    for (const id of Object.keys(ACTS)) {
        const spec = Attacks.find('x3', id), [material, family, , seconds] = Attacks.VOID[id];
        assert.ok(spec.known && Attacks.MATERIALS[material] && Attacks.FAMILIES[family], id); seen.add(`${material} ${family}`);
        const d = Synth.render(Attacks.warn(spec, {home: 294, length: seconds}), {rate: 24000}); assert.ok(d.every(Number.isFinite) && Math.abs(d.length / 24000 - seconds) < 0.7, `${id}: ${d.length / 24000} s`);
        assert.ok(seconds >= WARN[0] + 0.7, `${id} is shorter than it can be seen`);
    }
    assert.equal(seen.size, KEYS.length);
});

test('in the fight every act is heard when it is announced, ends when it hurts, and nothing is missing', () => {
    for (const difficulty of ['drift', 'abyss']) {
        const called = new Set(), late = []; let last = -1, told = 0, heard = 0;
        const {ears} = listen('x3', difficulty, {limit: 150, each(game, ears, context) {
            const s = game.boss?.wake; if (!s || s.end) return;
            const fresh = context.started.filter(one => one.at >= context.currentTime - 1e-6);
            for (const c of s.calls) if (c.n > last) {
                last = c.n; told++; called.add(c.id); assert.ok(c.seconds <= Attacks.VOID[c.id][3] + 1e-9, `${c.id}: ${c.seconds} s`);
                /* what is left of the warning from where it is started is what is seen */
                if (fresh.some(one => Math.abs(one.buffer.duration / one.rate - one.from / one.rate - c.seconds) < 0.12)) heard++; else late.push(c.id);
            }
        }});
        assert.equal(ears.stats.missed, 0, `${difficulty}: ${[...ears.stats.late]}`); assert.ok(told > 15, `${difficulty}: ${told}`); assert.equal(heard, told, `${difficulty}: ${late}`);
        assert.ok(called.size >= 8, `${difficulty}: only ${[...called]}`);
    }
});

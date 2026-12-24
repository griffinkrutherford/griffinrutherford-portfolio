/*
 * Every phase of the fight behind the glass can be finished without being hit at all, in the bare ship, on every difficulty. The search
 * pilot of shooter-way.cjs looks for such a flight; it may go back and try again, so a flight found proves that there is a way, not that it is easy.
 * This looks at one phase. The whole proof: WAY='^x' SEEDS=1,5,9 LEVELS=calm,drift,fever,abyss node --test tests/shooter-nohit.test.cjs
 */
const test = require('node:test'), assert = require('node:assert/strict'), {STAGES, ASIDE} = require('../js/shooter-stages.js'), {flight} = require('./shooter-way.cjs');
const {WAY = '^xg$', SEEDS = '1', LEVELS = 'calm'} = process.env;
for (const {id, aside} of [...STAGES, ...ASIDE]) if (new RegExp(WAY).test(id)) for (const level of LEVELS.split(',')) test(`${id} can be finished without a hit on ${level}`, () => {
    for (const seed of SEEDS.split(',')) { const r = flight(id, level, +seed, 'bare', {one: !!aside}); assert(r.done, `seed ${seed}: not finished`); assert.equal(r.hits, 0, `seed ${seed}: ${r.at.join(' ')}`); }
});

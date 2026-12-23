const test = require('node:test');
const assert = require('node:assert/strict');
const {create} = require('../js/arcade-codes.js');

const later = {
    maze: [4, 5, 6, 7, 8, 9].flatMap(w => [1, 2, 3].map(n => `${w}-${n}`)),
    shooter: '4-1 4-2 4-2+ 4-B 5-1 5-2 5-2+ 5-3 5-B 6-1 6-2 6-2+ 6-B 7-1 7-2 7-B 7-F 8-1 8-2 8-3 8-B 9-1 9-2 9-3 9-B 10-1 10-2 10-3 10-F'.split(' ')
};
const memory = () => { const data = {}; return {data, storage: () => ({getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v; }})}; };

for (const game of ['maze', 'shooter']) test(`${game}: every later level has its own code, and it opens exactly the levels up to there`, () => {
    const levels = ['1-1', '2-1', '3-1', ...later[game]], seen = new Set();
    for (const id of later[game]) {
        const {data, storage} = memory(), codes = create({game, levels, storage}), word = codes.code(id);
        assert.match(word, /^[A-Z]{4,12}$/); assert(!seen.has(word), `${word} is used twice`); seen.add(word);
        assert.deepEqual(levels.filter(codes.isOpen), ['1-1', '2-1', '3-1']);
        assert.equal(codes.enter(` ${word.toLowerCase().slice(0, 3)} ${word.toLowerCase().slice(3)} `), id);
        const open = levels.slice(0, levels.indexOf(id) + 1);
        assert.deepEqual(levels.filter(codes.isOpen), open);
        assert.deepEqual(levels.filter(create({game, levels, storage}).isOpen), open, 'remembered on the next visit');
        assert.equal(data[`arcadeCodes.${game}`], id);
    }
    const codes = create({game, levels, storage: memory().storage});
    codes.enter(codes.code(later[game].at(-1))); assert.equal(codes.enter(codes.code(later[game][0])), later[game][0]);
    assert.equal(levels.every(codes.isOpen), true, 'an earlier code never locks anything again');
});

test('wrong codes and blocked storage do no harm', () => {
    const levels = ['1-1', ...later.maze], codes = create({game: 'maze', levels, storage: () => { throw new Error('SecurityError'); }});
    for (const wrong of ['', '   ', 'NOPE', '4-1', 'constructor']) assert.equal(codes.enter(wrong), null);
    assert.equal(codes.code('1-1'), ''); assert.equal(codes.isOpen('4-1'), false);
    codes.enter(codes.code('4-1')); assert.equal(codes.isOpen('4-1'), true, 'the visit keeps it');
    assert.equal(create({game: 'maze', levels, storage: () => ({getItem: () => 'junk'})}).isOpen('4-1'), false);
});

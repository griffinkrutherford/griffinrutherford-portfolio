const test = require('node:test');
const assert = require('node:assert/strict');
const scores = require('../js/arcade-scores.js');

const drawer = (data = {}) => ({data, open: () => ({getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); }, removeItem: k => { delete data[k]; }})});
const board = (store, more = {}) => scores.create({game: 'maze', storage: store.open, legacyKey: 'mazeHighScore', now: () => new Date(2026, 11, 22), ...more});

test('keeps the ten best, highest first, and says where a score landed', () => {
    const store = drawer(), b = board(store);
    for (let i = 1; i <= 12; i++) b.add({initials: 'abc', score: i * 100, level: '1-2', difficulty: 'Hard'});
    assert.equal(b.list().length, 10);
    assert.deepEqual(b.list()[0], {initials: 'ABC', score: 1200, level: '1-2', difficulty: 'Hard', date: '2026-12-22'});
    assert.equal(b.qualifies(300), false); assert.equal(b.qualifies(301), true); assert.equal(b.add({initials: 'NEW', score: 1150}), 2);
    assert.equal(b.add({initials: 'LOW', score: 5}), 0); assert.equal(b.qualifies(0), false);
    assert.equal(board(store).list()[1].initials, 'NEW', 'a new visit sees the same board'); assert.equal(board(store).initials(), 'NEW');
    assert.equal(scores.create({game: 'shooter', storage: store.open}).best(), 0, 'games do not share a board');
});

test('carries over the old high score once, and clearing removes both', () => {
    const store = drawer({mazeHighScore: '4200'}), b = board(store);
    assert.equal(b.best(), 4200); assert.equal(board(store).list().length, 1);
    b.clear(); assert.equal(b.best(), 0); assert.equal(board(store).best(), 0);
});

test('survives blocked, full and damaged storage', () => {
    const blocked = scores.create({game: 'maze', storage: () => { throw new Error('SecurityError'); }});
    assert.equal(blocked.add({initials: 'ME', score: 70}), 1); assert.equal(blocked.best(), 70); assert.equal(blocked.list()[0].initials, 'ME-');
    for (const junk of ['{', '[]', '{"version":9,"rows":[]}', 'null', '{"version":1,"rows":"x"}']) assert.deepEqual(board(drawer({'arcadeScores.maze': junk})).list(), []);
    const odd = {version: 1, rows: [{score: 'NaN'}, null, {score: 1e12}, {initials: '<b>', score: 50, level: '<img src=x>', difficulty: '"\'>', date: 'yesterday'}]};
    assert.deepEqual(board(drawer({'arcadeScores.maze': JSON.stringify(odd)})).list(), [{initials: 'B--', score: 50, level: 'img srcx', difficulty: '', date: ''}]);
});

test('initials are three plain characters, and a few are refused', () => {
    assert.equal(scores.clean('gkr!'), 'GKR'); assert.equal(scores.clean(''), '---'); assert.equal(scores.clean('é1'), '1--');
    assert.equal(scores.allowed('KKK'), false); assert.equal(scores.allowed('fuk'), false); assert.equal(scores.allowed('GKR'), true);
});

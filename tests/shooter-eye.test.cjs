/* Void's eye lies over everything in the finished picture, whole and inside the field, in every skin, in every act, in all of a fight and to the end. node --test tests/shooter-eye.test.cjs */
const test = require('node:test'), assert = require('node:assert/strict');
const {load, Canvas} = require('./shooter-draw.cjs'), acts = require('../js/shooter-x2-void-acts.js'), body = require('../js/shooter-x2-void.js'), W = 180, H = 270, BAR = 28;
/* What is wrong with the eye in this picture; nothing, if it is as it should be. The orb alone may lie on it. */
function wrong(canvas, g) {
    const e = g.boss.def.eye?.(); if (!e) return 'there is none'; const {width: w, height: h, data: own} = e.canvas, all = canvas.data; let many = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4; if (!own[i + 3]) continue; many++; const X = e.x + x, Y = e.y + y; if (X < 0 || Y < BAR || X >= W || Y >= H) return `it leaves the field at ${X}, ${Y}`;
        if (Math.hypot(X - g.ship.x, Y - g.ship.y) < 9) continue; const k = (Y * W + X) * 4; if (own[i] !== all[k] || own[i + 1] !== all[k + 1] || own[i + 2] !== all[k + 2]) return `something lies on it at ${X}, ${Y}`;
    }
    return g.boss.dying || many > 300 ? '' : `only ${many} pixels of it are there`;
}
function fly(window, difficulty, seed, {bag, secs, dies}) {
    const canvas = new Canvas(W, H), view = window.ShooterGame.createView(canvas), pilot = window.ShooterPilot.create(), g = window.ShooterCore.createGame({data: window.ShooterGame.data, difficulty, seed, start: 'x3', practice: true}), skins = new Set(), ids = new Set(), steps = new Set(); let n = 0, wild = 0;
    while (g.time < secs && g.state === 'play' || g.time < 5) {
        g.lives = 9; const s = g.boss.wake; if (s && !s.end && g.boss.entering <= 0) { g.boss.hp = dies ? .1 : g.boss.maxHp * (1 - wild); if (bag && !s.acts.length && s.rest < .1) { const id = bag[ids.size % bag.length]; s.bag = [id]; s.did = ''; if (ids.size > acts.KEYS.length - 1) wild = .9; } for (const o of s.acts) ids.add(o.id); }
        g.step(pilot.fly(g)); for (let i = 0; i < g.eventCount; i++) view.show(g.events[i], g); g.drain(); if (n++ % 4) continue; view.step(1 / 30, g); view.draw(g, g.time); if (g.state !== 'play' || !s || g.boss.entering > 0 || g.boss.off || !g.boss.on) continue;
        skins.add(s.lead); if (s.end) steps.add(s.end.step); const bad = wrong(canvas, g); assert(!bad, `${difficulty} ${g.time.toFixed(1)} s, ${s.end ? s.end.step : s.acts.map(o => o.id).join('+') || 'at rest'}, ${s.lead}: ${bad}`);
        if (!s.end) { const seat = g.boss.def.eye(); for (const b of g.bullets) if (b.on) { const x = Math.floor(b.x) - seat.x, y = Math.floor(b.y) - seat.y; if (x >= 0 && y >= 0 && x < seat.canvas.width && y < seat.canvas.height && seat.canvas.data[(y * seat.canvas.width + x) * 4 + 3]) assert(Math.hypot(b.x - s.x, b.y - s.y) < s.r * .9 + 1, 'a shot under the eye is where touching the body hurts anyway'); } }
    }
    return {skins, ids, steps};
}
for (const calm of [false, true]) { const window = load(calm), how = calm ? ', in the calmer picture' : '';
    test(`every act and every skin${how}`, () => { const {skins, ids} = fly(window, 'fever', 4, {bag: acts.KEYS, secs: 165}); assert.equal(ids.size, acts.KEYS.length, [...ids].join()); assert.equal(skins.size, body.SKINS.length, [...skins].join()); });
    test(`its end, as long as there is a picture${how}`, () => { const {steps} = fly(window, 'drift', 5, {secs: 60, dies: true}); assert.deepEqual([...steps], ['doubt', 'worlds', 'out', 'fold', 'home']); });
}
for (const difficulty of ['calm', 'abyss']) test(`a fight on ${difficulty}, nothing arranged`, () => { fly(load(), difficulty, 8, {secs: 60}); });
test('wherever it wants to lie, it is whole inside the part that hurts', () => { for (const r of [29, 32, 42]) for (const size of [.42, .54]) for (let a = 0; a < 7; a += .3) for (const l of [0, .3, .6, .9]) { const q = body.seat(r, size, {x: l * Math.cos(a), y: l * Math.sin(a)}); assert(Math.hypot(Math.abs(q.x) + q.a, q.y) < r * .9 && Math.hypot(q.x, Math.abs(q.y) + q.b) < r * .9, `${r} ${size} ${l}`); } });

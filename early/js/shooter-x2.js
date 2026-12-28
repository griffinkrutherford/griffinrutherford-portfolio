/*
 * The last stage of the last world and what follows it: one fight with one boss, Void, in several stages and on every difficulty. All but the last of them are shapes it wears
 * (`mask`): nothing is won when one of them falls off, and the points of all are told once, at the end. Its files come late (shooter-x2-*.js).
 * The order: everybody it has seen (xg), the pattern their pieces make and the way through it (x2 and xt, one shape), somebody it saw through the glass and what is left when he falls apart (xl, one
 * shape in two halves), the shell (xs), Void (x3). Each begins with what the last one leaves behind.
 * Once it was a secret place beside the road that began with x2. Saves and the old word still know that name and open the whole fight; `as`: only another name for it.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2 = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const ID = 'x2';
    const STAGE = {id: ID, world: ID, home: 'w12', kind: 'boss', boss: ID, name: 'Boss', no: 'Last', intensity: 1, aside: true, fine: true, next: null, place: ID, then: 'xt', found: false, mask: true};
    /* The other shapes, by their old names. quiet: what its number and name are until somebody has been there. part: the second half of another shape, with no place of its own on the map. */
    const LATER = [{...STAGE, id: 'xt', boss: 'xt', no: 'In', then: 'xl', part: ID}, {...STAGE, id: 'xl', world: 'xl', boss: 'xl', no: 'On', then: 'xs'}, {...STAGE, id: 'xg', boss: 'xg', no: 'All', then: ID, as: '12-F'}, {...STAGE, id: 'xs', boss: 'xs', no: 'Shell', then: 'x3', quiet: ['Hush', 'Somebody asleep']}, {...STAGE, id: 'x3', boss: 'x3', no: 'Void', then: '', mask: false}];
    const WORLD = {id: ID, seed: 11, name: 'Behind the Glass', line: 'Turn it, and look.', bpm: 80, veil: 'rgba(3, 2, 10, .1)', palette: {primary: '#7c2c54', secondary: '#1c6a6a', hues: ['#d8ecff', '#ffb0c8'], bullet: '#ff5c8c', dark: '#04030a'}};
    /* On the road: it belongs to the last world and has the sky behind the glass. Nobody has to find the way on (found): what is behind it takes the ship along. */
    const FINAL = {...LATER.find(s => s.id === 'xg'), id: '12-F', world: 'w12', sky: ID, name: 'Final boss', no: '', final: true, aside: false, as: undefined, home: undefined};
    /* How far somebody has come in it, on each difficulty, also after the page was closed. setting(key, value) reads and writes; nothing that cannot be read counts. */
    function marks(setting) {
        const KEY = 'shooterFinal', ids = [FINAL.id]; for (let s = FINAL; s?.then; s = [STAGE, ...LATER].find(o => o.id === s.then)) ids.push(s.then); let last = '';
        const all = () => { try { const v = JSON.parse(setting(KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } }, put = v => setting(KEY, JSON.stringify(v));
        const get = level => { const m = all()[level]; return m && ids.includes(m.id) ? {id: m.id, half: Number.isInteger(m.half) && m.half > 0 && m.half < 9 ? m.half : m.half === true} : null; };
        return {
            get, clear(level) { const v = all(); if (level in v) { delete v[level]; put(v); } last = ''; },
            /* Called all the time; writes only when a new shape or a new mark inside one has been reached. */
            note(g) {
                if (!g.stage.fine || g.rush || g.practice || g.loop) return; if (g.state === 'ending') { this.clear(g.difficulty); return; } const c = g.checkpoint?.id === g.stage.id ? g.checkpoint : null, half = c?.wall || !!c?.half, id = g.stage.id, now = `${g.difficulty} ${id} ${half}`;
                if (now === last) return; last = now; const was = get(g.difficulty), far = m => ids.indexOf(m.id) * 10 + (m.half === true ? 1 : m.half || 0); if (was && far(was) >= far({id, half})) return; put({...all(), [g.difficulty]: {id, half}});
            }
        };
    }
    /* How a shape gets its length: from what happens in it, not from its strength. After t seconds of `least` to `most` its bar is never lower than for the strongest ship and never
       higher than for the weakest, so it moves all the time and nobody skips an act or waits for one. Gives the share that is left. */
    function band(b, t, least, most, end = 0) { const low = 1 - (1 - end) * Math.min(1, t / least), high = 1 - (1 - end) * Math.min(1, t / most), was = b.hp / b.maxHp; let k = Math.max(low, Math.min(high, was)); if (t >= most && end <= 0) k = Math.min(k, 0); if (k !== was) b.hp = k * b.maxHp; return k; }
    return {ID, STAGE, LATER, WORLD, marks, band, BOSSES: {x2: 'Kaleidovoid', xt: 'Kaleidovoid', xl: 'Uncle Static', xg: 'Everybody', xs: 'The Shell', x3: 'Void'}, FINAL};
});

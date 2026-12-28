/*
 * The boss rush of both arcade games: the big bosses of the stages that are open in this browser, one after another.
 *
 *   ArcadeRush.fights(stages, isOpen)       the ids of the open stages with a big boss, in the order given; one boss in several stages (`then`) is one entry, its first
 *   const times = ArcadeRush.create({game: 'maze'});
 *   times.best(difficulty, ids)             the best time in seconds for exactly these fights on this difficulty, or 0
 *   times.add(difficulty, ids, seconds)     keeps it if it is the best one; returns true if it is
 *   ArcadeRush.clock(seconds)               '3:07'
 *   ArcadeRush.count(ids)                   '3 bosses'
 *
 * A time belongs to the fights it was made with: whoever opens another stage starts a new time, and the old one is not lost.
 * Nothing in here says how many bosses there are, only how many are open.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeRush = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const VERSION = 1, MOST = 60, LONGEST = 36000, LOCKED = 'The boss rush opens with the first stage that has a boss.';

    const fights = (stages, isOpen) => stages.filter(stage => !stage.as && (stage.kind === 'boss' || !stage.kind && !!stage.boss) && isOpen(stage) && !stages.some(first => first.then === stage.id)).map(stage => stage.id);
    const clock = seconds => { const all = Math.max(0, Math.floor(seconds)); return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, '0')}`; };
    const count = ids => `${ids.length} ${ids.length === 1 ? 'boss' : 'bosses'}`;

    /* A row from storage may be damaged or edited by hand: keep what makes sense, drop the rest. */
    const check = row => row && typeof row === 'object' && typeof row.difficulty === 'string' && Array.isArray(row.fights) && row.fights.length > 0 && row.fights.length < 100
        && row.fights.every(id => typeof id === 'string' && /^[\w+-]{1,12}$/.test(id)) && Number.isFinite(row.time) && row.time > 0 && row.time < LONGEST;

    function create({game, storage = () => window.localStorage}) {
        const key = `arcadeRush.${game}`;
        let rows = null; // the times of this visit when storage is blocked
        function read() {
            let saved = null; try { saved = JSON.parse(storage().getItem(key)); } catch (error) { /* blocked or damaged */ }
            if (saved && saved.version === VERSION && Array.isArray(saved.times)) rows = saved.times.filter(check).map(({difficulty, fights, time}) => ({difficulty, fights: [...fights], time}));
            return rows ||= [];
        }
        const same = (row, difficulty, ids) => row.difficulty === difficulty && row.fights.length === ids.length && row.fights.every(id => ids.includes(id));
        const find = (difficulty, ids) => read().find(row => same(row, difficulty, ids));
        return {
            best: (difficulty, ids) => find(difficulty, ids)?.time || 0,
            add(difficulty, ids, time) {
                const old = find(difficulty, ids), row = {difficulty, fights: [...ids], time};
                if (!check(row) || old && old.time <= time) return false;
                rows = [row, ...rows.filter(other => other !== old)].slice(0, MOST); // the latest first
                try { storage().setItem(key, JSON.stringify({version: VERSION, times: rows})); } catch (error) { /* full or blocked: the visit keeps it */ }
                return true;
            }
        };
    }
    return {create, fights, clock, count, LOCKED};
});

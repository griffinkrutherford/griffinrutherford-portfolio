/*
 * What this browser remembers about the maze: opened and cleared levels, best times, achievements and the chosen difficulty.
 * Every run clears levels, sets best times and leads to level 256, wherever it began. (practice: best scores from before every run counted. They are kept, not shown.)
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeProgress = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const KEY = 'mazeProgress', VERSION = 1, KILL = 18, LAST = 75; // where stages are saved: js/maze-levels.js. 28 and later belong to packs
    const ACHIEVEMENTS = [
        {key: 'first', name: 'First quarter', note: 'Clear a level.'},
        {key: 'four', name: 'Full house', note: 'Catch four neighbors on one token.'},
        {key: 'chain', name: 'Loose change', note: 'Pocket 60 coins without a pause.'},
        {key: 'calm', name: 'Nobody got hurt', note: 'Clear a level without catching a neighbor.'},
        {key: 'boss', name: 'Rent strike', note: 'Beat a boss.'},
        {key: 'bosses', name: 'Six for six', note: 'Beat six different bosses.'},
        {key: 'fruit', name: 'Finders keepers', note: 'Find five lost things in one run.'},
        {key: 'eater', name: 'Paid in full', note: 'Clear a level on Pickpocket.'},
        {key: 'end', name: 'Closing time', note: 'Get to closing time in one run.'},
        {key: 'byte', name: 'Integer overflow', note: 'Clear the level that cannot be cleared.'},
        {key: 'cork', name: 'Like a cork', note: 'Come out of a wall and bowl somebody over.'},
        {key: 'past', name: 'Let it go', note: 'Snap at your own past while a token lasts.'},
        {key: 'help', name: 'Everybody came', note: 'Ask for help until nobody is missing.'},
        {key: 'home', name: 'The last coin', note: 'See how it really ends.'}
    ];
    const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

    /* rank(index) says how far on a level is in the order of play. */
    function create(storage = () => window.localStorage, rank = index => index, isLong = () => false) {
        let state = null;
        const empty = () => ({version: VERSION, open: 0, far: 0, cleared: [], bosses: [], times: {}, long: {}, parts: {}, met: [], practice: {}, achievements: [], difficulty: 'normal', turned: false});
        function read() {
            if (state) return state;
            state = empty();
            try {
                const saved = JSON.parse(storage().getItem(KEY));
                if (saved && saved.version === VERSION) {
                    const list = (value, test) => Array.isArray(value) ? [...new Set(value.filter(test))] : [];
                    if (whole(saved.open, 0, 27)) state.open = saved.open;
                    state.far = whole(saved.far, 0, LAST) ? saved.far : state.open; // visits from before the packs only have `open`
                    state.cleared = list(saved.cleared, n => whole(n, 0, LAST));
                    state.met = list(saved.met, n => whole(n, 0, LAST));
                    state.bosses = list(saved.bosses, n => whole(n, 0, LAST));
                    state.achievements = list(saved.achievements, key => ACHIEVEMENTS.some(a => a.key === key));
                    for (const [index, score] of Object.entries(saved.practice || {})) if (whole(Number(index), 0, LAST) && whole(score, 1, 1e9)) state.practice[index] = score;
                    for (const list of ['times', 'long']) for (const [index, seconds] of Object.entries(saved[list] || {})) if (whole(Number(index), 0, LAST) && Number.isFinite(seconds) && seconds > 0 && seconds < 36000) state[list][index] = seconds;
                    for (const [index, part] of Object.entries(saved.parts || {})) if (whole(Number(index), 0, LAST) && whole(part, 1, 9)) state.parts[index] = part;
                    state.turned = saved.turned === true;
                    if (['easy', 'normal', 'hard', 'eater'].includes(saved.difficulty)) state.difficulty = saved.difficulty;
                }
            } catch (error) { /* blocked or damaged: start fresh */ }
            return state;
        }
        const times = index => read()[isLong(index) ? 'long' : 'times']; // a level that has grown starts a new list, the old times stay
        const write = () => { try { storage().setItem(KEY, JSON.stringify(state)); } catch (error) { /* the visit keeps it */ } };
        return {
            get open() { return read().open; },
            /* The furthest level a counted run has reached: the map starts there. */
            get far() { return read().far; },
            get difficulty() { return read().difficulty; },
            set difficulty(key) { read().difficulty = key; write(); },
            // The level that should not exist. The other levels open with codes: js/arcade-codes.js.
            killOpen: () => read().open >= KILL && read().cleared.includes(KILL - 1),
            /* The last boss has stopped pretending once: whoever continues there starts from it. */
            get turned() { return read().turned; },
            turn() { if (!read().turned) { state.turned = true; write(); } },
            best: index => read().practice[index] || 0, // from before every run counted
            isCleared: index => read().cleared.includes(index),
            time: index => times(index)[index] || 0,
            /* Whether the boss of a level has been seen; who has beaten or practiced it has. */
            hasMet: index => read().met.includes(index) || state.cleared.includes(index) || state.practice[index] > 0 && !isLong(index),
            meet(index) { if (!read().met.includes(index)) { state.met.push(index); write(); } },
            /* The checkpoint of a level: the part to go on from, 0 when there is none. */
            part: index => read().parts[index] || 0,
            mark(index, part) { if ((read().parts[index] || 0) === part) return; if (part) state.parts[index] = part; else delete state.parts[index]; write(); },
            has: key => read().achievements.includes(key),
            list: () => ACHIEVEMENTS.map(a => ({...a, done: read().achievements.includes(a.key)})),
            /* A level was cleared. */
            clear(index, boss, seconds) {
                read();
                if (seconds > 0 && !(times(index)[index] <= seconds)) times(index)[index] = Math.round(seconds * 10) / 10;
                if (!state.cleared.includes(index)) state.cleared.push(index);
                if (boss && !state.bosses.includes(index)) state.bosses.push(index);
                if (index < 28) state.open = Math.max(state.open, Math.min(27, index + 1));
                write();
            },
            reach(index) {
                read();
                const open = index < 28 ? Math.max(state.open, index) : state.open, far = rank(index) > rank(state.far) ? index : state.far;
                if (open !== state.open || far !== state.far) { Object.assign(state, {open, far}); write(); }
            },
            /* Returns the achievement when it is new. */
            earn(key) {
                read();
                const award = ACHIEVEMENTS.find(a => a.key === key);
                if (!award || state.achievements.includes(key)) return null;
                state.achievements.push(key); write();
                return award;
            },
            /* The last three have awards of their own. */
            bosses: () => read().bosses.filter(index => index < KILL || index > 27).length
        };
    }
    return {ACHIEVEMENTS, create};
});

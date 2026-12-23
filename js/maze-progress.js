/*
 * What this browser remembers about the maze: opened and cleared levels, best practice scores, achievements and the chosen difficulty.
 * Counted runs clear levels, set best times and lead to level 256. Practice runs only ever change their own best scores.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeProgress = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const KEY = 'mazeProgress', VERSION = 1, KILL = 18, LAST = 27; // levels 19 to 27 are saved as 19 to 27, after level 256
    const ACHIEVEMENTS = [
        {key: 'first', name: 'First quarter', note: 'Clear a level.'},
        {key: 'four', name: 'Full house', note: 'Catch four ghosts on one bright pellet.'},
        {key: 'chain', name: 'Clean plate', note: 'Eat 60 dots without a pause.'},
        {key: 'calm', name: 'Nobody got hurt', note: 'Clear a level without catching a ghost.'},
        {key: 'boss', name: 'Rent strike', note: 'Beat a boss.'},
        {key: 'bosses', name: 'Six for six', note: 'Beat all six bosses.'},
        {key: 'fruit', name: 'Five a day', note: 'Eat five pieces of fruit in one run.'},
        {key: 'eater', name: 'Paid in full', note: 'Clear a level on Quarter Eater.'},
        {key: 'end', name: 'Closing time', note: 'Clear all six worlds in one run.'},
        {key: 'byte', name: 'Integer overflow', note: 'Clear the level that cannot be cleared.'},
        {key: 'cork', name: 'Like a cork', note: 'Come out of a wall and bowl somebody over.'},
        {key: 'past', name: 'Let it go', note: 'Bite your own past while a bright pellet lasts.'},
        {key: 'help', name: 'Everybody came', note: 'Ask for help until nobody is missing.'},
        {key: 'home', name: 'The last dot', note: 'See how it really ends.'}
    ];
    const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

    function create(storage = () => window.localStorage) {
        let state = null;
        const empty = () => ({version: VERSION, open: 0, cleared: [], bosses: [], times: {}, practice: {}, achievements: [], difficulty: 'normal'});
        function read() {
            if (state) return state;
            state = empty();
            try {
                const saved = JSON.parse(storage().getItem(KEY));
                if (saved && saved.version === VERSION) {
                    const list = (value, test) => Array.isArray(value) ? [...new Set(value.filter(test))] : [];
                    if (whole(saved.open, 0, LAST)) state.open = saved.open;
                    state.cleared = list(saved.cleared, n => whole(n, 0, LAST));
                    state.bosses = list(saved.bosses, n => whole(n, 0, LAST));
                    state.achievements = list(saved.achievements, key => ACHIEVEMENTS.some(a => a.key === key));
                    for (const [index, score] of Object.entries(saved.practice || {})) if (whole(Number(index), 0, LAST) && whole(score, 1, 1e9)) state.practice[index] = score;
                    for (const [index, seconds] of Object.entries(saved.times || {})) if (whole(Number(index), 0, LAST) && Number.isFinite(seconds) && seconds > 0 && seconds < 36000) state.times[index] = seconds;
                    if (['easy', 'normal', 'hard', 'eater'].includes(saved.difficulty)) state.difficulty = saved.difficulty;
                }
            } catch (error) { /* blocked or damaged: start fresh */ }
            return state;
        }
        const write = () => { try { storage().setItem(KEY, JSON.stringify(state)); } catch (error) { /* the visit keeps it */ } };
        return {
            get open() { return read().open; },
            get difficulty() { return read().difficulty; },
            set difficulty(key) { read().difficulty = key; write(); },
            // Every level can be practised from the first visit, except the one that should not exist.
            isOpen: index => index !== KILL || read().open >= KILL,
            isCleared: index => read().cleared.includes(index),
            best: index => read().practice[index] || 0,
            time: index => read().times[index] || 0,
            has: key => read().achievements.includes(key),
            list: () => ACHIEVEMENTS.map(a => ({...a, done: read().achievements.includes(a.key)})),
            /* A level was cleared in a counted run. */
            clear(index, boss, seconds) {
                read();
                if (seconds > 0 && !(state.times[index] <= seconds)) state.times[index] = Math.round(seconds * 10) / 10;
                if (!state.cleared.includes(index)) state.cleared.push(index);
                if (boss && !state.bosses.includes(index)) state.bosses.push(index);
                state.open = Math.max(state.open, Math.min(LAST, index + 1));
                write();
            },
            reach(index) { read(); if (index > state.open) { state.open = index; write(); } },
            /* Practice changes one thing: that level's best practice score. */
            practise(index, score) { read(); if (score > (state.practice[index] || 0)) { state.practice[index] = Math.floor(score); write(); return true; } return false; },
            /* Returns the achievement when it is new. */
            earn(key) {
                read();
                const award = ACHIEVEMENTS.find(a => a.key === key);
                if (!award || state.achievements.includes(key)) return null;
                state.achievements.push(key); write();
                return award;
            },
            /* The six of the first six worlds; the later ones have awards of their own. */
            bosses: () => read().bosses.filter(index => index < KILL).length
        };
    }
    return {ACHIEVEMENTS, create};
});

/*
 * New worlds come in packs, one per builder, each in files of its own:
 *   js/maze-<name>-rules.js   worlds, stages, street plans, casts and hooks; pure logic, also for node. It calls MazePacks.add(name, pack).
 *   js/maze-<name>-view.js    pictures and sounds, fetched shortly before a level of the pack is played: window.MazePackViews.<name> = (kit, skin, sound) => {...}
 * Switch a pack on by taking the slashes away in front of its name. js/maze-levels.js turns packs into stages (EXTRA there).
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports, made = make();
    if (node) { module.exports = made; for (const name of made.NAMES) made.add(name, require(`./maze-${name}-rules.js`)); } else root.MazePacks = made;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const NAMES = [
        // M1: The Laundromat, Low Tide, Lost Mail
        'm1',
        // M2: After Hours, The Greenhouse, Upstairs Downstairs
        'm2',
        // M3: Elevator Music, Paper Town, Opposites
        'm3',
        // M4: The Snow Globe, Other People's Shoes, The Fun House
        'm4',
        // M5: The Waiting Room, Spelling, The Unbuilt Street
        'm5',
        'm6', // Bank Two, the last street with a number
        // end
    ];
    const packs = {};
    return {NAMES, add(name, pack) { packs[name] = pack; }, all: () => NAMES.filter(name => packs[name]).map(name => ({name, ...packs[name]}))};
});

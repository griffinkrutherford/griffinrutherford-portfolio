/*
 * The hangar of Kaleidovoid: which fighters are yours, and which two fly with you from the start. Pure logic; js/shooter.js shows it.
 * A fighter is yours for good once it was found in play, or once a ship code has opened it. The choice is kept on this device.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-squad.js')); else root.ShooterHangar = make(root.ShooterSquad);
})(typeof self !== 'undefined' ? self : this, function (Squad) {
    'use strict';
    const {KINDS, OWN} = Squad;

    /* The order in which codes open them: the six that captors hold, then what they make, the simple ones first. */
    const LINE = [...KINDS, 'star+star', 'crab+crab', 'book+book', 'star+crab', 'star+book', 'crab+book', 'moth+moth', 'star+moth', 'crab+moth', 'book+moth', 'star+bell', 'crab+bell', 'book+bell', 'moth+bell', 'bell+bell',
        'star+ring', 'crab+ring', 'book+ring', 'moth+ring', 'bell+ring', 'ring+ring'];
    const COUNTS = [3, 6, 10, 15, 21, 27]; // a ship code opens so many of them
    const PLACES = 2, KEY = 'shooterHangar', NOBODY = 'none';

    /* found: the set of fighters met in play. opened(): how many of LINE a code has opened. */
    function create({found, opened = () => 0, storage = () => window.localStorage}) {
        let chosen = null; // null: never chosen, so a stage starts as it always did
        const has = id => id === OWN || found.has(id) || LINE.indexOf(id) >= 0 && LINE.indexOf(id) < opened();
        try { const text = storage().getItem(KEY); if (text) chosen = text === NOBODY ? [] : text.split(',').filter(has).slice(0, PLACES); } catch (error) { /* blocked: the visit keeps it */ }
        const save = () => { try { storage().setItem(KEY, chosen.join() || NOBODY); } catch (error) { /* as above */ } };
        return {
            LINE, has,
            /* Two at most, the plain ship among them; the same one twice is fine. */
            get chosen() { return chosen && [...chosen]; },
            get met() { return LINE.filter(id => found.has(id)).length; },
            /* The largest number with a code that was found in play, or 0. */
            get earned() { const n = LINE.filter(id => found.has(id)).length; return COUNTS.findLast(c => c <= n) || 0; },
            get any() { return LINE.some(has); },
            add(id) { if (!has(id) || (chosen || []).length >= PLACES) return false; chosen = [...chosen || [], id]; save(); return true; },
            remove(place) { if (!chosen?.[place]) return false; chosen.splice(place, 1); save(); return true; },
            clear() { chosen = []; save(); }
        };
    }
    return {create, LINE, PLACES, COUNTS, ALL: [OWN, ...LINE], NOBODY};
});

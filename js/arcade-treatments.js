/*
 * Music for worlds that have no recording of their own yet: an existing one, treated so that it feels like another place.
 * One line per world. The name is what a recording of its own would be called: 'maze/<art>' or 'void/<cue>', and
 * 'maze/<art>-boss' for a boss that should not sound like the others. When the real recording comes, take the line out.
 *
 *   file    a recording from js/arcade-sound-list.js, of either game, never a last boss's
 *   speed   1 is as recorded; slower is lower too. Kaleidovoid ignores it: there the world's own bpm decides, 0.6 to 1.6 times the recording's
 *   back    true turns the tape round. In Kaleidovoid it is then no longer on the beat
 *   low     nothing above so many hertz: 500 is the next room, 1500 is under water
 *   high    nothing below so many hertz: 500 is a small radio, 1500 is a toy
 *   echo    0 to 0.7: how much of it comes back, three quarters of a beat later
 *   delay   seconds until it does, where three quarters of a beat is wrong
 *   drums   true leaves only the thump and the ticking, without the tune
 *   loud    1 is as recorded; a narrow sound may need up to 2
 */
(function (root, made) {
    if (typeof module === 'object' && module.exports) module.exports = made; else root.ArcadeTreatments = made;
})(typeof self !== 'undefined' ? self : this, {
});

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
    /* Behind the glass, in Kaleidovoid. These keep their own time, so here the speed counts. */
    'void/hostwrong': {file: 'void/host', speed: 0.82, low: 1800, echo: 0.35},
    'void/x2': {file: 'void/kaleidoscope', echo: 0.25}, 'void/x2a': {file: 'void/kaleidoscope', drums: true, echo: 0.3, loud: 1.4}, 'void/x2c': {file: 'void/kaleidoscope', high: 700, speed: 0.8, echo: 0.5, loud: 1.5},
    'void/x2b': {file: 'void/kaleidoscope', back: true, speed: 0.62, low: 900, echo: 0.6, loud: 1.5}, 'void/x2d': {file: 'void/kaleidoscope', back: true, speed: 0.8, high: 500, echo: 0.4, loud: 1.4},
    'void/x2e': {file: 'void/theme', speed: 0.6, low: 700, echo: 0.6, loud: 1.4}, 'void/x2g': {file: 'void/boss', speed: 1.18, drums: true, echo: 0.15, loud: 1.3}, 'void/x3': {file: 'void/last', back: true, speed: 0.74, low: 1500, echo: 0.55, loud: 1.4}
});

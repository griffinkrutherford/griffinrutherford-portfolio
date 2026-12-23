/* Music and sound of the shooter. STUB by PF3: a soft tick on the beat and simple tones. PF4 replaces this file. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterMusic = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function create(context, output) {
        let last = -1;
        const note = (from, to, length, type = 'triangle', level = 0.5) => {
            const start = context.currentTime, tone = context.createOscillator(), gain = context.createGain();
            tone.type = type; tone.frequency.setValueAtTime(from, start); tone.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + length);
            gain.gain.setValueAtTime(level, start); gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
            tone.connect(gain).connect(output); tone.start(start); tone.stop(start + length + 0.02);
        };
        const SOUNDS = {shot: [900, 300, 0.07, 'square', 0.12], kill: [300, 80, 0.16, 'square', 0.3], playerHit: [400, 50, 0.8, 'sawtooth', 0.4], item: [600, 1200, 0.15], capsule: [700, 1400, 0.2], rescue: [400, 1600, 0.5], capture: [900, 200, 0.8], deflect: [1500, 1200, 0.04, 'square', 0.1], bossDown: [200, 30, 1.6, 'sawtooth', 0.5], extraLife: [800, 1600, 0.4], shift: [500, 750, 0.06]};
        return {
            cue() {}, intensity() {}, stop() {},
            sync(beat, bpm, playing) { const whole = Math.floor(beat); if (playing && whole !== last) note(whole % 4 ? 70 : 95, 45, 0.1, 'sine', 0.6); last = whole; },
            sound(type) { if (SOUNDS[type]) note(...SOUNDS[type]); }
        };
    }
    return {create};
});

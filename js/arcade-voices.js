/*
 * The chatter of everybody who speaks while a line is typed out: short syllables, no words. The game's text decides when one is due.
 *
 *   ArcadeVoices.load(game, rate)       'void' or 'maze': this game speaks now: fetches its sheet of syllables, once
 *   ArcadeVoices.syllable(voice, {context, out, ending, last})     one syllable now; silent while there is no sheet
 *        voice: {material, pitch, range} in semitones; two materials take turns. ending: '?', '!', '...' or ''. last: the line's last syllable
 *   ArcadeVoices.line(voice, text, {context, out, seconds, muted})   a whole line that takes so long to appear; hush() ends it
 *   ArcadeVoices.hush()                 stops at once
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-sound-list.js'), require('./arcade-samples.js')); else root.ArcadeVoices = make(root.ArcadeSoundList, root.ArcadeSamples);
})(typeof self !== 'undefined' ? self : this, function (list, samples) {
    'use strict';
    const LOUD = 0.5, LONGEST = 0.1, DIP = 0.35; // quieter than effects; no syllable is longer, however deep; seconds the music stays lower after one
    const sheets = {}, before = {}; let sounding = null, turn = 0, open = null;

    /* Which syllable, how high and how loud. Never the one that this material had last. */
    function choose({material, pitch, range = 0}, {ending = '', last = false} = {}, random = Math.random) {
        const family = Array.isArray(material) ? material[turn++ % material.length] : material, game = [open, ...Object.keys(list.voices || {})].find(key => list.voices?.[key]?.families[family]); // both games may have a glass of their own
        if (!game) return null;
        const hits = list.voices[game].families[family]; let n = Math.floor(random() * (hits.length - (family in before ? 1 : 0))); if (n >= before[family]) n++; before[family] = n;
        const up = !last ? 0 : ending === '?' ? 5 : ending === '...' ? -3 : ending === '' ? -1 : 0;
        const [from, length] = hits[n], rate = 2 ** ((pitch + (random() * 2 - 1) * range / 2 + up) / 12);
        return {game, family, n, from, rate, length: Math.min(length, LONGEST * rate), gain: LOUD * (ending === '!' ? 1.25 : ending === '...' && last ? 0.7 : 1) * (0.9 + random() * 0.2)};
    }
    function load(game, rate) { open = game; if (list.voices?.[game]) sheets[game] ??= samples.sheet(`voices-${game}`, rate).catch(() => null).then(buffer => { sheets[game] = buffer ? {buffer} : undefined; }); }
    /* About every third letter, never faster than one syllable in 70 ms, the last one where the line ends. */
    let waits = [];
    function timing(text, seconds) {
        const letters = [...text].map((letter, i) => /[a-z]/i.test(letter) ? i : -1).filter(i => i >= 0), most = Math.max(1, Math.floor(seconds / 0.07));
        const every = Math.max(3, Math.ceil(letters.length / most)), ending = /(\.{3}|[?!])\W*$/.exec(text)?.[1] || '';
        const due = letters.filter((_, k) => !(k % every));
        return due.map((i, k) => ({at: seconds * i / text.length, ending: k === due.length - 1 ? ending : '', last: k === due.length - 1}));
    }
    function line(voice, text, {context, out, seconds, muted = () => false} = {}) {
        hush(); if (!voice || !context || !out || muted()) return false;
        for (const {at, ending, last} of timing(text, seconds)) waits.push(setTimeout(() => { if (!muted()) syllable(voice, {context, out, ending, last}); }, at * 1000));
        return true;
    }
    const ready = game => !!sheets[game]?.buffer;
    function hush() {
        for (const wait of waits) clearTimeout(wait); waits = [];
        quiet();
    }
    function quiet() {
        if (!sounding) return;
        const {source, level, context} = sounding; sounding = null; level.gain.cancelScheduledValues(context.currentTime); level.gain.setTargetAtTime(0, context.currentTime, 0.004);
        try { source.stop(context.currentTime + 0.02); } catch { /* It was over already. */ }
    }
    function syllable(voice, {context, out, ending, last} = {}) {
        if (!voice || !context || !out || context.state !== 'running') return false;
        const one = choose(voice, {ending, last}); if (!one) return false;
        const sheet = sheets[one.game]?.buffer; if (!sheet) { load(one.game, context.sampleRate); return false; }
        quiet();
        const source = context.createBufferSource(), level = context.createGain(), now = context.currentTime, over = now + one.length / one.rate;
        source.buffer = sheet; source.playbackRate.value = one.rate; level.gain.setValueAtTime(one.gain, now); level.gain.setValueAtTime(one.gain, Math.max(now, over - 0.012)); level.gain.linearRampToValueAtTime(0, over);
        source.connect(level).connect(out); source.onended = () => { level.disconnect(); if (sounding?.source === source) sounding = null; };
        source.start(now, one.from + (samples.delay || 0), one.length); sounding = {source, level, context}; samples.dip(context, DIP);
        return true;
    }
    return {load, syllable, line, timing, ready, hush, choose};
});

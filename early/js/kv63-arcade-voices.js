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
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-sound-list.js'), require('./arcade-samples.js'));
    else root.ArcadeVoices = make(root.ArcadeSoundList || {
        get voices() { return root.ArcadeSoundList?.voices; }
    }, root.ArcadeSamples, () => root.ArcadeSamples);
})(typeof self !== 'undefined' ? self : this, function (list, samples, retry) {
    'use strict';
    const LOUD = 0.5, LONGEST = 0.1, DIP = 0.35; // quieter than effects; no syllable is longer, however deep; seconds the music stays lower after one
    const sheets = {}, before = {}; let sounding = null, turn = 0, open = null;

    /* Most speakers have a material of their own that is not recorded yet. Until it is, the nearest one that is there speaks for them, so many semitones
       higher or lower: nobody is silent, and no two in one scene sound alike (tests/arcade-voices.test.cjs). Take a line out when its recording comes. */
    const STANDS = {
        /* Kaleidovoid */
        paper: ['tin', -2], breath: ['keyhole', 9], wax: ['wet', -5], string: ['spring', 3], hum: ['stove', 2], wood: ['stove', 5], bone: ['claws', 4], squeak: ['spring', 6], bubble: ['wet', 2], shell: ['purse', 2], squelch: ['wet', -3], wool: ['keyhole', 5],
        kazoo: ['spring', 1], rubber: ['spring', -4], cloth: ['keyhole', 6], leaves: ['claws', 7], purr: ['stove', -3], chalk: ['claws', 9], aerial: ['tin', -4], chip: ['spring', 8], gravel: ['stove', -1], pipe: ['spoon', -8], leather: ['purse', -7], shutter: ['purse', -3], glass: ['spoon', 9],
        radio: ['tin', -1], chime: ['spoon', 4], cover: ['purse', -5], silk: ['wet', 5], bell: ['spoon', -1], hoop: ['tin', 6],
        /* aMAZEment */
        pot: ['claws', 1], brick: ['stove', 8], curtain: ['purse', 6], shaker: ['claws', -4], wheel: ['spring', 5], alarm: ['spring', -7], fleece: ['wet', -6], enamel: ['spoon', 2], frame: ['spring', -2], knock: ['stove', 8], pipes: ['spoon', -9],
        drawer: ['purse', -4], ribbon: ['wet', 3], stamp: ['stove', 3], lamp: ['tin', -5], ticking: ['tin', -3], bulb: ['tin', -9], fold: ['tin', 4], tube: ['spoon', -5], ladle: ['wet', -2], embers: ['stove', -4], keys: ['purse', -6]
    };
    const known = family => Object.values(list.voices || {}).some(sheet => sheet.families[family]);
    /* The voice as it is heard: its own material, or who stands in for it. */
    const heard = ({material, pitch}, n = 0) => { const own = Array.isArray(material) ? material[n % material.length] : material, stand = !known(own) && STANDS[own]; return stand ? {material: stand[0], pitch: pitch + stand[1]} : {material: own, pitch}; };

    /* Which syllable, how high and how loud. Never the one that this material had last. */
    function choose(voice, {ending = '', last = false} = {}, random = Math.random) {
        const {range = 0} = voice, {material: family, pitch} = heard(voice, Array.isArray(voice.material) ? turn++ : 0), game = [open, ...Object.keys(list.voices || {})].find(key => list.voices?.[key]?.families[family]); // both games may have a glass of their own
        if (!game) return null;
        const hits = list.voices[game].families[family]; let n = Math.floor(random() * (hits.length - (family in before ? 1 : 0))); if (n >= before[family]) n++; before[family] = n;
        const up = !last ? 0 : ending === '?' ? 5 : ending === '...' ? -3 : ending === '' ? -1 : 0;
        const [from, length] = hits[n], rate = 2 ** ((pitch + (random() * 2 - 1) * range / 2 + up) / 12);
        return {game, family, n, from, rate, length: Math.min(length, LONGEST * rate), gain: LOUD * (ending === '!' ? 1.25 : ending === '...' && last ? 0.7 : 1) * (0.9 + random() * 0.2)};
    }
    function load(game, rate) {
        open = game;
        // The loader can retry samples without running the voices script again.
        samples ??= retry?.();
        if (!samples || !list.voices?.[game]) return;
        sheets[game] ??= samples.sheet(`voices-${game}`, rate).catch(() => null).then(buffer => { sheets[game] = buffer ? {buffer} : undefined; });
    }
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
    return {load, syllable, line, timing, ready, hush, choose, heard, STANDS};
});

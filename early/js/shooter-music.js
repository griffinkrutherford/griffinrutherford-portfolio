/*
 * Music and sounds of the homepage shooter. All music is recorded and comes from js/arcade-samples.js; while a loop is on
 * its way the one before it plays on. Effects are recorded too, with a sound made here behind each of them.
 * Loops follow the game's own beat.
 * The ship's shots and the attacks of the enemies come from js/shooter-ears.js; the recorded shot is played until those are made.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-samples.js').music, () => require('./shooter-worlds.js').WORLDS, require('./shooter-k3.js'), require('./arcade-takes.js')); else root.ShooterMusic = make(name => root.ArcadeSamples?.music(name), () => root.ShooterWorlds?.WORLDS || [], root.ShooterK3, root.ArcadeTakes);
})(typeof self !== 'undefined' ? self : this, function (known, worlds, k3, takes) {
    'use strict';

    const LYDIAN = [0, 2, 4, 6, 7, 9, 11], MAJOR = [0, 2, 4, 5, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], MINOR = [0, 2, 3, 5, 7, 8, 10], HARMONIC = [0, 2, 3, 5, 7, 8, 11], SPICE = [0, 1, 4, 5, 7, 8, 10], WHOLE = [0, 2, 4, 6, 8, 10, 12], PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
    /* The key each cue's own sounds are in until its recording plays: home note (MIDI) and scale. hall: how much the notes ring. whole: the music is never veiled.
       There are no written tunes: music is recorded or it is quiet. */
    const CUES = {
        w1: {root: 63, scale: LYDIAN}, w2: {root: 60, scale: HARMONIC}, w3: {root: 62, scale: DORIAN}, w4: {root: 57, scale: SPICE}, w5: {root: 58, scale: HARMONIC, hall: 0.5},
        w6: {root: 56, scale: PHRYGIAN, hall: 0.6}, w7: {root: 51, scale: WHOLE, hall: 0.8}, b1: {root: 60, scale: DORIAN}, b2: {root: 57, scale: HARMONIC}, b3: {root: 59, scale: MINOR},
        b4: {root: 55, scale: SPICE}, b5: {root: 57, scale: HARMONIC, hall: 0.5}, b6: {root: 54, scale: PHRYGIAN, hall: 0.6}, b7: {root: 58, scale: MINOR, hall: 0.3},
        final: {root: 51, scale: MINOR, hall: 0.6}, w8: {root: 57, scale: HARMONIC, hall: 0.5}, b8: {root: 53, scale: HARMONIC, hall: 0.3}, w9: {root: 50, scale: PHRYGIAN, hall: 0.35},
        b9: {root: 48, scale: PHRYGIAN, hall: 0.3}, w10: {root: 61, scale: MAJOR, hall: 0.3}, b10: {root: 58, scale: HARMONIC, hall: 0.2},
        w11: {root: 55, scale: DORIAN, hall: 0.7}, b11: {root: 52, scale: MINOR, hall: 0.4}, w12: {root: 59, scale: LYDIAN, hall: 0.6}, b12: {root: 56, scale: HARMONIC, hall: 0.4},
        w13: {root: 60, scale: MAJOR, hall: 0.3}, w13back: {root: 60, scale: MAJOR, hall: 0.4, whole: true}, host: {root: 60, scale: MAJOR, hall: 0.2, whole: true}, hostwrong: {root: 59, scale: HARMONIC, hall: 0.4, whole: true},
        k1a: {root: 50, scale: LYDIAN, hall: 0.8}, 'k1a-boss': {root: 47, scale: HARMONIC, hall: 0.7}, k1b: {root: 62, scale: DORIAN, hall: 0.25}, 'k1b-boss': {root: 57, scale: HARMONIC, hall: 0.25}, k1c: {root: 60, scale: MAJOR, hall: 0.6}, 'k1c-boss': {root: 55, scale: MAJOR, hall: 0.35},
        k2a: {root: 58, scale: HARMONIC, hall: 0.3}, 'k2a-boss': {root: 55, scale: HARMONIC, hall: 0.3}, k2b: {root: 54, scale: PHRYGIAN, hall: 0.6}, 'k2b-boss': {root: 52, scale: PHRYGIAN, hall: 0.6}, k2c: {root: 57, scale: SPICE, hall: 0.3}, 'k2c-boss': {root: 55, scale: SPICE, hall: 0.3},
        k5a: {root: 60, scale: LYDIAN, hall: 0.25}, 'k5a-boss': {root: 57, scale: DORIAN, hall: 0.25},
        k3a: {root: 58, scale: MAJOR, hall: 0.6}, 'k3a-boss': {root: 53, scale: HARMONIC, hall: 0.5}, k3b: {root: 60, scale: LYDIAN, hall: 0.5}, 'k3b-boss': {root: 55, scale: HARMONIC, hall: 0.4}, k3c: {root: 57, scale: DORIAN, hall: 0.7}, 'k3c-boss': {root: 52, scale: HARMONIC, hall: 0.4},
        k4a: {root: 57, scale: LYDIAN, hall: 0.7}, 'k4a-boss': {root: 54, scale: DORIAN, hall: 0.6}, k4b: {root: 55, scale: DORIAN, hall: 0.35}, 'k4b-boss': {root: 52, scale: HARMONIC, hall: 0.35},
        k4c: {root: 60, scale: MAJOR, hall: 0.4}, 'k4c-boss': {root: 57, scale: SPICE, hall: 0.4}, k4d: {root: 53, scale: MINOR, hall: 0.8}, 'k4d-boss': {root: 50, scale: HARMONIC, hall: 0.6},
        last: {root: 46, scale: PHRYGIAN, hall: 0.8, whole: true}, b13: {root: 46, scale: PHRYGIAN, hall: 0.8, whole: true}, title: {root: 57, scale: SPICE, hall: 0.4, whole: true}, menu: {root: 63, scale: LYDIAN, hall: 0.4, whole: true}, ending: {root: 63, scale: MAJOR, hall: 0.4, whole: true}
    };
    /* [waves with pitch ratio and share], attack, how long it rings on its own, filter. */
    const VOICES = {
        box: {parts: [['sine', 2, 0.7], ['sine', 5.52, 0.14], ['triangle', 4, 0.12]], attack: 0.002, ring: 0.7, cut: 9000, pluck: true},
        reed: {parts: [['triangle', 1, 0.8], ['thin', 1.003, 0.16]], attack: 0.03, ring: 1, cut: 2600, vibrato: 1.4},
        organ: {parts: [['sine', 1, 0.45], ['sine', 2, 0.3], ['sine', 3, 0.16], ['sine', 4, 0.12]], attack: 0.012, ring: 1, cut: 6000},
        choir: {parts: [['sawtooth', 1, 0.3], ['sawtooth', 1.007, 0.3], ['sawtooth', 0.994, 0.3]], attack: 0.12, ring: 1.3, cut: 900, vibrato: 1.2, vowel: true},
        glass: {parts: [['sine', 2, 0.55], ['sine', 2.01, 0.35], ['sine', 6.1, 0.06]], attack: 0.01, ring: 1.6, cut: 9000, pluck: true},
        drop: {parts: [['sine', 2, 0.8], ['triangle', 1, 0.3]], attack: 0.003, ring: 0.22, cut: 5000, pluck: true},
        stab: {parts: [['thin', 1, 0.4], ['thin', 1.335, 0.35]], attack: 0.004, ring: 0.09, cut: 2200, pluck: true},
        pluck: {parts: [['triangle', 1, 0.9]], attack: 0.004, ring: 0.3, cut: 900, pluck: true},
        pulse: {parts: [['thin', 1, 0.5], ['thin', 1.004, 0.4]], attack: 0.006, ring: 0.9, cut: 3800, vibrato: 1},
        slide: {parts: [['sine', 1, 0.7], ['thin', 1, 0.2]], attack: 0.02, ring: 1, cut: 2400, vibrato: 1.6},
        harp: {parts: [['triangle', 1, 0.7], ['sine', 2, 0.25]], attack: 0.003, ring: 0.45, cut: 4200, pluck: true},
        round: {parts: [['triangle', 1, 0.8], ['sine', 0.5, 0.3]], attack: 0.006, ring: 0.32, cut: 800, pluck: true},
        tuba: {parts: [['sawtooth', 1, 0.4], ['triangle', 1, 0.5]], attack: 0.012, ring: 0.26, cut: 620, pluck: true},
        saw: {parts: [['sawtooth', 1, 0.45], ['sawtooth', 1.006, 0.35]], attack: 0.004, ring: 0.17, cut: 760, pluck: true},
        deep: {parts: [['sine', 1, 0.9], ['triangle', 1.01, 0.25]], attack: 0.03, ring: 1.4, cut: 420, pluck: true}
    };
    /* The recording for each cue. The last boss and the title keep their own time; everything else is on the beat.
       A cue that is not here plays 'void/<cue>', a recording of its own or a treatment from js/arcade-treatments.js. */
    const loops = {
        title: {file: 'void/w4', free: true}, menu: {file: 'void/theme', free: true}, ending: {file: 'void/theme', free: true}, last: {file: 'void/last', free: true}, b13: {file: 'void/last', free: true}, final: {file: 'void/boss'},
        w10: {file: 'void/party'}, w11: {file: 'void/studio'}, w12: {file: 'void/kaleidoscope'}, w13back: {file: 'void/w13', back: true},
    };
    for (const cue of ['host', 'hostwrong', 'x2', 'x2a', 'x2b', 'x2c', 'x2d', 'x2e', 'x2g']) loops[cue] = {file: `void/${cue}`, free: true}; // behind the glass everything keeps its own time
    loops['mini-urchin'] = {file: 'void/urchin'}; // the first small boss has a piece of his own
    loops.xs = loops.x2; // what lies before Void keeps the tune of the first phase, so that the new one begins when the shell is open
    loops.x3 = {file: 'void/third', free: true}; // the third phase has a piece of its own
    const loopOf = cue => loops[cue] || (loops[cue] = known(`void/${cue}`) ? {file: `void/${cue}`} : worlds().some(w => w.bossMusic === cue) ? {file: 'void/boss'} : null);
    /* A small boss with music of its own, or ''. */
    const miniCue = boss => boss.on && boss.def.mini && loopOf(`mini-${boss.def.id}`) ? `mini-${boss.def.id}` : '';
    /* What will be needed soon, most urgent first: this cue, the boss of its world, the world, and the one after it. */
    let coming = ''; // the recording of the next small boss, where it is one that nobody else in this world needs
    let near = 'w1'; // a small boss belongs to the world whose music played before it
    const soon = name => {
        if (/^mini-/.test(name)) return [...new Set([loopOf(name)?.file, ...soon(near)].filter(Boolean))]; near = name;
        const all = worlds(), i = all.findIndex(w => name === w.music || name === w.bossMusic || name === `${w.music}back`), world = all[i];
        const cues = name === 'last' || name === 'off' ? ['last', 'title'] : /^host/.test(name) ? [name, 'hostwrong', 'last'] : /^x2/.test(name) ? [name, 'x2', 'x2a', 'x2c', 'x2d', 'x2b', ...(name === 'x2b' ? ['x3'] : [])] : name === 'xs' ? ['xs', 'x3'] : name === 'final' || name === 'ending' ? [name, 'ending', 'last', 'w8'] : world ? [name, world.bossMusic, world.music, all[i + 1]?.music || 'title'] : [name, 'title', all[0]?.music, all[0]?.bossMusic, 'menu'];
        return [...new Set(cues.flatMap((cue, n) => [loopOf(cue)?.file, n === 0 && world && coming]).filter(Boolean))];
    };
    const expect = id => { const file = id && known(loopOf(`mini-${id}`)?.file)?.file, own = file && !worlds().some(w => known(loopOf(w.music)?.file)?.file === file) && file !== 'void/boss' ? file : '', news = own !== coming; coming = own; return news; };
    /* Every power-up has its own note, so the ear knows which one it was: half tones up or down. A kind that is not named finds one by its letters. */
    const POWERS = {halo: 0, prism: 4, echo: 7, slow: -5}, STEPS = [0, 2, 4, 7, 9, 12, -3, -5];
    const noteOf = (kind, kinds = POWERS) => kind ? kinds[kind] ?? STEPS[[...kind].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % STEPS.length] : 0;
    /* The recording for each event: name, loudness, speed, how much the speed varies, and the shortest time between two.
       A new event needs one line here and its file. The last place is for {kinds: half tones for each kind, tone: [from, to, seconds]},
       and the tone is what plays without the file, unless SOUNDS below has something better.
       What is not here is always made on the spot: the climbing notes of a chain and the letters it sings mean something by their pitch. */
    const RECORDED = {
        save: ['award', 0.45, 1.3, 0, 1, {tone: [660, 990, 0.25]}], tick: ['key', 0.35, 0.8, 0.03, 0.1, {tone: [520, 390, 0.07]}], miniDown: ['boss-hurt', 0.9, 1.4, 0, 0, {tone: [500, 90, 0.5]}], parade: ['relief', 0.4, 1, 0, 0, {tone: [880, 1320, 0.12]}], paraded: ['award', 0.55, 1.1, 0, 0, {tone: [660, 1320, 0.3]}],
        crease: ['wall', 0.5, 1.7, 0.05, 0.1, {tone: [900, 160, 0.16]}], ravel: ['hit', 0.35, 0.7, 0.15, 0.04, {tone: [240, 620, 0.09]}], carry: ['pickup', 0.22, 1.7, 0.2, 0.06, {tone: [500, 900, 0.06]}],
        /* The ship that flies alone: one deep shot, its ring, and its way out of the lettering. */
        /* Charging: a tick for every level, what is let go, where it lands, and a full gauge. */
        charge: ['menu', 0.5, 1, 0, 0, {by: value => ['menu', 0.9 + Math.min(3, value || 1) * 0.16], tone: [520, 700, 0.06]}], unleash: ['whup', 0.6, 1, 0.02, 0, {by: value => value > 3 ? ['crash', 0.75] : ['whup', 1.1 - (value || 1) * 0.1], tone: [300, 90, 0.25]}], strike: ['knock-below', 0.35, 1, 0.05, 0.08, {tone: [160, 70, 0.12]}], brim: ['kept', 0.6, 1, 0, 0, {tone: [660, 990, 0.2]}], cocoon: ['hush', 0.3, 1.4, 0, 0, {tone: [240, 180, 0.2]}],
        needle: ['heavy-thud', 0.5, 0.8, 0.03, 0.05, {tone: [180, 60, 0.18]}], ring: ['knock-below', 0.3, 1, 0.06, 0.06, {by: value => ['knock-below', 1 + Math.min(3, value || 0) * 0.1], tone: [200, 120, 0.1]}], loneWakes: ['wall', 0.4, 0.75, 0, 0, {tone: [120, 80, 0.3]}], loneBreaks: ['crash', 0.7, 0.8, 0, 0, {tone: [400, 60, 0.4]}], loneLands: ['joined', 0.6, 1, 0, 0, {tone: [330, 660, 0.2]}], loneLeaves: ['menu', 0.4, 1, 0, 0, {tone: [520, 390, 0.07]}], loneFlies: ['whup', 0.5, 0.75, 0, 0, {tone: [120, 480, 0.5]}],
        shot: ['shot', 0.2, 1, 0.05, 0.05], hit: ['hit', 0.3, 1, 0.08, 0.05], deflect: ['marble-down', 0.22, 1.1, 0.08, 0.07], kill: ['pop', 0.42, 1, 0.1, 0.03],
        capture: ['capture', 0.8], beam: ['beam', 0.5, 1, 0, 0.4], rescue: ['rescue', 0.8], extraLife: ['life', 0.8], lost: ['over', 0.6, 1.3], item: ['pickup', 0.7, 1, 0, 0, {kinds: POWERS}], mix: ['mix', 0.9], capsule: ['capsule', 0.55, 0.85],
        playerHit: ['boom', 1], mirror: ['mirror', 0.6], wall: ['wall', 0.8, 1, 0.04, 0.4], crash: ['crash', 0.9], time: ['time', 0.6], swallow: ['gulp', 0.4, 1.2, 0.12, 0.06], hatch: ['hatch', 0.5, 1, 0.1, 0.05], choke: ['choke', 0.7, 1, 0.12, 0.08],
        murmur: ['murmur', 0.4, 0.9, 0.08, 0.8], say: ['said', 0.75, 1, 0.08, 0.1], feed: ['gulp', 0.5, 0.8, 0.08, 0.09], starve: ['howl', 0.9], squeeze: ['squeeze', 0.7], exit: ['portal', 0.8], scoreHit: ['capsule', 0.45, 1.25, 0.05, 0.05], repay: ['repay', 0.8],
        /* Behind the glass. */
        gold: ['award', 0.5, 0.9, 0, 0, {tone: [392, 784, 0.6]}], name: ['key', 0.5, 0.8, 0, 0.3, {tone: [420, 630, 0.3]}], collide: ['award', 0.7, 0.8, 0, 0, {tone: [520, 1040, 0.4]}], turn: ['wall', 0.6, 0.8, 0, 0, {tone: [110, 220, 0.9]}], shatter: ['boss-hurt', 0.8, 1.2, 0.03, 0, {tone: [700, 1400, 0.5]}], wrong: ['buzz-flat', 0.6, 1, 0, 0, {tone: [220, 110, 0.4]}], again: ['mirror', 0.6, 0.8, 0, 0, {tone: [900, 300, 0.6]}], edges: ['hush', 0.6, 0.8, 0, 0, {tone: [260, 90, 0.8]}], end: ['breath-held', 0.35, 0.85, 0.05, 0, {tone: [120, 60, 1]}], noend: ['over', 0.5, 0.8, 0, 0, {tone: [300, 80, 1.2]}], change: ['wall', 0.35, 1.25, 0.08, 0.3, {tone: [140, 90, 0.2]}],
        thud: ['heavy-thud', 0.7, 0.9, 0.06, 0.2, {tone: [90, 45, 0.35]}], wallUp: ['wall', 0.8, 0.8, 0, 0, {tone: [180, 60, 0.7]}], wallDown: ['boss-hurt', 0.9, 0.8, 0.03, 0, {tone: [300, 900, 0.8]}], taken: ['beam', 0.6, 0.8, 0, 0, {tone: [120, 480, 1.6]}], spared: ['hush', 0.6, 1.3, 0, 0.3, {tone: [500, 260, 0.3]}], tuned: ['tube', 0.7, 0.8, 0, 0, {tone: [90, 420, 0.5]}],
        /* He goes home: a look at the clock, his hat, his plug. The last one is a round of thanks, not an explosion. */
        looks: ['key', 0.4, 1.4, 0, 0, {tone: [1500, 1300, 0.08]}], hat: ['bite-soft', 0.4, 0.8, 0, 0, {tone: [260, 180, 0.12]}], unplugged: ['tube', 0.7, 0.8, 0, 0, {tone: [420, 60, 0.6]}], bossBows: ['kept', 0.7], maskOff: ['lid-eye', 0.6, 0.8, 0, 0, {tone: [520, 180, 0.5]}],
        hush: ['hush', 0.7], power: ['tube', 0.9], dot: ['dot', 0.7], dotOut: ['tube', 0.5, 1.25], dotKept: ['kept', 0.8],
        stage: ['mirror', 0.4, 0.8], clear: ['clear', 0.8], perfect: ['award', 0.9], boss: ['boss-in', 1], bossPart: ['boss-hurt', 0.8, 1.2], bossPhase: ['boss-hurt', 0.9], bossDown: ['boss-down', 1], start: ['start', 0.8], over: ['over', 0.9], menu: ['menu', 0.4, 1, 0, 0.04],
        /* The Fever Kitchen, on borrowed recordings (SOUNDS-NEEDED.md). */
        vent: ['hush', 0.3, 1.5, 0.1, 0.3, {tone: [160, 420, 0.5]}], hiss: ['hush', 0.4, 2, 0.1, 0.4, {tone: [900, 1500, 0.2]}], whistle: ['sing', 0.7, 2.1, 0, 0.5, {tone: [1300, 2300, 1]}], burn: ['crash', 0.8, 1.2, 0, 0, {tone: [420, 60, 0.6]}], plate: ['key', 0.6, 1.3, 0.06, 0, {tone: [1500, 1900, 0.12]}], bell: ['award', 0.8, 1.3, 0, 0, {tone: [2100, 2000, 0.7]}], boilover: ['howl', 0.7, 1.4, 0, 0, {tone: [90, 300, 0.7]}], baked: ['fruit', 0.5, 1.1, 0.08, 0.05, {tone: [500, 900, 0.1]}], knead: ['bite-soft', 0.4, 0.8, 0.08, 0.06, {tone: [200, 140, 0.08]}], plop: ['bubble', 0.22, 0.85, 0.1, 0.09, {tone: [300, 180, 0.06]}], sizzle: ['steam', 0.25, 1.2, 0.1, 0.12, {tone: [2400, 1800, 0.12]}], pressure: ['hit', 0.35, 0.8, 0.05, 0.08, {tone: [240, 320, 0.08]}], lid: ['boss-hurt', 0.8, 0.8, 0, 0, {tone: [800, 200, 0.4]}],
        /* The Paper Zodiac, borrowed as well. */
        star: ['key', 0.5, 1.6, 0.03, 0.04, {tone: [1200, 1600, 0.1]}], snip: ['bite-soft', 0.5, 2.2, 0.05, 0.2, {tone: [2600, 900, 0.09]}], scissors: ['bite-soft', 0.4, 1.7, 0.1, 0.3, {tone: [1800, 1200, 0.12]}], alive: ['award', 0.7, 0.9, 0, 0, {tone: [400, 1200, 0.5]}], pin: ['boss-hurt', 0.8, 1.5, 0, 0, {tone: [1200, 300, 0.2]}], rustle: ['paper-tremble', 0.25, 1.1, 0.1, 0.15, {tone: [1400, 900, 0.08]}],
        /* Opposites Fair. With a flip the tape turns round as well. */
        flip: ['key', 0.6, 0.7, 0.03, 0, {tone: [700, 350, 0.1]}], flung: ['award', 0.4, 1.8, 0.04, 0.05, {tone: [500, 1500, 0.14]}], clang: ['hit', 0.6, 0.7, 0.05, 0.08, {tone: [900, 700, 0.2]}], dazed: ['boss-hurt', 0.9, 0.7, 0, 0, {tone: [1100, 200, 0.5]}], partners: ['pop', 0.4, 1.3, 0.05, 0.1, {tone: [600, 900, 0.1]}]
    };
    Object.assign(RECORDED, k3.SOUNDS);
    Object.assign(RECORDED, takes?.shooter); // the second batch
    const MUSIC_LEVEL = 1.4, EFFECT_LEVEL = 1.6;
    /* Who speaks behind the last stage, in syllables (js/arcade-voices.js): a set with a spring in it, or the same thing heard backward. */
    const SPEAKERS = {'Uncle Static': {material: 'spring', pitch: -5, range: 4, talks: true}, 'Somebody Left It On': {material: 'backward', pitch: -6, range: 2}}, TYPED = 1 / 2.2;

    /* Uncle Static talks through his nose behind the glass of his set: one hum for each syllable, on the notes of the music, close to the pitch it was recorded at.
       TALK: that pitch (MIDI) and how far a note may be from it, seconds from one syllable to the next, the pause between two words, how loud. */
    const TALK = {file: 'murmur', note: 62.3, reach: 3, step: 0.19, pause: 0.09, held: 0.24, loud: 0.62}, TUNE = [1, 2, 1, 3, 2, 1, 2];
    const syllables = word => Math.max(1, (word.toLowerCase().match(/[aeiouy]+/g) || []).length - (/[^aeiou]e$/i.test(word) && word.length > 3 ? 1 : 0));
    /* When and how high: [seconds, half tones from the recording, the last one], the last one falls by itself. `home`, `scale`: the key that is heard. */
    function talk(text, home, scale) {
        const notes = []; for (let n = Math.ceil(TALK.note - TALK.reach); n <= TALK.note + TALK.reach; n++) if (scale.includes(((n - Math.round(home)) % 12 + 12) % 12)) notes.push(n - TALK.note);
        const out = []; let t = 0; for (const word of text.split(/[^A-Za-z']+/).filter(Boolean)) { for (let i = syllables(word); i > 0; i--, t += TALK.step) out.push([t, notes[Math.min(notes.length - 1, TUNE[out.length % TUNE.length])], false]); t += TALK.pause; }
        if (out.length) { out.at(-1)[1] = notes[0]; out.at(-1)[2] = true; } return out;
    }
    /* What his attacks sound like when they hit: recordings of things a studio has, near their own pitch. [recording, loudness, shortest time between two, half tones that take turns, more] */
    const HOST = {
        cards: ['fold', 0.5, 0.5, [0, 1]], applause: ['clap-few', 0.6, 0.9, [0, -1]], jingle: ['teaspoon', 0.3, 0.3, [0, 4, 7, 4, 2, 5]], rerun: ['switch-old', 0.45, 0.28, [0, -1]], 'wrong cards': ['fold', 0.5, 0.5, [-1, -2], {back: true}],
        laugh: ['murmur', 0.5, 1, [2, 0, -2], {times: 3}], shed: ['loose', 0.35, 0.85, [0, -2]], hum: ['bulb', 0.5, 0.9, [0, -2]], signal: ['glass-tap', 0.3, 0.55, [0, -2, 2]]
    }, HIS = new Set(['static', 'xl']), OWN = new Set(['channel', 'bossPart', 'bossPhase', 'murmur', 'boss', 'gold']); // and these events are his as well while his tune plays
    /* At his own desk and behind the glass the same things have other names. */
    for (const [id, like] of Object.entries({dealing: 'cards', 'cards on the card': 'cards', 'blank cards': 'cards', 'the empty hall': 'applause', 'the rerun': 'rerun', laughter: 'laugh'})) HOST[id] = HOST[like];
    delete HOST.cards; const HIS_OWN = () => (typeof window === 'undefined' ? require('./shooter-attack-sounds.js') : window.ShooterAttackSounds).HOSTED;
    /* Samples is window.ArcadeSamples, or nothing: then every sound is made here. `from` is the one this replaces: its loaded music moves over. */
    const voices = () => typeof window === 'undefined' ? null : window.ArcadeVoices;
    /* What the player has set (js/arcade-volume.js), below which everything keeps its own balance. */
    const chosen = kind => (typeof window === 'undefined' ? null : window.ArcadeVolume)?.gain(kind) ?? 1;
    function create(context, output, Samples = null, from = null, Ears = null) {
        const master = context.createDynamicsCompressor(), band = context.createGain(), fx = context.createGain(), hallIn = context.createGain(), echo = context.createDelay(1), again = context.createGain(), echoOut = context.createGain();
        const own = context.createGain(); own.gain.value = chosen('effects'); own.connect(output); // everything made here is an effect
        master.threshold.value = -14; master.ratio.value = 5; master.connect(own);
        band.gain.value = 0.62; band.connect(master); fx.gain.value = 0.8; fx.connect(master);
        echo.delayTime.value = 0.36; again.gain.value = 0.34; echoOut.gain.value = 0.3; echo.connect(again).connect(echo); echo.connect(echoOut).connect(band);
        /* A hall: noise that dies away. */
        const hall = context.createConvolver(), room = context.createBuffer(2, context.sampleRate * 1.8 | 0, context.sampleRate);
        let seed = 12345; const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        for (let c = 0; c < 2; c++) { const data = room.getChannelData(c); for (let i = 0; i < data.length; i++) data[i] = (chance() * 2 - 1) * (1 - i / data.length) ** 3; }
        hall.buffer = room; hallIn.gain.value = 0; hallIn.connect(hall).connect(band);
        const hiss = context.createBuffer(1, context.sampleRate * 0.5 | 0, context.sampleRate); { const data = hiss.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = chance() * 2 - 1; }
        const real = new Float32Array(24), imag = new Float32Array(24); for (let n = 1; n < 24; n++) imag[n] = 2 / (n * Math.PI) * Math.sin(n * Math.PI * 0.25);
        const thin = context.createPeriodicWave(real, imag);

        let cue = null, name = '', level = 0.4, started = -1, kills = 0; const recent = {};
        /* Recordings have a way out of their own. The veil lets less of the music through in a quiet stage. */
        const tapes = context.createDynamicsCompressor(), veil = context.createBiquadFilter(), under = context.createGain(), over = context.createGain();
        tapes.threshold.value = -9; tapes.ratio.value = 8; tapes.attack.value = 0.002; tapes.connect(output); veil.type = 'lowpass'; veil.Q.value = 0.4; veil.frequency.value = 9000;
        under.gain.value = MUSIC_LEVEL * chosen('music'); over.gain.value = EFFECT_LEVEL * chosen('effects'); veil.connect(under).connect(tapes); over.connect(tapes); const back = context.createGain(); back.gain.value = 0; veil.connect(back).connect(echo); // some worlds send their recording through the echo as well
        const samples = Samples && Samples.create(context, {effects: over, music: veil, from: from?.samples});
        /* The loudspeaker of an old set in a wooden cupboard: no deep and no high notes, valves that round off what is loud, and a small room. All that is his goes through it, so
           that it belongs together, and it has a way out of its own: it never presses the music down. */
        let cupboard = null;
        function set() {
            if (cupboard) return cupboard;
            const filter = (type, hertz, q, gain = 0) => { const f = context.createBiquadFilter(); f.type = type; f.frequency.value = hertz; f.Q.value = q; if (gain) f.gain.value = gain; return f; };
            const into = context.createGain(), valve = context.createWaveShaper(), dry = context.createGain(), wet = context.createGain(), walls = context.createConvolver(), small = context.createBuffer(1, context.sampleRate * 0.22 | 0, context.sampleRate), end = context.createDynamicsCompressor(), out = context.createGain();
            valve.curve = Float32Array.from({length: 1025}, (_, i) => { const x = i / 512 - 1; return Math.tanh(1.6 * x + 0.12) / 1.6 - Math.tanh(0.12) / 1.6; }); valve.oversample = '2x';
            const wall = small.getChannelData(0); for (let i = 0; i < wall.length; i++) wall[i] = (chance() * 2 - 1) * (1 - i / wall.length) ** 4;
            walls.buffer = small; dry.gain.value = 0.9; wet.gain.value = 0.22; end.threshold.value = -12; end.ratio.value = 4; end.attack.value = 0.004; end.release.value = 0.15; out.gain.value = EFFECT_LEVEL;
            const box = into.connect(filter('highpass', 170, 0.7)).connect(filter('peaking', 950, 0.8, 4)).connect(filter('lowpass', 4300, 0.6)).connect(valve); box.connect(dry).connect(end); box.connect(walls).connect(wet).connect(end); end.connect(out).connect(own);
            return cupboard = into;
        }
        let hosting = false, said = []; const hosted = () => hosting || /^host/.test(name);
        function silence() { for (const stop of said) stop(); said = []; }
        /* A whole line at once, by the clock of the sound card: no syllable is ever late, and none cuts off the one before it. */
        function chat(text) {
            if (!samples.effects.ready(TALK.file)) { samples.effects.load([TALK.file], true); return false; }
            silence(); const key = taped || cue || CUES.host, line = talk(text, key.root, key.scale), crooked = name === 'hostwrong' ? line.length - 2 : -1;
            line.forEach(([at, tones, last], i) => samples.effects.play(TALK.file, {at: at + 0.02, rate: 2 ** (tones / 12), gain: TALK.loud * (last ? 1 : 0.85), most: last ? 0 : TALK.held, back: i === crooked, out: set(), kept: said}));
            if (line.length) Samples.dip?.(context, line.at(-1)[0] + 0.4); return line.length > 0;
        }
        /* An attack of his has just thrown something. */
        const turnsOf = {};
        function thrown(boss, id, x) {
            const own = HIS.has(boss) && hosted() && HOST[id]; if (!own) return false; const [file, loud, gap, tones, {back = false, times = 1} = {}] = own;
            if (!samples.effects.ready(file)) { samples.effects.load([file]); return false; } if (!free(`host ${id}`, gap)) return true;
            const n = turnsOf[id] = (turnsOf[id] ?? -1) + 1; for (let i = 0; i < times; i++) samples.effects.play(file, {gain: loud * (1 - 0.12 * i), rate: 2 ** (tones[(times > 1 ? i : n) % tones.length] / 12), at: i * 0.17, most: times > 1 ? 0.2 : 0, back, out: set(), pan: Math.max(-0.5, Math.min(0.5, ((x ?? 90) - 90) / 180))});
            return true;
        }
        /* While a recording plays, the few notes made on the spot are in its key. */
        let turned = false, taped = null; const keys = {}, keyOf = (file, bpm) => { const own = known(file), rate = bpm ? bpm / own.bpm : own.treat.speed || 1; return {root: own.root + 12 * Math.log2(rate), scale: own.minor ? MINOR : MAJOR}; };
        const pitch = (step, octave = 0) => { const s = taped || cue || CUES.w1, n = s.scale.length; return 440 * 2 ** ((s.root + s.scale[((step % n) + n) % n] + 12 * (Math.floor(step / n) + octave) - 69) / 12); };

        function tone(voiceName, freq, start, length, loud, to, send = 0.25) {
            const v = VOICES[voiceName], end = start + (v.pluck ? v.ring : length * v.ring), gain = context.createGain(), filter = context.createBiquadFilter();
            filter.type = 'lowpass'; filter.frequency.value = v.cut; filter.Q.value = v.vowel ? 3 : 0.6;
            gain.gain.setValueAtTime(0.0001, start); gain.gain.linearRampToValueAtTime(loud, start + v.attack);
            if (v.pluck) gain.gain.exponentialRampToValueAtTime(0.0001, end); else { gain.gain.setTargetAtTime(loud * 0.7, start + v.attack, 0.2); gain.gain.setTargetAtTime(0.0001, end - 0.05, 0.04); }
            const stop = end + (v.pluck ? 0.02 : 0.25); let wobble = null;
            if (v.vibrato && length > 0.3) { wobble = context.createOscillator(); const depth = context.createGain(); wobble.frequency.value = 5.2; depth.gain.setValueAtTime(0, start); depth.gain.linearRampToValueAtTime(freq * 0.006 * v.vibrato, start + 0.35); wobble.connect(depth); wobble.start(start); wobble.stop(stop); wobble.depth = depth; }
            for (const [wave, ratio, share] of v.parts) {
                const o = context.createOscillator(), g = context.createGain(); if (wave === 'thin') o.setPeriodicWave(thin); else o.type = wave;
                g.gain.value = share; o.frequency.setValueAtTime(freq * ratio, start);
                if (wobble) wobble.depth.connect(o.frequency); o.connect(g).connect(filter); o.start(start); o.stop(stop);
            }
            filter.connect(gain).connect(to); if (send && to === band) { const s = context.createGain(); s.gain.value = send; gain.connect(s); s.connect(echo); s.connect(hallIn); }
        }
        function noise(start, length, from, loud, type = 'highpass', to = band) {
            const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain(); source.buffer = hiss; filter.type = type; filter.frequency.value = from; filter.Q.value = type === 'bandpass' ? 1.2 : 0.7;
            gain.gain.setValueAtTime(loud, start); gain.gain.exponentialRampToValueAtTime(0.0001, start + length); source.connect(filter).connect(gain).connect(to); source.start(start, chance() * 0.2); source.stop(start + length + 0.02);
        }
        function sweep(from, to, start, length, loud, type = 'sine', out = fx) {
            const o = context.createOscillator(), g = context.createGain(); if (type === 'thin') o.setPeriodicWave(thin); else o.type = type; o.frequency.setValueAtTime(from, start); o.frequency.exponentialRampToValueAtTime(Math.max(24, to), start + length);
            g.gain.setValueAtTime(0.0001, start); g.gain.linearRampToValueAtTime(loud, start + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, start + length); o.connect(g).connect(out); o.start(start); o.stop(start + length + 0.02);
        }

        const now = () => context.currentTime;
        /* Sounds that could pile up wait their turn. */
        const free = (type, gap) => { const t = now(); if (t - (recent[type] || -9) < gap) return false; recent[type] = t; return true; };
        const run = (steps, gap, voice = 'box', loud = 0.22, octave = 0) => steps.forEach((s, i) => tone(voice, pitch(s, octave), now() + i * gap, gap * 2, loud, fx, 0));
        const floorStep = v => Math.floor((v || 0) * 6);
        const BREWS = [['sine', 500, 760, 0.3], ['triangle', 300, 520, 0.22], ['sine', 1200, 1500, 0.24], ['triangle', 180, 420, 0.4], ['sine', 90, 170, 0.5], ['thin', 240, 900, 0.5], ['triangle', 640, 660, 0.3], ['thin', 520, 610, 0.3], ['sine', 700, 1050, 0.3], ['triangle', 260, 230, 0.35], ['sine', 260, 560, 0.45], ['thin', 1400, 1900, 0.3], ['sawtooth', 160, 360, 0.4]];
        const SOUNDS = {
            shot() { if (free('shot', 0.05)) sweep(1250, 420, now(), 0.06, 0.045, 'thin'); },
            hit() { if (free('hit', 0.05)) { sweep(330, 220, now(), 0.05, 0.1, 'triangle'); } },
            deflect() { if (free('deflect', 0.07)) sweep(2100, 1700, now(), 0.04, 0.045, 'triangle'); },
            /* Every kill plays the next note of a chord in the key of the music. */
            kill() { if (!free('kill', 0.03)) return; const s = [0, 2, 4, 7, 9, 7, 4, 2][kills++ % 8]; tone('drop', pitch(s, 1), now(), 0.1, 0.2, fx, 0); noise(now(), 0.09, 900, 0.12, 'bandpass', fx); },
            /* A dancer caught by hand: the same climb, but two soft bells and no bang. */
            caught() { if (!free('caught', 0.03)) return; const s = [0, 2, 4, 7, 9, 7, 4, 2][kills++ % 8]; run([s, s + 4], 0.045, 'glass', 0.13, 1); },
            combo(v) { run([0, 2, 4, 7].slice(0, 2 + Math.min(2, v || 0)), 0.05, 'box', 0.13); },
            capture() { sweep(900, 120, now(), 0.9, 0.2, 'thin'); }, beam() { if (free('beam', 0.4)) sweep(180, 420, now(), 0.7, 0.1, 'thin'); },
            /* Captured fighters: a lock and relief; two that grow into one; one that comes off the wing. And a mixture that has run out. */
            captured() { tone('deep', pitch(0), now(), 0.12, 0.25, fx, 0); run([4, 7, 11], 0.08, 'box', 0.18); },
            fuse() { sweep(90, 700, now(), 0.6, 0.16, 'triangle'); run([0, 1, 4, 5, 7], 0.09, 'glass', 0.14); [0, 7, 11].forEach(s => tone('box', pitch(s), now() + 0.55, 0.8, 0.2, fx, 0)); },
            ahead() { sweep(300, 1100, now(), 0.45, 0.08, 'triangle'); }, choose() { run([0, 2, 4, 7, 9], 0.11, 'box', 0.16); }, ebb() { sweep(620, 300, now(), 0.4, 0.07, 'triangle'); },
            rescue() { run([0, 2, 4, 7, 9, 11], 0.07); }, extraLife() { run([0, 4, 7, 11, 14], 0.08); },
            lost() { sweep(400, 90, now(), 0.6, 0.2, 'triangle'); },
            item(v, kind) { const n = noteOf(kind); [0, 5, 9].forEach((s, i) => tone('box', pitch(4) * 2 ** ((n + s) / 12), now() + i * 0.05, 0.1, 0.22, fx, 0)); },
            /* Two power-ups become one: two voices wind round each other and land on a chord. */
            mix() { run([0, 4, 1, 5, 2, 6], 0.05, 'glass', 0.14); sweep(180, 1400, now(), 0.36, 0.12, 'triangle'); [7, 9, 11].forEach(s => tone('box', pitch(s), now() + 0.34, 0.5, 0.2, fx, 0)); }, capsule() { run([2, 6], 0.06, 'box', 0.16); },
            playerHit() { sweep(520, 46, now(), 0.7, 0.3, 'sawtooth'); noise(now(), 0.5, 500, 0.3, 'bandpass', fx); },
            shift(v) { run(v ? [4, 0] : [0, 4], 0.035, 'drop', 0.2); }, bulletNear() { if (free('near', 0.12)) sweep(1700, 2300, now(), 0.045, 0.03, 'sine'); },
            mirror(v) { run(v ? [0, 7, 1, 8] : [8, 1, 7, 0], 0.08, 'glass', 0.18); },
            wall(v) { if (free('wall', 0.4)) { sweep(110, 52, now(), 0.9, 0.22, 'sawtooth'); noise(now(), 0.5, 260, 0.12, 'bandpass', fx); run(v === 2 ? [2, 0] : [0, 1], 0.2, 'deep', 0.25, 0); } },
            crash() { for (let i = 0; i < 4; i++) noise(now() + i * 0.07, 0.3, 240 + i * 420, 0.3, 'bandpass', fx); sweep(120, 30, now(), 0.5, 0.42, 'triangle'); run([9, 4, 6, 1], 0.05, 'box', 0.12); },
            time(v) { if (v === 2) run([7, 4], 0.18, 'glass', 0.14); else { sweep(v ? 700 : 120, v ? 120 : 700, now(), 0.8, 0.16, 'triangle'); noise(now(), 0.6, v ? 900 : 1600, 0.08, 'bandpass', fx); } },
            feed(v) { if (free('feed', 0.09)) { sweep(90 + (v || 0) * 90, 60 + (v || 0) * 60, now(), 0.22, 0.14, 'triangle'); tone('choir', pitch(floorStep(v), -1), now(), 0.12, 0.08, fx, 0); } },
            murmur(v) { if (free('murmur', 0.8)) [0, 1, 0].forEach((s, i) => tone('choir', pitch(s + (v || 0) % 3, -1) * (1 + 0.01 * i), now() + i * 0.21, 0.24, 0.07, fx, 0)); },
            starve() { run([4, 3, 1, 0], 0.22, 'choir', 0.14, -1); sweep(140, 30, now(), 1.4, 0.24, 'triangle'); },
            squeeze() { sweep(60, 30, now(), 0.6, 0.35, 'sawtooth'); noise(now(), 0.4, 200, 0.2, 'bandpass', fx); },
            exit() { sweep(200, 2400, now(), 0.5, 0.1, 'sine'); run([0, 4, 9, 11], 0.07, 'glass', 0.18); }, scoreHit(v) { if (free('score', 0.05)) run(v ? [7, 11, 14] : [2], 0.04, 'box', 0.16); }, repay() { run([0, 2, 4, 7, 9, 11, 14, 16, 18], 0.05, 'box', 0.18); },
            note(v) { tone('choir', pitch(v || 0, 0), now(), 0.7, 0.2, fx, 0); tone('organ', pitch((v || 0) + 1, -1), now(), 0.7, 0.08, fx, 0); }, hush(v) { if (v) sweep(600, 40, now(), 0.5, 0.2, 'thin'); },
            power() { noise(now(), 0.05, 3000, 0.3, 'highpass', fx); sweep(6000, 60, now(), 0.7, 0.2, 'sine'); sweep(15000, 9000, now(), 1.2, 0.02, 'sine'); }, dot() { run([7], 0.3, 'glass', 0.14); }, dotOut() { sweep(1800, 200, now(), 0.3, 0.14, 'sine'); }, dotKept() { run([0, 2, 4, 7], 0.2, 'box', 0.18); },
            swallow(v) { if (free('swallow', 0.06)) { sweep(190 + (v || 0) * 14, 70, now(), 0.14, 0.13, 'sine'); } },
            hatch() { sweep(60, 240, now(), 0.35, 0.22, 'triangle'); run([1, 0], 0.09, 'reed', 0.16, 0); },
            say(v) { if (free('say', 0.1)) tone('choir', pitch([0, 4, 1, 5, 3, 7][(v || 0) % 6], -1), now(), 0.28, 0.24, fx, 0); },
            luna() { run([4, 9, 11, 14], 0.06, 'glass', 0.18); }, lunaCatch(v) { if (free('lunaCatch', 0.05)) run([[0, 2, 4, 7, 9][(v || 1) - 1]], 0.05, 'glass', 0.13, 1); }, lunaFetch() { run([7, 12], 0.05, 'glass', 0.14); }, lunaSeen() { run([1, 0], 0.4, 'organ', 0.1, -1); }, moonbeam() { sweep(420, 1900, now(), 0.5, 0.16, 'sine'); run([0, 4, 7, 11], 0.05, 'glass', 0.12, 1); }, lunaBye() { run([9, 7, 4], 0.09, 'glass', 0.12); },
            back() { sweep(300, 900, now(), 0.16, 0.12, 'triangle'); },
            /* Somebody swells: one rising sound for each family of strange bullets, so that they can be told by ear. */
            brew(v) { if (!free('brew' + v, 0.12)) return; const [voice, from, to, long] = BREWS[v] || BREWS[0]; sweep(from, to, now(), long, 0.09, voice); tone('drop', pitch(v % 7, 1), now() + long * 0.7, 0.06, 0.09, fx, 0); },
            gaze() { sweep(900, 140, now(), 0.45, 0.14, 'triangle'); noise(now() + 0.42, 0.12, 500, 0.24, 'bandpass', fx); },
            leave() { if (free('leave', 0.08)) sweep(300, 1100, now(), 0.32, 0.09, 'thin'); },
            open() { if (free('open', 0.06)) run([0, 4, 7], 0.03, 'pluck', 0.12); },
            pop(v) { sweep(v ? 900 : 420, v ? 1900 : 160, now(), 0.07, 0.16, 'sine'); if (v) run([7, 11], 0.05, 'glass', 0.1); },
            brushed() { run([9, 11, 14], 0.03, 'glass', 0.07); }, skip() { if (free('skip', 0.05)) sweep(760, 520, now(), 0.05, 0.1, 'triangle'); }, loose() { sweep(520, 210, now(), 0.3, 0.13, 'triangle'); }, break() { if (free('break', 0.08)) noise(now(), 0.1, 1500, 0.16, 'bandpass', fx); },
            clink() { if (free('clink', 0.06)) run([14], 0.02, 'glass', 0.12); }, grasp() { sweep(90, 60, now(), 0.8, 0.2, 'triangle'); noise(now(), 0.5, 500, 0.12, 'bandpass', fx); }, letgo() { if (free('letgo', 0.3)) sweep(160, 320, now(), 0.2, 0.08, 'triangle'); }, flick() { noise(now(), 0.03, 2400, 0.2, 'highpass', fx); run([0, 7, 12], 0.05, 'glass', 0.1); },
            say() { for (let i = 0; i < 5; i++) sweep(300 + (i * 97) % 180, 260 + (i * 61) % 160, now() + i * 0.07, 0.06, 0.07, 'thin'); }, choose(v) { run([v * 2], 0.02, 'pluck', 0.1); }, polite() { run([0, 4, 7, 12], 0.06, 'box', 0.15); }, rude() { sweep(260, 90, now(), 0.3, 0.16, 'sawtooth'); },
            signal() { if (free('signal', 0.4)) run([12, 7], 0.16, 'glass', 0.07); }, train() { noise(now(), 1.1, 320, 0.12, 'lowpass', fx); for (let i = 0; i < 4; i++) noise(now() + i * 0.21, 0.04, 1500, 0.07, 'bandpass', fx); }, roof() { if (free('roof', 0.09)) noise(now(), 0.03, 2600, 0.05, 'bandpass', fx); }, aboard() { sweep(220, 440, now(), 0.12, 0.12, 'triangle'); }, punctual() { run([7, 12], 0.06, 'box', 0.14); }, punch() { noise(now(), 0.03, 3200, 0.2, 'highpass', fx); run([12, 16], 0.05, 'glass', 0.1); },
            harvest() { run([4, 7, 11], 0.04, 'harp', 0.13); if (free('bee', 0.2)) sweep(230, 290, now(), 0.35, 0.05, 'sawtooth'); }, bloom() { if (free('bloom', 0.12)) run([9], 0.05, 'glass', 0.05); }, munch() { sweep(300, 180, now(), 0.09, 0.16, 'triangle'); noise(now(), 0.07, 900, 0.14, 'bandpass', fx); },
            /* The balloon: rubber on something, its last breath, and somebody blowing it up again. */
            bonk(v) { sweep(v === 1 ? 190 : 260, v === 1 ? 70 : 150, now(), v === 2 ? 0.06 : 0.14, v === 2 ? 0.1 : 0.24, 'sine'); },
            puff(v) { if (v) sweep(240, 620, now(), 0.3, 0.14, 'triangle'); else { sweep(700, 120, now(), 0.5, 0.18, 'sawtooth'); noise(now(), 0.4, 1800, 0.12, 'bandpass', fx); } },
            meet(v) { run(v ? [0, 7] : [7, 4], 0.05, 'glass', 0.12); },
            tear() { for (let i = 0; i < 3; i++) noise(now() + i * 0.05, 0.12, 1200 + i * 700, 0.22, 'bandpass', fx); },
            fold() { run([9, 7, 4, 2], 0.05, 'pluck', 0.12); },
            lamp(v) { run([v * 2, v * 2 + 7], 0.03, 'box', 0.16); },
            shutter(v) { noise(now(), 0.03, 3200, 0.24, 'highpass', fx); noise(now() + (v ? 0.05 : 0.09), 0.05, 900, 0.2, 'bandpass', fx); },
            part(v) { run(v ? [2, 4, 7] : [4, 1], 0.05, 'choir', 0.12); },
            channel(v) { noise(now(), 0.18, 2400, 0.16, 'bandpass', fx); run([v || 0, 9 - (v || 0)], 0.06, 'stab', 0.14); },
            choke() { if (free('choke', 0.08)) { sweep(170, 55, now(), 0.22, 0.26, 'sawtooth'); noise(now(), 0.16, 420, 0.22, 'bandpass', fx); } },
            
            stage() { run([0, 4, 7], 0.09, 'glass', 0.16); }, clear() { run([0, 2, 4, 7], 0.08); }, perfect() { run([0, 2, 4, 7, 9, 11, 14], 0.075); run([0, 2, 4, 7, 9, 11, 14], 0.075, 'glass', 0.12, 1); },
            boss() { sweep(70, 38, now(), 1.6, 0.4, 'sawtooth'); run([0, 1, 0], 0.32, 'deep', 0.4, -1); }, bossPart() { sweep(300, 60, now(), 0.4, 0.24, 'thin'); noise(now(), 0.3, 700, 0.24, 'bandpass', fx); },
            bossPhase() { run([7, 4, 1, 0], 0.09, 'organ', 0.12, -1); noise(now(), 0.45, 400, 0.24, 'bandpass', fx); },
            bossBows() { run([9, 7, 4, 2, 0], 0.24, 'glass', 0.12); tone('choir', pitch(0, -1), now() + 1.2, 1.4, 0.06, fx, 0); },
            bossDown() { sweep(220, 26, now(), 2, 0.4, 'sawtooth'); for (let i = 0; i < 8; i++) noise(now() + i * 0.22, 0.24, 300 + i * 160, 0.2, 'bandpass', fx); run([0, 2, 4, 7, 9, 11, 14, 16], 0.2, 'glass', 0.14); },
            start() { run([0, 4, 7, 9], 0.07); }, over() { run([7, 6, 4, 2, 0], 0.2, 'glass', 0.2); }, menu() { if (free('menu', 0.04)) tone('drop', pitch(4), now(), 0.05, 0.14, fx, 0); }
        };
        /* The last one plays with the tape, and it can be seen why: when it changes, starves or goes quiet, the tape is dragged down and comes back up to
           speed. In between it runs as steadily as every other piece. What it is fed muffles it, and leaves its pitch alone. */
        let weight = 0, hollow = 0, dragged = -99, depth = 0, length = 1, tapeOn = false, cut = 0;
        const drag = (much, seconds) => { dragged = now(); depth = much; length = seconds; };
        const warp = () => { const p = (now() - dragged) / length; return p >= 1 ? 1 : 1 - depth * Math.min(1, p / 0.12) * (1 - Math.max(0, p - 0.12) / 0.88) ** 2; };
        const tape = {
            feed(v) { weight = Math.max(0, Math.min(1, v || 0)); }, lull(v) { hollow = v || 0; }, starve() { drag(0.55, 3.5); weight = hollow = 0; }, hush(v) { if (v) drag(0.4, 2.2); }, bossPhase() { drag(0.45, 1.8); weight = hollow = 0; }, power() { samples.music.gap(0.9); }, exit() { samples.music.gap(0.25); }, scoreHit() { if (name === 'last') samples.music.gap(0.07); }
        };
        /* Follows the game with the recording of this cue, or with the one that fills in for it. */
        function roll(beat, bpm) {
            const loop = loopOf(name), bar = Math.floor(beat / 4); if (started < 0 || started > bar) started = bar;
            const open = cue?.whole ? 1 : Math.min(1, level + 0.25 + (bar - started) * 0.05);
            const heard = samples.music.follow(loop?.file, loop?.free ? {warp: name === 'last' ? warp() : null, bend: loop.bend || 1, back: !!loop.back} : {beat, bpm, back: !!loop?.back !== turned});
            tapeOn = !!heard; taped = heard ? keys[heard + bpm] || (keys[heard + bpm] = keyOf(heard, loop?.file === heard && !loop.free ? bpm : 0)) : null;
            const clear = 1800 * 2 ** (3.4 * open - (name === 'last' ? Math.max(3 * hollow, 1.2 * weight) : 0)); if (Math.abs(clear - cut) > 60) { cut = clear; veil.frequency.setTargetAtTime(cut, now(), 0.4); }
        }
        function plain(value, kind, type) {
            const [, loud = 1, , , gap = 0, {kinds, by, tone: made} = {}] = RECORDED[type] || []; if (!made || !free(type, gap || 0.05)) return;
            const k = kinds ? 2 ** (noteOf(kind, kinds) / 12) : by ? by(value, kind)[1] : 1; sweep(made[0] * k, made[1] * k, now(), made[2], 0.2 * loud, 'triangle');
        }
        function record(type, value, kind) {
            if (!samples) return false;
            let [file, loud = 1, rate = 1, vary = 0, gap = 0, {kinds, by} = {}] = RECORDED[type] || []; if (by) [file, rate] = by(value, kind); if (!file) return false; if (!samples.effects.ready(file)) { samples.effects.load([file]); return false; }
            if (hosted() && type === 'hit') { gap = 0.12; loud *= 0.8; } // glass and wood take a hit more softly than armor, and he has to be heard
            if (gap && !free(type, gap)) return true;
            if (type === 'hush' && !value) return true;
            samples.effects.play(file, {gain: loud, rate: kinds ? rate * 2 ** (noteOf(kind, kinds) / 12) : type === 'swallow' ? rate + (value || 0) * 0.05 : type === 'time' && value === 2 ? 1.6 : rate, vary, back: type === 'time' && value === 1, ...(hosted() && (type === 'hit' || OWN.has(type)) && {out: set()})});
            if (type === 'kill') tone('drop', pitch([0, 2, 4, 7, 9, 7, 4, 2][kills++ % 8], 1), now(), 0.1, 0.1, fx, 0);
            return true;
        }

        let asked = [], tuned = true;
        /* The first music before anything else: an effect that is not there yet is made here, music is not. */
        function want(files) {
            const all = worlds(), i = all.findIndex(w => name === w.music || name === w.bossMusic || name === `${w.music}back`), near = [name, all[i]?.music, all[i + 1]?.music].filter(Boolean);
            // A world's piece is long. With nothing heard yet, the short title theme is kept coming to play until it is there.
            if (!samples.music.playing && !samples.music.ready(files[0]) && !files.includes('void/w4')) files = [...files, 'void/w4'];
            asked = files; tuned = chosen('music') > 0;
            // Music that is switched off is not fetched. What is there already stays, for when it is switched on again.
            const first = tuned ? samples.music.want(files) : samples.music.want(files.filter(samples.music.ready)); if (!tuned) samples.effects.hold(false);
            first.then(() => samples.effects.load(takes ? takes.files('shooter', RECORDED, near) : Object.values(RECORDED).map(([file]) => file)));
        }
        if (samples && !from) want(soon('title'));
        /* The shots and the attacks are made by js/shooter-ears.js, in the key of whatever is heard, with a way out of their own: they never press the music down. */
        let ears = Ears && Ears.create(context, own, {key: () => (taped || cue || CUES.w1).root, from: from?.ears, hit: samples && thrown, way: (boss, id) => HIS.has(boss) && hosted() && /* one of his own, not one that anybody may borrow */ HIS_OWN().has(id) ? set() : null});
        return {
            samples, get ears() { return ears; },
            /* Every frame of a game that is played, or null when it is not. */
            hear(game) { hosting = !!game?.boss?.on && HIS.has(game.boss.def.id); try { ears?.hear(game); } catch (error) { ears = null; console.error('The shots are silent from here:', error); } }, // a sound must never stop the game
            cue(next) {
                if (next === name) return;
                name = next; cue = CUES[next] || (/^mini-/.test(next) ? cue : null); started = -1; turned = false; hallIn.gain.setTargetAtTime(cue && cue.hall || 0.12, now(), 0.3);
                if (!samples) return;
                want(soon(next)); if (next === 'last') voices()?.load('void', context.sampleRate); if (next === 'host') samples.effects.load([TALK.file, ...Object.values(HOST).map(([file]) => file)], true);
                if (next === 'off') samples.music.stop(1.8, {sag: true});
                weight = hollow = 0; dragged = -99;
            },
            /* Who waits in this stage: a piece of its own is fetched on the way there. */
            expect(id) { if (expect(id) && samples && name && coming) want(soon(name)); },
            intensity(v) { level = v; },
            /* A line of the last boss is appearing: its chatter instead of the one recorded murmur. False: there is none, play the murmur. */
            speak(who, text, muted) {
                const chatter = voices(); if (!samples || !SPEAKERS[who] || !text) return false;
                if (SPEAKERS[who].talks && !muted?.() && chat(text)) { ears?.takes('murmur'); return true; }
                if (!chatter?.ready('void')) return false;
                ears?.takes('murmur'); return chatter.line(SPEAKERS[who], text, {context, out: over, seconds: TYPED, muted});
            },
            hush() { voices()?.hush(); silence(); },
            /* The player moved one of the two: it glides there. `share` is how much of the music is let through while the game waits. */
            volume(share = 1) {
                const glide = (param, value) => param.setTargetAtTime(value, now(), 0.03);
                glide(under.gain, MUSIC_LEVEL * chosen('music') * share); glide(over.gain, EFFECT_LEVEL * chosen('effects')); glide(own.gain, chosen('effects'));
                if (samples && tuned !== chosen('music') > 0) want(asked.length ? asked : soon('title'));
            },
            /* Called every frame. */
            sync(beat, bpm, playing) {
                if (!samples) return;
                if (name && name !== 'off' && playing && tuned) roll(beat, bpm); else { tapeOn = false; if (name !== 'off') samples.music.stop(0.15); }
            },
            /* The beat that is heard now, for the game to keep time with, or null. */
            get pulse() { return tapeOn ? samples.music.pulse : null; },
            sound(type, value, kind) { if (type === 'shot' && kind) type = 'needle'; if (type === 'flip') turned = !!value; if (ears?.takes(type)) return; if (tapeOn && name === 'last') tape[type]?.(value); if (!record(type, value, kind)) (SOUNDS[type] || plain)(value, kind, type); },
            stop() { voices()?.hush(); silence(); ears?.hear(null); cue = null; name = ''; tapeOn = false; taped = null; samples?.music.stop(0.05); samples?.music.want([]); }
        };
    }
    return {create, CUES, VOICES, SPEAKERS, HOST, TALK, talk, loopOf, miniCue, expect, RECORDED, POWERS, noteOf, soon};
});

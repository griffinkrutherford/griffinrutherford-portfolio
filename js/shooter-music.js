/*
 * Music and sounds of the homepage shooter. Recorded loops and effects come from js/arcade-samples.js; the written tunes
 * below play whenever a recording is missing or still on its way, so the ship never flies in silence.
 * One short tune runs through the whole journey: bright in Moonpool, backwards in The Seam, in pieces behind everything,
 * and whole again at the end. Notes are placed on the game's own beat, so firing on the beat can be heard.
 *
 * A tune is written in steps of the scale: 0 is the home note, 7 the one above it; a to f continue after 9.
 * "." is silence and "-" holds the note before. Leads and arpeggios have eight steps a bar, drums and bass sixteen.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterMusic = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const LYDIAN = [0, 2, 4, 6, 7, 9, 11], MAJOR = [0, 2, 4, 5, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], MINOR = [0, 2, 3, 5, 7, 8, 10], HARMONIC = [0, 2, 3, 5, 7, 8, 11], SPICE = [0, 1, 4, 5, 7, 8, 10], WHOLE = [0, 2, 4, 6, 8, 10, 12], PHRYGIAN = [0, 1, 3, 5, 7, 8, 10];
    /* The tune of the journey. */
    const TIDE = ['4-7-6-4-', '2-.4-3--', '1-4-3-1-', '2---..4.'], TIDE2 = ['4-7-9-8-', '7-6-4-.2', '3-5-4-2-', '0---....'];
    const backwards = bars => bars.slice().reverse().map(bar => [...bar.replace(/-/g, '.')].reverse().join(''));
    const FOUR = 'x...x...x...x...', SOFT = 'x.....x...x.....', HALF = 'x.........x.....', HEART = 'x..x............', BACK = '....x.......x...', LATE = '........x.......', HATS = '..x...x...x...x.', FAST = 'x.xxx.xxx.xxx.xx', TICK = 'x...x...x...x..x', ROLL = 'x..x..x.x..x..x.';

    /* root: home note (MIDI). chords: one step of the scale per bar. voice names are in VOICES below. */
    const CUES = {
        w1: {root: 63, scale: LYDIAN, chords: [0, 2, 4, 0], bass: '0...0..04...2...', arp: '02479742', lead: [TIDE, TIDE2], voices: ['pulse', 'drop', 'round'], kick: SOFT, snare: LATE, hat: HATS, pad: 0.5},
        w2: {root: 60, scale: HARMONIC, chords: [0, 0, 3, 4], bass: '0.......4.......', arp: '.4.4.4.4', lead: [['0.24.420', '7-6-4---', '3.57.753', '4-6-8---'], ['7.7.6.7.', '4.4.2.4.', '3.5.7.5.', '6---6.8.']], voices: ['box', 'stab', 'tuba'], kick: 'x.......x.......', snare: '....x.......x..x', hat: TICK, pad: 0},
        w3: {root: 62, scale: DORIAN, chords: [0, 3, 6, 4], bass: '0..2..4...2.0...', arp: '0247b742', lead: [['4-5-4---', '5-7-5-3-', '1---3-4-', '1---....'], ['7-8-7---', '5-7-9-8-', '6---5-4-', '4---....']], voices: ['reed', 'harp', 'pluck'], kick: HALF, snare: BACK, hat: ROLL, pad: 0.6},
        w4: {root: 57, scale: SPICE, chords: [0, 1, 0, 0], bass: '0..0..7.0..04.1.', arp: '0.4.7.4.', lead: [['7-8-7-4-', '5-4-1-0-', '4-5-4-1-', '2-1-0---'], ['b-a-8-7-', '8-7-5-4-', '4-5-4-2-', '1---0---']], voices: ['slide', 'drop', 'round'], kick: ROLL, snare: BACK, hat: '..xx..x...xx..x.', pad: 0.4},
        /* The arpeggio climbs one step each bar and never gets anywhere. */
        w5: {root: 58, scale: HARMONIC, chords: [0, 1, 2, 3, 4, 5, 6, 7], bass: '0.0.4.0.0.4.2.4.', arp: '02472479', lead: [['0-2-4---', '1-3-5---', '2-4-6---', '3-5-7---', '4-6-8---', '5-7-9---', '6-8-a---', '7---....']], voices: ['organ', 'organ', 'round'], kick: FOUR, snare: BACK, hat: HATS, pad: 0.5, hall: 0.5},
        w6: {root: 56, scale: PHRYGIAN, chords: [0, 0, 1, 0], bass: '0.......0..0....', arp: '9.7.4.2.', lead: [backwards(TIDE), backwards(TIDE2)], voices: ['choir', 'glass', 'deep'], kick: HEART, snare: '............x...', hat: '......x.......x.', pad: 0.9, hall: 0.6},
        w7: {root: 51, scale: WHOLE, chords: [0, 0, 2, 1], bass: '0...............', arp: '7...4..2', lead: [['4-7-....', '........', '..7-6-4-', '........'], ['0.24....', '....4-54', '........', '7-8.....'], ['4-7-6-4-', '........', '2-......', '........']], voices: ['glass', 'choir', 'deep'], kick: HEART, snare: '................', hat: '..............x.', pad: 1, hall: 0.8},

        b1: {root: 60, scale: DORIAN, chords: [0, 0, 5, 6], bass: '0.00.0040.00.062', arp: '07472747', lead: [['4-7-6-4-', '2-4-2---', '5-7-9-7-', '8-6-3---']], voices: ['pulse', 'drop', 'saw'], kick: FOUR, snare: BACK, hat: FAST, pad: 0.3},
        b2: {root: 57, scale: HARMONIC, chords: [0, 3, 4, 0], bass: '0.4.0.4.0.4.0.46', arp: '.7.7.7.7', lead: [['7.8.7.4.', '5.3.5.7.', '6.6.4.6.', '7-8-7---'], ['0.2.4.7.', '9.7.7.5.', '6.4.4.3.', '2-1-0---']], voices: ['box', 'stab', 'tuba'], kick: FOUR, snare: '....x..x....x.xx', hat: TICK, pad: 0},
        b3: {root: 59, scale: MINOR, chords: [0, 5, 3, 4], bass: '0..00..00..04.2.', arp: '0247a742', lead: [['7-6-7-4-', '5---4-2-', '3-4-5-7-', '6---4---'], ['b-a-9-7-', '9---7-5-', '7-5-4-3-', '4---....']], voices: ['reed', 'harp', 'saw'], kick: 'x..x..x.x...x...', snare: BACK, hat: FAST, pad: 0.5},
        b4: {root: 55, scale: SPICE, chords: [0, 0, 1, 4], bass: '0.07.01.0.07.41.', arp: '07471747', lead: [['7-8-b-8-', '7---5-4-', '8-7-5-4-', '1---4---'], ['4-5-7-8-', 'b---9-8-', '7-8-7-5-', '4---....']], voices: ['slide', 'drop', 'saw'], kick: ROLL, snare: BACK, hat: FAST, pad: 0.5},
        b5: {root: 57, scale: HARMONIC, chords: [0, 2, 4, 6, 7, 5, 3, 1], bass: '0.7.0.7.0.7.4.2.', arp: '0479b974', lead: [['0-4-7---', '2-6-9---', '4-8-b---', '6-a-d---', '7-b-9-7-', '5-9-7-5-', '3-7-5-3-', '1---....']], voices: ['organ', 'organ', 'saw'], kick: FOUR, snare: BACK, hat: FAST, pad: 0.6, hall: 0.5},
        b6: {root: 54, scale: PHRYGIAN, chords: [0, 1, 0, 1], bass: '0..0..0.0..0..1.', arp: '7.8.7.4.', lead: [['7---8---', '7---5---', '7---4---', '1-------'], ['b---8---', '9---8---', '7---4---', '5-------']], voices: ['choir', 'glass', 'saw'], kick: 'x..x....x..x....', snare: LATE, hat: ROLL, pad: 1, hall: 0.6},
        b7: {root: 58, scale: MINOR, chords: [0, 2, 4, 0], bass: '0.0.00.00.0.0.42', arp: '7.4.7.4.', lead: [backwards(['4-7-6-4-', '2-.4-3--', '1-4-3-1-', '2---..4.']), ['4-7-6-4-', '2-4-3---', '1-4-3-1-', '2---4---']], voices: ['pulse', 'glass', 'saw'], kick: 'x...x...x..xx...', snare: BACK, hat: ROLL, pad: 0.6, hall: 0.3},
        final: {root: 51, scale: MINOR, chords: [0, 2, 4, 0, 0, 5, 3, 0], bass: '0.0.0.0.0.0.4.2.', arp: '02479742', lead: [['4-7-6-4-', '2---4-3-', '1-4-3-1-', '2-------', '4-7-9-8-', '7-6-4-2-', '3-5-4-2-', '0-------'], ['b---9---', '9---8---', '8---6---', '7---4---', '7---9---', '9---7---', 'a---7---', '7-------']], voices: ['organ', 'choir', 'saw'], kick: 'x...x...x.x.x...', snare: BACK, hat: FAST, pad: 1, hall: 0.6},
        /* A lullaby on a music box that has started to run down, over the hum of a refrigerator. */
        w8: {root: 57, scale: HARMONIC, chords: [0, 5, 3, 4], bass: '0.......0.......', arp: '4.7.4.2.', lead: [['4---7-6-', '4-2-....', '3---5-4-', '1---....'], ['7---9-8-', '7-4-....', '6-.5-.4-', '....2---']], voices: ['box', 'glass', 'deep'], kick: HEART, snare: '................', hat: '....x.......x...', pad: 0.7, hall: 0.5},
        b8: {root: 53, scale: HARMONIC, chords: [0, 0, 5, 4], bass: '0..0..0.4..4..2.', arp: '0.4.7.4.', lead: [['7-7-6-4-', '....4-3-', '5-5-4-2-', '....1---'], ['7-8-7---', '4-.4-.2-', '3-4-5-6-', '7---....']], voices: ['reed', 'box', 'tuba'], kick: 'x.....x.x.....x.', snare: '....x.......x..x', hat: TICK, pad: 0.4, hall: 0.3},
        /* A slow jazz bass that gulps, and a choir that never quite closes its mouth. */
        w9: {root: 50, scale: PHRYGIAN, chords: [0, 1, 0, 4, 0, 1, 5, 4], bass: '0..0....4..3.1..', arp: '7.1.4.1.', lead: [['4--.5-4-', '1---....', '4--.7-5-', '8---7---'], ['....4-5-', '4-1-0---', '7-5-4-1-', '0---....']], voices: ['slide', 'pluck', 'tuba'], kick: HALF, snare: '....x.....x.x...', hat: '..x..x..x..x..x.', pad: 0.8, hall: 0.35},
        b9: {root: 48, scale: PHRYGIAN, chords: [0, 1, 0, 1, 4, 5, 1, 0], bass: '0.0.1.0.0.0.4.1.', arp: '0.1.0.4.', lead: [['7.7.8.7.', '5---4---', '7.7.8.a.', '8---7---'], ['4-5-4-1-', '4-5-7-8-', 'b---8---', '7---....']], voices: ['choir', 'stab', 'saw'], kick: FOUR, snare: BACK, hat: FAST, pad: 0.7, hall: 0.3},
        /* The tune of the journey, heard through the wall of the next room. When time turns, so does it. */
        w10: {root: 52, scale: MINOR, chords: [0, 0, 5, 3], bass: '0...............', arp: '0...7...', lead: [TIDE, ['........', '....4---', '3-------', '........']], voices: ['glass', 'box', 'deep'], kick: HEART, snare: '................', hat: '................', pad: 1, hall: 0.7},
        w10back: {root: 52, scale: MINOR, chords: [3, 5, 0, 0], bass: '..............0.', arp: '...7...0', lead: [backwards(TIDE)], voices: ['reed', 'glass', 'deep'], kick: '............x..x', snare: '................', hat: '................', pad: 1, hall: 0.8, whole: true},
        /* The last one hums the tune of the journey a little too slowly, with too many voices. */
        last: {root: 46, scale: PHRYGIAN, chords: [0, 0, 1, 0, 0, 0, 5, 1], bass: '0.......0...1...', arp: '0.1.0...', lead: [[...TIDE], backwards(TIDE), ['0---1---', '0-------', '4---5---', '1-------']], voices: ['choir', 'glass', 'saw'], kick: HEART, snare: '................', hat: '................', pad: 1, hall: 0.8, whole: true},
        off: {root: 46, scale: MINOR, chords: [0], bass: '................', arp: '........', lead: [['........']], voices: ['glass', 'glass', 'deep'], kick: '................', snare: '................', hat: '................', pad: 0, hall: 0.6, whole: true},
        title: {root: 63, scale: LYDIAN, chords: [0, 2, 4, 0], bass: '0...............', arp: '0.4.7.4.', lead: [TIDE, ['........', '........', '........', '........']], voices: ['glass', 'drop', 'round'], kick: '................', snare: '................', hat: '................', pad: 0.7, hall: 0.4, whole: true},
        ending: {root: 63, scale: MAJOR, chords: [0, 2, 4, 0, 0, 5, 3, 0], bass: '0.......4.......', arp: '02474747', lead: [[...TIDE, ...TIDE2]], voices: ['box', 'harp', 'round'], kick: SOFT, snare: LATE, hat: HATS, pad: 0.9, hall: 0.4, whole: true}
    };

    /* [waves with pitch ratio and share], attack, how long it rings on its own, filter. */
    const VOICES = {
        pulse: {parts: [['thin', 1, 0.5], ['thin', 1.004, 0.4]], attack: 0.006, ring: 0.9, cut: 3800, vibrato: 1},
        box: {parts: [['sine', 2, 0.7], ['sine', 5.52, 0.14], ['triangle', 4, 0.12]], attack: 0.002, ring: 0.7, cut: 9000, pluck: true},
        reed: {parts: [['triangle', 1, 0.8], ['thin', 1.003, 0.16]], attack: 0.03, ring: 1, cut: 2600, vibrato: 1.4},
        slide: {parts: [['sine', 1, 0.7], ['thin', 1, 0.2]], attack: 0.02, ring: 1, cut: 2400, vibrato: 1.6, glide: true},
        organ: {parts: [['sine', 1, 0.45], ['sine', 2, 0.3], ['sine', 3, 0.16], ['sine', 4, 0.12]], attack: 0.012, ring: 1, cut: 6000},
        choir: {parts: [['sawtooth', 1, 0.3], ['sawtooth', 1.007, 0.3], ['sawtooth', 0.994, 0.3]], attack: 0.12, ring: 1.3, cut: 900, vibrato: 1.2, vowel: true},
        glass: {parts: [['sine', 2, 0.55], ['sine', 2.01, 0.35], ['sine', 6.1, 0.06]], attack: 0.01, ring: 1.6, cut: 9000, pluck: true},
        drop: {parts: [['sine', 2, 0.8], ['triangle', 1, 0.3]], attack: 0.003, ring: 0.22, cut: 5000, pluck: true},
        harp: {parts: [['triangle', 1, 0.7], ['sine', 2, 0.25]], attack: 0.003, ring: 0.45, cut: 4200, pluck: true},
        stab: {parts: [['thin', 1, 0.4], ['thin', 1.335, 0.35]], attack: 0.004, ring: 0.09, cut: 2200, pluck: true},
        pluck: {parts: [['triangle', 1, 0.9]], attack: 0.004, ring: 0.3, cut: 900, pluck: true},
        round: {parts: [['triangle', 1, 0.8], ['sine', 0.5, 0.3]], attack: 0.006, ring: 0.32, cut: 800, pluck: true},
        tuba: {parts: [['sawtooth', 1, 0.4], ['triangle', 1, 0.5]], attack: 0.012, ring: 0.26, cut: 620, pluck: true},
        saw: {parts: [['sawtooth', 1, 0.45], ['sawtooth', 1.006, 0.35]], attack: 0.004, ring: 0.17, cut: 760, pluck: true},
        deep: {parts: [['sine', 1, 0.9], ['triangle', 1.01, 0.25]], attack: 0.03, ring: 1.4, cut: 420, pluck: true}
    };
    /* The recording that stands in for each cue. The last boss and the title keep their own time; everything else is on the beat. */
    const loops = {title: {file: 'void/theme', free: true}, ending: {file: 'void/theme', free: true}, last: {file: 'void/last', free: true}, w10back: {file: 'void/w10', back: true}, final: {file: 'void/boss'}};
    for (let w = 1; w <= 10; w++) { loops[`w${w}`] = {file: `void/w${w}`}; if (w < 10) loops[`b${w}`] = {file: 'void/boss'}; }
    /* What will be needed soon, most urgent first. */
    const soon = name => {
        const w = Number(/\d+/.exec(name)?.[0] || (name === 'final' ? 7 : 0));
        if (name === 'last' || name === 'off') return ['void/last', 'void/theme'];
        if (name === 'final' || name === 'ending') return [loops[name].file, 'void/theme', 'void/last', 'void/w8'];
        return w ? [loops[name]?.file, w < 10 ? 'void/boss' : 'void/last', `void/w${w}`, w < 10 ? `void/w${w + 1}` : 'void/theme'] : ['void/theme', 'void/w1', 'void/boss'];
    };
    /* Every power-up has its own note, so the ear knows which one it was: half tones up or down. A kind that is not named finds one by its letters. */
    const POWERS = {halo: 0, prism: 4, echo: 7, slow: -5}, STEPS = [0, 2, 4, 7, 9, 12, -3, -5];
    const noteOf = (kind, kinds = POWERS) => kind ? kinds[kind] ?? STEPS[[...kind].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % STEPS.length] : 0;
    /* The recording for each event: name, loudness, speed, how much the speed varies, and the shortest time between two.
       A new event needs one line here and its file. The last place is for {kinds: half tones for each kind, tone: [from, to, seconds]},
       and the tone is what plays without the file, unless SOUNDS below has something better.
       What is not here is always made on the spot: the climbing notes of a chain and the letters it sings mean something by their pitch. */
    const RECORDED = {
        shot: ['shot', 0.2, 1, 0.05, 0.05], hit: ['hit', 0.3, 1, 0.08, 0.05], deflect: ['hit', 0.25, 1.7, 0.08, 0.07], kill: ['pop', 0.42, 1, 0.1, 0.03],
        capture: ['capture', 0.8], beam: ['beam', 0.5, 1, 0, 0.4], rescue: ['rescue', 0.8], extraLife: ['life', 0.8], lost: ['over', 0.6, 1.3], item: ['pickup', 0.7, 1, 0, 0, {kinds: POWERS}], mix: ['mix', 0.9], capsule: ['capsule', 0.55, 0.85],
        playerHit: ['boom', 1], mirror: ['mirror', 0.6], wall: ['wall', 0.8, 1, 0.04, 0.4], crash: ['crash', 0.9], time: ['time', 0.6], swallow: ['gulp', 0.4, 1.3, 0.15, 0.06], hatch: ['hatch', 0.5, 1, 0.1, 0.05], choke: ['choke', 0.7, 1, 0.12, 0.08],
        murmur: ['murmur', 0.4, 0.9, 0.08, 0.8], say: ['said', 0.75, 1, 0.08, 0.1], feed: ['gulp', 0.5, 0.7, 0.1, 0.09], starve: ['howl', 0.9], squeeze: ['squeeze', 0.7], exit: ['portal', 0.8], scoreHit: ['capsule', 0.45, 1.25, 0.05, 0.05], repay: ['repay', 0.8],
        hush: ['hush', 0.7], power: ['tube', 0.9], dot: ['dot', 0.7], dotOut: ['tube', 0.5, 1.5], dotKept: ['kept', 0.8],
        stage: ['mirror', 0.4, 0.8], clear: ['clear', 0.8], perfect: ['award', 0.9], boss: ['boss-in', 1], bossPart: ['boss-hurt', 0.8, 1.2], bossPhase: ['boss-hurt', 0.9], bossDown: ['boss-down', 1], start: ['start', 0.8], over: ['over', 0.9], menu: ['menu', 0.4, 1, 0, 0.04]
    };
    const MUSIC_LEVEL = 1.4, EFFECT_LEVEL = 1.6;
    const stepOf = letter => letter >= '0' && letter <= '9' ? letter.charCodeAt(0) - 48 : letter >= 'a' && letter <= 'f' ? letter.charCodeAt(0) - 87 : -1;

    /* Samples is window.ArcadeSamples, or nothing: then every sound is made here. */
    function create(context, output, Samples = null) {
        const master = context.createDynamicsCompressor(), band = context.createGain(), fx = context.createGain(), hallIn = context.createGain(), echo = context.createDelay(1), again = context.createGain(), echoOut = context.createGain();
        master.threshold.value = -14; master.ratio.value = 5; master.connect(output);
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

        let cue = null, name = '', level = 0.4, done = -1, started = 0, lastPitch = 0, chord = 0, kills = 0; const recent = {};
        /* Recordings have a way out of their own. The veil lets less of the music through in a quiet stage. */
        const tapes = context.createDynamicsCompressor(), veil = context.createBiquadFilter(), under = context.createGain(), over = context.createGain();
        tapes.threshold.value = -9; tapes.ratio.value = 8; tapes.attack.value = 0.002; tapes.connect(output); veil.type = 'lowpass'; veil.Q.value = 0.4; veil.frequency.value = 9000;
        under.gain.value = MUSIC_LEVEL; over.gain.value = EFFECT_LEVEL; veil.connect(under).connect(tapes); over.connect(tapes);
        const samples = Samples && Samples.create(context, {effects: over, music: veil});
        /* While a recording plays, the few notes made on the spot are in its key. */
        let taped = null; const keys = {};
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
                g.gain.value = share; o.frequency.setValueAtTime((v.glide && lastPitch ? lastPitch : freq) * ratio, start); if (v.glide && lastPitch) o.frequency.exponentialRampToValueAtTime(freq * ratio, start + 0.07);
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

        /* Plays everything that falls on one sixteenth. Layers come in one by one, sooner in a wilder stage. */
        function play(index, at, sixteenth, drums = false) {
            const c = cue, bar = Math.floor(index / 16), step = index % 16, here = bar - started, build = c.whole ? 1 : level + Math.min(0.3, here * 0.035), eighth = step >> 1, fresh = !(step & 1);
            chord = drums ? 0 : c.chords[bar % c.chords.length];
            if (c.kick[step] === 'x') { sweep(150, 44, at, 0.16, 0.62, 'sine', band); }
            if (build > 0.3 && c.snare[step] === 'x') { noise(at, 0.13, 1700, 0.2, 'bandpass'); sweep(210, 150, at, 0.07, 0.14, 'triangle', band); }
            if (build > 0.42 && c.hat[step] === 'x') noise(at, step % 4 === 2 ? 0.05 : 0.028, 7400, step % 4 === 2 ? 0.075 : 0.045);
            if (drums) return;
            const low = stepOf(c.bass[step]); if (low >= 0) tone(c.voices[2], pitch(chord + low, -2), at, sixteenth * 2, 0.4, band, 0);
            if (c.pad && step === 0) for (let k = 0; k < 3; k++) tone('choir', pitch(chord + k * 2, -1), at, sixteenth * 15, 0.045 * c.pad, band, 0.3);
            if (!fresh) return;
            const arp = stepOf(c.arp[(eighth + (bar & 1) * 0) % 8]); if (arp >= 0 && (build > 0.26 || here > 1)) tone(c.voices[1], pitch(chord + arp, 0), at, sixteenth * 2, 0.085, band, 0.35);
            if (here < 2 && !c.whole && level < 0.9) return;
            const section = Math.floor(bar / c.chords.length), part = c.lead[section % c.lead.length], row = part[bar % part.length], note = stepOf(row[eighth]); if (note < 0) return;
            let hold = 1; while (row[eighth + hold] === '-') hold++;
            const freq = pitch(note, 0); tone(c.voices[0], freq, at, sixteenth * 2 * hold, 0.15, band, 0.4); lastPitch = freq;
            if (build > 0.85) tone(c.voices[0], pitch(note - 2, 0), at, sixteenth * 2 * hold, 0.06, band, 0.4);
        }

        const now = () => context.currentTime;
        /* Sounds that could pile up wait their turn. */
        const free = (type, gap) => { const t = now(); if (t - (recent[type] || -9) < gap) return false; recent[type] = t; return true; };
        const run = (steps, gap, voice = 'box', loud = 0.22, octave = 0) => steps.forEach((s, i) => tone(voice, pitch(s, octave), now() + i * gap, gap * 2, loud, fx, 0));
        const floorStep = v => Math.floor((v || 0) * 6);
        const SOUNDS = {
            shot() { if (free('shot', 0.05)) sweep(1250, 420, now(), 0.06, 0.045, 'thin'); },
            hit() { if (free('hit', 0.05)) { sweep(330, 220, now(), 0.05, 0.1, 'triangle'); } },
            deflect() { if (free('deflect', 0.07)) sweep(2100, 1700, now(), 0.04, 0.045, 'triangle'); },
            /* Every kill plays the next note of the chord that is sounding. */
            kill() { if (!free('kill', 0.03)) return; const s = chord + [0, 2, 4, 7, 9, 7, 4, 2][kills++ % 8]; tone('drop', pitch(s, 1), now(), 0.1, 0.2, fx, 0); noise(now(), 0.09, 900, 0.12, 'bandpass', fx); },
            combo(v) { run([0, 2, 4, 7].slice(0, 2 + Math.min(2, v || 0)), 0.05, 'box', 0.13); },
            capture() { sweep(900, 120, now(), 0.9, 0.2, 'thin'); }, beam() { if (free('beam', 0.4)) sweep(180, 420, now(), 0.7, 0.1, 'thin'); },
            /* Captured fighters: a lock and relief; two that grow into one; one that comes off the wing. And a mixture that has run out. */
            captured() { tone('deep', pitch(0), now(), 0.12, 0.25, fx, 0); run([4, 7, 11], 0.08, 'box', 0.18); },
            fuse() { sweep(90, 700, now(), 0.6, 0.16, 'triangle'); run([0, 1, 4, 5, 7], 0.09, 'glass', 0.14); [0, 7, 11].forEach(s => tone('box', pitch(s), now() + 0.55, 0.8, 0.2, fx, 0)); },
            loose() { run([4, 1], 0.12, 'drop', 0.18); }, ebb() { sweep(620, 300, now(), 0.4, 0.07, 'triangle'); },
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
            choke() { if (free('choke', 0.08)) { sweep(170, 55, now(), 0.22, 0.26, 'sawtooth'); noise(now(), 0.16, 420, 0.22, 'bandpass', fx); } },
            stage() { run([0, 4, 7], 0.09, 'glass', 0.16); }, clear() { run([0, 2, 4, 7], 0.08); }, perfect() { run([0, 2, 4, 7, 9, 11, 14], 0.075); run([0, 2, 4, 7, 9, 11, 14], 0.075, 'glass', 0.12, 1); },
            boss() { sweep(70, 38, now(), 1.6, 0.4, 'sawtooth'); run([0, 1, 0], 0.32, 'deep', 0.4, -1); }, bossPart() { sweep(300, 60, now(), 0.4, 0.24, 'thin'); noise(now(), 0.3, 700, 0.24, 'bandpass', fx); },
            bossPhase() { run([7, 4, 1, 0], 0.09, 'organ', 0.12, -1); noise(now(), 0.45, 400, 0.24, 'bandpass', fx); },
            bossDown() { sweep(220, 26, now(), 2, 0.4, 'sawtooth'); for (let i = 0; i < 8; i++) noise(now() + i * 0.22, 0.24, 300 + i * 160, 0.2, 'bandpass', fx); run([0, 2, 4, 7, 9, 11, 14, 16], 0.2, 'glass', 0.14); },
            start() { run([0, 4, 7, 9], 0.07); }, over() { run([7, 6, 4, 2, 0], 0.2, 'glass', 0.2); }, menu() { if (free('menu', 0.04)) tone('drop', pitch(4), now(), 0.05, 0.14, fx, 0); }
        };
        /* The last one plays with the tape: it sags, it sinks as it is fed, and now and then it nearly stops. */
        let weight = 0, hollow = 0, sagged = -99, tapeOn = false, cut = 0, ahead = false;
        const bend = () => { const t = now(), dip = Math.max(0, Math.sin(t * 0.53) * Math.sin(t * 0.31) - 0.7) / 0.3, sag = Math.max(0, 1 - (t - sagged) / 3.5); return Math.max(0.4, 0.97 + 0.018 * Math.sin(t * 0.7) + 0.01 * Math.sin(t * 1.9) - 0.3 * dip - 0.14 * weight - 0.45 * sag); };
        const tape = {
            feed(v) { weight = Math.max(0, Math.min(1, v || 0)); }, lull(v) { hollow = v || 0; }, starve() { sagged = now(); weight = hollow = 0; }, hush() { sagged = now() - 1; }, power() { samples.music.gap(0.9); }, exit() { samples.music.gap(0.25); }, scoreHit() { if (name === 'last') samples.music.gap(0.07); }
        };
        /* Follows the game with the recording of this cue. False if there is none to hear yet. */
        function roll(beat, bpm) {
            const loop = samples && loops[name]; if (!loop) return false;
            const own = samples.list.music[loop.file], here = Math.floor(beat / 4) - Math.max(0, started), open = cue.whole ? 1 : Math.min(1, level + 0.25 + here * 0.05);
            if (!samples.music.follow(loop.file, loop.free ? {bend: name === 'last' ? bend() : 1} : {beat, bpm, back: !!loop.back})) return false;
            const clear = 1800 * 2 ** (3.4 * open - (name === 'last' ? 3 * hollow : 0)); if (Math.abs(clear - cut) > 60) { cut = clear; veil.frequency.setTargetAtTime(cut, now(), 0.4); }
            if (!tapeOn) { tapeOn = true; chord = 0; }
            taped = keys[loop.file] || (keys[loop.file] = {root: own.root, scale: own.minor ? MINOR : MAJOR});
            return !own.loose || 'drums';
        }
        function plain(value, kind, type) {
            const [, loud = 1, , , gap = 0, {kinds, tone: made} = {}] = RECORDED[type] || []; if (!made || !free(type, gap || 0.05)) return;
            const k = kinds ? 2 ** (noteOf(kind, kinds) / 12) : 1; sweep(made[0] * k, made[1] * k, now(), made[2], 0.2 * loud, 'triangle');
        }
        function record(type, value, kind) {
            if (!samples) return false;
            const [file, loud = 1, rate = 1, vary = 0, gap = 0, {kinds} = {}] = RECORDED[type] || []; if (!file || !samples.effects.ready(file)) return false;
            if (gap && !free(type, gap)) return true;
            if (type === 'hush' && !value) return true;
            samples.effects.play(file, {gain: loud, rate: kinds ? rate * 2 ** (noteOf(kind, kinds) / 12) : type === 'swallow' ? rate + (value || 0) * 0.05 : type === 'time' && value === 2 ? 1.6 : rate, vary, back: type === 'time' && value === 1});
            if (type === 'kill') tone('drop', pitch([0, 2, 4, 7, 9, 7, 4, 2][kills++ % 8], 1), now(), 0.1, 0.1, fx, 0);
            return true;
        }

        // Effects first: they are small and everybody hears them at once. Then the music of the cue that is on.
        samples?.effects.load([...new Set(Object.values(RECORDED).map(([file]) => file))]).then(() => { ahead = true; if (name) samples.music.want(soon(name)); });
        return {
            samples,
            cue(next) {
                if (next === name) return;
                const before = loops[name]; name = next; cue = CUES[next] || null; done = -1; started = -1; lastPitch = 0; const t = now(); hallIn.gain.setTargetAtTime(cue && cue.hall || 0.12, t, 0.3);
                if (!samples) return;
                if (ahead) samples.music.want(soon(next));
                if (next === 'off') samples.music.stop(1.8, {sag: true}); else if (before && !loops[next]) samples.music.stop(0.4);
                weight = 0; sagged = -99;
            },
            intensity(v) { level = v; },
            /* Called every frame. Looks a little ahead and books the notes that are due. */
            sync(beat, bpm, playing) {
                if (!cue || !playing) { done = -1; tapeOn = false; samples?.music.stop(0.15); return; }
                const sixteenth = 15 / bpm, at = beat * 4; let first = Math.ceil(at - 0.001);
                if (done < 0 || done > at + 8 || done < at - 8) { done = first - 1; if (started < 0 || started > first / 16) started = Math.floor(first / 16); echo.delayTime.setTargetAtTime(sixteenth * 3, now(), 0.05); }
                const rolled = roll(beat, bpm);
                if (!rolled) { taped = null; tapeOn = false; }
                if (rolled === true) { done = Math.max(first - 1, Math.floor(at + 0.11 / sixteenth)); return; }
                for (let i = Math.max(first, done + 1); (i - at) * sixteenth < 0.11; i++) { play(i, now() + Math.max(0, i - at) * sixteenth, sixteenth, !!rolled); done = i; }
            },
            sound(type, value, kind) { if (tapeOn && name === 'last') tape[type]?.(value); if (!record(type, value, kind)) (SOUNDS[type] || plain)(value, kind, type); },
            stop() { cue = null; name = ''; done = -1; tapeOn = false; taped = null; samples?.music.stop(0.05); samples?.music.want([]); }
        };
    }
    return {create, CUES, VOICES, LOOPS: loops, RECORDED, POWERS, noteOf, soon};
});

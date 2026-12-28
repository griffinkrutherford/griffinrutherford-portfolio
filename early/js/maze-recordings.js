/*
 * Recorded music and effects for the maze. The maze's own sounds stay where the pitch means something (chains, warnings,
 * codes) and behind every effect whose file is missing. Music is recorded or it is quiet; only the last boss adds its low tones.
 * Nothing is fetched before the Play button has woken the sound.
 */
window.addMazeRecordings = function (sound) {
    'use strict';
    const MUSIC_LEVEL = 0.28, EFFECT_LEVEL = 0.3, UNDER = 0.4; // the last one keeps its own low tones under its recording, which nearly dies away
    /* The worlds in the order they are played; level 256 plays the first street, broken, and the last boss has a piece of its own. */
    const order = () => [...new Set((window.MazeLevels?.STAGES || []).map(stage => stage.art))].filter(art => art !== 'glitch' && art !== 'hollow');
    const has = name => !!window.ArcadeSamples?.music(name);
    /* The boss of a stranger world drags its feet. */
    const BOSS_PACE = {flesh: 0.86, house: 0.9, ice: 0.96, moon: 0.95};
    /* What a coin sounds like in a world, for worlds with a recording: one small noise, never two tones in turn. All others have the
       purse, ''. The older recordings of bites do not fit it. */
    const BITES = {...window.ArcadeTakes?.coins};
    /* Name of the recording, loudness, speed, how much the speed varies. A new event needs one line here and its file. The last place is for
       {kinds: half tones for each kind, tone: [from, to, seconds]}; the tone is what plays without the file if the maze has no sound of its own for it. */
    const RECORDED = {
        life: ['life', 0.9], clear: ['won', 0.9], start: ['begin', 0.9], item: ['item', 0.8], portal: ['portal', 0.6, 1, 0.06],
        gate: ['gate', 0.5, 1, 0.05], belts: ['belts', 0.5], brick: ['brick', 0.6, 1, 0.08], crash: ['crash', 1], press: ['crash', 0.9, 0.8], lamp: ['lamp', 0.7], snuff: ['snuff', 0.7], dazzle: ['award', 0.8, 1.2],
        shield: ['shield', 0.8], 'boss-down': ['boss-out', 1], award: ['award', 0.8],
        swallow: ['gulp', 0.9, 0.9], spat: ['gulp', 0.8, 1.3], bowled: ['cork', 0.9], hop: ['hop', 0.4, 1, 0.1], tooth: ['tooth', 0.35, 1, 0.08], knock: ['knock', 0.8], self: ['self', 0.7], 'forgot-self': ['helped', 0.7, 1.2], sing: ['sing', 0.45, 1, 0.05],
        murmur: ['murmur', 0.3, 1, 0.12], stare: ['stare', 0.8], bluff: ['bluff', 1], doubt: ['doubt', 0.9], swallowed: ['squeeze', 1, 0.8], ring: ['ring', 0.8], called: ['called', 0.8], helped: ['helped', 0.9], blocked: ['blocked', 0.8],
        letter: ['key', 0.6, 1, 0.06], erase: ['key', 0.5, 1.25, 0.06], signed: ['key', 0.7, 0.8], nameless: ['nameless', 1]
    };
    Object.assign(RECORDED, window.ArcadeTakes?.maze); // the second batch
    sound.recorded = RECORDED; sound.coins = BITES; // packs of worlds add lines of their own
    /* The recording for a world, a boss or a screen: its own, or its treatment of another one (js/arcade-treatments.js). */
    const fileOf = (name, {boss = false, last = false} = {}) => last ? 'maze/last' : boss ? has(`maze/${name}-boss`) ? `maze/${name}-boss` : 'maze/boss' : `maze/${name === 'glitch' ? 'street' : name}`;
    const made = {wake: sound.wake, play: sound.play, ambient: sound.ambient, mood: sound.mood, renewed: sound.renewed};
    const chosen = kind => window.ArcadeVolume?.gain(kind) ?? 1;
    let samples = null, home = null, bus = null, speech = null, desk = null, timer = 0, files = [];
    /* What should be playing, what is needed soon, and how it is played. */
    let scene = null, loud = 1, sagged = -99;

    function connect() {
        const {context} = sound;
        if (home === context || !context || !window.ArcadeSamples) return;
        const from = samples; home = context; bus = context.createDynamicsCompressor(); bus.threshold.value = -9; bus.ratio.value = 8; bus.attack.value = 0.002; bus.connect(sound.exit);
        const music = context.createGain(), effects = context.createGain(); speech = context.createGain(); music.gain.value = MUSIC_LEVEL * chosen('music'); effects.gain.value = EFFECT_LEVEL * chosen('effects'); speech.gain.value = chosen('effects'); for (const part of [music, effects, speech]) part.connect(bus); desk = {music, effects};
        samples = window.ArcadeSamples.create(context, {music, effects, from}); if (from && scene) want(files);
    }
    let tuned = true;
    /* The first music before anything else: an effect that is not there yet is made by the maze, music is not. */
    function want(soon) {
        // As in the shooter: a street's piece is long, so with nothing heard yet the short title theme is kept coming.
        files = !samples.music.playing && !samples.music.ready(soon[0]) && !soon.includes('maze/theme') ? [...soon, 'maze/theme'] : soon; tuned = chosen('music') > 0;
        // Music that is switched off is not fetched. What is there already stays, for when it is switched on again.
        const first = samples.music.want(tuned ? files : files.filter(samples.music.ready)), near = [sound.art, scene?.next], coins = near.map(art => BITES[art] || BITES['']).filter(Boolean).map(([file]) => file);
        if (!tuned) samples.effects.hold(false);
        if (scene?.name === 'theme') { first.then(() => samples.effects.load([RECORDED.start[0]])); return; } // nobody is in a street yet: only what Play itself sounds like
        first.then(() => samples.effects.load([...coins, ...(window.ArcadeTakes?.files('maze', RECORDED, near) || Object.values(RECORDED).map(([file]) => file))]));
    }
    const now = () => sound.context.currentTime;
    /* The last one's tape is dragged down when it doubts or is swallowed, level 256 skips, and nobody else's speed ever changes. */
    function warp() {
        const t = now();
        if (scene.broken) return [1, 1, 1, 0.5, 1, 1, 1.5, 1, 0.75, 1, 1, 2][Math.floor(t * 1.7) * 7 % 12];
        if (!scene.last) return null;
        const p = (t - sagged) / 3; return p >= 1 ? 1 : 1 - 0.5 * Math.min(1, p / 0.12) * (1 - Math.max(0, p - 0.12) / 0.88) ** 2;
    }
    const under = () => made.mood(loud * (scene?.heard ? UNDER : 1));
    function roll() {
        if (!scene || !samples) return;
        if (sound.muted || !tuned) { samples.music.stop(0.1); return; }
        const heard = !!samples.music.follow(scene.file, {bend: scene.pace, warp: warp(), loud});
        if (scene.last && heard !== scene.heard) { scene.heard = heard; under(); }
    }
    Object.assign(sound, {
        renewed() { made.renewed?.(); connect(); if (scene) { scene.heard = false; under(); roll(); } },
        /* Whether music should be heard now: the keeper notices when it is not. */
        heard: () => !!scene && loud > 0.05 && !!samples?.music.playing,
        wake() { made.wake.call(this); connect(); },
        /* name: a world, 'theme' for the screens between games, or null for nothing. boss and last choose their own music. */
        ambient(name, {boss = false, last = false} = {}) {
            clearInterval(timer); loud = 1; sagged = -99; connect();
            if (!name) { scene = null; samples?.music.stop(0.5); made.ambient(null); return; }
            const file = fileOf(name, {boss, last}), worlds = order(), world = worlds.indexOf(name), next = worlds[world + 1];
            const soon = name === 'theme' ? [file] : [file, world >= 0 && !next ? 'maze/last' : fileOf(name, {boss: true}), ...(next ? [fileOf(next)] : []), 'maze/theme']; // under the title only the title: the line stays free for the street that Play leads to
            scene = {name, file, last, next, heard: false, broken: name === 'glitch', pace: boss ? BOSS_PACE[name] || 1 : 1};
            made.ambient(last ? name : null); sound.hush();
            if (last && sound.context) window.ArcadeVoices?.load('maze', sound.context.sampleRate);
            if (samples) want(soon);
            roll(); timer = setInterval(roll, 50);
        },
        /* The player moved one of the two: it glides there. `share` is how much of the music is let through while the game waits. */
        volume(share = 1) {
            const {context} = sound; if (!context) return;
            const glide = (param, value) => param.setTargetAtTime(value, context.currentTime, 0.03), music = chosen('music') * share, effects = chosen('effects');
            glide(sound.out.gain, sound.LEVEL * effects); glide(sound.low.gain, sound.LEVEL * music);
            if (!desk) return;
            glide(desk.music.gain, MUSIC_LEVEL * music); glide(desk.effects.gain, EFFECT_LEVEL * effects); glide(speech.gain, effects);
            if (tuned !== music > 0) { if (scene) want(files); roll(); }
        },
        /* 0 is silence, 1 is how it always sounds. */
        mood(much) { loud = much; under(); roll(); },
        /* The window has closed: nothing stays in memory but the small effects. */
        leave() { this.ambient(null); samples?.music.want([]); },
        play(type, points = 0, kind = '') {
            if (!this.live) return;
            if (scene?.last && samples) {
                if (type === 'doubt' || type === 'swallowed') sagged = now();
                if (type === 'stare') samples.music.gap(0.15);
                if (type === 'nameless') { scene = null; clearInterval(timer); samples.music.stop(2.4, {sag: true}); made.ambient(null); }
            }
            let [file, gain = 1, rate = 1, vary = 0, gap, more = {}] = type === 'pellet' ? BITES[this.art] || BITES[''] || [] : RECORDED[type] || [];
            const {kinds, by, tone} = more; if (by) [file, rate] = by(points, kind);
            const pitch = kinds ? 2 ** ((kinds[kind] || 0) / 12) : 1;
            if (file && samples && !samples.effects.ready(file)) samples.effects.load([file]);
            if (!file || !samples?.effects.ready(file)) { if (tone) this.note(tone[0] * pitch, tone[1] * pitch, tone[2], 'triangle', 0.6 * gain); else made.play.call(this, type, points); return; }
            if (type === 'pellet') { samples.effects.play(file, {gain, rate: rate * (scene?.broken && Math.random() < 0.3 ? 2 : 1), vary: 0.04}); return; }
            samples.effects.play(file, {gain, rate: rate * pitch, vary, back: type === 'spat'});
        }
    });
    /* Who speaks behind the last level, in syllables (js/arcade-voices.js): the one without a name, and whoever answers the telephone, by their looks. */
    const NAMELESS = {material: 'keyhole', pitch: -6, range: 0.5}, one = (material, pitch) => ({material, pitch, range: 3});
    const CALLED = {0: one('stove', -5), 1: one('spoon', 5), 2: one(['tin', 'spoon'], 1), 10: one('purse', -5), 11: one(['stove', 'tin'], -4), 14: one(['spoon', 'purse', 'tin'], 0)};
    const chatter = () => !sound.muted && sound.context && bus ? window.ArcadeVoices : null, silent = () => sound.muted;
    Object.assign(sound, {
        /* One syllable of the nameless one, while its line is typed. False: nothing there to say it with. */
        syllable(ending, last) { return !!chatter()?.ready('maze') && chatter().syllable(NAMELESS, {context: sound.context, out: speech, ending, last}); },
        /* A line that stands there at once, said by whoever answered. */
        speak(text, who) { return !!chatter()?.line(CALLED[who?.[0]], text, {context: sound.context, out: speech, seconds: Math.min(2, text.length / 30), muted: silent}); },
        hush() { window.ArcadeVoices?.hush(); }
    });
    sound.fileOf = fileOf;
    connect();
};

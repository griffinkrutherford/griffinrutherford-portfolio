/*
 * Plays the recorded music and effects of the homepage games. What there is stands in js/arcade-sound-list.js.
 * Nothing is fetched until a game asks. An effect says whether it could play, so a game can make that sound itself.
 * Music is never made up: while a loop is on its way the one before it plays on, and if it cannot be had another one
 * that is there takes its place. Only when there is none at all is it quiet.
 *
 *   const samples = ArcadeSamples.create(context, {effects: node, music: node})
 *   samples.effects.load(names)                 fetches and decodes ahead, a few at a time
 *   samples.effects.play(name, {gain, rate, vary, at, back})   true if it sounds
 *   samples.music.follow(file, {beat, bpm, back, bend, loud})  call it every frame. Says which file is heard, or null.
 *        With a beat the loop stays on it; without one it runs by itself. `back` turns the tape round, `bend` changes its speed.
 *   samples.music.want(files)                   fetches these, most urgent first, and lets go of every other one.
 *        The promise is kept as soon as the first of them is there, or cannot be had
 *   samples.music.stop(seconds, {sag}), .gap(seconds)          fades out, or runs down like a tape; drops out for a moment
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-sound-list.js')); else root.ArcadeSamples = make(root.ArcadeSoundList);
})(typeof self !== 'undefined' ? self : this, function (list) {
    'use strict';

    const folder = typeof document === 'undefined' ? '' : document.currentScript.src.replace(/js\/arcade-samples\.js.*$/, 'audio/arcade/');
    const PAD = list.pad, PATIENCE = 20000;
    const CROSS = 0.7, FADE = 0.12, LOST = 0.045, NUDGE = 0.012, PULL = 0.05; // seconds from one loop to another that came late, seconds, seconds off the beat before it jumps, largest change of speed to catch up, and where a slow device loses time
    const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    async function fetchSound(context, path, stop = new AbortController()) {
        const timer = setTimeout(() => stop.abort(), PATIENCE);
        try {
            const answer = await fetch(`${folder}${path}.mp3?v=${list.version}`, {signal: stop.signal});
            if (!answer.ok) throw new Error(`${answer.status} ${path}`);
            const data = await answer.arrayBuffer();
            return await new Promise((done, fail) => { context.decodeAudioData(data, done, fail)?.catch?.(fail); });
        } finally { clearTimeout(timer); }
    }
    /* An mp3 begins with a little silence. Some browsers take all of it off, some a part, some nothing. A file with several
       takes starts with a blow whose place is known, so the first one that is decoded tells which kind of browser this is. */
    const DELAYS = [0, 576 / 44100, 1105 / 44100]; let delay = null;
    function listen(buffer, [from]) {
        const data = buffer.getChannelData(0); let top = 0; for (let i = 0; i < data.length; i++) top = Math.max(top, Math.abs(data[i]));
        const late = data.findIndex(v => Math.abs(v) > top * 0.1) / buffer.sampleRate - from - 0.001;
        delay = DELAYS.reduce((best, d) => Math.abs(d - late) < Math.abs(best - late) ? d : best);
    }
    function turned(context, buffer) {
        const back = context.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
        for (let c = 0; c < buffer.numberOfChannels; c++) back.copyToChannel(buffer.getChannelData(c).slice().reverse(), c);
        return back;
    }

    /* Effects stay for both games: they are small. */
    const kept = new Map();

    function createEffects(context, output) {
        const last = {}, queue = [], MOST = 28; let busy = 0, sounding = 0, waiting = [], held = false;
        function next() {
            while (busy < 4 && queue.length && !held) {
                const name = queue.shift(), sound = kept.get(name); busy++;
                fetchSound(context, `fx/${name}`).then(buffer => { sound.buffer = buffer; const {hits} = list.effects[name]; if (delay === null && hits.length > 1) listen(buffer, hits[0]); }, () => kept.delete(name)).then(() => { busy--; next(); });
            }
            if (!busy && !queue.length) { waiting.forEach(done => done()); waiting = []; }
        }
        return {
            load(names) {
                for (const name of names) if (list.effects[name] && !kept.has(name)) { kept.set(name, {buffer: null, back: null}); queue.push(name); }
                queue.sort((a, b) => list.effects[b].hits.length - list.effects[a].hits.length);
                return new Promise(done => { waiting.push(done); next(); });
            },
            /* On a slow line the music that should be heard now goes before everything else. */
            hold(yes) { held = yes; next(); },
            ready: name => !!kept.get(name)?.buffer,
            play(name, {gain = 1, rate = 1, vary = 0, at = 0, back = false} = {}) {
                const sound = kept.get(name);
                if (!sound?.buffer) return false;
                if (sounding >= MOST) return true;
                const {hits} = list.effects[name], source = context.createBufferSource(), level = context.createGain();
                const n = hits.length > 1 ? last[name] = ((last[name] ?? -1) + 1 + (Math.random() * (hits.length - 1) | 0)) % hits.length : 0, [from, length] = hits[n];
                if (back && !sound.back) sound.back = turned(context, sound.buffer);
                source.buffer = back ? sound.back : sound.buffer; source.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); level.gain.value = gain;
                source.connect(level).connect(output); sounding++; source.onended = () => { sounding--; level.disconnect(); };
                source.start(at ? context.currentTime + at : 0, back ? sound.buffer.duration - delay - from - length : delay + from, length);
                return true;
            }
        };
    }

    function createMusic(context, output, effects) {
        const tracks = new Map(), level = context.createGain(); let voice = null, wanted = [], error = 0, loudness = 1, tuned = null, waiting = [];
        level.connect(output);
        /* Where a loop begins depends on the browser; one small effect with several takes tells. It is asked for with the first music. */
        const CLUE = Object.keys(list.effects).filter(name => list.effects[name].hits.length > 1).sort((a, b) => list.effects[a].seconds - list.effects[b].seconds)[0];
        const loading = () => [...tracks.values()].filter(track => track.stop).length;
        /* One at a time, but nothing stands in the way of the one that should be heard now. */
        function fetchNext() {
            const file = wanted.find(f => !tracks.has(f)); if (!file || loading() && file !== wanted[0]) return;
            const track = {buffer: null, back: null, failed: false, stop: new AbortController()}; tracks.set(file, track);
            Promise.all([fetchSound(context, file, track.stop), tuned]).then(([buffer]) => { track.buffer = buffer; }, () => { track.failed = true; })
                .then(() => { track.stop = null; told(); release(); fetchNext(); });
        }
        /* Tells those who wait that the first one is there, or cannot be had. */
        function told() { const track = tracks.get(wanted[0]); if (track?.buffer || track?.failed) { waiting.forEach(done => done()); waiting = []; effects.hold(false); } }
        function release() { for (const [file, track] of tracks) if (!wanted.includes(file) && voice?.file !== file) { tracks.delete(file); track.stop?.abort(); } }
        /* Another loop that is there, the most fitting first. */
        const other = () => wanted.find(f => tracks.get(f)?.buffer);
        /* Where the tape is, in seconds of the loop as it was recorded. */
        const place = (v = voice) => mod(v.place + (context.currentTime - v.since) * v.rate * (v.back ? -1 : 1), v.seconds);
        function speed(rate) {
            if (Math.abs(rate - voice.rate) < 0.0008) return;
            voice.place = place(); voice.since = context.currentTime; voice.rate = rate; voice.source.playbackRate.setTargetAtTime(rate, context.currentTime, 0.02);
        }
        function end(seconds, sag = false) {
            if (!voice) return;
            const {source, gain} = voice, now = context.currentTime; voice = null;
            gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.linearRampToValueAtTime(0, now + seconds);
            if (sag) { source.playbackRate.cancelScheduledValues(now); source.playbackRate.setValueAtTime(source.playbackRate.value, now); source.playbackRate.linearRampToValueAtTime(0.12, now + seconds); }
            source.stop(now + seconds + 0.02); source.onended = () => gain.disconnect();
        }
        function begin(file, at, back, rate, fade) {
            const track = tracks.get(file), {seconds} = list.music[file], source = context.createBufferSource(), gain = context.createGain(), now = context.currentTime;
            if (back && !track.back) track.back = turned(context, track.buffer);
            source.buffer = back ? track.back : track.buffer; source.loop = true; source.playbackRate.value = rate;
            source.loopStart = back ? track.buffer.duration - delay - PAD - seconds : delay + PAD; source.loopEnd = source.loopStart + seconds;
            gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(1, now + fade);
            source.connect(gain).connect(level); source.start(0, source.loopStart + (back ? mod(seconds - at, seconds) : at));
            voice = {file, source, gain, back, seconds, rate, place: at, since: now, shift: 0, guest: false}; error = 0;
        }
        return {
            want(files) {
                wanted = files.filter(f => list.music[f]); release();
                for (const [file, track] of tracks) if (track.failed) tracks.delete(file); // a new scene is a new chance
                if (!wanted.length) { effects.hold(true); return Promise.resolve(); } // the game is closed: the line is free for the other one
                tuned = tuned || (delay === null && CLUE ? effects.load([CLUE]) : Promise.resolve());
                fetchNext(); return new Promise(done => { waiting.push(done); if (!tracks.get(wanted[0]).buffer) effects.hold(true); told(); });
            },
            ready: file => !!tracks.get(file)?.buffer,
            get playing() { return voice && {file: voice.file, back: voice.back, rate: voice.rate, place: place(), error}; },
            follow(file, {beat = null, bpm = 0, back = false, bend = 1, loud = 1} = {}) {
                const own = list.music[file], onBeat = beat !== null && !back;
                if (Math.abs(loud - loudness) > 0.02) { loudness = loud; level.gain.setTargetAtTime(loud, context.currentTime, 0.25); }
                if (!tracks.get(file)?.buffer) {
                    // Not there yet, or never: what is heard plays on by itself, or else something else that is there.
                    if (voice) { if (!voice.guest) { voice.guest = true; speed(1); } return voice.file; }
                    const instead = other(); if (!instead) return null;
                    begin(instead, 0, false, 1, CROSS); voice.guest = true; return instead;
                }
                const pace = (bpm ? bpm / own.bpm : 1) * bend, due = onBeat ? beat * 60 / own.bpm : 0;
                if (!voice || voice.file !== file) {
                    // Straight on when it was ready; softly out of the quiet or out of the loop that filled in for it.
                    const soft = !voice || voice.guest; end(soft ? CROSS : 0.4); begin(file, onBeat ? mod(due, own.seconds) : 0, back, pace, soft ? CROSS : 0.06); return file;
                }
                voice.guest = false;
                if (voice.back !== back) {
                    // It turns where it stands. Afterwards the loop is a whole number of beats away from where it would have been.
                    const here = place(), step = 60 / own.bpm, shift = onBeat ? Math.round((here - due) / step) * step : 0;
                    end(0.03); begin(file, onBeat ? mod(due + shift, own.seconds) : here, back, pace, 0.03); voice.shift = shift; return file;
                }
                if (!onBeat) { speed(pace); return file; }
                const off = mod(due + voice.shift - place() + own.seconds / 2, own.seconds) - own.seconds / 2;
                error += (off - error) * (Math.abs(off) > LOST * 2 ? 0.4 : 0.08);
                if (Math.abs(error) > LOST) { const {shift} = voice; end(0.04); begin(file, mod(due + shift, own.seconds), false, pace, 0.04); voice.shift = shift; } else speed(pace * (1 + (Math.abs(error) < 0.004 ? 0 : Math.abs(error) < 0.015 ? clamp(error * 0.8, -NUDGE, NUDGE) : clamp(error * 2, -PULL, PULL))));
                return file;
            },
            stop(seconds = FADE, {sag = false} = {}) { end(seconds, sag); },
            gap(seconds) { const now = context.currentTime; level.gain.cancelScheduledValues(now); level.gain.setValueAtTime(0, now); level.gain.setValueAtTime(loudness, now + seconds); }
        };
    }

    const create = (context, {effects, music}) => { const small = createEffects(context, effects); return {effects: small, music: createMusic(context, music, small), list}; };
    return {create, list, get delay() { return delay; }};
});

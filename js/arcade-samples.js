/*
 * Plays the recorded music and effects of the homepage games. What there is stands in js/arcade-sound-list.js.
 * Nothing is fetched until a game asks, and every call says whether it could play, so a game can fall back to the
 * sounds it makes itself: a missing, slow or blocked file is never silence.
 *
 *   const samples = ArcadeSamples.create(context, {effects: node, music: node})
 *   samples.effects.load(names)                 fetches and decodes ahead, a few at a time
 *   samples.effects.play(name, {gain, rate, vary, at, back})   true if it sounds
 *   samples.music.follow(file, {beat, bpm, back, bend, loud})  call it every frame; true while the file plays.
 *        With a beat the loop stays on it; without one it runs by itself. `back` turns the tape round, `bend` changes its speed.
 *   samples.music.want(files)                   fetches these in turn and lets go of every other one
 *   samples.music.stop(seconds, {sag}), .gap(seconds)          fades out, or runs down like a tape; drops out for a moment
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-sound-list.js')); else root.ArcadeSamples = make(root.ArcadeSoundList);
})(typeof self !== 'undefined' ? self : this, function (list) {
    'use strict';

    const folder = typeof document === 'undefined' ? '' : document.currentScript.src.replace(/js\/arcade-samples\.js.*$/, 'audio/arcade/');
    const PAD = list.pad, PATIENCE = 20000;
    const FADE = 0.12, LOST = 0.045, NUDGE = 0.012, PULL = 0.05; // seconds, seconds off the beat before it jumps, largest change of speed to catch up, and where a slow device loses time
    const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    async function fetchSound(context, path) {
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), PATIENCE);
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
        const last = {}, queue = [], MOST = 28; let busy = 0, sounding = 0, waiting = [];
        function next() {
            while (busy < 4 && queue.length) {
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

    function createMusic(context, output) {
        const tracks = new Map(), level = context.createGain(); let voice = null, wanted = [], loading = false, error = 0, loudness = 1;
        level.connect(output);
        async function fetchNext() {
            const file = wanted.find(f => !tracks.has(f)); if (loading || !file) return;
            const track = {buffer: null, back: null}; loading = true; tracks.set(file, track);
            try { track.buffer = await fetchSound(context, file); } catch (e) { track.failed = true; }
            loading = false; release(); fetchNext();
        }
        const release = () => { for (const file of tracks.keys()) if (!wanted.includes(file) && voice?.file !== file) tracks.delete(file); };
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
            voice = {file, source, gain, back, seconds, rate, place: at, since: now, shift: 0}; error = 0;
        }
        return {
            want(files) { wanted = files.filter(f => list.music[f]); release(); fetchNext(); },
            ready: file => !!tracks.get(file)?.buffer,
            get playing() { return voice && {file: voice.file, back: voice.back, rate: voice.rate, place: place(), error}; },
            follow(file, {beat = null, bpm = 0, back = false, bend = 1, loud = 1} = {}) {
                const own = list.music[file], onBeat = beat !== null && !back;
                if (!tracks.get(file)?.buffer) { if (voice && voice.file !== file) end(0.4); return false; }
                if (Math.abs(loud - loudness) > 0.02) { loudness = loud; level.gain.setTargetAtTime(loud, context.currentTime, 0.25); }
                const pace = (bpm ? bpm / own.bpm : 1) * bend, due = onBeat ? beat * 60 / own.bpm : 0;
                if (!voice || voice.file !== file) { end(0.4); begin(file, onBeat ? mod(due, own.seconds) : 0, back, pace, 0.06); return true; }
                if (voice.back !== back) {
                    // It turns where it stands. Afterwards the loop is a whole number of beats away from where it would have been.
                    const here = place(), step = 60 / own.bpm, shift = onBeat ? Math.round((here - due) / step) * step : 0;
                    end(0.03); begin(file, onBeat ? mod(due + shift, own.seconds) : here, back, pace, 0.03); voice.shift = shift; return true;
                }
                if (!onBeat) { speed(pace); return true; }
                const off = mod(due + voice.shift - place() + own.seconds / 2, own.seconds) - own.seconds / 2;
                error += (off - error) * (Math.abs(off) > LOST * 2 ? 0.4 : 0.08);
                if (Math.abs(error) > LOST) { const {shift} = voice; end(0.04); begin(file, mod(due + shift, own.seconds), false, pace, 0.04); voice.shift = shift; } else speed(pace * (1 + (Math.abs(error) < 0.004 ? 0 : Math.abs(error) < 0.015 ? clamp(error * 0.8, -NUDGE, NUDGE) : clamp(error * 2, -PULL, PULL))));
                return true;
            },
            stop(seconds = FADE, {sag = false} = {}) { end(seconds, sag); },
            gap(seconds) { const now = context.currentTime; level.gain.cancelScheduledValues(now); level.gain.setValueAtTime(0, now); level.gain.setValueAtTime(loudness, now + seconds); }
        };
    }

    const create = (context, {effects, music}) => ({effects: createEffects(context, effects), music: createMusic(context, music), list});
    return {create, list, get delay() { return delay; }};
});

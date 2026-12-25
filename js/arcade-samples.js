/*
 * Plays the recorded music and effects of the homepage games. What there is stands in js/arcade-sound-list.js.
 * Nothing is fetched until a game asks. An effect says whether it could play, so a game can make that sound itself.
 * Music is never made up: while a loop is on its way the one before it plays on, and if it cannot be had another one
 * that is there takes its place. Only when there is none at all is it quiet.
 *
 *   const samples = ArcadeSamples.create(context, {effects: node, music: node, from})   `from`: the one it replaces, if any
 *   samples.effects.load(names)                 fetches and decodes ahead, a few at a time
 *   samples.effects.play(name, {gain, rate, vary, at, back})   true if it sounds
 *   samples.music.follow(file, {beat, bpm, back, bend, loud})  call it every frame. Says which name is heard, or null.
 *        With a beat the loop is drawn to it, by speed, and after a stop of the page by one new start at a bar line; without one it runs by itself. `back` turns the tape round, `bend` changes its speed.
 *   samples.music.want(files)                   fetches these, most urgent first, and lets go of every other one.
 *        The promise is kept as soon as the first of them is there, or cannot be had
 *   ArcadeSamples.music(name)                   tempo, length and key of a loop, or null if there is none
 *        A name is a recording from the list or a treatment of one from js/arcade-treatments.js: both are used the same way.
 *   ArcadeSamples.hope()                       a stage begins: what could not be had for a whole minute is asked for once more
 *   samples.music.stop(seconds, {sag}), .gap(seconds)          fades out, or runs down like a tape; drops out for a moment
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-sound-list.js'), require('./arcade-treatments.js')); else root.ArcadeSamples = make(root.ArcadeSoundList, root.ArcadeTreatments);
})(typeof self !== 'undefined' ? self : this, function (list, treatments) {
    'use strict';

    const folder = typeof document === 'undefined' ? '' : document.currentScript.src.replace(/js\/arcade-samples\.js.*$/, 'audio/arcade/');
    const PAD = list.pad, PATIENCE = 20000, LONG = 90000, SMALL = 32000; // ms to wait for a file and for a long piece; samples a second a long piece is kept at, so that it is not too large in memory
    const CROSS = 0.7, FADE = 0.12, NUDGE = 0.012, PULL = 0.018, TRY = 10, REST = 15, LOST = 0.045, STUMBLE = 0.1, CALM = 1, SELDOM = 8; // seconds from one loop to another that came late, seconds, largest change of speed to get back on the beat, the same after a stop of the page, how many seconds it tries, how long it then leaves it, and for a new start: seconds off the beat, what counts as a stop of the page, how long it has to run smoothly, and how rarely it may happen
    const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    /* Decoded away from the context that plays, which may be asleep or gone by then. */
    async function fetchSound(path, rate, stop = new AbortController(), patience = PATIENCE) {
        const timer = setTimeout(() => stop.abort(), patience);
        try {
            const answer = await fetch(`${folder}${path}.mp3?v=${list.version}`, {signal: stop.signal});
            if (!answer.ok) throw new Error(`${answer.status} ${path}`);
            const data = await answer.arrayBuffer();
            const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext, desk = new Offline(1, 1, rate);
            return await new Promise((done, fail) => { desk.decodeAudioData(data, done, fail)?.catch?.(fail); });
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

    /* What a name stands for: the recording, and what is done to it. */
    const known = new Map();
    function music(name) {
        if (!known.has(name)) { const treat = list.music[name] ? null : treatments?.[name], file = treat ? treat.file : name, own = list.music[file]; known.set(name, own ? {file, treat: treat || {}, ...own} : null); }
        return known.get(name);
    }

    /* A line that was down may be back soon: the next tries are further and further apart. */
    const AGAIN = [2, 4, 8, 15, 30].map(s => s * 1000);
    /* After the last of them it rests until there is hope: the browser is online again, somebody looks at the page again, a stage begins. Then one file
       of each kind goes ahead, at most every 20 seconds, and as soon as anything arrives the rest follows. */
    const HOPE = 20000, players = new Set(), lost = []; let hoped = -HOPE, hoping = 0;
    const listening = () => [...players].some(player => player.wants());
    function hope() {
        if (hoping || !listening() || !lost.length && ![...players].some(player => player.lost())) return;
        const wait = hoped + HOPE - performance.now(); if (wait > 0) { hoping = setTimeout(() => { hoping = 0; hope(); }, wait); return; }
        hoped = performance.now(); players.forEach(player => player.revive(true)); if (lost.length) fetchEffect(lost.shift());
    }
    function arrived() {
        players.forEach(player => player.revive(false));
        if (!lost.length) return;
        for (const name of lost.splice(0)) { kept.get(name).tries = 0; queue.push(name); }
        next();
    }
    if (typeof document !== 'undefined') { addEventListener('online', hope); document.addEventListener('visibilitychange', () => { if (!document.hidden) hope(); }); }

    /* Effects stay for both games: they are small. One queue for both, the ones with several takes first. */
    const kept = new Map(), queue = []; let busy = 0, held = false;
    function next() {
        while (busy < 4 && queue.length && !held) fetchEffect(queue.shift());
    }
    function fetchEffect(name) {
        const sound = kept.get(name); busy++;
        fetchSound(`fx/${name}`, sound.rate).then(buffer => { sound.buffer = buffer; arrived(); const {hits} = list.effects[name]; if (delay === null && hits.length > 1) listen(buffer, hits[0]); },
            () => { const wait = AGAIN[sound.tries++]; if (wait) setTimeout(() => { queue.push(name); next(); }, wait); else lost.push(name); }).then(() => { busy--; sound.told(); next(); });
    }

    function createEffects(context, output) {
        const last = {}, MOST = 28; let ends = [];
        return {
            /* Kept when each of them is there or could not be had. `first`: at once, whatever else is waiting. */
            load(names, first = false) {
                const all = [];
                for (const name of names) if (list.effects[name]) {
                    if (!kept.has(name)) { const sound = {buffer: null, back: null, tries: 0, rate: context.sampleRate}; sound.done = new Promise(told => { sound.told = told; }); kept.set(name, sound); if (first) fetchEffect(name); else queue.push(name); }
                    all.push(kept.get(name).done);
                }
                queue.sort((a, b) => list.effects[b].hits.length - list.effects[a].hits.length); next();
                return Promise.all(all);
            },
            /* On a slow line the music that should be heard now goes before everything else. */
            hold(yes) { held = yes; next(); },
            ready: name => !!kept.get(name)?.buffer,
            play(name, {gain = 1, rate = 1, vary = 0, at = 0, back = false} = {}) {
                const sound = kept.get(name);
                if (!sound?.buffer) return false;
                const now = context.currentTime; ends = ends.filter(end => end > now); if (ends.length >= MOST) return true; // counted by the clock: nobody has to say that a sound is over
                const {hits} = list.effects[name], source = context.createBufferSource(), level = context.createGain(), speed = rate * (1 + (Math.random() * 2 - 1) * vary);
                const n = hits.length > 1 ? last[name] = ((last[name] ?? -1) + 1 + (Math.random() * (hits.length - 1) | 0)) % hits.length : 0, [from, length] = hits[n];
                if (back && !sound.back) sound.back = turned(context, sound.buffer);
                source.buffer = back ? sound.back : sound.buffer; source.playbackRate.value = speed; level.gain.value = gain;
                source.connect(level).connect(output); ends.push(now + at + length / speed); source.onended = () => level.disconnect();
                source.start(at ? now + at : 0, back ? sound.buffer.duration - delay - from - length : delay + from, length);
                return true;
            }
        };
    }

    function createMusic(context, output, effects, from) {
        const tracks = from ? from.leave() : new Map(), tries = {}, level = context.createGain(); let voice = null, wanted = [], error = 0, left = null, pulls = 0, rests = 0, seen = 0, smooth = 0, jumped = -99, counted = 0, loudness = 1, tuned = null, waiting = [];
        level.connect(output);
        /* Where a loop begins depends on the browser; one small effect with several takes tells. It is asked for with the first music. */
        const CLUE = Object.keys(list.effects).filter(name => list.effects[name].hits.length > 1).sort((a, b) => list.effects[a].seconds - list.effects[b].seconds)[0];
        const base = name => music(name)?.file, track = name => tracks.get(base(name));
        const loading = () => [...tracks.values()].filter(track => track.stop).length;
        /* One at a time, but nothing stands in the way of the one that should be heard now. */
        function fetchNext() {
            const file = wanted.map(base).find(f => !tracks.has(f)); if (!file || loading() && file !== base(wanted[0])) return;
            const one = {buffer: null, back: null, failed: false, stop: new AbortController()}; tracks.set(file, one);
            const long = list.music[file].long;
            Promise.all([fetchSound(file, long ? Math.min(context.sampleRate, SMALL) : context.sampleRate, one.stop, long ? LONG : PATIENCE), tuned]).then(([buffer]) => { one.buffer = buffer; tries[file] = 0; arrived(); }, () => {
                one.failed = true; const wait = AGAIN[(tries[file] = (tries[file] || 0) + 1) - 1];
                one.over = !wait; if (wait) setTimeout(() => { if (tracks.get(file) === one) { tracks.delete(file); fetchNext(); } }, wait);
            })
                .then(() => { one.stop = null; told(); release(); fetchNext(); });
        }
        /* Tells those who wait that the first one is there, or cannot be had. */
        function told() { const first = track(wanted[0]); if (first?.buffer || first?.failed) { waiting.forEach(done => done()); waiting = []; effects.hold(false); } }
        function release() { const keep = wanted.map(base); for (const [file, one] of tracks) if (!keep.includes(file) && base(voice?.name) !== file) { tracks.delete(file); one.stop?.abort(); } }
        /* What was given up comes back to be fetched: the most urgent one alone, or all of them. */
        const over = () => wanted.map(base).filter(file => tracks.get(file)?.over);
        const self = {wants: () => wanted.length > 0, lost: () => over().length > 0, revive(one) { const files = over().slice(0, one ? 1 : undefined); if (!files.length) return; files.forEach(file => tracks.delete(file)); fetchNext(); }};
        players.add(self);
        const normal = name => music(name).treat.speed || 1;
        /* Another loop that is there, the most fitting first. */
        const other = () => wanted.find(name => track(name)?.buffer);
        /* Where the tape is, in seconds of the piece as it was recorded: once through what stands before the loop, then round and round the loop. */
        const round = (at, lead, seconds) => at < lead + seconds && (at >= 0 || lead) ? Math.max(0, at) : lead + mod(at - lead, seconds);
        const place = (v = voice) => round(v.place + (context.currentTime - v.since) * v.rate * (v.back ? -1 : 1), v.lead, v.seconds);
        function speed(rate) {
            if (Math.abs(rate - voice.rate) < 0.0008 || context.currentTime - voice.since < 0.04) return;
            voice.place = place(); voice.since = context.currentTime; voice.rate = rate; voice.source.playbackRate.setTargetAtTime(rate, context.currentTime, 0.02);
        }
        function end(seconds, sag = false) {
            if (!voice) return;
            const {source, gain, nodes} = voice, now = context.currentTime; left = list.music[voice.file].long ? {name: voice.name, at: place()} : null; voice = null;
            gain.gain.cancelScheduledValues(now); gain.gain.setValueAtTime(gain.gain.value, now); gain.gain.linearRampToValueAtTime(0, now + seconds);
            if (sag) { source.playbackRate.cancelScheduledValues(now); source.playbackRate.setValueAtTime(source.playbackRate.value, now); source.playbackRate.linearRampToValueAtTime(0.12, now + seconds); }
            source.stop(now + seconds + 0.02); source.onended = () => { gain.disconnect(); setTimeout(() => nodes.forEach(node => node.disconnect()), 3000); }; // its echo may still sound
        }
        /* Filters and echo of a treated loop, from its own volume to the way out. */
        function treated(from, {low, high, echo, delay: wait, drums, loud}, step) {
            const nodes = [], add = node => { nodes.push(node); return node; }, filter = (type, hertz) => { const f = add(context.createBiquadFilter()); f.type = type; f.frequency.value = hertz; return f; };
            if (loud) { const g = add(context.createGain()); g.gain.value = loud; from.connect(g); from = g; }
            if (drums) { const sum = add(context.createGain()); from.connect(filter('lowpass', 95)).connect(filter('lowpass', 95)).connect(sum); from.connect(filter('highpass', 6500)).connect(sum); from = sum; }
            if (low) from = from.connect(filter('lowpass', low)); if (high) from = from.connect(filter('highpass', high));
            from.connect(level);
            if (echo) { const late = add(context.createDelay(2)), again = add(context.createGain()); late.delayTime.value = Math.min(2, wait || step * 0.75); again.gain.value = Math.min(0.7, echo); from.connect(late).connect(again).connect(late); again.connect(level); }
            return nodes;
        }
        function begin(name, at, back, rate, fade) {
            const {buffer, back: other} = track(name), {file, treat, seconds, bpm, intro = 0, pad = PAD, level: loudest = 1} = music(name), lead = intro * 60 / bpm, source = context.createBufferSource(), gain = context.createGain(), now = context.currentTime;
            if (!back) at = round(at, lead, seconds);
            source.buffer = back ? other || (track(name).back = turned(context, buffer)) : buffer; source.loop = true; source.playbackRate.value = rate;
            source.loopStart = back ? buffer.duration - delay - pad - lead - seconds : delay + pad + lead; source.loopEnd = source.loopStart + seconds;
            gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(loudest, now + fade);
            source.connect(gain); const nodes = treated(gain, treat, 60 / bpm / rate); source.start(0, back ? source.loopStart + mod(lead + seconds - at, seconds) : delay + pad + at);
            voice = {name, file, source, gain, nodes, back, lead, seconds, rate, place: at, since: now, shift: 0, guest: false}; error = 0; pulls = rests = 0;
        }
        return {
            want(names) {
                wanted = names.filter(music); release();
                for (const [file, one] of tracks) if (one.failed) { tracks.delete(file); tries[file] = 0; } // a new scene is a new chance
                if (!wanted.length) { effects.hold(true); return Promise.resolve(); } // the game is closed: the line is free for the other one
                hope(); tuned = tuned || (delay === null && CLUE ? effects.load([CLUE], true) : Promise.resolve());
                fetchNext(); return new Promise(done => { waiting.push(done); if (!track(wanted[0]).buffer) effects.hold(true); told(); });
            },
            ready: name => !!track(name)?.buffer,
            get playing() { return voice && {name: voice.name, file: voice.file, back: voice.back, rate: voice.rate, place: place(), error}; },
            follow(name, {beat = null, bpm = 0, back: turn = false, bend = 1, loud = 1} = {}) {
                const own = music(name), back = turn !== !!own?.treat.back, onBeat = beat !== null && !back;
                if (said.context === context && context.currentTime < said.until) loud *= 0.7;
                if (Math.abs(loud - loudness) > 0.02) { loudness = loud; level.gain.setTargetAtTime(loud, context.currentTime, 0.25); }
                if (!track(name)?.buffer) {
                    // Not there yet, or never: what is heard plays on by itself, or else something else that is there.
                    if (voice) { if (!voice.guest) { voice.guest = true; speed(normal(voice.name)); } return voice.name; }
                    const instead = other(); if (!instead) return null;
                    begin(instead, 0, !!music(instead).treat.back, normal(instead), CROSS); voice.guest = true; return instead;
                }
                const pace = (bpm ? bpm / own.bpm : normal(name)) * bend, due = onBeat ? beat * 60 / own.bpm : 0, long = !!own.long, bar = 240 / own.bpm;
                if (!voice || voice.name !== name) {
                    // Straight on when it was ready; softly out of the quiet or out of the loop that filled in for it.
                    const soft = !voice || voice.guest, whole = long || !!(voice && list.music[voice.file].long); end(soft ? CROSS : 0.4);
                    if (!long) { left = null; begin(name, onBeat ? mod(due, own.seconds) : 0, back, pace, soft ? CROSS : whole ? 0.4 : 0.06); return name; }
                    // A long piece begins at its beginning, or where it stopped, and on the game's beat: its bars lie on the bars of the game.
                    const from = left?.name === name ? left.at : 0, at = onBeat ? Math.max(0, from - mod(from, bar) + mod(due, bar)) : from;
                    left = null; begin(name, at, back, pace, soft ? CROSS : 0.4); voice.shift = onBeat ? at - due : 0; return name;
                }
                voice.guest = false;
                if (voice.back !== back) {
                    // It turns where it stands. Afterwards the loop is a whole number of beats away from where it would have been.
                    const here = place(), step = 60 / own.bpm, shift = onBeat ? Math.round((here - due) / step) * step : 0;
                    end(0.03); begin(name, onBeat ? long ? due + shift : mod(due + shift, own.seconds) : here, back, pace, 0.03); voice.shift = shift; return name;
                }
                if (!onBeat) { speed(pace); return name; }
                /* To the nearest beat by a little speed. A page that stood still can leave the loop whole beats away from the game: then it starts
                   over once, at a bar line, when the page has been running smoothly again. While it stutters nothing ever jumps, for that is heard. A
                   page that is always too slow cannot be followed: then the music keeps its own time for a while. */
                // A long piece is held to the bar only: the game may count from nothing again, and the piece goes on.
                const step = 60 / own.bpm, now = context.currentTime, around = (v, n) => mod(v + n / 2, n) - n / 2, span = long ? bar : own.seconds, off = around(due + voice.shift - place(), span), far = around(off - error, span), line = Math.floor(beat / 4);
                if (now - seen > STUMBLE) smooth = now; seen = now;
                error = Math.abs(far) > 0.08 ? off : around(error + far * 0.08, span);
                const atBar = line !== counted; counted = line;
                if (atBar && Math.abs(error) > LOST && now - smooth > CALM && now - jumped > SELDOM) {
                    const {shift} = voice, at = long ? round(place() + error, voice.lead, own.seconds) : mod(due + shift, own.seconds); jumped = now; end(0.04); begin(name, at, false, pace, 0.04); voice.shift = long ? at - due : shift; left = null; return name;
                }
                const late = around(error, step), much = Math.abs(late); if (much < 0.015) pulls = 0; else if (!pulls) pulls = now; else if (now - pulls > TRY) { pulls = 0; rests = now + REST; }
                speed(pace * (1 + (now < rests || much < 0.004 ? 0 : much < 0.015 ? clamp(late * 0.8, -NUDGE, NUDGE) : clamp(late * 2, -PULL, PULL))));
                return name;
            },
            /* Gives what is loaded to the one that takes its place. */
            leave() { const there = new Map([...tracks].filter(([, one]) => one.buffer)); for (const one of tracks.values()) one.stop?.abort(); tracks.clear(); wanted = []; voice = null; players.delete(self); return there; },
            stop(seconds = FADE, {sag = false} = {}) { end(seconds, sag); },
            gap(seconds) { const now = context.currentTime; level.gain.cancelScheduledValues(now); level.gain.setValueAtTime(0, now); level.gain.setValueAtTime(loudness, now + seconds); }
        };
    }

    const create = (context, {effects, music, from = null}) => { const small = createEffects(context, effects); return {effects: small, music: createMusic(context, music, small, from?.music), list}; };
    /* Something is being said: the music steps back a little for so many seconds. */
    const said = {context: null, until: 0};
    const dip = (context, seconds) => { said.context = context; said.until = context.currentTime + seconds; };
    return {create, list, music, hope, dip, sheet: (name, rate) => fetchSound(`fx/${name}`, rate), get delay() { return delay; }};
});

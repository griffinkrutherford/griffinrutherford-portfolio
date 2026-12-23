/*
 * What worlds 7 to 9 sound like: their bites and tunes, a quiet room tone for each, and the last boss.
 * Everything is made of the same few oscillators as the rest of the game and goes through the same mute button.
 */
window.addMazeDreamSound = function (sound) {
    'use strict';
    Object.assign(sound.voices, {
        flesh: {wave: 'sine', bite: [523, 440, 494, 392], tune: [392, 330, 294, 330, 262, 220], power: [160, 420]},
        house: {wave: 'triangle', bite: [587, 554, 494, 466], tune: [523, 659, 784, 740, 622, 494], power: [330, 311]},
        hum: {wave: 'sine', bite: [220, 440, 330, 660], tune: [110, 165, 220, 233, 220, 110], power: [55, 880]},
        hollow: {wave: 'sine', bite: [147, 139, 156, 147], tune: [98, 92, 98, 104, 98, 82], power: [70, 66]}
    });
    /* Two or three slow tones that beat against each other. [frequency, waveform, loudness], how fast they swell, how deep. */
    const ROOMS = {
        flesh: {tones: [[65, 'sine', 0.5], [98.4, 'sine', 0.22], [131, 'triangle', 0.05]], swell: 0.2, deep: 0.75},
        house: {tones: [[110, 'triangle', 0.13], [110.7, 'triangle', 0.13], [164.2, 'sine', 0.06]], swell: 0.07, deep: 0.5},
        hum: {tones: [[60, 'sawtooth', 0.045], [120.4, 'sine', 0.24], [180.9, 'sine', 0.12]], swell: 0.11, deep: 0.45},
        hollow: {tones: [[41, 'sine', 0.8], [43.4, 'sine', 0.7], [61.7, 'triangle', 0.16]], swell: 0.06, deep: 0.6}
    };
    let room = null, playing = null;
    /* Starts the tone of a world, or stops it with null. */
    sound.ambient = name => {
        if (playing === (name || null) && (room || !name)) return;
        if (room) { const {level, parts} = room, now = sound.context.currentTime; level.gain.setTargetAtTime(0.0001, now, 0.25); parts.forEach(part => part.stop(now + 1.5)); room = null; }
        playing = name || null;
        const plan = ROOMS[name], {context} = sound;
        if (!plan || !context) { playing = null; return; }
        const level = context.createGain(), swell = context.createOscillator(), depth = context.createGain(), parts = [swell];
        level.gain.value = 0.0001; level.connect(sound.out);
        swell.frequency.value = plan.swell; depth.gain.value = 0; swell.connect(depth).connect(level.gain); swell.start();
        for (const [pitch, wave, gain] of plan.tones) { const tone = context.createOscillator(), own = context.createGain(); tone.type = wave; tone.frequency.value = pitch; own.gain.value = gain; tone.connect(own).connect(level); tone.start(); parts.push(tone); }
        room = {level, depth, parts, plan};
        sound.mood(1);
    };
    /* 0 is silence, 1 is how it always sounds. The last boss goes quiet while it listens. */
    sound.mood = loud => {
        if (!room) return;
        const now = sound.context.currentTime, much = sound.muted ? 0.0001 : loud;
        room.level.gain.setTargetAtTime(0.55 * much, now, 0.4); room.depth.gain.setTargetAtTime(0.55 * much * room.plan.deep, now, 0.4);
    };

    const before = sound.play;
    sound.play = function (type, points = 0) {
        const run = (notes, gap, length, wave, gain) => notes.forEach((n, i) => this.note(n, n * 0.99, length, wave, gain, i * gap));
        if (type === 'swallow') { this.note(240, 60, 0.35, 'sine', 0.9); this.note(160, 50, 0.4, 'triangle', 0.4, 0.05); }
        else if (type === 'spat') this.note(140, 760, 0.12, 'triangle', 0.8);
        else if (type === 'bowled') { before.call(this, 'ghost', 200); this.note(180, 60, 0.2, 'square', 0.25); }
        else if (type === 'hop') run([523, 784, 659], 0.07, 0.09, 'sine', 0.5);
        else if (type === 'tooth') this.note(1200, 900, 0.05, 'triangle', 0.35);
        else if (type === 'knock') { for (const at of [0, 0.22, 0.44]) this.note(170, 80, 0.09, 'square', 0.35, at); }
        else if (type === 'self') run([392, 370, 349], 0.09, 0.2, 'sine', 0.4);
        else if (type === 'forgot-self') run([349, 440, 523, 698], 0.07, 0.24, 'sine', 0.6);
        else if (type === 'sing') run([440, 659, 554], 0.02, 0.9, 'sine', 0.22);
        // The last one
        else if (type === 'murmur') this.note(92 + Math.random() * 20, 80, 0.07, 'triangle', 0.4);
        else if (type === 'stare') this.note(90, 88, 0.5, 'sine', 0.7);
        else if (type === 'bluff') { this.note(70, 34, 0.7, 'triangle', 1); this.note(73, 34, 0.7, 'sine', 0.8, 0.02); }
        else if (type === 'doubt') run([311, 233, 174, 116], 0.16, 0.6, 'sine', 0.6);
        else if (type === 'swallowed') { this.note(180, 32, 0.9, 'sine', 1); this.note(120, 30, 1, 'triangle', 0.7, 0.08); }
        else if (type === 'ring') { for (const at of [0, 0.5]) for (let k = 0; k < 6; k++) this.note(k % 2 ? 880 : 740, k % 2 ? 880 : 740, 0.05, 'triangle', 0.4, at + k * 0.05); }
        else if (type === 'called') run([392, 494, 587], 0.12, 0.3, 'triangle', 0.5);
        else if (type === 'helped') { const root = 262 * 2 ** (points / 500 / 12); run([1, 1.25, 1.5, 2].map(k => root * k), 0.09, 0.5, 'triangle', 0.6); this.note(110, 30, 0.8, 'sawtooth', 0.25); }
        else if (type === 'blocked') { this.note(120, 60, 0.25, 'triangle', 0.8); run([523, 659], 0.06, 0.2, 'triangle', 0.4); }
        else if (type === 'letter') this.note(311, 311, 0.06, 'square', 0.16);
        else if (type === 'erase') this.note(900, 500, 0.04, 'square', 0.14);
        else if (type === 'signed') run([196, 196, 185], 0.12, 0.2, 'square', 0.18);
        else if (type === 'nameless') run([466, 392, 311, 233], 0.1, 0.4, 'sine', 0.6);
        else before.call(this, type, points);
    };
};

/* Meteor Munch: tiny synthesized sound effects (Web Audio, no files, no libraries).
 * Exposes window.MunchAudio. Every method is a silent no-op until unlock()
 * succeeds, never throws, and returns undefined. */
(function () {
  'use strict';

  var STORE_KEY = 'meteor-munch-muted';
  var MASTER_VOL = 0.22;   // modest, classroom-friendly overall level
  var MAX_VOICES = 14;     // hard cap on simultaneously sounding nodes
  var EAT_GAP = 0.035;     // seconds between eat blips (rate limit)
  var EAT_MAX = 3;         // eat blips allowed to overlap

  var ctx = null, master = null, noiseBuf = null;
  var voices = 0, eatVoices = 0, lastEat = -1;
  var muted = readMuted();

  function readMuted() {
    try { return window.localStorage.getItem(STORE_KEY) === '1'; } catch (e) { return false; }
  }
  function writeMuted(v) {
    try { window.localStorage.setItem(STORE_KEY, v ? '1' : '0'); } catch (e) { /* in-memory only */ }
  }

  // Build the context, master chain, and a shared 1 s white-noise buffer.
  function build() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 6;
    comp.attack.value = 0.003; comp.release.value = 0.12;
    master = ctx.createGain();
    master.gain.value = muted ? 0 : MASTER_VOL;
    master.connect(comp); comp.connect(ctx.destination);
    var len = Math.floor(ctx.sampleRate);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  // True when a sound may be scheduled right now.
  function ready() {
    return !!(ctx && master && !muted && ctx.state === 'running');
  }

  // Free a voice slot and disconnect its nodes once the source ends.
  function track(src, nodes, onDone) {
    voices++;
    src.onended = function () {
      voices--;
      for (var i = 0; i < nodes.length; i++) { try { nodes[i].disconnect(); } catch (e) {} }
      if (onDone) onDone();
    };
  }

  // Attack/decay envelope on a gain node.
  function env(g, t, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // One oscillator note with a pitch sweep from f0 to f1.
  function tone(type, f0, f1, dur, vol, delay, onDone) {
    if (voices >= MAX_VOICES) return false;
    var t = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, vol, dur);
    o.connect(g); g.connect(master);
    track(o, [o, g], onDone);
    o.start(t); o.stop(t + dur + 0.02);
    return true;
  }

  // A filtered noise burst; the filter cutoff sweeps from c0 to c1.
  function noise(ftype, c0, c1, q, dur, vol, delay) {
    if (voices >= MAX_VOICES) return false;
    var t = ctx.currentTime + (delay || 0);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = ftype; f.Q.value = q;
    f.frequency.setValueAtTime(c0, t);
    f.frequency.exponentialRampToValueAtTime(c1, t + dur);
    env(g, t, vol, dur);
    s.connect(f); f.connect(g); g.connect(master);
    track(s, [s, f, g]);
    // Random offset so repeated bursts don't sound identical.
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    return true;
  }

  // Wrap a sound so it is a guarded, exception-proof no-op when not ready.
  function sfx(fn) {
    return function (a) {
      try { if (ready()) fn(a); } catch (e) { /* never throw into the game */ }
    };
  }

  function clamp01(x) {
    x = +x;
    return x > 0 ? (x < 1 ? x : 1) : 0;
  }

  var api = {
    unlock: function () {
      try {
        if (!ctx && !build()) return;
        if (ctx.state === 'suspended' && ctx.resume) {
          var p = ctx.resume();
          if (p && p.catch) p.catch(function () {});
        }
      } catch (e) { ctx = null; master = null; }
    },

    // Rising four-note arpeggio, then a bright sparkle.
    start: sfx(function () {
      var notes = [392, 523, 659, 784];
      for (var i = 0; i < notes.length; i++) tone('square', notes[i], notes[i], 0.09, 0.22, i * 0.075);
      tone('triangle', 1046, 1568, 0.22, 0.25, 0.3);
    }),

    // Soft blip; bigger snacks are lower and get a triangle sub layer.
    eat: sfx(function (size) {
      var t = ctx.currentTime;
      if (t - lastEat < EAT_GAP || eatVoices >= EAT_MAX) return;
      var s = clamp01(size);
      var f = 1100 - 700 * s;
      var dur = 0.04 + 0.03 * s;
      var done = function () { eatVoices--; };
      if (!tone('square', f, f * 1.5, dur, 0.07 + 0.05 * s, 0, done)) return;
      lastEat = t; eatVoices++;
      if (s > 0.35 && tone('triangle', f * 0.5, f * 0.75, dur, 0.12 * s, 0, done)) eatVoices++;
    }),

    // Quick downward square zap.
    shoot: sfx(function () {
      tone('square', 1500, 320, 0.09, 0.14, 0);
    }),

    // Band-passed noise crunch with a low triangle knock under it.
    crack: sfx(function () {
      noise('bandpass', 2400, 400, 1.2, 0.16, 0.5, 0);
      tone('triangle', 180, 70, 0.1, 0.3, 0);
    }),

    // Low buzzy thud: falling square and triangle plus muffled noise.
    hurt: sfx(function () {
      tone('square', 140, 55, 0.28, 0.22, 0);
      tone('triangle', 90, 40, 0.3, 0.35, 0);
      noise('lowpass', 900, 150, 0.7, 0.2, 0.35, 0);
    }),

    // Two bitey crunches then a satisfied upward gulp.
    chomp: sfx(function () {
      noise('bandpass', 1800, 500, 2, 0.07, 0.45, 0);
      tone('square', 300, 160, 0.07, 0.18, 0);
      noise('bandpass', 1500, 400, 2, 0.07, 0.45, 0.09);
      tone('square', 260, 140, 0.07, 0.18, 0.09);
      tone('triangle', 220, 660, 0.16, 0.3, 0.19);
    }),

    // Descending minor phrase ending on a long low note.
    gameOver: sfx(function () {
      var notes = [523, 466, 392, 311];
      for (var i = 0; i < notes.length; i++) tone('square', notes[i], notes[i], 0.14, 0.18, i * 0.16);
      tone('triangle', 233, 117, 0.6, 0.3, 0.64);
    }),

    setMuted: function (v) {
      try {
        muted = !!v;
        writeMuted(muted);
        if (ctx && master) {
          var t = ctx.currentTime;
          master.gain.cancelScheduledValues(t);
          master.gain.setTargetAtTime(muted ? 0 : MASTER_VOL, t, 0.02);
        }
      } catch (e) {}
    },

    isMuted: function () { return muted; }
  };

  window.MunchAudio = api;
})();

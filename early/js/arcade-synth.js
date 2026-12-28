/*
 * Makes the short sounds of the homepage games out of numbers: no files, no audio context, so tests can measure every one of them.
 * A sound is a list of layers. Each is one wave with its own pitch, loudness and filter, and all are added up:
 *   w        sine, tri, saw, pulse (duty), noise, or grain: many tiny ticks, as of beads, paper or static
 *   f        pitch in hertz, or [from, to, bend]: bend above 1 stays near `from` for longer
 *   t, d, g  when it starts, how long it is (seconds), how loud
 *   a, k     seconds to full loudness, and how fast it dies away; k 0 holds it, r seconds to let go. rev: turned round, so it swells
 *   fm       [ratio, depth, fade]: a second wave bends the first. vib [rate, depth in half tones]. am [rate, depth, rate at the end]
 *   lp hp bp [from, to] in hertz with q: a filter that may move. drive: rougher
 *   grain    [ticks a second at the start, at the end], tick: seconds each one rings, f: [lowest, highest] pitch
 *
 *   const job = ArcadeSynth.job(layers, {rate, seed, loud, tail})   nothing is made yet
 *   job.step()   makes one layer; true when all is done. job.data is a Float32Array then: finite, even in loudness, never above PEAK
 *   ArcadeSynth.render(layers, options)   all at once. ArcadeSynth.loudness(data, rate)   how loud the ear finds its loudest tenth of a second, in dB
 * Making is cut into steps because a frame must never wait for a sound.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeSynth = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {sin, cos, tan, abs, min, max, exp, log10, sqrt, pow, floor, ceil, tanh, PI} = Math, TAU = PI * 2, PEAK = 0.92, KNEE = 0.6;
    const ends = v => Array.isArray(v) ? v : [v, v];
    const chance = seed => { let s = (seed | 0) % 2147483646 + 1; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
    /* Takes the corner off a jump in a wave, which would sound like glass splinters. */
    const blep = (p, dt) => p < dt ? (p /= dt, p + p - p * p - 1) : p > 1 - dt ? (p = (p - 1) / dt, p * p + p + p + 1) : 0;

    function layer(l, rate, random) {
        const n = max(8, ceil(l.d * rate)), out = new Float32Array(n), {w = 'sine', g = 1, a = 0.002, k = 5, r = 0.03, duty = 0.5, q = 0.8, fm, vib, am, drive = 0} = l;
        const [f0, f1, bend = 1] = ends(l.f || 440), way = f1 / f0, kind = l.lp ? 0 : l.hp ? 1 : l.bp ? 2 : -1, [c0, c1] = ends(l.lp || l.hp || l.bp || 0), top = rate * 0.45;
        const dies = exp(-k), A = max(1, a * rate), R = max(1, r * rate);
        let p = random(), pm = 0, pv = 0, pa = 0, s1 = 0, s2 = 0, f = f0, G = 0, D = 0, cut = 0, ring = 0, tick = f0;
        if (w === 'sine' || w === 'tri') p = 0;
        const fade = l.tick ? exp(-1 / (l.tick * rate)) : 0, [n0, n1] = ends(l.grain || 0);
        for (let i = 0; i < n; i++) {
            const u = i / n;
            if ((i & 15) === 0) { // what moves slowly is asked 16 times less often
                f = f0 * pow(way, bend === 1 ? u : pow(u, bend)); if (vib) { pv += TAU * vib[0] * 16 / rate; f *= pow(2, vib[1] * sin(pv) / 12); }
                if (kind >= 0) { cut = min(top, c0 * pow(c1 / c0, u)); G = tan(PI * cut / rate); D = 1 / (1 + G * (G + 1 / q)); }
            }
            let v;
            if (w === 'noise') v = random() * 2 - 1;
            else if (w === 'grain') { if (random() < (n0 + (n1 - n0) * u) / rate) { ring = 0.4 + 0.6 * random(); tick = f0 * pow(way, random()); p = 0; } p += tick / rate; v = ring * (sin(TAU * p) * 0.7 + (random() * 2 - 1) * 0.3); ring *= fade; }
            else {
                let step = f / rate; if (fm) { pm += step * fm[0]; step *= 1 + fm[1] * fm[0] * sin(TAU * pm) * exp(-(fm[2] ?? 3) * u); }
                p += step; p -= floor(p);
                const dt = min(0.5, abs(step) + 1e-9);
                if (w === 'sine') v = sin(TAU * p); else if (w === 'tri') v = 4 * abs(p - 0.5) - 1;
                else if (w === 'saw') v = 2 * p - 1 - blep(p, dt); else { const h = p < duty ? p - duty + 1 : p - duty; v = (p < duty ? 1 : -1) + blep(p, dt) - blep(h, dt) - (2 * duty - 1); }
            }
            if (drive) v = tanh(v * (1 + drive)) * 0.8;
            if (kind >= 0) { const v3 = v - s2, v1 = D * (s1 + G * v3), v2 = s2 + G * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; v = kind === 0 ? v2 : kind === 2 ? v1 / q : v - v1 / q - v2; }
            let e = i < A ? i / A : 1; e *= k ? (exp(-k * u) - dies) / (1 - dies) : i > n - R ? (n - i) / R : 1;
            if (am) { pa += TAU * (am[0] + ((am[2] ?? am[0]) - am[0]) * u) / rate; e *= 1 - am[1] * (0.5 + 0.5 * cos(pa + PI)); }
            out[i] = v * e * g;
        }
        if (l.rev) out.reverse();
        return out;
    }

    /* The ear's own filter (ITU-R BS.1770): low tones count less, bright ones more. */
    function eared(data, rate) {
        const out = new Float32Array(data.length), stage = (b0, b1, b2, a1, a2, from) => { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < from.length; i++) { const x = from[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] = y; } };
        { const K = tan(PI * 1681.97 / rate), V = pow(10, 3.99984 / 20), B = pow(V, 0.49967), Q = 0.70718, a = 1 + K / Q + K * K; stage((V + B * K / Q + K * K) / a, 2 * (K * K - V) / a, (V - B * K / Q + K * K) / a, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a, data); }
        { const K = tan(PI * 38.1355 / rate), Q = 0.50033, a = 1 + K / Q + K * K; stage(1, -2, 1, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a, out); }
        return out;
    }
    function loudness(data, rate, window = 0.1) {
        const v = eared(data, rate), n = max(1, round(window * rate)); let sum = 0, most = 0;
        for (let i = 0; i < v.length; i++) { sum += v[i] * v[i]; if (i >= n) sum -= v[i - n] * v[i - n]; if (sum > most) most = sum; }
        return 10 * log10(most / n + 1e-12) - 0.691;
    }
    const round = Math.round;

    /* Even loudness, no rumble, no click at either end, and nothing above PEAK: what is louder is bent, not cut. */
    function finish(data, rate, loud) {
        const n = data.length, slow = exp(-TAU * 45 / rate), rise = min(n, ceil(rate * 0.0006)), fall = min(n, ceil(rate * 0.006)); let x1 = 0, y = 0;
        for (let i = 0; i < n; i++) { const x = Number.isFinite(data[i]) ? data[i] : 0; y = slow * (y + x - x1); x1 = x; data[i] = y; }
        for (let i = 0; i < rise; i++) data[i] *= i / rise; for (let i = 0; i < fall; i++) data[n - 1 - i] *= i / fall;
        const gain = pow(10, (loud - loudness(data, rate)) / 20);
        for (let i = 0; i < n; i++) { const v = data[i] * gain, m = abs(v); data[i] = m <= KNEE ? v : Math.sign(v) * (KNEE + (PEAK - KNEE) * tanh((m - KNEE) / (PEAK - KNEE))); }
    }

    function job(layers, {rate = 44100, seed = 1, loud = -20, tail = 0} = {}) {
        const random = chance(seed * 7919 + 17), n = ceil(rate * (layers.reduce((end, l) => max(end, (l.t || 0) + l.d), 0) + tail)), data = new Float32Array(n + 8); let i = 0, done = false;
        return {
            data, rate, get done() { return done; },
            step() {
                if (done) return true;
                if (i < layers.length) { const l = layers[i++], from = round((l.t || 0) * rate), add = layer(l, rate, random); for (let j = 0; j < add.length && from + j < data.length; j++) data[from + j] += add[j]; return false; }
                finish(data, rate, loud); return done = true;
            }
        };
    }
    function render(layers, options) { const j = job(layers, options); while (!j.step()); return j.data; }
    return {job, render, loudness, chance, PEAK};
});

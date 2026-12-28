/*
 * The skies of the worlds after the end. Made with the same tools as the first seven (shooter-worlds.js hands them over),
 * and under the same limits: no colour brighter than CAP, nothing allocated while a frame is drawn.
 * live.view is what the engine shows: here also which wall looks and which way the room leans.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-letters.js'), require('./shooter-deep-skies.js'), require('./shooter-tv-skies.js'), require('./shooter-hand-places.js')); else root.ShooterDreamSkies = make(root.ShooterLetters, root.ShooterDeepSkies, root.ShooterTvSkies, root.ShooterHandPlaces);
})(typeof self !== 'undefined' ? self : this, function (letters, deep, tv, hand) {
    'use strict';

    return function skies(tools, floors) {
        const {w, h, SIZE, CAP, ramp, clamp, wave, BAYER, random} = tools;
        const TAU = Math.PI * 2, {max} = Math;

        /* 8. A room at night. The wallpaper swims toward the wall that is down, and that wall has an eye in it. */
        const AWAKE = [1, 0, 0, 0];
        function* room(seed) {
            const pal = new Uint32Array(256), next = random(seed), shiftX = new Int32Array(h), shiftY = new Int32Array(w);
            ramp(pal, 0, 16, ['#070d14', '#0c1c22', '#14302f']); ramp(pal, 16, 16, ['#10262a', '#1f4a40', '#3a6a48']);
            ramp(pal, 32, 16, ['#241c1a', '#5a4824', '#9a7a34'], 0.08); ramp(pal, 48, 16, ['#08040e', '#1c0c20', '#48203a']);
            /* The same paper where the moon falls on it. */
            ramp(pal, 64, 16, ['#0e1832', '#14284c', '#1e3c68'], .045); ramp(pal, 80, 16, ['#16304e', '#22506e', '#3a6c84'], .052);
            ramp(pal, 96, 16, ['#262a46', '#585866', '#8c8878'], .062); ramp(pal, 112, 16, ['#0c0818', '#241838', '#543a5c']);
            ramp(pal, 128, 32, ['#12060c', '#4a1c2c', '#9a7a72', '#e8d8c0'], 0.078); ramp(pal, 160, 16, ['#14060a', '#8a2a1c', '#ffb040'], CAP); ramp(pal, 176, 8, ['#1a0a14', '#5a2438', '#8a4050']);
            const {front, back} = yield* hand.paper(tools, seed); // what hangs before, and the dark between the leaves
            const frames = Array.from({length: 5}, (_, i) => ({x: 18 + (i * 67 % 140), y: i * 74, w: 13 + Math.floor(next() * 6), h: 17 + Math.floor(next() * 7), p: next()}));
            const eye = (ix, wall, open, live) => {
                /* It bulges out of the middle of its wall: along the wall from -46 to 46, up to 30 deep. */
                const side = wall & 1, far = 46, lookAt = clamp(((side ? 246 - 100 : live.ship * w - 90)) / 90, -1, 1) * (wall === 3 ? 1 : wall === 1 ? 1 : 1) * 14;
                for (let a = -far; a <= far; a++) {
                    const u = a / far, lid = (1 - u * u) * 32, wide = lid * open, socket = lid + 5;
                    for (let d = 0; d < socket; d++) {
                        const x = side ? wall === 1 ? w - 1 - d : d : 90 + a, y = side ? 100 + a : wall ? h - 1 - d : d;
                        if (x < 0 || x >= w || y < 0 || y >= h) continue;
                        const i = y * w + x;
                        if (d > lid) { if (BAYER[(y & 3) << 2 | x & 3] < (socket - d) * 4) ix[i] = 177; continue; }
                        if (d > wide) { ix[i] = d > lid - 2 ? 183 : d < wide + 2 ? 176 : 178 + ((d - wide) % 7 < 1.4 ? 2 : 0); continue; }
                        const p = a - lookAt * open, q = d - 9, r = Math.sqrt(p * p + q * q);
                        ix[i] = r < 5.5 ? 128 : r < 14 ? 160 + clamp(5 + (14 - r) * 1.3, 0, 15) : r < 15.5 ? 161 : d > wide - 2 ? 134 : 128 + clamp(27 - Math.abs(u) * 13 - (wide - d < 6 ? 5 : 0), 8, 31);
                    }
                }
            };
            return {pal, paint(ix, t, live) {
                const {view} = live, fx = view.flowX === undefined ? 0 : view.flowX, fy = view.flowY === undefined ? t * 7 : view.flowY, swim = 3 + live.open * 7;
                for (let y = 0; y < h; y++) shiftX[y] = 36000 + Math.floor(-fx + swim * wave(y / 97 + t * 0.07) + 3 * wave(y / 41 - t * 0.11));
                for (let x = 0; x < w; x++) shiftY[x] = 48000 + Math.floor(-fy + swim * wave(x / 83 - t * 0.06) + 2 * wave(x / 37 + t * 0.09));
                /* Moonlight through a window that is not there. */
                const mx = 62 + 26 * wave(t * 0.017), my = 118 + 18 * wave(t * 0.013 + 0.2);
                for (let y = 0, i = 0; y < h; y++) {
                    const reach = 29.5 + 1.8 * wave(y / 47 + .2) + 1.2 * wave(y / 19), sx = shiftX[y], lean = (y - my) * 0.32, row = (y & 3) << 2, dy = Math.abs(y - my), dim = y < 26 ? 26 - y : y > 236 ? y - 236 : 0;
                    for (let x = 0; x < w; x++, i++) {
                        let c = front[(y + shiftY[x] & 255) << 8 | x + sx & 255]; if (c > 253) { const deep = back[(y + (shiftY[x] >> 1) & 255) << 8 | x + (sx >> 1) & 255]; c = c === hand.SHADE ? max(1, deep - 3) : deep; } // further in, it goes by more slowly
                        const m = Math.abs(x - mx - lean);
                        if (m < reach && dy < 60 && m > 1.5 && Math.abs(dy - 18) > 1.5 && c < 64) c += 64;
                        const edge = Math.max(dim, x < 14 ? 14 - x : x > 165 ? x - 165 : 0);
                        if (edge && (c & 15) > 0) c = (c & 240) + Math.max(0, (c & 15) - (edge * 3 + BAYER[row | x & 3] >> 3));
                        ix[i] = c;
                    }
                }
                /* Pictures on the wall. */
                for (let k = 0; k < frames.length; k++) {
                    const f = frames[k], cy = Math.floor((f.y + live.s * 0.3) % 370 - 50), cx = Math.floor(f.x + 2 * wave(t * 0.05 + f.p)), tilt = (view.flowX === undefined ? 0 : (view.leanX || 0) * 0.016) + 0.05 * wave(t * 0.08 + f.p);
                    const {w: fw, h: fh, to} = f.own ||= hand.picture(k, f.w, f.h), hw = fw >> 1, hh = fh >> 1;
                    const reach = Math.ceil(Math.hypot(hw, hh) + 3), at = (u, v) => { const x = Math.round(u + v * tilt), y = Math.round(v - u * tilt); return x < -hw || x > hw || y < -hh || y > hh ? hand.OPEN : to[(y + hh) * fw + x + hw]; };
                    for (let v = Math.max(-reach, -cy); v <= reach && cy + v < h; v++) for (let u = Math.max(-reach, -cx); u <= reach && cx + u < w; u++) {
                        const c = at(u, v), i = (cy + v) * w + cx + u; if (c !== hand.OPEN) ix[i] = c; else if (at(u - 2, v - 3) !== hand.OPEN) ix[i] = (ix[i] & 240) + max(1, (ix[i] & 15) - 4); // its shadow
                    }
                }
                const eyes = view.eyes || AWAKE, nap = (t * 0.17) % 1, blink = live.move && nap > 0.93 ? Math.max(0.08, Math.abs(nap - 0.965) / 0.035) : 1;
                if (!view.held) for (let wall = 0; wall < 4; wall++) if (eyes[wall] > 0.02) eye(ix, wall, eyes[wall] * blink, live);
            }};
        }

        /* 9. Down a throat. Its rings are gums and teeth, and all that was ever said to it is still going round. */
        const SAID = ['STAY A LITTLE LONGER ', 'WHAT DID YOU SAY OUT L', 'YOU LEFT THIS HERE IT ', 'OPEN WIDE OPEN WIDE OP'];
        function swallow(seed) {
            const pal = new Uint32Array(256), next = random(seed), W = w + 40, H = h + 40, deep = new Uint8Array(W * H), round = new Uint8Array(W * H), shade = new Uint8Array(W * H), art = new Uint8Array(65536);
            const banks = [['#1c0616', '#3c0e2c', '#7a2048', '#c04a68'], ['#1c1208', '#4a3828', '#94805c', '#e0d0a0'], ['#04101c', '#0a3440', '#1c7a78', '#6fe0c8'], ['#140410', '#280a24', '#4a1440', '#6a2050']];
            /* Eight depths of shade for each bank of eight colours. */
            for (let s = 0; s < 8; s++) for (let b = 0; b < 4; b++) ramp(pal, s * 32 + b * 8, 8, banks[b].map(c => { const f = (s / 7) ** 1.5; return '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (0.1 + 0.9 * f)).toString(16).padStart(2, '0')).join(''); }), b === 1 ? 0.077 : 0.07);
            for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
                const v = y & 63, ringNo = y >> 6, ridge = 0.5 + 0.5 * Math.sin((v + 3 * Math.sin(x / 256 * TAU * 5 + ringNo)) / 64 * TAU * 6);
                let c = v < 36 ? 1 + Math.floor(ridge * 4.6) : 24 + Math.floor(ridge * 5);
                if (v > 8 && v < 30) { /* a ring of teeth, each a little out of line */
                    const n = Math.floor(x / 16), u = (x & 15) - 7.5, long = 9 + (n * 7 + ringNo * 3) % 5, e = Math.hypot(u / 7.2, Math.max(0, Math.abs(v - 18) - long + 5) / 5);
                    if (e < 1) c = 8 + clamp(Math.floor(6.4 - e * 4 - (v > 20 ? 1 : 0)), 1, 7); else if (e < 1.25) c = 0;
                }
                if (v > 41 && v < 52) { const n = Math.floor(x / 11.64), u = Math.floor((x - n * 11.64) / 2), j = Math.floor((v - 42) / 2), bits = letters.BITS[SAID[ringNo][n]]; if (bits && u < 5 && bits[j * 5 + u]) c = 21; }
                art[y << 8 | x] = c;
            }
            for (let k = 0; k < 7; k++) { /* and here and there it looks up */
                const cx = Math.floor(next() * 256), cy = (k % 4) * 64 + 57 + (k > 3 ? 6 : 0);
                for (let dy = -6; dy <= 6; dy++) for (let dx = -11; dx <= 11; dx++) { const lid = (1 - (dx / 11) ** 2) * 6; if (Math.abs(dy) > lid) continue; const r = Math.hypot(dx * 0.8, dy); art[(cy + dy & 255) << 8 | cx + dx & 255] = r < 1.8 ? 0 : r < 4 ? 20 : 13; }
            }
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                const dx = x - W / 2 + 0.5, dy = (y - 20 - h * 0.38) * 0.84, r = Math.hypot(dx, dy), i = y * W + x;
                deep[i] = Math.floor(Math.log(r + 7) * 92) & 255; round[i] = Math.floor(Math.atan2(dy, dx) / TAU * 256 + 7 * Math.sin(r / 21)) & 255; shade[i] = clamp((r - 9) / 88, 0, 1) * 7 * 16;
            }
            const push = new Int8Array(256);
            return {pal, paint(ix, t, live) {
                const ox = Math.floor(20 + 13 * wave(t * 0.043) + clamp((0.5 - live.ship) * 10, -5, 5)), oy = Math.floor(20 + 14 * wave(t * 0.031 + 0.3)), go = 25600000 - Math.floor(live.s * 0.9), roll = Math.floor(12 * wave(t * 0.05) + t * 2.2);
                /* It is always swallowing. */
                for (let k = 0; k < 256; k++) push[k] = Math.floor((4 + 8 * live.open) * wave(k / 160 + t * 0.4)) + Math.floor(live.beat * 2);
                for (let y = 0, i = 0; y < h; y++) {
                    let m = (y + oy) * W + ox; const row = (y & 3) << 2;
                    for (let x = 0; x < w; x++, i++, m++) {
                        const d = deep[m], s = shade[m] + BAYER[row | x & 3] >> 4;
                        ix[i] = (s > 7 ? 7 : s) << 5 | art[(d + push[d] + go & 255) << 8 | round[m] + roll & 255];
                    }
                }
            }};
        }

        /* No world any more: what is behind the picture before anything is on, where somebody stands who looks like Uncle Static. Grey rings from places off the screen, crossing. Where a face would be, they bend round it; not while Uncle Static presents (view.faceless), for he has one of his own. */
        const M = 60;
        const sorrow = (x, y) => { /* how deep a mournful face is at x, y; -1..1 both ways */
            const ax = Math.abs(x), head = Math.max(0, 1 - Math.hypot(x / 0.72, y / 0.95) ** 3), dent = (cx, cy, rx, ry) => Math.exp(-(((ax - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
            return head * 0.55 + dent(0, 0.05, 0.1, 0.34) * 0.35 - dent(0.3, -0.16 + ax * 0.16, 0.17, 0.12) * 0.95 - dent(0, 0.52 + ax * ax * 0.9, 0.26, 0.085) * 0.85 + dent(0.3, 0.12, 0.16, 0.12) * 0.2;
        };
        function before(seed) {
            const pal = new Uint32Array(256), next = random(seed), W = w + M * 2, H = h + M * 2, one = new Uint8Array(W * H), two = new Uint8Array(W * H), face = new Uint8Array(w * h), sum = new Uint8Array(1024);
            ramp(pal, 0, 64, ['#060609', '#0e0e14', '#20202a', '#383846', '#505060', '#383846', '#20202a', '#0e0e14'], 0.075);
            ramp(pal, 64, 64, ['#07060a', '#120c18', '#2a1a36', '#472c50', '#64426a', '#472c50', '#2a1a36', '#120c18'], 0.075);
            const ox = 40 + next() * 30, oy = 70 + next() * 30;
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { one[y * W + x] = Math.floor(Math.hypot(x - ox, (y - oy) * 0.9) * 5.2) & 255; two[y * W + x] = Math.floor(Math.hypot(x - W + ox * 0.6, y - H + oy) * 4.1 + 14 * Math.sin(Math.atan2(y - H + oy, x - W + ox * 0.6) * 9)) & 255; }
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) face[y * w + x] = clamp(128 + sorrow((x - 89.5) / 74, (y - 118) / 100) * 120, 0, 255);
            for (let i = 0; i < 1024; i++) sum[i] = (i >> 1) & 63;
            return {pal, paint(ix, t, live) {
                /* view.flow is time as the game feels it: it runs back when the game does. */
                const time = live.view.flow === undefined ? t : live.view.flow + 40, ax = Math.floor(M + 46 * wave(time * 0.021)), ay = Math.floor(M + 46 * wave(time * 0.017 + 0.2)), bx = Math.floor(M + 46 * wave(time * 0.019 + 0.6)), by = Math.floor(M + 46 * wave(time * 0.014 + 0.4));
                const go = Math.floor(time * 21), back = Math.floor(time * 16), none = live.view.faceless, here = none ? 0 : Math.floor((0.35 + 0.4 * live.open + 0.25 * wave(time * 0.037)) * 256), roll = Math.floor(time * 13);
                for (let y = 0, i = 0; y < h; y++) {
                    let a = (y + ay) * W + ax, b = (y + by) * W + bx; const slip = ((y + roll) % 97 < 5 ? 40 : 0), row = (y & 3) << 2;
                    for (let x = 0; x < w; x++, i++, a++, b++) {
                        const f = face[i] - 128, v = (one[a] - go & 255) + (two[b] + back & 255) + (f * here >> 7) + slip + BAYER[row | x & 3] & 1023;
                        ix[i] = sum[v] + (f > 24 && !none ? 64 : 0);
                    }
                }
            }};
        }

        return [
            [room, {name: 'Room Tone', line: 'The sound a house makes when it thinks you have left.', bpm: 96, veil: 'rgba(6, 6, 16, .3)', palette: {primary: '#2f6a50', secondary: '#7a4a1c', hues: ['#a8ffd8', '#ffc46a'], bullet: '#ff6a4a', dark: '#070d14'}}],
            [swallow, {name: 'The Swallow', line: 'It has not been fed by hand before.', bpm: 88, veil: 'rgba(14, 3, 16, .3)', palette: {primary: '#8a2450', secondary: '#1c6a6a', hues: ['#8ff0ff', '#ffe08a'], bullet: '#ff5a86', dark: '#14040f'}}],
            ...deep({w, h, SIZE, ramp, clamp, wave, BAYER, random}),
            [() => ({whole: tv.create(tools, floors), pal: new Uint32Array(256), paint() {}}), {name: 'Channel Surfing', line: 'Something is always on. Do stay for the next bit.', bpm: 80, veil: 'rgba(8, 6, 18, .2)', palette: {primary: '#28508c', secondary: '#a83c50', hues: ['#ffe07a', '#8ff0e0'], bullet: '#ff6a5a', dark: '#0c0a18'}}],
            [before, {name: 'Before Color', seed: 9, line: 'It was on when you came in.', bpm: 80, id: 'xl', veil: 'rgba(8, 8, 12, .3)', palette: {primary: '#3a3a4a', secondary: '#6a4a78', hues: ['#ffffff', '#8ff0ff'], bullet: '#ff7a5a', dark: '#060609'}}]
        ];
    };
});

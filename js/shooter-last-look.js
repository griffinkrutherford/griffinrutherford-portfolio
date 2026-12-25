/*
 * What Somebody Left It On looks like: it fills the picture and never holds still. A mournful face, folded round and round
 * into itself, over rings that go the other way, and one larger face that only shows as a bend in all the others.
 * One 180 x 270 picture of indexed colours a frame; every table is made once. All light stays under CAP, and the reds
 * carry enough blue that no change counts as a red flash.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-letters.js')); else root.ShooterLastLook = make(root.ShooterLetters);
})(typeof self !== 'undefined' ? self : this, function (letters) {
    'use strict';
    const W = 180, H = 270, M = 24, TAU = Math.PI * 2, {sin, cos, floor, round, hypot, min, max, abs} = Math, CAP = 0.095, SHIP_Y = 248;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v; const steps = v => Math.round(clamp(v) * 6) / 6; // fades go in whole steps
    const WAVE = Float32Array.from({length: 1024}, (_, i) => sin(i / 1024 * TAU)), wave = v => WAVE[floor((v - floor(v)) * 1024) & 1023];
    const line = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, back = v => v <= 0.0031308 ? v * 12.92 * 255 : (1.055 * v ** (1 / 2.4) - 0.055) * 255;

    /* How deep the face is at x, y (each -1..1): brows that slope down outward, long cheeks, a mouth that has given up. */
    function sorrow(x, y) {
        const ax = abs(x), dent = (cx, cy, rx, ry) => Math.exp(-(((ax - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)), head = max(0, 1 - hypot(x / 0.74, y / 0.97) ** 3);
        return head * 0.6 + dent(0, 0.04, 0.09, 0.34) * 0.35 - dent(0.31, -0.17 + ax * 0.2, 0.18, 0.13) * 1.05 - dent(0, 0.5 + ax * ax * 0.9, 0.27, 0.12) * 0.95 + dent(0.33, 0.14, 0.17, 0.13) * 0.22;
    }
    const COLOURS = {
        feed: ['#040205', '#0a0408', '#1e0812', '#460f26', '#7a2442', '#a04a5a', '#5a1632', '#260a18', '#0c040a', '#040205'],
        frame: ['#030406', '#0a0a18', '#1a1436', '#3e1c4a', '#7a3a5c', '#3a1a4e', '#161030', '#06060e'],
        voice: ['#020408', '#04101c', '#0a2438', '#243a5c', '#6a4a6c', '#2a2a54', '#0e142c', '#04060e'],
        power: ['#050506', '#101014', '#26242c', '#44404c', '#6c6474', '#443c4c', '#221e2a', '#0a0a0e']
    };
    /* On the highest difficulty: what an old tube does when its red gives out. Deep blue, dust, violet and sepia, each as dark as the color it stands for. */
    const FADED = {
        feed: ['#01020c', '#010513', '#040f24', '#0f2347', '#21437c', '#3564b4', '#162f5b', '#07132c', '#020615', '#01020d'],
        frame: ['#070301', '#120a02', '#241705', '#3a270b', '#694a1c', '#37250b', '#1e1304', '#0c0602'],
        voice: ['#06020e', '#19091c', '#331837', '#522a57', '#77407e', '#432149', '#210e26', '#0a0314'],
        power: ['#060502', '#121009', '#292519', '#474230', '#6f674c', '#443f2d', '#232015', '#0d0a05']
    };
    /* The small colors of its face and its looks: first as they are, then faded. */
    const FACE = [['#fff4ec', '#f0cfd4', '#c891a8', '#8a5478', '#4a2850', '#150818'], ['#eef9ee', '#c6dccd', '#84a995', '#486d5b', '#233a2f', '#040f0a']];
    const LOOK = [{lid: '#8a3a50', white: '#f0d8d4', edge: '#2a0d1c', rim: '#8a5a6a', ball: '#c8a0a8', iris: '#5a1632', dot: '#f4e4e4'}, {lid: '#3a6850', white: '#dce8d8', edge: '#0c2018', rim: '#5a7a68', ball: '#a4bcac', iris: '#0f4430', dot: '#e8f4e8'}];
    let made = null, worn = 0;
    function make() {
        const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d'), image = ctx.createImageData(W, H), px = new Uint32Array(image.data.buffer), BW = W + M * 2, BH = H + M * 2;
        const deep = new Uint8Array(BW * BH), turn = new Uint8Array(BW * BH), far = new Uint8Array(BW * BH), tile = new Uint8Array(65536), ring = new Uint8Array(65536), face = new Int8Array(W * H), pals = {};
        for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
            const dx = x - BW / 2 + 0.5, dy = (y - M - 104) * 0.92, r = hypot(dx, dy), i = y * BW + x;
            deep[i] = floor(Math.log(r + 5) * 74) & 255; turn[i] = floor(Math.atan2(dy, dx) / TAU * 256) & 255; far[i] = min(255, floor(r));
        }
        /* Four faces round, two deep, every second row shifted, so that one grows out of another's forehead. */
        for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
            const row = y >> 7, u = ((x + row * 32) & 63) / 31.5 - 1, v = (y & 127) / 63.5 - 1;
            tile[y << 8 | x] = floor((sorrow(u, -v) + 0.62) * 116) & 255; // foreheads outward
            ring[y << 8 | x] = floor(32 + 22 * sin(y / 256 * TAU * 3 + 1.4 * sin(x / 256 * TAU * 4)) + 7 * sin(x / 256 * TAU * 6));
        }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) face[y * W + x] = clamp(floor(sorrow((x - 89.5) / 78, (y - 112) / 104) * 104), -127, 127);
        for (const [name, list] of [...Object.entries(COLOURS), ...Object.entries(FADED).map(([name, list]) => [`${name} faded`, list])]) {
            const pal = pals[name] = new Uint32Array(256 * 8), stops = list.map(c => [1, 3, 5].map(i => line(parseInt(c.slice(i, i + 2), 16))));
            for (let shade = 0; shade < 8; shade++) for (let i = 0; i < 256; i++) {
                const at = i / 256 * list.length, a = stops[floor(at)], b = stops[(floor(at) + 1) % list.length], k = at - floor(at); let c = a.map((v, j) => (v + (b[j] - v) * k) * (shade / 7) ** 1.4);
                const light = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722; if (light > CAP) c = c.map(v => v * CAP / light);
                pal[shade << 8 | i] = (255 << 24 | round(back(c[2])) << 16 | round(back(c[1])) << 8 | round(back(c[0]))) >>> 0;
            }
        }
        return made = {canvas, ctx, image, px, BW, deep, turn, far, tile, ring, face, pals, slip: new Int8Array(H), little: [null, null]};
    }
    const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

    /* size: how far it reaches; near: how much the large face shows; fever: how hard the rows slide. */
    function whirl(kind, t, size, near, fever, calm) {
        const m = made || make(), {px, BW, deep, turn, far, tile, ring, face, slip} = m, pal = m.pals[worn ? `${kind} faded` : kind], time = calm ? t * 0.08 : t;
        const go = floor(time * 15) + 4096, roll = floor(time * 7 + 18 * wave(time * 0.031)) + 4096, away = floor(time * 11) + 4096, unroll = 8192 - floor(time * 9), shift = floor(time * 9), bend = floor(near * 256);
        const cx = M + floor(M * 0.8 * wave(time * 0.053)), cy = M + floor(M * 0.8 * wave(time * 0.041 + 0.3));
        for (let y = 0; y < H; y++) slip[y] = calm ? 0 : clamp(round(fever * (5 * wave(y / 83 + time * 0.23) + 3 * wave(y / 19 - time * 0.41) * max(0, wave(time * 0.17 + y / 400)))), -M + 3, M - 3) >> 1;
        const reach = size * 16;
        for (let y = 0, i = 0; y < H; y++) {
            const row = (y & 3) << 2; let b = (y + cy) * BW + cx + slip[y]; if (cx + slip[y] < 0) b -= cx + slip[y];
            for (let x = 0; x < W; x++, i++, b++) {
                const d = deep[b], a = turn[b], f = face[i] * bend >> 8, v = tile[(d + go + (f >> 1) & 255) << 8 | a + roll & 255] + ring[(d - away & 255) << 8 | a + unroll & 255] + f + shift & 255;
                let s = reach - far[b] * 16 + ORDER[row | x & 3] * 8 >> 7; s = s > 7 ? 7 : s < 0 ? 0 : s;
                px[i] = pal[s << 8 | v];
            }
        }
        m.ctx.putImageData(m.image, 0, 0);
        return m.canvas;
    }

    /* Out of the sound, or out of the picture, it is small: a pale face with nothing behind it. */
    function little() {
        const m = made || make(); if (m.little[worn]) return m.little[worn];
        m.little[worn] = [0, 1].map(open => {
            const c = document.createElement('canvas'), w = 46, h = 58; c.width = w; c.height = h; const x = c.getContext('2d'), tones = FACE[worn];
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                const u = (i - 22.5) / 25, v = (j - 27) / 27, tail = j > 44 && abs(i - 22.5 - 3 * sin(j * .5)) < (h - j) * .55, d = sorrow(u, v), head = hypot(u / 0.72, v / 0.93) < 1, mouth = open && hypot(u / 0.2, (v - 0.55) / 0.2) < 1;
                if (!head && !tail) continue;
                const edge = head ? hypot(u / 0.72, v / 0.93) > 0.93 : abs(i - 22.5 - 3 * sin(j * .5)) > (h - j) * .55 - 1.2;
                x.fillStyle = mouth || edge ? tones[5] : tones[clamp(floor(3.1 - d * 4.6 + ORDER[(j & 3) << 2 | i & 3] / 40), 0, 5)]; x.fillRect(i, j, 1, 1);
            }
            return c;
        });
        return m.little[worn];
    }

    function speak(ctx, s, t, calm, y = 40, colour = '#ffd8dc') {
        if (!s.word || s.wordT > 2.6) return;
        const show = s.word.length * clamp(s.wordT * 2.2), text = s.word, wide = letters.wide(text), size = wide * 2 < 168 ? 2 : 1, away = s.wordT > 2.1 ? (s.wordT - 2.1) * 30 : 0;
        letters.write(ctx, text, W / 2, y, colour, {size, skip: i => i > show, dx: i => calm ? 0 : (size > 1 ? sin(t * 2.3 + i * 1.7) * 1.2 : 0) + (i % 2 ? away : -away), dy: i => calm ? 0 : sin(t * 1.9 + i * .8) * 2.4});
    }

    /* Everything outside the closing ring. Its rim is made of small looks. */
    function iris(ctx, s, t, calm) {
        const r = s.iris, cy = s.iy - 8; if (r > 200) return;
        ctx.fillStyle = '#030206';
        for (let y = 0; y < H; y++) {
            const d = abs(y - cy), wob = calm ? 0 : 3 * wave(y / 31 + t * .4), half = d < r ? Math.sqrt(r * r - d * d) + wob : -1;
            if (half <= 0) { ctx.fillRect(0, y, W, 1); continue; }
            const l = round(s.ix - half), e = round(s.ix + half); if (l > 0) ctx.fillRect(0, y, l, 1); if (e < W) ctx.fillRect(e, y, W - e, 1);
        }
        const n = 18;
        for (let k = 0; k < n; k++) {
            const a = k / n * TAU + (calm ? 0 : t * .1), x = s.ix + cos(a) * (r + 9), y = cy + sin(a) * (r + 9); if (x < -6 || x > W + 6 || y < -6 || y > H + 6) continue;
            const shut = (floor(t * .7) + k * 5) % 9 === 0; small(ctx, x, y, shut ? 0 : 1, clamp((s.ix - x) / 40, -1, 1), clamp((cy - y) / 40, -1, 1));
        }
    }
    function small(ctx, x, y, open, lx, ly) {
        x = round(x); y = round(y); ctx.fillStyle = LOOK[worn].lid; ctx.fillRect(x - 5, y - 2, 10, 5); ctx.fillRect(x - 3, y - 3, 6, 7);
        if (!open) { ctx.fillStyle = '#15060f'; ctx.fillRect(x - 4, y, 8, 1); return; }
        ctx.fillStyle = LOOK[worn].white; ctx.fillRect(x - 4, y - 1, 8, 3); ctx.fillRect(x - 2, y - 2, 4, 5); ctx.fillStyle = '#15060f'; ctx.fillRect(x - 1 + round(lx * 2), y - 1 + round(ly), 3, 3);
    }
    /* Light from beside the picture, down where the ship is, and dust that drifts out into it. */
    function doors(ctx, s, t, calm) {
        const k = s.door; if (k <= 0) return;
        for (let side = 0; side < 2; side++) for (let i = 0; i < 9; i++) {
            const tall = round((40 - i * 3.4) * k), wide = 2; if (tall < 2) continue;
            ctx.globalAlpha = steps((1 - i / 9) ** 1.6 * .8); ctx.fillStyle = i < 2 ? '#e8f4ff' : '#7ab0e0'; ctx.fillRect(side ? W - (i + 1) * wide : i * wide, round(s.iy) - (tall >> 1), wide, tall);
        }
        ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff';
        /* With the last hint: arrows, moving out. */
        if (s.stuck > 28) for (let side = 0; side < 2; side++) for (let i = 0; i < 3; i++) for (let j = -4; j <= 4; j++) {
            const x = 6 + i * 9 + abs(j) - (calm ? 0 : floor(t * 6) % 3); ctx.fillRect(side ? W - 2 - x : x, round(s.iy) - 30 + j, 2, 1);
        }
        for (let i = 0; i < 12; i++) { const go = ((calm ? 0 : t * .35) + i * .137) % 1, x = 50 * (1 - go) * (1 - go); if (go * k > .1) ctx.fillRect(round(i & 1 ? W - 1 - x : x), round(round(s.iy) - 22 + (i * 37 % 44)), 1, 1); }
    }
    /* You are not in the picture any more. It has noticed. */
    function searching(ctx, s, t, calm) {
        ctx.fillStyle = '#030206'; ctx.fillRect(0, 0, W, H);
        const go = calm ? 0 : sin(t * 1.1) + .6 * sin(t * 2.7), lx = clamp(go, -1, 1), wide = clamp(s.stuck * 2);
        for (const side of [-1, 1]) for (let j = -22; j <= 22; j++) {
            const cx = 90 + side * 41, cy = 118, tilt = side * j * .22, half = 30 * Math.sqrt(max(0, 1 - (j / 23) ** 2)), lid = 23 * wide; if (half < 1) continue;
            const y = cy + j, l = round(cx - half + tilt); ctx.fillStyle = LOOK[worn].edge; ctx.fillRect(l - 3, y, round(half * 2) + 6, 1);
            if (abs(j) > lid) continue;
            ctx.fillStyle = abs(j) > 17 ? LOOK[worn].rim : LOOK[worn].ball; ctx.fillRect(l, y, round(half * 2), 1);
            const r = 13, a = j; if (abs(a) < r) { const e = Math.sqrt(r * r - a * a); ctx.fillStyle = LOOK[worn].iris; ctx.fillRect(round(cx + lx * 14 + tilt - e), y, round(e * 2), 1); if (abs(a) < 6) { const q = Math.sqrt(36 - a * a); ctx.fillStyle = '#05030a'; ctx.fillRect(round(cx + lx * 14 + tilt - q), y, round(q * 2), 1); } }
            if (j > -9 && j < -4) { ctx.fillStyle = LOOK[worn].dot; ctx.fillRect(round(cx + lx * 14 + tilt - 7), y, 4, 1); }
        }
    }
    /* A note that has been let go: the whole width of the picture, but for one quiet place. */
    function sound(ctx, w, t, colour) {
        const half = w.wide / 2;
        for (let pass = 0; pass < 2; pass++) for (let x = 0; x < W; x += 2) {
            const d = abs(x - w.gap) - half; if (d < 0) continue;
            const swell = min(1, d / 14), y = round(w.y + sin(x * .09 * w.pitch * .5 + t * 9) * 5 * swell);
            ctx.fillStyle = pass ? d < 3 ? '#ffffff' : colour : '#05040c'; pass ? ctx.fillRect(x, y - 1, 2, 3) : ctx.fillRect(x - 1, y - 2, 4, 5);
        }
    }

    function draw(ctx, boss, t, calm) {
        const s = boss.last; if (!s) return;
        const into = 1 - boss.entering, {dying} = boss;
        if (s.off || dying) { off(ctx, boss, s, t, calm); return; }
        const kind = s.kind, shaky = kind === 'feed' && !calm ? clamp(s.lull * 3 - 1.5) : 0, size = kind === 'feed' ? 34 + 140 * clamp(s.hunger, 0, 1.3) + 14 * s.lull * clamp(s.hunger * 2) : kind === 'voice' ? 230 - 165 * s.show : 235, swell = s.pulse * (calm ? 2 : 7);
        ctx.drawImage(whirl(kind, kind === 'feed' ? t - s.lag : t, size * into * into + swell, kind === 'power' ? 1.7 : kind === 'feed' ? 1.15 - .4 * s.hunger + .07 * shaky * sin(t * 2.6) : 1.1, kind === 'feed' ? .7 + s.hunger : kind === 'power' ? .5 : 1.4, calm), 0, 0);
        if (kind === 'feed' && s.hunger < .32) { ctx.globalAlpha = steps(clamp((.32 - s.hunger) * 5)); const f = little()[floor(t * 1.4) & 1]; ctx.drawImage(f, round(boss.x - 23), round(boss.y - 28 + (calm ? 0 : 2 * sin(t * 2)))); ctx.globalAlpha = 1; }
        if (kind === 'frame') { iris(ctx, s, t, calm); if (s.key === 'score') searching(ctx, s, t, calm); else doors(ctx, s, t, calm); }
        if (kind === 'voice') {
            if (s.show > .05) {
                ctx.globalAlpha = steps(clamp(s.show * 1.3)); const f = little()[floor(t * (s.done ? 1 : 5)) & 1], hurt = boss.hurt > .5 && !calm ? 2 : 0;
                ctx.drawImage(f, round(boss.x - 23 + hurt), round(boss.y - 28)); ctx.globalAlpha = 1;
            }
            for (const w of s.waves) if (w.on) sound(ctx, w, calm ? 0 : t, '#ff9ab0');
        }
        speak(ctx, s, t, calm, s.low ? s.low : kind === 'feed' ? 32 : 40);
    }
    /* The switch: the picture folds to a line, the line to a dot, and the dot is all there is. */
    function off(ctx, boss, s, t, calm) {
        const k = s.off; ctx.fillStyle = '#030205'; ctx.fillRect(0, 0, W, H);
        if (k < .55) {
            const p = k / .55, picture = whirl('power', t, 235, 1.7, .2, calm);
            if (calm) { ctx.globalAlpha = steps(1 - p); ctx.drawImage(picture, 0, 0); ctx.globalAlpha = 1; }
            else { const tall = max(2, round(H * (1 - p) ** 2.4)); ctx.drawImage(picture, 0, round(112 - 112 * tall / H), W, tall); ctx.fillStyle = `rgba(214, 226, 255, ${p * .8})`; ctx.fillRect(0, round(112 - tall * .04), W, max(1, round(tall * .08))); }
            return;
        }
        if (k < 1.5) { const wide = max(3, round(W * (1 - (k - .55) / .95) ** 3)); ctx.fillStyle = '#8fb4e8'; ctx.fillRect(round(90 - wide / 2) - 1, 111, wide + 2, 3); ctx.fillStyle = '#f4f8ff'; ctx.fillRect(round(90 - wide / 2), 112, wide, 1); return; }
        const {dying} = boss, x = round(s.dotX), y = round(s.dotY), beat = calm ? 0 : sin(t * 7) * .5 + .5, near = s.dotY > 150;
        if (dying && s.end === 'out') { const r = dying * 46; if (dying > .6) return; ctx.fillStyle = '#d8e6ff'; for (let i = 0; i < 12; i++) ctx.fillRect(round(x + cos(i / 12 * TAU) * r), round(y + sin(i / 12 * TAU) * r), 1, 1); return; }
        /* It lights a little of the dark around it. */
        for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + (calm ? 0 : t * .2), r = 9 + (i % 3) * 5 + beat * 2; ctx.fillStyle = i % 3 ? '#1c2438' : '#34486c'; ctx.fillRect(round(x + cos(a) * r), round(y + sin(a) * r), 1, 1); }
        ctx.fillStyle = '#5a78b0'; ctx.fillRect(x - 3, y - 2, 7, 5); ctx.fillRect(x - 2, y - 3, 5, 7); ctx.fillStyle = '#f4f8ff'; ctx.fillRect(x - 2, y - 2, 5, 5);
        const blink = floor(t * 1.1) % 4 === 0 && t * 1.1 % 1 < .2; ctx.fillStyle = '#0a1020'; if (!blink) { ctx.fillRect(x - 1, y - 1, 1, 2); ctx.fillRect(x + 1, y - 1, 1, 2); } else { ctx.fillRect(x - 1, y, 1, 1); ctx.fillRect(x + 1, y, 1, 1); }
        if (!dying) { const word = s.word && s.wordT < 1.9 ? s.word : ''; if (word) letters.write(ctx, word, clamp(x, 40, 140), y + (near ? -14 : 16), '#9fb8e0'); }
    }
    return {draw, speak, whirl, little, small, sorrow, COLOURS, wear(on) { worn = on ? 1 : 0; }};
});

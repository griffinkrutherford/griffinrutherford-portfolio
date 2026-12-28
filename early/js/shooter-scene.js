/*
 * A place seen from somewhere: boards, covers and walls stand in a room of three dimensions with one light, and what comes out is one
 * painted picture of 180 x 270 numbers. It is made once; a place only moves its layers. Numbers are ramp * 16 + tone (0 dark, 15 light).
 *   const s = scene(tools, {eye: [x, y, z], turn, nod, far: how strongly it magnifies, mid: [x, y] the point straight ahead});   y goes up, z goes away
 *   s.face(corner, along, up, fn)    a flat piece; fn(u, v, x, y, z) gives ramp + light (light below 1), or -1 where it is open
 *   s.ink(x0, y0, x1, y1, z, fn)     painted by hand on the glass at the distance z; fn(x, y) gives the same
 *   s.done({bend, steps, rim})       the picture, OPEN where nothing stands: edges bent a little, few tones in patches, a light line toward the light, no single pixels
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterScene = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const {floor, abs, min, max, sin, cos, sqrt} = Math, clamp = (v, lo = 0, hi = 1) => v < lo ? lo : v > hi ? hi : v;
    const OPEN = 255, SOFT = [611, 5, 3], ROUGH = [612, 16, 3]; let own = null; // the two noises every scene is drawn with: `yield* scene.ready(tools)` makes them without a stop

    return Object.assign(function scene(tools, {eye = [0, 0, 0], turn = 0, nod = 0, far = 180, mid = [90, 135], w = 180, h = 270} = {}) {
        const {noise, BAYER} = tools, SIZE = w * h, {soft, rough} = own ||= {soft: noise(...SOFT), rough: noise(...ROUGH)};
        const deep = new Float32Array(SIZE).fill(1e9), what = new Float32Array(SIZE), whose = new Uint16Array(SIZE); let owner = 0;
        const ct = cos(turn), st = sin(turn), cn = cos(nod), sn = sin(nod);
        /* From the room to the glass: x, y and how far. */
        const seen = (x, y, z) => { x -= eye[0]; y -= eye[1]; z -= eye[2]; const a = x * ct - z * st, b = x * st + z * ct, up = y * cn - b * sn, away = y * sn + b * cn; return [mid[0] + far * a / away, mid[1] - far * up / away, away]; };
        const cloud = (x, y) => soft[(y & 255) << 8 | x & 255] / 255, grain = (x, y) => rough[(y & 255) << 8 | x & 255] / 255;
        const set = (i, z, v) => { if (v >= 0 && z < deep[i]) { deep[i] = z; what[i] = v; whose[i] = owner; } };
        function face(o, a, b, fn, same) {
            if (!same) owner++;
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, near = false;
            for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const s = seen(o[0] + a[0] * p + b[0] * q, o[1] + a[1] * p + b[1] * q, o[2] + a[2] * p + b[2] * q); if (s[2] < 1) { near = true; continue; } x0 = min(x0, s[0]); x1 = max(x1, s[0]); y0 = min(y0, s[1]); y1 = max(y1, s[1]); }
            if (near) { x0 = y0 = 0; x1 = w; y1 = h; }
            const nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0], nn = nx * nx + ny * ny + nz * nz, wx = eye[0] - o[0], wy = eye[1] - o[1], wz = eye[2] - o[2], wn = wx * nx + wy * ny + wz * nz;
            const ax = (b[1] * nz - b[2] * ny) / nn, ay = (b[2] * nx - b[0] * nz) / nn, az = (b[0] * ny - b[1] * nx) / nn, bx = (ny * a[2] - nz * a[1]) / nn, by = (nz * a[0] - nx * a[2]) / nn, bz = (nx * a[1] - ny * a[0]) / nn;
            for (let y = max(0, floor(y0)); y < min(h, y1 + 1); y++) for (let x = max(0, floor(x0)); x < min(w, x1 + 1); x++) {
                const p = (x + .5 - mid[0]) / far, q = (mid[1] - y - .5) / far, c = cn - q * sn, dy = q * cn + sn, dx = p * ct + c * st, dz = c * ct - p * st, i = y * w + x;
                const t = -wn / (dx * nx + dy * ny + dz * nz); if (!(t > 1) || t >= deep[i]) continue;
                const X = wx + t * dx, Y = wy + t * dy, Z = wz + t * dz, u = X * ax + Y * ay + Z * az, v = X * bx + Y * by + Z * bz; if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
                set(i, t, fn(u, v, X + o[0], Y + o[1], Z + o[2]));
            }
        }
        const ink = (x0, y0, x1, y1, z, fn, same) => { if (!same) owner++; for (let y = max(0, floor(y0)); y < min(h, y1 + 1); y++) for (let x = max(0, floor(x0)); x < min(w, x1 + 1); x++) set(y * w + x, z, fn(x, y)); };
        /* The whole glass at once, with a stop after every few rows: `yield* s.wall(z, fn)`. */
        const wall = function* (z, fn) { owner++; for (let y = 0; y < h; y += 15) { ink(0, y, w, y + 13.9, z, fn, true); yield; } };
        /* Its three visible sides: fn(side, u, v, x, y, z), side 0 toward us, 1 left or right, 2 top or bottom. */
        const block = (x, y, z, dx, dy, dz, fn, lean = 0) => {
            const L = [lean, dy, 0]; owner++;
            face([x, y, z], [dx, 0, 0], L, (...n) => fn(0, ...n), true); face([eye[0] > x + dx / 2 ? x + dx : x, y, z], [0, 0, dz], L, (...n) => fn(1, ...n), true); const top = eye[1] > y + dy / 2; face([x + (top ? lean : 0), top ? y + dy : y, z], [dx, 0, 0], [0, 0, dz], (...n) => fn(2, ...n), true);
        };
        function* done({bend = 1.3, steps = 7, rim = .13, sun = -1, dither = .2, from = 0} = {}) {
            const M = new Uint8Array(SIZE), V = new Float32Array(SIZE), D = new Float32Array(SIZE), O = new Uint16Array(SIZE), to = new Uint8Array(SIZE);
            /* A steady hand is not a ruler: every line gives way a little. */
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const k = clamp(floor(y + (cloud(y * 3 + 90, x * 4) - .5) * 2 * bend + .5), 0, h - 1) * w + clamp(floor(x + (cloud(x * 3, y * 4 + 31) - .5) * 2 * bend + .5), 0, w - 1); M[i] = what[k]; V[i] = what[k] - M[i]; D[i] = deep[k]; O[i] = whose[k]; } yield;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                let v = V[i]; if (!x && !(y & 15)) yield; const step = D[i] * .035 + .4, mine = (j, a) => { if (O[j] !== O[i]) { if (D[j] > D[i] + step) v += a; else if (D[j] < D[i] - step) v -= abs(a) * .8; } };
                if (rim) { if (x > 0) mine(i - 1, sun < 0 ? rim : -rim); if (x < w - 1) mine(i + 1, sun < 0 ? -rim : rim); if (y > 0) mine(i - w, rim); if (y < h - 1) mine(i + w, -rim); }
                const t = clamp(v + (grain(x * 2, y * 2) - .5) * .07) * steps, f = t - floor(t), dots = (BAYER[(y & 3) << 2 | x & 3] + .5) / 16;
                to[i] = min(15, floor((floor(t) + (f > .5 + dither / 2 ? 1 : f < .5 - dither / 2 ? 0 : dots < (f - .5) / dither + .5 ? 1 : 0)) * 15 / steps + .5)) + (M[i] + from) * 16; if (D[i] > 9e8) to[i] = OPEN;
            }
            /* A pixel that has nobody of its kind beside it joins its neighbors. */
            for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, c = to[i]; if (to[i - 1] !== c && to[i + 1] !== c && to[i - w] !== c && to[i + w] !== c && to[i - 1 - w] !== c && to[i + 1 + w] !== c && to[i + 1 - w] !== c && to[i - 1 + w] !== c) to[i] = to[i - 1] === to[i + 1] || to[i - 1] === to[i - w] ? to[i - 1] : to[i + w]; }
            return to;
        }
        return {seen, face, ink, wall, block, done, cloud, grain, deep, what, clear() { deep.fill(1e9); }};
    }, {OPEN, *ready({noising}) { if (!own) own = {soft: yield* noising(...SOFT), rough: yield* noising(...ROUGH)}; }});
});

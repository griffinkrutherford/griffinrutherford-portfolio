/*
 * Land that lies far below the streets of a boss's place and runs away to a horizon, slowly: one flat picture, read line by line, wider
 * and faster toward the front. The streets themselves stay level on top of it. It is dark and soft on purpose: coins and people come first.
 * createMazeDepth(W, H, land)(c, time): time stands still with reduced motion, and so does the land. Drawn anew 20 times a second.
 */
window.createMazeDepth = function (W, H, place) {
    'use strict';
    const {size, paint, inks, fog, horizon = .16, speed = 9, turn = .16, ceiling = null} = place, {sin, cos, floor, min, max, PI} = Math, SHADES = 12, canvas = document.createElement('canvas'), c2 = canvas.getContext('2d'); canvas.width = W; canvas.height = H;
    const image = c2.createImageData(W, H), out = new Uint32Array(image.data.buffer), land = new Uint8Array(size * size), roof = new Uint8Array(size * size), mask = size - 1, bits = Math.log2(size), rgb = hex => [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)), night = rgb(fog);
    const brush = to => (x, y, w, h, ink) => { for (let j = floor(y); j < y + h; j++) for (let i = floor(x); i < x + w; i++) to[(j & mask) << bits | i & mask] = ink; };
    paint(brush(land)); (ceiling || paint)(brush(roof));
    const colors = new Uint32Array(inks.length * SHADES); inks.forEach((hex, n) => { const own = rgb(hex); for (let s = 0; s < SHADES; s++) { const k = s / (SHADES - 1), [r, g, b] = own.map((v, i) => Math.round(night[i] + (v - night[i]) * k)); colors[n * SHADES + s] = 255 << 24 | b << 16 | g << 8 | r; } });
    let drawn = -1;
    return (c, time) => {
        const tick = floor(time * 20);
        if (tick !== drawn) {
            drawn = tick; const t = tick / 20, a = turn * sin(t * .13), ca = cos(a), sa = sin(a), level = H * horizon + 5 * sin(t * .19), lean = .05 * sin(t * .11), far = t * speed, side = 26 * sin(t * .07);
            for (let y = 0, i = 0; y < H; y++) {
                /* The horizon leans a little, so each line is read in short pieces of its own height. */
                for (let part = 0; part < W; part += 10) {
                    const off = y + .5 - level - (part + 5 - W / 2) * lean, up = off < 0, d = up ? -off * 1.7 : off, z = 5200 / (d + 12), wide = z / 120, shade = min(SHADES - 1, floor(max(0, d - 1) / H * 24)), from = up ? roof : land;
                    let u = side + (part - W / 2) * wide * ca + z * sa + 4096, v = far + z * ca - (part - W / 2) * wide * sa + 65536; const du = wide * ca, dv = -wide * sa, to = min(W, part + 10);
                    for (let x = part; x < to; x++, i++, u += du, v += dv) out[i] = colors[from[(v & mask) << bits | u & mask] * SHADES + shade];
                }
            }
            c2.putImageData(image, 0, 0);
        }
        c.drawImage(canvas, 0, 0);
    };
};

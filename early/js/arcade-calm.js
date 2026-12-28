/*
 * The last net under both games: no field of the picture may flash more than three times a second (WCAG 2.3.1), whatever anybody flies or steers.
 * Every cause that is known is repaired where it is drawn. This watches the finished picture for the others: it looks at every fifth point of every fifth row, counts in the way
 * the meter of tests/shooter-flash.browser.cjs does, and says how far what flickers is to be held back: level() goes softly from 0 to 1 once a field
 * has flashed and begins to flash again within a second, and home again after it. The games decide what they hold back; the ship and the shots at it never are.
 * It only looks: no rule, no chance and no replay knows of it. While level() is 0 the picture is not touched.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeCalm = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const GAP = 5, DEEP = 8, STEP = .1, BRIGHT = .8, SHARE = .22, SPAN = .1, UP = 9, DOWN = 2.2, PACE = 1 / 24, WAKE = 3, REST = 1.5, RED = 5; // changes: a flash and a half, so that the second one is already the last
    /* Five, for the skies are dithered in squares of four by four: a step of four would always meet the same dot of the pattern, and see the whole sky flicker as it moves. */
    /* A look makes the processor wait for the graphics chip, so only about every third picture is looked at. The distance changes all the time and never repeats: no flicker can hide between looks of an even rhythm. */
    /* Holding back and letting go is a change of the picture too. Over strong red even a small one counts, so it lets go only after REST quiet seconds, over red after RED: never both ways within one second. */
    const pause = n => PACE * (.7 + .5 * (n * .618034 % 1));
    const LIGHT = [.2126, .7152, .0722].map(part => Float32Array.from({length: 256}, (_, v) => part * ((v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)));

    /* wide x high: the picture. cells: how many squares it is counted in, across and down, and how many of them make one field. */
    function create(wide, high, {across, down, fieldWide, fieldHigh, canvas}) {
        const W = Math.floor(wide / GAP), H = Math.floor(high / GAP), N = W * H, C = across * down, small = canvas(W, H), to = small.getContext('2d', {willReadFrequently: true, alpha: false});
        const cell = new Uint16Array(N), fields = [], size = new Uint16Array(C);
        for (let i = 0; i < N; i++) size[cell[i] = Math.floor((i / W | 0) * down / H) * across + Math.floor(i % W * across / W)]++;
        for (let y = 0; y + fieldHigh <= down; y++) for (let x = 0; x + fieldWide <= across; x++) { const own = []; let all = 0; for (let b = 0; b < fieldHigh; b++) for (let a = 0; a < fieldWide; a++) { own.push((y + b) * across + x + a); all += size[(y + b) * across + x + a]; } fields.push({own, need: all * SHARE}); }
        const edge = new Float32Array(N).fill(-1), way = new Int8Array(N), since = [new Float32Array(N).fill(-9), new Float32Array(N).fill(-9)], told = new Uint8Array(N), open = [new Uint8Array(N), new Uint8Array(N)], times = new Float32Array(N * DEEP).fill(-9), head = new Uint8Array(N), live = [new Uint16Array(C), new Uint16Array(C)], good = [new Uint8Array(C), new Uint8Array(C)], sums = new Uint16Array(C), reds = new Uint16Array(C);
        let last = -9, level = 0, count = 0, now = 0, looks = 0, broken = false, quiet = 0;
        const some = (counts, f) => { let s = 0; for (const c of f.own) s += counts[c]; return s >= f.need; };
        /* How often enough of some field has changed in the last second: the n-th change, back from now. Two of them, up and down, are one flash. */
        function changes() {
            for (let n = 1; n < DEEP; n++) {
                sums.fill(0); for (let i = 0, o = 0; i < N; i++, o += DEEP) if (times[o + (head[i] - n + DEEP) % DEEP] >= now - 1) sums[cell[i]]++;
                if (!fields.some(f => some(sums, f))) return n - 1;
            }
            return DEEP - 1;
        }
        return {
            wake: WAKE, // how many changes in a second wake it: whoever cares for what is watched may be bolder
            get level() { return level; }, get count() { return count; }, get size() { return [W, H]; },
            forget() { edge.fill(-1); way.fill(0); times.fill(-9); told.fill(0); open[0].fill(0); open[1].fill(0); since[0].fill(-9); since[1].fill(-9); level = count = quiet = 0; last = -9; now = 0; },
            /* After every picture. dt: seconds since the one before; left, top: where the part that is seen begins, if the picture is larger. */
            look(picture, dt, left, top) {
                if (!(dt > 0)) return; now += dt; if (now > 900) this.forget(); if (now - last < pause(looks)) return; looks++; const passed = Math.min(.1, now - last); last = now;
                to.imageSmoothingEnabled = false; if (left || top || picture.width < wide || picture.height < high) { to.fillStyle = '#000000'; to.fillRect(0, 0, W, H); } to.drawImage(picture, left, top, wide, high, 0, 0, W, H);
                const d = to.getImageData(0, 0, W, H).data, [R, G, B] = LIGHT, from = now - SPAN; reds.fill(0);
                for (let i = 0, p = 0; i < N; i++, p += 4) {
                    const r = R[d[p]], g = G[d[p + 1]], b = B[d[p + 2]], v = r + g + b, e = edge[i]; if (r > .017 && r / .2126 >= .75 * (r / .2126 + g / .7152 + b / .0722)) reds[cell[i]]++; if (e < 0) { edge[i] = v; continue; }
                    const change = v - e, w = way[i];
                    if (change >= STEP && w <= 0 && e < BRIGHT) { way[i] = 1; edge[i] = v; since[0][i] = now; since[1][i] = -9; open[0][i] = 1; }
                    else if (change <= -STEP && w >= 0 && v < BRIGHT) { way[i] = -1; edge[i] = v; since[1][i] = now; since[0][i] = -9; open[1][i] = 1; }
                    else if (w > 0 && change > 0 || w < 0 && change < 0) edge[i] = v;
                }
                /* A change counts where a good part of a field goes the same way within a tenth of a second. */
                for (let k = 0; k < 2; k++) {
                    const own = since[k], fresh = open[k], counts = live[k], ok = good[k]; counts.fill(0); ok.fill(0); let any = false;
                    for (let i = 0; i < N; i++) if (own[i] > from) counts[cell[i]]++;
                    for (const f of fields) if (some(counts, f)) { any = true; for (const c of f.own) ok[c] = 1; }
                    if (any) for (let i = 0; i < N; i++) if (fresh[i] && own[i] > from && ok[cell[i]] && told[i] !== k + 1) { fresh[i] = 0; told[i] = k + 1; times[i * DEEP + head[i]] = own[i]; head[i] = (head[i] + 1) % DEEP; }
                }
                const turns = changes(); count = turns >> 1; quiet = turns >= this.wake ? 0 : quiet + passed;
                if (!quiet) level = Math.min(1, level + passed * UP); else if (level && quiet > (fields.some(f => some(reds, f)) ? RED : REST)) level = Math.max(0, level - passed * DOWN);
            },
            /* Whatever goes wrong here, the game is drawn on: then nothing is held back any more. */
            watch(picture, dt, left = 0, top = 0) {
                if (broken) return;
                try { this.look(picture, dt, left, top); if (!Number.isFinite(level)) throw new Error('no level'); } catch { broken = true; level = count = 0; }
            }
        };
    }
    return {create};
});

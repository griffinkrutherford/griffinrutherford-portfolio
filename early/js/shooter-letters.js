/*
 * Small capitals for things that are said inside the picture: 5 x 5 pixels, drawn for this site.
 * write(ctx, text, x, y, colour, {size, outline, dx(i), dy(i), skip(i), ink(i)}) puts the text's middle at x. Letters are cut once per colour.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterLetters = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const SHAPES = {
        A: '.###.|#...#|#####|#...#|#...#', B: '####.|#...#|####.|#...#|####.', C: '.####|#....|#....|#....|.####', D: '####.|#...#|#...#|#...#|####.', E: '#####|#....|###..|#....|#####',
        F: '#####|#....|###..|#....|#....', G: '.####|#....|#..##|#...#|.####', H: '#...#|#...#|#####|#...#|#...#', I: '.###.|..#..|..#..|..#..|.###.', J: '..###|...#.|...#.|#..#.|.##..',
        K: '#..#.|#.#..|##...|#.#..|#..#.', L: '#....|#....|#....|#....|#####', M: '#...#|##.##|#.#.#|#...#|#...#', N: '#...#|##..#|#.#.#|#..##|#...#', O: '.###.|#...#|#...#|#...#|.###.',
        P: '####.|#...#|####.|#....|#....', Q: '.###.|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|####.|#..#.|#...#', S: '.####|#....|.###.|....#|####.', T: '#####|..#..|..#..|..#..|..#..',
        U: '#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|.#.#.|..#..', W: '#...#|#...#|#.#.#|##.##|#...#', X: '#...#|.#.#.|..#..|.#.#.|#...#', Y: '#...#|.#.#.|..#..|..#..|..#..', Z: '#####|...#.|..#..|.#...|#####',
        0: '.###.|#..##|#.#.#|##..#|.###.', 1: '..#..|.##..|..#..|..#..|.###.', 2: '####.|....#|.###.|#....|#####', 3: '####.|....#|.###.|....#|####.', 4: '#..#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|####.',
        6: '.###.|#....|####.|#...#|.###.', 7: '#####|....#|...#.|..#..|..#..', 8: '.###.|#...#|.###.|#...#|.###.', 9: '.###.|#...#|.####|....#|.###.',
        '.': '.....|.....|.....|.....|..#..', ',': '.....|.....|.....|..#..|.#...', '?': '###..|...#.|..#..|.....|..#..', '!': '..#..|..#..|..#..|.....|..#..', "'": '..#..|..#..|.....|.....|.....', '-': '.....|.....|.###.|.....|.....', '(': '..#..|.#...|.#...|.#...|..#..', ')': '..#..|...#.|...#.|...#.|..#..', ':': '.....|..#..|.....|..#..|.....'
    };
    const BITS = Object.fromEntries(Object.entries(SHAPES).map(([key, rows]) => [key, Uint8Array.from(rows.replace(/\|/g, ''), c => c === '#' ? 1 : 0)]));
    const cut = new Map();
    let newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    /* One letter with a dark edge all round, so it reads on any sky. */
    function letter(key, colour, size = 1, edge = '#07040f') {
        const name = key + colour + size + edge; let made = cut.get(name);
        if (made) return made;
        const bits = BITS[key]; made = newCanvas(5 * size + 2, 5 * size + 2);
        const ctx = made.getContext('2d');
        if (edge) { ctx.fillStyle = edge; for (let i = 0; i < 25; i++) if (bits[i]) ctx.fillRect(i % 5 * size, Math.floor(i / 5) * size, size + 2, size + 2); }
        ctx.fillStyle = colour; for (let i = 0; i < 25; i++) if (bits[i]) ctx.fillRect(i % 5 * size + 1, Math.floor(i / 5) * size + 1, size, size);
        cut.set(name, made);
        return made;
    }
    const NONE = {};
    const wide = (text, size = 1) => text.length * 6 * size - size;
    function write(ctx, text, x, y, colour, {size = 1, dx, dy, skip, edge, ink} = NONE) {
        const left = Math.round(x - wide(text, size) / 2);
        if (typeof window === 'object') window.__uiSeen?.text(ctx, text, left, Math.round(y - 2.5 * size), wide(text, size), 5 * size); // a layout test is told where words are
        for (let i = 0; i < text.length; i++) {
            if (!BITS[text[i]] || skip && skip(i)) continue;
            ctx.drawImage(letter(text[i], ink ? ink(i) || colour : colour, size, edge), left + i * 6 * size - 1 + Math.round(dx ? dx(i) : 0), Math.round(y - 2.5 * size) - 1 + Math.round(dy ? dy(i) : 0));
        }
    }
    return {BITS, letter, write, wide, prepare(makeCanvas) { newCanvas = makeCanvas; }};
});

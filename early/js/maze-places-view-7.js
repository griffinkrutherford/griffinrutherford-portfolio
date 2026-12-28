/* One more place of js/maze-places.js: the memory map, where the Bookkeeper keeps the street's book. Its halves and he himself are drawn in js/maze-m6-view.js. */
(window.MazePlaceViews = window.MazePlaceViews || []).push(function (kit, skin, tools) {
    'use strict';
    const {ease, part, word, coins, rooms, since, family, INK, TILE} = tools, {still, sprite} = kit, {PLACES, mood} = window.MazePlaces, {hash} = kit.street, {LOOKS} = skin.dream;
    const brush = c => (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(x, y, w, h); }, canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    /* What lies open on the larger cells: sheets with pictures of this street, a grid over them, and one picture that slipped a row. */
    const SMALL = [
        ['..w..w..', '.w..w...', 'kkkkkkk.', 'kTTTTTkk', 'kTwTTTkT', 'kTwTTTkk', '.kTTTk..', 'kkkkkkk.'], ['..kkkk..', '.kyyyyk.', 'kyyooyyk', 'kyoyyoyk', 'kyoyyoyk', 'kyyooyyk', '.kyyyyk.', '..kkkk..'],
        ['kkkkkkkk', 'krrkrrrk', 'krrkrrrk', 'kkkkkkkk', 'krrrkrrk', 'krrrkrrk', 'kkkkkkkk', '........'], ['...kk...', '..kwwk..', '.kwwwwk.', 'kpppppPk', 'kpLkpLPk', 'kpppkpPk', 'kpppkpPk', 'kkkkkkkk'], ['.kk..kk.', 'krrkkrrk', 'krwrrrrk', 'krrrrrrk', '.krrrrk.', '..krrk..', '...kk...', '........']
    ].map(rows => sprite(rows, {k: INK, T: '#38c0c8', w: '#fff6e0', y: '#ffd23f', o: '#c07c14', r: '#ff5f6a', p: '#8a62e0', P: '#5636a0', L: '#ffe49a'}));
    function memoryMap(stage, maze, colours) {
        const lair = PLACES.bookkeeper, inner = LOOKS.overflow(stage, maze, colours), W = maze.W * TILE, H = maze.H * TILE, ended = since(), props = canvasOf(W, H), p = props.getContext('2d'), mx = maze.door % maze.W * TILE + 5, my = (maze.door / maze.W | 0) * TILE;
        rooms(maze, 3, 2).forEach(([x, y], n) => {
            if (n % 4 === 3) return; const put = brush(p); put(x + 2, y - 1, 26, 15, INK); put(x + 3, y, 24, 13, '#141034'); put(x + 3, y, 24, 1, '#5a4c9c'); for (const k of [11, 19]) put(x + k, y + 1, 1, 12, '#3c3478'); p.globalAlpha = .55; // printed, not lit: he walks over them
            for (let k = 0; k < 3; k++) { const one = SMALL[(n * 2 + k) % SMALL.length], low = (n + k) % 4 === 2 ? 4 : 0; p.drawImage(one, 0, 0, 8, 8 - low, x + 3 + k * 8, y + 3 + low, 8, 8 - low); if (low) p.drawImage(one, 0, 8 - low, 8, low, x + 3 + k * 8, y + 3, 8, low); }
            p.globalAlpha = 1;
        });
        return {
            ownWalls: true, town: true, hear: inner.hear, ghost: (c, place, g, game, ...more) => mood(game) === 3 || inner.ghost(c, place, g, game, ...more),
            back(c, game, time) { inner.props = props; inner.back(c, game, time); },
            over(c, game, time) {
                const put = brush(c), now = mood(game), gone = ended(game, time); if (now < 3) inner.over(c, game, time);
                if (now < 3) { // the cursor: what it reads is lit; at the first address the count runs over
                    const x = Math.round((lair.cursor(game) + .5) * TILE), wide = Math.round(lair.reach * TILE), a = Math.max(0, x - wide), b = Math.min(W, x + wide); if (b <= a) return;
                    c.fillStyle = 'rgba(255, 210, 63, .13)'; c.fillRect(a, 0, b - a, H); const ink = game.bank.warned ? '#ff8a90' : '#ffd23f';
                    if (x - wide >= 0) for (let y = 0; y < H; y += 6) put(x - wide, y, 1, 4, ink); if (x + wide < W) for (let y = 0; y < H; y += 6) put(x + wide - 1, y, 1, 4, ink); put(a, 0, b - a, 2, ink); put(a, H - 2, b - a, 2, ink); return;
                }
                if (still.matches || gone > .2) { put(mx - 26, my + 13, 53, 14, INK); put(mx - 25, my + 14, 51, 12, '#fff6d8'); put(mx - 25, my + 25, 51, 1, '#b8a890'); word(put, 'PAID IN FULL', mx - 23, my + 18, '#b8325c'); }
            },
            dots(c, game, time) { coins(c, game, time, () => false); },
            front(c, game, ...more) { if (mood(game) < 3) inner.front(c, game, ...more); },
            /* The way in: the book is opened. Two pages of figures close over the street and part again over his. */
            enter(c, old, now, p) {
                const shut = p < .42 ? ease(p / .42) : 1 - ease(part(p, .54, 1)), w = Math.round(shut * W / 2), put = brush(c); c.drawImage(p < .48 ? old : now, 0, 0); if (w < 2) return;
                for (const side of [0, 1]) { const x = side ? W - w : 0; put(x, 0, w, H, '#f0dfb8'); for (let y = 9; y < H; y += 10) put(x, y, w, 1, '#c8d0c0'); for (let y = 2; y < H; y += 10) for (let k = 0; k < W / 2 - 14; k += 6) { const at = side ? W - 10 - k : 6 + k; if (at > x && at + 4 < x + w && hash(k, y + side) > .35) put(at, y + 1, 4, 5, k % 30 === 24 ? '#c84c5c' : '#7c6c80'); } put(side ? x : x + w - 3, 0, 3, H, '#b89c78'); put(side ? x - 1 : x + w, 0, 1, H, INK); }
            }
        };
    }
    family('bookkeeper', {
        numeral: ['wwwwwwwl', 'wllllllb', 'wldddllb', 'wldldllb', 'wldddllb', 'wllldllb', 'wldddllb', 'lbbbbbbb'],
        stub: ['w.ww.ww.', 'wwwwwwww', 'wddddwwb', 'wwwwwwwb', 'wdddwdwb', 'wwwwwwwb', 'wllllllb', 'b.bb.bb.'],
        paperclip: ['..wwww..', '.w....l.', '.w.ww.l.', '.w.w.ll.', '.w.w.ll.', '.l.l.lb.', '...l..b.', '...bbb..'],
        margin: ['..........', '..........', 'wwwwwwwwww', 'wdldldldlb', 'wlldlllllb', 'lbbbbbbbbb', '..........', '..........']
    });
    Object.assign(LOOKS, {'place-bookkeeper': memoryMap});
});

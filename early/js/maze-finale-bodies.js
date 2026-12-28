/*
 * The three bodies the last boss wears before it stops pretending, and the street they stand in: a front door on two boots,
 * the same door wrongly put together, and what is left of it. Used by maze-finale-view.js. Drawn for this game.
 */
window.createMazeFinaleBodies = function (kit, dream) {
    'use strict';
    const TILE = kit.pixels.TILE, {canvasOf, fieldOf, paintWall, hash} = dream, still = kit.still;
    const K = '#2b0f1e', C = {wood: '#8c3a4e', light: '#bd5a5f', deep: '#612438', panel: '#743046', frame: '#4b3a63', edge: '#7d68a0', brass: '#f2b63c', shine: '#fff0a8', old: '#a5681f', glow: '#ffd98a', warm: '#ff9c5a', boot: '#8a5238', sock: '#f8e8cc'};
    const paint = (w, h, draw) => { const c = canvasOf(w, h), x = c.getContext('2d'); draw((a, b, i, j, colour) => { x.fillStyle = colour; x.fillRect(a, b, i, j); }, x); return c; };
    const box = (put, x, y, w, h, colour) => { put(x, y, w, h, K); put(x + 1, y + 1, w - 2, h - 2, colour); };
    const boot = (put, x, y, up) => { put(x, y, 3, 2, C.sock); put(x - 1, y + (up ? -2 : 2), 5, 2, C.boot); put(x - 1, y + (up ? -3 : 4), 5, 1, K); };
    const pane = (put, x, y, open = true) => { box(put, x, y, 6, 6, open ? C.glow : C.deep); if (open) { put(x + 1, y + 1, 2, 1, '#fffbe2'); put(x + 2, y + 2, 2, 3, K); } else put(x + 1, y + 3, 4, 1, K); };
    const handle = (put, x, y) => { box(put, x, y, 4, 5, C.brass); put(x + 1, y + 1, 1, 1, C.shine); put(x + 2, y + 3, 1, 1, C.old); };
    const lamp = (put, x, y) => { put(x + 2, y, 4, 1, K); box(put, x, y + 1, 8, 5, C.glow); put(x + 1, y + 2, 2, 1, '#fffbe2'); put(x + 1, y + 6, 6, 1, K); };
    const slot = (put, x, y, w, angry) => { box(put, x, y, w, 4, C.brass); put(x + 1, y + 2, w - 2, 1, K); if (angry) for (let i = 1; i < w - 1; i += 2) put(x + i, y + 2, 1, 1, '#fffaf0'); };
    const slab = (put, x, y, w, h) => {
        box(put, x, y, w, h, C.frame); put(x + 1, y + 1, w - 2, 1, C.edge); put(x + 1, y + 1, 1, h - 2, C.edge);
        box(put, x + 2, y + 2, w - 4, h - 2, C.wood); put(x + 3, y + 3, w - 6, 1, C.light); put(x + 3, y + 3, 1, h - 5, C.light); put(x + w - 4, y + 4, 1, h - 6, C.deep);
    };
    /* A proper door: two lit panes to look with, a letter slot to speak with. n is the step it is taking, open how far it is ajar. */
    const door = (n, open) => paint(24, 34, put => {
        lamp(put, 8, 0); slab(put, 2, 6, 20, 24);
        if (open) { put(5, 9, 14, 20, '#170a20'); put(5, 9, 4, 20, C.wood); put(5, 9, 1, 20, C.light); put(9, 9, 1, 20, K); for (let i = 0; i < 5; i++) { put(11, 11 + i * 4, 3, 2, '#fffaf0'); put(16, 12 + i * 4, 2, 2, '#fffaf0'); } } // something behind it, with teeth
        else { pane(put, 5, 10); pane(put, 13, 10); slot(put, 6, 19, 11, true); handle(put, 16, 23); put(6, 25, 8, 3, C.panel); }
        boot(put, 6, 30 - (n ? 1 : 0)); boot(put, 15, 30 - (n ? 0 : 1));
    });
    /* Put together again by somebody who had only heard of doors. */
    const wrong = n => paint(28, 34, (put, x) => {
        boot(put, 7, 3, true); boot(put, 17, 4 + n, true); slab(put, 4, 5, 20, 22);
        pane(put, 5, 19); pane(put, 15, 8); box(put, 9, 9, 4, 11, C.brass); put(11, 10, 1, 9, K); for (let i = 0; i < 4; i++) put(11, 11 + i * 2, 1, 1, '#fffaf0'); // the slot stands upright
        handle(put, 1, 12); handle(put, 22, 21); lamp(put, 11, 26); boot(put, 1, 27 - n); put(20, 15, 3, 1, K);
    });
    const slabLeft = n => paint(22, 26, put => { for (let y = 0; y < 22; y++) { const by = Math.round(y / 7) + (y > 12 ? 2 : 0); if (y % 6 !== 5) { put(2 + by, y, 13 - (y % 5 === 1 ? 3 : 0), 1, K); put(3 + by, y, 11 - (y % 5 === 1 ? 3 : 0), 1, y % 7 ? C.wood : C.light); } } pane(put, 8, 6); boot(put, 11, 22 - n); });
    const lampLeft = n => paint(16, 18, put => { lamp(put, 4, 2); put(6, 5, 1, 2, K); put(9, 5, 1, 2, K); put(7, 9, 2, 4, K); boot(put, 7, 12 + n); });
    const handleLeft = n => paint(16, 20, put => { box(put, 4, 0, 8, 13, C.brass); put(5, 1, 6, 1, C.shine); put(5, 11, 6, 1, C.old); put(7, 7, 2, 3, K); box(put, 6, 3, 9, 3, C.brass); put(6, 6, 1, 1, K); put(9, 8, 1, 1, K); boot(put, 4, 13 + n); boot(put, 9, 14 - n); });

    /* Gold foil round anybody: the outline stays, the inside becomes creases. torn: it has started to come off. */
    const FOIL = ['#fffbe2', '#ffdf73', '#e0a02c', '#9c5a18'], FOLDS = [[2, 1, 1], [8, 0, 0], [14, 3, 2], [5, 5, 2], [11, 6, 1], [1, 8, 0], [18, 9, 1], [7, 10, 1], [14, 12, 3], [3, 14, 2], [10, 15, 0], [20, 17, 2], [6, 19, 3], [13, 20, 2], [1, 22, 1], [17, 24, 0], [8, 26, 2], [14, 29, 1], [4, 30, 3]];
    function foil(picture, torn) {
        const w = picture.width, h = picture.height, out = canvasOf(w, h), c = out.getContext('2d'); c.drawImage(picture, 0, 0);
        const image = c.getImageData(0, 0, w, h), source = image.data.slice(), solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && source[(y * w + x) * 4 + 3] > 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            if (!solid(x, y) || (torn && (y > h - 9 - x * 7 % 4 || y < 5 + x * 5 % 3))) continue;
            const edge = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
            let near = 99, next = 99, shade = 0;
            for (const [fx, fy, s] of FOLDS) { const d = Math.abs(x - fx) + Math.abs(y - fy) * 1.2 + Math.abs(x - fx + y - fy) * 0.4; if (d < near) { next = near; near = d; shade = s; } else if (d < next) next = d; }
            const colour = edge ? '#3a1d10' : FOIL[next - near < 0.8 ? shade ? 0 : 2 : shade];
            for (let i = 0; i < 3; i++) image.data[(y * w + x) * 4 + i] = parseInt(colour.slice(1 + i * 2, 3 + i * 2), 16);
        }
        c.putImageData(image, 0, 0);
        return out;
    }
    const dressed = frames => ({plain: frames, foil: frames.map(f => foil(f, false)), torn: frames.map(f => foil(f, true))});
    const bodies = [dressed([door(0), door(1)]), dressed([wrong(0), wrong(1)]), dressed([slabLeft(0), slabLeft(1)])], ajar = door(0, true), parts = {lamp: dressed([lampLeft(0), lampLeft(1)]), handle: dressed([handleLeft(0), handleLeft(1)])};
    const star = paint(3, 3, put => { put(1, 0, 1, 3, C.shine); put(0, 1, 3, 1, C.shine); });

    /* Returns true when it has drawn the boss. */
    function draw(place, g, game, at, time) {
        const f = game.finale;
        if (f.phase > 0) return true;
        const set = parts[g.kind.key] || bodies[f.form - 1], moving = !still.matches, walk = moving && g.hold <= 0 && g.daze <= 0 ? Math.floor(time * 7) & 1 : 0;
        const late = g.scared && game.fright < 1.6, tall = set.plain[0].height, dy = Math.round((26 - tall) / 2) - 8 + (tall < 24 ? 5 : 0);
        const picture = g.scared ? (late ? set.torn : set.foil)[walk] : f.form === 1 && g.hold > 0 && g.daze <= 0 ? ajar : set.plain[walk];
        const shake = moving && g.run && g.hold > 0 ? Math.round(Math.sin(time * 26)) : 0;
        if (g.flee > 0 && moving && Math.floor(time * 6) & 1) return true; // it is hardly there while it gets away
        place(picture, at, shake, dy);
        if (g.daze > 0) for (let k = 0; k < 3; k++) { const a = (moving ? time * 5 : 0) + k * 2.1; place(star, at, Math.round(Math.cos(a) * 11), dy - tall / 2 + Math.round(Math.sin(a) * 2)); }
        return true;
    }

    /* ---------- The street ---------- */

    const TONES = {light: [214, 128, 104], body: [150, 74, 78], dark: [58, 26, 50], line: [112, 50, 64], glow: [255, 217, 138]};
    function street(maze) {
        const {W, H, field} = fieldOf(maze), out = canvasOf(W, H), c = out.getContext('2d');
        c.fillStyle = '#35253f'; c.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 5) for (let x = (y / 5 & 1) * 6 - 6; x < W; x += 12) { c.fillStyle = hash(x, y) > 0.7 ? '#46324f' : '#3e2b48'; c.fillRect(x, y, 11, 4); }
        const brick = (x, y) => y % 4 === 3 || (x + (y >> 2 & 1) * 4) % 8 === 7 ? 'line' : x % 27 > 11 && x % 27 < 15 && field[y * W + x] < -4 ? 'glow' : 'body';
        c.drawImage(paintWall(0, 2, W, H, (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : -field[y * W + x], {light: [30, 14, 34], body: [30, 14, 34], dark: [30, 14, 34], line: [30, 14, 34], glow: [30, 14, 34]}, brick), 0, 2);
        c.drawImage(paintWall(0, 0, W, H, (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : -field[y * W + x], TONES, brick), 0, 0);
        const dx = (maze.door % maze.W) * TILE, dy = ((maze.door / maze.W) | 0) * TILE; c.fillStyle = C.old; c.fillRect(dx - 1, dy + 3, TILE + 2, 4); c.fillStyle = C.brass; c.fillRect(dx, dy + 4, TILE, 1);
        return out;
    }
    /* The same street, remembered: pieces of it have slipped, or lie the wrong way up. keep: how much of it is still there. */
    function slipped(source, keep) {
        const {width: W, height: H} = source, out = canvasOf(W, H), c = out.getContext('2d');
        if (keep === 1) c.drawImage(source, 0, 0);
        for (let y = 0, n = 0; y < H; y += 20) for (let x = 0; x < W; x += 30, n++) {
            const r = hash(n, 3), by = Math.round((hash(n, 5) - 0.5) * 6);
            if (keep < 1) { if (r < keep) c.drawImage(source, x, y, 30, 20, x + by, y - by, 30, 20); continue; }
            if (r < 0.3) c.drawImage(source, x, y, 30, 20, x + by, y, 30, 20);
        }
        c.globalCompositeOperation = 'source-atop'; c.fillStyle = keep === 1 ? 'rgba(74, 30, 92, .34)' : 'rgba(60, 14, 40, .5)'; c.fillRect(0, 0, W, H);
        return out;
    }

    /* The same coins and tokens as in every other street. */
    function coins(c, game, time) {
        const {maze} = game, {figures} = kit, calm = still.matches;
        for (let t = 0; t < maze.N; t++) {
            const kind = game.pellets[t]; if (!kind) continue;
            const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE;
            if (kind === 1) figures.lay(c, t, x, y); else c.drawImage(figures.token[calm ? 0 : figures.glint(time, t)], x, y - 1);
        }
    }
    return {draw, street, slipped, coins, foil, face: bodies[0].plain[0]};
};

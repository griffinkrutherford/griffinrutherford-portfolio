/*
 * Pictures for js/maze-finale-attacks.js, all made once: fingers that feel along a corridor, arms, a palm, teeth in the wall, bars, ink, an eye that drops,
 * and the initials it writes. They use the signs of maze-attacks-view.js: brackets first, then something with a dark outline.
 */
window.addMazeFinaleAttacks = function (kit, skin) {
    'use strict';
    const TILE = kit.pixels.TILE, INK = '#1a0610', view = skin.attacks;
    const frames = draw => [0, 1].map(n => {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = TILE;
        draw((a, b, w, h, colour) => { x.fillStyle = colour; x.fillRect(a, b, w, h); }, n); return c;
    });
    const SKIN = '#e8a08a', LIGHT = '#ffd9c2', DEEP = '#a5483f', NAIL = '#fff3e4', BONE = '#fff3dc', DARK = '#c9a992';
    /* Four fingers walking: two up, two down. */
    view.addLook('grope', frames((put, n) => { for (let i = 0; i < 4; i++) { const y = (i + n) % 2 ? 0 : 2, x = i * 2 + (i > 1 ? 2 : 0); put(x, y, 2, 10 - y, INK); put(x, y + 1, 1, 8 - y, SKIN); put(x, y + 1, 1, 2, NAIL); put(x + 1, y + 4, 1, 5 - y, DEEP); } put(0, 8, 10, 2, INK); put(1, 8, 8, 1, SKIN); }));
    view.addLook('arm', frames((put, n) => { put(0, 1, 10, 8, INK); put(0, 2, 10, 6, SKIN); put(0, 2, 10, 1, LIGHT); put(0, 7, 10, 1, DEEP); put(2 + n * 4, 4, 3, 1, DEEP); put(7 - n * 5, 5, 2, 1, DEEP); }));
    view.addLook('palm', frames((put, n) => { // three fingers and a thumb, pressed flat
        put(1, 0, 9, 10, INK); put(0, 4, 2, 5, INK); for (const x of [2, 5, 8]) { put(x, n, 2, 6, SKIN); put(x, n, 1, 5, LIGHT); put(x, n, 2, 1, NAIL); }
        put(2, 5, 8, 4, SKIN); put(0, 5 + n, 2, 2, SKIN); put(3, 6, 5, 1, DEEP); put(2, 8, 7, 1, DEEP);
    }));
    view.addLook('teeth', frames((put, n) => { // two gums that close
        put(0, 0, 10, 10, INK); for (const x of [0, 4, 7]) { put(x, 1 + n, 3, 2, BONE); put(x + 1, 3 + n, 1, 1, BONE); put(x + 2, 1 + n, 1, 2, DARK); put(x, 7 - n, 3, 2, BONE); put(x + 1, 6 - n, 1, 1, BONE); put(x + 2, 7 - n, 1, 2, DARK); }
        put(0, 0, 10, 1 + n, '#c2474a'); put(0, 9 - n, 10, 1 + n, '#c2474a');
    }));
    view.addLook('bars', frames(put => { for (const x of [0, 4, 8]) { put(x, 0, 2, 10, INK); put(x, 0, 1, 10, '#e4b1a2'); } put(0, 2, 10, 2, INK); put(0, 2, 10, 1, '#c97b70'); put(0, 7, 10, 2, INK); put(0, 7, 10, 1, '#c97b70'); }));
    view.addLook('ink', frames((put, n) => { put(0, 2, 10, 6, '#f6efe4'); put(0, 3, 10, 4, INK); put(1 + n * 3, 1, 3, 1, '#f6efe4'); put(5 - n * 3, 8, 3, 1, '#f6efe4'); put(2 + n, 4, 4, 1, '#51304a'); }));
    view.addThing('eye', ['..kkkkk..', '.kWWWWWk.', 'kWWWWWWWk', 'kWWEEEWWk', 'kWWEkEWWk', 'kWWEEEWWk', 'kwWWWWWwk', '.kwwwwwk.', '..kkkkk..']);
    const LETTERS = {Y: ['WWk...WWk', 'WWk...WWk', '.WWk.WWk.', '..WWWWk..', '...WWk...', '...WWk...', '...WWk...', '...WWk...', '...kkk...'], O: ['.WWWWWk..', 'WWkkkWWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', '.WWWWWk..', '..kkkk...'], U: ['WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', 'WWk..WWk.', '.WWWWWk..', '..kkkk...']};
    for (const [letter, rows] of Object.entries(LETTERS)) {
        view.addThing(letter, rows);
        const flat = kit.sprite(rows, view.colours);
        view.addLook(letter, frames((put, n) => { put(0, 0, 10, 10, '#7a2430'); put(0, 0, 10, 1, '#ffd9cc'); put(0, 9, 10, 1, '#ffd9cc'); put(0, 0, 1, 10, '#ffd9cc'); put(9, 0, 1, 10, '#ffd9cc'); }).map(c => { c.getContext('2d').drawImage(flat, 1, 1); return c; }));
    }
    /* The wall you lean on: gums above and below, drawn over the runner, and they come closer as the time runs out. */
    view.jaws = (c, game, x, y) => {
        for (const h of game.hazards) {
            if (!h.on || h.look !== 'teeth' || Math.abs((h.tiles[0] % game.maze.W + 0.5) * TILE - x) > 12 || Math.abs((((h.tiles[0] / game.maze.W) | 0) + 0.5) * TILE - y) > 12) continue;
            const wide = 18, left = Math.round(x) - 9, gap = Math.round(5 + 9 * Math.max(0, 1 - h.age / h.tell)), top = Math.round(y) - gap, foot = Math.round(y) + gap;
            c.fillStyle = INK; c.fillRect(left - 1, top - 5, wide + 2, 5); c.fillRect(left - 1, foot, wide + 2, 5);
            c.fillStyle = '#c2474a'; c.fillRect(left, top - 4, wide, 2); c.fillRect(left, foot + 2, wide, 2);
            for (let k = 0; k < 6; k++) { const a = left + k * 3; c.fillStyle = INK; c.fillRect(a, top - 2, 3, 4); c.fillRect(a, foot - 2, 3, 4); c.fillStyle = BONE; c.fillRect(a, top - 2, 2, 2); c.fillRect(a, top, 1, 1); c.fillRect(a, foot, 2, 2); c.fillRect(a, foot - 1, 1, 1); }
        }
    };
    view.addLook('eye', view.spikes('#8d3a40', '#ffe9dc', '#ffffff'));
};

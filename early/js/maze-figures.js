/*
 * Turns the drawings of maze-cast.js into pictures the games can place. Everybody is padded below, so that the middle of a
 * picture on the middle of a tile puts the feet on the tile's lower edge. Directions are those of the core: up, left, down, right.
 */
window.createMazeFigures = function (kit) {
    'use strict';
    const cast = window.MazeCast, {sprite} = kit, TILE = 10, VIEWS = ['back', 'side', 'front', 'side'], LEFT = 1;
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const mirrored = source => { const c = canvasOf(source.width, source.height), x = c.getContext('2d'); x.translate(source.width, 0); x.scale(-1, 1); x.drawImage(source, 0, 0); return c; };
    const standing = (rows, colours) => { const picture = sprite(rows, colours), c = canvasOf(picture.width, Math.max(picture.height, picture.height * 2 - TILE)); c.getContext('2d').drawImage(picture, 0, 0); return c; };
    const around = make => VIEWS.map((view, dir) => { const frames = make(view); return dir === LEFT ? frames.map(mirrored) : frames; });

    const looks = new Map();
    /* art has side, front and back, two steps each; everything else is made when it is first needed. */
    function add(look, {name, art, colours, tone}) {
        const foils = [], walk = around(view => (art[view] || art.side).map(rows => standing(rows, colours)));
        looks.set(look, {
            name, walk, art, colours, tone, face: walk[2][0],
            foil: torn => foils[torn] || (foils[torn] = around(view => (art[view] || art.side).map(rows => { const w = cast.wrap(rows, colours, torn); return standing(w.rows, w.colours); })))
        });
    }
    const TONES = [{L: '#ffc24a', B: '#8b97b5'}, {L: '#e0c2ff', B: '#ab6df2'}, {L: '#d2fff2', B: '#69d9be'}, {L: '#fffbe0', B: '#dba765'}];
    cast.NEIGHBOURS.forEach((one, look) => add(look, {...one, tone: TONES[look]}));

    /* How much of the foil has come off: it starts to tear two seconds before the end. */
    const torn = left => left > 2 ? 0 : left > 1 ? 3 : 7;
    const purse = rows => standing(rows, cast.LEATHER);
    const clasp = {
        walk: around(view => cast.CLASP[view].map(purse)), idle: cast.CLASP.idle.map(purse), scared: cast.CLASP.scared.map(purse), win: cast.CLASP.win.map(purse), lose: cast.CLASP.lose.map(purse)
    };
    const treats = Object.fromEntries(Object.entries(cast.TREATS).map(([name, rows]) => [name, sprite(rows, cast.FOUND)]));
    const change = cast.CHANGE.map(rows => sprite(rows, cast.METAL));
    const life = canvasOf(12, 12); life.getContext('2d').drawImage(sprite(cast.LIFE, cast.LEATHER), 0, 2);
    return {
        add, looks, of: look => looks.get(look) || looks.get(look - 17), /* 17 to 20 are the first four again, as the last world remembers them */ torn, standing, mirrored, canvasOf, clasp, treats, life,
        coins: cast.COINS.map(rows => sprite(rows, cast.METAL)), token: cast.TOKEN.map(rows => sprite(rows, cast.METAL)), leaf: cast.EMPTY_FOIL.map(rows => sprite(rows, cast.FOIL)),
        /* The coin of tile t, whose corner is at x, y: no two in a row lie alike. */
        lay(c, t, x, y) { const n = (t * 40503 ^ t * 7 >> 2) >>> 3, coin = change[n % 7]; c.drawImage(coin, x + 5 - (coin.width >> 1) + (n >> 4) % 3 - 1, y + 5 - (coin.height >> 1) + (n >> 7) % 3 - 1); },
        /* A glint crosses a token every few seconds, each at its own time. */
        glint: (time, t) => { const k = Math.floor((time + t * 0.37) % 3.4 * 14); return k < 3 ? k + 1 : 0; },
        pose(look, dir, time, i = 0) { return this.of(look).walk[dir][Math.floor(time * 7 + i * 0.5) % 2]; }
    };
};

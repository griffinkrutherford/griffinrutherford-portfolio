/*
 * Small pictures both arcade games use, drawn by hand for this site: one character is one pixel. The people of the maze are in maze-cast.js.
 * js/pacman.js puts it on a grid of 10 x 10 pixels per tile. No artwork is copied from any arcade game.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.PacmanArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const TILE = 10;

    const FRUIT = {
        star: ['.....WH.....', '.....HH.....', '....HHHY....', '....HYYY....', 'HHHHYYYYYYYO', '.HHYYYYYYYO.', '..HYYYYYYO..', '..HYYYYYYO..', '..YYYOOYYO..', '.YYYO..OYYO.', '.YO......OO.', '............']
    };

    /* Fixed colours. */
    const PALETTE = {
        H: '#fff3a6', Y: '#ffd93d', O: '#e8961e', K: '#1b0f2e', W: '#ffffff', P: '#8a78ff', Q: '#5a45c8', G: '#58c46c', J: '#d9f5c0',
        A: '#ff9f3d', S: '#d06a18', N: '#9a6a3c', E: '#cfe666', I: '#93b13a', R: '#ff6b7d', C: '#7be9ff', T: '#36aee0', U: '#1f74b8'
    };

    /* Digits for the points that rise from a catch. */
    const DIGITS = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|.#.|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'].map(rows => rows.split('|'));

    const ARROW = ['...##...', '..####..', '.######.', '########', '..####..', '..####..', '..####..', '........'];

    return {TILE, FRUIT, PALETTE, DIGITS, ARROW};
});

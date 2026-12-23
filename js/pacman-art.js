/*
 * Pixel art for the homepage maze, drawn by hand for this site: one character is one pixel.
 * js/pacman.js puts it on a grid of 10 x 10 pixels per tile. No artwork is copied from any arcade game.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.PacmanArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const TILE = 10;

    /* The runner, facing right: mouth closed, half open, open. */
    const PAC = [[
        '....HHYY....',
        '..HHHYYYYY..',
        '.HHYYYYYYYY.',
        '.HYYYYKKYYY.',
        'HYYYYYKKYYYY',
        'YYYYYYYYYYYY',
        'YYYYYYYOOOOO',
        'YYYYYYYYYYYO',
        '.YYYYYYYYYO.',
        '.YYYYYYYYOO.',
        '..YYYYYOOO..',
        '....OOOO....'
    ], [
        '....HHYY....',
        '..HHHYYYYY..',
        '.HHYYYKKYYY.',
        '.HYYYYKKYYY.',
        'HYYYYYYYYY..',
        'YYYYYYYO....',
        'YYYYYYYO....',
        'YYYYYYYYYO..',
        '.YYYYYYYYYO.',
        '.YYYYYYYYOO.',
        '..YYYYYOOO..',
        '....OOOO....'
    ], [
        '....HHYY....',
        '..HHHYYYYO..',
        '.HHYYKKYO...',
        '.HYYYKKO....',
        'HYYYYYO.....',
        'YYYYYO......',
        'YYYYYO......',
        'YYYYYYO.....',
        '.YYYYYYO....',
        '.YYYYYYYO...',
        '..YYYYYOOO..',
        '....OOOO....'
    ]];

    /* Caught: the mouth opens upwards until nothing is left. */
    const DEATH = [[
        '............',
        '..HH....YY..',
        '.HHYY..YYYY.',
        '.HYYYOOYYYY.',
        'HYYYYYYYYYYY',
        'YYYYYYYYYYYY',
        'YYYYYYYYYYYY',
        'YYYYYYYYYYYO',
        '.YYYYYYYYYO.',
        '.YYYYYYYYOO.',
        '..YYYYYOOO..',
        '....OOOO....'
    ], [
        '............',
        '............',
        '.H........Y.',
        'HHY......YYY',
        'HYYYO..OYYYY',
        'YYYYYOOYYYYY',
        'YYYYYYYYYYYY',
        'YYYYYYYYYYYO',
        '.YYYYYYYYYO.',
        '.YYYYYYYYOO.',
        '..YYYYYOOO..',
        '....OOOO....'
    ], [
        '............',
        '............',
        '............',
        '............',
        '............',
        'HHO......OYY',
        'YYYYO..OYYYY',
        'YYYYYYYYYYYO',
        '.YYYYYYYYYO.',
        '.YYYYYYYYOO.',
        '..YYYYYOOO..',
        '....OOOO....'
    ], [
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        'HYYO....OYYO',
        'YYYYYYYYYYOO',
        '.YYYYYYOOOO.',
        '...OOOOOO...'
    ], [
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '....HYYO....',
        '...YYYYOO...',
        '....OOOO....'
    ], [
        '............',
        '..H......H..',
        '............',
        '.....HH.....',
        '....H..H....',
        'H..H....H..H',
        'H..H....H..H',
        '....H..H....',
        '.....HH.....',
        '............',
        '..H......H..',
        '............'
    ]];

    /* Four outlines, so they can be told apart without colour: horns, antenna, ears, and a swept tuft. */
    const HEADS = [[
        '..L........B..',
        '..LL......BB..',
        '..LLLBBBBBBB..',
        '..LLBBBBBBBB..',
        '.LLBBBBBBBBBB.',
        '.LBBBBBBBBBBB.',
        '.LBBBBBBBBBBB.',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBBD.',
        '.BBBBBBBBBBBD.',
        '.BBBBBBBBBBDD.'
    ], [
        '......WW......',
        '......LB......',
        '.....LBBB.....',
        '...LLBBBBBB...',
        '..LLBBBBBBBB..',
        '..LBBBBBBBBB..',
        '.LBBBBBBBBBBB.',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBBD.',
        '.BBBBBBBBBBBD.',
        '.BBBBBBBBBBDD.'
    ], [
        '..............',
        '....LLBBBB....',
        '..LLLBBBBBBB..',
        '..LLBBBBBBBB..',
        'L.LBBBBBBBBB.B',
        'LLLBBBBBBBBBBB',
        'LLBBBBBBBBBBBD',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBBD.',
        '.BBBBBBBBBBBD.',
        '.BBBBBBBBBBDD.'
    ], [
        '.......LLBB...',
        '......LLBB....',
        '.....LLBBB....',
        '...LLLBBBBB...',
        '..LLBBBBBBBB..',
        '.LLBBBBBBBBBB.',
        '.LBBBBBBBBBBB.',
        '.LBBBBBBBBBBD.',
        '.LBBBBBBBBBBD.',
        '.BBBBBBBBBBBD.',
        '.BBBBBBBBBBDD.'
    ]];
    const FEET = [[
        '.BBBBBBBBBBDD.',
        '.BBB.BBDD.DDD.',
        '..B...DD...D..'
    ], [
        '.BBBBBBBBBBDD.',
        '.BB.BBBDDD.DD.',
        '.B...B..D...D.'
    ]];
    const GHOSTS = HEADS.map(head => FEET.map(feet => [...head, ...feet]));

    /* Eyes for up, left, down and right; also all that is left of a caught ghost on its way home. */
    const EYES = [[
        '.PP....PP.',
        'WPPW..WPPW',
        'WWWW..WWWW',
        '.WW....WW.'
    ], [
        '.WW....WW.',
        'PPWW..PPWW',
        'PPWW..PPWW',
        '.WW....WW.'
    ], [
        '.WW....WW.',
        'WWWW..WWWW',
        'WPPW..WPPW',
        '.PP....PP.'
    ], [
        '.WW....WW.',
        'WWPP..WWPP',
        'WWPP..WWPP',
        '.WW....WW.'
    ]];
    const SCARED_FACE = [
        '.FF....FF.',
        '.FF....FF.',
        '..........',
        '..........',
        '.FF..FF..F',
        'F..FF..FF.'
    ];

    const FRUIT = {
        berry: ['......G.....', '.....G.GG...', '..PP.G.GGG..', '.PWPPG..PP..', '.PPPP..PWPP.', '..PPQPPPPPP.', '...PWPPQPQ..', '...PPPPQ....', '...PPPQQ....', '....QQQ.....', '............', '............'],
        orange: ['............', '......G.GG..', '......GGGG..', '...AAGGAA...', '..AWAAAAAA..', '.AWAAAAAAAA.', '.AAAAAAAAAA.', '.AAAAAAAAAS.', '.AAAAAAAASS.', '..AAAAASSS..', '...SSSSSS...', '............'],
        pear: ['......NN....', '.....N.GG...', '....EEEG....', '....EWEE....', '....EEEE....', '...EEEEEE...', '..EWEEEEEE..', '..EWEEEEEI..', '..EEEEEEII..', '..EEEEEIII..', '...IIIIII...', '............'],
        melon: ['............', '............', 'RRRRRRRRRRRR', 'RRKRRRRKRRRR', 'RRRRRKRRRRKR', '.RRRRRRRRRR.', '.JRRKRRKRRJ.', '.GJRRRRRRJG.', '..GJJRRJJG..', '...GGJJGG...', '.....GG.....', '............'],
        star: ['.....WH.....', '.....HH.....', '....HHHY....', '....HYYY....', 'HHHHYYYYYYYO', '.HHYYYYYYYO.', '..HYYYYYYO..', '..HYYYYYYO..', '..YYYOOYYO..', '.YYYO..OYYO.', '.YO......OO.', '............'],
        gem: ['............', '..WWWCCCCC..', '.WWCCCCCCTT.', 'WWCWCCCCTCTT', 'WCCCWCCTCCCT', '.CTTTTTTTTU.', '..CCCTTTUU..', '...CCTTUU...', '....CTUU....', '.....TU.....', '............', '............']
    };

    /* Fixed colours. A body's own three shades (L, B and D) are chosen when it is drawn. */
    const PALETTE = {
        H: '#fff3a6', Y: '#ffd93d', O: '#e8961e', K: '#1b0f2e', W: '#ffffff', P: '#8a78ff', Q: '#5a45c8', G: '#58c46c', J: '#d9f5c0',
        A: '#ff9f3d', S: '#d06a18', N: '#9a6a3c', E: '#cfe666', I: '#93b13a', R: '#ff6b7d', C: '#7be9ff', T: '#36aee0', U: '#1f74b8'
    };
    const EYE_COLOURS = {W: '#ffffff', P: '#24135c'};
    const BODIES = [
        {L: '#ffb0a0', B: '#ff6f61', D: '#b93a44'},
        {L: '#edccff', B: '#c987ff', D: '#8447c4'},
        {L: '#b0fff4', B: '#4fe0d2', D: '#1f938f'},
        {L: '#ffe3a6', B: '#ffbf57', D: '#c07a22'}
    ];
    const SCARED = {L: '#8291ff', B: '#3f50ea', D: '#2630a0', W: '#8291ff', F: '#ffffff'};
    const ENDING = {L: '#ffffff', B: '#e6eaff', D: '#a9b2e6', W: '#ffffff', F: '#c02648'};

    /* Digits for the points that rise from a catch. */
    const DIGITS = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|.#.|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'].map(rows => rows.split('|'));

    const ARROW = ['...##...', '..####..', '.######.', '########', '..####..', '..####..', '..####..', '........'];

    return {TILE, PAC, DEATH, FEET, GHOSTS, EYES, SCARED_FACE, FRUIT, PALETTE, EYE_COLOURS, BODIES, SCARED, ENDING, DIGITS, ARROW};
});

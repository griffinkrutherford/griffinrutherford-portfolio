/*
 * What each boss of Kaleidovoid throws: its shapes, its colors, and which attack takes which. How a shot flies is not decided here.
 * The color is in the body; the light spot in the middle is where it hits. The first color of a boss is its own, and never that of the boss before.
 * No light blue or green: those belong to the ship, its shots and its orb. A heavy shot (size over 1) always takes the family's `big` shape,
 * because more of it hits. Sizes without the rim: small 5, middle 9 to 11, big 15. x is ahead.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) make(require('./shooter-bullets.js')); else make(root.ShooterBullets);
})(typeof self !== 'undefined' ? self : this, function (bullets) {
    'use strict';
    const {hypot, abs, atan2, sin, cos, max, min, PI} = Math, {family} = bullets;
    const GOLD = '#ffc21a', ORANGE = '#ff861c', MAGENTA = '#ff48b8', VIOLET = '#b97aff', MARINE = '#727cff', WHITE = '#fff0d2', BRICK = '#d8604a', LIME = '#cfe424',
        IRIS = '#98a0ff', CORAL = '#f4835c', PINK = '#ff62c4'; // the lighter ones, for places with bright spots

    /* Distances to an edge: below 0 is inside. */
    const box = (x, y, w, h) => max(abs(x) - w, abs(y) - h);
    const line = (x, y, x0, y0, x1, y1) => { const u = x1 - x0, v = y1 - y0, k = max(0, min(1, ((x - x0) * u + (y - y0) * v) / (u * u + v * v))); return hypot(x - x0 - u * k, y - y0 - v * k); };
    const sickle = (x, y, r = 5.2, off = 4.4, hole = 3.9) => max(hypot(x, y) - r, hole - hypot(x + off, y)); // horns to the back, belly ahead
    /* Inside `edge` there is color, shaded along the lower side; `core` is the light spot, `mark` a dark line. */
    const ink = (edge, core, y = 0, mark = 1) => edge > 0 ? 0 : core <= 0 ? 3 : mark <= 0 ? 4 : edge > -1.2 && y > .4 ? 1 : 2;
    const spot = (x, y, r = 1.25) => hypot(x, y) - r;
    const shape = (name, means, size, draw) => bullets.shape(name, means, {size, fine: true, ink: draw});
    /* A ring with a bead in the middle, since that is what hits; whole(angle) leaves gaps. */
    const ring = (name, whole = () => true, far = hypot) => shape(name, 'ring', 11, (x, y) => { const d = far(x, y); return hypot(x, y) < 1.3 ? 3 : hypot(x, y) < 2.1 ? 2 : abs(d - 4.5) < 1 && whole(atan2(y, x)) ? d > 4.6 && y > 0 ? 1 : 2 : 0; });
    const petals = (x, y, n) => cos(atan2(y, x) * n);

    /* Mother Tide: what the sea leaves behind */
    shape('pearl', 'round', 5, (x, y) => ink(hypot(x, y) - 2.7, spot(x, y), x + y));
    shape('spine', 'long', 11, (x, y) => ink(min(line(x, y, -4, 0, 4, 0) - 1.7, hypot(x + 4, abs(y) - 1.9) - 1.7), line(x, y, -1.5, 0, 3.5, 0) - .75, y));
    shape('shell', 'crescent', 11, (x, y) => ink(sickle(x, y, 5.2 + .4 * cos(atan2(y, x + 4) * 11), 5.6, 3.8), spot(x, y, 1.4), 0, hypot(x, y) < 2.6 ? 1 : abs(abs(y) - 2.6 - x * .25) - .45));
    shape('moonlet', 'big', 17, (x, y) => { const dent = min(hypot(x - 3.8, y + 3) - 1.9, hypot(x - 1.6, y - 4.9) - 1.5, hypot(x + 4.6, y - 1.6) - 1.4, hypot(x + 2.6, y + 4.8) - 1.1); return hypot(x, y) < 7.7 && dent < 0 && dent > -.9 ? 4 : ink(hypot(x, y) - 7.7, spot(x, y, 2.5), max(x + y - 3, .4 - dent * 9)); });
    family('b1', {colors: [ORANGE, MAGENTA, WHITE, VIOLET], big: ['moonlet', 2], place: ['spine', 3], attacks: {rings: ['spine', 2], foam: ['shell', 0], drip: ['pearl', 0, 1], bubbles: ['pearl', 3], swell: ['shell', 1, 3], moonshine: ['pearl', 0]}});

    /* Ringmaster Pike: the props, and what the audience eats */
    shape('popcorn', 'round', 7, (x, y) => ink(min(hypot(abs(x) - 1.5, abs(y) - 1.5) - 1.75, hypot(x, y) - 1.6), spot(x, y), y, spot(x - 2.2, y - 2.2, .6)));
    shape('pin', 'long', 13, (x, y) => ink(min(hypot(x - 2.6, y) - 2.5, line(x, y, -5, 0, 1, 0) - 1.1, hypot(x + 4.6, y) - 1.6), line(x, y, 0, 0, 3, 0) - .9, y, abs(x + 2.6) - .6));
    shape('ticket', 'plate', 11, (x, y) => ink(max(box(x, y, 5.4, 3.4), 1.6 - hypot(abs(x) - 5.6, y)), box(x - .6, y, 1.6, 1.3), y - 1, x < -1.9 && x > -3.1 && abs(abs(y) - 1.6) > .6 ? 0 : 1));
    ring('coil', a => abs(a) > .55);
    shape('drum', 'big', 17, (x, y) => ink(hypot(x, y) - 7.7, spot(x, y, 3), y, min(abs(hypot(x, y) - 5.6) - .45, hypot(x, y) > 5.6 ? abs(sin(atan2(y, x) * 5)) * 5 - 1.2 : 9)));
    family('b2', {colors: [GOLD, PINK, IRIS], big: ['drum', 1], place: ['popcorn', 0], attacks: {march: ['popcorn', 0], 'confetti rain': ['ticket', 1, 2], cymbals: ['coil', 0], roll: ['pin', 2], juggling: ['pin', 1], wheel: ['ticket', 2, 1]}});

    /* The Index: stationery, on paper */
    shape('card', 'plate', 11, (x, y) => ink(max(box(x, y, 5.4, 3.5), x - y - 7), spot(x, y, 1.4), y - 2, abs(x) > 1.9 && abs(x) < 4.2 ? abs(abs(y) - 1) - .55 : 1));
    shape('comma', 'crescent', 11, (x, y) => ink(min(hypot(x, y) - 3.1, max(abs(hypot(x + 2.4, y) - 4.6) - 1.4 + max(0, -x) * .3, -y)), spot(x, y, 1.4), y - 1));
    ring('label', undefined, (x, y) => max(abs(x), abs(y) * 1.25));
    shape('stamp', 'big', 17, (x, y) => ink(box(x, y, 7.5, 7.5) + (abs(sin(max(abs(x), abs(y)) === abs(x) ? y * 1.25 : x * 1.25)) < .55 ? 1.3 : 0), max(spot(x, y, 3), -9), y, min(abs(max(abs(x), abs(y)) - 5) - .45, abs(hypot(x, y) - 3.4) - .4)));
    family('b3', {colors: [WHITE, IRIS, ORANGE], big: ['stamp', 2], place: ['card', 0], attacks: {lines: ['card', 0], spelling: ['comma', 1], notes: ['comma', 2], binding: ['label', 0], flutter: ['card', 1, 0], chapter: ['label', 2]}});

    /* The Gardener: everything that can be sown */
    shape('pollen', 'round', 7, (x, y) => ink(min(hypot(x, y) - 2.1, max(hypot(x, y) - 3.8, min(abs(x), abs(y), abs(abs(x) - abs(y)) * .7) - .55)), spot(x, y), 0));
    shape('petal', 'crescent', 11, (x, y) => ink(sickle(x, y, 5, 5.2 - abs(y) * .25, 3.6), line(x, y, 0, 0, 2.6, 0) - 1, y));
    shape('thorn', 'long', 11, (x, y) => ink(max(abs(y) - (5 - x) * .32, -x - 4.6 + abs(y) * .5), line(x, y, -1, 0, 2.6, 0) - .8, y));
    shape('pod', 'big', 17, (x, y) => { const seed = min(hypot(x, y), hypot(abs(x) - 4.8, y)); return ink(hypot(x * .92, y * 1.15) - 7.3, seed - (abs(x) < 2.4 ? 1.9 : 1.1), y, abs(seed - 2.7) - .55); });
    family('b4', {colors: [LIME, MAGENTA, GOLD], big: ['pod', 0], place: ['thorn', 0], attacks: {petals: ['petal', 1], sowing: ['pollen', 0], gaze: ['pollen', 2], regard: ['petal', 2], pollen: ['pollen', 2, 1], unfold: ['petal', 1, 2]}});

    /* The Architect: what falls off a drawing table */
    shape('tack', 'long', 11, (x, y) => ink(min(box(x + 3.4, y, 1.4, 3.6), max(-x - 3, x - 5.4, abs(y) - (6.6 - x) * .32)), line(x, y, -1, 0, 2.4, 0) - .8, y));
    shape('setsquare', 'star', 13, (x, y) => ink(max(-x - 3.6, y - 3.6, (x - y) * .71 - 3.1), spot(x, y, 1.3), 0, abs(max(-x - 3.6, y - 3.6, (x - y) * .71 - 3.1) + 1.7) - .3 + (hypot(x, y) < 1.8 ? 9 : 0)));
    shape('tile', 'plate', 11, (x, y) => ink(box(x, y, 4.5, 4.5), box(x, y, 1.3, 1.3), y, min(abs(x + y) - .4, abs(x - y) - .4) + (max(abs(x), abs(y)) < 1.4 ? 9 : 0)));
    ring('compass', a => abs(a) < 2.3);
    shape('plinth', 'big', 17, (x, y) => ink(abs(x) > 4.6 ? box(x, y, 7.6, 7) : box(x, y, 5, 5.2), box(x, y, 3, 1.4), y, abs(x) > 4.6 ? abs(abs(x) - 4.9) - .4 : abs(abs(y) - 2.6) - .4));
    family('b5', {colors: [ORANGE, WHITE, BRICK], big: ['plinth', 1], place: ['tile', 2], attacks: {tiles: ['tile', 0], 'one line': ['tack', 1], corners: ['setsquare', 0], plumb: ['tack', 0], reflection: ['setsquare', 1, 2], stairs: ['tile', 2, 0], pillars: ['compass', 1]}});

    /* The Choir: notes, and the mouths they come from */
    shape('note', 'round', 7, (x, y) => ink(min(hypot(x * .95 + y * .3, y * 1.15) - 2.9, 9), spot(x, y, 1.2), y));
    shape('held', 'long', 13, (x, y) => ink(min(box(x, y, 6, 1.8), box(abs(x) - 5.5, y, .9, 3.2)), box(x, y, 2.6, .75), y));
    ring('mouth', undefined, (x, y) => hypot(x * 1.3, y * .95));
    shape('knot', 'big', 17, (x, y) => { const q = hypot(x, y), a = atan2(y, x); return ink(q - 6.2 - .6 * cos(a * 4), spot(x, y, 2.4), y, q < 2.8 ? 9 : abs(sin(a * 2 + q * .55)) * q * .5 - .7); });
    family('b6', {colors: [MAGENTA, GOLD, MARINE], big: ['knot', 1], place: ['note', 2], attacks: {canon: ['note', 0, 2], strings: ['held', 1], chord: ['held', 0], echo: ['mouth', 2], descant: ['note', 1], breath: ['mouth', 0]}});

    /* The Other Pilot: pieces of a ship that flies against you */
    shape('rivet', 'round', 5, (x, y) => ink(box(x, y, 2.4, 2.4), spot(x, y, 1.25), x + y));
    shape('bolt', 'long', 13, (x, y) => ink(hypot(x < 1 ? (x - 1) * .42 : (x - 1) * .7, y) - 2.9, line(x, y, -2, 0, 3, 0) - .85, y));
    shape('halfwing', 'star', 11, (x, y) => ink(max(abs(y) - 3.4 + max(0, x) * .55, abs(x) - 5, -2.2 - x - y * .8), spot(x, y, 1.3), y, abs(x + y * .5 - 2.6) - .5));
    ring('halo', a => abs(sin(a * 2)) > .36);
    shape('engine', 'big', 17, (x, y) => { const q = hypot(x, y); return ink(q - 7.7, spot(x, y, 2.6), y, min(abs(q - 6) - .4, q > 2.8 && q < 6 ? abs(sin(atan2(y, x) * 4 + q * .35)) * q * .3 - .5 : 9)); });
    family('b7', {colors: [VIOLET, ORANGE, WHITE], big: ['engine', 1], place: ['rivet', 1], attacks: {volley: ['bolt', 0], copy: ['bolt', 2], spread: ['rivet', 1, 0], ambush: ['halfwing', 0], memory: ['halfwing', 1, 2], halo: ['halo', 1], pass: ['bolt', 1]}});

    /* The Good Room: the best china, and what was under it */
    shape('crumb', 'round', 7, (x, y) => ink(hypot(x, y) - 2.7 - .5 * sin(atan2(y, x) * 5 + .8), spot(x, y), y));
    shape('fork', 'long', 15, (x, y) => ink(min(line(x, y, -6.5, 0, 1.5, 0) - 1.25, box(x - 2, y, 1.2, 3.1), box(x - 4.7, abs(y) - 2.5, 2.3, .75), box(x - 4.7, y, 2.3, .7)), line(x, y, -2, 0, 1.6, 0) - 1, y));
    shape('saucer', 'plate', 11, (x, y) => ink(hypot(x, y * 1.4) - 5.2, hypot(x, y * 1.2) - 1.8, y, abs(hypot(x, y * 1.4) - 3.3) - .4));
    shape('moth', 'crescent', 11, (x, y) => ink(min(hypot((x + 1.4) * .9 + abs(y) * .35, abs(y) - 2.9) - 2.2, line(x, y, -2, 0, 3.4, 0) - 1.4), line(x, y, 0, 0, 1.6, 0) - 1.1, y, spot(x + 1.7, abs(y) - 3.2, .8)));
    shape('plate', 'big', 17, (x, y) => ink(max(hypot(x, y) - 7.7, 3 - hypot(x + 6.6, y + 5)), spot(x, y, 3), y, min(abs(hypot(x, y) - 4.6) - .45, hypot(x, y) > 5.4 && hypot(x, y) < 6.8 ? abs(sin(atan2(y, x) * 6)) * 5 - 1.6 : 9)));
    family('b8', {colors: [IRIS, CORAL, WHITE], big: ['plate', 2], place: ['fork', 1], attacks: {forks: ['fork', 2], moths: ['moth', 1], crumbs: ['crumb', 2, 1], 'best china': ['saucer', 0], plates: ['saucer', 0, 2]}});

    /* The Last Word: teeth, and the smallest parts of a sentence */
    shape('stop', 'round', 5, (x, y) => ink(max(box(x, y, 2.6, 2.6), abs(x) + abs(y) - 4), spot(x, y), x + y));
    shape('quote', 'crescent', 13, (x, y) => { const v = abs(y) - 2.6; return ink(min(hypot(x - .6, v) - 2.4, box(x, y, 1.6, 1.6), max(abs(hypot(x + 1.6, v + .6) - 3.4) - 1, x - .5, -v)), min(spot(x, y, 1.2), spot(x - .8, v, 1)), y); });
    shape('syllable', 'plate', 11, (x, y) => ink(box(x, y, 5.1, 3.2), max(box(x, y, 3.4, 2), 1.5 - min(hypot(x, y + 3.4) + .4, hypot(x, y - 3.4) + .4), -abs(x) + 1.1 - (abs(y) < .8 ? 9 : 0)), y));
    shape('tooth', 'big', 17, (x, y) => ink(x < 2.7 ? max(-x - 7 + .7 * cos(y * 1.1), abs(y) - 6.6 + max(0, -x - 4)) : max(x - 7.4, abs(abs(y) - 3.6) - 2.7 + (x - 1) * .2, 1.4 - abs(y) - max(0, 3.6 - x) * 3), spot(x, y, 2.4), y - 2, max(abs(x + 4.4) - .5, abs(y) - 3.4)));
    family('b9', {colors: [ORANGE, LIME, MAGENTA], big: ['tooth', 0], place: ['syllable', 2], attacks: {say: ['syllable', 0], stammer: ['quote', 2], spit: ['stop', 1], hiccup: ['stop', 0, 2], chew: ['quote', 1]}});
});

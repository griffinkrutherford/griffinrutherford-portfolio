/*
 * What each boss of Kaleidovoid throws: its shapes, its colors, and which attack takes which. How a shot flies is not decided here.
 * The color is in the body; the light spot in the middle is where it hits. The first color of a boss is its own, and never that of the boss before.
 * No light blue or green: those belong to the ship, its shots and its orb. A heavy shot (size over 1) always takes the family's `big` shape,
 * because more of it hits. Sizes without the rim: small 5, middle 9 to 11, big 15. x is ahead.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) { make(require('./shooter-bullets.js')); require('./shooter-boss-own-look.js'); } else make(root.ShooterBullets);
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
    family('b1', {colors: [ORANGE, MAGENTA, WHITE, VIOLET], big: ['moonlet', 2], place: ['spine', 3], attacks: {rings: ['spine', 2], foam: ['shell', 0], drip: ['pearl', 0, 1], bubbles: ['pearl', 3], swell: ['shell', 1, 3], moonshine: ['pearl', 0], undertow: ['shell', 2]}});

    /* Ringmaster Pike: the props, and what the audience eats */
    shape('popcorn', 'round', 7, (x, y) => ink(min(hypot(abs(x) - 1.5, abs(y) - 1.5) - 1.75, hypot(x, y) - 1.6), spot(x, y), y, spot(x - 2.2, y - 2.2, .6)));
    /* A juggling club, belly first: ivory, a red band round the belly and one round the neck. */
    shape('pin', 'long', 15, (x, y) => { const belly = hypot((x - 2) / 4.3, y / 3.2) - 1, neck = max(abs(y) - .9, abs(x + 3) - 3.6), knob = hypot(x + 6, y) - 1.5; if (min(belly * 3, neck, knob) > 0) return 0; return x > 1 && x < 2.8 || x > -4.4 && x < -3.2 ? 2 : y > 1.6 ? 1 : 3; });
    shape('ticket', 'plate', 11, (x, y) => ink(max(box(x, y, 5.4, 3.4), 1.6 - hypot(abs(x) - 5.6, y)), box(x - .6, y, 1.6, 1.3), y - 1, x < -1.9 && x > -3.1 && abs(abs(y) - 1.6) > .6 ? 0 : 1));
    ring('coil', a => abs(a) > .55);
    shape('drum', 'big', 17, (x, y) => ink(hypot(x, y) - 7.7, spot(x, y, 3), y, min(abs(hypot(x, y) - 5.6) - .45, hypot(x, y) > 5.6 ? abs(sin(atan2(y, x) * 5)) * 5 - 1.2 : 9)));
    family('b2', {colors: [GOLD, PINK, IRIS, '#ff6428'], big: ['drum', 1], place: ['popcorn', 0], attacks: {march: ['popcorn', 0], 'confetti rain': ['ticket', 1, 2], cymbals: ['coil', 0], roll: ['pin', 0], juggling: ['pin', 3], wheel: ['ticket', 2, 1], trapeze: ['ticket', 0]}});

    /* The Index: stationery, on paper */
    shape('card', 'plate', 11, (x, y) => ink(max(box(x, y, 5.4, 3.5), x - y - 7), spot(x, y, 1.4), y - 2, abs(x) > 1.9 && abs(x) < 4.2 ? abs(abs(y) - 1) - .55 : 1));
    shape('comma', 'crescent', 11, (x, y) => ink(min(hypot(x, y) - 3.1, max(abs(hypot(x + 2.4, y) - 4.6) - 1.4 + max(0, -x) * .3, -y)), spot(x, y, 1.4), y - 1));
    ring('label', undefined, (x, y) => max(abs(x), abs(y) * 1.25));
    shape('stamp', 'big', 17, (x, y) => ink(box(x, y, 7.5, 7.5) + (abs(sin(max(abs(x), abs(y)) === abs(x) ? y * 1.25 : x * 1.25)) < .55 ? 1.3 : 0), max(spot(x, y, 3), -9), y, min(abs(max(abs(x), abs(y)) - 5) - .45, abs(hypot(x, y) - 3.4) - .4)));
    family('b3', {colors: [WHITE, IRIS, ORANGE], big: ['stamp', 2], place: ['card', 0], attacks: {lines: ['card', 0], spelling: ['comma', 1], notes: ['comma', 2], binding: ['label', 0], flutter: ['card', 1, 0], chapter: ['label', 2], drawers: ['card', 2]}});

    /* The Gardener: everything that can be sown */
    shape('pollen', 'round', 7, (x, y) => ink(min(hypot(x, y) - 2.1, max(hypot(x, y) - 3.8, min(abs(x), abs(y), abs(abs(x) - abs(y)) * .7) - .55)), spot(x, y), 0));
    shape('petal', 'crescent', 11, (x, y) => ink(sickle(x, y, 5, 5.2 - abs(y) * .25, 3.6), line(x, y, 0, 0, 2.6, 0) - 1, y));
    shape('thorn', 'long', 11, (x, y) => ink(max(abs(y) - (5 - x) * .32, -x - 4.6 + abs(y) * .5), line(x, y, -1, 0, 2.6, 0) - .8, y));
    shape('pod', 'big', 17, (x, y) => { const seed = min(hypot(x, y), hypot(abs(x) - 4.8, y)); return ink(hypot(x * .92, y * 1.15) - 7.3, seed - (abs(x) < 2.4 ? 1.9 : 1.1), y, abs(seed - 2.7) - .55); });
    family('b4', {colors: [LIME, MAGENTA, GOLD], big: ['pod', 0], place: ['thorn', 0], attacks: {petals: ['petal', 1], sowing: ['pollen', 0], gaze: ['pollen', 2], regard: ['petal', 2], pollen: ['pollen', 2, 1], unfold: ['petal', 1, 2], bramble: ['thorn', 2, 0]}});

    /* The Architect: what falls off a drawing table */
    shape('tack', 'long', 11, (x, y) => ink(min(box(x + 3.4, y, 1.4, 3.6), max(-x - 3, x - 5.4, abs(y) - (6.6 - x) * .32)), line(x, y, -1, 0, 2.4, 0) - .8, y));
    shape('setsquare', 'star', 13, (x, y) => ink(max(-x - 3.6, y - 3.6, (x - y) * .71 - 3.1), spot(x, y, 1.3), 0, abs(max(-x - 3.6, y - 3.6, (x - y) * .71 - 3.1) + 1.7) - .3 + (hypot(x, y) < 1.8 ? 9 : 0)));
    shape('tile', 'plate', 11, (x, y) => ink(box(x, y, 4.5, 4.5), box(x, y, 1.3, 1.3), y, min(abs(x + y) - .4, abs(x - y) - .4) + (max(abs(x), abs(y)) < 1.4 ? 9 : 0)));
    ring('compass', a => abs(a) < 2.3);
    shape('plinth', 'big', 17, (x, y) => ink(abs(x) > 4.6 ? box(x, y, 7.6, 7) : box(x, y, 5, 5.2), box(x, y, 3, 1.4), y, abs(x) > 4.6 ? abs(abs(x) - 4.9) - .4 : abs(abs(y) - 2.6) - .4));
    family('b5', {colors: [ORANGE, WHITE, BRICK], big: ['plinth', 1], place: ['tile', 2], attacks: {tiles: ['tile', 0], 'one line': ['tack', 1], corners: ['setsquare', 0], plumb: ['tack', 0], reflection: ['setsquare', 1, 2], stairs: ['tile', 2, 0], pillars: ['compass', 1], scaffold: ['tack', 2, 1]}});

    /* The Choir: notes, and the mouths they come from */
    shape('note', 'round', 7, (x, y) => ink(min(hypot(x * .95 + y * .3, y * 1.15) - 2.9, 9), spot(x, y, 1.2), y));
    shape('held', 'long', 13, (x, y) => ink(min(box(x, y, 6, 1.8), box(abs(x) - 5.5, y, .9, 3.2)), box(x, y, 2.6, .75), y));
    ring('mouth', undefined, (x, y) => hypot(x * 1.3, y * .95));
    shape('knot', 'big', 17, (x, y) => { const q = hypot(x, y), a = atan2(y, x); return ink(q - 6.2 - .6 * cos(a * 4), spot(x, y, 2.4), y, q < 2.8 ? 9 : abs(sin(a * 2 + q * .55)) * q * .5 - .7); });
    family('b6', {colors: [MAGENTA, GOLD, MARINE], big: ['knot', 1], place: ['note', 2], attacks: {canon: ['note', 0, 2], strings: ['held', 1], chord: ['held', 0], echo: ['mouth', 2], descant: ['note', 1], breath: ['mouth', 0], amen: ['held', 2, 1]}});

    /* The Other Pilot: pieces of a ship that flies against you */
    shape('rivet', 'round', 5, (x, y) => ink(box(x, y, 2.4, 2.4), spot(x, y, 1.25), x + y));
    shape('bolt', 'long', 13, (x, y) => ink(hypot(x < 1 ? (x - 1) * .42 : (x - 1) * .7, y) - 2.9, line(x, y, -2, 0, 3, 0) - .85, y));
    shape('halfwing', 'star', 11, (x, y) => ink(max(abs(y) - 3.4 + max(0, x) * .55, abs(x) - 5, -2.2 - x - y * .8), spot(x, y, 1.3), y, abs(x + y * .5 - 2.6) - .5));
    ring('halo', a => abs(sin(a * 2)) > .36);
    shape('engine', 'big', 17, (x, y) => { const q = hypot(x, y); return ink(q - 7.7, spot(x, y, 2.6), y, min(abs(q - 6) - .4, q > 2.8 && q < 6 ? abs(sin(atan2(y, x) * 4 + q * .35)) * q * .3 - .5 : 9)); });
    family('b7', {colors: [VIOLET, ORANGE, WHITE], big: ['engine', 1], place: ['rivet', 1], attacks: {volley: ['bolt', 0], copy: ['bolt', 2], spread: ['rivet', 1, 0], ambush: ['halfwing', 0], memory: ['halfwing', 1, 2], halo: ['halo', 1], pass: ['bolt', 1], 'both of us': ['rivet', 2]}});

    /* The Backdrop: what falls out of an eye as large as the sky */
    shape('lash', 'long', 15, (x, y) => ink(max(abs(y + x * x * .05 - .8) - 1.9 + (x + 6) * .1, abs(x) - 6), line(x, y, -1.4, 0, 1.2, 0) - .85, y));
    shape('lid', 'crescent', 13, (x, y) => ink(min(sickle(x, y, 5.6, 6.6, 4.8), line(x, abs(y), 4.4, 2.6, 6.2, 3.8) - .6), spot(x, y, 1.4), y));
    ring('ripple', a => abs(sin(a)) > .3);
    shape('tear', 'round', 11, (x, y) => ink(min(hypot(x, y - .8) - 3.4, max(abs(x) - (y + 5.6) * .55, y, -y - 5)), spot(x, y, 1.4), max(x, 0) + y, hypot(x + 1.6, y - 1.8) - .5));
    shape('glint', 'star', 11, (x, y) => ink(Math.sqrt(abs(x) / 5.6) + Math.sqrt(abs(y) / 5.6) - 1.12, spot(x, y, 1.4), y));
    shape('gazer', 'big', 19, (x, y) => ink(max(hypot(x, y - 3) - 9, hypot(x, y + 3) - 9, hypot(x, y) - 8), spot(x, y, 2.3), y, min(abs(hypot(x, y) - 4.6) - .4, abs(max(hypot(x, y - 3) - 9, hypot(x, y + 3) - 9) + 1.4) - .3)));
    family('final', {colors: [GOLD, MAGENTA, WHITE], big: ['gazer', 1], attacks: {lash: ['lash', 0], blink: ['lid', 2], pool: ['ripple', 0], pierside: ['glint', 1], margin: ['lid', 0, 1], regard: ['glint', 2], steps: ['tear', 1], verse: ['ripple', 2, 0], stare: ['lash', 1], tears: ['tear', 0], everything: ['glint', 0, 1], moons: ['ripple', 1], seen: ['lid', 0]}});

    /* The Good Room: the best china, and what was under it */
    shape('crumb', 'round', 7, (x, y) => ink(hypot(x, y) - 2.7 - .5 * sin(atan2(y, x) * 5 + .8), spot(x, y), y));
    shape('fork', 'long', 15, (x, y) => ink(min(line(x, y, -6.5, 0, 1.5, 0) - 1.25, box(x - 2, y, 1.2, 3.1), box(x - 4.7, abs(y) - 2.5, 2.3, .75), box(x - 4.7, y, 2.3, .7)), line(x, y, -2, 0, 1.6, 0) - 1, y));
    shape('saucer', 'plate', 11, (x, y) => ink(hypot(x, y * 1.4) - 5.2, hypot(x, y * 1.2) - 1.8, y, abs(hypot(x, y * 1.4) - 3.3) - .4));
    shape('moth', 'crescent', 11, (x, y) => ink(min(hypot((x + 1.4) * .9 + abs(y) * .35, abs(y) - 2.9) - 2.2, line(x, y, -2, 0, 3.4, 0) - 1.4), line(x, y, 0, 0, 1.6, 0) - 1.1, y, spot(x + 1.7, abs(y) - 3.2, .8)));
    shape('plate', 'big', 17, (x, y) => ink(max(hypot(x, y) - 7.7, 3 - hypot(x + 6.6, y + 5)), spot(x, y, 3), y, min(abs(hypot(x, y) - 4.6) - .45, hypot(x, y) > 5.4 && hypot(x, y) < 6.8 ? abs(sin(atan2(y, x) * 6)) * 5 - 1.6 : 9)));
    family('b8', {colors: [IRIS, CORAL, WHITE], big: ['plate', 2], place: ['fork', 1], attacks: {forks: ['fork', 2], moths: ['moth', 1], crumbs: ['crumb', 2, 1], 'best china': ['saucer', 0], plates: ['saucer', 0, 2], 'laying the table': ['fork', 1, 0]}});

    /* The Last Word: teeth, and the smallest parts of a sentence */
    shape('stop', 'round', 5, (x, y) => ink(max(box(x, y, 2.6, 2.6), abs(x) + abs(y) - 4), spot(x, y), x + y));
    shape('quote', 'crescent', 13, (x, y) => { const v = abs(y) - 2.6; return ink(min(hypot(x - .6, v) - 2.4, box(x, y, 1.6, 1.6), max(abs(hypot(x + 1.6, v + .6) - 3.4) - 1, x - .5, -v)), min(spot(x, y, 1.2), spot(x - .8, v, 1)), y); });
    shape('syllable', 'plate', 11, (x, y) => ink(box(x, y, 5.1, 3.2), max(box(x, y, 3.4, 2), 1.5 - min(hypot(x, y + 3.4) + .4, hypot(x, y - 3.4) + .4), -abs(x) + 1.1 - (abs(y) < .8 ? 9 : 0)), y));
    shape('tooth', 'big', 17, (x, y) => ink(x < 2.7 ? max(-x - 7 + .7 * cos(y * 1.1), abs(y) - 6.6 + max(0, -x - 4)) : max(x - 7.4, abs(abs(y) - 3.6) - 2.7 + (x - 1) * .2, 1.4 - abs(y) - max(0, 3.6 - x) * 3), spot(x, y, 2.4), y - 2, max(abs(x + 4.4) - .5, abs(y) - 3.4)));
    family('b9', {colors: [ORANGE, LIME, MAGENTA], big: ['tooth', 0], place: ['syllable', 2], attacks: {say: ['syllable', 0], stammer: ['quote', 2], spit: ['stop', 1], hiccup: ['stop', 0, 2], chew: ['quote', 1]}});

    /* The Night Keeper: what he carries on his belt */
    shape('peanut', 'round', 7, (x, y) => ink(min(hypot(x - 1.5, y) - 2.2, hypot(x + 1.5, y) - 2.2), spot(x, y, 1.2), y, spot(abs(x) - 2.6, y, .6)));
    shape('key', 'long', 15, (x, y) => ink(min(max(hypot(x + 4, y) - 3.2, 1.1 - hypot(x + 4.2, y)), line(x, y, -2, 0, 6.2, 0) - 1.2, box(x - 5.8, y - 1.8, .8, 1.9), box(x - 3.2, y - 1.6, .7, 1.4)), line(x, y, -1, 0, 2, 0) - 1, y));
    ring('beam', a => abs(a) < 2.2 && abs(a) > .4);
    shape('badge', 'star', 11, (x, y) => ink(hypot(x, y) - 3.5 - 1.7 * petals(x, y, 5), spot(x, y, 1.6), y, abs(hypot(x, y) - 2.6) - .35));
    shape('bowl', 'big', 17, (x, y) => ink(hypot(x, y) - 7.7, spot(x, y, 2.4), y, min(abs(hypot(x, y) - 5.4) - .45, hypot(x, y) < 5 && hypot(x, y) > 2.6 ? abs(sin(x * 1.7) + sin(y * 1.7)) * 2 - .8 : 9)));
    family('k3a', {colors: [GOLD, BRICK, MAGENTA], big: ['bowl', 2], place: ['key', 0], attacks: {rounds: ['badge', 0], 'one each': ['peanut', 1], torch: ['beam', 0], keys: ['key', 0, 1], 'tickets please': ['peanut', 2], 'lights out': ['beam', 1]}});

    /* The Lifeguard: things that lie beside a pool */
    shape('pea', 'round', 7, (x, y) => ink(min(hypot(x, y) - 2.4, box(x - 2.4, y + 1.6, 1.1, .8)), spot(x, y), y));
    shape('flipper', 'crescent', 13, (x, y) => ink(max(abs(y) - 1.5 - (4.5 - x) * .42, x - 4.6, -x - 4.4 + .9 * abs(sin(y * 1.1))), line(x, y, 0, 0, 2.8, 0) - 1.1, y, x < -.6 ? abs(abs(y) - 1.5 + x * .18) - .4 : 1));
    ring('swimring', a => sin(a * 4) > -.72);
    shape('plug', 'big', 17, (x, y) => ink(min(hypot(x, y) - 7.4, 99), min(spot(x, y, 2.2), abs(hypot(x, y) - 5.8) - .5), y, min(abs(hypot(x, y) - 4.5) - .5, hypot(x, y) < 4.4 && hypot(x, y) > 2.2 ? min(abs(x), abs(y)) - .45 : 9)));
    family('bk1a', {colors: [MAGENTA, ORANGE, WHITE], big: ['plug', 1], place: ['swimring', 1], attacks: {whistle: ['pea', 2], 'small fry': ['flipper', 0], bomb: ['swimring', 0], 'one each': ['pea', 1], lanes: ['flipper', 2, 1], 'on your marks': ['swimring', 2]}});

    /* Grandmother's Good Pot: supper */
    shape('spit', 'round', 7, (x, y) => ink(min(hypot(x, y) - 2.3, hypot(x + 2.4, y - 1.6) - 1.1, hypot(x + 1.8, y + 2.3) - .9), spot(x, y), y));
    shape('ladle', 'long', 15, (x, y) => ink(min(max(hypot(x - 3.2, y) - 3.6, -99), line(x, y, -6, 0, 1, 0) - 1.2), max(hypot(x - 1.4, y) - 1.9, -9), y, abs(hypot(x - 3.2, y) - 2.6) - .4));
    shape('noodle', 'crescent', 13, (x, y) => ink(min(hypot(x, y) - 1.8, abs(x + 2.4 * cos(y * .62) - 1.8) - 1.7 + max(0, abs(y) - 5) * 2), spot(x, y, 1.3), y - 2));
    shape('carrot', 'plate', 11, (x, y) => ink(hypot(x, y) - 4.6 - .35 * petals(x, y, 8), spot(x, y, 1.6), y, abs(hypot(x, y) - 2.9) - .4 + (abs(sin(atan2(y, x) * 4)) < .4 ? 9 : 0)));
    shape('dumpling', 'big', 17, (x, y) => ink(max(hypot(x * .9, y + 1.2) - 7.4, y - 4.6), spot(x, y, 2.3), y - 1, y > .6 && y < 4 ? min(abs(sin(x * .95)) * 1.4 - .4, 9) + (hypot(x, y) < 2.6 ? 9 : 0) : abs(y - 3.9) - .35));
    family('k2a', {colors: [GOLD, CORAL, WHITE], big: ['dumpling', 2], place: ['carrot', 1], attacks: {ladle: ['ladle', 2], spitting: ['spit', 0], noodles: ['noodle', 0], simmer: ['spit', 1, 0], dumplings: ['carrot', 1], 'boiling over': ['noodle', 1, 2]}});

    /* The Restorer: his table */
    shape('dab', 'round', 7, (x, y) => ink(min(hypot(x, y) - 2.5, hypot(x + 2.6, y + 1) - 1.2), spot(x, y), y));
    shape('swab', 'long', 15, (x, y) => ink(min(line(x, y, -6, 0, 5, 0) - 1.1, hypot((x - 4.6) * .7, y) - 2.2, hypot((x + 5.2) * .8, y) - 1.7), line(x, y, -1.4, 0, 1.4, 0) - 1, y));
    shape('stroke', 'crescent', 13, (x, y) => ink(sickle(x, y, 5.8, 5, 4) + .5 * abs(sin(y * 2)), line(x, y, 0, -1.2, 0, 1.2) - 1, 0, abs(x - 2.4 + y * y * .06) - .4));
    shape('flake', 'plate', 11, (x, y) => ink(max(abs(x) * .8 + abs(y) - 5 - .7 * sin(x * 1.7 + y), x - 4.8, -x - 4.4), spot(x, y, 1.4), y, abs(y - x * .4 - 2.2) - .4));
    shape('varnish', 'big', 17, (x, y) => ink(min(box(x + 1.6, y, 5.4, 5.8), box(x - 4.8, y, 1.6, 2.6), box(x - 6.6, y, .9, 3.6)), max(box(x, y, 2.4, 2.4), -9), y, min(abs(max(abs(x + .6), abs(y)) - 3.8) - .4, 9)));
    family('k3b', {colors: [VIOLET, ORANGE, PINK], big: ['varnish', 1], place: ['dab', 2], attacks: {swabs: ['swab', 0], 'it runs': ['dab', 2], stroke: ['stroke', 1], dots: ['flake', 0, 2], 'a fine line': ['swab', 2], craquelure: ['flake', 1]}});

    /* Somebody's Sweater: what falls out of the basket */
    shape('tuft', 'round', 7, (x, y) => ink(hypot(x, y) - 2.8 - .55 * sin(atan2(y, x) * 6), spot(x, y), y));
    shape('needle', 'long', 15, (x, y) => ink(min(line(x, y, -5, 0, 6.6, 0) - 1.15, hypot(x + 5.2, y) - 2.3), line(x, y, -1, 0, 3, 0) - .8, y));
    shape('stitch', 'crescent', 11, (x, y) => ink(min(hypot(x, y) - 1.8, abs(x + abs(y) * .75 - 1.6) - 2.3 + max(0, abs(y) - 4.2) * 2), spot(x, y, 1.3), y, abs(x + abs(y) * .75 - 2) - .3 + (hypot(x, y) < 2.2 ? 9 : 0)));
    shape('patch', 'plate', 11, (x, y) => ink(box(x, y, 4.6, 4.6), box(x, y, 1.2, 1.2), 0, max(-9, abs(max(abs(x), abs(y)) - 3.2) - .4 + (abs(sin((x + y) * 1.57)) < .5 ? 9 : 0))));
    shape('button', 'big', 17, (x, y) => ink(max(hypot(x, y) - 7.7, -99), max(spot(x, y, 2.4), .6 - max(abs(x), abs(y))), y, min(abs(hypot(x, y) - 5.9) - .4, hypot(abs(x) - 2.5, abs(y) - 2.5) - 1.05)));
    family('bk1b', {colors: [ORANGE, IRIS, WHITE], big: ['button', 0], place: ['tuft', 0], attacks: {sleeves: ['stitch', 0], wool: ['tuft', 1], lint: ['patch', 0, 2], mending: ['needle', 2], purl: ['stitch', 1, 2], unravelled: ['tuft', 0]}});

    /* The Guest of Honor: a party that went on too long */
    shape('confetto', 'round', 7, (x, y) => ink(abs(x) + abs(y) - 3.4, spot(x, y, 1.1), x + y));
    shape('candle', 'long', 13, (x, y) => ink(min(box(x + 1.4, y, 4.2, 1.9), hypot((x - 4.4) * .7, y) - 1.5), line(x, y, -.6, 0, 1.2, 0) - 1, y, x < -1.6 && x > -5 ? abs(sin((x + y) * 1.2)) * 1.6 - .5 : 9));
    shape('streamer', 'crescent', 13, (x, y) => ink(abs(x - 1.7 * sin(y * .95)) - 1.5 + max(0, abs(y) - 5.4) * 2, spot(x, y, 1.2), y - 1));
    ring('blower', a => a < 1.2 && a > -2.9);
    shape('hat', 'plate', 11, (x, y) => ink(max(abs(y) - (5.4 - x) * .42, -x - 4.4), spot(x, y, 1.4), y, abs(x + 2.8) - .45));
    shape('cake', 'big', 19, (x, y) => ink(max(abs(y) - (x + 9) * .5, x - 6.6 - .5 * cos(y * 1.6)), max(spot(x, y, 2.3), -9), y, min(abs(x - 4) - .45, abs(x + 2.8) - .4)));
    family('b10', {colors: [MAGENTA, GOLD, IRIS], big: ['cake', 0], place: ['confetto', 1], attacks: {candles: ['candle', 2], balloons: ['streamer', 0], confetti: ['confetto', 0, 1], streamers: ['hat', 2, 0], horns: ['blower', 1], 'a slice each': ['hat', 1]}});

    /* The Main Attraction: plus and minus are a rule of its stage, so the light spot says which, and the two colors are those of the ring round the ship. */
    const sign = (name, means, size, edge, mark = () => 1) => { shape(`${name}+`, means, size, (x, y) => ink(edge(x, y), min(box(x, y, 2.6, .55), box(x, y, .55, 2.6)), y, mark(x, y))); shape(`${name}-`, means, size, (x, y) => ink(edge(x, y), box(x, y, 2.6, .55), y, mark(x, y))); };
    sign('spark', 'round', 11, (x, y) => hypot(x, y) - 3.7 - 1.1 * petals(x, y, 8));
    sign('nut', 'round', 11, (x, y) => max(abs(y), abs(x) * .87 + abs(y) * .5) - 4.5);
    sign('fuse', 'round', 11, (x, y) => min(box(x, y, 3.4, 3.4), box(x, y, 5, 1.6)));
    sign('lamp', 'round', 11, (x, y) => hypot(x, y) - 4.6, (x, y) => abs(hypot(x, y) - 3.7) - .3);
    sign('hoop', 'ring', 13, (x, y) => max(hypot(x, y) - 5.6, min(3.9 - hypot(x, y), hypot(x, y) - 2.6)), () => 1);
    sign('gong', 'big', 17, (x, y) => hypot(x, y) - 7.6, (x, y) => min(abs(hypot(x, y) - 5.8) - .45, abs(hypot(x, y) - 4) - .35));
    family('k2c', {signs: true, colors: ['#ff7c6c', '#6cb0ff'], big: ['gong', 0, 1], place: ['spark', 0, 1], attacks: {quarrel: ['spark', 0, 1], dancing: ['nut', 0, 1], bunting: ['lamp', 0, 1], wheels: ['nut', 0, 1], crossing: ['fuse', 0, 1], loadstones: ['lamp', 0, 1], 'second ring': ['hoop', 0, 1]}});

    /* The Stationmaster: what gets left on a platform */
    shape('steam', 'round', 7, (x, y) => ink(hypot(x, y) - 2.7 - .5 * petals(x, y, 5), spot(x, y), y));
    shape('suitcase', 'plate', 15, (x, y) => ink(min(box(x, y, 5, 3.4), max(abs(hypot(x + 5, y) - 1.7) - .6, x + 4.6)), spot(x, y, 1.4), y, abs(abs(x) - 2.9) - .45));
    shape('hand', 'long', 15, (x, y) => ink(min(line(x, y, -4, 0, 6.6, 0) - .95, abs(x - 1.6) * .7 + abs(y) - 2.9, max(hypot(x + 4.8, y) - 2.4, .8 - hypot(x + 4.8, y))), line(x, y, -.4, 0, 3, 0) - .9, y));
    ring('punch', undefined, (x, y) => max(abs(x), abs(y), (abs(x) + abs(y)) * .75));
    shape('cog', 'star', 11, (x, y) => ink(hypot(x, y) - (petals(x, y, 7) > 0 ? 5 : 3.7), spot(x, y, 1.5), y, abs(hypot(x, y) - 2.6) - .35));
    shape('watch', 'big', 19, (x, y) => ink(min(hypot(x, y - .6) - 7.2, box(x, y + 7.6, 1.4, 1.2)), spot(x, y, 2.2), y, min(abs(hypot(x, y - .6) - 5.6) - .4, hypot(x, y) > 2.4 && hypot(x, y) < 5 ? min(line(x, y, 0, 0, 0, -5) - .5, line(x, y, 0, 0, 4, 2.4) - .5) : 9)));
    family('stationmaster', {colors: [GOLD, CORAL, WHITE], big: ['watch', 0], place: ['cog', 0], attacks: {whistle: ['steam', 2], luggage: ['suitcase', 1], 'minute hand': ['hand', 0], returns: ['punch', 1, 0], 'not in service': ['cog', 1]}});

    /* The Weather House: both kinds of it */
    shape('sunlet', 'star', 11, (x, y) => ink(min(hypot(x, y) - 2.9, max(hypot(x, y) - 5.2, .72 - petals(x, y, 8))), spot(x, y, 1.4), y));
    shape('envelope', 'plate', 11, (x, y) => ink(box(x, y, 5.2, 3.5), spot(x, y - 1, 1.25), y - 2, abs(y - .4 + abs(x) * .72) - .42));
    shape('raindrop', 'long', 13, (x, y) => ink(min(hypot(x - 1.8, y) - 2.7, max(abs(y) - (x + 6) * .33, x - 2)), line(x, y, -.6, 0, 2.2, 0) - .95, y));
    shape('cloud', 'crescent', 13, (x, y) => ink(min(hypot(x - .6, y) - 3.1, hypot(x + 1, abs(y) - 3.2) - 2.5), spot(x, y, 1.4), y - 2));
    shape('umbrella', 'big', 17, (x, y) => ink(min(max(hypot(x, y - 1.4) - 7.6, y - 1.6 - .9 * abs(sin(x * .62))), box(x, y - 4, .95, 3.6), box(x - 1.6, y - 7, 1.6, .8)), spot(x, y + .4, 2.5), y - 1, y < 2 ? abs(abs(x) - 1.6 - (y + 6) * .38) - .4 : 1));
    family('bk1c', {colors: [IRIS, GOLD, PINK], big: ['umbrella', 2], place: ['raindrop', 0], attacks: {sun: ['sunlet', 1], airmail: ['envelope', 2], shower: ['raindrop', 0], 'cut-outs': ['cloud', 1], change: ['cloud', 0, 2], 'four winds': ['raindrop', 2]}});

    /* The Thirteenth Sign: what falls under the table */
    shape('strip', 'long', 15, (x, y) => ink(max(abs(y - 1.1 * sin(x * .8)) - 1.7, abs(x) - 6.4), line(x, y, -1.3, 0, 1.3, 0) - .95, y));
    shape('fold', 'plate', 11, (x, y) => ink(max(abs(y) - (5.6 - x) * .42, -x - 4.4 + abs(y) * .45), spot(x, y, 1.4), y, x < -1.4 ? abs(y) - .5 : abs(y - (5.6 - x) * .2) - .3 + (x < 1.8 ? 9 : 0)));
    shape('snip', 'crescent', 11, (x, y) => ink(max(sickle(x, y, 5.4, 6, 4.4), -abs(y) * .2 - 1), spot(x, y, 1.4), y));
    shape('phase', 'crescent', 13, (x, y) => ink(sickle(x, y, 6, 5.8, 4.4), spot(x, y, 1.3), 0, min(spot(x - 3.2, y + 2.4, .95), spot(x - 2.6, y - 3, .8))));
    shape('scrap', 'plate', 11, (x, y) => ink(max(abs(x * .92 + y * .35) - 4.4, abs(y - x * .22) - 3.7), spot(x, y, 1.4), y, abs(y - x * .22 - 2.4) - .4 + (abs(x) % 2 < 1 ? 0 : 9)));
    shape('cutstar', 'big', 19, (x, y) => ink(hypot(x, y) - 6.2 - 1.9 * petals(x, y, 5), spot(x, y, 2.4), y, min(abs(hypot(x, y) - 3.8 - 1.1 * petals(x, y, 5)) - .45, 9)));
    family('k2b', {colors: [ORANGE, PINK, WHITE], big: ['cutstar', 1], place: ['snip', 1], attacks: {strips: ['strip', 0], folding: ['fold', 2], snipping: ['snip', 0, 1], waning: ['phase', 2], flutter: ['scrap', 1, 0], 'let down': ['phase', 0]}});

    /* The Remainder: what comes out of a drawer that was never sorted */
    shape('nip', 'long', 13, (x, y) => ink(max(abs(y) - (5.8 - x) * .32, -x - 3.6, 1.1 - hypot(x + 4.4, y)), spot(x + .2, y, 1.4), y, abs(x + 1.8) - .35));
    shape('two cents', 'round', 11, (x, y) => ink(hypot(x, y) - 4, box(x, y, .9, 1.8), y, abs(hypot(x, y) - 2.9) - .3));
    shape('nought', 'plate', 13, (x, y) => ink(max(abs(x) - 3.4, abs(y) - 4.6, abs(x) + abs(y) - 6.6), spot(x, y, 1.4), y, abs(max(abs(x) - 1.6, abs(y) - 2.8)) - .4));
    shape('lit tile', 'plate', 11, (x, y) => ink(box(x, y, 3.6, 3.6), box(x, y, 1.3, 1.3), y, abs(x - y) < .6 && box(x, y, 2.6, 2.6) > -.7 ? 0 : 1));
    shape('one cartridge', 'big', 19, (x, y) => ink(min(box(x + 1, y, 6, 6.4), box(x - 6, y, 1.8, 4)), spot(x, y, 2.4), y, min(abs(box(x + 1, y, 3.8, 4)) - .45, x > 5 ? abs(abs(y) - 1.4) - .4 : 9)));
    family('k5a', {colors: [GOLD, PINK, WHITE], big: ['one cartridge', 1], place: ['lit tile', 2], attacks: {pinch: ['nip', 1], 'small change': ['two cents', 0], 'rolls over': ['nought', 2, 1]}});

    /* The House Next Door: what it says, what it sends, what it wants you to wipe your feet on */
    shape('rumor', 'plate', 11, (x, y) => ink(min(max(abs(x) - 4.7, abs(y + .8) - 3.3, abs(x) + abs(y + .8) - 6.8), max(abs(x + 2.2) - 1.4 + (y - 2) * .3, abs(y - 3.4) - 1.6)), spot(x, y + .6, 1.4), y));
    shape('spray', 'round', 9, (x, y) => ink(min(hypot(x, y) - 2.9, hypot(abs(x) - 3.2, abs(y) - 3.2) - 1.2), spot(x, y, 1.3), y));
    shape('leaflet', 'plate', 11, (x, y) => ink(max(abs(x) - 4.6, abs(y - x * .12) - 3.4), spot(x, y, 1.4), y, min(abs(x - 2.6), abs(x + 2.6)) - .4));
    shape('door', 'big', 17, (x, y) => ink(max(box(x, y, 5, 7.6), hypot(x, y + 2.6) - 5.4 + (y > -2.6 ? -9 : 0)), min(spot(x, y, 2.3), spot(x - 3.4, y - 3.4, .8)), y - 3, abs(max(abs(x) - 2.8, abs(abs(y) - 4.4) - 1.4)) - .4));
    family('neighbor', {colors: [PINK, WHITE, VIOLET], big: ['door', 0], place: ['leaflet', 1], attacks: {gossip: ['rumor', 0, 2], post: ['leaflet', 1], sprinkler: ['spray', 2], drapes: ['spray', 0], hedge: ['leaflet', 2]}});

    /* Good Posture: everything that was on the tray */
    shape('spoon', 'long', 15, (x, y) => ink(min(hypot((x - 3.4) / 1.3, y) - 2.6, line(x, y, -6, 0, 1, 0) - 1.1), min(spot(x - 3.2, y, 1.3), line(x, y, -1, 0, 1, 0) - .6), y));
    shape('lump', 'plate', 9, (x, y) => ink(box(x, y, 3.6, 3.6), spot(x, y, 1.4), y, abs(max(abs(x), abs(y)) - 2.9) - .3 + (y > 0 && x > 0 ? 0 : 9)));
    shape('cup', 'ring', 15, (x, y) => ink(min(hypot(x + 1, y) - 4.6, abs(hypot(x - 4.6, y) - 2) - .8), spot(x + 1, y, 1.4), y, abs(hypot(x + 1, y) - 3) - .4));
    shape('bowtie', 'plate', 11, (x, y) => ink(min(max(abs(y) - .9 - abs(x) * .6, abs(x) - 5), hypot(x, y) - 2.1), spot(x, y, 1.4), y, abs(abs(x) - 2.6) - .35));
    shape('teapot', 'big', 21, (x, y) => ink(min(hypot(x, (y - 1) * 1.1) - 6.2, hypot(x, y + 6.6) - 1.3, max(abs(y + (x - 5) * .8) - 1.4, abs(x - 6.6) - 1.9), abs(hypot(x + 6.2, y - .6) - 3) - .9), spot(x, y - .6, 2.4), y - 2, abs(y + 3.6) - .45 + (abs(x) < 5 ? 0 : 9)));
    family('k3c', {colors: [IRIS, CORAL, WHITE], big: ['teapot', 2], place: ['lump', 2], attacks: {spoons: ['spoon', 0], sugar: ['lump', 2], saucers: ['cup', 1], 'a small bow': ['bowtie', 0, 1], 'the good china': ['cup', 2], 'to your health': ['cup', 0]}});

    /* The Verger: the green has been to church */
    shape('cinder', 'star', 11, (x, y) => ink(hypot(x, y) - 3.6 - 1.7 * petals(x, y, 4), spot(x, y, 1.4), y));
    shape('leaf', 'plate', 11, (x, y) => ink(max(hypot(x, y - 3.4) - 6.2, hypot(x, y + 3.4) - 6.2), spot(x, y, 1.4), y, abs(y) - .35 + (abs(x) < 4 ? 0 : 9)));
    shape('acorn', 'round', 11, (x, y) => ink(min(max(hypot(x, y - .4) - 3.5, -.6 - y), max(hypot(x, y + .4) - 4.2, y + .2), box(x, y + 4, .8, 1)), spot(x, y, 1.4), y, abs(y + .4) - .4));
    shape('twig', 'long', 13, (x, y) => ink(min(line(x, y, -5, 0, 5, 0) - 1.2, line(x, y, -1.5, 0, 1.6, -2.8) - .9, line(x, y, -3.5, 0, -1, 2.8) - .9), line(x, y, -1.4, 0, 1.4, 0) - .9, y));
    shape('bell', 'big', 17, (x, y) => ink(min(max(abs(x) - 3.4 - max(0, y + 2) ** 2 * .055, -y - 6.6 + abs(x) * .4, y - 5), box(x, y - 5, 7, 1), hypot(x, y - 6.6) - 1.6, hypot(x, y + 7) - 1.1), spot(x, y, 2.3), y - 1, abs(y - 3.4) - .4));
    family('verger', {colors: [ORANGE, MAGENTA, GOLD], big: ['bell', 2], place: ['acorn', 2], attacks: {censer: ['cinder', 0], psalm: ['leaf', 1, 2], strew: ['acorn', 0], roots: ['twig', 1], prune: ['twig', 0]}});

    /* The Coats: out of the pockets, and what lives in there */
    shape('stud', 'round', 9, (x, y) => ink(hypot(x, y) - 4.2, spot(x, y, 1.4), x + y, abs(hypot(x, y) - 2.7) - .4));
    shape('mite', 'star', 11, (x, y) => ink(min(max(abs(y) - 5, x - 1.6 + abs(y) * .35, -x - 1.4 - abs(y) * .5), line(x, y, -2.4, 0, 3, 0) - 1.6), spot(x, y, 1.3), y));
    shape('hanger', 'crescent', 23, (x, y) => ink(min(abs(max(abs(y) - 5 + (x - 1) * 1.05, -x - 2.4)) - .95, abs(hypot(x - 6, y - .8) - 1.3) - .7, hypot(x, y) - 2), spot(x, y, 1.3), y));
    shape('finger', 'long', 13, (x, y) => ink(min(line(x, y, -4.4, 0, 3.6, 0) - 1.9, box(x + 4, y, 1.2, 2.6)), line(x, y, -.8, 0, 1.6, 0) - 1, y, abs(x + 2.4) - .35));
    shape('pocket', 'big', 17, (x, y) => ink(max(abs(x) - 6.4, -y - 7, y - 4 - (6.4 - abs(x)) * .5), spot(x, y - .6, 2.3), y - 2, abs(y + 2.8 - (6.4 - abs(x)) * .3) - .45));
    family('coats', {colors: [GOLD, CORAL, IRIS], big: ['pocket', 1], place: ['stud', 0], attacks: {buttons: ['stud', 0, 1], moths: ['mite', 2], scarf: ['stud', 1], reach: ['finger', 2], hangers: ['hanger', 0], 'the whole rail': ['finger', 0]}});

    /* The Portraitist: what is in the trays, and what was looking when it clicked */
    shape('glance', 'plate', 13, (x, y) => ink(max(hypot(x, y - 3.2) - 6.4, hypot(x, y + 3.2) - 6.4), spot(x, y, 1.4), y, abs(hypot(x, y) - 2.4) - .4));
    shape('mote', 'star', 9, (x, y) => ink(hypot(x, y) - 2.9 - 1.1 * petals(x, y, 5), spot(x, y, 1.3), y));
    shape('print', 'plate', 13, (x, y) => ink(box(x, y, 4.6, 3.8), spot(x, y, 1.4), y, abs(box(x, y, 3.2, 2.4)) - .35));
    shape('developer', 'round', 9, (x, y) => ink(min(hypot(x, y - .6) - 3.1, max(abs(x) - (y + 5) * .6, y - .5, -y - 4.6)), spot(x, y, 1.3), y));
    shape('iris', 'big', 17, (x, y) => ink(hypot(x, y) - 7.4, spot(x, y, 2.4), 0, min(abs(hypot(x, y) - 6.2) - .4, max(abs(sin(atan2(y, x) * 3 + hypot(x, y) * .32)) * hypot(x, y) - .8, 3 - hypot(x, y)))));
    family('b11', {colors: [VIOLET, WHITE, LIME], big: ['iris', 0], place: ['developer', 1], attacks: {glances: ['glance', 0], 'nobody move': ['print', 1], dust: ['mote', 2], retouched: ['print', 0, 1]}});

    /* The Other Half: half of everything */
    shape('wink', 'crescent', 13, (x, y) => ink(sickle(x, y, 6, 6.6, 4.9), spot(x, y, 1.4), y, abs(hypot(x, y) - 4.3) - .4 + (x > 1 ? 0 : 9)));
    shape('halfmask', 'plate', 13, (x, y) => ink(max(hypot(x + 1.6, y) - 5.4, -x - 2.4), spot(x, y, 1.4), y, min(hypot(x - .2, y + 2.8) - .8, hypot(x - .2, y - 2.8) - .8)));
    shape('shard', 'plate', 13, (x, y) => ink(max(abs(y) - (5.4 - x) * .42, -x - 3 + y * .5), spot(x, y, 1.4), y, abs(y + .6 - x * .3) - .3 + (x > 1.6 ? 0 : 9)));
    shape('sliver', 'long', 13, (x, y) => ink(max(abs(y) - (5.6 - abs(x)) * .46, abs(x) - 5.6), line(x, y, -1.3, 0, 1.3, 0) - .9, y));
    shape('handmirror', 'big', 21, (x, y) => ink(min(hypot(x, y + 1.4) - 6.2, box(x, y - 7, 1.3, 2.6)), spot(x, y, 2.3), y, min(abs(hypot(x, y + 1.4) - 4.6) - .4, abs(y - 5.2) - .4)));
    family('b12', {colors: [MAGENTA, GOLD, WHITE], big: ['handmirror', 1], place: ['sliver', 2], attacks: {winks: ['wink', 0], likewise: ['shard', 2], seam: ['sliver', 1], petals: ['shard', 0, 1], 'one of us': ['halfmask', 0], folded: ['sliver', 0]}});

    /* The mini bosses of the longer stages. They fire while they move, so all but the first have one name for it: none. */
    const small = (boss, name, means, size, draw, colors, attack = 'none') => { shape(name, means, size, draw); family(boss, {colors, attacks: {[attack]: colors.length > 1 ? [name, 0, 1] : [name, 0]}}); };
    small('urchin', 'prickle', 'round', 11, (x, y) => ink(hypot(x, y) - 2.9 - 2 * max(0, petals(x, y, 6)) ** 2, spot(x, y), y), [PINK, VIOLET], 'shed');
    small('bell', 'ember', 'round', 11, (x, y) => ink(max(hypot(x - .5, y) - 2.8, abs(y) - (x + 4.4) * .62), spot(x - .2, y, 1.3), y), [GOLD, ORANGE]);
    small('eel', 'joint', 'round', 11, (x, y) => ink(min(hypot(x - 1.8, y) - 2.6, hypot(x + 2.6, y) - 1.7), spot(x - .4, y, 1.4), y, abs(x + .9) - .35 + (hypot(x, y) < 1.6 ? 9 : 0)), [LIME, WHITE]);
    small('lanterns', 'wick', 'round', 11, (x, y) => ink(max(box(x, y, 3.4, 3), hypot(x, y) - 3.9), spot(x, y), y, abs(abs(x) - 2.3) - .4), [ORANGE, GOLD]);
    small('clam', 'grain', 'round', 9, (x, y) => ink(max(abs(x) * .9 + abs(y) * .5, abs(y) * 1.05) - 3.2, spot(x, y, 1.4), x + y), [WHITE, IRIS]);
    small('jack', 'jingle', 'round', 11, (x, y) => ink(min(hypot(x - .3, y) - 3.7, hypot(x + 4, y) - 1.1), spot(x, y - .2, 1.4), y, max(abs(y) - .4, 1.8 - x)), [GOLD, CORAL]);
    small('metronome', 'tock', 'plate', 11, (x, y) => ink(max(abs(y) - (4.6 - x) * .42, abs(x) - 3.8), spot(x, y), y, abs(x + 2.6) - .4), [CORAL, GOLD]);
    small('wheel', 'bulb', 'round', 11, (x, y) => ink(min(hypot(x - .5, y) - 3.4, box(x + 3.6, y, 1.4, 1.5)), spot(x, y, 1.4), y, abs(x + 3.4) - .35), [PINK, GOLD]);
    small('stilts', 'sole', 'plate', 13, (x, y) => ink(min(hypot(x - .9, y) - 2.3, hypot(x + 3, y) - 1.5, line(x, y, -2, 0, 1, 0) - 1.3), spot(x - .2, y, 1.3), y, abs(x + 1.9) - .3), [ORANGE, IRIS]);
    small('pen', 'blot', 'round', 11, (x, y) => ink(min(hypot(x, y) - 2.9 - .7 * cos(atan2(y, x) * 5), hypot(x + 4.2, y - 1.6) - 1.1), spot(x, y, 1.3), x + y), [IRIS, WHITE]);
    small('partners', 'bow', 'plate', 13, (x, y) => ink(min(max(abs(y) - .9 - abs(x) * .6, abs(x) - 4.6), hypot(x, y) - 2), spot(x, y, 1.4), y), [PINK, IRIS]); // a bow tie
    small('stamp', 'inkdrop', 'round', 11, (x, y) => ink(max(hypot(x - 1.1, y) - 3.1, x > 1 ? -9 : abs(y) - (x + 5) * .5) , spot(x - .2, y, 1.3), y), [CORAL, WHITE]);
    small('worm', 'bite', 'round', 11, (x, y) => ink(max(hypot(x, y) - 3.8, 1.6 - hypot(x - 3.4, y - 2.6)), spot(x + .3, y + .2, 1.4), y), [GOLD, CORAL]);
    small('can', 'splash', 'long', 11, (x, y) => ink(max(hypot(x - .8, y) - 3.5, x > .8 ? -9 : abs(y) - (x + 5.4) * .56), spot(x - .6, y, 1.4), y, abs(hypot(x - .8, y) - 2.4) - .35 + (y > -.6 ? 9 : 0)), [IRIS, WHITE]);
    small('snail', 'whorl', 'round', 11, (x, y) => ink(hypot(x, y) - 4, spot(x + .3, y, 1.3), y, abs(sin((hypot(x, y) * 1.5 - atan2(y, x)) / 2)) * 1.4 - .45), [GOLD, PINK]);
    small('trio', 'seed', 'long', 11, (x, y) => ink(max(hypot(x, y + 2.6) - 5.4, hypot(x, y - 2.6) - 5.4), spot(x, y, 1.3), y, abs(y) - .3 + (x < -1.4 ? 0 : 9)), [LIME, PINK]);
    small('crow', 'straw', 'long', 11, (x, y) => ink(min(line(x, y, -4, 0, 4, 0) - 1.4, line(x, y, -4.2, -1.8, -1, 0) - .7, line(x, y, -4.2, 1.8, -1, 0) - .7), line(x, y, -1, 0, 1.4, 0) - .9, y), [GOLD, ORANGE]);
    small('candles', 'drip', 'long', 11, (x, y) => ink(min(hypot(x - 1.2, y) - 2.9, line(x, y, -4, 0, 1, 0) - 1.1), spot(x - .6, y, 1.4), y), [WHITE, GOLD]);
    small('lift', 'floorkey', 'plate', 11, (x, y) => ink(max(box(x, y, 3.6, 3.6), abs(x) + abs(y) - 5.8), spot(x, y, 1.3), y, abs(box(x, y, 2.6, 2.6)) - .35), [GOLD, IRIS]);
    small('slinky', 'turn', 'round', 11, (x, y) => ink(hypot(x * 1.25, y) - 4.2, spot(x, y, 1.3), y, abs(abs(x) - 1.9) - .35), [IRIS, PINK]);
    small('organ', 'eighth', 'round', 13, (x, y) => ink(min(hypot(x + .2, y) - 2.9, line(x, y, .4, 2.4, 4.6, 2.4) - .8, line(x, y, 4.4, 2.4, 3.2, .2) - .8), spot(x + .1, y, 1.4), y), [WHITE, GOLD]);
    small('gargoyle', 'gravel', 'round', 11, (x, y) => ink(max(abs(x) * .92 + abs(y) * .42, abs(y) * .95 + abs(x) * .3, abs(x + y) * .82) - 3.5, spot(x, y, 1.4), y - x * .3), [WHITE, LIME]);
    small('scissors', 'offcut', 'plate', 11, (x, y) => ink(max(-x - 3.2, abs(y) - (4.4 - x) * .46), spot(x + .2, y, 1.4), y, abs(x + 2.2) - .35), [WHITE, PINK]);
    small('cushion', 'hatpin', 'long', 13, (x, y) => ink(min(line(x, y, -3.4, 0, 5, 0) - 1.2, hypot(x + 3.8, y) - 2.1), line(x, y, -1, 0, 1.6, 0) - .8, y), [WHITE, PINK]);
    small('zipper', 'link', 'plate', 11, (x, y) => ink(min(box(x - 1.4, y, 2.5, 1.8), box(x + 2, y, 1.6, 3)), spot(x, y, 1.3), y), [GOLD, PINK]);
    small('spool', 'thread', 'long', 11, (x, y) => ink(abs(y - 1.1 * sin(x * .9)) - 1.7 + max(0, abs(x) - 4) * 2, spot(x, y * .9, 1.3), y - 1.1 * sin(x * .9)), [LIME, WHITE]);
    small('spot', 'filament', 'round', 11, (x, y) => ink(min(hypot(x - .6, y) - 3.4, box(x + 3.2, y, 1.4, 1.7)), spot(x - .4, y, 1.4), y, abs(abs(x - .6) + abs(y) - 2.8) - .3), [WHITE, GOLD]);
    small('bags', 'sandlump', 'round', 11, (x, y) => ink(hypot(x, y) - 3.3 - .6 * cos(atan2(y, x) * 3 + 1), spot(x, y, 1.3), y, hypot(x - 2, y + 1.6) - .6), [ORANGE, WHITE]);
    small('puppet', 'joinpeg', 'long', 11, (x, y) => ink(min(line(x, y, -3.4, 0, 3.4, 0) - 1.5, hypot(x - 3.2, y) - 2.1), line(x, y, -1, 0, 1.4, 0) - .9, y), [PINK, GOLD]);
    small('cuckoo', 'numeral', 'plate', 11, (x, y) => ink(min(line(x, y, -2.6, -3, 2.6, 3), line(x, y, 2.6, -3, -2.6, 3)) - 1.5, spot(x, y, 1.3), y), [GOLD, WHITE]);
    small('umbrella', 'rimdrop', 'long', 11, (x, y) => ink(max(hypot(x - 1, y) - 3, x > 1 ? -9 : abs(y) - (x + 5) * .5), spot(x - .5, y, 1.4), y), [IRIS, PINK]);
    small('cloche', 'garnish', 'round', 11, (x, y) => ink(hypot(x, y) - 3.7, spot(x + .2, y + .2, 1.5), x + y, abs(hypot(x - 1.6, y - 1.6) - 3.4) - .35), [LIME, WHITE]);
    small('dolls', 'rosette', 'round', 11, (x, y) => ink(hypot(x, y) - 3 - 1.1 * petals(x, y, 4), spot(x, y, 1.4), y, abs(hypot(x, y) - 2.2) - .3), [PINK, LIME]);
    small('teeth', 'molar', 'plate', 11, (x, y) => ink(max(box(x, y, 3.7, 3.7), abs(x) + abs(y) - 5.8), spot(x, y, 1.4), y, abs(max(abs(x), abs(y)) - 2.5) - .3), [WHITE, PINK]);
    small('pill', 'granule', 'round', 11, (x, y) => ink(hypot(x * .9, y * 1.15) - 3.7, spot(x, y, 1.3), y, abs(x) - .4 + (abs(y) < 1.5 ? 9 : 0)), [CORAL, WHITE]);
    small('gum', 'gumdrop', 'round', 11, (x, y) => ink(max(hypot(x, y + .8) - 4, y - 2.8), spot(x, y, 1.4), y + .4, hypot(x + 2, y + 2) - .7), [PINK, IRIS]);
    small('tail', 'scute', 'plate', 11, (x, y) => ink(max(abs(y) - 3.4 + max(0, x) * .7, -x - 3 + abs(y) * .4), spot(x, y, 1.3), y, abs(x + 1.8 - abs(y) * .4) - .3), [LIME, GOLD]);

    /* The small bosses of the later worlds. */
    small('pelican', 'herring', 'long', 13, (x, y) => ink(min(hypot((x - 1) * .72, y) - 2.7, max(abs(y) - 1 - (-x - 3) * .9, x + 2.4, -x - 5.4)), spot(x - .4, y, 1.4), y, hypot(x - 3.4, y + .8) - .5), [WHITE, CORAL]);
    small('giraffe', 'sugarcube', 'plate', 11, (x, y) => ink(max(box(x, y, 3.3, 3.3), abs(x) + abs(y) - 6), spot(x, y, 1.4), y, abs(x + y + 3.4) - .4), [PINK, WHITE]);
    small('meerkats', 'stub', 'plate', 11, (x, y) => ink(max(box(x, y, 4.3, 2.9), 1.4 - hypot(x + .4, abs(y) - 3.2)), spot(x + .3, y, 1.3), y, abs(x - 2.4) - .35), [IRIS, GOLD]);
    small('flamingo', 'puff', 'round', 11, (x, y) => ink(min(hypot(x - 1.4, y) - 2.7, hypot(x + 1.6, y - 1.4) - 2.2, hypot(x + 1.6, y + 1.7) - 1.8), spot(x - .2, y, 1.3), y), [WHITE, PINK]);
    small('bucket', 'sandal', 'long', 13, (x, y) => ink(max(hypot(x * .62, y) - 2.9, 1.9 - hypot(x + .8, abs(y) - 3.6)), spot(x - .2, y, 1.3), y, abs(abs(y) * 1.1 + x - 3.4) - .4 + (x > .6 ? 0 : 9)), [GOLD, IRIS]);
    small('heron', 'score', 'plate', 11, (x, y) => ink(max(box(x, y, 3.5, 3.9), abs(x) + abs(y) - 6.6), spot(x, y, 1.4), y, abs(y - 2.4) - .4 + (abs(x) < 2.3 ? 0 : 9)), [CORAL, WHITE]);
    small('whisk', 'peak', 'round', 11, (x, y) => ink(max(hypot(x + .8, y) - 3.6, x > -.8 ? abs(y) - (4.8 - x) * .62 : -9), spot(x, y, 1.4), y, abs(hypot(x + .6, y - .6) - 2.6) - .3 + (y > 1 && x < 1 ? 0 : 9)), [WHITE, GOLD]);
    small('lobster', 'gravy', 'long', 11, (x, y) => ink(min(hypot(x - 1.4, y) - 2.9, hypot(x + 2.6, y + .8) - 1.7), spot(x - .6, y, 1.3), y, hypot(x - 2.6, y + 1.2) - .6), [ORANGE, GOLD]);
    small('dishes', 'saucerlet', 'plate', 11, (x, y) => ink(hypot(x * 1.1, y) - 4.2, spot(x, y, 1.4), y, abs(hypot(x * 1.1, y) - 2.7) - .35), [PINK, WHITE]);
    small('easel', 'dablet', 'long', 11, (x, y) => ink(min(hypot(x - 1.6, y) - 2.8, max(abs(y + .4 * sin(x * 2)) - 1.7, abs(x + 1.6) - 3)), spot(x - .5, y, 1.4), y), [CORAL, GOLD]);
    small('tube', 'squiggle', 'long', 11, (x, y) => ink(hypot(x - 1.5 * 0, y - 1.3 * sin(x * 1.1)) - (4.3 - abs(x) * .3) + abs(x) * .62, spot(x, y - 1.1 * sin(x * 1.1), 1.3), y), [PINK, IRIS]);
    small('fruit', 'grape', 'round', 11, (x, y) => ink(hypot(x, y) - 3.6, spot(x + .4, y + .4, 1.3), y, max(abs(y + x * .2) - .4, 1.9 - x)), [LIME, PINK]);
    small('mittens', 'crossstitch', 'star', 11, (x, y) => ink(min(line(x, y, -3, -2.6, 3, 2.6), line(x, y, -3, 2.6, 3, -2.6)) - 1.35, spot(x, y, 1.4), y), [GOLD, WHITE]);
    small('sheep', 'tuftlet', 'round', 11, (x, y) => ink(hypot(x, y) - 3 - .9 * abs(sin(atan2(y, x) * 2.5)), spot(x, y, 1.3), y, abs(hypot(x - .8, y - .8) - 2.2) - .3 + (x + y > 1.6 ? 0 : 9)), [WHITE, IRIS]);
    small('cat', 'yarnend', 'round', 13, (x, y) => ink(min(hypot(x - .8, y) - 3.4, line(x, y, -6, 1.6, -2, 2.6) - .8), spot(x - .6, y, 1.4), y, abs(x * .7 - y * .7 - 1.9) - .35), [PINK, GOLD]);
    small('chameleon', 'tootle', 'round', 11, (x, y) => ink(hypot(x, y) - 4, spot(x, y, 1.3), y, abs(hypot(x, y) - 2.6) - .4), [GOLD, MAGENTA]);
    small('cake', 'slice', 'plate', 13, (x, y) => ink(max(abs(y) - (5.2 - x) * .4, -x - 3.8), spot(x + .6, y, 1.4), y, abs(x + 2.4) - .4), [PINK, WHITE]);
    small('chair', 'rivetlet', 'round', 11, (x, y) => ink(max(hypot(x, y) - 3.8, abs(y) - 3.2), spot(x, y, 1.4), y, abs(abs(y) - 2.2) - .35 + (abs(x) < 2 ? 0 : 9)), [ORANGE, WHITE]);
    small('seesaw', 'peanutlet', 'long', 13, (x, y) => ink(min(hypot(x - 2, y) - 2.7, hypot(x + 2.2, y) - 2.4), spot(x, y, 1.4), y, abs(abs(x) - 3) - .3 + (abs(y) < 1.3 ? 0 : 9)), [GOLD, ORANGE]);
    small('bumpers', 'hexnut', 'plate', 11, (x, y) => ink(max(abs(y) - 3.5, abs(x) * .87 + abs(y) * .5 - 3.7), spot(x, y, 1.4), y, abs(hypot(x, y) - 2.4) - .3), [WHITE, CORAL]);
    small('ducks', 'ducklet', 'round', 13, (x, y) => ink(min(hypot(x + .8, y * 1.1) - 3.1, hypot(x - 2.6, y + 1.6) - 1.9, max(abs(y + 1.4) - .8, abs(x - 4.8) - 1.1)), spot(x + .2, y, 1.3), y, hypot(x - 3, y + 2) - .5), [GOLD, WHITE]);
    small('turnstile', 'penny', 'round', 11, (x, y) => ink(hypot(x, y) - 3.9, spot(x, y, 1.4), y, min(abs(hypot(x, y) - 2.9) - .3, 9)), [ORANGE, GOLD]);
    small('runner', 'coffee', 'long', 11, (x, y) => ink(min(max(hypot(x - 1.2, y) - 2.9, 0 - 9), hypot(x + 3, y - .6) - 1.3, hypot(x + 1.4, y + .3) - 1.9), spot(x - .4, y, 1.3), y, hypot(x - 2.2, y + 1.4) - .5), [CORAL, WHITE]);
    small('hammock', 'zee', 'plate', 11, (x, y) => ink(min(box(x, abs(y) - 2.6, 3.2, 1.1), line(x, y, 2.4, -2.4, -2.4, 2.4) - 1.2), spot(x, y, 1.4), y), [IRIS, WHITE]);
    small('cloudlet', 'drizzle', 'long', 11, (x, y) => ink(max(hypot(x - 1.3, y) - 2.8, x > 1.3 ? -9 : abs(y) - (x + 5.4) * .42), spot(x - .8, y, 1.4), y, abs(x + 1.8) - .3), [PINK, WHITE]);
    small('rooster', 'quill', 'long', 13, (x, y) => ink(max(hypot(x, y + 3.6) - 5.9, hypot(x, y - 3.6) - 5.9), line(x, y, -1.4, 0, 2, 0) - .9, y, abs(x + 2.8 + abs(y) * .6) - .35), [CORAL, GOLD]);
    small('press', 'fallen', 'round', 11, (x, y) => ink(hypot(x, y) - 2.7 - 1.3 * max(0, petals(x, y, 5)), spot(x, y, 1.4), y), [MAGENTA, GOLD]);
    small('twins', 'sniplet', 'plate', 11, (x, y) => ink(min(max(abs(x) + abs(y) - 4.4, 0 - 9), box(x, y, 1.4, 3.9)), spot(x, y, 1.3), y, abs(abs(x) + abs(y) - 2.9) - .3), [IRIS, PINK]);
    small('whale', 'asterism', 'star', 13, (x, y) => ink(min(hypot(x, y) - 2, max(min(abs(x), abs(y)) - 1.2 + max(abs(x), abs(y)) * .2, max(abs(x), abs(y)) - 5)), spot(x, y, 1.4), y), [WHITE, GOLD]);
    small('rocker', 'horseshoe', 'crescent', 13, (x, y) => ink(max(hypot(x, y) - 4.6, 1.7 - hypot(x + 3.4, y), abs(y) - 3.9), spot(x - .4, y, 1.5), y, abs(hypot(x, y) - 3.2) - .35 + (x > 1 ? 0 : 9)), [PINK, IRIS]);
    small('poodle', 'clipping', 'round', 11, (x, y) => ink(hypot(x, y) - 3.1 - .8 * sin(atan2(y, x) * 6), spot(x, y, 1.4), y), [LIME, WHITE]);
    small('phone', 'digit', 'round', 11, (x, y) => ink(hypot(x, y) - 3.8, spot(x, y, 1.3), y, min(abs(x - y) - .4 + (hypot(x, y) > 2 && hypot(x, y) < 3 ? 0 : 9), 9)), [CORAL, GOLD]);
    small('mailbox', 'flyer', 'plate', 13, (x, y) => ink(box(x, y, 4.6, 3), spot(x + .2, y, 1.3), y, abs(abs(y) * 1.2 - x + .2 - 2) - .35 + (x > .8 ? 0 : 9)), [WHITE, MAGENTA]);
    small('level', 'bubble', 'round', 11, (x, y) => ink(hypot(x, y) - 3.9, spot(x, y, 1.4), y, abs(hypot(x, y) - 2.7) - .3 + (x < 0 && y < 0 ? 0 : 9)), [LIME, GOLD]);
    small('hourglass', 'sandgrain', 'round', 9, (x, y) => ink(max(abs(x) + abs(y) * .6, abs(y) * 1.1 + abs(x) * .3) - 3.4, spot(x, y, 1.4), y - x * .4), [GOLD, WHITE]);
    small('sofa', 'castor', 'round', 11, (x, y) => ink(min(hypot(x - .6, y) - 3.2, box(x + 3, y, 1.5, 1.2)), spot(x - .4, y, 1.3), y, abs(hypot(x - .6, y) - 2.2) - .3), [PINK, GOLD]);
    small('skep', 'bumble', 'long', 13, (x, y) => ink(min(hypot(x * .8, y) - 3, hypot(x + 1, abs(y) - 2.7) - 1.5), spot(x, y, 1.3), y, abs(abs(x) - 2.1) - .4), [ORANGE, WHITE]);
    small('goat', 'bud', 'long', 11, (x, y) => ink(min(hypot(x - 1.2, y) - 2.8, max(abs(x + 2.4) - 2, abs(y) - 1.2 - (x + 4.4) * .3)), spot(x - .6, y, 1.4), y, abs(y) - .35 + (x > 2 ? 0 : 9)), [MAGENTA, LIME]);
    small('tortoise', 'clapper', 'long', 13, (x, y) => ink(min(hypot(x - 2, y) - 2.6, line(x, y, -4.6, 0, 1, 0) - 1.2), spot(x - .4, y, 1.4), y, abs(x + 3) - .35), [GOLD, WHITE]);
    small('mop', 'suds', 'round', 11, (x, y) => ink(min(hypot(x, y) - 2.9, hypot(x - 3, y + 2) - 1.4, hypot(x + 2.6, y - 2.4) - 1.3), spot(x, y, 1.4), y, abs(hypot(x, y) - 2.2) - .25 + (x < 0 ? 0 : 9)), [WHITE, PINK]);
    small('lights', 'filbert', 'long', 11, (x, y) => ink(max(hypot(x - .8, y) - 3.2, x > .8 ? abs(y) - (5.2 - x) * .7 : -9), spot(x - .6, y, 1.4), y, abs(x + 1.7) - .35), [CORAL, GOLD]);
    small('coins', 'nickel', 'round', 13, (x, y) => ink(hypot(x * .8, y) - 3.5, spot(x, y, 1.4), y, abs(hypot(x * .8, y) - 2.5) - .3), [WHITE, GOLD]);
    small('offbyone', 'prong', 'long', 13, (x, y) => ink(min(line(x, y, -4, 1, 5, 0) - 1.4 + x * .1, line(x, y, -1, 0, 1.6, -3.4) - 1), spot(x + 1, y - .4, 1.3), y), [WHITE, CORAL]);
    small('wireframe', 'vertex', 'plate', 11, (x, y) => ink(abs(x) * .9 + abs(y) - 4.4, spot(x, y, 1.4), y, abs(abs(x) * .9 + abs(y) - 3) - .3), [PINK, GOLD]);
    small('ironing', 'steamlet', 'crescent', 13, (x, y) => ink(sickle(x, y, 5, 4.6, 3.4), spot(x - .6, y, 1.5), y), [WHITE, ORANGE]);
    small('strip', 'printlet', 'plate', 11, (x, y) => ink(box(x, y, 3.8, 3.8), spot(x, y, 1.4), y, abs(box(x, y, 2.5, 2.5)) - .35), [PINK, GOLD]);
    small('slides', 'dia', 'plate', 11, (x, y) => ink(max(box(x, y, 4.1, 3.6), abs(x) + abs(y) - 6.8), box(x, y, 1.6, 1.2), y, abs(box(x, y, 2.4, 2)) - .3), [GOLD, WHITE]);
    small('screen', 'buttonlet', 'round', 11, (x, y) => ink(hypot(x, y) - 3.9, spot(x, y, 1), y, hypot(abs(x) - 2, abs(y) - 0) - .6), [CORAL, PINK]);
    small('taps', 'cleat', 'crescent', 11, (x, y) => ink(max(hypot(x, y) - 4, 1.5 - hypot(x + 4, y)), spot(x - .2, y, 1.4), y, hypot(x - 1.6, abs(y) - 2.2) - .5), [WHITE, CORAL]);
    small('tandem', 'sprocket', 'round', 13, (x, y) => ink(hypot(x, y) - 3.6 - .8 * (cos(atan2(y, x) * 8) > .1 ? 1 : 0), spot(x, y, 1.4), y, abs(hypot(x, y) - 2.4) - .3), [GOLD, PINK]);
    small('royal', 'pip', 'plate', 13, (x, y) => ink(min(hypot(x + .6, abs(y) - 1.7) - 2, max(abs(y) - (4.6 - x) * .62, -x - .6)), spot(x + .2, y, 1.4), y), [MAGENTA, WHITE]);
    small('clapper', 'stripe', 'plate', 13, (x, y) => ink(max(abs(y) - 2.4, abs(x - y * .8) - 4), spot(x, y, 1.3), y, abs(abs(x - y * .8) - 2.6) - .4), [GOLD, WHITE]);
    small('gramophone', 'needlelet', 'long', 13, (x, y) => ink(max(abs(y) - (5.6 - x) * .3, -x - 4.6), line(x, y, -1.4, 0, 2, 0) - .9, y, abs(x + 3) - .35), [CORAL, WHITE]);
    small('hats', 'tag', 'plate', 13, (x, y) => ink(max(box(x, y, 4.4, 2.9), x - 6.4 + abs(y), .9 - hypot(x - 3, y)), spot(x + .6, y, 1.3), y), [PINK, GOLD]);
});

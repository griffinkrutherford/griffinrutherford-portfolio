/*
 * Music for worlds that have no recording of their own yet: an existing one, treated so that it feels like another place.
 * One line per world. The name is what a recording of its own would be called: 'maze/<art>' or 'void/<cue>', and
 * 'maze/<art>-boss' for a boss that should not sound like the others. When the real recording comes, take the line out.
 *
 *   file    a recording from js/arcade-sound-list.js, of either game, never a last boss's
 *   speed   1 is as recorded; slower is lower too. Kaleidovoid ignores it: there the world's own bpm decides, 0.6 to 1.6 times the recording's
 *   back    true turns the tape round. In Kaleidovoid it is then no longer on the beat
 *   low     nothing above so many hertz: 500 is the next room, 1500 is under water
 *   high    nothing below so many hertz: 500 is a small radio, 1500 is a toy
 *   echo    0 to 0.7: how much of it comes back, three quarters of a beat later
 *   delay   seconds until it does, where three quarters of a beat is wrong
 *   drums   true leaves only the thump and the ticking, without the tune
 *   loud    1 is as recorded; a narrow sound may need up to 2
 */
(function (root, made) {
    if (typeof module === 'object' && module.exports) module.exports = made; else root.ArcadeTreatments = made;
})(typeof self !== 'undefined' ? self : this, {
    /* The small bosses, each a recording their world has loaded anyway, and on its beat (Prickles, the very first, has one of his own); only Long Story runs backwards. */
    'void/mini-bell': {file: 'void/w1', low: 800, echo: 0.5, loud: 1.4}, // through the wall of the room next door
    'void/mini-eel': {file: 'void/w1', back: true, low: 2400, echo: 0.35},
    'void/mini-lanterns': {file: 'void/w1', high: 500, low: 2600, echo: 0.3, loud: 1.4}, // a band at the end of the street
    'void/mini-clam': {file: 'void/boss', low: 650, loud: 1.5}, // behind the door
    'void/mini-jack': {file: 'void/w2', high: 1100, echo: 0.1, loud: 1.8}, // a musical box
    'void/mini-metronome': {file: 'void/w2', drums: true, echo: 0.2, loud: 1.4},
    'void/mini-wheel': {file: 'void/w2', high: 400, low: 2600, echo: 0.4, loud: 1.4},
    'void/mini-stilts': {file: 'void/boss', low: 1800, echo: 0.5}, // from far below
    'void/mini-pen': {file: 'void/w3', high: 800, echo: 0.12, loud: 1.6},
    'void/mini-partners': {file: 'void/w3', low: 1700, echo: 0.45}, // the ballroom, from the terrace
    'void/mini-stamp': {file: 'void/boss', drums: true, echo: 0.3, loud: 1.3},
    'void/mini-worm': {file: 'void/boss', low: 1000, echo: 0.35, loud: 1.4},
    'void/mini-can': {file: 'void/w4', high: 450, echo: 0.2, loud: 1.4}, // a radio on the potting bench
    'void/mini-snail': {file: 'void/w4', low: 900, echo: 0.55, loud: 1.4},
    'void/mini-trio': {file: 'void/w4', low: 1500, high: 200, echo: 0.3, loud: 1.3}, // through the glass
    'void/mini-crow': {file: 'void/boss', high: 380, low: 2200, echo: 0.4, loud: 1.4}, // over the field
    'void/mini-candles': {file: 'void/w5', low: 750, echo: 0.6, loud: 1.4}, // the church, from the vault
    'void/mini-lift': {file: 'void/w5', high: 700, low: 3000, echo: 0.15, loud: 1.6}, // the loudspeaker in the ceiling of the lift
    'void/mini-slinky': {file: 'void/w5', drums: true, echo: 0.45, loud: 1.4}, // step by step
    'void/mini-organ': {file: 'void/w5', high: 250, echo: 0.6, loud: 1.2},
    'void/mini-gargoyle': {file: 'void/boss', low: 800, echo: 0.55, loud: 1.4}, // what is played below the roof
    'void/mini-scissors': {file: 'void/w6', high: 900, echo: 0.1, loud: 1.6},
    'void/mini-cushion': {file: 'void/w6', low: 800, echo: 0.15, loud: 1.4}, // in the drawer
    'void/mini-zipper': {file: 'void/w6', drums: true, echo: 0.12, loud: 1.4},
    'void/mini-spool': {file: 'void/boss', high: 600, low: 3200, echo: 0.2, loud: 1.4},
    'void/mini-spot': {file: 'void/w7', high: 350, low: 3400, echo: 0.35, loud: 1.3},
    'void/mini-bags': {file: 'void/w7', low: 850, echo: 0.4, loud: 1.4}, // the orchestra, from up in the flies
    'void/mini-puppet': {file: 'void/w7', high: 1100, echo: 0.15, loud: 1.7}, // a barrel organ
    'void/mini-cuckoo': {file: 'void/w8', drums: true, echo: 0.1, loud: 1.4}, // clockwork
    'void/mini-umbrella': {file: 'void/w8', low: 1100, echo: 0.5, loud: 1.4}, // behind the wet window
    'void/mini-cloche': {file: 'void/w8', high: 600, echo: 0.25, loud: 1.5},
    'void/mini-dolls': {file: 'void/boss', high: 1000, echo: 0.2, loud: 1.7},
    'void/mini-teeth': {file: 'void/w9', high: 450, low: 4200, echo: 0.5, loud: 1.4}, // it sounds like that in every bathroom
    'void/mini-pill': {file: 'void/w9', drums: true, echo: 0.25, loud: 1.4},
    'void/mini-gum': {file: 'void/w9', low: 1200, echo: 0.2, loud: 1.4}, // the class next door
    'void/mini-tail': {file: 'void/boss', low: 1500, high: 180, echo: 0.3, loud: 1.4},
    /* And those of the later worlds. */
    'void/mini-pelican': {file: 'void/w2', high: 550, low: 2800, echo: 0.35, loud: 1.4}, // from the bandstand by the gate
    'void/mini-giraffe': {file: 'void/w2', low: 1300, echo: 0.55, loud: 1.4},
    'void/mini-meerkats': {file: 'void/boss', drums: true, echo: 0.22, loud: 1.3},
    'void/mini-flamingo': {file: 'void/w1', low: 700, echo: 0.6, loud: 1.4}, // with both ears under water
    'void/mini-bucket': {file: 'void/w1', high: 700, low: 3000, echo: 0.2, loud: 1.5},
    'void/mini-heron': {file: 'void/boss', high: 480, low: 2600, echo: 0.5, loud: 1.4}, // the loudspeaker of the pool
    'void/mini-whisk': {file: 'maze/factory', drums: true, echo: 0.12, loud: 1.4},
    'void/mini-lobster': {file: 'maze/factory', low: 1200, echo: 0.4, loud: 1.4}, // the kitchen, from the dining room
    'void/mini-dishes': {file: 'void/boss', high: 850, echo: 0.24, loud: 1.6},
    'void/mini-easel': {file: 'maze/ice', high: 420, echo: 0.3, loud: 1.4},
    'void/mini-tube': {file: 'maze/ice', low: 1000, echo: 0.3, loud: 1.4},
    'void/mini-fruit': {file: 'maze/clock', high: 300, low: 2400, echo: 0.45, loud: 1.3},
    'void/mini-mittens': {file: 'void/w8', low: 1600, echo: 0.25, loud: 1.3},
    'void/mini-sheep': {file: 'void/w8', high: 900, low: 3600, echo: 0.4, loud: 1.6},
    'void/mini-cat': {file: 'void/boss', low: 900, echo: 0.22, loud: 1.4}, // from the next room, by the fire
    'void/mini-chameleon': {file: 'void/party', high: 650, echo: 0.2, loud: 1.4},
    'void/mini-cake': {file: 'void/party', low: 1400, echo: 0.25, loud: 1.3},
    'void/mini-chair': {file: 'void/boss', drums: true, echo: 0.42, loud: 1.4},
    'void/mini-seesaw': {file: 'maze/street', high: 380, low: 2600, echo: 0.3, loud: 1.4},
    'void/mini-bumpers': {file: 'maze/street', drums: true, echo: 0.18, loud: 1.4},
    'void/mini-ducks': {file: 'maze/street', high: 800, echo: 0.15, loud: 1.6}, // the organ of the stall
    'void/mini-turnstile': {file: 'void/w2', low: 950, echo: 0.6, loud: 1.4}, // the platform, from the hall
    'void/mini-runner': {file: 'void/w2', drums: true, high: 300, echo: 0.12, loud: 1.4},
    'void/mini-hammock': {file: 'void/boss', low: 700, echo: 0.42, loud: 1.4}, // through the wall of the compartment
    'void/mini-cloudlet': {file: 'void/w6', high: 500, low: 2800, echo: 0.45, loud: 1.4},
    'void/mini-rooster': {file: 'void/boss', high: 420, low: 3000, echo: 0.55, loud: 1.4},
    'void/mini-press': {file: 'void/w6', low: 1100, echo: 0.35, loud: 1.4},
    'void/mini-twins': {file: 'maze/clock', high: 520, echo: 0.45, loud: 1.4},
    'void/mini-whale': {file: 'maze/clock', low: 780, echo: 0.6, loud: 1.4},
    'void/mini-rocker': {file: 'maze/clock', back: true, high: 260, echo: 0.3, loud: 1.3},
    'void/mini-poodle': {file: 'void/w3', high: 300, low: 2800, echo: 0.25, loud: 1.3},
    'void/mini-phone': {file: 'void/w3', high: 950, low: 3000, echo: 0.1, loud: 1.7}, // please hold
    'void/mini-mailbox': {file: 'void/w4', low: 1200, echo: 0.4, loud: 1.4},
    'void/mini-level': {file: 'maze/moon', high: 340, echo: 0.25, loud: 1.3},
    'void/mini-hourglass': {file: 'maze/moon', low: 1000, echo: 0.55, loud: 1.4},
    'void/mini-sofa': {file: 'maze/moon', low: 1500, echo: 0.3, loud: 1.4}, // two floors down
    'void/mini-skep': {file: 'void/w5', high: 420, low: 2400, echo: 0.42, loud: 1.4},
    'void/mini-goat': {file: 'void/w5', low: 1200, echo: 0.25, loud: 1.3},
    'void/mini-tortoise': {file: 'void/boss', low: 1300, echo: 0.65, loud: 1.4},
    'void/mini-mop': {file: 'void/w8', high: 480, low: 3000, echo: 0.18, loud: 1.4},
    'void/mini-lights': {file: 'void/w8', high: 1100, echo: 0.4, loud: 1.7},
    'void/mini-ironing': {file: 'void/w8', low: 1000, high: 160, echo: 0.3, loud: 1.4}, // through the washing machine
    'void/mini-strip': {file: 'void/studio', low: 1100, echo: 0.15, loud: 1.4}, // behind the curtain
    'void/mini-slides': {file: 'void/studio', high: 600, low: 2600, echo: 0.12, loud: 1.5},
    'void/mini-screen': {file: 'void/boss', high: 550, echo: 0.3, loud: 1.4},
    'void/mini-taps': {file: 'void/kaleidoscope', drums: true, echo: 0.35, loud: 1.4},
    'void/mini-tandem': {file: 'void/kaleidoscope', high: 380, echo: 0.2, loud: 1.3},
    'void/mini-royal': {file: 'void/boss', high: 260, low: 1900, echo: 0.6, loud: 1.4},
    'void/mini-clapper': {file: 'void/host', drums: true, echo: 0.28, loud: 1.4},
    'void/mini-gramophone': {file: 'void/host', high: 700, low: 2800, echo: 0.14, loud: 1.7}, // it is a very old record
    'void/mini-hats': {file: 'void/host', low: 1050, echo: 0.45, loud: 1.4},
    /* The TV world plays the tune of its host, out of a small set; when he comes on himself, it is there in full. */
    'void/w13': {file: 'void/host', high: 380, low: 3400, echo: 0.2, loud: 1.4},
    /* Behind the glass, in Kaleidovoid. These keep their own time, so here the speed counts. */
    'void/hostwrong': {file: 'void/host', speed: 0.82, low: 1800, echo: 0.35},
    'void/x2': {file: 'void/kaleidoscope', echo: 0.25}, 'void/x2a': {file: 'void/kaleidoscope', drums: true, echo: 0.3, loud: 1.4}, 'void/x2c': {file: 'void/kaleidoscope', high: 700, speed: 0.8, echo: 0.5, loud: 1.5},
    'void/x2b': {file: 'void/kaleidoscope', back: true, speed: 0.62, low: 900, echo: 0.6, loud: 1.5}, 'void/x2d': {file: 'void/kaleidoscope', back: true, speed: 0.8, high: 500, echo: 0.4, loud: 1.4},
    'void/x2e': {file: 'void/theme', speed: 0.6, low: 700, echo: 0.6, loud: 1.4}, 'void/x2g': {file: 'void/boss', speed: 1.18, drums: true, echo: 0.15, loud: 1.3},
    'maze/laundry': {file: 'maze/clock', speed: 0.88, low: 1500, high: 120, echo: 0.28, delay: 0.42}, // the clock tower, through a machine door
    'maze/tide': {file: 'maze/moon', speed: 1.06, back: true, low: 1300, echo: 0.35, delay: 0.5}, // the far side, backwards and under water
    'maze/museum': {file: 'maze/moon', speed: 0.8, back: true, low: 1100, echo: 0.4, delay: 0.42}, // the far side, asleep in a glass case
    'maze/greenhouse': {file: 'void/w5', speed: 0.74, low: 2400, echo: 0.3},
    'maze/stairs': {file: 'maze/street', speed: 0.66, low: 1500, high: 260, echo: 0.35}, // the first tune, through a ceiling
    'maze/mail': {file: 'maze/factory', speed: 0.8, low: 2200, high: 260, echo: 0.2, delay: 0.24}, // the night shift, heard through a letter slot
    'maze/globe': {file: 'maze/ice', speed: 0.74, low: 1500, echo: 0.42, delay: 0.38}, // the cold street, behind thick glass
    'maze/shoes': {file: 'maze/clock', speed: 1.14, low: 700, echo: 0.12, delay: 0.09}, // the clock tower, from behind somebody's door
    'maze/fun': {file: 'maze/theme', speed: 0.92, back: true, high: 260, echo: 0.25, delay: 0.17}, // the tune of the title, backwards
    'maze/lifts': {file: 'maze/moon', speed: 0.84, low: 1500, high: 260, echo: 0.12, delay: 0.09}, // from a small loudspeaker in the ceiling
    'maze/paper': {file: 'maze/clock', speed: 0.8, back: true, high: 420, echo: 0.2, delay: 0.38}, // behind a fold
    'maze/poles': {file: 'maze/factory', speed: 0.88, low: 2600, echo: 0.4, delay: 0.23}, // the same shift, from the wrong side
    'maze/waiting': {file: 'maze/theme', speed: 0.62, low: 900, high: 260, echo: 0.22, delay: 0.09}, // a small loudspeaker in a ceiling
    'maze/spelling': {file: 'maze/clock', speed: 1.18, high: 420, echo: 0.3, delay: 0.17}, // typing
    'maze/plan': {file: 'maze/factory', speed: 0.74, back: true, low: 2400, echo: 0.35, delay: 0.32}, // a building site, put back,
    'maze/overflow': {file: 'maze/moon', speed: 1.18, drums: true, high: 340, echo: 0.16, delay: 0.12}, // the far side, in too few bits
    /* The Deep End, Loose Ends, Paper Weather. */
    'void/k1a': {file: 'void/w1', low: 900, echo: 0.5, loud: 1.3}, 'void/k1a-boss': {file: 'void/boss', low: 1300, echo: 0.45, loud: 1.2},
    'void/k1b': {file: 'void/w8', low: 2000}, 'void/k1b-boss': {file: 'void/boss', low: 1900, drums: true},
    'void/k1c': {file: 'void/w6', high: 300, echo: 0.35}, 'void/k1c-boss': {file: 'void/boss', high: 400, echo: 0.15, loud: 1.3},
    /* The Fever Kitchen: the factory through a lid. The Paper Zodiac: the clock tower, wound the wrong way. Opposites Fair: the first street, from behind the tents. */
    'void/k2a': {file: 'maze/factory', low: 2400, echo: 0.2}, 'void/k2a-boss': {file: 'void/boss', low: 1700, echo: 0.2, loud: 1.2},
    'void/k2b': {file: 'maze/clock', back: true, low: 3000, echo: 0.4}, 'void/k2b-boss': {file: 'maze/boss', back: true, low: 3000, echo: 0.3},
    'void/k2c': {file: 'maze/street', low: 3800, echo: 0.15}, 'void/k2c-boss': {file: 'maze/theme', low: 4200, echo: 0.15},
    /* Carry the One: the bright street through a loudspeaker the size of a coin; its boss is the factory, a little too fast. */
    'void/k5a': {file: 'maze/street', speed: 1.12, low: 5200, high: 340, echo: 0.12, delay: 0.11}, 'void/k5a-boss': {file: 'maze/factory', speed: 1.1, low: 4600, high: 200, echo: 0.14, delay: 0.12},
    /* The Zoo, Closed: a brass band behind a wall. Wet Paint. Sideways. */
    'void/k3a': {file: 'void/w2', low: 1500, high: 260, echo: 0.55, loud: 1.3}, 'void/k3a-boss': {file: 'void/boss', low: 2600, high: 180, echo: 0.35},
    'void/k3b': {file: 'maze/ice', low: 5200, high: 120, echo: 0.3}, 'void/k3b-boss': {file: 'maze/clock', low: 3000, high: 240, echo: 0.2},
    'void/k3c': {file: 'maze/moon', low: 3400, echo: 0.4}, 'void/k3c-boss': {file: 'maze/house', low: 4200, high: 200, echo: 0.15},
    /* Moss Cathedral, Rush Hour, Small Talk, The Lamp Under the Stairs. */
    'void/k4a': {file: 'void/w5', low: 1500, echo: 0.45}, 'void/k4a-boss': {file: 'void/boss', low: 2600, echo: 0.3},
    'void/k4b': {file: 'void/w2', low: 3200, echo: 0.2}, 'void/k4b-boss': {file: 'void/boss', low: 4200, high: 160},
    'void/k4c': {file: 'void/w3', high: 700, loud: 1.4}, 'void/k4c-boss': {file: 'void/w4', high: 500, echo: 0.25, loud: 1.3},
    'void/k4d': {file: 'void/w8', back: true, low: 1300}, 'void/k4d-boss': {file: 'void/w8', low: 2400, drums: true}
});

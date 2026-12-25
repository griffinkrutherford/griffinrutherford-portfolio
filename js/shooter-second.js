/*
 * A second set of colors for every boss of Kaleidovoid, worn on the highest difficulty only. Nothing but colors: shapes, attacks,
 * times and warnings are the same. Each set was picked by hand for its boss, from another material or another time of day.
 *   {id: {color: the color in its place}}
 * A color that is not named here stays as it is: outlines, the light before an attack, the blink when a shot lands.
 * shooter-bosses.js paints with them (wear). Those behind the glass keep theirs beside their own pictures.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterSecond = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /* Two lists of the same length, color for color. */
    const from = (...pairs) => { const o = {}; for (let i = 0; i < pairs.length; i += 2) { const a = pairs[i].split(' '), b = pairs[i + 1].split(' '); a.forEach((c, n) => { o[`#${c}`] = `#${b[n]}`; }); } return o; };
    return {
        /* A harvest moon, low over the water. Once she is angry, the sea lights up in her: green, like plankton. */
        b1: from(
            'fff3d6 ffdcb0 ffb59a e58296 a8558f', 'fff0a8 ffcf52 ff9a34 d85a34 7c2c4c',
            'c9f7ff 8fd8f0 6a9fe0 6a6cc8 5a429c 3f2670', 'effff0 b4f4cc 62d6a4 2c9c8c 206878 1c3c5c',
            '2f7fc4 ff8fb8', '1c8a7c ffb04a'),
        /* Copper that has stood in the sea air, with fins of saffron paper and a hat of plum velvet. */
        b2: from(
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f4ffe4 bcf2cc 6eccaa 3a9084 245a6c 1a3448',
            'ffe9c8 f0b890 b87058', 'ffe2d4 ffb49c cc6c5e',
            'e6b45c dfa952 d59c49 c98e41 ba7e3a a86c33', '9cdcbc 90d2b2 82c6a6 74b89a 66a88e 589680',
            'e8c096 e0b58a d6a87e ca9a72', 'f0c4b4 e8b8a6 dea998 d29a8a',
            'ff9a8a f04a4f a81f4a 5c1238', 'fff0a4 ffc23c d67a22 6c2c22',
            '8fd8ff 3f86d8 24408f 161c50', 'f0bcff ac66da 5e3098 2a164e',
            'dfe9ff', 'ffe9c4')
    };
});
